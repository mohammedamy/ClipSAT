/* Square-lattice interactive explorers for /step/ & /ar/step/ (ETEC / Qiyas STEP — English Proficiency). */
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

  /* 1. step-about: STEP 0-100 Composite Score & CEFR Pacing Simulator */
  (function () {
    var canvas = document.getElementById('stepAboutCanvas'); if (!canvas) return;
    var rEl = document.getElementById('stepAbRead'), gEl = document.getElementById('stepAbGram'), lEl = document.getElementById('stepAbList');
    var rVal = parseInt((rEl && rEl.value) || '30', 10);
    var gVal = parseInt((gEl && gEl.value) || '23', 10);
    var lVal = parseInt((lEl && lEl.value) || '22', 10);
    var view = { xmin: 0, xmax: 100, ymin: 0, ymax: 105 };
    wireDataToggle(document.getElementById('stepAboutCanvasDataBtn'), document.getElementById('stepAboutCanvasDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Tune Reading, Grammar, and Listening+Comp to reach CEFR C1 (>= 83 / 100) while keeping Reading >= 34/40.', ar: 'اضبط درجات الأقسام لبلوغ المستوى المتقدم CEFR C1 (٨٣ فأكثر من ١٠٠) مع قراءة ٣٤/٤٠ على الأقل.' },
        check: function () { return (rVal + gVal + lVal) >= 83 && rVal >= 34; }
      });
    }
    function cefrFor(tot) {
      if (tot >= 83) return { tier: T('CEFR C1 (Advanced)', 'CEFR C1 (متقدم)'), goal: T('Scholarship & Honours C1 ✓', 'جاهز للابتعاث والتميز C1 ✓'), col: TEAL };
      if (tot >= 68) return { tier: T('CEFR B2 (Upper-Intermediate)', 'CEFR B2 (فوق المتوسط)'), goal: T('Exempt / Strong B2 ✓', 'إعفاء أكاديمي قوي B2 ✓'), col: INDIGO };
      if (tot >= 52) return { tier: T('CEFR B1 (Intermediate)', 'CEFR B1 (متوسط)'), goal: T('Direct Placement B1', 'قبول مباشر B1'), col: AMBER2 };
      return { tier: T('CEFR A2 (Elementary)', 'CEFR A2 (أساسي)'), goal: T('Foundation Prep Needed', 'يحتاج تأسيساً إضافياً'), col: ROSE };
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 38, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      P.hline(52, AMBER2, [4, 4]); P.hline(68, INDIGO, [4, 4]); P.hline(83, TEAL, [4, 4]);
      P.curve(function (x) { return x; }, LINE, 1.5);
      var tot = rVal + gVal + lVal;
      var cf = cefrFor(tot);
      P.dot(rVal * 2.5, tot, cf.col, 7);
      P.label(Math.max(18, Math.min(82, rVal * 2.5)), Math.min(98, tot + 8), tot + '/100', INK, 'center');
      P.label(8, 86, 'C1 >=83', TEAL, 'left'); P.label(8, 71, 'B2 >=68', INDIGO, 'left'); P.label(8, 55, 'B1 >=52', AMBER2, 'left');
      _set('stepAbTotal', tot + ' / 100');
      _set('stepAbCefr', cf.tier);
      _set('stepAbGoal', cf.goal);
      var d = document.getElementById('stepAboutCanvasDataDesc'), rw = document.getElementById('stepAboutCanvasDataRows');
      if (d) d.textContent = 'STEP Composite ' + tot + '/100 (Reading ' + rVal + '/40, Grammar ' + gVal + '/30, Listening+Comp ' + lVal + '/30) -> ' + cf.tier + '.';
      if (rw) renderDataRows(rw, [['Reading (40%)', rVal + ' / 40'], ['Grammar (30%)', gVal + ' / 30'], ['Listening + Comp (30%)', lVal + ' / 30'], ['Composite & CEFR', tot + '/100 · ' + cf.tier]]);
    }
    function upd() {
      rVal = parseInt(rEl ? rEl.value : '30', 10);
      gVal = parseInt(gEl ? gEl.value : '23', 10);
      lVal = parseInt(lEl ? lEl.value : '22', 10);
      _set('stepAbReadV', rVal + ' / 40'); _set('stepAbGramV', gVal + ' / 30'); _set('stepAbListV', lVal + ' / 30');
      redrawAll();
    }
    register(canvas, draw);
    if (rEl) rEl.addEventListener('input', upd);
    if (gEl) gEl.addEventListener('input', upd);
    if (lEl) lEl.addEventListener('input', upd);
  })();

  /* 2. step-reading-main: Macro-Scope & Author Tone Classifier */
  (function () {
    var canvas = document.getElementById('stepReadMainCanvas'); if (!canvas) return;
    var sEl = document.getElementById('stepRmScope'), tEl = document.getElementById('stepRmTone');
    var sc = (sEl && sEl.value) || 'balanced', tn = parseInt((tEl && tEl.value) || '2', 10);
    var view = { xmin: -3, xmax: 3, ymin: 0, ymax: 4, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('stepReadMainCanvasDataBtn'), document.getElementById('stepReadMainCanvasDataPanel'));
    var SCOPES = {
      narrow:   { x: -1.8, col: AMBER2, v: 'Too Narrow (Detail Trap) ✗', tr: 'Quotes only 1 line', cue: 'Misses overarching shift' },
      balanced: { x: 0.0,  col: TEAL,   v: 'Valid Main Idea ✓', tr: 'Matches Full Scope', cue: 'Topic + Verified Shift' },
      extreme:  { x: 1.9,  col: ROSE,   v: 'Too Broad / Extreme ✗', tr: 'Absolute word (always/all)', cue: 'Overstates text evidence' },
      offtopic: { x: -2.4, col: ROSE,   v: 'Out of Scope ✗', tr: 'Unmentioned outside fact', cue: 'Zero textual warrant' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Align Option Scope = Full Thesis (Goldilocks) with Objective Tone (2) to confirm the exact STEP main-idea key.', ar: 'اضبط النطاق على الفكرة المتوازنة مع النبرة الموضوعية (٢) لتأكيد مفتاح الفكرة الرئيسة في STEP.' },
        check: function () { return sc === 'balanced' && tn === 2; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 14, b: 22 }); P.clear(); P.grid();
      var info = SCOPES[sc] || SCOPES.balanced;
      P.vline(0, TEAL, [4, 4]);
      P.arrow(0, 0.4, info.x, tn + 0.6, info.col, 2.6);
      P.dot(info.x, tn + 0.6, info.col, 7);
      P.label(info.x, Math.min(3.7, tn + 1.0), sc === 'balanced' ? 'Goldilocks ✓' : sc, INK, 'center');
      _set('stepRmVerdict', info.v); _set('stepRmTrap', info.tr); _set('stepRmCue', info.cue);
      var d = document.getElementById('stepReadMainCanvasDataDesc'), rw = document.getElementById('stepReadMainCanvasDataRows');
      if (d) d.textContent = 'Scope "' + sc + '" at tone level ' + tn + ' -> ' + info.v;
      if (rw) renderDataRows(rw, [['Scope Class', sc], ['Tone Calibration', tn === 2 ? 'Objective / Neutral' : (tn === 1 ? 'Cautious / Mild' : 'Strong / Critical')], ['Verdict', info.v], ['Diagnostic Note', info.cue]]);
    }
    function upd() {
      sc = sEl ? sEl.value : 'balanced'; tn = parseInt(tEl ? tEl.value : '2', 10);
      _set('stepRmToneV', tn === 2 ? T('Objective / Analytical', 'موضوعية / تحليلية') : (tn === 1 ? T('Cautious / Descriptive', 'حذرة / وصفية') : T('Critical / Skeptical', 'نقدية / متشككة')));
      redrawAll();
    }
    register(canvas, draw);
    if (sEl) sEl.addEventListener('change', upd);
    if (tEl) tEl.addEventListener('input', upd);
  })();

  /* 3. step-reading-detail: Vocab Polarity, Pronoun Referent & Table Gap Lab */
  (function () {
    var canvas = document.getElementById('stepReadDetCanvas'); if (!canvas) return;
    var mEl = document.getElementById('stepRdMode'), sEl = document.getElementById('stepRdStrict');
    var md = (mEl && mEl.value) || 'vocab', st = parseInt((sEl && sEl.value) || '2', 10);
    var view = { xmin: 0, xmax: 6, ymin: 0, ymax: 4, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('stepReadDetCanvasDataBtn'), document.getElementById('stepReadDetCanvasDataPanel'));
    var MODES = {
      vocab:  { x: 1.5, chk: 'Context Clue + Polarity', key: 'Plug synonym back into clause ✓', tr: 'Isolated dictionary trap' },
      ref:    { x: 2.8, chk: 'Singular/Plural + Action Logic', key: 'Replace pronoun with true noun ✓', tr: 'Nearest prep-phrase decoy' },
      except: { x: 4.1, chk: 'Tick 3 Printed Facts', key: 'Isolate the 1 absent detail ✓', tr: 'Clicking true fact on NOT stem' },
      table:  { x: 5.2, chk: 'Headers + Max/Min Scan', key: 'Subtract min from peak cleanly ✓', tr: 'Misreading row/unit scale' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Switch Micro-Skill to "Pronoun Referent" at Verification Depth = 3 to lock number + action proof.', ar: 'اختر مهارة عائد الضمير عند مستوى التحقق ٣ لضبط مطابقة العدد والمنطق.' },
        check: function () { return md === 'ref' && st === 3; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 14, b: 22 }); P.clear(); P.grid();
      var info = MODES[md] || MODES.vocab;
      P.dot(info.x, st + 0.4, TEAL, 8);
      P.arrow(0.5, 0.5, info.x, st + 0.4, INDIGO, 2.4);
      P.label(info.x, Math.min(3.75, st + 0.8), md.toUpperCase() + ' · L' + st, INK, 'center');
      _set('stepRdCheck', info.chk); _set('stepRdKey', info.key); _set('stepRdTrap', info.tr);
      var d = document.getElementById('stepReadDetCanvasDataDesc'), rw = document.getElementById('stepReadDetCanvasDataRows');
      if (d) d.textContent = 'Micro-skill "' + md + '" at depth ' + st + '/3 -> ' + info.key;
      if (rw) renderDataRows(rw, [['Micro-Skill', md], ['Check Protocol', info.chk], ['Verified Action', info.key], ['Blocked Trap', info.tr]]);
    }
    function upd() {
      md = mEl ? mEl.value : 'vocab'; st = parseInt(sEl ? sEl.value : '2', 10);
      _set('stepRdStrictV', st === 3 ? T('Level 3 (Full Proof)', 'المستوى ٣ (إثبات كامل)') : (st === 2 ? T('Level 2 (Substitute)', 'المستوى ٢ (تعويض)') : T('Level 1 (Skim)', 'المستوى ١ (مسح سريع)')));
      redrawAll();
    }
    register(canvas, draw);
    if (mEl) mEl.addEventListener('change', upd);
    if (sEl) sEl.addEventListener('input', upd);
  })();

  /* 4. step-grammar-verbs: Verb Tense Timeline & Conditional Matrix Lab */
  (function () {
    var canvas = document.getElementById('stepGramVerbCanvas'); if (!canvas) return;
    var rEl = document.getElementById('stepGvRule'), sEl = document.getElementById('stepGvShift');
    var rule = (rEl && rEl.value) || 'past_perf', sh = parseInt((sEl && sEl.value) || '-1', 10);
    var view = { xmin: -3, xmax: 3, ymin: 0, ymax: 3, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('stepGramVerbCanvasDataBtn'), document.getElementById('stepGramVerbCanvasDataPanel'));
    var RULES = {
      past_perf:  { x: -2.0, fm: 'had + V3 (Past Perfect)', cue: 'by the time / before + V2', tr: 'Avoid Present Perfect with past date' },
      cond3:      { x: -1.3, fm: 'If + had V3 → would have V3', cue: 'Unreal past regret / Had + S + V3', tr: 'Never mix "would" inside if-clause' },
      passive:    { x: 0.0,  fm: 'form of BE + V3', cue: 'Subject receives action (+ by)', tr: 'Missing BE auxiliary or wrong tense' },
      modal_past: { x: -0.7, fm: 'must / might / should + have V3', cue: 'Strong past deduction / regret', tr: 'Using bare V1 for past event' },
      subj:       { x: 1.4,  fm: 'bare base verb V1 (no -s)', cue: 'recommend / insist / suggest that', tr: 'Adding -s after singular subject' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select "3rd Conditional" with Time Axis <= -1 to lock past-unreal "had V3 → would have V3".', ar: 'اختر الشرط الثالث مع محور زمني ماضٍ (≤ -1) لتثبيت صيغة had V3 ← would have V3.' },
        check: function () { return rule === 'cond3' && sh <= -1; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 14, b: 22 }); P.clear(); P.grid();
      var info = RULES[rule] || RULES.past_perf;
      P.hline(1.4, LINE, []); P.vline(0, MUTED, [3, 3]);
      P.dot(sh, 1.4, INDIGO, 7); P.dot(info.x, 2.2, TEAL, 7);
      P.arrow(sh, 1.4, info.x, 2.2, TEAL, 2.2);
      P.label(0, 0.55, 'NOW (t=0)', MUTED, 'center');
      P.label(info.x, 2.6, info.fm.split(' ')[0], INK, 'center');
      _set('stepGvForm', info.fm); _set('stepGvCue', info.cue); _set('stepGvTrap', info.tr);
      var d = document.getElementById('stepGramVerbCanvasDataDesc'), rw = document.getElementById('stepGramVerbCanvasDataRows');
      if (d) d.textContent = 'Verb rule "' + rule + '" at t=' + sh + ': ' + info.fm;
      if (rw) renderDataRows(rw, [['Pattern', rule], ['Formula', info.fm], ['Anchor Clue', info.cue], ['Trap Avoided', info.tr]]);
    }
    function upd() {
      rule = rEl ? rEl.value : 'past_perf'; sh = parseInt(sEl ? sEl.value : '-1', 10);
      var lbls = { '-2': T('Distant Past (t=-2)', 'ماضٍ أسبق (-2)'), '-1': T('Earlier Past (t=-1)', 'ماضٍ قريب (-1)'), '0': T('Present (t=0)', 'حاضر (0)'), '1': T('Near Future (t=+1)', 'مستقبل قريب (+1)'), '2': T('Future Perf (t=+2)', 'مستقبل تام (+2)') };
      _set('stepGvShiftV', lbls[String(sh)] || 't=' + sh);
      redrawAll();
    }
    register(canvas, draw);
    if (rEl) rEl.addEventListener('change', upd);
    if (sEl) sEl.addEventListener('input', upd);
  })();

  /* 5. step-grammar-clauses: Subject-Verb Stripper, Clause & Inversion Engine */
  (function () {
    var canvas = document.getElementById('stepGramClauseCanvas'); if (!canvas) return;
    var rEl = document.getElementById('stepGcRule'), nEl = document.getElementById('stepGcNum');
    var rule = (rEl && rEl.value) || 'sv_strip', num = parseInt((nEl && nEl.value) || '1', 10);
    var view = { xmin: 0, xmax: 5, ymin: 0, ymax: 4, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('stepGramClauseCanvasDataBtn'), document.getElementById('stepGramClauseCanvasDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select "Not only / Rarely + Aux + S" to verify negative inversion auxiliary placement.', ar: 'اختر قاعدة القلب السلبي للتحقق من تقديم الفعل المساعد قبل الفاعل.' },
        check: function () { return rule === 'inversion'; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 14, b: 22 }); P.clear(); P.grid();
      var sg = num === 1;
      P.dot(1.1, 2.2, INDIGO, 7); P.dot(3.9, 2.2, TEAL, 7); P.arrow(1.5, 2.2, 3.5, 2.2, TEAL, 2.4);
      P.label(1.1, 2.85, sg ? 'Head: Singular' : 'Head: Plural', INK, 'center');
      P.label(3.9, 2.85, sg ? 'is / has / V-s' : 'are / have / V1', INK, 'center');
      var head = rule === 'neither' ? (sg ? 'Neither A nor singular B' : 'Neither A nor plural B') : (rule === 'rel_comma' ? 'Non-restrictive (, which)' : (rule === 'gerund' ? 'look forward to (prep)' : (rule === 'inversion' ? 'Not only / Rarely' : (sg ? 'The collection [of maps]' : 'A number of [volunteers]'))));
      var key = rule === 'rel_comma' ? ', which ... , (never that) ✓' : (rule === 'gerund' ? 'V-ing (gerund) ✓' : (rule === 'inversion' ? 'did / have + Subject + V ✓' : (sg ? 'is / has remained ✓' : 'are / have completed ✓')));
      var warn = rule === 'rel_comma' ? 'Using "that" after comma' : (rule === 'gerund' ? 'Bare V1 after prep "to"' : (rule === 'inversion' ? 'Subject before auxiliary' : 'Plural noun inside "of ..."'));
      _set('stepGcHead', head); _set('stepGcKey', key); _set('stepGcWarn', warn);
      var d = document.getElementById('stepGramClauseCanvasDataDesc'), rw = document.getElementById('stepGramClauseCanvasDataRows');
      if (d) d.textContent = 'Syntax rule "' + rule + '" (' + (sg ? 'Singular' : 'Plural') + ') -> ' + key;
      if (rw) renderDataRows(rw, [['Syntax Target', rule], ['Anchor', head], ['Approved Form', key], ['Trap Blocked', warn]]);
    }
    function upd() {
      rule = rEl ? rEl.value : 'sv_strip'; num = parseInt(nEl ? nEl.value : '1', 10);
      _set('stepGcNumV', num === 1 ? T('Singular Head', 'فاعل مفرد') : T('Plural Head', 'فاعل جمع'));
      redrawAll();
    }
    register(canvas, draw);
    if (rEl) rEl.addEventListener('change', upd);
    if (nEl) nEl.addEventListener('input', upd);
  })();

  /* 6. step-listening-dialog: Dialogue Pragmatics & Idiom Decoder Lab */
  (function () {
    var canvas = document.getElementById('stepListDialCanvas'); if (!canvas) return;
    var iEl = document.getElementById('stepLdIdiom'), tEl = document.getElementById('stepLdTurn');
    var idm = (iEl && iEl.value) || 'weather', trn = parseInt((tEl && tEl.value) || '2', 10);
    var view = { xmin: 0, xmax: 5, ymin: 0, ymax: 4, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('stepListDialCanvasDataBtn'), document.getElementById('stepListDialCanvasDataPanel'));
    var IDIOMS = {
      weather:    { m: 'Feeling unwell / sick ✓', tr: 'Forgot umbrella / rain ✗', act: 'Polite decline / excuse', y: 3.0 },
      greenlight: { m: 'Officially approved ✓', tr: 'Traffic light / green color ✗', act: 'Proceed immediately', y: 2.7 },
      callday:    { m: 'Stop work until tomorrow ✓', tr: 'Phone call during day ✗', act: 'Wrap up current task', y: 2.4 },
      samepage:   { m: 'Shared agreement ✓', tr: 'Reading one paper page ✗', act: 'Aligned team plan', y: 2.9 },
      corners:    { m: 'Skip quality steps cheaply ✓', tr: 'Trimming square paper ✗', act: 'Warning against sloppiness', y: 2.2 }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select "Cut corners" with Speaker Focus = 2 to see how literal word traps are eliminated.', ar: 'اختر تعبير Cut corners مع التركيز على المتحدث الثاني لاستبعاد الفخ الحرفي.' },
        check: function () { return idm === 'corners' && trn === 2; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 14, b: 22 }); P.clear(); P.grid();
      var info = IDIOMS[idm] || IDIOMS.weather;
      P.dot(1.2, 1.5, MUTED, 6); P.label(1.2, 0.9, 'Speaker 1 (Setup)', MUTED, 'center');
      P.dot(3.8, info.y, trn === 2 ? TEAL : AMBER2, 8); P.label(3.8, info.y + 0.5, trn === 2 ? 'Speaker 2 (Key ✓)' : 'Check S2!', INK, 'center');
      P.arrow(1.5, 1.6, 3.45, info.y - 0.1, INDIGO, 2.3);
      _set('stepLdMeaning', info.m); _set('stepLdTrap', info.tr); _set('stepLdAction', info.act);
      var d = document.getElementById('stepListDialCanvasDataDesc'), rw = document.getElementById('stepListDialCanvasDataRows');
      if (d) d.textContent = 'Idiom "' + idm + '" (Speaker ' + trn + '): ' + info.m;
      if (rw) renderDataRows(rw, [['Spoken Idiom', idm], ['Pragmatic Meaning', info.m], ['Literal Decoy', info.tr], ['Intent Signal', info.act]]);
    }
    function upd() {
      idm = iEl ? iEl.value : 'weather'; trn = parseInt(tEl ? tEl.value : '2', 10);
      _set('stepLdTurnV', trn === 2 ? T('Speaker 2 (Target)', 'المتحدث الثاني (المستهدف)') : T('Speaker 1 (Setup)', 'المتحدث الأول (تمهيد)'));
      redrawAll();
    }
    register(canvas, draw);
    if (iEl) iEl.addEventListener('change', upd);
    if (tEl) tEl.addEventListener('input', upd);
  })();

  /* 7. step-listening-talks: Signpost Note-Taking & Schedule Tracker Lab */
  (function () {
    var canvas = document.getElementById('stepListTalkCanvas'); if (!canvas) return;
    var tEl = document.getElementById('stepLtType'), rEl = document.getElementById('stepLtRate');
    var tp = (tEl && tEl.value) || 'gate', rt = parseInt((rEl && rEl.value) || '2', 10);
    var view = { xmin: 0, xmax: 6, ymin: 0, ymax: 4, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('stepListTalkCanvasDataBtn'), document.getElementById('stepListTalkCanvasDataPanel'));
    var TALKS = {
      gate:     { anc: '"moved from X to Y"', keep: 'Final updated gate/time (Y) ✓', drop: 'Old canceled gate (X) ✗', x: 4.5 },
      schedule: { anc: 'Row label + slot header', keep: 'Exact room & start time ✓', drop: 'Adjacent session row ✗', x: 3.6 },
      lecture:  { anc: '"because / thus / unlike"', keep: 'Core causal mechanism ✓', drop: 'Opposite cause-effect ✗', x: 4.8 },
      podcast:  { anc: '"contrary to popular myth"', keep: 'Distinguish rejected myth vs. fact ✓', drop: 'Mixing myth as fact ✗', x: 5.1 }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select "Myth-Refutation Broadcast" with Focus Filter = 3 to separate rejected myths from verified evidence.', ar: 'اختر البث العلمي لتفنيد الأساطير عند مستوى ٣ للفصل بين المفهوم المرفوض والدليل.' },
        check: function () { return tp === 'podcast' && rt === 3; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 14, b: 22 }); P.clear(); P.grid();
      var info = TALKS[tp] || TALKS.gate;
      P.dot(1.2, 1.2, MUTED, 6); P.dot(3.0, 2.3, INDIGO, 7); P.dot(info.x, rt + 0.5, TEAL, 8);
      P.arrow(1.4, 1.3, 2.8, 2.2, LINE, 2.0); P.arrow(3.2, 2.35, info.x - 0.2, rt + 0.45, TEAL, 2.4);
      P.label(3.0, 2.8, 'Signpost', INDIGO, 'center'); P.label(info.x, Math.min(3.8, rt + 0.9), 'Key ✓', TEAL, 'center');
      _set('stepLtAnchor', info.anc); _set('stepLtKeep', info.keep); _set('stepLtDrop', info.drop);
      var d = document.getElementById('stepListTalkCanvasDataDesc'), rw = document.getElementById('stepListTalkCanvasDataRows');
      if (d) d.textContent = 'Extended talk "' + tp + '" (Focus ' + rt + '/3): ' + info.keep;
      if (rw) renderDataRows(rw, [['Talk Format', tp], ['Critical Signpost', info.anc], ['Capture This', info.keep], ['Reject Decoy', info.drop]]);
    }
    function upd() {
      tp = tEl ? tEl.value : 'gate'; rt = parseInt(rEl ? rEl.value : '2', 10);
      _set('stepLtRateV', rt === 3 ? T('Full Pivot + Symbol Grid', 'رصد كامل بالرموز') : (rt === 2 ? T('Track Changes & Pivots', 'تتبع التغييرات والمنعطفات') : T('Gist Only', 'الفكرة العامة فقط')));
      redrawAll();
    }
    register(canvas, draw);
    if (tEl) tEl.addEventListener('change', upd);
    if (rEl) rEl.addEventListener('input', upd);
  })();

  /* 8. step-comp-analysis: Punctuation, Transition Polarity & Paragraph Unity Lab */
  (function () {
    var canvas = document.getElementById('stepCompCanvas'); if (!canvas) return;
    var mEl = document.getElementById('stepCaMode'), pEl = document.getElementById('stepCaPol');
    var md = (mEl && mEl.value) || 'semi', pol = parseInt((pEl && pEl.value) || '2', 10);
    var view = { xmin: -2, xmax: 2, ymin: -2, ymax: 2, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('stepCompCanvasDataBtn'), document.getElementById('stepCompCanvasDataPanel'));
    var TASKS = {
      semi:  { pt: [-1.2, 1.3], r: 'IC; however, IC. ✓', tr: 'Comma splice (IC, however, IC) ✗', chk: 'Verify independent clauses both sides' },
      poss:  { pt: [1.3, 1.2],  r: 'its (own) / it’s (it is) / students’ ✓', tr: 'students’s or confusing it’s ✓', chk: 'Expand contraction mentally first' },
      trans: { pt: [-1.4, -1.1], r: 'However (−) / Moreover (+) / Therefore (⇒)', tr: 'Opposite polarity connector ✗', chk: 'Label relationship before choices' },
      unity: { pt: [1.2, -1.2], r: 'Delete off-topic personal/trivia line ✓', tr: 'Keeping unrelated detail ✗', chk: 'Check every sentence vs. topic claim' },
      order: { pt: [0.0, 1.5],  r: 'Topic → First → Next → Finally ✓', tr: 'Opening with "Therefore/These" ✗', chk: 'Spot standalone opener + pronouns' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select "Logical Paragraph Ordering" with Logic Direction = 3 (Cause/Sequence) to trace Topic → First → Next → Finally.', ar: 'اختر ترتيب الفقرة المنطقي مع الاتجاه ٣ (السبب والتسلسل) لتتبع الترتيب السليم.' },
        check: function () { return md === 'order' && pol === 3; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 16, t: 14, b: 22 }); P.clear(); P.grid();
      var info = TASKS[md] || TASKS.semi;
      P.arrow(0, 0, info.pt[0], info.pt[1], INDIGO, 2.5);
      P.dot(info.pt[0], info.pt[1], TEAL, 8);
      P.label(info.pt[0], info.pt[1] + (info.pt[1] > 0 ? 0.3 : -0.35), md.toUpperCase(), INK, 'center');
      _set('stepCaRule', info.r); _set('stepCaTrap', info.tr); _set('stepCaCheck', info.chk);
      var d = document.getElementById('stepCompCanvasDataDesc'), rw = document.getElementById('stepCompCanvasDataRows');
      if (d) d.textContent = 'Editing task "' + md + '" (Axis ' + pol + '): ' + info.r;
      if (rw) renderDataRows(rw, [['Editing Task', md], ['Approved Rule', info.r], ['Blocked Trap', info.tr], ['Rapid Audit', info.chk]]);
    }
    function upd() {
      md = mEl ? mEl.value : 'semi'; pol = parseInt(pEl ? pEl.value : '2', 10);
      _set('stepCaPolV', pol === 1 ? T('Addition (+)', 'إضافة (+)') : (pol === 2 ? T('Contrast (−)', 'تضاد (−)') : T('Cause / Sequence (⇒)', 'سبب وتسلسل (⇒)')));
      redrawAll();
    }
    register(canvas, draw);
    if (mEl) mEl.addEventListener('change', upd);
    if (pEl) pEl.addEventListener('input', upd);
  })();
})(window.CSExplorerKit);
