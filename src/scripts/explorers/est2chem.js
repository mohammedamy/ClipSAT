/* Interactive explorers for /est2chem/ & /ar/est2chem/ (EST II Subject Test — Chemistry). */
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

  /* 1. est2chem-atomic-periodic: Quantum Subshells & Periodic Radii */
  (function () {
    var canvas = document.getElementById('est2chemAtomCanvas'); if (!canvas) return;
    var zEl = document.getElementById('est2chemAtomZ'), pEl = document.getElementById('est2chemAtomProp');
    var Z = parseInt((zEl && zEl.value) || '24', 10), mode = (pEl && pEl.value) || 'config';
    var SYMS = ['','H','He','Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S','Cl','Ar','K','Ca','Sc','Ti','V','Cr','Mn','Fe','Co','Ni','Cu','Zn','Ga','Ge','As','Se','Br','Kr'];
    function atomInfo(z) {
      var cfg, unp = 0, radius = 120;
      if (z <= 2) { cfg = '1s' + (z === 1 ? '¹' : '²'); unp = z === 1 ? 1 : 0; radius = z === 1 ? 53 : 31; }
      else if (z <= 10) {
        var v2 = z - 2; cfg = '[He] 2s' + (v2 >= 2 ? '²' : '¹') + (v2 > 2 ? ' 2p' + String(v2 - 2) : '');
        unp = v2 <= 2 ? (v2 === 1 ? 1 : 0) : (v2 <= 5 ? v2 - 2 : 8 - v2);
        radius = Math.round(167 - (v2 - 1) * 14);
      } else if (z <= 18) {
        var v3 = z - 10; cfg = '[Ne] 3s' + (v3 >= 2 ? '²' : '¹') + (v3 > 2 ? ' 3p' + String(v3 - 2) : '');
        unp = v3 <= 2 ? (v3 === 1 ? 1 : 0) : (v3 <= 5 ? v3 - 2 : 8 - v3);
        radius = Math.round(190 - (v3 - 1) * 15);
      } else if (z <= 20) {
        cfg = '[Ar] 4s' + (z === 19 ? '¹' : '²'); unp = z === 19 ? 1 : 0; radius = z === 19 ? 243 : 194;
      } else if (z <= 30) {
        var d = z - 20;
        if (z === 24) { cfg = '[Ar] 4s¹ 3d⁵'; unp = 6; }
        else if (z === 29) { cfg = '[Ar] 4s¹ 3d¹⁰'; unp = 1; }
        else { cfg = '[Ar] 4s² 3d' + d; unp = d <= 5 ? d : 10 - d; }
        radius = Math.round(184 - (z - 21) * 4);
      } else {
        var p4 = z - 30; cfg = '[Ar] 4s² 3d¹⁰ 4p' + p4; unp = p4 <= 3 ? p4 : 6 - p4;
        radius = Math.round(136 - p4 * 8);
      }
      return { sym: SYMS[z] || 'X', cfg: cfg, unp: unp, mag: unp > 0 ? 'Paramagnetic' : 'Diamagnetic', r: radius };
    }
    wireDataToggle(document.getElementById('est2chemAtomDataBtn'), document.getElementById('est2chemAtomDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select Cr (Z = 24) or Cu (Z = 29) to observe an Aufbau 4s¹ d-subshell exception.', ar: 'اختر الكروم Z=24 أو النحاس Z=29 لملاحظة استثناء قاعدة أوفباو 4s¹.' },
        check: function () { return Z === 24 || Z === 29; }
      });
    }
    function draw(ctx, w, ht) {
      var info = atomInfo(Z);
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 38, ymin: 0, ymax: mode === 'config' ? 7.5 : 260 }, { l: 42, r: 16, t: 16, b: 26 });
      P.clear(); P.grid();
      P.curve(function (x) {
        var ix = Math.round(x); if (ix < 1 || ix > 36) return NaN;
        var a = atomInfo(ix); return mode === 'config' ? a.unp : a.r;
      }, TEAL, 2.2);
      var yVal = mode === 'config' ? info.unp : info.r;
      P.dot(Z, yVal, AMBER2, 6);
      P.label(Math.min(33, Math.max(5, Z)), yVal + (mode === 'config' ? 0.6 : 16), info.sym + ' (' + (mode === 'config' ? info.unp + 'e⁻' : info.r + 'pm') + ')', INK, 'center');
      _set('est2chemAtomZV', 'Z = ' + Z + ' (' + info.sym + ')');
      _set('est2chemAtomCfg', info.cfg);
      _set('est2chemAtomUnp', info.unp + ' unpaired');
      _set('est2chemAtomIon', mode === 'config' ? info.mag : info.r + ' pm');
      var d = document.getElementById('est2chemAtomDataDesc'), rw = document.getElementById('est2chemAtomDataRows');
      if (d) d.textContent = info.sym + ' (Z=' + Z + '): ' + info.cfg + ', ' + info.unp + ' unpaired e-, covalent/atomic radius ~' + info.r + ' pm.';
      if (rw) renderDataRows(rw, [['Element', info.sym + ' (Z=' + Z + ')'], ['Configuration', info.cfg], ['Unpaired e⁻', String(info.unp)], ['Magnetism', info.mag]]);
    }
    function upd() { Z = parseInt(zEl ? zEl.value : '24', 10); mode = pEl ? pEl.value : 'config'; redrawAll(); }
    register(canvas, draw);
    if (zEl) zEl.addEventListener('input', upd);
    if (pEl) pEl.addEventListener('change', upd);
  })();

  /* 2. est2chem-bonding-geometry: VSEPR Domain Predictor */
  (function () {
    var canvas = document.getElementById('est2chemBondCanvas'); if (!canvas) return;
    var bpEl = document.getElementById('est2chemBondBP'), lpEl = document.getElementById('est2chemBondLP');
    var BP = parseInt((bpEl && bpEl.value) || '4', 10), LP = parseInt((lpEl && lpEl.value) || '2', 10);
    var SHAPES = {
      '2,0': ['Linear (180°)', 'sp', 'Nonpolar (symmetric)'],
      '2,1': ['Bent (<120°)', 'sp²', 'Polar (net dipole)'],
      '2,2': ['Bent (104.5°)', 'sp³', 'Polar (net dipole)'],
      '2,3': ['Linear (180°)', 'sp³d', 'Nonpolar (symmetric)'],
      '3,0': ['Trigonal Planar (120°)', 'sp²', 'Nonpolar (symmetric)'],
      '3,1': ['Trigonal Pyramidal (<109.5°)', 'sp³', 'Polar (net dipole)'],
      '3,2': ['T-Shaped (<90°)', 'sp³d', 'Polar (net dipole)'],
      '4,0': ['Tetrahedral (109.5°)', 'sp³', 'Nonpolar (symmetric)'],
      '4,1': ['Seesaw', 'sp³d', 'Polar (net dipole)'],
      '4,2': ['Square Planar (90°)', 'sp³d²', 'Nonpolar (symmetric cancel)'],
      '5,0': ['Trigonal Bipyramidal', 'sp³d', 'Nonpolar (symmetric)'],
      '5,1': ['Square Pyramidal', 'sp³d²', 'Polar (net dipole)'],
      '6,0': ['Octahedral (90°)', 'sp³d²', 'Nonpolar (symmetric)']
    };
    wireDataToggle(document.getElementById('est2chemBondDataBtn'), document.getElementById('est2chemBondDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Configure XeF4 (4 bonding domains, 2 lone pairs) to verify nonpolar Square Planar sp³d² geometry.', ar: 'اضبط 4 أزواج رابطة و2 زوج حر للحصول على الشكل المربع المستوي غير القطبي.' },
        check: function () { return BP === 4 && LP === 2; }
      });
    }
    function draw(ctx, w, ht) {
      var sn = BP + LP, info = SHAPES[BP + ',' + LP] || ['High-Coordination (' + BP + ' BP, ' + LP + ' LP)', sn >= 6 ? 'sp³d²' : (sn === 5 ? 'sp³d' : 'sp³'), 'Check dipole cancel'];
      var P = new Plot(ctx, w, ht, { xmin: -3, xmax: 3, ymin: -3, ymax: 3 }, { l: 20, r: 20, t: 16, b: 16 });
      P.clear(); P.grid();
      P.circle(0, 0, 0.32, INDIGO, 2.2, PAPER);
      for (var i = 0; i < BP; i++) {
        var a = (i / Math.max(1, BP)) * Math.PI * 2 + 0.35;
        var lx = 2.0 * Math.cos(a), ly = 2.0 * Math.sin(a);
        P.segment(0.3 * Math.cos(a), 0.3 * Math.sin(a), lx, ly, INDIGO, 2.4);
        P.dot(lx, ly, TEAL, 7);
      }
      for (var j = 0; j < LP; j++) {
        var b = ((j + 0.5) / Math.max(1, LP)) * Math.PI * 2 + 1.1;
        P.circle(1.05 * Math.cos(b), 1.05 * Math.sin(b), 0.28, AMBER2, 2);
      }
      P.label(0, 2.6, info[0], INK, 'center');
      _set('est2chemBondBPV', BP + ' bonds');
      _set('est2chemBondLPV', LP + (LP === 1 ? ' lone pair' : ' lone pairs'));
      _set('est2chemBondShape', info[0]);
      _set('est2chemBondHyb', info[1] + ' (SN = ' + sn + ')');
      _set('est2chemBondPol', info[2]);
      var d = document.getElementById('est2chemBondDataDesc'), rw = document.getElementById('est2chemBondDataRows');
      if (d) d.textContent = BP + ' bonding + ' + LP + ' lone pairs -> Steric Number ' + sn + ', ' + info[0] + ', ' + info[1] + '.';
      if (rw) renderDataRows(rw, [['Steric Number', String(sn)], ['Molecular Shape', info[0]], ['Hybridization', info[1]], ['Polarity', info[2]]]);
    }
    function upd() { BP = parseInt(bpEl ? bpEl.value : '4', 10); LP = parseInt(lpEl ? lpEl.value : '2', 10); redrawAll(); }
    register(canvas, draw);
    if (bpEl) bpEl.addEventListener('input', upd);
    if (lpEl) lpEl.addEventListener('input', upd);
  })();

  /* 3. est2chem-stoichiometry-moles: Limiting Reactant (Fe2O3 + 3 CO -> 2 Fe + 3 CO2) */
  (function () {
    var canvas = document.getElementById('est2chemStoichCanvas'); if (!canvas) return;
    var aEl = document.getElementById('est2chemStoichA'), bEl = document.getElementById('est2chemStoichB');
    var nA = parseFloat((aEl && aEl.value) || '3'), nB = parseFloat((bEl && bEl.value) || '7');
    wireDataToggle(document.getElementById('est2chemStoichDataBtn'), document.getElementById('est2chemStoichDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Match exact stoichiometric ratio 1:3 (e.g. n(Fe2O3) = 4, n(CO) = 12) so zero reactant remains.', ar: 'اضبط النسبة المولية المضبوطة 1:3 لتلاشي المتفاعل الفائض تماماً.' },
        check: function () { return Math.abs(nB - 3 * nA) < 0.01; }
      });
    }
    function draw(ctx, w, ht) {
      var extA = nA, extB = nB / 3, lim = Math.min(extA, extB);
      var fe = 2 * lim, remA = Math.max(0, nA - lim), remB = Math.max(0, nB - 3 * lim);
      var limStr = Math.abs(extA - extB) < 1e-6 ? 'Stoichiometric (0 excess)' : (extB < extA ? 'CO (ratio ' + (nB / nA).toFixed(2) + ' < 3)' : 'Fe2O3 (ratio ' + (nB / nA).toFixed(2) + ' > 3)');
      var remStr = Math.abs(extA - extB) < 1e-6 ? '0.00 mol excess' : (remA > 0 ? remA.toFixed(2) + ' mol Fe2O3' : remB.toFixed(2) + ' mol CO');
      var yMax = Math.max(14, Math.ceil(Math.max(nA, nB, fe) * 1.2));
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 5, ymin: 0, ymax: yMax }, { l: 40, r: 16, t: 16, b: 26 });
      P.clear(); P.grid();
      P.segment(1.0, 0, 1.0, nA, INDIGO, 22);
      P.segment(2.3, 0, 2.3, nB, AMBER2, 22);
      P.segment(3.6, 0, 3.6, fe, TEAL, 22);
      P.label(1.0, nA + yMax * 0.05, 'Fe2O3: ' + nA, INK, 'center');
      P.label(2.3, nB + yMax * 0.05, 'CO: ' + nB, INK, 'center');
      P.label(3.6, fe + yMax * 0.05, 'Fe: ' + fe.toFixed(2), INK, 'center');
      _set('est2chemStoichAV', nA + ' mol');
      _set('est2chemStoichBV', nB + ' mol');
      _set('est2chemStoichLim', limStr);
      _set('est2chemStoichProd', fe.toFixed(2) + ' mol Fe');
      _set('est2chemStoichRem', remStr);
      var d = document.getElementById('est2chemStoichDataDesc'), rw = document.getElementById('est2chemStoichDataRows');
      if (d) d.textContent = nA + ' mol Fe2O3 + ' + nB + ' mol CO produces ' + fe.toFixed(2) + ' mol Fe; limiting: ' + limStr + '.';
      if (rw) renderDataRows(rw, [['Limiting Reagent', limStr], ['Fe Produced', fe.toFixed(2) + ' mol'], ['Excess Left', remStr]]);
    }
    function upd() { nA = parseFloat(aEl ? aEl.value : '3'); nB = parseFloat(bEl ? bEl.value : '7'); redrawAll(); }
    register(canvas, draw);
    if (aEl) aEl.addEventListener('input', upd);
    if (bEl) bEl.addEventListener('input', upd);
  })();

  /* 4. est2chem-states-gases-solutions: Ideal Gas P vs T & van't Hoff Freezing Depression */
  (function () {
    var canvas = document.getElementById('est2chemGasCanvas'); if (!canvas) return;
    var tEl = document.getElementById('est2chemGasT'), sEl = document.getElementById('est2chemGasSalt');
    var T = parseFloat((tEl && tEl.value) || '300'), salt = (sEl && sEl.value) || 'cacl2';
    var VHOFF = { none: [1, 'Glucose (i=1)'], nacl: [2, 'NaCl (i=2)'], cacl2: [3, 'CaCl2 (i=3)'] };
    wireDataToggle(document.getElementById('est2chemGasDataBtn'), document.getElementById('est2chemGasDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Double pressure to 2.00 atm (T = 600 K) while maximizing freezing depression with CaCl2.', ar: 'ضاعف الضغط إلى 2.00 atm عند 600 K مع اختيار CaCl2 لأقصى انخفاض تجمد.' },
        check: function () { return Math.abs(T - 600) < 1 && salt === 'cacl2'; }
      });
    }
    function draw(ctx, w, ht) {
      var p = T / 300, vh = VHOFF[salt] || VHOFF.cacl2, eff = 0.50 * vh[0], tf = -1.86 * eff;
      var P = new Plot(ctx, w, ht, { xmin: 180, xmax: 620, ymin: 0, ymax: 2.4 }, { l: 42, r: 16, t: 16, b: 26 });
      P.clear(); P.grid();
      P.curve(function (temp) { return temp / 300; }, INDIGO, 2.4);
      P.dot(T, p, AMBER2, 7);
      P.label(T, p + 0.16, p.toFixed(2) + ' atm', INK, 'center');
      _set('est2chemGasTV', T + ' K');
      _set('est2chemGasP', p.toFixed(2) + ' atm');
      _set('est2chemGasTf', tf.toFixed(2) + ' °C');
      _set('est2chemGasEff', eff.toFixed(2) + ' m ions');
      var d = document.getElementById('est2chemGasDataDesc'), rw = document.getElementById('est2chemGasDataRows');
      if (d) d.textContent = 'At T=' + T + ' K, P=' + p.toFixed(2) + ' atm; 0.50 m ' + vh[1] + ' freezes at ' + tf.toFixed(2) + ' C.';
      if (rw) renderDataRows(rw, [['Kelvin Temp', T + ' K'], ['Cylinder Pressure', p.toFixed(2) + ' atm'], ['Solute', vh[1]], ['Freezing Point', tf.toFixed(2) + ' °C']]);
    }
    function upd() { T = parseFloat(tEl ? tEl.value : '300'); salt = sEl ? sEl.value : 'cacl2'; redrawAll(); }
    register(canvas, draw);
    if (tEl) tEl.addEventListener('input', upd);
    if (sEl) sEl.addEventListener('change', upd);
  })();

  /* 5. est2chem-thermochemistry-kinetics: Gibbs Free Energy Crossover */
  (function () {
    var canvas = document.getElementById('est2chemThmCanvas'); if (!canvas) return;
    var hEl = document.getElementById('est2chemThmH'), tEl = document.getElementById('est2chemThmT');
    var dH = parseFloat((hEl && hEl.value) || '60'), T = parseFloat((tEl && tEl.value) || '500'), dS = 0.20;
    wireDataToggle(document.getElementById('est2chemThmDataBtn'), document.getElementById('est2chemThmDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Find exact crossover equilibrium (ΔG = 0.0 kJ/mol, e.g. ΔH = +100 kJ, T = 500 K).', ar: 'اضبط التوازن الدقيق ΔG = 0 (مثل ΔH = +100 و T = 500 K).' },
        check: function () { return Math.abs(dH - T * dS) < 0.5; }
      });
    }
    function draw(ctx, w, ht) {
      var dG = dH - T * dS, state = dG < -0.5 ? 'Spontaneous (ΔG < 0)' : (dG > 0.5 ? 'Nonspontaneous (ΔG > 0)' : 'At Equilibrium (ΔG = 0)');
      var P = new Plot(ctx, w, ht, { xmin: 100, xmax: 1000, ymin: -220, ymax: 140 }, { l: 46, r: 16, t: 16, b: 26 });
      P.clear(); P.grid(); P.hline(0, AXIS, [4, 4], 1.5);
      P.curve(function (temp) { return dH - temp * dS; }, INDIGO, 2.4);
      P.dot(T, dG, dG <= 0 ? TEAL : ROSE, 7);
      P.label(T, dG + 18, 'ΔG=' + dG.toFixed(1), INK, 'center');
      _set('est2chemThmHV', (dH >= 0 ? '+' : '') + dH + ' kJ');
      _set('est2chemThmTV', T + ' K');
      _set('est2chemThmS', '+0.20 kJ/K·mol');
      _set('est2chemThmG', dG.toFixed(1) + ' kJ/mol');
      _set('est2chemThmSp', state);
      var d = document.getElementById('est2chemThmDataDesc'), rw = document.getElementById('est2chemThmDataRows');
      if (d) d.textContent = 'ΔG = ' + dH + ' - (' + T + ')(0.20) = ' + dG.toFixed(1) + ' kJ/mol -> ' + state + '.';
      if (rw) renderDataRows(rw, [['ΔH', dH + ' kJ/mol'], ['ΔS', '+0.20 kJ/K·mol'], ['Temp T', T + ' K'], ['ΔG', dG.toFixed(1) + ' kJ/mol']]);
    }
    function upd() { dH = parseFloat(hEl ? hEl.value : '60'); T = parseFloat(tEl ? tEl.value : '500'); redrawAll(); }
    register(canvas, draw);
    if (hEl) hEl.addEventListener('input', upd);
    if (tEl) tEl.addEventListener('input', upd);
  })();

  /* 6. est2chem-equilibrium-acids-bases: Henderson-Hasselbalch Buffer Simulator */
  (function () {
    var canvas = document.getElementById('est2chemEqCanvas'); if (!canvas) return;
    var bEl = document.getElementById('est2chemEqBase'), aEl = document.getElementById('est2chemEqAcid');
    var base = parseFloat((bEl && bEl.value) || '50'), acid = parseFloat((aEl && aEl.value) || '50'), pKa = 4.74;
    wireDataToggle(document.getElementById('est2chemEqDataBtn'), document.getElementById('est2chemEqDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Push conjugate base ratio [A-]/[HA] to 10:1 (100 mM base / 10 mM acid) to hit pH = pKa + 1 = 5.74.', ar: 'اضبط نسبة القاعدة إلى الحمض عند 10:1 لبلوغ pH = 5.74 (حد السعة العليا للمنظم).' },
        check: function () { return Math.abs(base / acid - 10) < 0.05; }
      });
    }
    function draw(ctx, w, ht) {
      var ratio = base / acid, ph = pKa + Math.log10(ratio);
      var cap = (ratio >= 0.1 && ratio <= 10) ? 'Effective Buffer Range' : 'Outside ±1 Buffer Window';
      var P = new Plot(ctx, w, ht, { xmin: 0.05, xmax: 10.5, ymin: 3.0, ymax: 6.5 }, { l: 42, r: 16, t: 16, b: 26 });
      P.clear(); P.grid(); P.hline(pKa, AMBER2, [4, 4], 1.5);
      P.curve(function (r) { return r <= 0 ? NaN : pKa + Math.log10(r); }, INDIGO, 2.4);
      P.dot(Math.min(10, ratio), ph, TEAL, 7);
      P.label(Math.min(9.5, Math.max(1.2, ratio)), ph + 0.25, 'pH=' + ph.toFixed(2), INK, 'center');
      _set('est2chemEqBaseV', base + ' mM');
      _set('est2chemEqAcidV', acid + ' mM');
      _set('est2chemEqPh', ph.toFixed(2));
      _set('est2chemEqRat', ratio.toFixed(2));
      _set('est2chemEqCap', cap);
      var d = document.getElementById('est2chemEqDataDesc'), rw = document.getElementById('est2chemEqDataRows');
      if (d) d.textContent = 'pH = 4.74 + log10(' + ratio.toFixed(2) + ') = ' + ph.toFixed(2) + ' (' + cap + ').';
      if (rw) renderDataRows(rw, [['[A⁻] Base', base + ' mM'], ['[HA] Acid', acid + ' mM'], ['Ratio [A⁻]/[HA]', ratio.toFixed(2)], ['Buffer pH', ph.toFixed(2)]]);
    }
    function upd() { base = parseFloat(bEl ? bEl.value : '50'); acid = parseFloat(aEl ? aEl.value : '50'); redrawAll(); }
    register(canvas, draw);
    if (bEl) bEl.addEventListener('input', upd);
    if (aEl) aEl.addEventListener('input', upd);
  })();

  /* 7. est2chem-redox-electrochemistry: Galvanic Cell Potential & Faraday Electroplating */
  (function () {
    var canvas = document.getElementById('est2chemRedoxCanvas'); if (!canvas) return;
    var cEl = document.getElementById('est2chemRedoxCath'), qEl = document.getElementById('est2chemRedoxQ');
    var cath = (cEl && cEl.value) || 'au', Q = parseFloat((qEl && qEl.value) || '3');
    var CATHS = { ag: [0.80, 1, 'Ag'], cu: [0.34, 2, 'Cu'], au: [1.50, 3, 'Au'] };
    wireDataToggle(document.getElementById('est2chemRedoxDataBtn'), document.getElementById('est2chemRedoxDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Plating Gold (Au3+) with 6 F charge deposits 2.00 mol Au at +2.26 V vs Zn(-0.76 V).', ar: 'استخدم قطب الذهب Au3+ مع 6 فاراداي لترسيب 2.00 مول ذهب بجهد +2.26 V.' },
        check: function () { return cath === 'au' && Math.abs(Q - 6) < 0.1; }
      });
    }
    function draw(ctx, w, ht) {
      var info = CATHS[cath] || CATHS.au, eCell = info[0] - (-0.76), mols = Q / info[1];
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: -1.0, ymax: 2.6 }, { l: 42, r: 16, t: 16, b: 26 });
      P.clear(); P.grid(); P.hline(0, AXIS, [3, 3], 1.2);
      P.segment(1.0, 0, 1.0, -0.76, ROSE, 20);
      P.segment(2.0, 0, 2.0, info[0], INDIGO, 20);
      P.segment(3.0, 0, 3.0, eCell, TEAL, 20);
      P.label(1.0, -0.92, 'Zn: -0.76V', INK, 'center');
      P.label(2.0, info[0] + 0.15, info[2] + ': +' + info[0].toFixed(2) + 'V', INK, 'center');
      P.label(3.0, eCell + 0.15, 'E°cell: +' + eCell.toFixed(2) + 'V', INK, 'center');
      _set('est2chemRedoxQV', Q + ' F');
      _set('est2chemRedoxE', '+' + eCell.toFixed(2) + ' V');
      _set('est2chemRedoxG', 'Spontaneous (ΔG < 0)');
      _set('est2chemRedoxM', mols.toFixed(2) + ' mol ' + info[2]);
      var d = document.getElementById('est2chemRedoxDataDesc'), rw = document.getElementById('est2chemRedoxDataRows');
      if (d) d.textContent = 'Cell E° = +' + eCell.toFixed(2) + ' V vs Zn; ' + Q + ' F plates ' + mols.toFixed(2) + ' mol ' + info[2] + ' (n=' + info[1] + ').';
      if (rw) renderDataRows(rw, [['Cathode', info[2] + ' (+' + info[0].toFixed(2) + ' V)'], ['Cell E°cell', '+' + eCell.toFixed(2) + ' V'], ['Charge Q', Q + ' F'], ['Plated Metal', mols.toFixed(2) + ' mol ' + info[2]]]);
    }
    function upd() { cath = cEl ? cEl.value : 'au'; Q = parseFloat(qEl ? qEl.value : '3'); redrawAll(); }
    register(canvas, draw);
    if (cEl) cEl.addEventListener('change', upd);
    if (qEl) qEl.addEventListener('input', upd);
  })();

  /* 8. est2chem-organic-environmental: Hydrocarbon IHD & Functional Classifier */
  (function () {
    var canvas = document.getElementById('est2chemOrgCanvas'); if (!canvas) return;
    var cEl = document.getElementById('est2chemOrgC'), hEl = document.getElementById('est2chemOrgH');
    var C = parseInt((cEl && cEl.value) || '4', 10), H = parseInt((hEl && hEl.value) || '8', 10);
    wireDataToggle(document.getElementById('est2chemOrgDataBtn'), document.getElementById('est2chemOrgDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Create a benzene-like aromatic hydrocarbon signature (C = 6, H = 6 -> IHD = 4).', ar: 'كوّن صيغة هيدروكربون عطري كالبنزين C6H6 لإثبات معامل عدم التشبع IHD = 4.' },
        check: function () { return C === 6 && H === 6; }
      });
    }
    function draw(ctx, w, ht) {
      var ihd = Math.max(0, C + 1 - H / 2);
      var fam = ihd === 0 ? 'Saturated Alkane' : (ihd === 1 ? 'Alkene or Cycloalkane' : (ihd === 2 ? 'Alkyne or Diene' : (ihd >= 4 ? 'Aromatic / Polyene' : 'Triene / Polycyclic')));
      var P = new Plot(ctx, w, ht, { xmin: 1, xmax: 9, ymin: 0, ymax: 10 }, { l: 42, r: 16, t: 16, b: 26 });
      P.clear(); P.grid();
      P.curve(function (cVal) { return Math.max(0, cVal + 1 - H / 2); }, INDIGO, 2.2);
      P.dot(C, ihd, AMBER2, 7);
      P.label(C, ihd + 0.7, 'C' + C + 'H' + H + ' (IHD=' + ihd + ')', INK, 'center');
      _set('est2chemOrgCV', 'C = ' + C);
      _set('est2chemOrgHV', 'H = ' + H);
      _set('est2chemOrgIhd', 'IHD = ' + ihd);
      _set('est2chemOrgFam', fam);
      _set('est2chemOrgBond', ihd + ' mol H₂ (if acyclic)');
      var d = document.getElementById('est2chemOrgDataDesc'), rw = document.getElementById('est2chemOrgDataRows');
      if (d) d.textContent = 'C' + C + 'H' + H + ': IHD = ' + C + '+1-' + (H / 2) + ' = ' + ihd + ' (' + fam + ').';
      if (rw) renderDataRows(rw, [['Formula', 'C' + C + 'H' + H], ['Degree of Unsaturation', 'IHD = ' + ihd], ['Likely Family', fam], ['Hydrogenation Uptake', ihd + ' mol H₂']]);
    }
    function upd() { C = parseInt(cEl ? cEl.value : '4', 10); H = parseInt(hEl ? hEl.value : '8', 10); redrawAll(); }
    register(canvas, draw);
    if (cEl) cEl.addEventListener('input', upd);
    if (hEl) hEl.addEventListener('input', upd);
  })();
})(window.ClipSATCanvas);
