/* Canvas explorers for the pgat track (Saudi ETEC / Qiyas Post-Graduate Qudrat — قدرات الجامعيين).
   Compiled by build.js to public/js/ex/pgat.js and loaded lazily on /pgat/ and /ar/pgat/. */
(function (K) {
  'use strict';
  if (!K) return;
  var fmt = K.fmt, Plot = K.Plot, redrawAll = K.redrawAll, wireDataToggle = K.wireDataToggle,
      renderDataRows = K.renderDataRows, attachChallenge = K.attachChallenge, _set = K._set;
  var T = K.t || function (en) { return en; };
  var INK, INDIGO, INDIGO2, AMBER, AMBER2, LINE, GRID, MUTED, PAPER, WHITE, AXIS, FONT, TEAL, ROSE, GREEN, RED, PURPLE, SLATE;
  function _colors() {
    var c = K.colors();
    INK = c.INK; INDIGO = c.INDIGO; INDIGO2 = c.INDIGO2; AMBER = c.AMBER; AMBER2 = c.AMBER2;
    LINE = c.LINE; GRID = c.GRID; MUTED = c.MUTED; PAPER = c.PAPER; WHITE = c.WHITE;
    AXIS = c.AXIS; FONT = c.FONT; TEAL = c.TEAL; ROSE = c.ROSE; GREEN = c.GREEN; RED = c.RED;
    PURPLE = c.PURPLE; SLATE = c.SLATE;
  }
  _colors();
  function register(canvas, drawFn) {
    K.register(canvas, function () { _colors(); return drawFn.apply(this, arguments); });
  }

  /* 1. pgat-about: 6-Section CBT Pacing & Qiyas 100-Scale Explorer */
  (function () {
    var canvas = document.getElementById('pgatAboutCanvas'); if (!canvas) return;
    var accEl = document.getElementById('pgatAboutSecAcc');
    var skipEl = document.getElementById('pgatAboutSkipped');
    var acc = parseFloat((accEl && accEl.value) || 80);
    var skipped = parseInt((skipEl && skipEl.value) || 0, 10);
    var view = { xmin: 40, xmax: 100, ymin: 50, ymax: 102 };
    wireDataToggle(document.getElementById('pgatAboutDataBtn'), document.getElementById('pgatAboutDataPanel'));

    function scaleScore(r, u) {
      var effRatio = (r / 100) * Math.max(0, 24 - u) / 24 + (u * 0.25) / 24 * 0;
      return Math.max(50, Math.min(100, Math.round(50 + effRatio * 50)));
    }
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: {
          en: 'Find an accuracy target with zero unanswered items that reaches >= 90 on Qiyas scale.',
          ar: 'اضبط نسبة الدقة مع ٠ أسئلة متروكة للوصول إلى ٩٠ درجة فأكثر على مقياس قياس.'
        },
        check: function () { return skipped === 0 && scaleScore(acc, skipped) >= 90; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      P.curve(function (x) { return scaleScore(x, 0); }, AXIS, 1.8);
      P.curve(function (x) { return scaleScore(x, skipped); }, INDIGO, 2.6);
      var sc = scaleScore(acc, skipped);
      P.vline(acc, AMBER2, [4, 4]); P.dot(acc, sc, AMBER2, 5.5);
      var activePace = ((25 * 60) / Math.max(1, 24 - skipped)).toFixed(1) + ' s/Q';
      var tier = sc >= 90 ? T('Top 5% (PhD / Scholarship)', 'نخبة ٥٪ (ابتعاث / دكتوراه)')
        : (sc >= 80 ? T('Strong Master Admission', 'قبول ماجستير قوي') : T('Needs Speed Drilling', 'يحتاج تكثيف سرعة'));
      _set('pgatAboutScore', String(sc));
      _set('pgatAboutPace', activePace);
      _set('pgatAboutTier', tier);
      var d = document.getElementById('pgatAboutDataDesc'), r = document.getElementById('pgatAboutDataRows');
      if (d) d.textContent = 'PGAT attempted accuracy ' + acc + '% with ' + skipped + ' skipped/section -> Qiyas score ' + sc + '/100.';
      if (r) renderDataRows(r, [
        ['Attempted Accuracy', acc + '%'],
        ['Skipped per Section (of 24)', String(skipped)],
        ['Estimated Qiyas Scale', sc + ' / 100'],
        ['Active Seconds per Question', activePace]
      ]);
    }
    function upd() {
      acc = parseFloat(accEl.value); skipped = parseInt(skipEl.value, 10);
      _set('pgatAboutSecAccV', acc + '%'); _set('pgatAboutSkippedV', String(skipped));
      redrawAll();
    }
    register(canvas, draw);
    if (accEl) accEl.addEventListener('input', upd);
    if (skipEl) skipEl.addEventListener('input', upd);
  })();

  /* 2. pgat-arithmetic-ratios: Mixture & Weighted Alligation Visualizer */
  (function () {
    var canvas = document.getElementById('pgatArithCanvas'); if (!canvas) return;
    var c1El = document.getElementById('pgatMixC1'), c2El = document.getElementById('pgatMixC2'), wEl = document.getElementById('pgatMixShare');
    var c1 = parseFloat((c1El && c1El.value) || 15);
    var c2 = parseFloat((c2El && c2El.value) || 75);
    var wA = parseFloat((wEl && wEl.value) || 40);
    var view = { xmin: 0, xmax: 100, ymin: -1.2, ymax: 2.2 };
    wireDataToggle(document.getElementById('pgatArithDataBtn'), document.getElementById('pgatArithDataPanel'));

    function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: {
          en: 'Adjust concentrations and share so the blended concentration hits 45.0% +/- 1.0%.',
          ar: 'اضبط التركيزين وحصة أ بحيث يصبح التركيز الناتج ٤٥٫٠٪ تقريباً.'
        },
        check: function () { return Math.abs((wA * c1 + (100 - wA) * c2) / 100 - 45) <= 1.0; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 28, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      var mix = (wA * c1 + (100 - wA) * c2) / 100;
      P.segment(c1, 0.4, c2, 0.4, INDIGO, 4);
      P.dot(c1, 0.4, TEAL, 6); P.label(c1, 0.92, 'A ' + c1 + '%', TEAL, 'center');
      P.dot(c2, 0.4, INDIGO2, 6); P.label(c2, 0.92, 'B ' + c2 + '%', INDIGO2, 'center');
      P.dot(mix, 0.4, AMBER2, 7.5); P.label(mix, -0.42, 'Mix ' + mix.toFixed(1) + '%', AMBER2, 'center');
      var g = gcd(Math.round(wA), Math.round(100 - wA));
      _set('pgatMixAvg', mix.toFixed(1) + '%');
      _set('pgatMixRatio', (Math.round(wA) / g) + ' : ' + (Math.round(100 - wA) / g));
      _set('pgatMixGain', (mix * 1.15).toFixed(1) + ' (w/ 15% VAT)');
      var d = document.getElementById('pgatArithDataDesc'), r = document.getElementById('pgatArithDataRows');
      if (d) d.textContent = 'Mixing ' + wA + '% of ' + c1 + '% (A) with ' + (100 - wA) + '% of ' + c2 + '% (B) yields ' + mix.toFixed(1) + '%.';
      if (r) renderDataRows(r, [['Solution A', c1 + '% (' + wA + '% share)'], ['Solution B', c2 + '% (' + (100 - wA) + '% share)'], ['Blended Mean', mix.toFixed(1) + '%']]);
    }
    function upd() {
      c1 = parseFloat(c1El.value); c2 = parseFloat(c2El.value); wA = parseFloat(wEl.value);
      _set('pgatMixC1V', c1 + '%'); _set('pgatMixC2V', c2 + '%'); _set('pgatMixShareV', wA + '%');
      redrawAll();
    }
    register(canvas, draw);
    if (c1El) c1El.addEventListener('input', upd);
    if (c2El) c2El.addEventListener('input', upd);
    if (wEl) wEl.addEventListener('input', upd);
  })();

  /* 3. pgat-algebra-equations: Square-Lattice Quadratic Roots & Inequality Explorer */
  (function () {
    var canvas = document.getElementById('pgatAlgCanvas'); if (!canvas) return;
    var bEl = document.getElementById('pgatAlgB'), cEl = document.getElementById('pgatAlgC');
    var b = parseFloat((bEl && bEl.value) || -2), c = parseFloat((cEl && cEl.value) || -3);
    var view = { xmin: -6, xmax: 6, ymin: -8, ymax: 8, square: true };
    wireDataToggle(document.getElementById('pgatAlgDataBtn'), document.getElementById('pgatAlgDataPanel'));

    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: {
          en: 'Choose integer b and c so the quadratic touches the x-axis at exactly one tangent root (Δ = 0).',
          ar: 'اضبط المعاملين b و c لتصبح المعادلة ذات جذر مكرر واحد فقط مماسة لمحور السينات (المميز يساوي صفراً).'
        },
        check: function () { return (b * b - 4 * c) === 0; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 28, r: 12, t: 12, b: 20 }); P.clear(); P.grid();
      P.hline(0, AXIS, [4, 4]);
      P.curve(function (x) { return x * x + b * x + c; }, INDIGO, 2.5);
      var vx = -b / 2, vy = vx * vx + b * vx + c, disc = b * b - 4 * c;
      P.dot(vx, vy, AMBER2, 6);
      var rootsStr = T('No real roots', 'لا توجد جذور حقيقية');
      if (disc >= 0) {
        var r1 = (-b - Math.sqrt(disc)) / 2, r2 = (-b + Math.sqrt(disc)) / 2;
        P.dot(r1, 0, TEAL, 5); P.dot(r2, 0, TEAL, 5);
        rootsStr = disc === 0 ? r1.toFixed(2) + ' (double)' : r1.toFixed(2) + ', ' + r2.toFixed(2);
      }
      _set('pgatAlgDisc', String(disc));
      _set('pgatAlgRoots', rootsStr);
      _set('pgatAlgVert', '(' + vx.toFixed(2) + ', ' + vy.toFixed(2) + ')');
      var d = document.getElementById('pgatAlgDataDesc'), rw = document.getElementById('pgatAlgDataRows');
      if (d) d.textContent = 'x^2 + (' + b + ')x + (' + c + ') has discriminant ' + disc + ' and vertex (' + vx.toFixed(2) + ', ' + vy.toFixed(2) + ').';
      if (rw) renderDataRows(rw, [['Discriminant Δ', String(disc)], ['Vertex', '(' + vx.toFixed(2) + ', ' + vy.toFixed(2) + ')'], ['Real Roots', rootsStr]]);
    }
    function upd() {
      b = parseFloat(bEl.value); c = parseFloat(cEl.value);
      _set('pgatAlgBV', String(b)); _set('pgatAlgCV', String(c));
      redrawAll();
    }
    register(canvas, draw);
    if (bEl) bEl.addEventListener('input', upd);
    if (cEl) cEl.addEventListener('input', upd);
  })();

  /* 4. pgat-quant-comparisons: Sub-Unit & Sign-Flip QC Stress-Tester */
  (function () {
    var canvas = document.getElementById('pgatQcCanvas'); if (!canvas) return;
    var xEl = document.getElementById('pgatQcX'), mEl = document.getElementById('pgatQcMode');
    var x = parseFloat((xEl && xEl.value) || 0.5);
    var mode = (mEl && mEl.value) || 'sq_vs_x';
    var view = { xmin: -2.5, xmax: 2.8, ymin: -2.8, ymax: 3.6, square: true };
    wireDataToggle(document.getElementById('pgatQcDataBtn'), document.getElementById('pgatQcDataPanel'));

    function evalPair(xv, m) {
      if (m === 'rec_vs_x') return [Math.abs(xv) < 1e-6 ? NaN : 1 / xv, xv];
      if (m === 'lin_vs_con') return [2 * xv, xv + 1];
      return [xv * xv, xv];
    }
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: {
          en: 'Move x into (0, 1) where x² falls strictly below x (revealing why x vs. x² gives D).',
          ar: 'حرّك x داخل الفترة (0, 1) حيث تصبح القيمة الأولى x² أصغر من الثانية x.'
        },
        check: function () { return x > 0 && x < 1 && mode === 'sq_vs_x'; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 28, r: 14, t: 12, b: 20 }); P.clear(); P.grid();
      P.hline(0, AXIS, [4, 4]); P.vline(0, AXIS, [4, 4]);
      P.curve(function (t) { return evalPair(t, mode)[0]; }, INDIGO, 2.4);
      P.curve(function (t) { return evalPair(t, mode)[1]; }, AMBER2, 2.4);
      var ab = evalPair(x, mode), vA = ab[0], vB = ab[1];
      if (isFinite(vA)) P.dot(x, vA, INDIGO, 5.5);
      if (isFinite(vB)) P.dot(x, vB, AMBER2, 5.5);
      P.vline(x, LINE, [3, 3]);
      var vStr = !isFinite(vA) ? T('Undefined (Div 0)', 'غير معرّف (قسمة على ٠)')
        : (Math.abs(vA - vB) < 1e-9 ? 'A = B (Equal)' : (vA > vB ? 'A > B (Col A Larger)' : 'B > A (Col B Larger)'));
      _set('pgatQcValA', isFinite(vA) ? fmt(vA, 2) : '—');
      _set('pgatQcValB', isFinite(vB) ? fmt(vB, 2) : '—');
      _set('pgatQcVerdict', vStr);
      var d = document.getElementById('pgatQcDataDesc'), r = document.getElementById('pgatQcDataRows');
      if (d) d.textContent = 'At x = ' + fmt(x, 2) + ', Column A = ' + (isFinite(vA) ? fmt(vA, 2) : 'undef') + ' and Column B = ' + fmt(vB, 2) + ' -> ' + vStr + '.';
      if (r) renderDataRows(r, [['Test Value x', fmt(x, 2)], ['Column A', isFinite(vA) ? fmt(vA, 2) : 'Undefined'], ['Column B', fmt(vB, 2)], ['Ordering', vStr]]);
    }
    function upd() {
      x = parseFloat(xEl.value); mode = mEl ? mEl.value : 'sq_vs_x';
      _set('pgatQcXV', fmt(x, 2));
      redrawAll();
    }
    register(canvas, draw);
    if (xEl) xEl.addEventListener('input', upd);
    if (mEl) mEl.addEventListener('change', upd);
  })();

  /* 5. pgat-geometry-spatial: Square-Inscribed Circle Shaded Ratio Lab */
  (function () {
    var canvas = document.getElementById('pgatSpatialCanvas'); if (!canvas) return;
    var rEl = document.getElementById('pgatSpRadius'), aEl = document.getElementById('pgatSpAngle');
    var r = parseFloat((rEl && rEl.value) || 6), deg = parseFloat((aEl && aEl.value) || 90);
    var view = { xmin: -14, xmax: 14, ymin: -14, ymax: 14, square: true };
    wireDataToggle(document.getElementById('pgatSpatialDataBtn'), document.getElementById('pgatSpatialDataPanel'));

    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: {
          en: 'Set θ = 360° and r = 10 to inspect the complete square minus inscribed circle (400 - 100π ≈ 85.84).',
          ar: 'اضبط الزاوية على ٣٦٠° ونصف القطر ١٠ لمعاينة المساحة المظللة بين المربع والدائرة الكاملة.'
        },
        check: function () { return deg === 360 && r === 10; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 16, r: 16, t: 12, b: 12 }); P.clear(); P.grid();
      var sqArea = 4 * r * r;
      var secArea = (deg / 360) * Math.PI * r * r;
      var shaded = sqArea - secArea;
      P.polygon([[-r, -r], [r, -r], [r, r], [-r, r]], 'rgba(200,144,42,0.16)', AMBER2, 2.2);
      P.circle(0, 0, r, INDIGO, 2.4, 'rgba(30,58,110,0.12)');
      var cx = P.X(0), cy = P.Y(0), radPx = Math.abs(P.X(r) - P.X(0));
      ctx.save();
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radPx, 0, -(deg * Math.PI) / 180, true);
      ctx.closePath(); ctx.fillStyle = 'rgba(13,148,136,0.28)'; ctx.fill();
      ctx.strokeStyle = TEAL; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
      P.label(0, r + 1.1, 'Side = 2r = ' + (2 * r), INK, 'center');
      _set('pgatSpSquare', fmt(sqArea, 1));
      _set('pgatSpCircle', fmt(secArea, 2));
      _set('pgatSpShaded', fmt(shaded, 2));
      var d = document.getElementById('pgatSpatialDataDesc'), rw = document.getElementById('pgatSpatialDataRows');
      if (d) d.textContent = 'Bounding square ' + (2 * r) + 'x' + (2 * r) + ' = ' + fmt(sqArea, 1) + '; ' + deg + '° sector = ' + fmt(secArea, 2) + '; remaining shaded = ' + fmt(shaded, 2) + '.';
      if (rw) renderDataRows(rw, [['Radius r', String(r)], ['Square Area (2r)²', fmt(sqArea, 1)], ['Sector Area (' + deg + '°)', fmt(secArea, 2)], ['Shaded Remainder', fmt(shaded, 2)]]);
    }
    function upd() {
      r = parseFloat(rEl.value); deg = parseFloat(aEl.value);
      _set('pgatSpRadiusV', String(r)); _set('pgatSpAngleV', deg + '°');
      redrawAll();
    }
    register(canvas, draw);
    if (rEl) rEl.addEventListener('input', upd);
    if (aEl) aEl.addEventListener('input', upd);
  })();

  /* 6. pgat-logic-deduction: Euler/Venn Inclusion-Exclusion & Syllogism Lab */
  (function () {
    var canvas = document.getElementById('pgatLogicCanvas'); if (!canvas) return;
    var aEl = document.getElementById('pgatLogA'), bEl = document.getElementById('pgatLogB'), iEl = document.getElementById('pgatLogBoth');
    var nA = parseInt((aEl && aEl.value) || 48, 10), nB = parseInt((bEl && bEl.value) || 42, 10), nBoth = parseInt((iEl && iEl.value) || 18, 10);
    var view = { xmin: -4, xmax: 4, ymin: -2.5, ymax: 2.5, square: true };
    wireDataToggle(document.getElementById('pgatLogicDataBtn'), document.getElementById('pgatLogicDataPanel'));

    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: {
          en: 'Set intersection |A ∩ B| = 0 to model the disjoint syllogism "No A is B".',
          ar: 'اجعل التقاطع صفراً لتمثيل القضية المنطقية "لا شيء من أ هو ب" بمجموعتين منفصلتين.'
        },
        check: function () { return Math.min(nBoth, nA, nB) === 0; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 16, r: 16, t: 12, b: 12 }); P.clear();
      P.polygon([[-3.75, -2.25], [3.75, -2.25], [3.75, 2.25], [-3.75, 2.25]], 'rgba(148,163,184,0.07)', LINE, 1.4);
      P.label(-3.5, 1.96, 'U = 100', MUTED, 'left');
      var eff = Math.min(nBoth, nA, nB), union = nA + nB - eff, neither = Math.max(0, 100 - union), onlyOne = (nA - eff) + (nB - eff);
      var frac = eff / Math.max(1, Math.min(nA, nB)), sep = 1.68 - 1.0 * frac, rad = 1.42;
      P.circle(-sep, 0.12, rad, INDIGO, 2.4, 'rgba(30,58,110,0.14)');
      P.circle(sep, 0.12, rad, TEAL, 2.4, 'rgba(13,148,136,0.14)');
      P.label(-sep - 0.2, 1.78, 'A (' + nA + ')', INDIGO, 'center');
      P.label(sep + 0.2, 1.78, 'B (' + nB + ')', TEAL, 'center');
      P.label(-sep - 0.56, 0.12, String(nA - eff), INDIGO, 'center');
      P.label(0, eff > 0 ? 0.12 : -1.2, String(eff), AMBER2, 'center');
      P.label(sep + 0.56, 0.12, String(nB - eff), TEAL, 'center');
      P.label(0, -1.9, T('Neither: ', 'لا شيء: ') + neither, MUTED, 'center');
      _set('pgatLogUnion', String(union));
      _set('pgatLogNeither', String(neither));
      _set('pgatLogOnlyOne', String(onlyOne));
      var d = document.getElementById('pgatLogicDataDesc'), r = document.getElementById('pgatLogicDataRows');
      if (d) d.textContent = '|A U B| = ' + nA + ' + ' + nB + ' - ' + eff + ' = ' + union + '; neither = ' + neither + '; exactly one = ' + onlyOne + '.';
      if (r) renderDataRows(r, [['A only', String(nA - eff)], ['Both A∩B', String(eff)], ['B only', String(nB - eff)], ['Neither', String(neither)], ['Union', String(union)]]);
    }
    function upd() {
      nA = parseInt(aEl.value, 10); nB = parseInt(bEl.value, 10); nBoth = parseInt(iEl.value, 10);
      _set('pgatLogAV', String(nA)); _set('pgatLogBV', String(nB)); _set('pgatLogBothV', String(nBoth));
      redrawAll();
    }
    register(canvas, draw);
    if (aEl) aEl.addEventListener('input', upd);
    if (bEl) bEl.addEventListener('input', upd);
    if (iEl) iEl.addEventListener('input', upd);
  })();

  /* 7. pgat-sequences-patterns: Finite-Difference & Gauss Sum Explorer */
  (function () {
    var canvas = document.getElementById('pgatSeqCanvas'); if (!canvas) return;
    var aEl = document.getElementById('pgatSeqA1'), dEl = document.getElementById('pgatSeqD1'), sEl = document.getElementById('pgatSeqStep');
    var a1 = parseInt((aEl && aEl.value) || 3, 10), d1 = parseInt((dEl && dEl.value) || 4, 10), step2 = parseInt((sEl && sEl.value) || 4, 10);
    wireDataToggle(document.getElementById('pgatSeqDataBtn'), document.getElementById('pgatSeqDataPanel'));

    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: {
          en: 'Set 2nd difference Δ² = 0 so the progression simplifies into an arithmetic line.',
          ar: 'اجعل الفرق الثاني يساوي صفراً لتحويل السلسلة إلى متتابعة حسابية خطية منتظمة.'
        },
        check: function () { return step2 === 0; }
      });
    }
    function computeTerms() {
      var terms = [a1], diffs = [];
      for (var i = 1; i < 6; i++) {
        var dj = d1 + (i - 1) * step2;
        diffs.push(dj);
        terms.push(terms[i - 1] + dj);
      }
      return { terms: terms, diffs: diffs };
    }
    function draw(ctx, w, ht) {
      var st = computeTerms(), terms = st.terms, diffs = st.diffs;
      var maxY = Math.max(20, terms[5] * 1.15);
      var view = { xmin: 0.4, xmax: 6.6, ymin: 0, ymax: maxY };
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      for (var i = 0; i < 6; i++) {
        P.segment(i + 1, 0, i + 1, terms[i], i === 5 ? AMBER2 : INDIGO, 14);
        P.dot(i + 1, terms[i], i === 5 ? AMBER2 : INDIGO, 5);
        P.label(i + 1, terms[i] + maxY * 0.05, String(terms[i]), INK, 'center');
      }
      var sum6 = terms.reduce(function (s, v) { return s + v; }, 0);
      _set('pgatSeqTerm6', String(terms[5]));
      _set('pgatSeqDiff6', '+' + diffs[4]);
      _set('pgatSeqSum6', String(sum6));
      var d = document.getElementById('pgatSeqDataDesc'), rw = document.getElementById('pgatSeqDataRows');
      if (d) d.textContent = 'Terms: [' + terms.join(', ') + '], first jumps: [' + diffs.join(', ') + '], sum = ' + sum6 + '.';
      if (rw) renderDataRows(rw, terms.map(function (val, idx) {
        return ['a' + (idx + 1), idx === 0 ? String(val) : (val + ' (diff +' + diffs[idx - 1] + ')')];
      }));
    }
    function upd() {
      a1 = parseInt(aEl.value, 10); d1 = parseInt(dEl.value, 10); step2 = parseInt(sEl.value, 10);
      _set('pgatSeqA1V', String(a1)); _set('pgatSeqD1V', String(d1)); _set('pgatSeqStepV', String(step2));
      redrawAll();
    }
    register(canvas, draw);
    if (aEl) aEl.addEventListener('input', upd);
    if (dEl) dEl.addEventListener('input', upd);
    if (sEl) sEl.addEventListener('input', upd);
  })();

  /* 8. pgat-data-probability: Weighted Cohort Mean & Bias Explorer */
  (function () {
    var canvas = document.getElementById('pgatDataCanvas'); if (!canvas) return;
    var nEl = document.getElementById('pgatDataSizeA'), mEl = document.getElementById('pgatDataMeanB');
    var nA = parseInt((nEl && nEl.value) || 30, 10), mB = parseFloat((mEl && mEl.value) || 89);
    var mA = 74, nB = 20;
    var view = { xmin: 70, xmax: 100, ymin: -1.2, ymax: 2.2 };
    wireDataToggle(document.getElementById('pgatDataDataBtn'), document.getElementById('pgatDataDataPanel'));

    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: {
          en: 'Set Cohort A size equal to Cohort B (20) so unweighted midpoint bias disappears (0.00).',
          ar: 'ساوِ عدد الشعبة أ مع الشعبة ب (٢٠) ليختفي تحيز المتوسط البسيط ويصبح الصفر.'
        },
        check: function () { return nA === 20; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 28, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      var wMean = (nA * mA + nB * mB) / (nA + nB), simpleMean = (mA + mB) / 2, bias = wMean - simpleMean;
      P.segment(mA, 0.4, mB, 0.4, INDIGO, 4);
      P.dot(mA, 0.4, TEAL, 6); P.label(mA, 0.92, 'A(' + nA + '): ' + mA, TEAL, 'center');
      P.dot(mB, 0.4, INDIGO2, 6); P.label(mB, 0.92, 'B(20): ' + mB, INDIGO2, 'center');
      P.dot(simpleMean, 0.4, LINE, 5); P.label(simpleMean, -0.42, 'Mid ' + simpleMean.toFixed(1), MUTED, 'center');
      P.dot(wMean, 0.4, AMBER2, 7.5); P.label(wMean, -0.92, 'W-Mean ' + wMean.toFixed(2), AMBER2, 'center');
      _set('pgatDataWMean', wMean.toFixed(2));
      _set('pgatDataGap', (bias >= 0 ? '+' : '') + bias.toFixed(2));
      _set('pgatDataShareA', ((nA / (nA + nB)) * 100).toFixed(1) + '%');
      var d = document.getElementById('pgatDataDataDesc'), r = document.getElementById('pgatDataDataRows');
      if (d) d.textContent = nA + ' at ' + mA + ' merged with 20 at ' + mB + ' yields weighted mean ' + wMean.toFixed(2) + ' (bias vs midpoint: ' + (bias >= 0 ? '+' : '') + bias.toFixed(2) + ').';
      if (r) renderDataRows(r, [['Cohort A Size / Mean', nA + ' / ' + mA], ['Cohort B Size / Mean', '20 / ' + mB], ['Simple Midpoint', simpleMean.toFixed(2)], ['True Weighted Mean', wMean.toFixed(2)]]);
    }
    function upd() {
      nA = parseInt(nEl.value, 10); mB = parseFloat(mEl.value);
      _set('pgatDataSizeAV', String(nA)); _set('pgatDataMeanBV', String(mB));
      redrawAll();
    }
    register(canvas, draw);
    if (nEl) nEl.addEventListener('input', upd);
    if (mEl) mEl.addEventListener('input', upd);
  })();

  window.CSMountMainFunctionsExplorer && window.CSMountMainFunctionsExplorer({ canvasId: 'uge_pgatalg_mainfnCanvas', dataBtnId: 'uge_pgatalg_mainfnDataBtn', prefix: 'uge_pgatalg_mainfn', defaultFn: 'quadratic' });
})(window.CSExplorerKit);
