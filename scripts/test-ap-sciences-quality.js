#!/usr/bin/env node
/**
 * scripts/test-ap-sciences-quality.js
 * End-to-end verification suite for the 6 College Board AP Science tracks
 * (Revised 2025–2026 CED Syllabi, Zero Redundancy):
 *   `apchem`, `apbio`, `apphys1`, `apphys2`, `apphyscm`, `apphyscem`
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const Red = require('../src/scripts/modules/05e-redundancy-check.js');

const ROOT = path.resolve(__dirname, '..');

const AP_SCI_TRACKS = {
  apchem: {
    prefix: 'AP_Chemistry',
    chapters: 9,
    bankTotal: 1368,
    mcqTotal: 1296,
    frqTotal: 72,
    ixTotal: 90,
    prepQs: 225,
    examsQs: 800,
    cbtMcq: 60,
    cbtFrq: 7,
  },
  apbio: {
    prefix: 'AP_Biology',
    chapters: 8,
    bankTotal: 1344,
    mcqTotal: 1280,
    frqTotal: 64,
    ixTotal: 80,
    prepQs: 200,
    examsQs: 800,
    cbtMcq: 60,
    cbtFrq: 6,
  },
  apphys1: {
    prefix: 'AP_Physics_1',
    chapters: 8,
    bankTotal: 1344,
    mcqTotal: 1280,
    frqTotal: 64,
    ixTotal: 80,
    prepQs: 200,
    examsQs: 800,
    cbtMcq: 40,
    cbtFrq: 4,
  },
  apphys2: {
    prefix: 'AP_Physics_2',
    chapters: 8,
    bankTotal: 1344,
    mcqTotal: 1280,
    frqTotal: 64,
    ixTotal: 80,
    prepQs: 200,
    examsQs: 800,
    cbtMcq: 40,
    cbtFrq: 4,
  },
  apphyscm: {
    prefix: 'AP_Physics_C_Mech',
    chapters: 8,
    bankTotal: 1344,
    mcqTotal: 1280,
    frqTotal: 64,
    ixTotal: 80,
    prepQs: 200,
    examsQs: 800,
    cbtMcq: 40,
    cbtFrq: 4,
  },
  apphyscem: {
    prefix: 'AP_Physics_C_EM',
    chapters: 8,
    bankTotal: 1344,
    mcqTotal: 1280,
    frqTotal: 64,
    ixTotal: 80,
    prepQs: 200,
    examsQs: 800,
    cbtMcq: 40,
    cbtFrq: 4,
  },
};

function normStem(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\\\(|\\\)|\\\[|\\\]|\$/g, ' ')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

let passed = 0;
function ok(msg) {
  passed++;
  console.log(`  ✓ ${msg}`);
}

console.log('Running AP Sciences (2025–2026 College Board CED) Quality & Zero-Redundancy Suite...');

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

const globalStemsByTrack = {};

for (const [track, cfg] of Object.entries(AP_SCI_TRACKS)) {
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, `content/${track}/_meta.json`), 'utf8'));
  assert.strictEqual(meta.chapterOrder.length, cfg.chapters, `${track}: expected ${cfg.chapters} chapters`);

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
  assert.strictEqual(bank.pool.length, cfg.bankTotal, `${track}: expected ${cfg.bankTotal} bank items, got ${bank.pool.length}`);
  const mcqs = bank.pool.filter((q) => (q.type || 'mcq') === 'mcq');
  const frqs = bank.pool.filter((q) => q.type === 'structured');
  assert.strictEqual(mcqs.length, cfg.mcqTotal, `${track}: expected ${cfg.mcqTotal} MCQs, got ${mcqs.length}`);
  assert.strictEqual(frqs.length, cfg.frqTotal, `${track}: expected ${cfg.frqTotal} FRQs, got ${frqs.length}`);
  assert(bank.pool.every((q) => q.calc === true), `${track}: AP science calculator policy requires calc=true on all items`);
  assert.strictEqual(Red.findRepeats(bank.pool).length, 0, `${track}: bank has redundancy repeats`);

  // Chi² uniformity across A/B/C/D
  const ansDist = [0, 0, 0, 0];
  const stemSet = new Set();
  for (const q of bank.pool) {
    assert(q.text_ar && q.sol_ar && Array.isArray(q.hints_ar) && q.hints_ar.length === 3, `${track}/${q.id}: missing bilingual Arabic fields`);
    assert(q.sympy_cert || /^[a-f0-9]{64}$/.test(q.educator_review_hash || ''), `${track}/${q.id}: missing SymPy cert / SHA-256 hash`);
    stemSet.add(normStem(q.text));
    if ((q.type || 'mcq') === 'mcq') ansDist[q.answer]++;
  }
  const expPerAns = cfg.mcqTotal / 4;
  const chi2 = ansDist.reduce((s, c) => s + ((c - expPerAns) ** 2) / expPerAns, 0);
  assert(chi2 < 0.05, `${track}: expected uniform MCQ answer balance (chi² < 0.05), got ${chi2.toFixed(4)} (${ansDist})`);
  globalStemsByTrack[track] = stemSet;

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
  assert.strictEqual(ixTotal, cfg.ixTotal, `${track}: expected ${cfg.ixTotal} IX activities, got ${ixTotal}`);

  // Worksheets, 20 full exams (10 EN + 10 AR), PDF/DOCX/CBT book packs
  const dlDir = path.join(ROOT, 'public/downloads', track);
  const mf = JSON.parse(fs.readFileSync(path.join(dlDir, 'manifest.json'), 'utf8'));
  assert(mf.filter((m) => !m.isFullExam).length >= cfg.chapters * 2, `${track}: expected >= ${cfg.chapters * 2} bilingual worksheet pairs`);
  assert(mf.filter((m) => m.isFullExam).length >= 20, `${track}: expected >= 20 bilingual full exams`);
  for (const fn of [
    `${cfg.prefix}_Preparation_Book_ClipSAT.pdf`,
    `${cfg.prefix}_Preparation_Book_ClipSAT.docx`,
    `${cfg.prefix}_20_Practice_Exams_ClipSAT.pdf`,
    `${cfg.prefix}_20_Practice_Exams_ClipSAT.docx`,
  ]) {
    const fp = path.join(dlDir, 'bank-packs', fn);
    assert(fs.existsSync(fp) && fs.statSync(fp).size >= 50 * 1024, `${track}: missing/tiny book pack ${fn}`);
  }

  // Zero overlap between worksheets and CBT Book 1 + Book 2 packs
  const wsDir = path.join(ROOT, 'tools/worksheet_gen/topics', track);
  const wsStems = new Set();
  for (const fn of fs.readdirSync(wsDir).filter((f) => f.endsWith('.json') && !f.endsWith('-ar.json'))) {
    const ws = JSON.parse(fs.readFileSync(path.join(wsDir, fn), 'utf8'));
    for (const sec of ws.sections || []) {
      for (const q of sec.questions || []) wsStems.add(normStem(q.q || q.text));
    }
  }
  const cbtDir = path.join(dlDir, 'bank-packs/cbt');
  const pm = JSON.parse(fs.readFileSync(path.join(cbtDir, 'packs-manifest.json'), 'utf8'));
  assert.strictEqual(pm.totalQuestions, cfg.prepQs + cfg.examsQs, `${track}: unexpected packs-manifest totalQuestions`);

  const bookIds = new Set();
  for (const packId of ['prep', 'exams']) {
    const idx = JSON.parse(fs.readFileSync(path.join(cbtDir, `${packId}-index.json`), 'utf8'));
    for (let s = 0; s < idx.shardCount; s++) {
      const shard = JSON.parse(fs.readFileSync(path.join(cbtDir, `${packId}-${String(s).padStart(2, '0')}.json`), 'utf8'));
      for (const item of shard.items || []) {
        assert(!bookIds.has(item.id), `${track}: duplicate book CBT id ${item.id}`);
        bookIds.add(item.id);
        assert(!wsStems.has(normStem(item.text)), `${track}: book CBT item ${item.id} overlaps worksheet stem`);
      }
    }
  }

  // CBT simulation draw for Section I (MCQ) and Section II (FRQ)
  const papers = mockWin.CSMockExamConfig.PAPERS[track];
  assert(Array.isArray(papers) && papers.length >= 2, `${track}: expected >= 2 CBT papers (MCQ + FRQ)`);
  const drawnMcq = mockWin.CSMockExamConfig.drawPaperPool(bank.pool, papers[0], null);
  assert.strictEqual(drawnMcq.length, cfg.cbtMcq, `${track}: Section I MCQ CBT expected ${cfg.cbtMcq} Qs, got ${drawnMcq.length}`);
  const drawnFrq = mockWin.CSMockExamConfig.drawPaperPool(bank.pool, papers[1], null);
  assert.strictEqual(drawnFrq.length, cfg.cbtFrq, `${track}: Section II FRQ CBT expected ${cfg.cbtFrq} Qs, got ${drawnFrq.length}`);

  ok(`${track}: ${cfg.chapters} ch, ${cfg.bankTotal} Qs (${cfg.mcqTotal} MCQ + ${cfg.frqTotal} FRQ, chi²=${chi2.toFixed(3)}), ${cfg.ixTotal} IX, ${cfg.chapters * 2} WS, 20 exams, Prep(${cfg.prepQs})+Exams(${cfg.examsQs}) PDF/DOCX/CBT (0 WS overlap) verified`);
}

// Verify 0% cross-track overlap among all 6 AP Science tracks
const trackList = Object.keys(AP_SCI_TRACKS);
for (let i = 0; i < trackList.length; i++) {
  for (let j = i + 1; j < trackList.length; j++) {
    const a = trackList[i];
    const b = trackList[j];
    let shared = 0;
    for (const st of globalStemsByTrack[a]) {
      if (globalStemsByTrack[b].has(st)) shared++;
    }
    assert.strictEqual(shared, 0, `Cross-track overlap between ${a} and ${b}: ${shared} shared stems`);
  }
}
ok('Zero cross-track overlap across all 15 AP Science track pairs (8,088 globally unique items)');

console.log(`\n✅ All ${passed} AP Sciences verification checks passed.`);
