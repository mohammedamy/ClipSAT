/* Interactive explorers for /gmatvr/ & /ar/gmatvr/ (GMAT Focus Edition — Verbal Reasoning). */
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

  /* 1. gmatvr-about: Verbal 23-Q Pacing across CR Items & RC Passages */
  (function () {
    var canvas = document.getElementById('gmatvrAboutCanvas'); if (!canvas) return;
    var crEl = document.getElementById('gmatvrAboutCr'), rcEl = document.getElementById('gmatvrAboutRc');
    var nCr = parseInt((crEl && crEl.value) || '11', 10);
    var pRc = parseInt((rcEl && rcEl.value) || '4', 10);
    wireDataToggle(document.getElementById('gmatvrAboutDataBtn'), document.getElementById('gmatvrAboutDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Configure 11 CR items and 4 RC passages to balance CR timing near 1.85 min/Q with 3.0 min review buffer.', ar: 'اضبط 11 سؤال تفكير نقدي و4 نصوص قراءة لموازنة الزمن بمعدل 1.85 دقيقة/سؤال وفائض 3 دقائق للمراجعة.' },
        check: function () { return nCr === 11 && pRc === 4; }
      });
    }
    function draw(ctx, w, ht) {
      var view = { xmin: 0, xmax: 24, ymin: 0, ymax: 48 };
      var P = new Plot(ctx, w, ht, view, { l: 38, r: 14, t: 14, b: 26 }); P.clear(); P.grid();
      var nRcQ = 23 - nCr;
      var crMin = nCr * 1.85;
      var rcReadMin = pRc * 2.5;
      var rcQMin = nRcQ * 0.95;
      var revBuf = Math.max(0, 45 - crMin - rcReadMin - rcQMin);
      P.segment(4, 0, 4, crMin, INDIGO, 22);
      P.segment(12, 0, 12, rcReadMin + rcQMin, AMBER2, 22);
      P.segment(20, 0, 20, revBuf, revBuf >= 2.5 ? TEAL : ROSE, 22);
      P.label(4, crMin + 2, 'CR: ' + crMin.toFixed(1) + 'm', INK, 'center');
      P.label(12, rcReadMin + rcQMin + 2, 'RC: ' + (rcReadMin + rcQMin).toFixed(1) + 'm', INK, 'center');
      P.label(20, revBuf + 2, 'Buf: ' + revBuf.toFixed(1) + 'm', INK, 'center');
      _set('gmatvrAboutCrSec', (crMin / nCr).toFixed(2) + (T(' min/Q', ' د/سؤال')));
      _set('gmatvrAboutRcSec', nRcQ + (T(' Qs', ' سؤال')));
      _set('gmatvrAboutRev', revBuf.toFixed(1) + (T(' min', ' دقيقة')));
      var d = document.getElementById('gmatvrAboutDataDesc'), rw = document.getElementById('gmatvrAboutDataRows');
      if (d) d.textContent = nCr + ' CR items (' + crMin.toFixed(1) + 'm) + ' + pRc + ' RC passages (' + nRcQ + ' Qs) -> ' + revBuf.toFixed(1) + ' min review reserve.';
      if (rw) renderDataRows(rw, [['CR Allocation', nCr + ' Qs (' + crMin.toFixed(1) + ' min)'], ['RC Passages & Qs', pRc + ' passages (' + nRcQ + ' Qs)'], ['RC Total Budget', (rcReadMin + rcQMin).toFixed(1) + ' min'], ['Review Reserve', revBuf.toFixed(1) + ' min']]);
    }
    function upd() {
      nCr = parseInt(crEl ? crEl.value : '11', 10);
      pRc = parseInt(rcEl ? rcEl.value : '4', 10);
      redrawAll();
    }
    register(canvas, draw);
    if (crEl) crEl.addEventListener('input', upd);
    if (rcEl) rcEl.addEventListener('input', upd);
  })();

  /* 2. gmatvr-cr-structure-boldface: Argument Role & Pivot Mapper */
  (function () {
    var canvas = document.getElementById('gmatvrStructCanvas'); if (!canvas) return;
    var tEl = document.getElementById('gmatvrStructTone'), cEl = document.getElementById('gmatvrStructChain');
    var tone = parseInt((tEl && tEl.value) || '2', 10);
    var depth = parseInt((cEl && cEl.value) || '2', 10);
    wireDataToggle(document.getElementById('gmatvrStructDataBtn'), document.getElementById('gmatvrStructDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select Pivot Strength = 3 (Strong Counter-Claim) and Inference Depth = 2 to inspect Concession -> Intermediate -> Main Conclusion.', ar: 'اختر قوة المنعطف 3 وعمق الاستدلال 2 لملاحظة بنية الاعتراض المؤقت فالنتيجة المتوسطة فالنتيجة النهائية.' },
        check: function () { return tone === 3 && depth === 2; }
      });
    }
    function draw(ctx, w, ht) {
      var view = { xmin: -3, xmax: 3, ymin: -2, ymax: 3 };
      var P = new Plot(ctx, w, ht, view, { l: 18, r: 18, t: 16, b: 18 }); P.clear(); P.grid();
      var bf1 = tone === 1 ? T('Supporting Premise', 'مقدمة داعمة') : (tone === 2 ? T('Conceded Evidence', 'حقيقة مُسلّم بها') : T('Countered Position', 'رأي معارض للكاتب'));
      var bf2 = depth === 1 ? T('Background Fact', 'خلفية وصفية') : (depth === 2 ? T('Intermediate Claim', 'نتيجة وسيطة') : T('Main Conclusion', 'الاستنتاج الرئيسي'));
      var align = tone === 3 ? T('Full Rebuttal Pivot', 'انقلاب كامل على الرأي') : (tone === 2 ? T('Qualified Concession', 'استدراك مقيد') : T('Linear Support Chain', 'سلسلة دعم مباشرة'));
      P.dot(-2.0, tone === 3 ? -1.0 : 1.0, tone === 3 ? ROSE : INDIGO, 8);
      P.label(-2.0, tone === 3 ? -1.45 : 1.45, 'BF 1: ' + bf1, INK, 'center');
      P.dot(0.0, 0.5, AMBER2, 7);
      P.label(0.0, 0.95, tone >= 2 ? 'Pivot ("Yet / However")' : 'Bridge ("Since")', INK, 'center');
      P.dot(2.0, depth >= 2 ? 1.8 : 0.4, TEAL, 8);
      P.label(2.0, (depth >= 2 ? 1.8 : 0.4) + 0.45, 'BF 2: ' + bf2, INK, 'center');
      P.arrow(-2.0, tone === 3 ? -1.0 : 1.0, 0.0, 0.5, AMBER2, 2.2);
      P.arrow(0.0, 0.5, 2.0, depth >= 2 ? 1.8 : 0.4, TEAL, 2.5);
      _set('gmatvrStructBf1', bf1);
      _set('gmatvrStructBf2', bf2);
      _set('gmatvrStructAlign', align);
      var d = document.getElementById('gmatvrStructDataDesc'), rw = document.getElementById('gmatvrStructDataRows');
      if (d) d.textContent = 'Boldface 1 (' + bf1 + ') connects via ' + align + ' to Boldface 2 (' + bf2 + ').';
      if (rw) renderDataRows(rw, [['Highlighted BF-1', bf1], ['Pivot Mechanism', align], ['Highlighted BF-2', bf2], ['Chain Layers', depth + ' tier(s)']]);
    }
    function upd() {
      tone = parseInt(tEl ? tEl.value : '2', 10);
      depth = parseInt(cEl ? cEl.value : '2', 10);
      redrawAll();
    }
    register(canvas, draw);
    if (tEl) tEl.addEventListener('input', upd);
    if (cEl) cEl.addEventListener('input', upd);
  })();

  /* 3. gmatvr-cr-assumptions: Negation Test Truth Lab */
  (function () {
    var canvas = document.getElementById('gmatvrAssumpCanvas'); if (!canvas) return;
    var qEl = document.getElementById('gmatvrAssumpQuant'), gEl = document.getElementById('gmatvrAssumpGap');
    var qForm = parseInt((qEl && qEl.value) || '2', 10);
    var gapAl = parseInt((gEl && gEl.value) || '2', 10);
    wireDataToggle(document.getElementById('gmatvrAssumpDataBtn'), document.getElementById('gmatvrAssumpDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Test Quantifier Form = 1 (All -> Not All) with Aligned Bridge to see why Necessary Assumptions collapse under negation.', ar: 'جرّب صيغة المكمم 1 (الكل -> ليس الكل) مع تطابق الفجوة لترى انهيار الاستنتاج عند النفي.' },
        check: function () { return qForm === 1 && gapAl === 2; }
      });
    }
    function draw(ctx, w, ht) {
      var view = { xmin: -3, xmax: 3, ymin: -2, ymax: 3 };
      var P = new Plot(ctx, w, ht, view, { l: 18, r: 18, t: 16, b: 18 }); P.clear(); P.grid();
      var neg = qForm === 1 ? 'Not All (At Least 1 Fails)' : (qForm === 2 ? 'None (Zero X)' : 'Fewer Than Expected');
      var collapses = gapAl === 2 && qForm <= 2;
      var imp = collapses ? T('Conclusion Collapses ✗', 'ينهار الاستنتاج ✗') : T('Conclusion Survives', 'يبقى الاستنتاج قائماً');
      var verd = collapses ? T('Necessary Assumption ✓', 'افتراض ضروري صحيح ✓') : T('Not Required (Eliminate)', 'غير لازم للنتيجة');
      P.dot(-1.6, 0.8, INDIGO, 8); P.label(-1.6, 1.35, 'Premise', INK, 'center');
      P.dot(0.0, collapses ? -1.0 : 1.0, collapses ? ROSE : MUTED, 8); P.label(0.0, collapses ? -1.45 : 1.45, 'Negated: ' + neg, INK, 'center');
      P.dot(1.8, collapses ? -0.4 : 1.2, collapses ? ROSE : TEAL, 8); P.label(1.8, collapses ? -0.85 : 1.65, imp, INK, 'center');
      P.segment(-1.6, 0.8, 0.0, collapses ? -1.0 : 1.0, AMBER2, 2.2);
      P.segment(0.0, collapses ? -1.0 : 1.0, 1.8, collapses ? -0.4 : 1.2, collapses ? ROSE : TEAL, 2.2);
      _set('gmatvrAssumpNeg', neg);
      _set('gmatvrAssumpImpact', imp);
      _set('gmatvrAssumpVerdict', verd);
      var d = document.getElementById('gmatvrAssumpDataDesc'), rw = document.getElementById('gmatvrAssumpDataRows');
      if (d) d.textContent = 'Negating form ' + qForm + ' gives "' + neg + '" -> ' + imp + ' (' + verd + ').';
      if (rw) renderDataRows(rw, [['Logical Negation', neg], ['Bridge Match', gapAl === 2 ? 'Direct Term Gap' : 'Off-Scope / Out of Gap'], ['Conclusion Outcome', imp], ['GMAT Verdict', verd]]);
    }
    function upd() {
      qForm = parseInt(qEl ? qEl.value : '2', 10);
      gapAl = parseInt(gEl ? gEl.value : '2', 10);
      redrawAll();
    }
    register(canvas, draw);
    if (qEl) qEl.addEventListener('input', upd);
    if (gEl) gEl.addEventListener('input', upd);
  })();

  /* 4. gmatvr-cr-strengthen-weaken: Treated vs Control Group Causal Simulator */
  (function () {
    var canvas = document.getElementById('gmatvrStrWkCanvas'); if (!canvas) return;
    var dEl = document.getElementById('gmatvrStrWkDiff'), cEl = document.getElementById('gmatvrStrWkCtrl');
    var gT = parseInt((dEl && dEl.value) || '18', 10);
    var gC = parseInt((cEl && cEl.value) || '3', 10);
    wireDataToggle(document.getElementById('gmatvrStrWkDataBtn'), document.getElementById('gmatvrStrWkDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Raise Control Change gC to match Treated Gain gT (Net Lift = 0) to demonstrate how a baseline parity weakens causation.', ar: 'ارفع تغيّر المجموعة الضابطة ليتساوى مع المجموعة المعالجة (فارق 0) لإثبات إضعاف العلاقة السببية.' },
        check: function () { return gC >= gT && gT > 0; }
      });
    }
    function draw(ctx, w, ht) {
      var view = { xmin: 0, xmax: 4, ymin: 0, ymax: 35 };
      var P = new Plot(ctx, w, ht, view, { l: 38, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      var net = gT - gC;
      P.segment(1.2, 0, 1.2, gT, TEAL, 24);
      P.segment(2.8, 0, 2.8, gC, AMBER2, 24);
      P.label(1.2, gT + 1.8, 'Treated +' + gT + '%', INK, 'center');
      P.label(2.8, gC + 1.8, 'Control +' + gC + '%', INK, 'center');
      var imp = net >= 10 ? T('Strongly Strengthens', 'تقوّي الحجة بقوة') : (net <= 2 ? T('Severely Weakens (Secular Trend)', 'تُضعف الحجة (تأثير عام)') : T('Mildly Ambiguous', 'أثر متوسط / غير حاسم'));
      var key = Math.abs(net) >= 8 ? T('High Diagnostic Value', 'قيمة تشخيصية عالية') : T('Baseline Parity Trap', 'تشابه المجموعتين يلغي السببية');
      _set('gmatvrStrWkNet', (net >= 0 ? '+' : '') + net + ' pts');
      _set('gmatvrStrWkImpact', imp);
      _set('gmatvrStrWkKey', key);
      var d = document.getElementById('gmatvrStrWkDataDesc'), rw = document.getElementById('gmatvrStrWkDataRows');
      if (d) d.textContent = 'Treated +' + gT + '% vs Control +' + gC + '% yields Net Lift ' + net + ' pts -> ' + imp + '.';
      if (rw) renderDataRows(rw, [['Treated Cohort', '+' + gT + '%'], ['Control Cohort', '+' + gC + '%'], ['Net Causal Lift', (net >= 0 ? '+' : '') + net + ' pts'], ['CR Impact', imp]]);
    }
    function upd() {
      gT = parseInt(dEl ? dEl.value : '18', 10);
      gC = parseInt(cEl ? cEl.value : '3', 10);
      redrawAll();
    }
    register(canvas, draw);
    if (dEl) dEl.addEventListener('input', upd);
    if (cEl) cEl.addEventListener('input', upd);
  })();

  /* 5. gmatvr-cr-paradox-flaws: Subset Overlap Thresholds (A+B-100) */
  (function () {
    var canvas = document.getElementById('gmatvrFlawCanvas'); if (!canvas) return;
    var pEl = document.getElementById('gmatvrFlawP'), qEl = document.getElementById('gmatvrFlawQ');
    var pA = parseInt((pEl && pEl.value) || '70', 10);
    var pB = parseInt((qEl && qEl.value) || '65', 10);
    wireDataToggle(document.getElementById('gmatvrFlawDataBtn'), document.getElementById('gmatvrFlawDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Set pA >= 80% and pB >= 75% so guaranteed overlap min(A ∩ B) exceeds 50% ("Most Have Both").', ar: 'ارفع pA >= 80% و pB >= 75% ليصبح التقاطع المضمون أكبر من 50%.' },
        check: function () { return pA + pB - 100 > 50; }
      });
    }
    function draw(ctx, w, ht) {
      var view = { xmin: 0, xmax: 100, ymin: 0, ymax: 4 };
      var P = new Plot(ctx, w, ht, view, { l: 34, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      var minOv = Math.max(0, pA + pB - 100), maxOv = Math.min(pA, pB);
      P.segment(0, 2.8, pA, 2.8, INDIGO, 14);
      P.segment(100 - pB, 1.8, 100, 1.8, AMBER2, 14);
      if (minOv > 0) P.segment(100 - pB, 0.8, pA, 0.8, TEAL, 14);
      P.label(pA / 2, 3.25, 'Trait A: ' + pA + '%', INK, 'center');
      P.label(100 - pB / 2, 2.25, 'Trait B: ' + pB + '%', INK, 'center');
      P.label((100 - pB + pA) / 2, 1.2, 'Min Overlap: ' + minOv + '%', minOv > 50 ? TEAL : INK, 'center');
      var mostTxt = minOv > 50 ? T('YES (>50% Guaranteed)', 'نعم (أغلبية مضمونة)') : T('Not Guaranteed', 'غير مضمون');
      _set('gmatvrFlawMin', minOv + '%');
      _set('gmatvrFlawMax', maxOv + '%');
      _set('gmatvrFlawMost', mostTxt);
      var d = document.getElementById('gmatvrFlawDataDesc'), rw = document.getElementById('gmatvrFlawDataRows');
      if (d) d.textContent = 'Shares ' + pA + '% and ' + pB + '% force overlap in [' + minOv + '%, ' + maxOv + '%].';
      if (rw) renderDataRows(rw, [['Trait A', pA + '%'], ['Trait B', pB + '%'], ['Guaranteed Minimum', minOv + '%'], ['"Most Have Both"?', mostTxt]]);
    }
    function upd() {
      pA = parseInt(pEl ? pEl.value : '70', 10);
      pB = parseInt(qEl ? qEl.value : '65', 10);
      redrawAll();
    }
    register(canvas, draw);
    if (pEl) pEl.addEventListener('input', upd);
    if (qEl) qEl.addEventListener('input', upd);
  })();

  /* 6. gmatvr-rc-main-purpose: RC Passage Archetype & Opening Verb Matcher */
  (function () {
    var canvas = document.getElementById('gmatvrRcMainCanvas'); if (!canvas) return;
    var aEl = document.getElementById('gmatvrRcMainArch'), tEl = document.getElementById('gmatvrRcMainTone');
    var arch = parseInt((aEl && aEl.value) || '1', 10);
    var caveat = parseInt((tEl && tEl.value) || '2', 10);
    wireDataToggle(document.getElementById('gmatvrRcMainDataBtn'), document.getElementById('gmatvrRcMainDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select Archetype 2 (Competing Hypotheses) with Author Caveat Level = 2 to see Balanced Evaluation alignment.', ar: 'اختر النمط 2 (الفرضيات المتنافسة) مع التحفظ 2 لملاحظة التطابق مع النبرة التحليلية المتزنة.' },
        check: function () { return arch === 2 && caveat === 2; }
      });
    }
    function draw(ctx, w, ht) {
      var view = { xmin: -3, xmax: 3, ymin: -2, ymax: 3 };
      var P = new Plot(ctx, w, ht, view, { l: 18, r: 18, t: 16, b: 18 }); P.clear(); P.grid();
      var MAP = {
        1: { verb: 'Reassess / Challenge', scope: 'Old View vs New Evidence', tone1: 'Cautious Revision', tone2: 'Measured Skepticism' },
        2: { verb: 'Compare / Weigh', scope: 'Theory A vs Theory B', tone1: 'Neutral Synthesis', tone2: 'Balanced Evaluation' },
        3: { verb: 'Explain / Trace Mechanism', scope: 'Cause -> Intermediate -> Result', tone1: 'Descriptive Exposition', tone2: 'Qualified Explanation' }
      };
      var m = MAP[arch] || MAP[1];
      var toneOut = caveat === 1 ? m.tone1 : m.tone2;
      P.dot(-1.6, 1.4, INDIGO, 8); P.label(-1.6, 1.85, 'Para 1: Setup', INK, 'center');
      P.dot(0.0, 0.2, AMBER2, 8); P.label(0.0, -0.35, 'Verb: ' + m.verb, INK, 'center');
      P.dot(1.7, 1.5, TEAL, 8); P.label(1.7, 1.95, m.scope, INK, 'center');
      P.arrow(-1.6, 1.4, 0.0, 0.2, INDIGO, 2.2);
      P.arrow(0.0, 0.2, 1.7, 1.5, TEAL, 2.4);
      _set('gmatvrRcMainVerb', m.verb);
      _set('gmatvrRcMainScope', m.scope + ' ✓');
      _set('gmatvrRcMainToneOut', toneOut);
      var d = document.getElementById('gmatvrRcMainDataDesc'), rw = document.getElementById('gmatvrRcMainDataRows');
      if (d) d.textContent = 'Archetype ' + arch + ' maps to opening verb "' + m.verb + '" with tone "' + toneOut + '".';
      if (rw) renderDataRows(rw, [['Passage Archetype', String(arch)], ['Opening Verb', m.verb], ['Full-Passage Scope', m.scope], ['Author Tone', toneOut]]);
    }
    function upd() {
      arch = parseInt(aEl ? aEl.value : '1', 10);
      caveat = parseInt(tEl ? tEl.value : '2', 10);
      redrawAll();
    }
    register(canvas, draw);
    if (aEl) aEl.addEventListener('input', upd);
    if (tEl) tEl.addEventListener('input', upd);
  })();

  /* 7. gmatvr-rc-inference-detail: Modifier Strictness & Certainty Inflation Check */
  (function () {
    var canvas = document.getElementById('gmatvrRcInfCanvas'); if (!canvas) return;
    var mEl = document.getElementById('gmatvrRcInfTextMod'), cEl = document.getElementById('gmatvrRcInfChoiceMod');
    var mT = parseInt((mEl && mEl.value) || '2', 10);
    var mC = parseInt((cEl && cEl.value) || '3', 10);
    wireDataToggle(document.getElementById('gmatvrRcInfDataBtn'), document.getElementById('gmatvrRcInfDataPanel'));
    var TIERS = { 1: 'May / Sometimes', 2: 'Often / Usually', 3: 'Always / Proves' };
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Match Choice Strength <= Textual Qualification (mC <= mT) to produce a Safe Deductive Inference.', ar: 'اجعل قوة البديل أقل من أو تساوي درجة التأكيد في النص (mC <= mT) لاستخراج استنتاج آمن.' },
        check: function () { return mC <= mT; }
      });
    }
    function draw(ctx, w, ht) {
      var view = { xmin: 0, xmax: 4, ymin: 0, ymax: 4 };
      var P = new Plot(ctx, w, ht, view, { l: 38, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      var diff = mC - mT;
      P.segment(1.2, 0, 1.2, mT, TEAL, 24);
      P.segment(2.8, 0, 2.8, mC, diff > 0 ? ROSE : INDIGO, 24);
      P.label(1.2, mT + 0.3, 'Text (' + TIERS[mT] + ')', INK, 'center');
      P.label(2.8, mC + 0.3, 'Choice (' + TIERS[mC] + ')', INK, 'center');
      var leak = diff > 0 ? 'Overstated (+' + diff + ' tier)' : 'Within Bounds (' + diff + ')';
      var st = diff > 0 ? T('Trap — Too Extreme ✗', 'فخ — تعميم مفرط ✗') : T('Valid Paraphrase ✓', 'استنتاج منضبط ✓');
      var fix = diff > 0 ? T('Downgrade choice qualifier', 'اختر صياغة أهدأ وأقرب للنص') : T('Scope & modality aligned', 'التأكيد متوافق مع النص');
      _set('gmatvrRcInfLeak', leak);
      _set('gmatvrRcInfStatus', st);
      _set('gmatvrRcInfFix', fix);
      var d = document.getElementById('gmatvrRcInfDataDesc'), rw = document.getElementById('gmatvrRcInfDataRows');
      if (d) d.textContent = 'Text tier ' + mT + ' (' + TIERS[mT] + ') vs Choice tier ' + mC + ' (' + TIERS[mC] + ') -> ' + st + '.';
      if (rw) renderDataRows(rw, [['Passage Certainty', TIERS[mT]], ['Choice Certainty', TIERS[mC]], ['Modality Gap', leak], ['Verdict', st]]);
    }
    function upd() {
      mT = parseInt(mEl ? mEl.value : '2', 10);
      mC = parseInt(cEl ? cEl.value : '3', 10);
      redrawAll();
    }
    register(canvas, draw);
    if (mEl) mEl.addEventListener('input', upd);
    if (cEl) cEl.addEventListener('input', upd);
  })();

  /* 8. gmatvr-rc-business-science: Survivorship Bias Simulator */
  (function () {
    var canvas = document.getElementById('gmatvrRcSciCanvas'); if (!canvas) return;
    var eEl = document.getElementById('gmatvrRcSciExit'), sEl = document.getElementById('gmatvrRcSciSurv');
    var exitPct = parseInt((eEl && eEl.value) || '40', 10);
    var survRet = parseInt((sEl && sEl.value) || '20', 10);
    wireDataToggle(document.getElementById('gmatvrRcSciDataBtn'), document.getElementById('gmatvrRcSciDataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Increase Exited Firms Share to 50% (at Survivor Return 20%) to see true cohort return halve to 10.0%.', ar: 'ارفع نسبة الشركات المنسحبة إلى 50% عند عائد 20% لترى انخفاض العائد الحقيقي للعينة إلى النصف (10%).' },
        check: function () { return exitPct === 50 && survRet === 20; }
      });
    }
    function draw(ctx, w, ht) {
      var view = { xmin: 0, xmax: 4, ymin: 0, ymax: 35 };
      var P = new Plot(ctx, w, ht, view, { l: 38, r: 16, t: 16, b: 26 }); P.clear(); P.grid();
      var trueRet = ((100 - exitPct) / 100) * survRet;
      var gap = survRet - trueRet;
      P.segment(1.2, 0, 1.2, survRet, ROSE, 24);
      P.segment(2.8, 0, 2.8, trueRet, TEAL, 24);
      P.label(1.2, survRet + 1.8, 'Survivor Only: ' + survRet.toFixed(1) + '%', INK, 'center');
      P.label(2.8, trueRet + 1.8, 'True Cohort: ' + trueRet.toFixed(1) + '%', INK, 'center');
      var crit = exitPct >= 20 ? T('Survivorship Bias', 'تحيّز البقاء') : T('Low Attrition Window', 'تسرّب محدود');
      _set('gmatvrRcSciTrue', trueRet.toFixed(1) + '%');
      _set('gmatvrRcSciGap', '+' + gap.toFixed(1) + ' pts');
      _set('gmatvrRcSciCrit', crit);
      var d = document.getElementById('gmatvrRcSciDataDesc'), rw = document.getElementById('gmatvrRcSciDataRows');
      if (d) d.textContent = exitPct + '% exited firms inflate survivor return (' + survRet + '%) vs true cohort (' + trueRet.toFixed(1) + '%).';
      if (rw) renderDataRows(rw, [['Exited Share', exitPct + '%'], ['Survivor-Only Mean', survRet + '%'], ['True Cohort Return', trueRet.toFixed(1) + '%'], ['Inflation Gap', '+' + gap.toFixed(1) + ' pts']]);
    }
    function upd() {
      exitPct = parseInt(eEl ? eEl.value : '40', 10);
      survRet = parseInt(sEl ? sEl.value : '20', 10);
      redrawAll();
    }
    register(canvas, draw);
    if (eEl) eEl.addEventListener('input', upd);
    if (sEl) sEl.addEventListener('input', upd);
  })();
})(window.ClipSATCanvas);
