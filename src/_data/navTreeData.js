'use strict';

/**
 * src/_data/navTreeData.js — Canonical 3-Level Curriculum Navigation Tree
 * Single source of truth consumed by build.js (header/mobile nav tree + route map),
 * tracksManifest.js, and site-wide count checks.
 */

const NAV_TREE_DATA = [
  {
    id: 'exams',
    en: 'Standardized & National Exams',
    ar: 'الاختبارات المعيارية والوطنية',
    groups: [
      {
        id: 'us-exams',
        en: 'Digital SAT (Math & English)',
        ar: 'اختبار SAT الرقمي (رياضيات وإنجليزي)',
        paired: true,
        tracks: [
          { id: 'sat', code: 'SAT', en: 'Digital SAT Math', ar: 'SAT الرقمي — رياضيات' },
          { id: 'satrw', code: 'SAT-RW', en: 'Digital SAT R&W', ar: 'SAT الرقمي — إنجليزي (R&W)', rw: true },
        ],
      },
      {
        id: 'act-exams',
        en: 'ACT, ACT II & GMAT™ Focus',
        ar: 'اختبارات ACT و ACT II و GMAT™ Focus',
        paired: true,
        tracks: [
          { id: 'act', code: 'ACT', en: 'ACT Math', ar: 'ACT — رياضيات' },
          { id: 'acter', code: 'ACT-ER', en: 'ACT English & Reading', ar: 'ACT — إنجليزي وقراءة', rw: true },
          { id: 'act2', code: 'ACT-L1', en: 'ACT II Math Level 1', ar: 'اختبار ACT II المستوى 1' },
          { id: 'act2l2', code: 'ACT-L2', en: 'ACT II Math Level 2', ar: 'اختبار ACT II المستوى 2' },
          { id: 'act2phys', code: 'ACT-PHY', en: 'ACT II Physics', ar: 'ACT II — الفيزياء' },
          { id: 'act2chem', code: 'ACT-CHM', en: 'ACT II Chemistry', ar: 'ACT II — الكيمياء' },
          { id: 'act2bio', code: 'ACT-BIO', en: 'ACT II Biology', ar: 'ACT II — الأحياء' },
          { id: 'gmat', code: 'GMAT-QR', en: 'GMAT™ Focus Quantitative Reasoning', ar: 'GMAT™ Focus — الاستدلال الكمي' },
          { id: 'gmatdi', code: 'GMAT-DI', en: 'GMAT™ Focus Data Insights', ar: 'GMAT™ Focus — تحليل البيانات' },
          { id: 'gmatvr', code: 'GMAT-VR', en: 'GMAT™ Focus Verbal Reasoning', ar: 'GMAT™ Focus — الاستدلال اللفظي', rw: true },
        ],
      },
      {
        id: 'est-exams',
        en: 'EST I & EST II Subject Tests',
        ar: 'اختبارات EST I و EST II للمواد',
        paired: true,
        tracks: [
          { id: 'est', code: 'EST', en: 'EST I Math', ar: 'EST I — رياضيات' },
          { id: 'estlw', code: 'EST-RW', en: 'EST I Literacy (R&W)', ar: 'EST I — إنجليزي (قراءة وكتابة)', rw: true },
          { id: 'est2', code: 'EST-L1', en: 'EST II Math Level 1', ar: 'اختبار EST II المستوى 1' },
          { id: 'est2l2', code: 'EST-L2', en: 'EST II Math Level 2', ar: 'اختبار EST II المستوى 2' },
          { id: 'est2phys', code: 'EST-PHY', en: 'EST II Physics', ar: 'EST II — الفيزياء' },
          { id: 'est2chem', code: 'EST-CHM', en: 'EST II Chemistry', ar: 'EST II — الكيمياء' },
          { id: 'est2bio', code: 'EST-BIO', en: 'EST II Biology', ar: 'EST II — الأحياء' },
        ],
      },
      {
        id: 'saudi-qiyas',
        en: 'Saudi ETEC / Qiyas',
        ar: 'اختبارات قياس الوطنية',
        tracks: [
          { id: 'qudrat', code: 'QUDRAT', en: 'GAT Qudrat', ar: 'اختبار القدرات العامة (كمي)' },
          { id: 'qudratv', code: 'QUDRAT-V', en: 'GAT Qudrat Verbal', ar: 'القدرات العامة — القسم اللفظي' },
          { id: 'tahsili', code: 'TAHSILI', en: 'SAAT Tahsili Math', ar: 'التحصيلي — رياضيات' },
          { id: 'tahphys', code: 'SAAT-PHY', en: 'SAAT Physics', ar: 'التحصيلي — فيزياء' },
          { id: 'tahchem', code: 'SAAT-CHM', en: 'SAAT Chemistry', ar: 'التحصيلي — كيمياء' },
          { id: 'tahbio', code: 'SAAT-BIO', en: 'SAAT Biology', ar: 'التحصيلي — أحياء' },
          { id: 'pgat', code: 'PGAT', en: 'Post-Graduate Qudrat (PGAT)', ar: 'قدرات الجامعيين (كمي)' },
          { id: 'pgatv', code: 'PGAT-V', en: 'PGAT Verbal & Critical', ar: 'قدرات الجامعيين — القسم اللفظي' },
          { id: 'gaten', code: 'QIYAS-EN', en: 'English GAT & SAAT', ar: 'قدرات وتحصيلي بالإنجليزية' },
          { id: 'step', code: 'STEP', en: 'STEP — English Proficiency', ar: 'اختبار كفايات STEP (قياس)', rw: true },
        ],
      },
    ],
  },
  {
    id: 'intl',
    en: 'International Curricula',
    ar: 'المناهج الدولية',
    groups: [
      {
        id: 'ap-courses',
        en: 'College Board AP®',
        ar: 'مقررات AP المتقدمة',
        tracks: [
          { id: 'apab', code: 'AP-AB', en: 'AP Calculus AB', ar: 'تفاضل وتكامل AP AB' },
          { id: 'apbc', code: 'AP-BC', en: 'AP Calculus BC', ar: 'تفاضل وتكامل AP BC' },
          { id: 'appc', code: 'AP-PC', en: 'AP Precalculus', ar: 'ما قبل التفاضل AP' },
          { id: 'apstats', code: 'AP-STAT', en: 'AP Statistics', ar: 'الإحصاء المتقدم AP' },
          { id: 'apchem', code: 'AP-CHEM', en: 'AP Chemistry', ar: 'الكيمياء المتقدمة AP' },
          { id: 'apbio', code: 'AP-BIO', en: 'AP Biology', ar: 'الأحياء المتقدمة AP' },
          { id: 'apphys1', code: 'AP-PH1', en: 'AP Physics 1 (Algebra)', ar: 'فيزياء AP 1 (جبري)' },
          { id: 'apphys2', code: 'AP-PH2', en: 'AP Physics 2 (Algebra)', ar: 'فيزياء AP 2 (جبري)' },
          { id: 'apphyscm', code: 'AP-PCM', en: 'AP Physics C: Mechanics', ar: 'فيزياء AP C: الميكانيكا' },
          { id: 'apphyscem', code: 'AP-PCEM', en: 'AP Physics C: E&M', ar: 'فيزياء AP C: الكهرباء والمغناطيسية' },
          { id: 'apush', code: 'APUSH', en: 'AP U.S. History', ar: 'تاريخ الولايات المتحدة AP' },
        ],
      },
      {
        id: 'uk-edexcel',
        en: 'Pearson Edexcel IGCSE Math',
        ar: 'مناهج إدكسل الدولية IGCSE',
        tracks: [
          { id: 'edexcel-4ma1-f', code: '4MA1-F', en: 'Edexcel 4MA1 — Foundation (1F/2F)', ar: 'إدكسل 4MA1 — التأسيسي (1F/2F)' },
          { id: 'edexcel-4ma1-h', code: '4MA1-H', en: 'Edexcel 4MA1 — Higher (1H/2H)', ar: 'إدكسل 4MA1 — المتقدم (1H/2H)' },
          { id: 'edexcel-4xma1', code: '4XMA1', en: 'Edexcel 4XMA1 — Modular (4WM1/2)', ar: 'إدكسل المعياري 4XMA1' },
          { id: 'edexcel-4mb1', code: '4MB1', en: 'Edexcel IGCSE Math B (4MB1)', ar: 'إدكسل الدولية رياضيات B' },
          { id: 'edexcel-4pm1', code: '4PM1', en: 'Edexcel Further Pure (4PM1)', ar: 'إدكسل البحتة الإضافية 4PM1' },
          { id: 'edexcel', code: 'EDEXCEL', en: 'Edexcel IGCSE — All-in-One Hub', ar: 'المركز الشامل لإدكسل IGCSE' },
        ],
      },
      {
        id: 'uk-cambridge',
        en: 'Cambridge IGCSE',
        ar: 'مناهج كامبريدج IGCSE',
        tracks: [
          { id: 'igcse', code: '0580', en: 'Cambridge IGCSE 0580', ar: 'كامبريدج IGCSE 0580' },
          { id: 'igcsebio', code: '0610', en: 'Cambridge IGCSE Biology (0610)', ar: 'أحياء IGCSE كامبريدج (0610)' },
          { id: 'addmath', code: '0606', en: 'Cambridge Additional Math 0606', ar: 'كامبريدج الإضافية 0606' },
        ],
      },
      {
        id: 'uk-aqa',
        en: 'GCE AQA & OxfordAQA Math',
        ar: 'رياضيات AQA وأوكسفورد AQA',
        tracks: [
          { id: 'aqao', code: 'AQA-O', en: 'AQA O / GCSE Math (8300 · 9260 · 9233)', ar: 'رياضيات AQA GCSE / IGCSE (8300 · 9260 · 9233)' },
          { id: 'aqaas', code: 'AQA-AS', en: 'AQA AS Math (7356 · 9660 · 9760)', ar: 'رياضيات AQA المستوى التكميلي AS' },
          { id: 'aqaa2', code: 'AQA-A2', en: 'AQA A2 Math (7357 · 9660 · 9760)', ar: 'رياضيات AQA المستوى المتقدم A2' },
        ],
      },
      {
        id: 'uk-alevel',
        en: 'A-Level · AS & AL2 (P1–P3, M, S1–S2)',
        ar: 'المستوى المتقدم A-Level (A.S. و AL2)',
        tracks: [
          { id: 'aslevel', code: 'A.S.', en: 'AS Level Math (9709 & IAL)', ar: 'المستوى التكميلي A.S. (P1·P2·M·S1)' },
          { id: 'a2level', code: 'AL2', en: 'A2 Level Math (9709 & IAL)', ar: 'المستوى المتقدم AL2 (P3·M·S2)' },
          { id: 'asbio', code: '9700-AS', en: 'Cambridge AS Biology (9700)', ar: 'أحياء AS Level كامبريدج (9700)' },
          { id: 'a2bio', code: '9700-A2', en: 'Cambridge A2 Biology (9700)', ar: 'أحياء A2 Level كامبريدج (9700)' },
          { id: 'alevel-p1', code: 'P1', en: 'Pure 1 (9709/1 · WMA11)', ar: 'البحتة 1 (P1 · WMA11)' },
          { id: 'alevel-p2', code: 'P2', en: 'Pure 2 (9709/2 · WMA12)', ar: 'البحتة 2 (P2 · WMA12)' },
          { id: 'alevel-p3', code: 'P3', en: 'Pure 3 & 4 (9709/3 · WMA13/14)', ar: 'البحتة 3 و 4 (P3 · WMA13/14)' },
          { id: 'alevel-m', code: 'M', en: 'Mechanics (9709/4 · WME01/02)', ar: 'الميكانيكا (M · WME01/02)' },
          { id: 'alevel-s1', code: 'S1', en: 'Statistics 1 (9709/5 · WST01)', ar: 'الإحصاء 1 (S1 · WST01)' },
          { id: 'alevel-s2', code: 'S2', en: 'Statistics 2 (9709/6 · WST02)', ar: 'الإحصاء 2 (S2 · WST02)' },
        ],
      },
      {
        id: 'ib-diploma',
        en: 'IB Math (MYP · AA · AI)',
        ar: 'البكالوريا الدولية (IB)',
        tracks: [
          { id: 'ibsl', code: 'IB-SL', en: 'IB Math SL (AA/AI)', ar: 'رياضيات IB المستوى القياسي SL' },
          { id: 'ibhl', code: 'IB-HL', en: 'IB Math HL (AA/AI)', ar: 'رياضيات IB المستوى العالي HL' },
          { id: 'ib-myp', code: 'MYP', en: 'IB MYP (Standard & Extended)', ar: 'IB MYP (عادي ومتقدم)' },
          { id: 'ib-aa-sl', code: 'AA-SL', en: 'IB AA SL (Paper 1 & Paper 2)', ar: 'التحليل والطرق AA SL' },
          { id: 'ib-ai-sl', code: 'AI-SL', en: 'IB AI SL (Paper 1 & Paper 2)', ar: 'التطبيقات والتفسير AI SL' },
          { id: 'ib-aa-hl', code: 'AA-HL', en: 'IB AA HL (Papers 1, 2 & 3)', ar: 'التحليل والطرق AA HL' },
          { id: 'ib-ai-hl', code: 'AI-HL', en: 'IB AI HL (Papers 1, 2 & 3)', ar: 'التطبيقات والتفسير AI HL' },
          { id: 'ib-hl-p3', code: 'HL-P3', en: 'HL Paper 3 Investigations', ar: 'الورقة الثالثة HL Paper 3' },
        ],
      },
    ],
  },
  {
    id: 'secondary',
    en: 'Secondary & Olympiad',
    ar: 'المرحلة الثانوية والأولمبياد',
    groups: [
      {
        id: 'sec-foundations',
        en: 'Secondary Foundations',
        ar: 'تأسيس المرحلة الثانوية',
        tracks: [
          { id: 'algebra', code: 'ALG-1', en: 'Algebra 1', ar: 'الجبر 1' },
          { id: 'geo', code: 'GEO', en: 'Geometry', ar: 'الهندسة' },
          { id: 'alg2', code: 'ALG-2', en: 'Algebra 2', ar: 'الجبر 2' },
          { id: 'precalc', code: 'PRECALC', en: 'Pre-Calculus', ar: 'ما قبل التفاضل والتكامل' },
        ],
      },
      {
        id: 'contest-olympiad',
        en: 'Olympiad & Competitions',
        ar: 'المسابقات والأولمبياد',
        tracks: [
          { id: 'olympiad', code: 'NSMO', en: 'Olympiad · NSMO & KAUST', ar: 'الأولمبياد · نسما وكاوست' },
        ],
      },
    ],
  },
  {
    id: 'university',
    en: 'University & Applied STEM',
    ar: 'الرياضيات الجامعية والتطبيقية',
    groups: [
      {
        id: 'univ-calc',
        en: 'Calculus & Differential Equations',
        ar: 'التفاضل والمعادلات التفاضلية',
        tracks: [
          { id: 'calculus', code: 'CALC', en: 'Calculus', ar: 'التفاضل والتكامل' },
          { id: 'mvc', code: 'MVC', en: 'Multivariable Calculus', ar: 'تفاضل متعدد المتغيرات' },
          { id: 'odes', code: 'ODEs', en: 'Differential Equations', ar: 'المعادلات التفاضلية' },
        ],
      },
      {
        id: 'univ-linear-ai',
        en: 'Linear Algebra & AI Math',
        ar: 'الجبر الخطي والذكاء الاصطناعي',
        tracks: [
          { id: 'linalg', code: 'LINALG', en: 'Linear Algebra', ar: 'الجبر الخطي' },
          { id: 'mathai', code: 'MATH-AI', en: 'Math for AI & Data Science', ar: 'رياضيات الذكاء الاصطناعي' },
        ],
      },
    ],
  },
];

const { isStandaloneAndroidBuild, shouldIncludeTrackInCurrentBuild } = require('./webOnlyTracks');

function getNavTreeData() {
  if (!isStandaloneAndroidBuild()) return NAV_TREE_DATA;
  return NAV_TREE_DATA.map((cat) => ({
    ...cat,
    groups: cat.groups
      .map((grp) => ({
        ...grp,
        tracks: grp.tracks.filter((tr) => !tr.webOnly && shouldIncludeTrackInCurrentBuild(tr.id)),
      }))
      .filter((grp) => grp.tracks.length > 0),
  })).filter((cat) => cat.groups.length > 0);
}

function getAllNavLeaves() {
  const out = [];
  for (const cat of getNavTreeData()) {
    for (const grp of cat.groups) {
      for (const tr of grp.tracks) {
        out.push({ catId: cat.id, grpId: grp.id, ...tr });
      }
    }
  }
  return out;
}

function getRouteUrlMap() {
  const map = { home: '' };
  for (const leaf of getAllNavLeaves()) {
    map[leaf.id] = leaf.id;
  }
  return map;
}

module.exports = {
  NAV_TREE_DATA,
  getNavTreeData,
  getAllNavLeaves,
  getRouteUrlMap,
};
