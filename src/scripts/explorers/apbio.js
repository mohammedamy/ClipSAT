/* Interactive explorers for /apbio/ & /ar/apbio/ (AP Biology — 8 CED Units). */
(function (K) {
  'use strict';
  if (!K) return;
  var Plot = K.Plot, redrawAll = K.redrawAll, wireDataToggle = K.wireDataToggle,
      renderDataRows = K.renderDataRows, attachChallenge = K.attachChallenge, _set = K._set;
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
  function bind(el, fn) {
    if (!el) return;
    el.addEventListener('input', fn);
    el.addEventListener('change', fn);
  }

  /* 1. apbio-u1: Protein Folding & Denaturation Stability */
  (function () {
    var canvas = document.getElementById('apbioU1Canvas'); if (!canvas) return;
    var tEl = document.getElementById('apbioU1T'), pEl = document.getElementById('apbioU1PH');
    var Tval = parseFloat((tEl && tEl.value) || '37'), pH = parseFloat((pEl && pEl.value) || '7.4');
    wireDataToggle(document.getElementById('apbioU1DataBtn'), document.getElementById('apbioU1DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Raise temperature above 65 °C or shift pH far from 7.4 until native folding drops below 20%.', ar: 'ارفع الحرارة فوق 65°C أو غيّر pH بعيداً عن 7.4 حتى تنخفض البنية الطبيعية دون 20%.' },
        check: function () { return Math.exp(-Math.pow((Tval - 37) / 18, 2) - Math.pow((pH - 7.4) / 2.2, 2)) < 0.2; }
      });
    }
    function draw(ctx, w, ht) {
      var fold = 100 * Math.exp(-Math.pow((Tval - 37) / 18, 2) - Math.pow((pH - 7.4) / 2.2, 2));
      var state = fold >= 70 ? 'Native Folded' : (fold >= 25 ? 'Partially Unfolded' : 'Denatured (Active Site Lost)');
      var bond = Math.abs(pH - 7.4) > 2.5 ? 'Ionic/H-bonds disrupted' : (Tval > 58 ? 'H-bonds & hydrophobic core disrupted' : 'Tertiary R-group interactions intact');
      var P = new Plot(ctx, w, ht, { xmin: 10, xmax: 85, ymin: 0, ymax: 115 }, { l: 40, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (t) { return 100 * Math.exp(-Math.pow((t - 37) / 18, 2) - Math.pow((pH - 7.4) / 2.2, 2)); }, INDIGO, 2.5);
      P.dot(Tval, fold, fold >= 70 ? TEAL : ROSE, 7);
      P.label(Math.min(72, Math.max(22, Tval)), Math.min(106, fold + 10), Math.round(fold) + '% native', INK, 'center');
      _set('apbioU1Fold', Math.round(fold) + '%');
      _set('apbioU1State', state);
      _set('apbioU1Bond', bond);
      var d = document.getElementById('apbioU1DataDesc'), rw = document.getElementById('apbioU1DataRows');
      if (d) d.textContent = 'At T=' + Tval + ' °C and pH=' + pH.toFixed(1) + ', native tertiary structure retention is ' + Math.round(fold) + '%.';
      if (rw) renderDataRows(rw, [['Temperature', Tval + ' °C'], ['Solution pH', pH.toFixed(1)], ['Native Fold %', Math.round(fold) + '%'], ['Conformation', state]]);
    }
    function upd() { Tval = parseFloat((tEl && tEl.value) || '37'); pH = parseFloat((pEl && pEl.value) || '7.4'); redrawAll(); }
    register(canvas, draw);
    bind(tEl, upd); bind(pEl, upd);
  })();

  /* 2. apbio-u2: Water Potential Ψ = Ψs + Ψp Osmosis Simulator */
  (function () {
    var canvas = document.getElementById('apbioU2Canvas'); if (!canvas) return;
    var cEl = document.getElementById('apbioU2C'), iEl = document.getElementById('apbioU2I'), pEl = document.getElementById('apbioU2Pp');
    var C = parseFloat((cEl && cEl.value) || '0.4'), iv = parseFloat((iEl && iEl.value) || '1'), Pp = parseFloat((pEl && pEl.value) || '3');
    wireDataToggle(document.getElementById('apbioU2DataBtn'), document.getElementById('apbioU2DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Tune C, i, and Ψp so net cell water potential Ψ approaches 0.0 bar (dynamic equilibrium with pure water).', ar: 'اضبط التركيز و i وضغط الامتلاء بحيث يقترب الجهد المائي الكلي من 0.0 بار.' },
        check: function () { return Math.abs(-iv * C * 0.0831 * 298 + Pp) < 1.2; }
      });
    }
    function draw(ctx, w, ht) {
      var Ps = -iv * C * 0.0831 * 298;
      var Psi = Ps + Pp;
      var flow = Psi < -0.5 ? 'Water enters cell (Turgid)' : (Psi > 0.5 ? 'Water exits cell (Plasmolysis)' : 'Dynamic Equilibrium');
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: -55, ymax: 18 }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(0, 0, 4, 0, AXIS, 1.5);
      P.segment(1, 0, 1, Ps, ROSE, 24); P.label(1, Ps - 4, 'Ψs=' + Ps.toFixed(1), INK, 'center');
      P.segment(2, 0, 2, Pp, TEAL, 24); P.label(2, Pp + 3, 'Ψp=' + Pp.toFixed(1), INK, 'center');
      P.segment(3, 0, 3, Psi, INDIGO, 24); P.label(3, Psi + (Psi >= 0 ? 3 : -4), 'Ψ=' + Psi.toFixed(1), INK, 'center');
      _set('apbioU2Ps', Ps.toFixed(2) + ' bar');
      _set('apbioU2Psi', Psi.toFixed(2) + ' bar');
      _set('apbioU2Flow', flow);
      var d = document.getElementById('apbioU2DataDesc'), rw = document.getElementById('apbioU2DataRows');
      if (d) d.textContent = 'Ψs = -iCRT = ' + Ps.toFixed(2) + ' bar, Ψp = +' + Pp.toFixed(1) + ' bar -> Ψ = ' + Psi.toFixed(2) + ' bar.';
      if (rw) renderDataRows(rw, [['Solute Potential Ψs', Ps.toFixed(2) + ' bar'], ['Pressure Potential Ψp', '+' + Pp.toFixed(1) + ' bar'], ['Total Water Potential Ψ', Psi.toFixed(2) + ' bar'], ['Net Osmotic Flow', flow]]);
    }
    function upd() { C = parseFloat((cEl && cEl.value) || '0.4'); iv = parseFloat((iEl && iEl.value) || '1'); Pp = parseFloat((pEl && pEl.value) || '3'); redrawAll(); }
    register(canvas, draw);
    bind(cEl, upd); bind(iEl, upd); bind(pEl, upd);
  })();

  /* 3. apbio-u3: Michaelis-Menten Enzyme Kinetics & Inhibition */
  (function () {
    var canvas = document.getElementById('apbioU3Canvas'); if (!canvas) return;
    var sEl = document.getElementById('apbioU3Sub'), iEl = document.getElementById('apbioU3Inh');
    var S = parseFloat((sEl && sEl.value) || '3'), inh = parseInt((iEl && iEl.value) || '0', 10);
    wireDataToggle(document.getElementById('apbioU3DataBtn'), document.getElementById('apbioU3DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select Noncompetitive Inhibition (mode = 2) to observe Vmax dropping by half while Km stays unchanged.', ar: 'اختر التثبيط غير التنافسي (mode = 2) لملاحظة انخفاض Vmax للنصف مع ثبات Km.' },
        check: function () { return inh === 2; }
      });
    }
    function draw(ctx, w, ht) {
      var Vmax = inh === 2 ? 50 : 100;
      var Km = inh === 1 ? 4.0 : 2.0;
      var vel = (Vmax * S) / (Km + S);
      var modeName = inh === 0 ? 'Uninhibited' : (inh === 1 ? 'Competitive (Km↑)' : 'Noncompetitive (Vmax↓)');
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 10.5, ymin: 0, ymax: 115 }, { l: 40, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (x) { return (100 * x) / (2.0 + x); }, LINE, 2);
      P.curve(function (x) { return (Vmax * x) / (Km + x); }, INDIGO, 2.5);
      P.dot(S, vel, TEAL, 7);
      P.label(Math.min(8.5, S + 0.4), vel + 7, 'v=' + vel.toFixed(1), TEAL, 'left');
      _set('apbioU3Vel', vel.toFixed(1) + ' μmol/s');
      _set('apbioU3Vmax', Vmax + ' μmol/s');
      _set('apbioU3Km', Km.toFixed(1) + ' mM (' + modeName + ')');
      var d = document.getElementById('apbioU3DataDesc'), rw = document.getElementById('apbioU3DataRows');
      if (d) d.textContent = modeName + ': at [S]=' + S.toFixed(1) + ' mM, v=' + vel.toFixed(1) + ' (Vmax=' + Vmax + ', Km=' + Km.toFixed(1) + ').';
      if (rw) renderDataRows(rw, [['Inhibition Mode', modeName], ['Velocity v', vel.toFixed(1) + ' μmol/s'], ['Apparent Vmax', Vmax + ' μmol/s'], ['Apparent Km', Km.toFixed(1) + ' mM']]);
    }
    function upd() { S = parseFloat((sEl && sEl.value) || '3'); inh = parseInt((iEl && iEl.value) || '0', 10); redrawAll(); }
    register(canvas, draw);
    bind(sEl, upd); bind(iEl, upd);
  })();

  /* 4. apbio-u4: Phosphorylation Signal Amplification Cascade */
  (function () {
    var canvas = document.getElementById('apbioU4Canvas'); if (!canvas) return;
    var sEl = document.getElementById('apbioU4Steps'), gEl = document.getElementById('apbioU4Gain');
    var steps = parseInt((sEl && sEl.value) || '3', 10), gain = parseInt((gEl && gEl.value) || '5', 10);
    wireDataToggle(document.getElementById('apbioU4DataBtn'), document.getElementById('apbioU4DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Build a cascade achieving at least 1,000x total molecular amplification.', ar: 'كوّن شلال إشارة يحقق تضخيماً لا يقل عن 1,000 ضعف.' },
        check: function () { return Math.pow(gain, steps) >= 1000; }
      });
    }
    function draw(ctx, w, ht) {
      var amp = Math.pow(gain, steps);
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: steps + 1, ymin: 0, ymax: Math.log10(Math.max(10, amp)) + 1 }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      for (var i = 1; i <= steps; i++) {
        var val = Math.pow(gain, i);
        var lg = Math.log10(val);
        P.segment(i, 0, i, lg, i === steps ? TEAL : INDIGO, 22);
        P.label(i, lg + 0.35, '10^' + lg.toFixed(1), INK, 'center');
      }
      _set('apbioU4Amp', amp.toLocaleString() + 'x');
      _set('apbioU4Time', (steps * 0.4).toFixed(1) + ' s');
      _set('apbioU4Off', 'Protein Phosphatase');
      var d = document.getElementById('apbioU4DataDesc'), rw = document.getElementById('apbioU4DataRows');
      if (d) d.textContent = steps + ' kinase steps x ' + gain + ' gain/step yields ' + amp.toLocaleString() + 'x cellular output.';
      if (rw) renderDataRows(rw, [['Kinase Tiers', String(steps)], ['Gain per Tier', gain + 'x'], ['Total Amplification', amp.toLocaleString() + 'x'], ['Reset Enzyme', 'Phosphatase']]);
    }
    function upd() { steps = parseInt((sEl && sEl.value) || '3', 10); gain = parseInt((gEl && gEl.value) || '5', 10); redrawAll(); }
    register(canvas, draw);
    bind(sEl, upd); bind(gEl, upd);
  })();

  /* 5. apbio-u5: Mendelian Chi-Square Goodness-of-Fit (3:1 Cross, n=100) */
  (function () {
    var canvas = document.getElementById('apbioU5Canvas'); if (!canvas) return;
    var dEl = document.getElementById('apbioU5Dom');
    var obsDom = parseInt((dEl && dEl.value) || '72', 10);
    wireDataToggle(document.getElementById('apbioU5DataBtn'), document.getElementById('apbioU5DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Move observed dominant count until χ² exceeds critical value 3.84 (reject H0 at p=0.05).', ar: 'غيّر عدد الصفة السائدة الملاحظة حتى تتجاوز χ² القيمة الحرجة 3.84 لرفض الفرضية الصفرية.' },
        check: function () { var r = 100 - obsDom; return Math.pow(obsDom - 75, 2) / 75 + Math.pow(r - 25, 2) / 25 > 3.84; }
      });
    }
    function draw(ctx, w, ht) {
      var obsRec = 100 - obsDom;
      var chi2 = Math.pow(obsDom - 75, 2) / 75 + Math.pow(obsRec - 25, 2) / 25;
      var dec = chi2 > 3.84 ? 'Reject H0 (p < 0.05)' : 'Fail to Reject H0';
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 5, ymin: 0, ymax: 105 }, { l: 40, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(1.1, 0, 1.1, obsDom, INDIGO, 22); P.label(1.1, obsDom + 4, 'Obs D ' + obsDom, INK, 'center');
      P.segment(1.9, 0, 1.9, 75, LINE, 22); P.label(1.9, 79, 'Exp 75', MUTED, 'center');
      P.segment(3.1, 0, 3.1, obsRec, TEAL, 22); P.label(3.1, obsRec + 4, 'Obs r ' + obsRec, INK, 'center');
      P.segment(3.9, 0, 3.9, 25, LINE, 22); P.label(3.9, 29, 'Exp 25', MUTED, 'center');
      _set('apbioU5Chi', chi2.toFixed(2));
      _set('apbioU5Crit', '3.84 (df=1)');
      _set('apbioU5Dec', dec);
      var d = document.getElementById('apbioU5DataDesc'), rw = document.getElementById('apbioU5DataRows');
      if (d) d.textContent = 'Observed ' + obsDom + ':' + obsRec + ' vs expected 75:25 yields χ² = ' + chi2.toFixed(2) + ' (' + dec + ').';
      if (rw) renderDataRows(rw, [['Observed (Dom/Rec)', obsDom + ' / ' + obsRec], ['Expected (3:1)', '75 / 25'], ['Chi-Square χ²', chi2.toFixed(2)], ['Decision (p=0.05)', dec]]);
    }
    function upd() { obsDom = parseInt((dEl && dEl.value) || '72', 10); redrawAll(); }
    register(canvas, draw);
    bind(dEl, upd);
  })();

  /* 6. apbio-u6: E. coli lac Operon Dual Control Simulator */
  (function () {
    var canvas = document.getElementById('apbioU6Canvas'); if (!canvas) return;
    var lEl = document.getElementById('apbioU6Lac'), gEl = document.getElementById('apbioU6Glu');
    var lac = parseInt((lEl && lEl.value) || '1', 10), glu = parseInt((gEl && gEl.value) || '0', 10);
    wireDataToggle(document.getElementById('apbioU6DataBtn'), document.getElementById('apbioU6DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Achieve MAXIMUM lacZYA transcription (Lactose = 1, Glucose = 0 -> high cAMP-CAP).', ar: 'حقق أقصى معدل نسخ لأوبيرون اللاكتوز (لاكتوز = 1، غلوكوز = 0).' },
        check: function () { return lac === 1 && glu === 0; }
      });
    }
    function draw(ctx, w, ht) {
      var rep = lac === 1 ? 'Inactive (Off Operator)' : 'Bound to Operator';
      var cap = glu === 0 ? 'cAMP-CAP Bound (High)' : 'Low cAMP (Unbound)';
      var rate = lac === 0 ? 5 : (glu === 0 ? 100 : 25);
      var rateLbl = rate === 100 ? 'Maximum (100%)' : (rate === 25 ? 'Basal Low (25%)' : 'OFF (<5%)');
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: 120 }, { l: 40, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(1.2, 0, 1.2, glu === 0 ? 90 : 15, AMBER2, 24); P.label(1.2, (glu === 0 ? 90 : 15) + 6, 'cAMP', INK, 'center');
      P.segment(2.8, 0, 2.8, rate, rate === 100 ? TEAL : (rate === 25 ? INDIGO : ROSE), 28); P.label(2.8, rate + 6, 'lacZYA ' + rate + '%', INK, 'center');
      _set('apbioU6Rep', rep);
      _set('apbioU6Cap', cap);
      _set('apbioU6Rate', rateLbl);
      var d = document.getElementById('apbioU6DataDesc'), rw = document.getElementById('apbioU6DataRows');
      if (d) d.textContent = 'Lactose=' + lac + ', Glucose=' + glu + ' -> Repressor: ' + rep + '; Transcription: ' + rateLbl + '.';
      if (rw) renderDataRows(rw, [['Repressor State', rep], ['cAMP-CAP Activator', cap], ['mRNA Output', rateLbl], ['Operon Type', 'Inducible Catabolic']]);
    }
    function upd() { lac = parseInt((lEl && lEl.value) || '1', 10); glu = parseInt((gEl && gEl.value) || '0', 10); redrawAll(); }
    register(canvas, draw);
    bind(lEl, upd); bind(gEl, upd);
  })();

  /* 7. apbio-u7: Hardy-Weinberg Equilibrium Allele & Genotype Frequencies */
  (function () {
    var canvas = document.getElementById('apbioU7Canvas'); if (!canvas) return;
    var qEl = document.getElementById('apbioU7Q2');
    var q2Pct = parseFloat((qEl && qEl.value) || '16');
    wireDataToggle(document.getElementById('apbioU7DataBtn'), document.getElementById('apbioU7DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Set q² = 25% so p = q = 0.50 and heterozygote carriers 2pq peak at 50%.', ar: 'اضبط q² = 25% ليكون p = q = 0.50 وتصل نسبة حاملي الصفة المتخالفة 2pq إلى ذروتها 50%.' },
        check: function () { return Math.abs(q2Pct - 25) <= 1; }
      });
    }
    function draw(ctx, w, ht) {
      var q2 = q2Pct / 100, q = Math.sqrt(q2), p = 1 - q, p2 = p * p, het = 2 * p * q;
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: 1.05 }, { l: 40, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(1, 0, 1, p2, INDIGO, 26); P.label(1, p2 + 0.05, 'p²=' + (p2 * 100).toFixed(1) + '%', INK, 'center');
      P.segment(2, 0, 2, het, TEAL, 26); P.label(2, het + 0.05, '2pq=' + (het * 100).toFixed(1) + '%', INK, 'center');
      P.segment(3, 0, 3, q2, ROSE, 26); P.label(3, q2 + 0.05, 'q²=' + (q2 * 100).toFixed(1) + '%', INK, 'center');
      _set('apbioU7Q', q.toFixed(2));
      _set('apbioU7P', p.toFixed(2));
      _set('apbioU7Het', (het * 100).toFixed(1) + '%');
      var d = document.getElementById('apbioU7DataDesc'), rw = document.getElementById('apbioU7DataRows');
      if (d) d.textContent = 'From q²=' + q2Pct + '%: q=' + q.toFixed(2) + ', p=' + p.toFixed(2) + ', heterozygotes 2pq=' + (het * 100).toFixed(1) + '%.';
      if (rw) renderDataRows(rw, [['Recessive Allele q', q.toFixed(2)], ['Dominant Allele p', p.toFixed(2)], ['Homozygous Dom p²', (p2 * 100).toFixed(1) + '%'], ['Heterozygotes 2pq', (het * 100).toFixed(1) + '%']]);
    }
    function upd() { q2Pct = parseFloat((qEl && qEl.value) || '16'); redrawAll(); }
    register(canvas, draw);
    bind(qEl, upd);
  })();

  /* 8. apbio-u8: Logistic Population Growth dN/dt = rN(K-N)/K */
  (function () {
    var canvas = document.getElementById('apbioU8Canvas'); if (!canvas) return;
    var rEl = document.getElementById('apbioU8R'), kEl = document.getElementById('apbioU8K'), nEl = document.getElementById('apbioU8N');
    var r = parseFloat((rEl && rEl.value) || '0.4'), Kv = parseFloat((kEl && kEl.value) || '600'), N = parseFloat((nEl && nEl.value) || '300');
    wireDataToggle(document.getElementById('apbioU8DataBtn'), document.getElementById('apbioU8DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Set population N = K/2 (half carrying capacity) to maximize growth rate dN/dt.', ar: 'اضبط حجم الجماعة عند نصف السعة الاستيعابية (N = K/2) لتعظيم معدل النمو dN/dt.' },
        check: function () { return Math.abs(N - Kv / 2) <= 25; }
      });
    }
    function draw(ctx, w, ht) {
      var rate = r * N * ((Kv - N) / Kv);
      var maxR = Math.max(20, r * Kv / 4);
      var trend = N < Kv - 15 ? 'Growing toward K' : (N > Kv + 15 ? 'Overshoot -> Declining' : 'At Carrying Capacity K');
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 1050, ymin: -maxR * 0.6, ymax: maxR * 1.25 }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(0, 0, 1050, 0, AXIS, 1.5);
      P.curve(function (x) { return r * x * ((Kv - x) / Kv); }, INDIGO, 2.5);
      P.dot(N, rate, rate >= 0 ? TEAL : ROSE, 7);
      P.label(Math.min(900, Math.max(120, N)), rate + maxR * 0.14, 'dN/dt=' + rate.toFixed(1), INK, 'center');
      _set('apbioU8Rate', rate.toFixed(1) + ' /yr');
      _set('apbioU8Frac', Math.round((N / Kv) * 100) + '% of K');
      _set('apbioU8Trend', trend);
      var d = document.getElementById('apbioU8DataDesc'), rw = document.getElementById('apbioU8DataRows');
      if (d) d.textContent = 'Logistic rate dN/dt = ' + r.toFixed(2) + '(' + N + ')(1-' + N + '/' + Kv + ') = ' + rate.toFixed(1) + ' ind/yr.';
      if (rw) renderDataRows(rw, [['Carrying Capacity K', String(Kv)], ['Current Size N', String(N)], ['Growth Rate dN/dt', rate.toFixed(1) + ' /yr'], ['Trend', trend]]);
    }
    function upd() { r = parseFloat((rEl && rEl.value) || '0.4'); Kv = parseFloat((kEl && kEl.value) || '600'); N = parseFloat((nEl && nEl.value) || '300'); redrawAll(); }
    register(canvas, draw);
    bind(rEl, upd); bind(kEl, upd); bind(nEl, upd);
  })();
})(window.ClipExplorers);
