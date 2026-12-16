#!/usr/bin/env node
"use strict";

const assert = require('assert');
const fs = require('fs');
const path = require('path');

console.log('── Running Calculator & Floating Desmos Unit Tests ──');

// 1. Verify src/calculator/index.njk
const njkPath = path.join(__dirname, '..', 'src', 'calculator', 'index.njk');
const njkContent = fs.readFileSync(njkPath, 'utf8');

assert(njkContent.includes('Desmos.GraphingCalculator'), 'index.njk must use Desmos.GraphingCalculator');
assert(njkContent.includes('keypad: true'), 'index.njk must enable on-screen keypad');
assert(njkContent.includes('expressions: true'), 'index.njk must enable expressions list');
assert(njkContent.includes('invertedColors: dark'), 'index.njk must support dark mode');
assert(njkContent.includes('apiInstance.setExpression'), 'index.njk must directly apply presets to live calculator');
assert(njkContent.includes('data-mode="distributions"'), 'index.njk must include Distributions mode button');
assert(njkContent.includes('_normCdf') && njkContent.includes('_invNorm'), 'index.njk must implement Normal CDF and invNorm');
assert(njkContent.includes('_binomPdf') && njkContent.includes('_poissonPdf'), 'index.njk must implement Binomial and Poisson');
assert(njkContent.includes('_tCdf') && njkContent.includes('_chi2Cdf'), 'index.njk must implement Student t and Chi-Square');
assert(njkContent.includes('stat_linear_regression') && njkContent.includes('stats_regression'), 'index.njk must include stats_regression presets');
console.log('  ✓ /calculator/ page uses native Desmos API with keypad, expressions, presets, regression modeling, and statistical distributions suite');

// 2. Verify _site/calculator/index.html compiled output
const siteCalcPath = path.join(__dirname, '..', '_site', 'calculator', 'index.html');
assert(fs.existsSync(siteCalcPath), '_site/calculator/index.html must exist');
const siteCalcContent = fs.readFileSync(siteCalcPath, 'utf8');
assert(siteCalcContent.includes('desmos.com/api/v1.11/calculator.js'), 'Compiled calculator page must include Desmos API script');
console.log('  ✓ Compiled _site/calculator/index.html contains official Desmos API script tag');

// 3. Verify src/scripts/modules/20g-floating-calc.js
const fcPath = path.join(__dirname, '..', 'src', 'scripts', 'modules', '20g-floating-calc.js');
const fcContent = fs.readFileSync(fcPath, 'utf8');

assert(fcContent.includes('_ensureDesmosAPI'), 'Floating calc must have dynamic Desmos API loader');
assert(fcContent.includes('cs-fcalc-max-btn'), 'Floating calc must include maximize/expand button');
assert(fcContent.includes('cs-fcalc-presets-bar'), 'Floating calc must include quick presets bar');
assert(fcContent.includes('data-preset="regression"'), 'Floating calc presets must include regression preset');
assert(fcContent.includes('cs-fcalc-shield'), 'Floating calc must include drag shield against pointer trapping');
assert(fcContent.includes('_applyFloatingPreset'), 'Floating calc must handle equation presets');
assert(fcContent.includes('setFloatingCalcExpression'), 'Floating calc must expose setFloatingCalcExpression API');
assert(fcContent.includes('_toggleMaximize'), 'Floating calc must implement _toggleMaximize');
assert(fcContent.includes('setFloatingCalcLocked'), 'Floating calc must export setFloatingCalcLocked');
assert(fcContent.includes('isFloatingCalcLocked'), 'Floating calc must export isFloatingCalcLocked');
assert(fcContent.includes('_showCalcLockedToast'), 'Floating calc must display non-calculator toast notification');
assert(fcContent.includes('CSGraphStudio'), 'Floating calc must include CSGraphStudio zero-eval engine');
assert(fcContent.includes('cs-fcalc-dock-btn'), 'Floating calc must include side-dock toggle button');
assert(njkContent.includes('mountInteractiveStudio'), 'src/calculator/index.njk must mount CSGraphStudio when Desmos key is unset');
assert(siteCalcContent.includes('mountInteractiveStudio'), '_site/calculator/index.html must include CSGraphStudio fallback');
console.log('  ✓ 20g-floating-calc.js includes CSGraphStudio, Desmos API, dock/maximize, drag shield, regression presets, and exam lock API');

// 4. Test Calculator Lock & CSGraphStudio Parser Execution in Simulated Environment
const simulatedWindow = {
  Math, Number, String, Array, Object, Promise, Set, RegExp, isFinite, isNaN, parseFloat, parseInt,
  localStorage: { getItem: () => null, setItem: () => {} }
};
const mockDoc = {
  getElementById: () => null,
  querySelector: () => null,
  querySelectorAll: () => [],
  addEventListener: () => {},
  documentElement: { lang: 'en', getAttribute: () => null },
  createElement: () => ({ style: {}, setAttribute: () => {}, appendChild: () => {}, addEventListener: () => {} }),
  body: { appendChild: () => {} }
};
const fnCalc = new Function('window', 'document', fcContent);
fnCalc(simulatedWindow, mockDoc);

assert.strictEqual(simulatedWindow.isFloatingCalcLocked(), false, 'Calculator should be unlocked by default');
simulatedWindow.setFloatingCalcLocked(true, 'Paper 2 (Non-Calculator)');
assert.strictEqual(simulatedWindow.isFloatingCalcLocked(), true, 'Calculator must be locked when setFloatingCalcLocked(true)');
simulatedWindow.setFloatingCalcLocked(false);
assert.strictEqual(simulatedWindow.isFloatingCalcLocked(), false, 'Calculator must be unlocked when setFloatingCalcLocked(false)');
assert(simulatedWindow.CSGraphStudio && typeof simulatedWindow.CSGraphStudio.create === 'function', 'CSGraphStudio.create must be exported');
const cleaned = simulatedWindow.CSGraphStudio._cleanExpr('\\frac{x^2}{2} - 2');
const compiled = simulatedWindow.CSGraphStudio._compile(cleaned.expr);
assert.strictEqual(compiled.fn({ vars: { x: 4 }, funcs: {}, lists: {}, deg: false }), 6, 'CSGraphStudio AST evaluator must compute f(4) = 6 without eval()');
console.log('  ✓ Functional test: setFloatingCalcLocked & CSGraphStudio AST evaluator verified');

// 5. Verify public/js/engine.js stub + deferred public/js/floating-calc.js bundle
const enginePath = path.join(__dirname, '..', 'public', 'js', 'engine.js');
const engineContent = fs.readFileSync(enginePath, 'utf8');
assert(engineContent.includes('_ensureFloatingCalc'), 'engine.js must contain deferred floating calculator loader');
assert(engineContent.includes('setFloatingCalcExpression'), 'engine.js must contain setFloatingCalcExpression stub');

const floatingBundlePath = path.join(__dirname, '..', 'public', 'js', 'floating-calc.js');
const floatingBundleContent = fs.readFileSync(floatingBundlePath, 'utf8');
assert(floatingBundleContent.includes('cs-fcalc-max-btn'), 'floating-calc.js must contain floating calculator maximize button');
assert(floatingBundleContent.includes('cs-fcalc-dock-btn'), 'floating-calc.js must contain floating calculator side-dock button');
assert(floatingBundleContent.includes('CSGraphStudio'), 'floating-calc.js must contain CSGraphStudio engine');
assert(floatingBundleContent.includes('cs-fcalc-presets-bar'), 'floating-calc.js must contain presets bar');
assert(floatingBundleContent.includes('setFloatingCalcExpression'), 'floating-calc.js must contain setFloatingCalcExpression');
console.log('  ✓ public/js/engine.js loader stub + public/js/floating-calc.js bundle verified');

console.log('\n✅ All Calculator unit tests passed successfully!\n');
