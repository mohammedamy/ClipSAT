/* Interactive explorers for /apchem/ & /ar/apchem/ (AP Chemistry — 9 CED Units). */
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

  /* 1. apchem-u1: PES & Ionization Simulator (Z=3..18) */
  (function () {
    var canvas = document.getElementById('apchemU1Canvas'); if (!canvas) return;
    var zEl = document.getElementById('apchemU1Z');
    var Z = parseInt((zEl && zEl.value) || '8', 10);
    var SYMS = ['','','','Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S','Cl','Ar'];
    var IE1 = [0,0,0,0.52,0.90,0.80,1.09,1.40,1.31,1.68,2.08,0.50,0.74,0.58,0.79,1.01,1.00,1.25,1.52];
    wireDataToggle(document.getElementById('apchemU1DataBtn'), document.getElementById('apchemU1DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select Oxygen (Z = 8) to inspect the 2p paired-electron IE1 dip below Nitrogen.', ar: 'اختر الأكسجين (Z = 8) لفحص انخفاض طاقة التأين الأولى بسبب الازدواج في 2p.' },
        check: function () { return Z === 8; }
      });
    }
    function subshells(z) {
      var caps = [['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6]];
      var rem = z, out = [];
      for (var i = 0; i < caps.length && rem > 0; i++) {
        var e = Math.min(rem, caps[i][1]);
        var n = parseInt(caps[i][0][0], 10);
        var be = Number((1.31 * (z / n) * (z / n) * (caps[i][0][1] === 'p' ? 0.55 : 0.85)).toFixed(2));
        out.push({ name: caps[i][0], e: e, be: be });
        rem -= e;
      }
      return out;
    }
    function draw(ctx, w, ht) {
      var subs = subshells(Z);
      var core = Z <= 10 ? 2 : 10;
      var cfg = subs.map(function (s) { return s.name + '^' + s.e; }).join(' ');
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: subs.length + 1, ymin: 0, ymax: 7.5 }, { l: 42, r: 16, t: 18, b: 28 });
      P.clear(); P.grid();
      for (var i = 0; i < subs.length; i++) {
        var x = i + 1, s = subs[i];
        var col = i === subs.length - 1 ? TEAL : (i === 0 ? ROSE : INDIGO);
        P.segment(x, 0, x, s.e, col, 22);
        P.label(x, s.e + 0.35, s.name + ' (' + s.e + 'e-)', INK, 'center');
      }
      _set('apchemU1Cfg', SYMS[Z] + ' (Z=' + Z + '): ' + cfg);
      _set('apchemU1IE', IE1[Z].toFixed(2) + ' MJ/mol');
      _set('apchemU1Core', core + ' core / ' + (Z - core) + ' val');
      var d = document.getElementById('apchemU1DataDesc'), rw = document.getElementById('apchemU1DataRows');
      if (d) d.textContent = SYMS[Z] + ' (Z=' + Z + ') has ' + subs.length + ' PES peaks; valence peak ' + subs[subs.length - 1].name + ' holds ' + subs[subs.length - 1].e + ' e-.';
      if (rw) renderDataRows(rw, subs.map(function (s) { return [s.name + ' subshell', s.e + ' e- (~' + s.be + ' MJ/mol)']; }));
    }
    function upd() { Z = parseInt((zEl && zEl.value) || '8', 10); redrawAll(); }
    register(canvas, draw);
    bind(zEl, upd);
  })();

  /* 2. apchem-u2: VSEPR Molecular Geometry & Hybridization */
  (function () {
    var canvas = document.getElementById('apchemU2Canvas'); if (!canvas) return;
    var dEl = document.getElementById('apchemU2Dom'), lEl = document.getElementById('apchemU2LP');
    var dom = parseInt((dEl && dEl.value) || '4', 10), lp = parseInt((lEl && lEl.value) || '1', 10);
    var TABLE = {
      '2-0': ['Linear', 'sp', '180°'],
      '3-0': ['Trigonal Planar', 'sp2', '120°'],
      '3-1': ['Bent', 'sp2', '<120°'],
      '4-0': ['Tetrahedral', 'sp3', '109.5°'],
      '4-1': ['Trigonal Pyramidal', 'sp3', '107°'],
      '4-2': ['Bent', 'sp3', '104.5°'],
      '5-0': ['Trigonal Bipyramidal', 'sp3d', '90°/120°'],
      '5-1': ['Seesaw', 'sp3d', '<90°/<120°'],
      '5-2': ['T-shaped', 'sp3d', '<90°'],
      '5-3': ['Linear', 'sp3d', '180°'],
      '6-0': ['Octahedral', 'sp3d2', '90°'],
      '6-1': ['Square Pyramidal', 'sp3d2', '<90°'],
      '6-2': ['Square Planar', 'sp3d2', '90°']
    };
    wireDataToggle(document.getElementById('apchemU2DataBtn'), document.getElementById('apchemU2DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Configure 6 electron domains with 2 lone pairs to obtain a nonpolar Square Planar geometry.', ar: 'اضبط 6 مجالات إلكترونية مع زوجين حرّين للحصول على شكل مربع مستوٍ.' },
        check: function () { return dom === 6 && lp === 2; }
      });
    }
    function draw(ctx, w, ht) {
      var effLp = Math.min(lp, Math.max(0, dom - 2));
      var bp = dom - effLp;
      var info = TABLE[dom + '-' + effLp] || ['Bent/Custom', 'sp3', '104.5°'];
      var P = new Plot(ctx, w, ht, { xmin: -2.2, xmax: 2.2, ymin: -1.6, ymax: 1.6 }, { l: 16, r: 16, t: 16, b: 16 });
      P.clear();
      for (var i = 0; i < dom; i++) {
        var ang = (Math.PI * 2 * i) / dom - Math.PI / 2;
        var ex = 1.15 * Math.cos(ang), ey = 1.15 * Math.sin(ang);
        var isLP = i >= bp;
        P.segment(0, 0, ex, ey, isLP ? AMBER2 : INDIGO, isLP ? 2 : 3.5);
        P.dot(ex, ey, isLP ? AMBER2 : TEAL, isLP ? 7 : 9);
        P.label(ex * 1.24, ey * 1.24, isLP ? 'LP' : 'X', isLP ? AMBER2 : INK, 'center');
      }
      P.dot(0, 0, ROSE, 11);
      P.label(0, -1.42, info[0] + ' (' + info[2] + ')', INK, 'center');
      _set('apchemU2Shape', info[0]);
      _set('apchemU2Hyb', info[1]);
      _set('apchemU2Ang', info[2]);
      var d = document.getElementById('apchemU2DataDesc'), rw = document.getElementById('apchemU2DataRows');
      if (d) d.textContent = dom + ' domains (' + bp + ' bonding, ' + effLp + ' lone pairs) -> ' + info[0] + ', ' + info[1] + '.';
      if (rw) renderDataRows(rw, [['Steric Number', String(dom)], ['Bonding / Lone Pairs', bp + ' / ' + effLp], ['Molecular Shape', info[0]], ['Hybridization / Angle', info[1] + ' (' + info[2] + ')']]);
    }
    function upd() { dom = parseInt((dEl && dEl.value) || '4', 10); lp = parseInt((lEl && lEl.value) || '1', 10); redrawAll(); }
    register(canvas, draw);
    bind(dEl, upd); bind(lEl, upd);
  })();

  /* 3. apchem-u3: Maxwell-Boltzmann Molecular Speed Distribution */
  (function () {
    var canvas = document.getElementById('apchemU3Canvas'); if (!canvas) return;
    var tEl = document.getElementById('apchemU3T'), mEl = document.getElementById('apchemU3M');
    var Tval = parseFloat((tEl && tEl.value) || '300'), Mval = parseFloat((mEl && mEl.value) || '28');
    wireDataToggle(document.getElementById('apchemU3DataBtn'), document.getElementById('apchemU3DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Set M <= 4 g/mol (He) and T >= 600 K so v_rms exceeds 1900 m/s.', ar: 'اضبط الكتلة المولية <= 4 ودرجة الحرارة >= 600 K لتتجاوز v_rms قيمة 1900 m/s.' },
        check: function () { return Math.sqrt((3 * 8.314 * Tval) / (Mval / 1000)) >= 1900; }
      });
    }
    function draw(ctx, w, ht) {
      var R = 8.314, Mkg = Mval / 1000;
      var vrms = Math.sqrt((3 * R * Tval) / Mkg);
      var vp = Math.sqrt((2 * R * Tval) / Mkg);
      var ke = 1.5 * R * Tval / 1000;
      var Pval = (1 * 0.08206 * Tval) / 22.4;
      var xMax = Math.max(1500, Math.ceil(vrms * 2.1 / 100) * 100);
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: xMax, ymin: 0, ymax: 1.25 }, { l: 38, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      var peak = Math.pow(vp, 2) * Math.exp(-1);
      P.curve(function (v) {
        if (v < 0) return NaN;
        var a = Mkg / (2 * R * Tval);
        return (v * v * Math.exp(-a * v * v)) / (peak || 1);
      }, INDIGO, 2.5);
      P.segment(vrms, 0, vrms, 0.92, TEAL, 2);
      P.label(Math.min(xMax * 0.85, vrms), 1.06, 'v_rms=' + Math.round(vrms) + ' m/s', TEAL, 'center');
      _set('apchemU3Vrms', Math.round(vrms) + ' m/s');
      _set('apchemU3KE', ke.toFixed(2) + ' kJ/mol');
      _set('apchemU3P', Pval.toFixed(2) + ' atm');
      var d = document.getElementById('apchemU3DataDesc'), rw = document.getElementById('apchemU3DataRows');
      if (d) d.textContent = 'At T=' + Tval + ' K and M=' + Mval + ' g/mol, v_rms=' + Math.round(vrms) + ' m/s and KE_avg=' + ke.toFixed(2) + ' kJ/mol.';
      if (rw) renderDataRows(rw, [['Temperature T', Tval + ' K'], ['Molar Mass M', Mval + ' g/mol'], ['v_rms Speed', Math.round(vrms) + ' m/s'], ['Avg Molar KE', ke.toFixed(2) + ' kJ/mol']]);
    }
    function upd() { Tval = parseFloat((tEl && tEl.value) || '300'); Mval = parseFloat((mEl && mEl.value) || '28'); redrawAll(); }
    register(canvas, draw);
    bind(tEl, upd); bind(mEl, upd);
  })();

  /* 4. apchem-u4: Limiting Reactant Stoichiometry (2A + B -> 2C) */
  (function () {
    var canvas = document.getElementById('apchemU4Canvas'); if (!canvas) return;
    var aEl = document.getElementById('apchemU4A'), bEl = document.getElementById('apchemU4B');
    var nA = parseFloat((aEl && aEl.value) || '6'), nB = parseFloat((bEl && bEl.value) || '5');
    wireDataToggle(document.getElementById('apchemU4DataBtn'), document.getElementById('apchemU4DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Hit the exact stoichiometric ratio (nA = 2 * nB) so excess left is 0.0 mol.', ar: 'اضبط النسبة المتكافئة الدقيقة (nA = 2 * nB) بحيث يصبح الفائض 0.0 مول.' },
        check: function () { return Math.abs(nA - 2 * nB) < 0.01; }
      });
    }
    function draw(ctx, w, ht) {
      var rxn = Math.min(nA / 2, nB);
      var prod = 2 * rxn, remA = nA - 2 * rxn, remB = nB - rxn;
      var lim = Math.abs(remA - remB) < 0.01 ? 'Stoichiometric' : (remA < remB ? 'Reactant A' : 'Reactant B');
      var exc = Math.max(remA, remB);
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: 14 }, { l: 38, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(1, 0, 1, remA, INDIGO, 24); P.label(1, remA + 0.7, 'A left ' + remA.toFixed(1), INK, 'center');
      P.segment(2, 0, 2, remB, AMBER2, 24); P.label(2, remB + 0.7, 'B left ' + remB.toFixed(1), INK, 'center');
      P.segment(3, 0, 3, prod, TEAL, 24); P.label(3, prod + 0.7, 'Prod C ' + prod.toFixed(1), INK, 'center');
      _set('apchemU4Lim', lim);
      _set('apchemU4Prod', prod.toFixed(1) + ' mol');
      _set('apchemU4Exc', exc.toFixed(1) + ' mol');
      var d = document.getElementById('apchemU4DataDesc'), rw = document.getElementById('apchemU4DataRows');
      if (d) d.textContent = '2A + B -> 2C from ' + nA + ' mol A and ' + nB + ' mol B forms ' + prod.toFixed(1) + ' mol C.';
      if (rw) renderDataRows(rw, [['Limiting Reactant', lim], ['Product C Formed', prod.toFixed(1) + ' mol'], ['A Remaining', remA.toFixed(1) + ' mol'], ['B Remaining', remB.toFixed(1) + ' mol']]);
    }
    function upd() { nA = parseFloat((aEl && aEl.value) || '6'); nB = parseFloat((bEl && bEl.value) || '5'); redrawAll(); }
    register(canvas, draw);
    bind(aEl, upd); bind(bEl, upd);
  })();

  /* 5. apchem-u5: Integrated Rate Laws & Half-Life */
  (function () {
    var canvas = document.getElementById('apchemU5Canvas'); if (!canvas) return;
    var oEl = document.getElementById('apchemU5Ord'), kEl = document.getElementById('apchemU5K');
    var ord = parseInt((oEl && oEl.value) || '1', 10), k = parseFloat((kEl && kEl.value) || '0.35');
    wireDataToggle(document.getElementById('apchemU5DataBtn'), document.getElementById('apchemU5DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Switch to 1st order (ord = 1) where half-life t_1/2 = ln(2)/k is independent of [A]_0.', ar: 'اختر الرتبة الأولى (ord = 1) حيث لا يعتمد عمر النصف على التركيز الابتدائي.' },
        check: function () { return ord === 1; }
      });
    }
    function draw(ctx, w, ht) {
      var A0 = 1.0;
      var tHalf = ord === 0 ? A0 / (2 * k) : (ord === 1 ? Math.LN2 / k : 1 / (k * A0));
      var lin = ord === 0 ? '[A] vs t' : (ord === 1 ? 'ln[A] vs t' : '1/[A] vs t');
      var units = ord === 0 ? 'M/s' : (ord === 1 ? 's^-1' : 'M^-1 s^-1');
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 10, ymin: 0, ymax: 1.15 }, { l: 38, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (t) {
        if (ord === 0) return Math.max(0, A0 - k * t);
        if (ord === 1) return A0 * Math.exp(-k * t);
        return 1 / (1 / A0 + k * t);
      }, INDIGO, 2.5);
      if (tHalf <= 10) {
        P.dot(tHalf, 0.5, TEAL, 6);
        P.label(Math.min(8.6, tHalf + 0.4), 0.62, 't1/2=' + tHalf.toFixed(2) + 's', TEAL, 'left');
      }
      _set('apchemU5Lin', lin);
      _set('apchemU5Half', tHalf.toFixed(2) + ' s');
      _set('apchemU5Units', units);
      var d = document.getElementById('apchemU5DataDesc'), rw = document.getElementById('apchemU5DataRows');
      if (d) d.textContent = 'Order ' + ord + ' kinetics (k=' + k.toFixed(2) + ' ' + units + ') linearizes via ' + lin + '.';
      if (rw) renderDataRows(rw, [['Reaction Order', String(ord)], ['Linearized Plot', lin], ['First Half-Life', tHalf.toFixed(2) + ' s'], ['Units of k', units]]);
    }
    function upd() { ord = parseInt((oEl && oEl.value) || '1', 10); k = parseFloat((kEl && kEl.value) || '0.35'); redrawAll(); }
    register(canvas, draw);
    bind(oEl, upd); bind(kEl, upd);
  })();

  /* 6. apchem-u6: Coffee-Cup Calorimetry (q = mcΔT) */
  (function () {
    var canvas = document.getElementById('apchemU6Canvas'); if (!canvas) return;
    var mEl = document.getElementById('apchemU6Mass'), dtEl = document.getElementById('apchemU6DT');
    var mass = parseFloat((mEl && mEl.value) || '100'), dT = parseFloat((dtEl && dtEl.value) || '8');
    wireDataToggle(document.getElementById('apchemU6DataBtn'), document.getElementById('apchemU6DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Set ΔT < 0 (cooling water) to observe an endothermic reaction (ΔH_rxn > 0).', ar: 'اضبط ΔT < 0 (تبريد الماء) لملاحظة تفاعل ماص للحرارة (ΔH > 0).' },
        check: function () { return dT < 0; }
      });
    }
    function draw(ctx, w, ht) {
      var qSol = mass * 4.184 * dT / 1000;
      var dH = -qSol / 0.1;
      var kind = dH < 0 ? 'Exothermic' : (dH > 0 ? 'Endothermic' : 'Thermoneutral');
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: -22, ymax: 22 }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(1.3, 0, 1.3, qSol, INDIGO, 26); P.label(1.3, qSol + (qSol >= 0 ? 1.8 : -2.6), 'q_sol ' + qSol.toFixed(2) + ' kJ', INK, 'center');
      P.segment(2.7, 0, 2.7, -qSol, dH < 0 ? ROSE : TEAL, 26); P.label(2.7, -qSol + (-qSol >= 0 ? 1.8 : -2.6), 'q_rxn ' + (-qSol).toFixed(2) + ' kJ', INK, 'center');
      _set('apchemU6Q', qSol.toFixed(2) + ' kJ');
      _set('apchemU6DH', dH.toFixed(1) + ' kJ/mol');
      _set('apchemU6Type', kind);
      var d = document.getElementById('apchemU6DataDesc'), rw = document.getElementById('apchemU6DataRows');
      if (d) d.textContent = mass + ' g solution changing by ' + dT + ' °C absorbs ' + qSol.toFixed(2) + ' kJ -> ΔH=' + dH.toFixed(1) + ' kJ/mol.';
      if (rw) renderDataRows(rw, [['Solution Heat q_sol', qSol.toFixed(2) + ' kJ'], ['Reaction Heat q_rxn', (-qSol).toFixed(2) + ' kJ'], ['Molar ΔH (0.1 mol)', dH.toFixed(1) + ' kJ/mol'], ['Classification', kind]]);
    }
    function upd() { mass = parseFloat((mEl && mEl.value) || '100'); dT = parseFloat((dtEl && dtEl.value) || '8'); redrawAll(); }
    register(canvas, draw);
    bind(mEl, upd); bind(dtEl, upd);
  })();

  /* 7. apchem-u7: Reaction Quotient Q vs Equilibrium Constant K */
  (function () {
    var canvas = document.getElementById('apchemU7Canvas'); if (!canvas) return;
    var kEl = document.getElementById('apchemU7K'), qEl = document.getElementById('apchemU7Q');
    var Kv = parseFloat((kEl && kEl.value) || '4'), Qv = parseFloat((qEl && qEl.value) || '1');
    wireDataToggle(document.getElementById('apchemU7DataBtn'), document.getElementById('apchemU7DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Match Q = K (within 0.2) to establish dynamic chemical equilibrium.', ar: 'اجعل Q = K (ضمن 0.2) لتحقيق الاتزان الكيميائي الديناميكي.' },
        check: function () { return Math.abs(Qv - Kv) <= 0.25; }
      });
    }
    function draw(ctx, w, ht) {
      var ratio = Qv / Kv;
      var dir = Math.abs(Qv - Kv) < 0.2 ? 'At Equilibrium' : (Qv < Kv ? 'Shifts Right (->)' : 'Shifts Left (<-)');
      var fav = Kv > 1 ? 'Product-favored' : (Kv < 1 ? 'Reactant-favored' : 'Balanced');
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 11, ymin: 0, ymax: 3 }, { l: 28, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(0.2, 1.5, 10.6, 1.5, LINE, 3);
      P.dot(Kv, 1.5, TEAL, 9); P.label(Kv, 2.05, 'K=' + Kv.toFixed(1), TEAL, 'center');
      P.dot(Qv, 1.5, AMBER2, 9); P.label(Qv, 0.9, 'Q=' + Qv.toFixed(1), AMBER2, 'center');
      if (Math.abs(Qv - Kv) >= 0.2) P.segment(Qv, 1.5, Kv, 1.5, INDIGO, 4);
      _set('apchemU7Dir', dir);
      _set('apchemU7Ratio', ratio.toFixed(2));
      _set('apchemU7Fav', fav);
      var d = document.getElementById('apchemU7DataDesc'), rw = document.getElementById('apchemU7DataRows');
      if (d) d.textContent = 'Comparing Q=' + Qv.toFixed(1) + ' to K=' + Kv.toFixed(1) + ': ' + dir + '.';
      if (rw) renderDataRows(rw, [['Equilibrium Constant K', Kv.toFixed(1)], ['Reaction Quotient Q', Qv.toFixed(1)], ['Ratio Q/K', ratio.toFixed(2)], ['Shift Direction', dir]]);
    }
    function upd() { Kv = parseFloat((kEl && kEl.value) || '4'); Qv = parseFloat((qEl && qEl.value) || '1'); redrawAll(); }
    register(canvas, draw);
    bind(kEl, upd); bind(qEl, upd);
  })();

  /* 8. apchem-u8: Weak Acid-Strong Base Titration Curve & Buffer Zone */
  (function () {
    var canvas = document.getElementById('apchemU8Canvas'); if (!canvas) return;
    var pEl = document.getElementById('apchemU8PKa'), vEl = document.getElementById('apchemU8Vol');
    var pKa = parseFloat((pEl && pEl.value) || '4.74'), vol = parseFloat((vEl && vEl.value) || '12.5');
    wireDataToggle(document.getElementById('apchemU8DataBtn'), document.getElementById('apchemU8DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Set base volume to V = 12.5 mL (half-equivalence) where pH equals pKa.', ar: 'اضبط حجم القاعدة عند 12.5 mL (نصف التكافؤ) حيث يساوي pH قيمة pKa.' },
        check: function () { return Math.abs(vol - 12.5) <= 0.6; }
      });
    }
    function calcPH(v) {
      var Veq = 25, Ka = Math.pow(10, -pKa), C = 0.1;
      if (v < Veq - 0.1) {
        var frac = Math.max(0.02, v / (Veq - v));
        return pKa + Math.log(frac) / Math.LN10;
      }
      if (Math.abs(v - Veq) <= 0.1) {
        var Kb = 1e-14 / Ka, Ceq = (C * Veq) / (2 * Veq);
        var oh = Math.sqrt(Kb * Ceq);
        return 14 + Math.log(oh) / Math.LN10;
      }
      var ohEx = (C * (v - Veq)) / (Veq + v);
      return 14 + Math.log(Math.max(1e-7, ohEx)) / Math.LN10;
    }
    function draw(ctx, w, ht) {
      var ph = calcPH(vol);
      var reg = vol < 24.5 ? (Math.abs(vol - 12.5) < 1 ? 'Half-Equivalence' : 'Buffer Region') : (vol <= 25.5 ? 'Equivalence (Basic)' : 'Excess Strong Base');
      var domSp = vol < 12.2 ? '[HA] > [A-]' : (vol <= 12.8 ? '[HA] = [A-]' : (vol < 25 ? '[A-] > [HA]' : 'A- & OH-'));
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 36, ymin: 0, ymax: 14 }, { l: 38, r: 16, t: 16, b: 26 });
      P.clear(); P.grid();
      P.curve(function (x) { return calcPH(x); }, INDIGO, 2.5);
      P.dot(vol, ph, ROSE, 7);
      P.label(Math.min(30, vol + 1.2), Math.min(13, ph + 0.9), 'pH=' + ph.toFixed(2), ROSE, 'left');
      _set('apchemU8PH', ph.toFixed(2));
      _set('apchemU8Reg', reg);
      _set('apchemU8Dom', domSp);
      var d = document.getElementById('apchemU8DataDesc'), rw = document.getElementById('apchemU8DataRows');
      if (d) d.textContent = '25 mL 0.1 M weak acid (pKa=' + pKa.toFixed(2) + ') + ' + vol.toFixed(1) + ' mL NaOH -> pH=' + ph.toFixed(2) + '.';
      if (rw) renderDataRows(rw, [['Volume NaOH', vol.toFixed(1) + ' mL'], ['Solution pH', ph.toFixed(2)], ['Titration Region', reg], ['Dominant Species', domSp]]);
    }
    function upd() { pKa = parseFloat((pEl && pEl.value) || '4.74'); vol = parseFloat((vEl && vEl.value) || '12.5'); redrawAll(); }
    register(canvas, draw);
    bind(pEl, upd); bind(vEl, upd);
  })();

  /* 9. apchem-u9: Gibbs Free Energy ΔG = ΔH - TΔS */
  (function () {
    var canvas = document.getElementById('apchemU9Canvas'); if (!canvas) return;
    var hEl = document.getElementById('apchemU9DH'), sEl = document.getElementById('apchemU9DS'), tEl = document.getElementById('apchemU9T');
    var dH = parseFloat((hEl && hEl.value) || '-40'), dS = parseFloat((sEl && sEl.value) || '-100'), Tval = parseFloat((tEl && tEl.value) || '300');
    wireDataToggle(document.getElementById('apchemU9DataBtn'), document.getElementById('apchemU9DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'With ΔH = -40 kJ and ΔS = -100 J/K, raise T above 400 K to flip ΔG from favorable to unfavorable.', ar: 'مع ΔH = -40 وΔS = -100، ارفع الحرارة فوق 400 K لتحويل التفاعل إلى غير تلقائي.' },
        check: function () { return dH < 0 && dS < 0 && (dH - Tval * dS / 1000) > 0; }
      });
    }
    function draw(ctx, w, ht) {
      var dG = dH - (Tval * dS) / 1000;
      var sp = dG < -0.5 ? 'Thermodynamically Favored' : (dG > 0.5 ? 'Unfavored (ΔG > 0)' : 'At Equilibrium');
      var tc = (dH * dS > 0 && Math.abs(dS) > 0.1) ? ((dH * 1000) / dS).toFixed(0) + ' K' : 'Never crosses';
      var P = new Plot(ctx, w, ht, { xmin: 200, xmax: 700, ymin: -150, ymax: 150 }, { l: 44, r: 16, t: 16, b: 26 });
      P.clear(); P.grid();
      P.segment(200, 0, 700, 0, AXIS, 1.5);
      P.curve(function (t) { return dH - (t * dS) / 1000; }, INDIGO, 2.5);
      P.dot(Tval, Math.max(-145, Math.min(145, dG)), dG < 0 ? TEAL : ROSE, 7);
      P.label(Tval, Math.max(-125, Math.min(125, dG + 18)), 'ΔG=' + dG.toFixed(1) + ' kJ', INK, 'center');
      _set('apchemU9DG', dG.toFixed(1) + ' kJ/mol');
      _set('apchemU9Sp', sp);
      _set('apchemU9Tc', tc);
      var d = document.getElementById('apchemU9DataDesc'), rw = document.getElementById('apchemU9DataRows');
      if (d) d.textContent = 'ΔG = ' + dH + ' - (' + Tval + ')(' + (dS / 1000).toFixed(3) + ') = ' + dG.toFixed(1) + ' kJ/mol.';
      if (rw) renderDataRows(rw, [['Enthalpy ΔH', dH + ' kJ/mol'], ['Entropy ΔS', dS + ' J/(mol·K)'], ['Gibbs ΔG at ' + Tval + ' K', dG.toFixed(1) + ' kJ/mol'], ['Crossover T', tc]]);
    }
    function upd() { dH = parseFloat((hEl && hEl.value) || '-40'); dS = parseFloat((sEl && sEl.value) || '-100'); Tval = parseFloat((tEl && tEl.value) || '300'); redrawAll(); }
    register(canvas, draw);
    bind(hEl, upd); bind(sEl, upd); bind(tEl, upd);
  })();
})(window.ClipExplorers);
