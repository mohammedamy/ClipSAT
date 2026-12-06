/* Square-lattice interactive explorers for /tahchem/ & /ar/tahchem/ (SAAT Tahsili Chemistry — كيمياء التحصيلي). */
(function (K) {
  'use strict';
  if (!K) return;
  var Plot = K.Plot, redrawAll = K.redrawAll, wireDataToggle = K.wireDataToggle,
      renderDataRows = K.renderDataRows, attachChallenge = K.attachChallenge, _set = K._set;
  var T = K.t || function (en) { return en; };
  var INK, INDIGO, INDIGO2, AMBER, AMBER2, LINE, TEAL, ROSE;
  function _colors() {
    var c = K.colors();
    INK = c.INK; INDIGO = c.INDIGO; INDIGO2 = c.INDIGO2; AMBER = c.AMBER; AMBER2 = c.AMBER2;
    LINE = c.LINE; TEAL = c.TEAL; ROSE = c.ROSE;
  }
  _colors();
  function register(canvas, drawFn) {
    K.register(canvas, function () { _colors(); return drawFn.apply(this, arguments); });
  }

  /* 1. tche-atomic: Shell Configuration & Periodic Trends */
  (function () {
    var canvas = document.getElementById('tcheAtomCanvas'); if (!canvas) return;
    var zEl = document.getElementById('tcheAtomZ'), tEl = document.getElementById('tcheAtomTrend');
    var Z = parseInt((zEl && zEl.value) || 17, 10), trend = (tEl && tEl.value) || 'ie';
    var ELEM = {
      3: ['Li', 2, 1, '2s¹', 'Alkali Metal'], 4: ['Be', 2, 2, '2s²', 'Alkaline Earth'],
      5: ['B', 2, 13, '2s² 2p¹', 'Metalloid'], 6: ['C', 2, 14, '2s² 2p²', 'Nonmetal'],
      7: ['N', 2, 15, '2s² 2p³', 'Nonmetal'], 8: ['O', 2, 16, '2s² 2p⁴', 'Nonmetal'],
      9: ['F', 2, 17, '2s² 2p⁵', 'Halogen Max EN'], 10: ['Ne', 2, 18, '2s² 2p⁶', 'Noble Gas'],
      11: ['Na', 3, 1, '3s¹', 'Alkali Metal'], 12: ['Mg', 3, 2, '3s²', 'Alkaline Earth'],
      13: ['Al', 3, 13, '3s² 3p¹', 'Metal'], 14: ['Si', 3, 14, '3s² 3p²', 'Metalloid'],
      15: ['P', 3, 15, '3s² 3p³', 'Nonmetal'], 16: ['S', 3, 16, '3s² 3p⁴', 'Nonmetal'],
      17: ['Cl', 3, 17, '3s² 3p⁵', 'Halogen'], 18: ['Ar', 3, 18, '3s² 3p⁶', 'Noble Gas'],
      19: ['K', 4, 1, '4s¹', 'Alkali Metal'], 20: ['Ca', 4, 2, '4s²', 'Alkaline Earth']
    };
    var view = { xmin: 2, xmax: 21, ymin: 0, ymax: 24 };
    wireDataToggle(document.getElementById('tcheAtomDataBtn'), document.getElementById('tcheAtomDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Locate Fluorine (Z=9) to see highest electronegativity in Period 2, Group 17.', ar: 'اضبط العدد الذري على ٩ (الفلور) لاستعراض أعلى عنصر كهروسالبية بالدورة ٢ المجموعة ١٧.' },
        check: function () { return Z === 9; }
      });
    }
    function draw(ctx, w, ht) {
      var info = ELEM[Z] || ELEM[17];
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) {
        var r = Math.round(x); if (r < 3 || r > 20) return NaN;
        var g = (ELEM[r] || ELEM[17])[2];
        return trend === 'ie' ? (4 + g * 0.9) : (22 - g * 0.8);
      }, TEAL, 2.5);
      var yVal = trend === 'ie' ? (4 + info[2] * 0.9) : (22 - info[2] * 0.8);
      P.dot(Z, yVal, AMBER2, 6);
      P.label(Z, yVal + 1.5, info[0] + ' (G' + info[2] + ')', AMBER2, 'center');
      _set('tcheAtomConf', info[3]);
      _set('tcheAtomLoc', 'Period ' + info[1] + ' · Group ' + info[2]);
      _set('tcheAtomTrendV', info[4]);
      var d = document.getElementById('tcheAtomDataDesc'), rw = document.getElementById('tcheAtomDataRows');
      if (d) d.textContent = info[0] + ' (Z=' + Z + '): valence ' + info[3] + ', Period ' + info[1] + ', Group ' + info[2] + '.';
      if (rw) renderDataRows(rw, [['Element', info[0] + ' (Z=' + Z + ')'], ['Valence', info[3]], ['Period / Group', 'P' + info[1] + ' / G' + info[2]], ['Property', info[4]]]);
    }
    function upd() {
      Z = parseInt(zEl.value, 10); trend = tEl.value;
      var info = ELEM[Z] || ELEM[17];
      _set('tcheAtomZV', 'Z = ' + Z + ' (' + info[0] + ')');
      redrawAll();
    }
    register(canvas, draw);
    if (zEl) zEl.addEventListener('input', upd);
    if (tEl) tEl.addEventListener('change', upd);
  })();

  /* 2. tche-bonding: VSEPR Hybridization Lab */
  (function () {
    var canvas = document.getElementById('tcheBondCanvas'); if (!canvas) return;
    var mEl = document.getElementById('tcheBondMol'), sEl = document.getElementById('tcheBondScale');
    var mol = (mEl && mEl.value) || 'ch4', sc = parseInt((sEl && sEl.value) || 0, 10);
    var DATA = {
      ch4: { hyb: 'sp³', ang: 109.5, lp: 0, shape: 'Tetrahedral · Nonpolar' },
      nh3: { hyb: 'sp³', ang: 107.0, lp: 1, shape: 'Trigonal Pyramidal · Polar' },
      h2o: { hyb: 'sp³', ang: 104.5, lp: 2, shape: 'Bent (Angular) · Polar' },
      bf3: { hyb: 'sp²', ang: 120.0, lp: 0, shape: 'Trigonal Planar · Nonpolar' },
      co2: { hyb: 'sp', ang: 180.0, lp: 0, shape: 'Linear · Nonpolar' }
    };
    var view = { xmin: -3, xmax: 3, ymin: -3, ymax: 3 };
    wireDataToggle(document.getElementById('tcheBondDataBtn'), document.getElementById('tcheBondDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Inspect Water (H2O) to see 2 lone pairs compressing tetrahedral sp3 angle to 104.5 deg.', ar: 'اختر جزيء الماء لملاحظة ضغط زوجي الإلكترونات الحرة لزاوية الربط إلى ١٠٤٫٥ درجة.' },
        check: function () { return mol === 'h2o'; }
      });
    }
    function draw(ctx, w, ht) {
      var info = DATA[mol] || DATA.ch4;
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 12, b: 22 }); P.clear(); P.grid();
      var halfRad = (info.ang / 2) * Math.PI / 180;
      P.dot(0, 0, INDIGO, 8);
      P.segment(0, 0, -2 * Math.sin(halfRad), -2 * Math.cos(halfRad), TEAL, 3);
      P.segment(0, 0, 2 * Math.sin(halfRad), -2 * Math.cos(halfRad), TEAL, 3);
      P.dot(-2 * Math.sin(halfRad), -2 * Math.cos(halfRad), AMBER2, 6);
      P.dot(2 * Math.sin(halfRad), -2 * Math.cos(halfRad), AMBER2, 6);
      P.label(0, 1.5, info.hyb + ' · ' + info.ang + '°', INDIGO, 'center');
      _set('tcheBondHyb', info.hyb);
      _set('tcheBondAng', info.ang + '°');
      _set('tcheBondShape', info.shape);
      var d = document.getElementById('tcheBondDataDesc'), rw = document.getElementById('tcheBondDataRows');
      if (d) d.textContent = mol.toUpperCase() + ' features ' + info.hyb + ' hybridization, ' + info.lp + ' lone pair(s), angle ' + info.ang + ' deg.';
      if (rw) renderDataRows(rw, [['Molecule', mol.toUpperCase()], ['Hybridization', info.hyb], ['Lone Pairs', String(info.lp)], ['Bond Angle', info.ang + '°'], ['Geometry & Polarity', info.shape]]);
    }
    function upd() {
      mol = mEl.value; sc = parseInt(sEl.value, 10);
      var lpCount = (DATA[mol] || DATA.ch4).lp;
      _set('tcheBondScaleV', lpCount + ' lone pairs (preview ' + sc + ')');
      redrawAll();
    }
    register(canvas, draw);
    if (mEl) mEl.addEventListener('change', upd);
    if (sEl) sEl.addEventListener('input', upd);
  })();

  /* 3. tche-stoich: Limiting Reactant 2H2 + O2 -> 2H2O */
  (function () {
    var canvas = document.getElementById('tcheStoiCanvas'); if (!canvas) return;
    var hEl = document.getElementById('tcheStoiH2'), oEl = document.getElementById('tcheStoiO2');
    var nH = parseInt((hEl && hEl.value) || 4, 10), nO = parseInt((oEl && oEl.value) || 3, 10);
    var view = { xmin: 0, xmax: 9, ymin: 0, ymax: 10 };
    wireDataToggle(document.getElementById('tcheStoiDataBtn'), document.getElementById('tcheStoiDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Combine H2 and O2 stoichiometrically with ZERO excess reactant left over (e.g. 6 H2 + 3 O2).', ar: 'اضبط مولات الهيدروجين والأكسجين بنسبة متكافئة تماماً دون فائض (مثلاً ٦ مول هيدروجين و٣ أكسجين).' },
        check: function () { return nH === 2 * nO; }
      });
    }
    function draw(ctx, w, ht) {
      var prod = Math.min(nH, 2 * nO);
      var lim = nH < 2 * nO ? 'H₂ runs out first' : (nH > 2 * nO ? 'O₂ runs out first' : 'Stoichiometric (0 Excess)');
      var exStr = nH < 2 * nO ? ((nO - nH / 2).toFixed(1) + ' mol O₂ left') : (nH > 2 * nO ? ((nH - 2 * nO) + ' mol H₂ left') : '0 mol leftover');
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return Math.min(x, 2 * nO); }, TEAL, 2.8);
      P.dot(nH, prod, AMBER2, 6);
      P.label(nH, prod + 0.7, prod + ' mol H₂O', AMBER2, 'center');
      _set('tcheStoiLim', lim);
      _set('tcheStoiH2O', prod + ' mol (' + (prod * 18) + ' g)');
      _set('tcheStoiEx', exStr);
      var d = document.getElementById('tcheStoiDataDesc'), rw = document.getElementById('tcheStoiDataRows');
      if (d) d.textContent = nH + ' mol H2 + ' + nO + ' mol O2 -> ' + prod + ' mol H2O (' + lim + ').';
      if (rw) renderDataRows(rw, [['Initial H2 / O2', nH + ' mol / ' + nO + ' mol'], ['Limiting Reagent', lim], ['Water Yield', prod + ' mol (' + (prod * 18) + ' g)'], ['Excess', exStr]]);
    }
    function upd() {
      nH = parseInt(hEl.value, 10); nO = parseInt(oEl.value, 10);
      _set('tcheStoiH2V', nH + ' mol'); _set('tcheStoiO2V', nO + ' mol');
      redrawAll();
    }
    register(canvas, draw);
    if (hEl) hEl.addEventListener('input', upd);
    if (oEl) oEl.addEventListener('input', upd);
  })();

  /* 4. tche-gases: Boyle Gas Isotherm */
  (function () {
    var canvas = document.getElementById('tcheGasCanvas'); if (!canvas) return;
    var vEl = document.getElementById('tcheGasV'), cEl = document.getElementById('tcheGasC');
    var V = parseFloat((vEl && vEl.value) || 2), kPV = parseFloat((cEl && cEl.value) || 12);
    var view = { xmin: 0.5, xmax: 9, ymin: 0, ymax: 26 };
    wireDataToggle(document.getElementById('tcheGasDataBtn'), document.getElementById('tcheGasDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Halve pressure from 6 atm down to 3 atm by doubling V (from 2 L to 4 L at PV=12).', ar: 'خفّض الضغط إلى النصف بمضاعفة الحجم من ٢ إلى ٤ لترات عند ثبات حاصل الضرب ١٢.' },
        check: function () { return Math.round(kPV) === 12 && Math.round(V) === 4; }
      });
    }
    function draw(ctx, w, ht) {
      var Pval = kPV / V, molStp = V / 22.4;
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return kPV / x; }, INDIGO, 2.8);
      P.dot(V, Pval, AMBER2, 6);
      P.label(V, Pval + 1.4, Pval.toFixed(1) + ' atm', AMBER2, 'center');
      _set('tcheGasP', Pval.toFixed(1) + ' atm');
      _set('tcheGasStp', molStp.toFixed(2) + ' mol @ STP');
      _set('tcheGasLaw', 'Inverse P = ' + kPV + '/V');
      var d = document.getElementById('tcheGasDataDesc'), rw = document.getElementById('tcheGasDataRows');
      if (d) d.textContent = 'At constant T with PV=' + kPV + ', volume V=' + V + ' L yields pressure P=' + Pval.toFixed(1) + ' atm.';
      if (rw) renderDataRows(rw, [['Volume V', V + ' L'], ['Boyle Product PV', kPV + ' atm·L'], ['Pressure P', Pval.toFixed(2) + ' atm'], ['STP Moles (V/22.4)', molStp.toFixed(3)]]);
    }
    function upd() {
      V = parseFloat(vEl.value); kPV = parseFloat(cEl.value);
      _set('tcheGasVV', V + ' L'); _set('tcheGasCV', kPV + ' atm·L');
      redrawAll();
    }
    register(canvas, draw);
    if (vEl) vEl.addEventListener('input', upd);
    if (cEl) cEl.addEventListener('input', upd);
  })();

  /* 5. tche-thermo: Activation Energy & Catalyst */
  (function () {
    var canvas = document.getElementById('tcheThmCanvas'); if (!canvas) return;
    var sEl = document.getElementById('tcheThmSign'), cEl = document.getElementById('tcheThmCat');
    var sign = (sEl && sEl.value) || 'exo', hasCat = parseInt((cEl && cEl.value) || 0, 10);
    var view = { xmin: 0, xmax: 6, ymin: 0, ymax: 140 };
    wireDataToggle(document.getElementById('tcheThmDataBtn'), document.getElementById('tcheThmDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Activate Catalyst (1) on an Exothermic curve to drop Ea while keeping dH at -40 kJ/mol.', ar: 'فعّل العامل المحفز (١) في التفاعل الطارد لترى انخفاض طاقة التنشيط مع ثبات ΔH.' },
        check: function () { return sign === 'exo' && hasCat === 1; }
      });
    }
    function draw(ctx, w, ht) {
      var dH = sign === 'exo' ? -40 : 40;
      var peak = hasCat ? 85 : 120;
      var base = 60, prod = base + dH, ea = peak - base;
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      function curveAt(x, pk) {
        var slope = (prod - base) * (1 / (1 + Math.exp(-3 * (x - 3))));
        var bump = (pk - Math.max(base, prod)) * Math.exp(-Math.pow(x - 3, 2) / 0.8);
        return base + slope + bump;
      }
      if (hasCat) P.curve(function (x) { return curveAt(x, 120); }, LINE, 1.5);
      P.curve(function (x) { return curveAt(x, peak); }, TEAL, 2.8);
      P.dot(3, curveAt(3, peak), AMBER2, 6);
      P.label(3, curveAt(3, peak) + 6, 'Ea=' + ea, AMBER2, 'center');
      _set('tcheThmEa', ea + ' kJ/mol');
      _set('tcheThmDH', (dH > 0 ? '+' : '') + dH + ' kJ/mol');
      _set('tcheThmSp', hasCat ? T('Catalyzed Faster Rate · Keq Unchanged', 'أسرع بالمحفز · Keq ثابت') : T('Uncatalyzed · Standard Barrier', 'دون محفز'));
      var d = document.getElementById('tcheThmDataDesc'), rw = document.getElementById('tcheThmDataRows');
      if (d) d.textContent = sign + ' reaction: dH=' + dH + ' kJ/mol, Ea=' + ea + ' kJ/mol.';
      if (rw) renderDataRows(rw, [['Type', sign], ['Catalyst', hasCat ? 'Active (-35 kJ barrier)' : 'None'], ['Activation Ea', ea + ' kJ/mol'], ['Enthalpy dH', dH + ' kJ/mol']]);
    }
    function upd() {
      sign = sEl.value; hasCat = parseInt(cEl.value, 10);
      _set('tcheThmCatV', hasCat ? T('Catalyst Active', 'المحفز مفعّل') : T('No Catalyst', 'بدون محفز'));
      redrawAll();
    }
    register(canvas, draw);
    if (sEl) sEl.addEventListener('change', upd);
    if (cEl) cEl.addEventListener('input', upd);
  })();

  /* 6. tche-acids: pH & pOH Logarithmic Lab */
  (function () {
    var canvas = document.getElementById('tcheAcidCanvas'); if (!canvas) return;
    var pEl = document.getElementById('tcheAcidExp'), iEl = document.getElementById('tcheAcidInd');
    var pH = parseInt((pEl && pEl.value) || 3, 10), ind = (iEl && iEl.value) || 'litmus';
    var view = { xmin: 0, xmax: 14, ymin: 0, ymax: 14 };
    wireDataToggle(document.getElementById('tcheAcidDataBtn'), document.getElementById('tcheAcidDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Tune pH to 11 (Basic) with Phenolphthalein indicator selected.', ar: 'اضبط الرقم الهيدروجيني على ١١ (وسط قاعدي) مع اختيار كاشف الفينولفثالين.' },
        check: function () { return pH === 11 && ind === 'phen'; }
      });
    }
    function draw(ctx, w, ht) {
      var pOH = 14 - pH;
      var med = pH < 7 ? 'Acidic' : (pH === 7 ? 'Neutral' : 'Basic');
      var col = ind === 'litmus' ? (pH < 7 ? 'Red Litmus' : (pH === 7 ? 'Purple Litmus' : 'Blue Litmus')) : (pH > 8 ? 'Bright Pink' : 'Colorless');
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return 14 - x; }, INDIGO, 2.8);
      P.dot(pH, pOH, AMBER2, 6);
      P.label(pH, pOH + 0.9, '(' + pH + ',' + pOH + ')', AMBER2, 'center');
      _set('tcheAcidPOH', pOH.toFixed(1));
      _set('tcheAcidConc', '10⁻' + pH + ' M');
      _set('tcheAcidMed', med + ' · ' + col);
      var d = document.getElementById('tcheAcidDataDesc'), rw = document.getElementById('tcheAcidDataRows');
      if (d) d.textContent = 'pH=' + pH + ', pOH=' + pOH + ' (' + med + '), ' + ind + ' shows ' + col + '.';
      if (rw) renderDataRows(rw, [['pH', String(pH)], ['pOH (14-pH)', String(pOH)], ['[H+]', '10^-' + pH + ' M'], ['Medium / Color', med + ' (' + col + ')']]);
    }
    function upd() {
      pH = parseInt(pEl.value, 10); ind = iEl.value;
      _set('tcheAcidExpV', 'pH = ' + pH);
      redrawAll();
    }
    register(canvas, draw);
    if (pEl) pEl.addEventListener('input', upd);
    if (iEl) iEl.addEventListener('change', upd);
  })();

  /* 7. tche-redox: Galvanic Cell Standard E_cell */
  (function () {
    var canvas = document.getElementById('tcheRedxCanvas'); if (!canvas) return;
    var pEl = document.getElementById('tcheRedxPair'), rEl = document.getElementById('tcheRedxRev');
    var pair = (pEl && pEl.value) || 'zncu', rev = parseInt((rEl && rEl.value) || 0, 10);
    var PAIRS = {
      zncu: { ano: 'Zn → Zn²⁺ + 2e⁻', eAno: -0.76, cath: 'Cu²⁺ + 2e⁻ → Cu', eCath: 0.34 },
      znag: { ano: 'Zn → Zn²⁺ + 2e⁻', eAno: -0.76, cath: 'Ag⁺ + e⁻ → Ag', eCath: 0.80 },
      fecu: { ano: 'Fe → Fe²⁺ + 2e⁻', eAno: -0.44, cath: 'Cu²⁺ + 2e⁻ → Cu', eCath: 0.34 },
      mgzn: { ano: 'Mg → Mg²⁺ + 2e⁻', eAno: -2.37, cath: 'Zn²⁺ + 2e⁻ → Zn', eCath: -0.76 }
    };
    var view = { xmin: 0, xmax: 3, ymin: -2.6, ymax: 1.5 };
    wireDataToggle(document.getElementById('tcheRedxDataBtn'), document.getElementById('tcheRedxDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Build the Zn | Ag galvanic pair in spontaneous mode (0) yielding +1.56 V.', ar: 'اختر ثنائي الخارصين والفضة في الوضع الجلفاني التلقائي لقياس +١٫٥٦ فولت.' },
        check: function () { return pair === 'znag' && rev === 0; }
      });
    }
    function draw(ctx, w, ht) {
      var p = PAIRS[pair] || PAIRS.zncu;
      var emf = rev ? (p.eAno - p.eCath) : (p.eCath - p.eAno);
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.dot(1, rev ? p.eCath : p.eAno, ROSE, 7); P.label(1, (rev ? p.eCath : p.eAno) - 0.3, 'Anode', ROSE, 'center');
      P.dot(2, rev ? p.eAno : p.eCath, TEAL, 7); P.label(2, (rev ? p.eAno : p.eCath) + 0.25, 'Cathode', TEAL, 'center');
      P.segment(1, rev ? p.eCath : p.eAno, 2, rev ? p.eAno : p.eCath, INDIGO, 2.5);
      _set('tcheRedxAno', rev ? p.cath : p.ano);
      _set('tcheRedxCath', rev ? p.ano : p.cath);
      _set('tcheRedxEMF', (emf >= 0 ? '+' : '') + emf.toFixed(2) + ' V (' + (emf >= 0 ? 'Galvanic' : 'Electrolytic') + ')');
      var d = document.getElementById('tcheRedxDataDesc'), rw = document.getElementById('tcheRedxDataRows');
      if (d) d.textContent = 'E_cell = ' + emf.toFixed(2) + ' V (' + (emf >= 0 ? 'Spontaneous Galvanic' : 'Nonspontaneous Electrolytic') + ').';
      if (rw) renderDataRows(rw, [['Anode (Oxidation)', rev ? p.cath : p.ano], ['Cathode (Reduction)', rev ? p.ano : p.cath], ['E°_cell', emf.toFixed(2) + ' V']]);
    }
    function upd() {
      pair = pEl.value; rev = parseInt(rEl.value, 10);
      _set('tcheRedxRevV', rev ? 'Reversed -E°' : 'Spontaneous +E°');
      redrawAll();
    }
    register(canvas, draw);
    if (pEl) pEl.addEventListener('change', upd);
    if (rEl) rEl.addEventListener('input', upd);
  })();

  /* 8. tche-organic: Homologous Hydrocarbon Series */
  (function () {
    var canvas = document.getElementById('tcheOrgCanvas'); if (!canvas) return;
    var fEl = document.getElementById('tcheOrgFam'), nEl = document.getElementById('tcheOrgN');
    var fam = (fEl && fEl.value) || 'alkane', n = parseInt((nEl && nEl.value) || 4, 10);
    var STEMS = { 2: ['Eth', 'إيث'], 3: ['Prop', 'بروب'], 4: ['But', 'بيوت'], 5: ['Pent', 'بنت'], 6: ['Hex', 'هكس'], 7: ['Hept', 'هبت'], 8: ['Oct', 'أوكت'] };
    var view = { xmin: 1.5, xmax: 8.5, ymin: 0, ymax: 20 };
    wireDataToggle(document.getElementById('tcheOrgDataBtn'), document.getElementById('tcheOrgDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Build unsaturated 4-carbon Butyne (Alkyne, n=4) showing C4H6.', ar: 'كوّن مركب البيوتاين غير المشبع (ألكاين بـ ٤ ذرات كربون) الصيغته C4H6.' },
        check: function () { return fam === 'alkyne' && n === 4; }
      });
    }
    function hCount(f, c) { return f === 'alkane' ? 2 * c + 2 : (f === 'alkene' ? 2 * c : 2 * c - 2); }
    function draw(ctx, w, ht) {
      var H = hCount(fam, n), stem = STEMS[n] || ['Alk', 'ألك'];
      var suf = fam === 'alkane' ? ['ane', 'ان'] : (fam === 'alkene' ? ['ene', 'ين'] : ['yne', 'اين']);
      var sat = fam === 'alkane' ? 'Saturated · Single σ' : (fam === 'alkene' ? '1 C=C Double (1π)' : '1 C≡C Triple (2π)');
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return 2 * x + 2; }, LINE, 1.4);
      P.curve(function (x) { return hCount(fam, x); }, TEAL, 2.8);
      P.dot(n, H, AMBER2, 6);
      P.label(n, H + 0.9, 'C' + n + 'H' + H, AMBER2, 'center');
      _set('tcheOrgForm', 'C' + n + 'H' + H);
      _set('tcheOrgName', stem[0] + suf[0] + ' (' + stem[1] + suf[1] + ')');
      _set('tcheOrgSat', sat);
      var d = document.getElementById('tcheOrgDataDesc'), rw = document.getElementById('tcheOrgDataRows');
      if (d) d.textContent = fam + ' with n=' + n + ' carbons gives C' + n + 'H' + H + ' (' + sat + ').';
      if (rw) renderDataRows(rw, [['Series', fam], ['Formula', 'C' + n + 'H' + H], ['IUPAC Name', stem[0] + suf[0]], ['Bonding', sat]]);
    }
    function upd() {
      fam = fEl.value; n = parseInt(nEl.value, 10);
      var st = STEMS[n] || ['Alk', ''];
      _set('tcheOrgNV', 'n = ' + n + ' (' + st[0] + '-)');
      redrawAll();
    }
    register(canvas, draw);
    if (fEl) fEl.addEventListener('change', upd);
    if (nEl) nEl.addEventListener('input', upd);
  })();
})(window.CSExplorerKit);
