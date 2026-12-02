/* Square-lattice interactive explorers for /pgatv/ & /ar/pgatv/ (Post-Graduate PGAT Verbal & Critical Reasoning). */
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

  /* 1. pgatv-about: Graduate Critical + Deduction Reserve Simulator */
  (function () {
    var canvas = document.getElementById('pgatvAboutCanvas'); if (!canvas) return;
    var accEl = document.getElementById('pgatvAboutCrAcc'), lexEl = document.getElementById('pgatvAboutLexT');
    var crAcc = parseFloat((accEl && accEl.value) || 82), lexT = parseFloat((lexEl && lexEl.value) || 35);
    var view = { xmin: 40, xmax: 100, ymin: 50, ymax: 102 };
    wireDataToggle(document.getElementById('pgatvAboutDataBtn'), document.getElementById('pgatvAboutDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Tune Critical/Deduction accuracy and Lexical pace to reach PGAT 90+ with >= 75 s/item reserve.', ar: 'اضبط دقة المنطق وسرعة المفردات لبلوغ درجة ٩٠+ وبقاء ٧٥ ثانية فأكثر لكل سؤال نقدي.' },
        check: function () { return (50 + 0.5 * crAcc) >= 90 && ((1500 - 11 * lexT) / 13) >= 75; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      var critSec = Math.round((1500 - 11 * lexT) / 13);
      var sc = Math.min(100, Math.round(50 + 0.5 * crAcc));
      P.curve(function (x) { return 50 + 0.5 * x; }, ROSE, 2.4);
      P.dot(crAcc, sc, INDIGO, 6);
      P.hline(90, AMBER2, [4, 4]);
      var tier = sc >= 90 ? T('PhD / Scholarship Elite (Top 5%)', 'نخبة ٥٪ (ابتعاث / دكتوراه)') : (sc >= 80 ? T('Graduate Admissions Competitive', 'تنافسي قوي للماجستير') : T('Sharpen Assumption Tests', 'كثّف تدريبات النقد والقياس'));
      _set('pgatvAboutScore', sc + ' / 100'); _set('pgatvAboutCritSec', critSec + ' sec/Q'); _set('pgatvAboutTier', tier);
      var d = document.getElementById('pgatvAboutDataDesc'), rw = document.getElementById('pgatvAboutDataRows');
      if (d) d.textContent = 'PGAT critical accuracy ' + crAcc + '% -> scale ' + sc + '; lexical pace ' + lexT + ' s preserves ' + critSec + ' s/Q for logic.';
      if (rw) renderDataRows(rw, [['Critical Accuracy', crAcc + '%'], ['Lexical Pace (11 Qs)', lexT + ' s/Q'], ['Critical & Deduction Reserve', critSec + ' s/Q'], ['Estimated PGAT Score', sc + ' / 100']]);
    }
    function upd() {
      crAcc = parseFloat(accEl.value); lexT = parseFloat(lexEl.value);
      _set('pgatvAboutCrAccV', crAcc + '%'); _set('pgatvAboutLexTV', lexT + ' s/Q');
      redrawAll();
    }
    register(canvas, draw);
    if (accEl) accEl.addEventListener('input', upd);
    if (lexEl) lexEl.addEventListener('input', upd);
  })();

  /* 2. pgatv-analogies: Epistemic Relation Hierarchy */
  (function () {
    var canvas = document.getElementById('pgatvAnalogyCanvas'); if (!canvas) return;
    var fEl = document.getElementById('pgatvAnFam'), tEl = document.getElementById('pgatvAnTier');
    var fam = (fEl && fEl.value) || 'verify', tier = parseInt((tEl && tEl.value) || 2, 10);
    var view = { xmin: -4, xmax: 4, ymin: -3, ymax: 3 };
    wireDataToggle(document.getElementById('pgatvAnalogyDataBtn'), document.getElementById('pgatvAnalogyDataPanel'));
    var FAMS = {
      verify: { br: 'فَرَضِيَّة : تَجْرِبَة (التحقق بالبينة)', win: 'دَعْوَى : بَيِّنَة', trap: 'تَجْرِبَة : فَرَضِيَّة (عكسي)' },
      refute: { br: 'اِسْتِقْرَاء : اِسْتِنْبَاط (تقابل منهجي)', win: 'مَوْضُوعِيَّة : تَحَيُّز', trap: 'مَوْضُوعِيَّة : حِيَاد (ترادف!)' },
      clarify: { br: 'أَهْلِيَّة : تَفْوِيض (شرط لازم)', win: 'تَثَبُّت : أَمَانَة عِلْمِيَّة', trap: 'تَفْوِيض : أَهْلِيَّة' },
      degree: { br: 'مُلَاحَظَة : قَانُون عِلْمِيّ (تدرج علمي)', win: 'تَأَمُّل : بَصِيرَة', trap: 'تَقْلِيد : جُمُود' },
      remedy: { br: 'تَحَيُّز : تَعْمِيَة مُزْدَوَجَة (علاج منهجي)', win: 'غُمُوض : تَعْرِيف إِجْرَائِيّ', trap: 'شَكّ : تَجَاهُل' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Switch Epistemic Family to "Methodological Remedy" at Strict Tier 2.', ar: 'اختر عائلة "الخلل وعلاجه المنهجي" بالمستوى الدقيق (٢).' },
        check: function () { return fam === 'remedy' && tier === 2; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 12, b: 20 }); P.clear(); P.grid();
      var item = FAMS[fam] || FAMS.verify;
      P.arrow(-2.8, 1.0, 2.8, 1.0, INDIGO, tier === 2 ? 3 : 1.6);
      P.dot(2.4, -1.1, ROSE, 5); P.dot(-2.4, 1.0, TEAL, 6);
      P.label(0, 1.7, item.win, TEAL, 'center');
      _set('pgatvAnBridge', item.br); _set('pgatvAnWin', item.win); _set('pgatvAnTrap', item.trap);
      var tierLbl = tier === 2 ? 'Sub-Relation Exact (2)' : 'Loose Category (1)';
      var d = document.getElementById('pgatvAnalogyDataDesc'), rw = document.getElementById('pgatvAnalogyDataRows');
      if (d) d.textContent = item.br + ' matches ' + item.win + ' [' + tierLbl + '] while blocking ' + item.trap + '.';
      if (rw) renderDataRows(rw, [['Epistemic Bridge', item.br], ['Matched Graduate Pair', item.win], ['Strictness Tier', tierLbl], ['Rejected Trap', item.trap]]);
    }
    function upd() {
      fam = fEl.value; tier = parseInt(tEl.value, 10);
      _set('pgatvAnTierV', tier === 2 ? T('Sub-Relation Exact', 'تطابق دقيق') : T('Loose Category', 'فئة عامة'));
      redrawAll();
    }
    register(canvas, draw);
    if (fEl) fEl.addEventListener('change', upd);
    if (tEl) tEl.addEventListener('input', upd);
  })();

  /* 3. pgatv-completion: Discourse Vector Analyzer */
  (function () {
    var canvas = document.getElementById('pgatvCompCanvas'); if (!canvas) return;
    var patEl = document.getElementById('pgatvCpPat'), stEl = document.getElementById('pgatvCpStrict');
    var pat = (patEl && patEl.value) || 'concede', st = parseInt((stEl && stEl.value) || 1, 10);
    var view = { xmin: -3, xmax: 3, ymin: -2, ymax: 2 };
    wireDataToggle(document.getElementById('pgatvCompDataBtn'), document.getElementById('pgatvCompDataPanel'));
    var PATS = {
      concede: { b1: 'Despite / رغم (Concession −)', b2: 'Rigorous Outcome (+)', fit: 'محدودية ... صرامة الحوكمة' },
      scale: { b1: 'The Deeper / كلما ازداد (+)', b2: 'Fewer Errors (− Fallacies)', fit: 'تَمَكُّن ... قلّت مغالطة السببية' },
      cond: { b1: 'Lest / لئلا (Warning)', b2: 'Disconnected Output (−)', fit: 'تحديث المناهج ... معزولة عن الابتكار' },
      tradeoff: { b1: 'Balance Between / توازن', b2: 'Academic Responsibility (+)', fit: 'توسيع الحرية ... المسؤولية العلمية' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select "Proportional Scaling (كلما ازداد)" with Register Audit ON (1).', ar: 'اختر علاقة "التناسب والارتباط" مع تفعيل تدقيق النبرة العلمية (١).' },
        check: function () { return pat === 'scale' && st === 1; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 12, b: 20 }); P.clear(); P.grid();
      var p = PATS[pat] || PATS.concede;
      P.arrow(-2.0, -0.6, 2.0, st ? 0.9 : 0.2, st ? ROSE : MUTED, 2.5);
      _set('pgatvCpB1', p.b1); _set('pgatvCpB2', p.b2); _set('pgatvCpFit', p.fit);
      var stLbl = st ? 'Academic Register (1)' : 'Raw Scan (0)';
      var d = document.getElementById('pgatvCompDataDesc'), rw = document.getElementById('pgatvCompDataRows');
      if (d) d.textContent = p.b1 + ' paired with ' + p.b2 + ' [' + stLbl + ']: ' + p.fit;
      if (rw) renderDataRows(rw, [['Clause 1 Signal', p.b1], ['Clause 2 Target', p.b2], ['Register Audit', stLbl], ['Academic Collocation', p.fit]]);
    }
    function upd() {
      pat = patEl.value; st = parseInt(stEl.value, 10);
      _set('pgatvCpStrictV', st ? T('Academic Register ✓', 'نبرة أكاديمية ✓') : T('Raw Scan', 'فحص أولي'));
      redrawAll();
    }
    register(canvas, draw);
    if (patEl) patEl.addEventListener('change', upd);
    if (stEl) stEl.addEventListener('input', upd);
  })();

  /* 4. pgatv-context-error: Research Logic Fault Locator */
  (function () {
    var canvas = document.getElementById('pgatvCtxCanvas'); if (!canvas) return;
    var exEl = document.getElementById('pgatvCxEx'), negEl = document.getElementById('pgatvCxNeg');
    var ex = (exEl && exEl.value) || 'bias', neg = parseInt((negEl && negEl.value) || 0, 10);
    var view = { xmin: 0, xmax: 5, ymin: -2, ymax: 2 };
    wireDataToggle(document.getElementById('pgatvCtxDataBtn'), document.getElementById('pgatvCtxDataPanel'));
    var EXS = {
      bias: { word: 'التحيز (widens bias)', heal: 'يتقلص التحيز / تنمو الموضوعية', rule: 'Peer Review Integrity ✓' },
      central: { word: 'يبطئ (slows efficiency)', heal: 'يسرّع / يعزّز الكفاءة', rule: 'Administrative Accountability ✓' },
      dumping: { word: 'تشتيت (scattering)', heal: 'توحيد / تركيز الأولويات', rule: 'Resource Preservation ✓' },
      source: { word: 'المجردة من التوثيق', heal: 'الموثّقة علمياً بالأدلة', rule: 'Academic Attribution ✓' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Heal "Peer Review Objectivity vs Bias" using the Antonym Toggle (1).', ar: 'صحّح جملة "التحكيم والتحيز" بتفعيل بديل النقيض (١).' },
        check: function () { return ex === 'bias' && neg === 1; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 12, b: 20 }); P.clear(); P.grid();
      var cur = EXS[ex] || EXS.bias;
      for (var i = 1; i <= 4; i++) {
        var bad = i === 2 && neg === 0;
        P.dot(i, bad ? -1.1 : 1.0, bad ? ROSE : TEAL, 6.5);
      }
      _set('pgatvCxWord', cur.word); _set('pgatvCxHeal', cur.heal); _set('pgatvCxRule', neg ? cur.rule : 'Contradictory Verb/Noun ✗');
      var d = document.getElementById('pgatvCtxDataDesc'), rw = document.getElementById('pgatvCtxDataRows');
      if (d) d.textContent = cur.word + ' fixed via antonym -> ' + cur.heal + '.';
      if (rw) renderDataRows(rw, [['Erroneous Slot', cur.word], ['Healing Replacement', cur.heal], ['Audit Status', neg ? 'Resolved ✓' : 'Fault Active ✗']]);
    }
    function upd() {
      ex = exEl.value; neg = parseInt(negEl.value, 10);
      _set('pgatvCxNegV', neg ? T('Fixed ✓', 'مصححة ✓') : T('Fault Exposed', 'مواضع الخلل'));
      redrawAll();
    }
    register(canvas, draw);
    if (exEl) exEl.addEventListener('change', upd);
    if (negEl) negEl.addEventListener('input', upd);
  })();

  /* 5. pgatv-odd-word: Methodological Categorizer */
  (function () {
    var canvas = document.getElementById('pgatvOddCanvas'); if (!canvas) return;
    var domEl = document.getElementById('pgatvOdDom'), vwEl = document.getElementById('pgatvOdView');
    var dom = (domEl && domEl.value) || 'stats', vw = parseInt((vwEl && vwEl.value) || 1, 10);
    var view = { xmin: -4, xmax: 4, ymin: -3, ymax: 3 };
    wireDataToggle(document.getElementById('pgatvOddDataBtn'), document.getElementById('pgatvOddDataPanel'));
    var DOMS = {
      stats: { rule: 'Measures of Central Tendency vs Qualitative Matrix', pick: 'مصفوفة مفاهيم (Outlier)', hook: 'نموذج إرشادي ← ثورة علمية' },
      logic: { rule: 'Logical Fallacies vs Valid Modus Ponens', pick: 'قياس الشرط السليم (Outlier)', hook: 'إبستمولوجيا ← نظرية المعرفة' },
      rhet: { rule: '3 Branches of Arabic Balagha vs Geology', pick: 'علم الجيولوجيا (Outlier)', hook: 'قرينة حالية ← دلالة السياق' },
      gram: { rule: 'Primary Research Works vs Folklore Myth', pick: 'أسطورة شفهية (Outlier)', hook: 'دورية محكمة ← تقويم الأقران' },
      sci: { rule: 'Research Integrity Guards vs Plagiarism', pick: 'الانتحال العلمي (Outlier)', hook: 'فرضية الصفر ← دحض إحصائي' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Switch Domain to "Formal Logic & Fallacies" in Outlier Check (1).', ar: 'حوّل المجال إلى "قواعد المنطق والمغالطات" في وضع استبعاد الشاذ (١).' },
        check: function () { return dom === 'logic' && vw === 1; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 12, b: 20 }); P.clear(); P.grid();
      var c = DOMS[dom] || DOMS.stats;
      P.circle(-1.2, 0, 1.9, INDIGO, 2.2);
      P.dot(2.3, 0, vw ? ROSE : TEAL, 6.5);
      _set('pgatvOdRule', c.rule); _set('pgatvOdPick', c.pick); _set('pgatvOdHook', c.hook);
      var vwLbl = vw ? 'Outlier Ejection (1)' : 'Closest Partner (0)';
      var d = document.getElementById('pgatvOddDataDesc'), rw = document.getElementById('pgatvOddDataRows');
      if (d) d.textContent = c.rule + ' [' + vwLbl + '] isolates ' + c.pick + '.';
      if (rw) renderDataRows(rw, [['Governing Rule', c.rule], ['Isolation Mode', vwLbl], ['Odd-One-Out', c.pick], ['Association Companion', c.hook]]);
    }
    function upd() {
      dom = domEl.value; vw = parseInt(vwEl.value, 10);
      _set('pgatvOdViewV', vw ? T('Outlier Ejection', 'عزل الشاذ') : T('Closest Partner', 'الارتباط الوثيق'));
      redrawAll();
    }
    register(canvas, draw);
    if (domEl) domEl.addEventListener('change', upd);
    if (vwEl) vwEl.addEventListener('input', upd);
  })();

  /* 6. pgatv-reading-comp: Research Claim Evidence Fence */
  (function () {
    var canvas = document.getElementById('pgatvReadCanvas'); if (!canvas) return;
    var vwEl = document.getElementById('pgatvRdView'), mEl = document.getElementById('pgatvRdMod');
    var vw = (vwEl && vwEl.value) || 'shift', mod = parseInt((mEl && mEl.value) || 1, 10);
    var view = { xmin: 0, xmax: 4, ymin: 0, ymax: 4 };
    wireDataToggle(document.getElementById('pgatvReadDataBtn'), document.getElementById('pgatvReadDataPanel'));
    var VWS = {
      shift: { own: 'رصد ارتباط إحصائي تحت قيد', lim: 'تعميم سببي مطلق غير مثبت', pass: 'Bounded Evidence ✓', fail: 'Caution: Confounder ✗' },
      limit: { own: 'طلاقة الذكاء قد تخفي هلوسة مرجعية', lim: 'منع كافة أدوات التلخيص قطعياً', pass: 'Balanced Qualification ✓', fail: 'Extreme Trap ✗' },
      paradox: { own: 'مكاسب التعلم التعاوني بعد ٦ أشهر', lim: 'فشل التلقين في الاختبارات كافة', pass: 'Horizon Qualified ✓', fail: 'Illicit Generalization ✗' },
      synth: { own: 'فقدان التنوع يضعف التمييز الدلالي', lim: 'اندثار الكتب الورقية نهائياً', pass: 'Scope True ✓', fail: 'Outside Claim ✗' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select "Scope & Limitations" with Qualifier Check (1) active.', ar: 'اختر "نطاق البحث وقيوده" مع تفعيل قيد الصياغة (١).' },
        check: function () { return vw === 'limit' && mod === 1; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 12, b: 20 }); P.clear(); P.grid();
      var s = VWS[vw] || VWS.shift;
      P.polygon([[0.7, 1.0], [3.3, 1.0], [3.3, 3.0], [0.7, 3.0]], 'rgba(225,29,72,0.08)', ROSE, 2);
      P.dot(mod ? 2.0 : 3.6, 2.0, mod ? TEAL : ROSE, 7);
      var ver = mod ? s.pass : s.fail;
      _set('pgatvRdOwn', s.own); _set('pgatvRdLim', s.lim); _set('pgatvRdVer', ver);
      var d = document.getElementById('pgatvReadDataDesc'), rw = document.getElementById('pgatvReadDataRows');
      if (d) d.textContent = 'Reading lens: ' + s.own + ' vs trap: ' + s.lim + ' [' + ver + ']';
      if (rw) renderDataRows(rw, [['Stated Author Scope', s.own], ['Out-of-Bounds Distractor', s.lim], ['Decision', ver]]);
    }
    function upd() {
      vw = vwEl.value; mod = parseInt(mEl.value, 10);
      _set('pgatvRdModV', mod ? T('Strict Modal Bound ✓', 'تقييد دقيق ✓') : T('Absolute Leap ✗', 'تعميم مرفوض ✗'));
      redrawAll();
    }
    register(canvas, draw);
    if (vwEl) vwEl.addEventListener('change', upd);
    if (mEl) mEl.addEventListener('input', upd);
  })();

  /* 7. pgatv-critical-arg: Negation Test & Causal Gap Bridge */
  (function () {
    var canvas = document.getElementById('pgatvCritCanvas'); if (!canvas) return;
    var tEl = document.getElementById('pgatvCrType'), nEl = document.getElementById('pgatvCrNeg');
    var tp = (tEl && tEl.value) || 'assume', neg = parseInt((nEl && nEl.value) || 1, 10);
    var view = { xmin: -3, xmax: 3, ymin: -2, ymax: 2 };
    wireDataToggle(document.getElementById('pgatvCritDataBtn'), document.getElementById('pgatvCritDataPanel'));
    var CRS = {
      assume: { lk: 'توفير مياه التبريد > ري الشتلات', pass: 'انهيار الاستنتاج (افتراض لازم ✓)', base: 'جسر الحجة متماسك', tr: 'خيار غير متصل يكرر معطى صريحاً' },
      weaken: { lk: 'إغلاق المكتبة ١١ م يفسر تراجع الرواد', pass: 'نقض العلاقة السببية للأسوار ✓', base: 'ادعاء السببية الأولي', tr: 'ألوان الأسوار لا تمس الفرضية' },
      strong: { lk: 'استبدال الاختبار الروتيني بمقابلات معمارية', pass: 'يفسر هبوط الأخطاء ٢٢٪ (نفي مؤيد) ✓', base: 'يفسر هبوط الأخطاء ٢٢٪ (نص أساسي)', tr: 'لون شهادات التخرج غير ذي صلة' },
      flaw: { lk: 'عدم دحض الفرضية لا يثبت صحتها', pass: 'مغالطة الاحتكام إلى الجهل (مفككة) ✓', base: 'مغالطة الاحتكام إلى الجهل (نص أساسي)', tr: 'عدم التمييز بين الارتباط والشخصنة' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Run the Negation Test (1) on "Necessary Assumption" to collapse the gap.', ar: 'نفّذ اختبار النفي (١) على "الافتراض الخفي" لترى انهيار الرابط المنطقي.' },
        check: function () { return tp === 'assume' && neg === 1; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 12, b: 20 }); P.clear(); P.grid();
      var item = CRS[tp] || CRS.assume;
      P.dot(-2.1, 0, TEAL, 6); P.dot(2.1, 0, ROSE, 6);
      if (neg) P.segment(-1.8, 0, 1.8, 0, ROSE, 2.4); else P.arrow(-1.8, 0, 1.8, 0, INDIGO, 2.8);
      var res = neg ? item.pass : item.base;
      var negLbl = neg ? 'Negated (Collapsed) ✓' : 'Baseline Argument';
      _set('pgatvCrLink', item.lk); _set('pgatvCrRes', res); _set('pgatvCrTrap', item.tr);
      var d = document.getElementById('pgatvCritDataDesc'), rw = document.getElementById('pgatvCritDataRows');
      if (d) d.textContent = item.lk + ' -> ' + res + ' [' + negLbl + ']';
      if (rw) renderDataRows(rw, [['Core Gap Link', item.lk], ['Logical Outcome', res], ['Negation Test', negLbl], ['Excluded Trap', item.tr]]);
    }
    function upd() {
      tp = tEl.value; neg = parseInt(nEl.value, 10);
      _set('pgatvCrNegV', neg ? T('Negated (Collapsed) ✓', 'نفي حاسم ✓') : T('Baseline Argument', 'النص الأصلي'));
      redrawAll();
    }
    register(canvas, draw);
    if (tEl) tEl.addEventListener('change', upd);
    if (nEl) nEl.addEventListener('input', upd);
  })();

  /* 8. pgatv-deduction: Quantified Syllogism Venn Inspector */
  (function () {
    var canvas = document.getElementById('pgatvDedCanvas'); if (!canvas) return;
    var rEl = document.getElementById('pgatvDdRule'), oEl = document.getElementById('pgatvDdOverlap');
    var rl = (rEl && rEl.value) || 'all_some', ov = parseInt((oEl && oEl.value) || 1, 10);
    var view = { xmin: -4, xmax: 4, ymin: -3, ymax: 3 };
    wireDataToggle(document.getElementById('pgatvDedDataBtn'), document.getElementById('pgatvDedDataPanel'));
    var RLS = {
      all_some: { v: 'بعض أ يمتلك ج (ملزم ١٠٠٪)', tr: 'جميع أ يمتلك ج (تعميم باطل)', k: 'الجزئية تقيد النتيجة دوماً' },
      some_some: { v: 'لا يوجد استنتاج حتمي بين الطرفين', tr: 'افتراض التداخل القطعي', k: 'جزئيتان لا تنتجان يقيناً' },
      contra: { v: '~ب يقتضي ~أ (المعاكس الإيجابي صحيح)', tr: 'ب يقتضي أ (عكس فاسد)', k: 'إذا أ ← ب فنفي ب يلزم نفي أ' },
      only: { v: 'كل ب يندرج تحت أ (لا العكس)', tr: 'مساواة الفئتين تلقائياً', k: 'فقط تقلب جهة الاحتواء' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Inspect "Contrapositive ~Q -> ~P" with Boundary Diagram ON (1).', ar: 'افحص قاعدة "المعاكس الإيجابي" مع رسم الحدود المنطقي (١).' },
        check: function () { return rl === 'contra' && ov === 1; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 12, b: 20 }); P.clear(); P.grid();
      var cur = RLS[rl] || RLS.all_some;
      P.circle(-0.8, 0, 1.7, TEAL, 2.2);
      P.circle(ov ? 0.8 : 2.3, 0, 1.4, ROSE, 2.2);
      _set('pgatvDdValid', cur.v); _set('pgatvDdTrap', cur.tr); _set('pgatvDdKey', cur.k);
      var ovLbl = ov ? 'Overlap Permitted (1)' : 'Disjoint Split (0)';
      var d = document.getElementById('pgatvDedDataDesc'), rw = document.getElementById('pgatvDedDataRows');
      if (d) d.textContent = cur.v + ' [' + ovLbl + '] | Trap: ' + cur.tr;
      if (rw) renderDataRows(rw, [['Valid Deduction', cur.v], ['Boundary Diagram', ovLbl], ['Classic Fallacy', cur.tr], ['Rule', cur.k]]);
    }
    function upd() {
      rl = rEl.value; ov = parseInt(oEl.value, 10);
      _set('pgatvDdOverlapV', ov ? T('Overlap Permitted', 'تقاطع جائز') : T('Disjoint Split', 'انفصال كامل'));
      redrawAll();
    }
    register(canvas, draw);
    if (rEl) rEl.addEventListener('change', upd);
    if (oEl) oEl.addEventListener('input', upd);
  })();
})(window.CSExplorerKit);
