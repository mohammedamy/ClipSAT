'use strict';

/**
 * Generates 12 dedicated bilingual SSG hub pages (6 EN + 6 AR) for every
 * Cambridge International 9709 & Pearson Edexcel IAL A-Level component unit:
 *   - /alevel-p1/  & /ar/alevel-p1/  (Pure Mathematics 1 — 9709/1 & WMA11)
 *   - /alevel-p2/  & /ar/alevel-p2/  (Pure Mathematics 2 — 9709/2 & WMA12)
 *   - /alevel-p3/  & /ar/alevel-p3/  (Pure Mathematics 3 & 4 — 9709/3 & WMA13/14)
 *   - /alevel-m/   & /ar/alevel-m/   (Mechanics — 9709/4, WME01 & WME02)
 *   - /alevel-s1/  & /ar/alevel-s1/  (Probability & Statistics 1 — 9709/5 & WST01)
 *   - /alevel-s2/  & /ar/alevel-s2/  (Probability & Statistics 2 — 9709/6 & WST02)
 */

const fs = require('fs');
const path = require('path');
const { stripHtmlAndMath, parseTrackUtilityIds } = require('./chapterPages');

const ROOT = path.join(__dirname, '..', '..');

const SUBTRACK_DEFS = [
  {
    slug: 'alevel-p1',
    code: 'P1',
    hostTrackId: 'aslevel',
    cbtTrack: 'alevel-p1',
    title: {
      en: 'A-Level Pure Mathematics 1 (P1 · Cambridge 9709/1 & Edexcel IAL WMA11)',
      ar: 'الرياضيات البحتة 1 (P1 · كامبريدج 9709/1 وإدكسل IAL WMA11)'
    },
    subtitle: {
      en: 'Core A.S. & IAL unit covering quadratics, functions, coordinate geometry, circular measure, trigonometry, binomial series, differentiation & integration.',
      ar: 'وحدة التأسيس الرئيسية في المستوى المتقدم AS و IAL: التربيعيات، الدوال، الهندسة الإحداثية، القياس الدائري، المثلثات، ذات الحدين والتفاضل والتكامل.'
    },
    eyebrow: {
      en: 'CAMBRIDGE 9709/1 & EDEXCEL IAL WMA11 · PURE 1',
      ar: 'كامبريدج 9709/1 وإدكسل WMA11 · البحتة 1'
    },
    stats: [
      { label: { en: 'Papers', ar: 'الأوراق' }, value: { en: '9709 Paper 1 (75m) & IAL WMA11 (75m)', ar: 'ورقة 9709/1 ووحدة WMA11' } },
      { label: { en: 'Level', ar: 'المستوى' }, value: { en: 'Compulsory AS Pure Foundation (A*–E)', ar: 'أساس بحت إلزامي للمستوى المتقدم' } },
      { label: { en: 'Full Exams', ar: 'الاختبارات' }, value: { en: '20 Printable + Unlimited CBT', ar: '20 اختبارًا للطباعة + محاكي CBT' } }
    ],
    chapterRefs: [
      { track: 'aslevel', id: 'as-algebra' },
      { track: 'aslevel', id: 'as-equations' },
      { track: 'aslevel', id: 'as-functions' },
      { track: 'aslevel', id: 'as-funcs' },
      { track: 'aslevel', id: 'as-coordgeo' },
      { track: 'aslevel', id: 'as-radians' },
      { track: 'aslevel', id: 'as-trig' },
      { track: 'aslevel', id: 'as-series' },
      { track: 'aslevel', id: 'as-calculus' }
    ],
    cbtButtons: [
      { track: 'alevel-p1', idx: 0, en: '💻 CBT 9709 Paper 1 (75 Marks · 1h 50m)', ar: '💻 محاكي كامبريدج 9709 P1' },
      { track: 'alevel-p1', idx: 1, en: '💻 CBT Edexcel WMA11 (75 Marks · 1h 30m)', ar: '💻 محاكي إدكسل WMA11' }
    ],
    examSpecs: [
      { spec: 'Cambridge AS Level — Paper 1 (Pure 1)', bankId: 'aslevel', en: 'Generate 9709 Paper 1 ↻', ar: 'توليد ورقة 9709 P1 ↻' },
      { spec: 'Edexcel IAL — Pure Mathematics 1 (WMA11)', bankId: 'aslevel', en: 'Generate IAL WMA11 ↻', ar: 'توليد ورقة WMA11 ↻' }
    ],
    examSources: [
      { track: 'aslevel', prefix: 'full-exam-cambridge-9709-paper-1-pure-1-', limit: 10 },
      { track: 'aslevel', prefix: 'full-exam-edexcel-ial-wma11-pure-1-', limit: 10 }
    ],
    featuredPdf: {
      en: 'Indices, Surds & Quadratics + Pure 1 Formulae',
      ar: 'الأسس والجذور والمعادلات التربيعية · P1',
      ws: '/downloads/aslevel/1.01-indices-surds-quadratics-worksheet.pdf',
      ak: '/downloads/aslevel/1.01-indices-surds-quadratics-answerkey.pdf'
    }
  },
  {
    slug: 'alevel-p2',
    code: 'P2',
    hostTrackId: 'aslevel',
    cbtTrack: 'alevel-p2',
    title: {
      en: 'A-Level Pure Mathematics 2 (P2 · Cambridge 9709/2 & Edexcel IAL WMA12)',
      ar: 'الرياضيات البحتة 2 (P2 · كامبريدج 9709/2 وإدكسل IAL WMA12)'
    },
    subtitle: {
      en: 'Dedicated A.S. & IAL P2 syllabus: polynomial division, factor/remainder theorems, modulus equations, exponentials & logarithms, sec/cosec/cot identities, trapezium rule & fixed-point iteration.',
      ar: 'منهج البحتة 2 المتخصص: قسمة كثيرات الحدود، نظرية الباقي والعامل، القيمة المطلقة، الدوال الأسية واللوغاريتمات، متطابقات sec/cosec/cot، قاعدة شبه المنحرف والتكرار العددي.'
    },
    eyebrow: {
      en: 'CAMBRIDGE 9709/2 & EDEXCEL IAL WMA12 · PURE 2',
      ar: 'كامبريدج 9709/2 وإدكسل WMA12 · البحتة 2'
    },
    stats: [
      { label: { en: 'Papers', ar: 'الأوراق' }, value: { en: '9709 Paper 2 (50m) & IAL WMA12 (75m)', ar: 'ورقة 9709/2 ووحدة WMA12' } },
      { label: { en: 'New Topic Hub', ar: 'وحدة متخصصة' }, value: { en: 'Full P2 Chapter + 90 SymPy Items', ar: 'فصل P2 متكامل + 90 سؤالًا موثقًا' } },
      { label: { en: 'Full Exams', ar: 'الاختبارات' }, value: { en: '20 Printable + Unlimited CBT', ar: '20 اختبارًا للطباعة + محاكي CBT' } }
    ],
    chapterRefs: [
      { track: 'aslevel', id: 'as-pure2' },
      { track: 'aslevel', id: 'as-algebra' },
      { track: 'aslevel', id: 'as-trig' },
      { track: 'aslevel', id: 'as-series' },
      { track: 'aslevel', id: 'as-calculus' }
    ],
    cbtButtons: [
      { track: 'alevel-p2', idx: 0, en: '💻 CBT 9709 Paper 2 (50 Marks · 1h 15m)', ar: '💻 محاكي كامبريدج 9709 P2' },
      { track: 'alevel-p2', idx: 1, en: '💻 CBT Edexcel WMA12 (75 Marks · 1h 30m)', ar: '💻 محاكي إدكسل WMA12' }
    ],
    examSpecs: [
      { spec: 'Cambridge AS Level — Paper 2 (Pure 2)', bankId: 'aslevel', en: 'Generate 9709 Paper 2 ↻', ar: 'توليد ورقة 9709 P2 ↻' },
      { spec: 'Edexcel IAL — Pure Mathematics 2 (WMA12)', bankId: 'aslevel', en: 'Generate IAL WMA12 ↻', ar: 'توليد ورقة WMA12 ↻' }
    ],
    examSources: [
      { track: 'aslevel', prefix: 'full-exam-cambridge-9709-paper-2-pure-2-', limit: 10 },
      { track: 'aslevel', prefix: 'full-exam-edexcel-ial-wma12-pure-2-', limit: 10 }
    ],
    featuredPdf: {
      en: 'Pure Mathematics 2: Logs, Trapezium Rule & Iteration (20.01)',
      ar: 'الرياضيات البحتة 2: اللوغاريتمات وشبه المنحرف والتكرار',
      ws: '/downloads/aslevel/20.01-pure-mathematics-2-logs-trapezium-iteration-worksheet.pdf',
      ak: '/downloads/aslevel/20.01-pure-mathematics-2-logs-trapezium-iteration-answerkey.pdf'
    }
  },
  {
    slug: 'alevel-p3',
    code: 'P3',
    hostTrackId: 'a2level',
    cbtTrack: 'alevel-p3',
    title: {
      en: 'A-Level Pure Mathematics 3 & 4 (P3 · Cambridge 9709/3 & Edexcel IAL WMA13/14)',
      ar: 'الرياضيات البحتة 3 و 4 (P3 · كامبريدج 9709/3 وإدكسل IAL WMA13/14)'
    },
    subtitle: {
      en: 'Full AL2 Pure syllabus: modulus functions, partial fractions, advanced trigonometry, parametric/implicit calculus, integration by parts & substitution, 3D vectors, Argand complex numbers & ODEs.',
      ar: 'المنهج البحت المتقدم AL2: القيمة المطلقة، الكسور الجزئية، التفاضل البارامتري والضمني، التكامل بالتجزئة والتعويض، المتجهات ثلاثية الأبعاد، الأعداد المركبة والمعادلات التفاضلية.'
    },
    eyebrow: {
      en: 'CAMBRIDGE 9709/3 & EDEXCEL IAL WMA13/14 · PURE 3 & 4',
      ar: 'كامبريدج 9709/3 وإدكسل WMA13/14 · البحتة 3 و 4'
    },
    stats: [
      { label: { en: 'Papers', ar: 'الأوراق' }, value: { en: '9709 Paper 3, WMA13 & WMA14', ar: 'ورقة 9709/3 ووحدتا WMA13 و WMA14' } },
      { label: { en: 'Chapters', ar: 'الفصول' }, value: { en: '11 AL2 Pure Chapters & 3D Labs', ar: '11 فصلًا ومختبرات ثلاثية الأبعاد' } },
      { label: { en: 'Full Exams', ar: 'الاختبارات' }, value: { en: '30 Printable + Unlimited CBT', ar: '30 اختبارًا للطباعة + محاكي CBT' } }
    ],
    chapterRefs: [
      { track: 'a2level', id: 'a2l-functions' },
      { track: 'a2level', id: 'a2l-explog' },
      { track: 'a2level', id: 'a2l-trig' },
      { track: 'a2level', id: 'a2l-diff' },
      { track: 'a2level', id: 'a2l-integ' },
      { track: 'a2level', id: 'a2l-series' },
      { track: 'a2level', id: 'a2l-vectors' },
      { track: 'a2level', id: 'a2l-algebra' },
      { track: 'a2level', id: 'a2l-complex' },
      { track: 'a2level', id: 'a2l-numerical' },
      { track: 'a2level', id: 'a2l-diffeq' }
    ],
    cbtButtons: [
      { track: 'alevel-p3', idx: 0, en: '💻 CBT 9709 Paper 3 (75 Marks · 1h 50m)', ar: '💻 محاكي كامبريدج 9709 P3' },
      { track: 'alevel-p3', idx: 1, en: '💻 CBT Edexcel WMA13 (P3 · 1h 30m)', ar: '💻 محاكي إدكسل WMA13' },
      { track: 'alevel-p3', idx: 2, en: '💻 CBT Edexcel WMA14 (P4 · 1h 30m)', ar: '💻 محاكي إدكسل WMA14' }
    ],
    examSpecs: [
      { spec: 'Cambridge A Level — Paper 3 (Pure 3)', bankId: 'a2level', en: 'Generate 9709 Paper 3 ↻', ar: 'توليد ورقة 9709 P3 ↻' },
      { spec: 'Edexcel IAL — Pure Mathematics 3 (WMA13)', bankId: 'a2level', en: 'Generate IAL WMA13 ↻', ar: 'توليد ورقة WMA13 ↻' },
      { spec: 'Edexcel IAL — Pure Mathematics 4 (WMA14)', bankId: 'a2level', en: 'Generate IAL WMA14 ↻', ar: 'توليد ورقة WMA14 ↻' }
    ],
    examSources: [
      { track: 'a2level', prefix: 'full-exam-cambridge-9709-paper-3-pure-3-', limit: 6 },
      { track: 'a2level', prefix: 'full-exam-edexcel-ial-wma13-pure-3-', limit: 6 },
      { track: 'a2level', prefix: 'full-exam-edexcel-ial-wma14-pure-4-', limit: 6 }
    ],
    featuredPdf: {
      en: 'Functions, Modulus & Inverse + P3/P4 Pack',
      ar: 'الدوال والقيمة المطلقة والدوال العكسية · P3',
      ws: '/downloads/a2level/1.01-functions-modulus-inverse-worksheet.pdf',
      ak: '/downloads/a2level/1.01-functions-modulus-inverse-answerkey.pdf'
    }
  },
  {
    slug: 'alevel-m',
    code: 'M',
    hostTrackId: 'aslevel',
    cbtTrack: 'alevel-m',
    title: {
      en: 'A-Level Mechanics (M · Cambridge 9709 Paper 4 & Edexcel IAL M1 / M2)',
      ar: 'الميكانيكا للمستوى المتقدم (M · كامبريدج 9709/4 وإدكسل WME01 و WME02)'
    },
    subtitle: {
      en: 'Complete Applied Mechanics across AS & AL2: kinematics, suvat, forces & friction, Newton’s laws, connected particles, work/energy/power, momentum/impulse, projectiles & rigid-body moments.',
      ar: 'الميكانيكا التطبيقية الكاملة لمرحلتي AS و AL2: الحركة، قوانين نيوتن، الاحتكاك، الشغل والطاقة، كمية الحركة والدفع، المقذوفات والعزوم.'
    },
    eyebrow: {
      en: 'CAMBRIDGE 9709/4 & EDEXCEL IAL WME01 / WME02 · MECHANICS',
      ar: 'كامبريدج 9709/4 وإدكسل WME01/02 · الميكانيكا'
    },
    stats: [
      { label: { en: 'Papers', ar: 'الأوراق' }, value: { en: '9709 Paper 4 (AS/A2) & IAL M1 / M2', ar: 'ورقة 9709/4 ووحدتا M1 و M2' } },
      { label: { en: 'Chapters', ar: 'الفصول' }, value: { en: '5 Core Mechanics Labs (g = 9.8 m/s²)', ar: '5 فصول تفاعلية (g = 9.8)' } },
      { label: { en: 'Full Exams', ar: 'الاختبارات' }, value: { en: '40 Printable + Unlimited CBT', ar: '40 اختبارًا للطباعة + محاكي CBT' } }
    ],
    chapterRefs: [
      { track: 'aslevel', id: 'as-mechanics' },
      { track: 'aslevel', id: 'as-forces' },
      { track: 'aslevel', id: 'as-newton' },
      { track: 'aslevel', id: 'as-energy' },
      { track: 'a2level', id: 'a2l-mechanics' }
    ],
    cbtButtons: [
      { track: 'alevel-m', idx: 0, en: '💻 CBT 9709 AS Mechanics', ar: '💻 محاكي كامبريدج AS M' },
      { track: 'alevel-m', idx: 1, en: '💻 CBT 9709 A2 Mechanics', ar: '💻 محاكي كامبريدج A2 M' },
      { track: 'alevel-m', idx: 2, en: '💻 CBT Edexcel WME01 (M1)', ar: '💻 محاكي إدكسل WME01' },
      { track: 'alevel-m', idx: 3, en: '💻 CBT Edexcel WME02 (M2)', ar: '💻 محاكي إدكسل WME02' }
    ],
    examSpecs: [
      { spec: 'Cambridge AS Level — Paper 4 (Mechanics)', bankId: 'aslevel', en: 'Generate 9709 AS Paper 4 ↻', ar: 'توليد AS Paper 4 ↻' },
      { spec: 'Cambridge A Level — Paper 4 (Mechanics)', bankId: 'a2level', en: 'Generate 9709 A2 Paper 4 ↻', ar: 'توليد A2 Paper 4 ↻' },
      { spec: 'Edexcel IAL — Mechanics 1 (WME01)', bankId: 'aslevel', en: 'Generate IAL WME01 ↻', ar: 'توليد WME01 ↻' },
      { spec: 'Edexcel IAL — Mechanics 2 (WME02)', bankId: 'a2level', en: 'Generate IAL WME02 ↻', ar: 'توليد WME02 ↻' }
    ],
    examSources: [
      { track: 'aslevel', prefix: 'full-exam-cambridge-9709-paper-4-mechanics-', limit: 5 },
      { track: 'a2level', prefix: 'full-exam-cambridge-9709-paper-4-mechanics-a2-', limit: 5 },
      { track: 'aslevel', prefix: 'full-exam-edexcel-ial-wme01-mechanics-1-', limit: 5 },
      { track: 'a2level', prefix: 'full-exam-edexcel-ial-wme02-mechanics-2-', limit: 5 }
    ],
    featuredPdf: {
      en: 'Mechanics: Momentum, Projectiles & Moments (16.01)',
      ar: 'الميكانيكا: كمية الحركة والمقذوفات والعزوم (16.01)',
      ws: '/downloads/a2level/16.01-mechanics-momentum-projectiles-and-moments-worksheet.pdf',
      ak: '/downloads/a2level/16.01-mechanics-momentum-projectiles-and-moments-answerkey.pdf'
    }
  },
  {
    slug: 'alevel-s1',
    code: 'S1',
    hostTrackId: 'aslevel',
    cbtTrack: 'alevel-s1',
    title: {
      en: 'A-Level Probability & Statistics 1 (S1 · Cambridge 9709/5 & Edexcel IAL WST01)',
      ar: 'الاحتمالات والإحصاء 1 (S1 · كامبريدج 9709/5 وإدكسل IAL WST01)'
    },
    subtitle: {
      en: 'Applied AS Statistics: coded mean/variance, histograms & box plots, permutations & combinations, conditional probability, discrete RVs, Binomial/Geometric & Normal distributions.',
      ar: 'الإحصاء التطبيقي للمستوى AS: تمثيل البيانات والترميز، التباديل والتوافيق، الاحتمال الشرطي، المتغيرات المتقطعة، ذي الحدين والتوزيع الطبيعي.'
    },
    eyebrow: {
      en: 'CAMBRIDGE 9709/5 & EDEXCEL IAL WST01 · STATISTICS 1',
      ar: 'كامبريدج 9709/5 وإدكسل WST01 · الإحصاء 1'
    },
    stats: [
      { label: { en: 'Papers', ar: 'الأوراق' }, value: { en: '9709 Paper 5 (50m) & IAL WST01 (75m)', ar: 'ورقة 9709/5 ووحدة WST01' } },
      { label: { en: 'Chapters', ar: 'الفصول' }, value: { en: '6 Probability & Normal Labs', ar: '6 فصول إحصائية ومختبر التوزيع الطبيعي' } },
      { label: { en: 'Full Exams', ar: 'الاختبارات' }, value: { en: '20 Printable + Unlimited CBT', ar: '20 اختبارًا للطباعة + محاكي CBT' } }
    ],
    chapterRefs: [
      { track: 'aslevel', id: 'as-datarepresent' },
      { track: 'aslevel', id: 'as-permcomb' },
      { track: 'aslevel', id: 'as-stats' },
      { track: 'aslevel', id: 'as-drv' },
      { track: 'aslevel', id: 'as-bindist' },
      { track: 'aslevel', id: 'as-normdist' }
    ],
    cbtButtons: [
      { track: 'alevel-s1', idx: 0, en: '💻 CBT 9709 Paper 5 (S1 · 1h 15m)', ar: '💻 محاكي كامبريدج 9709 S1' },
      { track: 'alevel-s1', idx: 1, en: '💻 CBT Edexcel WST01 (S1 · 1h 30m)', ar: '💻 محاكي إدكسل WST01' }
    ],
    examSpecs: [
      { spec: 'Cambridge AS Level — Paper 5 (Statistics 1)', bankId: 'aslevel', en: 'Generate 9709 Paper 5 ↻', ar: 'توليد ورقة 9709 S1 ↻' },
      { spec: 'Edexcel IAL — Statistics 1 (WST01)', bankId: 'aslevel', en: 'Generate IAL WST01 ↻', ar: 'توليد ورقة WST01 ↻' }
    ],
    examSources: [
      { track: 'aslevel', prefix: 'full-exam-cambridge-9709-paper-5-statistics-1-', limit: 10 },
      { track: 'aslevel', prefix: 'full-exam-edexcel-ial-wst01-statistics-1-', limit: 10 }
    ],
    featuredPdf: {
      en: 'Normal Distribution, Z-Scores & Approximations (19.01)',
      ar: 'التوزيع الطبيعي والدرجات المعيارية Z (19.01)',
      ws: '/downloads/aslevel/19.01-normal-distribution-worksheet.pdf',
      ak: '/downloads/aslevel/19.01-normal-distribution-answerkey.pdf'
    }
  },
  {
    slug: 'alevel-s2',
    code: 'S2',
    hostTrackId: 'a2level',
    cbtTrack: 'alevel-s2',
    title: {
      en: 'A-Level Probability & Statistics 2 (S2 · Cambridge 9709/6 & Edexcel IAL WST02)',
      ar: 'الاحتمالات والإحصاء 2 (S2 · كامبريدج 9709/6 وإدكسل IAL WST02)'
    },
    subtitle: {
      en: 'Applied AL2 Statistics: Poisson distribution & approximations, continuous random variables, Central Limit Theorem, unbiased estimation, confidence intervals & Type I/II hypothesis tests.',
      ar: 'الإحصاء التطبيقي للمستوى AL2: توزيع بواسون، المتغيرات العشوائية المتصلة، نظرية النهاية المركزية، فترات الثقة واختبارات الفرضيات.'
    },
    eyebrow: {
      en: 'CAMBRIDGE 9709/6 & EDEXCEL IAL WST02 · STATISTICS 2',
      ar: 'كامبريدج 9709/6 وإدكسل WST02 · الإحصاء 2'
    },
    stats: [
      { label: { en: 'Papers', ar: 'الأوراق' }, value: { en: '9709 Paper 6 (50m) & IAL WST02 (75m)', ar: 'ورقة 9709/6 ووحدة WST02' } },
      { label: { en: 'Chapters', ar: 'الفصول' }, value: { en: '4 Advanced Inference & S2 Labs', ar: '4 فصول متقدمة في الاستدلال والفرضيات' } },
      { label: { en: 'Full Exams', ar: 'الاختبارات' }, value: { en: '20 Printable + Unlimited CBT', ar: '20 اختبارًا للطباعة + محاكي CBT' } }
    ],
    chapterRefs: [
      { track: 'a2level', id: 'a2l-poisson' },
      { track: 'a2level', id: 'a2l-conrv' },
      { track: 'a2level', id: 'a2l-sampling' },
      { track: 'a2level', id: 'a2l-hypothesis' }
    ],
    cbtButtons: [
      { track: 'alevel-s2', idx: 0, en: '💻 CBT 9709 Paper 6 (S2 · 1h 15m)', ar: '💻 محاكي كامبريدج 9709 S2' },
      { track: 'alevel-s2', idx: 1, en: '💻 CBT Edexcel WST02 (S2 · 1h 30m)', ar: '💻 محاكي إدكسل WST02' }
    ],
    examSpecs: [
      { spec: 'Cambridge A Level — Paper 6 (Statistics 2)', bankId: 'a2level', en: 'Generate 9709 Paper 6 ↻', ar: 'توليد ورقة 9709 S2 ↻' },
      { spec: 'Edexcel IAL — Statistics 2 (WST02)', bankId: 'a2level', en: 'Generate IAL WST02 ↻', ar: 'توليد ورقة WST02 ↻' }
    ],
    examSources: [
      { track: 'a2level', prefix: 'full-exam-cambridge-9709-paper-6-statistics-2-', limit: 10 },
      { track: 'a2level', prefix: 'full-exam-edexcel-ial-wst02-statistics-2-', limit: 10 }
    ],
    featuredPdf: {
      en: 'Poisson Distribution & Binomial Approximations (12.01)',
      ar: 'توزيع بواسون والتقريبات الاحتمالية (12.01)',
      ws: '/downloads/a2level/12.01-poisson-distribution-worksheet.pdf',
      ak: '/downloads/a2level/12.01-poisson-distribution-answerkey.pdf'
    }
  }
];

function loadManifest(trackId) {
  const mfPath = path.join(ROOT, 'public', 'downloads', trackId, 'manifest.json');
  if (!fs.existsSync(mfPath)) return [];
  try {
    return JSON.parse(fs.readFileSync(mfPath, 'utf8'));
  } catch (e) {
    return [];
  }
}

module.exports = function () {
  const migrated = require('./migratedContent')();
  const manifests = {
    aslevel: loadManifest('aslevel'),
    a2level: loadManifest('a2level')
  };
  const pages = [];

  for (const def of SUBTRACK_DEFS) {
    const hostTrack = migrated[def.hostTrackId];
    if (!hostTrack) continue;

    const chMaps = {
      aslevel: new Map(migrated.aslevel.chapters.map((c) => [c.id, c])),
      a2level: new Map(migrated.a2level.chapters.map((c) => [c.id, c]))
    };

    const chapters = def.chapterRefs
      .map((ref) => {
        const ch = chMaps[ref.track] && chMaps[ref.track].get(ref.id);
        return ch ? Object.assign({}, ch, { hostTrackId: ref.track }) : null;
      })
      .filter(Boolean);

    const utils = parseTrackUtilityIds(def.hostTrackId);

    // Collect balanced printable full exams (capped at <= 20 total to respect HTML budgets)
    const exams = [];
    for (const src of def.examSources) {
      const mf = manifests[src.track] || [];
      const matched = mf
        .filter((item) => item && item.isFullExam && String(item.worksheet || '').startsWith(src.prefix))
        .slice(0, src.limit || 10)
        .map((item) => ({
          track: src.track,
          num: item.num,
          title: item.title,
          unitTitle: item.unitTitle || '',
          worksheet: item.worksheet,
          examHref: `/downloads/${src.track}/${item.worksheet}`,
          keyHref: `/downloads/${src.track}/${item.answerkey}`
        }));
      exams.push(...matched);
    }

    for (const loc of ['en', 'ar']) {
      const isAr = loc === 'ar';
      const titleStr = stripHtmlAndMath(def.title[loc] || def.title.en);
      const subStr = stripHtmlAndMath(def.subtitle[loc] || def.subtitle.en);
      pages.push({
        slug: def.slug,
        code: def.code,
        hostTrackId: def.hostTrackId,
        cbtTrack: def.cbtTrack,
        pageLocale: loc,
        isRtl: isAr,
        permalink: isAr ? `/ar/${def.slug}/index.html` : `/${def.slug}/index.html`,
        canonicalPath: isAr ? `/ar/${def.slug}/` : `/${def.slug}/`,
        enAltPath: `/${def.slug}/`,
        arAltPath: `/ar/${def.slug}/`,
        title: `${titleStr} · ClipSAT`,
        description: subStr,
        courseTitle: titleStr,
        eyebrow: def.eyebrow,
        h1: def.title,
        subtitle: def.subtitle,
        stats: def.stats,
        chapters,
        allHostChapters: chapters,
        meta: hostTrack.meta.meta,
        cbtButtons: def.cbtButtons,
        examSpecs: def.examSpecs,
        featuredPdf: def.featuredPdf,
        printableExams: exams.slice(0, 20),
        practiceSetId: utils.practiceSetId,
        practiceSetIcon: (hostTrack.practiceSet && hostTrack.practiceSet.icon) || '§',
        testGeneratorId: utils.testGeneratorId,
        downloadsId: utils.downloadsId,
        railNoTrackId: utils.railNoTrackId
      });
    }
  }

  return pages;
};
