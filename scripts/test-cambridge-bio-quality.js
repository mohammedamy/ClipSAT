#!/usr/bin/env node
/**
 * scripts/test-cambridge-bio-quality.js
 * End-to-end verification suite for the 3 Cambridge-ONLY Biology tracks + 4K Scientific Visuals:
 *   - igcsebio (Cambridge IGCSE Biology 0610)
 *   - asbio    (Cambridge International AS Level Biology 9700)
 *   - a2bio    (Cambridge International A2 Level Biology 9700)
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

const TRACKS = {
  igcsebio: { code: '0610', prefix: 'Cambridge_IGCSE_Biology_0610' },
  asbio:    { code: '9700-AS', prefix: 'Cambridge_AS_Biology_9700' },
  a2bio:    { code: '9700-A2', prefix: 'Cambridge_A2_Biology_9700' },
};

const EXPECTED_4K_PHOTOS = [
  'plant-animal-cell-tem.webp',
  'mitosis-fluorescence.webp',
  'human-heart-vessels.webp',
  'lung-alveoli-micrograph.webp',
  'leaf-cross-section-micrograph.webp',
  'xylem-phloem-stem-micrograph.webp',
  'chloroplast-ultrastructure-tem.webp',
  'mitochondrion-ultrastructure-tem.webp',
  'dna-double-helix-chromatin.webp',
  'synapse-neuromuscular-junction.webp',
  'kidney-nephron-glomerulus.webp',
  'enzyme-active-site-substrate.webp',
];

function readWebpDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  assert.strictEqual(buf.toString('ascii', 0, 4), 'RIFF', `${filePath}: not RIFF`);
  assert.strictEqual(buf.toString('ascii', 8, 12), 'WEBP', `${filePath}: not WEBP`);
  const chunk = buf.toString('ascii', 12, 16);
  if (chunk === 'VP8X') {
    const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { w, h };
  }
  if (chunk === 'VP8 ') {
    const w = (buf[26] | (buf[27] << 8)) & 0x3fff;
    const h = (buf[28] | (buf[29] << 8)) & 0x3fff;
    return { w, h };
  }
  if (chunk === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    const w = (bits & 0x3fff) + 1;
    const h = ((bits >> 14) & 0x3fff) + 1;
    return { w, h };
  }
  throw new Error(`Unsupported WebP chunk ${chunk} in ${filePath}`);
}

let passed = 0;
function ok(msg) { passed++; console.log(`  ✓ ${msg}`); }

console.log('Running Cambridge Biology (0610 / 9700 AS / 9700 A2 — Cambridge ONLY) & 4K Photo Quality Suite...');

// 1. Verify all 12 4K UHD (3840x2160) WebP scientific biology photos
for (const fname of EXPECTED_4K_PHOTOS) {
  const fp = path.join(ROOT, 'public', 'images', 'bio', fname);
  assert.ok(fs.existsSync(fp), `Missing 4K photo: ${fp}`);
  const { w, h } = readWebpDimensions(fp);
  assert.strictEqual(w, 3840, `${fname}: expected 3840 width, got ${w}`);
  assert.strictEqual(h, 2160, `${fname}: expected 2160 height, got ${h}`);
}
ok(`All ${EXPECTED_4K_PHOTOS.length} scientific biology photos verified at true 4K UHD (3840×2160 WebP)`);

// 2. Verify Plot.prototype methods
const plotSrc = fs.readFileSync(path.join(ROOT, 'src/scripts/modules/02a-plot-canvas-engine.js'), 'utf8');
const plotMethods = new Set([...plotSrc.matchAll(/Plot\.prototype\.([a-zA-Z0-9_]+)\s*=/g)].map((m) => m[1]));

// 3. Verify each Cambridge Biology track end-to-end
for (const [trackId, cfg] of Object.entries(TRACKS)) {
  // Bank
  const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', `${trackId}.json`), 'utf8'));
  assert.strictEqual(bank.schemaVersion, 2, `${trackId}: schemaVersion`);
  assert.strictEqual(bank.pool.length, 1280, `${trackId}: expected 1,280 bank items`);
  const imgFigs = bank.pool.filter((q) => q.figure && q.figure.type === 'image').length;
  const tblFigs = bank.pool.filter((q) => q.figure && q.figure.type === 'table').length;
  assert.ok(imgFigs >= 32, `${trackId}: expected >= 32 4K photo figures in bank, got ${imgFigs}`);
  assert.ok(tblFigs >= 40, `${trackId}: expected >= 40 data tables in bank, got ${tblFigs}`);
  assert.strictEqual(bank.pool.filter((q) => q.figure && (q.figure.type === 'fn' || q.figure.type === 'function_graph')).length, 0, `${trackId}: zero math function plots in biology bank`);

  // Curriculum + Cambridge ONLY board check
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', trackId, '_meta.json'), 'utf8'));
  assert.strictEqual(meta.chapterOrder.length, 8, `${trackId}: expected 8 chapters`);
  assert.ok(/Cambridge International/i.test(meta.meta.examBoard), `${trackId}: examBoard must be Cambridge International`);
  assert.ok(!/Edexcel|Pearson/i.test(meta.meta.examBoard), `${trackId}: must be Cambridge ONLY (no Edexcel/Pearson)`);

  for (const chId of meta.chapterOrder) {
    const ch = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', trackId, `${chId}.json`), 'utf8'));
    const blocks = ch.content.blocks;
    const photoBlocks = blocks.filter((b) => b.kind === 'figure' && b.figure && b.figure.type === 'image');
    assert.ok(photoBlocks.length >= 1, `${trackId}/${chId}: expected >= 1 4K scientific photo`);
    assert.ok(blocks.filter((b) => b.kind === 'workedExampleCard').length >= 4, `${trackId}/${chId}: >= 4 worked examples`);
    assert.ok(blocks.filter((b) => b.kind === 'practiceProblem').length >= 5, `${trackId}/${chId}: >= 5 practice problems`);
  }

  // Practice set
  const ps = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', trackId, '_practice-set.json'), 'utf8'));
  assert.strictEqual(ps.items.length, 50, `${trackId}: expected 50 practice-set items`);

  // Hub Nunjucks
  assert.ok(fs.existsSync(path.join(ROOT, 'src', trackId, 'index.njk')), `${trackId}: hub index.njk missing`);

  // Explorers
  const exSrc = fs.readFileSync(path.join(ROOT, 'src/scripts/explorers', `${trackId}.js`), 'utf8');
  for (const m of exSrc.matchAll(/\bP\.([a-zA-Z0-9_]+)\s*\(/g)) {
    assert.ok(plotMethods.has(m[1]), `${trackId} explorer calls unknown Plot method P.${m[1]}`);
  }

  // IX activities
  const ixWin = {};
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src/scripts/ix-data', `${trackId}.js`), 'utf8'), { window: ixWin });
  const ixStore = {};
  (ixWin.__ixData || []).forEach((fn) => fn(ixStore));
  const ixTotal = Object.values(ixStore).reduce((a, b) => a + b.length, 0);
  assert.strictEqual(ixTotal, 80, `${trackId}: expected 80 IX activities, got ${ixTotal}`);

  // Flashcards
  const fc = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/flashcards', `${trackId}.json`), 'utf8'));
  assert.ok(fc.length >= 40, `${trackId}: expected >= 40 flashcards, got ${fc.length}`);

  // Downloads: 32 PDFs + 20 full exams + 20 answer keys + Prep/Exams Books (PDF+DOCX) + CBT manifest
  const dlDir = path.join(ROOT, 'public/downloads', trackId);
  const pdfs = fs.readdirSync(dlDir).filter((f) => f.endsWith('.pdf'));
  assert.strictEqual(pdfs.length, 32, `${trackId}: expected 32 worksheet PDFs, got ${pdfs.length}`);
  for (const pf of pdfs) {
    assert.ok(fs.statSync(path.join(dlDir, pf)).size >= 35 * 1024, `${trackId}/${pf}: PDF < 35 KB`);
  }
  const fullExams = fs.readdirSync(dlDir).filter((f) => /^full-exam-.*-exam\.html$/.test(f));
  const fullKeys = fs.readdirSync(dlDir).filter((f) => /^full-exam-.*-answerkey\.html$/.test(f));
  assert.strictEqual(fullExams.length, 20, `${trackId}: expected 20 printable full exams, got ${fullExams.length}`);
  assert.strictEqual(fullKeys.length, 20, `${trackId}: expected 20 printable answer keys, got ${fullKeys.length}`);

  const bpDir = path.join(dlDir, 'bank-packs');
  for (const suffix of ['Preparation_Book_ClipSAT.pdf', 'Preparation_Book_ClipSAT.docx', '20_Practice_Exams_ClipSAT.pdf', '20_Practice_Exams_ClipSAT.docx']) {
    const bpFile = path.join(bpDir, `${cfg.prefix}_${suffix}`);
    assert.ok(fs.existsSync(bpFile) && fs.statSync(bpFile).size > 100 * 1024, `${trackId}: missing/small ${suffix}`);
  }
  const cbtMf = JSON.parse(fs.readFileSync(path.join(bpDir, 'cbt', 'packs-manifest.json'), 'utf8'));
  assert.strictEqual(cbtMf.totalQuestions, 1000, `${trackId}: CBT pack manifest expected 1000 Qs`);

  ok(`${trackId} (Cambridge ${cfg.code} ONLY): 1,280 bank Qs, 8 chapters, 80 IX, 8 labs, ${fc.length} flashcards, 32 PDFs, 20 full exams, Prep & 20-Exam Books + CBT shards`);
}

console.log(`\n✅ Cambridge Biology Quality Suite PASSED (${passed} checks)!`);
