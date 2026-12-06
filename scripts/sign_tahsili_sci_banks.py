#!/usr/bin/env python3
"""Sign non-SymPy tahphys, tahchem & tahbio bank items with canonical educator_review_hash."""
from __future__ import annotations
import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.join(ROOT, 'scripts', 'quality_engine'))
from verify_bank_sympy import compute_educator_hash  # noqa: E402

for track in ('tahphys', 'tahchem', 'tahbio'):
    bank_path = os.path.join(ROOT, 'bank-data', f'{track}.json')
    with open(bank_path, 'r', encoding='utf-8') as f:
        bank = json.load(f)

    signed = 0
    sympy_cnt = 0
    for item in bank['pool']:
        if item.get('sympy_cert'):
            item.pop('educator_review_hash', None)
            sympy_cnt += 1
        else:
            item['educator_review_hash'] = compute_educator_hash(item)
            signed += 1

    with open(bank_path, 'w', encoding='utf-8') as f:
        json.dump(bank, f, ensure_ascii=False, indent=2)
        f.write('\n')

    print(f'✅ {track}: {sympy_cnt} SymPy-certified + {signed} SHA-256 signed items in bank-data/{track}.json')
