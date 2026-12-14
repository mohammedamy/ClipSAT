/* Interactive explorers for /act2bio/ & /ar/act2bio/ (ACT Subject Test — Biology). */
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

  /* 1. act2bio-biochemistry-cells: Dialysis Bag Osmosis & pH Scale Lab */
  (function () {
    var canvas = document.getElementById('act2bioCellCanvas'); if (!canvas) return;
    var bgEl = document.getElementById('act2bioCellBag'), btEl = document.getElementById('act2bioCellBath'), phEl = document.getElementById('act2bioCellDpH');
    var cBag = parseFloat((bgEl && bgEl.value) || '0.4'), cBath = parseFloat((btEl && btEl.value) || '0.2'), dpH = parseInt((phEl && phEl.value) || '2', 10);
    wireDataToggle(document.getElementById('act2bioCellDataBtn'), document.getElementById('act2bioCellDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Place dialysis bag in a Hypertonic bath (Bath > Bag) to observe negative mass change (-%), with ΔpH = 3 (1,000x [H+]).', ar: 'ضع الكيس في محلول عالي التركيز (Bath > Bag) لملاحظة فقدان الوزن، مع فرق pH = 3 (1,000 ضعف أيونات H+).' },
        check: function () { return cBath > cBag + 0.05 && dpH === 3; }
      });
    }
    function draw(ctx, w, ht) {
      var delta = Math.round((cBag - cBath) * 70), hRatio = Math.pow(10, dpH);
      var flux = delta > 0 ? T('Bath → Into Bag', 'من الحوض إلى الكيس') : (delta < 0 ? T('Bag → Out to Bath', 'من الكيس إلى الحوض') : T('Isotonic Equilibrium', 'اتزان أسموزي'));
      var tag = delta > 0 ? 'Gain (Hypotonic Bath)' : (delta < 0 ? 'Loss (Hypertonic Bath)' : 'No Change');
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 1.05, ymin: -60, ymax: 60 }, { l: 42, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.curve(function (b) { return (cBag - b) * 70; }, INDIGO, 2.5);
      P.hline(0, MUTED, [4, 4]);
      P.dot(cBath, delta, delta >= 0 ? TEAL : ROSE, 7);
      P.label(Math.max(0.18, Math.min(0.82, cBath)), delta + 7, (delta >= 0 ? '+' : '') + delta + '%', INK, 'center');
      _set('act2bioCellDelta', (delta >= 0 ? '+' : '') + delta + '% ' + tag);
      _set('act2bioCellFlux', flux);
      _set('act2bioCellHplus', hRatio.toLocaleString('en-US') + '× Higher [H⁺]');
      var d = document.getElementById('act2bioCellDataDesc'), rw = document.getElementById('act2bioCellDataRows');
      if (d) d.textContent = 'Bag ' + cBag.toFixed(1) + 'M in ' + cBath.toFixed(1) + 'M bath -> ' + (delta >= 0 ? '+' : '') + delta + '% mass; ΔpH=' + dpH + ' is ' + hRatio + 'x [H+].';
      if (rw) renderDataRows(rw, [['Bag / Bath Sucrose', cBag.toFixed(1) + ' M / ' + cBath.toFixed(1) + ' M'], ['Bag Mass Delta', (delta >= 0 ? '+' : '') + delta + '% ' + tag], ['Water Direction', flux], ['Acidity Factor (10^ΔpH)', hRatio.toLocaleString('en-US') + '× [H⁺]']]);
    }
    function upd() { cBag = parseFloat(bgEl ? bgEl.value : '0.4'); cBath = parseFloat(btEl ? btEl.value : '0.2'); dpH = parseInt(phEl ? phEl.value : '2', 10); redrawAll(); }
    register(canvas, draw);
    if (bgEl) bgEl.addEventListener('input', upd);
    if (btEl) btEl.addEventListener('input', upd);
    if (phEl) phEl.addEventListener('input', upd);
  })();

  /* 2. act2bio-cellular-respiration-photo: Michaelis-Menten Enzyme Kinetics Curve */
  (function () {
    var canvas = document.getElementById('act2bioRespCanvas'); if (!canvas) return;
    var sEl = document.getElementById('act2bioRespS'), kEl = document.getElementById('act2bioRespKm'), vEl = document.getElementById('act2bioRespVmax');
    var S = parseFloat((sEl && sEl.value) || '4'), Km = parseFloat((kEl && kEl.value) || '4'), Vmax = parseFloat((vEl && vEl.value) || '80');
    wireDataToggle(document.getElementById('act2bioRespDataBtn'), document.getElementById('act2bioRespDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Match [S] = Km (e.g. [S]=6, Km=6) to verify Velocity reaches exactly 50% of Vmax.', ar: 'اضبط [S] = Km للتحقق من وصول سرعة التفاعل إلى 50% بالضبط من Vmax.' },
        check: function () { return Math.abs(S - Km) < 0.25; }
      });
    }
    function draw(ctx, w, ht) {
      var vel = (Vmax * S) / (Km + S), sat = Math.round((S / (Km + S)) * 100);
      var aff = Km <= 3 ? T('High Affinity (Small Km)', 'ألفة عالية (Km صغير)') : (Math.abs(S - Km) < 0.25 ? T('Half-Max at [S] = Km', 'نصف القصوى عند [S]=Km') : T('Sub-Saturating / High Km', 'تحت التشبع / Km مرتفع'));
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 22, ymin: 0, ymax: 130 }, { l: 42, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.curve(function (x) { return (Vmax * x) / (Km + x); }, INDIGO, 2.5);
      P.hline(Vmax, MUTED, [4, 4]);
      P.dot(Km, Vmax / 2, AMBER2, 6);
      P.dot(S, vel, TEAL, 7);
      P.label(Math.min(18, S + 0.5), vel + 7, vel.toFixed(1) + ' (' + sat + '%)', INK, 'left');
      _set('act2bioRespVel', vel.toFixed(1) + ' μmol/min (' + sat + '%)');
      _set('act2bioRespSat', sat + '% Occupied');
      _set('act2bioRespAff', aff);
      var d = document.getElementById('act2bioRespDataDesc'), rw = document.getElementById('act2bioRespDataRows');
      if (d) d.textContent = 'Michaelis-Menten at [S]=' + S + ', Km=' + Km + ', Vmax=' + Vmax + ' gives V=' + vel.toFixed(1) + ' (' + sat + '% saturation).';
      if (rw) renderDataRows(rw, [['Substrate / Km', S + ' / ' + Km + ' mM'], ['Velocity V', vel.toFixed(1) + ' μmol/min'], ['Active Site Saturation', sat + '%'], ['Kinetic Affinity', aff]]);
    }
    function upd() { S = parseFloat(sEl ? sEl.value : '4'); Km = parseFloat(kEl ? kEl.value : '4'); Vmax = parseFloat(vEl ? vEl.value : '80'); redrawAll(); }
    register(canvas, draw);
    if (sEl) sEl.addEventListener('input', upd);
    if (kEl) kEl.addEventListener('input', upd);
    if (vEl) vEl.addEventListener('input', upd);
  })();

  /* 3. act2bio-mendelian-inheritance: Chi-Square 3:1 Goodness-of-Fit & Polygenic Bell */
  (function () {
    var canvas = document.getElementById('act2bioMendCanvas'); if (!canvas) return;
    var oEl = document.getElementById('act2bioMendObs'), lEl = document.getElementById('act2bioMendLoci');
    var obs = parseInt((oEl && oEl.value) || '79', 10), loci = parseInt((lEl && lEl.value) || '3', 10);
    wireDataToggle(document.getElementById('act2bioMendDataBtn'), document.getElementById('act2bioMendDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Push dominant count Obs >= 85 (out of 100) so χ^2 > 3.84 rejects the 3:1 monohybrid hypothesis.', ar: 'ارفع العدد الملاحظ للصفات السائدة إلى 85 فأكثر ليرتفع مربع كاي فوق 3.84 ويرفض فرضية 3:1.' },
        check: function () { return obs >= 85; }
      });
    }
    function draw(ctx, w, ht) {
      var chi2 = Math.pow(obs - 75, 2) / 75 + Math.pow((100 - obs) - 25, 2) / 25;
      var pass = chi2 <= 3.84;
      var cls = 2 * loci + 1, extDen = Math.pow(4, loci), extPct = ((1 / extDen) * 100).toFixed(2);
      var P = new Plot(ctx, w, ht, { xmin: 50, xmax: 96, ymin: 0, ymax: 18 }, { l: 40, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.curve(function (o) { return Math.pow(o - 75, 2) / 75 + Math.pow((100 - o) - 25, 2) / 25; }, INDIGO, 2.5);
      P.hline(3.84, ROSE, [4, 4]);
      P.dot(obs, chi2, pass ? TEAL : ROSE, 7);
      P.label(Math.max(58, Math.min(88, obs)), Math.min(16, chi2 + 1.2), 'χ²=' + chi2.toFixed(2), INK, 'center');
      _set('act2bioMendChi', chi2.toFixed(2) + (pass ? ' (Accept 3:1 Null)' : ' (Reject 3:1 Null)'));
      _set('act2bioMendClasses', cls + ' Gradations (2k+1)');
      _set('act2bioMendExt', '1/' + extDen + ' (' + extPct + '%)');
      var d = document.getElementById('act2bioMendDataDesc'), rw = document.getElementById('act2bioMendDataRows');
      if (d) d.textContent = 'Obs ' + obs + ':' + (100 - obs) + ' vs 75:25 yields χ^2=' + chi2.toFixed(2) + '; ' + loci + ' polygenic loci give ' + cls + ' phenotype classes.';
      if (rw) renderDataRows(rw, [['Observed vs 75:25', obs + ':' + (100 - obs)], ['Chi-Square χ² (df=1)', chi2.toFixed(2) + (pass ? ' (Accept)' : ' (Reject)')], ['Polygenic Loci (' + loci + ')', cls + ' Phenotypes'], ['Extreme Class (1/4^n)', '1/' + extDen + ' (' + extPct + '%)']]);
    }
    function upd() { obs = parseInt(oEl ? oEl.value : '79', 10); loci = parseInt(lEl ? lEl.value : '3', 10); redrawAll(); }
    register(canvas, draw);
    if (oEl) oEl.addEventListener('input', upd);
    if (lEl) lEl.addEventListener('input', upd);
  })();

  /* 4. act2bio-gene-expression-dna: Agarose Gel Electrophoresis & Alternative Splicing */
  (function () {
    var canvas = document.getElementById('act2bioExpCanvas'); if (!canvas) return;
    var kEl = document.getElementById('act2bioExpKb'), eEl = document.getElementById('act2bioExpExon');
    var kb = parseFloat((kEl && kEl.value) || '2'), exons = parseInt((eEl && eEl.value) || '4', 10);
    wireDataToggle(document.getElementById('act2bioExpDataBtn'), document.getElementById('act2bioExpDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Drop DNA length to 0.5 kb and expand optional exons to 6 to get maximal migration (~36.1 mm) and 64 isoforms.', ar: 'قلّل الطول إلى 0.5 kb وارفع الإكسونات إلى 6 لأسرع هجرة وأكبر تنوع بروتيني (64 نظير).' },
        check: function () { return kb <= 0.6 && exons === 6; }
      });
    }
    function draw(ctx, w, ht) {
      var dist = 30.1 - 20 * Math.log10(kb), iso = Math.pow(2, exons);
      var P = new Plot(ctx, w, ht, { xmin: 0.3, xmax: 10.5, ymin: 5, ymax: 40 }, { l: 42, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.curve(function (k) { return 30.1 - 20 * Math.log10(k); }, INDIGO, 2.5);
      P.dot(kb, dist, TEAL, 7);
      P.label(Math.max(1.5, Math.min(8.5, kb)), Math.min(37, dist + 2.2), dist.toFixed(1) + ' mm', INK, 'center');
      _set('act2bioExpDist', dist.toFixed(1) + ' mm toward (+)');
      _set('act2bioExpIso', iso + ' Distinct Polypeptides');
      _set('act2bioExpDir', 'Anode (+) · Phosphate (-)');
      var d = document.getElementById('act2bioExpDataDesc'), rw = document.getElementById('act2bioExpDataRows');
      if (d) d.textContent = kb + ' kb DNA migrates ' + dist.toFixed(1) + ' mm toward (+); ' + exons + ' optional exons generate ' + iso + ' splice isoforms.';
      if (rw) renderDataRows(rw, [['DNA Fragment Size', kb + ' kb'], ['Gel Migration toward (+)', dist.toFixed(1) + ' mm'], ['Optional Exons (2^n)', exons + ' -> ' + iso + ' isoforms'], ['Backbone Charge', 'Negative Phosphate (- PO4)']]);
    }
    function upd() { kb = parseFloat(kEl ? kEl.value : '2'); exons = parseInt(eEl ? eEl.value : '4', 10); redrawAll(); }
    register(canvas, draw);
    if (kEl) kEl.addEventListener('input', upd);
    if (eEl) eEl.addEventListener('input', upd);
  })();

  /* 5. act2bio-natural-selection-taxonomy: Effective Population Size & Bacterial Growth */
  (function () {
    var canvas = document.getElementById('act2bioTaxCanvas'); if (!canvas) return;
    var mEl = document.getElementById('act2bioTaxNm'), fEl = document.getElementById('act2bioTaxNf'), gEl = document.getElementById('act2bioTaxGen');
    var nm = parseInt((mEl && mEl.value) || '20', 10), nf = parseInt((fEl && fEl.value) || '80', 10), gen = parseInt((gEl && gEl.value) || '5', 10);
    wireDataToggle(document.getElementById('act2bioTaxDataBtn'), document.getElementById('act2bioTaxDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Balance sex ratio Nm = Nf = 50 (N=100) to maximize effective population size Ne = 100 (zero skew drift).', ar: 'وازن نسبة الجنسين Nm = Nf = 50 لتعظيم الحجم الفعّال Ne = 100 وتقليل الانجراف الوراثي.' },
        check: function () { return nm === nf && nm >= 20; }
      });
    }
    function draw(ctx, w, ht) {
      var nTot = nm + nf, ne = (4 * nm * nf) / Math.max(1, nTot), bact = Math.pow(2, gen);
      var drift = ne / nTot >= 0.9 ? T('Balanced (Low Drift)', 'متوازن (انجراف منخفض)') : (ne / nTot >= 0.55 ? T('Moderate Skew Loss', 'انجراف متوسط') : T('Severe Bottleneck Loss', 'اختناق وراثي حاد'));
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 3.5, ymin: 0, ymax: Math.max(110, nTot + 25) }, { l: 42, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.segment(1.1, 0, 1.1, nTot, INDIGO, 24);
      P.segment(2.4, 0, 2.4, ne, TEAL, 24);
      P.label(1.1, nTot + 5, 'Total N=' + nTot, INK, 'center');
      P.label(2.4, ne + 5, 'Effective Ne=' + Math.round(ne), INK, 'center');
      _set('act2bioTaxNe', Math.round(ne) + ' (vs N = ' + nTot + ')');
      _set('act2bioTaxDrift', drift);
      _set('act2bioTaxBact', bact + ' Cells / Founder');
      var d = document.getElementById('act2bioTaxDataDesc'), rw = document.getElementById('act2bioTaxDataRows');
      if (d) d.textContent = 'Nm=' + nm + ', Nf=' + nf + ' (N=' + nTot + ') reduces Ne to ' + Math.round(ne) + ' (' + drift + '); ' + gen + ' fissions yield ' + bact + ' cells.';
      if (rw) renderDataRows(rw, [['Census N (Nm+Nf)', String(nTot)], ['Effective Size Ne', Math.round(ne) + ' (' + Math.round((ne / nTot) * 100) + '%)'], ['Drift Status', drift], ['Binary Fission (2^g)', bact + ' cells']]);
    }
    function upd() { nm = parseInt(mEl ? mEl.value : '20', 10); nf = parseInt(fEl ? fEl.value : '80', 10); gen = parseInt(gEl ? gEl.value : '5', 10); redrawAll(); }
    register(canvas, draw);
    if (mEl) mEl.addEventListener('input', upd);
    if (fEl) fEl.addEventListener('input', upd);
    if (gEl) gEl.addEventListener('input', upd);
  })();

  /* 6. act2bio-organ-systems-homeostasis: Mean Arterial Pressure (MAP) & Spirometry VC */
  (function () {
    var canvas = document.getElementById('act2bioHomCanvas'); if (!canvas) return;
    var sEl = document.getElementById('act2bioHomSbp'), dEl = document.getElementById('act2bioHomDbp'), iEl = document.getElementById('act2bioHomIrv');
    var sbp = parseFloat((sEl && sEl.value) || '120'), dbp = parseFloat((dEl && dEl.value) || '78'), irv = parseFloat((iEl && iEl.value) || '3');
    wireDataToggle(document.getElementById('act2bioHomDataBtn'), document.getElementById('act2bioHomDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Diagnose hypertension (MAP >= 105 mmHg) by raising SBP/DBP while checking Vital Capacity = TV + IRV + ERV.', ar: 'اضبط ارتفاع ضغط الدم (MAP >= 105 mmHg) وتحقق من السعة الحيوية للرئة.' },
        check: function () { return (sbp + 2 * dbp) / 3 >= 105; }
      });
    }
    function draw(ctx, w, ht) {
      var map = (sbp + 2 * dbp) / 3, pulse = sbp - dbp, vc = irv + 0.5 + 1.1;
      var status = map >= 105 ? T('Hypertensive Range', 'ضغط دم مرتفع') : (map < 70 ? T('Hypotensive Range', 'ضغط منخفض') : T('Normal', 'طبيعي'));
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: 190 }, { l: 42, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.segment(1.0, 0, 1.0, sbp, ROSE, 22);
      P.segment(2.0, 0, 2.0, map, TEAL, 22);
      P.segment(3.0, 0, 3.0, dbp, INDIGO, 22);
      P.label(1.0, sbp + 5, 'SBP ' + sbp, INK, 'center');
      P.label(2.0, map + 5, 'MAP ' + Math.round(map), INK, 'center');
      P.label(3.0, dbp + 5, 'DBP ' + dbp, INK, 'center');
      _set('act2bioHomMap', Math.round(map) + ' mmHg (' + status + ')');
      _set('act2bioHomPulse', Math.round(pulse) + ' mmHg');
      _set('act2bioHomVc', vc.toFixed(1) + ' L');
      var d = document.getElementById('act2bioHomDataDesc'), rw = document.getElementById('act2bioHomDataRows');
      if (d) d.textContent = 'BP ' + sbp + '/' + dbp + ' mmHg -> MAP=' + Math.round(map) + ' mmHg (' + status + '); VC=' + vc.toFixed(1) + 'L.';
      if (rw) renderDataRows(rw, [['Systolic / Diastolic', sbp + ' / ' + dbp + ' mmHg'], ['MAP = DBP + PP/3', Math.round(map) + ' mmHg (' + status + ')'], ['Pulse Pressure', Math.round(pulse) + ' mmHg'], ['Lung Vital Capacity', vc.toFixed(1) + ' L (TV=0.5, ERV=1.1)']]);
    }
    function upd() { sbp = parseFloat(sEl ? sEl.value : '120'); dbp = parseFloat(dEl ? dEl.value : '78'); irv = parseFloat(iEl ? iEl.value : '3'); redrawAll(); }
    register(canvas, draw);
    if (sEl) sEl.addEventListener('input', upd);
    if (dEl) dEl.addEventListener('input', upd);
    if (iEl) iEl.addEventListener('input', upd);
  })();

  /* 7. act2bio-botany-reproduction: Potometer Transpiration & Plant Life Cycle */
  (function () {
    var canvas = document.getElementById('act2bioBotCanvas'); if (!canvas) return;
    var aEl = document.getElementById('act2bioBotArea'), eEl = document.getElementById('act2bioBotEnv'), sEl = document.getElementById('act2bioBotSmc');
    var area = parseFloat((aEl && aEl.value) || '50'), env = (eEl && eEl.value) || 'control', smc = parseInt((sEl && sEl.value) || '25', 10);
    wireDataToggle(document.getElementById('act2bioBotDataBtn'), document.getElementById('act2bioBotDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select Misted Chamber to suppress transpiration below Control rate despite leaf area = 100 cm^2.', ar: 'اختر حجرة الرطوبة لكبح معدل النتح رغم كبر مساحة الورقة (100 cm^2).' },
        check: function () { return env === 'mist' && area >= 90; }
      });
    }
    function draw(ctx, w, ht) {
      var factor = env === 'fan' ? 1.8 : (env === 'mist' ? 0.4 : 1.0);
      var loss = area * 0.1 * factor, spores = smc * 4;
      var P = new Plot(ctx, w, ht, { xmin: 15, xmax: 105, ymin: 0, ymax: 20 }, { l: 40, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.curve(function (ar) { return ar * 0.1; }, MUTED, 1.5);
      P.curve(function (ar) { return ar * 0.1 * factor; }, INDIGO, 2.5);
      P.dot(area, loss, TEAL, 7);
      P.label(Math.max(30, Math.min(86, area)), Math.min(18, loss + 1.2), loss.toFixed(1) + ' mL/hr', INK, 'center');
      _set('act2bioBotLoss', loss.toFixed(1) + ' mL/hr');
      _set('act2bioBotSpores', spores + ' Spores');
      _set('act2bioBotGam', '1n → 1n Gametes (Mitosis)');
      var d = document.getElementById('act2bioBotDataDesc'), rw = document.getElementById('act2bioBotDataRows');
      if (d) d.textContent = 'Leaf area ' + area + ' cm^2 under ' + env + ' loses ' + loss.toFixed(1) + ' mL/hr; ' + smc + ' SMCs produce ' + spores + ' haploid spores.';
      if (rw) renderDataRows(rw, [['Leaf Area / Env', area + ' cm² (' + env + ')'], ['Transpiration Rate', loss.toFixed(1) + ' mL/hr'], ['Meiosis Spore Yield (4×)', spores + ' haploid 1n spores'], ['Gametophyte Gamete Path', '1n → 1n Mitosis']]);
    }
    function upd() { area = parseFloat(aEl ? aEl.value : '50'); env = eEl ? eEl.value : 'control'; smc = parseInt(sEl ? sEl.value : '25', 10); redrawAll(); }
    register(canvas, draw);
    if (aEl) aEl.addEventListener('input', upd);
    if (eEl) eEl.addEventListener('change', upd);
    if (sEl) sEl.addEventListener('input', upd);
  })();

  /* 8. act2bio-ecosystems-populations: Rule of 70 Doubling Time & Biomagnification */
  (function () {
    var canvas = document.getElementById('act2bioPopCanvas'); if (!canvas) return;
    var rEl = document.getElementById('act2bioPopR'), tEl = document.getElementById('act2bioPopTiers'), mEl = document.getElementById('act2bioPopMult');
    var rPct = parseFloat((rEl && rEl.value) || '5'), tiers = parseInt((tEl && tEl.value) || '3', 10), mult = parseFloat((mEl && mEl.value) || '10');
    wireDataToggle(document.getElementById('act2bioPopDataBtn'), document.getElementById('act2bioPopDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Simulate 4 trophic steps with 10x toxin concentration per step to see apex predator reach 10,000x magnification.', ar: 'حاكِ 4 خطوات غذائية بمضاعف 10x للوصول إلى تركيز حيوي 10,000 ضعف لدى المفترس القمي.' },
        check: function () { return tiers >= 4 && mult >= 10; }
      });
    }
    function draw(ctx, w, ht) {
      var dbl = 70 / rPct, amp = Math.pow(mult, tiers), toxin = 0.1 * amp;
      var P = new Plot(ctx, w, ht, { xmin: 0.5, xmax: 5.5, ymin: 0, ymax: Math.max(25, amp > 5000 ? 110 : 80) }, { l: 42, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.curve(function (r) { return 70 / r; }, INDIGO, 2.3);
      var rx = Math.min(5.2, Math.max(0.8, rPct / 2.5));
      P.dot(rx, Math.min(75, dbl), TEAL, 7);
      P.label(rx, Math.min(70, dbl + 5), 't2=' + dbl.toFixed(1) + ' yr', INK, 'center');
      _set('act2bioPopDouble', dbl.toFixed(1) + ' Years');
      _set('act2bioPopToxin', (toxin >= 1000 ? toxin.toLocaleString('en-US') : toxin.toFixed(toxin < 10 ? 1 : 0)) + ' ppm (' + amp.toLocaleString('en-US') + '×)');
      _set('act2bioPopType', 'Phosphorus (Rock Weathering)');
      var d = document.getElementById('act2bioPopDataDesc'), rw = document.getElementById('act2bioPopDataRows');
      if (d) d.textContent = 'At r=' + rPct + '%, doubling takes ' + dbl.toFixed(1) + ' yr; ' + tiers + ' trophic jumps at ' + mult + 'x concentrate toxin ' + amp + 'x.';
      if (rw) renderDataRows(rw, [['Doubling Time (70/r)', dbl.toFixed(1) + ' Years'], ['Trophic Steps / Factor', tiers + ' steps @ ' + mult + '×'], ['Apex Toxin Concentration', toxin + ' ppm (' + amp + '×)'], ['Sedimentary Cycle', 'Phosphorus (No Gas Phase)']]);
    }
    function upd() { rPct = parseFloat(rEl ? rEl.value : '5'); tiers = parseInt(tEl ? tEl.value : '3', 10); mult = parseFloat(mEl ? mEl.value : '10'); redrawAll(); }
    register(canvas, draw);
    if (rEl) rEl.addEventListener('input', upd);
    if (tEl) tEl.addEventListener('input', upd);
    if (mEl) mEl.addEventListener('input', upd);
  })();
})(window.ClipSATCanvas);
