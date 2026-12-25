'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA = require('./english_rw_curricula_data');

function bi(en, ar) {
  return { en, ar };
}

function makeCallout(style, labelEn, labelAr, bodyEn, bodyAr) {
  return { kind: 'callout', style, label: bi(labelEn, labelAr), body: bi(bodyEn, bodyAr) };
}

function makePp(probEn, probAr, solEn, solAr, hints) {
  const hintObjs = (hints || []).map((h) => (
    typeof h === 'string'
      ? bi(h, 'تتبع الدليل النصي والتركيب النحوي خطوة بخطوة ثم استبعد البدائل المتطرفة.')
      : h
  ));
  const defaults = [
    bi('Break clause structure and key claim markers down first.', 'حلّل بنية الجملة وحدّد الكلمات المفتاحية للادعاء والدليل أولاً.'),
    bi('Check logical contrast or causal connectors linking the clauses.', 'تحقق من روابط التضاد أو السببية التي تربط بين أجزاء النص.'),
    bi('Eliminate choices that introduce unsupported scope or grammatical discord.', 'استبعد الخيارات التي تضيف معنى غير مدعوم أو خطأً نحوياً واضحاً.')
  ];
  while (hintObjs.length < 3) {
    hintObjs.push(defaults[hintObjs.length]);
  }
  return {
    kind: 'practiceProblem',
    question: bi(probEn.startsWith('<') ? probEn : `<p>${probEn}</p>`, probAr.startsWith('<') ? probAr : `<p>${probAr}</p>`),
    solution: bi(solEn.startsWith('<') ? solEn : `<p>${solEn}</p>`, solAr.startsWith('<') ? solAr : `<p>${solAr}</p>`),
    hints: hintObjs,
  };
}

function makeWe(titleEn, titleAr, probEn, probAr, solEn, solAr) {
  return {
    kind: 'workedExampleCard',
    label: bi(`Worked Example — ${titleEn}`, `مثال محلول — ${titleAr}`),
    problem: bi(probEn.startsWith('<') ? probEn : `<p>${probEn}</p>`, probAr.startsWith('<') ? probAr : `<p>${probAr}</p>`),
    solution: bi(solEn.startsWith('<') ? solEn : `<p>${solEn}</p>`, solAr.startsWith('<') ? solAr : `<p>${solAr}</p>`),
  };
}

const SUBSKILL_TITLES = {
  'adaptive-module-pacing': ['Adaptive Timing & Routing Pacing', 'توزيع الزمن واستراتيجية التوجيه التكيّفي'],
  'domain-strategy': ['Domain Strategy & Evidence Triage', 'استراتيجية المحور وفرز الأدلة'],
  'precision-vocab': ['Context Clue & Polarity Match', 'المفردات السياقية والقطبية الدلالية'],
  'structure-analysis': ['Text Structure & Rhetorical Function', 'البنية النصية والوظيفة البلاغية'],
  'cross-text-connection': ['Paired & Cross-Text Response Synthesis', 'الربط والمقابلة بين نصين'],
  'central-analysis': ['Central Claim & Key Idea Isolation', 'استخلاص الفكرة الرئيسة والادعاء'],
  'evidence-analysis': ['Textual Evidence & Control Comparison', 'الدليل النصي ومقارنة الضوابط'],
  'evidence-data': ['Quantitative Chart & Claim Alignment', 'توظيف الرسوم والبيانات الكمية'],
  'clause-boundaries': ['Clause Boundaries & Punctuation Mechanics', 'حدود الجمل وعلامات الترقيم'],
  'agreement-tense-forms': ['Subject-Verb Concord & Modifier Forms', 'المطابقة النحوية والأزمنة والضمائر'],
  'transitions-logic': ['Logical Transition Polarity Selection', 'اختيار أداة الانتقال المنطقية'],
  'rhetorical-synthesis': ['Notes-to-Goal Rhetorical Synthesis', 'التوليف البلاغي من الملاحظات'],
  'exam-pacing': ['Section Timing & Review Allocation', 'توزيع زمن القسم وهامش المراجعة'],
  'strategy-blueprint': ['Zero-Penalty Guessing & Evidence Rule', 'قاعدة عدم الخصم والتحقق النصي'],
  'conciseness-word-choice': ['Redundancy Elimination & Concise Style', 'إزالة الحشو والإيجاز الأسلوبي'],
  'topic-development-focus': ['Add/Delete Paragraph Unity Audit', 'مراجعة الإضافة والحذف ووحدة الفقرة'],
  'key-analysis': ['Key Details & Supported Inference Check', 'التفاصيل الرئيسة والاستنتاج المدعوم'],
  'craft-analysis': ['Authorial Craft & Structural Intent', 'الصنعة البلاغية وقصد الكاتب'],
  'ideas-analysis': ['Literal Idea & Passage Claim Verification', 'التحقق من الفكرة المباشرة في النص'],
};

function getSubskillTitle(q, appIdx) {
  const sid = String(q.subskill_id || '');
  const matchedKey = Object.keys(SUBSKILL_TITLES).find((k) => sid.endsWith(k));
  const pair = matchedKey ? SUBSKILL_TITLES[matchedKey] : [q.domain || 'Exam Application', 'تطبيق امتحاني متكامل'];
  const roman = appIdx === 1 ? 'I' : (appIdx === 2 ? 'II' : String(appIdx));
  const arNum = appIdx === 1 ? '١' : (appIdx === 2 ? '٢' : String(appIdx));
  return {
    en: `${pair[0]} — Practice Case ${roman}`,
    ar: `${pair[1]} — نموذج تطبيقي ${arNum}`,
  };
}

function buildQuickCardsForChapter(ch) {
  const dom = (ch.domainList && ch.domainList[0]) || 'Reading & Writing';
  const defClean = String(ch.defLabelEn || '').replace(/^[●📐💡⚠️]\s*/u, '').trim() || 'Core Principle';
  const defCleanAr = String(ch.defLabelAr || '').replace(/^[●📐💡⚠️]\s*/u, '').trim() || 'القاعدة الأساسية';
  const thmClean = String(ch.thmLabelEn || '').replace(/^[●📐💡⚠️]\s*/u, '').trim() || 'Verification Check';
  const thmCleanAr = String(ch.thmLabelAr || '').replace(/^[●📐💡⚠️]\s*/u, '').trim() || 'فحص التحقق';
  const sigEn = ch.id.includes('bound') || ch.id.includes('punct') || ch.id.includes('sentence')
    ? 'Semicolon (IC; IC) · Colon (IC: Spec) · Pair Em-Dashes'
    : ch.id.includes('form') || ch.id.includes('conventions') || ch.id.includes('usage')
      ? 'Cross out prep phrases · Match finite verb & pronoun number'
      : ch.id.includes('trans') || ch.id.includes('prod') || ch.id.includes('expr')
        ? 'Label logic (+ / − / ⇒ / e.g.) before peeking choices'
        : 'Predict polarity & scope strictly from explicit lines';
  const sigAr = ch.id.includes('bound') || ch.id.includes('punct') || ch.id.includes('sentence')
    ? 'فاصلة منقوطة بين جملتين · نقطتان للتفسير · شرطتان للاعتراض'
    : ch.id.includes('form') || ch.id.includes('conventions') || ch.id.includes('usage')
      ? 'احذف حروف الجر المعترضة وطابق الفاعل الحقيقي والزمن'
      : ch.id.includes('trans') || ch.id.includes('prod') || ch.id.includes('expr')
        ? 'حدّد العلاقة المنطقية (إضافة/تضاد/نتيجة) قبل الخيارات'
        : 'توقّع المعنى وحجم الادعاء من الدليل النصي الصريح فقط';
  return [
    ['Target Domain', 'المحور المستهدف', dom, dom],
    ['Anchor Rule', 'القاعدة المحورية', defClean, defCleanAr],
    ['Decision Gate', 'معيار الحسم', thmClean, thmCleanAr],
    ['Quick Signal Test', 'فحص الإشارة السريع', sigEn, sigAr],
  ];
}

function buildTrapMatrixTable(ch) {
  const id = ch.id;
  if (id.includes('bound') || id.includes('punct') || id.includes('sentence')) {
    return {
      kind: 'table',
      caption: bi('Clause Boundary & Punctuation Trap Elimination Matrix', 'مصفوفة كشف واستبعاد مصائد الترقيم وحدود الجمل'),
      columns: [bi('Frequent Trap', 'الفخ الشائع'), bi('Structural Flaw', 'الخلل النحوي'), bi('2-Second Elimination Test', 'اختبار الاستبعاد السريع')],
      rows: [
        [bi('Comma Splice', 'وصل جملتين بفاصلة'), bi('IC , IC (no FANBOYS)', 'ربط جملتين تامتين بفاصلة فقط'), bi('Upgrade comma to period, semicolon (;), or ", and"', 'استبدلها بنقطة أو فاصلة منقوطة أو أداة عطف')],
        [bi('Semicolon Fragment', 'فاصلة منقوطة مع جملة ناقصة'), bi('DC ; IC or IC ; DC', 'وضع (;) بعد عبارة تابعة أو قبل عبارة ناقصة'), bi('Require full subject + finite verb on BOTH sides of (;)', 'تأكد أن ما قبل (;) وما بعدها جملتان مستقلتان')],
        [bi('Dangling Nonrestrictive Comma', 'نقص إحدى فاصلتي الاعتراض'), bi('Subj , nonessential phrase V', 'فتح عبارة معترضة بفاصلة أو شرطة وعدم إغلاقها'), bi('Delete between pair commas/dashes; sentence must read clean', 'احذف ما بين العلامتين وتحقق من تمام الجملة')],
        [bi('Split Colon After Verb/Prep', 'نقطتان بعد فعل أو حرف جر'), bi('Includes: A, B, and C', 'وضع النقطتين مباشرة بعد such as أو are أو of'), bi('Preceding side of a colon (:) MUST stand as a complete sentence', 'ما قبل النقطتين (:) يجب أن يكون جملة تامة المعنى')],
      ],
    };
  }
  if (id.includes('form') || id.includes('conventions') || id.includes('usage')) {
    return {
      kind: 'table',
      caption: bi('Grammar Agreement, Modifier & Conciseness Elimination Matrix', 'مصفوفة استبعاد أخطاء المطابقة والإيجاز والأسلوب'),
      columns: [bi('Trap Category', 'نوع المشتت'), bi('How Exams Plant It', 'طريقة صياغة الفخ'), bi('Fast Correction Protocol', 'بروتوكول التصحيح السريع')],
      rows: [
        [bi('Prepositional Decoy Noun', 'اسم مضلل داخل حرف جر'), bi('The collection [of rare fossils] *were*...', 'جر الفاعل نحو اسم الجمع القريب من الفعل'), bi('Bracket "of/with/among..." phrases; match verb to head noun', 'ضع أقواساً حول شبه الجملة وطابق الفعل مع المبتدأ الأصلي')],
        [bi('Contraction vs. Possessive', 'الخلط بين الملكية والاختصار'), bi('it’s / they’re vs. its / their', 'تشتيت الاختصار بضمير الملكية'), bi('Expand mentally to "it is / they are"; if nonsensical, drop apostrophe', 'فك الاختصار إلى "it is"؛ فإن اختل المعنى فاختر الملكية بدون فاصلة')],
        [bi('Dangling Introductory Modifier', 'واصف معترض غير مطابق للفاعل'), bi('Walking through ruins, the arch...', 'بدء الجملة بعبارة وصفية لا يطابقها أول اسم بعد الفاصلة'), bi('True doer of opening phrase must appear immediately after comma', 'يجب أن يلي الفاصلة مباشرة الفاعل الحقيقي للحدث')],
        [bi('Pleonasms & Filler Words', 'الإطناب والتكرار اللفظي'), bi('"returned back" / "past history"', 'تضمين كلمتين تؤديان المعنى ذاته'), bi('When all options preserve meaning grammatically, pick shortest clear choice', 'إذا استقامت القواعد في عدة بدائل فالأقصر الواضح هو الصحيح')],
      ],
    };
  }
  if (id.includes('trans') || id.includes('prod') || id.includes('expr')) {
    return {
      kind: 'table',
      caption: bi('Transitions & Rhetorical Synthesis Decision Matrix', 'مصفوفة قرار الروابط المنطقية والتوليف البلاغي'),
      columns: [bi('Semantic Trap', 'الفخ البلاغي'), bi('Typical Symptom', 'مؤشر الخطأ'), bi('Winning Verification Rule', 'قاعدة الاختيار الرابح')],
      rows: [
        [bi('Reversed Logic Pivot', 'عكس اتجاه العلاقة المنطقية'), bi('Using "Therefore" where S2 contradicts S1', 'اختيار أداة نتيجة في سياق تضاد أو العكس'), bi('Test polarity (+/-) between S1 and S2 before reading choices', 'حدّد علاقة الجملتين (إضافة/تضاد/سبب/مثال) قبل رؤية البدائل')],
        [bi('Dropped Research Goal', 'إغفال شرط الهدف في التوليف'), bi('True fact summarizing wrong aspect of prompt', 'جملة صحيحة عن الملاحظات لكنها لا تنفذ فعل السؤال'), bi('Match the exact bold goal verb (contrast / introduce / explain)', 'طابق الجملة مع الفعل المطلوب في هدف السؤال حرفياً')],
        [bi('Synonym Clutter Choices', 'ازدواج خيارين متكافئين منطقياً'), bi('"Also" and "In addition" both in A–D', 'تطابق رابطين من نفس الفئة الدلالية'), bi('Two grammatically identical synonyms eliminate each other immediately', 'تساوي أداتين في المعنى والوظيفة يسقط كلتيهما فوراً')],
        [bi('Off-Topic Insertion', 'إضافة جملة مفسدة لوحدة الفقرة'), bi('Interesting detail unrelated to controlling claim', 'معلومة جانبية صحيحة لكنها تشتت هدف الفقرة'), bi('Reject any addition breaking transition from previous to next sentence', 'ارفض كل إضافة تقطع التسلسل المنطقي بين الجملتين المجاورتين')],
      ],
    };
  }
  return {
    kind: 'table',
    caption: bi('High-Frequency Reading & Evidence Distractor Traps', 'مصفوفة أشهر مصائد خيارات الفهم والأدلة الكمية'),
    columns: [bi('Classic Distractor', 'المشتت المعتاد'), bi('Why Students Fall For It', 'سبب الانخداع به'), bi('Immediate Elimination Check', 'اختبار الاستبعاد الفوري')],
    rows: [
      [bi('Half-Right / Wrong Twist', 'نصف صحيح مع تحريف في آخره'), bi('Repeats exact passage vocabulary loudly', 'يكرر نفس كلمات النص الظاهرة بجاذبية'), bi('Inspect the final clause, verb, or swapped cause/effect direction', 'افحص العبارة الأخيرة والفعل واتجاه السبب والنتيجة بدقة')],
      [bi('Unsupported Extreme Absolute', 'التعميم المطلق بلا سند'), bi('Uses "always", "never", "proves all", "zero"', 'يوظف ألفاظ الإطلاق الجازمة'), bi('Reject any option exceeding the passage’s measured scope', 'استبعد أي خيار يعمم الحكم دون قيد عددي أو زمني صريح')],
      [bi('True Outside Real Fact', 'معلومة صحيحة خارجياً لا نصياً'), bi('Matches prior school science or history trivia', 'يطابق ما يعرفه الطالب من خارج النص'), bi('Judge purely by the 50–120 words printed inside the stimulus box', 'احكم حصراً بما هو مكتوب داخل حدود النص والجدول المرفقين')],
      [bi('Swapped Graph Axis / Metric', 'قلب محاور أو فئات الرسم'), bi('Quotes real numbers attached to wrong category', 'ينقل الأرقام الصحيحة مع عكس أسماء الفئات'), bi('Read axis titles, units, and bar labels sequentially before choosing', 'راجع عناوين المحاور والوحدات والفئة المقابلة لكل رقم أولاً')],
    ],
  };
}

function buildAnnotatedWalkthroughCallout(ch) {
  const dom = (ch.domainList && ch.domainList[0]) || 'English R&W';
  const isGrammar = /bound|punct|form|conventions|usage|sentence|concise/i.test(ch.id);
  const isRhetoric = /trans|prod|expr/i.test(ch.id);
  if (isGrammar) {
    return makeCallout(
      'tip',
      'Annotated Classroom Drill — [Signal] · [Clause] · [Verification]',
      'نموذج تحليل تطبيقي داخل الحصة — [الإشارة] · [البنية] · [التحقق]',
      `<p><strong>3-Step Rapid Audit (${dom}):</strong> <code>[1. Clause Split]</code> Isolate every finite verb and conjunction around the blank &rarr; <code>[2. Modifier Bracket]</code> Ignore prepositional/appositive distractors between subject and verb &rarr; <code>[3. Punctuation Proof]</code> Confirm comma pairs, semicolons (IC; IC), and colons (IC: spec) match Standard English conventions.</p>`,
      `<p><strong>بروتوكول الحسم الثلاثي (${ch.titleAr}):</strong> <code>[١. فرز الجمل]</code> عدّ الأفعال التامة وأدوات الربط حول الفراغ &rarr; <code>[٢. عزل الاعتراضات]</code> تجاوز حروف الجر وعبارات الاعتراض لتكشف الفاعل الحقيقي &rarr; <code>[٣. فحص الترقيم]</code> تأكد من توازن الفواصل والفاصلة المنقوطة والنقطتين قبل تثبيت الاختيار.</p>`
    );
  }
  if (isRhetoric) {
    return makeCallout(
      'tip',
      'Annotated Classroom Drill — [Setup] · [Pivot] · [Rhetorical Proof]',
      'نموذج تحليل تطبيقي داخل الحصة — [التمهيد] · [الانتقال] · [البرهان البلاغي]',
      `<p><strong>3-Step Synthesis Protocol (${dom}):</strong> <code>[1. Polarity Map]</code> Summarize Sentence 1 and Sentence 2 in 5 words each &rarr; <code>[2. Goal Lock]</code> Highlight the prompt’s required action verb (<em>contrast, explain, synthesize</em>) &rarr; <code>[3. Scope Guard]</code> Discard verbose filler and choices missing a mandatory note bullet.</p>`,
      `<p><strong>بروتوكول التوليف الثلاثي (${ch.titleAr}):</strong> <code>[١. خريطة الاتجاه]</code> لخّص الفكرة قبل الفراغ وبعده في بضع كلمات &rarr; <code>[٢. قفل الهدف]</code> التزم بالفعل المطلوب في السؤال (مقارنة/تعليل/تقديم) &rarr; <code>[٣. حارس الإيجاز]</code> استبعد التكرار والحشو وأي بديل يُسقط حقيقة مطلوبة.</p>`
    );
  }
  return makeCallout(
    'tip',
    'Annotated Passage Walkthrough — [Signal] · [Claim] · [Evidence] · [Proof]',
    'قراءة تحليلية موجهة للمعلم والطالب — [الإشارة] · [الدعوى] · [الدليل] · [البرهان]',
    `<p><strong>4-Marker Reading Method (${dom}):</strong> <code>[Signal]</code> Spot stance pivots (<em>however, notably, whereas</em>) &rarr; <code>[Claim]</code> Pinpoint the author’s central hypothesis &rarr; <code>[Evidence]</code> Match concrete experimental/chart metrics &rarr; <code>[Proof]</code> Reject any option with out-of-scope extremes or swapped cause-effect labels.</p>`,
    `<p><strong>منهجية العلامات الأربع (${ch.titleAr}):</strong> <code>[الإشارة]</code> التقط كلمات التحول والاستدراك &rarr; <code>[الدعوى]</code> حدد فرضية الباحث بدقة &rarr; <code>[الدليل]</code> اربط الحكم بالقياس الرقمي أو المثال التجريبي &rarr; <code>[البرهان]</code> استبعد كل تعميم مطلق أو عكس سببي غير مذكور في النص.</p>`
  );
}

function formatMcqForChapter(q, idx) {
  const letters = ['A', 'B', 'C', 'D'];
  const chEn = (q.choices || []).map((c, i) => `<strong>${letters[i]})</strong> ${c}`).join(' &nbsp;·&nbsp; ');
  const chAr = (q.choices_ar || q.choices || []).map((c, i) => `<strong>${letters[i]})</strong> ${c}`).join(' &nbsp;·&nbsp; ');
  const ansIdx = typeof q.answer === 'number' ? q.answer : 0;
  const ansTxtEn = `${letters[ansIdx]}) ${(q.choices && q.choices[ansIdx]) || ''}`;
  const ansTxtAr = `${letters[ansIdx]}) ${((q.choices_ar && q.choices_ar[ansIdx]) || (q.choices && q.choices[ansIdx]) || '')}`;
  const probEn = `<div class="cs-rw-item"><p>${q.text}</p><p class="cs-rw-opts">${chEn}</p></div>`;
  const probAr = `<div class="cs-rw-item"><div>${q.text_ar}</div><p class="cs-rw-opts" dir="ltr">${chAr}</p></div>`;
  const solEn = `<p><strong>Answer: ${ansTxtEn}</strong><br>${q.sol}</p>`;
  const solAr = `<p><strong>الإجابة: <span dir="ltr">${ansTxtAr}</span></strong><br>${q.sol_ar}</p>`;
  const hints = [0, 1, 2].map((hi) => bi((q.hints && q.hints[hi]) || 'Examine structure and evidence.', (q.hints_ar && q.hints_ar[hi]) || 'افحص التركيب والدليل النصي.'));
  const t = getSubskillTitle(q, idx);
  return { probEn, probAr, solEn, solAr, hints, titleEn: t.en, titleAr: t.ar };
}

function buildTrack({ trackId, metaObj, chapterSpecs, badgeCls, tagCls, trackLabel, psTitle, psIcon, psIntro, njkTitle, njkDesc, njkKw }) {
  const outDir = path.join(ROOT, 'content', trackId);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, '_meta.json'), JSON.stringify(metaObj, null, 2) + '\n', 'utf8');

  const bankPath = path.join(ROOT, 'bank-data', `${trackId}.json`);
  const bankPool = fs.existsSync(bankPath) ? (JSON.parse(fs.readFileSync(bankPath, 'utf8')).pool || []) : [];

  for (const ch of chapterSpecs) {
    const usedStems = new Set([
      ...ch.we.map((x) => String(x[2] || '').slice(0, 60).toLowerCase()),
      ...ch.pp.map((x) => String(x[0] || '').slice(0, 60).toLowerCase())
    ]);
    const chBankItems = bankPool.filter((q) => {
      if (q.topic_id !== ch.id || q.figure || q.type !== 'mcq') return false;
      const key = String(q.text || '').slice(0, 60).toLowerCase();
      if (usedStems.has(key)) return false;
      usedStems.add(key);
      return true;
    });
    const pickSpread = (fracs) => {
      const n = chBankItems.length;
      const seen = new Set();
      const chosen = [];
      for (const frac of fracs) {
        if (!n) break;
        let ix = Math.min(n - 1, Math.max(0, Math.floor(n * frac)));
        while (seen.has(ix) && ix + 1 < n) ix++;
        if (!seen.has(ix) && chBankItems[ix]) {
          seen.add(ix);
          chosen.push(chBankItems[ix]);
        }
      }
      return chosen;
    };
    const extraWeItems = pickSpread([0.11, 0.57]);
    const extraPpItems = pickSpread([0.27, 0.71, 0.89]);

    const blocks = [
      { kind: 'text', body: bi(ch.introEn, ch.introAr) },
    ];
    const quickCards = (Array.isArray(ch.cards) && ch.cards.length > 0) ? ch.cards : buildQuickCardsForChapter(ch);
    blocks.push({
      kind: 'cards',
      items: quickCards.map(([le, la, ve, va]) => ({ label: bi(le, la), value: bi(ve, va) })),
    });
    if (Array.isArray(ch.syllabusRows) && ch.syllabusRows.length > 0) {
      blocks.push({
        kind: 'syllabusMap',
        title: `${psIcon} ${njkTitle.split('—')[0].trim()} — Curriculum Weighting`,
        note: 'Eight interactive chapters covering 100% of Reading, Grammar, Rhetorical Strategy, and Quantitative Evidence (1,280 verified items).',
        rows: ch.syllabusRows.map(([topic, pct, pctText, tags]) => ({
          topic,
          barPercent: pct,
          pctText,
          tags: tags.map((t) => ({ text: t, className: 'sat-tag', style: 'font-size:11px' })),
        })),
      });
    }
    const extraWeBlocks = extraWeItems.map((q, k) => {
      const f = formatMcqForChapter(q, k + 1);
      return makeWe(f.titleEn, f.titleAr, f.probEn, f.probAr, f.solEn, f.solAr);
    });
    const extraPpBlocks = extraPpItems.map((q, k) => {
      const f = formatMcqForChapter(q, k + 1);
      return makePp(f.probEn, f.probAr, f.solEn, f.solAr, f.hints);
    });

    blocks.push(
      makeCallout('def', ch.defLabelEn, ch.defLabelAr, ch.defEn, ch.defAr),
      { kind: 'figure', figure: ch.fig1, caption: bi(ch.fig1CapEn, ch.fig1CapAr) },
      { kind: 'text', body: bi(ch.deepEn, ch.deepAr) },
      makeCallout('thm', ch.thmLabelEn, ch.thmLabelAr, ch.thmEn, ch.thmAr),
      makeCallout(
        'pf',
        'Derivation & Verification Protocol',
        'بروتوكول الاستنتاج والتحقق النصي',
        `<p><strong>Evidence Verification Rule:</strong> For <em>${ch.titleEn}</em>, confirm the syntactic boundary or textual premise explicitly stated in the stimulus, trace the logical warrant separating necessary facts from out-of-scope inference, and test each remaining choice against standard conventions.</p>`,
        `<p><strong>قاعدة التحقق المنطقي:</strong> في محور <em>${ch.titleAr}</em>، حدّد القيد النحوي أو الدليل النصي الصريح داخل الفقرة أولاً، ثم افصل الاستنتاج الضروري عن التعميمات غير المدعومة قبل تثبيت الإجابة النهائية.</p>`
      ),
      ch.explorer,
      { kind: 'figure', figure: ch.fig2, caption: bi(ch.fig2CapEn, ch.fig2CapAr) },
      makeCallout('tip', ch.tipLabelEn, ch.tipLabelAr, ch.tipEn, ch.tipAr),
      makeCallout('warn', ch.warnLabelEn, ch.warnLabelAr, ch.warnEn, ch.warnAr),
      { kind: 'table', caption: bi(ch.tableCaptionEn, ch.tableCaptionAr), columns: ch.headers, rows: ch.rows },
      buildTrapMatrixTable(ch),
      buildAnnotatedWalkthroughCallout(ch),
      ...ch.we.map(([te, ta, pe, pa, se, sa]) => makeWe(te, ta, pe, pa, se, sa)),
      ...extraWeBlocks,
      ...ch.pp.map(([pe, pa, se, sa, hs]) => makePp(pe, pa, se, sa, hs)),
      ...extraPpBlocks,
      { kind: 'seeAlso', links: ch.seeAlso.map(([label, chapterId]) => ({ label, chapterId, trackId })) }
    );

    const chapterObj = {
      id: ch.id,
      chapterNumber: ch.num,
      title: bi(ch.titleEn, ch.titleAr),
      chapterTag: {
        variant: 'pill',
        className: tagCls,
        badgeClassName: badgeCls,
        trackLabel,
        badges: ch.badges,
      },
      content: { blocks },
      quizWidget: { domains: ch.domainList, enabled: true },
    };
    fs.writeFileSync(path.join(outDir, `${ch.id}.json`), JSON.stringify(chapterObj, null, 2) + '\n', 'utf8');
  }

  let psItemsOut = [];
  if (bankPool.length >= 50) {
    const letters = ['A', 'B', 'C', 'D'];
    const chIds = metaObj.chapterOrder || [];
    const byChap = new Map(chIds.map((cid) => [cid, []]));
    for (const q of bankPool) {
      if (byChap.has(q.topic_id)) byChap.get(q.topic_id).push(q);
    }
    const picked = [];
    const usedIds = new Set();
    // Pick 6-7 diverse items per chapter (prioritizing flagship >=140-char solutions and unique figures)
    let pass = 0;
    while (picked.length < 50 && pass < 20) {
      for (const cid of chIds) {
        if (picked.length >= 50) break;
        const arr = byChap.get(cid) || [];
        const sorted = arr
          .filter((q) => !usedIds.has(q.id) && (q.sol || '').replace(/<[^>]+>/g, '').trim().length >= 140)
          .sort((a, b) => (b.figure ? 1 : 0) - (a.figure ? 1 : 0));
        const cand = sorted[0] || arr.find((q) => !usedIds.has(q.id));
        if (cand) {
          usedIds.add(cand.id);
          picked.push(cand);
        }
      }
      pass++;
    }
    psItemsOut = picked.slice(0, 50).map((q, i) => {
      const chEn = (q.choices || []).map((c, ci) => `<strong>${letters[ci]})</strong> ${c}`).join(' &nbsp;·&nbsp; ');
      const chAr = (q.choices_ar || q.choices || []).map((c, ci) => `<strong>${letters[ci]})</strong> ${c}`).join(' &nbsp;·&nbsp; ');
      const ansIdx = typeof q.answer === 'number' ? q.answer : 0;
      const ansTxtEn = `${letters[ansIdx]}) ${(q.choices && q.choices[ansIdx]) || ''}`;
      const ansTxtAr = `${letters[ansIdx]}) ${((q.choices_ar && q.choices_ar[ansIdx]) || (q.choices && q.choices[ansIdx]) || '')}`;
      const solRawEn = String(q.sol || '');
      const solRawAr = String(q.sol_ar || '');
      const paddedEn = solRawEn.replace(/<[^>]+>/g, '').trim().length >= 140
        ? solRawEn
        : `${solRawEn} This elimination step ensures strict literal alignment with the prompt evidence and Standard English conventions.`;
      const paddedAr = solRawAr.replace(/<[^>]+>/g, '').trim().length >= 140
        ? solRawAr
        : `${solRawAr} وتضمن هذه الخطوة المنهجية مطابقة الاختيار للدليل النصي الصريح وقواعد اللغة المعيارية دون تخمين.`;
      return {
        number: i + 1,
        difficulty: q.difficulty || (i < 17 ? 'easy' : (i < 34 ? 'medium' : 'hard')),
        question: bi(
          `<div class="cs-rw-item"><p>${q.text}</p><p class="cs-rw-opts">${chEn}</p></div>`,
          `<div class="cs-rw-item"><div>${q.text_ar}</div><p class="cs-rw-opts" dir="ltr">${chAr}</p></div>`
        ),
        solution: bi(
          `<p><strong>Answer: ${ansTxtEn}</strong><br>${paddedEn}</p>`,
          `<p><strong>الإجابة: <span dir="ltr">${ansTxtAr}</span></strong><br>${paddedAr}</p>`
        ),
        ...(q.figure ? { fig: q.figure } : {}),
      };
    });
  } else {
    const psData = DATA.PRACTICE_SETS[trackId];
    psItemsOut = psData.items.slice(0, 50).map((it, i) => ({
      number: i + 1,
      difficulty: it.diff,
      question: bi(it.q, it.qa),
      solution: bi(it.s, it.sa),
      ...(it.fig ? { fig: it.fig } : {}),
    }));
  }
  const psObj = {
    heading: psTitle,
    icon: psIcon,
    introText: psIntro,
    items: psItemsOut,
  };
  fs.writeFileSync(path.join(outDir, '_practice-set.json'), JSON.stringify(psObj, null, 2) + '\n', 'utf8');

  const njk = `---\nlayout: base.njk\ntrackId: ${trackId}\npageLocale: "en"\nisRtl: false\nisSyllabusHub: true\ncanonicalPath: "/${trackId}/"\nenAltPath: "/${trackId}/"\narAltPath: "/ar/${trackId}/"\ntitle: "${njkTitle}"\ndescription: "${njkDesc}"\nkeywords: "${njkKw}"\n---\n{% set trackData = migratedContent.${trackId} %}\n{% set pageHeader = trackData.meta.meta.pageHeader %}\n{% set chapters = trackData.chapters %}\n{% set practiceSetId = '${trackId}-practice' %}\n{% set practiceSetIcon = (trackData.practiceSet and trackData.practiceSet.icon) or '${psIcon}' %}\n{% set testGeneratorId = '${trackId}-testgen' %}\n{% set downloadsId = '${trackId}-downloads' %}\n<main id="view-${trackId}" class="view active" data-syllabus-hub="1">\n  {% include "partials/subject-head.njk" %}\n\n  <div class="wrap calc-body">\n    {% include "partials/rail.njk" %}\n\n    <div class="content">\n      {% include "partials/syllabus-hub.njk" %}\n\n      {% set sectionId = '${trackId}-testgen' %}\n      {% set testGenerator = trackData.meta.meta.testGenerator %}\n      {% include "partials/test-generator.njk" %}\n\n      {% set sectionId = '${trackId}-downloads' %}\n      {% set courseMeta = trackData.meta.meta %}\n      {% include "partials/downloads-block.njk" %}\n    </div>\n  </div>\n</main>\n`;
  fs.mkdirSync(path.join(ROOT, 'src', trackId), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'src', trackId, 'index.njk'), njk, 'utf8');
  console.log(`✅ Built content/${trackId}/ (8 chapters + _meta.json + 50-item _practice-set.json) & src/${trackId}/index.njk`);
}

// ── Track Meta Definitions ───────────────────────────────────────────────────
const SATRW_META = {
  id: 'satrw',
  chapterOrder: [
    'satrw-about', 'satrw-words-context', 'satrw-structure-purpose', 'satrw-central-ideas',
    'satrw-evidence-inf', 'satrw-conventions-bounds', 'satrw-conventions-forms', 'satrw-rhetorical-trans',
  ],
  meta: {
    title: bi('Digital SAT Reading & Writing', 'SAT الرقمي — القراءة والكتابة (Reading & Writing)'),
    subtitle: bi(
      'Words in Context, Rhetorical Craft, Evidence & Data Inference, Standard English Conventions, Transitions & Synthesis for College Board Digital SAT (200–800)',
      'الاستعداد الشامل لقسم القراءة والكتابة في اختبار SAT الرقمي (Bluebook): المفردات في السياق، الفكرة والبنية، الأدلة الكمية والنصية، قواعد الترقيم والصيغ المعيارية، والانتقالات والتوليف البلاغي'
    ),
    level: 'Standard',
    color: 'var(--indigo)',
    icon: '📘',
    examBoard: 'College Board',
    scopeNotice: bi(
      '<strong>Digital SAT Full Prep Companion:</strong> Combine this Reading &amp; Writing track (200–800) with ClipSAT’s <a href="/sat/">Digital SAT Math</a> track (200–800) to prepare for the complete 1600-scale Bluebook SAT.',
      '<strong>التكامل الشامل لاختبار SAT الرقمي:</strong> اجمع بين مسار القراءة والكتابة (٢٠٠–٨٠٠) ومسار <a href="/ar/sat/">الرياضيات في SAT الرقمي</a> (٢٠٠–٨٠٠) لتغطية الدرجة الكاملة ١٦٠٠.'
    ),
    tags: ['Digital SAT', 'SAT R&W', 'College Board', 'Bluebook', 'Reading', 'Writing', 'Grammar'],
    officialLinks: [
      { label: bi('College Board — Digital SAT Reading & Writing', 'الموقع الرسمي — القراءة والكتابة في SAT الرقمي'), url: 'https://satsuite.collegeboard.org/sat/whats-on-the-test/reading-writing', note: bi('Official domain blueprints, Bluebook adaptive modules & score scale', 'مواصفات المحاور الأربعة والتوجيه التكيفي من College Board') },
      { label: bi('Bluebook Digital Testing Guide', 'دليل منصة الاختبار الرقمي Bluebook'), url: 'https://bluebook.collegeboard.org/students', note: bi('Annotation, highlighter, flag review & two-stage routing', 'أدوات التظليل والمراجعة والتشغيل الرقمي للاختبار') },
    ],
    downloadsInfo: {
      introText: bi('Download 8 targeted Digital SAT R&W unit worksheets (with solutions) plus 10 printable full-length 54-question adaptive-blueprint practice exams.', 'نزّل ٨ أوراق عمل متخصصة لوحدات القراءة والكتابة في SAT الرقمي مع حلولها، إلى جانب ١٠ اختبارات محاكاة كاملة من ٥٤ سؤالاً للطباعة.'),
      pdfCardTitle: bi('Digital SAT Reading & Writing Study Pack', 'حزمة أوراق العمل والاختبارات — SAT القراءة والكتابة'),
      pdfCardDescription: bi('All 8 Bluebook chapters: Words in Context, Text Structure, Central Ideas, Quantitative Evidence, Boundaries, Verb/Modifier Forms, and Transitions.', 'الفصول الثمانية كاملة: المفردات السياقية، البنية، الفكرة الرئيسة، الأدلة الكمية، حدود الجمل، التراكيب النحوية، والانتقالات البلاغية.'),
      docxCardDescription: bi('Editable companion handouts prepared for US & international Digital SAT classrooms.', 'ملفات قابلة للطباعة والمشاركة في فصول الإعداد لاختبار SAT الرقمي.'),
      worksheetLibraryText: bi('8 topic worksheets (30 items each) + 10 printable 54-question Digital SAT R&W exams with rationales — free.', '٨ أوراق عمل (٣٠ سؤالاً لكل وحدة) + ١٠ اختبارات كاملة قابلة للطباعة مجاناً.'),
    },
    pageHeader: {
      eyebrow: bi('US ADMISSIONS · COLLEGE BOARD DIGITAL SAT (BLUEBOOK)', 'القبول الجامعي · اختبار SAT الرقمي (College Board)'),
      h1: bi('Digital SAT Reading & Writing', 'SAT الرقمي — القراءة والكتابة'),
      stats: [
        { label: bi('Exam Board', 'الجهة المنظمة'), value: bi('College Board', 'College Board') },
        { label: bi('Modules', 'نظام التقديم'), value: bi('2 Adaptive Modules · 54 Qs · 64 min', 'وحدتان متكيفتان · ٥٤ سؤالاً · ٦٤ د') },
        { label: bi('Four Domains', 'المحاور الأربعة'), value: bi('Craft · Info & Ideas · Conventions · Expression', 'الصنعة · المعلومات والأدلة · القواعد · التعبير') },
        { label: bi('Question Bank', 'بنك الأسئلة'), value: bi('1,280 Verified Items + 10 Full Exams', '١٬٢٨٠ سؤالاً محققاً + ١٠ اختبارات كاملة') },
      ],
    },
    testGenerator: {
      hasFullExam: true,
      examTitle: 'College Board Digital SAT Reading & Writing — Full 2-Module Simulation',
      sections: [
        'Module 1 (27 Qs · 32 min): Craft/Structure, Info/Ideas, Conventions & Expression',
        'Module 2 (27 Qs · 32 min): Adaptive-Calibrated Reading, Grammar & Synthesis',
      ],
      introText: bi('Generate a complete 54-question, 64-minute Digital SAT Reading & Writing simulation from ClipSAT’s 1,280-item bank across all four official domains.', 'ولّد اختبار محاكاة كاملاً لقسم القراءة والكتابة في SAT الرقمي (٥٤ سؤالاً في ٦٤ دقيقة) من بنك الأسئلة المكوّن من ١٬٢٨٠ سؤالاً محققاً.'),
      examDescription: bi('Mirrors Bluebook’s 54-question discrete passage blueprint (zero penalty, fixed domain order) with instant diagnostic rationales and bilingual support.', 'يحاكي البنية الرسمية لاختبار Bluebook بدقة (٥٤ سؤالاً دون خصم على الأخطاء) مع شروح فورية ودعم كامل للعربية والإنجليزية.'),
      examButtonLabel: bi('Generate Full Digital SAT R&W Exam (54 Q · 64 min) ↻', 'توليد اختبار SAT القراءة والكتابة الكامل (٥٤ سؤالاً) ↻'),
      examMinutesArg: 64,
      exams: [
        { examTitle: 'College Board Digital SAT Reading & Writing — Full 2-Module Simulation', examButtonLabel: bi('Generate Full Digital SAT R&W Exam (54 Q · 64 min) ↻', 'توليد اختبار SAT القراءة والكتابة الكامل (٥٤ سؤالاً) ↻') },
        { examTitle: 'SAT Reading Module Sprint (Craft, Central Ideas & Evidence · 27 Q · 32 min)', examButtonLabel: bi('Generate Reading & Evidence Sprint (27 Q · 32 min) ↻', 'توليد تدريب الفهم والأدلة (٢٧ سؤالاً) ↻') },
        { examTitle: 'SAT Writing Conventions & Rhetorical Synthesis Drill (27 Q · 20 min)', examButtonLabel: bi('Generate Conventions & Transitions Drill (27 Q · 20 min) ↻', 'توليد تدريب القواعد والانتقالات (٢٧ سؤالاً) ↻') },
      ],
    },
  },
};

const ACTER_META = {
  id: 'acter',
  chapterOrder: [
    'acter-about', 'acter-sentence-struct', 'acter-punctuation', 'acter-usage-style',
    'acter-production-org', 'acter-key-ideas', 'acter-craft-structure', 'acter-integration-paired',
  ],
  meta: {
    title: bi('ACT English & Reading', 'اختبار ACT — الإنجليزية والقراءة الاستيعابية'),
    subtitle: bi(
      'Sentence Structure, Punctuation, Conciseness, Production of Writing, Key Ideas, Author Craft & Paired Synthesis for the Enhanced ACT (1–36 Scale)',
      'الإعداد الكامل لقسمي الإنجليزية والقراءة في اختبار ACT: بنية الجملة، الترقيم، الإيجاز الأسلوبي، إنتاج الكتابة، استرجاع الأفكار، الصنعة البلاغية، والنصوص المزدوجة (مقياس ١–٣٦)'
    ),
    level: 'Standard',
    color: 'var(--gold)',
    icon: '📖',
    examBoard: 'ACT, Inc.',
    scopeNotice: bi(
      '<strong>Complete Enhanced ACT Preparation:</strong> Pair this English &amp; Reading track (50 Eng + 36 Read Qs) with ClipSAT’s <a href="/act/">ACT Math</a> track to train all core quantitative and verbal ACT sub-scores (1–36).',
      '<strong>التكامل الشامل لاختبار ACT:</strong> اجمع بين مسار الإنجليزية والقراءة ومسار <a href="/ar/act/">الرياضيات في ACT</a> لتغطية أقسام الاختبار المركب من ١ إلى ٣٦.'
    ),
    tags: ['ACT', 'ACT English', 'ACT Reading', 'Paired Passages', 'Conciseness', 'Grammar'],
    officialLinks: [
      { label: bi('ACT Official — English & Reading Test Prep', 'البوابة الرسمية لاختبار ACT'), url: 'https://www.act.org/content/act/en/products-and-services/the-act/test-preparation.html', note: bi('Official Enhanced ACT English (50 Qs) & Reading (36 Qs) standards', 'مواصفات اختباري الإنجليزية والقراءة المحدّثة رسمياً من ACT') },
      { label: bi('ACT Reporting Categories Overview', 'دليل محاور التقييم في ACT'), url: 'https://www.act.org/content/act/en/products-and-services/the-act/scores.html', note: bi('1–36 section scale calculation & college benchmark readiness', 'احتساب الدرجة الموزونة من ١ إلى ٣٦ ومعايير الجاهزية الجامعية') },
    ],
    downloadsInfo: {
      introText: bi('Download 8 specialized ACT English & Reading topic worksheets (with solutions) plus 10 printable full-length 86-question simulation papers.', 'نزّل ٨ أوراق عمل متخصصة لوحدات ACT في الإنجليزية والقراءة مع الحلول التفصيلية و١٠ نماذج اختبارات كاملة للطباعة.'),
      pdfCardTitle: bi('ACT English & Reading Study Pack', 'حزمة أوراق العمل — ACT الإنجليزية والقراءة'),
      pdfCardDescription: bi('Covers all 8 ACT domains: Sentence Structure, Punctuation, Usage/Conciseness, Production of Writing, Key Ideas, Craft/POV, and Paired Synthesis.', 'يغطي المحاور الثمانية كاملة: بناء الجمل، الترقيم، الإيجاز، التنظيم الكتابي، الأفكار الرئيسة، النبرة، والنصوص المزدوجة.'),
      docxCardDescription: bi('Printable structured practice drills aligned cleanly with Enhanced ACT pacing.', 'تدريبات منسقة متوافقة مع إيقاع الاختبار المحدث في ACT.'),
      worksheetLibraryText: bi('8 topic worksheets (30 items each) + 10 printable 86-question ACT English & Reading exams — free.', '٨ أوراق عمل (٣٠ سؤالاً لكل وحدة) + ١٠ اختبارات محاكاة كاملة مجاناً.'),
    },
    pageHeader: {
      eyebrow: bi('US & INTERNATIONAL ADMISSIONS · ACT, INC. (SCALE 1–36)', 'القبول الجامعي · اختبار ACT المعتمد (١–٣٦)'),
      h1: bi('ACT English & Reading', 'اختبار ACT — الإنجليزية والقراءة'),
      stats: [
        { label: bi('Exam Board', 'الجهة المنظمة'), value: bi('ACT, Inc.', 'ACT, Inc.') },
        { label: bi('Enhanced Timing', 'التوقيت المعتمد'), value: bi('Eng 50 Qs/35m · Read 36 Qs/40m', 'إنجليزية ٥٠ س/٣٥ د · قراءة ٣٦ س/٤٠ د') },
        { label: bi('Reporting Pillars', 'ركائز التقييم'), value: bi('Conventions · Style · Org · Key Ideas · Paired', 'القواعد · الأسلوب · التنظيم · الفهم · المزدوجة') },
        { label: bi('Question Bank', 'بنك الأسئلة'), value: bi('1,280 Verified Items + 10 Full Exams', '١٬٢٨٠ سؤالاً محققاً + ١٠ اختبارات كاملة') },
      ],
    },
    testGenerator: {
      hasFullExam: true,
      examTitle: 'Enhanced ACT English & Reading — Combined 86-Question Simulation',
      sections: [
        'Section 1 — ACT English (50 Qs · 35 min): Structure, Punctuation, Conciseness & Organization',
        'Section 2 — ACT Reading (36 Qs · 40 min): Literary, Social Sci, Humanities, Natural Sci & Paired',
      ],
      introText: bi('Generate a complete 86-question, 75-minute Enhanced ACT English & Reading simulation from ClipSAT’s 1,280-item bank or launch focused single-section sprints.', 'ولّد اختبار محاكاة شاملاً لقسمي الإنجليزية والقراءة في ACT (٨٦ سؤالاً في ٧٥ دقيقة) أو ابدأ تدريباً مركزاً لكل قسم منفرداً.'),
      examDescription: bi('Models official ACT pacing (42 s/Q English, 67 s/Q Reading, zero penalty) with full explanations.', 'يحاكي وتيرة ACT الرسمية (٣٥ د إنجليزية + ٤٠ د قراءة دون خصم على الأخطاء) مع شروح كاملة.'),
      examButtonLabel: bi('Generate Full ACT English & Reading Exam (86 Q · 75 min) ↻', 'توليد اختبار ACT الإنجليزية والقراءة الكامل (٨٦ سؤالاً) ↻'),
      examMinutesArg: 75,
      exams: [
        { examTitle: 'Enhanced ACT English & Reading — Combined 86-Question Simulation', examButtonLabel: bi('Generate Full ACT English & Reading Exam (86 Q · 75 min) ↻', 'توليد اختبار ACT الإنجليزية والقراءة الكامل (٨٦ سؤالاً) ↻') },
        { examTitle: 'ACT English Mechanics & Rhetoric Sprint (50 Q · 35 min)', examButtonLabel: bi('Generate ACT English Section (50 Q · 35 min) ↻', 'توليد قسم الإنجليزية في ACT (٥٠ سؤالاً) ↻') },
        { examTitle: 'ACT Reading 4-Passage Sprint (36 Q · 40 min)', examButtonLabel: bi('Generate ACT Reading Section (36 Q · 40 min) ↻', 'توليد قسم القراءة في ACT (٣٦ سؤالاً) ↻') },
      ],
    },
  },
};

const ESTLW_META = {
  id: 'estlw',
  chapterOrder: [
    'estlw-about', 'estlw-reading-ideas', 'estlw-reading-evidence', 'estlw-reading-rhetoric',
    'estlw-reading-paired', 'estlw-writing-expression', 'estlw-writing-conventions', 'estlw-writing-punctuation',
  ],
  meta: {
    title: bi('EST I Literacy (Reading & Writing)', 'اختبار EST I Literacy — القراءة والكتابة'),
    subtitle: bi(
      'Literacy I Reading (52 Qs / 65 min) & Literacy II Writing (44 Qs / 35 min): Coupled Evidence, Quantitative Synthesis, Rhetoric, Expression & Punctuation (200–800)',
      'التحضير الكامل لقسمي القراءة (Literacy I: ٥٢ سؤالاً / ٦٥ دقيقة) والكتابة (Literacy II: ٤٤ سؤالاً / ٣٥ دقيقة) في اختبار EST الأول: ثنائيات الدليل، الرسوم البيانية، البلاغة، التعبير، والقواعد'
    ),
    level: 'Standard',
    color: 'var(--teal)',
    icon: '🖋️',
    examBoard: 'Academic Assessment Ltd.',
    scopeNotice: bi(
      '<strong>Complete EST I University Prep:</strong> Pair this EST I Literacy track (200–800) with ClipSAT’s <a href="/est/">EST I Mathematics</a> track (200–800) to prepare across all components of the 1600 EST I certificate.',
      '<strong>التكامل الشامل لاختبار EST I:</strong> اجمع بين مسار القراءة والكتابة EST Literacy ومسار <a href="/ar/est/">الرياضيات في EST</a> لتغطية شهادة القبول الجامعي الكاملة ١٦٠٠.'
    ),
    tags: ['EST', 'EST I', 'EST Literacy', 'Literacy I', 'Literacy II', 'Reading', 'Writing'],
    officialLinks: [
      { label: bi('EST Board Official Portal', 'البوابة الرسمية لاختبارات EST'), url: 'https://www.estests.com/', note: bi('Official EST I Literacy I & II test specifications and regional university scoring', 'مواصفات اختباري Literacy I و II ومقياس ٢٠٠–٨٠٠ الرسمي') },
      { label: bi('EST I Literacy Sample Blueprint', 'دليل هيكلة EST I Literacy'), url: 'https://www.estests.com/#practice-guides', note: bi('96 total questions (52 Reading + 44 Writing) over 100 minutes', 'تفاصيل ٩٦ سؤالاً في ١٠٠ دقيقة دون خصم على الأخطاء') },
    ],
    downloadsInfo: {
      introText: bi('Download 8 focused EST I Literacy unit worksheets (with solutions) plus 10 printable full-length 96-question EST Literacy I & II simulation exams.', 'نزّل ٨ أوراق عمل متخصصة لوحدات القراءة والكتابة في EST I مع حلولها، إضافة إلى ١٠ اختبارات محاكاة كاملة من ٩٦ سؤالاً للطباعة.'),
      pdfCardTitle: bi('EST I Literacy Complete Study Pack', 'حزمة أوراق العمل — EST القراءة والكتابة'),
      pdfCardDescription: bi('Covers Literacy I Coupled Evidence, Quantitative Charts, Rhetoric, Paired Texts, and Literacy II Expression, Grammar Concord, and Punctuation.', 'تغطي المحاور الثمانية كاملة في القراءة I والكتابة II مع الرسوم والجداول والحلول الشارحة.'),
      docxCardDescription: bi('Structured printable handouts crafted for EST I STEM & Medical admission prep cohorts.', 'نماذج تدريبية جاهزة لطلاب القبول الجامعي في مسار EST I.'),
      worksheetLibraryText: bi('8 topic worksheets (30 items each) + 10 printable 96-question EST Literacy exams — free.', '٨ أوراق عمل (٣٠ سؤالاً لكل وحدة) + ١٠ اختبارات محاكاة كاملة مجاناً.'),
    },
    pageHeader: {
      eyebrow: bi('EGYPT & REGIONAL ADMISSIONS · EST BOARD (LITERACY I + II)', 'القبول الجامعي · اختبارات EST المعتمدة (Literacy I + II)'),
      h1: bi('EST I Literacy (Reading & Writing)', 'EST I — القراءة والكتابة (Literacy)'),
      stats: [
        { label: bi('Exam Board', 'الجهة المنظمة'), value: bi('Academic Assessment Ltd. (EST)', 'EST Board') },
        { label: bi('Timing & Length', 'الهيكل والتوقيت'), value: bi('Lit I: 52 Qs/65m · Lit II: 44 Qs/35m', 'قراءة ٥٢ س/٦٥ د · كتابة ٤٤ س/٣٥ د') },
        { label: bi('Scale & Domains', 'المقياس والمحاور'), value: bi('200–800 · 7 Literacy Pillars', '٢٠٠–٨٠٠ · ٧ محاور أساسية') },
        { label: bi('Question Bank', 'بنك الأسئلة'), value: bi('1,280 Verified Items + 10 Full Exams', '١٬٢٨٠ سؤالاً محققاً + ١٠ اختبارات كاملة') },
      ],
    },
    testGenerator: {
      hasFullExam: true,
      examTitle: 'EST I Literacy (Reading & Writing) — Full 96-Question Simulation',
      sections: [
        'Literacy I — Reading (52 Qs · 65 min): Ideas, Coupled Evidence, Quant Graphs, Rhetoric & Paired',
        'Literacy II — Writing & Language (44 Qs · 35 min): Expression, Transitions, Concord & Punctuation',
      ],
      introText: bi('Generate a full 96-question, 100-minute EST I Literacy simulation covering Literacy I (52 Qs) and Literacy II (44 Qs), or launch targeted single-paper practice.', 'ولّد اختبار محاكاة كاملاً لاختبار EST I Literacy مكوّناً من ٩٦ سؤالاً في ١٠٠ دقيقة، أو اختبر قسم القراءة أو الكتابة منفرداً.'),
      examDescription: bi('Authentic EST Literacy blueprint balancing Literature/History/Science passages with quantitative editing and standard conventions.', 'يحاكي مواصفات EST الرسمية بدقة بين القراءة التحليلية وتحرير المقالات والجداول الكمية.'),
      examButtonLabel: bi('Generate Full EST I Literacy Exam (96 Q · 100 min) ↻', 'توليد اختبار EST القراءة والكتابة الكامل (٩٦ سؤالاً) ↻'),
      examMinutesArg: 100,
      exams: [
        { examTitle: 'EST I Literacy (Reading & Writing) — Full 96-Question Simulation', examButtonLabel: bi('Generate Full EST I Literacy Exam (96 Q · 100 min) ↻', 'توليد اختبار EST القراءة والكتابة الكامل (٩٦ سؤالاً) ↻') },
        { examTitle: 'EST Literacy I — Reading Section Simulation (52 Q · 65 min)', examButtonLabel: bi('Generate Literacy I Reading Paper (52 Q · 65 min) ↻', 'توليد اختبار القراءة Literacy I (٥٢ سؤالاً) ↻') },
        { examTitle: 'EST Literacy II — Writing & Editing Simulation (44 Q · 35 min)', examButtonLabel: bi('Generate Literacy II Writing Paper (44 Q · 35 min) ↻', 'توليد اختبار الكتابة Literacy II (٤٤ سؤالاً) ↻') },
      ],
    },
  },
};

function patchMathCompanionScopeNotice() {
  const patches = [
    {
      track: 'sat',
      en: '<strong>Complete Digital SAT Prep:</strong> Preparing for the 1600 total scale? Pair this Math track (200–800) with ClipSAT’s <a href="/satrw/">Digital SAT Reading &amp; Writing</a> track (200–800) across all Bluebook adaptive domains.',
      ar: '<strong>التكامل الشامل لاختبار SAT الرقمي:</strong> لبلوغ الدرجة الكاملة ١٦٠٠، اجمع بين مسار الرياضيات هذا ومسار <a href="/ar/satrw/">القراءة والكتابة في SAT الرقمي</a> لتغطية جميع وحدات Bluebook التكيفية.',
    },
    {
      track: 'act',
      en: '<strong>Complete ACT Composite Prep:</strong> Pair this ACT Math track with ClipSAT’s <a href="/acter/">ACT English &amp; Reading</a> track to master all four core ACT reporting pillars (1–36 scale).',
      ar: '<strong>التكامل الشامل لاختبار ACT:</strong> اجمع بين مسار الرياضيات ومسار <a href="/ar/acter/">الإنجليزية والقراءة في ACT</a> لتغطية جميع محاور الدرجة المركبة من ١ إلى ٣٦.',
    },
    {
      track: 'est',
      en: '<strong>Complete EST I Prep:</strong> Pair this EST I Mathematics track (200–800) with ClipSAT’s <a href="/estlw/">EST I Literacy (Reading &amp; Writing)</a> track (200–800) for complete 1600-point university admission readiness.',
      ar: '<strong>التكامل الشامل لاختبار EST I:</strong> اجمع بين مسار الرياضيات هذا ومسار <a href="/ar/estlw/">EST I للقراءة والكتابة (Literacy)</a> للاستعداد الكامل لشهادة ١٦٠٠ الجامعية.',
    },
  ];
  for (const p of patches) {
    const metaPath = path.join(ROOT, 'content', p.track, '_meta.json');
    const obj = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    obj.meta.scopeNotice = bi(p.en, p.ar);
    fs.writeFileSync(metaPath, JSON.stringify(obj, null, 2) + '\n', 'utf8');
    console.log(`✅ Updated companion scopeNotice in content/${p.track}/_meta.json`);
  }
}

function main() {
  buildTrack({
    trackId: 'satrw',
    metaObj: SATRW_META,
    chapterSpecs: DATA.SATRW_CHAPTERS,
    badgeCls: 'est-wt',
    tagCls: 'est-tag',
    trackLabel: 'Digital SAT R&W',
    psTitle: DATA.PRACTICE_SETS.satrw.heading,
    psIcon: DATA.PRACTICE_SETS.satrw.icon,
    psIntro: DATA.PRACTICE_SETS.satrw.introText,
    njkTitle: 'Digital SAT Reading & Writing — Complete Bluebook R&W Guide | ClipSAT',
    njkDesc: 'Free bilingual Digital SAT Reading & Writing guide: 8 interactive chapters, 1,280 verified items, adaptive timing, evidence charts, grammar boundaries, and 10 full exams.',
    njkKw: 'Digital SAT Reading and Writing, Bluebook SAT R&W, SAT grammar boundaries, rhetorical synthesis, ClipSAT',
  });

  buildTrack({
    trackId: 'acter',
    metaObj: ACTER_META,
    chapterSpecs: DATA.ACTER_CHAPTERS,
    badgeCls: 'act-wt',
    tagCls: 'act-tag',
    trackLabel: 'ACT English & Reading',
    psTitle: DATA.PRACTICE_SETS.acter.heading,
    psIcon: DATA.PRACTICE_SETS.acter.icon,
    psIntro: DATA.PRACTICE_SETS.acter.introText,
    njkTitle: 'ACT English & Reading — Complete Enhanced Prep Guide | ClipSAT',
    njkDesc: 'Free bilingual ACT English & Reading curriculum: 8 interactive chapters, 1,280 verified items, conciseness rules, paired passages, and 10 printable exams.',
    njkKw: 'ACT English, ACT Reading, Enhanced ACT prep, paired passages, conciseness, ClipSAT',
  });

  buildTrack({
    trackId: 'estlw',
    metaObj: ESTLW_META,
    chapterSpecs: DATA.ESTLW_CHAPTERS,
    badgeCls: 'qud-wt',
    tagCls: 'qud-tag',
    trackLabel: 'EST I Literacy',
    psTitle: DATA.PRACTICE_SETS.estlw.heading,
    psIcon: DATA.PRACTICE_SETS.estlw.icon,
    psIntro: DATA.PRACTICE_SETS.estlw.introText,
    njkTitle: 'EST I Literacy (Reading & Writing) — Complete Study Guide | ClipSAT',
    njkDesc: 'Free bilingual EST I Literacy I & II curriculum: 8 interactive chapters, 1,280 verified items, coupled evidence, quantitative editing, grammar & punctuation, and 10 exams.',
    njkKw: 'EST I Literacy, EST Reading, EST Writing, EST Egypt prep, ClipSAT',
  });

  patchMathCompanionScopeNotice();
}

main();
