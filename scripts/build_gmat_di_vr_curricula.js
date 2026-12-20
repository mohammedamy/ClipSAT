#!/usr/bin/env node
'use strict';

/**
 * scripts/build_gmat_di_vr_curricula.js
 * Generates complete bilingual curricula, 50-item practice sets, and syllabus hub templates for:
 *   - gmatdi: GMAT™ Focus — Data Insights (8 chapters, 1,280-item bank)
 *   - gmatvr: GMAT™ Focus — Verbal Reasoning (8 chapters, 1,280-item bank)
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const katex = require('katex');

const {
  ROOT,
  b,
  ctrlSlider,
  makeExp,
  makeWe,
  makePp,
  makeCallout,
  makeTable,
  assertCleanTrackCurricula,
  makeTrackIndexNjk,
} = require('./tahsili_sci_curr_helpers');
const { createFigureValidator } = require('./tahsili_sci_bank_helpers');
const Red = require('../src/scripts/modules/05e-redundancy-check.js');

function writeJson(filePath, obj) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(obj, null, 2) + '\n', 'utf8');
}

function makeCards(heading, items) {
  return {
    kind: 'cards',
    heading,
    items: items.map(([le, la, ve, va]) => ({
      label: b(le, la),
      value: b(ve, va),
    })),
  };
}

function buildTrackChapter(trackId, emoji, trackLabel, sp) {
  const blocks = [
    { kind: 'text', body: sp.texts[0] },
    ...(sp.syllabusMap ? [{ kind: 'syllabusMap', ...sp.syllabusMap }] : []),
    makeCallout('def', sp.callouts.def[0], sp.callouts.def[1], sp.callouts.def[2], sp.callouts.def[3]),
    { kind: 'figure', figure: sp.fig1, caption: b(sp.fig1CapEn, sp.fig1CapAr) },
    { kind: 'text', body: sp.texts[1] },
    makeCallout('thm', sp.callouts.thm[0], sp.callouts.thm[1], sp.callouts.thm[2], sp.callouts.thm[3]),
    sp.explorer,
    { kind: 'figure', figure: sp.fig2, caption: b(sp.fig2CapEn, sp.fig2CapAr) },
    { kind: 'text', body: sp.texts[2] },
    makeCallout('tip', sp.callouts.tip[0], sp.callouts.tip[1], sp.callouts.tip[2], sp.callouts.tip[3]),
    makeCallout('warn', sp.callouts.warn[0], sp.callouts.warn[1], sp.callouts.warn[2], sp.callouts.warn[3]),
    makeCallout('pf', sp.callouts.pf[0], sp.callouts.pf[1], sp.callouts.pf[2], sp.callouts.pf[3]),
    makeTable(sp.tableCapEn, sp.tableCapAr, sp.tableHeaders, sp.tableRows),
    makeCards(sp.cardsHeading, sp.cards),
    ...sp.workedExamples.map(([le, la, pe, pa, se, sa]) => makeWe(le, la, pe, pa, se, sa)),
    ...sp.practiceProblems.map(([qe, qa, se, sa, hs]) => makePp(qe, qa, se, sa, hs)),
    { kind: 'seeAlso', links: sp.seeAlso },
  ];

  return {
    id: sp.id,
    chapterNumber: sp.num,
    title: b(sp.titleEn, sp.titleAr),
    railLabel: b(sp.railEn || sp.titleEn, sp.railAr || sp.titleAr),
    chapterTag: {
      variant: 'category',
      className: 'sat-tag',
      badgeClassName: 'sat-wt',
      emoji,
      category: sp.category,
      weightBadge: sp.weight,
      topics: sp.topics,
    },
    content: { blocks },
    quizWidget: {
      domains: sp.domains,
      enabled: true,
    },
  };
}

// ── Domains Matching bank-data/gmatdi.json & bank-data/gmatvr.json ────────────
const DI_DOMAINS = [
  'DI Format, Calculator & Scoring',
  'DS — Algebra & Functions',
  'DS — Number Properties & Inequalities',
  'DS — Word Problems & Statistics',
  'Table Analysis',
  'Graphics Interpretation',
  'Two-Part Analysis',
  'Multi-Source Reasoning',
];

const VR_DOMAINS = [
  'Verbal Format & Argument Anatomy',
  'CR — Structure & Boldface',
  'CR — Assumptions',
  'CR — Strengthen, Weaken & Evaluate',
  'CR — Paradox, Flaws & Inference',
  'RC — Main Idea & Structure',
  'RC — Inference & Evidence',
  'RC — Business, Science & Data Claims',
];

// ── Metadata Definitions ──────────────────────────────────────────────────────
const GMATDI_META = {
  id: 'gmatdi',
  chapterOrder: [
    'gmatdi-about',
    'gmatdi-ds-algebra',
    'gmatdi-ds-number-ineq',
    'gmatdi-ds-word-stats',
    'gmatdi-table-analysis',
    'gmatdi-graphics-interp',
    'gmatdi-two-part',
    'gmatdi-multi-source',
  ],
  meta: {
    title: b('GMAT™ Focus — Data Insights', 'اختبار GMAT™ Focus — تحليل البيانات (Data Insights)'),
    subtitle: b(
      'Complete GMAC Data Insights preparation (20 Questions · 45 min · On-Screen Calculator Permitted · 60–90 scale · 1,280 Qs): Data Sufficiency (Algebra, Number Properties & Word Problems), Table Analysis, Graphics Interpretation, Two-Part Analysis, and Multi-Source Reasoning.',
      'إعداد شامل لقسم تحليل البيانات في اختبار GMAT™ Focus (٢٠ سؤالاً في ٤٥ دقيقة مع إتاحة الآلة الحاسبة على الشاشة على مقياس ٦٠–٩٠ وبنك ١٬٢٨٠ سؤالاً): كفاية البيانات، تحليل الجداول، تفسير الرسوم البيانية، التحليل ثنائي الأجزاء، والاستدلال متعدد المصادر.'
    ),
    level: 'Standard',
    color: 'var(--indigo)',
    icon: '📈',
    examBoard: 'GMAC (Graduate Management Admission Council)',
    scopeNotice: b(
      '<strong>Complete GMAT™ Focus Edition Suite:</strong> This track covers 100% of the Data Insights section (20 Questions · 45 min · On-Screen Calculator Permitted · 60–90 scale). Complete your full GMAT Focus prep with <a href="/gmat/">Quantitative Reasoning</a> and <a href="/gmatvr/">Verbal Reasoning</a>, or consult the <a href="https://www.mba.com/exams/gmat-exam/about/data-insights" target="_blank" rel="noopener">Official GMAC Data Insights Guide</a>.',
      '<strong>منظومة GMAT™ Focus المتكاملة:</strong> يغطي هذا المسار ١٠٠٪ من قسم تحليل البيانات (٢٠ سؤالاً · ٤٥ دقيقة · الحاسبة على الشاشة متاحة · مقياس ٦٠–٩٠). أكمل استعدادك الكامل عبر مسار <a href="/ar/gmat/">الاستدلال الكمي</a> ومسار <a href="/ar/gmatvr/">الاستدلال اللفظي</a> أو راجع <a href="https://www.mba.com/exams/gmat-exam/about/data-insights" target="_blank" rel="noopener">الدليل الرسمي من GMAC</a>.'
    ),
    tags: ['GMAT Focus', 'Data Insights', 'Data Sufficiency', 'Table Analysis', 'Graphics Interpretation', 'Two-Part Analysis', 'Multi-Source Reasoning'],
    officialLinks: [
      {
        label: b('Official GMAT™ Focus Data Insights Overview', 'الدليل الرسمي لقسم تحليل البيانات — GMAT™ Focus'),
        url: 'https://www.mba.com/exams/gmat-exam/about/data-insights',
        note: b('20 Questions · 45 min · On-Screen Calculator Permitted across DS, TA, GI, TPA & MSR', '٢٠ سؤالاً في ٤٥ دقيقة مع إتاحة الحاسبة على الشاشة لجميع الصيغ الخمس'),
      },
      {
        label: b('Official GMAT™ Focus Edition Portal (mba.com)', 'البوابة الرسمية لاختبار GMAT™ Focus'),
        url: 'https://www.mba.com/exams/gmat-exam',
        note: b('Three 45-min sections · 60–90 section scales · 205–805 Total Score', 'ثلاثة أقسام مدة كل منها ٤٥ دقيقة على مقياس ٢٠٥–٨٠٥'),
      },
      {
        label: b('GMAT™ Official Starter Kit + Free Practice Exams', 'حزمة البداية الرسمية + الاختبارات التكيّفية المجانية'),
        url: 'https://www.mba.com/exam-prep/gmat-official-starter-kit',
        note: b('Official GMAC computer-adaptive practice tests and Review-Three interface', 'اختبارات محاكاة رسمية مجانية بواجهة المراجعة وتعديل ٣ إجابات'),
      },
    ],
    downloadsInfo: {
      introText: b(
        'Study ClipSAT’s GMAT™ Focus Data Insights track offline: 8 bilingual unit lessons, printable Data Sufficiency & chart worksheets, and editable Word handouts.',
        'ادرس مسار تحليل البيانات لاختبار GMAT™ Focus دون إنترنت: ٨ وحدات ثنائية اللغة، وأوراق عمل للطباعة في كفاية البيانات والجداول والرسوم، وملازم Word قابلة للتعديل.'
      ),
      pdfCardTitle: b('GMAT™ Focus Data Insights notes & practice', 'ملخصات وتدريبات تحليل البيانات — GMAT™ Focus'),
      pdfCardDescription: b(
        'All 8 Data Insights units covering DS, Table Analysis, Graphics Interpretation, Two-Part Analysis, and Multi-Source Reasoning.',
        'الفصول الثمانية كاملة في كفاية البيانات وتحليل الجداول والرسوم والتحليل ثنائي الأجزاء ومتعدد المصادر.'
      ),
      docxCardLabel: b('DOCX · editable', 'وورد DOCX · قابل للتعديل'),
      docxCardTitle: b('Data Insights Classroom Workbook', 'ملزمة تحليل البيانات الصفية'),
      docxCardDescription: b(
        'Editable Word (.docx) handout formatted for MBA admissions seminars and executive Data Insights drills.',
        'ملف Word قابل للتعديل مهيأ لحلقات الإعداد وبرامج القبول في ماجستير إدارة الأعمال.'
      ),
      worksheetLibraryText: b(
        '8 original ClipSAT Data Insights unit packets + 50-item annotated DI practice set — free to print or export.',
        '٨ حزم تدريبية لوحدات تحليل البيانات بالإضافة إلى مجموعة التدريب المكوّنة من ٥٠ مسألة محلولة مجاناً.'
      ),
    },
    pageHeader: {
      eyebrow: b('GRADUATE ADMISSIONS · GMAC DATA INSIGHTS (CALCULATOR ALLOWED)', 'اختبارات القبول في الدراسات العليا · تحليل البيانات GMAT™ Focus'),
      h1: b('GMAT™ Focus — Data Insights', 'اختبار GMAT™ Focus — تحليل البيانات (Data Insights)'),
      stats: [
        { label: b('Exam Board', 'الجهة المنظمة'), value: b('GMAC (mba.com)', 'مؤسسة GMAC الرسمية') },
        { label: b('Section Format', 'هيكل القسم'), value: b('20 Questions · 45 min · On-Screen Calculator Permitted', '٢٠ سؤالاً · ٤٥ دقيقة · الحاسبة على الشاشة متاحة') },
        { label: b('Score Scale', 'مقياس الدرجة'), value: b('60–90 scale (205–805 total)', 'مقياس ٦٠–٩٠ (٢٠٥–٨٠٥ إجمالي)') },
        { label: b('Question Bank', 'بنك الأسئلة'), value: b('8 Core Units · 1,280 Qs', '٨ وحدات أساسية · ١٬٢٨٠ سؤالاً') },
      ],
    },
    testGenerator: {
      hasFullExam: true,
      examTitle: 'GMAT™ Focus Data Insights (20 Qs · 45 min)',
      sections: [
        'Data Insights: Data Sufficiency, Table Analysis, Graphics Interpretation, Two-Part & Multi-Source (20 Qs · 45 min · On-Screen Calculator)',
      ],
      introText: b(
        'Generate a randomized Data Insights drill or full 20-question, 45-minute section simulation from ClipSAT’s 1,280-item verified GMATDI bank with on-screen calculator enabled.',
        'أنشئ تدريباً مخصصاً أو محاكاة كاملة لقسم تحليل البيانات (٢٠ سؤالاً في ٤٥ دقيقة مع الحاسبة على الشاشة) من بنك ClipSAT المحقق المكوّن من ١٬٢٨٠ سؤالاً.'
      ),
      examDescription: b(
        'Mirrors official GMAC Data Insights timing & calculator policy: 20 Questions · 45 min · On-Screen Calculator Permitted · 60–90 scale across all 5 DI question formats.',
        'يحاكي القواعد الرسمية لقسم تحليل البيانات: ٢٠ سؤالاً في ٤٥ دقيقة مع إتاحة الآلة الحاسبة على الشاشة ومقياس ٦٠–٩٠ عبر الصيغ الخمس المعتمدة.'
      ),
      examButtonLabel: b('Generate Full 20-Q Data Insights Exam ↻', 'توليد اختبار تحليل البيانات الكامل (٢٠ سؤالاً) ↻'),
      examMinutesArg: 45,
    },
  },
};

const GMATVR_META = {
  id: 'gmatvr',
  chapterOrder: [
    'gmatvr-about',
    'gmatvr-cr-structure-boldface',
    'gmatvr-cr-assumptions',
    'gmatvr-cr-strengthen-weaken',
    'gmatvr-cr-paradox-flaws',
    'gmatvr-rc-main-purpose',
    'gmatvr-rc-inference-detail',
    'gmatvr-rc-business-science',
  ],
  meta: {
    title: b('GMAT™ Focus — Verbal Reasoning', 'اختبار GMAT™ Focus — الاستدلال اللفظي (Verbal Reasoning)'),
    subtitle: b(
      'Complete GMAC Verbal Reasoning preparation (23 MCQs · 45 min · No Calculator · CR & RC Only — Sentence Correction Retired · 60–90 scale · 1,280 Qs): Critical Reasoning (Structure, Boldface, Assumptions, Strengthen/Weaken, Paradox/Flaws) & Reading Comprehension.',
      'إعداد شامل لقسم الاستدلال اللفظي في GMAT™ Focus (٢٣ سؤالاً في ٤٥ دقيقة بدون آلة حاسبة · الاستدلال النقدي والفهم القرائي فقط بعد إلغاء تصحيح الجمل · مقياس ٦٠–٩٠ وبنك ١٬٢٨٠ سؤالاً).'
    ),
    level: 'Standard',
    color: 'var(--teal)',
    icon: '📖',
    examBoard: 'GMAC (Graduate Management Admission Council)',
    scopeNotice: b(
      '<strong>Complete GMAT™ Focus Edition Suite:</strong> This track covers 100% of Verbal Reasoning (23 MCQs · 45 min · No Calculator · CR &amp; RC Only — Sentence Correction Retired · 60–90 scale). Pair it with <a href="/gmat/">Quantitative Reasoning</a> and <a href="/gmatdi/">Data Insights</a>, or inspect the <a href="https://www.mba.com/exams/gmat-exam/about/verbal-reasoning" target="_blank" rel="noopener">Official GMAC Verbal Reasoning Guide</a>.',
      '<strong>منظومة GMAT™ Focus المتكاملة:</strong> يغطي هذا المسار ١٠٠٪ من قسم الاستدلال اللفظي (٢٣ سؤالاً · ٤٥ دقيقة · بدون حاسبة · الاستدلال النقدي والفهم القرائي فقط بعد إلغاء تصحيح الجمل · مقياس ٦٠–٩٠). ادمجه مع مسار <a href="/ar/gmat/">الاستدلال الكمي</a> ومسار <a href="/ar/gmatdi/">تحليل البيانات</a> أو طالع <a href="https://www.mba.com/exams/gmat-exam/about/verbal-reasoning" target="_blank" rel="noopener">الدليل الرسمي من GMAC</a>.'
    ),
    tags: ['GMAT Focus', 'Verbal Reasoning', 'Critical Reasoning', 'Reading Comprehension', 'Boldface', 'Negation Test'],
    officialLinks: [
      {
        label: b('Official GMAT™ Focus Verbal Reasoning Overview', 'الدليل الرسمي لقسم الاستدلال اللفظي — GMAT™ Focus'),
        url: 'https://www.mba.com/exams/gmat-exam/about/verbal-reasoning',
        note: b('23 MCQs · 45 min · Critical Reasoning & Reading Comprehension only (Sentence Correction retired)', '٢٣ سؤال اختيار متعدد في ٤٥ دقيقة في الاستدلال النقدي والفهم القرائي فقط'),
      },
      {
        label: b('Official GMAT™ Focus Edition Portal (mba.com)', 'البوابة الرسمية لاختبار GMAT™ Focus'),
        url: 'https://www.mba.com/exams/gmat-exam',
        note: b('Three 45-min sections · Bookmark & Edit up to 3 answers · 205–805 scale', 'ثلاثة أقسام متساوية الوزن مع إمكانية مراجعة وتعديل ٣ إجابات'),
      },
      {
        label: b('GMAT™ Official Starter Kit + Free Practice Exams', 'حزمة البداية الرسمية + الاختبارات التكيّفية المجانية'),
        url: 'https://www.mba.com/exam-prep/gmat-official-starter-kit',
        note: b('Official GMAC verbal question interface with passage pane and adaptive scoring', 'واجهة الاختبار التكيفي الرسمية بنظام النصوص المجزأة'),
      },
    ],
    downloadsInfo: {
      introText: b(
        'Access ClipSAT’s GMAT™ Focus Verbal Reasoning curriculum offline: 8 bilingual CR & RC units, argument-anatomy tables, and printable PDF & Word handouts.',
        'احصل على منهج الاستدلال اللفظي لاختبار GMAT™ Focus دون إنترنت: ٨ وحدات في الاستدلال النقدي والفهم القرائي، وجداول تشريح الحجج، وملفات PDF و Word للطباعة.'
      ),
      pdfCardTitle: b('GMAT™ Focus Verbal Reasoning notes & practice', 'ملخصات وتدريبات الاستدلال اللفظي — GMAT™ Focus'),
      pdfCardDescription: b(
        'All 8 Verbal chapters spanning Boldface, Assumptions, Strengthen/Weaken/Evaluate, Paradox/Flaws, and Academic/Business RC.',
        'الفصول الثمانية كاملة في الأدوار المنطقية والافتراضات والتقوية والتضعيف والمفارقات واستيعاب المقروء العلمي والإداري.'
      ),
      docxCardLabel: b('DOCX · editable', 'وورد DOCX · قابل للتعديل'),
      docxCardTitle: b('Verbal Reasoning Classroom Workbook', 'ملزمة الاستدلال اللفظي الصفية'),
      docxCardDescription: b(
        'Editable Word (.docx) seminar packet covering Critical Reasoning negation drills and Reading Comprehension passage mapping.',
        'ملف Word قابل للتعديل يتضمن تمارين اختبار النفي المنطقي ورسم خرائط النصوص الأكاديمية.'
      ),
      worksheetLibraryText: b(
        '8 original ClipSAT Verbal Reasoning unit packets + 50-item CR/RC practice set with bilingual step-by-step rationales.',
        '٨ حزم لوحدات الاستدلال اللفظي بالإضافة إلى مجموعة التدريب المكوّنة من ٥٠ مسألة مشروحة مجاناً.'
      ),
    },
    pageHeader: {
      eyebrow: b('GRADUATE ADMISSIONS · GMAC VERBAL REASONING (CR & RC ONLY)', 'اختبارات القبول في الدراسات العليا · الاستدلال اللفظي GMAT™ Focus'),
      h1: b('GMAT™ Focus — Verbal Reasoning', 'اختبار GMAT™ Focus — الاستدلال اللفظي (Verbal Reasoning)'),
      stats: [
        { label: b('Exam Board', 'الجهة المنظمة'), value: b('GMAC (mba.com)', 'مؤسسة GMAC الرسمية') },
        { label: b('Section Format', 'هيكل القسم'), value: b('23 MCQs · 45 min · No Calculator (CR & RC Only)', '٢٣ سؤالاً · ٤٥ دقيقة · بدون حاسبة (CR و RC فقط)') },
        { label: b('Score Scale', 'مقياس الدرجة'), value: b('60–90 scale (205–805 total)', 'مقياس ٦٠–٩٠ (٢٠٥–٨٠٥ إجمالي)') },
        { label: b('Question Bank', 'بنك الأسئلة'), value: b('8 Core Units · 1,280 Qs', '٨ وحدات أساسية · ١٬٢٨٠ سؤالاً') },
      ],
    },
    testGenerator: {
      hasFullExam: true,
      examTitle: 'GMAT™ Focus Verbal Reasoning (23 Qs · 45 min)',
      sections: [
        'Verbal Reasoning: Critical Reasoning & Reading Comprehension (23 MCQs · 45 min · No Calculator)',
      ],
      introText: b(
        'Generate a randomized Critical Reasoning & Reading Comprehension drill or full 23-question, 45-minute Verbal section from ClipSAT’s 1,280-item verified GMATVR bank.',
        'أنشئ تدريباً عشوائياً أو محاكاة كاملة لقسم الاستدلال اللفظي (٢٣ سؤالاً في ٤٥ دقيقة بدون حاسبة) من بنك ClipSAT المحقق المكوّن من ١٬٢٨٠ سؤالاً.'
      ),
      examDescription: b(
        'Mirrors official GMAC Verbal Reasoning rules: 23 MCQs · 45 min · No Calculator · Critical Reasoning & Reading Comprehension only (Sentence Correction retired), scored 60–90.',
        'يحاكي القواعد الرسمية للاستدلال اللفظي: ٢٣ سؤال اختيار من متعدد في ٤٥ دقيقة في الاستدلال النقدي والفهم القرائي فقط على مقياس ٦٠–٩٠.'
      ),
      examButtonLabel: b('Generate Full 23-Q Verbal Reasoning Exam ↻', 'توليد اختبار الاستدلال اللفظي الكامل (٢٣ سؤالاً) ↻'),
      examMinutesArg: 45,
    },
  },
};

// ── GMATDI Chapters 0–3 ───────────────────────────────────────────────────────
const GMATDI_CHAPTERS = [
  {
    id: 'gmatdi-about',
    num: 'i',
    titleEn: 'Data Insights Structure, Calculator Policy, Scoring & Review-Three Strategy',
    titleAr: 'هيكل قسم تحليل البيانات وسياسة الحاسبة ونظام الدرجات واستراتيجية تعديل ٣ إجابات',
    railEn: 'i. DI Structure & Strategy',
    railAr: 'م. هيكل تحليل البيانات',
    category: 'Data Insights Architecture',
    weight: '20 Qs · 45 Min · Calc Allowed',
    topics: ['5 DI Formats', 'On-Screen Calculator Discipline', 'Bookmark & Edit-3', '60–90 Section Scale'],
    domains: DI_DOMAINS,
    texts: [
      b(
        '<p><strong>Data Insights (DI) Architecture on GMAT™ Focus:</strong> Worth one-third of your 205–805 total score, the Data Insights section presents <strong>20 questions in 45 minutes</strong> (an average of <strong>2.25 minutes per question</strong>) on the <strong>60–90 section scale</strong>. It fuses Data Sufficiency with interactive business-analytics formats: Table Analysis (TA), Graphics Interpretation (GI), Two-Part Analysis (TPA), and Multi-Source Reasoning (MSR). Crucially, DI is the <em>only</em> section where GMAC provides an <strong>on-screen calculator</strong>.</p>',
        '<p><strong>بنية قسم تحليل البيانات (DI) في GMAT™ Focus:</strong> يشكل هذا القسم ثلث الدرجة الكلية (٢٠٥–٨٠٥)، ويضم <strong>٢٠ سؤالاً في ٤٥ دقيقة</strong> بمتوسط <strong>٢٫٢٥ دقيقة للسؤال الواحد</strong> على مقياس <strong>٦٠–٩٠</strong>. يجمع القسم بين أسئلة كفاية البيانات وأربع صيغ تحليلية تفاعلية: تحليل الجداول، وتفسير الرسوم البيانية، والتحليل ثنائي الأجزاء، والاستدلال متعدد المصادر، وهو القسم <em>الوحيد</em> الذي تتاح فيه الآلة الحاسبة على الشاشة.</p>'
      ),
      b(
        '<p><strong>On-Screen Calculator Discipline vs. Estimation:</strong> Because the GMAC on-screen calculator supports basic four-function arithmetic, square roots, and memory—without scientific graphing—clicking every trivial product wastes 15–20 seconds per prompt. Reserve the calculator for multi-digit weighted averages, non-round percentage compounding, and exact residual differences, while using mental rounding to eliminate impossible choices immediately.</p>',
        '<p><strong>انضباط استخدام الآلة الحاسبة مقابل التقدير الذهني:</strong> تدعم الآلة الحاسبة على الشاشة العمليات الأساسية والجذر التربيعي فقط دون دوال علمية؛ لذلك فإن النقر على الحسابات البديهية يستنزف ١٥ إلى ٢٠ ثانية في كل سؤال. احصر الحاسبة في المتوسطات الموزونة الدقيقة والنسب المركبة متعددة الخانات، واعتمد على التقدير الذهني السريع لاستبعاد الخيارات البعيدة فوراً.</p>'
      ),
      b(
        '<p><strong>Question-Adaptive Pacing &amp; the Review-Three Protocol:</strong> GMAT Focus adapts item difficulty after each submission and penalizes <em>unanswered</em> questions far more heavily than wrong answers. Within a 45-minute DI clock, MSR tabs and multi-constraint TPA tables often take 3.0–3.5 minutes, balanced by 90-second Data Sufficiency items. Always answer every item, bookmark at most 3 uncertain computational prompts, and inspect them during your final 3–4 minutes via the Question Review &amp; Edit screen (up to 3 answer changes allowed per section).</p>',
        '<p><strong>التكيّف الحاسوبي وبروتوكول تعديل ٣ إجابات:</strong> يتكيّف الاختبار حسب دقة إجاباتك، ويعاقب بشدة على ترك الأسئلة فارغة عند انتهاء الوقت مقارنة بالتخمين المدروس. ولأن أسئلة المصادر المتعددة والتحليل ثنائي الأجزاء قد تستغرق ٣ دقائق، عوّض ذلك في أسئلة كفاية البيانات السريعة، وضع إشارة مرجعية على ٣ أسئلة كحد أقصى لتعديلها في الدقائق الأخيرة عبر شاشة مراجعة القسم.</p>'
      ),
    ],
    syllabusMap: {
      title: '📈 GMAT™ Focus Data Insights — Official 8-Unit Curriculum & Bank Map',
      note: 'Covers 100% of GMAT™ Focus Data Insights (20 Questions · 45 min · On-Screen Calculator Permitted · 60–90 scale · 1,280 verified items).',
      rows: [
        { topic: 'DI Format, Calculator Policy & Review-Three Strategy', barPercent: 12, pctText: '~12%', tags: [{ text: 'gmatdi-about', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Data Sufficiency — Algebra, Systems & Functions', barPercent: 12, pctText: '~12%', tags: [{ text: 'gmatdi-ds-algebra', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Data Sufficiency — Number Properties & Inequalities', barPercent: 12, pctText: '~12%', tags: [{ text: 'gmatdi-ds-number-ineq', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Data Sufficiency — Word Problems, Sets & Statistics', barPercent: 12, pctText: '~12%', tags: [{ text: 'gmatdi-ds-word-stats', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Table Analysis — Sortable Multi-Column Analytics', barPercent: 14, pctText: '~14%', tags: [{ text: 'gmatdi-table-analysis', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Graphics Interpretation — Charts, Scatter, Boxplots & Histograms', barPercent: 14, pctText: '~14%', tags: [{ text: 'gmatdi-graphics-interp', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Two-Part Analysis — Coupled Trade-Offs & Optimization', barPercent: 12, pctText: '~12%', tags: [{ text: 'gmatdi-two-part', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Multi-Source Reasoning — Dual/Triple-Tab Policy Synthesis', barPercent: 12, pctText: '~12%', tags: [{ text: 'gmatdi-multi-source', className: 'sat-tag', style: 'font-size:11px' }] },
      ],
    },
    callouts: {
      def: [
        '● Core Rule: DI Time Budget & Multi-Part Scoring',
        '● القاعدة الأساسية: ميزانية الزمن وتصحيح الأجزاء المتعددة',
        '<p>Target <strong>2.25 min/Q</strong> overall: ~90–105 s for DS, ~120 s for TA/GI, and ~150–180 s per TPA/MSR prompt. On multi-part items (TA 3-statement Yes/No, GI 2-dropdown, TPA 2-column), <strong>no partial credit</strong> is awarded—every sub-part must be right to earn credit.</p>',
        '<p>استهدف متوسط <strong>٢٫٢٥ دقيقة لكل سؤال</strong>: نحو ٩٠–١٠٥ ثوانٍ لكفاية البيانات، ودقيقتين للجداول والرسوم، و٢٫٥–٣ دقائق للمصادر المتعددة والتحليل ثنائي الأجزاء. تذكّر أنه لا توجد درجات جزئية في الأسئلة متعددة الأجزاء؛ إذ يجب صحة كل جزء لإحراز نقطة السؤال.</p>',
      ],
      thm: [
        '📐 205–805 Composite Weighting Theorem',
        '📐 معادلة وزن الأقسام في الدرجة الكلية (٢٠٥–٨٠٥)',
        '<p>Each of QR, VR, and DI scores from \\(60\\) to \\(90\\). The composite sum \\(S = Q + V + D \\in [180, 270]\\) maps almost linearly onto \\(205\\text{–}805\\): roughly \\(205 + \\frac{600}{90}(S - 180)\\), rounded to the nearest integer ending in \\(5\\). Every \\(+3\\) points in DI lifts your total by roughly \\(+20\\) points.</p>',
        '<p>يمتد كل قسم من ٦٠ إلى ٩٠، ويُحوّل المجموع الثلاثي \\(S = Q + V + D\\) خطياً تقريباً إلى المقياس \\(205\\text{–}805\\) بحيث تنتهي الدرجة الكلية دائماً بالرقم ٥؛ فزيادة ٣ نقاط في تحليل البيانات ترفع مجموعك الكلي بنحو ٢٠ نقطة.</p>',
      ],
      tip: [
        '💡 Checkpoint Pacing & Strategic Abandonment',
        '💡 نقاط الفحص الزمني والتخلي الذكي عن الفخاخ',
        '<p>Check the clock at <strong>Q5 (34:00 left)</strong>, <strong>Q10 (22:30 left)</strong>, and <strong>Q15 (11:00 left)</strong>. If a convoluted MSR tab cluster pushes you 3+ minutes behind schedule, submit an educated choice on the hardest standalone sub-question, bookmark it, and protect the final 5 items from a timeout penalty.</p>',
        '<p>راقب الساعة عند السؤال ٥ (المتبقي ٣٤ دقيقة)، والسؤال ١٠ (المتبقي ٢٢٫٥ دقيقة)، والسؤال ١٥ (المتبقي ١١ دقيقة). إذا تأخرت بأكثر من ٣ دقائق في مجموعة مصادر متعددة، قدّم أفضل تقدير لسؤال صعب مع وضع علامة مرجعية لتحمي الأسئلة الخمسة الأخيرة من عقوبة انتهاء الوقت.</p>',
      ],
      warn: [
        '⚠️ Unanswered Penalty & Over-Editing Trap',
        '⚠️ فخ ترك الأسئلة دون إجابة أو الإفراط في التعديل',
        '<p>Leaving just 2 items unanswered at timeout can drop a DI score by 4–6 scaled points, far worse than 2 wrong answers. Equally dangerous: changing intuitive DS sufficiency verdicts at the last second without discovering an actual arithmetic slip.</p>',
        '<p>ترك سؤالين فقط دون إجابة عند نفاد الوقت يخفض درجة القسم بمقدار ٤ إلى ٦ نقاط كاملة، وهو أسوأ بكثير من إجابتين خاطئتين. كما أن تعديل إجابة كفاية البيانات دون اكتشاف خطأ حسابي واضح يضاعف احتمال الخسارة.</p>',
      ],
      pf: [
        '◆ Why Calculator Overuse Slows DI Performance',
        '◆ لماذا يبطئ الإفراط في الحاسبة أداء تحليل البيانات',
        '<p>In Data Sufficiency, proving uniqueness requires testing structural constraints (slope, parity, sign, or number of equations), not decimal outputs. Opening the calculator on DS statements often tempts test-takers into checking isolated numbers instead of testing algebraic generality.</p>',
        '<p>في أسئلة كفاية البيانات يعتمد التحقق على كفاية الشروط البنيوية (عدد المعادلات، الإشارة، قابلية القسمة) لا على القيم العشرية؛ لذا فإن فتح الحاسبة مبكراً في DS يدفع لتجريب أرقام محدودة بدلاً من فحص العموم الجبري.</p>',
      ],
    },
    fig1: {
      type: 'bars',
      title: 'Typical GMAT Focus DI Format Allocation (20 Qs)',
      xlabel: 'Question Format',
      ylabel: 'Approx. Question Count',
      bars: [
        { label: 'Data Suff', value: 6, highlight: true },
        { label: 'Table Analys', value: 3 },
        { label: 'Graph Interp', value: 4 },
        { label: 'Two-Part', value: 4 },
        { label: 'Multi-Source', value: 3 },
      ],
    },
    fig1CapEn: 'Typical 20-question DI distribution pairs ~6 Data Sufficiency items with ~14 interactive Table, Graphics, Two-Part, and Multi-Source prompts.',
    fig1CapAr: 'توزيع تقريبي لأسئلة تحليل البيانات العشرين يجمع بين نحو ٦ أسئلة كفاية بيانات و١٤ سؤالاً تفاعلياً في الجداول والرسوم والتحليل ثنائي الأجزاء ومتعدد المصادر.',
    fig2: {
      type: 'fn',
      title: 'DI Scaled Score Sensitivity to Unanswered Items',
      xrange: [0, 5],
      yrange: [64, 88],
      fns: [
        { fn: '85 - 2.8*x', color: 'var(--fig-indigo)', label: 'Projected DI Score (baseline 85)' },
        { fn: '85 - 1.1*x', color: 'var(--fig-amber)', dash: '4,4', label: 'Educated Guesses Instead' },
      ],
      points: [
        { x: 0, y: 85, label: 'All 20 answered (85)' },
        { x: 3, y: 76.6, label: '3 blank (~77)' },
      ],
    },
    fig2CapEn: 'The score graph shows how submitting educated guesses on the last items avoids the steep 2.8-point-per-blank timeout penalty curve on the 60–90 scale.',
    fig2CapAr: 'إدخال تخمينات مدروسة في الأسئلة الأخيرة يتفادى عقوبة الترك الحادة على مقياس ٦٠–٩٠.',
    explorer: makeExp(
      'gmatdiAboutCanvas',
      '⊙ Explorer · Data Insights Pacing & Review-Three Simulator',
      '⊙ مستكشف · محاكي توقيت تحليل البيانات وميزة تعديل ٣ إجابات',
      'Interactive GMAT Data Insights pacing, calculator efficiency, and score simulator',
      'مستكشف تفاعلي لتوقيت قسم تحليل البيانات وتأثير الأسئلة غير المجاب عليها',
      'DI checkpoint targets, calculator time cost, and projected 60–90 score',
      'جدول محطات التوقيت وتأثير ترك الأسئلة على الدرجة المتوقعة',
      'Pacing Metric', 'مقياس التوقيت', 'Simulated Outcome', 'النتيجة المتوقعة',
      [
        ctrlSlider('gmatdiAboutAcc', 'Accuracy <b>\\(r =\\)</b>', 'نسبة الدقة <b>\\(r =\\)</b>', 40, 100, 80, 5, 'gmatdiAboutAccV', '80%', 'Target accuracy percentage', 'نسبة الدقة المستهدفة'),
        ctrlSlider('gmatdiAboutLeft', 'Unanswered Items <b>\\(u =\\)</b>', 'الأسئلة المتروكة <b>\\(u =\\)</b>', 0, 5, 0, 1, 'gmatdiAboutLeftV', '0', 'Number of unanswered items at timeout', 'عدد الأسئلة المتروكة'),
      ],
      [
        { id: 'gmatdiAboutScore', label: b('Projected DI Scale', 'درجة القسم المتوقعة'), colorClass: 'indigo', value: '82' },
        { id: 'gmatdiAboutPace', label: b('Effective Pace (20 Qs)', 'الزمن الفعلي للسؤال'), colorClass: 'amber', value: '2.25 min/Q' },
        { id: 'gmatdiAboutRev', label: b('Review Edits Left', 'التعديلات المتاحة'), value: '3 edits max' },
      ],
      'Check time at Q10 (22:30 remaining). Never leave any of the 20 DI items blank—submit a best choice before opening the 3-edit Review screen.',
      'افحص الزمن عند السؤال العاشر (٢٢٫٥ دقيقة متبقية)، ولا تترك أي سؤال فارغاً لتتجنب عقوبة الترك وتستفيد من ميزة تعديل ٣ إجابات.'
    ),
    tableCapEn: 'GMAT™ Focus Data Insights — Format Policy & Time Targets',
    tableCapAr: 'مقارنة صيغ الأسئلة الخمس في قسم تحليل البيانات وحدود الزمن الموصى بها',
    tableHeaders: [['DI Format', 'صيغة السؤال'], ['Calculator Use', 'دور الحاسبة'], ['Target Time', 'الزمن المستهدف'], ['Partial Credit', 'التصحيح الجزئي']],
    tableRows: [
      [['Data Sufficiency (DS)', 'كفاية البيانات'], ['Minimal (algebra/logic check)', 'محدود جداً (التحقق البنيوي)'], ['90–105 s', '٩٠–١٠٥ ث'], ['Single choice (N/A)', 'سؤال مفرد']],
      [['Table Analysis (TA)', 'تحليل الجداول'], ['Moderate (medians, weighted %)', 'متوسط (الوسيط والنسب)'], ['115–135 s', '١١٥–١٣٥ ث'], ['None (all 3 Yes/No required)', 'لا يوجد (صحة العبارات الثلاث)']],
      [['Graphics Interpretation (GI)', 'تفسير الرسوم'], ['Moderate (slopes, residuals)', 'متوسط (الميل والباقي)'], ['110–130 s', '١١٠–١٣٠ ث'], ['None (both dropdowns required)', 'لا يوجد (القائمتان معاً)']],
      [['Two-Part Analysis (TPA)', 'التحليل ثنائي الأجزاء'], ['High on numerical trade-offs', 'مرتفع في المقايضات العددية'], ['135–165 s', '١٣٥–١٦٥ ث'], ['None (both columns required)', 'لا يوجد (العمودان معاً)']],
      [['Multi-Source Reasoning (MSR)', 'الاستدلال متعدد المصادر'], ['Selective across 2–3 tabs', 'انتقائي عبر علامات التبويب'], ['150–180 s / Q', '١٥٠–١٨٠ ث / سؤال'], ['None per prompt', 'لا يوجد لكل سؤال']],
    ],
    cardsHeading: 'Data Insights — Strategy & Scoring Flashcards',
    cards: [
      ['Official DI Timing Budget', 'ميزانية زمن تحليل البيانات', '20 questions in 45 minutes = 2.25 minutes (135 seconds) per item on average.', '٢٠ سؤالاً في ٤٥ دقيقة بمعدل ٢٫٢٥ دقيقة (١٣٥ ثانية) لكل سؤال في المتوسط.'],
      ['On-Screen Calc Policy', 'سياسة الحاسبة على الشاشة', 'Basic 4-function + square root calculator is allowed on all 20 DI items (unlike QR and VR).', 'الحاسبة الأساسية متاحة في جميع أسئلة تحليل البيانات العشرين بخلاف قسمي الكمي واللفظي.'],
      ['Bookmark & Edit-Three Rule', 'قاعدة التمييز وتعديل ٣ إجابات', 'Bookmark tough items while advancing, then change up to 3 answers on the Review screen.', 'ميّز الأسئلة الصعبة وتابع الحل، ثم عدّل حتى ٣ إجابات فقط من شاشة مراجعة القسم.'],
      ['Zero Partial Credit Rule', 'قاعدة انعدام الدرجة الجزئية', 'Every sub-part in TA (3 statements), GI (2 dropdowns), and TPA (2 columns) must be correct.', 'يجب صحة جميع الأجزاء الفرعية في أسئلة الجداول والرسوم والتحليل الثنائي لإحراز درجة السؤال.'],
      ['Timeout Blank Penalty', 'عقوبة ترك الأسئلة دون إجابة', 'Leaving questions blank at section timeout loses far more scaled points than wrong guesses.', 'ترك أسئلة فارغة عند انتهاء الوقت يخصم درجات أكبر بكثير من التخمين الخاطئ.'],
      ['60–90 to 205–805 Conversion', 'تحويل الدرجة إلى ٢٠٥–٨٠٥', 'Each +3 DI scaled points adds approximately +20 points to your 205–805 composite score.', 'كل زيادة بمقدار ٣ نقاط في درجة تحليل البيانات تضيف قرابة ٢٠ نقطة إلى الدرجة الكلية.'],
    ],
    workedExamples: [
      ['Worked Example i.1 — Checkpoint Pacing Recovery', 'مثال محلول م.١ — تعويض التأخر عند منتصف القسم',
        'A test-taker completes 8 DI items in 22 minutes of the 45-minute clock, leaving 23 minutes for the remaining 12 items. Compute the revised seconds-per-item budget.',
        'أنهى متقدم للاختبار ٨ أسئلة في تحليل البيانات خلال ٢٢ دقيقة من أصل ٤٥ دقيقة، فتبقى له ٢٣ دقيقة للأسئلة الاثني عشر المتبقية. احسب الزمن المتاح لكل سؤال بالثواني.',
        'Remaining time: \\(23 \\times 60 = 1380\\text{ seconds}\\). Dividing by 12 remaining items gives \\(1380 / 12 = \\mathbf{115\\text{ seconds}}\\) (1 min 55 s) per item—meaning 2 MSR/TPA sub-prompts must be cap-timed at 90 s.',
        'الزمن المتبقي \\(23 \\times 60 = 1380\\) ثانية، وبقسمته على ١٢ سؤالاً ينتج <strong>١١٥ ثانية</strong> لكل سؤال فقط، ما يستدعي ضبط سقف سريع للأسئلة المطوّلة.'],
      ['Worked Example i.2 — Composite Scale Impact of DI', 'مثال محلول م.٢ — أثر تحليل البيانات في الدرجة الكلية',
        'A candidate improves QR from 78 to 80, VR from 79 to 81, and DI from 75 to 80. Using \\(\\text{Total} \\approx 205 + \\frac{600}{90}(Q + V + D - 180)\\) rounded to the nearest number ending in 5, find the composite gain.',
        'رفع مرشح درجاته في الكمي من ٧٨ إلى ٨٠، وفي اللفظي من ٧٩ إلى ٨١، وفي تحليل البيانات من ٧٥ إلى ٨٠. احسب مقدار الزيادة التقريبية في الدرجة الكلية على مقياس ٢٠٥–٨٠٥.',
        'Before: \\(S_1 = 78+79+75 = 232 \\implies 205 + \\frac{600}{90}(52) \\approx 551.7 \\to 555\\). After: \\(S_2 = 80+81+80 = 241 \\implies 205 + \\frac{600}{90}(61) \\approx 611.7 \\to 615\\). Net gain: <strong>+60 points</strong> (with +33 from DI alone).',
        'ارتفع مجموع الأقسام من ٢٣٢ إلى ٢٤١ بزيادة ٩ نقاط، وبضربها في \\(600/90\\) ترتفع الدرجة الكلية من نحو ٥٥٥ إلى ٦١٥ بزيادة قدرها <strong>٦٠ نقطة</strong>.'],
      ['Worked Example i.3 — Calculator vs. Mental Cancel Check', 'مثال محلول م.٣ — الحاسبة مقابل الاختصار الذهني',
        'Evaluate \\(\\frac{1875 \\times 0.16}{25}\\) cleanly without touching the on-screen calculator.',
        'احسب قيمة \\(\\frac{1875 \\times 0.16}{25}\\) ذهنياً بدقة دون فتح الآلة الحاسبة.',
        'Divide \\(1875 / 25\\): since \\(100/25 = 4\\), \\(1800/25 = 72\\) and \\(75/25 = 3\\), giving \\(75\\). Next multiply \\(75 \\times 0.16 = (75 \\times 4) \\times 0.04 = 300 \\times 0.04 = \\mathbf{12}\\).',
        'بقسمة ١٨٧٥ على ٢٥ نحصل على ٧٥، ثم بضرب ٧٥ في ٠٫١٦ نحصل على \\(300 \\times 0.04 = \\mathbf{12}\\).'],
      ['Worked Example i.4 — Review-Three Edit Triage', 'مثال محلول م.٤ — فرز تعديل الثلاث إجابات',
        'At minute 42:30, all 20 DI items are answered and 4 items are bookmarked: (a) a DS sign slip noticed on scratchpad, (b) a 50/50 MSR inference, (c) a 3-row TA median error spotted immediately, and (d) an unverified gut feeling on TPA. Which should you edit?',
        'عند الدقيقة ٤٢:٣٠ أُجيبت جميع الأسئلة العشرين ووُضعت إشارات على ٤ أسئلة: (أ) زلة إشارة في DS، (ب) تردد ٥٠/٥٠ في MSR، (ج) خطأ ترتيب في وسيط جدول TA، (د) حدس غير متحقق في TPA. أيها يستحق التعديل؟',
        'You may modify at most 3 items, but only <strong>(a)</strong> and <strong>(c)</strong> represent verified objective corrections. Leave <strong>(b)</strong> and <strong>(d)</strong> untouched so you do not overwrite a valid initial intuition.',
        'يُعدّل فقط البندان <strong>(أ)</strong> و<strong>(ج)</strong> لوجود خطأ حسابي أو ترتيبي مؤكد، مع إبقاء البندين الآخرين لتفادي إفساد إجابة صائبة.'],
      ['Worked Example i.5 — Probability of Multi-Part Zero Partial Credit', 'مثال محلول م.٥ — أثر انعدام الدرجة الجزئية على التخمين',
        'A Table Analysis prompt has 3 independent Yes/No statements, and a Graphics Interpretation prompt has two 4-option dropdowns. Compare blind guessing probability on each.',
        'يتضمن سؤال تحليل الجدول ٣ عبارات نعم/لا، وسؤال الرسوم البيانية قائمتين منسدلتين من ٤ خيارات. قارن احتمال النجاح بالتخمين العشوائي في كل منهما.',
        'TA blind guess: \\((1/2)^3 = 1/8 = \\mathbf{12.5\\%}\\). GI blind guess: \\((1/4)^2 = 1/16 = \\mathbf{6.25\\%}\\). Eliminating even one wrong option in each GI dropdown lifts odds from 6.25% to 11.1%.',
        'احتمال المصادفة في الجدول \\((1/2)^3 = 12.5\\%\\)، وفي الرسم \\((1/4)^2 = 6.25\\%\\)؛ مما يثبت أهمية استبعاد الخيارات الخاطئة أولاً في كل قائمة.'],
    ],
    practiceProblems: [
      ['Practice i.1: A candidate answers 11 of 20 DI questions in 24 minutes. How many minutes remain per question for the final 9 items?', 'تمرين م.١: أجاب متدرب عن ١١ سؤالاً من أصل ٢٠ في ٢٤ دقيقة. كم دقيقة تتبقى لكل سؤال في الأسئلة التسعة الأخيرة؟',
        'Remaining time is \\(45 - 24 = 21\\text{ min}\\). Dividing by 9 items gives \\(21/9 = 7/3 \\approx \\mathbf{2.33\\text{ min/Q}}\\) (2 min 20 s per item), slightly ahead of standard pace.',
        'الزمن المتبقي \\(45 - 24 = 21\\) دقيقة؛ بقسمته على ٩ أسئلة يتاح <strong>٢٫٣٣ دقيقة</strong> (دقيقتان و٢٠ ثانية) لكل سؤال.',
        [['Subtract 24 from 45 minutes.', 'اطرح ٢٤ من ٤٥ دقيقة.'], ['Count remaining questions (20 - 11).', 'احسب الأسئلة المتبقية.'], ['Divide 21 by 9.', 'اقسم ٢١ على ٩.']]],
      ['Practice i.2: Using the on-screen calculator strategy, decide whether \\(412 \\times 0.195\\) or mental bounding \\(412 \\times 0.20 = 82.4\\) suffices when choices are 64, 71, 80.34, and 94.', 'تمرين م.٢: قرّر ما إذا كان التقدير الذهني \\(412 \\times 0.20 = 82.4\\) يكفي عند مقارنة الخيارات ٦٤، ٧١، ٨٠٫٣٤، ٩٤ لحساب \\(412 \\times 0.195\\).',
        'Since \\(0.195\\) is 2.5% below \\(0.20\\), the exact product lies just slightly below \\(82.4\\) (specifically \\(80.34\\)). Mental estimation solves it in 3 seconds without opening the calculator.',
        'بما أن ٠٫١٩٥ أقل بقليل جداً من ٠٫٢٠، فإن الناتج أقل بقليل من ٨٢٫٤ أي <strong>٨٠٫٣٤</strong> فوراً دون الحاجة لفتح الحاسبة.',
        [['Replace 0.195 with 0.20 mentally.', 'قرّب ٠٫١٩٥ إلى ٠٫٢٠ ذهنياً.'], ['Compute 412 × 0.20 = 82.4.', 'احسب ٤١٢ × ٠٫٢٠.'], ['Pick the only choice slightly under 82.4.', 'اختر البديل الوحيد الأصغر قليلاً من ٨٢٫٤.']]],
      ['Practice i.3: In a 4-question MSR set, Tab 1 is a 250-word memo, Tab 2 is a 4-row fee table, and Tab 3 is an email correction. Which tab should you read first if Q1 asks about current unit fees?', 'تمرين م.٣: في مجموعة مصادر متعددة من ٣ تبويبات (مذكرة نصية، جدول رسوم، بريد تعديل)، أي تبويب تفحصه مع الجدول إذا سأل السؤال الأول عن الرسوم الحالية؟',
        'Check <strong>Tab 2 (fee table) AND Tab 3 (email correction)</strong> together before trusting any fee from Tab 2, because MSR correction emails frequently override base-table values.',
        'افحص <strong>تبويب الجدول مع تبويب بريد التعديل</strong> معاً؛ لأن التعديلات الملحقة في البريد كثيراً ما تغيّر أرقام الجدول الأساسي.',
        [['Identify the question asks for current fees.', 'لاحظ أن السؤال يطلب الرسوم الحالية السارية.'], ['Beware override clauses in email tabs.', 'احذر من التعديلات الطارئة في التبويب الثالث.'], ['Verify Tab 2 baseline against Tab 3 updates.', 'قارن جدول الرسوم بالتحديث الوارد في البريد.']]],
      ['Practice i.4: On a Two-Part Analysis item with 5 candidate values per column, what is the probability of guessing the exact ordered pair \\((X, Y)\\) if \\(X\\) and \\(Y\\) are chosen independently?', 'تمرين م.٤: في سؤال تحليل ثنائي الأجزاء يضم ٥ قيم مرشحة لكل عمود، ما احتمال اختيار الزوج المرتب الصحيح \\((X, Y)\\) بالتخمين العشوائي؟',
        'There are \\(5 \\times 5 = 25\\) ordered pairs (assuming values can repeat across columns), so blind guessing succeeds only \\(\\frac{1}{25} = \\mathbf{4\\%}\\) of the time.',
        'عدد الأزواج الممكنة \\(5 \\times 5 = 25\\)، فيكون احتمال التخمين العشوائي <strong>٤٪</strong> فقط.',
        [['Multiply number of choices in Column 1 by Column 2.', 'اضرب عدد خيارات العمود الأول في الثاني.'], ['Remember zero partial credit applies.', 'تذكّر عدم وجود درجة جزئية.'], ['Compute 1/25 as a percent.', 'حوّل ١/٢٥ إلى نسبة مئوية.']]],
      ['Practice i.5: If your DI section score rises from 72 to 81 while QR and VR stay constant, estimate the lift to your 205–805 GMAT Focus Total Score.', 'تمرين م.٥: إذا ارتفعت درجتك في تحليل البيانات من ٧٢ إلى ٨١ مع ثبات قسمي الكمي واللفظي، قدّر مقدار الارتفاع في الدرجة الكلية (٢٠٥–٨٠٥).',
        'A +9 section-point gain contributes roughly \\(9 \\times \\frac{600}{90} = \\mathbf{+60\\text{ points}}\\) on the 205–805 total scale.',
        'زيادة ٩ نقاط في القسم ترفع الدرجة الكلية بنحو \\(9 \\times \\frac{600}{90} = \\mathbf{+60}\\) نقطة تقريباً.',
        [['Compute the section gain (81 - 72 = 9).', 'احسب مقدار الزيادة في القسم.'], ['Recall 90 total section points span 600 composite points.', 'تذكّر أن مدى ٩٠ نقطة يقابله ٦٠٠ نقطة في المجموع.'], ['Multiply 9 by 600/90.', 'اضرب ٩ في ٢٠/٣.']]],
      ['Practice i.6: After completing Q20 with 90 seconds left, you have 4 bookmarked items. How many answers can GMAC’s Review & Edit interface allow you to change?', 'تمرين م.٦: أنهيت السؤال ٢٠ وتبقّت ٩٠ ثانية ولديك ٤ أسئلة مميزة بإشارة مرجعية. كم إجابة يسمح النظام بتعديلها؟',
        'GMAT Focus enforces a strict cap of <strong>3 answer edits per section</strong>—choose your highest-confidence mathematical correction first.',
        'يسمح النظام بتعديل <strong>٣ إجابات كحد أقصى في كل قسم</strong>؛ فابدأ بالتصحيح الأكثر يقيناً.',
        [['Recall GMAC Focus Edit-Three policy.', 'استحضر قاعدة تعديل ٣ إجابات في GMAT Focus.'], ['Compare 4 bookmarks vs section cap.', 'قارن عدد العلامات الأربع بالحد المسموح.'], ['State the maximum allowable edits.', 'حدّد الحد الأقصى للتعديلات المسموحة.']]],
    ],
    seeAlso: [
      { label: 'DS — Algebra & Functions', chapterId: 'gmatdi-ds-algebra', trackId: 'gmatdi' },
      { label: 'GMAT™ Focus QR Strategy', chapterId: 'gmat-about', trackId: 'gmat' },
      { label: 'GMAT™ Focus Verbal Reasoning', chapterId: 'gmatvr-about', trackId: 'gmatvr' },
    ],
  },

  {
    id: 'gmatdi-ds-algebra',
    num: '1',
    titleEn: 'Data Sufficiency — Equations, Systems, Quadratics & Functions',
    titleAr: 'كفاية البيانات — المعادلات والأنظمة والتربيعية والدوال',
    railEn: '1. DS: Algebra & Functions',
    railAr: '١. كفاية البيانات: الجبر والدوال',
    category: 'Data Sufficiency · Algebra',
    weight: '~12% of DI · Calc Allowed',
    topics: ['AD/BCE Decision Grid', '2x2 Linear Dependence', 'Quadratic Two-Root Traps', 'Value vs Yes/No Sufficiency'],
    domains: ['DS — Algebra & Functions'],
    texts: [
      b(
        '<p><strong>Value vs. Yes/No Data Sufficiency Logic:</strong> Every Data Sufficiency (DS) prompt tests whether Statement (1) and Statement (2) uniquely pin down a <em>Value</em> question or force a consistent <em>Yes</em> or <em>No</em> on a Yes/No question. Using the <strong>AD/BCE grid</strong> eliminates half the choices instantaneously: if Statement (1) alone suffices, cross out B, C, and E immediately; if Statement (1) alone fails, cross out A and D immediately.</p>',
        '<p><strong>منطق كفاية البيانات في أسئلة القيمة مقابل أسئلة نعم/لا:</strong> يقيس كل سؤال كفاية بيانات مدى قدرة العبارة (١) والعبارة (٢) على تحديد قيمة <em>وحيدة</em> أو إجابة ثابتة دائماً بـ <em>نعم</em> أو <em>لا</em>. وتُصفّي مصفوفة <strong>AD/BCE</strong> الخيارات فوراً: إذا كفت العبارة (١) وحدها يُستبعد B و C و E، وإذا لم تكفِ يُستبعد A و D مباشرة.</p>'
      ),
      b(
        '<p><strong>Algebraic Equivalence &amp; Hidden Linear Dependence:</strong> Never assume two equations in two unknowns automatically yield a unique solution—or conversely, that one equation with two unknowns is always insufficient! A second equation such as \\(6x + 9y = 24\\) is simply a scalar multiple of \\(2x + 3y = 8\\) (infinitely many solutions), whereas \\(3x + 2y = 14\\) combined with \\(x = 2\\) or asking for the ratio \\(x/y\\) in \\(5x - 3y = 0\\) uniquely answers a target expression.</p>',
        '<p><strong>التكافؤ الجبري والارتباط الخطي الخفي:</strong> لا تفترض آلياً أن معادلتين في مجهولين تكفيان دائماً، ولا أن معادلة واحدة لا تكفي! فقد تكون المعادلة الثانية مضاعفاً للأولى كـ \\(6x+9y=24\\) مقارنة بـ \\(2x+3y=8\\) فلا تضيف معلومة، بينما قد يحدد السؤال قيمة مقدار مركب أو نسبة كـ \\(x/y\\) من معادلة واحدة متجانسة.</p>'
      ),
      b(
        '<p><strong>Quadratic &amp; Functional Multiplicity Traps:</strong> Quadratics such as \\(x^2 - 7x + 12 = 0\\) produce <em>two</em> solutions unless restricted by domain constraints (e.g., \\(x \\gt 3\\) or integer parity), and even-degree functions \\(f(x) = x^2 + k\\) fail to fix \\(x\\) uniquely from \\(f(x) = 13\\) because \\(x = \\pm\\sqrt{13 - k}\\). On DS function prompts, check whether the rule is strictly monotonic (1-to-1) or symmetric.</p>',
        '<p><strong>فخاخ تعدد الجذور في المعادلات التربيعية والدوال:</strong> تعطي المعادلة التربيعية \\(x^2 - 7x + 12 = 0\\) قيمتين ما لم يُقيّد المجال بشرط مثل \\(x \\gt 3\\)، كما أن الدوال الزوجية مثل \\(f(x)=x^2+k\\) تعطي قيمتين متعاكستين بالإشارة عند معرفة \\(f(x)\\). تحقّق دائماً من أحادية الدالة قبل الجزم بالكفاية.</p>'
      ),
    ],
    callouts: {
      def: [
        '● AD/BCE Elimination Protocol & Sufficiency Rules',
        '● بروتوكول AD/BCE وقواعد الكفاية المنطقية',
        '<p>In Data Sufficiency, a statement is <strong>sufficient</strong> for a Value question iff it permits <strong>exactly one</strong> numerical answer; for a Yes/No question, iff every permissible input yields strictly <strong>Always Yes</strong> OR strictly <strong>Always No</strong>. Getting "No" consistently is 100% sufficient!</p>',
        '<p>تكون العبارة كافية في سؤال القيمة إذا حصرت الناتج في <strong>قيمة وحيدة فقط</strong>، وفي سؤال نعم/لا إذا أدت جميع القيم الممكنة إما إلى <strong>نعم دائماً</strong> أو إلى <strong>لا دائماً</strong>؛ فالجواب الدائم بـ «لا» كافٍ تماماً.</p>',
      ],
      thm: [
        '📐 2x2 Linear Rank & C-Trap Theorem',
        '📐 نظرية رتبة النظام الخطي وفخ الخيار C',
        '<p>Given \\(a_1 x + b_1 y = c_1\\) and \\(a_2 x + b_2 y = c_2\\), the pair uniquely determines \\((x, y)\\) iff the determinant \\(a_1 b_2 - a_2 b_1 \\neq 0\\). Furthermore, when a single equation simplifies directly to the target combination (e.g., \\(4x - 2y = 10 \\implies 2x - y = 5\\)), avoid the classic <strong>C-Trap</strong> of combining both statements needlessly.</p>',
        '<p>يتحدد الزوج \\((x, y)\\) وحيداً إذا وفقط إذا كان المحدد \\(a_1 b_2 - a_2 b_1 \\neq 0\\). وإذا اختُزلت إحدى المعادلتين مباشرة إلى المقدار المطلوب، فاحذر فخ دمج العبارتين معاً بلا حاجة.</p>',
      ],
      tip: [
        '💡 Simplify the Question Stem Before Reading (1) and (2)',
        '💡 بسّط صيغة السؤال قبل فحص العبارتين (١) و(٢)',
        '<p>Before reading Statement (1), rewrite complex stems! For example, "Is \\(\\frac{x^2 - y^2}{x - y} = 10\\) (given \\(x \\neq y\\))?" simplifies immediately to "Is \\(x + y = 10\\)?", making Statement sufficiency visible at a glance.</p>',
        '<p>قبل قراءة العبارة (١)، اختصر العبارة الجبرية في رأس السؤال إلى أبسط صورة مكافئة؛ فذلك يكشف كفاية كل عبارة بنظرة واحدة.</p>',
      ],
      warn: [
        '⚠️ Statement (2) Carryover Contamination',
        '⚠️ فخ تسرّب معطيات العبارة (١) عند فحص العبارة (٢)',
        '<p>The #1 algebraic DS error is remembering \\(x = 4\\) from Statement (1) while evaluating Statement (2) alone. Physically cover Statement (1) when testing Statement (2), and reset all scratchpad assumptions.</p>',
        '<p>أكثر الأخطاء شيوعاً في كفاية البيانات هو استصحاب معطى العبارة (١) دون وعي عند اختبار العبارة (٢) منفردة؛ افصل العبارتين تماماً ولا تجمعهما إلا بعد فشل كل منهما منفردة.</p>',
      ],
      pf: [
        '◆ Proof: When One Equation Determines One Expression',
        '◆ إثبات متى تحدد معادلة واحدة قيمة مقدار ثنائي المتغير',
        '<p>If the stem asks for \\(6a + 4b\\) and Statement (1) gives \\(9a + 6b = 21\\), dividing by \\(1.5\\) yields \\(6a + 4b = 14\\) uniquely—even though \\(a\\) and \\(b\\) remain individually undetermined across infinitely many real pairs \\((a, b)\\).</p>',
        '<p>إذا طلب السؤال قيمة \\(6a+4b\\) وأعطت العبارة (١) المعادلة \\(9a+6b=21\\)، فإن القسمة على \\(1.5\\) تحدد المطلوب بقيمة وحيدة هي ١٤ رغم بقاء \\(a\\) و\\(b\\) غير محددين منفردين.</p>',
      ],
    },
    fig1: {
      type: 'fn',
      title: 'Independent vs. Dependent Linear System Slopes',
      xrange: [-2, 6],
      yrange: [-2, 8],
      fns: [
        { fn: '6 - x', color: 'var(--fig-indigo)', label: 'Stmt (1): x + y = 6' },
        { fn: '2*x - 3', color: 'var(--fig-amber)', label: 'Stmt (2): 2x - y = 3' },
      ],
      points: [{ x: 3, y: 3, label: 'Unique (3, 3)' }],
    },
    fig1CapEn: 'Graphing two non-parallel linear functions shows they intersect at a single point (3, 3), illustrating BOTH statements TOGETHER sufficient (C) when neither alone suffices.',
    fig1CapAr: 'يتقاطع المستقيمان غير المتوازيين في نقطة وحيدة، مما يوضح حالة كفاية العبارتين معاً عند اختلاف الميل.',
    fig2: {
      type: 'fn',
      title: 'Two-Root Ambiguity on f(x) = x^2 - 4x + 5 = 5',
      xrange: [-1, 5],
      yrange: [0, 9],
      fns: [{ fn: 'x*x - 4*x + 5', color: 'var(--fig-teal)', label: 'f(x) = x² - 4x + 5' }],
      hlines: [{ y: 5, color: 'var(--fig-amber)', dash: '4,4', label: 'f(x) = 5' }],
      points: [
        { x: 0, y: 5, label: 'x = 0' },
        { x: 4, y: 5, label: 'x = 4' },
      ],
    },
    fig2CapEn: 'Knowing f(x) = 5 leaves two valid candidates (x = 0 and x = 4); a separate statement restricting x > 1 breaks the tie.',
    fig2CapAr: 'معرفة قيمة دالة تربيعية تترك جذرين محتملين (٠ و ٤)، لذا يلزم شرط إضافي لحصر قيمة وحيدة.',
    explorer: makeExp(
      'gmatdiDsAlgCanvas',
      '⊙ Explorer · Linear System Determinant & DS Sufficiency Tester',
      '⊙ مستكشف · محدّد النظام الخطي وكفاية البيانات الجبرية',
      'Interactive 2x2 linear Data Sufficiency rank and intersection simulator',
      'مستكشف تفاعلي لرتبة النظام الخطي وكفاية المعادلتين',
      'System coefficients, determinant, and DS sufficiency verdict',
      'جدول معاملات المعادلتين والمحدد وحكم الكفاية',
      'System Property', 'خاصية النظام', 'Live Status', 'الحالة الآنية',
      [
        ctrlSlider('gmatdiDsAlgA2', 'Stmt (2) Slope <b>\\(a_2 =\\)</b>', 'معامل العبارة (٢) <b>\\(a_2 =\\)</b>', 1, 6, 4, 1, 'gmatdiDsAlgA2V', '4', 'Coefficient of x in Statement 2', 'معامل المتغير في العبارة الثانية'),
        ctrlSlider('gmatdiDsAlgC2', 'Stmt (2) RHS <b>\\(c_2 =\\)</b>', 'الطرف الثابت <b>\\(c_2 =\\)</b>', 6, 24, 16, 2, 'gmatdiDsAlgC2V', '16', 'Right-hand side constant', 'الثابت في الطرف الأيمن'),
      ],
      [
        { id: 'gmatdiDsAlgDet', label: b('Determinant', 'قيمة المحدد'), colorClass: 'indigo', value: '2' },
        { id: 'gmatdiDsAlgSol', label: b('Solution State', 'حالة الحل'), colorClass: 'amber', value: 'Unique (x, y)' },
        { id: 'gmatdiDsAlgVerd', label: b('DS Verdict', 'حكم الكفاية'), value: 'BOTH Sufficient' },
      ],
      'With Statement (1) fixed as 2x + 3y = 12 and Statement (2) as a₂x + 6y = c₂, watch a₂ = 4 collapse the determinant to 0 (parallel or identical lines -> Insufficient!).',
      'عند ثبات العبارة (١) كـ 2x+3y=12، لاحظ كيف يؤدي جعل معامل x في الثانية مساوياً ٤ إلى انعدام المحدد فتصبح العبارتان معاً غير كافيتين.'
    ),
    tableCapEn: 'Algebraic Data Sufficiency Trap & Resolution Reference',
    tableCapAr: 'مرجع مصائد كفاية البيانات في الجبر والدوال وطريقة الحسم',
    tableHeaders: [['Algebraic Trap', 'الفخ الجبري'], ['Why Insufficient', 'سبب عدم الكفاية'], ['Sufficiency Fix', 'الشرط الحاسم للكفاية']],
    tableRows: [
      [['Proportional 2nd Equation', 'معادلة ثانية مكافئة'], ['\\(k(ax+by)=kc\\) adds 0 new constraints', 'تُضاعف المعادلة الأولى دون قيد جديد'], ['Verify \\(a_1 b_2 \\neq a_2 b_1\\)', 'تأكد أن المحدد لا يساوي صفراً']],
      [['Unconstrained Quadratic', 'تربيعية بدون قيد'], ['Two distinct real roots \\(r_1 \\neq r_2\\)', 'تُنتج جذرين مختلفين'], ['Positive domain, integer root, or \\(\\Delta = 0\\)', 'شرط الإشارة الموجبة أو انعدام المميز']],
      [['Target Ratio Request', 'طلب نسبة مثل x/y'], ['Individual x, y vary freely', 'تتغير القيم الفردية لكن النسبة ثابتة'], ['Homogeneous equation \\(ax=by\\) suffices alone', 'تكفي معادلة متجانسة بمفردها']],
      [['Even-Power Function', 'دالة ذات أس زوجي'], ['\\(f(-x)=f(x)\\) gives two inputs', 'تتطابق صورة العدد ومعكوسه'], ['Restrict domain to \\(x \\ge 0\\) or \\(x \\lt 0\\)', 'تقييد المجال بنصف محور واحد']],
    ],
    cardsHeading: 'DS Algebra & Functions — Key Takeaways',
    cards: [
      ['Value Sufficiency Criterion', 'معيار كفاية سؤال القيمة', 'A statement is sufficient iff it isolates exactly ONE numerical value (zero ambiguity).', 'تكون العبارة كافية إذا حُصرت الإجابة في قيمة عددية وحيدة دون أي احتمال ثانٍ.'],
      ['Yes/No Consistency Rule', 'قاعدة الثبات في نعم/لا', 'Consistent Always-Yes OR consistent Always-No are both 100% sufficient; mixed Yes/No fails.', 'النتيجة الدائمة بنعم أو الدائمة بلا كلتاهما كافية تماماً، بينما التذبذب بينهما يعني عدم الكفاية.'],
      ['Linear Equivalence Check', 'اختبار الارتباط الخطي', '2x + 3y = 10 and 6x + 9y = 30 form 1 line, leaving infinitely many (x, y) pairs.', 'المعادلتان المتناسبتان تمثلان مستقيماً واحداً ولا تكفيان لتحديد قيمة كل متغير منفرداً.'],
      ['Target Expression Shortcut', 'اختصار المقدار المركب', 'Always simplify the target (e.g., x² - y²) before testing individual variables x and y.', 'حلّل المقدار المطلوب قبل البحث عن قيم x و y الفردية فقد تكفي معادلة واحدة لحسابه.'],
      ['Zero-Product Branching', 'التفرع عند حاصل الضرب الصفري', 'From x(x - 5) = 0, never cancel x unless x != 0 is explicitly stated in the stem.', 'لا تقسم على المتغير x في معادلة قبل التأكد من أنه لا يساوي صفراً في معطيات المسألة.'],
      ['Statement Isolation Habit', 'عزل العبارتين ذهنياً', 'Reset every constraint from Statement (1) before testing Statement (2) independently.', 'أعد تصفير جميع معطيات العبارة (١) تماماً قبل اختبار العبارة (٢) بمفردها.'],
    ],
    workedExamples: [
      ['Worked Example 1.1 — Harmonic Target Expression via Symmetric Forms', 'مثال محلول ١.١ — إيجاد قيمة عبارة كسرية متناظرة',
        'If \\(u\\) and \\(v\\) are nonzero numbers, what is the exact value of \\(\\frac{1}{u} + \\frac{1}{v}\\)?<br>(1) \\(u + v = 18\\)<br>(2) \\(uv = 6\\)',
        'إذا كان \\(u, v\\) عددين غير صفريين، فما قيمة \\(\\frac{1}{u} + \\frac{1}{v}\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) u + v = 18<br>(2) uv = 6</div>',
        'Combine the fraction first: \\(\\frac{1}{u} + \\frac{1}{v} = \\frac{u + v}{uv}\\). Statement (1) leaves the denominator \\(uv\\) open (insufficient); Statement (2) leaves the numerator \\(u + v\\) open (insufficient). Together, the ratio equals \\(18 / 6 = 3\\) uniquely! Answer: <strong>BOTH statements TOGETHER are sufficient</strong>.',
        'بتوحيد المقام تصبح العبارة \\(\\frac{u+v}{uv}\\)؛ فكل عبارة وحدها تترك البسط أو المقام مجهولاً، وبدمجهما ينتج \\(18/6 = 3\\)؛ إذن <strong>العبارتان معاً كافيتان</strong>.'],
      ['Worked Example 1.2 — Quadratic Domain Filter', 'مثال محلول ١.٢ — قيد المجال في المعادلة التربيعية',
        'If \\(x\\) is a real number, what is the value of \\(x\\)?<br>(1) \\(x^2 - 5x - 14 = 0\\)<br>(2) \\(x \\gt 0\\)',
        'إذا كان \\(x\\) عدداً حقيقياً، فما قيمة \\(x\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) x^2 - 5x - 14 = 0<br>(2) x &gt; 0</div>',
        'Stmt (1) factors to \\((x - 7)(x + 2) = 0 \\implies x \\in \\{-2, 7\\}\\) (2 values -> insufficient). Stmt (2) gives an infinite interval (insufficient). Together, \\(x \\gt 0\\) selects \\(x = 7\\) uniquely. Answer: <strong>BOTH statements TOGETHER are sufficient</strong>.',
        'العبارة (١) تعطي الجذرين \\(-2\\) و\\(7\\)، والعبارة (٢) وحدها غير محدودة، وبدمجهما ينحصر الحل في \\(x = 7\\)؛ إذن <strong>العبارتان معاً كافيتان</strong>.'],
      ['Worked Example 1.3 — Consistent "No" in Yes/No Function DS', 'مثال محلول ١.٣ — الكفاية عبر الإجابة الدائمة بلا',
        'If \\(f(x) = x^2 + 4x + 9\\) for real \\(x\\), is \\(f(x) \\lt 5\\)?<br>(1) \\(x \\gt -10\\)<br>(2) \\(x \\lt 10\\)',
        'لتكن الدالة \\(f(x) = x^2 + 4x + 9\\)، هل \\(f(x) \\lt 5\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) x &gt; -10<br>(2) x &lt; 10</div>',
        'Complete the square in the stem BEFORE reading statements: \\(f(x) = (x + 2)^2 + 5 \\ge 5\\) for ALL real \\(x\\). Thus the answer is ALWAYS NO regardless of (1) or (2)—actually wait: if the stem alone already forces ALWAYS NO, each statement is trivially true on its domain, so <strong>EACH statement ALONE is sufficient</strong>.',
        'بإكمال المربع تصبح الدالة \\(f(x) = (x+2)^2 + 5 \\ge 5\\) دائماً لكل عدد حقيقي، فتكون الإجابة دائماً <strong>لا</strong> تحت كل من العبارتين؛ إذن <strong>كل عبارة وحدها كافية</strong>.'],
      ['Worked Example 1.4 — Non-Linear System Two-Intersection Trap', 'مثال محلول ١.٤ — فخ تقاطع المستقيم مع الدائرة أو القطع',
        'If \\(x\\) and \\(y\\) are integers, what is \\(x + y\\)?<br>(1) \\(x^2 + y^2 = 25\\)<br>(2) \\(xy = 12\\)',
        'إذا كان \\(x\\) و\\(y\\) عددين صحيحين، فما قيمة \\(x + y\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) x^2 + y^2 = 25<br>(2) xy = 12</div>',
        'Stmt (1) allows \\((3, 4), (-3, -4), (0, 5)\\) (insufficient). Stmt (2) allows \\((1, 12)\\) and \\((3, 4)\\) (insufficient). Together, \\((x + y)^2 = 25 + 24 = 49 \\implies x + y = \\pm 7\\)—both \\((3, 4)\\) and \\((-3, -4)\\) satisfy (1) and (2) while giving different sums \\(+7\\) vs \\(-7\\)! Answer: <strong>NEITHER sufficient (Statements together NOT sufficient)</strong>.',
        'حتى عند الجمع بين العبارتين ينتج \\((x+y)^2 = 49\\) فيحتمل المجموع \\(+7\\) أو \\(-7\\)؛ إذن <strong>العبارتان معاً غير كافيتين</strong>.'],
      ['Worked Example 1.5 — Simplifying Fraction Target First', 'مثال محلول ١.٥ — تبسيط النسبة في رأس السؤال',
        'If \\(a \\neq b\\), what is the value of \\(\\frac{a^2 - b^2}{a - b}\\)?<br>(1) \\(a + b = 14\\)<br>(2) \\(a - b = 4\\)',
        'إذا كان \\(a \\neq b\\)، فما قيمة \\(\\frac{a^2 - b^2}{a - b}\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) a + b = 14<br>(2) a - b = 4</div>',
        'Since \\(a \\neq b\\), simplify \\(\\frac{(a-b)(a+b)}{a-b} = a + b\\). Statement (1) directly gives 14 (sufficient); Statement (2) fixes only \\(a - b\\) (insufficient). Answer: <strong>Statement (1) ALONE is sufficient</strong>.',
        'باختصار \\(a-b\\) يؤول المطلوب إلى \\(a+b\\) فقط، وهو معطى مباشرة في العبارة (١)؛ إذن <strong>العبارة (١) وحدها كافية</strong>.'],
    ],
    practiceProblems: [
      ['Practice 1.1: If \\(r \\gt 0\\) and \\(s \\gt 0\\), what is the ratio \\(r/s\\)?<br>(1) \\(r^2 - 9s^2 = 0\\)<br>(2) \\(r + s = 20\\)', 'تمرين ١.١: إذا كان \\(r \\gt 0\\) و\\(s \\gt 0\\)، فما قيمة النسبة \\(r/s\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) r^2 - 9s^2 = 0<br>(2) r + s = 20</div>',
        'Factor Stmt (1): \\((r - 3s)(r + 3s) = 0\\). Since \\(r, s \\gt 0\\), \\(r + 3s \\neq 0\\), forcing \\(r = 3s\\) and \\(r/s = 3\\) uniquely! Stmt (2) fixes only sum \\(r + s = 20\\), allowing any positive ratio. Therefore <strong>Statement (1) ALONE is sufficient</strong>.',
        'بتحليل العبارة (١) ولأن العددين موجبان يكون \\(r = 3s\\) ومن ثم \\(r/s = 3\\) بقيمة وحيدة، بينما لا تحدد العبارة (٢) النسبة؛ إذن <strong>العبارة (١) وحدها كافية</strong>.',
        [['Factor r² - 9s² as a difference of squares.', 'حلّل العبارة الأولى كفرق بين مربعين.'], ['Apply r > 0 and s > 0 to eliminate r = -3s.', 'استفد من إيجابية المتغيرين لحسم الإشارة.'], ['Verify whether r + s = 20 fixes r/s.', 'تأكد من عدم كفاية المجموع وحده لتحديد النسبة.']]],
      ['Practice 1.2: What is the y-intercept of line \\(L\\)?<br>(1) Line \\(L\\) passes through \\((4, 7)\\).<br>(2) Line \\(L\\) is parallel to \\(y = 2x - 5\\).', 'تمرين ١.٢: ما المقطع الصادي للمستقيم \\(L\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) Line L passes through (4, 7).<br>(2) Line L is parallel to y = 2x - 5.</div>',
        'Stmt (1) fixes one point only (infinitely many slopes/intercepts). Stmt (2) fixes slope \\(m = 2\\) only (parallel family). Combined: \\(7 = 2(4) + b \\implies b = -1\\) uniquely. Therefore <strong>BOTH statements TOGETHER are sufficient</strong>.',
        'العبارة (١) تحدد نقطة فقط، والثانية تحدد الميل فقط؛ وبجمعهما تتحدد معادلة المستقيم ومقطعه الصادي \\(-1\\)؛ إذن <strong>العبارتان معاً كافيتان</strong>.',
        [['Check how many lines pass through a single point.', 'هل يكفي مرور المستقيم بنقطة واحدة لتحديد مقطعه؟'], ['Extract slope m = 2 from parallel line.', 'استخرج الميل من شرط التوازي.'], ['Substitute (4, 7) and m = 2 into y = mx + b.', 'عوّض النقطة والميل معاً.']]],
      ['Practice 1.3: If \\(f(x) = mx + k\\), what is \\(f(3)\\)?<br>(1) \\(f(1) = 7\\) and \\(f(2) = 11\\)<br>(2) \\(m = 4\\)', 'تمرين ١.٣: إذا كانت \\(f(x) = mx + k\\)، فما قيمة \\(f(3)\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) f(1) = 7 and f(2) = 11<br>(2) m = 4</div>',
        'Stmt (1) provides two distinct points on a line, giving \\(m = 11 - 7 = 4\\) and \\(k = 3\\), so \\(f(3) = 15\\) uniquely. Stmt (2) leaves \\(k\\) unknown. Thus <strong>Statement (1) ALONE is sufficient</strong>.',
        'العبارة (١) تعطي نقطتين على المستقيم فتحددان الميل والحد الثابت وتعينان \\(f(3) = 15\\)؛ إذن <strong>العبارة (١) وحدها كافية</strong>.',
        [['Notice two points uniquely define a linear function.', 'تذكّر أن نقطتين تحددان المستقيم تماماً.'], ['Verify whether m = 4 alone determines f(3).', 'تحقق مما إذا كان الميل وحده يحدد القيمة عند ٣.'], ['Eliminate B, C, E once (1) suffices.', 'استبعد B و C و E فور كفاية (١).']]],
      ['Practice 1.4: Does the quadratic \\(x^2 + bx + 16 = 0\\) have two distinct real roots?<br>(1) \\(b = 10\\)<br>(2) \\(b \\gt 8\\)', 'تمرين ١.٤: هل للمعادلة التربيعية \\(x^2 + bx + 16 = 0\\) جذران حقيقيان مختلفان؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) b = 10<br>(2) b &gt; 8</div>',
        'Two distinct real roots exist iff \\(\\Delta = b^2 - 64 \\gt 0\\), i.e., \\(|b| \\gt 8\\). Stmt (1) gives \\(b = 10 \\implies |b| \\gt 8\\) (Always Yes). Stmt (2) gives \\(b \\gt 8 \\implies |b| \\gt 8\\) (Always Yes). Thus <strong>EACH statement ALONE is sufficient</strong>.',
        'شرط الجذرين الحقيقيين المختلفين أن يكون المميز موجباً أي \\(|b| \\gt 8\\)، وكلتا العبارتين (١) و(٢) تحققان ذلك؛ إذن <strong>كل عبارة وحدها كافية</strong>.',
        [['Write discriminant condition b² - 4(1)(16) > 0.', 'اكتب شرط المميز الموجب.'], ['Simplify b² > 64.', 'بسّط المتباينة إلى |b| > 8.'], ['Check both statements against b > 8.', 'اختبر تحقق الشرط في كلتا العبارتين.']]],
      ['Practice 1.5: If \\(xy \\neq 0\\), what is \\(x\\)?<br>(1) \\(4x + 6y = 24\\)<br>(2) \\(2x + 3y = 12\\)', 'تمرين ١.٥: إذا كان \\(xy \\neq 0\\)، فما قيمة \\(x\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) 4x + 6y = 24<br>(2) 2x + 3y = 12</div>',
        'Notice \\(4x + 6y = 24\\) is simply twice \\(2x + 3y = 12\\). Both statements express the identical line, leaving infinitely many pairs \\((x, y)\\) such as \\((3, 2)\\) and \\((1.5, 3)\\). Answer: <strong>Statements (1) and (2) TOGETHER are NOT sufficient</strong>.',
        'المعادلة الأولى هي ضعف الثانية تماماً، فكلتاهما تمثلان المستقيم نفسه ولا تتحدد قيمة \\(x\\)؛ إذن <strong>العبارتان معاً غير كافيتين</strong>.',
        [['Divide Statement (1) by 2.', 'اقسم العبارة الأولى على ٢.'], ['Compare the resulting equation to Statement (2).', 'قارن المعادلة الناتجة بالعبارة الثانية.'], ['Check if two distinct points satisfy both.', 'تحقق من وجود أكثر من حل.']]],
      ['Practice 1.6: What is the value of \\(r\\)?<br>(1) \\(|r - 3| = 5\\)<br>(2) \\(r \\lt 0\\)', 'تمرين ١.٦: ما قيمة \\(r\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) |r - 3| = 5<br>(2) r &lt; 0</div>',
        'Stmt (1) yields \\(r = 8\\) or \\(r = -2\\) (insufficient). Stmt (2) allows any negative number (insufficient). Together, \\(r \\lt 0\\) uniquely selects \\(r = -2\\). Answer: <strong>BOTH statements TOGETHER are sufficient</strong>.',
        'العبارة (١) تعطي ٨ أو \\(-2\\)، ومع قيد \\(r \\lt 0\\) ينحصر الحل في \\(-2\\)؛ إذن <strong>العبارتان معاً كافيتان</strong>.',
        [['Solve |r - 3| = 5 into two branches.', 'حل معادلة القيمة المطلقة إلى قيمتين.'], ['Verify r < 0 alone is insufficient.', 'تأكد أن الشرط الثاني وحده غير كافٍ.'], ['Intersect the two sets.', 'قاطع المجموعتين معاً.']]],
    ],
    seeAlso: [
      { label: 'DS — Number Properties & Inequalities', chapterId: 'gmatdi-ds-number-ineq', trackId: 'gmatdi' },
      { label: 'Linear & Quadratic Algebra (QR)', chapterId: 'gmat-algebra-equations', trackId: 'gmat' },
    ],
  },

  {
    id: 'gmatdi-ds-number-ineq',
    num: '2',
    titleEn: 'Data Sufficiency — Number Properties, Divisibility, Remainders & Inequalities',
    titleAr: 'كفاية البيانات — خصائص الأعداد وقابلية القسمة والبواقي والمتباينات',
    railEn: '2. DS: Number Props & Ineq',
    railAr: '٢. كفاية البيانات: الأعداد والمتباينات',
    category: 'Data Sufficiency · Number & Inequalities',
    weight: '~12% of DI · Calc Allowed',
    topics: ['Integer Constraints', 'Parity & Prime Factorization', 'Modulo Remainders', 'Sign-Flipping Inequalities'],
    domains: ['DS — Number Properties & Inequalities'],
    texts: [
      b(
        '<p><strong>Explicit Integer Constraints Change Everything:</strong> Always scan the Data Sufficiency stem for the words <em>"positive integer"</em>, <em>"non-negative integer"</em>, or <em>"real number"</em>. Without an integer constraint, \\(3 \\lt x \\lt 5\\) admits infinitely many decimals; <em>with</em> an integer constraint, \\(x = 4\\) is forced immediately. Likewise, never assume \\(x\\) is positive unless stated—fractions in \\((0, 1)\\) and negative numbers invert exponent and inequality intuition.</p>',
        '<p><strong>أهمية شروط الأعداد الصحيحة والموجبة:</strong> افحص رأس السؤال دائماً بحثاً عن قيود مثل <em>«عدد صحيح موجب»</em> أو <em>«عدد حقيقي»</em>. فالمتباينة \\(3 \\lt x \\lt 5\\) لا تحدد عدداً حقيقياً واحداً، لكنها تحصر العدد الصحيح في \\(x=4\\) مباشرة. وتذكّر اختبار الأعداد السالبة والكسور الموجبة بين صفر وواحد دائماً.</p>'
      ),
      b(
        '<p><strong>Divisibility, LCM &amp; Remainder Congruences:</strong> Integer divisibility conditions combine multiplicatively via \\(\\operatorname{lcm}\\), not naive multiplication: knowing \\(n\\) is divisible by both 4 and 6 proves divisibility by \\(\\operatorname{lcm}(4, 6) = 12\\), NOT 24! In remainder DS questions, list the first 3–4 integers matching Statement (1) (e.g., \\(n = 6k + 2\\)) and test whether their remainders modulo another divisor stay constant.</p>',
        '<p><strong>قابلية القسمة والمضاعف المشترك والبواقي:</strong> تجتمع شروط قابلية القسمة عبر المضاعف المشترك الأصغر لا الضرب المباشر؛ فقابلية القسمة على ٤ و٦ معاً تضمن القسمة على ١٢ فقط لا ٢٤. وفي مسائل البواقي اكتب أول ٤ أعداد تحقق العبارة (١) واختبر ثبات الباقي على المقسوم عليه المطلوب.</p>'
      ),
      b(
        '<p><strong>Inequalities, Absolute Values &amp; Sign Testing:</strong> In DS inequality stems such as "Is \\(xy \\gt 0\\)?" or "Is \\(x \\gt x^2\\)?", rewrite expressions around 0 and 1: \\(x \\gt x^2 \\iff x(1 - x) \\gt 0 \\iff 0 \\lt x \\lt 1\\). Never divide or multiply an inequality by a variable whose sign can flip, and systematically test the <strong>ZONEF</strong> sample set (Zero, One, Negative integer, Extreme fraction, Fraction in (0,1)).</p>',
        '<p><strong>المتباينات والقيمة المطلقة وفحص الإشارة:</strong> أعد صياغة متباينات المقارنة حول الصفر والواحد، مثل تحويل \\(x \\gt x^2\\) إلى الفترة \\(0 \\lt x \\lt 1\\). ولا تضرب متباينة في متغير مجهول الإشارة، واختبر دوماً الأعداد الموجبة والسالبة والكسور المحصورة بين ٠ و١ والصفر.</p>'
      ),
    ],
    callouts: {
      def: [
        '● Prime Factor & Divisor Parity Criteria',
        '● معيار التحليل الأولي وعدد القواسم',
        '<p>An integer \\(n \\gt 1\\) has an <strong>odd</strong> number of positive divisors iff \\(n\\) is a perfect square, and exactly <strong>3 divisors</strong> iff \\(n = p^2\\) for a prime \\(p\\). Meanwhile, \\(k\\) consecutive integers always contain at least one multiple of \\(k\\) (and their product divides by \\(k!\\)).</p>',
        '<p>يمتلك العدد الصحيح عدداً فردياً من القواسم إذا وفقط إذا كان مربعاً كاملاً، ويمتلك ٣ قواسم بالضبط فقط إذا كان مربع عدد أولي. كما يقبل حاصل ضرب \\(k\\) أعداد صحيحة متتالية القسمة دائماً على \\(k!\\).</p>',
      ],
      thm: [
        '📐 Chinese Remainder / Congruence Combining Rule',
        '📐 قاعدة دمج التطابقات في مسائل البواقي',
        '<p>If \\(n \\equiv r_1 \\pmod{a}\\) and \\(n \\equiv r_2 \\pmod{b}\\) where \\(\\gcd(a, b) = 1\\), then the statements combine to fix a <strong>unique</strong> remainder modulo \\(ab\\). When testing a divisor \\(d\\) that divides \\(a\\), Statement (1) alone already determines \\(n \\bmod d\\) via \\(r_1 \\bmod d\\).</p>',
        '<p>إذا عُرف باقي القسمة على عددين أوليين نسبياً \\(a\\) و\\(b\\)، فإن العبارتين معاً تحددان الباقي وحيداً على حاصل ضربهما \\(ab\\). وإذا كان القاسم المطلوب يقسم \\(a\\)، فإن العبارة (١) وحدها تحدده مباشرة.</p>',
      ],
      tip: [
        '💡 ZONEF Test Bank for Inequality DS',
        '💡 قائمة القيم الخمس الحاسمة لاختبار المتباينات',
        '<p>Whenever an inequality DS fails quick algebra, test 5 boundary archetypes: <strong>Z</strong>ero (\\(0\\)), <strong>O</strong>ne (\\(1\\)), <strong>N</strong>egatives (\\(-2\\)), <strong>E</strong>xtreme positives (\\(5\\)), and proper <strong>F</strong>ractions (\\(1/2\\) and \\(-1/2\\)). Finding one Yes and one No proves Insufficiency in 15 seconds.</p>',
        '<p>عند فحص أي متباينة في كفاية البيانات، اختبر القيم المرجعية الخمس: الصفر، الواحد، عدد سالب صحيح، عدد موجب كبير، وكسور موجبة وسالبة بين \\(-1\\) و\\(+1\\) لكشف عدم الكفاية خلال ثوانٍ.</p>',
      ],
      warn: [
        '⚠️ Canceling Unknown-Sign Variables & Dropping Zero',
        '⚠️ فخ شطب متغير مجهول الإشارة أو نسيان الصفر',
        '<p>From \\(x^2 y \\gt 0\\), you only know \\(y \\gt 0\\) and \\(x \\neq 0\\)—the sign of \\(x\\) can STILL be positive OR negative! Similarly, "even integer" includes <strong>0 and negative even integers</strong> (e.g., \\(-4, -2, 0, 2, 4\\)).</p>',
        '<p>من المتباينة \\(x^2 y \\gt 0\\) نستنتج فقط أن \\(y \\gt 0\\) و\\(x \\neq 0\\)، بينما تظل إشارة \\(x\\) حرة بين الموجب والسالب. وتذكّر دائماً أن الصفر والأعداد الزوجية السالبة أعداد زوجية.</p>',
      ],
      pf: [
        '◆ Proof: Why Fractional Inequalities Flip Under Squares',
        '◆ إثبات انعكاس المقارنة في الكسور بين صفر وواحد',
        '<p>For \\(0 \\lt x \\lt 1\\), subtracting \\(x^2\\) from \\(x\\) gives \\(x - x^2 = x(1 - x)\\). Because both factors \\(x \\gt 0\\) and \\(1 - x \\gt 0\\) are strictly positive, \\(x \\gt x^2\\) holds exclusively on \\((0, 1)\\) and reverses outside \\([0, 1]\\).</p>',
        '<p>لأي عدد في الفترة المفتوحة \\((0, 1)\\) يكون كلا العاملين \\(x\\) و\\((1-x)\\) موجباً، ومن ثم يكون حاصل ضربهما \\(x - x^2\\) موجباً أي \\(x \\gt x^2\\)، بينما ينعكس الترتيب خارج الفترة.</p>',
      ],
    },
    fig1: {
      type: 'numberline',
      min: -2,
      max: 3,
      shade: [[0, 1]],
      points: [
        { x: 0, label: '0 (open)', open: true },
        { x: 1, label: '1 (open)', open: true },
      ],
    },
    fig1CapEn: 'Number line interval 0 < x < 1 where x > x² > x³ holds—a decisive region frequently tested in Inequality Data Sufficiency.',
    fig1CapAr: 'تمثيل الفترة المفتوحة بين ٠ و١ على خط الأعداد حيث تنعكس قوى الأعداد فتصبح \\(x \\gt x^2 \\gt x^3\\).',
    fig2: {
      type: 'bars',
      title: 'Candidate Count Matching n ≡ 3 (mod 6) Below 30',
      xlabel: 'Divisor Check',
      ylabel: 'Valid Remainders mod 12',
      bars: [
        { label: 'n = 3 (rem 3)', value: 3 },
        { label: 'n = 9 (rem 9)', value: 9, highlight: true },
        { label: 'n = 15 (rem 3)', value: 3 },
        { label: 'n = 21 (rem 9)', value: 9, highlight: true },
      ],
    },
    fig2CapEn: 'Knowing n mod 6 = 3 allows two remainders (3 and 9) modulo 12—only a second independent congruence resolves the ambiguity.',
    fig2CapAr: 'معرفة الباقي على ٦ لا تكفي لتحديد الباقي على ١٢ بسبب وجود احتمالين (٣ أو ٩) إلا بشرط مستقل إضافي.',
    explorer: makeExp(
      'gmatdiDsNumCanvas',
      '⊙ Explorer · Modular Remainder & Inequality Sufficiency Filter',
      '⊙ مستكشف · فلتر التطابقات والأعداد الصحيحة في كفاية البيانات',
      'Interactive integer congruence and prime constraint DS intersection explorer',
      'مستكشف تفاعلي لتقاطع شروط البواقي والأعداد الأولية',
      'Filtered candidate integers satisfying Statements (1) and (2)',
      'الأعداد الصحيحة المحققة للعبارتين وحكم الكفاية',
      'Filter State', 'حالة الفحص', 'Candidate Output', 'المخرجات',
      [
        ctrlSlider('gmatdiDsNumMod', 'Stmt (1) Limit <b>\\(n \\le\\)</b>', 'سقف العبارة (١) <b>\\(n \\le\\)</b>', 4, 15, 10, 1, 'gmatdiDsNumModV', '10', 'Upper integer bound in Statement 1', 'الحد الأعلى للعدد الصحيح'),
        ctrlSlider('gmatdiDsNumMin', 'Stmt (2) Floor <b>\\(n \\ge\\)</b>', 'قاع العبارة (٢) <b>\\(n \\ge\\)</b>', 2, 11, 5, 1, 'gmatdiDsNumMinV', '5', 'Lower integer bound in Statement 2', 'الحد الأدنى للعدد الصحيح'),
      ],
      [
        { id: 'gmatdiDsNumCount', label: b('Valid Primes Count', 'عدد الأوليات المتبقية'), colorClass: 'indigo', value: '2 primes' },
        { id: 'gmatdiDsNumSet', label: b('Solution Set', 'مجموعة القيم'), colorClass: 'amber', value: '{5, 7}' },
        { id: 'gmatdiDsNumVerd', label: b('DS Verdict', 'حكم الكفاية'), value: 'Insufficient (2+)' },
      ],
      'When the stem states "n is prime", drag the bounds until exactly ONE prime survives in the intersection—showing exact C sufficiency.',
      'عند اشتراط كون العدد أولياً، حرّك الحدود حتى يتبقى عدد أولي واحد فقط في التقاطع لترى حالة كفاية العبارتين معاً.'
    ),
    tableCapEn: 'Number Properties & Inequality DS — Fast Decision Rules',
    tableCapAr: 'دليل الحسم السريع لأسئلة خصائص الأعداد والمتباينات في كفاية البيانات',
    tableHeaders: [['Stem Question', 'صيغة السؤال'], ['Crucial Constraint', 'القيد الحاسم'], ['Common Trap', 'الفخ المتكرر']],
    tableRows: [
      [['Is integer n divisible by 12?', 'هل يقبل الصحيح n القسمة على ١٢؟'], ['Requires both \\(2^2\\) and \\(3^1\\) factors', 'يتطلب توفر \\(2^2\\) و\\(3^1\\)'], ['Assuming 4 & 6 implies divisible by 24', 'الظن بأن القسمة على ٤ و٦ تعني القسمة على ٢٤']],
      [['Is \\(x \\gt y\\)?', 'هل \\(x \\gt y\\)؟'], ['Sign of difference \\(x - y \\gt 0\\)', 'تحديد إشارة الفرق \\(x - y\\)'], ['Squaring both sides without knowing signs', 'تربيع الطرفين مع احتمال القيم السالبة']],
      [['Is \\(k\\) even?', 'هل العدد k زوجي؟'], ['Integer parity of \\(k\\) (not just \\(2k\\))', 'التأكد أن k عدد صحيح قبل الحكم'], ['Forgetting \\(2k\\) is even even when \\(k = 1.5\\)', 'نسيان أن ضعف الكسر مثل ٣/٢ يعطي عدداً فردياً']],
      [['What is \\(n \\bmod 6\\)?', 'ما باقي قسمة n على ٦؟'], ['Both mod 2 and mod 3 fixed', 'تحديد الباقي على ٢ وعلى ٣ معاً'], ['Assuming remainder can be negative', 'افتراض بقاء باقٍ سالب للأعداد السالبة']],
    ],
    cardsHeading: 'DS Number & Inequalities — Flashcards',
    cards: [
      ['Divisibility via LCM Rule', 'قابلية القسمة بالمضاعف المشترك', 'If n is divisible by a and b, n is guaranteed divisible by lcm(a, b)—NOT necessarily a * b.', 'قابلية القسمة على عددين تعني القابلية على مضاعفهما المشترك الأصغر لا على حاصل ضربهما دائماً.'],
      ['Even-Power Sign Blindness', 'إخفاء الإشارة في الأس الزوجي', 'Knowing x² > 9 or x²y > 0 hides the sign of x; x can still be positive or negative.', 'الأس الزوجي يخفي إشارة المتغير؛ فمن المتباينة x²y > 0 نعلم أن y موجب فقط لا x.'],
      ['Fractional Power Inversion', 'انعكاس الأسس للكسور الموجبة', 'On the interval 0 < x < 1, powers shrink (x³ < x² < x < sqrt(x)); outside [0, 1], signs flip.', 'بين ٠ و١ تنكمش القوى كلما كبر الأس ويزداد الجذر التربيعي، بخلاف الأعداد الأكبر من ١.'],
      ['Zero & Negative Parity', 'زوجية الصفر والأعداد السالبة', '0 is an even integer; negative integers like -2 and -4 are even, while 1 is NOT prime.', 'الصفر عدد زوجي والأعداد الزوجية تشمل السالبة، بينما العدد ١ ليس أولياً ولا مركباً.'],
      ['Squaring Inequalities Danger', 'خطر تربيع المتباينات', 'Never square a > b unless both sides are confirmed non-negative; e.g., -2 > -5 gives 4 < 25.', 'لا تربع طرفي متباينة قبل التأكد من أن كلا الطرفين غير سالب حتى لا ينعكس الاتجاه.'],
      ['Odd Divisor Count Criterion', 'معيار عدد القواسم الفردي', 'A positive integer has an odd number of positive divisors if and only if it is a perfect square.', 'يمتلك العدد الصحيح عدداً فردياً من القواسم الموجبة إذا وفقط إذا كان مربعاً كاملاً.'],
    ],
    workedExamples: [
      ['Worked Example 2.1 — Divisibility LCM vs. Product', 'مثال محلول ٢.١ — قابلية القسمة بالمضاعف المشترك الأصغر',
        'If \\(n\\) is a positive integer, is \\(n\\) divisible by 24?<br>(1) \\(n\\) is divisible by 4.<br>(2) \\(n\\) is divisible by 6.',
        'إذا كان \\(n\\) عدداً صحيحاً موجباً، هل يقبل \\(n\\) القسمة على ٢٤؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) n is divisible by 4.<br>(2) n is divisible by 6.</div>',
        'Together, \\(n\\) is divisible by \\(\\operatorname{lcm}(4, 6) = 12\\). Test \\(n = 12\\) (No, not div by 24) vs \\(n = 24\\) (Yes). Answer: <strong>Statements (1) and (2) TOGETHER are NOT sufficient</strong>.',
        'الجمع يضمن قابلية القسمة على \\(\\operatorname{lcm}(4,6)=12\\) فقط؛ فالعدد ١٢ يحقق الشرطين ولا يقسم على ٢٤ بينما ٢٤ يقسم؛ إذن <strong>العبارتان معاً غير كافيتين</strong>.'],
      ['Worked Example 2.2 — Sign-Masked Variable Division', 'مثال محلول ٢.٢ — فخ الإشارة المخفية بالأس الزوجي',
        'If \\(abc \\neq 0\\), is \\(\\frac{a}{c} \\gt 0\\)?<br>(1) \\(ab^2 c \\gt 0\\)<br>(2) \\(a + c \\gt 0\\)',
        'إذا كان \\(abc \\neq 0\\)، هل \\(\\frac{a}{c} \\gt 0\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) ab^2 c &gt; 0<br>(2) a + c &gt; 0</div>',
        'Since \\(b^2 \\gt 0\\), Stmt (1) reduces directly to \\(ac \\gt 0\\), meaning \\(a\\) and \\(c\\) share the exact same sign—so \\(a/c \\gt 0\\) is ALWAYS YES! Stmt (2) fails for \\((5, -1)\\) vs \\((5, 1)\\). Answer: <strong>Statement (1) ALONE is sufficient</strong>.',
        'بما أن \\(b^2 \\gt 0\\)، فإن العبارة (١) تعني أن \\(ac \\gt 0\\) أي أن للعددين الإشارة نفسها، فتكون \\(a/c \\gt 0\\) دائماً بنعم؛ إذن <strong>العبارة (١) وحدها كافية</strong>.'],
      ['Worked Example 2.3 — Trailing Zeros & Prime-Power Exponent Sufficiency', 'مثال محلول ٢.٣ — الأصفار الطرفية وأس العامل الأولي في المضروب',
        'For positive integer \\(k\\), how many trailing zeros appear at the right end of \\(k!\\)?<br>(1) \\(5^3\\) is the highest power of 5 dividing \\(k!\\).<br>(2) \\(15 \\le k \\le 19\\)',
        'للعدد الصحيح الموجب \\(k\\)، كم صفراً طرفياً يظهر في نهاية المضروب \\(k!\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) 5^3 is the highest power of 5 dividing k!.<br>(2) 15 &le; k &le; 19</div>',
        'Since factors of 2 always outnumber factors of 5 inside \\(k!\\), trailing zeros equal the exact exponent of 5. Statement (1) fixes that exponent directly at 3 (sufficient!). Statement (2) restricts \\(k \\in \\{15, 16, 17, 18, 19\\}\\), each contributing \\(\\lfloor k/5 \\rfloor = 3\\) factors of 5, ALSO forcing 3 trailing zeros uniquely (sufficient!). Answer: <strong>EACH statement ALONE is sufficient</strong>.',
        'عدد الأصفار الطرفية يساوي أس العدد ٥ في تحليل المضروب؛ تحدد العبارة (١) الأس بـ ٣ مباشرة، وتحصر العبارة (٢) قيم \\(k\\) بين ١٥ و١٩ فتمنح كل منها ٣ أصفار أيضاً؛ إذن <strong>كل عبارة وحدها كافية</strong>.'],
      ['Worked Example 2.4 — Sub-Unit Interval Test \\(x \\gt x^2\\)', 'مثال محلول ٢.٤ — مقارنة القوة الكسرية \\(x \\gt x^2\\)',
        'Is \\(x \\gt x^2\\)?<br>(1) \\(x \\gt 0\\)<br>(2) \\(x \\lt 1\\)',
        'هل \\(x \\gt x^2\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) x &gt; 0<br>(2) x &lt; 1</div>',
        'Stmt (1) allows \\(x = 0.5\\) (Yes) and \\(x = 2\\) (No). Stmt (2) allows \\(x = 0.5\\) (Yes) and \\(x = -2\\) (No, since \\(-2 \\lt 4\\)). Together, \\(0 \\lt x \\lt 1\\) forces \\(x \\gt x^2\\) ALWAYS YES! Answer: <strong>BOTH statements TOGETHER are sufficient</strong>.',
        'كل عبارة بمفردها تسمح بقيم تحقق وأخرى تنفي، لكن الجمع يحصر \\(0 \\lt x \\lt 1\\) حيث تتحقق المتباينة دائماً؛ إذن <strong>العبارتان معاً كافيتان</strong>.'],
      ['Worked Example 2.5 — Integer vs. Non-Integer Parity Trap', 'مثال محلول ٢.٥ — فخ افتراض أن المتغير عدد صحيح',
        'Is \\(k\\) an even integer?<br>(1) \\(2k\\) is an even integer.<br>(2) \\(k/2\\) is an integer.',
        'هل \\(k\\) عدد زوجي صحيح؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) 2k is an even integer.<br>(2) k/2 is an integer.</div>',
        'From Stmt (1), \\(2k = 2\\) allows \\(k = 1\\) (odd! insufficient). From Stmt (2), \\(k/2 = m \\in \\mathbb{Z} \\implies k = 2m\\), which forces \\(k\\) to be an even integer ALWAYS YES! Answer: <strong>Statement (2) ALONE is sufficient</strong>.',
        'من العبارة (١) قد تكون \\(2k=2\\) فتنتج \\(k=1\\) فردياً، أما العبارة (٢) فتفرض \\(k=2m\\) أي عدداً زوجياً صحيحاً دائماً؛ إذن <strong>العبارة (٢) وحدها كافية</strong>.'],
    ],
    practiceProblems: [
      ['Practice 2.1: If \\(x\\) is a positive integer, is \\(x\\) prime?<br>(1) \\(x\\) has exactly two positive divisors.<br>(2) \\(1 \\lt x \\lt 4\\)', 'تمرين ٢.١: إذا كان \\(x\\) عدداً صحيحاً موجباً، فهل \\(x\\) أولي؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) x has exactly two positive divisors.<br>(2) 1 &lt; x &lt; 4</div>',
        'Stmt (1) is the exact definition of a prime number (Always Yes). Stmt (2) allows only integers 2 and 3, BOTH of which are prime (Always Yes). Answer: <strong>EACH statement ALONE is sufficient</strong>.',
        'العبارة (١) هي تعريف العدد الأولي، والعبارة (٢) تحصر الصحيح في ٢ و٣ وكلاهما أولي؛ إذن <strong>كل عبارة وحدها كافية</strong>.',
        [['Recall definition of prime (exactly 2 divisors).', 'استحضر تعريف العدد الأولي.'], ['List integers strictly between 1 and 4.', 'اكتب الأعداد الصحيحة المحصورة بين ١ و٤.'], ['Check primality of both 2 and 3.', 'افحص أولية كل من ٢ و٣.']]],
      ['Practice 2.2: What is the remainder when integer \\(n\\) is divided by 10?<br>(1) \\(n\\) is a multiple of 5.<br>(2) \\(n\\) is even.', 'تمرين ٢.٢: ما باقي قسمة العدد الصحيح \\(n\\) على ١٠؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) n is a multiple of 5.<br>(2) n is even.</div>',
        'Stmt (1) gives units digits 0 or 5 (two remainders: 0 or 5). Stmt (2) gives 0, 2, 4, 6, 8. Together, \\(n\\) divides by \\(\\operatorname{lcm}(5, 2) = 10\\), so remainder is uniquely 0. Answer: <strong>BOTH statements TOGETHER are sufficient</strong>.',
        'اجتماع المضاعفة للـ ٥ والزوجية يفرض قابلية القسمة على ١٠ ليكون الباقي صفراً وحيداً؛ إذن <strong>العبارتان معاً كافيتان</strong>.',
        [['Test multiples of 5 like 5 and 10.', 'اختبر مضاعفات ٥ مثل ٥ و١٠.'], ['Check remainders of even numbers mod 10.', 'افحص آحاد الأعداد الزوجية.'], ['Combine using lcm(5, 2) = 10.', 'اجمع الشرطين عبر المضاعف المشترك الأصغر.']]],
      ['Practice 2.3: Is \\(a \\gt b\\)?<br>(1) \\(a^2 \\gt b^2\\)<br>(2) \\(a^3 \\gt b^3\\)', 'تمرين ٢.٣: هل \\(a \\gt b\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) a^2 &gt; b^2<br>(2) a^3 &gt; b^3</div>',
        'Stmt (1) fails for \\((-5, 2)\\) vs \\((5, 2)\\). Stmt (2) uses the strictly increasing cubic function \\(x^3\\), so \\(a^3 \\gt b^3 \\iff a \\gt b\\) ALWAYS YES! Answer: <strong>Statement (2) ALONE is sufficient</strong>.',
        'التربيع لا يحفظ الترتيب مع الإشارات السالبة، أما الدالة التكعيبية فمتزايدة تماماً وتحفظ الترتيب؛ إذن <strong>العبارة (٢) وحدها كافية</strong>.',
        [['Test negative values in a² > b².', 'اختبر قيماً سالبة في العبارة الأولى.'], ['Recall whether f(x) = x³ is monotonic across all reals.', 'تحقق من اطراد الدالة التكعيبية على جميع الأعداد الحقيقية.'], ['Select Statement (2) ALONE.', 'اختر العبارة (٢) وحدها كافية.']]],
      ['Practice 2.4: If \\(p\\) and \\(q\\) are integers, is \\(p + q\\) odd?<br>(1) \\(pq\\) is even.<br>(2) \\(p - q\\) is odd.', 'تمرين ٢.٤: إذا كان \\(p\\) و\\(q\\) عددين صحيحين، فهل \\(p + q\\) فردي؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) pq is even.<br>(2) p - q is odd.</div>',
        'Stmt (1) allows (even, even) -> sum even, or (even, odd) -> sum odd (insufficient). Stmt (2) requires opposite parity, so \\(p + q = (p - q) + 2q\\) is ALWAYS odd! Answer: <strong>Statement (2) ALONE is sufficient</strong>.',
        'الفرق الفردي يفرض اختلاف الزوجية والفردية بين العددين مما يجعل مجموعهما فردياً دائماً؛ إذن <strong>العبارة (٢) وحدها كافية</strong>.',
        [['Test (2, 4) vs (2, 3) in Statement (1).', 'جرّب (٢، ٤) و(٢، ٣) في العبارة الأولى.'], ['Note p + q and p - q always share identical parity.', 'تذكر أن (p+q) و(p-q) لهما نفس الزوجية دائماً.'], ['Confirm Statement (2) forces p + q odd.', 'أكد أن (٢) وحدها حاسمة.']]],
      ['Practice 2.5: Is \\(|x - 4| \\lt 2\\)?<br>(1) \\(1 \\lt x \\lt 5\\)<br>(2) \\(3 \\lt x \\lt 7\\)', 'تمرين ٢.٥: هل \\(|x - 4| \\lt 2\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) 1 &lt; x &lt; 5<br>(2) 3 &lt; x &lt; 7</div>',
        'Target means \\(2 \\lt x \\lt 6\\). Stmt (1) allows \\(x = 1.5\\) (No) and \\(x = 4\\) (Yes). Stmt (2) allows \\(x = 6.5\\) (No) and \\(x = 4\\) (Yes). Combined: \\(3 \\lt x \\lt 5\\), which lies strictly inside \\((2, 6)\\) (Always Yes!). Answer: <strong>BOTH statements TOGETHER are sufficient</strong>.',
        'المطلوب يعني \\(2 \\lt x \\lt 6\\)؛ وتقاطع العبارتين يعطي \\(3 \\lt x \\lt 5\\) وهي فترة تقع كاملة داخل المطلوب؛ إذن <strong>العبارتان معاً كافيتان</strong>.',
        [['Rewrite |x - 4| < 2 as 2 < x < 6.', 'أعد كتابة القيمة المطلقة كفترة مفتوحة.'], ['Test boundary regions outside (2, 6) in each statement.', 'اختبر قيماً خارج الفترة في كل عبارة وحدها.'], ['Intersect (1, 5) and (3, 7).', 'أوجد تقاطع الفترتين.']]],
      ['Practice 2.6: What is the positive integer \\(k\\)?<br>(1) \\(k\\) has exactly 3 positive divisors and \\(k \\lt 20\\).<br>(2) \\(k\\) is odd.', 'تمرين ٢.٦: ما قيمة الصحيح الموجب \\(k\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) k has exactly 3 positive divisors and k &lt; 20.<br>(2) k is odd.</div>',
        'Exactly 3 divisors means \\(k = p^2\\) for prime \\(p\\). Under 20, only \\(2^2 = 4\\) and \\(3^2 = 9\\) qualify (Stmt 1 alone insufficient). Combining Stmt (2) (odd) isolates \\(k = 9\\) uniquely! Answer: <strong>BOTH statements TOGETHER are sufficient</strong>.',
        'العدد الذي له ٣ قواسم بالضبط هو مربع عدد أولي، وأقل من ٢٠ لدينا ٤ و٩، وشرط الفردية يعزل \\(k=9\\)؛ إذن <strong>العبارتان معاً كافيتان</strong>.',
        [['Identify numbers under 20 with exactly 3 divisors (4 and 9).', 'حدّد الأعداد أقل من ٢٠ ذات ٣ قواسم.'], ['Check why neither statement suffices alone.', 'تحقق من عدم كفاية كل عبارة منفردة.'], ['Use oddness to isolate 9.', 'استخدم شرط الفردية لتحديد ٩.']]],
    ],
    seeAlso: [
      { label: 'DS — Word Problems & Statistics', chapterId: 'gmatdi-ds-word-stats', trackId: 'gmatdi' },
      { label: 'Number Properties (QR)', chapterId: 'gmat-number-properties', trackId: 'gmat' },
    ],
  },

  {
    id: 'gmatdi-ds-word-stats',
    num: '3',
    titleEn: 'Data Sufficiency — Percentages, Rates, Overlapping Sets & Statistics',
    titleAr: 'كفاية البيانات — النسب المئوية والمعدلات والمجموعات المتداخلة والإحصاء',
    railEn: '3. DS: Word & Stats',
    railAr: '٣. كفاية البيانات: المسائل والإحصاء',
    category: 'Data Sufficiency · Word & Stats',
    weight: '~12% of DI · Calc Allowed',
    topics: ['Ratio vs Absolute Count', 'Two-Set Venn Grids', 'Weighted Mean Leverage', 'Mean, Median & SD Sensitivity'],
    domains: ['DS — Word Problems & Statistics'],
    texts: [
      b(
        '<p><strong>Pure Ratios vs. Absolute Totals:</strong> Whenever a Data Sufficiency question asks for a <em>fraction, percent, ratio, or weighted average</em> across groups (e.g., "What percent of total revenue came from Europe?"), you need ONLY relative proportions—NOT raw headcounts or dollar totals! Conversely, asking for an exact dollar profit or headcount requires at least one absolute anchor combined with the ratio.</p>',
        '<p><strong>النسبة المجردة مقابل القيمة المطلقة:</strong> إذا سأل سؤال كفاية البيانات عن <em>نسبة مئوية أو كسر أو متوسط موزون</em>، فالنسب وحدها تكفي دون الحاجة لأعداد فعلية أو مبالغ مطلقة. أما إذا طلب مقداراً عددياً فعلياً فيلزم معرفة نسبة وقيمة مرجعية واحدة على الأقل.</p>'
      ),
      b(
        '<p><strong>2×2 Contingency Grids &amp; Venn Diagrams:</strong> Two-set overlapping problems (such as SQL vs. Python skills or Domestic vs. Export shipments) sit cleanly in a 3×3 row/column total matrix with 9 cells and 4 degrees of freedom. Any statement fixing one independent interior cell or marginal complement while avoiding linear redundancy completes the needed unknown—use the grid before writing long sentences.</p>',
        '<p><strong>الجداول التكرارية الثنائية ومخططات فن:</strong> تُحل مسائل المجموعتين المتداخلتين بوضوح داخل جدول \\(3\\times 3\\) يشمل المجاميع الحدية، حيث يكشف ملء الخانات فوراً عن عدد المجاهيل المتبقية دون ارتباك لفظي.</p>'
      ),
      b(
        '<p><strong>Descriptive Statistics &amp; Standard Deviation DS:</strong> Because standard deviation (SD) measures average spread around the mean, knowing a set’s minimum, maximum, and count does NOT fix SD—yet adding or subtracting any constant \\(c\\) to every value leaves SD unchanged, and knowing every element equals the mean forces \\(\\text{SD} = 0\\). For median DS questions, check whether unknown additions sit strictly above, below, or inside the middle rank.</p>',
        '<p><strong>كفاية البيانات في الإحصاء الوصفي والانحراف المعياري:</strong> لا يكفي معرفة المدى وعدد القيم لتحديد الانحراف المعياري بدقة، لكن إضافة ثابت لجميع القيم يبقي الانحراف المعياري ثابتاً تماماً. أما في الوسيط فيعتمد الحسم على موضع العناصر الجديدة بالنسبة للرتبة الوسطى.</p>'
      ),
    ],
    callouts: {
      def: [
        '● Inclusion-Exclusion & 2x2 Matrix Equation',
        '● معادلة التضمين والاستثناء في المجموعات المتداخلة',
        '<p>For two sets \\(A\\) and \\(B\\) inside universe \\(U\\): \\(|U| = |A| + |B| - |A \\cap B| + |\\text{Neither}|\\). In percentage form, \\(100\\% = \\%A + \\%B - \\%(A\\cap B) + \\%\\text{Neither}\\).</p>',
        '<p>لأي مجموعتين \\(A\\) و\\(B\\) في فضاء كلي \\(U\\): الإجمالي يساوي مجموع المجموعتين مطروحاً منه التقاطع ومضافاً إليه العناصر خارج المجموعتين.</p>',
      ],
      thm: [
        '📐 Weighted Mean Seesaw Sufficiency Theorem',
        '📐 نظرية كفاية المتوسط الموزون بطريقة الميزان',
        '<p>Given two distinct sub-group means \\(\\mu_1 \\lt \\mu_2\\), the combined mean \\(\\mu_{\\text{all}}\\) is uniquely determined by the <strong>ratio</strong> \\(n_1 : n_2\\) alone, AND conversely knowing \\(\\mu_1, \\mu_2, \\mu_{\\text{all}}\\) uniquely forces \\(n_1 : n_2 = (\\mu_2 - \\mu_{\\text{all}}) : (\\mu_{\\text{all}} - \\mu_1)\\).</p>',
        '<p>تتحدد قيمة المتوسط الموزون لمجموعتين بمجرد معرفة نسبة عدديهما \\(n_1:n_2\\)، والعكس صحيح: معرفة المتوسطين والمتوسط الكلي تحدد النسبة بين حجمي المجموعتين فوراً.</p>',
      ],
      tip: [
        '💡 Zero-Out Variance & Extreme-Value Probes',
        '💡 اختبار التباين الصفري والحالات الطرفية',
        '<p>To test whether a statement restricts standard deviation below a threshold \\(T\\), first test the tightest possible cluster (all values equal -> \\(\\text{SD} = 0\\)) and then push extreme points to the allowed boundary (half at min, half at max -> \\(\\text{SD} = \\text{Range}/2\\)).</p>',
        '<p>لاختبار كفاية عبارة حول الانحراف المعياري، افحص أولاً الحالة الأكثر تركزاً (تساوي القيم \\(\\text{SD}=0\\)) ثم الحالة الأكثر تباعداً (تكديس القيم على الحدين الأدنى والأقصى).</p>',
      ],
      warn: [
        '⚠️ Confusing Sample Count Independence in Ratio DS',
        '⚠️ فخ اشتراط معرفة العدد الكلي في أسئلة النسبة',
        '<p>Students frequently mark Statement (1) insufficient when "Total employees = unknown" even though the prompt asks "What <em>fraction</em> of employees hold CPA licenses?". Cancel total \\(N\\) out of both numerator and denominator first.</p>',
        '<p>يقع كثيرون في فخ اعتبار المعطيات غير كافية لعدم ذكر العدد الإجمالي، مع أن السؤال يطلب <em>كسر</em> أو <em>نسبة مئوية</em>؛ اختصر العدد الكلي من البسط والمقام أولاً.</p>',
      ],
      pf: [
        '◆ Proof: Median Resistance to Outlier Shifts',
        '◆ إثبات ثبات الوسيط عند تغير القيم الطرفية',
        '<p>In a sorted dataset \\(x_1 \\le x_2 \\le \\dots \\le x_7\\), the median depends solely on \\(x_4\\). Increasing \\(x_7\\) or decreasing \\(x_1\\) changes the mean \\(\\frac{1}{7}\\sum x_i\\) directly while leaving \\(x_4\\) completely invariant.</p>',
        '<p>في مجموعة مرتبة من ٧ قيم يعتمد الوسيط على القيمة الرابعة فقط؛ لذلك فإن تعديل القيمة الصغرى أو العظمى يغيّر الوسط الحسابي ويترك الوسيط ثابتاً تماماً.</p>',
      ],
    },
    fig1: {
      type: 'venn',
      title: 'Overlapping Skills: SQL (55%) vs. Python (50%)',
      setA: 'SQL (55%)',
      setB: 'Python (50%)',
      textA: '55 - x',
      textB: '50 - x',
      both: 'x',
      neither: 'Neither',
    },
    fig1CapEn: 'Once Neither = 5% is supplied, 100% = 55% + 50% - x + 5% isolates intersection x = 10% uniquely.',
    fig1CapAr: 'بمجرد معرفة نسبة «لا شيء» (٥٪)، تحدد معادلة التضمين والاستثناء نسبة التقاطع \\(x = 10\\%\\) وحيدة.',
    fig2: {
      type: 'boxplot',
      title: 'Sample Quartile Spread: Min=12, Q1=20, Med=28, Q3=36, Max=52',
      xLabel: 'Observed Score Scale',
      boxes: [{ label: 'Cohort A', min: 12, q1: 20, med: 28, q3: 36, max: 52 }],
    },
    fig2CapEn: 'Boxplots isolate median and IQR = Q3 - Q1 = 16, yet hide individual point clustering needed for exact mean or standard deviation.',
    fig2CapAr: 'يوضح المخطط الصندوقي الوسيط والمدى الربيعي لكنه يخفي توزيع النقاط الفردية اللازم لحساب الانحراف المعياري بدقة.',
    explorer: makeExp(
      'gmatdiDsWordCanvas',
      '⊙ Explorer · Two-Set Venn Overlap & Weighted Ratio Simulator',
      '⊙ مستكشف · تداخل المجموعات والنسب الموزونة في كفاية البيانات',
      'Interactive Venn overlap and weighted ratio sufficiency simulator',
      'مستكشف تفاعلي لتداخل المجموعات وحساب التقاطع',
      'Two-set percentage breakdown and remaining intersection degree of freedom',
      'جدول توزيع النسب المئوية للمجموعتين وحساب التقاطع',
      'Set Component', 'المكوّن', 'Percentage (%)', 'النسبة المئوية',
      [
        ctrlSlider('gmatdiDsWordA', 'Set A Share <b>\\(A =\\)</b>', 'نسبة المجموعة أ <b>\\(A =\\)</b>', 30, 80, 55, 5, 'gmatdiDsWordAV', '55%', 'Percentage in Set A', 'نسبة المجموعة أ'),
        ctrlSlider('gmatdiDsWordNone', 'Neither Share <b>\\(N =\\)</b>', 'نسبة لا شيء <b>\\(N =\\)</b>', 0, 25, 5, 5, 'gmatdiDsWordNoneV', '5%', 'Percentage in neither set', 'النسبة خارج المجموعتين'),
      ],
      [
        { id: 'gmatdiDsWordBoth', label: b('Both (A ∩ B)', 'التقاطع المشترك'), colorClass: 'indigo', value: '10%' },
        { id: 'gmatdiDsWordOnlyA', label: b('Only A', 'أ فقط'), colorClass: 'amber', value: '45%' },
        { id: 'gmatdiDsWordVerd', label: b('Feasibility Check', 'حالة الكفاية'), value: 'Unique Overlap' },
      ],
      'With Set B = 50% fixed, knowing Set A and Neither locks the intersection (A + B + Neither - 100%) uniquely.',
      'مع ثبات المجموعة ب عند ٥٠٪، يحدد معرفتنا للمجموعة أ ونسبة الخارجين التقاطع المشترك بقيمة وحيدة.'
    ),
    tableCapEn: 'Statistics & Word-Problem DS — Required Parameters Checklist',
    tableCapAr: 'قائمة المعطيات اللازمة لحسم أسئلة الإحصاء والمسائل اللفظية في كفاية البيانات',
    tableHeaders: [['Target Quantity', 'المطلوب في السؤال'], ['Minimum Information Needed', 'الحد الأدنى للمعطيات'], ['Sufficient Without Raw N?', 'هل يكفي بدون العدد الكلي؟']],
    tableRows: [
      [['Percentage Share (%)', 'النسبة المئوية لفئة'], ['Ratio \\(A:B\\) or fractional split', 'نسبة الأجزاء أو تقسيم الكسور'], ['Yes (totals cancel)', 'نعم (يُختصر الإجمالي)']],
      [['Combined Group Mean', 'المتوسط الحسابي الموزون'], ['Both means + group ratio \\(n_1:n_2\\)', 'المتوسطان مع نسبة الحجمين'], ['Yes (weights scale)', 'نعم (تُختصر الأوزان)']],
      [['Standard Deviation (SD)', 'الانحراف المعياري'], ['All values (or exact deviations)', 'جميع القيم أو الفروق عن الوسط'], ['No (spread matters)', 'لا (يعتمد على تشتت كل قيمة)']],
      [['Exact Count or Profit ($)', 'العدد الفعلي أو الربح'], ['Ratio + at least 1 absolute anchor', 'النسبة مع قيمة فعلية مرجعية واحدة'], ['No (needs scale anchor)', 'لا (يلزم مرجع عددي)']],
    ],
    cardsHeading: 'DS Word & Statistics — Flashcards',
    cards: [
      ['Ratio Sufficiency on % Questions', 'كفاية النسب في أسئلة المئوية', 'Questions asking for percents or fractions do NOT require knowing absolute population size.', 'لا تحتاج أسئلة النسب المئوية والكسور إلى معرفة العدد الكلي للأفراد؛ تكفي النسب البينية فقط.'],
      ['Venn Four-Region Equation', 'معادلة مناطق مخطط فن الأربع', 'Total = Only A + Only B + Both + Neither; fixing any 3 independent equations solves the 4th.', 'المناطق الأربع تكوّن الكل؛ ومعرفة ثلاث قيود مستقلة تكفي لاستخراج أي منطقة مجهولة.'],
      ['Combined Work Additivity', 'جمع معدلات العمل في DS', 'Work rates add (1/t₁ + 1/t₂ = 1/T); knowing only T and t₁ uniquely determines t₂.', 'معدلات الإنجاز تُجمع مقلوبات؛ ومعرفة الزمن الكلي وزمن أحد العاملين تكفي لتحديد زمن الآخر.'],
      ['Outlier Invariance of Median', 'ثبات الوسيط تجاه القيم المتطرفة', 'Raising the largest element or lowering the smallest element never changes a dataset median.', 'رفع القيمة العظمى أو خفض الصغرى لا يغيّر وسيط البيانات المرتبة إطلاقاً.'],
      ['SD Maximum Spread Bound', 'الحد الأقصى للانحراف المعياري', 'SD = 0 iff all values equal the mean; range alone cannot pinpoint SD without distribution shape.', 'ينعدم الانحراف المعياري فقط عند تساوي جميع القيم، ولا يحدد المدى وحده قيمة الانحراف بدقة.'],
      ['Harmonic Average Speed Trap', 'فخ متوسط السرعتين', 'Equal-distance round trip speed 2v₁v₂/(v₁+v₂) depends ONLY on v₁ and v₂, not on distance d.', 'متوسط السرعة لذهاب وإياب متساويي المسافة يعتمد على السرعتين فقط لا على طول المسافة.'],
    ],
    workedExamples: [
      ['Worked Example 3.1 — Pure Ratio Sufficiency in Firm Headcount', 'مثال محلول ٣.١ — كفاية النسبة دون معرفة عدد الموظفين',
        'At Firm K, what percent of all analysts hold CFA credentials?<br>(1) Among analysts without CFA credentials, the ratio of domestic to international analysts is 3:2.<br>(2) The ratio of analysts holding CFA credentials to those without CFA credentials is 1:4.',
        'ما النسبة المئوية للمحللين الحاملين لشهادة CFA في الشركة؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) Among analysts without CFA credentials, the ratio of domestic to international analysts is 3:2.<br>(2) The ratio of analysts holding CFA credentials to those without CFA credentials is 1:4.</div>',
        'Stmt (1) splits only non-CFA analysts internally (insufficient). Stmt (2) fixes the CFA share directly as \\(\\frac{1}{1+4} = 20\\%\\) regardless of headcount! Answer: <strong>Statement (2) ALONE is sufficient</strong>.',
        'العبارة (١) تقسم غير الحاصلين على الشهادة داخلياً فقط، أما العبارة (٢) فتحدد نسبة الحاملين للشهادة بـ \\(1/5 = 20\\%\\) مباشرة؛ إذن <strong>العبارة (٢) وحدها كافية</strong>.'],
      ['Worked Example 3.2 — Two-Way Matrix Missing Cell', 'مثال محلول ٣.٢ — استكمال الخلية المجهولة في جدول ثنائي',
        'Of 200 surveyed buyers, 120 bought Laptop A and 95 bought Tablet B. How many bought NEITHER device?<br>(1) 45 buyers bought BOTH devices.<br>(2) 75 buyers bought Laptop A ONLY.',
        'من بين ٢٠٠ متسوق، اشترى ١٢٠ حاسوباً و٩٥ لوحياً. كم متسوقاً لم يشترِ أياً منهما؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) 45 buyers bought BOTH devices.<br>(2) 75 buyers bought Laptop A ONLY.</div>',
        'From Stmt (1): \\(\\text{Neither} = 200 - (120 + 95 - 45) = 30\\) (sufficient!). From Stmt (2): \\(\\text{Both} = 120 - 75 = 45\\), which again gives \\(\\text{Neither} = 30\\) (sufficient!). Answer: <strong>EACH statement ALONE is sufficient</strong>.',
        'كل من العبارتين تحدد التقاطع بـ ٤٥ متسوقاً ومن ثم تجعل عدد غير المشترين مساوياً ٣٠؛ إذن <strong>كل عبارة وحدها كافية</strong>.'],
      ['Worked Example 3.3 — Combined Mean & Weight Ratio', 'مثال محلول ٣.٣ — المتوسط الموزون والنسبة العددية',
        'Class A averages 74 on a finance exam and Class B averages 86. Is the combined average of Classes A and B greater than 80?<br>(1) Class B has more students than Class A.<br>(2) Combined total students equal 55.',
        'متوسط الشعبة أ هو ٧٤ والشعبة ب هو ٨٦. هل المتوسط الكلي للشعبتين معاً أكبر من ٨٠؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) Class B has more students than Class A.<br>(2) Combined total students equal 55.</div>',
        'Midpoint between 74 and 86 is 80. Combined average exceeds 80 iff \\(n_B \\gt n_A\\). Stmt (1) directly states \\(n_B \\gt n_A\\) (Always Yes!). Stmt (2) permits \\((n_A, n_B) = (30, 25)\\) or \\((25, 30)\\). Answer: <strong>Statement (1) ALONE is sufficient</strong>.',
        'نقطة المنتصف بين ٧٤ و٨٦ هي ٨٠، فيزيد المتوسط الكلي عن ٨٠ إذا وفقط إذا زاد عدد طلاب الشعبة ب عن أ، وهو ما تنص عليه العبارة (١)؛ إذن <strong>العبارة (١) وحدها كافية</strong>.'],
      ['Worked Example 3.4 — Standard Deviation Under Constant Shift', 'مثال محلول ٣.٤ — الانحراف المعياري تحت الإزاحة الثابتة',
        'Set \\(S\\) has 10 numbers with standard deviation \\(\\sigma_S\\), and Set \\(T\\) is formed from \\(S\\) by adding a constant \\(k\\) to every element and appending one extra number \\(m\\). Is \\(\\sigma_T = \\sigma_S\\)?<br>(1) \\(k = 50\\)<br>(2) \\(m\\) equals the mean of Set \\(S\\) plus \\(k\\), and \\(\\sigma_S \\gt 0\\).',
        'تضم المجموعة \\(S\\) عشرة أعداد بانحراف \\(\\sigma_S\\)، وتكوّنت \\(T\\) بإضافة الثابت \\(k\\) لكل عنصر ثم إضافة العنصر \\(m\\). هل \\(\\sigma_T = \\sigma_S\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) k = 50<br>(2) m equals the mean of Set S plus k, and sigma_S &gt; 0.</div>',
        'Adding \\(k\\) preserves variance \\(\\sum (x_i - \\bar{x})^2 / n\\), while adding an element equal to the new mean adds \\(0\\) to the numerator sum of squares yet increases denominator from 10 to 11, strictly <em>shrinking</em> SD whenever \\(\\sigma_S \\gt 0\\)! Thus Stmt (2) forces \\(\\sigma_T \\lt \\sigma_S\\) (Always No!). Answer: <strong>Statement (2) ALONE is sufficient</strong>.',
        'إضافة ثابت تبقي التشتت كما هو، أما إضافة قيمة تساوي المتوسط الجديد مع \\(\\sigma_S \\gt 0\\) فتزيد المقام من ١٠ إلى ١١ مع بقاء البسط ثابتاً مما يقلل الانحراف المعياري دائماً (الإجابة دائماً لا)؛ إذن <strong>العبارة (٢) وحدها كافية</strong>.'],
      ['Worked Example 3.5 — Independent Work Rate Solving', 'مثال محلول ٣.٥ — كفاية البيانات في معدل العمل المشترك',
        'Working alone at constant rates, Machine X takes \\(x\\) hours and Machine Y takes \\(y\\) hours to print 1,000 invoices. How long do X and Y take working together?<br>(1) \\(x + y = 12\\)<br>(2) \\(\\frac{1}{x} + \\frac{1}{y} = \\frac{3}{8}\\)',
        'تنجز الآلة X الطلبية في \\(x\\) ساعة وتنجزها الآلة Y في \\(y\\) ساعة. كم ساعة تستغرقان معاً؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) x + y = 12<br>(2) 1/x + 1/y = 3/8</div>',
        'Combined time is \\(T = \\frac{1}{1/x + 1/y}\\). Stmt (1) permits \\((6, 6) \\implies T=3\\) vs \\((2, 10) \\implies T=5/3\\) (insufficient). Stmt (2) directly provides the combined rate \\(3/8\\), giving \\(T = 8/3\\) hours uniquely! Answer: <strong>Statement (2) ALONE is sufficient</strong>.',
        'الزمن المشترك هو مقلوب مجموع المعدلين \\(1/x + 1/y\\)، وهو معطى مباشرة في العبارة (٢) فيكون الزمن \\(8/3\\) ساعة؛ إذن <strong>العبارة (٢) وحدها كافية</strong>.'],
    ],
    practiceProblems: [
      ['Practice 3.1: What is the median of the 5 numbers \\(\\{8, 12, 19, 25, z\\}\\)?<br>(1) \\(z \\gt 25\\)<br>(2) \\(z = 30\\)', 'تمرين ٣.١: ما وسيط الأعداد الخمسة \\(\\{8, 12, 19, 25, z\\}\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) z &gt; 25<br>(2) z = 30</div>',
        'Under Stmt (1), \\(z \\gt 25\\) places \\(z\\) at rank 5, locking sorted rank 3 uniquely at 19 (sufficient!). Under Stmt (2), \\(z = 30\\) also locks rank 3 at 19 (sufficient!). Answer: <strong>EACH statement ALONE is sufficient</strong>.',
        'كل من العبارتين تضع المتغير \\(z\\) أكبر من ٢٥ فيظل الوسيط في الترتيب الثالث مساوياً ١٩ دائماً؛ إذن <strong>كل عبارة وحدها كافية</strong>.',
        [['Sort the four known numbers: 8, 12, 19, 25.', 'رتّب الأعداد الأربعة المعلومة تصاعدياً.'], ['Find the 3rd value when z > 25.', 'حدّد القيمة الثالثة إذا كان z أكبر من ٢٥.'], ['Check if both statements fix the 3rd rank.', 'تحقق من كفاية كل عبارة على حدة.']]],
      ['Practice 3.2: A car drives from City P to City Q at 50 mph and returns along the same route. What is the average speed for the entire round trip?<br>(1) The return trip speed is 75 mph.<br>(2) The one-way distance is 150 miles.', 'تمرين ٣.٢: سارت سيارة ذهاباً بسرعة ٥٠ ميلاً/ساعة وعادت على الطريق نفسه. ما متوسط السرعة للرحلة كاملة؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) The return trip speed is 75 mph.<br>(2) The one-way distance is 150 miles.</div>',
        'Round-trip harmonic mean is \\(\\frac{2(50)(v_2)}{50 + v_2}\\), independent of distance! Stmt (1) yields \\(\\frac{2(50)(75)}{125} = 60\\) mph uniquely. Stmt (2) gives no return speed. Answer: <strong>Statement (1) ALONE is sufficient</strong>.',
        'السرعة المتوسطة لرحلتي ذهاب وإياب متساويتين تعتمد على السرعتين فقط؛ العبارة (١) تعطي ٦٠ ميلاً/ساعة مباشرة؛ إذن <strong>العبارة (١) وحدها كافية</strong>.',
        [['Write harmonic mean formula 2v₁v₂ / (v₁ + v₂).', 'اكتب قانون المتوسط التوافقي للسرعتين.'], ['Notice distance d cancels out completely.', 'لاحظ اختصار المسافة من البسط والمقام.'], ['Confirm Statement (2) lacks return speed.', 'تأكد أن العبارة الثانية تفتقد سرعة العودة.']]],
      ['Practice 3.3: In a warehouse, 40% of items are insured and 35% are fragile. What percent of items are NEITHER insured nor fragile?<br>(1) 15% of items are both insured and fragile.<br>(2) 25% of items are insured but not fragile.', 'تمرين ٣.٣: في مستودع، ٤٠٪ من الأصناف مؤمَّن و٣٥٪ قابل للكسر. ما نسبة الأصناف غير المؤمنة وغير القابلة للكسر؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) 15% of items are both insured and fragile.<br>(2) 25% of items are insured but not fragile.</div>',
        'Stmt (1) gives Both = 15%, so \\(\\text{Neither} = 100 - (40 + 35 - 15) = 40\\%\\). Stmt (2) gives Only Insured = 25%, implying Both = \\(40 - 25 = 15\\%\\), again giving Neither = 40%. Answer: <strong>EACH statement ALONE is sufficient</strong>.',
        'كل من العبارتين تحدد نسبة التقاطع بـ ١٥٪، فينتج أن نسبة «لا شيء» ٤٠٪؛ إذن <strong>كل عبارة وحدها كافية</strong>.',
        [['Use Total = Insured + Fragile - Both + Neither.', 'طبّق قانون المجموعتين المتداخلتين.'], ['Translate "insured but not fragile" = Only Insured.', 'فسّر «مؤمن وغير قابل للكسر» بـ المؤمن فقط.'], ['Verify both statements recover Both = 15%.', 'تحقق أن العبارتين تعيدان قيمة التقاطع ١٥٪.']]],
      ['Practice 3.4: What is the dollar profit on selling a laptop?<br>(1) The profit margin was 25% of cost.<br>(2) The selling price was \\$1,000.', 'تمرين ٣.٤: ما قيمة الربح بالدولار عند بيع حاسوب محمول؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) The profit margin was 25% of cost.<br>(2) The selling price was $1,000.</div>',
        'Stmt (1) gives only ratio \\(P = 0.25 C\\) (insufficient for dollars). Stmt (2) gives \\(C + P = 1000\\) (insufficient). Together, \\(1.25 C = 1000 \\implies C = 800, P = \\$200\\) uniquely! Answer: <strong>BOTH statements TOGETHER are sufficient</strong>.',
        'النسبة وحدها لا تعطي ربحاً بالدولار، وسعر البيع وحده لا يحدد التكلفة؛ وبجمعهما يكون الربح ٢٠٠ دولار؛ إذن <strong>العبارتان معاً كافيتان</strong>.',
        [['Distinguish % markup over cost from dollar profit.', 'فرّق بين النسبة المئوية للربح ومقداره الفعلي.'], ['Check sufficiency of each statement alone.', 'افحص كل عبارة بمفردها.'], ['Solve 1.25C = 1000 together.', 'حل المعادلة المشتركة لإيجاد الربح.']]],
      ['Practice 3.5: Five numbers have an arithmetic mean of 40. Is the range of the 5 numbers greater than 20?<br>(1) The smallest number is 24.<br>(2) The largest number is 46.', 'تمرين ٣.٥: متوسط خمسة أعداد هو ٤٠. هل مدى هذه الأعداد أكبر من ٢٠؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) The smallest number is 24.<br>(2) The largest number is 46.</div>',
        'Sum = 200. Stmt (1) lets remaining 4 average 44 -> could be \\(\\{24, 44, 44, 44, 44\\}\\) (range 20 -> No) or \\(\\{24, 24, 24, 24, 104\\}\\) (range 80 -> Yes). Stmt (2) gives max 46, and since mean is 40, min \\(\\le 40\\),Wait: could min be \\(\\{16, 46, 46, 46, 46\\}\\) (sum 200, range 30 -> Yes) vs \\(\\{34, 34, 40, 46, 46\\}\\) (sum 200, range 12 -> No). Together: min = 24, max = 46 -> range = \\(46 - 24 = 22 \\gt 20\\) (Always Yes!). Answer: <strong>BOTH statements TOGETHER are sufficient</strong>.',
        'كل عبارة وحدها تتيح مدى أصغر أو أكبر من ٢٠، بينما جمعهما يثبت المدى \\(46 - 24 = 22 \\gt 20\\) دائماً؛ إذن <strong>العبارتان معاً كافيتان</strong>.',
        [['Remember Range = Max - Min.', 'المدى يساوي القيمة العظمى ناقص الصغرى.'], ['Construct valid 5-number sets summing to 200 for (1) and (2) alone.', 'كوّن مجموعتين مجموعهما ٢٠٠ لاختبار كل عبارة وحدها.'], ['Combine Min = 24 and Max = 46.', 'اطرح ٢٤ من ٤٦ عند الدمج.']]],
      ['Practice 3.6: If all entries in Dataset D are increased by 12%, by what factor does the standard deviation of D change?<br>(1) Dataset D originally had mean 50 and standard deviation 8.<br>(2) Dataset D has 15 positive elements.', 'تمرين ٣.٦: إذا زيدت جميع قيم مجموعة البيانات D بنسبة ١٢٪، فبأي عامل يتغير الانحراف المعياري للمجموعة؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) Dataset D originally had mean 50 and standard deviation 8.<br>(2) Dataset D has 15 positive elements.</div>',
        'Wait—notice the stem itself says every entry is multiplied by \\(1.12\\), so SD ALWAYS scales by factor \\(1.12\\) regardless! Since the stem already determines the factor (1.12), BOTH statements are true extra facts: <strong>EACH statement ALONE is sufficient</strong> (actually the stem alone already settles the factor \\(1.12\\), just like scaling rule \\(\\sigma_{cX} = |c|\\sigma_X\\)).',
        'الزيادة النسبية بمقدار ١٢٪ تعني ضرب جميع القيم في ١٫١٢، مما يضرب الانحراف المعياري دائماً في العامل نفسه ١٫١٢ من معطى السؤال نفسه؛ إذن <strong>كل عبارة وحدها كافية</strong>.',
        [['Recall scaling property SD(kX) = |k|·SD(X).', 'تذكر خاصية الضرب في ثابت للانحراف المعياري.'], ['Check whether factor 1.12 depends on mean or sample size.', 'تحقق مما إذا كان عامل التغير يعتمد على الوسط أو حجم العينة.'], ['Recognize when the stem already determines the ratio.', 'انتبه عندما يحدد رأس السؤال العامل مباشرة.']]],
    ],
    seeAlso: [
      { label: 'Table Analysis — Sortable Analytics', chapterId: 'gmatdi-table-analysis', trackId: 'gmatdi' },
      { label: 'Counting, Probability & Stats (QR)', chapterId: 'gmat-counting-probability-stats', trackId: 'gmat' },
    ],
  },
];

GMATDI_CHAPTERS.push(
  {
    id: 'gmatdi-table-analysis',
    num: '4',
    titleEn: 'Table Analysis — Sortable Multi-Column Tables, Weighted Averages & Conditionals',
    titleAr: 'تحليل الجداول — الجداول القابلة للفرز والمتوسطات الموزونة والشروط المركبة',
    railEn: '4. Table Analysis',
    railAr: '٤. تحليل الجداول',
    category: 'Data Insights · Table Analysis',
    weight: '~14% of DI · Calc Allowed',
    topics: ['Dynamic Column Sorting', 'Median vs Mean Traps', 'Weighted Share vs Unweighted', 'Conditional Row Filtering'],
    domains: ['Table Analysis'],
    texts: [
      b(
        '<p><strong>How Table Analysis (TA) Works on GMAT™ Focus:</strong> Table Analysis presents a spreadsheet-like table (typically 8–15 rows and 4–6 columns) with a clickable <strong>Sort By</strong> dropdown, paired with three dichotomous statements (<em>Yes/No</em>, <em>True/False</em>, or <em>Supported/Not Supported</em>). Because all three statements must be right for credit, treat each statement as an independent verification gate rather than rushing through a composite hunch.</p>',
        '<p><strong>آلية عمل تحليل الجداول (TA) في GMAT™ Focus:</strong> يعرض السؤال جدول بيانات يشبه الجداول الإلكترونية (من ٨ إلى ١٥ صفاً و٤ إلى ٦ أعمدة) مزوداً بقائمة <strong>فرز حسب العمود</strong>، ويطلب التحقق من ثلاث عبارات مستقلة (<em>نعم/لا</em> أو <em>صحيح/غير صحيح</em>). ونظراً لاشتراط صحة العبارات الثلاث معاً لنيل الدرجة، تعامل مع كل عبارة كاختبار مستقل دون تسرع.</p>'
      ),
      b(
        '<p><strong>Sorting for Medians, Ranks &amp; Extremes in Two Seconds:</strong> Sorting the target column puts the minimum at row 1, maximum at row \\(N\\), and median directly at rank \\(\\frac{N+1}{2}\\) (or midpoint of \\(\\frac{N}{2}\\) and \\(\\frac{N}{2}+1\\) for even \\(N\\)) without touching the calculator. When a statement tests a <em>conditional subset</em> (e.g., "Among firms with Revenue \\(\\ge \\$50\\text{M}\\), the median margin exceeds 12%"), sort first by the filter column (Revenue) to isolate qualifying rows, or mentally mark qualifying rows after sorting by Margin.</p>',
        '<p><strong>استخدام الفرز لاستخراج الوسيط والترتيب فوراً:</strong> عند فرز العمود المطلوب تظهر القيمة الصغرى في الصف الأول والعظمى في الأخير والوسيط مباشرة في المنتصف دون استخدام الآلة الحاسبة. وإذا قُيدت العبارة بمجموعة فرعية مشروطة، افرز أولاً حسب عمود الشرط أو حدّد الصفوف المطابقة بعد الفرز حسب المقياس المستهدف.</p>'
      ),
      b(
        '<p><strong>Unweighted Row Average vs. True Weighted Ratio Trap:</strong> The single deadliest Table Analysis distractor replaces a ratio-of-totals with a simple unweighted column mean. If Region A achieved 20% defect rate on 100 units and Region B achieved 10% defect rate on 900 units, the true enterprise defect rate is \\(\\frac{20 + 90}{1000} = 11\\%\\)—NOT the unweighted mean \\(15\\%\\)! Whenever a column contains percentages, rates, or averages, check row weights (volume, revenue, headcount) before computing any aggregate.</p>',
        '<p><strong>فخ المتوسط البسيط مقابل المتوسط الموزون:</strong> أخطر فخ في تحليل الجداول هو جمع نسب مئوية أو معدلات عبر الصفوف ثم قسمتها على عدد الصفوف بدلاً من وزن كل صف بحجمه أو إيراده الفعلي. فإذا كانت نسبة العيوب ٢٠٪ في ١٠٠ وحدة و١٠٪ في ٩٠٠ وحدة، فالنسبة الكلية هي ١١٪ وليست ١٥٪.</p>'
      ),
    ],
    callouts: {
      def: [
        '● Median Rank & Conditional Subset Protocol',
        '● قاعدة رتبة الوسيط وبروتوكول تصفية المجموعات الفرعية',
        '<p>For \\(N\\) sorted rows, the median sits at position \\(\\frac{N + 1}{2}\\) if \\(N\\) is odd, and equals the average of positions \\(\\frac{N}{2}\\) and \\(\\frac{N}{2} + 1\\) if \\(N\\) is even. On conditional subset prompts, count qualifying rows \\(k\\) carefully before locating rank \\(\\frac{k+1}{2}\\).</p>',
        '<p>لجدول من \\(N\\) صفاً مرتباً، يقع الوسيط في الرتبة \\(\\frac{N+1}{2}\\) إذا كان العدد فردياً، أو متوسط الرتبتين الوسطيين إذا كان زوجياً. وعند وجود شرط تصفية احصِر عدد الصفوف المطابقة \\(k\\) أولاً قبل تحديد موقع الوسيط.</p>',
      ],
      thm: [
        '📐 Simpson & Weighted-Aggregate Bounds Theorem',
        '📐 نظرية حدود المتوسط الموزون وتأثير الأوزان',
        '<p>The true aggregate rate \\(\\frac{\\sum w_i r_i}{\\sum w_i}\\) always lies strictly between \\(\\min(r_i)\\) and \\(\\max(r_i)\\), pulled closer to the rate carrying the largest weight \\(w_i\\). Use this bound to settle "Does the overall average exceed 18%?" visually when large-volume rows all sit on one side of 18%.</p>',
        '<p>يقع المعدل الكلي الموزون دائماً بين أصغر وأكبر نسبة فردية منجذباً نحو الصفوف ذات الحجم الأكبر؛ ويكفي هذا التقدير لحسم عبارات المقارنة مثل «هل يتجاوز الإجمالي ١٨٪؟» دون حساب تفصيلي عندما تتجمع الأحجام الكبيرة في جهة واحدة.</p>',
      ],
      tip: [
        '💡 Reverse-Order Statement Triage',
        '💡 ترتيب التحقق الذكي من العبارات الثلاث',
        '<p>Scan the 3 Yes/No statements before sorting: tackle quick threshold/median/max statements first (1 sort + visual scan = 20 s), and save heavy weighted-mean or multi-condition statements for last—using estimation before opening the calculator.</p>',
        '<p>اقرأ العبارات الثلاث قبل الفرز: ابدأ بالعبارات السريعة التي تقيس الوسيط أو القيمة القصوى بفرز واحد خلال ٢٠ ثانية، وأخّر حسابات المتوسط الموزون المعقدة مستعيناً بالتقدير قبل الحاسبة.</p>',
      ],
      warn: [
        '⚠️ Units, Percent-Sign & "Per-1,000" Column Scale Traps',
        '⚠️ فخ اختلاف الوحدات ومقاييس الأعمدة داخل الجدول',
        '<p>GMAT tables routinely label one column <em>Revenue ($M)</em>, the next <em>Headcount (000s)</em>, and another <em>Margin (%)</em>. Computing Revenue per Employee without scaling \\(10^6 / 10^3\\) produces a 1,000× error; always read column headers in full before dividing.</p>',
        '<p>كثيراً ما تجمع الجداول أعمدة بمقاييس مختلفة كالإيرادات بالملايين وعدد الموظفين بالآلاف والهامش بالنسبة المئوية؛ اقرأ رؤوس الأعمدة والوحدات بدقة قبل أي عملية قسمة لتفادي أخطاء المعاملات العشرية.</p>',
      ],
      pf: [
        '◆ Proof: Why Unweighted Percentage Averages Fail',
        '◆ برهان خطأ أخذ المتوسط البسيط للنسب المئوية',
        '<p>Let Group 1 have rate \\(r_1 = a_1/b_1\\) and Group 2 have rate \\(r_2 = a_2/b_2\\). The combined rate is \\(\\frac{a_1 + a_2}{b_1 + b_2} = \\frac{b_1}{b_1+b_2}r_1 + \\frac{b_2}{b_1+b_2}r_2\\), which equals \\(\\frac{r_1 + r_2}{2}\\) iff \\(b_1 = b_2\\) (identical denominators).</p>',
        '<p>المعدل المجمّع لنسبتين يساوي متوسطهما البسيط فقط عند تساوي المقامين \\(b_1 = b_2\\)، وفيما عدا ذلك يميل المعدل الكلي نحو المجموعة صاحبة المقام الأكبر وفق نسبة الأوزان.</p>',
      ],
    },
    fig1: {
      type: 'grouped_bar',
      title: 'Regional Share vs. Unweighted vs. Weighted Margin (%)',
      categories: ['Region North', 'Region South', 'Unweighted Mean', 'Weighted True'],
      series: [
        { name: 'Margin (%)', values: [24, 12, 18, 14] },
        { name: 'Volume Share (%)', values: [17, 83, 50, 100] },
      ],
    },
    fig1CapEn: 'Because Region South carries 83% of total volume at 12% margin, the true weighted margin (14%) sits far below the unweighted midpoint (18%).',
    fig1CapAr: 'بما أن المنطقة الجنوبية تمثل ٨٣٪ من الحجم بهامش ١٢٪، فإن الهامش الموزون الحقيقي (١٤٪) ينخفض كثيراً عن المتوسط الحسابي البسيط (١٨٪).',
    fig2: {
      type: 'bars',
      title: 'Sorted Median Locator Across 7 Plant Defect Rates (%)',
      xlabel: 'Sorted Rank (Lowest -> Highest)',
      ylabel: 'Defect Rate (%)',
      bars: [
        { label: 'R1 (1.2%)', value: 1.2 },
        { label: 'R2 (1.8%)', value: 1.8 },
        { label: 'R3 (2.1%)', value: 2.1 },
        { label: 'R4 Med (2.6%)', value: 2.6, highlight: true },
        { label: 'R5 (3.4%)', value: 3.4 },
        { label: 'R6 (4.0%)', value: 4.0 },
        { label: 'R7 (5.8%)', value: 5.8 },
      ],
    },
    fig2CapEn: 'Sorting isolates rank 4 of 7 (2.6%) immediately; note how the R7 outlier (5.8%) raises the mean to 2.99% above the median.',
    fig2CapAr: 'الفرز يكشف الوسيط في الترتيب الرابع من سبعة (٢٫٦٪) مباشرة، بينما ترفع القيمة المتطرفة الأخيرة المتوسط فوق الوسيط.',
    explorer: makeExp(
      'gmatdiTableCanvas',
      '⊙ Explorer · Table Weighted Aggregate & Median Drift Simulator',
      '⊙ مستكشف · مقارنة المتوسط الموزون والوسيط في تحليل الجداول',
      'Interactive Table Analysis weighted average and outlier median simulator',
      'مستكشف تفاعلي لأثر الأوزان والقيم الشاذة في الجداول',
      'Group volume weights, unweighted average, weighted true rate, and median gap',
      'بيانات الأوزان ومقارنة المتوسط البسيط والموزون والوسيط',
      'Table Metric', 'مقياس الجدول', 'Computed Result', 'النتيجة المحسوبة',
      [
        ctrlSlider('gmatdiTblWeight', 'High-Margin Unit Share <b>\\(w_1 =\\)</b>', 'وزن الفئة الأعلى هامشاً <b>\\(w_1 =\\)</b>', 10, 90, 20, 10, 'gmatdiTblWeightV', '20%', 'Weight share of the 25% margin group', 'نسبة حجم المجموعة الأولى'),
        ctrlSlider('gmatdiTblOut', 'Outlier Row Value <b>\\(x_{\\max} =\\)</b>', 'القيمة الطرفية العليا <b>\\(x_{\\max} =\\)</b>', 25, 75, 45, 5, 'gmatdiTblOutV', '45%', 'Maximum row percentage in table', 'أعلى قيمة في الجدول'),
      ],
      [
        { id: 'gmatdiTblTrue', label: b('Weighted Aggregate', 'المتوسط الموزون الحقيقي'), colorClass: 'indigo', value: '13.0%' },
        { id: 'gmatdiTblNaive', label: b('Unweighted Mean (Trap)', 'المتوسط البسيط (فخ)'), colorClass: 'amber', value: '17.5%' },
        { id: 'gmatdiTblMed', label: b('Sorted Row Median', 'وسيط الصفوف المرتبة'), value: '16.0%' },
      ],
      'Contrast the Weighted Aggregate against the naive Unweighted Mean: as w₁ diverges from 50%, unweighted averaging systematically misstates overall table performance.',
      'قارن المتوسط الموزون بالمتوسط البسيط المضلّل؛ كلما ابتعدت نسبة الوزن عن ٥٠٪ ازداد خطأ المتوسط غير الموزون.'
    ),
    tableCapEn: 'Sample Multi-Column Table Analysis Reference Dataset (7 Fulfillment Hubs)',
    tableCapAr: 'نموذج جدول بيانات متعدد الأعمدة (٧ مراكز توزيع) للتدريب على الفرز والتصفية',
    tableHeaders: [['Hub', 'المركز'], ['Orders (000s)', 'الطلبات (بالألف)'], ['On-Time (%)', 'التسليم بالموعد (%)'], ['Unit Cost ($)', 'تكلفة الوحدة ($)']],
    tableRows: [
      [['North', 'الشمال'], ['40', '٤٠'], ['92%', '٩٢٪'], ['14.00', '١٤٫٠٠']],
      [['West', 'الغرب'], ['25', '٢٥'], ['88%', '٨٨٪'], ['16.50', '١٦٫٥٠']],
      [['Central', 'الوسط'], ['50', '٥٠'], ['95%', '٩٥٪'], ['12.20', '١٢٫٢٠']],
      [['South', 'الجنوب'], ['15', '١٥'], ['80%', '٨٠٪'], ['18.00', '١٨٫٠٠']],
      [['East', 'الشرق'], ['30', '٣٠'], ['90%', '٩٠٪'], ['15.00', '١٥٫٠٠']],
    ],
    cardsHeading: 'Table Analysis — Flashcards',
    cards: [
      ['Sort-First Median Extraction', 'استخراج الوسيط بالفرز الفوري', 'Sort the target column ascending; median sits at row (N + 1)/2 for odd N or mean of middle two.', 'افرز العمود المستهدف تصاعدياً ليظهر الوسيط مباشرة في الصف الأوسط دون حساب يدوي.'],
      ['Weighted vs Unweighted Trap', 'فخ المتوسط الموزون مقابل البسيط', 'Never average a percentage column directly unless every row shares the exact same denominator.', 'لا تجمع أعمدة النسب المئوية وتقسم على عدد الصفوف إلا إذا تساوت أحجام المقامات في جميع الصفوف.'],
      ['Three-Gate All-or-Nothing Rule', 'قاعدة صحة العبارات الثلاث معاً', 'TA awards zero credit for 2 of 3 correct; verify every Yes/No prompt independently.', 'يتطلب سؤال تحليل الجدول صحة العبارات الثلاث جميعها؛ فلا تتهاون في أي عبارة منفردة.'],
      ['Conditional Row Filtering', 'تصفية الصفوف المشروطة', 'Filter qualifying rows by the stem condition BEFORE counting ranks for median or range.', 'استبعد الصفوف غير المطابقة للشرط المذكور قبل حساب الوسيط أو المدى أو المجموع الفرعي.'],
      ['Unit Scale Verification', 'مراجعة وحدات الأعمدة', 'Check whether column values are reported in thousands (000s), millions ($M), or percentages.', 'تأكد من قراءة رأس العمود (بالألف أو بالمليون أو نسبة مئوية) قبل إجراء أي قسمة أو مقارنة.'],
      ['Correlation Direction via Sort', 'كشف الارتباط الطردي والعكسي بالفرز', 'Sort by Column X ascending and scan Column Y visually to spot monotonic alignment or exceptions.', 'افرز حسب العمود الأول وراقب تزايد أو تناقص العمود الثاني لاكتشاف الارتباط أو الاستثناءات فوراً.'],
    ],
    workedExamples: [
      ['Worked Example 4.1 — Conditional Median Inside Sorted Subset', 'مثال محلول ٤.١ — الوسيط لمجموعة فرعية مشروطة',
        'Using the 5-hub reference table above (Orders: 40, 25, 50, 15, 30; On-Time: 92%, 88%, 95%, 80%, 90%), find the median On-Time % among hubs handling <strong>at least 30,000 orders</strong>.',
        'من جدول مراكز التوزيع (الطلبات بالألف: ٤٠، ٢٥، ٥٠، ١٥، ٣٠؛ والالتزام بالمواعيد: ٩٢٪، ٨٨٪، ٩٥٪، ٨٠٪، ٩٠٪)، أوجد وسيط نسبة الالتزام للمراكز التي تعالج <strong>٣٠ ألف طلب فأكثر</strong>.',
        'Qualifying hubs (\\(\\ge 30\\)): East (30k, 90%), North (40k, 92%), Central (50k, 95%). Three values sorted: \\(90\\%, \\mathbf{92\\%}, 95\\%\\). Median = <strong>92%</strong>.',
        'المراكز المطابقة للشرط (٣٠ فأكثر) هي الشرق (٩٠٪) والشمال (٩٢٪) والوسط (٩٥٪)؛ فالوسيط بين الثلاثة هو <strong>٩٢٪</strong>.'],
      ['Worked Example 4.2 — Weighted vs. Unweighted Unit Cost', 'مثال محلول ٤.٢ — مقارنة التكلفة الموزونة بالمتوسط البسيط',
        'A shipping log records Hub A (100 crates at \\$12/crate) and Hub B (300 crates at \\$20/crate). Determine whether the true mean cost per crate exceeds the unweighted hub average (\\$16).',
        'شحن المركز أ ١٠٠ صندوق بتكلفة ١٢ دولاراً للصندوق، والمركز ب ٣٠٠ صندوق بتكلفة ٢٠ دولاراً للصندوق. هل يتجاوز المتوسط الموزون الفعلي للتكلفة المتوسط البسيط (١٦ دولاراً)؟',
        'Total cost \\(= 100(12) + 300(20) = 1200 + 6000 = \\$7,200\\) across 400 crates, giving <strong>\\$18.00/crate</strong> (Yes, exceeds \\$16 because Hub B carries 75% of total volume).',
        'إجمالي التكلفة ٧٢٠٠ دولار على ٤٠٠ صندوق، أي <strong>١٨ دولاراً للصندوق</strong> وهو أعلى من المتوسط البسيط (١٦ دولاراً) لثقل وزن المركز ب.'],
      ['Worked Example 4.3 — Multi-Column Threshold Filtering', 'مثال محلول ٤.٣ — التصفية بشرطين متزامنين',
        'In a vendor table of 6 suppliers, only those with Lead Time \\(\\le 5\\) days AND Defect Rate \\(\\lt 2.0\\%\\) earn Tier-1 status. Supplier data (Lead, Defect, Spend): S1 (4d, 1.5%, \\$40K), S2 (6d, 1.1%, \\$90K), S3 (3d, 2.4%, \\$50K), S4 (5d, 1.8%, \\$70K), S5 (2d, 0.9%, \\$30K), S6 (5d, 2.0%, \\$60K). Find total Tier-1 spend.',
        'يُمنح المورد تصنيف الفئة الأولى إذا كان زمن التوريد \\(\\le 5\\) أيام ونسبة العيوب أقل تماماً من \\(2.0\\%\\). القيم (الأيام، العيوب، الإنفاق بالألف): (٤، ١٫٥٪، ٤٠)، (٦، ١٫١٪، ٩٠)، (٣، ٢٫٤٪، ٥٠)، (٥، ١٫٨٪، ٧٠)، (٢، ٠٫٩٪، ٣٠)، (٥، ٢٫٠٪، ٦٠). احسب إجمالي الإنفاق للفئة الأولى.',
        'Check strict inequality \\(\\lt 2.0\\%\\): S6 fails at exact 2.0%; S2 fails Lead Time (6 > 5); S3 fails Defect (2.4%). Qualifying Tier-1 suppliers: S1 (\\$40K), S4 (\\$70K), S5 (\\$30K) -> sum = <strong>\\$140K</strong>.',
        'بتطبيق الشرطين بدقة (أقل تماماً من ٢٫٠٪) يُستبعد S6 لتساويه، وتنطبق الشروط على S1 و S4 و S5 بمجموع <strong>١٤٠ ألف دولار</strong>.'],
      ['Worked Example 4.4 — Percent Contribution Ratio from Raw Table', 'مثال محلول ٤.٤ — نسبة المساهمة من إجمالي العمود',
        'Four departments report Q4 Revenue (\\$M): Cloud = 48, Advisory = 22, Hardware = 30, Licensing = 20. True or False: Cloud alone accounts for exactly 40% of total Q4 revenue.',
        'إيرادات أربعة أقسام بالمليون دولار: السحابة ٤٨، الاستشارات ٢٢، الأجهزة ٣٠، التراخيص ٢٠. صحيح أم خطأ: يمثل قسم السحابة وحده ٤٠٪ بالضبط من إجمالي الإيرادات؟',
        'Total revenue \\(= 48 + 22 + 30 + 20 = 120\\text{M}\\). Cloud share \\(= \\frac{48}{120} = \\frac{2}{5} = \\mathbf{40\\%}\\). Verdict: <strong>True (Yes)</strong>.',
        'الإجمالي \\(48 + 22 + 30 + 20 = 120\\) مليوناً، وحصة السحابة \\(48/120 = 40\\%\\) تماماً؛ إذن العبارة <strong>صحيحة (نعم)</strong>.'],
      ['Worked Example 4.5 — Monotonic Rank Correlation Audit', 'مثال محلول ٤.٥ — فحص الارتباط الترتيبي عبر الجدول',
        'Sorted ascending by Ad Spend (\\$K): Campaign A (10, ROI 18%), B (20, ROI 22%), C (30, ROI 19%), D (40, ROI 27%). Is it true that every increase in Ad Spend corresponds to a strictly higher ROI?',
        'بعد الترتيب تصاعدياً حسب الإنفاق الإعلاني: الحملة أ (١٠، عائد ١٨٪)، ب (٢٠، عائد ٢٢٪)، ج (٣٠، عائد ١٩٪)، د (٤٠، عائد ٢٧٪). هل يرتفع العائد باستمرار مع كل زيادة في الإنفاق؟',
        'No! Moving from B (\\$20K, 22%) to C (\\$30K, 19%) increases Ad Spend yet <em>lowers</em> ROI by 3 percentage points. One counterexample immediately refutes a universal "every" claim: <strong>False (No)</strong>.',
        'لا؛ بالانتقال من ب إلى ج ارتفع الإنفاق بينما انخفض العائد من ٢٢٪ إلى ١٩٪، ومثال مضاد واحد يكفي لدحض التعميم؛ إذن <strong>خطأ (لا)</strong>.'],
    ],
    practiceProblems: [
      ['Practice 4.1: Six branch stores record monthly profits (\\$K) of 18, 24, 31, 29, 45, and 27. Find the median monthly profit after sorting.', 'تمرين ٤.١: حققت ٦ فروع أرباحاً شهرية بآلاف الدولارات قدرها ١٨، ٢٤، ٣١، ٢٩، ٤٥، ٢٧. ما قيمة الربح الوسيط بعد الفرز؟',
        'Sorted ascending: \\(18, 24, 27, 29, 31, 45\\). The average of the 3rd and 4th ranks is \\(\\frac{27 + 29}{2} = \\mathbf{\\$28\\text{K}}\\).',
        'بعد الترتيب: ١٨، ٢٤، ٢٧، ٢٩، ٣١، ٤٥؛ متوسط الرتبتين الوسطيين \\((27+29)/2 = \\mathbf{28}\\) ألف دولار.',
        [['Sort all 6 numbers from lowest to highest.', 'رتب الأرباح الستة تصاعدياً.'], ['Locate positions 3 and 4.', 'حدّد القيمتين الثالثة والرابعة.'], ['Average 27 and 29.', 'احسب متوسط ٢٧ و٢٩.']]],
      ['Practice 4.2: In a table, Product X sold 200 units at 30% gross margin and Product Y sold 800 units at 15% gross margin (equal unit prices). Compute overall gross margin.', 'تمرين ٤.٢: باع المنتج X ٢٠٠ وحدة بهامش ٣٠٪ وباع المنتج Y ٨٠٠ وحدة بهامش ١٥٪ (بنفس سعر الوحدة). احسب هامش الربح الإجمالي الموزون.',
        'Weighted margin \\(= \\frac{200(30\\%) + 800(15\\%)}{1000} = \\frac{60 + 120}{1000} = \\mathbf{18\\%}\\) (note unweighted average 22.5% would be wrong).',
        'الهامش الموزون \\(\\frac{200(30\\%)+800(15\\%)}{1000} = \\mathbf{18\\%}\\) وليس ٢٢٫٥٪.',
        [['Compute weight shares: 20% for X and 80% for Y.', 'احسب الأوزان: ٢٠٪ للمنتج الأول و٨٠٪ للثاني.'], ['Weight 30% by 0.2 and 15% by 0.8.', 'اضرب كل هامش في وزنه النسبي.'], ['Sum 6% + 12%.', 'اجمع ٦٪ + ١٢٪.']]],
      ['Practice 4.3: A regional table lists Population (000s) = 250 and Parks = 15 for District M. Express parks per 100,000 residents.', 'تمرين ٤.٣: يسجل جدول إقليمي للمنطقة M عدد السكان (بالألف) = ٢٥٠ وعدد الحدائق = ١٥. احسب عدد الحدائق لكل ١٠٠ ألف نسمة.',
        'Population = 250,000 = \\(2.5 \\times 100{,}000\\). Dividing \\(15 / 2.5 = \\mathbf{6\\text{ parks per 100,000 residents}}\\).',
        'عدد السكان ٢٥٠ ألفاً أي ٢٫٥ ضعف المائة ألف، وبقسمة ١٥ على ٢٫٥ ينتج <strong>٦ حدائق لكل ١٠٠ ألف نسمة</strong>.',
        [['Convert 250 (000s) to actual residents: 250,000.', 'حوّل ٢٥٠ ألفاً إلى مقياس ١٠٠ ألف (٢٫٥).'], ['Divide 15 parks by 2.5.', 'اقسم ١٥ حديقة على ٢٫٥.'], ['Verify 6 × 2.5 = 15.', 'تحقق بضرب ٦ × ٢٫٥.']]],
      ['Practice 4.4: Four quarterly divisions posted Revenue (\\$M) and Profit (\\$M): D1 (80, 12), D2 (50, 10), D3 (120, 18), D4 (40, 8). Which division has the highest profit margin (Profit / Revenue)?', 'تمرين ٤.٤: سجلت أربعة أقسام الإيرادات والربح (بالمليون): D1 (٨٠، ١٢)، D2 (٥٠، ١٠)، D3 (١٢٠، ١٨)، D4 (٤٠، ٨). أي قسمين يتساويان بأعلى هامش ربح؟',
        'Margins: D1 = \\(12/80 = 15\\%\\), D2 = \\(10/50 = \\mathbf{20\\%}\\), D3 = \\(18/120 = 15\\%\\), D4 = \\(8/40 = \\mathbf{20\\%}\\). Divisions <strong>D2 and D4 tie at 20%</strong> (do not confuse highest dollar profit D3 with highest margin!).',
        'الهوامش: D1 = ١٥٪، D2 = ٢٠٪، D3 = ١٥٪، D4 = ٢٠٪؛ إذن يتساوى <strong>القسمان D2 و D4 بأعلى هامش ربح (٢٠٪)</strong>.',
        [['Compute Profit / Revenue for each division.', 'اقسم الربح على الإيرادات لكل قسم.'], ['Do not pick D3 just for highest dollar profit ($18M).', 'لا تنخدع بأعلى ربح نقدي مطلق.'], ['Compare 15% vs 20%.', 'قارن ١٥٪ مقابل ٢٠٪.']]],
      ['Practice 4.5: A table shows 8 universities with acceptance rates 12%, 18%, 22%, 25%, 31%, 38%, 44%, 52%. True or False: Strictly more than half have acceptance rates under 28%.', 'تمرين ٤.٥: يعرض جدول معدلات القبول لثماني جامعات: ١٢٪، ١٨٪، ٢٢٪، ٢٥٪، ٣١٪، ٣٨٪، ٤٤٪، ٥٢٪. صحيح أم خطأ: أكثر من نصف الجامعات معدل قبولها أقل من ٢٨٪؟',
        'Count values strictly under 28%: 12%, 18%, 22%, 25% -> 4 of 8 universities = exactly 50%, NOT strictly more than half! Verdict: <strong>False (No)</strong>.',
        'الجامعات الأقل من ٢٨٪ هي ٤ من أصل ٨ أي ٥٠٪ بالضبط، وليس أكثر من النصف تماماً؛ إذن العبارة <strong>خطأ (لا)</strong>.',
        [['Count entries < 28% (4 items).', 'عدّ القيم الأصغر من ٢٨٪.'], ['Compare 4/8 = 50% against "strictly more than half".', 'قارن النسبة ٥٠٪ بشرط «أكثر من النصف».'], ['Avoid rounding 50% up to "more than half".', 'احذر المساواة الحدية في صياغة «أكثر من».']]],
      ['Practice 4.6: Across 5 product lines, total sales equal \\$500K. If Lines 1–4 generate \\$95K, \\$115K, \\$80K, and \\$135K, what percent share belongs to Line 5?', 'تمرين ٤.٦: بلغت مبيعات ٥ خطوط إنتاج ٥٠٠ ألف دولار؛ وحققت الخطوط الأربعة الأولى ٩٥، ١١٥، ٨٠، ١٣٥ ألف دولار. ما النسبة المئوية لحصة الخط الخامس؟',
        'Lines 1–4 sum to \\(95 + 115 + 80 + 135 = 425\\text{K}\\). Line 5 equals \\(500 - 425 = 75\\text{K}\\), giving share \\(\\frac{75}{500} = \\mathbf{15\\%}\\).',
        'مجموع الخطوط الأربعة ٤٢٥ ألفاً، فتكون حصة الخامس ٧٥ ألفاً من أصل ٥٠٠ أي <strong>١٥٪</strong>.',
        [['Sum the first four revenues.', 'اجمع مبيعات الخطوط الأربعة الأولى.'], ['Subtract from 500K to isolate Line 5.', 'اطرح المجموع من ٥٠٠ ألف.'], ['Divide by 500K for percentage.', 'اقسم الباقي على ٥٠٠ ألف.']]],
    ],
    seeAlso: [
      { label: 'Graphics Interpretation — Charts, Scatter & Boxplots', chapterId: 'gmatdi-graphics-interp', trackId: 'gmatdi' },
      { label: 'Multi-Source Reasoning', chapterId: 'gmatdi-multi-source', trackId: 'gmatdi' },
    ],
  },

  {
    id: 'gmatdi-graphics-interp',
    num: '5',
    titleEn: 'Graphics Interpretation — Bar Charts, Scatterplots, Trend Lines, Boxplots & Histograms',
    titleAr: 'تفسير الرسوم البيانية — الأعمدة والانتشار وخطوط الاتجاه والمخططات الصندوقية والمدرجات التكرارية',
    railEn: '5. Graphics Interpretation',
    railAr: '٥. تفسير الرسوم البيانية',
    category: 'Data Insights · Graphics Interpretation',
    weight: '~14% of DI · Calc Allowed',
    topics: ['Dual-Axis & Scale Traps', 'Scatterplot Residuals & Slopes', 'Box Plot 5-Number Summaries', 'Histogram Median Binning'],
    domains: ['Graphics Interpretation'],
    texts: [
      b(
        '<p><strong>Reading Graphics Interpretation (GI) Charts with Precision:</strong> Graphics Interpretation pairs a chart—bar chart, grouped/stacked bar, scatterplot with trend line, box-and-whisker plot, histogram, bubble chart, or organizational flowchart—with a sentence containing two embedded dropdown menus. Because both dropdowns must be correct for credit, inspect axes, legends, non-zero baselines, and unit multipliers (e.g., <em>in $000s</em> or <em>logarithmic ticks</em>) before interpreting slopes or bar heights.</p>',
        '<p><strong>قراءة الرسوم البيانية في GMAT Focus بدقة:</strong> يربط سؤال تفسير الرسوم مخططاً بيانياً (أعمدة، انتشار مع خط اتجاه، مخطط صندوقي، مدرج تكراري، أو مخطط تدفق) بجملة تحتوي على قائمتين منسدلتين يجب صحة كلتيهما معاً. افحص أولاً عناوين المحاور والوحدات ونقاط البداية غير الصفرية قبل قياس الأطوال أو حساب الميول.</p>'
      ),
      b(
        '<p><strong>Scatterplot Trend Lines, Residuals &amp; Correlation:</strong> On scatterplots featuring a regression line \\(\\hat{y} = mx + b\\), the vertical <strong>residual</strong> at point \\((x_i, y_i)\\) is always \\(y_i - \\hat{y}(x_i)\\) (observed minus predicted: positive when the dot sits <em>above</em> the line, negative when <em>below</em>). Remember that trend lines measure linear association \\(r\\), never causation, and slope \\(m\\) expresses the predicted change in \\(y\\) per 1-unit increase in \\(x\\) (mind the x-axis scale!).</p>',
        '<p><strong>مخططات الانتشار وخط الاتجاه والبواقي:</strong> في مخططات الانتشار المزودة بخط انحدار \\(\\hat{y}=mx+b\\)، يُحسب الباقي العمودي عند نقطة بـ (القيمة الفعلية ناقص المتوقعة) \\(y_i - \\hat{y}_i\\)؛ فيكون موجباً فوق الخط وسالباً تحته. ولا يعني الارتباط القوي وجود علاقة سببية، كما يجب الانتباه لوحدة المحور الأفقي عند قراءة الميل.</p>'
      ),
      b(
        '<p><strong>Boxplots, Histograms &amp; Cumulative Medians:</strong> A box plot exposes the five-number summary (\\(\\min, Q_1, \\text{median}, Q_3, \\max\\)) and interquartile range \\(\\text{IQR} = Q_3 - Q_1\\) (middle 50% of observations), yet tells nothing about sample count \\(N\\) or mean! Conversely, a histogram displays bin counts \\(f_k\\); finding the median bin requires summing total observations \\(N = \\sum f_k\\) and tracking cumulative frequencies until passing rank \\(N/2\\).</p>',
        '<p><strong>المخططات الصندوقية والمدرجات التكرارية:</strong> يعرض المخطط الصندوقي ملخص الأرقام الخمسة والمدى الربيعي \\(\\text{IQR}=Q_3-Q_1\\) الذي يضم ٥٠٪ من البيانات الوسطى دون كشف عدد العينة أو الوسط الحسابي. أما المدرج التكراري فيعرض التكرارات داخل الفئات؛ ولإيجاد فئة الوسيط اجمع التكرارات تراكمياً حتى تبلغ الرتبة الوسطى \\(N/2\\).</p>'
      ),
    ],
    callouts: {
      def: [
        '● Scatterplot Residual & Trend Slope Definitions',
        '● تعريف الباقي العمودي وميل خط الاتجاه',
        '<p>Given observed datum \\((x, y)\\) and trend prediction \\(\\hat{y} = mx + b\\), residual \\(e = y - \\hat{y}\\). Percent prediction error equals \\(\\frac{y - \\hat{y}}{\\hat{y}} \\times 100\\%\\).</p>',
        '<p>لأي نقطة مرصودة \\((x, y)\\) وقيمة متوقعة على خط الاتجاه \\(\\hat{y}=mx+b\\)، يساوي الباقي \\(y - \\hat{y}\\)، ونسبة الخطأ التنبؤي تساوي الباقي مقسوماً على القيمة المتوقعة.</p>',
      ],
      thm: [
        '📐 Box Plot Quartile Density & Skewness Theorem',
        '📐 نظرية كثافة الأرباع والالتواء في المخطط الصندوقي',
        '<p>Each of the four segments (\\([\\min, Q_1]\\), \\([Q_1, \\text{med}]\\), \\([\\text{med}, Q_3]\\), \\([Q_3, \\max]\\)) holds approximately <strong>25% of observations</strong>. A shorter box/whisker segment indicates <em>higher data density</em> (more points packed tightly), while a long right whisker signals right-skewness where Mean > Median.</p>',
        '<p>كل قسم من الأقسام الأربعة في المخطط الصندوقي يحتوي ربع البيانات تقريباً (٢٥٪)؛ فكلما قصر الجزء دلّ على كثافة أعلى وتقارب في القيم، بينما يشير امتداد الذيل الأيمن لالتواء يميني يجعل الوسط الحسابي أكبر من الوسيط.</p>',
      ],
      tip: [
        '💡 Non-Zero Y-Axis Visual Distortion Audit',
        '💡 فحص بداية المحور الرأسي غير الصفرية',
        '<p>When comparing "double" or "percent change" between two bars, read the exact numerical tick values rather than comparing visual bar heights! A y-axis starting at 60 makes 80 appear twice as tall as 70 visually, even though \\(80/70\\) is only a 14.3% increase.</p>',
        '<p>عند مقارنة نسب الزيادة أو الضعف في المخططات، اقرأ القيم العددية من التدريج بدقة ولا تحكم بطول العمود البصري؛ لأن بدء المحور الرأسي من ٦٠ يوهم بأن ٨٠ ضعف ٧٠ بصرياً مع أن الزيادة الحقيقية ١٤٫٣٪ فقط.</p>',
      ],
      warn: [
        '⚠️ Dual-Y-Axis Cross-Reading & IQR vs Range Mix-Up',
        '⚠️ فخ قراءة المحور المزدوج والخلط بين المدى والمدى الربيعي',
        '<p>On dual-axis line+bar charts, confirm whether each line maps to the left or right y-axis before comparing values. On boxplots, never use \\(\\max - \\min\\) (Range) when the dropdown asks for <strong>IQR</strong> (\\(Q_3 - Q_1\\)).</p>',
        '<p>في الرسوم ذات المحورين الرأسيين تحقق دائماً من المحور الخاص بكل منحنى قبل المقارنة، وفي المخططات الصندوقية فرّق بين المدى الكلي (العظمى ناقص الصغرى) والمدى الربيعي (\\(Q_3 - Q_1\\)).</p>',
      ],
      pf: [
        '◆ Proof: Cumulative Frequency Median Location in Histograms',
        '◆ تحديد فئة الوسيط في المدرج التكراري بالتكرار التراكمي',
        '<p>If histogram bins carry frequencies \\(f_1, f_2, \\dots, f_k\\) with sum \\(N\\), the median observation sits at rank \\(\\frac{N+1}{2}\\). Letting \\(C_m = \\sum_{j=1}^m f_j\\), the median belongs to the first bin \\(m\\) satisfying \\(C_m \\ge \\frac{N+1}{2}\\).</p>',
        '<p>بجمع تكرارات الفئات تصاعدياً حتى الوصول إلى التكرار المتجمع الذي يساوي أو يجاوز الرتبة الوسطى \\((N+1)/2\\)، تتحدد الفئة الحاوية للوسيط بدقة تامة.</p>',
      ],
    },
    fig1: {
      type: 'scatter',
      title: 'Ad Spend ($K) vs. Monthly Leads with Trend Line y = 2.5x + 15',
      xlabel: 'Ad Spend ($K)',
      ylabel: 'Qualified Leads',
      pts: [[10, 42], [20, 60], [30, 96], [40, 108], [50, 145]],
      line: { m: 2.5, b: 15 },
    },
    fig1CapEn: 'Observed point (30, 96) sits +6 leads above the trend prediction 2.5(30) + 15 = 90 (positive residual), whereas (20, 60) has residual -5.',
    fig1CapAr: 'النقطة (٣٠، ٩٦) تقع أعلى خط الاتجاه بمقدار +٦ عن القيمة المتوقعة ٩٠ (باقٍ موجب)، بينما النقطة (٢٠، ٦٠) تقع أسفله بباقٍ \\(-5\\).',
    fig2: {
      type: 'histogram',
      title: 'Order Fulfillment Duration (Hours) Across 40 Shipments',
      xlabel: 'Fulfillment Window (hr)',
      bins: [
        { label: '0–10', count: 6 },
        { label: '10–20', count: 11 },
        { label: '20–30', count: 15 },
        { label: '30–40', count: 8 },
      ],
    },
    fig2CapEn: 'With N = 40 shipments, median sits between ranks 20 and 21; cumulative counts (6, 17, 32, 40) locate the median inside the 20–30 hr bin.',
    fig2CapAr: 'من إجمالي ٤٠ شحنة يقع الوسيط بين الترتيبين ٢٠ و٢١، والتكرار المتجمع (٦، ١٧، ٣٢، ٤٠) يضعه داخل الفئة ٢٠–٣٠ ساعة.',
    explorer: makeExp(
      'gmatdiGraphCanvas',
      '⊙ Explorer · Scatterplot Slope, Residual & Correlation Simulator',
      '⊙ مستكشف · ميل خط الاتجاه والبواقي في مخططات الانتشار',
      'Interactive scatterplot trend line residual and prediction explorer',
      'مستكشف تفاعلي لخط الاتجاه وحساب البواقي في مخطط الانتشار',
      'Selected observation, trend prediction, residual, and error %',
      'جدول القيمة المرصودة والمتوقعة والباقي ونسبة الخطأ',
      'Scatter Metric', 'مقياس الانتشار', 'Live Value', 'القيمة الآنية',
      [
        ctrlSlider('gmatdiGrSlope', 'Trend Slope <b>\\(m =\\)</b>', 'ميل خط الاتجاه <b>\\(m =\\)</b>', 1.5, 3.5, 2.5, 0.25, 'gmatdiGrSlopeV', '2.50', 'Regression slope m', 'ميل خط الانحدار'),
        ctrlSlider('gmatdiGrPt', 'Inspect x-Point <b>\\(x_i =\\)</b>', 'فحص النقطة عند <b>\\(x_i =\\)</b>', 10, 50, 30, 10, 'gmatdiGrPtV', '30', 'Selected x coordinate', 'الإحداثي الأفقي المختار'),
      ],
      [
        { id: 'gmatdiGrPred', label: b('Predicted ŷ', 'القيمة المتوقعة'), colorClass: 'indigo', value: '90.0' },
        { id: 'gmatdiGrObs', label: b('Observed y', 'القيمة الفعلية'), colorClass: 'amber', value: '96.0' },
        { id: 'gmatdiGrResid', label: b('Residual (y − ŷ)', 'الباقي العمودي'), value: '+6.0' },
      ],
      'Move slope m and inspect x = 20 vs x = 30 vs x = 40: residuals turn negative whenever observed dots fall below the dashed trend line.',
      'حرّك الميل وافحص النقاط المختلفة؛ يصبح الباقي سالباً عندما تقع النقطة المرصودة أسفل خط الاتجاه.'
    ),
    tableCapEn: 'Graphics Interpretation — Chart Types & Signature Questions',
    tableCapAr: 'أنواع الرسوم البيانية في GMAT Focus وأبرز الأسئلة المرتبطة بكل نوع',
    tableHeaders: [['Chart Family', 'نوع الرسم'], ['Core Metric Tested', 'المقياس المختبَر'], ['Dropdown Watchout', 'نقطة الحذر في القائمة']],
    tableRows: [
      [['Scatterplot + Trend', 'انتشار + خط اتجاه'], ['Slope \\(m\\), residual \\(y - \\hat{y}\\), outliers', 'الميل والباقي والقيم الشاذة'], ['Sign of residual (observed minus line)', 'اتجاه طرح الباقي (الفعلي ناقص المتوقع)']],
      [['Box-and-Whisker', 'المخطط الصندوقي'], ['Median, \\(\\text{IQR} = Q_3 - Q_1\\), range', 'الوسيط والمدى الربيعي والمدى'], ['Cannot determine sample mean or count \\(N\\)', 'لا يحدد المتوسط الحسابي أو عدد العينة']],
      [['Histogram', 'المدرج التكراري'], ['Median bin, modal class, tail share %', 'فئة الوسيط والمنوال ونسب الأطراف'], ['Median lies in cumulative bin passing \\(N/2\\)', 'تحسب الفئة بالتكرار المتجمع حتى N/2']],
      [['Grouped / Stacked Bar', 'أعمدة مجمعة أو متكدسة'], ['Part-to-whole vs absolute difference', 'نسبة الجزء للكل مقابل الفرق المطلق'], ['Stacked top value equals cumulative sum, not segment height', 'الارتفاع الكلي يمثل المجموع لا قيمة الطبقة العليا']],
    ],
    cardsHeading: 'Graphics Interpretation — Flashcards',
    cards: [
      ['Residual Sign Convention', 'قاعدة إشارة الباقي العمودي', 'Residual = Observed y minus Predicted ŷ; points above the trend line have positive residuals.', 'الباقي يساوي القيمة الفعلية ناقص المتوقعة؛ النقاط فوق خط الاتجاه باقيها موجب وتحته سالب.'],
      ['Box Plot 50% Middle Box', 'صندوق الـ ٥٠٪ الأوسط', 'The central box spans Q1 to Q3 (IQR = Q3 - Q1) and holds the middle 50% of observations.', 'يمتد الصندوق الأوسط من الربيع الأول إلى الثالث ويحتوي ٥٠٪ من البيانات الوسطى.'],
      ['Non-Zero Y-Axis Optical Trap', 'فخ المحور غير الصفري بصرياً', 'Always compute ratios from exact numeric axis ticks, never from visual bar height ratios.', 'احسب النسب من قيم التدريج الفعلية أبداً لا من الطول البصري للأعمدة إذا لم يبدأ المحور من الصفر.'],
      ['Histogram Cumulative Median', 'وسيط المدرج بالتكرار المتجمع', 'Sum bin frequencies N and walk cumulatively from left until cumulative count reaches N/2.', 'اجمع تكرارات الفئات وتتبّع المجموع التراكمي حتى تجاوز نصف الإجمالي لتحديد فئة الوسيط.'],
      ['Stacked Bar Segment Subtraction', 'طرح طبقات الأعمدة المتكدسة', 'To read an upper stacked segment value, subtract its bottom boundary from its top boundary.', 'لقراءة قيمة طبقة عليا في عمود متكدس، اطرح حدها السفلي من حدها العلوي لا القيمة الكلية.'],
      ['Correlation Is Not Causation', 'الارتباط لا يثبت السببية', 'Even r = 0.95 on a scatterplot proves linear association only, never causal direction.', 'حتى الارتباط القوي على مخطط الانتشار يثبت الترابط الخطي فقط ولا يثبت علاقة السبب والنتيجة.'],
    ],
    workedExamples: [
      ['Worked Example 5.1 — Scatterplot Residual & Slope Estimation', 'مثال محلول ٥.١ — حساب الميل والباقي في مخطط الانتشار',
        'A scatterplot fits \\(\\hat{y} = 3.2x + 18\\) relating study hours \\(x\\) to score \\(y\\). An actual student at \\(x = 15\\) scores \\(y = 61\\). Find the residual and percent deviation from prediction.',
        'يصف خط الاتجاه \\(\\hat{y} = 3.2x + 18\\) العلاقة بين ساعات المذاكرة والدرجة، وحقق طالب عند \\(x = 15\\) درجة فعلية \\(y = 61\\). احسب الباقي ونسبة الانحراف عن المتوقع.',
        'Predicted \\(\\hat{y}(15) = 3.2(15) + 18 = 48 + 18 = 66\\). Residual \\(= y - \\hat{y} = 61 - 66 = \\mathbf{-5}\\). Percent deviation \\(= \\frac{-5}{66} \\approx \\mathbf{-7.6\\%}\\) (below trend).',
        'القيمة المتوقعة \\(3.2(15)+18=66\\)، فالباقي \\(61-66=\\mathbf{-5}\\) أي انحراف <strong>\\(-7.6\\%\\)</strong> أسفل خط الاتجاه.'],
      ['Worked Example 5.2 — Dual-Group Box Plot Comparison', 'مثال محلول ٥.٢ — مقارنة مخططين صندوقيين',
        'Box Plot A shows (min 20, Q1 34, med 46, Q3 58, max 72); Box Plot B shows (min 15, Q1 38, med 50, Q3 56, max 85). Identify which group has the larger Range and which has the larger IQR.',
        'المخطط الصندوقي أ: (٢٠، ٣٤، ٤٦، ٥٨، ٧٢) والمخطط ب: (١٥، ٣٨، ٥٠، ٥٦، ٨٥). أيهما أكبر مدىً كلياً وأيهما أكبر مدىً ربيعياً IQR؟',
        'Range A = \\(72 - 20 = 52\\) vs Range B = \\(85 - 15 = 70\\) (<strong>B has larger Range</strong>). IQR A = \\(58 - 34 = 24\\) vs IQR B = \\(56 - 38 = 18\\) (<strong>A has larger IQR</strong>).',
        'المدى الكلي للمجموعة ب هو ٧٠ مقابل ٥٢ للأولى (<strong>ب أكبر مدىً</strong>)، أما المدى الربيعي للأولى فـ ٢٤ مقابل ١٨ للثانية (<strong>أ أكبر مدىً ربيعياً</strong>).'],
      ['Worked Example 5.3 — Histogram Upper-Tail Percentage', 'مثال محلول ٥.٣ — نسبة الفئات العليا في المدرج التكراري',
        'A latency histogram reports counts across 5 bins: 0–10 ms (12), 10–20 ms (28), 20–30 ms (35), 30–40 ms (15), 40–50 ms (10). What percent of requests took at least 30 ms?',
        'مدرج تكراري لزمن الاستجابة (مللي ثانية): ٠–١٠ (١٢)، ١٠–٢٠ (٢٨)، ٢٠–٣٠ (٣٥)، ٣٠–٤٠ (١٥)، ٤٠–٥٠ (١٠). ما النسبة المئوية للطلبات التي استغرقت ٣٠ مللي ثانية فأكثر؟',
        'Total requests \\(N = 12 + 28 + 35 + 15 + 10 = 100\\). Requests \\(\\ge 30\\) ms = \\(15 + 10 = 25\\), giving \\(25 / 100 = \\mathbf{25\\%}\\).',
        'إجمالي الطلبات ١٠٠، وعدد الطلبات من ٣٠ مللي ثانية فأكثر هو \\(15 + 10 = 25\\) بنسبة <strong>٢٥٪</strong>.'],
      ['Worked Example 5.4 — Multi-Line Crossover & Rate Differential', 'مثال محلول ٥.٤ — نقطة التقاطع وفرق معدل النمو',
        'On a multi-line chart from 2022 to 2025, Stream A grows linearly from 40 to 70 while Stream B grows from 55 to 67. Compute the ratio of A’s absolute growth rate to B’s growth rate.',
        'في رسم خطي بين ٢٠٢٢ و٢٠٢٥ نما المسار أ من ٤٠ إلى ٧٠ بينما نما المسار ب من ٥٥ إلى ٦٧. ما نسبة معدل نمو المسار أ إلى معدل نمو ب؟',
        'Stream A gained \\(70 - 40 = 30\\) over 3 years (10/yr); Stream B gained \\(67 - 55 = 12\\) over 3 years (4/yr). Growth ratio \\(= 10 / 4 = \\mathbf{2.5}\\) (or \\(5:2\\)).',
        'زاد المسار أ بمقدار ٣٠ خلال ٣ سنوات (١٠/سنة) وزاد المسار ب بمقدار ١٢ (٤/سنة)، فتكون النسبة \\(10/4 = \\mathbf{2.5}\\).'],
      ['Worked Example 5.5 — Pie Chart Angle & Revenue Conversion', 'مثال محلول ٥.٥ — تحويل نسب وزوايا القطاعات الدائرية',
        'In a pie chart representing \\$240M in annual budget, R&D occupies a \\(108^\\circ\\) central sector and Operations occupies 35%. How many millions separates Operations from R&D?',
        'في قطاع دائري يمثل ميزانية ٢٤٠ مليون دولار، يشغل البحث والتطوير زاوية \\(108^\\circ\\) والعمليات ٣٥٪. كم مليوناً يفرق بين ميزانية العمليات والبحث والتطوير؟',
        'R&D share \\(= 108/360 = 30\\%\\) (\\(0.30 \\times 240 = \\$72\\text{M}\\)). Operations \\(= 0.35 \\times 240 = \\$84\\text{M}\\). Difference \\(= 84 - 72 = \\mathbf{\\$12\\text{M}}\\).',
        'نسبة البحث والتطوير \\(108/360 = 30\\%\\) (٧٢ مليوناً) والعمليات ٣٥٪ (٨٤ مليوناً)؛ الفرق <strong>١٢ مليون دولار</strong>.'],
    ],
    practiceProblems: [
      ['Practice 5.1: A trend line has equation \\(\\hat{y} = 4x - 10\\). If an observation lies at \\((8, 17)\\), compute its residual.', 'تمرين ٥.١: معادلة خط الاتجاه \\(\\hat{y} = 4x - 10\\)، وتقع نقطة مرصودة عند \\((8, 17)\\). احسب باقيها العمودي.',
        'Predicted \\(\\hat{y}(8) = 32 - 10 = 22\\). Residual \\(= 17 - 22 = \\mathbf{-5}\\).',
        'القيمة المتوقعة \\(32 - 10 = 22\\)، والباقي \\(17 - 22 = \\mathbf{-5}\\).',
        [['Plug x = 8 into ŷ = 4x - 10.', 'عوّض x = 8 في معادلة الخط.'], ['Subtract predicted ŷ from observed y = 17.', 'اطرح المتوقع من الفعلي.'], ['Keep the negative sign.', 'أبقِ الإشارة السالبة.']]],
      ['Practice 5.2: A box plot shows Min = 14, Q1 = 22, Median = 35, Q3 = 48, Max = 76. Calculate the ratio of Range to IQR.', 'تمرين ٥.٢: في مخطط صندوقي القيم هي: الصغرى ١٤، الربيع الأول ٢٢، الوسيط ٣٥، الربيع الثالث ٤٨، العظمى ٧٦. ما نسبة المدى الكلي إلى المدى الربيعي؟',
        'Range \\(= 76 - 14 = 62\\). IQR \\(= 48 - 22 = 26\\). Ratio \\(= 62 / 26 = \\frac{31}{13} \\approx \\mathbf{2.38}\\).',
        'المدى الكلي \\(76 - 14 = 62\\) والمدى الربيعي \\(48 - 22 = 26\\)، والنسبة \\(62/26 = \\mathbf{31/13}\\).',
        [['Compute Range = Max - Min.', 'احسب المدى الكلي.'], ['Compute IQR = Q3 - Q1.', 'احسب المدى الربيعي.'], ['Divide Range by IQR.', 'اقسم المدى الكلي على الربيعي.']]],
      ['Practice 5.3: A histogram has 5 consecutive bins with frequencies 4, 9, 15, 13, 9. Which bin contains the 75th percentile (Q3)?', 'تمرين ٥.٣: مدرج تكراري من ٥ فئات متتالية بتكرارات ٤، ٩، ١٥، ١٣، ٩. أي فئة تحوي المئين الخامس والسبعين \\(Q_3\\)؟',
        'Total \\(N = 50\\). \\(75\\%\\) of 50 = rank 37.5. Cumulative frequencies: Bin 1 (4), Bin 2 (13), Bin 3 (28), Bin 4 (41). Rank 37.5 falls inside <strong>Bin 4</strong>.',
        'الإجمالي ٥٠، و٧٥٪ من ٥٠ هي الرتبة ٣٧٫٥، وبالتكرار التراكمي (٤، ١٣، ٢٨، ٤١) تقع في <strong>الفئة الرابعة</strong>.',
        [['Sum all 5 frequencies to get N = 50.', 'اجمع التكرارات لإيجاد N = 50.'], ['Find 0.75 × 50 = 37.5.', 'اضرب ٥٠ في ٠٫٧٥.'], ['Compute cumulative counts across bins.', 'احسب التكرار المتجمع الصاعد.']]],
      ['Practice 5.4: A bar chart displays revenues of 45, 54, and 72 (in \\$M) for Years 1, 2, and 3. Find the Year 1-to-2 percent increase vs Year 2-to-3 percent increase.', 'تمرين ٥.٤: مخطط أعمدة يعرض إيرادات ٤٥ و٥٤ و٧٢ مليوناً للسنوات ١ و٢ و٣. قارن نسبة النمو من السنة ١ إلى ٢ مقابل من ٢ إلى ٣.',
        'Y1->Y2: \\((54-45)/45 = 9/45 = \\mathbf{20\\%}\\). Y2->Y3: \\((72-54)/54 = 18/54 = \\mathbf{33.3\\%}\\). Year 2-to-3 grew faster by 13.3 percentage points.',
        'النمو الأول \\(9/45 = 20\\%\\) والنمو الثاني \\(18/54 = 33.3\\%\\)؛ إذن الفترة الثانية أعلى نمواً بفارق ١٣٫٣ نقطة مئوية.',
        [['Compute (54 - 45) / 45.', 'احسب نسبة التغير الأولى على الأساس ٤٥.'], ['Compute (72 - 54) / 54.', 'احسب نسبة التغير الثانية على الأساس ٥٤.'], ['Compare 20% against 33.3%.', 'قارن النسبتين المئويتين.']]],
      ['Practice 5.5: A stacked bar for Quarter Q3 reaches total height 140 units, with Segment A spanning 0–55, Segment B spanning 55–98, and Segment C spanning 98–140. What percent of Q3 is Segment B?', 'تمرين ٥.٥: عمود متكدس للربع الثالث بارتفاع كلي ١٤٠، تمتد فيه الشريحة أ من ٠–٥٥، والشريحة ب من ٥٥–٩٨، والشريحة ج من ٩٨–١٤٠. ما النسبة المئوية للشريحة ب؟',
        'Segment B height \\(= 98 - 55 = 43\\) units. Share \\(= \\frac{43}{140} \\approx \\mathbf{30.7\\%}\\).',
        'قيمة الشريحة ب تساوي \\(98 - 55 = 43\\)، ونسبتها \\(43/140 \\approx \\mathbf{30.7\\%}\\).',
        [['Subtract bottom boundary 55 from top boundary 98.', 'اطرح ٥٥ من ٩٨ لاستخراج طول الشريحة ب.'], ['Divide 43 by total bar height 140.', 'اقسم ٤٣ على الارتفاع الكلي ١٤٠.'], ['Convert decimal to percent.', 'حوّل الكسر إلى نسبة مئوية.']]],
      ['Practice 5.6: A trend line passes through \\((10, 40)\\) and \\((30, 90)\\). Predict \\(\\hat{y}\\) at \\(x = 22\\).', 'تمرين ٥.٦: يمر خط اتجاه بالنقطتين \\((10, 40)\\) و\\((30, 90)\\). توقّع قيمة \\(\\hat{y}\\) عند \\(x = 22\\).',
        'Slope \\(m = \\frac{90 - 40}{30 - 10} = \\frac{50}{20} = 2.5\\). From \\((10, 40)\\), advancing \\(22 - 10 = 12\\) adds \\(12 \\times 2.5 = 30\\), yielding \\(40 + 30 = \\mathbf{70}\\).',
        'الميل \\(50/20 = 2.5\\)، وبالانتقال ١٢ وحدة من ١٠ إلى ٢٢ نضيف \\(12 \\times 2.5 = 30\\) إلى ٤٠ لينتج <strong>٧٠</strong>.',
        [['Find slope (90 - 40) / (30 - 10).', 'احسب الميل من النقطتين.'], ['Multiply slope 2.5 by Δx = 12.', 'اضرب الميل في فرق الإحداثي الأفقي ١٢.'], ['Add to y(10) = 40.', 'أضف الناتج إلى ٤٠.']]],
    ],
    seeAlso: [
      { label: 'Two-Part Analysis — Coupled Trade-Offs', chapterId: 'gmatdi-two-part', trackId: 'gmatdi' },
      { label: 'Table Analysis — Sortable Analytics', chapterId: 'gmatdi-table-analysis', trackId: 'gmatdi' },
    ],
  },

  {
    id: 'gmatdi-two-part',
    num: '6',
    titleEn: 'Two-Part Analysis — Coupled Trade-Offs, Allocation & Combined Rate Optimization',
    titleAr: 'التحليل ثنائي الأجزاء — المقايضات المترابطة والتوزيع وتحسين المعدلات المشتركة',
    railEn: '6. Two-Part Analysis',
    railAr: '٦. التحليل ثنائي الأجزاء',
    category: 'Data Insights · Two-Part Analysis',
    weight: '~12% of DI · Calc Allowed',
    topics: ['Coupled Equations in Lists', 'Fixed vs Variable Break-Even', 'Mixture & Ratio Selection', 'Non-Quantitative Verbal Logic TPA'],
    domains: ['Two-Part Analysis'],
    texts: [
      b(
        '<p><strong>Architecture of Two-Part Analysis (TPA):</strong> Two-Part Analysis presents a brief quantitative or logical scenario followed by a table with <strong>two selection columns</strong> (e.g., <em>Quantity X</em> and <em>Quantity Y</em>, or <em>Strengthens</em> and <em>Weakens</em>) sharing 5–6 common candidate rows. Both columns must be selected correctly with zero partial credit. In quantitative TPA, the two targets are almost always coupled by a single algebraic equation, inequality trade-off, or shared candidate constraint.</p>',
        '<p><strong>بنية التحليل ثنائي الأجزاء (TPA):</strong> يعرض السؤال سيناريو كمياً أو منطقياً مقتضباً متبوعاً بجدول ذي <strong>عمودين للاختيار</strong> يشتركان في ٥ إلى ٦ خيارات مرشحة، ويشترط النجاح اختيار العمودين معاً بدقة. في المسائل الكمية يرتبط العمودان عادةً بمعادلة واحدة أو متباينة مقايضة تقصر الحلول المقبولة على زوج واحد فقط داخل القائمة.</p>'
      ),
      b(
        '<p><strong>Solving Coupled Equations Over Discrete Candidate Lists:</strong> Rather than guessing pairs blindly across \\(5 \\times 5 = 25\\) combinations, isolate one variable in terms of the other (e.g., \\(Y = 1.4 X - 8\\) or \\(X \\cdot Y = 240\\)) and plug each of the 5 candidate \\(X\\) values cleanly into the expression, checking whether the resulting \\(Y\\) appears in the table! Using divisibility or parity (such as \\(X + Y = 25\\) forcing opposite parity) often eliminates 3 of 5 pairs instantaneously.</p>',
        '<p><strong>حل المعادلات المرتبطة على القوائم المتقطعة:</strong> بدلاً من تجريب ٢٥ زوجاً عشوائياً، اكتب أحد المتغيرين بدلالة الآخر مثل \\(Y = 1.4X - 8\\)، ثم اختبر قيم القائمة الخمس للمتغير \\(X\\) لترى أيها ينتج قيمة \\(Y\\) موجودة فعلاً في القائمة ذاتها، واستثمر شروط قابلية القسمة لتسريع الفحص.</p>'
      ),
      b(
        '<p><strong>Allocation, Mixtures, Break-Even &amp; Logical TPA:</strong> Business TPA problems heavily favor blend allocations (\\(w_1 c_1 + w_2 c_2 = c_{\\text{target}}\\)), dual-vendor break-even pricing (\\(F_1 + c_1 q = F_2 + c_2 q\\)), and combined project scheduling. Verbal/logical TPA items use the same two-column table to pair a statement that <em>must be true</em> with one that <em>cannot be true</em>, or to satisfy a conditional logic rule (\\(P \\implies Q\\)).</p>',
        '<p><strong>التخصيص ونقاط التعادل والأنواع المنطقية في TPA:</strong> تركز أسئلة الأعمال على توزيع الخلطات، ونقاط التعادل بين خطتي تسعير، وتخصيص ساعات العمل المشترك. أما الأسئلة المنطقية فتطلب اختيار عبارة واجبة الصدق وأخرى ممتنعة الصدق أو مطابقة شروط سببية مباشرة.</p>'
      ),
    ],
    callouts: {
      def: [
        '● Coupled Candidate Constraint & Elimination Rule',
        '● قاعدة القيد الثنائي وتصفية القائمة المحدودة',
        '<p>When an equation \\(f(X, Y) = 0\\) admits infinitely many real pairs, the finite 5-row TPA candidate list serves as the missing discrete boundary condition—typically leaving <strong>only one ordered pair</strong> \\((X, Y)\\) where both numbers belong to the candidate set.</p>',
        '<p>عندما تقبل المعادلة \\(f(X, Y)=0\\) حلولاً لا نهائية نظرياً، تعمل قائمة الخيارات الخمس كشرط حصري يبقي <strong>زوجاً مرتباً وحيداً</strong> ينتمي كلا عنصريه إلى القائمة.</p>',
      ],
      thm: [
        '📐 Linear Trade-Off & Break-Even Intersection Theorem',
        '📐 نظرية التقاطع الخطي ونقطة التعادل في التحليل الثنائي',
        '<p>Comparing Plan A (fixed \\(F_A\\), variable \\(v_A\\)) against Plan B (fixed \\(F_B\\), variable \\(v_B\\)), exact cost parity occurs at volume \\(q^* = \\frac{F_A - F_B}{v_B - v_A}\\). When TPA requires selecting both the break-even volume and the resulting total cost, solve \\(q^*\\) first and verify \\(F_A + v_A q^*\\) sits inside the candidate column.</p>',
        '<p>عند مقارنة خطتين بتكلفة ثابتة ومتغيرة، تقع نقطة التعادل عند الحجم \\(q^* = \\frac{F_A - F_B}{v_B - v_A}\\). ابدأ بحساب \\(q^*\\) ثم عوّضه لإيجاد التكلفة المشتركة والتحقق من وجود القيمتين في الجدول.</p>',
      ],
      tip: [
        '💡 Express Y = g(X) and Sweep the 5 Candidates Once',
        '💡 حوّل العلاقة إلى دالة في X وامسح القائمة في دورة واحدة',
        '<p>Rewrite \\(3X + 5Y = 140\\) as \\(Y = 28 - 0.6X\\). Immediately only multiples of 5 for \\(X\\) keep \\(Y\\) an integer—testing at most two candidates instead of 25 combinations.</p>',
        '<p>أعد كتابة \\(3X + 5Y = 140\\) على الصورة \\(Y = 28 - 0.6X\\)؛ فذلك يقصي مباشرة كل قيم \\(X\\) غير المضاعفة للـ ٥ ويختصر الفحص إلى قيمتين فقط.</p>',
      ],
      warn: [
        '⚠️ Swapping Column X and Column Y Assignments',
        '⚠️ فخ عكس عمودي X و Y عند تثبيت الإجابة',
        '<p>Symmetric equations like \\(X + Y = 20\\) or \\(X^2 + Y^2 = 169\\) yield two solutions \\((5, 12)\\) and \\((12, 5)\\) until you check the inequality or role constraint (e.g., "where Plan X is faster than Plan Y"). Always double-check which column owns which variable before clicking Submit.</p>',
        '<p>المعادلات المتناظرة قد تنتج زوجين متعاكسين؛ اقرأ القيد الترتيبي مثل أيهما أكبر أو أسرع بدقة قبل تعيين الخانة للعمود الأول مقابل العمود الثاني.</p>',
      ],
      pf: [
        '◆ Proof: Weighted Seesaw Ratio in Two-Part Blends',
        '◆ برهان توزيع المكونات في مسائل الخلط ثنائية الأجزاء',
        '<p>Mixing \\(X\\) units at value \\(a\\) and \\(Y\\) units at value \\(b\\) (\\(a \\lt T \\lt b\\)) to yield total \\(M = X + Y\\) at target \\(T\\) requires \\(aX + bY = T(X + Y) \\implies (T - a)X = (b - T)Y \\implies X:Y = (b - T):(T - a)\\).</p>',
        '<p>للحصول على خليط بحجم كلي \\(M = X+Y\\) وتركيز مستهدف \\(T\\) من تركيزين \\(a\\) و\\(b\\)، تتوازن الكميتان بنسبة عكسية لبعد كل منهما عن الهدف.</p>',
      ],
    },
    fig1: {
      type: 'fn',
      title: 'Two-Part Break-Even: Plan A (400 + 8x) vs Plan B (220 + 14x)',
      xrange: [0, 50],
      yrange: [200, 900],
      fns: [
        { fn: '400 + 8*x', color: 'var(--fig-indigo)', label: 'Plan A: 400 + 8x' },
        { fn: '220 + 14*x', color: 'var(--fig-amber)', label: 'Plan B: 220 + 14x' },
      ],
      points: [{ x: 30, y: 640, label: 'Break-Even (30, $640)' }],
    },
    fig1CapEn: 'Coupled TPA selection identifies both the break-even quantity (X = 30 orders) and total cost (Y = $640) at the line intersection.',
    fig1CapAr: 'يمثّل تقاطع المستقيمين نقطة التعادل (٣٠ طلباً) والتكلفة المتساوية (٦٤٠ دولاراً) المطلوبتين في عمودي التحليل الثنائي.',
    fig2: {
      type: 'bars',
      title: 'Candidate List Pruning on 3X + 5Y = 140 (Integer Candidates)',
      xlabel: 'Candidate X',
      ylabel: 'Implied Y Value',
      bars: [
        { label: 'X=10 (Y=22)', value: 22 },
        { label: 'X=15 (Y=19)', value: 19 },
        { label: 'X=20 (Y=16)', value: 16, highlight: true },
        { label: 'X=25 (Y=13)', value: 13 },
      ],
    },
    fig2CapEn: 'Sweeping X through multiples of 5 outputs exact partner values Y = 28 - 0.6X; only the pair where both appear in the table survives.',
    fig2CapAr: 'اختبار مضاعفات ٥ للمتغير X ينتج قيم Y المقابلة مباشرة، ويفوز الزوج الوحيد الموجود بكامله في القائمة.',
    explorer: makeExp(
      'gmatdiTpaCanvas',
      '⊙ Explorer · Two-Part Break-Even & Candidate Pair Optimizer',
      '⊙ مستكشف · نقطة التعادل واختيار الزوج الأمثل في التحليل الثنائي',
      'Interactive Two-Part Analysis break-even and linear constraint solver',
      'مستكشف تفاعلي لنقطة التعادل وحل أزواج التحليل ثنائي الأجزاء',
      'Fixed cost gap, unit saving, break-even quantity X, and joint cost Y',
      'فارق التكلفة الثابتة وتوفير الوحدة وكمية التعادل وتكلفتها',
      'TPA Parameter', 'معامل المقايضة', 'Computed Pair', 'الزوج المحسوب',
      [
        ctrlSlider('gmatdiTpaFixed', 'Fixed Cost Gap <b>\\(\\Delta F =\\)</b>', 'فارق التكلفة الثابتة <b>\\(\\Delta F =\\)</b>', 120, 600, 300, 60, 'gmatdiTpaFixedV', '$300', 'Fixed cost difference between plans', 'فرق التكلفة الثابتة'),
        ctrlSlider('gmatdiTpaDelta', 'Unit Margin Gap <b>\\(\\Delta v =\\)</b>', 'فارق تكلفة الوحدة <b>\\(\\Delta v =\\)</b>', 2, 12, 6, 2, 'gmatdiTpaDeltaV', '$6', 'Per-unit variable cost difference', 'فرق التكلفة المتغيرة للوحدة'),
      ],
      [
        { id: 'gmatdiTpaBeQ', label: b('Break-Even Units X', 'حجم التعادل X'), colorClass: 'indigo', value: '50 units' },
        { id: 'gmatdiTpaBeCost', label: b('Equal Cost Y (Base 200+14x)', 'التكلفة المشتركة Y'), colorClass: 'amber', value: '$900' },
        { id: 'gmatdiTpaCheck', label: b('Net Save @ 80 units', 'الصافي عند ٨٠ وحدة'), value: '+$180' },
      ],
      'Notice how break-even quantity X = ΔF / Δv directly links the two output columns (X = units, Y = cost) without guesswork.',
      'لاحظ كيف يربط قانون نقطة التعادل عمودي الجدول معاً مباشرة لحساب الحجم والتكلفة دون تجريب عشوائي.'
    ),
    tableCapEn: 'Two-Part Analysis — Problem Archetypes & Rapid Solving Methods',
    tableCapAr: 'أبرز أنماط أسئلة التحليل ثنائي الأجزاء وطريقة الحل السريعة',
    tableHeaders: [['TPA Archetype', 'نمط السؤال'], ['Coupling Equation', 'معادلة الربط'], ['Pruning Shortcut', 'اختصار التصفية']],
    tableRows: [
      [['Break-Even Pricing', 'تسعير نقطة التعادل'], ['\\(F_1 + v_1 X = F_2 + v_2 X = Y\\)', '\\(F_1 + v_1 X = F_2 + v_2 X = Y\\)'], ['Solve \\(X = \\Delta F / \\Delta v\\) then plug in for \\(Y\\)', 'أوجد X ثم عوّض لاستخراج Y']],
      [['Mixture Blending', 'الخلط والنسب'], ['\\(X + Y = M,\\; c_1 X + c_2 Y = T \\cdot M\\)', '\\(X + Y = M,\\; c_1 X + c_2 Y = T \\cdot M\\)'], ['Use seesaw ratio \\(X:Y = (c_2-T):(T-c_1)\\)', 'طبّق نسبة الأرجوحة العكسية']],
      [['Diophantine Candidate Fit', 'معادلات الأعداد المتقطعة'], ['\\(aX + bY = c\\) or \\(X^2 - Y^2 = K\\)', '\\(aX + bY = c\\) أو \\(X^2 - Y^2 = K\\)'], ['Factor or filter via modular divisibility', 'حلّل أو صفِّ بقابلية القسمة']],
      [['Conditional Logic Pair', 'أزواج الاستدلال المنطقي'], ['Rule \\(A \\implies B\\); select Must-Be vs Cannot-Be', 'قاعدة شرطية: يجب تحققه مقابل يمتنع'], ['Test contrapositive \\(\\neg B \\implies \\neg A\\)', 'اختبر عكس النقيض للمعطيات']],
    ],
    cardsHeading: 'Two-Part Analysis — Flashcards',
    cards: [
      ['Functional Elimination Sweep', 'المسح الدالي لقائمة الخيارات', 'Isolate Y = f(X) and evaluate across the 5–6 list items until Y lands inside the list.', 'اكتب أحد العمودين بدلالة الآخر وامسح قيم القائمة الخمس مرة واحدة حتى تجد شريكه فيها.'],
      ['Break-Even Ratio Shortcut', 'اختصار حجم التعادل', 'At break-even, Quantity = (Difference in Fixed Costs) / (Difference in Variable Rates).', 'عند التعادل تقسم فارق التكلفة الثابتة على فارق التكلفة المتغيرة للوحدة الواحدة.'],
      ['Modular Candidate Filtering', 'التصفية بقابلية القسمة', 'On aX + bY = c, check modulo a or b to discard impossible rows in 5 seconds.', 'استخدم باقي القسمة على معاملات المعادلة لاستبعاد الصفوف المستحيلة خلال ثوانٍ.'],
      ['Column Orientation Guard', 'حارس ترتيب العمودين', 'Verify inequality order (e.g. X > Y or Faster vs Slower) before assigning the pair.', 'تحقق دوماً من اتجاه الشرط (أيهما الأكبر أو الأسرع) قبل تثبيت العمود الأول مقابل الثاني.'],
      ['Difference of Squares TPA', 'الفرق بين مربعين في TPA', 'Rewrite X² - Y² = K as (X + Y)(X - Y) = K to pair sum and difference candidates quickly.', 'حلّل الفرق بين مربعين إلى مجموع الحدين في فرقهما لفرز القيم المرشحة فوراً.'],
      ['Logic Contrapositive Equivalence', 'تكافؤ عكس النقيض المنطقي', 'In verbal/logic TPA, "If P then Q" is logically identical to "If not Q then not P".', 'في الأسئلة المنطقية تكافئ العبارة الشرطية عكس نقيضها دائماً بينما لا تكافئ عكسها.'],
    ],
    workedExamples: [
      ['Worked Example 6.1 — Coupled Mixture Allocation Pair', 'مثال محلول ٦.١ — توزيع خليط ثنائي الأجزاء',
        'A lab blends \\(X\\) liters of 15% acid with \\(Y\\) liters of 40% acid to produce 50 liters of 25% acid. From candidate list \\(\\{15, 20, 25, 30, 35\\}\\), select \\((X, Y)\\).',
        'يخلط مختبر \\(X\\) لتراً بتركيز ١٥٪ مع \\(Y\\) لتراً بتركيز ٤٠٪ لإنتاج ٥٠ لتراً بتركيز ٢٥٪. من القائمة \\(\\{15, 20, 25, 30, 35\\}\\)، اختر \\((X, Y)\\).',
        'Distances from target 25%: 15% is 10 away, 40% is 15 away, so seesaw ratio \\(X : Y = 15 : 10 = 3 : 2\\). Splitting 50 liters in ratio \\(3:2\\) gives <strong>\\(X = 30\\) L</strong> and <strong>\\(Y = 20\\) L</strong>.',
        'المسافة من ٢٥٪ هي ١٠ و١٥، فتكون نسبة الأرجوحة \\(X:Y = 15:10 = 3:2\\)؛ وبتوزيع ٥٠ لتراً ينتج <strong>\\(X = 30\\) و\\(Y = 20\\)</strong>.'],
      ['Worked Example 6.2 — Break-Even Volume & Total Cost Pair', 'مثال محلول ٦.٢ — نقطة التعادل والتكلفة الإجمالية',
        'Vendor Alpha charges \\$450/mo + \\$12/shipment; Vendor Beta charges \\$210/mo + \\$20/shipment. From \\(\\{25, 30, 45, 720, 810, 960\\}\\), select Break-Even Shipments \\(X\\) and Equal Monthly Cost \\(Y\\).',
        'تفرض الخطة أ ٤٥٠ دولاراً + ١٢ للطلب، والخطة ب ٢١٠ دولارات + ٢٠ للطلب. من القائمة \\(\\{25, 30, 45, 720, 810, 960\\}\\)، اختر عدد الطلبات \\(X\\) والتكلفة المتساوية \\(Y\\).',
        '\\(X = \\frac{450 - 210}{20 - 12} = \\frac{240}{8} = \\mathbf{30}\\) shipments. At \\(X = 30\\), cost \\(Y = 450 + 12(30) = 450 + 360 = \\mathbf{\\$810}\\).',
        'نقطة التعادل \\(X = 240/8 = \\mathbf{30}\\) طلباً، والتكلفة عندها \\(Y = 450 + 360 = \\mathbf{810}\\) دولاراً.'],
      ['Worked Example 6.3 — Coupled Linear System with Candidate Filter', 'مثال محلول ٦.٣ — نظام خطي مترابط عبر القائمة المرشحة',
        'In a capacity planner, \\(4X + 7Y = 179\\) where \\(X\\) and \\(Y\\) must both be drawn from \\(\\{12, 15, 17, 19, 24\\}\\). Select \\((X, Y)\\).',
        'في نموذج تخطيط السعة، تحقّق المعادلة \\(4X + 7Y = 179\\) بحيث ينتمي كل من \\(X\\) و\\(Y\\) إلى \\(\\{12, 15, 17, 19, 24\\}\\). اختر \\((X, Y)\\).',
        'Observe parity/mod-4: \\(179 \\equiv 3 \\pmod 4\\), and \\(7Y \\equiv 3Y \\pmod 4\\), so \\(Y\\) must be \\(\\equiv 1 \\pmod 4\\)! Among \\(\\{12, 15, 17, 19, 24\\}\\), only \\(Y = 17\\) gives \\(17 \\equiv 1 \\pmod 4\\). Check: \\(7(17) = 119 \\implies 4X = 60 \\implies \\mathbf{X = 15}\\). Pair: <strong>\\((15, 17)\\)</strong>.',
        'بفحص الباقي على ٤ يلزم أن يعطي \\(7Y\\) باقياً ٣ أي \\(Y \\equiv 1 \\pmod 4\\)، وهو ما يتحقق فقط عند \\(Y = 17\\)، وبالتعويض ينتج <strong>\\(X = 15\\)</strong>؛ إذن الزوج <strong>(١٥، ١٧)</strong>.'],
      ['Worked Example 6.4 — Combined Work & Speed Difference', 'مثال محلول ٦.٤ — فرق السرعتين مع تساوي الناتج',
        'Two pumps fill a 360-gallon tank. Pump 1 delivers \\(R_1\\) gal/min and Pump 2 delivers \\(R_2 = R_1 + 6\\) gal/min; together they fill the tank in 12 minutes. Select \\((R_1, R_2)\\) from \\(\\{10, 12, 14, 18, 20\\}\\).',
        'تملأ مضختان خزاناً سعته ٣٦٠ جالوناً في ١٢ دقيقة، حيث معدل الثانية \\(R_2 = R_1 + 6\\). اختر \\((R_1, R_2)\\) من \\(\\{10, 12, 14, 18, 20\\}\\).',
        'Combined rate \\(= 360 / 12 = 30\\) gal/min. Since \\(R_1 + (R_1 + 6) = 30\\), we obtain \\(2R_1 = 24 \\implies \\mathbf{R_1 = 12},\\; \\mathbf{R_2 = 18}\\).',
        'المعدل المشترك \\(360/12 = 30\\) جالوناً/دقيقة، وبحل \\(2R_1 + 6 = 30\\) ينتج <strong>\\(R_1 = 12\\) و\\(R_2 = 18\\)</strong>.'],
      ['Worked Example 6.5 — Non-Quantitative Conditional Logic TPA', 'مثال محلول ٦.٥ — التحليل ثنائي الأجزاء في المنطق الشرطي',
        'Rule: "Every project that uses Cloud Hosting must pass Audit; no project without Encryption passes Audit." Suppose Project Z passed Audit and another Project W did NOT pass Audit. Select one fact that <strong>Must Be True of Z</strong> and one that <strong>Must Be True of W</strong>.',
        'قاعدة: كل مشروع يستخدم الاستضافة السحابية يجتاز التدقيق، ولا يجتاز التدقيق أي مشروع دون تشفير. إذا اجتاز المشروع Z التدقيق ولم يجتزه المشروع W، اختر ما يلزم منطقياً لكل منهما. <div class="cs-en-quote" dir="ltr" lang="en">Candidates: Uses Cloud Hosting | Uses Encryption | Does NOT use Cloud Hosting | Lacks Encryption</div>',
        'Since Project Z passed Audit and no project without Encryption passes, Z <strong>Must Use Encryption</strong> (contrapositive of "no unencrypted passes"). Since Project W did NOT pass Audit, by contrapositive of "Cloud -> Audit", W <strong>Does NOT use Cloud Hosting</strong>.',
        'بما أن Z اجتاز التدقيق ولا اجتياز دون تشفير، فيلزم أن <strong>Z يستخدم التشفير</strong>؛ وبما أن W لم يجتز التدقيق فبعكس النقيض للشرط الأول يلزم أن <strong>W لا يستخدم الاستضافة السحابية</strong>.'],
    ],
    practiceProblems: [
      ['Practice 6.1: Candidate integers are \\(\\{6, 8, 10, 14, 18\\}\\). Select \\((X, Y)\\) satisfying \\(X + Y = 22\\) and \\(X \\cdot Y = 112\\) with \\(X \\lt Y\\).', 'تمرين ٦.١: من القائمة \\(\\{6, 8, 10, 14, 18\\}\\) اختر \\((X, Y)\\) بحيث \\(X+Y=22\\) و\\(XY=112\\) مع \\(X \\lt Y\\).',
        'Pairs summing to 22: \\((8, 14)\\). Check product: \\(8 \\times 14 = 112\\). Enforcing \\(X \\lt Y\\) yields <strong>\\(X = 8, Y = 14\\)</strong>.',
        'الزوج الوحيد مجموعه ٢٢ وحاصل ضربه ١١٢ مع \\(X \\lt Y\\) هو <strong>\\(X = 8, Y = 14\\)</strong>.',
        [['Find pairs in {6, 8, 10, 14, 18} summing to 22.', 'أوجد الأزواج التي مجموعها ٢٢.'], ['Multiply 8 × 14 to verify 112.', 'تحقق من حاصل الضرب ١١٢.'], ['Assign smaller value to X.', 'عيّن القيمة الأصغر للمتغير X.']]],
      ['Practice 6.2: Plan 1 costs \\$500 + \\$9/item and Plan 2 costs \\$260 + \\$15/item. From \\(\\{35, 40, 45, 780, 860, 920\\}\\), find break-even quantity \\(X\\) and tied cost \\(Y\\).', 'تمرين ٦.٢: الخطة ١ تكلف ٥٠٠ + ٩ لكل قطعة، والخطة ٢ تكلف ٢٦٠ + ١٥ لكل قطعة. اختر كمية التعادل \\(X\\) والتكلفة المشتركة \\(Y\\) من \\(\\{35, 40, 45, 780, 860, 920\\}\\).',
        '\\(X = (500 - 260)/(15 - 9) = 240 / 6 = \\mathbf{40}\\). Cost \\(Y = 500 + 9(40) = \\mathbf{\\$860}\\).',
        'كمية التعادل \\(X = 240/6 = \\mathbf{40}\\) قطعة، والتكلفة المشتركة \\(Y = 500 + 360 = \\mathbf{860}\\) دولاراً.',
        [['Compute fixed cost difference 500 - 260.', 'اطرح التكلفة الثابتة ٢٦٠ من ٥٠٠.'], ['Divide by variable margin difference 15 - 9.', 'اقسم على فرق المتغير ٦.'], ['Evaluate 500 + 9(40).', 'احسب التكلفة الكلية عند ٤٠.']]],
      ['Practice 6.3: A portfolio allocates \\(A\\) percent to Bonds (4% return) and \\(B\\) percent to Equities (10% return), with \\(A + B = 100\\) and blended return 7.6%. Choose \\((A, B)\\) from \\(\\{30, 40, 50, 60, 70\\}\\).', 'تمرين ٦.٣: محفظة توزع \\(A\\%\\) للسندات بعائد ٤٪ و\\(B\\%\\) للأسهم بعائد ١٠٪ ليصبح العائد الكلي ٧٫٦٪. اختر \\((A, B)\\) من \\(\\{30, 40, 50, 60, 70\\}\\).',
        'Seesaw distances from 7.6%: Bonds are 3.6 away, Equities are 2.4 away -> \\(A : B = 2.4 : 3.6 = 2 : 3\\). Splitting 100 gives <strong>\\(A = 40, B = 60\\)</strong>.',
        'نسبة الأرجوحة \\(2.4 : 3.6 = 2 : 3\\)، ومن الإجمالي ١٠٠ ينتج <strong>\\(A = 40, B = 60\\)</strong>.',
        [['Use A + B = 100.', 'استفد من أن المجموع ١٠٠.'], ['Compute distances |7.6 - 4| and |10 - 7.6|.', 'احسب البعدين عن ٧٫٦٪.'], ['Allocate in inverse ratio 2:3.', 'وزّع النسبة المئوية بنسبة ٢:٣.']]],
      ['Practice 6.4: From candidates \\(\\{5, 9, 11, 13, 16\\}\\), pick \\((X, Y)\\) such that \\(X^2 - Y^2 = 88\\).', 'تمرين ٦.٤: من القائمة \\(\\{5, 9, 11, 13, 16\\}\\) اختر \\((X, Y)\\) بحيث \\(X^2 - Y^2 = 88\\).',
        'Factor \\((X + Y)(X - Y) = 88\\). Testing candidate sums/differences gives \\(X = 13, Y = 9\\): \\(13^2 - 9^2 = 169 - 81 = \\mathbf{88}\\).',
        'بالتحليل \\((13+9)(13-9) = 22 \\times 4 = 88\\)، إذن الزوج الصحيح <strong>\\(X = 13, Y = 9\\)</strong>.',
        [['Factor X² - Y² = (X + Y)(X - Y).', 'حلل الفرق بين مربعين.'], ['Observe 22 × 4 = 88.', 'ابحث عن عاملين حاصل ضربهما ٨٨.'], ['Verify 13² - 9² = 169 - 81.', 'تأكد بحساب ١٦٩ ناقص ٨١.']]],
      ['Practice 6.5: A contractor produces \\(X\\) units at \\$18/unit revenue and \\$11/unit cost with \\$490 fixed overhead. Select break-even units \\(X\\) and profit \\(Y\\) at \\(X + 25\\) units from \\(\\{55, 70, 85, 140, 175, 210\\}\\).', 'تمرين ٦.٥: مصنع يبيع الوحدة بـ ١٨ دولاراً بتكلفة متغيرة ١١ دولاراً وتكلفة ثابتة ٤٩٠ دولاراً. اختر حجم التعادل \\(X\\) والربح \\(Y\\) عند إنتاج \\(X+25\\) وحدة من \\(\\{55, 70, 85, 140, 175, 210\\}\\).',
        'Unit margin \\(= 18 - 11 = \\$7\\). Break-even \\(X = 490 / 7 = \\mathbf{70}\\) units. Beyond break-even, 25 extra units generate profit \\(Y = 25 \\times 7 = \\mathbf{\\$175}\\).',
        'هامش الوحدة ٧ دولارات، فنقطة التعادل \\(490/7 = \\mathbf{70}\\) وحدة، والربح عند ٢٥ وحدة إضافية \\(25 \\times 7 = \\mathbf{175}\\) دولاراً.',
        [['Find contribution margin 18 - 11 = $7/unit.', 'اطرح ١١ من ١٨ لإيجاد هامش الوحدة.'], ['Divide 490 by 7 for X.', 'اقسم ٤٩٠ على ٧ لإيجاد X.'], ['Multiply 25 extra units by $7.', 'اضرب ٢٥ وحدة إضافية في ٧.']]],
      ['Practice 6.6: Two printers print 60 pages/min (Printer P) and \\(Q\\) pages/min together to finish 1,200 pages in 8 minutes. Select \\(Q\\) and the time \\(T\\) for Printer Q alone to print 1,200 pages from \\(\\{12, 13.3, 15, 75, 90\\}\\).', 'تمرين ٦.٦: تطبع الطابعة P بمعدل ٦٠ صفحة/دقيقة ومع الطابعة Q تنجزان ١٢٠٠ صفحة في ٨ دقائق. اختر معدل Q وزمن إنجازها ١٢٠٠ صفحة منفردة من \\(\\{12, 13.3, 15, 75, 90\\}\\).',
        'Combined rate \\(= 1200 / 8 = 150\\) pages/min, so \\(Q = 150 - 60 = \\mathbf{90}\\) pages/min. Alone time \\(T = 1200 / 90 = \\frac{40}{3} \\approx \\mathbf{13.3\\text{ min}}\\).',
        'المعدل المشترك ١٥٠ صفحة/دقيقة، فيكون معدل \\(Q = 150 - 60 = \\mathbf{90}\\)، وزمنها وحدها \\(1200/90 \\approx \\mathbf{13.3}\\) دقيقة.',
        [['Compute combined rate 1200 / 8.', 'اقسم ١٢٠٠ على ٨ لإيجاد المعدل المشترك.'], ['Subtract 60 to isolate Q.', 'اطرح ٦٠ لإيجاد معدل الطابعة الثانية.'], ['Divide 1200 by Q for standalone time.', 'اقسم ١٢٠٠ على معدل Q.']]],
    ],
    seeAlso: [
      { label: 'Multi-Source Reasoning — Dual-Tab Synthesis', chapterId: 'gmatdi-multi-source', trackId: 'gmatdi' },
      { label: 'Data Insights Structure & Strategy', chapterId: 'gmatdi-about', trackId: 'gmatdi' },
    ],
  },

  {
    id: 'gmatdi-multi-source',
    num: '7',
    titleEn: 'Multi-Source Reasoning — Dual-Tab Policy Synthesis, Break-Even & Discrepancy Checks',
    titleAr: 'الاستدلال متعدد المصادر — دمج السياسات عبر التبويبات وكشف التعارضات ونقاط التعادل',
    railEn: '7. Multi-Source Reasoning',
    railAr: '٧. الاستدلال متعدد المصادر',
    category: 'Data Insights · Multi-Source Reasoning',
    weight: '~12% of DI · Calc Allowed',
    topics: ['Multi-Tab Mapping', 'Exception & Override Clauses', 'Cross-Tab Quantitative Audits', 'Discrepancy Resolution'],
    domains: ['Multi-Source Reasoning'],
    texts: [
      b(
        '<p><strong>Anatomy of Multi-Source Reasoning (MSR) Clusters:</strong> An MSR case anchors 2 or 3 independent question prompts to a shared set of 2–3 clickable tabs (e.g., <em>Tab 1: Policy Memo</em>, <em>Tab 2: Pricing Schedule</em>, <em>Tab 3: Audit Exception Email</em>). Unlike Reading Comprehension, you do NOT need to memorize every cell or clause on first pass: build a 20-second <strong>mental tab map</strong> noting where rules, exceptions, and numbers reside, then cross-examine only the relevant tabs per question.</p>',
        '<p><strong>بنية مجموعات الاستدلال متعدد المصادر (MSR):</strong> تربط المجموعة الواحدة سؤالين أو ثلاثة أسئلة بـ ٢–٣ تبويبات (مذكرة سياسات، جدول أسعار، وبريد استثناءات). لا تحفظ كل رقم في القراءة الأولى؛ بل اصنع في ٢٠ ثانية <strong>خريطة تبويبات</strong> تحدد مكان القواعد والاستثناءات والجداول، ثم ارجع للتبويب المختص عند كل سؤال.</p>'
      ),
      b(
        '<p><strong>Exception Clauses, Overrides &amp; Threshold Discrepancies:</strong> GMAC writers deliberately plant critical eligibility overrides—such as <em>"unless scheduled maintenance was logged 48 hours prior"</em> or <em>"volume rebates apply only after the first 100 seats"</em>—in a secondary email tab that modifies a primary rule or rate table. Failing to merge the exception tab with the quantitative table turns an easy calculation into a trap answer.</p>',
        '<p><strong>بنود الاستثناء والتعديلات المتبادلة بين التبويبات:</strong> يضع واضعو الاختبار شروطاً معدِّلة مثل <em>«يُعفى التوقف المجدول المبلَّغ عنه قبل ٤٨ ساعة»</em> أو <em>«يسري الخصم على الشريحة فوق ١٠٠ وحدة فقط»</em> في تبويب ثانوي يعدّل أرقام الجدول الأول؛ وإغفال هذا التعديل يوقع في إجابات مضللة.</p>'
      ),
      b(
        '<p><strong>Three-Statement Yes/No &amp; Numerical Synthesis Prompts:</strong> Each MSR cluster usually pairs one qualitative inference/discrepancy question with one or two multi-statement Yes/No or quantitative synthesis questions. Verify every conditional branch step by step across tabs, watch for tier boundaries (\\(\\lt\\) vs \\(\\le\\)), and confirm whether quoted figures are per-unit, per-month, or annual.</p>',
        '<p><strong>دمج الاستدلال النوعي والحسابي في أسئلة MSR:</strong> تضم كل مجموعة مزيجاً من أسئلة كشف التناقض النصي وأسئلة نعم/لا الثلاثية والحسابات المدمجة. تحقق من الحدود الصارمة للشرائح ومن وحدة الزمن والقياس قبل تثبيت الناتج النهائي.</p>'
      ),
    ],
    callouts: {
      def: [
        '● The 20-Second Tab-Indexing Map',
        '● خريطة فهرسة التبويبات في ٢٠ ثانية',
        '<p>Before reading Question 1, scan every tab once to note three tags: <strong>Rules/Thresholds</strong> (usually Tab 1), <strong>Base Data/Tables</strong> (Tab 2), and <strong>Amendments/Exceptions</strong> (Tab 3). Never start calculating from Tab 2 before checking Tab 3 for price or threshold overrides.</p>',
        '<p>قبل قراءة السؤال الأول، افهرس التبويبات سريعاً لتحديد موقع: <strong>القواعد والحدود</strong>، <strong>البيانات والجداول</strong>، و<strong>التعديلات والاستثناءات</strong>. ولا تحسب من جدول الأسعار قبل التحقق من وجود استثناء في البريد الملحق.</p>',
      ],
      thm: [
        '📐 Piecewise Tiered Rebate & Exemption Theorem',
        '📐 نظرية الشرائح المتدرجة والإعفاءات في المصادر المتعددة',
        '<p>When an MSR discount specifies <em>"15% off units exceeding 200"</em> (marginal tier) versus <em>"15% off the entire order once volume \\(\\ge 200\\)"</em> (retroactive tier), compute carefully: marginal discount yields \\(200p + (Q - 200)(0.85p)\\), whereas retroactive discount yields \\(0.85Qp\\). Always verify which phrasing appears in the memo tab.</p>',
        '<p>ميّز بدقة بين الخصم الحدي (على الوحدات الزائدة فوق ٢٠٠ فقط) والخصم الرجعي (على كامل الفاتورة عند بلوغ ٢٠٠)، لأن الخلط بين الصياغتين يغير الفاتورة الإجمالية تغييراً كبيراً.</p>',
      ],
      tip: [
        '💡 Cross-Tab Scratchpad Ledger Format',
        '💡 تنظيم المسودة الجدولية لدمج التبويبات',
        '<p>Draw a 3-column scratchpad ledger when answering MSR invoice or SLA penalty questions: <em>Event / Order</em> | <em>Base Rule (Tab 1/2)</em> | <em>Override Check (Tab 3)</em>. Checking the override column before summing avoids missing exempt items.</p>',
        '<p>نظّم مسودتك في ثلاثة أعمدة: الحدث/الطلب | القاعدة الأساسية | فحص الاستثناء، لضمان عدم احتساب بنود معفاة أو إغفال تعديل طارئ.</p>',
      ],
      warn: [
        '⚠️ Unverified Assumption of Unstated Tab Consistency',
        '⚠️ فخ افتراض التطابق بين التبويبات دون تحقق',
        '<p>MSR tabs frequently contradict or qualify each other—an engineering report may claim "output rose across all lines" while Tab 2’s data table shows Line C declined by 4%. Always treat numerical tables as higher authority than optimistic executive summaries when evaluating discrepancy prompts.</p>',
        '<p>كثيراً ما تكشف جداول البيانات استثناءً أو تراجعاً جزئياً يناقض عبارة متفائلة في مذكرة تنفيذية؛ اعتمد دائماً الأرقام الفعلية في الجدول عند أسئلة كشف التناقض.</p>',
      ],
      pf: [
        '◆ Proof: Break-Even Switch Across Modified Policy Tabs',
        '◆ إثبات تغير نقطة التعادل بعد تعديل أحد التبويبات',
        '<p>If Tab 1 cuts a plan’s fixed fee by 20% (from \\(F\\) to \\(0.8F\\)) while Tab 2 holds unit rates constant, the break-even threshold against a competitor shifts strictly downward in exact proportion to \\(\\Delta F / (v_2 - v_1)\\).</p>',
        '<p>عندما يخفض التبويب الأول الرسم الثابت بنسبة ٢٠٪ مع ثبات الأسعار المتغيرة في الجدول، تنخفض نقطة التعادل طردياً مع فارق التكلفة الثابتة الجديد.</p>',
      ],
    },
    fig1: {
      type: 'grouped_bar',
      title: 'MSR Audit: Pre-Override vs. Post-Override SLA Penalties ($)',
      categories: ['Outage A (25m)', 'Outage B (45m, Maint)', 'Outage C (70m)', 'Outage D (40m)'],
      series: [
        { name: 'Base Table Fee ($)', values: [0, 250, 500, 250] },
        { name: 'Net After Tab-2 Exemption ($)', values: [0, 0, 500, 250] },
      ],
    },
    fig1CapEn: 'Cross-referencing Tab 1 (base penalty schedule) with Tab 2 (scheduled maintenance exemption on Outage B) lowers total net penalty from $1,000 to $750.',
    fig1CapAr: 'دمج جدول الغرامات مع استثناء الصيانة المجدولة للانقطاع ب يخفض الغرامة الصافية المستحقة من ١٠٠٠ إلى ٧٥٠ دولاراً.',
    fig2: {
      type: 'multi_line',
      title: 'Two-Vendor MSR Total Cost Before vs. After 20% Fixed-Fee Cut',
      categories: ['20 units', '40 units', '60 units', '80 units'],
      series: [
        { name: 'Plan A Old ($)', values: [600, 700, 800, 900] },
        { name: 'Plan A Revised ($)', values: [500, 600, 700, 800] },
        { name: 'Plan B ($)', values: [420, 620, 820, 1020] },
      ],
    },
    fig2CapEn: 'Applying Tab 1’s 20% fixed-fee discount drops Plan A’s break-even crossing against Plan B from 55 units down to 35 units.',
    fig2CapAr: 'تطبيق خصم ٢٠٪ على الرسم الثابت في التبويب الأول يحرك نقطة التعادل مع الخطة ب من ٥٥ وحدة إلى ٣٥ وحدة.',
    explorer: makeExp(
      'gmatdiMsrCanvas',
      '⊙ Explorer · Multi-Source Policy Override & Tiered Cost Simulator',
      '⊙ مستكشف · دمج خصم السياسات وتجاوز الشرائح في المصادر المتعددة',
      'Interactive Multi-Source Reasoning tiered discount and tab override simulator',
      'مستكشف تفاعلي لدمج القواعد عبر التبويبات وتطبيق الشرائح الحدية والرجعية',
      'Order volume, tab override toggle effect, base cost, and net invoice',
      'جدول حجم الطلب وتأثير تعديل التبويب والتكلفة الأساسية والصافية',
      'MSR Invoice Metric', 'مقياس الفاتورة', 'Computed Figure', 'القيمة الناتجة',
      [
        ctrlSlider('gmatdiMsrVol', 'Order Volume <b>\\(Q =\\)</b>', 'حجم الطلب <b>\\(Q =\\)</b>', 100, 300, 220, 20, 'gmatdiMsrVolV', '220', 'Order volume in units', 'عدد الوحدات المطلوبة'),
        ctrlSlider('gmatdiMsrDisc', 'Tab-2 Discount <b>\\(d =\\)</b>', 'خصم التبويب الثاني <b>\\(d =\\)</b>', 0, 25, 15, 5, 'gmatdiMsrDiscV', '15%', 'Discount percent above threshold 200', 'نسبة الخصم فوق عتبة ٢٠٠'),
      ],
      [
        { id: 'gmatdiMsrBase', label: b('Base Invoice ($20/u)', 'الفاتورة الأساسية'), colorClass: 'indigo', value: '$4,400' },
        { id: 'gmatdiMsrMarg', label: b('Marginal Tier Net', 'صافي الشريحة الحدية'), colorClass: 'amber', value: '$4,340' },
        { id: 'gmatdiMsrRetro', label: b('Retroactive Net', 'صافي الخصم الشامل'), value: '$3,740' },
      ],
      'Contrast Marginal Tier (discount only on units > 200) vs Retroactive Discount (discount on all Q units once Q >= 200)—a classic MSR memo discrepancy.',
      'قارن الخصم الحدي (على الوحدات فوق ٢٠٠ فقط) بالخصم الشامل على الفاتورة كلها بمجرد بلوغ ٢٠٠، وهو أحد أشهر فروق الصياغة في المصادر المتعددة.'
    ),
    tableCapEn: 'Multi-Source Reasoning — Cross-Tab Synthesis Audit Matrix',
    tableCapAr: 'مصفوفة التدقيق والربط بين التبويبات في أسئلة الاستدلال متعدد المصادر',
    tableHeaders: [['Question Task', 'مهمة السؤال'], ['Tabs Required', 'التبويبات المطلوبة'], ['Critical Pitfall to Avoid', 'الفخ الواجب تجنبه']],
    tableRows: [
      [['SLA / Penalty Audit', 'تدقيق الغرامات والخدمة'], ['Policy Rules + Incident Log + Exemptions', 'لائحة الغرامات + سجل الحوادث + الإعفاءات'], ['Charging fees on pre-approved maintenance', 'فرض غرامات على الصيانة المجدولة المعفاة']],
      [['Revised Break-Even', 'نقطة التعادل المعدلة'], ['Amendment Memo + Pricing Schedule', 'مذكرة التعديل + جدول الأسعار'], ['Calculating break-even with outdated fixed fee', 'استخدام الرسم الثابت القديم قبل الخصم']],
      [['Statement Discrepancy', 'كشف التعارض بين المصادر'], ['Executive Summary + Quantitative Table', 'الملخص النصي + جدول الأرقام'], ['Missing one counter-row contradicting "all/always"', 'إغفال صف واحد يكسر تعميم المذكرة النصية']],
      [['Eligibility Qualification', 'استيفاء شروط الأهلية'], ['Criteria Tab + Applicant Profile Table', 'شروط التأهل + جدول بيانات المتقدمين'], ['Confusing AND (all) vs OR (at least one)', 'الخلط بين اشتراط جميع البنود أو أحدها فقط']],
    ],
    cardsHeading: 'Multi-Source Reasoning — Flashcards',
    cards: [
      ['20-Second Tab Indexing', 'فهرسة التبويبات في ٢٠ ثانية', 'Map what each tab holds (Rules vs Numbers vs Exceptions) before solving Question 1.', 'ارسم خريطة سريعة لمحتوى كل تبويب (قواعد، أرقام، استثناءات) قبل البدء بحل أي سؤال.'],
      ['Exception Tab Override Priority', 'أولوية تبويب الاستثناء والتعديل', 'Always check secondary email or footnote tabs for discounts, exemptions, or cutoffs before summing.', 'افحص دائماً تبويبات البريد والتنبيهات الفرعية بحثاً عن إعفاءات أو تعديلات قبل أي جمع.'],
      ['Marginal vs Retroactive Tier', 'الخصم الحدي مقابل الخصم الشامل', 'Verify whether a discount applies only to units ABOVE the cutoff or to the ENTIRE order.', 'تحقق من صياغة الشرط: هل يطبق الخصم على الوحدات الزائدة فقط أم على كامل الطلبية؟'],
      ['Numbers Override Prose Claims', 'أولوية الأرقام على التعميمات النصية', 'When a memo claims uniform growth across all units, check every table row for single exceptions.', 'عند ادعاء المذكرة نمواً شاملاً لكل الفروع، افحص كل صف في الجدول بحثاً عن استثناء واحد.'],
      ['AND vs OR Qualification Gate', 'بوابة الشروط المقترنة والبديلة', 'Track whether eligibility demands ALL listed conditions (AND) or ANY two of three (OR).', 'تحقق مما إذا كانت الأهلية تتطلب استيفاء جميع الشروط معاً أم توفر عدد محدد منها.'],
      ['Independent Yes/No Verification', 'التحقق المستقل لعبارات نعم/لا', 'Treat each of the 3 Yes/No prompts as a separate cross-tab query with zero partial credit.', 'تعامل مع كل عبارة نعم/لا كتحقق مستقل تماماً عبر التبويبات لضمان صحة الثلاث معاً.'],
    ],
    workedExamples: [
      ['Worked Example 7.1 — SLA Penalty with Maintenance Exemption', 'مثال محلول ٧.١ — حساب غرامة انقطاع الخدمة مع الإعفاء',
        '[Tab 1 — SLA Policy]: Unscheduled outages lasting 31–60 min incur \\$300; those over 60 min incur \\$650; scheduled maintenance is exempt. [Tab 2 — Incident Log]: May 4 (42 min, unscheduled), May 11 (75 min, scheduled maintenance), May 19 (68 min, unscheduled), May 26 (25 min, unscheduled). Compute May total SLA penalties.',
        '[التبويب ١ — السياسة]: التوقف غير المجدول بين ٣١–٦٠ دقيقة غرامته ٣٠٠ دولار وفوق ٦٠ دقيقة ٦٥٠ دولاراً، وتُعفى الصيانة المجدولة. [التبويب ٢ — السجل]: ٤ مايو (٤٢ دقيقة غير مجدول)، ١١ مايو (٧٥ دقيقة صيانة مجدولة)، ١٩ مايو (٦٨ دقيقة غير مجدول)، ٢٦ مايو (٢٥ دقيقة غير مجدول). احسب إجمالي غرامات مايو.',
        'Evaluate row by row: May 4 -> \\$300; May 11 -> \\$0 (exempt scheduled maintenance!); May 19 -> \\$650; May 26 -> \\$0 (under 31 min). Total penalty = \\(300 + 650 = \\mathbf{\\$950}\\).',
        'صفاً بصف: ٤ مايو (٣٠٠)، ١١ مايو (صفر للإعفاء)، ١٩ مايو (٦٥٠)، ٢٦ مايو (صفر لأنها أقل من ٣١ دقيقة)؛ المجموع <strong>٩٥٠ دولاراً</strong>.'],
      ['Worked Example 7.2 — Updated Fixed-Fee Break-Even Across Two Tabs', 'مثال محلول ٧.٢ — نقطة التعادل بعد تعديل الرسم الثابت',
        '[Tab 1 — Memo]: Effective next quarter, Tier A cuts its monthly base fee by 25% while keeping unit fees fixed. [Tab 2 — Rate Table]: Tier A current base = \\$800, unit = \\$10; Tier B base = \\$300, unit = \\$16. At how many monthly units will revised Tier A tie Tier B?',
        '[التبويب ١]: تخفض الفئة أ رسمها الثابت بنسبة ٢٥٪ مع ثبات سعر الوحدة. [التبويب ٢]: الفئة أ حالياً (ثابت ٨٠٠ + ١٠ للوحدة)، الفئة ب (ثابت ٣٠٠ + ١٦ للوحدة). عند كم وحدة تتعادل الخطتان بعد التعديل؟',
        'Revised Tier A fixed fee \\(= 0.75 \\times 800 = \\$600\\). Solving \\(600 + 10q = 300 + 16q \\implies 300 = 6q \\implies \\mathbf{q = 50\\text{ units}}\\).',
        'الرسم الثابت المعدل للفئة أ \\(0.75 \\times 800 = 600\\) دولاراً؛ بحل \\(600+10q = 300+16q\\) تنتج نقطة التعادل <strong>٥٠ وحدة</strong>.'],
      ['Worked Example 7.3 — Marginal Tier Discount Verification', 'مثال محلول ٧.٣ — حساب فاتورة الشريحة الحدية فوق العتبة',
        '[Tab 1 — Terms]: Units cost \\$40 each for the first 100 units; any units beyond 100 receive a 20% discount. [Tab 2 — Requisition]: Department requests 145 units. Compute total invoice.',
        '[التبويب ١]: سعر الوحدة ٤٠ دولاراً لأول ١٠٠ وحدة، وتحصل الوحدات الزائدة فوق ١٠٠ على خصم ٢٠٪. [التبويب ٢]: طُلب ١٤٥ وحدة. احسب إجمالي الفاتورة.',
        'First 100 units: \\(100 \\times 40 = \\$4,000\\). Excess 45 units at discounted price \\(40 \\times 0.80 = \\$32\\): \\(45 \\times 32 = \\$1,440\\). Total invoice = \\(4000 + 1440 = \\mathbf{\\$5,440}\\).',
        'أول ١٠٠ وحدة بـ ٤٠٠٠ دولار، والـ ٤٥ وحدة الزائدة بسعر ٣٢ دولاراً = ١٤٤٠ دولاراً؛ الإجمالي <strong>٥٬٤٤٠ دولاراً</strong>.'],
      ['Worked Example 7.4 — Multi-Tab Discrepancy Detection', 'مثال محلول ٧.٤ — كشف التعارض بين المذكرة والبيانات',
        '[Tab 1 — Director Note]: "Every regional hub met our 90% on-time target and trimmed unit costs below \\$15." [Tab 2 — Metrics Table]: North (94%, \\$13.50), Central (91%, \\$14.80), South (89%, \\$14.20), West (92%, \\$15.40). How many hubs satisfy BOTH director claims?',
        '[التبويب ١ — مذكرة المدير]: حقق كل مركز هدف ٩٠٪ التزاماً وخفّض التكلفة دون ١٥ دولاراً. [التبويب ٢ — الجدول]: الشمال (٩٤٪، ١٣٫٥٠)، الوسط (٩١٪، ١٤٫٨٠)، الجنوب (٨٩٪، ١٤٫٢٠)، الغرب (٩٢٪، ١٥٫٤٠). كم مركزاً حقق الشرطين معاً؟',
        'South fails the 90% on-time target (89% < 90%); West fails the under-\\$15 cost cap (\\$15.40 > \\$15). Only <strong>2 hubs (North and Central)</strong> satisfy both claims.',
        'الجنوب أخفق في شرط ٩٠٪ (٨٩٪) والغرب تجاوز سقف ١٥ دولاراً (١٥٫٤٠)، إذن حقق الشرطين <strong>مركزان فقط (الشمال والوسط)</strong>.'],
      ['Worked Example 7.5 — Two-Criteria Eligibility Matrix Audit', 'مثال محلول ٧.٥ — تدقيق أهلية الترقية عبر جدول ومعيارين',
        '[Tab 1 — Policy]: Grants require BOTH Impact Score \\(\\ge 85\\) AND Budget Share \\(\\le 30\\%\\), OR an Emergency Waiver from Tab 2. [Tab 2 — Applications]: P1 (88, 28%, No Waiver), P2 (82, 24%, Waiver Granted), P3 (91, 34%, No Waiver), P4 (85, 30%, No Waiver). Which projects qualify?',
        '[التبويب ١]: تُمنح المنحة عند تحقق معامل الأثر \\(\\ge 85\\) وحصة الميزانية \\(\\le 30\\%\\) معاً، أو وجود استثناء طارئ من التبويب ٢. [التبويب ٢]: P1 (٨٨، ٢٨٪، بلا استثناء)، P2 (٨٢، ٢٤٪، باستثناء)، P3 (٩١، ٣٤٪، بلا استثناء)، P4 (٨٥، ٣٠٪، بلا استثناء). أي المشاريع تتأهل؟',
        'P1 meets both thresholds; P2 qualifies via Tab 2 Emergency Waiver; P3 fails Budget Share (34% > 30%) with no waiver; P4 meets exact boundary thresholds (85 and 30%). Thus <strong>P1, P2, and P4</strong> qualify (3 projects).',
        'يتأهل P1 و P4 باستيفاء الحدين الصريحين (بما في ذلك المساواة)، ويتأهل P2 بالاستثناء الطارئ، ويُستبعد P3؛ إذن تتأهل <strong>٣ مشاريع (P1 و P2 و P4)</strong>.'],
    ],
    practiceProblems: [
      ['Practice 7.1: Tab 1 sets a \\$200 rush surcharge unless order lead time is at least 5 business days. Tab 2 logs 3 orders with lead times of 3, 5, and 6 business days. What total rush surcharges apply?', 'تمرين ٧.١: يفرض التبويب ١ رسم استعجال ٢٠٠ دولار ما لم تكن مدة التوريد ٥ أيام عمل على الأقل. سجل التبويب ٢ ثلاثة طلبات بمدد ٣ و٥ و٦ أيام. ما إجمالي رسوم الاستعجال؟',
        'Orders with 5 and 6 days meet "at least 5 days" (exempt). Only the 3-day order incurs the surcharge -> total = <strong>\\$200</strong>.',
        'الطلبان بـ ٥ و٦ أيام يستوفيان شرط ٥ أيام على الأقل، بينما ينطبق الرسم على طلب الـ ٣ أيام فقط بإجمالي <strong>٢٠٠ دولار</strong>.',
        [['Read "at least 5 business days" carefully (includes 5).', 'لاحظ أن «٥ أيام على الأقل» يشمل ٥ أيام.'], ['Check which of {3, 5, 6} falls below 5.', 'حدّد أي القيم تقل عن ٥.'], ['Count how many surcharges apply.', 'احسب عدد الطلبات الخاضعة للرسم.']]],
      ['Practice 7.2: Tab 1 offers 12% off orders of \\(\\ge 150\\) units across the ENTIRE order. Tab 2 prices units at \\$25. Compare the cost of buying 145 units vs 150 units.', 'تمرين ٧.٢: يمنح التبويب ١ خصماً ١٢٪ على كامل الفاتورة للطلبات من ١٥٠ وحدة فأكثر، وسعر الوحدة ٢٥ دولاراً في التبويب ٢. قارن تكلفة شراء ١٤٥ وحدة مقابل ١٥٠ وحدة.',
        '145 units (no discount): \\(145 \\times 25 = \\$3,625\\). 150 units (12% off): \\(150 \\times 25 \\times 0.88 = 150 \\times 22 = \\mathbf{\\$3,300}\\). Buying 150 costs \\$325 LESS!',
        'تكلفة ١٤٥ وحدة ٣٬٦٢٥ دولاراً دون خصم، بينما ١٥٠ وحدة بالخصم الشامل ١٢٪ تكلف ٣٬٣٠٠ دولاراً أي أرخص بمقدار <strong>٣٢٥ دولاراً</strong>.',
        [['Multiply 145 × 25 with no discount.', 'احسب تكلفة ١٤٥ وحدة دون خصم.'], ['Apply 0.88 multiplier to 150 × 25.', 'اضرب ١٥٠ × ٢٥ في ٠٫٨٨.'], ['Subtract the two totals.', 'اطرح التكلفة الأقل من الأعلى.']]],
      ['Practice 7.3: Tab 1 states Vendor X’s annual maintenance equals 15% of hardware purchase price. Tab 2 lists Purchase = \\$12,000, and Tab 3 notes a 10% loyalty rebate on Year-1 maintenance only. Compute Year-1 net maintenance.', 'تمرين ٧.٣: ينص التبويب ١ على أن الصيانة السنوية ١٥٪ من سعر شراء الأجهزة. السعر ١٢٬٠٠٠ دولار في التبويب ٢، ويمنح التبويب ٣ خصم ولاء ١٠٪ على صيانة السنة الأولى فقط. احسب صافي صيانة السنة الأولى.',
        'Base maintenance \\(= 0.15 \\times 12{,}000 = \\$1,800\\). Applying Tab 3’s 10% rebate leaves \\(1800 \\times 0.90 = \\mathbf{\\$1,620}\\).',
        'الصيانة الأساسية \\(15\\% \\times 12000 = 1800\\) دولار، وبعد خصم ١٠٪ يصبح الصافي <strong>١٬٦٢٠ دولاراً</strong>.',
        [['Compute 15% of $12,000.', 'احسب ١٥٪ من ١٢٬٠٠٠.'], ['Multiply base maintenance by 0.90 for the 10% rebate.', 'اضرب في ٠٫٩٠ لتطبيق خصم الولاء ١٠٪.'], ['Check arithmetic: 1800 - 180.', 'اطرح ١٨٠ من ١٨٠٠.']]],
      ['Practice 7.4: Tab 1 (Memo) claims "Customer complaints fell every month in Q2." Tab 2 (Table) records Apr = 42, May = 42, Jun = 31. Is the memo strictly supported?', 'تمرين ٧.٤: تدّعي المذكرة أن شكاوى العملاء انخفضت في كل شهر من الربع الثاني، بينما يسجل الجدول: أبريل ٤٢، مايو ٤٢، يونيو ٣١. هل تدعم البيانات ادعاء المذكرة؟',
        'No! From April to May, complaints remained flat (42 to 42), failing "fell every month" strictly. Answer: <strong>Not Supported (No)</strong>.',
        'لا؛ بين أبريل ومايو ظلت الشكاوى ثابتة عند ٤٢ دون انخفاض، فلا يتحقق التناقص في كل شهر؛ إذن العبارة <strong>غير مدعومة (لا)</strong>.',
        [['Check April -> May change (42 -> 42).', 'افحص التغير بين أبريل ومايو.'], ['Contrast "did not rise" against "fell every month".', 'ميّز بين الثبات والانخفاض الفعلي.'], ['Reject unsupported strict phrasing.', 'ارفض الادعاء غير المدعوم حرفياً.']]],
      ['Practice 7.5: Tab 1 sets Courier Fee = \\$18 + \\$1.50/kg; Tab 2 notes parcels over 20 kg incur an additional flat \\$10 heavy-handling fee. Compute total fee for a 24 kg parcel.', 'تمرين ٧.٥: تعرفة الشحن ١٨ دولاراً + ١٫٥٠/كجم في التبويب ١، ويضيف التبويب ٢ رسماً ثابتاً قدره ١٠ دولارات للطرود فوق ٢٠ كجم. احسب التكلفة الكلية لطرد وزنه ٢٤ كجم.',
        'Base fee \\(= 18 + 1.50(24) = 18 + 36 = \\$54\\). Adding Tab 2’s \\$10 heavy-handling fee gives \\(54 + 10 = \\mathbf{\\$64}\\).',
        'التكلفة الأساسية \\(18 + 1.5(24) = 54\\) دولاراً، وبإضافة رسم الـ ١٠ دولارات للوزن الزائد يصبح الإجمالي <strong>٦٤ دولاراً</strong>.',
        [['Compute 18 + 1.5(24).', 'احسب التكلفة الأساسية.'], ['Verify 24 kg > 20 kg triggers Tab 2 fee.', 'تأكد من انطباق شرط الوزن فوق ٢٠ كجم.'], ['Add $10 flat fee.', 'أضف ١٠ دولارات.']]],
      ['Practice 7.6: Tab 1 states a bonus pool pays \\$400 per completed milestone, capped at \\$2,000. Tab 2 shows Team K completed 6 milestones, while Team M completed 4. Find the difference in bonus payout between Team K and Team M.', 'تمرين ٧.٦: يمنح التبويب ١ مكافأة ٤٠٠ دولار لكل معلم منجز بسقف أقصى ٢٬٠٠٠ دولار. أنجز الفريق K ٦ معالم والفريق M ٤ معالم. ما الفرق بين مكافأتيهما؟',
        'Team K hits the \\$2,000 cap (6 × 400 = 2,400 capped at \\$2,000). Team M earns \\(4 \\times 400 = \\$1,600\\). Difference = \\(2000 - 1600 = \\mathbf{\\$400}\\).',
        'يبلغ الفريق K السقف الأقصى ٢٠٠٠ دولار، بينما ينال الفريق M ١٦٠٠ دولار، فالفرق بينهما <strong>٤٠٠ دولار</strong> فقط وليس ٨٠٠.',
        [['Compute uncapped amounts: 2,400 vs 1,600.', 'احسب المبلغين قبل تطبيق السقف.'], ['Apply the $2,000 ceiling to Team K.', 'طبق سقف الـ ٢٠٠٠ دولار على الفريق الأول.'], ['Subtract 1,600 from 2,000.', 'اطرح ١٦٠٠ من ٢٠٠٠.']]],
    ],
    seeAlso: [
      { label: 'DI Structure & Calculator Strategy', chapterId: 'gmatdi-about', trackId: 'gmatdi' },
      { label: 'Table Analysis — Sortable Analytics', chapterId: 'gmatdi-table-analysis', trackId: 'gmatdi' },
    ],
  }
);

// ── GMATDI 50-Item Practice Set (>= 20 figures, >= 165 char EN solutions, 0 repeats) ──
const GMATDI_PS_RAW = [
  {
    diff: 'Basic',
    qEn: 'Based on the Data Insights pacing schedule bar chart below, how many total seconds are budgeted for the 14 non-DS interactive items (6 Table/Graph + 8 TPA/MSR) at 135 s/Q vs 160 s/Q?',
    qAr: 'اعتماداً على مخطط زمن تحليل البيانات أدناه، ما إجمالي الثواني المخصصة للأسئلة الـ ١٤ التفاعلية (٦ جداول/رسوم بمعدل ١٣٥ ثانية + ٨ أسئلة TPA/MSR بمعدل ١٦٠ ثانية)؟',
    solEn: 'Multiply each non-DS format count by its target pace from the chart: 6 Table/Graphics items at 135 seconds consume 6 × 135 = 810 seconds, and 8 TPA/MSR items at 160 seconds consume 8 × 160 = 1,280 seconds. Summing yields 810 + 1,280 = 2,090 seconds (34 min 50 s), leaving 610 seconds (~102 s/Q) for the 6 Data Sufficiency items. <strong>Final Answer: 2,090 seconds</strong>.',
    solAr: 'بضرب عدد كل صيغة في زمنها: \\(6 \\times 135 = 810\\) ثانية للجداول والرسوم و \\(8 \\times 160 = 1280\\) ثانية لصيغتي TPA و MSR، فيكون المجموع <strong>٢٬٠٩٠ ثانية</strong>.',
    fig: { type: 'bars', title: 'DI Non-DS Pacing Budget (Seconds/Question)', xlabel: 'Format', ylabel: 'Target Time (s)', bars: [{ label: 'DS (6 Qs)', value: 102 }, { label: 'TA/GI (6 Qs)', value: 135 }, { label: 'TPA/MSR (8 Qs)', value: 160, highlight: true }] },
  },
  {
    diff: 'Basic',
    qEn: 'In a GMAT Focus section score comparison bar chart showing Quant = 82, Verbal = 80, and DI = 78, compute the approximate 205–805 Composite Total Score using \\(205 + \\frac{600}{90}(Q + V + D - 180)\\) rounded to the nearest number ending in 5.',
    qAr: 'يعرض مخطط الأعمدة درجات الكمي ٨٢، واللفظي ٨٠، وتحليل البيانات ٧٨. احسب الدرجة الكلية التقريبية على مقياس ٢٠٥–٨٠٥ مقربة لأقرب عدد آحاده ٥.',
    solEn: 'Sum the three section scores from the bars: 82 + 80 + 78 = 240. Subtract baseline 180 to get +60 points above minimum. Multiplying by 600/90 gives 60 × 20/3 = 400. Adding to base 205 yields 205 + 400 = 605 exactly (already ending in 5). <strong>Final Answer: 605</strong>.',
    solAr: 'مجموع الأقسام \\(82 + 80 + 78 = 240\\)، والفارق فوق ١٨٠ هو ٦٠ نقطة؛ وبالتحويل \\(205 + 60 \\times \\frac{600}{90} = \\mathbf{605}\\).',
    fig: { type: 'bars', title: 'Candidate Focus Profile (82 / 80 / 78)', xlabel: 'Section', ylabel: 'Scaled Score', bars: [{ label: 'Quant', value: 82 }, { label: 'Verbal', value: 80 }, { label: 'Data Insights', value: 78, highlight: true }] },
  },
  {
    diff: 'Basic',
    qEn: 'DS — What is the value of \\(5u - 3v\\)?<br>(1) \\(15u - 9v = 72\\)<br>(2) \\(u + v = 10\\)',
    qAr: 'كفاية البيانات — ما قيمة \\(5u - 3v\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) 15u - 9v = 72<br>(2) u + v = 10</div>',
    solEn: 'Dividing Statement (1) by 3 isolates the exact target expression: 5u - 3v = 24 uniquely, regardless of individual u and v values. Statement (2) leaves infinitely many pairs with varying values of 5u - 3v (e.g., (10, 0) gives 50 while (5, 5) gives 10). Therefore <strong>Statement (1) ALONE is sufficient</strong>.',
    solAr: 'بقسمة العبارة (١) على ٣ ينتج \\(5u - 3v = 24\\) مباشرة بقيمة وحيدة، بينما لا تحدد العبارة (٢) الفرق المطلوب؛ إذن <strong>العبارة (١) وحدها كافية</strong>.',
  },
  {
    diff: 'Basic',
    qEn: 'DS — If \\(x\\) is a positive integer, is \\(x\\) divisible by 18?<br>(1) \\(x\\) is divisible by 6.<br>(2) \\(x\\) is divisible by 9.',
    qAr: 'كفاية البيانات — إذا كان \\(x\\) صحيحاً موجباً، فهل يقبل القسمة على ١٨؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) x is divisible by 6.<br>(2) x is divisible by 9.</div>',
    solEn: 'Statement (1) allows x = 6 (No) and x = 18 (Yes). Statement (2) allows x = 9 (No) and x = 18 (Yes). Combining both statements guarantees divisibility by lcm(6, 9) = 18, forcing the answer Always Yes! Therefore <strong>BOTH statements TOGETHER are sufficient</strong>.',
    solAr: 'كل عبارة منفردة تسمح بأمثلة تقبل وأخرى لا تقبل على ١٨، بينما اجتماعهما يضمن القسمة على \\(\\operatorname{lcm}(6,9)=18\\) دائماً؛ إذن <strong>العبارتان معاً كافيتان</strong>.',
  },
  {
    diff: 'Basic',
    qEn: 'DS — Based on the two-way staff table below showing Senior vs Junior roles across Audit and Tax, what fraction of ALL staff work in Audit?<br>(1) Total Senior staff equal 40.<br>(2) There are 12 Junior Audit staff and 18 Junior Tax staff.',
    qAr: 'كفاية البيانات — اعتماداً على جدول الموظفين الثنائي أدناه، ما الكسر الذي يمثل جميع العاملين في قسم التدقيق؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) Total Senior staff equal 40.<br>(2) There are 12 Junior Audit staff and 18 Junior Tax staff.</div>',
    solEn: 'From the two-way table, Senior Audit = 24 and Senior Tax = 16 (totaling 40, so Statement (1) repeats known table data and adds no Junior counts). Statement (2) fills in Junior Audit = 12 and Junior Tax = 18, giving Audit total 24 + 12 = 36 out of 40 + 30 = 70 staff (36/70 = 18/35). Therefore <strong>Statement (2) ALONE is sufficient</strong>.',
    solAr: 'العبارة (١) تكرر مجموع الصف الأول (٢٤ + ١٦ = ٤٠)، بينما العبارة (٢) تكمل خانتي المبتدئين (١٢ و١٨) فتحدد الكسر الكلي ٣٦/٧٠؛ إذن <strong>العبارة (٢) وحدها كافية</strong>.',
    fig: { type: 'two_way_table', caption: 'Firm Staffing by Track and Rank', corner: 'Rank', rows: ['Senior', 'Junior'], cols: ['Audit', 'Tax'], data: [['24', '16'], ['x', 'y']] },
  },
  {
    diff: 'Basic',
    qEn: 'Using the quarterly shipments bar chart below (Q1=25, Q2=35, Q3=40, Q4=60 in thousands), find the exact percent of annual shipments delivered in Q4.',
    qAr: 'باستخدام مخطط أعمدة الشحنات الربعية أدناه (بالألف: ٢٥، ٣٥، ٤٠، ٦٠)، احسب النسبة المئوية الدقيقة لشحنات الربع الرابع من الإجمالي السنوي.',
    solEn: 'Read quarterly bars from the chart: 25 + 35 + 40 + 60 = 160 thousand total shipments across the year. Q4 accounts for 60 thousand, so the annual percentage share equals (60 / 160) × 100% = (3 / 8) × 100% = 37.5%. <strong>Final Answer: 37.5%</strong>.',
    solAr: 'إجمالي الشحنات السنوية \\(25 + 35 + 40 + 60 = 160\\) ألفاً، وحصة الربع الرابع \\(60 / 160 = 3/8 = \\mathbf{37.5\\%}\\).',
    fig: { type: 'bars', title: 'Quarterly Shipments (000s)', xlabel: 'Quarter', ylabel: 'Units (000s)', bars: [{ label: 'Q1', value: 25 }, { label: 'Q2', value: 35 }, { label: 'Q3', value: 40 }, { label: 'Q4', value: 60, highlight: true }] },
  },
  {
    diff: 'Basic',
    qEn: 'Using the five-supplier table below, sort mentally by Lead Time and calculate the median Defect Rate (%) among the three suppliers with Lead Time at most 6 days.',
    qAr: 'من جدول الموردين الخمسة أدناه، احسب وسيط نسبة العيوب للموردين الثلاثة الذين لا تتجاوز مدة توريدهم ٦ أيام.',
    solEn: 'Filter rows in the table with Lead Time ≤ 6 days: Vendor A (4d, 1.8%), Vendor C (6d, 1.2%), and Vendor E (5d, 2.5%), while Vendors B (8d) and D (9d) are excluded. Sorting the three qualifying defect rates gives 1.2%, 1.8%, 2.5%, placing the median cleanly at 1.8%. <strong>Final Answer: 1.8%</strong>.',
    solAr: 'الموردون بمدة لا تتجاوز ٦ أيام هم A (١٫٨٪) و C (١٫٢٪) و E (٢٫٥٪)؛ وبترتيبها يكون الوسيط <strong>١٫٨٪</strong>.',
    fig: { type: 'table', caption: 'Supplier Lead Time & Defect Audit', headers: ['Vendor', 'Lead (d)', 'Defect (%)'], rows: [['Vendor A', '4', '1.8'], ['Vendor B', '8', '0.9'], ['Vendor C', '6', '1.2'], ['Vendor D', '9', '1.4'], ['Vendor E', '5', '2.5']] },
  },
  {
    diff: 'Basic',
    qEn: 'On the scatterplot below with regression line \\(\\hat{y} = 3x + 10\\), determine the residual for the highlighted observation at \\(x = 12\\), where observed \\(y = 51\\).',
    qAr: 'في مخطط الانتشار أدناه بخط اتجاه \\(\\hat{y} = 3x + 10\\)، احسب الباقي العمودي للنقطة المرصودة \\((12, 51)\\).',
    solEn: 'Evaluate the trend line prediction at x = 12: ŷ(12) = 3(12) + 10 = 36 + 10 = 46. Compute residual as observed minus predicted: y - ŷ = 51 - 46 = +5. Because the observed point lies above the trend line, the residual is strictly positive (+5). <strong>Final Answer: +5</strong>.',
    solAr: 'القيمة المتوقعة عند \\(x = 12\\) هي \\(3(12)+10 = 46\\)، فيكون الباقي \\(51 - 46 = \\mathbf{+5}\\).',
    fig: { type: 'scatter', title: 'Output vs Hours with Trend y = 3x + 10', xlabel: 'Hours (x)', ylabel: 'Output (y)', pts: [[4, 20], [8, 36], [12, 51], [16, 56], [20, 72]], line: { m: 3, b: 10 } },
  },
  {
    diff: 'Basic',
    qEn: 'In the Venn diagram below of 200 analysts, 115 know R, 95 know Tableau, and 35 know both. How many analysts know NEITHER R nor Tableau?',
    qAr: 'في مخطط فن أدناه لـ ٢٠٠ محلل، يتقن ١١٥ لغة R و٩٥ برنامج Tableau و٣٥ كليهما. كم محللاً لا يتقن أياً منهما؟',
    solEn: 'Apply two-set inclusion-exclusion on the Venn universe U = 200: Union = 115 + 95 - 35 = 175 analysts knowing at least one tool. Subtracting from 200 gives Neither = 200 - 175 = 25 analysts (equivalently Only R = 80, Only Tableau = 60, Both = 35, Neither = 25). <strong>Final Answer: 25</strong>.',
    solAr: 'عدد المتقنين لأحدهما على الأقل \\(115 + 95 - 35 = 175\\)، فيكون الباقي خارج المجموعتين \\(200 - 175 = \\mathbf{25}\\) محللاً.',
    fig: { type: 'venn', title: 'Analyst Tool Coverage (N = 200)', setA: 'R (115)', setB: 'Tableau (95)', textA: '80', textB: '60', both: '35', neither: '?' },
  },
  {
    diff: 'Basic',
    qEn: 'TPA — From candidates \\(\\{5, 10, 15, 20, 25\\}\\), choose \\((X, Y)\\) such that \\(X + Y = 35\\) and \\(2X - Y = 10\\).',
    qAr: 'التحليل ثنائي الأجزاء — من القائمة \\(\\{5, 10, 15, 20, 25\\}\\) اختر \\((X, Y)\\) بحيث \\(X+Y=35\\) و\\(2X-Y=10\\).',
    solEn: 'Add the two linear equations directly to eliminate Y: (X + Y) + (2X - Y) = 35 + 10, giving 3X = 45 and X = 15. Substituting back gives Y = 35 - 15 = 20. Both 15 and 20 appear in the candidate list. <strong>Final Answer: X = 15, Y = 20</strong>.',
    solAr: 'بجمع المعادلتين ينتج \\(3X = 45\\) أي \\(X = 15\\)، ومنها \\(Y = 35 - 15 = 20\\)؛ الزوج هو <strong>(١٥، ٢٠)</strong>.',
  },
  {
    diff: 'Basic',
    qEn: 'DS — If \\(m\\) and \\(n\\) are real numbers, what is \\(m^2 - n^2\\)?<br>(1) \\(m + n = 9\\)<br>(2) \\(m - n = 4\\)',
    qAr: 'كفاية البيانات — إذا كان \\(m\\) و\\(n\\) عددين حقيقيين، فما قيمة \\(m^2 - n^2\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) m + n = 9<br>(2) m - n = 4</div>',
    solEn: 'Factor the target as (m + n)(m - n). Statement (1) fixes only m + n = 9 while m - n remains arbitrary (e.g., (9, 0) gives 81 while (5, 4) gives 9). Statement (2) fixes only m - n = 4. Together, (9)(4) = 36 uniquely. Therefore <strong>BOTH statements TOGETHER are sufficient</strong>.',
    solAr: 'بتحليل \\(m^2 - n^2 = (m+n)(m-n)\\) لا تكفي أي عبارة منفردة، بينما جمعهما يعطي \\(9 \\times 4 = 36\\)؛ إذن <strong>العبارتان معاً كافيتان</strong>.',
  },
  {
    diff: 'Basic',
    qEn: 'From the box plot below summarizing delivery times in minutes (Min=10, Q1=18, Med=26, Q3=38, Max=54), find the Interquartile Range (IQR) and verify whether IQR exceeds half the full Range.',
    qAr: 'من المخطط الصندوقي أدناه لأزمنة التوصيل بالدقائق (١٠، ١٨، ٢٦، ٣٨، ٥٤)، احسب المدى الربيعي وتحقق مما إذا كان يتجاوز نصف المدى الكلي.',
    solEn: 'Read Q1 = 18 and Q3 = 38 from the box edges, giving IQR = 38 - 18 = 20 minutes. Compute full Range = Max - Min = 54 - 10 = 44 minutes, so half the full Range is 22 minutes. Since 20 &lt; 22, IQR is 20 minutes and does NOT exceed half the Range. <strong>Final Answer: IQR = 20 (No, &lt; 22)</strong>.',
    solAr: 'المدى الربيعي \\(38 - 18 = 20\\) دقيقة، والمدى الكلي \\(54 - 10 = 44\\) ونصفه ٢٢؛ إذن <strong>IQR = ٢٠ وهو لا يتجاوز نصف المدى</strong>.',
    fig: { type: 'boxplot', title: 'Express Delivery Duration (min)', xLabel: 'Minutes', boxes: [{ label: 'Express', min: 10, q1: 18, med: 26, q3: 38, max: 54 }] },
  },
  {
    diff: 'Basic',
    qEn: 'Using the pie chart below showing a \\$300M corporate IT budget split across Cloud (35%), Security (25%), Data (25%), and Legacy (15%), how many more millions go to Cloud than Legacy?',
    qAr: 'في المخطط الدائري أدناه لميزانية قدرها ٣٠٠ مليون دولار (السحابة ٣٥٪، الأمن ٢٥٪، البيانات ٢٥٪، الأنظمة القديمة ١٥٪)، بكم مليوناً يزيد مخصص السحابة عن الأنظمة القديمة؟',
    solEn: 'From the pie chart slices, Cloud receives 35% and Legacy receives 15%, giving a percentage-point spread of 35% - 15% = 20%. Multiplying 20% by the \\$300M total budget yields 0.20 × 300 = \\$60M (equivalently \\$105M minus \\$45M). <strong>Final Answer: \\$60M</strong>.',
    solAr: 'الفرق النسبي بين السحابة (٣٥٪) والقديمة (١٥٪) هو ٢٠٪ من إجمالي ٣٠٠ مليون، أي <strong>٦٠ مليون دولار</strong>.',
    fig: { type: 'pie', title: 'Corporate IT Budget ($300M)', slices: [{ label: 'Cloud 35%', value: 35 }, { label: 'Security 25%', value: 25 }, { label: 'Data 25%', value: 25 }, { label: 'Legacy 15%', value: 15 }] },
  },
  {
    diff: 'Basic',
    qEn: 'DS — What is the units digit of positive integer \\(7^k\\)?<br>(1) \\(k = 4m + 3\\) for a positive integer \\(m\\).<br>(2) \\(k\\) is odd.',
    qAr: 'كفاية البيانات — ما خانة الآحاد للعدد الصحيح الموجب \\(7^k\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) k = 4m + 3 for a positive integer m.<br>(2) k is odd.</div>',
    solEn: 'Powers of 7 repeat every 4 steps: [7, 9, 3, 1]. Statement (1) sets k mod 4 = 3, locking the 3rd cycle entry (3) uniquely. Statement (2) allows k = 1 (units digit 7) vs k = 3 (units digit 3). Therefore <strong>Statement (1) ALONE is sufficient</strong>.',
    solAr: 'تتكرر آحاد قوى ٧ بدورة رباعية [٧، ٩، ٣، ١]؛ العبارة (١) تثبت الباقي ٣ فتكون الآحاد ٣ دائماً، بينما (٢) تحتمل ٧ أو ٣؛ إذن <strong>العبارة (١) وحدها كافية</strong>.',
  },
  {
    diff: 'Basic',
    qEn: 'MSR — Tab 1 sets courier rate at \\$12 base + \\$3/kg; Tab 2 exempts weights under 5 kg from a \\$8 packaging fee that otherwise applies. Find the fee for a 7 kg parcel.',
    qAr: 'الاستدلال متعدد المصادر — التعرفة ١٢ دولاراً + ٣ لكل كجم، ويفرض التبويب ٢ رسم تغليف ٨ دولارات للأوزان من ٥ كجم فأكثر. احسب رسوم طرد وزنه ٧ كجم.',
    solEn: 'Base shipping cost for 7 kg from Tab 1 is \\$12 + 3(7) = 12 + 21 = \\$33. Because 7 kg is not under 5 kg, Tab 2 adds the \\$8 packaging fee, producing total charges of 33 + 10? Wait: 33 + 8 = \\$41. Always verify whether the surcharge applies strictly above or at 5 kg. <strong>Final Answer: \\$41</strong>.',
    solAr: 'التكلفة الأساسية \\(12 + 3(7) = 33\\) دولاراً، وبإضافة رسم التغليف ٨ دولارات لتجاوز حد ٥ كجم يصبح الإجمالي <strong>٤١ دولاراً</strong>.',
  },
  {
    diff: 'Basic',
    qEn: 'Using the histogram below of weekly ticket counts (0–9: 8, 10–19: 14, 20–29: 18, 30–39: 10), identify which bin contains the median observation.',
    qAr: 'باستخدام المدرج التكراري أدناه لأعداد التذاكر الأسبوعية (٠–٩: ٨، ١٠–١٩: ١٤، ٢٠–٢٩: ١٨، ٣٠–٣٩: ١٠)، حدّد الفئة التي يقع فيها الوسيط.',
    solEn: 'Sum all bin frequencies to get total N = 8 + 14 + 18 + 10 = 50 observations. The median lies between the 25th and 26th observations. Cumulative counts run: Bin 1 = 8, Bin 2 = 22, Bin 3 = 40. Both ranks 25 and 26 sit inside the 20–29 bin. <strong>Final Answer: 20–29 bin</strong>.',
    solAr: 'الإجمالي ٥٠ والوسيط بين الرتبتين ٢٥ و٢٦؛ وبالتكرار التراكمي (٨، ٢٢، ٤٠، ٥٠) تقع كلتاهما داخل الفئة <strong>٢٠–٢٩</strong>.',
    fig: { type: 'histogram', title: 'Weekly Support Ticket Distribution', xlabel: 'Tickets', bins: [{ label: '0-9', count: 8 }, { label: '10-19', count: 14 }, { label: '20-29', count: 18 }, { label: '30-39', count: 10 }] },
  },
  {
    diff: 'Basic',
    qEn: 'DS — Is the average (arithmetic mean) of \\(p\\) and \\(q\\) greater than 15?<br>(1) \\(p + q = 34\\)<br>(2) \\(p = 20\\)',
    qAr: 'كفاية البيانات — هل المتوسط الحسابي للعددين \\(p\\) و\\(q\\) أكبر من ١٥؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) p + q = 34<br>(2) p = 20</div>',
    solEn: 'The mean of p and q is (p + q)/2. Statement (1) sets mean = 34/2 = 17 > 15 (Always Yes!). Statement (2) leaves q unconstrained: q = 20 gives mean 20 (Yes), while q = 0 gives mean 10 (No). Therefore <strong>Statement (1) ALONE is sufficient</strong>.',
    solAr: 'المتوسط هو \\((p+q)/2\\)؛ العبارة (١) تثبته عند ١٧ أكبر من ١٥ دائماً، أما (٢) فتترك \\(q\\) مجهولة؛ إذن <strong>العبارة (١) وحدها كافية</strong>.',
  },
  {
    diff: 'Intermediate',
    qEn: 'DS — Does the line \\(y = mx + b\\) pass through Quadrant II (where \\(x \\lt 0\\) and \\(y \\gt 0\\))?<br>(1) \\(m \\lt 0\\)<br>(2) \\(b \\gt 0\\)',
    qAr: 'كفاية البيانات — هل يمر المستقيم \\(y = mx + b\\) بالربع الثاني (\\(x \\lt 0, y \\gt 0\\))؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) m &lt; 0<br>(2) b &gt; 0</div>',
    solEn: 'Under Statement (1), if slope m &lt; 0, then as x approaches negative infinity, y = mx + b grows toward positive infinity, forcing the line into Quadrant II regardless of y-intercept b (Always Yes!). Under Statement (2), if b &gt; 0, test small negative x near 0: y approaches b &gt; 0, so points with x &lt; 0 still have y &gt; 0 (Always Yes!). Therefore <strong>EACH statement ALONE is sufficient</strong>.',
    solAr: 'إذا كان الميل سالباً يرتفع المستقيم نحو اللانهاية الموجبة في اليسار فيمر بالربع الثاني حتماً، وإذا كان المقطع الصادي موجباً تمر جواراته اليسرى فوق محور السينات في الربع الثاني أيضاً؛ إذن <strong>كل عبارة وحدها كافية</strong>.',
  },
  {
    diff: 'Intermediate',
    qEn: 'From the grouped bar chart below comparing Plant North (600 units at 10% scrap) and Plant South (200 units at 22% scrap), compute the true weighted enterprise scrap rate.',
    qAr: 'من مخطط الأعمدة المجمعة أدناه للمصنع الشمالي (٦٠٠ وحدة بتالف ١٠٪) والجنوبي (٢٠٠ وحدة بتالف ٢٢٪)، احسب نسبة التالف الكلية الموزونة.',
    solEn: 'Compute defective units in each plant: North = 600 × 0.10 = 60 units; South = 200 × 0.22 = 44 units. Divide combined scrap (60 + 44 = 104 units) by total production (600 + 200 = 800 units): 104 / 800 = 13 / 100 = 13.0% (distinct from the unweighted midpoint 16%). <strong>Final Answer: 13.0%</strong>.',
    solAr: 'إجمالي التالف \\(60 + 44 = 104\\) وحدات من إجمالي ٨٠٠ وحدة، أي بنسبة موزونة دقيقة قدرها <strong>١٣٫٠٪</strong>.',
    fig: { type: 'grouped_bar', title: 'Production Volume (00s) vs Scrap Rate (%)', categories: ['Plant North', 'Plant South'], series: [{ name: 'Output (00s)', values: [6, 2] }, { name: 'Scrap (%)', values: [10, 22] }] },
  },
  {
    diff: 'Intermediate',
    qEn: 'DS — If \\(n\\) is a positive integer, what is the remainder when \\(n\\) is divided by 15?<br>(1) When \\(n\\) is divided by 3, the remainder is 2.<br>(2) When \\(n\\) is divided by 5, the remainder is 1.',
    qAr: 'كفاية البيانات — ما باقي قسمة الصحيح الموجب \\(n\\) على ١٥؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) When n is divided by 3, the remainder is 2.<br>(2) When n is divided by 5, the remainder is 1.</div>',
    solEn: 'Statement (1) permits n = 2, 5, 8, 11 (different remainders mod 15). Statement (2) permits n = 1, 6, 11, 16 (different remainders mod 15). Since gcd(3, 5) = 1, Chinese Remainder uniqueness guarantees one remainder mod 15: checking 1, 6, 11 finds n = 11 uniquely (remainder 11 mod 15). Therefore <strong>BOTH statements TOGETHER are sufficient</strong>.',
    solAr: 'كل عبارة بمفردها تترك بواقي متعددة على ١٥، لكن لانعدام القواسم المشتركة بين ٣ و٥ يحدد الجمع بينهما الباقي على ١٥ بقيمة وحيدة هي ١١؛ إذن <strong>العبارتان معاً كافيتان</strong>.',
  },
  {
    diff: 'Intermediate',
    qEn: 'TPA — Plan A charges \\$600 monthly + \\$4/ticket, while Plan B charges \\$360 monthly + \\$10/ticket. From \\(\\{30, 40, 50, 720, 760, 840\\}\\), select Break-Even Tickets \\(X\\) and Equal Monthly Cost \\(Y\\).',
    qAr: 'التحليل ثنائي الأجزاء — الخطة أ (٦٠٠ + ٤/تذكرة) والخطة ب (٣٦٠ + ١٠/تذكرة). اختر عدد التذاكر للتعادل \\(X\\) والتكلفة المتساوية \\(Y\\) من \\(\\{30, 40, 50, 720, 760, 840\\}\\).',
    solEn: 'Equate the two cost schedules: 600 + 4X = 360 + 10X, giving 6X = 240 and break-even volume X = 40 tickets. Substituting X = 40 into Plan A yields Y = 600 + 4(40) = 600 + 160 = \\$760 (verified in Plan B: 360 + 400 = \\$760). <strong>Final Answer: X = 40, Y = 760</strong>.',
    solAr: 'بمساواة المعادلتين ينتج \\(6X = 240\\) أي \\(X = 40\\) تذكرة، وبالتعويض تكون التكلفة المشتركة \\(Y = 600 + 160 = \\mathbf{760}\\) دولاراً.',
  },
  {
    diff: 'Intermediate',
    qEn: 'Based on the function graph below showing Revenue \\(R(x) = 18x\\) and Cost \\(C(x) = 10x + 96\\), determine the break-even unit volume and total profit when selling 25 units.',
    qAr: 'اعتماداً على التمثيل البياني أدناه للإيرادات \\(R(x)=18x\\) والتكاليف \\(C(x)=10x+96\\)، أوجد حجم التعادل والربح عند بيع ٢٥ وحدة.',
    solEn: 'From the graph equations, unit contribution margin is 18 - 10 = \\$8/unit against fixed cost \\$96, setting break-even intersection at x = 96 / 8 = 12 units (cost and revenue both \\$216). At x = 25 units, profit equals 8(25 - 12) = 8(13) = \\$104. <strong>Final Answer: Break-even = 12 units; Profit at 25 = \\$104</strong>.',
    solAr: 'هامش المساهمة ٨ دولارات/وحدة، فنقطة التعادل \\(96/8 = 12\\) وحدة، والربح عند ٢٥ وحدة يساوي \\(8(25 - 12) = \\mathbf{104}\\) دولارات.',
    fig: { type: 'fn', title: 'Break-Even Graph: R(x) = 18x vs C(x) = 10x + 96', xrange: [0, 26], yrange: [0, 480], fns: [{ fn: '18*x', color: 'var(--fig-indigo)', label: 'R(x) = 18x' }, { fn: '10*x + 96', color: 'var(--fig-amber)', label: 'C(x) = 10x + 96' }], points: [{ x: 12, y: 216, label: 'BE (12, 216)' }] },
  },
  {
    diff: 'Intermediate',
    qEn: 'Using the table below of 6 quarterly retail branches, identify the median Operating Margin (%) specifically among branches with Revenue exceeding \\$20M.',
    qAr: 'من الجدول أدناه لستة فروع تجزئة، أوجد وسيط هامش التشغيل المئوي للفروع التي تتجاوز إيراداتها ٢٠ مليون دولار.',
    solEn: 'Filter rows in the table strictly above \\$20M Revenue: Branch 1 (\\$28M, 14%), Branch 3 (\\$35M, 19%), Branch 4 (\\$24M, 11%), and Branch 6 (\\$42M, 16%); Branches 2 (\\$18M) and 5 (\\$20M, not exceeding 20) are excluded. Sort the four margins: 11%, 14%, 16%, 19%. Average middle two: (14 + 16)/2 = 15.0%. <strong>Final Answer: 15.0%</strong>.',
    solAr: 'الفروع الأعلى تماماً من ٢٠ مليوناً هي الأربعة ذات الهوامش ١١٪، ١٤٪، ١٦٪، ١٩٪ (استُبعد ٢٠ مليوناً لعدم التجاوز)؛ متوسط الوسطين <strong>١٥٫٠٪</strong>.',
    fig: { type: 'table', caption: 'Quarterly Branch Revenue & Margin Table', headers: ['Branch', 'Rev ($M)', 'Margin (%)'], rows: [['B1', '28', '14'], ['B2', '18', '22'], ['B3', '35', '19'], ['B4', '24', '11'], ['B5', '20', '25'], ['B6', '42', '16']] },
  },
  {
    diff: 'Intermediate',
    qEn: 'DS — Is \\(x \\lt y\\)?<br>(1) \\(\\frac{1}{x} \\gt \\frac{1}{y}\\)<br>(2) \\(xy \\gt 0\\)',
    qAr: 'كفاية البيانات — هل \\(x \\lt y\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) 1/x &gt; 1/y<br>(2) xy &gt; 0</div>',
    solEn: 'Statement (1) allows positive/negative mixed signs: x = 1, y = -2 gives 1 &gt; -0.5 with x &gt; y (No), whereas x = 2, y = 4 gives 0.5 &gt; 0.25 with x &lt; y (Yes). Statement (2) alone lets x and y be any matching-sign pair. Combined, xy &gt; 0 means x and y share the same sign, so multiplying 1/x &gt; 1/y by positive xy preserves direction: y &gt; x, i.e., x &lt; y ALWAYS YES! Therefore <strong>BOTH statements TOGETHER are sufficient</strong>.',
    solAr: 'العبارة (١) وحدها تسمح باختلاف الإشارتين، لكن مع شرط \\(xy \\gt 0\\) يصبح للعددين نفس الإشارة فيحفظ الضرب في \\(xy\\) الموجب اتجاه المتباينة \\(y \\gt x\\) دائماً؛ إذن <strong>العبارتان معاً كافيتان</strong>.',
  },
  {
    diff: 'Intermediate',
    qEn: 'TPA — A workshop mixes \\(X\\) kg of 18% copper alloy and \\(Y\\) kg of 42% copper alloy to yield 60 kg of 34% alloy. From \\(\\{15, 20, 30, 40, 45\\}\\), choose \\((X, Y)\\).',
    qAr: 'التحليل ثنائي الأجزاء — يخلط مصنع \\(X\\) كجم من سبيكة ١٨٪ نحاس مع \\(Y\\) كجم من سبيكة ٤٢٪ لإنتاج ٦٠ كجم بنسبة ٣٤٪. اختر \\((X, Y)\\) من \\(\\{15, 20, 30, 40, 45\\}\\).',
    solEn: 'Apply the seesaw distance ratio around target 34%: 18% lies 16 points below 34%, while 42% lies 8 points above 34%. Thus X : Y = 8 : 16 = 1 : 2. Splitting 60 kg in ratio 1:2 assigns X = 20 kg (33.3%) and Y = 40 kg (66.7%). Check: (20×18 + 40×42)/60 = 2040/60 = 34%. <strong>Final Answer: X = 20, Y = 40</strong>.',
    solAr: 'نسبة البعدين عن ٣٤٪ هي ٨ إلى ١٦ أي ١:٢؛ بتوزيع ٦٠ كجم ينتج <strong>\\(X = 20, Y = 40\\)</strong>.',
  },
  {
    diff: 'Intermediate',
    qEn: 'MSR — Tab 1 states cloud storage costs \\$0.08/GB for the first 500 GB and \\$0.05/GB for any GB above 500. Tab 2 applies a \\$15 monthly flat portal fee. Compute the monthly invoice for 820 GB.',
    qAr: 'الاستدلال متعدد المصادر — السحابة تكلف ٠٫٠٨ دولار/جيجابايت لأول ٥٠٠ جيجابايت و٠٫٠٥ دولاراً لما زاد عن ذلك، مع رسم بوابة ١٥ دولاراً شهرياً. احسب فاتورة ٨٢٠ جيجابايت.',
    solEn: 'Split 820 GB across the Tab 1 pricing tiers: first 500 GB cost 500 × 0.08 = \\$40.00, and excess 320 GB cost 320 × 0.05 = \\$16.00, totaling \\$56.00 usage. Adding Tab 2’s \\$15 flat portal fee yields 56 + 15 = \\$71.00. <strong>Final Answer: \\$71.00</strong>.',
    solAr: 'تكلفة أول ٥٠٠ جيجابايت ٤٠ دولاراً والـ ٣٢٠ الزائدة ١٦ دولاراً بالإضافة لرسم البوابة ١٥ دولاراً، فالإجمالي <strong>٧١ دولاراً</strong>.',
  },
  {
    diff: 'Intermediate',
    qEn: 'Using the multi-line chart below tracking Units Sold across Q1–Q4 for Product Alpha and Product Beta, calculate the percent by which Q4 combined sales exceed Q1 combined sales.',
    qAr: 'باستخدام الرسم الخطي متعدد السلاسل أدناه للمنتجين ألفا وبيتا عبر الربع الأول إلى الرابع، احسب نسبة الزيادة المئوية في المبيعات المجمّعة للربع الرابع مقارنة بالربع الأول.',
    solEn: 'Sum both lines at Q1: Alpha (22) + Beta (18) = 40 units. Sum both lines at Q4: Alpha (34) + Beta (28) = 62 units. Gain equals 62 - 40 = 22 units over the Q1 base of 40, yielding (22 / 40) × 100% = 55.0%. <strong>Final Answer: 55.0%</strong>.',
    solAr: 'مجموع الربع الأول \\(22+18=40\\) ومجموع الربع الرابع \\(34+28=62\\) بزيادة ٢٢ على أساس ٤٠ أي <strong>٥٥٫٠٪</strong>.',
    fig: { type: 'multi_line', title: 'Quarterly Unit Sales: Alpha vs Beta (000s)', categories: ['Q1', 'Q2', 'Q3', 'Q4'], series: [{ name: 'Alpha', values: [22, 26, 30, 34] }, { name: 'Beta', values: [18, 21, 24, 28] }] },
  },
  {
    diff: 'Intermediate',
    qEn: 'DS — What is the standard deviation of the 4-element list \\(\\{a, b, c, d\\}\\)?<br>(1) The mean of \\(\\{a, b, c, d\\}\\) is 25.<br>(2) \\(a = b = c = d\\)',
    qAr: 'كفاية البيانات — ما قيمة الانحراف المعياري للقائمة \\(\\{a, b, c, d\\}\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) The mean of {a, b, c, d} is 25.<br>(2) a = b = c = d</div>',
    solEn: 'Statement (1) fixes only the center: {25, 25, 25, 25} has SD = 0, while {10, 10, 40, 40} has SD = 15 (insufficient). Statement (2) sets every element equal to the mean, leaving zero deviation from the mean and forcing SD = 0 uniquely regardless of common value! Therefore <strong>Statement (2) ALONE is sufficient</strong>.',
    solAr: 'معرفة الوسط الحسابي لا تحدد التشتت، بينما تساوي جميع العناصر في العبارة (٢) يجعل كل الفروق صفراً فيكون الانحراف المعياري صفراً وحيداً؛ إذن <strong>العبارة (٢) وحدها كافية</strong>.',
  },
  {
    diff: 'Intermediate',
    qEn: 'DS — In a sample of 120 customers, how many bought Warranty B?<br>(1) Exactly 75 customers bought Service Plan A, and 20 bought BOTH Plan A and Warranty B.<br>(2) Exactly 30 customers bought NEITHER Plan A nor Warranty B.',
    qAr: 'كفاية البيانات — من عينة تضم ١٢٠ عميلاً، كم عميلاً اشترى الضمان B؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) Exactly 75 customers bought Service Plan A, and 20 bought BOTH Plan A and Warranty B.<br>(2) Exactly 30 customers bought NEITHER Plan A nor Warranty B.</div>',
    solEn: 'Using 120 = A + B - Both + Neither: Statement (1) leaves B and Neither both free (insufficient). Statement (2) leaves A and Both unknown (insufficient). Together, 120 = 75 + B - 20 + 30 gives 120 = 85 + B, isolating B = 35 uniquely! Therefore <strong>BOTH statements TOGETHER are sufficient</strong>.',
    solAr: 'من معادلة المجموعتين \\(120 = A + B - \\text{Both} + \\text{Neither}\\) لا تكفي أي عبارة وحدها، وبدمجهما نجد \\(B = 35\\)؛ إذن <strong>العبارتان معاً كافيتان</strong>.',
  },
  {
    diff: 'Intermediate',
    qEn: 'On the number line interval graph below representing \\(a \\le x \\le b\\), compute the exact probability that a randomly selected real number \\(x\\) in \\([-2, 6]\\) satisfies \\(|x - 1| \\le 2\\) (shaded sub-interval).',
    qAr: 'على خط الأعداد المبين أدناه للفترة \\([-2, 6]\\)، احسب احتمال وقوع عدد حقيقي عشوائي داخل الفترة المظللة \\(|x - 1| \\le 2\\).',
    solEn: 'The full sample interval [-2, 6] has total length 6 - (-2) = 8 units. The shaded target inequality |x - 1| ≤ 2 spans [-1, 3], which has length 3 - (-1) = 4 units. Dividing favorable length by total length gives probability 4 / 8 = 1 / 2 = 0.50 (50%). <strong>Final Answer: 1/2 (50%)</strong>.',
    solAr: 'طول الفترة الكلية \\(6 - (-2) = 8\\)، وطول الفترة المظللة \\([-1, 3]\\) يساوي ٤ وحدات، فيكون الاحتمال الهندسي \\(4/8 = \\mathbf{50\\%}\\).',
    fig: { type: 'numberline', min: -2, max: 6, shade: [[-1, 3]], points: [{ x: -1, label: '-1' }, { x: 3, label: '3' }] },
  },
  {
    diff: 'Intermediate',
    qEn: 'From the grouped bar chart below tracking Q1 vs Q2 SLA compliance across 4 servers, find which server posted the largest percentage-point improvement.',
    qAr: 'من مخطط الأعمدة المجمعة أدناه لالتزام ٤ خوادم بالخدمة في الربع الأول والثاني، حدّد الخادم الذي حقق أكبر تحسن بالنقاط المئوية.',
    solEn: 'Compare Q2 minus Q1 across the four categories: S1 moved 82 -> 89 (+7 pts), S2 moved 74 -> 88 (+14 pts), S3 moved 90 -> 93 (+3 pts), and S4 moved 68 -> 79 (+11 pts). Server S2 achieved the largest jump (+14 percentage points). <strong>Final Answer: Server S2 (+14 percentage points)</strong>.',
    solAr: 'فروق التحسن هي: S1 (+٧)، S2 (+١٤)، S3 (+٣)، S4 (+١١)؛ إذن حقق الخادم <strong>S2 أكبر قفزة (+١٤ نقطة مئوية)</strong>.',
    fig: { type: 'grouped_bar', title: 'Server SLA Compliance: Q1 vs Q2 (%)', categories: ['S1', 'S2', 'S3', 'S4'], series: [{ name: 'Q1 (%)', values: [82, 74, 90, 68] }, { name: 'Q2 (%)', values: [89, 88, 93, 79] }] },
  },
  {
    diff: 'Intermediate',
    qEn: 'DS — A store raises a jacket’s price by \\(p\\%\\) and then discounts the new price by \\(q\\%\\). Is the final price higher than the original price?<br>(1) \\(p = q + 5\\)<br>(2) \\(p = 20\\) and \\(q = 15\\)',
    qAr: 'كفاية البيانات — رفع متجر سعر سترة بنسبة \\(p\\%\\) ثم خفض السعر الجديد بنسبة \\(q\\%\\). هل السعر النهائي أعلى من الأصلي؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) p = q + 5<br>(2) p = 20 and q = 15</div>',
    solEn: 'Final multiplier is (1 + p/100)(1 - q/100) = 1 + (p - q)/100 - pq/10000. Under Statement (1), p - q = 5 gives multiplier 1 + 0.05 - q(q+5)/10000: if q = 10, 1.15 × 0.90 = 1.035 &gt; 1 (Yes), whereas if q = 80, 1.85 × 0.20 = 0.37 &lt; 1 (No!). Under Statement (2), 1.20 × 0.85 = 1.02 &gt; 1 (Always Yes!). Therefore <strong>Statement (2) ALONE is sufficient</strong>.',
    solAr: 'العبارة (١) تعطي نتائج أعلى أو أقل من ١ حسب قيمة \\(q\\)، أما العبارة (٢) فتثبت المعامل \\(1.20 \\times 0.85 = 1.02 \\gt 1\\) دائماً؛ إذن <strong>العبارة (٢) وحدها كافية</strong>.',
  },
  {
    diff: 'Intermediate',
    qEn: 'Using the quarterly unit cost table below, compute the unweighted average unit cost vs. the volume-weighted unit cost across all three quarters and state their dollar difference.',
    qAr: 'من جدول التكلفة والحجم الفصلي أدناه، احسب الفرق بالدولار بين المتوسط البسيط لتكلفة الوحدة والمتوسط الموزون بالحجم.',
    solEn: 'Unweighted simple average of the three unit costs: (24 + 18 + 12) / 3 = 54 / 3 = \\$18.00/unit. Weighted total cost = 100(24) + 300(18) + 600(12) = 2,400 + 5,400 + 7,200 = \\$15,000 across 1,000 units, giving weighted cost = \\$15.00/unit. Difference = 18.00 - 15.00 = \\$3.00/unit. <strong>Final Answer: \\$3.00/unit (18 vs 15)</strong>.',
    solAr: 'المتوسط البسيط \\((24+18+12)/3 = 18\\) دولاراً، والمتوسط الموزون \\(15000/1000 = 15\\) دولاراً؛ إذن الفرق <strong>٣ دولارات للوحدة</strong>.',
    fig: { type: 'table', caption: 'Volume vs Unit Cost Across Quarters', headers: ['Quarter', 'Volume', 'Unit Cost ($)'], rows: [['Q1', '100', '24'], ['Q2', '300', '18'], ['Q3', '600', '12']] },
  },
  {
    diff: 'Hard',
    qEn: 'DS — If \\(x, y\\) are nonzero integers, is \\(x^y \\gt 1\\)?<br>(1) \\(x \\gt 1\\)<br>(2) \\(y \\gt 0\\)',
    qAr: 'كفاية البيانات — إذا كان \\(x, y\\) عددين صحيحين غير صفريين، هل \\(x^y \\gt 1\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) x &gt; 1<br>(2) y &gt; 0</div>',
    solEn: 'Statement (1) gives x ≥ 2, yet allows y = -1 → 2^{-1} = 0.5 &lt; 1 (No) vs y = 2 → 4 &gt; 1 (Yes). Statement (2) gives y ≥ 1, yet allows x = -2, y = 1 → -2 &lt; 1 (No) vs x = 2, y = 1 → 2 &gt; 1 (Yes). Combined: integer x ≥ 2 and integer y ≥ 1 forces x^y ≥ 2^1 = 2 &gt; 1 ALWAYS YES! Therefore <strong>BOTH statements TOGETHER are sufficient</strong>.',
    solAr: 'كل عبارة منفردة تسمح بأس سالب أو أساس سالب، بينما جمعهما يفرض \\(x \\ge 2\\) و\\(y \\ge 1\\) فتصبح \\(x^y \\ge 2 \\gt 1\\) دائماً؛ إذن <strong>العبارتان معاً كافيتان</strong>.',
  },
  {
    diff: 'Hard',
    qEn: 'DS — In a dataset of 7 distinct integers, what is the median?<br>(1) The mean of the 4 smallest integers is 12 and the mean of the 4 largest integers is 20.<br>(2) The sum of all 7 integers is 110.',
    qAr: 'كفاية البيانات — في مجموعة من ٧ أعداد صحيحة مختلفة، ما قيمة الوسيط؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) The mean of the 4 smallest integers is 12 and the mean of the 4 largest integers is 20.<br>(2) The sum of all 7 integers is 110.</div>',
    solEn: 'Let sorted numbers be x₁ &lt; ... &lt; x₇, with median M = x₄. Statement (1) implies x₁ + x₂ + x₃ + M = 48 and M + x₅ + x₆ + x₇ = 80; adding yields (sum of all 7) + M = 128 (still leaves Sum and M coupled, insufficient alone!). Statement (2) fixes Sum = 110 alone (insufficient). Combined: 110 + M = 128 isolates M = 18 uniquely! Therefore <strong>BOTH statements TOGETHER are sufficient</strong>.',
    solAr: 'جمع المجموعتين في العبارة (١) يعطي المجموع الكلي مضافاً إليه الوسيط = ١٢٨، وبمعرفة المجموع الكلي ١١٠ من (٢) ينتج الوسيط \\(128 - 110 = 18\\)؛ إذن <strong>العبارتان معاً كافيتان</strong>.',
  },
  {
    diff: 'Hard',
    qEn: 'MSR — Tab 1 states Vendor A offers a 10% volume rebate on ALL seats once total seats reach 100; Tab 2 lists Vendor A at \\$50/seat vs Vendor B flat \\$46/seat regardless of volume. Find the minimum seats where Vendor A becomes strictly cheaper than Vendor B.',
    qAr: 'الاستدلال متعدد المصادر — يقدم المورد أ خصماً ١٠٪ على جميع المقاعد عند بلوغ ١٠٠ مقعد من سعر ٥٠ دولاراً، بينما المورد ب ثابت بـ ٤٦ دولاراً. ما أقل عدد مقاعد يصبح فيه المورد أ أرخص فعلياً؟',
    solEn: 'Below 100 seats, Vendor A costs \\$50/seat > \\$46/seat (more expensive). Once seats reach 100, Tab 1 triggers the 10% retroactive rebate, dropping Vendor A’s effective price to 50 × 0.90 = \\$45/seat, which is immediately \\$1/seat cheaper than Vendor B’s \\$46/seat! Thus switching occurs right at 100 seats. <strong>Final Answer: 100 seats</strong>.',
    solAr: 'أقل من ١٠٠ مقعد يكون المورد أ أغلى (٥٠ مقابل ٤٦)، وفور بلوغ ١٠٠ مقعد ينخفض سعره ١٠٪ ليصبح ٤٥ دولاراً أي أرخص من ب؛ إذن الحد الأدنى هو <strong>١٠٠ مقعد</strong>.',
  },
  {
    diff: 'Hard',
    qEn: 'Based on the cumulative frequency chart / grouped histogram below of 80 exam scores (50–60: 10, 60–70: 18, 70–80: 26, 80–90: 16, 90–100: 10), determine the minimum possible percentage of students scoring at least 70 and the maximum possible percentage scoring under 75.',
    qAr: 'من المدرج التكراري أدناه لـ ٨٠ درجة (٥٠–٦٠: ١٠، ٦٠–٧٠: ١٨، ٧٠–٨٠: ٢٦، ٨٠–٩٠: ١٦، ٩٠–١٠٠: ١٠)، أوجد نسبة من حققوا ٧٠ فأكثر وأقصى نسبة ممكنة لمن هم دون ٧٥.',
    solEn: 'Students scoring ≥ 70 sit exactly in bins 3, 4, and 5: 26 + 16 + 10 = 52 of 80 = 65.0%. To maximize students under 75, place all 26 students inside bin 70–80 below 75 (say at 70–74), yielding at most 10 + 18 + 26 = 54 of 80 = 67.5%. <strong>Final Answer: 65.0% (≥70); max 67.5% (&lt;75)</strong>.',
    solAr: 'الحاصلون على ٧٠ فأكثر هم \\(26+16+10=52\\) من ٨٠ بنسبة <strong>٦٥٫٠٪</strong>، ولأقصى نسبة دون ٧٥ نضم فئة ٧٠–٨٠ كاملة ليصبحوا ٥٤ من ٨٠ أي <strong>٦٧٫٥٪</strong>.',
    fig: { type: 'histogram', title: 'Exam Score Distribution (N = 80)', xlabel: 'Score Range', bins: [{ label: '50-60', count: 10 }, { label: '60-70', count: 18 }, { label: '70-80', count: 26 }, { label: '80-90', count: 16 }, { label: '90-100', count: 10 }] },
  },
  {
    diff: 'Hard',
    qEn: 'TPA — A delivery drone completes an outbound 120 km trip at speed \\(v\\) km/h and returns along the same route at speed \\(v + 20\\) km/h in a combined flight time of 5 hours. Choose \\((v, v_{\\text{avg}})\\) from \\(\\{40, 48, 50, 60, 64\\}\\).',
    qAr: 'التحليل ثنائي الأجزاء — تقطع طائرة مسافة ١٢٠ كم ذهاباً بسرعة \\(v\\) وتعود بسرعة \\(v+20\\) في زمن كلي ٥ ساعات. اختر السرعة \\(v\\) ومتوسط السرعة الكلي من \\(\\{40, 48, 50, 60, 64\\}\\).',
    solEn: 'Total round-trip distance is 240 km in 5 hours, so overall average speed v_avg = 240 / 5 = 48 km/h immediately! Now solve 120/v + 120/(v + 20) = 5 (or check harmonic mean 2v(v+20)/(2v+20) = 48): testing v = 40 gives 120/40 + 120/60 = 3 + 2 = 5 hours! Thus v = 40 and v_avg = 48. <strong>Final Answer: v = 40, v_avg = 48</strong>.',
    solAr: 'متوسط السرعة الكلي \\(240/5 = 48\\) كم/س، وبالتجريب أو المعادلة \\(120/40 + 120/60 = 5\\) ساعات فيكون <strong>\\(v = 40\\) والمتوسط = ٤٨</strong>.',
  },
  {
    diff: 'Hard',
    qEn: 'DS — Is integer \\(k\\) odd?<br>(1) \\(k^2 + 3k\\) is even.<br>(2) \\((k + 1)(k + 2)\\) is even.',
    qAr: 'كفاية البيانات — هل العدد الصحيح \\(k\\) فردي؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) k^2 + 3k is even.<br>(2) (k + 1)(k + 2) is even.</div>',
    solEn: 'Factor Statement (1): k(k + 3). If k is even, even × odd = even. If k is odd, odd × even = even! So k² + 3k is ALWAYS even for EVERY integer k (insufficient!). Statement (2) is the product of two consecutive integers, which is ALWAYS even for every integer k (insufficient!). Combined, k can still be 2 (No) or 3 (Yes). Therefore <strong>Statements (1) and (2) TOGETHER are NOT sufficient</strong>.',
    solAr: 'كلا المقدارين في (١) و(٢) زوجي دائماً لجميع الأعداد الصحيحة الزوجية والفردية على السواء، لذا لا يميزان زوجية \\(k\\)؛ إذن <strong>العبارتان معاً غير كافيتين</strong>.',
  },
  {
    diff: 'Hard',
    qEn: 'DS — A jar holds only red, blue, and green marbles. If one marble is drawn at random, is the probability of drawing red greater than 1/3?<br>(1) There are twice as many blue marbles as green marbles.<br>(2) There are 12 red marbles and 20 non-red marbles.',
    qAr: 'كفاية البيانات — يحتوي وعاء على كرات حمراء وزرقاء وخضراء. هل احتمال سحب كرة حمراء أكبر من \\(1/3\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) There are twice as many blue marbles as green marbles.<br>(2) There are 12 red marbles and 20 non-red marbles.</div>',
    solEn: 'Statement (1) mentions only blue vs green with zero info about red (insufficient). Statement (2) gives Red = 12 and Total = 12 + 20 = 32 marbles! Thus P(red) = 12/32 = 3/8 = 0.375 > 1/3 (Always Yes!). Therefore <strong>Statement (2) ALONE is sufficient</strong>.',
    solAr: 'العبارة (١) لا تذكر الكرات الحمراء، أما العبارة (٢) فتعطي ١٢ حمراء من إجمالي ٣٢ كرة أي باحتمال \\(3/8 \\gt 1/3\\) دائماً؛ إذن <strong>العبارة (٢) وحدها كافية</strong>.',
  },
  {
    diff: 'Hard',
    qEn: 'Using the dual-cohort box plot below comparing Team Alpha (Min 30, Q1 42, Med 55, Q3 68, Max 82) and Team Beta (Min 25, Q1 48, Med 60, Q3 70, Max 90), evaluate whether 75% of Team Beta exceeds Team Alpha’s Q1 and whether Team Alpha has a wider IQR.',
    qAr: 'من المخطط الصندوقي المزدوج أدناه للفريق ألفا (٣٠، ٤٢، ٥٥، ٦٨، ٨٢) والفريق بيتا (٢٥، ٤٨، ٦٠، ٧٠، ٩٠)، حدّد صحة العبارتين: يتجاوز ٧٥٪ من بيتا الربيع الأول لألفا، والمدى الربيعي لألفا أوسع.',
    solEn: 'First claim: Team Beta’s Q1 is 48, meaning 75% of Team Beta sits at or above 48, which strictly exceeds Team Alpha’s Q1 = 42 -> True! Second claim: IQR(Alpha) = 68 - 42 = 26, whereas IQR(Beta) = 70 - 48 = 22 -> 26 > 22 -> True! Both statements hold cleanly. <strong>Final Answer: Both statements True (Yes, Yes)</strong>.',
    solAr: 'أولاً: الربيع الأول لبيتا ٤٨، أي أن ٧٥٪ منهم فوق ٤٨ وهي أعلى من الربيع الأول لألفا ٤٢ (صحيح). ثانياً: المدى الربيعي لألفا ٢٦ مقابل ٢٢ لبيتا (صحيح)؛ إذن <strong>كلتا العبارتين صحيحتان</strong>.',
    fig: { type: 'boxplot', title: 'Performance Spread: Alpha vs Beta', xLabel: 'Score', boxes: [{ label: 'Alpha', min: 30, q1: 42, med: 55, q3: 68, max: 82 }, { label: 'Beta', min: 25, q1: 48, med: 60, q3: 70, max: 90 }] },
  },
  {
    diff: 'Hard',
    qEn: 'TPA — A factory produces \\(X\\) luxury units and \\(Y\\) standard units under machine constraint \\(3X + 2Y = 120\\) and total units \\(X + Y = 50\\). Select \\((X, Y)\\) from \\(\\{12, 16, 20, 30, 36, 42\\}\\).',
    qAr: 'التحليل ثنائي الأجزاء — ينتج مصنع \\(X\\) وحدة فاخرة و\\(Y\\) وحدة قياسية وفق القيد \\(3X + 2Y = 120\\) وإجمالي الوحدات \\(X + Y = 50\\). اختر \\((X, Y)\\) من \\(\\{12, 16, 20, 30, 36, 42\\}\\).',
    solEn: 'Solve 3X + 2Y = 120 and X + Y = 50 simultaneously: multiply X + Y = 50 by 2 to get 2X + 2Y = 100. Subtracting from 3X + 2Y = 120 immediately yields X = 20, and substituting back gives Y = 50 - 20 = 30. Both 20 and 30 sit cleanly in the candidate list. <strong>Final Answer: X = 20, Y = 30</strong>.',
    solAr: 'بضرب المعادلة الثانية في ٢ والطرح من الأولى ينتج \\(X = 20\\) ومنها \\(Y = 30\\)، وكلاهما موجود في القائمة: <strong>(٢٠، ٣٠)</strong>.',
  },
  {
    diff: 'Intermediate',
    qEn: 'Using the shipping fee table below, verify whether ordering 45 express parcels from Tier 2 costs less than Tier 1’s flat bundle of \\$850.',
    qAr: 'اعتماداً على جدول رسوم الشحن أدناه، تحقّق مما إذا كان إرسال ٤٥ طرداً في الفئة ٢ أقل تكلفة من باقة الفئة ١ البالغة ٨٥٠ دولاراً.',
    solEn: 'From the table, Tier 2 bills \\$120 fixed fee plus \\$16 per parcel. For 45 parcels, Tier 2 total cost equals 120 + 16(45) = 120 + 720 = \\$840. Comparing \\$840 against Tier 1’s \\$850 bundle shows Tier 2 is \\$10 cheaper. <strong>Final Answer: Yes, \\$840 (&lt; \\$850 by \\$10)</strong>.',
    solAr: 'تكلفة الفئة ٢ لـ ٤٥ طرداً هي \\(120 + 16(45) = 840\\) دولاراً، وهي أقل من ٨٥٠ دولاراً بمقدار <strong>١٠ دولارات</strong>.',
    fig: { type: 'table', caption: 'Express Parcel Pricing Schedule', headers: ['Plan', 'Base ($)', 'Per Parcel ($)'], rows: [['Tier 1 Bundle (up to 50)', '850', '0'], ['Tier 2 Metered', '120', '16']] },
  },
  {
    diff: 'Hard',
    qEn: 'Using the table below comparing 5 investment funds, determine whether the median 5-year annualized return strictly exceeds the mean 5-year return.',
    qAr: 'اعتماداً على جدول صناديق الاستثمار الخمسة أدناه، حدّد ما إذا كان وسيط العائد السنوي لـ ٥ سنوات يتجاوز متوسط العائد الحسابي.',
    solEn: 'Read the five returns from the table: 6%, 9%, 11%, 12%, 22%. Sorted median (3rd value) = 11.0%. Arithmetic mean = (6 + 9 + 11 + 12 + 22) / 5 = 60 / 5 = 12.0%. Because the high outlier (22%) pulls the mean upward above the median (11% &lt; 12%), the median does NOT exceed the mean. <strong>Final Answer: No (Median 11% &lt; Mean 12%)</strong>.',
    solAr: 'الوسيط هو ١١٪ بينما يرفع العائد المرتفع ٢٢٪ المتوسط الحسابي إلى \\(60/5 = 12\\%\\)؛ إذن الوسيط لا يتجاوز المتوسط (<strong>لا، ١١٪ &lt; ١٢٪</strong>).',
    fig: { type: 'table', caption: '5-Year Fund Annualized Return Comparison', headers: ['Fund', 'Volatility (%)', '5Y Return (%)'], rows: [['Alpha', '8', '6'], ['Beta', '10', '9'], ['Gamma', '12', '11'], ['Delta', '14', '12'], ['Epsilon', '21', '22']] },
  },
  {
    diff: 'Hard',
    qEn: 'DS — If \\(x\\) and \\(y\\) are integers, is \\(x + y\\) divisible by 4?<br>(1) \\(x\\) leaves remainder 3 when divided by 8.<br>(2) \\(y\\) leaves remainder 5 when divided by 12.',
    qAr: 'كفاية البيانات — إذا كان \\(x\\) و\\(y\\) عددين صحيحين، فهل \\(x+y\\) يقبل القسمة على ٤؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) x leaves remainder 3 when divided by 8.<br>(2) y leaves remainder 5 when divided by 12.</div>',
    solEn: 'Neither statement alone restricts the other variable. Under Statement (1), since 4 divides 8, x = 8a + 3 implies x mod 4 = 3. Under Statement (2), since 4 divides 12, y = 12b + 5 implies y mod 4 = 1. Combined: (x + y) mod 4 = (3 + 1) mod 4 = 0, meaning x + y is ALWAYS divisible by 4! Therefore <strong>BOTH statements TOGETHER are sufficient</strong>.',
    solAr: 'من (١) باقي \\(x\\) على ٤ هو ٣، ومن (٢) باقي \\(y\\) على ٤ هو ١، وبجمعهما يكون باقي المجموع على ٤ صفراً دائماً؛ إذن <strong>العبارتان معاً كافيتان</strong>.',
  },
  {
    diff: 'Hard',
    qEn: 'MSR — Tab 1 gives discount rule: "Order >= 250 units triggers 15% off the ENTIRE order." Tab 2 lists base price \\$20/unit and an expedited freight fee of \\$300 if order weight >= 500 kg (each unit weighs 2 kg). Find the net total cost of 260 units.',
    qAr: 'الاستدلال متعدد المصادر — خصم ١٥٪ على كامل الفاتورة عند طلب ٢٥٠ وحدة فأكثر بسعر ٢٠ دولاراً، وتُضاف ٣٠٠ دولار شحن سريع إذا بلغ الوزن ٥٠٠ كجم فأكثر (وزن الوحدة ٢ كجم). احسب تكلفة ٢٦٠ وحدة.',
    solEn: '260 units >= 250 triggers the 15% unit discount: 260 × 20 × 0.85 = 260 × 17 = \\$4,420. Check total weight for Tab 2 freight: 260 × 2 kg = 520 kg >= 500 kg, so the \\$300 expedited freight fee applies as well. Total = 4,420 + 300 = \\$4,720. <strong>Final Answer: \\$4,720</strong>.',
    solAr: 'تنخفض تكلفة الوحدات بعد الخصم إلى \\(260 \\times 17 = 4420\\) دولاراً، ولأن الوزن ٥٢٠ كجم يُضاف رسم الشحن ٣٠٠ دولار ليصبح المجموع <strong>٤٬٧٢٠ دولاراً</strong>.',
  },
  {
    diff: 'Hard',
    qEn: 'TPA — In a two-part capacity plan, Server X handles \\(X\\) requests/sec and Server Y handles \\(Y\\) requests/sec. Exactly \\(1/X + 1/Y = 7/60\\) with \\(X \\lt Y\\), where both belong to \\(\\{12, 15, 20, 24, 30\\}\\). Select \\((X, Y)\\).',
    qAr: 'التحليل ثنائي الأجزاء — يحقق الخادمان \\(1/X + 1/Y = 7/60\\) مع \\(X \\lt Y\\) وكلاهما من \\(\\{12, 15, 20, 24, 30\\}\\). اختر \\((X, Y)\\).',
    solEn: 'Convert target fraction 7/60 using divisors of 60 in the list: 1/12 = 5/60, 1/15 = 4/60, 1/20 = 3/60, 1/30 = 2/60. The unique pair summing to 7/60 is 4/60 + 3/60 = 1/15 + 1/20! With X &lt; Y, assign X = 15 and Y = 20. <strong>Final Answer: X = 15, Y = 20</strong>.',
    solAr: 'بتوحيد المقام إلى ٦٠ نجد \\(4/60 + 3/60 = 1/15 + 1/20 = 7/60\\)، ومع \\(X \\lt Y\\) ينتج الزوج <strong>(١٥، ٢٠)</strong>.',
  },
  {
    diff: 'Hard',
    qEn: 'DS — Set \\(A\\) consists of 9 consecutive integers. What is the greatest integer in Set \\(A\\)?<br>(1) The median of Set \\(A\\) is 23.<br>(2) The arithmetic mean of the 5 smallest integers in Set \\(A\\) is 21.',
    qAr: 'كفاية البيانات — تتكون المجموعة \\(A\\) من ٩ أعداد صحيحة متتالية. ما أكبر عدد فيها؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) The median of Set A is 23.<br>(2) The arithmetic mean of the 5 smallest integers in Set A is 21.</div>',
    solEn: 'In 9 consecutive integers, Statement (1) sets rank 5 = 23, locking the largest integer (rank 9) at 23 + 4 = 27 uniquely! Statement (2) sets the mean (= median) of the smallest 5 (rank 3) at 21, locking rank 9 at 21 + 6 = 27 uniquely! Therefore <strong>EACH statement ALONE is sufficient</strong>.',
    solAr: 'في ٩ أعداد متتالية تحدد العبارة (١) الحد الخامس ٢٣ فيكون التاسع ٢٧، وتحدد العبارة (٢) الحد الثالث ٢١ فيكون التاسع ٢٧ أيضاً؛ إذن <strong>كل عبارة وحدها كافية</strong>.',
  },
  {
    diff: 'Hard',
    qEn: 'Using the bar chart below showing 4 quarters of Net Income (\\$M) on a non-zero baseline (Q1=105, Q2=112, Q3=126, Q4=147), verify what percent Q4 exceeded Q1 and why visual inspection misleads.',
    qAr: 'من مخطط الأعمدة أدناه لصافي الدخل بالمليون (١٠٥، ١١٢، ١٢٦، ١٤٧)، احسب النسبة المئوية الحقيقية لزيادة الربع الرابع عن الأول.',
    solEn: 'Subtract Q1 from Q4: 147 - 105 = \\$42M gain. Divide by the Q1 starting value: 42 / 105 = 2 / 5 = 40.0% exactly. On a truncated y-axis starting at 100, Q4 looks visually nearly 9 times taller than Q1 (47 above 100 vs 5 above 100), demonstrating why exact numerical axis values govern all DI calculations. <strong>Final Answer: 40.0%</strong>.',
    solAr: 'الزيادة الفعلية \\(147 - 105 = 42\\) مليوناً على أساس ١٠٥، فتكون نسبة الزيادة <strong>٤٠٫٠٪</strong> رغم المظهر الخادع لأي محور غير صفري.',
    fig: { type: 'bars', title: 'Quarterly Net Income ($M)', xlabel: 'Quarter', ylabel: 'Net Income ($M)', bars: [{ label: 'Q1', value: 105 }, { label: 'Q2', value: 112 }, { label: 'Q3', value: 126 }, { label: 'Q4', value: 147, highlight: true }] },
  },
  {
    diff: 'Hard',
    qEn: 'DS — A machine fills bottles with variance \\(\\sigma^2\\). Is \\(\\sigma^2 \\gt 0\\)?<br>(1) The range of bottle weights in a 10-bottle batch is 4 grams.<br>(2) The median weight equals the mean weight.',
    qAr: 'كفاية البيانات — تملأ آلة زجاجات بتباين \\(\\sigma^2\\). هل \\(\\sigma^2 \\gt 0\\)؟ <div class="cs-en-quote" dir="ltr" lang="en">(1) The range of bottle weights in a 10-bottle batch is 4 grams.<br>(2) The median weight equals the mean weight.</div>',
    solEn: 'Variance equals zero iff every single item in the dataset is identical (Range = 0). Statement (1) shows Range = 4 > 0, proving at least two bottles differ and forcing variance > 0 (Always Yes!). Statement (2) holds for symmetric spread {8, 10, 12} (Yes) and constant {10, 10, 10} (No). Therefore <strong>Statement (1) ALONE is sufficient</strong>.',
    solAr: 'ينعدم التباين فقط عندما تتساوى جميع القيم (المدى = صفر)؛ فبما أن المدى ٤ في (١) فالتباين موجب حتماً، بينما لا يكفي تساوي الوسيط والمتوسط؛ إذن <strong>العبارة (١) وحدها كافية</strong>.',
  },
];

assert.strictEqual(GMATDI_PS_RAW.length, 50, `Expected 50 GMATDI practice items, got ${GMATDI_PS_RAW.length}`);

// ── GMATVR Chapters i–3 ───────────────────────────────────────────────────────
const GMATVR_CHAPTERS = [
  {
    id: 'gmatvr-about',
    num: 'i',
    titleEn: 'Verbal Reasoning Structure (23 Qs · 45 min), Focus Changes & Review-Three Strategy',
    titleAr: 'هيكل الاستدلال اللفظي (٢٣ سؤالاً في ٤٥ دقيقة) وتحديثات الاختبار واستراتيجية المراجعة',
    railEn: 'i. VR Structure & Strategy',
    railAr: 'م. هيكل الاستدلال اللفظي',
    category: 'Verbal Reasoning Architecture',
    weight: '23 MCQs · 45 Min · No Calc',
    topics: ['Sentence Correction Retired', 'CR vs RC Split', '60–90 Scale', 'Bookmark & Edit-3'],
    domains: VR_DOMAINS,
    texts: [
      b(
        '<p><strong>Verbal Reasoning on GMAT™ Focus:</strong> Accounting for one-third of your 205–805 composite score, the Verbal Reasoning section presents <strong>23 five-choice questions in 45 minutes</strong> (~1.96 minutes per item) on the <strong>60–90 scale</strong> with <strong>no on-screen calculator</strong>. In GMAC’s Focus redesign, <strong>Sentence Correction (SC) is completely retired</strong>—every single point now rests on <strong>Critical Reasoning (CR)</strong> and <strong>Reading Comprehension (RC)</strong>.</p>',
        '<p><strong>بنية الاستدلال اللفظي في GMAT:</strong> يشكّل هذا القسم ثلث الدرجة الكلية (٢٠٥–٨٠٥)، ويتكوّن من <strong>٢٣ سؤال اختيار من متعدد في ٤٥ دقيقة</strong> (نحو ١٫٩٦ دقيقة للسؤال) على مقياس <strong>٦٠–٩٠</strong> <strong>دون آلة حاسبة</strong>. وفي التحديث الجديد جرى إلغاء تصحيح الجمل كلياً، ليتركز التقييم حصرياً على <strong>الاستدلال النقدي (CR)</strong> و<strong>الفهم القرائي (RC)</strong>.</p>'
      ),
      b(
        '<p><strong>Strategic Pacing Across CR and RC Clusters:</strong> Typical adaptive administrations pair ~10–12 standalone Critical Reasoning prompts (target ~1.7–2.0 min each) with 3–4 multi-question Reading Comprehension passages totaling ~11–13 questions. Because an RC passage requires an upfront 2.5–3.0 minute structural read before answering 3–4 linked items in 45–60 seconds each, tracking total clock checkpoints rather than per-click averages keeps stress low.</p>',
        '<p><strong>توزيع الوقت بين الاستدلال النقدي والفهم القرائي:</strong> يضم القسم غالباً نحو ١٠ إلى ١٢ سؤالاً مستقلاً في الاستدلال النقدي (بمتوسط دقيقتين لكل سؤال) إلى جانب ٣ إلى ٤ نصوص قرائية يرتبط بكل منها ٣ إلى ٤ أسئلة. وبما أن قراءة النص وفهم بنيته تستغرق دقيقتين ونصف قبل الإجابة السريعة عن أسئلته، فإن مراقبة محطات الوقت الإجمالية تضمن انسيابية الأداء.</p>'
      ),
      b(
        '<p><strong>Question-Adaptive Mechanics &amp; Review-Three Discipline:</strong> Every Verbal item draws five plausible options where traps mimic valid logic through subtle scope shifts, reversed causality, or out-of-passage assumptions. Unanswered items at timeout suffer steep score penalties, whereas submitting your strongest elimination, bookmarking up to 3 borderline items, and revisiting them with fresh eyes during the Review-Three phase protects your 60–90 score ceiling.</p>',
        '<p><strong>الاختبار التكيفي وبروتوكول تعديل ٣ إجابات:</strong> يقدم كل سؤال خمسة بدائل متقاربة تعتمد مصائدها على توسيع النطاق أو قلب السببية أو إقحام معطيات خارج النص. ويعاقب النظام بشدة على الأسئلة المتروكة عند انتهاء الوقت؛ لذلك أنجز استبعاد البدائل الخاطئة أولاً، وحدّد ما لا يزيد عن ٣ أسئلة متأرجحة لمراجعتها وتعديلها عند الضرورة في الدقائق الأخيرة.</p>'
      ),
    ],
    syllabusMap: {
      title: '📘 GMAT™ Focus Verbal Reasoning — Official 8-Unit Curriculum & Bank Map',
      note: 'Covers 100% of GMAT™ Focus Verbal Reasoning (23 MCQs · 45 min · No Calculator · CR & RC Only · 60–90 scale · 1,280 Qs).',
      rows: [
        { topic: 'Verbal Structure, Focus Changes (SC Retired) & Pacing', barPercent: 12, pctText: '~12%', tags: [{ text: 'gmatvr-about', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'CR — Argument Structure, Method & Boldface Roles', barPercent: 12, pctText: '~12%', tags: [{ text: 'gmatvr-cr-structure-boldface', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'CR — Necessary & Sufficient Assumptions (Negation)', barPercent: 14, pctText: '~14%', tags: [{ text: 'gmatvr-cr-assumptions', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'CR — Strengthen, Weaken, Alternative Causes & Evaluate', barPercent: 14, pctText: '~14%', tags: [{ text: 'gmatvr-cr-strengthen-weaken', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'CR — Paradox Resolution, Logical Flaws & Inference', barPercent: 12, pctText: '~12%', tags: [{ text: 'gmatvr-cr-paradox-flaws', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'RC — Primary Purpose, Passage Architecture & Tone', barPercent: 12, pctText: '~12%', tags: [{ text: 'gmatvr-rc-main-purpose', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'RC — Specific Detail, Inference & Comparative Views', barPercent: 12, pctText: '~12%', tags: [{ text: 'gmatvr-rc-inference-detail', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'RC — Business Cases, Scientific Methods & Data Claims', barPercent: 12, pctText: '~12%', tags: [{ text: 'gmatvr-rc-business-science', className: 'sat-tag', style: 'font-size:11px' }] },
      ],
    },
    callouts: {
      def: [
        '● Core Rule: Two Pillars Only — CR & RC (SC Retired)',
        '● القاعدة الأساسية: ركيزتان فقط — الاستدلال النقدي والفهم القرائي',
        '<p>With Sentence Correction removed from GMAT™ Focus, Verbal evaluates <strong>logical argument analysis (CR)</strong> and <strong>multi-paragraph synthesis (RC)</strong> across <strong>23 questions in 45 minutes</strong>. Grammar memorization yields zero return; mastering premise–gap–conclusion structure drives every single point.</p>',
        '<p>بعد إلغاء تصحيح الجمل من اختبار GMAT، يقتصر القسم اللفظي على <strong>تحليل الحجج المنطقية (CR)</strong> و<strong>فهم النصوص الأكاديمية والإدارية (RC)</strong> عبر <strong>٢٣ سؤالاً في ٤٥ دقيقة</strong>؛ لذا فإن فهم بنية المقدمات والنتيجة والفجوة المنطقية يمثّل جوهر الدرجة كاملة.</p>',
      ],
      thm: [
        '📐 Verbal Argument Anatomy Equation',
        '📐 معادلة تشريح الحجة المنطقية',
        '<p>Every GMAT Critical Reasoning stimulus satisfies: <strong>Conclusion = Premises + Unstated Bridge (Assumption)</strong>. Because premises alone rarely entail the conclusion deductively, 80% of CR tasks probe that bridge—either identifying it, validating it, reinforcing it, or breaking it.</p>',
        '<p>تخضع كل حجة في الاستدلال النقدي للبنية التالية: <strong>الاستنتاج = المقدمات + الجسر الضمني (الافتراض)</strong>؛ ولأن المقدمات نادراً ما تُلزم بالاستنتاج وحدها، فإن معظم أسئلة القسم تفحص ذلك الجسر كشفاً أو تدعيماً أو نقضاً.</p>',
      ],
      tip: [
        '💡 Checkpoint Pacing & Pre-Phrasing Habit',
        '💡 محطات التوقيت وعادة الصياغة المسبقة للإجابة',
        '<p>Aim to cross <strong>Q6 by 33:30 left</strong>, <strong>Q12 by 22:00 left</strong>, and <strong>Q18 by 10:30 left</strong>. Before reading any of the five answer choices, pause for 3–5 seconds to formulate a concrete prediction ("pre-phrase") of the missing assumption, flaw, or main point.</p>',
        '<p>احرص على بلوغ <strong>السؤال ٦ مع تبقي ٣٣٫٥ دقيقة</strong>، و<strong>السؤال ١٢ مع تبقي ٢٢ دقيقة</strong>، و<strong>السؤال ١٨ مع تبقي ١٠٫٥ دقائق</strong>. وقبل النظر إلى البدائل الخمسة، توقّف ثواني معدودة لصياغة توقّع مسبق دقيق يقيك من البدائل الخادعة.</p>',
      ],
      warn: [
        '⚠️ Unanswered Penalty & Extreme-Word Distractors',
        '⚠️ فخ الأسئلة المتروكة وألفاظ التعميم المتطرفة',
        '<p>Running out of time on the last 2 Verbal items costs up to 5 scaled points—always enter an eliminated guess before timeout. On RC Inference and CR Must-Be-True items, also distrust extreme modifiers (<em>always, never, solely, proves</em>) unless explicitly backed by the passage.</p>',
        '<p>ترك آخر سؤالين دون إجابة يكلفك ما يصل إلى ٥ نقاط كاملة، لذا بادر بتثبيت أفضل استبعاد قبل نفاد الوقت. واحذر في أسئلة الاستنتاج من الكلمات القطعية المطلقة (دائماً، مطلقاً، يثبت يقيناً) ما لم يدعمها النص صراحة.</p>',
      ],
      pf: [
        '◆ Why Active Structural Mapping Beats Speed-Skimming',
        '◆ لماذا يتفوق التلخيص البنيوي على القراءة السريعة السطحية',
        '<p>Skimming a 300-word RC passage in 60 seconds forces three costly re-reads per question. Investing 2.5 minutes to label each paragraph’s structural role (<em>hypothesis, mechanism, rebuttal, qualification</em>) solves primary-purpose items instantly and locates evidence lines in seconds.</p>',
        '<p>القراءة المتعجلة للنص خلال دقيقة واحدة تجبرك على إعادة قراءته مراراً عند كل سؤال، بينما استثمار دقيقتين ونصف في تحديد وظيفة كل فقرة (فرضية، دليل، اعتراض، تحفظ) يجيب عن سؤال الغرض الرئيسي فوراً ويسهّل العثور على الدليل.</p>',
      ],
    },
    fig1: {
      type: 'bars',
      title: 'Typical 23-Question GMAT Focus Verbal Allocation',
      xlabel: 'Task Cluster',
      ylabel: 'Approx. Questions',
      bars: [
        { label: 'CR Logic', value: 11, highlight: true },
        { label: 'RC Main', value: 4 },
        { label: 'RC Detail', value: 4 },
        { label: 'RC Infer', value: 4 },
      ],
    },
    fig1CapEn: 'Verbal Reasoning balances ~11 standalone Critical Reasoning prompts with ~12 Reading Comprehension items across 3–4 passages.',
    fig1CapAr: 'يوازن القسم اللفظي بين قرابة ١١ سؤالاً في الاستدلال النقدي ونحو ١٢ سؤالاً في الفهم القرائي موزعة على ٣ إلى ٤ نصوص.',
    fig2: {
      type: 'fn',
      title: 'Checkpoint Target: Questions Completed vs. Minutes Elapsed',
      xrange: [0, 45],
      yrange: [0, 24],
      fns: [
        { fn: '0.511*x', color: 'var(--fig-indigo)', label: 'Steady 1.96 min/Q Pace' },
        { fn: '0.45*x', color: 'var(--fig-amber)', dash: '4,4', label: 'Lagging Pace Threshold' },
      ],
      points: [
        { x: 11.5, y: 6, label: 'Q6 (11.5m)' },
        { x: 23.5, y: 12, label: 'Q12 (23.5m)' },
        { x: 35, y: 18, label: 'Q18 (35m)' },
      ],
    },
    fig2CapEn: 'The linear pacing graph at checkpoints Q6, Q12, and Q18 tracks whether RC passage investments remain aligned with the 45-minute clock.',
    fig2CapAr: 'محطات المتابعة عند الأسئلة ٦ و١٢ و١٨ تضبط وتيرة القراءة ضمن مهلة ٤٥ دقيقة.',
    explorer: makeExp(
      'gmatvrAboutCanvas',
      '⊙ Explorer · Verbal Reasoning Pacing & CR/RC Budget',
      '⊙ مستكشف · محاكي توقيت الاستدلال اللفظي وتوزيع CR و RC',
      'Interactive GMAT Verbal Reasoning pacing simulator across CR and RC question counts',
      'مستكشف تفاعلي لضبط زمن أسئلة الاستدلال النقدي ونصوص الفهم القرائي',
      'Verbal clock allocation across CR items and RC passages',
      'جدول توزيع زمن الاستدلال اللفظي حسب عدد الأسئلة والنصوص',
      'Segment', 'الجزء', 'Time Allocated', 'الزمن المخصص',
      [
        ctrlSlider('gmatvrAboutCr', 'CR Questions <b>\\(n_{CR} =\\)</b>', 'أسئلة CR <b>\\(n =\\)</b>', 8, 14, 11, 1, 'gmatvrAboutCrV', '11', 'Number of Critical Reasoning items in the 23-Q section', 'عدد أسئلة الاستدلال النقدي من أصل ٢٣ سؤالاً'),
        ctrlSlider('gmatvrAboutRc', 'RC Passages <b>\\(p =\\)</b>', 'نصوص RC <b>\\(p =\\)</b>', 3, 4, 4, 1, 'gmatvrAboutRcV', '4', 'Number of Reading Comprehension passages', 'عدد نصوص الفهم القرائي'),
      ],
      [
        { id: 'gmatvrAboutCrSec', label: b('CR Time Target', 'زمن CR المستهدف'), colorClass: 'indigo', value: '1.85 min/Q' },
        { id: 'gmatvrAboutRcSec', label: b('RC Items Remaining', 'أسئلة RC المتبقية'), colorClass: 'amber', value: '12 Qs' },
        { id: 'gmatvrAboutRev', label: b('Review Buffer', 'احتياطي المراجعة'), value: '3.0 min' },
      ],
      'With 23 questions in 45 minutes and Sentence Correction retired, reserving 2.5–3.0 minutes for Review-Three keeps every decision deliberate.',
      'مع ٢٣ سؤالاً في ٤٥ دقيقة، يضمن تخصيص ٢٫٥ إلى ٣ دقائق لمراجعة الأسئلة المعلّمة عدم خسارة درجات سهلة في النهاية.'
    ),
    tableCapEn: 'GMAT™ Focus Verbal Reasoning — Task Inventory & Elimination Guide',
    tableCapAr: 'جرد مهام الاستدلال اللفظي واستراتيجيات الاستبعاد السريعة',
    tableHeaders: [['Verbal Task Family', 'فئة السؤال اللفظي'], ['Typical Share', 'النسبة التقريبية'], ['Core Skill Tested', 'المهارة المختبرة'], ['Primary Trap Pattern', 'نمط الفخ الأكثر شيوعاً']],
    tableRows: [
      [['CR — Structure & Boldface', 'CR — البنية والعبارات الغليظة'], ['~10–15%', '١٠–١٥٪'], ['Distinguishing premise, counter, conclusion', 'تمييز المقدمة عن النتيجة'], ['Mislabeling a conceded counterclaim', 'الخلط بين الدليل المعارض والنتيجة']],
      [['CR — Assumptions', 'CR — الافتراضات'], ['~15–20%', '١٥–٢٠٪'], ['Bridging premise-to-conclusion gaps', 'سد الفجوة بين المقدمات والنتيجة'], ['Strengtheners that are not strictly required', 'بدائل تقوي لكنها غير لازمة بالنفي']],
      [['CR — Strengthen / Weaken / Evaluate', 'CR — التقوية والتضعيف والتقييم'], ['~20–25%', '٢٠–٢٥٪'], ['Testing causal alternatives & missing baselines', 'فحص البدائل السببية والأساس المفقود'], ['Reversing the causal direction', 'عكس اتجاه العلاقة السببية']],
      [['CR — Paradox, Flaws & Inference', 'CR — المفارقات والعيوب والاستدلال'], ['~10–15%', '١٠–١٥٪'], ['Reconciling tensions; strict deduction', 'التوفيق بين ظاهرتين واستخلاص اللازم'], ['Explaining only half of the paradox', 'تفسير طرف واحد من التناقض فقط']],
      [['RC — Main Purpose & Structure', 'RC — الغرض الرئيسي والبنية'], ['~15–20%', '١٥–٢٠٪'], ['Tracking thesis shift and tone across paragraphs', 'تتبع تحول الفكرة والنبرة'], ['Correct for one paragraph only', 'خيار يصف فقرة واحدة دون سائر النص']],
      [['RC — Inference, Detail & Data Claims', 'RC — التفاصيل والاستنتاج والأدلة'], ['~25–30%', '٢٥–٣٠٪'], ['Locating textual qualifications & experimental logic', 'تحديد التحفظات ومنطق التجارب'], ['Unstated outside extrapolation', 'استقراء غير مدعوم بتفاصيل النص']],
    ],
    cardsHeading: 'Verbal Reasoning — Architecture & Pacing Flashcards',
    cards: [
      ['Retired Question Type', 'الصيغة الملغاة في GMAT', 'Sentence Correction is 100% retired; Verbal Focus tests only Critical Reasoning and Reading Comprehension.', 'أُلغي تصحيح الجمل كلياً؛ يختبر القسم اللفظي الاستدلال النقدي والفهم القرائي فقط.'],
      ['Verbal Pacing Target', 'ميزانية زمن القسم اللفظي', '23 MCQs in 45 minutes = ~1 minute 57 seconds average per item across CR and RC.', '٢٣ سؤال اختيار متعدد في ٤٥ دقيقة بمعدل يقارب دقيقة و٥٧ ثانية للسؤال الواحد.'],
      ['CR Argument Formula', 'معادلة الحجة النقدية', 'Conclusion = Stated Premises + Unstated Assumption bridging any shifted term or causal claim.', 'الاستنتاج = المقدمات المصرح بها + الافتراض الضمني الذي يربط بين المفاهيم.'],
      ['Review-Three Limit', 'حد تعديل الإجابات الثلاث', 'You may change at most 3 answers per section at the end, and only on items already submitted.', 'يسمح بتعديل ٣ إجابات كحد أقصى في نهاية القسم، وبشرط وجود إجابة مسبقة لكل سؤال.'],
      ['Blank Item Penalty', 'عقوبة السؤال المتروك', 'Leaving Verbal questions blank at timeout costs far more points than educated elimination.', 'ترك أسئلة فارغة عند انتهاء الوقت يُنقص الدرجة أكثر بكثير من التخمين بعد الاستبعاد.'],
      ['RC Structural Read', 'القراءة البنيوية للنصوص', 'Label each paragraph role (claim, evidence, contrast) once so question lookups take under 15 s.', 'حدّد وظيفة كل فقرة مرة واحدة (ادعاء، دليل، اعتراض) لتختصر زمن البحث عن الدليل.'],
    ],
    workedExamples: [
      ['Worked Example i.1 — Diagnosing Conclusion vs. Premise', 'مثال محلول م.١ — التمييز السريع بين المقدمة والنتيجة',
        '<div class="cs-en-quote" dir="ltr" lang="en">Over the past five years, municipal bike-share ridership doubled while helmet sales fell by 18%. Therefore, riders are growing increasingly indifferent to head-injury safety rules.</div>Identify the conclusion, the stated evidence, and the missing bridge.',
        'في الحجة التالية: <div class="cs-en-quote" dir="ltr" lang="en">Over the past five years, municipal bike-share ridership doubled while helmet sales fell by 18%. Therefore, riders are growing increasingly indifferent to head-injury safety rules.</div> حدّد النتيجة والدليل الصريح والفجوة الضمنية.',
        '<strong>Evidence:</strong> Bike-share ridership doubled while helmet sales fell 18%. <strong>Conclusion (after "Therefore"):</strong> Riders are growing indifferent to safety. <strong>Missing bridge:</strong> Helmet sales dropped because of rider indifference rather than riders reusing existing helmets or rental kiosks supplying free helmets.',
        '<strong>الدليل:</strong> تضاعف استخدام الدراجات مع انخفاض مبيعات الخوذات ١٨٪. <strong>النتيجة:</strong> لامبالاة الراكبين بالسلامة. <strong>الفجوة المنطقية:</strong> افتراض عدم امتلاكهم خوذات مسبقاً أو عدم توفير المحطات لخوذات مجانية.'],
      ['Worked Example i.2 — Managing an RC Cluster Clock', 'مثال محلول م.٢ — إدارة ساعة نص الفهم القرائي',
        'At minute 18:00 remaining in the Verbal section, you arrive at Question 14 (a 340-word RC passage with 3 attached questions). How should you budget the 4-question sprint to Q17?',
        'عند الدقيقة ١٨ المتبقية وصلت إلى السؤال ١٤ (نص من ٣٤٠ كلمة يتبعه ٣ أسئلة حتى السؤال ١٧). كيف توزّع الوقت؟',
        'Budget <strong>2.5 min</strong> for structural mapping on Q14 + <strong>1.0 min</strong> to answer Q14, then <strong>50 s each</strong> on Q15–Q17 (total ~6.0 min), leaving <strong>12.0 min</strong> for the final 6 questions (2.0 min/Q including Review-Three buffer).',
        'خصص <strong>دقيقتين ونصف</strong> لرسم خريطة الفقرات مع دقيقة للإجابة عن السؤال ١٤، ثم ٥٠ ثانية لكل سؤال من ١٥ إلى ١٧، ليتبقى ١٢ دقيقة كاملة للأسئلة الستة الأخيرة.'],
      ['Worked Example i.3 — Spotting Scope Shifts in Traps', 'مثال محلول م.٣ — كشف مصيدة انزياح النطاق في البدائل',
        '<div class="cs-en-quote" dir="ltr" lang="en">A logistics firm cut highway fuel bills by 14% using route-optimization software. Conclusion: Route software will reduce the firm’s total annual operating expenses.</div>Why does an option discussing "driver turnover rates dropping" miss the logical gap?',
        'في حجة خفض تكاليف الوقود بنسبة ١٤٪ استنتاجاً بأن برمجيات التوجيه ستخفض إجمالي المصروفات التشغيلية السنوية: <div class="cs-en-quote" dir="ltr" lang="en">A logistics firm cut highway fuel bills by 14% using route-optimization software. Conclusion: Route software will reduce the firm’s total annual operating expenses.</div> لماذا يُعد بديل يتحدث عن استقرار السائقين خارج النطاق؟',
        'The argument jumps from <em>fuel bills</em> to <em>total operating expenses</em>; the true bridge is whether software licensing fees or non-fuel costs exceed the 14% fuel savings—driver turnover is an irrelevant tangent unless linked to operating cost.',
        'قفز الاستنتاج من <em>فاتورة الوقود</em> إلى <em>إجمالي المصروفات التشغيلية</em>؛ لذا فالفجوة الحقيقية تتعلق بتكلفة ترخيص البرنامج نفسها، لا بدوران الموظفين غير المرتبط بالمعادلة المالية.'],
      ['Worked Example i.4 — Filtering Extreme Inference Distractors', 'مثال محلول م.٤ — استبعاد بدائل التطرف في الاستنتاج',
        '<div class="cs-en-quote" dir="ltr" lang="en">In three urban clinics, tele-triage reduced non-urgent ER visits by 22% among patients under 40.</div>Evaluate the candidate inference: "Tele-triage eliminates all non-urgent ER visits for patients who own smartphones."',
        'بناءً على المعطى التالي حول ثلاث عيادات حضرية: <div class="cs-en-quote" dir="ltr" lang="en">In three urban clinics, tele-triage reduced non-urgent ER visits by 22% among patients under 40.</div> قيّم صحة العبارة القائلة إن الفرز الهاتفي يلغي جميع الزيارات غير الطارئة لمالكي الهواتف.',
        'False/unsupported: "22% reduction among under-40 patients in three urban clinics" cannot justify "eliminates <em>all</em>" or generalize to every smartphone owner regardless of age or geography.',
        'العبارة خاطئة وغير مدعومة؛ فالنسبة المذكورة ٢٢٪ لدى فئة عمرية محددة لا تسمح بالقفز إلى تعميم قطعي يلغي جميع الزيارات.'],
      ['Worked Example i.5 — High-Value Review-Three Use in Verbal', 'مثال محلول م.٥ — الاستخدام الأمثل لتعديل ٣ إجابات في اللفظي',
        'You finished Q23 with 2:40 left and bookmarked Q7 (CR Weaken between B and E) and Q19 (RC Detail whose paragraph you skipped checking closely). Which item warrants re-checking first?',
        'أنهيت السؤال ٢٣ وبقي دقيقتان و٤٠ ثانية مع تمييز السؤال ٧ (تردد بين بديلين في CR) والسؤال ١٩ (تفصيل نصي لم تفحص فقرته بدقة). بأيهما تبدأ؟',
        'Start with <strong>Q19 (RC Detail)</strong>: verifying one exact sentence inside a specific paragraph yields objective proof in 60 seconds, whereas revisiting an already narrowed 50/50 CR judgment often wastes time.',
        'ابدأ بالسؤال <strong>١٩ (التفصيل القرائي)</strong>؛ لأن الرجوع إلى سطر محدد في النص يمنحك يقيناً قاطعاً خلال دقيقة، بينما يكثر التردد في بدائل الاستدلال النقدي المتقاربة.'],
    ],
    practiceProblems: [
      ['Practice i.1: Under GMAT™ Focus Edition rules, how many Sentence Correction questions appear in a 23-question Verbal Reasoning section?', 'تمرين م.١: وفق قواعد اختبار GMAT المحدّثة، كم عدد أسئلة تصحيح الجمل داخل قسم الاستدلال اللفظي المكوّن من ٢٣ سؤالاً؟',
        '<strong>Zero</strong>—GMAC completely retired Sentence Correction in GMAT™ Focus Edition; all 23 Verbal items are Critical Reasoning and Reading Comprehension.',
        '<strong>صفر</strong>؛ فقد أُلغي تصحيح الجمل تماماً في النسخة المحدّثة، وتنحصر الأسئلة الثلاثة والعشرون في الاستدلال النقدي والفهم القرائي.',
        [['Recall GMAT Focus Verbal structural reform.', 'استحضر التحديث الجوهري في بنية القسم اللفظي.'], ['Note only CR and RC remain.', 'تذكّر بقاء فرعين فقط.'], ['Count Sentence Correction items.', 'حدّد عدد أسئلة تصحيح الجمل.']]],
      ['Practice i.2: You reach Question 12 of 23 with 20:00 remaining on the Verbal clock. Compare your pace against the 45-minute linear target.', 'تمرين م.٢: وصلت إلى السؤال ١٢ من ٢٣ مع تبقي ٢٠ دقيقة. قارن سرعتك بالمعدل الخطي لقسم مدته ٤٥ دقيقة.',
        'Halfway through 23 items is ~11.5 items (~22:30 remaining). Being at Q12 with 20:00 left puts you roughly <strong>2.5 minutes behind</strong> linear pace, meaning you should cap the next two CR items at 90 seconds each.',
        'منتصف الوقت يوافق ٢٢٫٥ دقيقة متبقية، لذا فأنت متأخر بنحو <strong>دقيقتين ونصف</strong>، ما يستلزم تسريع السؤالين القادمين في الاستدلال النقدي.',
        [['Compute halfway mark of 45 minutes.', 'احسب منتصف مهلة ٤٥ دقيقة.'], ['Compare 20:00 remaining against 22:30.', 'قارن ٢٠ دقيقة بـ ٢٢٫٥ دقيقة.'], ['Adjust pace on standalone CR prompts.', 'اضبط سرعة أسئلة CR التالية.']]],
      ['Practice i.3: Identify the structural indicator words for Premises vs. Conclusions in GMAT arguments.', 'تمرين م.٣: حدّد الكلمات الدلالية الشائعة التي تميّز المقدمات عن الاستنتاجات في حجج الاختبار.',
        'Premise markers include <em>because, since, for, given that, as evidenced by</em>. Conclusion markers include <em>therefore, thus, consequently, hence, it follows that, clearly</em>.',
        'مؤشرات المقدمات تدل على السبب أو الدليل، بينما مؤشرات الاستنتاج تدل على النتيجة المنطقية مثل: لذلك، وبالتالي، ومن ثم، مما يثبت أن.',
        [['Group causal/evidence conjunctions.', 'صنّف أدوات التعليل والاستدلال.'], ['Contrast with deductive result adverbs.', 'ميّزها عن أدوات النتيجة الحتمية.'], ['Remember the "Why Test" confirms premises.', 'استخدم اختبار لماذا لتأكيد المقدمة.']]],
      ['Practice i.4: Why should a candidate read the entire CR stimulus cleanly before glancing at choices (A)–(E)?', 'تمرين م.٤: لماذا يُنصح بقراءة نص الاستدلال النقدي كاملاً وتحديد النتيجة قبل النظر إلى البدائل الخمسة؟',
        'Looking at choices first exposes you to four engineered distractors designed to distort the argument’s scope; diagnosing the conclusion–premise gap first makes the correct answer stand out immediately.',
        'مراجعة البدائل قبل تشخيص النتيجة تعرّضك لأربعة فخاخ مصممة لتشتيت النطاق المنطقي، بينما صياغة الفجوة مسبقاً تجعل الخيار الصحيح واضحاً فوراً.',
        [['Avoid distractor framing before mapping logic.', 'تجنّب تشويش البدائل قبل رسم المنطق.'], ['Isolate conclusion + gap first.', 'استخلص النتيجة والفجوة أولاً.'], ['Use pre-phrasing as an anchor.', 'اجعل الصياغة المسبقة معياراً للانتقاء.']]],
      ['Practice i.5: An RC passage has 4 paragraphs where Paragraph 1 introduces a classical theory, Paragraph 2 gives anomaly evidence, and Paragraphs 3–4 propose a revised model. What is the passage’s primary purpose?', 'تمرين م.٥: نص من ٤ فقرات تعرض أولاها نظرية قديمة، وتقدّم الثانية أدلة شاذة عنها، وتقترح الثالثة والرابعة نموذجاً بديلاً. ما الغرض الرئيسي للنص؟',
        'Its primary purpose is to <strong>challenge a traditional view using anomalous evidence and advance an alternative explanation</strong> (not merely summarize the old theory).',
        'الغرض الرئيسي هو <strong>تفنيد طرح تقليدي بأدلة مخالفة وتقديم تفسير علمي بديل</strong>، لا مجرد تلخيص النظرية القديمة.',
        [['Trace shift across all four paragraphs.', 'تتبع التحول الفكري عبر الفقرات الأربع.'], ['Combine anomaly evidence + new model.', 'اجمع بين دحض القديم وطرح البديل.'], ['Reject single-paragraph choices.', 'استبعد الخيار الذي يختزل النص في فقرة واحدة.']]],
      ['Practice i.6: At 0:45 remaining, Question 23 is unsubmitted and two items remain bookmarked. What must you execute first?', 'تمرين م.٦: تبقّت ٤٥ ثانية وأنت في السؤال ٢٣ قبل تثبيت إجابته مع وجود سؤالين معلّمين للمراجعة. ما أول إجراء يجب تنفيذه؟',
        '<strong>Submit an answer to Question 23 immediately</strong> before reviewing earlier bookmarks—unanswered items incur severe penalties, and the Review screen only opens after Q23 is submitted.',
        '<strong>تثبيت إجابة السؤال ٢٣ فوراً</strong>؛ لأن النظام لا يفتح شاشة المراجعة قبل الإجابة عن جميع الأسئلة، ولأن ترك السؤال فارغاً يفرض خصماً كبيراً في الدرجة.',
        [['Note Section Review locks until Q23 is answered.', 'تذكّر أن شاشة المراجعة لا تُفتح قبل الإجابة عن السؤال الأخير.'], ['Prevent blank-item timeout penalty.', 'تجنّب خصم الدرجات على السؤال المتروك.'], ['Submit Q23 first, then review bookmarks.', 'ثبّت إجابة السؤال ٢٣ أولاً ثم راجع العلامات.']]],
    ],
    seeAlso: [
      { label: 'CR — Structure & Boldface', chapterId: 'gmatvr-cr-structure-boldface', trackId: 'gmatvr' },
      { label: 'GMAT™ Focus Data Insights', chapterId: 'gmatdi-about', trackId: 'gmatdi' },
      { label: 'GMAT™ Focus Quantitative Reasoning', chapterId: 'gmat-about', trackId: 'gmat' },
    ],
  },

  {
    id: 'gmatvr-cr-structure-boldface',
    num: '1',
    titleEn: 'Critical Reasoning — Argument Structure, Method of Reasoning & Boldface',
    titleAr: 'الاستدلال النقدي — بنية الحجة وأسلوب البرهنة والأدوار المنطقية (Boldface)',
    railEn: '1. CR: Structure & Boldface',
    railAr: '١. بنية الحجة والأدوار المنطقية',
    category: 'Critical Reasoning · Foundations',
    weight: '~12% of VR · No Calc',
    topics: ['Main vs Intermediate Conclusion', 'Concession & Counterclaim', 'Boldface Role Tagging', 'Method of Reasoning'],
    domains: ['CR — Structure & Boldface'],
    texts: [
      b(
        '<p><strong>Dissecting Every Sentence Before Reading Choices:</strong> GMAT Boldface and Method-of-Reasoning items ask <em>what role</em> highlighted statements play—not whether the argument is valid or true in the real world. Every clause falls into one of five structural categories: <strong>Evidence/Premise</strong>, <strong>Conceded Counterpoint</strong>, <strong>Target Position Rebutted</strong>, <strong>Intermediate Conclusion</strong>, or <strong>Main Conclusion</strong>.</p>',
        '<p><strong>تشريح كل جملة قبل قراءة البدائل:</strong> تسأل مسائل العبارات المميزة بالخط العريض وأسلوب الاستدلال عن <em>الوظيفة المنطقية</em> للجمل، لا عن صحتها الواقعية. وتنحصر أي عبارة في واحد من خمسة أدوار: <strong>مقدمة أو دليل</strong>، أو <strong>نقطة مسلّم بها</strong>، أو <strong>رأي مستهدف بالتفنيد</strong>، أو <strong>نتيجة وسيطة</strong>، أو <strong>استنتاج رئيسي</strong>.</p>'
      ),
      b(
        '<p><strong>Main Conclusion vs. Intermediate Conclusion ("The Why Test"):</strong> When two claims appear chained together, test sentence \\(A\\) and sentence \\(B\\) with <em>"A because B"</em> vs. <em>"B because A"</em>. Whichever statement receives support without supporting anything higher is the <strong>Main Conclusion</strong>; a claim supported by data that in turn supports a broader verdict is an <strong>Intermediate Conclusion</strong>.</p>',
        '<p><strong>الاستنتاج الرئيسي مقابل الاستنتاج الوسيط (اختبار لماذا):</strong> عندما تتسلسل عبارتان دعماً لبعضهما، جرّب العلاقة السببية بينهما؛ فالعبارة التي تتلقى الدعم دون أن تدعم ما فوقها هي <strong>الاستنتاج الرئيسي</strong>، أما العبارة المدعومة بدليل والتي تدعم بدورها حكماً أعم فهي <strong>استنتاج وسيط</strong>.</p>'
      ),
      b(
        '<p><strong>Author Stance &amp; Pivot Signals in Boldface Items:</strong> Pivot words (<em>however, yet, nevertheless, although, critics contend</em>) partition an argument into <strong>Pro-Argument</strong> (author endorses) vs. <strong>Conceded/Opposed</strong> (author acknowledges or rejects). Always check two things for each boldface clause: (1) is it evidence or judgment, and (2) does it support or oppose the main conclusion?</p>',
        '<p><strong>موقف الكاتب ومفاتيح التحول في العبارات المميزة:</strong> تقسم أدوات الاستدراك والاعتراض الحجة إلى طرفين: ما يتبناه الكاتب وما يقرّ به مؤقتاً أو ينقضه. افحص أمرين لكل عبارة مميزة: هل هي حقيقة أم حكم تقويمي، وهل تؤيد الاستنتاج الرئيسي أم تعارضه؟</p>'
      ),
    ],
    callouts: {
      def: [
        '● Core Rule: Two-Axis Boldface Classifier',
        '● القاعدة الأساسية: تصنيف العبارات المميزة على محورين',
        '<p>Tag every boldface portion along two axes: <strong>(1) Type:</strong> Factual finding / assumption / target claim / conclusion, and <strong>(2) Alignment:</strong> Supports author’s main thesis, conceded as an exception, or opposed/rebutted by the author.</p>',
        '<p>صنّف كل عبارة مميزة على محورين واضحين: <strong>أولاً نوعها</strong> (حقيقة أم فرضية أم استنتاج)، و<strong>ثانياً اتجاهها</strong> (تؤيد استنتاج الكاتب أم يسلّم بها تحفظاً أم يرفضها ويدحضها).</p>',
      ],
      thm: [
        '📐 Transitive Support Chain Rule',
        '📐 قاعدة سلسلة الدعم الانتقالية',
        '<p>If Fact \\(F \\implies\\) Claim \\(M \\implies\\) Claim \\(C\\), then \\(M\\) acts simultaneously as an <em>intermediate conclusion</em> (supported by \\(F\\)) and as a <em>premise</em> for \\(C\\). Correct boldface answers often describe \\(M\\) precisely as "a judgment supported in the argument that in turn supports the main conclusion."</p>',
        '<p>إذا دعمت الحقيقة \\(F\\) العبارة \\(M\\) ثم دعمت \\(M\\) الاستنتاج \\(C\\)، فإن \\(M\\) يؤدي دورين معاً: نتيجة وسيطة للحقيقة \\(F\\)، ومقدمة للاستنتاج النهائي \\(C\\).</p>',
      ],
      tip: [
        '💡 Eliminate First by Direction Before Checking Wording',
        '💡 استبعد بالاتجاه المنطقي قبل التدقيق في الصياغة',
        '<p>Usually 2–3 choices fail immediately because they swap <em>supports</em> vs. <em>calls into question</em> or label an <em>evidence figure</em> as "a position the argument seeks to establish." Strip abstract phrasing ("the first... the second...") back onto concrete sentences.</p>',
        '<p>تسقط غالباً عبارتان أو ثلاث فوراً لقلبها اتجاه التأييد والمعارضة أو لوصفها رقماً واقعياً بأنه النتيجة التي تسعى الحجة لإثباتها؛ فاستبدل الألفاظ المجردة بجمل الحجة الفعلية عند الفحص.</p>',
      ],
      warn: [
        '⚠️ Conceded Counterclaim vs. Author’s Conclusion Trap',
        '⚠️ فخ الخلط بين الاعتراف المبدئي والنتيجة النهائية',
        '<p>Words like <em>"Admittedly, early trials lowered blood pressure..."</em> introduce a <strong>concession</strong>, NOT evidence supporting the author’s negative verdict. Labeling a conceded point as "evidence for the main conclusion" is GMAC’s top boldface distractor.</p>',
        '<p>تبدأ عبارات التسليم المبدئي بألفاظ مثل: <em>من المسلم به</em> أو <em>صحيح أن</em>، وهي قيود يعترف الكاتب بصحتها قبل أن يطرح استنتاجه المغاير؛ لذا فاعتبارها دليلاً يؤيد استنتاج الكاتب هو أشهر فخاخ الاختبار.</p>',
      ],
      pf: [
        '◆ Proof Sketch: Why Abstract Role Descriptions Never Depend on Subject Matter',
        '◆ لمحة برهانية: لماذا تستقل الأوصاف المنطقية عن موضوع النص',
        '<p>Whether an argument discusses municipal transit, semiconductor yields, or Roman coinage, structural truth depends purely on inferential arrows. Replacing nouns with symbols \\(X\\) and \\(Y\\) verifies the logical skeleton without domain bias.</p>',
        '<p>سواء تناول النص النقل الحضري أو تصنيع الرقائق أو التاريخ القديم، فإن الوصف الصحيح يعتمد كلياً على أسهم الدعم والمعارضة بين الجمل لا على معرفة مسبقة بالمجال.</p>',
      ],
    },
    fig1: {
      type: 'bars',
      title: 'Structural Role Distribution in Hard CR Boldface Items',
      xlabel: 'Sentence Role',
      ylabel: 'Relative Frequency (%)',
      bars: [
        { label: 'Main Concl', value: 28, highlight: true },
        { label: 'Evidence', value: 32 },
        { label: 'Concession', value: 18 },
        { label: 'Interm Concl', value: 22 },
      ],
    },
    fig1CapEn: 'Boldface choices frequently pair an Evidence or Concession clause with an Intermediate or Main Conclusion.',
    fig1CapAr: 'تميل أسئلة العبارات المميزة إلى الجمع بين جملة دليل أو تسليم وجملة استنتاج وسيط أو رئيسي.',
    fig2: {
      type: 'multi_line',
      title: 'Elimination Speed Gain Using Role Pre-Tagging (Seconds/Step)',
      xLabels: ['Read Stem', 'Tag Roles', 'Check BF1', 'Check BF2', 'Confirm'],
      ylabel: 'Cumulative Seconds',
      series: [
        { name: 'Pre-Tag Method', values: [28, 42, 65, 84, 98], color: 'var(--fig-indigo)' },
        { name: 'Choice-First Guesswork', values: [28, 35, 78, 122, 148], color: 'var(--fig-amber)' },
      ],
    },
    fig2CapEn: 'Pre-tagging author alignment trims ~50 seconds off dense dual-boldface comparisons by eliminating half the choices on sight.',
    fig2CapAr: 'وسم موقف الكاتب مسبقاً يوفّر قرابة ٥٠ ثانية عبر إسقاط نصف البدائل من القراءة الأولى.',
    explorer: makeExp(
      'gmatvrStructCanvas',
      '⊙ Explorer · Argument Role & Pivot Mapper',
      '⊙ مستكشف · مصنف الأدوار المنطقية وأدوات الاستدراك',
      'Interactive GMAT CR argument role and boldface classification explorer',
      'مستكشف تفاعلي لتحديد أدوار الجمل في الحجج النقدية وموقف الكاتب منها',
      'CR structural classification and pivot-alignment breakdown',
      'جدول تصنيف الجمل المنطقية وموقف الكاتب منها',
      'Sentence Structure Element', 'عنصر البنية المنطقية', 'Logical Tag', 'التصنيف المنطقي',
      [
        ctrlSlider('gmatvrStructTone', 'Pivot Strength <b>\\(p =\\)</b>', 'قوة الاستدراك <b>\\(p =\\)</b>', 1, 3, 2, 1, 'gmatvrStructToneV', 'Moderate', '1 = Straight Premise Chain, 2 = Single Pivot Concession, 3 = Dual Rebuttal + Interm Conclusion', '١ = سلسلة مقدمات مباشرة، ٢ = استدراك مفرد، ٣ = نقض مزدوج واستنتاج وسيط'),
        ctrlSlider('gmatvrStructChain', 'Inference Depth <b>\\(d =\\)</b>', 'عمق الاستنتاج <b>\\(d =\\)</b>', 1, 3, 2, 1, 'gmatvrStructChainV', '2 steps', 'Number of inferential jumps between evidence and main conclusion', 'عدد خطوات الانتقال من الدليل إلى النتيجة النهائية'),
      ],
      [
        { id: 'gmatvrStructBf1', label: b('First Highlighted Role', 'دور العبارة الأولى'), colorClass: 'indigo', value: 'Conceded Evidence' },
        { id: 'gmatvrStructBf2', label: b('Second Highlighted Role', 'دور العبارة الثانية'), colorClass: 'amber', value: 'Main Conclusion' },
        { id: 'gmatvrStructAlign', label: b('Author Alignment', 'اتجاه الكاتب'), value: 'Rebuttal Pivot' },
      ],
      'Always test "Does the author accept this statement as true?" and "Does it support or challenge the ultimate claim?" before scanning options.',
      'افحص سؤالين قبل الخيارات: هل يقبل الكاتب العبارة أم يرفضها، وهل تدعم الاستنتاج النهائي أم تحدّ منه؟'
    ),
    tableCapEn: 'Signal-Word Map for CR Structure & Boldface Tagging',
    tableCapAr: 'خريطة مفاتيح الربط لتحديد الوظيفة المنطقية لكل جملة',
    tableHeaders: [['Signal Expression', 'أداة الربط الدلالية'], ['Role Indicated', 'الدور المنطقي الدال عليه'], ['Supports Author?', 'هل يؤيد الكاتب؟'], ['Example Structural Tag', 'الوسم الهيكلي المختصر']],
    tableRows: [
      [['Because / Since / Survey data show', 'لأن / بناءً على بيانات المسح'], ['Supporting premise / factual basis', 'مقدمة أو أساس واقعي'], ['Yes (accepted fact)', 'نعم (معطى مقبول)'], ['Evidence for conclusion', 'دليل يدعم النتيجة']],
      [['Admittedly / Granted / Critics note', 'من المسلم به / يقرّ المنتقدون'], ['Concession or opposing consideration', 'اعتراف أو اعتراض مبدئي'], ['True, yet outweighed', 'مقبول لكنه غير حاسم'], ['Conceded counterpoint', 'نقطة مسلّم بها معارضة']],
      [['Yet / However / On the contrary', 'غير أن / على النقيض من ذلك'], ['Rebuttal pivot shifting stance', 'تحول عكسي نحو موقف الكاتب'], ['Author takes over', 'يبدأ موقف الكاتب'], ['Pivot toward main verdict', 'تحول نحو الحكم الرئيسي']],
      [['Therefore / Thus / Hence / Clearly', 'لذلك / وبالتالي / ومن ثم'], ['Deductive or main conclusion', 'الاستنتاج الرئيسي أو الوسيط'], ['Yes (core target)', 'نعم (الادعاء المستهدف)'], ['Claim the argument establishes', 'النتيجة التي تسعى لإثباتها']],
    ],
    cardsHeading: 'CR Structure & Boldface — Flashcards',
    cards: [
      ['The Why Test', 'اختبار لماذا للتمييز', 'Between claims A and B, ask "Does A exist to prove B, or B to prove A?" The endpoint is the Main Conclusion.', 'اسأل أي العبارتين تُقدَّم سبباً للأخرى؛ العبارة الأخيرة التي يتوقف عندها البرهان هي النتيجة الرئيسية.'],
      ['Intermediate Conclusion', 'الاستنتاج الوسيط', 'A claim backed by premises that in turn acts as a premise supporting a broader ultimate conclusion.', 'حكم تدعمه مقدمات أولية ويُستخدم بدوره كمقدمة لدعم الاستنتاج النهائي الأعم.'],
      ['Conceded Premise', 'المقدمة المسلّم بها', 'A fact the author admits is true (often via "Granted" or "Although") even though it leans against the conclusion.', 'حقيقة يقرّ الكاتب بصحتها مؤقتاً رغم أنها تبدو لصالح الرأي المخالف.'],
      ['Rebutted Claim', 'الادعاء المفنّد', 'An opposing hypothesis or folk belief cited solely so the author can prove it false or incomplete.', 'رأي خصم أو تفسير شائع يُذكر في مطلع الحجة لكي يتولى الكاتب دحضه لاحقاً.'],
      ['Method of Reasoning', 'أسلوب البرهنة المنطقي', 'Describes how the argument proceeds abstractly (counterexample, analogy, dilemma, ruling out alternatives).', 'يصف آلية الحجة تجريدياً مثل تقديم مثال مضاد أو قياس تمثيلي أو حصر الاحتمالات.'],
      ['Two-Step Boldface Check', 'الفحص الثنائي للعبارة الغليظة', 'Separate "Fact vs. Judgment" from "Supports vs. Opposes conclusion" before reading A–E.', 'افصل بين كون العبارة حقيقة أو حكماً، وبين تأييدها للاستنتاج أو معارضتها قبل قراءة الخيارات.'],
    ],
    workedExamples: [
      ['Worked Example 1.1 — Dual Boldface with Concession & Verdict', 'مثال محلول ١.١ — عبارة مسلّم بها مع استنتاج رئيسي',
        '<div class="cs-en-quote" dir="ltr" lang="en">Analyst: <strong>Expanding express bus lanes initially slows general mixed-traffic speed on arterial avenues.</strong> Nevertheless, because high-capacity buses move six times as many commuters per lane-hour, <strong>city planners should convert one lane on every major corridor to dedicated bus transit.</strong></div>Identify the roles of the two boldface portions.',
        'في الحجة التالية: <div class="cs-en-quote" dir="ltr" lang="en">Analyst: <strong>Expanding express bus lanes initially slows general mixed-traffic speed on arterial avenues.</strong> Nevertheless, because high-capacity buses move six times as many commuters per lane-hour, <strong>city planners should convert one lane on every major corridor to dedicated bus transit.</strong></div> حدّد الدور المنطقي لكل من العبارتين الغليظتين.',
        'The first boldface states a <strong>conceded drawback</strong> that runs counter to the recommendation (signaled by "Nevertheless"). The second boldface states the analyst’s <strong>main conclusion</strong> (policy recommendation) supported by the sixfold throughput premise.',
        'العبارة الأولى تذكر <strong>ملاحظة سلبية مسلماً بها</strong> قد تبدو معارضة للتوصية بدليل كلمة الاستدراك بعدها، أما العبارة الثانية فهي <strong>الاستنتاج الرئيسي</strong> الذي يتبناه المحلل.'],
      ['Worked Example 1.2 — Intermediate vs. Ultimate Claim', 'مثال محلول ١.٢ — الاستنتاج الوسيط مقابل النهائي',
        '<div class="cs-en-quote" dir="ltr" lang="en">Soil cores from Valley X show zero charcoal deposits prior to 1200 CE. <strong>Thus, human forest-clearing agriculture had not yet reached Valley X by 1200 CE.</strong> Consequently, the 1150 CE stone terrace nearby could not have been built by Valley X grain farmers.</div>Classify the boldface claim.',
        'في النص التالي: <div class="cs-en-quote" dir="ltr" lang="en">Soil cores from Valley X show zero charcoal deposits prior to 1200 CE. <strong>Thus, human forest-clearing agriculture had not yet reached Valley X by 1200 CE.</strong> Consequently, the 1150 CE stone terrace nearby could not have been built by Valley X grain farmers.</div> ما دور العبارة الغليظة؟',
        'Notice two conclusion markers: "Thus" (supported by soil-core charcoal absence) and "Consequently" (supported by the agricultural timing). Therefore the boldface is an <strong>intermediate conclusion</strong> that derives from soil cores and supports the final terrace verdict.',
        'توجد نتيجتان متسلسلتان؛ فالعبارة الغليظة مستخلصة من فحص عينات التربة ثم تُستخدم فوراً لدعم النتيجة النهائية حول المدرّج الحجري، فهي إذن <strong>استنتاج وسيط</strong>.'],
      ['Worked Example 1.3 — Method of Reasoning: Eliminating Alternatives', 'مثال محلول ١.٣ — أسلوب البرهنة: استبعاد التفسيرات البديلة',
        '<div class="cs-en-quote" dir="ltr" lang="en">Economist: Retail vacancy rose 9% downtown. Property taxes remained unchanged and transit ridership actually grew, so commercial tax hikes and access bottlenecks cannot explain the downturn. Instead, remote-work adoption must account for the vacancies.</div>Describe the economist’s method of reasoning.',
        'في حجة الخبير الاقتصادي: <div class="cs-en-quote" dir="ltr" lang="en">Economist: Retail vacancy rose 9% downtown. Property taxes remained unchanged and transit ridership actually grew, so commercial tax hikes and access bottlenecks cannot explain the downturn. Instead, remote-work adoption must account for the vacancies.</div> صف أسلوب الاستدلال المتبع.',
        'The economist establishes a causal conclusion (remote work caused retail vacancies) <strong>by systematically ruling out two competing alternative explanations</strong> (property tax increases and transit bottlenecks).',
        'يُثبت الخبير الاقتصادي السبب المقترح (العمل عن بُعد) عبر <strong>استبعاد تفسيرين بديلين منافسين</strong> وهما زيادة الضرائب وأزمات النقل.'],
      ['Worked Example 1.4 — Counter-Position Plus Refuting Evidence', 'مثال محلول ١.٤ — رأي الخصم ودليل نقضه',
        '<div class="cs-en-quote" dir="ltr" lang="en"><strong>Some historians contend that medieval guild regulations suppressed all ceramic innovation.</strong> Yet <strong>kiln excavations in Delft uncovered four distinct high-temperature glazes invented inside strict guild workshops between 1380 and 1420.</strong></div>Classify both highlights.',
        'في الاقتباس: <div class="cs-en-quote" dir="ltr" lang="en"><strong>Some historians contend that medieval guild regulations suppressed all ceramic innovation.</strong> Yet <strong>kiln excavations in Delft uncovered four distinct high-temperature glazes invented inside strict guild workshops between 1380 and 1420.</strong></div> صنّف العبارتين الغليظتين.',
        'The first boldface introduces a <strong>position held by others that the argument challenges</strong>. The second provides <strong>empirical counter-evidence</strong> that directly refutes the "suppressed all innovation" claim.',
        'تمثل الأولى <strong>ادعاءً منسوباً لآخرين تسعى الحجة إلى تفنيده</strong>، بينما تقدم الثانية <strong>دليلاً أثرياً مضاداً</strong> ينقض التعميم القائل بانعدام الابتكار.'],
      ['Worked Example 1.5 — Dialogue Point-at-Issue Method', 'مثال محلول ١.٥ — استجابة الحوار ونقطة النزاع',
        '<div class="cs-en-quote" dir="ltr" lang="en">Maya: Subsidizing EV chargers creates fairness issues because taxpayers without cars fund infrastructure for affluent drivers. Tariq: Public transit riders actually suffer worse air quality along diesel bus routes; electrifying delivery vans with the same pool cuts respiratory harm for everyone.</div>How does Tariq respond to Maya?',
        'في الحوار التالي: <div class="cs-en-quote" dir="ltr" lang="en">Maya: Subsidizing EV chargers creates fairness issues because taxpayers without cars fund infrastructure for affluent drivers. Tariq: Public transit riders actually suffer worse air quality along diesel bus routes; electrifying delivery vans with the same pool cuts respiratory harm for everyone.</div> كيف يرد طارق على مايا؟',
        'Tariq does not deny Maya’s premise about taxpayer distribution; instead, he <strong>proposes reallocating the funding mechanism toward an alternative beneficiary</strong> (commercial van electrification) that delivers broader public health gains.',
        'لا ينكر طارق اعتراض مايا على دعم شواحن السيارات الخاصة، بل <strong>يقترح توجيه التمويل إلى بديل أوسع نفعاً</strong> يحسن جودة الهواء لجميع السكان.'],
    ],
    practiceProblems: [
      ['Practice 1.1: <div class="cs-en-quote" dir="ltr" lang="en"><strong>City Council claims rezoning will double affordable apartments within three years.</strong> However, regional construction labor shortages already delay approved permits by 30 months, so rezoning alone will yield few new units on that timeline.</div>What role does the boldface play?', 'تمرين ١.١: <div class="cs-en-quote" dir="ltr" lang="en"><strong>City Council claims rezoning will double affordable apartments within three years.</strong> However, regional construction labor shortages already delay approved permits by 30 months, so rezoning alone will yield few new units on that timeline.</div> ما دور العبارة الغليظة؟',
        'It is a <strong>claim that the author calls into question / rejects</strong> using the 30-month labor-shortage bottleneck.',
        'تمثل <strong>ادعاءً يعترض عليه الكاتب ويشكك في تحققه</strong> استناداً إلى أزمة نقص العمالة التي تؤخر التراخيص.',
        [['Notice the pivot word "However".', 'لاحظ أداة الاستدراك الدالة على التعارض.'], ['Check who holds the boldface claim.', 'تأكد من الجهة القائلة للادعاء.'], ['Verify whether the conclusion supports or rejects it.', 'حدد هل يؤيد الاستنتاج هذا الادعاء أم يرده.']]],
      ['Practice 1.2: <div class="cs-en-quote" dir="ltr" lang="en">Battery density rose 11% annually while rare-earth cathode costs fell 28%. Therefore, regional utilities should begin retiring peak diesel generators ahead of schedule.</div>Which sentence is the main conclusion?', 'تمرين ١.٢: <div class="cs-en-quote" dir="ltr" lang="en">Battery density rose 11% annually while rare-earth cathode costs fell 28%. Therefore, regional utilities should begin retiring peak diesel generators ahead of schedule.</div> أي جملة هي الاستنتاج الرئيسي؟',
        'The policy recommendation following "Therefore"—that <strong>regional utilities should retire peak diesel generators ahead of schedule</strong>—is the main conclusion.',
        'التوصية التي تلي مؤشر النتيجة، وهي <strong>وجوب التعجيل بإخراج مولدات الديزل من الخدمة</strong>، هي الاستنتاج الرئيسي.',
        [['Spot the empirical statistics first.', 'حدّد الإحصاءات الرقمية بوصفها مقدمات.'], ['Identify the conclusion marker "Therefore".', 'استخرج مؤشر الاستنتاج.'], ['Confirm "should" expresses the author’s recommendation.', 'تأكد أن صيغة التوصية هي الحكم النهائي.']]],
      ['Practice 1.3: How can a single statement act as both a conclusion and a premise?', 'تمرين ١.٣: كيف يمكن لعبارة واحدة أن تؤدي دور الاستنتاج والمقدمة في آنٍ واحد؟',
        'It acts as an <strong>intermediate conclusion</strong>: supported by earlier facts/evidence in the stimulus while itself serving as justification for the ultimate main conclusion.',
        'تؤدي ذلك بصفتها <strong>استنتاجاً وسيطاً</strong> يستند إلى أدلة سابقة ثم يخدم مباشرة في إثبات النتيجة النهائية.',
        [['Trace arrows between three statements X -> Y -> Z.', 'تتبع أسهم الدعم بين ثلاث عبارات متتابعة.'], ['Examine the middle node Y.', 'افحص العبارة الوسطى.'], ['Name its dual structural status.', 'سمّ وظيفتها المزدوجة.']]],
      ['Practice 1.4: <div class="cs-en-quote" dir="ltr" lang="en">Critics argue remote teams innovate slower. Yet patent filings per R&D engineer rose 16% after firm Q went distributed—proving distributed engineering does not stifle invention.</div>Which structural element functions as counter-evidence against critics?', 'تمرين ١.٤: <div class="cs-en-quote" dir="ltr" lang="en">Critics argue remote teams innovate slower. Yet patent filings per R&D engineer rose 16% after firm Q went distributed—proving distributed engineering does not stifle invention.</div> أي عنصر يؤدي دور الدليل المضاد لرأي المنتقدين؟',
        'The empirical finding that <strong>patent filings per R&D engineer rose 16% after firm Q went distributed</strong> serves as the author’s evidence undermining the critics’ claim.',
        'المعطى الميداني القائل إن <strong>براءات الاختراع لكل مهندس ارتفعت ١٦٪ بعد التحول للعمل عن بُعد</strong> هو الدليل الناقض لزعم المنتقدين.',
        [['Locate the critics’ claim first.', 'حدّد ادعاء المنتقدين أولاً.'], ['Look immediately after "Yet".', 'افحص ما يأتي بعد أداة الاستدراك مباشرة.'], ['Separate data from the final generalization.', 'افصل البيانات عن التعميم الختامي.']]],
      ['Practice 1.5: If a boldface sentence starts with "Although it is true that solar panels require upfront capital...", how should you tag it?', 'تمرين ١.٥: إذا بدأت العبارة المميزة بـ "رغم أن الألواح الشمسية تتطلب رأس مال أولياً..." فما تصنيفها المنطقي؟',
        'Tag it as a <strong>concession / acknowledged consideration</strong> that weighs against the author’s main thesis before being outweighed later.',
        'تُصنّف بوصفها <strong>مقدمة مسلماً بها</strong> تميل ظاهرياً ضد أطروحة الكاتب قبل أن يرجّح عليها ما بعدها.',
        [['Identify "Although it is true that..." as concessive.', 'لاحظ أسلوب التسليم المؤقت.'], ['Determine if the author denies its truth.', 'هل ينكر الكاتب تكلفتها أم يسلّم بها؟'], ['Note its tension with the author’s main point.', 'لاحظ تعارضها الظاهري مع خلاصة الكاتب.']]],
      ['Practice 1.6: Distinguish "Method of Reasoning" from "Flaw" questions on GMAT Verbal.', 'تمرين ١.٦: فرّق بين سؤال أسلوب البرهنة وسؤال المغالطة المنطقية في القسم اللفظي.',
        '<strong>Method of Reasoning</strong> describes the argumentative move neutrally (valid or not), whereas <strong>Flaw</strong> questions identify a specific error or unjustified leap in how the argument moves from premises to conclusion.',
        'يصف <strong>أسلوب البرهنة</strong> الخطوة الحجاجية وصفاً محايداً، بينما يشخّص سؤال <strong>المغالطة</strong> خللاً محدداً أو قفزة غير مبررة نحو الاستنتاج.',
        [['Compare neutral verbs ("points out", "cites") vs critical words ("presumes", "fails to").', 'قارن الأفعال المحايدة بألفاظ النقد والقصور.'], ['Remember Flaw stems assert the reasoning is questionable.', 'تذكّر أن جذع سؤال المغالطة يفترض وجود خلل.'], ['Match question stem wording carefully.', 'طابق المطلوب في جذع السؤال بدقة.']]],
    ],
    seeAlso: [
      { label: 'CR — Necessary & Sufficient Assumptions', chapterId: 'gmatvr-cr-assumptions', trackId: 'gmatvr' },
      { label: 'CR — Strengthen, Weaken & Evaluate', chapterId: 'gmatvr-cr-strengthen-weaken', trackId: 'gmatvr' },
      { label: 'Verbal Structure & Pacing', chapterId: 'gmatvr-about', trackId: 'gmatvr' },
    ],
  },

  {
    id: 'gmatvr-cr-assumptions',
    num: '2',
    titleEn: 'Critical Reasoning — Necessary Assumptions (Negation Test) & Sufficient Assumptions',
    titleAr: 'الاستدلال النقدي — الافتراضات اللازمة (اختبار النفي) والافتراضات الكافية',
    railEn: '2. CR: Assumptions',
    railAr: '٢. الافتراضات اللازمة والكافية',
    category: 'Critical Reasoning · Core Logic',
    weight: '~14% of VR · No Calc',
    topics: ['Negation Test', 'Term Shift Bridge', 'Defender vs Booster Assumptions', 'Sufficient vs Necessary'],
    domains: ['CR — Assumptions'],
    texts: [
      b(
        '<p><strong>Necessary vs. Sufficient Assumptions:</strong> GMAT Focus Assumption items almost universally ask for a <strong>Necessary Assumption</strong> ("an assumption on which the argument depends/relies"). A necessary assumption does <em>not</em> guarantee the conclusion by itself; rather, it is a <strong>required foundation</strong> without which the conclusion collapses. Occasionally a question asks which claim "if assumed, allows the conclusion to be properly drawn"—that is a <strong>Sufficient Assumption</strong> that completely seals the gap.</p>',
        '<p><strong>الافتراض اللازم مقابل الافتراض الكافي:</strong> تطلب غالبية أسئلة الافتراض في الاختبار <strong>الافتراض اللازم</strong> الذي تعتمد عليه الحجة، وهو لا يثبت النتيجة بمفرده بل يمثّل ركيزة ضرورية ينهار الاستنتاج بدونها. أما إذا سأل السؤال عن عبارة تجعل الاستنتاج مضموناً ومستخلصاً بالكامل إذا افتُرضت، فالمطلوب حينها هو <strong>الافتراض الكافي</strong>.</p>'
      ),
      b(
        '<p><strong>The Gold-Standard Negation Test:</strong> To verify any candidate Necessary Assumption, logically <strong>negate</strong> that option (e.g., <em>"all"</em> negates to <em>"not all / at least one does not"</em>; <em>"some"</em> negates to <em>"none"</em>; <em>"no"</em> negates to <em>"at least one"</em>) and insert the negated claim back into the stimulus. If the negation <strong>destroys the conclusion</strong>, the original option is a true Necessary Assumption; if the argument survives unscathed, eliminate that choice.</p>',
        '<p><strong>اختبار النفي الحاسم:</strong> للتحقق من أي افتراض لازم مرشح، انْفِ العبارة منطقياً (فـ «كل» ينفيها «ليس كل / يوجد واحد على الأقل لا»، و«بعض» ينفيها «لا أحد»، و«لا» ينفيها «يوجد واحد على الأقل») ثم أعد قراءة الحجة مع هذا النفي؛ فإن <strong>انهار الاستنتاج</strong> فالعبارة هي الافتراض اللازم الصحيح، وإن بقي الاستنتاج قائماً فاستبعد البديل فوراً.</p>'
      ),
      b(
        '<p><strong>Two Classic GMAT Assumption Archetypes:</strong> Look first for <strong>(1) Term Shifts (Gap Bridging)</strong>—where the premise mentions concept \\(P\\) (e.g., <em>calories per serving</em>) and the conclusion jumps to concept \\(Q\\) (e.g., <em>daily weight gain</em>)—and second for <strong>(2) Defender Statements</strong> that rule out an obvious counter-scenario or alternative cause that would otherwise wreck the plan or causal claim.</p>',
        '<p><strong>النمطان الأشهر للافتراضات في GMAT:</strong> ابحث أولاً عن <strong>انزياح المصطلح</strong> حيث تتحدث المقدمة عن مفهوم ثم يقفز الاستنتاج إلى مفهوم آخر فيلزم جسر يربط بينهما، وثانياً عن <strong>الافتراضات الدفاعية</strong> التي تستبعد مانعاً ظاهراً أو سبباً بديلاً قد يبطل الخطة أو العلاقة السببية.</p>'
      ),
    ],
    callouts: {
      def: [
        '● Core Rule: Minimal Logical Negation (Not Polar Opposite)',
        '● القاعدة الأساسية: النفي المنطقي الدقيق لا الضد المتطرف',
        '<p>Negating "All employees prefer remote days" does <strong>not</strong> mean "No employees prefer remote days"—the exact logical negation is "<strong>Not all</strong> (some) employees prefer remote days." Over-negating turns wrong choices into false positives.</p>',
        '<p>نفي عبارة «جميع الموظفين يفضلون العمل عن بُعد» ليس «لا أحد يفضل ذلك»، بل «<strong>ليس جميعهم</strong> (بعضهم لا يفضله)». المبالغة في النفي نحو الطرف النقيض توقعك في اختيارات خاطئة.</p>',
      ],
      thm: [
        '📐 Equivalence of Contrapositive Necessity',
        '📐 تكافؤ الضرورة المنطقية',
        '<p>In propositional form, if Argument Validity requires Condition \\(A\\), then \\(\\text{Valid Argument} \\implies A\\). By the contrapositive, \\(\\neg A \\implies \\text{Invalid/Collapsed Conclusion}\\). Thus a statement’s negation must weaken the conclusion fatally, not merely raise a tiny objection.</p>',
        '<p>منطقياً إذا تطلّبت صحة الحجة وجود الشرط \\(A\\)، فالمكافئ العكسي يقتضي أن نفي \\(A\\) يؤدي حتماً إلى بطلان الاستنتاج؛ لذا لا يُشترط في البديل الصحيح أن يكون ضخماً بل أن يدمر الحجة عند نفيه.</p>',
      ],
      tip: [
        '💡 Hunt for New Nouns Appearing Only in the Conclusion',
        '💡 ابحث عن الكلمات الجديدة التي تظهر في الاستنتاج دون المقدمة',
        '<p>Underline the nouns in the Conclusion and scan backwards into the Premises. Any key term that appears for the <em>very first time</em> inside the conclusion signals a mandatory link that the correct assumption must explicitly address.</p>',
        '<p>ضع خطاً تحت المفاهيم الواردة في الاستنتاج ثم قارنها بالمقدمات؛ فأي مصطلح جديد يظهر في الاستنتاج دون ذكره في الدليل يشير مباشرة إلى موضع الجسر الافتراضي المطلوب.</p>',
      ],
      warn: [
        '⚠️ Helpful Strengthener vs. True Necessity Trap',
        '⚠️ فخ البديل المقوّي غير اللازم',
        '<p>Many attractive choices merely <em>boost</em> the argument slightly (or talk about other regions/industries). Apply the Negation Test: if negating the choice leaves the conclusion plausible, it is a decoy—not required.</p>',
        '<p>كثيراً ما تُعرض بدائل تبدو داعمة للحجة أو تتحدث عن قطاعات مجاورة، لكنها ليست ضرورية. طبّق اختبار النفي؛ فإن ظل الاستنتاج ممكناً حتى مع نفي البديل فهو ليس الافتراض المطلوب.</p>',
      ],
      pf: [
        '◆ Why Necessary Assumptions Are Usually Modest in Scope',
        '◆ لماذا تكون الافتراضات اللازمة معتدلة الصياغة غالباً',
        '<p>Because a strong claim is hard to require, GMAC’s correct Necessary Assumptions frequently use restrained wording ("<em>not significantly offset by</em>", "<em>at least some</em>")—when negated ("<em>completely offset by</em>" or "<em>none</em>"), the extreme negation cleanly shatters the conclusion.</p>',
        '<p>بما أن التعميم القوي يصعب أن يكون شرطاً لازماً، فإن صياغة الافتراض الصحيح تميل إلى الاعتدال مثل «لا يلغي بالكامل» أو «بعض على الأقل»، وعند نفيها تتحول إلى نقيض حاد يهدم الاستنتاج.</p>',
      ],
    },
    fig1: {
      type: 'bars',
      title: 'Success Rate on Assumption Items by Verification Method',
      xlabel: 'Solving Strategy',
      ylabel: 'Simulated Accuracy (%)',
      bars: [
        { label: 'Negation Test', value: 89, highlight: true },
        { label: 'Term-Bridge', value: 78 },
        { label: 'Intuition Only', value: 56 },
        { label: 'Extreme Pick', value: 41 },
      ],
    },
    fig1CapEn: 'Combining term-bridge identification with formal logical negation dramatically lifts accuracy on 700+ Assumption items.',
    fig1CapAr: 'الجمع بين رصد انزياح المصطلح وتطبيق اختبار النفي يرفع الدقة بقوة في أسئلة الافتراضات المتقدمة.',
    fig2: {
      type: 'venn',
      title: 'Assumption Space: Premises vs. Conclusion Coverage',
      leftLabel: 'Premises',
      rightLabel: 'Conclusion',
      leftOnly: 'Evidence P',
      both: 'Linked Term',
      rightOnly: 'Gap Q (Assumed)',
    },
    fig2CapEn: 'Every unlinked term sitting solely in the Conclusion side demands a Necessary Assumption connecting Premises to Conclusion.',
    fig2CapAr: 'كل مفهوم منفرد يظهر في طرف الاستنتاج وحده يتطلب افتراضاً يوصله بالمقدمات.',
    explorer: makeExp(
      'gmatvrAssumpCanvas',
      '⊙ Explorer · Negation Test Truth Lab',
      '⊙ مستكشف · مختبر اختبار النفي المنطقي للافتراضات',
      'Interactive GMAT CR Negation Test simulator comparing quantifier negations and argument impact',
      'مستكشف تفاعلي لفحص أثر النفي المنطقي على سلامة الاستنتاج في أسئلة الافتراضات',
      'Logical quantifier negation and conclusion stability verdict',
      'جدول النفي المنطقي وأثره في بقاء الاستنتاج أو انهياره',
      'Candidate Assumption Test', 'اختبار الافتراض المرشح', 'Quantifier & Result', 'المكمم والأثر',
      [
        ctrlSlider('gmatvrAssumpQuant', 'Quantifier Form <b>\\(q =\\)</b>', 'صيغة المكمم <b>\\(q =\\)</b>', 1, 3, 2, 1, 'gmatvrAssumpQuantV', 'Some', '1 = All (All X are Y), 2 = At least some (Some X), 3 = No / None (No X is Y)', '١ = الكل، ٢ = البعض على الأقل، ٣ = لا يوجد أي'),
        ctrlSlider('gmatvrAssumpGap', 'Bridge Alignment <b>\\(b =\\)</b>', 'اتصال الفجوة <b>\\(b =\\)</b>', 1, 2, 2, 1, 'gmatvrAssumpGapV', 'Direct', '1 = Unrelated extra benefit, 2 = Directly blocks counter-cause', '١ = ميزة جانبية غير لازمة، ٢ = يسد الفجوة أو ينفي المانع مباشرة'),
      ],
      [
        { id: 'gmatvrAssumpNeg', label: b('Exact Logical Negation', 'النفي المنطقي الدقيق'), colorClass: 'indigo', value: 'None (Zero X)' },
        { id: 'gmatvrAssumpImpact', label: b('Effect on Conclusion', 'الأثر على الاستنتاج'), colorClass: 'amber', value: 'Conclusion Collapses' },
        { id: 'gmatvrAssumpVerdict', label: b('Assumption Status', 'الحكم النهائي'), value: 'Necessary Assumption' },
      ],
      'Remember: Negate "All" to "Not all", "Some" to "None", and "Did not drop" to "Did drop". Only collapse of the conclusion proves necessity.',
      'تذكّر: نفي «الكل» هو «ليس الكل»، ونفي «البعض» هو «لا شيء»، ولا يثبت لزوم الافتراض إلا انهيار الاستنتاج عند نفيه.'
    ),
    tableCapEn: 'Quantifier Negation Quick Reference for GMAT Critical Reasoning',
    tableCapAr: 'جدول النفي المنطقي الدقيق للمكممات والعبارات الشرطية',
    tableHeaders: [['Original Statement Form', 'الصياغة الأصلية للعبارة'], ['Exact Logical Negation', 'النفي المنطقي الصحيح'], ['Common Mistaken Negation', 'النفي الخاطئ الشائع'], ['Negated Meaning in Plain English', 'المعنى العملي بعد النفي']],
    tableRows: [
      [['All A have property B', 'كل أ يتصف بصفة ب'], ['Not all A have property B', 'ليس كل أ يتصف بصفة ب'], ['No A has property B', 'لا شيء من أ يتصف بصفة ب'], ['At least one A lacks B', 'واحد على الأقل يفتقر للصفة']],
      [['At least some A work', 'بعض أ على الأقل يعمل'], ['No A works at all', 'لا شيء من أ يعمل إطلاقاً'], ['Most A fail to work', 'أغلب أ لا يعمل'], ['Zero members of A work', 'انعدام تحقق الصفة كلياً']],
      [['No tax hike occurred', 'لم تحدث أي زيادة ضريبية'], ['At least one tax hike occurred', 'حدثت زيادة ضريبية واحدة على الأقل'], ['Every tax spiked steeply', 'ارتفعت جميع الضرائب بحدة'], ['At least one counterexample exists', 'وجود حالة معاكسة واحدة يكفي']],
      [['Benefit X exceeds Cost Y', 'تفوق المنفعة س التكلفة ص'], ['Benefit X does not exceed Cost Y', 'لا تفوق المنفعة س التكلفة ص'], ['Benefit X equals zero', 'المنفعة س تساوي صفراً'], ['X is less than or equal to Y', 'المنفعة أقل من التكلفة أو تساويها']],
    ],
    cardsHeading: 'CR Assumptions — Core Logic Flashcards',
    cards: [
      ['Necessary vs Sufficient', 'الفرق بين اللازم والكافي', 'Necessary = required for validity (argument dies if false); Sufficient = guarantees validity if true.', 'اللازم شرط ضروري ينهار الاستنتاج بدونه، أما الكافي فيضمن صحة الاستنتاج تماماً متى فُرض.'],
      ['Negation Test Trigger', 'متى نطبق اختبار النفي؟', 'Use Negation ONLY on Necessary Assumption stems ("depends on", "requires", "assumes")—never on Sufficient ones.', 'استخدم اختبار النفي في أسئلة الافتراض اللازم فقط، ولا تستخدمه في أسئلة الافتراض الكافي.'],
      ['Term Shift Detector', 'كاشف انزياح المصطلح', 'Compare nouns in Premise vs Conclusion; a new noun in the Conclusion needs a bridging assumption.', 'قارن مصطلحات المقدمات بالاستنتاج؛ فظهور مفهوم جديد في النتيجة يكشف موقع الجسر المفترض.'],
      ['Defender Assumption', 'الافتراض الدفاعي', 'Eliminates an external spoiler or competing explanation that would defeat a plan or causal link.', 'افتراض يستبعد عائقاً خارجياً أو سبباً بديلاً لو تحقق لأبطل الخطة أو العلاقة السببية.'],
      ['Negating "No / Never"', 'نفي عبارات النفي المطلق', 'The logical negation of "None / Never" is simply "At least one / At least once".', 'النفي المنطقي الدقيق لعبارة «لا يوجد أي / مطلقاً» هو ببساطة «يوجد واحد على الأقل».'],
      ['Plan Feasibility Assumptions', 'افتراضات الخطط الإدارية', 'Any "Plan X will solve problem Y" argument assumes Plan X will not trigger a worse counter-effect.', 'أي حجة تتبنى خطة لحل مشكلة تفترض ألا تؤدي الخطة إلى أثر عكسي يُلغي فائدتها.'],
    ],
    workedExamples: [
      ['Worked Example 2.1 — Classic Term-Shift Assumption', 'مثال محلول ٢.١ — افتراض سد انزياح المصطلح',
        '<div class="cs-en-quote" dir="ltr" lang="en">Hospital B installed automated barcode scanners at its pharmacy, reducing medication-dispensing mismatches by 64%. Therefore, medication-related patient readmissions at Hospital B will fall sharply next quarter.</div>Identify the hidden assumption connecting the premise and conclusion.',
        'في الحجة التالية: <div class="cs-en-quote" dir="ltr" lang="en">Hospital B installed automated barcode scanners at its pharmacy, reducing medication-dispensing mismatches by 64%. Therefore, medication-related patient readmissions at Hospital B will fall sharply next quarter.</div> استخلص الافتراض اللازم.',
        'Premise measures <em>dispensing mismatches inside the pharmacy</em>; conclusion predicts fewer <em>patient readmissions</em>. The argument must assume that <strong>dispensing mismatches actually caused a meaningful share of readmissions (and are not offset by patient non-adherence at home)</strong>. Negating that link destroys the prediction.',
        'تتحدث المقدمة عن أخطاء الصرف داخل الصيدلية بينما يتوقع الاستنتاج انخفاض إعادة إدخال المرضى؛ إذن تفترض الحجة أن أخطاء الصرف تسهم فعلياً في حالات إعادة الإدخال ولا تغطيها أسباب أخرى.'],
      ['Worked Example 2.2 — Negation Test Filtering a Decoy vs. Real Assumption', 'مثال محلول ٢.٢ — اختبار النفي للتمييز بين الفخ والافتراض الحقيقي',
        '<div class="cs-en-quote" dir="ltr" lang="en">Mayor: Converting Main Street into a pedestrian plaza raised foot traffic to cafes by 30%, so merchants on Main Street will see higher annual net profits.</div>Test Choice X: "Cafes will remain the fastest-growing store type nationwide" vs. Choice Y: "Higher wholesale lease rents charged to Main Street merchants do not outweigh revenue from the extra foot traffic."',
        'في حجة رئيس البلدية: <div class="cs-en-quote" dir="ltr" lang="en">Mayor: Converting Main Street into a pedestrian plaza raised foot traffic to cafes by 30%, so merchants on Main Street will see higher annual net profits.</div> قارن البديلين: نمو المقاهي وطنياً مقابل عدم طغيان الإيجارات المرتفعة على الإيرادات.',
        'Negating Choice X ("Cafes are not fastest-growing nationwide") barely touches Main Street profits. Negating Choice Y ("Higher lease rents <em>do</em> outweigh revenue gains") collapses "higher net profits" completely—proving <strong>Choice Y</strong> is the Necessary Assumption.',
        'نفي المقارنة الوطنية لا يمس أرباح الشارع الرئيسي، بينما نفي عدم طغيان الإيجار على الزيادة المالية يهدم توقع ارتفاع صافي الربح مباشرة؛ فالثاني هو الافتراض اللازم.'],
      ['Worked Example 2.3 — Defender Assumption Against Behavioral Backfire', 'مثال محلول ٢.٣ — الافتراض الدفاعي ضد السلوك العكسي',
        '<div class="cs-en-quote" dir="ltr" lang="en">To shrink plastic cup waste, Campus Dining began charging a 50-cent surcharge per disposable cup. Thus, campus landfill plastic volume will drop substantially.</div>State the critical behavioral assumption.',
        'في الخطة الجامعية: <div class="cs-en-quote" dir="ltr" lang="en">To shrink plastic cup waste, Campus Dining began charging a 50-cent surcharge per disposable cup. Thus, campus landfill plastic volume will drop substantially.</div> ما الافتراض السلوكي اللازم؟',
        'The argument assumes students <strong>will not simply absorb the 50-cent fee or switch to buying pre-bottled plastic beverages outside Campus Dining</strong>, bringing equal or more plastic onto campus.',
        'تفترض الحجة أن الطلاب لن يتقبلوا الرسم البسيط ببساطة أو يتحولوا إلى شراء عبوات بلاستيكية جاهزة من خارج المطعم تعيد حجم النفايات نفسه.'],
      ['Worked Example 2.4 — Distinguishing a Sufficient Assumption Bridge', 'مثال محلول ٢.٤ — استخلاص الافتراض الكافي الذي يُغلق الحجة تماماً',
        '<div class="cs-en-quote" dir="ltr" lang="en">Every certified bio-lab in County K passed Monday’s air-filtration audit. Clearly, Dr. Lin’s facility passed Monday’s audit.</div>What single statement is a Sufficient Assumption making the conclusion 100% certain?',
        'في الحجة القصيرة: <div class="cs-en-quote" dir="ltr" lang="en">Every certified bio-lab in County K passed Monday’s air-filtration audit. Clearly, Dr. Lin’s facility passed Monday’s audit.</div> ما الافتراض الكافي ليكون الاستنتاج يقينياً ١٠٠٪؟',
        'Assuming <strong>"Dr. Lin’s facility is a certified bio-lab in County K"</strong> guarantees via universal instantiation that the facility passed Monday’s audit—100% logically sufficient.',
        'افتراض أن <strong>مختبر الدكتورة لين يُعد مختبراً معتمداً في المقاطعة</strong> يكفي تماماً لإغلاق القياس المنطقي وضمان الاستنتاج بيقين تام.'],
      ['Worked Example 2.5 — Baseline / Denominator Trap Assumption', 'مثال محلول ٢.٥ — افتراض ثبات المقام أو خط الأساس',
        '<div class="cs-en-quote" dir="ltr" lang="en">City Z recorded 420 highway collisions this year versus 350 five years ago. Clearly, driving per trip in City Z has become more dangerous.</div>What denominator assumption does this conclusion rely on?',
        'في الإحصائية المرورية: <div class="cs-en-quote" dir="ltr" lang="en">City Z recorded 420 highway collisions this year versus 350 five years ago. Clearly, driving per trip in City Z has become more dangerous.</div> ما الافتراض الخفي المتعلق بالمقام الإحصائي؟',
        'Raw collision counts rose 20%, but danger <em>per trip</em> is a rate (collisions / total trips). The argument must assume <strong>total highway trips in City Z did not increase by as much as (or more than) 20% over those five years</strong>.',
        'ارتفع العدد الإجمالي للحوادث ٢٠٪، لكن الحكم على خطورة <em>كل رحلة</em> يتطلب افتراض أن إجمالي عدد الرحلات لم ينمُ بنسبة ٢٠٪ أو أكثر خلال الأعوام الخمسة.'],
    ],
    practiceProblems: [
      ['Practice 2.1: <div class="cs-en-quote" dir="ltr" lang="en">Switching municipal streetlights to cool LEDs cut electricity expenditure by 35%. Therefore, the town’s total annual lighting budget will drop by roughly a third.</div>What is a Necessary Assumption for this conclusion?', 'تمرين ٢.١: <div class="cs-en-quote" dir="ltr" lang="en">Switching municipal streetlights to cool LEDs cut electricity expenditure by 35%. Therefore, the town’s total annual lighting budget will drop by roughly a third.</div> ما الافتراض اللازم لصحة الاستنتاج؟',
        'It must assume that <strong>non-electricity lighting costs (such as LED fixture replacement, installation debt service, or maintenance) do not increase enough to offset the electricity savings</strong>.',
        'يجب افتراض أن <strong>تكاليف الصيانة واستبدال المصابيح أو تمويل التركيب لا ترتفع بما يبدّد التوفير المحقق في الكهرباء</strong>.',
        [['Identify the jump from "electricity bill" to "total lighting budget".', 'لاحظ الانتقال من فاتورة الكهرباء إلى إجمالي ميزانية الإنارة.'], ['Ask what else sits inside a lighting budget.', 'تأمّل البنود الأخرى في ميزانية الإنارة.'], ['Apply Negation Test to fixture/maintenance offset.', 'جرّب نفي ثبات التكاليف الأخرى.']]],
      ['Practice 2.2: What is the exact logical negation of "Every participant completed all three survey modules"?', 'تمرين ٢.٢: ما النفي المنطقي الدقيق لعبارة: «أكمل كل مشارك جميع وحدات الاستبيان الثلاث»؟',
        '<strong>"At least one participant did not complete all three survey modules"</strong> (NOT "no participant completed any module").',
        '<strong>«لم يكمل مشارك واحد على الأقل جميع وحدات الاستبيان الثلاث»</strong> (وليس أن أحداً لم يكمل شيئاً).',
        [['Focus on the universal quantifier "Every".', 'ركّز على أداة الشمول «كل».'], ['Find the minimal counterexample.', 'ابحث عن أبسط مثال ناقض.'], ['Avoid swinging to "None".', 'تجنّب النفي الكلي المتطرف.']]],
      ['Practice 2.3: <div class="cs-en-quote" dir="ltr" lang="en">More graduates from Program M work at tech startups than graduates from Program N; hence, Program M prepares students better for entrepreneurship.</div>What denominator assumption is hidden here?', 'تمرين ٢.٣: <div class="cs-en-quote" dir="ltr" lang="en">More graduates from Program M work at tech startups than graduates from Program N; hence, Program M prepares students better for entrepreneurship.</div> ما الافتراض الإحصائي المفقود؟',
        'Comparing raw counts requires assuming <strong>Program M is not vastly larger in total enrollment than Program N</strong> (otherwise N might actually place a higher <em>percentage</em> of graduates into startups).',
        'المقارنة بالأعداد المطلقة تفترض أن <strong>عدد خريجي البرنامج الأول لا يفوق أضعاف خريجي البرنامج الثاني</strong> وإلا لربما كانت النسبة المئوية في الثاني أعلى.',
        [['Notice "More graduates" is a raw count.', 'لاحظ أن المقارنة تستخدم عدداً مطلقاً لا نسبة.'], ['Compare Program M vs N class sizes.', 'قارن الحجم الكلي للبرنامجين.'], ['Remember total count > rate fallacy.', 'تذكّر مغالطة العدد المطلق مقابل المعدل.']]],
      ['Practice 2.4: Why does the Negation Test fail to work properly if applied to a "Which of the following would STRENGTHEN the argument?" question?', 'تمرين ٢.٤: لماذا لا يصلح اختبار النفي بوصفه معياراً في أسئلة «تقوية الحجة»؟',
        'Because strengtheners are <em>helpful boosters</em>, not logically mandatory links; negating a valid strengthener often leaves the original argument intact rather than destroying it.',
        'لأن بديل التقوية عنصر داعم إضافي وليس شرطاً ضرورياً؛ فلو نفيته فقد تبقى الحجة الأصلية قائمة دون انهيار.',
        [['Contrast "must be true for validity" vs "makes more likely".', 'قارن الشرط الضروري بالداعم الاحتمالي.'], ['Recall Strengtheners only add supportive probability.', 'تذكّر أن التقوية تزيد الرجحان فقط.'], ['Limit Negation strictly to Necessary Assumption items.', 'اقصر اختبار النفي على الافتراضات اللازمة فقط.']]],
      ['Practice 2.5: <div class="cs-en-quote" dir="ltr" lang="en">Software bug reports dropped 40% after adopting automated linting. Clearly, code reliability improved dramatically.</div>Identify one alternative-reporting assumption.', 'تمرين ٢.٥: <div class="cs-en-quote" dir="ltr" lang="en">Software bug reports dropped 40% after adopting automated linting. Clearly, code reliability improved dramatically.</div> استخرج افتراضاً يتعلق بآلية الإبلاغ عن الأعطال.',
        'The argument assumes that <strong>the 40% drop in reports was not caused merely by reduced bug-reporting activity, disabled telemetry, or fewer active users</strong>.',
        'تفترض الحجة أن <strong>انخفاض التقارير بنسبة ٤٠٪ لم ينشأ عن توقف الإبلاغ أو تراجع عدد المستخدمين</strong> مع بقاء العيوب البرمجية كما هي.',
        [['Distinguish actual bugs vs reported bugs.', 'ميّز بين الأعطال الفعلية وتقارير الأعطال المسجلة.'], ['Ask how bug reports could fall without better code.', 'تخيّل سبباً يقلل التقارير دون تحسن الشيفرة.'], ['Negate that alternative explanation.', 'أنشئ افتراضاً ينفي هذا التفسير البديل.']]],
      ['Practice 2.6: Compare "Which of the following, if true, validates the conclusion?" with "The argument relies on assuming which of the following?".', 'تمرين ٢.٦: فرّق بين صيغة السؤال التي تطلب ما يجعل الاستنتاج مضمون الصحة، والصيغة التي تطلب ما تعتمد عليه الحجة.',
        'The first asks for a <strong>Sufficient Assumption</strong> (add it and the conclusion follows 100%); the second asks for a <strong>Necessary Assumption</strong> (remove/negate it and the argument fails).',
        'الصيغة الأولى تطلب <strong>افتراضاً كافياً</strong> يضمن النتيجة بالكامل إذا أُضيف، بينما تطلب الثانية <strong>افتراضاً لازماً</strong> يختل الاستنتاج بغيابه.',
        [['Identify direction of implication (Choice -> Conclusion vs Conclusion -> Choice).', 'ميّز اتجاه اللزوم المنطقي في الصيغتين.'], ['Tag first stem as Sufficient.', 'صنّف الصيغة الأولى كافتراض كافٍ.'], ['Tag second stem as Necessary (Negation Test).', 'صنّف الصيغة الثانية كافتراض لازم.']]],
    ],
    seeAlso: [
      { label: 'CR — Strengthen, Weaken & Evaluate', chapterId: 'gmatvr-cr-strengthen-weaken', trackId: 'gmatvr' },
      { label: 'CR — Structure & Boldface', chapterId: 'gmatvr-cr-structure-boldface', trackId: 'gmatvr' },
      { label: 'CR — Paradox, Flaws & Inference', chapterId: 'gmatvr-cr-paradox-flaws', trackId: 'gmatvr' },
    ],
  },

  {
    id: 'gmatvr-cr-strengthen-weaken',
    num: '3',
    titleEn: 'Critical Reasoning — Strengthen, Weaken, Alternative Causes & Evaluate',
    titleAr: 'الاستدلال النقدي — التقوية والتضعيف والأسباب البديلة وسؤال التقييم',
    railEn: '3. CR: Strengthen & Weaken',
    railAr: '٣. التقوية والتضعيف والتقييم',
    category: 'Critical Reasoning · Causal & Plan Logic',
    weight: '~14% of VR · No Calc',
    topics: ['Alternative Cause Destruction', 'Reverse Causality', 'Missing Control Group', 'Two-Way Variance Test (Evaluate)'],
    domains: ['CR — Strengthen, Weaken & Evaluate'],
    texts: [
      b(
        '<p><strong>Causal Reasoning at the Heart of GMAC Focus CR:</strong> Over half of GMAT Critical Reasoning items observe a correlation (<em>"Where X appears, Y rises"</em>) or an intervention plan (<em>"Policy P will fix metric M"</em>) and conclude <em>X causes Y</em>. Because correlation never proves causation by itself, Strengthen, Weaken, and Evaluate items all target the exact same causal vulnerabilities.</p>',
        '<p><strong>الاستدلال السببي في قلب اختبار GMAT:</strong> تنطلق أكثر من نصف مسائل الاستدلال النقدي من ملاحظة ارتباط إحصائي (حيثما وُجد س ارتفع ص) أو خطة تنفيذية ثم تستنتج علاقة سببية مباشرة؛ ولأن الاقتران لا يثبت السببية، فإن أسئلة التقوية والتضعيف والتقييم تصوّب جميعها نحو ثغرات السببية ذاتها.</p>'
      ),
      b(
        '<p><strong>Four Reliable Ways to Weaken vs. Strengthen Any Causal Claim:</strong> To <strong>Weaken</strong>, introduce an <em>alternative cause (third variable Z)</em>, prove <em>reverse causation (Y caused X)</em>, show <em>Y happened even without X</em>, or uncover a <em>biased sample / shifting baseline</em>. To <strong>Strengthen</strong>, systematically close one of those doors: eliminate an alternative cause, add a matched control group, show dose-response timing, or rule out reverse causation.</p>',
        '<p><strong>الطرق الأربع القياسية للتضعيف والتقوية:</strong> لإضعاف حجة سببية، قدّم <em>سبباً بديلاً ثالثاً</em>، أو أثبت <em>سببية معكوسة</em>، أو بيّن حدوث النتيجة حتى في غياب السبب، أو اكشف <em>تحيز العينة</em>. وللتقوية، أغلق إحدى هذه الثغرات عبر استبعاد سبب منافس أو تقديم مجموعة ضابطة متكافئة أو إثبات الترتيب الزمني للسبب قبل الأثر.</p>'
      ),
      b(
        '<p><strong>Mastering Evaluate Questions via the Two-Way Variance Test:</strong> An Evaluate question asks <em>"Knowing which of the following would be most useful in evaluating the argument?"</em> Correct Evaluate answers always act as a <strong>split decision switch</strong>: answering <em>"Yes / High"</em> to the option markedly <strong>strengthens</strong> the conclusion, whereas answering <em>"No / Low"</em> markedly <strong>weakens</strong> it. Any option that moves both ways weakly—or leaves the conclusion indifferent—is eliminated.</p>',
        '<p><strong>إتقان أسئلة التقييم عبر اختبار الاتجاهين:</strong> يطلب سؤال التقييم معرفة المعلومة الأهم للحكم على الحجة، ويمتاز البديل الصحيح دائماً بخاصية <strong>المفصل ثنائي الاتجاه</strong>: فإذا جاءت الإجابة عنه بـ «نعم» قويت الحجة بوضوح، وإذا جاءت بـ «لا» ضعفت الحجة بوضوح؛ أما الأسئلة التي لا تغير نتيجتها الحكم في الاتجاهين فتُستبعد فوراً.</p>'
      ),
    ],
    callouts: {
      def: [
        '● Core Rule: Two-Way Variance Test for Evaluate Items',
        '● القاعدة الأساسية: اختبار الاستجواب ثنائي الاتجاه',
        '<p>Convert an Evaluate choice into a concrete binary inquiry ("Did control sites change too?"). Check extremes: Answer 1 boosts the claim, Answer 2 sinks it. If both answers yield "so what?", move on.</p>',
        '<p>حوّل خيار التقييم إلى سؤال بنعم أو لا واختبر طرفي الجواب: يجب أن يدعم أحد الطرفين النتيجة بقوة بينما يقوّضها الطرف الآخر بوضوح.</p>',
      ],
      thm: [
        '📐 Symmetric Causal Arsenal Theorem',
        '📐 قانون التناظر بين التقوية والتضعيف',
        '<p>Every Weaken vector possesses an exact Strengthen mirror: introducing Confounder \\(Z\\) weakens \\(X \\to Y\\), whereas proving Confounder \\(Z\\) stayed constant across both groups strengthens \\(X \\to Y\\). Likewise, checking whether \\(Z\\) shifted evaluates \\(X \\to Y\\).</p>',
        '<p>لكل أداة تضعيف نظيرتها في التقوية: إدخال عامل مشوّش ثالث يضعف العلاقة السببية، وإثبات ثبات ذلك العامل بين المجموعتين يقوّيها، بينما السؤال عن تغيّر ذلك العامل يُجيب سؤال التقييم.</p>',
      ],
      tip: [
        '💡 Eliminate "No-Impact" Options by Asking "Does It Touch the Gap?"',
        '💡 استبعد الخيارات المحايدة عبر ربطها بالفجوة السببية',
        '<p>GMAC loves "true-sounding background trivia" (e.g., consumer satisfaction surveys when the argument argues about manufacturing cost). Accept every choice’s fact as 100% true—then check strictly whether it alters confidence in the author’s <em>exact</em> conclusion.</p>',
        '<p>كثيراً ما تضم الخيارات حقائق عامة لطيفة لكنها لا تمس الاستنتاج المحدد؛ افترض صدق كل خيار تماماً ثم اسأل: هل يرفع أو يخفض هذا المعطى احتمال صحة الاستنتاج نفسه؟</p>',
      ],
      warn: [
        '⚠️ Reverse-Polarity Trap (Picking a Strengthener on a Weaken Stem)',
        '⚠️ فخ عكس المطلوب بين التقوية والتضعيف',
        '<p>Every GMAT Weaken item plants at least one crisp, logical <strong>Strengthener</strong> among the five choices to catch speed-readers. Always write a large <strong>"+" (Strengthen)</strong> or <strong>"−" (Weaken)</strong> on your scratchpad before scanning options.</p>',
        '<p>تحتوي أسئلة التضعيف دائماً على خيار منطقي لامع يقوم بالتقوية فعلياً لإيقاع المتعجلين؛ لذا سجّل إشارة (+) للتقوية أو (−) للتضعيف على مسودتك قبل فحص البدائل.</p>',
      ],
      pf: [
        '◆ Proof Sketch: Why Control-Group Comparisons Dominate High-Score CR',
        '◆ لمحة برهانية: لماذا تتصدر المقارنات الضابطة أسئلة المستويات العليا',
        '<p>Observing "after intervention \\(X\\), metric \\(Y\\) improved by 12%" proves nothing if baseline trend or non-treated peers improved by 15%. Showing that a matched non-treated control group stayed flat transforms correlation into causal evidence.</p>',
        '<p>ملاحظة تحسن المقياس بنسبة ١٢٪ بعد تطبيق الإجراء لا تثبت فاعليته إذا كانت المجموعة غير الخاضعة للإجراء قد تحسنت بنسبة ١٥٪؛ لذا فإن مقارنة المجموعة المعالجة بمجموعة ضابطة متكافئة تحسم الجدل السببي.</p>',
      ],
    },
    fig1: {
      type: 'grouped_bar',
      title: 'Treated vs. Matched Control Outcomes in Causal Evaluation',
      categories: ['True Effect', 'Secular Trend', 'Confounded'],
      series: [
        { name: 'Treated Group %', values: [18, 18, 18], color: 'var(--fig-indigo)' },
        { name: 'Control Group %', values: [2, 19, 17], color: 'var(--fig-amber)' },
      ],
    },
    fig1CapEn: 'Only when the Treated Group rises substantially more than a comparable Control Group is the causal intervention strengthened.',
    fig1CapAr: 'لا تتقوى العلاقة السببية إلا عندما تتفوق المجموعة المطبَّق عليها الإجراء بوضوح على المجموعة الضابطة.',
    fig2: {
      type: 'bars',
      title: 'Relative Frequency of Weakener Mechanisms in 700+ CR',
      xlabel: 'Weakening Mechanism',
      ylabel: 'Share of Correct Keys (%)',
      bars: [
        { label: 'Alt Cause', value: 38, highlight: true },
        { label: 'Bad Metric', value: 26 },
        { label: 'Backfire', value: 20 },
        { label: 'Reverse Dir', value: 16 },
      ],
    },
    fig2CapEn: 'Alternative causes and flawed denominator metrics together account for over 60% of high-difficulty CR Weaken keys.',
    fig2CapAr: 'تمثل الأسباب البديلة وعيوب المقاييس الإحصائية معاً أكثر من ٦٠٪ من مفاتيح أسئلة التضعيف المتقدمة.',
    explorer: makeExp(
      'gmatvrStrWkCanvas',
      '⊙ Explorer · Causal Strength & Evaluate Switch Simulator',
      '⊙ مستكشف · محاكي التقوية والتضعيف ومفصل التقييم',
      'Interactive causal reasoning simulator testing alternative causes, control groups, and two-way evaluate switches',
      'مستكشف تفاعلي لاختبار أثر السبب البديل والمجموعة الضابطة ومفصل التقييم ذي الاتجاهين',
      'Treated vs control comparison and causal diagnosis output',
      'جدول مقارنة المجموعة المعالجة بالضابطة وحكم السببية',
      'Causal Diagnostic Check', 'الفحص التشخيصي للسببية', 'Argument Shift', 'أثره على الحجة',
      [
        ctrlSlider('gmatvrStrWkDiff', 'Treated Gain (%) <b>\\(g_T =\\)</b>', 'تحسن المعالجة (%) <b>\\(g_T =\\)</b>', 0, 30, 18, 3, 'gmatvrStrWkDiffV', '18%', 'Observed improvement in the experimental group', 'التحسن الملحوظ في المجموعة التي خضعت للإجراء'),
        ctrlSlider('gmatvrStrWkCtrl', 'Control Change (%) <b>\\(g_C =\\)</b>', 'تغير الضابطة (%) <b>\\(g_C =\\)</b>', 0, 30, 3, 3, 'gmatvrStrWkCtrlV', '3%', 'Change in comparable untreated control group', 'التغير في المجموعة الضابطة غير الخاضعة للإجراء'),
      ],
      [
        { id: 'gmatvrStrWkNet', label: b('Net Lift vs. Control', 'صافي الفارق مقابل الضابطة'), colorClass: 'indigo', value: '+15 pts' },
        { id: 'gmatvrStrWkImpact', label: b('Impact on Causal Claim', 'أثر النتيجة على السببية'), colorClass: 'amber', value: 'Strongly Strengthens' },
        { id: 'gmatvrStrWkKey', label: b('Two-Way Variance Verdict', 'حكم سؤال التقييم'), value: 'High Diagnostic Value' },
      ],
      'If Treated Gain ≈ Control Change, an outside secular trend explains the result (Strong Weakener); if Control Change ≈ 0, the causal link is strengthened.',
      'إذا تقارب تحسن المجموعة المعالجة مع تغيّر الضابطة سقطت السببية لصالح عامل عام، وإذا ثبتت الضابطة تقوّت الحجة.'
    ),
    tableCapEn: 'Weaken, Strengthen & Evaluate Action Matrix',
    tableCapAr: 'مصفوفة التدخلات المنطقية لأسئلة التقوية والتضعيف والتقييم',
    tableHeaders: [['Causal Vulnerability', 'الثغرة السببية'], ['Weaken Move (−)', 'أداة التضعيف (−)'], ['Strengthen Move (+)', 'أداة التقوية (+)'], ['Evaluate Inquiry (±)', 'صيغة سؤال التقييم (±)']],
    tableRows: [
      [['Alternative Cause Z', 'وجود سبب بديل ثالث'], ['Show Z accompanied X and caused Y', 'إثبات مرافقة العامل البديل وإحداثه للنتيجة'], ['Show Z was absent or identical', 'إثبات غياب العامل البديل أو ثباته'], ['Did factor Z also change across samples?', 'هل تغير العامل البديل بين المجموعتين؟']],
      [['Reverse Causation', 'السببية المعكوسة'], ['Show Y precedes and drives X', 'إثبات سبق النتيجة للسبب وتوليدها له'], ['Show X preceded onset of Y', 'إثبات الأسبقية الزمنية للسبب'], ['Which occurred first historically: X or Y?', 'أيهما بدأ زمنياً أولاً؟']],
      [['Missing Control Baseline', 'غياب خط الأساس الضابط'], ['Untreated peers improved equally', 'تحسن غير المعالجين بالمعدل ذاته'], ['Untreated peers saw zero gain', 'ثبات المجموعة غير المعالجة دون تحسن'], ['How did untreated peers perform?', 'كيف كان أداء المجموعة غير الخاضعة للإجراء؟']],
      [['Plan Backfire Side-Effect', 'ارتداد عكسي للخطة'], ['Plan triggers a larger counter-cost', 'تسبّب الخطة في أثر مضاد أكبر'], ['Side-effects are blocked or tiny', 'انتفاء الأثر العكسي أو ضآلته'], ['Will consumers adopt Workaround W?', 'هل سيلجأ المستخدمون إلى التفاف بديل؟']],
    ],
    cardsHeading: 'CR Strengthen, Weaken & Evaluate — Flashcards',
    cards: [
      ['Correlation vs Causation', 'الاقتران لا يثبت السببية', 'X occurring alongside Y leaves open third variable Z, reverse causation (Y -> X), or pure coincidence.', 'تلازم ظاهرتين يبقي الباب مفتوحاً لعامل ثالث خفي أو سببية معكوسة أو مصادفة إحصائية.'],
      ['Best Causal Strengthener', 'أقوى داعم للسببية', 'Proving a matched non-treated control group did not change, or eliminating the main alternative cause.', 'إثبات ثبات مجموعة ضابطة متكافئة لم تتعرض للمؤثر، أو استبعاد السبب البديل الأقوى.'],
      ['Best Causal Weakener', 'أقوى مضعف للسببية', 'Showing X occurs without Y, Y occurs without X, or reverse causation drove the observed data.', 'إثبات تحقق النتيجة في غياب السبب أو غيابها مع حضوره، أو انعكاس اتجاه التأثير.'],
      ['Two-Way Variance Test', 'اختبار اتجاهي سؤال التقييم', 'An Evaluate choice is right only if Yes strongly strengthens AND No strongly weakens the conclusion.', 'يصح خيار التقييم فقط عندما تقوّي الإجابة بنعم الحجة بوضوح وتضعفها الإجابة بلا بوضوح.'],
      ['Denominator / Sample Bias', 'انحياز العينة والمقام', 'Observing more events in Group A weakens/strengthens only once total group sizes and selection bias are known.', 'المقارنة بالعدد المطلق تظل مضللة ما لم يُضبط حجم العينة وشروط الاختيار.'],
      ['Plan Backfire Trap', 'مؤثر الارتداد في الخطط', 'To weaken any policy plan, show people/firms react around the rule and worsen the very metric targeted.', 'لإضعاف أي خطة تنظيمية، بيّن أن سلوك الأفراد سيلتف على القاعدة ويفاقم المشكلة ذاتها.'],
    ],
    workedExamples: [
      ['Worked Example 3.1 — Ruling Out Reverse Causation to Strengthen', 'مثال محلول ٣.١ — استبعاد السببية المعكوسة لتقوية الحجة',
        '<div class="cs-en-quote" dir="ltr" lang="en">A longitudinal wellness study found that executives who sleep fewer than six hours nightly exhibit 35% higher cortisol levels and slower decision reaction times. Researchers concluded that chronic sleep restriction causes daytime executive fatigue.</div>Which finding most strengthens the researchers’ conclusion?',
        'في دراسة قياس الإجهاد لدى التنفيذيين: <div class="cs-en-quote" dir="ltr" lang="en">A longitudinal wellness study found that executives who sleep fewer than six hours nightly exhibit 35% higher cortisol levels and slower decision reaction times. Researchers concluded that chronic sleep restriction causes daytime executive fatigue.</div> ما المعلومة التي تقوّي استنتاج الباحثين؟',
        'To block reverse causation (that high-stress executives with elevated cortisol cannot fall asleep), the best strengthener shows that <strong>prior to entering high-pressure roles, the same executives showed normal baseline cortisol whenever they slept seven+ hours</strong>.',
        'لدفع احتمال السببية المعكوسة (أن الضغط الوظيفي وارتفاع الكورتيزول هما ما منع النوم)، يكمن أقوى داعم في إثبات أن <strong>مستويات الكورتيزول لدى التنفيذيين أنفسهم كانت طبيعية قبل توليهم أدواراً تقيّد ساعات نومهم</strong>.'],
      ['Worked Example 3.2 — Classic Two-Way Variance Evaluate Question', 'مثال محلول ٣.٢ — تطبيق اختبار الاتجاهين في سؤال التقييم',
        '<div class="cs-en-quote" dir="ltr" lang="en">Regional Highway 9 installed reflective lane markers two years ago. Since installation, nighttime lane-departure crashes dropped 28%. Traffic engineers credit the markers for the safety improvement.</div>What question is most useful to evaluate the engineers’ credit claim?',
        'بعد تركيب عاكسات الطريق السريع انخفضت حوادث الانحراف الليلي بنسبة ٢٨٪: <div class="cs-en-quote" dir="ltr" lang="en">Regional Highway 9 installed reflective lane markers two years ago. Since installation, nighttime lane-departure crashes dropped 28%. Traffic engineers credit the markers for the safety improvement.</div> ما السؤال الأكثر فائدة لتقييم نسبة الفضل للعاكسات؟',
        'Ask: <strong>"Did nighttime lane-departure crashes also drop on comparable nearby highways that did NOT receive reflective markers during those two years?"</strong> If No (others stayed flat), the markers are strongly vindicated; if Yes (others also fell 28%), a broader regional factor (e.g., enforcement or winter weather) explains the drop.',
        'السؤال الحاسم هو: <strong>هل انخفضت حوادث الانحراف الليلي أيضاً في طرق مجاورة مماثلة لم تُركّب فيها العاكسات خلال المدة نفسها؟</strong> فإن كانت الإجابة لا تقوّت الحجة، وإن كانت نعم انهار ربط التحسن بالعاكسات.'],
      ['Worked Example 3.3 — Weakening a Plan via Economic Workaround', 'مثال محلول ٣.٣ — إضعاف خطة عبر التفاف سلوكي',
        '<div class="cs-en-quote" dir="ltr" lang="en">To cut downtown delivery congestion during peak hours, City P plans to impose a $40 permit fee on every commercial cargo truck entering downtown between 8:00 AM and 11:00 AM.</div>What discovery most seriously undermines the city’s congestion-reduction goal?',
        'لفرض رسم ٤٠ دولاراً على كل شاحنة تدخل وسط المدينة صباحاً بهدف خفض الازدحام: <div class="cs-en-quote" dir="ltr" lang="en">To cut downtown delivery congestion during peak hours, City P plans to impose a $40 permit fee on every commercial cargo truck entering downtown between 8:00 AM and 11:00 AM.</div> ما المعطى الأشد إضعافاً لجدوى الخطة؟',
        'Show that <strong>distributors will replace single large cargo trucks with multiple exempt smaller passenger vans to dodge the commercial-truck fee</strong>, putting <em>more</em> total vehicles onto peak downtown streets.',
        'بيان أن <strong>شركات التوصيل ستستعيض عن الشاحنة الواحدة بعدة مركبات خفيفة معفاة من الرسوم</strong> يزيد عدد المركبات في ساعات الذروة ويُفشل هدف الخطة.'],
      ['Worked Example 3.4 — Rejecting an "Absolute Count Without Exposure" Argument', 'مثال محلول ٣.٤ — تضعيف استنتاج يغفل معدل التعرّض',
        '<div class="cs-en-quote" dir="ltr" lang="en">Last year, Airline Alpha experienced 14 minor mechanical turnaround delays in Hub T, while Airline Beta experienced only 4. Clearly, Airline Alpha’s maintenance protocol in Hub T is less reliable than Beta’s.</div>What weakens this comparison?',
        'في مقارنة التأخيرات الميكانيكية بين شركتي طيران في المطار نفسه: <div class="cs-en-quote" dir="ltr" lang="en">Last year, Airline Alpha experienced 14 minor mechanical turnaround delays in Hub T, while Airline Beta experienced only 4. Clearly, Airline Alpha’s maintenance protocol in Hub T is less reliable than Beta’s.</div> ما المعلومة التي تضعف الحكم على موثوقية الصيانة؟',
        'Revealing that <strong>Airline Alpha operated 14,000 departures from Hub T last year whereas Airline Beta operated only 1,000</strong> turns the per-flight delay rate to 0.1% for Alpha vs. 0.4% for Beta—reversing the conclusion entirely.',
        'إثبات أن <strong>الشركة الأولى نفذت ١٤ ألف رحلة مقابل ألف رحلة فقط للشركة الثانية</strong> يجعل معدل العطل في الشركة الأولى ربع مثيله في الثانية، ما ينقض الاستنتاج تماماً.'],
      ['Worked Example 3.5 — Selecting Between a Real Strengthener and a Tangent', 'مثال محلول ٣.٥ — التمييز بين داعم حقيقي ومعلومة جانبية',
        '<div class="cs-en-quote" dir="ltr" lang="en">Archaeologists note that bronze chisels unearthed at Quarry L match tin-copper alloy ratios specific to Island V, 400 km away, despite steep mountains between Quarry L and the coast. They conclude Bronze Age quarrymen imported finished chisels by coastal sea barges and overland mules.</div>Does showing "Island V exported pottery elsewhere" strengthen this claim, or does showing "Quarry L local copper mines contain zero tin ore"?',
        'في حجة استيراد الأزاميل البرونزية من جزيرة بعيدة: <div class="cs-en-quote" dir="ltr" lang="en">Archaeologists note that bronze chisels unearthed at Quarry L match tin-copper alloy ratios specific to Island V, 400 km away, despite steep mountains between Quarry L and the coast. They conclude Bronze Age quarrymen imported finished chisels by coastal sea barges and overland mules.</div> أيهما يقوّي الاستنتاج: تصدير الفخار أم خلو مناجم المحجر المحلية من القصدير؟',
        '<strong>"Quarry L local mines contain zero tin ore"</strong> closes the local-smelting alternative (proving they could not forge bronze chisels locally), whereas exporting pottery says nothing about Quarry L’s metal trade.',
        'إن <strong>خلو المنطقة المحيطة بالمحجر من خام القصدير اللازم لصنع البرونز</strong> يستبعد إمكانية التصنيع المحلي ويقوي فرضية الاستيراد، بخلاف تصدير الفخار غير المتصل بالمحجر.'],
    ],
    practiceProblems: [
      ['Practice 3.1: <div class="cs-en-quote" dir="ltr" lang="en">Employees who enrolled in a voluntary coding bootcamp received twice as many promotions within a year as non-enrollees. HR concludes the bootcamp boosted employee productivity.</div>Which factor most weakens HR’s causal claim?', 'تمرين ٣.١: <div class="cs-en-quote" dir="ltr" lang="en">Employees who enrolled in a voluntary coding bootcamp received twice as many promotions within a year as non-enrollees. HR concludes the bootcamp boosted employee productivity.</div> ما أبرز عامل يضعف الاستنتاج السببي؟',
        '<strong>Selection bias (a third variable):</strong> employees who voluntarily signed up were already higher-performing, more ambitious candidates who would have earned promotions even without the bootcamp.',
        '<strong>تحيز الاختيار الذاتي:</strong> الموظفون الذين تطوعوا للتسجيل في المعسكر كانوا مسبقاً الأكثر طموحاً وكفاءة، مما يفسر ترقيتهم دون أثر حتمي للدورة.',
        [['Notice the word "voluntary".', 'انتبه إلى وصف التسجيل بأنه طوعي.'], ['Ask who typically volunteers for extra training.', 'تخيّل سمات المتطوعين للدورات الإضافية.'], ['Connect pre-existing ambition to promotion.', 'اربط الطموح المسبق بالترقية لا بالدورة.']]],
      ['Practice 3.2: <div class="cs-en-quote" dir="ltr" lang="en">Coffee shops on Elm Street cut plastic straw usage 75% after switching to behind-the-counter straw requests. Management predicts an identical policy will cut total waste across Elm Street’s grocery stores.</div>What weakens this analogy?', 'تمرين ٣.٢: <div class="cs-en-quote" dir="ltr" lang="en">Coffee shops on Elm Street cut plastic straw usage 75% after switching to behind-the-counter straw requests. Management predicts an identical policy will cut total waste across Elm Street’s grocery stores.</div> ما الذي يضعف القياس بين المقاهي ومتاجر البقالة؟',
        'Show a key dissimilarity: <strong>single-serve straws account for only 0.2% of grocery packaging waste</strong> (which is dominated by pre-packaged multi-packs and produce bags unaffected by counter requests).',
        'بيان فارق جوهري: <strong>الماصّات لا تمثل إلا نسبة ضئيلة جداً من نفايات البقالة</strong> التي تهيمن عليها العبوات المغلفة مسبقاً دون تأثير لتعديل الكاونتر.',
        [['Identify the analogy: coffee shops -> grocery stores.', 'حدّد طرفي القياس التمثيلي.'], ['Notice "total waste" in groceries.', 'لاحظ عبارة إجمالي النفايات في البقالة.'], ['Break the analogy via waste composition.', 'اكسر التماثل عبر اختلاف مكونات النفايات.']]],
      ['Practice 3.3: Using the Two-Way Variance Test, how do you reject a wrong choice on an Evaluate question?', 'تمرين ٣.٣: كيف تستبعد خياراً خاطئاً في سؤال التقييم باستخدام اختبار الاتجاهين؟',
        'Plug both extreme answers ("Yes / High" and "No / Low") into the argument; if <strong>both responses leave the strength of the conclusion virtually unchanged</strong> (or only confirm irrelevant facts), eliminate that choice.',
        'اختبر طرفي الجواب (نعم ولا) على الحجة؛ فإن <strong>بقي الاستنتاج دون تأثر حقيقي في كلتا الحالتين</strong> فاستبعد البديل فوراً.',
        [['Turn the option into a Yes/No question.', 'حوّل البديل إلى سؤال ثنائي الجواب.'], ['Test "Yes" impact on conclusion.', 'قِس أثر نعم على الاستنتاج.'], ['Reject if "No" yields the exact same confidence.', 'ارفضه إن لم يُحدث كلا الطرفين فرقاً واضحاً.']]],
      ['Practice 3.4: <div class="cs-en-quote" dir="ltr" lang="en">Regions with more storks record higher birth rates; hence storks bring babies.</div>Which confounding third variable destroys the causal claim?', 'تمرين ٣.٤: <div class="cs-en-quote" dir="ltr" lang="en">Regions with more storks record higher birth rates; hence storks bring babies.</div> ما العامل الثالث المشوّش الذي ينسف العلاقة السببية؟',
        '<strong>Rural / agrarian setting (or larger geographic population size):</strong> rural regions feature more roofs/wetlands supporting storks <em>and</em> historically larger family sizes independently of each other.',
        '<strong>الطابع الريفي أو الكثافة العمرانية المفتوحة:</strong> المناطق الريفية توفر بيئة مناسبة للطيور وبالتوازي تتسم بأحجام أسر أكبر دون أي تأثير سببي مباشر بينهما.',
        [['Identify the spurious correlation.', 'حدّد الاقتران الإحصائي الظاهري.'], ['Search for a regional demographic variable Z.', 'ابحث عن متغير ديموغرافي ثالث يفسر كليهما.'], ['Show Z produces both observations independently.', 'بيّن أن المتغير الثالث يُحدث النتيجتين معاً.']]],
      ['Practice 3.5: Why does proving "Wait times stayed steady at 6 min despite a 30% surge in triage calls" strengthen a hospital staffing-efficiency conclusion?', 'تمرين ٣.٥: لماذا يقوّي ثبات زمن الانتظار عند ٦ دقائق رغم ارتفاع المكالمات ٣٠٪ استنتاج تحسن كفاءة الطاقم؟',
        'Keeping absolute wait time flat while workload jumped 30% rules out the alternative explanation that waits merely looked short due to light call volume, proving higher throughput efficiency.',
        'بقاء زمن الانتظار ثابتاً مع زيادة العبء بنسبة ٣٠٪ يدحض التفسير البديل بانخفاض الضغط ويثبت ارتفاع القدرة التشغيلية الفعلية للطاقم.',
        [['Compare numerator (wait time) vs workload denominator (calls).', 'قارن زمن الانتظار بزيادة حجم المكالمات.'], ['Note increased throughput with flat delay.', 'لاحظ ثبات التأخير رغم تضخم الطلب.'], ['Infer improved per-staff efficiency.', 'استنتج ارتفاع الإنتاجية التشغيلية.']]],
      ['Practice 3.6: If an argument claims "Diet D causes weight loss because dieters lost 4 kg in 8 weeks," what control-group finding most strongly strengthens it?', 'تمرين ٣.٦: إذا زعمت حجة أن حمية معينة تسبب إنقاص الوزن لأن متبعيها خسروا ٤ كجم في ٨ أسابيع، فما نتيجة المجموعة الضابطة التي تقوي ذلك بقوة؟',
        'Showing that a <strong>randomly assigned control group matching baseline age, calories, and activity levels—without Diet D—lost zero weight over the same 8 weeks</strong>.',
        'إثبات أن <strong>مجموعة ضابطة عشوائية متكافئة في السن والسعرات والنشاط ولم تتبع الحمية لم تفقد أي وزن خلال الأسابيع الثمانية نفسها</strong>.',
        [['Include random assignment.', 'اشترط التوزيع العشوائي لتكافؤ العينة.'], ['Hold calories/activity constant.', 'ثبّت بقية المتغيرات السلوكية.'], ['Verify control group lost zero weight.', 'تأكد من غياب الخسارة لدى المجموعة الضابطة.']]],
    ],
    seeAlso: [
      { label: 'CR — Paradox, Flaws & Inference', chapterId: 'gmatvr-cr-paradox-flaws', trackId: 'gmatvr' },
      { label: 'CR — Necessary & Sufficient Assumptions', chapterId: 'gmatvr-cr-assumptions', trackId: 'gmatvr' },
      { label: 'RC — Business, Science & Data Claims', chapterId: 'gmatvr-rc-business-science', trackId: 'gmatvr' },
    ],
  },
];

// ── GMATVR Chapters 4–7 ───────────────────────────────────────────────────────
GMATVR_CHAPTERS.push(
  {
    id: 'gmatvr-cr-paradox-flaws',
    num: '4',
    titleEn: 'Critical Reasoning — Paradox Resolution, Logical Flaws & Must-Be-True Inference',
    titleAr: 'الاستدلال النقدي — حل المفارقات والمغالطات المنطقية والاستنتاج الحتمي',
    railEn: '4. CR: Paradox, Flaws & Inference',
    railAr: '٤. المفارقات والمغالطات والاستنتاج',
    category: 'Critical Reasoning · Deduction & Paradox',
    weight: '~12% of VR · No Calc',
    topics: ['Discrepancy Resolution', 'Classic Logical Flaws', 'Must-Be-True Deduction', 'Conditional Contrapositives'],
    domains: ['CR — Paradox, Flaws & Inference'],
    texts: [
      b(
        '<p><strong>Resolving Apparent Paradoxes Without Denying Either Fact:</strong> A Paradox / Discrepancy prompt presents two true facts that seem contradictory—for instance, <em>"Airline ticket prices dropped 15%, yet total revenue per flight climbed 12%."</em> The stimulus contains <strong>no conclusion</strong>; both facts are 100% given. The correct answer introduces a third mechanism (e.g., <em>load factors jumped or ancillaries surged</em>) that makes <strong>both facts simultaneously true</strong>.</p>',
        '<p><strong>تفسير المفارقات دون إنكار أي من المعطيين:</strong> يعرض سؤال المفارقة حقيقتين مسلم بهما تبدوان متعارضتين ظاهرياً، مثل انخفاض أسعار التذاكر بنسبة ١٥٪ مقابل ارتفاع إيرادات الرحلة بنسبة ١٢٪، وذلك دون وجود استنتاج في النص. ويقدم البديل الصحيح آلية ثالثة تجعل <strong>كلتا الحقيقتين صحيحتين معاً في آن واحد</strong> دون تكذيب أي منهما.</p>'
      ),
      b(
        '<p><strong>Top Logical Flaws Tested on GMAT™ Focus:</strong> Flaw questions diagnose the structural fallacy turning evidence into a questionable leap: <strong>(1) Whole-to-Part / Part-to-Whole</strong> (composition &amp; division errors), <strong>(2) Percentage vs. Absolute Count</strong> confusions, <strong>(3) Negating a Necessary Condition as Sufficient</strong> (confusing <em>If A then B</em> with <em>If not A then not B</em>), and <strong>(4) Circular Reasoning or False Dilemma</strong> (assuming only two mutually exclusive choices exist).</p>',
        '<p><strong>أبرز المغالطات المنطقية في اختبار GMAT:</strong> يشخّص سؤال المغالطة الخلل البنيوي في الانتقال من المقدمات إلى النتيجة، ومن أشهر أنماطه: <strong>تعميم الجزء على الكل أو العكس</strong>، و<strong>الخلط بين النسبة المئوية والعدد المطلق</strong>، و<strong>نفي المقدم أو إثبات التالي في الشرط</strong>، و<strong>المصادرة على المطلوب أو الثنائية الزائفة</strong> التي تحصر الحل في بديلين متنافيين دون مسوغ.</p>'
      ),
      b(
        '<p><strong>Strict Proof Standard for Must-Be-True Inference Items:</strong> Unlike Strengtheners or Assumptions (where new outside facts help), an Inference stimulus has <strong>no outside leaps permitted</strong>. The correct answer is an airtight logical consequence (often combining two premises via conditional contrapositive or quantitative bound). Beware choices introducing <em>new comparisons, should-statements, or extreme absolutes</em> never supported by the premises.</p>',
        '<p><strong>معيار الإثبات الصارم في أسئلة الاستنتاج الحتمي:</strong> بخلاف أسئلة التقوية، لا يُسمح في الاستنتاج بإضافة معطيات من خارج النص؛ إذ يجب أن يتبع البديل الصحيح تبعية منطقية صارمة للمقدمات عبر المكافئ العكسي أو الحد الكمي المؤكد. استبعد فوراً الخيارات التي تقحم مقارنات جديدة أو صيغاً إلزامية أو تعميمات قطعية لم ترد في النص.</p>'
      ),
    ],
    callouts: {
      def: [
        '● Core Rule: Conditional Contrapositive Validity',
        '● القاعدة الأساسية: صحة المكافئ العكسي للشرط',
        '<p>Given \\(P \\implies Q\\), the ONLY guaranteed equivalent conditional is its contrapositive \\(\\neg Q \\implies \\neg P\\). Concluding \\(Q \\implies P\\) (converse error) or \\(\\neg P \\implies \\neg Q\\) (inverse error) are formal logical fallacies.</p>',
        '<p>إذا تحقق الشرط «إذا وُجد \\(P\\) وُجد \\(Q\\)»، فإن العبارة المكافئة الصحيحة وحيداً هي نقيض التابع يستلزم نقيض المقدم \\(\\neg Q \\implies \\neg P\\)، بينما عكس الشرط أو نفي طرفيه مباشرة يعدان مغالطتين صوريتين.</p>',
      ],
      thm: [
        '📐 Percentage Change vs. Base Size Identity',
        '📐 متطابقة النسبة المئوية مقابل الحجم الأساسي',
        '<p>For Group 1 and Group 2, a higher percentage share \\(\\%_1 > \\%_2\\) implies a higher absolute count \\(N_1 > N_2\\) <em>if and only if</em> the base totals satisfy \\(\\%_1 B_1 > \\%_2 B_2\\). Inferring absolute counts from percentages alone—or vice versa—without base sizes is a classic GMAT quantitative flaw.</p>',
        '<p>لا تستلزم النسبة المئوية الأكبر عدداً مطلقاً أكبر إلا عند معرفة حجم الأساس الكلي للمجموعتين؛ فالانتقال من النسبة إلى العدد أو العكس دون معرفة المقام مغالطة كمية متكررة.</p>',
      ],
      tip: [
        '💡 Paradox Strategy: Check Both Directions Before Evaluating Choices',
        '💡 استراتيجية المفارقة: طابق الحقيقتين معاً لكل بديل',
        '<p>A decoy paradox choice often reinforces only Fact A (making Fact B look even weirder!) or takes a swipe at Fact A’s validity. Force every contender to explain <strong>Fact A AND Fact B simultaneously</strong>.</p>',
        '<p>غالباً ما يدعم البديل المخادع الحقيقة الأولى وحدها أو يشكك في صحتها، ما يزيد التناقض سوءاً؛ لذا اشترط في الإجابة الصحيحة أن تفسّر اجتماع الحقيقتين معاً بتناغم.</p>',
      ],
      warn: [
        '⚠️ Quantitative Jump Trap in Must-Be-True Inference',
        '⚠️ فخ القفزات الكمية في أسئلة الاستنتاج الحتمي',
        '<p>Suppose 60% of engineers own cars and 60% drink coffee. Can you infer "most engineers own cars and drink coffee"? Only at least \\(60\\% + 60\\% - 100\\% = 20\\%\\) overlap is guaranteed! Always check minimum intersection bounds rather than guessing "most".</p>',
        '<p>إذا امتلك ٦٠٪ من المهندسين سيارة وشرب ٦٠٪ منهم القهوة، فإن التقاطع المضمون لا يقل عن ٢٠٪ فقط وليس الأغلبية! تحقّق دائماً من الحد الأدنى للتقاطع ولا تفترض أغلبية غير مضمونة.</p>',
      ],
      pf: [
        '◆ Proof Sketch: Overlap Bound via Inclusion-Exclusion',
        '◆ لمحة برهانية: حد التقاطع المضمون عبر الشمول والاستبعاد',
        '<p>For subsets \\(A, B \\subseteq U\\) with fractions \\(p, q\\), \\(P(A \\cap B) = p + q - P(A \\cup B) \\ge p + q - 1\\). Hence \\(p=0.60, q=0.60\\) guarantees only \\(20\\%\\) overlap, whereas \\(p=0.75, q=0.80\\) guarantees \\(55\\%\\) ("most").</p>',
        '<p>وفق مبدأ الشمول والاستبعاد فإن الحد الأدنى لنسبة التقاطع يساوي مجموع النسبتين مطروحاً منه ١٠٠٪، ولذلك لا تضمن أغلبية التقاطع إلا عندما يتجاوز مجموع النسبتين ١٥٠٪.</p>',
      ],
    },
    fig1: {
      type: 'venn',
      title: 'Guaranteed Overlap vs. Converse Fallacy Region',
      leftLabel: 'Group P (65%)',
      rightLabel: 'Group Q (60%)',
      leftOnly: 'Max 40%',
      both: 'Min 25% Guaranteed',
      rightOnly: 'Max 35%',
    },
    fig1CapEn: 'By inclusion-exclusion, 65% and 60% fractions guarantee at least 25% intersection—never over-claim "most".',
    fig1CapAr: 'يضمن تقاطع فئتين بنسبتي ٦٥٪ و٦٠٪ اشتراك ٢٥٪ على الأقل دون جواز ادعاء الأغلبية.',
    fig2: {
      type: 'bars',
      title: 'Frequency of High-Difficulty CR Flaw Archetypes',
      xlabel: 'Fallacy Archetype',
      ylabel: 'Relative Share (%)',
      bars: [
        { label: 'Rate vs Count', value: 34, highlight: true },
        { label: 'Part/Whole', value: 24 },
        { label: 'Nec vs Suff', value: 24 },
        { label: 'False Dilemma', value: 18 },
      ],
    },
    fig2CapEn: 'Rate-versus-count confusions and necessary-vs-sufficient flips form nearly 60% of 700+ Flaw stems.',
    fig2CapAr: 'يمثل الخلط بين المعدل والعدد المطلق وعكس الشرط اللازم بالكافي قرابة ٦٠٪ من أسئلة المغالطات المتقدمة.',
    explorer: makeExp(
      'gmatvrFlawCanvas',
      '⊙ Explorer · Subset Overlap & Conditional Logic Inspector',
      '⊙ مستكشف · فاحص التقاطع الحتمي وصحة العبارة الشرطية',
      'Interactive GMAT CR Must-Be-True inclusion-exclusion bound and conditional validity checker',
      'مستكشف تفاعلي لحساب الحد الأدنى للتقاطع وفحص صحة المكافئ العكسي للشرط',
      'Minimum guaranteed subset intersection and overlap thresholds',
      'جدول الحدود الدنيا والقصوى للتقاطع الإحصائي الحتمي',
      'Deductive Parameter', 'المعامل الاستنتاجي', 'Guaranteed Consequence', 'النتيجة المضمونة',
      [
        ctrlSlider('gmatvrFlawP', 'Share with Trait A (%) <b>\\(p_A =\\)</b>', 'نسبة الصفة الأولى (%) <b>\\(p_A =\\)</b>', 10, 95, 70, 5, 'gmatvrFlawPV', '70%', 'Percentage of universe possessing property A', 'نسبة المجموعة الأولى في المجتمع'),
        ctrlSlider('gmatvrFlawQ', 'Share with Trait B (%) <b>\\(p_B =\\)</b>', 'نسبة الصفة الثانية (%) <b>\\(p_B =\\)</b>', 10, 95, 65, 5, 'gmatvrFlawQV', '65%', 'Percentage of universe possessing property B', 'نسبة المجموعة الثانية في المجتمع'),
      ],
      [
        { id: 'gmatvrFlawMin', label: b('Guaranteed Overlap', 'الحد الأدنى للتقاطع'), colorClass: 'indigo', value: '35%' },
        { id: 'gmatvrFlawMax', label: b('Max Possible Overlap', 'الحد الأقصى للتقاطع'), colorClass: 'amber', value: '65%' },
        { id: 'gmatvrFlawMost', label: b('"Most Have Both"?', 'هل «الأغلبية» مضمونة؟'), value: 'Not Guaranteed' },
      ],
      'Guaranteed intersection equals max(0, p_A + p_B - 100%). Never claim "most possess both" unless guaranteed overlap exceeds 50%.',
      'الحد الأدنى المضمون يساوي مجموع النسبتين ناقص ١٠٠٪ عند الموجب؛ ولا يجوز استنتاج «الأغلبية» إلا إذا تجاوز التقاطع المضمون ٥٠٪.'
    ),
    tableCapEn: 'GMAT™ Focus Paradox, Flaw & Inference Decision Reference',
    tableCapAr: 'مرجع تشخيص المفارقات والمغالطات والاستنتاجات الحتمية',
    tableHeaders: [['Question Subtype', 'النوع الفرعي'], ['Key Stem Cue', 'صيغة جذع السؤال'], ['Target Action', 'الإجراء المطلوب'], ['Deadly Distractor', 'الفخ القاتل']],
    tableRows: [
      [['Paradox / Discrepancy', 'تفسير المفارقة'], ['"helps explain why / resolve discrepancy"', 'ما الذي يفسّر التناقض الظاهري'], ['Supply bridging mechanism uniting Facts 1 & 2', 'تقديم عامل يجمع صحة الحقيقتين معاً'], ['Explains only one fact or contradicts given data', 'يفسر طرفاً واحداً أو يناقض المعطيات']],
      [['Logical Flaw', 'المغالطة المنطقية'], ['"reasoning is flawed / vulnerable to criticism"', 'موضع الخلل أو النقد في الحجة'], ['Translate concrete mistake into abstract phrasing', 'ترجمة الخطأ الملموس إلى وصف تجريدي'], ['Criticizes an unmade leap or agrees with stimulus', 'ينتقد خطوة لم تقم بها الحجة']],
      [['Must-Be-True Inference', 'الاستنتاج الحتمي'], ['"properly inferred / must also be true"', 'ما يلزم صدقه بناءً على المعطيات'], ['Derive strict deduction from given premises only', 'استخلاص لازم منطقي خالص من النص وحده'], ['Likely real-world guess lacking textual proof', 'استنتاج معقول واقعياً لكنه غير مثبَت نصياً']],
      [['Conditional Chain', 'السلسلة الشرطية'], ['"If X... never unless... only if..."', 'أدوات الشرط والضرورة والمنع'], ['Convert "only if B" -> "A -> B", take contrapositive', 'تحويل «فقط إذا» وأخذ المكافئ العكسي'], ['Converse error ("B -> A") or inverse ("not A -> not B")', 'الوقوع في عكس الشرط أو نفيه المباشر']],
    ],
    cardsHeading: 'CR Paradox, Flaws & Inference — Flashcards',
    cards: [
      ['Paradox Reconciliation Rule', 'قاعدة حل المفارقة', 'Never reject either stated fact; find the missing third factor allowing both opposing facts at once.', 'لا تنكر أياً من الحقيقتين المعطاتين؛ ابحث عن العامل الخفي الذي يجعلهما متعايشتين بصدق.'],
      ['Converse Error', 'مغالطة عكس الشرط', 'Assuming "If P then Q" lets you conclude "If Q then P"—classic mistaking of necessary for sufficient.', 'الظن بأن «إذا كان P فإنه Q» يستلزم «إذا كان Q فإنه P»، وهو خلط بين اللازم والكافي.'],
      ['Inverse Error', 'مغالطة نفي الشرط المباشر', 'Assuming "If P then Q" implies "If not P then not Q"—invalid because Q can arise from other causes.', 'افتراض أن غياب السبب P ينفي النتيجة Q مع إمكان تحققها من أسباب أخرى.'],
      ['Composition / Division Flaw', 'مغالطة الجزء والكل', 'Assuming every component shares a property of the aggregate (e.g., team average vs individual player).', 'افتراض انطباق صفة الكل على كل فرد فيه، أو نقل صفة فرد واحد إلى المجموعة بأسرها.'],
      ['Inclusion-Exclusion Bound', 'حد الشمول والاستبعاد', 'Minimum overlap of shares p and q is max(0, p + q - 100%); maximum overlap is min(p, q).', 'أدنى تقاطع ممكن لنسبتين هو مجموعهما مطروحاً منه ١٠٠٪، وأقصى تقاطع هو أصغر النسبتين.'],
      ['Inference Proof Discipline', 'انضباط الاستنتاج الحتمي', 'No outside assumptions, no value judgments ("should"), and reject "always/all/none" unless given.', 'ممنوع إضافة مقدمات خارجية أو أحكام إلزامية، واستبعد ألفاظ الإطلاق ما لم يثبتها النص.'],
    ],
    workedExamples: [
      ['Worked Example 4.1 — Resolving a Revenue vs. Price Paradox', 'مثال محلول ٤.١ — حل مفارقة انخفاض السعر وارتفاع الإيرادات',
        '<div class="cs-en-quote" dir="ltr" lang="en">Two years ago, Metro Ferry cut standard round-trip fares by 20%. Despite stable fuel costs and zero schedule changes, Metro Ferry’s annual operating profit jumped 18%.</div>Identify what factor resolves this discrepancy.',
        'في المفارقة التالية: <div class="cs-en-quote" dir="ltr" lang="en">Two years ago, Metro Ferry cut standard round-trip fares by 20%. Despite stable fuel costs and zero schedule changes, Metro Ferry’s annual operating profit jumped 18%.</div> ما العامل الذي يفسر هذا التناقض الظاهري؟',
        'Both facts coexist cleanly if <strong>passenger ridership surged by more than 45%</strong> (filling previously empty seats at near-zero marginal cost) OR if onboard cafe/cargo fees rose sharply per crossing.',
        'تنسجم الحقيقتان تماماً إذا <strong>قفز عدد الركاب بنسبة تفوق ٤٥٪</strong> لاستغلال المقاعد الفارغة دون زيادة تكاليف الوقود والرحلات، أو بارتفاع رسوم الخدمات المصاحبة.'],
      ['Worked Example 4.2 — Diagnosing a Necessary vs. Sufficient Flaw', 'مثال محلول ٤.٢ — كشف مغالطة الخلط بين اللازم والكافي',
        '<div class="cs-en-quote" dir="ltr" lang="en">Only applicants fluent in SQL qualify for Data Fellow interviews. Nadia is fluent in SQL, so she will definitely be invited to interview.</div>Name and prove the logical flaw.',
        'في الحجة: <div class="cs-en-quote" dir="ltr" lang="en">Only applicants fluent in SQL qualify for Data Fellow interviews. Nadia is fluent in SQL, so she will definitely be invited to interview.</div> سمّ المغالطة واشرح خطأها.',
        '"Only X qualify" means \\(\\text{Invite} \\implies \\text{SQL}\\) (SQL is merely a <em>necessary</em> prerequisite, not sufficient). The speaker treats SQL fluency as a <em>sufficient guarantee</em>, overlooking GPA, portfolio, or seat caps.',
        'تُعبّر صيغة «فقط من يتقن» عن <strong>شرط لازم</strong> وليس كافياً؛ فقد أخطأ المتحدث حين ظن أن توافر الشرط اللازم يضمن الدعوة للمقابلة تلقائياً.'],
      ['Worked Example 4.3 — Abstract Description of a Part-to-Whole Flaw', 'مثال محلول ٤.٣ — وصف مغالطة تعميم صفة الكل على كل جزء',
        '<div class="cs-en-quote" dir="ltr" lang="en">Because our university’s average research grant rose 22% over the past decade, Dr. Evans’s biochemistry lab must now hold a larger budget than it did ten years ago.</div>State the abstract flaw description.',
        'في الحجة: <div class="cs-en-quote" dir="ltr" lang="en">Because our university’s average research grant rose 22% over the past decade, Dr. Evans’s biochemistry lab must now hold a larger budget than it did ten years ago.</div> ما الوصف المجرد لهذا الخلل؟',
        'The argument <strong>improperly infers a property of one specific constituent from an aggregate average of the entire group</strong> (other departments could have grown while biochemistry fell).',
        'تستنتج الحجة <strong>انطباق تحسن المتوسط العام للجامعة على مختبر فردي بعينه</strong> متجاهلة احتمال تراجع ذلك المختبر مقابل صعود أقسام أخرى.'],
      ['Worked Example 4.4 — Conditional Contrapositive Inference', 'مثال محلول ٤.٤ — الاستنتاج الحتمي من سلسلة شرطية',
        '<div class="cs-en-quote" dir="ltr" lang="en">Every supplier certified for Cold-Chain Tier 1 owns backup diesel chillers. However, zero warehouses in Zone C have room for diesel storage tanks, and any facility with backup diesel chillers requires diesel storage tanks.</div>What must be true about Zone C warehouses?',
        'بناءً على المعطيات: <div class="cs-en-quote" dir="ltr" lang="en">Every supplier certified for Cold-Chain Tier 1 owns backup diesel chillers. However, zero warehouses in Zone C have room for diesel storage tanks, and any facility with backup diesel chillers requires diesel storage tanks.</div> ما النتيجة الحتمية حول مستودعات المنطقة الثالثة؟',
        'Chain: \\(\\text{Tier 1} \\implies \\text{Chillers} \\implies \\text{Tanks}\\). Contrapositive: \\(\\text{No Tanks} \\implies \\neg\\text{Chillers} \\implies \\neg\\text{Tier 1}\\). Therefore, <strong>no Zone C warehouse can be certified for Cold-Chain Tier 1</strong>.',
        'بتطبيق المكافئ العكسي للسلسلة الشرطية: انعدام مساحة خزانات الديزل يستلزم انعدام المبردات الاحتياطية، ومن ثم <strong>يستحيل حصول أي مستودع في تلك المنطقة على شهادة الفئة الأولى</strong>.'],
      ['Worked Example 4.5 — Resolving a Safety Device Paradox (Risk Compensation)', 'مثال محلول ٤.٥ — حل مفارقة تعويض المخاطر',
        '<div class="cs-en-quote" dir="ltr" lang="en">Ski resorts mandated impact-certified helmets in 2018; yet total emergency-room concussion visits per 10,000 ski-days crept upward by 7% between 2018 and 2022.</div>Explain how both statements hold true.',
        'في المفارقة: <div class="cs-en-quote" dir="ltr" lang="en">Ski resorts mandated impact-certified helmets in 2018; yet total emergency-room concussion visits per 10,000 ski-days crept upward by 7% between 2018 and 2022.</div> كيف يصح المعطيان معاً؟',
        'Helmets work physically, yet <strong>helmeted skiers felt safer and attacked steeper, icier runs at higher speeds (risk compensation)</strong>, OR improved concussion screening protocols at resort clinics increased reporting.',
        'يعمل الخوذة وقائياً بالفعل، لكن <strong>شعور المتزلجين بأمان زائد دفعهم لارتياد مسارات أكثر خطورة وبسرعات أعلى</strong>، أو تحسن رصد الارتجاجات في العيادات فارتفع عدد الحالات المسجلة.'],
    ],
    practiceProblems: [
      ['Practice 4.1: <div class="cs-en-quote" dir="ltr" lang="en">All laptops flagged by IT as encrypted pass Compliance Gate 1. Laptop #44 failed Compliance Gate 1.</div>What must be true about Laptop #44?', 'تمرين ٤.١: <div class="cs-en-quote" dir="ltr" lang="en">All laptops flagged by IT as encrypted pass Compliance Gate 1. Laptop #44 failed Compliance Gate 1.</div> ما الذي يلزم صدقه يقيناً؟',
        'By the contrapositive of \\(\\text{Encrypted} \\implies \\text{Pass Gate 1}\\), failing Gate 1 strictly entails that <strong>Laptop #44 was not flagged by IT as encrypted</strong>.',
        'وفق المكافئ العكسي للشرط، فشل الجهاز في بوابة الامتثال يستلزم يقيناً <strong>عدم وسمه من قِبل تقنية المعلومات بوصفه مشفّراً</strong>.',
        [['Formulate If Encrypted -> Pass.', 'صُغ العبارة الشرطية: التشفير يستلزم النجاح.'], ['Apply contrapositive to Fail.', 'طبّق المكافئ العكسي على حالة الفشل.'], ['Reject claims that non-encrypted always fail.', 'تأكد من تجنب عكس الشرط.']]],
      ['Practice 4.2: <div class="cs-en-quote" dir="ltr" lang="en">Since electric buses entered Fleet R, per-mile maintenance spending fell 30%, yet Fleet R’s annual maintenance budget climbed 12%.</div>Resolve the discrepancy.', 'تمرين ٤.٢: <div class="cs-en-quote" dir="ltr" lang="en">Since electric buses entered Fleet R, per-mile maintenance spending fell 30%, yet Fleet R’s annual maintenance budget climbed 12%.</div> فسّر هذا التناقض الظاهري.',
        'Total budget equals \\(\\text{spend/mile} \\times \\text{total miles}\\). If <strong>total route mileage expanded by more than 60%</strong> (e.g., new suburban routes added), total spending climbs even as per-mile cost drops.',
        'الميزانية تساوي تكلفة الميل مضروبة في إجمالي الأميال؛ فإذا <strong>توسعت المسافات المقطوعة سنوياً بأكثر من ٦٠٪</strong> ارتفعت الفاتورة الإجمالية رغم انخفاض تكلفة الميل.',
        [['Recognize rate vs total formula.', 'فرّق بين معدل التكلفة وإجمالي الميزانية.'], ['Solve Rate × Volume = Total.', 'تأمل علاقة المعدل بالحجم.'], ['Increase total miles driven.', 'افترض زيادة إجمالي المسافة المقطوعة.']]],
      ['Practice 4.3: Spot the fallacy in: <div class="cs-en-quote" dir="ltr" lang="en">Every top chef owns forged carbon-steel knives. Therefore, buying forged carbon-steel knives guarantees culinary mastery.</div>', 'تمرين ٤.٣: حدّد المغالطة في العبارة: <div class="cs-en-quote" dir="ltr" lang="en">Every top chef owns forged carbon-steel knives. Therefore, buying forged carbon-steel knives guarantees culinary mastery.</div>',
        '<strong>Converse / Necessary-as-Sufficient Flaw:</strong> owning those knives is treated as sufficient for mastery, when the premise only states it is a characteristic/necessary condition of top chefs.',
        '<strong>مغالطة عكس الشرط (جعل اللازم كافياً):</strong> جرى التعامل مع امتلاك السكاكين كضمان كافٍ للبراعة بينما المقدمة تذكر فقط اتصاف الطهاة المهرة به.',
        [['Translate premise as Top Chef -> Knives.', 'حوّل المقدمة إلى: طاهٍ بارع يمتلك السكاكين.'], ['Note conclusion claims Knives -> Top Chef.', 'لاحظ أن الاستنتاج يقلب الاتجاه.'], ['Identify necessary vs sufficient confusion.', 'سمّ خطأ الخلط بين اللازم والكافي.']]],
      ['Practice 4.4: In a survey of 200 analysts, 80% track Python scripts and 55% manage cloud warehouses. What is the minimum percentage doing both?', 'تمرين ٤.٤: في مسح شمل ٢٠٠ محلل، يتقن ٨٠٪ لغة برمجية متقدمة ويدير ٥٥٪ مستودعات سحابية. ما الحد الأدنى المضمون للنسبة التي تجمع بين المهارتين؟',
        'Minimum guaranteed overlap is \\(80\\% + 55\\% - 100\\% = \\mathbf{35\\%}\\) (70 analysts), leaving up to 55% max overlap.',
        'أدنى تقاطع مضمون يساوي \\(80\\% + 55\\% - 100\\% = \\mathbf{35\\%}\\) (أي ٧٠ محللاً على الأقل).',
        [['Add both percentages (80% + 55%).', 'اجمع النسبتين أولاً.'], ['Subtract universe 100%.', 'اطرح ١٠٠٪ من المجموع.'], ['Do not confuse minimum overlap with max (55%).', 'ميّز بين الحد الأدنى والأقصى للتقاطع.']]],
      ['Practice 4.5: <div class="cs-en-quote" dir="ltr" lang="en">City T saw a 50% rise in bicycle thefts this summer, compared to only a 10% rise in motorcycle thefts. Thus, bicycles were stolen five times as often as motorcycles.</div>Identify the flaw.', 'تمرين ٤.٥: <div class="cs-en-quote" dir="ltr" lang="en">City T saw a 50% rise in bicycle thefts this summer, compared to only a 10% rise in motorcycle thefts. Thus, bicycles were stolen five times as often as motorcycles.</div> ما الخلل الاستنتاجي هنا؟',
        'The speaker <strong>confuses percentage growth rates with absolute theft totals</strong>—if motorcycles previously saw 1,000 thefts and bicycles only 20, absolute motorcycle thefts still vastly outnumber bicycles.',
        'خلط الكاتب بين <strong>نسبة الزيادة المئوية والأعداد المطلقة</strong>؛ فإذا كان أساس الدراجات النارية ضخماً فستبقى سرقاتها أكثر عدداً رغم تباطؤ نسبة نموها.',
        [['Spot "50% rise" vs "10% rise".', 'لاحظ أن المعطيات نسب نمو مئوية.'], ['Check conclusion "five times as often".', 'انظر إلى الاستنتاج القائل بخمسة أضعاف التكرار.'], ['Expose missing baseline theft counts.', 'اكشف غياب الأعداد الأساسية السابقة.']]],
      ['Practice 4.6: Why is an Inference choice containing the modal "should" almost always wrong on a Must-Be-True prompt?', 'تمرين ٤.٦: لماذا تكون الإجابة المتضمنة للوصاية أو التوجيه ("ينبغي") خاطئة غالباً في أسئلة الاستنتاج الحتمي؟',
        'Factual premises describe <em>what is</em>, never <em>what ought to be</em> unless an explicit policy value premise already appears in the stimulus.',
        'لأن المقدمات الوصفية تقرر ما هو كائن بالفعل ولا تنتج حكما أخلاقياً أو توجيهياً ("ينبغي") إلا إذا تضمّن النص قاعدة قيمية صريحة.',
        [['Check whether stimulus contains "should/ought".', 'تحقق من خلو المقدمات من أحكام وجوبية.'], ['Apply Hume’s is-ought distinction.', 'تذكّر الفارق بين الوصف والإلزام.'], ['Reject prescriptive leaps.', 'استبعد القفزات التوجيهية غير المستندة للنص.']]],
    ],
    seeAlso: [
      { label: 'RC — Main Idea & Structure', chapterId: 'gmatvr-rc-main-purpose', trackId: 'gmatvr' },
      { label: 'CR — Strengthen, Weaken & Evaluate', chapterId: 'gmatvr-cr-strengthen-weaken', trackId: 'gmatvr' },
      { label: 'CR — Assumptions', chapterId: 'gmatvr-cr-assumptions', trackId: 'gmatvr' },
    ],
  },

  {
    id: 'gmatvr-rc-main-purpose',
    num: '5',
    titleEn: 'Reading Comprehension — Primary Purpose, Passage Structure & Tone',
    titleAr: 'الفهم القرائي — الغرض الرئيسي وبنية النص ونبرة الكاتب',
    railEn: '5. RC: Main Idea & Structure',
    railAr: '٥. الغرض الرئيسي وبنية النص',
    category: 'Reading Comprehension · Macro View',
    weight: '~12% of VR · No Calc',
    topics: ['Paragraph Function Map', 'Whole-Passage Scope Test', 'Author Attitude & Tone', 'Opening & Closing Anchors'],
    domains: ['RC — Main Idea & Structure'],
    texts: [
      b(
        '<p><strong>Mapping Structural Roles Instead of Memorizing Trivia:</strong> GMAT Reading Comprehension packs dense economics, biology, history, and operations passages onto a scrollable split-pane. High-scoring readers spend 2.5 minutes constructing a <strong>3-bullet mental Passage Map</strong> capturing each paragraph’s structural job—<em>old consensus, anomaly, competing model, caveat</em>—while skimming nested examples cleanly.</p>',
        '<p><strong>رسم خريطة الوظائف البنيوية بدل حفظ التفاصيل:</strong> تعتمد نصوص الفهم القرائي في GMAT على كثافة معرفية في الاقتصاد والأحياء والتاريخ والإدارة. يستثمر القارئ المحترف دقيقتين ونصف في بناء <strong>خريطة ذهنية موجزة</strong> لوظيفة كل فقرة (إجماع قديم، شذوذ تجريبي، نموذج بديل، تحفظ منهجي) مع تجاوز قوائم الأمثلة الثانوية للرجوع إليها عند السؤال فقط.</p>'
      ),
      b(
        '<p><strong>Three Filters for Primary Purpose &amp; Organization Items:</strong> Every correct Main Idea answer must pass <strong>(1) Whole-Passage Coverage</strong> (synthesizes all paragraphs, never stopping at Paragraph 1), <strong>(2) Action-Verb Precision</strong> (does the author <em>reconcile, critique, qualify, trace evolution</em>, or merely <em>describe</em>?), and <strong>(3) Neutral Academic Tone</strong> (GMAT authors almost always maintain measured, qualified prose rather than extreme outrage).</p>',
        '<p><strong>المرشّحات الثلاثة لاختيار الغرض الرئيسي الصحيح:</strong> يجب أن يستوفي البديل الصحيح ثلاثة شروط: <strong>شمولية جميع الفقرات</strong> دون الاقتصار على الفقرة الأولى، و<strong>دقة الفعل الاستهلالي</strong> (هل يوازن الكاتب، أم ينقد، أم يعرض تطوراً، أم يحدّ من تعميم)، و<strong>اتزان النبرة الأكاديمية</strong> البعيدة عن الحماسة المفرطة أو التجريح.</p>'
      ),
      b(
        '<p><strong>Tracking Viewpoint Transitions (Author vs. Other Scholars):</strong> Many difficult RC stems distinguish what <em>the author endorses</em> from what <em>traditional researchers claimed</em>. Whenever a passage opens with <em>"Historically, economists assumed..."</em> followed in Paragraph 2 by <em>"However, recent archival ledgers reveal..."</em>, the old view is a foil—never mistake it for the passage’s main thesis.</p>',
        '<p><strong>تتبع التحول بين رأي الكاتب وآراء الباحثين الآخرين:</strong> تفتتح كثير من النصوص بعبارة تعرض إجماعاً تقليدياً ثم تعقبه في الفقرة الثانية بأداة استدراك تكشف أدلة أحدث؛ وفي هذه البنية يكون الرأي الأول خلفية تُناقَش أو تُنقض، بينما يكمن محور النص في النموذج المعدَّل الذي ينتهي إليه الكاتب.</p>'
      ),
    ],
    callouts: {
      def: [
        '● Core Rule: Verb + Scope Calibration for Primary Purpose',
        '● القاعدة الأساسية: معايرة الفعل الاستهلالي ونطاق الفقرات',
        '<p>Compare opening verbs of choices first: <em>"refute"</em> requires flat disproof, whereas <em>"qualify"</em> or <em>"refine"</em> signals partial modification. Eliminate any choice whose verb misrepresents the author’s intensity.</p>',
        '<p>ابدأ بمقارنة الأفعال المفتاحية في البدائل؛ ففعل «يدحض» يعني تفنيداً كاملاً، بينما «يعدّل» أو «يقيّد» يعني تصحيحاً جزئياً، فاسقط أي بديل يبالغ في حدة موقف الكاتب.</p>',
      ],
      thm: [
        '📐 Passage Architecture Archetype Theorem',
        '📐 قانون الأنماط البنيوية للنصوص الأكاديمية',
        '<p>Roughly 85% of GMAC passages follow one of four templates: <strong>(A) Two-Viewpoint Clash</strong> (Old vs. New), <strong>(B) Phenomenon + Mechanisms</strong> (Why does X happen?), <strong>(C) Problem + Proposal Critique</strong>, or <strong>(D) Chronological Paradigm Shift</strong>.</p>',
        '<p>تندرج غالبية نصوص الاختبار تحت أربعة قوالب متكررة: <strong>تعارض نظريتين</strong> (قديمة وحديثة)، أو <strong>ظاهرة وتفسير آلياتها</strong>، أو <strong>مشكلة وتقويم حلولها</strong>، أو <strong>تحول تاريخي في المنهج</strong>.</p>',
      ],
      tip: [
        '💡 Always Check the Final Sentence Before Answering Main Idea',
        '💡 افحص الجملة الختامية قبل حسم سؤال الفكرة الرئيسية',
        '<p>Whether an author ultimately embraces a new model or cautions that further testing is needed frequently crystallizes in the passage’s final two sentences. Glance there before confirming subtle tone choices.</p>',
        '<p>غالباً ما يحسم الكاتب موقفه النهائي—أكان تأييداً أم دعوة لمزيد من البحث التحفظي—في الجملتين الأخيرتين من النص؛ فراجعْهما قبل ترجيح خيار النبرة أو الغرض.</p>',
      ],
      warn: [
        '⚠️ Too-Narrow vs. Too-Broad Main Idea Traps',
        '⚠️ مصيدة البديل الضيق جداً والبديل الفضفاض',
        '<p><strong>Too-Narrow</strong> focuses accurately on Paragraph 2’s case study while ignoring Paragraph 1 and 3. <strong>Too-Broad</strong> mentions the general discipline ("discuss trends in global banking") without naming the passage’s specific tension or thesis.</p>',
        '<p><strong>البديل الضيق</strong> يصف دراسة حالة في الفقرة الثانية متجاهلاً بقية النص، بينما <strong>البديل الفضفاض</strong> يتحدث عن المجال كله بصيغة عامة دون تحديد الإشكالية الخاصة التي يعالجها النص.</p>',
      ],
      pf: [
        '◆ Proof Sketch: Why Measured Adjectives Win Tone Questions',
        '◆ لمحة برهانية: لماذا تفوز الصفات المعتدلة في أسئلة النبرة',
        '<p>Peer-reviewed academic abstracts rarely exhibit <em>scornful outrage</em> or <em>uncritical euphoria</em>. Choices such as <em>"qualified endorsement"</em>, <em>"cautious skepticism"</em>, or <em>"objective reappraisal"</em> match GMAC source conventions far better than <em>"condemnation"</em> or <em>"apathy"</em>.</p>',
        '<p>تلتزم المقالات البحثية الرصينة لغة علمية متزنة تخلو من التهكم والانبهار المطلق؛ لذلك فإن الأوصاف المعتدلة مثل «تأييد مشروط» أو «شك منهجي حذر» أدق من التطرف اللفظي.</p>',
      ],
    },
    fig1: {
      type: 'bars',
      title: 'Distribution of GMAC Focus RC Passage Genres',
      xlabel: 'Passage Domain',
      ylabel: 'Approx. Share (%)',
      bars: [
        { label: 'Business/Econ', value: 36, highlight: true },
        { label: 'Natural Sci', value: 32 },
        { label: 'Social/Hist', value: 32 },
      ],
    },
    fig1CapEn: 'RC splits almost evenly across Business/Economics, Natural Sciences, and History/Social Sciences—zero outside content knowledge needed.',
    fig1CapAr: 'تتوزع نصوص الفهم القرائي بالتساوي تقريباً بين الاقتصاد والأعمال، والعلوم الطبيعية، والعلوم الاجتماعية والتاريخ دون اشتراط معرفة مسبقة.',
    fig2: {
      type: 'multi_line',
      title: 'Paragraph-Role Mapping Time vs. Question Lookup Time (Seconds)',
      xLabels: ['Read/Map', 'Main Idea', 'Detail', 'Inference', 'Total (4 Qs)'],
      ylabel: 'Elapsed Time (s)',
      series: [
        { name: 'Structural Map (2.5m)', values: [150, 35, 50, 55, 290], color: 'var(--fig-indigo)' },
        { name: 'Speed-Skim + Re-Read', values: [70, 85, 115, 125, 395], color: 'var(--fig-amber)' },
      ],
    },
    fig2CapEn: 'Investing 150 seconds up front on a clean structural map saves ~105 seconds across a 4-question RC cluster.',
    fig2CapAr: 'استثمار ١٥٠ ثانية في البداية لرسم خريطة الفقرات يوفر قرابة ١٠٥ ثوانٍ في مجموعة من ٤ أسئلة.',
    explorer: makeExp(
      'gmatvrRcMainCanvas',
      '⊙ Explorer · RC Passage Map & Primary Purpose Filter',
      '⊙ مستكشف · مرشّح خريطة النص وتحديد الغرض الرئيسي',
      'Interactive GMAT RC passage architecture and primary-purpose verb/scope filter',
      'مستكشف تفاعلي لتحليل بنية فقرات النص القرائي ومطابقة الفعل الاستهلالي للغرض الرئيسي',
      'RC passage blueprint, target action verb, and tone alignment',
      'جدول مطابقة بنية النص للفعل الاستهلالي ونبرة الكاتب',
      'Passage Archetype Signal', 'مؤشر قالب النص', 'Optimal Thesis Description', 'الوصف الأدق للأطروحة',
      [
        ctrlSlider('gmatvrRcMainArch', 'Passage Archetype <b>\\(t =\\)</b>', 'قالب النص <b>\\(t =\\)</b>', 1, 3, 1, 1, 'gmatvrRcMainArchV', 'Old vs New', '1 = Traditional Consensus Rebutted, 2 = Phenomenon + Competing Explanations, 3 = Management Intervention Evaluation', '١ = إجماع قديم يُفند، ٢ = ظاهرة وتفسيرات، ٣ = تقييم مبادرة إدارية'),
        ctrlSlider('gmatvrRcMainTone', 'Author Caveat Level <b>\\(c =\\)</b>', 'درجة التحفظ <b>\\(c =\\)</b>', 1, 2, 2, 1, 'gmatvrRcMainToneV', 'Qualified', '1 = Direct Endorsement, 2 = Measured Qualification / Further Evidence Needed', '١ = تأييد واضح، ٢ = تأييد متحفظ يدعو لمزيد من التحقق'),
      ],
      [
        { id: 'gmatvrRcMainVerb', label: b('Target Opening Verb', 'الفعل الافتتاحي المطلوب'), colorClass: 'indigo', value: 'Reassess / Challenge' },
        { id: 'gmatvrRcMainScope', label: b('Mandatory Scope Check', 'شرط شمولية النطاق'), colorClass: 'amber', value: 'Spans All Paragraphs' },
        { id: 'gmatvrRcMainToneOut', label: b('Accurate Tone Tag', 'وصف النبرة الدقيق'), value: 'Measured Skepticism' },
      ],
      'Match BOTH the opening action verb and full-passage coverage; reject choices accurately summarizing only one middle paragraph.',
      'طابق الفعل الاستهلالي وشمولية جميع الفقرات معاً، وارفض الخيارات التي تقتصر على تلخيص مثال في فقرة وسطى.'
    ),
    tableCapEn: 'RC Macro-Structure Transitions & Corresponding Question Archetypes',
    tableCapAr: 'إشارات التحول الهيكلي في النصوص والأسئلة المرتبطة بها',
    tableHeaders: [['Structural Pivot Phrase', 'عبارة التحول البنيوي'], ['Paragraph Function Signal', 'دلالتها في خريطة النص'], ['Author Stance Shift', 'موقف الكاتب عندها'], ['Frequent RC Stem Prompt', 'نمط السؤال المتوقع']],
    tableRows: [
      [['For decades, scholars held...', 'ساد الاعتقاد لعقود أن...'], ['Introduces traditional baseline view', 'عرض الرأي التقليدي الممهد للنقد'], ['Detached setup (often foil)', 'عرض محايد غالباً ما سيُعدَّل'], ['Why does the author mention early scholars?', 'لماذا استشهد الكاتب بالباحثين الأوائل؟']],
      [['Yet archival / experimental data reveal...', 'غير أن البيانات الحديثة تكشف...'], ['Pivots to core evidence & revision', 'تحول نحو الدليل المحوري والمراجعة'], ['Author aligns with new proof', 'يميل الكاتب لتبني الدليل الجديد'], ['What is the primary purpose of Paragraph 2?', 'ما الوظيفة الأساسية للفقرة الثانية؟']],
      [['Nevertheless, the model overlooks...', 'ومع ذلك يغفل النموذج...'], ['Introduces boundary condition or limitation', 'إدخال قيد منهجي أو تحفظ علمي'], ['Qualified synthesis / caution', 'نبرة حذرة ومتزنة'], ['What is the author’s attitude toward Model X?', 'ما موقف الكاتب من النموذج؟']],
      [['To illustrate this mechanism, consider...', 'لتوضيح هذه الآلية لننظر في...'], ['Concrete case study / example block', 'مثال تطبيقي داعم'], ['Illustrative support for prior claim', 'يدعم فكرة الفقرة لا غايتها مستقلة'], ['The author cites Firm Z in order to...', 'يستشهد الكاتب بالشركة لتوضيح...']],
    ],
    cardsHeading: 'RC Main Idea & Structure — Flashcards',
    cards: [
      ['3-Bullet Passage Map', 'خريطة الفقرات الثلاثية', 'Note only each paragraph’s structural job and thesis shifts; do not memorize dates or jargon lists.', 'دوّن وظيفة كل فقرة وتحولات الموقف فقط، وتجنّب استنزاف الذاكرة في حفظ التواريخ والأسماء.'],
      ['Primary Purpose Formula', 'معادلة الغرض الرئيسي', 'Right Action Verb + Full-Passage Arc + Accurate Author Alignment (reject single-paragraph traps).', 'فعل استهلالي دقيق + تغطية مسار النص كله + تطابق موقف الكاتب (دون الاقتصار على فقرة واحدة).'],
      ['Function-of-Example Rule', 'قاعدة وظيفة المثال النصي', 'The purpose of mentioning any example lies in the topic claim immediately preceding (or framing) it.', 'وظيفة أي مثال تفصيلي تُفهم دائماً من الفكرة العامة التي تسبقه أو تؤطره في الفقرة نفسها.'],
      ['Tone Elimination Filter', 'مرشّح نبرة الكاتب', 'Academic GMAC authors are measured, analytical, and balanced—eliminate emotional or extreme adjectives.', 'نبرة النصوص الأكاديمية متزنة وتحليلية؛ فاستبعد فوراً صفات الغضب أو السخرية أو الإعجاب المفرط.'],
      ['Foil View Recognition', 'تمييز الرأي الممهّد للنقد', 'Openers like "Widely accepted" or "Until recently" signal a claim about to be challenged or narrowed.', 'تعبيرات مثل «كان يُظن حتى وقت قريب» تشير غالباً إلى فرضية ستُفند أو تُقيّد لاحقاً.'],
      ['Organization-of-Passage Stem', 'أسئلة تنظيم بنية النص', 'Translate abstract answers paragraph-by-paragraph ("A theory is presented, evidence against it...") top-down.', 'تحقّق من الخيارات المجردة بمطابقة كل وصف لترتيب الفقرات الفعلي من البداية إلى النهاية.'],
    ],
    workedExamples: [
      ['Worked Example 5.1 — Filtering Too-Narrow vs. Accurate Main Idea', 'مثال محلول ٥.١ — التمييز بين الغرض الضيق والغرض الشامل',
        '<div class="cs-en-quote" dir="ltr" lang="en">Paragraph 1 summarizes classical inventory models assuming fixed supplier lead times. Paragraph 2 presents empirical shipping logs showing port delays cluster unpredictably. Paragraph 3 outlines a dynamic safety-stock buffer algorithm and notes one warehouse pilot cut stockouts 19% without raising total carrying cost.</div>Evaluate Candidate 1 ("Describe how warehouses reduce carrying costs using port logistics") vs. Candidate 2 ("Critique an assumption of classical inventory models and present a more resilient alternative").',
        'في بنية نص من ثلاث فقرات: <div class="cs-en-quote" dir="ltr" lang="en">Paragraph 1 summarizes classical inventory models assuming fixed supplier lead times. Paragraph 2 presents empirical shipping logs showing port delays cluster unpredictably. Paragraph 3 outlines a dynamic safety-stock buffer algorithm and notes one warehouse pilot cut stockouts 19% without raising total carrying cost.</div> قارن بين بديل يصف الموانئ فقط وآخر يصف نقد افتراض تقليدي وتقديم بديل مرن.',
        'Candidate 1 narrows excessively onto the Paragraph 2/3 details and gets the causal focus backwards. <strong>Candidate 2</strong> accurately traces Paragraph 1–2 (critiquing fixed lead-time assumptions) through Paragraph 3 (presenting the dynamic buffer alternative).',
        'البديل الأول يضيق النطاق على الموانئ ويهمل نقد النظرية الكلاسيكية في الفقرة الأولى، بينما يغطي <strong>البديل الثاني</strong> كامل البنية من النقد إلى طرح البديل.'],
      ['Worked Example 5.2 — Determining Author Attitude With Concession', 'مثال محلول ٥.٢ — تحديد نبرة الكاتب عند وجود تحفظات',
        '<div class="cs-en-quote" dir="ltr" lang="en">While micro-credential badges streamline entry-level screening in standardized IT skills, employers should avoid treating digital badges as substitutes for verified multi-month project portfolios in senior engineering hires.</div>Select the best tone tag: "Unqualified enthusiasm", "Measured reservation", or "Complete dismissal".',
        'في الخاتمة التالية: <div class="cs-en-quote" dir="ltr" lang="en">While micro-credential badges streamline entry-level screening in standardized IT skills, employers should avoid treating digital badges as substitutes for verified multi-month project portfolios in senior engineering hires.</div> أي وصف يناسب النبرة: حماس مطلق أم تحفظ متزن أم رفض كامل؟',
        'The author grants value for entry-level screening ("While... streamline") yet restricts scope for senior roles—classic <strong>Measured reservation (qualified acceptance)</strong>, ruling out both enthusiasm and dismissal.',
        'يعترف الكاتب بفائدة الشهادات المصغرة في فرز المبتدئين لكنه يقيّد استخدامها في المناصب العليا، وهو ما يطابق <strong>التحفظ المتزن والقبول المشروط</strong> تماماً.'],
      ['Worked Example 5.3 — Identifying Paragraph Function ("In Order To")', 'مثال محلول ٥.٣ — تحديد غرض ذكر حالة تطبيقية في النص',
        '<div class="cs-en-quote" dir="ltr" lang="en">Biologists note that desert beetles harvest fog using alternating hydrophobic and hydrophilic wing bumps. Materials engineers later replicated this micro-pattern onto mesh nets that yielded 40% more potable water than smooth nylon nets in coastal Peru.</div>Why does the author mention the Peruvian mesh nets?',
        'في الفقرة التالية: <div class="cs-en-quote" dir="ltr" lang="en">Biologists note that desert beetles harvest fog using alternating hydrophobic and hydrophilic wing bumps. Materials engineers later replicated this micro-pattern onto mesh nets that yielded 40% more potable water than smooth nylon nets in coastal Peru.</div> لماذا أورد الكاتب شبكات الساحل البيروفي؟',
        'Ask what claim precedes it: biological wing micro-patterns harvest fog effectively. The Peruvian nets are cited <strong>to provide a practical engineering application demonstrating the utility of the beetle mechanism</strong>.',
        'استُشهد بالشبكات مباشرة بعد وصف الآلية الحيوية لدى الخنفساء <strong>لتقديم تطبيق هندسي عملي يبرهن جدوى محاكاة تلك الآلية الطبيعية</strong>.'],
      ['Worked Example 5.4 — Passage Organization Blueprint', 'مثال محلول ٥.٤ — مطابقة مخطط تنظيم النص فقرة بفقرة',
        '<div class="cs-en-quote" dir="ltr" lang="en">P1: Art conservators long used harsh solvents to strip darkened varnish from Renaissance panels. P2: Spectroscopy later revealed those solvents stripped delicate glaze pigments alongside varnish. P3: Consequently, museum labs adopted laser-ablation cleaning coupled with real-time fluorescence sensors.</div>Write the abstract structural blueprint.',
        'لخّص المخطط التنظيمي التجريدي للفقرات الثلاث: <div class="cs-en-quote" dir="ltr" lang="en">P1: Art conservators long used harsh solvents to strip darkened varnish from Renaissance panels. P2: Spectroscopy later revealed those solvents stripped delicate glaze pigments alongside varnish. P3: Consequently, museum labs adopted laser-ablation cleaning coupled with real-time fluorescence sensors.</div>',
        'Blueprint: <strong>A longstanding conservation practice is described (P1), diagnostic evidence exposing an unintended flaw in that practice is presented (P2), and a safer replacement technique is introduced (P3).</strong>',
        'المخطط التجريدي هو: <strong>وصف ممارسة تقليدية سائدة، ثم عرض دليل تشخيصي يكشف ضررها الجانبي، ثم تقديم تقنية بديلة أكثر أماناً</strong>.'],
      ['Worked Example 5.5 — Catching a Misattributed Viewpoint Trap', 'مثال محلول ٥.٥ — تجنّب نسبة رأي الخصوم إلى الكاتب',
        '<div class="cs-en-quote" dir="ltr" lang="en">Proponents of strict urban growth boundaries assert that limiting outward sprawl preserves farmland automatically. Yet empirical price data show strict boundaries without multi-family upzoning simply push commuters across regional borders, consuming more rural land overall.</div>Would the author endorse the "automatic preservation" claim?',
        'في النص التالي: <div class="cs-en-quote" dir="ltr" lang="en">Proponents of strict urban growth boundaries assert that limiting outward sprawl preserves farmland automatically. Yet empirical price data show strict boundaries without multi-family upzoning simply push commuters across regional borders, consuming more rural land overall.</div> هل يتبنى الكاتب دعوى الحفظ التلقائي للأراضي؟',
        '<strong>No</strong>—"Proponents... assert" attributes automatic preservation to another group, and "Yet empirical price data show..." explicitly undercuts it. Trap choices quote "preserves farmland automatically" as the author’s conclusion.',
        '<strong>لا</strong>؛ فقد نُسب هذا الزعم إلى «المؤيدين» ثم نقضته بيانات الأسعار في الجملة الثانية؛ لذا فإن اختيار تلك العبارة كرأي للكاتب يمثل فخ الخلط المرجعي.'],
    ],
    practiceProblems: [
      ['Practice 5.1: A passage has three paragraphs: P1 introduces an archaeological puzzle, P2 rejects the standard migration theory, and P3 proposes an indigenous trade network. Which verb best opens the Main Idea?', 'تمرين ٥.١: يتكون نص من ٣ فقرات: تعرض الأولى لغزاً أثرياً، وتفند الثانية نظرية الهجرة الشائعة، وتقترح الثالثة شبكة تجارة محلية. ما الفعل الأنسب لبدء عبارة الفكرة الرئيسية؟',
        'Look for a pairing verb such as <strong>"challenge a prevailing explanation for a phenomenon and advance an alternative hypothesis"</strong>—not merely "summarize migration history".',
        'ابحث عن صيغة تجمع شقّي النص مثل: <strong>«تفنيد تفسير سائد لظاهرة وطرح فرضية بديلة لها»</strong> دون الاكتفاء بوصف نظرية الهجرة وحدها.',
        [['Combine P2 rejection + P3 new proposal.', 'ادمج نقض الفقرة الثانية وطرح الفقرة الثالثة.'], ['Avoid descriptive-only verbs like "chronicle".', 'تجنب الأفعال السردية التي تتجاهل التعارض.'], ['Ensure the archaeological puzzle stays central.', 'تأكد من شمول الإشكالية الأثرية في الوصف.']]],
      ['Practice 5.2: Why should an RC reader treat "Admittedly" and "Granted" differently from "Furthermore" during the first pass?', 'تمرين ٥.٢: لماذا يعامل القارئ أدوات الاستدراك والتسليم بمعزل عن أدوات الإضافة في القراءة الأولى؟',
        '"Furthermore" extends support in the same direction; "Admittedly / Granted" introduces a concession that precedes a critical pivot ("However / Yet") reflecting the author’s true thesis.',
        'لأن أدوات الإضافة تواصل الدعم في الاتجاه نفسه، بينما تمهّد أدوات التسليم المؤقت لتحول عكسي يعبر بعده الكاتب عن موقفه الفعلي.',
        [['Group directional vs concessive transitions.', 'ميّز بين أدوات الاسترسال وأدوات الاستدراك.'], ['Expect a pivot immediately after a concession.', 'توقع انعطافة نقدية بعد جملة التسليم.'], ['Protect mental energy by flagging pivots.', 'علّم نقاط الانعطاف لسرعة الرجوع.']]],
      ['Practice 5.3: If Paragraph 2 states "Even though Smith’s 1998 study found high turnover, its sample excluded unionized plants," what is the author’s attitude toward Smith’s finding?', 'تمرين ٥.٣: إذا ذكرت الفقرة أن دراسة باحث سابق رصدت دوراناً وظيفياً عالياً لكنها استثنت المصانع النقابية، فما موقف الكاتب من نتائج تلك الدراسة؟',
        '<strong>Skeptical / Critical of its generalizability</strong> due to a methodological sampling exclusion—never complete dismissal unless further disproved, nor endorsement.',
        '<strong>متحفظ أو ناقد لإمكانية تعميمها</strong> بسبب استبعاد فئة مهمة من العينة البحثية، مع التزام نبرة علمية غير متشنجة.',
        [['Identify the methodological criticism ("excluded unionized plants").', 'لاحظ النقد الموجه لمنهجية العينة.'], ['Avoid extreme tone adjectives like "contemptuous".', 'تجنب الألفاظ الانفعالية المتطرفة.'], ['Select cautious critique / qualified skepticism.', 'اختر النقد المنهجي أو الشك الحذر.']]],
      ['Practice 5.4: A passage’s closing sentence reads: "Until longitudinal clinical data confirm these biomarker ratios, preventive dosing remains premature." What is the Primary Purpose constraint?', 'تمرين ٥.٤: إذا خُتم النص بعبارة مفادها أنه «إلى أن تؤكد البيانات السريرية الطويلة تلك المؤشرات يظل البدء بالعلاج الوقائي سابقاً لأوانه»، فما القيد على الغرض الرئيسي؟',
        'Eliminate any choice claiming the passage <strong>recommends immediate adoption</strong> or <strong>proves definitive efficacy</strong>; the author clearly maintains a cautious, provisional stance.',
        'استبعد أي بديل يزعم أن النص <strong>يدعو إلى التطبيق الفوري</strong> أو <strong>يثبت الفاعلية بشكل قاطع</strong>؛ لأن الخاتمة تثبت موقفاً تحفظياً مؤجلاً.',
        [['Read the final qualification ("remains premature").', 'انتبه للتحفظ الصريح في الخاتمة.'], ['Eliminate decisive advocacy options.', 'اسقط الخيارات القطعية المؤيدة للتطبيق.'], ['Preserve provisional caution in the thesis.', 'حافظ على نبرة التريث العلمي في الوصف.']]],
      ['Practice 5.5: Why does spending 30 seconds on an RC passage rarely save time overall?', 'تمرين ٥.٥: لماذا نادراً ما يوفّر التهام النص القرائي في ٣٠ ثانية وقتاً حقيقياً في المحصلة؟',
        'A 30-second skim loses paragraph boundaries and author stance, forcing repeated 45-second blind searches on every single attached question—netting slower total time and lower accuracy.',
        'لأن القراءة الخاطفة تُفقدك حدود الأفكار وموقف الكاتب، مما يضطرك لإعادة البحث العشوائي مع كل سؤال تالٍ فتخسر وقتاً أطول ودقة أقل.',
        [['Compare single structured read vs 4 repeated re-reads.', 'قارن قراءة منظمة واحدة بأربع إعاداة متفرقة.'], ['Account for multi-question cluster reuse.', 'تذكّر ارتباط ٣ إلى ٤ أسئلة بالنص نفسه.'], ['Value mental paragraph indexing.', 'قدّر أهمية فهرسة الفقرات ذهنياً.']]],
      ['Practice 5.6: Distinguish "Primary Purpose" from "Passage Title" prompts.', 'تمرين ٥.٦: ما الفارق العملي بين سؤال الغرض الرئيسي وسؤال عنوان النص؟',
        'A <strong>Primary Purpose</strong> choice is framed as an action clause ("To evaluate...", "To contrast..."); a <strong>Best Title</strong> captures the exact central tension concisely as a noun phrase covering the whole passage without over-generalizing.',
        'يركز <strong>الغرض الرئيسي</strong> على فعل الكاتب ومهمته الحجاجية («تقييم...» أو «المقارنة بين...»)، بينما يصوغ <strong>العنوان الأنسب</strong> المحور المركزي الجامع للنص في عبارة اسمية مركّزة دون تهويل.',
        [['Notice verb-driven vs noun-driven choices.', 'لاحظ صياغة الأفعال مقابل الصياغة الاسمية.'], ['Require full-passage scope in both.', 'اشترط شمولية النص كله في كليهما.'], ['Verify exact thematic tension.', 'تأكد من إبراز نقطة الشد الفكرية في العنوان.']]],
    ],
    seeAlso: [
      { label: 'RC — Inference & Evidence', chapterId: 'gmatvr-rc-inference-detail', trackId: 'gmatvr' },
      { label: 'RC — Business, Science & Data Claims', chapterId: 'gmatvr-rc-business-science', trackId: 'gmatvr' },
      { label: 'CR — Structure & Boldface', chapterId: 'gmatvr-cr-structure-boldface', trackId: 'gmatvr' },
    ],
  },

  {
    id: 'gmatvr-rc-inference-detail',
    num: '6',
    titleEn: 'Reading Comprehension — Specific Detail, Inference & Comparative Viewpoints',
    titleAr: 'الفهم القرائي — التفاصيل الدقيقة والاستنتاج والمقارنة بين وجهات النظر',
    railEn: '6. RC: Inference & Evidence',
    railAr: '٦. التفاصيل والاستنتاج والمقارنة',
    category: 'Reading Comprehension · Micro Precision',
    weight: '~12% of VR · No Calc',
    topics: ['Line-Verified Paraphrase', 'Textual Qualification Traps', 'RC Inference Bounds', 'Comparative Viewpoint Grid'],
    domains: ['RC — Inference & Evidence'],
    texts: [
      b(
        '<p><strong>Evidence Verification on Specific-Detail Items:</strong> Detail prompts ("According to the passage...") never reward fuzzy memory. Locate the exact sentence via your Passage Map, read one sentence <em>above and below</em> for qualifiers (<em>except, primarily, only under</em>), and match a crisp <strong>synonym paraphrase</strong> rather than word-for-word recycled phrasing welded onto an altered fact.</p>',
        '<p><strong>التحقق النصي في أسئلة التفاصيل الصريحة:</strong> لا تعتمد أبداً على الذاكرة التقريبية في الأسئلة المباشرة؛ عد إلى موضع الفكرة عبر خريطة الفقرات واقرأ الجملة وما يسبقها ويتلوها للتحقق من القيود والشروط، ثم اختر إعادة صياغة دقيقة للمعنى لا مجرد تطابق كلمات مبعثرة أُلصقت بحكم خاطئ.</p>'
      ),
      b(
        '<p><strong>Disciplined RC Inference vs. Speculation:</strong> When GMAT asks <em>"It can be inferred from the passage..."</em> or <em>"The author suggests..."</em>, the right option stays within one deductive step of the text—often inverting a contrast (if A succeeded only after B changed, earlier failures lacked B) or combining two facts across adjacent sentences. Reject plausible-sounding predictions about <em>future policies, absolute extremes, or unrelated eras</em>.</p>',
        '<p><strong>انضباط الاستنتاج النصي مقابل التخمين الخارجي:</strong> عندما يسأل الاختبار عما يمكن استنتاجه أو ما يلمّح إليه الكاتب، تبقى الإجابة الصحيحة على مسافة خطوة منطقية واحدة من النص، مثل عكس مقارنة زمنية أو الربط بين جملتين متجاورتين، مع استبعاد التنبؤات المستقبلية والأحكام المطلقة غير المقيدة.</p>'
      ),
      b(
        '<p><strong>Comparative Viewpoints ("Both Scholars Would Agree / Disagree"):</strong> Passages contrasting Researcher X and Researcher Y test three zones: what <em>X holds alone</em>, what <em>Y holds alone</em>, and the <em>shared premise both implicitly accept</em>. Build a two-column contrast tally in 10 seconds so you never credit Researcher Y with a concession made solely by X.</p>',
        '<p><strong>تحليل تعدد وجهات النظر في النص الواحد:</strong> عند مقارنة باحثين أو مدرستين فكريتين داخل النص، تنقسم المواقف إلى ما ينفرد به الأول، وما ينفرد به الثاني، وما يتفقان عليه ضمناً بوصفه نقطة انطلاق مشتركة؛ فدوّن هذا الفرز السريع لتفادي نسبة موقف أحد الطرفين إلى الطرف الآخر.</p>'
      ),
    ],
    callouts: {
      def: [
        '● Core Rule: Two-Word Match Red Flag on Detail Traps',
        '● القاعدة الأساسية: احذر فخ "تشابه الكلمات مع تحريف العلاقة"',
        '<p>Distractors routinely lift rare vocabulary verbatim from Paragraph 2 while reversing the subject/object or flipping <em>"more efficient"</em> to <em>"less costly"</em>. Always verify the logical relationship, not just the noun matches.</p>',
        '<p>كثيراً ما تنسخ البدائل الخاطئة مصطلحات نادرة حرفياً من النص مع قلب الفاعل والمفعول أو تحويل «أعلى كفاءة» إلى «أقل تكلفة»؛ لذا طابق العلاقة المنطقية نفسها لا الكلمات المفردة.</p>',
      ],
      thm: [
        '📐 Contrast-Inversion Theorem for RC Inference',
        '📐 قاعدة عكس التباين الزمني والمقارن في الاستنتاج',
        '<p>Whenever a text states <em>"Unlike 19th-century foundries, modern electric-arc furnaces can profitably recycle scrap steel of mixed alloys,"</em> you may strictly infer that 19th-century foundries could <strong>not</strong> profitably recycle mixed-alloy scrap steel—an effortless 100%-valid RC inference.</p>',
        '<p>متى نصّت الجملة على تباين صريح مثل «بخلاف مصاهر القرن التاسع عشر تستطيع الأفران الحديثة تدوير الخردة المختلطة بربحية»، جاز استنتاج عجز المصاهر القديمة عن ذلك بيقين تام دون أي تكلف.</p>',
      ],
      tip: [
        '💡 Eliminate Out-of-Scope Modifiers ("Always", "Exclusively", "First")',
        '💡 استبعد ألفاظ التطرف الحصرية ما لم يثبتها النص',
        '<p>In RC Inference choices, inspect every modifier: words like <em>"solely responsible"</em>, <em>"impossible"</em>, or <em>"superior to all alternatives"</em> invalidate an otherwise sensible statement whenever the text uses soft words like <em>"often"</em> or <em>"primarily"</em>.</p>',
        '<p>افحص القيود الكمية داخل كل بديل: فألفاظ مثل «حصرياً» أو «مستحيل» أو «يتفوق على جميع البدائل» تسقط البديل غالباً إذا استعمل النص تعبيرات مرنة مثل «غالباً» أو «بصورة رئيسية».</p>',
      ],
      warn: [
        '⚠️ Agree/Disagree Confusion Across Dual Viewpoints',
        '⚠️ فخ الخلط بين نقاط الاتفاق والاختلاف في الآراء المتعددة',
        '<p>If Scientist A blames ocean acidification on runoff and Scientist B blames deep-current shifts, both likely <em>agree</em> acidification is occurring, while differing strictly on its <em>primary cause</em>. Do not pick a causal option when asked what both agree on!</p>',
        '<p>إذا عزا باحث تحمّض المحيطات إلى الجريان السطحي وعزاه آخر إلى تغير التيارات العميقة، فهما يتفقان على وقوع الظاهرة نفسها ويختلفان على السبب؛ فلا تختر سبباً لأحدهما عند السؤال عن موضع اتفاقهما.</p>',
      ],
      pf: [
        '◆ Proof Sketch: Why EXCEPT Questions Require Four True Eliminations',
        '◆ لمحة برهانية: منهجية الإقصاء في أسئلة «ما عدا»',
        '<p>On "All of the following EXCEPT" items, confirm four statements explicitly in the text (crossing each off sequentially) rather than jumping at an unfamiliar option that might actually be a clever paraphrase of line 18.</p>',
        '<p>في أسئلة «كل ما يلي صحيح ما عدا»، تحقق من ثبوت أربع عبارات فعلياً داخل النص واشطبها تباعاً بدل التسرع في اختيار عبارة تبدو غريبة مع أنها مجرد إعادة صياغة ذكية لسطر في النص.</p>',
      ],
    },
    fig1: {
      type: 'bars',
      title: 'Why Candidates Miss GMAT Focus RC Inference Items',
      xlabel: 'Distractor Error Type',
      ylabel: 'Error Share (%)',
      bars: [
        { label: 'Outside Info', value: 36, highlight: true },
        { label: 'Too Extreme', value: 28 },
        { label: 'Wrong Group', value: 22 },
        { label: 'Flipped Cause', value: 14 },
      ],
    },
    fig1CapEn: 'Bringing in outside assumptions and falling for extreme modifiers trigger nearly two-thirds of RC Inference errors.',
    fig1CapAr: 'إقحام معلومات خارجية والانخداع بألفاظ التعميم المتطرفة يسببان نحو ثلثي أخطاء الاستنتاج في الفهم القرائي.',
    fig2: {
      type: 'venn',
      title: 'Comparative Scholars: Shared Baseline vs. Contested Claims',
      leftLabel: 'Scholar X Only',
      rightLabel: 'Scholar Y Only',
      leftOnly: 'Mechanism A',
      both: 'Shared Premise',
      rightOnly: 'Mechanism B',
    },
    fig2CapEn: 'Dual-viewpoint questions map cleanly to the left-only, intersection, and right-only zones of a two-circle comparison.',
    fig2CapAr: 'تتوزع أسئلة مقارنة الباحثين بوضوح بين ما ينفرد به كل طرف ومساحة الاتفاق المشترك بينهما.',
    explorer: makeExp(
      'gmatvrRcInfCanvas',
      '⊙ Explorer · RC Evidence Paraphrase & Modifier Strictness Lab',
      '⊙ مستكشف · فاحص دقة الاستنتاج وحدود القيود النصية',
      'Interactive GMAT RC evidence verification and modifier calibration explorer',
      'مستكشف تفاعلي لاختبار حدود الاستنتاج النصي ومنع إقحام الإطلاق أو النطاق الخارجي',
      'RC textual certainty level vs candidate choice scope audit',
      'جدول مقارنة درجة التقييد في النص والبديل المرشح',
      'Verification Check', 'فحص التحقق النصي', 'Inference Validity', 'صلاحية الاستنتاج',
      [
        ctrlSlider('gmatvrRcInfTextMod', 'Textual Qualification <b>\\(m_T =\\)</b>', 'قيد النص الأصلي <b>\\(m_T =\\)</b>', 1, 3, 2, 1, 'gmatvrRcInfTextModV', 'Often / Many', '1 = Some/Occasionally, 2 = Often/Many, 3 = Virtually All/Always', '١ = أحياناً، ٢ = غالباً/كثيراً، ٣ = جميعها تقريباً'),
        ctrlSlider('gmatvrRcInfChoiceMod', 'Choice Strength <b>\\(m_C =\\)</b>', 'قوة البديل المرشح <b>\\(m_C =\\)</b>', 1, 3, 3, 1, 'gmatvrRcInfChoiceModV', 'All / Never', '1 = May/Can, 2 = Often/Likely, 3 = All/Always/Solely', '١ = قد/يمكن، ٢ = غالباً، ٣ = دائماً/حصرياً'),
      ],
      [
        { id: 'gmatvrRcInfLeak', label: b('Certainty Inflation', 'تضخم الجزم المنطقي'), colorClass: 'indigo', value: 'Overstated (+1 tier)' },
        { id: 'gmatvrRcInfStatus', label: b('Deductive Verdict', 'الحكم الاستدلالي'), colorClass: 'amber', value: 'Trap — Too Extreme' },
        { id: 'gmatvrRcInfFix', label: b('Safe Modifier Match', 'القيد الآمن المطلوب'), value: 'Must not exceed text' },
      ],
      'A valid inference never upgrades textual certainty: "some" never entails "most", and "frequently" never entails "always".',
      'الاستنتاج الصحيح لا يرفع درجة اليقين الواردة في النص: «بعض» لا يُنتج «أغلب»، و«غالباً» لا يبرر «دائماً».'
    ),
    tableCapEn: 'RC Distractor Anatomy & Verification Checklist',
    tableCapAr: 'تشريح البدائل المضللة في الفهم القرائي وقائمة التحقق',
    tableHeaders: [['Distractor Category', 'فئة البديل المضلل'], ['Typical Disguise', 'شكل التمويه المعتاد'], ['Diagnostic Test', 'اختبار الكشف'], ['Action', 'القرار']],
    tableRows: [
      [['Word-Salad Echo', 'صدى الكلمات الحرفية'], ['Exact nouns from passage + scrambled verb', 'نسخ مصطلحات النص مع قلب الفعل أو الفاعل'], ['Re-read exact target sentence direction', 'راجع اتجاه الفعل في الجملة المستهدفة'], ['Eliminate distortion', 'استبعد التحريف']],
      [['Scope Extrapolation', 'توسيع النطاق زمنياً أو جغرافياً'], ['Extends 1890s Chicago data to "modern cities"', 'تعميم بيانات حقبة أو مدينة على سائر المدن'], ['Verify boundary nouns in choice vs text', 'طابق حدود المكان والزمان في البديل والنص'], ['Eliminate out-of-scope', 'استبعد الخارج عن النطاق']],
      [['Extreme Modifier Jump', 'قفزة التطرف اللفظي'], ['Turns "primary factor" into "only cause"', 'تحويل «عامل رئيسي» إلى «السبب الوحيد»'], ['Compare quantifiers/modals side by side', 'قارن المحددات والأدوات الكمية بدقة'], ['Eliminate exaggeration', 'استبعد المبالغة']],
      [['Wrong Scholar Attribution', 'خطأ نسبة الرأي'], ['Assigns Old Consensus trait to New Model', 'نسبة رأي قديم إلى الباحث الأحدث أو العكس'], ['Check viewpoint column on Passage Map', 'تحقّق من عمود الموقف في خريطة النص'], ['Eliminate attribution swap', 'استبعد الخلط المرجعي']],
    ],
    cardsHeading: 'RC Inference & Evidence — Flashcards',
    cards: [
      ['1-Sentence Buffer Rule', 'قاعدة الجملتين المحيطتين', 'Always inspect one sentence before and after a line keyword so embedded exceptions ("however") are caught.', 'اقرأ دائماً جملة قبل موضع الدليل وجملة بعده لئلا يفوتك استثناء أو استدراك يغيّر الحكم.'],
      ['Paraphrase Over Verbatim', 'إعادة الصياغة أولى من النسخ', 'Right answers reword ideas cleanly using synonyms; verbatim buzzword clones frequently distort facts.', 'الإجابة الصحيحة تعيد صياغة الفكرة بمرادفات دقيقة، بينما كثيراً ما يخبئ النسخ الحرفي تحريفاً في المعنى.'],
      ['Contrast-Flip Inference', 'استنتاج عكس التباين', 'Stating "unlike Process A, Process B avoids corrosion" directly proves Process A suffered corrosion.', 'ذكر أن العملية ب تتجنب التآكل «بخلاف العملية أ» يثبت مباشرة معاناة العملية أ من التآكل.'],
      ['Shared Premise Locator', 'موضع الاتفاق الضمني', 'Disagreeing scholars still share baseline agreement on the phenomenon both seek to explain.', 'الباحثان المختلفان في تفسير الظاهرة يلتقيان غالباً في الإقرار بوجود الظاهرة نفسها وأثرها الأساسي.'],
      ['EXCEPT Discipline', 'انضباط أسئلة الاستثناء', 'Confirm 4 choices explicitly with line locations; the remaining choice (unsupported/contradicted) is key.', 'أثبت أربع عبارات من النص صراحة ثم اختر الباقية غير المدعومة أو المخالفة للنص.'],
      ['Zero External Trivia', 'منع المعلومات الخارجية', 'Even if an option states a true textbook fact outside the text, reject it when unmentioned in the passage.', 'حتى لو كانت العبارة صحيحة علمياً في الواقع، تُرفض تماماً ما لم يرد ما يثبتها داخل النص نفسه.'],
    ],
    workedExamples: [
      ['Worked Example 6.1 — Strict Contrast Inference ("Unlike...")', 'مثال محلول ٦.١ — الاستنتاج المباشر من صيغة التباين',
        '<div class="cs-en-quote" dir="ltr" lang="en">Whereas traditional wet-etching requires toxic hydrofluoric baths that limit wafer recyclability, dry plasma etching removes oxide layers cleanly without acid residue.</div>What can be strictly inferred about traditional wet-etching?',
        'في الاقتباس التقني: <div class="cs-en-quote" dir="ltr" lang="en">Whereas traditional wet-etching requires toxic hydrofluoric baths that limit wafer recyclability, dry plasma etching removes oxide layers cleanly without acid residue.</div> ما الذي يُستنتج بيقين عن النقش الرطب التقليدي؟',
        'Because dry plasma etching avoids acid residue <em>whereas</em> wet-etching relies on hydrofluoric acid that limits recyclability, you can strictly infer that <strong>wet-etching leaves chemical constraints that make wafer recycling harder than dry plasma etching does</strong>.',
        'بما أن النقش الجاف يزيل الطبقات دون بقايا حمضية بخلاف النقش الرطب الذي يحد من التدوير، يُستنتج يقيناً أن <strong>إعادة تدوير الرقائق أقل يسرًا في النقش الرطب مقارنة بالنقش الجاف</strong>.'],
      ['Worked Example 6.2 — Dodging an Attribution Swap Between Two Economists', 'مثال محلول ٦.٢ — تفادي خلط المواقف بين باحثين اقتصاديين',
        '<div class="cs-en-quote" dir="ltr" lang="en">Morales argues that central-bank rate hikes cool housing prices primarily through mortgage demand. Conversely, Patel contends that construction material supply bottlenecks dominate regional home pricing, while acknowledging that rate hikes slow speculative flipping.</div>Which statement would Patel endorse, and which applies only to Morales?',
        'في النص المقارن: <div class="cs-en-quote" dir="ltr" lang="en">Morales argues that central-bank rate hikes cool housing prices primarily through mortgage demand. Conversely, Patel contends that construction material supply bottlenecks dominate regional home pricing, while acknowledging that rate hikes slow speculative flipping.</div> ما الموقف المشترك وما الذي يخص أحد الباحثين فقط؟',
        '<strong>Morales alone</strong> makes mortgage demand via rate hikes the <em>primary</em> driver. <strong>Patel</strong> makes supply bottlenecks primary—yet <em>acknowledges</em> rate hikes slow speculative flipping, illustrating the danger of mislabeling Patel as dismissing all effects of rate hikes.',
        'ينفرد موراليس بجعل الفائدة والطلب العقاري المحرك الرئيسي، بينما يرى باتيل اختناقات التوريد عاملاً مهيمناً مع إقراره بأثر الفائدة في إبطاء المضاربة؛ فلا يجوز وصف باتيل بإنكار أي أثر للفائدة.'],
      ['Worked Example 6.3 — Checking Detail Qualifiers Across Adjacent Sentences', 'مثال محلول ٦.٣ — التقاط قيد مهم في الجملة التالية',
        '<div class="cs-en-quote" dir="ltr" lang="en">Early geothermal wells tapped shallow volcanic aquifers at high thermodynamic efficiency. However, these high-yield zones exist along less than 4% of continental coastlines, capping direct global deployment unless enhanced deep-drilling becomes affordable.</div>Evaluate the detail claim: "Geothermal energy currently achieves broad continental deployment without cost barriers."',
        'في الفقرة: <div class="cs-en-quote" dir="ltr" lang="en">Early geothermal wells tapped shallow volcanic aquifers at high thermodynamic efficiency. However, these high-yield zones exist along less than 4% of continental coastlines, capping direct global deployment unless enhanced deep-drilling becomes affordable.</div> افحص الزعم بأن الطاقة الحرارية تحقق انتشاراً قارياً واسعاً حالياً بلا عوائق تكلفة.',
        'False: Sentence 1 sounds positive, but Sentence 2 adds the "However" geographic cap (< 4% of coastlines) and economic prerequisite ("unless enhanced deep-drilling becomes affordable"). Always read past the period!',
        'العبارة خاطئة؛ إذ تقيّد الجملة الثانية هذه المناطق بأقل من ٤٪ من السواحل وتربط التوسع بتحقيق جدوى اقتصادية للحفر العميق.'],
      ['Worked Example 6.4 — Executing a 4-Elimination EXCEPT Audit', 'مثال محلول ٦.٤ — تدقيق سؤال «ما عدا» بإثبات ٤ خيارات',
        '<div class="cs-en-quote" dir="ltr" lang="en">Deep-sea hydrothermal vents sustain tubeworm colonies via chemosynthetic bacteria oxidizing hydrogen sulfide rather than sunlight-driven photosynthesis, tolerating pressures above 250 atmospheres and temperatures exceeding 60°C at chimney interfaces.</div>Suppose choices mention: (1) Zero sunlight required, (2) Sulfide-oxidizing bacteria, (3) Survival >250 atm, (4) Dependence on migratory ocean algae. Identify the EXCEPT key.',
        'في وصف كائنات الفوهات الحرارية العميقة: <div class="cs-en-quote" dir="ltr" lang="en">Deep-sea hydrothermal vents sustain tubeworm colonies via chemosynthetic bacteria oxidizing hydrogen sulfide rather than sunlight-driven photosynthesis, tolerating pressures above 250 atmospheres and temperatures exceeding 60°C at chimney interfaces.</div> ما العنصر غير المؤيد نصياً بين استغنائها عن ضوء الشمس، وبكتيريا الكبريتيد، وتحمل ٢٥٠ ضغطاً جوياً، والاعتماد على الطحالب العابرة؟',
        '(1), (2), and (3) match the text verbatim/synonymously. Only <strong>(4) migratory ocean algae</strong> contradicts "rather than sunlight-driven photosynthesis" and is completely unsupported.',
        'العناصر الثلاثة الأولى مثبتة نصياً بوضوح، أما <strong>الاعتماد على الطحالب البحرية</strong> فغير مذكور ويتعارض مع الاعتماد على التمثيل الكيميائي لا الضوئي.'],
      ['Worked Example 6.5 — Valid Quantitative Inference From Soft Bounds', 'مثال محلول ٦.٥ — استنتاج كمي منضبط من قيود جزئية',
        '<div class="cs-en-quote" dir="ltr" lang="en">Among the 12 regional rail corridors modernized before 2020, 9 experienced ridership growth above 15%, yet only 4 lowered per-passenger subsidy costs within two years.</div>What follows necessarily about the 9 corridors with >15% ridership growth?',
        'في المعطى الإحصائي: <div class="cs-en-quote" dir="ltr" lang="en">Among the 12 regional rail corridors modernized before 2020, 9 experienced ridership growth above 15%, yet only 4 lowered per-passenger subsidy costs within two years.</div> ما الاستنتاج الحتمي حول الممرات التسعة التي نما ركابها؟',
        'Even if all 4 subsidy-lowering corridors belonged to those 9 high-growth lines, at least \\(9 - 4 = \\mathbf{5}\\) corridors (more than half of the 9!) experienced >15% ridership growth <strong>without lowering per-passenger subsidy costs within two years</strong>.',
        'حتى لو وقعت الممرات الأربعة الخافضة للدعم جميعها ضمن الممرات التسعة النامية، يبقى <strong>٥ ممرات على الأقل</strong> زاد ركابها بأكثر من ١٥٪ دون أن ينخفض دعمها لكل راكب خلال عامين.'],
    ],
    practiceProblems: [
      ['Practice 6.1: <div class="cs-en-quote" dir="ltr" lang="en">Most commercial orchards in Region D switched to drip irrigation by 2015, cutting water draw 25%; however, a minority of hillside growers kept overhead sprinklers to guard blooms against spring frost.</div>Can you infer that drip irrigation cannot prevent spring frost damage?', 'تمرين ٦.١: <div class="cs-en-quote" dir="ltr" lang="en">Most commercial orchards in Region D switched to drip irrigation by 2015, cutting water draw 25%; however, a minority of hillside growers kept overhead sprinklers to guard blooms against spring frost.</div> هل يُستنتج حتمياً عجز الري بالتنقيط عن حماية الأزهار من الصقيع؟',
        'Be careful: we can infer <em>hillside growers relied on sprinklers for frost protection</em> (and that not all Region D orchards use drip), whereas "cannot ever prevent frost" may over-generalize—though drip does not spray water over blossoms.',
        'تنص الجملة على اعتماد مزارعي المنحدرات على الرشاشات العلوية للحماية من الصقيع وعلى عدم تحول كل البساتين للتنقيط، مع الحذر من إطلاق حكم استحالة غير منصوص عليه حرفياً.',
        [['Check exact reason hillside growers kept sprinklers.', 'لاحظ سبب احتفاظ مزارعي المنحدرات بالرشاشات.'], ['Notice "a minority... kept".', 'انتبه لوجود أقلية احتفظت بالنظام القديم.'], ['Separate grower intent from absolute physical impossibility.', 'ميّز بين غرض المزارعين وحكم الاستحالة المطلق.']]],
      ['Practice 6.2: If two scholars disagree on <em>why</em> Renaissance banking shifted from Florence to Antwerp, what kind of statement fits "Both scholars would likely agree that..."?', 'تمرين ٦.٢: إذا اختلف مؤرخان في سبب انتقال مركز الصيرفة من فلورنسا إلى أنتويرب، فأي نوع من العبارات يناسب سؤال «يتفق الباحثان غالباً على...»؟',
        'A baseline factual claim neither disputes—namely, that <strong>Renaissance banking activity indeed shifted its major center from Florence to Antwerp</strong> (the shared starting premise).',
        'عبارة تصف الظاهرة الأساسية التي يسلّم بها الطرفان قبل الخلاف السببي، وهي <strong>حدوث انتقال فعلي لمركز الصيرفة من فلورنسا إلى أنتويرب</strong>.',
        [['Identify the shared presupposition behind a "why" debate.', 'استخرج المقدمة المشتركة خلف أي خلاف على كلمة «لماذا».'], ['Avoid taking either scholar’s causal hypothesis.', 'تجنب الانحياز لتفسير أحد الباحثين فقط.'], ['Select the agreed baseline fact.', 'اختر الحقيقة التاريخية المتفق على وقوعها.']]],
      ['Practice 6.3: On a Detail question reading "According to the passage, why did Policy K fail in rural districts?", what is your #1 risk if you choose an answer mentioning Urban Districts?', 'تمرين ٦.٣: في سؤال تفصيل نصي يسأل عن سبب فشل السياسة في المناطق الريفية، ما الخطر الرئيسي عند اختيار بديل يناقش المدن الحضرية؟',
        '<strong>Wrong-subject swap:</strong> the passage may compare urban and rural conditions side by side; choosing an urban obstacle violates the exact stem constraint ("in rural districts").',
        '<strong>الخلط بين النطاقين الجغرافيين:</strong> قد يقارن النص بين الريف والحضر متجاوراً، فاختيار عائق حضري يخالف القيد الصريح في السؤال حول المناطق الريفية.',
        [['Verify geographical noun in question stem.', 'دقق في الاسم الجغرافي داخل جذع السؤال.'], ['Locate the rural sentence directly.', 'انتقل مباشرة إلى جملة المناطق الريفية.'], ['Reject mixed urban explanations.', 'استبعد الأسباب المخصصة للمدن.']]],
      ['Practice 6.4: Translate the inference check: "The passage mentions A, B, and C, so D (a real-world corollary not stated) must follow." True or False?', 'تمرين ٦.٤: افحص القاعدة التالية: «ما دام النص يذكر أ و ب و ج، فيجوز اختيار د بوصفه نتيجة واقعية معروفة حتى لو لم يشر النص إلى ربطها». صواب أم خطأ؟',
        '<strong>False</strong>—GMAT RC Inference strictly bans outside world knowledge unless directly forced by textual premises; real-world "common sense" extensions are top traps.',
        '<strong>خطأ</strong>؛ إذ يمنع اختبار GMAT استجلاب المعارف الخارجية غير المبرهنة نصياً، وتُعد الاستطرادات الواقعية خارج النص من أشهر المصائد.',
        [['Recall zero-outside-knowledge rule.', 'استحضر قاعدة الاقتصار على النص وحده.'], ['Require textual premises to force the inference.', 'اشترط إلزام المقدمات النصية بالنتيجة.'], ['Flag common-sense leaps as traps.', 'احكم على القفزات الخارجية بأنها فخاخ.']]],
      ['Practice 6.5: When 15 out of 20 tested alloys pass Heat Test 1 and 12 pass Moisture Test 2, what minimum number pass both tests?', 'تمرين ٦.٥: إذا اجتازت ١٥ سبيكة من أصل ٢٠ اختبار الحرارة واجتازت ١٢ سبيكة اختبار الرطوبة، فما الحد الأدنى من السبائك التي اجتازت الاختبارين معاً؟',
        'Minimum overlap is \\(15 + 12 - 20 = \\mathbf{7\\text{ alloys}}\\)—a classic must-be-true numerical inference embedded in engineering/science RC.',
        'الحد الأدنى المضمون هو \\(15 + 12 - 20 = \\mathbf{7}\\) سبائك على الأقل، وهو استنتاج كمي منضبط داخل نصوص العلوم.',
        [['Sum passing counts (15 + 12).', 'اجمع عددي الناجحين.'], ['Subtract total universe (20).', 'اطرح العدد الكلي للسبائك.'], ['State guaranteed minimum intersection.', 'استخرج الحد الأدنى للتقاطع.']]],
      ['Practice 6.6: Why is reading one sentence before and after a match crucial on detail questions?', 'تمرين ٦.٦: لماذا تفحص الجملة السابقة واللاحقة لموضع الكلمة المفتاحية عند حل أسئلة التفاصيل؟',
        'Crucial qualifications—such as <em>"Prior to 1980..."</em> in the sentence before or <em>"However, coastal stations differed..."</em> in the sentence after—frequently flip the truth value of an isolated quote.',
        'لأن قيوداً حاسمة مثل تحديد الحقبة الزمنية في الجملة السابقة أو الاستدراك في الجملة اللاحقة كثيراً ما تقلب صحة الحكم المستخلص من جملة معزولة.',
        [['Check preceding temporal/conditional framing.', 'افحص السياق الزمني والشرطي السابق.'], ['Check following "However/Except" pivots.', 'تحقق من وجود استدراك لاحق.'], ['Verify full contextual truth before answering.', 'تأكد من سياق المعنى الكامل قبل الحسم.']]],
    ],
    seeAlso: [
      { label: 'RC — Business, Science & Data Claims', chapterId: 'gmatvr-rc-business-science', trackId: 'gmatvr' },
      { label: 'RC — Main Idea & Structure', chapterId: 'gmatvr-rc-main-purpose', trackId: 'gmatvr' },
      { label: 'CR — Paradox, Flaws & Inference', chapterId: 'gmatvr-cr-paradox-flaws', trackId: 'gmatvr' },
    ],
  },

  {
    id: 'gmatvr-rc-business-science',
    num: '7',
    titleEn: 'Reading Comprehension — Business Cases, Scientific Methods & Data Claims',
    titleAr: 'الفهم القرائي — دراسات الأعمال والمنهج العلمي وتقويم المزاعم البيانية',
    railEn: '7. RC: Business, Science & Data',
    railAr: '٧. نصوص الأعمال والعلوم والبيانات',
    category: 'Reading Comprehension · Applied Analysis',
    weight: '~12% of VR · No Calc',
    topics: ['Strategy Case Synthesis', 'Experimental Controls & Confounds', 'Application & New Information', 'Evaluating Quantitative Text Claims'],
    domains: ['RC — Business, Science & Data Claims'],
    texts: [
      b(
        '<p><strong>Bridging RC and CR on "New Information" &amp; "Parallel Application" Items:</strong> Upper-tier RC passages regularly embed an empirical experiment, clinical assay, or corporate strategy hypothesis and then ask: <em>"Which new finding would most weaken the researchers’ hypothesis?"</em> or <em>"Which business practice best parallels the mechanism in Paragraph 3?"</em> Treat these identically to Critical Reasoning Strengthen/Weaken/Analogy items anchored inside the passage.</p>',
        '<p><strong>التقاء الفهم القرائي والاستدلال النقدي في أسئلة التطبيق والنقض:</strong> تطرح نصوص المستويات العليا تجربة مخبرية أو فرضية إدارية ثم تسأل أي معطى جديد يُضعف الفرضية أو أي حالة خارجية تماثل الآلية الموصوفة في الفقرة؛ وعندئذٍ تعامل معه تماماً بمنهج التقوية والتضعيف والقياس المنطقي المرتبط بفرضية النص نفسها.</p>'
      ),
      b(
        '<p><strong>Analyzing Experimental Design &amp; Business Trade-Offs:</strong> In natural-science passages, track four elements: <strong>(1) Hypothesis tested</strong>, <strong>(2) Proxy measurement used</strong> (e.g., tree rings for rainfall), <strong>(3) Control variable or confound</strong>, and <strong>(4) Scope limit</strong>. In business-case passages, track <strong>incentive misalignment, switching costs, cannibalization, and short-run vs. long-run margin effects</strong>.</p>',
        '<p><strong>تفكيك التجارب العلمية ومقايضات الأعمال:</strong> في نصوص العلوم الطبيعية تتبع أربعة أركان: <strong>الفرضية المختبرة</strong>، و<strong>مؤشر القياس غير المباشر</strong>، و<strong>المتغير الضابط أو المشوّش</strong>، و<strong>حدود التعميم</strong>. وفي نصوص إدارة الأعمال ركّز على <strong>تضارب الحوافز، وتكلفة التحول، وتآكل المبيعات المتبادل، والفارق بين الأجل القصير والطويل</strong>.</p>'
      ),
      b(
        '<p><strong>Spotting Quantitative &amp; Statistical Claims Embedded in Prose:</strong> Even without tables or calculators in Verbal Reasoning, passages cite ratios, rates of return, sample attrition, and baseline shifts (e.g., <em>"conversion rose from 2% to 4%, doubling percentage share while margin per order dipped 15%"</em>). Verify whether prose conclusions conflate relative % change with absolute % point gains, or overlook survivorship bias in firm studies.</p>',
        '<p><strong>تقويم الادعاءات الإحصائية المدمجة داخل النثر القرائي:</strong> رغم غياب الحاسبة عن القسم اللفظي، تتضمن النصوص نسب عوائد وتسرب عينات وتحولات في خط الأساس؛ لذلك افحص بدقة هل يخلط الاستنتاج بين التغير النسبي والنقاط المئوية، أو يتجاهل تحيز البقاء عند دراسة الشركات الناجحة فقط دون الشركات المنسحبة.</p>'
      ),
    ],
    callouts: {
      def: [
        '● Core Rule: Uncovering the Hidden Proxy Link in Science RC',
        '● القاعدة الأساسية: كشف حلقة القياس غير المباشر في النصوص العلمية',
        '<p>Paleoclimatology, archaeology, and biochemistry rely on <em>proxies</em> (isotope ratios, sediment pollen, enzyme markers). Any new finding showing that a third environmental factor independently alters the proxy undermines conclusions built on that proxy.</p>',
        '<p>تعتمد علوم المناخ القديم والآثار والكيمياء الحيوية على مؤشرات بديلة كالنظائر وحبوب اللقاح؛ لذا فإن أي دليل يكشف تأثر ذلك المؤشر بعامل بيئي ثالث يضعف الاستنتاج المبني عليه مباشرة.</p>',
      ],
      thm: [
        '📐 Survivorship & Attrition Bias Law in Business RC',
        '📐 قانون تحيز البقاء وتسرّب العينة في نصوص الأعمال',
        '<p>Evaluating corporate longevity or strategy profitability using <em>only surviving firms in Year 10</em> overstates returns whenever failed adopters exited the index before Year 10. Checking omitted failures immediately weakens survivorship-biased studies.</p>',
        '<p>تقييم نجاح استراتيجية إدارية بالنظر إلى الشركات الباقية في السوق فقط يضخّم العوائد المزعومة إذا كانت الشركات الفاشلة قد أُغلقت وخرجت من العينة مبكراً.</p>',
      ],
      tip: [
        '💡 Strip Nouns When Solving "Parallel Application" RC Stems',
        '💡 جرّد العلاقة من أسمائها عند حل أسئلة التطبيق الموازي',
        '<p>If a business paragraph describes <em>"cutting a complementary service price below cost to sell high-margin cartridges"</em>, strip the industry nouns into <em>"subsidize base unit -> monetize locked-in consumables"</em> and match an analogy sharing that exact economic engine.</p>',
        '<p>عند السؤال عن موقف تجاري يماثل آلية في النص مثل بيع الجهاز بسعر منخفض للربح من مستهلكاته، جرّد البنية إلى «تخفيض المنتج الأساسي مقابل تعظيم ربح الملحقات المتكررة» ثم اختر الحالة المماثلة اقتصادياً.</p>',
      ],
      warn: [
        '⚠️ Correlation Confusion Inside Historical & Management Cases',
        '⚠️ فخ تزامن الإجراءات الإدارية مع دورات السوق العامة',
        '<p>When a passage credits a new CEO’s reorganization for a 15% revenue rebound while ignoring an industry-wide demand recovery, new evidence showing competitors grew 18% without reorganizing destroys the CEO-credit thesis.</p>',
        '<p>إذا نسب نص تعافي المبيعات إلى إعادة الهيكلة متجاهلاً انتعاش السوق العام، فإن معطىً يثبت نمو المنافسين بنسبة أكبر دون إعادة هيكلة ينقض أطروحة الإدارة مباشرة.</p>',
      ],
      pf: [
        '◆ Proof Sketch: Why Relative % Lift Differs From Absolute Profit Gain',
        '◆ لمحة برهانية: الفارق بين نسبة النمو النسبية وصافي الربح الفعلي',
        '<p>Doubling conversion from \\(1\\%\\) to \\(2\\%\\) (+100% relative) while sacrificing \\(15\\%\\) of gross profit per unit on legacy customers can still reduce total profit if existing buyers claim the discount too—a recurring GMAT business-case pivot.</p>',
        '<p>مضاعفة نسبة التحويل من ١٪ إلى ٢٪ قد تخفض إجمالي الأرباح إذا تسببت في خصم ١٥٪ من هامش العميل القائم المستفيد من العرض نفسه، وهي مفارقة متكررة في نصوص الأعمال.</p>',
      ],
    },
    fig1: {
      type: 'grouped_bar',
      title: 'Business Case Study Trap: Surviving Sample vs. Full Cohort Return',
      categories: ['Year 1', 'Year 5', 'Year 10'],
      series: [
        { name: 'Survivors Only (%)', values: [12, 18, 24], color: 'var(--fig-indigo)' },
        { name: 'Full Starting Cohort (%)', values: [12, 7, 4], color: 'var(--fig-amber)' },
      ],
    },
    fig1CapEn: 'Ignoring failed firms that exited between Years 1 and 10 inflates perceived 10-year strategy returns sixfold (24% vs. 4%).',
    fig1CapAr: 'إغفال الشركات المتعثرة الخارجة من السوق يضخّم العائد المزعوم خلال ١٠ سنوات من ٤٪ إلى ٢٤٪.',
    fig2: {
      type: 'bars',
      title: 'Key Focus Points in High-Score Business & Science RC',
      xlabel: 'Analytical Lens',
      ylabel: 'Question Alignment (%)',
      bars: [
        { label: 'Proxy / Control', value: 34, highlight: true },
        { label: 'Trade-off / Cost', value: 28 },
        { label: 'Weaken Key', value: 22 },
        { label: 'Parallel App', value: 16 },
      ],
    },
    fig2CapEn: 'Experimental proxies/controls and business cost-benefit trade-offs anchor over 60% of high-level RC questions.',
    fig2CapAr: 'تستند أكثر من ٦٠٪ من أسئلة النصوص المتقدمة إلى فحص الضوابط التجريبية ومقايضات التكلفة والعائد.',
    explorer: makeExp(
      'gmatvrRcSciCanvas',
      '⊙ Explorer · Survivorship Bias & Experimental Control Simulator',
      '⊙ مستكشف · محاكي تحيز البقاء وضبط التجارب العلمية',
      'Interactive GMAT RC business survivorship bias and scientific proxy/control analyzer',
      'مستكشف تفاعلي لقياس أثر تسرّب العينة وتحيز البقاء في دراسات الأعمال والعلوم',
      'Cohort-adjusted return vs survivor-only sample bias readout',
      'جدول مقارنة عائد العينة الكاملة بعائد الشركات الصامدة فقط',
      'Study Design Parameter', 'معامل تصميم الدراسة', 'Reported vs True Metric', 'المؤشر المعلن مقابل الحقيقي',
      [
        ctrlSlider('gmatvrRcSciExit', 'Exited Firms Share (%) <b>\\(e =\\)</b>', 'نسبة الخروج والفشل (%) <b>\\(e =\\)</b>', 0, 70, 40, 10, 'gmatvrRcSciExitV', '40%', 'Share of failing firms dropped from long-run follow-up', 'نسبة الشركات التي خرجت من العينة قبل القياس النهائي'),
        ctrlSlider('gmatvrRcSciSurv', 'Survivor Return (%) <b>\\(r_S =\\)</b>', 'عائد الناجين (%) <b>\\(r_S =\\)</b>', 5, 30, 20, 5, 'gmatvrRcSciSurvV', '20%', 'Observed return among firms surviving the full period', 'العائد المسجل لدى الشركات الباقية حتى نهاية الدراسة'),
      ],
      [
        { id: 'gmatvrRcSciTrue', label: b('Cohort-Adjusted Return', 'العائد المعدّل لكل العينة'), colorClass: 'indigo', value: '12.0%' },
        { id: 'gmatvrRcSciGap', label: b('Bias Overstatement', 'مقدار التضخيم الإحصائي'), colorClass: 'amber', value: '+8.0 pts' },
        { id: 'gmatvrRcSciCrit', label: b('Key Methodological Flaw', 'الثغرة المنهجية'), value: 'Survivorship Bias' },
      ],
      'Whenever an RC business study omits failed or acquired exits, or a science assay lacks a control baseline, that omitted baseline weakens its core conclusion.',
      'متى أغفلت دراسة أعمال الشركات الخارجة من السوق أو افتقرت تجربة علمية إلى مجموعة ضابطة، شكّلت تلك الثغرة أقوى نقطة لإضعاف النتيجة.'
    ),
    tableCapEn: 'Business Case & Scientific Method RC Analytical Checklist',
    tableCapAr: 'قائمة التدقيق التحليلي لنصوص إدارة الأعمال والمنهج العلمي',
    tableHeaders: [['RC Passage Domain', 'مجال النص'], ['Primary Structural Component', 'العنصر البنيوي المحوري'], ['Classic Author Pivot', 'التحول النقدي الشائع'], ['High-Yield Question Focus', 'تركيز الأسئلة المتكرر']],
    tableRows: [
      [['Microbiology / Ecology', 'الأحياء والبيئة'], ['Chemical pathway or trophic mechanism', 'مسار حيوي أو آلية تفاعل'], ['Alternative enzyme or abiotic confound', 'مسار بديل أو مؤثر غير حيوي'], ['Weaken hypothesis / interpret control trial', 'إضعاف الفرضية وتفسير التجربة الضابطة']],
      [['Astronomy / Earth Science', 'الفلك وعلوم الأرض'], ['Proxy measurement (isotope, crater count)', 'مؤشر قياس غير مباشر'], ['Calibration drift or secondary process', 'انحراف المعايرة أو عملية ثانوية'], ['Verify assumption linking proxy to event', 'فحص افتراض ربط المؤشر بالحدث']],
      [['Pricing & Competitive Strategy', 'التسعير واستراتيجية المنافسة'], ['Market segmentation or cost-curve move', 'تجزئة السوق أو خفض التكلفة'], ['Cannibalization or rival retaliation', 'تآكل المبيعات أو رد فعل المنافسين'], ['Predict strategic failure or analog scenario', 'توقع إخفاق الخطة أو حالة موازية']],
      [['Organizational Behavior', 'السلوك التنظيمي'], ['Incentive scheme & observed KPI', 'نظام حوافز ومؤشر أداء'], ['Gaming metric at quality’s expense', 'استغلال المؤشر على حساب الجودة'], ['Identify unintended consequence / inference', 'استنتاج الأثر الجانبي غير المقصود']],
    ],
    cardsHeading: 'RC Business, Science & Data — Flashcards',
    cards: [
      ['Proxy-Link Assumption', 'افتراض المؤشر البديل', 'Science arguments using indirect markers (pollen, isotopes) assume no rival factor alters that marker.', 'الاعتماد على مؤشرات غير مباشرة يفترض عدم تدخل عامل خارجي في تغيير تلك المؤشرات نفسها.'],
      ['Cannibalization Risk', 'خطر تآكل المبيعات', 'Launching a cheaper tier only grows profit if new buyers outnumber legacy full-price buyers trading down.', 'طرح فئة أرخص لا يرفع الربح إلا إذا فاق المشترون الجدد حجم العملاء القدامى المنتقلين للسعر الأدنى.'],
      ['Survivorship Bias Check', 'فحص تحيز البقاء', 'Sampling only surviving firms or intact artifacts hides failures and inflates apparent success rates.', 'الاقتصار على فحص الشركات الصامدة يخفي حالات الفشل السابقة ويضخّم نسب النجاح المعلنة.'],
      ['Metric Gaming (Goodhart Law)', 'التلاعب بمؤشر الأداء', 'Tying bonuses strictly to one narrow KPI often causes staff to optimize that number while harming quality.', 'ربط المكافآت بمؤشر ضيق وحيد يدفع الموظفين لتعظيمه رقمياً على حساب الجودة الشاملة.'],
      ['Parallel Application Key', 'مفتاح التطبيق الموازي', 'Abstract the passage’s causal mechanism into roles (A subsidizes B) and match the structural twin.', 'جرّد الآلية السببية في النص إلى أدوار عامة ثم طابق الحالة الخارجية التي تكرر الهيكل ذاته.'],
      ['Passage-Anchored Weaken', 'إضعاف الفرضية داخل النص', 'Treat the stated research hypothesis as a CR conclusion and choose the new fact breaking its key assumption.', 'عامل فرضية النص بوصفها استنتاجاً نقدياً واختر المعطى الجديد الذي يكسر افتراضها الأساسي.'],
    ],
    workedExamples: [
      ['Worked Example 7.1 — Breaking a Scientific Proxy Assumption', 'مثال محلول ٧.١ — إضعاف فرضية علمية عبر ثغرة المؤشر البديل',
        '<div class="cs-en-quote" dir="ltr" lang="en">Geologists observed elevated iridium dust in 66-million-year-old clay layers and inferred an extraterrestrial asteroid impact caused global sediment deposition.</div>What discovery most weakens the geologists’ reliance on clay iridium concentration?',
        'في النص الجيولوجي: <div class="cs-en-quote" dir="ltr" lang="en">Geologists observed elevated iridium dust in 66-million-year-old clay layers and inferred an extraterrestrial asteroid impact caused global sediment deposition.</div> ما الاكتشاف الذي يضعف الاعتماد على تركيز الإريديوم؟',
        'Showing that <strong>terrestrial flood-basalt volcanism active at the same epoch emits deep-mantle iridium aerosols at concentrations matching those clay layers</strong> (or that post-deposition groundwater concentrates trace iridium locally) breaks the unique-extraterrestrial-proxy assumption.',
        'إثبات أن <strong>البراكين الأرضية العميقة في الحقبة نفسها تقذف الإريديوم بالتركيز نفسه</strong> أو أن المياه الجوفية تجمّعه موضعياً يضعف حصرية ربطه بالنيزك الفضائي.'],
      ['Worked Example 7.2 — Spotting Revenue Cannibalization in a Business Case', 'مثال محلول ٧.٢ — رصد تآكل المبيعات في دراسة أعمال',
        '<div class="cs-en-quote" dir="ltr" lang="en">Software firm V introduced a $15/month "Lite" subscription alongside its $45/month "Pro" tier, adding 10,000 Lite accounts in Quarter 1. Management declared the launch a net revenue triumph.</div>What omitted business metric could contradict management’s triumph claim?',
        'في دراسة التسعير: <div class="cs-en-quote" dir="ltr" lang="en">Software firm V introduced a $15/month "Lite" subscription alongside its $45/month "Pro" tier, adding 10,000 Lite accounts in Quarter 1. Management declared the launch a net revenue triumph.</div> ما المؤشر المالي الغائب الذي قد ينقض إعلان النجاح؟',
        'If <strong>4,000 existing $45/month Pro subscribers downgraded to the $15 Lite tier</strong>, lost Pro revenue is \\(4{,}000 \\times 30 = \\$120{,}000\\) while the remaining 6,000 truly new Lite accounts bring \\(\\$90{,}000\\)—a net loss of $30,000/month!',
        'إذا انتقل ٤ آلاف مشترك حالي من الباقة العليا ذات الـ ٤٥ دولاراً إلى الباقة المخفضة ذات الـ ١٥ دولاراً، فستبلغ خسارة التراجع ١٢٠ ألفاً مقابل ٩٠ ألفاً من الجدد، أي خسارة صافية شهرية!'],
      ['Worked Example 7.3 — Abstracting a Business Mechanism for Parallel Application', 'مثال محلول ٧.٣ — تجريد آلية تجارية لإيجاد تطبيق موازٍ',
        '<div class="cs-en-quote" dir="ltr" lang="en">Printer makers price inkjet hardware near zero while earning 70% gross margins on proprietary ink cartridges fitted with authentication chips.</div>Which cross-industry scenario matches this model?',
        'في نموذج التسعير: <div class="cs-en-quote" dir="ltr" lang="en">Printer makers price inkjet hardware near zero while earning 70% gross margins on proprietary ink cartridges fitted with authentication chips.</div> أي نموذج في قطاع آخر يماثل هذه الآلية؟',
        '<strong>"Selling single-cup espresso brewers at cost while generating profits exclusively from patented coffee pods."</strong> Both pair subsidized durable hardware with high-margin proprietary consumables.',
        '<strong>بيع ماكينات القهوة بسعر التكلفة مع تحقيق الأرباح حصراً من كبسولات حصرية عالية الهامش</strong>؛ فكلاهما يعتمد على جهاز مدعوم ومستهلكات مقيدة ذات هامش مرتفع.'],
      ['Worked Example 7.4 — Evaluating a Controlled Enzyme Experiment', 'مثال محلول ٧.٤ — تقويم تجربة إنزيمية بضبط المتغيرات',
        '<div class="cs-en-quote" dir="ltr" lang="en">To test Enzyme E, biologists added Enzyme E dissolved in ethanol to Petri Dish 1 and observed bacterial cell walls dissolve within 10 minutes.</div>What control must accompany Dish 1 to isolate Enzyme E’s role?',
        'في تجربة مخبرية: <div class="cs-en-quote" dir="ltr" lang="en">To test Enzyme E, biologists added Enzyme E dissolved in ethanol to Petri Dish 1 and observed bacterial cell walls dissolve within 10 minutes.</div> ما المجموعة الضابطة اللازمة لعزل أثر الإنزيم؟',
        'Dish 2 containing <strong>identical bacteria and the exact same ethanol solvent volume WITHOUT Enzyme E</strong>—ruling out ethanol alone dissolving the cell membranes.',
        'تحضير طبق ضابط يحوي <strong>البكتيريا نفسها وحجم الإيثانول المذيب ذاته دون إضافة الإنزيم</strong> لاستبعاد أن يكون الإيثانول وحده هو المذيب للجدار الخلوي.'],
      ['Worked Example 7.5 — Catching Goodhart’s Law (Metric Gaming)', 'مثال محلول ٧.٥ — كشف التلاعب بمؤشرات الأداء الوظيفي',
        '<div class="cs-en-quote" dir="ltr" lang="en">After a support center began tying quarterly bonuses to "average call duration under 3 minutes", mean call duration dropped to 2 min 40 s, yet customer churn jumped 14%.</div>Explain this operational outcome.',
        'بعد ربط المكافآت بإنهاء المكالمة في أقل من ٣ دقائق: <div class="cs-en-quote" dir="ltr" lang="en">After a support center began tying quarterly bonuses to "average call duration under 3 minutes", mean call duration dropped to 2 min 40 s, yet customer churn jumped 14%.</div> كيف يفسر السلوك التنظيمي هذه النتيجة؟',
        'Representatives met the strict speed target by <strong>disconnecting complex tickets prematurely or telling callers to call back later</strong>, satisfying the metric while infuriating customers and driving churn.',
        'التزم الموظفون بحد الدقائق الثلاث عبر <strong>إنهاء المكالمات المعقدة سريعاً دون حل فعلي أو طلب معاودة الاتصال</strong>، فتحقق المؤشر الرقمي بينما هرب العملاء الغاضبون.'],
    ],
    practiceProblems: [
      ['Practice 7.1: Why does evaluating startup success solely across firms listed on major exchanges after 10 years systematically exaggerate startup survival odds?', 'تمرين ٧.١: لماذا يبالغ تقييم نجاح الشركات الناشئة بالاعتماد فقط على الشركات المدرجة في البورصة بعد ١٠ سنوات في تصوير فرص البقاء؟',
        '<strong>Survivorship bias:</strong> firms that went bankrupt or folded quietly during Years 1–9 are excluded from the exchange list, artificially inflating apparent mean success.',
        '<strong>تحيز البقاء:</strong> الشركات التي أفلست أو أُغلقت خلال السنوات التسع الأولى تغيب عن القائمة، مما يرفع متوسط النجاح الظاهري بصورة مضللة.',
        [['Identify what happened to non-listed startups.', 'فكّر في مصير الشركات التي تعثرت مبكراً.'], ['Notice missing denominators in the sample.', 'لاحظ غياب الفاشلين من مقام الحساب.'], ['Name survivorship bias precisely.', 'سمّ الظاهرة بتحيز البقاء.']]],
      ['Practice 7.2: <div class="cs-en-quote" dir="ltr" lang="en">A clinic notes that its digital symptom checker increased appointment bookings by 25%, yet overall doctor diagnostic hours per case doubled.</div>What management trade-off does this illustrate?', 'تمرين ٧.٢: <div class="cs-en-quote" dir="ltr" lang="en">A clinic notes that its digital symptom checker increased appointment bookings by 25%, yet overall doctor diagnostic hours per case doubled.</div> أي مقايضة تشغيلية تجسّدها هذه الحالة؟',
        'Front-end convenience triggered <strong>low-acuity or false-positive bookings</strong> whose verification consumed excess physician diagnostic capacity—lowering net throughput efficiency.',
        'سهّلت الأداة الرقمية الحجز لكنها جلبت <strong>حجوزات زائدة أو إنذارات كاذبة</strong> استنزفت وقت الأطباء في التحقق وقلّصت الكفاءة التشغيلية الصافية.',
        [['Contrast booking volume vs doctor hours.', 'قارن ارتفاع الحجوزات بتضاعف ساعات التشخيص.'], ['Infer false-positive screening spillover.', 'استنتج تسرب حالات غير ضرورية أو معقدة.'], ['Connect front-end ease to downstream congestion.', 'اربط يسر التقديم بالازدحام اللاحق.']]],
      ['Practice 7.3: In an evolutionary biology passage claiming "Bright tail feathers evolved purely to deter predators," what type of field experiment tests the hypothesis?', 'تمرين ٧.٣: في نص بيولوجي يزعم أن الذيل الزاهي تطور حصرياً لردع المفترسين، ما التجربة الميدانية المناسبة لاختبار الفرضية؟',
        'Compare predation rates across two matched groups in the wild: one with naturally bright tails vs. an experimental group whose feathers are trimmed or muted (controlling for flight speed and habitat).',
        'مقارنة معدلات الافتراس في الطبيعة بين مجموعتين متماثلتين: إحداهما بذيل زاهٍ والأخرى بألوان مخففة مع تثبيت سرعة الطيران والموئل.',
        [['Create experimental vs control variation in tail color.', 'أدخل تبايناً تجريبياً في لون الذيل مع مجموعة ضابطة.'], ['Hold flight mechanics constant.', 'ثبّت العوامل الحركية والبيئية الأخرى.'], ['Measure actual predation rate difference.', 'قِس الفارق في معدل الافتراس الفعلي.']]],
      ['Practice 7.4: When reading a business passage distinguishing "gross revenue growth" from "operating margin compression", why should you highlight unit economics?', 'تمرين ٧.٤: عند قراءة نص إداري يفرّق بين نمو الإيرادات الإجمالية وتآكل هامش التشغيل، لماذا يجب التوقف عند اقتصاديات الوحدة؟',
        'Top-line revenue can surge via discounts or steep customer-acquisition spending while profit per unit drops negative; unit economics determine whether scale helps or destroys cash flow.',
        'لأن الإيرادات قد ترتفع عبر الخصومات المكلفة أو الإنفاق الإعلاني الباهظ بينما يخسر كل منتج مباع نقداً، مما يعني أن التوسع يفاقم الخسائر ما لم تنضبط اقتصاديات الوحدة.',
        [['Contrast top-line volume vs bottom-line margin.', 'فرّق بين حجم المبيعات وصافي الهامش.'], ['Inspect customer acquisition / discount cost.', 'افحص تكاليف الخصم والاستحواذ.'], ['Check profitability per unit sold.', 'تحقّق من ربحية الوحدة الواحدة.']]],
      ['Practice 7.5: A climate paper deduces ancient sea temperatures from coral strontium-calcium ratios. What finding weakens this deduction?', 'تمرين ٧.٥: استنتجت دراسة مناخية حرارة البحار القديمة من نسبة السترونشيوم إلى الكالسيوم في المرجان. ما الاكتشاف الذي يضعف هذا الاستنتاج؟',
        'Discovering that <strong>salinity changes or post-burial mineral leaching</strong> independently shift coral strontium-calcium ratios regardless of ocean temperature.',
        'اكتشاف أن <strong>تغير الملوحة أو الرشح المعدني بعد الطمر</strong> يبدّل النسبة نفسها بمعزل عن درجة حرارة المياه.',
        [['Locate the indirect proxy (Sr/Ca ratio).', 'حدّد مؤشر القياس غير المباشر.'], ['Find a second physical driver of that proxy.', 'ابحث عن عامل ثانٍ يغيّر المؤشر نفسه.'], ['Break uniqueness of temperature link.', 'اكسر حصرية ربطه بالحرارة.']]],
      ['Practice 7.6: In a multi-paragraph corporate case, why does GMAC frequently ask about the author’s assessment of a strategy introduced in Paragraph 2?', 'تمرين ٧.٦: لماذا يكثر في نصوص الأعمال السؤال عن تقييم الكاتب لاستراتيجية مطروحة في الفقرة الثانية؟',
        'Paragraph 2 typically explains the appealing theory behind a strategy, whereas Paragraph 3 reveals its operational friction or market boundary—testing whether the reader updated the author’s verdict through the end of the text.',
        'لأن الفقرة الثانية تشرح منطق الاستراتيجية الجذاب، ثم تكشف الفقرة الثالثة قيودها العملية في السوق؛ فيقيس السؤال هل قرأ المتقدم تقييم الكاتب حتى النهاية أم توقف مبكراً.',
        [['Read through Paragraph 3 before judging P2 strategy.', 'تتبع مصير الفكرة حتى الفقرة الثالثة.'], ['Separate company claims from author evaluation.', 'افصل دعاية الشركة عن تقييم الكاتب.'], ['Synthesize both upside and operational constraint.', 'اجمع المزايا والقيود التشغيلية معاً.']]],
    ],
    seeAlso: [
      { label: 'Verbal Structure & Pacing', chapterId: 'gmatvr-about', trackId: 'gmatvr' },
      { label: 'RC — Inference & Evidence', chapterId: 'gmatvr-rc-inference-detail', trackId: 'gmatvr' },
      { label: 'GMAT™ Focus Data Insights', chapterId: 'gmatdi-about', trackId: 'gmatdi' },
    ],
  }
);

// ── GMATVR 50-Item Practice Set ───────────────────────────────────────────────
const GMATVR_PS_RAW = [
  // Basic (17 items)
  {
    diff: 'Basic',
    qEn: 'Verbal Structure — Under GMAT™ Focus Edition rules, how many Sentence Correction questions appear in a 23-question, 45-minute Verbal Reasoning section, and is an on-screen calculator permitted?',
    qAr: 'بنية القسم اللفظي — وفق قواعد اختبار GMAT المحدّثة، كم سؤالاً لتصحيح الجمل يظهر في قسم الاستدلال اللفظي المكوّن من ٢٣ سؤالاً في ٤٥ دقيقة، وهل تُتاح الآلة الحاسبة؟',
    solEn: 'Sentence Correction is completely retired from GMAT™ Focus Edition, so <strong>0 Sentence Correction questions</strong> appear; all 23 items test Critical Reasoning and Reading Comprehension, with <strong>no calculator permitted</strong>.',
    solAr: 'أُلغي تصحيح الجمل تماماً في النسخة المحدّثة؛ ولذلك يضم القسم <strong>صفر سؤال تصحيح جمل</strong>، وتنحصر الأسئلة الثلاثة والعشرون في الاستدلال النقدي والفهم القرائي دون آلة حاسبة.',
    fig: {
      type: 'bars',
      title: 'GMAT Focus Verbal 23-Item Composition',
      xlabel: 'Task Category',
      ylabel: 'Question Count',
      bars: [
        { label: 'Critical Reas', value: 11, highlight: true },
        { label: 'Reading Comp', value: 12 },
        { label: 'Sent Correct', value: 0 },
      ],
    },
  },
  {
    diff: 'Basic',
    qEn: 'Pacing Graph — The linear pace plot shows cumulative questions vs. minutes elapsed on a 45-minute Verbal clock. At 23.5 minutes elapsed, what milestone question should a candidate have reached?',
    qAr: 'رسم التوقيت البياني — يوضح المنحنى التراكمي للزمن الأسئلة المنجزة مقابل الدقائق المنقضية من مهلة ٤٥ دقيقة. عند انقضاء ٢٣٫٥ دقيقة، إلى أي محطة سؤال ينبغي أن يصل المتدرب؟',
    solEn: 'With 23 questions in 45 minutes, the linear pace is \\(45 / 23 \\approx 1.957\\text{ min/Q}\\). Multiplying \\(12 \\times 1.957 \\approx 23.5\\text{ minutes}\\), so reaching <strong>Question 12</strong> by 23.5 minutes elapsed matches steady target pacing.',
    solAr: 'بمعدل ١٫٩٦ دقيقة تقريباً لكل سؤال من أصل ٢٣ سؤالاً في ٤٥ دقيقة، يوافق مرور ٢٣٫٥ دقيقة الوصول إلى <strong>السؤال الثاني عشر</strong> تماماً.',
    fig: {
      type: 'fn',
      title: 'Linear Verbal Pacing Curve (Questions vs Minutes)',
      xrange: [0, 45],
      yrange: [0, 24],
      fns: [{ fn: '23/45*x', color: 'var(--fig-indigo)', label: 'Target Rate 23/45 Q/min' }],
      points: [{ x: 23.5, y: 12, label: 'Midpoint (23.5m, Q12)' }],
    },
  },
  {
    diff: 'Basic',
    qEn: 'CR Boldface — <div class="cs-en-quote" dir="ltr" lang="en">City engineers state that <strong>nighttime streetlamp dimming cuts municipal electricity bills by 22%</strong>. Therefore, lighting ordinances should mandate overnight dimming on side streets.</div> Identify the role of the boldface clause.',
    qAr: 'العبارة الغليظة — <div class="cs-en-quote" dir="ltr" lang="en">City engineers state that <strong>nighttime streetlamp dimming cuts municipal electricity bills by 22%</strong>. Therefore, lighting ordinances should mandate overnight dimming on side streets.</div> حدّد الوظيفة المنطقية للعبارة الغليظة.',
    solEn: 'The sentence beginning with "Therefore" states the policy recommendation (main conclusion). The boldface clause supplies a <strong>factual premise / empirical evidence</strong> cited to support that recommendation.',
    solAr: 'تمثل الجملة التي تلي كلمة الاستنتاج توصية السياسة العامة (الاستنتاج الرئيسي)، بينما تؤدي العبارة الغليظة دور <strong>المقدمة والدليل الإحصائي</strong> الداعم لتلك التوصية.',
  },
  {
    diff: 'Basic',
    qEn: 'CR Conclusion — <div class="cs-en-quote" dir="ltr" lang="en">Because cold-pressed juice retains more vitamin C than pasteurized blends, Hospital H stopped serving pasteurized orange juice. Still, cold-pressed batches carry higher bacterial counts if unrefrigerated. Thus, Hospital H should verify cold-chain logs hourly.</div> Which statement is the main conclusion?',
    qAr: 'تحديد الاستنتاج — <div class="cs-en-quote" dir="ltr" lang="en">Because cold-pressed juice retains more vitamin C than pasteurized blends, Hospital H stopped serving pasteurized orange juice. Still, cold-pressed batches carry higher bacterial counts if unrefrigerated. Thus, Hospital H should verify cold-chain logs hourly.</div> أي عبارة تمثل الاستنتاج الرئيسي؟',
    solEn: 'The initial clause explains why the hospital switched, the second notes a risk, and the final sentence introduced by "Thus" states the author’s recommendation: <strong>Hospital H should verify cold-chain logs hourly</strong>.',
    solAr: 'الجملة الأولى تعلّل قرار التحول السابق، والثانية تنبّه إلى خطر التلوث، أما الجملة الأخيرة بعد أداة الاستنتاج فهي الحكم والتوصية النهائية: <strong>ينبغي للمستشفى تدقيق سجلات التبريد كل ساعة</strong>.',
  },
  {
    diff: 'Basic',
    qEn: 'CR Negation — What is the exact logical negation of the statement: <div class="cs-en-quote" dir="ltr" lang="en">All hybrid buses in the municipal fleet undergo quarterly brake inspections.</div>',
    qAr: 'النفي المنطقي — ما النفي المنطقي الدقيق للعبارة التالية؟ <div class="cs-en-quote" dir="ltr" lang="en">All hybrid buses in the municipal fleet undergo quarterly brake inspections.</div>',
    solEn: 'The minimal logical negation of a universal quantifier ("All X satisfy P") is <strong>"Not all hybrid buses undergo quarterly brake inspections"</strong> (equivalently, at least one hybrid bus does not).',
    solAr: 'النفي المنطقي الدقيق لعبارة الشمول («جميع الحافلات») هو <strong>«ليس جميع الحافلات الهجينة تخضع للفحص الفصلي»</strong>، أي وجود حافلة واحدة على الأقل لا تخضع له، وليس نفيها عن الجميع.',
  },
  {
    diff: 'Basic',
    qEn: 'CR Necessary Assumption — <div class="cs-en-quote" dir="ltr" lang="en">Public libraries in County M added evening hours on Thursdays, after which monthly book loans rose 19%. Consequently, evening access caused County M residents to read more books.</div> What assumption does the argument depend on regarding the extra loans?',
    qAr: 'الافتراض اللازم — <div class="cs-en-quote" dir="ltr" lang="en">Public libraries in County M added evening hours on Thursdays, after which monthly book loans rose 19%. Consequently, evening access caused County M residents to read more books.</div> ما الافتراض اللازم بشأن الزيادة في الإعارة؟',
    solEn: 'Checking out 19% more books only means residents <em>read</em> more books if borrowers did not merely borrow books to check them out without reading them—and if the jump was not driven by an unrelated school reading mandate occurring simultaneously.',
    solAr: 'تفترض الحجة أن ارتفاع الإعارة بنسبة ١٩٪ يعكس قراءة فعلية أوسع ولم ينتج فقط عن استعارة كتب دون قراءتها أو عن تكليف مدرسي متزامن في المقاطعة.',
  },
  {
    diff: 'Basic',
    qEn: 'CR Strengthen — <div class="cs-en-quote" dir="ltr" lang="en">A logistics hub replaced fluorescent ceiling tubes with daylight-spectrum LEDs and noted warehouse picking errors fell 15%. Management attributes the accuracy boost to better LED visibility.</div> What finding from a paired facility strengthens management’s conclusion?',
    qAr: 'تقوية الحجة — <div class="cs-en-quote" dir="ltr" lang="en">A logistics hub replaced fluorescent ceiling tubes with daylight-spectrum LEDs and noted warehouse picking errors fell 15%. Management attributes the accuracy boost to better LED visibility.</div> ما المعطى من مستودع موازٍ الذي يقوّي استنتاج الإدارة؟',
    solEn: 'Showing that <strong>a sister warehouse operating under identical schedules and staffing—which kept fluorescent tubes—saw zero change in picking error rates</strong> isolates the LED lighting upgrade as the active cause.',
    solAr: 'إثبات أن <strong>مستودعاً شقيقاً مماثلاً في الجدول والعمالة أبقى الإضاءة القديمة فلم يشهد أي تحسن في نسبة الأخطاء</strong> يعزل أثر مصابيح الإضاءة الحديثة ويقوّي السببية.',
  },
  {
    diff: 'Basic',
    qEn: 'CR Weaken — <div class="cs-en-quote" dir="ltr" lang="en">Athletes who drink Tart-Cherry Extract daily recover muscle soreness 24 hours faster than non-drinkers in an open survey. Therefore, Tart-Cherry Extract chemically speeds muscle repair.</div> What observation seriously weakens the causal claim?',
    qAr: 'تضعيف الحجة — <div class="cs-en-quote" dir="ltr" lang="en">Athletes who drink Tart-Cherry Extract daily recover muscle soreness 24 hours faster than non-drinkers in an open survey. Therefore, Tart-Cherry Extract chemically speeds muscle repair.</div> ما الملاحظة التي تضعف هذا الاستنتاج السببي بشدة؟',
    solEn: 'Because the survey was open and unrandomized, learning that <strong>athletes choosing Tart-Cherry Extract also followed strict physical therapy and post-workout protein protocols</strong> introduces a major confounding variable.',
    solAr: 'بما أن المسح مفتوح دون عشوائية، فإن <strong>التزام الرياضيين الذين يتناولون المستخلص أيضاً بجلسات علاج طبيعي وتغذية بروتينية منتظمة</strong> يكشف عن عامل مشوّش بديل يضعف نسبة الفضل للمستخلص.',
  },
  {
    diff: 'Basic',
    qEn: 'CR Evaluate Table — The table lists 4 seasonal retail metrics before and after launching loyalty coupons. Which omitted column is most needed to evaluate whether coupons raised <strong>net profit</strong>?',
    qAr: 'جدول التقييم — يعرض الجدول ٤ مؤشرات موسمية قبل وبعد إطلاق قسائم الولاء. أي عمود مفقود يُعد الأهم لتقييم ما إذا كانت القسائم قد رفعت <strong>صافي الربح</strong>؟',
    solEn: 'Gross units sold and top-line revenue omit discount expense and cost of goods sold. Evaluating net profit requires knowing <strong>margin cost per coupon redeemed (plus incremental fulfillment expenses)</strong> vs. pre-coupon gross margin.',
    solAr: 'الإيرادات وعدد الوحدات لا تكشف تكلفة الخصم ولا تكلفة البضاعة المبيعة؛ لذا يلزم معرفة <strong>هامش الربح الصافي بعد خصم قيمة القسائم وتكلفة الشحن</strong> للحكم على صافي الربح.',
    fig: {
      type: 'table',
      title: 'Seasonal Store Outcomes After Loyalty Coupon Launch',
      columns: ['Metric', 'Pre-Launch', 'Post-Launch'],
      rows: [
        ['Orders/Month', '4,200', '5,100'],
        ['Gross Revenue', '$210,000', '$229,500'],
        ['Coupon Discount Cost', '—', 'Omitted'],
      ],
    },
  },
  {
    diff: 'Basic',
    qEn: 'CR Paradox — <div class="cs-en-quote" dir="ltr" lang="en">Downtown parking garages raised hourly rates by 30% in January, yet monthly garage parking violations for unpaid expired meters dropped by half.</div> Explain how both facts occurred together.',
    qAr: 'حل المفارقة — <div class="cs-en-quote" dir="ltr" lang="en">Downtown parking garages raised hourly rates by 30% in January, yet monthly garage parking violations for unpaid expired meters dropped by half.</div> كيف يصح المعطيان معاً؟',
    solEn: 'If the city simultaneously rolled out <strong>automated mobile meter-renewal alerts or pay-on-exit license-plate billing</strong>—or if higher rates shifted long-stay commuters to rail—expired-meter violations plunge despite steeper prices.',
    solAr: 'إذا فعّل المرآب في الوقت ذاته <strong>الدفع الآلي عند الخروج أو تنبيهات التجديد عبر الهاتف</strong>، أو تحوّل جزء من الموظفين للقطار، تراجعت مخالفات انتهاء العداد رغم ارتفاع التعرفة.',
  },
  {
    diff: 'Basic',
    qEn: 'CR Conditional — <div class="cs-en-quote" dir="ltr" lang="en">No vendor receives a Tier-A contract unless its cybersecurity audit passes ISO-27001.</div> If Vendor Q received a Tier-A contract, what must be true?',
    qAr: 'الشرط واللازم — <div class="cs-en-quote" dir="ltr" lang="en">No vendor receives a Tier-A contract unless its cybersecurity audit passes ISO-27001.</div> إذا حصل أحد الموردين على عقد الفئة الممتازة، فما الذي يلزم صدقه؟',
    solEn: '"Unless" introduces a necessary condition: \\(\\text{Tier-A Contract} \\implies \\text{Passed ISO-27001}\\). Since Vendor Q received the Tier-A contract, <strong>Vendor Q’s cybersecurity audit necessarily passed ISO-27001</strong>.',
    solAr: 'أداة الاستثناء الشرطية تجعل اجتياز التدقيق الأمني شرطاً لازماً للعقد؛ وبما أن المورد نال العقد فإنه <strong>اجتاز تدقيق الأمن السيبراني المعتمد يقيناً</strong>.',
  },
  {
    diff: 'Basic',
    qEn: 'CR Venn Overlap — The diagram shows a company survey of 100 managers where 72 use Spreadsheet Templates and 64 write SQL Queries. What is the minimum percentage of managers doing both?',
    qAr: 'تقاطع المجموعات — يوضح مخطط فن مسحاً لـ ١٠٠ مدير: ٧٢ يستخدمون الجداول الممتدة و٦٤ يكتبون استعلامات البيانات. ما الحد الأدنى المضمون للمديرين الذين يجمعون بينهما؟',
    solEn: 'By inclusion-exclusion, minimum overlap equals \\(72\\% + 64\\% - 100\\% = \\mathbf{36\\%}\\) (36 managers). Even if non-overlapping shares spread maximally, at least 36% must sit in the intersection.',
    solAr: 'بحساب الشمول والاستبعاد: \\(72\\% + 64\\% - 100\\% = \\mathbf{36\\%}\\)؛ أي أن ٣٦٪ من المديرين على الأقل يتقنون المهارتين معاً.',
    fig: {
      type: 'venn',
      title: 'Manager Analytics Tool Overlap (N = 100)',
      leftLabel: 'Spreadsheets (72%)',
      rightLabel: 'SQL Queries (64%)',
      leftOnly: 'Max 36%',
      both: 'Min 36% Both',
      rightOnly: 'Max 28%',
    },
  },
  {
    diff: 'Basic',
    qEn: 'RC Main Purpose — <div class="cs-en-quote" dir="ltr" lang="en">Paragraph 1 outlines conventional theories attributing Roman mortar durability solely to lime purity. Paragraph 2 presents electron microscopy proving volcanic ash crystals self-heal micro-cracks upon seawater contact.</div> Best Primary Purpose?',
    qAr: 'الغرض الرئيسي في RC — <div class="cs-en-quote" dir="ltr" lang="en">Paragraph 1 outlines conventional theories attributing Roman mortar durability solely to lime purity. Paragraph 2 presents electron microscopy proving volcanic ash crystals self-heal micro-cracks upon seawater contact.</div> ما الغرض الرئيسي الأدق؟',
    solEn: 'Paragraph 1 states an incomplete classical assumption ("solely lime purity") and Paragraph 2 reveals an active chemical mechanism behind durability—best described as <strong>refining a conventional explanation by introducing newly observed structural evidence</strong>.',
    solAr: 'تعرض الفقرة الأولى تفسيراً تقليدياً أحادياً ثم تقدم الفقرة الثانية دليلاً مجهرياً يكشف آلية التئام الشقوق بالرماد البركاني؛ فالنص يهدف إلى <strong>مراجعة تفسير سائد وإدخال آلية كيميائية جديدة</strong>.',
  },
  {
    diff: 'Basic',
    qEn: 'RC Tone — An author concludes a balanced review of automated grading software by noting: <div class="cs-en-quote" dir="ltr" lang="en">While syntax feedback saves instructors substantial hours on introductory drafts, human seminar evaluation remains indispensable for nuance and ethical reasoning.</div> Best tone description?',
    qAr: 'نبرة الكاتب — يختتم كاتب مراجعة لبرامج التصحيح الآلي بقوله: <div class="cs-en-quote" dir="ltr" lang="en">While syntax feedback saves instructors substantial hours on introductory drafts, human seminar evaluation remains indispensable for nuance and ethical reasoning.</div> ما التوصيف الأدق للنبرة؟',
    solEn: 'Granting clear efficiency benefits while establishing firm pedagogical boundaries exhibits <strong>measured, qualified endorsement</strong>—never uncritical enthusiasm or hostile dismissal.',
    solAr: 'الإشادة بتوفير الوقت في المسودات الأولية مع التشديد على ضرورة التقييم البشري للعمق الدلالي يعكس <strong>تأييداً متزناً ومقيداً</strong> لا حماساً مطلقاً ولا رفضاً كلياً.',
  },
  {
    diff: 'Basic',
    qEn: 'RC Specific Detail — <div class="cs-en-quote" dir="ltr" lang="en">Migratory Arctic terns avoid headwinds by climbing from 20 meters above sea level to 900 meters whenever barometric pressure dips rapidly ahead of polar fronts.</div> Why do Arctic terns ascend to 900 meters before polar fronts?',
    qAr: 'التفصيل الصريح — <div class="cs-en-quote" dir="ltr" lang="en">Migratory Arctic terns avoid headwinds by climbing from 20 meters above sea level to 900 meters whenever barometric pressure dips rapidly ahead of polar fronts.</div> لماذا ترتفع هذه الطيور إلى ٩٠٠ متر قبل الجبهات القطبية؟',
    solEn: 'The explicit causal link states that they climb from 20 m to 900 m specifically <strong>to avoid unfavorable headwinds</strong> triggered when barometric pressure falls ahead of polar fronts.',
    solAr: 'تصرح الجملة بأن الارتفاع إلى ٩٠٠ متر عند هبوط الضغط الجوي غرضه المباشر <strong>تجنّب الرياح المعاكسة</strong> المصاحبة لتلك الجبهات.',
  },
  {
    diff: 'Basic',
    qEn: 'RC Inference — <div class="cs-en-quote" dir="ltr" lang="en">Unlike 20th-century aluminum smelters, modern inert-anode cells emit pure oxygen gas instead of greenhouse carbon dioxide during electrolysis.</div> What can be strictly inferred about 20th-century aluminum smelters?',
    qAr: 'الاستنتاج من التباين — <div class="cs-en-quote" dir="ltr" lang="en">Unlike 20th-century aluminum smelters, modern inert-anode cells emit pure oxygen gas instead of greenhouse carbon dioxide during electrolysis.</div> ما الذي يُستنتج يقيناً عن مصاهر القرن العشرين؟',
    solEn: 'By the explicit contrast phrase "Unlike 20th-century aluminum smelters", modern cells emit oxygen <em>instead of carbon dioxide</em>, strictly entailing that <strong>20th-century smelters emitted carbon dioxide during electrolysis</strong>.',
    solAr: 'تفيد صيغة المخالفة الصريحة أن الخلايا الحديثة تطلق الأكسجين بدلاً من ثاني أكسيد الكربون، مما يثبت حتمياً أن <strong>مصاهر القرن العشرين كانت تطلق ثاني أكسيد الكربون</strong> أثناء التحليل الكهربائي.',
  },
  {
    diff: 'Basic',
    qEn: 'RC Data Table Claim — In a business passage table comparing two supply options, Supplier North charges $18/unit with a 2% defect rate while Supplier South charges $19/unit with a 0.1% defect rate. Why might Total Landed Cost favor South?',
    qAr: 'تقييم مزاعم الجدول — في جدول مقارنة موردين بفقرة إدارية، يبيع المورد الشمالي بسعر ١٨ دولاراً بعيب ٢٪ والجنوبي بسعر ١٩ دولاراً بعيب ٠٫١٪. لماذا قد تكون التكلفة الإجمالية لصالح الجنوبي؟',
    solEn: 'A 1.9 percentage-point higher defect rate adds scrap/rework and customer warranty returns; whenever warranty handling costs exceed ~$0.55 per bad unit across the full batch, Supplier South yields lower net unit cost.',
    solAr: 'فارق العيوب البالغ ١٫٩ نقطة مئوية يولد تكاليف إتلاف وإعادة تصنيع ومرتجعات؛ فمتى تجاوزت تكلفة معالجة الوحدة المعيبة نحو ٠٫٥٥ دولار في متوسط الشحنة تفوق المورد الجنوبي.',
    fig: {
      type: 'table',
      title: 'Passage Comparison Table: Two Component Suppliers',
      columns: ['Supplier', 'Unit Price ($)', 'Defect Rate (%)'],
      rows: [
        ['Supplier North', '$18.00', '2.0%'],
        ['Supplier South', '$19.00', '0.1%'],
      ],
    },
  },

  // Intermediate (17 items)
  {
    diff: 'Intermediate',
    qEn: 'CR Dual Boldface — <div class="cs-en-quote" dir="ltr" lang="en">Board Member: Critics warn that <strong>charging $2 for single-use transit cards will burden occasional tourists</strong>. However, <strong>reusable smartcards remain free at station kiosks</strong>, so occasional visitors need not pay extra if they spend ten seconds tapping a kiosk.</div> Identify both boldface functions.',
    qAr: 'العبارتان الغليظتان — <div class="cs-en-quote" dir="ltr" lang="en">Board Member: Critics warn that <strong>charging $2 for single-use transit cards will burden occasional tourists</strong>. However, <strong>reusable smartcards remain free at station kiosks</strong>, so occasional visitors need not pay extra if they spend ten seconds tapping a kiosk.</div> ما وظيفة كل من العبارتين الغليظتين؟',
    solEn: 'Boldface 1 is a <strong>concern / objection raised by critics that the Board Member seeks to counter</strong>. Boldface 2 provides a <strong>factual premise cited by the speaker to refute that concern</strong> and support the final conclusion.',
    solAr: 'تمثل الأولى <strong>اعتراضاً يطرحه المنتقدون ويسعى المتحدث إلى تفنيده</strong>، بينما تقدم الثانية <strong>حقيقة واقعية يستند إليها المتحدث لنقض الاعتراض</strong> ودعم استنتاجه النهائي.',
  },
  {
    diff: 'Intermediate',
    qEn: 'CR Method of Reasoning — <div class="cs-en-quote" dir="ltr" lang="en">Historian: Traditionalists claim silver shortages forced Roman mints to cut coin purity in 250 CE. Yet Spanish silver mines yielded record ore volumes throughout the 240s, and imperial tax ledgers show soldier pay obligations tripled in the same decade. Hence, fiscal wage pressure—not geological scarcity—drove debasement.</div> Describe the argument’s method.',
    qAr: 'أسلوب البرهنة — <div class="cs-en-quote" dir="ltr" lang="en">Historian: Traditionalists claim silver shortages forced Roman mints to cut coin purity in 250 CE. Yet Spanish silver mines yielded record ore volumes throughout the 240s, and imperial tax ledgers show soldier pay obligations tripled in the same decade. Hence, fiscal wage pressure—not geological scarcity—drove debasement.</div> صف أسلوب البرهنة المتبع.',
    solEn: 'The historian <strong>refutes a proposed causal explanation using contrary supply evidence (record mining yields) and substitutes a competing explanation supported by contemporaneous expenditure records</strong> (tripled military pay).',
    solAr: 'يدحض المؤرخ السبب التقليدي (ندرة الفضة) بدليل إنتاجي مضاد (إنتاج قياسي للمناجم)، ثم يقترح <strong>سبباً بديلاً مدعوماً بسجلات النفقات العسكرية المتضاعفة</strong>.',
  },
  {
    diff: 'Intermediate',
    qEn: 'CR Sufficient vs Necessary — <div class="cs-en-quote" dir="ltr" lang="en">Urban greenery filters fine particulates from street air. Moreover, any city policy that filters fine particulates lowers pediatric asthma hospitalizations within five years.</div> What single statement, if assumed, is <em>sufficient</em> to guarantee that planting 10,000 street trees lowers pediatric asthma hospitalizations?',
    qAr: 'الافتراض الكافي — <div class="cs-en-quote" dir="ltr" lang="en">Urban greenery filters fine particulates from street air. Moreover, any city policy that filters fine particulates lowers pediatric asthma hospitalizations within five years.</div> ما الافتراض الكافي لضمان خفض حالات الربو لدى الأطفال عند زراعة ١٠ آلاف شجرة؟',
    solEn: 'To lock the deductive syllogism, simply bridge the new subject to the premise rule: assuming <strong>planting 10,000 street trees qualifies as a city policy providing urban greenery</strong> suffices completely to guarantee lower asthma hospitalizations.',
    solAr: 'لإغلاق القياس المنطقي بصورة كافية تماماً، يكفي افتراض أن <strong>خطة زراعة عشرة آلاف شجرة تُعد سياسة حضرية توفر غطاءً نباتياً</strong> ينقي الجسيمات الدقيقة.',
  },
  {
    diff: 'Intermediate',
    qEn: 'CR Assumption (Graph Gap) — Looking at the line graph showing Online Ad Clicks (up 40%) alongside Storefront Sales (up 25%), a marketing director concludes that online clicks directly drove the storefront revenue increase. What necessary assumption bridges these two curves?',
    qAr: 'افتراض فجوة الرسم البياني — يعرض الرسم ارتفاع نقرات الإعلان الرقمي ٤٠٪ ومبيعات المتجر ٢٥٪، فاستنتج المدير أن النقرات الرقمية هي سبب زيادة مبيعات المتجر. ما الافتراض اللازم؟',
    solEn: 'Two parallel upward curves over Q1–Q4 could both stem from seasonal holiday demand or macroeconomic growth; concluding clicks <em>caused</em> store sales assumes <strong>no external seasonal/economic surge independently boosted both clicks and store traffic simultaneously</strong>.',
    solAr: 'تفترض الحجة أن المنحنيين الصاعدين معاً لم ينشآ عن عامل خارجي مشترك كذروة المواسم أو انتعاش الإنفاق العام الذي يرفع النقرات والمبيعات في آنٍ واحد.',
    fig: {
      type: 'multi_line',
      title: 'Quarterly Ad Clicks vs. Storefront Revenue Index',
      xLabels: ['Q1', 'Q2', 'Q3', 'Q4'],
      ylabel: 'Index (Q1 = 100)',
      series: [
        { name: 'Online Ad Clicks', values: [100, 114, 126, 140], color: 'var(--fig-indigo)' },
        { name: 'Storefront Sales', values: [100, 108, 117, 125], color: 'var(--fig-amber)' },
      ],
    },
  },
  {
    diff: 'Intermediate',
    qEn: 'CR Strengthen (Control) — The grouped bar chart compares patient infection rates across Hospital East (new UV scrubbers, −22% drop) and an unmonitored baseline. Which control finding from Hospital West most strengthens attributing the −22% drop to UV scrubbers?',
    qAr: 'تقوية بالمجموعة الضابطة — يبيّن الرسم المجمّع انخفاض العدوى في المستشفى الشرقي بنسبة ٢٢٪ بعد تركيب معقمات الأشعة فوق البنفسجية. أي نتيجة من مستشفى غربي مماثل تقوي عزو التحسن إلى المعقمات؟',
    solEn: 'If <strong>Hospital West matched Hospital East in patient acuity, hand-hygiene audits, and staffing—without UV scrubbers—and experienced near-zero change (−1%)</strong>, external seasonal trends are eliminated and causality is strongly supported.',
    solAr: 'إثبات أن <strong>المستشفى الغربي المماثل في نوعية المرضى ومعايير النظافة لم يركّب المعقمات وظلت نسبة العدوى لديه شبه ثابتة</strong> يستبعد العوامل الموسمية العامة ويدعم أثر المعقمات.',
    fig: {
      type: 'grouped_bar',
      title: 'Hospital Infection Rate Reduction Study',
      categories: ['Pre-Install', 'Post-Install'],
      series: [
        { name: 'East (UV Scrubbers)', values: [9.0, 7.0], color: 'var(--fig-indigo)' },
        { name: 'West (No UV Control)', values: [8.9, 8.8], color: 'var(--fig-amber)' },
      ],
    },
  },
  {
    diff: 'Intermediate',
    qEn: 'CR Weaken (Denominator) — <div class="cs-en-quote" dir="ltr" lang="en">Last quarter, Night-Shift Factory Lines logged 18 workplace safety incidents while Day-Shift Lines logged only 12. Management concludes Night-Shift protocols are 50% more hazardous.</div> What metric weakens management’s conclusion?',
    qAr: 'تضعيف فخ المقام — <div class="cs-en-quote" dir="ltr" lang="en">Last quarter, Night-Shift Factory Lines logged 18 workplace safety incidents while Day-Shift Lines logged only 12. Management concludes Night-Shift protocols are 50% more hazardous.</div> ما المعلومة الإحصائية التي تضعف حكم الإدارة؟',
    solEn: 'Management compares raw counts without exposure hours. If <strong>Night-Shift crews ran three times as many total machine-hours (or employed twice as many workers)</strong> as Day-Shift lines, the Night-Shift incident rate per hour worked is actually <em>lower</em>.',
    solAr: 'قارنت الإدارة الأعداد المطلقة دون ساعات التشغيل؛ فإذا كانت <strong>ساعات العمل في الوردية الليلية تعادل ثلاثة أضعاف النهارية</strong>، فإن معدل الحوادث لكل ساعة عمل ليلاً يكون أقل فعلياً.',
  },
  {
    diff: 'Intermediate',
    qEn: 'CR Evaluate Chart — <div class="cs-en-quote" dir="ltr" lang="en">A mid-size insurer piloted zero-deductible preventive dental cleanings in Region S and saw emergency root-canal claims drop 16% the following year (charted below alongside preventive utilization). Executives recommend rolling the plan nationwide to cut total claims costs.</div> Which question is most useful to evaluate the executives’ cost-saving recommendation?',
    qAr: 'سؤال التقييم بالرسم — <div class="cs-en-quote" dir="ltr" lang="en">A mid-size insurer piloted zero-deductible preventive dental cleanings in Region S and saw emergency root-canal claims drop 16% the following year (charted below alongside preventive utilization). Executives recommend rolling the plan nationwide to cut total claims costs.</div> ما السؤال الأهم وفق الرسم لتقييم توصية خفض إجمالي التكاليف؟',
    solEn: 'Apply the Two-Way Variance Test: executives saw emergency claims fall 16%, but skipped the cost side! Asking <strong>"Does the additional payout for free preventive cleanings exceed the dollar savings from 16% fewer emergency claims?"</strong> flips the recommendation depending on Yes vs. No.',
    solAr: 'السؤال الفاصل بالاتجاهين هو: <strong>هل تتجاوز التكلفة الإضافية للتنظيف المجاني حجم التوفير المالي الناتج عن تراجع حالات الطوارئ بنسبة ١٦٪؟</strong> فإذا نعم تفشل الخطة مالياً، وإذا لا تنجح.',
    fig: {
      type: 'bars',
      title: 'Region S Dental Pilot Year-Over-Year Shifts (%)',
      xlabel: 'Claim Segment',
      ylabel: 'Relative Change Magnitude (%)',
      bars: [
        { label: 'Emergency Drop', value: 16, highlight: true },
        { label: 'Preventive Uptake', value: 24 },
      ],
    },
  },
  {
    diff: 'Intermediate',
    qEn: 'CR Paradox (Risk Compensation) — <div class="cs-en-quote" dir="ltr" lang="en">When City B upgraded intersection crosswalk paint to high-visibility neon stripes in 2021, annual pedestrian collisions at those crosswalks edged up by 6% even though total city pedestrian traffic fell.</div> Resolve this apparent discrepancy.',
    qAr: 'مفارقة تعويض المخاطر — <div class="cs-en-quote" dir="ltr" lang="en">When City B upgraded intersection crosswalk paint to high-visibility neon stripes in 2021, annual pedestrian collisions at those crosswalks edged up by 6% even though total city pedestrian traffic fell.</div> كيف تفسر هذه النتيجة؟',
    solEn: 'High-visibility paint may have induced <strong>pedestrians to feel overly confident and step off curbs without checking turning traffic (or drivers focused less closely on unlit curbs)</strong>, raising collisions per crossing even as total crossings declined.',
    solAr: 'ربما منح الطلاء الفاقع <strong>شعوراً زائداً بالأمان للمشاة فاندفعوا للعبور دون التثبت من السيارات المنعطفة</strong>، مما رفع حوادث تلك المعابر رغم انخفاض إجمالي حركة المشاة.',
  },
  {
    diff: 'Intermediate',
    qEn: 'CR Logical Flaw — <div class="cs-en-quote" dir="ltr" lang="en">Every profitable SaaS startup built before 2022 used cloud object storage. Startup Z relies exclusively on cloud object storage; therefore, Startup Z will certainly become profitable.</div> Identify the formal reasoning error.',
    qAr: 'كشف المغالطة — <div class="cs-en-quote" dir="ltr" lang="en">Every profitable SaaS startup built before 2022 used cloud object storage. Startup Z relies exclusively on cloud object storage; therefore, Startup Z will certainly become profitable.</div> ما الخلل الصوري في هذا الاستدلال؟',
    solEn: 'The premise establishes cloud storage as a <em>necessary</em> trait of profitable peers (\\(\\text{Profitable} \\implies \\text{Cloud}\\)), yet the conclusion commits the <strong>converse error by treating that necessary condition as sufficient</strong> to guarantee profitability.',
    solAr: 'المقدمة تجعل التخزين السحابي صفة لازمة للشركات الرابحة، لكن الاستنتاج ارتكب <strong>مغالطة عكس الشرط</strong> حين عدّ الشرط اللازم ضامناً كافياً للربحية.',
  },
  {
    diff: 'Intermediate',
    qEn: 'CR Must-Be-True Venn — The diagram summarizes BioLab M’s latest batch: <div class="cs-en-quote" dir="ltr" lang="en">In BioLab M’s latest batch of 80 soil samples, 52 contain elevated nitrogen and 48 contain trace zinc. Furthermore, exactly 10 samples contain neither elevated nitrogen nor trace zinc.</div> How many samples sit in the central overlap containing <strong>both</strong> elevated nitrogen and trace zinc?',
    qAr: 'الاستنتاج الكمي من مخطط فن — يمثل المخطط عينة مختبر من ٨٠ عينة تربة: <div class="cs-en-quote" dir="ltr" lang="en">In BioLab M’s latest batch of 80 soil samples, 52 contain elevated nitrogen and 48 contain trace zinc. Furthermore, exactly 10 samples contain neither elevated nitrogen nor trace zinc.</div> كم عينة تقع في منطقة التقاطع المشتركة؟',
    solEn: 'Of 80 samples, 10 have neither trait, leaving \\(80 - 10 = 70\\) samples in \\(N \\cup Z\\). Using inclusion-exclusion on the Venn union: \\(\\text{Both} = 52 + 48 - 70 = \\mathbf{30\\text{ samples}}\\).',
    solAr: 'بقيت \\(80 - 10 = 70\\) عينة تضم أحدهما على الأقل؛ وبتطبيق مبدأ الشمول والاستبعاد يكون عدد العينات الجامعة للمادتين معاً \\(52 + 48 - 70 = \\mathbf{30}\\) عينة.',
    fig: {
      type: 'venn',
      title: 'BioLab M Soil Sample Traits (N = 80, Neither = 10)',
      leftLabel: 'Nitrogen (52)',
      rightLabel: 'Zinc (48)',
      leftOnly: '22 Only N',
      both: 'Overlap ?',
      rightOnly: '18 Only Z',
    },
  },
  {
    diff: 'Intermediate',
    qEn: 'RC Passage Map — <div class="cs-en-quote" dir="ltr" lang="en">P1 describes early theories that ocean kelp forests collapse solely due to warm El Nino currents. P2 documents sea-otter declines allowing urchin swarms to strip kelp roots. P3 compares marine protected areas where otters thrive against warm-water zones without otters.</div> Why does P3 examine marine protected areas?',
    qAr: 'وظيفة الفقرة في RC — <div class="cs-en-quote" dir="ltr" lang="en">P1 describes early theories that ocean kelp forests collapse solely due to warm El Nino currents. P2 documents sea-otter declines allowing urchin swarms to strip kelp roots. P3 compares marine protected areas where otters thrive against warm-water zones without otters.</div> لماذا تقارن الفقرة الثالثة المحميات البحرية؟',
    solEn: 'P3 serves as a <strong>comparative test contrasting the two causal hypotheses (warm currents vs. otter-urchin trophic cascade)</strong> across real-world ecosystems to isolate which mechanism prevents kelp collapse.',
    solAr: 'تعمل الفقرة الثالثة بوصفها <strong>مقارنة اختبارية تفصل بين التفسيرين المتنافسين</strong> (تيارات المياه الدافئة مقابل غياب ثعالب البحر المفترسة للقنافذ) لبيان السبب الفعلي.',
  },
  {
    diff: 'Intermediate',
    qEn: 'RC Author Alignment — <div class="cs-en-quote" dir="ltr" lang="en">Early planners hailed congestion pricing in Zone A as an instant cure for urban noise. Yet acoustic monitors indicate heavy diesel buses rerouted onto residential side streets amplified nighttime decibels by 9 dB there.</div> What is the author’s stance toward early planners’ praise?',
    qAr: 'موقف الكاتب — <div class="cs-en-quote" dir="ltr" lang="en">Early planners hailed congestion pricing in Zone A as an instant cure for urban noise. Yet acoustic monitors indicate heavy diesel buses rerouted onto residential side streets amplified nighttime decibels by 9 dB there.</div> ما موقف الكاتب من إشادة المخططين الأوائل؟',
    solEn: 'The pivot word "Yet" paired with empirical decibel increases on residential streets demonstrates that the author views early planners’ "instant cure" praise as <strong>overstated because it overlooked localized displacement effects</strong>.',
    solAr: 'أداة الاستدراك المقترنة بارتفاع الضوضاء في الأحياء السكنية المجاورة توضح أن الكاتب يرى تفاؤل المخططين الأوائل <strong>مبالغاً فيه لتجاهله أثر إزاحة الازدحام محلياً</strong>.',
  },
  {
    diff: 'Intermediate',
    qEn: 'RC Inference Trap — <div class="cs-en-quote" dir="ltr" lang="en">Although automated optical sorters recover 92% of clear PET plastic bottles at Facility R, black-dyed food trays absorb infrared beams and pass straight into landfill waste.</div> Which inference avoids extreme-modifier distortion?',
    qAr: 'تفادي تطرف الاستنتاج في RC — <div class="cs-en-quote" dir="ltr" lang="en">Although automated optical sorters recover 92% of clear PET plastic bottles at Facility R, black-dyed food trays absorb infrared beams and pass straight into landfill waste.</div> أي استنتاج يتجنب المبالغة المرفوضة نصياً؟',
    solEn: 'Reject claims that optical sorters fail on <em>all</em> plastics (92% clear PET succeeds) or can <em>never</em> be upgraded globally; strictly infer only that <strong>at Facility R, optical sensor reliance on infrared reflection currently limits recycling of black-pigmented plastics</strong>.',
    solAr: 'ارفض الادعاءات المطلقة بعجز الفرز الضوئي عن كل البلاستيك، واقتصر على الاستنتاج المنضبط بأن <strong>اعتماد المستشعرات على الأشعة تحت الحمراء يحد حالياً من استرجاع العبوات الداكنة</strong> في تلك المنشأة.',
  },
  {
    diff: 'Intermediate',
    qEn: 'RC Comparative Viewpoints — <div class="cs-en-quote" dir="ltr" lang="en">Dr. Cho maintains that 14th-century Eurasian grain shortages stemmed mainly from volcanic sulfate cooling; Dr. Vance contends fractured river-barge trade guilds hindered grain redistribution more severely, even conceding crop yields fell somewhat in cool summers.</div> On what point do Cho and Vance agree?',
    qAr: 'موضع الاتفاق بين باحثين — <div class="cs-en-quote" dir="ltr" lang="en">Dr. Cho maintains that 14th-century Eurasian grain shortages stemmed mainly from volcanic sulfate cooling; Dr. Vance contends fractured river-barge trade guilds hindered grain redistribution more severely, even conceding crop yields fell somewhat in cool summers.</div> على أي نقطة يتفق الباحثان؟',
    solEn: 'While disputing whether cooling or trade friction was the <em>primary</em> driver, Vance explicitly concedes crop yields fell in cool summers—so both agree <strong>cooler summer temperatures played at least some negative role in 14th-century grain availability</strong>.',
    solAr: 'رغم اختلافهما في السبب المهيمن، يُقرّ فانس صراحة بانخفاض المحاصيل في الصيف البارد؛ ومن ثم يتفقان على أن <strong>انخفاض الحرارة أسهم بدرجة ما في نقص الحبوب</strong>.',
  },
  {
    diff: 'Intermediate',
    qEn: 'RC Business Chart Claim — The scatterplot maps Software Retention % against Annual Training Hours per client across 8 SaaS accounts. A business passage argues "More training linearly guarantees higher retention." Why does Account (30 hrs, 74%) weaken an unconditional linear claim?',
    qAr: 'الانتشار والبيانات في نصوص الأعمال — يعرض رسم الانتشار ساعات التدريب مقابل نسبة الاحتفاظ بالعملاء لثمانية حسابات، وتزعم فقرة أن زيادة التدريب تضمن خطياً احتفاظاً أعلى. كيف يُضعف الحساب ذو ٣٠ ساعة و٧٤٪ هذا التعميم؟',
    solEn: 'Accounts at 20 hours already reach 88% retention, whereas the 30-hour high-training account drops back to 74%—demonstrating <strong>diminishing or non-monotonic returns beyond ~20 hours</strong> (perhaps overwhelmed clients who need extra rescue training still churn).',
    solAr: 'حققت حسابات عند ٢٠ ساعة نسبة احتفاظ ٨٨٪ بينما هبط حساب ٣٠ ساعة إلى ٧٤٪؛ ما يكشف عن <strong>تباطؤ أو انعكاس العائد بعد ٢٠ ساعة</strong> ويفند التعميم الخطي المطلق.',
    fig: {
      type: 'scatter',
      title: 'Client Onboarding Training Hours vs. Retention (%)',
      xlabel: 'Training Hours/Yr',
      ylabel: 'Retention (%)',
      xrange: [0, 35],
      yrange: [55, 95],
      pts: [[5, 62], [10, 74], [15, 83], [20, 88], [22, 87], [25, 82], [30, 74], [32, 71]],
    },
  },
  {
    diff: 'Intermediate',
    qEn: 'RC Scientific Method Chart — <div class="cs-en-quote" dir="ltr" lang="en">Archeobotanists dated Bronze Age drought layers by counting pine pollen grains trapped inside ancient lake mud (bar chart below), assuming low pine counts reflected dry summers.</div> What new discovery would most weaken this paleoclimate proxy?',
    qAr: 'نقد مؤشر علمي بالرسم — <div class="cs-en-quote" dir="ltr" lang="en">Archeobotanists dated Bronze Age drought layers by counting pine pollen grains trapped inside ancient lake mud (bar chart below), assuming low pine counts reflected dry summers.</div> ما الاكتشاف الجديد الذي يضعف تفسير هذا الرسم كمؤشر للجفاف؟',
    solEn: 'Any discovery breaking the unique pine-count -> rainfall link weakens it—for instance, showing that <strong>Bronze Age settlers selectively cleared surrounding pine forests for copper-smelting timber</strong>, lowering pine pollen counts during wet periods too.',
    solAr: 'إثبات أن <strong>سكان العصر البرونزي احتطبوا غابات الصنوبر بكثافة لوقود الصهر</strong> يفسر انخفاض حبوب اللقاح في الطين حتى خلال المواسم الرطبة، فينهار ربطه الحصري بالجفاف.',
    fig: {
      type: 'bars',
      title: 'Pine Pollen Grains per Gram of Lake Sediment',
      xlabel: 'Archaeological Stratum',
      ylabel: 'Pollen Count',
      bars: [
        { label: 'Pre-Settle', value: 84 },
        { label: 'Bronze Age', value: 26, highlight: true },
        { label: 'Post-Abandon', value: 78 },
      ],
    },
  },
  {
    diff: 'Intermediate',
    qEn: 'RC Parallel Application — <div class="cs-en-quote" dir="ltr" lang="en">To eliminate late deliveries, Warehouse W offered drivers a $100 bonus for every week with zero late scans; drivers promptly skipped photographing damaged crates at arrival to preserve scan timestamps, hiding transit breakage until invoicing.</div> Identify the analogous business scenario.',
    qAr: 'التطبيق الموازي — <div class="cs-en-quote" dir="ltr" lang="en">To eliminate late deliveries, Warehouse W offered drivers a $100 bonus for every week with zero late scans; drivers promptly skipped photographing damaged crates at arrival to preserve scan timestamps, hiding transit breakage until invoicing.</div> أي سيناريو إداري يماثل هذه الآلية؟',
    solEn: 'Abstract pattern: rewarding a narrow speed/count metric triggers workers to bypass unmonitored quality checks. The closest analog is <strong>paying call-center staff strictly for sub-3-minute calls, prompting staff to hang up on tricky customer issues prematurely</strong>.',
    solAr: 'النمط المجرد هو مكافأة مؤشر سرعة ضيق فيتجاوزه العاملون بإهمال فحص الجودة غير المراقب؛ ومثيله التام <strong>مكافأة موظفي الدعم على قصر المكالمات مما يدفعهم لإنهاء المكالمات المعقدة قبل حلها</strong>.',
  },

  // Hard (16 items)
  {
    diff: 'Hard',
    qEn: 'CR Hard Boldface — <div class="cs-en-quote" dir="ltr" lang="en">Policy Critic: Municipal bond issuers argue that <strong>subsidizing green transit bonds will cut municipal borrowing costs long-term</strong>. Yet <strong>because compliance auditing requires specialized engineering disclosures costing 1.4% of principal</strong>, <strong>subsidized green bonds actually yield zero net savings unless bond sizes exceed $50 million</strong>.</div> Classify the 1st and 3rd boldface statements.',
    qAr: 'العبارة الغليظة المتقدمة — <div class="cs-en-quote" dir="ltr" lang="en">Policy Critic: Municipal bond issuers argue that <strong>subsidizing green transit bonds will cut municipal borrowing costs long-term</strong>. Yet <strong>because compliance auditing requires specialized engineering disclosures costing 1.4% of principal</strong>, <strong>subsidized green bonds actually yield zero net savings unless bond sizes exceed $50 million</strong>.</div> صنّف العبارتين الغليظتين الأولى والثالثة.',
    solEn: 'Boldface 1 states <strong>a claim made by bond issuers that the Policy Critic challenges</strong> ("Yet..."). Boldface 3 states the critic’s <strong>qualified main conclusion</strong>, supported directly by the 1.4% disclosure-cost premise in Boldface 2.',
    solAr: 'تمثل العبارة الأولى <strong>ادعاءً يطرحه مصدرو السندات ويعارضه الناقد</strong>، بينما تمثل العبارة الثالثة <strong>الاستنتاج الرئيسي المقيد</strong> الذي ينتهي إليه الناقد استناداً إلى تكلفة الإفصاح.',
  },
  {
    diff: 'Hard',
    qEn: 'CR Hard Assumption Chart — <div class="cs-en-quote" dir="ltr" lang="en">As charted below, over the last decade private tutors have prepared 70% of students scoring in the top decile on Exam E, up from 45% twenty years ago. Clearly, private tutoring now plays a substantially larger instructional role in generating top scores than it did twenty years ago.</div> Expose the hidden necessary assumption.',
    qAr: 'افتراض متقدم بالرسم البياني — <div class="cs-en-quote" dir="ltr" lang="en">As charted below, over the last decade private tutors have prepared 70% of students scoring in the top decile on Exam E, up from 45% twenty years ago. Clearly, private tutoring now plays a substantially larger instructional role in generating top scores than it did twenty years ago.</div> اكشف الافتراض الخفي اللازم.',
    solEn: 'The premise tells us top-decile students hired tutors at 70% vs. 45%, but did <em>all test-takers</em> hire tutors at 70% vs. 45% too? The argument must assume <strong>tutors did not merely become equally more common among lower-scoring test-takers (and that already-strong scorers did not simply start hiring tutors as insurance)</strong>.',
    solAr: 'لا بد من افتراض أن <strong>انتشار الدروس الخصوصية لم يرتفع بالنسبة ذاتها لدى عموم المتقدمين الأقل درجة</strong> أو لم يقتصر على استعانة المتفوقين أصلاً بالمدرسين كإجراء احتياطي دون أثر تعليمي أكبر.',
    fig: {
      type: 'bars',
      title: 'Tutoring Incidence Among Top-Decile Exam E Scorers (%)',
      xlabel: 'Cohort Era',
      ylabel: 'Tutoring Rate (%)',
      bars: [
        { label: '20 Yrs Ago', value: 45 },
        { label: 'Last Decade', value: 70, highlight: true },
      ],
    },
  },
  {
    diff: 'Hard',
    qEn: 'CR Hard Assumption (Plan Failure) — <div class="cs-en-quote" dir="ltr" lang="en">Because sodium-ion battery cells operate safely in sub-zero winters without expensive cobalt, Nordic bus agencies should replace their entire regional fleet’s lithium-ion packs with sodium-ion packs this year to shrink lifecycle operating expenses.</div> Which hidden operational assumption must hold?',
    qAr: 'افتراض جدوى الخطة — <div class="cs-en-quote" dir="ltr" lang="en">Because sodium-ion battery cells operate safely in sub-zero winters without expensive cobalt, Nordic bus agencies should replace their entire regional fleet’s lithium-ion packs with sodium-ion packs this year to shrink lifecycle operating expenses.</div> ما الافتراض التشغيلي الضمني اللازم لجدوى الخطة؟',
    solEn: 'Even without cobalt and with winter safety, lower volumetric energy density or premature cycle degradation could force mid-shift charging stops and extra buses. The recommendation depends on assuming <strong>sodium-ion energy density and cycle life do not trigger offsetting route-capacity or premature-replacement expenses</strong>.',
    solAr: 'تفترض التوصية أن <strong>انخفاض كثافة الطاقة أو قصر العمر الدوري لخلايا الصوديوم لن يفرض توقفات شحن إضافية أو استبدالاً مبكراً للبطاريات</strong> يلتهم وفر غياب الكوبالت.',
  },
  {
    diff: 'Hard',
    qEn: 'CR Hard Strengthen — <div class="cs-en-quote" dir="ltr" lang="en">Archaeological trenches at Port N revealed obsidian spear points chemically matched to Volcano V (700 km inland), yet zero coastal ships or pack-animal bones appeared in the same stratum. Researchers nevertheless concluded that specialized overland human porters relayed obsidian directly along mountain footpaths.</div> What new excavation evidence strengthens this conclusion?',
    qAr: 'تقوية متقدمة — <div class="cs-en-quote" dir="ltr" lang="en">Archaeological trenches at Port N revealed obsidian spear points chemically matched to Volcano V (700 km inland), yet zero coastal ships or pack-animal bones appeared in the same stratum. Researchers nevertheless concluded that specialized overland human porters relayed obsidian directly along mountain footpaths.</div> ما الدليل الأثري الذي يقوي فرضية الحمّالين البشر مباشرة؟',
    solEn: 'To distinguish <em>direct mountain relay</em> from casual village-to-village handoffs or lost river trade, finding <strong>waystation campsites along high mountain passes between Volcano V and Port N containing uniform obsidian knapping debitage and footwear wear marks</strong> strongly strengthens direct porter transport.',
    solAr: 'العثور على <strong>محطات استراحة منتظمة عبر الممرات الجبلية الفاصلة تضم مخلفات تصنيع السبج نفسه وعلامات استخدام بشري متكررة</strong> يدعم فرضية القوافل الجبلية المباشرة بقوة.',
  },
  {
    diff: 'Hard',
    qEn: 'CR Hard Weaken (Reverse Causation) — <div class="cs-en-quote" dir="ltr" lang="en">A consumer panel tracked 5,000 households and observed that families owning air-purifying towers reported 32% fewer mild spring allergies during April than neighbor households without purifiers. Manufacturers conclude indoor purifiers prevent spring pollen allergies.</div> What finding decisively weakens via reverse/selection logic?',
    qAr: 'تضعيف متقدم (الاختيار العكسي) — <div class="cs-en-quote" dir="ltr" lang="en">A consumer panel tracked 5,000 households and observed that families owning air-purifying towers reported 32% fewer mild spring allergies during April than neighbor households without purifiers. Manufacturers conclude indoor purifiers prevent spring pollen allergies.</div> ما المعطى الذي ينقض الاستنتاج عبر تحيز السلوك؟',
    solEn: 'Wait: if families who bought purifiers <strong>simultaneously kept windows sealed, used synthetic hypoallergenic bedding, and took pre-season antihistamines at three times the rate of non-owners</strong>, those protective behaviors—not the tower—explain fewer April allergies.',
    solAr: 'إثبات أن <strong>الأسر المالكة لأجهزة تنقية الهواء تحافظ أيضاً على إغلاق النوافذ وتتعاطى مضادات الحساسية الوقائية بمعدل ثلاثة أضعاف جيرانها</strong> يُسند الانخفاض لتلك العادات لا للجهاز.',
  },
  {
    diff: 'Hard',
    qEn: 'CR Hard Evaluate (Two-Way Switch) — <div class="cs-en-quote" dir="ltr" lang="en">After installing AI checkout cameras, Grocer G saw self-checkout shrinkage fall from 3.4% to 1.9% of revenue over six months. Operations leads claim the cameras deterred customer shoplifting.</div> Which diagnostic check cleanly passes the Two-Way Variance Test?',
    qAr: 'تقييم متقدم ثنائي الاتجاه — <div class="cs-en-quote" dir="ltr" lang="en">After installing AI checkout cameras, Grocer G saw self-checkout shrinkage fall from 3.4% to 1.9% of revenue over six months. Operations leads claim the cameras deterred customer shoplifting.</div> أي فحص يجتاز اختبار الاتجاهين لتقييم الفرضية؟',
    solEn: 'Shrinkage combines theft AND unrecorded cashier/barcode scanning errors or vendor spoilage. Ask: <strong>"Did employee receipt audits or vendor-delivery losses at non-camera cashier lanes fall by a similar proportion over the exact same six months?"</strong> (No -> deterring shoplifting; Yes -> storewide operational cleanup).',
    solAr: 'السؤال الحاسم هو: <strong>هل انخفض الفاقد بالقدر ذاته في مسارات المحاسبين التقليدية التي لم تُركب عليها كاميرات ذكاء اصطناعي خلال الأشهر الستة نفسها؟</strong> إذ إن ثباتها يقوي أثر الردع، وانخفاضها يكشف سبباً إدارياً عاماً.',
  },
  {
    diff: 'Hard',
    qEn: 'CR Hard Paradox — <div class="cs-en-quote" dir="ltr" lang="en">Publishing quarterly surgeon mortality rates caused a hospital network’s overall cardiac survival rate to rise; yet statistical auditors discovered that high-risk elderly patients experienced higher average wait delays and worse mortality in the region.</div> Reconcile these statistics.',
    qAr: 'مفارقة متقدمة — <div class="cs-en-quote" dir="ltr" lang="en">Publishing quarterly surgeon mortality rates caused a hospital network’s overall cardiac survival rate to rise; yet statistical auditors discovered that high-risk elderly patients experienced higher average wait delays and worse mortality in the region.</div> فسّر هذه الظاهرة الإحصائية المتناقضة.',
    solEn: 'Public scorecards triggered <strong>risk-averse cream-skimming</strong>: surgeons turned away high-risk elderly surgical candidates to protect personal mortality metrics—improving in-hospital survival percentages among easier cases while stranding complex regional patients.',
    solAr: 'أدى نشر تقارير الوفيات الفردية إلى <strong>انتقاء الحالات الأسهل وتجنّب إجراء العمليات للمرضى المسنين مرتفعي الخطورة</strong>، فارتفع معدل النجاة داخل المستشفى بينما تضرر المرضى المعقدون في المنطقة.',
  },
  {
    diff: 'Hard',
    qEn: 'CR Hard Flaw (Charted Trend Distortion) — The chart compares Average Wage across Senior (up 4%) and Junior (up 5%) roles while total Firm Mean Wage fell 3%. A union rep argues payroll records must contain an arithmetic error. Name the statistical flaw.',
    qAr: 'مغالطة المتوسط الموزون البيانية — يُظهر الرسم صعود أجر الفئة العليا ٤٪ والفئة المبتدئة ٥٪ بينما انخفض متوسط الأجر العام في الشركة ٣٪، فزعم الممثل النقابي وجود خطأ حسابي حتمي. سمّ هذه المغالطة الإحصائية.',
    solEn: 'The rep falls prey to <strong>Simpson’s Paradox (ignoring shifting subgroup weights)</strong>: hiring a large cohort of Junior workers at lower base salaries shifts composition weights downward so the overall firm mean drops even while both subgroups rose.',
    solAr: 'وقع المتحدث في <strong>مفارقة سيمبسون (إغفال تغير أوزان الفئات)</strong>؛ إذ إن تعيين عدد كبير من الموظفين المبتدئين بأجور أدنى يخفض المتوسط العام للشركة رغم ارتفاع أجر كل فئة منفردة.',
    fig: {
      type: 'grouped_bar',
      title: 'Simpson Effect: Subgroup Pay vs. Firm Average',
      categories: ['Senior Tier', 'Junior Tier', 'Firm Mean'],
      series: [
        { name: 'Year 1 ($k)', values: [120, 60, 96], color: 'var(--fig-indigo)' },
        { name: 'Year 2 ($k)', values: [125, 63, 93], color: 'var(--fig-amber)' },
      ],
    },
  },
  {
    diff: 'Hard',
    qEn: 'CR Hard Must-Be-True — <div class="cs-en-quote" dir="ltr" lang="en">No research grant under Program P approves proposals lacking open-data repositories. Moreover, every approved proposal citing clinical trials requires biostatistics sign-off. Proposal K cites clinical trials and received Program P approval.</div> Which two attributes must Proposal K satisfy?',
    qAr: 'استنتاج حتمي مركّب — <div class="cs-en-quote" dir="ltr" lang="en">No research grant under Program P approves proposals lacking open-data repositories. Moreover, every approved proposal citing clinical trials requires biostatistics sign-off. Proposal K cites clinical trials and received Program P approval.</div> ما الشرطان اللذان يلزم تحققهما يقيناً في المقترح الفائز؟',
    solEn: 'From Rule 1 (\\(\\text{Approved} \\implies \\text{Open-Data Repository}\\)) and Rule 2 (\\(\\text{Approved} \\land \\text{Clinical Trials} \\implies \\text{Biostatistics Sign-Off}\\)), Proposal K necessarily has <strong>both an open-data repository and biostatistics sign-off</strong>.',
    solAr: 'بجمع القاعدتين الشرطيتين، يلزم يقيناً أن يشتمل المقترح الفائز على <strong>مستودع بيانات مفتوح وموافقة إحصائية حيوية معاً</strong>.',
  },
  {
    diff: 'Hard',
    qEn: 'CR Dialogue Clash — <div class="cs-en-quote" dir="ltr" lang="en">Nora: Requiring mandatory AI-disclosure badges on student essays preserves academic honesty because graders catch unattributed automation. Samir: Unreliable watermarking detectors misflag non-native English prose 18% of the time; false accusations punish honest writers more severely than undetected drafts harm grading.</div> Identify their exact point of disagreement.',
    qAr: 'نقطة النزاع في الحوار — <div class="cs-en-quote" dir="ltr" lang="en">Nora: Requiring mandatory AI-disclosure badges on student essays preserves academic honesty because graders catch unattributed automation. Samir: Unreliable watermarking detectors misflag non-native English prose 18% of the time; false accusations punish honest writers more severely than undetected drafts harm grading.</div> حدّد موضع الخلاف الدقيق بين المتحدثين.',
    solEn: 'Samir actually rejects mandatory detection enforcement rather than disputing honesty goals: notice Nora advocates <em>student disclosure badges</em> while Samir critiques <em>automated detectors’ 18% false-positive rate</em>—Wait: their net policy disagreement is <strong>whether automated/mandatory AI policing improves net fairness enough to justify false-accusation harm</strong>.',
    solAr: 'يتفقان على أهمية النزاهة الأكاديمية لكنهما يختلفان حول <strong>ما إذا كانت فوائد سياسة الكشف الإلزامي تفوق أضرار الاتهامات الكاذبة التي يولدها عدم دقة الكواشف بنسبة ١٨٪</strong>.',
  },
  {
    diff: 'Hard',
    qEn: 'RC Hard Primary Purpose (4-Paragraph Arc) — <div class="cs-en-quote" dir="ltr" lang="en">P1: Economists long attributed Japan’s 1990s slowdown exclusively to zombie-bank lending. P2: Sectoral micro-data reveal export manufacturers held ample credit yet stopped investing domestically. P3: Demographic aging shrunk expected domestic consumer growth, depressing capital investment return. P4: Thus, banking triage alone could not revive demand without structural productivity reforms.</div> Best whole-passage thesis?',
    qAr: 'الغرض الشامل لأربع فقرات — <div class="cs-en-quote" dir="ltr" lang="en">P1: Economists long attributed Japan’s 1990s slowdown exclusively to zombie-bank lending. P2: Sectoral micro-data reveal export manufacturers held ample credit yet stopped investing domestically. P3: Demographic aging shrunk expected domestic consumer growth, depressing capital investment return. P4: Thus, banking triage alone could not revive demand without structural productivity reforms.</div> ما الأطروحة الجامعة للنص كله؟',
    solEn: 'Correct thesis must capture P1 (challenging the single zombie-bank thesis), P2–P3 (adding demographic/demand-side constraints), and P4 (policy corollary): <strong>to argue that bank-credit problems alone fail to explain the stagnation and propose integrating demand/productivity factors</strong>.',
    solAr: 'الأطروحة الجامعة تربط الفقرات الأربع معاً: <strong>إظهار قصور تفسير أزمة الائتمان المصرفي وحده في شرح التباطؤ، وتبيان أثر العوامل الديموغرافية والطلب والإصلاح الهيكلي</strong>.',
  },
  {
    diff: 'Hard',
    qEn: 'RC Hard EXCEPT Proof — <div class="cs-en-quote" dir="ltr" lang="en">Tidal marsh grasses trap suspended river silt, elevate mudflats vertically by 4 mm annually, buffer coastal storm surges, and sequester organic carbon underground—though heavy nitrogen runoff weakens shallow root mats, causing edge slumping during winter gales.</div> Which claim violates EXCEPT: (1) Vertical elevation gain, (2) Storm buffering, (3) Subsurface carbon storage, (4) Immunity to winter erosion under nitrogen excess?',
    qAr: 'تدقيق الاستثناء المتقدم — <div class="cs-en-quote" dir="ltr" lang="en">Tidal marsh grasses trap suspended river silt, elevate mudflats vertically by 4 mm annually, buffer coastal storm surges, and sequester organic carbon underground—though heavy nitrogen runoff weakens shallow root mats, causing edge slumping during winter gales.</div> أي عبارة تخالف النص (ما عدا)؟',
    solEn: '(1) 4 mm annual elevation, (2) storm-surge buffering, and (3) underground carbon sequestration are all confirmed explicitly. Option <strong>(4) immunity under nitrogen excess</strong> directly contradicts "causes edge slumping during winter gales."',
    solAr: 'الارتفاع العمودي وصد العواصف وتخزين الكربون جميعها مثبتة صراحة؛ أما <strong>مناعة الحواف عند زيادة النيتروجين</strong> فتنقض ما نصت عليه الجملة من انهيار الجذور شتاءً.',
  },
  {
    diff: 'Hard',
    qEn: 'RC Hard Survivorship Chart — The bar chart contrasts reported 5-year profit margin across active franchise stores (19%) vs. the full cohort including 40% closed outlets (4%). If a business author concludes Franchise Brand F averages 19% margins across entrants, what omitted factor refutes the figure?',
    qAr: 'تحيز البقاء البياني في نصوص الأعمال — يقارن الرسم هامش ربح المتاجر المستمرة ١٩٪ مقابل العينة الكاملة شاملة ٤٠٪ من الفروع المغلقة ٤٪. إذا ادّعى مقال أن متوسط ربح السلسلة لكل فرع جديد يبلغ ١٩٪، فما الخطأ المنهجي الفاضح؟',
    solEn: '<strong>Severe survivorship bias:</strong> measuring only currently active stores excludes the 40% of franchisees that failed and exited with negative returns, overstating true expected entrant profitability by nearly fivefold.',
    solAr: '<strong>تحيز البقاء الحاد:</strong> اقتصار القياس على الفروع العاملة حالياً يستبعد ٤٠٪ من الفروع التي أغلقت بخسائر، ما يضخّم الهامش المتوقع للمستثمر الجديد بنحو خمسة أضعاف.',
    fig: {
      type: 'bars',
      title: 'Survivorship Distortion in Franchise Profitability',
      xlabel: 'Sample Definition',
      ylabel: '5-Yr Net Margin (%)',
      bars: [
        { label: 'Active Stores', value: 19, highlight: true },
        { label: 'Full Entrant Cohort', value: 4 },
      ],
    },
  },
  {
    diff: 'Hard',
    qEn: 'RC Hard Science Experiment Control — <div class="cs-en-quote" dir="ltr" lang="en">Neuroscientists sprayed oxytocin nasal spray on volunteers before an investment game and observed 17% larger trust transfers than un-sprayed controls. However, subsequent assays failed to detect the peptide crossing the blood-brain barrier in measurable quantities.</div> How do these two observations shape inference?',
    qAr: 'تفسير تجربة علمية متقدمة — <div class="cs-en-quote" dir="ltr" lang="en">Neuroscientists sprayed oxytocin nasal spray on volunteers before an investment game and observed 17% larger trust transfers than un-sprayed controls. However, subsequent assays failed to detect the peptide crossing the blood-brain barrier in measurable quantities.</div> ماذا يلزم عن اجتماع النتيجتين في النص؟',
    solEn: 'If trust transfers rose 17% despite no detectable peptide crossing the blood-brain barrier (and controls lacked a placebo spray), one can infer <strong>either a peripheral/placebo sensory cue or sub-threshold signaling mediated the trust bump—not direct high-dose brain-barrier diffusion</strong>.',
    solAr: 'ارتفاع الثقة ١٧٪ مع تعذّر رصد عبور المادة للحاجز الدماغي (ودون رذاذ وهمي للضابطة) يرجّح <strong>تأثير الإيحاء الدوائي أو مساراً طرفياً غير مباشر لا عبور الببتيد للدماغ مباشرة</strong>.',
  },
  {
    diff: 'Hard',
    qEn: 'RC Hard Dual-Tab Synthesis Claim — A passage cites a multi-pie breakdown of corporate R&D spend where Basic Science dropped from 28% to 14% even as total R&D dollars doubled. Can an author validly infer that dollar funding for Basic Science fell?',
    qAr: 'مغالطة الحصة النسبية في نص قرائي — يشير نص إلى تراجع حصة البحث الأساسي في ميزانية البحث والتطوير من ٢٨٪ إلى ١٤٪ رغم تضاعف إجمالي ميزانية البحث والتطوير للضعف. هل يصح استنتاج انخفاض الإنفاق الفعلي على البحث الأساسي؟',
    solEn: '<strong>No</strong>—calculating actual dollars gives \\(0.28(100) = 28\\) before vs. \\(0.14(200) = 28\\) after! Cutting a percentage share in half when the total pie doubles leaves absolute Basic Science dollars <strong>completely unchanged</strong>.',
    solAr: '<strong>لا</strong>؛ لأن حساب القيمة الفعلية يُبقيها ثابتة تماماً (نصف النسبة مضروب في ضعف الميزانية يساوي القيمة نفسها دون أي نقصان فعلي).',
    fig: {
      type: 'pie',
      title: 'Post-Doubling Corporate R&D Allocation (Total 2X)',
      slices: [
        { label: 'Applied Product (62%)', value: 62 },
        { label: 'Process Eng (24%)', value: 24 },
        { label: 'Basic Science (14%)', value: 14 },
      ],
    },
  },
  {
    diff: 'Hard',
    qEn: 'RC Hard Quantitative Inference Table — In a climate-policy passage table, Carbon Capture Cost falls from $210/ton (2020) to $130/ton (2025), yet Regional Capture Volume misses its 5 Mt target at 1.8 Mt. What combined business-policy inference follows from the passage data?',
    qAr: 'الاستنتاج المزدوج من جدول السياسة المناخية — في جدول مصاحب لنص بيئي هبطت تكلفة احتجاز الكربون من ٢١٠ إلى ١٣٠ دولاراً للطن لكن الحجم الفعلي بلغ ١٫٨ مليون طن دون المستهدف ٥ ملايين. ما الاستنتاج المتسق من معطيات الجدول؟',
    solEn: 'Despite a 38% per-ton cost drop, volume remains at 36% of target—indicating that <strong>unit cost reductions alone have not sufficed to reach scale targets, pointing to non-cost bottlenecks (such as pipeline permitting or storage siting) or insufficient carbon pricing</strong>.',
    solAr: 'رغم تراجع تكلفة الطن بنسبة ٣٨٪ لم يتحقق سوى ٣٦٪ من الحجم المستهدف؛ ما يثبت أن <strong>خفض تكلفة الوحدة وحده لم يكفِ لبلوغ التوسع المنشود</strong> لوجود عوائق تنظيمية أو تسعيرية أخرى.',
    fig: {
      type: 'two_way_table',
      title: 'Passage Policy Table: Carbon Capture Scale Check',
      rowHeader: 'Metric',
      colHeaders: ['2020 Baseline', '2025 Actual', '2025 Target'],
      rows: [
        ['Cost ($/ton)', '$210', '$130', '$125'],
        ['Captured (Mt)', '0.6', '1.8', '5.0'],
      ],
    },
  },
];

assert.strictEqual(GMATVR_PS_RAW.length, 50, `Expected 50 GMATVR practice items, got ${GMATVR_PS_RAW.length}`);

// ── Strict Bilingual, KaTeX, Figure & Redundancy Audit Helpers ────────────────
function collectBilingualLeaks(obj, trail = '', out = []) {
  if (!obj || typeof obj !== 'object') return out;
  if (Array.isArray(obj)) {
    obj.forEach((v, idx) => collectBilingualLeaks(v, `${trail}[${idx}]`, out));
    return out;
  }
  if (Object.prototype.hasOwnProperty.call(obj, 'en') && Object.prototype.hasOwnProperty.call(obj, 'ar')) {
    if (obj.ar === null || obj.ar === undefined || String(obj.ar).trim() === '') {
      out.push(`${trail}.ar is missing/empty`);
    }
    if (obj.en === null || obj.en === undefined || String(obj.en).trim() === '') {
      out.push(`${trail}.en is missing/empty`);
    }
  }
  for (const [k, v] of Object.entries(obj)) {
    collectBilingualLeaks(v, trail ? `${trail}.${k}` : k, out);
  }
  return out;
}

function collectArabicPurityIssues(obj, trail = '', out = []) {
  if (!obj || typeof obj !== 'object') return out;
  if (Array.isArray(obj)) {
    obj.forEach((v, idx) => collectArabicPurityIssues(v, `${trail}[${idx}]`, out));
    return out;
  }
  if (typeof obj.ar === 'string') {
    const rawAr = obj.ar;
    // Strip legitimate quoted English blocks, KaTeX math blocks, and HTML tags
    const stripped = rawAr
      .replace(/<div\s+class="cs-en-quote"[^>]*>[\s\S]*?<\/div>/g, ' ')
      .replace(/\\\[[\s\S]*?\\\]/g, ' ')
      .replace(/\\\([\s\S]*?\\\)/g, ' ')
      .replace(/https?:\/\/\S+/g, ' ')
      .replace(/<[^>]+>/g, ' ');
    const bareLower = stripped.match(/\b[a-z]{3,}\b/g);
    if (bareLower) {
      out.push(`${trail}.ar has bare lowercase English word(s): ${bareLower.join(', ')}`);
    }
    if (/[A-Za-z][\u0621-\u064A]|[\u0621-\u064A][A-Za-z]/.test(stripped)) {
      out.push(`${trail}.ar glues Latin and Arabic letters`);
    }
    const textCmds = rawAr.match(/\\text\{[^}]*\}/g) || [];
    for (const tc of textCmds) {
      if (/[\u0600-\u06FF]/.test(tc)) {
        out.push(`${trail}.ar contains Arabic inside \\text{...}: ${tc}`);
      }
    }
  }
  for (const [k, v] of Object.entries(obj)) {
    collectArabicPurityIssues(v, trail ? `${trail}.${k}` : k, out);
  }
  return out;
}

function validateKatexTree(obj, trail = '', out = []) {
  if (typeof obj === 'string') {
    const re = /\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g;
    let m;
    while ((m = re.exec(obj)) !== null) {
      const tex = m[1] !== undefined ? m[1] : m[2];
      try {
        katex.renderToString(tex, { throwOnError: true, strict: 'ignore', trust: false });
      } catch (err) {
        out.push(`${trail}: KaTeX error on "${tex}": ${err.message}`);
      }
    }
    return out;
  }
  if (Array.isArray(obj)) {
    obj.forEach((v, idx) => validateKatexTree(v, `${trail}[${idx}]`, out));
    return out;
  }
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      validateKatexTree(v, trail ? `${trail}.${k}` : k, out);
    }
  }
  return out;
}

function verifyTrackBundle(trackId, metaObj, rawChapters, rawPs, emoji, trackLabel, psTitle, psIntro) {
  const { makePracticeSetJson } = require('./tahsili_sci_curr_helpers');

  const chJsons = rawChapters.map((sp) => buildTrackChapter(trackId, emoji, trackLabel, sp));
  const psJson = makePracticeSetJson(psTitle, emoji, psIntro, rawPs);

  // 1. Existing project clean-curricula & AJV/content invariant check
  assertCleanTrackCurricula(trackId, chJsons, psJson);

  // 2. Bilingual non-null/non-empty check across _meta, chapters, and _practice-set
  const bLeaks = [
    ...collectBilingualLeaks(metaObj, `${trackId}._meta`),
    ...chJsons.flatMap((c) => collectBilingualLeaks(c, `${trackId}.${c.id}`)),
    ...collectBilingualLeaks(psJson, `${trackId}._practice-set`),
  ];
  assert.strictEqual(bLeaks.length, 0, `Bilingual nulls/empties in ${trackId}:\n${bLeaks.slice(0, 10).join('\n')}`);

  // 3. Arabic purity check (allowlisted branded/technical terms only in _meta, zero in chapters/PS)
  const arIssues = [
    ...chJsons.flatMap((c) => collectArabicPurityIssues(c, `${trackId}.${c.id}`)),
    ...collectArabicPurityIssues(psJson, `${trackId}._practice-set`),
  ];
  assert.strictEqual(arIssues.length, 0, `Arabic purity failures in ${trackId}:\n${arIssues.slice(0, 15).join('\n')}`);

  // 4. KaTeX parse verification
  const katexErrs = [
    ...validateKatexTree(metaObj, `${trackId}._meta`),
    ...chJsons.flatMap((c) => validateKatexTree(c, `${trackId}.${c.id}`)),
    ...validateKatexTree(psJson, `${trackId}._practice-set`),
  ];
  assert.strictEqual(katexErrs.length, 0, `KaTeX failures in ${trackId}:\n${katexErrs.slice(0, 10).join('\n')}`);

  // 5. Block minimums + figure validation + flashcard check
  const figVal = createFigureValidator();
  const _metaFrontRe = /^(?:format|calculator|delivery|questions|duration|scoring|sections|time|papers?|marks?|grade|exam\s*code|المدة|الأسئلة|الآلة\s*الحاسبة)/i;
  let eligibleCards = 0;
  let chapterFigCount = 0;

  const chPPs = [];
  const chWEs = [];

  chJsons.forEach((ch, idx) => {
    const blks = ch.content.blocks;
    const byKind = (k) => blks.filter((blk) => blk.kind === k);
    assert(byKind('text').length >= 3, `${ch.id}: need >=3 texts`);
    const callouts = byKind('callout');
    assert(callouts.length >= 5, `${ch.id}: need >=5 callouts`);
    const styles = new Set(callouts.map((c) => c.style));
    for (const s of ['def', 'thm', 'tip', 'warn', 'pf']) {
      assert(styles.has(s), `${ch.id}: missing callout style "${s}"`);
    }
    const wes = byKind('workedExampleCard');
    assert(wes.length >= 5, `${ch.id}: need >=5 workedExampleCard`);
    const pps = byKind('practiceProblem');
    assert(pps.length >= 6, `${ch.id}: need >=6 practiceProblem`);
    for (const pp of pps) {
      assert(Array.isArray(pp.hints) && pp.hints.length === 3, `${ch.id}: each PP must have 3 hints`);
    }
    const figs = byKind('figure');
    assert(figs.length >= 2, `${ch.id}: need >=2 figures`);
    for (const f of figs) {
      figVal(f.figure, { text: f.caption.en, text_ar: f.caption.ar });
      chapterFigCount++;
    }
    assert(byKind('table').length >= 1, `${ch.id}: need >=1 table`);
    assert(byKind('explorer').length >= 1, `${ch.id}: need >=1 explorer`);
    const cardBlks = byKind('cards');
    assert(cardBlks.length === 1 && cardBlks[0].items.length === 6, `${ch.id}: need 1 cards block with 6 items`);
    for (const item of cardBlks[0].items) {
      assert(item.value.en.length < 360, `${ch.id}: card value.en >= 360 chars`);
      assert(item.value.ar.length < 360, `${ch.id}: card value.ar >= 360 chars`);
      if (!_metaFrontRe.test(item.label.en) && !_metaFrontRe.test(item.label.ar)) {
        eligibleCards++;
      }
    }
    assert(byKind('seeAlso').length === 1, `${ch.id}: need 1 seeAlso`);
    if (idx === 0) {
      assert(byKind('syllabusMap').length === 1, `${ch.id}: chapter i needs syllabusMap`);
    }

    wes.forEach((w) => chWEs.push({ q: `${w.label.en} ${w.problem.en}`, stem: `${w.label.en} ${w.problem.en}`, text: `${w.label.en} ${w.problem.en}`, stem_ar: `${w.label.ar} ${w.problem.ar}`, sol: w.solution.en }));
    pps.forEach((p) => chPPs.push({ q: p.question.en, stem: p.question.en, text: p.question.en, stem_ar: p.question.ar, sol: p.solution.en }));
  });

  assert(eligibleCards >= 45, `${trackId}: expected >=45 eligible flashcards (got ${eligibleCards})`);

  // 6. Practice set verification (length, solution length, figure count, redundancy)
  assert.strictEqual(psJson.items.length, 50, `${trackId}: practice set must have 50 items`);
  let psFigCount = 0;
  const psCheckItems = psJson.items.map((it, idx) => {
    const solClean = String(it.solution.en || '').replace(/<[^>]+>/g, '').trim();
    assert(solClean.length >= 150, `${trackId} PS #${idx + 1}: sol.en clean length ${solClean.length} < 150`);
    if (it.fig) {
      figVal(it.fig, { text: it.question.en, text_ar: it.question.ar, choices: ['Alpha', 'Beta', 'Gamma', 'Delta'], sol: it.solution.en });
      psFigCount++;
    }
    return { q: it.question.en, stem: it.question.en, text: it.question.en, stem_ar: it.question.ar, sol: it.solution.en, fig: it.fig };
  });

  const repPs = Red.findRepeats(psCheckItems);
  const repPP = Red.findRepeats(chPPs);
  const repWE = Red.findRepeats(chWEs);
  const repAll = Red.findRepeats([...psCheckItems, ...chPPs, ...chWEs]);
  assert.strictEqual(repPs.length, 0, `${trackId}: PS redundancy hits: ${JSON.stringify(repPs.slice(0, 3))}`);
  assert.strictEqual(repPP.length, 0, `${trackId}: PP redundancy hits: ${JSON.stringify(repPP.slice(0, 3))}`);
  assert.strictEqual(repWE.length, 0, `${trackId}: WE redundancy hits: ${JSON.stringify(repWE.slice(0, 3))}`);
  assert.strictEqual(repAll.length, 0, `${trackId}: combined redundancy hits: ${JSON.stringify(repAll.slice(0, 3))}`);

  return { chJsons, psJson, eligibleCards, chapterFigCount, psFigCount };
}

function main() {
  const diRes = verifyTrackBundle(
    'gmatdi',
    GMATDI_META,
    GMATDI_CHAPTERS,
    GMATDI_PS_RAW,
    '📈',
    'GMAT™ Focus Data Insights',
    'GMAT™ Focus Data Insights — 50-Problem Practice Set',
    'Fifty original, calculator-realistic GMAC™ Focus Data Insights problems spanning Data Sufficiency, Table Analysis, Graphics Interpretation, Two-Part Analysis, and Multi-Source Reasoning.'
  );
  assert(diRes.psFigCount >= 16, `gmatdi PS figure count ${diRes.psFigCount} < 16`);

  const vrRes = verifyTrackBundle(
    'gmatvr',
    GMATVR_META,
    GMATVR_CHAPTERS,
    GMATVR_PS_RAW,
    '📘',
    'GMAT™ Focus Verbal Reasoning',
    'GMAT™ Focus Verbal Reasoning — 50-Problem Practice Set',
    'Fifty original GMAC™ Focus Verbal Reasoning problems spanning Critical Reasoning (Boldface, Assumptions, Strengthen/Weaken/Evaluate, Paradox/Flaws/Inference) and Reading Comprehension.'
  );
  assert(vrRes.psFigCount >= 15, `gmatvr PS figure count ${vrRes.psFigCount} < 15`);

  // Emit JSON files for gmatdi and gmatvr
  const emitTrack = (metaObj, res) => {
    const dir = path.join(ROOT, 'content', metaObj.id);
    writeJson(path.join(dir, '_meta.json'), metaObj);
    res.chJsons.forEach((ch) => writeJson(path.join(dir, `${ch.id}.json`), ch));
    writeJson(path.join(dir, '_practice-set.json'), res.psJson);
  };
  emitTrack(GMATDI_META, diRes);
  emitTrack(GMATVR_META, vrRes);

  // Emit Nunjucks syllabus hub pages via exact makeTrackIndexNjk helper
  const diNjk = makeTrackIndexNjk({
    id: 'gmatdi',
    pfx: 'gmatdi',
    icon: '📈',
    enTitle: 'GMAT™ Focus — Data Insights Syllabus',
    enDesc: 'Complete GMAC Data Insights prep: 8 bilingual units, 50 practice items, and 1,280 verified items across DS, Table Analysis, Graphics Interpretation, Two-Part Analysis & MSR.',
    keywords: ['GMAT Focus', 'Data Insights', 'Data Sufficiency', 'Table Analysis', 'Graphics Interpretation', 'Two-Part Analysis', 'Multi-Source Reasoning'],
  });
  const vrNjk = makeTrackIndexNjk({
    id: 'gmatvr',
    pfx: 'gmatvr',
    icon: '📘',
    enTitle: 'GMAT™ Focus — Verbal Reasoning Syllabus',
    enDesc: 'Complete GMAC Verbal Reasoning prep (CR & RC only, Sentence Correction retired): 8 bilingual units, 50 practice items, and 1,280 verified items.',
    keywords: ['GMAT Focus', 'Verbal Reasoning', 'Critical Reasoning', 'Reading Comprehension', 'Boldface', 'Negation Test'],
  });

  fs.mkdirSync(path.join(ROOT, 'src', 'gmatdi'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'src', 'gmatvr'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'src', 'gmatdi', 'index.njk'), diNjk, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'src', 'gmatvr', 'index.njk'), vrNjk, 'utf8');

  console.log(
    JSON.stringify(
      {
        status: 'OK',
        gmatdi: {
          chapters: diRes.chJsons.length,
          practiceSetItems: diRes.psJson.items.length,
          chapterFigures: diRes.chapterFigCount,
          practiceSetFigures: diRes.psFigCount,
          totalValidatedFigures: diRes.chapterFigCount + diRes.psFigCount,
          eligibleFlashcards: diRes.eligibleCards,
          cappedDeckSize: Math.min(45, diRes.eligibleCards),
        },
        gmatvr: {
          chapters: vrRes.chJsons.length,
          practiceSetItems: vrRes.psJson.items.length,
          chapterFigures: vrRes.chapterFigCount,
          practiceSetFigures: vrRes.psFigCount,
          totalValidatedFigures: vrRes.chapterFigCount + vrRes.psFigCount,
          eligibleFlashcards: vrRes.eligibleCards,
          cappedDeckSize: Math.min(45, vrRes.eligibleCards),
        },
      },
      null,
      2
    )
  );
}

main();
