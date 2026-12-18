/* Interactive explorers for /gmatdi/ & /ar/gmatdi/ (GMAT Focus Edition — Data Insights). */
(function (K) {
  'use strict';
  if (!K) return;
  var Plot = K.Plot, redrawAll = K.redrawAll, wireDataToggle = K.wireDataToggle,
      renderDataRows = K.renderDataRows, attachChallenge = K.attachChallenge, _set = K._set;
  var T = K.t || function (en) { return en; };
  var INK, INDIGO, INDIGO2, AMBER, AMBER2, LINE, MUTED, PAPER, WHITE, AXIS, TEAL, ROSE;
  function _colors() {
    var c = K.colors();
    INK = c.INK; INDIGO = c.INDIGO; INDIGO2 = c.INDIGO2; AMBER = c.AMBER; AMBER2 = c.AMBER2;
    LINE = c.LINE; MUTED = c.MUTED; PAPER = c.PAPER; WHITE = c.WHITE;
    AXIS = c.AXIS; TEAL = c.TEAL; ROSE = c.ROSE;
  }
  _colors();
  function register(canvas, drawFn) {
    K.register(canvas, function () { _colors(); return drawFn.apply(this, arguments); });
  }

  /* 1. gmatdi-about: DI Pacing & Review-Three Penalty Simulator */
  (function () {
    var canvas = document.getElementById('gmatdiAboutCanvas'); if (!canvas) return;
    var accEl = document.getElementById('gmatdiAboutAcc'), leftEl = document.getElementById('gmatdiAboutLeft');
    var acc = parseInt((accEl && accEl.value) || '80', 10);
    var left = parseInt((leftEl && leftEl.value) || '0', 10);
    wireDataToggle(document.getElementById('gmatdiAboutDataBtn'), document.getElementById('gmatdiAboutDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Achieve DI Scale >= 84 with 0 unanswered items and keep within 2.25 min/Q pacing.', ar: 'حقّق درجة 84 فأكثر في تحليل البيانات مع 0 أسئلة متروكة وإيقاع 2.25 دقيقة/سؤال.' },
        check: function () { return acc >= 85 && left === 0; }
      });
    }
    function draw(ctx, w, ht) {
      var view = { xmin: 35, xmax: 105, ymin: 58, ymax: 93 };
      var P = new Plot(ctx, w, ht, view, { l: 38, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.curve(function (r) { return Math.max(60, Math.min(90, 58 + 0.30 * r)); }, INDIGO, 2.3);
      if (left > 0) {
        P.curve(function (r) { return Math.max(60, Math.min(90, 58 + 0.30 * r - left * 2.4)); }, ROSE, 1.8);
      }
      var rawSc = Math.round(58 + 0.30 * acc - left * 2.4);
      var sc = Math.max(60, Math.min(90, rawSc));
      var pace = (45 / Math.max(1, 20 - left)).toFixed(2);
      var revs = left === 0 ? T('3 edits max', '3 تعديلات متاحة') : T('Blocked (unanswered)', 'مقيّد بسبب النقص');
      P.hline(80, TEAL, [4, 4]);
      P.dot(acc, sc, left === 0 ? TEAL : ROSE, 7);
      P.label(Math.min(96, Math.max(46, acc)), sc + 2.2, sc + ' / 90', INK, 'center');
      _set('gmatdiAboutScore', String(sc));
      _set('gmatdiAboutPace', pace + (T(' min/Q', ' د/سؤال')));
      _set('gmatdiAboutRev', revs);
      var d = document.getElementById('gmatdiAboutDataDesc'), rw = document.getElementById('gmatdiAboutDataRows');
      if (d) d.textContent = 'At ' + acc + '% accuracy with ' + left + ' unanswered items, projected DI score is ' + sc + '/90 (' + pace + ' min/Q).';
      if (rw) renderDataRows(rw, [['Accuracy Target', acc + '%'], ['Unanswered Penalty', '-' + (left * 2.4).toFixed(1) + ' scale pts'], ['Effective Pace', pace + ' min/Q'], ['Projected DI Score', sc + ' / 90']]);
    }
    function upd() {
      acc = parseInt(accEl ? accEl.value : '80', 10);
      left = parseInt(leftEl ? leftEl.value : '0', 10);
      redrawAll();
    }
    register(canvas, draw);
    if (accEl) accEl.addEventListener('input', upd);
    if (leftEl) leftEl.addEventListener('input', upd);
  })();

  /* 2. gmatdi-ds-algebra: 2x2 Determinant & DS Sufficiency Tester (Eq1: 2x + 3y = 11, Eq2: a2 x + 5y = c2) */
  (function () {
    var canvas = document.getElementById('gmatdiDsAlgCanvas'); if (!canvas) return;
    var a2El = document.getElementById('gmatdiDsAlgA2'), c2El = document.getElementById('gmatdiDsAlgC2');
    var a2 = parseInt((a2El && a2El.value) || '4', 10);
    var c2 = parseInt((c2El && c2El.value) || '16', 10);
    wireDataToggle(document.getElementById('gmatdiDsAlgDataBtn'), document.getElementById('gmatdiDsAlgDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Make determinant D = 0 with c2 != 55/3 to create parallel lines (Insufficient / Inconsistent), then set a2 = 5 for BOTH Sufficient.', ar: 'اجعل المحدد D = 0 لإنشاء مستقيمين متوازيين (غير كافية)، ثم اضبط a2 = 5 للحصول على حل وحيد.' },
        check: function () { return a2 === 5 && c2 !== 16; }
      });
    }
    function draw(ctx, w, ht) {
      var view = { xmin: -2, xmax: 8, ymin: -2, ymax: 7 };
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 14, b: 24 }); P.clear(); P.grid();
      // Eq1: 2x + 3y = 11 -> y = (11 - 2x)/3; Eq2: a2 x + 5y = c2 -> y = (c2 - a2 x)/5
      var det = 2 * 5 - 3 * a2;
      P.curve(function (x) { return (11 - 2 * x) / 3; }, INDIGO, 2.3);
      P.curve(function (x) { return (c2 - a2 * x) / 5; }, AMBER2, 2.3);
      var solTxt, verdTxt;
      if (det !== 0) {
        var xInt = (11 * 5 - 3 * c2) / det;
        var yInt = (2 * c2 - 11 * a2) / det;
        P.dot(xInt, yInt, TEAL, 7);
        P.label(Math.max(-1, Math.min(7, xInt)), Math.max(-1, Math.min(6.2, yInt + 0.45)), '(' + xInt.toFixed(1) + ', ' + yInt.toFixed(1) + ')', INK, 'center');
        solTxt = 'Unique (' + xInt.toFixed(1) + ', ' + yInt.toFixed(1) + ')';
        verdTxt = T('BOTH Sufficient', 'العبارتان معاً كافيتان');
      } else {
        solTxt = Math.abs(c2 - 55 / 3) < 0.01 ? T('Coincident (∞)', 'متطابقان') : T('Parallel (0)', 'متوازيان');
        verdTxt = T('EITHER Insufficient (E)', 'غير كافية (E)');
      }
      _set('gmatdiDsAlgDet', String(det));
      _set('gmatdiDsAlgSol', solTxt);
      _set('gmatdiDsAlgVerd', verdTxt);
      var d = document.getElementById('gmatdiDsAlgDataDesc'), rw = document.getElementById('gmatdiDsAlgDataRows');
      if (d) d.textContent = 'System 2x+3y=11 and ' + a2 + 'x+5y=' + c2 + ' has determinant D=' + det + ' -> ' + solTxt + '.';
      if (rw) renderDataRows(rw, [['Eq (1)', '2x + 3y = 11'], ['Eq (2)', a2 + 'x + 5y = ' + c2], ['Determinant D', String(det)], ['Verdict', verdTxt]]);
    }
    function upd() {
      a2 = parseInt(a2El ? a2El.value : '4', 10);
      c2 = parseInt(c2El ? c2El.value : '16', 10);
      redrawAll();
    }
    register(canvas, draw);
    if (a2El) a2El.addEventListener('input', upd);
    if (c2El) c2El.addEventListener('input', upd);
  })();

  /* 3. gmatdi-ds-number-ineq: Modular & Prime Boundary Filter */
  (function () {
    var canvas = document.getElementById('gmatdiDsNumCanvas'); if (!canvas) return;
    var modEl = document.getElementById('gmatdiDsNumMod'), minEl = document.getElementById('gmatdiDsNumMin');
    var nMax = parseInt((modEl && modEl.value) || '10', 10);
    var nMin = parseInt((minEl && minEl.value) || '5', 10);
    wireDataToggle(document.getElementById('gmatdiDsNumDataBtn'), document.getElementById('gmatdiDsNumDataPanel'));
    var PRIMES = [2, 3, 5, 7, 11, 13];
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Shrink the interval [nMin, nMax] to trap exactly 1 prime number (BOTH Sufficient = C).', ar: 'ضيّق الفترة [nMin, nMax] لحصر عدد أولي وحيد فقط فتصبح العبارتان معاً كافيتين.' },
        check: function () {
          var valid = PRIMES.filter(function (p) { return p >= nMin && p <= nMax; });
          return valid.length === 1;
        }
      });
    }
    function draw(ctx, w, ht) {
      var view = { xmin: 0, xmax: 16, ymin: -1, ymax: 3 };
      var P = new Plot(ctx, w, ht, view, { l: 28, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.segment(1, 0.8, 15, 0.8, LINE, 2);
      var lo = Math.min(nMin, nMax), hi = Math.max(nMin, nMax);
      P.segment(lo, 0.8, hi, 0.8, INDIGO, 5);
      var inside = [];
      for (var i = 0; i < PRIMES.length; i++) {
        var pr = PRIMES[i];
        var ok = pr >= nMin && pr <= nMax;
        if (ok) inside.push(pr);
        P.dot(pr, 0.8, ok ? TEAL : MUTED, ok ? 8 : 5);
        P.label(pr, 1.45, String(pr), ok ? INK : MUTED, 'center');
      }
      var verd = inside.length === 1 ? T('Sufficient (Unique = ' + inside[0] + ')', 'كافية (حل وحيد = ' + inside[0] + ')')
        : (inside.length === 0 ? T('Empty Set (Inconsistent)', 'مجموعة خالية') : T('Insufficient (' + inside.length + '+)', 'غير كافية (' + inside.length + ' قيم)'));
      _set('gmatdiDsNumCount', inside.length + (inside.length === 1 ? ' prime' : ' primes'));
      _set('gmatdiDsNumSet', '{' + inside.join(', ') + '}');
      _set('gmatdiDsNumVerd', verd);
      var d = document.getElementById('gmatdiDsNumDataDesc'), rw = document.getElementById('gmatdiDsNumDataRows');
      if (d) d.textContent = 'Primes in [' + nMin + ', ' + nMax + ']: {' + inside.join(', ') + '}.';
      if (rw) renderDataRows(rw, [['Floor Constraint', 'n >= ' + nMin], ['Upper Bound', 'n <= ' + nMax], ['Valid Primes', '{' + inside.join(', ') + '}'], ['DS Verdict', verd]]);
    }
    function upd() {
      nMax = parseInt(modEl ? modEl.value : '10', 10);
      nMin = parseInt(minEl ? minEl.value : '5', 10);
      redrawAll();
    }
    register(canvas, draw);
    if (modEl) modEl.addEventListener('input', upd);
    if (minEl) minEl.addEventListener('input', upd);
  })();

  /* 4. gmatdi-ds-word-stats: Two-Set Venn Overlap Simulator (Set B fixed at 50%) */
  (function () {
    var canvas = document.getElementById('gmatdiDsWordCanvas'); if (!canvas) return;
    var aEl = document.getElementById('gmatdiDsWordA'), nEl = document.getElementById('gmatdiDsWordNone');
    var aShare = parseInt((aEl && aEl.value) || '55', 10);
    var noneShare = parseInt((nEl && nEl.value) || '5', 10);
    var bShare = 50;
    wireDataToggle(document.getElementById('gmatdiDsWordDataBtn'), document.getElementById('gmatdiDsWordDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Tune A and Neither so Both (A ∩ B) equals exactly 25% of the cohort.', ar: 'اضبط نسبة A ونسبة (لا شيء) بحيث يساوي التقاطع (A ∩ B) بالضبط 25%.' },
        check: function () { return aShare + bShare - (100 - noneShare) === 25 && aShare + bShare >= 100 - noneShare; }
      });
    }
    function draw(ctx, w, ht) {
      var view = { xmin: -5, xmax: 5, ymin: -3, ymax: 3 };
      var P = new Plot(ctx, w, ht, view, { l: 16, r: 16, t: 16, b: 16 }); P.clear();
      P.circle(-1.2, 0, 2.2, INDIGO, 'rgba(79,70,229,0.12)');
      P.circle(1.2, 0, 2.0, AMBER2, 'rgba(217,119,6,0.12)');
      var both = aShare + bShare - (100 - noneShare);
      var feasible = both >= 0 && both <= Math.min(aShare, bShare);
      var onlyA = aShare - Math.max(0, both);
      P.label(-2.4, 0, 'Only A\n' + onlyA + '%', INK, 'center');
      P.label(0, 0, 'Both\n' + both + '%', feasible ? TEAL : ROSE, 'center');
      P.label(2.4, 0, 'Only B\n' + (bShare - Math.max(0, both)) + '%', INK, 'center');
      P.label(0, -2.5, 'Neither = ' + noneShare + '% (B fixed = 50%)', MUTED, 'center');
      var check = feasible ? T('Unique Overlap', 'تقاطع فريد ممكن') : T('Impossible (> min or < 0)', 'توزيع مستحيل');
      _set('gmatdiDsWordBoth', both + '%');
      _set('gmatdiDsWordOnlyA', onlyA + '%');
      _set('gmatdiDsWordVerd', check);
      var d = document.getElementById('gmatdiDsWordDataDesc'), rw = document.getElementById('gmatdiDsWordDataRows');
      if (d) d.textContent = 'P(A)=' + aShare + '%, P(B)=50%, Neither=' + noneShare + '% -> Both = ' + both + '%.';
      if (rw) renderDataRows(rw, [['Set A', aShare + '%'], ['Set B (fixed)', '50%'], ['Neither', noneShare + '%'], ['Both (A + B + Neither − 100)', both + '%']]);
    }
    function upd() {
      aShare = parseInt(aEl ? aEl.value : '55', 10);
      noneShare = parseInt(nEl ? nEl.value : '5', 10);
      redrawAll();
    }
    register(canvas, draw);
    if (aEl) aEl.addEventListener('input', upd);
    if (nEl) nEl.addEventListener('input', upd);
  })();

  /* 5. gmatdi-table-analysis: Weighted Aggregate vs Unweighted Mean Trap & Outlier Median */
  (function () {
    var canvas = document.getElementById('gmatdiTableCanvas'); if (!canvas) return;
    var wEl = document.getElementById('gmatdiTblWeight'), outEl = document.getElementById('gmatdiTblOut');
    var w1 = parseInt((wEl && wEl.value) || '20', 10);
    var outV = parseInt((outEl && outEl.value) || '45', 10);
    wireDataToggle(document.getElementById('gmatdiTableDataBtn'), document.getElementById('gmatdiTableDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Increase High-Margin Unit Share w1 to 80% with outlier x_max = 65 to see Weighted Aggregate surpass 20%.', ar: 'ارفع حصة الوحدة الأعلى هامشاً إلى 80% مع القيمة المتطرفة 65 لترى تفوق المتوسط الموزون.' },
        check: function () { return w1 >= 80 && outV >= 65; }
      });
    }
    function draw(ctx, w, ht) {
      var view = { xmin: 0, xmax: 5, ymin: 0, ymax: 80 };
      var P = new Plot(ctx, w, ht, view, { l: 38, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      var baseArr = [10, 14, 16, 20, outV].sort(function (a, b) { return a - b; });
      var med = baseArr[2];
      var naive = (baseArr[0] + baseArr[1] + baseArr[2] + baseArr[3] + baseArr[4]) / 5;
      var wRate = (w1 / 100) * 25 + (1 - w1 / 100) * 10;
      P.segment(1, 0, 1, wRate, TEAL, 20);
      P.segment(2.5, 0, 2.5, naive, AMBER2, 20);
      P.segment(4, 0, 4, med, INDIGO, 20);
      P.label(1, wRate + 3, wRate.toFixed(1) + '%', INK, 'center');
      P.label(2.5, naive + 3, naive.toFixed(1) + '%', INK, 'center');
      P.label(4, med + 3, med.toFixed(1) + '%', INK, 'center');
      _set('gmatdiTblTrue', wRate.toFixed(1) + '%');
      _set('gmatdiTblNaive', naive.toFixed(1) + '%');
      _set('gmatdiTblMed', med.toFixed(1) + '%');
      var d = document.getElementById('gmatdiTableDataDesc'), rw = document.getElementById('gmatdiTableDataRows');
      if (d) d.textContent = 'Weight w1=' + w1 + '% gives Weighted=' + wRate.toFixed(1) + '%; Naive Mean=' + naive.toFixed(1) + '% vs Median=' + med.toFixed(1) + '%.';
      if (rw) renderDataRows(rw, [['High-Margin Weight w1', w1 + '%'], ['Weighted Rate', wRate.toFixed(1) + '%'], ['Unweighted Mean (Trap)', naive.toFixed(1) + '%'], ['Sorted Median (Stable)', med.toFixed(1) + '%']]);
    }
    function upd() {
      w1 = parseInt(wEl ? wEl.value : '20', 10);
      outV = parseInt(outEl ? outEl.value : '45', 10);
      redrawAll();
    }
    register(canvas, draw);
    if (wEl) wEl.addEventListener('input', upd);
    if (outEl) outEl.addEventListener('input', upd);
  })();

  /* 6. gmatdi-graphics-interp: Scatterplot Trend Slope & Residual Inspector */
  (function () {
    var canvas = document.getElementById('gmatdiGraphCanvas'); if (!canvas) return;
    var mEl = document.getElementById('gmatdiGrSlope'), ptEl = document.getElementById('gmatdiGrPt');
    var slope = parseFloat((mEl && mEl.value) || '2.5');
    var xPt = parseInt((ptEl && ptEl.value) || '30', 10);
    var PTS = { 10: 42, 20: 66, 30: 96, 40: 112, 50: 146 };
    wireDataToggle(document.getElementById('gmatdiGraphDataBtn'), document.getElementById('gmatdiGraphDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Set slope m = 2.75 and inspect x = 40 to spot a negative residual below the trend line.', ar: 'اضبط الميل m = 2.75 وافحص النقطة x = 40 لرصد باقٍ سالب أسفل خط الاتجاه.' },
        check: function () { return Math.abs(slope - 2.75) < 0.05 && xPt === 40; }
      });
    }
    function draw(ctx, w, ht) {
      var view = { xmin: 0, xmax: 60, ymin: 20, ymax: 165 };
      var P = new Plot(ctx, w, ht, view, { l: 38, r: 14, t: 14, b: 26 }); P.clear(); P.grid();
      P.curve(function (x) { return 15 + slope * x; }, INDIGO, 2.3);
      Object.keys(PTS).forEach(function (k) {
        var xv = parseInt(k, 10), yv = PTS[k], isSel = xv === xPt;
        P.dot(xv, yv, isSel ? ROSE : TEAL, isSel ? 8 : 5);
      });
      var yPred = 15 + slope * xPt, yObs = PTS[xPt] || 96, resid = yObs - yPred;
      P.segment(xPt, yPred, xPt, yObs, AMBER2, 2.2);
      P.label(Math.min(50, xPt + 2), (yObs + yPred) / 2, (resid >= 0 ? '+' : '') + resid.toFixed(1), INK, 'left');
      _set('gmatdiGrPred', yPred.toFixed(1));
      _set('gmatdiGrObs', yObs.toFixed(1));
      _set('gmatdiGrResid', (resid >= 0 ? '+' : '') + resid.toFixed(1));
      var d = document.getElementById('gmatdiGraphDataDesc'), rw = document.getElementById('gmatdiGraphDataRows');
      if (d) d.textContent = 'Line y=15+' + slope.toFixed(2) + 'x at x=' + xPt + ': predicted=' + yPred.toFixed(1) + ', observed=' + yObs + ', residual=' + resid.toFixed(1) + '.';
      if (rw) renderDataRows(rw, [['Trend Model', '15 + ' + slope.toFixed(2) + 'x'], ['Predicted ŷ', yPred.toFixed(1)], ['Observed y', String(yObs)], ['Residual (y − ŷ)', (resid >= 0 ? '+' : '') + resid.toFixed(1)]]);
    }
    function upd() {
      slope = parseFloat(mEl ? mEl.value : '2.5');
      xPt = parseInt(ptEl ? ptEl.value : '30', 10);
      redrawAll();
    }
    register(canvas, draw);
    if (mEl) mEl.addEventListener('input', upd);
    if (ptEl) ptEl.addEventListener('input', upd);
  })();

  /* 7. gmatdi-two-part: Break-Even Cost Intersection (Base Plan: 200 + 14x vs Alt: (200+dF) + (14-dv)x) */
  (function () {
    var canvas = document.getElementById('gmatdiTpaCanvas'); if (!canvas) return;
    var fEl = document.getElementById('gmatdiTpaFixed'), dEl = document.getElementById('gmatdiTpaDelta');
    var dF = parseInt((fEl && fEl.value) || '300', 10);
    var dv = parseInt((dEl && dEl.value) || '6', 10);
    wireDataToggle(document.getElementById('gmatdiTpaDataBtn'), document.getElementById('gmatdiTpaDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Find a paired solution where Break-Even Units X = 60 and Equal Cost Y = $1,040.', ar: 'ابحث عن زوج حلول يجعل نقطة التعادل X = 60 وحدة والتكلفة المتساوية Y = 1,040 دولار.' },
        check: function () { return Math.round(dF / dv) === 60; }
      });
    }
    function draw(ctx, w, ht) {
      var view = { xmin: 0, xmax: 100, ymin: 0, ymax: 1800 };
      var P = new Plot(ctx, w, ht, view, { l: 44, r: 14, t: 14, b: 26 }); P.clear(); P.grid();
      P.curve(function (x) { return 200 + 14 * x; }, INDIGO, 2.3);
      P.curve(function (x) { return (200 + dF) + (14 - dv) * x; }, AMBER2, 2.3);
      var xBe = dF / dv, yBe = 200 + 14 * xBe, net80 = 80 * dv - dF;
      if (xBe <= 100) {
        P.dot(xBe, yBe, TEAL, 7);
        P.label(Math.max(12, Math.min(86, xBe)), Math.min(1680, yBe + 110), '(' + xBe.toFixed(0) + ', $' + yBe.toFixed(0) + ')', INK, 'center');
      }
      _set('gmatdiTpaBeQ', xBe.toFixed(0) + ' units');
      _set('gmatdiTpaBeCost', '$' + yBe.toFixed(0));
      _set('gmatdiTpaCheck', (net80 >= 0 ? '+$' : '-$') + Math.abs(net80));
      var d = document.getElementById('gmatdiTpaDataDesc'), rw = document.getElementById('gmatdiTpaDataRows');
      if (d) d.textContent = 'Fixed gap ΔF=$' + dF + ', unit saving Δv=$' + dv + '/u -> Break-even X=' + xBe.toFixed(1) + ' units at Y=$' + yBe.toFixed(0) + '.';
      if (rw) renderDataRows(rw, [['Fixed Cost Gap', '$' + dF], ['Unit Saving Gap', '$' + dv + '/unit'], ['Break-Even (X, Y)', '(' + xBe.toFixed(0) + ', $' + yBe.toFixed(0) + ')'], ['Net Save @ 80 units', (net80 >= 0 ? '+$' : '-$') + Math.abs(net80)]]);
    }
    function upd() {
      dF = parseInt(fEl ? fEl.value : '300', 10);
      dv = parseInt(dEl ? dEl.value : '6', 10);
      redrawAll();
    }
    register(canvas, draw);
    if (fEl) fEl.addEventListener('input', upd);
    if (dEl) dEl.addEventListener('input', upd);
  })();

  /* 8. gmatdi-multi-source: Marginal Tier vs Retroactive Tab-2 Discount Invoice Simulator */
  (function () {
    var canvas = document.getElementById('gmatdiMsrCanvas'); if (!canvas) return;
    var volEl = document.getElementById('gmatdiMsrVol'), discEl = document.getElementById('gmatdiMsrDisc');
    var vol = parseInt((volEl && volEl.value) || '220', 10);
    var disc = parseInt((discEl && discEl.value) || '15', 10);
    wireDataToggle(document.getElementById('gmatdiMsrDataBtn'), document.getElementById('gmatdiMsrDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Set Q = 260 and Tab-2 Discount d = 20% to measure the retroactive vs marginal cliff.', ar: 'اضبط الكمية Q = 260 والخصم d = 20% لملاحظة الفارق بين التسعير الحدّي والتسعير الأثري.' },
        check: function () { return vol === 260 && disc === 20; }
      });
    }
    function draw(ctx, w, ht) {
      var view = { xmin: 90, xmax: 310, ymin: 1500, ymax: 6500 };
      var P = new Plot(ctx, w, ht, view, { l: 48, r: 14, t: 14, b: 26 }); P.clear(); P.grid();
      P.curve(function (q) { return 20 * q; }, INDIGO, 2.0);
      P.curve(function (q) {
        return q <= 200 ? 20 * q : 20 * 200 + (q - 200) * 20 * (1 - disc / 100);
      }, AMBER2, 2.3);
      P.curve(function (q) {
        return q <= 200 ? 20 * q : q * 20 * (1 - disc / 100);
      }, TEAL, 2.3);
      var baseInv = 20 * vol;
      var margInv = vol <= 200 ? baseInv : 4000 + (vol - 200) * 20 * (1 - disc / 100);
      var retroInv = vol <= 200 ? baseInv : baseInv * (1 - disc / 100);
      P.dot(vol, margInv, AMBER2, 6);
      P.dot(vol, retroInv, TEAL, 7);
      _set('gmatdiMsrBase', '$' + Math.round(baseInv).toLocaleString('en-US'));
      _set('gmatdiMsrMarg', '$' + Math.round(margInv).toLocaleString('en-US'));
      _set('gmatdiMsrRetro', '$' + Math.round(retroInv).toLocaleString('en-US'));
      var d = document.getElementById('gmatdiMsrDataDesc'), rw = document.getElementById('gmatdiMsrDataRows');
      if (d) d.textContent = 'At Q=' + vol + ' and discount d=' + disc + '% (>200 threshold): Base=$' + baseInv + ', Marginal=$' + Math.round(margInv) + ', Retroactive=$' + Math.round(retroInv) + '.';
      if (rw) renderDataRows(rw, [['Order Volume', vol + ' units'], ['Base List ($20/u)', '$' + baseInv], ['Marginal Tier (>200)', '$' + Math.round(margInv)], ['Retroactive (>200)', '$' + Math.round(retroInv)]]);
    }
    function upd() {
      vol = parseInt(volEl ? volEl.value : '220', 10);
      disc = parseInt(discEl ? discEl.value : '15', 10);
      redrawAll();
    }
    register(canvas, draw);
    if (volEl) volEl.addEventListener('input', upd);
    if (discEl) discEl.addEventListener('input', upd);
  })();
})(window.CSExplorerKit);
