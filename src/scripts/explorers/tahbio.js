/* Square-lattice interactive explorers for /tahbio/ & /ar/tahbio/ (SAAT Tahsili Biology — أحياء التحصيلي). */
(function (K) {
  'use strict';
  if (!K) return;
  var Plot = K.Plot, redrawAll = K.redrawAll, wireDataToggle = K.wireDataToggle,
      renderDataRows = K.renderDataRows, attachChallenge = K.attachChallenge, _set = K._set;
  var T = K.t || function (en) { return en; };
  var INDIGO, AMBER2, LINE, TEAL, ROSE;
  function _colors() {
    var c = K.colors();
    INDIGO = c.INDIGO; AMBER2 = c.AMBER2; LINE = c.LINE; TEAL = c.TEAL; ROSE = c.ROSE;
  }
  _colors();
  function register(canvas, drawFn) {
    K.register(canvas, function () { _colors(); return drawFn.apply(this, arguments); });
  }

  /* 1. tbio-cells: Osmosis Tonicity Simulator */
  (function () {
    var canvas = document.getElementById('tbioCellCanvas'); if (!canvas) return;
    var eEl = document.getElementById('tbioCellEnv'), tEl = document.getElementById('tbioCellType');
    var env = (eEl && eEl.value) || 'iso', isPlant = parseInt((tEl && tEl.value) || 0, 10);
    var view = { xmin: 0.5, xmax: 6.5, ymin: 0, ymax: 7 };
    wireDataToggle(document.getElementById('tbioCellDataBtn'), document.getElementById('tbioCellDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Place a Plant Cell (1) inside Hypotonic pure water to build firm turgor pressure without bursting.', ar: 'ضع خلية نباتية (١) في محلول منخفض التركيز لملاحظة ضغط الامتلاء وحماية الجدار الخلوي.' },
        check: function () { return env === 'hypo' && isPlant === 1; }
      });
    }
    function draw(ctx, w, ht) {
      var flow = env === 'iso' ? 'Dynamic Equilibrium' : (env === 'hypo' ? 'Net Water INTO Cell' : 'Net Water OUT of Cell');
      var state = env === 'iso' ? 'Normal Shape' : (env === 'hypo' ? (isPlant ? 'Turgid (Ideal Plant)' : 'Swells & Bursts (Lysis)') : (isPlant ? 'Plasmolysis Shrink' : 'Shriveled (Crenated)'));
      var guard = isPlant ? 'Cellulose Wall Prevents Lysis' : 'No Wall · Elastic Membrane Only';
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return 6 / x; }, TEAL, 2.6);
      var rad = env === 'hypo' ? 1.5 : (env === 'hyper' ? 4.5 : 2.5);
      P.dot(rad, 6 / rad, env === 'hyper' ? ROSE : AMBER2, 7);
      P.label(rad, 6 / rad + 0.5, state.split(' ')[0], AMBER2, 'center');
      _set('tbioCellFlow', flow);
      _set('tbioCellState', state);
      _set('tbioCellWall', guard);
      var d = document.getElementById('tbioCellDataDesc'), rw = document.getElementById('tbioCellDataRows');
      if (d) d.textContent = (isPlant ? 'Plant' : 'Animal') + ' cell in ' + env + ' medium: ' + flow + ' -> ' + state + '.';
      if (rw) renderDataRows(rw, [['Medium', env], ['Cell Type', isPlant ? 'Plant (Cellulose Wall)' : 'Animal'], ['Water Flow', flow], ['Outcome', state]]);
    }
    function upd() {
      env = eEl.value; isPlant = parseInt(tEl.value, 10);
      _set('tbioCellTypeV', isPlant ? 'Plant Cell' : 'Animal Cell');
      redrawAll();
    }
    register(canvas, draw);
    if (eEl) eEl.addEventListener('change', upd);
    if (tEl) tEl.addEventListener('input', upd);
  })();

  /* 2. tbio-energy: Bioenergetics & Ploidy */
  (function () {
    var canvas = document.getElementById('tbioEngCanvas'); if (!canvas) return;
    var pEl = document.getElementById('tbioEngPath'), nEl = document.getElementById('tbioEngN');
    var path = (pEl && pEl.value) || 'aerobic', twoN = parseInt((nEl && nEl.value) || 46, 10);
    var DATA = {
      aerobic: { atp: '36–38 ATP', by: 'CO2 + H2O · Mitochondria', bar: 38 },
      lactic: { atp: '2 ATP (Glycolysis)', by: 'Lactic Acid · Muscle Cytoplasm', bar: 2 },
      alcohol: { atp: '2 ATP (Glycolysis)', by: 'Ethanol + CO2 · Yeast', bar: 2 },
      meiosis: { atp: '4 Gametes (n)', by: 'Crossing Over @ Prophase I', bar: 20 }
    };
    var view = { xmin: 0, xmax: 6, ymin: 0, ymax: 42 };
    wireDataToggle(document.getElementById('tbioEngDataBtn'), document.getElementById('tbioEngDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select Muscle Lactic Fermentation to see 2 ATP yield without CO2 gas byproduct.', ar: 'اختر التخمر اللاكتيكي للعضلات لملاحظة إنتاج ٢ ATP دون تصاعد غاز ثاني أكسيد الكربون.' },
        check: function () { return path === 'lactic'; }
      });
    }
    function draw(ctx, w, ht) {
      var info = DATA[path] || DATA.aerobic;
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return path === 'aerobic' ? 6 * x + 2 : 2; }, INDIGO, 2.5);
      P.dot(4, info.bar, AMBER2, 7);
      P.label(4, info.bar + 3, info.atp, AMBER2, 'center');
      _set('tbioEngATP', info.atp);
      _set('tbioEngBy', info.by);
      _set('tbioEngPloidy', 'Mitosis ' + twoN + ' | Meiosis ' + (twoN / 2));
      var d = document.getElementById('tbioEngDataDesc'), rw = document.getElementById('tbioEngDataRows');
      if (d) d.textContent = path + ': ' + info.atp + ', ' + info.by + '; parent 2n=' + twoN + ' -> gamete n=' + (twoN / 2) + '.';
      if (rw) renderDataRows(rw, [['Pathway', path], ['ATP / Gametes', info.atp], ['Byproduct / Site', info.by], ['Mitosis / Meiosis', twoN + ' / ' + (twoN / 2)]]);
    }
    function upd() {
      path = pEl.value; twoN = parseInt(nEl.value, 10);
      _set('tbioEngNV', '2n = ' + twoN);
      redrawAll();
    }
    register(canvas, draw);
    if (pEl) pEl.addEventListener('change', upd);
    if (nEl) nEl.addEventListener('input', upd);
  })();

  /* 3. tbio-genetics: Chargaff DNA % & Transcription */
  (function () {
    var canvas = document.getElementById('tbioGenCanvas'); if (!canvas) return;
    var gEl = document.getElementById('tbioGenG'), mEl = document.getElementById('tbioGenMode');
    var gPct = parseInt((gEl && gEl.value) || 20, 10), mode = (mEl && mEl.value) || 'dna';
    var view = { xmin: 10, xmax: 42, ymin: 0, ymax: 45 };
    wireDataToggle(document.getElementById('tbioGenDataBtn'), document.getElementById('tbioGenDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Set Guanine to 30% and switch to mRNA mode to verify A=T=20% and Uracil pairing.', ar: 'اضبط نسبة الجوانين على ٣٠٪ مع وضع mRNA للتحقق من تساوي الأدينين والثايمين عند ٢٠٪.' },
        check: function () { return gPct === 30 && mode === 'rna'; }
      });
    }
    function draw(ctx, w, ht) {
      var aPct = 50 - gPct;
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return 50 - x; }, TEAL, 2.8);
      P.dot(gPct, aPct, AMBER2, 7);
      P.label(gPct, aPct + 2.5, 'A=T=' + aPct + '%', AMBER2, 'center');
      _set('tbioGenC', gPct + '% (G≡C)');
      _set('tbioGenAT', aPct + '% A · ' + aPct + '% T');
      _set('tbioGenSample', mode === 'rna' ? '5′-UAG-3′ (mRNA · U!)' : '3′-TAG-5′ (DNA)');
      var d = document.getElementById('tbioGenDataDesc'), rw = document.getElementById('tbioGenDataRows');
      if (d) d.textContent = 'G=C=' + gPct + '%, A=T=' + aPct + '% (' + mode + ' mode).';
      if (rw) renderDataRows(rw, [['%G = %C', gPct + '%'], ['%A = %T', aPct + '%'], ['Mode', mode], ['ATC Complement', mode === 'rna' ? 'UAG (Uracil)' : 'TAG (Thymine)']]);
    }
    function upd() {
      gPct = parseInt(gEl.value, 10); mode = mEl.value;
      _set('tbioGenGV', gPct + '%');
      redrawAll();
    }
    register(canvas, draw);
    if (gEl) gEl.addEventListener('input', upd);
    if (mEl) mEl.addEventListener('change', upd);
  })();

  /* 4. tbio-microbes: Six-Kingdom Microbial Taxonomy */
  (function () {
    var canvas = document.getElementById('tbioMicCanvas'); if (!canvas) return;
    var tEl = document.getElementById('tbioMicTax'), sEl = document.getElementById('tbioMicSub');
    var tax = (tEl && tEl.value) || 'eubac', sub = parseInt((sEl && sEl.value) || 0, 10);
    var DATA = {
      eubac: { wall: 'Peptidoglycan', nut: 'Prokaryote · Auto/Hetero', note: 'Antibiotics target wall · Nitrogen fixers', y: 90 },
      archaea: { wall: 'NO Peptidoglycan', nut: 'Prokaryote · Extremophile', note: 'Hot springs / salt lakes / methane', y: 35 },
      fungi: { wall: 'Chitin Polymer', nut: 'Eukaryote · Absorptive Hetero', note: 'Yeast, Mushrooms, Lichens bioindicator', y: 75 },
      virus: { wall: 'Protein Capsid (No Cell)', nut: 'Obligate Parasite · DNA/RNA', note: 'HIV Reverse Transcriptase · Antibiotics fail', y: 15 },
      protist: { wall: 'Cellulose / Silica / Pellicle', nut: 'Eukaryote · Diverse', note: 'Malaria (Anopheles) / Sleeping Sickness (Tsetse)', y: 55 }
    };
    var view = { xmin: 0, xmax: 6, ymin: 0, ymax: 100 };
    wireDataToggle(document.getElementById('tbioMicDataBtn'), document.getElementById('tbioMicDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Inspect Kingdom Fungi in Pathogen/Symbiosis mode (1) to verify Chitin walls & Lichens.', ar: 'اختر مملكة الفطريات لمراجعة جدار الكايتين ودور الأشنات كمؤشر حيوي لنقاء الهواء.' },
        check: function () { return tax === 'fungi' && sub === 1; }
      });
    }
    function draw(ctx, w, ht) {
      var info = DATA[tax] || DATA.eubac;
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return 100 * Math.pow(0.5, x / 2); }, LINE, 1.4);
      P.dot(3, info.y, INDIGO, 8);
      P.label(3, info.y + 6, info.wall, INDIGO, 'center');
      _set('tbioMicWall', info.wall);
      _set('tbioMicNut', info.nut);
      _set('tbioMicNote', info.note);
      var d = document.getElementById('tbioMicDataDesc'), rw = document.getElementById('tbioMicDataRows');
      if (d) d.textContent = tax + ': Wall=' + info.wall + ' | ' + info.note;
      if (rw) renderDataRows(rw, [['Kingdom / Group', tax], ['Cell Wall / Coat', info.wall], ['Nutrition', info.nut], ['SAAT Key', info.note]]);
    }
    function upd() {
      tax = tEl.value; sub = parseInt(sEl.value, 10);
      _set('tbioMicSubV', sub ? 'Pathogen / Role' : 'Cell Structure');
      redrawAll();
    }
    register(canvas, draw);
    if (tEl) tEl.addEventListener('change', upd);
    if (sEl) sEl.addEventListener('input', upd);
  })();

  /* 5. tbio-plants: Plant Hormones & Angiosperms */
  (function () {
    var canvas = document.getElementById('tbioPltCanvas'); if (!canvas) return;
    var sEl = document.getElementById('tbioPltSel'), lEl = document.getElementById('tbioPltLight');
    var sel = (sEl && sEl.value) || 'auxin', lv = parseInt((lEl && lEl.value) || 3, 10);
    var DATA = {
      auxin: { role: 'Elongates shaded stem side', site: 'Apical Meristem · Polar', key: 'Bends stem TOWARD light', b: 1.35 },
      ethylene: { role: 'Softens & ripens fruits', site: 'Sole GASEOUS hormone', key: 'Triggers pectin breakdown', b: 1.25 },
      gib: { role: 'Stem elongation & breaks dormancy', site: 'Seed embryo / young shoots', key: 'Bolts dwarf stems taller', b: 1.45 },
      mono: { role: '1 Cotyledon · Parallel veins', site: '3x flower petals · Scattered', key: 'Palm, Wheat, Corn', b: 1.15 },
      dicot: { role: '2 Cotyledons · Net veins', site: '4x or 5x petals · Ringed', key: 'Apple, Beans, Oak', b: 1.3 }
    };
    var view = { xmin: 0, xmax: 5.5, ymin: 0, ymax: 7 };
    wireDataToggle(document.getElementById('tbioPltDataBtn'), document.getElementById('tbioPltDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select Ethylene to confirm the sole gaseous plant hormone responsible for fruit ripening.', ar: 'اختر هرمون الإيثيلين للتأكد من كونه الهرمون الغازي الوحيد المسؤول عن إنضاج الثمار.' },
        check: function () { return sel === 'ethylene'; }
      });
    }
    function draw(ctx, w, ht) {
      var info = DATA[sel] || DATA.auxin;
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return Math.pow(info.b, x); }, TEAL, 2.8);
      var yPt = Math.pow(info.b, lv);
      P.dot(lv, yPt, AMBER2, 6);
      P.label(lv, yPt + 0.4, sel.toUpperCase(), AMBER2, 'center');
      _set('tbioPltRole', info.role);
      _set('tbioPltSite', info.site);
      _set('tbioPltKey', info.key);
      var d = document.getElementById('tbioPltDataDesc'), rw = document.getElementById('tbioPltDataRows');
      if (d) d.textContent = sel + ' at level ' + lv + ': ' + info.role + ' (' + info.site + ').';
      if (rw) renderDataRows(rw, [['Botany Item', sel], ['Mechanism / Anatomy', info.role], ['Target / Venation', info.site], ['SAAT Fact', info.key]]);
    }
    function upd() {
      sel = sEl.value; lv = parseInt(lEl.value, 10);
      _set('tbioPltLightV', 'Level ' + lv);
      redrawAll();
    }
    register(canvas, draw);
    if (sEl) sEl.addEventListener('change', upd);
    if (lEl) lEl.addEventListener('input', upd);
  })();

  /* 6. tbio-animals: Animal Phyla & Heart Chambers */
  (function () {
    var canvas = document.getElementById('tbioAniCanvas'); if (!canvas) return;
    var gEl = document.getElementById('tbioAniGrp'), bEl = document.getElementById('tbioAniBeh');
    var grp = (gEl && gEl.value) || 'mammals', beh = parseInt((bEl && bEl.value) || 0, 10);
    var DATA = {
      mammals: { heart: '4-Chamber · Bilateral', resp: 'Nephrons · Lungs', temp: 'Endothermic (Fixed)', ch: 4 },
      amph: { heart: '3-Chamber · Double Loop', resp: 'Kidneys · Lungs + Moist Skin', temp: 'Ectothermic (Variable)', ch: 3 },
      fish: { heart: '2-Chamber · Single Loop', resp: 'Kidneys · Gills', temp: 'Ectothermic (Variable)', ch: 2 },
      arth: { heart: 'Open Dorsal Heart · Jointed', resp: 'Malpighian Tubules · Tracheae', temp: 'Chitin Exoskeleton', ch: 1 },
      flat: { heart: 'Acoelomate · No Vessels', resp: 'Flame Cells · Skin Diffusion', temp: 'Bilateral Symmetry', ch: 0.5 }
    };
    var view = { xmin: 0, xmax: 5, ymin: 0, ymax: 5 };
    wireDataToggle(document.getElementById('tbioAniDataBtn'), document.getElementById('tbioAniDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select Arthropods in Imprinting check (1) to inspect Malpighian tubules & Chitin.', ar: 'اختر المفصليات للتحقق من إخراج أنابيب ملبيجي والهيكل الخارجي الكايتيني.' },
        check: function () { return grp === 'arth'; }
      });
    }
    function draw(ctx, w, ht) {
      var info = DATA[grp] || DATA.mammals;
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return 0.7 * x + 0.5; }, LINE, 1.4);
      P.dot(2.5, info.ch, INDIGO, 8);
      P.label(2.5, info.ch + 0.4, info.heart.split('·')[0], INDIGO, 'center');
      _set('tbioAniHeart', info.heart);
      _set('tbioAniResp', info.resp);
      _set('tbioAniTemp', info.temp + (beh ? ' · Imprinting Critical Period' : ' · Habituation Safe Repeat'));
      var d = document.getElementById('tbioAniDataDesc'), rw = document.getElementById('tbioAniDataRows');
      if (d) d.textContent = grp + ': ' + info.heart + ', ' + info.resp + ', ' + info.temp + '.';
      if (rw) renderDataRows(rw, [['Group', grp], ['Heart / Symmetry', info.heart], ['Excretion / Breathing', info.resp], ['Behavior Note', beh ? 'Imprinting (Critical Window)' : 'Habituation (Ignore Safe Repeat)']]);
    }
    function upd() {
      grp = gEl.value; beh = parseInt(bEl.value, 10);
      _set('tbioAniBehV', beh ? 'Imprinting' : 'Habituation');
      redrawAll();
    }
    register(canvas, draw);
    if (gEl) gEl.addEventListener('change', upd);
    if (bEl) bEl.addEventListener('input', upd);
  })();

  /* 7. tbio-human: Human Organ Systems & Homeostasis */
  (function () {
    var canvas = document.getElementById('tbioHumCanvas'); if (!canvas) return;
    var sEl = document.getElementById('tbioHumSys'), vEl = document.getElementById('tbioHumVal');
    var sys = (sEl && sEl.value) || 'glucose', val = parseInt((vEl && vEl.value) || 4, 10);
    var view = { xmin: 0, xmax: 6, ymin: 0, ymax: 16 };
    wireDataToggle(document.getElementById('tbioHumDataBtn'), document.getElementById('tbioHumDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Check Active vs Passive Immunity at high stimulus (5) to verify secondary Memory B/T spike.', ar: 'اختر المناعة النشطة والسلبية عند مستوى ٥ لمشاهدة ذروة استجابة خلايا الذاكرة السريعة.' },
        check: function () { return sys === 'immune' && val === 5; }
      });
    }
    function draw(ctx, w, ht) {
      var h = 'Pancreas Releases Insulin', ef = 'Liver stores Glycogen', ou = 'Glucose returns to ~90 mg/dL';
      if (sys === 'glucose' && val <= 2) { h = 'Pancreas Releases Glucagon'; ef = 'Breaks Glycogen to Sugar'; ou = 'Raises fasting glucose'; }
      else if (sys === 'brain') { h = val > 3 ? 'Medulla Oblongata' : 'Cerebellum'; ef = val > 3 ? 'Breathing & Heart Rate' : 'Balance & Posture'; ou = 'Cerebrum = Memory'; }
      else if (sys === 'heart') { h = 'SA Node (Right Atrium)'; ef = 'Right Ventricle -> Lungs'; ou = 'Pulmonary Vein = Oxygenated!'; }
      else if (sys === 'immune') { h = val > 3 ? 'Active Vaccine (Memory B/T)' : 'Passive Serum Antibodies'; ef = val > 3 ? 'Rapid Secondary Antibody Surge' : 'Temporary Immediate Defense'; ou = 'Helper T coordinates response'; }
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return (val > 3 ? 2.8 : 1.4) * x; }, TEAL, 2.8);
      P.dot(val, (val > 3 ? 2.8 : 1.4) * val, AMBER2, 6);
      _set('tbioHumHor', h);
      _set('tbioHumEff', ef);
      _set('tbioHumOut', ou);
      var d = document.getElementById('tbioHumDataDesc'), rw = document.getElementById('tbioHumDataRows');
      if (d) d.textContent = sys + ' (level ' + val + '): ' + h + ' -> ' + ef + '.';
      if (rw) renderDataRows(rw, [['System', sys], ['Regulator', h], ['Action', ef], ['Homeostasis / Outcome', ou]]);
    }
    function upd() {
      sys = sEl.value; val = parseInt(vEl.value, 10);
      _set('tbioHumValV', val > 3 ? 'High Stimulus' : 'Low / Baseline');
      redrawAll();
    }
    register(canvas, draw);
    if (sEl) sEl.addEventListener('change', upd);
    if (vEl) vEl.addEventListener('input', upd);
  })();

  /* 8. tbio-ecology: 10% Energy Pyramid */
  (function () {
    var canvas = document.getElementById('tbioEcoCanvas'); if (!canvas) return;
    var bEl = document.getElementById('tbioEcoBase'), tEl = document.getElementById('tbioEcoTier');
    var base = parseFloat((bEl && bEl.value) || 5000), tier = parseInt((tEl && tEl.value) || 3, 10);
    var NAMES = { 1: 'Producer (Plants)', 2: 'Primary Consumer (Herbivore)', 3: 'Secondary Consumer', 4: 'Tertiary Apex Predator' };
    var view = { xmin: 0.5, xmax: 4.5, ymin: 0, ymax: 105 };
    wireDataToggle(document.getElementById('tbioEcoDataBtn'), document.getElementById('tbioEcoDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Advance to Tier 4 (Tertiary Apex Predator) to confirm only 0.1% of original producer energy remains.', ar: 'انتقل للمستوى الرابع (المستهلك الثالث) للتحقق من وصول ٠٫١٪ فقط من طاقة المنتجات إلى القمة.' },
        check: function () { return tier === 4; }
      });
    }
    function draw(ctx, w, ht) {
      var frac = Math.pow(0.1, tier - 1), left = base * frac, lostPct = ((1 - frac) * 100).toFixed(1);
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return 100 * Math.pow(0.1, x - 1); }, INDIGO, 2.8);
      P.dot(tier, frac * 100, AMBER2, 7);
      P.label(tier, frac * 100 + 5, left.toFixed(0) + ' kcal', AMBER2, 'center');
      _set('tbioEcoLeft', left.toFixed(1) + ' kcal');
      _set('tbioEcoLost', lostPct + '% Heat Loss');
      _set('tbioEcoLabel', NAMES[tier] || 'Trophic Tier');
      var d = document.getElementById('tbioEcoDataDesc'), rw = document.getElementById('tbioEcoDataRows');
      if (d) d.textContent = 'Producers ' + base + ' kcal -> Tier ' + tier + ' retains ' + left.toFixed(1) + ' kcal (' + (frac * 100) + '%).';
      if (rw) renderDataRows(rw, [['Producer Base', base + ' kcal'], ['Trophic Level', 'Tier ' + tier], ['Available Energy', left.toFixed(1) + ' kcal'], ['Role', NAMES[tier]]]);
    }
    function upd() {
      base = parseFloat(bEl.value); tier = parseInt(tEl.value, 10);
      _set('tbioEcoBaseV', base + ' kcal'); _set('tbioEcoTierV', 'Tier ' + tier);
      redrawAll();
    }
    register(canvas, draw);
    if (bEl) bEl.addEventListener('input', upd);
    if (tEl) tEl.addEventListener('input', upd);
  })();
})(window.CSExplorerKit);
