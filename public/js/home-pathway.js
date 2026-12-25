/* ClipSAT Homepage Pathway Navigator & Catalog Filter */
function _catalogCardMatches(c, cat) {
  if (cat === 'featured') return c.getAttribute('data-featured') === '1';
  return cat === 'all' || c.getAttribute('data-category') === cat ||
    (cat === 'english-rw' && c.getAttribute('data-rw') === '1') ||
    (cat === 'igcse-edexcel' && c.getAttribute('data-igcse') === '1') ||
    (cat === 'alevel' && c.getAttribute('data-alevel') === '1') ||
    (cat === 'ib' && c.getAttribute('data-ib') === '1');
}

/* Live catalog statistics: every pill count and the Explore-All label are derived from the real cards,
   so they can never drift from the catalog (previously hard-coded). */
function refreshCatalogStats() {
  var cards = document.querySelectorAll('#catalog .cards .card');
  var pills = document.querySelectorAll('.cat-pill[data-cat]');
  for (var i = 0; i < pills.length; i++) {
    var cat = pills[i].getAttribute('data-cat');
    var n = 0;
    for (var j = 0; j < cards.length; j++) { if (_catalogCardMatches(cards[j], cat)) n++; }
    var badge = pills[i].querySelector('.cat-count');
    if (badge) badge.textContent = String(n);
  }
  var st = window.CLIPSAT_STATS || {};
  window.__csCatalogStats = { tracks: st.tracks || cards.length, hubs: st.hubs || cards.length, suites: cards.length, featured: (function () { var f = 0; for (var k = 0; k < cards.length; k++) { if (cards[k].getAttribute('data-featured') === '1') f++; } return f; })() };
}

function _catalogNum(n, ar) {
  return ar ? Number(n).toLocaleString('ar-EG') : String(n);
}

function filterCatalog(cat, btn) {
  var pills = document.querySelectorAll('.cat-pill');
  for (var i = 0; i < pills.length; i++) {
    var p = pills[i];
    var active = (p === btn);
    p.classList.toggle('active', active);
    p.setAttribute('aria-selected', active ? 'true' : 'false');
  }
  var cardsWrap = document.querySelector('#catalog .cards');
  if (cardsWrap) {
    cardsWrap.classList.toggle('cs-cat-featured', cat === 'featured');
  }
  var expBtn = document.getElementById('catalogToggleAllBtn');
  var ar = _isArHome();
  if (expBtn) {
    if (cat === 'featured') {
      expBtn.style.display = '';
      var cs = window.__csCatalogStats || {};
      expBtn.textContent = ar
        ? ('عرض جميع المسارات (' + _catalogNum(cs.suites || cs.tracks, true) + ' مسارًا · ' + _catalogNum(cs.hubs, true) + ' بوابة امتحان) ↓')
        : ('View All ' + (cs.suites || cs.tracks) + ' Suites (' + cs.hubs + ' Exam Hubs) ↓');
      expBtn.setAttribute('aria-expanded', 'false');
    } else if (cat === 'all') {
      expBtn.style.display = '';
      var cf = window.__csCatalogStats || {};
      expBtn.textContent = ar ? ('عرض المسارات المميزة فقط (' + _catalogNum(cf.featured, true) + ') ↑') : ('Show Featured Tracks Only (' + cf.featured + ') ↑');
      expBtn.setAttribute('aria-expanded', 'true');
    } else {
      expBtn.style.display = 'none';
    }
  }
  var cards = document.querySelectorAll('#catalog .cards .card');
  for (var j = 0; j < cards.length; j++) {
    var c = cards[j];
    var show = _catalogCardMatches(c, cat);
    c.style.display = show ? '' : 'none';
  }
}

refreshCatalogStats();

window.toggleCatalogExpandAll = function() {
  var cardsWrap = document.querySelector('#catalog .cards');
  var isFeatured = cardsWrap && cardsWrap.classList.contains('cs-cat-featured');
  var targetCat = isFeatured ? 'all' : 'featured';
  var targetBtn = document.querySelector('.cat-pill[data-cat="' + targetCat + '"]') || document.querySelector('.cat-pill[onclick*="\'' + targetCat + '\'"]');
  filterCatalog(targetCat, targetBtn);
};

function _isArHome() {
  return window.CLIPSAT_LOCALE === 'ar' ||
    Boolean(window.i18n && typeof window.i18n.getLocale === 'function' && window.i18n.getLocale() === 'ar') ||
    Boolean(typeof document !== 'undefined' && document.documentElement && document.documentElement.lang === 'ar');
}

/* ══ MENA School System Pathway Navigator ══ */
var PATHWAYS = {
  saudi: {
    name: 'Saudi Arabia & GCC National / Bilingual Pathway',
    nameAr: 'المسار السعودي والخليجي (الوطني وثنائي اللغة)',
    grade: 'Grades 10–12 & Graduate Admissions',
    gradeAr: 'الصف الأول إلى الثالث الثانوي والجامعي',
    desc: 'Designed for students and graduates in Saudi Arabia and the GCC taking Qiyas standardized admissions exams (GAT Qudrat Quant & Verbal, Post-Graduate Qudrat PGAT Quant & Verbal, & SAAT Tahsili) in Arabic or English, alongside secondary school mathematics.',
    descAr: 'مصمم لطلاب وخريجي المملكة والخليج المستعدين لاختبارات قياس المعيارية (القدرات العامة كمي ولفظي، قدرات الجامعيين كمي ولفظي، والتحصيلي العلمي) بالعربية أو الإنجليزية مع تأسيس الرياضيات.',
    tracks: [
      { id: 'qudrat', code: 'GAT', name: 'GAT Qudrat Quant', nameAr: 'القدرات العامة — الكمي', tag: 'Qiyas Quant', tagAr: 'القدرات الكمي' },
      { id: 'qudratv', code: 'GAT-V', name: 'GAT Qudrat Verbal', nameAr: 'القدرات العامة — اللفظي', tag: 'Qiyas Verbal', tagAr: 'القدرات اللفظي' },
      { id: 'pgat', code: 'PGAT', name: 'PGAT Quant & Logic', nameAr: 'قدرات الجامعيين — كمي ومنطق', tag: 'Graduate Quant', tagAr: 'قدرات الجامعيين كمي' },
      { id: 'pgatv', code: 'PGAT-V', name: 'PGAT Verbal & Critical', nameAr: 'قدرات الجامعيين — لفظي ونقدي', tag: 'Graduate Verbal', tagAr: 'قدرات الجامعيين لفظي' },
      { id: 'tahsili', code: 'SAAT', name: 'SAAT Tahsili Math', nameAr: 'التحصيلي العلمي — الرياضيات', tag: 'Tahsili Math', tagAr: 'تحصيلي ثانوي' },
      { id: 'tahphys', code: 'PHY', name: 'SAAT Physics', nameAr: 'التحصيلي العلمي — الفيزياء', tag: 'SAAT Physics', tagAr: 'فيزياء' },
      { id: 'tahchem', code: 'CHM', name: 'SAAT Chemistry', nameAr: 'التحصيلي العلمي — الكيمياء', tag: 'SAAT Chemistry', tagAr: 'كيمياء' },
      { id: 'tahbio', code: 'BIO', name: 'SAAT Biology', nameAr: 'التحصيلي العلمي — الأحياء', tag: 'SAAT Biology', tagAr: 'أحياء' }
    ],
    features: 'Non-calculator mental arithmetic drills, Quantitative Comparison practice, and integrated Bilingual Math Glossary tooltips.',
    featuresAr: 'تدريبات الحساب الذهني بدون آلة حاسبة، المقارنات الكمية، اختبارات المحاكاة المحوسبة، والقاموس الرياضي الثنائي.',
    cat: 'national'
  },
  american: {
    name: 'American High School Diploma (SAT · AP · ACT · EST)',
    nameAr: 'الدبلومة الأمريكية (SAT · AP · ACT · EST)',
    grade: 'Grades 9–12 / High School Diploma',
    gradeAr: 'الصفوف 9–12 · المرحلة الثانوية',
    desc: 'Comprehensive US curriculum pathway mapping to College Board Digital SAT, Advanced Placement (AP) courses, ACT, and the Egyptian Scholastic Test (EST I & II).',
    descAr: 'مسار متكامل لطلاب الدبلومة الأمريكية يشمل اختبار Digital SAT ودورات AP واختبارات ACT وEST I & II مع شروحات وخطط عربية.',
    tracks: [
      { id: 'sat', code: 'SAT', name: 'Digital SAT Math', nameAr: 'رياضيات SAT الرقمي', tag: 'College Board', tagAr: 'عربي + إنجليزي' },
      { id: 'satrw', code: 'SAT-RW', name: 'Digital SAT Reading & Writing', nameAr: 'SAT الرقمي — القراءة والكتابة', tag: 'College Board R&W', tagAr: 'عربي + إنجليزي' },
      { id: 'act', code: 'ACT', name: 'ACT Mathematics', nameAr: 'رياضيات ACT', tag: 'Enhanced 4-Choice', tagAr: 'منهج دولي' },
      { id: 'acter', code: 'ACT-ER', name: 'ACT English & Reading', nameAr: 'ACT — الإنجليزية والقراءة', tag: 'Enhanced E&R', tagAr: 'عربي + إنجليزي' },
      { id: 'est', code: 'EST-1', name: 'EST I Math', nameAr: 'رياضيات EST I (مصر)', tag: 'Egypt Diploma', tagAr: 'دبلومة مصر' },
      { id: 'estlw', code: 'EST-RW', name: 'EST I Literacy (R&W)', nameAr: 'EST I — القراءة والكتابة', tag: 'Egypt Literacy', tagAr: 'عربي + إنجليزي' },
      { id: 'est2phys', code: 'EST-PHY', name: 'EST II Physics', nameAr: 'EST II — الفيزياء', tag: 'Subject Test (Calc)', tagAr: 'اختبار المواد' },
      { id: 'est2chem', code: 'EST-CHM', name: 'EST II Chemistry', nameAr: 'EST II — الكيمياء', tag: 'Calc + Periodic Table', tagAr: 'اختبار المواد' },
      { id: 'est2bio', code: 'EST-BIO', name: 'EST II Biology', nameAr: 'EST II — الأحياء', tag: 'No-Calc Subject Test', tagAr: 'اختبار المواد' },
      { id: 'act2phys', code: 'ACT-PHY', name: 'ACT 2 Physics', nameAr: 'ACT 2 — الفيزياء', tag: 'Two 45m Sessions', tagAr: 'ACT الدولي' },
      { id: 'act2chem', code: 'ACT-CHM', name: 'ACT 2 Chemistry', nameAr: 'ACT 2 — الكيمياء', tag: 'Calc + Periodic Table', tagAr: 'ACT الدولي' },
      { id: 'act2bio', code: 'ACT-BIO', name: 'ACT 2 Biology', nameAr: 'ACT 2 — الأحياء', tag: 'Two 45m · No Calc', tagAr: 'ACT الدولي' },
      { id: 'apab', code: 'AP-AB', name: 'AP Calculus AB', nameAr: 'التفاضل والتكامل AP Calc AB', tag: 'College Board', tagAr: 'منهج دولي' },
      { id: 'apbc', code: 'AP-BC', name: 'AP Calculus BC', nameAr: 'التفاضل والتكامل AP Calc BC', tag: 'College Board', tagAr: 'منهج دولي' },
      { id: 'apstats', code: 'AP-STAT', name: 'AP Statistics', nameAr: 'الإحصاء AP Statistics', tag: 'College Board', tagAr: 'منهج دولي' }
    ],
    features: 'Adaptive Digital SAT simulation, Desmos scientific/graphing calculator access, and authentic Student-Produced Response (SPR) grid-in problem sets.',
    featuresAr: 'محاكي SAT التكيفي، حاسبة علمية وبيانية مدمجة دون إنترنت، وتدريبات الإدخال المباشر للأرقام.',
    cat: 'tests'
  },
  british: {
    name: 'British International (Pearson Edexcel & Cambridge IGCSE / A-Level)',
    nameAr: 'النظام البريطاني (كامبريدج وإدكسل IGCSE / A-Level)',
    grade: 'Years 10–13 / Key Stages 4 & 5',
    gradeAr: 'السنوات 10–13 (المراحل KS4 و KS5)',
    desc: 'Complete British syllabus coverage across all Pearson Edexcel IGCSE exams (4MA1 Foundation & Higher, Modular 4XMA1, Mathematics B 4MB1, Further Pure 4PM1) and Cambridge 0580, 0606 & 9709 AS/A2.',
    descAr: 'تغطية كاملة لمناهج كامبريدج وإدكسل الدولية من التأسيسي حتى مستوى A-Level والبحتة والميكانيكا والإحصاء.',
    tracks: [
      { id: 'edexcel-4ma1-f', code: '4MA1-F', name: 'Edexcel 4MA1 Foundation', nameAr: 'إدكسل 4MA1 التأسيسي', tag: 'Papers 1F & 2F', tagAr: 'أوراق 1F و 2F' },
      { id: 'edexcel-4ma1-h', code: '4MA1-H', name: 'Edexcel 4MA1 Higher', nameAr: 'إدكسل 4MA1 المتقدم', tag: 'Papers 1H & 2H', tagAr: 'أوراق 1H و 2H' },
      { id: 'edexcel-4xma1', code: '4XMA1', name: 'Edexcel Modular 4XMA1', nameAr: 'إدكسل المعياري 4XMA1', tag: 'Units 4WM1 & 4WM2', tagAr: 'وحدات 4WM1/2' },
      { id: 'edexcel-4mb1', code: '4MB1', name: 'Edexcel Math B (4MB1)', nameAr: 'إدكسل رياضيات B (4MB1)', tag: 'Matrices & Cubics', tagAr: 'الورقة 1 و 2' },
      { id: 'edexcel-4pm1', code: '4PM1', name: 'Edexcel Further Pure 4PM1', nameAr: 'إدكسل البحتة 4PM1', tag: 'Papers 1 & 2', tagAr: 'الورقة 1 و 2' },
      { id: 'igcse', code: '0580', name: 'Cambridge IGCSE Math', nameAr: 'كامبريدج IGCSE 0580', tag: 'Core & Extended', tagAr: 'عادي ومتقدم' },
      { id: 'addmath', code: '0606', name: 'Cambridge Additional Maths', nameAr: 'الرياضيات الإضافية 0606', tag: '0606 / 4PM1', tagAr: '0606 / 4PM1' },
      { id: 'aslevel', code: 'A.S.', name: 'AS Level Math (9709 / IAL)', nameAr: 'المستوى التكميلي AS', tag: 'P1, P2, M, S1', tagAr: 'P1, P2, M, S1' },
      { id: 'a2level', code: 'AL2', name: 'A2 Level Math (9709 / IAL)', nameAr: 'المستوى المتقدم A2', tag: 'P3, P4, M, S2', tagAr: 'P3, P4, M, S2' },
      { id: 'aqao', code: 'AQA-O', name: 'GCE AQA O / GCSE Math', nameAr: 'رياضيات AQA GCSE / IGCSE', tag: '8300 · 9260 · 9233', tagAr: '8300 · 9260 · 9233' },
      { id: 'aqaas', code: 'AQA-AS', name: 'GCE AQA AS Math', nameAr: 'رياضيات AQA AS', tag: '7356 · 9660 · 9760', tagAr: '7356 · 9660 · 9760' },
      { id: 'aqaa2', code: 'AQA-A2', name: 'GCE AQA A2 Math', nameAr: 'رياضيات AQA A2', tag: '7357 · 9660 · 9760', tagAr: '7357 · 9660 · 9760' }
    ],
    features: 'Multi-part structured questions (a, b, c), official [M1/A1/B1] mark schemes, Paper 1 non-calculator vs. Paper 2 calculator guidance, 120 printable papers & CBT simulators.',
    featuresAr: 'مسائل متعددة الفقرات مع نماذج التصحيح الرسمية [M1/A1/B1] وتمييز أوراق الحاسبة من غير الحاسبة.',
    cat: 'igcse-edexcel'
  },
  ib: {
    name: 'International Baccalaureate (IB MYP & DP · AA / AI · SL / HL / Paper 3)',
    nameAr: 'البكالوريا الدولية (IB MYP & DP · AA / AI · SL / HL)',
    grade: 'IB Middle Years (MYP 4–5) & Diploma (DP Years 1–2)',
    gradeAr: 'السنوات المتوسطة MYP 4–5 والدبلوما DP 1–2',
    desc: 'Complete inquiry-led IB suite: MYP Standard & Extended digital eAssessment (Criteria A–D), DP Analysis & Approaches (AA SL/HL), Applications & Interpretation (AI SL/HL), and 75-minute HL Paper 3 investigations.',
    descAr: 'منظومة IB الكاملة: التقييم الرقمي لسنوات MYP ومسارات التحليل والطرق AA والتطبيقات والتفسير AI والورقة الثالثة HL.',
    tracks: [
      { id: 'ib-myp', code: 'MYP', name: 'IB MYP Standard & Extended', nameAr: 'IB MYP (عادي ومتقدم)', tag: 'Criteria A–D (120m)', tagAr: 'معايير A–D' },
      { id: 'ib-aa-sl', code: 'AA-SL', name: 'IB AA SL (Paper 1 & 2)', nameAr: 'IB التحليل والطرق AA SL', tag: 'No-GDC P1 + GDC P2', tagAr: 'P1 و P2' },
      { id: 'ib-ai-sl', code: 'AI-SL', name: 'IB AI SL (Paper 1 & 2)', nameAr: 'IB التطبيقات والتفسير AI SL', tag: 'Voronoi · GDC Modeling', tagAr: 'P1 و P2' },
      { id: 'ib-aa-hl', code: 'AA-HL', name: 'IB AA HL (Papers 1–3)', nameAr: 'IB التحليل والطرق AA HL', tag: 'Proofs · Maclaurin · DEs', tagAr: 'الأوراق 1–3' },
      { id: 'ib-ai-hl', code: 'AI-HL', name: 'IB AI HL (Papers 1–3)', nameAr: 'IB التطبيقات والتفسير AI HL', tag: 'Markov · Graphs · Phase', tagAr: 'الأوراق 1–3' },
      { id: 'ib-hl-p3', code: 'HL-P3', name: 'HL Paper 3 Investigation Lab', nameAr: 'الورقة الثالثة HL Paper 3', tag: '75 Min · 55 Marks', tagAr: '75 دقيقة' }
    ],
    features: 'Paper 1 (non-calculator AA) and Paper 2/3 (GDC) simulations, 120+ printable IB exams, Criterion B/D rubrics, and authentic Paper 3 multi-part investigations.',
    featuresAr: 'تدريبات الورقة 1 بدون حاسبة والورقتين 2 و3 بالحاسبة مع اختبارات تحكيم المعايير.',
    cat: 'ib'
  },
  stem: {
    name: 'Advanced STEM, Olympiad (NSMO & KAUST) & AI / Data Science Foundations',
    nameAr: 'الأولمبياد العلمي (نسما وكاوست) والرياضيات الجامعية والذكاء الاصطناعي',
    grade: 'Advanced High School & University Prep',
    gradeAr: 'المرحلة المتقدمة والجامعة',
    desc: 'Advanced mathematics for ambitious students competing in Saudi NSMO, KAUST Mathematics Competition (KMC & KAUST Academy), AMC 10/12, or mastering Linear Algebra and AI foundations.',
    descAr: 'رياضيات متقدمة لطلاب أولمبياد نسما الوطني (موهبة) ومسابقة جامعة كاوست KMC والجبر الخطي ورياضيات الذكاء الاصطناعي.',
    tracks: [
      { id: 'olympiad', code: 'OLYMP', name: 'Olympiad · NSMO & KAUST', nameAr: 'الأولمبياد · نسما وكاوست', tag: 'NSMO · KMC · IMO', tagAr: 'محتوى عربي كامل' },
      { id: 'linalg', code: '[A]', name: 'Linear Algebra', nameAr: 'الجبر الخطي', tag: 'Vectors & Matrices', tagAr: 'جامعي' },
      { id: 'mathai', code: 'AI', name: 'Math for AI', nameAr: 'رياضيات الذكاء الاصطناعي', tag: 'Machine Learning', tagAr: 'تطبيقي' },
      { id: 'mvc', code: '∇', name: 'Multivariable Calculus', nameAr: 'التفاضل متعدد المتغيرات', tag: 'Vector Fields', tagAr: 'جامعي' },
      { id: 'odes', code: 'dy/dx', name: 'Differential Equations', nameAr: 'المعادلات التفاضلية', tag: 'Modeling', tagAr: 'جامعي' }
    ],
    features: 'Dedicated NSMO of KSA & KAUST KMC subsections, 15 interactive Olympiad labs, 3D vector fields, matrix transformation visualizers, and 1,910 Olympiad problems.',
    featuresAr: 'مسارات نسما وكاوست بالعربية ومختبرات تفاعلية ثلاثية الأبعاد وبنوك مسائل أولمبياد محققة.',
    cat: 'univ'
  },
  foundation: {
    name: 'Middle School & Foundation Bridge (Pre-Algebra & Checkpoint)',
    nameAr: 'التأسيس الإعدادي وبناء الجسر الرياضي',
    grade: 'Grades 7–9 / Years 8–10 (Pre-IGCSE & Checkpoint)',
    gradeAr: 'الصفوف 7–9 · المرحلة التأسيسية',
    desc: 'Master the core algebraic manipulation, Euclidean geometry, and arithmetic foundations before high-stakes exams. Directly addresses early gaps that hold students back in SAT and Calculus.',
    descAr: 'إتقان المهارات الجبرية والهندسة الإقليدية والحساب الذهني قبل المرحلة الثانوية واختبارات القبول الجامعي.',
    tracks: [
      { id: 'algebra', code: 'ALG-1', name: 'Algebra 1', nameAr: 'الجبر الأساسي', tag: 'Equations & Quadratics', tagAr: 'تأسيسي' },
      { id: 'geo', code: 'GEOM', name: 'Euclidean Geometry', nameAr: 'الهندسة الإقليدية', tag: 'Triangles & Proofs', tagAr: 'تأسيسي' },
      { id: 'alg2', code: 'ALG-2', name: 'Algebra 2 Foundations', nameAr: 'الجبر 2 والدوال', tag: 'Functions & Radicals', tagAr: 'متوسط' },
      { id: 'igcse', code: '0580', name: 'Cambridge Checkpoint / IGCSE', nameAr: 'كامبريدج Checkpoint / IGCSE', tag: 'Core Foundation', tagAr: 'دولي' }
    ],
    features: 'Interactive linear and parabolic graph manipulatives, tactile geometric angle discovery, and step-by-step algebraic derivation drills.',
    featuresAr: 'مختبرات رسوم بيانية تفاعلية لاكتشاف المعادلات والزوايا وتدريبات متدرجة الخطوات.',
    cat: 'core'
  }
};

function selectPathway(pathId, btn) {
  var tabs = document.querySelectorAll('.pathway-tab-btn');
  for (var i = 0; i < tabs.length; i++) {
    var t = tabs[i];
    var active = (t === btn || t.getAttribute('data-path') === pathId);
    t.classList.toggle('active', active);
    t.setAttribute('aria-selected', active ? 'true' : 'false');
  }

  var ar = _isArHome();
  var data = PATHWAYS[pathId] || PATHWAYS.saudi;
  var el = document.getElementById('pathwayDetails');
  if (!el) return;

  var pName = (ar && data.nameAr) ? data.nameAr : data.name;
  var pGrade = (ar && data.gradeAr) ? data.gradeAr : data.grade;
  var pDesc = (ar && data.descAr) ? data.descAr : data.desc;
  var pFeat = (ar && data.featuresAr) ? data.featuresAr : data.features;
  var filterLbl = ar ? 'تصفية المسارات حسب هذه الحزمة' : 'Filter Catalog to This Track Bundle';
  var featLbl = ar ? 'أبرز المزايا التعليمية:' : 'Key Pedagogical Features:';

  var h = '<div class="pathway-meta-row">'
    + '<div><h3 style="margin:0 0 4px;font-size:1.15rem;font-weight:750;color:var(--ink)">' + pName + '</h3>'
    + '<span class="pathway-grade-badge">' + pGrade + '</span></div>'
    + '<button type="button" class="btn primary" onclick="filterCatalogToPathway(\'' + data.cat + '\')" style="padding:7px 14px;font-size:.82rem;border-radius:8px">' + filterLbl + '</button>'
    + '</div>'
    + '<p style="margin:8px 0;font-size:.88rem;color:var(--muted);line-height:1.5">' + pDesc + '</p>'
    + '<div class="pathway-tracks-grid">';

  data.tracks.forEach(function(tr){
    var trName = (ar && tr.nameAr) ? tr.nameAr : tr.name;
    var trTag = (ar && tr.tagAr) ? tr.tagAr : tr.tag;
    h += '<div class="pathway-track-pill" onclick="showView(\'' + tr.id + '\')">'
      + '<div><b style="color:var(--indigo,#1e3e70);margin-inline-end:6px">[' + tr.code + ']</b> ' + trName + '</div>'
      + '<span style="font-size:.75rem;color:var(--amber-text,#8a550c);font-weight:600">' + trTag + (ar ? ' ←' : ' →') + '</span>'
      + '</div>';
  });
  h += '</div>'
    + '<div style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--border);font-size:.82rem;color:var(--faint)">'
    + '<strong>' + featLbl + '</strong> ' + pFeat
    + '</div>';

  el.innerHTML = h;
}

function filterCatalogToPathway(cat) {
  var catBtn = document.querySelector('.cat-pill[data-cat="' + cat + '"]') || document.querySelector('.cat-pill[onclick*="\'' + cat + '\'"]');
  if (window.filterCatalog) window.filterCatalog(cat, catBtn);
  var catSec = document.getElementById('catalog');
  if (catSec && catSec.scrollIntoView) {
    catSec.scrollIntoView({ behavior: 'smooth' });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', function(){
    var featBtn = document.querySelector('.cat-pill[data-cat="featured"]');
    if (featBtn) filterCatalog('featured', featBtn);
    selectPathway('saudi');
    renderPinnedPathwayTray();
  });
} else {
  var featBtnNow = document.querySelector('.cat-pill[data-cat="featured"]');
  if (featBtnNow) filterCatalog('featured', featBtnNow);
  selectPathway('saudi');
  renderPinnedPathwayTray();
}
document.addEventListener('clipsat:locale-changed', function(){
  var activeTab = document.querySelector('.pathway-tab-btn.active');
  selectPathway(activeTab ? (activeTab.getAttribute('data-path') || 'saudi') : 'saudi', activeTab);
  var activeCat = document.querySelector('.cat-pill.active');
  if (activeCat) filterCatalog(activeCat.getAttribute('data-cat') || 'featured', activeCat);
  renderPinnedPathwayTray();
});

// ─── 3-Step Pathway Matcher Wizard Engine (Pillar 4.1) ───────────
var wizardState = {
  step: 1,
  country: 'saudi',
  curriculum: 'american',
  grade: '11-12'
};

var TRACK_DESCRIPTORS = {
  sat: { code: 'SAT', icon: 'SAT', name: 'Digital SAT Math', desc: 'Algebra, Advanced Math, Problem-Solving & Desmos tactics' },
  qudrat: { code: 'GAT', icon: 'GAT', name: 'GAT Qudrat (Quantitative)', desc: 'Speed tactics, quantitative reasoning, bilingual AR/EN modes' },
  tahsili: { code: 'SAAT', icon: 'SAAT', name: 'SAAT Tahsili Math', desc: 'High school math mastery, non-calculator speed' },
  apab: { code: 'AP-AB', icon: 'AB', name: 'AP Calculus AB', desc: 'Limits, derivatives, integrals & Fundamental Theorem' },
  apbc: { code: 'AP-BC', icon: 'BC', name: 'AP Calculus BC', desc: 'Series, parametric/polar, vector calculus & Taylor polynomials' },
  appc: { code: 'AP-PC', icon: 'PC', name: 'AP Precalculus', desc: 'Polynomial, rational, exponential & trigonometric models' },
  apstats: { code: 'AP-STAT', icon: 'STAT', name: 'AP Statistics', desc: 'Distributions, regression, probability & inference' },
  igcse: { code: '0580', icon: '0580', name: 'Cambridge IGCSE 0580', desc: 'Core & Extended 0580 Papers 1–4' },
  aslevel: { code: '9709-AS', icon: 'AS', name: 'Cambridge AS / Edexcel P1-P2', desc: 'Pure 1, Pure 2, Mechanics 1 & Probability/Stats 1' },
  a2level: { code: '9709-A2', icon: 'A2', name: 'Cambridge A2 / Edexcel P3-P4', desc: 'Pure 3, Mechanics 2 & Probability/Stats 2' },
  ibsl: { code: 'IB-SL', icon: 'SL', name: 'IB Mathematics SL (AA/AI)', desc: 'Analysis & Approaches and Applications & Interpretation SL' },
  ibhl: { code: 'IB-HL', icon: 'HL', name: 'IB Mathematics HL (AA/AI)', desc: 'Higher Level AA/AI with proof rigor & calculus depth' },
  algebra: { code: 'ALG-1', icon: 'A1', name: 'Algebra 1', desc: 'Linear equations, quadratics & polynomials' },
  geo: { code: 'GEOM', icon: 'GEO', name: 'Euclidean Geometry', desc: 'Congruence, similarity, circles & trigonometry' },
  alg2: { code: 'ALG-2', icon: 'A2', name: 'Algebra 2', desc: 'Rational, radical, exponential/logarithmic functions' },
  precalc: { code: 'PRECALC', icon: 'PC', name: 'Pre-Calculus', desc: 'Unit circle, vectors, complex numbers & limits' },
  calculus: { code: 'CALC', icon: '∫', name: 'Calculus', desc: 'Differential & integral calculus foundations' },
  act: { code: 'ACT', icon: 'ACT', name: 'ACT Math', desc: '45 questions in 50 minutes pacing & strategies' },
  est: { code: 'EST-1', icon: 'EST', name: 'EST I Math', desc: 'Egyptian Scholastic Test Part 1 (Calc & Non-Calc)' },
  est2: { code: 'EST-2', icon: 'EST2', name: 'EST II Math (Level 1 & 2)', desc: 'Advanced subject tests in Math 1 & Math 2' },
  linalg: { code: 'LINALG', icon: '[A]', name: 'Linear Algebra', desc: 'Vectors, matrices, eigenvalues & linear maps' },
  mvc: { code: 'MVC', icon: '∇', name: 'Multivariable Calculus', desc: 'Partial derivatives, multiple integrals & vector fields' },
  odes: { code: 'ODES', icon: 'ODE', name: 'Differential Equations', desc: 'First & second order ODEs, Laplace transforms & modeling' },
  addmath: { code: '0606', icon: '0606', name: 'Additional Maths (0606/4PM1)', desc: 'Advanced pure math bridging IGCSE to A-Level & IB HL' },
  mathai: { code: 'AI', icon: 'AI', name: 'Math for AI & Data Science', desc: 'Vectors, embeddings, gradient descent, Bayes & PCA' },
  edexcel: { code: 'EDX', icon: 'EDX', name: 'Pearson Edexcel IGCSE Suite', desc: 'All Edexcel IGCSE exams: 4MA1 (1F/2F & 1H/2H), Modular 4XMA1, 4MB1 & 4PM1' },
  'edexcel-4ma1-f': { code: '4MA1-F', icon: '1F', name: 'Edexcel 4MA1 Foundation (1F/2F)', desc: 'Grades 1–5 Foundation Tier: Paper 1F (No-Calc) & Paper 2F (Calc)' },
  'edexcel-4ma1-h': { code: '4MA1-H', icon: '1H', name: 'Edexcel 4MA1 Higher (1H/2H)', desc: 'Grades 4–9 Higher Tier: Paper 1H (No-Calc) & Paper 2H (Calc)' },
  'edexcel-4xma1': { code: '4XMA1', icon: 'MOD', name: 'Edexcel Modular (4WM1 & 4WM2)', desc: 'Unit-by-unit Foundation 1F/2F & Higher 1H/2H modular papers' },
  'edexcel-4mb1': { code: '4MB1', icon: '4MB1', name: 'Edexcel Mathematics B (4MB1)', desc: '2×2 matrices, matrix transformations, factor theorem & Papers 1–2' },
  'edexcel-4pm1': { code: '4PM1', icon: '4PM1', name: 'Edexcel Further Pure (4PM1)', desc: 'Advanced pure algebra, calculus, logs & vectors (Papers 1 & 2)' },
  aqao: { code: 'AQA-O', icon: 'AQA', name: 'GCE AQA O / GCSE & OxfordAQA Math', desc: 'UK 8300 (P1 Non-Calc, P2/P3 Calc) + OxfordAQA 9260 & revised 9233' },
  aqaas: { code: 'AQA-AS', icon: 'AS', name: 'GCE AQA AS & OxfordAQA AS Math', desc: 'UK 7356 + OxfordAQA 9660 & revised 9760 Units 1–3 (Pure, Mech & Stats)' },
  aqaa2: { code: 'AQA-A2', icon: 'A2', name: 'GCE AQA A2 & OxfordAQA A2 Math', desc: 'UK 7357 + OxfordAQA 9660 & revised 9760 Units 4–6 (Pure, Mech & Stats)' },
  'alevel-p1': { code: 'P1', icon: 'P1', name: 'Pure Mathematics 1 (9709/1 · WMA11)', desc: 'Compulsory AS Pure: quadratics, functions, trig, binomial & calculus' },
  'alevel-p2': { code: 'P2', icon: 'P2', name: 'Pure Mathematics 2 (9709/2 · WMA12)', desc: 'Polynomials, modulus, exponentials/logs, trapezium rule & iteration' },
  'alevel-p3': { code: 'P3', icon: 'P3', name: 'Pure Mathematics 3 & 4 (WMA13/14)', desc: 'Partial fractions, integration by parts, 3D vectors, complex & ODEs' },
  'alevel-m': { code: 'M', icon: 'M', name: 'Mechanics (Paper 4 · WME01/02)', desc: 'Kinematics, Newton’s laws, energy, momentum, projectiles & moments' },
  'alevel-s1': { code: 'S1', icon: 'S1', name: 'Statistics 1 (Paper 5 · WST01)', desc: 'Data coding, permutations, probability, Binomial & Normal Z-scores' },
  'alevel-s2': { code: 'S2', icon: 'S2', name: 'Statistics 2 (Paper 6 · WST02)', desc: 'Poisson distribution, continuous RVs, CLT estimation & hypothesis tests' },
  'ib-myp': { code: 'MYP', icon: 'MYP', name: 'IB MYP Math (Standard & Extended)', desc: 'Criteria A–D eAssessment: pattern rules, networks & real-life modeling' },
  'ib-aa-sl': { code: 'AA-SL', icon: 'AA', name: 'IB AA SL (Paper 1 & Paper 2)', desc: 'Pure analysis, trig & calculus — P1 (No-GDC) & P2 (GDC) with Sec A/B' },
  'ib-ai-sl': { code: 'AI-SL', icon: 'AI', name: 'IB AI SL (Paper 1 & Paper 2)', desc: 'GDC modeling: TVM finance, Voronoi diagrams, Spearman & Chi-square tests' },
  'ib-aa-hl': { code: 'AA-HL', icon: 'AA', name: 'IB AA HL (Papers 1, 2 & 3)', desc: 'Induction, De Moivre, 3D planes, Maclaurin series, ODEs & Paper 3' },
  'ib-ai-hl': { code: 'AI-HL', icon: 'AI', name: 'IB AI HL (Papers 1, 2 & 3)', desc: 'Matrices, Markov chains, graph theory, phase portraits & Paper 3' },
  'ib-hl-p3': { code: 'HL-P3', icon: 'P3', name: 'IB HL Paper 3 Investigations', desc: 'Dedicated 75-min · 55-mark Paper 3 training lab (AA HL & AI HL)' },
  satrw: { code: 'SAT-RW', icon: 'R&W', name: 'Digital SAT Reading & Writing', desc: 'Craft & Structure, Information & Ideas, Standard English Conventions' },
  acter: { code: 'ACT-ER', icon: 'E&R', name: 'ACT English & Reading', desc: 'Rhetoric, grammar, prose fiction, humanities & natural science passages' },
  estlw: { code: 'EST-RW', icon: 'LIT', name: 'EST I Literacy (R&W)', desc: 'Coupled evidence, quantitative graphs, concord & punctuation' },
  qudratv: { code: 'GAT-V', icon: 'GAT-V', name: 'GAT Qudrat Verbal', desc: 'Verbal analogies, sentence completion, contextual error & reading comprehension' },
  pgat: { code: 'PGAT', icon: 'PGAT', name: 'Post-Graduate Qudrat (PGAT Quant)', desc: 'Qiyas graduate exam: Quantitative Comparisons, Logic & Syllogisms, Sequences & 3D Nets' },
  pgatv: { code: 'PGAT-V', icon: 'PGAT-V', name: 'PGAT Verbal & Critical Reasoning', desc: 'Critical assumptions, negation tests, syllogisms & research reading' },
  gaten: { code: 'GAT-EN', icon: 'GAT-EN', name: 'English GAT & SAAT (Qiyas)', desc: 'English-medium Quantitative Aptitude & Tahsili Math speed mastery' },
  gmat: { code: 'GMAT-QR', icon: 'QR', name: 'GMAT™ Focus Quantitative Reasoning', desc: '21 Problem Solving Qs · 45 min · Strictly No Calculator (60–90 Scale)' },
  gmatdi: { code: 'GMAT-DI', icon: 'DI', name: 'GMAT™ Focus Data Insights', desc: '20 Qs (DS, Table, Graphics, Two-Part, MSR) · 45 min · Calculator' },
  gmatvr: { code: 'GMAT-VR', icon: 'VR', name: 'GMAT™ Focus Verbal Reasoning', desc: '23 Critical Reasoning & Reading Qs · 45 min · No Sentence Correction' },
  est2phys: { code: 'EST-PHY', icon: 'PHY', name: 'EST II Physics', desc: '60 Qs · 60 min · 200–800 Scale · Scientific Calculator' },
  est2chem: { code: 'EST-CHM', icon: 'CHM', name: 'EST II Chemistry', desc: '60 Qs · 60 min · 200–800 Scale · Calc & Periodic Table' },
  est2bio: { code: 'EST-BIO', icon: 'BIO', name: 'EST II Biology', desc: '60 Qs · 60 min · 200–800 Scale · No Calculator' },
  act2phys: { code: 'ACT-PHY', icon: 'PHY', name: 'ACT 2 Physics', desc: 'Two 45m Sessions (76 Qs) · 1–36 Scale · Calculator' },
  act2chem: { code: 'ACT-CHM', icon: 'CHM', name: 'ACT 2 Chemistry', desc: 'Two 45m Sessions (76 Qs) · 1–36 Scale · Calc & Periodic Table' },
  act2bio: { code: 'ACT-BIO', icon: 'BIO', name: 'ACT 2 Biology', desc: 'Two 45m Sessions (76 Qs) · 1–36 Scale · No Calculator' },
  olympiad: { code: 'NSMO', icon: 'OLY', name: 'Olympiad Math · NSMO & KAUST', desc: 'Saudi NSMO (Mawhiba), KAUST KMC & Academy, AMC 10/12 & IMO pillars' }
};

function getRecommendedPathway(country, curriculum, grade) {
  var ar = _isArHome();
  var rec = { title: '', tracks: [], note: '' };
  if (curriculum === 'american') {
    if (grade === '9-10') {
      rec.title = ar ? 'الدبلومة الأمريكية (الصفوف 9–10)' : 'American High School (Grades 9–10)';
      rec.tracks = (country === 'saudi') ? ['qudrat', 'algebra', 'geo', 'alg2'] : ['algebra', 'geo', 'alg2', 'precalc'];
      rec.note = ar ? 'بناء أساس قوي في الجبر والهندسة والاستعداد المبكر للاختبارات المعيارية.' : 'Build strong foundations in Algebra, Geometry and early standardized test readiness.';
    } else if (grade === 'advanced') {
      rec.title = ar ? 'المسار المتقدم STEM والأولمبياد و AP' : 'Advanced STEM, Olympiad & AP Honors';
      rec.tracks = (country === 'saudi') ? ['olympiad', 'apbc', 'linalg', 'mvc'] : ['apbc', 'linalg', 'mvc', 'odes'];
      rec.note = ar ? 'إعداد متقدم لأولمبياد نسما وكاوست ورياضيات الجامعة والتفاضل المتقدم.' : 'Elite preparation for NSMO of KSA, KAUST KMC, AMC 10/12, and university STEM.';
    } else {
      if (country === 'saudi') {
        rec.title = ar ? 'الدبلومة الأمريكية · السعودية (الصفوف 11–12)' : 'American Diploma · Saudi Arabia (Grades 11–12)';
        rec.tracks = ['sat', 'qudrat', 'tahsili', 'apab'];
        rec.note = ar ? 'خطة مركزة لأعلى الدرجات في SAT الرقمي والقدرات والتحصيلي والتفاضل AP.' : 'Target top scores on Digital SAT, Qiyas Qudrat & Tahsili, and AP Calculus.';
      } else if (country === 'egypt') {
        rec.title = ar ? 'الدبلومة الأمريكية · مصر (الصفوف 11–12)' : 'American Diploma · Egypt (Grades 11–12)';
        rec.tracks = ['est', 'est2', 'act', 'sat'];
        rec.note = ar ? 'مسار مخصص لاختبارات EST I & II و ACT و SAT الرقمي.' : 'Optimized for Egyptian Scholastic Test (EST I & II), ACT, and Digital SAT.';
      } else {
        rec.title = ar ? 'الدبلومة الأمريكية (الصفوف 11–12)' : 'American Diploma (Grades 11–12)';
        rec.tracks = ['sat', 'apab', 'apbc', 'apstats'];
        rec.note = ar ? 'مسار مخصص لاختبار SAT الرقمي ومواد AP المتقدمة.' : 'Optimized for Digital SAT and AP Calculus/Statistics college credits.';
      }
    }
  } else if (curriculum === 'british') {
    if (grade === '9-10') {
      rec.title = ar ? 'المنهج البريطاني · IGCSE (السنوات 10–11)' : 'British Curriculum · IGCSE (Years 10–11)';
      rec.tracks = (country === 'saudi') ? ['igcse', 'edexcel-4ma1-h', 'addmath', 'qudrat'] : ['igcse', 'edexcel-4ma1-h', 'edexcel-4mb1', 'addmath'];
      rec.note = ar ? 'إعداد متكامل لمناهج كامبريدج 0580/0606 وإدكسل 4MA1/4PM1.' : 'Complete preparation for Cambridge 0580/0606 & Pearson Edexcel 4MA1/4PM1.';
    } else if (grade === 'advanced') {
      rec.title = ar ? 'المستوى المتقدم A2 والميكانيكا والإحصاء' : 'AL2 / A2 Further Pure, Mechanics & University STEM';
      rec.tracks = ['a2level', 'alevel-p3', 'alevel-m', 'alevel-s2'];
      rec.note = ar ? 'تغطية كاملة لوحدات P3 و P4 والميكانيكا والإحصاء S2.' : 'Complete AL2 pure mathematics, M2 mechanics, and S2 statistical inference.';
    } else {
      rec.title = ar ? 'المنهج البريطاني · AS & A2 (السنوات 12–13)' : 'British Curriculum · A.S. & AL2 (Years 12–13)';
      rec.tracks = (country === 'saudi') ? ['aslevel', 'a2level', 'alevel-p2', 'qudrat'] : ['aslevel', 'a2level', 'alevel-p1', 'alevel-m'];
      rec.note = ar ? 'تحضير كامل للوصول إلى درجات A* في كامبريدج 9709 وإدكسل IAL.' : 'Target A* grades across Cambridge 9709 (P1–P3, M, S1–S2) & Pearson Edexcel IAL.';
    }
  } else if (curriculum === 'ib') {
    if (grade === '9-10') {
      rec.title = ar ? 'البكالوريا الدولية · السنوات المتوسطة MYP' : 'IB Middle Years Programme (MYP 4–5 Standard & Extended)';
      rec.tracks = ['ib-myp', 'ibsl', 'algebra', 'geo'];
      rec.note = ar ? 'تأسيس معايير A–D للتقييم الرقمي والانتقال إلى دبلوما IB.' : 'Criteria A–D eAssessment mastery leading smoothly to IB DP Mathematics.';
    } else if (grade === 'advanced') {
      rec.title = ar ? 'دبلوما IB المستوى العالي (AA HL · AI HL · Paper 3)' : 'IB DP Higher Level (AA HL · AI HL · Paper 3)';
      rec.tracks = ['ib-aa-hl', 'ib-ai-hl', 'ib-hl-p3', 'ibhl'];
      rec.note = ar ? 'تحضير شامل للأوراق 1 و 2 و 3 في مسارات AA HL و AI HL.' : 'Comprehensive preparation for IB HL AA/AI Paper 1, Paper 2 & 75-minute Paper 3 investigations.';
    } else {
      rec.title = ar ? 'دبلوما البكالوريا الدولية (IB DP SL & HL)' : 'IB Diploma Programme (DP SL & HL)';
      rec.tracks = (country === 'saudi') ? ['ib-aa-sl', 'ib-ai-sl', 'ib-aa-hl', 'qudrat'] : ['ib-aa-sl', 'ib-ai-sl', 'ib-aa-hl', 'ib-ai-hl'];
      rec.note = ar ? 'استهداف الدرجة 7 في مسارات التحليل والتطبيقات SL و HL.' : 'Target Grade 7 across IB DP AA SL/HL & AI SL/HL with real Paper 1, 2 & 3 simulations.';
    }
  } else { // national
    if (country === 'saudi') {
      if (grade === '9-10') {
        rec.title = 'المسار الوطني السعودي (الأول الثانوي)';
        rec.tracks = ['qudrat', 'olympiad', 'algebra', 'geo'];
        rec.note = 'التأسيس المبكر لاختبار القدرات العامة وأولمبياد نسما الوطني (موهبة).';
      } else if (grade === 'advanced') {
        rec.title = 'المسار الوطني المتقدم وقدرات الجامعيين والأولمبياد';
        rec.tracks = ['pgat', 'olympiad', 'tahsili', 'linalg'];
        rec.note = 'التأهيل لقدرات الجامعيين والدراسات العليا وأولمبياد نسما وكاوست.';
      } else {
        rec.title = 'المسار الوطني السعودي (الثاني والثالث الثانوي)';
        rec.tracks = ['qudrat', 'tahsili', 'sat', 'calculus'];
        rec.note = 'التركيز على تحقيق 95%+ في اختبارات قياس (القدرات والتحصيلي) والسات.';
      }
    } else if (country === 'egypt') {
      rec.title = 'الثانوية العامة والدبلومة (مصر)';
      rec.tracks = ['est', 'est2', 'calculus', 'algebra'];
      rec.note = 'التحضير للرياضيات التأسيسية والمتقدمة وامتحانات القبول الجامعي.';
    } else {
      rec.title = 'المسار الوطني والجامعي العام';
      rec.tracks = ['calculus', 'algebra', 'precalc', 'geo'];
      rec.note = 'إتقان المفاهيم الرياضية الأساسية والمتقدمة.';
    }
  }
  return rec;
}

window.openPathwayWizard = function() {
  var modal = document.getElementById('cs-pathway-modal');
  if (!modal) return;
  modal.classList.add('show');
  wizardState.step = 1;
  renderWizardStep(1);
};

window.closePathwayWizard = function() {
  var modal = document.getElementById('cs-pathway-modal');
  if (modal) modal.classList.remove('show');
};

function updateWizardPills(step) {
  for (var i = 1; i <= 4; i++) {
    var p = document.getElementById('pwPill' + i);
    if (!p) continue;
    p.classList.remove('active', 'done');
    if (i === step) p.classList.add('active');
    else if (i < step) p.classList.add('done');
  }
  var cnt = document.getElementById('csPwStepCounter');
  var ar = _isArHome();
  if (cnt) cnt.textContent = step <= 3 ? (ar ? ('الخطوة ' + step + ' من 4') : ('Step ' + step + ' of 4')) : (ar ? 'الخطوة 4 من 4 · توصيتك المخصصة' : 'Step 4 of 4 · Your Customized Recommendation');
  var backBtn = document.getElementById('csPwBackBtn');
  if (backBtn) backBtn.style.display = step > 1 ? 'block' : 'none';
}

function renderWizardStep(step) {
  wizardState.step = step;
  updateWizardPills(step);
  var body = document.getElementById('csPwBody');
  if (!body) return;
  var ar = _isArHome();

  if (step === 1) {
    body.innerHTML = '<h3 style="margin:0 0 6px;font-size:1.15rem;font-weight:750">' + (ar ? 'أين تدرس حاليًا؟' : 'Where are you studying?') + '</h3>'
      + '<p style="margin:0 0 16px;font-size:.85rem;color:var(--muted)">' + (ar ? 'اختر دولتك أو منطقتك لتخصيص الاختبارات المحلية ومتطلبات القبول الجامعي:' : 'Select your country or region to tailor local exam tracks and university requirements:') + '</p>'
      + '<div class="cs-pw-options-grid">'
      + '  <div class="cs-pw-opt-btn' + (wizardState.country === 'saudi' ? ' selected' : '') + '" onclick="selectWizardOpt(\'country\', \'saudi\')">'
      + '    <div class="cs-pw-opt-title">' + (ar ? 'المملكة العربية السعودية' : 'Saudi Arabia') + '</div>'
      + '    <div class="cs-pw-opt-desc">' + (ar ? 'اختبارات قياس (القدرات والتحصيلي)، أولمبياد نسما (موهبة)، مسابقة كاوست، والمدارس الدولية.' : 'Qiyas Qudrat &amp; Tahsili, NSMO (Mawhiba), KAUST KMC, International Schools.') + '</div>'
      + '  </div>'
      + '  <div class="cs-pw-opt-btn' + (wizardState.country === 'gulf' ? ' selected' : '') + '" onclick="selectWizardOpt(\'country\', \'gulf\')">'
      + '    <div class="cs-pw-opt-title">' + (ar ? 'الإمارات والخليج العربي' : 'UAE &amp; Gulf') + '</div>'
      + '    <div class="cs-pw-opt-desc">' + (ar ? 'المدارس الدولية في دبي وأبوظبي والدوحة والكويت (SAT، AP، IGCSE، IB).' : 'Dubai/Abu Dhabi/Doha/Kuwait International Schools (SAT, AP, IGCSE, IB).') + '</div>'
      + '  </div>'
      + '  <div class="cs-pw-opt-btn' + (wizardState.country === 'egypt' ? ' selected' : '') + '" onclick="selectWizardOpt(\'country\', \'egypt\')">'
      + '    <div class="cs-pw-opt-title">' + (ar ? 'مصر وبلاد الشام' : 'Egypt &amp; Levant') + '</div>'
      + '    <div class="cs-pw-opt-desc">' + (ar ? 'اختبارات EST I و II وACT، والشهادة البريطانية IGCSE/A-Level، والاستعداد للجامعات.' : 'EST I &amp; II, ACT, British IGCSE / A-Levels, and university entrance prep.') + '</div>'
      + '  </div>'
      + '  <div class="cs-pw-opt-btn' + (wizardState.country === 'intl' ? ' selected' : '') + '" onclick="selectWizardOpt(\'country\', \'intl\')">'
      + '    <div class="cs-pw-opt-title">' + (ar ? 'دول أخرى / مدارس دولية' : 'Global / International') + '</div>'
      + '    <div class="cs-pw-opt-desc">' + (ar ? 'الاختبارات المعيارية الدولية ومسارات القبول الجامعي حول العالم.' : 'Standardized college prep &amp; international university admissions worldwide.') + '</div>'
      + '  </div>'
      + '</div>';
  } else if (step === 2) {
    body.innerHTML = '<h3 style="margin:0 0 6px;font-size:1.15rem;font-weight:750">' + (ar ? 'ما هو نظامك التعليمي؟' : 'Which educational curriculum?') + '</h3>'
      + '<p style="margin:0 0 16px;font-size:.85rem;color:var(--muted)">' + (ar ? 'اختر المنهج المعتمد في مدرستك:' : 'Select the academic curriculum of your school:') + '</p>'
      + '<div class="cs-pw-options-grid">'
      + '  <div class="cs-pw-opt-btn' + (wizardState.curriculum === 'american' ? ' selected' : '') + '" onclick="selectWizardOpt(\'curriculum\', \'american\')">'
      + '    <div class="cs-pw-opt-title">' + (ar ? 'الدبلومة الأمريكية' : 'American Diploma') + '</div>'
      + '    <div class="cs-pw-opt-desc">' + (ar ? 'اختبار SAT الرقمي، مسارات AP، اختبارات ACT، واختبارات EST I و II.' : 'Digital SAT, AP Calculus/Statistics, ACT Math &amp; English, EST I &amp; II.') + '</div>'
      + '  </div>'
      + '  <div class="cs-pw-opt-btn' + (wizardState.curriculum === 'british' ? ' selected' : '') + '" onclick="selectWizardOpt(\'curriculum\', \'british\')">'
      + '    <div class="cs-pw-opt-title">' + (ar ? 'النظام البريطاني (IGCSE / A-Level)' : 'British System (IGCSE / A-Level)') + '</div>'
      + '    <div class="cs-pw-opt-desc">' + (ar ? 'كامبريدج 0580 و9709، وإدكسل الدولية 4MA1 وIAL (P1–P4، M1، S1).' : 'Cambridge 0580 &amp; 9709, Pearson Edexcel 4MA1 &amp; IAL (P1–P4, M1, S1).') + '</div>'
      + '  </div>'
      + '  <div class="cs-pw-opt-btn' + (wizardState.curriculum === 'ib' ? ' selected' : '') + '" onclick="selectWizardOpt(\'curriculum\', \'ib\')">'
      + '    <div class="cs-pw-opt-title">' + (ar ? 'البكالوريا الدولية (IB)' : 'International Baccalaureate (IB)') + '</div>'
      + '    <div class="cs-pw-opt-desc">' + (ar ? 'برنامج السنوات المتوسطة MYP والدبلوما AA/AI للمستويين القياسي والعالي.' : 'IB Middle Years (MYP) &amp; Diploma (DP AA / AI Standard &amp; Higher Level).') + '</div>'
      + '  </div>'
      + '  <div class="cs-pw-opt-btn' + (wizardState.curriculum === 'national' ? ' selected' : '') + '" onclick="selectWizardOpt(\'curriculum\', \'national\')">'
      + '    <div class="cs-pw-opt-title">' + (ar ? 'المنهج الوطني واختبارات قياس' : 'National Curriculum &amp; Qiyas') + '</div>'
      + '    <div class="cs-pw-opt-desc">' + (ar ? 'اختبارات قياس (القدرات العامة والتحصيلي والجامعيين)، والرياضيات التأسيسية.' : 'Saudi Qiyas (Qudrat, Tahsili &amp; PGAT), secondary tracks, and foundations.') + '</div>'
      + '  </div>'
      + '</div>';
  } else if (step === 3) {
    body.innerHTML = '<h3 style="margin:0 0 6px;font-size:1.15rem;font-weight:750">' + (ar ? 'ما هي مرحلتك الدراسية الحالية؟' : 'What is your current grade or stage?') + '</h3>'
      + '<p style="margin:0 0 16px;font-size:.85rem;color:var(--muted)">' + (ar ? 'سنكيّف عمق المواد وأهداف الاختبارات حسب صفك الدراسي:' : 'We will tailor subject depth and exam targets to your academic stage:') + '</p>'
      + '<div class="cs-pw-options-grid">'
      + '  <div class="cs-pw-opt-btn' + (wizardState.grade === '9-10' ? ' selected' : '') + '" onclick="selectWizardOpt(\'grade\', \'9-10\')">'
      + '    <div class="cs-pw-opt-title">' + (ar ? 'الصفان 9–10 / المرحلة التأسيسية' : 'Grade 9–10 / Year 10–11 (Foundation)') + '</div>'
      + '    <div class="cs-pw-opt-desc">' + (ar ? 'IGCSE الأساسي والموسع، الجبر 1 و2، الهندسة، وبدايات التحضير للقدرات.' : 'IGCSE Core/Extended, Algebra 1/2, Geometry, early SAT &amp; Qudrat foundations.') + '</div>'
      + '  </div>'
      + '  <div class="cs-pw-opt-btn' + (wizardState.grade === '11-12' ? ' selected' : '') + '" onclick="selectWizardOpt(\'grade\', \'11-12\')">'
      + '    <div class="cs-pw-opt-title">' + (ar ? 'الصفان 11–12 / مرحلة القبول الجامعي' : 'Grade 11–12 / Year 12–13 (Admissions)') + '</div>'
      + '    <div class="cs-pw-opt-desc">' + (ar ? 'SAT الرقمي، اختبارات AP، كامبريدج AS/A2، دبلوما IB، والقدرات والتحصيلي.' : 'Digital SAT, AP Exams, Cambridge AS/A2, IB DP, Qudrat &amp; Tahsili.') + '</div>'
      + '  </div>'
      + '  <div class="cs-pw-opt-btn' + (wizardState.grade === 'advanced' ? ' selected' : '') + '" onclick="selectWizardOpt(\'grade\', \'advanced\')">'
      + '    <div class="cs-pw-opt-title">' + (ar ? 'المسار الجامعي والأولمبياد المتقدم' : 'Advanced STEM, Olympiad &amp; Graduate') + '</div>'
      + '    <div class="cs-pw-opt-desc">' + (ar ? 'أولمبياد نسما وكاوست، قدرات الجامعيين، الجبر الخطي، التفاضل المتعدد، والمعادلات التفاضلية.' : 'NSMO/KAUST Olympiad, GMAT Focus, PGAT, Linear Algebra, Multivariable Calculus &amp; ODEs.') + '</div>'
      + '  </div>'
      + '</div>';
  } else if (step === 4) {
    var rec = getRecommendedPathway(wizardState.country, wizardState.curriculum, wizardState.grade);
    var cardsHtml = rec.tracks.map(function(tId) {
      var d = TRACK_DESCRIPTORS[tId] || { code: tId.toUpperCase(), icon: tId.toUpperCase(), name: tId, desc: ar ? 'منهج تفاعلي وبنوك أسئلة' : 'Interactive curriculum &amp; exam prep' };
      return '<div style="background:var(--paper-2);border:1px solid var(--line);border-radius:10px;padding:12px;margin-bottom:8px;display:flex;align-items:center;gap:12px">'
        + '<span class="track-code">' + d.code + '</span>'
        + '<div style="flex:1"><b style="color:var(--ink)">' + d.name + '</b><div style="font-size:.76rem;color:var(--muted)">' + d.desc + '</div></div>'
        + '</div>';
    }).join('');

    body.innerHTML = '<div style="text-align:center;margin-bottom:14px">'
      + '<h3 style="margin:4px 0;font-size:1.25rem;font-weight:800;color:var(--ink)">' + rec.title + '</h3>'
      + '<p style="margin:0;font-size:.85rem;color:var(--muted)">' + rec.note + '</p>'
      + '</div>'
      + '<div style="margin-bottom:16px">' + cardsHtml + '</div>'
      + '<button type="button" class="btn primary" onclick="saveAndApplyPathway()" style="width:100%;padding:12px;font-size:.95rem;font-weight:750;border-radius:10px">'
      + (ar ? 'حفظ وتثبيت مساري في الصفحة الرئيسية' : 'Save &amp; Pin to My Dashboard')
      + '</button>';
  }
}

window.selectWizardOpt = function(key, val) {
  wizardState[key] = val;
  renderWizardStep(wizardState.step + 1);
};

window.prevPathwayStep = function() {
  if (wizardState.step > 1) {
    renderWizardStep(wizardState.step - 1);
  }
};

window.saveAndApplyPathway = function() {
  var rec = getRecommendedPathway(wizardState.country, wizardState.curriculum, wizardState.grade);
  var saved = {
    country: wizardState.country,
    curriculum: wizardState.curriculum,
    grade: wizardState.grade,
    title: rec.title,
    note: rec.note,
    tracks: rec.tracks,
    updatedAt: Date.now()
  };
  try {
    localStorage.setItem('clipsat_user_pathway', JSON.stringify(saved));
  } catch(e) {}

  closePathwayWizard();
  renderPinnedPathwayTray();

  var tray = document.getElementById('my-pathway-tray');
  if (tray && tray.scrollIntoView) {
    tray.scrollIntoView({ behavior: 'smooth' });
  }
};

window.toggleSchoolSystemsStrip = function() {
  var nav = document.getElementById('pathway-navigator');
  if (!nav) return;
  var showing = nav.style.display === 'none';
  nav.style.display = showing ? '' : 'none';
  if (showing && nav.scrollIntoView) nav.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

function renderPinnedPathwayTray() {
  var raw = null;
  try { raw = localStorage.getItem('clipsat_user_pathway'); } catch(e) {}
  var tray = document.getElementById('my-pathway-tray');
  var nav = document.getElementById('pathway-navigator');
  if (!tray) return;

  if (!raw) {
    tray.style.display = 'none';
    if (nav) nav.style.display = '';
    return;
  }

  try {
    var data = JSON.parse(raw);
    if (!data || !data.tracks || !data.tracks.length) {
      tray.style.display = 'none';
      if (nav) nav.style.display = '';
      return;
    }

    var titleEl = document.getElementById('mptTitle');
    var ar = _isArHome();
    if (titleEl) titleEl.textContent = data.title || (ar ? 'مساري الدراسي المثبّت' : 'My Pinned Curriculum');

    var tracksContainer = document.getElementById('mptTracks');
    if (tracksContainer) {
      tracksContainer.innerHTML = data.tracks.map(function(tId) {
        var d = TRACK_DESCRIPTORS[tId] || { code: tId.toUpperCase(), icon: tId.toUpperCase(), name: tId, desc: ar ? 'منهج تفاعلي وبنوك أسئلة' : 'Interactive curriculum & exam prep' };
        var trackHref = (ar ? '/ar/' : '/') + encodeURIComponent(tId) + '/';
        var openLbl = ar ? 'افتح المسار' : 'Open Track';
        var diagLbl = ar ? 'تشخيصي' : 'Diagnostic';
        var cbtLbl = ar ? 'محاكي CBT' : 'Launch CBT';
        return '<div class="mpt-track-card">'
          + '<div class="mpt-track-top">'
          + '  <span class="mpt-track-code">' + d.code + '</span>'
          + '</div>'
          + '<h3 class="mpt-track-name">' + d.name + '</h3>'
          + '<p class="mpt-track-desc">' + d.desc + '</p>'
          + '<div class="mpt-track-actions">'
          + '  <a href="' + trackHref + '" class="mpt-act-btn primary">' + openLbl + '</a>'
          + '  <button type="button" class="mpt-act-btn" onclick="openDiagnosticTest(\'' + tId + '\')">' + diagLbl + '</button>'
          + '  <button type="button" class="mpt-act-btn" onclick="openMockExam(\'' + tId + '\', 0)">' + cbtLbl + '</button>'
          + '</div>'
          + '</div>';
      }).join('');
    }

    tray.style.display = 'block';
    if (nav) nav.style.display = 'none';
  } catch(err) {
    tray.style.display = 'none';
    if (nav) nav.style.display = '';
  }
}
