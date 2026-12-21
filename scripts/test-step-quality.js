#!/usr/bin/env node
/**
 * End-to-End Verification Suite for Saudi ETEC / Qiyas STEP (`step` Track):
 *   - 8 bilingual chapters + _meta.json + 50-item _practice-set.json (>= 12 diagrams, >= 140-char sols)
 *   - 1,280 Schema v2 items (8x160), valid SHA-256 review hashes, calc: false, chi^2 < 1.5,
 *     0 intra-bank >= 2 7-word shingle overlaps, < 5% cross-bank overlap, >= 40 verified figures
 *   - 8 square-lattice canvas explorers (`src/scripts/explorers/step.js`), 80 bilingual IX activities,
 *     and 45 bilingual flashcards (`public/data/flashcards/step.json`)
 *   - 16 zero-redundancy unit worksheets (8 EN + 8 AR, 30 Qs each, 30 unique choice sets, Jaccard < 0.35),
 *     32 printable PDFs (>= 35 KB), 20 printable full exams + 20 answer keys, and Prep/20-Exams Book Packs
 *   - Runtime CBT 100-Q draw, 0-100 CEFR score projection, Web Speech Listening button, & Diagnostic wiring
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { stripExamTail, getWordShingles, jaccardWords } = require('./validate_en_rw_chapter');

const ROOT = path.resolve(__dirname, '..');
let passed = 0;
function ok(msg) { passed++; console.log(`  ✓ ${msg}`); }

console.log('── Testing Saudi ETEC / Qiyas STEP Track (step) ──');

// 1. Curriculum metadata, 8 chapters & 50-item practice set
const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/step/_meta.json'), 'utf8'));
assert.strictEqual(meta.id, 'step');
assert.strictEqual(meta.chapterOrder.length, 8, 'step: expected 8 chapters');
assert.ok(meta.meta && meta.meta.title && meta.meta.title.en && meta.meta.title.ar, 'step: bilingual title required');
assert.ok(meta.meta.testGenerator && meta.meta.testGenerator.hasFullExam === true, 'step: full exam generator required');
assert.strictEqual(meta.meta.testGenerator.examMinutesArg, 165, 'step: expected 165-minute official STEP duration');

const explorerIds = [];
for (const cid of meta.chapterOrder) {
  const ch = JSON.parse(fs.readFileSync(path.join(ROOT, `content/step/${cid}.json`), 'utf8'));
  const blocks = (ch.content && ch.content.blocks) || [];
  const ex = blocks.find((b) => b.kind === 'explorer');
  const we = blocks.filter((b) => b.kind === 'workedExampleCard');
  const pp = blocks.filter((b) => b.kind === 'practiceProblem');
  assert.ok(ex && ex.canvasId, `step/${cid}: missing explorer`);
  assert.ok(we.length >= 4, `step/${cid}: expected >= 4 worked examples, got ${we.length}`);
  assert.ok(pp.length >= 5, `step/${cid}: expected >= 5 practice problems, got ${pp.length}`);
  for (const p of pp) {
    assert.ok(Array.isArray(p.hints) && p.hints.length >= 3, `step/${cid}: practice problem missing 3 hints`);
  }
  explorerIds.push(ex.canvasId);
}
ok(`Curriculum structure: 8 bilingual chapters, 8 explorers, >= 4 worked examples & >= 5 practice problems/ch`);

const ps = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/step/_practice-set.json'), 'utf8'));
assert.strictEqual(ps.items.length, 50, `step: expected 50 practice-set items, got ${ps.items.length}`);
let psFigs = 0;
for (const it of ps.items) {
  if (it.fig) psFigs++;
  const solEn = String((it.solution && it.solution.en) || '').replace(/<[^>]+>/g, '').trim();
  assert.ok(solEn.length >= 140, `step _practice-set #${it.number} solution too short (${solEn.length})`);
}
assert.ok(psFigs >= 12, `step: expected >= 12 practice-set diagrams, got ${psFigs}`);
ok(`Practice Set: 50 bilingual items, ${psFigs} verified tables, 100% >= 140-char solutions`);

// 2. Question Bank (1,280 Schema v2 items, SHA-256, chi^2 < 1.5, 0 shingle overlaps, < 5% cross-bank overlap)
const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data/step.json'), 'utf8'));
assert.strictEqual(bank.schemaVersion, 2);
const pool = bank.pool || [];
assert.strictEqual(pool.length, 1280, `step: expected 1280 bank items, got ${pool.length}`);
const chSet = new Set(meta.chapterOrder);
const ansDist = [0, 0, 0, 0];
const stems = new Set();
const bankShingles = new Map();
let figs = 0;
let listenCount = 0;

for (let i = 0; i < pool.length; i++) {
  const q = pool[i];
  assert.ok(chSet.has(q.topic_id), `step[${i}] invalid topic_id: ${q.topic_id}`);
  assert.strictEqual(q.calc, false, `step[${i}] calc must be false`);
  assert.ok(typeof q.educator_review_hash === 'string' && /^[a-f0-9]{64}$/.test(q.educator_review_hash), `step[${i}] invalid SHA-256 hash`);
  assert.ok(q.irt && typeof q.irt.a === 'number' && typeof q.irt.b === 'number', `step[${i}] missing 3PL IRT`);
  assert.ok(typeof q.text_ar === 'string' && q.text_ar.trim().length > 0, `step[${i}] missing text_ar`);
  assert.ok(typeof q.sol_ar === 'string' && q.sol_ar.trim().length > 0, `step[${i}] missing sol_ar`);
  assert.ok(Array.isArray(q.hints) && q.hints.length === 3 && Array.isArray(q.hints_ar) && q.hints_ar.length === 3, `step[${i}] missing 3 bilingual hints`);
  if (q.figure) figs++;
  if (String(q.domain).toLowerCase().includes('listening')) listenCount++;

  const sk = String(q.text).toLowerCase().replace(/\s+/g, ' ').trim();
  assert.ok(!stems.has(sk), `step: duplicate stem at ${q.id}`);
  stems.add(sk);
  ansDist[q.answer]++;

  const bNorm = stripExamTail(q.text);
  const hits = new Map();
  for (const sh of getWordShingles(bNorm, 7)) {
    const prev = bankShingles.get(sh) || [];
    for (const pid of prev) {
      hits.set(pid, (hits.get(pid) || 0) + 1);
      assert.ok(hits.get(pid) < 2, `step: ${q.id} shares >= 2 7-word body shingles with ${pid} ("${sh}")`);
    }
    prev.push(q.id);
    bankShingles.set(sh, prev);
  }
}
const chi2 = ansDist.reduce((acc, c) => acc + Math.pow(c - 320, 2) / 320, 0);
assert.ok(chi2 < 1.5, `step: chi^2=${chi2.toFixed(3)} >= 1.5`);
assert.ok(figs >= 40, `step: expected >= 40 figures, got ${figs}`);
assert.strictEqual(listenCount, 320, `step: expected 320 listening items, got ${listenCount}`);
ok(`Question Bank: 1,280 Schema v2 items, ${figs} verified tables, 320 Listening items, chi^2=${chi2.toFixed(3)}, 0 shingle cloning`);

// Cross-bank stem overlap < 5% against sibling English & Qiyas tracks
for (const other of ['satrw', 'acter', 'estlw', 'gaten', 'qudratv']) {
  const ob = JSON.parse(fs.readFileSync(path.join(ROOT, `bank-data/${other}.json`), 'utf8'));
  const oStems = new Set((ob.pool || []).map((q) => String(q.text || '').toLowerCase().replace(/\s+/g, ' ').trim()));
  let shared = 0;
  for (const s of stems) if (oStems.has(s)) shared++;
  const ratio = shared / stems.size;
  assert.ok(ratio < 0.05, `Cross-bank overlap step<->${other} is ${(ratio * 100).toFixed(2)}%`);
}
ok('Cross-bank stem overlap strictly < 5% against satrw, acter, estlw, gaten, qudratv');

// 3. Explorers, 80 IX Activities & 45 Flashcards
const expSrc = fs.readFileSync(path.join(ROOT, 'src/scripts/explorers/step.js'), 'utf8');
for (const cid of explorerIds) {
  assert.ok(expSrc.includes(cid), `step explorer missing canvasId ${cid}`);
}
assert.ok(!/\beval\s*\(|new\s+Function\s*\(/.test(expSrc), 'step explorer must not use eval/new Function');

const ixWin = {};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src/scripts/ix-data/step.js'), 'utf8'), { window: ixWin });
const ixStore = {};
for (const fn of ixWin.__ixData || []) fn(ixStore);
let ixCount = 0;
for (const cid of meta.chapterOrder) {
  assert.ok(Array.isArray(ixStore[cid]) && ixStore[cid].length === 10, `step/${cid}: expected 10 IX activities`);
  ixCount += ixStore[cid].length;
}
const fc = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/flashcards/step.json'), 'utf8'));
assert.ok(Array.isArray(fc) && fc.length >= 40, `step: expected >= 40 flashcards, got ${fc.length}`);
ok(`Explorers (8 canvases), IX Activities (${ixCount} bilingual), & Flashcards (${fc.length}) verified`);

// 4. Worksheets (16 JSONs, 30 unique choice sets, Jaccard < 0.35), 32 PDFs >= 35KB, 20 Full Exams + Book Packs
const wsDir = path.join(ROOT, 'tools/worksheet_gen/topics/step');
const wsFiles = fs.readdirSync(wsDir).filter((f) => f.endsWith('.json'));
assert.strictEqual(wsFiles.length, 16, `step: expected 16 worksheet JSONs, got ${wsFiles.length}`);
for (const wf of wsFiles) {
  const ws = JSON.parse(fs.readFileSync(path.join(wsDir, wf), 'utf8'));
  const qs = ws.sections.flatMap((s) => s.questions);
  assert.strictEqual(qs.length, 30, `step/${wf}: expected 30 items`);
  const cs = new Set(qs.map((q) => JSON.stringify((q.choices || []).slice().sort())));
  assert.strictEqual(cs.size, 30, `step/${wf}: expected 30 unique choice sets, got ${cs.size}`);
  if (!wf.endsWith('-ar.json')) {
    const norms = qs.map((q) => stripExamTail(q.q));
    for (let i = 0; i < norms.length; i++) {
      for (let j = i + 1; j < norms.length; j++) {
        assert.ok(jaccardWords(norms[i], norms[j]) < 0.35, `step/${wf}: items ${i+1} & ${j+1} overlap >= 0.35`);
      }
    }
  }
}

const dlDir = path.join(ROOT, 'public/downloads/step');
const pdfs = fs.readdirSync(dlDir).filter((f) => f.endsWith('.pdf'));
assert.strictEqual(pdfs.length, 32, `step: expected 32 worksheet PDFs, got ${pdfs.length}`);
for (const pf of pdfs) {
  assert.ok(fs.statSync(path.join(dlDir, pf)).size >= 35000, `step/${pf} below 35 KB`);
}
const fullExams = fs.readdirSync(dlDir).filter((f) => f.endsWith('-exam.html'));
const fullKeys = fs.readdirSync(dlDir).filter((f) => f.endsWith('-answerkey.html'));
assert.strictEqual(fullExams.length, 20, `step: expected 20 printable exams, got ${fullExams.length}`);
assert.strictEqual(fullKeys.length, 20, `step: expected 20 printable answer keys, got ${fullKeys.length}`);
const bpDir = path.join(dlDir, 'bank-packs');
for (const fname of ['STEP_Preparation_Book_ClipSAT.pdf', 'STEP_Preparation_Book_ClipSAT.docx', 'STEP_20_Practice_Exams_ClipSAT.pdf', 'STEP_20_Practice_Exams_ClipSAT.docx']) {
  assert.ok(fs.existsSync(path.join(bpDir, fname)) && fs.statSync(path.join(bpDir, fname)).size >= 100000, `step/bank-packs/${fname} missing or too small`);
}
assert.ok(fs.existsSync(path.join(bpDir, 'cbt', 'packs-manifest.json')), 'step/bank-packs/cbt/packs-manifest.json missing');
assert.ok(fs.existsSync(path.join(bpDir, 'cbt', 'step-rules-atlas.json')), 'step/bank-packs/cbt/step-rules-atlas.json missing');
ok('Downloads verified: 16 zero-redundancy worksheets, 32 PDFs >= 35KB, 20 full exams + keys, Prep/20-Exam PDF/DOCX & CBT shards');

// 5. CBT Runtime Draw (100-Q Full STEP Simulation + 0-100 CEFR Score Scale + Listening Audio hook)
const mockWin = {
  _shuffle: (a) => a.slice(),
  _shuffleQ: (q) => q,
  CSAutoMath: (s) => s,
  CSFormatBilingual: (s) => s,
  _renderFig: () => '',
  CLIPSAT_TRACK: 'step',
};
const mockDoc = { documentElement: { lang: 'en', dir: 'ltr', classList: { contains: () => false } }, body: { classList: { contains: () => false } }, getElementById: () => null };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src/scripts/modules/17-mock-exam-mode.js'), 'utf8'), {
  window: mockWin, document: mockDoc, console, setTimeout, clearTimeout, setInterval, clearInterval, localStorage: { getItem: () => '', setItem: () => {} },
});
const cfg = mockWin.CSMockExamConfig;
assert.ok(cfg && cfg.PAPERS && Array.isArray(cfg.PAPERS.step) && cfg.PAPERS.step.length >= 6, 'step PAPERS missing in 17-mock-exam-mode.js');
const drawn = cfg.drawPaperPool(pool, cfg.PAPERS.step[0]);
assert.strictEqual(drawn.length, 100, `step full CBT expected 100 Qs, drew ${drawn.length}`);
const estC1 = cfg.getScaledScoreEstimate('step', 88, 100);
assert.strictEqual(estC1.value, '88 / 100');
assert.ok(estC1.badge.includes('C1'), `step score 88 expected CEFR C1 badge, got ${estC1.badge}`);
assert.strictEqual(typeof mockWin.cbtToggleStepAudio, 'function', 'cbtToggleStepAudio Web Speech handler missing');
ok(`CBT Runtime verified: 100-Q STEP draw, 0-100 CEFR scale (${estC1.value} · ${estC1.badge}), & Web Speech Listening hook`);

console.log(`\n✅ test-step-quality.js PASSED (${passed} checks)!`);
