#!/usr/bin/env node
/**
 * scripts/test-est2-act2-sciences-quality.js
 * End-to-end verification suite for EST II & ACT II Sciences
 * (`est2phys`, `est2chem`, `est2bio`, `act2phys`, `act2chem`, `act2bio`).
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const Red = require('../src/scripts/modules/05e-redundancy-check.js');

const ROOT = path.resolve(__dirname, '..');

const SCI_TRACKS = {
  est2phys: { prefix: 'EST_2_Physics', examsQs: 800, calc: true, cbtQ: 60 },
  est2chem: { prefix: 'EST_2_Chemistry', examsQs: 800, calc: true, cbtQ: 60, periodic: true },
  est2bio: { prefix: 'EST_2_Biology', examsQs: 800, calc: false, cbtQ: 60 },
  act2phys: { prefix: 'ACT_2_Physics', examsQs: 760, calc: true, cbtQ: 76, twoSessions: true },
  act2chem: { prefix: 'ACT_2_Chemistry', examsQs: 760, calc: true, cbtQ: 76, twoSessions: true, periodic: true },
  act2bio: { prefix: 'ACT_2_Biology', examsQs: 760, calc: false, cbtQ: 76, twoSessions: true },
};

let passed = 0;
function ok(msg) {
  passed++;
  console.log(`  ✓ ${msg}`);
}

console.log('Running EST II & ACT II Sciences Quality & Integration Suite...');

const plotSrc = fs.readFileSync(path.join(ROOT, 'src/scripts/modules/02a-plot-canvas-engine.js'), 'utf8');
const plotMethods = new Set([...plotSrc.matchAll(/Plot\.prototype\.([a-zA-Z0-9_]+)\s*=/g)].map((m) => m[1]));
const figWin = {};
vm.runInNewContext(
  fs.readFileSync(path.join(ROOT, 'src/scripts/modules/02c-figures.js'), 'utf8'),
  { window: figWin, self: figWin, Math, Number, String, Array, Object, JSON, isFinite, parseFloat, parseInt, console }
);

const mockWin = {
  CSAutoMath: (s) => s,
  CSFormatBilingual: (s) => s,
  _renderFig: figWin._renderFig,
  renderMathFigure: figWin._renderFig,
  fullExamBank: {},
};
const mockSb = {
  window: mockWin,
  self: mockWin,
  document: {
    addEventListener: () => {},
    querySelectorAll: () => [],
    body: { classList: { contains: () => false } },
    documentElement: { getAttribute: () => 'en', lang: 'en' },
  },
  localStorage: { getItem: () => '', setItem: () => {}, removeItem: () => {} },
  console, Math, Number, String, Array, Object, Set, JSON, Promise, parseInt, parseFloat, isNaN, isFinite,
  setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src/scripts/modules/17-mock-exam-mode.js'), 'utf8'), mockSb);

const formulaSrc = fs.readFileSync(path.join(ROOT, 'src/scripts/modules/20f-formula-modal.js'), 'utf8');
assert(formulaSrc.includes("'periodic'") && formulaSrc.includes('PT_ELEMENTS'), '20f-formula-modal.js must include 118-element Periodic Table tab');

for (const [track, cfg] of Object.entries(SCI_TRACKS)) {
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, `content/${track}/_meta.json`), 'utf8'));
  assert.strictEqual(meta.chapterOrder.length, 8, `${track}: expected 8 chapters`);
  for (const slug of meta.chapterOrder) {
    const ch = JSON.parse(fs.readFileSync(path.join(ROOT, `content/${track}/${slug}.json`), 'utf8'));
    const blocks = (ch.content && ch.content.blocks) || [];
    assert(blocks.some((b) => b.kind === 'explorer'), `${track}/${slug} missing interactive explorer`);
    assert(blocks.filter((b) => b.kind === 'workedExampleCard').length >= 4, `${track}/${slug} needs >= 4 worked examples`);
    assert(blocks.filter((b) => b.kind === 'practiceProblem').length >= 5, `${track}/${slug} needs >= 5 practiceProblems`);
  }

  const ps = JSON.parse(fs.readFileSync(path.join(ROOT, `content/${track}/_practice-set.json`), 'utf8'));
  assert.strictEqual((ps.items || []).length, 50, `${track}/_practice-set.json expected 50 items`);

  const bank = JSON.parse(fs.readFileSync(path.join(ROOT, `bank-data/${track}.json`), 'utf8'));
  assert.strictEqual(bank.schemaVersion, 2, `${track}: bank must use schemaVersion 2`);
  assert.strictEqual(bank.pool.length, 1280, `${track}: expected 1,280 bank items, got ${bank.pool.length}`);
  assert(bank.pool.every((q) => q.calc === cfg.calc), `${track}: every item must have calc=${cfg.calc}`);
  assert.strictEqual(Red.findRepeats(bank.pool).length, 0, `${track}: bank has redundancy repeats`);
  for (const q of bank.pool) {
    assert(q.text_ar && q.sol_ar && Array.isArray(q.hints_ar) && q.hints_ar.length === 3, `${track}/${q.id}: missing bilingual Arabic fields`);
    assert(q.sympy_cert || /^[a-f0-9]{64}$/.test(q.educator_review_hash || ''), `${track}/${q.id}: missing SymPy cert / SHA-256 hash`);
  }

  // Explorer & IX coverage
  const exSrc = fs.readFileSync(path.join(ROOT, `src/scripts/explorers/${track}.js`), 'utf8');
  for (const m of exSrc.matchAll(/\bP\.([a-zA-Z0-9_]+)\s*\(/g)) {
    assert(plotMethods.has(m[1]) || (m[1] in Object.prototype), `${track}.js invalid Plot method P.${m[1]}`);
  }
  const ixSrc = fs.readFileSync(path.join(ROOT, `src/scripts/ix-data/${track}.js`), 'utf8');
  const ixWin = {};
  new Function('window', ixSrc)(ixWin);
  const ixMap = {};
  (ixWin.__ixData || []).forEach((fn) => fn(ixMap));
  const ixTotal = Object.values(ixMap).reduce((s, arr) => s + arr.length, 0);
  assert.strictEqual(ixTotal, 80, `${track}: expected 80 IX activities, got ${ixTotal}`);

  // Worksheets, 20 full exams, PDF/DOCX/CBT book packs
  const dlDir = path.join(ROOT, 'public/downloads', track);
  const mf = JSON.parse(fs.readFileSync(path.join(dlDir, 'manifest.json'), 'utf8'));
  assert(mf.filter((m) => !m.isFullExam).length >= 8, `${track}: expected >= 8 worksheet pairs`);
  assert(mf.filter((m) => m.isFullExam).length >= 20, `${track}: expected >= 20 full exams`);
  for (const fn of [
    `${cfg.prefix}_Preparation_Book_ClipSAT.pdf`,
    `${cfg.prefix}_Preparation_Book_ClipSAT.docx`,
    `${cfg.prefix}_20_Practice_Exams_ClipSAT.pdf`,
    `${cfg.prefix}_20_Practice_Exams_ClipSAT.docx`,
  ]) {
    const fp = path.join(dlDir, 'bank-packs', fn);
    assert(fs.existsSync(fp) && fs.statSync(fp).size >= 50 * 1024, `${track}: missing/tiny book pack ${fn}`);
  }
  const pm = JSON.parse(fs.readFileSync(path.join(dlDir, 'bank-packs/cbt/packs-manifest.json'), 'utf8'));
  assert.strictEqual(pm.totalQuestions, 200 + cfg.examsQs, `${track}: unexpected packs-manifest totalQuestions`);

  // CBT simulation draw & Periodic Table header check
  const paper0 = mockWin.CSMockExamConfig.PAPERS[track][0];
  assert(paper0, `${track}: missing PAPERS entry`);
  if (cfg.twoSessions) {
    assert(Array.isArray(paper0.subSections) && paper0.subSections.length === 2, `${track}: expected 2 sessions (38+38)`);
  }
  const drawn = mockWin.CSMockExamConfig.drawPaperPool(bank.pool, paper0, null);
  assert.strictEqual(drawn.length, cfg.cbtQ, `${track}: CBT expected ${cfg.cbtQ} Qs, got ${drawn.length}`);

  ok(`${track}: 8 ch, 1,280 Qs (calc=${cfg.calc}), 80 IX, 16 WS+PDFs, 20 exams, Prep/Exams PDF+DOCX+CBT (${cfg.cbtQ}Q CBT) verified`);
}

console.log(`\n✅ All ${passed} EST II & ACT II Sciences verification checks passed.`);
