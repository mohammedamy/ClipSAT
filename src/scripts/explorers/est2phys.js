/* Interactive explorers for /est2phys/ & /ar/est2phys/ (EST II Subject Test — Physics). */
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

  /* 1. est2phys-mechanics-kinematics: Projectile Parabolic Trajectory */
  (function () {
    var canvas = document.getElementById('est2physKinCanvas'); if (!canvas) return;
    var vEl = document.getElementById('est2physKinV0'), aEl = document.getElementById('est2physKinAng');
    var v0 = parseFloat((vEl && vEl.value) || '28'), ang = parseFloat((aEl && aEl.value) || '30'), g = 9.8;
    wireDataToggle(document.getElementById('est2physKinDataBtn'), document.getElementById('est2physKinDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Set launch angle to 45 deg at any speed to maximize horizontal Range R.', ar: 'اضبط زاوية الإطلاق عند 45 درجة لتعظيم المدى الأفقي R.' },
        check: function () { return Math.abs(ang - 45) < 1; }
      });
    }
    function draw(ctx, w, ht) {
      var rad = ang * Math.PI / 180, vx = v0 * Math.cos(rad), vy = v0 * Math.sin(rad);
      var tF = (2 * vy) / g, R = vx * tF, H = (vy * vy) / (2 * g);
      var xMax = Math.max(120, Math.ceil((v0 * v0) / g * 1.1)), yMax = Math.max(60, Math.ceil(H * 1.25));
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: xMax, ymin: 0, ymax: yMax }, { l: 42, r: 16, t: 14, b: 26 }); P.clear(); P.grid();
      P.curve(function (x) {
        if (x < 0 || x > R) return NaN;
        return x * Math.tan(rad) - (g * x * x) / (2 * vx * vx);
      }, INDIGO, 2.5);
      P.dot(R / 2, H, TEAL, 6);
      P.label(R / 2, H + yMax * 0.06, 'H=' + H.toFixed(1) + 'm', INK, 'center');
      P.dot(R, 0, AMBER2, 6);
      _set('est2physKinHmax', H.toFixed(1) + ' m');
      _set('est2physKinTflight', tF.toFixed(2) + ' s');
      _set('est2physKinRange', R.toFixed(1) + ' m');
      var d = document.getElementById('est2physKinDataDesc'), rw = document.getElementById('est2physKinDataRows');
      if (d) d.textContent = 'Launch v0=' + v0 + ' m/s at ' + ang + ' deg reaches H=' + H.toFixed(1) + ' m and R=' + R.toFixed(1) + ' m.';
      if (rw) renderDataRows(rw, [['Speed / Angle', v0 + ' m/s @ ' + ang + ' deg'], ['Apex Height H', H.toFixed(1) + ' m'], ['Flight Time T', tF.toFixed(2) + ' s'], ['Range R', R.toFixed(1) + ' m']]);
    }
    function upd() { v0 = parseFloat(vEl ? vEl.value : '28'); ang = parseFloat(aEl ? aEl.value : '30'); redrawAll(); }
    register(canvas, draw);
    if (vEl) vEl.addEventListener('input', upd);
    if (aEl) aEl.addEventListener('input', upd);
  })();

  /* 2. est2phys-dynamics-gravitation: Incline Plane Normal Force & Kinetic Friction */
  (function () {
    var canvas = document.getElementById('est2physDynCanvas'); if (!canvas) return;
    var aEl = document.getElementById('est2physDynAng'), mEl = document.getElementById('est2physDynMu');
    var ang = parseFloat((aEl && aEl.value) || '30'), mu = parseFloat((mEl && mEl.value) || '0.2'), m = 10, g = 9.8;
    wireDataToggle(document.getElementById('est2physDynDataBtn'), document.getElementById('est2physDynDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Tune angle and mu_k so downslope acceleration drops to 0.00 m/s^2 (equilibrium threshold tan theta <= mu_k).', ar: 'اضبط الزاوية ومعامل الاحتكاك بحيث تنعدم العجلة (اتزان السطح المائل).' },
        check: function () { return Math.sin(ang * Math.PI / 180) <= mu * Math.cos(ang * Math.PI / 180) + 0.01; }
      });
    }
    function draw(ctx, w, ht) {
      var rad = ang * Math.PI / 180, fn = m * g * Math.cos(rad), fk = mu * fn;
      var a = Math.max(0, g * (Math.sin(rad) - mu * Math.cos(rad)));
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 5, ymin: 0, ymax: 110 }, { l: 42, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      var fPar = m * g * Math.sin(rad);
      P.segment(1.0, 0, 1.0, fn, INDIGO, 22);
      P.segment(2.5, 0, 2.5, fPar, AMBER2, 22);
      P.segment(4.0, 0, 4.0, fk, ROSE, 22);
      P.label(1.0, fn + 4, 'F_N ' + fn.toFixed(1) + 'N', INK, 'center');
      P.label(2.5, fPar + 4, 'mg sinθ ' + fPar.toFixed(1) + 'N', INK, 'center');
      P.label(4.0, fk + 4, 'f_k ' + fk.toFixed(1) + 'N', INK, 'center');
      _set('est2physDynFn', fn.toFixed(1) + ' N');
      _set('est2physDynFk', fk.toFixed(1) + ' N');
      _set('est2physDynA', a.toFixed(2) + ' m/s²');
      var d = document.getElementById('est2physDynDataDesc'), rw = document.getElementById('est2physDynDataRows');
      if (d) d.textContent = '10 kg block on ' + ang + ' deg ramp (mu=' + mu.toFixed(2) + '): F_N=' + fn.toFixed(1) + 'N, a=' + a.toFixed(2) + ' m/s^2.';
      if (rw) renderDataRows(rw, [['Normal Force F_N', fn.toFixed(1) + ' N'], ['Parallel Gravity', fPar.toFixed(1) + ' N'], ['Kinetic Friction f_k', fk.toFixed(1) + ' N'], ['Acceleration a', a.toFixed(2) + ' m/s²']]);
    }
    function upd() { ang = parseFloat(aEl ? aEl.value : '30'); mu = parseFloat(mEl ? mEl.value : '0.2'); redrawAll(); }
    register(canvas, draw);
    if (aEl) aEl.addEventListener('input', upd);
    if (mEl) mEl.addEventListener('input', upd);
  })();

  /* 3. est2phys-energy-momentum: Inelastic Sticky Collision Conservation */
  (function () {
    var canvas = document.getElementById('est2physErgCanvas'); if (!canvas) return;
    var m1El = document.getElementById('est2physErgM1'), m2El = document.getElementById('est2physErgM2');
    var m1 = parseFloat((m1El && m1El.value) || '4'), m2 = parseFloat((m2El && m2El.value) || '6'), v1 = 10;
    wireDataToggle(document.getElementById('est2physErgDataBtn'), document.getElementById('est2physErgDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Set m1 = 2 kg and m2 = 8 kg so 80% of initial kinetic energy is dissipated in the sticky collision.', ar: 'اضبط m1 = 2 kg و m2 = 8 kg ليتبدد 80% من الطاقة الحركية الابتدائية.' },
        check: function () { return m1 === 2 && m2 === 8; }
      });
    }
    function draw(ctx, w, ht) {
      var vf = (m1 * v1) / (m1 + m2), ki = 0.5 * m1 * v1 * v1, kf = 0.5 * (m1 + m2) * vf * vf;
      var loss = ki - kf, pct = Math.round((loss / ki) * 100);
      var yMax = Math.max(550, Math.ceil(ki * 1.15));
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: yMax }, { l: 42, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.segment(1.2, 0, 1.2, ki, INDIGO, 24);
      P.segment(2.8, 0, 2.8, kf, TEAL, 24);
      P.label(1.2, ki + yMax * 0.04, 'Ki = ' + Math.round(ki) + ' J', INK, 'center');
      P.label(2.8, kf + yMax * 0.04, 'Kf = ' + Math.round(kf) + ' J', INK, 'center');
      _set('est2physErgVf', vf.toFixed(2) + ' m/s');
      _set('est2physErgKi', Math.round(ki) + ' J');
      _set('est2physErgLoss', Math.round(loss) + ' J (' + pct + '%)');
      var d = document.getElementById('est2physErgDataDesc'), rw = document.getElementById('est2physErgDataRows');
      if (d) d.textContent = m1 + ' kg at 10 m/s hits resting ' + m2 + ' kg -> vf=' + vf.toFixed(2) + ' m/s, loss=' + pct + '%.';
      if (rw) renderDataRows(rw, [['Sticky Final Speed', vf.toFixed(2) + ' m/s'], ['Initial KE', Math.round(ki) + ' J'], ['Final KE', Math.round(kf) + ' J'], ['Energy Dissipated', Math.round(loss) + ' J (' + pct + '%)']]);
    }
    function upd() { m1 = parseFloat(m1El ? m1El.value : '4'); m2 = parseFloat(m2El ? m2El.value : '6'); redrawAll(); }
    register(canvas, draw);
    if (m1El) m1El.addEventListener('input', upd);
    if (m2El) m2El.addEventListener('input', upd);
  })();

  /* 4. est2phys-waves-optics: Thin Converging Lens Ray-Trace Lab */
  (function () {
    var canvas = document.getElementById('est2physWavCanvas'); if (!canvas) return;
    var fEl = document.getElementById('est2physWavF'), dEl = document.getElementById('est2physWavDo');
    var f = parseFloat((fEl && fEl.value) || '15'), doVal = parseFloat((dEl && dEl.value) || '30');
    wireDataToggle(document.getElementById('est2physWavDataBtn'), document.getElementById('est2physWavDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Place object inside focal length (do < f) to switch the image from Real Inverted to Virtual Upright Magnified.', ar: 'ضع الجسم داخل البعد البؤري (do < f) للحصول على صورة تقديرية معتدلة مكبّرة.' },
        check: function () { return doVal < f; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, { xmin: -65, xmax: 65, ymin: -3, ymax: 3 }, { l: 24, r: 16, t: 16, b: 24 }); P.clear(); P.grid();
      P.vline(0, INDIGO, [4, 2]);
      P.dot(-f, 0, AMBER2, 5); P.dot(f, 0, AMBER2, 5);
      P.segment(-doVal, 0, -doVal, 1.2, TEAL, 3);
      var diTxt, magTxt, typeTxt;
      if (Math.abs(doVal - f) < 0.1) {
        diTxt = '∞ (Parallel Rays)'; magTxt = '∞'; typeTxt = T('At Focal Point (No Image)', 'عند البؤرة (لا تتكون صورة)');
      } else {
        var di = (f * doVal) / (doVal - f), mag = -di / doVal;
        var diClip = Math.max(-60, Math.min(60, di)), hImg = Math.max(-2.5, Math.min(2.5, 1.2 * mag));
        P.segment(diClip, 0, diClip, hImg, di > 0 ? ROSE : INDIGO, 3);
        P.segment(-doVal, 1.2, 0, 1.2, INDIGO2, 1.6);
        P.segment(0, 1.2, diClip, hImg, INDIGO2, 1.6);
        diTxt = (di > 0 ? '+' : '') + di.toFixed(1) + ' cm (' + (di > 0 ? 'Real' : 'Virtual') + ')';
        magTxt = mag.toFixed(2) + '× (' + (mag < 0 ? 'Inverted' : 'Upright') + ')';
        typeTxt = di > 0 ? T('Real & Inverted', 'حقيقية مقلوبة') : T('Virtual, Upright & Magnified', 'تقديرية معتدلة مكبّرة');
      }
      _set('est2physWavDi', diTxt); _set('est2physWavM', magTxt); _set('est2physWavType', typeTxt);
      var d = document.getElementById('est2physWavDataDesc'), rw = document.getElementById('est2physWavDataRows');
      if (d) d.textContent = 'Lens f=' + f + ' cm, object do=' + doVal + ' cm -> di=' + diTxt + '.';
      if (rw) renderDataRows(rw, [['Focal Length f', f + ' cm'], ['Object Distance do', doVal + ' cm'], ['Image Distance di', diTxt], ['Image Nature', typeTxt]]);
    }
    function upd() { f = parseFloat(fEl ? fEl.value : '15'); doVal = parseFloat(dEl ? dEl.value : '30'); redrawAll(); }
    register(canvas, draw);
    if (fEl) fEl.addEventListener('input', upd);
    if (dEl) dEl.addEventListener('input', upd);
  })();

  /* 5. est2phys-electricity-circuits: Parallel Resistors Req, Current I & Power IV */
  (function () {
    var canvas = document.getElementById('est2physElecCanvas'); if (!canvas) return;
    var eEl = document.getElementById('est2physElecE'), rEl = document.getElementById('est2physElecR2');
    var E = parseFloat((eEl && eEl.value) || '24'), R2 = parseFloat((rEl && rEl.value) || '12'), R1 = 6;
    wireDataToggle(document.getElementById('est2physElecDataBtn'), document.getElementById('est2physElecDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Tune R2 = 12 Ω and E = 24 V to produce Req = 4.00 Ω and Total Power = 144 W.', ar: 'اضبط R2 = 12 Ω و E = 24 V لتحقيق مقاومة مكافئة 4.00 Ω وقدرة 144 W.' },
        check: function () { return E === 24 && R2 === 12; }
      });
    }
    function draw(ctx, w, ht) {
      var req = (R1 * R2) / (R1 + R2), totI = E / req, pwr = E * totI;
      var P = new Plot(ctx, w, ht, { xmin: 2, xmax: 26, ymin: 0, ymax: 8 }, { l: 42, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.curve(function (r) { return (R1 * r) / (R1 + r); }, INDIGO, 2.5);
      P.hline(R1, ROSE, [4, 4]);
      P.dot(R2, req, TEAL, 7);
      P.label(R2, req + 0.55, 'Req=' + req.toFixed(2) + 'Ω', INK, 'center');
      _set('est2physElecReq', req.toFixed(2) + ' Ω');
      _set('est2physElecI', totI.toFixed(2) + ' A');
      _set('est2physElecP', Math.round(pwr) + ' W');
      var d = document.getElementById('est2physElecDataDesc'), rw = document.getElementById('est2physElecDataRows');
      if (d) d.textContent = 'Parallel 6Ω || ' + R2 + 'Ω at ' + E + 'V gives Req=' + req.toFixed(2) + 'Ω, I=' + totI.toFixed(2) + 'A, P=' + Math.round(pwr) + 'W.';
      if (rw) renderDataRows(rw, [['Equivalent Req', req.toFixed(2) + ' Ω'], ['Total Current I', totI.toFixed(2) + ' A'], ['Branch I1 / I2', (E / R1).toFixed(1) + 'A / ' + (E / R2).toFixed(1) + 'A'], ['Total Power IV', Math.round(pwr) + ' W']]);
    }
    function upd() { E = parseFloat(eEl ? eEl.value : '24'); R2 = parseFloat(rEl ? rEl.value : '12'); redrawAll(); }
    register(canvas, draw);
    if (eEl) eEl.addEventListener('input', upd);
    if (rEl) rEl.addEventListener('input', upd);
  })();

  /* 6. est2phys-magnetism-induction: Ideal Transformer Turns & Voltage/Current Ratio */
  (function () {
    var canvas = document.getElementById('est2physMagCanvas'); if (!canvas) return;
    var pEl = document.getElementById('est2physMagNp'), sEl = document.getElementById('est2physMagNs');
    var Np = parseFloat((pEl && pEl.value) || '400'), Ns = parseFloat((sEl && sEl.value) || '1000'), Vp = 120, Ip = 5;
    wireDataToggle(document.getElementById('est2physMagDataBtn'), document.getElementById('est2physMagDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Configure a 4:1 step-down transformer (e.g. Np = 800, Ns = 200) to quadruple secondary current Is.', ar: 'كوّن محولاً خافضاً بنسبة 4:1 لمضاعفة تيار الملف الثانوي أربع مرات.' },
        check: function () { return Math.abs(Np / Ns - 4) < 0.05; }
      });
    }
    function draw(ctx, w, ht) {
      var Vs = Vp * (Ns / Np), Is = Ip * (Np / Ns), pwr = Vp * Ip;
      var kind = Ns > Np ? 'Step-Up' : (Ns < Np ? 'Step-Down' : 'Isolation 1:1');
      var yMax = Math.max(400, Math.ceil(Math.max(Vp, Vs) * 1.15));
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: yMax }, { l: 44, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.segment(1.2, 0, 1.2, Vp, INDIGO, 24);
      P.segment(2.8, 0, 2.8, Vs, Ns >= Np ? TEAL : AMBER2, 24);
      P.label(1.2, Vp + yMax * 0.04, 'Vp=' + Vp + 'V (' + Ip + 'A)', INK, 'center');
      P.label(2.8, Vs + yMax * 0.04, 'Vs=' + Math.round(Vs) + 'V (' + Is.toFixed(2) + 'A)', INK, 'center');
      _set('est2physMagVs', Math.round(Vs) + ' V (' + kind + ')');
      _set('est2physMagIs', Is.toFixed(2) + ' A');
      _set('est2physMagP', pwr + ' W');
      var d = document.getElementById('est2physMagDataDesc'), rw = document.getElementById('est2physMagDataRows');
      if (d) d.textContent = 'Transformer Np=' + Np + ', Ns=' + Ns + ' converts 120V -> ' + Math.round(Vs) + 'V at constant ' + pwr + 'W.';
      if (rw) renderDataRows(rw, [['Turns Ratio Np:Ns', Np + ':' + Ns], ['Secondary Voltage Vs', Math.round(Vs) + ' V (' + kind + ')'], ['Secondary Current Is', Is.toFixed(2) + ' A'], ['Transferred Power', pwr + ' W']]);
    }
    function upd() { Np = parseFloat(pEl ? pEl.value : '400'); Ns = parseFloat(sEl ? sEl.value : '1000'); redrawAll(); }
    register(canvas, draw);
    if (pEl) pEl.addEventListener('input', upd);
    if (sEl) sEl.addEventListener('input', upd);
  })();

  /* 7. est2phys-thermal-fluids: Carnot Heat Engine Efficiency & Energy Flow */
  (function () {
    var canvas = document.getElementById('est2physThmCanvas'); if (!canvas) return;
    var hEl = document.getElementById('est2physThmTh'), cEl = document.getElementById('est2physThmTc');
    var Th = parseFloat((hEl && hEl.value) || '600'), Tc = parseFloat((cEl && cEl.value) || '300'), QH = 800;
    wireDataToggle(document.getElementById('est2physThmDataBtn'), document.getElementById('est2physThmDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Raise Carnot efficiency to >= 70.0% (e.g. TH = 900 K, TC = 250 K) to extract >= 560 J of net work.', ar: 'ارفع كفاءة كارنو إلى 70% فأكثر لاستخلاص 560 J فأكثر من الشغل المفيد.' },
        check: function () { return 1 - Tc / Th >= 0.70; }
      });
    }
    function draw(ctx, w, ht) {
      var eff = Math.max(0, 1 - Math.min(Th, Tc) / Th), work = QH * eff, qc = QH - work;
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: 900 }, { l: 44, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.segment(0.9, 0, 0.9, QH, INDIGO, 22);
      P.segment(2.0, 0, 2.0, work, TEAL, 22);
      P.segment(3.1, 0, 3.1, qc, AMBER2, 22);
      P.label(0.9, QH + 25, 'QH=' + QH + 'J', INK, 'center');
      P.label(2.0, work + 25, 'W=' + Math.round(work) + 'J', INK, 'center');
      P.label(3.1, qc + 25, 'QC=' + Math.round(qc) + 'J', INK, 'center');
      _set('est2physThmEff', (eff * 100).toFixed(1) + '%');
      _set('est2physThmW', Math.round(work) + ' J');
      _set('est2physThmQc', Math.round(qc) + ' J');
      var d = document.getElementById('est2physThmDataDesc'), rw = document.getElementById('est2physThmDataRows');
      if (d) d.textContent = 'Carnot engine TH=' + Th + 'K, TC=' + Tc + 'K achieves ' + (eff * 100).toFixed(1) + '% efficiency (W=' + Math.round(work) + 'J).';
      if (rw) renderDataRows(rw, [['Hot / Cold Reservoirs', Th + ' K / ' + Tc + ' K'], ['Carnot Efficiency', (eff * 100).toFixed(1) + '%'], ['Net Work W', Math.round(work) + ' J'], ['Exhaust Heat QC', Math.round(qc) + ' J']]);
    }
    function upd() { Th = parseFloat(hEl ? hEl.value : '600'); Tc = parseFloat(cEl ? cEl.value : '300'); redrawAll(); }
    register(canvas, draw);
    if (hEl) hEl.addEventListener('input', upd);
    if (cEl) cEl.addEventListener('input', upd);
  })();

  /* 8. est2phys-modern-nuclear: Photoelectric Effect & Stopping Potential */
  (function () {
    var canvas = document.getElementById('est2physModCanvas'); if (!canvas) return;
    var lEl = document.getElementById('est2physModLam'), pEl = document.getElementById('est2physModPhi');
    var lam = parseFloat((lEl && lEl.value) || '310'), phi = parseFloat((pEl && pEl.value) || '2.5');
    wireDataToggle(document.getElementById('est2physModDataBtn'), document.getElementById('est2physModDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Drop below threshold photon energy (hf < phi) so max KE hits 0.00 eV (no electron emission).', ar: 'اجعل طاقة الفوتون أصغر من دالة الشغل (hf < phi) لمنع انبعاث الإلكترونات.' },
        check: function () { return 1240 / lam < phi; }
      });
    }
    function draw(ctx, w, ht) {
      var eph = 1240 / lam, ke = Math.max(0, eph - phi);
      var P = new Plot(ctx, w, ht, { xmin: 180, xmax: 620, ymin: 0, ymax: 6.5 }, { l: 42, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.curve(function (l) { return Math.max(0, 1240 / l - phi); }, INDIGO, 2.5);
      P.dot(lam, ke, ke > 0 ? TEAL : ROSE, 7);
      P.label(Math.min(540, Math.max(240, lam)), ke + 0.45, ke > 0 ? 'KE=' + ke.toFixed(2) + ' eV' : 'Below Threshold (0 eV)', INK, 'center');
      _set('est2physModEph', eph.toFixed(2) + ' eV');
      _set('est2physModKe', ke.toFixed(2) + ' eV');
      _set('est2physModVs', ke.toFixed(2) + ' V');
      var d = document.getElementById('est2physModDataDesc'), rw = document.getElementById('est2physModDataRows');
      if (d) d.textContent = 'At λ=' + lam + ' nm (hf=' + eph.toFixed(2) + ' eV) and φ=' + phi.toFixed(1) + ' eV, K_max=' + ke.toFixed(2) + ' eV.';
      if (rw) renderDataRows(rw, [['Wavelength λ', lam + ' nm'], ['Photon Energy hf', eph.toFixed(2) + ' eV'], ['Work Function φ', phi.toFixed(1) + ' eV'], ['Stopping Potential Vs', ke.toFixed(2) + ' V']]);
    }
    function upd() { lam = parseFloat(lEl ? lEl.value : '310'); phi = parseFloat(pEl ? pEl.value : '2.5'); redrawAll(); }
    register(canvas, draw);
    if (lEl) lEl.addEventListener('input', upd);
    if (pEl) pEl.addEventListener('input', upd);
  })();
})(window.ClipSATCanvas);
