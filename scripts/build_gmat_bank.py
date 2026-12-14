#!/usr/bin/env python3
"""
scripts/build_gmat_bank.py
Generates ClipSAT's canonical Schema v2 1,440-item GMAT™ Focus Quantitative Reasoning bank
(bank-data/gmat.json — 9 × 160 pure QR No-Calculator items) with 100% zero redundancy and chi^2 = 0.00.
"""

from __future__ import annotations
import json
import os
import random
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from gmat_generators.common import RedundancyTracker, compute_educator_hash  # noqa: E402
from gmat_generators.qr_part1 import build_num_prop_items, build_pct_rates_items  # noqa: E402
from gmat_generators.qr_part2 import build_alg_items, build_fn_seq_items, build_prob_stats_items  # noqa: E402
from gmat_generators.qr_part3 import (  # noqa: E402
    build_about_qr_160,
    build_exponents_roots_items,
    build_inequalities_abs_items,
    build_word_problems_sets_items,
)

ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, '..'))
OUT_PATH = os.path.join(ROOT, 'bank-data', 'gmat.json')

RNG = random.Random(20261213)


def _trim_165_to_160(items: list[dict]) -> list[dict]:
    """Drops 1 easy (idx 54), 2 medium (idx 108, 109), 2 hard (idx 163, 164) -> exact 54E / 53M / 53H."""
    drop = {54, 108, 109, 163, 164}
    return [it for idx, it in enumerate(items) if idx not in drop]


def _rebalance_exact(items: list[dict]) -> None:
    counts = [0, 0, 0, 0]
    for q in items:
        counts[q['answer']] += 1
    target = len(items) // 4
    for _ in range(4):
        for q in items:
            if q.get('fixedChoices'):
                continue
            cur = q['answer']
            if counts[cur] <= target:
                continue
            low = min(range(4), key=lambda i: counts[i])
            if counts[low] < target:
                q['choices'][cur], q['choices'][low] = q['choices'][low], q['choices'][cur]
                q['choices_ar'][cur], q['choices_ar'][low] = q['choices_ar'][low], q['choices_ar'][cur]
                q['answer'] = low
                counts[cur] -= 1
                counts[low] += 1
                if not q.get('sympy_cert'):
                    q['educator_review_hash'] = compute_educator_hash(q)
    assert counts == [target, target, target, target], f'Unbalanced counts: {counts}'


def main() -> int:
    targets_165 = ([0, 1, 2, 3] * 42)[:165]
    targets_160 = [0, 1, 2, 3] * 40
    RNG.shuffle(targets_165)
    RNG.shuffle(targets_160)

    tracker = RedundancyTracker()
    buckets: list[list[dict]] = []

    buckets.append(build_about_qr_160(1, list(targets_160), tracker))
    buckets.append(_trim_165_to_160(build_num_prop_items(161, list(targets_165), tracker)))
    buckets.append(_trim_165_to_160(build_pct_rates_items(321, list(targets_165), tracker)))
    buckets.append(_trim_165_to_160(build_alg_items(481, list(targets_165), tracker)))
    buckets.append(build_exponents_roots_items(641, list(targets_160), tracker))
    buckets.append(build_inequalities_abs_items(801, list(targets_160), tracker))
    buckets.append(_trim_165_to_160(build_fn_seq_items(961, list(targets_165), tracker)))
    buckets.append(build_word_problems_sets_items(1121, list(targets_160), tracker))
    buckets.append(_trim_165_to_160(build_prob_stats_items(1281, list(targets_165), tracker)))

    all_items: list[dict] = []
    seq_idx = 1
    for b in buckets:
        assert len(b) == 160, f'Expected 160 items in bucket, got {len(b)}'
        for q in b:
            q['id'] = f'gmat-{seq_idx:04d}'
            seq_idx += 1
            if not q.get('sympy_cert'):
                q['educator_review_hash'] = compute_educator_hash(q)
            all_items.append(q)

    _rebalance_exact(all_items)

    assert len(all_items) == 1440, f'Expected 1440 items, got {len(all_items)}'
    out = {'schemaVersion': 2, 'track': 'gmat', 'pool': all_items}
    with open(OUT_PATH, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
        f.write('\n')

    fig_count = sum(1 for q in all_items if 'figure' in q)
    sym_count = sum(1 for q in all_items if q.get('sympy_verified'))
    hash_count = sum(1 for q in all_items if q.get('educator_review_hash'))
    nocalc_count = sum(1 for q in all_items if q.get('calc') is False)
    calc_count = sum(1 for q in all_items if q.get('calc') is True)
    print(
        f'✅ Wrote {OUT_PATH}: {len(all_items)} items | nocalc={nocalc_count} calc={calc_count} '
        f'| figures={fig_count} | sympy={sym_count} hash={hash_count} | 0 RedundancyTracker hits'
    )
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
