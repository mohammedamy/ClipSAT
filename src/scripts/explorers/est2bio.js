/* Interactive explorers for /est2bio/ & /ar/est2bio/ (EST II Subject Test — Biology). */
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

  /* 1. est2bio-cell-biochemistry: Water Potential & Microscope Field Diameter */
  (function () {
    var canvas = document.getElementById('est2bioCellCanvas'); if (!canvas) return;
    var sEl = document.getElementById('est2bioCellPsiS'), pEl = document.getElementById('est2bioCellPsiP'), mEl = document.getElementById('est2bioCellMag');
    var psiS = parseFloat((sEl && sEl.value) || '-450'), psiP = parseFloat((pEl && pEl.value) || '250'), mag = parseFloat((mEl && mEl.value) || '40');
    wireDataToggle(document.getElementById('est2bioCellDataBtn'), document.getElementById('est2bioCellDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Achieve Isotonic Equilibrium (Net Psi = 0 kPa) and inspect cell size at 100x magnification (180 μm FOV).', ar: 'حقّق اتزان الجهد المائي (صافي الجهد = 0 kPa) وافحص مجال الرؤية عند التكبير 100x.' },
        check: function () { return Math.abs(psiS + psiP) < 5 && mag >= 100; }
      });
    }
    function draw(ctx, w, ht) {
      var netPsi = psiS + psiP, fov = 18000 / mag;
      var dirTxt = netPsi < 0 ? T('Exits Cell (Hypertonic)', 'يخرج من الخلية (عالي التركيز)') : (netPsi > 0 ? T('Enters Cell (Hypotonic)', 'يدخل للخلية (منخفض التركيز)') : T('Isotonic Equilibrium (0 Flux)', 'اتزان أسموزي (لا تدفق)'));
      var P = new Plot(ctx, w, ht, { xmin: -950, xmax: 650, ymin: 0, ymax: 4 }, { l: 42, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.segment(0, 0.5, 0, 3.5, MUTED, 2);
      P.dot(psiS, 2.8, ROSE, 7); P.label(psiS, 3.25, 'Ψs=' + psiS, INK, 'center');
      P.dot(psiP, 2.0, INDIGO, 7); P.label(psiP, 2.35, 'Ψp=+' + psiP, INK, 'center');
      P.dot(netPsi, 1.0, Math.abs(netPsi) < 1 ? TEAL : AMBER2, 8); P.label(netPsi, 0.45, 'Net Ψ=' + netPsi + ' kPa', INK, 'center');
      _set('est2bioCellNetPsi', netPsi + ' kPa');
      _set('est2bioCellDir', dirTxt);
      _set('est2bioCellFov', Math.round(fov) + ' μm');
      var d = document.getElementById('est2bioCellDataDesc'), rw = document.getElementById('est2bioCellDataRows');
      if (d) d.textContent = 'Ψ = Ψs(' + psiS + ') + Ψp(' + psiP + ') = ' + netPsi + ' kPa (' + dirTxt + '); FOV=' + Math.round(fov) + ' μm.';
      if (rw) renderDataRows(rw, [['Solute / Pressure Ψs, Ψp', psiS + ' / +' + psiP + ' kPa'], ['Net Water Potential Ψ', netPsi + ' kPa'], ['Osmotic Flux', dirTxt], ['Field Diameter @ ' + mag + '×', Math.round(fov) + ' μm']]);
    }
    function upd() { psiS = parseFloat(sEl ? sEl.value : '-450'); psiP = parseFloat(pEl ? pEl.value : '250'); mag = parseFloat(mEl ? mEl.value : '40'); redrawAll(); }
    register(canvas, draw);
    if (sEl) sEl.addEventListener('input', upd);
    if (pEl) pEl.addEventListener('input', upd);
    if (mEl) mEl.addEventListener('input', upd);
  })();

  /* 2. est2bio-energetics-enzymes: Enzyme Denaturation & Inhibition Lab */
  (function () {
    var canvas = document.getElementById('est2bioEnzCanvas'); if (!canvas) return;
    var tEl = document.getElementById('est2bioEnzTemp'), pEl = document.getElementById('est2bioEnzPh'), iEl = document.getElementById('est2bioEnzInh');
    var temp = parseFloat((tEl && tEl.value) || '37'), ph = parseFloat((pEl && pEl.value) || '7'), inh = (iEl && iEl.value) || 'none';
    wireDataToggle(document.getElementById('est2bioEnzDataBtn'), document.getElementById('est2bioEnzDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Switch Inhibitor to Non-Competitive at optimal 37 °C, pH 7 to confirm excess substrate fails to restore Vmax.', ar: 'اختر مثبطاً غير تنافسي عند 37 °C و pH 7 لتلاحظ عجز زيادة الركيزة عن استعادة السرعة القصوى.' },
        check: function () { return inh === 'noncomp' && temp >= 35 && temp <= 40; }
      });
    }
    function calcRate(tVal, pVal, mode) {
      if (tVal > 60) return Math.max(0, 12 * Math.exp(-(tVal - 60) / 3));
      var tF = Math.exp(-Math.pow((tVal - 38) / 16, 2)), pF = Math.exp(-Math.pow((pVal - 7) / 2.6, 2));
      var mult = mode === 'comp' ? 0.62 : (mode === 'noncomp' ? 0.45 : 1.0);
      return 100 * tF * pF * mult;
    }
    function draw(ctx, w, ht) {
      var rate = calcRate(temp, ph, inh);
      var fold = temp > 58 || ph < 3 || ph > 11 ? T('Denatured (Lost 3D Fold)', 'متمسخ (فقد البنية)') : T('Native Active Site', 'موقع نشط سليم');
      var resc = inh === 'comp' ? T('Rescued by High [S] ✓', 'يُعالج بزيادة الركيزة ✓') : (inh === 'noncomp' ? T('Permanent Vmax Drop ✗', 'هبوط دائم للسرعة القصوى ✗') : T('Baseline Control', 'مجموعة ضابطة'));
      var P = new Plot(ctx, w, ht, { xmin: 5, xmax: 72, ymin: 0, ymax: 112 }, { l: 42, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.curve(function (t) { return calcRate(t, ph, inh); }, INDIGO, 2.5);
      P.curve(function (t) { return calcRate(t, 7, 'none'); }, MUTED, 1.5);
      P.dot(temp, rate, temp > 58 ? ROSE : TEAL, 7);
      P.label(Math.min(58, Math.max(16, temp)), rate + 5, Math.round(rate) + '% Vmax', INK, 'center');
      _set('est2bioEnzRate', Math.round(rate) + '% Vmax');
      _set('est2bioEnzFold', fold);
      _set('est2bioEnzRescue', resc);
      var d = document.getElementById('est2bioEnzDataDesc'), rw = document.getElementById('est2bioEnzDataRows');
      if (d) d.textContent = 'At ' + temp + '°C, pH ' + ph + ', inhibitor=' + inh + ': reaction velocity is ' + Math.round(rate) + '% Vmax (' + fold + ').';
      if (rw) renderDataRows(rw, [['Temp / pH', temp + '°C / pH ' + ph], ['Inhibitor Mode', inh], ['Reaction Rate', Math.round(rate) + '% Vmax'], ['Active Site / High [S]', fold + ' · ' + resc]]);
    }
    function upd() { temp = parseFloat(tEl ? tEl.value : '37'); ph = parseFloat(pEl ? pEl.value : '7'); inh = iEl ? iEl.value : 'none'; redrawAll(); }
    register(canvas, draw);
    if (tEl) tEl.addEventListener('input', upd);
    if (pEl) pEl.addEventListener('input', upd);
    if (iEl) iEl.addEventListener('change', upd);
  })();

  /* 3. est2bio-cell-division-genetics: Ploidy Chromatid Counter & Genetic Map Distance */
  (function () {
    var canvas = document.getElementById('est2bioGenCanvas'); if (!canvas) return;
    var nEl = document.getElementById('est2bioGenTwoN'), rEl = document.getElementById('est2bioGenRec');
    var twoN = parseInt((nEl && nEl.value) || '16', 10), rec = parseFloat((rEl && rEl.value) || '36'), totProg = 200;
    wireDataToggle(document.getElementById('est2bioGenDataBtn'), document.getElementById('est2bioGenDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Tune 2n = 46 (human somatic) and find threshold recombinant count = 100 (>=50%) indicating unlinked assortment.', ar: 'اضبط 2n = 46 واجعل تردد العبور يصل إلى 50% (جينات غير مرتبطة على الكروموسوم).' },
        check: function () { return twoN === 46 || twoN === 48; }
      });
    }
    function draw(ctx, w, ht) {
      var n = Math.round(twoN / 2), metaChr = 2 * twoN, mapDist = Math.min(50, (rec / totProg) * 100);
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: Math.max(55, metaChr + 15) }, { l: 42, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.segment(1.0, 0, 1.0, twoN, INDIGO, 22);
      P.segment(2.0, 0, 2.0, metaChr, AMBER2, 22);
      P.segment(3.0, 0, 3.0, n, TEAL, 22);
      P.label(1.0, twoN + 4, 'G1: ' + twoN + 'c', INK, 'center');
      P.label(2.0, metaChr + 4, 'G2/Meta: ' + metaChr + 'c', INK, 'center');
      P.label(3.0, n + 4, 'Gamete n=' + n, INK, 'center');
      _set('est2bioGenGamete', 'n = ' + n);
      _set('est2bioGenMeta', metaChr + ' Chromatids');
      _set('est2bioGenMap', mapDist.toFixed(1) + ' cM');
      var d = document.getElementById('est2bioGenDataDesc'), rw = document.getElementById('est2bioGenDataRows');
      if (d) d.textContent = 'Diploid 2n=' + twoN + ' yields G2 chromatids=' + metaChr + ', haploid gametes n=' + n + '; ' + rec + '/200 recombinants = ' + mapDist.toFixed(1) + ' cM.';
      if (rw) renderDataRows(rw, [['Diploid 2n (G1)', String(twoN)], ['Metaphase I Chromatids', String(metaChr)], ['Haploid Gamete (n)', 'n = ' + n], ['Map Distance (200 progeny)', mapDist.toFixed(1) + ' cM']]);
    }
    function upd() { twoN = parseInt(nEl ? nEl.value : '16', 10); rec = parseFloat(rEl ? rEl.value : '36'); redrawAll(); }
    register(canvas, draw);
    if (nEl) nEl.addEventListener('input', upd);
    if (rEl) rEl.addEventListener('input', upd);
  })();

  /* 4. est2bio-molecular-genetics-biotech: mRNA Codon Translation & PCR Exponential Curve */
  (function () {
    var canvas = document.getElementById('est2bioDnaCanvas'); if (!canvas) return;
    var bEl = document.getElementById('est2bioDnaBases'), pEl = document.getElementById('est2bioDnaPcr');
    var bases = parseInt((bEl && bEl.value) || '45', 10), pcr = parseInt((pEl && pEl.value) || '6', 10);
    wireDataToggle(document.getElementById('est2bioDnaDataBtn'), document.getElementById('est2bioDnaDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Run 10 PCR cycles to amplify 1 target DNA template into 1,024 copies.', ar: 'نفّذ 10 دورات PCR لتضاعف نسخة الحمض النووي إلى 1,024 نسخة.' },
        check: function () { return pcr === 10; }
      });
    }
    function draw(ctx, w, ht) {
      var aa = Math.max(0, Math.floor(bases / 3) - 1), bonds = Math.max(0, aa - 1), copies = Math.pow(2, pcr);
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 10.5, ymin: 0, ymax: 1120 }, { l: 44, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.curve(function (n) { return Math.pow(2, n); }, INDIGO, 2.5);
      P.dot(pcr, copies, TEAL, 7);
      P.label(Math.max(2, Math.min(8.5, pcr)), Math.min(1020, copies + 65), copies + ' Copies', INK, 'center');
      _set('est2bioDnaAA', aa + ' Amino Acids');
      _set('est2bioDnaCopies', copies.toLocaleString('en-US') + ' Copies');
      _set('est2bioDnaBonds', bonds + ' Bonds');
      var d = document.getElementById('est2bioDnaDataDesc'), rw = document.getElementById('est2bioDnaDataRows');
      if (d) d.textContent = bases + ' coding mRNA bases (1 stop codon) translate ' + aa + ' amino acids (' + bonds + ' peptide bonds); ' + pcr + ' PCR cycles yield ' + copies + ' copies.';
      if (rw) renderDataRows(rw, [['Coding Bases (excl. Stop)', bases + ' nt'], ['Polypeptide Length', aa + ' aa (' + bonds + ' bonds)'], ['PCR Cycles', String(pcr)], ['DNA Yield (2^n)', copies.toLocaleString('en-US') + ' copies']]);
    }
    function upd() { bases = parseInt(bEl ? bEl.value : '45', 10); pcr = parseInt(pEl ? pEl.value : '6', 10); redrawAll(); }
    register(canvas, draw);
    if (bEl) bEl.addEventListener('input', upd);
    if (pEl) pEl.addEventListener('input', upd);
  })();

  /* 5. est2bio-evolution-diversity: Hardy-Weinberg Equilibrium & C-14 Radiometric Dating */
  (function () {
    var canvas = document.getElementById('est2bioEvCanvas'); if (!canvas) return;
    var qEl = document.getElementById('est2bioEvQ'), pEl = document.getElementById('est2bioEvPop'), hEl = document.getElementById('est2bioEvHalf');
    var qPct = parseFloat((qEl && qEl.value) || '20'), pop = parseInt((pEl && pEl.value) || '500', 10), hLives = parseInt((hEl && hEl.value) || '2', 10);
    wireDataToggle(document.getElementById('est2bioEvDataBtn'), document.getElementById('est2bioEvDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Tune recessive allele q = 50% to maximize heterozygous carrier proportion 2pq = 50%.', ar: 'اضبط تردد الأليل المتنحي q = 50% لتعظيم نسبة الأفراد الخليطين (2pq = 50%).' },
        check: function () { return Math.abs(qPct - 50) < 1; }
      });
    }
    function draw(ctx, w, ht) {
      var q = qPct / 100, p = 1 - q, p2 = p * p, hetFrac = 2 * p * q, q2 = q * q;
      var nHet = Math.round(hetFrac * pop), nRec = Math.round(q2 * pop), age = hLives * 5730, remPct = (100 / Math.pow(2, hLives)).toFixed(2).replace(/\.?0+$/, '');
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 1, ymin: 0, ymax: 1.08 }, { l: 40, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.curve(function (x) { return (1 - x) * (1 - x); }, INDIGO, 2.2);
      P.curve(function (x) { return 2 * x * (1 - x); }, TEAL, 2.5);
      P.curve(function (x) { return x * x; }, AMBER2, 2.2);
      P.dot(q, hetFrac, TEAL, 7); P.dot(q, q2, AMBER2, 6);
      P.label(Math.max(0.15, Math.min(0.85, q)), hetFrac + 0.06, '2pq=' + Math.round(hetFrac * 100) + '%', INK, 'center');
      _set('est2bioEvHet', nHet + ' (' + Math.round(hetFrac * 100) + '%)');
      _set('est2bioEvRec', nRec + ' (' + Math.round(q2 * 100) + '%)');
      _set('est2bioEvAge', age.toLocaleString('en-US') + ' yr (' + remPct + '% left)');
      var d = document.getElementById('est2bioEvDataDesc'), rw = document.getElementById('est2bioEvDataRows');
      if (d) d.textContent = 'q=' + q.toFixed(2) + ', p=' + p.toFixed(2) + ' in N=' + pop + ': 2pq=' + nHet + ', q^2=' + nRec + '; C-14 age=' + age + ' yr.';
      if (rw) renderDataRows(rw, [['Alleles (p / q)', p.toFixed(2) + ' / ' + q.toFixed(2)], ['Heterozygotes 2pq', nHet + ' (' + Math.round(hetFrac * 100) + '%)'], ['Recessive q²', nRec + ' (' + Math.round(q2 * 100) + '%)'], ['C-14 Fossil Age', age.toLocaleString('en-US') + ' yr (' + remPct + '% left)']]);
    }
    function upd() { qPct = parseFloat(qEl ? qEl.value : '20'); pop = parseInt(pEl ? pEl.value : '500', 10); hLives = parseInt(hEl ? hEl.value : '2', 10); redrawAll(); }
    register(canvas, draw);
    if (qEl) qEl.addEventListener('input', upd);
    if (pEl) pEl.addEventListener('input', upd);
    if (hEl) hEl.addEventListener('input', upd);
  })();

  /* 6. est2bio-human-physiology: Cardiac Output & Alveolar Ventilation Simulator */
  (function () {
    var canvas = document.getElementById('est2bioPhysCanvas'); if (!canvas) return;
    var hrEl = document.getElementById('est2bioPhysHr'), svEl = document.getElementById('est2bioPhysSv'), rrEl = document.getElementById('est2bioPhysRr');
    var hr = parseInt((hrEl && hrEl.value) || '70', 10), sv = parseInt((svEl && svEl.value) || '70', 10), rr = parseInt((rrEl && rrEl.value) || '12', 10);
    wireDataToggle(document.getElementById('est2bioPhysDataBtn'), document.getElementById('est2bioPhysDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Simulate vigorous exercise reaching Cardiac Output >= 12.0 L/min and Alveolar Ventilation >= 8.0 L/min.', ar: 'حاكِ تمريناً رياضياً يرفع النتاج القلبي إلى 12.0 L/min والتهوية السنخية إلى 8.0 L/min.' },
        check: function () { return hr * sv >= 12000 && rr * 350 >= 8000; }
      });
    }
    function draw(ctx, w, ht) {
      var co = hr * sv, va = rr * 350, ve = rr * 500;
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: Math.max(10, Math.ceil(Math.max(co, ve) / 1000) + 2) }, { l: 42, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.segment(1.0, 0, 1.0, co / 1000, ROSE, 22);
      P.segment(2.0, 0, 2.0, va / 1000, TEAL, 22);
      P.segment(3.0, 0, 3.0, ve / 1000, INDIGO, 22);
      P.label(1.0, co / 1000 + 0.4, 'CO ' + (co / 1000).toFixed(1) + 'L', INK, 'center');
      P.label(2.0, va / 1000 + 0.4, 'VA ' + (va / 1000).toFixed(1) + 'L', INK, 'center');
      P.label(3.0, ve / 1000 + 0.4, 'VE ' + (ve / 1000).toFixed(1) + 'L', INK, 'center');
      _set('est2bioPhysCo', co + ' mL/min (' + (co / 1000).toFixed(1) + ' L)');
      _set('est2bioPhysVa', va + ' mL/min');
      _set('est2bioPhysVe', ve + ' mL/min');
      var d = document.getElementById('est2bioPhysDataDesc'), rw = document.getElementById('est2bioPhysDataRows');
      if (d) d.textContent = 'HR=' + hr + ', SV=' + sv + 'mL -> CO=' + (co / 1000).toFixed(1) + ' L/min; RR=' + rr + ' -> VA=' + va + ' mL/min.';
      if (rw) renderDataRows(rw, [['Cardiac Output (HR×SV)', co + ' mL/min (' + (co / 1000).toFixed(1) + ' L)'], ['Alveolar Ventilation (VA)', va + ' mL/min'], ['Minute Ventilation (VE)', ve + ' mL/min'], ['Dead Space Cost (150×RR)', (rr * 150) + ' mL/min']]);
    }
    function upd() { hr = parseInt(hrEl ? hrEl.value : '70', 10); sv = parseInt(svEl ? svEl.value : '70', 10); rr = parseInt(rrEl ? rrEl.value : '12', 10); redrawAll(); }
    register(canvas, draw);
    if (hrEl) hrEl.addEventListener('input', upd);
    if (svEl) svEl.addEventListener('input', upd);
    if (rrEl) rrEl.addEventListener('input', upd);
  })();

  /* 7. est2bio-plant-form-function: Stomatal Transpiration & Double Fertilization Ploidy */
  (function () {
    var canvas = document.getElementById('est2bioPltCanvas'); if (!canvas) return;
    var hEl = document.getElementById('est2bioPltHum'), nEl = document.getElementById('est2bioPltN');
    var hum = parseFloat((hEl && hEl.value) || '45'), nPloidy = parseInt((nEl && nEl.value) || '12', 10);
    wireDataToggle(document.getElementById('est2bioPltDataBtn'), document.getElementById('est2bioPltDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Match rice/corn genetics n = 12 (Endosperm = 36) at humid mist (>= 85% RH) to slow transpiration below 2.5 mL/hr.', ar: 'اضبط n = 12 (الإندوسبيرم = 36) مع رطوبة >= 85% لخفض النتح دون 2.5 mL/hr.' },
        check: function () { return nPloidy === 12 && hum >= 85; }
      });
    }
    function draw(ctx, w, ht) {
      var rate = Math.max(0.4, (100 - hum) * 0.1527), emb = 2 * nPloidy, endo = 3 * nPloidy;
      var P = new Plot(ctx, w, ht, { xmin: 15, xmax: 100, ymin: 0, ymax: 14 }, { l: 42, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.curve(function (h) { return Math.max(0.4, (100 - h) * 0.1527); }, INDIGO, 2.5);
      P.dot(hum, rate, TEAL, 7);
      P.label(Math.max(30, Math.min(84, hum)), rate + 0.9, rate.toFixed(1) + ' mL/hr', INK, 'center');
      _set('est2bioPltRate', rate.toFixed(1) + ' mL/hr');
      _set('est2bioPltEmb', emb + ' Chromosomes');
      _set('est2bioPltEndo', endo + ' Chromosomes');
      var d = document.getElementById('est2bioPltDataDesc'), rw = document.getElementById('est2bioPltDataRows');
      if (d) d.textContent = 'At ' + hum + '% humidity, xylem pull = ' + rate.toFixed(1) + ' mL/hr; double fertilization gives 2n=' + emb + ' embryo & 3n=' + endo + ' endosperm.';
      if (rw) renderDataRows(rw, [['Ambient Humidity', hum + '%'], ['Transpiration Flux', rate.toFixed(1) + ' mL/hr'], ['Zygote / Embryo (2n)', emb + ' Chromosomes'], ['Endosperm Nucleus (3n)', endo + ' Chromosomes']]);
    }
    function upd() { hum = parseFloat(hEl ? hEl.value : '45'); nPloidy = parseInt(nEl ? nEl.value : '12', 10); redrawAll(); }
    register(canvas, draw);
    if (hEl) hEl.addEventListener('input', upd);
    if (nEl) nEl.addEventListener('input', upd);
  })();

  /* 8. est2bio-ecology-behavior: Logistic Population Carrying Capacity Curve */
  (function () {
    var canvas = document.getElementById('est2bioEcoCanvas'); if (!canvas) return;
    var nEl = document.getElementById('est2bioEcoN'), kEl = document.getElementById('est2bioEcoK'), rEl = document.getElementById('est2bioEcoR');
    var N = parseFloat((nEl && nEl.value) || '500'), Kcap = parseFloat((kEl && kEl.value) || '1000'), r = parseFloat((rEl && rEl.value) || '0.2');
    wireDataToggle(document.getElementById('est2bioEcoDataBtn'), document.getElementById('est2bioEcoDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Place population size N equal to K/2 (e.g. K=800, N=400) to hit maximum dN/dt inflection rate.', ar: 'ضع حجم الجماعة N عند منتصف السعة الحملية K/2 لتحقيق أقصى معدل نمو لحظي dN/dt.' },
        check: function () { return Math.abs(N - Kcap / 2) <= 25; }
      });
    }
    function draw(ctx, w, ht) {
      var brk = N / Kcap, dndt = r * N * (1 - brk), peak = (r * Kcap) / 4;
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: Kcap * 1.1, ymin: -20, ymax: Math.max(80, peak * 1.25) }, { l: 42, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.curve(function (x) { return r * x * (1 - x / Kcap); }, INDIGO, 2.5);
      P.dot(N, dndt, TEAL, 7);
      P.label(Math.max(Kcap * 0.18, Math.min(Kcap * 0.85, N)), Math.max(8, dndt + 8), 'dN/dt=' + (dndt >= 0 ? '+' : '') + Math.round(dndt), INK, 'center');
      _set('est2bioEcoDndt', (dndt >= 0 ? '+' : '') + Math.round(dndt) + ' /yr' + (Math.abs(N - Kcap / 2) < 20 ? ' (Peak at K/2)' : ''));
      _set('est2bioEcoBrk', brk.toFixed(2) + ' (' + Math.round(brk * 100) + '% Capacity)');
      _set('est2bioEcoStrat', 'N = ' + Math.round(N) + (Math.abs(N - Kcap / 2) < 20 ? ' (K/2)' : ''));
      var d = document.getElementById('est2bioEcoDataDesc'), rw = document.getElementById('est2bioEcoDataRows');
      if (d) d.textContent = 'Logistic dN/dt at N=' + N + ', K=' + Kcap + ', r=' + r.toFixed(1) + ' is ' + Math.round(dndt) + '/yr (inflection K/2=' + (Kcap / 2) + ').';
      if (rw) renderDataRows(rw, [['Current Density N/K', Math.round(brk * 100) + '%'], ['Instantaneous Growth dN/dt', (dndt >= 0 ? '+' : '') + Math.round(dndt) + ' /yr'], ['Environmental Resistance', ((1 - brk) * 100).toFixed(0) + '% Free'], ['Inflection Point K/2', 'N = ' + Math.round(Kcap / 2)]]);
    }
    function upd() { N = parseFloat(nEl ? nEl.value : '500'); Kcap = parseFloat(kEl ? kEl.value : '1000'); r = parseFloat(rEl ? rEl.value : '0.2'); redrawAll(); }
    register(canvas, draw);
    if (nEl) nEl.addEventListener('input', upd);
    if (kEl) kEl.addEventListener('input', upd);
    if (rEl) rEl.addEventListener('input', upd);
  })();
})(window.CSExplorerKit);
