/* Interactive explorers for /apphyscem/ & /ar/apphyscem/ (AP Physics C: E&M — 8 Chapters). */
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

  /* 1. apphyscem-u1: Finite Charged Rod E-Field Integration vs Point-Charge Asymptote */
  (function () {
    var canvas = document.getElementById('apphyscemU1Canvas'); if (!canvas) return;
    var lEl = document.getElementById('apphyscemU1L'), dEl = document.getElementById('apphyscemU1D');
    var L = parseFloat((lEl && lEl.value) || '4'), dist = parseFloat((dEl && dEl.value) || '2');
    wireDataToggle(document.getElementById('apphyscemU1DataBtn'), document.getElementById('apphyscemU1DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Move probe far away (d >= 5 m, L <= 2 m) so finite-rod/point-charge ratio approaches 1.00.', ar: 'أبعد المجس (d >= 5 m و L <= 2 m) ليقترب مجال القضيب من مجال الشحنة النقطية (النسبة ≈ 1.00).' },
        check: function () { return dist / Math.sqrt(dist * dist + (L * L) / 4) >= 0.96; }
      });
    }
    function draw(ctx, w, ht) {
      var kQ = 90; // scaled N·m^2/C (Q = 10 nC)
      var Erod = kQ / (dist * Math.sqrt(dist * dist + (L * L) / 4));
      var Ept = kQ / (dist * dist);
      var ratio = Erod / Ept;
      var P = new Plot(ctx, w, ht, { xmin: 0.4, xmax: 6.2, ymin: 0, ymax: 120 }, { l: 40, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (x) { return Math.min(120, kQ / (x * x)); }, LINE, 2);
      P.curve(function (x) { return Math.min(120, kQ / (x * Math.sqrt(x * x + (L * L) / 4))); }, INDIGO, 2.5);
      P.dot(dist, Math.min(118, Erod), TEAL, 7);
      _set('apphyscemU1E', Erod.toFixed(1) + ' N/C');
      _set('apphyscemU1Pt', Ept.toFixed(1) + ' N/C');
      _set('apphyscemU1Ratio', ratio.toFixed(3));
      var d = document.getElementById('apphyscemU1DataDesc'), rw = document.getElementById('apphyscemU1DataRows');
      if (d) d.textContent = 'Rod L=' + L + ' m at perpendicular d=' + dist + ' m: E_rod=' + Erod.toFixed(1) + ' vs E_pt=' + Ept.toFixed(1) + ' N/C.';
      if (rw) renderDataRows(rw, [['Finite Rod E', Erod.toFixed(1) + ' N/C'], ['Point-Charge kQ/d²', Ept.toFixed(1) + ' N/C'], ['Asymptotic Ratio', ratio.toFixed(3)], ['Geometry L / d', L + ' m / ' + dist + ' m']]);
    }
    function upd() { L = parseFloat((lEl && lEl.value) || '4'); dist = parseFloat((dEl && dEl.value) || '2'); redrawAll(); }
    register(canvas, draw);
    bind(lEl, upd); bind(dEl, upd);
  })();

  /* 2. apphyscem-u2: Gauss's Law Radial Field Profile E(r) */
  (function () {
    var canvas = document.getElementById('apphyscemU2Canvas'); if (!canvas) return;
    var gEl = document.getElementById('apphyscemU2Geo'), rEl = document.getElementById('apphyscemU2R');
    var geo = (gEl && gEl.value) || 'sphere', r = parseFloat((rEl && rEl.value) || '1');
    wireDataToggle(document.getElementById('apphyscemU2DataBtn'), document.getElementById('apphyscemU2DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select Nonuniform Sphere (ρ ∝ r) and inspect r < R where E(r) scales quadratically as r².', ar: 'اختر الكرة غير المنتظمة (ρ ∝ r) وافحص الداخل (r < R) حيث يتناسب المجال مع r².' },
        check: function () { return geo === 'nonunif' && r < 1.0; }
      });
    }
    function Efn(x, mode) {
      if (mode === 'cyl') return x <= 1 ? x : 1 / x;
      if (mode === 'nonunif') return x <= 1 ? x * x : 1 / (x * x);
      return x <= 1 ? x : 1 / (x * x);
    }
    function qEnc(x, mode) {
      if (x >= 1) return 1.0;
      if (mode === 'cyl') return x * x;
      if (mode === 'nonunif') return Math.pow(x, 4);
      return Math.pow(x, 3);
    }
    function draw(ctx, w, ht) {
      var Ev = Efn(r, geo), qv = qEnc(r, geo);
      var reg = r < 0.98 ? (geo === 'nonunif' ? 'Inside: E ∝ r²' : 'Inside: E ∝ r') : (r <= 1.05 ? 'At Surface r = R (Peak)' : (geo === 'cyl' ? 'Outside: E ∝ 1/r' : 'Outside: E ∝ 1/r²'));
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 3.1, ymin: 0, ymax: 1.2 }, { l: 40, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(1, 0, 1, 1.1, LINE, 1.5);
      P.curve(function (x) { return x < 0.02 ? 0 : Efn(x, geo); }, INDIGO, 2.5);
      P.dot(r, Ev, TEAL, 7); P.label(Math.min(2.6, r + 0.1), Ev + 0.08, 'E=' + Ev.toFixed(2) + 'E0', TEAL, 'left');
      _set('apphyscemU2Qenc', (qv * 100).toFixed(1) + '% Q');
      _set('apphyscemU2E', Ev.toFixed(2) + ' E_surf');
      _set('apphyscemU2Regime', reg);
      var d = document.getElementById('apphyscemU2DataDesc'), rw = document.getElementById('apphyscemU2DataRows');
      if (d) d.textContent = 'Geometry=' + geo + ' at r/R=' + r.toFixed(2) + ': Q_enc=' + (qv * 100).toFixed(1) + '% Q, E=' + Ev.toFixed(2) + ' E_surf.';
      if (rw) renderDataRows(rw, [['Symmetry', geo], ['Radius r/R', r.toFixed(2)], ['Enclosed Q_enc', (qv * 100).toFixed(1) + '%'], ['Field Regime', reg]]);
    }
    function upd() { geo = (gEl && gEl.value) || 'sphere'; r = parseFloat((rEl && rEl.value) || '1'); redrawAll(); }
    register(canvas, draw);
    bind(gEl, upd); bind(rEl, upd);
  })();

  /* 3. apphyscem-u3: Charged Conducting Sphere Potential V(r) vs E(r) */
  (function () {
    var canvas = document.getElementById('apphyscemU3Canvas'); if (!canvas) return;
    var qEl = document.getElementById('apphyscemU3Q'), aEl = document.getElementById('apphyscemU3A');
    var Q = parseFloat((qEl && qEl.value) || '6'), a = parseFloat((aEl && aEl.value) || '1.5');
    wireDataToggle(document.getElementById('apphyscemU3DataBtn'), document.getElementById('apphyscemU3DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Shrink sphere radius a <= 0.8 m at high Q to verify V_center = V_surface = kQ/a while E_inside = 0.', ar: 'صغّر نصف القطر a <= 0.8 m للتحقق من تساوي الجهد داخل الموصل مع سطحه بينما المجال الداخلي صفر.' },
        check: function () { return a <= 0.8; }
      });
    }
    function draw(ctx, w, ht) {
      var Vs = (9 * Q) / a; // kV (for Q in μC, a in m)
      var Es = (9 * Q) / (a * a); // kV/m
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 6, ymin: 0, ymax: Math.max(80, Vs * 1.15) }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(a, 0, a, Vs, LINE, 1.5);
      P.curve(function (r) { return r <= a ? Vs : (9 * Q) / r; }, INDIGO, 2.5);
      P.dot(a, Vs, TEAL, 7); P.label(a + 0.15, Vs + 3, 'V(a)=' + Vs.toFixed(1) + ' kV', TEAL, 'left');
      _set('apphyscemU3Vs', Vs.toFixed(1) + ' kV');
      _set('apphyscemU3V0', Vs.toFixed(1) + ' kV (= V_surf)');
      _set('apphyscemU3E', '0 inside / ' + Es.toFixed(1) + ' kV/m out');
      var d = document.getElementById('apphyscemU3DataDesc'), rw = document.getElementById('apphyscemU3DataRows');
      if (d) d.textContent = 'Conducting sphere Q=' + Q + ' μC, a=' + a + ' m: equipotential V=' + Vs.toFixed(1) + ' kV for r <= a.';
      if (rw) renderDataRows(rw, [['Surface Potential V(a)', Vs.toFixed(1) + ' kV'], ['Center Potential V(0)', Vs.toFixed(1) + ' kV'], ['Inside Field E(r<a)', '0 V/m'], ['Surface Field E(a+)', Es.toFixed(1) + ' kV/m']]);
    }
    function upd() { Q = parseFloat((qEl && qEl.value) || '6'); a = parseFloat((aEl && aEl.value) || '1.5'); redrawAll(); }
    register(canvas, draw);
    bind(qEl, upd); bind(aEl, upd);
  })();

  /* 4. apphyscem-u4: Dielectric Insertion — Isolated (Const Q) vs Battery (Const V) */
  (function () {
    var canvas = document.getElementById('apphyscemU4Canvas'); if (!canvas) return;
    var kEl = document.getElementById('apphyscemU4K'), mEl = document.getElementById('apphyscemU4Mode');
    var kap = parseFloat((kEl && kEl.value) || '3'), mode = (mEl && mEl.value) || 'isolated';
    wireDataToggle(document.getElementById('apphyscemU4DataBtn'), document.getElementById('apphyscemU4DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Switch between Isolated (U drops by 1/κ) and Battery-Connected (U rises by κ) at κ >= 3.', ar: 'بدّل بين المعزول (تنخفض الطاقة إلى 1/κ) والمتصل بالبطارية (تزداد الطاقة بمقدار κ) عند κ >= 3.' },
        check: function () { return mode === 'battery' && kap >= 3; }
      });
    }
    function draw(ctx, w, ht) {
      var C0 = 10, V0 = 12, U0 = 0.5 * C0 * V0 * V0; // 720 μJ
      var C = kap * C0;
      var V = mode === 'isolated' ? V0 / kap : V0;
      var U = mode === 'isolated' ? U0 / kap : U0 * kap;
      var yMax = Math.max(4500, U * 1.15);
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: yMax }, { l: 44, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(1.2, 0, 1.2, U0, LINE, 26); P.label(1.2, U0 + yMax * 0.04, 'U0=' + U0 + ' μJ', MUTED, 'center');
      P.segment(2.8, 0, 2.8, U, mode === 'battery' ? TEAL : ROSE, 26); P.label(2.8, U + yMax * 0.04, 'U=' + U.toFixed(0) + ' μJ', INK, 'center');
      _set('apphyscemU4C', C.toFixed(0) + ' μF');
      _set('apphyscemU4V', V.toFixed(2) + ' V');
      _set('apphyscemU4U', U.toFixed(0) + ' μJ');
      var d = document.getElementById('apphyscemU4DataDesc'), rw = document.getElementById('apphyscemU4DataRows');
      if (d) d.textContent = 'Mode=' + mode + ', κ=' + kap + ': C=' + C + ' μF, V=' + V.toFixed(2) + ' V, U=' + U.toFixed(0) + ' μJ.';
      if (rw) renderDataRows(rw, [['Constraint Mode', mode === 'isolated' ? 'Isolated (Const Q)' : 'Battery (Const V)'], ['Capacitance κC0', C.toFixed(0) + ' μF'], ['Plate Voltage V', V.toFixed(2) + ' V'], ['Stored Energy U', U.toFixed(0) + ' μJ']]);
    }
    function upd() { kap = parseFloat((kEl && kEl.value) || '3'); mode = (mEl && mEl.value) || 'isolated'; redrawAll(); }
    register(canvas, draw);
    bind(kEl, upd); bind(mEl, upd);
  })();

  /* 5. apphyscem-u5: RC Differential Equation Transient I(t) & q(t) */
  (function () {
    var canvas = document.getElementById('apphyscemU5Canvas'); if (!canvas) return;
    var rEl = document.getElementById('apphyscemU5R'), cEl = document.getElementById('apphyscemU5C');
    var R = parseFloat((rEl && rEl.value) || '5'), C = parseFloat((cEl && cEl.value) || '100'), E = 10;
    wireDataToggle(document.getElementById('apphyscemU5DataBtn'), document.getElementById('apphyscemU5DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Tune R and C so RC time constant τ = 1.00 s (half-time t_50 = 0.693 s).', ar: 'اضبط R و C ليكون ثابت الزمن τ = 1.00 ثانية (زمن النصف 0.693 ثانية).' },
        check: function () { return Math.abs((R * 1000) * (C * 1e-6) - 1.0) <= 0.08; }
      });
    }
    function draw(ctx, w, ht) {
      var tau = (R * 1000) * (C * 1e-6), I0 = E / R, t50 = tau * Math.LN2;
      var xMax = Math.max(2, tau * 5);
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: xMax, ymin: 0, ymax: 1.15 }, { l: 38, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (t) { return 1 - Math.exp(-t / tau); }, INDIGO, 2.5);
      P.curve(function (t) { return Math.exp(-t / tau); }, ROSE, 2);
      P.dot(t50, 0.5, TEAL, 6); P.label(t50 + xMax * 0.04, 0.56, 't50=' + t50.toFixed(2) + 's', TEAL, 'left');
      _set('apphyscemU5Tau', tau.toFixed(2) + ' s');
      _set('apphyscemU5I0', I0.toFixed(2) + ' mA');
      _set('apphyscemU5T50', t50.toFixed(2) + ' s');
      var d = document.getElementById('apphyscemU5DataDesc'), rw = document.getElementById('apphyscemU5DataRows');
      if (d) d.textContent = 'R=' + R + ' kΩ, C=' + C + ' μF -> τ=' + tau.toFixed(2) + ' s, t_50=' + t50.toFixed(2) + ' s, I(0)=' + I0.toFixed(2) + ' mA.';
      if (rw) renderDataRows(rw, [['Time Constant τ', tau.toFixed(2) + ' s'], ['Initial Current I(0)', I0.toFixed(2) + ' mA'], ['Half-Charge Time', t50.toFixed(2) + ' s'], ['q(τ) / Q_max', '63.2%']]);
    }
    function upd() { R = parseFloat((rEl && rEl.value) || '5'); C = parseFloat((cEl && cEl.value) || '100'); redrawAll(); }
    register(canvas, draw);
    bind(rEl, upd); bind(cEl, upd);
  })();

  /* 6. apphyscem-u6: Ampère's Law Solid Cylindrical Wire B(r) */
  (function () {
    var canvas = document.getElementById('apphyscemU6Canvas'); if (!canvas) return;
    var iEl = document.getElementById('apphyscemU6I'), rEl = document.getElementById('apphyscemU6R');
    var Itot = parseFloat((iEl && iEl.value) || '10'), r = parseFloat((rEl && rEl.value) || '1');
    wireDataToggle(document.getElementById('apphyscemU6DataBtn'), document.getElementById('apphyscemU6DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Move radial probe to r = 1.0 R (wire surface) where magnetic field B(r) reaches its maximum.', ar: 'حرّك المجس إلى سطح السلك (r = 1.0 R) حيث يبلغ المجال المغناطيسي قيمته العظمى.' },
        check: function () { return Math.abs(r - 1.0) <= 0.08; }
      });
    }
    function draw(ctx, w, ht) {
      var Ienc = r < 1 ? Itot * r * r : Itot;
      var Bsurf = 2 * Itot; // μT scaled for R = 10 cm (mu0 I / 2pi R = 2e-7 I / 0.1 = 2 I μT)
      var B = r <= 1 ? Bsurf * r : Bsurf / r;
      var reg = r < 0.98 ? 'Inside Wire (B ∝ r)' : (r <= 1.05 ? 'At Surface r = R (Peak)' : 'Outside Wire (B ∝ 1/r)');
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 3.1, ymin: 0, ymax: Math.max(45, Bsurf * 1.15) }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(1, 0, 1, Bsurf * 1.05, LINE, 1.5);
      P.curve(function (x) { return x <= 1 ? Bsurf * x : Bsurf / x; }, INDIGO, 2.5);
      P.dot(r, B, TEAL, 7); P.label(Math.min(2.6, r + 0.1), B + 2.5, 'B=' + B.toFixed(1) + ' μT', TEAL, 'left');
      _set('apphyscemU6Ienc', Ienc.toFixed(2) + ' A');
      _set('apphyscemU6B', B.toFixed(1) + ' μT');
      _set('apphyscemU6Regime', reg);
      var d = document.getElementById('apphyscemU6DataDesc'), rw = document.getElementById('apphyscemU6DataRows');
      if (d) d.textContent = 'Solid wire I=' + Itot + ' A at r/R=' + r.toFixed(2) + ': I_enc=' + Ienc.toFixed(2) + ' A, B=' + B.toFixed(1) + ' μT.';
      if (rw) renderDataRows(rw, [['Enclosed Current I_enc', Ienc.toFixed(2) + ' A'], ['Magnetic Field B', B.toFixed(1) + ' μT'], ['Surface Peak B(R)', Bsurf.toFixed(1) + ' μT'], ['Regime', reg]]);
    }
    function upd() { Itot = parseFloat((iEl && iEl.value) || '10'); r = parseFloat((rEl && rEl.value) || '1'); redrawAll(); }
    register(canvas, draw);
    bind(iEl, upd); bind(rEl, upd);
  })();

  /* 7. apphyscem-u7: RL Circuit Growth I(t) = (ε/R)(1 - e^(-t/τ)) */
  (function () {
    var canvas = document.getElementById('apphyscemU7Canvas'); if (!canvas) return;
    var lEl = document.getElementById('apphyscemU7L'), rEl = document.getElementById('apphyscemU7R');
    var L = parseFloat((lEl && lEl.value) || '4'), R = parseFloat((rEl && rEl.value) || '8'), E = 24;
    wireDataToggle(document.getElementById('apphyscemU7DataBtn'), document.getElementById('apphyscemU7DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Tune L and R so inductive time constant τ = L/R >= 2.0 s (slow magnetic-flux buildup).', ar: 'اضبط L و R ليكون ثابت الزمن الحثي τ = L/R >= 2.0 ثانية.' },
        check: function () { return L / R >= 2.0; }
      });
    }
    function draw(ctx, w, ht) {
      var tau = L / R, Imax = E / R, UL = 0.5 * L * Imax * Imax;
      var xMax = Math.max(2, tau * 5);
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: xMax, ymin: 0, ymax: Math.max(4, Imax * 1.2) }, { l: 40, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(0, Imax, xMax, Imax, LINE, 1.5);
      P.curve(function (t) { return Imax * (1 - Math.exp(-t / tau)); }, INDIGO, 2.5);
      P.dot(tau, Imax * 0.632, TEAL, 6); P.label(tau + xMax * 0.04, Imax * 0.56, 'τ=' + tau.toFixed(2) + 's', TEAL, 'left');
      _set('apphyscemU7Tau', tau.toFixed(2) + ' s');
      _set('apphyscemU7Imax', Imax.toFixed(2) + ' A');
      _set('apphyscemU7UL', UL.toFixed(1) + ' J');
      var d = document.getElementById('apphyscemU7DataDesc'), rw = document.getElementById('apphyscemU7DataRows');
      if (d) d.textContent = '24 V RL circuit (L=' + L + ' H, R=' + R + ' Ω): τ=' + tau.toFixed(2) + ' s, I_max=' + Imax.toFixed(2) + ' A, U_L=' + UL.toFixed(1) + ' J.';
      if (rw) renderDataRows(rw, [['Time Constant L/R', tau.toFixed(2) + ' s'], ['Steady Current ε/R', Imax.toFixed(2) + ' A'], ['Stored U_L = ½LI²', UL.toFixed(1) + ' J'], ['Initial dI/dt = ε/L', (E / L).toFixed(2) + ' A/s']]);
    }
    function upd() { L = parseFloat((lEl && lEl.value) || '4'); R = parseFloat((rEl && rEl.value) || '8'); redrawAll(); }
    register(canvas, draw);
    bind(lEl, upd); bind(rEl, upd);
  })();

  /* 8. apphyscem-u8: Ideal LC Tank Oscillation & Maxwell Displacement Current */
  (function () {
    var canvas = document.getElementById('apphyscemU8Canvas'); if (!canvas) return;
    var lEl = document.getElementById('apphyscemU8L'), cEl = document.getElementById('apphyscemU8C');
    var L = parseFloat((lEl && lEl.value) || '4'), C = parseFloat((cEl && cEl.value) || '9'); // mH, μF -> sqrt(LC) in ms/1000
    wireDataToggle(document.getElementById('apphyscemU8DataBtn'), document.getElementById('apphyscemU8DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Set L = 4 and C = 9 (or L = 1, C = 4) to inspect exact rational ω = 1/√(LC).', ar: 'اضبط L = 4 و C = 9 لفحص التردد الزاوي الدقيق ω = 1/√(LC).' },
        check: function () { return (L === 4 && C === 9) || (L === 1 && C === 4); }
      });
    }
    function draw(ctx, w, ht) {
      var om = 1 / Math.sqrt(L * C); // scaled rad/s (L in H, C in F)
      var T = (2 * Math.PI) / om, f = 1 / T;
      var xMax = Math.max(4, T * 2);
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: xMax, ymin: -1.2, ymax: 1.2 }, { l: 38, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(0, 0, xMax, 0, AXIS, 1.5);
      P.curve(function (t) { return Math.cos(om * t); }, INDIGO, 2.5);
      P.curve(function (t) { return -Math.sin(om * t); }, TEAL, 2);
      P.dot(T, 1, ROSE, 6); P.label(T, 1.07, 'T=' + T.toFixed(1) + 's', ROSE, 'center');
      _set('apphyscemU8W', om.toFixed(3) + ' rad/s');
      _set('apphyscemU8F', f.toFixed(3) + ' Hz');
      _set('apphyscemU8T', T.toFixed(2) + ' s');
      var d = document.getElementById('apphyscemU8DataDesc'), rw = document.getElementById('apphyscemU8DataRows');
      if (d) d.textContent = 'LC tank (L=' + L + ' H, C=' + C + ' F): ω=' + om.toFixed(3) + ' rad/s, T=' + T.toFixed(2) + ' s (q and I are 90° out of phase).';
      if (rw) renderDataRows(rw, [['Angular Freq ω', om.toFixed(3) + ' rad/s'], ['Frequency f', f.toFixed(3) + ' Hz'], ['Period T = 2π√(LC)', T.toFixed(2) + ' s'], ['Phase Shift (q vs I)', '90° (π/2 rad)']]);
    }
    function upd() { L = parseFloat((lEl && lEl.value) || '4'); C = parseFloat((cEl && cEl.value) || '9'); redrawAll(); }
    register(canvas, draw);
    bind(lEl, upd); bind(cEl, upd);
  })();
})(window.CSExplorerKit);
