'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const H = require('./est2_act2_sci_bank_helpers');
const { buildEst2Cell } = require('./est2_act2_pools_bio');
const { buildEst2BioCh2, buildEst2BioCh3 } = require('./est2_act2_pools_bio_est_23');
const { buildEst2BioCh4, buildEst2BioCh5 } = require('./est2_act2_pools_bio_est_45');
const { buildEst2BioCh6, buildEst2BioCh7 } = require('./est2_act2_pools_bio_est_67');
const { buildEst2BioCh8 } = require('./est2_act2_pools_bio_est_8');
const { buildAct2BioCh1, buildAct2BioCh2 } = require('./est2_act2_pools_bio_act_12');
const { buildAct2BioCh3, buildAct2BioCh4 } = require('./est2_act2_pools_bio_act_34');
const { buildAct2BioCh5, buildAct2BioCh6 } = require('./est2_act2_pools_bio_act_56');
const { buildAct2BioCh7, buildAct2BioCh8 } = require('./est2_act2_pools_bio_act_78');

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

function summarize(trackId) {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', `${trackId}.json`), 'utf8'));
  const counts = { A: 0, B: 0, C: 0, D: 0 };
  let calcFalse = 0;
  let svgCount = 0;
  let tableCount = 0;
  for (const q of raw.pool) {
    counts[q.answer] = (counts[q.answer] || 0) + 1;
    if (q.calc === false) calcFalse++;
    if (q.figure) {
      if (q.figure.type === 'table' || q.figure.type === 'twoWay') tableCount++;
      else svgCount++;
    }
  }
  console.log(
    `[summary] ${trackId}: total=${raw.pool.length} calcFalse=${calcFalse} svg=${svgCount} table=${tableCount} mcq=${JSON.stringify(counts)}`
  );
}

function main() {
  console.log('Building EST II Biology (est2bio) & ACT Subject Test — Biology (act2bio) question banks...');
  const est2Pool = [
    ...buildEst2Cell(),
    ...buildEst2BioCh2(),
    ...buildEst2BioCh3(),
    ...buildEst2BioCh4(),
    ...buildEst2BioCh5(),
    ...buildEst2BioCh6(),
    ...buildEst2BioCh7(),
    ...buildEst2BioCh8(),
  ];
  const act2Pool = [
    ...buildAct2BioCh1(),
    ...buildAct2BioCh2(),
    ...buildAct2BioCh3(),
    ...buildAct2BioCh4(),
    ...buildAct2BioCh5(),
    ...buildAct2BioCh6(),
    ...buildAct2BioCh7(),
    ...buildAct2BioCh8(),
  ];

  H.writeAndVerifySciTrack('est2bio', false, est2Pool);
  H.writeAndVerifySciTrack('act2bio', false, act2Pool);

  signNonSympyItems('est2bio');
  signNonSympyItems('act2bio');

  summarize('est2bio');
  summarize('act2bio');
}

if (require.main === module) {
  main();
}

module.exports = { main };
