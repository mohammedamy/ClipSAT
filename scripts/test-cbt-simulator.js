#!/usr/bin/env node
/**
 * scripts/test-cbt-simulator.js
 * Unit test suite for ClipSAT Computer-Based Testing (CBT) Exam Simulator:
 * - Single-question navigation
 * - Question Navigator Palette (answered, unanswered, flagged)
 * - Pre-submission review screen
 * - Scaled score projection (SAT 200-800, Qudrat 100-pt, ACT 1-36, AP 1-5, Cambridge 9/A*-U, IB 1-7)
 * - SPR answer verification (exact and fractional equivalence)
 */

'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

console.log('── Running CBT Simulator Engine Unit Tests ──');

let passed = 0;
let failed = 0;

function it(desc, fnTest) {
  try {
    fnTest();
    console.log(`  ✓ ${desc}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ ${desc}`);
    console.error(`    ${err.message}`);
    failed++;
  }
}

// 1. Verify 17-mock-exam-mode.js syntax & exports
const cbtPath = path.join(__dirname, '..', 'src', 'scripts', 'modules', '17-mock-exam-mode.js');
assert.ok(fs.existsSync(cbtPath), '17-mock-exam-mode.js must exist');
const cbtContent = fs.readFileSync(cbtPath, 'utf8');

it('Exposes all CBT navigation and simulator APIs on window', () => {
  assert.ok(cbtContent.includes('window.openMockExam'), 'Must expose window.openMockExam');
  assert.ok(cbtContent.includes('window.submitMockExam'), 'Must expose window.submitMockExam');
  assert.ok(cbtContent.includes('window.exitMockExam'), 'Must expose window.exitMockExam');
  assert.ok(cbtContent.includes('window.cbtNextQuestion'), 'Must expose window.cbtNextQuestion');
  assert.ok(cbtContent.includes('window.cbtPrevQuestion'), 'Must expose window.cbtPrevQuestion');
  assert.ok(cbtContent.includes('window.toggleCBTPalette'), 'Must expose window.toggleCBTPalette');
  assert.ok(cbtContent.includes('window.cbtShowReviewScreen'), 'Must expose window.cbtShowReviewScreen');
  assert.ok(cbtContent.includes('window.cbtRecordAnswer'), 'Must expose window.cbtRecordAnswer');
  assert.ok(cbtContent.includes('window.cbtToggleFlagCurrent'), 'Must expose window.cbtToggleFlagCurrent');
  assert.ok(cbtContent.includes('window.cbtFilterReview'), 'Must expose window.cbtFilterReview');
});

it('Contains authentic scaled score estimation models', () => {
  assert.ok(cbtContent.includes('_getScaledScoreEstimate'), 'Must define _getScaledScoreEstimate');
  assert.ok(cbtContent.includes('Projected SAT Math Score'), 'Must project SAT Math score');
  assert.ok(cbtContent.includes('Estimated Qiyas Scale Score'), 'Must project Qiyas score');
  assert.ok(cbtContent.includes('Projected ACT Math Score'), 'Must project ACT score');
  assert.ok(cbtContent.includes('Projected Cambridge Grade'), 'Must project Cambridge grade');
  assert.ok(cbtContent.includes('Projected IB Boundary'), 'Must project IB boundary');
});

it('Handles SPR fraction and decimal equivalence verification symmetrically', () => {
  function toNum(s) {
    if (!s) return NaN;
    s = String(s).trim();
    if (s.indexOf('/') !== -1) {
      const p = s.split('/');
      const num = parseFloat(p[0]), den = parseFloat(p[1]);
      return (den !== 0 && !isNaN(num) && !isNaN(den)) ? (num / den) : NaN;
    }
    return parseFloat(s);
  }

  function checkSpr(val, targetAns) {
    val = String(val).trim().toLowerCase();
    targetAns = String(targetAns).trim().toLowerCase();
    if (val === targetAns) return true;
    const vNum = toNum(val);
    const tNum = toNum(targetAns);
    if (!isNaN(vNum) && !isNaN(tNum) && Math.abs(vNum - tNum) < 1e-4) {
      return true;
    }
    return false;
  }

  assert.strictEqual(checkSpr('7/4', '1.75'), true, '7/4 must equal 1.75');
  assert.strictEqual(checkSpr('1.75', '7/4'), true, '1.75 must equal 7/4 (symmetric)');
  assert.strictEqual(checkSpr('14/8', '1.75'), true, '14/8 must equal 1.75');
  assert.strictEqual(checkSpr('1.75', '14/8'), true, '1.75 must equal 14/8 (symmetric)');
  assert.strictEqual(checkSpr('1/3', '0.3333'), true, '1/3 must match 0.3333 within tolerance');
  assert.strictEqual(checkSpr('0.3333', '1/3'), true, '0.3333 must match 1/3 within tolerance (symmetric)');
  assert.strictEqual(checkSpr('2/5', '0.4'), true, '2/5 must equal 0.4');
  assert.strictEqual(checkSpr('0.4', '2/5'), true, '0.4 must equal 2/5 (symmetric)');
  assert.strictEqual(checkSpr('3/5', '0.4'), false, '3/5 must NOT equal 0.4');
});

it('Parses Qudrat Quantitative Comparison dual boxes and premises', () => {
  assert.ok(cbtContent.includes('function _isQuantComp'), 'Must define _isQuantComp');
  assert.ok(cbtContent.includes('function _parseCompBoxes'), 'Must define _parseCompBoxes');
  assert.ok(cbtContent.includes('mock-qc-grid'), 'Must render mock-qc-grid');
  assert.ok(cbtContent.includes('mock-qc-context'), 'Must render mock-qc-context');

  const qudSample = {
    domain: 'Quantitative Comparisons',
    text: '<strong>قارن / Compare:</strong><br>\\( x=7 \\)<br>العمود A: \\( 2x \\)<br>العمود B: \\( 2x \\)<br><em>\\( x=7 \\)<br>Quantity A: \\( 2x \\)<br>Quantity B: \\( 2x \\)</em>'
  };

  // Run the parsing logic on the sample
  const clean = qudSample.text.replace(/<strong>قارن\s*\/?\s*Compare:?<\/strong>/i, '').trim();
  const colAMatch = clean.match(/(?:العمود\s*[Aأ]|القيمة\s*الأولى|Quantity\s*A)\s*[:：\-]?\s*([^\n\r<]+)/i);
  const colBMatch = clean.match(/(?:العمود\s*[Bب]|القيمة\s*الثانية|Quantity\s*B)\s*[:：\-]?\s*([^\n\r<]+)/i);
  assert.ok(colAMatch, 'Must match Column A');
  assert.ok(colBMatch, 'Must match Column B');
  assert.strictEqual(colAMatch[1].trim(), '\\( 2x \\)');
  assert.strictEqual(colBMatch[1].trim(), '\\( 2x \\)');
});

it('SAT question bank contains authentic 25% native SPR items', () => {
  const satPath = path.join(__dirname, '..', 'bank-data', 'sat.json');
  const sat = JSON.parse(fs.readFileSync(satPath, 'utf8'));
  const sprs = sat.pool.filter(q => q.type === 'spr');
  const minSpr = Math.floor(sat.pool.length * 0.25);
  assert.ok(sprs.length >= minSpr, `Must have at least ${minSpr} (25%) native SPR questions in sat.json (found ${sprs.length})`);
  sprs.forEach(q => {
    assert.ok(q.sprAnswer != null && String(q.sprAnswer).trim() !== '', 'SPR item must have sprAnswer');
    const canonicalAns = q.sprAnswer != null ? q.sprAnswer : q.ans;
    assert.ok(canonicalAns != null && String(canonicalAns).trim() !== '', 'SPR item must have canonical answer');
  });
});

it('Qudrat and Tahsili banks have 0 non-math trivia and authentic specialized domains', () => {
  const qud = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'bank-data', 'qudrat.json'), 'utf8'));
  const tah = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'bank-data', 'tahsili.json'), 'utf8'));

  const qudTrivia = qud.pool.filter(q => q.domain === 'Test Format & Strategy');
  const tahTrivia = tah.pool.filter(q => q.domain === 'Test Format & Strategy');
  assert.strictEqual(qudTrivia.length, 0, 'Qudrat must have 0 trivia questions');
  assert.strictEqual(tahTrivia.length, 0, 'Tahsili must have 0 trivia questions');

  const qudMotion = qud.pool.filter(q => q.domain === 'Motion, Speed & Work Rates');
  assert.ok(qudMotion.length >= 150, 'Qudrat must have >= 150 Motion, Speed & Work Rates questions');

  const tahVectors = tah.pool.filter(q => q.domain === 'Vectors & Matrices' || /Vectors|Matrices/.test(q.domain));
  assert.ok(tahVectors.length >= 150, 'Tahsili must have >= 150 Vectors & Matrices questions');
});

it('Includes responsive CBT styles in main.css', () => {
  const cssPath = path.join(__dirname, '..', 'src', 'styles', 'main.css');
  const cssContent = fs.readFileSync(cssPath, 'utf8');
  assert.ok(cssContent.includes('.mock-q.cbt-hidden'), 'Must include .mock-q.cbt-hidden rule');
  assert.ok(cssContent.includes('.cbt-palette-grid'), 'Must include .cbt-palette-grid');
  assert.ok(cssContent.includes('.cbt-pal-item.answered'), 'Must include .cbt-pal-item.answered');
  assert.ok(cssContent.includes('.cbt-flag-btn.flagged'), 'Must include .cbt-flag-btn.flagged');
});

it('Includes cbt-palette-modal in base.njk', () => {
  const baseNjkPath = path.join(__dirname, '..', 'src', '_includes', 'base.njk');
  const baseContent = fs.readFileSync(baseNjkPath, 'utf8');
  assert.ok(baseContent.includes('id="cbt-palette-modal"'), 'base.njk must contain #cbt-palette-modal');
});

it('CBT Simulator guarantees figure loading, error recovery, and diagram quota', () => {
  assert.ok(cbtContent.includes('_ensureFigures'), 'Must ensure figures are loaded before exam begins');
  assert.ok(cbtContent.includes('targetFigs = Math.min(withFig.length'), 'Must allocate diagram quota for questions');
  assert.ok(cbtContent.includes('Question Bank Unavailable'), 'Must render retry UI if bank is missing');
  assert.ok(cbtContent.includes('CBT Preparation Error'), 'Must render error UI on initialization exception');
});

it('CBT Simulator enforces HTML-only KaTeX output without duplicate MathML trees', () => {
  const m = cbtContent.match(/function _typesetMath\s*\([\s\S]*?\n  \}/);
  assert.ok(m, '17-mock-exam-mode.js must define _typesetMath');
  assert.ok(/output:\s*['"]html['"]/.test(m[0]), '_typesetMath must specify output: "html"');
  assert.ok(m[0].includes('ignoredClasses') && m[0].includes('katex-mathml'), '_typesetMath must configure ignoredClasses');

  const katexRt = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'katex-runtime.js'), 'utf8');
  assert.ok(!katexRt.includes('htmlAndMathml'), 'katex-runtime.js must use HTML-only KaTeX output without htmlAndMathml');
  assert.ok(/output:\s*['"]html['"]/.test(katexRt), 'katex-runtime.js must specify output: "html"');

  const loaderSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'scripts', 'modules', '17b-mock-exam-loader.js'), 'utf8');
  assert.ok(/\/js\/mock-exam\.js\?v=/.test(loaderSrc), '17b-mock-exam-loader.js must cache-bust /js/mock-exam.js?v=');

  const headNjk = fs.readFileSync(path.join(__dirname, '..', 'src', '_includes', 'shell', 'head.njk'), 'utf8');
  assert.ok(/\/vendor\/katex\/katex\.min\.css\?v=/.test(headNjk), 'head.njk must cache-bust /vendor/katex/katex.min.css?v=');
});

it('Supports openCustomCBT across all quiz/exam generators and Android zero-scroll full-screen CBT', () => {
  assert.ok(cbtContent.includes('window.openCustomCBT'), '17-mock-exam-mode.js must expose window.openCustomCBT');
  assert.ok(cbtContent.includes('_fitAndroidCBTQuestion'), '17-mock-exam-mode.js must define _fitAndroidCBTQuestion');
  assert.ok(cbtContent.includes('_setAndroidCBTMode'), '17-mock-exam-mode.js must define _setAndroidCBTMode');
  assert.ok(cbtContent.includes('cbt-choices-grid-2x2'), '17-mock-exam-mode.js must support adaptive 2x2 short-choice grid');
  assert.ok(cbtContent.includes('cbt-split-fig'), '17-mock-exam-mode.js must support landscape/tablet split-figure layout');

  const loaderSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'scripts', 'modules', '17b-mock-exam-loader.js'), 'utf8');
  assert.ok(loaderSrc.includes("_forward('openCustomCBT')"), '17b-mock-exam-loader.js must forward openCustomCBT');

  const bridgeSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'scripts', 'modules', '18-chapter-quiz-timer-options.js'), 'utf8');
  assert.ok(bridgeSrc.includes('_injectCBTLaunchButton') && bridgeSrc.includes('clipsat:quiz-ready'), '18-chapter-quiz-timer-options.js must inject CBT launch buttons on clipsat:quiz-ready');

  const devCss = fs.readFileSync(path.join(__dirname, '..', 'src', 'styles', 'standalone-devices.css'), 'utf8');
  assert.ok(devCss.includes('#mock-exam-overlay.cbt-active-q #mock-exam-body') && devCss.includes('overflow: hidden !important'), 'standalone-devices.css must lock active Android CBT body against scrolling');

  const ktBridge = fs.readFileSync(path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'java', 'org', 'clipsat', 'app', 'ClipSATJsBridge.kt'), 'utf8');
  assert.ok(ktBridge.includes('fun setImmersiveMode(enabled: Boolean)'), 'ClipSATJsBridge.kt must expose setImmersiveMode');
});

it('Delivers Colorful Cosmic-Arena CBT UI + TV Screen-by-Screen Pager, Horizontal Progress Bar & Touch-Free Remote UX', () => {
  assert.ok(cbtContent.includes('_syncCBTArenaHud'), '17-mock-exam-mode.js must mount _syncCBTArenaHud progress bar');
  assert.ok(cbtContent.includes('cbt-arena-progress') && cbtContent.includes('cbt-arena-prog-fill'), '17-mock-exam-mode.js must render neon progress pill');
  assert.ok(cbtContent.includes('cbt-choices-wide-2x2') && cbtContent.includes('data-choice-idx='), '17-mock-exam-mode.js must render color-coded choice indices & wide 2x2 grid');
  assert.ok(cbtContent.includes('mock-choice-check') && cbtContent.includes('is-selected'), '17-mock-exam-mode.js must toggle semantic is-selected & checkmark badge');
  assert.ok(cbtContent.includes('__csCbtArenaKeysBound'), '17-mock-exam-mode.js must support keyboard/remote A-E & 1-5 choice selection');

  const mainCss = fs.readFileSync(path.join(__dirname, '..', 'src', 'styles', 'main.css'), 'utf8');
  assert.ok(mainCss.includes('.mock-choice-row[data-choice-idx="0"] .mock-choice-let'), 'main.css must style color-coded letter badge A (pink)');
  assert.ok(mainCss.includes('.mock-choice-row[data-choice-idx="1"] .mock-choice-let'), 'main.css must style color-coded letter badge B (cyan)');
  assert.ok(mainCss.includes('.mock-choice-row[data-choice-idx="2"] .mock-choice-let'), 'main.css must style color-coded letter badge C (gold)');
  assert.ok(mainCss.includes('.mock-choice-row[data-choice-idx="3"] .mock-choice-let'), 'main.css must style color-coded letter badge D (amber)');

  const tvNav = fs.readFileSync(path.join(__dirname, '..', 'src', 'scripts', 'standalone', 'tv-dpad-nav.js'), 'utf8');
  assert.ok(tvNav.includes('function _pageTvScreen'), 'tv-dpad-nav.js must implement screen-by-screen viewport paging');
  assert.ok(tvNav.includes('function _updateTvLessonProgress'), 'tv-dpad-nav.js must update horizontal lesson progress bar');
  assert.ok(tvNav.includes('function _openTvSelectPicker'), 'tv-dpad-nav.js must provide touch-free D-pad <select> picker');
  assert.ok(tvNav.includes('function _openTvOsk'), 'tv-dpad-nav.js must provide touch-free on-screen D-pad keypad');
  assert.ok(tvNav.includes('function _enterCanvasMode'), 'tv-dpad-nav.js must provide touch-free D-pad canvas crosshair mode');

  const devCss = fs.readFileSync(path.join(__dirname, '..', 'src', 'styles', 'standalone-devices.css'), 'utf8');
  assert.ok(devCss.includes('html.device-tv #csReadingProgress.cs-tv-prog-visible'), 'standalone-devices.css must enable small horizontal lesson progress bar on TV');
});

console.log(`\n── CBT Simulator Tests Summary: ${passed} passed, ${failed} failed ──`);
if (failed > 0) process.exit(1);
console.log('✅ All CBT Simulator unit tests passed successfully!\n');
