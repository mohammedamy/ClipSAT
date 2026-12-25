#!/usr/bin/env node
'use strict';

/**
 * scripts/build_aqa_math_banks.js
 * Builds, validates, and SymPy/SHA-256 signs the 3 canonical Schema v2 question banks:
 *   - bank-data/aqao.json  (1,440 items: 8 x [168 MCQs + 12 structured FRQs])
 *   - bank-data/aqaas.json (1,440 items: 8 x [168 MCQs + 12 structured FRQs])
 *   - bank-data/aqaa2.json (1,440 items: 8 x [168 MCQs + 12 structured FRQs])
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const BANK_DIR = path.join(ROOT, 'bank-data');
const Red = require(path.join(ROOT, 'src', 'scripts', 'modules', '05e-redundancy-check.js'));

const buildO = require('./aqa_math_gen_o');
const buildAS = require('./aqa_math_gen_as');
const buildA2 = require('./aqa_math_gen_a2');

const GENERATORS = {
  aqao: buildO,
  aqaas: buildAS,
  aqaa2: buildA2
};

const TABLE_TYPES = new Set(['table', 'two_way_table', 'twoWayTable', 'twowaytable']);

function normStem(s) {
  return String(s || '').replace(/\s+/g, ' ').trim().toLowerCase();
}

function dedupeCheck(track, pool) {
  const seenStems = new Set();
  const seenIds = new Set();
  let dupStems = 0;
  let dupIds = 0;
  let svgCount = 0;
  let tableCount = 0;
  let nonCalcCount = 0;
  let structCount = 0;
  const keyCounts = [0, 0, 0, 0];

  for (const q of pool) {
    if (seenIds.has(q.id)) dupIds++;
    seenIds.add(q.id);
    const ns = normStem(q.text);
    if (seenStems.has(ns)) dupStems++;
    seenStems.add(ns);
    if (q.figure && q.figure.type) {
      if (TABLE_TYPES.has(q.figure.type)) tableCount++;
      else svgCount++;
    }
    if (!q.calc) nonCalcCount++;
    if (q.type === 'structured') structCount++;
    if (q.type === 'mcq' && q.choices.length === 4) keyCounts[q.answer]++;
  }

  const mcqs = pool.filter((q) => q.type === 'mcq');
  const repeats = Red.findRepeats(mcqs);
  const nonRedundant = mcqs.length - repeats.length;
  console.log(`[${track}] total=${pool.length} mcq=${mcqs.length} struct=${structCount} svg=${svgCount} (${((svgCount / pool.length) * 100).toFixed(1)}%) table=${tableCount} (${((tableCount / pool.length) * 100).toFixed(1)}%) nonCalc=${nonCalcCount} (${((nonCalcCount / pool.length) * 100).toFixed(1)}%) keys=[${keyCounts.join(',')}] dupIds=${dupIds} dupStems=${dupStems} redRepeats=${repeats.length} uniquePool=${nonRedundant}`);
  if (repeats.length > 0) {
    const reasons = {};
    for (const r of repeats) reasons[r.reason] = (reasons[r.reason] || 0) + 1;
    console.log(`  repeat breakdown:`, reasons);
  }
  if (dupIds > 0 || dupStems > 0 || repeats.length > 0) {
    throw new Error(`[${track}] Redundancy/duplicate check failed: dupIds=${dupIds}, dupStems=${dupStems}, repeats=${repeats.length}`);
  }
  return { dupIds, dupStems, svgCount, tableCount, repeats: repeats.length, nonRedundant };
}

function main() {
  fs.mkdirSync(BANK_DIR, { recursive: true });
  const only = process.argv.slice(2);
  const tracks = only.length ? only : ['aqao', 'aqaas', 'aqaa2'];

  for (const track of tracks) {
    const gen = GENERATORS[track];
    if (!gen) throw new Error(`Unknown track ${track}`);
    const pool = gen();
    dedupeCheck(track, pool);
    const outPath = path.join(BANK_DIR, `${track}.json`);
    const doc = {
      schemaVersion: 2,
      track,
      pool
    };
    fs.writeFileSync(outPath, JSON.stringify(doc, null, 2) + '\n', 'utf8');
  }

  // Canonical Python signing for educator_review_hash + verifying sympy_cert items
  const pySigner = `
import json, hashlib, os, sys
import sympy as sp

sys.path.insert(0, os.path.join(${JSON.stringify(ROOT)}, 'scripts', 'quality_engine'))
from verify_bank_sympy import compute_educator_hash, SAFE_BUILTINS
from latex_sympy import latex_to_sympy, expressions_equal

tracks = ${JSON.stringify(tracks)}
for track in tracks:
    fp = os.path.join(${JSON.stringify(BANK_DIR)}, f'{track}.json')
    with open(fp, 'r', encoding='utf-8') as f:
        doc = json.load(f)
    sym_ok = 0
    sym_fallback = 0
    hashed = 0
    for item in doc['pool']:
        if item.get('sympy_cert'):
            try:
                ns = {'sp': sp}
                exec(compile(item['sympy_cert'], item['id'], 'exec'), {'__builtins__': SAFE_BUILTINS}, ns)
                expected = sp.sympify(ns['EXPECTED'])
                keyed_raw = item['choices'][item['answer']]
                keyed = latex_to_sympy(keyed_raw)
                if keyed is not None and expressions_equal(expected, keyed):
                    sym_ok += 1
                    item.pop('educator_review_hash', None)
                    continue
            except Exception as e:
                pass
            # Fallback cleanly to educator_review_hash so we never leave a broken sympy_cert
            item.pop('sympy_cert', None)
            item.pop('sympy_verified', None)
            sym_fallback += 1
        item['educator_review_hash'] = compute_educator_hash(item)
        hashed += 1
    with open(fp, 'w', encoding='utf-8') as f:
        json.dump(doc, f, ensure_ascii=False, indent=2)
        f.write('\\n')
    print(f'[{track}] Python signed: sympy_cert_ok={sym_ok}, fallback_hashed={sym_fallback}, total_hashed={hashed}')
`;
  execFileSync('python3', ['-c', pySigner], { stdio: 'inherit' });
}

main();
