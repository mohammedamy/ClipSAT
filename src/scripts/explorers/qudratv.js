/* Square-lattice interactive explorers for /qudratv/ & /ar/qudratv/ (Saudi GAT Verbal — القدرات العامة اللفظي). */
(function (K) {
  'use strict';
  if (!K) return;
  var Plot = K.Plot, redrawAll = K.redrawAll, wireDataToggle = K.wireDataToggle,
      renderDataRows = K.renderDataRows, attachChallenge = K.attachChallenge, _set = K._set;
  var T = K.t || function (en) { return en; };
  var INK, INDIGO, INDIGO2, AMBER, AMBER2, LINE, MUTED, PAPER, WHITE, AXIS, TEAL, ROSE, GREEN;
  function _colors() {
    var c = K.colors();
    INK = c.INK; INDIGO = c.INDIGO; INDIGO2 = c.INDIGO2; AMBER = c.AMBER; AMBER2 = c.AMBER2;
    LINE = c.LINE; MUTED = c.MUTED; PAPER = c.PAPER; WHITE = c.WHITE;
    AXIS = c.AXIS; TEAL = c.TEAL; ROSE = c.ROSE; GREEN = c.GREEN;
  }
  _colors();
  function register(canvas, drawFn) {
    K.register(canvas, function () { _colors(); return drawFn.apply(this, arguments); });
  }

  /* 1. qudv-about: Verbal Pacing & Qiyas Scaled Curve */
  (function () {
    var canvas = document.getElementById('qudvAboutCanvas'); if (!canvas) return;
    var rateEl = document.getElementById('qudvAboutRate'), accEl = document.getElementById('qudvAboutAcc');
    var rate = parseFloat((rateEl && rateEl.value) || 35), acc = parseFloat((accEl && accEl.value) || 84);
    var view = { xmin: 20, xmax: 100, ymin: 45, ymax: 102 };
    wireDataToggle(document.getElementById('qudvAboutDataBtn'), document.getElementById('qudvAboutDataPanel'));

    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Tune rapid lexical pace and verbal accuracy so Passage Time Reserve >= 25 min and Scaled Score >= 90.', ar: 'اضبط وتيرة المفردات ودقتك ليبلغ زمن المقروء ٢٥ د فأكثر والدرجة ٩٠+.' },
        check: function () { return ((3720 - 42 * rate) / 60) >= 25 && (50 + 0.5 * acc) >= 90; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      var passMin = Math.max(4, (3720 - 42 * rate) / 60);
      var sc = Math.min(100, Math.round(50 + 0.5 * acc));
      P.curve(function (x) { return 50 + 0.5 * x; }, TEAL, 2.4);
      P.hline(90, AMBER2, [4, 4]);
      P.dot(acc, sc, INDIGO, 6);
      P.label(acc, Math.max(52, sc - 7), '(' + acc + '%, ' + sc + ')', INK, 'center');
      var tier = sc >= 90 ? T('Top 5% National Rank', 'نخبة ٥٪ وطنية') : (sc >= 80 ? T('Competitive Scholarship Tier', 'مستوى تنافسي قوي') : T('Build Speed Reserve', 'عزز سرعة القراءة'));
      _set('qudvAboutPassMin', passMin.toFixed(1) + ' min');
      _set('qudvAboutScale', sc + ' / 100');
      _set('qudvAboutTier', tier);
      var d = document.getElementById('qudvAboutDataDesc'), rw = document.getElementById('qudvAboutDataRows');
      if (d) d.textContent = 'Pace ' + rate + ' s/item reserves ' + passMin.toFixed(1) + ' min for reading comprehension; accuracy ' + acc + '% yields ' + sc + '.';
      if (rw) renderDataRows(rw, [['Lexical Speed (42 items)', rate + ' sec/Q'], ['Passage Reserve (23 items)', passMin.toFixed(1) + ' min'], ['Projected Qiyas Verbal Score', sc + ' / 100']]);
    }
    function upd() {
      rate = parseFloat(rateEl.value); acc = parseFloat(accEl.value);
      _set('qudvAboutRateV', rate + ' s/Q'); _set('qudvAboutAccV', acc + '%');
      redrawAll();
    }
    register(canvas, draw);
    if (rateEl) rateEl.addEventListener('input', upd);
    if (accEl) accEl.addEventListener('input', upd);
  })();

  /* 2. qudv-analogies: Bridge Direction & Match Inspector */
  (function () {
    var canvas = document.getElementById('qudvAnalogyCanvas'); if (!canvas) return;
    var catEl = document.getElementById('qudvAnCat'), dirEl = document.getElementById('qudvAnDir');
    var cat = (catEl && catEl.value) || 'part_whole', dir = parseInt((dirEl && dirEl.value) || 1, 10);
    var view = { xmin: -5, xmax: 5, ymin: -3, ymax: 3 };
    wireDataToggle(document.getElementById('qudvAnalogyDataBtn'), document.getElementById('qudvAnalogyDataPanel'));
    var BANK = {
      part_whole: { stem: 'غُصْن : شَجَرَة', bridge: 'A is part of B', match: 'صَفْحَة : كِتَاب', trap: 'كِتَاب : صَفْحَة' },
      cause_eff: { stem: 'اِجْتِهَاد : تَفَوُّق', bridge: 'A causes outcome B', match: 'بَرْق : رَعْد', trap: 'رَعْد : بَرْق' },
      tool_fn: { stem: 'مِجْهَر : تَكْبِير', bridge: 'Tool A performs action B', match: 'مِيزَان : وَزْن', trap: 'وَزْن : مِيزَان' },
      gradation: { stem: 'اِبْتِسَامَة : قَهْقَهَة', bridge: 'A intensifies to B', match: 'نَسِيم : عَاصِفَة', trap: 'عَاصِفَة : نَسِيم' },
      covering: { stem: 'صُوف : خَرُوف', bridge: 'Covering A coats creature B', match: 'وَبَر : جَمَل', trap: 'جَمَل : وَبَر' },
      antonym: { stem: 'إِيثَار : أَثَرَة', bridge: 'A opposes meaning of B', match: 'سَخَاء : إِمْسَاك', trap: 'سَخَاء : كَرَم' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select "Cause -> Effect" with Forward Direction (1) aligned cleanly.', ar: 'اختر "السبب والنتيجة" مع اتجاه السهم الصحيح (١).' },
        check: function () { return cat === 'cause_eff' && dir === 1; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 12, b: 20 }); P.clear(); P.grid();
      var item = BANK[cat] || BANK.part_whole;
      P.dot(-3, 1.2, TEAL, 6); P.dot(3, 1.2, INDIGO, 6);
      if (dir === 1) { P.arrow(-2.6, 1.2, 2.6, 1.2, TEAL, 3); P.label(0, 1.85, 'A → B (Locked)', TEAL, 'center'); }
      else { P.arrow(2.6, 1.2, -2.6, 1.2, ROSE, 3); P.label(0, 1.85, 'B → A REVERSED TRAP!', ROSE, 'center'); }
      P.segment(-3.5, -1.2, 3.5, -1.2, AMBER2, 2);
      P.label(0, -0.5, dir === 1 ? item.match : item.trap, INK, 'center');
      _set('qudvAnStem', item.stem);
      _set('qudvAnBridge', item.bridge);
      _set('qudvAnMatch', dir === 1 ? item.match : item.trap + ' (Trap)');
      var d = document.getElementById('qudvAnalogyDataDesc'), rw = document.getElementById('qudvAnalogyDataRows');
      if (d) d.textContent = 'Analogy stem ' + item.stem + '; direction=' + (dir === 1 ? 'Forward A->B' : 'Reversed B->A');
      if (rw) renderDataRows(rw, [['Stem Pair', item.stem], ['Bridge Rule', item.bridge], ['Valid Match', item.match], ['Trap Preview', item.trap]]);
    }
    function upd() {
      cat = catEl.value; dir = parseInt(dirEl.value, 10);
      _set('qudvAnDirV', dir === 1 ? T('Forward A → B', 'طردي أ ← ب') : T('Reversed Trap', 'عكسي (مصيدة)'));
      redrawAll();
    }
    register(canvas, draw);
    if (catEl) catEl.addEventListener('change', upd);
    if (dirEl) dirEl.addEventListener('input', upd);
  })();

  /* 3. qudv-completion: Clause Polarity Balancer */
  (function () {
    var canvas = document.getElementById('qudvCompCanvas'); if (!canvas) return;
    var pivEl = document.getElementById('qudvCompPivot'), s1El = document.getElementById('qudvCompS1');
    var piv = parseInt((pivEl && pivEl.value) || 1, 10), s1 = parseInt((s1El && s1El.value) || 1, 10);
    var view = { xmin: -3, xmax: 3, ymin: -2, ymax: 2 };
    wireDataToggle(document.getElementById('qudvCompDataBtn'), document.getElementById('qudvCompDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Switch Connector to Contrast (-1) with Positive Clause 1 (+1) so Blank 2 requires Opposite (-1).', ar: 'اضبط أداة الربط للاستدراك (-١) والشطر الأول (+) لتكتشف انعكاس الفراغ الثاني.' },
        check: function () { return piv === -1 && s1 === 1; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 12, b: 20 }); P.clear(); P.grid();
      var s2 = piv * s1;
      P.dot(-1.6, s1, s1 > 0 ? TEAL : ROSE, 7); P.label(-1.6, s1 + 0.35, 'Blank 1: ' + (s1 > 0 ? '(+)' : '(-)'), INK, 'center');
      P.dot(1.6, s2, s2 > 0 ? TEAL : AMBER2, 7); P.label(1.6, s2 + 0.35, 'Blank 2: ' + (s2 > 0 ? '(+)' : '(-)'), INK, 'center');
      P.arrow(-1.2, s1, 1.2, s2, piv > 0 ? TEAL : INDIGO, 2.5);
      _set('qudvCompRule', piv > 0 ? T('Parallel Continuation (+ × +)', 'استمرار وتوافق') : T('Contrast Pivot (بيد أن / غير أن)', 'استدراك ومقابلة'));
      _set('qudvCompNeed', s2 > 0 ? T('Positive Term (+)', 'لفظ إيجابي (+)') : T('Contrasting Negative (-)', 'لفظ مقابل سلبي (-)'));
      _set('qudvCompEx', piv < 0 ? 'محدودية الإمكانات ... نتائج باهرة' : 'التخطيط السليم ... تحقيق الأهداف');
      var d = document.getElementById('qudvCompDataDesc'), rw = document.getElementById('qudvCompDataRows');
      if (d) d.textContent = 'Clause 1 sign ' + s1 + ' multiplied by pivot ' + piv + ' sets Blank 2 target sign ' + s2 + '.';
      if (rw) renderDataRows(rw, [['Clause 1 Tone', s1 > 0 ? '+ Constructive' : '- Adverse'], ['Pivot Operator', piv > 0 ? '× (+1) Parallel' : '× (-1) Contrast'], ['Required Blank 2', s2 > 0 ? 'Positive' : 'Opposite']]);
    }
    function upd() {
      piv = parseInt(pivEl.value, 10); s1 = parseInt(s1El.value, 10);
      _set('qudvCompS1V', s1 > 0 ? '+' : '−');
      redrawAll();
    }
    register(canvas, draw);
    if (pivEl) pivEl.addEventListener('change', upd);
    if (s1El) s1El.addEventListener('input', upd);
  })();

  /* 4. qudv-context-error: Antonym Swap Recovery */
  (function () {
    var canvas = document.getElementById('qudvCtxCanvas'); if (!canvas) return;
    var caseEl = document.getElementById('qudvCtxCase'), flipEl = document.getElementById('qudvCtxFlip');
    var cid = parseInt((caseEl && caseEl.value) || 1, 10), flip = parseInt((flipEl && flipEl.value) || 0, 10);
    var view = { xmin: 0, xmax: 5, ymin: -2, ymax: 2 };
    wireDataToggle(document.getElementById('qudvCtxDataBtn'), document.getElementById('qudvCtxDataPanel'));
    var CASES = [
      { target: 'الصديق (Friend)', fix: 'العدو (Enemy)', pts: [1, 1, -1.2, 1] },
      { target: 'يعيق (Obstructs)', fix: 'يحفظ / يدعم', pts: [1, -1.2, 1, 1] },
      { target: 'النشيطة (Active)', fix: 'الكسلان / الخامل', pts: [1, 1, 1, -1.2] },
      { target: 'تواضعاً (Humility)', fix: 'غروراً / كبراً', pts: [-1.2, 1, 1, 1] }
    ];
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Flip Toggle = 1 on Case 2 to heal the broken negative slot into +1 consistency.', ar: 'فعّل البديل المضاد (١) في الحالة ٢ لاستعادة توازن السياق.' },
        check: function () { return cid === 2 && flip === 1; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 12, b: 20 }); P.clear(); P.grid();
      var c = CASES[(cid - 1) % 4];
      for (var k = 0; k < 4; k++) {
        var val = (c.pts[k] < 0 && flip === 1) ? 1 : c.pts[k];
        P.dot(k + 1, val, val < 0 ? ROSE : TEAL, 7);
        P.label(k + 1, val + (val < 0 ? -0.35 : 0.32), 'W' + (k + 1), INK, 'center');
      }
      _set('qudvCtxTarget', c.target);
      _set('qudvCtxFix', c.fix);
      _set('qudvCtxStatus', flip === 1 ? T('Coherent Restored ✓', 'التئم المعنى ✓') : T('Contextual Fracture ✗', 'كلمة شاذة ✗'));
      var d = document.getElementById('qudvCtxDataDesc'), rw = document.getElementById('qudvCtxDataRows');
      if (d) d.textContent = 'Case ' + cid + ' flags ' + c.target + '; antonym swap -> ' + c.fix + '.';
      if (rw) renderDataRows(rw, [['Flagged Term', c.target], ['Healing Antonym', c.fix], ['Status', flip === 1 ? 'Valid' : 'Contradictory']]);
    }
    function upd() {
      cid = parseInt(caseEl.value, 10); flip = parseInt(flipEl.value, 10);
      _set('qudvCtxCaseV', 'Case #' + cid);
      _set('qudvCtxFlipV', flip === 1 ? T('Healed (Antonym)', 'تصحيح بالضد') : T('Raw Anomaly', 'نص مكسور'));
      redrawAll();
    }
    register(canvas, draw);
    if (caseEl) caseEl.addEventListener('input', upd);
    if (flipEl) flipEl.addEventListener('input', upd);
  })();

  /* 5. qudv-odd-word: Taxonomy Trio & Outlier */
  (function () {
    var canvas = document.getElementById('qudvOddCanvas'); if (!canvas) return;
    var setEl = document.getElementById('qudvOddSet'), stEl = document.getElementById('qudvOddStrict');
    var setKey = (setEl && setEl.value) || 'birds', st = parseInt((stEl && stEl.value) || 2, 10);
    var view = { xmin: -4, xmax: 4, ymin: -3, ymax: 3 };
    wireDataToggle(document.getElementById('qudvOddDataBtn'), document.getElementById('qudvOddDataPanel'));
    var SETS = {
      birds: { trio: 'صقر، نسر، بومة', out: 'حمامة', why: 'الجوارح مقابل غير الجارح' },
      months: { trio: 'محرم، صفر، رجب', out: 'نيسان', why: 'الأشهر الهجرية مقابل الشمسية' },
      traits: { trio: 'كرم، جود، سخاء', out: 'شُحّ', why: 'السخاء مقابل البخل الشديد' },
      literary: { trio: 'قصة، رواية، مسرحية', out: 'قصيدة', why: 'الفنون النثرية مقابل الشعر' },
      metals: { trio: 'ذهب، فضة، نحاس', out: 'ماس', why: 'فلزات معدنية مقابل حجر كريم' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select "Lunar Hijri Months" at Narrow Taxonomy Level (2) to eject Nisan.', ar: 'اختر الأشهر الهجرية عند الدائرة الضيقة (٢) لعزل شهر نيسان.' },
        check: function () { return setKey === 'months' && st === 2; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 12, b: 20 }); P.clear(); P.grid();
      var cur = SETS[setKey] || SETS.birds;
      P.circle(-1.2, 0, st === 2 ? 1.8 : 2.5, TEAL, 2.2);
      P.dot(-1.7, 0.5, TEAL, 5); P.dot(-0.7, 0.5, TEAL, 5); P.dot(-1.2, -0.6, TEAL, 5);
      P.dot(2.4, 0, ROSE, 6.5); P.label(2.4, 0.65, cur.out, ROSE, 'center');
      P.label(-1.2, 2.2, cur.trio, TEAL, 'center');
      _set('qudvOddTrio', cur.trio);
      _set('qudvOddOut', cur.out);
      _set('qudvOddWhy', cur.why);
      var scopeLbl = st === 2 ? 'Narrow Rule (2)' : 'Broad Theme (1)';
      var d = document.getElementById('qudvOddDataDesc'), rw = document.getElementById('qudvOddDataRows');
      if (d) d.textContent = 'Cohesive trio (' + cur.trio + ') isolates outlier (' + cur.out + ') [' + scopeLbl + '].';
      if (rw) renderDataRows(rw, [['Cohesive Trio', cur.trio], ['Excluded Outlier', cur.out], ['Rule', cur.why], ['Taxonomy Scope', scopeLbl]]);
    }
    function upd() {
      setKey = setEl.value; st = parseInt(stEl.value, 10);
      _set('qudvOddStrictV', st === 2 ? T('Narrow Rule', 'تصنيف ضيق') : T('Broad Theme', 'مجال عام'));
      redrawAll();
    }
    register(canvas, draw);
    if (setEl) setEl.addEventListener('change', upd);
    if (stEl) stEl.addEventListener('input', upd);
  })();

  /* 6. qudv-reading-comp: Evidence Scope & Question Lens */
  (function () {
    var canvas = document.getElementById('qudvReadCanvas'); if (!canvas) return;
    var modeEl = document.getElementById('qudvReadMode'), scEl = document.getElementById('qudvReadScope');
    var mode = (modeEl && modeEl.value) || 'title', sc = parseInt((scEl && scEl.value) || 2, 10);
    var view = { xmin: 0, xmax: 4, ymin: 0, ymax: 4 };
    wireDataToggle(document.getElementById('qudvReadDataBtn'), document.getElementById('qudvReadDataPanel'));
    var MODES = {
      title: { ex: 'أهمية الشعاب المرجانية وتهديداتها', pick: sc === 2 ? 'جامع لكل الفقرات' : (sc === 1 ? 'جزئي ناقص' : 'تعميم زائد'), v: sc === 2 ? 'Valid Title ✓' : 'Eliminate ✗' },
      link: { ex: 'إذ تخفف التبخر وتحافظ على الرطوبة', pick: 'علاقة تعليل وسبب', v: 'Causal Link ✓' },
      pronoun: { ex: 'يعود الضمير (ها) في يهددها', pick: 'الشعاب المرجانية', v: 'Grammatical Match ✓' },
      quantifier: { ex: 'ربع الكائنات مقابل كل الكائنات', pick: sc === 2 ? 'مقيد بنسبة ٢٥٪' : 'فخ التعميم المطلق', v: sc === 2 ? 'Bounded ✓' : 'Absolute Trap ✗' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select "Quantifier Bounds" with Scope Span = 2 to avoid extreme distractors.', ar: 'اختر قيود الألفاظ عند النطاق (٢) لتجنب فخ التعميم المطلق.' },
        check: function () { return mode === 'quantifier' && sc === 2; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 12, b: 20 }); P.clear(); P.grid();
      var m = MODES[mode] || MODES.title;
      P.polygon([[0.6, 1.1], [3.4, 1.1], [3.4, 2.9], [0.6, 2.9]], 'rgba(13,148,136,0.12)', TEAL, 2);
      P.dot(sc, 2.0, sc === 2 ? TEAL : ROSE, 7);
      P.label(2, 3.25, m.ex, INK, 'center');
      _set('qudvReadEx', m.ex); _set('qudvReadPick', m.pick); _set('qudvReadVerdict', m.v);
      var d = document.getElementById('qudvReadDataDesc'), rw = document.getElementById('qudvReadDataRows');
      if (d) d.textContent = 'Reading lens ' + mode + ' at scope ' + sc + ' -> ' + m.v + '.';
      if (rw) renderDataRows(rw, [['Target Excerpt', m.ex], ['Evidence Finding', m.pick], ['Qiyas Verdict', m.v]]);
    }
    function upd() {
      mode = modeEl.value; sc = parseInt(scEl.value, 10);
      _set('qudvReadScopeV', sc === 2 ? T('Bounded ✓', 'نطاق مطابق') : (sc === 1 ? T('Too Narrow', 'ضيق ناقص') : T('Overbroad', 'مبالغ عام')));
      redrawAll();
    }
    register(canvas, draw);
    if (modeEl) modeEl.addEventListener('change', upd);
    if (scEl) scEl.addEventListener('input', upd);
  })();

  /* 7. qudv-centuries-dates: Exact Year -> Century & Decade Mapper */
  (function () {
    var canvas = document.getElementById('qudvCentCanvas'); if (!canvas) return;
    var yEl = document.getElementById('qudvCentYear'), sEl = document.getElementById('qudvCentSpan');
    var yr = parseInt((yEl && yEl.value) || 1400, 10), sp = parseInt((sEl && sEl.value) || 47, 10);
    var view = { xmin: 0, xmax: 100, ymin: 0, ymax: 10 };
    wireDataToggle(document.getElementById('qudvCentDataBtn'), document.getElementById('qudvCentDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Test an exact -00 milestone year (like 1400) where the century stops BEFORE incrementing by 1.', ar: 'اختبر سنة منتهية بصفرين (مثل ١٤٠٠) لتثبيت قاعدة عدم إضافة ١ للقرن.' },
        check: function () { return yr % 100 === 0; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 28, r: 16, t: 12, b: 22 }); P.clear(); P.grid();
      var rem = yr % 100;
      var cent = rem === 0 ? Math.floor(yr / 100) : Math.floor(yr / 100) + 1;
      var dec = rem === 0 ? 10 : Math.floor((rem - 1) / 10) + 1;
      var posX = rem === 0 ? 100 : rem;
      var phase = posX <= 33 ? T('Early Third (الأوائل)', 'الأوائل (مطلع القرن)') : (posX <= 66 ? T('Mid Century (الأواسط)', 'الأواسط') : T('Late Third (الأواخر)', 'الأواخر (الختام)'));
      P.segment(0, 5, 100, 5, AXIS, 3);
      P.dot(posX, 5, TEAL, 7); P.label(posX, 6.4, yr + ' → C' + cent, TEAL, 'center');
      _set('qudvCentNum', 'القرن ' + cent + ' (Century ' + cent + ')');
      _set('qudvCentDec', 'العقد ' + dec + ' (Decade ' + dec + ')');
      _set('qudvCentPhase', phase + ' | +' + sp + 'y=' + (yr + sp));
      var d = document.getElementById('qudvCentDataDesc'), rw = document.getElementById('qudvCentDataRows');
      if (d) d.textContent = 'Year ' + yr + ' sits in Century ' + cent + ', Decade ' + dec + ' (' + phase + ').';
      if (rw) renderDataRows(rw, [['Input Year', String(yr)], ['Century', String(cent)], ['Decade (within Century)', String(dec)], ['Spanned End Year', String(yr + sp)]]);
    }
    function upd() {
      yr = parseInt(yEl.value, 10); sp = parseInt(sEl.value, 10);
      _set('qudvCentYearV', String(yr)); _set('qudvCentSpanV', '+' + sp + ' yrs');
      redrawAll();
    }
    register(canvas, draw);
    if (yEl) yEl.addEventListener('input', upd);
    if (sEl) sEl.addEventListener('input', upd);
  })();

  /* 8. qudv-verbal-review: Trap Prevention & Full Paper Predictor */
  (function () {
    var canvas = document.getElementById('qudvRevCanvas'); if (!canvas) return;
    var tEl = document.getElementById('qudvRevTraps'), pEl = document.getElementById('qudvRevPass');
    var traps = parseInt((tEl && tEl.value) || 3, 10), passRate = parseInt((pEl && pEl.value) || 100, 10);
    var view = { xmin: 0, xmax: 4, ymin: 50, ymax: 102 };
    wireDataToggle(document.getElementById('qudvRevDataBtn'), document.getElementById('qudvRevDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Enable all 4 pre-submit Trap Filters and 100% Answer Completion to project 96/100.', ar: 'فعّل فلاتر المصائد الأربعة كاملة وإتمام الإجابات ١٠٠٪ للوصول إلى ٩٦/١٠٠.' },
        check: function () { return traps === 4 && passRate === 100; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 16, t: 12, b: 22 }); P.clear(); P.grid();
      var pct = Math.min(96, Math.round((64 + traps * 7) * (passRate / 100)));
      var sc = Math.min(100, Math.round(50 + pct * 0.48));
      P.curve(function (x) { return Math.min(100, 50 + (64 + x * 7) * 0.48); }, TEAL, 2.4);
      P.dot(traps, sc, AMBER2, 6.5);
      _set('qudvRevRaw', pct + '%'); _set('qudvRevScale', sc + ' / 100');
      _set('qudvRevTip', traps === 4 ? T('All 4 Traps Blocked ✓', 'حماية كاملة من المصائد ✓') : T('Enable Reverse + Scope Filter', 'فعّل فحص الاتجاه والنطاق'));
      var d = document.getElementById('qudvRevDataDesc'), rw = document.getElementById('qudvRevDataRows');
      if (d) d.textContent = traps + ' active filters at ' + passRate + '% completion yield ' + pct + '% accuracy -> Qiyas ' + sc + '/100.';
      if (rw) renderDataRows(rw, [['Active Trap Filters', traps + ' / 4'], ['Question Completion', passRate + '%'], ['Projected Accuracy', pct + '%'], ['Qiyas Verbal Estimate', sc + ' / 100']]);
    }
    function upd() {
      traps = parseInt(tEl.value, 10); passRate = parseInt(pEl.value, 10);
      _set('qudvRevTrapsV', traps + ' / 4'); _set('qudvRevPassV', passRate + '%');
      redrawAll();
    }
    register(canvas, draw);
    if (tEl) tEl.addEventListener('input', upd);
    if (pEl) pEl.addEventListener('input', upd);
  })();
})(window.CSExplorerKit);
