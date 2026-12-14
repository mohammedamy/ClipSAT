#!/usr/bin/env python3
"""
scripts/build_gmat_di_bank.py
Generates ClipSAT's canonical Schema v2 1,280-item GMAT™ Focus Data Insights bank
(bank-data/gmatdi.json — 8 x 160 Data Insights On-Screen Calculator items)
with 100% zero redundancy, chi^2 = 0.00, 54E/53M/53H per chapter, and 40 each of 0..3 per chapter.
"""

from __future__ import annotations
from collections import Counter
import json
import os
import random
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from gmat_generators.common import RedundancyTracker, compute_educator_hash  # noqa: E402
from gmat_generators.di_part2 import (  # noqa: E402
    build_di_about_160,
    build_di_ds_algebra_160,
    build_di_ds_number_ineq_160,
    build_di_ds_word_stats_160,
    build_di_table_analysis_160,
    build_di_graphics_interp_160,
    build_di_two_part_160,
    build_di_multi_source_160,
)

ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, '..'))
OUT_PATH = os.path.join(ROOT, 'bank-data', 'gmatdi.json')

RNG = random.Random(20261214)


def main() -> int:
    tracker = RedundancyTracker()
    builders = [
        build_di_about_160,
        build_di_ds_algebra_160,
        build_di_ds_number_ineq_160,
        build_di_ds_word_stats_160,
        build_di_table_analysis_160,
        build_di_graphics_interp_160,
        build_di_two_part_160,
        build_di_multi_source_160,
    ]

    all_items: list[dict] = []
    seq_idx = 1

    for builder in builders:
        targets_160 = [0, 1, 2, 3] * 40
        RNG.shuffle(targets_160)
        bucket = builder(seq_idx, targets_160, tracker)
        assert len(bucket) == 160, f'{builder.__name__}: expected 160 items, got {len(bucket)}'

        diff_counts = Counter(q['difficulty'] for q in bucket)
        assert diff_counts == {'easy': 54, 'medium': 53, 'hard': 53}, (
            f'{builder.__name__}: bad difficulty distribution {diff_counts}'
        )
        ans_counts = [sum(1 for q in bucket if q['answer'] == i) for i in range(4)]
        assert ans_counts == [40, 40, 40, 40], (
            f'{builder.__name__}: bad chapter answer counts {ans_counts}'
        )
        assert all(q.get('calc') is True for q in bucket), (
            f'{builder.__name__}: found calc != True item'
        )

        for q in bucket:
            expected_id = f'gmatdi-{seq_idx:04d}'
            if q['id'] != expected_id:
                q['id'] = expected_id
                if not q.get('sympy_cert'):
                    q['educator_review_hash'] = compute_educator_hash(q)
            seq_idx += 1
            all_items.append(q)

    assert len(all_items) == 1280, f'Expected 1280 items, got {len(all_items)}'
    global_ans = [sum(1 for q in all_items if q['answer'] == i) for i in range(4)]
    assert global_ans == [320, 320, 320, 320], f'Unbalanced global answers: {global_ans}'

    out = {'schemaVersion': 2, 'track': 'gmatdi', 'pool': all_items}
    with open(OUT_PATH, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
        f.write('\n')

    fig_count = sum(1 for q in all_items if 'figure' in q)
    tbl_count = sum(1 for q in all_items if q.get('figure', {}).get('type') in ('table', 'two_way_table'))
    svg_count = fig_count - tbl_count
    sym_count = sum(1 for q in all_items if q.get('sympy_verified'))
    hash_count = sum(1 for q in all_items if q.get('educator_review_hash'))
    calc_count = sum(1 for q in all_items if q.get('calc') is True)
    print(
        f'✅ Wrote {OUT_PATH}: {len(all_items)} items | calc={calc_count} | '
        f'figures={fig_count} (tables={tbl_count}, svg={svg_count}) | '
        f'sympy={sym_count} hash={hash_count} | answers={global_ans} chi2=0.00'
    )
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
