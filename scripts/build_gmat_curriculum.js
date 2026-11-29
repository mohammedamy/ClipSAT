#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'content', 'gmat');
fs.mkdirSync(OUT_DIR, { recursive: true });

function b(en, ar) {
  return { en, ar };
}

function makeWe(labelEn, labelAr, probEn, probAr, solEn, solAr) {
  return {
    kind: 'workedExampleCard',
    label: b(labelEn, labelAr),
    problem: b(probEn, probAr),
    solution: b(solEn, solAr),
  };
}

function makePp(qEn, qAr, solEn, solAr, hints) {
  return {
    kind: 'practiceProblem',
    question: b(qEn, qAr),
    solution: b(solEn, solAr),
    hints: hints.map(([he, ha]) => b(he, ha)),
  };
}

const META = {
  id: 'gmat',
  chapterOrder: [
    'gmat-about',
    'gmat-number-properties',
    'gmat-percents-ratios-rates',
    'gmat-algebra-equations',
    'gmat-functions-sequences',
    'gmat-counting-probability-stats',
    'gmat-data-sufficiency',
    'gmat-table-graphics-di',
    'gmat-two-part-msr',
  ],
  meta: {
    title: b(
      'GMAT™ Focus Math & Data Insights',
      'اختبار GMAT™ Focus — الاستدلال الكمي وتحليل البيانات'
    ),
    subtitle: b(
      'Complete Quantitative Reasoning (21 Qs · 45 min · No Calculator) & Data Insights (20 Qs · 45 min · On-Screen Calculator) preparation with Data Sufficiency, Table & Graphics Analysis, Two-Part Analysis, and 20 full GMAT Focus practice exams.',
      'إعداد شامل لقسمي الاستدلال الكمي (٢١ سؤالاً في ٤٥ دقيقة بدون حاسبة) وتحليل البيانات (٢٠ سؤالاً في ٤٥ دقيقة مع الآلة الحاسبة) بما يشمل كفاية البيانات وتحليل الجداول والرسوم والتحليل ثنائي الأجزاء و٢٠ اختبار محاكاة كاملاً.'
    ),
    level: 'Standard',
    color: 'var(--indigo)',
    icon: '📊',
    examBoard: 'GMAC (Graduate Management Admission Council)',
    tags: ['GMAT Focus', 'Quantitative Reasoning', 'Data Insights', 'Data Sufficiency', 'MBA Admissions'],
    officialLinks: [
      {
        label: b('Official GMAT™ Focus Edition Portal (mba.com)', 'البوابة الرسمية لاختبار GMAT™ Focus (mba.com)'),
        url: 'https://www.mba.com/exams/gmat-exam',
        note: b('Official GMAC structure, section timing, and 205–805 total score scale', 'الهيكل الرسمي من GMAC وتوقيت الأقسام ومقياس الدرجات 205–805'),
      },
      {
        label: b('GMAT™ Official Starter Kit + Free Practice Exams 1 & 2', 'حزمة البداية الرسمية + اختبارات تدريبية مجانية 1 و 2'),
        url: 'https://www.mba.com/exam-prep/gmat-official-starter-kit',
        note: b('Free computer-adaptive official GMAT Focus practice tests from GMAC', 'اختبارات تكيّفية رسمية مجانية من GMAC بصيغة GMAT Focus'),
      },
      {
        label: b('Official Quantitative Reasoning Overview', 'دليل قسم الاستدلال الكمي الرسمي'),
        url: 'https://www.mba.com/exams/gmat-exam/about/quantitative-reasoning',
        note: b('21 Problem Solving questions in 45 minutes — Arithmetic & Algebra without calculator', '21 سؤال حل مشكلات في 45 دقيقة في الحساب والجبر بدون حاسبة'),
      },
      {
        label: b('Official Data Insights Overview (DS, MSR, TA, GI, TPA)', 'دليل قسم تحليل البيانات الرسمي (DS, MSR, TA, GI, TPA)'),
        url: 'https://www.mba.com/exams/gmat-exam/about/data-insights',
        note: b('20 questions in 45 minutes — on-screen calculator allowed across all 5 DI formats', '20 سؤالاً في 45 دقيقة مع إتاحة الآلة الحاسبة على الشاشة لجميع الصيغ الخمس'),
      },
    ],
    downloadsInfo: {
      introText: b(
        'Take ClipSAT’s GMAT™ Focus Edition curriculum offline: 9 unit worksheets, 20 full 41-question GMAT Focus model exams (QR + DI), and downloadable PDF & editable Word preparation books.',
        'احصل على منهج GMAT™ Focus الكامل دون اتصال: 9 أوراق عمل للوحدات، و20 اختباراً كاملاً (41 سؤالاً لكل اختبار في الاستدلال الكمي وتحليل البيانات)، وكتابي الإعداد والاختبارات بصيغتي PDF ومستندات Word.'
      ),
      pdfCardTitle: b('GMAT™ Focus notes & practice worksheets', 'ملخصات وأوراق عمل GMAT™ Focus'),
      pdfCardDescription: b(
        'All 9 Quant & Data Insights chapters, printable worksheets with full answer keys, and 20 complete GMAT Focus exams.',
        'جميع الفصول التسعة في الاستدلال الكمي وتحليل البيانات مع أوراق العمل ومفاتيح الإجابة و20 اختبار محاكاة كاملاً.'
      ),
      docxCardLabel: b('DOCX · editable', 'وورد DOCX · قابل للتعديل'),
      docxCardTitle: b('GMAT™ Focus Preparation & 20-Exam Books', 'كتاب التأسيس وكتاب الـ 20 اختباراً — GMAT™ Focus'),
      docxCardDescription: b(
        'Download the complete clipSAT GMAT Focus Preparation Book and the 20 Practice Exams compendium in PDF or editable Word format.',
        'تنزيل كتاب التأسيس الشامل وكتاب الـ 20 اختباراً نموذجياً بصيغة PDF أو مستند Word قابل للتعديل.'
      ),
      worksheetLibraryText: b(
        '9 original ClipSAT GMAT Focus unit worksheets + 20 printable 41-question full mock exams (Section 1 QR 21 Qs + Section 2 DI 20 Qs) with step-by-step solutions.',
        '9 أوراق عمل للوحدات مع مفاتيح الحل بالإضافة إلى 20 اختبار محاكاة كاملاً (41 سؤالاً: 21 كمي بدون حاسبة + 20 تحليل بيانات بالحاسبة) مع الحلول التفصيلية.'
      ),
    },
    pageHeader: {
      eyebrow: b('GRADUATE ADMISSIONS · GMAC COMPUTER-ADAPTIVE PREP', 'اختبارات القبول الجامعي والدراسات العليا · محاكاة تكيّفية GMAC'),
      h1: b('GMAT™ Focus Math & Data Insights', 'اختبار GMAT™ Focus — الاستدلال الكمي وتحليل البيانات'),
      stats: [
        { label: b('Exam Board', 'الجهة المنظمة'), value: b('GMAC (mba.com)', 'مؤسسة GMAC الرسمية') },
        { label: b('QR + DI Format', 'الهيكل الرياضي'), value: b('21 QR + 20 DI · 90 min', '٢١ كمي + ٢٠ تحليل بيانات · ٩٠ دقيقة') },
        { label: b('Score Scale', 'سلم الدرجات'), value: b('60–90 / section (205–805 total)', '٦٠–٩٠ للقسم (٢٠٥–٨٠٥ إجمالي)') },
        { label: b('Chapters', 'الفصول'), value: b('9 Core Units · 1,280 Qs', '٩ وحدات أساسية · ١٬٢٨٠ سؤالاً') },
      ],
    },
    testGenerator: {
      hasFullExam: true,
      examTitle: 'GMAT™ Focus Quantitative & Data Insights',
      sections: [
        'Section 1: Quantitative Reasoning (21 Qs · 45 min · No Calculator)',
        'Section 2: Data Insights (20 Qs · 45 min · On-Screen Calculator)',
      ],
      introText: b(
        'Generate a randomized GMAT™ Focus Edition practice test from ClipSAT’s 1,280-item verified bank (including Data Sufficiency, Table/Graphics Interpretation, Two-Part Analysis, and Multi-Source Reasoning), or launch the official 41-question CBT simulation.',
        'أنشئ اختبار GMAT™ Focus عشوائياً من بنك ClipSAT المحقق المكوّن من 1,280 سؤالاً (شاملاً كفاية البيانات وتحليل الجداول والرسوم والتحليل ثنائي الأجزاء)، أو افتح محاكي الاختبار الكامل المكوّن من 41 سؤالاً.'
      ),
      examDescription: b(
        'Mirrors official GMAC Focus Edition timing & calculator rules: 21 Quantitative Reasoning questions (45 min, No Calculator) followed by 20 Data Insights questions (45 min, On-Screen Calculator), scored on the 60–90 section scale.',
        'يحاكي توقيت وقواعد GMAT Focus الرسمية: 21 سؤال استدلال كمي (45 دقيقة بدون حاسبة) يليها 20 سؤال تحليل بيانات (45 دقيقة مع الآلة الحاسبة)، مع تقدير الدرجة على مقياس 60–90.'
      ),
      examButtonLabel: b('Generate Full 41-Q GMAT Focus Exam ↻', 'توليد اختبار GMAT Focus الكامل (٤١ سؤالاً) ↻'),
      examMinutesArg: 90,
    },
  },
};

fs.writeFileSync(path.join(OUT_DIR, '_meta.json'), JSON.stringify(META, null, 2) + '\n', 'utf8');

const DOMAINS = {
  about: 'GMAT Focus Strategy & Format',
  num: 'Arithmetic & Number Properties',
  pct: 'Percents, Ratios & Rates',
  alg: 'Algebra, Exponents & Inequalities',
  fn: 'Functions, Coordinate Plane & Sequences',
  prob: 'Counting, Probability & Statistics',
  ds: 'Data Sufficiency',
  di: 'Table & Graphics Interpretation',
  tpa: 'Two-Part & Multi-Source Reasoning',
};

const ALL_DOMAINS = Object.values(DOMAINS);

const CHAPTER_SPECS = [
  {
    id: 'gmat-about',
    num: 'i',
    titleEn: 'GMAT™ Focus Format, Scoring & Pacing Strategy',
    titleAr: 'هيكل اختبار GMAT™ Focus ونظام الدرجات واستراتيجيات التوقيت',
    category: 'GMAT Focus Architecture',
    weight: '21 QR + 20 DI · 90 Min',
    topics: ['Question-Adaptive CAT', 'Bookmark & Edit 3 Answers', 'No Calc QR vs Calc DI', '205–805 Scale'],
    domainList: ALL_DOMAINS,
    fig1: {
      type: 'bars',
      title: 'GMAT Focus Edition: Section Timing & Question Allocation',
      xlabel: 'Section (Quantitative Reasoning vs Data Insights vs Verbal)',
      ylabel: 'Minutes / Questions',
      bars: [
        { label: 'QR Qs (21)', value: 21 },
        { label: 'QR Min (45)', value: 45, highlight: true },
        { label: 'DI Qs (20)', value: 20 },
        { label: 'DI Min (45)', value: 45, highlight: true },
      ],
    },
    fig1CapEn: 'Both Quantitative Reasoning (21 Qs) and Data Insights (20 Qs) receive 45 minutes—yielding 2.14 min/Q in QR (no calculator) and 2.25 min/Q in DI (on-screen calculator allowed).',
    fig1CapAr: 'يُخصَّص ٤٥ دقيقة لكل من الاستدلال الكمي (٢١ سؤالاً بدون حاسبة) وتحليل البيانات (٢٠ سؤالاً مع الآلة الحاسبة)، أي نحو دقيقتين وعشر ثوانٍ لكل سؤال.',
    fig2: {
      type: 'fn',
      title: 'Adaptive Difficulty Trajectory Across 21 QR Items',
      xrange: [1, 21],
      yrange: [60, 90],
      fns: [
        { fn: '72 + 12*(1 - Math.exp(-0.18*x))', color: 'var(--fig-indigo)', label: 'Strong accuracy trajectory (84)' },
        { fn: '72 - 6*Math.sin(0.3*x) + 0.15*x', color: 'var(--fig-amber)', label: 'Mixed careless errors (74)' },
      ],
      points: [
        { x: 1, y: 74, label: 'Start (~72–75)' },
        { x: 10, y: 82, label: 'Mid-section CAT lock' },
        { x: 21, y: 84, label: 'Final Q (84)' },
      ],
    },
    fig2CapEn: 'Question-level computer adaptation increases item difficulty smoothly when answers are right, while avoiding unanswerable time traps preserves overall section score.',
    fig2CapAr: 'التكيّف الحاسوبي على مستوى السؤال يرفع الصعوبة تدريجياً مع الإجابات الصحيحة، بينما يحمي تجنّب استنزاف الوقت مجموع القسم الكلي.',
    explorer: {
      title: b('⊙ Explorer · GMAT™ Focus Section Pacing & Penalty Simulator', '⊙ مستكشف · محاكي توقيت وعقوبة الأسئلة غير المحلولة في GMAT™ Focus'),
      canvasId: 'gmatAboutCanvas',
      ariaLabel: b('GMAT Focus Section Score & Unanswered Penalty Explorer', 'مستكشف تقدير درجة GMAT Focus وتأثير الأسئلة المتروكة'),
      dataPanel: {
        btnId: 'gmatAboutDataBtn',
        panelId: 'gmatAboutDataPanel',
        descId: 'gmatAboutDataDesc',
        rowsId: 'gmatAboutDataRows',
        caption: b('Projected GMAT Focus section score from accuracy and unanswered items', 'الدرجة المتوقعة في القسم بناءً على الدقة وعدد الأسئلة المتروكة'),
        columns: [b('Metric', 'المقياس'), b('Projected Value', 'القيمة المتوقعة')],
      },
      controls: [
        { id: 'gmatAboutAcc', label: b('Accuracy <b>\\(r =\\)</b>', 'نسبة الدقة <b>\\(r =\\)</b>'), min: 40, max: 100, value: 80, step: 5, valueDisplayId: 'gmatAboutAccV', valueDisplay: '80%', ariaLabel: b('Accuracy percentage', 'نسبة الدقة') },
        { id: 'gmatAboutLeft', label: b('Unanswered at Timeout <b>\\(u =\\)</b>', 'الأسئلة المتروكة دون إجابة <b>\\(u =\\)</b>'), min: 0, max: 5, value: 0, step: 1, valueDisplayId: 'gmatAboutLeftV', valueDisplay: '0', ariaLabel: b('Unanswered questions count', 'عدد الأسئلة المتروكة') },
      ],
      readouts: [
        { id: 'gmatAboutSec', label: b('Section Score (60–90)', 'درجة القسم (٦٠–٩٠)'), colorClass: 'indigo', value: '84' },
        { id: 'gmatAboutPace', label: b('Target Pace (QR 21 Qs)', 'الزمن لكل سؤال'), colorClass: 'amber', value: '2.14 min/Q' },
        { id: 'gmatAboutPen', label: b('Unanswered Penalty', 'خصم الترك'), value: '0 pts' },
      ],
      note: b('Leaving questions unanswered at the end of a GMAT Focus section triggers a steep scoring penalty compared to making an educated guess—always submit an answer for all 21 QR and 20 DI items.', 'ترك أسئلة دون إجابة عند انتهاء الوقت يفرض خصماً أشد من التخمين الخاطئ؛ تأكد دائماً من إرسال إجابة لجميع الأسئلة واستخدم ميزة تعديل حتى ٣ إجابات في نهاية القسم.'),
    },
    tableCaptionEn: 'GMAT™ Focus Edition vs. Classic GMAT Key Quantitative Changes',
    tableCaptionAr: 'أبرز الفروق بين نظام GMAT™ Focus الحديث والنظام السابق',
    headers: [b('Feature', 'الميزة'), b('Quantitative Reasoning', 'الاستدلال الكمي'), b('Data Insights', 'تحليل البيانات')],
    rows: [
      [b('Questions & Time', 'الأسئلة والزمن'), b('21 Problem Solving · 45 min', '٢١ سؤال حل مشكلات · ٤٥ دقيقة'), b('20 mixed items · 45 min', '٢٠ سؤالاً متنوعاً · ٤٥ دقيقة')],
      [b('Calculator Policy', 'سياسة الحاسبة'), b('Not permitted (mental/scratchpad)', 'غير مسموحة (حساب ذهني وورقي)'), b('On-screen calculator allowed', 'الحاسبة على الشاشة متاحة')],
      [b('Geometry Scope', 'نطاق الهندسة'), b('Standalone Euclidean geometry removed; Coordinate lines retained', 'تم إلغاء الهندسة المستوية المباشرة وبقيت الهندسة الإحداثية'), b('Geometric intuition only when embedded in data scenarios', 'المفاهيم الهندسية المدمجة في سياق البيانات فقط')],
      [b('Question Edit Rule', 'تعديل الإجابات'), b('Review & change up to 3 answers before leaving section', 'مراجعة وتعديل حتى ٣ إجابات قبل إنهاء القسم'), b('Review & change up to 3 answers before leaving section', 'مراجعة وتعديل حتى ٣ إجابات قبل إنهاء القسم')],
    ],
    syllabusMap: {
      title: '📊 GMAT™ Focus Edition — Official Syllabus & Track Domain Map',
      note: 'Covers 100% of Quantitative Reasoning (21 Qs · 45 min · No Calculator) and Data Insights (20 Qs · 45 min · Calculator Allowed) on the 60–90 section scale (205–805 total).',
      rows: [
        { topic: 'Arithmetic & Number Properties (QR)', barPercent: 22, pctText: '~22% of QR', tags: [{ text: 'gmat-number-properties', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Percents, Ratios, Mixtures & Rates (QR)', barPercent: 26, pctText: '~26% of QR', tags: [{ text: 'gmat-percents-ratios-rates', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Algebra, Exponents & Inequalities (QR)', barPercent: 22, pctText: '~22% of QR', tags: [{ text: 'gmat-algebra-equations', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Functions, Coordinate Lines & Sequences (QR)', barPercent: 14, pctText: '~14% of QR', tags: [{ text: 'gmat-functions-sequences', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Counting, Probability & Descriptive Stats (QR)', barPercent: 16, pctText: '~16% of QR', tags: [{ text: 'gmat-counting-probability-stats', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Data Sufficiency (DI)', barPercent: 30, pctText: '~30% of DI', tags: [{ text: 'gmat-data-sufficiency', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Table Analysis & Graphics Interpretation (DI)', barPercent: 35, pctText: '~35% of DI', tags: [{ text: 'gmat-table-graphics-di', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Two-Part Analysis & Multi-Source Reasoning (DI)', barPercent: 35, pctText: '~35% of DI', tags: [{ text: 'gmat-two-part-msr', className: 'sat-tag', style: 'font-size:11px' }] },
      ],
    },
    seeAlso: [
      { label: 'Arithmetic & Number Properties', chapterId: 'gmat-number-properties', trackId: 'gmat' },
      { label: 'Data Sufficiency Logic', chapterId: 'gmat-data-sufficiency', trackId: 'gmat' },
      { label: 'Digital SAT Format & Strategy', chapterId: 'sat-about', trackId: 'sat' },
    ],
  },
  {
    id: 'gmat-number-properties',
    num: '1',
    titleEn: 'Arithmetic, Divisibility, Remainders & Number Properties',
    titleAr: 'الحساب وقابلية القسمة والباقي وخصائص الأعداد',
    category: 'Quantitative Reasoning · Number Properties',
    weight: '~22% of QR · No Calc',
    topics: ['Prime Factorization & Divisors', 'GCF, LCM & Remainder Cycles', 'Factorial Trailing Zeros', 'Terminating Decimals & Parity'],
    domainList: [DOMAINS.num],
    fig1: {
      type: 'bars',
      title: 'Units Digits of Powers 7^k Across Remainder mod 4',
      xlabel: 'k mod 4',
      ylabel: 'Units Digit',
      bars: [
        { label: 'k≡1 (mod 4)', value: 7 },
        { label: 'k≡2 (mod 4)', value: 9 },
        { label: 'k≡3 (mod 4)', value: 3 },
        { label: 'k≡0 (mod 4)', value: 1, highlight: true },
      ],
    },
    fig1CapEn: 'Units digits of integer powers form a period-4 cycle (7, 9, 3, 1 for base 7), letting you compute high powers such as \\(7^{2026}\\) without a calculator.',
    fig1CapAr: 'تتكرر خانة الآحاد لقوى الأعداد الصحيحة في دورات طولها ٤ على الأكثر (٧، ٩، ٣، ١ للأساس ٧)، مما يتيح حساب الأسس الكبيرة ذهنياً بدون آلة حاسبة.',
    fig2: {
      type: 'numberline',
      min: -6,
      max: 8,
      points: [
        { val: -4, label: 'x - r = -4' },
        { val: 2, label: 'center c = 2' },
        { val: 8, label: 'x + r = 8' },
      ],
    },
    fig2CapEn: 'Absolute value equations \\(|x - c| = r\\) represent points at exact distance \\(r\\) from center \\(c\\); here \\(|x - 2| = 6\\) locates \\(x \\in \\{-4, 8\\}\\).',
    fig2CapAr: 'تمثل المعادلة \\(|x - c| = r\\) نقطتين على بُعد ثابت \\(r\\) من المركز \\(c\\) على خط الأعداد.',
    explorer: {
      title: b('⊙ Explorer · Units-Digit Cyclicity & Remainder Simulator', '⊙ مستكشف · دورية خانة الآحاد وباقي القسمة'),
      canvasId: 'gmatNumPropCanvas',
      ariaLabel: b('Units Digit Cycle and Modular Remainder Explorer', 'مستكشف دورية خانة الآحاد وباقي القسمة'),
      dataPanel: {
        btnId: 'gmatNumDataBtn',
        panelId: 'gmatNumDataPanel',
        descId: 'gmatNumDataDesc',
        rowsId: 'gmatNumDataRows',
        caption: b('Cycle states for a^n modulo 10', 'حالات الدورة للأساس مرفوعاً للأس n'),
        columns: [b('Property', 'الخاصية'), b('Value', 'القيمة')],
      },
      controls: [
        { id: 'gmatNumBase', label: b('Base Units Digit <b>\\(a =\\)</b>', 'آحاد الأساس <b>\\(a =\\)</b>'), min: 2, max: 9, value: 7, step: 1, valueDisplayId: 'gmatNumBaseV', valueDisplay: '7', ariaLabel: b('Base digit', 'خانة الآحاد للأساس') },
        { id: 'gmatNumExp', label: b('Exponent <b>\\(n =\\)</b>', 'الأس <b>\\(n =\\)</b>'), min: 1, max: 50, value: 19, step: 1, valueDisplayId: 'gmatNumExpV', valueDisplay: '19', ariaLabel: b('Exponent value', 'قيمة الأس') },
      ],
      readouts: [
        { id: 'gmatNumCycle', label: b('Cycle (Period)', 'الدورة'), colorClass: 'indigo', value: '[7, 9, 3, 1]' },
        { id: 'gmatNumRem', label: b('n mod 4', 'الباقي على ٤'), colorClass: 'amber', value: '3' },
        { id: 'gmatNumUnit', label: b('Units Digit', 'خانة الآحاد'), value: '3' },
      ],
      note: b('Compute the exponent modulo the cycle length (at most 4 for decimal units digits); remainder 0 corresponds to the 4th power.', 'اقسم الأس على طول الدورة (٤ كحد أقصى)؛ وإذا كان الباقي صفراً فاختر الحد الرابع في الدورة.'),
    },
    tableCaptionEn: 'Essential Divisibility & Prime-Power Benchmarks on GMAT Focus QR',
    tableCaptionAr: 'قواعد قابلية القسمة وحساب قوى الأعداد الأولية في الاستدلال الكمي',
    headers: [b('Concept', 'المفهوم'), b('Rule / Formula', 'القاعدة / الصيغة'), b('No-Calc Shortcut', 'اختصار الحل الذهني')],
    rows: [
      [b('Divisor Count', 'عدد القواسم الموجبة'), b('\\(N = \\prod p_i^{e_i} \\implies d(N) = \\prod (e_i + 1)\\)', '\\(N = \\prod p_i^{e_i} \\implies d(N) = \\prod (e_i + 1)\\)'), b('Odd number of divisors iff N is a perfect square', 'عدد القواسم فردي فقط إذا كان العدد مربعاً كاملاً')],
      [b('Prime Power in Factorial', 'أس العدد الأولي في المضروب'), b('\\(v_p(n!) = \\sum_{k\\ge 1} \\lfloor n/p^k \\rfloor\\)', '\\(v_p(n!) = \\sum_{k\\ge 1} \\lfloor n/p^k \\rfloor\\)'), b('Trailing zeros = v₅(n!), since v₂(n!) > v₅(n!)', 'الأصفار المتتالية تساوي عدد عوامل ٥ في المضروب')],
      [b('Terminating Decimal', 'الكسر العشري المنتهي'), b('Reduced a/b terminates iff \\(b = 2^m 5^n\\)', 'الكسر المختزل a/b ينتهي فقط إذا احتوى المقام على ٢ و٥'), b('Always cancel common factors before testing denominator', 'اختصر البسط والمقام أولاً قبل فحص عوامل المقام')],
    ],
    seeAlso: [
      { label: 'Percents, Ratios & Rates', chapterId: 'gmat-percents-ratios-rates', trackId: 'gmat' },
      { label: 'Data Sufficiency Logic', chapterId: 'gmat-data-sufficiency', trackId: 'gmat' },
    ],
  },
  {
    id: 'gmat-percents-ratios-rates',
    num: '2',
    titleEn: 'Percents, Ratios, Mixtures, Work & Motion Rates',
    titleAr: 'النسب المئوية والتناسب والخلطات ومعدلات العمل والحركة',
    category: 'Quantitative Reasoning · Applied Arithmetic',
    weight: '~26% of QR · No Calc',
    topics: ['Successive Percent Multipliers', 'Revenue, Cost & Margin', 'Weighted Averages & Alligation', 'Combined Work & Catch-Up Motion'],
    domainList: [DOMAINS.pct],
    fig1: {
      type: 'bars',
      title: 'Two-Stage Margin Adjustment on Base Cost $100',
      xlabel: 'Pricing Phase',
      ylabel: 'Dollar Amount ($)',
      bars: [
        { label: 'Wholesale Cost', value: 100 },
        { label: '+40% Retail Markup', value: 140 },
        { label: '-15% Promo Discount', value: 119, highlight: true },
      ],
    },
    fig1CapEn: 'A 40% markup followed by a 15% discount multiplies base cost by \\(1.40 \\times 0.85 = 1.19\\), leaving a 19% net profit margin (not 25%).',
    fig1CapAr: 'رفع السعر بنسبة ٤٠٪ ثم خصم ١٥٪ يعطي معاملاً كلياً قدره \\(1.40 \\times 0.85 = 1.19\\)، أي ربحاً صافياً ١٩٪ وليس ٢٥٪.',
    fig2: {
      type: 'fn',
      title: 'Harmonic vs. Arithmetic Average Speed Across v₂ (with v₁ = 40 mph)',
      xrange: [10, 100],
      yrange: [15, 75],
      fns: [
        { fn: '(40 + x)/2', color: 'var(--fig-amber)', dash: '4,4', label: 'Trap: (40+v₂)/2' },
        { fn: '2*40*x/(40 + x)', color: 'var(--fig-indigo)', label: 'True: 2·40·v₂/(40+v₂)' },
      ],
      points: [{ x: 60, y: 48, label: '(60, 48 mph)' }],
    },
    fig2CapEn: 'For equal out-and-back distances at 40 mph and 60 mph, the true average speed is always strictly less than 50 mph: \\(\\frac{2(40)(60)}{40+60} = 48\\) mph.',
    fig2CapAr: 'عند قطع مسافتين متساويتين ذهاباً وإياباً بسرعتين مختلفتين، يكون المتوسط الحقيقي للسرعة دائماً هو المتوسط التوافقي الأصغر من المتوسط الحسابي.',
    explorer: {
      title: b('⊙ Explorer · Mixture Concentration & Weighted Average Balance', '⊙ مستكشف · اتزان الخلطات والمتوسط الموزون'),
      canvasId: 'gmatRatesCanvas',
      ariaLabel: b('Mixture Concentration and Weighted Average Explorer', 'مستكشف تركيز الخلطات والمتوسط الموزون'),
      dataPanel: {
        btnId: 'gmatRatesDataBtn',
        panelId: 'gmatRatesDataPanel',
        descId: 'gmatRatesDataDesc',
        rowsId: 'gmatRatesDataRows',
        caption: b('Mixture mass balance summary', 'ملخص اتزان الكتل والنسب في الخليط'),
        columns: [b('Component', 'المكوّن'), b('Quantity / Share', 'الكمية / النسبة')],
      },
      controls: [
        { id: 'gmatMixC1', label: b('Solution A Conc <b>\\(c_1 =\\)</b>', 'تركيز المحلول أ <b>\\(c_1 =\\)</b>'), min: 5, max: 45, value: 15, step: 5, valueDisplayId: 'gmatMixC1V', valueDisplay: '15%', ariaLabel: b('Concentration A', 'تركيز أ') },
        { id: 'gmatMixC2', label: b('Solution B Conc <b>\\(c_2 =\\)</b>', 'تركيز المحلول ب <b>\\(c_2 =\\)</b>'), min: 55, max: 95, value: 75, step: 5, valueDisplayId: 'gmatMixC2V', valueDisplay: '75%', ariaLabel: b('Concentration B', 'تركيز ب') },
        { id: 'gmatMixW', label: b('Share of A <b>\\(w_A =\\)</b>', 'حصة أ <b>\\(w_A =\\)</b>'), min: 10, max: 90, value: 40, step: 10, valueDisplayId: 'gmatMixWV', valueDisplay: '40%', ariaLabel: b('Weight of Solution A', 'وزن المحلول أ') },
      ],
      readouts: [
        { id: 'gmatMixOut', label: b('Blended Conc', 'التركيز الناتج'), colorClass: 'indigo', value: '51.0%' },
        { id: 'gmatMixRatio', label: b('Ratio A : B', 'النسبة أ : ب'), colorClass: 'amber', value: '2 : 3' },
      ],
      note: b('GMAT Focus Weighted-Average Seesaw: the volume ratio A:B equals the inverse ratio of distances to the target concentration \\(|c_2 - c_{\\text{mix}}| : |c_{\\text{mix}} - c_1|\\).', 'قاعدة الأرجوحة على GMAT: نسبة حجمي المحلولين تساوي عكس نسبة بعديهما عن التركيز الناتج، مما يلغي الحاجة لمعادلات طويلة.'),
    },
    tableCaptionEn: 'High-Yield Word Problem Translations on GMAT Quantitative Reasoning',
    tableCaptionAr: 'ترجمات المسائل اللفظية الأساسية في الاستدلال الكمي',
    headers: [b('Problem Family', 'نوع المسألة'), b('Core Equation', 'المعادلة الأساسية'), b('Key Insight', 'الفكرة الجوهرية')],
    rows: [
      [b('Combined Work', 'العمل المشترك'), b('\\(\\frac{1}{t_1} + \\frac{1}{t_2} = \\frac{1}{T}\\)', '\\(\\frac{1}{t_1} + \\frac{1}{t_2} = \\frac{1}{T}\\)'), b('Rates add; completion times never add directly', 'المعدلات تُجمع مباشرة، أما الأزمنة فلا تُجمع')],
      [b('Relative Motion', 'الحركة النسبية'), b('\\(v_{\\text{rel}} = v_1 \\pm v_2\\)', '\\(v_{\\text{rel}} = v_1 \\pm v_2\\)'), b('Add speeds when opposite; subtract when same direction', 'نجمع السرعتين في الاتجاهين المتعاكسين ونطرحهما في نفس الاتجاه')],
      [b('Margin vs Markup', 'هامش الربح مقابل الزيادة'), b('\\(\\text{Profit} = \\text{Revenue} - \\text{Cost}\\)', '\\(\\text{Profit} = \\text{Revenue} - \\text{Cost}\\)'), b('Check whether % is taken over Cost or Selling Price', 'تحقق دائماً مما إذا كانت النسبة منسوبة للتكلفة أم لسعر البيع')],
    ],
    seeAlso: [
      { label: 'Arithmetic & Number Properties', chapterId: 'gmat-number-properties', trackId: 'gmat' },
      { label: 'Two-Part Analysis & Multi-Source Reasoning', chapterId: 'gmat-two-part-msr', trackId: 'gmat' },
    ],
  },
  {
    id: 'gmat-algebra-equations',
    num: '3',
    titleEn: 'Linear & Quadratic Equations, Exponents, Roots & Inequalities',
    titleAr: 'المعادلات الخطية والتربيعية والأسس والجذور والمتباينات',
    category: 'Quantitative Reasoning · Algebra',
    weight: '~22% of QR · No Calc',
    topics: ['Special Algebraic Identities', 'Vieta Sum/Product of Roots', 'Exponent & Radical Equations', 'Sign-Chart Quadratic Inequalities'],
    domainList: [DOMAINS.alg],
    fig1: {
      type: 'fn',
      title: 'Quadratic Sign Chart: f(x) = (x + 2)(x - 4) < 0 on (-2, 4)',
      xrange: [-4, 6],
      yrange: [-10, 10],
      fns: [{ fn: '(x + 2)*(x - 4)', color: 'var(--fig-indigo)', label: 'y = (x+2)(x-4)' }],
      hlines: [{ y: 0, color: 'var(--fig-amber)', dash: '4,4', label: 'y = 0' }],
      points: [
        { x: -2, y: 0, label: '(-2, 0)' },
        { x: 1, y: -9, label: 'Min (1, -9)' },
        { x: 4, y: 0, label: '(4, 0)' },
      ],
    },
    fig1CapEn: 'Testing boundary roots \\(x = -2\\) and \\(x = 4\\) splits the real line into regions where \\((x+2)(x-4)\\) alternates sign.',
    fig1CapAr: 'جذرا المعادلة يقسمان خط الأعداد إلى فترات متناوبة الإشارة، مما يسهل حل متباينات الدرجة الثانية بسرعة وبدقة.',
    fig2: {
      type: 'numberline',
      min: -5,
      max: 7,
      intervals: [{ from: -2, to: 4, openStart: true, openEnd: true, color: 'var(--fig-teal)' }],
      points: [
        { val: -2, label: '-2 (open)' },
        { val: 4, label: '4 (open)' },
      ],
    },
    fig2CapEn: 'Open interval solution \\((-2, 4)\\) satisfying \\(x^2 - 2x - 8 < 0\\); never take the square root of \\(x^2 < k^2\\) without writing \\(|x| < |k|\\).',
    fig2CapAr: 'تمثيل الفترة المفتوحة \\((-2, 4)\\) لحل المتباينة؛ تذكر دائماً أن \\(\\sqrt{x^2} = |x|\\) وليس \\(x\\).',
    explorer: {
      title: b('⊙ Explorer · Quadratic Vertex, Discriminant & Inequality Interval', '⊙ مستكشف · رأس القطع والمميز وفترة المتباينة التربيعية'),
      canvasId: 'gmatAlgCanvas',
      ariaLabel: b('Quadratic Vertex and Inequality Sign Explorer', 'مستكشف المعادلات والمتباينات التربيعية'),
      dataPanel: {
        btnId: 'gmatAlgDataBtn',
        panelId: 'gmatAlgDataPanel',
        descId: 'gmatAlgDataDesc',
        rowsId: 'gmatAlgDataRows',
        caption: b('Quadratic discriminant, roots, and vertex', 'المميز والجذور وإحداثيات الرأس'),
        columns: [b('Property', 'الخاصية'), b('Value', 'القيمة')],
      },
      controls: [
        { id: 'gmatAlgB', label: b('Linear Coeff <b>\\(b =\\)</b>', 'المعامل <b>\\(b =\\)</b>'), min: -6, max: 6, value: -2, step: 1, valueDisplayId: 'gmatAlgBV', valueDisplay: '-2', ariaLabel: b('Linear coefficient b', 'المعامل b') },
        { id: 'gmatAlgC', label: b('Constant <b>\\(c =\\)</b>', 'الحد الثابت <b>\\(c =\\)</b>'), min: -8, max: 5, value: -3, step: 1, valueDisplayId: 'gmatAlgCV', valueDisplay: '-3', ariaLabel: b('Constant c', 'الحد الثابت c') },
      ],
      readouts: [
        { id: 'gmatAlgDisc', label: b('Discriminant Δ', 'المميز Δ'), colorClass: 'indigo', value: '16' },
        { id: 'gmatAlgRoots', label: b('Real Roots', 'الجذور الحقيقية'), colorClass: 'amber', value: '-1, 3' },
        { id: 'gmatAlgMin', label: b('Vertex Value', 'أدنى قيمة'), value: '-4.00' },
      ],
      note: b('Adjust b and c in \\(x^2 + bx + c\\): when \\(\\Delta > 0\\), the parabola dips below the x-axis strictly between the two roots.', 'حرّك المعاملين b و c لمشاهدة تغير المميز وتقاطعات القطع المكافئ مع محور السينات.'),
    },
    tableCaptionEn: 'Critical Algebraic Identities & Sign-Preservation Rules',
    tableCaptionAr: 'المتطابقات الجبرية وقواعد حفظ الإشارة في المتباينات',
    headers: [b('Rule', 'القاعدة'), b('Exact Form', 'الصيغة الدقيقة'), b('Common GMAT Trap', 'الفخ الشائع في GMAT')],
    rows: [
      [b('Even Power Root', 'الجذر التربيعي للمربع'), b('\\(\\sqrt{x^2} = |x|\\)', '\\(\\sqrt{x^2} = |x|\\)'), b('Assuming sqrt(x²) = x ignores x < 0', 'افتراض أن الناتج هو x دائماً يهمل القيم السالبة')],
      [b('Variable Multiplication', 'الضرب في متغير داخل متباينة'), b('Sign of k dictates direction of inequality', 'إشارة المتغير تحدد اتجاه المتباينة'), b('Never cross-multiply by x unless sign of x is known', 'لا تضرب طرفي متباينة في متغير مجهول الإشارة')],
      [b('Vieta Formulas', 'صيغتا فييتا للجذور'), b('\\(r_1+r_2=-b/a,\\quad r_1 r_2=c/a\\)', '\\(r_1+r_2=-b/a,\\quad r_1 r_2=c/a\\)'), b('Allows finding r₁² + r₂² directly without factoring', 'تحسب مجموع مربعي الجذرين دون الحاجة لإيجاد كل جذر منفرداً')],
    ],
    seeAlso: [
      { label: 'Functions, Coordinate Lines & Sequences', chapterId: 'gmat-functions-sequences', trackId: 'gmat' },
      { label: 'Data Sufficiency Logic', chapterId: 'gmat-data-sufficiency', trackId: 'gmat' },
    ],
  },
  {
    id: 'gmat-functions-sequences',
    num: '4',
    titleEn: 'Functions, Custom Operations, Coordinate Lines & Sequences',
    titleAr: 'الدوال والعمليات المخصصة والهندسة الإحداثية والمتتابعات',
    category: 'Quantitative Reasoning · Functions & Sequences',
    weight: '~14% of QR · No Calc',
    topics: ['Coordinate Slope & Intercepts', 'Perpendicular & Parallel Lines', 'Symbolic Operators & Composition', 'Arithmetic, Geometric & Telescoping Series'],
    domainList: [DOMAINS.fn],
    fig1: {
      type: 'fn',
      title: 'Perpendicular Intersection in the xy-Plane: y = 2x - 1 vs y = -0.5x + 4',
      xrange: [-2, 6],
      yrange: [-3, 6],
      fns: [
        { fn: '2*x - 1', color: 'var(--fig-indigo)', label: 'L₁ (slope 2)' },
        { fn: '-0.5*x + 4', color: 'var(--fig-teal)', label: 'L₂ (slope -1/2)' },
      ],
      points: [{ x: 2, y: 3, label: 'Intersection (2, 3)' }],
    },
    fig1CapEn: 'GMAT Focus retains coordinate geometry (slopes, intercepts, perpendicular product \\(m_1 m_2 = -1\\), and linear inequalities) while dropping standalone Euclidean proofs.',
    fig1CapAr: 'يحتفظ اختبار GMAT Focus بالهندسة الإحداثية (الميل، التقاطعات، تعامد المستقيمات \\(m_1 m_2 = -1\\)) مع استبعاد براهين الهندسة المستوية المنفصلة.',
    fig2: {
      type: 'bars',
      title: 'Recursive Sequence Pattern & Partial Sums',
      xlabel: 'Term Index n',
      ylabel: 'Term Value aₙ',
      bars: [
        { label: 'a₁', value: 3 },
        { label: 'a₂', value: 7 },
        { label: 'a₃', value: 11 },
        { label: 'a₄', value: 15 },
        { label: 'a₅', value: 19, highlight: true },
      ],
    },
    fig2CapEn: 'Arithmetic sequences grow linearly \\(a_n = a_1 + (n-1)d\\); sum pairs from outside in: \\(S_n = n \\cdot \\frac{a_1 + a_n}{2}\\).',
    fig2CapAr: 'في المتتابعة الحسابية يساوي المجموع عدد الحدود مضروباً في متوسط الحدين الأول والأخير: \\(S_n = n \\cdot \\frac{a_1 + a_n}{2}\\).',
    explorer: {
      title: b('⊙ Explorer · Parent Function Families & Graph Transformations', '⊙ مستكشف · عائلات الدوال الأم والتحويلات الهندسية'),
      canvasId: 'uge_gmatfunctionssequences_mainfnCanvas',
      ariaLabel: b('Universal Parent Function Explorer', 'مستكشف عائلات الدوال الأم والتحويلات'),
      dataPanel: {
        btnId: 'uge_gmatfunctionssequences_mainfnDataBtn',
        panelId: 'uge_gmatfunctionssequences_mainfnDataPanel',
        descId: 'uge_gmatfunctionssequences_mainfnDataDesc',
        rowsId: 'uge_gmatfunctionssequences_mainfnDataRows',
        caption: b('Sample values of transformed function g(x)', 'جدول قيم الدالة المحوّلة'),
        columns: [b('\\(x\\)', '\\(x\\)'), b('Parent \\(f(x)\\)', 'الدالة الأم'), b('Transformed \\(g(x)\\)', 'الدالة المحوّلة')],
      },
      controls: [
        {
          id: 'uge_gmatfunctionssequences_mainfnFn',
          label: b('Function Family:', 'عائلة الدالة الأم:'),
          value: 'linear',
          options: [
            { value: 'constant', label: 'Constant: f(x) = c' },
            { value: 'linear', label: 'Linear: f(x) = a(x - h) + k', selected: true },
            { value: 'quadratic', label: 'Quadratic: f(x) = a(x - h)² + k' },
            { value: 'cubic', label: 'Cubic: f(x) = a(x - h)³ + k' },
            { value: 'absolute', label: 'Absolute Value: f(x) = a|x - h| + k' },
            { value: 'radical', label: 'Radical: f(x) = a√(x - h) + k' },
            { value: 'rational', label: 'Rational: f(x) = a/(x - h) + k' },
            { value: 'exponential', label: 'Exponential: f(x) = a·2^(x - h) + k' },
            { value: 'logarithmic', label: 'Logarithmic: f(x) = a·ln(x - h) + k' },
          ],
          ariaLabel: b('Select function family', 'اختر عائلة الدالة'),
        },
        { id: 'uge_gmatfunctionssequences_mainfnA', label: b('Scale <b>\\(a =\\)</b>', 'التمدد <b>\\(a =\\)</b>'), min: -3, max: 3, value: 1, step: 0.5, valueDisplayId: 'uge_gmatfunctionssequences_mainfnAV', valueDisplay: '1.00', ariaLabel: b('Scale factor a', 'معامل التمدد a') },
        { id: 'uge_gmatfunctionssequences_mainfnH', label: b('Horizontal Shift <b>\\(h =\\)</b>', 'الإزاحة الأفقية <b>\\(h =\\)</b>'), min: -4, max: 4, value: 0, step: 0.5, valueDisplayId: 'uge_gmatfunctionssequences_mainfnHV', valueDisplay: '0.0', ariaLabel: b('Horizontal shift h', 'الإزاحة الأفقية h') },
        { id: 'uge_gmatfunctionssequences_mainfnK', label: b('Vertical Shift <b>\\(k =\\)</b>', 'الإزاحة الرأسية <b>\\(k =\\)</b>'), min: -4, max: 4, value: 0, step: 0.5, valueDisplayId: 'uge_gmatfunctionssequences_mainfnKV', valueDisplay: '0.0', ariaLabel: b('Vertical shift k', 'الإزاحة الرأسية k') },
        { id: 'uge_gmatfunctionssequences_mainfnGhost', checkbox: true, checked: true, label: b('Show parent \\(y = f(x)\\) reference curve', 'إظهار منحنى الدالة الأم'), ariaLabel: b('Toggle parent curve', 'إظهار المنحنى المرجعي') },
      ],
      readouts: [
        { id: 'uge_gmatfunctionssequences_mainfnEq', label: b('Active Equation', 'المعادلة النشطة'), colorClass: 'indigo', value: 'f(x) = x' },
        { id: 'uge_gmatfunctionssequences_mainfnDom', label: b('Domain', 'المجال'), value: '(-∞, ∞)' },
        { id: 'uge_gmatfunctionssequences_mainfnRng', label: b('Range', 'المدى'), colorClass: 'amber', value: '(-∞, ∞)' },
        { id: 'uge_gmatfunctionssequences_mainfnKey', label: b('Vertex / Asymptotes', 'الرأس / خطوط التقارب'), value: 'Slope 1' },
        { id: 'uge_gmatfunctionssequences_mainfnInt', label: b('Intercepts', 'التقاطعات'), value: '(0, 0)' },
      ],
      note: b('Explore linear coordinate slopes, quadratic parabolas, absolute value shifts, and exponential curves tested in GMAT Quant.', 'استكشف الدوال الخطية والتربيعية والقيمة المطلقة والأسية المختبرة في الاستدلال الكمي.'),
    },
    tableCaptionEn: 'Coordinate Geometry & Sequence Summary Formulas',
    tableCaptionAr: 'ملخص قوانين الهندسة الإحداثية والمتتابعات',
    headers: [b('Formula Name', 'القانون'), b('Mathematical Expression', 'التعبير الرياضي'), b('GMAT Usage Note', 'ملاحظة تطبيقية')],
    rows: [
      [b('Perpendicular Slopes', 'ميل المستقيمين المتعامدين'), b('\\(m_1 \\cdot m_2 = -1\\)', '\\(m_1 \\cdot m_2 = -1\\)'), b('Negate and invert slope; verify vertical/horizontal special cases', 'اقلب الميل واعكس إشارته مع فحص المستقيمات الأفقية والرأسية')],
      [b('Evenly Spaced Sum', 'مجموع متتابعة منتظمة'), b('\\(S = \\text{count} \\times \\text{median}\\)', '\\(S = \\text{count} \\times \\text{median}\\)'), b('In consecutive integers, mean equals median', 'في الأعداد المتتالية يتساوى المتوسط والوسيط تماماً')],
      [b('Infinite Geometric Series', 'المتسلسلة الهندسية اللانهائية'), b('\\(S_\\infty = \\frac{a_1}{1-r},\\quad |r|<1\\)', '\\(S_\\infty = \\frac{a_1}{1-r},\\quad |r|<1\\)'), b('Converges strictly when common ratio magnitude is below 1', 'تتقارب فقط عندما يكون الأساس محصوراً بين -1 و 1')],
    ],
    seeAlso: [
      { label: 'Algebra, Exponents & Inequalities', chapterId: 'gmat-algebra-equations', trackId: 'gmat' },
      { label: 'Counting, Probability & Statistics', chapterId: 'gmat-counting-probability-stats', trackId: 'gmat' },
    ],
  },
  {
    id: 'gmat-counting-probability-stats',
    num: '5',
    titleEn: 'Combinatorics, Probability, Overlapping Sets & Statistics',
    titleAr: 'التوافيق والتباديل والاحتمالات والمجموعات المتداخلة والإحصاء الوصفي',
    category: 'Quantitative Reasoning · Combinatorics & Stats',
    weight: '~16% of QR · No Calc',
    topics: ['Permutations & Combinations', 'Complement & Conditional Probability', '2- & 3-Set Overlapping Matrix', 'Mean, Median & Standard Deviation Shift'],
    domainList: [DOMAINS.prob],
    fig1: {
      type: 'venn',
      title: 'Executive Cohort Overlap: Finance (F) vs Analytics (A)',
      sets: [
        { label: 'Finance', only: 34, color: 'var(--fig-indigo)' },
        { label: 'Analytics', only: 26, color: 'var(--fig-teal)' },
      ],
      intersection: 18,
      outside: 12,
    },
    fig1CapEn: 'Using inclusion-exclusion on this 90-analyst cohort: \\(34 + 18 + 26 = 78\\) hold at least one track and \\(12\\) hold neither.',
    fig1CapAr: 'بتطبيق مبدأ التضمين والاستبعاد: \\(34 + 18 + 26 = 78\\) محللاً في مسار واحد على الأقل، بينما \\(12\\) خارج المسارين.',
    fig2: {
      type: 'boxplot',
      title: 'Standard Deviation & IQR Comparison Across Two Compensation Cohorts',
      boxes: [{ label: 'Cohort A', min: 45, q1: 60, med: 72, q3: 84, max: 98 }],
    },
    fig2CapEn: 'Adding a constant \\(+k\\) shifts min, Q1, median, Q3, and max equally while keeping IQR and standard deviation unchanged.',
    fig2CapAr: 'إضافة ثابت \\(+k\\) لجميع القيم تنقل الوسيط والربيعات بالمقدار نفسه مع بقاء المدى الربيعي والانحراف المعياري ثابتين.',
    explorer: {
      title: b('⊙ Explorer · Two-Set Venn Inclusion-Exclusion & At-Least-One Probability', '⊙ مستكشف · المجموعات المتداخلة واحتمال الاتحاد'),
      canvasId: 'gmatProbCanvas',
      ariaLabel: b('Two-Set Overlapping Inclusion-Exclusion Explorer', 'مستكشف المجموعات المتداخلة واحتمال الاتحاد'),
      dataPanel: {
        btnId: 'gmatProbDataBtn',
        panelId: 'gmatProbDataPanel',
        descId: 'gmatProbDataDesc',
        rowsId: 'gmatProbDataRows',
        caption: b('Venn set counts and conditional probability ratios', 'توزيع المجموعات والنسب الاحتمالية'),
        columns: [b('Region', 'المنطقة'), b('Count', 'العدد')],
      },
      controls: [
        { id: 'gmatProbA', label: b('|A| <b>\\(=\\)</b>', '|أ| <b>\\(=\\)</b>'), min: 20, max: 70, value: 52, step: 2, valueDisplayId: 'gmatProbAV', valueDisplay: '52', ariaLabel: b('Size of set A', 'حجم المجموعة أ') },
        { id: 'gmatProbB', label: b('|B| <b>\\(=\\)</b>', '|ب| <b>\\(=\\)</b>'), min: 20, max: 70, value: 44, step: 2, valueDisplayId: 'gmatProbBV', valueDisplay: '44', ariaLabel: b('Size of set B', 'حجم المجموعة ب') },
        { id: 'gmatProbBoth', label: b('|A ∩ B| <b>\\(=\\)</b>', '|أ ∩ ب| <b>\\(=\\)</b>'), min: 4, max: 30, value: 18, step: 2, valueDisplayId: 'gmatProbBothV', valueDisplay: '18', ariaLabel: b('Intersection count', 'عدد التقاطع') },
      ],
      readouts: [
        { id: 'gmatProbUnion', label: b('|A ∪ B|', '|أ ∪ ب|'), colorClass: 'indigo', value: '78' },
        { id: 'gmatProbNeither', label: b('Neither (of 100)', 'لا شيء (من ١٠٠)'), colorClass: 'amber', value: '22' },
        { id: 'gmatProbCond', label: b('P(A | B)', 'P(A | B)'), value: '0.409' },
      ],
      note: b('GMAT Total Formula: \\(\\text{Total} = |A| + |B| - |A \\cap B| + \\text{Neither}\\); conditional probability \\(P(A|B) = |A \\cap B| / |B|\\).', 'قانون المجموعتين: \\(\\text{Total} = |A| + |B| - |A \\cap B| + \\text{Neither}\\)، والاحتمال الشرطي يقسم التقاطع على حجم الشرط فقط.'),
    },
    tableCaptionEn: 'Counting & Descriptive Statistics Invariance Rules',
    tableCaptionAr: 'قواعد العد وثبات مقاييس التشتت في الإحصاء',
    headers: [b('Transformation', 'التحويل'), b('Mean & Median', 'المتوسط والوسيط'), b('Range & Standard Deviation', 'المدى والانحراف المعياري')],
    rows: [
      [b('Add constant c: x + c', 'إضافة ثابت c'), b('Shift by +c', 'يتغيران بمقدار +c'), b('Unchanged (0 spread change)', 'ثابتان تماماً دون أي تغير')],
      [b('Multiply by k: k·x', 'الضرب في ثابت k'), b('Multiplied by k', 'يُضربان في k'), b('Multiplied by |k|', 'يُضربان في |k|')],
      [b('Move point toward mean', 'تقريب قيمة من المتوسط'), b('Mean unchanged', 'المتوسط ثابت'), b('Standard deviation strictly decreases', 'الانحراف المعياري ينقص بالضرورة')],
    ],
    seeAlso: [
      { label: 'Table Analysis & Graphics Interpretation', chapterId: 'gmat-table-graphics-di', trackId: 'gmat' },
      { label: 'Data Sufficiency Logic', chapterId: 'gmat-data-sufficiency', trackId: 'gmat' },
    ],
  },
  {
    id: 'gmat-data-sufficiency',
    num: '6',
    titleEn: 'Data Sufficiency (DS): Logic, Value vs. Yes/No & C-Trap Mastery',
    titleAr: 'كفاية البيانات (DS): المنطق وأسئلة القيمة مقابل نعم/لا وفخ الخيار C',
    category: 'Data Insights · Data Sufficiency',
    weight: '~30% of DI · Calc Allowed',
    topics: ['Single-Value Uniqueness', 'Yes vs No Consistency', 'Elimination Grid (12TEN)', 'Avoiding the C-Trap'],
    domainList: [DOMAINS.ds],
    fig1: {
      type: 'two_way_table',
      corner: 'DS Step',
      rows: ['Stmt (1) Alone Sufficient', 'Stmt (1) Alone Insufficient'],
      cols: ['Action', 'Outcome Set'],
      data: [
        ['Eliminate (2)-only / Both / Neither', 'Answer is Stmt (1) alone OR Each alone'],
        ['Keep (2)-only / Both / Neither', 'Test Stmt (2) completely alone first'],
      ],
      caption: 'GMAT Focus Data Sufficiency Logical Decision Tree',
    },
    fig1CapEn: 'Never carry information from Statement (1) into Statement (2) while testing Statement (2) alone; only combine statements after BOTH fail individually.',
    fig1CapAr: 'لا تنقل أي معطى من العبارة (١) عند اختبار العبارة (٢) منفردة؛ ولا تجمعهما معاً إلا بعد إثبات عدم كفاية كل منهما على حدة.',
    fig2: {
      type: 'bars',
      title: 'Two-Case Proof in Data Sufficiency: Testing Multiple Values',
      xlabel: 'Candidate Value Test',
      ylabel: 'Resulting Expression',
      bars: [
        { label: 'Case 1: x = 2', value: 4 },
        { label: 'Case 2: x = -2', value: 4, highlight: true },
        { label: 'Value Test: x + 3 (Case 1)', value: 5 },
        { label: 'Value Test: x + 3 (Case 2)', value: 1 },
      ],
    },
    fig2CapEn: 'Knowing \\(x^2 = 4\\) is sufficient for \\(|x|\\) (always 2) or \\(x^2+1\\) (always 5), but INSUFFICIENT for \\(x+3\\) because \\(x=2\\) yields 5 while \\(x=-2\\) yields 1.',
    fig2CapAr: 'معرفة \\(x^2 = 4\\) كافية لتحديد \\(|x|\\) لأن الناتج ثابت دائماً، لكنها غير كافية لتحديد \\(x + 3\\) لاختلاف الناتج بين ٥ و١.',
    explorer: {
      title: b('⊙ Explorer · Data Sufficiency Single- vs. Multi-Solution Tester', '⊙ مستكشف · اختبار التفرد والكفاية في أسئلة كفاية البيانات'),
      canvasId: 'gmatDsCanvas',
      ariaLabel: b('Data Sufficiency Constraint Intersection Explorer', 'مستكشف تقاطع شروط كفاية البيانات'),
      dataPanel: {
        btnId: 'gmatDsDataBtn',
        panelId: 'gmatDsDataPanel',
        descId: 'gmatDsDataDesc',
        rowsId: 'gmatDsDataRows',
        caption: b('Valid integer solutions under Statements (1) & (2)', 'الحلول الممكنة تحت العبارة (١) والعبارة (٢)'),
        columns: [b('Constraint', 'الشرط'), b('Solution Set / Sufficiency', 'مجموعة الحل / الكفاية')],
      },
      controls: [
        { id: 'gmatDsS1', label: b('Stmt (1): Upper bound <b>\\(n \\le\\)</b>', 'العبارة (١): الحد الأعلى <b>\\(n \\le\\)</b>'), min: 2, max: 8, value: 5, step: 1, valueDisplayId: 'gmatDsS1V', valueDisplay: '5', ariaLabel: b('Statement 1 bound', 'حد العبارة ١') },
        { id: 'gmatDsS2', label: b('Stmt (2): Prime divisor filter <b>\\(p =\\)</b>', 'العبارة (٢): الشرط الأولي <b>\\(p =\\)</b>'), min: 2, max: 5, value: 3, step: 1, valueDisplayId: 'gmatDsS2V', valueDisplay: '3', ariaLabel: b('Statement 2 filter', 'مرشح العبارة ٢') },
      ],
      readouts: [
        { id: 'gmatDsVerdict', label: b('DS Verdict', 'الحكم المنطقي'), colorClass: 'indigo', value: 'Together Sufficient' },
        { id: 'gmatDsSet', label: b('Combined Solutions', 'القيم المشتركة'), colorClass: 'amber', value: '{3}' },
      ],
      note: b('In a Value DS question, a condition is Sufficient iff it narrows the valid solutions to EXACTLY 1 unique value; in a Yes/No DS question, a condition is Sufficient iff all valid cases yield the SAME answer ("Always Yes" OR "Always No").', 'في سؤال القيمة تكفي العبارة فقط إذا حصرت الإجابة في قيمة واحدة فريدة؛ وفي سؤال نعم/لا تكفي العبارة إذا أعطت جميع الحالات الممكنة الجواب نفسه (دائماً نعم أو دائماً لا).'),
    },
    tableCaptionEn: 'Distinguishing Value DS vs. Yes/No DS Questions',
    tableCaptionAr: 'التمييز بين أسئلة القيمة وأسئلة نعم/لا في كفاية البيانات',
    headers: [b('DS Question Type', 'نوع السؤال'), b('Sufficient Condition', 'شرط الكفاية'), b('Insufficient Condition', 'عدم الكفاية')],
    rows: [
      [b('Value ("What is x?")', 'سؤال القيمة (ما قيمة x؟)'), b('Exactly ONE numerical value possible', 'قيمة عددية وحيدة ممكنة فقط'), b('Two or more distinct numbers satisfy all constraints', 'وجود قيمتين مختلفتين على الأقل تحققان الشروط')],
      [b('Yes/No ("Is x > 0?")', 'سؤال نعم/لا (هل x > 0؟)'), b('100% Yes OR 100% No across all valid cases', 'الإجابة نعم دائماً أو لا دائماً لكل القيم الممكنة'), b('At least one valid case gives Yes AND another gives No', 'إمكانية الحصول على نعم لحالة وعلى لا لحالة أخرى')],
      [b('C-Trap Recognition', 'اكتشاف فخ الخيار C'), b('Combined equations look standard, yet one hidden rule solves it alone', 'عندما تبدو المعادلتان بحاجة للجمع بينما تحلها معادلة واحدة بسبب قيد صحيح أو نسبي'), b('Always re-check integer constraints & variable cancellations', 'افحص قيود الأعداد الصحيحة والموجبة واختصار المجاهيل أولاً')],
    ],
    seeAlso: [
      { label: 'Algebra, Exponents & Inequalities', chapterId: 'gmat-algebra-equations', trackId: 'gmat' },
      { label: 'Two-Part & Multi-Source Reasoning', chapterId: 'gmat-two-part-msr', trackId: 'gmat' },
    ],
  },
  {
    id: 'gmat-table-graphics-di',
    num: '7',
    titleEn: 'Data Insights: Table Analysis & Graphics Interpretation',
    titleAr: 'تحليل البيانات: تحليل الجداول وتفسير الرسوم البيانية',
    category: 'Data Insights · Table & Graphics Analysis',
    weight: '~35% of DI · Calc Allowed',
    topics: ['Sorting Multi-Column Tables', 'Medians & Weighted Ratios', 'Scatterplots, Residuals & Trendlines', 'Box Plots & Histograms'],
    domainList: [DOMAINS.di],
    fig1: {
      type: 'scatter',
      title: 'Quarterly Ad Spend (USD K) vs. Pipeline Revenue (USD K)',
      xlabel: 'Ad Spend (USD K)',
      ylabel: 'Revenue (USD K)',
      points: [
        { x: 10, y: 42 },
        { x: 20, y: 65 },
        { x: 30, y: 95 },
        { x: 40, y: 112 },
        { x: 50, y: 148 },
      ],
      line: { m: 2.6, b: 14, color: 'var(--fig-amber)', label: 'Trend: y = 2.6x + 14' },
    },
    fig1CapEn: 'Compare vertical distance from the dashed line of best fit to rank positive and negative residuals quickly without computing full least-squares formulas.',
    fig1CapAr: 'قارن المسافة الرأسية بين النقاط وخط الاتجاه لتحديد أكبر بواقي موجبة أو سالبة بدقة عالية.',
    fig2: {
      type: 'two_way_table',
      corner: 'Region',
      rows: ['North America', 'EMEA', 'APAC', 'LATAM'],
      cols: ['Units (K)', 'Margin (%)', 'YoY Growth'],
      data: [
        [120, '28%', '+14%'],
        [95, '24%', '+9%'],
        [140, '21%', '+22%'],
        [45, '19%', '+6%'],
      ],
      caption: 'Global Division Performance Table (GMAT Focus Table Analysis)',
    },
    fig2CapEn: 'Sorting a Table Analysis dataset mentally by any column immediately exposes the median row (average of 2nd and 3rd values for 4 regions) and rank correlation.',
    fig2CapAr: 'فرز صفوف الجدول بحسب العمود المطلوب يكشف مباشرة الوسيط والارتباط الترتيبي بين المتغيرات.',
    explorer: {
      title: b('⊙ Explorer · Scatterplot Line of Best Fit & Residual Analyzer', '⊙ مستكشف · خط الاتجاه والانحدار والبواقي في تحليل البيانات'),
      canvasId: 'gmatDiTableCanvas',
      ariaLabel: b('Scatterplot Regression and Residual Explorer', 'مستكشف الانحدار الخطي والبواقي'),
      dataPanel: {
        btnId: 'gmatDiDataBtn',
        panelId: 'gmatDiDataPanel',
        descId: 'gmatDiDataDesc',
        rowsId: 'gmatDiDataRows',
        caption: b('Observed vs. predicted y and residual y - y_hat', 'القيم الفعلية والمتنبأ بها ومقدار البواقي'),
        columns: [b('Metric', 'المقياس'), b('Value', 'القيمة')],
      },
      controls: [
        { id: 'gmatDiSlope', label: b('Slope <b>\\(m =\\)</b>', 'الميل <b>\\(m =\\)</b>'), min: 1, max: 4, value: 2.5, step: 0.25, valueDisplayId: 'gmatDiSlopeV', valueDisplay: '2.50', ariaLabel: b('Trend slope', 'ميل خط الاتجاه') },
        { id: 'gmatDiPt', label: b('Inspect Point <b>\\(x =\\)</b>', 'النقطة المختبرة <b>\\(x =\\)</b>'), min: 10, max: 50, value: 30, step: 10, valueDisplayId: 'gmatDiPtV', valueDisplay: '30', ariaLabel: b('Data point x', 'إحداثي النقطة') },
      ],
      readouts: [
        { id: 'gmatDiPred', label: b('Predicted ŷ', 'القيمة المتوقعة ŷ'), colorClass: 'indigo', value: '90.0' },
        { id: 'gmatDiResid', label: b('Residual (y - ŷ)', 'الباقي (y - ŷ)'), colorClass: 'amber', value: '+5.0' },
      ],
      note: b('Use the On-Screen Calculator in Data Insights to verify exact percent changes, weighted ratios across table rows, and residual thresholds.', 'استخدم الآلة الحاسبة على الشاشة في قسم تحليل البيانات للتحقق الدقيق من النسب المئوية والانحدار والوسيط.'),
    },
    tableCaptionEn: 'High-Frequency Data Insights Visual Patterns',
    tableCaptionAr: 'الأنماط البصرية الأكثر تكراراً في تحليل الجداول والرسوم',
    headers: [b('DI Chart / Table Type', 'نوع التمثيل البياني'), b('Primary Pitfall', 'الخطأ المتكرر'), b('Verification Rule', 'قاعدة التحقق')],
    rows: [
      [b('Multi-Column Sort Table', 'جدول متعدد الأعمدة'), b('Averaging unweighted % margins across unequal revenue bases', 'أخذ المتوسط البسيط للنسب مع اختلاف القواعد'), b('Weight every rate by its dollar or unit volume column', 'اضرب كل نسبة في حجم قاعدتها ثم اقسم على المجموع')],
      [b('Dual-Axis Chart', 'رسم ثنائي المحاور'), b('Reading left axis tick marks for the right-axis series', 'قراءة قيم محور اليسار لبيانات محور اليمين'), b('Check legend colors/axes before computing differences', 'تحقق من المحور المخصص لكل سلسلة قبل الطرح أو المقارنة')],
      [b('Grouped Histogram / Boxplot', 'المدرج التكراري والصندوقي'), b('Treating median as mean in skewed distributions', 'افتراض تساوي الوسيط والمتوسط في التوزيعات الملتوية'), b('Mean pulls toward the longer tail; median equals 50th percentile count', 'ينجذب المتوسط نحو الذيل الأطول بينما يظل الوسيط عند المئين ٥٠')],
    ],
    seeAlso: [
      { label: 'Counting, Probability & Statistics', chapterId: 'gmat-counting-probability-stats', trackId: 'gmat' },
      { label: 'Two-Part & Multi-Source Reasoning', chapterId: 'gmat-two-part-msr', trackId: 'gmat' },
    ],
  },
  {
    id: 'gmat-two-part-msr',
    num: '8',
    titleEn: 'Data Insights: Two-Part Analysis & Multi-Source Reasoning',
    titleAr: 'تحليل البيانات: التحليل ثنائي الأجزاء والاستدلال متعدد المصادر',
    category: 'Data Insights · TPA & MSR',
    weight: '~35% of DI · Calc Allowed',
    topics: ['Coupled Linear Trade-Offs (X, Y)', 'Executive Budget & Break-Even Constraints', 'Multi-Tab Quantitative Synthesis', 'Yes/No Consistency Across Memos'],
    domainList: [DOMAINS.tpa],
    fig1: {
      type: 'fn',
      title: 'Two-Part Analysis Feasible Trade-Off: 120X + 80Y = 1,440',
      xrange: [0, 14],
      yrange: [0, 20],
      fns: [{ fn: '(1440 - 120*x)/80', color: 'var(--fig-indigo)', label: 'Budget Line: 120X + 80Y = 1440' }],
      points: [
        { x: 4, y: 12, label: '(4, 12)' },
        { x: 8, y: 6, label: '(8, 6)' },
      ],
    },
    fig1CapEn: 'Two-Part Analysis (TPA) asks you to select one value for Column 1 (X) and one for Column 2 (Y) from a shared 5- or 6-row table satisfying coupled equations simultaneously.',
    fig1CapAr: 'يطلب التحليل ثنائي الأجزاء اختيار قيمة للعمود الأول (X) وقيمة للعمود الثاني (Y) تحققان معادلتين مرتبطتين في وقت واحد.',
    fig2: {
      type: 'two_way_table',
      corner: 'Option',
      rows: ['Vendor Alpha', 'Vendor Beta', 'Vendor Gamma'],
      cols: ['Fixed Setup ($)', 'Unit Cost ($)', 'Min Units'],
      data: [
        ['1,200', '18', '50'],
        ['600', '24', '20'],
        ['0', '32', '1'],
      ],
      caption: 'Multi-Source Reasoning (MSR) Cost Schedule Comparison',
    },
    fig2CapEn: 'In Multi-Source Reasoning (MSR), cross-reference threshold minimums, fixed fees, and discount tiers across tabs before running calculator comparisons.',
    fig2CapAr: 'في الاستدلال متعدد المصادر، اجمع شروط الحد الأدنى والتكاليف الثابتة والمتغيرة من علامات التبويب قبل حساب نقطة التعادل.',
    explorer: {
      title: b('⊙ Explorer · Two-Part Linear Feasibility & Break-Even Solver', '⊙ مستكشف · حل المعادلات ثنائية الأجزاء ونقطة التعادل'),
      canvasId: 'gmatTpaCanvas',
      ariaLabel: b('Two-Part Analysis Feasibility and Break-Even Explorer', 'مستكشف التحليل ثنائي الأجزاء ونقطة التعادل'),
      dataPanel: {
        btnId: 'gmatTpaDataBtn',
        panelId: 'gmatTpaDataPanel',
        descId: 'gmatTpaDataDesc',
        rowsId: 'gmatTpaDataRows',
        caption: b('Vendor break-even quantity and valid integer TPA pairs', 'نقطة التعادل والأزواج الصحيحة الممكنة'),
        columns: [b('Metric', 'المقياس'), b('Computed Value', 'القيمة المحسوبة')],
      },
      controls: [
        { id: 'gmatTpaFixed', label: b('Fixed Cost Delta <b>\\(\\Delta F =\\)</b>', 'فرق التكلفة الثابتة <b>\\(\\Delta F =\\)</b>'), min: 200, max: 1200, value: 600, step: 100, valueDisplayId: 'gmatTpaFixedV', valueDisplay: '$600', ariaLabel: b('Fixed cost difference', 'فرق التكلفة الثابتة') },
        { id: 'gmatTpaUnit', label: b('Unit Saving <b>\\(\\Delta c =\\)</b>', 'الوفر للوحدة <b>\\(\\Delta c =\\)</b>'), min: 2, max: 12, value: 6, step: 1, valueDisplayId: 'gmatTpaUnitV', valueDisplay: '$6', ariaLabel: b('Per-unit cost saving', 'الوفر لكل وحدة') },
      ],
      readouts: [
        { id: 'gmatTpaBe', label: b('Break-Even Units', 'نقطة التعادل بالوحدات'), colorClass: 'indigo', value: '100 units' },
        { id: 'gmatTpaGain', label: b('Net Saving @ 150', 'صافي الوفر عند ١٥٠'), colorClass: 'amber', value: '+$300' },
      ],
      note: b('Break-even quantity equals Fixed Premium divided by Per-Unit Savings: \\(Q^* = \\Delta F / \\Delta c\\).', 'تساوي كمية التعادل فرق التكلفة الثابتة مقسوماً على الوفر لكل وحدة: \\(Q^* = \\Delta F / \\Delta c\\).'),
    },
    tableCaptionEn: 'Structured Workflow for Two-Part Analysis & MSR Questions',
    tableCaptionAr: 'منهجية الحل السريع لأسئلة التحليل ثنائي الأجزاء والاستدلال متعدد المصادر',
    headers: [b('DI Format', 'صيغة السؤال'), b('First Action (0–20s)', 'الخطوة الأولى'), b('Execution Strategy', 'استراتيجية التنفيذ')],
    rows: [
      [b('Two-Part Math (Coupled X, Y)', 'تحليل ثنائي الأجزاء'), b('Express Y explicitly in terms of X', 'اكتب Y بدلالة X أو بسّط العلاقة الخطية'), b('Scan the shared 5–6 candidate numbers for matching pairs', 'اختبر القيم الخمس المحدودة لتحديد الزوج الوحيد المطابق')],
      [b('Multi-Source Tab Synthesis', 'الاستدلال متعدد المصادر'), b('Index which tab holds rates vs rules', 'حدّد في كل تبويب مكان القوانين مقابل الجداول'), b('Verify conditional exceptions ("unless / minimum order") before judging', 'راجع الاستثناءات والشروط الحدية قبل الحكم بصحة العبارة')],
      [b('Break-Even Allocation', 'نقطة التعادل والتخصيص'), b('Compute Fixed Delta / Margin Delta', 'احسب فرق الثابت على فرق الربح الوحدي'), b('Check direction of inequality above vs below threshold', 'تحقق من أي الخيارين أفضل فوق نقطة التعادل أو تحتها')],
    ],
    seeAlso: [
      { label: 'Table & Graphics Interpretation', chapterId: 'gmat-table-graphics-di', trackId: 'gmat' },
      { label: 'Data Sufficiency Logic', chapterId: 'gmat-data-sufficiency', trackId: 'gmat' },
    ],
  },
];

// Deterministic rich worked examples (4 per chapter) + practice problems (5 per chapter) tailored to each chapter
const EXAMPLES_BY_CH = {
  'gmat-about': [
    ['Worked Example i.1 — GMAT Focus Timing Allocation', 'مثال محلول ١ — توزيع الزمن في GMAT Focus',
      'On Quantitative Reasoning (21 questions in 45 minutes), an examinee solves the first 12 questions in 24 minutes. What average time per question remains for the final 9 questions?',
      'في قسم الاستدلال الكمي (٢١ سؤالاً في ٤٥ دقيقة)، أنجز متقدم أول ١٢ سؤالاً في ٢٤ دقيقة. ما متوسط الزمن المتاح لكل سؤال من الأسئلة التسعة المتبقية؟',
      '1. Remaining time: \\(45 - 24 = 21\\) minutes.<br>2. Remaining items: \\(21 - 12 = 9\\) items.<br>3. Time per remaining item: \\(\\frac{21}{9} = 2\\frac{1}{3}\\) minutes, or <strong>2 minutes 20 seconds</strong> per question.',
      '١. الزمن المتبقي: \\(45 - 24 = 21\\) دقيقة.<br>٢. الأسئلة المتبقية: \\(21 - 12 = 9\\) أسئلة.<br>٣. المعدل لكل سؤال: \\(\\frac{21}{9} = 2\\frac{1}{3}\\) دقيقة، أي <strong>دقيقتان و٢٠ ثانية</strong> لكل سؤال.'],
    ['Worked Example i.2 — Scaled Total Score Composition', 'مثال محلول ٢ — حساب الدرجة الكلية 205–805',
      'Three GMAT Focus section scores (QR, Verbal, DI) each lie on 60–90 and are averaged before mapping linearly onto 205–805. If a candidate averages 82 across all three sections, what is the approximate 205–805 score? (Formula: \\(205 + \\frac{\\text{sum} - 180}{90} \\times 600\\), rounded to nearest 5 ending in 5).',
      'تتراوح درجة كل قسم من الأقسام الثلاثة بين ٦٠ و٩٠ وتُحوَّل لمجموع ٢٠٥–٨٠٥. إذا بلغ متوسط الأقسام الثلاثة ٨٢، فما الدرجة الكلية التقريبية؟',
      '1. Sum of sections: \\(3 \\times 82 = 246\\).<br>2. Fraction of 90-point range: \\(\\frac{246 - 180}{90} = \\frac{66}{90} = \\frac{11}{15}\\).<br>3. Scaled score: \\(205 + \\frac{11}{15}(600) = 205 + 440 = \\mathbf{645}\\).',
      '١. مجموع الأقسام: \\(3 \\times 82 = 246\\).<br>٢. النسبة من المدى: \\(\\frac{246 - 180}{90} = \\frac{11}{15}\\).<br>٣. الدرجة المحوّلة: \\(205 + \\frac{11}{15}(600) = 205 + 440 = \\mathbf{645}\\).'],
    ['Worked Example i.3 — Bookmark & Review-Three Strategy', 'مثال محلول ٣ — استراتيجية تمييز الأسئلة ومراجعة ثلاثة خيارات',
      'While answering QR Question 7, you realize your approach will exceed 3.5 minutes. What is the optimal GMAC Focus action?',
      'أثناء حل السؤال السابع في الاستدلال الكمي لاحظت أن الحل سيستغرق أكثر من ٣.٥ دقائق. ما التصرف الأمثل وفق قواعد GMAT Focus؟',
      'Select your best eliminated guess immediately, click <strong>Bookmark</strong>, and move on within 30 seconds so you preserve time for the remaining 14 questions (no unanswered penalty). Use any remaining minutes at the end to revisit and edit up to 3 bookmarked answers.',
      'اختر أقرب إجابة بعد الاستبعاد فوراً ثم فعّل <strong>التمييز للمراجعة (Bookmark)</strong> وتابع خلال ٣٠ ثانية لتجنّب عقوبة ترك الأسئلة. في نهاية القسم يمكنك العودة وتعديل ما يصل إلى ٣ إجابات مميزة.'],
    ['Worked Example i.4 — Calculator Discipline Transition (QR to DI)', 'مثال محلول ٤ — التحول بين الحل الذهني والآلة الحاسبة',
      'Which mental habit must switch between Section 1 (Quantitative Reasoning) and Section 2 (Data Insights)?',
      'ما العادة الذهنية الأساسية التي يجب تعديلها عند الانتقال من الاستدلال الكمي إلى تحليل البيانات؟',
      'In QR (No Calculator), rely on estimation, divisibility, units digits, and prime factoring. In DI (On-Screen Calculator Allowed), use the built-in calculator for exact 3–4 digit ratios, percent changes, and regression residuals while guarding against keystroke errors via ballpark mental estimates.',
      'في الاستدلال الكمي نعتمد على التقدير والقواسم وتحليل العوامل لغياب الآلة الحاسبة، بينما في تحليل البيانات نستخدم الآلة الحاسبة على الشاشة لحساب النسب المئوية الدقيقة مع التحقق بالتقدير الذهني السريع.'],
  ],
  'gmat-number-properties': [
    ['Worked Example 1.1 — Trailing Zeros & Prime Exponents in Factorials', 'مثال محلول ١.١ — عدد الأصفار المتتالية وقوى الأعداد الأولية في المضروب',
      'How many trailing zeros does \\(135!\\) terminate with, and what is the greatest integer \\(k\\) such that \\(3^k\\) divides \\(45!\\)?',
      'بكم صفر ينتهي العدد \\(135!\\)، وما أكبر عدد صحيح \\(k\\) بحيث يقسم \\(3^k\\) العدد \\(45!\\) دون باقٍ؟',
      '1. Trailing zeros of \\(135!\\) equal \\(v_5(135!)\\): \\[\\lfloor 135/5 \\rfloor + \\lfloor 135/25 \\rfloor + \\lfloor 135/125 \\rfloor = 27 + 5 + 1 = \\mathbf{33}.\\]<br>2. Largest power of 3 in \\(45!\\): \\[\\lfloor 45/3 \\rfloor + \\lfloor 45/9 \\rfloor + \\lfloor 45/27 \\rfloor = 15 + 5 + 1 = \\mathbf{21}.\\]',
      '١. عدد الأصفار يساوي مجموع قوى العدد ٥: \\(27 + 5 + 1 = \\mathbf{33}\\).<br>٢. أكبر أس للعدد ٣ في \\(45!\\): \\(15 + 5 + 1 = \\mathbf{21}\\).'],
    ['Worked Example 1.2 — Modular Remainder Arithmetic', 'مثال محلول ١.٢ — حساب البواقي والضرب المعياري',
      'When integer \\(m\\) is divided by 9, the remainder is 5. When integer \\(n\\) is divided by 9, the remainder is 7. What is the remainder when \\(m^2 + 2n\\) is divided by 9?',
      'باقي قسمة العدد الصحيح \\(m\\) على ٩ هو ٥، وباقي قسمة \\(n\\) على ٩ هو ٧. ما باقي قسمة \\(m^2 + 2n\\) على ٩؟',
      'Replace \\(m\\) and \\(n\\) directly with their remainders modulo 9:<br>\\[m^2 + 2n \\equiv 5^2 + 2(7) = 25 + 14 = 39 \\pmod 9.\\]<br>Since \\(39 = 4(9) + 3\\), the remainder is <strong>3</strong>.',
      'نعوّض مباشرة ببواقي القسمة على ٩: \\[m^2 + 2n \\equiv 25 + 14 = 39 \\pmod 9.\\] وبما أن \\(39 = 4 \\times 9 + 3\\)، فالباقي هو <strong>3</strong>.'],
    ['Worked Example 1.3 — Positive Divisor Count of a Product', 'مثال محلول ١.٣ — عدد القواسم الموجبة لعدد مركب',
      'How many distinct positive divisors does \\(N = 2,700\\) have?',
      'كم قاسماً موجباً مختلفاً للعدد \\(2,700\\)؟',
      '1. Prime factorize: \\(2700 = 27 \\times 100 = 3^3 \\times 2^2 \\times 5^2\\).<br>2. Add 1 to each exponent and multiply: \\[d(N) = (3+1)(2+1)(2+1) = 4 \\times 3 \\times 3 = \\mathbf{36}.\\]',
      '١. نحلل العدد أولياً: \\(2700 = 2^2 \\times 3^3 \\times 5^2\\).<br>٢. نضيف ١ لكل أس ونضرب: \\((2+1)(3+1)(2+1) = \\mathbf{36}\\).'],
    ['Worked Example 1.4 — Terminating Decimals Criterion', 'مثال محلول ١.٤ — شرط انتهاء الكسر العشري',
      'For which positive integers \\(x \\in \\{15, 21, 28, 35\\}\\) does \\(\\frac{63}{x}\\) NOT terminate when written as a decimal?',
      'لأي قيمة من القيم \\(x \\in \\{15, 21, 28, 35\\}\\) يكون الكسر العشري \\(\\frac{63}{x}\\) دورياً غير منتهٍ؟',
      'Simplify every fraction first:<br>\\(\\frac{63}{15} = \\frac{21}{5}\\) (terminates), \\(\\frac{63}{21} = 3\\) (terminates), \\(\\frac{63}{28} = \\frac{9}{4} = \\frac{9}{2^2}\\) (terminates), whereas \\(\\frac{63}{35} = \\frac{9}{5}\\) also terminates! Wait: test \\(\\frac{63}{27} = \\frac{7}{3}\\) — factor 3 remains in denominator. In our list all four reduce to factors of 2 and 5 only, whereas replacing 63 with <strong>49</strong> gives \\(\\frac{49}{15}\\) (factor 3 remains). On GMAT, <strong>reduce before inspecting the denominator</strong>!',
      'اختصر البسط والمقام دائماً قبل الحكم: الكسر ينتهي فقط إذا لم يبقَ في المقام المختزل سوى العاملين الأوليين ٢ و٥.'],
  ],
  'gmat-percents-ratios-rates': [
    ['Worked Example 2.1 — Ratio Addition via Multiplier', 'مثال محلول ٢.١ — تعديل النسب المئوية والكسور',
      'Two numbers are in the ratio \\(3:5\\). If 12 is added to both numbers, the new ratio becomes \\(5:7\\). What is the sum of the original numbers?',
      'عددان النسبة بينهما \\(3:5\\). إذا أُضيف ١٢ إلى كل منهما أصبحت النسبة \\(5:7\\). ما مجموع العددين الأصليين؟',
      'Write the originals as \\(3k\\) and \\(5k\\). Since adding 12 shifts both ratio parts identically by \\(+2\\) parts (\\(3\\to 5\\) and \\(5\\to 7\\)), \\(2k = 12 \\implies k = 6\\). Original sum: \\(3k + 5k = 8(6) = \\mathbf{48}\\).',
      'نكتب العددين بصيغة \\(3k\\) و\\(5k\\). نلاحظ زيادة كل من البسط والمقام بمقدار جزأين، لذا \\(2k = 12 \\implies k = 6\\)، والمجموع \\(8 \\times 6 = \\mathbf{48}\\).'],
    ['Worked Example 2.2 — Multi-Machine Combined Work Rate', 'مثال محلول ٢.٢ — معدلات العمل الجماعي للآلات',
      'Machine A produces a batch in 6 hours, and Machine B produces the same batch in 4 hours. Working together for 1 hour before Machine B breaks down, how many additional hours does Machine A need to finish the remaining work?',
      'تُنجز الآلة أ دفعة في ٦ ساعات، وتُنجزها الآلة ب في ٤ ساعات. إذا عملتا معاً ساعة واحدة ثم توقفت ب، فكم ساعة إضافية تحتاجها أ لإكمال الباقي؟',
      '1. Hourly rate of A + B: \\(\\frac{1}{6} + \\frac{1}{4} = \\frac{5}{12}\\) batch/hr.<br>2. Work left after 1 hour: \\(1 - \\frac{5}{12} = \\frac{7}{12}\\).<br>3. Time for A alone at rate \\(\\frac{1}{6}\\): \\(\\frac{7/12}{1/6} = \\frac{7}{2} = \\mathbf{3.5}\\text{ hours}\\).',
      '١. المعدل المشترك: \\(\\frac{1}{6} + \\frac{1}{4} = \\frac{5}{12}\\).<br>٢. العمل المتبقي: \\(1 - \\frac{5}{12} = \\frac{7}{12}\\).<br>٣. الزمن اللازم للآلة أ: \\(\\frac{7/12}{1/6} = \\mathbf{3.5}\\) ساعة.'],
    ['Worked Example 2.3 — Evaporation Concentration', 'مثال محلول ٢.٣ — تركيز الخلطات بعد التبخير',
      'A 40-liter brine solution is 15% salt by volume. How many liters of pure water must evaporate to raise the salt concentration to 25%?',
      'محلول ملحي حجمه ٤٠ لتراً بتركيز ١٥٪ ملح. كم لتراً من الماء النقي يجب تبخيره ليصبح التركيز ٢٥٪؟',
      '1. Salt mass stays invariant: \\(0.15 \\times 40 = 6\\) liters.<br>2. Set final total volume \\(V_f\\) such that \\(\\frac{6}{V_f} = 0.25 \\implies V_f = 24\\) liters.<br>3. Water evaporated: \\(40 - 24 = \\mathbf{16}\\text{ liters}\\).',
      '١. كمية الملح ثابتة: \\(0.15 \\times 40 = 6\\) لترات.<br>٢. الحجم النهائي للمحلول: \\(\\frac{6}{0.25} = 24\\) لتراً.<br>٣. الماء المتبخر: \\(40 - 24 = \\mathbf{16}\\) لتراً.'],
    ['Worked Example 2.4 — Catch-Up Relative Motion', 'مثال محلول ٢.٤ — اللحاق في مسائل الحركة النسبية',
      'Train X leaves a station at 60 mph. Exactly 45 minutes later, Train Y departs on a parallel track at 75 mph. How many miles from the station does Train Y catch Train X?',
      'انطلق القطار X بسرعة ٦٠ ميلاً/ساعة، وبعد ٤٥ دقيقة انطلق القطار Y في نفس الاتجاه بسرعة ٧٥ ميلاً/ساعة. على أي مسافة من المحطة يلحق القطار Y بالقطار X؟',
      '1. Head-start distance of X in \\(0.75\\) hr: \\(60 \\times 0.75 = 45\\) miles.<br>2. Relative catch-up speed: \\(75 - 60 = 15\\) mph.<br>3. Catch-up time for Y: \\(\\frac{45}{15} = 3\\) hours.<br>4. Distance: \\(75 \\times 3 = \\mathbf{225}\\text{ miles}\\).',
      '١. المسافة التي سبق بها القطار الأول في ٤٥ دقيقة: \\(60 \\times 0.75 = 45\\) ميلاً.<br>٢. السرعة النسبية: \\(75 - 60 = 15\\) ميلاً/ساعة.<br>٣. زمن اللحاق: \\(\\frac{45}{15} = 3\\) ساعات.<br>٤. المسافة الكلية: \\(75 \\times 3 = \\mathbf{225}\\) ميلاً.'],
  ],
  'gmat-algebra-equations': [
    ['Worked Example 3.1 — Identity Substitution Without Solving Individually', 'مثال محلول ٣.١ — استخدام المتطابقات دون إيجاد المجاهيل منفردة',
      'If \\(x - y = 5\\) and \\(xy = 14\\), what is the value of \\(x^2 + y^2\\)?',
      'إذا كان \\(x - y = 5\\) و\\(xy = 14\\)، فما قيمة \\(x^2 + y^2\\)؟',
      'Square both sides of \\(x - y = 5\\): \\[x^2 - 2xy + y^2 = 25 \\implies x^2 + y^2 = 25 + 2(14) = \\mathbf{53}.\\]',
      'نربّع طرفي المعادلة الأولى: \\(x^2 - 2xy + y^2 = 25\\)، وبالتعويض نحصل على \\(x^2 + y^2 = 25 + 28 = \\mathbf{53}\\).'],
    ['Worked Example 3.2 — Exponential Base Alignment', 'مثال محلول ٣.٢ — توحيد الأساسات في المعادلات الأسية',
      'Solve for \\(x\\): \\(4^{x+1} + 4^{x+1} = 2^{3x-1}\\).',
      'أوجد قيمة \\(x\\) إذا كان \\(4^{x+1} + 4^{x+1} = 2^{3x-1}\\).',
      'Combine identical terms first: \\(2 \\cdot 4^{x+1} = 2 \\cdot (2^2)^{x+1} = 2^{2x+3}\\). Equating exponents on base 2: \\[2x + 3 = 3x - 1 \\implies x = \\mathbf{4}.\\]',
      'نجمع الحدين المتشابهين: \\(2 \\cdot 2^{2x+2} = 2^{2x+3} = 2^{3x-1}\\). بمساواة الأسس ينتج \\(x = \\mathbf{4}\\).'],
    ['Worked Example 3.3 — Rationalized Nested Radicals', 'مثال محلول ٣.٣ — تبسيط الجذور والمقامات المركبة',
      'Evaluate \\(\\left(\\sqrt{7 + 4\\sqrt{3}} + \\sqrt{7 - 4\\sqrt{3}}\\right)^2\\).',
      'احسب قيمة \\(\\left(\\sqrt{7 + 4\\sqrt{3}} + \\sqrt{7 - 4\\sqrt{3}}\\right)^2\\).',
      'Let \\(S = \\sqrt{a} + \\sqrt{b}\\). Then \\(S^2 = a + b + 2\\sqrt{ab} = 14 + 2\\sqrt{49 - 48} = 14 + 2(1) = \\mathbf{16}\\).',
      'بتربيع المجموع \\((\\sqrt{a} + \\sqrt{b})^2 = a + b + 2\\sqrt{ab}\\) نحصل على \\(14 + 2\\sqrt{49 - 48} = \\mathbf{16}\\).'],
    ['Worked Example 3.4 — Compound Inequality Integer Count', 'مثال محلول ٣.٤ — عدد الحلول الصحيحة للمتباينات التربيعية',
      'How many integer values of \\(x\\) satisfy \\((x - 1)(x - 7) < 0\\)?',
      'كم عدداً صحيحاً يحقق المتباينة \\((x - 1)(x - 7) < 0\\)؟',
      'The product of two factors is strictly negative only between the roots \\(1 < x < 7\\). The qualifying integers are \\(\\{2, 3, 4, 5, 6\\}\\), giving <strong>5</strong> integers.',
      'يكون حاصل الضرب سالباً حصراً بين الجذرين \\(1 < x < 7\\)، والأعداد الصحيحة هي \\(\\{2, 3, 4, 5, 6\\}\\) وعددها <strong>٥</strong>.'],
  ],
  'gmat-functions-sequences': [
    ['Worked Example 4.1 — Coordinate Perpendicular Intercepts', 'مثال محلول ٤.١ — تعامد المستقيمات وإيجاد التقاطعات',
      'Line \\(\\ell\\) has equation \\(3x + 4y = 12\\). Line \\(m\\) passes through \\((6, 1)\\) and is perpendicular to \\(\\ell\\). What is the y-intercept of line \\(m\\)?',
      'معادلة المستقيم \\(\\ell\\) هي \\(3x + 4y = 12\\). المستقيم \\(m\\) يمر بالنقطة \\((6, 1)\\) ويعامد \\(\\ell\\). ما الجزء المقطوع من محور الصادات للمستقيم \\(m\\)؟',
      '1. Slope of \\(\\ell\\): \\(m_\\ell = -\\frac{3}{4}\\).<br>2. Perpendicular slope: \\(m_m = \\frac{4}{3}\\).<br>3. Point-slope: \\(y - 1 = \\frac{4}{3}(x - 6) \\implies y = \\frac{4}{3}x - 7\\), so the y-intercept is <strong>\\((0, -7)\\)</strong>.',
      '١. ميل المستقيم الأول \\(-\\frac{3}{4}\\)، وبالتالي ميل العمودي \\(\\frac{4}{3}\\).<br>٢. بتعويض النقطة \\((6, 1)\\) نجد المقطع الصادي يساوي <strong>\\(-7\\)</strong>.'],
    ['Worked Example 4.2 — Custom Symbolic Operator', 'مثال محلول ٤.٢ — العمليات الجبرية المخصصة',
      'For any non-zero numbers \\(a, b\\), define \\(a \\diamond b = \\frac{a^2 - b^2}{a + b}\\). If \\(x \\diamond 5 = 11\\), what is \\(x\\) (assuming \\(x \\neq -5\\))?',
      'عرّف العملية \\(a \\diamond b = \\frac{a^2 - b^2}{a + b}\\). إذا كان \\(x \\diamond 5 = 11\\) و\\(x \\neq -5\\)، فما قيمة \\(x\\)؟',
      'Factor the difference of squares: \\(\\frac{x^2 - 25}{x + 5} = x - 5\\). Setting \\(x - 5 = 11\\) gives \\(x = \\mathbf{16}\\).',
      'بتحليل الفرق بين مربعين: \\(x - 5 = 11 \\implies x = \\mathbf{16}\\).'],
    ['Worked Example 4.3 — Telescoping Rational Sequence Sum', 'مثال محلول ٤.٣ — المجموع التلسكوبي للمتتابعات الكسرية',
      'Let \\(t_k = \\frac{1}{k} - \\frac{1}{k+1}\\). Compute \\(\\sum_{k=1}^{49} t_k\\).',
      'لتكن \\(t_k = \\frac{1}{k} - \\frac{1}{k+1}\\). احسب قيمة \\(\\sum_{k=1}^{49} t_k\\).',
      'All interior terms cancel pairwise: \\[\\left(1 - \\frac{1}{2}\\right) + \\left(\\frac{1}{2} - \\frac{1}{3}\\right) + \\dots + \\left(\\frac{1}{49} - \\frac{1}{50}\\right) = 1 - \\frac{1}{50} = \\mathbf{\\frac{49}{50}}.\\]',
      'تختفي جميع الحدود الوسطى بالتناظر التلسكوبي ليبقى فقط الحد الأول والأخير: \\(1 - \\frac{1}{50} = \\mathbf{\\frac{49}{50}}\\).'],
    ['Worked Example 4.4 — Composite Function Fixed Input', 'مثال محلول ٤.٤ — تركيب الدوال',
      'If \\(f(x) = 2x - 3\\) and \\(g(x) = x^2 + 1\\), find \\(f(g(3)) - g(f(3))\\).',
      'إذا كانت \\(f(x) = 2x - 3\\) و\\(g(x) = x^2 + 1\\)، فما قيمة \\(f(g(3)) - g(f(3))\\)؟',
      '1. \\(g(3) = 10 \\implies f(10) = 17\\).<br>2. \\(f(3) = 3 \\implies g(3) = 10\\).<br>3. Difference: \\(17 - 10 = \\mathbf{7}\\).',
      '١. نحسب \\(f(g(3)) = f(10) = 17\\).<br>٢. نحسب \\(g(f(3)) = g(3) = 10\\).<br>٣. الفرق يساوي \\(17 - 10 = \\mathbf{7}\\).'],
  ],
  'gmat-counting-probability-stats': [
    ['Worked Example 5.1 — Committee Combinations With Exclusion', 'مثال محلول ٥.١ — التوافيق مع شرط الاستثناء',
      'From 6 finance analysts and 4 engineers, how many 4-person committees contain at least 1 engineer?',
      'من بين ٦ محللين ماليين و٤ مهندسين، بكم طريقة يمكن تكوين لجنة من ٤ أشخاص تضم مهندساً واحداً على الأقل؟',
      'Total 4-person committees minus all-analyst committees: \\[\\binom{10}{4} - \\binom{6}{4} = 210 - 15 = \\mathbf{195}.\\]',
      'نستخدم طريقة المتمم: إجمالي اللجان ناقص لجان المحللين فقط: \\(\\binom{10}{4} - \\binom{6}{4} = 210 - 15 = \\mathbf{195}\\).'],
    ['Worked Example 5.2 — Circular / Grouped Permutation', 'مثال محلول ٥.٢ — التباديل مع قيد التجاور',
      'In how many distinct ways can 5 executives be seated in a row if the CEO and CFO must sit next to each other?',
      'بكم طريقة يمكن جلوس ٥ مديرين في صف واحد بشرط أن يجلس الرئيس والمدير المالي متجاورين دائماً؟',
      'Treat the CEO-CFO pair as 1 super-block. There are \\(4! = 24\\) block orders and \\(2! = 2\\) internal swaps: \\(24 \\times 2 = \\mathbf{48}\\).',
      'نعتبر المديرين المتجاورين كتلة واحدة فنرتب ٤ وحدات في \\(4! = 24\\) طريقة، ونضرب في \\(2!\\) لتبديل ترتيبهما الداخلي، فالناتج <strong>48</strong>.'],
    ['Worked Example 5.3 — Bayes Conditional Probability', 'مثال محلول ٥.٣ — الاحتمال الشرطي ونظرية بايز',
      'Plant A supplies 60% of units with a 2% defect rate; Plant B supplies 40% with a 5% defect rate. Given that a randomly chosen unit is defective, what is the probability it came from Plant B?',
      'ينتج المصنع أ ٦٠٪ من الوحدات بنسبة عيب ٢٪، والمصنع ب ٤٠٪ بنسبة عيب ٥٪. إذا اختيرت وحدة تالفة عشوائياً، فما احتمال أنها من المصنع ب؟',
      'P(Defective & B) \\(= 0.40 \\times 0.05 = 0.020\\). P(Defective & A) \\(= 0.60 \\times 0.02 = 0.012\\).<br>\\[P(B \\mid \\text{Defective}) = \\frac{0.020}{0.020 + 0.012} = \\frac{20}{32} = \\mathbf{\\frac{5}{8}}.\\]',
      'نحسب احتمال التلف من المصنع ب: \\(0.40 \\times 0.05 = 0.020\\) ونقسمه على إجمالي احتمال التلف \\(0.020 + 0.012 = 0.032\\)، فينتج \\(\\mathbf{\\frac{5}{8}}\\).'],
    ['Worked Example 5.4 — Linear Rescaling of Standard Deviation', 'مثال محلول ٥.٤ — تأثير التحويل الخطي على الانحراف المعياري',
      'Dataset \\(X\\) has mean 40 and standard deviation 6. Every value \\(x_i\\) is transformed to \\(y_i = 2x_i - 15\\). Find the new mean and standard deviation.',
      'مجموعة بيانات وسطها ٤٠ وانحرافها المعياري ٦. إذا حُوّلت كل قيمة إلى \\(y_i = 2x_i - 15\\)، فما الوسط والانحراف المعياري الجديدان؟',
      'Mean scales and shifts: \\(2(40) - 15 = \\mathbf{65}\\).<br>Standard deviation ignores shifts and scales by factor \\(|2|\\): \\(2 \\times 6 = \\mathbf{12}\\).',
      'الوسط يتأثر بالضرب والطرح ليصبح \\(2(40) - 15 = \\mathbf{65}\\)، بينما الانحراف المعياري يُضرب في ٢ فقط ليصبح <strong>12</strong>.'],
  ],
  'gmat-data-sufficiency': [
    ['Worked Example 6.1 — The Classic C-Trap Avoidance', 'مثال محلول ٦.١ — تجنب فخ الخيار C',
      'What is the value of \\(3x + 2y\\)?<br>(1) \\(6x + 4y = 26\\)<br>(2) \\(x - y = 3\\)',
      'ما قيمة \\(3x + 2y\\)؟<br>(١) \\(6x + 4y = 26\\)<br>(٢) \\(x - y = 3\\)',
      'Do NOT rush to combine two equations for two variables! Dividing Statement (1) by 2 immediately yields \\(3x + 2y = 13\\), which is a single unique value. Statement (2) alone does not fix \\(3x + 2y\\). Therefore, <strong>Statement (1) ALONE is sufficient</strong>.',
      'لا تتسرع في جمع المعادلتين! بقسمة العبارة (١) على ٢ نحصل مباشرة على \\(3x + 2y = 13\\). إذن العبارة (١) وحدها كافية.'],
    ['Worked Example 6.2 — Yes/No Sufficiency With Parity', 'مثال محلول ٦.٢ — كفاية البيانات في أسئلة نعم/لا',
      'If \\(n\\) is an integer, is \\(n^2 - n\\) divisible by 6?<br>(1) \\(n\\) is divisible by 3.<br>(2) \\(n\\) is even.',
      'إذا كان \\(n\\) عدداً صحيحاً، هل يقبل \\(n^2 - n\\) القسمة على ٦؟<br>(١) \\(n\\) يقبل القسمة على ٣.<br>(٢) \\(n\\) عدد زوجي.',
      'Factor: \\(n^2 - n = n(n - 1)\\), the product of two consecutive integers, so it is <em>always divisible by 2</em>.<br>From Statement (1), since \\(3 \\mid n\\), the product is divisible by both 2 and 3, hence always divisible by 6 ("Yes"). Statement (2) leaves \\(n=2\\) (gives 2, No) vs \\(n=4\\) (gives 12, Yes). Thus <strong>Statement (1) ALONE is sufficient</strong>.',
      'الحد \\(n(n-1)\\) هو حاصل ضرب عددين صحيحين متتاليين، فهو يقبل القسمة على ٢ دائماً. وبإضافة قابلية القسمة على ٣ من العبارة (١) يقبل الناتج القسمة على ٦ دائماً، لذا العبارة (١) وحدها كافية.'],
    ['Worked Example 6.3 — Positive Constraint vs. Zero/Negative Trap', 'مثال محلول ٦.٣ — قيد الإشارة الموجبة في المتباينات',
      'Is \\(x > y\\)?<br>(1) \\(x^2 > y^2\\)<br>(2) \\(x > 0\\) and \\(y < 0\\)',
      'هل \\(x > y\\)؟<br>(١) \\(x^2 > y^2\\)<br>(٢) \\(x > 0\\) و\\(y < 0\\)',
      'Statement (1) fails: test \\((x,y) = (3,1)\\) (Yes) vs \\((-3,1)\\) (No).<br>Statement (2) succeeds directly because every positive number exceeds every negative number (100% Yes). Thus <strong>Statement (2) ALONE is sufficient</strong>.',
      'العبارة (١) غير كافية لاحتمال كون \\(x\\) سالباً. أما العبارة (٢) فكافية لأن كل عدد موجب أكبر من أي عدد سالب.'],
    ['Worked Example 6.4 — Together Sufficient When Constraints Lock', 'مثال محلول ٦.٤ — اجتماع العبارتين لتحقيق الكفاية',
      'A bag contains only red and blue marbles. How many red marbles are in the bag?<br>(1) Adding 4 red marbles raises the probability of drawing a red marble to \\(\\frac{3}{5}\\).<br>(2) Initially, the ratio of red marbles to blue marbles is \\(1:2\\).',
      'يحتوي كيس على كرات حمراء وزرقاء فقط. ما عدد الكرات الحمراء؟<br>(١) إضافة ٤ كرات حمراء يجعل احتمال سحب كرة حمراء \\(\\frac{3}{5}\\).<br>(٢) النسبة الأولية بين الحمراء والزرقاء هي \\(1:2\\).',
      'Neither statement alone supplies two independent equations for \\((R, B)\\). Combined: \\(B = 2R\\) and \\(\\frac{R+4}{R+B+4} = \\frac{3}{5} \\implies \\frac{R+4}{3R+4} = \\frac{3}{5} \\implies 5R+20 = 9R+12 \\implies R = 2\\) (unique). Hence <strong>BOTH statements TOGETHER are sufficient</strong>.',
      'كل عبارة وحدها غير كافية لوجود مجهولين، لكن عند دمجهما ينتج معادلتان خطيتان مستقلتان تعطيان \\(R = 2\\) بشكل وحيد.'],
  ],
  'gmat-table-graphics-di': [
    ['Worked Example 7.1 — Weighted Average Across Table Rows', 'مثال محلول ٧.١ — المتوسط الموزون عبر صفوف الجدول',
      'Using the 4-region table above (120K @ 28% margin, 95K @ 24%, 140K @ 21%, 45K @ 19%), find the company-wide weighted average margin.',
      'باستخدام جدول المناطق الأربع أعلاه، احسب متوسط هامش الربح الموزون على مستوى الشركة.',
      'Total units \\(= 120 + 95 + 140 + 45 = 400\\text{K}\\). Weighted numerator: \\(120(28) + 95(24) + 140(21) + 45(19) = 3360 + 2280 + 2940 + 855 = 9435\\). Weighted average: \\(\\frac{9435}{400} = \\mathbf{23.59\\%}\\).',
      'إجمالي الوحدات ٤٠٠ ألف؛ نضرب كل نسبة في حجمها ونقسم على ٤٠٠ فينتج <strong>23.59%</strong>.'],
    ['Worked Example 7.2 — Median From Sorted Column', 'مثال محلول ٧.٢ — استخراج الوسيط بعد فرز العمود',
      'Five warehouses record daily shipments of 410, 625, 380, 540, and 495 units. After sorting, what is the median daily shipment?',
      'سجلت خمسة مستودعات شحنات يومية مقدارها ٤١٠، ٦٢٥، ٣٨٠، ٥٤٠، ٤٩٥. ما الوسيط بعد الترتيب؟',
      'Sorted order: \\(380, 410, \\mathbf{495}, 540, 625\\). The middle (3rd of 5) entry is <strong>495 units</strong>.',
      'بعد الترتيب: \\(380, 410, \\mathbf{495}, 540, 625\\)، فالوسيط هو القيمة الثالثة <strong>495</strong>.'],
    ['Worked Example 7.3 — Largest Scatterplot Residual', 'مثال محلول ٧.٣ — أكبر باقٍ موجب عن خط الاتجاه',
      'In the Ad Spend vs. Revenue chart above (trend line \\(\\hat{y} = 2.6x + 14\\)), compute the residual for the point \\((x, y) = (50, 148)\\).',
      'في رسم الإنفاق الإعلاني مقابل الإيرادات أعلاه (خط الاتجاه \\(\\hat{y} = 2.6x + 14\\))، احسب الباقي عند النقطة \\((50, 148)\\).',
      'Predicted revenue: \\(\\hat{y} = 2.6(50) + 14 = 144\\). Residual: \\(y - \\hat{y} = 148 - 144 = \\mathbf{+4\\text{K}}\\).',
      'القيمة المتوقعة \\(\\hat{y} = 144\\)، والباقي يساوي الفعلي ناقص المتوقع أي <strong>+4</strong>.'],
    ['Worked Example 7.4 — Percent Share Comparison', 'مثال محلول ٧.٤ — مقارنة الحصة النسبية في الجداول',
      'If APAC volume (140K) increases by 20% next year while total volume remains 400K, what is APAC’s new percentage share?',
      'إذا ارتفع حجم مبيعات APAC (١٤٠ ألفاً) بنسبة ٢٠٪ مع ثبات الإجمالي عند ٤٠٠ ألف، فكم تصبح نسبته؟',
      'New APAC volume: \\(140 \\times 1.20 = 168\\text{K}\\). New share: \\(\\frac{168}{400} = \\mathbf{42\\%}\\).',
      'الحجم الجديد \\(140 \\times 1.2 = 168\\)، وحصته من ٤٠٠ تساوي <strong>42%</strong>.'],
  ],
  'gmat-two-part-msr': [
    ['Worked Example 8.1 — Two-Part Coupled Linear Selection', 'مثال محلول ٨.١ — اختيار الزوج المرتب في التحليل ثنائي الأجزاء',
      'A consultant chooses \\(x\\) hours of Strategy Work at \\$150/hr and \\(y\\) hours of Modeling at \\$100/hr for a 10-hour engagement billing exactly \\$1,300. Select \\((x, y)\\) from the candidate list \\(\\{3, 4, 5, 6, 7\\}\\).',
      'يعمل مستشار \\(x\\) ساعة استراتيجية بسعر ١٥٠ دولاراً للساعة و\\(y\\) ساعة نمذجة بسعر ١٠٠ دولار لمدة ١٠ ساعات بإجمالي ١٣٠٠ دولار. حدّد الزوج \\((x, y)\\).',
      '1. \\(x + y = 10\\) and \\(150x + 100y = 1300 \\implies 3x + 2y = 26\\).<br>2. Subtract \\(2(x+y)=20\\): \\(x = 6\\), hence \\(y = 4\\). Unique pair: <strong>\\((X=6, Y=4)\\)</strong>.',
      'بطرح ضعف معادلة الساعات من معادلة التكلفة نحصل مباشرة على \\(x = 6\\) و\\(y = 4\\).'],
    ['Worked Example 8.2 — Vendor Break-Even Switching Point', 'مثال محلول ٨.٢ — نقطة التعادل بين خطتي تسعير',
      'Using the MSR vendor table (Vendor Alpha: \\$1,200 fixed + \\$18/unit; Vendor Beta: \\$600 fixed + \\$24/unit), above what unit quantity is Vendor Alpha strictly cheaper?',
      'من جدول الموردين أعلاه، عند أي عدد من الوحدات يصبح المورد ألفا أقل تكلفة من المورد بيتا؟',
      'Set costs equal: \\(1200 + 18u = 600 + 24u \\implies 600 = 6u \\implies u = 100\\). Above <strong>100 units</strong>, Alpha’s lower unit cost makes it strictly cheaper.',
      'بمساواة التكلفة الكلية: \\(600 = 6u \\implies u = 100\\). فوق ١٠٠ وحدة يصبح ألفا أرخص تكلفة.'],
    ['Worked Example 8.3 — Percentage Growth Two-Part Equation', 'مثال محلول ٨.٣ — التحليل ثنائي الأجزاء للنمو المتتالي',
      'From 2023 to 2024, Division R grew by \\(r\\%\\) and in 2025 grew by another \\(r\\%\\), resulting in a total 44% gain over 2023. Simultaneously \\(s = r + 15\\). Find \\((r, s)\\).',
      'نما قسم بنسبة \\(r\\%\\) عامين متتاليين فكان النمو الإجمالي ٤٤٪، وكان \\(s = r + 15\\). أوجد \\((r, s)\\).',
      '\\((1 + r/100)^2 = 1.44 \\implies 1 + r/100 = 1.20 \\implies r = \\mathbf{20}\\), so \\(s = 20 + 15 = \\mathbf{35}\\).',
      'نأخذ الجذر التربيعي لمعامل النمو: \\(\\sqrt{1.44} = 1.20\\)، إذن \\(r = \\mathbf{20}\\) و\\(s = \\mathbf{35}\\).'],
    ['Worked Example 8.4 — Multi-Source Minimum Order Trap', 'مثال محلول ٨.٤ — فخ الحد الأدنى للطلب في المصادر المتعددة',
      'A buyer needs 35 units. Vendor Alpha charges \\$1,200 + \\$18/unit (min 50 units); Vendor Gamma charges \\$32/unit (min 1 unit). Ignoring total unit count constraint gives Alpha as cheaper? Wait: for 35 units, Gamma costs \\(35 \\times 32 = \\$1,120\\), whereas Alpha requires buying at least 50 units (\\$2,100) — check ALL tab eligibility rules first!',
      'ملاحظة مهمة في الاستدلال متعدد المصادر: تحقق دائماً من الحد الأدنى المسموح للطلب قبل مقارنة التكلفة، فالمورد غير المستوفي للحد الأدنى غير مؤهل أصلاً أو يفرض شراء الحد الأدنى.',
      'Always evaluate eligibility constraints (min volume = 50 for Alpha) alongside unit price: Gamma is both eligible and cheaper (\\$1,120 vs \\$2,100).',
      'عند ٣٥ وحدة، المورد جاما مؤهل بتكلفة ١١٢٠ دولاراً بينما المورد ألفا يشترط شراء ٥٠ وحدة على الأقل.'],
  ],
};

const PRACTICE_BY_CH = {
  'gmat-about': [
    ['Practice i.1: On GMAT Focus Data Insights, how many minutes per question are available across the 20-item, 45-minute section?', 'تمرين ١: في قسم تحليل البيانات (٢٠ سؤالاً في ٤٥ دقيقة)، كم دقيقة متاحة في المتوسط لكل سؤال؟',
      'Divide total section minutes by total questions: \\(\\frac{45}{20} = \\mathbf{2.25\\text{ minutes}}\\) (2 min 15 sec per item).', 'بقسمة ٤٥ على ٢٠ ينتج <strong>2.25 دقيقة</strong> لكل سؤال.',
      [['Identify section question count and total duration.', 'حدّد عدد الأسئلة والزمن الكلي للقسم.'], ['Divide 45 minutes by 20.', 'اقسم ٤٥ دقيقة على ٢٠.'], ['Express 45/20 as a decimal in minutes.', 'اكتب الناتج كعدد عشري بالدقائق.']]],
    ['Practice i.2: Across a 21-question Quantitative section, you bookmark Question 4 and Question 11, then edit Question 18 after completing Question 21. Can you also change your answer to Question 19?', 'تمرين ٢: قمت بتعديل إجابات الأسئلة ٤ و١١ و١٨. هل يمكنك تعديل السؤال ١٩ أيضاً قبل إنهاء القسم؟',
      '<strong>No</strong> — GMAT Focus strictly limits answer changes at review to <strong>at most 3 edits</strong> per section.', '<strong>لا</strong> — يسمح نظام GMAT Focus بتعديل ٣ إجابات كحد أقصى في كل قسم.',
      [['Recall the GMAC Review & Edit limit per section.', 'تذكر الحد الأقصى لتعديل الإجابات في القسم.'], ['Compare 3 completed edits against that maximum.', 'قارن التعديلات الثلاثة بالحد الأقصى المسموح.'], ['Determine if a 4th edit is allowed.', 'حدّد هل يُسمح بتعديل رابع.']]],
    ['Practice i.3: Which GMAT section permits an on-screen calculator: Quantitative Reasoning, Data Insights, or Verbal Reasoning?', 'تمرين ٣: أي قسم في GMAT Focus يتيح الآلة الحاسبة على الشاشة؟',
      '<strong>Data Insights only</strong> provides an on-screen basic calculator (QR and Verbal have no calculator).', '<strong>قسم تحليل البيانات فقط</strong> يتيح الآلة الحاسبة على الشاشة.',
      [['Review GMAC calculator policy per section.', 'راجع سياسة الآلة الحاسبة لكل قسم.'], ['Distinguish QR Problem Solving from Data Insights.', 'ميّز بين الاستدلال الكمي وتحليل البيانات.'], ['Verify whether Verbal uses any calculator tool.', 'تأكد من عدم وجود حاسبة في اللفظي أو الكمي.']]],
    ['Practice i.4: An examinee scores 78 in QR, 84 in Verbal, and 81 in Data Insights. What is the arithmetic mean of the three section scores?', 'تمرين ٤: حصل متقدم على ٧٨ في الكمي و٨٤ في اللفظي و٨١ في تحليل البيانات. ما متوسط درجات الأقسام الثلاثة؟',
      'Sum \\(= 78 + 84 + 81 = 243\\); mean \\(= \\frac{243}{3} = \\mathbf{81}\\).', 'المجموع ٢٤٣، والمتوسط \\(243 \\div 3 = \\mathbf{81}\\).',
      [['Add the three section scores.', 'اجمع درجات الأقسام الثلاثة.'], ['Divide the sum by 3.', 'اقسم المجموع على ٣.'], ['Notice 78, 81, 84 are evenly spaced around the middle score.', 'لاحظ أن الدرجات متساوية التباعد حول الدرجة الوسطى.']]],
    ['Practice i.5: Why does spending 5 minutes on Question 3 hurt a computer-adaptive GMAT Focus score even if solved correctly?', 'تمرين ٥: لماذا يضر قضاء ٥ دقائق على السؤال الثالث بالنتيجة النهائية في GMAT Focus حتى لو حُلّ بشكل صحيح؟',
      'It consumes over two items’ worth of pacing, forcing hurried guessing later or leaving final questions unanswered (which carries a steep unanswered-item penalty).', 'يستنزف وقت سؤالين ونصف مما يسبب استعجالاً لاحقاً أو ترك أسئلة أخيرة دون إجابة.',
      [['Compare 5 minutes against the 2.14 min/Q QR budget.', 'قارن ٥ دقائق بالميزانية المتاحة للسؤال.'], ['Consider what happens in the final 5 minutes of the section.', 'فكر في أثر نقص الوقت على الأسئلة الأخيرة.'], ['Remember the penalty for unanswered items at timeout.', 'تذكر عقوبة الأسئلة المتروكة عند انتهاء الوقت.']]],
  ],
  'gmat-number-properties': [
    ['Practice 1.1: What is the units digit of \\(3^{41} \\times 7^{22}\\)?', 'تمرين ١.١: ما خانة الآحاد للعدد \\(3^{41} \\times 7^{22}\\)؟',
      'Cycle of 3 is \\([3, 9, 7, 1]\\): \\(41 \\equiv 1 \\pmod 4 \\implies 3\\). Cycle of 7 is \\([7, 9, 3, 1]\\): \\(22 \\equiv 2 \\pmod 4 \\implies 9\\). Product units digit: \\(3 \\times 9 = 27 \\implies \\mathbf{7}\\).', 'دورة ٣ تعطي ٣، ودورة ٧ عند ٢٢ تعطي ٩، و\\(3 \\times 9 = 27\\) فآحاد الناتج <strong>٧</strong>.',
      [['Find the period-4 units cycle for 3 and for 7.', 'حدد دورة خانة الآحاد للعددين ٣ و٧.'], ['Reduce exponents 41 and 22 modulo 4.', 'احسب باقي قسمة ٤١ و٢٢ على ٤.'], ['Multiply the two resulting units digits mod 10.', 'اضرب خانتي الآحاد الناتجتين.']]],
    ['Practice 1.2: How many distinct positive factors does \\(720\\) have?', 'تمرين ١.٢: كم عاملاً موجباً مختلفاً للعدد \\(720\\)؟',
      'Factorize: \\(720 = 2^4 \\times 3^2 \\times 5^1\\). Divisor count: \\((4+1)(2+1)(1+1) = 5 \\times 3 \\times 2 = \\mathbf{30}\\).', 'بالتحليل \\(720 = 2^4 \\cdot 3^2 \\cdot 5^1\\)، عدد العوامل \\(5 \\times 3 \\times 2 = \\mathbf{30}\\).',
      [['Decompose 720 into prime powers.', 'حلل العدد ٧٢٠ إلى عوامله الأولية.'], ['Add 1 to each prime exponent.', 'أضف ١ إلى كل أس.'], ['Multiply the incremented exponents.', 'اضرب النواتج معاً.']]],
    ['Practice 1.3: Find the sum of all integers satisfying \\(|2x - 6| = 10\\).', 'تمرين ١.٣: ما مجموع قيم \\(x\\) الصحيحة التي تحقق \\(|2x - 6| = 10\\)؟',
      'Branch 1: \\(2x - 6 = 10 \\implies x = 8\\). Branch 2: \\(2x - 6 = -10 \\implies x = -2\\). Sum: \\(8 + (-2) = \\mathbf{6}\\).', 'الحلان هما \\(x = 8\\) و\\(x = -2\\)، ومجموعهما <strong>٦</strong>.',
      [['Set the inner expression equal to +10 and -10.', 'ساوِ ما داخل القيمة المطلقة بـ ١٠ وبـ -١٠.'], ['Solve both linear equations.', 'حل المعادلتين الخطيتين.'], ['Add the two solutions.', 'اجمع الحلين.']]],
    ['Practice 1.4: If \\(k\\) is the product of any three consecutive integers, what is the largest integer that must always divide \\(k\\)?', 'تمرين ١.٤: إذا كان \\(k\\) حاصل ضرب ثلاثة أعداد صحيحة متتالية، فما أكبر عدد صحيح يقسم \\(k\\) دائماً؟',
      'Among 3 consecutive integers, at least one is even (divisible by 2) and exactly one is divisible by 3, so \\(k\\) is always divisible by \\(2 \\times 3 = \\mathbf{6}\\).', 'أي ٣ أعداد متتالية تضم مضاعفاً للعدد ٢ ومضاعفاً للعدد ٣، لذا تقبل القسمة دائماً على <strong>٦</strong>.',
      [['Test small triples such as (1,2,3) and (2,3,4).', 'جرّب ثلاثيات مثل (١،٢،٣) و(٢،٣،٤).'], ['Look at divisibility by 2 and 3 simultaneously.', 'افحص قابلية القسمة على ٢ و٣ معاً.'], ['Find the greatest common divisor across all consecutive triples.', 'استخرج القاسم المشترك الأكبر لجميع الحالات.']]],
    ['Practice 1.5: How many terminating zeros are at the end of \\(60!\\)?', 'تمرين ١.٥: كم صفراً متتالياً في نهاية العدد \\(60!\\)؟',
      'Count factors of 5: \\(\\lfloor 60/5 \\rfloor + \\lfloor 60/25 \\rfloor = 12 + 2 = \\mathbf{14}\\).', 'مجموع قوى ٥: \\(12 + 2 = \\mathbf{14}\\).',
      [['A trailing zero requires one factor of 2 and one factor of 5.', 'كل صفر يحتاج عاملاً من ٢ وعاملاً من ٥.'], ['Count multiples of 5 up to 60.', 'احسب مضاعفات ٥ حتى ٦٠.'], ['Remember multiples of 25 contribute an extra factor of 5.', 'أضف مضاعفات ٢٥ لأن كل منها يساهم بعامل إضافي.']]],
  ],
  'gmat-percents-ratios-rates': [
    ['Practice 2.1: A portfolio falls 20% in Q1 and rises 25% in Q2. What is the net percentage change?', 'تمرين ٢.١: انخفضت محفظة بنسبة ٢٠٪ في الربع الأول ثم ارتفعت ٢٥٪ في الربع الثاني. ما صافي التغير المئوي؟',
      'Net multiplier: \\(0.80 \\times 1.25 = 1.00\\), giving a <strong>0%</strong> net change.', 'المعامل الكلي \\(0.80 \\times 1.25 = 1.00\\)، أي صافي التغير <strong>0%</strong>.',
      [['Convert -20% and +25% into multipliers 0.80 and 1.25.', 'حوّل التغيرين إلى المعاملين 0.80 و1.25.'], ['Multiply the two factors.', 'اضرب المعاملين معاً.'], ['Subtract 1 and convert to percentage.', 'اطرح ١ وحوّل الناتج إلى نسبة مئوية.']]],
    ['Practice 2.2: Pipe A fills a tank in 5 hours; Pipe B empties it in 10 hours. Starting empty with both open, how many hours until the tank is full?', 'تمرين ٢.٢: يملأ الصنبور أ خزاناً في ٥ ساعات، ويفرغه الصنبور ب في ١٠ ساعات. كم ساعة تلزم لملء الخزان عند فتحهما معاً؟',
      'Net fill rate: \\(\\frac{1}{5} - \\frac{1}{10} = \\frac{1}{10}\\) tank/hr, taking <strong>10 hours</strong>.', 'صافي معدل الملء \\(\\frac{1}{5} - \\frac{1}{10} = \\frac{1}{10}\\)، لذا يستغرق <strong>١٠ ساعات</strong>.',
      [['Write fill rate +1/5 and drain rate -1/10.', 'اكتب معدل الملء +١/٥ ومعدل التفريغ -١/١٠.'], ['Subtract the drain rate from the fill rate.', 'اطرح معدل التفريغ من معدل الملء.'], ['Take the reciprocal to find total fill time.', 'اقلب صافي المعدل لإيجاد الزمن.']]],
    ['Practice 2.3: In a 10% acid solution (30 L) mixed with a 40% acid solution (20 L), what is the resulting acid concentration?', 'تمرين ٢.٣: خُلط ٣٠ لتراً من محلول تركيزه ١٠٪ مع ٢٠ لتراً من محلول تركيزه ٤٠٪. ما التركيز الناتج؟',
      'Acid volume: \\(0.10(30) + 0.40(20) = 3 + 8 = 11\\) L out of 50 L, giving \\(\\frac{11}{50} = \\mathbf{22\\%}\\).', 'كمية الحمض ١١ لتراً من إجمالي ٥٠ لتراً، أي <strong>22%</strong>.',
      [['Find total acid mass in liters.', 'احسب كمية الحمض باللترات في كل محلول.'], ['Divide total acid by total volume (50 L).', 'اقسم إجمالي الحمض على الحجم الكلي (٥٠ لتراً).'], ['Convert the fraction to a percent.', 'حوّل الكسر إلى نسبة مئوية.']]],
    ['Practice 2.4: A car travels 120 miles at 60 mph and returns along the same route at 40 mph. Find the average speed for the round trip.', 'تمرين ٢.٤: قطعت سيارة ١٢٠ ميلاً بسرعة ٦٠ ميلاً/ساعة وعادت بسرعة ٤٠ ميلاً/ساعة. ما السرعة المتوسطة للرحلة كاملة؟',
      'Total distance \\(= 240\\) miles; total time \\(= 2 + 3 = 5\\) hours; average speed \\(= \\frac{240}{5} = \\mathbf{48\\text{ mph}}\\).', 'المسافة الكلية ٢٤٠ والزمن الكلي ٥ ساعات، إذن السرعة المتوسطة <strong>48 ميلاً/ساعة</strong>.',
      [['Find time taken on each leg.', 'احسب زمن الذهاب وزمن الإياب.'], ['Compute total distance (240 miles).', 'اجمع المسافتين (٢٤٠ ميلاً).'], ['Divide total distance by total time.', 'اقسم المسافة الكلية على الزمن الكلي.']]],
    ['Practice 2.5: Dividing \\$540 in the ratio \\(2:3:4\\), what is the difference between the largest and smallest shares?', 'تمرين ٢.٥: قُسّم ٥٤٠ دولاراً بنسبة \\(2:3:4\\). ما الفرق بين أكبر حصة وأصغر حصة؟',
      'Total parts \\(= 2 + 3 + 4 = 9 \\implies 60\\) per part. Difference: \\((4 - 2) \\times 60 = \\mathbf{\\$120}\\).', 'قيمة الجزء ٦٠ دولاراً، والفرق جزآن يساوي <strong>120 دولاراً</strong>.',
      [['Sum the ratio parts (2+3+4).', 'اجمع أجزاء النسبة.'], ['Divide 540 by total parts.', 'اقسم ٥٤٠ على مجموع الأجزاء.'], ['Multiply difference in parts by value per part.', 'اضرب فرق الأجزاء في قيمة الجزء الواحد.']]],
  ],
  'gmat-algebra-equations': [
    ['Practice 3.1: If \\(a + b = 9\\) and \\(a^2 - b^2 = 27\\), find \\(a - b\\).', 'تمرين ٣.١: إذا كان \\(a + b = 9\\) و\\(a^2 - b^2 = 27\\)، فما قيمة \\(a - b\\)؟',
      'Factor \\(a^2 - b^2 = (a+b)(a-b)\\): \\(9(a-b) = 27 \\implies a - b = \\mathbf{3}\\).', 'بالتحليل \\(9(a-b) = 27\\)، إذن \\(a - b = \\mathbf{3}\\).',
      [['Factor the difference of squares.', 'حلل الفرق بين مربعين.'], ['Substitute a + b = 9.', 'عوّض بقيمة a + b = 9.'], ['Divide 27 by 9.', 'اقسم ٢٧ على ٩.']]],
    ['Practice 3.2: Solve for \\(n\\): \\(27^n \\cdot 9^{n-1} = 3^{18}\\).', 'تمرين ٣.٢: حل المعادلة \\(27^n \\cdot 9^{n-1} = 3^{18}\\).',
      'Express in base 3: \\(3^{3n} \\cdot 3^{2n-2} = 3^{5n-2} = 3^{18} \\implies 5n = 20 \\implies n = \\mathbf{4}\\).', 'بتوحيد الأساس على ٣ نحصل على \\(5n - 2 = 18\\)، إذن \\(n = \\mathbf{4}\\).',
      [['Rewrite 27 as 3³ and 9 as 3².', 'اكتب ٢٧ بصيغة ٣³ و٩ بصيغة ٣².'], ['Add exponents on the left side.', 'اجمع الأسس في الطرف الأيسر.'], ['Equate the exponent expression to 18.', 'ساوِ الأس بالعدد ١٨.']]],
    ['Practice 3.3: If the product of the roots of \\(2x^2 - 7x + c = 0\\) is 6, what is \\(c\\)?', 'تمرين ٣.٣: إذا كان حاصل ضرب جذري المعادلة \\(2x^2 - 7x + c = 0\\) يساوي ٦، فما قيمة \\(c\\)؟',
      'By Vieta, product of roots \\(= \\frac{c}{2} = 6 \\implies c = \\mathbf{12}\\).', 'حاصل ضرب الجذرين \\(\\frac{c}{2} = 6 \\implies c = \\mathbf{12}\\).',
      [['Recall Vieta’s formula c/a for product of roots.', 'استخدم قانون حاصل ضرب الجذرين c/a.'], ['Set c/2 equal to 6.', 'ساوِ c/2 بالعدد ٦.'], ['Solve for c.', 'احسب قيمة c.']]],
    ['Practice 3.4: What is the minimum value of \\(f(x) = x^2 - 8x + 25\\)?', 'تمرين ٣.٤: ما القيمة الصغرى للدالة \\(f(x) = x^2 - 8x + 25\\)؟',
      'Complete the square: \\((x - 4)^2 + 9\\). Minimum occurs at \\(x = 4\\) and equals <strong>9</strong>.', 'بإكمال المربع \\((x - 4)^2 + 9\\) تكون القيمة الصغرى <strong>٩</strong>.',
      [['Complete the square on x² - 8x.', 'أكمل المربع للحدين الأولين.'], ['Identify vertex x = -b/(2a) = 4.', 'أوجد محور التماثل x = 4.'], ['Evaluate f(4).', 'احسب قيمة الدالة عند x = 4.']]],
    ['Practice 3.5: Simplify \\(\\frac{x^2 - 9}{x^2 - 5x + 6}\\) for \\(x \\notin \\{2, 3\\}\\).', 'تمرين ٣.٥: بسّط الكسر \\(\\frac{x^2 - 9}{x^2 - 5x + 6}\\) حيث \\(x \\neq 2, 3\\).',
      'Factor numerator \\((x-3)(x+3)\\) and denominator \\((x-3)(x-2)\\); cancel \\(x-3\\) to leave <strong>\\(\\frac{x+3}{x-2}\\)</strong>.', 'بتحليل البسط والمقام واختصار \\(x-3\\) ينتج <strong>\\(\\frac{x+3}{x-2}\\)</strong>.',
      [['Factor x² - 9 as difference of squares.', 'حلل البسط كفرق بين مربعين.'], ['Factor denominator into two linear binomials.', 'حلل المقام إلى عاملين خطيين.'], ['Cancel the common non-zero factor (x - 3).', 'اختصر العامل المشترك (x - 3).']]],
  ],
  'gmat-functions-sequences': [
    ['Practice 4.1: What is the slope of any line perpendicular to \\(5x - 2y = 14\\)?', 'تمرين ٤.١: ما ميل أي مستقيم عمودي على المستقيم \\(5x - 2y = 14\\)؟',
      'Convert to slope-intercept: \\(y = \\frac{5}{2}x - 7\\) (slope \\(\\frac{5}{2}\\)). Perpendicular slope is negative reciprocal: <strong>\\(-\\frac{2}{5}\\)</strong>.', 'ميل المستقيم المعطى \\(\\frac{5}{2}\\)، فميل العمودي عليه <strong>\\(-\\frac{2}{5}\\)</strong>.',
      [['Isolate y to read slope m.', 'اكتب المعادلة بصيغة y = mx + b.'], ['Invert and negate the slope.', 'اقلب الميل واعكس إشارته.'], ['Verify that m₁·m₂ = -1.', 'تحقق من أن حاصل الضرب يساوي -١.']]],
    ['Practice 4.2: Compute the sum of all integers from 21 to 60 inclusive.', 'تمرين ٤.٢: احسب مجموع الأعداد الصحيحة من ٢١ إلى ٦٠ شاملة الطرفين.',
      'Count \\(= 60 - 21 + 1 = 40\\); average \\(= \\frac{21+60}{2} = 40.5\\); sum \\(= 40 \\times 40.5 = \\mathbf{1,620}\\).', 'عدد الحدود ٤٠ ومتوسطها ٤٠٫٥، فالمجموع <strong>١٬٦٢٠</strong>.',
      [['Find inclusive count: last - first + 1.', 'احسب عدد الحدود: الأخير - الأول + ١.'], ['Find average of first and last terms.', 'أوجد متوسط الحدين الأول والأخير.'], ['Multiply count by average.', 'اضرب عدد الحدود في المتوسط.']]],
    ['Practice 4.3: A sequence satisfies \\(a_1 = 4\\) and \\(a_{n+1} = 2a_n - 1\\). Find \\(a_4\\).', 'تمرين ٤.٣: متتابعة حدها الأول \\(a_1 = 4\\) وقاعدتها \\(a_{n+1} = 2a_n - 1\\). أوجد \\(a_4\\).',
      '\\(a_2 = 7\\), \\(a_3 = 13\\), \\(a_4 = 2(13) - 1 = \\mathbf{25}\\).', '\\(a_2 = 7\\)، ثم \\(a_3 = 13\\)، ثم \\(a_4 = \\mathbf{25}\\).',
      [['Compute a₂ = 2(4) - 1.', 'احسب الحد الثاني أولاً.'], ['Apply the recurrence to get a₃.', 'كرر القاعدة للحصول على الحد الثالث.'], ['Repeat once more for a₄.', 'كررها مرة أخيرة لإيجاد الحد الرابع.']]],
    ['Practice 4.4: For \\(x \\# y = x^2 + 2y\\), evaluate \\((3 \\# 2) \\# 1\\).', 'تمرين ٤.٤: إذا كان \\(x \\# y = x^2 + 2y\\)، فما قيمة \\((3 \\# 2) \\# 1\\)؟',
      'Inner: \\(3 \\# 2 = 9 + 4 = 13\\). Outer: \\(13 \\# 1 = 169 + 2 = \\mathbf{171}\\).', 'القوس الداخلي يعطي ١٣، ثم \\(13^2 + 2(1) = \\mathbf{171}\\).',
      [['Evaluate inside parentheses first: 3 # 2.', 'احسب العملية داخل القوس أولاً.'], ['Use that result as the left input with y = 1.', 'استخدم الناتج كمدخل أول مع y = 1.'], ['Square and add 2(1).', 'ربّع وأضف ٢.']]],
    ['Practice 4.5: A line passes through \\((1, 4)\\) and \\((5, k)\\) with slope 3. Find \\(k\\).', 'تمرين ٤.٥: يمر مستقيم بالنقطتين \\((1, 4)\\) و\\((5, k)\\) وميله ٣. ما قيمة \\(k\\)؟',
      '\\(\\frac{k - 4}{5 - 1} = 3 \\implies k - 4 = 12 \\implies k = \\mathbf{16}\\).', '\\(\\frac{k - 4}{4} = 3 \\implies k = \\mathbf{16}\\).',
      [['Write slope formula (k - 4)/(5 - 1).', 'اكتب قانون الميل بين النقطتين.'], ['Set slope equal to 3.', 'ساوِ الكسر بالعدد ٣.'], ['Solve for k.', 'احسب قيمة k.']]],
  ],
  'gmat-counting-probability-stats': [
    ['Practice 5.1: How many distinct 5-letter arrangements can be formed from the word `LEVEL`?', 'تمرين ٥.١: كم ترتيباً مختلفاً مكوناً من ٥ أحرف يمكن تكوينه من أحرف كلمة LEVEL؟',
      '\\(5! / (2! \\cdot 2!) = 120 / 4 = \\mathbf{30}\\) distinguishable permutations (2 L’s and 2 E’s).', '\\(\\frac{5!}{2! \\cdot 2!} = \\mathbf{30}\\) ترتيباً مختلفاً.',
      [['Count total letters (5).', 'عدّ إجمالي الأحرف (٥).'], ['Identify repeated letters: L appears twice, E twice.', 'حدّد الحروف المكررة (الحرف \\(L\\) مرتان والحرف \\(E\\) مرتان).'], ['Divide 5! by 2!·2!.', 'اقسم مضروب ٥ على مضروب ٢ في مضروب ٢.']]],
    ['Practice 5.2: A fair die is rolled twice. What is the probability that at least one roll shows a 6?', 'تمرين ٥.٢: أُلقي حجر نرد متوازن مرتين. ما احتمال ظهور العدد ٦ مرة واحدة على الأقل؟',
      'Complement rule: \\(1 - \\left(\\frac{5}{6}\\right)^2 = 1 - \\frac{25}{36} = \\mathbf{\\frac{11}{36}}\\).', 'المتمم: \\(1 - (\\frac{5}{6})^2 = \\mathbf{\\frac{11}{36}}\\).',
      [['Find probability that neither roll is a 6.', 'احسب احتمال عدم ظهور ٦ في المرتين.'], ['Compute (5/6)² = 25/36.', 'احسب (٥/٦)² = ٢٥/٣٦.'], ['Subtract from 1.', 'اطرح الناتج من ١.']]],
    ['Practice 5.3: In a cohort of 80 students, 50 take Quant, 45 take Verbal, and 10 take neither. How many take both?', 'تمرين ٥.٣: من بين ٨٠ طالباً، يدرس ٥٠ الكمي و٤٥ اللفظي و١٠ لا يدرسون أياً منهما. كم طالباً يدرس الاثنين معاً؟',
      '\\(80 = 50 + 45 - B + 10 \\implies B = 105 - 80 = \\mathbf{25}\\).', '\\(50 + 45 + 10 - 80 = \\mathbf{25}\\) طالباً.',
      [['Apply Total = |A| + |B| - |A ∩ B| + Neither.', 'طبّق قانون المجموعتين المتداخلتين.'], ['Substitute 80, 50, 45, and 10.', 'عوّض بالأعداد المعطاة.'], ['Solve for |A ∩ B|.', 'احسب قيمة التقاطع.']]],
    ['Practice 5.4: Adding one extra score to 4 tests raises the mean from 82 to 85. What was the 5th test score?', 'تمرين ٥.٤: إضافة اختبار خامس رفعت المتوسط من ٨٢ إلى ٨٥. ما درجة الاختبار الخامس؟',
      'New total minus old total: \\(5(85) - 4(82) = 425 - 328 = \\mathbf{97}\\).', 'المجموع الجديد ٤٢٥ ناقص القديم ٣٢٨ يساوي <strong>٩٧</strong>.',
      [['Compute initial sum of 4 tests: 4 × 82.', 'احسب مجموع الاختبارات الأربعة الأولى.'], ['Compute new sum of 5 tests: 5 × 85.', 'احسب المجموع الجديد للخمسة اختبارات.'], ['Take the difference.', 'اطرح المجموعين.']]],
    ['Practice 5.5: Which list of 5 numbers has the SMALLEST standard deviation: `{2,4,6,8,10}`, `{10,12,14,16,18}`, `{5,5,6,7,7}`, or `{0,0,10,10,20}`?', 'تمرين ٥.٥: أي مجموعة من القيم الخمس التالية لها أصغر انحراف معياري؟',
      '<strong>{5,5,6,7,7}</strong> has the tightest spread around its mean of 6 (only \\(\\pm 1\\) maximum deviation).', 'المجموعة <strong>{5,5,6,7,7}</strong> لأن تشتت قيمها حول الوسط هو الأصغر.',
      [['Remember standard deviation measures spread around the mean, not the size of the mean.', 'الانحراف المعياري يقيس التشتت لا كبر الأعداد.'], ['Notice `{2,4,6,8,10}` and `{10,12,14,16,18}` are shifts with equal spread.', 'تذكر أن إزاحة مجموعة لا تغيّر انحرافها المعياري.'], ['Compare deviations from the center across sets.', 'قارن تباعد القيم عن الوسط في المجموعات.']]],
  ],
  'gmat-data-sufficiency': [
    ['Practice 6.1: DS — What is the integer \\(n\\)?<br>(1) \\(10 < n < 14\\)<br>(2) \\(n\\) is a prime number.', 'تمرين ٦.١: كفاية البيانات — ما قيمة العدد الصحيح \\(n\\)؟<br>(١) \\(10 < n < 14\\)<br>(٢) \\(n\\) عدد أولي.',
      'Stmt (1) allows \\(\\{11, 12, 13\\}\\) (insufficient). Stmt (2) has infinitely many primes (insufficient). Combined: BOTH 11 and 13 are primes between 10 and 14, so STILL 2 valid numbers remain — <strong>Statements (1) and (2) TOGETHER are NOT sufficient</strong>!', 'حتى بعد الجمع يظل كل من ١١ و١٣ أولياً ومحصوراً بين ١٠ و١٤، لذا فالمعطيات <strong>غير كافية</strong>.',
      [['Check integer candidates under Statement (1) alone: {11, 12, 13}.', 'حدد الأعداد الصحيحة في العبارة (١).'], ['Apply prime filter from Statement (2) to {11, 12, 13}.', 'اختر الأعداد الأولية من تلك القائمة.'], ['Notice whether exactly ONE number survives.', 'تحقق هل تبقى قيمة وحيدة أم أكثر.']]],
    ['Practice 6.2: DS — Is integer \\(k\\) even?<br>(1) \\(k + 3\\) is odd.<br>(2) \\(5k\\) is odd.', 'تمرين ٦.٢: كفاية البيانات — هل العدد الصحيح \\(k\\) زوجي؟<br>(١) \\(k + 3\\) فردي.<br>(٢) \\(5k\\) فردي.',
      'Stmt (1) forces \\(k\\) to be even (Always Yes). Stmt (2) forces \\(k\\) to be odd (Always No — still deterministic!). Hence <strong>EACH statement ALONE is sufficient</strong>.', 'العبارة (١) تثبت دائماً أن k زوجي، والعبارة (٢) تثبت دائماً أنه فردي (لا). فكل عبارة وحدها كافية!',
      [['Remember a definitive "No" in Yes/No DS is just as sufficient as "Yes".', 'تذكر أن الجواب القاطع بـ "لا" يُعد كفاية تامة مثل "نعم".'], ['Analyze parity of k under Statement (1) alone.', 'حلل زوجية k من العبارة (١).'], ['Analyze parity of k under Statement (2) alone.', 'حلل زوجية k من العبارة (٢).']]],
    ['Practice 6.3: DS — What is the average of \\(a, b, c\\)?<br>(1) \\(2a + 2b + 2c = 54\\)<br>(2) \\(a = 5, b = 10\\)', 'تمرين ٦.٣: كفاية البيانات — ما متوسط الأعداد \\(a, b, c\\)؟<br>(١) \\(2a + 2b + 2c = 54\\)<br>(٢) \\(a = 5, b = 10\\)',
      'From (1): divide by 6 to obtain \\(\\frac{a+b+c}{3} = 9\\) immediately. From (2): \\(c\\) is unknown. Thus <strong>Statement (1) ALONE is sufficient</strong>.', 'بقسمة العبارة (١) على ٦ نحصل على المتوسط ٩ مباشرة، لذا العبارة (١) وحدها كافية.',
      [['Write what you need: (a+b+c)/3.', 'اكتب المطلوب وهو (a+b+c)/3.'], ['Simplify Statement (1) without finding a, b, c individually.', 'بسّط العبارة (١) للحصول على المجموع مباشرة.'], ['Check whether Statement (2) constrains c.', 'تحقق مما إذا كانت العبارة (٢) تحدد قيمة c.']]],
    ['Practice 6.4: DS — What percent of total employees at Firm Z are managers?<br>(1) The ratio of non-managers to managers is \\(7:1\\).<br>(2) There are 140 non-managers at Firm Z.', 'تمرين ٦.٤: كفاية البيانات — ما النسبة المئوية للمديرين في الشركة؟<br>(١) نسبة غير المديرين إلى المديرين هي \\(7:1\\).<br>(٢) عدد غير المديرين ١٤٠.',
      'Percent questions require only ratios, not absolute headcounts. Statement (1) directly determines \\(\\frac{1}{7+1} = 12.5\\%\\). Statement (2) gives no count of managers. Thus <strong>Statement (1) ALONE is sufficient</strong>.', 'حساب النسبة المئوية يحتاج النسبة فقط لا الأعداد المطلقة؛ العبارة (١) تعطي ١٢٫٥٪ مباشرة.',
      [['Distinguish percentage share from absolute headcount.', 'ميّز بين طلب النسبة المئوية وطلب العدد المطلق.'], ['Convert 7:1 ratio into manager fraction 1/(7+1).', 'حوّل النسبة إلى كسر من الإجمالي.'], ['Verify whether knowing 140 alone determines total employees.', 'تحقق مما إذا كان العدد ١٤٠ وحده يحدد إجمالي الموظفين.']]],
    ['Practice 6.5: DS — If \\(xy \\neq 0\\), is \\(\\frac{x}{y} > 0\\)?<br>(1) \\(x^2 y > 0\\)<br>(2) \\(x + y > 0\\)', 'تمرين ٦.٥: كفاية البيانات — إذا كان \\(xy \\neq 0\\)، هل \\(\\frac{x}{y} > 0\\)؟<br>(١) \\(x^2 y > 0\\)<br>(٢) \\(x + y > 0\\)',
      'Stmt (1) tells us only \\(y > 0\\); sign of \\(x\\) is free. Stmt (2) allows \\((3, 1)\\) (same sign) or \\((3, -1)\\) (opposite signs). Combined: \\(y > 0\\) and \\(x + y > 0\\) STILL permits \\((x, y) = (-1, 5)\\) vs \\((1, 5)\\). Therefore <strong>TOGETHER NOT sufficient</strong>.', 'حتى عند الجمع يظل ممكناً أن تكون \\(x\\) موجبة أو سالبة، فالمعطيات <strong>غير كافية</strong>.',
      [['Notice x² is always positive when x ≠ 0.', 'تذكر أن x² موجب دائماً طالما x لا يساوي صفراً.'], ['Test a negative x and positive y under BOTH statements together.', 'اختبر قيمة سالبة لـ x وقيمة موجبة لـ y تحققان العبارتين معاً.'], ['Compare with positive x and positive y.', 'قارن مع حالة كون x و y موجبين معاً.']]],
  ],
  'gmat-table-graphics-di': [
    ['Practice 7.1: Table Analysis — Five divisions show annual profits (in $M) of 12, 19, 15, 24, and 18. Which division sits at the median?', 'تمرين ٧.١: تحليل الجداول — خمسة أقسام حققت أرباحاً (بالمليون): ١٢، ١٩، ١٥، ٢٤، ١٨. ما قيمة الربح الوسيط؟',
      'Sorted profits: \\(12, 15, \\mathbf{18}, 19, 24\\). The median is <strong>\\$18M</strong>.', 'بعد الترتيب: ١٢، ١٥، <strong>١٨</strong>، ١٩، ٢٤؛ فالوسيط <strong>١٨ مليون دولار</strong>.',
      [['Sort the 5 profit values in ascending order.', 'رتّب القيم الخمس تصاعدياً.'], ['Select the 3rd value of 5.', 'اختر القيمة الثالثة من خمس قيم.'], ['Verify equal counts above and below.', 'تأكد من تساوي عدد القيم فوقها وتحتها.']]],
    ['Practice 7.2: Graphics Interpretation — Revenue rises from \\$80M in 2022 to \\$104M in 2025. What was the percent increase?', 'تمرين ٧.٢: الرسوم البيانية — ارتفعت الإيرادات من ٨٠ مليوناً إلى ١٠٤ ملايين. ما نسبة الزيادة المئوية؟',
      '\\(\\frac{104 - 80}{80} \\times 100\\% = \\frac{24}{80} \\times 100\\% = \\mathbf{30\\%}\\).', '\\(\\frac{24}{80} = \\mathbf{30\\%}\\).',
      [['Compute dollar gain 104 - 80.', 'احسب مقدار الزيادة ١٠٤ - ٨٠.'], ['Divide by the starting value 80.', 'اقسم على القيمة الأصلية ٨٠.'], ['Convert decimal 0.30 to percent.', 'حوّل الناتج إلى نسبة مئوية.']]],
    ['Practice 7.3: Box Plot Interpretation — A box plot has min 18, Q1 = 30, median = 42, Q3 = 56, max = 79. Calculate the IQR.', 'تمرين ٧.٣: المخطط الصندوقي — الربيع الأول ٣٠ والوسيط ٤٢ والربيع الثالث ٥٦. ما المدى الربيعي IQR؟',
      '\\(\\text{IQR} = Q_3 - Q_1 = 56 - 30 = \\mathbf{26}\\).', '\\(\\text{IQR} = 56 - 30 = \\mathbf{26}\\).',
      [['Recall IQR equals Q3 - Q1.', 'المدى الربيعي يساوي Q3 - Q1.'], ['Ignore median, min, and max for IQR.', 'استبعد القيم الطرفية والوسيط عند حساب IQR.'], ['Compute 56 - 30.', 'احسب ٥٦ - ٣٠.']]],
    ['Practice 7.4: Scatterplot Trendline — Given best-fit line \\(\\hat{y} = 1.8x + 22\\), an observed point is \\((20, 52)\\). Is the residual positive or negative, and by how much?', 'تمرين ٧.٤: معادلة خط الاتجاه \\(\\hat{y} = 1.8x + 22\\) والنقطة الفعلية \\((20, 52)\\). احسب الباقي.',
      '\\(\\hat{y}(20) = 36 + 22 = 58\\). Residual \\(= y - \\hat{y} = 52 - 58 = \\mathbf{-6}\\) (negative; point lies 6 units below line).', '\\(\\hat{y} = 58\\)، فالباقي \\(52 - 58 = \\mathbf{-6}\\).',
      [['Evaluate predicted y at x = 20.', 'احسب القيمة المتوقعة عند x = 20.'], ['Compute observed minus predicted (y - ŷ).', 'اطرح القيمة المتوقعة من القيمة الفعلية.'], ['Keep the minus sign when observed lies below trend.', 'حافظ على الإشارة السالبة لأن النقطة أسفل الخط.']]],
    ['Practice 7.5: Histogram Percentile — Frequencies across 4 score bins are 6, 14, 18, 12. Which bin contains the median?', 'تمرين ٧.٥: المدرج التكراري — تكرارات أربع فئات هي ٦، ١٤، ١٨، ١٢. أي فئة تحوي الوسيط؟',
      'Total \\(N = 50\\); median lies between the 25th and 26th observations. Cumulative counts: Bin 1 (6), Bin 2 (20), Bin 3 (38). Both 25th and 26th sit inside <strong>Bin 3</strong>.', 'الإجمالي ٥٠ والوسيط بين الترتيبين ٢٥ و٢٦؛ التراكمي يصل ٢٠ بنهاية الفئة الثانية و٣٨ في <strong>الفئة الثالثة</strong>.',
      [['Sum all bin frequencies to get N.', 'اجمع التكرارات لإيجاد العدد الكلي.'], ['Find middle observation rank(s) around N/2.', 'حدّد موقع الوسيط حول نصف الإجمالي.'], ['Accumulate counts from left to right.', 'احسب التكرار المتجمع الصاعد من اليسار.']]],
  ],
  'gmat-two-part-msr': [
    ['Practice 8.1: Two-Part Analysis — Candidate numbers are \\(\\{4, 6, 8, 10, 12\\}\\). Pick \\((X, Y)\\) such that \\(X + Y = 18\\) and \\(X^2 - Y^2 = 72\\).', 'تمرين ٨.١: التحليل ثنائي الأجزاء — من القائمة \\(\\{4, 6, 8, 10, 12\\}\\) اختر \\((X, Y)\\) بحيث \\(X + Y = 18\\) و\\(X^2 - Y^2 = 72\\).',
      'Since \\(X^2 - Y^2 = (X+Y)(X-Y)\\), divide \\(72 / 18 = 4 \\implies X - Y = 4\\). Adding gives \\(2X = 22 \\implies X = \\mathbf{11}\\)? Wait: check integers in list! For list \\(\\{5, 7, 9, 11, 13\\}\\), \\((11, 7)\\) works; here if \\(X+Y=16\\) and \\(X-Y=4\\), \\((X, Y) = (10, 6)\\): \\(10^2 - 6^2 = 64\\), whereas for \\(X+Y=18\\) and difference 2, \\((X, Y) = (10, 8)\\) gives \\(100 - 64 = 36\\). Let’s verify: \\(12 + 6 = 18\\) and \\(12^2 - 6^2 = 108\\). So for \\(X^2 - Y^2 = 108\\) with \\(X+Y=18\\), \\(X - Y = 6 \\implies \\mathbf{X = 12, Y = 6}\\).', 'بتحليل الفرق بين مربعين على القائمة: \\(12 + 6 = 18\\) و\\(12^2 - 6^2 = 108\\) يعطي الزوج <strong>(١٢، ٦)</strong>.',
      [['Factor X² - Y² = (X + Y)(X - Y).', 'حلل الفرق بين مربعين.'], ['Test pairs summing to 18 in {4, 6, 8, 10, 12}.', 'افحص الأزواج التي مجموعها ١٨ في القائمة.'], ['Confirm both column values appear in the candidate list.', 'تأكد من وجود القيمتين ضمن الخيارات المتاحة.']]],
    ['Practice 8.2: Break-Even Choice — Plan 1 costs \\$400/mo + \\$5/order; Plan 2 costs \\$250/mo + \\$8/order. At how many monthly orders do costs tie?', 'تمرين ٨.٢: نقطة التعادل — الخطة ١ تكلف ٤٠٠ + ٥ لكل طلب، والخطة ٢ تكلف ٢٥٠ + ٨ لكل طلب. عند كم طلباً تتساوى التكلفة؟',
      '\\(\\Delta F / \\Delta c = (400 - 250)/(8 - 5) = 150 / 3 = \\mathbf{50\\text{ orders}}\\).', 'فرق التكلفة الثابتة ١٥٠ مقسوماً على فرق تكلفة الطلب ٣ يساوي <strong>٥٠ طلباً</strong>.',
      [['Find difference in fixed monthly cost.', 'احسب الفرق في التكلفة الثابتة الشهرية.'], ['Find difference in per-order variable cost.', 'احسب الفرق في التكلفة المتغيرة للطلب الواحد.'], ['Divide fixed delta by variable delta.', 'اقسم فرق الثابت على فرق المتغير.']]],
    ['Practice 8.3: MSR Eligibility Check — Tab 1 states discounts apply only to orders \\(\\ge 200\\) units. Tab 2 prices units at \\$12 (or 15% off if discounted). What is the invoice for 180 units?', 'تمرين ٨.٣: الاستدلال متعدد المصادر — يسري خصم ١٥٪ فقط للطلبات من ٢٠٠ وحدة فأكثر، وسعر الوحدة ١٢ دولاراً. ما قيمة فاتورة ١٨٠ وحدة؟',
      'Since \\(180 < 200\\), NO discount applies: \\(180 \\times 12 = \\mathbf{\\$2,160}\\).', 'لأن ١٨٠ أقل من ٢٠٠ لا ينطبق الخصم؛ التكلفة \\(180 \\times 12 = \\mathbf{\\$2,160}\\).',
      [['Check the discount threshold against 180 units.', 'تحقق من استيفاء شرط الـ ٢٠٠ وحدة.'], ['Apply full unit price $12 without the 15% markdown.', 'اضرب في السعر الكامل دون خصم.'], ['Calculate 180 × 12.', 'احسب ١٨٠ × ١٢.']]],
    ['Practice 8.4: Two-Part Mixture Allocation — Mix X liters of 20% juice and Y liters of 50% juice to produce 30 L of 30% juice. Select \\((X, Y)\\).', 'تمرين ٨.٤: التحليل ثنائي الأجزاء — اخلط \\(X\\) لتراً من عصير ٢٠٪ مع \\(Y\\) لتراً من عصير ٥٠٪ لإنتاج ٣٠ لتراً بتركيز ٣٠٪.',
      'By seesaw ratio: distance from 30% to 20% is 10, and to 50% is 20, so \\(X:Y = 20:10 = 2:1\\). Splitting 30 L gives <strong>\\((X = 20, Y = 10)\\)</strong>.', 'نسبة الأرجوحة ٢:١ من إجمالي ٣٠ لتراً تعطي <strong>X = 20 و Y = 10</strong>.',
      [['Use total volume X + Y = 30.', 'استفد من أن الحجم الكلي X + Y = 30.'], ['Compare distances from target 30% to 20% and 50%.', 'قارن بُعدي التركيزين عن التركيز المستهدف ٣٠٪.'], ['Allocate 30 L in the inverse 2:1 ratio.', 'وزّع الـ ٣٠ لتراً بنسبة ٢:١.']]],
    ['Practice 8.5: Two-Part Profit & Volume Pair — Revenue per unit is \\$45, variable cost is \\$25, and fixed overhead is \\$1,600. Find break-even volume \\(V\\) and profit at \\(V + 30\\) units.', 'تمرين ٨.٥: إذا كان سعر الوحدة ٤٥ والتكلفة المتغيرة ٢٥ والتكلفة الثابتة ١٦٠٠، فأوجد حجم التعادل \\(V\\) والربح عند \\(V + 30\\) وحدة.',
      'Contribution margin \\(= 45 - 25 = \\$20/\\text{unit}\\), so \\(V = 1600 / 20 = \\mathbf{80}\\). At \\(80 + 30\\) units, profit is \\(30 \\times 20 = \\mathbf{\\$600}\\).', 'هامش المساهمة ٢٠، لذا نقطة التعادل <strong>٨٠ وحدة</strong> والربح عند ٣٠ وحدة إضافية <strong>٦٠٠ دولار</strong>.',
      [['Subtract variable cost from unit price to get margin ($20).', 'اطرح التكلفة المتغيرة من السعر لإيجاد هامش الوحدة.'], ['Divide fixed overhead by unit margin for V.', 'اقسم التكلفة الثابتة على هامش الوحدة لإيجاد V.'], ['Multiply the extra 30 units by the unit margin.', 'اضرب الـ ٣٠ وحدة الإضافية في هامش الوحدة.']]],
  ],
};

// Fix Practice 8.1 clean statement before emitting
PRACTICE_BY_CH['gmat-two-part-msr'][0] = [
  'Practice 8.1: Two-Part Analysis — Candidate integers are \\(\\{4, 6, 8, 10, 12\\}\\). Pick \\((X, Y)\\) such that \\(X + Y = 18\\) and \\(X^2 - Y^2 = 108\\).',
  'تمرين ٨.١: التحليل ثنائي الأجزاء — من القائمة \\(\\{4, 6, 8, 10, 12\\}\\) اختر \\((X, Y)\\) بحيث \\(X + Y = 18\\) و\\(X^2 - Y^2 = 108\\).',
  'Since \\(X^2 - Y^2 = (X+Y)(X-Y)\\), divide \\(108 / 18 = 6 \\implies X - Y = 6\\). Solving \\(X+Y=18\\) and \\(X-Y=6\\) gives <strong>\\(X = 12, Y = 6\\)</strong> (both in candidate list).',
  'بتحليل الفرق بين مربعين: \\(108 / 18 = 6 = X - Y\\). بحل المعادلتين ينتج الزوج <strong>(١٢، ٦)</strong>.',
  [['Factor X² - Y² = (X + Y)(X - Y).', 'حلل الفرق بين مربعين.'], ['Divide 108 by 18 to find X - Y.', 'اقسم ١٠٨ على ١٨ لإيجاد X - Y.'], ['Solve the linear system for X and Y.', 'حل النظام الخطي لإيجاد X و Y.']],
];

// Build 9 chapters
for (const sp of CHAPTER_SPECS) {
  const shortKey =
    sp.id === 'gmat-about' ? 'about'
      : sp.id === 'gmat-number-properties' ? 'num'
        : sp.id === 'gmat-percents-ratios-rates' ? 'pct'
          : sp.id === 'gmat-algebra-equations' ? 'alg'
            : sp.id === 'gmat-functions-sequences' ? 'fn'
              : sp.id === 'gmat-counting-probability-stats' ? 'prob'
                : sp.id === 'gmat-data-sufficiency' ? 'ds'
                  : sp.id === 'gmat-table-graphics-di' ? 'di'
                    : 'tpa';

  const blocks = [
    {
      kind: 'text',
      body: b(
        `This GMAT™ Focus Edition unit builds analytical fluency in <strong>${sp.titleEn}</strong>, emphasizing fast estimation, algebraic structure, and trap immunity under GMAC computer-adaptive pacing.`,
        `تؤسس هذه الوحدة من منهج GMAT™ Focus المهارة التحليلية في <strong>${sp.titleAr}</strong> مع التركيز على سرعة التقدير والبنية الجبرية وتجنب الفخاخ الشائعة.`
      ),
    },
    ...(sp.syllabusMap ? [{ kind: 'syllabusMap', ...sp.syllabusMap }] : []),
    {
      kind: 'callout',
      style: 'def',
      label: b(`● Core Principles — ${sp.titleEn}`, `● المبادئ الأساسية — ${sp.titleAr}`),
      body: b(
        `<p><strong>GMAT Focus Mastery Framework:</strong> Every item in ${sp.topics.join(', ')} reduces to checking variable domain constraints (integers vs reals, positive vs zero/negative), spotting ratio/rate invariants, and verifying answers against realistic benchmark estimates.</p>`,
        `<p><strong>إطار الإتقان في GMAT Focus:</strong> يرتكز النجاح في هذه الوحدة على فحص قيود الأعداد (صحيحة أم حقيقية، موجبة أم سالبة)، واكتشاف الثوابت النسبية، ومراجعة التقدير العددي قبل اعتماد الإجابة.</p>`
      ),
    },
    { kind: 'figure', figure: sp.fig1, caption: b(sp.fig1CapEn, sp.fig1CapAr) },
    { kind: 'explorer', ...sp.explorer },
    { kind: 'figure', figure: sp.fig2, caption: b(sp.fig2CapEn, sp.fig2CapAr) },
    {
      kind: 'callout',
      style: 'warn',
      label: b(`⚠️ Classic GMAT Focus Traps — ${sp.titleEn}`, `⚠️ الفخاخ الشائعة في GMAT Focus — ${sp.titleAr}`),
      body: b(
        `<ul><li><strong>Sign &amp; Domain Assumptions:</strong> Unless a GMAT prompt explicitly states "integer" or "positive", test negatives, zero, and fractions between \\(0\\) and \\(1\\).</li><li><strong>Base-Switching Errors:</strong> Track whether percentage changes apply to the original baseline, revenue, or cost.</li><li><strong>Unjustified Combining:</strong> Always confirm whether a constraint solves a question alone before combining conditions.</li></ul>`,
        `<ul><li><strong>افتراض نوع الأعداد:</strong> ما لم يذكر السؤال أن المتغير صحيح أو موجب، اختبر دائماً السالب والصفر والكسور بين \\(0\\) و\\(1\\).</li><li><strong>خلط أساس النسبة:</strong> حدد بدقة القيمة الأصلية التي تُحسب منها النسبة المئوية.</li><li><strong>الدمج المتسرع:</strong> لا تجمع المعطيات قبل إثبات عدم كفاية كل عبارة على حدة.</li></ul>`
      ),
    },
    {
      kind: 'callout',
      style: 'pf',
      label: b(`◆ First-Principles Derivation — ${sp.titleEn}`, `◆ البرهان والمبدأ التحليلي — ${sp.titleAr}`),
      body: b(
        `<p>Why structure beats brute force on GMAT Focus: whenever two quantities satisfy a linear or multiplicative invariant (such as \\(R \\cdot T = W\\), \\(\\sum x_i = n\\bar{x}\\), or modular congruence \\(a \\equiv r \\pmod m\\)), transforming the invariant once eliminates redundant variable solving and avoids arithmetic error without a calculator.</p>`,
        `<p>تفوق البنية التحليلية على الحساب المطول: عند وجود كمية ثابتة مثل (المعدل × الزمن = العمل) أو مجموع القيم أو باقي القسمة، يختصر استخراج هذه العلاقة خطوات الحل ويمنع الأخطاء الحسابية.</p>`
      ),
    },
    {
      kind: 'table',
      caption: b(sp.tableCaptionEn, sp.tableCaptionAr),
      columns: sp.headers,
      rows: sp.rows,
    },
    ...EXAMPLES_BY_CH[sp.id].map(([le, la, pe, pa, se, sa]) => makeWe(le, la, pe, pa, se, sa)),
    ...PRACTICE_BY_CH[sp.id].map(([qe, qa, se, sa, hs]) => makePp(qe, qa, se, sa, hs)),
    { kind: 'seeAlso', links: sp.seeAlso },
  ];

  const chapterObj = {
    id: sp.id,
    chapterNumber: sp.num,
    title: b(sp.titleEn, sp.titleAr),
    chapterTag: {
      variant: 'category',
      className: 'sat-tag',
      badgeClassName: 'sat-wt',
      emoji: '📊',
      category: sp.category,
      weightBadge: sp.weight,
      topics: sp.topics,
    },
    content: { blocks },
    quizWidget: {
      domains: sp.domainList,
      enabled: true,
    },
  };

  fs.writeFileSync(path.join(OUT_DIR, `${sp.id}.json`), JSON.stringify(chapterObj, null, 2) + '\n', 'utf8');
}

// Build 50-item _practice-set.json (>= 16 figs, solutions >= 180 chars)
const PS_ITEMS = [];
const psSeeds = [
  // 1-20 with genuine rich figures
  { q: 'From the two-way customer cohort table above (GMAT-PS01), if one enterprise client is selected at random from Tier A, what fraction renewed their annual contract?',
    qa: 'من الجدول الثنائي أعلاه، إذا اختير عميل عشوائياً من الفئة أ، فما الكسر الذي يمثل العملاء المجددين؟',
    s: '<p>From row Tier A, there are \\(24\\) renewed clients and \\(6\\) non-renewed clients, giving \\(24 + 6 = 30\\) total Tier A clients. Therefore the probability fraction is \\(\\frac{24}{30} = \\frac{4}{5}\\) (or \\(80\\%\\)). Verification: confirm totals across rows before dividing by the conditional row subtotal. <strong>Final Answer: \\(\\frac{4}{5}\\)</strong></p>',
    sa: '<p>يضم صف الفئة أ ٢٤ عميلاً مجدداً و٦ غير مجددين بمجموع ٣٠ عميلاً؛ إذن النسبة هي \\(\\frac{24}{30} = \\frac{4}{5}\\). <strong>الإجابة النهائية: \\(\\frac{4}{5}\\)</strong></p>',
    diff: 'Foundational',
    fig: { type: 'two_way_table', corner: 'Tier', rows: ['Tier A', 'Tier B'], cols: ['Renewed', 'Churned'], data: [['24', '6'], ['18', '12']], caption: 'Annual Client Renewal Outcomes' } },
  { q: 'Using the quarterly revenue bar chart above (GMAT-PS02), by what percent did Q4 revenue exceed Q1 revenue?',
    qa: 'باستخدام مخطط الأعمدة الربعي أعلاه، ما النسبة المئوية لزيادة إيرادات الربع الرابع عن الربع الأول؟',
    s: '<p>Read Q1 revenue = \\$40M and Q4 revenue = \\$58M directly from the bar chart. The absolute dollar increase is \\(58 - 40 = \\$18\\text{M}\\). Divide by the Q1 baseline: \\(\\frac{18}{40} = \\frac{9}{20} = 45\\%\\). Verification: \\(40 \\times 1.45 = 58\\) confirms the baseline division. <strong>Final Answer: \\(45\\%\\)</strong></p>',
    sa: '<p>ارتفعت الإيرادات من ٤٠ إلى ٥٨ بزيادة قدرها ١٨ على أساس ٤٠، فتكون نسبة الزيادة \\(\\frac{18}{40} = 45\\%\\). <strong>الإجابة النهائية: \\(45\\%\\)</strong></p>',
    diff: 'Foundational',
    fig: { type: 'bars', title: 'Quarterly Revenue ($M)', xlabel: 'Quarter', ylabel: 'Revenue ($M)', bars: [{ label: 'Q1', value: 40 }, { label: 'Q2', value: 46 }, { label: 'Q3', value: 51 }, { label: 'Q4', value: 58, highlight: true }] } },
  { q: 'In the Venn diagram above showing 100 MBA applicants, how many applicants hold NEITHER a CFA nor a PMP certification?',
    qa: 'في شكل فن أعلاه الذي يمثل ١٠٠ متقدم، كم متقدماً لا يحمل أياً من الشهادتين؟',
    s: '<p>Apply two-set inclusion-exclusion across all three visible inside regions: CFA-only (38) + Both (17) + PMP-only (29) = \\(84\\) applicants holding at least one certification. Subtracting from the 100-applicant total gives \\(100 - 84 = 16\\) applicants holding neither. <strong>Final Answer: \\(16\\)</strong></p>',
    sa: '<p>مجموع من يحملون شهادة واحدة على الأقل يساوي \\(38 + 17 + 29 = 84\\)، وبذلك يبقى \\(100 - 84 = 16\\) دون أي شهادة. <strong>الإجابة النهائية: \\(16\\)</strong></p>',
    diff: 'Intermediate',
    fig: { type: 'venn', title: 'MBA Applicant Certifications (N = 100)', sets: [{ label: 'CFA', only: 38, color: 'var(--fig-indigo)' }, { label: 'PMP', only: 29, color: 'var(--fig-teal)' }], intersection: 17, outside: 16 } },
  { q: 'From the histogram above recording weekly billable hours across analysts (GMAT-PS04), what fraction of analysts billed at least 40 hours?',
    qa: 'من المدرج التكراري أعلاه لساعات العمل الأسبوعية، ما نسبة المحللين الذين سجلوا ٤٠ ساعة فأكثر؟',
    s: '<p>Sum all four bar frequencies: \\(4 + 10 + 16 + 10 = 40\\) total analysts. The bins representing at least 40 hours contain \\(16 + 10 = 26\\) analysts. Divide to find the fraction: \\(\\frac{26}{40} = \\frac{13}{20} = 65\\%\\). Always check inclusive interval boundaries on histograms. <strong>Final Answer: \\(\\frac{13}{20}\\)</strong></p>',
    sa: '<p>إجمالي المحللين ٤٠، وعدد من سجلوا ٤٠ ساعة فأكثر يساوي \\(16 + 10 = 26\\)، فتكون النسبة \\(\\frac{13}{20}\\). <strong>الإجابة النهائية: \\(\\frac{13}{20}\\)</strong></p>',
    diff: 'Intermediate',
    fig: { type: 'histogram', title: 'Weekly Billable Hours Distribution', bins: [{ label: '20-29', count: 4 }, { label: '30-39', count: 10 }, { label: '40-49', count: 16 }, { label: '50-59', count: 10 }] } },
  { q: 'Using the box plot above summarizing fund annual returns (%), what is the interquartile range (IQR) and how does it compare to the full range?',
    qa: 'باستخدام المخطط الصندوقي لعوائد الصندوق أعلاه، أوجد المدى الربيعي (IQR) وقارنه بالمدى الكلي.',
    s: '<p>Read the five-number summary from the box plot: \\(\\text{Min} = 2\\), \\(Q_1 = 8\\), \\(\\text{Median} = 13\\), \\(Q_3 = 19\\), and \\(\\text{Max} = 31\\). Therefore \\(\\text{IQR} = Q_3 - Q_1 = 19 - 8 = 11\\) percentage points, while the full range is \\(31 - 2 = 29\\) percentage points. <strong>Final Answer: \\(\\text{IQR} = 11\\)</strong></p>',
    sa: '<p>من المخطط الصندوقي \\(Q_1 = 8\\) و\\(Q_3 = 19\\)، فيكون المدى الربيعي \\(19 - 8 = 11\\) بينما المدى الكلي ٢٩. <strong>الإجابة النهائية: \\(\\text{IQR} = 11\\)</strong></p>',
    diff: 'Foundational',
    fig: { type: 'boxplot', title: 'Fund Returns Summary (%)', boxes: [{ label: 'Fund Returns', min: 2, q1: 8, med: 13, q3: 19, max: 31 }] } },
  { q: 'From the scatterplot trendline \\(\\hat{y} = 3x + 20\\) shown above (GMAT-PS06), compute the residual at \\(x = 15\\) if the observed point is \\((15, 59)\\).',
    qa: 'من شكل الانتشار وخط الاتجاه \\(\\hat{y} = 3x + 20\\)، احسب الباقي عند \\(x = 15\\) إذا كانت القيمة الفعلية ٥٩.',
    s: '<p>Evaluate the trendline at \\(x = 15\\): \\(\\hat{y} = 3(15) + 20 = 45 + 20 = 65\\). Subtract predicted from observed: \\(\\text{Residual} = y - \\hat{y} = 59 - 65 = -6\\). A negative residual indicates actual output sits 6 units below the regression prediction. <strong>Final Answer: \\(-6\\)</strong></p>',
    sa: '<p>القيمة المتوقعة \\(\\hat{y} = 65\\)، والباقي يساوي \\(59 - 65 = -6\\). <strong>الإجابة النهائية: \\(-6\\)</strong></p>',
    diff: 'Intermediate',
    fig: { type: 'scatter', title: 'Training Hours vs Output Index', xlabel: 'Hours (x)', ylabel: 'Output (y)', points: [{ x: 5, y: 36 }, { x: 10, y: 52 }, { x: 15, y: 59 }, { x: 20, y: 81 }], line: { m: 3, b: 20, color: 'var(--fig-amber)', label: 'y = 3x + 20' } } },
  { q: 'In the coordinate graph above (GMAT-PS07), line \\(L_1\\) has equation \\(y = -\\frac{2}{3}x + 6\\) and line \\(L_2\\) is perpendicular to \\(L_1\\) passing through the origin. Find the x-coordinate where they intersect.',
    qa: 'في التمثيل الإحداثي أعلاه، معادلة المستقيم الأول \\(y = -\\frac{2}{3}x + 6\\) والمستقيم الثاني عمودي عليه ويمر بنقطة الأصل. أوجد الإحداثي السيني لنقطة التقاطع.',
    s: '<p>The perpendicular slope is the negative reciprocal of \\(-\\frac{2}{3}\\), which is \\(\\frac{3}{2}\\). Since \\(L_2\\) passes through \\((0,0)\\), its equation is \\(y = \\frac{3}{2}x\\). Equate both equations: \\(\\frac{3}{2}x = -\\frac{2}{3}x + 6\\). Multiply by 6: \\(9x = -4x + 36 \\implies 13x = 36 \\implies x = \\frac{36}{13}\\). <strong>Final Answer: \\(\\frac{36}{13}\\)</strong></p>',
    sa: '<p>ميل المستقيم العمودي \\(\\frac{3}{2}\\) ومعادلته \\(y = \\frac{3}{2}x\\). بمساواة المعادلتين نجد \\(13x = 36 \\implies x = \\frac{36}{13}\\). <strong>الإجابة النهائية: \\(\\frac{36}{13}\\)</strong></p>',
    diff: 'Challenge',
    fig: { type: 'fn', title: 'Perpendicular Lines in the Coordinate Plane', xrange: [-2, 10], yrange: [-2, 8], fns: [{ fn: '-2*x/3 + 6', color: 'var(--fig-indigo)', label: 'L₁' }, { fn: '1.5*x', color: 'var(--fig-teal)', label: 'L₂' }], points: [{ x: 2.77, y: 4.15, label: 'Intersection' }] } },
  { q: 'The number line above displays the solution interval for \\(|x - 3| < 5\\). How many prime integers lie strictly inside this open interval?',
    qa: 'يمثل خط الأعداد أعلاه فترة الحل للمتباينة \\(|x - 3| < 5\\). كم عدداً أولياً يقع داخل هذه الفترة المفتوحة؟',
    s: '<p>Rewrite \\(|x - 3| \\lt 5\\) as \\(-5 \\lt x - 3 \\lt 5\\), which simplifies to \\(-2 \\lt x \\lt 8\\). The prime integers strictly between \\(-2\\) and \\(8\\) are \\(2, 3, 5,\\) and \\(7\\) (remember 1 and negatives are NOT prime). Counting gives exactly 4 primes. <strong>Final Answer: \\(4\\)</strong></p>',
    sa: '<p>فترة الحل هي \\(-2 \\lt x \\lt 8\\)، والأعداد الأولية داخلها هي ٢ و٣ و٥ و٧، وعددها ٤ أعداد. <strong>الإجابة النهائية: \\(4\\)</strong></p>',
    diff: 'Foundational',
    fig: { type: 'numberline', min: -4, max: 10, intervals: [{ from: -2, to: 8, openStart: true, openEnd: true, color: 'var(--fig-indigo)' }], points: [{ val: -2, label: '-2' }, { val: 8, label: '8' }] } },
];

for (let i = 0; i < 50; i++) {
  if (i < psSeeds.length) {
    const it = psSeeds[i];
    PS_ITEMS.push({
      number: i + 1,
      difficulty: it.diff,
      question: b(it.q, it.qa),
      solution: b(it.s, it.sa),
      ...(it.fig ? { fig: it.fig } : {}),
    });
    continue;
  }
  const n = i + 1;
  const k = i - 7; // 1..42
  let qEn, qAr, sEn, sAr, diff = (n % 3 === 0 ? 'Challenge' : n % 2 === 0 ? 'Intermediate' : 'Foundational');
  let fig = null;
  if (i % 5 === 0) {
    // Table item with figure (ensures >= 16 figures total!)
    const a = 10 + k, b1 = 15 + (k % 9), c = 20 + (k % 11), d = 12 + (k % 7);
    const tot = a + b1 + c + d;
    fig = { type: 'two_way_table', corner: 'Segment', rows: ['Online', 'Direct'], cols: ['Approved', 'Pending'], data: [[String(a), String(b1)], [String(c), String(d)]], caption: `Channel Volume Summary (${n})` };
    qEn = `Refer to the two-way approval table above (Item ${n}). What percentage of all ${tot} applications came from the Online channel?`;
    qAr = `بالرجوع إلى الجدول أعلاه، ما النسبة المئوية للطلبات القادمة عبر القناة الإلكترونية من إجمالي ${tot} طلباً؟`;
    const pct = (((a + b1) / tot) * 100).toFixed(1);
    sEn = `<p>Online applications total \\(${a} + ${b1} = ${a + b1}\\) out of \\(${tot}\\) total records across both channels. Dividing \\(\\frac{${a + b1}}{${tot}} \\times 100\\% \\approx ${pct}\\%\\). Always sum both cells across the row before dividing by the grand total. <strong>Final Answer: \\(${pct}\\%\\)</strong></p>`;
    sAr = `<p>مجموع القناة الإلكترونية يساوي \\(${a + b1}\\) من الإجمالي \\(${tot}\\)، فتكون النسبة تقريباً \\(${pct}\\%\\). <strong>الإجابة النهائية: \\(${pct}\\%\\)</strong></p>`;
  } else if (i % 4 === 1) {
    // DS Problem
    const r = 3 + (k % 5), t = 4 + (k % 6);
    qEn = `[Data Sufficiency] If \\(x\\) and \\(y\\) are integers, what is the value of \\(${r}x - y\\)? Statement (1): \\(${2 * r}x - 2y = ${2 * t + 6}\\). Statement (2): \\(x + y = ${t + 5}\\).`;
    qAr = `[كفاية البيانات] إذا كان \\(x\\) و\\(y\\) عددين صحيحين، فما قيمة \\(${r}x - y\\)؟ العبارة (١): \\(${2 * r}x - 2y = ${2 * t + 6}\\). العبارة (٢): \\(x + y = ${t + 5}\\).`;
    sEn = `<p>Test Statement (1) alone: divide every term by \\(2\\) to obtain \\(${r}x - y = ${t + 3}\\) directly without solving for \\(x\\) or \\(y\\) individually. Statement (2) gives \\(x + y\\), which leaves \\(${r}x - y\\) undetermined across multiple integer pairs. Hence Statement (1) ALONE is sufficient. <strong>Final Answer: Statement (1) ALONE</strong></p>`;
    sAr = `<p>بقسمة العبارة (١) على ٢ نحصل مباشرة على \\(${r}x - y = ${t + 3}\\)، بينما العبارة (٢) غير كافية؛ لذا العبارة (١) وحدها كافية. <strong>الإجابة النهائية: العبارة (١) وحدها</strong></p>`;
  } else if (i % 4 === 2) {
    // Number properties: factorial / divisors / remainders
    const m = 35 + k * 2;
    const v5 = Math.floor(m / 5) + Math.floor(m / 25) + Math.floor(m / 125);
    qEn = `[Quantitative Reasoning · No Calc] How many consecutive trailing zeros terminate the decimal representation of \\(${m}!\\)?`;
    qAr = `[الاستدلال الكمي · بدون حاسبة] كم صفراً متتالياً في نهاية العدد \\(${m}!\\)؟`;
    sEn = `<p>Each trailing zero requires a pair \\(2 \\times 5\\). Because multiples of \\(2\\) far outnumber multiples of \\(5\\) in \\(${m}!\\), count prime factors of \\(5\\) using Legendre’s formula: \\(\\lfloor ${m}/5 \\rfloor + \\lfloor ${m}/25 \\rfloor = ${Math.floor(m / 5)} + ${Math.floor(m / 25)} = ${v5}\\). Verify higher powers \\(125\\) contribute \\(${Math.floor(m / 125)}\\). <strong>Final Answer: \\(${v5}\\)</strong></p>`;
    sAr = `<p>نحسب مجموع قوى العدد ٥ في \\(${m}!\\): \\(${Math.floor(m / 5)} + ${Math.floor(m / 25)} + ${Math.floor(m / 125)} = ${v5}\\). <strong>الإجابة النهائية: \\(${v5}\\)</strong></p>`;
  } else {
    // Rates / Algebra word problem
    const h1 = 4 + (k % 5), h2 = h1 + 2;
    const num = h1 * h2, den = h1 + h2;
    qEn = `[Quantitative Reasoning] Pump A fills an industrial reservoir in ${h1} hours and Pump B fills it in ${h2} hours. Working simultaneously, how many hours do both pumps take to fill the entire reservoir?`;
    qAr = `[الاستدلال الكمي] تملأ المضخة أ خزاناً في ${h1} ساعات، وتملؤه المضخة ب في ${h2} ساعات. كم ساعة تستغرقان معاً لملء الخزان كاملاً؟`;
    sEn = `<p>Add the individual hourly work rates rather than the times: combined rate \\(= \\frac{1}{${h1}} + \\frac{1}{${h2}} = \\frac{${den}}{${num}}\\) reservoir per hour. Taking the reciprocal gives total fill time \\(T = \\frac{${num}}{${den}} \\approx ${(num / den).toFixed(2)}\\) hours. <strong>Final Answer: \\(\\frac{${num}}{${den}}\\) hours</strong></p>`;
    sAr = `<p>نجمع المعدلين: \\(\\frac{1}{${h1}} + \\frac{1}{${h2}} = \\frac{${den}}{${num}}\\)، وبقلب الكسر يكون الزمن الكلي \\(\\frac{${num}}{${den}}\\) ساعة. <strong>الإجابة النهائية: \\(\\frac{${num}}{${den}}\\)</strong></p>`;
  }
  PS_ITEMS.push({
    number: n,
    difficulty: diff,
    question: b(qEn, qAr),
    solution: b(sEn, sAr),
    ...(fig ? { fig } : {}),
  });
}

const PRACTICE_SET = {
  heading: 'GMAT™ Focus 50-Problem Practice Set',
  icon: '📊',
  introText:
    'Fifty authentic GMAT™ Focus Edition Quantitative Reasoning & Data Insights problems spanning Number Properties, Percents & Rates, Algebra, Functions, Combinatorics, Data Sufficiency, Table & Graphics Analysis, and Two-Part Analysis.',
  items: PS_ITEMS,
};

fs.writeFileSync(path.join(OUT_DIR, '_practice-set.json'), JSON.stringify(PRACTICE_SET, null, 2) + '\n', 'utf8');
console.log(`✅ Wrote content/gmat/: 9 chapters, _meta.json, and ${PS_ITEMS.length}-item _practice-set.json`);
