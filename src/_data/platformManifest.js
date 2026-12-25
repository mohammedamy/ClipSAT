'use strict';

/**
 * src/_data/platformManifest.js — Canonical Build-Time Single Source of Truth
 *
 * Dynamically computes and exports every platform metric, per-track count,
 * SSG worksheet manifest, authentic practice-set specification, category count,
 * and chronological release feed directly from repository data files at Eleventy
 * build time. Consumed by templates (`platformManifest` & `tracksManifest`),
 * `build.js`, `scripts/sync-docs.js`, and verification suites.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { NAV_TREE_DATA, getNavTreeData, getAllNavLeaves } = require('./navTreeData');
const { isStandaloneAndroidBuild, shouldIncludeTrackInCurrentBuild } = require('./webOnlyTracks');

const ROOT_DEFAULT = path.resolve(__dirname, '..', '..');

const CATEGORY_META = {
  usStandardized: {
    id: 'tests',
    tracks: [
      'sat', 'satrw', 'act', 'acter', 'act2', 'act2l2', 'act2phys', 'act2chem', 'act2bio',
      'est', 'estlw', 'est2', 'est2l2', 'est2phys', 'est2chem', 'est2bio',
      'gmat', 'gmatdi', 'gmatvr',
    ],
  },
  saudiQiyas: {
    id: 'national',
    tracks: [
      'qudrat', 'qudratv', 'tahsili', 'tahphys', 'tahchem', 'tahbio',
      'pgat', 'pgatv', 'gaten', 'step',
    ],
  },
  ap: {
    id: 'ap',
    tracks: [
      'apab', 'apbc', 'appc', 'apstats', 'apchem', 'apbio',
      'apphys1', 'apphys2', 'apphyscm', 'apphyscem', 'apush',
    ],
  },
  ukCamEdx: {
    id: 'igcse-edexcel',
    tracks: ['igcse', 'igcsebio', 'edexcel', 'addmath', 'aslevel', 'a2level', 'asbio', 'a2bio', 'aqao', 'aqaas', 'aqaa2'],
  },
  alevel: {
    id: 'alevel',
    tracks: ['aslevel', 'a2level', 'asbio', 'a2bio', 'aqaas', 'aqaa2'],
  },
  ib: {
    id: 'ib',
    tracks: ['ibsl', 'ibhl'],
  },
  englishRw: {
    id: 'english-rw',
    tracks: ['satrw', 'acter', 'estlw', 'gmatvr', 'step'],
  },
  coreSecondary: {
    id: 'core',
    tracks: ['calculus', 'algebra', 'alg2', 'geo', 'precalc'],
  },
  olympiad: {
    id: 'olympiad',
    tracks: ['olympiad'],
  },
  university: {
    id: 'univ',
    tracks: ['linalg', 'mvc', 'odes', 'mathai'],
  },
};

const CATALOG_ORDER = [
  'calculus', 'algebra', 'alg2', 'geo', 'precalc',
  'linalg', 'mvc', 'odes', 'mathai',
  'apab', 'apbc', 'appc', 'apstats', 'apchem', 'apbio', 'apphys1', 'apphys2', 'apphyscm', 'apphyscem', 'apush',
  'igcse', 'edexcel', 'addmath', 'aslevel', 'a2level', 'igcsebio', 'asbio', 'a2bio', 'aqao', 'aqaas', 'aqaa2', 'ibsl', 'ibhl',
  'sat', 'satrw', 'act', 'acter', 'est', 'estlw', 'act2', 'act2l2', 'act2phys', 'act2chem', 'act2bio',
  'gmat', 'gmatdi', 'gmatvr', 'est2', 'est2l2', 'est2phys', 'est2chem', 'est2bio',
  'qudrat', 'qudratv', 'pgat', 'pgatv', 'tahsili', 'tahphys', 'tahchem', 'tahbio', 'gaten', 'step',
  'olympiad',
];

const CATALOG_SPECS = {
  calculus: { code: 'CALC', cat: 'core', featured: true, outcomeEn: 'Limits, derivatives, integrals, and the Fundamental Theorem with live explorers.', outcomeAr: 'النهايات والمشتقات والتكامل والنظرية الأساسية مع مستكشفات تفاعلية.' },
  algebra: { code: 'ALG-1', cat: 'core', outcomeEn: 'Linear equations, quadratics, exponents, and polynomials with visual graphs.', outcomeAr: 'المعادلات الخطية والتربيعية والأسس وكثيرات الحدود بتمثيل بصري.' },
  alg2: { code: 'ALG-2', cat: 'core', outcomeEn: 'Functions, complex numbers, logarithms, rational expressions, series, and conics.', outcomeAr: 'الدوال والأعداد المركبة واللوغاريتمات والكسور الجبرية والمتسلسلات والقطوع.' },
  geo: { code: 'GEOM', cat: 'core', outcomeEn: 'Proofs, congruence, similarity, circles, right-triangle trig, and 3D solids.', outcomeAr: 'البراهين والتطابق والتشابه والدوائر وحساب المثلثات والمجسمات.' },
  precalc: { code: 'PRECALC', cat: 'core', outcomeEn: 'Trigonometry, vectors, conics, polar coordinates, and limits bridging to Calculus.', outcomeAr: 'المثلثات والمتجهات والقطوع والإحداثيات القطبية والنهايات نحو التفاضل.' },
  linalg: { code: 'LINALG', cat: 'univ', outcomeEn: 'Matrices, linear transformations, eigenvalues, orthogonality, and SVD geometry.', outcomeAr: 'المصفوفات والتحويلات الخطية والقيم الذاتية والتعامد وتحليل القيم المفردة.' },
  mvc: { code: 'MVC', cat: 'univ', outcomeEn: 'Partial derivatives, gradients, multiple integrals, Green, Stokes, and Divergence.', outcomeAr: 'المشتقات الجزئية والتدرج والتكاملات المتعددة ونظريات غرين وستوكس.' },
  odes: { code: 'ODES', cat: 'univ', outcomeEn: 'First/second-order ODEs, Laplace transforms, phase portraits, and Fourier series.', outcomeAr: 'المعادلات التفاضلية وتحويل لابلاس ومستويات الطور ومتسلسلات فورييه.' },
  mathai: { code: 'MATH-AI', cat: 'univ', outcomeEn: 'Matrix calculus, probability, backpropagation, optimization, and attention math.', outcomeAr: 'تفاضل المصفوفات والاحتمالات والانتشار الخلفي والتحسين للذكاء الاصطناعي.' },
  apab: { code: 'AP AB', cat: 'ap', outcomeEn: 'College Board CED Units 1–8: limits, differentiation, integration, and ODEs.', outcomeAr: 'وحدات College Board AB الثمانية: النهايات والاشتقاق والتكامل والمعادلات التفاضلية.' },
  apbc: { code: 'AP BC', cat: 'ap', outcomeEn: 'College Board Units 6BC–10: Euler, logistic, parametric, polar, and Taylor series.', outcomeAr: 'وحدات AP BC المتقدمة: التكامل والقطبية والمعادلات الوسيطية ومتسلسلات تايلور.' },
  appc: { code: 'AP PC', cat: 'ap', outcomeEn: 'Polynomial, rational, exponential, logarithmic, trigonometric, and polar modeling.', outcomeAr: 'نمذجة الدوال الكثيرة الحدود والأسية واللوغاريتمية والمثلثية والقطبية.' },
  apstats: { code: 'AP STAT', cat: 'ap', outcomeEn: 'Data exploration, sampling, probability, inference, chi-square, and regression.', outcomeAr: 'تحليل البيانات والاحتمالات والاستدلال الإحصائي واختبارات الفروض والانحدار.' },
  apchem: { code: 'AP CHEM', cat: 'ap', outcomeEn: 'Atomic PES, bonding, IMFs, stoichiometry, kinetics, equilibrium, and electrochemistry.', outcomeAr: 'البنية الذرية والروابط والحركية والاتزان والأحماض والكهروكيمياء.' },
  apbio: { code: 'AP BIO', cat: 'ap', outcomeEn: 'Cellular energetics, genetics, gene expression, evolution, and ecology CED units.', outcomeAr: 'طاقة الخلية والوراثة والتعبير الجيني والتطور والبيئة وفق College Board.' },
  apphys1: { code: 'AP P1', cat: 'ap', outcomeEn: 'Revised 2025–26 CED kinematics, dynamics, rotation, SHM, and Unit 8 fluids.', outcomeAr: 'الحركة والقوى والطاقة والزخم والدوران والحركة التوافقية والموائع.' },
  apphys2: { code: 'AP P2', cat: 'ap', outcomeEn: 'Thermodynamics, electrostatics, RC circuits, magnetism, optics, and modern physics.', outcomeAr: 'الديناميكا الحرارية والكهرباء الساكنة ودوائر RC والمغناطيسية والبصريات.' },
  apphyscm: { code: 'AP C:M', cat: 'ap', outcomeEn: 'Calculus-based mechanics: drag ODEs, potential wells, rotation, and gravitation.', outcomeAr: 'الميكانيكا بالتفاضل والتكامل: معادلات المقاومة والجهد والدوران والجاذبية.' },
  apphyscem: { code: 'AP C:EM', cat: 'ap', outcomeEn: 'Calculus-based E&M: Gauss, Biot-Savart, Faraday, RC/RL/LC ODEs, and Maxwell.', outcomeAr: 'الكهرباء والمغناطيسية بالتفاضل: غاوس وبيو سافار وفاراداي وماكسويل.' },
  apush: { code: 'APUSH', cat: 'ap', outcomeEn: 'College Board Periods 1–9 (1491–Present): primary sources, SAQ, DBQ, and LEQ.', outcomeAr: 'تاريخ الولايات المتحدة AP للفترات 1–9 (1491–الحاضر): المصادر وSAQ وDBQ وLEQ.' },
  igcse: { code: '0580', cat: 'intl', igcse: true, featured: true, outcomeEn: 'Cambridge 0580 Core (P1/P3) & Extended (P2/P4) with markscheme steps.', outcomeAr: 'كامبريدج 0580 الأساسي والممتد (أوراق 1–4) مع توزيع درجات التصحيح.' },
  edexcel: { code: '4MA1 · 4PM1', cat: 'intl', igcse: true, outcomeEn: 'Edexcel IGCSE Suite: 4MA1-F/H, 4XMA1 modular, 4MB1, and 4PM1 papers.', outcomeAr: 'منظومة إدكسل الدولية: 4MA1 و4XMA1 المعياري و4MB1 و4PM1.' },
  addmath: { code: '0606', cat: 'intl', igcse: true, outcomeEn: 'Cambridge 0606 Additional Maths: surds, circular measure, calculus, and kinematics.', outcomeAr: 'الرياضيات الإضافية 0606: الجذور والقياس الدائري والتفاضل والتكامل والحركة.' },
  aslevel: { code: 'AS · P1–S1', cat: 'intl', igcse: true, alevel: true, outcomeEn: 'Cambridge 9709 & IAL AS Suite: Pure 1, Pure 2, Mechanics, and Stats 1.', outcomeAr: 'مستوى AS كامبريدج 9709 وإدكسل IAL: وحدات P1 وP2 والميكانيكا وS1.' },
  a2level: { code: 'A2 · P3–S2', cat: 'intl', igcse: true, alevel: true, outcomeEn: 'Cambridge 9709 & IAL A2 Suite: Pure 3/4, Mechanics, and Stats 2.', outcomeAr: 'مستوى A2 كامبريدج 9709 وإدكسل IAL: وحدات P3/P4 والميكانيكا وS2.' },
  igcsebio: { code: '0610', cat: 'intl', igcse: true, outcomeEn: 'Cambridge IGCSE Biology 0610: cells, enzymes, physiology, genetics, and ecology.', outcomeAr: 'أحياء كامبريدج IGCSE 0610: الخلايا والإنزيمات والوراثة والبيئة.' },
  asbio: { code: '9700 AS', cat: 'intl', igcse: true, alevel: true, outcomeEn: 'Cambridge 9700 AS Biology: microscopy, biomolecules, membranes, mitosis, and immunity.', outcomeAr: 'أحياء كامبريدج 9700 AS: المجهر والجزيئات والأغشية والانقسام والمناعة.' },
  a2bio: { code: '9700 A2', cat: 'intl', igcse: true, alevel: true, outcomeEn: 'Cambridge 9700 A2 Biology: respiration, photosynthesis, homeostasis, genetics, and CRISPR.', outcomeAr: 'أحياء كامبريدج 9700 A2: التنفس والبناء الضوئي والاتزان والوراثة.' },
  aqao: { code: '8300 · 9233', cat: 'intl', igcse: true, outcomeEn: 'UK AQA GCSE 8300 (P1 Non-Calc, P2/P3 Calc) plus OxfordAQA 9260 & revised 9233 IGCSE.', outcomeAr: 'AQA البريطانية 8300 وأوكسفورد AQA الدولية 9260 و9233 المعدّل مع مصفوفات وتفاضل تمهيدي.' },
  aqaas: { code: '7356 · 9760 AS', cat: 'intl', igcse: true, alevel: true, outcomeEn: 'UK GCE AQA AS 7356 plus OxfordAQA 9660 & revised 9760 Units 1–3 (Pure, Mech & Stats).', outcomeAr: 'AQA البريطانية AS 7356 وأوكسفورد AQA 9660 و9760 المعدّل (الوحدات 1–3).' },
  aqaa2: { code: '7357 · 9760 A2', cat: 'intl', igcse: true, alevel: true, outcomeEn: 'UK GCE AQA A-level 7357 plus OxfordAQA 9660 & revised 9760 Units 4–6 (Pure, Mech & Stats).', outcomeAr: 'AQA البريطانية A2 7357 وأوكسفورد AQA 9660 و9760 المعدّل (الوحدات 4–6).' },
  ibsl: { code: 'IB SL', cat: 'intl', ib: true, outcomeEn: 'IB Suite for MYP, AA SL & AI SL Papers 1–2 with GDC workflows.', outcomeAr: 'منظومة البكالوريا الدولية MYP وAA SL وAI SL مع مهارات حاسبة GDC.' },
  ibhl: { code: 'IB HL', cat: 'intl', ib: true, outcomeEn: 'IB Higher Level AA HL, AI HL, and 75-minute Paper 3 investigations.', outcomeAr: 'البكالوريا الدولية HL لمساري AA وAI ومختبر الورقة الثالثة الاستقصائية.' },
  sat: { code: 'SAT', cat: 'tests', featured: true, outcomeEn: 'Digital SAT Math adaptive modules with Desmos tactics and SPR drills.', outcomeAr: 'رياضيات SAT الرقمي التكيفي مع استراتيجيات Desmos ومسائل الإجابة الحرة.' },
  satrw: { code: 'SAT R&W', cat: 'tests', rw: true, outcomeEn: 'Digital SAT Reading & Writing: craft, evidence, conventions, and expression.', outcomeAr: 'القراءة والكتابة لـ SAT الرقمي: المفردات والأدلة والقواعد والبلاغة.' },
  act: { code: 'ACT', cat: 'tests', outcomeEn: '2025–26 Enhanced ACT Math (45 Qs · 50 min) across all four domains.', outcomeAr: 'رياضيات ACT المطوّر (45 سؤالًا · 50 دقيقة) بجميع المحاور الرسمية.' },
  acter: { code: 'ACT E&R', cat: 'tests', rw: true, outcomeEn: 'ACT English editing, rhetorical precision, and timed reading comprehension.', outcomeAr: 'تحرير النصوص الإنجليزية وفهم المقروء الموقّت لاختبار ACT.' },
  est: { code: 'EST I', cat: 'tests', outcomeEn: 'EST I Math Sections 3 (No-Calc) & 4 (Calc) with full timed papers.', outcomeAr: 'رياضيات EST I للقسمين الثالث (بدون حاسبة) والرابع (بالحاسبة).' },
  estlw: { code: 'EST LIT', cat: 'tests', rw: true, outcomeEn: 'EST I Literacy: evidence passages, paired texts, charts, and grammar rules.', outcomeAr: 'القراءة والكتابة لـ EST I: الأدلة والنصوص المزدوجة والقواعد.' },
  act2: { code: 'ACT2 L1', cat: 'tests', outcomeEn: 'ACT International Subject Test Math Level 1 algebra, geometry, and trig.', outcomeAr: 'اختبار ACT 2 الدولي للرياضيات المستوى الأول بجميع محاوره.' },
  act2l2: { code: 'ACT2 L2', cat: 'tests', outcomeEn: 'ACT International Subject Test Math Level 2 vectors, matrices, and conics.', outcomeAr: 'اختبار ACT 2 الدولي للرياضيات المستوى الثاني المتقدم.' },
  act2phys: { code: 'ACT2 PHY', cat: 'tests', outcomeEn: 'ACT Subject Test Physics: mechanics, optics, electromagnetism, and quantum.', outcomeAr: 'اختبار ACT 2 في الفيزياء: الميكانيكا والبصريات والكهرباء والكم.' },
  act2chem: { code: 'ACT2 CHM', cat: 'tests', outcomeEn: 'ACT Subject Test Chemistry: stoichiometry, equilibrium, kinetics, and labs.', outcomeAr: 'اختبار ACT 2 في الكيمياء: الحسابات الكيميائية والاتزان والمختبر.' },
  act2bio: { code: 'ACT2 BIO', cat: 'tests', outcomeEn: 'ACT Subject Test Biology: biochemistry, genetics, physiology, and ecology.', outcomeAr: 'اختبار ACT 2 في الأحياء: الكيمياء الحيوية والوراثة والبيئة.' },
  gmat: { code: 'GMAT QR', cat: 'tests', featured: true, outcomeEn: 'GMAT Focus Quantitative Reasoning (21 Qs · 45 min · No Calculator).', outcomeAr: 'الاستدلال الكمي GMAT Focus (21 سؤالًا · 45 دقيقة · بدون حاسبة).' },
  gmatdi: { code: 'GMAT DI', cat: 'tests', outcomeEn: 'GMAT Focus Data Insights: Data Sufficiency, Multi-Source, and Two-Part.', outcomeAr: 'تحليل البيانات GMAT Focus: كفاية البيانات والجداول والمتعدد المصادر.' },
  gmatvr: { code: 'GMAT VR', cat: 'tests', rw: true, outcomeEn: 'GMAT Focus Verbal: Critical Reasoning arguments and Reading Comprehension.', outcomeAr: 'الاستدلال اللفظي GMAT Focus: التفكير النقدي وفهم المقروء.' },
  est2: { code: 'EST2 L1', cat: 'tests', outcomeEn: 'EST II Math Level 1 functions, geometry, sequences, and solid mensuration.', outcomeAr: 'رياضيات EST II المستوى الأول: الدوال والهندسة والمتتابعات والمجسمات.' },
  est2l2: { code: 'EST2 L2', cat: 'tests', outcomeEn: 'EST II Math Level 2 complex numbers, matrices, polar, and intro calculus.', outcomeAr: 'رياضيات EST II المستوى الثاني: الأعداد المركبة والمصفوفات والتفاضل.' },
  est2phys: { code: 'EST2 PHY', cat: 'tests', outcomeEn: 'EST II Physics mechanics, waves, optics, circuits, induction, and thermal.', outcomeAr: 'فيزياء EST II: الميكانيكا والموجات والضوء والدوائر والحرارة.' },
  est2chem: { code: 'EST2 CHM', cat: 'tests', outcomeEn: 'EST II Chemistry bonding, gases, equilibrium, redox, and organic reactions.', outcomeAr: 'كيمياء EST II: الروابط والغازات والاتزان والأكسدة والعضوية.' },
  est2bio: { code: 'EST2 BIO', cat: 'tests', outcomeEn: 'EST II Biology cellular energetics, genetics, biotech, physiology, and ecology.', outcomeAr: 'أحياء EST II: الطاقة الخلوية والوراثة والتقنية الحيوية والبيئة.' },
  qudrat: { code: 'GAT', cat: 'national', featured: true, outcomeEn: 'Saudi Qiyas GAT Quantitative: 40s/Q CBT drills, comparisons, and 7 books.', outcomeAr: 'القدرات العامة الكمي (قياس): تدريبات 40 ث/سؤال والمقارنات و7 كتب.' },
  qudratv: { code: 'GAT-V', cat: 'national', outcomeEn: 'Saudi Qiyas GAT Verbal: analogies, sentence completion, context errors, and passages.', outcomeAr: 'القدرات العامة اللفظي: التناظر وإكمال الجمل والخطأ السياقي والمقروء.' },
  pgat: { code: 'PGAT', cat: 'national', outcomeEn: 'Post-Graduate Qudrat Quantitative: logic, comparisons, matrices, and spatial 3D.', outcomeAr: 'قدرات الجامعيين الكمي: المنطق والمقارنات والمصفوفات والقدرات المكانية.' },
  pgatv: { code: 'PGAT-V', cat: 'national', outcomeEn: 'Post-Graduate Qudrat Verbal: critical arguments, syllogisms, and reading analysis.', outcomeAr: 'قدرات الجامعيين اللفظي: التفكير النقدي والقياس المنطقي والتحليل.' },
  tahsili: { code: 'SAAT', cat: 'national', featured: true, outcomeEn: 'Saudi SAAT Tahsili Math: Grades 10–12 syllabus, 25-min sprints, and 4 books.', outcomeAr: 'التحصيلي رياضيات (قياس): منهج الثانوي وسباقات 25 دقيقة و4 أجزاء.' },
  tahphys: { code: 'SAAT PHY', cat: 'national', outcomeEn: 'Saudi SAAT Tahsili Physics: mechanics, optics, electricity, magnetism, and modern.', outcomeAr: 'التحصيلي فيزياء: الميكانيكا والبصريات والكهرباء والمغناطيسية والحديثة.' },
  tahchem: { code: 'SAAT CHM', cat: 'national', outcomeEn: 'Saudi SAAT Tahsili Chemistry: periodicity, bonding, equilibrium, acids, and organic.', outcomeAr: 'التحصيلي كيمياء: الجدول الدوري والروابط والاتزان والأحماض والعضوية.' },
  tahbio: { code: 'SAAT BIO', cat: 'national', outcomeEn: 'Saudi SAAT Tahsili Biology: taxonomy, cells, human systems, genetics, and ecology.', outcomeAr: 'التحصيلي أحياء: التصنيف والخلية وأجهزة الجسم والوراثة والبيئة.' },
  gaten: { code: 'GAT-EN', cat: 'national', outcomeEn: 'English-medium Saudi Qiyas GAT & SAAT Math with complete bilingual banks.', outcomeAr: 'القدرات والتحصيلي باللغة الإنجليزية (قياس) مع بنوك الأسئلة الكاملة.' },
  step: { code: 'STEP', cat: 'national', rw: true, outcomeEn: 'Qiyas STEP English: Reading, Structure, Neural Listening audio, and Analysis.', outcomeAr: 'كفايات الإنجليزية STEP: القراءة والتراكيب والاستماع الصوتي والتحليل.' },
  olympiad: { code: 'NSMO', cat: 'tests', outcomeEn: 'Saudi NSMO, KAUST KMC, AMC, AIME, and IMO Olympiad proof training.', outcomeAr: 'أولمبياد الرياضيات: نسما وكاوست وموهبة ومسابقات AMC وAIME وIMO.' },
};

const PRACTICE_SET_SPECS = {
  sat: { badgeEn: 'Bluebook Module 1 & 2 Graded Set (50 Items · ~80 min)', badgeAr: 'مجموعة وحدات SAT الرقمي المقيّمة (50 سؤالًا · 80 د)', descEn: 'Work through 50 Digital SAT Math MCQ & Student-Produced Response items with Desmos strategies and full derivations.', descAr: 'تدرّب على 50 مسألة محاكية لوحدات SAT الرقمي مع استراتيجيات Desmos والحلول الكاملة خطوة بخطوة.', ctaEn: 'Open SAT Practice Set (50 Items) →', ctaAr: 'افتح تدريبات SAT (50 سؤالًا) ←' },
  satrw: { badgeEn: 'Bluebook R&W Module Graded Set (50 Items · ~60 min)', badgeAr: 'مجموعة قراءة وكتابة SAT الرقمي (50 سؤالًا · 60 د)', descEn: 'Work through 50 Craft, Information, Conventions & Expression items with passage elimination notes.', descAr: 'تدرّب على 50 سؤال قراءة وكتابة وفق مواصفات Bluebook مع شرح استبعاد الخيارات.', ctaEn: 'Open SAT R&W Set (50 Items) →', ctaAr: 'افتح تدريبات SAT R&W (50 سؤالًا) ←' },
  act: { badgeEn: 'Enhanced ACT Math Graded Paper (50 Items · ~55 min)', badgeAr: 'مجموعة تدريبات ACT الرياضيات المطوّر (50 سؤالًا · 55 د)', descEn: 'Work through 50 four-choice Enhanced ACT Math problems with calculator tactics and full step-by-step solutions.', descAr: 'تدرّب على 50 مسألة بأربعة خيارات وفق ACT المطوّر مع استراتيجيات الحل السريع والشرح الكامل.', ctaEn: 'Open ACT Math Set (50 Items) →', ctaAr: 'افتح تدريبات ACT (50 سؤالًا) ←' },
  acter: { badgeEn: 'ACT English & Reading Passage Set (50 Items · ~45 min)', badgeAr: 'مجموعة ACT الإنجليزية والقراءة (50 سؤالًا · 45 د)', descEn: 'Work through 50 ACT rhetorical editing and reading comprehension items with full rationales.', descAr: 'تدرّب على 50 سؤالًا في تحرير النصوص وفهم المقروء لـ ACT مع التبريرات الكاملة.', ctaEn: 'Open ACT E&R Set (50 Items) →', ctaAr: 'افتح تدريبات ACT E&R (50 سؤالًا) ←' },
  qudrat: { badgeEn: 'Qiyas Quantitative Graded Drill (50 Items · ~35 min No-Calc)', badgeAr: 'تدريب قياس الكمي المتدرج (50 سؤالًا · 35 د بدون حاسبة)', descEn: 'Work through 50 no-calculator Qudrat Quantitative & Comparison items with 40-second shortcuts and full proofs.', descAr: 'تدرّب على 50 مسألة قدرات كمي ومقارنات بدون حاسبة مع اختصارات الـ 40 ثانية والاشتقاق الكامل.', ctaEn: 'Open Qudrat Quantitative Set (50 Items) →', ctaAr: 'افتح تدريب القدرات الكمي (50 سؤالًا) ←' },
  qudratv: { badgeEn: 'Qiyas GAT Verbal Graded Drill (50 Items · ~35 min)', badgeAr: 'تدريب القدرات اللفظي المتدرج (50 سؤالًا · 35 د)', descEn: 'Work through 50 analogies, contextual error, sentence completion, and reading items with Qiyas elimination rules.', descAr: 'تدرّب على 50 سؤالًا في التناظر اللفظي والخطأ السياقي وإكمال الجمل واستيعاب المقروء.', ctaEn: 'Open Qudrat Verbal Set (50 Items) →', ctaAr: 'افتح تدريب القدرات اللفظي (50 سؤالًا) ←' },
  tahsili: { badgeEn: 'SAAT Achievement Math Graded Paper (50 Items · 50 min No-Calc)', badgeAr: 'مجموعة التحصيلي رياضيات المتدرجة (50 سؤالًا · 50 د بدون حاسبة)', descEn: 'Work through 50 Grades 10–12 SAAT Mathematics items with no-calculator shortcuts and complete derivations.', descAr: 'تدرّب على 50 مسألة من منهج التحصيلي للصفوف الثانوية الثلاثة بدون حاسبة مع الحلول التفصيلية.', ctaEn: 'Open Tahsili Math Set (50 Items) →', ctaAr: 'افتح تدريب التحصيلي (50 سؤالًا) ←' },
  apab: { badgeEn: 'College Board AP Calc AB CED Set (50 Items · 105 min)', badgeAr: 'مجموعة AP تفاضل AB وفق منهج CED (50 مسألة · 105 د)', descEn: 'Work through 50 Units 1–8 MCQ & FRQ problems aligned to College Board CED skills and scoring guidelines.', descAr: 'تدرّب على 50 مسألة مطابقة لوحدات College Board AB مع معايير التصحيح والحلول الكاملة.', ctaEn: 'Open AP Calc AB Set (50 Items) →', ctaAr: 'افتح تدريبات AP AB (50 مسألة) ←' },
  apbc: { badgeEn: 'College Board AP Calc BC Units 6BC–10 Set (50 Items · 105 min)', badgeAr: 'مجموعة AP تفاضل BC الوحدات 6BC–10 (50 مسألة · 105 د)', descEn: 'Work through 50 BC-exclusive integration, Euler/logistic, parametric/polar, and Taylor series problems with CED skill tags.', descAr: 'تدرّب على 50 مسألة في تقنيات التكامل والقطبية والمتسلسلات وفق منهج College Board BC.', ctaEn: 'Open AP Calc BC Set (50 Items) →', ctaAr: 'افتح تدريبات AP BC (50 مسألة) ←' },
  igcse: { badgeEn: 'Cambridge 0580 Paper 2 & 4 Graded Set (50 Items · 90 min)', badgeAr: 'مجموعة كامبريدج 0580 للورقتين 2 و4 (50 مسألة · 90 د)', descEn: 'Work through 50 Core & Extended Cambridge 0580 problems with [M1]/[A1]/[B1] markscheme steps.', descAr: 'تدرّب على 50 مسألة لمنهج كامبريدج 0580 مع توزيع درجات [M1]/[A1]/[B1] والحلول الكاملة.', ctaEn: 'Open Cambridge 0580 Set (50 Items) →', ctaAr: 'افتح تدريبات كامبريدج 0580 ←' },
  edexcel: { badgeEn: 'Edexcel 4MA1 / 4MB1 / 4PM1 Graded Paper Set (50 Items · 120 min)', badgeAr: 'مجموعة إدكسل 4MA1 و4MB1 و4PM1 (50 مسألة · 120 د)', descEn: 'Work through 50 Foundation & Higher Pearson Edexcel International GCSE problems with markscheme allocations.', descAr: 'تدرّب على 50 مسألة لمنهج إدكسل الدولي مع خطوات التقييم والحلول التفصيلية.', ctaEn: 'Open Edexcel Practice Set (50 Items) →', ctaAr: 'افتح تدريبات إدكسل (50 مسألة) ←' },
  aslevel: { badgeEn: 'AS Level P1 · P2 · M · S1 Exam-Style Set (50 Items · 90 min)', badgeAr: 'مجموعة المستوى AS للوحدات P1 وP2 والميكانيكا والإحصاء (50 مسألة · 90 د)', descEn: 'Work through 50 Cambridge 9709 & Edexcel IAL AS problems with [M1]/[A1] method-mark breakdowns.', descAr: 'تدرّب على 50 مسألة لمستوى AS مع توزيع درجات الطريقة والنتيجة والحلول الكاملة.', ctaEn: 'Open AS Level Set (50 Items) →', ctaAr: 'افتح تدريبات AS Level ←' },
  a2level: { badgeEn: 'A2 Level P3 · P4 · M · S2 Exam-Style Set (50 Items · 105 min)', badgeAr: 'مجموعة المستوى A2 للوحدات P3 وP4 والميكانيكا والإحصاء (50 مسألة · 105 د)', descEn: 'Work through 50 Cambridge 9709 & IAL A2 problems featuring full calculus, complex numbers, and markscheme steps.', descAr: 'تدرّب على 50 مسألة لمستوى A2 المتقدم مع خطوات الحل وتوزيع الدرجات.', ctaEn: 'Open A2 Level Set (50 Items) →', ctaAr: 'افتح تدريبات A2 Level ←' },
  ibsl: { badgeEn: 'IB Math SL (AA & AI) Paper 1 & 2 Set (50 Items · 90 min)', badgeAr: 'مجموعة IB SL للورقتين 1 و2 (50 مسألة · 90 د)', descEn: 'Work through 50 IB Diploma SL problems spanning Paper 1 analytical and Paper 2 GDC markscheme steps.', descAr: 'تدرّب على 50 مسألة للبكالوريا الدولية SL مع توزيع الدرجات والحلول التفصيلية.', ctaEn: 'Open IB Math SL Set (50 Items) →', ctaAr: 'افتح تدريبات IB SL ←' },
  ibhl: { badgeEn: 'IB Math HL (AA & AI) Papers 1–3 Set (50 Items · 120 min)', badgeAr: 'مجموعة IB HL للأوراق 1–3 (50 مسألة · 120 د)', descEn: 'Work through 50 IB Diploma HL proofs, GDC modeling, and Paper 3 investigation problems with markscheme tags.', descAr: 'تدرّب على 50 مسألة للبكالوريا الدولية HL مع البراهين وتوزيع الدرجات.', ctaEn: 'Open IB Math HL Set (50 Items) →', ctaAr: 'افتح تدريبات IB HL ←' },
  gmat: { badgeEn: 'GMAT™ Focus QR Graded Set (50 Items · ~105 min No-Calc)', badgeAr: 'مجموعة GMAT™ Focus الكمي (50 مسألة · 105 د بدون حاسبة)', descEn: 'Work through 50 GMAC Problem Solving items with no-calculator number-sense strategies and full derivations.', descAr: 'تدرّب على 50 مسألة كمية لـ GMAT Focus بدون حاسبة مع استراتيجيات الحل السريع.', ctaEn: 'Open GMAT QR Set (50 Items) →', ctaAr: 'افتح تدريبات GMAT الكمي ←' },
  step: { badgeEn: 'Qiyas STEP 4-Skill Graded Set (50 Items · ~75 min)', badgeAr: 'مجموعة كفايات الإنجليزية STEP (50 سؤالًا · 75 د)', descEn: 'Work through 50 Reading, Grammar, Listening & Compositional Analysis items matching ETEC 40/30/20/10 weights.', descAr: 'تدرّب على 50 سؤالًا في القراءة والتراكيب والاستماع والتحليل الكتابي وفق أوزان قياس.', ctaEn: 'Open STEP Practice Set (50 Items) →', ctaAr: 'افتح تدريبات STEP ←' },
  apush: { badgeEn: 'College Board APUSH Periods 1–9 Graded Set (50 Items · ~60 min)', badgeAr: 'مجموعة AP U.S. History للفترات 1–9 (50 سؤالًا · 60 د)', descEn: 'Work through 50 stimulus-based U.S. History questions across 1491–Present with HIPP sourcing strategies and full historical rationales.', descAr: 'تدرّب على 50 سؤالًا تحليليًا في تاريخ الولايات المتحدة (1491–الحاضر) مع استراتيجيات تحليل المصادر HIPP والشروح الكاملة.', ctaEn: 'Open APUSH Practice Set (50 Items) →', ctaAr: 'افتح تدريبات APUSH (50 سؤالًا) ←' },
  aqao: { badgeEn: 'AQA 8300 & OxfordAQA 9260/9233 Set (50 Items · ~75 min)', badgeAr: 'مجموعة AQA GCSE / IGCSE (50 سؤالًا · 75 د)', descEn: 'Work through 50 UK AQA 8300 & OxfordAQA 9260/9233 questions including matrices, intro calculus, surds, and M1/A1 derivations.', descAr: 'تدرّب على 50 مسألة لمواصفات AQA 8300 وأوكسفورد AQA 9260 و9233 مع المصفوفات والتفاضل التمهيدي.', ctaEn: 'Open AQA O/GCSE Set (50 Items) →', ctaAr: 'افتح تدريبات AQA O/GCSE ←' },
  aqaas: { badgeEn: 'AQA AS 7356 & OxfordAQA 9660/9760 Set (50 Items · ~90 min)', badgeAr: 'مجموعة AQA AS (50 سؤالًا · 90 د)', descEn: 'Work through 50 Pure, Mechanics & Statistics AS problems with full diagrams and M1/A1 method-mark solutions.', descAr: 'تدرّب على 50 مسألة AS في البحتة والميكانيكا والإحصاء مع الرسوم البيانية وخطوات التصحيح.', ctaEn: 'Open AQA AS Set (50 Items) →', ctaAr: 'افتح تدريبات AQA AS ←' },
  aqaa2: { badgeEn: 'AQA A2 7357 & OxfordAQA 9660/9760 Set (50 Items · ~105 min)', badgeAr: 'مجموعة AQA A2 (50 سؤالًا · 105 د)', descEn: 'Work through 50 A-level Pure, Mechanics & Statistics problems including partial fractions, ODEs, 3D vectors, and inference.', descAr: 'تدرّب على 50 مسألة A2 في الكسور الجزئية والمعادلات التفاضلية والمتجهات ثلاثية الأبعاد والاستدلال.', ctaEn: 'Open AQA A2 Set (50 Items) →', ctaAr: 'افتح تدريبات AQA A2 ←' },
};

function buildPracticeSetSpec(slug, titleEn, titleAr, itemCount) {
  if (PRACTICE_SET_SPECS[slug]) return PRACTICE_SET_SPECS[slug];
  const n = itemCount || 50;
  const mins = Math.max(45, Math.round(n * 1.2 / 5) * 5);
  return {
    badgeEn: `${titleEn} — Graded Section Paper (${n} Items · ${mins} min)`,
    badgeAr: `${titleAr || titleEn} — ورقة تدريب مقيّمة (${n} مسألة · ${mins} د)`,
    descEn: `Work through ${n} exam-aligned ${titleEn} items with diagrams, exam-day strategies, and step-by-step derivations.`,
    descAr: `تدرّب على ${n} مسألة متدرجة لـ ${titleAr || titleEn} مع الرسوم التوضيحية واستراتيجيات الحل والشرح الكامل.`,
    ctaEn: `Open Graded Set (${n} Items) →`,
    ctaAr: `افتح الورقة التدريبية (${n} مسألة) ←`,
  };
}

function toArabicDigits(str) {
  return String(str)
    .replace(/,/g, '٬')
    .replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
}

function sortWorksheetManifest(items) {
  if (!Array.isArray(items)) return [];
  const worksheets = [];
  const exams = [];
  for (const it of items) {
    if (it && it.isFullExam) exams.push(it);
    else if (it) worksheets.push(it);
  }
  return worksheets.concat(exams);
}

function loadReleases(rootDir) {
  const relPath = path.join(rootDir, 'public', 'data', 'releases.json');
  const legacyPath = path.join(rootDir, 'public', 'data', 'changelog-releases.json');
  const src = fs.existsSync(relPath) ? relPath : legacyPath;
  if (!fs.existsSync(src)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(src, 'utf8'));
    if (!Array.isArray(raw)) return [];
    return raw.slice().sort((a, b) => new Date(b.date) - new Date(a.date));
  } catch (_e) {
    return [];
  }
}

function computePlatformManifest(rootDir = ROOT_DEFAULT) {
  const contentDir = path.join(rootDir, 'content');
  const bankDir = path.join(rootDir, 'bank-data');
  const ixDir = path.join(rootDir, 'src', 'scripts', 'ix-data');
  const wsDir = path.join(rootDir, 'tools', 'worksheet_gen', 'topics');
  const dlDir = path.join(rootDir, 'public', 'downloads');

  const trackSlugs = fs.existsSync(contentDir)
    ? fs.readdirSync(contentDir).filter((d) => shouldIncludeTrackInCurrentBuild(d) && fs.existsSync(path.join(contentDir, d, '_meta.json'))).sort()
    : [];

  const tracksById = {};
  const tracksList = [];
  let totalChapters = 0;
  let totalExplorers = 0;
  let totalBankQuestions = 0;
  let sympyCertCount = 0;
  let reviewHashCount = 0;
  let totalPracticeItems = 0;
  let totalActivities = 0;
  let totalWorksheets = 0;
  let totalPdfs = 0;
  let totalWsManifestEn = 0;
  let totalExManifestEn = 0;
  let totalExManifestAll = 0;
  let totalManifestItems = 0;

  // Preload interactive activities counts
  const ixStore = {};
  if (fs.existsSync(ixDir)) {
    for (const f of fs.readdirSync(ixDir).filter((x) => x.endsWith('.js') && shouldIncludeTrackInCurrentBuild(x.replace(/\.js$/, ''))).sort()) {
      const code = fs.readFileSync(path.join(ixDir, f), 'utf8');
      const win = {};
      vm.runInNewContext(code, { window: win });
      for (const fn of win.__ixData || []) fn(ixStore);
    }
  }

  for (const slug of trackSlugs) {
    const rawMeta = JSON.parse(fs.readFileSync(path.join(contentDir, slug, '_meta.json'), 'utf8'));
    const meta = rawMeta.meta || {};
    const chOrder = Array.isArray(rawMeta.chapterOrder) ? rawMeta.chapterOrder : [];
    totalChapters += chOrder.length;

    let trackExplorers = 0;
    let trackActivities = 0;
    for (const chId of chOrder) {
      const chPath = path.join(contentDir, slug, `${chId}.json`);
      if (fs.existsSync(chPath)) {
        const ch = JSON.parse(fs.readFileSync(chPath, 'utf8'));
        for (const b of (ch.content && ch.content.blocks) || []) {
          if (b.kind === 'explorer') trackExplorers++;
        }
      }
      if (Array.isArray(ixStore[chId])) {
        trackActivities += ixStore[chId].length;
      }
    }
    totalExplorers += trackExplorers;

    const psPath = path.join(contentDir, slug, '_practice-set.json');
    let practiceItems = 0;
    if (fs.existsSync(psPath)) {
      const ps = JSON.parse(fs.readFileSync(psPath, 'utf8'));
      practiceItems = Array.isArray(ps.items) ? ps.items.length : 0;
    }
    totalPracticeItems += practiceItems;

    const bankPath = path.join(bankDir, `${slug}.json`);
    let bankQuestions = 0;
    let structuredItems = 0;
    let sprItems = 0;
    let bilingualBank = false;
    if (fs.existsSync(bankPath)) {
      const bank = JSON.parse(fs.readFileSync(bankPath, 'utf8'));
      const pool = Array.isArray(bank.pool) ? bank.pool : [];
      bankQuestions = pool.length;
      structuredItems = pool.filter((q) => q.type === 'structured' || q.type === 'proof').length;
      sprItems = pool.filter((q) => q.type === 'spr').length;
      bilingualBank = pool.length > 0 && pool.every((q) => typeof q.text_ar === 'string' && q.text_ar.length > 0);
      totalBankQuestions += pool.length;
      for (const q of pool) {
        if (q.sympy_cert) sympyCertCount++;
        else if (q.educator_review_hash) reviewHashCount++;
      }
    }

    const wsTopicDir = path.join(wsDir, slug);
    const topicWorksheets = fs.existsSync(wsTopicDir)
      ? fs.readdirSync(wsTopicDir).filter((x) => x.endsWith('.json')).length
      : 0;

    const dlTrackDir = path.join(dlDir, slug);
    const pdfCount = fs.existsSync(dlTrackDir)
      ? fs.readdirSync(dlTrackDir).filter((x) => x.endsWith('.pdf')).length
      : 0;
    totalPdfs += pdfCount;

    const mfPath = path.join(dlTrackDir, 'manifest.json');
    const rawMf = fs.existsSync(mfPath) ? JSON.parse(fs.readFileSync(mfPath, 'utf8')) : [];
    const mf = sortWorksheetManifest(rawMf);
    const mfEn = mf.filter((x) => (x.lang || 'en') === 'en');
    const mfAr = mf.filter((x) => x.lang === 'ar');
    const worksheetsEn = mfEn.filter((x) => !x.isFullExam).length;
    const examsEn = mfEn.filter((x) => Boolean(x.isFullExam)).length;
    const worksheetsAr = mfAr.filter((x) => !x.isFullExam).length;
    const examsAr = mfAr.filter((x) => Boolean(x.isFullExam)).length;

    totalManifestItems += mf.length;
    totalWsManifestEn += worksheetsEn;
    totalExManifestEn += examsEn;
    totalExManifestAll += examsEn + examsAr;

    const titleEn = (meta.title && meta.title.en) || slug.toUpperCase();
    const titleAr = (meta.title && meta.title.ar) || titleEn;

    const info = {
      slug,
      titleEn,
      titleAr,
      examBoard: meta.examBoard || '',
      chapters: chOrder.length,
      explorers: trackExplorers,
      bankQuestions,
      bankQuestionsFmt: bankQuestions.toLocaleString('en-US'),
      structuredItems,
      sprItems,
      bilingualBank,
      practiceItems,
      activities: trackActivities,
      topicWorksheets,
      pdfCount,
      worksheetsEn,
      examsEn,
      worksheetsAr,
      examsAr,
      hasArWorksheets: mfAr.length > 0,
      manifestEnCount: mfEn.length,
      manifestArCount: mfAr.length,
      manifestTotalCount: mf.length,
      practiceSetSpec: buildPracticeSetSpec(slug, titleEn, titleAr, practiceItems),
    };
    tracksById[slug] = info;
    tracksList.push(info);
  }

  for (const arr of Object.values(ixStore)) {
    if (Array.isArray(arr)) totalActivities += arr.length;
  }
  if (fs.existsSync(wsDir)) {
    for (const d of fs.readdirSync(wsDir).sort()) {
      if (!shouldIncludeTrackInCurrentBuild(d)) continue;
      const dp = path.join(wsDir, d);
      if (fs.statSync(dp).isDirectory()) {
        totalWorksheets += fs.readdirSync(dp).filter((x) => x.endsWith('.json')).length;
      }
    }
  }

  const activeNavTree = getNavTreeData();
  const navLeaves = getAllNavLeaves();
  const navTreeCounts = {};
  for (const cat of activeNavTree) {
    navTreeCounts[cat.id] = cat.groups.reduce((s, g) => s + g.tracks.length, 0);
  }

  const existingSet = new Set(trackSlugs);
  const countIn = (arr) => arr.filter((s) => existingSet.has(s)).length;

  const ukCamEdxCount = countIn(CATEGORY_META.ukCamEdx.tracks);
  const alevelCount = countIn(CATEGORY_META.alevel.tracks);
  const ibCount = countIn(CATEGORY_META.ib.tracks);
  const apCount = countIn(CATEGORY_META.ap.tracks);
  const nationalCount = countIn(CATEGORY_META.saudiQiyas.tracks);
  const testsCount = countIn(CATEGORY_META.usStandardized.tracks) + countIn(CATEGORY_META.olympiad.tracks);
  const englishRwCount = countIn(CATEGORY_META.englishRw.tracks);
  const coreCount = countIn(CATEGORY_META.coreSecondary.tracks);
  const univCount = countIn(CATEGORY_META.university.tracks);
  const intlCount = ukCamEdxCount + ibCount;

  const releases = loadReleases(rootDir);
  const latestRelease = releases[0] || {
    version: 'v4.7.2',
    date: '2026-12-22T05:00:00+03:00',
    title: 'ClipSAT Platform Release',
    titleAr: 'إصدار منصة ClipSAT',
    pillEn: 'Unified Platform Overhaul',
    pillAr: 'تحديث المنصة الشامل',
  };
  const spotlightReleases = releases.filter((r) => r.spotlight).slice(0, 4);
  const releaseFeatureCount = releases.reduce(
    (sum, r) => sum + (r.sections || []).filter((s) => s.tag === 'add' || s.tag === 'feature').reduce((a, s) => a + (s.items || []).length, 0),
    0
  );
  const releaseFixCount = releases.reduce(
    (sum, r) => sum + (r.sections || []).filter((s) => s.tag === 'fix').reduce((a, s) => a + (s.items || []).length, 0),
    0
  );

  const totalChapterRoutes = totalChapters * 2;
  const totalChapterRoutesFmt = totalChapterRoutes.toLocaleString('en-US');
  const totalBankQuestionsFmt = totalBankQuestions.toLocaleString('en-US');
  const totalPracticeItemsFmt = totalPracticeItems.toLocaleString('en-US');
  const totalActivitiesFmt = totalActivities.toLocaleString('en-US');
  const totalPdfsFmt = totalPdfs.toLocaleString('en-US');
  const totalExManifestAllFmt = totalExManifestAll.toLocaleString('en-US');

  const catalogCards = CATALOG_ORDER
    .filter((slug) => Boolean(tracksById[slug]))
    .concat(tracksList.map((t) => t.slug).filter((slug) => !CATALOG_ORDER.includes(slug)))
    .map((slug) => {
      const t = tracksById[slug];
      const spec = CATALOG_SPECS[slug] || { code: slug.toUpperCase(), cat: 'core', outcomeEn: `${t.titleEn} interactive lessons and verified bank.`, outcomeAr: `دروس تفاعلية وبنك أسئلة موثق لمسار ${t.titleAr}.` };
      return {
        slug,
        code: spec.code,
        titleEn: t.titleEn,
        titleAr: t.titleAr,
        outcomeEn: spec.outcomeEn,
        outcomeAr: spec.outcomeAr,
        cat: spec.cat,
        featured: Boolean(spec.featured),
        rw: Boolean(spec.rw),
        igcse: Boolean(spec.igcse),
        alevel: Boolean(spec.alevel),
        ib: Boolean(spec.ib),
        chapters: t.chapters,
        arChapters: toArabicDigits(t.chapters),
        bankQuestionsFmt: t.bankQuestionsFmt,
        arBankQuestionsFmt: toArabicDigits(t.bankQuestionsFmt),
      };
    });

  return {
    schemaVersion: 2,
    lastUpdatedEn: 'December 25, 2026',
    lastUpdatedAr: '25 ديسمبر 2026',
    totalTracks: tracksList.length,
    totalSuites: tracksList.length,
    totalPathways: navLeaves.length,
    totalExamHubs: navLeaves.length,
    totalChapters,
    totalChapterRoutes,
    totalPages: totalChapterRoutes,
    totalChapterRoutesFmt,
    totalPagesFmt: totalChapterRoutesFmt,
    totalExplorers,
    totalBankQuestions,
    totalBankQuestionsFmt,
    sympyCertCount,
    sympyCertCountFmt: sympyCertCount.toLocaleString('en-US'),
    reviewHashCount,
    reviewHashCountFmt: reviewHashCount.toLocaleString('en-US'),
    totalPracticeItems,
    totalPracticeItemsFmt,
    totalActivities,
    totalActivitiesFmt,
    totalWorksheets,
    totalPdfs,
    totalPdfsFmt,
    totalManifestItems,
    totalWsManifestEn,
    totalExManifestEn,
    totalExManifestAll,
    totalExManifestAllFmt,
    ar: {
      totalTracks: toArabicDigits(tracksList.length),
      totalPathways: toArabicDigits(navLeaves.length),
      totalChapters: toArabicDigits(totalChapters),
      totalChapterRoutes: toArabicDigits(totalChapterRoutesFmt),
      totalExplorers: toArabicDigits(totalExplorers),
      totalBankQuestions: toArabicDigits(totalBankQuestionsFmt),
      totalPracticeItems: toArabicDigits(totalPracticeItemsFmt),
      totalActivities: toArabicDigits(totalActivitiesFmt),
      totalWorksheets: toArabicDigits(totalWorksheets),
      totalPdfs: toArabicDigits(totalPdfsFmt),
      totalExManifestAll: toArabicDigits(totalExManifestAllFmt),
    },
    featuredTracks: ['sat', 'qudrat', 'tahsili', 'igcse', 'calculus', 'gmat'],
    navTreeCounts,
    categoryCounts: {
      all: tracksList.length,
      hubs: navLeaves.length,
      canonical: tracksList.length,
      featured: 6,
      national: nationalCount,
      tests: testsCount,
      englishRw: englishRwCount,
      igcseEdexcel: ukCamEdxCount,
      alevel: alevelCount,
      ib: ibCount,
      core: coreCount,
      univ: univCount,
      ap: apCount,
      intl: intlCount,
    },
    navTree: activeNavTree,
    subjectTrackIds: navLeaves.map((l) => l.id),
    tracksById,
    tracksList,
    catalogCards,
    recentReleases: releases.slice(0, 12),
    latestRelease,
    spotlightReleases: spotlightReleases.length ? spotlightReleases : releases.slice(0, 4),
    releaseStats: {
      versions: releases.length,
      features: releaseFeatureCount,
      fixes: releaseFixCount,
    },
  };
}

const _wsCache = new Map();
function getTrackWorksheets(slug, rootDir = ROOT_DEFAULT) {
  const key = `${rootDir}::${slug}`;
  if (_wsCache.has(key)) return _wsCache.get(key);
  const mfPath = path.join(rootDir, 'public', 'downloads', String(slug || ''), 'manifest.json');
  let items = [];
  if (fs.existsSync(mfPath)) {
    try {
      items = sortWorksheetManifest(JSON.parse(fs.readFileSync(mfPath, 'utf8')));
    } catch (_e) {
      items = [];
    }
  }
  _wsCache.set(key, items);
  return items;
}

const _cachedByMode = { web: null, android: null };
module.exports = function () {
  const mode = isStandaloneAndroidBuild() ? 'android' : 'web';
  if (!_cachedByMode[mode]) _cachedByMode[mode] = computePlatformManifest(ROOT_DEFAULT);
  return _cachedByMode[mode];
};
module.exports.computePlatformManifest = computePlatformManifest;
module.exports.computeTracksManifest = computePlatformManifest;
module.exports.getTrackWorksheets = getTrackWorksheets;
module.exports.toArabicDigits = toArabicDigits;
