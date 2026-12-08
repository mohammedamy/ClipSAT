#!/usr/bin/env python3
"""Interactive, paste-safe release signer for ClipSAT Android (.aab & .apk).

Prompts on /dev/tty after flushing stale pasted newlines, pre-validates the
keystore password, alias, and key password via keytool before invoking Gradle,
and verifies the signed .aab with jarsigner.
"""

from __future__ import annotations

import argparse
import os
import re
import shutil
import subprocess
import sys
import termios
from pathlib import Path

DEFAULT_JBR_HOME = Path("/Users/mohammedamy/Library/Java/JavaVirtualMachines/jbr-21.0.11/Contents/Home")
DEFAULT_ANDROID_HOME = Path("/Users/mohammedamy/Library/Android/sdk")
BRACKETED_PASTE_RE = re.compile(r"\x1b\[20[01]~")
NON_ASCII_RE = re.compile(r"[^\x00-\x7f]")
PRIVATE_KEY_ALIAS_RE = re.compile(r"^([^,\n]+),\s*[^,\n]+,\s*PrivateKeyEntry,", re.MULTILINE)


def resolve_java_home() -> Path:
    """Resolve JAVA_HOME preferring bundled JBR 21, env JAVA_HOME, or /usr/libexec/java_home."""
    if DEFAULT_JBR_HOME.is_dir():
        return DEFAULT_JBR_HOME
    env_jh = os.environ.get("JAVA_HOME", "").strip()
    if env_jh and Path(env_jh).is_dir():
        return Path(env_jh)
    if Path("/usr/libexec/java_home").is_file():
        res = subprocess.run(["/usr/libexec/java_home"], capture_output=True, text=True, check=False)
        cand = res.stdout.strip()
        if res.returncode == 0 and cand and Path(cand).is_dir():
            return Path(cand)
    raise RuntimeError("Could not locate JDK (set JAVA_HOME).")


def resolve_android_home() -> Path:
    """Resolve ANDROID_HOME from env or standard macOS SDK path."""
    env_ah = os.environ.get("ANDROID_HOME", "").strip()
    if env_ah and Path(env_ah).is_dir():
        return Path(env_ah)
    if DEFAULT_ANDROID_HOME.is_dir():
        return DEFAULT_ANDROID_HOME
    raise RuntimeError("Could not locate Android SDK (set ANDROID_HOME).")


def clean_pasted_secret(raw: str) -> str:
    """Strip CR/LF and terminal bracketed-paste wrappers from a typed or pasted password."""
    cleaned = BRACKETED_PASTE_RE.sub("", raw)
    return cleaned.replace("\r", "").replace("\n", "")


def prompt_tty_secret(prompt: str, visible: bool) -> str:
    """Flush pending tty input and read a line directly via raw fd without buffered seek assumptions."""
    tty_path = os.environ.get("_CS_TTY_PATH", "/dev/tty")
    fd = os.open(tty_path, os.O_RDWR)
    old_attrs = None
    buf = bytearray()
    try:
        termios.tcflush(fd, termios.TCIFLUSH)
        if not visible:
            old_attrs = termios.tcgetattr(fd)
            no_echo = list(old_attrs)
            no_echo[3] &= ~termios.ECHO
            termios.tcsetattr(fd, termios.TCSANOW, no_echo)
        os.write(fd, prompt.encode("utf-8"))
        while True:
            ch = os.read(fd, 1)
            if not ch or ch in (b"\n", b"\r"):
                break
            if ch == b"\x03":
                raise KeyboardInterrupt
            buf.extend(ch)
    finally:
        if old_attrs is not None:
            try:
                termios.tcsetattr(fd, termios.TCSANOW, old_attrs)
            except termios.error:
                pass
            os.write(fd, b"\n")
        os.close(fd)
    return clean_pasted_secret(buf.decode("utf-8", errors="replace"))


def probe_keystore(keytool: Path, keystore: Path, store_pass: str) -> tuple[bool, str, str]:
    """Validate keystore password using env var passing and return (ok, list_stdout, err)."""
    env = dict(os.environ, _CS_KS_PASS=store_pass)
    res = subprocess.run(
        [str(keytool), "-list", "-keystore", str(keystore), "-storepass:env", "_CS_KS_PASS"],
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    return res.returncode == 0, res.stdout or "", (res.stderr or res.stdout or "").strip()


def probe_key_password(keytool: Path, keystore: Path, alias: str, store_pass: str, key_pass: str) -> bool:
    """Validate that key_pass unlocks PrivateKeyEntry <alias> without modifying the keystore."""
    env = dict(os.environ, _CS_KS_PASS=store_pass, _CS_KEY_PASS=key_pass)
    res = subprocess.run(
        [
            str(keytool),
            "-certreq",
            "-alias",
            alias,
            "-keystore",
            str(keystore),
            "-storepass:env",
            "_CS_KS_PASS",
            "-keypass:env",
            "_CS_KEY_PASS",
        ],
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    return res.returncode == 0


def detect_alias(list_output: str) -> str:
    """Pick the first PrivateKeyEntry alias from keytool -list output, defaulting to clipsat-upload."""
    match = PRIVATE_KEY_ALIAS_RE.search(list_output)
    if match:
        return match.group(1).strip()
    return "clipsat-upload"


def prompt_valid_store_password(keytool: Path, keystore: Path, visible: bool) -> tuple[str, str]:
    """Prompt up to 3 times until keytool accepts the keystore password."""
    for attempt in range(1, 4):
        raw = prompt_tty_secret(f"Keystore password for {keystore.name} (attempt {attempt}/3): ", visible)
        candidates = [raw]
        stripped = raw.strip()
        if stripped and stripped != raw:
            candidates.append(stripped)

        last_err = ""
        for cand in candidates:
            if not cand:
                continue
            ok, out, err = probe_keystore(keytool, keystore, cand)
            if ok:
                return cand, out
            last_err = err

        print(f"Keystore rejected password ({last_err or 'incorrect password'}).", file=sys.stderr)
        if NON_ASCII_RE.search(raw):
            print(
                "Note: Non-ASCII characters were detected (check if macOS keyboard is on Arabic layout).",
                file=sys.stderr,
            )
        elif not visible:
            print("Tip: Re-run with `npm run android:sign -- --visible` if you want to verify characters.", file=sys.stderr)

    raise SystemExit("Aborted after 3 failed keystore password attempts.")


def prompt_valid_key_password(keytool: Path, keystore: Path, alias: str, store_pass: str, visible: bool) -> str:
    """Reuse store_pass when valid for <alias>, otherwise prompt up to 3 times for key password."""
    if probe_key_password(keytool, keystore, alias, store_pass, store_pass):
        return store_pass

    print(f"Key alias '{alias}' uses a different key password than the keystore password.")
    for attempt in range(1, 4):
        raw = prompt_tty_secret(f"Key password for alias '{alias}' (attempt {attempt}/3): ", visible)
        for cand in ([raw, raw.strip()] if raw.strip() != raw else [raw]):
            if cand and probe_key_password(keytool, keystore, alias, store_pass, cand):
                return cand
        print("Incorrect key password for alias.", file=sys.stderr)

    raise SystemExit("Aborted after 3 failed key password attempts.")


def main() -> int:
    parser = argparse.ArgumentParser(description="Pre-validate upload keystore and sign ClipSAT release AAB/APK.")
    parser.add_argument("--visible", action="store_true", help="Echo typed password characters on /dev/tty.")
    parser.add_argument(
        "--keystore",
        default=os.environ.get("CLIPSAT_KEYSTORE_FILE", str(Path.home() / "clipsat-upload-key.jks")),
        help="Path to JKS upload keystore (default: ~/clipsat-upload-key.jks).",
    )
    args = parser.parse_args()

    repo_root = Path(__file__).resolve().parent.parent
    keystore = Path(args.keystore).expanduser().resolve()
    if not keystore.is_file():
        print(f"Keystore not found: {keystore}", file=sys.stderr)
        return 1

    java_home = resolve_java_home()
    android_home = resolve_android_home()
    keytool = java_home / "bin" / "keytool"
    jarsigner = java_home / "bin" / "jarsigner"
    if not keytool.is_file() or not jarsigner.is_file():
        print(f"Missing keytool/jarsigner under JAVA_HOME={java_home}", file=sys.stderr)
        return 1

    store_pass = os.environ.get("CLIPSAT_KEYSTORE_PASSWORD", "")
    list_out = ""
    if store_pass:
        ok, list_out, _ = probe_keystore(keytool, keystore, store_pass)
        if not ok:
            print("Ignoring invalid CLIPSAT_KEYSTORE_PASSWORD from environment.", file=sys.stderr)
            store_pass = ""
    if not store_pass:
        store_pass, list_out = prompt_valid_store_password(keytool, keystore, args.visible)

    alias = os.environ.get("CLIPSAT_KEY_ALIAS", "").strip() or detect_alias(list_out)
    env_key_pass = os.environ.get("CLIPSAT_KEY_PASSWORD", "")
    if env_key_pass and probe_key_password(keytool, keystore, alias, store_pass, env_key_pass):
        key_pass = env_key_pass
    else:
        key_pass = prompt_valid_key_password(keytool, keystore, alias, store_pass, args.visible)

    print(f"Verified keystore '{keystore}' (alias='{alias}'). Building & signing release bundle...")
    gradle_env = dict(
        os.environ,
        JAVA_HOME=str(java_home),
        ANDROID_HOME=str(android_home),
        CLIPSAT_KEYSTORE_FILE=str(keystore),
        CLIPSAT_KEYSTORE_PASSWORD=store_pass,
        CLIPSAT_KEY_ALIAS=alias,
        CLIPSAT_KEY_PASSWORD=key_pass,
    )
    gradlew = repo_root / "android" / "gradlew"
    build_res = subprocess.run(
        [str(gradlew), "-p", "android", "bundleRelease", "assembleRelease"],
        cwd=str(repo_root),
        env=gradle_env,
        check=False,
    )
    if build_res.returncode != 0:
        return build_res.returncode

    aab_path = repo_root / "android" / "app" / "build" / "outputs" / "bundle" / "release" / "app-release.aab"
    apk_path = repo_root / "android" / "app" / "build" / "outputs" / "apk" / "release" / "app-release.apk"
    if not aab_path.is_file():
        print(f"Expected bundle not found: {aab_path}", file=sys.stderr)
        return 1

    verify_res = subprocess.run(
        [str(jarsigner), "-verify", "-certs", str(aab_path)],
        capture_output=True,
        text=True,
        check=False,
    )
    print((verify_res.stdout or "").strip())
    if verify_res.returncode != 0 or "jar verified" not in (verify_res.stdout or "").lower():
        print((verify_res.stderr or "").strip(), file=sys.stderr)
        print("Signature verification failed.", file=sys.stderr)
        return 1

    apksigner = shutil.which("apksigner") or str(android_home / "build-tools" / "36.0.0" / "apksigner")
    if apk_path.is_file() and Path(apksigner).is_file():
        subprocess.run([apksigner, "verify", str(apk_path)], check=False)

    print(f"\nSigned Play Console bundle ready: {aab_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
