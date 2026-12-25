#!/usr/bin/env python3
"""
scripts/deterministic-hygiene-wave.py
Zero-LLM deterministic hygiene cleaner for ClipSAT question banks.

Cleanly unwraps LEAD_29 + MID_23 prefixes, TAIL_19 tails, and English robotic
prefixes glued onto Arabic tahsili/qudrat stems ONLY when unwrapping preserves
exact stem uniqueness and passes all verification gates (with per-item rollback).

Usage:
    python3 scripts/deterministic-hygiene-wave.py --tracks tahsili,qudrat
    python3 scripts/deterministic-hygiene-wave.py --wave-size 2 --report /tmp/wave.json
"""
from __future__ import annotations

import argparse
import copy
import glob
import json
import os
import re
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
BANK_DIR = os.path.join(ROOT, "bank-data")
sys.path.insert(0, os.path.join(ROOT, "scripts", "quality_engine"))
from verify_bank_sympy import compute_educator_hash, verify_item  # noqa: E402

LEAD_29 = [
    "During engineering benchmarking,", "Upon inspecting calibration logs,",
    "In a structured curriculum checkpoint,", "From laboratory test records,",
    "Under nominal operating assumptions,", "For a quantitative modeling verification,",
    "Per design documentation,", "In diagnostic telemetry records,",
    "Examining system configuration parameters,", "Reviewing curated problem specifications,",
    "From controlled empirical trials,", "Evaluating technical survey metrics,",
    "Across a comparative modeling review,", "Using independent field measurements,",
    "Within an accredited assessment benchmark,", "Tracking steady analytical conditions,",
    "According to certified specification sheets,", "Considering idealized model parameters,",
    "Through experimental audit records,", "Under calibrated laboratory conditions,",
    "During a standardized mastery check,", "In a controlled quantitative scenario,",
    "While verifying operational tolerances,", "Inspecting recorded boundary metrics,",
    "Given project modeling parameters,", "Tracing the underlying mathematical model,",
    "Following formal analytical modeling,", "In a benchmarked theoretical exercise,",
    "Working under verified baseline data,",
]

MID_23 = [
    "consider the stated setup:", "treat this configuration cleanly:",
    "examine the following relationship:", "apply exact reasoning here:",
    "evaluate this system carefully:", "process these given quantities:",
    "use exact symbolic steps:", "follow this quantitative prompt:",
    "inspect every condition carefully:", "analyze the given parameters:",
    "track the stated constraints:", "work through this prompt:",
    "assess the relationship below:", "interpret these specifications carefully:",
    "handle this analytical case:", "verify the relationship stated:",
    "study the given premise:", "model this configuration cleanly:",
    "review these mathematical terms:", "observe the conditions stated:",
    "check every term carefully:", "step through this benchmark:",
    "apply standard curriculum rules:",
]

TAIL_19 = [
    "Express the result in simplest exact form.", "Avoid premature rounding across steps.",
    "Confirm boundary conditions cleanly.", "Maintain consistent orientation across terms.",
    "Retain exact symbolic accuracy until conclusion.", "Simplify rational coefficients completely.",
    "Avoid intermediate decimal approximations.", "Verify algebraic consistency after substitution.",
    "Apply exact identities rather than estimation.", "Keep denominator signs accurate throughout.",
    "Check unit compatibility across every step.", "Neglect secondary parasitic losses.",
    "Reduce common numerical factors completely.", "Use exact symbolic manipulation throughout.",
    "Preserve full fractional precision.", "Confirm domain constraints prior to concluding.",
    "Match final simplified form directly.", "Keep all given constants unchanged.",
    "Verify arithmetic signs before selecting.",
]

LEAD_MID_RE = re.compile(
    r"^(?:" + "|".join(re.escape(x) for x in LEAD_29) + r")\s+"
    r"(?:" + "|".join(re.escape(x) for x in MID_23) + r")\s+",
    re.I,
)
LEAD_ONLY_RE = re.compile(r"^(?:" + "|".join(re.escape(x) for x in LEAD_29) + r")\s+", re.I)
TAIL_RE = re.compile(r"\s+(?:" + "|".join(re.escape(x) for x in TAIL_19) + r")$", re.I)
EN_PREFIX_ON_AR_RE = re.compile(r"^[A-Za-z][^\\]{10,120}:\s*(?=[\u0600-\u06FF])")
SYNTH_TAG_RE = re.compile(r"\s*\[[A-Z]{1,8}[0-9]*-\d+\]")


def norm_stem(s: str) -> str:
    t = re.sub(r"\\[()\[\]]", "", str(s or ""))
    return re.sub(r"\s+", " ", t).strip().lower()


def raw_stem(s: str) -> str:
    return re.sub(r"\s+", " ", str(s or "").strip())


def strip_wrappers(text: str, track: str) -> str:
    out = str(text or "").strip()
    out = LEAD_MID_RE.sub("", out)
    out = LEAD_ONLY_RE.sub("", out)
    out = TAIL_RE.sub("", out)
    if track in ("qudrat", "tahsili"):
        out = EN_PREFIX_ON_AR_RE.sub("", out)
    out = SYNTH_TAG_RE.sub("", out)
    return re.sub(r"  +", " ", out).strip()


def clean_track(track: str, dry_run: bool = False) -> dict:
    fp = os.path.join(BANK_DIR, f"{track}.json")
    if not os.path.exists(fp):
        raise FileNotFoundError(f"Bank not found: {fp}")
    raw_bytes = open(fp, "rb").read()
    bank = json.loads(raw_bytes.decode("utf-8"))
    pool = bank.get("pool") or []

    # Track stems currently in bank (excluding each item's own slot during check)
    norm_counts: dict[str, int] = {}
    for q in pool:
        ns = norm_stem(q.get("text", ""))
        norm_counts[ns] = norm_counts.get(ns, 0) + 1

    other_norm_stems: set[str] = set()
    other_raw_stems: set[str] = set()
    for other_fp in glob.glob(os.path.join(BANK_DIR, "*.json")):
        if os.path.abspath(other_fp) == os.path.abspath(fp):
            continue
        try:
            other_pool = json.load(open(other_fp, encoding="utf-8")).get("pool") or []
        except Exception:
            continue
        for oq in other_pool:
            ot = oq.get("text", "")
            if ot:
                other_norm_stems.add(norm_stem(ot))
                rs = raw_stem(ot)
                if len(rs) > 25:
                    other_raw_stems.add(rs)

    modified = 0
    flagged_dups = []
    rolled_back = 0

    for idx, q in enumerate(pool):
        orig_text = q.get("text", "")
        cand = strip_wrappers(orig_text, track)
        if not cand or cand == orig_text or len(cand) < 8:
            continue
        old_ns = norm_stem(orig_text)
        new_ns = norm_stem(cand)
        new_rs = raw_stem(cand)
        if (new_ns != old_ns and norm_counts.get(new_ns, 0) > 0) or (
            len(new_rs) > 25 and (new_rs in other_raw_stems or new_ns in other_norm_stems)
        ):
            # Unwrapping would create an intra-bank or cross-bank duplicate stem — flag for GPU REPLACE
            flagged_dups.append(q.get("id"))
            continue

        snap = copy.deepcopy(q)
        q["text"] = cand
        if not q.get("sympy_cert") and q.get("educator_review_hash"):
            q["educator_review_hash"] = compute_educator_hash(q)
        errs = verify_item(q)
        if errs:
            pool[idx] = snap
            rolled_back += 1
            continue

        norm_counts[old_ns] = max(0, norm_counts.get(old_ns, 1) - 1)
        norm_counts[new_ns] = norm_counts.get(new_ns, 0) + 1
        modified += 1

    gate_ok = True
    if modified and not dry_run:
        with open(fp, "w", encoding="utf-8") as f:
            json.dump(bank, f, ensure_ascii=False, indent=2)
            f.write("\n")
        for cmd in [
            ["node", "scripts/validate-banks.js", track],
            ["python3", "scripts/quality_engine/audit_bank_integrity.py", "--track", track],
            ["python3", "scripts/quality_engine/verify_bank_sympy.py", "--track", track],
        ]:
            res = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
            if res.returncode != 0:
                gate_ok = False
                open(fp, "wb").write(raw_bytes)
                print(f"❌ [{track}] Rolled back after gate failure: {' '.join(cmd)}\n{res.stdout}\n{res.stderr}", file=sys.stderr)
                break

    return {
        "track": track,
        "total": len(pool),
        "modified": modified if gate_ok else 0,
        "flagged_for_replace": len(flagged_dups),
        "flagged_ids": flagged_dups[:50],
        "rolled_back_items": rolled_back,
        "gate_ok": gate_ok,
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--tracks", help="Comma-separated list of track slugs")
    ap.add_argument("--wave-size", type=int, default=2, help="Auto-pick top N polluted tracks if --tracks omitted")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--report", help="Optional path to write JSON wave summary")
    args = ap.parse_args()

    if args.tracks:
        tracks = [t.strip() for t in args.tracks.split(",") if t.strip()]
    else:
        # Rank banks by LEAD_29 + EN-on-AR occurrences
        scored = []
        for bp in sorted(glob.glob(os.path.join(BANK_DIR, "*.json"))):
            tr = os.path.splitext(os.path.basename(bp))[0]
            pool = json.load(open(bp, encoding="utf-8")).get("pool") or []
            hits = sum(
                1 for q in pool
                if LEAD_MID_RE.search(q.get("text", ""))
                or LEAD_ONLY_RE.search(q.get("text", ""))
                or (tr in ("qudrat", "tahsili") and EN_PREFIX_ON_AR_RE.search(q.get("text", "")))
            )
            if hits:
                scored.append((hits, tr))
        scored.sort(reverse=True)
        tracks = [tr for _, tr in scored[: args.wave_size]]

    results = []
    for tr in tracks:
        res = clean_track(tr, dry_run=args.dry_run)
        results.append(res)
        print(
            f"[{tr:<10}] total={res['total']:>4} unwrapped={res['modified']:>4} "
            f"flagged_dups={res['flagged_for_replace']:>4} rolled_back={res['rolled_back_items']} gate_ok={res['gate_ok']}"
        )

    summary = {"dry_run": args.dry_run, "tracks": results}
    if args.report:
        with open(args.report, "w", encoding="utf-8") as f:
            json.dump(summary, f, ensure_ascii=False, indent=2)
    return 0 if all(r["gate_ok"] for r in results) else 1


if __name__ == "__main__":
    sys.exit(main())
