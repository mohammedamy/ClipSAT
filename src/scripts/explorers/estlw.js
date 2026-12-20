/* Square-lattice interactive explorers for /estlw/ & /ar/estlw/ (EST I Literacy: Reading & Writing). */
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

  /* 1. estlw-about: EST I Literacy I + II Timing & 200-800 Estimator */
  (function () {
    var canvas = document.getElementById('estlwAboutCanvas'); if (!canvas) return;
    var fEl = document.getElementById('estlwAbFocus'), rEl = document.getElementById('estlwAbRaw');
    var foc = (fEl && fEl.value) || 'both', raw = parseInt((rEl && rEl.value) || '76', 10);
    var view = { xmin: 25, xmax: 98, ymin: 200, ymax: 820 };
    wireDataToggle(document.getElementById('estlwAboutCanvasDataBtn'), document.getElementById('estlwAboutCanvasDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Push Combined Correct >= 84/96 across Literacy I & II to project a >= 725 university score.', ar: 'ارفع الإجابات الصحيحة إلى ٨٤/٩٦ فأكثر لبلوغ تقدير ٧٢٥ فأعلى في EST Literacy.' },
        check: function () { return raw >= 84; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 38, r: 14, t: 12, b: 24 }); P.clear(); P.grid();
      P.curve(function (x) { return Math.min(800, 200 + 6.25 * x); }, TEAL, 2.3);
      var sc = Math.min(800, Math.round(200 + 6.25 * raw));
      P.hline(700, AMBER2, [4, 4]);
      P.dot(raw, sc, sc >= 700 ? TEAL : INDIGO, 7);
      P.label(Math.max(35, Math.min(88, raw)), sc + 28, sc + ' / 800', INK, 'center');
      _set('estlwAbRate', foc === 'lit1' ? T('13 min/passage (52 Qs / 65m)', '١٣ د/نص (٥٢ س / ٦٥ د)') : (foc === 'lit2' ? T('8.75 min/essay (44 Qs / 35m)', '٨.٧٥ د/مقال (٤٤ س / ٣٥ د)') : T('13 min/passage · 8.75 min/essay', '١٣ د للنص · ٨.٧٥ د للمقال')));
      _set('estlwAbScale', '~' + sc + ' / 800 ✓');
      _set('estlwAbZero', 'Zero Wrong Penalty — Answer All 96!');
      var d = document.getElementById('estlwAboutCanvasDataDesc'), rw = document.getElementById('estlwAboutCanvasDataRows');
      if (d) d.textContent = 'EST Combined raw ' + raw + '/96 projects ' + sc + '/800 (' + foc + ').';
      if (rw) renderDataRows(rw, [['Component View', foc], ['Combined Correct', raw + ' / 96'], ['Projected EST Scale', sc + ' / 800'], ['Guessing Policy', 'Zero negative marking']]);
    }
    function upd() {
      foc = fEl ? fEl.value : 'both'; raw = parseInt(rEl ? rEl.value : '76', 10);
      _set('estlwAbRawV', raw + ' / 96');
      redrawAll();
    }
    register(canvas, draw);
    if (fEl) fEl.addEventListener('change', upd);
    if (rEl) rEl.addEventListener('input', upd);
  })();

  /* 2. estlw-reading-ideas: Coupled Inference-Evidence Pair Solver */
  (function () {
    var canvas = document.getElementById('estlwIdCanvas'); if (!canvas) return;
    var pEl = document.getElementById('estlwIdPair'), lEl = document.getElementById('estlwIdLine');
    var pair = (pEl && pEl.value) || 'matched', sl = parseInt((lEl && lEl.value) || '2', 10);
    var view = { xmin: -3, xmax: 3, ymin: -2, ymax: 3, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('estlwIdCanvasDataBtn'), document.getElementById('estlwIdCanvasDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Inspect "True Inference Outside 4 Line Spans? (Trap!)" at Slice 3 to reject claims lacking evidence lines.', ar: 'افحص فخ الاستنتاج الخالي من أسطر الدليل عند النطاق ٣ لرفض الخيارات غير المسندة.' },
        check: function () { return pair === 'no_evid' && sl === 3; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      var ok = pair === 'matched' || pair === 'shift';
      P.dot(-1.5, 1.2, INDIGO, 7); P.label(-1.5, 1.7, 'Q(N) Claim', INK, 'center');
      P.dot(1.5, ok ? 1.2 : -1.0, ok ? TEAL : ROSE, 7); P.label(1.5, ok ? 1.7 : -1.45, 'Slice ' + sl, INK, 'center');
      P.arrow(-1.1, 1.2, 1.1, ok ? 1.2 : -1.0, ok ? TEAL : ROSE, 2.5);
      _set('estlwIdClaim', pair === 'shift' ? 'Full Beginning -> Shift -> End arc' : 'Coral bleached rapidly after heatwave');
      _set('estlwIdProof', ok ? 'Lines ' + (sl * 10 + 2) + '–' + (sl * 10 + 6) + ' confirm explicitly ✓' : 'Zero direct causal match in Lines ✗');
      _set('estlwIdSafe', ok ? T('COUPLED PAIR VALIDATED ✓', 'الثنائية متطابقة ✓') : T('UNSUPPORTED PAIR — REJECT ✗', 'ارتباط فاسد — مرفوض ✗'));
      var d = document.getElementById('estlwIdCanvasDataDesc'), rw = document.getElementById('estlwIdCanvasDataRows');
      if (d) d.textContent = 'Coupled test "' + pair + '" at slice ' + sl + ' -> ' + (ok ? 'PASS' : 'REJECT') + '.';
      if (rw) renderDataRows(rw, [['Pair Mode', pair], ['Target Line Slice', 'Slice ' + sl], ['Validation', ok ? 'Matched Pair ✓' : 'Broken Link ✗']]);
    }
    function upd() {
      pair = pEl ? pEl.value : 'matched'; sl = parseInt(lEl ? lEl.value : '2', 10);
      _set('estlwIdLineV', 'Lines ' + (sl * 10 + 2) + '–' + (sl * 10 + 6));
      redrawAll();
    }
    register(canvas, draw);
    if (pEl) pEl.addEventListener('change', upd);
    if (lEl) lEl.addEventListener('input', upd);
  })();

  /* 3. estlw-reading-evidence: Text Threshold + Chart Bar Integrator */
  (function () {
    var canvas = document.getElementById('estlwEvCanvas'); if (!canvas) return;
    var mEl = document.getElementById('estlwEvMode'), cEl = document.getElementById('estlwEvCut');
    var mode = (mEl && mEl.value) || 'text_plus_fig', cut = parseInt((cEl && cEl.value) || '40', 10);
    var view = { xmin: 0, xmax: 5, ymin: 0, ymax: 70 };
    wireDataToggle(document.getElementById('estlwEvCanvasDataBtn'), document.getElementById('estlwEvCanvasDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Raise Passage Cost Cut to 50% to observe both Rail (44%) and Bus (28%) drop below threshold!', ar: 'ارفع حد الجدوى من النص إلى ٥٠٪ لتشاهد سقوط القطار (٤٤٪) والحافلة (٢٨٪) دون الحد.' },
        check: function () { return cut >= 50; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      P.hline(cut, AMBER2, [4, 4]);
      P.dot(1.5, 44, 44 >= cut ? TEAL : ROSE, 8); P.label(1.5, 50, 'Rail 44%', INK, 'center');
      P.dot(3.2, 28, 28 >= cut ? TEAL : ROSE, 8); P.label(3.2, 34, 'Bus 28%', INK, 'center');
      _set('estlwEvText', 'Needs >= ' + cut + '% ridership to expand');
      _set('estlwEvBar', 'Rail = 44% | Bus = 28%');
      _set('estlwEvOk', 44 >= cut ? T('Rail meets criterion ✓', 'القطار يستوفي الشرط ✓') : T('NEITHER meets >= ' + cut + '% criterion!', 'لا أحد يبلغ حد ' + cut + '%!'));
      var d = document.getElementById('estlwEvCanvasDataDesc'), rw = document.getElementById('estlwEvCanvasDataRows');
      if (d) d.textContent = 'Passage rule (>=' + cut + '%) evaluated against Rail 44% & Bus 28%.';
      if (rw) renderDataRows(rw, [['Integration Mode', mode], ['Prose Threshold', '>= ' + cut + '%'], ['Rail vs Bus Data', '44% vs 28%'], ['Combined Answer', 44 >= cut ? 'Rail passes alone' : 'Zero qualifying modes']]);
    }
    function upd() {
      mode = mEl ? mEl.value : 'text_plus_fig'; cut = parseInt(cEl ? cEl.value : '40', 10);
      _set('estlwEvCutV', cut + '%');
      redrawAll();
    }
    register(canvas, draw);
    if (mEl) mEl.addEventListener('change', upd);
    if (cEl) cEl.addEventListener('input', upd);
  })();

  /* 4. estlw-reading-rhetoric: Rhetorical Device & Attitude Detector */
  (function () {
    var canvas = document.getElementById('estlwRhtCanvas'); if (!canvas) return;
    var dEl = document.getElementById('estlwRhtDev'), iEl = document.getElementById('estlwRhtInt');
    var dev = (dEl && dEl.value) || 'concede', urg = parseInt((iEl && iEl.value) || '2', 10);
    var view = { xmin: 0, xmax: 4, ymin: 0, ymax: 4, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('estlwRhtCanvasDataBtn'), document.getElementById('estlwRhtCanvasDataPanel'));
    var DEV = {
      concede:    { why: 'Anticipate counterargument & disarm it', tn: 'Reasoned, credible, non-dogmatic ✓', tr: 'Summarizes enemy trivia without purpose' },
      analogy:    { why: 'Clarifies unfamiliar physics intuitively', tn: 'Accessible, pedagogical ✓', tr: '"Mathematically proves thesis" (false!)' },
      anaphora:   { why: 'Builds urgent rhythmic cadence', tn: 'Earnest, persuasive emphasis ✓', tr: 'Reduces prose to dry statistics' },
      dict_irony: { why: 'Signals sharp authorial skepticism', tn: 'Critically distanced / wry ✓', tr: 'Treats scare-quoted praise as literal ✓' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Inspect "Loaded Diction / Quotation Skepticism" to catch irony traps in quotation marks.', ar: 'اختر التشكيك بعلامات التنصيص لكشف فخ أخذ الإشادة الساخرة بمعناها الحرفي.' },
        check: function () { return dev === 'dict_irony'; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      var m = DEV[dev] || DEV.concede;
      P.dot(1, urg, INDIGO, 7); P.label(1, urg + 0.35, 'Device', INK, 'center');
      P.dot(3, 3, TEAL, 8); P.label(3, 3.35, 'Intent', INK, 'center');
      P.arrow(1.3, urg, 2.7, 3, TEAL, 2.4);
      _set('estlwRhtWhy', m.why); _set('estlwRhtTone', m.tn); _set('estlwRhtTrap', m.tr);
      var d = document.getElementById('estlwRhtCanvasDataDesc'), rw = document.getElementById('estlwRhtCanvasDataRows');
      if (d) d.textContent = 'Device "' + dev + '" (Urgency ' + urg + '): ' + m.why + '.';
      if (rw) renderDataRows(rw, [['Device', dev], ['Argument Effect ("Why")', m.why], ['Attitude Match', m.tn], ['Literal Trap', m.tr]]);
    }
    function upd() {
      dev = dEl ? dEl.value : 'concede'; urg = parseInt(iEl ? iEl.value : '2', 10);
      _set('estlwRhtIntV', urg === 3 ? T('Urgent', 'ملحّ') : (urg === 2 ? T('Firm Resolve', 'حازم') : T('Calm', 'هادئ')));
      redrawAll();
    }
    register(canvas, draw);
    if (dEl) dEl.addEventListener('change', upd);
    if (iEl) iEl.addEventListener('input', upd);
  })();

  /* 5. estlw-reading-paired: Dual-Author Debate & Response Matrix */
  (function () {
    var canvas = document.getElementById('estlwPrdCanvas'); if (!canvas) return;
    var rEl = document.getElementById('estlwPrdRel'), sEl = document.getElementById('estlwPrdStage');
    var rel = (rEl && rEl.value) || 'qualify', stg = parseInt((sEl && sEl.value) || '2', 10);
    var view = { xmin: -3, xmax: 3, ymin: -2, ymax: 2, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('estlwPrdCanvasDataBtn'), document.getElementById('estlwPrdCanvasDataPanel'));
    var DEB = {
      qualify:    { p1: 'Urges strict tariff barrier', p2: 'Favors targeted R&D subsidies', rs: 'B shares goal; rejects tariffs as costly ✓' },
      counter:    { p1: 'Old sample claims thermal decline', p2: 'Satellite dataset shows steady crust', rs: 'B disputes P1 conclusion with newer data ✓' },
      scale:      { p1: '1850 manifesto on civic schools', p2: '2020 longitudinal graduation data', rs: 'B tests P1 ideal empirically ✓' },
      agree_both: { p1: 'Explicit fog-harvesting focus', p2: 'Fog-harvesting + titanium guard', rs: 'Both share fog goal (NOT titanium!) ✓' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Inspect "True Two-Text Shared Premise" at Stage 3 to distinguish mutual ground from single-text specifics.', ar: 'افحص القاسم المشترك الفعلي عند المرحلة ٣ لتمييز الاتفاق الثنائي عن تفاصيل نص واحد.' },
        check: function () { return rel === 'agree_both' && stg === 3; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      P.dot(-1.5, 0.5, INDIGO, stg === 1 ? 9 : 6); P.label(-1.5, 1.0, 'Passage 1', INK, 'center');
      P.dot(1.5, 0.5, AMBER2, stg === 2 ? 9 : 6); P.label(1.5, 1.0, 'Passage 2', INK, 'center');
      if (stg === 3) P.arrow(-1.1, 0.5, 1.1, 0.5, TEAL, 2.5);
      var m = DEB[rel] || DEB.qualify;
      _set('estlwPrdP1', m.p1); _set('estlwPrdP2', m.p2); _set('estlwPrdResp', m.rs);
      var d = document.getElementById('estlwPrdCanvasDataDesc'), rw = document.getElementById('estlwPrdCanvasDataRows');
      if (d) d.textContent = 'Paired EST debate (' + rel + ', stage ' + stg + '): ' + m.rs + '.';
      if (rw) renderDataRows(rw, [['Stage', stg === 1 ? 'P1 Alone' : (stg === 2 ? 'P2 Alone' : 'Compare P1 + P2')], ['P1 Anchor', m.p1], ['P2 Anchor', m.p2], ['Validated Synthesis', m.rs]]);
    }
    function upd() {
      rel = rEl ? rEl.value : 'qualify'; stg = parseInt(sEl ? sEl.value : '2', 10);
      _set('estlwPrdStageV', stg === 1 ? T('Solve P1 Only', 'حل ١ فقط') : (stg === 2 ? T('Solve P2 Only', 'حل ٢ فقط') : T('Merge Both Texts', 'دمج النصين')));
      redrawAll();
    }
    register(canvas, draw);
    if (rEl) rEl.addEventListener('change', upd);
    if (sEl) sEl.addEventListener('input', upd);
  })();

  /* 6. estlw-writing-expression: Editing Hierarchy & Focus-Goal Calibrator */
  (function () {
    var canvas = document.getElementById('estlwExpCanvas'); if (!canvas) return;
    var tEl = document.getElementById('estlwExpTyp'), lEl = document.getElementById('estlwExpLvl');
    var typ = (tEl && tEl.value) || 'goal', lvl = parseInt((lEl && lEl.value) || '2', 10);
    var view = { xmin: 0, xmax: 4, ymin: 0, ymax: 4, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('estlwExpCanvasDataBtn'), document.getElementById('estlwExpCanvasDataPanel'));
    var INFO = {
      goal:  { k: 'Literal alignment with goal ("show scale")', w: 'Contains concrete measurement/size ✓', f: 'Smooth prose ignoring exact goal ✗' },
      trans: { k: 'Classify S1 -> S2 logic cleanly', w: 'Single matching polarity pivot ✓', f: '3 synonym options cancel out' },
      del:   { k: 'Does proposed line serve para focus?', w: 'Delete tangential trivia cleanly ✓', f: 'Keep trivia merely because interesting ✗' },
      order: { k: 'Trace "this / such / then" pronouns', w: 'Follows antecedent immediately ✓', f: 'Splits tight cause-effect pair ✗' }
    };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select "Keep vs Delete Marginal Trivia" with Clarity Filter = 3 to enforce paragraph focus over trivia.', ar: 'اختر قاعدة الإضافة والحذف عند مستوى الدقة ٣ لترجيح وحدة الموضوع على المعلومات الجانبية.' },
        check: function () { return typ === 'del' && lvl === 3; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      var m = INFO[typ] || INFO.goal;
      P.dot(1, 1.5, INDIGO, 7); P.label(1, 2.0, 'Goal Prompt', INK, 'center');
      P.dot(3, lvl, TEAL, 8); P.label(3, Math.min(3.5, lvl + 0.35), 'Fit: ' + lvl + '/3', INK, 'center');
      P.arrow(1.3, 1.5, 2.7, lvl, TEAL, 2.4);
      _set('estlwExpKey', m.k); _set('estlwExpWin', m.w); _set('estlwExpFail', m.f);
      var d = document.getElementById('estlwExpCanvasDataDesc'), rw = document.getElementById('estlwExpCanvasDataRows');
      if (d) d.textContent = 'EST Editing "' + typ + '" (Filter ' + lvl + '): ' + m.w + '.';
      if (rw) renderDataRows(rw, [['Editing Task', typ], ['Primary Gate', m.k], ['Approved Edit', m.w], ['Trap Exposed', m.f]]);
    }
    function upd() {
      typ = tEl ? tEl.value : 'goal'; lvl = parseInt(lEl ? lEl.value : '2', 10);
      _set('estlwExpLvlV', lvl === 3 ? T('Literal Proof', 'برهان حرفي') : (lvl === 2 ? T('Strict Tone', 'أسلوب منضبط') : T('Surface Check', 'فحص أولي')));
      redrawAll();
    }
    register(canvas, draw);
    if (tEl) tEl.addEventListener('change', upd);
    if (lEl) lEl.addEventListener('input', upd);
  })();

  /* 7. estlw-writing-conventions: Inverted Subject, Tense & Idiom Checker */
  (function () {
    var canvas = document.getElementById('estlwGrmCanvas'); if (!canvas) return;
    var rEl = document.getElementById('estlwGrmRule'), sEl = document.getElementById('estlwGrmSubj');
    var rule = (rEl && rEl.value) || 'invert', num = parseInt((sEl && sEl.value) || '2', 10);
    var view = { xmin: 0, xmax: 5, ymin: 0, ymax: 4, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('estlwGrmCanvasDataBtn'), document.getElementById('estlwGrmCanvasDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Flip to "Each of the fifty manuscripts..." with Singular (1) to reinforce Each/Every = ALWAYS singular!', ar: 'اختر عبارة Each مع المفرد (١) لترسيخ قاعدة إفراد الفعل مع Each دائماً.' },
        check: function () { return rule === 'each' && num === 1; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      var sg = (num === 1 || rule === 'each');
      P.dot(1.15, 2.2, INDIGO, 7); P.label(1.15, 2.85, sg ? 'Subj: Singular' : 'Subj: Plural', INK, 'center');
      P.dot(3.85, 2.2, TEAL, 8); P.label(3.85, 2.85, sg ? 'sits / depicts / is' : 'sit / depict / are', INK, 'center');
      P.arrow(1.55, 2.2, 3.45, 2.2, TEAL, 2.4);
      _set('estlwGrmOrder', rule === 'each' ? 'Each (always singular head!)' : (sg ? 'Ancient scroll sits inside vault' : 'Ancient manuscripts sit inside vault'));
      _set('estlwGrmKey', sg ? 'sits / depicts / has been ✓' : 'sit / depict / have been ✓');
      _set('estlwGrmWhy', rule === 'invert' ? 'Prepositional phrase NEVER governs verb' : (rule === 'each' ? 'Each/Every ignores plural after "of"' : 'Match timeline / like-with-like target'));
      var d = document.getElementById('estlwGrmCanvasDataDesc'), rw = document.getElementById('estlwGrmCanvasDataRows');
      if (d) d.textContent = 'Agreement "' + rule + '" -> ' + (sg ? 'Singular verb' : 'Plural verb') + '.';
      if (rw) renderDataRows(rw, [['Rule Focus', rule], ['Decoded Order', sg ? 'Singular Head' : 'Plural Head'], ['Valid Verb', sg ? 'sits / has / is' : 'sit / have / are']]);
    }
    function upd() {
      rule = rEl ? rEl.value : 'invert'; num = parseInt(sEl ? sEl.value : '2', 10);
      _set('estlwGrmSubjV', num === 1 ? T('Singular Subject', 'فاعل مفرد') : T('Plural Subject', 'فاعل جمع'));
      redrawAll();
    }
    register(canvas, draw);
    if (rEl) rEl.addEventListener('change', upd);
    if (sEl) sEl.addEventListener('input', upd);
  })();

  /* 8. estlw-writing-punctuation: Punctuation Legal Matrix & Super-Comma Lab */
  (function () {
    var canvas = document.getElementById('estlwPctCanvas'); if (!canvas) return;
    var tEl = document.getElementById('estlwPctType'), eEl = document.getElementById('estlwPctEss');
    var typ = (tEl && tEl.value) || 'that_which', ess = parseInt((eEl && eEl.value) || '1', 10) === 1;
    var view = { xmin: 0, xmax: 5, ymin: 0, ymax: 4, hideTickNumbers: true, square: false };
    wireDataToggle(document.getElementById('estlwPctCanvasDataBtn'), document.getElementById('estlwPctCanvasDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Toggle Essential = 0 (Extra Detail) to watch restrictive "that" switch into comma-bracketed ", which ..., ".', ar: 'اجعل التوصيف زائداً (٠) لتلاحظ التحول من that بلا فواصل إلى , which , بفواصل.' },
        check: function () { return typ === 'that_which' && !ess; }
      });
    }
    function draw(ctx, w, ht) {
      var P = new Plot(ctx, w, ht, view, { l: 24, r: 14, t: 12, b: 22 }); P.clear(); P.grid();
      var yPos = ess ? 2.45 : 1.5;
      P.dot(1.15, yPos, INDIGO, 7); P.label(1.15, yPos + 0.55, ess ? 'Essential' : 'Removable', INK, 'center');
      P.dot(3.85, yPos, TEAL, 8); P.label(3.85, yPos + 0.55, typ === 'super_semi' ? '; Dividers' : (ess ? 'Zero Commas' : ', which ,'), INK, 'center');
      P.arrow(1.55, yPos, 3.45, yPos, TEAL, 2.4);
      var mk = typ === 'super_semi' ? 'Semicolons separate City, Country items ✓' : (typ === 'colon_frag' ? 'Complete IC required BEFORE colon ✓' : (ess ? 'Zero commas + restrictive "that" ✓' : 'Pair commas around ", which ..., " ✓'));
      var ex = typ === 'super_semi' ? 'Fez, Morocco; Tunis, Tunisia; and Oslo, Norway.' : (typ === 'colon_frag' ? 'Packed three supplies: rope, salt, and maps.' : (ess ? 'Soils that drain slowly starve roots.' : 'Our soil, which drains well, thrives.'));
      var bn = typ === 'colon_frag' ? 'Broken "included: water..." ✗' : 'Comma before "that" OR "IC, IC" splice ✗';
      _set('estlwPctMark', mk); _set('estlwPctEx', ex); _set('estlwPctBan', bn);
      var d = document.getElementById('estlwPctCanvasDataDesc'), rw = document.getElementById('estlwPctCanvasDataRows');
      if (d) d.textContent = 'EST Punctuation "' + typ + '" (Essential=' + ess + '): ' + mk + '.';
      if (rw) renderDataRows(rw, [['Check Rule', typ], ['Clause Type', ess ? 'Essential Modifier' : 'Extra Parenthetical'], ['Approved Syntax', mk]]);
    }
    function upd() {
      typ = tEl ? tEl.value : 'that_which'; ess = parseInt(eEl ? eEl.value : '1', 10) === 1;
      _set('estlwPctEssV', ess ? T('Essential (No Comma)', 'مقيد (بلا فواصل)') : T('Extra (, which ,)', 'إضافي بفواصل'));
      redrawAll();
    }
    register(canvas, draw);
    if (tEl) tEl.addEventListener('change', upd);
    if (eEl) eEl.addEventListener('input', upd);
  })();
})(window.CSExplorerKit);
