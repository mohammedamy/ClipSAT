#!/usr/bin/env node
/**
 * scripts/test-pgat-quality.js
 * Comprehensive Post-Graduate Qudrat (PGAT / قدرات الجامعيين) quality, authenticity,
 * bilingual parity, No-Calc enforcement, QC ratio, SymPy/hash coverage & worksheet verification suite.
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const Red = require('../src/scripts/modules/05e-redundancy-check.js');

const ROOT = path.resolve(__dirname, '..');

let passed = 0;
function ok(msg) {
  passed++;
  console.log(`  ✓ ${msg}`);
}

function normStem(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/\\\(|\\\)|\\\[|\\\]|\$/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

console.log('Running Saudi ETEC / Qiyas PGAT (قدرات الجامعيين) Quality Verification Suite...');

// 1. Metadata & Chapter Curriculum Depth + Bilingual Parity
const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/pgat/_meta.json'), 'utf8'));
assert.strictEqual(meta.chapterOrder.length, 8, 'Expected 8 PGAT chapters');
assert.ok(meta.meta && meta.meta.scopeNotice && meta.meta.scopeNotice.ar, 'PGAT must carry bilingual scopeNotice');
assert.ok(/No Calculator|بدون آلة حاسبة/i.test(JSON.stringify(meta.meta)), 'PGAT metadata must state No Calculator policy');

let totalCallouts = 0;
let totalWE = 0;
let totalPP = 0;
const bankDomains = new Set();

const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data/pgat.json'), 'utf8'));
assert.strictEqual(bank.schemaVersion, 2, 'bank-data/pgat.json must use Schema v2');
assert.strictEqual(bank.track, 'pgat', 'bank-data/pgat.json track must equal pgat');
assert(bank.pool.length >= 1200, `Expected >= 1,200 PGAT items, got ${bank.pool.length}`);
for (const q of bank.pool) bankDomains.add(q.domain);

for (const slug of meta.chapterOrder) {
  const ch = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/pgat', `${slug}.json`), 'utf8'));
  const blocks = (ch.content && ch.content.blocks) || [];
  const texts = blocks.filter((b) => b.kind === 'text');
  const callouts = blocks.filter((b) => b.kind === 'callout');
  const wes = blocks.filter((b) => b.kind === 'workedExampleCard');
  const pps = blocks.filter((b) => b.kind === 'practiceProblem');
  const exps = blocks.filter((b) => b.kind === 'explorer');
  assert(texts.length >= 2, `${slug}: expected >= 2 text blocks`);
  assert(callouts.length >= 4, `${slug}: expected >= 4 callout blocks`);
  assert(wes.length >= 4, `${slug}: expected >= 4 workedExampleCard blocks`);
  assert(pps.length >= 5, `${slug}: expected >= 5 practiceProblem blocks`);
  assert(exps.length >= 1, `${slug}: expected >= 1 explorer block`);
  assert.ok(ch.quizWidget && Array.isArray(ch.quizWidget.domains) && ch.quizWidget.domains.some((d) => bankDomains.has(d)),
    `${slug}: quizWidget.domains must match bank-data/pgat.json domains`);
  totalCallouts += callouts.length;
  totalWE += wes.length;
  totalPP += pps.length;
}
ok(`Curriculum depth verified across 8 PGAT chapters (${totalCallouts} callouts, ${totalWE} worked examples, ${totalPP} practice items)`);

// 2. Practice Set & Interactive Activities Parity
const ps = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/pgat/_practice-set.json'), 'utf8'));
assert.strictEqual(ps.items.length, 50, `Expected 50 items in _practice-set.json, got ${ps.items.length}`);
let psFigs = 0;
const psSeen = new Set();
for (const it of ps.items) {
  const st = normStem(it.question.en);
  assert(!psSeen.has(st), `Duplicate practice-set question: ${st.slice(0, 80)}`);
  psSeen.add(st);
  assert.ok(it.question.en && it.question.ar, 'Practice set items must be bilingual');
  assert.ok(it.solution.en && it.solution.ar, 'Practice set solutions must be bilingual');
  if (it.fig) psFigs++;
}
assert(psFigs >= 12, `Expected >= 12 diagrams in _practice-set.json, got ${psFigs}`);
ok(`_practice-set.json verified (${ps.items.length} unique bilingual items, ${psFigs} diagrams)`);

const ixSrc = fs.readFileSync(path.join(ROOT, 'src/scripts/ix-data/pgat.js'), 'utf8');
const ixWin = {};
new Function('window', ixSrc)(ixWin);
const ixMap = {};
(ixWin.__ixData || []).forEach((fn) => fn(ixMap));
let ixCount = 0;
for (const chId of meta.chapterOrder) {
  const acts = ixMap[chId] || [];
  assert(acts.length >= 10, `Expected >= 10 IX activities in ${chId}, got ${acts.length}`);
  ixCount += acts.length;
}
assert.strictEqual(ixCount, 80, `Expected 80 PGAT IX activities, got ${ixCount}`);
ok(`Interactive IX deck verified (80 bilingual activities across all 8 chapters)`);

// 3. Bank Authenticity: No Calculator, QC ~30%, Arabic Shortcuts, SymPy/Hash, Zero Duplicate Stems
const seenStems = new Set();
let qcCount = 0;
let svgCount = 0;
let tblCount = 0;
let calcTrue = 0;
let sympyCount = 0;
let hashCount = 0;
let missingTactic = 0;
const counts = [0, 0, 0, 0];

for (const q of bank.pool) {
  if (q.calc !== false) calcTrue++;
  const st = normStem(q.text);
  assert(!seenStems.has(st), `Duplicate PGAT stem on ${q.id}`);
  seenStems.add(st);
  if (q.qc_col_a && q.qc_col_b) {
    assert(q.qc_col_a_ar && q.qc_col_b_ar, `${q.id}: QC item must have Arabic column headers`);
    qcCount++;
  }
  if (q.figure) {
    if (q.figure.type === 'table' || q.figure.type === 'two_way_table') tblCount++;
    else svgCount++;
  }
  if (q.sympy_cert) sympyCount++;
  else if (/^[a-f0-9]{64}$/.test(String(q.educator_review_hash || ''))) hashCount++;
  else assert.fail(`${q.id}: missing both sympy_cert and educator_review_hash`);

  if (!/الطريقة السريعة|تكتيك|فكرة الحل السريع/.test(q.sol_ar || '')) missingTactic++;
  assert(Array.isArray(q.choices_ar) && q.choices_ar.length === 4, `${q.id}: must have 4 Arabic choices`);
  counts[q.answer]++;
}

assert.strictEqual(calcTrue, 0, `All PGAT items must strictly have calc: false (found ${calcTrue} violations)`);
assert.strictEqual(missingTactic, 0, `Expected 0 items missing Arabic Quick Tactic in sol_ar (found ${missingTactic})`);
const qcPct = (qcCount / bank.pool.length) * 100;
const svgPct = (svgCount / bank.pool.length) * 100;
const tblPct = (tblCount / bank.pool.length) * 100;
assert(qcPct >= 28 && qcPct <= 33, `QC ratio ${qcPct.toFixed(1)}% outside [28%, 33%]`);
assert(svgPct >= 35, `SVG ratio ${svgPct.toFixed(1)}% < 35%`);
assert(tblPct >= 15, `Table ratio ${tblPct.toFixed(1)}% < 15%`);

const expCount = bank.pool.length / 4;
const chi2 = counts.reduce((acc, c) => acc + Math.pow(c - expCount, 2) / expCount, 0);
assert(chi2 < 4.0, `PGAT answer distribution chi² = ${chi2.toFixed(3)} (>= 4.0)`);
ok(`Bank verified: ${bank.pool.length} unique items, calc:false 100%, QC=${qcCount} (${qcPct.toFixed(1)}%), SVGs=${svgPct.toFixed(1)}%, Tables=${tblPct.toFixed(1)}%, chi²=${chi2.toFixed(3)}, SymPy=${sympyCount}, Hashes=${hashCount}`);

// 4. Cross-Bank Independence (< 5% overlap vs Qudrat, Tahsili & GATEN)
for (const otherId of ['qudrat', 'tahsili', 'gaten']) {
  const otherPool = JSON.parse(fs.readFileSync(path.join(ROOT, `bank-data/${otherId}.json`), 'utf8')).pool || [];
  const otherStems = new Set(otherPool.map((q) => normStem(q.text)));
  let shared = 0;
  for (const s of seenStems) if (otherStems.has(s)) shared++;
  const pct = (shared / seenStems.size) * 100;
  assert(pct < 5.0, `Overlap pgat <-> ${otherId} is ${pct.toFixed(2)}% (>= 5%)`);
}
ok('Cross-bank overlap vs qudrat, tahsili & gaten strictly < 5%');

// 5. Worksheets, 32 PDFs & 20 Full Printable CBT Exams
const wsFiles = fs.readdirSync(path.join(ROOT, 'tools/worksheet_gen/topics/pgat')).filter((f) => f.endsWith('.json')).sort();
assert.strictEqual(wsFiles.length, 16, `Expected 16 bilingual PGAT worksheets (8 EN + 8 AR), found ${wsFiles.length}`);
for (const wf of wsFiles) {
  const ws = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/worksheet_gen/topics/pgat', wf), 'utf8'));
  const qs = (ws.sections || []).flatMap((s) => s.questions || []);
  assert.strictEqual(qs.length, 30, `${wf}: expected 30 items, got ${qs.length}`);
  if (wf.endsWith('-ar.json')) {
    const uniqAr = new Set(qs.map((x) => normStem(x.q)));
    assert.strictEqual(uniqAr.size, qs.length, `${wf}: duplicate Arabic prompt found`);
  } else {
    assert.strictEqual(Red.findRepeats(qs.map((x, idx) => ({ id: `${wf}-${idx}`, text: x.q }))).length, 0, `${wf}: intra-sheet repeat found`);
  }
}

const dlDir = path.join(ROOT, 'public/downloads/pgat');
const pdfs = fs.readdirSync(dlDir).filter((f) => f.endsWith('.pdf'));
const exams = fs.readdirSync(dlDir).filter((f) => f.endsWith('-exam.html'));
assert.strictEqual(pdfs.length, 32, `Expected 32 PGAT PDFs, found ${pdfs.length}`);
assert.strictEqual(exams.length, 20, `Expected 20 printable PGAT full exams (10 EN + 10 AR), found ${exams.length}`);
for (const pf of pdfs) {
  assert(fs.statSync(path.join(dlDir, pf)).size >= 35000, `PDF ${pf} < 35 KB`);
}
const mf = JSON.parse(fs.readFileSync(path.join(dlDir, 'manifest.json'), 'utf8'));
assert.strictEqual(mf.length, 36, `Expected 36 entries in manifest.json (16 worksheets + 20 full exams), got ${mf.length}`);
for (const entry of mf) {
  assert(fs.existsSync(path.join(dlDir, entry.worksheet)), `PGAT manifest missing worksheet: ${entry.worksheet}`);
  assert(fs.existsSync(path.join(dlDir, entry.answerkey)), `PGAT manifest missing answerkey: ${entry.answerkey}`);
}
ok(`Worksheets & Downloads verified: 16 JSONs, 32 PDFs (>= 35 KB), 20 full exams, 36 manifest entries`);

// 6. Square-Lattice Explorers & Mock Exam Mode Execution Check
const expSrc = fs.readFileSync(path.join(ROOT, 'src/scripts/explorers/pgat.js'), 'utf8');
assert(!/\bar:\s*null\b/.test(expSrc), 'pgat.js explorer prompts must have 0 ar: null');
const engineCoord = fs.readFileSync(path.join(ROOT, 'src/scripts/modules/02a-plot-canvas-engine.js'), 'utf8');
for (const cid of ['pgatAlgCanvas', 'pgatQcCanvas', 'pgatSpatialCanvas', 'pgatLogicCanvas']) {
  assert(engineCoord.includes(`'${cid}': true`), `02a-plot-canvas-engine.js must lock square lattice on ${cid}`);
}

const mockWin = {
  CSAutoMath: (s) => s,
  CSFormatBilingual: (s) => s,
  _renderFig: () => '',
  renderMathFigure: () => '',
  fullExamBank: { pgat: { pool: bank.pool } }
};
const mockSb = {
  window: mockWin,
  self: mockWin,
  document: { documentElement: { lang: 'en' }, body: { classList: { add() {}, remove() {}, contains: () => false } }, getElementById: () => null },
  localStorage: { getItem: () => '', setItem: () => {}, removeItem: () => {} },
  console, Math, Number, String, Array, Object, Set, JSON, Promise, parseInt, parseFloat, isNaN, isFinite,
  setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {}
};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src/scripts/modules/17-mock-exam-mode.js'), 'utf8'), mockSb);
const pgatPaper1 = mockWin.CSMockExamConfig.PAPERS.pgat[1];
const drawnFull = mockWin.CSMockExamConfig.drawPaperPool(bank.pool, pgatPaper1, null);
assert.strictEqual(drawnFull.length, 120, `Full PGAT CBT paper must draw 120 items, got ${drawnFull.length}`);
assert.strictEqual(drawnFull.filter((q) => q.calc === false).length, 120, 'All 120 drawn PGAT mock items must lock calculator off');
ok(`Mock Exam Simulator & Square-Lattice Canvas Explorers verified (120-Q Full CBT No-Calc pass)`);

console.log(`\n✅ All ${passed} PGAT (قدرات الجامعيين) quality checks passed.`);
