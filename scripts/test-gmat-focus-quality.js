#!/usr/bin/env node
/**
 * scripts/test-gmat-focus-quality.js
 * Comprehensive GMAT Focus Edition quality, depth, blueprint, and zero-redundancy verification suite.
 */
'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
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

function numSkeleton(s) {
  return String(s || '')
    .replace(/-?\d+(?:\.\d+)?/g, 'N')
    .replace(/\s+/g, ' ')
    .trim();
}

function assertCleanCopy(items, label) {
  const saltRe = /#\d+\b|\[Batch|Verification set|Serialization index/i;
  const badGrammarRe = /\bs's\b|\ba [aeiou][a-z]+ [A-Z]/;
  for (let i = 0; i < items.length; i++) {
    const txt = String(items[i].text || items[i].q || '');
    assert(!saltRe.test(txt), `${label}[${i}] contains synthetic salt: ${txt.slice(0, 120)}`);
    assert(!badGrammarRe.test(txt), `${label}[${i}] contains grammar artifact (s's or a+vowel): ${txt.slice(0, 120)}`);
  }
}

console.log('Running GMAT Focus Quality & Zero-Redundancy Verification Suite...');

// 1. Curriculum depth & 50-item Practice Set zero-redundancy
const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/gmat/_meta.json'), 'utf8'));
assert.strictEqual(meta.chapterOrder.length, 9, 'Expected 9 GMAT Focus chapters');

let totalCallouts = 0;
let totalWE = 0;
const chapterPPs = [];
const chapterWEs = [];
for (const slug of meta.chapterOrder) {
  const ch = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/gmat', `${slug}.json`), 'utf8'));
  const blocks = (ch.content && ch.content.blocks) || [];
  const texts = blocks.filter((b) => b.kind === 'text');
  const callouts = blocks.filter((b) => b.kind === 'callout');
  const wes = blocks.filter((b) => b.kind === 'workedExampleCard');
  const pps = blocks.filter((b) => b.kind === 'practiceProblem');
  assert(texts.length >= 3, `${slug}: expected >= 3 text blocks, got ${texts.length}`);
  assert(callouts.length >= 5, `${slug}: expected >= 5 callout blocks, got ${callouts.length}`);
  assert(wes.length >= 5, `${slug}: expected >= 5 workedExampleCard blocks, got ${wes.length}`);
  assert(pps.length >= 6, `${slug}: expected >= 6 practiceProblem blocks, got ${pps.length}`);
  totalCallouts += callouts.length;
  totalWE += wes.length;
  for (const b of pps) {
    chapterPPs.push({
      text: (b.question && b.question.en) || '',
      choices: b.choices || [],
      answer: b.answer,
      figure: b.figure || undefined,
    });
  }
  for (const b of wes) {
    chapterWEs.push({
      text: (b.problem && b.problem.en) || '',
      choices: ['a', 'b', 'c', 'd'],
      answer: 0,
      figure: b.figure || undefined,
    });
  }
}

const ps = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/gmat/_practice-set.json'), 'utf8'));
const psItems = ps.items || [];
assert.strictEqual(psItems.length, 50, `_practice-set.json expected 50 items, got ${psItems.length}`);
const psFigs = psItems.filter((q) => Boolean(q.figure || q.fig)).length;
assert(psFigs >= 18, `_practice-set.json expected >= 18 figures, got ${psFigs}`);

assert.strictEqual(Red.findRepeats(psItems).length, 0, '_practice-set.json must have 0 repeats');
assert.strictEqual(Red.findRepeats(chapterPPs).length, 0, 'Chapter practiceProblems must have 0 repeats');
assert.strictEqual(Red.findRepeats(chapterWEs).length, 0, 'Chapter workedExampleCards must have 0 repeats');
assert.strictEqual(Red.findRepeats(psItems.concat(chapterPPs)).length, 0, 'Combined PS + chapter PPs must have 0 repeats');
assertCleanCopy(psItems, 'practice-set');
assertCleanCopy(chapterPPs, 'chapter-pp');
ok(`Curriculum depth (9 ch, ${totalCallouts} callouts, ${totalWE} WEs, ${chapterPPs.length} PPs) & 50-item PS (${psFigs} figs): 0 repeats across all 104 items`);

// 2. Canonical Question Banks: Pure Quantitative Reasoning (`gmat`), Data Insights (`gmatdi`), Verbal Reasoning (`gmatvr`)
const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data/gmat.json'), 'utf8'));
assert.strictEqual(bank.schemaVersion, 2, 'GMAT QR bank must use schemaVersion 2');
assert.strictEqual(bank.pool.length, 1440, `Expected 1440 GMAT QR bank items, got ${bank.pool.length}`);
const nocalcCount = bank.pool.filter((q) => q.calc === false).length;
const calcCount = bank.pool.filter((q) => q.calc === true).length;
assert.strictEqual(nocalcCount, 1440, `Expected 1440 No-Calc QR items, got ${nocalcCount}`);
assert.strictEqual(calcCount, 0, `Expected 0 Calc items in pure GMAT QR, got ${calcCount}`);

const ansDist = [0, 0, 0, 0];
const skelCounts = new Map();
for (const q of bank.pool) {
  assert(q.sympy_verified || q.educator_review_hash, `${q.id} missing verification proof`);
  ansDist[q.answer]++;
  const sk = numSkeleton(q.text);
  skelCounts.set(sk, (skelCounts.get(sk) || 0) + 1);
}
const expectedPerIdx = bank.pool.length / 4;
const chi2 = ansDist.reduce((s, c) => s + ((c - expectedPerIdx) ** 2) / expectedPerIdx, 0);
assert(chi2 < 4.0, `Answer distribution chi2=${chi2.toFixed(2)} >= 4.0`);
const maxSkel = Math.max(...skelCounts.values());
assert.strictEqual(maxSkel, 1, `Expected number-masked maxSkeleton === 1 across gmat.json, got ${maxSkel}`);
assert.strictEqual(Red.findRepeats(bank.pool).length, 0, 'bank-data/gmat.json must have 0 ClipSATRedundancy repeats');
assertCleanCopy(bank.pool, 'bank-data/gmat.json');
ok(`bank-data/gmat.json (pure QR): 1,440 verified No-Calc items, chi2=${chi2.toFixed(2)}, maxSkeleton=1, 0 repeats`);

const bankDi = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data/gmatdi.json'), 'utf8'));
const bankVr = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data/gmatvr.json'), 'utf8'));
assert.strictEqual(bankDi.pool.length, 1280, `Expected 1280 GMAT DI items, got ${bankDi.pool.length}`);
assert.strictEqual(bankVr.pool.length, 1280, `Expected 1280 GMAT VR items, got ${bankVr.pool.length}`);
assert(bankDi.pool.every((q) => q.calc === true), 'All GMAT DI items must have calc=true');
assert(bankVr.pool.every((q) => q.calc === false), 'All GMAT VR items must have calc=false');
assert.strictEqual(Red.findRepeats(bankDi.pool).length, 0, 'bank-data/gmatdi.json must have 0 repeats');
assert.strictEqual(Red.findRepeats(bankVr.pool).length, 0, 'bank-data/gmatvr.json must have 0 repeats');
for (const [subTr, subExpCh] of [['gmatdi', 8], ['gmatvr', 8]]) {
  const m2 = JSON.parse(fs.readFileSync(path.join(ROOT, `content/${subTr}/_meta.json`), 'utf8'));
  assert.strictEqual(m2.chapterOrder.length, subExpCh, `Expected ${subExpCh} chapters in ${subTr}`);
  const ps2 = JSON.parse(fs.readFileSync(path.join(ROOT, `content/${subTr}/_practice-set.json`), 'utf8'));
  assert.strictEqual((ps2.items || []).length, 50, `${subTr}/_practice-set.json expected 50 items`);
  const dl2 = path.join(ROOT, 'public/downloads', subTr);
  const mf2 = JSON.parse(fs.readFileSync(path.join(dl2, 'manifest.json'), 'utf8'));
  assert(mf2.filter((m) => !m.isFullExam).length >= subExpCh, `${subTr}: expected >= ${subExpCh} worksheet PDFs`);
  assert(mf2.filter((m) => m.isFullExam).length >= 20, `${subTr}: expected >= 20 full exams`);
}
ok('GMAT DI (1,280 Calc items) & GMAT VR (1,280 No-Calc items) curricula, PDFs, and 20 full exams verified');

// 3. Worksheets & 18 Branded Worksheet PDFs
const wsDir = path.join(ROOT, 'tools/worksheet_gen/topics/gmat');
const wsFiles = fs.readdirSync(wsDir).filter((f) => f.endsWith('.json')).sort();
assert.strictEqual(wsFiles.length, 9, `Expected 9 GMAT worksheets, got ${wsFiles.length}`);
const wsStemSet = new Set();
const allWsItems = [];
for (const fname of wsFiles) {
  const ws = JSON.parse(fs.readFileSync(path.join(wsDir, fname), 'utf8'));
  const qs = [];
  for (const sec of ws.sections || []) {
    for (const q of sec.questions || []) {
      qs.push({ text: q.q, choices: q.choices, answer: q.correct, figure: q.figure });
      wsStemSet.add(normStem(q.q));
      allWsItems.push({ text: q.q, choices: q.choices, answer: q.correct, figure: q.figure });
    }
  }
  assert.strictEqual(qs.length, 30, `Worksheet ${fname} expected 30 items, got ${qs.length}`);
  assert.strictEqual(Red.findRepeats(qs).length, 0, `Worksheet ${fname} must have 0 internal repeats`);
}
assert.strictEqual(Red.findRepeats(allWsItems).length, 0, 'All 270 worksheet items combined must have 0 repeats');

const dlDir = path.join(ROOT, 'public/downloads/gmat');
const manifest = JSON.parse(fs.readFileSync(path.join(dlDir, 'manifest.json'), 'utf8'));
const wsManifest = manifest.filter((m) => !m.isFullExam);
assert.strictEqual(wsManifest.length, 9, `Expected 9 worksheet manifest entries, got ${wsManifest.length}`);
for (const m of wsManifest) {
  for (const f of [m.worksheet, m.answerkey]) {
    const fp = path.join(dlDir, f);
    assert(fs.existsSync(fp) && fs.statSync(fp).size > 5000, `Missing or tiny worksheet PDF: ${fp}`);
  }
}
ok('All 9 GMAT worksheets (270 Qs, 0 global repeats) + 18 PDFs (> 5 KB each) verified');

// 4. CBT Books & Rules Atlas Disjointness + Zero-Redundancy
const cbtDir = path.join(dlDir, 'bank-packs/cbt');
const atlas = JSON.parse(fs.readFileSync(path.join(cbtDir, 'gmat-rules-atlas.json'), 'utf8'));
assert(atlas.rules.length >= 45, `Expected >= 45 GMAT rules in atlas, got ${atlas.rules.length}`);

function loadCbtPackItems(packId, expectedCount) {
  const idx = JSON.parse(fs.readFileSync(path.join(cbtDir, `${packId}-index.json`), 'utf8'));
  assert.strictEqual(idx.total, expectedCount, `CBT ${packId} expected ${expectedCount} items, got ${idx.total}`);
  const nShards = Math.ceil(idx.total / (idx.shardSize || 50));
  const out = [];
  for (let s = 0; s < nShards; s++) {
    const pad = s < 10 ? `0${s}` : String(s);
    const sh = JSON.parse(fs.readFileSync(path.join(cbtDir, `${packId}-${pad}.json`), 'utf8'));
    for (const it of Object.values(sh.items || {})) {
      const figHash = (it.fig && it.fig.src)
        ? 'png:' + crypto.createHash('md5').update(it.fig.src).digest('hex')
        : undefined;
      out.push({
        text: it.text,
        choices: it.choices,
        answer: it.answer,
        figure: figHash,
      });
    }
  }
  return out;
}

const prepItems = loadCbtPackItems('prep', 225);
const examItems = loadCbtPackItems('exams', 420);
assert.strictEqual(Red.findRepeats(prepItems).length, 0, 'CBT Prep pack (225 Qs) must have 0 repeats');
assert.strictEqual(Red.findRepeats(examItems).length, 0, 'CBT 20-Exams pack (420 Qs) must have 0 repeats');
assertCleanCopy(prepItems, 'CBT prep');
assertCleanCopy(examItems, 'CBT exams');

const prepStemSet = new Set(prepItems.map((q) => normStem(q.text)));
const examStemSet = new Set(examItems.map((q) => normStem(q.text)));

let prepWsOverlap = 0;
for (const s of prepStemSet) if (wsStemSet.has(s)) prepWsOverlap++;
assert.strictEqual(prepWsOverlap, 0, `Prep Book and Worksheets must have 0 overlap, found ${prepWsOverlap}`);

let prepExamOverlap = 0;
for (const s of prepStemSet) if (examStemSet.has(s)) prepExamOverlap++;
assert.strictEqual(prepExamOverlap, 0, `Prep Book and 20 Exams must have 0 overlap, found ${prepExamOverlap}`);

ok(`CBT Books verified: Prep (${prepItems.length} Qs), Exams (${examItems.length} Qs), ${atlas.rules.length} rules, 0 repeats, 0 Prep<->WS overlap, 0 Prep<->Exams overlap`);

// 5. Explorer Plot-API Guard across all 32 tracks
const plotSrc = fs.readFileSync(path.join(ROOT, 'src/scripts/modules/02a-plot-canvas-engine.js'), 'utf8');
const plotMethods = new Set();
for (const m of plotSrc.matchAll(/Plot\.prototype\.([a-zA-Z0-9_]+)\s*=/g)) {
  plotMethods.add(m[1]);
}
assert(plotMethods.has('circle'), 'Plot.prototype.circle must be defined in 02a-plot-canvas-engine.js');
const explorerDir = path.join(ROOT, 'src/scripts/explorers');
const explorerFiles = fs.readdirSync(explorerDir).filter((f) => f.endsWith('.js'));
const missingPlotCalls = [];
for (const fname of explorerFiles) {
  const esrc = fs.readFileSync(path.join(explorerDir, fname), 'utf8');
  for (const m of esrc.matchAll(/\bP\.([a-zA-Z0-9_]+)\s*\(/g)) {
    const meth = m[1];
    if (!plotMethods.has(meth) && !(meth in Object.prototype)) {
      missingPlotCalls.push(`${fname}: P.${meth}()`);
    }
  }
}
assert.strictEqual(missingPlotCalls.length, 0, `Undefined Plot.prototype calls: ${missingPlotCalls.join(', ')}`);
ok(`All ${explorerFiles.length} explorer files verified against Plot.prototype (${plotMethods.size} methods, including circle)`);

// 6. GMAT CBT Figures, Tables, Scaling & 2-Section Simulation Guard
const vm = require('vm');
const figWin = {};
const figDoc = {
  addEventListener: () => {},
  querySelectorAll: () => [],
  body: { classList: { contains: () => false } },
  documentElement: { getAttribute: () => 'en', lang: 'en' }
};
const figSb = {
  window: figWin,
  self: figWin,
  document: figDoc,
  console,
  Math,
  Number,
  String,
  Array,
  Object,
  JSON,
  isFinite,
  parseFloat,
  parseInt
};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src/scripts/modules/02c-figures.js'), 'utf8'), figSb);
const renderFig = figWin._renderFig;
assert(typeof renderFig === 'function', '02c-figures.js must expose _renderFig');

const sampleBox = bankDi.pool.find((q) => q.figure && q.figure.type === 'boxplot');
const boxHtml = renderFig(sampleBox.figure);
const b0 = sampleBox.figure.boxes[0];
assert(boxHtml.includes(String(b0.q1)) && boxHtml.includes(String(b0.med)) && boxHtml.includes(String(b0.q3)),
  `GMAT DI boxplot must render actual boxes[0] stats (${b0.q1}/${b0.med}/${b0.q3})`);

const sampleHist = bankDi.pool.find((q) => q.figure && q.figure.type === 'histogram');
const histHtml = renderFig(sampleHist.figure);
for (const bin of sampleHist.figure.bins) {
  assert(histHtml.includes(String(bin.label)) && histHtml.includes(String(bin.count)),
    `GMAT DI histogram must render actual bin ${bin.label}:${bin.count}`);
}

const sampleScat = bankDi.pool.find((q) => q.figure && q.figure.type === 'scatter' && q.figure.line);
const scatHtml = renderFig(sampleScat.figure);
assert(
  scatHtml.includes('stroke-dasharray="6 3"') &&
  scatHtml.includes(sampleScat.figure.title) &&
  scatHtml.includes(sampleScat.figure.xlabel) &&
  scatHtml.includes(sampleScat.figure.ylabel),
  'GMAT DI scatter must render explicit trendline and actual title/axis labels'
);

const sampleTbl = bankDi.pool.find((q) => q.figure && q.figure.type === 'two_way_table');
const tblHtml = renderFig(sampleTbl.figure);
assert(
  tblHtml.includes('class="mfig-table"') &&
  tblHtml.includes(sampleTbl.figure.corner) &&
  tblHtml.includes(sampleTbl.figure.rows[0]) &&
  tblHtml.includes(sampleTbl.figure.cols[0]),
  'GMAT DI two_way_table must render corner, row, and column headers'
);
const gmatDiExamFiles = Array.from({ length: 10 }, (_, i) =>
  fs.readFileSync(path.join(ROOT, `public/downloads/gmatdi/full-exam-gmatdi-full-exam-${String(i + 1).padStart(2, '0')}-exam.html`), 'utf8')
);
assert(gmatDiExamFiles.some((html) => html.includes('class="mfig-table"')), 'Printable GMAT DI Full Exams must render two_way_table using class="mfig-table"');

// Mock exam config & scaling guard
const mockWin = {
  CSAutoMath: (s) => s,
  CSFormatBilingual: (s) => s,
  _renderFig: renderFig,
  renderMathFigure: renderFig,
  fullExamBank: { gmat: { pool: bank.pool }, gmatdi: { pool: bankDi.pool }, gmatvr: { pool: bankVr.pool } }
};
const mockSb = {
  window: mockWin,
  self: mockWin,
  document: figDoc,
  localStorage: { getItem: () => '', setItem: () => {}, removeItem: () => {} },
  console,
  Math,
  Number,
  String,
  Array,
  Object,
  Set,
  JSON,
  Promise,
  parseInt,
  parseFloat,
  isNaN,
  isFinite,
  setTimeout: () => 0,
  clearTimeout: () => {},
  setInterval: () => 0,
  clearInterval: () => {}
};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src/scripts/modules/17-mock-exam-mode.js'), 'utf8'), mockSb);
const gmatPaper0 = mockWin.CSMockExamConfig.PAPERS.gmat[0];
const drawnQr = mockWin.CSMockExamConfig.drawPaperPool(bank.pool, gmatPaper0, null);
assert.strictEqual(drawnQr.length, 21, `Official GMAT QR CBT must draw 21 items, got ${drawnQr.length}`);
assert.strictEqual(drawnQr.filter((q) => q.calc === false).length, 21, 'Official GMAT QR CBT must have 21 No-Calc items');

const drawnDi = mockWin.CSMockExamConfig.drawPaperPool(bankDi.pool, mockWin.CSMockExamConfig.PAPERS.gmatdi[0], null);
assert.strictEqual(drawnDi.length, 20, `Official GMAT DI CBT must draw 20 items, got ${drawnDi.length}`);
assert.strictEqual(drawnDi.filter((q) => q.calc === true).length, 20, 'Official GMAT DI CBT must allow On-Screen Calculator');
assert(drawnDi.some((q) => q.figure), 'Official GMAT DI CBT must include figure/chart/table items');

const drawnVr = mockWin.CSMockExamConfig.drawPaperPool(bankVr.pool, mockWin.CSMockExamConfig.PAPERS.gmatvr[0], null);
assert.strictEqual(drawnVr.length, 23, `Official GMAT VR CBT must draw 23 items, got ${drawnVr.length}`);
assert.strictEqual(drawnVr.filter((q) => q.calc === false).length, 23, 'Official GMAT VR CBT must have 23 No-Calc items');

const diagSz = mockWin.CSSatAdaptive.scaleCrop({ w: 623, h: 467 }, 'diagram');
assert(diagSz.w <= 460 && diagSz.h <= 310, `Diagram crop scaling out of bounds: ${JSON.stringify(diagSz)}`);

const diCbtDir = path.join(ROOT, 'public/downloads/gmatdi/bank-packs/cbt');
const diIdx = JSON.parse(fs.readFileSync(path.join(diCbtDir, 'exams-index.json'), 'utf8'));
const diShards = Math.ceil(diIdx.total / (diIdx.shardSize || 50));
let checkedCbtTbls = 0;
for (let s = 0; s < diShards; s++) {
  const sh = JSON.parse(fs.readFileSync(path.join(diCbtDir, `exams-${s < 10 ? '0' + s : s}.json`), 'utf8'));
  for (const it of Object.values(sh.items || {})) {
    if (/<table/i.test(it.text || '')) {
      assert(it.text.includes('class="cs-cbt-tbl"'), 'CBT inline table must use class="cs-cbt-tbl"');
      assert(!it.text.includes('width:100%'), 'CBT inline table must not hardcode width:100%');
      checkedCbtTbls++;
    }
  }
}
assert(checkedCbtTbls >= 20, `Expected >= 20 GMAT DI CBT inline tables, checked ${checkedCbtTbls}`);
ok(`GMAT Focus QR (21 Qs No-Calc), DI (20 Qs Calc + tables/figs), VR (23 Qs No-Calc) CBT simulators verified`);

console.log(`\n✅ All ${passed} GMAT Focus quality & zero-redundancy checks passed.`);
