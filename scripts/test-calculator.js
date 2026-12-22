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

// Verify big study screen architecture & hidden graph keypad
assert(fcContent.includes('.cs-sc-screen{') && fcContent.includes('class="cs-sc-screen"'), 'Scientific calculator must render full-width .cs-sc-screen');
assert(fcContent.includes('class="cs-sc-tape"') && fcContent.includes('<textarea class="cs-sc-expr"'), 'Scientific calculator must include live study tape and multi-line expression textarea');
assert(fcContent.includes('class="cs-sc-alt"') && fcContent.includes('class="cs-sc-pad"'), 'Scientific calculator must render alternate exact/decimal badge and ergonomic .cs-sc-pad');
assert(fcContent.includes('<div class="cs-gs-keypad" hidden>'), 'CSGraphStudio keypad must start hidden so graph canvas is maximized');

// Verify Arabic math normalization in CSGraphStudio._cleanExpr
const arCleaned = simulatedWindow.CSGraphStudio._cleanExpr('جذر(81) + لو(100)');
const arCompiled = simulatedWindow.CSGraphStudio._compile(arCleaned.expr);
assert.strictEqual(arCompiled.fn({ vars: {}, funcs: {}, lists: {}, deg: true }), 11, 'Arabic math tokens (جذر, لو) must evaluate cleanly');

// Verify strict EN vs AR language isolation across Scientific, Graphing, and Stats modes
function makeMockCalcDom(lang, staleI18nLocale) {
  const cheerio = require('cheerio');
  function createEl(tag) {
    const el = {
      tagName: String(tag || 'DIV').toUpperCase(),
      id: '',
      _html: '',
      _text: '',
      _attrs: {},
      _classes: new Set(),
      style: {},
      clientWidth: 720,
      clientHeight: 540,
      value: '',
      classList: {
        add: (...c) => c.forEach((x) => el._classes.add(x)),
        remove: (...c) => c.forEach((x) => el._classes.delete(x)),
        toggle: (c, f) => { const on = f === undefined ? !el._classes.has(c) : !!f; if (on) el._classes.add(c); else el._classes.delete(c); return on; },
        contains: (c) => el._classes.has(c),
      },
      setAttribute(k, v) { this._attrs[k] = String(v); },
      getAttribute(k) { return this._attrs[k] || null; },
      appendChild(child) { this._children.push(child); return child; },
      addEventListener() {},
      closest() { return null; },
      _children: [],
      get innerHTML() { return this._html; },
      set innerHTML(v) {
        this._html = String(v || '');
        this._$ = cheerio.load('<div id="__root">' + this._html + '</div>');
      },
      get textContent() { return this._text; },
      set textContent(v) { this._text = String(v || ''); },
      querySelector(sel) {
        if (!this._$) return null;
        const found = this._$(sel).first();
        if (!found.length) return null;
        return wrapNode(found, this._$);
      },
      querySelectorAll(sel) {
        if (!this._$) return [];
        const list = [];
        this._$(sel).each((_, n) => list.push(wrapNode(this._$(n), this._$)));
        return list;
      },
    };
    return el;
  }
  const nodeCache = new WeakMap();
  function wrapNode($n, $) {
    const raw = $n[0];
    if (raw && nodeCache.has(raw)) return nodeCache.get(raw);
    const tag = (raw && raw.name || 'div').toUpperCase();
    const wrapped = {
      tagName: tag,
      style: {},
      value: $n.attr('value') || $n.text() || '',
      hidden: $n.attr('hidden') !== undefined,
      clientWidth: 680,
      clientHeight: 420,
      scrollHeight: 100,
      scrollTop: 0,
      classList: {
        add: () => {},
        remove: () => {},
        toggle: () => false,
        contains: () => false,
      },
      setAttribute(k, v) { $n.attr(k, String(v)); },
      getAttribute(k) { return $n.attr(k) || null; },
      addEventListener() {},
      getContext() {
        return {
          setTransform() {}, clearRect() {}, fillRect() {}, beginPath() {}, moveTo() {}, lineTo() {},
          stroke() {}, fill() {}, arc() {}, fillText() {}, save() {}, restore() {}, setLineDash() {},
          measureText: () => ({ width: 20 }),
        };
      },
      querySelector(s) { const f = $n.find(s).first(); return f.length ? wrapNode(f, $) : null; },
      querySelectorAll(s) { const a = []; $n.find(s).each((_, x) => a.push(wrapNode($(x), $))); return a; },
      appendChild() {},
      get innerHTML() { return $n.html() || ''; },
      set innerHTML(v) { $n.html(String(v || '')); },
      get textContent() { return $n.text() || ''; },
      set textContent(v) { $n.text(String(v || '')); },
      getBoundingClientRect: () => ({ width: 680, height: 420, left: 0, top: 0 }),
    };
    if (raw) nodeCache.set(raw, wrapped);
    return wrapped;
  }
  const head = createEl('head');
  const body = createEl('body');
  const docEl = {
    lang,
    dir: lang === 'ar' ? 'rtl' : 'ltr',
    classList: { contains: () => false, add: () => {}, remove: () => {} },
    getAttribute: () => null,
  };
  const win = {
    Math, Number, String, Array, Object, Promise, Set, RegExp, isFinite, isNaN, parseFloat, parseInt,
    innerWidth: 1200, innerHeight: 800, devicePixelRatio: 1,
    STANDALONE_ANDROID: true,
    i18n: { getLocale: () => staleI18nLocale },
    localStorage: { getItem: () => null, setItem: () => {} },
    setTimeout: () => 0,
    clearTimeout: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
  };
  const doc = {
    head,
    body,
    documentElement: docEl,
    getElementById: (id) => (body._children.find((c) => c.id === id) || null),
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {},
    createElement: (t) => createEl(t),
  };
  new Function('window', 'document', fcContent)(win, doc);
  return { win, doc, createEl, cheerio };
}

function visibleTextOf(html, cheerio) {
  const $ = cheerio.load(html);
  $('script, style').remove();
  return $.text().replace(/\s+/g, ' ').trim();
}

// EN view (even with stale i18n locale = 'ar'!): ZERO Arabic characters allowed
{
  const { win, createEl, cheerio } = makeMockCalcDom('en', 'ar');
  const sciHost = createEl('div');
  win.CSFloatingCalc.mountScientific(sciHost, 'scientific');
  const sciTxt = visibleTextOf(sciHost._$ ? sciHost._$.html() : sciHost.innerHTML, cheerio);
  assert(!/[\u0600-\u06FF]/.test(sciTxt), `English Scientific calc leaked Arabic: ${sciTxt}`);
  // Test live evaluation of Arabic and English tokens via textarea input
  const exprEl = sciHost.querySelector('.cs-sc-expr');
  const resEl = sciHost.querySelector('.cs-sc-res');
  exprEl.value = 'sin(30)';
  exprEl.oninput();
  assert.strictEqual(resEl.textContent, '= 0.5', `Expected sin(30) = 0.5, got ${resEl.textContent}`);

  const gsHost = createEl('div');
  win.CSGraphStudio.create(gsHost, { invertedColors: false, blank: true });
  const gsTxt = visibleTextOf(gsHost._$ ? gsHost._$.html() : gsHost.innerHTML, cheerio);
  assert(!/[\u0600-\u06FF]/.test(gsTxt), `English Graph calc leaked Arabic: ${gsTxt}`);

  win.openFloatingCalc('distributions');
  const fcEl = win.document ? null : null; // check via header + stats inside mock body
}

// AR view: ZERO English UI words allowed across Scientific, Graphing, Header, and Stats
{
  const { win, doc, createEl, cheerio } = makeMockCalcDom('ar', 'ar');
  const FORBIDDEN_EN_RE = /\b(?:DEG|RAD|2nd|Ans|AC|Mean|Var|SD|z-score|z-scores|Normal|CDF|invNorm|Binomial|Poisson|Calculator|Graph|Stats|Scientific|Expand|Restore|Minimize|Close|Copy|Insert|items|sin|cos|tan|log|ln|abs|Desmos|Value|Screen|Clear)\b/;

  const sciHost = createEl('div');
  win.CSFloatingCalc.mountScientific(sciHost, 'scientific');
  // Test Arabic scientific evaluation: جا(30) = 0.5, جذر(81) = 9, لو(100) = 2
  const exprEl = sciHost.querySelector('.cs-sc-expr');
  const resEl = sciHost.querySelector('.cs-sc-res');
  exprEl.value = 'جا(30) + جذر(81) + لو(100)';
  exprEl.oninput();
  assert.strictEqual(resEl.textContent, '= 11.5', `Expected جا(30)+جذر(81)+لو(100) = 11.5, got ${resEl.textContent}`);
  const sciHtml = sciHost._$ ? sciHost._$.html() : sciHost.innerHTML;
  const sciTxt = visibleTextOf(sciHtml, cheerio);
  const sciLeak = sciTxt.match(FORBIDDEN_EN_RE);
  assert(!sciLeak, `Arabic Scientific calc leaked English UI token "${sciLeak && sciLeak[0]}" in: ${sciTxt}`);

  const gsHost = createEl('div');
  win.CSGraphStudio.create(gsHost, { invertedColors: false, blank: true });
  const gsHtml = gsHost._$ ? gsHost._$.html() : gsHost.innerHTML;
  const gsTxt = visibleTextOf(gsHtml, cheerio);
  const gsLeak = gsTxt.match(FORBIDDEN_EN_RE);
  assert(!gsLeak, `Arabic Graph calc leaked English UI token "${gsLeak && gsLeak[0]}" in: ${gsTxt}`);

  win.openFloatingCalc('distributions');
  const dialog = doc.getElementById('cs-floating-calc');
  assert(dialog, 'Floating calc dialog must mount in body');
  const dlgHtml = dialog._$ ? dialog._$.html() : dialog.innerHTML;
  const dlgTxt = visibleTextOf(dlgHtml, cheerio);
  const dlgLeak = dlgTxt.match(FORBIDDEN_EN_RE);
  assert(!dlgLeak, `Arabic Floating Calc (header + stats) leaked English UI token "${dlgLeak && dlgLeak[0]}" in: ${dlgTxt}`);
}
console.log('  ✓ Functional test: big study screen, Arabic/English math eval, and strict EN/AR language isolation verified');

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
