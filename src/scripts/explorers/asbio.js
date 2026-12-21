/* Interactive Cambridge Biology labs for /asbio/ & /ar/asbio/ (8 chapters). */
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

  /* 1. asb-cells: Cell Structure & Microscopy */
  (function () {
    var canvas = document.getElementById('asbCellsCanvas'); if (!canvas) return;
    var aEl = document.getElementById('asbCellsA'), bEl = document.getElementById('asbCellsB');
    var aVal = parseFloat((aEl && aEl.value) || '1'), bVal = parseFloat((bEl && bEl.value) || '1');
    wireDataToggle(document.getElementById('asbCellsDataBtn'), document.getElementById('asbCellsDataPanel'));
    var chApi = attachChallenge ? attachChallenge(canvas, {
      prompt: { en: 'Adjust the biological parameters until the primary readout enters the optimal Cambridge target band.', ar: 'اضبط المتغيرات الحيوية حتى تدخل القراءة الرئيسة في النطاق الأمثل لمنهج كامبريدج.' },
      check: function () { return Math.abs(aVal - parseFloat(aEl.getAttribute('value') || '0')) > 0; }
    }) : null;
    function draw(ctx, w, ht) {
      var mode = 0;
      var r1 = '', r2 = '', r3 = '', desc = '', rows = [];
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 10, ymin: 0, ymax: 110 }, { l: 44, r: 18, t: 20, b: 28 });
      P.clear(); P.grid();
      if (mode === 0) {
        var actualUm = (aVal * 1000) / Math.max(1, bVal);
        var cls = actualUm < 1 ? 'TEM Required (< 0.2 μm limit)' : 'Optical Microscope Visible';
        P.segment(2, 0, 2, Math.min(100, aVal), INDIGO, 26);
        P.segment(5, 0, 5, Math.min(100, bVal / 10), TEAL, 26);
        P.segment(8, 0, 8, Math.min(100, actualUm / 2), AMBER, 26);
        P.label(2, Math.min(104, aVal + 5), 'I=' + aVal + 'mm', INK, 'center');
        P.label(5, Math.min(104, bVal / 10 + 5), 'M=x' + bVal, INK, 'center');
        P.label(8, Math.min(104, actualUm / 2 + 5), 'A=' + actualUm.toFixed(1) + 'μm', INK, 'center');
        r1 = actualUm.toFixed(1) + ' μm'; r2 = cls; r3 = 'A = I / M';
        desc = 'Image I = ' + aVal + ' mm at x' + bVal + ' yields actual specimen size A = ' + actualUm.toFixed(1) + ' μm.';
        rows = [['Image Length I', aVal + ' mm'], ['Magnification M', '×' + bVal], ['Actual Size A', actualUm.toFixed(1) + ' μm'], ['Microscope', cls]];
      } else if (mode === 1) {
        var act = 100 * Math.exp(-Math.pow((aVal - 37) / 16, 2) - Math.pow((bVal - 7.0) / 2.2, 2));
        if (aVal > 56) act *= Math.max(0.04, 1 - (aVal - 56) / 18);
        var st = act >= 65 ? 'Optimal Induced Fit' : (act >= 25 ? 'Sub-optimal Binding' : 'Denatured Active Site');
        var lim = aVal > 52 ? 'Thermal H-bond rupture' : (Math.abs(bVal - 7.0) > 2 ? 'R-group ionic disruption' : 'Kinetic collision rate');
        P.curve(function (x) {
          var t = 5 + x * 7;
          var v = 100 * Math.exp(-Math.pow((t - 37) / 16, 2) - Math.pow((bVal - 7.0) / 2.2, 2));
          return t > 56 ? v * Math.max(0.04, 1 - (t - 56) / 18) : v;
        }, INDIGO, 2.6);
        P.dot((aVal - 5) / 7, act, act >= 65 ? TEAL : ROSE, 7);
        r1 = Math.round(act) + '%'; r2 = st; r3 = lim;
        desc = 'At T = ' + aVal + ' °C and pH = ' + bVal.toFixed(1) + ', relative enzyme activity is ' + Math.round(act) + '%.';
        rows = [['Temperature', aVal + ' °C'], ['pH', bVal.toFixed(1)], ['Activity', Math.round(act) + '%'], ['Active Site', st]];
      } else if (mode === 2) {
        var psi = aVal + bVal;
        var st2 = bVal >= 150 ? 'Turgid Plant Cell' : (bVal > 0 ? 'Flaccid Transition' : 'Incipient Plasmolysis');
        var dir = psi < 0 ? 'Net water uptake from pure water' : 'Dynamic osmotic equilibrium';
        P.segment(2, 50, 2, Math.max(5, 50 + aVal / 20), ROSE, 26);
        P.segment(5, 50, 5, Math.min(100, 50 + bVal / 10), TEAL, 26);
        P.segment(8, 50, 8, Math.max(5, Math.min(100, 50 + psi / 20)), INDIGO, 26);
        P.segment(0, 50, 10, 50, AXIS, 1.5);
        r1 = psi + ' kPa'; r2 = st2; r3 = dir;
        desc = 'Ψ = Ψs (' + aVal + ') + Ψp (+' + bVal + ') = ' + psi + ' kPa.';
        rows = [['Solute Potential Ψs', aVal + ' kPa'], ['Pressure Potential Ψp', '+' + bVal + ' kPa'], ['Total Water Potential Ψ', psi + ' kPa'], ['State', st2]];
      } else if (mode === 3) {
        var flux = (aVal * 18) / Math.max(1, bVal);
        var eff = flux >= 45 ? 'High Alveolar Efficiency' : (flux >= 18 ? 'Moderate Diffusion' : 'Thickened Barrier Limit');
        P.curve(function (x) { return Math.min(105, (aVal * 18) / Math.max(0.8, 0.8 + x)); }, TEAL, 2.6);
        P.dot(Math.min(9.5, bVal - 0.8), Math.min(105, flux), INDIGO, 7);
        r1 = flux.toFixed(1) + ' units'; r2 = eff; r3 = 'Rate ∝ Area / Thickness';
        desc = 'Fick diffusion flux with area factor ' + aVal + ' and barrier ' + bVal + ' μm is ' + flux.toFixed(1) + '.';
        rows = [['Area Factor', String(aVal)], ['Thickness', bVal + ' μm'], ['Relative Flux', flux.toFixed(1)], ['Efficiency', eff]];
      } else if (mode === 4) {
        var co = Math.round(aVal * bVal);
        var cyc = (60 / Math.max(1, aVal)).toFixed(2) + ' s';
        var st4 = co >= 8000 ? 'Exercise Demand' : 'Resting Cardiac Output';
        P.curve(function (x) { return Math.min(105, ((45 + x * 13.5) * bVal) / 160); }, ROSE, 2.5);
        P.dot((aVal - 45) / 13.5, Math.min(105, co / 160), INDIGO, 7);
        r1 = (co / 1000).toFixed(2) + ' dm³/min'; r2 = cyc; r3 = st4;
        desc = 'HR = ' + aVal + ' bpm × SV = ' + bVal + ' cm³ gives CO = ' + co + ' cm³/min.';
        rows = [['Heart Rate', aVal + ' bpm'], ['Stroke Volume', bVal + ' cm³'], ['Cardiac Output', co + ' cm³/min'], ['Cardiac Cycle', cyc]];
      } else if (mode === 5) {
        var rq = aVal / Math.max(1, bVal);
        var sub = rq > 1.05 ? 'Anaerobic Supplement' : (rq >= 0.95 ? 'Carbohydrate (Glucose)' : (rq >= 0.8 ? 'Protein Substrate' : 'Lipid Oxidation'));
        P.segment(2.5, 0, 2.5, Math.min(100, aVal * 3), INDIGO, 28);
        P.segment(5.5, 0, 5.5, Math.min(100, bVal * 3), TEAL, 28);
        P.segment(8.2, 0, 8.2, Math.min(100, rq * 70), AMBER, 28);
        r1 = rq.toFixed(2); r2 = sub; r3 = rq > 1.05 ? 'Mixed Aerobic + Anaerobic' : 'Aerobic Respiration';
        desc = 'RQ = CO₂ (' + aVal + ') / O₂ (' + bVal + ') = ' + rq.toFixed(2) + ' (' + sub + ').';
        rows = [['CO₂ Released', aVal + ' cm³'], ['O₂ Consumed', bVal + ' cm³'], ['Respiratory Quotient', rq.toFixed(2)], ['Inferred Substrate', sub]];
      } else if (mode === 6) {
        var q = aVal, p = 1 - q;
        var p2 = p * p, het = 2 * p * q, q2 = q * q;
        P.segment(2, 0, 2, p2 * 100, INDIGO, 26);
        P.segment(5, 0, 5, het * 100, TEAL, 26);
        P.segment(8, 0, 8, q2 * 100, ROSE, 26);
        P.label(2, p2 * 100 + 5, 'p²=' + Math.round(p2 * 100) + '%', INK, 'center');
        P.label(5, het * 100 + 5, '2pq=' + Math.round(het * 100) + '%', INK, 'center');
        P.label(8, q2 * 100 + 5, 'q²=' + Math.round(q2 * 100) + '%', INK, 'center');
        r1 = (het * 100).toFixed(1) + '%'; r2 = (q2 * 100).toFixed(1) + '%'; r3 = Math.round(het * bVal) + ' of ' + bVal;
        desc = 'With p = ' + p.toFixed(2) + ' and q = ' + q.toFixed(2) + ', heterozygous carriers 2pq = ' + (het * 100).toFixed(1) + '%.';
        rows = [['Dominant Allele p', p.toFixed(2)], ['Recessive Allele q', q.toFixed(2)], ['Carriers 2pq', (het * 100).toFixed(1) + '%'], ['Expected Carriers', String(Math.round(het * bVal))]];
      } else {
        var n2 = 40;
        var est = Math.round((aVal * n2) / Math.max(1, bVal));
        var prec = bVal >= 12 ? 'Stable Recapture Sample' : 'High Variance (Small m₂)';
        P.curve(function (x) { return Math.min(105, ((aVal * n2) / Math.max(4, 4 + x * 3.6)) / 8); }, TEAL, 2.5);
        P.dot(Math.min(9.5, (bVal - 4) / 3.6), Math.min(105, est / 8), INDIGO, 7);
        r1 = String(est); r2 = prec; r3 = 'Closed, random mixing assumed';
        desc = 'Lincoln Index N = (' + aVal + ' × ' + n2 + ') / ' + bVal + ' ≈ ' + est + ' individuals.';
        rows = [['Marked n₁', String(aVal)], ['Second Sample n₂', String(n2)], ['Recaptured m₂', String(bVal)], ['Estimated N', String(est)]];
      }
      _set('asbCellsAVal', String(aVal)); _set('asbCellsBVal', String(bVal));
      _set('asbCellsR1', r1); _set('asbCellsR2', r2); _set('asbCellsR3', r3);
      var d = document.getElementById('asbCellsDataDesc'), rw = document.getElementById('asbCellsDataRows');
      if (d) d.textContent = desc;
      if (rw) renderDataRows(rw, rows);
    }
    function upd() { aVal = parseFloat((aEl && aEl.value) || '1'); bVal = parseFloat((bEl && bEl.value) || '1'); if (chApi) chApi.check(); redrawAll(); }
    register(canvas, draw);
    bind(aEl, upd); bind(bEl, upd);
  })();

  /* 2. asb-biomol: Biological Molecules */
  (function () {
    var canvas = document.getElementById('asbBiomolCanvas'); if (!canvas) return;
    var aEl = document.getElementById('asbBiomolA'), bEl = document.getElementById('asbBiomolB');
    var aVal = parseFloat((aEl && aEl.value) || '1'), bVal = parseFloat((bEl && bEl.value) || '1');
    wireDataToggle(document.getElementById('asbBiomolDataBtn'), document.getElementById('asbBiomolDataPanel'));
    var chApi = attachChallenge ? attachChallenge(canvas, {
      prompt: { en: 'Adjust the biological parameters until the primary readout enters the optimal Cambridge target band.', ar: 'اضبط المتغيرات الحيوية حتى تدخل القراءة الرئيسة في النطاق الأمثل لمنهج كامبريدج.' },
      check: function () { return Math.abs(aVal - parseFloat(aEl.getAttribute('value') || '0')) > 0; }
    }) : null;
    function draw(ctx, w, ht) {
      var mode = 1;
      var r1 = '', r2 = '', r3 = '', desc = '', rows = [];
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 10, ymin: 0, ymax: 110 }, { l: 44, r: 18, t: 20, b: 28 });
      P.clear(); P.grid();
      if (mode === 0) {
        var actualUm = (aVal * 1000) / Math.max(1, bVal);
        var cls = actualUm < 1 ? 'TEM Required (< 0.2 μm limit)' : 'Optical Microscope Visible';
        P.segment(2, 0, 2, Math.min(100, aVal), INDIGO, 26);
        P.segment(5, 0, 5, Math.min(100, bVal / 10), TEAL, 26);
        P.segment(8, 0, 8, Math.min(100, actualUm / 2), AMBER, 26);
        P.label(2, Math.min(104, aVal + 5), 'I=' + aVal + 'mm', INK, 'center');
        P.label(5, Math.min(104, bVal / 10 + 5), 'M=x' + bVal, INK, 'center');
        P.label(8, Math.min(104, actualUm / 2 + 5), 'A=' + actualUm.toFixed(1) + 'μm', INK, 'center');
        r1 = actualUm.toFixed(1) + ' μm'; r2 = cls; r3 = 'A = I / M';
        desc = 'Image I = ' + aVal + ' mm at x' + bVal + ' yields actual specimen size A = ' + actualUm.toFixed(1) + ' μm.';
        rows = [['Image Length I', aVal + ' mm'], ['Magnification M', '×' + bVal], ['Actual Size A', actualUm.toFixed(1) + ' μm'], ['Microscope', cls]];
      } else if (mode === 1) {
        var act = 100 * Math.exp(-Math.pow((aVal - 37) / 16, 2) - Math.pow((bVal - 7.0) / 2.2, 2));
        if (aVal > 56) act *= Math.max(0.04, 1 - (aVal - 56) / 18);
        var st = act >= 65 ? 'Optimal Induced Fit' : (act >= 25 ? 'Sub-optimal Binding' : 'Denatured Active Site');
        var lim = aVal > 52 ? 'Thermal H-bond rupture' : (Math.abs(bVal - 7.0) > 2 ? 'R-group ionic disruption' : 'Kinetic collision rate');
        P.curve(function (x) {
          var t = 5 + x * 7;
          var v = 100 * Math.exp(-Math.pow((t - 37) / 16, 2) - Math.pow((bVal - 7.0) / 2.2, 2));
          return t > 56 ? v * Math.max(0.04, 1 - (t - 56) / 18) : v;
        }, INDIGO, 2.6);
        P.dot((aVal - 5) / 7, act, act >= 65 ? TEAL : ROSE, 7);
        r1 = Math.round(act) + '%'; r2 = st; r3 = lim;
        desc = 'At T = ' + aVal + ' °C and pH = ' + bVal.toFixed(1) + ', relative enzyme activity is ' + Math.round(act) + '%.';
        rows = [['Temperature', aVal + ' °C'], ['pH', bVal.toFixed(1)], ['Activity', Math.round(act) + '%'], ['Active Site', st]];
      } else if (mode === 2) {
        var psi = aVal + bVal;
        var st2 = bVal >= 150 ? 'Turgid Plant Cell' : (bVal > 0 ? 'Flaccid Transition' : 'Incipient Plasmolysis');
        var dir = psi < 0 ? 'Net water uptake from pure water' : 'Dynamic osmotic equilibrium';
        P.segment(2, 50, 2, Math.max(5, 50 + aVal / 20), ROSE, 26);
        P.segment(5, 50, 5, Math.min(100, 50 + bVal / 10), TEAL, 26);
        P.segment(8, 50, 8, Math.max(5, Math.min(100, 50 + psi / 20)), INDIGO, 26);
        P.segment(0, 50, 10, 50, AXIS, 1.5);
        r1 = psi + ' kPa'; r2 = st2; r3 = dir;
        desc = 'Ψ = Ψs (' + aVal + ') + Ψp (+' + bVal + ') = ' + psi + ' kPa.';
        rows = [['Solute Potential Ψs', aVal + ' kPa'], ['Pressure Potential Ψp', '+' + bVal + ' kPa'], ['Total Water Potential Ψ', psi + ' kPa'], ['State', st2]];
      } else if (mode === 3) {
        var flux = (aVal * 18) / Math.max(1, bVal);
        var eff = flux >= 45 ? 'High Alveolar Efficiency' : (flux >= 18 ? 'Moderate Diffusion' : 'Thickened Barrier Limit');
        P.curve(function (x) { return Math.min(105, (aVal * 18) / Math.max(0.8, 0.8 + x)); }, TEAL, 2.6);
        P.dot(Math.min(9.5, bVal - 0.8), Math.min(105, flux), INDIGO, 7);
        r1 = flux.toFixed(1) + ' units'; r2 = eff; r3 = 'Rate ∝ Area / Thickness';
        desc = 'Fick diffusion flux with area factor ' + aVal + ' and barrier ' + bVal + ' μm is ' + flux.toFixed(1) + '.';
        rows = [['Area Factor', String(aVal)], ['Thickness', bVal + ' μm'], ['Relative Flux', flux.toFixed(1)], ['Efficiency', eff]];
      } else if (mode === 4) {
        var co = Math.round(aVal * bVal);
        var cyc = (60 / Math.max(1, aVal)).toFixed(2) + ' s';
        var st4 = co >= 8000 ? 'Exercise Demand' : 'Resting Cardiac Output';
        P.curve(function (x) { return Math.min(105, ((45 + x * 13.5) * bVal) / 160); }, ROSE, 2.5);
        P.dot((aVal - 45) / 13.5, Math.min(105, co / 160), INDIGO, 7);
        r1 = (co / 1000).toFixed(2) + ' dm³/min'; r2 = cyc; r3 = st4;
        desc = 'HR = ' + aVal + ' bpm × SV = ' + bVal + ' cm³ gives CO = ' + co + ' cm³/min.';
        rows = [['Heart Rate', aVal + ' bpm'], ['Stroke Volume', bVal + ' cm³'], ['Cardiac Output', co + ' cm³/min'], ['Cardiac Cycle', cyc]];
      } else if (mode === 5) {
        var rq = aVal / Math.max(1, bVal);
        var sub = rq > 1.05 ? 'Anaerobic Supplement' : (rq >= 0.95 ? 'Carbohydrate (Glucose)' : (rq >= 0.8 ? 'Protein Substrate' : 'Lipid Oxidation'));
        P.segment(2.5, 0, 2.5, Math.min(100, aVal * 3), INDIGO, 28);
        P.segment(5.5, 0, 5.5, Math.min(100, bVal * 3), TEAL, 28);
        P.segment(8.2, 0, 8.2, Math.min(100, rq * 70), AMBER, 28);
        r1 = rq.toFixed(2); r2 = sub; r3 = rq > 1.05 ? 'Mixed Aerobic + Anaerobic' : 'Aerobic Respiration';
        desc = 'RQ = CO₂ (' + aVal + ') / O₂ (' + bVal + ') = ' + rq.toFixed(2) + ' (' + sub + ').';
        rows = [['CO₂ Released', aVal + ' cm³'], ['O₂ Consumed', bVal + ' cm³'], ['Respiratory Quotient', rq.toFixed(2)], ['Inferred Substrate', sub]];
      } else if (mode === 6) {
        var q = aVal, p = 1 - q;
        var p2 = p * p, het = 2 * p * q, q2 = q * q;
        P.segment(2, 0, 2, p2 * 100, INDIGO, 26);
        P.segment(5, 0, 5, het * 100, TEAL, 26);
        P.segment(8, 0, 8, q2 * 100, ROSE, 26);
        P.label(2, p2 * 100 + 5, 'p²=' + Math.round(p2 * 100) + '%', INK, 'center');
        P.label(5, het * 100 + 5, '2pq=' + Math.round(het * 100) + '%', INK, 'center');
        P.label(8, q2 * 100 + 5, 'q²=' + Math.round(q2 * 100) + '%', INK, 'center');
        r1 = (het * 100).toFixed(1) + '%'; r2 = (q2 * 100).toFixed(1) + '%'; r3 = Math.round(het * bVal) + ' of ' + bVal;
        desc = 'With p = ' + p.toFixed(2) + ' and q = ' + q.toFixed(2) + ', heterozygous carriers 2pq = ' + (het * 100).toFixed(1) + '%.';
        rows = [['Dominant Allele p', p.toFixed(2)], ['Recessive Allele q', q.toFixed(2)], ['Carriers 2pq', (het * 100).toFixed(1) + '%'], ['Expected Carriers', String(Math.round(het * bVal))]];
      } else {
        var n2 = 40;
        var est = Math.round((aVal * n2) / Math.max(1, bVal));
        var prec = bVal >= 12 ? 'Stable Recapture Sample' : 'High Variance (Small m₂)';
        P.curve(function (x) { return Math.min(105, ((aVal * n2) / Math.max(4, 4 + x * 3.6)) / 8); }, TEAL, 2.5);
        P.dot(Math.min(9.5, (bVal - 4) / 3.6), Math.min(105, est / 8), INDIGO, 7);
        r1 = String(est); r2 = prec; r3 = 'Closed, random mixing assumed';
        desc = 'Lincoln Index N = (' + aVal + ' × ' + n2 + ') / ' + bVal + ' ≈ ' + est + ' individuals.';
        rows = [['Marked n₁', String(aVal)], ['Second Sample n₂', String(n2)], ['Recaptured m₂', String(bVal)], ['Estimated N', String(est)]];
      }
      _set('asbBiomolAVal', String(aVal)); _set('asbBiomolBVal', String(bVal));
      _set('asbBiomolR1', r1); _set('asbBiomolR2', r2); _set('asbBiomolR3', r3);
      var d = document.getElementById('asbBiomolDataDesc'), rw = document.getElementById('asbBiomolDataRows');
      if (d) d.textContent = desc;
      if (rw) renderDataRows(rw, rows);
    }
    function upd() { aVal = parseFloat((aEl && aEl.value) || '1'); bVal = parseFloat((bEl && bEl.value) || '1'); if (chApi) chApi.check(); redrawAll(); }
    register(canvas, draw);
    bind(aEl, upd); bind(bEl, upd);
  })();

  /* 3. asb-enzymes: Enzyme Kinetics */
  (function () {
    var canvas = document.getElementById('asbEnzymesCanvas'); if (!canvas) return;
    var aEl = document.getElementById('asbEnzymesA'), bEl = document.getElementById('asbEnzymesB');
    var aVal = parseFloat((aEl && aEl.value) || '1'), bVal = parseFloat((bEl && bEl.value) || '1');
    wireDataToggle(document.getElementById('asbEnzymesDataBtn'), document.getElementById('asbEnzymesDataPanel'));
    var chApi = attachChallenge ? attachChallenge(canvas, {
      prompt: { en: 'Adjust the biological parameters until the primary readout enters the optimal Cambridge target band.', ar: 'اضبط المتغيرات الحيوية حتى تدخل القراءة الرئيسة في النطاق الأمثل لمنهج كامبريدج.' },
      check: function () { return Math.abs(aVal - parseFloat(aEl.getAttribute('value') || '0')) > 0; }
    }) : null;
    function draw(ctx, w, ht) {
      var mode = 2;
      var r1 = '', r2 = '', r3 = '', desc = '', rows = [];
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 10, ymin: 0, ymax: 110 }, { l: 44, r: 18, t: 20, b: 28 });
      P.clear(); P.grid();
      if (mode === 0) {
        var actualUm = (aVal * 1000) / Math.max(1, bVal);
        var cls = actualUm < 1 ? 'TEM Required (< 0.2 μm limit)' : 'Optical Microscope Visible';
        P.segment(2, 0, 2, Math.min(100, aVal), INDIGO, 26);
        P.segment(5, 0, 5, Math.min(100, bVal / 10), TEAL, 26);
        P.segment(8, 0, 8, Math.min(100, actualUm / 2), AMBER, 26);
        P.label(2, Math.min(104, aVal + 5), 'I=' + aVal + 'mm', INK, 'center');
        P.label(5, Math.min(104, bVal / 10 + 5), 'M=x' + bVal, INK, 'center');
        P.label(8, Math.min(104, actualUm / 2 + 5), 'A=' + actualUm.toFixed(1) + 'μm', INK, 'center');
        r1 = actualUm.toFixed(1) + ' μm'; r2 = cls; r3 = 'A = I / M';
        desc = 'Image I = ' + aVal + ' mm at x' + bVal + ' yields actual specimen size A = ' + actualUm.toFixed(1) + ' μm.';
        rows = [['Image Length I', aVal + ' mm'], ['Magnification M', '×' + bVal], ['Actual Size A', actualUm.toFixed(1) + ' μm'], ['Microscope', cls]];
      } else if (mode === 1) {
        var act = 100 * Math.exp(-Math.pow((aVal - 37) / 16, 2) - Math.pow((bVal - 7.0) / 2.2, 2));
        if (aVal > 56) act *= Math.max(0.04, 1 - (aVal - 56) / 18);
        var st = act >= 65 ? 'Optimal Induced Fit' : (act >= 25 ? 'Sub-optimal Binding' : 'Denatured Active Site');
        var lim = aVal > 52 ? 'Thermal H-bond rupture' : (Math.abs(bVal - 7.0) > 2 ? 'R-group ionic disruption' : 'Kinetic collision rate');
        P.curve(function (x) {
          var t = 5 + x * 7;
          var v = 100 * Math.exp(-Math.pow((t - 37) / 16, 2) - Math.pow((bVal - 7.0) / 2.2, 2));
          return t > 56 ? v * Math.max(0.04, 1 - (t - 56) / 18) : v;
        }, INDIGO, 2.6);
        P.dot((aVal - 5) / 7, act, act >= 65 ? TEAL : ROSE, 7);
        r1 = Math.round(act) + '%'; r2 = st; r3 = lim;
        desc = 'At T = ' + aVal + ' °C and pH = ' + bVal.toFixed(1) + ', relative enzyme activity is ' + Math.round(act) + '%.';
        rows = [['Temperature', aVal + ' °C'], ['pH', bVal.toFixed(1)], ['Activity', Math.round(act) + '%'], ['Active Site', st]];
      } else if (mode === 2) {
        var psi = aVal + bVal;
        var st2 = bVal >= 150 ? 'Turgid Plant Cell' : (bVal > 0 ? 'Flaccid Transition' : 'Incipient Plasmolysis');
        var dir = psi < 0 ? 'Net water uptake from pure water' : 'Dynamic osmotic equilibrium';
        P.segment(2, 50, 2, Math.max(5, 50 + aVal / 20), ROSE, 26);
        P.segment(5, 50, 5, Math.min(100, 50 + bVal / 10), TEAL, 26);
        P.segment(8, 50, 8, Math.max(5, Math.min(100, 50 + psi / 20)), INDIGO, 26);
        P.segment(0, 50, 10, 50, AXIS, 1.5);
        r1 = psi + ' kPa'; r2 = st2; r3 = dir;
        desc = 'Ψ = Ψs (' + aVal + ') + Ψp (+' + bVal + ') = ' + psi + ' kPa.';
        rows = [['Solute Potential Ψs', aVal + ' kPa'], ['Pressure Potential Ψp', '+' + bVal + ' kPa'], ['Total Water Potential Ψ', psi + ' kPa'], ['State', st2]];
      } else if (mode === 3) {
        var flux = (aVal * 18) / Math.max(1, bVal);
        var eff = flux >= 45 ? 'High Alveolar Efficiency' : (flux >= 18 ? 'Moderate Diffusion' : 'Thickened Barrier Limit');
        P.curve(function (x) { return Math.min(105, (aVal * 18) / Math.max(0.8, 0.8 + x)); }, TEAL, 2.6);
        P.dot(Math.min(9.5, bVal - 0.8), Math.min(105, flux), INDIGO, 7);
        r1 = flux.toFixed(1) + ' units'; r2 = eff; r3 = 'Rate ∝ Area / Thickness';
        desc = 'Fick diffusion flux with area factor ' + aVal + ' and barrier ' + bVal + ' μm is ' + flux.toFixed(1) + '.';
        rows = [['Area Factor', String(aVal)], ['Thickness', bVal + ' μm'], ['Relative Flux', flux.toFixed(1)], ['Efficiency', eff]];
      } else if (mode === 4) {
        var co = Math.round(aVal * bVal);
        var cyc = (60 / Math.max(1, aVal)).toFixed(2) + ' s';
        var st4 = co >= 8000 ? 'Exercise Demand' : 'Resting Cardiac Output';
        P.curve(function (x) { return Math.min(105, ((45 + x * 13.5) * bVal) / 160); }, ROSE, 2.5);
        P.dot((aVal - 45) / 13.5, Math.min(105, co / 160), INDIGO, 7);
        r1 = (co / 1000).toFixed(2) + ' dm³/min'; r2 = cyc; r3 = st4;
        desc = 'HR = ' + aVal + ' bpm × SV = ' + bVal + ' cm³ gives CO = ' + co + ' cm³/min.';
        rows = [['Heart Rate', aVal + ' bpm'], ['Stroke Volume', bVal + ' cm³'], ['Cardiac Output', co + ' cm³/min'], ['Cardiac Cycle', cyc]];
      } else if (mode === 5) {
        var rq = aVal / Math.max(1, bVal);
        var sub = rq > 1.05 ? 'Anaerobic Supplement' : (rq >= 0.95 ? 'Carbohydrate (Glucose)' : (rq >= 0.8 ? 'Protein Substrate' : 'Lipid Oxidation'));
        P.segment(2.5, 0, 2.5, Math.min(100, aVal * 3), INDIGO, 28);
        P.segment(5.5, 0, 5.5, Math.min(100, bVal * 3), TEAL, 28);
        P.segment(8.2, 0, 8.2, Math.min(100, rq * 70), AMBER, 28);
        r1 = rq.toFixed(2); r2 = sub; r3 = rq > 1.05 ? 'Mixed Aerobic + Anaerobic' : 'Aerobic Respiration';
        desc = 'RQ = CO₂ (' + aVal + ') / O₂ (' + bVal + ') = ' + rq.toFixed(2) + ' (' + sub + ').';
        rows = [['CO₂ Released', aVal + ' cm³'], ['O₂ Consumed', bVal + ' cm³'], ['Respiratory Quotient', rq.toFixed(2)], ['Inferred Substrate', sub]];
      } else if (mode === 6) {
        var q = aVal, p = 1 - q;
        var p2 = p * p, het = 2 * p * q, q2 = q * q;
        P.segment(2, 0, 2, p2 * 100, INDIGO, 26);
        P.segment(5, 0, 5, het * 100, TEAL, 26);
        P.segment(8, 0, 8, q2 * 100, ROSE, 26);
        P.label(2, p2 * 100 + 5, 'p²=' + Math.round(p2 * 100) + '%', INK, 'center');
        P.label(5, het * 100 + 5, '2pq=' + Math.round(het * 100) + '%', INK, 'center');
        P.label(8, q2 * 100 + 5, 'q²=' + Math.round(q2 * 100) + '%', INK, 'center');
        r1 = (het * 100).toFixed(1) + '%'; r2 = (q2 * 100).toFixed(1) + '%'; r3 = Math.round(het * bVal) + ' of ' + bVal;
        desc = 'With p = ' + p.toFixed(2) + ' and q = ' + q.toFixed(2) + ', heterozygous carriers 2pq = ' + (het * 100).toFixed(1) + '%.';
        rows = [['Dominant Allele p', p.toFixed(2)], ['Recessive Allele q', q.toFixed(2)], ['Carriers 2pq', (het * 100).toFixed(1) + '%'], ['Expected Carriers', String(Math.round(het * bVal))]];
      } else {
        var n2 = 40;
        var est = Math.round((aVal * n2) / Math.max(1, bVal));
        var prec = bVal >= 12 ? 'Stable Recapture Sample' : 'High Variance (Small m₂)';
        P.curve(function (x) { return Math.min(105, ((aVal * n2) / Math.max(4, 4 + x * 3.6)) / 8); }, TEAL, 2.5);
        P.dot(Math.min(9.5, (bVal - 4) / 3.6), Math.min(105, est / 8), INDIGO, 7);
        r1 = String(est); r2 = prec; r3 = 'Closed, random mixing assumed';
        desc = 'Lincoln Index N = (' + aVal + ' × ' + n2 + ') / ' + bVal + ' ≈ ' + est + ' individuals.';
        rows = [['Marked n₁', String(aVal)], ['Second Sample n₂', String(n2)], ['Recaptured m₂', String(bVal)], ['Estimated N', String(est)]];
      }
      _set('asbEnzymesAVal', String(aVal)); _set('asbEnzymesBVal', String(bVal));
      _set('asbEnzymesR1', r1); _set('asbEnzymesR2', r2); _set('asbEnzymesR3', r3);
      var d = document.getElementById('asbEnzymesDataDesc'), rw = document.getElementById('asbEnzymesDataRows');
      if (d) d.textContent = desc;
      if (rw) renderDataRows(rw, rows);
    }
    function upd() { aVal = parseFloat((aEl && aEl.value) || '1'); bVal = parseFloat((bEl && bEl.value) || '1'); if (chApi) chApi.check(); redrawAll(); }
    register(canvas, draw);
    bind(aEl, upd); bind(bEl, upd);
  })();

  /* 4. asb-membranes: Membranes & Transport */
  (function () {
    var canvas = document.getElementById('asbMembranesCanvas'); if (!canvas) return;
    var aEl = document.getElementById('asbMembranesA'), bEl = document.getElementById('asbMembranesB');
    var aVal = parseFloat((aEl && aEl.value) || '1'), bVal = parseFloat((bEl && bEl.value) || '1');
    wireDataToggle(document.getElementById('asbMembranesDataBtn'), document.getElementById('asbMembranesDataPanel'));
    var chApi = attachChallenge ? attachChallenge(canvas, {
      prompt: { en: 'Adjust the biological parameters until the primary readout enters the optimal Cambridge target band.', ar: 'اضبط المتغيرات الحيوية حتى تدخل القراءة الرئيسة في النطاق الأمثل لمنهج كامبريدج.' },
      check: function () { return Math.abs(aVal - parseFloat(aEl.getAttribute('value') || '0')) > 0; }
    }) : null;
    function draw(ctx, w, ht) {
      var mode = 3;
      var r1 = '', r2 = '', r3 = '', desc = '', rows = [];
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 10, ymin: 0, ymax: 110 }, { l: 44, r: 18, t: 20, b: 28 });
      P.clear(); P.grid();
      if (mode === 0) {
        var actualUm = (aVal * 1000) / Math.max(1, bVal);
        var cls = actualUm < 1 ? 'TEM Required (< 0.2 μm limit)' : 'Optical Microscope Visible';
        P.segment(2, 0, 2, Math.min(100, aVal), INDIGO, 26);
        P.segment(5, 0, 5, Math.min(100, bVal / 10), TEAL, 26);
        P.segment(8, 0, 8, Math.min(100, actualUm / 2), AMBER, 26);
        P.label(2, Math.min(104, aVal + 5), 'I=' + aVal + 'mm', INK, 'center');
        P.label(5, Math.min(104, bVal / 10 + 5), 'M=x' + bVal, INK, 'center');
        P.label(8, Math.min(104, actualUm / 2 + 5), 'A=' + actualUm.toFixed(1) + 'μm', INK, 'center');
        r1 = actualUm.toFixed(1) + ' μm'; r2 = cls; r3 = 'A = I / M';
        desc = 'Image I = ' + aVal + ' mm at x' + bVal + ' yields actual specimen size A = ' + actualUm.toFixed(1) + ' μm.';
        rows = [['Image Length I', aVal + ' mm'], ['Magnification M', '×' + bVal], ['Actual Size A', actualUm.toFixed(1) + ' μm'], ['Microscope', cls]];
      } else if (mode === 1) {
        var act = 100 * Math.exp(-Math.pow((aVal - 37) / 16, 2) - Math.pow((bVal - 7.0) / 2.2, 2));
        if (aVal > 56) act *= Math.max(0.04, 1 - (aVal - 56) / 18);
        var st = act >= 65 ? 'Optimal Induced Fit' : (act >= 25 ? 'Sub-optimal Binding' : 'Denatured Active Site');
        var lim = aVal > 52 ? 'Thermal H-bond rupture' : (Math.abs(bVal - 7.0) > 2 ? 'R-group ionic disruption' : 'Kinetic collision rate');
        P.curve(function (x) {
          var t = 5 + x * 7;
          var v = 100 * Math.exp(-Math.pow((t - 37) / 16, 2) - Math.pow((bVal - 7.0) / 2.2, 2));
          return t > 56 ? v * Math.max(0.04, 1 - (t - 56) / 18) : v;
        }, INDIGO, 2.6);
        P.dot((aVal - 5) / 7, act, act >= 65 ? TEAL : ROSE, 7);
        r1 = Math.round(act) + '%'; r2 = st; r3 = lim;
        desc = 'At T = ' + aVal + ' °C and pH = ' + bVal.toFixed(1) + ', relative enzyme activity is ' + Math.round(act) + '%.';
        rows = [['Temperature', aVal + ' °C'], ['pH', bVal.toFixed(1)], ['Activity', Math.round(act) + '%'], ['Active Site', st]];
      } else if (mode === 2) {
        var psi = aVal + bVal;
        var st2 = bVal >= 150 ? 'Turgid Plant Cell' : (bVal > 0 ? 'Flaccid Transition' : 'Incipient Plasmolysis');
        var dir = psi < 0 ? 'Net water uptake from pure water' : 'Dynamic osmotic equilibrium';
        P.segment(2, 50, 2, Math.max(5, 50 + aVal / 20), ROSE, 26);
        P.segment(5, 50, 5, Math.min(100, 50 + bVal / 10), TEAL, 26);
        P.segment(8, 50, 8, Math.max(5, Math.min(100, 50 + psi / 20)), INDIGO, 26);
        P.segment(0, 50, 10, 50, AXIS, 1.5);
        r1 = psi + ' kPa'; r2 = st2; r3 = dir;
        desc = 'Ψ = Ψs (' + aVal + ') + Ψp (+' + bVal + ') = ' + psi + ' kPa.';
        rows = [['Solute Potential Ψs', aVal + ' kPa'], ['Pressure Potential Ψp', '+' + bVal + ' kPa'], ['Total Water Potential Ψ', psi + ' kPa'], ['State', st2]];
      } else if (mode === 3) {
        var flux = (aVal * 18) / Math.max(1, bVal);
        var eff = flux >= 45 ? 'High Alveolar Efficiency' : (flux >= 18 ? 'Moderate Diffusion' : 'Thickened Barrier Limit');
        P.curve(function (x) { return Math.min(105, (aVal * 18) / Math.max(0.8, 0.8 + x)); }, TEAL, 2.6);
        P.dot(Math.min(9.5, bVal - 0.8), Math.min(105, flux), INDIGO, 7);
        r1 = flux.toFixed(1) + ' units'; r2 = eff; r3 = 'Rate ∝ Area / Thickness';
        desc = 'Fick diffusion flux with area factor ' + aVal + ' and barrier ' + bVal + ' μm is ' + flux.toFixed(1) + '.';
        rows = [['Area Factor', String(aVal)], ['Thickness', bVal + ' μm'], ['Relative Flux', flux.toFixed(1)], ['Efficiency', eff]];
      } else if (mode === 4) {
        var co = Math.round(aVal * bVal);
        var cyc = (60 / Math.max(1, aVal)).toFixed(2) + ' s';
        var st4 = co >= 8000 ? 'Exercise Demand' : 'Resting Cardiac Output';
        P.curve(function (x) { return Math.min(105, ((45 + x * 13.5) * bVal) / 160); }, ROSE, 2.5);
        P.dot((aVal - 45) / 13.5, Math.min(105, co / 160), INDIGO, 7);
        r1 = (co / 1000).toFixed(2) + ' dm³/min'; r2 = cyc; r3 = st4;
        desc = 'HR = ' + aVal + ' bpm × SV = ' + bVal + ' cm³ gives CO = ' + co + ' cm³/min.';
        rows = [['Heart Rate', aVal + ' bpm'], ['Stroke Volume', bVal + ' cm³'], ['Cardiac Output', co + ' cm³/min'], ['Cardiac Cycle', cyc]];
      } else if (mode === 5) {
        var rq = aVal / Math.max(1, bVal);
        var sub = rq > 1.05 ? 'Anaerobic Supplement' : (rq >= 0.95 ? 'Carbohydrate (Glucose)' : (rq >= 0.8 ? 'Protein Substrate' : 'Lipid Oxidation'));
        P.segment(2.5, 0, 2.5, Math.min(100, aVal * 3), INDIGO, 28);
        P.segment(5.5, 0, 5.5, Math.min(100, bVal * 3), TEAL, 28);
        P.segment(8.2, 0, 8.2, Math.min(100, rq * 70), AMBER, 28);
        r1 = rq.toFixed(2); r2 = sub; r3 = rq > 1.05 ? 'Mixed Aerobic + Anaerobic' : 'Aerobic Respiration';
        desc = 'RQ = CO₂ (' + aVal + ') / O₂ (' + bVal + ') = ' + rq.toFixed(2) + ' (' + sub + ').';
        rows = [['CO₂ Released', aVal + ' cm³'], ['O₂ Consumed', bVal + ' cm³'], ['Respiratory Quotient', rq.toFixed(2)], ['Inferred Substrate', sub]];
      } else if (mode === 6) {
        var q = aVal, p = 1 - q;
        var p2 = p * p, het = 2 * p * q, q2 = q * q;
        P.segment(2, 0, 2, p2 * 100, INDIGO, 26);
        P.segment(5, 0, 5, het * 100, TEAL, 26);
        P.segment(8, 0, 8, q2 * 100, ROSE, 26);
        P.label(2, p2 * 100 + 5, 'p²=' + Math.round(p2 * 100) + '%', INK, 'center');
        P.label(5, het * 100 + 5, '2pq=' + Math.round(het * 100) + '%', INK, 'center');
        P.label(8, q2 * 100 + 5, 'q²=' + Math.round(q2 * 100) + '%', INK, 'center');
        r1 = (het * 100).toFixed(1) + '%'; r2 = (q2 * 100).toFixed(1) + '%'; r3 = Math.round(het * bVal) + ' of ' + bVal;
        desc = 'With p = ' + p.toFixed(2) + ' and q = ' + q.toFixed(2) + ', heterozygous carriers 2pq = ' + (het * 100).toFixed(1) + '%.';
        rows = [['Dominant Allele p', p.toFixed(2)], ['Recessive Allele q', q.toFixed(2)], ['Carriers 2pq', (het * 100).toFixed(1) + '%'], ['Expected Carriers', String(Math.round(het * bVal))]];
      } else {
        var n2 = 40;
        var est = Math.round((aVal * n2) / Math.max(1, bVal));
        var prec = bVal >= 12 ? 'Stable Recapture Sample' : 'High Variance (Small m₂)';
        P.curve(function (x) { return Math.min(105, ((aVal * n2) / Math.max(4, 4 + x * 3.6)) / 8); }, TEAL, 2.5);
        P.dot(Math.min(9.5, (bVal - 4) / 3.6), Math.min(105, est / 8), INDIGO, 7);
        r1 = String(est); r2 = prec; r3 = 'Closed, random mixing assumed';
        desc = 'Lincoln Index N = (' + aVal + ' × ' + n2 + ') / ' + bVal + ' ≈ ' + est + ' individuals.';
        rows = [['Marked n₁', String(aVal)], ['Second Sample n₂', String(n2)], ['Recaptured m₂', String(bVal)], ['Estimated N', String(est)]];
      }
      _set('asbMembranesAVal', String(aVal)); _set('asbMembranesBVal', String(bVal));
      _set('asbMembranesR1', r1); _set('asbMembranesR2', r2); _set('asbMembranesR3', r3);
      var d = document.getElementById('asbMembranesDataDesc'), rw = document.getElementById('asbMembranesDataRows');
      if (d) d.textContent = desc;
      if (rw) renderDataRows(rw, rows);
    }
    function upd() { aVal = parseFloat((aEl && aEl.value) || '1'); bVal = parseFloat((bEl && bEl.value) || '1'); if (chApi) chApi.check(); redrawAll(); }
    register(canvas, draw);
    bind(aEl, upd); bind(bEl, upd);
  })();

  /* 5. asb-mitosis: Mitosis & Protein Synthesis */
  (function () {
    var canvas = document.getElementById('asbMitosisCanvas'); if (!canvas) return;
    var aEl = document.getElementById('asbMitosisA'), bEl = document.getElementById('asbMitosisB');
    var aVal = parseFloat((aEl && aEl.value) || '1'), bVal = parseFloat((bEl && bEl.value) || '1');
    wireDataToggle(document.getElementById('asbMitosisDataBtn'), document.getElementById('asbMitosisDataPanel'));
    var chApi = attachChallenge ? attachChallenge(canvas, {
      prompt: { en: 'Adjust the biological parameters until the primary readout enters the optimal Cambridge target band.', ar: 'اضبط المتغيرات الحيوية حتى تدخل القراءة الرئيسة في النطاق الأمثل لمنهج كامبريدج.' },
      check: function () { return Math.abs(aVal - parseFloat(aEl.getAttribute('value') || '0')) > 0; }
    }) : null;
    function draw(ctx, w, ht) {
      var mode = 4;
      var r1 = '', r2 = '', r3 = '', desc = '', rows = [];
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 10, ymin: 0, ymax: 110 }, { l: 44, r: 18, t: 20, b: 28 });
      P.clear(); P.grid();
      if (mode === 0) {
        var actualUm = (aVal * 1000) / Math.max(1, bVal);
        var cls = actualUm < 1 ? 'TEM Required (< 0.2 μm limit)' : 'Optical Microscope Visible';
        P.segment(2, 0, 2, Math.min(100, aVal), INDIGO, 26);
        P.segment(5, 0, 5, Math.min(100, bVal / 10), TEAL, 26);
        P.segment(8, 0, 8, Math.min(100, actualUm / 2), AMBER, 26);
        P.label(2, Math.min(104, aVal + 5), 'I=' + aVal + 'mm', INK, 'center');
        P.label(5, Math.min(104, bVal / 10 + 5), 'M=x' + bVal, INK, 'center');
        P.label(8, Math.min(104, actualUm / 2 + 5), 'A=' + actualUm.toFixed(1) + 'μm', INK, 'center');
        r1 = actualUm.toFixed(1) + ' μm'; r2 = cls; r3 = 'A = I / M';
        desc = 'Image I = ' + aVal + ' mm at x' + bVal + ' yields actual specimen size A = ' + actualUm.toFixed(1) + ' μm.';
        rows = [['Image Length I', aVal + ' mm'], ['Magnification M', '×' + bVal], ['Actual Size A', actualUm.toFixed(1) + ' μm'], ['Microscope', cls]];
      } else if (mode === 1) {
        var act = 100 * Math.exp(-Math.pow((aVal - 37) / 16, 2) - Math.pow((bVal - 7.0) / 2.2, 2));
        if (aVal > 56) act *= Math.max(0.04, 1 - (aVal - 56) / 18);
        var st = act >= 65 ? 'Optimal Induced Fit' : (act >= 25 ? 'Sub-optimal Binding' : 'Denatured Active Site');
        var lim = aVal > 52 ? 'Thermal H-bond rupture' : (Math.abs(bVal - 7.0) > 2 ? 'R-group ionic disruption' : 'Kinetic collision rate');
        P.curve(function (x) {
          var t = 5 + x * 7;
          var v = 100 * Math.exp(-Math.pow((t - 37) / 16, 2) - Math.pow((bVal - 7.0) / 2.2, 2));
          return t > 56 ? v * Math.max(0.04, 1 - (t - 56) / 18) : v;
        }, INDIGO, 2.6);
        P.dot((aVal - 5) / 7, act, act >= 65 ? TEAL : ROSE, 7);
        r1 = Math.round(act) + '%'; r2 = st; r3 = lim;
        desc = 'At T = ' + aVal + ' °C and pH = ' + bVal.toFixed(1) + ', relative enzyme activity is ' + Math.round(act) + '%.';
        rows = [['Temperature', aVal + ' °C'], ['pH', bVal.toFixed(1)], ['Activity', Math.round(act) + '%'], ['Active Site', st]];
      } else if (mode === 2) {
        var psi = aVal + bVal;
        var st2 = bVal >= 150 ? 'Turgid Plant Cell' : (bVal > 0 ? 'Flaccid Transition' : 'Incipient Plasmolysis');
        var dir = psi < 0 ? 'Net water uptake from pure water' : 'Dynamic osmotic equilibrium';
        P.segment(2, 50, 2, Math.max(5, 50 + aVal / 20), ROSE, 26);
        P.segment(5, 50, 5, Math.min(100, 50 + bVal / 10), TEAL, 26);
        P.segment(8, 50, 8, Math.max(5, Math.min(100, 50 + psi / 20)), INDIGO, 26);
        P.segment(0, 50, 10, 50, AXIS, 1.5);
        r1 = psi + ' kPa'; r2 = st2; r3 = dir;
        desc = 'Ψ = Ψs (' + aVal + ') + Ψp (+' + bVal + ') = ' + psi + ' kPa.';
        rows = [['Solute Potential Ψs', aVal + ' kPa'], ['Pressure Potential Ψp', '+' + bVal + ' kPa'], ['Total Water Potential Ψ', psi + ' kPa'], ['State', st2]];
      } else if (mode === 3) {
        var flux = (aVal * 18) / Math.max(1, bVal);
        var eff = flux >= 45 ? 'High Alveolar Efficiency' : (flux >= 18 ? 'Moderate Diffusion' : 'Thickened Barrier Limit');
        P.curve(function (x) { return Math.min(105, (aVal * 18) / Math.max(0.8, 0.8 + x)); }, TEAL, 2.6);
        P.dot(Math.min(9.5, bVal - 0.8), Math.min(105, flux), INDIGO, 7);
        r1 = flux.toFixed(1) + ' units'; r2 = eff; r3 = 'Rate ∝ Area / Thickness';
        desc = 'Fick diffusion flux with area factor ' + aVal + ' and barrier ' + bVal + ' μm is ' + flux.toFixed(1) + '.';
        rows = [['Area Factor', String(aVal)], ['Thickness', bVal + ' μm'], ['Relative Flux', flux.toFixed(1)], ['Efficiency', eff]];
      } else if (mode === 4) {
        var co = Math.round(aVal * bVal);
        var cyc = (60 / Math.max(1, aVal)).toFixed(2) + ' s';
        var st4 = co >= 8000 ? 'Exercise Demand' : 'Resting Cardiac Output';
        P.curve(function (x) { return Math.min(105, ((45 + x * 13.5) * bVal) / 160); }, ROSE, 2.5);
        P.dot((aVal - 45) / 13.5, Math.min(105, co / 160), INDIGO, 7);
        r1 = (co / 1000).toFixed(2) + ' dm³/min'; r2 = cyc; r3 = st4;
        desc = 'HR = ' + aVal + ' bpm × SV = ' + bVal + ' cm³ gives CO = ' + co + ' cm³/min.';
        rows = [['Heart Rate', aVal + ' bpm'], ['Stroke Volume', bVal + ' cm³'], ['Cardiac Output', co + ' cm³/min'], ['Cardiac Cycle', cyc]];
      } else if (mode === 5) {
        var rq = aVal / Math.max(1, bVal);
        var sub = rq > 1.05 ? 'Anaerobic Supplement' : (rq >= 0.95 ? 'Carbohydrate (Glucose)' : (rq >= 0.8 ? 'Protein Substrate' : 'Lipid Oxidation'));
        P.segment(2.5, 0, 2.5, Math.min(100, aVal * 3), INDIGO, 28);
        P.segment(5.5, 0, 5.5, Math.min(100, bVal * 3), TEAL, 28);
        P.segment(8.2, 0, 8.2, Math.min(100, rq * 70), AMBER, 28);
        r1 = rq.toFixed(2); r2 = sub; r3 = rq > 1.05 ? 'Mixed Aerobic + Anaerobic' : 'Aerobic Respiration';
        desc = 'RQ = CO₂ (' + aVal + ') / O₂ (' + bVal + ') = ' + rq.toFixed(2) + ' (' + sub + ').';
        rows = [['CO₂ Released', aVal + ' cm³'], ['O₂ Consumed', bVal + ' cm³'], ['Respiratory Quotient', rq.toFixed(2)], ['Inferred Substrate', sub]];
      } else if (mode === 6) {
        var q = aVal, p = 1 - q;
        var p2 = p * p, het = 2 * p * q, q2 = q * q;
        P.segment(2, 0, 2, p2 * 100, INDIGO, 26);
        P.segment(5, 0, 5, het * 100, TEAL, 26);
        P.segment(8, 0, 8, q2 * 100, ROSE, 26);
        P.label(2, p2 * 100 + 5, 'p²=' + Math.round(p2 * 100) + '%', INK, 'center');
        P.label(5, het * 100 + 5, '2pq=' + Math.round(het * 100) + '%', INK, 'center');
        P.label(8, q2 * 100 + 5, 'q²=' + Math.round(q2 * 100) + '%', INK, 'center');
        r1 = (het * 100).toFixed(1) + '%'; r2 = (q2 * 100).toFixed(1) + '%'; r3 = Math.round(het * bVal) + ' of ' + bVal;
        desc = 'With p = ' + p.toFixed(2) + ' and q = ' + q.toFixed(2) + ', heterozygous carriers 2pq = ' + (het * 100).toFixed(1) + '%.';
        rows = [['Dominant Allele p', p.toFixed(2)], ['Recessive Allele q', q.toFixed(2)], ['Carriers 2pq', (het * 100).toFixed(1) + '%'], ['Expected Carriers', String(Math.round(het * bVal))]];
      } else {
        var n2 = 40;
        var est = Math.round((aVal * n2) / Math.max(1, bVal));
        var prec = bVal >= 12 ? 'Stable Recapture Sample' : 'High Variance (Small m₂)';
        P.curve(function (x) { return Math.min(105, ((aVal * n2) / Math.max(4, 4 + x * 3.6)) / 8); }, TEAL, 2.5);
        P.dot(Math.min(9.5, (bVal - 4) / 3.6), Math.min(105, est / 8), INDIGO, 7);
        r1 = String(est); r2 = prec; r3 = 'Closed, random mixing assumed';
        desc = 'Lincoln Index N = (' + aVal + ' × ' + n2 + ') / ' + bVal + ' ≈ ' + est + ' individuals.';
        rows = [['Marked n₁', String(aVal)], ['Second Sample n₂', String(n2)], ['Recaptured m₂', String(bVal)], ['Estimated N', String(est)]];
      }
      _set('asbMitosisAVal', String(aVal)); _set('asbMitosisBVal', String(bVal));
      _set('asbMitosisR1', r1); _set('asbMitosisR2', r2); _set('asbMitosisR3', r3);
      var d = document.getElementById('asbMitosisDataDesc'), rw = document.getElementById('asbMitosisDataRows');
      if (d) d.textContent = desc;
      if (rw) renderDataRows(rw, rows);
    }
    function upd() { aVal = parseFloat((aEl && aEl.value) || '1'); bVal = parseFloat((bEl && bEl.value) || '1'); if (chApi) chApi.check(); redrawAll(); }
    register(canvas, draw);
    bind(aEl, upd); bind(bEl, upd);
  })();

  /* 6. asb-plants: Transport in Plants */
  (function () {
    var canvas = document.getElementById('asbPlantsCanvas'); if (!canvas) return;
    var aEl = document.getElementById('asbPlantsA'), bEl = document.getElementById('asbPlantsB');
    var aVal = parseFloat((aEl && aEl.value) || '1'), bVal = parseFloat((bEl && bEl.value) || '1');
    wireDataToggle(document.getElementById('asbPlantsDataBtn'), document.getElementById('asbPlantsDataPanel'));
    var chApi = attachChallenge ? attachChallenge(canvas, {
      prompt: { en: 'Adjust the biological parameters until the primary readout enters the optimal Cambridge target band.', ar: 'اضبط المتغيرات الحيوية حتى تدخل القراءة الرئيسة في النطاق الأمثل لمنهج كامبريدج.' },
      check: function () { return Math.abs(aVal - parseFloat(aEl.getAttribute('value') || '0')) > 0; }
    }) : null;
    function draw(ctx, w, ht) {
      var mode = 5;
      var r1 = '', r2 = '', r3 = '', desc = '', rows = [];
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 10, ymin: 0, ymax: 110 }, { l: 44, r: 18, t: 20, b: 28 });
      P.clear(); P.grid();
      if (mode === 0) {
        var actualUm = (aVal * 1000) / Math.max(1, bVal);
        var cls = actualUm < 1 ? 'TEM Required (< 0.2 μm limit)' : 'Optical Microscope Visible';
        P.segment(2, 0, 2, Math.min(100, aVal), INDIGO, 26);
        P.segment(5, 0, 5, Math.min(100, bVal / 10), TEAL, 26);
        P.segment(8, 0, 8, Math.min(100, actualUm / 2), AMBER, 26);
        P.label(2, Math.min(104, aVal + 5), 'I=' + aVal + 'mm', INK, 'center');
        P.label(5, Math.min(104, bVal / 10 + 5), 'M=x' + bVal, INK, 'center');
        P.label(8, Math.min(104, actualUm / 2 + 5), 'A=' + actualUm.toFixed(1) + 'μm', INK, 'center');
        r1 = actualUm.toFixed(1) + ' μm'; r2 = cls; r3 = 'A = I / M';
        desc = 'Image I = ' + aVal + ' mm at x' + bVal + ' yields actual specimen size A = ' + actualUm.toFixed(1) + ' μm.';
        rows = [['Image Length I', aVal + ' mm'], ['Magnification M', '×' + bVal], ['Actual Size A', actualUm.toFixed(1) + ' μm'], ['Microscope', cls]];
      } else if (mode === 1) {
        var act = 100 * Math.exp(-Math.pow((aVal - 37) / 16, 2) - Math.pow((bVal - 7.0) / 2.2, 2));
        if (aVal > 56) act *= Math.max(0.04, 1 - (aVal - 56) / 18);
        var st = act >= 65 ? 'Optimal Induced Fit' : (act >= 25 ? 'Sub-optimal Binding' : 'Denatured Active Site');
        var lim = aVal > 52 ? 'Thermal H-bond rupture' : (Math.abs(bVal - 7.0) > 2 ? 'R-group ionic disruption' : 'Kinetic collision rate');
        P.curve(function (x) {
          var t = 5 + x * 7;
          var v = 100 * Math.exp(-Math.pow((t - 37) / 16, 2) - Math.pow((bVal - 7.0) / 2.2, 2));
          return t > 56 ? v * Math.max(0.04, 1 - (t - 56) / 18) : v;
        }, INDIGO, 2.6);
        P.dot((aVal - 5) / 7, act, act >= 65 ? TEAL : ROSE, 7);
        r1 = Math.round(act) + '%'; r2 = st; r3 = lim;
        desc = 'At T = ' + aVal + ' °C and pH = ' + bVal.toFixed(1) + ', relative enzyme activity is ' + Math.round(act) + '%.';
        rows = [['Temperature', aVal + ' °C'], ['pH', bVal.toFixed(1)], ['Activity', Math.round(act) + '%'], ['Active Site', st]];
      } else if (mode === 2) {
        var psi = aVal + bVal;
        var st2 = bVal >= 150 ? 'Turgid Plant Cell' : (bVal > 0 ? 'Flaccid Transition' : 'Incipient Plasmolysis');
        var dir = psi < 0 ? 'Net water uptake from pure water' : 'Dynamic osmotic equilibrium';
        P.segment(2, 50, 2, Math.max(5, 50 + aVal / 20), ROSE, 26);
        P.segment(5, 50, 5, Math.min(100, 50 + bVal / 10), TEAL, 26);
        P.segment(8, 50, 8, Math.max(5, Math.min(100, 50 + psi / 20)), INDIGO, 26);
        P.segment(0, 50, 10, 50, AXIS, 1.5);
        r1 = psi + ' kPa'; r2 = st2; r3 = dir;
        desc = 'Ψ = Ψs (' + aVal + ') + Ψp (+' + bVal + ') = ' + psi + ' kPa.';
        rows = [['Solute Potential Ψs', aVal + ' kPa'], ['Pressure Potential Ψp', '+' + bVal + ' kPa'], ['Total Water Potential Ψ', psi + ' kPa'], ['State', st2]];
      } else if (mode === 3) {
        var flux = (aVal * 18) / Math.max(1, bVal);
        var eff = flux >= 45 ? 'High Alveolar Efficiency' : (flux >= 18 ? 'Moderate Diffusion' : 'Thickened Barrier Limit');
        P.curve(function (x) { return Math.min(105, (aVal * 18) / Math.max(0.8, 0.8 + x)); }, TEAL, 2.6);
        P.dot(Math.min(9.5, bVal - 0.8), Math.min(105, flux), INDIGO, 7);
        r1 = flux.toFixed(1) + ' units'; r2 = eff; r3 = 'Rate ∝ Area / Thickness';
        desc = 'Fick diffusion flux with area factor ' + aVal + ' and barrier ' + bVal + ' μm is ' + flux.toFixed(1) + '.';
        rows = [['Area Factor', String(aVal)], ['Thickness', bVal + ' μm'], ['Relative Flux', flux.toFixed(1)], ['Efficiency', eff]];
      } else if (mode === 4) {
        var co = Math.round(aVal * bVal);
        var cyc = (60 / Math.max(1, aVal)).toFixed(2) + ' s';
        var st4 = co >= 8000 ? 'Exercise Demand' : 'Resting Cardiac Output';
        P.curve(function (x) { return Math.min(105, ((45 + x * 13.5) * bVal) / 160); }, ROSE, 2.5);
        P.dot((aVal - 45) / 13.5, Math.min(105, co / 160), INDIGO, 7);
        r1 = (co / 1000).toFixed(2) + ' dm³/min'; r2 = cyc; r3 = st4;
        desc = 'HR = ' + aVal + ' bpm × SV = ' + bVal + ' cm³ gives CO = ' + co + ' cm³/min.';
        rows = [['Heart Rate', aVal + ' bpm'], ['Stroke Volume', bVal + ' cm³'], ['Cardiac Output', co + ' cm³/min'], ['Cardiac Cycle', cyc]];
      } else if (mode === 5) {
        var rq = aVal / Math.max(1, bVal);
        var sub = rq > 1.05 ? 'Anaerobic Supplement' : (rq >= 0.95 ? 'Carbohydrate (Glucose)' : (rq >= 0.8 ? 'Protein Substrate' : 'Lipid Oxidation'));
        P.segment(2.5, 0, 2.5, Math.min(100, aVal * 3), INDIGO, 28);
        P.segment(5.5, 0, 5.5, Math.min(100, bVal * 3), TEAL, 28);
        P.segment(8.2, 0, 8.2, Math.min(100, rq * 70), AMBER, 28);
        r1 = rq.toFixed(2); r2 = sub; r3 = rq > 1.05 ? 'Mixed Aerobic + Anaerobic' : 'Aerobic Respiration';
        desc = 'RQ = CO₂ (' + aVal + ') / O₂ (' + bVal + ') = ' + rq.toFixed(2) + ' (' + sub + ').';
        rows = [['CO₂ Released', aVal + ' cm³'], ['O₂ Consumed', bVal + ' cm³'], ['Respiratory Quotient', rq.toFixed(2)], ['Inferred Substrate', sub]];
      } else if (mode === 6) {
        var q = aVal, p = 1 - q;
        var p2 = p * p, het = 2 * p * q, q2 = q * q;
        P.segment(2, 0, 2, p2 * 100, INDIGO, 26);
        P.segment(5, 0, 5, het * 100, TEAL, 26);
        P.segment(8, 0, 8, q2 * 100, ROSE, 26);
        P.label(2, p2 * 100 + 5, 'p²=' + Math.round(p2 * 100) + '%', INK, 'center');
        P.label(5, het * 100 + 5, '2pq=' + Math.round(het * 100) + '%', INK, 'center');
        P.label(8, q2 * 100 + 5, 'q²=' + Math.round(q2 * 100) + '%', INK, 'center');
        r1 = (het * 100).toFixed(1) + '%'; r2 = (q2 * 100).toFixed(1) + '%'; r3 = Math.round(het * bVal) + ' of ' + bVal;
        desc = 'With p = ' + p.toFixed(2) + ' and q = ' + q.toFixed(2) + ', heterozygous carriers 2pq = ' + (het * 100).toFixed(1) + '%.';
        rows = [['Dominant Allele p', p.toFixed(2)], ['Recessive Allele q', q.toFixed(2)], ['Carriers 2pq', (het * 100).toFixed(1) + '%'], ['Expected Carriers', String(Math.round(het * bVal))]];
      } else {
        var n2 = 40;
        var est = Math.round((aVal * n2) / Math.max(1, bVal));
        var prec = bVal >= 12 ? 'Stable Recapture Sample' : 'High Variance (Small m₂)';
        P.curve(function (x) { return Math.min(105, ((aVal * n2) / Math.max(4, 4 + x * 3.6)) / 8); }, TEAL, 2.5);
        P.dot(Math.min(9.5, (bVal - 4) / 3.6), Math.min(105, est / 8), INDIGO, 7);
        r1 = String(est); r2 = prec; r3 = 'Closed, random mixing assumed';
        desc = 'Lincoln Index N = (' + aVal + ' × ' + n2 + ') / ' + bVal + ' ≈ ' + est + ' individuals.';
        rows = [['Marked n₁', String(aVal)], ['Second Sample n₂', String(n2)], ['Recaptured m₂', String(bVal)], ['Estimated N', String(est)]];
      }
      _set('asbPlantsAVal', String(aVal)); _set('asbPlantsBVal', String(bVal));
      _set('asbPlantsR1', r1); _set('asbPlantsR2', r2); _set('asbPlantsR3', r3);
      var d = document.getElementById('asbPlantsDataDesc'), rw = document.getElementById('asbPlantsDataRows');
      if (d) d.textContent = desc;
      if (rw) renderDataRows(rw, rows);
    }
    function upd() { aVal = parseFloat((aEl && aEl.value) || '1'); bVal = parseFloat((bEl && bEl.value) || '1'); if (chApi) chApi.check(); redrawAll(); }
    register(canvas, draw);
    bind(aEl, upd); bind(bEl, upd);
  })();

  /* 7. asb-mammals: Circulation & Gas Exchange */
  (function () {
    var canvas = document.getElementById('asbMammalsCanvas'); if (!canvas) return;
    var aEl = document.getElementById('asbMammalsA'), bEl = document.getElementById('asbMammalsB');
    var aVal = parseFloat((aEl && aEl.value) || '1'), bVal = parseFloat((bEl && bEl.value) || '1');
    wireDataToggle(document.getElementById('asbMammalsDataBtn'), document.getElementById('asbMammalsDataPanel'));
    var chApi = attachChallenge ? attachChallenge(canvas, {
      prompt: { en: 'Adjust the biological parameters until the primary readout enters the optimal Cambridge target band.', ar: 'اضبط المتغيرات الحيوية حتى تدخل القراءة الرئيسة في النطاق الأمثل لمنهج كامبريدج.' },
      check: function () { return Math.abs(aVal - parseFloat(aEl.getAttribute('value') || '0')) > 0; }
    }) : null;
    function draw(ctx, w, ht) {
      var mode = 6;
      var r1 = '', r2 = '', r3 = '', desc = '', rows = [];
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 10, ymin: 0, ymax: 110 }, { l: 44, r: 18, t: 20, b: 28 });
      P.clear(); P.grid();
      if (mode === 0) {
        var actualUm = (aVal * 1000) / Math.max(1, bVal);
        var cls = actualUm < 1 ? 'TEM Required (< 0.2 μm limit)' : 'Optical Microscope Visible';
        P.segment(2, 0, 2, Math.min(100, aVal), INDIGO, 26);
        P.segment(5, 0, 5, Math.min(100, bVal / 10), TEAL, 26);
        P.segment(8, 0, 8, Math.min(100, actualUm / 2), AMBER, 26);
        P.label(2, Math.min(104, aVal + 5), 'I=' + aVal + 'mm', INK, 'center');
        P.label(5, Math.min(104, bVal / 10 + 5), 'M=x' + bVal, INK, 'center');
        P.label(8, Math.min(104, actualUm / 2 + 5), 'A=' + actualUm.toFixed(1) + 'μm', INK, 'center');
        r1 = actualUm.toFixed(1) + ' μm'; r2 = cls; r3 = 'A = I / M';
        desc = 'Image I = ' + aVal + ' mm at x' + bVal + ' yields actual specimen size A = ' + actualUm.toFixed(1) + ' μm.';
        rows = [['Image Length I', aVal + ' mm'], ['Magnification M', '×' + bVal], ['Actual Size A', actualUm.toFixed(1) + ' μm'], ['Microscope', cls]];
      } else if (mode === 1) {
        var act = 100 * Math.exp(-Math.pow((aVal - 37) / 16, 2) - Math.pow((bVal - 7.0) / 2.2, 2));
        if (aVal > 56) act *= Math.max(0.04, 1 - (aVal - 56) / 18);
        var st = act >= 65 ? 'Optimal Induced Fit' : (act >= 25 ? 'Sub-optimal Binding' : 'Denatured Active Site');
        var lim = aVal > 52 ? 'Thermal H-bond rupture' : (Math.abs(bVal - 7.0) > 2 ? 'R-group ionic disruption' : 'Kinetic collision rate');
        P.curve(function (x) {
          var t = 5 + x * 7;
          var v = 100 * Math.exp(-Math.pow((t - 37) / 16, 2) - Math.pow((bVal - 7.0) / 2.2, 2));
          return t > 56 ? v * Math.max(0.04, 1 - (t - 56) / 18) : v;
        }, INDIGO, 2.6);
        P.dot((aVal - 5) / 7, act, act >= 65 ? TEAL : ROSE, 7);
        r1 = Math.round(act) + '%'; r2 = st; r3 = lim;
        desc = 'At T = ' + aVal + ' °C and pH = ' + bVal.toFixed(1) + ', relative enzyme activity is ' + Math.round(act) + '%.';
        rows = [['Temperature', aVal + ' °C'], ['pH', bVal.toFixed(1)], ['Activity', Math.round(act) + '%'], ['Active Site', st]];
      } else if (mode === 2) {
        var psi = aVal + bVal;
        var st2 = bVal >= 150 ? 'Turgid Plant Cell' : (bVal > 0 ? 'Flaccid Transition' : 'Incipient Plasmolysis');
        var dir = psi < 0 ? 'Net water uptake from pure water' : 'Dynamic osmotic equilibrium';
        P.segment(2, 50, 2, Math.max(5, 50 + aVal / 20), ROSE, 26);
        P.segment(5, 50, 5, Math.min(100, 50 + bVal / 10), TEAL, 26);
        P.segment(8, 50, 8, Math.max(5, Math.min(100, 50 + psi / 20)), INDIGO, 26);
        P.segment(0, 50, 10, 50, AXIS, 1.5);
        r1 = psi + ' kPa'; r2 = st2; r3 = dir;
        desc = 'Ψ = Ψs (' + aVal + ') + Ψp (+' + bVal + ') = ' + psi + ' kPa.';
        rows = [['Solute Potential Ψs', aVal + ' kPa'], ['Pressure Potential Ψp', '+' + bVal + ' kPa'], ['Total Water Potential Ψ', psi + ' kPa'], ['State', st2]];
      } else if (mode === 3) {
        var flux = (aVal * 18) / Math.max(1, bVal);
        var eff = flux >= 45 ? 'High Alveolar Efficiency' : (flux >= 18 ? 'Moderate Diffusion' : 'Thickened Barrier Limit');
        P.curve(function (x) { return Math.min(105, (aVal * 18) / Math.max(0.8, 0.8 + x)); }, TEAL, 2.6);
        P.dot(Math.min(9.5, bVal - 0.8), Math.min(105, flux), INDIGO, 7);
        r1 = flux.toFixed(1) + ' units'; r2 = eff; r3 = 'Rate ∝ Area / Thickness';
        desc = 'Fick diffusion flux with area factor ' + aVal + ' and barrier ' + bVal + ' μm is ' + flux.toFixed(1) + '.';
        rows = [['Area Factor', String(aVal)], ['Thickness', bVal + ' μm'], ['Relative Flux', flux.toFixed(1)], ['Efficiency', eff]];
      } else if (mode === 4) {
        var co = Math.round(aVal * bVal);
        var cyc = (60 / Math.max(1, aVal)).toFixed(2) + ' s';
        var st4 = co >= 8000 ? 'Exercise Demand' : 'Resting Cardiac Output';
        P.curve(function (x) { return Math.min(105, ((45 + x * 13.5) * bVal) / 160); }, ROSE, 2.5);
        P.dot((aVal - 45) / 13.5, Math.min(105, co / 160), INDIGO, 7);
        r1 = (co / 1000).toFixed(2) + ' dm³/min'; r2 = cyc; r3 = st4;
        desc = 'HR = ' + aVal + ' bpm × SV = ' + bVal + ' cm³ gives CO = ' + co + ' cm³/min.';
        rows = [['Heart Rate', aVal + ' bpm'], ['Stroke Volume', bVal + ' cm³'], ['Cardiac Output', co + ' cm³/min'], ['Cardiac Cycle', cyc]];
      } else if (mode === 5) {
        var rq = aVal / Math.max(1, bVal);
        var sub = rq > 1.05 ? 'Anaerobic Supplement' : (rq >= 0.95 ? 'Carbohydrate (Glucose)' : (rq >= 0.8 ? 'Protein Substrate' : 'Lipid Oxidation'));
        P.segment(2.5, 0, 2.5, Math.min(100, aVal * 3), INDIGO, 28);
        P.segment(5.5, 0, 5.5, Math.min(100, bVal * 3), TEAL, 28);
        P.segment(8.2, 0, 8.2, Math.min(100, rq * 70), AMBER, 28);
        r1 = rq.toFixed(2); r2 = sub; r3 = rq > 1.05 ? 'Mixed Aerobic + Anaerobic' : 'Aerobic Respiration';
        desc = 'RQ = CO₂ (' + aVal + ') / O₂ (' + bVal + ') = ' + rq.toFixed(2) + ' (' + sub + ').';
        rows = [['CO₂ Released', aVal + ' cm³'], ['O₂ Consumed', bVal + ' cm³'], ['Respiratory Quotient', rq.toFixed(2)], ['Inferred Substrate', sub]];
      } else if (mode === 6) {
        var q = aVal, p = 1 - q;
        var p2 = p * p, het = 2 * p * q, q2 = q * q;
        P.segment(2, 0, 2, p2 * 100, INDIGO, 26);
        P.segment(5, 0, 5, het * 100, TEAL, 26);
        P.segment(8, 0, 8, q2 * 100, ROSE, 26);
        P.label(2, p2 * 100 + 5, 'p²=' + Math.round(p2 * 100) + '%', INK, 'center');
        P.label(5, het * 100 + 5, '2pq=' + Math.round(het * 100) + '%', INK, 'center');
        P.label(8, q2 * 100 + 5, 'q²=' + Math.round(q2 * 100) + '%', INK, 'center');
        r1 = (het * 100).toFixed(1) + '%'; r2 = (q2 * 100).toFixed(1) + '%'; r3 = Math.round(het * bVal) + ' of ' + bVal;
        desc = 'With p = ' + p.toFixed(2) + ' and q = ' + q.toFixed(2) + ', heterozygous carriers 2pq = ' + (het * 100).toFixed(1) + '%.';
        rows = [['Dominant Allele p', p.toFixed(2)], ['Recessive Allele q', q.toFixed(2)], ['Carriers 2pq', (het * 100).toFixed(1) + '%'], ['Expected Carriers', String(Math.round(het * bVal))]];
      } else {
        var n2 = 40;
        var est = Math.round((aVal * n2) / Math.max(1, bVal));
        var prec = bVal >= 12 ? 'Stable Recapture Sample' : 'High Variance (Small m₂)';
        P.curve(function (x) { return Math.min(105, ((aVal * n2) / Math.max(4, 4 + x * 3.6)) / 8); }, TEAL, 2.5);
        P.dot(Math.min(9.5, (bVal - 4) / 3.6), Math.min(105, est / 8), INDIGO, 7);
        r1 = String(est); r2 = prec; r3 = 'Closed, random mixing assumed';
        desc = 'Lincoln Index N = (' + aVal + ' × ' + n2 + ') / ' + bVal + ' ≈ ' + est + ' individuals.';
        rows = [['Marked n₁', String(aVal)], ['Second Sample n₂', String(n2)], ['Recaptured m₂', String(bVal)], ['Estimated N', String(est)]];
      }
      _set('asbMammalsAVal', String(aVal)); _set('asbMammalsBVal', String(bVal));
      _set('asbMammalsR1', r1); _set('asbMammalsR2', r2); _set('asbMammalsR3', r3);
      var d = document.getElementById('asbMammalsDataDesc'), rw = document.getElementById('asbMammalsDataRows');
      if (d) d.textContent = desc;
      if (rw) renderDataRows(rw, rows);
    }
    function upd() { aVal = parseFloat((aEl && aEl.value) || '1'); bVal = parseFloat((bEl && bEl.value) || '1'); if (chApi) chApi.check(); redrawAll(); }
    register(canvas, draw);
    bind(aEl, upd); bind(bEl, upd);
  })();

  /* 8. asb-immunity: Disease & Immunity */
  (function () {
    var canvas = document.getElementById('asbImmunityCanvas'); if (!canvas) return;
    var aEl = document.getElementById('asbImmunityA'), bEl = document.getElementById('asbImmunityB');
    var aVal = parseFloat((aEl && aEl.value) || '1'), bVal = parseFloat((bEl && bEl.value) || '1');
    wireDataToggle(document.getElementById('asbImmunityDataBtn'), document.getElementById('asbImmunityDataPanel'));
    var chApi = attachChallenge ? attachChallenge(canvas, {
      prompt: { en: 'Adjust the biological parameters until the primary readout enters the optimal Cambridge target band.', ar: 'اضبط المتغيرات الحيوية حتى تدخل القراءة الرئيسة في النطاق الأمثل لمنهج كامبريدج.' },
      check: function () { return Math.abs(aVal - parseFloat(aEl.getAttribute('value') || '0')) > 0; }
    }) : null;
    function draw(ctx, w, ht) {
      var mode = 7;
      var r1 = '', r2 = '', r3 = '', desc = '', rows = [];
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 10, ymin: 0, ymax: 110 }, { l: 44, r: 18, t: 20, b: 28 });
      P.clear(); P.grid();
      if (mode === 0) {
        var actualUm = (aVal * 1000) / Math.max(1, bVal);
        var cls = actualUm < 1 ? 'TEM Required (< 0.2 μm limit)' : 'Optical Microscope Visible';
        P.segment(2, 0, 2, Math.min(100, aVal), INDIGO, 26);
        P.segment(5, 0, 5, Math.min(100, bVal / 10), TEAL, 26);
        P.segment(8, 0, 8, Math.min(100, actualUm / 2), AMBER, 26);
        P.label(2, Math.min(104, aVal + 5), 'I=' + aVal + 'mm', INK, 'center');
        P.label(5, Math.min(104, bVal / 10 + 5), 'M=x' + bVal, INK, 'center');
        P.label(8, Math.min(104, actualUm / 2 + 5), 'A=' + actualUm.toFixed(1) + 'μm', INK, 'center');
        r1 = actualUm.toFixed(1) + ' μm'; r2 = cls; r3 = 'A = I / M';
        desc = 'Image I = ' + aVal + ' mm at x' + bVal + ' yields actual specimen size A = ' + actualUm.toFixed(1) + ' μm.';
        rows = [['Image Length I', aVal + ' mm'], ['Magnification M', '×' + bVal], ['Actual Size A', actualUm.toFixed(1) + ' μm'], ['Microscope', cls]];
      } else if (mode === 1) {
        var act = 100 * Math.exp(-Math.pow((aVal - 37) / 16, 2) - Math.pow((bVal - 7.0) / 2.2, 2));
        if (aVal > 56) act *= Math.max(0.04, 1 - (aVal - 56) / 18);
        var st = act >= 65 ? 'Optimal Induced Fit' : (act >= 25 ? 'Sub-optimal Binding' : 'Denatured Active Site');
        var lim = aVal > 52 ? 'Thermal H-bond rupture' : (Math.abs(bVal - 7.0) > 2 ? 'R-group ionic disruption' : 'Kinetic collision rate');
        P.curve(function (x) {
          var t = 5 + x * 7;
          var v = 100 * Math.exp(-Math.pow((t - 37) / 16, 2) - Math.pow((bVal - 7.0) / 2.2, 2));
          return t > 56 ? v * Math.max(0.04, 1 - (t - 56) / 18) : v;
        }, INDIGO, 2.6);
        P.dot((aVal - 5) / 7, act, act >= 65 ? TEAL : ROSE, 7);
        r1 = Math.round(act) + '%'; r2 = st; r3 = lim;
        desc = 'At T = ' + aVal + ' °C and pH = ' + bVal.toFixed(1) + ', relative enzyme activity is ' + Math.round(act) + '%.';
        rows = [['Temperature', aVal + ' °C'], ['pH', bVal.toFixed(1)], ['Activity', Math.round(act) + '%'], ['Active Site', st]];
      } else if (mode === 2) {
        var psi = aVal + bVal;
        var st2 = bVal >= 150 ? 'Turgid Plant Cell' : (bVal > 0 ? 'Flaccid Transition' : 'Incipient Plasmolysis');
        var dir = psi < 0 ? 'Net water uptake from pure water' : 'Dynamic osmotic equilibrium';
        P.segment(2, 50, 2, Math.max(5, 50 + aVal / 20), ROSE, 26);
        P.segment(5, 50, 5, Math.min(100, 50 + bVal / 10), TEAL, 26);
        P.segment(8, 50, 8, Math.max(5, Math.min(100, 50 + psi / 20)), INDIGO, 26);
        P.segment(0, 50, 10, 50, AXIS, 1.5);
        r1 = psi + ' kPa'; r2 = st2; r3 = dir;
        desc = 'Ψ = Ψs (' + aVal + ') + Ψp (+' + bVal + ') = ' + psi + ' kPa.';
        rows = [['Solute Potential Ψs', aVal + ' kPa'], ['Pressure Potential Ψp', '+' + bVal + ' kPa'], ['Total Water Potential Ψ', psi + ' kPa'], ['State', st2]];
      } else if (mode === 3) {
        var flux = (aVal * 18) / Math.max(1, bVal);
        var eff = flux >= 45 ? 'High Alveolar Efficiency' : (flux >= 18 ? 'Moderate Diffusion' : 'Thickened Barrier Limit');
        P.curve(function (x) { return Math.min(105, (aVal * 18) / Math.max(0.8, 0.8 + x)); }, TEAL, 2.6);
        P.dot(Math.min(9.5, bVal - 0.8), Math.min(105, flux), INDIGO, 7);
        r1 = flux.toFixed(1) + ' units'; r2 = eff; r3 = 'Rate ∝ Area / Thickness';
        desc = 'Fick diffusion flux with area factor ' + aVal + ' and barrier ' + bVal + ' μm is ' + flux.toFixed(1) + '.';
        rows = [['Area Factor', String(aVal)], ['Thickness', bVal + ' μm'], ['Relative Flux', flux.toFixed(1)], ['Efficiency', eff]];
      } else if (mode === 4) {
        var co = Math.round(aVal * bVal);
        var cyc = (60 / Math.max(1, aVal)).toFixed(2) + ' s';
        var st4 = co >= 8000 ? 'Exercise Demand' : 'Resting Cardiac Output';
        P.curve(function (x) { return Math.min(105, ((45 + x * 13.5) * bVal) / 160); }, ROSE, 2.5);
        P.dot((aVal - 45) / 13.5, Math.min(105, co / 160), INDIGO, 7);
        r1 = (co / 1000).toFixed(2) + ' dm³/min'; r2 = cyc; r3 = st4;
        desc = 'HR = ' + aVal + ' bpm × SV = ' + bVal + ' cm³ gives CO = ' + co + ' cm³/min.';
        rows = [['Heart Rate', aVal + ' bpm'], ['Stroke Volume', bVal + ' cm³'], ['Cardiac Output', co + ' cm³/min'], ['Cardiac Cycle', cyc]];
      } else if (mode === 5) {
        var rq = aVal / Math.max(1, bVal);
        var sub = rq > 1.05 ? 'Anaerobic Supplement' : (rq >= 0.95 ? 'Carbohydrate (Glucose)' : (rq >= 0.8 ? 'Protein Substrate' : 'Lipid Oxidation'));
        P.segment(2.5, 0, 2.5, Math.min(100, aVal * 3), INDIGO, 28);
        P.segment(5.5, 0, 5.5, Math.min(100, bVal * 3), TEAL, 28);
        P.segment(8.2, 0, 8.2, Math.min(100, rq * 70), AMBER, 28);
        r1 = rq.toFixed(2); r2 = sub; r3 = rq > 1.05 ? 'Mixed Aerobic + Anaerobic' : 'Aerobic Respiration';
        desc = 'RQ = CO₂ (' + aVal + ') / O₂ (' + bVal + ') = ' + rq.toFixed(2) + ' (' + sub + ').';
        rows = [['CO₂ Released', aVal + ' cm³'], ['O₂ Consumed', bVal + ' cm³'], ['Respiratory Quotient', rq.toFixed(2)], ['Inferred Substrate', sub]];
      } else if (mode === 6) {
        var q = aVal, p = 1 - q;
        var p2 = p * p, het = 2 * p * q, q2 = q * q;
        P.segment(2, 0, 2, p2 * 100, INDIGO, 26);
        P.segment(5, 0, 5, het * 100, TEAL, 26);
        P.segment(8, 0, 8, q2 * 100, ROSE, 26);
        P.label(2, p2 * 100 + 5, 'p²=' + Math.round(p2 * 100) + '%', INK, 'center');
        P.label(5, het * 100 + 5, '2pq=' + Math.round(het * 100) + '%', INK, 'center');
        P.label(8, q2 * 100 + 5, 'q²=' + Math.round(q2 * 100) + '%', INK, 'center');
        r1 = (het * 100).toFixed(1) + '%'; r2 = (q2 * 100).toFixed(1) + '%'; r3 = Math.round(het * bVal) + ' of ' + bVal;
        desc = 'With p = ' + p.toFixed(2) + ' and q = ' + q.toFixed(2) + ', heterozygous carriers 2pq = ' + (het * 100).toFixed(1) + '%.';
        rows = [['Dominant Allele p', p.toFixed(2)], ['Recessive Allele q', q.toFixed(2)], ['Carriers 2pq', (het * 100).toFixed(1) + '%'], ['Expected Carriers', String(Math.round(het * bVal))]];
      } else {
        var n2 = 40;
        var est = Math.round((aVal * n2) / Math.max(1, bVal));
        var prec = bVal >= 12 ? 'Stable Recapture Sample' : 'High Variance (Small m₂)';
        P.curve(function (x) { return Math.min(105, ((aVal * n2) / Math.max(4, 4 + x * 3.6)) / 8); }, TEAL, 2.5);
        P.dot(Math.min(9.5, (bVal - 4) / 3.6), Math.min(105, est / 8), INDIGO, 7);
        r1 = String(est); r2 = prec; r3 = 'Closed, random mixing assumed';
        desc = 'Lincoln Index N = (' + aVal + ' × ' + n2 + ') / ' + bVal + ' ≈ ' + est + ' individuals.';
        rows = [['Marked n₁', String(aVal)], ['Second Sample n₂', String(n2)], ['Recaptured m₂', String(bVal)], ['Estimated N', String(est)]];
      }
      _set('asbImmunityAVal', String(aVal)); _set('asbImmunityBVal', String(bVal));
      _set('asbImmunityR1', r1); _set('asbImmunityR2', r2); _set('asbImmunityR3', r3);
      var d = document.getElementById('asbImmunityDataDesc'), rw = document.getElementById('asbImmunityDataRows');
      if (d) d.textContent = desc;
      if (rw) renderDataRows(rw, rows);
    }
    function upd() { aVal = parseFloat((aEl && aEl.value) || '1'); bVal = parseFloat((bEl && bEl.value) || '1'); if (chApi) chApi.check(); redrawAll(); }
    register(canvas, draw);
    bind(aEl, upd); bind(bEl, upd);
  })();
})(window.CSExplorerKit);
