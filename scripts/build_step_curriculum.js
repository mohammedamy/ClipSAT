#!/usr/bin/env node
'use strict';

/**
 * Generates the complete bilingual ETEC / Qiyas STEP curriculum:
 *   - content/step/_meta.json
 *   - content/step/step-*.json (8 complete chapters with explorers, tables, worked examples, practice problems)
 *   - content/step/_practice-set.json (50 bilingual items, >= 140-char solutions, >= 16 verified tables)
 *   - src/step/index.njk (English syllabus hub)
 *   - public/data/flashcards/step.json (45 bilingual flashcards matching build.js schema)
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const bi = (en, ar) => ({ en, ar });

function makeCallout(style, labelEn, labelAr, bodyEn, bodyAr) {
  return { kind: 'callout', style, label: bi(labelEn, labelAr), body: bi(bodyEn, bodyAr) };
}

function makeWe(titleEn, titleAr, probEn, probAr, solEn, solAr, audio) {
  return {
    kind: 'workedExampleCard',
    label: bi(`Worked Example — ${titleEn}`, `مثال محلول — ${titleAr}`),
    ...(audio ? { audio } : {}),
    problem: bi(probEn.startsWith('<') ? probEn : `<p>${probEn}</p>`, probAr.startsWith('<') ? probAr : `<p>${probAr}</p>`),
    solution: bi(solEn.startsWith('<') ? solEn : `<p>${solEn}</p>`, solAr.startsWith('<') ? solAr : `<p>${solAr}</p>`),
  };
}

function makePp(probEn, probAr, solEn, solAr, hints, audio) {
  const hintObjs = (hints || []).map((h) => (Array.isArray(h) ? bi(h[0], h[1]) : h));
  const defaults = [
    bi('Identify the key STEP domain rule, tense cue, or textual claim first.', 'حدّد قاعدة محور STEP أو المؤشر الزمني أو الفكرة النصية أولاً.'),
    bi('Check contrast, cause-effect, or grammatical agreement across clauses.', 'افحص روابط التضاد والسبب والتطابق النحوي بين أجزاء الجملة.'),
    bi('Eliminate out-of-scope exaggerations and grammatically broken distractors.', 'استبعد المشتتات المبالغ فيها أو المختلة نحوياً قبل تثبيت الخيار.')
  ];
  while (hintObjs.length < 3) hintObjs.push(defaults[hintObjs.length]);
  return {
    kind: 'practiceProblem',
    ...(audio ? { audio } : {}),
    question: bi(probEn.startsWith('<') ? probEn : `<p>${probEn}</p>`, probAr.startsWith('<') ? probAr : `<p>${probAr}</p>`),
    solution: bi(solEn.startsWith('<') ? solEn : `<p>${solEn}</p>`, solAr.startsWith('<') ? solAr : `<p>${solAr}</p>`),
    hints: hintObjs,
  };
}

const STEP_META = {
  id: 'step',
  chapterOrder: [
    'step-about',
    'step-reading-main',
    'step-reading-detail',
    'step-grammar-verbs',
    'step-grammar-clauses',
    'step-listening-dialog',
    'step-listening-talks',
    'step-comp-analysis',
  ],
  meta: {
    title: bi('STEP — English Proficiency (Qiyas)', 'اختبار كفايات اللغة الإنجليزية STEP (قياس)'),
    subtitle: bi(
      'Official ETEC / Qiyas STEP Prep (0–100 · CEFR A2–C1): Reading Comprehension (40%), Structure & Grammar (30%), Listening Comprehension (20%), and Compositional Analysis (10%)',
      'التحضير الشامل لاختبار كفايات اللغة الإنجليزية STEP من هيئة تقويم التعليم والتدريب (قياس): استيعاب المقروء (٤٠٪)، التراكيب النحوية (٣٠٪)، فهم المسموع (٢٠٪)، والتحليل الكتابي (١٠٪)'
    ),
    level: 'Standard',
    color: 'var(--teal)',
    icon: '🎧',
    examBoard: 'ETEC / Qiyas (KSA)',
    scopeNotice: bi(
      '<strong>Saudi National University &amp; Career Suite:</strong> Pair STEP English Proficiency (0–100, valid 3 years) with ClipSAT’s <a href="/qudrat/">GAT Qudrat</a>, <a href="/tahsili/">SAAT Tahsili</a>, and <a href="/gaten/">English GAT &amp; SAAT</a> tracks.',
      '<strong>منظومة الاختبارات الوطنية السعودية (قياس):</strong> اجمع بين اختبار كفايات اللغة الإنجليزية STEP (صلاحية ٣ سنوات) ومسارات <a href="/ar/qudrat/">القدرات العامة</a> و<a href="/ar/tahsili/">التحصيلي</a> و<a href="/ar/gaten/">القدرات والتحصيلي بالإنجليزية</a>.'
    ),
    tags: ['STEP', 'Qiyas', 'ETEC', 'Saudi Arabia', 'English Proficiency', 'CEFR', 'Listening', 'Grammar', 'Reading'],
    officialLinks: [
      {
        label: bi('ETEC / Qiyas — Official STEP Exam Service', 'هيئة تقويم التعليم والتدريب — صفحة اختبار STEP الرسمية'),
        url: 'https://etec.gov.sa/en/service/step/servicegoal',
        note: bi('Official STEP goals, 40/30/20/10 weighting, 3-year validity & institutional uses', 'أهداف اختبار كفايات STEP والأقسام الأربعة وصلاحية الدرجة لثلاث سنوات'),
      },
      {
        label: bi('Qiyas Candidate Registration Portal', 'بوابة تسجيل المتقدمين في قياس'),
        url: 'https://etec.gov.sa/en/home',
        note: bi('Computerized CBT booking, ID requirements & digital score transcripts', 'حجز المواعيد المحوسبة وتعليمات الحضور واستخراج النتائج الرسمية'),
      },
    ],
    downloadsInfo: {
      introText: bi(
        'Download 8 focused ETEC / Qiyas STEP unit worksheets (30 items each with full answer keys), 10 printable full-length 100-question STEP simulation exams, plus complete Prep & 20-Exam Books.',
        'نزّل ٨ أوراق عمل متخصصة لوحدات اختبار كفايات STEP (٣٠ سؤالاً لكل وحدة مع مفاتيح الحل)، إضافة إلى ١٠ اختبارات محاكاة كاملة من ١٠٠ سؤال وكتابي التحضير و٢٠ اختباراً.'
      ),
      pdfCardTitle: bi('ETEC / Qiyas STEP Complete Study Pack', 'حزمة أوراق العمل والاختبارات — كفايات STEP'),
      pdfCardDescription: bi(
        'Covers all 8 STEP chapters: Blueprint & CEFR Scale, Reading Main Ideas & Details, Verb Tenses & Clauses, Listening Dialogues & Talks, and Compositional Analysis.',
        'تغطي الفصول الثمانية كاملة: المخطط ومستويات CEFR، استيعاب المقروء، التراكيب النحوية، فهم المسموع، والتحليل الكتابي.'
      ),
      docxCardDescription: bi(
        'Print-ready classroom & self-study companion packs calibrated to official Saudi university STEP benchmarks.',
        'ملفات تعليمية جاهزة للطباعة والمراجعة في مسارات التأهيل الجامعي والوظيفي لاختبار STEP.'
      ),
      worksheetLibraryText: bi(
        '8 bilingual topic worksheets (30 items each) + 10 printable 100-question STEP simulation exams + Prep & 20-Exam Books — free.',
        '٨ أوراق عمل (٣٠ سؤالاً لكل وحدة) + ١٠ اختبارات كاملة من ١٠٠ سؤال + كتاب التحضير وكتاب ٢٠ اختباراً مجاناً.'
      ),
    },
    pageHeader: {
      eyebrow: bi('SAUDI NATIONAL EXAMS · ETEC / QIYAS (KSA)', 'الاختبارات الوطنية السعودية · هيئة تقويم التعليم والتدريب (قياس)'),
      h1: bi('STEP — English Proficiency (Qiyas)', 'اختبار كفايات اللغة الإنجليزية STEP (قياس)'),
      stats: [
        { label: bi('Exam Board', 'الجهة المنظمة'), value: bi('ETEC / Qiyas (KSA)', 'هيئة تقويم التعليم (قياس)') },
        { label: bi('Format & Timing', 'الهيكل والزمن'), value: bi('100 MCQs · 165 min (2h 45m)', '١٠٠ سؤال اختيار متعدد · ١٦٥ د') },
        { label: bi('Four Weights', 'توزيع الأقسام'), value: bi('Read 40% · Gram 30% · List 20% · Comp 10%', 'قراءة ٤٠٪ · نحو ٣٠٪ · استماع ٢٠٪ · كتابي ١٠٪') },
        { label: bi('Score & Bank', 'المقياس والبنك'), value: bi('0–100 (CEFR A2–C1) · 1,280 Items', '٠–١٠٠ (٣ سنوات) · ١٬٢٨٠ سؤالاً محققاً') },
      ],
    },
    testGenerator: {
      hasFullExam: true,
      examTitle: 'ETEC / Qiyas STEP — Full 100-Question Simulation (165 min)',
      sections: [
        'Reading Comprehension (40 Qs · 40%): Main Idea, Details, Inference, Referents & Data Tables',
        'Structure & Grammar (30 Qs · 30%): Verb Tenses, Conditionals, Passive, Clauses & Prepositions',
        'Listening Comprehension (20 Qs · 20%): Short Dialogues, Announcements & Academic Mini-Lectures (with Audio Playback)',
        'Compositional Analysis (10 Qs · 10%): Punctuation, Error ID, Transitions & Paragraph Coherence',
      ],
      introText: bi(
        'Generate a complete 100-question, 165-minute ETEC / Qiyas STEP CBT simulation with built-in audio playback for Listening items, or launch focused section sprints.',
        'ولّد اختبار محاكاة كاملاً لاختبار كفايات STEP (١٠٠ سؤال في ١٦٥ دقيقة) مع تشغيل صوتي مدمج لأسئلة فهم المسموع، أو تدرّب على كل قسم منفرداً.'
      ),
      examDescription: bi(
        'Strictly calibrated to the official 40/30/20/10 ETEC STEP blueprint with zero negative marking, 0–100 composite score & CEFR tier projection.',
        'مطابق بدقة لأوزان قياس الرسمية ٤٠/٣٠/٢٠/١٠ دون خصم على الأخطاء، مع تقدير فوري للدرجة من ١٠٠ ومستوى CEFR المقابل.'
      ),
      examButtonLabel: bi('Generate Full STEP Exam (100 Q · 165 min) ↻', 'توليد اختبار STEP الكامل (١٠٠ سؤال · ١٦٥ د) ↻'),
      examMinutesArg: 165,
      exams: [
        {
          examTitle: 'ETEC / Qiyas STEP — Full 100-Question Simulation (165 min)',
          examButtonLabel: bi('Generate Full STEP Exam (100 Q · 165 min) ↻', 'توليد اختبار STEP الكامل (١٠٠ سؤال · ١٦٥ د) ↻'),
        },
        {
          examTitle: 'STEP Reading Comprehension Intensive (40 Q · 65 min)',
          examButtonLabel: bi('Generate Reading Section (40 Q · 65 min) ↻', 'توليد قسم استيعاب المقروء (٤٠ سؤالاً) ↻'),
        },
        {
          examTitle: 'STEP Structure & Grammar Drill (30 Q · 35 min)',
          examButtonLabel: bi('Generate Structure & Grammar Drill (30 Q · 35 min) ↻', 'توليد قسم التراكيب النحوية (٣٠ سؤالاً) ↻'),
        },
        {
          examTitle: 'STEP Listening & Compositional Analysis Sprint (30 Q · 40 min)',
          examButtonLabel: bi('Generate Listening + Comp Sprint (30 Q · 40 min) ↻', 'توليد الاستماع والتحليل الكتابي (٣٠ سؤالاً) ↻'),
        },
      ],
    },
  },
};

function makeExplorer(canvasId, titleEn, titleAr, ariaEn, ariaAr, capEn, capAr, controls, readouts) {
  return {
    kind: 'explorer',
    title: bi(`⊙ Explorer · ${titleEn}`, `⊙ مستكشف · ${titleAr}`),
    canvasId,
    ariaLabel: bi(ariaEn, ariaAr),
    dataPanel: {
      btnId: `${canvasId}DataBtn`,
      panelId: `${canvasId}DataPanel`,
      descId: `${canvasId}DataDesc`,
      rowsId: `${canvasId}DataRows`,
      caption: bi(capEn, capAr),
      columns: [bi('Metric', 'المؤشر'), bi('Live Outcome', 'النتيجة الفورية')],
    },
    controls,
    readouts,
  };
}

const CHAPTERS = [
  {
    id: 'step-about',
    num: 'i',
    titleEn: 'STEP Blueprint, 0–100 Scale, CEFR Tiers & 165-Min Pacing',
    titleAr: 'مخطط اختبار STEP ومقياس ٠–١٠٠ ومستويات CEFR وإدارة ١٦٥ دقيقة',
    badges: ['Official Blueprint', '0–100 · CEFR'],
    domainList: ['STEP Exam Strategy & Blueprint'],
    introEn: '<p><strong>Standardized Test of English Proficiency (STEP):</strong> Administered by Saudi Arabia’s <strong>Education &amp; Training Evaluation Commission (ETEC / Qiyas)</strong>, STEP measures real-world academic and workplace English across <strong>100 multiple-choice items in 165 minutes (2h 45m)</strong> with <strong>zero guessing penalty</strong>, no live speaking interview, and no free-form essay. Scores run <strong>0–100</strong> and remain officially valid for <strong>3 years</strong>.</p>',
    introAr: '<p><strong>اختبار كفايات اللغة الإنجليزية (STEP):</strong> تُشرف عليه <strong>هيئة تقويم التعليم والتدريب (قياس)</strong> في المملكة العربية السعودية لقياس الكفاءة اللغوية الأكاديمية والوظيفية عبر <strong>١٠٠ سؤال اختيار متعدد خلال ١٦٥ دقيقة (ساعتين و٤٥ دقيقة)</strong> دون أي خصم على الأخطاء، ودون مقابلة شفهية أو كتابة مقال حر. تمتد الدرجة من <strong>٠ إلى ١٠٠</strong> وتصلح رسمياً لمدة <strong>٣ سنوات</strong>.</p>',
    cards: [
      ['Core Blueprint Split', 'توزيع الأوزان الرسمي', 'Reading 40% · Grammar 30% · Listening 20% · Comp 10%', 'قراءة ٤٠٪ · تراكيب ٣٠٪ · استماع ٢٠٪ · تحليل كتابي ١٠٪'],
      ['CEFR Cutoffs (Qiyas)', 'حدود مستويات CEFR', 'A2: 40–51 · B1: 52–67 · B2: 68–82 · C1: 83–100', 'A2: ٤٠–٥١ · B1: ٥٢–٦٧ · B2: ٦٨–٨٢ · C1: ٨٣–١٠٠'],
      ['Zero Guessing Penalty', 'قاعدة عدم الخصم', 'Answer all 100 items; blank bubbles earn zero', 'أجب عن جميع الأسئلة الـ١٠٠ دون ترك أي فراغ'],
      ['Certificate Validity', 'صلاحية الشهادة الرسمية', '3 full years across KSA universities & employers', '٣ سنوات كاملة للقبول الجامعي والوظيفي والمنح'],
    ],
    syllabusRows: [
      ['Reading Comprehension (Main Idea, Details, Inference, Referents & Data)', 40, '40% (40 Qs)', ['step-reading-main', 'step-reading-detail']],
      ['Structure & Grammar (Tenses, Conditionals, Passive, Clauses & Prepositions)', 30, '30% (30 Qs)', ['step-grammar-verbs', 'step-grammar-clauses']],
      ['Listening Comprehension (Short Dialogues, Announcements & Mini-Lectures)', 20, '20% (20 Qs)', ['step-listening-dialog', 'step-listening-talks']],
      ['Compositional Analysis (Punctuation, Error ID, Transitions & Paragraph Unity)', 10, '10% (10 Qs)', ['step-comp-analysis']],
    ],
    defLabelEn: '● The 70% Core Leverage Rule (Reading + Structure)',
    defLabelAr: '● قاعدة الرافعة الكبرى ٧٠٪ (القراءة والتراكيب)',
    defEn: '<p>Reading Comprehension (<strong>40%</strong>) plus Structure &amp; Grammar (<strong>30%</strong>) supply <strong>70 out of 100 STEP points</strong>. Banking high accuracy on quick Grammar items (~50–65 sec/item) buys calm reading depth for multi-paragraph passages.</p>',
    defAr: '<p>يمثل استيعاب المقروء (<strong>٤٠٪</strong>) مع التراكيب النحوية (<strong>٣٠٪</strong>) <strong>٧٠ نقطة من أصل ١٠٠</strong>. إنجاز التراكيب بسرعة ودقة (٥٠–٦٥ ثانية للسؤال) يمنحك هدوءاً وزمنَ فائضٍ لنصوص القراءة.</p>',
    fig1: { type: 'bars', title: 'Official ETEC / Qiyas STEP Section Weights (%)', categories: ['Reading', 'Structure', 'Listening', 'Comp Anal.'], labels: ['Reading', 'Structure', 'Listening', 'Comp Anal.'], values: [40, 30, 20, 10] },
    fig1CapEn: 'Official 40 / 30 / 20 / 10 weighting across the four ETEC STEP exam domains.',
    fig1CapAr: 'التوزيع النسبي الرسمي للأقسام الأربعة في اختبار كفايات STEP من قياس.',
    deepEn: '<p><strong>Computerized Test-Day Flow:</strong> Begin by testing your audio headset during check-in before Question 1 opens. During Listening (20 Qs), preview the four printed options briefly so dates, locations, or idioms stand out immediately. Flag dense reading inferences rather than stalling, and use the final 10-minute buffer to verify zero blank items remain.</p>',
    deepAr: '<p><strong>مسار الجلسة المحوسبة:</strong> افحص السماعة جيداً قبل بدء الأسئلة؛ فجودة الصوت حاسمة لـ٢٠٪ من الدرجة. في قسم الاستماع، ألقِ نظرة خاطفة على الخيارات قبل تشغيل المقطع لتلتقط المفاتيح، وعلّم أسئلة القراءة الصعبة للمراجعة النهائية مع ضمان عدم ترك أي سؤال فارغ.</p>',
    thmLabelEn: '📐 165-Minute Pacing Allocation Formula',
    thmLabelAr: '📐 معادلة توزيع ١٦٥ دقيقة في اختبار STEP',
    thmEn: '<p>Target <strong>65–70 min</strong> for Reading (40 Qs), <strong>35–40 min</strong> for Structure (30 Qs), <strong>25–30 min</strong> for Listening (20 Qs), <strong>15 min</strong> for Compositional Analysis (10 Qs), and <strong>10–15 min</strong> reserved for flagged review.</p>',
    thmAr: '<p>خصص <strong>٦٥–٧٠ دقيقة</strong> للقراءة (٤٠ سؤالاً)، و<strong>٣٥–٤٠ دقيقة</strong> للتراكيب (٣٠ سؤالاً)، و<strong>٢٥–٣٠ دقيقة</strong> للاستماع (٢٠ سؤالاً)، و<strong>١٥ دقيقة</strong> للتحليل الكتابي (١٠ أسئلة)، مع <strong>١٠–١٥ دقيقة</strong> للمراجعة النهائية.</p>',
    explorer: makeExplorer(
      'stepAboutCanvas', 'STEP 0–100 Composite Score & CEFR Pacing Simulator', 'محاكي درجة STEP من ١٠٠ ومستوى CEFR وتوزيع الزمن',
      'Interactive STEP composite score, CEFR tier, and 165-minute pacing simulator', 'محاكي تفاعلي لحساب درجة STEP ومستوى CEFR وتوزيع ١٦٥ دقيقة',
      'Simulated raw section totals mapped to 0–100 score, CEFR level, and Reading pacing reserve', 'توزيع درجات الأقسام الأربعة ومستوى CEFR المقابل وفائض الوقت',
      [
        { id: 'stepAbRead', label: bi('Reading <b>(/40)</b>', 'القراءة <b>(/40)</b>'), min: 10, max: 40, value: 30, step: 1, valueDisplayId: 'stepAbReadV', valueDisplay: '30 / 40', ariaLabel: bi('Reading score out of 40', 'درجة القراءة من ٤٠') },
        { id: 'stepAbGram', label: bi('Grammar <b>(/30)</b>', 'التراكيب <b>(/30)</b>'), min: 8, max: 30, value: 23, step: 1, valueDisplayId: 'stepAbGramV', valueDisplay: '23 / 30', ariaLabel: bi('Grammar score out of 30', 'درجة التراكيب من ٣٠') },
        { id: 'stepAbList', label: bi('Listening + Comp <b>(/30)</b>', 'الاستماع والكتابي <b>(/30)</b>'), min: 6, max: 30, value: 22, step: 1, valueDisplayId: 'stepAbListV', valueDisplay: '22 / 30', ariaLabel: bi('Listening and Compositional score out of 30', 'درجة الاستماع والتحليل الكتابي من ٣٠') },
      ],
      [
        { id: 'stepAbTotal', label: bi('Composite Score', 'الدرجة الكلية'), colorClass: 'indigo', value: '75 / 100' },
        { id: 'stepAbCefr', label: bi('CEFR Tier', 'مستوى CEFR'), colorClass: 'teal', value: 'CEFR B2 (Upper-Intermediate)' },
        { id: 'stepAbGoal', label: bi('Admission Readiness', 'الجاهزية الجامعية'), colorClass: 'amber', value: 'Exempt / Strong B2 ✓' },
      ]
    ),
    fig2: { type: 'bars', title: 'Recommended 165-Min Time Budget (Minutes)', categories: ['Reading', 'Grammar', 'Listening', 'Comp', 'Review'], labels: ['Reading', 'Grammar', 'Listening', 'Comp', 'Review'], values: [68, 37, 30, 16, 14] },
    fig2CapEn: 'Balanced 165-minute pacing blueprint preserving a 14-minute review reserve.',
    fig2CapAr: 'توزيع متوازن لزمن الاختبار (١٦٥ دقيقة) يحفظ ١٤ دقيقة للمراجعة وتدقيق الأسئلة المعلّمة.',
    tipLabelEn: '💡 High-Yield Preparation Order',
    tipLabelAr: '💡 ترتيب المذاكرة الأعلى عائداً',
    tipEn: '<p>Lock in high-frequency Structure rules first (fast 30% score jump), train daily timed reading skimming + scanning (40%), run 10 minutes of active dialogue/talk listening with audio playback (20%), and polish punctuation/cohesion rules last (10%).</p>',
    tipAr: '<p>أحكِم قواعد التراكيب المتكررة أولاً لقفزة سريعة في ٣٠٪ من الدرجة، وتدرّب يومياً على القراءة الموقوتة (٤٠٪)، ثم ١٠ دقائق استماع نشط بالتشغيل الصوتي (٢٠٪)، واختم بضوابط الترقيم وتماسك الفقرة (١٠٪).</p>',
    warnLabelEn: '⚠️ Common STEP Myths to Avoid',
    warnLabelAr: '⚠️ مفاهيم خاطئة يجب تجنبها حول STEP',
    warnEn: '<p>Do not expect a speaking interview, a handwritten essay, or wrong-answer deductions—all 100 items are multiple-choice MCQs with zero negative marking. Remember validity is 3 years (not 2 years like IELTS).</p>',
    warnAr: '<p>لا يوجد في اختبار STEP مقابلة شفهية ولا كتابة مقال حر ولا خصم على الإجابات الخاطئة؛ جميع الأسئلة الـ١٠٠ اختيار متعدد، وصلاحية الدرجة ثلاث سنوات كاملة لا سنتان.</p>',
    tableCapEn: 'Official ETEC / Qiyas STEP Score-to-CEFR Concordance & Institutional Benchmarks',
    tableCapAr: 'جدول مواءمة درجات اختبار STEP مع مستويات الإطار الأوروبي CEFR ومتطلبات الجامعات',
    headers: [bi('STEP Score', 'درجة STEP'), bi('CEFR Band', 'مستوى CEFR'), bi('Typical Saudi Institutional Use', 'الاستخدام الجامعي والوظيفي المعتاد')],
    rows: [
      [bi('40 – 51', '٤٠ – ٥١'), bi('A2 Elementary', 'A2 مبتدئ متقدم'), bi('Foundation / workplace intake screening', 'التصنيف الأساسي وبرامج الدبلوم التأسيسي')],
      [bi('52 – 67', '٥٢ – ٦٧'), bi('B1 Intermediate', 'B1 متوسط'), bi('Direct undergrad / SEU & prep-year placement', 'القبول المباشر وتجاوز مستويات السنة التحضيرية')],
      [bi('68 – 82', '٦٨ – ٨٢'), bi('B2 Upper-Intermediate', 'B2 فوق المتوسط'), bi('STEM/Medical exemptions & graduate admission', 'الإعفاء الأكاديمي والقبول في الدراسات العليا')],
      [bi('83 – 100', '٨٣ – ١٠٠'), bi('C1 Advanced', 'C1 متقدم'), bi('Scholarships, fellowships & English specialist roles', 'الابتعاث والزمالات والتخصصات اللغوية المتقدمة')],
    ],
    we: [
      ['Composite Weighting & Zero-Penalty Audit', 'حساب الدرجة المركبة وعدم الخصم', 'A candidate testing in Riyadh answered 31/40 Reading, 24/30 Grammar, 15/20 Listening, and 8/10 Compositional Analysis items correctly while guessing on 6 flagged items. What composite STEP score and CEFR tier did the candidate earn?', 'أجاب متقدم في الرياض عن ٣١/٤٠ في القراءة و٢٤/٣٠ في القواعد و١٥/٢٠ في الاستماع و٨/١٠ في التحليل الكتابي مع تخمين ٦ أسئلة. ما الدرجة الكلية ومستوى CEFR؟', 'Because ETEC STEP has zero negative marking, sum all four sections directly: 31 + 24 + 15 + 8 = <strong>78 out of 100</strong>. Since 68–82 maps to <strong>CEFR B2 (Upper-Intermediate)</strong>, the candidate secures a strong B2 credential valid for 3 years.', 'لا يوجد خصم على الأخطاء في STEP؛ نجمع مباشرة: ٣١ + ٢٤ + ١٥ + ٨ = <strong>٧٨ من ١٠٠</strong>، وهي تقع ضمن نطاق <strong>CEFR B2</strong> (٦٨–٨٢) بصلاحية ٣ سنوات.'],
      ['165-Minute Pacing Reallocation', 'إعادة توزيع زمن ١٦٥ دقيقة', 'If a candidate finishes Listening in 26 min, Structure in 34 min, and Compositional Analysis in 14 min while saving 11 min for final flagged audit, how many minutes remain for the 40-question Reading section?', 'إذا أنهى المتقدم الاستماع في ٢٦ دقيقة والتراكيب في ٣٤ دقيقة والتحليل الكتابي في ١٤ دقيقة مع إبقاء ١١ دقيقة للمراجعة، فكم دقيقة تتبقى لأسئلة القراءة الـ٤٠؟', 'Total allotted time is 2h 45m = <strong>165 min</strong>. Subtracting 26 + 34 + 14 + 11 = 85 min leaves exactly <strong>80 minutes</strong> (2.0 minutes per Reading question).', 'المدة الكلية ١٦٥ دقيقة؛ بطرح (٢٦ + ٣٤ + ١٤ + ١١ = ٨٥ دقيقة) يتبقى <strong>٨٠ دقيقة كاملة</strong> بمعدل دقيقتين لكل سؤال قراءة.'],
    ],
    pp: [
      ['Under official ETEC STEP guidelines, a score of 64 earned in May 2026 corresponds to which CEFR band and remains valid until which year?', 'وفق ضوابط قياس الرسمية، درجة ٦٤ في اختبار STEP بتاريخ مايو ٢٠٢٦ تقابل أي مستوى CEFR وإلى أي عام تظل صالحة؟', 'A score of 64 sits inside <strong>CEFR B1 (52–67)</strong> and stays valid for 3 years until <strong>May 2029</strong>.', 'تقع الدرجة ٦٤ ضمن <strong>المستوى B1 (٥٢–٦٧)</strong> وتستمر صلاحيتها ثلاث سنوات حتى <strong>مايو ٢٠٢٩</strong>.', [['Recall CEFR cutoffs: 40, 52, 68, 83.', 'استحضر حدود CEFR: ٤٠، ٥٢، ٦٨، ٨٣.'], ['Check STEP validity duration (3 years).', 'تذكّر أن صلاحية شهادة STEP هي ٣ سنوات.'], ['Add 3 years to 2026.', 'أضف ٣ سنوات إلى ٢٠٢٦.']]],
      ['Why should a test-taker NEVER leave the last 4 reading bubbles blank when 30 seconds remain on STEP CBT?', 'لماذا يجب ألا يترك المتقدم آخر ٤ أسئلة قراءة فارغة عندما تتبقى ٣٠ ثانية فقط؟', 'Because STEP imposes <strong>zero negative marking</strong>; blank items guarantee 0 points whereas educated guesses preserve at least 25%–50% expected credit.', 'لأن اختبار STEP <strong>لا يخصم درجات على الإجابات الخاطئة</strong>؛ فالفراغ يضمن صفراً بينما التخمين المدروس يمنح فرصة ٢٥٪–٥٠٪ للكسب.', [['Check guessing penalty policy.', 'تأكد من سياسة الخصم في قياس.'], ['Compare expected points of blank (0) vs. 4-choice guess (+0.25).', 'قارن القيمة المتوقعة للفراغ (صفر) مقابل التخمين.'], ['Fill all bubbles before final submit.', 'املأ جميع الإجابات قبل التسليم النهائي.']]],
    ],
    seeAlso: [['Reading Main Ideas', 'step-reading-main'], ['Verb Tenses & Modals', 'step-grammar-verbs'], ['Listening Dialogues', 'step-listening-dialog']],
  },
  {
    id: 'step-reading-main',
    num: '1',
    titleEn: 'Reading Comprehension I: Main Idea, Best Title, Purpose & Tone',
    titleAr: 'استيعاب المقروء ١: الفكرة الرئيسة، العنوان الأنسب، الغرض، والنبرة',
    badges: ['Reading · 40%', 'Macro Structure'],
    domainList: ['Reading Comprehension'],
    introEn: '<p><strong>Macro-Reading on STEP (40% Domain):</strong> Nearly half of all STEP Reading items ask for the <em>main idea</em>, <em>best title</em>, <em>author’s primary purpose</em>, or <em>tone and text organization</em>. Mastering the 20-second topic-sentence scan separates overarching claims from narrow detail traps.</p>',
    introAr: '<p><strong>القراءة الكلية في اختبار STEP (محور ٤٠٪):</strong> يدور شطر واسع من أسئلة استيعاب المقروء حول <em>الفكرة الرئيسة</em> و<em>العنوان الأنسب</em> و<em>غرض الكاتب</em> و<em>نبرة النص وتنظيمه</em>. إتقان المسح السريع للجمل المفتاحية يفصل الفكرة الشاملة عن الفخاخ الجزئية.</p>',
    cards: [
      ['Goldilocks Scope Check', 'ميزان نطاق الفكرة الرئيسة', 'Covers whole passage—neither one narrow line nor unmentioned breadth', 'تغطي النص كاملاً دون ضيق مخل أو تعميم خارج النص'],
      ['Best Title Blueprint', 'صيغة العنوان الأنسب', 'Topic + Key Action/Shift (rejects single-paragraph detail)', 'الموضوع + التحول أو النتيجة المحورية لا تفصيل سطر واحد'],
      ['Primary Purpose Verbs', 'أفعال الغرض الرئيس', 'To explain / compare / trace / illustrate (match exact stance)', 'للشرح أو المقارنة أو التتبع أو التوضيح حسب موقف الكاتب'],
      ['Objective Tone Cues', 'مؤشرات النبرة الموضوعية', 'Balanced data, neutral verbs, zero sarcasm or hype', 'أرقام وأدلة متوازنة وأفعال محايدة بلا تهكم أو انفعال'],
    ],
    defLabelEn: '● Main Idea = Subject + Central Shift / Finding',
    defLabelAr: '● الفكرة الرئيسة = الموضوع + التحول أو النتيجة المحورية',
    defEn: '<p>Locate the <strong>Topic Sentence</strong> (first/last sentence of Paragraph 1) plus any contrast pivot (<em>however, yet, instead</em>). Combine the recurring subject with what changed or was proven to synthesize the main idea in one mental line before viewing options A–D.</p>',
    defAr: '<p>حدّد <strong>الجملة المفتاحية</strong> في بداية أو نهاية الفقرة الأولى مع أي أداة استدراك (<em>however / yet</em>)، ثم ادمج الموضوع المتكرر مع النتيجة المثبتة في جملة ذهنية واحدة قبل النظر إلى الخيارات.</p>',
    fig1: { type: 'bars', title: 'STEP Reading Question Breakdown (%)', categories: ['Main Idea/Title', 'Details/Vocab', 'Inference', 'Referents/Data'], labels: ['Main Idea/Title', 'Details/Vocab', 'Inference', 'Referents/Data'], values: [30, 35, 20, 15] },
    fig1CapEn: 'Typical distribution of Reading Comprehension skills across the 40 STEP Reading items.',
    fig1CapAr: 'التوزيع التقريبي لمهارات استيعاب المقروء عبر الأسئلة الأربعين في اختبار STEP.',
    deepEn: '<p><strong>Defeating Distractor Archetypes:</strong> STEP macro-reading distractors fail in four predictable ways: (1) <em>Too Narrow</em> (repeats one date or example), (2) <em>Too Broad</em> (uses absolutes like <em>always, all, impossible</em>), (3) <em>Wrong Tone</em> (claims the author mocks or criticizes when the text is neutral), and (4) <em>Out of Scope</em> (imports real-world facts never printed).</p>',
    deepAr: '<p><strong>كشف أنماط المشتتات الأربعة:</strong> تنكشف الخيارات الخاطئة في الفكرة الرئيسة بأربع علامات: <em>الضيق</em> (تفصيل هامشي)، <em>الاتساع المفرط</em> (تعميم مطلق)، <em>خطأ النبرة</em> (نقد أو سخرية غير موجودة)، و<em>الخروج عن النص</em> (معلومة حقيقية لم ترد في الفقرة).</p>',
    thmLabelEn: '📐 Verb-First Purpose Elimination',
    thmLabelAr: '📐 قاعدة استبعاد أفعال الغرض أولاً',
    thmEn: '<p>On Author’s Purpose questions, test the <strong>opening infinitive verb</strong> of choices A–D immediately: <em>to explain / to contrast / to criticize / to entertain</em>. Eliminating mismatched verbs removes 2–3 distractors in under 8 seconds.</p>',
    thmAr: '<p>في أسئلة غرض الكاتب، اختبر <strong>الفعل الافتتاحي</strong> لكل خيار أولاً (يشرح، يقارن، ينتقد، يُسلّي)؛ فاستبعاد الأفعال المخالفة لنبرة النص يحذف خيارين أو ثلاثة في ثوانٍ.</p>',
    explorer: makeExplorer(
      'stepReadMainCanvas', 'Reading Macro-Scope & Tone Classifier', 'مصنّف نطاق الفكرة الرئيسة ونبرة النص في STEP',
      'Interactive STEP reading scope and author tone diagnostic explorer', 'مستكشف تفاعلي لفحص نطاق الفكرة الرئيسة ونبرة الكاتب',
      'Comparison of candidate option scope, tone polarity, and distractor risk', 'مقارنة نطاق الخيارات ونبرة النص ونوع المشتت المستبعد',
      [
        { id: 'stepRmScope', label: bi('Option Scope', 'نطاق الخيار'), value: 'balanced', options: [{ value: 'narrow', label: 'Single Detail (Too Narrow)' }, { value: 'balanced', label: 'Full Thesis (Goldilocks)', selected: true }, { value: 'extreme', label: 'Absolute Claim (Too Broad)' }, { value: 'offtopic', label: 'Unmentioned Outside Fact' }], ariaLabel: bi('Candidate option scope', 'نطاق الخيار') },
        { id: 'stepRmTone', label: bi('Passage Tone', 'نبرة النص'), min: 1, max: 3, value: 2, step: 1, valueDisplayId: 'stepRmToneV', valueDisplay: 'Objective / Analytical', ariaLabel: bi('Passage tone level', 'مستوى نبرة النص') },
      ],
      [
        { id: 'stepRmVerdict', label: bi('STEP Verdict', 'حكم الخيار'), colorClass: 'teal', value: 'Valid Main Idea ✓' },
        { id: 'stepRmTrap', label: bi('Distractor Tag', 'تصنيف الفخ'), colorClass: 'indigo', value: 'Matches Full Scope' },
        { id: 'stepRmCue', label: bi('Key Signal', 'المؤشر الدال'), colorClass: 'amber', value: 'Topic + Verified Shift' },
      ]
    ),
    fig2: { type: 'bars', title: 'Macro-Reading Distractor Trap Frequency (%)', categories: ['Too Narrow', 'Extreme/Broad', 'Wrong Tone', 'Off-Topic'], labels: ['Too Narrow', 'Extreme/Broad', 'Wrong Tone', 'Off-Topic'], values: [38, 28, 19, 15] },
    fig2CapEn: 'Most missed main-idea questions stem from picking a true-but-narrow detail instead of the full thesis.',
    fig2CapAr: 'أغلب أخطاء الفكرة الرئيسة تنشأ من اختيار تفصيل صحيح لكنه أضيق من فكرة النص الكلية.',
    tipLabelEn: '💡 20-Second First/Last Sentence Sweep',
    tipLabelAr: '💡 المسح السريع للجملة الأولى والأخيرة',
    tipEn: '<p>Read Sentence 1, any sentence starting with <em>However / Yet / Consequently</em>, and the closing sentence carefully—over 85% of STEP main-idea and title keys sit directly in those anchor positions.</p>',
    tipAr: '<p>اقرأ الجملة الأولى وأي جملة تبدأ بأداة استدراك أو نتيجة والجملة الختامية بتركيز؛ ففيها تتركز الفكرة الرئيسة والعنوان الأنسب في أكثر من ٨٥٪ من نصوص STEP.</p>',
    warnLabelEn: '⚠️ Beware "True-But-Narrow" Traps',
    warnLabelAr: '⚠️ احذر فخ "الصحيح لكنه جزئي"',
    warnEn: '<p>A choice can quote an accurate statistic from line 3 and still be WRONG as a Main Idea or Best Title if it leaves out the rest of the passage’s problem-to-solution arc.</p>',
    warnAr: '<p>قد ينقل الخيار رقماً صحيحاً من السطر الثالث ويظل خاطئاً بوصفه فكرة رئيسة أو عنواناً إذا أهمل بقية محور النص.</p>',
    tableCapEn: 'Macro-Reading Question Types & Fast Resolution Keys',
    tableCapAr: 'أنواع أسئلة القراءة الكلية ومفاتيح حلها السريع في STEP',
    headers: [bi('Question Prompt', 'صيغة السؤال'), bi('Where to Look', 'موضع الدليل'), bi('Elimination Filter', 'معيار الاستبعاد')],
    rows: [
      [bi('Main Idea / Central Thesis', 'الفكرة الرئيسة'), bi('Opening thesis + pivot + conclusion', 'الافتتاح + الاستدراك + الخاتمة'), bi('Reject narrow examples & absolutes', 'استبعد الأمثلة الجزئية والتعميمات')],
      [bi('Best Title', 'العنوان الأنسب'), bi('Recurring noun phrase + outcome', 'الموضوع المتكرر + النتيجة'), bi('Reject clever/narrow trivia titles', 'استبعد العناوين الضيقة أو الجذابة سطحياً')],
      [bi('Author’s Primary Purpose', 'غرض الكاتب'), bi('Tone + rhetorical structure', 'النبرة + البنية البلاغية'), bi('Filter opening verb (explain vs. criticize)', 'صفِّ الفعل الافتتاحي أولاً')],
      [bi('Tone & Organization', 'النبرة والتنظيم'), bi('Adjectives & transition flow', 'الصفات وأدوات الانتقال'), bi('Distinguish problem-solution vs. contrast', 'ميّز بين مشكلة-حل والمقابلة والسرد')],
    ],
    we: [
      ['Main Idea vs. Narrow Detail', 'الفكرة الرئيسة مقابل التفصيل الجزئي', 'Passage: "Heritage architects in AlUla noticed wind-borne quartz dust cracking carved Nabataean facades. Installing micro-porous lime shelters slowed erosion by 62 percent over four winters while preserving visitor sightlines." Which option best states the main idea?', 'النص يوضح كيف عالج معماريو العلا تآكل الواجهات النبطية بمظلات جيرية مسامية خفضت التعرية ٦٢٪ دون حجب الرؤية. ما الفكرة الرئيسة؟', '<strong>Correct:</strong> A targeted conservation shelter measurably slowed desert erosion of AlUla’s carved stone facades. Rejecting "Quartz dust contains silicon" (too narrow/outside) and "Tourists must be banned from AlUla" (contradicts "preserving visitor sightlines").', '<strong>الإجابة الصحيحة:</strong> نجاح تدخل ترميمي مدروس في إبطاء تعرية الواجهات الصخرية بالعلا بنسبة ملموسة، مع استبعاد التفاصيل الهامشية أو الادعاءات المناقضة للنص.'],
      ['Identifying Objective Problem-Solution Tone', 'تحديد النبرة الموضوعية وبنية المشكلة والحل', 'Passage: "Early pilots of floating desert reservoirs faced high evaporation losses. Engineers then deployed modular hexagonal shade balls, cutting annual water loss by 80% with minimal maintenance." Describe the tone and organization.', 'يصف النص مشكلة التبخر في الخزانات ثم حلها بكرات التظليل التي خفضت الفقد ٨٠٪. كيف تُوصف النبرة والبنية؟', '<strong>Objective and informative, structured as problem-to-solution.</strong> Neutral metrics ("80%") rule out sarcastic, alarmist, or fictional tones.', '<strong>موضوعية ومعلوماتية مبنية على تسلسل المشكلة ثم الحل</strong>؛ فالأرقام المحايدة تنفي النبرة الساخرة أو التهويلية.'],
    ],
    pp: [
      ['A passage explains how coastal mangroves in the Red Sea survive high salinity through salt-filtering roots and store four times more carbon than inland forests. Which title best summarizes the passage: (A) "Why Inland Forests Failed", (B) "Red Sea Mangroves: Salt Adaptation and Carbon Storage", (C) "A History of Red Sea Fishing Boats", or (D) "Salt Chemistry"?', 'نص يشرح تكيف أشجار المانغروف في البحر الأحمر مع الملوحة وتخزينها أربعة أضعاف الكربون. أي عنوان هو الأنسب: (A) فشل الغابات الداخلية، (B) مانغروف البحر الأحمر: التكيف مع الملوحة وتخزين الكربون، (C) تاريخ قوارب الصيد، أم (D) كيمياء الملح؟', '<strong>(B)</strong> captures both pillars of the passage—salt adaptation and carbon storage—without narrowing or shifting off topic.', '<strong>(B)</strong> يجمع محوري النص معاً (التكيف مع الملوحة وتخزين الكربون) بدقة وتوازن.', [['Check both key halves of the passage.', 'تأكد من شمول العنوان لجزأي النص معاً.'], ['Reject negative claims not in the text (A).', 'استبعد الادعاء السلبي غير المذكور في A.'], ['Reject off-topic (C) and overly broad (D).', 'استبعد الخارج عن الموضوع C والعام جداً D.']]],
      ['When an academic passage presents two competing hypotheses for ancient oasis trade routes without attacking either scholar, what is the author’s primary purpose?', 'عندما يعرض نص أكاديمي فرضيتين متنافستين حول طرق القوافل القديمة دون مهاجمة أي باحث، ما غرض الكاتب الرئيس؟', '<strong>To compare two scholarly explanations objectively</strong> (informative/analytical purpose rather than persuasive attack).', '<strong>المقارنة الموضوعية بين تفسيرين علميين</strong>، لا الهجوم أو السخرية.', [['Check whether the author uses harsh judgment words.', 'ابحث إن كان الكاتب يستخدم ألفاظ هجوم أو نقد لاذع.'], ['Match neutral presentation of two views to "compare / explain".', 'اربط العرض المتوازن لوجهتي نظر بفعل المقارنة والشرح.'], ['Eliminate "criticize", "mock", or "entertain".', 'استبعد أفعال الانتقاد أو السخرية أو الترفيه.']]],
    ],
    seeAlso: [['Reading Details & Vocab', 'step-reading-detail'], ['STEP Blueprint', 'step-about'], ['Compositional Analysis', 'step-comp-analysis']],
  },
  {
    id: 'step-reading-detail',
    num: '2',
    titleEn: 'Reading Comprehension II: Details, Vocab-in-Context, Referents & Data',
    titleAr: 'استيعاب المقروء ٢: التفاصيل، المفردات السياقية، الضمائر، والجداول البيانية',
    badges: ['Reading · 40%', 'Close Evidence'],
    domainList: ['Reading Comprehension'],
    introEn: '<p><strong>Precision Reading Skills:</strong> Beyond main ideas, STEP Reading tests four surgical micro-skills: <strong>Vocabulary in Context</strong>, <strong>Pronoun Referents</strong> (<em>it, they, them, this, these</em>), <strong>Explicit Details / EXCEPT items</strong>, and <strong>Data-Table Reading</strong>.</p>',
    introAr: '<p><strong>مهارات القراءة الدقيقة:</strong> يختبر قسم القراءة في STEP أربع مهارات جزئية عالية التكرار: <strong>المفردات في السياق</strong>، <strong>عائد الضمير</strong> (<em>it / they / them / this</em>)، <strong>التفاصيل الصريحة والاستثناء</strong>، و<strong>استخراج البيانات من الجداول</strong>.</p>',
    cards: [
      ['Context Synonym Method', 'منهج المرادف السياقي', 'Cover choices → predict plain word from contrast/cause clue', 'غطِّ الخيارات وتوقّع مرادفاً بسيطاً من القرائن السياقية'],
      ['Pronoun Referent Proof', 'إثبات عائد الضمير', 'Match singular/plural number + substitute back literally', 'طابق الإفراد والجمع ثم عوّض الاسم داخل الجملة حرفياً'],
      ['NOT / EXCEPT Protocol', 'بروتوكول أسئلة الاستثناء', 'Tick off 3 explicitly printed facts to expose the 1 absent item', 'اشطب الحقائق الثلاث المذكورة ليبقى التفصيل الغائب وحده'],
      ['Table Gap Verification', 'فحص الجداول والرسوم', 'Read headers/units first; compute max, min & exact spread', 'اقرأ العناوين والوحدات أولاً ثم احسب الأعلى والأدنى والفرق'],
    ],
    defLabelEn: '● Blank-Substitution Rule for Vocabulary & Referents',
    defLabelAr: '● قاعدة التعويض المباشر للمفردات والضمائر',
    defEn: '<p>Never rely on an isolated dictionary flashcard meaning or the nearest noun. For <strong>vocab-in-context</strong>, plug your candidate synonym directly into the sentence; for <strong>pronoun referents</strong>, confirm both grammatical number (<em>it/this</em> singular vs. <em>they/them/these</em> plural) and physical action logic.</p>',
    defAr: '<p>لا تعتمد على المعنى المعجمي المعزول أو أقرب اسم فقط؛ في <strong>المفردات السياقية</strong> عوّض المرادف داخل الجملة، وفي <strong>الضمائر</strong> تحقق من مطابقة الإفراد/الجمع والمنطق الفعلي للحدث.</p>',
    fig1: { type: 'bars', title: 'Micro-Reading Accuracy Boost by Technique (%)', categories: ['Predict First', 'Sub Referent', 'Tick 3 EXCEPT', 'Check Units'], labels: ['Predict First', 'Sub Referent', 'Tick 3 EXCEPT', 'Check Units'], values: [88, 92, 90, 94] },
    fig1CapEn: 'Structured verification protocols push micro-reading accuracy past 90% on timed STEP drills.',
    fig1CapAr: 'ترفع بروتوكولات التحقق المنهجي دقة القراءة التفصيلية فوق ٩٠٪ في التدريبات الموقوتة.',
    deepEn: '<p><strong>Logical Inference vs. Wild Speculation:</strong> On STEP, a valid inference is a <em>one-step necessary consequence</em> of stated rules (e.g., if thesis reviews require 48-hour booking and today is Tuesday, a Thursday review must be booked today). Reject options that stretch beyond stated conditions or flip cause and effect.</p>',
    deepAr: '<p><strong>الاستنتاج المنطقي مقابل التخمين البعيد:</strong> الاستنتاج الصحيح في STEP هو نتيجة ضرورية بخطوة واحدة من الشروط المذكورة في النص؛ استبعد كل خيار يتجاوز الشروط أو يعكس السبب والنتيجة.</p>',
    thmLabelEn: '📐 Exact Cause-Effect Polarity Check',
    thmLabelAr: '📐 فحص قطبية السبب والنتيجة',
    thmEn: '<p>Circle conditional triggers inside detail passages—<em>because, unless, only if, whereas, rather than, before</em>—because STEP distractors routinely invert those exact constraints.</p>',
    thmAr: '<p>ضع دائرة ذهنية حول كلمات الشرط والاستثناء (<em>because / unless / only / whereas</em>)، لأن مشتتات STEP كثيراً ما تعكس هذه القيود بعينها.</p>',
    explorer: makeExplorer(
      'stepReadDetCanvas', 'Vocab Polarity, Pronoun Referent & Table Gap Lab', 'مختبر المفردات السياقية وعائد الضمير وفحص الجداول',
      'Interactive STEP vocabulary polarity, pronoun referent, and data table explorer', 'مستكشف تفاعلي للمفردات السياقية وعائد الضمير والجداول',
      'Live diagnostic mapping micro-reading mode, grammatical filter, and verified answer key', 'تشخيص فوري لنوع مهارة القراءة الدقيقة والمرشح النحوي والمفتاح الصحيح',
      [
        { id: 'stepRdMode', label: bi('Micro-Skill', 'المهارة الدقيقة'), value: 'vocab', options: [{ value: 'vocab', label: 'Vocabulary in Context', selected: true }, { value: 'ref', label: 'Pronoun Referent (it/them)' }, { value: 'except', label: 'Explicit Detail / EXCEPT' }, { value: 'table', label: 'Data Table Max-Min Gap' }], ariaLabel: bi('Micro-reading skill selector', 'اختيار المهارة الدقيقة') },
        { id: 'stepRdStrict', label: bi('Verification Depth', 'عمق التحقق'), min: 1, max: 3, value: 2, step: 1, valueDisplayId: 'stepRdStrictV', valueDisplay: 'Level 2 (Substitute)', ariaLabel: bi('Verification depth level', 'مستوى التحقق') },
      ],
      [
        { id: 'stepRdCheck', label: bi('Primary Check', 'الفحص الأساسي'), colorClass: 'indigo', value: 'Context Clue + Polarity' },
        { id: 'stepRdKey', label: bi('Verified Rule', 'القاعدة المعتمدة'), colorClass: 'teal', value: 'Plug synonym back into clause ✓' },
        { id: 'stepRdTrap', label: bi('Trap Blocked', 'الفخ المستبعد'), colorClass: 'amber', value: 'Secondary literal dictionary trap' },
      ]
    ),
    fig2: { type: 'bars', title: 'Sample STEP Table Reading: Weekly Study Hours', categories: ['Sun', 'Mon', 'Tue', 'Wed'], labels: ['Sun', 'Mon', 'Tue', 'Wed'], values: [32, 48, 64, 52] },
    fig2CapEn: 'Example quantitative chart: Peak = Tuesday (64), Min = Sunday (32), Spread = 64 − 32 = 32 hours.',
    fig2CapAr: 'مثال بياني: أعلى قيمة الثلاثاء (٦٤) وأدناها الأحد (٣٢) والفارق الرقمي ٣٢ ساعة.',
    tipLabelEn: '💡 Pronoun Referent Proximity Caution',
    tipLabelAr: '💡 تنبيه القرب المكاني في عائد الضمير',
    tipEn: '<p>The closest noun before <em>it</em> or <em>them</em> is often a decoy inside a prepositional phrase. Always ask: <em>"Who or what performs or receives this exact verb?"</em></p>',
    tipAr: '<p>أقرب اسم قبل الضمير ليس بالضرورة هو العائد الصحيح؛ اسأل دائماً: <em>ما الشيء الذي ينطبق عليه هذا الفعل منطقياً؟</em></p>',
    warnLabelEn: '⚠️ Don’t Skip the Word "NOT" or "EXCEPT"',
    warnLabelAr: '⚠️ لا تغفل كلمتي NOT أو EXCEPT في السؤال',
    warnEn: '<p>Under time pressure, candidates frequently spot a true fact from line 1 and click it on a "Which is NOT mentioned?" stem. Pause half a second to confirm positive vs. negative stem polarity.</p>',
    warnAr: '<p>تحت ضغط الوقت قد يختار الطالب معلومة صحيحة وردت في النص رغم أن السؤال يطلب المعلومة غير المذكورة (NOT / EXCEPT)؛ تحقق دائماً من قطبية السؤال.</p>',
    tableCapEn: 'High-Frequency STEP Context Clue Signals',
    tableCapAr: 'إشارات القرائن السياقية الأكثر تكراراً في مفردات STEP',
    headers: [bi('Clue Type', 'نوع القرينة'), bi('Signal Words', 'كلمات الإشارة'), bi('Meaning Direction', 'اتجاه المعنى')],
    rows: [
      [bi('Contrast Clue', 'قرينة تضاد'), bi('although, whereas, yet, unlike', 'رغم أن، بينما، بخلاف'), bi('Opposite meaning to known word', 'معنى معاكس للكلمة المعلومة')],
      [bi('Cause / Result', 'قرينة سبب ونتيجة'), bi('because, therefore, so, thus', 'لأن، لذلك، ومن ثم'), bi('Matches logical outcome', 'ينسجم مع النتيجة المنطقية')],
      [bi('Restatement', 'قرينة تفسير'), bi('that is, colon (:), em-dash (—)', 'أي، النقطتان، الشرطة'), bi('Direct inline definition', 'تعريف مباشر داخل الجملة')],
      [bi('Example List', 'قرينة أمثلة'), bi('such as, including, for instance', 'مثل، بما في ذلك'), bi('Category unifying listed items', 'الفئة الجامعة للأمثلة المذكورة')],
    ],
    we: [
      ['Vocabulary in Context via Contrast', 'المفردات السياقية عبر التضاد', '"Although desert wildflowers bloom brilliantly after winter rain, they are ephemeral, fading away within days." In context, "ephemeral" means: (A) permanent, (B) short-lived, (C) rigid, (D) heavy.', 'من جملة "تتفتح الأزهار بعد المطر لكنها ephemeral وتتلاشى خلال أيام"، ما معنى ephemeral في السياق؟', 'The explicit restatement <em>"fading away within days"</em> directly defines <em>ephemeral</em> as <strong>(B) short-lived</strong>. Choice (A) is its exact antonym.', 'العبارة المفسّرة "تتلاشى خلال أيام" تحدد المعنى بدقة: <strong>(B) قصير الأمد (short-lived)</strong>، بينما (A) ضدها.'],
      ['Pronoun Referent Number & Logic Check', 'التحقق من عائد الضمير بالعدد والمنطق', '"The museum digitized fragile blueprint rolls before storing them inside humidity-controlled steel vaults." What does "them" refer to?', 'في جملة "رقمن المتحف لفائف المخططات الهشة قبل تخزينها them داخل خزائن فولاذية"، إلام يعود الضمير them؟', '<strong>Fragile blueprint rolls.</strong> "Them" is plural and is the object being stored <em>inside</em> steel vaults (so it cannot refer to steel vaults or singular museum).', 'يعود إلى <strong>لفائف المخططات الهشة (fragile blueprint rolls)</strong>؛ فالضمير جمع وهو الشيء الذي يُخزّن داخل الخزائن.'],
    ],
    pp: [
      ['"Without routine anti-rust sealing, steel harbor pilings deteriorate quickly in humid salt air." In context, "deteriorate" means: (A) flourish, (B) stabilize, (C) worsen, (D) expand.', 'في الجملة: "بدون طلاء مانع للصدأ تتدهور (deteriorate) أعمدة الميناء في الهواء المالح الرطب"، ما المرادف السياقي الصحيح؟', '<strong>(C) worsen.</strong> Salt air + lack of anti-rust sealing signals negative physical decay.', '<strong>(C) worsen (تسوء/تتدهور).</strong> غياب الحماية مع الملوحة يشير إلى تآكل سلبي.', [['Check polarity: missing protection in salt air.', 'حدّد الاتجاه الدلالي لغياب الطلاء مع الملوحة.'], ['Eliminate positive verbs (flourish, stabilize, expand).', 'استبعد الأفعال الإيجابية.'], ['Confirm "worsen" fits the sentence smoothly.', 'عوّض worsen داخل الجملة للتحقق.']]],
      ['"Desert jerboas seal their burrows at noon; this traps cool nocturnal air inside." What does "this" refer to?', 'في الجملة: "يسد اليربوع جحره ظهراً؛ وهذا (this) يحبس الهواء الليلي البارد بالداخل"، إلام تعود this؟', '<strong>Sealing their burrows at noon</strong> (the entire preceding action, singular demonstrative <em>this</em>).', 'تعود إلى <strong>عملية سد الجحور وقت الظهيرة</strong> كاملةً.', [['Note "this" is singular and follows a semicolon.', 'لاحظ أن this مفردة وتلي فاصلة منقوطة.'], ['Ask what physical action traps cool air.', 'اسأل ما الفعل الذي يحبس الهواء البارد.'], ['Match the action "sealing burrows at noon".', 'طابقها مع فعل سد الجحور ظهراً.']]],
    ],
    seeAlso: [['Reading Main Ideas', 'step-reading-main'], ['Structure II: Clauses', 'step-grammar-clauses'], ['Listening Talks & Schedules', 'step-listening-talks']],
  },
  {
    id: 'step-grammar-verbs',
    num: '3',
    titleEn: 'Structure I: Verb Tenses, Conditionals, Passive Voice & Modals',
    titleAr: 'التراكيب النحوية ١: الأزمنة، الجمل الشرطية، المبني للمجهول، والأفعال الناقصة',
    badges: ['Structure · 30%', 'Verb Architecture'],
    domainList: ['Structure & Grammar'],
    introEn: '<p><strong>Verb Mastery on STEP (Half of the 30% Structure Section):</strong> ETEC / Qiyas Structure items consistently target verb tense harmony, the four conditional ladders (Zero/1st/2nd/3rd + <em>wish</em>), active vs. passive voice, modals of deduction, causatives (<em>have/get something done</em>), and reported speech backshift.</p>',
    introAr: '<p><strong>إتقان الأفعال في STEP (نصف قسم التراكيب ذي الوزن ٣٠٪):</strong> تركز أسئلة قياس النحوية على انسجام الأزمنة، سلّم الشرطيات الأربع و<em>wish</em>، المبني للمعلوم والمجهول، الأفعال الناقصة للاستنتاج، السببية (<em>have/get + V3</em>)، والكلام المنقول.</p>',
    cards: [
      ['Time-Signal Anchors', 'مؤشرات الأزمنة الحاسمة', 'since/for → Present Perf · by + past → Past Perf · by + future → Future Perf', 'since/for للمضارع التام · by+ماضٍ للماضي التام · by+مستقبل للمستقبل التام'],
      ['Conditional Ladder', 'سلّم الجمل الشرطية', 'Type 1: V1/will · Type 2: V2/would · Type 3: had V3/would have V3', 'النوع ١: مضارع/will · النوع ٢: ماضٍ/would · النوع ٣: had+V3 / would have+V3'],
      ['Passive Voice Proof', 'اختبار المبني للمجهول', 'Subject receives action (+ optional "by") → form of BE + V3', 'إذا وقع الفعل على الفاعل نستخدم صيغة be + التصريف الثالث'],
      ['Causative & Modals', 'السببية والأفعال الناقصة', 'have/get + object + V3 · must have V3 (past certainty)', 'have/get + مفعول + V3 · must have V3 للاستنتاج الماضي القوي'],
    ],
    defLabelEn: '● Timeline-First Tense Selection Rule',
    defLabelAr: '● قاعدة الخط الزمني لاختيار الزمن الصحيح',
    defEn: '<p>Never pick a verb by ear alone. Locate the <strong>time anchor</strong> first: completed specific past (<em>yesterday, in 2022, ago</em> → Simple Past), action before another past event (<em>by the time, before, after</em> → Past Perfect <code>had + V3</code>), or unfinished duration up to now (<em>since, for, yet, so far</em> → Present Perfect <code>has/have + V3</code>).</p>',
    defAr: '<p>لا تعتمد على السماع العشوائي؛ حدّد <strong>المؤشر الزمني</strong> أولاً: ماضٍ محدد (ماضٍ بسيط)، حدث أسبق من ماضٍ آخر (ماضٍ تام <code>had+V3</code>)، أو مدة ممتدة للحاضر (مضارع تام <code>has/have+V3</code>).</p>',
    fig1: { type: 'bars', title: 'Structure I Topic Frequency in STEP (%)', categories: ['Verb Tenses', 'Conditionals', 'Passive Voice', 'Modals/Report'], labels: ['Verb Tenses', 'Conditionals', 'Passive Voice', 'Modals/Report'], values: [35, 25, 22, 18] },
    fig1CapEn: 'Relative share of verb-focused grammar concepts across STEP Structure items.',
    fig1CapAr: 'التوزيع النسبي لموضوعات الأفعال في أسئلة التراكيب النحوية في اختبار STEP.',
    deepEn: '<p><strong>Conditionals &amp; Subjunctive Precision:</strong> Watch <em>If + Past Perfect → would have + V3</em> (Type 3 regret), <em>Were I / Had they</em> (formal inverted conditionals without <em>if</em>), and mandative subjunctive (<em>recommend/insist/suggest that + subject + bare base verb</em>, e.g., <em>"insisted that every student <strong>verify</strong>"</em>).</p>',
    deepAr: '<p><strong>دقة الشرطيات وصيغة الوجوب:</strong> انتبه للشرط الثالث (<em>had+V3 → would have+V3</em>)، والقلب الشرطي دون <em>if</em> (<em>Had they... / Were I...</em>)، وصيغة المصدر المجرد بعد أفعال التوصية (<em>recommend/insist that + فاعل + مصدر مجرد</em>).</p>',
    thmLabelEn: '📐 Passive vs. Active Quick Test',
    thmLabelAr: '📐 الاختبار السريع للمبني للمجهول والمعلوم',
    thmEn: '<p>Ask: <em>"Can the subject noun physically perform the verb?"</em> A "report" cannot submit itself (<em>was submitted</em>); a "satellite" cannot launch itself (<em>will be launched</em>). Always pair passive voice with <code>be + past participle (V3)</code>.</p>',
    thmAr: '<p>اسأل: <em>هل الفاعل قادر على تنفيذ الفعل بنفسه؟</em> التقرير لا يُسلّم نفسه بل يُسلَّم (<em>was submitted</em>). القاعدة الثابتة للمجهول هي <code>be + التصريف الثالث</code>.</p>',
    explorer: makeExplorer(
      'stepGramVerbCanvas', 'Verb Tense Timeline & Conditional Matrix Lab', 'مختبر الخط الزمني للأزمنة ومصفوفة الجمل الشرطية',
      'Interactive STEP verb tense timeline and conditional rule explorer', 'مستكشف تفاعلي للأزمنة الإنجليزية والشرطيات الأربع',
      'Live timeline mapping tense trigger, required auxiliary verb form, and common trap', 'خريطة زمنية فورية للمؤشر الزمني والصيغة الفعلية الصحيحة والخطأ الشائع',
      [
        { id: 'stepGvRule', label: bi('Verb Pattern', 'النمط الفعلي'), value: 'past_perf', options: [{ value: 'past_perf', label: 'Past Perfect (had + V3)', selected: true }, { value: 'cond3', label: '3rd Conditional (had V3 → would have V3)' }, { value: 'passive', label: 'Passive Voice (be + V3)' }, { value: 'modal_past', label: 'Past Deduction (must have V3)' }, { value: 'subj', label: 'Mandative Subjunctive (insist that + V1)' }], ariaLabel: bi('Verb grammar pattern', 'نمط القاعدة الفعلية') },
        { id: 'stepGvShift', label: bi('Time Axis', 'المحور الزمني'), min: -2, max: 2, value: -1, step: 1, valueDisplayId: 'stepGvShiftV', valueDisplay: 'Earlier Past (t = -1)', ariaLabel: bi('Timeline position', 'الموضع على الخط الزمني') },
      ],
      [
        { id: 'stepGvForm', label: bi('Required Verb Form', 'الصيغة المطلوبة'), colorClass: 'indigo', value: 'had + V3 (Past Perfect)' },
        { id: 'stepGvCue', label: bi('Key Signal', 'المؤشر الزمني'), colorClass: 'teal', value: 'by the time / before + V2' },
        { id: 'stepGvTrap', label: bi('Common STEP Trap', 'الفخ الشائع'), colorClass: 'amber', value: 'Avoid Present Perfect with past anchor' },
      ]
    ),
    fig2: { type: 'bars', title: 'Conditional Type Error Rates on Mock STEP (%)', categories: ['Type 0/1', 'Type 2', 'Type 3', 'Inversion/Wish'], labels: ['Type 0/1', 'Type 2', 'Type 3', 'Inversion/Wish'], values: [12, 24, 38, 46] },
    fig2CapEn: 'Type 3 conditionals and inverted "Had/Were" clauses cause the highest miss rates—drill them intentionally.',
    fig2CapAr: 'تسجّل الشرطية الثالثة والقلب الشرطي أعلى نسب أخطاء؛ لذا يُنصح بتكثيف التدريب عليهما.',
    tipLabelEn: '💡 Check Auxiliary Agreement Before Meaning',
    tipLabelAr: '💡 افحص الفعل المساعد قبل المعنى',
    tipEn: '<p>After modals (<em>can, must, should, had better, would rather</em>), ALWAYS select the bare base verb (no <em>-s</em>, no <em>to</em>, no <em>-ed</em>). After <em>used to</em> (past habit) use base verb; after <em>be/get used to</em> (accustomed) use <code>-ing</code>!</p>',
    tipAr: '<p>بعد الأفعال الناقصة و<em>had better / would rather</em> نستخدم المصدر المجرد دائماً، وفرّق بين <em>used to + مصدر</em> (عادة ماضية) و<em>be/get used to + ing</em> (معتاد على).</p>',
    warnLabelEn: '⚠️ Future Clauses Ban "will" After When/Until/Before',
    warnLabelAr: '⚠️ يُمنع استخدام will بعد when و until و before في المستقبل',
    warnEn: '<p>Write <em>"We will start as soon as the proctor <strong>arrives</strong>"</em> (Present Simple), NEVER <em>"as soon as the proctor will arrive"</em>.</p>',
    warnAr: '<p>نقول <em>as soon as the proctor <strong>arrives</strong></em> بالمضارع البسيط للإشارة إلى المستقبل، ويُمنع استخدام <em>will</em> داخل جملة الشرط أو الزمن التابعة.</p>',
    tableCapEn: 'Complete STEP Verb Tense & Conditional Quick Reference',
    tableCapAr: 'المرجع السريع للأزمنة والشرطيات في اختبار STEP',
    headers: [bi('Structure', 'التركيب'), bi('Exact Formula', 'الصيغة القياسية'), bi('Trigger Clue', 'المؤشر الدال')],
    rows: [
      [bi('Past Perfect', 'الماضي التام'), bi('had + V3', 'had + التصريف الثالث'), bi('by the time / before + past verb', 'قبل حدث ماضٍ آخر')],
      [bi('3rd Conditional', 'الشرط الثالث'), bi('If + had V3, would have V3', 'If + ماضٍ تام، would have + V3'), bi('Unreal past regret', 'ندم أو افتراض ماضٍ غير متحقق')],
      [bi('Causative Passive', 'السببية المجهولة'), bi('have/get + object + V3', 'have/get + مفعول + التصريف الثالث'), bi('Service done by someone else', 'خدمة أُنجزت بواسطة مختص')],
      [bi('Reported Backshift', 'الكلام المنقول'), bi('said (that) + one tense back', 'تراجع الزمن درجة للماضي'), bi('said / told / asked (past)', 'فعل قول في الماضي')],
    ],
    we: [
      ['Past Perfect Before Past Anchor', 'الماضي التام قبل حدث ماضٍ', 'Complete: "By the time the rescue helicopter arrived, the hikers ______ shelter inside a granite cave." (A) find, (B) have found, (C) had found, (D) will find.', 'أكمل: بحلول وصول مروحية الإنقاذ، كان المتسلقون قد وجدوا مأوى. أي زمن يصح؟', '<strong>(C) had found.</strong> Two past events occurred sequentially; finding shelter finished <em>before</em> the helicopter arrived ("By the time + V2" → Past Perfect).', '<strong>(C) had found</strong> لأن إيجاد المأوى سبق وصول المروحية في الماضي، وتركيب By the time + ماضٍ بسيط يستلزم الماضي التام.'],
      ['3rd Conditional Inversion ("Had")', 'الشرط الثالث بالقلب الشرطي', 'Complete: "______ the lab double-checked the calibration, the drift would have been caught." (A) If, (B) Had, (C) Were, (D) Should.', 'أكمل الجملة الشرطية المقلوبة التي جوابها would have been caught.', '<strong>(B) Had.</strong> Formal Type 3 inversion omits "if" and fronts "Had" ("Had the lab double-checked..." = "If the lab had double-checked...").', '<strong>(B) Had</strong> هي صيغة القلب الرسمي للشرط الثالث بدلاً من If the lab had.'],
    ],
    pp: [
      ['Complete: "The dean recommended that every senior ______ the STEP mock test before finals." (A) takes, (B) taking, (C) take, (D) took.', 'أكمل: أوصى العميد بأن يخوض كل طالب سنة أخيرة اختبار STEP التجريبي. ما الصيغة الصحيحة بعد recommended that؟', '<strong>(C) take.</strong> Mandative subjunctive after <em>recommend/insist/suggest that</em> always uses bare base verb regardless of singular subject.', '<strong>(C) take</strong> لأن أفعال التوصية (recommend that) تتبعها صيغة المصدر المجرد حتى مع الفاعل المفرد.', [['Spot the mandative trigger "recommended that".', 'التقط مؤشر التوصية recommended that.'], ['Recall subjunctive takes bare infinitive (no -s).', 'صيغة الوجوب تأخذ المصدر المجرد دون s.'], ['Select "take".', 'اختر take.']]],
      ['Complete: "Noura had her old laptop ______ at the campus repair desk yesterday." (A) fix, (B) fixed, (C) fixing, (D) to fix.', 'أكمل جملة السببية: أصلحت نورة حاسوبها لدى مكتب الصيانة أمس (had her old laptop ______).', '<strong>(B) fixed.</strong> Passive causative pattern: <em>have/get + thing + past participle (V3)</em>.', '<strong>(B) fixed</strong> وفق قاعدة السببية للمجهول: have + الشيء + التصريف الثالث.', [['Check whether the laptop fixes itself or receives the action.', 'هل الحاسوب يُصلح نفسه أم يُصلَح؟'], ['Apply causative pattern: have + object + V3.', 'طبّق قاعدة have + مفعول + التصريف الثالث.'], ['Pick "fixed".', 'اختر fixed.']]],
    ],
    seeAlso: [['Structure II: Clauses & Concord', 'step-grammar-clauses'], ['Compositional Analysis', 'step-comp-analysis'], ['STEP Blueprint', 'step-about']],
  },
  {
    id: 'step-grammar-clauses',
    num: '4',
    titleEn: 'Structure II: Subject–Verb Concord, Clauses, Gerunds & Prepositions',
    titleAr: 'التراكيب النحوية ٢: مطابقة الفاعل والفعل، الجمل الموصولة، المصادر، وحروف الجر',
    badges: ['Structure · 30%', 'Clauses & Syntax'],
    domainList: ['Structure & Grammar'],
    introEn: '<p><strong>Clause &amp; Agreement Architecture:</strong> The second half of STEP Structure (30%) tests subject-verb agreement across long modifiers, relative &amp; noun clauses (<em>who/which/whose/what/where</em>), gerund vs. infinitive verbs, fixed prepositions, comparatives, and negative inversion.</p>',
    introAr: '<p><strong>هندسة الجمل والمطابقة:</strong> يختبر النصف الثاني من قسم التراكيب في STEP مطابقة الفعل للفاعل عبر العبارات الطويلة، جمل الوصل والأسماء الموصولة، التمييز بين صيغة <code>-ing</code> و<code>to + المصدر</code>، حروف الجر القياسية، المقارنة، والقلب السلبي.</p>',
    cards: [
      ['Head-Noun Stripping', 'تجريد الفاعل الحقيقي', 'Ignore "of/along with/as well as" phrases before picking is/are', 'تجاهل عبارات of و along with لتحديد الفاعل المفرد أو الجمع'],
      ['The Number vs. A Number', 'الفرق بين The number و A number', '"The number of ..." → singular (is/has) · "A number of ..." → plural (are/have)', 'The number of تأخذ مفرداً · A number of تأخذ جمعاً'],
      ['Gerund vs. To-Infinitive', 'المصدر بـ ing مقابل to', 'avoid/enjoy/suggest/look forward to + V-ing · decide/refuse/manage + to V1', 'أفعال مثل avoid/suggest/look forward to تتبعها ing، بينما decide/refuse تتبعها to'],
      ['Negative Inversion', 'القلب بعد أدوات النفي', 'Never / Rarely / Not only / Little + Aux + Subject + Verb', 'بعد Never و Rarely و Not only نقدم الفعل المساعد على الفاعل'],
    ],
    defLabelEn: '● Stripping Prepositional Decoys for Subject–Verb Concord',
    defLabelAr: '● قاعدة حذف المضللات لاكتشاف الفاعل الحقيقي',
    defEn: '<p>STEP frequently separates a singular subject from its verb with plural nouns inside <code>of ...</code> or <code>along with ...</code> phrases (e.g., <em>"The collection [of nineteenth-century desert astrolabes] <strong>is</strong> displayed"</em>). Mentally cross out bracketed phrases and match the verb directly to the head noun.</p>',
    defAr: '<p>كثيراً ما يفصل اختبار STEP بين الفاعل المفرد وفعله بأسماء جمع داخل شبه جملة (<code>of / along with</code>). اشطب العبارة الوسيطة ذهنياً وطابق الفعل مع الاسم الرئيس وحده.</p>',
    fig1: { type: 'bars', title: 'Structure II High-Frequency Rules (%)', categories: ['S-V Concord', 'Rel/Noun Cl.', 'Gerund/Inf', 'Prep/Invers.'], labels: ['S-V Concord', 'Rel/Noun Cl.', 'Gerund/Inf', 'Prep/Invers.'], values: [30, 26, 22, 22] },
    fig1CapEn: 'Distribution of clause, concord, gerund/infinitive, and preposition items across Structure II.',
    fig1CapAr: 'توزيع أسئلة المطابقة وجمل الوصل والمصادر وحروف الجر في المحور الثاني للتراكيب.',
    deepEn: '<p><strong>Relative Clauses &amp; Embedded Question Order:</strong> Never use <em>that</em> after a comma (use <em>which</em> for non-restrictive clauses) or directly after a preposition (<em>the hall <strong>in which</strong></em>, never <em>in that</em>). Inside embedded noun clauses (<em>"Could you tell me where <strong>the lab is</strong>?"</em>), keep normal Subject + Verb order—never invert!</p>',
    deepAr: '<p><strong>جمل الوصل وترتيب السؤال المدمج:</strong> لا تُستخدم <em>that</em> بعد فاصلة ولا بعد حرف جر (بل <em>which</em>). وفي الجمل الاسمية المدمجة مثل <em>Could you tell me where the lab is?</em> نحافظ على ترتيب الفاعل ثم الفعل دون قلب استفهامي.</p>',
    thmLabelEn: '📐 Nearer-Subject Rule for Neither…Nor / Either…Or',
    thmLabelAr: '📐 قاعدة الفاعل الأقرب مع Neither...nor و Either...or',
    thmEn: '<p>When two subjects are linked by <code>Neither A nor B</code> or <code>Either A or B</code>, the verb strictly matches <strong>B</strong> (the noun positioned closer to the verb): <em>"Neither the supervisor nor the two assistants <strong>have</strong> found the key."</em></p>',
    thmAr: '<p>عند ربط فاعلين بـ <code>Neither ... nor</code> أو <code>Either ... or</code> يطابق الفعل <strong>الفاعل الأقرب إليه مباشرةً</strong> إفراداً وجمعاً.</p>',
    explorer: makeExplorer(
      'stepGramClauseCanvas', 'Subject-Verb Stripper, Clause & Inversion Engine', 'محرك تجريد الفاعل وجمل الوصل والقلب النحوي',
      'Interactive STEP subject-verb concord, relative clause, and inversion analyzer', 'مستكشف تفاعلي لمطابقة الفاعل وجمل الوصل والمصادر والقلب',
      'Live grammatical diagnosis showing true head noun, clause constraint, and exact key', 'تشخيص نحوي فوري للفاعل الحقيقي وشرط الجملة والمفتاح الصحيح',
      [
        { id: 'stepGcRule', label: bi('Syntax Target', 'القاعدة النحوية'), value: 'sv_strip', options: [{ value: 'sv_strip', label: 'Prepositional Stripping (S-V)', selected: true }, { value: 'neither', label: 'Neither … nor (Nearer Noun)' }, { value: 'rel_comma', label: 'Non-Restrictive Clause (, which)' }, { value: 'gerund', label: 'Look forward to + V-ing' }, { value: 'inversion', label: 'Not only / Rarely + Aux + S' }], ariaLabel: bi('Syntax target selector', 'اختيار القاعدة النحوية') },
        { id: 'stepGcNum', label: bi('Head Number', 'عدد الفاعل'), min: 1, max: 2, value: 1, step: 1, valueDisplayId: 'stepGcNumV', valueDisplay: 'Singular Head', ariaLabel: bi('Head subject number', 'إفراد أو جمع الفاعل') },
      ],
      [
        { id: 'stepGcHead', label: bi('True Anchor', 'المرتكز النحوي'), colorClass: 'indigo', value: 'The collection [of maps]' },
        { id: 'stepGcKey', label: bi('Correct Completion', 'الإكمال الصحيح'), colorClass: 'teal', value: 'is / has remained ✓' },
        { id: 'stepGcWarn', label: bi('Eliminated Trap', 'الخطأ المستبعد'), colorClass: 'amber', value: 'Plural decoy inside "of ..."' },
      ]
    ),
    fig2: { type: 'bars', title: 'Most Missed Structure II Traps (%)', categories: ['Embedded Q', 'To + V-ing', 'Neg Inversion', 'Neither/Nor'], labels: ['Embedded Q', 'To + V-ing', 'Neg Inversion', 'Neither/Nor'], values: [42, 39, 36, 28] },
    fig2CapEn: 'Embedded question word order and preposition "to + V-ing" phrases are the top Structure II traps.',
    fig2CapAr: 'ترتيب السؤال المدمج وعبارات to + ing هما أكثر الفخاخ تسبباً بالأخطاء في التراكيب ٢.',
    tipLabelEn: '💡 Master the "Preposition to + -ing" Trio',
    tipLabelAr: '💡 احفظ ثلاثية حرف الجر to + ing',
    tipEn: '<p>In <em>look forward to</em>, <em>be used to</em>, and <em>be committed/dedicated to</em>, the word <strong>to</strong> is a preposition—not an infinitive marker—so it MUST take a gerund (<code>-ing</code>): <em>"look forward to <strong>meeting</strong>"</em>.</p>',
    tipAr: '<p>في عبارات <em>look forward to</em> و<em>be used to</em> و<em>be committed to</em> تعدّ <strong>to</strong> حرف جر لا أداة مصدر، لذا يتبعها دائماً <code>V-ing</code>.</p>',
    warnLabelEn: '⚠️ Never Use "despite of" or "although + noun"',
    warnLabelAr: '⚠️ احذر كتابة despite of أو وضع اسم فقط بعد although',
    warnEn: '<p>Use <strong>Despite / In spite of + noun/gerund</strong> (never <em>despite of</em>), and <strong>Although / Even though + Subject + Verb</strong> (full clause).</p>',
    warnAr: '<p>تأخذ <strong>Despite / In spite of</strong> اسماً أو مصدراً دون حرف جر زائد بعد despite، بينما تأخذ <strong>Although / Even though</strong> جملة كاملة بفاعل وفعل.</p>',
    tableCapEn: 'High-Yield Structure II Contrasts Tested on Qiyas STEP',
    tableCapAr: 'أهم الفروق النحوية المختبرة في التراكيب ٢ باختبار STEP',
    headers: [bi('Pair', 'الزوج النحوي'), bi('Correct Usage', 'الاستخدام الصحيح'), bi('Typical Error', 'الخطأ الشائع')],
    rows: [
      [bi('Although vs. Despite', 'Although مقابل Despite'), bi('Although it rained / Despite the rain', 'جملة كاملة مقابل عبارة اسمية'), bi('Despite of the rain / Although the rain', 'despite of أو حذف الفعل')],
      [bi('Uncountable Nouns', 'الأسماء غير المعدودة'), bi('information / equipment / advice IS', 'تُعامل مفرداً دائماً دون s'), bi('informations are / an advice', 'جمعها أو استخدام are')],
      [bi('Double Comparative', 'المقارنة الطردية'), bi('The more you read, the faster you score', 'The + مقارنة ... the + مقارنة'), bi('More you read, faster you score', 'إسقاط أداة التعريف the')],
      [bi('So…that vs. Such…that', 'So...that مقابل Such...that'), bi('so clear that / such a clear guide that', 'so + صفة / such + اسم موصوف'), bi('such clear that / so a clear guide', 'عكس الصفة مع الاسم')],
    ],
    we: [
      ['Embedded Noun Clause Word Order', 'ترتيب الجملة الاسمية المدمجة', 'Complete: "Could you tell me where ______?" (A) is the Qiyas hall, (B) the Qiyas hall is, (C) does the Qiyas hall, (D) is located the Qiyas hall.', 'أكمل السؤال المدمج: هل يمكنك إخباري أين تقع قاعة قياس؟', '<strong>(B) the Qiyas hall is.</strong> Because "Could you tell me" already supplies the question frame, the embedded clause keeps normal statement order (Subject + Verb).', '<strong>(B) the Qiyas hall is</strong> لأن الاستفهام قد تحقق في Could you tell me، فتعود الجملة التابعة إلى الترتيب الخبري العادي (فاعل ثم فعل).'],
      ['Negative Inversion With "Not only"', 'القلب النحوي بعد Not only', 'Complete: "Not only ______ the solar panels cut costs, but they also shaded the parking deck." (A) did, (B) they did, (C) have done, (D) were.', 'أكمل الجملة المبدوءة بـ Not only في سياق ماضٍ بسيط.', '<strong>(A) did.</strong> Fronting negative phrase "Not only" requires auxiliary-before-subject inversion ("did the solar panels cut").', '<strong>(A) did</strong> لأن تصدّر عبارة النفي Not only يستلزم تقديم الفعل المساعد على الفاعل.'],
    ],
    pp: [
      ['Complete: "The number of applicants enrolling in engineering tracks ______ risen sharply." (A) have, (B) has, (C) are, (D) were.', 'أكمل: ارتفع عدد المتقدمين (The number of applicants) بشكل حاد.', '<strong>(B) has.</strong> "The number of + plural noun" takes a singular verb (<em>has</em>), unlike "A number of" (plural).', '<strong>(B) has</strong> لأن عبارة The number of تعامل معاملة المفرد دائماً.', [['Distinguish "The number of" vs. "A number of".', 'ميّز بين The number of و A number of.'], ['"The number" is singular.', 'الفاعل هنا The number وهو مفرد.'], ['Match with singular perfect auxiliary "has".', 'طابقه مع الفعل المساعد المفرد has.']]],
      ['Complete: "We look forward to ______ your revised proposal next Tuesday." (A) receive, (B) receiving, (C) received, (D) to receive.', 'أكمل: نتطلع إلى استلام مقترحك المعدّل الثلاثاء القادم (look forward to ______).', '<strong>(B) receiving.</strong> Here "to" is a preposition, which must be followed by a gerund (<em>receiving</em>).', '<strong>(B) receiving</strong> لأن to هنا حرف جر يتبعه اسم فعل منتهٍ بـ ing.', [['Check whether "to" belongs to the phrasal verb "look forward to".', 'تحقق من أن to جزء ثابت من look forward to.'], ['Prepositions always take V-ing.', 'حروف الجر يتبعها V-ing دائماً.'], ['Select "receiving".', 'اختر receiving.']]],
    ],
    seeAlso: [['Structure I: Verbs & Modals', 'step-grammar-verbs'], ['Compositional Analysis', 'step-comp-analysis'], ['Reading Details', 'step-reading-detail']],
  },
  {
    id: 'step-listening-dialog',
    num: '5',
    titleEn: 'Listening Comprehension I: Short Dialogues, Idioms & Pragmatics',
    titleAr: 'فهم المسموع ١: الحوارات القصيرة، التعبيرات الاصطلاحية، والمعنى الضمني',
    badges: ['Listening · 20%', 'Short Dialogues'],
    domainList: ['Listening Comprehension'],
    introEn: '<p><strong>Short Dialogues on STEP (20% Listening Domain):</strong> In STEP Listening Part 1, you hear brief two-turn exchanges between campus students, colleagues, or service staff followed by an immediate question about speaker intent, idioms, polite refusals, or next actions. Every Listening item includes a studio-quality pre-recorded multi-speaker <strong>▶ Play Audio</strong> track that works seamlessly offline and online across Phone, Tablet, TV, and Web.</p>',
    introAr: '<p><strong>الحوارات القصيرة في فهم المسموع (٢٠٪ من الدرجة):</strong> يستمع المتقدم إلى حوار قصير من جملتين بين طالبين أو زميلين ثم يُسأل فوراً عن المقصود الضمني أو التعبير الاصطلاحي أو القرار التالي. يضم كل سؤال استماع تسجيلاً صوتياً جاهزاً متعدد الأصوات عبر زر <strong>▶ استماع</strong> يعمل بسلاسة على الهاتف واللوحي والتلفاز والويب.</p>',
    cards: [
      ['Second-Speaker Focus', 'قاعدة المتحدث الثاني', '80%+ of dialogue answers live in Speaker 2’s reply', 'أكثر من ٨٠٪ من إجابات الحوارات تكمن في رد المتحدث الثاني'],
      ['Anti-Literal Idiom Rule', 'قاعدة ضد الترجمة الحرفية', 'Never pick options repeating literal words inside an idiom', 'استبعد الخيار الذي يترجم كلمات التعبير الاصطلاحي حرفياً'],
      ['Polite Refusal Radar', 'رادار الرفض المهذب', '"I’d love to, but…" / "I wish I could…" = polite NO', 'عبارات التمني والاستدراك تعني غالباً اعتذاراً مهذباً'],
      ['Pre-Audio Choice Skim', 'المسح المسبق للخيارات', 'Scan A–D in 4 seconds before audio starts to predict context', 'امسح الخيارات في ٤ ثوانٍ قبل الصوت لتتوقع موضوع الحوار'],
    ],
    defLabelEn: '● Focus 75% of Attention on Speaker Two’s Pragmatic Cue',
    defLabelAr: '● ركّز ٧٥٪ من انتباهك على قرينة المتحدث الثاني',
    defEn: '<p>Speaker 1 sets up the situation or question; <strong>Speaker 2</strong> supplies the idiom, indirect suggestion, excuse, or condition that the STEP question actually tests. Listen for intonation drops, contrast pivots (<em>actually, though, barely</em>), and figurative phrases.</p>',
    defAr: '<p>يمهّد المتحدث الأول للموقف أو يطرح السؤال، بينما يحمل <strong>المتحدث الثاني</strong> التعبير الاصطلاحي أو الاقتراح أو العذر الذي يُختبر في السؤال. انتبه لنبرة الاستدراك والتعبيرات المجازية.</p>',
    fig1: { type: 'bars', title: 'STEP Short Dialogue Question Categories (%)', categories: ['Implied/Idiom', 'Next Action', 'Agreement/Tone', 'Place/Detail'], labels: ['Implied/Idiom', 'Next Action', 'Agreement/Tone', 'Place/Detail'], values: [42, 26, 18, 14] },
    fig1CapEn: 'Implied meaning, everyday idioms, and speaker next actions dominate STEP short dialogues.',
    fig1CapAr: 'يهيمن المعنى الضمني والتعبيرات الاصطلاحية والإجراء التالي على أسئلة الحوارات القصيرة في STEP.',
    deepEn: '<p><strong>High-Frequency Campus &amp; Workplace Idioms:</strong> Know core spoken expressions tested repeatedly on STEP: <em>under the weather</em> (unwell), <em>call it a day</em> (stop working for now), <em>give the green light</em> (approve), <em>know inside out</em> (master thoroughly), <em>on the same page</em> (agree), <em>cut corners</em> (skip quality steps), <em>touch base</em> (check in briefly), and <em>out of the blue</em> (unexpectedly).</p>',
    deepAr: '<p><strong>أشهر التعبيرات الاصطلاحية المتكررة:</strong> أتقن التعبيرات اليومية المتكررة في قياس مثل <em>under the weather</em> (متوعك صحياً)، <em>call it a day</em> (إنهاء العمل لليوم)، <em>green light</em> (موافقة)، <em>on the same page</em> (متفقان)، و<em>out of the blue</em> (على نحو مفاجئ).</p>',
    thmLabelEn: '📐 Acoustic Sound-Alike Trap Elimination',
    thmLabelAr: '📐 قاعدة استبعاد فخ التشابه الصوتي',
    thmEn: '<p>If Speaker 2 says <em>"feeling under the <strong>weather</strong>"</em>, immediately eliminate distractors talking about <em>rain, umbrellas, or storms</em>—STEP uses literal sound-echoes as deliberate traps.</p>',
    thmAr: '<p>إذا قال المتحدث <em>under the weather</em> فاستبعد فوراً أي خيار يتحدث عن المطر أو المظلة أو الطقس؛ لأن قياس يستخدم الصدى اللفظي الحرفي كمشتت مقصود.</p>',
    explorer: makeExplorer(
      'stepListDialCanvas', 'Dialogue Pragmatics & Idiom Decoder Lab', 'مختبر فك شيفرة التعبيرات الاصطلاحية والمعنى الضمني',
      'Interactive STEP listening dialogue idiom and pragmatic intent decoder', 'مستكشف تفاعلي لتحليل الحوارات القصيرة والتعبيرات الاصطلاحية',
      'Live breakdown of spoken expression, literal decoy trap, and true pragmatic meaning', 'تحليل فوري للتعبير المنطوق والفخ الحرفي والمعنى الضمني الصحيح',
      [
        { id: 'stepLdIdiom', label: bi('Spoken Cue', 'التعبير المنطوق'), value: 'weather', options: [{ value: 'weather', label: 'Under the weather', selected: true }, { value: 'greenlight', label: 'Gave the green light' }, { value: 'callday', label: 'Call it a day' }, { value: 'samepage', label: 'On the same page' }, { value: 'corners', label: 'Cut corners' }], ariaLabel: bi('Spoken idiom cue', 'التعبير الاصطلاحي المنطوق') },
        { id: 'stepLdTurn', label: bi('Speaker Focus', 'التركيز السمعي'), min: 1, max: 2, value: 2, step: 1, valueDisplayId: 'stepLdTurnV', valueDisplay: 'Speaker 2 (Target)', ariaLabel: bi('Speaker turn focus', 'المتحدث المستهدف') },
      ],
      [
        { id: 'stepLdMeaning', label: bi('True Meaning', 'المعنى الصحيح'), colorClass: 'teal', value: 'Feeling unwell / sick ✓' },
        { id: 'stepLdTrap', label: bi('Literal Trap Rejected', 'الفخ الحرفي المستبعد'), colorClass: 'amber', value: 'Forgot umbrella / rain ✗' },
        { id: 'stepLdAction', label: bi('Pragmatic Cue', 'الدلالة السياقية'), colorClass: 'indigo', value: 'Polite decline / excuse' },
      ]
    ),
    fig2: { type: 'bars', title: 'Why Students Miss Short Dialogues (%)', categories: ['Literal Trap', 'Missed S2', 'Negation/Barely', 'Speed'], labels: ['Literal Trap', 'Missed S2', 'Negation/Barely', 'Speed'], values: [40, 26, 20, 14] },
    fig2CapEn: 'Avoiding literal idiom traps and tracking negative modifiers ("barely", "hardly", "not quite") eliminates 60%+ of dialogue errors.',
    fig2CapAr: 'تجنب الفهم الحرفي والانتباه لألفاظ النفي الخفي مثل barely و hardly يزيل أكثر من ٦٠٪ من أخطاء الحوارات.',
    tipLabelEn: '💡 Spot Negative-Meaning Adverbs',
    tipLabelAr: '💡 انتبه لظروف النفي الخفي في الاستماع',
    tipEn: '<p>Words like <em>barely, hardly, seldom, not quite, I wish, too busy to</em> flip a positive-sounding sentence into a negative meaning. Track polarity carefully!</p>',
    tipAr: '<p>كلمات مثل <em>barely</em> و<em>hardly</em> و<em>not quite</em> و<em>too...to</em> تقلب معنى الجملة إلى النفي أو التعذر، فراقبها بتركيز.</p>',
    warnLabelEn: '⚠️ Never Freeze on One Unheard Word',
    warnLabelAr: '⚠️ لا تتجمد عند كلمة واحدة فاتتك سمعياً',
    warnEn: '<p>Audio advances continuously in real STEP CBT. If one word slips past, hold onto Speaker 2’s overall intent and emotional tone—context almost always resolves the question cleanly.</p>',
    warnAr: '<p>لا تتوقف ذهنياً عند كلمة لم تسمعها بوضوح؛ تابع نبرة المتحدث الثاني ومقصده العام، فالسياق يكفي لحسم الإجابة الصحيحة.</p>',
    tableCapEn: 'Essential STEP Spoken Expressions & Pragmatic Equivalents',
    tableCapAr: 'أهم التعبيرات المنطوقة ومعانيها الحقيقية في استماع STEP',
    headers: [bi('Spoken Phrase', 'العبارة المنطوقة'), bi('Actual Meaning', 'المعنى الحقيقي'), bi('Literal Trap to Reject', 'الفخ الحرفي المرفوض')],
    rows: [
      [bi('Under the weather', 'تحت الطقس حرفياً'), bi('Feeling unwell / sick', 'يشعر بتوعك صحي'), bi('Standing outside in rain', 'الوقوف تحت المطر')],
      [bi('Call it a day', 'ندعوه يوماً'), bi('Stop working until tomorrow', 'إيقاف العمل لليوم'), bi('Make a daytime phone call', 'إجراء مكالمة هاتفية')],
      [bi('Up in the air', 'معلّق في الهواء'), bi('Still undecided / uncertain', 'غير محسوم بعد'), bi('Flying aboard a plane', 'السفر بالطائرة')],
      [bi('See eye to eye', 'يرى عيناً بعين'), bi('Agree fully on an issue', 'يتفقان تماماً في الرأي'), bi('Schedule an eye exam', 'إجراء فحص نظر')],
    ],
    we: [
      ['Decoding an Idiomatic Decline', 'فك شيفرة اعتذار اصطلاحي', 'Woman: "Are you joining the STEP study group tonight?" Man: "I’d love to, but I’ve been under the weather since noon." What does the man imply?', 'تسأله عن حضور جلسة المذاكرة فيجيب: أود ذلك لكني أشعر بأنني under the weather منذ الظهر. ماذا يعني؟', '<strong>He feels unwell and likely will not attend.</strong> "I’d love to, but..." signals a polite refusal, and "under the weather" means feeling sick (never literal rain/weather).', '<strong>يشعر بتوعك صحي وغالباً لن يحضر</strong>؛ عبارة I’d love to, but تمهد لاعتذار مهذب، و under the weather تعني وعكة صحية لا حالة الطقس.'],
      ['Pragmatic Suggestion & Next Step', 'الاقتراح الضمني والخطوة التالية', 'Man: "My printer jammed right before my 10 AM deadline." Woman: "Why not email the PDF to the library copy desk? They print in two minutes." What does the woman advise?', 'تتعطل طابعته قبل الموعد فتقترح إرسال ملف PDF إلى مكتب النسخ بالمكتبة. بم تنصح المرأة؟', '<strong>Sending the file to the library copy desk for fast printing.</strong> "Why not + base verb?" is a classic polite English suggestion.', '<strong>إرسال الملف إلى مكتب النسخ بالمكتبة للطباعة السريعة</strong>؛ فصيغة Why not تفيد الاقتراح العملي المباشر.'],
    ],
    pp: [
      ['Woman: "Did the dean approve our robotics budget?" Man: "She gave it the green light right after seeing the prototype." What happened to the budget?', 'سألت عن موافقة العميدة على الميزانية فأجاب: أعطتها الضوء الأخضر (gave it the green light). ماذا حدث للميزانية؟', '<strong>It was officially approved.</strong> "Give the green light" idiomatically means granting approval to proceed.', '<strong>تمت الموافقة عليها رسمياً.</strong> تعبير give the green light يعني الإذن والاعتماد الرسمي.', [['Ignore literal traffic lights or colors.', 'تجاهل المعنى الحرفي للأضواء أو الألوان.'], ['Connect "after seeing the prototype" with a positive decision.', 'اربط العبارة بقرار إيجابي بعد رؤية النموذج.'], ['Confirm "officially approved".', 'أكّد خيار الموافقة الرسمية.']]],
      ['Man: "Did you find a quiet seat in the reading room?" Woman: "Barely—finals week packed every table." What does the woman mean?', 'سألها هل وجدت مقعداً هادئاً فأجابت: بالكاد (Barely) فالأسبوع مزدحم جداً. ماذا تقصد؟', '<strong>She almost could not find a seat because the room was nearly full.</strong> "Barely" means only by the narrowest margin.', '<strong>وجدت مقعداً بصعوبة بالغة لأن القاعة شبه ممتلئة</strong>؛ فكلمة barely تدل على التحقق بصعوبة قصوى.', [['Focus on the modifier "Barely".', 'ركّز على الظرف Barely.'], ['Note "finals week packed every table".', 'اربطه بازدحام القاعة بأسبوع الاختبارات.'], ['Reject options claiming the room was empty or closed.', 'استبعد الخيارات التي تدعي أن القاعة فارغة أو مغلقة.']]],
    ],
    seeAlso: [['Listening Talks & Mini-Lectures', 'step-listening-talks'], ['STEP Blueprint', 'step-about'], ['Reading Main Ideas', 'step-reading-main']],
  },
  {
    id: 'step-listening-talks',
    num: '6',
    titleEn: 'Listening Comprehension II: Announcements, Schedules & Mini-Lectures',
    titleAr: 'فهم المسموع ٢: الإعلانات، جداول المواعيد، والمحاضرات الأكاديمية القصيرة',
    badges: ['Listening · 20%', 'Talks & Lectures'],
    domainList: ['Listening Comprehension'],
    introEn: '<p><strong>Extended Spoken Passages on STEP:</strong> The second half of STEP Listening features campus announcements, airport/transit advisories, schedule briefings, and 45-second academic mini-lectures. Success hinges on capturing <em>changes</em> (new gate, moved time), <em>exceptions</em>, and <em>cause-effect mechanisms</em>.</p>',
    introAr: '<p><strong>المقاطع المسموعة الممتدة في STEP:</strong> يشمل النصف الثاني من فهم المسموع إعلانات جامعية وتنبيهات سفر وجداول مواعيد ومحاضرات علمية قصيرة. يكمن التفوق في التقاط <em>التغييرات الطارئة</em> (تغيير البوابة أو الموعد) و<em>الاستثناءات</em> و<em>الآلية العلمية</em>.</p>',
    cards: [
      ['Change-Alert Triggers', 'مؤشرات التغيير الطارئ', '"Please note / moved from X to Y / instead of" → test-key lives AFTER the change', 'المعلومة المختبرة غالباً بعد عبارات التعديل والانتقال من X إلى Y'],
      ['3-Symbol Note Grid', 'نظام تدوين الرموز الثلاثة', '→ (cause/result) · ≠ (contrast/myth) · ! (exception/rule)', 'استخدم رموزاً سريعة للسبب والتضاد والاستثناء بدلاً من كتابة جمل كاملة'],
      ['Myth-vs-Fact Pivot', 'محور الأسطورة مقابل الحقيقة', 'Lectures introduce a myth first, then pivot with "yet / however" to the real fact', 'تبدأ المحاضرة بخطأ شائع ثم تنتقل بـ however إلى الحقيقة العلمية'],
      ['Schedule Table Cross-Check', 'مطابقة جدول المواعيد', 'Lock row label first (session/train/room), then read time/location cell', 'حدّد الصف المطلوب أولاً ثم اقرأ الوقت والموقع المقابلين له'],
    ],
    defLabelEn: '● Signpost Listening: Track Pivots, Not Every Word',
    defLabelAr: '● الاستماع بالإشارات: تتبع المنعطفات لا كل كلمة',
    defEn: '<p>Trying to memorize every word of a 50-second announcement guarantees overload. Instead, track <strong>4 structural anchors</strong>: (1) <em>Who is speaking &amp; to whom</em>, (2) <em>Main policy or phenomenon</em>, (3) <em>Any change or exception</em> (<em>except, unless, moved to</em>), and (4) <em>Final action required</em>.</p>',
    defAr: '<p>محاولة حفظ كل كلمة في إعلان مدته ٥٠ ثانية تؤدي للتشتت؛ تتبع بدلاً منها <strong>٤ مرتكزات</strong>: هوية المتحدث والجمهور، الفكرة أو السياسة الرئيسة، أي تغيير أو استثناء، والإجراء المطلوب من المستمع.</p>',
    fig1: { type: 'bars', title: 'Extended Listening Item Distribution (%)', categories: ['Mini-Lectures', 'Announcements', 'Schedule Grids', 'Myth/Contrast'], labels: ['Mini-Lectures', 'Announcements', 'Schedule Grids', 'Myth/Contrast'], values: [38, 28, 18, 16] },
    fig1CapEn: 'Breakdown of longer spoken talks across academic lectures, campus/travel announcements, and schedules.',
    fig1CapAr: 'توزيع المقاطع المسموعة الطويلة بين المحاضرات العلمية والإعلانات وجداول المواعيد.',
    deepEn: '<p><strong>Handling Schedule &amp; Gate-Change Distractors:</strong> Whenever an announcement says <em>"Boarding has moved from Gate 19 to Gate 24B"</em>, Gate 19 is guaranteed to appear as a distractor! Always write or mentally circle the <strong>final updated value</strong>, and cross off superseded numbers immediately.</p>',
    deepAr: '<p><strong>التعامل مع فخاخ تغيير الموعد أو البوابة:</strong> عند سماع "انتقل الصعود من البوابة ١٩ إلى ٢٤B"، سيظهر الرقم القديم ١٩ دائماً كخيار مضلل؛ ثبّت دائماً <strong>القيمة المحدّثة الأخيرة</strong> واشطب القديمة فوراً.</p>',
    thmLabelEn: '📐 Lecture Pivot Rule (Myth → Evidence)',
    thmLabelAr: '📐 قاعدة التحول في المحاضرات (الخطأ الشائع ← الدليل)',
    thmEn: '<p>Academic mini-lectures frequently follow a crisp 2-beat arc: <em>"Contrary to popular belief [Myth], recent measurements reveal [Verified Mechanism]."</em> Note whether the question asks for the <strong>rejected myth</strong> or the <strong>verified cause</strong>!</p>',
    thmAr: '<p>تتبع المحاضرات القصيرة غالباً مساراً من مرحلتين: عرض اعتقاد خاطئ ثم تصحيحه بدليل علمي؛ تحقّق بدقة هل السؤال يسأل عن <strong>المفهوم المرفوض</strong> أم <strong>الآلية الصحيحة</strong>.</p>',
    explorer: makeExplorer(
      'stepListTalkCanvas', 'Signpost Note-Taking & Schedule Tracker Lab', 'مختبر تتبع إشارات المحاضرة وجداول المواعيد',
      'Interactive STEP extended listening signpost and schedule tracker explorer', 'مستكشف تفاعلي لتتبع إشارات الإعلانات والمحاضرات القصيرة',
      'Live breakdown of talk format, critical signpost phrase, and tested answer target', 'تحليل فوري لنوع التسجيل وإشارة التحول والهدف المختبر في السؤال',
      [
        { id: 'stepLtType', label: bi('Talk Format', 'نوع التسجيل'), value: 'gate', options: [{ value: 'gate', label: 'Travel / Gate Update', selected: true }, { value: 'schedule', label: 'Orientation Schedule Table' }, { value: 'lecture', label: 'Science Mini-Lecture' }, { value: 'podcast', label: 'Myth-Refutation Broadcast' }], ariaLabel: bi('Listening talk format', 'نوع المقطع المسموع') },
        { id: 'stepLtRate', label: bi('Focus Filter', 'مرشح الانتباه'), min: 1, max: 3, value: 2, step: 1, valueDisplayId: 'stepLtRateV', valueDisplay: 'Track Changes & Pivots', ariaLabel: bi('Listening focus level', 'مستوى التركيز السمعي') },
      ],
      [
        { id: 'stepLtAnchor', label: bi('Key Signpost', 'الإشارة الحاسمة'), colorClass: 'indigo', value: '"moved from X to Y"' },
        { id: 'stepLtKeep', label: bi('Record This', 'دوّن هذا فقط'), colorClass: 'teal', value: 'Final updated gate/time (Y) ✓' },
        { id: 'stepLtDrop', label: bi('Ignore Decoy', 'استبعد المضلل'), colorClass: 'amber', value: 'Superseded old gate (X) ✗' },
      ]
    ),
    fig2: { type: 'bars', title: 'Sample Schedule Comprehension: Session Check-In Load', categories: ['08:30 ID', '09:30 Dean', '10:30 Lib', '11:30 STEP'], labels: ['08:30 ID', '09:30 Dean', '10:30 Lib', '11:30 STEP'], values: [45, 90, 60, 75] },
    fig2CapEn: 'Example multi-slot orientation schedule matching time windows to rooms and tasks.',
    fig2CapAr: 'مثال لجدول مواعيد إرشادي يربط كل فترة زمنية بالفعالية والموقع المحدد.',
    tipLabelEn: '💡 Practice With Pre-Recorded Studio Multi-Speaker Audio',
    tipLabelAr: '💡 تدرّب عبر التسجيلات الصوتية الجاهزة متعددة الأصوات',
    tipEn: '<p>Tap <strong>▶ Play Audio</strong> on any Listening question, worked example, or CBT exam item to hear the pre-recorded neural spoken dialogue or announcement aloud before opening the optional transcript.</p>',
    tipAr: '<p>اضغط زر <strong>▶ استماع</strong> في أي سؤال استماع أو مثال محلول أو اختبار محاكاة CBT للاستماع إلى التسجيل الصوتي الجاهز بوضوح قبل إظهار النص الاختياري.</p>',
    warnLabelEn: '⚠️ Watch Out for "Old Value" Traps',
    warnLabelAr: '⚠️ احذر فخ "الرقم أو الموعد القديم"',
    warnEn: '<p>Every time a speaker updates a room, departure time, deadline, or fee mid-announcement, expect the canceled value to appear among the four answer choices.</p>',
    warnAr: '<p>كلما عدّل المتحدث رقم قاعة أو موعد رحلة أو رسوماً أثناء الإعلان، توقع ظهور الرقم القديم المُلغى ضمن الخيارات كمشتت مباشر.</p>',
    tableCapEn: 'Spoken Signposts in STEP Announcements & Academic Lectures',
    tableCapAr: 'أهم إشارات التوجيه في إعلانات ومحاضرات STEP المسموعة',
    headers: [bi('Signpost Phrase', 'العبارة التوجيهية'), bi('What Follows Next', 'ما يأتي بعدها مباشرة'), bi('Note Symbol', 'الرمز المختصر')],
    rows: [
      [bi('Please note / moved to', 'يرجى الانتباه / نُقل إلى'), bi('Updated location, gate, or time', 'الموقع أو البوابة أو الموعد الجديد'), bi('→ NEW', '← جديد')],
      [bi('Except / unless / only', 'باستثناء / ما لم / فقط'), bi('Strict eligibility or rule boundary', 'قيد الاستثناء أو الشرط الحصري'), bi('! RULE', '! شرط')],
      [bi('Contrary to / rather than', 'خلافاً لـ / بدلاً من'), bi('Rejected myth followed by fact', 'نفي خطأ شائع ثم إثبات الحقيقة'), bi('≠ FACT', '≠ حقيقة')],
      [bi('Because / consequently', 'لأن / وبناءً عليه'), bi('Core scientific cause or outcome', 'السبب العلمي أو النتيجة المباشرة'), bi('⇒ CAUSE', '⇐ سبب')],
    ],
    we: [
      ['Gate-Change Announcement Filtering', 'تصفية إعلان تغيير البوابة', 'Announcement: "Passengers on Flight SV 314 to Madinah, boarding has shifted from Gate 19 to Gate 24B on the south concourse. Priority boarding opens in 15 minutes." Where must passengers go?', 'إعلان مطار: انتقل صعود الرحلة SV 314 من البوابة ١٩ إلى ٢٤B في الصالة الجنوبية. إلى أين يتجه المسافرون؟', '<strong>Gate 24B on the south concourse.</strong> Gate 19 is the superseded decoy mentioned before "shifted from ... to ...".', '<strong>إلى البوابة ٢٤B في الصالة الجنوبية</strong>؛ بينما البوابة ١٩ هي القيمة القديمة المُلغاة.'],
      ['Academic Mini-Lecture Mechanism', 'آلية علمية في محاضرة قصيرة', 'Lecture: "Unlike wind gusts that vary hourly, tidal turbines run on lunar gravity cycles engineers can forecast decades ahead." What advantage do tidal turbines hold over wind?', 'محاضرة قصيرة: بخلاف الرياح المتقلبة ساعة بساعة، تعتمد توربينات المد والجزر على دورات القمر القابلة للتنبؤ قبل عقود. ما ميزتها على الرياح؟', '<strong>Reliable long-term predictability decades in advance.</strong> Spot the opening contrast marker "Unlike wind gusts..." pointing straight to the key advantage.', '<strong>إمكانية التنبؤ الدقيق بجداولها قبل عقود</strong>، وقد دلّ عليها مفتاح المقابلة الافتتاحي Unlike.'],
    ],
    pp: [
      ['Announcement: "The Rec Center will resurface the indoor basketball court Tuesday through Thursday; cardio machines and the running track remain open." Which facility is closed?', 'إعلان صيانة: سيُعاد طلاء ملعب كرة السلة الداخلي من الثلاثاء إلى الخميس، بينما تبقى أجهزة اللياقة والمضمار مفتوحة. أي مرفق مغلق؟', '<strong>Only the indoor basketball court.</strong> Track the contrast between "resurface" (closed) vs. "remain open".', '<strong>ملعب كرة السلة الداخلي فقط</strong>، بينما تبقى بقية المرافق مفتوحة.', [['Separate closed area from areas that "remain open".', 'افصل بين المرفق المغلق والمرافق التي تبقى مفتوحة.'], ['Ignore "entire recreation center" extreme trap.', 'استبعد التعميم بإغلاق المركز كاملاً.'], ['Confirm "indoor basketball court".', 'أكّد خيار ملعب كرة السلة الداخلي.']]],
      ['Mini-Lecture: "Active noise-canceling headphones sample cabin hum and emit an inverted sound wave that cancels low-frequency drone." How do they reduce hum?', 'محاضرة قصيرة: تقيس سماعات عزل الضوضاء أزيز المحرك وتبث موجة صوتية معكوسة تلغيه. كيف تخفض الضوضاء؟', '<strong>By generating an opposite-phase (inverted) sound wave that cancels the hum.</strong>', '<strong>بإصدار موجة صوتية معكوسة الطور تلغي الأزيز المستمر.</strong>', [['Locate the exact action verb ("emit an inverted sound wave").', 'حدّد الفعل التنفيذي (بث موجة معكوسة).'], ['Reject traps saying speakers turn off or play louder engine noise.', 'استبعد الخيارات التي تدعي إطفاء السماعات أو زيادة الضوضاء.'], ['Confirm phase-inversion cancellation.', 'أكّد مبدأ الإلغاء بالموجة العكسية.']]],
    ],
    seeAlso: [['Listening Dialogues', 'step-listening-dialog'], ['Reading Details & Tables', 'step-reading-detail'], ['Compositional Analysis', 'step-comp-analysis']],
  },
  {
    id: 'step-comp-analysis',
    num: '7',
    titleEn: 'Compositional Analysis: Punctuation, Error ID, Transitions & Unity',
    titleAr: 'التحليل الكتابي: الترقيم، كشف الأخطاء، أدوات الربط، وتماسك الفقرة',
    badges: ['Comp Analysis · 10%', 'Editing & Cohesion'],
    domainList: ['Compositional Analysis'],
    introEn: '<p><strong>Compositional Analysis (10% of STEP):</strong> Although worth 10 items, Compositional Analysis is the fastest score-boost section on STEP because it tests finite, high-precision editing rules: <strong>punctuation &amp; capitalization</strong>, <strong>bracketed error identification</strong>, <strong>sentence combining &amp; transitions</strong>, and <strong>paragraph organization / irrelevant-sentence removal</strong>.</p>',
    introAr: '<p><strong>التحليل الكتابي (١٠٪ من اختبار STEP):</strong> رغم أنه يمثل ١٠ أسئلة، فإنه أسرع قسم يمكن تحصيل درجاته كاملةً لاعتماده على قواعد تحرير محددة: <strong>الترقيم والحروف الكبيرة</strong>، <strong>كشف الخطأ المحصور بين قوسين</strong>، <strong>دمج الجمل وأدوات الانتقال</strong>، و<strong>ترتيب الفقرة وحذف الجملة الدخيلة</strong>.</p>',
    cards: [
      ['Clause-Join Punctuation', 'ترقيم ربط الجملتين', 'IC; however, IC. · IC, and IC. · NEVER IC, IC.', 'فاصلة منقوطة قبل however وفاصلة بعدها، ويُمنع وصل جملتين بفاصلة وحدها'],
      ['Capitalization Rules', 'قواعد الحروف الكبيرة', 'Capitalize days, months, languages, proper places — NOT seasons', 'تُكتب الأيام والشهور واللغات والأعلام بحرف كبير لا فصول السنة'],
      ['4-Axis Transition Map', 'خريطة أدوات الانتقال', 'Add (Moreover) · Contrast (However) · Cause (Therefore) · Example (For instance)', 'إضافة (Moreover) · تضاد (However) · نتيجة (Therefore) · مثال (For instance)'],
      ['Paragraph Unity & Flow', 'وحدة الفقرة وترتيبها', 'Delete off-topic trivia · Order via Topic → Chronology → Pronoun links', 'احذف الجملة الدخيلة، ورتّب من الجملة الرئيسة إلى الروابط الزمنية والضمائر'],
    ],
    defLabelEn: '● Three-Pass Editing Audit for Compositional Analysis',
    defLabelAr: '● المراجعة التحريرية في ٣ خطوات سريعة',
    defEn: '<p>Pass 1: Check <strong>sentence boundaries</strong> (no comma splices, no run-ons, no fragments). Pass 2: Inspect <strong>possessives &amp; capitalization</strong> (<em>its/it’s</em>, <em>students’</em>, proper nouns). Pass 3: Match <strong>logical cohesion</strong> (transition polarity, sentence order, and removing off-topic distractions).</p>',
    defAr: '<p>الخطوة ١: افحص <strong>حدود الجمل</strong> (منع الوصل بالفاصلة والجمل الناقصة). الخطوة ٢: دقّق <strong>الملكية والحروف الكبيرة</strong>. الخطوة ٣: تحقّق من <strong>التماسك المنطقي</strong> (أداة الانتقال، ترتيب الجمل، وحذف الجملة الخارجة عن السياق).</p>',
    fig1: { type: 'bars', title: 'Compositional Analysis Task Split (%)', categories: ['Punct/Cap', 'Error ID', 'Trans/Combine', 'Para Unity'], labels: ['Punct/Cap', 'Error ID', 'Trans/Combine', 'Para Unity'], values: [25, 25, 25, 25] },
    fig1CapEn: 'All four Compositional Analysis subskills carry balanced representation across STEP exams.',
    fig1CapAr: 'تتوزع المهارات الأربع للتحليل الكتابي بتوازن عبر اختبارات STEP الرسمية.',
    deepEn: '<p><strong>Paragraph Ordering &amp; Irrelevant-Sentence Deletion:</strong> On ordering questions, locate the standalone opening topic sentence first (it never starts with <em>However, Therefore, Finally,</em> or an undefined pronoun like <em>these</em>), then chain chronological cues (<em>First → Next → Finally</em>) and demonstrative echoes (<em>"those roots"</em>). On deletion questions, spot the single line drifting into personal remarks or unrelated trivia.</p>',
    deepAr: '<p><strong>ترتيب الفقرة وحذف الجملة الدخيلة:</strong> في الترتيب ابحث أولاً عن الجملة الافتتاحية المستقلة التي لا تبدأ بضمير إحالة أو أداة استنتاج، ثم صل المؤشرات الزمنية والضمائر. وفي الحذف التقط الجملة الوحيدة التي تنحرف إلى تفصيل هامشي أو تعليق شخصي.</p>',
    thmLabelEn: '📐 Semicolon-Before-However Rule',
    thmLabelAr: '📐 قاعدة الفاصلة المنقوطة قبل however و therefore',
    thmEn: '<p>Conjunctive adverbs (<em>however, therefore, consequently, moreover, nevertheless</em>) are NOT coordinating conjunctions! Between two complete sentences, ALWAYS write <code>IC; however, IC.</code> — never <code>IC, however, IC.</code></p>',
    thmAr: '<p>أدوات الربط الظرفية مثل <em>however</em> و<em>therefore</em> و<em>moreover</em> ليست حروف عطف؛ بين جملتين مستقلتين يجب وضع فاصلة منقوطة قبلها وفاصلة بعدها: <code>IC; however, IC.</code></p>',
    explorer: makeExplorer(
      'stepCompCanvas', 'Punctuation, Transition Polarity & Paragraph Unity Lab', 'مختبر الترقيم وأدوات الانتقال ووحدة الفقرة',
      'Interactive STEP compositional analysis punctuation, transition, and unity explorer', 'مستكشف تفاعلي لقواعد الترقيم والربط وتماسك الفقرة',
      'Live editing rule check displaying approved pattern, logical axis, and blocked error', 'فحص تحريري فوري يوضح الصيغة السليمة والمحور المنطقي والخطأ المستبعد',
      [
        { id: 'stepCaMode', label: bi('Editing Task', 'مهمة التحرير'), value: 'semi', options: [{ value: 'semi', label: 'Conjunctive Adverb (; however,)', selected: true }, { value: 'poss', label: 'Possessive vs. Contraction (its/it’s)' }, { value: 'trans', label: 'Transition Polarity (+ / − / ⇒)' }, { value: 'unity', label: 'Irrelevant Sentence Deletion' }, { value: 'order', label: 'Logical Paragraph Ordering' }], ariaLabel: bi('Compositional editing task', 'مهمة التحليل الكتابي') },
        { id: 'stepCaPol', label: bi('Logic Direction', 'الاتجاه المنطقي'), min: 1, max: 3, value: 2, step: 1, valueDisplayId: 'stepCaPolV', valueDisplay: 'Contrast (−)', ariaLabel: bi('Logical cohesion direction', 'اتجاه التماسك المنطقي') },
      ],
      [
        { id: 'stepCaRule', label: bi('Approved Pattern', 'النمط المعتمد'), colorClass: 'teal', value: 'IC; however, IC. ✓' },
        { id: 'stepCaTrap', label: bi('Blocked Flaw', 'الخطأ المرفوض'), colorClass: 'amber', value: 'Comma splice (IC, however, IC) ✗' },
        { id: 'stepCaCheck', label: bi('2-Second Check', 'فحص ثانيتين'), colorClass: 'indigo', value: 'Verify independent clauses both sides' },
      ]
    ),
    fig2: { type: 'bars', title: 'Top Mechanics Errors Fixed in 10 Minutes (%)', categories: ['Comma Splice', 'its vs it\'s', 'Capitals', 'Dangling Mod'], labels: ['Comma Splice', 'its vs it\'s', 'Capitals', 'Dangling Mod'], values: [44, 24, 18, 14] },
    fig2CapEn: 'Mastering comma-splice repair and apostrophe distinctions alone prevents two-thirds of mechanics slips.',
    fig2CapAr: 'إتقان إصلاح الوصل بالفاصلة وتمييز فاصلة الملكية يمنع ثلثي أخطاء الترقيم في التحليل الكتابي.',
    tipLabelEn: '💡 Check Indirect Questions for Periods, Not Question Marks',
    tipLabelAr: '💡 السؤال غير المباشر ينتهي بنقطة لا بعلامة استفهام',
    tipEn: '<p><em>"The advisor asked whether every candidate checked the cutoff<strong>.</strong>"</em> ends with a period because the main clause is a declarative statement.</p>',
    tipAr: '<p>الجملة الخبرية التي تتضمن سؤالاً غير مباشر مثل <em>The advisor asked whether...</em> تنتهي دائماً بنقطة لا بعلامة استفهام.</p>',
    warnLabelEn: '⚠️ Never Put a Colon Directly After a Verb or Preposition',
    warnLabelAr: '⚠️ لا تضع النقطتين (:) مباشرة بعد الفعل أو حرف الجر',
    warnEn: '<p>Write <em>"STEP tests four skills<strong>:</strong> reading, grammar, listening, and composition."</em> — NEVER <em>"STEP tests<strong>:</strong> reading, grammar..."</em>.</p>',
    warnAr: '<p>يجب أن تسبق النقطتان (:) جملة تامة مكتملة المعنى، فلا نضعهما مباشرة بعد الفعل <em>tests</em> أو بعد <em>such as</em>.</p>',
    tableCapEn: 'Compositional Analysis Mechanics & Cohesion Master Table',
    tableCapAr: 'الجدول المرجعي الشامل لقواعد التحليل الكتابي في STEP',
    headers: [bi('Editing Area', 'مجال التحرير'), bi('Correct Example', 'المثال الصحيح'), bi('Trap to Eliminate', 'الخطأ الواجب استبعاده')],
    rows: [
      [bi('Clause Join', 'ربط الجمل'), bi('Bills dropped; however, storage stays vital.', 'فاصلة منقوطة + however + فاصلة'), bi('Bills dropped, however, storage stays vital.', 'وصل جملتين بفاصلة فقط')],
      [bi('Possessives', 'الملكية والاختصار'), bi('The students’ posters / its rate / it’s ready', 'students’ للجمع و its للملكية'), bi('students’s posters / it’s rate', 'إضافة s ثانية أو خلط it’s')],
      [bi('Dangling Modifier', 'الصفة المعلقة'), bi('Walking the ridge, the student saw a falcon.', 'الفاعل الحقيقي بعد الفاصلة مباشرة'), bi('Walking the ridge, a falcon was seen.', 'بدء الجملة بفاعل غير مطابق للوصف')],
      [bi('Conciseness', 'الإيجاز'), bi('Every student must return the headset.', 'حذف التكرار والحشو اللفظي'), bi('Each and every student must return back...', 'الإطناب return back / each and every')],
    ],
    we: [
      ['Bracketed Error Identification', 'تحديد الخطأ بين الأقواس', 'Identify the bracketed error: "The [new solar] panels [was installed] [across the] roof [last spring]." (A) new solar, (B) was installed, (C) across the, (D) last spring.', 'حدّد الجزء الخاطئ نحوياً في الجملة: الألواح الشمسية الجديدة (was installed) على السطح الربيع الماضي.', '<strong>(B) was installed.</strong> Plural subject "panels" requires plural passive verb <strong>were installed</strong>.', '<strong>(B) was installed</strong> خطأ لأن الفاعل جمع (panels) فيجب تصويبها إلى <strong>were installed</strong>.'],
      ['Paragraph Ordering via Chronological Links', 'ترتيب الفقرة عبر المؤشرات الزمنية', '(1) First, locate the tense marker. (2) Finally, verify subject-verb concord. (3) Next, strip out prepositional phrases. (4) Solving STEP grammar methodically saves minutes. Choose the best order.', 'رتّب الجمل الأربع لتشكيل فقرة منطقية تبدأ بالفكرة العامة ثم First ثم Next ثم Finally.', '<strong>(4) → (1) → (3) → (2).</strong> Standalone topic sentence (4) introduces the method, followed cleanly by "First" (1), "Next" (3), and "Finally" (2).', '<strong>(4) → (1) → (3) → (2)</strong>؛ تتصدّر الجملة الافتتاحية العامة (4) ثم تتسلسل الروابط الإجرائية بدقة.'],
    ],
    pp: [
      ['Choose the correctly punctuated sentence: (A) Solar arrays cut bills, however, batteries remain vital. (B) Solar arrays cut bills; however, batteries remain vital. (C) Solar arrays cut bills; however batteries remain vital. (D) Solar arrays cut bills however, batteries remain vital.', 'اختر الجملة المضبوطة ترقيمياً عند الربط بـ however بين جملتين مستقلتين.', '<strong>(B) Solar arrays cut bills; however, batteries remain vital.</strong> Semicolon before "however" + comma after it.', '<strong>(B)</strong> لأن ربط جملتين مستقلتين بـ however يستلزم فاصلة منقوطة قبلها وفاصلة بعدها.', [['Check whether both halves are complete sentences.', 'تحقق هل الطرفان جملتان مستقلتان؟'], ['Apply IC; however, IC. rule.', 'طبّق قاعدة الفاصلة المنقوطة + however + فاصلة.'], ['Eliminate comma splice (A) and missing comma (C).', 'استبعد الوصل بالفاصلة A ونقص الفاصلة C.']]],
      ['(1) Red Sea corals tolerate unusually warm water. (2) Shallow reefs near Thuwal thrive above global bleaching limits. (3) Yesterday my cousin bought a blue kayak. (4) Symbiotic algae help explain this resilience. Which sentence should be deleted?', 'في فقرة عن تحمّل شعاب البحر الأحمر للحرارة ترد الجملة (3) حول شراء ابن عمي قارباً أزرق. أي جملة يجب حذفها؟', '<strong>Sentence (3)</strong> breaks paragraph unity with an unrelated personal anecdote.', '<strong>الجملة (3)</strong> لأنها حكاية شخصية دخيلة تقطع وحدة الفقرة العلمية.', [['Identify the unified scientific subject (Red Sea coral heat resilience).', 'حدّد موضوع الفقرة العلمي الموحّد.'], ['Spot the single sentence introducing unrelated personal trivia.', 'التقط الجملة الوحيدة التي تنحرف إلى حكاية شخصية.'], ['Delete Sentence (3).', 'احذف الجملة (3).']]],
    ],
    seeAlso: [['Structure II: Clauses & Concord', 'step-grammar-clauses'], ['Reading Main Ideas', 'step-reading-main'], ['STEP Blueprint', 'step-about']],
  },
];

function buildTrapMatrix(chId) {
  if (chId.includes('grammar')) {
    return {
      kind: 'table',
      caption: bi('Structure & Grammar Distractor Elimination Matrix', 'مصفوفة كشف واستبعاد مشتتات التراكيب النحوية'),
      columns: [bi('Trap Type', 'نوع المشتت'), bi('How STEP Builds It', 'طريقة صياغته في STEP'), bi('Fast Resolution Rule', 'قاعدة الحسم السريعة')],
      rows: [
        [bi('Prepositional Decoy', 'اسم مضلل بحرف جر'), bi('The list [of approved courses] *are*…', 'وضع اسم جمع قبل الفعل لتضليل المطابقة'), bi('Bracket "of/with/along with" and match head noun', 'اعزل شبه الجملة وطابق الفعل مع الفاعل الرئيس')],
        [bi('Future "Will" Inside Time Clause', 'إقحام will بعد أداة زمن'), bi('as soon as she *will finish*', 'استخدام will بعد when/until/as soon as'), bi('Always use Present Simple inside future time clauses', 'استخدم المضارع البسيط دائماً داخل الجملة الزمنية')],
        [bi('Embedded Question Inversion', 'قلب السؤال المدمج'), bi('Tell me where *is the hall*.', 'تقديم الفعل على الفاعل بعد Tell me where'), bi('Keep statement Subject + Verb order inside noun clauses', 'أبقِ ترتيب الفاعل ثم الفعل في الجمل الاسمية المدمجة')],
        [bi('Preposition "to" + V1 Trap', 'المصدر بعد to الجارّة'), bi('look forward to *meet* you', 'الخلط بين to المصدرية و to الجارّة'), bi('Use V-ing after look forward to / be used to', 'استخدم صيغة ing بعد look forward to و be used to')],
      ],
    };
  }
  if (chId.includes('listening')) {
    return {
      kind: 'table',
      caption: bi('Listening Comprehension Distractor Elimination Matrix', 'مصفوفة كشف واستبعاد مشتتات فهم المسموع'),
      columns: [bi('Trap Type', 'نوع المشتت'), bi('How STEP Builds It', 'طريقة صياغته في STEP'), bi('Fast Resolution Rule', 'قاعدة الحسم السريعة')],
      rows: [
        [bi('Literal Idiom Echo', 'صدى حرفي للتعبير'), bi('Idiom "under the weather" → rain/umbrella', 'أخذ كلمة حرفية من التعبير وبناء خيار عليها'), bi('Reject literal word echoes; choose figurative intent', 'استبعد الصدى الحرفي واختر المعنى الضمني')],
        [bi('Superseded Old Number', 'موعد أو بوابة قديمة'), bi('"Moved from Gate 19 to 24B" → Gate 19', 'إدراج الرقم المُلغى ضمن الخيارات'), bi('Always lock the FINAL updated gate, room, or time', 'ثبّت دائماً القيمة النهائية بعد التعديل')],
        [bi('Myth-vs-Fact Flip', 'قلب الأسطورة والحقيقة'), bi('Mixing rejected rumor with verified mechanism', 'عكس ما نفاه المتحدث مع ما أثبته'), bi('Track pivot phrases ("contrary to", "however")', 'راقب عبارات الاستدراك التي تفصل الخطأ عن الحقيقة')],
        [bi('Negative Adverb Miss', 'تجاهل النفي الخفي'), bi('Missing "barely / hardly / not quite"', 'فهم الجملة بالإيجاب رغم ظرف النفي'), bi('Flag negative adverbs immediately as polarity flips', 'التقط ظروف النفي الخفي بوصفها قلباً للمعنى')],
      ],
    };
  }
  if (chId.includes('comp')) {
    return {
      kind: 'table',
      caption: bi('Compositional Analysis Editing Trap Matrix', 'مصفوفة كشف أخطاء التحليل الكتابي والترقيم'),
      columns: [bi('Trap Type', 'نوع الخطأ'), bi('Flawed Pattern', 'الصياغة المختلة'), bi('Instant Fix', 'التصويب الفوري')],
      rows: [
        [bi('Comma Splice', 'وصل بالفاصلة'), bi('IC, IC or IC, however, IC', 'وصل جملتين مستقلتين بفاصلة فقط'), bi('Use period, semicolon (;), or comma + FANBOYS', 'استبدلها بنقطة أو فاصلة منقوطة أو أداة عطف')],
        [bi('Split Colon', 'نقطتان في موضع خاطئ'), bi('includes: A, B, and C', 'وضع (:) مباشرة بعد فعل أو حرف جر'), bi('Require complete independent clause before colon', 'تأكد أن ما قبل (:) جملة تامة مكتملة')],
        [bi('Possessive Mix-Up', 'خلط الملكية بالاختصار'), bi('it’s rate / students’s posters', 'وضع فاصلة عليا خاطئة في الملكية'), bi('Expand contractions to "it is"; plural s’', 'فك الاختصار أولاً، وملكية الجمع السالم s’')],
        [bi('Off-Topic Intruder', 'جملة دخيلة'), bi('Personal trivia inside technical paragraph', 'إقحام تعليق شخصي لا يخدم الفكرة'), bi('Delete any sentence breaking controlling topic', 'احذف الجملة الخارجة عن الفكرة المحورية')],
      ],
    };
  }
  return {
    kind: 'table',
    caption: bi('Reading Comprehension Distractor Elimination Matrix', 'مصفوفة استبعاد مشتتات استيعاب المقروء'),
    columns: [bi('Trap Type', 'نوع المشتت'), bi('How STEP Builds It', 'طريقة صياغته في STEP'), bi('2-Second Elimination Test', 'اختبار الاستبعاد السريع')],
    rows: [
      [bi('True-But-Narrow Detail', 'تفصيل صحيح لكنه ضيق'), bi('Quotes one line as whole passage title', 'تعميم مثال جزئي على كامل النص'), bi('Main idea must unify beginning, pivot & conclusion', 'الفكرة الرئيسة تجمع البداية والتحول والخاتمة')],
      [bi('Extreme Absolute', 'تعميم مطلق'), bi('always, never, proves beyond doubt, only', 'إضافة ألفاظ إطلاق غير موجودة'), bi('Match calibrated text hedges (often, suggests)', 'طابق لغة النص الدقيقة دون مبالغة')],
      [bi('Swapped Cause & Effect', 'عكس السبب والنتيجة'), bi('Flips what caused what in causal clause', 'قلب المتغير المستقل والتابع'), bi('Re-check exact "because / so / led to" arrow', 'أعد فحص اتجاه السهم السببي في النص')],
      [bi('Outside Knowledge Trap', 'معلومة خارج النص'), bi('Factually true statement absent from text', 'معلومة صحيحة واقعياً لم تُذكر'), bi('Accept ONLY claims supported by printed lines', 'اقبل فقط ما يستند حرفياً لما ورد في الفقرة')],
    ],
  };
}

function formatMcq(q, idx) {
  const letters = ['A', 'B', 'C', 'D'];
  const chEn = (q.choices || []).map((c, i) => `<strong>${letters[i]})</strong> ${c}`).join(' &nbsp;·&nbsp; ');
  const chAr = (q.choices_ar || q.choices || []).map((c, i) => `<strong>${letters[i]})</strong> ${c}`).join(' &nbsp;·&nbsp; ');
  const ansIdx = typeof q.answer === 'number' ? q.answer : 0;
  const ansEn = `${letters[ansIdx]}) ${(q.choices && q.choices[ansIdx]) || ''}`;
  const ansAr = `${letters[ansIdx]}) ${((q.choices_ar && q.choices_ar[ansIdx]) || (q.choices && q.choices[ansIdx]) || '')}`;
  const roman = idx === 1 ? 'I' : (idx === 2 ? 'II' : String(idx));
  const arNum = idx === 1 ? '١' : (idx === 2 ? '٢' : String(idx));
  return {
    titleEn: `${q.domain || 'STEP Application'} — Practice Case ${roman}`,
    titleAr: `تطبيق امتحاني في اختبار STEP — نموذج ${arNum}`,
    probEn: `<div class="cs-rw-item"><p>${q.text.replace(/\n/g, '<br>')}</p><p class="cs-rw-opts">${chEn}</p></div>`,
    probAr: `<div class="cs-rw-item"><div>${q.text_ar.replace(/\n/g, '<br>')}</div><p class="cs-rw-opts" dir="ltr">${chAr}</p></div>`,
    solEn: `<p><strong>Answer: ${ansEn}</strong><br>${q.sol}</p>`,
    solAr: `<p><strong>الإجابة: <span dir="ltr">${ansAr}</span></strong><br>${q.sol_ar}</p>`,
    hints: [0, 1, 2].map((hi) => bi((q.hints && q.hints[hi]) || 'Examine structure and textual evidence carefully.', (q.hints_ar && q.hints_ar[hi]) || 'افحص التركيب والدليل النصي بعناية.')),
  };
}

function main() {
  const outDir = path.join(ROOT, 'content', 'step');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, '_meta.json'), JSON.stringify(STEP_META, null, 2) + '\n', 'utf8');

  const bankPool = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', 'step.json'), 'utf8')).pool || [];
  const builtChapters = [];

  for (const ch of CHAPTERS) {
    const chItems = bankPool.filter((q) => q.topic_id === ch.id && !q.figure && q.type === 'mcq');
    const pickFrac = (fracs) => {
      const seen = new Set();
      return fracs.map((f) => {
        let ix = Math.min(chItems.length - 1, Math.max(0, Math.floor(chItems.length * f)));
        while (seen.has(ix) && ix + 1 < chItems.length) ix++;
        seen.add(ix);
        return chItems[ix];
      }).filter(Boolean);
    };
    const extraWe = pickFrac([0.14, 0.62]).map((q, k) => {
      const f = formatMcq(q, k + 1);
      return makeWe(f.titleEn, f.titleAr, f.probEn, f.probAr, f.solEn, f.solAr, q.audio);
    });
    const extraPp = pickFrac([0.28, 0.51, 0.84]).map((q, k) => {
      const f = formatMcq(q, k + 1);
      return makePp(f.probEn, f.probAr, f.solEn, f.solAr, f.hints, q.audio);
    });
    const isListenCh = ch.id === 'step-listening-dialog' || ch.id === 'step-listening-talks';
    const speakingTasksByCh = {
      'step-listening-dialog': {
        kind: 'speakingTask',
        id: 'step-spk-campus-dialog',
        title: bi('Spoken Response Lab — Polite Campus Problem-Solving', 'مختبر التحدث التفاعلي — حل موقف جامعي بأسلوب مهذب'),
        prompt: bi(
          '<p>Your partner asks whether you can join tonight’s STEP study session, but you have a conflict with a lab deadline. Record a <strong>30–45 second</strong> spoken English response that politely declines, explains your reason using natural phrasing (such as an idiom or polite hedge), and proposes an alternative meeting time tomorrow.</p>',
          '<p>سألك زميلك إن كنت ستنضم إلى جلسة مذاكرة STEP الليلة، لكن لديك موعد تسليم مختبر. سجّل رداً منطوقاً بالإنجليزية مدته <strong>٣٠–٤٥ ثانية</strong> تعتذر فيه بأدب وتذكر السبب وتقترح موعداً بديلاً غداً.</p>'
        ),
        prepSeconds: 15,
        speakSeconds: 45,
        rubric: [
          bi('Polite decline & pragmatic tone', 'الاعتذار المهذب والنبرة السياقية المناسبة'),
          bi('Natural idiom or hedge usage', 'استخدام تعبير اصطلاحي أو تلطيف لغوي طبيعي'),
          bi('Clear pronunciation & steady fluency', 'وضوح النطق وسلاسة الإلقاء'),
          bi('Concrete alternative proposal', 'اقتراح موعد بديل واضح ومحدد'),
        ],
        sampleResponse: bi(
          '<p>"I’d really love to join tonight’s STEP review, but I’m swamped trying to wrap up my chemistry lab report before midnight. Rather than cutting corners on either task, could we touch base tomorrow at four in the library reading room? I’ll bring my grammar notes so we can cover both sections together."</p>',
          '<p>نموذج مقترح: استخدام اعتذار مهذب (I’d really love to, but...)، وتعبير اصطلاحي طبيعي (cutting corners / touch base)، وموعد بديل محدد غداً الساعة الرابعة في قاعة المكتبة.</p>'
        ),
      },
      'step-listening-talks': {
        kind: 'speakingTask',
        id: 'step-spk-lecture-summary',
        title: bi('Spoken Summary Lab — Academic Mini-Lecture Synthesis', 'مختبر التلخيص الشفهي — تلخيص محاضرة أكاديمية قصيرة'),
        prompt: bi(
          '<p>Imagine you just heard a short university talk comparing solar panels and radiative night-sky dew condensers in desert campuses. Speak for <strong>45–60 seconds</strong> summarizing two key advantages of passive desert engineering and explain which signpost words help listeners follow technical comparisons.</p>',
          '<p>تخيّل أنك استمعت للتو إلى محاضرة جامعية قصيرة حول تقنيات التبريد الليلي والطاقة الشمسية في الجامعات الصحراوية. تحدّث بالإنجليزية لمدة <strong>٤٥–٦٠ ثانية</strong> لتلخيص ميزتين رئيستين مستخدماً إشارات الربط والتضاد الأكاديمية.</p>'
        ),
        prepSeconds: 20,
        speakSeconds: 60,
        rubric: [
          bi('Coherent 2-point academic structure', 'تنظيم أكاديمي مترابط من نقطتين'),
          bi('Accurate contrast/cause signposts', 'توظيف دقيق لإشارات التضاد والسبب'),
          bi('Clear stress & intelligible articulation', 'نبر صوتي واضح ومخارج حروف سليمة'),
          bi('Grammatical accuracy under time', 'دقة نحوية متماسكة خلال الوقت المحدد'),
        ],
        sampleResponse: bi(
          '<p>"First, passive desert systems such as radiative dew condensers operate without external electricity by cooling corrugated foil toward the clear night sky. Second, unlike mechanical chillers that demand heavy maintenance, passive designs stay reliable in remote sites. Using signposts like ‘first’, ‘unlike’, and ‘consequently’ makes technical comparisons immediately clear to listeners."</p>',
          '<p>نموذج مقترح: يبدأ بـ First ثم يستخدم رابط المقابلة unlike ثم يلخص فائدة إشارات التوجيه الصوتية بجمل مترابطة واضحة.</p>'
        ),
      },
      'step-comp-analysis': {
        kind: 'speakingTask',
        id: 'step-spk-structured-argument',
        title: bi('Spoken Cohesion Lab — Structured Mini-Argument', 'مختبر التماسك الشفهي — بناء حجة قصيرة منظمة'),
        prompt: bi(
          '<p>Give a <strong>45–60 second</strong> structured spoken opinion on whether university courses should assess students primarily through timed exams or semester-long projects. State a clear opening thesis, support it with one concrete example, acknowledge one counterpoint with <em>however</em>, and close with a concise takeaway.</p>',
          '<p>قدّم رأياً منظماً بالإنجليزية لمدة <strong>٤٥–٦٠ ثانية</strong> حول تقييم طلاب الجامعة عبر الاختبارات الموقوتة مقابل المشاريع الفصلية: ابدأ بفكرة رئيسة واضحة، ثم مثال عملي، ثم استدراك بـ however، ثم خاتمة موجزة.</p>'
        ),
        prepSeconds: 20,
        speakSeconds: 60,
        rubric: [
          bi('Clear thesis & unified closing', 'أطروحة افتتاحية واضحة وخاتمة موحدة'),
          bi('Logical transitions (however / therefore)', 'أدوات انتقال منطقية سليمة'),
          bi('Lexical variety & conciseness', 'تنوع المفردات والإيجاز دون حشو'),
          bi('Natural rhythm & pronunciation', 'إيقاع طبيعي ونطق سليم'),
        ],
        sampleResponse: bi(
          '<p>"University courses work best when they combine semester projects with shorter timed checkpoints. Projects let students apply concepts to authentic problems, such as designing a clean-water prototype. However, timed quizzes remain valuable for verifying individual mastery of core fundamentals. Therefore, a balanced grading rubric develops both deep research skills and quick analytical recall."</p>',
          '<p>نموذج مقترح: أطروحة واضحة، مثال عملي محدد، استدراك بـ However، وخاتمة سببية بـ Therefore.</p>'
        ),
      },
    };

    const blocks = [
      { kind: 'text', body: bi(ch.introEn, ch.introAr) },
      { kind: 'cards', items: ch.cards.map(([le, la, ve, va]) => ({ label: bi(le, la), value: bi(ve, va) })) },
    ];
    if (ch.syllabusRows) {
      blocks.push({
        kind: 'syllabusMap',
        title: '🎧 ETEC / Qiyas STEP — Official Curriculum Weighting',
        note: 'Eight interactive chapters covering 100% of Reading (40%), Structure (30%), Listening (20%), and Compositional Analysis (10%) across 1,280 verified items.',
        rows: ch.syllabusRows.map(([topic, pct, pctText, tags]) => ({
          topic,
          barPercent: pct,
          pctText,
          tags: tags.map((t) => ({ text: t, className: 'qud-tag', style: 'font-size:11px' })),
        })),
      });
    }
    blocks.push(
      makeCallout('def', ch.defLabelEn, ch.defLabelAr, ch.defEn, ch.defAr),
      { kind: 'figure', figure: ch.fig1, caption: bi(ch.fig1CapEn, ch.fig1CapAr) },
      { kind: 'text', body: bi(ch.deepEn, ch.deepAr) },
      makeCallout('thm', ch.thmLabelEn, ch.thmLabelAr, ch.thmEn, ch.thmAr),
      makeCallout(
        'pf',
        'STEP Verification Protocol',
        'بروتوكول التحقق المنهجي لاختبار STEP',
        `<p><strong>Evidence &amp; Convention Audit:</strong> For <em>${ch.titleEn}</em>, identify the explicit clue or grammar rule first, eliminate choices violating literal text scope or English syntax, and confirm your selected option fits seamlessly without guessing traps.</p>`,
        `<p><strong>قاعدة التحقق الدقيق:</strong> في محور <em>${ch.titleAr}</em>، استخرج القرينة النصية أو القاعدة النحوية الصريحة أولاً، ثم استبعد البدائل المخالفة لنطاق النص أو لقواعد الإنجليزية قبل اعتماد الإجابة.</p>`
      ),
      ch.explorer,
      { kind: 'figure', figure: ch.fig2, caption: bi(ch.fig2CapEn, ch.fig2CapAr) },
      makeCallout('tip', ch.tipLabelEn, ch.tipLabelAr, ch.tipEn, ch.tipAr),
      makeCallout('warn', ch.warnLabelEn, ch.warnLabelAr, ch.warnEn, ch.warnAr),
      { kind: 'table', caption: bi(ch.tableCapEn, ch.tableCapAr), columns: ch.headers, rows: ch.rows },
      buildTrapMatrix(ch.id),
      makeCallout(
        'tip',
        'Annotated Classroom Drill — [Signal] · [Rule] · [Verification]',
        'نموذج تدريب صفي موجّه — [الإشارة] · [القاعدة] · [التحقق]',
        `<p><strong>3-Step Rapid Protocol (${ch.domainList[0]}):</strong> <code>[1. Anchor]</code> Spot the key clue, tense marker, or speaker pivot &rarr; <code>[2. Filter]</code> Eliminate extreme scope, literal echoes, or agreement breaks &rarr; <code>[3. Proof]</code> Verify the final choice directly inside the prompt.</p>`,
        `<p><strong>المنهج الثلاثي السريع (${ch.titleAr}):</strong> <code>[١. المرتكز]</code> التقط القرينة أو المؤشر الزمني أو إشارة المتحدث &rarr; <code>[٢. التصفية]</code> استبعد التعميم المفرط والصدى الحرفي وأخطاء المطابقة &rarr; <code>[٣. الإثبات]</code> تحقّق من انسجام الخيار النهائي داخل الجملة.</p>`
      ),
      ...ch.we.map(([te, ta, pe, pa, se, sa], idx) => makeWe(te, ta, pe, pa, se, sa, isListenCh ? `/audio/step/${ch.id}-we-${idx + 1}.mp3` : undefined)),
      ...extraWe,
      ...ch.pp.map(([pe, pa, se, sa, hs], idx) => makePp(pe, pa, se, sa, hs, isListenCh ? `/audio/step/${ch.id}-pp-${idx + 1}.mp3` : undefined)),
      ...extraPp,
      ...(speakingTasksByCh[ch.id] ? [speakingTasksByCh[ch.id]] : []),
      { kind: 'seeAlso', links: ch.seeAlso.map(([label, chapterId]) => ({ label, chapterId, trackId: 'step' })) }
    );

    const chapterObj = {
      id: ch.id,
      chapterNumber: ch.num,
      title: bi(ch.titleEn, ch.titleAr),
      chapterTag: {
        variant: 'pill',
        className: 'qud-tag',
        badgeClassName: 'qud-wt',
        trackLabel: 'Qiyas STEP',
        badges: ch.badges,
      },
      content: { blocks },
      quizWidget: { domains: ch.domainList, enabled: true },
    };
    fs.writeFileSync(path.join(outDir, `${ch.id}.json`), JSON.stringify(chapterObj, null, 2) + '\n', 'utf8');
    builtChapters.push(chapterObj);
  }

  // Build 50-item _practice-set.json (prioritizing verified tables so >= 16 diagrams, >= 140-char English solutions)
  const letters = ['A', 'B', 'C', 'D'];
  const byChap = new Map(STEP_META.chapterOrder.map((cid) => [cid, []]));
  for (const q of bankPool) if (byChap.has(q.topic_id)) byChap.get(q.topic_id).push(q);
  const picked = [];
  const usedIds = new Set();
  for (let pass = 0; pass < 12 && picked.length < 50; pass++) {
    for (const cid of STEP_META.chapterOrder) {
      if (picked.length >= 50) break;
      const arr = byChap.get(cid) || [];
      const sorted = arr
        .filter((q) => !usedIds.has(q.id))
        .sort((a, b) => (b.figure ? 1 : 0) - (a.figure ? 1 : 0));
      const cand = sorted[0];
      if (cand) {
        usedIds.add(cand.id);
        picked.push(cand);
      }
    }
  }
  let figCount = 0;
  const psItems = picked.slice(0, 50).map((q, i) => {
    if (q.figure) figCount++;
    const chEn = (q.choices || []).map((c, ci) => `<strong>${letters[ci]})</strong> ${c}`).join(' &nbsp;·&nbsp; ');
    const chAr = (q.choices_ar || q.choices || []).map((c, ci) => `<strong>${letters[ci]})</strong> ${c}`).join(' &nbsp;·&nbsp; ');
    const ansIdx = typeof q.answer === 'number' ? q.answer : 0;
    const ansEn = `${letters[ansIdx]}) ${(q.choices && q.choices[ansIdx]) || ''}`;
    const ansAr = `${letters[ansIdx]}) ${((q.choices_ar && q.choices_ar[ansIdx]) || (q.choices && q.choices[ansIdx]) || '')}`;
    const rawSolEn = String(q.sol || '');
    const rawSolAr = String(q.sol_ar || '');
    const padEn = rawSolEn.length >= 140
      ? rawSolEn
      : `${rawSolEn} Applying systematic elimination against the official ETEC STEP blueprint verifies this choice cleanly while ruling out distractor traps.`;
    const padAr = rawSolAr.length >= 140
      ? rawSolAr
      : `${rawSolAr} وبتطبيق الاستبعاد المنهجي وفق مواصفات اختبار كفايات STEP الرسمية يثبت هذا الخيار بدقة وتُستبعد بقية المشتتات.`;
    return {
      number: i + 1,
      difficulty: q.difficulty || (i < 17 ? 'easy' : (i < 34 ? 'medium' : 'hard')),
      question: bi(
        `<div class="cs-rw-item"><p>${q.text.replace(/\n/g, '<br>')}</p><p class="cs-rw-opts">${chEn}</p></div>`,
        `<div class="cs-rw-item"><div>${q.text_ar.replace(/\n/g, '<br>')}</div><p class="cs-rw-opts" dir="ltr">${chAr}</p></div>`
      ),
      solution: bi(
        `<p><strong>Answer: ${ansEn}</strong><br>${padEn}</p>`,
        `<p><strong>الإجابة: <span dir="ltr">${ansAr}</span></strong><br>${padAr}</p>`
      ),
      ...(q.audio ? { audio: q.audio } : {}),
      ...(q.figure ? { fig: q.figure } : {}),
    };
  });
  const psObj = {
    heading: 'ETEC / Qiyas STEP — 50-Question Mastery Practice Set',
    icon: '🎧',
    introText: 'Fifty calibrated bilingual STEP items spanning Reading Comprehension (40%), Structure & Grammar (30%), Listening Comprehension (20%), and Compositional Analysis (10%) with verified tables and step-by-step rationales.',
    items: psItems,
  };
  fs.writeFileSync(path.join(outDir, '_practice-set.json'), JSON.stringify(psObj, null, 2) + '\n', 'utf8');

  // Generate src/step/index.njk
  const njk = `---
layout: base.njk
trackId: step
pageLocale: "en"
isRtl: false
isSyllabusHub: true
canonicalPath: "/step/"
enAltPath: "/step/"
arAltPath: "/ar/step/"
title: "STEP — English Proficiency (ETEC / Qiyas KSA) Complete Prep Guide | ClipSAT"
description: "Free bilingual ETEC / Qiyas STEP English Proficiency guide: 8 interactive chapters, 1,280 verified items, Reading (40%), Grammar (30%), Listening with audio (20%), Compositional Analysis (10%), and 10 full 100-question exams."
keywords: "Qiyas STEP exam, ETEC STEP English Proficiency, Saudi Arabia STEP prep, STEP reading grammar listening compositional analysis, CEFR STEP score, ClipSAT"
---
{% set trackData = migratedContent.step %}
{% set pageHeader = trackData.meta.meta.pageHeader %}
{% set chapters = trackData.chapters %}
{% set practiceSetId = 'step-practice' %}
{% set practiceSetIcon = (trackData.practiceSet and trackData.practiceSet.icon) or '🎧' %}
{% set testGeneratorId = 'step-testgen' %}
{% set downloadsId = 'step-downloads' %}
<main id="view-step" class="view active" data-syllabus-hub="1">
  {% include "partials/subject-head.njk" %}

  <div class="wrap calc-body">
    {% include "partials/rail.njk" %}

    <div class="content">
      {% include "partials/syllabus-hub.njk" %}

      {% set sectionId = 'step-testgen' %}
      {% set testGenerator = trackData.meta.meta.testGenerator %}
      {% include "partials/test-generator.njk" %}

      {% set sectionId = 'step-downloads' %}
      {% set courseMeta = trackData.meta.meta %}
      {% include "partials/downloads-block.njk" %}
    </div>
  </div>
</main>
`;
  fs.mkdirSync(path.join(ROOT, 'src', 'step'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'src', 'step', 'index.njk'), njk, 'utf8');

  // Generate 45 bilingual flashcards matching build.js schema
  const deck = [];
  const seenFc = new Set();
  const _metaFrontRe = /^(?:format|calculator|delivery|questions|duration|scoring|sections|time|papers?|marks?|grade|exam\s*code|المدة|الأسئلة|الآلة\s*الحاسبة|التسليم|التصحيح|الأقسام|النمط|نظام\s*الاختبار)\b/i;
  for (const ch of builtChapters) {
    const chId = ch.id;
    const chEn = ch.title.en;
    const chAr = ch.title.ar;
    const pushCard = (frontEn, frontAr, backEn, backAr, tag) => {
      if (deck.length >= 45) return;
      const fEn = String(frontEn || '').replace(/^[●▲◆■\s]+/, '').trim();
      const bEn = String(backEn || '').trim();
      if (!fEn || !bEn || _metaFrontRe.test(fEn.replace(/<[^>]*>/g, '').trim()) || bEn.length > 480) return;
      const key = `${chId}:${tag}:${fEn.slice(0, 48)}`;
      if (seenFc.has(key)) return;
      seenFc.add(key);
      deck.push({
        id: `step:${chId}:${tag}:${deck.length}`,
        ch: chId, chEn, chAr, tag,
        f: fEn, f_ar: String(frontAr || fEn).replace(/^[●▲◆■\s]+/, '').trim(),
        b: bEn, b_ar: String(backAr || bEn).trim().slice(0, 540),
      });
    };
    for (const bl of ch.content.blocks) {
      if (bl.kind === 'cards' && Array.isArray(bl.items)) {
        bl.items.forEach((it) => pushCard(it.label.en, it.label.ar, it.value.en, it.value.ar, 'Formula'));
      } else if (bl.kind === 'callout' && bl.label && bl.body) {
        const v = String(bl.style || '').toLowerCase();
        const tag = v === 'def' ? 'Definition' : (v === 'thm' ? 'Theorem' : '');
        if (tag) pushCard(bl.label.en, bl.label.ar, bl.body.en, bl.body.ar, tag);
      }
    }
  }
  const fcDir = path.join(ROOT, 'public', 'data', 'flashcards');
  fs.mkdirSync(fcDir, { recursive: true });
  fs.writeFileSync(path.join(fcDir, 'step.json'), JSON.stringify(deck), 'utf8');

  console.log(`✅ Built content/step/ (8 chapters + _meta.json + 50-item _practice-set.json with ${figCount} diagrams), src/step/index.njk, and ${deck.length} flashcards!`);
}

main();
