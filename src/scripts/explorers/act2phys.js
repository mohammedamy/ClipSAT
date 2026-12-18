/* Interactive explorers for /act2phys/ & /ar/act2phys/ (ACT Subject Test — Physics). */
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

  /* 1. act2phys-kinematics-vectors: Horizontal Tabletop Launch Trajectory */
  (function () {
    var canvas = document.getElementById('act2physKinCanvas'); if (!canvas) return;
    var hEl = document.getElementById('act2physKinH'), vEl = document.getElementById('act2physKinVx');
    var H = parseFloat((hEl && hEl.value) || '1.25'), vx = parseFloat((vEl && vEl.value) || '3'), g = 10;
    wireDataToggle(document.getElementById('act2physKinDataBtn'), document.getElementById('act2physKinDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Drop from H = 1.25 m with vx = 5.0 m/s to land at exactly x = 2.50 m.', ar: 'أطلق الجسم من ارتفاع 1.25 m بسرعة 5.0 m/s ليسقط عند مسافة أفقية 2.50 m.' },
        check: function () { return Math.abs(H - 1.25) < 0.1 && Math.abs(vx - 5) < 0.2; }
      });
    }
    function draw(ctx, w, ht) {
      var t = Math.sqrt((2 * H) / g), xLand = vx * t, vy = g * t;
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: Math.max(5.5, xLand * 1.2), ymin: 0, ymax: 3.6 }, { l: 40, r: 16, t: 14, b: 26 }); P.clear(); P.grid();
      P.curve(function (x) {
        if (x < 0 || x > xLand) return NaN;
        var dt = x / vx;
        return H - 0.5 * g * dt * dt;
      }, INDIGO, 2.5);
      P.dot(xLand, 0, TEAL, 7);
      P.label(xLand, 0.25, 'x=' + xLand.toFixed(2) + ' m', INK, 'center');
      _set('act2physKinT', t.toFixed(2) + ' s');
      _set('act2physKinX', xLand.toFixed(2) + ' m');
      _set('act2physKinVy', vy.toFixed(2) + ' m/s');
      var d = document.getElementById('act2physKinDataDesc'), rw = document.getElementById('act2physKinDataRows');
      if (d) d.textContent = 'Horizontal launch H=' + H.toFixed(2) + 'm, vx=' + vx.toFixed(1) + 'm/s lands at ' + xLand.toFixed(2) + 'm in ' + t.toFixed(2) + 's.';
      if (rw) renderDataRows(rw, [['Table Height H', H.toFixed(2) + ' m'], ['Drop Time t', t.toFixed(2) + ' s'], ['Landing Distance x', xLand.toFixed(2) + ' m'], ['Final Vertical Speed vy', vy.toFixed(2) + ' m/s']]);
    }
    function upd() { H = parseFloat(hEl ? hEl.value : '1.25'); vx = parseFloat(vEl ? vEl.value : '3'); redrawAll(); }
    register(canvas, draw);
    if (hEl) hEl.addEventListener('input', upd);
    if (vEl) vEl.addEventListener('input', upd);
  })();

  /* 2. act2phys-forces-rotational: Angular Momentum Clutch (L = I * omega) */
  (function () {
    var canvas = document.getElementById('act2physRotCanvas'); if (!canvas) return;
    var i1El = document.getElementById('act2physRotI1'), i2El = document.getElementById('act2physRotI2');
    var I1 = parseFloat((i1El && i1El.value) || '6'), I2 = parseFloat((i2El && i2El.value) || '3'), w1 = 12;
    wireDataToggle(document.getElementById('act2physRotDataBtn'), document.getElementById('act2physRotDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Match dropped disk inertia I2 = I1 so final angular speed halves to 6.00 rad/s (-50.0% KE).', ar: 'اجعل عزم القصور للقرص الساقط مساوياً للأول (I2 = I1) ليهبط التردد الزاوي للنصف.' },
        check: function () { return Math.abs(I1 - I2) < 0.1 && I2 > 0; }
      });
    }
    function draw(ctx, w, ht) {
      var L = I1 * w1, wf = L / (I1 + I2), keDrop = ((wf / w1) - 1) * 100;
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: 14 }, { l: 40, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.segment(1.2, 0, 1.2, w1, INDIGO, 24);
      P.segment(2.8, 0, 2.8, wf, TEAL, 24);
      P.label(1.2, w1 + 0.5, 'ω1=' + w1 + ' rad/s', INK, 'center');
      P.label(2.8, wf + 0.5, 'ωf=' + wf.toFixed(2) + ' rad/s', INK, 'center');
      _set('act2physRotWf', wf.toFixed(2) + ' rad/s');
      _set('act2physRotL', L.toFixed(1) + ' kg·m²/s');
      _set('act2physRotKe', keDrop.toFixed(1) + '%');
      var d = document.getElementById('act2physRotDataDesc'), rw = document.getElementById('act2physRotDataRows');
      if (d) d.textContent = 'Conserving L=' + L.toFixed(1) + ' kg·m^2/s across (I1+I2)=' + (I1 + I2) + ' gives ωf=' + wf.toFixed(2) + ' rad/s.';
      if (rw) renderDataRows(rw, [['Initial / Added Inertia', I1 + ' / ' + I2 + ' kg·m²'], ['Conserved Angular Momentum', L.toFixed(1) + ' kg·m²/s'], ['Final ωf', wf.toFixed(2) + ' rad/s'], ['Rotational KE Change', keDrop.toFixed(1) + '%']]);
    }
    function upd() { I1 = parseFloat(i1El ? i1El.value : '6'); I2 = parseFloat(i2El ? i2El.value : '3'); redrawAll(); }
    register(canvas, draw);
    if (i1El) i1El.addEventListener('input', upd);
    if (i2El) i2El.addEventListener('input', upd);
  })();

  /* 3. act2phys-work-energy-oscillations: SHM Elastic Potential vs Kinetic Energy Split */
  (function () {
    var canvas = document.getElementById('act2physOscCanvas'); if (!canvas) return;
    var aEl = document.getElementById('act2physOscA'), xEl = document.getElementById('act2physOscX');
    var A = parseFloat((aEl && aEl.value) || '20'), x = parseFloat((xEl && xEl.value) || '10');
    wireDataToggle(document.getElementById('act2physOscDataBtn'), document.getElementById('act2physOscDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Find displacement x ≈ 0.707 A (e.g. A=20, x=14) where Elastic Potential matches Kinetic Energy (50% / 50%).', ar: 'اضبط الإزاحة x ≈ 0.71 A لتتساوى الطاقة الكامنة مع الحركية بنسبة 50% لكل منهما.' },
        check: function () { return Math.abs(Math.min(x, A) / A - 0.707) < 0.04; }
      });
    }
    function draw(ctx, w, ht) {
      var xc = Math.min(x, A), ratio = xc / A, uPct = ratio * ratio * 100, kPct = 100 - uPct, vRel = Math.sqrt(Math.max(0, 1 - ratio * ratio));
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 1.05, ymin: 0, ymax: 110 }, { l: 40, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.curve(function (r) { return r * r * 100; }, AMBER2, 2.3);
      P.curve(function (r) { return (1 - r * r) * 100; }, TEAL, 2.3);
      P.dot(ratio, uPct, AMBER2, 6); P.dot(ratio, kPct, TEAL, 6);
      P.label(ratio, Math.min(98, Math.max(uPct, kPct) + 6), 'U=' + uPct.toFixed(1) + '% / K=' + kPct.toFixed(1) + '%', INK, 'center');
      _set('act2physOscU', uPct.toFixed(1) + '%');
      _set('act2physOscK', kPct.toFixed(1) + '%');
      _set('act2physOscV', vRel.toFixed(3));
      var d = document.getElementById('act2physOscDataDesc'), rw = document.getElementById('act2physOscDataRows');
      if (d) d.textContent = 'At x=' + xc + 'cm of amplitude A=' + A + 'cm: U=' + uPct.toFixed(1) + '%, K=' + kPct.toFixed(1) + '%, v/vmax=' + vRel.toFixed(3) + '.';
      if (rw) renderDataRows(rw, [['Amplitude / Displacement', A + ' cm / ' + xc + ' cm'], ['Potential U / E_tot', uPct.toFixed(1) + '%'], ['Kinetic K / E_tot', kPct.toFixed(1) + '%'], ['Speed Fraction v/vmax', vRel.toFixed(3)]]);
    }
    function upd() { A = parseFloat(aEl ? aEl.value : '20'); x = parseFloat(xEl ? xEl.value : '10'); redrawAll(); }
    register(canvas, draw);
    if (aEl) aEl.addEventListener('input', upd);
    if (xEl) xEl.addEventListener('input', upd);
  })();

  /* 4. act2phys-waves-sound-light: Two-Polarizer Malus Law Simulator */
  (function () {
    var canvas = document.getElementById('act2physOptCanvas'); if (!canvas) return;
    var iEl = document.getElementById('act2physOptI0'), aEl = document.getElementById('act2physOptAng');
    var I0 = parseFloat((iEl && iEl.value) || '100'), ang = parseFloat((aEl && aEl.value) || '60');
    wireDataToggle(document.getElementById('act2physOptDataBtn'), document.getElementById('act2physOptDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Cross polarizers at θ = 90 deg to extinguish final intensity I2 to 0.0%.', ar: 'اضبط زاوية المستقطب عند 90 درجة لحجب شدة الضوء النافذ كلياً (0.0%).' },
        check: function () { return ang >= 89; }
      });
    }
    function draw(ctx, w, ht) {
      var I1 = 0.5 * I0, c = Math.cos(ang * Math.PI / 180), I2 = I1 * c * c, pct = (I2 / I0) * 100;
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 95, ymin: 0, ymax: 55 }, { l: 42, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.curve(function (deg) { var cs = Math.cos(deg * Math.PI / 180); return 50 * cs * cs; }, INDIGO, 2.5);
      P.dot(ang, pct, TEAL, 7);
      P.label(Math.min(82, Math.max(12, ang)), pct + 3.5, pct.toFixed(1) + '% of I0', INK, 'center');
      _set('act2physOptI1', I1.toFixed(1) + ' W/m²');
      _set('act2physOptI2', I2.toFixed(1) + ' W/m²');
      _set('act2physOptPct', pct.toFixed(1) + '%');
      var d = document.getElementById('act2physOptDataDesc'), rw = document.getElementById('act2physOptDataRows');
      if (d) d.textContent = 'Unpolarized I0=' + I0 + ' -> I1=' + I1.toFixed(1) + ' -> at ' + ang + ' deg I2=' + I2.toFixed(1) + ' W/m^2 (' + pct.toFixed(1) + '%).';
      if (rw) renderDataRows(rw, [['Incident I0', I0 + ' W/m²'], ['After Pol 1 (I1)', I1.toFixed(1) + ' W/m²'], ['After Pol 2 (I2)', I2.toFixed(1) + ' W/m²'], ['Net Transmitted %', pct.toFixed(1) + '%']]);
    }
    function upd() { I0 = parseFloat(iEl ? iEl.value : '100'); ang = parseFloat(aEl ? aEl.value : '60'); redrawAll(); }
    register(canvas, draw);
    if (iEl) iEl.addEventListener('input', upd);
    if (aEl) aEl.addEventListener('input', upd);
  })();

  /* 5. act2phys-electrostatics-dc: RC Capacitor Charging Curve (V_bat = 12 V) */
  (function () {
    var canvas = document.getElementById('act2physDcCanvas'); if (!canvas) return;
    var rEl = document.getElementById('act2physDcR'), cEl = document.getElementById('act2physDcC');
    var R = parseFloat((rEl && rEl.value) || '4'), C = parseFloat((cEl && cEl.value) || '250'), Vbat = 12;
    wireDataToggle(document.getElementById('act2physDcDataBtn'), document.getElementById('act2physDcDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Tune R and C to give Time Constant τ = 0.50 s so capacitor exceeds 86% charge at t = 1.0 s.', ar: 'اضبط R و C لتحقيق ثابت زمني τ = 0.50 s فيتجاوز الشحن 86% عند t = 1.0 s.' },
        check: function () { return Math.abs((R * C) / 1000 - 0.5) < 0.06; }
      });
    }
    function draw(ctx, w, ht) {
      var tau = (R * C) / 1000, i0 = Vbat / R, v1 = Vbat * (1 - Math.exp(-1 / tau)), pct1 = (v1 / Vbat) * 100;
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 5, ymin: 0, ymax: 13.5 }, { l: 40, r: 16, t: 14, b: 26 }); P.clear(); P.grid();
      P.curve(function (t) { return Vbat * (1 - Math.exp(-t / tau)); }, INDIGO, 2.5);
      P.hline(Vbat, MUTED, [4, 4]);
      P.dot(tau, Vbat * 0.6321, TEAL, 6);
      P.dot(1, v1, AMBER2, 6);
      P.label(1.1, Math.min(12.2, v1 + 0.8), 'V(1s)=' + v1.toFixed(2) + 'V', INK, 'left');
      _set('act2physDcTau', tau.toFixed(2) + ' s');
      _set('act2physDcI0', i0.toFixed(2) + ' mA');
      _set('act2physDcV1', v1.toFixed(2) + ' V (' + pct1.toFixed(1) + '%)');
      var d = document.getElementById('act2physDcDataDesc'), rw = document.getElementById('act2physDcDataRows');
      if (d) d.textContent = 'R=' + R + ' kΩ, C=' + C + ' μF gives τ=' + tau.toFixed(2) + 's, initial I0=' + i0.toFixed(2) + ' mA.';
      if (rw) renderDataRows(rw, [['Time Constant τ = RC', tau.toFixed(2) + ' s'], ['Initial Current I0', i0.toFixed(2) + ' mA'], ['V_C at t = 1.0 s', v1.toFixed(2) + ' V (' + pct1.toFixed(1) + '%)'], ['Supply EMF', '12.0 V']]);
    }
    function upd() { R = parseFloat(rEl ? rEl.value : '4'); C = parseFloat(cEl ? cEl.value : '250'); redrawAll(); }
    register(canvas, draw);
    if (rEl) rEl.addEventListener('input', upd);
    if (cEl) cEl.addEventListener('input', upd);
  })();

  /* 6. act2phys-electromagnetism: Mass Spectrometer Isotope Cyclotron Radius */
  (function () {
    var canvas = document.getElementById('act2physEmCanvas'); if (!canvas) return;
    var bEl = document.getElementById('act2physEmB'), vEl = document.getElementById('act2physEmV');
    var B = parseFloat((bEl && bEl.value) || '0.5'), V = parseFloat((vEl && vEl.value) || '2');
    wireDataToggle(document.getElementById('act2physEmDataBtn'), document.getElementById('act2physEmDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Increase magnetic field B to 1.0 T at V = 2.0 kV to halve radii and tighten isotope detector spot.', ar: 'ارفع شدة المجال المغناطيسي إلى 1.0 T لتقليص نصف قطر الانحراف إلى النصف.' },
        check: function () { return B >= 0.95 && Math.abs(V - 2) < 0.2; }
      });
    }
    function draw(ctx, w, ht) {
      var r1 = 5.0 * Math.sqrt(V / 2) / (B / 0.5), r2 = r1 * (5.83 / 5.0), sep = 2 * (r2 - r1);
      var xMax = Math.max(18, Math.ceil(r2 * 2.4));
      var P = new Plot(ctx, w, ht, { xmin: -1, xmax: xMax, ymin: 0, ymax: xMax * 0.6 }, { l: 38, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.curve(function (x) {
        if (x < 0 || x > 2 * r1) return NaN;
        return Math.sqrt(Math.max(0, r1 * r1 - (x - r1) * (x - r1)));
      }, INDIGO, 2.3);
      P.curve(function (x) {
        if (x < 0 || x > 2 * r2) return NaN;
        return Math.sqrt(Math.max(0, r2 * r2 - (x - r2) * (x - r2)));
      }, TEAL, 2.3);
      P.dot(2 * r1, 0, INDIGO, 6); P.dot(2 * r2, 0, TEAL, 6);
      P.label(r2, r2 * 0.55, 'Δx=' + sep.toFixed(2) + ' cm', INK, 'center');
      _set('act2physEmR1', r1.toFixed(1) + ' cm');
      _set('act2physEmR2', r2.toFixed(2) + ' cm');
      _set('act2physEmSep', sep.toFixed(2) + ' cm');
      var d = document.getElementById('act2physEmDataDesc'), rw = document.getElementById('act2physEmDataRows');
      if (d) d.textContent = 'B=' + B.toFixed(1) + ' T, V=' + V.toFixed(1) + ' kV separates isotope beam by ' + sep.toFixed(2) + ' cm.';
      if (rw) renderDataRows(rw, [['Magnetic Field B', B.toFixed(2) + ' T'], ['Light Isotope r1', r1.toFixed(2) + ' cm'], ['Heavy Isotope r2', r2.toFixed(2) + ' cm'], ['Detector Separation 2Δr', sep.toFixed(2) + ' cm']]);
    }
    function upd() { B = parseFloat(bEl ? bEl.value : '0.5'); V = parseFloat(vEl ? vEl.value : '2'); redrawAll(); }
    register(canvas, draw);
    if (bEl) bEl.addEventListener('input', upd);
    if (vEl) vEl.addEventListener('input', upd);
  })();

  /* 7. act2phys-thermodynamics-matter: PV Rectangular Cycle Work & Efficiency */
  (function () {
    var canvas = document.getElementById('act2physThmCanvas'); if (!canvas) return;
    var pEl = document.getElementById('act2physThmDp'), vEl = document.getElementById('act2physThmDv');
    var Dp = parseFloat((pEl && pEl.value) || '150'), Dv = parseFloat((vEl && vEl.value) || '4');
    wireDataToggle(document.getElementById('act2physThmDataBtn'), document.getElementById('act2physThmDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Produce W = 1,000 J or more of PV cycle work (e.g. ΔP >= 200 kPa and ΔV >= 5 L).', ar: 'أنتج شغلاً دورياً 1000 J فأكثر بزيادة تغير الضغط والحجم.' },
        check: function () { return Dp * Dv >= 1000; }
      });
    }
    function draw(ctx, w, ht) {
      var W = Dp * Dv, eta = Math.min(55, 10 + 0.1 * Dp), qh = W / (eta / 100), qc = qh - W;
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 14, ymin: 0, ymax: 320 }, { l: 42, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      var v0 = 2, p0 = 50;
      P.polygon([[v0, p0], [v0 + Dv, p0], [v0 + Dv, p0 + Dp], [v0, p0 + Dp]], INDIGO, 'rgba(79,70,229,0.16)');
      P.label(v0 + Dv / 2, p0 + Dp / 2, 'W=' + Math.round(W) + ' J', INK, 'center');
      _set('act2physThmW', Math.round(W) + ' J');
      _set('act2physThmEta', eta.toFixed(1) + '%');
      _set('act2physThmQc', Math.round(qc) + ' J');
      var d = document.getElementById('act2physThmDataDesc'), rw = document.getElementById('act2physThmDataRows');
      if (d) d.textContent = 'PV loop ΔP=' + Dp + ' kPa × ΔV=' + Dv + ' L produces ' + Math.round(W) + ' J work at ' + eta.toFixed(1) + '% efficiency.';
      if (rw) renderDataRows(rw, [['Pressure Span ΔP', Dp + ' kPa'], ['Volume Span ΔV', Dv + ' L'], ['Net Work W', Math.round(W) + ' J'], ['Heat Exhausted QC', Math.round(qc) + ' J']]);
    }
    function upd() { Dp = parseFloat(pEl ? pEl.value : '150'); Dv = parseFloat(vEl ? vEl.value : '4'); redrawAll(); }
    register(canvas, draw);
    if (pEl) pEl.addEventListener('input', upd);
    if (vEl) vEl.addEventListener('input', upd);
  })();

  /* 8. act2phys-quantum-atomic: Radioactive Decay with Background Subtraction */
  (function () {
    var canvas = document.getElementById('act2physQntCanvas'); if (!canvas) return;
    var bEl = document.getElementById('act2physQntBg'), nEl = document.getElementById('act2physQntN');
    var Bg = parseFloat((bEl && bEl.value) || '40'), nHalf = parseInt((nEl && nEl.value) || '2', 10), N0 = 800;
    wireDataToggle(document.getElementById('act2physQntDataBtn'), document.getElementById('act2physQntDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Advance to n = 4 half-lives and inspect how constant background skews uncorrected raw detector counts.', ar: 'انتقل إلى 4 أعمار نصف لترى أثر إشعاع الخلفية الثابت على القراءة الخام للعداد.' },
        check: function () { return nHalf === 4; }
      });
    }
    function draw(ctx, w, ht) {
      var net = N0 / Math.pow(2, nHalf), raw = net + Bg, den = Math.pow(2, nHalf), pct = (100 / den).toFixed(2).replace(/\.?0+$/, '');
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4.5, ymin: 0, ymax: 950 }, { l: 44, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.curve(function (t) { return N0 * Math.pow(0.5, t) + Bg; }, AMBER2, 2.3);
      P.curve(function (t) { return N0 * Math.pow(0.5, t); }, INDIGO, 2.3);
      P.hline(Bg, ROSE, [4, 4]);
      P.dot(nHalf, raw, AMBER2, 6); P.dot(nHalf, net, TEAL, 6);
      P.label(Math.min(3.8, nHalf + 0.15), raw + 35, 'Raw ' + Math.round(raw) + ' / Net ' + Math.round(net), INK, 'left');
      _set('act2physQntNet', Math.round(net) + ' cpm');
      _set('act2physQntRaw', Math.round(raw) + ' cpm');
      _set('act2physQntFrac', '1 / ' + den + ' (' + pct + '%)');
      var d = document.getElementById('act2physQntDataDesc'), rw = document.getElementById('act2physQntDataRows');
      if (d) d.textContent = 'After ' + nHalf + ' half-lives (Bg=' + Bg + ' cpm): Net=' + Math.round(net) + ' cpm, Raw=' + Math.round(raw) + ' cpm.';
      if (rw) renderDataRows(rw, [['Half-Lives Elapsed', String(nHalf)], ['True Net Activity', Math.round(net) + ' cpm'], ['Uncorrected Raw', Math.round(raw) + ' cpm'], ['Remaining Fraction', '1 / ' + den + ' (' + pct + '%)']]);
    }
    function upd() { Bg = parseFloat(bEl ? bEl.value : '40'); nHalf = parseInt(nEl ? nEl.value : '2', 10); redrawAll(); }
    register(canvas, draw);
    if (bEl) bEl.addEventListener('input', upd);
    if (nEl) nEl.addEventListener('input', upd);
  })();
})(window.CSExplorerKit);
