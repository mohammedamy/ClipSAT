#!/usr/bin/env node
/**
 * scripts/test-satrw-bank-cbt-and-pdfs.js
 * Verifies the complete Digital SAT Reading & Writing Question Bank conversion
 * (ALL EASY 701 + ALL MEDIUM 676 + ALL HARD 653 = 2,030 MCQs):
 *   1. All 3 Web CBT index JSONs + 2x Retina PNG shards exist and are valid.
 *   2. All 3 Compact Offline Android CBT index JSONs + lite shards exist and are valid.
 *   3. 100% resolved MCQ keys (A-D), 4 official R&W domains, strictly calc: false.
 *   4. All 6 ClipSAT-branded vector PDFs exist, carry ClipSAT branding, and practice PDFs
 *      contain zero answer/rationale spoilers.
 *   5. CBT simulator exposes openSatrwBankCBT, PAPERS.satrw has 7 entries (all calc:false),
 *      loader forwards openSatrwBankCBT, and built Web + Android pages expose the packs.
 */

'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const PACK_DIR = path.join(ROOT, 'public', 'downloads', 'satrw', 'bank-packs');
const CBT_DIR = path.join(PACK_DIR, 'cbt');
const LITE_DIR = path.join(PACK_DIR, 'cbt-lite');

const VALID_DOMAINS = [
  'Information and Ideas',
  'Craft and Structure',
  'Expression of Ideas',
  'Standard English Conventions',
];

const EXPECTED_TIERS = [
  { tier: 'easy', total: 701 },
  { tier: 'medium', total: 676 },
  { tier: 'hard', total: 653 },
];

let passed = 0;
let failed = 0;

function check(label, fn) {
  try {
    fn();
    console.log(`  ✓ ${label}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ ${label}`);
    console.error(`    ${err.stack || err.message}`);
    failed++;
  }
}

console.log('\n── Running SAT R&W Bank (Easy/Medium/Hard) CBT & ClipSAT PDFs Verification ──');

check('All 3 Web CBT tier index JSONs & 2x PNG shards exist with exact counts (2,030 total MCQs)', () => {
  let grandTotal = 0;
  for (const cfg of EXPECTED_TIERS) {
    const idxPath = path.join(CBT_DIR, `${cfg.tier}-index.json`);
    assert.ok(fs.existsSync(idxPath), `Missing ${idxPath}`);
    const idxData = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
    assert.strictEqual(idxData.track, 'satrw');
    assert.strictEqual(idxData.calc, false, 'SAT R&W bank must enforce calc: false');
    assert.strictEqual(idxData.total, cfg.total, `${cfg.tier} total mismatch`);
    assert.strictEqual(idxData.mcqCount, cfg.total, `${cfg.tier} mcqCount mismatch`);
    assert.strictEqual(idxData.sprCount, 0, `${cfg.tier} sprCount must be 0`);
    assert.strictEqual(idxData.items.length, cfg.total, `${cfg.tier} items.length mismatch`);

    const numShards = Math.ceil(cfg.total / idxData.shardSize);
    const loadedShards = {};
    for (let s = 0; s < numShards; s++) {
      const pad = String(s).padStart(2, '0');
      const shPath = path.join(CBT_DIR, `${cfg.tier}-${pad}.json`);
      assert.ok(fs.existsSync(shPath), `Missing shard ${shPath}`);
      loadedShards[s] = JSON.parse(fs.readFileSync(shPath, 'utf8'));
    }

    for (let i = 0; i < idxData.items.length; i++) {
      const it = idxData.items[i];
      assert.strictEqual(it.idx, i, `${cfg.tier} idx sequence mismatch at ${i}`);
      assert.ok(VALID_DOMAINS.includes(it.domain), `Invalid domain on ${it.id}: ${it.domain}`);
      assert.strictEqual(it.type, 'mcq', `Non-MCQ item ${it.id}`);
      assert.ok(Number.isInteger(it.answer) && it.answer >= 0 && it.answer <= 3, `Bad MCQ answer on ${it.id}`);

      const sh = loadedShards[Math.floor(i / idxData.shardSize)];
      const asset = sh.items[String(i)];
      assert.ok(asset && asset.stem && asset.stem.src.startsWith('data:image/png;base64,'), `Missing stem PNG for ${it.id}`);
      assert.ok(asset.sol && asset.sol.src.startsWith('data:image/png;base64,'), `Missing sol PNG for ${it.id}`);
      assert.ok(Array.isArray(asset.choices) && asset.choices.length === 4, `Expected 4 choice PNGs for ${it.id}`);
      for (const ch of asset.choices) {
        assert.ok(ch && ch.src.startsWith('data:image/png;base64,') && ch.w > 0 && ch.h > 0, `Invalid choice PNG on ${it.id}`);
      }
    }
    grandTotal += idxData.total;
  }
  assert.strictEqual(grandTotal, 2030, 'Grand total across Easy+Medium+Hard must equal 2,030');
});

check('All 3 Compact Offline Android CBT tiers (cbt-lite) exist, valid, and compact (< 18 MiB)', () => {
  let totalLiteBytes = 0;
  for (const cfg of EXPECTED_TIERS) {
    const idxPath = path.join(LITE_DIR, `${cfg.tier}-index.json`);
    assert.ok(fs.existsSync(idxPath), `Missing lite index ${idxPath}`);
    totalLiteBytes += fs.statSync(idxPath).size;
    const idxData = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
    assert.strictEqual(idxData.total, cfg.total);
    const numShards = Math.ceil(cfg.total / idxData.shardSize);
    for (let s = 0; s < numShards; s++) {
      const shPath = path.join(LITE_DIR, `${cfg.tier}-${String(s).padStart(2, '0')}.json`);
      assert.ok(fs.existsSync(shPath), `Missing lite shard ${shPath}`);
      totalLiteBytes += fs.statSync(shPath).size;
      const sh = JSON.parse(fs.readFileSync(shPath, 'utf8'));
      for (const [k, asset] of Object.entries(sh.items)) {
        assert.ok((asset.stem && asset.stem.src) || (asset.stemHtml && asset.stemHtml.length > 10), `Missing stem in lite ${cfg.tier}#${k}`);
        assert.ok((Array.isArray(asset.choicesHtml) && asset.choicesHtml.length === 4) || (Array.isArray(asset.choices) && asset.choices.length === 4), `Missing 4 choices in lite ${cfg.tier}#${k}`);
        assert.ok((asset.sol && asset.sol.src) || (asset.ratHtml && asset.ratHtml.length > 10), `Missing rationale in lite ${cfg.tier}#${k}`);
      }
    }
  }
  console.log(`    (cbt-lite total uncompressed size: ${(totalLiteBytes / 1048576).toFixed(2)} MiB)`);
  assert.ok(totalLiteBytes < 18 * 1024 * 1024, `cbt-lite exceeded 18 MiB: ${(totalLiteBytes / 1048576).toFixed(2)} MiB`);
});

check('All 6 ClipSAT-branded vector PDFs exist, carry ClipSAT branding, and practice PDFs are spoiler-free', () => {
  for (const cfg of EXPECTED_TIERS) {
    const prac = path.join(PACK_DIR, `clipsat-satrw-all-${cfg.tier}-practice.pdf`);
    const ak = path.join(PACK_DIR, `clipsat-satrw-all-${cfg.tier}-answerkey.pdf`);
    for (const p of [prac, ak]) {
      assert.ok(fs.existsSync(p), `Missing PDF ${p}`);
      const sz = fs.statSync(p).size;
      assert.ok(sz > 2 * 1024 * 1024 && sz < 48 * 1024 * 1024, `PDF size out of bounds (${(sz / 1048576).toFixed(2)} MB): ${p}`);
    }
    const pracCheck = execFileSync('/usr/bin/python3', [
      '-c',
      `import fitz, sys
d = fitz.open(sys.argv[1])
p0 = d[0].get_text("text")
assert "ClipSAT" in p0 and "clipsat.org" in p0 and "No Calculator" in p0, "Missing ClipSAT R&W branding on page 1"
spoilers = sum(1 for pg in d if "Rationale" in pg.get_text("text") or "Correct Answer:" in pg.get_text("text"))
print(f"{len(d)}|{spoilers}")`,
      prac
    ], { encoding: 'utf8' }).trim();
    const [pages, spoilers] = pracCheck.split('|').map(Number);
    assert.ok(pages >= 50, `Practice PDF ${cfg.tier} unexpectedly short (${pages} pages)`);
    assert.strictEqual(spoilers, 0, `Practice PDF ${cfg.tier} leaked Rationale/Correct Answer on ${spoilers} page(s)`);
  }
});

check('CBT simulator & loader wire openSatrwBankCBT and 7 calc:false PAPERS.satrw entries', () => {
  const loaderSrc = fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '17b-mock-exam-loader.js'), 'utf8');
  assert.ok(loaderSrc.includes("_forward('openSatrwBankCBT')"), '17b-mock-exam-loader.js must forward openSatrwBankCBT');

  const cbtSrc = fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '17-mock-exam-mode.js'), 'utf8');
  const win = { window: null, document: { getElementById: () => null, querySelectorAll: () => [], body: { classList: { add() {}, remove() {}, contains: () => false } } }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } };
  win.window = win;
  vm.runInNewContext(cbtSrc, { window: win, document: win.document, localStorage: win.localStorage, console, Math, Object, Array, Number, String, Boolean, Set, Promise, JSON, parseInt, parseFloat, isNaN, setInterval, clearInterval });

  assert.strictEqual(typeof win.openSatrwBankCBT, 'function', 'window.openSatrwBankCBT must be defined');
  assert.strictEqual(win.CSMockExamConfig.PAPERS.satrw.length, 7, 'PAPERS.satrw must include 2 modules + 2 books + 3 bank tiers');
  assert.ok(win.CSMockExamConfig.PAPERS.satrw.every((p) => p.calc === false), 'Every PAPERS.satrw entry must enforce calc: false');
});

check('Built _site/satrw/index.html, _site/ar/satrw/index.html, and _site_android/satrw/index.html expose CBT & PDFs', () => {
  for (const [rootName, rel] of [
    ['_site', 'satrw/index.html'],
    ['_site', path.join('ar', 'satrw', 'index.html')],
    ['_site_android', 'satrw/index.html'],
    ['_site_android', path.join('ar', 'satrw', 'index.html')],
  ]) {
    const p = path.join(ROOT, rootName, rel);
    if (!fs.existsSync(p)) continue;
    const html = fs.readFileSync(p, 'utf8');
    for (const tier of ['easy', 'medium', 'hard']) {
      assert.ok(html.includes(`openSatrwBankCBT('${tier}')`), `${rootName}/${rel} missing openSatrwBankCBT('${tier}')`);
      assert.ok(html.includes(`/downloads/satrw/bank-packs/clipsat-satrw-all-${tier}-practice.pdf`), `${rootName}/${rel} missing ${tier} practice PDF link`);
      assert.ok(html.includes(`/downloads/satrw/bank-packs/clipsat-satrw-all-${tier}-answerkey.pdf`), `${rootName}/${rel} missing ${tier} answerkey PDF link`);
    }
  }
  const androidCbt = path.join(ROOT, '_site_android', 'downloads', 'satrw', 'bank-packs', 'cbt');
  if (fs.existsSync(path.join(ROOT, '_site_android'))) {
    for (const tier of ['easy', 'medium', 'hard']) {
      assert.ok(fs.existsSync(path.join(androidCbt, `${tier}-index.json`)), `Missing offline Android SAT R&W CBT index ${tier}-index.json`);
    }
  }
});

console.log(`\n── SAT R&W Bank Verification Summary: ${passed} passed, ${failed} failed ──`);
if (failed > 0) process.exit(1);
console.log('✅ All SAT R&W Bank CBT & ClipSAT PDF checks passed!\n');
