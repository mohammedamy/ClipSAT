'use strict';

/**
 * Generates 10 dedicated bilingual SSG hub pages (5 EN + 5 AR) for every
 * math-related Pearson Edexcel International GCSE specification:
 *   - /edexcel-4ma1-f/   & /ar/edexcel-4ma1-f/   (4MA1 Linear Foundation 1F/2F)
 *   - /edexcel-4ma1-h/   & /ar/edexcel-4ma1-h/   (4MA1 Linear Higher 1H/2H)
 *   - /edexcel-4xma1/    & /ar/edexcel-4xma1/    (4XMA1 Modular 4WM1 & 4WM2)
 *   - /edexcel-4mb1/     & /ar/edexcel-4mb1/     (4MB1 Mathematics B)
 *   - /edexcel-4pm1/     & /ar/edexcel-4pm1/     (4PM1 Further Pure Mathematics)
 */

const fs = require('fs');
const path = require('path');
const { stripHtmlAndMath, parseTrackUtilityIds } = require('./chapterPages');

const ROOT = path.join(__dirname, '..', '..');

const SUBTRACK_DEFS = [
  {
    slug: 'edexcel-4ma1-f',
    code: '4MA1-F',
    hostTrackId: 'edexcel',
    cbtTrack: 'edexcel-4ma1-f',
    title: {
      en: 'Pearson Edexcel IGCSE Math A — Foundation Tier (4MA1 · Papers 1F & 2F)',
      ar: 'رياضيات إدكسل الدولية A — المستوى التأسيسي (4MA1 · 1F و 2F)'
    },
    subtitle: {
      en: 'Linear Specification 4MA1 Foundation Tier (Grades 1–5): Paper 1F (2 hr Non-Calculator · 100 marks) & Paper 2F (2 hr Calculator · 100 marks).',
      ar: 'المواصفة الخطية 4MA1 للمستوى التأسيسي (الدرجات 1–5): الورقة 1F (ساعتان بدون حاسبة) والورقة 2F (ساعتان بالحاسبة).'
    },
    eyebrow: {
      en: 'PEARSON EDEXCEL · 4MA1 FOUNDATION',
      ar: 'إدكسل الدولية · المسار التأسيسي 4MA1'
    },
    stats: [
      { label: { en: 'Papers', ar: 'الأوراق' }, value: { en: 'Paper 1F (No-Calc) & Paper 2F (Calc)', ar: 'الورقة 1F والورقة 2F' } },
      { label: { en: 'Grades', ar: 'التقديرات' }, value: { en: 'Foundation Grades 1–5 (100 Marks each)', ar: 'الدرجات 1 إلى 5' } },
      { label: { en: 'Full Exams', ar: 'الاختبارات' }, value: { en: '20 Printable + Unlimited CBT', ar: '20 اختبارًا للطباعة + محاكي CBT' } }
    ],
    chapterIds: [
      'edx-foundation-core',
      'edx-number-surds-sets',
      'edx-algebra-quadratics',
      'edx-functions-sequences',
      'edx-coord-geometry',
      'edx-geometry-circles',
      'edx-stats-probability'
    ],
    cbtButtons: [
      { track: 'edexcel-4ma1-f', idx: 0, en: '💻 CBT Paper 1F (No-Calc · 2h)', ar: '💻 محاكي الورقة 1F (بدون حاسبة)' },
      { track: 'edexcel-4ma1-f', idx: 1, en: '💻 CBT Paper 2F (Calc · 2h)', ar: '💻 محاكي الورقة 2F (بالحاسبة)' }
    ],
    examSpecs: [
      { spec: 'Edexcel IGCSE (4MA1) — Paper 1F', en: 'Generate 4MA1 Paper 1F ↻', ar: 'توليد ورقة 1F ↻' },
      { spec: 'Edexcel IGCSE (4MA1) — Paper 2F', en: 'Generate 4MA1 Paper 2F ↻', ar: 'توليد ورقة 2F ↻' }
    ],
    examPrefixes: ['full-exam-edexcel-4ma1-paper-1f-', 'full-exam-edexcel-4ma1-paper-2f-'],
    featuredPdf: {
      en: 'Foundation Tier Core Worksheet & Answer Key (0.01)',
      ar: 'ورقة عمل التأسيس الشاملة ومفتاح الحل (0.01)',
      ws: '/downloads/edexcel/0.01-foundation-core-number-algebra-geometry-worksheet.pdf',
      ak: '/downloads/edexcel/0.01-foundation-core-number-algebra-geometry-answerkey.pdf'
    },
    worksheetPrefix: '0.01'
  },
  {
    slug: 'edexcel-4ma1-h',
    code: '4MA1-H',
    hostTrackId: 'edexcel',
    cbtTrack: 'edexcel-4ma1-h',
    title: {
      en: 'Pearson Edexcel IGCSE Math A — Higher Tier (4MA1 · Papers 1H & 2H)',
      ar: 'رياضيات إدكسل الدولية A — المستوى المتقدم (4MA1 · 1H و 2H)'
    },
    subtitle: {
      en: 'Linear Specification 4MA1 Higher Tier (Grades 4–9): Surds, bounds, sequences, 3D trigonometry, vectors, differentiation & histograms across Papers 1H and 2H.',
      ar: 'المواصفة الخطية 4MA1 للمستوى المتقدم (الدرجات 4–9): الجذور الصماء، المتسلسلات، المثلثات ثلاثية الأبعاد، المتجهات والتفاضل للورقتين 1H و 2H.'
    },
    eyebrow: {
      en: 'PEARSON EDEXCEL · 4MA1 HIGHER',
      ar: 'إدكسل الدولية · المسار المتقدم 4MA1'
    },
    stats: [
      { label: { en: 'Papers', ar: 'الأوراق' }, value: { en: 'Paper 1H (No-Calc) & Paper 2H (Calc)', ar: 'الورقة 1H والورقة 2H' } },
      { label: { en: 'Grades', ar: 'التقديرات' }, value: { en: 'Higher Grades 4–9 (100 Marks each)', ar: 'الدرجات 4 إلى 9' } },
      { label: { en: 'Full Exams', ar: 'الاختبارات' }, value: { en: '20 Printable + Unlimited CBT', ar: '20 اختبارًا للطباعة + محاكي CBT' } }
    ],
    chapterIds: [
      'edx-number-surds-sets',
      'edx-algebra-quadratics',
      'edx-functions-sequences',
      'edx-coord-geometry',
      'edx-geometry-circles',
      'edx-trig-3d-vectors',
      'edx-calculus-kinematics',
      'edx-stats-probability',
      'edx-foundation-core'
    ],
    cbtButtons: [
      { track: 'edexcel-4ma1-h', idx: 0, en: '💻 CBT Paper 1H (No-Calc · 2h)', ar: '💻 محاكي الورقة 1H (بدون حاسبة)' },
      { track: 'edexcel-4ma1-h', idx: 1, en: '💻 CBT Paper 2H (Calc · 2h)', ar: '💻 محاكي الورقة 2H (بالحاسبة)' }
    ],
    examSpecs: [
      { spec: 'Edexcel IGCSE (4MA1) — Paper 1H', en: 'Generate 4MA1 Paper 1H ↻', ar: 'توليد ورقة 1H ↻' },
      { spec: 'Edexcel IGCSE (4MA1) — Paper 2H', en: 'Generate 4MA1 Paper 2H ↻', ar: 'توليد ورقة 2H ↻' }
    ],
    examPrefixes: ['full-exam-edexcel-4ma1-paper-1h-', 'full-exam-edexcel-4ma1-paper-2h-'],
    featuredPdf: {
      en: 'Higher Tier Surds, Bounds & Sets Worksheet (1.01)',
      ar: 'ورقة عمل الجذور والحدود والمجموعات مع الحلول (1.01)',
      ws: '/downloads/edexcel/1.01-number-surds-bounds-and-sets-worksheet.pdf',
      ak: '/downloads/edexcel/1.01-number-surds-bounds-and-sets-answerkey.pdf'
    },
    worksheetPrefix: '1.01'
  },
  {
    slug: 'edexcel-4xma1',
    code: '4XMA1',
    hostTrackId: 'edexcel',
    cbtTrack: 'edexcel-4xma1',
    title: {
      en: 'Pearson Edexcel IGCSE Math A — Modular Route (4XMA1 · Units 4WM1 & 4WM2)',
      ar: 'رياضيات إدكسل الدولية A — النظام المعياري (4XMA1 · الوحدتان 4WM1 و 4WM2)'
    },
    subtitle: {
      en: 'Unit-by-unit Modular Specification 4XMA1 supporting Foundation Units 1F/2F and Higher Units 1H/2H with independent unit retakes.',
      ar: 'المسار المعياري 4XMA1 لوحدتي التقييم المستقلتين 4WM1 و 4WM2 للمستويين التأسيسي (1F/2F) والمتقدم (1H/2H).'
    },
    eyebrow: {
      en: 'PEARSON EDEXCEL · MODULAR 4XMA1',
      ar: 'إدكسل الدولية · النظام المعياري 4XMA1'
    },
    stats: [
      { label: { en: 'Modular Units', ar: 'الوحدات' }, value: { en: 'Unit 4WM1 (1F/1H) & Unit 4WM2 (2F/2H)', ar: 'الوحدة 4WM1 والوحدة 4WM2' } },
      { label: { en: 'Tiers', ar: 'المستويات' }, value: { en: 'Foundation (1–5) & Higher (4–9)', ar: 'تأسيسي ومتقدم' } },
      { label: { en: 'Full Exams', ar: 'الاختبارات' }, value: { en: '40 Printable + CBT Units', ar: '40 نموذجًا للطباعة + محاكي CBT' } }
    ],
    chapterIds: [
      'edx-foundation-core',
      'edx-number-surds-sets',
      'edx-algebra-quadratics',
      'edx-functions-sequences',
      'edx-coord-geometry',
      'edx-geometry-circles',
      'edx-trig-3d-vectors',
      'edx-calculus-kinematics',
      'edx-stats-probability'
    ],
    cbtButtons: [
      { track: 'edexcel-4xma1-f', idx: 0, en: '💻 Unit 1F (4WM1 No-Calc)', ar: '💻 الوحدة 1F (بدون حاسبة)' },
      { track: 'edexcel-4xma1-f', idx: 1, en: '💻 Unit 2F (4WM2 Calc)', ar: '💻 الوحدة 2F (بالحاسبة)' },
      { track: 'edexcel-4xma1-h', idx: 0, en: '💻 Unit 1H (4WM1 No-Calc)', ar: '💻 الوحدة 1H (بدون حاسبة)' },
      { track: 'edexcel-4xma1-h', idx: 1, en: '💻 Unit 2H (4WM2 Calc)', ar: '💻 الوحدة 2H (بالحاسبة)' }
    ],
    examSpecs: [
      { spec: 'Edexcel IGCSE Modular (4WM1) — Unit 1F', en: 'Generate Unit 1F ↻', ar: 'توليد الوحدة 1F ↻' },
      { spec: 'Edexcel IGCSE Modular (4WM2) — Unit 2F', en: 'Generate Unit 2F ↻', ar: 'توليد الوحدة 2F ↻' },
      { spec: 'Edexcel IGCSE Modular (4WM1) — Unit 1H', en: 'Generate Unit 1H ↻', ar: 'توليد الوحدة 1H ↻' },
      { spec: 'Edexcel IGCSE Modular (4WM2) — Unit 2H', en: 'Generate Unit 2H ↻', ar: 'توليد الوحدة 2H ↻' }
    ],
    examPrefixes: ['full-exam-edexcel-4wm1-', 'full-exam-edexcel-4wm2-'],
    featuredPdf: {
      en: 'Algebraic Fractions & Quadratics Modular Worksheet (2.01)',
      ar: 'ورقة عمل الكسور الجبرية والتربيعية (2.01)',
      ws: '/downloads/edexcel/2.01-algebraic-fractions-and-quadratics-worksheet.pdf',
      ak: '/downloads/edexcel/2.01-algebraic-fractions-and-quadratics-answerkey.pdf'
    },
    worksheetPrefix: '2.01'
  },
  {
    slug: 'edexcel-4mb1',
    code: '4MB1',
    hostTrackId: 'edexcel',
    cbtTrack: 'edexcel-4mb1',
    title: {
      en: 'Pearson Edexcel IGCSE Mathematics B (4MB1 · Papers 1 & 2)',
      ar: 'رياضيات إدكسل الدولية B (4MB1 · الورقة 1 والورقة 2)'
    },
    subtitle: {
      en: 'Single-tier Grades 9–4 qualification featuring 2×2 matrices, matrix geometry transformations, Remainder/Factor Theorems, vectors, and calculus.',
      ar: 'مسار رياضيات B للدرجات 9–4 متضمناً المصفوفات 2×2 والتحويلات الهندسية ونظريتي الباقي والعامل والمتجهات والتفاضل.'
    },
    eyebrow: {
      en: 'PEARSON EDEXCEL · MATHEMATICS B (4MB1)',
      ar: 'إدكسل الدولية · رياضيات B (4MB1)'
    },
    stats: [
      { label: { en: 'Paper 1', ar: 'الورقة 1' }, value: { en: '90 min Compulsory Short Qs (No-Calc)', ar: '90 دقيقة أسئلة قصيرة إجبارية' } },
      { label: { en: 'Paper 2', ar: 'الورقة 2' }, value: { en: '2h 30m Extended Structured (Matrices & Cubics)', ar: 'ساعتان ونصف أسئلة مطوّلة والمصفوفات' } },
      { label: { en: 'Full Exams', ar: 'الاختبارات' }, value: { en: '20 Printable + Unlimited CBT', ar: '20 اختبارًا للطباعة + محاكي CBT' } }
    ],
    chapterIds: [
      'edx-matrices-factor-4mb1',
      'edx-number-surds-sets',
      'edx-algebra-quadratics',
      'edx-functions-sequences',
      'edx-coord-geometry',
      'edx-geometry-circles',
      'edx-trig-3d-vectors',
      'edx-calculus-kinematics',
      'edx-stats-probability'
    ],
    cbtButtons: [
      { track: 'edexcel-4mb1', idx: 0, en: '💻 CBT 4MB1 Paper 1 (90m)', ar: '💻 محاكي 4MB1 الورقة 1' },
      { track: 'edexcel-4mb1', idx: 1, en: '💻 CBT 4MB1 Paper 2 (2h30)', ar: '💻 محاكي 4MB1 الورقة 2' }
    ],
    examSpecs: [
      { spec: 'Edexcel IGCSE Math B (4MB1) — Paper 1', en: 'Generate 4MB1 Paper 1 ↻', ar: 'توليد ورقة 4MB1 1 ↻' },
      { spec: 'Edexcel IGCSE Math B (4MB1) — Paper 2', en: 'Generate 4MB1 Paper 2 ↻', ar: 'توليد ورقة 4MB1 2 ↻' }
    ],
    examPrefixes: ['full-exam-edexcel-4mb1-paper-1-', 'full-exam-edexcel-4mb1-paper-2-'],
    featuredPdf: {
      en: '4MB1 Matrices, Transformations & Factor Theorem Worksheet (9.01)',
      ar: 'ورقة عمل المصفوفات ونظرية العامل 4MB1 ومفتاح الحل (9.01)',
      ws: '/downloads/edexcel/9.01-matrices-transformations-and-factor-theorem-4mb1-worksheet.pdf',
      ak: '/downloads/edexcel/9.01-matrices-transformations-and-factor-theorem-4mb1-answerkey.pdf'
    },
    worksheetPrefix: '9.01'
  },
  {
    slug: 'edexcel-4pm1',
    code: '4PM1',
    hostTrackId: 'addmath',
    cbtTrack: 'edexcel-4pm1',
    title: {
      en: 'Pearson Edexcel IGCSE Further Pure Mathematics (4PM1 · Papers 1 & 2)',
      ar: 'رياضيات إدكسل البحتة الإضافية (4PM1 · الورقة 1 والورقة 2)'
    },
    subtitle: {
      en: 'Extension specification 4PM1 covering logarithms, binomial series, trigonometric identities, advanced differentiation/integration, and 2D vector geometry.',
      ar: 'منهج الرياضيات البحتة الإضافية 4PM1: اللوغاريتمات، نظرية ذات الحدين، المتطابقات المثلثية، التفاضل والتكامل المتقدم والمتجهات.'
    },
    eyebrow: {
      en: 'PEARSON EDEXCEL · FURTHER PURE 4PM1',
      ar: 'إدكسل الدولية · الرياضيات البحتة 4PM1'
    },
    stats: [
      { label: { en: 'Papers', ar: 'الأوراق' }, value: { en: '4PM1 Paper 1 & Paper 2 (2 hr each · 100 Marks)', ar: 'الورقة 1 والورقة 2 (ساعتان لكل ورقة)' } },
      { label: { en: 'Level', ar: 'المستوى' }, value: { en: 'Grades 9–4 · A-Level Bridge', ar: 'الدرجات 9–4 · جسر A-Level' } },
      { label: { en: 'Full Exams', ar: 'الاختبارات' }, value: { en: '20 Printable + Unlimited CBT', ar: '20 اختبارًا للطباعة + محاكي CBT' } }
    ],
    chapterIds: null,
    cbtButtons: [
      { track: 'edexcel-4pm1', idx: 0, en: '💻 CBT 4PM1 Paper 1 (No-Calc)', ar: '💻 محاكي 4PM1 الورقة 1' },
      { track: 'edexcel-4pm1', idx: 1, en: '💻 CBT 4PM1 Paper 2 (Calc)', ar: '💻 محاكي 4PM1 الورقة 2' }
    ],
    examSpecs: [
      { spec: 'Edexcel IGCSE Further Pure (4PM1) — Paper 1', en: 'Generate 4PM1 Paper 1 ↻', ar: 'توليد ورقة 4PM1 1 ↻' },
      { spec: 'Edexcel IGCSE Further Pure (4PM1) — Paper 2', en: 'Generate 4PM1 Paper 2 ↻', ar: 'توليد ورقة 4PM1 2 ↻' }
    ],
    examPrefixes: ['full-exam-edexcel-4pm1-paper-1-', 'full-exam-edexcel-4pm1-paper-2-'],
    featuredPdf: null,
    worksheetPrefix: null
  }
];

function loadEdexcelManifest() {
  const mfPath = path.join(ROOT, 'public', 'downloads', 'edexcel', 'manifest.json');
  if (!fs.existsSync(mfPath)) return [];
  try {
    return JSON.parse(fs.readFileSync(mfPath, 'utf8'));
  } catch (e) {
    return [];
  }
}

module.exports = function () {
  const migrated = require('./migratedContent')();
  const manifest = loadEdexcelManifest();
  const pages = [];

  for (const def of SUBTRACK_DEFS) {
    const hostTrack = migrated[def.hostTrackId];
    if (!hostTrack) continue;
    const chMap = new Map(hostTrack.chapters.map((c) => [c.id, c]));
    const chapters = def.chapterIds
      ? def.chapterIds.map((id) => chMap.get(id)).filter(Boolean)
      : hostTrack.chapters.slice();
    const utils = parseTrackUtilityIds(def.hostTrackId);

    // Select matching printable full exams (cap at 2 per unit/paper for ultra-fast compact pages or all matching)
    const exams = manifest
      .filter((item) => item && item.isFullExam && def.examPrefixes.some((pfx) => String(item.worksheet || '').startsWith(pfx)))
      .slice(0, 20)
      .map((item) => ({
        track: 'edexcel',
        num: item.num,
        title: item.title,
        unitTitle: item.unitTitle || '',
        worksheet: item.worksheet,
        examHref: `/downloads/edexcel/${item.worksheet}`,
        keyHref: `/downloads/edexcel/${item.answerkey}`
      }));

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
        allHostChapters: hostTrack.chapters,
        meta: hostTrack.meta.meta,
        cbtButtons: def.cbtButtons,
        examSpecs: def.examSpecs,
        featuredPdf: def.featuredPdf,
        printableExams: exams,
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
