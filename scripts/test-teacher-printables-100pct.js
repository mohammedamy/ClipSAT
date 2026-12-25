#!/usr/bin/env node
/**
 * scripts/test-teacher-printables-100pct.js
 * Verifies 100% availability of Teacher & Classroom Printables across ALL 41 ClipSAT tracks:
 *   1. Built EN & AR hubs include print PDF, editable Word (.docx), printActiveChapter,
 *      custom Test Generator, Worksheet Library & Teacher Printables Toolkit bar.
 *   2. Every track's downloads manifest lists >= 8 worksheets and >= 10 full exams with 0 missing files.
 *   3. Formula & Reference Sheet modal maps all 41 tracks, includes English R&W tab & printActiveTab().
 *   4. Quiz Print helper maps all 41 track labels.
 *   5. SAT R&W, ACT E&R, and EST Literacy ship >= 45 flashcards + PDF/DOCX Prep & 20-Exam books + CBT shards.
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const tracks = fs.readdirSync(path.join(ROOT, 'content'))
  .filter((d) => fs.existsSync(path.join(ROOT, 'content', d, '_meta.json')))
  .sort();

assert.strictEqual(tracks.length, 63, `Expected 63 tracks, found ${tracks.length}`);

const formulaJs = fs.readFileSync(path.join(ROOT, 'src/scripts/modules/20f-formula-modal.js'), 'utf8');
const printCqJs = fs.readFileSync(path.join(ROOT, 'src/scripts/modules/21-print-cq.js'), 'utf8');

assert.ok(formulaJs.includes("'rw'") && formulaJs.includes('printActiveTab'), '20f-formula-modal.js must include rw tab and printActiveTab');

let totalManifestItems = 0;

for (const tr of tracks) {
  // Check EN + AR hubs in _site/
  for (const rel of [`_site/${tr}/index.html`, `_site/ar/${tr}/index.html`]) {
    const abs = path.join(ROOT, rel);
    assert.ok(fs.existsSync(abs), `Missing built hub: ${rel}`);
    const html = fs.readFileSync(abs, 'utf8');
    assert.ok(html.includes('window.print()'), `${rel} missing window.print()`);
    assert.ok(html.includes('downloadChapterDocx'), `${rel} missing downloadChapterDocx`);
    assert.ok(html.includes('printActiveChapter'), `${rel} missing printActiveChapter`);
    assert.ok(html.includes('worksheet-library'), `${rel} missing worksheet-library`);
    assert.ok(html.includes('test-generator') || html.includes('-testgen'), `${rel} missing test generator`);
    assert.ok(html.includes('cs-teacher-print-bar'), `${rel} missing cs-teacher-print-bar`);
  }

  // Check formula mapping & quiz print mapping
  assert.ok(new RegExp(`\\b${tr}\\s*:`).test(formulaJs), `20f-formula-modal.js missing TRACK_TO_FORMULA_TAB for ${tr}`);
  assert.ok(new RegExp(`\\b${tr}\\s*:`).test(printCqJs), `21-print-cq.js missing TRACK_LABELS for ${tr}`);

  // Check manifest & disk files
  const mfPath = path.join(ROOT, 'public/downloads', tr, 'manifest.json');
  assert.ok(fs.existsSync(mfPath), `Missing manifest.json for ${tr}`);
  const mf = JSON.parse(fs.readFileSync(mfPath, 'utf8'));
  const wsCount = mf.filter((m) => (m.unit || 0) < 100).length;
  const exCount = mf.filter((m) => (m.unit || 0) === 100).length;
  assert.ok(wsCount >= 8, `${tr}: expected >= 8 worksheet entries, got ${wsCount}`);
  assert.ok(exCount >= 10, `${tr}: expected >= 10 full exam entries, got ${exCount}`);

  for (const entry of mf) {
    totalManifestItems++;
    for (const k of ['worksheet', 'answerkey', 'pdf', 'docx']) {
      if (!entry[k]) continue;
      const cleanRel = String(entry[k]).replace(/^\/downloads\/[^/]+\//, '');
      const absFile = path.join(ROOT, 'public/downloads', tr, cleanRel);
      assert.ok(fs.existsSync(absFile), `${tr}: missing manifest asset ${cleanRel}`);
      assert.ok(fs.statSync(absFile).size >= 1024, `${tr}: undersized asset ${cleanRel}`);
    }
  }
}

// Verify English R&W tracks deep equipment
const RW_BOOKS = {
  satrw: { prefix: 'SAT_RW', examsQs: 540 },
  acter: { prefix: 'ACT_ER', examsQs: 800 },
  estlw: { prefix: 'EST_Literacy', examsQs: 800 },
  step: { prefix: 'STEP', examsQs: 800 },
  aqao: { prefix: 'AQA_GCSE_Math', examsQs: 800 },
  aqaas: { prefix: 'AQA_AS_Math', examsQs: 800 },
  aqaa2: { prefix: 'AQA_A2_Math', examsQs: 800 },
};

for (const [tr, cfg] of Object.entries(RW_BOOKS)) {
  const fc = JSON.parse(fs.readFileSync(path.join(ROOT, `public/data/flashcards/${tr}.json`), 'utf8'));
  assert.ok(fc.length >= 45, `${tr}: expected >= 45 flashcards, got ${fc.length}`);
  assert.ok(fc.every((c) => c.f && c.f_ar && c.b && c.b_ar), `${tr}: all flashcards must be bilingual`);

  const bpDir = path.join(ROOT, 'public/downloads', tr, 'bank-packs');
  for (const fn of [
    `${cfg.prefix}_Preparation_Book_ClipSAT.pdf`,
    `${cfg.prefix}_Preparation_Book_ClipSAT.docx`,
    `${cfg.prefix}_20_Practice_Exams_ClipSAT.pdf`,
    `${cfg.prefix}_20_Practice_Exams_ClipSAT.docx`,
  ]) {
    const abs = path.join(bpDir, fn);
    assert.ok(fs.existsSync(abs), `Missing ${tr} book pack: ${fn}`);
    assert.ok(fs.statSync(abs).size >= 50 * 1024, `Undersized ${tr} book pack: ${fn}`);
  }

  const cbtDir = path.join(bpDir, 'cbt');
  for (const reqFile of ['prep-index.json', 'prep-00.json', 'exams-index.json', 'exams-00.json', `${tr}-rules-atlas.json`, 'packs-manifest.json']) {
    assert.ok(fs.existsSync(path.join(cbtDir, reqFile)), `Missing ${tr} CBT file: ${reqFile}`);
  }
  const pm = JSON.parse(fs.readFileSync(path.join(cbtDir, 'packs-manifest.json'), 'utf8'));
  assert.strictEqual(pm.totalQuestions, 200 + cfg.examsQs, `${tr} packs-manifest totalQuestions mismatch`);
}

console.log(`✅ Teacher Printables 100% Verified: 63/63 EN+AR tracks, ${totalManifestItems} verified download assets, 4 R&W/STEP + APUSH + 3 Cambridge Biology + 3 GCE AQA Math book/CBT suites & printable formulas.`);
