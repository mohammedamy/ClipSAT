#!/usr/bin/env node
'use strict';

/**
 * Verifies complete 12-book Qudrat (8,072 Qs) & Tahsili (3,399 Qs) + SAT Course integration:
 *   1. Extracted CBT packs-manifest, index, shards, rules atlases, and embedded PNGs (1,636 + 599)
 *   2. All 12 PDFs & 12 DOCXs in public/downloads/{qudrat,tahsili,sat}/bank-packs/
 *   3. Virtualized openQudratBankCBT & openTahsiliBankCBT exports in mock-exam.js & loader forwarding in engine.js
 *   4. Built _site EN/AR track hubs include book cards & CBT launchers under size (<95 KB) & DOM (<3,500 nodes) budgets
 *   5. 02c-figures.js _localizeFigSpec translates figure metadata into Arabic and strips (#NNN) debug suffixes
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const siteDir = path.join(ROOT, '_site');
let passed = 0;

function ok(label) {
  passed++;
  console.log(`  ✓ ${label}`);
}

function checkTrackCBT(track, expectedPacks, expectedTotal, expectedFigs, expectedRules) {
  const cbtDir = path.join(ROOT, 'public', 'downloads', track, 'bank-packs', 'cbt');
  const manPath = path.join(cbtDir, 'packs-manifest.json');
  assert(fs.existsSync(manPath), `Missing ${manPath}`);
  const manifest = JSON.parse(fs.readFileSync(manPath, 'utf8'));
  assert.strictEqual(manifest.packs.length, expectedPacks.length, `${track} packs count`);
  assert.strictEqual(manifest.totalQuestions, expectedTotal, `${track} totalQuestions`);
  assert.strictEqual(manifest.totalFigures, expectedFigs, `${track} totalFigures`);
  assert.strictEqual(manifest.totalRules, expectedRules, `${track} totalRules`);

  const atlasPath = path.join(cbtDir, `${track}-rules-atlas.json`);
  assert(fs.existsSync(atlasPath), `Missing ${atlasPath}`);
  const atlas = JSON.parse(fs.readFileSync(atlasPath, 'utf8'));
  assert.strictEqual(atlas.rules.length, expectedRules, `${track} rules atlas length`);

  let sumItems = 0;
  let sumFigs = 0;
  let sumShards = 0;
  for (const packId of expectedPacks) {
    const idxPath = path.join(cbtDir, `${packId}-index.json`);
    assert(fs.existsSync(idxPath), `Missing ${idxPath}`);
    const idxData = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
    const shSize = idxData.shardSize || 50;
    const nShards = Math.ceil(idxData.total / shSize);

    // Check PDF & DOCX exist
    const pdfPath = path.join(ROOT, 'public', 'downloads', track, 'bank-packs', idxData.pdf);
    const docxPath = path.join(ROOT, 'public', 'downloads', track, 'bank-packs', idxData.docx);
    assert(fs.existsSync(pdfPath) && fs.statSync(pdfPath).size > 10000, `Invalid PDF: ${pdfPath}`);
    assert(fs.existsSync(docxPath) && fs.statSync(docxPath).size > 10000, `Invalid DOCX: ${docxPath}`);

    for (let s = 0; s < nShards; s++) {
      const pad = s < 10 ? `0${s}` : String(s);
      const shPath = path.join(cbtDir, `${packId}-${pad}.json`);
      assert(fs.existsSync(shPath), `Missing shard ${shPath}`);
      const shData = JSON.parse(fs.readFileSync(shPath, 'utf8'));
      sumShards++;
      for (const it of Object.values(shData.items || {})) {
        sumItems++;
        assert(Array.isArray(it.choices) && it.choices.length === 4, `${it.id} choices length`);
        assert(it.text && it.text_ar, `${it.id} bilingual text`);
        if (it.fig && it.fig.src) {
          assert(it.fig.src.startsWith('data:image/png;base64,'), `${it.id} fig must be valid PNG data URI`);
          const raw = Buffer.from(it.fig.src.slice('data:image/png;base64,'.length), 'base64');
          assert(raw.length > 100 && raw[0] === 0x89 && raw[1] === 0x50, `${it.id} invalid PNG header`);
          sumFigs++;
        }
      }
    }
  }
  assert.strictEqual(sumItems, expectedTotal, `${track} summed shard items`);
  assert.strictEqual(sumFigs, expectedFigs, `${track} summed valid PNG diagrams`);
  ok(`${track}: ${sumItems} Qs, ${sumFigs} PNG diagrams, ${expectedRules} rules across ${sumShards} shards & ${expectedPacks.length} PDF/DOCX packs`);
}

console.log('Verifying Complete 12-Book Qudrat, Tahsili & SAT Course Integration...');

// 1. Shards, atlases, PDFs & DOCXs
checkTrackCBT('qudrat', ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7'], 8072, 1636, 388);
checkTrackCBT('tahsili', ['p1', 'p2', 'p3', 'p4'], 3399, 599, 170);

const satCoursePdf = path.join(ROOT, 'public', 'downloads', 'sat', 'bank-packs', 'ClipSAT_Digital_SAT_Math_Complete_Course.pdf');
const satCourseDocx = path.join(ROOT, 'public', 'downloads', 'sat', 'bank-packs', 'ClipSAT_Digital_SAT_Math_Complete_Course.docx');
assert(fs.existsSync(satCoursePdf) && fs.statSync(satCoursePdf).size > 50000, 'SAT Complete Course PDF missing');
assert(fs.existsSync(satCourseDocx) && fs.statSync(satCourseDocx).size > 50000, 'SAT Complete Course DOCX missing');
ok('sat: ClipSAT_Digital_SAT_Math_Complete_Course PDF & DOCX present');

// 2. Compiled JS bundles (public/js/mock-exam.js & public/js/engine.js)
const engineJs = fs.readFileSync(path.join(ROOT, 'public', 'js', 'engine.js'), 'utf8');
const mockExamJs = fs.readFileSync(path.join(ROOT, 'public', 'js', 'mock-exam.js'), 'utf8');
assert(engineJs.includes('openQudratBankCBT') && engineJs.includes('openTahsiliBankCBT'), 'engine.js loader must forward openQudratBankCBT & openTahsiliBankCBT');
assert(mockExamJs.includes('openQudratBankCBT') && mockExamJs.includes('openTahsiliBankCBT'), 'mock-exam.js must define openQudratBankCBT & openTahsiliBankCBT');
ok('engine.js loader & mock-exam.js virtualized CBT bundles verified');

// 3. Built HTML routes (size < 95 KB, DOM nodes < 3,500, cards present)
const hubChecks = [
  ['qudrat/index.html', "openQudratBankCBT('q7'", 'Qudrat_7_GAT_ClipSAT.pdf'],
  ['ar/qudrat/index.html', "openQudratBankCBT('q7'", 'Qudrat_7_GAT_ClipSAT.pdf'],
  ['tahsili/index.html', "openTahsiliBankCBT('p4'", 'Tahsili_Math_Part4_ClipSAT.pdf'],
  ['ar/tahsili/index.html', "openTahsiliBankCBT('p4'", 'Tahsili_Math_Part4_ClipSAT.pdf'],
  ['gaten/index.html', "openQudratBankCBT('q1'", "openTahsiliBankCBT('p1'"],
  ['ar/gaten/index.html', "openQudratBankCBT('q1'", "openTahsiliBankCBT('p1'"],
  ['sat/index.html', 'ClipSAT_Digital_SAT_Math_Complete_Course.pdf', 'ClipSAT_Digital_SAT_Math_Complete_Course.docx']
];
for (const [rel, needle1, needle2] of hubChecks) {
  const full = path.join(siteDir, rel);
  assert(fs.existsSync(full), `Missing built route ${full}`);
  const html = fs.readFileSync(full, 'utf8');
  const bytes = Buffer.byteLength(html, 'utf8');
  const domNodes = (html.match(/<[a-zA-Z][a-zA-Z0-9:-]*\b/g) || []).length;
  assert(bytes < 95 * 1024, `${rel} exceeds 95 KB (${bytes} bytes)`);
  assert(domNodes < 3500, `${rel} exceeds 3,500 DOM nodes (${domNodes})`);
  assert(html.includes(needle1), `${rel} missing ${needle1}`);
  assert(html.includes(needle2), `${rel} missing ${needle2}`);
  ok(`_site/${rel}: ${(bytes / 1024).toFixed(1)} KB, ${domNodes} tags`);
}

// 4. Arabic figure localization (_localizeFigSpec & _stripFigDebugSuffix)
const win = {};
new Function('window', fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '02c-figures.js'), 'utf8'))(win);
const barOut = win._renderFig({
  type: 'bar',
  _lang: 'ar',
  title: 'Quarterly Frequency (#12)',
  data: [
    { label: 'Boys', value: 18 },
    { label: 'Girls', value: 22 }
  ]
});
assert(!barOut.includes('#12'), 'Debug suffix #12 should be stripped in rendered figure');
assert(!barOut.includes('>Boys<'), 'English bar label should be translated in Arabic figure mode');
assert(/[\u0600-\u06FF]/.test(barOut), 'Rendered Arabic bar figure must contain Arabic text');
ok('02c-figures.js strips (#NNN) and localizes chart titles & labels into Arabic');

// 5. Arabic book PDF & DOCX editions + AR download links + RTL library default
const arQBooks = [1, 2, 3, 4, 5, 6, 7].map((n) => `qudrat/bank-packs/Qudrat_${n}_GAT_AR_ClipSAT`);
const arTBooks = [1, 2, 3, 4].map((n) => `tahsili/bank-packs/Tahsili_Math_Part${n}_AR_ClipSAT`);
for (const rel of [...arQBooks, ...arTBooks]) {
  const pdfSt = fs.statSync(path.join(ROOT, 'public', 'downloads', `${rel}.pdf`));
  const docxSt = fs.statSync(path.join(ROOT, 'public', 'downloads', `${rel}.docx`));
  assert(pdfSt.size > 50000, `Arabic book PDF too small: ${rel}.pdf`);
  assert(docxSt.size > 50000, `Arabic book DOCX too small: ${rel}.docx`);
}
for (const [route, needle] of [
  ['_site/ar/qudrat/index.html', 'Qudrat_7_GAT_AR_ClipSAT.pdf'],
  ['_site/ar/tahsili/index.html', 'Tahsili_Math_Part4_AR_ClipSAT.pdf'],
  ['_site/qudrat/index.html', 'Qudrat_7_GAT_AR_ClipSAT.pdf'],
  ['_site/tahsili/index.html', 'Tahsili_Math_Part4_AR_ClipSAT.pdf'],
]) {
  const fp = path.join(ROOT, route);
  if (fs.existsSync(fp)) {
    const html = fs.readFileSync(fp, 'utf8');
    assert(html.includes(needle), `${route} missing ${needle}`);
    assert(Buffer.byteLength(html) < 95000, `${route} exceeds 95 KB budget`);
  }
}
const legalSrc = fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '12-legal-modal.js'), 'utf8');
assert(/curLang\s*=\s*\(?\s*(?:hasAr\s*&&\s*)?pageIsAr\s*\)?\s*\?\s*'ar'\s*:\s*'en'/.test(legalSrc), '12-legal-modal.js must default curLang to ar on RTL/ar pages');
for (const idxRel of [
  ...[1, 2, 3, 4, 5, 6, 7].map((n) => `qudrat/bank-packs/cbt/q${n}-index.json`),
  ...[1, 2, 3, 4].map((n) => `tahsili/bank-packs/cbt/p${n}-index.json`),
]) {
  const idxObj = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'downloads', idxRel), 'utf8'));
  const packTrack = idxRel.split('/')[0];
  assert(typeof idxObj.pdf_ar === 'string' && idxObj.pdf_ar.endsWith('_AR_ClipSAT.pdf'), `${idxRel} missing pdf_ar`);
  assert(typeof idxObj.docx_ar === 'string' && idxObj.docx_ar.endsWith('_AR_ClipSAT.docx'), `${idxRel} missing docx_ar`);
  assert(fs.existsSync(path.join(ROOT, 'public', 'downloads', packTrack, 'bank-packs', idxObj.pdf_ar)), `${idxObj.pdf_ar} missing on disk`);
  assert(fs.existsSync(path.join(ROOT, 'public', 'downloads', packTrack, 'bank-packs', idxObj.docx_ar)), `${idxObj.docx_ar} missing on disk`);
}
const mockExamSrc = fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '17-mock-exam-mode.js'), 'utf8');
assert(mockExamSrc.includes('idxData.pdf_ar') && mockExamSrc.includes('idxData.docx_ar'), '17-mock-exam-mode.js must wire pdf_ar and docx_ar in CBT control bar');
ok('All 11 Arabic PDF+DOCX editions verified (>50 KB) and wired in templates + CBT indexes');

console.log(`\n✅ All ${passed} complete 12-book Qudrat/Tahsili/SAT integration checks passed.`);
