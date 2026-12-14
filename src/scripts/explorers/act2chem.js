/* Interactive explorers for /act2chem/ & /ar/act2chem/ (ACT Subject Test — Chemistry). */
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

  /* 1. act2chem-matter-atomic-theory: Mass Spec Isotope Blend & TLC Rf */
  (function () {
    var canvas = document.getElementById('act2chemAtomCanvas'); if (!canvas) return;
    var pEl = document.getElementById('act2chemAtomPct'), sEl = document.getElementById('act2chemAtomSolvent');
    var pct = parseFloat((pEl && pEl.value) || '60'), solv = parseFloat((sEl && sEl.value) || '12');
    wireDataToggle(document.getElementById('act2chemAtomDataBtn'), document.getElementById('act2chemAtomDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Reproduce natural Gallium mass (69.7 amu -> 65% Isotope-69) and set solvent front to 18 cm (Rf = 0.500).', ar: 'حاكِ الكتلة الذرية للغاليوم (65% للنظير-69) مع جبهة مذيب 18 cm.' },
        check: function () { return Math.abs(pct - 65) < 1 && Math.abs(solv - 18) < 0.5; }
      });
    }
    function draw(ctx, w, ht) {
      var mass = (pct * 69 + (100 - pct) * 71) / 100, rf = 9.0 / solv;
      var dom = pct > 50 ? 'Isotope-69 taller' : (pct < 50 ? 'Isotope-71 taller' : 'Equal 50:50 peaks');
      var P = new Plot(ctx, w, ht, { xmin: 67, xmax: 73, ymin: 0, ymax: 105 }, { l: 42, r: 16, t: 16, b: 26 });
      P.clear(); P.grid();
      P.segment(69, 0, 69, pct, INDIGO, 22);
      P.segment(71, 0, 71, 100 - pct, AMBER2, 22);
      P.vline(mass, TEAL, [4, 4], 2);
      P.label(mass, 95, 'Avg ' + mass.toFixed(2), INK, 'center');
      _set('act2chemAtomPctV', pct + '%');
      _set('act2chemAtomSolvV', solv + ' cm');
      _set('act2chemAtomMass', mass.toFixed(2) + ' amu');
      _set('act2chemAtomRf', rf.toFixed(3));
      _set('act2chemAtomDom', dom);
      var d = document.getElementById('act2chemAtomDataDesc'), rw = document.getElementById('act2chemAtomDataRows');
      if (d) d.textContent = pct + '% (69 amu) + ' + (100 - pct) + '% (71 amu) = ' + mass.toFixed(2) + ' amu; Rf = 9.0/' + solv + ' = ' + rf.toFixed(3) + '.';
      if (rw) renderDataRows(rw, [['Lighter Peak', pct + '%'], ['Weighted Mass', mass.toFixed(2) + ' amu'], ['TLC Solvent Front', solv + ' cm'], ['Retention Rf', rf.toFixed(3)]]);
    }
    function upd() { pct = parseFloat(pEl ? pEl.value : '60'); solv = parseFloat(sEl ? sEl.value : '12'); redrawAll(); }
    register(canvas, draw);
    if (pEl) pEl.addEventListener('input', upd);
    if (sEl) sEl.addEventListener('input', upd);
  })();

  /* 2. act2chem-chemical-bonding: Coulomb Lattice & MO Bond Order */
  (function () {
    var canvas = document.getElementById('act2chemBondCanvas'); if (!canvas) return;
    var qEl = document.getElementById('act2chemBondQ1'), mEl = document.getElementById('act2chemBondMo');
    var qProd = parseFloat((qEl && qEl.value) || '4'), anti = parseFloat((mEl && mEl.value) || '4');
    wireDataToggle(document.getElementById('act2chemBondDataBtn'), document.getElementById('act2chemBondDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Build N2 triple-bond order (BO = 3.0 with 2 antibonding electrons) and MgO lattice factor (|q1*q2| = 4).', ar: 'اضبط رتبة الرابطة الثلاثية BO=3.0 (إلكترونان مضادان) ومعامل شبكة MgO = 4.' },
        check: function () { return Math.abs(qProd - 4) < 0.1 && Math.abs(anti - 2) < 0.1; }
      });
    }
    function draw(ctx, w, ht) {
      var bo = (8 - anti) / 2, mag = qProd >= 4 ? 'High-melting oxide/nitride' : 'Monovalent alkali halide';
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: 10 }, { l: 42, r: 16, t: 16, b: 26 });
      P.clear(); P.grid();
      P.segment(1.1, 0, 1.1, qProd, INDIGO, 24);
      P.segment(2.8, 0, 2.8, bo, TEAL, 24);
      P.label(1.1, qProd + 0.4, 'Lattice ' + qProd.toFixed(1) + 'x', INK, 'center');
      P.label(2.8, bo + 0.4, 'BO = ' + bo.toFixed(1), INK, 'center');
      _set('act2chemBondQ1V', '|q₁·q₂| = ' + qProd);
      _set('act2chemBondMoV', anti + ' anti e⁻');
      _set('act2chemBondLat', qProd.toFixed(1) + '× vs NaCl');
      _set('act2chemBondOrd', bo.toFixed(1));
      _set('act2chemBondMag', mag);
      var d = document.getElementById('act2chemBondDataDesc'), rw = document.getElementById('act2chemBondDataRows');
      if (d) d.textContent = '|q1*q2| = ' + qProd + ', Bond Order = (8 - ' + anti + ')/2 = ' + bo.toFixed(1) + '.';
      if (rw) renderDataRows(rw, [['Coulomb Factor', qProd.toFixed(1) + 'x'], ['Bond Order', bo.toFixed(1)], ['Crystal Class', mag]]);
    }
    function upd() { qProd = parseFloat(qEl ? qEl.value : '4'); anti = parseFloat(mEl ? mEl.value : '4'); redrawAll(); }
    register(canvas, draw);
    if (qEl) qEl.addEventListener('input', upd);
    if (mEl) mEl.addEventListener('input', upd);
  })();

  /* 3. act2chem-reactions-stoichiometry: Two-Step Yield Multiplier */
  (function () {
    var canvas = document.getElementById('act2chemRxnCanvas'); if (!canvas) return;
    var y1El = document.getElementById('act2chemRxnY1'), y2El = document.getElementById('act2chemRxnY2');
    var y1 = parseFloat((y1El && y1El.value) || '80'), y2 = parseFloat((y2El && y2El.value) || '75');
    wireDataToggle(document.getElementById('act2chemRxnDataBtn'), document.getElementById('act2chemRxnDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Push overall two-step recovery to >= 81.0% (e.g. 90% and 90% consecutive yields).', ar: 'ارفع المردود الصافي للخطوتين إلى 81.0% فأعلى.' },
        check: function () { return (y1 * y2) / 100 >= 81; }
      });
    }
    function draw(ctx, w, ht) {
      var net = (y1 * y2) / 100, molC = net / 10, waste = 100 - net;
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: 110 }, { l: 42, r: 16, t: 16, b: 26 });
      P.clear(); P.grid();
      P.segment(0.9, 0, 0.9, y1, INDIGO, 22);
      P.segment(2.0, 0, 2.0, y2, AMBER2, 22);
      P.segment(3.1, 0, 3.1, net, TEAL, 22);
      P.label(0.9, y1 + 4, 'Y1: ' + y1 + '%', INK, 'center');
      P.label(2.0, y2 + 4, 'Y2: ' + y2 + '%', INK, 'center');
      P.label(3.1, net + 4, 'Net: ' + net.toFixed(1) + '%', INK, 'center');
      _set('act2chemRxnY1V', y1 + '%');
      _set('act2chemRxnY2V', y2 + '%');
      _set('act2chemRxnNet', net.toFixed(1) + '%');
      _set('act2chemRxnMol', molC.toFixed(2) + ' mol C');
      _set('act2chemRxnWaste', waste.toFixed(1) + '% lost');
      var d = document.getElementById('act2chemRxnDataDesc'), rw = document.getElementById('act2chemRxnDataRows');
      if (d) d.textContent = y1 + '% x ' + y2 + '% = ' + net.toFixed(1) + '% overall -> ' + molC.toFixed(2) + ' mol C from 10 mol feed.';
      if (rw) renderDataRows(rw, [['Step 1 / Step 2', y1 + '% / ' + y2 + '%'], ['Overall Yield', net.toFixed(1) + '%'], ['Final Product', molC.toFixed(2) + ' mol C'], ['Loss', waste.toFixed(1) + '%']]);
    }
    function upd() { y1 = parseFloat(y1El ? y1El.value : '80'); y2 = parseFloat(y2El ? y2El.value : '75'); redrawAll(); }
    register(canvas, draw);
    if (y1El) y1El.addEventListener('input', upd);
    if (y2El) y2El.addEventListener('input', upd);
  })();

  /* 4. act2chem-gases-liquids-solutions: Graham Effusion & Manifold Valve Mixing */
  (function () {
    var canvas = document.getElementById('act2chemGasCanvas'); if (!canvas) return;
    var pairEl = document.getElementById('act2chemGasPair'), p2El = document.getElementById('act2chemGasP2');
    var pair = (pairEl && pairEl.value) || 'he-so2', p2 = parseFloat((p2El && p2El.value) || '5');
    var PAIRS = {
      'he-so2': [4.0, 'He vs SO2'],
      'h2-o2': [4.0, 'H2 vs O2'],
      'ch4-so2': [2.0, 'CH4 vs SO2']
    };
    wireDataToggle(document.getElementById('act2chemGasDataBtn'), document.getElementById('act2chemGasDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Compare CH4 vs SO2 (2.00x Graham ratio) and balance the manifold to P_final = 5.00 atm (Bulb B = 7 atm).', ar: 'اختر CH4 مقابل SO2 واضبط ضغط الدورق B عند 7 atm ليبلغ الضغط النهائي 5.00 atm.' },
        check: function () { return pair === 'ch4-so2' && Math.abs(p2 - 7) < 0.1; }
      });
    }
    function draw(ctx, w, ht) {
      var info = PAIRS[pair] || PAIRS['he-so2'], pMix = (2 * 2 + 3 * p2) / 5;
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: 10 }, { l: 42, r: 16, t: 16, b: 26 });
      P.clear(); P.grid();
      P.segment(1.0, 0, 1.0, 2, INDIGO, 22);
      P.segment(2.0, 0, 2.0, p2, AMBER2, 22);
      P.segment(3.0, 0, 3.0, pMix, TEAL, 22);
      P.label(1.0, 2.4, 'PA=2 atm (2L)', INK, 'center');
      P.label(2.0, p2 + 0.4, 'PB=' + p2 + ' atm (3L)', INK, 'center');
      P.label(3.0, pMix + 0.4, 'Pmix=' + pMix.toFixed(2) + ' atm', INK, 'center');
      _set('act2chemGasP2V', p2 + ' atm');
      _set('act2chemGasRatio', info[0].toFixed(2) + '× faster');
      _set('act2chemGasMixP', pMix.toFixed(2) + ' atm');
      _set('act2chemGasKmt', '1 : 1 identical');
      var d = document.getElementById('act2chemGasDataDesc'), rw = document.getElementById('act2chemGasDataRows');
      if (d) d.textContent = info[1] + ' effusion ratio = ' + info[0].toFixed(2) + 'x; 2L(2atm) + 3L(' + p2 + 'atm) -> P_mix = ' + pMix.toFixed(2) + ' atm.';
      if (rw) renderDataRows(rw, [['Graham Ratio', info[0].toFixed(2) + 'x'], ['Bulb B (3L)', p2 + ' atm'], ['Final P_mix', pMix.toFixed(2) + ' atm'], ['KE Ratio', '1 : 1 identical']]);
    }
    function upd() { pair = pairEl ? pairEl.value : 'he-so2'; p2 = parseFloat(p2El ? p2El.value : '5'); redrawAll(); }
    register(canvas, draw);
    if (pairEl) pairEl.addEventListener('change', upd);
    if (p2El) p2El.addEventListener('input', upd);
  })();

  /* 5. act2chem-energetics-rates: Rate Law Order & Bomb Calorimeter */
  (function () {
    var canvas = document.getElementById('act2chemRateCanvas'); if (!canvas) return;
    var mEl = document.getElementById('act2chemRateM'), cEl = document.getElementById('act2chemRateCal');
    var m = parseInt((mEl && mEl.value) || '2', 10), cal = parseFloat((cEl && cEl.value) || '3');
    var UNITS = { 0: 'M·s⁻¹', 1: 's⁻¹', 2: 'M⁻¹·s⁻¹' };
    wireDataToggle(document.getElementById('act2chemRateDataBtn'), document.getElementById('act2chemRateDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Observe zero-order concentration invariance (m = 0) and set calorimeter constant to 5 kJ/°C (q = 45.0 kJ).', ar: 'اضبط الرتبة m=0 لثبات السرعة ثم اضبط ثابت المسعر على 5 kJ/°C.' },
        check: function () { return m === 0 && Math.abs(cal - 5) < 0.1; }
      });
    }
    function draw(ctx, w, ht) {
      var fac = Math.pow(3, m), qRel = 20 + 5 * cal;
      var P = new Plot(ctx, w, ht, { xmin: 0.5, xmax: 3.5, ymin: 0, ymax: 10 }, { l: 42, r: 16, t: 16, b: 26 });
      P.clear(); P.grid();
      P.curve(function (x) { return Math.pow(x, m); }, INDIGO, 2.4);
      P.dot(3, fac, AMBER2, 7);
      P.label(2.7, Math.min(9.2, fac + 0.5), '3^' + m + ' = ' + fac + 'x', INK, 'center');
      _set('act2chemRateMV', 'm = ' + m);
      _set('act2chemRateCalV', cal + ' kJ/°C');
      _set('act2chemRateFactor', fac + '× faster rate');
      _set('act2chemRateQ', qRel.toFixed(1) + ' kJ released');
      _set('act2chemRateUnit', UNITS[m] || 'M⁻¹·s⁻¹');
      var d = document.getElementById('act2chemRateDataDesc'), rw = document.getElementById('act2chemRateDataRows');
      if (d) d.textContent = 'Tripling [X] at order m=' + m + ' gives ' + fac + 'x rate; q_rxn (dT=5°C) = ' + qRel.toFixed(1) + ' kJ.';
      if (rw) renderDataRows(rw, [['Order m', String(m)], ['3x Multiplier', fac + 'x rate'], ['Total Heat q', qRel.toFixed(1) + ' kJ'], ['Rate k Units', UNITS[m] || 'M⁻¹·s⁻¹']]);
    }
    function upd() { m = parseInt(mEl ? mEl.value : '2', 10); cal = parseFloat(cEl ? cEl.value : '3'); redrawAll(); }
    register(canvas, draw);
    if (mEl) mEl.addEventListener('input', upd);
    if (cEl) cEl.addEventListener('input', upd);
  })();

  /* 6. act2chem-chemical-equilibrium: Q vs K Shift & Common Ion Ksp */
  (function () {
    var canvas = document.getElementById('act2chemEqCanvas'); if (!canvas) return;
    var cEl = document.getElementById('act2chemEqC'), iEl = document.getElementById('act2chemEqIon');
    var cVal = parseFloat((cEl && cEl.value) || '4'), ionStep = parseFloat((iEl && iEl.value) || '2');
    wireDataToggle(document.getElementById('act2chemEqDataBtn'), document.getElementById('act2chemEqDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Force strong reverse shift ([C] = 6 M -> Q = 9.00 > K = 4) and maximize common-ion suppression ([Cl-] = 0.5 M).', ar: 'اضبط الناتج C=6 M لدفع التفاعل عكسياً مع أعلى تركيز أيون مشترك 0.5 M.' },
        check: function () { return Math.abs(cVal - 6) < 0.1 && Math.abs(ionStep - 5) < 0.1; }
      });
    }
    function draw(ctx, w, ht) {
      var Q = (cVal * cVal) / 4, Kval = 4, cl = 0.1 * ionStep, sol = 2.0e-10 / cl;
      var shift = Math.abs(Q - Kval) < 0.05 ? 'At Equilibrium' : (Q < Kval ? 'Forward (-> Products)' : 'Reverse (<- Reactants)');
      var P = new Plot(ctx, w, ht, { xmin: 0.5, xmax: 6.5, ymin: 0, ymax: 10 }, { l: 42, r: 16, t: 16, b: 26 });
      P.clear(); P.grid(); P.hline(Kval, TEAL, [4, 4], 1.8);
      P.curve(function (x) { return (x * x) / 4; }, INDIGO, 2.4);
      P.dot(cVal, Q, Q > Kval ? ROSE : TEAL, 7);
      P.label(cVal, Math.min(9.2, Q + 0.6), 'Q=' + Q.toFixed(2), INK, 'center');
      _set('act2chemEqCV', cVal + ' M');
      _set('act2chemEqIonV', cl.toFixed(1) + ' M');
      _set('act2chemEqQ', 'Q = ' + Q.toFixed(2) + (Math.abs(Q - Kval) < 0.05 ? ' (= K)' : (Q < Kval ? ' (< K)' : ' (> K)')));
      _set('act2chemEqShift', shift);
      _set('act2chemEqSol', sol.toExponential(1) + ' M');
      var d = document.getElementById('act2chemEqDataDesc'), rw = document.getElementById('act2chemEqDataRows');
      if (d) d.textContent = 'Q = [' + cVal + ']^2 / 4 = ' + Q.toFixed(2) + ' vs K=4 (' + shift + '); [Ag+] = ' + sol.toExponential(1) + ' M.';
      if (rw) renderDataRows(rw, [['Quotient Q', Q.toFixed(2)], ['Direction', shift], ['Common [Cl⁻]', cl.toFixed(1) + ' M'], ['[Ag⁺] Solubility', sol.toExponential(1) + ' M']]);
    }
    function upd() { cVal = parseFloat(cEl ? cEl.value : '4'); ionStep = parseFloat(iEl ? iEl.value : '2'); redrawAll(); }
    register(canvas, draw);
    if (cEl) cEl.addEventListener('input', upd);
    if (iEl) iEl.addEventListener('input', upd);
  })();

  /* 7. act2chem-acids-bases-redox: Ostwald Percent Ionization & Faraday Mass */
  (function () {
    var canvas = document.getElementById('act2chemAcidCanvas'); if (!canvas) return;
    var dEl = document.getElementById('act2chemAcidDil'), cEl = document.getElementById('act2chemAcidCur');
    var C = parseFloat((dEl && dEl.value) || '0.01'), cur = parseFloat((cEl && cEl.value) || '2'), Ka = 1e-5;
    wireDataToggle(document.getElementById('act2chemAcidDataBtn'), document.getElementById('act2chemAcidDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Dilute to 0.001 M (10.0% Ostwald ionization) while plating 32.0 g Cu at max current (5 x 19.3 A).', ar: 'خفف الحمض إلى 0.001 M لإثبات تضاعف نسبة التأين مع ترسيب 32.0 g نحاس.' },
        check: function () { return C <= 0.0015 && Math.abs(cur - 5) < 0.1; }
      });
    }
    function draw(ctx, w, ht) {
      var hConc = Math.sqrt(Ka * C), pct = (hConc / C) * 100, ph = -Math.log10(hConc), cu = cur * 6.4;
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 6, ymin: 0, ymax: 36 }, { l: 42, r: 16, t: 16, b: 26 });
      P.clear(); P.grid();
      P.curve(function (x) { return x * 6.4; }, INDIGO, 2.2);
      P.dot(cur, cu, TEAL, 7);
      P.label(cur, cu + 2.5, cu.toFixed(1) + ' g Cu', INK, 'center');
      _set('act2chemAcidCurV', (cur * 19.3).toFixed(1) + ' A (1000 s)');
      _set('act2chemAcidPct', pct.toFixed(2) + '% ionized');
      _set('act2chemAcidPh', 'pH = ' + ph.toFixed(2));
      _set('act2chemAcidCu', cu.toFixed(1) + ' g Cu');
      var d = document.getElementById('act2chemAcidDataDesc'), rw = document.getElementById('act2chemAcidDataRows');
      if (d) d.textContent = 'At C=' + C + ' M, Ka=1e-5: ' + pct.toFixed(2) + '% ionized (pH ' + ph.toFixed(2) + '); Cu mass = ' + cu.toFixed(1) + ' g.';
      if (rw) renderDataRows(rw, [['Acid Molarity', C + ' M'], ['% Ionized', pct.toFixed(2) + '%'], ['Buffer/Acid pH', ph.toFixed(2)], ['Plated Cu Mass', cu.toFixed(1) + ' g']]);
    }
    function upd() { C = parseFloat(dEl ? dEl.value : '0.01'); cur = parseFloat(cEl ? cEl.value : '2'); redrawAll(); }
    register(canvas, draw);
    if (dEl) dEl.addEventListener('change', upd);
    if (cEl) cEl.addEventListener('input', upd);
  })();

  /* 8. act2chem-organic-nuclear-lab: Th-232 Decay Series & Beer-Lambert */
  (function () {
    var canvas = document.getElementById('act2chemLabCanvas'); if (!canvas) return;
    var aEl = document.getElementById('act2chemLabAlpha'), bEl = document.getElementById('act2chemLabBeta');
    var a = parseInt((aEl && aEl.value) || '6', 10), b = parseInt((bEl && bEl.value) || '4', 10);
    var SYMS = { 80:'Hg', 81:'Tl', 82:'Pb', 83:'Bi', 84:'Po', 85:'At', 86:'Rn', 87:'Fr', 88:'Ra', 89:'Ac', 90:'Th', 91:'Pa', 92:'U' };
    wireDataToggle(document.getElementById('act2chemLabDataBtn'), document.getElementById('act2chemLabDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Complete natural Th-232 -> Pb-208 chain (6 alpha and 4 beta- emissions to reach stable Z = 82, A = 208).', ar: 'أكمل سلسلة اضمحلال الثوريوم-232 إلى الرصاص-208 عبر 6 ألفا و4 بيتا.' },
        check: function () { return a === 6 && b === 4; }
      });
    }
    function draw(ctx, w, ht) {
      var A = 232 - 4 * a, Z = 90 - 2 * a + b, sym = SYMS[Z] || ('E' + Z);
      var P = new Plot(ctx, w, ht, { xmin: 74, xmax: 94, ymin: 196, ymax: 236 }, { l: 44, r: 16, t: 16, b: 26 });
      P.clear(); P.grid();
      P.segment(90, 232, Z, A, INDIGO, 2.2, [4, 4]);
      P.dot(90, 232, AMBER2, 6);
      P.dot(Z, A, Z === 82 && A === 208 ? TEAL : ROSE, 7);
      P.label(Z, A - 3, sym + '-' + A, INK, 'center');
      _set('act2chemLabAlphaV', a + ' α decays');
      _set('act2chemLabBetaV', b + ' β⁻ decays');
      _set('act2chemLabA', 'A = ' + A);
      _set('act2chemLabZ', 'Z = ' + Z + ' (' + sym + '-' + A + ')');
      _set('act2chemLabAbs', '4.0 mM analyte');
      var d = document.getElementById('act2chemLabDataDesc'), rw = document.getElementById('act2chemLabDataRows');
      if (d) d.textContent = 'Th-232 - ' + a + 'α - ' + b + 'β⁻ -> ' + sym + '-' + A + ' (Z=' + Z + ').';
      if (rw) renderDataRows(rw, [['Alpha Steps', String(a)], ['Beta Steps', String(b)], ['Daughter Mass A', String(A)], ['Daughter Atomic Z', Z + ' (' + sym + ')']]);
    }
    function upd() { a = parseInt(aEl ? aEl.value : '6', 10); b = parseInt(bEl ? bEl.value : '4', 10); redrawAll(); }
    register(canvas, draw);
    if (aEl) aEl.addEventListener('input', upd);
    if (bEl) bEl.addEventListener('input', upd);
  })();
})(window.ClipSATCanvas);
