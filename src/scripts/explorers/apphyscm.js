/* Interactive explorers for /apphyscm/ & /ar/apphyscm/ (AP Physics C: Mechanics — 8 Chapters). */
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

  /* 1. apphyscm-u1: Calculus Kinematics x(t) = t^3 - b t^2 */
  (function () {
    var canvas = document.getElementById('apphyscmU1Canvas'); if (!canvas) return;
    var tEl = document.getElementById('apphyscmU1T'), bEl = document.getElementById('apphyscmU1B');
    var tv = parseFloat((tEl && tEl.value) || '2'), bv = parseFloat((bEl && bEl.value) || '3');
    wireDataToggle(document.getElementById('apphyscmU1DataBtn'), document.getElementById('apphyscmU1DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Locate the nonzero turning point t = 2b/3 where velocity v(t) = 3t² - 2bt vanishes.', ar: 'حدّد نقطة الانقلاب t = 2b/3 حيث تنعدم السرعة اللحظية v(t) = 0.' },
        check: function () { return Math.abs(tv - (2 * bv) / 3) <= 0.2; }
      });
    }
    function draw(ctx, w, ht) {
      var x = tv * tv * tv - bv * tv * tv;
      var v = 3 * tv * tv - 2 * bv * tv;
      var a = 6 * tv - 2 * bv;
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4.2, ymin: -20, ymax: 35 }, { l: 40, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(0, 0, 4.2, 0, AXIS, 1.5);
      P.curve(function (t) { return t * t * t - bv * t * t; }, INDIGO, 2.5);
      P.curve(function (t) { return 3 * t * t - 2 * bv * t; }, TEAL, 2);
      P.dot(tv, Math.max(-19, Math.min(34, x)), ROSE, 6);
      P.dot(tv, Math.max(-19, Math.min(34, v)), TEAL, 6);
      _set('apphyscmU1X', x.toFixed(2) + ' m');
      _set('apphyscmU1V', v.toFixed(2) + ' m/s');
      _set('apphyscmU1A', a.toFixed(2) + ' m/s²');
      var d = document.getElementById('apphyscmU1DataDesc'), rw = document.getElementById('apphyscmU1DataRows');
      if (d) d.textContent = 'x(t)=t³-' + bv + 't² at t=' + tv.toFixed(1) + ' s: x=' + x.toFixed(2) + ', v=' + v.toFixed(2) + ', a=' + a.toFixed(2) + '.';
      if (rw) renderDataRows(rw, [['Position x(t)', x.toFixed(2) + ' m'], ['Velocity dx/dt', v.toFixed(2) + ' m/s'], ['Accel d²x/dt²', a.toFixed(2) + ' m/s²'], ['Turning Point 2b/3', ((2 * bv) / 3).toFixed(2) + ' s']]);
    }
    function upd() { tv = parseFloat((tEl && tEl.value) || '2'); bv = parseFloat((bEl && bEl.value) || '3'); redrawAll(); }
    register(canvas, draw);
    bind(tEl, upd); bind(bEl, upd);
  })();

  /* 2. apphyscm-u2: Linear Viscous Drag Differential Equation m dv/dt = mg - bv */
  (function () {
    var canvas = document.getElementById('apphyscmU2Canvas'); if (!canvas) return;
    var mEl = document.getElementById('apphyscmU2M'), bEl = document.getElementById('apphyscmU2B');
    var m = parseFloat((mEl && mEl.value) || '4'), b = parseFloat((bEl && bEl.value) || '2'), g = 10;
    wireDataToggle(document.getElementById('apphyscmU2DataBtn'), document.getElementById('apphyscmU2DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Set m and b so terminal speed v_T = mg/b equals 20.0 m/s (τ = m/b = 2.0 s).', ar: 'اضبط m و b لتساوي السرعة الحدية v_T = mg/b قيمة 20.0 m/s.' },
        check: function () { return Math.abs((m * g) / b - 20) <= 1; }
      });
    }
    function draw(ctx, w, ht) {
      var vt = (m * g) / b, tau = m / b;
      var xMax = Math.max(6, tau * 5);
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: xMax, ymin: 0, ymax: Math.max(25, vt * 1.2) }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(0, vt, xMax, vt, LINE, 1.5);
      P.curve(function (t) { return vt * (1 - Math.exp(-t / tau)); }, INDIGO, 2.5);
      P.dot(tau, vt * 0.632, TEAL, 6); P.label(tau + xMax * 0.04, vt * 0.56, 'τ=' + tau.toFixed(2) + 's', TEAL, 'left');
      _set('apphyscmU2Vt', vt.toFixed(1) + ' m/s');
      _set('apphyscmU2Tau', tau.toFixed(2) + ' s');
      _set('apphyscmU2A0', g.toFixed(1) + ' m/s²');
      var d = document.getElementById('apphyscmU2DataDesc'), rw = document.getElementById('apphyscmU2DataRows');
      if (d) d.textContent = 'm=' + m + ' kg, b=' + b + ' kg/s -> v_T=' + vt.toFixed(1) + ' m/s, time constant τ=' + tau.toFixed(2) + ' s.';
      if (rw) renderDataRows(rw, [['Terminal Speed v_T', vt.toFixed(1) + ' m/s'], ['Time Constant m/b', tau.toFixed(2) + ' s'], ['Initial Accel a(0)', '10.0 m/s²'], ['v at t = τ', (vt * 0.632).toFixed(1) + ' m/s']]);
    }
    function upd() { m = parseFloat((mEl && mEl.value) || '4'); b = parseFloat((bEl && bEl.value) || '2'); redrawAll(); }
    register(canvas, draw);
    bind(mEl, upd); bind(bEl, upd);
  })();

  /* 3. apphyscm-u3: Potential Energy Well U(x) = x^4 - 2x^2 + 1 and F = -dU/dx */
  (function () {
    var canvas = document.getElementById('apphyscmU3Canvas'); if (!canvas) return;
    var eEl = document.getElementById('apphyscmU3E'), xEl = document.getElementById('apphyscmU3X');
    var E = parseFloat((eEl && eEl.value) || '3'), x = parseFloat((xEl && xEl.value) || '1');
    wireDataToggle(document.getElementById('apphyscmU3DataBtn'), document.getElementById('apphyscmU3DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Place particle at x = ±1.0 m (stable equilibrium minimum) where F = -dU/dx = 0 and K is maximized.', ar: 'ضع الجسيم عند x = ±1.0 m (موضع الاتزان المستقر) حيث F = 0 والطاقة الحركية عظمى.' },
        check: function () { return Math.abs(Math.abs(x) - 1) <= 0.12; }
      });
    }
    function Ufn(v) { return v * v * v * v - 2 * v * v + 1; }
    function draw(ctx, w, ht) {
      var U = Ufn(x), Kval = Math.max(0, E - U), F = -(4 * x * x * x - 4 * x);
      var P = new Plot(ctx, w, ht, { xmin: -2.1, xmax: 2.1, ymin: 0, ymax: 9 }, { l: 38, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(-2.1, E, 2.1, E, TEAL, 2);
      P.curve(function (v) { var y = Ufn(v); return y <= 9 ? y : NaN; }, INDIGO, 2.5);
      P.dot(x, Math.min(8.8, U), ROSE, 7);
      _set('apphyscmU3U', U.toFixed(2) + ' J');
      _set('apphyscmU3K', Kval.toFixed(2) + ' J');
      _set('apphyscmU3F', F.toFixed(2) + ' N');
      var d = document.getElementById('apphyscmU3DataDesc'), rw = document.getElementById('apphyscmU3DataRows');
      if (d) d.textContent = 'At x=' + x.toFixed(2) + ' m: U=' + U.toFixed(2) + ' J, K=' + Kval.toFixed(2) + ' J, F=-dU/dx=' + F.toFixed(2) + ' N.';
      if (rw) renderDataRows(rw, [['Potential U(x)', U.toFixed(2) + ' J'], ['Kinetic K = E - U', Kval.toFixed(2) + ' J'], ['Force F = -dU/dx', F.toFixed(2) + ' N'], ['Equilibrium Points', 'x = ±1 (stable), 0 (unstable)']]);
    }
    function upd() { E = parseFloat((eEl && eEl.value) || '3'); x = parseFloat((xEl && xEl.value) || '1'); redrawAll(); }
    register(canvas, draw);
    bind(eEl, upd); bind(xEl, upd);
  })();

  /* 4. apphyscm-u4: Continuous Mass Center-of-Mass λ(x) = c x^n */
  (function () {
    var canvas = document.getElementById('apphyscmU4Canvas'); if (!canvas) return;
    var nEl = document.getElementById('apphyscmU4N'), lEl = document.getElementById('apphyscmU4L');
    var n = parseInt((nEl && nEl.value) || '1', 10), L = parseFloat((lEl && lEl.value) || '3');
    wireDataToggle(document.getElementById('apphyscmU4DataBtn'), document.getElementById('apphyscmU4DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Set density power n = 1 (λ = cx) to confirm x_cm = (2/3)L.', ar: 'اضبط أس الكثافة n = 1 (كثافة خطية) للتحقق من أن x_cm = (2/3)L.' },
        check: function () { return n === 1; }
      });
    }
    function draw(ctx, w, ht) {
      var frac = (n + 1) / (n + 2), xcm = frac * L;
      var form = '(' + (n + 1) + '/' + (n + 2) + ')L';
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 6.4, ymin: 0, ymax: 1.25 }, { l: 38, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (x) { return x > L ? NaN : Math.pow(x / L, n); }, INDIGO, 2.5);
      P.segment(xcm, 0, xcm, 1.05, ROSE, 2.5);
      P.label(xcm, 1.12, 'x_cm=' + xcm.toFixed(2) + 'm', ROSE, 'center');
      _set('apphyscmU4Frac', frac.toFixed(3));
      _set('apphyscmU4Xcm', xcm.toFixed(2) + ' m');
      _set('apphyscmU4Form', form);
      var d = document.getElementById('apphyscmU4DataDesc'), rw = document.getElementById('apphyscmU4DataRows');
      if (d) d.textContent = 'Rod [0, ' + L + ' m] with λ(x) ∝ x^' + n + ' gives x_cm = ' + form + ' = ' + xcm.toFixed(2) + ' m.';
      if (rw) renderDataRows(rw, [['Density Power n', String(n)], ['Closed Formula', form], ['x_cm Position', xcm.toFixed(2) + ' m'], ['Fraction x_cm/L', frac.toFixed(3)]]);
    }
    function upd() { n = parseInt((nEl && nEl.value) || '1', 10); L = parseFloat((lEl && lEl.value) || '3'); redrawAll(); }
    register(canvas, draw);
    bind(nEl, upd); bind(lEl, upd);
  })();

  /* 5. apphyscm-u5: Parallel-Axis Theorem & Nonuniform Rod Inertia ∫x^2 λ(x) dx */
  (function () {
    var canvas = document.getElementById('apphyscmU5Canvas'); if (!canvas) return;
    var nEl = document.getElementById('apphyscmU5N'), dEl = document.getElementById('apphyscmU5D');
    var n = parseInt((nEl && nEl.value) || '0', 10), dShift = parseFloat((dEl && dEl.value) || '0.5');
    wireDataToggle(document.getElementById('apphyscmU5DataBtn'), document.getElementById('apphyscmU5DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Slide pivot offset d = 0.00 L (through center of mass) to minimize rotational inertia I.', ar: 'اضبط إزاحة المحور d = 0.00 L (عبر مركز الكتلة) لتقليل عزم القصور إلى قيمته الصغرى.' },
        check: function () { return dShift <= 0.05; }
      });
    }
    function draw(ctx, w, ht) {
      var xcmFrac = (n + 1) / (n + 2);
      var Iend = (n + 1) / (n + 3); // in ML^2
      var Icm = Iend - xcmFrac * xcmFrac;
      var Icur = Icm + dShift * dShift;
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 1.05, ymin: 0, ymax: 1.3 }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (d) { return Icm + d * d; }, INDIGO, 2.5);
      P.dot(dShift, Icur, TEAL, 7); P.label(Math.min(0.85, dShift + 0.04), Icur + 0.09, 'I=' + Icur.toFixed(3) + 'ML²', TEAL, 'left');
      _set('apphyscmU5Iend', Iend.toFixed(3) + ' ML²');
      _set('apphyscmU5Icm', Icm.toFixed(3) + ' ML²');
      _set('apphyscmU5Icur', Icur.toFixed(3) + ' ML²');
      var d = document.getElementById('apphyscmU5DataDesc'), rw = document.getElementById('apphyscmU5DataRows');
      if (d) d.textContent = 'λ∝x^' + n + ': I_end=' + Iend.toFixed(3) + ' ML², I_cm=' + Icm.toFixed(3) + ' ML², I(d)=' + Icur.toFixed(3) + ' ML².';
      if (rw) renderDataRows(rw, [['I about x=0', Iend.toFixed(3) + ' ML²'], ['Minimum I_cm', Icm.toFixed(3) + ' ML²'], ['Parallel-Axis I(d)', Icur.toFixed(3) + ' ML²'], ['Offset d/L', dShift.toFixed(2)]]);
    }
    function upd() { n = parseInt((nEl && nEl.value) || '0', 10); dShift = parseFloat((dEl && dEl.value) || '0.5'); redrawAll(); }
    register(canvas, draw);
    bind(nEl, upd); bind(dEl, upd);
  })();

  /* 6. apphyscm-u6: Rolling Incline Acceleration & Static Friction Threshold */
  (function () {
    var canvas = document.getElementById('apphyscmU6Canvas'); if (!canvas) return;
    var cEl = document.getElementById('apphyscmU6C'), tEl = document.getElementById('apphyscmU6Th');
    var c = parseFloat((cEl && cEl.value) || '0.5'), th = parseFloat((tEl && tEl.value) || '30'), g = 9.8;
    wireDataToggle(document.getElementById('apphyscmU6DataBtn'), document.getElementById('apphyscmU6DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Compare Solid Sphere (c=0.4) vs Hoop (c=1.0) to see the minimum μ_s needed to roll without slipping.', ar: 'قارن الكرة المصمتة (c=0.4) بالحلقة (c=1.0) لملاحظة أقل معامل احتكاك سكوني لازم للتدحرج.' },
        check: function () { return c >= 0.95; }
      });
    }
    function draw(ctx, w, ht) {
      var rad = th * Math.PI / 180;
      var a = (g * Math.sin(rad)) / (1 + c);
      var muMin = (c / (1 + c)) * Math.tan(rad);
      var vf = Math.sqrt(2 * a * 4); // 4 m ramp
      var P = new Plot(ctx, w, ht, { xmin: 10, xmax: 65, ymin: 0, ymax: 8 }, { l: 40, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (deg) { return (g * Math.sin(deg * Math.PI / 180)) / (1 + c); }, INDIGO, 2.5);
      P.dot(th, a, TEAL, 7); P.label(th, a + 0.55, 'a=' + a.toFixed(2) + ' m/s²', TEAL, 'center');
      _set('apphyscmU6A', a.toFixed(2) + ' m/s²');
      _set('apphyscmU6Mu', muMin.toFixed(3));
      _set('apphyscmU6Vf', vf.toFixed(2) + ' m/s');
      var d = document.getElementById('apphyscmU6DataDesc'), rw = document.getElementById('apphyscmU6DataRows');
      if (d) d.textContent = 'Shape c=' + c.toFixed(2) + ' on ' + th + '° ramp: a=' + a.toFixed(2) + ' m/s², μ_s,min=' + muMin.toFixed(3) + '.';
      if (rw) renderDataRows(rw, [['Acceleration a', a.toFixed(2) + ' m/s²'], ['Min Static μ_s', muMin.toFixed(3)], ['Speed after 4m', vf.toFixed(2) + ' m/s'], ['Shape Factor c', c.toFixed(2)]]);
    }
    function upd() { c = parseFloat((cEl && cEl.value) || '0.5'); th = parseFloat((tEl && tEl.value) || '30'); redrawAll(); }
    register(canvas, draw);
    bind(cEl, upd); bind(tEl, upd);
  })();

  /* 7. apphyscm-u7: Physical Pendulum Period T = 2π sqrt(I / mgd) */
  (function () {
    var canvas = document.getElementById('apphyscmU7Canvas'); if (!canvas) return;
    var lEl = document.getElementById('apphyscmU7L'), dEl = document.getElementById('apphyscmU7D');
    var L = parseFloat((lEl && lEl.value) || '1.5'), dFrac = parseFloat((dEl && dEl.value) || '0.5'), g = 9.8;
    wireDataToggle(document.getElementById('apphyscmU7DataBtn'), document.getElementById('apphyscmU7DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Tune pivot offset d/L near 0.29 (= 1/√12) to minimize the physical pendulum period T.', ar: 'اضبط موضع محور التعليق قرب d/L = 0.29 للحصول على أقل زمن دوري ممكن للبندول الفيزيائي.' },
        check: function () { return Math.abs(dFrac - 0.29) <= 0.04; }
      });
    }
    function draw(ctx, w, ht) {
      var dAbs = dFrac * L;
      var Leq = (L * L / 12 + dAbs * dAbs) / dAbs;
      var T = 2 * Math.PI * Math.sqrt(Leq / g);
      var om = (2 * Math.PI) / T;
      var P = new Plot(ctx, w, ht, { xmin: 0.08, xmax: 0.55, ymin: 0, ymax: 5.5 }, { l: 40, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (df) { var dd = df * L; return 2 * Math.PI * Math.sqrt(((L * L / 12 + dd * dd) / dd) / g); }, INDIGO, 2.5);
      P.dot(dFrac, Math.min(5.3, T), TEAL, 7); P.label(dFrac, Math.min(5.0, T + 0.38), 'T=' + T.toFixed(2) + 's', TEAL, 'center');
      _set('apphyscmU7T', T.toFixed(2) + ' s');
      _set('apphyscmU7Leq', Leq.toFixed(2) + ' m');
      _set('apphyscmU7W', om.toFixed(2) + ' rad/s');
      var d = document.getElementById('apphyscmU7DataDesc'), rw = document.getElementById('apphyscmU7DataRows');
      if (d) d.textContent = 'Uniform rod L=' + L + ' m pivoted at d=' + dAbs.toFixed(2) + ' m: L_eq=' + Leq.toFixed(2) + ' m, T=' + T.toFixed(2) + ' s.';
      if (rw) renderDataRows(rw, [['Period T', T.toFixed(2) + ' s'], ['Equiv Length I/(md)', Leq.toFixed(2) + ' m'], ['Angular Freq ω', om.toFixed(2) + ' rad/s'], ['Pivot Offset d/L', dFrac.toFixed(2)]]);
    }
    function upd() { L = parseFloat((lEl && lEl.value) || '1.5'); dFrac = parseFloat((dEl && dEl.value) || '0.5'); redrawAll(); }
    register(canvas, draw);
    bind(lEl, upd); bind(dEl, upd);
  })();

  /* 8. apphyscm-u8: Orbital Mechanics, Escape Speed & Kepler's Third Law */
  (function () {
    var canvas = document.getElementById('apphyscmU8Canvas'); if (!canvas) return;
    var rEl = document.getElementById('apphyscmU8R');
    var r = parseFloat((rEl && rEl.value) || '2'); // in Earth radii R_E
    wireDataToggle(document.getElementById('apphyscmU8DataBtn'), document.getElementById('apphyscmU8DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Move orbit to r = 4 R_E to confirm orbital speed halves and period increases by 8x (Kepler T² ∝ r³).', ar: 'حرّك المدار إلى r = 4 R_E للتحقق من أن السرعة تنخفض للنصف ويزداد الزمن الدوري 8 مرات.' },
        check: function () { return Math.abs(r - 4) <= 0.2; }
      });
    }
    function draw(ctx, w, ht) {
      var v0 = 7.91; // km/s at 1 R_E
      var vorb = v0 / Math.sqrt(r);
      var vesc = vorb * Math.SQRT2;
      var Tmin = 84.5 * Math.pow(r, 1.5); // minutes
      var P = new Plot(ctx, w, ht, { xmin: 0.8, xmax: 6.3, ymin: 0, ymax: 12 }, { l: 40, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (x) { return v0 / Math.sqrt(x); }, INDIGO, 2.5);
      P.curve(function (x) { return (v0 * Math.SQRT2) / Math.sqrt(x); }, AMBER2, 2);
      P.dot(r, vorb, TEAL, 7); P.label(r, vorb + 0.7, 'v_orb=' + vorb.toFixed(2), TEAL, 'center');
      _set('apphyscmU8Vorb', vorb.toFixed(2) + ' km/s');
      _set('apphyscmU8Vesc', vesc.toFixed(2) + ' km/s');
      _set('apphyscmU8T', (Tmin / 60).toFixed(2) + ' hr');
      var d = document.getElementById('apphyscmU8DataDesc'), rw = document.getElementById('apphyscmU8DataRows');
      if (d) d.textContent = 'At r=' + r.toFixed(1) + ' R_E: v_orb=' + vorb.toFixed(2) + ' km/s, v_esc=' + vesc.toFixed(2) + ' km/s, T=' + (Tmin / 60).toFixed(2) + ' hr.';
      if (rw) renderDataRows(rw, [['Orbital Radius', r.toFixed(1) + ' R_E'], ['Circular v_orb', vorb.toFixed(2) + ' km/s'], ['Escape v_esc = √2 v_orb', vesc.toFixed(2) + ' km/s'], ['Kepler Period T', (Tmin / 60).toFixed(2) + ' hr']]);
    }
    function upd() { r = parseFloat((rEl && rEl.value) || '2'); redrawAll(); }
    register(canvas, draw);
    bind(rEl, upd);
  })();
})(window.ClipExplorers);
