#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const {
  ROOT,
  b,
  makeChapterJson,
  makePracticeSetJson,
  assertCleanTrackCurricula,
  makeTrackIndexNjk,
} = require('./tahsili_sci_curr_helpers');
const { PHYS_CHAPTERS, PHYS_PRACTICE_SET } = require('./tahsili_sci_curr_phys');
const { CHEM_CHAPTERS, CHEM_PRACTICE_SET } = require('./tahsili_sci_curr_chem');
const { BIO_CHAPTERS, BIO_PRACTICE_SET } = require('./tahsili_sci_curr_bio');

const SAAT_LINKS = [
  {
    label: b('ETEC Official Portal — SAAT Scientific Test', 'البوابة الرسمية — الاختبار التحصيلي العلمي (قياس)'),
    url: 'https://etec.gov.sa/ar/service/StandardAchievementAdmissionTests/servicegoal',
    note: b('Official Qiyas SAAT Scientific weightage (Math 25%, Physics 25%, Chemistry 25%, Biology 25%) & No-Calc policy', 'هيئة تقويم التعليم والتدريب — مواصفات الاختبار التحصيلي للتخصصات العلمية'),
  },
  {
    label: b('Qiyas SAAT Candidate Scheduling Portal', 'خدمات المستفيد — مواعيد الاختبار التحصيلي'),
    url: 'https://etec.gov.sa/en/service/StandardAchievementAdmissionTests/serviceSublist',
    note: b('National SAAT Digital CBT registration windows across Saudi Arabia', 'بوابة التسجيل وحجز مقاعد الاختبار التحصيلي المحوسب في قياس'),
  },
];

function writeJson(filePath, obj) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(obj, null, 2) + '\n', 'utf8');
}

const TRACK_SPECS = [
  {
    id: 'tahphys',
    pfx: 'tphy',
    icon: '⚡',
    color: 'var(--blue)',
    level: 'Standard',
    trackLabel: 'SAAT Physics — الفيزياء (التحصيلي العلمي)',
    enTitle: 'SAAT Tahsili Physics (الفيزياء · قياس)',
    enDesc: 'Saudi ETEC / Qiyas Standardized Achievement Admission Test (SAAT Physics — 25% of Exam): Kinematics, Forces, Work & Energy, Fluids & Thermodynamics, Waves & Optics, Electrostatics, Circuits, and Modern/Nuclear Physics.',
    keywords: 'التحصيلي فيزياء, الاختبار التحصيلي العلمي, قياس فيزياء, ETEC SAAT Physics, ClipSAT',
    titleEn: 'SAAT Tahsili — Physics',
    titleAr: 'الاختبار التحصيلي العلمي — قسم الفيزياء (قياس)',
    subEn: 'Complete bilingual preparation for Saudi ETEC / Qiyas SAAT Physics (Secondary Pathways Physics 1, 2 & 3 — 25% of SAAT Scientific): Kinematics, Forces, Energy, Waves & Optics, Electricity & Nuclear Physics.',
    subAr: 'التحضير الشامل ثنائي اللغة لقسم الفيزياء في الاختبار التحصيلي العلمي (قياس · مقررات المسارات ١ و٢ و٣ — ٢٥٪ من الاختبار): الميكانيكا، الحرارة، الموجات والبصريات، الكهرباء والمغناطيسية، والفيزياء الحديثة والنووية.',
    scopeNotice: b(
      '<strong>Complete SAAT Scientific Suite:</strong> This track covers 100% of SAAT Physics (25% of the Qiyas Scientific SAAT score). Complete all four SAAT sections with <a href="/tahsili/">SAAT Mathematics</a>, <a href="/tahchem/">SAAT Chemistry</a>, and <a href="/tahbio/">SAAT Biology</a>.',
      '<strong>منظومة التحصيلي العلمي الكاملة (قياس):</strong> يغطي هذا المسار ١٠٠٪ من قسم الفيزياء (٢٥٪ من الدرجة الكلية). أكمل بقية أقسام الاختبار: <a href="/ar/tahsili/">الرياضيات</a>، <a href="/ar/tahchem/">الكيمياء</a>، و<a href="/ar/tahbio/">الأحياء</a>.'
    ),
    eyebrow: b('SAUDI UNIVERSITY ADMISSIONS · ETEC / QIYAS SAAT PHYSICS', 'الاختبارات الوطنية السعودية · التحصيلي العلمي — الفيزياء'),
    pillars: b('Mechanics · Thermo · Optics · Electricity · Nuclear', 'الميكانيكا · الحرارة · البصريات · الكهرباء · النووية'),
    introDlEn: 'Download all 8 bilingual SAAT Physics unit worksheets (EN + AR PDFs with step-by-step keys) and 20 full-length printable physics practice exams.',
    introDlAr: 'نزّل ٨ أوراق عمل متخصصة لوحدات الفيزياء التحصيلي (بنسختيها العربية والإنجليزية) مع ٢٠ نموذج اختبار محاكاة كاملة للطباعة.',
    pdfTitle: b('SAAT Physics formula digest & worked laws', 'ملخص قوانين الفيزياء التحصيلي والأمثلة'),
    pdfDesc: b('Concise no-calculator physics sheet covering kinematics, optics, circuit topologies, and nuclear decay.', 'مذكرة شاملة لقوانين الفيزياء دون آلة حاسبة جاهزة للطباعة.'),
    docxDesc: b('Editable Word revision guide (.docx) tailored for SAAT science bootcamps and Saudi high schools.', 'ملف Word قابل للتحرير لحصص المراجعة والتحضير للاختبار التحصيلي.'),
    tgTitle: 'SAAT Tahsili Physics (الفيزياء — التحصيلي العلمي)',
    tgTitleEn: 'SAAT Physics English Medium (Physics Paths 1–3)',
    tgSprintTitle: 'SAAT Physics Mechanics & Electromagnetism Sprint (30 Q)',
    tgSections: [
      'Part 1: Kinematics, Forces, Work, Energy & Thermodynamics (30 Qs · 30 min)',
      'Part 2: Waves, Optics, Electrostatics, Circuits & Nuclear Physics (30 Qs · 30 min)',
    ],
    tgIntro: b(
      'Generate an authentic ETEC / Qiyas SAAT Physics practice exam from ClipSAT’s 1,280-item bilingual bank with zero calculator and full worked derivations.',
      'ولّد اختبار فيزياء تحصيلية مطابقاً لمواصفات قياس من بنك ClipSAT المكوّن من ١٬٢٨٠ سؤالاً في الميكانيكا والموجات والكهرباء والنووية بدون آلة حاسبة.'
    ),
    tgDesc: b(
      'Simulates a 60-item SAAT Physics block (60 minutes, No Calculator) in English, Arabic, or Dual-Language mode.',
      'يحاكي اختباراً متكاملاً في الفيزياء التحصيلي (٦٠ سؤالاً · ٦٠ دقيقة · دون آلة حاسبة) باللغة العربية أو الإنجليزية أو العرض ثنائي اللغة.'
    ),
    psHeading: 'SAAT Tahsili Physics — 50-Problem Practice Set',
    psIntro: 'Fifty bilingual Saudi ETEC / Qiyas SAAT Physics problems spanning Kinematics, Newton’s Laws, Work-Energy, Fluids/Thermo, Waves/Optics, Electrostatics, Circuits, and Modern/Nuclear Physics without a calculator.',
    chapters: PHYS_CHAPTERS,
    practiceRaw: PHYS_PRACTICE_SET,
  },
  {
    id: 'tahchem',
    pfx: 'tche',
    icon: '⚗️',
    color: 'var(--emerald)',
    level: 'Standard',
    trackLabel: 'SAAT Chemistry — الكيمياء (التحصيلي العلمي)',
    enTitle: 'SAAT Tahsili Chemistry (الكيمياء · قياس)',
    enDesc: 'Saudi ETEC / Qiyas Standardized Achievement Admission Test (SAAT Chemistry — 25% of Exam): Atomic Structure, Bonding & VSEPR, Stoichiometry, Gas Laws & Solutions, Equilibrium, Acids/pH, Redox, and Organic Chemistry.',
    keywords: 'التحصيلي كيمياء, الاختبار التحصيلي العلمي, قياس كيمياء, ETEC SAAT Chemistry, ClipSAT',
    titleEn: 'SAAT Tahsili — Chemistry',
    titleAr: 'الاختبار التحصيلي العلمي — قسم الكيمياء (قياس)',
    subEn: 'Complete bilingual preparation for Saudi ETEC / Qiyas SAAT Chemistry (Secondary Pathways Chemistry 1, 2 & 3 — 25% of SAAT Scientific): Atomic Trends, VSEPR Bonding, Mole Stoichiometry, pH, Redox & Organic Chemistry.',
    subAr: 'التحضير الشامل ثنائي اللغة لقسم الكيمياء في الاختبار التحصيلي العلمي (قياس · مقررات المسارات ١ و٢ و٣ — ٢٥٪ من الاختبار): التركيب الذري، التهجين والروابط، المول والحسابات، الغازات والمحاليل، الاتزان والأحماض، الأكسدة، والكيمياء العضوية.',
    scopeNotice: b(
      '<strong>Complete SAAT Scientific Suite:</strong> This track covers 100% of SAAT Chemistry (25% of the Qiyas Scientific SAAT score). Complete all four SAAT sections with <a href="/tahsili/">SAAT Mathematics</a>, <a href="/tahphys/">SAAT Physics</a>, and <a href="/tahbio/">SAAT Biology</a>.',
      '<strong>منظومة التحصيلي العلمي الكاملة (قياس):</strong> يغطي هذا المسار ١٠٠٪ من قسم الكيمياء (٢٥٪ من الدرجة الكلية). أكمل بقية أقسام الاختبار: <a href="/ar/tahsili/">الرياضيات</a>، <a href="/ar/tahphys/">الفيزياء</a>، و<a href="/ar/tahbio/">الأحياء</a>.'
    ),
    eyebrow: b('SAUDI UNIVERSITY ADMISSIONS · ETEC / QIYAS SAAT CHEMISTRY', 'الاختبارات الوطنية السعودية · التحصيلي العلمي — الكيمياء'),
    pillars: b('Atomic · Bonding · Mole · Gases · Equilibrium · pH · Redox · Organic', 'الذرة · الروابط · المول · الغازات · الاتزان · الأحماض · الأكسدة · العضوية'),
    introDlEn: 'Download all 8 bilingual SAAT Chemistry unit worksheets (EN + AR PDFs with keys) and 20 full-length printable chemistry practice exams.',
    introDlAr: 'نزّل ٨ أوراق عمل متخصصة لوحدات الكيمياء التحصيلي (بنسختيها العربية والإنجليزية) مع ٢٠ نموذج اختبار محاكاة كاملة للطباعة.',
    pdfTitle: b('SAAT Chemistry reaction & periodic digest', 'ملخص التفاعلات والجدول الدوري للتحصيلي'),
    pdfDesc: b('Mental stoichiometry, VSEPR geometry, pH/Keq rules, and functional groups cleanly formatted for no-calc print.', 'ملخص شامل للمول والتهجين وقوانين الغازات والاتزان والمجموعات الوظيفية جاهز للطباعة.'),
    docxDesc: b('Editable Word workbook (.docx) ready for Saudi SAAT Chemistry preparation classes.', 'ملف Word قابل للتحرير مهيأ لحصص التدريب والاختبارات التجريبية في الكيمياء.'),
    tgTitle: 'SAAT Tahsili Chemistry (الكيمياء — التحصيلي العلمي)',
    tgTitleEn: 'SAAT Chemistry English Medium (Chemistry Paths 1–3)',
    tgSprintTitle: 'SAAT Chemistry Equilibrium, Acids & Organic Sprint (30 Q)',
    tgSections: [
      'Part 1: Atomic Trends, Bonding, Mole Stoichiometry & Gas/Solution Laws (30 Qs · 30 min)',
      'Part 2: Thermodynamics, Equilibrium, Acids/pH, Redox & Organic Chemistry (30 Qs · 30 min)',
    ],
    tgIntro: b(
      'Generate an authentic ETEC / Qiyas SAAT Chemistry exam from ClipSAT’s 1,280-item bilingual bank spanning General, Physical, Analytical, and Organic Chemistry.',
      'ولّد اختبار كيمياء تحصيلية مطابقاً لمواصفات قياس من بنك ClipSAT المكوّن من ١٬٢٨٠ سؤالاً في الكيمياء العامة والفيزيائية والتحليلية والعضوية بدون آلة حاسبة.'
    ),
    tgDesc: b(
      'Simulates a 60-item SAAT Chemistry block (60 minutes, No Calculator) in English, Arabic, or Dual-Language mode.',
      'يحاكي اختباراً متكاملاً في الكيمياء التحصيلي (٦٠ سؤالاً · ٦٠ دقيقة · دون آلة حاسبة) باللغة العربية أو الإنجليزية أو العرض ثنائي اللغة.'
    ),
    psHeading: 'SAAT Tahsili Chemistry — 50-Problem Practice Set',
    psIntro: 'Fifty bilingual Saudi ETEC / Qiyas SAAT Chemistry problems covering Atomic Structure, VSEPR Bonding, Stoichiometry, Gas Laws & Colligative Effects, Kinetics/Equilibrium, pH/Titration, Redox Cells, and Organic/Biochemistry.',
    chapters: CHEM_CHAPTERS,
    practiceRaw: CHEM_PRACTICE_SET,
  },
  {
    id: 'tahbio',
    pfx: 'tbio',
    icon: '🧬',
    color: 'var(--teal)',
    level: 'Standard',
    trackLabel: 'SAAT Biology — الأحياء (التحصيلي العلمي)',
    enTitle: 'SAAT Tahsili Biology (الأحياء · قياس)',
    enDesc: 'Saudi ETEC / Qiyas Standardized Achievement Admission Test (SAAT Biology — 25% of Exam): Cell Biology, ATP/Divisions, Genetics & DNA, Microbes/Taxonomy, Plants, Animals, Human Physiology & Immunity, and Ecology.',
    keywords: 'التحصيلي أحياء, الاختبار التحصيلي العلمي, قياس أحياء, ETEC SAAT Biology, ClipSAT',
    titleEn: 'SAAT Tahsili — Biology',
    titleAr: 'الاختبار التحصيلي العلمي — قسم الأحياء (قياس)',
    subEn: 'Complete bilingual preparation for Saudi ETEC / Qiyas SAAT Biology (Secondary Pathways Biology 1, 2 & 3 — 25% of SAAT Scientific): Cell Transport, Mitosis/Meiosis, DNA & Inheritance, Microbiology, Organ Systems & Ecology.',
    subAr: 'التحضير الشامل ثنائي اللغة لقسم الأحياء في الاختبار التحصيلي العلمي (قياس · مقررات المسارات ١ و٢ و٣ — ٢٥٪ من الاختبار): الخلية والنقل، الطاقة والانقسام، الوراثة و DNA، التصنيف والميكروبات، النباتات والحيوانات، أجهزة الإنسان والمناعة، والبيئة.',
    scopeNotice: b(
      '<strong>Complete SAAT Scientific Suite:</strong> This track covers 100% of SAAT Biology (25% of the Qiyas Scientific SAAT score). Complete all four SAAT sections with <a href="/tahsili/">SAAT Mathematics</a>, <a href="/tahphys/">SAAT Physics</a>, and <a href="/tahchem/">SAAT Chemistry</a>.',
      '<strong>منظومة التحصيلي العلمي الكاملة (قياس):</strong> يغطي هذا المسار ١٠٠٪ من قسم الأحياء (٢٥٪ من الدرجة الكلية). أكمل بقية أقسام الاختبار: <a href="/ar/tahsili/">الرياضيات</a>، <a href="/ar/tahphys/">الفيزياء</a>، و<a href="/ar/tahchem/">الكيمياء</a>.'
    ),
    eyebrow: b('SAUDI UNIVERSITY ADMISSIONS · ETEC / QIYAS SAAT BIOLOGY', 'الاختبارات الوطنية السعودية · التحصيلي العلمي — الأحياء'),
    pillars: b('Cells · ATP/Mitosis · Genetics · Microbes · Plants · Animals · Human · Ecology', 'الخلية · الانقسام · الوراثة · الميكروبات · النبات · الحيوان · الإنسان · البيئة'),
    introDlEn: 'Download all 8 bilingual SAAT Biology unit worksheets (EN + AR PDFs with keys) and 20 full-length printable biology practice exams.',
    introDlAr: 'نزّل ٨ أوراق عمل متخصصة لوحدات الأحياء التحصيلي (بنسختيها العربية والإنجليزية) مع ٢٠ نموذج اختبار محاكاة كاملة للطباعة.',
    pdfTitle: b('SAAT Biology organ & taxonomy summary', 'ملخص أجهزة الجسم والتصنيف للتحصيلي'),
    pdfDesc: b('High-yield illustrated biology summary of cell transport, Punnett ratios, phyla keys, physiology, and 10% energy pyramids.', 'مذكرة مركزة في الخلية والوراثة والتصنيف وأجهزة الإنسان والبيئة جاهزة للطباعة.'),
    docxDesc: b('Editable Word revision sheet (.docx) organized cleanly for SAAT medical/health-track students.', 'ملف Word قابل للتحرير لطلبة المسار الصحي والاختبار التحصيلي.'),
    tgTitle: 'SAAT Tahsili Biology (الأحياء — التحصيلي العلمي)',
    tgTitleEn: 'SAAT Biology English Medium (Biology Paths 1–3)',
    tgSprintTitle: 'SAAT Biology Genetics, Human Systems & Ecology Sprint (30 Q)',
    tgSections: [
      'Part 1: Cell Biology, Cellular Energy, Genetics & Microbial Taxonomy (30 Qs · 30 min)',
      'Part 2: Botany, Zoology/Behavior, Human Physiology/Immunity & Ecology (30 Qs · 30 min)',
    ],
    tgIntro: b(
      'Generate an authentic ETEC / Qiyas SAAT Biology exam from ClipSAT’s 1,280-item bilingual bank spanning Cellular, Genetic, Taxonomic, Physiological, and Ecological Biology.',
      'ولّد اختبار أحياء تحصيلية مطابقاً لمواصفات قياس من بنك ClipSAT المكوّن من ١٬٢٨٠ سؤالاً في الخلية والوراثة والتصنيف وأجهزة الإنسان وعلم البيئة.'
    ),
    tgDesc: b(
      'Simulates a 60-item SAAT Biology block (60 minutes, No Calculator) in English, Arabic, or Dual-Language mode.',
      'يحاكي اختباراً متكاملاً في الأحياء التحصيلي (٦٠ سؤالاً · ٦٠ دقيقة · دون آلة حاسبة) باللغة العربية أو الإنجليزية أو العرض ثنائي اللغة.'
    ),
    psHeading: 'SAAT Tahsili Biology — 50-Problem Practice Set',
    psIntro: 'Fifty bilingual Saudi ETEC / Qiyas SAAT Biology problems covering Cell Membranes, Cellular Respiration & Cell Division, Mendelian/Molecular Genetics, Microorganisms, Plant Hormones, Animal Systems, Human Physiology/Immunity, and Ecology.',
    chapters: BIO_CHAPTERS,
    practiceRaw: BIO_PRACTICE_SET,
  },
];

for (const spec of TRACK_SPECS) {
  const trackDir = path.join(ROOT, 'content', spec.id);
  const metaJson = {
    id: spec.id,
    chapterOrder: spec.chapters.map((c) => c.id),
    meta: {
      title: b(spec.titleEn, spec.titleAr),
      subtitle: b(spec.subEn, spec.subAr),
      level: spec.level,
      color: spec.color,
      icon: spec.icon,
      examBoard: 'ETEC / Qiyas',
      scopeNotice: spec.scopeNotice,
      tags: ['Tahsili', 'SAAT', 'Qiyas', 'ETEC', 'Saudi', 'Pathways'],
      officialLinks: SAAT_LINKS,
      downloadsInfo: {
        introText: b(spec.introDlEn, spec.introDlAr),
        pdfCardTitle: spec.pdfTitle,
        pdfCardDescription: spec.pdfDesc,
        docxCardDescription: spec.docxDesc,
        worksheetLibraryText: b(
          '8 bilingual unit worksheets (16 PDFs) + 20 printable full-length simulation exams (10 EN + 10 AR) with solutions — free to download.',
          '٨ أوراق عمل ثنائية اللغة (١٦ ملف PDF) و٢٠ اختبار محاكاة كاملاً مع مفاتيح الحل (١٠ بالعربية + ١٠ بالإنجليزية) للتحميل المجاني.'
        ),
      },
      pageHeader: {
        eyebrow: spec.eyebrow,
        h1: b(spec.titleEn, spec.titleAr),
        stats: [
          { label: b('Exam Board', 'الجهة المنظمة'), value: b('ETEC / Qiyas (Saudi Arabia)', 'هيئة تقويم التعليم والتدريب — قياس') },
          { label: b('SAAT Weight & Policy', 'الوزن والضوابط'), value: b('25% of Scientific SAAT · No Calc', '٢٥٪ من التحصيلي العلمي · دون آلة حاسبة') },
          { label: b('Core Pillars', 'المجالات الرئيسية'), value: spec.pillars },
          { label: b('Question Bank', 'بنك الأسئلة'), value: b('1,280 Verified Items + 20 Full Exams', '١٬٢٨٠ سؤالاً محققاً + ٢٠ اختباراً كاملاً') },
        ],
      },
      testGenerator: {
        hasFullExam: true,
        examTitle: spec.tgTitle,
        sections: spec.tgSections,
        introText: spec.tgIntro,
        examDescription: spec.tgDesc,
        examButtonLabel: b('Generate Full SAAT Subject Exam (60 Q · 60 min) ↻', 'ولّد اختبار القسم التحصيلي الشامل (٦٠ سؤالاً · ٦٠ د) ↻'),
        examMinutesArg: 60,
        exams: [
          {
            examTitle: spec.tgTitle,
            examButtonLabel: b('Generate Full SAAT Subject Exam (60 Q · 60 min) ↻', 'ولّد اختبار القسم التحصيلي الشامل (٦٠ سؤالاً · ٦٠ د) ↻'),
          },
          {
            examTitle: spec.tgTitleEn,
            examButtonLabel: b('Generate English-Medium SAAT Block (50 Q) ↻', 'ولّد اختبار التحصيلي بالإنجليزية (٥٠ سؤالاً) ↻'),
          },
          {
            examTitle: spec.tgSprintTitle,
            examButtonLabel: b('Generate High-Yield Mixed Sprint (30 Q) ↻', 'ولّد التدريب المركّز السريع (٣٠ سؤالاً) ↻'),
          },
        ],
      },
    },
  };

  const chJsons = spec.chapters.map((ch) => makeChapterJson(spec.id, spec.trackLabel, ch));
  const practiceSetJson = makePracticeSetJson(spec.psHeading, spec.icon, spec.psIntro, spec.practiceRaw);

  assertCleanTrackCurricula(spec.id, chJsons, practiceSetJson);

  writeJson(path.join(trackDir, '_meta.json'), metaJson);
  chJsons.forEach((ch) => writeJson(path.join(trackDir, `${ch.id}.json`), ch));
  writeJson(path.join(trackDir, '_practice-set.json'), practiceSetJson);

  fs.mkdirSync(path.join(ROOT, 'src', spec.id), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'src', spec.id, 'index.njk'), makeTrackIndexNjk(spec), 'utf8');

  console.log(`✅ Built ${spec.id} curricula: _meta.json + 8 chapters + 50 practice items + src/${spec.id}/index.njk`);
}
