/* Square-lattice interactive explorers for /tahphys/ & /ar/tahphys/ (SAAT Tahsili Physics — فيزياء التحصيلي). */
(function (K) {
  'use strict';
  if (!K) return;
  var Plot = K.Plot, redrawAll = K.redrawAll, wireDataToggle = K.wireDataToggle,
      renderDataRows = K.renderDataRows, attachChallenge = K.attachChallenge, _set = K._set;
  var T = K.t || function (en) { return en; };
  var INK, INDIGO, INDIGO2, AMBER, AMBER2, LINE, MUTED, TEAL, ROSE, GREEN;
  function _colors() {
    var c = K.colors();
    INK = c.INK; INDIGO = c.INDIGO; INDIGO2 = c.INDIGO2; AMBER = c.AMBER; AMBER2 = c.AMBER2;
    LINE = c.LINE; MUTED = c.MUTED; TEAL = c.TEAL; ROSE = c.ROSE; GREEN = c.GREEN;
  }
  _colors();
  function register(canvas, drawFn) {
    K.register(canvas, function () { _colors(); return drawFn.apply(this, arguments); });
  }

  /* 1. tphy-kinematics: Projectile Trajectory Simulator */
  (function () {
    var canvas = document.getElementById('tphyKinCanvas'); if (!canvas) return;
    var vEl = document.getElementById('tphyKinV0'), aEl = document.getElementById('tphyKinAng');
    var v0 = parseFloat((vEl && vEl.value) || 20), ang = parseFloat((aEl && aEl.value) || 45);
    var g = 10, view = { xmin: 0, xmax: 260, ymin: 0, ymax: 130 };
    wireDataToggle(document.getElementById('tphyKinDataBtn'), document.getElementById('tphyKinDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Maximize horizontal range with launch angle 45 deg and speed >= 30 m/s.', ar: 'اضبط زاوية القذف على ٤٥ درجة وسرعة الإطلاق ٣٠ م/ث فأعلى لتحقيق أكبر مدى.' },
        check: function () { return Math.round(ang) === 45 && v0 >= 30; }
      });
    }
    function draw(ctx, w, ht) {
      var rad = ang * Math.PI / 180;
      var vx = v0 * Math.cos(rad), vy = v0 * Math.sin(rad);
      var Ttot = (2 * vy) / g, Hmax = (vy * vy) / (2 * g), R = vx * Ttot;
      var xmax = Math.max(50, Math.ceil(R * 1.15 / 10) * 10);
      view = { xmin: 0, xmax: xmax, ymin: 0, ymax: Math.max(20, xmax * 0.55) };
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) {
        if (x < 0 || x > R) return NaN;
        var t = x / Math.max(0.1, vx);
        return vy * t - 0.5 * g * t * t;
      }, TEAL, 2.8);
      P.dot(R / 2, Hmax, AMBER2, 6);
      P.label(R / 2, Hmax + 2, 'H=' + Hmax.toFixed(1) + 'm', AMBER2, 'center');
      P.dot(R, 0, INDIGO, 6);
      _set('tphyKinHmax', Hmax.toFixed(1) + ' m');
      _set('tphyKinTflight', Ttot.toFixed(2) + ' s');
      _set('tphyKinRange', R.toFixed(1) + ' m');
      var d = document.getElementById('tphyKinDataDesc'), rw = document.getElementById('tphyKinDataRows');
      if (d) d.textContent = 'Launch speed ' + v0 + ' m/s at ' + ang + ' deg gives Hmax=' + Hmax.toFixed(1) + ' m and Range=' + R.toFixed(1) + ' m (g=10 m/s^2).';
      if (rw) renderDataRows(rw, [['Launch Speed v0', v0 + ' m/s'], ['Angle theta', ang + ' deg'], ['Max Height', Hmax.toFixed(1) + ' m'], ['Horizontal Range', R.toFixed(1) + ' m']]);
    }
    function upd() {
      v0 = parseFloat(vEl.value); ang = parseFloat(aEl.value);
      _set('tphyKinV0V', v0 + ' m/s'); _set('tphyKinAngV', ang + '°');
      redrawAll();
    }
    register(canvas, draw);
    if (vEl) vEl.addEventListener('input', upd);
    if (aEl) aEl.addEventListener('input', upd);
  })();

  /* 2. tphy-forces: Newton II & Kinetic Friction */
  (function () {
    var canvas = document.getElementById('tphyForCanvas'); if (!canvas) return;
    var mEl = document.getElementById('tphyForM'), fEl = document.getElementById('tphyForF');
    var m = parseFloat((mEl && mEl.value) || 10), F = parseFloat((fEl && fEl.value) || 60);
    var view = { xmin: 0, xmax: 130, ymin: 0, ymax: 25 };
    wireDataToggle(document.getElementById('tphyForDataBtn'), document.getElementById('tphyForDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Adjust mass and applied force to achieve net acceleration >= 6.0 m/s^2.', ar: 'اضبط الكتلة والقوة الدافعة لتحقيق تسارع محصل يساوي ٦٫٠ م/ث² فأعلى.' },
        check: function () { return Math.max(0, F - 2 * m) / m >= 6; }
      });
    }
    function draw(ctx, w, ht) {
      var fk = 0.2 * m * 10, fnet = Math.max(0, F - fk), a = fnet / m;
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return x >= fk ? (x - fk) / m : 0; }, INDIGO, 2.6);
      P.vline(fk, ROSE, [4, 4]);
      P.dot(F, a, AMBER2, 6);
      P.label(F, a + 1.4, 'a=' + a.toFixed(1), AMBER2, 'center');
      _set('tphyForFk', fk.toFixed(0) + ' N');
      _set('tphyForNet', fnet.toFixed(0) + ' N');
      _set('tphyForA', a.toFixed(1) + ' m/s²');
      var d = document.getElementById('tphyForDataDesc'), rw = document.getElementById('tphyForDataRows');
      if (d) d.textContent = 'Block mass ' + m + ' kg with applied push ' + F + ' N against friction ' + fk + ' N accelerates at ' + a.toFixed(2) + ' m/s^2.';
      if (rw) renderDataRows(rw, [['Mass m', m + ' kg'], ['Applied Force', F + ' N'], ['Kinetic Friction (0.2mg)', fk.toFixed(0) + ' N'], ['Net Acceleration', a.toFixed(2) + ' m/s²']]);
    }
    function upd() {
      m = parseFloat(mEl.value); F = parseFloat(fEl.value);
      _set('tphyForMV', m + ' kg'); _set('tphyForFV', F + ' N');
      redrawAll();
    }
    register(canvas, draw);
    if (mEl) mEl.addEventListener('input', upd);
    if (fEl) fEl.addEventListener('input', upd);
  })();

  /* 3. tphy-energy: Spring Elastic Energy */
  (function () {
    var canvas = document.getElementById('tphyEngCanvas'); if (!canvas) return;
    var kEl = document.getElementById('tphyEngK'), xEl = document.getElementById('tphyEngX');
    var ks = parseFloat((kEl && kEl.value) || 400), xc = parseFloat((xEl && xEl.value) || 20);
    var view = { xmin: 0, xmax: 0.45, ymin: 0, ymax: 85 };
    wireDataToggle(document.getElementById('tphyEngDataBtn'), document.getElementById('tphyEngDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Store at least 32 J of elastic energy inside the compressed spring.', ar: 'اخزن طاقة وضع مرونية لا تقل عن ٣٢ جولاً في النابض المنضغط.' },
        check: function () { return 0.5 * ks * Math.pow(xc / 100, 2) >= 32; }
      });
    }
    function draw(ctx, w, ht) {
      var xm = xc / 100, pe = 0.5 * ks * xm * xm, fk = ks * xm, v = Math.sqrt(2 * pe);
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return 0.5 * ks * x * x; }, TEAL, 2.8);
      P.dot(xm, pe, AMBER2, 6);
      P.label(xm, pe + 4, pe.toFixed(1) + ' J', AMBER2, 'center');
      _set('tphyEngPE', pe.toFixed(1) + ' J');
      _set('tphyEngF', fk.toFixed(0) + ' N');
      _set('tphyEngV', v.toFixed(1) + ' m/s');
      var d = document.getElementById('tphyEngDataDesc'), rw = document.getElementById('tphyEngDataRows');
      if (d) d.textContent = 'Spring k=' + ks + ' N/m compressed ' + xm.toFixed(2) + ' m holds ' + pe.toFixed(1) + ' J elastic PE.';
      if (rw) renderDataRows(rw, [['Stiffness k', ks + ' N/m'], ['Compression x', xc + ' cm (' + xm + ' m)'], ['Elastic PE (½kx²)', pe.toFixed(1) + ' J'], ['Speed on 1 kg Mass', v.toFixed(2) + ' m/s']]);
    }
    function upd() {
      ks = parseFloat(kEl.value); xc = parseFloat(xEl.value);
      _set('tphyEngKV', ks + ' N/m'); _set('tphyEngXV', xc + ' cm');
      redrawAll();
    }
    register(canvas, draw);
    if (kEl) kEl.addEventListener('input', upd);
    if (xEl) xEl.addEventListener('input', upd);
  })();

  /* 4. tphy-thermo: Calorimetry Q = mc dT */
  (function () {
    var canvas = document.getElementById('tphyThmCanvas'); if (!canvas) return;
    var matEl = document.getElementById('tphyThmMat'), dtEl = document.getElementById('tphyThmDT');
    var cap = parseFloat((matEl && matEl.value) || 4200), dt = parseFloat((dtEl && dtEl.value) || 20);
    var view = { xmin: 0, xmax: 55, ymin: 0, ymax: 220 };
    wireDataToggle(document.getElementById('tphyThmDataBtn'), document.getElementById('tphyThmDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Compare Copper (c=400) warmed by delta-T = 40 K against Water.', ar: 'اختر النحاس وارفع فرق الحرارة إلى ٤٠ كلفن للمقارنة مع السعة الحرارية العالية للماء.' },
        check: function () { return cap === 400 && dt === 40; }
      });
    }
    function draw(ctx, w, ht) {
      var qkJ = (cap * dt) / 1000;
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return 4.2 * x; }, LINE, 1.5);
      P.curve(function (x) { return (cap * x) / 1000; }, INDIGO, 2.8);
      P.dot(dt, qkJ, AMBER2, 6);
      P.label(dt, qkJ + 9, qkJ.toFixed(1) + ' kJ', AMBER2, 'center');
      _set('tphyThmQ', qkJ.toFixed(1) + ' kJ');
      _set('tphyThmRate', cap + ' J/K');
      _set('tphyThmK', dt + ' K');
      var d = document.getElementById('tphyThmDataDesc'), rw = document.getElementById('tphyThmDataRows');
      if (d) d.textContent = 'Heating 1 kg with c=' + cap + ' J/kgK by ' + dt + ' K requires ' + qkJ.toFixed(1) + ' kJ thermal energy.';
      if (rw) renderDataRows(rw, [['Specific Heat c', cap + ' J/kg·K'], ['Delta Temp', dt + ' °C = ' + dt + ' K'], ['Heat Q (1 kg)', qkJ.toFixed(1) + ' kJ'], ['Water Reference', (4.2 * dt).toFixed(1) + ' kJ']]);
    }
    function upd() {
      cap = parseFloat(matEl.value); dt = parseFloat(dtEl.value);
      _set('tphyThmDTV', dt + ' K');
      redrawAll();
    }
    register(canvas, draw);
    if (matEl) matEl.addEventListener('change', upd);
    if (dtEl) dtEl.addEventListener('input', upd);
  })();

  /* 5. tphy-waves: Standing Wave Harmonics */
  (function () {
    var canvas = document.getElementById('tphyWavCanvas'); if (!canvas) return;
    var modeEl = document.getElementById('tphyWavMode'), nEl = document.getElementById('tphyWavN');
    var mode = (modeEl && modeEl.value) || 'open', nVal = parseInt((nEl && nEl.value) || 1, 10);
    var view = { xmin: 0, xmax: 1, ymin: -1.4, ymax: 1.4 };
    wireDataToggle(document.getElementById('tphyWavDataBtn'), document.getElementById('tphyWavDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select Closed-One-End pipe and inspect harmonic n = 3 (3rd harmonic only odd allowed).', ar: 'اختر العمود الهوائي المغلق واضبط رتبة الرنين على ٣ لرؤية التوافقية الفردية الثالثة.' },
        check: function () { return mode === 'closed' && nVal === 3; }
      });
    }
    function draw(ctx, w, ht) {
      var effN = mode === 'closed' ? (nVal % 2 === 0 ? nVal + 1 : nVal) : nVal;
      var lam = mode === 'closed' ? (4 / effN) : (2 / effN);
      var f = 340 / lam;
      var P = new Plot(ctx, w, ht, view, { l: 26, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      P.curve(function (x) {
        return mode === 'closed' ? Math.sin(effN * Math.PI * x / 2) : Math.cos(effN * Math.PI * x);
      }, TEAL, 2.6);
      P.curve(function (x) {
        return mode === 'closed' ? -Math.sin(effN * Math.PI * x / 2) : -Math.cos(effN * Math.PI * x);
      }, INDIGO2, 1.8);
      _set('tphyWavLam', lam.toFixed(2) + ' m');
      _set('tphyWavFreq', Math.round(f) + ' Hz');
      _set('tphyWavNodes', mode === 'closed' ? T('Odd Harmonics Only (f_' + effN + ')', 'توافقيات فردية فقط') : T('All Harmonics (f_' + effN + ')', 'جميع التوافقيات'));
      var d = document.getElementById('tphyWavDataDesc'), rw = document.getElementById('tphyWavDataRows');
      if (d) d.textContent = mode + ' L=1m resonator at harmonic n=' + effN + ': wavelength ' + lam.toFixed(2) + ' m, f=' + Math.round(f) + ' Hz.';
      if (rw) renderDataRows(rw, [['Pipe Type', mode], ['Harmonic n', 'n = ' + effN], ['Wavelength (L=1m)', lam.toFixed(2) + ' m'], ['Frequency (340 m/s)', Math.round(f) + ' Hz']]);
    }
    function upd() {
      mode = modeEl.value; nVal = parseInt(nEl.value, 10);
      _set('tphyWavNV', 'n = ' + nVal);
      redrawAll();
    }
    register(canvas, draw);
    if (modeEl) modeEl.addEventListener('change', upd);
    if (nEl) nEl.addEventListener('input', upd);
  })();

  /* 6. tphy-electro: Parallel Plates V = Ed */
  (function () {
    var canvas = document.getElementById('tphyEleCanvas'); if (!canvas) return;
    var eEl = document.getElementById('tphyEleE'), dEl = document.getElementById('tphyEleD');
    var E = parseFloat((eEl && eEl.value) || 500), dcm = parseFloat((dEl && dEl.value) || 4);
    var view = { xmin: 0, xmax: 11, ymin: 0, ymax: 110 };
    wireDataToggle(document.getElementById('tphyEleDataBtn'), document.getElementById('tphyEleDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Tune field E and plate separation d so plate voltage reaches >= 60 V.', ar: 'اضبط شدة المجال والمسافة بين اللوحين ليصل فرق الجهد إلى ٦٠ فولت فأعلى.' },
        check: function () { return E * (dcm / 100) >= 60; }
      });
    }
    function draw(ctx, w, ht) {
      var dm = dcm / 100, V = E * dm, fMicro = (E * 2e-6) * 1000;
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return E * (x / 100); }, INDIGO, 2.8);
      P.dot(dcm, V, AMBER2, 6);
      P.label(dcm, V + 5, V.toFixed(1) + ' V', AMBER2, 'center');
      _set('tphyEleV', V.toFixed(1) + ' V');
      _set('tphyEleForce', fMicro.toFixed(1) + ' mN');
      _set('tphyEleRatio', 'V = E·d (' + E + ')');
      var d = document.getElementById('tphyEleDataDesc'), rw = document.getElementById('tphyEleDataRows');
      if (d) d.textContent = 'Uniform electric field E=' + E + ' N/C over ' + dcm + ' cm generates potential V=' + V.toFixed(1) + ' V.';
      if (rw) renderDataRows(rw, [['Uniform E', E + ' N/C'], ['Gap d', dcm + ' cm (' + dm + ' m)'], ['Potential V=Ed', V.toFixed(1) + ' V'], ['Force on 2 uC', fMicro.toFixed(2) + ' mN']]);
    }
    function upd() {
      E = parseFloat(eEl.value); dcm = parseFloat(dEl.value);
      _set('tphyEleEV', E + ' N/C'); _set('tphyEleDV', dcm + ' cm');
      redrawAll();
    }
    register(canvas, draw);
    if (eEl) eEl.addEventListener('input', upd);
    if (dEl) dEl.addEventListener('input', upd);
  })();

  /* 7. tphy-circuits: Series vs Parallel Resistors */
  (function () {
    var canvas = document.getElementById('tphyCirCanvas'); if (!canvas) return;
    var mEl = document.getElementById('tphyCirMode'), rEl = document.getElementById('tphyCirR');
    var mode = (mEl && mEl.value) || 'series', R = parseFloat((rEl && rEl.value) || 6);
    var view = { xmin: 2, xmax: 25, ymin: 0, ymax: 7 };
    wireDataToggle(document.getElementById('tphyCirDataBtn'), document.getElementById('tphyCirDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Wire two 6-ohm resistors in Parallel across 12 V so current reaches 4.0 A.', ar: 'صِل مقاومتين (٦ أوم لكل منهما) على التوازي مع بطارية ١٢ فولت ليصبح التيار ٤٫٠ أمبير.' },
        check: function () { return mode === 'parallel' && Math.round(R) === 6; }
      });
    }
    function draw(ctx, w, ht) {
      var Req = mode === 'parallel' ? R / 2 : R * 2;
      var I = 12 / Req, Pwr = 12 * I;
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return 12 / (2 * x); }, LINE, 1.6);
      P.curve(function (x) { return 12 / (0.5 * x); }, TEAL, 2.2);
      P.dot(R, I, AMBER2, 6);
      P.label(R, I + 0.35, I.toFixed(2) + ' A', AMBER2, 'center');
      _set('tphyCirReq', Req.toFixed(1) + ' Ω');
      _set('tphyCirI', I.toFixed(2) + ' A');
      _set('tphyCirP', Pwr.toFixed(1) + ' W');
      var d = document.getElementById('tphyCirDataDesc'), rw = document.getElementById('tphyCirDataRows');
      if (d) d.textContent = 'Two ' + R + ' ohm resistors in ' + mode + ': R_eq=' + Req.toFixed(1) + ' ohm, I=' + I.toFixed(2) + ' A, Power=' + Pwr.toFixed(1) + ' W.';
      if (rw) renderDataRows(rw, [['Topology', mode], ['Single Resistor R', R + ' Ω'], ['Equivalent R_eq', Req.toFixed(1) + ' Ω'], ['Battery Current / Power', I.toFixed(2) + ' A / ' + Pwr.toFixed(1) + ' W']]);
    }
    function upd() {
      mode = mEl.value; R = parseFloat(rEl.value);
      _set('tphyCirRV', R + ' Ω');
      redrawAll();
    }
    register(canvas, draw);
    if (mEl) mEl.addEventListener('change', upd);
    if (rEl) rEl.addEventListener('input', upd);
  })();

  /* 8. tphy-modern: Half-Life Radioactive Decay */
  (function () {
    var canvas = document.getElementById('tphyModCanvas'); if (!canvas) return;
    var m0El = document.getElementById('tphyModN0'), kEl = document.getElementById('tphyModK');
    var m0 = parseFloat((m0El && m0El.value) || 80), n = parseInt((kEl && kEl.value) || 3, 10);
    var view = { xmin: 0, xmax: 5.5, ymin: 0, ymax: 170 };
    wireDataToggle(document.getElementById('tphyModDataBtn'), document.getElementById('tphyModDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Advance elapsed half-lives to n = 4 so remaining sample falls to 1/16 (6.25%).', ar: 'اضبط فترات عمر النصف على ٤ فترات ليصبح المتبقي جزءاً من ستة عشر (٦٫٢٥٪).' },
        check: function () { return n === 4; }
      });
    }
    function draw(ctx, w, ht) {
      var rem = m0 * Math.pow(0.5, n), dec = m0 - rem, den = Math.pow(2, n);
      var pct = ((rem / m0) * 100).toFixed(2);
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return m0 * Math.pow(0.5, x); }, INDIGO, 2.8);
      P.dot(n, rem, AMBER2, 6);
      P.label(n, rem + 8, rem.toFixed(1) + 'g', AMBER2, 'center');
      _set('tphyModRem', rem.toFixed(2) + ' g');
      _set('tphyModDec', dec.toFixed(2) + ' g');
      _set('tphyModFrac', '1/' + den + ' (' + pct + '%)');
      var d = document.getElementById('tphyModDataDesc'), rw = document.getElementById('tphyModDataRows');
      if (d) d.textContent = 'Initial mass ' + m0 + ' g after ' + n + ' half-lives leaves ' + rem.toFixed(2) + ' g (decayed ' + dec.toFixed(2) + ' g).';
      if (rw) renderDataRows(rw, [['Initial Mass m0', m0 + ' g'], ['Half-Lives n', 'n = ' + n], ['Remaining Mass', rem.toFixed(2) + ' g'], ['Decayed Mass', dec.toFixed(2) + ' g']]);
    }
    function upd() {
      m0 = parseFloat(m0El.value); n = parseInt(kEl.value, 10);
      _set('tphyModN0V', m0 + ' g'); _set('tphyModKV', 'n = ' + n);
      redrawAll();
    }
    register(canvas, draw);
    if (m0El) m0El.addEventListener('input', upd);
    if (kEl) kEl.addEventListener('input', upd);
  })();
})(window.CSExplorerKit);
