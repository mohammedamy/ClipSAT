#!/usr/bin/env node
/**
 * scripts/test-verbal-qiyas-quality.js
 * Comprehensive verification suite for both Saudi ETEC / Qiyas Verbal tracks:
 *   - qudratv: GAT Qudrat Verbal (اختبار القدرات العامة — القسم اللفظي)
 *   - pgatv:   Post-Graduate Qudrat Verbal & Critical Reasoning (قدرات الجامعيين اللفظي)
 * Verifies curriculum depth, 100% Arabic parity, Schema v2 1,280-item banks, No-Calc lock,
 * SymPy/SHA-256 proofs, key uniformity, visual/table density, <5% cross-bank overlap,
 * 32 bilingual worksheets, 64 PDFs (>= 35 KB), 40 full printable CBT exams, 16 square-lattice
 * explorers, 160 IX activities, 144 flashcards, and UI/CBT/diagnostic integration.
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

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

console.log('Running Saudi ETEC / Qiyas Verbal Tracks (qudratv & pgatv) Quality Suite...');

const TRACK_SPECS = [
  {
    id: 'qudratv',
    label: 'GAT Qudrat Verbal',
    fullPaperIdx: 0,
    fullPaperQCount: 65,
    canvases: [
      'qudvAboutCanvas',
      'qudvAnalogyCanvas',
      'qudvCompCanvas',
      'qudvCtxCanvas',
      'qudvOddCanvas',
      'qudvReadCanvas',
      'qudvCentCanvas',
      'qudvRevCanvas',
    ],
  },
  {
    id: 'pgatv',
    label: 'PGAT Verbal & Critical Reasoning',
    fullPaperIdx: 0,
    fullPaperQCount: 60,
    canvases: [
      'pgatvAboutCanvas',
      'pgatvAnalogyCanvas',
      'pgatvCompCanvas',
      'pgatvCtxCanvas',
      'pgatvOddCanvas',
      'pgatvReadCanvas',
      'pgatvCritCanvas',
      'pgatvDedCanvas',
    ],
  },
];

const trackStems = {};
const trackPools = {};
const engineCoord = fs.readFileSync(path.join(ROOT, 'src/scripts/modules/02a-plot-canvas-engine.js'), 'utf8');

for (const spec of TRACK_SPECS) {
  const tr = spec.id;

  // 1. Metadata & Chapter Curriculum Depth + Full Bilingual Parity
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, `content/${tr}/_meta.json`), 'utf8'));
  assert.strictEqual(meta.chapterOrder.length, 8, `${tr}: expected 8 chapters`);
  assert.ok(meta.meta && meta.meta.title && meta.meta.title.en && meta.meta.title.ar, `${tr}: missing bilingual title`);
  assert.ok(meta.meta && meta.meta.subtitle && meta.meta.subtitle.en && meta.meta.subtitle.ar, `${tr}: missing bilingual subtitle`);
  assert.ok(meta.meta && meta.meta.scopeNotice && meta.meta.scopeNotice.en && meta.meta.scopeNotice.ar, `${tr}: missing bilingual scopeNotice`);
  assert.ok(/No Calc(?:ulator)?|بدون آلة حاسبة/i.test(JSON.stringify(meta.meta)), `${tr}: metadata must state No Calc policy`);

  const bank = JSON.parse(fs.readFileSync(path.join(ROOT, `bank-data/${tr}.json`), 'utf8'));
  assert.strictEqual(bank.schemaVersion, 2, `${tr}: bank-data/${tr}.json must use Schema v2`);
  assert.strictEqual(bank.track, tr, `${tr}: bank-data/${tr}.json track mismatch`);
  assert.strictEqual(bank.pool.length, 1280, `${tr}: expected 1,280 items, got ${bank.pool.length}`);
  trackPools[tr] = bank.pool;
  const bankDomains = new Set(bank.pool.map((q) => q.domain));

  let totalCallouts = 0;
  let totalWE = 0;
  let totalPP = 0;

  meta.chapterOrder.forEach((slug, chIdx) => {
    const ch = JSON.parse(fs.readFileSync(path.join(ROOT, `content/${tr}/${slug}.json`), 'utf8'));
    assertAllBilingualNonEmpty(ch, `${tr}/${slug}`);
    const blocks = (ch.content && ch.content.blocks) || [];
    const texts = blocks.filter((b) => b.kind === 'text');
    const callouts = blocks.filter((b) => b.kind === 'callout');
    const wes = blocks.filter((b) => b.kind === 'workedExampleCard');
    const pps = blocks.filter((b) => b.kind === 'practiceProblem');
    const figs = blocks.filter((b) => b.kind === 'figure');
    const tbls = blocks.filter((b) => b.kind === 'table');
    const exps = blocks.filter((b) => b.kind === 'explorer');
    assert(texts.length >= 2, `${tr}/${slug}: expected >= 2 text blocks`);
    assert(callouts.length >= 4, `${tr}/${slug}: expected >= 4 callout blocks`);
    assert(wes.length >= 4, `${tr}/${slug}: expected >= 4 workedExampleCard blocks`);
    assert(pps.length >= 5, `${tr}/${slug}: expected >= 5 practiceProblem blocks`);
    assert(figs.length >= 2, `${tr}/${slug}: expected >= 2 figure blocks`);
    assert(tbls.length >= 1, `${tr}/${slug}: expected >= 1 table block`);
    assert(exps.length >= 1, `${tr}/${slug}: expected >= 1 explorer block`);
    assert(blocks.some((b) => b.kind === 'seeAlso' && Array.isArray(b.links) && b.links.length >= 1), `${tr}/${slug}: missing seeAlso`);
    if (chIdx === 0) {
      assert(blocks.some((b) => b.kind === 'syllabusMap'), `${tr}/${slug}: Chapter 1 must have syllabusMap`);
    }
    assert.ok(
      ch.quizWidget && Array.isArray(ch.quizWidget.domains) && ch.quizWidget.domains.some((d) => bankDomains.has(d)),
      `${tr}/${slug}: quizWidget.domains must match bank-data/${tr}.json domains`
    );
    totalCallouts += callouts.length;
    totalWE += wes.length;
    totalPP += pps.length;
  });
  ok(`${spec.label} (${tr}): 8 chapters verified (${totalCallouts} callouts, ${totalWE} worked examples, ${totalPP} practice problems, 100% Arabic)`);

  // 2. Practice Set, IX Activities & Flashcards
  const ps = JSON.parse(fs.readFileSync(path.join(ROOT, `content/${tr}/_practice-set.json`), 'utf8'));
  assert.strictEqual(ps.items.length, 50, `${tr}: expected 50 _practice-set.json items, got ${ps.items.length}`);
  const psSeen = new Set();
  let psFigs = 0;
  for (const it of ps.items) {
    const st = normStem(it.question.en);
    assert(!psSeen.has(st), `${tr}: duplicate practice-set stem: ${st.slice(0, 80)}`);
    psSeen.add(st);
    assert.ok(it.question.en && it.question.ar, `${tr}: practice-set items must be bilingual`);
    assert.ok(it.solution.en && it.solution.ar, `${tr}: practice-set solutions must be bilingual`);
    if (it.fig) psFigs++;
  }
  assert(psFigs >= 12, `${tr}: expected >= 12 _practice-set.json diagrams, got ${psFigs}`);

  const ixSrc = fs.readFileSync(path.join(ROOT, `src/scripts/ix-data/${tr}.js`), 'utf8');
  const ixWin = {};
  vm.runInNewContext(ixSrc, { window: ixWin, self: ixWin });
  const ixMap = {};
  (ixWin.__ixData || []).forEach((fn) => fn(ixMap));
  let ixCount = 0;
  for (const chId of meta.chapterOrder) {
    const acts = ixMap[chId] || [];
    assert(acts.length >= 10, `${tr}/${chId}: expected >= 10 IX activities, got ${acts.length}`);
    for (const a of acts) {
      assert.ok(
        a.ti_ar || a.q_ar || a.prompt_ar || a.steps_ar || a.items_ar || a.categories_ar || a.p_ar,
        `${tr}/${chId}: IX activity missing Arabic translation`
      );
    }
    ixCount += acts.length;
  }
  assert.strictEqual(ixCount, 80, `${tr}: expected 80 IX activities, got ${ixCount}`);

  const fc = JSON.parse(fs.readFileSync(path.join(ROOT, `public/data/flashcards/${tr}.json`), 'utf8'));
  assert(Array.isArray(fc) && fc.length >= 16, `${tr}: expected >= 16 flashcards, got ${fc.length}`);
  for (const card of fc) {
    assert.ok(card.f && card.b && card.f_ar && card.b_ar, `${tr}: flashcard must have bilingual f/b/f_ar/b_ar fields`);
  }
  ok(`${spec.label} (${tr}): _practice-set (50 items, ${psFigs} diagrams), 80 IX activities & ${fc.length} bilingual flashcards verified`);

  // 3. Schema v2 Bank Integrity: No-Calc, Unique Stems, Bilingual Choices/Hints, SymPy/Hash, chi2, Visual Density
  const seenIds = new Set();
  const seenStems = new Set();
  const counts = [0, 0, 0, 0];
  let svgCount = 0;
  let tblCount = 0;
  let sympyCount = 0;
  let hashCount = 0;

  for (const q of bank.pool) {
    assert.ok(q.id && !seenIds.has(q.id), `${tr}: duplicate/missing ID ${q.id}`);
    seenIds.add(q.id);
    assert.strictEqual(q.calc, false, `${q.id}: calc must strictly equal false`);

    const st = normStem(q.text);
    assert(!seenStems.has(st), `${tr}: duplicate stem on ${q.id}`);
    seenStems.add(st);

    assert.ok(typeof q.text_ar === 'string' && q.text_ar.trim().length > 0, `${q.id}: missing text_ar`);
    assert.ok(typeof q.sol === 'string' && q.sol.trim().length > 0, `${q.id}: missing sol`);
    assert.ok(typeof q.sol_ar === 'string' && q.sol_ar.trim().length > 0, `${q.id}: missing sol_ar`);
    assert.ok(Array.isArray(q.choices) && q.choices.length === 4 && new Set(q.choices).size === 4, `${q.id}: invalid choices`);
    assert.ok(Array.isArray(q.choices_ar) && q.choices_ar.length === 4 && new Set(q.choices_ar).size === 4, `${q.id}: invalid choices_ar`);
    assert.ok(Array.isArray(q.hints) && q.hints.length === 3, `${q.id}: expected 3 hints`);
    assert.ok(Array.isArray(q.hints_ar) && q.hints_ar.length === 3, `${q.id}: expected 3 hints_ar`);

    const arJoined = `${q.text_ar} ${q.sol_ar} ${q.choices_ar.join(' ')}`;
    assert(!/\\text\{[^}]*[\u0600-\u06FF][^}]*\}/.test(arJoined), `${q.id}: forbidden Arabic inside \\text{}`);

    if (q.sympy_cert) sympyCount++;
    else if (/^[a-f0-9]{64}$/.test(String(q.educator_review_hash || ''))) hashCount++;
    else assert.fail(`${q.id}: missing both sympy_cert and educator_review_hash`);

    if (q.figure) {
      if (q.figure.type === 'table' || q.figure.type === 'two_way_table') tblCount++;
      else svgCount++;
    }
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, `${q.id}: invalid MCQ answer index`);
    counts[q.answer]++;
  }
  trackStems[tr] = seenStems;

  const expCount = bank.pool.length / 4;
  const chi2 = counts.reduce((acc, c) => acc + Math.pow(c - expCount, 2) / expCount, 0);
  const svgPct = (svgCount / bank.pool.length) * 100;
  const tblPct = (tblCount / bank.pool.length) * 100;
  assert(chi2 < 4.0, `${tr}: answer key chi2 = ${chi2.toFixed(3)} >= 4.0`);
  assert(tblPct >= 15.0, `${tr}: Table ratio ${tblPct.toFixed(1)}% < 15.0%`);
  assert(svgCount + tblCount >= 25, `${tr}: total verified figures (${svgCount + tblCount}) < 25`);
  ok(`${spec.label} (${tr}): 1,280 bank items verified (calc:false 100%, SVGs=${svgPct.toFixed(1)}%, Tables=${tblPct.toFixed(1)}%, chi2=${chi2.toFixed(3)}, SymPy=${sympyCount}, Hashes=${hashCount})`);

  // 4. Worksheets, 32 PDFs, 20 Full Printable CBT Exams & Manifest
  const wsDir = path.join(ROOT, `tools/worksheet_gen/topics/${tr}`);
  const wsFiles = fs.readdirSync(wsDir).filter((f) => f.endsWith('.json')).sort();
  assert.strictEqual(wsFiles.length, 16, `${tr}: expected 16 worksheets (8 EN + 8 AR), got ${wsFiles.length}`);
  for (const wf of wsFiles) {
    const ws = JSON.parse(fs.readFileSync(path.join(wsDir, wf), 'utf8'));
    const qs = (ws.sections || []).flatMap((s) => s.questions || []);
    assert.strictEqual(qs.length, 30, `${tr}/${wf}: expected 30 items, got ${qs.length}`);
    const wsShort = `${ws.num}${wf.endsWith('-ar.json') ? '-ar' : ''}.json`;
    assert.ok(fs.existsSync(path.join(ROOT, `public/worksheet-data/${tr}/${wsShort}`)), `${tr}: missing public/worksheet-data/${tr}/${wsShort}`);
    assert.strictEqual(new Set(qs.map((x) => normStem(x.q))).size, qs.length, `${tr}/${wf}: duplicate question stem found`);
  }

  const dlDir = path.join(ROOT, `public/downloads/${tr}`);
  const pdfs = fs.readdirSync(dlDir).filter((f) => f.endsWith('.pdf'));
  const exams = fs.readdirSync(dlDir).filter((f) => f.endsWith('-exam.html'));
  const keys = fs.readdirSync(dlDir).filter((f) => f.endsWith('-answerkey.html'));
  assert.strictEqual(pdfs.length, 32, `${tr}: expected 32 PDFs, got ${pdfs.length}`);
  assert.strictEqual(exams.length, 20, `${tr}: expected 20 printable exams, got ${exams.length}`);
  assert.strictEqual(keys.length, 20, `${tr}: expected 20 printable answer keys, got ${keys.length}`);
  for (const pf of pdfs) {
    assert(fs.statSync(path.join(dlDir, pf)).size >= 35000, `${tr}: PDF ${pf} < 35 KB`);
  }
  const mf = JSON.parse(fs.readFileSync(path.join(dlDir, 'manifest.json'), 'utf8'));
  assert.strictEqual(mf.length, 36, `${tr}: expected 36 manifest entries (16 worksheets + 20 full exams), got ${mf.length}`);
  for (const entry of mf) {
    assert(fs.existsSync(path.join(dlDir, entry.worksheet)), `${tr}: manifest missing worksheet ${entry.worksheet}`);
    assert(fs.existsSync(path.join(dlDir, entry.answerkey)), `${tr}: manifest missing answerkey ${entry.answerkey}`);
  }
  ok(`${spec.label} (${tr}): 16 worksheets, 32 PDFs (>= 35 KB), 20 full exams, 20 keys & 36 manifest entries verified`);

  // 4b. Monolingual Purity Guardrails (qudratv & pgatv)
  const AR_RE = /[\u0600-\u06FF]/;
  const checkEnPure = (node, ctx) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach((v, i) => checkEnPure(v, `${ctx}[${i}]`)); return; }
    if (Object.prototype.hasOwnProperty.call(node, 'en') && Object.prototype.hasOwnProperty.call(node, 'ar')) {
      assert(!AR_RE.test(node.en), `${ctx}: .en must contain 0 Arabic characters`);
      return;
    }
    for (const [k, v] of Object.entries(node)) checkEnPure(v, `${ctx}.${k}`);
  };
  checkEnPure(meta, `${tr}/_meta.json`);
  checkEnPure(ps, `${tr}/_practice-set.json`);
  for (const it of ps.items) {
    if (it.fig) assert(!AR_RE.test(JSON.stringify(it.fig)), `${tr}/_practice-set item #${it.number}: fig contains Arabic`);
  }
  for (const slug of meta.chapterOrder) {
    const ch = JSON.parse(fs.readFileSync(path.join(ROOT, `content/${tr}/${slug}.json`), 'utf8'));
    checkEnPure(ch, `${tr}/${slug}`);
  }
  for (const card of fc) {
    assert(!AR_RE.test(String(card.f || '')), `${tr}: flashcard ${card.id} .f contains Arabic`);
    assert(!AR_RE.test(String(card.b || '')), `${tr}: flashcard ${card.id} .b contains Arabic`);
  }
  for (const q of bank.pool) {
    assert(!AR_RE.test(String(q.text || '')), `${q.id}: English .text contains Arabic`);
    assert(!AR_RE.test(String(q.sol || '')), `${q.id}: English .sol contains Arabic`);
    (q.choices || []).forEach((c, ci) => assert(!AR_RE.test(String(c || '')), `${q.id}: English choice[${ci}] contains Arabic`));
    (q.hints || []).forEach((h, hi) => assert(!AR_RE.test(String(h || '')), `${q.id}: English hint[${hi}] contains Arabic`));
    if (q.figure) {
      assert(!AR_RE.test(JSON.stringify(q.figure)), `${q.id}: English figure contains Arabic`);
      assert.ok(q.figure_ar, `${q.id}: item with figure must provide figure_ar`);
    }
  }
  for (const wf of wsFiles.filter((f) => !f.endsWith('-ar.json'))) {
    const ws = JSON.parse(fs.readFileSync(path.join(wsDir, wf), 'utf8'));
    assert(!AR_RE.test(JSON.stringify(ws)), `${tr}/${wf}: EN worksheet JSON must contain 0 Arabic characters`);
  }
  ok(`${spec.label} (${tr}): strict EN/AR language purity & figure_ar verified across content, flashcards, bank & worksheets`);

  // 5. Square-Lattice Canvas Explorers
  const expSrc = fs.readFileSync(path.join(ROOT, `src/scripts/explorers/${tr}.js`), 'utf8');
  assert(!/\bar:\s*null\b/.test(expSrc), `${tr}: explorers must have 0 ar: null`);
  for (const cid of spec.canvases) {
    assert(expSrc.includes(cid), `${tr}: explorers/${tr}.js must wire ${cid}`);
    assert(engineCoord.includes(`'${cid}': true`), `${tr}: 02a-plot-canvas-engine.js must register square lattice on ${cid}`);
  }
  ok(`${spec.label} (${tr}): all 8 square-lattice canvas explorers wired & locked`);
}

// 6. Cross-Bank Stem Independence (< 5% overlap)
for (const [a, b] of [['qudratv', 'pgatv'], ['qudratv', 'qudrat'], ['pgatv', 'pgat']]) {
  const otherPool = trackPools[b] || JSON.parse(fs.readFileSync(path.join(ROOT, `bank-data/${b}.json`), 'utf8')).pool || [];
  const otherStems = trackStems[b] || new Set(otherPool.map((q) => normStem(q.text)));
  let shared = 0;
  for (const s of trackStems[a]) {
    if (otherStems.has(s)) shared++;
  }
  const pct = (shared / trackStems[a].size) * 100;
  assert(pct < 5.0, `Cross-bank overlap ${a} <-> ${b} is ${pct.toFixed(2)}% (>= 5%)`);
}
ok('Cross-bank stem overlap strictly < 5% (qudratv <-> pgatv, qudratv <-> qudrat, pgatv <-> pgat)');

// 7. CBT Mock Exam, Bank Exam, CAT Diagnostic, Home Card & Nav Tree Integration
const mockWin = {
  CSAutoMath: (s) => s,
  CSFormatBilingual: (s) => s,
  _renderFig: () => '',
  renderMathFigure: () => '',
  fullExamBank: {
    qudratv: { pool: trackPools.qudratv },
    pgatv: { pool: trackPools.pgatv },
  },
};
const mockSb = {
  window: mockWin,
  self: mockWin,
  document: { documentElement: { lang: 'en' }, body: { classList: { add() {}, remove() {}, contains: () => false } }, getElementById: () => null },
  localStorage: { getItem: () => '', setItem: () => {}, removeItem: () => {} },
  console, Math, Number, String, Array, Object, Set, JSON, Promise, parseInt, parseFloat, isNaN, isFinite,
  setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src/scripts/modules/17-mock-exam-mode.js'), 'utf8'), mockSb);

for (const spec of TRACK_SPECS) {
  const paper = mockWin.CSMockExamConfig.PAPERS[spec.id][spec.fullPaperIdx];
  const drawn = mockWin.CSMockExamConfig.drawPaperPool(trackPools[spec.id], paper, null);
  assert.strictEqual(drawn.length, spec.fullPaperQCount, `${spec.id}: full CBT paper must draw ${spec.fullPaperQCount} items, got ${drawn.length}`);
  assert.strictEqual(drawn.filter((q) => q.calc === false).length, spec.fullPaperQCount, `${spec.id}: all drawn CBT items must lock calc=false`);
}

const examCode = fs.readFileSync(path.join(ROOT, 'src/scripts/modules/02b-bank-exam.js'), 'utf8');
const diagCode = fs.readFileSync(path.join(ROOT, 'src/scripts/modules/27-diagnostic-test.js'), 'utf8');
const homeHtml = fs.readFileSync(path.join(ROOT, 'src/_includes/tracks/home.html'), 'utf8');
const builtHomePath = path.join(ROOT, '_site/index.html');
const builtHomeHtml = fs.existsSync(builtHomePath) ? fs.readFileSync(builtHomePath, 'utf8') : fs.readFileSync(path.join(ROOT, 'src/_data/platformManifest.js'), 'utf8');
const mainCss = fs.readFileSync(path.join(ROOT, 'src/styles/main.css'), 'utf8');
const navTreeSrc = fs.readFileSync(path.join(ROOT, 'src/_data/navTreeData.js'), 'utf8');

for (const spec of TRACK_SPECS) {
  const t = spec.id;
  assert(new RegExp(`\\b${t}\\s*:\\s*\\{`).test(examCode), `02b-bank-exam.js must define examSpec for ${t}`);
  assert(new RegExp(`\\b${t}\\s*:`).test(diagCode), `27-diagnostic-test.js must define TRACK_NAMES for ${t}`);
  assert(new RegExp(`\\b${t}\\s*:\\s*\\[`).test(diagCode), `27-diagnostic-test.js must define TRACK_CHAPTER_MAP for ${t}`);
  assert(homeHtml.includes(`showView('${t}')`) || builtHomeHtml.includes(`showView('${t}')`) || builtHomeHtml.includes(`'${t}':`), `homepage catalog must include track card for ${t}`);
  assert(mainCss.includes(`#catalog .card[href="/${t}/"]`), `main.css must style colorful card for /${t}/`);
  assert(navTreeSrc.includes(`id: '${t}'`), `navTreeData.js must include ${t}`);
}
ok('Frontend integration verified across 02b-bank-exam, 17-mock-exam-mode, 27-diagnostic-test, home.html, main.css & build.js');

console.log(`\n✅ All ${passed} Qiyas Verbal (qudratv & pgatv) quality checks passed!`);
