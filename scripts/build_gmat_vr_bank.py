#!/usr/bin/env python3
"""
Build the complete 1,280-item GMAT Focus Verbal Reasoning question bank
at bank-data/gmatvr.json (Schema v2, track: "gmatvr").

8 chapters x 160 items = 1,280 items:
  1. gmatvr-about               (160)
  2. gmatvr-cr-structure-boldface (160)
  3. gmatvr-cr-assumptions      (160)
  4. gmatvr-cr-strengthen-weaken (160)
  5. gmatvr-cr-paradox-flaws    (160)
  6. gmatvr-rc-main-purpose     (160)
  7. gmatvr-rc-inference-detail (160)
  8. gmatvr-rc-business-science (160)
"""

from __future__ import annotations

import json
import random
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCRIPTS_DIR = ROOT / 'scripts'
QE_DIR = SCRIPTS_DIR / 'quality_engine'
for p in (str(SCRIPTS_DIR), str(QE_DIR)):
    if p not in sys.path:
        sys.path.insert(0, p)

from gmat_generators.common import RedundancyTracker
from gmat_generators.vr_part import (
    build_cr_assumptions_160,
    build_cr_paradox_flaws_160,
    build_cr_strengthen_weaken_160,
    build_cr_structure_boldface_160,
    build_rc_business_science_160,
    build_rc_inference_detail_160,
    build_rc_main_purpose_160,
    build_vr_about_160,
)
from verify_bank_sympy import verify_item


def main() -> None:
    rng = random.Random(20260410)
    tracker = RedundancyTracker()

    builders = [
        ('gmatvr-about', build_vr_about_160),
        ('gmatvr-cr-structure-boldface', build_cr_structure_boldface_160),
        ('gmatvr-cr-assumptions', build_cr_assumptions_160),
        ('gmatvr-cr-strengthen-weaken', build_cr_strengthen_weaken_160),
        ('gmatvr-cr-paradox-flaws', build_cr_paradox_flaws_160),
        ('gmatvr-rc-main-purpose', build_rc_main_purpose_160),
        ('gmatvr-rc-inference-detail', build_rc_inference_detail_160),
        ('gmatvr-rc-business-science', build_rc_business_science_160),
    ]

    pool: list[dict] = []
    for ch_idx, (expected_topic, fn) in enumerate(builders):
        targets_160 = [0, 1, 2, 3] * 40
        rng.shuffle(targets_160)
        start_idx = 1 + ch_idx * 160
        chapter_items = fn(start_idx, targets_160, tracker)
        assert len(chapter_items) == 160, f'{expected_topic}: expected 160, got {len(chapter_items)}'
        assert all(it['topic_id'] == expected_topic for it in chapter_items)
        assert Counter(it['difficulty'] for it in chapter_items) == {
            'easy': 54,
            'medium': 53,
            'hard': 53,
        }, f'{expected_topic}: bad difficulty distribution'
        assert Counter(it['answer'] for it in chapter_items) == {
            0: 40,
            1: 40,
            2: 40,
            3: 40,
        }, f'{expected_topic}: bad answer distribution'
        pool.extend(chapter_items)

    assert len(pool) == 1280, f'Expected 1,280 total items, got {len(pool)}'
    assert all(it.get('calc') is False for it in pool), 'Expected calc=False on all items'

    verify_failures: list[tuple[str, list]] = []
    for it in pool:
        errs = verify_item(it)
        if errs:
            verify_failures.append((it['id'], errs))
    assert not verify_failures, f'verify_item failed on {len(verify_failures)} items: {verify_failures[:3]}'

    ans_counts = [sum(1 for it in pool if it['answer'] == c) for c in range(4)]
    expected_c = len(pool) / 4.0
    chi2 = sum(((c - expected_c) ** 2) / expected_c for c in ans_counts)

    sympy_cnt = sum(1 for it in pool if 'sympy_cert' in it)
    hash_cnt = sum(1 for it in pool if 'educator_review_hash' in it)
    table_cnt = sum(1 for it in pool if (it.get('figure') or {}).get('type') == 'table')
    bars_cnt = sum(1 for it in pool if (it.get('figure') or {}).get('type') == 'bars')

    out_path = ROOT / 'bank-data' / 'gmatvr.json'
    out_obj = {'schemaVersion': 2, 'track': 'gmatvr', 'pool': pool}
    with out_path.open('w', encoding='utf-8') as f:
        json.dump(out_obj, f, ensure_ascii=False, indent=2)
        f.write('\n')

    print(f'Wrote {out_path} ({len(pool)} items)')
    print(f'Answer counts: {ans_counts} (chi2 = {chi2:.2f})')
    print(f'Verification certificates: sympy_cert={sympy_cnt}, educator_review_hash={hash_cnt}')
    print(f'Figures: total={table_cnt + bars_cnt} (table={table_cnt}, bars={bars_cnt})')


if __name__ == '__main__':
    main()
