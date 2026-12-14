'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const H = require('./est2_act2_sci_bank_helpers');
const { buildAllEst2Chem, buildAllAct2Chem } = require('./est2_act2_pools_chem');
const { buildEst2Act2ChemCurricula } = require('./est2_act2_curr_chem');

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
  console.log('Building EST II Chemistry (est2chem) & ACT Subject Test Chemistry (act2chem) question banks...');
  const est2Pool = buildAllEst2Chem();
  const act2Pool = buildAllAct2Chem();

  H.writeAndVerifySciTrack('est2chem', true, est2Pool);
  H.writeAndVerifySciTrack('act2chem', true, act2Pool);

  signNonSympyItems('est2chem');
  signNonSympyItems('act2chem');

  console.log('Building EST II & ACT II Chemistry bilingual curricula, 50-item practice sets & hubs...');
  for (const t of ['est2chem', 'act2chem']) {
    fs.mkdirSync(path.join(ROOT, 'src', t), { recursive: true });
  }
  buildEst2Act2ChemCurricula();

  for (const t of ['est2chem', 'act2chem']) {
    const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', `${t}.json`), 'utf8'));
    const counts = { A: 0, B: 0, C: 0, D: 0 };
    let calcTrue = 0;
    let svgCount = 0;
    let tableCount = 0;
    for (const q of raw.pool) {
      const k = ['A', 'B', 'C', 'D'][q.answer];
      counts[k] = (counts[k] || 0) + 1;
      if (q.calc === true) calcTrue++;
      if (q.figure) {
        if (q.figure.type === 'table' || q.figure.type === 'two_way_table') tableCount++;
        else svgCount++;
      }
    }
    console.log(
      `[summary] ${t}: total=${raw.pool.length} calc=${calcTrue} svg=${svgCount} table=${tableCount} mcq=${JSON.stringify(counts)}`
    );
  }
}

if (require.main === module) {
  main();
}

module.exports = { main };
