/* Interactive explorers for /apphys2/ & /ar/apphys2/ (AP Physics 2 — 8 Chapters). */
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

  /* 1. apphys2-u1: Isobaric PV Work & First Law of Thermodynamics */
  (function () {
    var canvas = document.getElementById('apphys2U1Canvas'); if (!canvas) return;
    var pEl = document.getElementById('apphys2U1P'), vEl = document.getElementById('apphys2U1DV');
    var Pval = parseFloat((pEl && pEl.value) || '150'), dV = parseFloat((vEl && vEl.value) || '2');
    wireDataToggle(document.getElementById('apphys2U1DataBtn'), document.getElementById('apphys2U1DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Set ΔV < 0 (compression) so work done ON the gas W_on = -PΔV is positive.', ar: 'اضبط ΔV < 0 (انضغاط) ليصبح الشغل المبذول على الغاز موجباً.' },
        check: function () { return dV < 0; }
      });
    }
    function draw(ctx, w, ht) {
      var Won = -Pval * dV; // kJ
      var dU = 1.5 * Pval * dV; // monatomic ideal gas
      var Q = dU - Won; // 2.5 P dV
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 10, ymin: 0, ymax: 340 }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      var v1 = 5, v2 = Math.max(0.8, Math.min(9.2, v1 + dV));
      P.segment(v1, Pval, v2, Pval, INDIGO, 4);
      P.dot(v1, Pval, TEAL, 6); P.dot(v2, Pval, ROSE, 6);
      P.label((v1 + v2) / 2, Pval + 22, 'W_on=' + Won.toFixed(0) + ' kJ', INK, 'center');
      _set('apphys2U1W', Won.toFixed(0) + ' kJ');
      _set('apphys2U1DU', dU.toFixed(0) + ' kJ');
      _set('apphys2U1Q', Q.toFixed(0) + ' kJ');
      var d = document.getElementById('apphys2U1DataDesc'), rw = document.getElementById('apphys2U1DataRows');
      if (d) d.textContent = 'Monatomic isobaric step at P=' + Pval + ' kPa, ΔV=' + dV + ' m³: W_on=' + Won + ' kJ, ΔU=' + dU + ' kJ, Q=' + Q + ' kJ.';
      if (rw) renderDataRows(rw, [['Work on Gas W_on', Won.toFixed(0) + ' kJ'], ['Internal Energy ΔU', dU.toFixed(0) + ' kJ'], ['Heat Added Q', Q.toFixed(0) + ' kJ'], ['Process', dV >= 0 ? 'Isobaric Expansion' : 'Isobaric Compression']]);
    }
    function upd() { Pval = parseFloat((pEl && pEl.value) || '150'); dV = parseFloat((vEl && vEl.value) || '2'); redrawAll(); }
    register(canvas, draw);
    bind(pEl, upd); bind(vEl, upd);
  })();

  /* 2. apphys2-u2: Parallel-Plate Capacitor & Dielectric Insertion */
  (function () {
    var canvas = document.getElementById('apphys2U2Canvas'); if (!canvas) return;
    var vEl = document.getElementById('apphys2U2V'), dEl = document.getElementById('apphys2U2D'), kEl = document.getElementById('apphys2U2K');
    var V = parseFloat((vEl && vEl.value) || '12'), dist = parseFloat((dEl && dEl.value) || '4'), kap = parseFloat((kEl && kEl.value) || '1');
    wireDataToggle(document.getElementById('apphys2U2DataBtn'), document.getElementById('apphys2U2DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Insert dielectric κ = 4 at constant battery voltage to quadruple capacitance C and stored energy U.', ar: 'أدخل عازلاً بثابت κ = 4 عند ثبات الجهد لمضاعفة السعة والطاقة 4 مرات.' },
        check: function () { return kap >= 4; }
      });
    }
    function draw(ctx, w, ht) {
      var E = V / (dist / 1000); // V/m
      var C = (kap * 8.85 * 0.01) / (dist / 1000); // pF approx scaled in nF
      var CnF = Number(((kap * 8.854e-12 * 0.1) / (dist * 1e-3) * 1e9).toFixed(2));
      var U = 0.5 * CnF * V * V; // nJ
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: Math.max(400, U * 1.2) }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(1.2, 0, 1.2, CnF * 20, INDIGO, 26); P.label(1.2, CnF * 20 + 18, 'C=' + CnF + ' nF', INK, 'center');
      P.segment(2.8, 0, 2.8, U, TEAL, 26); P.label(2.8, U + 18, 'U=' + U.toFixed(1) + ' nJ', INK, 'center');
      _set('apphys2U2E', (E / 1000).toFixed(2) + ' kV/m');
      _set('apphys2U2C', CnF.toFixed(2) + ' nF');
      _set('apphys2U2U', U.toFixed(1) + ' nJ');
      var d = document.getElementById('apphys2U2DataDesc'), rw = document.getElementById('apphys2U2DataRows');
      if (d) d.textContent = 'V=' + V + ' V, d=' + dist + ' mm, κ=' + kap + ' -> E=' + (E / 1000).toFixed(2) + ' kV/m, C=' + CnF + ' nF, U=' + U.toFixed(1) + ' nJ.';
      if (rw) renderDataRows(rw, [['Electric Field E = V/d', (E / 1000).toFixed(2) + ' kV/m'], ['Capacitance C', CnF.toFixed(2) + ' nF'], ['Stored Energy U', U.toFixed(1) + ' nJ'], ['Dielectric κ', String(kap)]]);
    }
    function upd() { V = parseFloat((vEl && vEl.value) || '12'); dist = parseFloat((dEl && dEl.value) || '4'); kap = parseFloat((kEl && kEl.value) || '1'); redrawAll(); }
    register(canvas, draw);
    bind(vEl, upd); bind(dEl, upd); bind(kEl, upd);
  })();

  /* 3. apphys2-u3: RC Circuit Charging & Time Constant τ = RC */
  (function () {
    var canvas = document.getElementById('apphys2U3Canvas'); if (!canvas) return;
    var rEl = document.getElementById('apphys2U3R'), cEl = document.getElementById('apphys2U3C');
    var R = parseFloat((rEl && rEl.value) || '4'), C = parseFloat((cEl && cEl.value) || '500'), Vb = 12;
    wireDataToggle(document.getElementById('apphys2U3DataBtn'), document.getElementById('apphys2U3DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Tune R and C so time constant τ = RC equals 2.00 s (e.g., R = 4 kΩ, C = 500 μF).', ar: 'اضبط R و C ليكون ثابت الزمن τ = RC مساوياً 2.00 ثانية.' },
        check: function () { return Math.abs((R * 1000) * (C * 1e-6) - 2.0) <= 0.1; }
      });
    }
    function draw(ctx, w, ht) {
      var tau = (R * 1000) * (C * 1e-6); // s
      var I0 = Vb / R; // mA
      var Vtau = Vb * (1 - Math.exp(-1));
      var xMax = Math.max(5, tau * 5);
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: xMax, ymin: 0, ymax: 13.5 }, { l: 40, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (t) { return Vb * (1 - Math.exp(-t / tau)); }, INDIGO, 2.5);
      P.dot(tau, Vtau, TEAL, 7); P.label(tau + xMax * 0.04, Vtau - 1.1, 'τ=' + tau.toFixed(2) + 's (63.2%)', TEAL, 'left');
      _set('apphys2U3Tau', tau.toFixed(2) + ' s');
      _set('apphys2U3I0', I0.toFixed(2) + ' mA');
      _set('apphys2U3Vtau', Vtau.toFixed(2) + ' V');
      var d = document.getElementById('apphys2U3DataDesc'), rw = document.getElementById('apphys2U3DataRows');
      if (d) d.textContent = '12 V RC circuit (R=' + R + ' kΩ, C=' + C + ' μF): τ=' + tau.toFixed(2) + ' s, I0=' + I0.toFixed(2) + ' mA.';
      if (rw) renderDataRows(rw, [['Time Constant τ', tau.toFixed(2) + ' s'], ['Initial Current I0', I0.toFixed(2) + ' mA'], ['V_C at t = τ', Vtau.toFixed(2) + ' V'], ['Asymptote V_max', '12.0 V']]);
    }
    function upd() { R = parseFloat((rEl && rEl.value) || '4'); C = parseFloat((cEl && cEl.value) || '500'); redrawAll(); }
    register(canvas, draw);
    bind(rEl, upd); bind(cEl, upd);
  })();

  /* 4. apphys2-u4: Motional EMF Rail Generator & Lenz Braking Force */
  (function () {
    var canvas = document.getElementById('apphys2U4Canvas'); if (!canvas) return;
    var bEl = document.getElementById('apphys2U4B'), vEl = document.getElementById('apphys2U4V');
    var B = parseFloat((bEl && bEl.value) || '0.8'), v = parseFloat((vEl && vEl.value) || '5'), L = 0.5, R = 2;
    wireDataToggle(document.getElementById('apphys2U4DataBtn'), document.getElementById('apphys2U4DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Increase B and speed v until induced motional emf reaches at least 5.0 V.', ar: 'زد المجال المغناطيسي B والسرعة v لتصل القوة الدافعة المستحثة إلى 5.0 V على الأقل.' },
        check: function () { return B * L * v >= 5.0; }
      });
    }
    function draw(ctx, w, ht) {
      var emf = B * L * v, I = emf / R, Fb = I * L * B;
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 10.5, ymin: 0, ymax: 11 }, { l: 40, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (x) { return B * L * x; }, INDIGO, 2.5);
      P.dot(v, emf, TEAL, 7); P.label(Math.min(8.5, v + 0.3), emf + 0.7, 'ε=' + emf.toFixed(2) + 'V', TEAL, 'left');
      _set('apphys2U4Emf', emf.toFixed(2) + ' V');
      _set('apphys2U4I', I.toFixed(2) + ' A');
      _set('apphys2U4F', Fb.toFixed(2) + ' N');
      var d = document.getElementById('apphys2U4DataDesc'), rw = document.getElementById('apphys2U4DataRows');
      if (d) d.textContent = '0.5 m conducting bar at v=' + v + ' m/s in B=' + B.toFixed(1) + ' T induces ' + emf.toFixed(2) + ' V and Lenz brake ' + Fb.toFixed(2) + ' N.';
      if (rw) renderDataRows(rw, [['Motional EMF ε = BLv', emf.toFixed(2) + ' V'], ['Induced Current (R=2Ω)', I.toFixed(2) + ' A'], ['Lenz Braking Force', Fb.toFixed(2) + ' N'], ['Thermal Power I²R', (I * I * R).toFixed(2) + ' W']]);
    }
    function upd() { B = parseFloat((bEl && bEl.value) || '0.8'); v = parseFloat((vEl && vEl.value) || '5'); redrawAll(); }
    register(canvas, draw);
    bind(bEl, upd); bind(vEl, upd);
  })();

  /* 5. apphys2-u5: Thin Lens & Spherical Mirror Ray Optics */
  (function () {
    var canvas = document.getElementById('apphys2U5Canvas'); if (!canvas) return;
    var fEl = document.getElementById('apphys2U5F'), sEl = document.getElementById('apphys2U5So');
    var f = parseFloat((fEl && fEl.value) || '10'), so = parseFloat((sEl && sEl.value) || '15');
    wireDataToggle(document.getElementById('apphys2U5DataBtn'), document.getElementById('apphys2U5DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Use a diverging lens (f < 0) or place object inside f (so < f) to form a Virtual Upright image.', ar: 'استخدم عدسة مفرقة (f < 0) أو ضع الجسم داخل البعد البؤري لتكوين صورة تقديرية معتدلة.' },
        check: function () { return f < 0 || so < f; }
      });
    }
    function draw(ctx, w, ht) {
      var effF = Math.abs(f) < 1 ? 1 : f;
      var denom = 1 / effF - 1 / so;
      var si = Math.abs(denom) < 1e-4 ? 999 : 1 / denom;
      var M = -si / so;
      var kind = Math.abs(si) > 500 ? 'At Infinity' : (si > 0 ? 'Real, Inverted' : 'Virtual, Upright');
      var P = new Plot(ctx, w, ht, { xmin: -50, xmax: 50, ymin: -3, ymax: 3 }, { l: 24, r: 16, t: 16, b: 24 });
      P.clear(); P.grid();
      P.segment(0, -2.6, 0, 2.6, INDIGO, 3);
      P.dot(-effF, 0, AMBER2, 5); P.dot(effF, 0, AMBER2, 5);
      P.segment(-so, 0, -so, 1.2, TEAL, 4); P.label(-so, 1.55, 'Obj', TEAL, 'center');
      if (Math.abs(si) < 48) {
        var hi = Math.max(-2.4, Math.min(2.4, 1.2 * M));
        P.segment(si, 0, si, hi, ROSE, 4); P.label(si, hi + (hi >= 0 ? 0.35 : -0.45), 'Img', ROSE, 'center');
      }
      _set('apphys2U5Si', Math.abs(si) > 500 ? '∞' : si.toFixed(1) + ' cm');
      _set('apphys2U5M', Math.abs(si) > 500 ? '∞' : M.toFixed(2) + 'x');
      _set('apphys2U5Type', kind);
      var d = document.getElementById('apphys2U5DataDesc'), rw = document.getElementById('apphys2U5DataRows');
      if (d) d.textContent = 'f=' + effF + ' cm, so=' + so + ' cm -> si=' + (Math.abs(si) > 500 ? '∞' : si.toFixed(1) + ' cm') + ' (' + kind + ').';
      if (rw) renderDataRows(rw, [['Focal Length f', effF + ' cm'], ['Object Dist so', so + ' cm'], ['Image Dist si', Math.abs(si) > 500 ? '∞' : si.toFixed(1) + ' cm'], ['Magnification M', Math.abs(si) > 500 ? '∞' : M.toFixed(2) + 'x']]);
    }
    function upd() { f = parseFloat((fEl && fEl.value) || '10'); so = parseFloat((sEl && sEl.value) || '15'); redrawAll(); }
    register(canvas, draw);
    bind(fEl, upd); bind(sEl, upd);
  })();

  /* 6. apphys2-u6: Young Double-Slit Interference Fringe Pattern */
  (function () {
    var canvas = document.getElementById('apphys2U6Canvas'); if (!canvas) return;
    var lEl = document.getElementById('apphys2U6Lam'), dEl = document.getElementById('apphys2U6D');
    var lam = parseFloat((lEl && lEl.value) || '550'), dmm = parseFloat((dEl && dEl.value) || '0.25'), L = 2.0;
    wireDataToggle(document.getElementById('apphys2U6DataBtn'), document.getElementById('apphys2U6DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Use red light (λ >= 640 nm) and narrow slit spacing (d <= 0.15 mm) to widen fringe spacing Δy > 8 mm.', ar: 'استخدم الضوء الأحمر (λ >= 640 nm) وتباعد شقين ضيق (d <= 0.15 mm) لتوسيع الهدب Δy > 8 mm.' },
        check: function () { return ((lam * 1e-9 * L) / (dmm * 1e-3)) * 1000 > 8.0; }
      });
    }
    function draw(ctx, w, ht) {
      var dy = ((lam * 1e-9 * L) / (dmm * 1e-3)) * 1000; // mm
      var col = lam < 460 ? 'Violet/Blue' : (lam < 520 ? 'Cyan/Green' : (lam < 590 ? 'Green/Yellow' : 'Orange/Red'));
      var ord = Math.floor(20 / Math.max(0.5, dy));
      var P = new Plot(ctx, w, ht, { xmin: -20, xmax: 20, ymin: 0, ymax: 1.2 }, { l: 36, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (y) { var c = Math.cos(Math.PI * y / Math.max(0.5, dy)); return c * c; }, INDIGO, 2.2);
      P.dot(dy, 1.0, TEAL, 6); P.label(Math.min(16, dy), 1.08, 'Δy=' + dy.toFixed(2) + 'mm', TEAL, 'center');
      _set('apphys2U6Dy', dy.toFixed(2) + ' mm');
      _set('apphys2U6Col', col);
      _set('apphys2U6Ord', '±' + ord + ' maxima in ±20mm');
      var d = document.getElementById('apphys2U6DataDesc'), rw = document.getElementById('apphys2U6DataRows');
      if (d) d.textContent = 'λ=' + lam + ' nm, d=' + dmm + ' mm, L=2 m produces Δy=' + dy.toFixed(2) + ' mm (' + col + ').';
      if (rw) renderDataRows(rw, [['Wavelength λ', lam + ' nm (' + col + ')'], ['Slit Separation d', dmm + ' mm'], ['Fringe Spacing Δy', dy.toFixed(2) + ' mm'], ['Visible Orders (±2cm)', '±' + ord]]);
    }
    function upd() { lam = parseFloat((lEl && lEl.value) || '550'); dmm = parseFloat((dEl && dEl.value) || '0.25'); redrawAll(); }
    register(canvas, draw);
    bind(lEl, upd); bind(dEl, upd);
  })();

  /* 7. apphys2-u7: Photoelectric Effect & Stopping Potential */
  (function () {
    var canvas = document.getElementById('apphys2U7Canvas'); if (!canvas) return;
    var lEl = document.getElementById('apphys2U7Lam'), pEl = document.getElementById('apphys2U7Phi');
    var lam = parseFloat((lEl && lEl.value) || '310'), phi = parseFloat((pEl && pEl.value) || '2.3');
    wireDataToggle(document.getElementById('apphys2U7DataBtn'), document.getElementById('apphys2U7DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Increase wavelength λ beyond cutoff so photon energy E < φ and K_max drops to 0.00 eV (no emission).', ar: 'زد الطول الموجي λ فوق حد العتبة لتنعدم الطاقة الحركية K_max = 0.00 eV.' },
        check: function () { return 1240 / lam <= phi; }
      });
    }
    function draw(ctx, w, ht) {
      var Eph = 1240 / lam;
      var Kmax = Math.max(0, Eph - phi);
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 9, ymin: 0, ymax: 7.5 }, { l: 40, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (e) { return e < phi ? 0 : e - phi; }, INDIGO, 2.5);
      P.dot(Math.min(8.8, Eph), Kmax, Kmax > 0 ? TEAL : ROSE, 7);
      P.label(Math.min(7.5, Eph), Kmax + 0.55, Kmax > 0 ? 'K=' + Kmax.toFixed(2) + 'eV' : 'No Emission', INK, 'center');
      _set('apphys2U7Eph', Eph.toFixed(2) + ' eV');
      _set('apphys2U7Kmax', Kmax.toFixed(2) + ' eV');
      _set('apphys2U7Vstop', Kmax.toFixed(2) + ' V');
      var d = document.getElementById('apphys2U7DataDesc'), rw = document.getElementById('apphys2U7DataRows');
      if (d) d.textContent = 'λ=' + lam + ' nm (E=' + Eph.toFixed(2) + ' eV) on φ=' + phi.toFixed(1) + ' eV metal -> K_max=' + Kmax.toFixed(2) + ' eV.';
      if (rw) renderDataRows(rw, [['Photon Energy hc/λ', Eph.toFixed(2) + ' eV'], ['Work Function φ', phi.toFixed(1) + ' eV'], ['Max Electron KE', Kmax.toFixed(2) + ' eV'], ['Stopping Potential', Kmax.toFixed(2) + ' V']]);
    }
    function upd() { lam = parseFloat((lEl && lEl.value) || '310'); phi = parseFloat((pEl && pEl.value) || '2.3'); redrawAll(); }
    register(canvas, draw);
    bind(lEl, upd); bind(pEl, upd);
  })();

  /* 8. apphys2-u8: AP Experimental Linearization & Slope Extraction */
  (function () {
    var canvas = document.getElementById('apphys2U8Canvas'); if (!canvas) return;
    var lEl = document.getElementById('apphys2U8Law'), nEl = document.getElementById('apphys2U8Noise');
    var law = parseInt((lEl && lEl.value) || '1', 10), noise = parseFloat((nEl && nEl.value) || '3');
    wireDataToggle(document.getElementById('apphys2U8DataBtn'), document.getElementById('apphys2U8DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select Photoelectric Law (law = 3) with low noise (<= 2%) to extract Planck constant h from K_max vs f.', ar: 'اختر قانون التأثير الكهروضوئي (law = 3) مع ضوضاء <= 2% لاستخراج ثابت بلانك من الميل.' },
        check: function () { return law === 3 && noise <= 2; }
      });
    }
    function draw(ctx, w, ht) {
      var LAWS = {
        1: { axes: 'P vs 1/V (Boyle)', m: 24.0, constLbl: 'nRT = 24.0 kPa·L' },
        2: { axes: '1/si vs 1/so (Thin Lens)', m: -1.0, constLbl: 'y-int = 1/f = 0.10 cm⁻¹' },
        3: { axes: 'K_max vs f (Photoelectric)', m: 4.14, constLbl: 'Slope = h = 4.14×10⁻¹⁵ eV·s' }
      };
      var info = LAWS[law] || LAWS[1];
      var slope = info.m * (1 + (noise - 3) * 0.004);
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 10, ymin: 0, ymax: 10 }, { l: 40, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (x) { return law === 2 ? Math.max(0, 9 - 0.8 * x) : 0.85 * x + 0.5; }, INDIGO, 2.5);
      for (var i = 1; i <= 8; i++) {
        var jitter = ((i % 2 === 0 ? 1 : -1) * noise * 0.06);
        var y = (law === 2 ? 9 - 0.8 * i : 0.85 * i + 0.5) + jitter;
        P.dot(i, Math.max(0.2, Math.min(9.8, y)), TEAL, 5);
      }
      _set('apphys2U8Axes', info.axes);
      _set('apphys2U8Slope', slope.toFixed(2));
      _set('apphys2U8Const', info.constLbl);
      var d = document.getElementById('apphys2U8DataDesc'), rw = document.getElementById('apphys2U8DataRows');
      if (d) d.textContent = 'Linearized plot ' + info.axes + ' with ' + noise + '% experimental scatter -> ' + info.constLbl + '.';
      if (rw) renderDataRows(rw, [['Linearized Axes', info.axes], ['Best-Fit Slope', slope.toFixed(2)], ['Extracted Constant', info.constLbl], ['Scatter Noise', noise + '%']]);
    }
    function upd() { law = parseInt((lEl && lEl.value) || '1', 10); noise = parseFloat((nEl && nEl.value) || '3'); redrawAll(); }
    register(canvas, draw);
    bind(lEl, upd); bind(nEl, upd);
  })();
})(window.ClipExplorers);
