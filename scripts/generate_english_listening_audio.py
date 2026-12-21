#!/usr/bin/env python3
"""
Generate pre-recorded multi-speaker neural AI MP3 audio files for English-track
Listening Comprehension items across ClipSAT (Web + offline Android TV/Phone/Tablet).

Usage:
  uv run --with edge-tts python3 scripts/generate_english_listening_audio.py --track step --concurrency 12

Features:
  - Extracts spoken dialogues, announcements, notices, voicemails, and mini-lectures
    from bank-data/{track}.json, content/{track}/*.json, and src/scripts/ix-data/{track}.js.
  - Parses two-speaker dialogues into distinct high-clarity neural voices (Female + Male)
    separated by a clean ~336ms valid MPEG-2 Layer III 24kHz 48kbps mono silence pause.
  - Assigns deterministic natural academic/announcer voices to extended talks & lectures.
  - Incremental SHA-256 manifest in public/audio/{track}/manifest.json so unchanged clips
    are skipped on subsequent runs.
  - Syncs matching `audio` paths onto public/downloads/{track}/bank-packs/cbt/*.json.
"""

from __future__ import annotations

import argparse
import asyncio
import hashlib
import html
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

import edge_tts

ROOT = Path(__file__).resolve().parent.parent

# Valid MPEG-2 Layer III, 24 kHz, 48 kbps, mono, no-CRC silent frame (144 bytes = 24 ms).
# 14 frames = 336 ms clean pause matching edge-tts's native 24 kHz / 48 kbps mono MP3 stream.
SILENT_MP3_FRAME_24K_48K = b"\xff\xf3\x60\xc4" + (b"\x00" * 140)
TURN_PAUSE_MP3 = SILENT_MP3_FRAME_24K_48K * 14

FEMALE_VOICES = [
    "en-US-AvaMultilingualNeural",
    "en-GB-SoniaNeural",
    "en-US-JennyNeural",
    "en-US-AriaNeural",
]
MALE_VOICES = [
    "en-US-AndrewMultilingualNeural",
    "en-GB-RyanNeural",
    "en-US-GuyNeural",
    "en-US-BrianMultilingualNeural",
]
TALK_VOICES = [
    "en-US-JennyNeural",
    "en-US-GuyNeural",
    "en-GB-SoniaNeural",
    "en-GB-RyanNeural",
    "en-US-AvaMultilingualNeural",
    "en-US-AndrewMultilingualNeural",
    "en-US-AriaNeural",
    "en-US-BrianMultilingualNeural",
]

FEMALE_ROLES = {
    "woman", "female", "female student", "advisor", "librarian",
    "receptionist", "nurse", "dean", "mentor", "tutor",
}
MALE_ROLES = {
    "man", "male", "male student", "professor", "chair",
    "coach", "director", "lead", "clerk", "driver", "technician", "coordinator",
}
ALL_DIALOG_ROLES = FEMALE_ROLES | MALE_ROLES | {"student a", "student b", "speaker a", "speaker b", "speaker 1", "speaker 2"}

TAG_RE = re.compile(r"<[^>]+>")
HEADER_RE = re.compile(r"^\s*🎙️\s*\[[^\]]*\]\s*", re.MULTILINE)
INLINE_ROLE_RE = re.compile(
    r"\b(Woman|Man|Advisor|Chair|Coach|Dean|Director|Lead|Mentor|Tutor|Professor|Librarian|Student\s+[AB]|Speaker\s+[12AB])\s*:\s*[\"“]([^\"”]+)[\"”]",
    re.IGNORECASE,
)
LINE_ROLE_RE = re.compile(
    r"^\s*(Woman|Man|Advisor|Chair|Coach|Dean|Director|Lead|Mentor|Tutor|Professor|Librarian|Student\s+[AB]|Speaker\s+[12AB])\s*:\s*(.+)$",
    re.IGNORECASE,
)
TALK_PREFIX_RE = re.compile(
    r"^\s*(?:Announcement|Lecture|Mini-Lecture|Campus\s+notice|Broadcast|IT\s+Alert|Voicemail|Orientation\s+schedule|Briefing|Seminar)\s*:\s*",
    re.IGNORECASE,
)
TRAILING_QUESTION_RE = re.compile(
    r"\s+(?:What|Where|When|Who|Which|Why|How|According\s+to|Based\s+on|Per\s+the|Using\s+the|Check\s+the|Consulting\s+the|From\s+the|In\s+this)\b[^.!\n]*\?\s*$",
    re.IGNORECASE,
)


def clean_html_text(raw: str) -> str:
    txt = str(raw or "")
    txt = re.sub(r"<br\s*/?>", "\n", txt, flags=re.IGNORECASE)
    txt = re.sub(r"</p\s*>", "\n", txt, flags=re.IGNORECASE)
    txt = TAG_RE.sub("", txt)
    txt = html.unescape(txt)
    txt = txt.replace("\r\n", "\n").replace("\r", "\n")
    return txt.strip()


def pick_voice_idx(key: str, mod: int) -> int:
    digest = hashlib.sha256(key.encode("utf-8")).digest()
    return int.from_bytes(digest[:4], "big") % mod


def extract_spoken_turns(item_id: str, raw_text: str) -> list[tuple[str, str]]:
    """
    Returns ordered list of (voice_name, spoken_text) turns for a Listening item.
    Strips header tags (`🎙️ [Listening ...]`) and trailing written exam questions
    so the audio delivers the authentic spoken dialogue or announcement/talk.
    """
    text = clean_html_text(raw_text)
    text = HEADER_RE.sub("", text).strip()

    # Split paragraphs; bank listening scripts separate spoken body from written question by \n\n
    paragraphs = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
    body = paragraphs[0] if paragraphs else text

    # Case 1: Multi-line speaker turns (e.g. bank dialogues: "Woman: ...\nMan: ...")
    lines = [ln.strip() for ln in body.split("\n") if ln.strip()]
    parsed_turns: list[tuple[str, str]] = []
    for ln in lines:
        m = LINE_ROLE_RE.match(ln)
        if m:
            role = m.group(1).strip().lower()
            spoken = m.group(2).strip().strip('"“”')
            if spoken:
                parsed_turns.append((role, spoken))

    # Case 2: Single-line quoted dialogue (e.g. lesson WE/PP or IX drills:
    # 'Woman: "..." Man: "..." What does he mean?')
    if len(parsed_turns) < 2:
        inline_matches = list(INLINE_ROLE_RE.finditer(text))
        if len(inline_matches) >= 2:
            parsed_turns = [
                (m.group(1).strip().lower(), m.group(2).strip())
                for m in inline_matches
                if m.group(2).strip()
            ]

    if len(parsed_turns) >= 2:
        pair_idx = pick_voice_idx(item_id, len(FEMALE_VOICES))
        f_voice = FEMALE_VOICES[pair_idx]
        m_voice = MALE_VOICES[pair_idx % len(MALE_VOICES)]

        assigned: dict[str, str] = {}
        out: list[tuple[str, str]] = []
        for idx, (role, spoken) in enumerate(parsed_turns):
            if role not in assigned:
                if role in FEMALE_ROLES and f_voice not in assigned.values():
                    assigned[role] = f_voice
                elif role in MALE_ROLES and m_voice not in assigned.values():
                    assigned[role] = m_voice
                else:
                    # Guarantee distinct voices for Speaker 1 vs Speaker 2
                    used = set(assigned.values())
                    assigned[role] = f_voice if f_voice not in used else m_voice
            out.append((assigned[role], spoken))
        return out

    # Case 3: Single-speaker talk / announcement / mini-lecture / voicemail
    talk_body = body
    # If quoted talk inside a single-paragraph lesson/IX drill: e.g. Announcement: "Flight SV 314..." Where must...
    quoted_talk = re.search(
        r"(?:Announcement|Lecture|Mini-Lecture|Campus\s+notice|Broadcast|IT\s+Alert|Voicemail)\s*:\s*[\"“]([^\"”]+)[\"”]",
        text,
        flags=re.IGNORECASE,
    )
    if quoted_talk:
        talk_body = quoted_talk.group(1).strip()
    else:
        talk_body = TALK_PREFIX_RE.sub("", talk_body).strip()
        if len(paragraphs) == 1:
            stripped = TRAILING_QUESTION_RE.sub("", talk_body).strip()
            if len(stripped) >= 24:
                talk_body = stripped
        talk_body = talk_body.strip('"“”')

    talk_body = re.sub(r"\s+", " ", talk_body).strip()
    if not talk_body:
        talk_body = re.sub(r"\s+", " ", text).strip()

    voice = TALK_VOICES[pick_voice_idx(item_id, len(TALK_VOICES))]
    return [(voice, talk_body)]


def is_valid_mp3(path: Path) -> bool:
    if not path.exists():
        return False
    size = path.stat().st_size
    if size < 3000:
        return False
    head = path.read_bytes()[:4]
    if head[:3] == b"ID3":
        return True
    if len(head) >= 2 and head[0] == 0xFF and (head[1] & 0xE0) == 0xE0:
        return True
    return False


def collect_jobs(track: str) -> dict[str, dict[str, Any]]:
    """
    Returns map: relative audio path (e.g. '/audio/step/step-listening-dialog-001.mp3') ->
      { 'id': str, 'raw_text': str, 'source': str }
    """
    jobs: dict[str, dict[str, Any]] = {}

    # 1. Question bank
    bank_path = ROOT / "bank-data" / f"{track}.json"
    if bank_path.exists():
        bank = json.loads(bank_path.read_text(encoding="utf-8"))
        for item in bank.get("pool", []):
            audio = item.get("audio")
            if isinstance(audio, str) and audio.startswith(f"/audio/{track}/"):
                jobs[audio] = {
                    "id": item.get("id") or Path(audio).stem,
                    "raw_text": item.get("text") or "",
                    "source": f"bank:{item.get('id')}",
                }

    # 2. Chapter content blocks (hand-authored workedExampleCard & practiceProblem with audio)
    content_dir = ROOT / "content" / track
    if content_dir.exists():
        for ch_file in sorted(content_dir.glob("*.json")):
            if ch_file.name.startswith("_"):
                continue
            data = json.loads(ch_file.read_text(encoding="utf-8"))
            blocks = (data.get("content") or {}).get("blocks") or []
            for idx, bl in enumerate(blocks):
                audio = bl.get("audio")
                if not isinstance(audio, str) or not audio.startswith(f"/audio/{track}/"):
                    continue
                if audio in jobs:
                    continue
                raw = ""
                if bl.get("kind") == "workedExampleCard":
                    raw = (bl.get("problem") or {}).get("en") or ""
                elif bl.get("kind") == "practiceProblem":
                    raw = (bl.get("question") or {}).get("en") or ""
                if raw:
                    jobs[audio] = {
                        "id": Path(audio).stem,
                        "raw_text": raw,
                        "source": f"chapter:{ch_file.stem}[{idx}]",
                    }

    # 3. Interactive drills (src/scripts/ix-data/{track}.js)
    ix_path = ROOT / "src" / "scripts" / "ix-data" / f"{track}.js"
    if ix_path.exists():
        node_script = (
            "const fs = require('fs');"
            "const window = {};"
            f"new Function('window', fs.readFileSync({json.dumps(str(ix_path))}, 'utf8'))(window);"
            "const D = {};"
            "(window.__ixData || []).forEach(f => f(D));"
            "process.stdout.write(JSON.stringify(D));"
        )
        res = subprocess.run(["node", "-e", node_script], capture_output=True, text=True, check=True)
        ix_map = json.loads(res.stdout or "{}")
        for ch_id, entries in ix_map.items():
            if not isinstance(entries, list):
                continue
            for idx, entry in enumerate(entries):
                audio = entry.get("audio") if isinstance(entry, dict) else None
                if not isinstance(audio, str) or not audio.startswith(f"/audio/{track}/"):
                    continue
                if audio in jobs:
                    continue
                jobs[audio] = {
                    "id": Path(audio).stem,
                    "raw_text": entry.get("q") or "",
                    "source": f"ix:{ch_id}[{idx}]",
                }

    return jobs


def sync_cbt_packs(track: str) -> int:
    bank_path = ROOT / "bank-data" / f"{track}.json"
    cbt_dir = ROOT / "public" / "downloads" / track / "bank-packs" / "cbt"
    if not bank_path.exists() or not cbt_dir.exists():
        return 0
    bank = json.loads(bank_path.read_text(encoding="utf-8"))
    audio_by_id = {
        it["id"]: it["audio"]
        for it in bank.get("pool", [])
        if isinstance(it.get("id"), str) and isinstance(it.get("audio"), str)
    }
    if not audio_by_id:
        return 0

    updated_items = 0
    for shard_file in sorted(cbt_dir.glob("*.json")):
        data = json.loads(shard_file.read_text(encoding="utf-8"))
        changed = False
        items_container = data.get("items")
        lists_to_scan: list[list[Any]] = []
        if isinstance(items_container, list):
            lists_to_scan.append(items_container)
        elif isinstance(items_container, dict):
            direct_objs: list[Any] = []
            for v in items_container.values():
                if isinstance(v, list):
                    lists_to_scan.append(v)
                elif isinstance(v, dict):
                    direct_objs.append(v)
            if direct_objs:
                lists_to_scan.append(direct_objs)
        for arr in lists_to_scan:
            for q in arr:
                if not isinstance(q, dict):
                    continue
                qid = q.get("id")
                if qid in audio_by_id and q.get("audio") != audio_by_id[qid]:
                    q["audio"] = audio_by_id[qid]
                    changed = True
                    updated_items += 1
        if changed:
            shard_file.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    return updated_items


async def synthesize_turn(voice: str, text: str, rate: str = "-3%") -> bytes:
    last_err: Exception | None = None
    for attempt in range(5):
        try:
            comm = edge_tts.Communicate(text, voice=voice, rate=rate)
            buf = bytearray()
            async for chunk in comm.stream():
                if chunk.get("type") == "audio":
                    buf.extend(chunk["data"])
            if len(buf) >= 1000:
                return bytes(buf)
            raise RuntimeError(f"Empty/tiny TTS buffer ({len(buf)} bytes) for voice={voice}")
        except Exception as exc:
            last_err = exc
            await asyncio.sleep(0.8 * (2 ** attempt))
    raise RuntimeError(f"TTS failed after retries for voice={voice}: {last_err}")


async def build_clip(
    sem: asyncio.Semaphore,
    audio_rel: str,
    job: dict[str, Any],
    out_path: Path,
    existing_manifest: dict[str, Any],
    force: bool,
) -> tuple[str, dict[str, Any], bool]:
    turns = extract_spoken_turns(job["id"], job["raw_text"])
    spec_payload = json.dumps({"turns": turns, "v": 1}, ensure_ascii=False, sort_keys=True)
    spec_sha = hashlib.sha256(spec_payload.encode("utf-8")).hexdigest()[:16]

    prev = existing_manifest.get(audio_rel)
    if not force and prev and prev.get("sha") == spec_sha and is_valid_mp3(out_path):
        return audio_rel, prev, False

    async with sem:
        parts: list[bytes] = []
        for idx, (voice, text) in enumerate(turns):
            rate = "-4%" if len(turns) == 1 else "-2%"
            mp3_bytes = await synthesize_turn(voice, text, rate=rate)
            parts.append(mp3_bytes)
            if idx < len(turns) - 1:
                parts.append(TURN_PAUSE_MP3)
        final_bytes = b"".join(parts)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = out_path.with_suffix(".mp3.tmp")
    tmp_path.write_bytes(final_bytes)
    tmp_path.replace(out_path)

    if not is_valid_mp3(out_path):
        raise RuntimeError(f"Generated MP3 failed validation: {out_path} ({len(final_bytes)} bytes)")

    meta = {
        "sha": spec_sha,
        "voices": [v for v, _ in turns],
        "turns": len(turns),
        "bytes": len(final_bytes),
        "source": job["source"],
    }
    return audio_rel, meta, True


async def run_async(track: str, concurrency: int, force: bool) -> None:
    jobs = collect_jobs(track)
    if not jobs:
        print(f"No listening audio jobs found for track '{track}'.")
        return

    audio_dir = ROOT / "public" / "audio" / track
    audio_dir.mkdir(parents=True, exist_ok=True)
    manifest_path = audio_dir / "manifest.json"
    existing_manifest: dict[str, Any] = {}
    if manifest_path.exists():
        try:
            existing_manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        except Exception:
            existing_manifest = {}

    sem = asyncio.Semaphore(concurrency)
    tasks = [
        build_clip(
            sem,
            audio_rel,
            job,
            ROOT / "public" / audio_rel.lstrip("/"),
            existing_manifest,
            force,
        )
        for audio_rel, job in sorted(jobs.items())
    ]

    new_manifest: dict[str, Any] = {}
    generated = 0
    skipped = 0
    total_bytes = 0
    done = 0
    total = len(tasks)

    for coro in asyncio.as_completed(tasks):
        audio_rel, meta, was_generated = await coro
        new_manifest[audio_rel] = meta
        total_bytes += meta["bytes"]
        done += 1
        if was_generated:
            generated += 1
        else:
            skipped += 1
        if done % 40 == 0 or done == total:
            print(
                f"  [{done}/{total}] generated={generated} cached={skipped} total={(total_bytes / (1024 * 1024)):.2f} MiB",
                flush=True,
            )

    manifest_path.write_text(
        json.dumps(dict(sorted(new_manifest.items())), indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )

    cbt_synced = sync_cbt_packs(track)
    print(
        f"✅ {track} Listening Audio ready: {total} valid MP3 files "
        f"({total_bytes / (1024 * 1024):.2f} MiB, {generated} synthesized, {skipped} cached, "
        f"{cbt_synced} CBT pack items synced)."
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate neural AI MP3 audio for English Listening tracks.")
    parser.add_argument("--track", default="step", help="Track slug (default: step)")
    parser.add_argument("--concurrency", type=int, default=12, help="Concurrent TTS streams (default: 12)")
    parser.add_argument("--force", action="store_true", help="Regenerate all clips ignoring cache")
    args = parser.parse_args()
    asyncio.run(run_async(args.track, max(1, min(args.concurrency, 24)), args.force))


if __name__ == "__main__":
    main()
