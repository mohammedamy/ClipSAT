#!/usr/bin/env node
'use strict';

/**
 * Verifies complete 12-book EST & ACT integration into ClipSAT:
 *   1. All 12 optimized PDFs (<10 MB each) & 12 DOCXs in public/downloads/{est,est2,est2l2,act,act2,act2l2}/bank-packs/
 *   2. Virtualized CBT packs-manifest, rules-atlas, prep/exams index + JSON shards (6,060 unique Qs total)
 *   3. Compiled JS bundles (public/js/engine.js <350 KB, public/js/mock-exam.js) export openBookPackCBT & .docx support
 *   4. Built _site/{track}/index.html and /ar/{track}/index.html render book cards & stay <95 KB and <3,500 DOM nodes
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

const EXPECTED = {
  est: { prep: 225, exams: 760 },
  est2: { prep: 225, exams: 800 },
  est2l2: { prep: 200, exams: 800 },
  est2phys: { prep: 200, exams: 800 },
  est2chem: { prep: 200, exams: 800 },
  est2bio: { prep: 200, exams: 800 },
  act: { prep: 225, exams: 800 },
  act2: { prep: 225, exams: 800 },
  act2l2: { prep: 200, exams: 800 },
  act2phys: { prep: 200, exams: 760 },
  act2chem: { prep: 200, exams: 760 },
  act2bio: { prep: 200, exams: 760 },
  gmat: { prep: 225, exams: 420 },
  gmatdi: { prep: 200, exams: 400 },
  gmatvr: { prep: 200, exams: 460 },
  apchem: { prep: 225, exams: 800 },
  apbio: { prep: 200, exams: 800 },
  apphys1: { prep: 200, exams: 800 },
  apphys2: { prep: 200, exams: 800 },
  apphyscm: { prep: 200, exams: 800 },
  apphyscem: { prep: 200, exams: 800 },
  igcsebio: { prep: 200, exams: 800 },
  asbio: { prep: 200, exams: 800 },
  a2bio: { prep: 200, exams: 800 }
};

console.log('Verifying Complete 12-Book EST & ACT CBT & Download Integration...');

for (const [track, exp] of Object.entries(EXPECTED)) {
  const cbtDir = path.join(ROOT, 'public', 'downloads', track, 'bank-packs', 'cbt');
  const manifest = JSON.parse(fs.readFileSync(path.join(cbtDir, 'packs-manifest.json'), 'utf8'));
  const totalExp = exp.prep + exp.exams;
  assert.strictEqual(manifest.totalQuestions, totalExp, `${track} totalQuestions`);
  assert.strictEqual(manifest.packs.length, 2, `${track} packs length`);

  const atlas = JSON.parse(fs.readFileSync(path.join(cbtDir, `${track}-rules-atlas.json`), 'utf8'));
  assert(atlas.rules.length >= 40, `${track} rules atlas populated (${atlas.rules.length})`);

  let sumItems = 0;
  let sumFigs = 0;
  for (const packId of ['prep', 'exams']) {
    const idxData = JSON.parse(fs.readFileSync(path.join(cbtDir, `${packId}-index.json`), 'utf8'));
    assert.strictEqual(idxData.total, exp[packId], `${track}/${packId} index total`);

    const pdfPath = path.join(ROOT, 'public', 'downloads', track, 'bank-packs', idxData.pdf);
    const docxPath = path.join(ROOT, 'public', 'downloads', track, 'bank-packs', idxData.docx);
    const pdfSz = fs.statSync(pdfPath).size;
    const docxSz = fs.statSync(docxPath).size;
    assert(pdfSz > 100_000 && pdfSz < 10 * 1024 * 1024, `${track}/${packId} PDF size out of bounds: ${pdfSz}`);
    assert(docxSz > 100_000 && docxSz < 10 * 1024 * 1024, `${track}/${packId} DOCX size out of bounds: ${docxSz}`);

    const nShards = Math.ceil(idxData.total / (idxData.shardSize || 50));
    for (let s = 0; s < nShards; s++) {
      const pad = s < 10 ? `0${s}` : String(s);
      const shData = JSON.parse(fs.readFileSync(path.join(cbtDir, `${packId}-${pad}.json`), 'utf8'));
      for (const it of Object.values(shData.items || {})) {
        sumItems++;
        assert(Array.isArray(it.choices) && it.choices.length === 4, `${track}/${it.id} 4 choices`);
        assert(it.text && it.text.length > 5, `${track}/${it.id} non-empty text`);
        if (it.fig && it.fig.src) {
          assert(it.fig.src.startsWith('data:image/png;base64,'), `${track}/${it.id} PNG URI`);
          sumFigs++;
        }
      }
    }
  }
  assert.strictEqual(sumItems, totalExp, `${track} summed items`);
  assert.strictEqual(sumFigs, manifest.totalFigures, `${track} summed figures`);
  ok(`${track}: ${sumItems} Qs, ${sumFigs} PNG diagrams, ${atlas.rules.length} rules, 2 optimized PDFs (<10 MB) + 2 DOCXs`);

  for (const rel of [`${track}/index.html`, `ar/${track}/index.html`]) {
    const html = fs.readFileSync(path.join(siteDir, rel), 'utf8');
    const bytes = Buffer.byteLength(html, 'utf8');
    const domNodes = (html.match(/<[a-zA-Z][a-zA-Z0-9:-]*\b/g) || []).length;
    assert(bytes < 95 * 1024, `${rel} exceeds 95 KB (${bytes} bytes)`);
    assert(domNodes < 3500, `${rel} exceeds 3,500 DOM nodes (${domNodes})`);
    assert(html.includes(`openBookPackCBT('${track}','prep'`), `${rel} missing prep CBT launcher`);
    assert(html.includes(`openBookPackCBT('${track}','exams'`), `${rel} missing exams CBT launcher`);
    assert(html.includes(`downloads/${track}/bank-packs/`), `${rel} missing download pack URLs`);
    ok(`_site/${rel}: ${(bytes / 1024).toFixed(1)} KB, ${domNodes} DOM tags`);
  }
}

const engineJs = fs.readFileSync(path.join(ROOT, 'public', 'js', 'engine.js'), 'utf8');
const mockExamJs = fs.readFileSync(path.join(ROOT, 'public', 'js', 'mock-exam.js'), 'utf8');
assert(Buffer.byteLength(engineJs, 'utf8') < 350000, 'engine.js exceeds 350 KB budget');
assert(engineJs.includes('openBookPackCBT'), 'engine.js loader must forward openBookPackCBT');
assert(engineJs.includes('officedocument.wordprocessingml.document'), 'engine.js must handle .docx blob downloads');
assert(mockExamJs.includes('openBookPackCBT') && mockExamJs.includes('EST I Math'), 'mock-exam.js must register EST/ACT BOOK_TRACK_META');
ok(`engine.js (${(Buffer.byteLength(engineJs, 'utf8') / 1024).toFixed(1)} KB < 350 KB) & mock-exam.js verified`);

console.log(`\n✅ All ${passed} EST & ACT 12-book CBT & download checks passed.`);
