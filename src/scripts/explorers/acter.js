/* Square-lattice interactive explorers for /acter/ & /ar/acter/ (ACT English & Reading). */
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

  /* 1. acter-about: ACT English 42s Pace & Reading 4-Passage Allocator */
  (function () {
    var canvas = document.getElementById('acterAboutCanvas'); if (!canvas) return;
    var modeEl = document.getElementById('acterAbMode'), accEl = document.getElementById('acterAbAcc');
    var mode = (modeEl && modeEl.value) || 'english', acc = parseInt((accEl && accEl.value) || '82', 10);
    var view = { xmin: 35, xmax: 102, ymin: 10, ymax: 37 };
    wireDataToggle(document.getElementById('acterAboutCanvasDataBtn'), document.getElementById('acterAboutCanvasDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Tune Raw Accuracy >= 90% in ACT Reading to project a >= 32 scaled section score.', ar: 'ارفع نسبة الصواب إلى ٩٠٪ فأكثر في قراءة ACT لبلوغ مقياس ٣٢ فأعلى.' },
        check: function () { return mode === 'reading' && acc >= 90; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return Math.min(36, Math.max(10, Math.round(6 + 0.3 * x))); }, INDIGO, 2.3);
      var sc = Math.min(36, Math.max(10, Math.round(6 + 0.3 * acc)));
      P.hline(30, TEAL, [4, 4]); P.dot(acc, sc, sc >= 30 ? TEAL : AMBER2, 7);
      P.label(acc, Math.min(34, sc + 2.2), sc + ' / 36', INK, 'center');
      _set('acterAbPace', mode === 'english' ? T('42 s/Q · 7 min/essay', '٤٢ ث/سؤال · ٧ د/مقال') : T('67 s/Q · 9–10 min/passage', '٦٧ ث/سؤال · ٩.٥ د/نص'));
      _set('acterAbScore', '~' + sc + ' / 36 ✓');
      _set('acterAbRule', mode === 'english' ? T('Conciseness & Clauses First', 'الأقصر السليم والربط') : T('3-Min Map + 6-Min Answers', 'مسح ٣ د + حل ٦ د'));
      var d = document.getElementById('acterAboutCanvasDataDesc'), rw = document.getElementById('acterAboutCanvasDataRows');
      if (d) d.textContent = 'ACT ' + mode + ' at ' + acc + '% raw -> scaled ' + sc + '/36.';
      if (rw) renderDataRows(rw, [['ACT Section', mode === 'english' ? 'English (50 Qs / 35 min)' : 'Reading (36 Qs / 40 min)'], ['Target Pace', mode === 'english' ? '42 s/Q' : '67 s/Q'], ['Accuracy Input', acc + '%'], ['Scaled Score Estimate', sc + ' / 36']]);
    }
    function upd() {
      mode = modeEl ? modeEl.value : 'english'; acc = parseInt(accEl ? accEl.value : '82', 10);
      _set('acterAbAccV', acc + '%');
      redrawAll();
    }
    register(canvas, draw);
    if (modeEl) modeEl.addEventListener('change', upd);
    if (accEl) accEl.addEventListener('input', upd);
  })();

  /* 2. acter-sentence-struct: ACT Clause Joiner & Parallel Series Checker */
  (function () {
    var canvas = document.getElementById('acterStrCanvas'); if (!canvas) return;
    var typEl = document.getElementById('acterStrTyp'), cEl = document.getElementById('acterStrComma');
    var typ = (typEl && typEl.value) || 'shared_subj', com = parseInt((cEl && cEl.value) || '0', 10) === 1;
    var view = { xmin: -3, xmax: 3, ymin: -2, ymax: 2, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('acterStrCanvasDataBtn'), document.getElementById('acterStrCanvasDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Compare Two Full Clauses WITH Comma (1) vs Compound Predicate WITHOUT Comma (0).', ar: 'قارن ربط جملتين كاملتين بفاصلة (١) مع الفعلين لفاعل واحد بلا فاصلة (٠).' },
        check: function () { return typ === 'two_ic' && com; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      var valid = (typ === 'shared_subj' && !com) || (typ === 'two_ic' && com) || (typ === 'parallel' && com) || (typ === 'misplaced' && com);
      P.dot(-1.5, 0.8, INDIGO, 7); P.label(-1.5, 1.3, 'Part 1', INK, 'center');
      P.dot(1.5, 0.8, valid ? TEAL : ROSE, 7); P.label(1.5, 1.3, valid ? 'Valid Match' : 'Broken Join', INK, 'center');
      P.arrow(-1.1, 0.8, 1.1, 0.8, valid ? TEAL : ROSE, 2.5);
      _set('acterStrForm', typ === 'shared_subj' ? 'S + V1 and V2 (1 Subject)' : (typ === 'two_ic' ? 'S1+V1 , and S2+V2' : (typ === 'parallel' ? 'Verb1, Verb2, and Verb3' : 'Opening Phrase, Agent...')));
      _set('acterStrRule', valid ? T('Valid ACT Syntax ✓', 'بنية سليمة في ACT ✓') : T('Comma Rule Violated ✗', 'مخالفة قاعدة الفاصلة ✗'));
      _set('acterStrWarn', typ === 'shared_subj' ? 'Never put comma before "and" without new subject' : (typ === 'parallel' ? 'Match verb/noun inflection cleanly' : 'Check post-comma agent match'));
      var d = document.getElementById('acterStrCanvasDataDesc'), rw = document.getElementById('acterStrCanvasDataRows');
      if (d) d.textContent = 'Syntax "' + typ + '" with comma=' + com + ' -> ' + (valid ? 'Valid' : 'Invalid') + '.';
      if (rw) renderDataRows(rw, [['Structure Case', typ], ['Comma Toggle', com ? 'Comma Present' : 'Comma Omitted'], ['Legality', valid ? 'Valid Standard English' : 'ACT Error Flagged']]);
    }
    function upd() {
      typ = typEl ? typEl.value : 'shared_subj'; com = parseInt(cEl ? cEl.value : '0', 10) === 1;
      _set('acterStrCommaV', com ? T('Keep Comma (,)', 'إبقاء الفاصلة') : T('Omit Comma', 'حذف الفاصلة'));
      redrawAll();
    }
    register(canvas, draw);
    if (typEl) typEl.addEventListener('change', upd);
    if (cEl) cEl.addEventListener('input', upd);
  })();

  /* 3. acter-punctuation: Apostrophe & Nonessential Modifier Filter */
  (function () {
    var canvas = document.getElementById('acterPctCanvas'); if (!canvas) return;
    var rEl = document.getElementById('acterPctRule'), tEl = document.getElementById('acterPctTest');
    var rule = (rEl && rEl.value) || 'its', tst = parseInt((tEl && tEl.value) || '1', 10) === 1;
    var view = { xmin: 0, xmax: 4, ymin: -1, ymax: 3, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('acterPctCanvasDataBtn'), document.getElementById('acterPctCanvasDataPanel'));
    var INFO = {
      its:      { exp: 'Substitute "it is" aloud', key: 'its (possessive) ✓', kill: 'its’ (NEVER exists!) ✗' },
      appos:    { exp: 'Cross out name -> "Botanist mapped" breaks!', key: 'Zero commas around essential name ✓', kill: ', Maya Patel, ✗' },
      dashpair: { exp: 'Verify matching mark on BOTH ends', key: '— ... — symmetrical dash pair ✓', kill: '— ... , mismatched pair ✗' },
      sv_split: { exp: 'Count subject boundary before verb', key: 'ZERO commas between Subject and Verb ✓', kill: 'Subject , Verb split ✗' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Test "Job Title + Name" with Diagnostic Mode = 1 to verify why deleting essential names leaves broken grammar.', ar: 'اختبر قاعدة اللقب والاسم المحدِّد لاكتشاف منع الفاصلتين عندما لا يستغني الكلام عن الاسم.' },
        check: function () { return rule === 'appos' && tst; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      var info = INFO[rule] || INFO.its;
      P.dot(0.85, 1.35, INDIGO, 7); P.label(0.85, 1.95, 'Anchor', INK, 'center');
      P.dot(3.15, 1.35, tst ? TEAL : AMBER2, 7); P.label(3.15, 1.95, tst ? 'Verified ✓' : 'Raw', INK, 'center');
      P.arrow(1.2, 1.35, 2.8, 1.35, tst ? TEAL : INDIGO, 2.4);
      _set('acterPctExp', info.exp); _set('acterPctKey', info.key); _set('acterPctKill', info.kill);
      var d = document.getElementById('acterPctCanvasDataDesc'), rw = document.getElementById('acterPctCanvasDataRows');
      if (d) d.textContent = 'ACT Punctuation "' + rule + '": ' + info.key + '.';
      if (rw) renderDataRows(rw, [['Punctuation Rule', rule], ['Diagnostic Step', info.exp], ['Approved Choice', info.key], ['Trap Exposed', info.kill]]);
    }
    function upd() {
      rule = rEl ? rEl.value : 'its'; tst = parseInt(tEl ? tEl.value : '1', 10) === 1;
      _set('acterPctTestV', tst ? T('Verify Active', 'الفحص مفعل') : T('Bypassed', 'معطل'));
      redrawAll();
    }
    register(canvas, draw);
    if (rEl) rEl.addEventListener('change', upd);
    if (tEl) tEl.addEventListener('input', upd);
  })();

  /* 4. acter-usage-style: Redundancy Trimmer & Register Match Simulator */
  (function () {
    var canvas = document.getElementById('acterUseCanvas'); if (!canvas) return;
    var cEl = document.getElementById('acterUseCase'), trEl = document.getElementById('acterUseTrim');
    var cs = (cEl && cEl.value) || 'redund', tr = parseInt((trEl && trEl.value) || '2', 10);
    var view = { xmin: 0, xmax: 10, ymin: 0, ymax: 10 };
    wireDataToggle(document.getElementById('acterUseCanvasDataBtn'), document.getElementById('acterUseCanvasDataPanel'));
    var MAP = {
      redund:    { old: 'past memories / return back', best: 'memories / return (DELETE extra) ✓', note: 'Removes twin redundancy', wc: 2 },
      slang:     { old: 'super awesome / totally lit', best: 'remarkable / historically significant ✓', note: 'Matches essay register', wc: 3 },
      wordy:     { old: 'at this point in time / due to the fact that', best: 'now / because ✓', note: '1 word beats 5–6 bloat words', wc: 1 },
      brief_cut: { old: 'overly terse cut dropping year', best: 'Shortest keeping ALL unique details ✓', note: 'Do NOT delete unique date cues', wc: 4 }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select "Over-Deletion Warning" at Conciseness = 3 to check when shortest choices mistakenly drop vital context.', ar: 'اختر تنبيه الحذف المفرط عند درجة ٣ لتمييز الحالة التي يبتر فيها الإيجاز معلومة ضرورية.' },
        check: function () { return cs === 'brief_cut' && tr === 3; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 28, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      P.curve(function (x) { return 10 - 0.8 * x; }, INDIGO, 2.2);
      var m = MAP[cs] || MAP.redund;
      P.dot(m.wc, 10 - 0.8 * m.wc, TEAL, 7);
      P.label(m.wc + 1.4, 10 - 0.8 * m.wc + 0.6, m.wc + 'w target', INK, 'center');
      _set('acterUseOld', m.old); _set('acterUseBest', m.best); _set('acterUseNote', m.note);
      var d = document.getElementById('acterUseCanvasDataDesc'), rw = document.getElementById('acterUseCanvasDataRows');
      if (d) d.textContent = 'Conciseness "' + cs + '" (Level ' + tr + '): ' + m.best + '.';
      if (rw) renderDataRows(rw, [['Editing Case', cs], ['Bloated Original', m.old], ['Crisp ACT Key', m.best], ['Meaning Rule', m.note]]);
    }
    function upd() {
      cs = cEl ? cEl.value : 'redund'; tr = parseInt(trEl ? trEl.value : '2', 10);
      _set('acterUseTrimV', tr === 3 ? T('Max Trim Safe', 'أقصى إيجاز آمن') : (tr === 2 ? T('Balanced', 'متوازن') : T('Light Edit', 'تعديل خفيف')));
      redrawAll();
    }
    register(canvas, draw);
    if (cEl) cEl.addEventListener('change', upd);
    if (trEl) trEl.addEventListener('input', upd);
  })();

  /* 5. acter-production-org: Paragraph Bridge & Add/Delete Relevance Lab */
  (function () {
    var canvas = document.getElementById('acterPrdCanvas'); if (!canvas) return;
    var tEl = document.getElementById('acterPrdTask'), mEl = document.getElementById('acterPrdMatch');
    var task = (tEl && tEl.value) || 'add_off', coh = parseInt((mEl && mEl.value) || '35', 10);
    var view = { xmin: 0, xmax: 100, ymin: 0, ymax: 100 };
    wireDataToggle(document.getElementById('acterPrdCanvasDataBtn'), document.getElementById('acterPrdCanvasDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Switch Editorial Decision to "Clarifies Core Claim" with Cohesion >= 80% to justify adding a supporting sentence.', ar: 'بدّل القرار إلى "توضيح الفكرة المحورية" مع ترابط ٨٠٪ فأكثر لتبرير إضافة الجملة.' },
        check: function () { return task === 'add_on' && coh >= 80; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      var keep = (task === 'add_on' || task === 'order_pron' || task === 'goal_eval') && coh >= 60;
      P.hline(60, AMBER2, [4, 4]);
      P.dot(coh, coh, keep ? TEAL : ROSE, 8);
      P.label(Math.min(82, coh + 2), Math.max(12, coh - 10), coh + '% fit', INK, 'left');
      _set('acterPrdDec', keep ? T('YES — Add / Bridge / Align ✓', 'نعم — إضافة / ربط سليم ✓') : T('NO — Delete / Off-Focus ✗', 'لا — حذف لتشتيت التركيز ✗'));
      _set('acterPrdWhy', keep ? T('Reinforces paragraph thesis cleanly ✓', 'يعزز محور الفقرة مباشرة ✓') : T('Blurs focus with unrelated trivia ✓', 'يقطع تسلسل الفقرة بمعلومة جانبية ✓'));
      _set('acterPrdBad', '"Yes, adds interesting extra trivia" (Always reject if off-focus!)');
      var d = document.getElementById('acterPrdCanvasDataDesc'), rw = document.getElementById('acterPrdCanvasDataRows');
      if (d) d.textContent = 'Production decision "' + task + '" at cohesion ' + coh + '% -> ' + (keep ? 'KEEP/ALIGN' : 'DELETE') + '.';
      if (rw) renderDataRows(rw, [['Editorial Task', task], ['Cohesion Gauge', coh + '%'], ['Verdict', keep ? 'Keep / Connect' : 'Delete / Reject']]);
    }
    function upd() {
      task = tEl ? tEl.value : 'add_off'; coh = parseInt(mEl ? mEl.value : '35', 10);
      _set('acterPrdMatchV', coh >= 65 ? coh + '% Strong Fit' : coh + '% Drift');
      redrawAll();
    }
    register(canvas, draw);
    if (tEl) tEl.addEventListener('change', upd);
    if (mEl) mEl.addEventListener('input', upd);
  })();

  /* 6. acter-key-ideas: 4-Passage Skim Map & Switcheroo Detector */
  (function () {
    var canvas = document.getElementById('acterKeyCanvas'); if (!canvas) return;
    var dEl = document.getElementById('acterKeyDom'), lEl = document.getElementById('acterKeyLine');
    var dom = (dEl && dEl.value) || 'prose', para = parseInt((lEl && lEl.value) || '2', 10);
    var view = { xmin: 0, xmax: 5, ymin: 0, ymax: 5, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('acterKeyCanvasDataBtn'), document.getElementById('acterKeyCanvasDataPanel'));
    var LOOK = {
      prose:  ['Setting & Characters', 'Core Conflict Shift', 'Climax / Tension', 'Reflective Realization'],
      social: ['Historical Baseline', 'Data Hypothesis', 'Mechanism Debate', 'Policy Implication'],
      human:  ['Artistic Subject', 'Aesthetic Method', 'Critical Contrasts', 'Creator’s Legacy'],
      natsci: ['Natural Phenomenon', 'Experimental Setup', 'Empirical Findings', 'Updated Model']
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Map Natural Science at Paragraph 3 to track Empirical Findings right after Experimental Setup.', ar: 'اعرض خريطة العلوم الطبيعية عند الفقرة ٣ لتتبع النتائج التجريبية مباشرة بعد التصميم.' },
        check: function () { return dom === 'natsci' && para === 3; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      for (var p = 1; p <= 4; p++) {
        P.dot(p, p === para ? 3.2 : 1.8, p === para ? TEAL : INDIGO, p === para ? 8 : 5);
        P.label(p, (p === para ? 3.65 : 2.2), 'P' + p, INK, 'center');
      }
      var list = LOOK[dom] || LOOK.prose;
      _set('acterKeyLook', 'P' + para + ': ' + list[(para - 1) % 4]);
      _set('acterKeyPar', 'Verify actor + verb + direction inside P' + para + ' ✓');
      _set('acterKeyMix', 'Reject merges mixing P2 noun with P4 verb ✗');
      var d = document.getElementById('acterKeyCanvasDataDesc'), rw = document.getElementById('acterKeyCanvasDataRows');
      if (d) d.textContent = 'ACT ' + dom + ' map locates "' + list[(para - 1) % 4] + '" at P' + para + '.';
      if (rw) renderDataRows(rw, [['Genre Domain', dom], ['Active Paragraph', 'Paragraph ' + para], ['Mapped Job', list[(para - 1) % 4]]]);
    }
    function upd() {
      dom = dEl ? dEl.value : 'prose'; para = parseInt(lEl ? lEl.value : '2', 10);
      _set('acterKeyLineV', 'Para ' + para);
      redrawAll();
    }
    register(canvas, draw);
    if (dEl) dEl.addEventListener('change', upd);
    if (lEl) lEl.addEventListener('input', upd);
  })();

  /* 7. acter-craft-structure: Secondary Word Sense & Perspective Analyzer */
  (function () {
    var canvas = document.getElementById('acterCrftCanvas'); if (!canvas) return;
    var mEl = document.getElementById('acterCrfMode'), tEl = document.getElementById('acterCrfTone');
    var mode = (mEl && mEl.value) || 'check', tn = parseInt((tEl && tEl.value) || '2', 10);
    var view = { xmin: -2, xmax: 4, ymin: -1, ymax: 4, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('acterCrftCanvasDataBtn'), document.getElementById('acterCrftCanvasDataPanel'));
    var SENSE = {
      check:  { trap: '"verified / examined" ✗', key: '"halted / restrained" ✓', rule: 'Plug into phrase directly!' },
      temper: { trap: '"furious mood" ✗', key: '"moderate / soften" ✓', rule: 'Context determines verb vs noun' },
      retro:  { trap: '"naive present child POV" ✗', key: '"wise adult retrospective reflection" ✓', rule: 'Track past reflection verbs ("now realize")' },
      simile: { trap: '"proves mechanism scientifically" ✗', key: '"clarifies vivid contrast intuitively" ✓', rule: 'Metaphor illustrates, rarely proves' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Inspect "Retrospective Adult POV vs Child POV" with Tone = 2 (Measured) to differentiate mature reflection.', ar: 'افحص منظور الراوي الناضج مقارنة بالطفولة عند اتزان ٢ لتحديد التحول التأملي.' },
        check: function () { return mode === 'retro' && tn === 2; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      var s = SENSE[mode] || SENSE.check;
      P.dot(0, 1, ROSE, 6); P.label(0, 0.35, 'Dict Trap', INK, 'center');
      P.dot(2.4, tn, TEAL, 8); P.label(2.4, tn + 0.35, 'Context Sense', INK, 'center');
      P.arrow(0.2, 1, 2.2, tn, INDIGO, 2.4);
      _set('acterCrfTrap', s.trap); _set('acterCrfTrue', s.key); _set('acterCrfRule', s.rule);
      var d = document.getElementById('acterCrftCanvasDataDesc'), rw = document.getElementById('acterCrftCanvasDataRows');
      if (d) d.textContent = 'Craft focus "' + mode + '" overrides trap ' + s.trap + ' with ' + s.key + '.';
      if (rw) renderDataRows(rw, [['Craft Focus', mode], ['Habitual Dict Trap', s.trap], ['Context Match', s.key], ['Verification Rule', s.rule]]);
    }
    function upd() {
      mode = mEl ? mEl.value : 'check'; tn = parseInt(tEl ? tEl.value : '2', 10);
      _set('acterCrfToneV', tn === 2 ? T('Measured', 'نبرة متزنة') : (tn === 1 ? T('Mild', 'هادئة') : T('Firm', 'حازمة')));
      redrawAll();
    }
    register(canvas, draw);
    if (mEl) mEl.addEventListener('change', upd);
    if (tEl) tEl.addEventListener('input', upd);
  })();

  /* 8. acter-integration-paired: Paired-Passage Consensus vs Clash Comparator */
  (function () {
    var canvas = document.getElementById('acterIntCanvas'); if (!canvas) return;
    var rEl = document.getElementById('acterIntRel'), aEl = document.getElementById('acterIntA');
    var rel = (rEl && rEl.value) || 'partial', stg = parseInt((aEl && aEl.value) || '3', 10);
    var view = { xmin: -3, xmax: 3, ymin: -2, ymax: 2, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('acterIntCanvasDataBtn'), document.getElementById('acterIntCanvasDataPanel'));
    var PAIR = {
      partial: { ag: 'Both cite rising light pollution', cl: 'Shield fixtures (A) vs Cutoff law (B)', how: 'Cite 1 exact line in A AND B ✓' },
      scope:   { ag: 'Urban bees aid clover diversity', cl: 'Broad benefit (A) vs Native stress (B)', how: 'Check where B restricts A’s scope ✓' },
      tone:    { ag: '1920s transit hubs reshaped suburbs', cl: 'Warm memoir (A) vs Cost critique (B)', how: 'Contrast personal tone vs budget ✓' },
      evid:    { ag: 'Sample trend lines match baseline', cl: 'Evaluative opinion vs verified datum', how: 'Separates judgment from raw fact ✓' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Use Step 1 (Passage A only) before moving to Step 3 (Both A & B) to avoid cross-passage memory slips.', ar: 'اختر المرحلة ١ (النص أ فقط) قبل المرحلة ٣ لمنع تداخل المعلومات بين النصين.' },
        check: function () { return stg === 1; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      P.dot(-1.4, 0, INDIGO, stg === 1 || stg === 3 ? 8 : 5); P.label(-1.4, 0.45, 'Passage A', INK, 'center');
      P.dot(1.4, 0, AMBER2, stg === 2 || stg === 3 ? 8 : 5); P.label(1.4, 0.45, 'Passage B', INK, 'center');
      if (stg === 3) P.arrow(-1.0, 0, 1.0, 0, TEAL, 2.5);
      var m = PAIR[rel] || PAIR.partial;
      _set('acterIntAgree', m.ag); _set('acterIntClash', m.cl); _set('acterIntHow', m.how);
      var d = document.getElementById('acterIntCanvasDataDesc'), rw = document.getElementById('acterIntCanvasDataRows');
      if (d) d.textContent = 'Paired stage ' + stg + ' (' + rel + '): ' + m.how + '.';
      if (rw) renderDataRows(rw, [['Isolation Step', stg === 1 ? 'Read A + Q(A)' : (stg === 2 ? 'Read B + Q(B)' : 'Compare Both A & B')], ['Shared Ground', m.ag], ['Clash / Split', m.cl]]);
    }
    function upd() {
      rel = rEl ? rEl.value : 'partial'; stg = parseInt(aEl ? aEl.value : '3', 10);
      _set('acterIntAV', stg === 1 ? T('A Only', 'أ فقط') : (stg === 2 ? T('B Only', 'ب فقط') : T('Both A & B', 'النصان أ وب')));
      redrawAll();
    }
    register(canvas, draw);
    if (rEl) rEl.addEventListener('change', upd);
    if (aEl) aEl.addEventListener('input', upd);
  })();
})(window.CSExplorerKit);
