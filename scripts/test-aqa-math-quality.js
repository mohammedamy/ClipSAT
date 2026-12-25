#!/usr/bin/env node
/**
 * scripts/test-aqa-math-quality.js
 * End-to-end quality verification suite for GCE AQA & OxfordAQA Mathematics:
 *   - aqao  (UK AQA 8300 + OxfordAQA 9260 / revised 9233)
 *   - aqaas (UK AQA 7356 + OxfordAQA 9660 / revised 9760 AS)
 *   - aqaa2 (UK AQA 7357 + OxfordAQA 9660 / revised 9760 A2)
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const Red = require(path.join(ROOT, 'src/scripts/modules/05e-redundancy-check.js'));

const TRACKS = {
  aqao:  { prefix: 'AQA_GCSE_Math', codes: ['8300', '9260', '9233'], specs: 10 },
  aqaas: { prefix: 'AQA_AS_Math',   codes: ['7356', '9660', '9760'], specs: 8 },
  aqaa2: { prefix: 'AQA_A2_Math',   codes: ['7357', '9660', '9760'], specs: 8 },
};

const AR_IN_TEXT_RE = /\\text\{[^{}]*[\u0600-\u06FF]/;
const TABLE_TYPES = new Set(['table', 'two_way_table', 'twoWayTable', 'twowaytable']);
const TABLE_STEM_REF_RE = /table|tabulated|shown|below|above|data|values|survey|distribution|schedule|grid|entries|recorded|frequency|matrix|components|counts|probabilities|observations|summary|batch|جدول|البيانات|القيم|التكرار/i;

let passed = 0;
function ok(msg) { passed++; console.log(`  ✓ ${msg}`); }

console.log('Running GCE AQA & OxfordAQA Mathematics (aqao / aqaas / aqaa2) Quality Suite...');

const bankExamSrc = fs.readFileSync(path.join(ROOT, 'src/scripts/modules/02b-bank-exam.js'), 'utf8');
const androidBuildSrc = fs.readFileSync(path.join(ROOT, 'scripts/build-standalone-android.mjs'), 'utf8');
const webOnlyBlock = (androidBuildSrc.match(/WEB_ONLY_TRACKS\s*=\s*new Set\(\[([\s\S]*?)\]\)/) || [])[1] || '';

for (const tr of Object.keys(TRACKS)) {
  assert.ok(!webOnlyBlock.includes(`'${tr}'`) && !webOnlyBlock.includes(`"${tr}"`), `${tr} must NOT be in WEB_ONLY_TRACKS`);
}
ok('All 3 AQA math tracks ship on both Website and Standalone Android');

for (const [trackId, cfg] of Object.entries(TRACKS)) {
  // 1. Question Bank
  const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', `${trackId}.json`), 'utf8'));
  assert.strictEqual(bank.schemaVersion, 2, `${trackId}: schemaVersion must be 2`);
  const pool = bank.pool || [];
  assert.strictEqual(pool.length, 1440, `${trackId}: expected 1,440 items, got ${pool.length}`);

  const ids = new Set();
  const stems = new Set();
  const keyCounts = [0, 0, 0, 0];
  let mcqCount = 0;
  let structCount = 0;
  let svgCount = 0;
  let tblCount = 0;
  let uncoupledTbl = 0;
  let arInText = 0;

  for (const [idx, q] of pool.entries()) {
    assert.ok(q.id && !ids.has(q.id), `${trackId}[${idx}]: missing or duplicate id ${q.id}`);
    ids.add(q.id);
    const stemKey = String(q.text || '').trim().toLowerCase();
    assert.ok(stemKey && !stems.has(stemKey), `${trackId}[${idx}]: missing or duplicate stem`);
    stems.add(stemKey);
    assert.ok(q.text_ar && q.sol_ar && Array.isArray(q.hints_ar) && q.hints_ar.length === 3, `${trackId}[${idx}]: incomplete Arabic parity`);
    assert.ok(q.irt && Number.isFinite(q.irt.a) && Number.isFinite(q.irt.b) && Number.isFinite(q.irt.c), `${trackId}[${idx}]: missing 3PL IRT`);
    assert.ok(typeof q.calc === 'boolean', `${trackId}[${idx}]: calc must be boolean`);
    assert.ok(q.sympy_cert || /^[0-9a-f]{64}$/i.test(String(q.educator_review_hash || '')), `${trackId}[${idx}]: missing verification cert/hash`);
    const arJoin = `${q.text_ar || ''} ${q.sol_ar || ''} ${(q.choices_ar || []).join(' ')}`;
    if (AR_IN_TEXT_RE.test(arJoin)) arInText++;

    if (q.type === 'mcq') {
      mcqCount++;
      assert.ok(Array.isArray(q.choices) && q.choices.length === 4, `${trackId}[${idx}]: expected 4 MCQ choices`);
      assert.ok(Array.isArray(q.choices_ar) && q.choices_ar.length === 4, `${trackId}[${idx}]: expected 4 AR MCQ choices`);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3, `${trackId}[${idx}]: invalid MCQ answer index`);
      keyCounts[q.answer]++;
    } else if (q.type === 'structured') {
      structCount++;
      assert.ok(Array.isArray(q.parts) && q.parts.length === 3, `${trackId}[${idx}]: structured FRQ must have 3 parts`);
      const sumMarks = q.parts.reduce((s, p) => s + Number(p.marks || 0), 0);
      assert.strictEqual(q.marks, sumMarks, `${trackId}[${idx}]: marks (${q.marks}) must equal sum(parts.marks) (${sumMarks})`);
    } else {
      assert.fail(`${trackId}[${idx}]: unexpected question type ${q.type}`);
    }

    if (q.figure && typeof q.figure === 'object') {
      if (TABLE_TYPES.has(q.figure.type)) {
        tblCount++;
        if (!TABLE_STEM_REF_RE.test(`${q.text || ''} ${q.text_ar || ''}`)) uncoupledTbl++;
      } else {
        svgCount++;
      }
    }
  }

  assert.strictEqual(mcqCount, 1344, `${trackId}: expected 1,344 MCQs, got ${mcqCount}`);
  assert.strictEqual(structCount, 96, `${trackId}: expected 96 structured FRQs, got ${structCount}`);
  assert.deepStrictEqual(keyCounts, [336, 336, 336, 336], `${trackId}: expected balanced [336,336,336,336] keys, got ${JSON.stringify(keyCounts)}`);
  assert.strictEqual(arInText, 0, `${trackId}: found ${arInText} \\text{Arabic} occurrences`);
  assert.strictEqual(uncoupledTbl, 0, `${trackId}: found ${uncoupledTbl} uncoupled tables`);
  assert.strictEqual(Red.findRepeats(pool.filter((q) => q.type === 'mcq')).length, 0, `${trackId}: expected 0 Red.findRepeats`);
  assert.ok(svgCount / pool.length >= 0.38, `${trackId}: SVG ratio ${(svgCount / pool.length * 100).toFixed(1)}% < 38%`);
  assert.ok(tblCount / pool.length >= 0.18, `${trackId}: table ratio ${(tblCount / pool.length * 100).toFixed(1)}% < 18%`);

  // 2. Curriculum & _meta.json
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', trackId, '_meta.json'), 'utf8'));
  assert.strictEqual(meta.chapterOrder.length, 8, `${trackId}: expected 8 chapters`);
  const metaStr = JSON.stringify(meta.meta || {});
  for (const code of cfg.codes) {
    assert.ok(metaStr.includes(code), `${trackId}: _meta.json must reference syllabus code ${code}`);
  }
  const ps = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', trackId, '_practice-set.json'), 'utf8'));
  assert.strictEqual(ps.items.length, 50, `${trackId}: expected 50 practice-set items`);

  // 3. Explorers (8 bespoke + 1 main functions = 9)
  const exSrc = fs.readFileSync(path.join(ROOT, 'src/scripts/explorers', `${trackId}.js`), 'utf8');
  assert.ok(!exSrc.includes('window.CSPlot'), `${trackId}: explorer must not reference undefined window.CSPlot`);
  assert.ok(exSrc.includes('window.CSExplorerKit'), `${trackId}: explorer must bind window.CSExplorerKit`);
  let explorerCount = 0;
  for (const cid of meta.chapterOrder) {
    const ch = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', trackId, `${cid}.json`), 'utf8'));
    explorerCount += (ch.content.blocks || []).filter((b) => b.kind === 'explorer').length;
  }
  assert.strictEqual(explorerCount, 9, `${trackId}: expected 9 explorers (8 bespoke + 1 main functions), got ${explorerCount}`);

  // 4. IX Activities & Flashcards
  const ixSrc = fs.readFileSync(path.join(ROOT, 'src/scripts/ix-data', `${trackId}.js`), 'utf8');
  const ixWin = {};
  require('vm').runInNewContext(ixSrc, { window: ixWin });
  const ixStore = {};
  for (const fn of ixWin.__ixData || []) fn(ixStore);
  const ixTotal = Object.values(ixStore).reduce((s, arr) => s + (Array.isArray(arr) ? arr.length : 0), 0);
  assert.strictEqual(ixTotal, 80, `${trackId}: expected 80 IX activities, found ${ixTotal}`);
  const fc = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/flashcards', `${trackId}.json`), 'utf8'));
  assert.strictEqual(fc.length, 45, `${trackId}: expected 45 flashcards, got ${fc.length}`);
  assert.ok(fc.every((c) => c.f && c.f_ar && c.b && c.b_ar), `${trackId}: all flashcards must be bilingual`);

  // 5. Worksheets (16 JSONs + 32 PDFs >= 35 KB)
  const wsJsonDir = path.join(ROOT, 'tools/worksheet_gen/topics', trackId);
  const wsJsons = fs.readdirSync(wsJsonDir).filter((f) => f.endsWith('.json'));
  assert.strictEqual(wsJsons.length, 16, `${trackId}: expected 16 worksheet JSONs, got ${wsJsons.length}`);
  const dlDir = path.join(ROOT, 'public/downloads', trackId);
  const wsPdfs = fs.readdirSync(dlDir).filter((f) => f.endsWith('.pdf'));
  assert.strictEqual(wsPdfs.length, 32, `${trackId}: expected 32 worksheet/key PDFs, got ${wsPdfs.length}`);
  for (const pf of wsPdfs) {
    const sz = fs.statSync(path.join(dlDir, pf)).size;
    assert.ok(sz >= 35 * 1024, `${trackId}: PDF ${pf} undersized (${sz} bytes < 35 KB)`);
  }

  // 6. Book Packs (PDF + DOCX) & CBT Shards
  const bpDir = path.join(dlDir, 'bank-packs');
  for (const fn of [
    `${cfg.prefix}_Preparation_Book_ClipSAT.pdf`,
    `${cfg.prefix}_Preparation_Book_ClipSAT.docx`,
    `${cfg.prefix}_20_Practice_Exams_ClipSAT.pdf`,
    `${cfg.prefix}_20_Practice_Exams_ClipSAT.docx`,
  ]) {
    const fp = path.join(bpDir, fn);
    assert.ok(fs.existsSync(fp), `${trackId}: missing book pack ${fn}`);
    assert.ok(fs.statSync(fp).size >= 50 * 1024, `${trackId}: undersized book pack ${fn}`);
  }
  const pm = JSON.parse(fs.readFileSync(path.join(bpDir, 'cbt', 'packs-manifest.json'), 'utf8'));
  assert.strictEqual(pm.totalQuestions, 1000, `${trackId}: expected 1000 CBT book-pack questions, got ${pm.totalQuestions}`);

  // 7. Full Exams Manifest (20 printable full exams + answer keys)
  const manifest = JSON.parse(fs.readFileSync(path.join(dlDir, 'manifest.json'), 'utf8'));
  const fullExams = manifest.filter((m) => m && m.isFullExam);
  assert.strictEqual(fullExams.length, 20, `${trackId}: expected 20 printable full exams in manifest, got ${fullExams.length}`);
  for (const ex of fullExams) {
    for (const k of ['worksheet', 'answerkey']) {
      const rel = String(ex[k] || '').replace(/^\/downloads\/[^/]+\//, '');
      const fp = path.join(dlDir, rel);
      assert.ok(rel && fs.existsSync(fp) && fs.statSync(fp).size >= 1024, `${trackId}: missing exam artifact ${ex[k]}`);
    }
  }

  // 8. Exam Specs wired in 02b-bank-exam.js
  assert.ok(bankExamSrc.includes(`${trackId}:`) || bankExamSrc.includes(`'${trackId}':`), `${trackId}: missing base examSpec in 02b-bank-exam.js`);

  ok(`${trackId}: 1,440 Qs (chi²=0, SVG ${(svgCount / pool.length * 100).toFixed(1)}%, Tbl ${(tblCount / pool.length * 100).toFixed(1)}%), 9 explorers, ${ixTotal} IX, ${fc.length} flashcards, 32 PDFs, 4 books + CBT (1000 Qs), 20 full exams`);
}

console.log(`✅ GCE AQA & OxfordAQA Math Quality Suite PASSED (${passed} checks).`);
