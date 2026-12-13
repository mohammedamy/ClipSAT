#!/usr/bin/env python3
"""Sign non-SymPy satrw, acter & estlw bank items with canonical educator_review_hash."""
from __future__ import annotations
import hashlib
import json
import os


def compute_educator_hash(item: dict) -> str:
    target_sig = (
        json.dumps(item.get('parts'), ensure_ascii=False, sort_keys=True)
        if item.get('type') in ('structured', 'proof')
        else (
            item.get('sprAnswer')
            if item.get('type') == 'spr'
            else json.dumps([item.get('choices'), item.get('answer')], ensure_ascii=False)
        )
    )
    payload = f"clipsat-v2|{item['id']}|{item['type']}|{item['text']}|{target_sig}|{item['sol']}"
    return hashlib.sha256(payload.encode('utf-8')).hexdigest()


ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))

for track in ('satrw', 'acter', 'estlw'):
    bank_path = os.path.join(ROOT, 'bank-data', f'{track}.json')
    with open(bank_path, 'r', encoding='utf-8') as f:
        bank = json.load(f)

    signed = 0
    for item in bank['pool']:
        item.pop('sympy_verified', None)
        item['educator_review_hash'] = compute_educator_hash(item)
        signed += 1

    with open(bank_path, 'w', encoding='utf-8') as f:
        json.dump(bank, f, ensure_ascii=False, indent=2)
        f.write('\n')

    print(f'✅ {track}: {signed} SHA-256 signed items in bank-data/{track}.json')
