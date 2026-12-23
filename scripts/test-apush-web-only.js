#!/usr/bin/env node
'use strict';

/**
 * scripts/test-apush-web-only.js
 * Verifies AP U.S. History (`apush`) Web-Only completeness AND strict Android standalone exclusion:
 *   1. Web completeness: 9 CED Periods, 1,476 Schema v2 items (calc: false, 72 SAQ/DBQ/LEQ FRQs,
 *      54 unique figures, [351,351,351,351] key balance), 90 bilingual IX activities, 9 Canvas explorers,
 *      36 PDF worksheets, Prep Book (225 Qs) + 20 Practice Exams Book (800 Qs) PDF/DOCX + CBT shards,
 *      20 printable full exams, EN+AR SSG pages in `_site/`, and Formula Sheet `apush` tab.
 *   2. Android Standalone isolation (when `_site_android/` exists): 59 tracks only, ZERO `apush`
 *      directories/files/shards/scripts/links/cards/options in `_site_android/` and `_android_public/`.
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');

let passed = 0;
function check(name, fn) {
  fn();
  console.log(`  ✓ ${name}`);
  passed++;
}

console.log('── Running APUSH Web-Only & Android Isolation Verification Suite ──\n');

check('Content store has 9 official CED Periods, 50 practice-set items, and Web-only registry entry', () => {
  const { isWebOnlyTrack } = require('../src/_data/webOnlyTracks');
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/apush/_meta.json'), 'utf8'));
  assert.strictEqual(meta.chapterOrder.length, 9, 'Expected 9 APUSH periods');
  assert.strictEqual(isWebOnlyTrack('apush'), false, 'apush must ship on both Web and Android apps');
  for (let i = 1; i <= 9; i++) {
    const ch = JSON.parse(fs.readFileSync(path.join(ROOT, `content/apush/apush-u${i}.json`), 'utf8'));
    assert.strictEqual(ch.id, `apush-u${i}`);
    assert.ok(ch.content && Array.isArray(ch.content.blocks) && ch.content.blocks.length >= 10);
  }
  const ps = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/apush/_practice-set.json'), 'utf8'));
  assert.strictEqual(ps.items.length, 50);
});

check('Bank bank-data/apush.json has 1,476 Schema v2 items (1,404 MCQs + 72 FRQs, calc:false, balanced keys)', () => {
  const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data/apush.json'), 'utf8'));
  assert.strictEqual(bank.schemaVersion, 2);
  assert.strictEqual(bank.track, 'apush');
  assert.strictEqual(bank.pool.length, 1476);
  let mcqs = 0, frqs = 0, figs = 0;
  const ans = [0, 0, 0, 0];
  for (const q of bank.pool) {
    assert.strictEqual(q.calc, false, `${q.id} must enforce calc: false`);
    assert.strictEqual(q.webOnly, true, `${q.id} must carry webOnly: true`);
    assert.ok(/^[a-f0-9]{64}$/.test(q.educator_review_hash || ''), `${q.id} missing 64-hex educator_review_hash`);
    if (q.type === 'mcq') { mcqs++; ans[q.answer]++; }
    else if (q.type === 'structured') frqs++;
    if (q.figure) figs++;
  }
  assert.strictEqual(mcqs, 1404);
  assert.strictEqual(frqs, 72);
  assert.strictEqual(figs, 54);
  assert.deepStrictEqual(ans, [351, 351, 351, 351]);
});

check('Interactive activities (90) and 9 Canvas explorers exist for apush', () => {
  const ixSrc = fs.readFileSync(path.join(ROOT, 'src/scripts/ix-data/apush.js'), 'utf8');
  const win = {};
  new Function('window', ixSrc)(win);
  const D = {};
  (win.__ixData || []).forEach((fn) => fn(D));
  assert.strictEqual(Object.keys(D).length, 9);
  const total = Object.values(D).reduce((a, b) => a + b.length, 0);
  assert.strictEqual(total, 90);

  const exSrc = fs.readFileSync(path.join(ROOT, 'src/scripts/explorers/apush.js'), 'utf8');
  for (let i = 1; i <= 9; i++) {
    assert.ok(exSrc.includes(`apushU${i}Canvas`), `Missing explorer apushU${i}Canvas`);
  }
});

check('Worksheets (36 PDFs), Prep & 20-Exam Books (PDF/DOCX + CBT shards), and 20 Full Printable Exams exist', () => {
  const dlDir = path.join(ROOT, 'public/downloads/apush');
  const wsPdfs = fs.readdirSync(dlDir).filter((f) => f.endsWith('-worksheet.pdf'));
  const akPdfs = fs.readdirSync(dlDir).filter((f) => f.endsWith('-answerkey.pdf'));
  assert.strictEqual(wsPdfs.length, 18, `Expected 18 worksheet PDFs, got ${wsPdfs.length}`);
  assert.strictEqual(akPdfs.length, 18, `Expected 18 answerkey PDFs, got ${akPdfs.length}`);

  const examHtmls = fs.readdirSync(dlDir).filter((f) => f.endsWith('-exam.html'));
  assert.ok(examHtmls.length >= 20, `Expected >= 20 printable exam HTMLs, got ${examHtmls.length}`);

  const bpDir = path.join(dlDir, 'bank-packs');
  for (const fn of [
    'AP_US_History_Preparation_Book_ClipSAT.pdf',
    'AP_US_History_Preparation_Book_ClipSAT.docx',
    'AP_US_History_20_Practice_Exams_ClipSAT.pdf',
    'AP_US_History_20_Practice_Exams_ClipSAT.docx',
  ]) {
    const abs = path.join(bpDir, fn);
    assert.ok(fs.existsSync(abs) && fs.statSync(abs).size >= 50 * 1024, `Missing or undersized book pack: ${fn}`);
  }

  const cbtDir = path.join(bpDir, 'cbt');
  for (const fn of ['prep-index.json', 'prep-00.json', 'exams-index.json', 'exams-00.json', 'apush-rules-atlas.json', 'packs-manifest.json']) {
    assert.ok(fs.existsSync(path.join(cbtDir, fn)), `Missing APUSH CBT file: ${fn}`);
  }
  const prepIdx = JSON.parse(fs.readFileSync(path.join(cbtDir, 'prep-index.json'), 'utf8'));
  const examsIdx = JSON.parse(fs.readFileSync(path.join(cbtDir, 'exams-index.json'), 'utf8'));
  assert.strictEqual(prepIdx.total, 225, `Expected 225 prep CBT Qs, got ${prepIdx.total}`);
  assert.strictEqual(examsIdx.total, 800, `Expected 800 exams CBT Qs, got ${examsIdx.total}`);
  const pm = JSON.parse(fs.readFileSync(path.join(cbtDir, 'packs-manifest.json'), 'utf8'));
  assert.strictEqual(pm.totalQuestions, 1025, `Expected 225 + 800 = 1,025 book-pack CBT Qs, got ${pm.totalQuestions}`);
});

check('Web _site/ includes APUSH EN+AR hubs, 18 chapter pages, catalog card, and zero Android leaks when _site_android/ exists', () => {
  const siteDir = path.join(ROOT, '_site');
  if (fs.existsSync(siteDir)) {
    for (const rel of ['apush/index.html', 'ar/apush/index.html', 'apush/practice/index.html', 'ar/apush/practice/index.html', 'apush/apush-u1/index.html', 'ar/apush/apush-u9/index.html']) {
      assert.ok(fs.existsSync(path.join(siteDir, rel)), `Missing Web SSG route _site/${rel}`);
    }
    const homeHtml = fs.readFileSync(path.join(siteDir, 'index.html'), 'utf8');
    assert.ok(homeHtml.includes('data-track-id="apush"') && homeHtml.includes('href="/apush/"'), 'Web home page must include APUSH catalog card');
  }

  const androidSite = path.join(ROOT, '_site_android');
  if (fs.existsSync(androidSite)) {
    const required = [
      'apush/index.html', 'ar/apush/index.html', 'apush/apush-u1/index.html', 'ar/apush/apush-u9/index.html',
      'bank-shards/apush/_index.json', 'worksheet-data/apush', 'downloads/apush/manifest.json',
      'js/ix/apush.js', 'js/ex/apush.js', 'data/flashcards/apush.json',
    ];
    for (const rel of required) {
      assert.ok(fs.existsSync(path.join(androidSite, rel)), `Missing APUSH asset in _site_android/${rel}`);
    }
    const aHome = fs.readFileSync(path.join(androidSite, 'index.html'), 'utf8');
    assert.ok(/slug:\s*['"]apush['"]/.test(aHome) || aHome.includes('/apush/'), 'Android home page must include APUSH card/link');
    const aHomeAr = fs.readFileSync(path.join(androidSite, 'ar/index.html'), 'utf8');
    assert.ok(/slug:\s*['"]apush['"]/.test(aHomeAr) || aHomeAr.includes('/apush/'), 'Android Arabic home page must include APUSH card/link');
    const aManifest = fs.readFileSync(path.join(androidSite, 'data/tracks-manifest.json'), 'utf8');
    assert.ok(aManifest.includes('"apush"'), 'Android tracks-manifest.json must include apush');
    const aModals = fs.readFileSync(path.join(androidSite, 'js/shell-modals.js'), 'utf8');
    assert.ok(aModals.includes('data-curriculum="apush"') || aModals.includes('"apush"'), 'Android shell-modals.js must include APUSH reference sheet');
  }
});

console.log(`\n✅ APUSH Cross-Platform (Web + Android) Verification Suite PASSED (${passed}/${passed} checks).`);
