'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const H = require('./est2_act2_sci_bank_helpers');
const { buildAct2Ch1, buildAct2Ch2 } = require('./est2_act2_pools_phys_act_12');
const { buildAct2Ch3, buildAct2Ch4 } = require('./est2_act2_pools_phys_act_34');
const { buildAct2Ch5, buildAct2Ch6 } = require('./est2_act2_pools_phys_act_56');
const { buildAct2Ch7, buildAct2Ch8 } = require('./est2_act2_pools_phys_act_78');

const ROOT = path.resolve(__dirname, '..');

function signNonSympyItems(trackId) {
  const bankPath = path.join(ROOT, 'bank-data', `${trackId}.json`);
  const pyCode = [
    'import json, sys',
    `sys.path.insert(0, ${JSON.stringify(path.join(ROOT, 'scripts', 'quality_engine'))})`,
    'from verify_bank_sympy import compute_educator_hash',
    `p = ${JSON.stringify(bankPath)}`,
    'with open(p, "r", encoding="utf-8") as f:',
    '    data = json.load(f)',
    'sympy_n = 0',
    'hash_n = 0',
    'for item in data["pool"]:',
    '    if item.get("sympy_cert"):',
    '        item.pop("educator_review_hash", None)',
    '        sympy_n += 1',
    '    else:',
    '        item["educator_review_hash"] = compute_educator_hash(item)',
    '        hash_n += 1',
    'with open(p, "w", encoding="utf-8") as f:',
    '    json.dump(data, f, ensure_ascii=False, indent=2)',
    '    f.write("\\n")',
    'print(f"[sign] {data[\'track\']}: {sympy_n} sympy_cert + {hash_n} educator_review_hash = {sympy_n + hash_n}")',
  ].join('\n');

  const out = execFileSync('python3', ['-c', pyCode], { cwd: ROOT, encoding: 'utf8' });
  process.stdout.write(out);
}

function main() {
  console.log('Building ACT Subject Test — Physics (act2phys) question bank...');
  const pool = [
    ...buildAct2Ch1(),
    ...buildAct2Ch2(),
    ...buildAct2Ch3(),
    ...buildAct2Ch4(),
    ...buildAct2Ch5(),
    ...buildAct2Ch6(),
    ...buildAct2Ch7(),
    ...buildAct2Ch8(),
  ];

  H.writeAndVerifySciTrack('act2phys', true, pool);
  signNonSympyItems('act2phys');

  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', 'act2phys.json'), 'utf8'));
  const counts = { A: 0, B: 0, C: 0, D: 0 };
  let calcTrue = 0;
  let svgCount = 0;
  let tableCount = 0;
  for (const q of raw.pool) {
    counts[q.answer] = (counts[q.answer] || 0) + 1;
    if (q.calc === true) calcTrue++;
    if (q.figure) {
      if (q.figure.type === 'table' || q.figure.type === 'twoWay') tableCount++;
      else svgCount++;
    }
  }
  console.log(
    `[summary] act2phys: total=${raw.pool.length} calc=${calcTrue} svg=${svgCount} table=${tableCount} mcq=${JSON.stringify(counts)}`
  );
}

if (require.main === module) {
  main();
}

module.exports = { main };
