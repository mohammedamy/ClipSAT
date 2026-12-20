/* Square-lattice interactive explorers for /satrw/ & /ar/satrw/ (Digital SAT Reading & Writing). */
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

  /* 1. satrw-about: Adaptive Module 1 -> Module 2 Routing & Scale Simulator */
  (function () {
    var canvas = document.getElementById('satrwAboutCanvas'); if (!canvas) return;
    var passEl = document.getElementById('satrwAbPass'), m1El = document.getElementById('satrwAbM1');
    var passMode = (passEl && passEl.value) || 'conventions_first';
    var m1 = parseInt((m1El && m1El.value) || '21', 10);
    var view = { xmin: 0, xmax: 28, ymin: 200, ymax: 820 };
    wireDataToggle(document.getElementById('satrwAboutCanvasDataBtn'), document.getElementById('satrwAboutCanvasDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Reach Upper Module 2 (>= 17/27) with Conventions First pacing to unlock >= 650 scale and 3.2 min review reserve.', ar: 'حقّق ١٧/٢٧ فأكثر مع ترتيب القواعد أولاً لفتح الوحدة الثانية المتقدمة وتوفير ٣.٢ دقيقة للمراجعة.' },
        check: function () { return passMode === 'conventions_first' && m1 >= 17; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 38, r: 14, t: 14, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return Math.min(800, 200 + 22 * x); }, INDIGO, 2.3);
      P.curve(function (x) { return Math.min(620, 200 + 14 * x); }, AMBER2, 1.8);
      var upper = m1 >= 17;
      var sc = upper ? Math.min(800, Math.round(230 + 21.8 * m1)) : Math.min(610, Math.round(200 + 13.8 * m1));
      P.hline(620, TEAL, [4, 4]);
      P.dot(m1, sc, upper ? TEAL : ROSE, 7);
      P.label(Math.max(4, Math.min(22, m1)), sc + 28, sc + ' / 800', INK, 'center');
      _set('satrwAbTier', upper ? T('Upper Module 2 (700–800 Open)', 'المسار المتقدم (٢٠٠–٨٠٠ مفتوحة)') : T('Lower Module 2 (~620 Ceiling)', 'المسار الأساسي (سقف ~٦٢٠)'));
      _set('satrwAbScale', '~' + sc + ' / 800');
      _set('satrwAbSave', passMode === 'conventions_first' ? T('3.2 min spared ✓', 'فائض ٣.٢ د ✓') : T('0.8 min tight', 'وقت ضيق ٠.٨ د'));
      var d = document.getElementById('satrwAboutCanvasDataDesc'), rw = document.getElementById('satrwAboutCanvasDataRows');
      if (d) d.textContent = 'Module 1 raw ' + m1 + '/27 triggers ' + (upper ? 'Upper' : 'Lower') + ' Module 2 (~' + sc + ').';
      if (rw) renderDataRows(rw, [['Module 1 Raw', m1 + ' / 27'], ['Adaptive Branch', upper ? 'Upper Module 2' : 'Baseline Module 2'], ['Projected Scale', sc + ' / 800'], ['Review Reserve', passMode === 'conventions_first' ? '3.2 min' : '0.8 min']]);
    }
    function upd() {
      passMode = passEl ? passEl.value : 'conventions_first';
      m1 = parseInt(m1El ? m1El.value : '21', 10);
      _set('satrwAbM1V', m1 + ' / 27');
      redrawAll();
    }
    register(canvas, draw);
    if (passEl) passEl.addEventListener('change', upd);
    if (m1El) m1El.addEventListener('input', upd);
  })();

  /* 2. satrw-words-context: Words-in-Context Polarity & Precision */
  (function () {
    var canvas = document.getElementById('satrwVocCanvas'); if (!canvas) return;
    var relEl = document.getElementById('satrwVocRel'), degEl = document.getElementById('satrwVocDeg');
    var rel = (relEl && relEl.value) || 'contrast', deg = parseInt((degEl && degEl.value) || '2', 10);
    var view = { xmin: -3, xmax: 3, ymin: -1, ymax: 4, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('satrwVocCanvasDataBtn'), document.getElementById('satrwVocCanvasDataPanel'));
    var CASES = {
      contrast: { x: -2.0, col: ROSE, pred: 'unexpected / conflicting', key: 'incongruous / diverge ✓', trap: 'harmonious ✗' },
      confirm:  { x: 2.0, col: TEAL, pred: 'back up / confirm', key: 'corroborate / vindicate ✓', trap: 'invalidate ✗' },
      scarce:   { x: -1.4, col: INDIGO, pred: 'rare / scattered', key: 'sporadic / ephemeral ✓', trap: 'ubiquitous / perpetual ✗' },
      ease:     { x: 1.5, col: AMBER2, pred: 'lessen harm / improve', key: 'mitigate / ameliorate ✓', trap: 'exacerbate ✗' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select Scarcity Clue with Precision Match = 3 to distinguish "sporadic" from over-stated traps.', ar: 'اختر مؤشر الندرة مع مستوى الدقة ٣ لتمييز لفظ متفرق (sporadic) عن المشتتات.' },
        check: function () { return rel === 'scarce' && deg === 3; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 28, r: 16, t: 14, b: 22 }); P.clear(); P.grid();
      var c = CASES[rel] || CASES.contrast;
      P.arrow(0, 0, c.x, deg, c.col, 2.6);
      P.dot(c.x, deg, c.col, 7);
      P.label(c.x, Math.min(3.5, deg + 0.35), 'Match: ' + deg + '/3', INK, 'center');
      _set('satrwVocPred', c.pred); _set('satrwVocKey', c.key); _set('satrwVocTrap', c.trap);
      var d = document.getElementById('satrwVocCanvasDataDesc'), rw = document.getElementById('satrwVocCanvasDataRows');
      if (d) d.textContent = 'Clue polarity vector (' + c.x + ', +' + deg + ') selects ' + c.key + '.';
      if (rw) renderDataRows(rw, [['Clue Polarity', c.x > 0 ? 'Positive / Confirming' : 'Restrictive / Contrast'], ['Own Prediction', c.pred], ['SAT Precision Key', c.key], ['Trap Rejected', c.trap]]);
    }
    function upd() {
      rel = relEl ? relEl.value : 'contrast'; deg = parseInt(degEl ? degEl.value : '2', 10);
      _set('satrwVocDegV', deg === 3 ? T('Exact Fit', 'تطابق تام') : (deg === 2 ? T('Calibrated', 'دقيق') : T('Loose', 'عام')));
      redrawAll();
    }
    register(canvas, draw);
    if (relEl) relEl.addEventListener('change', upd);
    if (degEl) degEl.addEventListener('input', upd);
  })();

  /* 3. satrw-structure-purpose: Rhetorical Move & Two-Text Matrix */
  (function () {
    var canvas = document.getElementById('satrwStrCanvas'); if (!canvas) return;
    var modeEl = document.getElementById('satrwStrMode'), scEl = document.getElementById('satrwStrScope');
    var mode = (modeEl && modeEl.value) || 'refute', sc = parseInt((scEl && scEl.value) || '1', 10);
    var view = { xmin: -3, xmax: 3, ymin: -2, ymax: 3, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('satrwStrCanvasDataBtn'), document.getElementById('satrwStrCanvasDataPanel'));
    var MAP = {
      refute:  { role: 'Challenges common consensus', link: 'Pivot "However/Instead"', bad: 'Summarizes unrelated history', pt: [-1.5, 2.0] },
      concede: { role: 'Qualifies scope boundary', link: 'Pivot "Still/Only where"', bad: 'Dismisses entire study', pt: [0.2, 1.8] },
      method:  { role: 'Refines Text 1 causal explanation', link: 'Text 2 accepts obs, alters cause', bad: 'Calls Text 1 data fabricated', pt: [1.6, 1.5] },
      example: { role: 'Illustrates abstract thesis', link: 'Cue "For instance"', bad: 'Introduces brand new debate', pt: [-0.4, 2.1] }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select "Text 1 Observation vs Text 2 Cause" at Local Nuance = 2 to see partial agreement without total rejection.', ar: 'اختر نمط مقارنة النصين عند مستوى التفصيل ٢ لملاحظة الموافقة الجزئية مع اختلاف السبب.' },
        check: function () { return mode === 'method' && sc === 2; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 14, t: 14, b: 22 }); P.clear(); P.grid();
      var m = MAP[mode] || MAP.refute;
      P.dot(-1.6, 0.5, INDIGO, 7); P.label(-1.6, -0.1, 'Setup / T1', INK, 'center');
      P.dot(m.pt[0], m.pt[1], TEAL, 7); P.label(m.pt[0], m.pt[1] + 0.35, 'Target Role', INK, 'center');
      P.arrow(-1.6, 0.5, m.pt[0], m.pt[1], sc === 2 ? AMBER2 : INDIGO, 2.4);
      _set('satrwStrRole', m.role); _set('satrwStrLink', m.link); _set('satrwStrBad', m.bad);
      var d = document.getElementById('satrwStrCanvasDataDesc'), rw = document.getElementById('satrwStrCanvasDataRows');
      if (d) d.textContent = 'Move "' + mode + '" maps structural transition toward: ' + m.role + '.';
      if (rw) renderDataRows(rw, [['Structural Pattern', mode], ['Primary Action', m.role], ['Cue Bridge', m.link], ['Excluded Distractor', m.bad]]);
    }
    function upd() {
      mode = modeEl ? modeEl.value : 'refute'; sc = parseInt(scEl ? scEl.value : '1', 10);
      _set('satrwStrScopeV', sc === 2 ? T('Local Nuance', 'تفصيل موضعي') : T('Macro View', 'نظرة شاملة'));
      redrawAll();
    }
    register(canvas, draw);
    if (modeEl) modeEl.addEventListener('change', upd);
    if (scEl) scEl.addEventListener('input', upd);
  })();

  /* 4. satrw-central-ideas: Goldilocks Passage Scope Filter */
  (function () {
    var canvas = document.getElementById('satrwCentCanvas'); if (!canvas) return;
    var typEl = document.getElementById('satrwCntTyp'), stEl = document.getElementById('satrwCntStrict');
    var typ = (typEl && typEl.value) || 'goldilocks', st = parseInt((stEl && stEl.value) || '2', 10);
    var view = { xmin: -3, xmax: 3, ymin: -3, ymax: 3, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('satrwCentCanvasDataBtn'), document.getElementById('satrwCentCanvasDataPanel'));
    var PROF = {
      goldilocks: { x: 0, y: 2.0, col: TEAL, scope: 'Covers Problem + Discovery ✓', qual: 'Measured ("suggests / often") ✓', v: 'VALID KEY ✓' },
      narrow:     { x: -2.0, y: -1.5, col: AMBER2, scope: 'Sentence-1 background only ✗', qual: 'Accurate detail, incomplete arc', v: 'TOO NARROW ✗' },
      broad:      { x: 2.2, y: -1.8, col: ROSE, scope: 'Claims unmentioned universe ✗', qual: 'Broken absolutes ("all/never") ✗', v: 'OVERSTATED ✗' },
      reverse:    { x: -1.5, y: -2.2, col: ROSE, scope: 'Names real nouns, flips direction', qual: 'Effect swapped for cause ✗', v: 'CAUSE FLIPPED ✗' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Compare Universal Overstatement vs Balanced Paraphrase at Fidelity = 3 to expose extreme quantifier traps.', ar: 'قارن التعميم المفرط بالتلخيص المتوازن عند صرامة ٣ لكشف فخ المسوّرات المطلقة.' },
        check: function () { return typ === 'goldilocks' && st === 3; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      P.curve(function (x) { return 2 - x * x; }, INDIGO, 2.2);
      var p = PROF[typ] || PROF.goldilocks;
      P.dot(p.x, p.y, p.col, 8);
      P.label(p.x, p.y + (p.y > 0 ? 0.35 : -0.45), p.v, INK, 'center');
      _set('satrwCntScope', p.scope); _set('satrwCntQual', p.qual); _set('satrwCntVerd', p.v);
      var d = document.getElementById('satrwCentCanvasDataDesc'), rw = document.getElementById('satrwCentCanvasDataRows');
      if (d) d.textContent = 'Scope curve value at "' + typ + '" (fidelity ' + st + '/3): ' + p.v + '.';
      if (rw) renderDataRows(rw, [['Choice Profile', typ], ['Scope Fit', p.scope], ['Qualifier Audit', p.qual], ['Decision', p.v]]);
    }
    function upd() {
      typ = typEl ? typEl.value : 'goldilocks'; st = parseInt(stEl ? stEl.value : '2', 10);
      _set('satrwCntStrictV', st === 3 ? T('Strict Text', 'تطابق صارم') : (st === 2 ? T('Standard', 'قياسي') : T('Lenient', 'مرن')));
      redrawAll();
    }
    register(canvas, draw);
    if (typEl) typEl.addEventListener('change', upd);
    if (stEl) stEl.addEventListener('input', upd);
  })();

  /* 5. satrw-evidence-inf: Quantitative Claim-to-Data Matcher */
  (function () {
    var canvas = document.getElementById('satrwEvCanvas'); if (!canvas) return;
    var csEl = document.getElementById('satrwEvCase'), thrEl = document.getElementById('satrwEvThr');
    var cs = (csEl && csEl.value) || 'aligned', thr = parseInt((thrEl && thrEl.value) || '42', 10);
    var view = { xmin: 0, xmax: 5, ymin: 0, ymax: 100 };
    wireDataToggle(document.getElementById('satrwEvCanvasDataBtn'), document.getElementById('satrwEvCanvasDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Verify "Numbers True, Wrong Variable" at Baseline = 50 units to spot true-chart distractors.', ar: 'اختبر حالة "رقم صحيح لمتغير خطأ" عند خط الأساس ٥٠ لكشف المشتت الرقمي.' },
        check: function () { return cs === 'irrel' && thr >= 50; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.hline(thr, AMBER2, [4, 4]);
      P.dot(1.5, thr, INDIGO, 6); P.label(1.5, Math.min(92, thr + 7), 'Base ' + thr, INK, 'center');
      P.dot(3.2, 79, cs === 'aligned' ? TEAL : ROSE, 7); P.label(3.2, 86, 'Plot B: 79', INK, 'center');
      var acc = cs === 'misread' ? T('Misreads axes/units ✗', 'خطأ بالوحدات ✗') : T('True to Table (79 vs ' + thr + ') ✓', 'قراءة صحيحة للجدول ✓');
      var rel = cs === 'aligned' ? T('Directly supports Plot B claim ✓', 'يدعم الفرضية مباشرة ✓') : (cs === 'irrel' ? T('True datum, unrelated variable! ✗', 'رقم صحيح لمتغير غير مطلوب ✗') : T('Unsupported leap / error ✗', 'استنتاج متجاوز للدليل ✗'));
      var res = cs === 'aligned' ? T('BEST EVIDENCE ✓', 'أقوى دليل ✓') : T('REJECT TRAP ✗', 'مشتت مرفوض ✗');
      _set('satrwEvNum', acc); _set('satrwEvRel', rel); _set('satrwEvRes', res);
      var d = document.getElementById('satrwEvCanvasDataDesc'), rw = document.getElementById('satrwEvCanvasDataRows');
      if (d) d.textContent = 'Evidence gate (' + cs + ', baseline ' + thr + '): ' + res + '.';
      if (rw) renderDataRows(rw, [['Scenario', cs], ['Baseline Value', thr + ' units'], ['Data Accuracy', acc], ['Hypothesis Match', rel]]);
    }
    function upd() {
      cs = csEl ? csEl.value : 'aligned'; thr = parseInt(thrEl ? thrEl.value : '42', 10);
      _set('satrwEvThrV', thr + ' units');
      redrawAll();
    }
    register(canvas, draw);
    if (csEl) csEl.addEventListener('change', upd);
    if (thrEl) thrEl.addEventListener('input', upd);
  })();

  /* 6. satrw-conventions-bounds: Clause Boundary & Punctuation Legality */
  (function () {
    var canvas = document.getElementById('satrwBndCanvas'); if (!canvas) return;
    var jEl = document.getElementById('satrwBndJoin'), mEl = document.getElementById('satrwBndMod');
    var join = (jEl && jEl.value) || 'semi', isIc = parseInt((mEl && mEl.value) || '1', 10) === 1;
    var view = { xmin: -3, xmax: 3, ymin: -2, ymax: 2, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('satrwBndCanvasDataBtn'), document.getElementById('satrwBndCanvasDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Toggle Left Segment to Dependent (0) while keeping "; however," to confirm why semicolons fail on fragments.', ar: 'اجعل الشطر الأول تابعاً (٠) مع الفاصلة المنقوطة لتثبت بطلانها مع الجملة الناقصة.' },
        check: function () { return join === 'semi' && !isIc; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      var legal = (join === 'semi' && isIc) || (join === 'fanboys' && isIc) || (join === 'colon' && isIc) || (join === 'dash' && isIc);
      P.dot(-1.6, isIc ? 1 : -1, isIc ? INDIGO : AMBER2, 7); P.label(-1.6, isIc ? 1.4 : -1.45, isIc ? 'Left: IC' : 'Left: DC', INK, 'center');
      P.dot(1.6, 1, TEAL, 7); P.label(1.6, 1.4, 'Right: IC', INK, 'center');
      P.arrow(-1.2, isIc ? 1 : -1, 1.2, 1, legal ? TEAL : ROSE, 2.5);
      _set('satrwBndLeft', isIc ? T('Full Subject + Finite Verb (IC)', 'جملة مستقلة تامة') : T('Dependent Clause / Fragment (DC)', 'جملة تابعة غير مستقلة'));
      _set('satrwBndRight', join === 'colon' ? T('Explanatory Detail / Clause', 'تفصيل أو تعليل مفسّر') : T('Full Subject + Finite Verb (IC)', 'جملة مستقلة تامة'));
      _set('satrwBndOk', legal ? T('LEGAL PUNCTUATION ✓', 'ترقيم سليم ✓') : T('ILLEGAL SPLICE / FRAGMENT ✗', 'خطأ ترقيمي / شظية ✗'));
      var d = document.getElementById('satrwBndCanvasDataDesc'), rw = document.getElementById('satrwBndCanvasDataRows');
      if (d) d.textContent = (isIc ? 'IC' : 'DC') + ' + bridge "' + join + '" -> ' + (legal ? 'Valid' : 'Invalid') + '.';
      if (rw) renderDataRows(rw, [['Left Segment', isIc ? 'Independent (IC)' : 'Dependent (DC)'], ['Joiner Tested', join], ['Punctuation Verdict', legal ? 'Legal Standard English' : 'Comma Splice / Fragment Trap']]);
    }
    function upd() {
      join = jEl ? jEl.value : 'semi'; isIc = parseInt(mEl ? mEl.value : '1', 10) === 1;
      _set('satrwBndModV', isIc ? T('Independent (IC)', 'مستقلة') : T('Dependent (DC)', 'تابعة'));
      redrawAll();
    }
    register(canvas, draw);
    if (jEl) jEl.addEventListener('change', upd);
    if (mEl) mEl.addEventListener('input', upd);
  })();

  /* 7. satrw-conventions-forms: Stripped Subject & Modifier Placement */
  (function () {
    var canvas = document.getElementById('satrwFrmCanvas'); if (!canvas) return;
    var rEl = document.getElementById('satrwFrmRule'), nEl = document.getElementById('satrwFrmNum');
    var rule = (rEl && rEl.value) || 'sva', num = parseInt((nEl && nEl.value) || '1', 10);
    var view = { xmin: 0, xmax: 5, ymin: 0, ymax: 4, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('satrwFrmCanvasDataBtn'), document.getElementById('satrwFrmCanvasDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select "Dangling Introductory Participle" to place the true human agent immediately after the comma.', ar: 'اختر قاعدة المعدّل الوصفي لتثبت وجوب مجيء الفاعل الحقيقي بعد الفاصلة مباشرة.' },
        check: function () { return rule === 'mod'; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      var sg = num === 1;
      P.dot(1.15, 2.35, INDIGO, 7); P.label(1.15, 2.95, sg ? 'Head: Singular' : 'Head: Plural', INK, 'center');
      P.dot(3.85, 2.35, TEAL, 7); P.label(3.85, 2.95, sg ? 'Verb: -s / is' : 'Verb: base / are', INK, 'center');
      P.arrow(1.55, 2.35, 3.45, 2.35, TEAL, 2.4);
      var head = rule === 'mod' ? 'Opening phrase agent' : (sg ? 'A dense collection (of maps)' : 'Detailed catalogs (of ruins)');
      var verb = rule === 'fin' ? 'collects / reveals (Finite ✓)' : (sg ? 'remains / has preserved ✓' : 'remain / have preserved ✓');
      var why = rule === 'poss' ? 'its (own) vs it’s (it is); plural s’' : (rule === 'mod' ? 'Post-comma noun MUST do intro action!' : 'Ignore plural inside "of ..." prep phrases');
      _set('satrwFrmHead', head); _set('satrwFrmVerb', verb); _set('satrwFrmWhy', why);
      var d = document.getElementById('satrwFrmCanvasDataDesc'), rw = document.getElementById('satrwFrmCanvasDataRows');
      if (d) d.textContent = 'Form check "' + rule + '" (' + (sg ? 'Singular' : 'Plural') + ') -> ' + verb + '.';
      if (rw) renderDataRows(rw, [['Grammar Rule', rule], ['Resolved Head', head], ['Approved Form', verb], ['Key Principle', why]]);
    }
    function upd() {
      rule = rEl ? rEl.value : 'sva'; num = parseInt(nEl ? nEl.value : '1', 10);
      _set('satrwFrmNumV', num === 1 ? T('Singular Head', 'فاعل مفرد') : T('Plural Head', 'فاعل جمع'));
      redrawAll();
    }
    register(canvas, draw);
    if (rEl) rEl.addEventListener('change', upd);
    if (nEl) nEl.addEventListener('input', upd);
  })();

  /* 8. satrw-rhetorical-trans: Transition Polarity & Synthesis Goal Filter */
  (function () {
    var canvas = document.getElementById('satrwExpCanvas'); if (!canvas) return;
    var tEl = document.getElementById('satrwExpType'), cEl = document.getElementById('satrwExpCheck');
    var typ = (tEl && tEl.value) || 'contrast', chk = parseInt((cEl && cEl.value) || '2', 10);
    var view = { xmin: -2, xmax: 2, ymin: -2, ymax: 2, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('satrwExpCanvasDataBtn'), document.getElementById('satrwExpCanvasDataPanel'));
    var INFO = {
      contrast:    { dir: [-1.3, 1.3], s: 'Contrast / Counterpoint (-)', a: 'However, / By contrast, ✓', tr: 'Therefore / Consequently ✗' },
      cause:       { dir: [1.4, 1.4], s: 'Direct Causal Consequence (=>)', a: 'Consequently, / Therefore, ✓', tr: 'Nevertheless / Still ✗' },
      spec:        { dir: [1.2, -1.0], s: 'Narrowing / Illustration (:)', a: 'Specifically, / For instance, ✓', tr: 'Regardless / Instead ✗' },
      synth_diff:  { dir: [-1.4, -1.2], s: 'Goal: Emphasize Difference', a: 'Explicitly contrasts Fact A vs Fact B ✓', tr: 'Omits one side / adds hallucination ✗' },
      synth_intro: { dir: [1.3, -1.2], s: 'Goal: Introduce Unfamiliar Term', a: 'Defines technology cleanly first ✓', tr: 'Assumes unexplained jargon ✗' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select "Synthesis Goal: Unfamiliar Audience" at Strict Match = 2 to verify definition-first answers.', ar: 'اختر هدف التقديم لجمهور جديد عند مستوى ٢ للتحقق من وجوب تعريف المصطلح أولاً.' },
        check: function () { return typ === 'synth_intro' && chk === 2; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      var m = INFO[typ] || INFO.contrast;
      P.arrow(0, 0, m.dir[0], m.dir[1], INDIGO, 2.5);
      P.dot(m.dir[0], m.dir[1], TEAL, 7);
      P.label(m.dir[0], m.dir[1] + (m.dir[1] > 0 ? 0.3 : -0.35), typ, INK, 'center');
      _set('satrwExpSign', m.s); _set('satrwExpAns', m.a); _set('satrwExpTrap', m.tr);
      var d = document.getElementById('satrwExpCanvasDataDesc'), rw = document.getElementById('satrwExpCanvasDataRows');
      if (d) d.textContent = 'Expression check "' + typ + '" (Strictness ' + chk + '): ' + m.a + '.';
      if (rw) renderDataRows(rw, [['Task Type', typ], ['Logic / Goal Axis', m.s], ['Approved Key', m.a], ['Excluded Pattern', m.tr]]);
    }
    function upd() {
      typ = tEl ? tEl.value : 'contrast'; chk = parseInt(cEl ? cEl.value : '2', 10);
      _set('satrwExpCheckV', chk === 2 ? T('Strict Match', 'تطابق صارم') : T('Broad Scan', 'مسح عام'));
      redrawAll();
    }
    register(canvas, draw);
    if (tEl) tEl.addEventListener('change', upd);
    if (cEl) cEl.addEventListener('input', upd);
  })();
})(window.CSExplorerKit);
