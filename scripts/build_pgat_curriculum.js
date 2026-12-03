#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { b, CH_RICH, EXAMPLES_BY_CH } = require('./pgat_curriculum_data');
const { PRACTICE_BY_CH, PS_50 } = require('./pgat_curriculum_practice');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'content', 'pgat');
fs.mkdirSync(OUT_DIR, { recursive: true });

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
  id: 'pgat',
  chapterOrder: [
    'pgat-about',
    'pgat-arithmetic-ratios',
    'pgat-algebra-equations',
    'pgat-quant-comparisons',
    'pgat-geometry-spatial',
    'pgat-logic-deduction',
    'pgat-sequences-patterns',
    'pgat-data-probability',
  ],
  meta: {
    title: b(
      'Post-Graduate Qudrat (PGAT · Qiyas)',
      'اختبار القدرات العامة للجامعيين (قياس)'
    ),
    subtitle: b(
      'Quantitative, Logical Syllogisms, Sequences & Spatial Reasoning for ETEC / Qiyas Post-Graduate General Aptitude Test (Digital CBT · No Calculator)',
      'الاستعداد الشامل لاختبار القدرات العامة للجامعيين (هيئة تقويم التعليم والتدريب — قياس): الكمي المتقدم، المقارنات الكمية، المنطق والاستنتاج، المتتابعات والأنماط، والاستدلال المكاني — محوسب بدون حاسبة'
    ),
    level: 'Standard',
    color: 'var(--indigo)',
    icon: '🎓',
    examBoard: 'ETEC / Qiyas',
    scopeNotice: b(
      '<strong>Coverage Scope (ETEC / Qiyas PGAT):</strong> ClipSAT covers 100% of the <strong>Quantitative, Logical/Deductive, Sequences &amp; Patterns, Data Interpretation, and Spatial Shapes</strong> components of Saudi Arabia’s Post-Graduate General Aptitude Test. Arabic Verbal comprehension &amp; analogy passages (القسم اللفظي) sit outside ClipSAT’s mathematics scope.',
      '<strong>نطاق التغطية (قياس — قدرات الجامعيين):</strong> يغطي ClipSAT جميع المحاور الرياضية والمنطقية والتحليلية في اختبار القدرات العامة للجامعيين بالكامل (الاستدلال الكمي، المقارنات الكمية، المنطق الرياضي والاستنتاج، المتتابعات والمصفوفات، والهندسة والاستدلال المكاني)، بينما يقع القسم اللفظي اللغوي خارج نطاق منصة الرياضيات.'
    ),
    tags: [
      'PGAT',
      'Qiyas',
      'ETEC',
      'Saudi',
      'Postgraduate',
      'Logic',
      'Quantitative',
    ],
    officialLinks: [
      {
        label: b('ETEC Official Portal — Post-Graduate GAT', 'البوابة الرسمية — اختبار القدرات العامة للجامعيين (قياس)'),
        url: 'https://etec.gov.sa/ar/service/GeneralAptitudeTestforUniversityGraduates/servicegoal',
        note: b('Education and Training Evaluation Commission (ETEC) — PGAT policies, CBT format & score scaling', 'هيئة تقويم التعليم والتدريب — سياسات الاختبار المحوسب للجامعيين ومعايير التصحيح'),
      },
      {
        label: b('Qiyas Candidate Services Portal', 'ملف المستفيد — المركز الوطني للقياس'),
        url: 'https://etec.gov.sa/en/service/GeneralAptitudeTestforUniversityGraduates/serviceSublist',
        note: b('Booking Digital CBT sittings at Qiyas centers for Master’s, PhD & Military Officer tracks', 'حجز مواعيد الاختبار المحوسب في مقرات قياس للدراسات العليا والكليات العسكرية والابتعاث'),
      },
    ],
    downloadsInfo: {
      introText: b(
        'Study Saudi PGAT offline: download 8 bilingual chapter worksheets (with answer keys), 10 printable model CBT exams, or print any chapter guide directly.',
        'ذاكر قدرات الجامعيين دون اتصال بالإنترنت: نزّل ٨ أوراق عمل متخصصة مع نماذج الإجابة، و١٠ اختبارات محاكاة كاملة، أو اطبع دليل كل محور مباشرة.'
      ),
      pdfCardTitle: b('PGAT notes & worked guides', 'مذكرة قدرات الجامعيين والأمثلة المحلولة'),
      pdfCardDescription: b(
        'All eight chapters covering quantitative speed tactics, logical syllogisms, sequences, and 3D spatial cubes cleanly formatted for print.',
        'جميع الفصول الثمانية مع استراتيجيات الحل الذهني والقياس المنطقي والمتتابعات والقدرة المكانية جاهزة للطباعة.'
      ),
      docxCardDescription: b(
        'Editable Word packet (.docx) with crisp native equations for classroom workshops and graduate prep cohorts.',
        'ملف Word قابل للتحرير بمعادلات أصلية جاهز للحقائب التدريبية ودورات الدراسات العليا.'
      ),
      worksheetLibraryText: b(
        '8 original ClipSAT PGAT unit worksheets + 10 printable full-length Digital CBT mock exams with worked solutions — free to download and print.',
        '٨ أوراق عمل متخصصة لوحدات قدرات الجامعيين بالإضافة إلى ١٠ نماذج اختبارات محاكاة كاملة مع مفاتيح الإجابة والحلول التفصيلية.'
      ),
    },
    pageHeader: {
      eyebrow: b('SAUDI GRADUATE ADMISSIONS · ETEC / QIYAS DIGITAL CBT', 'اختبارات القبول للدراسات العليا · هيئة تقويم التعليم والتدريب (قياس)'),
      h1: b('PGAT — Post-Graduate Qudrat (قدرات الجامعيين)', 'اختبار القدرات العامة للجامعيين (قياس — PGAT)'),
      stats: [
        { label: b('Exam Board', 'الجهة المنظمة'), value: b('ETEC / Qiyas (Saudi Arabia)', 'هيئة تقويم التعليم والتدريب — قياس') },
        { label: b('Delivery & Sections', 'نظام التقديم'), value: b('Digital CBT · 6 Locked Sections · No Calculator', 'محوسب فقط · ٦ أقسام مقفلة · بدون حاسبة') },
        { label: b('Core Pillars', 'المحاور المغطاة'), value: b('Quant · Comparisons · Logic · Sequences · Spatial', 'كمي · مقارنات · منطق واستنتاج · متتابعات · مكاني') },
        { label: b('Score Scale', 'سلم الدرجات'), value: b('100-Point Qiyas Scale (Mean 65, SD 10)', 'مقياس من ١٠٠ درجة (متوسط ٦٥)') },
      ],
    },
    testGenerator: {
      hasFullExam: true,
      examTitle: 'ETEC / Qiyas PGAT — Post-Graduate General Aptitude Test',
      sections: [
        'Section 1–2: Quantitative Problem Solving & Comparisons (40 Qs · No Calc)',
        'Section 3–4: Logical Deduction, Syllogisms & Data Analysis (40 Qs · No Calc)',
        'Section 5–6: Sequences, Matrix Patterns & Spatial Shapes (40 Qs · No Calc)',
      ],
      introText: b(
        'Generate an authentic ETEC / Qiyas Post-Graduate General Aptitude (قدرات الجامعيين) exam from ClipSAT’s 1,280-item verified bilingual bank, strictly No Calculator with ~28% Quantitative Comparisons, Syllogisms, Sequences, and Spatial Figures.',
        'ولّد اختبار قدرات جامعيين مطابقاً لمعايير مركز قياس من بنك ClipSAT المحقق المكوّن من ١٬٢٨٠ سؤالاً ثنائي اللغة (بدون آلة حاسبة، وبنسبة مقارنات كمية ومنطق ومتتابعات وأشكال مكانية مطابقة للاختبار المحوسب).'
      ),
      examDescription: b(
        'Follows official Qiyas PGAT CBT constraints: 120 quantitative/analytical items across 6 time-locked sections (125 minutes total, strictly No Calculator) with bilingual AR/EN/Both toggles and instant 100-point scale scoring.',
        'يطابق ضوابط قياس الرسمية للجامعيين: ١٢٠ سؤالاً موزعاً على ٦ أقسام زمنية (١٢٥ دقيقة، منع تام للحاسبة) مع تبديل فوري بين العربية والإنجليزية وتقدير الدرجة من ١٠٠.'
      ),
      examButtonLabel: b('Generate Full PGAT CBT Exam (120 Q · 125 min) ↻', 'توليد اختبار قدرات الجامعيين الشامل (١٢٠ سؤالاً) ↻'),
      examMinutesArg: 125,
      exams: [
        {
          examTitle: 'ETEC / Qiyas PGAT — Post-Graduate General Aptitude Test',
          examButtonLabel: b('Generate Full PGAT CBT Exam (120 Q · 125 min) ↻', 'توليد اختبار قدرات الجامعيين الشامل (١٢٠ سؤالاً) ↻'),
        },
        {
          examTitle: 'PGAT Single Section Sprint (24 Qs · 25 min)',
          examButtonLabel: b('Generate Single PGAT Section Sprint (24 Q · 25 min) ↻', 'توليد قسم واحد سريع (٢٤ سؤالاً · ٢٥ د) ↻'),
        },
        {
          examTitle: 'PGAT Logic, Sequences & Spatial Drill (30 Qs)',
          examButtonLabel: b('Generate Logic, Sequences & Spatial Drill (30 Q) ↻', 'توليد تدريب المنطق والمتتابعات والأشكال (٣٠ سؤالاً) ↻'),
        },
      ],
    },
  },
};

fs.writeFileSync(path.join(OUT_DIR, '_meta.json'), JSON.stringify(META, null, 2) + '\n', 'utf8');

const DOMAINS = {
  about: 'PGAT Quantitative Pacing & Estimation',
  arith: 'Arithmetic, Ratios & Financial Math',
  alg: 'Algebra, Exponents & Inequalities',
  qc: 'Graduate Quantitative Comparisons',
  geo: 'Geometry & Spatial Shapes Reasoning',
  logic: 'Logical & Analytical Deduction',
  seq: 'Sequences & Matrix Patterns',
  data: 'Data Interpretation, Statistics & Probability',
};
const ALL_DOMAINS = Object.values(DOMAINS);

const CHAPTER_SPECS = [
  {
    id: 'pgat-about',
    num: 'i',
    titleEn: 'PGAT Format, 6-Section CBT Pacing & Speed Tactics',
    titleAr: 'نظام اختبار قدرات الجامعيين (قياس) واستراتيجيات الحل السريع',
    badges: ['Format & CBT Strategy', 'No calculator'],
    domainList: ALL_DOMAINS,
    fig1: {
      type: 'bars',
      title: 'ETEC / Qiyas PGAT Component Distribution (%)',
      xLabel: 'Analytical Component',
      yLabel: 'Weight (%)',
      labels: ['Quant & Ratios', 'Comparisons', 'Logic & Syllogisms', 'Sequences', 'Spatial & Geo'],
      values: [28, 18, 20, 16, 18],
    },
    fig1CapEn: 'Weight breakdown across PGAT analytical components covered on ClipSAT: Mental Quantitative, Quantitative Comparisons, Deductive Logic, Sequences, and Spatial Shapes.',
    fig1CapAr: 'التوزيع النسبي لمحاور قدرات الجامعيين الكمية والمنطقية والتحليلية والمكانية على منصة ClipSAT.',
    fig2: {
      type: 'plot',
      title: 'Qiyas 100-Point Scale vs. Raw Accuracy Trajectory',
      xl: [40, 100],
      yl: [55, 102],
      fns: ['50 + 0.5*x'],
      pts: [[50, 75], [70, 85], [85, 92.5]],
    },
    fig2CapEn: 'Projected Qiyas scaled benchmark increases smoothly with higher raw section accuracy; completing all 24 items per locked section avoids lost easy points.',
    fig2CapAr: 'علاقة الدقة الأولية بالدرجة الموزونة على مقياس قياس (من ١٠٠) مع أهمية عدم ترك أي سؤال فارغ.',
    explorer: {
      title: b('⊙ Explorer · PGAT 6-Section CBT Pacing & 100-Scale Simulator', '⊙ مستكشف · محاكي توقيت الأقسام الستة ومقياس قياس للجامعيين'),
      canvasId: 'pgatAboutCanvas',
      ariaLabel: b('Interactive PGAT CBT pacing and 100-point Qiyas scale projector', 'مستكشف تفاعلي لتوقيت أقسام قدرات الجامعيين والدرجة الموزونة'),
      dataPanel: {
        btnId: 'pgatAboutDataBtn',
        panelId: 'pgatAboutDataPanel',
        descId: 'pgatAboutDataDesc',
        rowsId: 'pgatAboutDataRows',
        caption: b('Simulated PGAT Qiyas scale score and pacing per item', 'جدول نتائج محاكاة قدرات الجامعيين ومعدل الزمن'),
        columns: [b('Metric', 'المقياس'), b('Projected Output', 'القيمة المتوقعة')],
      },
      controls: [
        { id: 'pgatAboutSecAcc', label: b('Accuracy <b>\\(r =\\)</b>', 'نسبة الدقة <b>\\(r =\\)</b>'), min: 40, max: 100, value: 80, step: 5, valueDisplayId: 'pgatAboutSecAccV', valueDisplay: '80%', ariaLabel: b('Section accuracy percentage', 'نسبة الدقة') },
        { id: 'pgatAboutSkipped', label: b('Unanswered / Section <b>\\(u =\\)</b>', 'الأسئلة المتروكة <b>\\(u =\\)</b>'), min: 0, max: 6, value: 0, step: 1, valueDisplayId: 'pgatAboutSkippedV', valueDisplay: '0', ariaLabel: b('Unanswered items per section', 'عدد الأسئلة المتروكة') },
      ],
      readouts: [
        { id: 'pgatAboutScore', label: b('Qiyas Score (/100)', 'الدرجة التقديرية (/100)'), colorClass: 'indigo', value: '90' },
        { id: 'pgatAboutPace', label: b('Active Pace (25m / Sec)', 'المعدل الزمني (٢٥ د)'), colorClass: 'amber', value: '62.5 s/Q' },
        { id: 'pgatAboutTier', label: b('Admissions Standing', 'المستوى التنافسي'), value: 'Top 5% (PhD / Scholarship)' },
      ],
      note: b('Adjust accuracy and skipped items to observe why answering every question across all 6 locked sections maximizes graduate admission competitiveness.', 'حرّك المؤشرات لملاحظة أثر الدقة وتعبئة جميع الأسئلة قبل قفل كل قسم في الدرجة النهائية على مقياس قياس.'),
    },
    tableCaptionEn: 'Comparison of Saudi High-School GAT (Qudrat) vs. Post-Graduate PGAT',
    tableCaptionAr: 'أبرز الفروق المنهجية بين قدرات الثانوية العامة وقدرات الجامعيين',
    headers: [b('Dimension', 'وجه المقارنة'), b('GAT High School (Qudrat)', 'قدرات الثانوية العامة'), b('PGAT Graduate (قدرات الجامعيين)', 'قدرات الجامعيين (قياس)')],
    rows: [
      [b('Target Cohort', 'الفئة المستهدفة'), b('High school graduates (university entry)', 'خريجو الثانوية للقبول بالبكالوريوس'), b('University graduates (Master’s, PhD, Military Officers, Scholarships)', 'خريجو البكالوريوس للماجستير والدكتوراه والابتعاث')],
      [b('Unique Analytical Modules', 'المحاور الإضافية'), b('Verbal + Quantitative only', 'لفظي وكمي أساسي'), b('Quantitative + Logical Syllogisms + Critical Deduction + Sequences + Spatial Shapes + Verbal', 'كمي متقدم + مقارنات + منطق واستدلال + متتابعات ومصفوفات + استدلال مكاني + لفظي')],
      [b('Delivery Format', 'أسلوب الاختبار'), b('Digital CBT & Paper options', 'محوسب وورقي'), b('100% Digital CBT (6 timed locked sections · ~120 Qs · No Calc)', 'محوسب فقط (٦ أقسام مقفلة زمنياً · بدون آلة حاسبة)')],
    ],
    syllabusMap: {
      title: '📊 ETEC / Qiyas PGAT — Analytical & Quantitative Syllabus Blueprint',
      note: 'Covers 100% of Quantitative, Comparisons, Logic/Deduction, Sequences/Patterns, Geometry/Spatial, and Data Analysis across 8 structured chapters (1,280 verified bilingual Qs, strictly No Calculator).',
      rows: [
        { topic: 'Mental Arithmetic, Percentages, Ratios & Financial Math', barPercent: 18, pctText: '~18%', tags: [{ text: 'pgat-arithmetic-ratios', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Algebra, Exponents, Radicals & Inequalities', barPercent: 14, pctText: '~14%', tags: [{ text: 'pgat-algebra-equations', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Graduate Quantitative Comparisons (Col A vs. Col B)', barPercent: 18, pctText: '~18%', tags: [{ text: 'pgat-quant-comparisons', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Geometry, Mensuration & Spatial Cube Folding', barPercent: 18, pctText: '~18%', tags: [{ text: 'pgat-geometry-spatial', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Mathematical Logic, Syllogisms & Analytical Deduction', barPercent: 12, pctText: '~12%', tags: [{ text: 'pgat-logic-deduction', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Numerical Sequences, Series & Matrix Patterns', barPercent: 10, pctText: '~10%', tags: [{ text: 'pgat-sequences-patterns', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Data Interpretation, Charts, Statistics & Probability', barPercent: 10, pctText: '~10%', tags: [{ text: 'pgat-data-probability', className: 'sat-tag', style: 'font-size:11px' }] },
      ],
    },
    seeAlso: [
      { label: 'Mental Arithmetic, Ratios & Financial Math', chapterId: 'pgat-arithmetic-ratios', trackId: 'pgat' },
      { label: 'Graduate Quantitative Comparisons', chapterId: 'pgat-quant-comparisons', trackId: 'pgat' },
      { label: 'GAT Qudrat Strategy', chapterId: 'qud-about', trackId: 'qudrat' },
    ],
  },
  {
    id: 'pgat-arithmetic-ratios',
    num: '1',
    titleEn: 'Mental Arithmetic, Percentages, Ratios & Financial Math',
    titleAr: 'الحساب الذهني، النسب المئوية، التناسب، والمعاملات المالية',
    badges: ['Ch.1 Arithmetic & Ratios', 'No calculator'],
    domainList: [DOMAINS.arith],
    fig1: {
      type: 'bars',
      title: 'Benchmark Fraction-to-Percent Values for No-Calc Speed',
      xLabel: 'Unit Fraction',
      yLabel: 'Percentage (%)',
      labels: ['1/12', '1/9', '1/8', '1/7', '1/6', '1/5'],
      values: [8.33, 11.11, 12.5, 14.29, 16.67, 20],
    },
    fig1CapEn: 'Memorizing exact benchmark equivalents eliminates long division on percentage, VAT, and discount problems under the 55-second clock.',
    fig1CapAr: 'حفظ القيم المئوية للكسور المرجعية يختصر عمليات القسمة المطولة في مسائل الضرائب والنسب والخصومات.',
    fig2: {
      type: 'numberline',
      min: 0,
      max: 120,
      step: 20,
      title: 'Weighted Mixture Balance (15% and 35% Blending Toward 23%)',
      points: [
        { x: 15, label: '15% Sol B', color: '#2b5ba8' },
        { x: 23, label: 'Mix 23%', color: '#c8902a' },
        { x: 35, label: '35% Sol A', color: '#059669' },
      ],
    },
    fig2CapEn: 'In weighted averages and mixtures, distance ratio |c₂ − c_mix| : |c_mix − c₁| gives the exact blending ratio instantaneously.',
    fig2CapAr: 'نسبة المزج بين تركيزين تساوي مقلوب بعد كل منهما عن المتوسط الموزون على خط الأعداد.',
    explorer: {
      title: b('⊙ Explorer · Mixture Balance & Successive Rate Visualizer', '⊙ مستكشف · ميزان الخلط الموزون وتوازن النسب'),
      canvasId: 'pgatArithCanvas',
      ariaLabel: b('Interactive mixture concentration and ratio balance canvas', 'مستكشف تفاعلي لنسب الخلط والمتوسط المرجح'),
      dataPanel: {
        btnId: 'pgatArithDataBtn',
        panelId: 'pgatArithDataPanel',
        descId: 'pgatArithDataDesc',
        rowsId: 'pgatArithDataRows',
        caption: b('Live weighted blend concentration and inverse distance ratio', 'بيانات نسبة المزج والتركيز الناتج'),
        columns: [b('Parameter', 'المتغير'), b('Value', 'القيمة')],
      },
      controls: [
        { id: 'pgatMixC1', label: b('Conc A <b>\\(c_1 =\\)</b>', 'تركيز أ <b>\\(c_1 =\\)</b>'), min: 5, max: 45, value: 15, step: 5, valueDisplayId: 'pgatMixC1V', valueDisplay: '15%', ariaLabel: b('Concentration A', 'تركيز أ') },
        { id: 'pgatMixC2', label: b('Conc B <b>\\(c_2 =\\)</b>', 'تركيز ب <b>\\(c_2 =\\)</b>'), min: 55, max: 95, value: 75, step: 5, valueDisplayId: 'pgatMixC2V', valueDisplay: '75%', ariaLabel: b('Concentration B', 'تركيز ب') },
        { id: 'pgatMixShare', label: b('Share of A <b>\\(w_A =\\)</b>', 'حصة أ <b>\\(w_A =\\)</b>'), min: 10, max: 90, value: 40, step: 10, valueDisplayId: 'pgatMixShareV', valueDisplay: '40%', ariaLabel: b('Weight fraction A', 'نسبة حجم أ') },
      ],
      readouts: [
        { id: 'pgatMixAvg', label: b('Blended Target', 'التركيز الموزون'), colorClass: 'indigo', value: '51.0%' },
        { id: 'pgatMixRatio', label: b('Ratio A : B', 'النسبة أ : ب'), colorClass: 'amber', value: '2 : 3' },
        { id: 'pgatMixGain', label: b('VAT +15% Equivalent', 'مع ضريبة ١٥٪'), value: '× 1.15' },
      ],
      note: b('The blended concentration always stays strictly between c₁ and c₂, pulling closer to whichever component holds more volume.', 'يبقى المتوسط الموزون دائماً بين القيمتين، وينجذب باتجاه المكوّن ذي الوزن الأكبر.'),
    },
    tableCaptionEn: 'Mental Speed Toolkit for Graduate Financial, Ratio & Rate Problems',
    tableCaptionAr: 'قوانين الحساب السريع للنسب المئوية والضرائب ومعدلات الإنجاز',
    headers: [b('Topic', 'الموضوع'), b('Fast Rule', 'القانون السريع'), b('PGAT Benchmark', 'تطبيق قياس نموذجي')],
    rows: [
      [b('Reverse 15% VAT', 'السعر قبل ضريبة ١٥٪'), b('\\(P_0 = \\frac{P_{\\text{VAT}}}{1.15} = \\frac{20}{23} P_{\\text{VAT}}\\)', '\\(P_0 = \\frac{P_{\\text{VAT}}}{1.15} = \\frac{20}{23} P_{\\text{VAT}}\\)'), b('2300 SAR inclusive -> 2000 SAR base', '٢٣٠٠ ريال شامل الضريبة يعطي ٢٠٠٠ ريال أصلاً')],
      [b('Successive Change', 'النسبة المتعاقبة'), b('\\(p + q + \\frac{pq}{100}\\%\\)', '\\(p + q + \\frac{pq}{100}\\%\\)'), b('+20% then -20% => -4% net', 'زيادة ٢٠٪ ثم خصم ٢٠٪ = نقص ٤٪')],
      [b('Equal-Distance Avg Speed', 'متوسط السرعتين'), b('\\(\\frac{2v_1 v_2}{v_1 + v_2}\\)', '\\(\\frac{2v_1 v_2}{v_1 + v_2}\\)'), b('60 and 90 km/h -> 72 km/h', '٦٠ و٩٠ كم/س يعطي ٧٢ كم/س')],
    ],
    seeAlso: [
      { label: 'Algebra, Exponents & Inequalities', chapterId: 'pgat-algebra-equations', trackId: 'pgat' },
      { label: 'Graduate Quantitative Comparisons', chapterId: 'pgat-quant-comparisons', trackId: 'pgat' },
    ],
  },
  {
    id: 'pgat-algebra-equations',
    num: '2',
    titleEn: 'Algebra, Exponents, Radicals & Inequalities',
    titleAr: 'الجبر، الأسس والجذور، المعادلات والمتباينات',
    badges: ['Ch.2 Algebra & Exponents', 'No calculator'],
    domainList: [DOMAINS.alg],
    fig1: {
      type: 'plot',
      title: 'Quadratic Inequality Sign Intervals: y = x^2 - 2x - 3',
      xl: [-3, 5],
      yl: [-5, 6],
      fns: ['x*x - 2*x - 3'],
      pts: [[-1, 0], [1, -4], [3, 0]],
    },
    fig1CapEn: 'The square-lattice graph visualizes where \\(x^2 - 2x - 3 \\lt 0\\) holds: cleanly between roots \\((-1, 3)\\).',
    fig1CapAr: 'يوضح الرسم على الشبكة المربعة مجال تحقق المتباينة التربيعية سالبةً بين الجذرين \\((-1, 3)\\).',
    fig2: {
      type: 'numberline',
      min: -4,
      max: 7,
      step: 1,
      title: 'Absolute Value Interval |x - 2| <= 3 on Number Line',
      points: [
        { x: -1, label: '-1 (lower)', color: '#dc2626' },
        { x: 2, label: 'center 2', color: '#2b5ba8' },
        { x: 5, label: '5 (upper)', color: '#dc2626' },
      ],
    },
    fig2CapEn: 'Distance inequality \\(|x - 2| \\le 3\\) spans exactly radius 3 on either side of center 2: closed interval \\([-1, 5]\\).',
    fig2CapAr: 'تمثل متباينة القيمة المطلقة المسافة حول المركز ٢ بمقدار ٣ وحدات يميناً ويساراً لتغطي \\([-1, 5]\\).',
    explorer: {
      title: b('⊙ Explorer · Square-Lattice Quadratic Roots & Inequality Explorer', '⊙ مستكشف · جذور المعادلة التربيعية وإشارة الدالة على الشبكة المربعة'),
      canvasId: 'pgatAlgCanvas',
      ariaLabel: b('Square-lattice quadratic discriminant and sign interval explorer', 'مستكشف المميز وإشارة المعادلة التربيعية على شبكة مربعة'),
      dataPanel: {
        btnId: 'pgatAlgDataBtn',
        panelId: 'pgatAlgDataPanel',
        descId: 'pgatAlgDataDesc',
        rowsId: 'pgatAlgDataRows',
        caption: b('Quadratic discriminant, vertex minimum, and real roots', 'بيانات المميز والرأس والجذور الحقيقية'),
        columns: [b('Property', 'الخاصية'), b('Value', 'القيمة')],
      },
      controls: [
        { id: 'pgatAlgB', label: b('Linear Coeff <b>\\(b =\\)</b>', 'معامل س <b>\\(b =\\)</b>'), min: -6, max: 6, value: -2, step: 1, valueDisplayId: 'pgatAlgBV', valueDisplay: '-2', ariaLabel: b('Coefficient b', 'المعامل b') },
        { id: 'pgatAlgC', label: b('Constant <b>\\(c =\\)</b>', 'الحد الثابت <b>\\(c =\\)</b>'), min: -6, max: 5, value: -3, step: 1, valueDisplayId: 'pgatAlgCV', valueDisplay: '-3', ariaLabel: b('Constant c', 'الحد الثابت c') },
      ],
      readouts: [
        { id: 'pgatAlgDisc', label: b('Discriminant Δ', 'المميز Δ'), colorClass: 'indigo', value: '16' },
        { id: 'pgatAlgRoots', label: b('Real Roots', 'الجذور'), colorClass: 'amber', value: '-1.00, 3.00' },
        { id: 'pgatAlgVert', label: b('Vertex Minimum', 'رأس القطع'), value: '(1.00, -4.00)' },
      ],
      note: b('Watch how negative discriminant (b² - 4c < 0) lifts the entire parabola above the x-axis with zero real roots.', 'راقب متى يصبح المميز سالباً ليرتفع المنحنى بالكامل فوق محور السينات بلا جذور حقيقية.'),
    },
    tableCaptionEn: 'Essential PGAT Algebraic Identities & Radical Rules',
    tableCaptionAr: 'المتطابقات الجبرية الأساسية وقواعد الأسس والجذور في قدرات الجامعيين',
    headers: [b('Identity / Rule', 'المتطابقة'), b('Formula', 'الصيغة'), b('PGAT Application', 'التطبيق المباشر')],
    rows: [
      [b('Difference of Squares', 'الفرق بين مربعين'), b('\\(a^2 - b^2 = (a-b)(a+b)\\)', '\\(a^2 - b^2 = (a-b)(a+b)\\)'), b('Products near squares & simplifying fractions', 'حساب الفروق بين مربعات كبيرة في ثوانٍ')],
      [b('Reciprocal Square', 'مربع المقلوب'), b('\\((x \\pm \\tfrac{1}{x})^2 = x^2 + \\tfrac{1}{x^2} \\pm 2\\)', '\\((x \\pm \\tfrac{1}{x})^2 = x^2 + \\tfrac{1}{x^2} \\pm 2\\)'), b('Find x² + 1/x² without solving for x', 'إيجاد مجموع المربعين بدون حل المعادلة')],
      [b('Radical Conjugate', 'مرافق الجذر'), b('\\((\\sqrt{a}-\\sqrt{b})(\\sqrt{a}+\\sqrt{b}) = a - b\\)', '\\((\\sqrt{a}-\\sqrt{b})(\\sqrt{a}+\\sqrt{b}) = a - b\\)'), b('Rationalizing radical denominators', 'التخلص من الجذور في المقام فوراً')],
    ],
    seeAlso: [
      { label: 'Graduate Quantitative Comparisons', chapterId: 'pgat-quant-comparisons', trackId: 'pgat' },
      { label: 'Sequences & Matrix Patterns', chapterId: 'pgat-sequences-patterns', trackId: 'pgat' },
    ],
  },
  {
    id: 'pgat-quant-comparisons',
    num: '3',
    titleEn: 'Graduate Quantitative Comparisons (Column A vs. Column B)',
    titleAr: 'المقارنات الكمية المتقدمة للجامعيين (القيمة الأولى مقابل الثانية)',
    badges: ['Ch.3 Comparisons (A vs. B)', 'Fixed 4 Options'],
    domainList: [DOMAINS.qc],
    fig1: {
      type: 'plot',
      title: 'Sub-Unit Crossing Between y = x and y = x^2 on (0, 1)',
      xl: [-0.5, 2],
      yl: [-0.2, 2.5],
      fns: ['x', 'x*x'],
      pts: [[0, 0], [0.5, 0.25], [1, 1]],
    },
    fig1CapEn: 'On \\((0,1)\\), \\(x \\gt x^2\\); beyond \\(1\\), \\(x^2 \\gt x\\). Unconstrained variables that cross curves yield (D) Insufficient Information.',
    fig1CapAr: 'بين ٠ و١ يتفوق \\(x\\) على \\(x^2\\) ثم ينعكس الترتيب بعد ١؛ وهو السبب الأشهر لاختيار (د) المعطيات غير كافية.',
    fig2: {
      type: 'triangle',
      verts: ['A', 'B', 'C'],
      coords: [[0, 0], [8, 0], [3, 5]],
      sides: ['a', 'b', 'c'],
      caption: 'Triangle Side & Angle Ambiguity (Compare Sides/Area)',
      notToScale: true,
    },
    fig2CapEn: 'Whenever a diagram is not drawn to scale and side/angle uniqueness is unstated, test extreme shapes before choosing A, B, or C over D.',
    fig2CapAr: 'عند غياب شرط تساوي الأضلاع أو الزوايا في أشكال المقارنات، اختبر حالات حدية للتأكد من ثبات النتيجة أو اختيار (د).',
    explorer: {
      title: b('⊙ Explorer · Quantitative Comparison Regime Stress-Tester', '⊙ مستكشف · فحص حالات المقارنة الكمية عبر النطاقات الحرجة'),
      canvasId: 'pgatQcCanvas',
      ariaLabel: b('Quantitative comparison sign flip and threshold visualizer', 'مستكشف انقلاب اتجاه المقارنة الكمية عبر خط الأعداد'),
      dataPanel: {
        btnId: 'pgatQcDataBtn',
        panelId: 'pgatQcDataPanel',
        descId: 'pgatQcDataDesc',
        rowsId: 'pgatQcDataRows',
        caption: b('Sample values comparing Column A vs. Column B at x', 'جدول مقارنة القيمة الأولى والثانية عند قيم اختبارية'),
        columns: [b('Metric', 'المقياس'), b('Result', 'النتيجة')],
      },
      controls: [
        { id: 'pgatQcX', label: b('Test Input <b>\\(x =\\)</b>', 'قيمة الاختبار <b>\\(x =\\)</b>'), min: -2, max: 2.5, value: 0.5, step: 0.25, valueDisplayId: 'pgatQcXV', valueDisplay: '0.50', ariaLabel: b('Test value x', 'قيمة المتغير x') },
        {
          id: 'pgatQcMode',
          label: b('Comparison Pair', 'زوج المقارنة'),
          value: 'sq_vs_x',
          ariaLabel: b('Select comparison pair', 'اختر زوج المقارنة'),
          options: [
            { value: 'sq_vs_x', label: 'x² vs. x', selected: true },
            { value: 'rec_vs_x', label: '1/x vs. x (x != 0)', selected: false },
            { value: 'lin_vs_con', label: '2x vs. x + 1', selected: false },
          ],
        },
      ],
      readouts: [
        { id: 'pgatQcValA', label: b('Column A', 'القيمة الأولى'), colorClass: 'indigo', value: '0.25' },
        { id: 'pgatQcValB', label: b('Column B', 'القيمة الثانية'), colorClass: 'amber', value: '0.50' },
        { id: 'pgatQcVerdict', label: b('Ordering at Test x', 'النتيجة عند هذه القيمة'), value: 'B > A' },
      ],
      note: b('Slide x across negatives, sub-unit fractions (0.5), and values > 1 to spot sign flips immediately.', 'جرّب السوالب والكسور بين ٠ و١ والأعداد الأكبر من ١ لاكتشاف متى تنقلب المقارنة فتكون الإجابة (د).'),
    },
    tableCaptionEn: 'Five-Regime Stress Test Checklist for Variable Comparisons',
    tableCaptionAr: 'بروتوكول اختبار النطاقات الخمسة في المقارنات الكمية',
    headers: [b('Test Class', 'فئة الاختبار'), b('Sample Values', 'أعداد مرجعية'), b('Catches', 'يكشف عن')],
    rows: [
      [b('Negative Integers', 'أعداد سالبة'), b('\\(-1, -2, -10\\)', '\\(-1, -2, -10\\)'), b('Even-power sign reversal', 'انقلاب الإشارة مع القوى الزوجية')],
      [b('Zero Boundary', 'الصفر'), b('\\(0\\)', '\\(0\\)'), b('Zero products vs. sums', 'تساوي الضرب مع الصفر')],
      [b('Proper Fractions', 'كسور موجبة < ١'), b('\\(\\tfrac{1}{2}, -\\tfrac{1}{2}\\)', '\\(\\tfrac{1}{2}, -\\tfrac{1}{2}\\)'), b('Shrinking squares x² < x < √x', 'انكماش المربعات بين ٠ و١')],
      [b('Large Positives', 'أعداد أكبر من ١'), b('\\(2, 10\\)', '\\(2, 10\\)'), b('Rapid exponential growth', 'تفوق الأس الأعلى بعد ١')],
    ],
    seeAlso: [
      { label: 'Geometry & Spatial Shapes Reasoning', chapterId: 'pgat-geometry-spatial', trackId: 'pgat' },
      { label: 'Qudrat Quantitative Comparisons', chapterId: 'qud-compare', trackId: 'qudrat' },
    ],
  },
  {
    id: 'pgat-geometry-spatial',
    num: '4',
    titleEn: 'Geometry, Mensuration & Spatial / Non-Verbal Shapes',
    titleAr: 'الهندسة، القياس، والأشكال والاستدلال المكاني',
    badges: ['Ch.4 Geometry & Spatial', 'Cube Nets & Shaded Regions'],
    domainList: [DOMAINS.geo],
    fig1: {
      type: 'circle',
      r: 8,
      centerLabel: 'O',
      centralDeg: 90,
      angleLabel: '90°',
      radiusLabel: 'r = 8',
      caption: 'Quarter-Circle Sector (90° = 1/4 of Disk)',
    },
    fig1CapEn: 'Quarter-circle shaded sector problems convert directly: sector area equals \\(\\frac{90}{360}\\pi r^2 = \\frac{1}{4}\\pi r^2\\) minus triangle area \\(\\frac{1}{2}r^2\\) for segments.',
    fig1CapAr: 'مساحة قطاع الزاوية ٩٠° تساوي ربع مساحة الدائرة، وبإسقاط مساحة المثلث القائم نحصل على القطعة الدائرية.',
    fig2: {
      type: 'transversal',
      angle: 55,
      labels: { '2': '55°', '5': '125°' },
      lineLabels: ['L1', 'L2'],
      caption: 'Parallel Strip Co-Interior & Alternate Angles',
    },
    fig2CapEn: 'Parallel lines enforce exact congruence among alternating acute angles (55°) and supplementary balance against obtuse co-interior neighbors (125°).',
    fig2CapAr: 'تحافظ المستقيمات المتوازية على تساوي الزوايا المتبادلة وتكامل الزوايا المتحالفة لمجموع ١٨٠°.',
    explorer: {
      title: b('⊙ Explorer · Inscribed Circle Shaded Ratio & Spatial Net Lab', '⊙ مستكشف · مختبر المساحة المظللة وطي شبكة المكعب'),
      canvasId: 'pgatSpatialCanvas',
      ariaLabel: b('Interactive geometry shaded cutout and cube net opposite-face visualizer', 'مستكشف تفاعلي للمساحات المظللة وطي شبكة المكعب'),
      dataPanel: {
        btnId: 'pgatSpatialDataBtn',
        panelId: 'pgatSpatialDataPanel',
        descId: 'pgatSpatialDataDesc',
        rowsId: 'pgatSpatialDataRows',
        caption: b('Inscribed circle shaded region area and net folding verification', 'بيانات المساحة المظللة وتحقق أوجه المكعب'),
        columns: [b('Metric', 'المقياس'), b('Value', 'القيمة')],
      },
      controls: [
        { id: 'pgatSpRadius', label: b('Circle Radius <b>\\(r =\\)</b>', 'نصف القطر <b>\\(r =\\)</b>'), min: 2, max: 12, value: 6, step: 1, valueDisplayId: 'pgatSpRadiusV', valueDisplay: '6', ariaLabel: b('Circle radius', 'نصف القطر') },
        { id: 'pgatSpAngle', label: b('Sector Cut <b>\\(\\theta =\\)</b>', 'زاوية القطاع <b>\\(\\theta =\\)</b>'), min: 45, max: 360, value: 90, step: 45, valueDisplayId: 'pgatSpAngleV', valueDisplay: '90°', ariaLabel: b('Sector angle degrees', 'قياس زاوية القطاع') },
      ],
      readouts: [
        { id: 'pgatSpSquare', label: b('Bounding Square (2r)²', 'مساحة المربع المحيط'), colorClass: 'indigo', value: '144.0' },
        { id: 'pgatSpCircle', label: b('Active Sector Area', 'مساحة القطاع'), colorClass: 'amber', value: '28.27' },
        { id: 'pgatSpShaded', label: b('Shaded Remainder', 'المساحة المظللة المتبقية'), value: '115.73' },
      ],
      note: b('When full 360° circle is inscribed in a square of side 2r, the shaded corners always occupy (4 - π)/4 ≈ 21.46% of the square.', 'عند اكتمال الدائرة ٣٦٠° داخل المربع تشغل الزوايا المظللة دائماً نحو ٢١٫٤٦٪ من مساحة المربع مهما تغير نصف القطر.'),
    },
    tableCaptionEn: 'Cube-Net & Euclidean Shaded Formula Reference Sheet',
    tableCaptionAr: 'مرجع قوانين الهندسة السريعة وقواعد طي المكعبات',
    headers: [b('Shape / Spatial Rule', 'الشكل / القاعدة'), b('Key Formula', 'القانون السريع'), b('Exam Tip', 'توجيه اختباري')],
    rows: [
      [b('Square-Inscribed Circle Gap', 'الزوايا المظللة حول دائرة'), b('\\(A = s^2 - \\pi(s/2)^2 = r^2(4 - \\pi)\\)', '\\(A = s^2 - \\pi(s/2)^2 = r^2(4 - \\pi)\\)'), b('Square side equals 2r', 'ضلع المربع يطابق القطر')],
      [b('Painted Cube (2-Face Cubes)', 'المكعبات ذات الوجهين المطليين'), b('\\(12(n - 2)\\) along the 12 edges', '\\(12(n - 2)\\) على الأحرف الـ ١٢'), b('Always 8 corner cubes have 3 painted faces', 'الـ ٨ أركان لها دائماً ٣ أوجه مطلية')],
      [b('Straight-Strip Cube Net', 'الوجوه المتقابلة في شبكة المكعب'), b('One square apart in row/column = opposite', 'كل مربعين بينهما مربع واحد متقابلان'), b('Opposite faces can never appear adjacent', 'المتقابلان لا يلتقيان في رأس واحد أبداً')],
    ],
    seeAlso: [
      { label: 'Logical & Analytical Deduction', chapterId: 'pgat-logic-deduction', trackId: 'pgat' },
      { label: 'Qudrat Shaded Geometry', chapterId: 'qud-geometry', trackId: 'qudrat' },
    ],
  },
  {
    id: 'pgat-logic-deduction',
    num: '5',
    titleEn: 'Mathematical Logic, Syllogisms, Sets & Analytical Deduction',
    titleAr: 'المنطق الرياضي، القياس المنطقي، المجموعات، والاستنتاج التحليلي',
    badges: ['Ch.5 PGAT Logic', 'Syllogisms & Sets'],
    domainList: [DOMAINS.logic],
    fig1: {
      type: 'venn',
      sets: [{ label: 'Quant > 80', only: 34 }, { label: 'Logic > 80', only: 26 }],
      intersection: 18,
      outside: 22,
      caption: 'Euler / Venn Cohort Inclusion-Exclusion (N = 100)',
    },
    fig1CapEn: 'Two-set Euler circles partition cleanly into four mutually exclusive counts summing to Total: Only A + Both + Only B + Neither.',
    fig1CapAr: 'تقسم دوائر فن العينة إلى أربع مناطق متنافية مجموعها الكلي يساوي حجم المجتمع.',
    fig2: {
      type: 'bars',
      title: 'Candidate Ranking Chain Positions (A > B > E > D > C)',
      xLabel: 'Candidate',
      yLabel: 'Rank Score Index',
      labels: ['A (1st)', 'B (2nd)', 'E (3rd)', 'D (4th)', 'C (5th)'],
      values: [95, 88, 81, 74, 67],
    },
    fig2CapEn: 'Representing text inequalities as a strict monotone ranking bar prevents circular comparisons on scheduling and ordering puzzles.',
    fig2CapAr: 'تحويل شروط الترتيب النصية إلى سلم قِيَم تصاعدي أو تنازلي يكشف الترتيب المؤكد مباشرة.',
    explorer: {
      title: b('⊙ Explorer · Venn Syllogism & Inclusion-Exclusion Lab', '⊙ مستكشف · دوائر المنطق ومبدأ التضمين والاستبعاد'),
      canvasId: 'pgatLogicCanvas',
      ariaLabel: b('Interactive Venn diagram inclusion-exclusion and syllogism checker', 'مستكشف تفاعلي لدوائر فن والاستنتاج المنطقي'),
      dataPanel: {
        btnId: 'pgatLogicDataBtn',
        panelId: 'pgatLogicDataPanel',
        descId: 'pgatLogicDataDesc',
        rowsId: 'pgatLogicDataRows',
        caption: b('Exact set counts and deductive relationship status out of U = 100', 'جدول توزيع المجموعات من أصل ١٠٠ عنصر'),
        columns: [b('Region', 'المنطقة'), b('Count / Status', 'العدد / الحالة')],
      },
      controls: [
        { id: 'pgatLogA', label: b('Set A Size <b>\\(|A| =\\)</b>', 'حجم أ <b>\\(|A| =\\)</b>'), min: 15, max: 70, value: 48, step: 1, valueDisplayId: 'pgatLogAV', valueDisplay: '48', ariaLabel: b('Set A size', 'حجم المجموعة أ') },
        { id: 'pgatLogB', label: b('Set B Size <b>\\(|B| =\\)</b>', 'حجم ب <b>\\(|B| =\\)</b>'), min: 15, max: 70, value: 42, step: 1, valueDisplayId: 'pgatLogBV', valueDisplay: '42', ariaLabel: b('Set B size', 'حجم المجموعة ب') },
        { id: 'pgatLogBoth', label: b('Overlap <b>\\(|A \\cap B| =\\)</b>', 'التقاطع <b>\\(|A \\cap B| =\\)</b>'), min: 0, max: 35, value: 18, step: 1, valueDisplayId: 'pgatLogBothV', valueDisplay: '18', ariaLabel: b('Intersection size', 'حجم التقاطع') },
      ],
      readouts: [
        { id: 'pgatLogUnion', label: b('Union |A ∪ B|', 'الاتحاد |أ ∪ ب|'), colorClass: 'indigo', value: '72' },
        { id: 'pgatLogNeither', label: b('Neither (of 100)', 'لا شيء منهما'), colorClass: 'amber', value: '28' },
        { id: 'pgatLogOnlyOne', label: b('Exactly One', 'إحداهما فقط'), value: '54' },
      ],
      note: b('Adjust overlap to 0 to test "No A is B" (disjoint syllogism), or maximize overlap to test "All B are A" subset containment.', 'اجعل التقاطع صفراً لاختبار علاقة "لا أ هو ب"، أو اجعله يساوي الأصغر لاختبار احتواء "كل ب هو أ".'),
    },
    tableCaptionEn: 'Valid Syllogisms, Negations & Logical Equivalence Rules',
    tableCaptionAr: 'جدول القواعد الذهبية للاستدلال المنطقي والنفي والقياس',
    headers: [b('Given Statement', 'العبارة المعطاة'), b('Guaranteed Equivalent', 'النتيجة المكافئة المؤكدة'), b('Common Fallacy to Reject', 'مغالطة شائعة مرفوضة')],
    rows: [
      [b('If P then Q (\\(P \\implies Q\\))', 'إذا P فإن Q'), b('If not Q then not P (Contrapositive)', 'إذا لم يكن Q فلم يكن P'), b('If Q then P (Converse)', 'عكس العبارة دون نفي')],
      [b('All A are B; No B is C', 'كل أ هو ب؛ ولا ب هو ج'), b('No A is C', 'لا أ هو ج'), b('All B are A', 'تعميم انعكاس الكل')],
      [b('Negation of \"All X pass\"', 'نفي عبارة \"الكل ناجح\"'), b('At least one X did not pass', 'يوجد واحد على الأقل لم ينجح'), b('None passed', '\"لا أحد نجح\" خطأ متطرف')],
    ],
    seeAlso: [
      { label: 'Sequences & Matrix Patterns', chapterId: 'pgat-sequences-patterns', trackId: 'pgat' },
      { label: 'Data Interpretation & Probability', chapterId: 'pgat-data-probability', trackId: 'pgat' },
    ],
  },
  {
    id: 'pgat-sequences-patterns',
    num: '6',
    titleEn: 'Numerical Sequences, Series & Matrix Patterns',
    titleAr: 'المتتابعات، المتسلسلات، والأنماط العددية ومصفوفات الأشكال',
    badges: ['Ch.6 Patterns & Series', 'Matrices & Finite Diffs'],
    domainList: [DOMAINS.seq],
    fig1: {
      type: 'bars',
      title: 'Second-Order Sequence Growth: a_n = 3, 7, 15, 27, 43, 63',
      xLabel: 'Term Position n',
      yLabel: 'Term Value a_n',
      labels: ['a1=3', 'a2=7', 'a3=15', 'a4=27', 'a5=43', 'a6=63'],
      values: [3, 7, 15, 27, 43, 63],
    },
    fig1CapEn: 'Rising bar gaps (+4, +8, +12, +16, +20) confirm a constant second difference of +4 governing quadratic progressions.',
    fig1CapAr: 'تزايد الفروق بين الأعمدة المتجاورة (+٤، +٨، +١٢، +١٦، +٢٠) يكشف ثبات الفرق الثاني عند +٤.',
    fig2: {
      type: 'plot',
      title: 'Arithmetic vs. Quadratic Sequence Divergence Over Indices n = 1..6',
      xl: [1, 6],
      yl: [0, 45],
      fns: ['3*x + 2', 'x*x + 1'],
      pts: [[1, 5], [3, 10], [6, 37]],
    },
    fig2CapEn: 'Checking whether consecutive ratios or second differences stay linear quickly separates linear arithmetic series from quadratic \\(an^2 + bn + c\\) rules.',
    fig2CapAr: 'مقارنة النمو الخطي والنمو التربيعي على الشبكة المربعة تساعد في تصنيف المتتابعة من النظرة الأولى.',
    explorer: {
      title: b('⊙ Explorer · Finite-Difference & Recurrence Sequence Generator', '⊙ مستكشف · توليد المتتابعات وحساب الفروق ومجموع غاوس'),
      canvasId: 'pgatSeqCanvas',
      ariaLabel: b('Interactive sequence finite difference and term sum explorer', 'مستكشف تفاعلي للمتتابعات العددية والفروق المتتالية'),
      dataPanel: {
        btnId: 'pgatSeqDataBtn',
        panelId: 'pgatSeqDataPanel',
        descId: 'pgatSeqDataDesc',
        rowsId: 'pgatSeqDataRows',
        caption: b('Terms a₁ through a₆ with first differences', 'جدول الحدود الستة الأولى والفروق الأولى'),
        columns: [b('Term Index', 'رتبة الحد'), b('Value & Step', 'القيمة والفرق')],
      },
      controls: [
        { id: 'pgatSeqA1', label: b('Start <b>\\(a_1 =\\)</b>', 'الحد الأول <b>\\(a_1 =\\)</b>'), min: 1, max: 12, value: 3, step: 1, valueDisplayId: 'pgatSeqA1V', valueDisplay: '3', ariaLabel: b('Initial term a1', 'الحد الأول') },
        { id: 'pgatSeqD1', label: b('First Jump <b>\\(d_1 =\\)</b>', 'الفرق الأول <b>\\(d_1 =\\)</b>'), min: 1, max: 10, value: 4, step: 1, valueDisplayId: 'pgatSeqD1V', valueDisplay: '4', ariaLabel: b('Initial jump d1', 'الفرق الأول') },
        { id: 'pgatSeqStep', label: b('2nd Diff <b>\\(\\Delta^2 =\\)</b>', 'الفرق الثاني <b>\\(\\Delta^2 =\\)</b>'), min: 0, max: 6, value: 4, step: 1, valueDisplayId: 'pgatSeqStepV', valueDisplay: '4', ariaLabel: b('Second difference', 'الفرق الثاني') },
      ],
      readouts: [
        { id: 'pgatSeqTerm6', label: b('6th Term a₆', 'الحد السادس'), colorClass: 'indigo', value: '63' },
        { id: 'pgatSeqDiff6', label: b('Next Jump d₅', 'القفزة الخامسة'), colorClass: 'amber', value: '+20' },
        { id: 'pgatSeqSum6', label: b('Sum a₁..a₆', 'المجموع الكلي'), value: '158' },
      ],
      note: b('Set Δ² = 0 for classic linear arithmetic progressions where Gauss Sum Sₙ = n(a₁ + aₙ)/2 applies directly.', 'عند جعل الفرق الثاني صفراً تتحول السلسلة إلى متتابعة حسابية قياسية ينطبق عليها قانون مجموع غاوس.'),
    },
    tableCaptionEn: 'Top 5 Sequence Signatures Seen in Saudi PGAT Exams',
    tableCaptionAr: 'أكثر ٥ أنماط للمتتابعات والمصفوفات تكراراً في قدرات الجامعيين',
    headers: [b('Pattern Signature', 'نوع النمط'), b('Sample Series', 'مثال توضيحي'), b('Winning Diagnostic', 'مفتاح الحل الفوري')],
    rows: [
      [b('Linear Arithmetic', 'حسابية خطية'), b('5, 9, 13, 17, 21', '5, 9, 13, 17, 21'), b('Constant +d between every pair', 'ثبات الفرق الأول تماماً')],
      [b('Increasing Difference', 'فروق متزايدة'), b('3, 7, 15, 27, 43', '3, 7, 15, 27, 43'), b('Compute Δ twice to find constant step', 'احسب الفروق مرتين لتثبيت الخطوة')],
      [b('Alternating Split', 'متتابعة متناوبة'), b('4, 20, 7, 17, 10, 14', '4, 20, 7, 17, 10, 14'), b('Inspect odd indices vs. even indices', 'افصل الفردي عن الزوجي فوراً')],
      [b('Multiplier + Shift', 'تضاعف مع إزاحة'), b('2, 5, 14, 41, 122', '2, 5, 14, 41, 122'), b('Ratio near ×2 or ×3 plus small offset', 'لاحظ النسبة التقريبية ٢× أو ٣×')],
      [b('Squared Primes', 'مربعات الأعداد الأولية'), b('4, 9, 25, 49, 121', '4, 9, 25, 49, 121'), b('Primes 2, 3, 5, 7, 11 -> next 13² = 169', 'تجنب خطأ ١٥²؛ التالي ١٣²')],
    ],
    seeAlso: [
      { label: 'Data Interpretation, Statistics & Probability', chapterId: 'pgat-data-probability', trackId: 'pgat' },
      { label: 'Algebra, Exponents & Inequalities', chapterId: 'pgat-algebra-equations', trackId: 'pgat' },
    ],
  },
  {
    id: 'pgat-data-probability',
    num: '7',
    titleEn: 'Data Interpretation, Charts, Statistics & Probability',
    titleAr: 'تحليل البيانات، الجداول والرسوم البيانية، الإحصاء والاحتمالات',
    badges: ['Ch.7 Data & Probability', 'Charts & Combinatorics'],
    domainList: [DOMAINS.data],
    fig1: {
      type: 'pie',
      title: 'Postgraduate Scholarship Track Shares (N = 360 Candidates)',
      slices: [
        { label: 'STEM 45%', value: 45 },
        { label: 'Business 25%', value: 25 },
        { label: 'Medical 20%', value: 20 },
        { label: 'Law 10%', value: 10 },
      ],
    },
    fig1CapEn: 'Converting pie percentages to central degrees via \\(1\\% = 3.6^\\circ\\) or back to counts when Total N = 360 gives \\(1^\\circ = 1\\) candidate.',
    fig1CapAr: 'عندما يساوي المجموع ٣٦٠ يقابل كل ١٪ بالضبط ٣٫٦°، وتسهل قراءة الأعداد من الزوايا المركزية فوراً.',
    fig2: {
      type: 'boxplot',
      boxes: [
        { label: 'Master Track', min: 58, q1: 70, med: 78, q3: 85, max: 96 },
        { label: 'PhD Track', min: 64, q1: 74, med: 82, q3: 89, max: 98 },
      ],
      range: [50, 100],
      caption: 'Five-Number Summary Spread: Master vs. PhD Cohorts',
    },
    fig2CapEn: 'Boxplots display minimum, Q₁ (25th percentile), median (50th), Q₃ (75th), and maximum without needing raw data tables.',
    fig2CapAr: 'يلخّص مخطط الصندوق والعوارض القيم الخمس التوزيعية (الصغرى، الربيع الأول، الوسيط، الربيع الثالث، العظمى).',
    explorer: {
      title: b('⊙ Explorer · Weighted Cohort Mean & Balance Deviation Lab', '⊙ مستكشف · المتوسط الحسابي المرجح وانحراف الفئات'),
      canvasId: 'pgatDataCanvas',
      ariaLabel: b('Interactive weighted average cohort size and score explorer', 'مستكشف تفاعلي للمتوسط المرجح حسب حجم الشعبة'),
      dataPanel: {
        btnId: 'pgatDataDataBtn',
        panelId: 'pgatDataDataPanel',
        descId: 'pgatDataDataDesc',
        rowsId: 'pgatDataDataRows',
        caption: b('Combined cohort mean given Cohort A (mean 74) size and Cohort B (20 fellows) mean', 'حساب المتوسط المرجح لشعبتين مختلفتين في العدد'),
        columns: [b('Metric', 'المقياس'), b('Computed Value', 'القيمة المحسوبة')],
      },
      controls: [
        { id: 'pgatDataSizeA', label: b('Cohort A Count <b>\\(n_A =\\)</b>', 'عدد الشعبة أ <b>\\(n_A =\\)</b>'), min: 10, max: 60, value: 30, step: 5, valueDisplayId: 'pgatDataSizeAV', valueDisplay: '30', ariaLabel: b('Cohort A count', 'عدد الشعبة أ') },
        { id: 'pgatDataMeanB', label: b('Cohort B Mean <b>\\(\\mu_B =\\)</b>', 'متوسط الشعبة ب <b>\\(\\mu_B =\\)</b>'), min: 76, max: 98, value: 89, step: 1, valueDisplayId: 'pgatDataMeanBV', valueDisplay: '89', ariaLabel: b('Cohort B mean score', 'متوسط الشعبة ب') },
      ],
      readouts: [
        { id: 'pgatDataWMean', label: b('Weighted Mean (B has 20)', 'المتوسط المرجح'), colorClass: 'indigo', value: '80.00' },
        { id: 'pgatDataGap', label: b('Unweighted Avg Bias', 'فرق المتوسط السطحي'), colorClass: 'amber', value: '-1.50' },
        { id: 'pgatDataShareA', label: b('Cohort A Weight', 'وزن الشعبة أ'), value: '60.0%' },
      ],
      note: b('Baseline Cohort A averages 74; Cohort B holds 20 fellows. Notice how larger n_A pulls the true combined average away from the midpoint.', 'الشعبة أ متوسطها ٧٤، والشعبة ب تضم ٢٠ متقدماً؛ لاحظ انجذاب المتوسط المرجح نحو الشعبة ذات العدد الأكبر.'),
    },
    tableCaptionEn: 'Descriptive Statistics, Counting & Probability Reference Formulas',
    tableCaptionAr: 'ملخص قوانين الإحصاء والاحتمالات والتباديل والتوافيق',
    headers: [b('Formula / Law', 'القانون'), b('Mathematical Expression', 'الصيغة الرياضية'), b('Key Distinction', 'متى نستخدمه؟')],
    rows: [
      [b('Weighted Mean', 'المتوسط المرجح'), b('\\(\\bar{x}_w = \\frac{n_A \\mu_A + n_B \\mu_B}{n_A + n_B}\\)', '\\(\\bar{x}_w = \\frac{n_A \\mu_A + n_B \\mu_B}{n_A + n_B}\\)'), b('Merging unequal group sizes', 'عند اختلاف عدد أفراد كل مجموعة')],
      [b('Permutations P(n,r)', 'التباديل'), b('\\(\\frac{n!}{(n-r)!}\\)', '\\(\\frac{n!}{(n-r)!}\\)'), b('Ordered titles or ranked seats', 'عند أهمية الترتيب أو المناصب')],
      [b('Combinations C(n,r)', 'التوافيق'), b('\\(\\frac{n!}{r!(n-r)!}\\)', '\\(\\frac{n!}{r!(n-r)!}\\)'), b('Unordered committees / subsets', 'لاختيار لجان بدون أهمية الترتيب')],
      [b('At-Least-One Complement', 'الاحتمال المكمل'), b('\\(P(\\ge 1) = 1 - P(\\text{none})\\)', '\\(P(\\ge 1) = 1 - P(\\text{none})\\)'), b('Avoids messy multi-case counting', 'أسرع طريقة لمسائل على الأقل واحد')],
    ],
    seeAlso: [
      { label: 'Mental Arithmetic & Ratios', chapterId: 'pgat-arithmetic-ratios', trackId: 'pgat' },
      { label: 'PGAT Format & 6-Section Strategy', chapterId: 'pgat-about', trackId: 'pgat' },
    ],
  },
];

for (const sp of CHAPTER_SPECS) {
  const rich = CH_RICH[sp.id];
  const weList = EXAMPLES_BY_CH[sp.id];
  const ppList = PRACTICE_BY_CH[sp.id];

  const [c0, c1, c2, c3, c4] = rich.callouts.map(([style, label, body]) => ({
    kind: 'callout',
    style,
    label,
    body,
  }));

  const blocks = [
    { kind: 'text', body: rich.texts[0] },
    ...(sp.syllabusMap ? [{ kind: 'syllabusMap', ...sp.syllabusMap }] : []),
    c0,
    { kind: 'figure', figure: sp.fig1, caption: b(sp.fig1CapEn, sp.fig1CapAr) },
    { kind: 'text', body: rich.texts[1] },
    c1,
    { kind: 'explorer', ...sp.explorer },
    { kind: 'figure', figure: sp.fig2, caption: b(sp.fig2CapEn, sp.fig2CapAr) },
    c2,
    { kind: 'text', body: rich.texts[2] },
    c3,
    c4,
    {
      kind: 'table',
      caption: b(sp.tableCaptionEn, sp.tableCaptionAr),
      columns: sp.headers,
      rows: sp.rows,
    },
    ...weList.map(([le, la, pe, pa, se, sa]) => makeWe(le, la, pe, pa, se, sa)),
    ...ppList.map(([qe, qa, se, sa, hs]) => makePp(qe, qa, se, sa, hs)),
    { kind: 'seeAlso', links: sp.seeAlso },
  ];

  const chapterObj = {
    id: sp.id,
    chapterNumber: sp.num,
    title: b(sp.titleEn, sp.titleAr),
    chapterTag: {
      variant: 'pill',
      className: 'qud-tag',
      badgeClassName: 'qud-wt',
      trackLabel: 'PGAT — قدرات الجامعيين (قياس)',
      badges: sp.badges,
    },
    content: { blocks },
    quizWidget: {
      domains: sp.domainList,
      enabled: true,
    },
  };

  fs.writeFileSync(path.join(OUT_DIR, `${sp.id}.json`), JSON.stringify(chapterObj, null, 2) + '\n', 'utf8');
}

const PS_ITEMS = PS_50.slice(0, 50).map((it, i) => ({
  number: i + 1,
  difficulty: it.diff,
  question: b(it.q, it.qa),
  solution: b(it.s, it.sa),
  ...(it.fig ? { fig: it.fig } : {}),
}));

const PRACTICE_SET = {
  heading: 'PGAT 50-Problem Post-Graduate Practice Set',
  icon: '🎓',
  introText:
    'Fifty unique ETEC / Qiyas Post-Graduate General Aptitude (قدرات الجامعيين) problems spanning Mental Arithmetic, Graduate Quantitative Comparisons, Spatial Cube Folding, Logical Syllogisms, Sequences & Matrix Patterns, and Research Data Interpretation — strictly No Calculator.',
  items: PS_ITEMS,
};

fs.writeFileSync(path.join(OUT_DIR, '_practice-set.json'), JSON.stringify(PRACTICE_SET, null, 2) + '\n', 'utf8');
console.log(`✅ Wrote content/pgat/: 8 rich chapters, _meta.json, and ${PS_ITEMS.length}-item _practice-set.json`);
