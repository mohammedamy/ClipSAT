/* Interactive explorers for /apphys1/ & /ar/apphys1/ (AP Physics 1 — 8 CED Units incl. Fluids). */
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

  /* 1. apphys1-u1: 2D Projectile Motion */
  (function () {
    var canvas = document.getElementById('apphys1U1Canvas'); if (!canvas) return;
    var vEl = document.getElementById('apphys1U1V'), aEl = document.getElementById('apphys1U1A');
    var v0 = parseFloat((vEl && vEl.value) || '20'), ang = parseFloat((aEl && aEl.value) || '45'), g = 9.8;
    wireDataToggle(document.getElementById('apphys1U1DataBtn'), document.getElementById('apphys1U1DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Set launch angle to 45° to achieve maximum level-ground horizontal range.', ar: 'اضبط زاوية الإطلاق عند 45° لتحقيق أقصى مدى أفقي.' },
        check: function () { return Math.abs(ang - 45) < 1; }
      });
    }
    function draw(ctx, w, ht) {
      var rad = ang * Math.PI / 180, vx = v0 * Math.cos(rad), vy = v0 * Math.sin(rad);
      var tF = (2 * vy) / g, H = (vy * vy) / (2 * g), R = vx * tF;
      var xMax = Math.max(50, Math.ceil((v0 * v0) / g * 1.1)), yMax = Math.max(25, Math.ceil(H * 1.25));
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: xMax, ymin: 0, ymax: yMax }, { l: 42, r: 16, t: 16, b: 26 });
      P.clear(); P.grid();
      P.curve(function (x) { return (x < 0 || x > R) ? NaN : x * Math.tan(rad) - (g * x * x) / (2 * vx * vx); }, INDIGO, 2.5);
      P.dot(R / 2, H, TEAL, 6); P.label(R / 2, H + yMax * 0.06, 'H=' + H.toFixed(1) + 'm', INK, 'center');
      P.dot(R, 0, AMBER2, 6);
      _set('apphys1U1T', tF.toFixed(2) + ' s');
      _set('apphys1U1H', H.toFixed(1) + ' m');
      _set('apphys1U1R', R.toFixed(1) + ' m');
      var d = document.getElementById('apphys1U1DataDesc'), rw = document.getElementById('apphys1U1DataRows');
      if (d) d.textContent = 'v0=' + v0 + ' m/s @ ' + ang + '°: T=' + tF.toFixed(2) + ' s, H=' + H.toFixed(1) + ' m, R=' + R.toFixed(1) + ' m.';
      if (rw) renderDataRows(rw, [['Flight Time', tF.toFixed(2) + ' s'], ['Max Height H', H.toFixed(1) + ' m'], ['Range R', R.toFixed(1) + ' m'], ['Launch vx/vy', vx.toFixed(1) + ' / ' + vy.toFixed(1) + ' m/s']]);
    }
    function upd() { v0 = parseFloat((vEl && vEl.value) || '20'); ang = parseFloat((aEl && aEl.value) || '45'); redrawAll(); }
    register(canvas, draw);
    bind(vEl, upd); bind(aEl, upd);
  })();

  /* 2. apphys1-u2: Inclined Plane Free-Body Dynamics */
  (function () {
    var canvas = document.getElementById('apphys1U2Canvas'); if (!canvas) return;
    var aEl = document.getElementById('apphys1U2Ang'), mEl = document.getElementById('apphys1U2Mu');
    var ang = parseFloat((aEl && aEl.value) || '30'), mu = parseFloat((mEl && mEl.value) || '0.2'), m = 10, g = 9.8;
    wireDataToggle(document.getElementById('apphys1U2DataBtn'), document.getElementById('apphys1U2DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Adjust angle and friction μ until downslope acceleration drops to 0.00 m/s².', ar: 'اضبط زاوية الميل والاحتكاك μ حتى تصبح العجلة 0.00 m/s².' },
        check: function () { return Math.sin(ang * Math.PI / 180) <= mu * Math.cos(ang * Math.PI / 180) + 0.01; }
      });
    }
    function draw(ctx, w, ht) {
      var rad = ang * Math.PI / 180, fn = m * g * Math.cos(rad), fPar = m * g * Math.sin(rad), ff = Math.min(fPar, mu * fn);
      var acc = Math.max(0, (fPar - mu * fn) / m);
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: 110 }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(1, 0, 1, fn, INDIGO, 22); P.label(1, fn + 4, 'FN=' + fn.toFixed(1) + 'N', INK, 'center');
      P.segment(2, 0, 2, fPar, AMBER2, 22); P.label(2, fPar + 4, 'mg sinθ=' + fPar.toFixed(1) + 'N', INK, 'center');
      P.segment(3, 0, 3, ff, ROSE, 22); P.label(3, ff + 4, 'f=' + ff.toFixed(1) + 'N', INK, 'center');
      _set('apphys1U2Fn', fn.toFixed(1) + ' N');
      _set('apphys1U2Ff', ff.toFixed(1) + ' N');
      _set('apphys1U2Acc', acc.toFixed(2) + ' m/s²');
      var d = document.getElementById('apphys1U2DataDesc'), rw = document.getElementById('apphys1U2DataRows');
      if (d) d.textContent = '10 kg block at θ=' + ang + '° (μ=' + mu.toFixed(2) + '): FN=' + fn.toFixed(1) + ' N, a=' + acc.toFixed(2) + ' m/s².';
      if (rw) renderDataRows(rw, [['Normal FN', fn.toFixed(1) + ' N'], ['mg sinθ', fPar.toFixed(1) + ' N'], ['Friction f', ff.toFixed(1) + ' N'], ['Acceleration a', acc.toFixed(2) + ' m/s²']]);
    }
    function upd() { ang = parseFloat((aEl && aEl.value) || '30'); mu = parseFloat((mEl && mEl.value) || '0.2'); redrawAll(); }
    register(canvas, draw);
    bind(aEl, upd); bind(mEl, upd);
  })();

  /* 3. apphys1-u3: Work-Energy Bar Chart with Thermal Dissipation */
  (function () {
    var canvas = document.getElementById('apphys1U3Canvas'); if (!canvas) return;
    var hEl = document.getElementById('apphys1U3H'), lEl = document.getElementById('apphys1U3Loss');
    var h = parseFloat((hEl && hEl.value) || '10'), lossPct = parseFloat((lEl && lEl.value) || '10'), m = 2, g = 10;
    wireDataToggle(document.getElementById('apphys1U3DataBtn'), document.getElementById('apphys1U3DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Set friction loss to 0% to verify full conservation U_g -> K_f.', ar: 'اضبط فقد الاحتكاك عند 0% للتحقق من حفظ الطاقة الميكانيكية بالكامل.' },
        check: function () { return lossPct === 0; }
      });
    }
    function draw(ctx, w, ht) {
      var E0 = m * g * h, eth = E0 * (lossPct / 100), kf = E0 - eth, vf = Math.sqrt((2 * kf) / m);
      var yMax = Math.max(450, Math.ceil(E0 * 1.15));
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: yMax }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(1, 0, 1, E0, INDIGO, 24); P.label(1, E0 + yMax * 0.04, 'U0=' + Math.round(E0) + 'J', INK, 'center');
      P.segment(2, 0, 2, kf, TEAL, 24); P.label(2, kf + yMax * 0.04, 'Kf=' + Math.round(kf) + 'J', INK, 'center');
      P.segment(3, 0, 3, eth, ROSE, 24); P.label(3, eth + yMax * 0.04, 'Eth=' + Math.round(eth) + 'J', INK, 'center');
      _set('apphys1U3E0', Math.round(E0) + ' J');
      _set('apphys1U3Kf', Math.round(kf) + ' J');
      _set('apphys1U3Vf', vf.toFixed(2) + ' m/s');
      var d = document.getElementById('apphys1U3DataDesc'), rw = document.getElementById('apphys1U3DataRows');
      if (d) d.textContent = '2 kg dropped from h=' + h + ' m with ' + lossPct + '% loss reaches vf=' + vf.toFixed(2) + ' m/s.';
      if (rw) renderDataRows(rw, [['Initial Energy U0', Math.round(E0) + ' J'], ['Final Kinetic Kf', Math.round(kf) + ' J'], ['Thermal Eth', Math.round(eth) + ' J'], ['Final Speed vf', vf.toFixed(2) + ' m/s']]);
    }
    function upd() { h = parseFloat((hEl && hEl.value) || '10'); lossPct = parseFloat((lEl && lEl.value) || '10'); redrawAll(); }
    register(canvas, draw);
    bind(hEl, upd); bind(lEl, upd);
  })();

  /* 4. apphys1-u4: 1D Collisions & Center-of-Mass Conservation */
  (function () {
    var canvas = document.getElementById('apphys1U4Canvas'); if (!canvas) return;
    var m1El = document.getElementById('apphys1U4M1'), m2El = document.getElementById('apphys1U4M2'), eEl = document.getElementById('apphys1U4El');
    var m1 = parseFloat((m1El && m1El.value) || '2'), m2 = parseFloat((m2El && m2El.value) || '4'), el = parseInt((eEl && eEl.value) || '0', 10), v1 = 6;
    wireDataToggle(document.getElementById('apphys1U4DataBtn'), document.getElementById('apphys1U4DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Toggle Elastic Mode (el = 1) with equal masses m1 = m2 to see complete momentum & KE transfer.', ar: 'فعّل التصادم المرن (el = 1) مع تساوي الكتلتين لملاحظة الانتقال الكامل للسرعة والطاقة.' },
        check: function () { return el === 1 && m1 === m2; }
      });
    }
    function draw(ctx, w, ht) {
      var vcm = (m1 * v1) / (m1 + m2);
      var ki = 0.5 * m1 * v1 * v1;
      var v1f = el === 1 ? ((m1 - m2) / (m1 + m2)) * v1 : vcm;
      var v2f = el === 1 ? ((2 * m1) / (m1 + m2)) * v1 : vcm;
      var kf = 0.5 * m1 * v1f * v1f + 0.5 * m2 * v2f * v2f;
      var keRet = Math.round((kf / ki) * 100);
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: Math.max(120, ki * 1.2) }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(1.2, 0, 1.2, ki, INDIGO, 26); P.label(1.2, ki + 5, 'Ki=' + ki.toFixed(0) + 'J', INK, 'center');
      P.segment(2.8, 0, 2.8, kf, el === 1 ? TEAL : AMBER2, 26); P.label(2.8, kf + 5, 'Kf=' + kf.toFixed(0) + 'J', INK, 'center');
      _set('apphys1U4Vcm', vcm.toFixed(2) + ' m/s');
      _set('apphys1U4Vf', el === 1 ? ('v1=' + v1f.toFixed(1) + ', v2=' + v2f.toFixed(1)) : (vcm.toFixed(2) + ' m/s'));
      _set('apphys1U4Ke', keRet + '% retained');
      var d = document.getElementById('apphys1U4DataDesc'), rw = document.getElementById('apphys1U4DataRows');
      if (d) d.textContent = (el === 1 ? 'Elastic' : 'Inelastic') + ' collision: v_cm=' + vcm.toFixed(2) + ' m/s, KE retained=' + keRet + '%.';
      if (rw) renderDataRows(rw, [['Mode', el === 1 ? 'Elastic' : 'Completely Inelastic'], ['v_cm (Invariant)', vcm.toFixed(2) + ' m/s'], ['Post Velocities', v1f.toFixed(2) + ' / ' + v2f.toFixed(2) + ' m/s'], ['KE Retained', keRet + '%']]);
    }
    function upd() { m1 = parseFloat((m1El && m1El.value) || '2'); m2 = parseFloat((m2El && m2El.value) || '4'); el = parseInt((eEl && eEl.value) || '0', 10); redrawAll(); }
    register(canvas, draw);
    bind(m1El, upd); bind(m2El, upd); bind(eEl, upd);
  })();

  /* 5. apphys1-u5: Torque & Rotational Dynamics τ = r F sinθ */
  (function () {
    var canvas = document.getElementById('apphys1U5Canvas'); if (!canvas) return;
    var fEl = document.getElementById('apphys1U5F'), rEl = document.getElementById('apphys1U5R'), tEl = document.getElementById('apphys1U5Th');
    var F = parseFloat((fEl && fEl.value) || '20'), r = parseFloat((rEl && rEl.value) || '1'), th = parseFloat((tEl && tEl.value) || '90'), I = 4;
    wireDataToggle(document.getElementById('apphys1U5DataBtn'), document.getElementById('apphys1U5DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Set θ = 30° so lever arm r_perp drops to half of r and torque halves.', ar: 'اضبط الزاوية θ = 30° لينخفض ذراع العزم إلى النصف.' },
        check: function () { return Math.abs(th - 30) <= 2; }
      });
    }
    function draw(ctx, w, ht) {
      var rad = th * Math.PI / 180, rPerp = r * Math.sin(rad), tau = F * rPerp, alp = tau / I;
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 95, ymin: 0, ymax: Math.max(60, F * r * 1.15) }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (deg) { return r * F * Math.sin(deg * Math.PI / 180); }, INDIGO, 2.5);
      P.dot(th, tau, TEAL, 7); P.label(Math.max(18, th - 6), tau + 4, 'τ=' + tau.toFixed(1) + ' N·m', TEAL, 'center');
      _set('apphys1U5Tau', tau.toFixed(1) + ' N·m');
      _set('apphys1U5Alp', alp.toFixed(2) + ' rad/s²');
      _set('apphys1U5Perp', rPerp.toFixed(2) + ' m');
      var d = document.getElementById('apphys1U5DataDesc'), rw = document.getElementById('apphys1U5DataRows');
      if (d) d.textContent = 'r=' + r + ' m, F=' + F + ' N at θ=' + th + '° yields τ=' + tau.toFixed(1) + ' N·m and α=' + alp.toFixed(2) + ' rad/s².';
      if (rw) renderDataRows(rw, [['Lever Arm r⊥', rPerp.toFixed(2) + ' m'], ['Net Torque τ', tau.toFixed(1) + ' N·m'], ['Angular Accel α (I=4)', alp.toFixed(2) + ' rad/s²'], ['Angle θ', th + '°']]);
    }
    function upd() { F = parseFloat((fEl && fEl.value) || '20'); r = parseFloat((rEl && rEl.value) || '1'); th = parseFloat((tEl && tEl.value) || '90'); redrawAll(); }
    register(canvas, draw);
    bind(fEl, upd); bind(rEl, upd); bind(tEl, upd);
  })();

  /* 6. apphys1-u6: Rolling-Without-Slipping Energy Split */
  (function () {
    var canvas = document.getElementById('apphys1U6Canvas'); if (!canvas) return;
    var cEl = document.getElementById('apphys1U6C'), hEl = document.getElementById('apphys1U6H');
    var c = parseFloat((cEl && cEl.value) || '0.5'), h = parseFloat((hEl && hEl.value) || '6'), g = 9.8;
    wireDataToggle(document.getElementById('apphys1U6DataBtn'), document.getElementById('apphys1U6DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select a Solid Sphere (c = 0.4) to maximize translational speed at the bottom of the ramp.', ar: 'اختر الكرة المصمتة (c = 0.4) لتحقيق أقصى سرعة خطية أسفل المنحدر.' },
        check: function () { return c <= 0.42; }
      });
    }
    function draw(ctx, w, ht) {
      var v = Math.sqrt((2 * g * h) / (1 + c));
      var fracTr = 100 / (1 + c), fracRot = 100 * c / (1 + c);
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: 100 }, { l: 40, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(1.3, 0, 1.3, fracTr, INDIGO, 26); P.label(1.3, fracTr + 4, 'K_tr ' + fracTr.toFixed(1) + '%', INK, 'center');
      P.segment(2.7, 0, 2.7, fracRot, TEAL, 26); P.label(2.7, fracRot + 4, 'K_rot ' + fracRot.toFixed(1) + '%', INK, 'center');
      _set('apphys1U6V', v.toFixed(2) + ' m/s');
      _set('apphys1U6Ktr', fracTr.toFixed(1) + '%');
      _set('apphys1U6Krot', fracRot.toFixed(1) + '%');
      var d = document.getElementById('apphys1U6DataDesc'), rw = document.getElementById('apphys1U6DataRows');
      if (d) d.textContent = 'Shape factor c=' + c.toFixed(2) + ' from h=' + h + ' m reaches v=' + v.toFixed(2) + ' m/s (' + fracRot.toFixed(1) + '% rotational KE).';
      if (rw) renderDataRows(rw, [['Shape Factor c = I/MR²', c.toFixed(2)], ['Bottom Speed v', v.toFixed(2) + ' m/s'], ['Translational KE %', fracTr.toFixed(1) + '%'], ['Rotational KE %', fracRot.toFixed(1) + '%']]);
    }
    function upd() { c = parseFloat((cEl && cEl.value) || '0.5'); h = parseFloat((hEl && hEl.value) || '6'); redrawAll(); }
    register(canvas, draw);
    bind(cEl, upd); bind(hEl, upd);
  })();

  /* 7. apphys1-u7: Simple Harmonic Oscillator (Spring-Mass SHM) */
  (function () {
    var canvas = document.getElementById('apphys1U7Canvas'); if (!canvas) return;
    var mEl = document.getElementById('apphys1U7M'), kEl = document.getElementById('apphys1U7K'), aEl = document.getElementById('apphys1U7A');
    var m = parseFloat((mEl && mEl.value) || '2'), k = parseFloat((kEl && kEl.value) || '80'), A = parseFloat((aEl && aEl.value) || '0.3');
    wireDataToggle(document.getElementById('apphys1U7DataBtn'), document.getElementById('apphys1U7DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Change Amplitude A while keeping m and k fixed to confirm Period T is independent of A.', ar: 'غيّر السعة A مع ثبات m و k للتحقق من أن الزمن الدوري T مستقل عن السعة.' },
        check: function () { return A >= 0.5; }
      });
    }
    function draw(ctx, w, ht) {
      var om = Math.sqrt(k / m), T = (2 * Math.PI) / om, vmax = om * A, Etot = 0.5 * k * A * A;
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: Math.max(2, T * 2), ymin: -0.7, ymax: 0.7 }, { l: 40, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(0, 0, Math.max(2, T * 2), 0, AXIS, 1.5);
      P.curve(function (t) { return A * Math.cos(om * t); }, INDIGO, 2.5);
      P.dot(T, A, TEAL, 6); P.label(T, A + 0.08, 'T=' + T.toFixed(2) + 's', TEAL, 'center');
      _set('apphys1U7T', T.toFixed(2) + ' s');
      _set('apphys1U7Vmax', vmax.toFixed(2) + ' m/s');
      _set('apphys1U7Etot', Etot.toFixed(2) + ' J');
      var d = document.getElementById('apphys1U7DataDesc'), rw = document.getElementById('apphys1U7DataRows');
      if (d) d.textContent = 'm=' + m + ' kg, k=' + k + ' N/m, A=' + A + ' m -> T=' + T.toFixed(2) + ' s, E=' + Etot.toFixed(2) + ' J.';
      if (rw) renderDataRows(rw, [['Period T', T.toFixed(2) + ' s'], ['Angular Freq ω', om.toFixed(2) + ' rad/s'], ['Max Speed v_max', vmax.toFixed(2) + ' m/s'], ['Total Energy E', Etot.toFixed(2) + ' J']]);
    }
    function upd() { m = parseFloat((mEl && mEl.value) || '2'); k = parseFloat((kEl && kEl.value) || '80'); A = parseFloat((aEl && aEl.value) || '0.3'); redrawAll(); }
    register(canvas, draw);
    bind(mEl, upd); bind(kEl, upd); bind(aEl, upd);
  })();

  /* 8. apphys1-u8: Unit 8 Fluids — Venturi Continuity & Bernoulli Pressure Drop */
  (function () {
    var canvas = document.getElementById('apphys1U8Canvas'); if (!canvas) return;
    var rEl = document.getElementById('apphys1U8R'), vEl = document.getElementById('apphys1U8V1');
    var ratio = parseFloat((rEl && rEl.value) || '2'), v1 = parseFloat((vEl && vEl.value) || '2');
    wireDataToggle(document.getElementById('apphys1U8DataBtn'), document.getElementById('apphys1U8DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Set radius ratio r1/r2 = 2 so throat speed quadruples (v2 = 4 v1) by continuity.', ar: 'اضبط نسبة نصفي القطر r1/r2 = 2 لتتضاعف سرعة الاختناق أربع مرات.' },
        check: function () { return Math.abs(ratio - 2) < 0.15; }
      });
    }
    function draw(ctx, w, ht) {
      var v2 = v1 * ratio * ratio;
      var dP = 0.5 * 1000 * (v2 * v2 - v1 * v1) / 1000; // kPa
      var Q = Math.PI * 0.01 * v1 * 1000; // L/s for r1 = 0.1 m
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: Math.max(60, v2 * 1.25) }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(1.2, 0, 1.2, v1, INDIGO, 26); P.label(1.2, v1 + 2.5, 'v1=' + v1.toFixed(1) + ' m/s', INK, 'center');
      P.segment(2.8, 0, 2.8, v2, TEAL, 26); P.label(2.8, v2 + 2.5, 'v2=' + v2.toFixed(1) + ' m/s', INK, 'center');
      _set('apphys1U8V2', v2.toFixed(1) + ' m/s');
      _set('apphys1U8DP', dP.toFixed(1) + ' kPa');
      _set('apphys1U8Q', Q.toFixed(1) + ' L/s');
      var d = document.getElementById('apphys1U8DataDesc'), rw = document.getElementById('apphys1U8DataRows');
      if (d) d.textContent = 'Constriction r1/r2=' + ratio.toFixed(1) + ' boosts v1=' + v1 + ' -> v2=' + v2.toFixed(1) + ' m/s with Bernoulli ΔP=' + dP.toFixed(1) + ' kPa.';
      if (rw) renderDataRows(rw, [['Inlet Speed v1', v1.toFixed(1) + ' m/s'], ['Throat Speed v2', v2.toFixed(1) + ' m/s'], ['Pressure Drop ΔP', dP.toFixed(1) + ' kPa'], ['Volume Flow Q', Q.toFixed(1) + ' L/s']]);
    }
    function upd() { ratio = parseFloat((rEl && rEl.value) || '2'); v1 = parseFloat((vEl && vEl.value) || '2'); redrawAll(); }
    register(canvas, draw);
    bind(rEl, upd); bind(vEl, upd);
  })();
})(window.CSExplorerKit);
