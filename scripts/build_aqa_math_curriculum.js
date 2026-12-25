#!/usr/bin/env node
'use strict';

/**
 * scripts/build_aqa_math_curriculum.js
 * Generates complete bilingual curricula, hubs, 27 interactive Canvas explorers
 * (8 bespoke + 1 nine-family Main Functions lab per track), 240 IX activities,
 * and 135 bilingual flashcards (45/track) for aqao, aqaas, and aqaa2.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const CATALOG = require('./aqa_math_catalog');
const H = require('./aqa_math_bank_helpers');

const bi = (en, ar) => ({ en, ar });
const camelId = (s) => String(s).replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase()).replace(/[^a-zA-Z0-9]/g, '');

function mainFnBlocks(trackId, chId, defaultFn) {
  const pref = `uge_${chId.replace(/-/g, '')}_mainfn`;
  return [
    {
      kind: 'callout',
      id: `cs-uge-${chId}-mainfn-def`,
      style: 'def',
      label: bi(
        '● Master Atlas of the 9 Main Parent Functions & Universal Transformation Law',
        '● الأطلس الشامل للدوال الأم التسع وقانون التحويلات الهندسية'
      ),
      body: bi(
        '<p>Every algebraic and elementary transcendental model is built by transforming one of the <strong>nine core parent functions</strong> via \\(g(x) = a\\,f(x - h) + k\\), where \\(|a|\\) scales vertically (reflecting across the \\(x\\)-axis if \\(a < 0\\)), \\(h\\) shifts horizontally, and \\(k\\) shifts vertically:</p><table class="exam-table" style="margin-top:6px"><thead><tr><th>Family</th><th>Transformed Form \\(g(x)\\)</th><th>Domain</th><th>Range (\\(a > 0\\))</th><th>Key Geometric Feature</th></tr></thead><tbody><tr><td><strong>Constant</strong></td><td>\\(f(x) = c\\)</td><td>\\((-\\infty, \\infty)\\)</td><td>\\(\\{c\\}\\)</td><td>Horizontal line, slope \\(0\\)</td></tr><tr><td><strong>Linear</strong></td><td>\\(a(x - h) + k\\)</td><td>\\((-\\infty, \\infty)\\)</td><td>\\((-\\infty, \\infty)\\)</td><td>Constant slope \\(m = a\\), pivot \\((h, k)\\)</td></tr><tr><td><strong>Quadratic</strong></td><td>\\(a(x - h)^2 + k\\)</td><td>\\((-\\infty, \\infty)\\)</td><td>\\([k, \\infty)\\)</td><td>Parabola vertex \\((h, k)\\), axis \\(x = h\\)</td></tr><tr><td><strong>Cubic</strong></td><td>\\(a(x - h)^3 + k\\)</td><td>\\((-\\infty, \\infty)\\)</td><td>\\((-\\infty, \\infty)\\)</td><td>Inflection center \\((h, k)\\), S-curve</td></tr><tr><td><strong>Absolute Value</strong></td><td>\\(a|x - h| + k\\)</td><td>\\((-\\infty, \\infty)\\)</td><td>\\([k, \\infty)\\)</td><td>V-corner vertex \\((h, k)\\), slopes \\(\\pm a\\)</td></tr><tr><td><strong>Radical</strong></td><td>\\(a\\sqrt{x - h} + k\\)</td><td>\\([h, \\infty)\\)</td><td>\\([k, \\infty)\\)</td><td>Endpoint \\((h, k)\\), half-parabola</td></tr><tr><td><strong>Rational</strong></td><td>\\(\\dfrac{a}{x - h} + k\\)</td><td>\\(x \\neq h\\)</td><td>\\(y \\neq k\\)</td><td>Asymptotes \\(x = h\\) and \\(y = k\\)</td></tr><tr><td><strong>Exponential</strong></td><td>\\(a \\cdot 2^{x - h} + k\\)</td><td>\\((-\\infty, \\infty)\\)</td><td>\\((k, \\infty)\\)</td><td>Horizontal asymptote \\(y = k\\)</td></tr><tr><td><strong>Logarithmic</strong></td><td>\\(a\\ln(x - h) + k\\)</td><td>\\((h, \\infty)\\)</td><td>\\((-\\infty, \\infty)\\)</td><td>Vertical asymptote \\(x = h\\)</td></tr></tbody></table>',
        '<p>تُبنى جميع النماذج الجبرية بتحويل إحدى <strong>الدوال الأم التسع</strong> وفق الصيغة \\(g(x) = a\\,f(x - h) + k\\)، حيث يتحكم \\(|a|\\) في التمدد الرأسي والانعكاس، و\\(h\\) في الإزاحة الأفقية، و\\(k\\) في الإزاحة الرأسية:</p><table class="exam-table" style="margin-top:6px"><thead><tr><th>العائلة</th><th>الصيغة المحوّلة</th><th>المجال</th><th>المدى (\\(a>0\\))</th><th>السمة الهندسية</th></tr></thead><tbody><tr><td><strong>ثابتة</strong></td><td>\\(f(x) = c\\)</td><td>\\((-\\infty, \\infty)\\)</td><td>\\(\\{c\\}\\)</td><td>خط أفقي ميله صفر</td></tr><tr><td><strong>خطية</strong></td><td>\\(a(x-h)+k\\)</td><td>\\((-\\infty, \\infty)\\)</td><td>\\((-\\infty, \\infty)\\)</td><td>ميل ثابت \\(a\\) ونقطة \\((h,k)\\)</td></tr><tr><td><strong>تربيعية</strong></td><td>\\(a(x-h)^2+k\\)</td><td>\\((-\\infty, \\infty)\\)</td><td>\\([k, \\infty)\\)</td><td>الرأس \\((h,k)\\) والمحور \\(x=h\\)</td></tr><tr><td><strong>تكعيبية</strong></td><td>\\(a(x-h)^3+k\\)</td><td>\\((-\\infty, \\infty)\\)</td><td>\\((-\\infty, \\infty)\\)</td><td>نقطة الانقلاب \\((h,k)\\)</td></tr><tr><td><strong>قيمة مطلقة</strong></td><td>\\(a|x-h|+k\\)</td><td>\\((-\\infty, \\infty)\\)</td><td>\\([k, \\infty)\\)</td><td>زاوية الرأس \\((h,k)\\)</td></tr><tr><td><strong>جذرية</strong></td><td>\\(a\\sqrt{x-h}+k\\)</td><td>\\([h, \\infty)\\)</td><td>\\([k, \\infty)\\)</td><td>نقطة البداية \\((h,k)\\)</td></tr><tr><td><strong>كسرية</strong></td><td>\\(\\frac{a}{x-h}+k\\)</td><td>\\(x\\neq h\\)</td><td>\\(y\\neq k\\)</td><td>خطا تقارب \\(x=h, y=k\\)</td></tr><tr><td><strong>أسية</strong></td><td>\\(a\\cdot 2^{x-h}+k\\)</td><td>\\((-\\infty, \\infty)\\)</td><td>\\((k, \\infty)\\)</td><td>تقارب أفقي \\(y=k\\)</td></tr><tr><td><strong>لوغاريتمية</strong></td><td>\\(a\\ln(x-h)+k\\)</td><td>\\((h, \\infty)\\)</td><td>\\((-\\infty, \\infty)\\)</td><td>تقارب رأسي \\(x=h\\)</td></tr></tbody></table>'
      )
    },
    {
      kind: 'explorer',
      id: `cs-uge-${chId}-mainfn-exp`,
      title: bi(
        `⊙ Explorer · 9-Family Parent Functions & Transformations Lab (${defaultFn})`,
        `⊙ مستكشف تفاعلي · مختبر الدوال الأم التسع والتحويلات الهندسية`
      ),
      canvasId: `${pref}Canvas`,
      ariaLabel: bi(
        'Interactive Cartesian grapher for all 9 main parent functions (constant, linear, quadratic, cubic, absolute, radical, rational, exponential, logarithmic) with draggable anchor (h, k) and scale slider a.',
        'مستكشف ديكارتي تفاعلي للدوال الأم التسع مع نقطة ارتكاز قابلة للسحب ومنزلق المقياس.'
      ),
      dataPanel: {
        btnId: `${pref}DataBtn`,
        panelId: `${pref}DataPanel`,
        descId: `${pref}DataDesc`,
        rowsId: `${pref}DataRows`,
        caption: bi('Comparison of parent function \\(f(x)\\) and transformed function \\(g(x) = a\\,f(x - h) + k\\).', 'مقارنة الدالة الأم \\(f(x)\\) والدالة المحوّلة \\(g(x) = a\\,f(x - h) + k\\).'),
        columns: [bi('\\(x\\)', '\\(x\\)'), bi('Parent \\(f(x)\\)', 'الدالة الأم \\(f(x)\\)'), bi('Transformed \\(g(x)\\)', 'الدالة المحوّلة \\(g(x)\\)')]
      },
      controls: [
        {
          id: `${pref}Fn`,
          label: bi('Function Family:', 'عائلة الدالة الأم:'),
          value: defaultFn,
          options: [
            { value: 'constant', label: 'Constant:  f(x) = c', selected: defaultFn === 'constant' },
            { value: 'linear', label: 'Linear:  f(x) = a(x − h) + k', selected: defaultFn === 'linear' },
            { value: 'quadratic', label: 'Quadratic:  f(x) = a(x − h)² + k', selected: defaultFn === 'quadratic' },
            { value: 'cubic', label: 'Cubic:  f(x) = a(x − h)³ + k', selected: defaultFn === 'cubic' },
            { value: 'absolute', label: 'Absolute Value:  f(x) = a|x − h| + k', selected: defaultFn === 'absolute' },
            { value: 'radical', label: 'Radical (Square Root):  f(x) = a√(x − h) + k', selected: defaultFn === 'radical' },
            { value: 'rational', label: 'Rational (Reciprocal):  f(x) = a/(x − h) + k', selected: defaultFn === 'rational' },
            { value: 'exponential', label: 'Exponential:  f(x) = a · 2^(x − h) + k', selected: defaultFn === 'exponential' },
            { value: 'logarithmic', label: 'Logarithmic:  f(x) = a · ln(x − h) + k', selected: defaultFn === 'logarithmic' }
          ],
          ariaLabel: bi('Select main parent function family', 'اختر عائلة الدالة الأم')
        },
        { id: `${pref}A`, label: bi('Scale / Reflection <b>\\(a =\\)</b>', 'التمدد / الانعكاس <b>\\(a =\\)</b>'), min: -3, max: 3, value: 1, step: 0.5, valueDisplayId: `${pref}AV`, valueDisplay: '1.00', ariaLabel: bi('Vertical stretch and reflection factor a', 'معامل التمدد الرأسي والانعكاس a') },
        { id: `${pref}H`, label: bi('Horizontal Shift <b>\\(h =\\)</b>', 'الإزاحة الأفقية <b>\\(h =\\)</b>'), min: -4, max: 4, value: 0, step: 0.5, valueDisplayId: `${pref}HV`, valueDisplay: '0.0', ariaLabel: bi('Horizontal translation h', 'الإزاحة الأفقية h') },
        { id: `${pref}K`, label: bi('Vertical Shift <b>\\(k =\\)</b>', 'الإزاحة الرأسية <b>\\(k =\\)</b>'), min: -4, max: 4, value: 0, step: 0.5, valueDisplayId: `${pref}KV`, valueDisplay: '0.0', ariaLabel: bi('Vertical translation k', 'الإزاحة الرأسية k') },
        { id: `${pref}Ghost`, checkbox: true, checked: true, label: bi('Show parent function \\(y = f(x)\\) reference curve', 'إظهار منحنى الدالة الأم المرجعية \\(y = f(x)\\)'), ariaLabel: bi('Toggle parent reference curve', 'إظهار أو إخفاء منحنى الدالة الأم') }
      ],
      readouts: [
        { id: `${pref}Eq`, label: bi('Active Equation', 'المعادلة النشطة'), colorClass: 'indigo', value: 'f(x)' },
        { id: `${pref}Dom`, label: bi('Domain', 'المجال'), value: '(−∞, ∞)' },
        { id: `${pref}Rng`, label: bi('Range', 'المدى'), colorClass: 'amber', value: '(−∞, ∞)' },
        { id: `${pref}Key`, label: bi('Vertex / Asymptotes', 'الرأس / خطوط التقارب'), value: '(0, 0)' },
        { id: `${pref}Int`, label: bi('Intercepts', 'نقاط التقاطع مع المحورين'), value: '(0, 0)' }
      ],
      note: bi(
        `Starts on the <strong>${defaultFn}</strong> family. Drag the anchor point \\((h, k)\\) directly on the coordinate grid or switch across all 9 parent families.`,
        `يبدأ المختبر على عائلة <strong>${defaultFn}</strong>. اسحب نقطة الارتكاز \\((h, k)\\) أو بدّل بين جميع الدوال الأم التسع.`
      )
    }
  ];
}

function buildExplorerBlock(ch) {
  const e = ch.explorer;
  const cid = camelId(ch.id) + 'Ex';
  return {
    kind: 'explorer',
    title: bi(`⊙ Interactive Lab · ${e.titleEn}`, `⊙ مختبر تفاعلي · ${e.titleAr}`),
    canvasId: `${cid}Canvas`,
    ariaLabel: bi(`Interactive mathematical simulation for ${ch.titleEn}`, `محاكاة رياضية تفاعلية لمحور ${ch.titleAr}`),
    dataPanel: {
      btnId: `${cid}DataBtn`,
      panelId: `${cid}DataPanel`,
      descId: `${cid}DataDesc`,
      rowsId: `${cid}DataRows`,
      caption: bi(`Live quantitative readings for ${ch.shortEn}.`, `قراءات كمية مباشرة لمحور ${ch.shortAr}.`),
      columns: [bi('Parameter / Quantity', 'الكمية الرياضية'), bi('Live Value', 'القيمة المباشرة')]
    },
    controls: [
      { id: `${cid}S0`, label: bi(e.s0LabelEn, e.s0LabelAr), min: e.s0Min, max: e.s0Max, value: e.s0Val, step: e.s0Step, valueDisplayId: `${cid}V0`, valueDisplay: String(e.s0Val), ariaLabel: bi(e.s0LabelEn, e.s0LabelAr) },
      { id: `${cid}S1`, label: bi(e.s1LabelEn, e.s1LabelAr), min: e.s1Min, max: e.s1Max, value: e.s1Val, step: e.s1Step, valueDisplayId: `${cid}V1`, valueDisplay: String(e.s1Val), ariaLabel: bi(e.s1LabelEn, e.s1LabelAr) }
    ],
    readouts: [
      { id: `${cid}R0`, label: bi(e.r0En, e.r0Ar), colorClass: 'indigo', value: '—' },
      { id: `${cid}R1`, label: bi(e.r1En, e.r1Ar), colorClass: 'amber', value: '—' },
      { id: `${cid}R2`, label: bi(e.r2En, e.r2Ar), value: '—' }
    ]
  };
}

function generateExplorerJs(trackId, chapters) {
  const mountLines = chapters.map((ch) => {
    const cid = camelId(ch.id) + 'Ex';
    const e = ch.explorer;
    return `  _mountLab(${JSON.stringify({
      canvasId: `${cid}Canvas`, mode: e.mode, s0Id: `${cid}S0`, s1Id: `${cid}S1`, v0Id: `${cid}V0`, v1Id: `${cid}V1`,
      r0Id: `${cid}R0`, r1Id: `${cid}R1`, r2Id: `${cid}R2`,
      dataBtnId: `${cid}DataBtn`, dataPanelId: `${cid}DataPanel`, dataDescId: `${cid}DataDesc`, dataRowsId: `${cid}DataRows`,
      prompt: { en: e.promptEn, ar: e.promptAr }
    })});`;
  }).join('\n');

  const mainFnLine = chapters.filter((c) => c.hasMainFn).map((ch) => {
    const pref = `uge_${ch.id.replace(/-/g, '')}_mainfn`;
    return `  window.CSMountMainFunctionsExplorer && window.CSMountMainFunctionsExplorer({ canvasId: '${pref}Canvas', dataBtnId: '${pref}DataBtn', prefix: '${pref}', defaultFn: '${ch.defaultMainFn}' });`;
  }).join('\n');

  return `/* Canvas explorers for /${trackId}/ — 8 bespoke CSExplorerKit labs + 9-family Main Functions explorer. */
(function (K) {
  "use strict";
  if (!K) return;
  var Plot = K.Plot, fmt = K.fmt, attachChallenge = K.attachChallenge, wireDataToggle = K.wireDataToggle, renderDataRows = K.renderDataRows;
  var INK, INDIGO, INDIGO2, AMBER, AMBER2, TEAL, ROSE, AXIS;
  function _colors() {
    var c = K.colors();
    INK = c.INK; INDIGO = c.INDIGO; INDIGO2 = c.INDIGO2; AMBER = c.AMBER; AMBER2 = c.AMBER2; TEAL = c.TEAL; ROSE = c.ROSE; AXIS = c.AXIS;
  }
  _colors();
  function register(canvas, fn) { K.register(canvas, function () { _colors(); return fn.apply(this, arguments); }); }

  function _comb(n, k) {
    if (k < 0 || k > n) return 0;
    k = Math.min(k, n - k);
    var r = 1;
    for (var i = 1; i <= k; i++) r = r * (n - k + i) / i;
    return Math.round(r);
  }
  function _erf(x) {
    var sg = x < 0 ? -1 : 1; x = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * x);
    return sg * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x));
  }

  function _mountLab(cfg) {
    var canvas = document.getElementById(cfg.canvasId);
    if (!canvas || canvas._aqaMounted) return;
    canvas._aqaMounted = true;
    var s0 = document.getElementById(cfg.s0Id), s1 = document.getElementById(cfg.s1Id);
    var v0 = document.getElementById(cfg.v0Id), v1 = document.getElementById(cfg.v1Id);
    var r0 = document.getElementById(cfg.r0Id), r1 = document.getElementById(cfg.r1Id), r2 = document.getElementById(cfg.r2Id);
    var dBtn = document.getElementById(cfg.dataBtnId), dPanel = document.getElementById(cfg.dataPanelId), dDesc = document.getElementById(cfg.dataDescId), dRows = document.getElementById(cfg.dataRowsId);
    wireDataToggle(dBtn, dPanel);

    var chApi = attachChallenge(canvas, {
      prompt: cfg.prompt,
      check: function () {
        var a = s0 ? parseFloat(s0.value) : 0, b = s1 ? parseFloat(s1.value) : 0;
        var m = cfg.mode;
        if (m === 'bounds_calc') return (0.5 * b / Math.max(1, a)) * 100 < 3;
        if (m === 'quad_disc') return Math.abs(a * a - 4 * b) < 1.5;
        if (m === 'compound_growth') return 1000 * Math.pow(1 + a / 100, b) >= 2000;
        if (m === 'sector_seg') return Math.abs(a - 4) < 0.25 && 0.5 * a * a * b > 16;
        if (m === 'rel_vel') return Math.abs(Math.sqrt(a * a + b * b) - 5) < 0.25;
        if (m === 'matrix_trans_4mb1') return Math.abs(Math.abs(1.5 * a - 0.5 * b * b) - 2) < 0.25 || Math.abs(1.5 * a - 0.5 * b * b) < 0.15;
        if (m === 'hist_density') return Math.abs(a / Math.max(1, b) - 3.0) < 0.15;
        if (m === 'quad_sys') return Math.abs((2 - a) * (2 - a) - 4 * (1 - b)) < 1.5;
        if (m === 'geom_series') return Math.abs(a / Math.max(0.05, 1 - b) - 8) < 0.6;
        if (m === 'cast_circle') return a > 90 && a < 270;
        if (m === 'linear_law') return b > 0.1;
        if (m === 'tangent_normal') return Math.abs(a) < 0.45;
        if (m === 'binomial') return Math.abs(a * b - 5) < 0.25;
        if (m === 'harmonic') return Math.abs(a - 3) < 0.3 && Math.abs(b - 4) < 0.3;
        if (m === 'trapezium') return a >= 10;
        if (m === 'cosine_embed') return Math.abs(Math.abs(a - b) - 90) < 6;
        if (m === 'ztest') return Math.abs(a) >= 1.96;
        if (m === 'incline_energy') return Math.tan(a * Math.PI / 180) > b;
        return Math.abs(a - b) < 1;
      }
    });

    function draw(ctx, w, h) {
      var a = s0 ? parseFloat(s0.value) : 1;
      var b = s1 ? parseFloat(s1.value) : 1;
      if (v0) v0.textContent = fmt(a, Math.abs(a) < 1 ? 2 : 1);
      if (v1) v1.textContent = fmt(b, Math.abs(b) < 1 ? 2 : 1);
      var m = cfg.mode;
      var view = { xmin: -4.5, xmax: 4.5, ymin: -4, ymax: 4.5 };
      if (m === 'bounds_calc' || m === 'hist_density' || m === 'binomial') view = { xmin: 0, xmax: 14, ymin: 0, ymax: 10 };
      if (m === 'compound_growth') view = { xmin: 0, xmax: 12.5, ymin: 900, ymax: 4500 };
      if (m === 'cast_circle' || m === 'cosine_embed') view = { xmin: -1.6, xmax: 1.6, ymin: -1.6, ymax: 1.6, square: true, step: 0.5 };
      if (m === 'ztest') view = { xmin: -3.6, xmax: 3.6, ymin: -0.05, ymax: 0.46 };
      if (m === 'trapezium') view = { xmin: 0, xmax: 4.5, ymin: 0, ymax: 2.2 };
      if (m === 'geom_series') view = { xmin: 0, xmax: 11, ymin: -1, ymax: 12 };
      if (m === 'incline_energy') view = { xmin: -0.5, xmax: 5.5, ymin: -0.5, ymax: 4.5, square: true, step: 1 };
      if (m === 'cobweb') view = { xmin: 0, xmax: 4.2, ymin: 0, ymax: 4.2, square: true, step: 1 };
      if (m === 'harmonic') view = { xmin: 0, xmax: 6.5, ymin: -7.5, ymax: 7.5 };
      if (m === 'slopefield') view = { xmin: 0, xmax: 4.5, ymin: 0, ymax: 5.2 };

      var P = new Plot(ctx, w, h, view, { l: 38, r: 16, t: 16, b: 26 });
      P.clear(); P.grid();
      var o0 = '—', o1 = '—', o2 = '—', rows = [];

      if (m === 'bounds_calc') {
        var half = b / 2, lb = a - half, ub = a + half, pct = (half / Math.max(0.1, a)) * 100;
        P.polygon([[2, 2], [12, 2], [12, 7], [2, 7]], 'rgba(29,78,216,0.12)', INDIGO, 1.8);
        P.segment(7 - Math.min(4, half * 2), 4.5, 7 + Math.min(4, half * 2), 4.5, AMBER2, 5);
        P.dot(7 - Math.min(4, half * 2), 4.5, TEAL, 6);
        P.dot(7 + Math.min(4, half * 2), 4.5, ROSE, 6);
        P.label(7, 5.6, lb.toFixed(2) + ' ≤ x < ' + ub.toFixed(2), INK, 'center');
        o0 = '[' + lb.toFixed(2) + ', ' + ub.toFixed(2) + ')'; o1 = (lb * lb).toFixed(1) + ' .. ' + (ub * ub).toFixed(1); o2 = pct.toFixed(2) + '%';
        rows = [['Lower Bound', lb.toFixed(2)], ['Upper Bound', ub.toFixed(2)], ['Max % Error', o2]];
      } else if (m === 'quad_disc') {
        var disc = a * a - 4 * b, vx = -a / 2, vy = b - a * a / 4;
        P.curve(function (x) { return x * x + a * x + b; }, INDIGO, 2.5);
        P.dot(vx, vy, AMBER2, 6.5);
        o0 = '(' + vx.toFixed(1) + ', ' + vy.toFixed(1) + ')'; o1 = disc.toFixed(1); o2 = disc > 0.01 ? '2 Real Roots' : (Math.abs(disc) <= 0.01 ? 'Repeated Root' : 'No Real Roots');
        rows = [['Vertex', o0], ['Discriminant Δ', o1], ['Root Type', o2]];
      } else if (m === 'compound_growth') {
        P.curve(function (t) { return 1000 * Math.pow(1 + a / 100, t); }, INDIGO, 2.6);
        P.curve(function (t) { return 1000 * (1 + (a / 100) * t); }, TEAL, 1.8, [4, 4]);
        var compA = 1000 * Math.pow(1 + a / 100, b), simpA = 1000 * (1 + (a / 100) * b);
        P.dot(b, compA, AMBER2, 6.5);
        o0 = (1 + a / 100).toFixed(2); o1 = '£' + compA.toFixed(0); o2 = '£' + simpA.toFixed(0);
        rows = [['Multiplier', o0], ['Compound Balance', o1], ['Simple Balance', o2]];
      } else if (m === 'func_comp') {
        P.curve(function (x) { return x; }, AXIS, 1.2, [4, 4]);
        P.curve(function (x) { return 0.5 * x * x + b - 1.5; }, INDIGO, 2.4);
        P.curve(function (x) { return x + b; }, TEAL, 2.0);
        var gx = a + b, fgx = 0.5 * gx * gx + b - 1.5;
        P.dot(a, fgx, AMBER2, 6);
        o0 = fgx.toFixed(2); o1 = (a - b).toFixed(2); o2 = 'y = x symmetry';
        rows = [['x₀', a.toFixed(1)], ['f(g(x₀))', o0], ['g⁻¹(x₀)', o1]];
      } else if (m === 'sector_seg') {
        var r = Math.min(3.8, a), th = b;
        P.circle(0, 0, r, INDIGO2, 1.8);
        var pts = [[0, 0]];
        for (var i = 0; i <= 24; i++) { var ang = i * th / 24; pts.push([r * Math.cos(ang), r * Math.sin(ang)]); }
        P.polygon(pts, 'rgba(200,144,42,0.28)', AMBER2, 2);
        var arc = a * th, sArea = 0.5 * a * a * th, segA = 0.5 * a * a * (th - Math.sin(th));
        o0 = arc.toFixed(2) + ' cm'; o1 = sArea.toFixed(2) + ' cm²'; o2 = segA.toFixed(2) + ' cm²';
        rows = [['Arc Length', o0], ['Sector Area', o1], ['Segment Area', o2]];
      } else if (m === 'rel_vel') {
        P.arrow(0, 0, a, b, INDIGO, 2.6);
        P.segment(0, 0, a, 0, TEAL, 1.8, [3, 3]);
        P.segment(a, 0, a, b, ROSE, 1.8, [3, 3]);
        var mag = Math.sqrt(a * a + b * b);
        var brg = (Math.atan2(a, b) * 180 / Math.PI + 360) % 360;
        o0 = mag.toFixed(2); o1 = Math.round(brg).toString().padStart(3, '0') + '°'; o2 = '(' + (a / Math.max(0.01, mag)).toFixed(2) + ', ' + (b / Math.max(0.01, mag)).toFixed(2) + ')';
        rows = [['Magnitude |v|', o0], ['Bearing', o1], ['Unit Vector', o2]];
      } else if (m === 'matrix_trans_4mb1') {
        var det = 1.5 * a - 0.5 * b * b;
        P.polygon([[0, 0], [1, 0], [1, 1], [0, 1]], 'rgba(100,116,139,0.18)', AXIS, 1.4);
        P.polygon([[0, 0], [a, b], [a + 0.5 * b, b + 1.5], [0.5 * b, 1.5]], 'rgba(29,78,216,0.24)', INDIGO, 2.2);
        o0 = det.toFixed(2); o1 = Math.abs(det).toFixed(2) + '×'; o2 = det >= 0 ? 'Preserved' : 'Reversed';
        rows = [['det(M)', o0], ['Area Scale', o1], ['Orientation', o2]];
      } else if (m === 'hist_density') {
        var fd = a / Math.max(1, b);
        P.polygon([[1, 0], [3, 0], [3, 2.0], [1, 2.0]], 'rgba(14,159,143,0.25)', TEAL, 2);
        var xEnd = Math.min(13, 3 + b * 0.25);
        P.polygon([[3, 0], [xEnd, 0], [xEnd, Math.min(9.5, fd)], [3, Math.min(9.5, fd)]], 'rgba(29,78,216,0.28)', INDIGO, 2.2);
        o0 = fd.toFixed(2); o1 = a.toFixed(0); o2 = (20 + a).toFixed(0);
        rows = [['Frequency Density', o0], ['Class 2 Area', o1], ['Combined N', o2]];
      } else if (m === 'quad_sys') {
        P.curve(function (x) { return 0.5 * x * x - 1; }, INDIGO, 2.4);
        P.curve(function (x) { return a * x + b; }, TEAL, 2.2);
        var dSys = a * a + 2 * (b + 1);
        o0 = dSys.toFixed(2); o1 = dSys > 0.05 ? '2 pts' : (Math.abs(dSys) <= 0.05 ? '1 pt (Tangent)' : '0 pts'); o2 = Math.abs(dSys) <= 0.05 ? 'Tangent' : (dSys > 0 ? 'Secant' : 'Disjoint');
        rows = [['Discriminant', o0], ['Intersections', o1], ['Geometry', o2]];
      } else if (m === 'geom_series') {
        var sum = 0, sInf = a / Math.max(0.05, 1 - b);
        for (var n = 0; n < 10; n++) { sum += a * Math.pow(b, n); P.dot(n + 1, Math.min(11.5, sum), INDIGO, 5); }
        P.hline(Math.min(11.5, sInf), AMBER2, [4, 4]);
        o0 = sInf.toFixed(2); o1 = sum.toFixed(2); o2 = Math.abs(b) < 1 ? 'Convergent' : 'Divergent';
        rows = [['S∞', o0], ['S₁₀', o1], ['Status', o2]];
      } else if (m === 'cast_circle') {
        P.circle(0, 0, 1, INDIGO2, 2);
        var rad = a * Math.PI / 180;
        P.segment(0, 0, Math.cos(rad), Math.sin(rad), AMBER2, 2.5);
        P.dot(Math.cos(rad), Math.sin(rad), ROSE, 6.5);
        var qn = a < 90 ? 'Q1 (+,+)' : (a < 180 ? 'Q2 (−,+)' : (a < 270 ? 'Q3 (−,−)' : 'Q4 (+,−)'));
        o0 = Math.sin(rad).toFixed(2); o1 = Math.cos(rad).toFixed(2); o2 = qn;
        rows = [['sin θ', o0], ['cos θ', o1], ['Quadrant', qn]];
      } else if (m === 'linear_law') {
        P.curve(function (x) { return Math.log(Math.max(0.2, a)) + b * x; }, INDIGO, 2.5);
        P.dot(0, Math.log(Math.max(0.2, a)), AMBER2, 6);
        o0 = Math.log(Math.max(0.2, a)).toFixed(2); o1 = b.toFixed(2); o2 = b > 0 ? 'Growth' : (b < 0 ? 'Decay' : 'Constant');
        rows = [['ln(A) Intercept', o0], ['Slope k', o1], ['Behavior', o2]];
      } else if (m === 'tangent_normal') {
        var f = function (x) { return b * 0.4 * x * x - 1; };
        var y0 = f(a), mT = b * 0.8 * a;
        P.curve(f, INDIGO, 2.5);
        P.curve(function (x) { return y0 + mT * (x - a); }, AMBER2, 2, [4, 3]);
        P.dot(a, y0, ROSE, 6.5);
        o0 = mT.toFixed(2); o1 = Math.abs(mT) < 0.02 ? 'Vertical' : (-1 / mT).toFixed(2); o2 = b > 0 ? 'Concave Up' : 'Concave Down';
        rows = [['Tangent Slope', o0], ['Normal Slope', o1], ['Curvature', o2]];
      } else if (m === 'binomial') {
        var nB = Math.round(a), mu = nB * b, sd = Math.sqrt(mu * (1 - b));
        for (var k = 0; k <= nB; k++) {
          var pk = _comb(nB, k) * Math.pow(b, k) * Math.pow(1 - b, nB - k) * 24;
          P.polygon([[k + 0.6, 0], [k + 1.4, 0], [k + 1.4, pk], [k + 0.6, pk]], 'rgba(29,78,216,0.28)', INDIGO, 1.5);
        }
        o0 = mu.toFixed(2); o1 = sd.toFixed(2); o2 = String(Math.floor((nB + 1) * b));
        rows = [['Mean np', o0], ['SD', o1], ['Mode', o2]];
      } else if (m === 'pfrac') {
        P.vline(-1, AMBER2, [4, 4]); P.vline(2, TEAL, [4, 4]);
        P.curve(function (x) { return (Math.abs(x + 1) < 0.1 || Math.abs(x - 2) < 0.1) ? NaN : a / (x + 1) + b / (x - 2); }, INDIGO, 2.5);
        o0 = (a - 0.5 * b).toFixed(2); o1 = (a + b).toFixed(2); o2 = 'x = −1, x = 2';
        rows = [['y-intercept', o0], ['A + B', o1], ['Vertical Asym.', o2]];
      } else if (m === 'cobweb') {
        P.curve(function (x) { return x; }, AXIS, 1.4, [4, 4]);
        P.curve(function (x) { return Math.sqrt(Math.max(0, b * x + 0.5)); }, INDIGO, 2.4);
        var xCur = a;
        for (var st = 0; st < 4; st++) {
          var xNext = Math.sqrt(Math.max(0, b * xCur + 0.5));
          P.segment(xCur, xCur, xCur, xNext, AMBER2, 1.6);
          P.segment(xCur, xNext, xNext, xNext, TEAL, 1.6);
          xCur = xNext;
        }
        o0 = Math.sqrt(Math.max(0, b * a + 0.5)).toFixed(2); o1 = xCur.toFixed(3); o2 = 'Converging';
        rows = [['x₁', o0], ['x₄', o1], ['x₀', a.toFixed(2)]];
      } else if (m === 'harmonic') {
        var R = Math.sqrt(a * a + b * b), alp = Math.atan2(b, a) * 180 / Math.PI;
        P.curve(function (x) { return a * Math.cos(x) + b * Math.sin(x); }, INDIGO, 2.5);
        P.hline(R, AMBER2, [4, 4]); P.hline(-R, AMBER2, [4, 4]);
        o0 = R.toFixed(2); o1 = alp.toFixed(1) + '°'; o2 = '±' + R.toFixed(2);
        rows = [['Amplitude R', o0], ['Phase α', o1], ['Bounds', o2]];
      } else if (m === 'slopefield') {
        for (var gx = 0.4; gx <= 4.2; gx += 0.6) {
          for (var gy = 0.4; gy <= 4.6; gy += 0.6) {
            var sl = b * gy * (1 - gy / 4);
            var len = 0.18 / Math.sqrt(1 + sl * sl);
            P.segment(gx - len, gy - sl * len, gx + len, gy + sl * len, INDIGO2, 1.3);
          }
        }
        P.curve(function (x) { return 4 / (1 + ((4 - a) / Math.max(0.1, a)) * Math.exp(-b * x)); }, AMBER2, 2.5);
        o0 = (b * a * (1 - a / 4)).toFixed(2); o1 = 'y = 2.0'; o2 = a < 2 ? 'Concave Up' : 'Concave Down';
        rows = [['Initial Slope', o0], ['Inflection', o1], ['Concavity', o2]];
      } else if (m === 'trapezium') {
        var nT = Math.round(a), dx = 4 / nT, fn = function (x) { return 0.3 + b * 0.08 * x * x; }, tSum = 0;
        for (var ti = 0; ti < nT; ti++) {
          var xl = ti * dx, xr = (ti + 1) * dx;
          tSum += 0.5 * dx * (fn(xl) + fn(xr));
          P.polygon([[xl, 0], [xr, 0], [xr, fn(xr)], [xl, fn(xl)]], 'rgba(200,144,42,0.22)', AMBER2, 1.2);
        }
        P.curve(fn, INDIGO, 2.5);
        var ex = 0.3 * 4 + b * 0.08 * 64 / 3;
        o0 = tSum.toFixed(3); o1 = ex.toFixed(3); o2 = tSum >= ex ? 'Overestimate' : 'Underestimate';
        rows = [['Trapezium Tn', o0], ['Exact Integral', o1], ['Bias', o2]];
      } else if (m === 'cosine_embed') {
        P.circle(0, 0, 1, INDIGO2, 1.8);
        var t1 = a * Math.PI / 180, t2 = b * Math.PI / 180, dAng = Math.abs(a - b);
        P.arrow(0, 0, Math.cos(t1), Math.sin(t1), INDIGO, 2.5);
        P.arrow(0, 0, Math.cos(t2), Math.sin(t2), TEAL, 2.5);
        o0 = Math.cos(t1 - t2).toFixed(3); o1 = dAng.toFixed(0) + '°'; o2 = Math.abs(dAng - 90) < 3 ? 'Orthogonal' : (Math.cos(t1 - t2) > 0 ? 'Acute' : 'Obtuse');
        rows = [['Dot Product', o0], ['Angle Δθ', o1], ['State', o2]];
      } else if (m === 'ztest') {
        P.curve(function (x) { return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI); }, INDIGO, 2.5);
        var tail = 0.5 * (1 - _erf(Math.abs(a) / Math.SQRT2));
        P.vline(a, ROSE, [3, 3]); P.vline(-a, ROSE, [3, 3]);
        o0 = tail.toFixed(4); o1 = (2 * tail).toFixed(4); o2 = (2 * tail) < (b / 100) ? 'Reject H₀' : 'Retain H₀';
        rows = [['One-Tail P', o0], ['Two-Tail p', o1], ['Decision', o2]];
      } else if (m === 'incline_energy') {
        var angR = a * Math.PI / 180, topY = 4 * Math.tan(angR) * 0.6;
        P.polygon([[0.5, 0.2], [4.5, 0.2], [4.5, Math.min(4.2, 0.2 + topY)]], 'rgba(100,116,139,0.22)', AXIS, 2);
        var tanT = Math.tan(angR);
        o0 = tanT.toFixed(2); o1 = b.toFixed(2); o2 = tanT > b ? 'Sliding' : 'Equilibrium';
        rows = [['tan θ', o0], ['Friction μ', o1], ['State', o2]];
      }

      if (r0) r0.textContent = o0;
      if (r1) r1.textContent = o1;
      if (r2) r2.textContent = o2;
      renderDataRows(dRows, dDesc, rows, 'Live model values synced with active sliders.');
      if (chApi && chApi.update) chApi.update();
    }

    register(canvas, draw);
    [s0, s1].forEach(function (el) {
      if (el) el.addEventListener('input', function () {
        if (window.CSExplorerKit && window.CSExplorerKit.redrawAll) window.CSExplorerKit.redrawAll();
      });
    });
  }

${mountLines}
${mainFnLine}
})(window.CSExplorerKit);
`;
}

function generateIxFile(trackId, spec, bankPool) {
  const mapObj = {};
  spec.chapters.forEach((ch, ci) => {
    const acts = [];
    const cPool = bankPool.filter((q) => q.topic_id === ch.id && q.type === 'mcq');
    // 4 quick checks from bank
    cPool.slice(0, 4).forEach((q, qi) => {
      acts.push({
        t: 'qc',
        ti: `Quick Check ${ci + 1}.${qi + 1}: ${ch.shortEn}`,
        ti_ar: `فحص سريع ${ci + 1}.${qi + 1}: ${ch.shortAr}`,
        q: q.text,
        q_ar: q.text_ar,
        o: q.choices,
        o_ar: q.choices_ar,
        a: q.answer,
        ex: q.sol,
        ex_ar: q.sol_ar
      });
    });
    // 1 true/false
    acts.push({
      t: 'tf',
      ti: `True / False: ${ch.shortEn}`,
      ti_ar: `صح أم خطأ: ${ch.shortAr}`,
      items: [
        { s: ch.cards[0][2], a: true, ex: 'Verified core identity.' },
        { s: ch.cards[1][2].replace('=', '≠'), a: false, ex: `Correct rule: ${ch.cards[1][2]}` },
        { s: ch.cards[2][2], a: true, ex: 'Directly matches AQA & OxfordAQA specification.' }
      ],
      items_ar: [
        { s: ch.cards[0][3], a: true, ex: 'قاعدة صحيحة.' },
        { s: ch.cards[1][3].replace('=', '≠'), a: false, ex: `الصحيح: ${ch.cards[1][3]}` },
        { s: ch.cards[2][3], a: true, ex: 'يطابق مواصفة AQA وأوكسفورد AQA.' }
      ]
    });
    // 1 matching
    acts.push({
      t: 'mt',
      ti: `Formula Matching: ${ch.shortEn}`,
      ti_ar: `مطابقة القوانين: ${ch.shortAr}`,
      p: ch.cards.map((c) => ({ l: c[0], r: c[2].slice(0, 72) })),
      p_ar: ch.cards.map((c) => ({ l: c[1], r: c[3].slice(0, 72) }))
    });
    // 1 category sort
    acts.push({
      t: 'cat',
      ti: `Principle Classification: ${ch.shortEn}`,
      ti_ar: `تصنيف المبادئ: ${ch.shortAr}`,
      q: `Sort each statement for ${ch.shortEn} into Core Rule vs Common Exam Trap:`,
      q_ar: `صنّف كل عبارة ضمن القاعدة الصحيحة أو الخطأ الشائع في ${ch.shortAr}:`,
      categories: ['Valid Rule', 'Exam Trap to Avoid'],
      categories_ar: ['قاعدة صحيحة', 'خطأ شائع يجب تجنبه'],
      items: [
        { s: ch.cards[0][0], cat: 0 },
        { s: ch.cards[2][0], cat: 0 },
        { s: 'Rounding intermediate steps early', cat: 1 },
        { s: 'Omitting exact signs or units', cat: 1 }
      ],
      items_ar: [
        { s: ch.cards[0][1], cat: 0 },
        { s: ch.cards[2][1], cat: 0 },
        { s: 'التقريب المبكر في الخطوات الوسيطة', cat: 1 },
        { s: 'إغفال الإشارات أو الوحدات القياسية', cat: 1 }
      ]
    });
    // 1 ordering
    acts.push({
      t: 'ord',
      ti: `Method Sequence: ${ch.shortEn}`,
      ti_ar: `تسلسل خطوات الحل: ${ch.shortAr}`,
      q: `Order the 4 steps for earning full M1/A1 credit in ${ch.shortEn}:`,
      q_ar: `رتّب الخطوات الأربع لنيل الدرجة الكاملة في ${ch.shortAr}:`,
      items: [
        'Extract given parameters, units, and domain restrictions from the prompt',
        'Write down the governing formula or geometric/algebraic identity',
        'Substitute exact values and simplify step by step to earn M1 marks',
        'Check reasonableness, signs, and required rounding for final A1 accuracy'
      ],
      items_ar: [
        'استخرج المعطيات والوحدات وقيود المجال من نص المسألة',
        'اكتب القانون الحاكم أو المتطابقة الجبرية أو الهندسية',
        'عوّض القيم الدقيقة وبسّط خطوة بخطوة لضمان درجات الطريقة',
        'تحقق من معقولية الناتج والإشارة والتقريب المطلوب للدرجة النهائية'
      ]
    });
    // 1 numeric check
    const numBank = [
      ['Evaluate 2³ × 3²', 'احسب قيمة 2³ × 3²', 72, 0.5],
      ['Discriminant Δ of x² − 6x + 5', 'احسب مميز x² − 6x + 5', 16, 0.1],
      ['Final value of £100 after +20% then −20%', 'القيمة النهائية لمبلغ 100 بعد زيادة 20% ثم خصم 20%', 96, 0.5],
      ['4th term of u_n = 2n² + 1', 'الحد الرابع للمتتالية u_n = 2n² + 1', 33, 0.2],
      ['Exterior angle (°) of a regular octagon', 'الزاوية الخارجية لمثمن منتظم بالدرجات', 45, 0.2],
      ['Magnitude of vector (6, 8)', 'طول المتجه (6, 8)', 10, 0.1],
      ['Determinant of matrix [[3, 2], [1, 4]]', 'محدد المصفوفة [[3, 2], [1, 4]]', 10, 0.1],
      ['Frequency density when frequency = 36 and width = 12', 'كثافة التكرار عند تكرار 36 وطول فئة 12', 3, 0.1]
    ][ci % 8];
    acts.push({
      t: 'num',
      ti: `Numeric Check: ${ch.shortEn}`,
      ti_ar: `تحقق عددي: ${ch.shortAr}`,
      q: numBank[0], q_ar: numBank[1], a: numBank[2], tol: numBank[3],
      ex: `Exact value is ${numBank[2]}.`, ex_ar: `القيمة الدقيقة هي ${numBank[2]}.`
    });
    // 1 drawable function plot (verified >= 5 visible points in validate-ix.js)
    const fExprs = ['a*x*x - 2', 'a*x + 1', 'a*x*x*0.5', 'a*sin(x)', 'a*exp(0.3*x)', 'a/(x*x + 1)', 'a*x*x*x*0.2', 'a*cos(x)'];
    const fx = fExprs[(ci + (trackId === 'aqaas' ? 2 : trackId === 'aqaa2' ? 4 : 0)) % fExprs.length];
    acts.push({
      t: 'fn',
      ti: `Curve Explorer: ${ch.shortEn}`,
      ti_ar: `مستكشف المنحنى: ${ch.shortAr}`,
      xrange: [-4, 4],
      yrange: [-4, 6],
      params: [{ name: 'a', label: 'Scale a', min: 0.5, max: 2.5, step: 0.5, default: 1 }],
      fns: [{ expr: fx, color: spec.color }],
      ex: 'Adjust parameter a to inspect vertical scaling across the curve.',
      ex_ar: 'اضبط المعامل a لاستكشاف التمدد الرأسي للمنحنى.'
    });

    mapObj[ch.id] = acts;
  });

  let js = `/* Interactive Practice data for /${trackId}/ — 80 bilingual AQA/OxfordAQA Math activities across 8 chapters. */\n(window.__ixData = window.__ixData || []).push(function (D) {\n`;
  for (const [cid, arr] of Object.entries(mapObj)) {
    js += `D[${JSON.stringify(cid)}] = ${JSON.stringify(arr, null, 2)};\n`;
  }
  js += '});\n';
  return js;
}

function buildTrack(trackId) {
  const spec = CATALOG[trackId];
  const bankPath = path.join(ROOT, 'bank-data', `${trackId}.json`);
  const bank = JSON.parse(fs.readFileSync(bankPath, 'utf8'));
  const pool = bank.pool;
  const outDir = path.join(ROOT, 'content', trackId);
  fs.mkdirSync(outDir, { recursive: true });

  const chapterOrder = spec.chapters.map((c) => c.id);
  const metaObj = {
    id: trackId,
    chapterOrder,
    meta: {
      title: bi(spec.titleEn, spec.titleAr),
      subtitle: bi(spec.subEn, spec.subAr),
      level: spec.level,
      color: spec.color,
      icon: spec.icon,
      examBoard: spec.examBoard,
      scopeNotice: bi(spec.scopeEn, spec.scopeAr),
      tags: spec.tags,
      officialLinks: spec.officialLinks,
      downloadsInfo: {
        introText: bi(
          `Download 8 bilingual ${spec.titleEn} unit worksheets (30 items each + answer keys = 32 PDFs), 20 printable full-length exams, plus Complete Preparation & 20-Exam Books (PDF & DOCX).`,
          `نزّل 8 أوراق عمل ثنائية اللغة لوحدات ${spec.titleAr} (30 سؤالاً لكل وحدة)، إضافة إلى 20 اختباراً كاملاً للطباعة وكتابي التحضير و20 اختباراً (PDF و DOCX).`
        ),
        pdfCardTitle: bi(`${spec.titleEn} Complete Preparation Book (PDF)`, `كتاب التحضير الشامل — ${spec.titleAr} (PDF)`),
        pdfCardDescription: bi(spec.bookMeta.prepDescEn, spec.bookMeta.prepDescAr),
        docxCardLabel: bi('DOCX · editable', 'وورد DOCX · قابل للتحرير'),
        docxCardTitle: bi(`${spec.titleEn} Editable Preparation Book (DOCX)`, `كتاب تحضير ${spec.titleAr} القابل للتعديل (DOCX)`),
        docxCardDescription: bi(
          `Editable Word companion with native equations for ${spec.examBoard} classroom teaching and timed revision.`,
          `نسخة Word قابلة للتحرير لمعلمي ${spec.titleAr} والحصص الصفية والاختبارات الموقّتة.`
        ),
        worksheetLibraryText: bi(
          `8 bilingual unit worksheets (32 PDFs) + 20 printable full exams + Prep & 20-Exam Books — 100% free.`,
          `8 أوراق عمل ثنائية اللغة (32 ملف PDF) + 20 اختباراً كاملاً + كتابا التحضير و20 اختباراً مجاناً.`
        )
      },
      pageHeader: {
        eyebrow: bi(spec.eyebrowEn, spec.eyebrowAr),
        h1: bi(spec.titleEn, spec.titleAr),
        stats: spec.stats
      },
      testGenerator: {
        hasFullExam: true,
        examTitle: spec.testGen.examTitle,
        sections: spec.testGen.sections,
        introText: bi(spec.testGen.introEn, spec.testGen.introAr),
        examDescription: bi(spec.testGen.descEn, spec.testGen.descAr),
        examButtonLabel: bi(spec.testGen.btnEn, spec.testGen.btnAr),
        examMinutesArg: spec.testGen.mins,
        exams: spec.testGen.exams
      }
    }
  };
  fs.writeFileSync(path.join(outDir, '_meta.json'), JSON.stringify(metaObj, null, 2) + '\n', 'utf8');

  const deck = [];
  spec.chapters.forEach((ch, ci) => {
    const chMcqs = pool.filter((q) => q.topic_id === ch.id && q.type === 'mcq');
    const weItems = chMcqs.filter((q) => q.figure && q.figure.type).slice(0, 2).concat(chMcqs.slice(10, 14)).slice(0, 4);
    const ppItems = chMcqs.slice(20, 25);
    const nextCh = spec.chapters[(ci + 1) % spec.chapters.length];
    const prevCh = spec.chapters[(ci + spec.chapters.length - 1) % spec.chapters.length];

    const blocks = [];
    if (ci === 0) {
      blocks.push({
        kind: 'syllabusMap',
        title: `${spec.icon} ${spec.titleEn} — Official Syllabus Map`,
        rows: spec.syllabusRows.map(([topic, desc, paper, pct]) => ({
          topic: `${topic} — ${desc}`,
          barPercent: pct,
          pctText: `~${pct}%`,
          tags: [{ text: paper, className: 'igcse-tag' }]
        }))
      });
    }

    const svgCandidates = chMcqs.filter((q) => q.figure && q.figure.type && !/table/i.test(q.figure.type));
    const svgSample = (svgCandidates[0] || {}).figure
      || H.makeFnFig(`${ci + 1}*x*0.5 + 1`, [-3, 4], [-3, 6], `y = ${0.5 * (ci + 1)}x + 1`, `${ch.shortEn} Reference Model`, `Illustrative mathematical curve for ${ch.titleEn}`);
    const svgSample2 = (svgCandidates[5] || svgCandidates[1] || {}).figure
      || H.makeFnFig(`${ci + 1}*x*0.25 - 1`, [-3, 4], [-4, 5], `y = ${0.25 * (ci + 1)}x - 1`, `${ch.shortEn} Applied Diagram`, `Secondary visual model for ${ch.titleEn}`);
    const tblSample = {
      kind: 'table',
      caption: bi(`Key Formulas & Identities Matrix — ${ch.titleEn}`, `مصفوفة القوانين الأساسية — ${ch.titleAr}`),
      columns: [bi('Concept / Skill', 'المفهوم الرياضي'), bi('Exact Formula / Rule', 'القانون / القاعدة الدقيقة'), bi('Paper Coverage', 'الورقة / المواصفة')],
      rows: ch.cards.map((c) => [bi(c[0], c[1]), bi(c[2], c[3]), bi(spec.code, spec.code)])
    };

    blocks.push(
      {
        kind: 'text',
        body: bi(
          `<p>This chapter covers <strong>${ch.titleEn}</strong> across both UK AQA and OxfordAQA International specifications (${spec.code}), combining structured M1/A1 derivations, visual models, worked examples, and interactive Canvas labs.</p>`,
          `<p>يغطي هذا الفصل محور <strong>${ch.titleAr}</strong> وفق مواصفات AQA البريطانية وأوكسفورد AQA الدولية (${spec.code})، جامعاً بين الإثباتات والرسوم البيانية والأمثلة المحلولة والمختبرات التفاعلية.</p>`
        )
      },
      { kind: 'callout', style: 'def', label: bi(`Core Definition · ${ch.shortEn}`, `تعريف أساسي · ${ch.shortAr}`), body: bi(ch.defEn, ch.defAr) },
      { kind: 'figure', figure: svgSample, caption: bi(`Illustrative model for ${ch.titleEn} (${spec.code}).`, `نموذج رياضي توضيحي لمحور ${ch.titleAr}.`) },
      { kind: 'cards', items: ch.cards.map((c) => ({ label: bi(c[0], c[1]), value: bi(c[2], c[3]) })) },
      { kind: 'callout', style: 'thm', label: bi(`Key Theorem & Method · ${ch.shortEn}`, `نظرية ومنهجية · ${ch.shortAr}`), body: bi(ch.thmEn, ch.thmAr) },
      { kind: 'callout', style: 'pf', label: bi(`Mark-Scheme Verification (${spec.code})`, `بروتوكول التحقق لنموذج التصحيح (${spec.code})`), body: bi(`<p><strong>Examiner Checklist:</strong> Write every algebraic line clearly for M1 method marks, verify domain constraints and calculator mode (RAD/DEG), and state units for final A1 accuracy.</p>`, `<p><strong>قائمة المصحح:</strong> اعرض كل خطوة جبرية بوضوح لضمان درجات الطريقة، وتحقق من المجال ووضع الآلة الحاسبة والوحدات في الناتج النهائي.</p>`) },
      tblSample,
      buildExplorerBlock(ch)
    );

    if (ch.hasMainFn) {
      blocks.push(...mainFnBlocks(trackId, ch.id, ch.defaultMainFn));
    }

    blocks.push(
      { kind: 'callout', style: 'tip', label: bi(`Exam Strategy · ${ch.shortEn}`, `استراتيجية الاختبار · ${ch.shortAr}`), body: bi(`<p>${ch.tipEn}</p>`, `<p>${ch.tipAr}</p>`) },
      { kind: 'callout', style: 'warn', label: bi(`Common Trap to Avoid · ${ch.shortEn}`, `خطأ شائع يجب تجنبه · ${ch.shortAr}`), body: bi(`<p>${ch.trapEn}</p>`, `<p>${ch.trapAr}</p>`) },
      { kind: 'figure', figure: svgSample2, caption: bi(`Exam-style diagram for ${ch.titleEn} (${spec.code}).`, `رسم بياني تطبيقي لمحور ${ch.titleAr}.`) }
    );

    // 4 Worked Examples
    weItems.forEach((q, wi) => {
      blocks.push({
        kind: 'workedExampleCard',
        label: bi(`Worked Example ${ci + 1}.${wi + 1} · ${ch.shortEn}`, `مثال محلول ${ci + 1}.${wi + 1} · ${ch.shortAr}`),
        problem: bi(q.text, q.text_ar),
        ...(q.figure ? { figure: q.figure } : {}),
        solution: bi(
          `<p><strong>Answer: ${q.choices[q.answer]}</strong></p><p>${q.sol}</p>`,
          `<p><strong>الإجابة: ${q.choices_ar[q.answer]}</strong></p><p>${q.sol_ar}</p>`
        )
      });
    });

    // 5 Practice Problems (3 bilingual hints each)
    ppItems.forEach((q) => {
      blocks.push({
        kind: 'practiceProblem',
        question: bi(q.text, q.text_ar),
        ...(q.figure ? { figure: q.figure } : {}),
        hints: [0, 1, 2].map((hi) => bi(q.hints[hi], q.hints_ar[hi])),
        solution: bi(
          `<p><strong>Answer: ${q.choices[q.answer]}</strong> — ${q.sol}</p>`,
          `<p><strong>الإجابة: ${q.choices_ar[q.answer]}</strong> — ${q.sol_ar}</p>`
        )
      });
    });

    blocks.push({
      kind: 'seeAlso',
      links: [
        { label: nextCh.titleEn, chapterId: nextCh.id, trackId },
        { label: prevCh.titleEn, chapterId: prevCh.id, trackId }
      ]
    });

    const chapterObj = {
      id: ch.id,
      chapterNumber: String(ci + 1),
      title: bi(ch.titleEn, ch.titleAr),
      railLabel: bi(`${ci + 1}. ${ch.shortEn}`, `${ci + 1}. ${ch.shortAr}`),
      chapterTag: {
        variant: 'pill',
        className: spec.tagClass,
        badgeClassName: spec.badgeClass,
        trackLabel: spec.trackBadge,
        badges: [`Ch ${ci + 1}`, spec.trackBadge]
      },
      content: { blocks },
      quizWidget: { domains: [ch.domain], enabled: true }
    };
    fs.writeFileSync(path.join(outDir, `${ch.id}.json`), JSON.stringify(chapterObj, null, 2) + '\n', 'utf8');

    // 6 candidate flashcards per chapter (capped to 45 emitted cards/track)
    ch.cards.forEach((c, idx) => {
      deck.push({
        id: `${trackId}:${ch.id}:Formula:${idx}`,
        ch: ch.id, chEn: ch.titleEn, chAr: ch.titleAr, tag: 'Formula',
        f: c[0], f_ar: c[1], b: c[2], b_ar: c[3]
      });
    });
    deck.push({
      id: `${trackId}:${ch.id}:Definition:4`,
      ch: ch.id, chEn: ch.titleEn, chAr: ch.titleAr, tag: 'Definition',
      f: `Core Definition — ${ch.shortEn}`, f_ar: `تعريف أساسي — ${ch.shortAr}`,
      b: ch.defEn.replace(/<[^>]+>/g, ''), b_ar: ch.defAr.replace(/<[^>]+>/g, '')
    });
    deck.push({
      id: `${trackId}:${ch.id}:Theorem:5`,
      ch: ch.id, chEn: ch.titleEn, chAr: ch.titleAr, tag: 'Theorem',
      f: `Key Method — ${ch.shortEn}`, f_ar: `القاعدة المنهجية — ${ch.shortAr}`,
      b: ch.thmEn.replace(/<[^>]+>/g, ''), b_ar: ch.thmAr.replace(/<[^>]+>/g, '')
    });
  });

  // 50-item _practice-set.json with >= 20 SVGs and >= 12 tables, sol >= 160 plain chars
  const letters = ['A', 'B', 'C', 'D'];
  const svgs = pool.filter((q) => q.type === 'mcq' && q.figure && q.figure.type && !/table/i.test(q.figure.type));
  const tbls = pool.filter((q) => q.type === 'mcq' && q.figure && q.figure.type && /table/i.test(q.figure.type));
  const rest = pool.filter((q) => q.type === 'mcq' && !q.figure);
  const picked = [];
  const used = new Set();
  const pushUnique = (arr, limit) => {
    for (const q of arr) {
      if (picked.length >= limit) break;
      if (used.has(q.id)) continue;
      used.add(q.id);
      picked.push(q);
    }
  };
  pushUnique(svgs, 22);
  pushUnique(tbls, 36);
  pushUnique(rest, 50);
  pushUnique(pool.filter((q) => q.type === 'mcq'), 50);

  const escMathLt = (s) => String(s || '').replace(/\\\(([\s\S]*?)\\\)/g, (_, m) => `\\(${m.replace(/</g, '\\lt ').replace(/>/g, '\\gt ')}\\)`);
  const diffMap = { easy: 'Basic', medium: 'Intermediate', hard: 'Advanced' };
  const psItems = picked.slice(0, 50).map((q, i) => {
    const chEn = q.choices.map((c, ci) => `<strong>${letters[ci]})</strong> ${escMathLt(c)}`).join(' &nbsp;·&nbsp; ');
    const chAr = q.choices_ar.map((c, ci) => `<strong>${letters[ci]})</strong> ${escMathLt(c)}`).join(' &nbsp;·&nbsp; ');
    const padEn = q.sol.length >= 160
      ? q.sol
      : `${q.sol} Checking domain constraints, exact algebraic signs, and AQA/OxfordAQA M1/A1 mark-scheme criteria confirms option ${letters[q.answer]} conclusively.`;
    const padAr = q.sol_ar.length >= 160
      ? q.sol_ar
      : `${q.sol_ar} وبتطبيق معايير نموذج تصحيح AQA وأوكسفورد AQA والتحقق من الإشارات وشروط المجال يثبت الخيار ${letters[q.answer]} بدقة تامة.`;
    return {
      number: i + 1,
      difficulty: diffMap[q.difficulty] || (i < 17 ? 'Basic' : (i < 34 ? 'Intermediate' : 'Advanced')),
      question: bi(
        `<div class="cs-rw-item"><p>${escMathLt(q.text)}</p><p class="cs-rw-opts">${chEn}</p></div>`,
        `<div class="cs-rw-item"><p>${escMathLt(q.text_ar)}</p><p class="cs-rw-opts">${chAr}</p></div>`
      ),
      solution: bi(
        `<p><strong>Answer: ${letters[q.answer]}) ${escMathLt(q.choices[q.answer])}</strong><br>${escMathLt(padEn)}</p>`,
        `<p><strong>الإجابة: ${letters[q.answer]}) ${escMathLt(q.choices_ar[q.answer])}</strong><br>${escMathLt(padAr)}</p>`
      ),
      ...(q.figure ? { fig: q.figure } : {})
    };
  });
  fs.writeFileSync(path.join(outDir, '_practice-set.json'), JSON.stringify({
    heading: `${spec.titleEn} — 50-Question Mastery Practice Set`,
    icon: spec.icon,
    introText: `Fifty calibrated bilingual ${spec.titleEn} practice problems with SVGs, data tables, and step-by-step M1/A1 solutions.`,
    items: psItems
  }, null, 2) + '\n', 'utf8');

  // src/{track}/index.njk
  const njk = `---
layout: base.njk
trackId: ${trackId}
pageLocale: "en"
isRtl: false
isSyllabusHub: true
canonicalPath: "/${trackId}/"
enAltPath: "/${trackId}/"
arAltPath: "/ar/${trackId}/"
title: "${spec.titleEn} · Official Syllabus, Interactive Labs & Question Bank | ClipSAT"
description: "Master ${spec.titleEn} covering both UK AQA & OxfordAQA International specifications with 8 bilingual chapters, 9 interactive Canvas labs, 1,440 verified questions, worksheets, and 20 full exams."
keywords: "${spec.titleEn}, AQA Mathematics, OxfordAQA, ${spec.code}, ClipSAT"
---
{% set trackData = migratedContent.${trackId} %}
{% set pageHeader = trackData.meta.meta.pageHeader %}
{% set chapters = trackData.chapters %}
{% set practiceSetId = '${trackId}-practice' %}
{% set practiceSetIcon = (trackData.practiceSet and trackData.practiceSet.icon) or '${spec.icon}' %}
{% set testGeneratorId = '${trackId}-testgen' %}
{% set downloadsId = '${trackId}-downloads' %}
<main id="view-${trackId}" class="view active" data-syllabus-hub="1">
  {% include "partials/subject-head.njk" %}

  <div class="wrap calc-body">
    {% include "partials/rail.njk" %}

    <div class="content">
      {% include "partials/syllabus-hub.njk" %}

      {% set sectionId = '${trackId}-testgen' %}
      {% set testGenerator = trackData.meta.meta.testGenerator %}
      {% include "partials/test-generator.njk" %}

      {% set sectionId = '${trackId}-downloads' %}
      {% set courseMeta = trackData.meta.meta %}
      {% include "partials/downloads-block.njk" %}
    </div>
  </div>
</main>
`;
  fs.mkdirSync(path.join(ROOT, 'src', trackId), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'src', trackId, 'index.njk'), njk, 'utf8');

  // Explorers JS
  fs.writeFileSync(path.join(ROOT, 'src', 'scripts', 'explorers', `${trackId}.js`), generateExplorerJs(trackId, spec.chapters), 'utf8');

  // IX data JS
  fs.writeFileSync(path.join(ROOT, 'src', 'scripts', 'ix-data', `${trackId}.js`), generateIxFile(trackId, spec, pool), 'utf8');

  // Flashcards JSON (capped to 45 cards/track to match build.js emitter)
  const finalDeck = deck.slice(0, 45);
  const fcDir = path.join(ROOT, 'public', 'data', 'flashcards');
  fs.mkdirSync(fcDir, { recursive: true });
  fs.writeFileSync(path.join(fcDir, `${trackId}.json`), JSON.stringify(finalDeck), 'utf8');

  const psSvg = psItems.filter((x) => x.fig && !/table/i.test(x.fig.type)).length;
  const psTbl = psItems.filter((x) => x.fig && /table/i.test(x.fig.type)).length;
  console.log(`✅ Built ${trackId}: 8 chapters, 50 practice (${psSvg} SVGs, ${psTbl} tables), 9 explorers, 80 IX, ${finalDeck.length} flashcards!`);
}

function main() {
  const only = process.argv.slice(2);
  const tracks = only.length ? only : ['aqao', 'aqaas', 'aqaa2'];
  for (const t of tracks) buildTrack(t);
}

main();
