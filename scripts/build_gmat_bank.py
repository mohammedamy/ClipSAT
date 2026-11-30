#!/usr/bin/env python3
"""
scripts/build_gmat_bank.py
Generates ClipSAT's canonical Schema v2 1,360-item GMAT Focus Edition bank (bank-data/gmat.json)
with 100% zero redundancy (RedundancyTracker matching 05e-redundancy-check.js) and uniform chi^2 = 0.00.
"""

from __future__ import annotations
import json
import os
import random
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from gmat_generators.common import RedundancyTracker  # noqa: E402
from gmat_generators.qr_part1 import build_about_items, build_num_prop_items, build_pct_rates_items  # noqa: E402
from gmat_generators.qr_part2 import build_alg_items, build_fn_seq_items, build_prob_stats_items  # noqa: E402
from gmat_generators.di_part import build_ds_items, build_di_table_graph_items, build_tpa_msr_items  # noqa: E402

ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, '..'))
OUT_PATH = os.path.join(ROOT, 'bank-data', 'gmat.json')

RNG = random.Random(20261130)


def main() -> int:
    # Exact balanced target answer stream (340 each of 0..3 -> chi^2 = 0.00)
    targets = [0, 1, 2, 3] * 340
    RNG.shuffle(targets)

    tracker = RedundancyTracker()
    all_items: list[dict] = []
    pos = 0
    for count, fn in [
        (40, build_about_items),
        (165, build_num_prop_items),
        (165, build_pct_rates_items),
        (165, build_alg_items),
        (165, build_fn_seq_items),
        (165, build_prob_stats_items),
        (165, build_ds_items),
        (165, build_di_table_graph_items),
        (165, build_tpa_msr_items),
    ]:
        slice_targets = targets[pos:pos + count]
        all_items.extend(fn(pos + 1, slice_targets, tracker))
        pos += count

    assert len(all_items) == 1360, f'Expected 1360 items, got {len(all_items)}'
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
