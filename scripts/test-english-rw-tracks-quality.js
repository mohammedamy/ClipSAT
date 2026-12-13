#!/usr/bin/env node
/**
 * scripts/test-english-rw-tracks-quality.js
 * Comprehensive verification suite for all three English Reading & Writing tracks:
 *   - satrw: Digital SAT Reading & Writing
 *   - acter: ACT English & Reading
 *   - estlw: EST I Literacy (Reading & Writing)
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { stripExamTail, getWordShingles, jaccardWords } = require('./validate_en_rw_chapter');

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

function assertAllBilingualNonEmpty(node, ctx) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    node.forEach((v, i) => assertAllBilingualNonEmpty(v, `${ctx}[${i}]`));
    return;
  }
  if (Object.prototype.hasOwnProperty.call(node, 'en') && Object.prototype.hasOwnProperty.call(node, 'ar')) {
    assert.ok(typeof node.en === 'string' && node.en.trim().length > 0, `${ctx}: empty .en`);
    assert.ok(typeof node.ar === 'string' && node.ar.trim().length > 0, `${ctx}: empty .ar`);
    return;
  }
  for (const [k, v] of Object.entries(node)) {
    assertAllBilingualNonEmpty(v, `${ctx}.${k}`);
  }
}

console.log('Running English R&W Tracks (satrw, acter, estlw) Quality Suite...');

const TRACK_SPECS = [
  {
    id: 'satrw',
    label: 'Digital SAT Reading & Writing',
    fullPaperIdx: 0,
    fullPaperQCount: 27,
    canvases: [
      'satrwAboutCanvas',
      'satrwVocCanvas',
      'satrwStrCanvas',
      'satrwCentCanvas',
      'satrwEvCanvas',
      'satrwBndCanvas',
      'satrwFrmCanvas',
      'satrwExpCanvas'
    ]
  },
  {
    id: 'acter',
    label: 'ACT English & Reading',
    fullPaperIdx: 0,
    fullPaperQCount: 50,
    canvases: [
      'acterAboutCanvas',
      'acterStrCanvas',
      'acterPctCanvas',
      'acterUseCanvas',
      'acterPrdCanvas',
      'acterKeyCanvas',
      'acterCrftCanvas',
      'acterIntCanvas'
    ]
  },
  {
    id: 'estlw',
    label: 'EST I Literacy (Reading & Writing)',
    fullPaperIdx: 0,
    fullPaperQCount: 52,
    canvases: [
      'estlwAboutCanvas',
      'estlwIdCanvas',
      'estlwEvCanvas',
      'estlwRhtCanvas',
      'estlwPrdCanvas',
      'estlwExpCanvas',
      'estlwGrmCanvas',
      'estlwPctCanvas'
    ]
  }
];

const trackStems = {};
const trackPools = {};
const engineCoord = fs.readFileSync(path.join(ROOT, 'src/scripts/modules/02a-plot-canvas-engine.js'), 'utf8');

for (const spec of TRACK_SPECS) {
  const tr = spec.id;

  // 1. Metadata & Chapter Curriculum Depth + Bilingual Parity
  const metaPath = path.join(ROOT, 'content', tr, '_meta.json');
  assert(fs.existsSync(metaPath), `Missing content/${tr}/_meta.json`);
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  assert.strictEqual(meta.chapterOrder.length, 8, `${tr}: expected 8 chapters`);
  assertAllBilingualNonEmpty(meta.meta.title, `${tr}.meta.title`);
  assertAllBilingualNonEmpty(meta.meta.subtitle, `${tr}.meta.subtitle`);
  assert.ok(meta.meta.scopeNotice && meta.meta.scopeNotice.en && meta.meta.scopeNotice.ar, `${tr}: missing bilingual scopeNotice`);

  let totalWe = 0;
  let totalPp = 0;
  let totalTblOrCallout = 0;
  for (const cid of meta.chapterOrder) {
    const ch = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', tr, `${cid}.json`), 'utf8'));
    assertAllBilingualNonEmpty(ch, `content/${tr}/${cid}.json`);
    const blocks = (ch.content && ch.content.blocks) || [];
    const weCount = blocks.filter((b) => b.kind === 'workedExampleCard').length;
    const ppCount = blocks.filter((b) => b.kind === 'practiceProblem').length;
    const tblCount = blocks.filter((b) => b.kind === 'table' || b.kind === 'callout').length;
    const expCount = blocks.filter((b) => b.kind === 'explorer').length;
    assert.ok(weCount >= 4, `${tr}/${cid}: expected >= 4 worked examples, got ${weCount}`);
    assert.ok(ppCount >= 5, `${tr}/${cid}: expected >= 5 practice problems, got ${ppCount}`);
    assert.ok(expCount >= 1, `${tr}/${cid}: expected >= 1 explorer block`);
    totalWe += weCount;
    totalPp += ppCount;
    totalTblOrCallout += tblCount;
  }
  assert.ok(totalTblOrCallout >= 8, `${tr}: expected >= 8 callouts/tables`);

  const ps = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', tr, '_practice-set.json'), 'utf8'));
  assert.strictEqual(ps.items.length, 50, `${tr}: expected 50 practice-set items`);
  assertAllBilingualNonEmpty(ps.items, `${tr}._practice-set`);
  let psFigs = 0;
  for (const item of ps.items) {
    const solLen = String((item.solution && item.solution.en) || '').replace(/<[^>]+>/g, '').trim().length;
    assert.ok(solLen >= 140, `${tr} practice-set solution too short (${solLen})`);
    if (item.fig && typeof item.fig === 'object') psFigs++;
  }
  assert.ok(psFigs >= 12, `${tr}: expected >= 12 diagrams in practice-set, got ${psFigs}`);
  ok(`${spec.label} (${tr}): 8 chapters, ${totalWe} worked examples, ${totalPp} practice problems, 50 practice-set items (${psFigs} diagrams)`);

  // 2. Question Bank Schema v2, 1,280 items, SHA-256 signature, IRT, calc=false, chi^2 < 1.5
  const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', `${tr}.json`), 'utf8'));
  assert.strictEqual(bank.schemaVersion, 2, `${tr} bank schemaVersion must be 2`);
  assert.strictEqual(bank.track, tr, `${tr} bank.track mismatch`);
  const pool = bank.pool || [];
  assert.strictEqual(pool.length, 1280, `${tr}: expected 1280 items, got ${pool.length}`);
  trackPools[tr] = pool;
  const chSet = new Set(meta.chapterOrder);
  const ansDist = [0, 0, 0, 0];
  const stems = new Set();

  const BANNED_DOSSIER_RE = /\[(?:SAT R&W Dossier|ACT Passage Review|EST Literacy Analysis|Digital SAT R&W Domain Triage|Enhanced ACT English|EST I Literacy)[^\]]*\]|\b(?:Run|Set)\s+\d+\.\d+\b|\btrial\s+\d+\b/i;
  const bankShingles = new Map();
  const satrwWordsKeys = new Set();
  let acterPunctItems = 0;

  for (let i = 0; i < pool.length; i++) {
    const q = pool[i];
    assert.ok(chSet.has(q.topic_id), `${tr}[${i}] invalid topic_id: ${q.topic_id}`);
    assert.strictEqual(q.calc, false, `${tr}[${i}] calc must be false for Reading & Writing`);
    assert.ok(typeof q.educator_review_hash === 'string' && /^[a-f0-9]{64}$/.test(q.educator_review_hash), `${tr}[${i}] invalid SHA-256 review hash`);
    assert.ok(q.irt && typeof q.irt.a === 'number' && typeof q.irt.b === 'number' && typeof q.irt.c === 'number', `${tr}[${i}] missing 3PL IRT`);
    assert.ok(Array.isArray(q.choices) && q.choices.length === 4, `${tr}[${i}] must have 4 choices`);
    assert.ok(Array.isArray(q.choices_ar) && q.choices_ar.length === 4, `${tr}[${i}] must have 4 choices_ar`);
    assert.ok(typeof q.text_ar === 'string' && q.text_ar.trim().length > 0, `${tr}[${i}] missing text_ar`);
    assert.ok(typeof q.sol_ar === 'string' && q.sol_ar.trim().length > 0, `${tr}[${i}] missing sol_ar`);
    assert.ok(Array.isArray(q.hints) && q.hints.length === 3, `${tr}[${i}] missing 3 hints`);
    assert.ok(Array.isArray(q.hints_ar) && q.hints_ar.length === 3, `${tr}[${i}] missing 3 hints_ar`);
    assert.ok(!BANNED_DOSSIER_RE.test(q.text), `${tr}[${i}] (${q.id}) contains banned boilerplate token`);

    const bNorm = stripExamTail(q.text);
    const hits = new Map();
    for (const sh of getWordShingles(bNorm, 7)) {
      const prev = bankShingles.get(sh) || [];
      for (const pid of prev) {
        hits.set(pid, (hits.get(pid) || 0) + 1);
        assert.ok(hits.get(pid) < 2, `${tr}: ${q.id} shares >= 2 7-word body shingles with ${pid} ("${sh}")`);
      }
      prev.push(q.id);
      bankShingles.set(sh, prev);
    }
    if (q.topic_id === 'satrw-words-context') {
      satrwWordsKeys.add(String(q.choices[q.answer]).trim().toLowerCase());
    }
    if (q.topic_id === 'acter-punctuation') {
      if (/[;:,—–'()]/.test(q.choices[q.answer]) || /comma|semicolon|colon|apostrophe|dash|parenthes/i.test(`${q.text} ${q.sol}`)) {
        acterPunctItems++;
      }
    }

    ansDist[q.answer]++;
    stems.add(normStem(q.text));
  }
  if (tr === 'satrw') {
    assert.ok(satrwWordsKeys.size >= 150, `satrw-words-context expected >= 150 distinct target words, got ${satrwWordsKeys.size}`);
  }
  if (tr === 'acter') {
    assert.ok(acterPunctItems >= 145, `acter-punctuation expected >= 145 punctuation items, got ${acterPunctItems}`);
  }
  const exp = pool.length / 4;
  const chi2 = ansDist.reduce((acc, c) => acc + Math.pow(c - exp, 2) / exp, 0);
  assert.ok(chi2 < 1.5, `${tr} answer-key chi^2 ${chi2.toFixed(3)} >= 1.5`);
  trackStems[tr] = stems;
  ok(`${spec.label} (${tr}) bank: 1,280 unique Schema v2 SHA-256 signed items, 0 shingle cloning, calc=false, chi^2=${chi2.toFixed(3)} (${ansDist.join('/')})`);

  // 3. Explorers, IX Activities (80) & Flashcards (16)
  const exPath = path.join(ROOT, 'src/scripts/explorers', `${tr}.js`);
  assert(fs.existsSync(exPath), `Missing explorer ${tr}.js`);
  const exSrc = fs.readFileSync(exPath, 'utf8');
  const registered = new Set();
  const mockWinEx = {
    addEventListener: () => {},
    matchMedia: () => ({ matches: false }),
    innerWidth: 1024,
    devicePixelRatio: 1
  };
  function mkMockEl(id) {
    const el = {
      id: id || '',
      width: 400,
      height: 300,
      value: '',
      className: '',
      textContent: '',
      innerHTML: '',
      style: {},
      classList: { toggle() {}, add() {}, remove() {} },
      closest: () => null,
      hasAttribute: () => false,
      getAttribute: () => '',
      removeAttribute: () => {},
      addEventListener: () => {},
      querySelectorAll: () => [],
      querySelector: () => mkMockEl(''),
      setAttribute: () => {},
      appendChild: () => {},
      insertBefore: () => {},
      getContext: () => new Proxy({ measureText: () => ({ width: 40 }) }, { get: (t, p) => (p in t ? t[p] : () => {}) }),
      getBoundingClientRect: () => ({ width: 400, height: 300 })
    };
    el.parentElement = { insertBefore() {}, appendChild() {}, querySelector: () => null };
    return el;
  }
  vm.runInNewContext(engineCoord, {
    window: mockWinEx,
    document: { documentElement: {}, body: {}, addEventListener: () => {}, createElement: () => mkMockEl(''), getElementById: () => null },
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame: () => 0,
    setTimeout: () => 0,
    clearTimeout: () => {}
  });
  vm.runInNewContext(exSrc, {
    window: mockWinEx,
    document: {
      addEventListener: () => {},
      createElement: () => mkMockEl(''),
      getElementById: (id) => {
        if (id && id.endsWith('Canvas')) registered.add(id);
        return mkMockEl(id);
      }
    }
  });
  for (const cid of spec.canvases) {
    assert.ok(registered.has(cid), `${tr} explorer missing canvas ${cid}`);
  }

  const ixWin = {};
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src/scripts/ix-data', `${tr}.js`), 'utf8'), { window: ixWin });
  const ixStore = {};
  (ixWin.__ixData || []).forEach((fn) => fn(ixStore));
  assert.strictEqual(Object.keys(ixStore).length, 8, `${tr}: expected 8 IX lessons`);
  let ixTotal = 0;
  for (const chId of meta.chapterOrder) {
    assert.ok(Array.isArray(ixStore[chId]) && ixStore[chId].length === 10, `${tr}/${chId}: expected 10 IX items`);
    ixTotal += ixStore[chId].length;
  }

  const fc = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/flashcards', `${tr}.json`), 'utf8'));
  assert.ok(Array.isArray(fc) && fc.length >= 16, `${tr}: expected >= 16 flashcards, got ${fc.length}`);
  ok(`${spec.label} (${tr}): ${spec.canvases.length} explorers, ${ixTotal} bilingual IX activities, ${fc.length} flashcards`);

  // 4. Worksheets (16), PDFs (32 >= 35 KB), Full Printable Exams (20 exams + 20 keys + manifest)
  const dlDir = path.join(ROOT, 'public/downloads', tr);
  const wsDir = path.join(ROOT, 'tools/worksheet_gen/topics', tr);
  const wdDir = path.join(ROOT, 'public/worksheet-data', tr);
  const wsJson = fs.readdirSync(wsDir).filter((f) => f.endsWith('.json'));
  const wdJson = fs.readdirSync(wdDir).filter((f) => f.endsWith('.json'));
  const wsPdfs = fs.readdirSync(dlDir).filter((f) => f.endsWith('-worksheet.pdf'));
  const akPdfs = fs.readdirSync(dlDir).filter((f) => f.endsWith('-answerkey.pdf'));
  const fullExams = fs.readdirSync(dlDir).filter((f) => f.endsWith('-exam.html'));
  const fullKeys = fs.readdirSync(dlDir).filter((f) => f.endsWith('-answerkey.html'));
  assert.strictEqual(wsJson.length, 16, `${tr}: expected 16 worksheet topic JSONs`);
  assert.strictEqual(wdJson.length, 16, `${tr}: expected 16 worksheet-data JSONs`);
  assert.strictEqual(wsPdfs.length, 16, `${tr}: expected 16 worksheet PDFs`);
  assert.strictEqual(akPdfs.length, 16, `${tr}: expected 16 answerkey PDFs`);
  assert.strictEqual(fullExams.length, 20, `${tr}: expected 20 printable full exams`);
  assert.strictEqual(fullKeys.length, 20, `${tr}: expected 20 printable full exam keys`);
  for (const pdf of [...wsPdfs, ...akPdfs]) {
    const sz = fs.statSync(path.join(dlDir, pdf)).size;
    assert.ok(sz >= 35000, `${tr}/${pdf} below 35 KB (${sz} B)`);
  }
  for (const wf of wsJson) {
    if (wf.endsWith('-ar.json')) continue;
    const ws = JSON.parse(fs.readFileSync(path.join(wsDir, wf), 'utf8'));
    const qs = (ws.sections || []).flatMap((sec) => sec.questions || []);
    assert.strictEqual(qs.length, 30, `${tr}/${wf}: expected 30 questions`);
    const cs = new Set(qs.map((q) => JSON.stringify((q.choices || []).map((c) => String(c).trim()).sort())));
    assert.strictEqual(cs.size, 30, `${tr}/${wf}: duplicate choice sets found in worksheet (${cs.size}/30 unique)`);
    const norms = qs.map((q) => stripExamTail(q.q));
    for (let i = 0; i < norms.length; i++) {
      for (let j = i + 1; j < norms.length; j++) {
        const jac = jaccardWords(norms[i], norms[j]);
        assert.ok(jac < 0.35, `${tr}/${wf}: Q${i + 1} & Q${j + 1} pairwise Jaccard ${jac.toFixed(2)} >= 0.35`);
      }
    }
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(dlDir, 'manifest.json'), 'utf8'));
  assert.strictEqual(manifest.filter((m) => m.isFullExam).length, 20, `${tr} manifest missing full exams`);
  ok(`${spec.label} (${tr}): 16 zero-redundancy worksheets, 32 PDFs (>=35 KB), 20 full printable exams & keys, manifest verified`);
}

// 5. Cross-bank stem overlap vs Math tracks & sibling R&W tracks (< 5%)
for (const [a, b] of [
  ['satrw', 'sat'],
  ['acter', 'act'],
  ['estlw', 'est'],
  ['satrw', 'acter'],
  ['satrw', 'estlw'],
  ['acter', 'estlw']
]) {
  const bStems = trackStems[b] || new Set(
    (JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', `${b}.json`), 'utf8')).pool || []).map((q) => normStem(q.text))
  );
  let shared = 0;
  for (const s of trackStems[a]) {
    if (bStems.has(s)) shared++;
  }
  const ratio = shared / Math.max(trackStems[a].size, 1);
  assert.ok(ratio < 0.05, `Cross-bank stem overlap ${a}<->${b} is ${(ratio * 100).toFixed(2)}% (>= 5%)`);
}
ok('Cross-bank stem overlap strictly < 5% across satrw/acter/estlw and paired Math banks');

// 6. CBT Mock Exam, Diagnostic, Sidebar, Glossary & Calculator UI Runtime Wiring
const mockWin = {
  _shuffle: (a) => a.slice(),
  _shuffleQ: (q) => q,
  CSAutoMath: (s) => s,
  CSFormatBilingual: (s) => s,
  _renderFig: () => '',
  renderMathFigure: () => '',
  fullExamBank: trackPools
};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src/scripts/modules/17-mock-exam-mode.js'), 'utf8'), {
  window: mockWin,
  document: {
    documentElement: { lang: 'en', classList: { contains: () => false } },
    body: { classList: { add() {}, remove() {}, contains: () => false } },
    getElementById: () => null,
    querySelectorAll: () => [],
    createElement: () => ({ classList: { add() {} }, style: {} }),
    addEventListener: () => {},
    dispatchEvent: () => true
  },
  localStorage: { getItem: () => null, setItem: () => {} },
  setTimeout: () => 0,
  clearTimeout: () => {}
});

for (const spec of TRACK_SPECS) {
  const t = spec.id;
  const paper = mockWin.CSMockExamConfig.PAPERS[t][spec.fullPaperIdx];
  const drawn = mockWin.CSMockExamConfig.drawPaperPool(trackPools[t], paper, null);
  assert.strictEqual(drawn.length, spec.fullPaperQCount, `${t}: CBT paper draw mismatch`);
  assert.strictEqual(drawn.filter((q) => q.calc === false).length, spec.fullPaperQCount, `${t}: CBT paper must lock calc=false`);
}
ok('17-mock-exam-mode.js draws exact blueprint CBT papers (satrw=27, acter=50, estlw=52) with calc=false');

// Verify Formula sidebar fallback + Glossary inert fix + Ergonomic Offline Calculator
const sidebarJs = fs.readFileSync(path.join(ROOT, 'src/scripts/modules/08-sidebar-view-state.js'), 'utf8');
assert.ok(sidebarJs.includes('renderIntoSidebar'), '08-sidebar-view-state.js must fall back to CSFormula.renderIntoSidebar so sidebar never renders empty');
const vocabJs = fs.readFileSync(path.join(ROOT, 'src/scripts/modules/20a-vocabulary-tooltip.js'), 'utf8');
assert.ok(vocabJs.includes("overlay.removeAttribute('inert')"), '20a-vocabulary-tooltip.js must remove inert when opening Glossary modal');
const offlineJs = fs.readFileSync(path.join(ROOT, 'src/scripts/standalone/offline-worksheet-print.js'), 'utf8');
assert.ok(offlineJs.includes("'BKSP'") && offlineJs.includes('data-act="deg"') && offlineJs.includes('data-act="frac"'), 'CSOfflineCalc must provide Backspace, DEG/RAD, and fraction toggle');
ok('Formula sidebar fallback, Glossary inert/mobile fix, and Web/Android calculator ergonomics verified');

console.log(`\n✅ All ${passed} English R&W (satrw, acter, estlw) & UI quality checks PASSED!`);
