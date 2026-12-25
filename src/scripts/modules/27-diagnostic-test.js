/**
 * ClipSAT Computerized Adaptive Diagnostic (CAT) Engine  v2.0
 * ════════════════════════════════════════════════════════════════════════
 * Generates an authentic Computerized Adaptive Testing (CAT) assessment
 * drawn from bank-data/{track}.json.
 *
 * Pillar 4.4 Enhancements:
 *   - 3-tier dynamic difficulty routing (starts Medium, promotes to Hard
 *     on correct, demotes to Easy on incorrect)
 *   - Domain-balanced sampling (excludes meta-strategy domains)
 *   - Real-time adaptive level badge (Foundation, Standard, Advanced)
 *   - Scaled ability estimate (Theta/Proficiency) & projected exam score
 *   - Actionable 7-Day & 30-Day Personalized Study Schedule with direct
 *     deep-links to chapters & interactive explorers
 *   - Dual-Language (AR & EN) diagnostic report toggle for students & parents
 *   - "Export / Print Report (PDF)" & direct 1:1 WhatsApp tutoring share
 *   - Full worked solutions review
 */
(function () {
  'use strict';

  window._diagnosticLoaded = true;
  var _diagState = null;

  var DIAG_BANK_MAP = {
    'edexcel-4ma1-f': 'edexcel', 'edexcel-4ma1-h': 'edexcel', 'edexcel-4xma1': 'edexcel', 'edexcel-4mb1': 'edexcel',
    'edexcel-4pm1': 'addmath',
    'alevel-p1': 'aslevel', 'alevel-p2': 'aslevel', 'alevel-m': 'aslevel', 'alevel-s1': 'aslevel',
    'alevel-p3': 'a2level', 'alevel-s2': 'a2level',
    'ib-myp': 'ibsl', 'ib-aa-sl': 'ibsl', 'ib-ai-sl': 'ibsl',
    'ib-aa-hl': 'ibhl', 'ib-ai-hl': 'ibhl', 'ib-hl-p3': 'ibhl'
  };

  var TRACK_NAMES = {
    a2level: 'A2 Level Mathematics (AL2)', act: 'ACT Math', act2: 'ACT Math Level 1',
    act2l2: 'ACT Math Level 2', addmath: 'IGCSE Add Math (0606 / 4PM1)',
    'alevel-p1': 'A-Level Pure 1 (P1 · WMA11)', 'alevel-p2': 'A-Level Pure 2 (P2 · WMA12)',
    'alevel-p3': 'A-Level Pure 3 & 4 (P3 · WMA13/14)', 'alevel-m': 'A-Level Mechanics (M · M1/M2)',
    'alevel-s1': 'A-Level Statistics 1 (S1 · WST01)', 'alevel-s2': 'A-Level Statistics 2 (S2 · WST02)',
    gmat: 'GMAT™ Focus Quantitative Reasoning',
    gmatdi: 'GMAT™ Focus Data Insights',
    gmatvr: 'GMAT™ Focus Verbal Reasoning',
    est2phys: 'EST II Physics', est2chem: 'EST II Chemistry', est2bio: 'EST II Biology',
    act2phys: 'ACT 2 Physics', act2chem: 'ACT 2 Chemistry', act2bio: 'ACT 2 Biology',
    alg2: 'Algebra 2', algebra: 'Algebra 1', apab: 'AP Calculus AB',
    apbc: 'AP Calculus BC', appc: 'AP Precalculus', apstats: 'AP Statistics',
    apchem: 'AP Chemistry', apbio: 'AP Biology', apphys1: 'AP Physics 1', apphys2: 'AP Physics 2',
    apphyscm: 'AP Physics C: Mechanics', apphyscem: 'AP Physics C: Electricity & Magnetism', apush: 'AP U.S. History (APUSH)',
    aslevel: 'AS Level Mathematics (A.S.)', calculus: 'Calculus',
    edexcel: 'Edexcel IGCSE Math (4MA1 · 4XMA1 · 4MB1)',
    'edexcel-4ma1-f': 'Edexcel 4MA1 Foundation', 'edexcel-4ma1-h': 'Edexcel 4MA1 Higher',
    'edexcel-4xma1': 'Edexcel 4XMA1 Modular', 'edexcel-4mb1': 'Edexcel Math B (4MB1)', 'edexcel-4pm1': 'Edexcel Further Pure (4PM1)',
    est: 'EST I Math',
    est2: 'EST II Math Level 1', est2l2: 'EST II Math Level 2',
    gaten: 'English GAT & SAAT (Qiyas)', geo: 'Geometry',
    ibhl: 'IB Math HL (AA/AI)', ibsl: 'IB Math SL (AA/AI)',
    'ib-myp': 'IB MYP Mathematics (Std & Ext)', 'ib-aa-sl': 'IB DP AA SL', 'ib-ai-sl': 'IB DP AI SL',
    'ib-aa-hl': 'IB DP AA HL', 'ib-ai-hl': 'IB DP AI HL', 'ib-hl-p3': 'IB DP HL Paper 3 Investigations',
    igcse: 'IGCSE 0580 & 4MA1', igcsebio: 'Cambridge IGCSE Biology (0610)', asbio: 'Cambridge AS Biology (9700)', a2bio: 'Cambridge A2 Biology (9700)', aqao: 'GCE AQA O/GCSE Math (8300 · 9260 · 9233)', aqaas: 'GCE AQA AS Math (7356 · 9660 · 9760)', aqaa2: 'GCE AQA A2 Math (7357 · 9660 · 9760)', linalg: 'Linear Algebra',
    mathai: 'Math for AI & Data Science', mvc: 'Multivariable Calculus',
    odes: 'Differential Equations', olympiad: 'Olympiad Math (NSMO · KAUST · AMC)',
    pgat: 'Post-Graduate Qudrat (قدرات الجامعيين · PGAT)',
    pgatv: 'PGAT Verbal & Critical Reasoning',
    precalc: 'Pre-Calculus', qudrat: 'GAT Qudrat (قدرات كمي)', qudratv: 'GAT Qudrat Verbal', step: 'STEP — English Proficiency (Qiyas)', sat: 'Digital SAT Math', satrw: 'Digital SAT Reading & Writing', acter: 'ACT English & Reading', estlw: 'EST I Literacy (Reading & Writing)',
    tahsili: 'SAAT Tahsili Math (تحصيلي رياضيات)', tahphys: 'SAAT Physics (تحصيلي فيزياء)', tahchem: 'SAAT Chemistry (تحصيلي كيمياء)', tahbio: 'SAAT Biology (تحصيلي أحياء)'
  };

  var TRACK_NAMES_AR = {
    a2level: 'الرياضيات المستوى المتقدم AL2', act: 'رياضيات ACT', act2: 'رياضيات ACT المستوى الأول',
    act2l2: 'رياضيات ACT المستوى الثاني', addmath: 'الرياضيات الإضافية (0606 / 4PM1)',
    'alevel-p1': 'البحتة 1 (P1 · WMA11)', 'alevel-p2': 'البحتة 2 (P2 · WMA12)',
    'alevel-p3': 'البحتة 3 و 4 (P3 · WMA13/14)', 'alevel-m': 'الميكانيكا (M · WME01/02)',
    'alevel-s1': 'الإحصاء 1 (S1 · WST01)', 'alevel-s2': 'الإحصاء 2 (S2 · WST02)',
    gmat: 'جيمات (GMAT™ Focus) — الاستدلال الكمي',
    gmatdi: 'جيمات (GMAT™ Focus) — تحليل البيانات',
    gmatvr: 'جيمات (GMAT™ Focus) — الاستدلال اللفظي',
    est2phys: 'EST II الفيزياء التخصصي', est2chem: 'EST II الكيمياء التخصصي', est2bio: 'EST II الأحياء التخصصي',
    act2phys: 'ACT 2 الفيزياء التخصصي', act2chem: 'ACT 2 الكيمياء التخصصي', act2bio: 'ACT 2 الأحياء التخصصي',
    alg2: 'الجبر 2 (المستوى المتقدم)', algebra: 'الجبر 1 (التأسيسي)', apab: 'تفاضل وتكامل AP Calculus AB',
    apbc: 'تفاضل وتكامل AP Calculus BC', appc: 'الرياضيات التمهيدية AP Precalculus', apstats: 'الإحصاء AP Statistics',
    apchem: 'الكيمياء المتقدمة AP Chemistry', apbio: 'الأحياء المتقدمة AP Biology', apphys1: 'الفيزياء AP Physics 1',
    apphys2: 'الفيزياء AP Physics 2', apphyscm: 'فيزياء AP C: الميكانيكا', apphyscem: 'فيزياء AP C: الكهرباء والمغناطيسية', apush: 'تاريخ الولايات المتحدة AP (APUSH)',
    aslevel: 'الرياضيات المستوى التكميلي A.S.', calculus: 'حساب التفاضل والتكامل',
    edexcel: 'رياضيات إدكسل الدولية IGCSE (4MA1 · 4XMA1 · 4MB1)',
    'edexcel-4ma1-f': 'إدكسل 4MA1 التأسيسي', 'edexcel-4ma1-h': 'إدكسل 4MA1 المتقدم',
    'edexcel-4xma1': 'إدكسل 4XMA1 المعياري', 'edexcel-4mb1': 'إدكسل رياضيات B (4MB1)', 'edexcel-4pm1': 'إدكسل البحتة 4PM1',
    est: 'رياضيات EST I (مصر)',
    est2: 'رياضيات EST II المستوى الأول', est2l2: 'رياضيات EST II المستوى الثاني',
    gaten: 'القدرات والتحصيلي باللغة الإنجليزية (GAT & SAAT)', geo: 'الهندسة الإقليدية',
    ibhl: 'رياضيات البكالوريا الدولية المستوى العالي IB HL',
    ibsl: 'رياضيات البكالوريا الدولية المستوى القياسي IB SL',
    'ib-myp': 'IB MYP (عادي ومتقدم)', 'ib-aa-sl': 'التحليل والطرق AA SL', 'ib-ai-sl': 'التطبيقات والتفسير AI SL',
    'ib-aa-hl': 'التحليل والطرق AA HL', 'ib-ai-hl': 'التطبيقات والتفسير AI HL', 'ib-hl-p3': 'الورقة الثالثة HL Paper 3', igcse: 'كامبريدج IGCSE 0580', igcsebio: 'أحياء IGCSE كامبريدج (0610)', asbio: 'أحياء AS Level كامبريدج (9700)', a2bio: 'أحياء A2 Level كامبريدج (9700)', aqao: 'رياضيات AQA للمستوى العادي GCSE/IGCSE', aqaas: 'رياضيات AQA المستوى AS', aqaa2: 'رياضيات AQA المستوى A2',
    linalg: 'الجبر الخطي والمصفوفات', mathai: 'رياضيات الذكاء الاصطناعي وعلوم البيانات',
    mvc: 'حساب التفاضل والتكامل متعدد المتغيرات', odes: 'المعادلات التفاضلية',
    olympiad: 'أولمبياد الرياضيات (نسما NSMO · مسابقة كاوست KMC · AMC)',
    pgat: 'اختبار القدرات العامة للجامعيين (قياس · PGAT)',
    pgatv: 'قدرات الجامعيين — القسم اللفظي والتفكير النقدي (قياس)',
    precalc: 'الرياضيات التمهيدية والتحليلية', qudrat: 'اختبار القدرات العامة (قياس كمي)', qudratv: 'القدرات العامة — القسم اللفظي (قياس)', step: 'اختبار كفايات اللغة الإنجليزية STEP (قياس)', sat: 'السات الرقمي Digital SAT Math', satrw: 'SAT الرقمي — القراءة والكتابة', acter: 'ACT الإنجليزية والقراءة', estlw: 'EST I — القراءة والكتابة (Literacy)',
    tahsili: 'اختبار التحصيلي — الرياضيات (قياس)', tahphys: 'التحصيلي العلمي — الفيزياء (قياس)', tahchem: 'التحصيلي العلمي — الكيمياء (قياس)', tahbio: 'التحصيلي العلمي — الأحياء (قياس)'
  };

  var TRACK_CHAPTER_MAP = {
    sat: [
      { domain: /advanced|quad|poly|function|nonlinear/i, title: 'Quadratics & Nonlinear Functions', titleAr: 'الدوال غير الخطية والتربيعية', url: '/sat/?ch=sat-quad', ix: 'Parabola Explorer' },
      { domain: /\blinear\b|algebra/i, title: 'Linear Equations & Systems', titleAr: 'المعادلات الخطية وأنظمة المعادلات', url: '/sat/?ch=sat-linear', ix: 'Interactive Line Explorer' },
      { domain: /data|problem|stat|prob/i, title: 'Problem Solving & Statistics', titleAr: 'حل المشكلات والإحصاء والاحتمالات', url: '/sat/?ch=sat-data', ix: 'Data & Probability Tools' },
      { domain: /geo|trig/i, title: 'Geometry & Trigonometry', titleAr: 'الهندسة وحساب المثلثات', url: '/sat/?ch=sat-geo', ix: 'Unit Circle Explorer' }
    ],
    qudrat: [
      { domain: /جبر|algebra|arith|حساب/i, title: 'الجبر والعمليات الحسابية والأسس', titleAr: 'الجبر والعمليات الحسابية والأسس', url: '/qudrat/?ch=qud-arithmetic', ix: 'مستكشف الأسس والجذور' },
      { domain: /هندسة|geo/i, title: 'الهندسة والزوايا والأشكال الرباعية', titleAr: 'الهندسة والزوايا والأشكال الرباعية', url: '/qudrat/?ch=qud-geometry', ix: 'مستكشف الدائرة والمثلث' },
      { domain: /نسب|كسور|percent|ratio/i, title: 'النسب المئوية والتناسب والكسور', titleAr: 'النسب المئوية والتناسب والكسور', url: '/qudrat/?ch=qud-ratio', ix: 'حساب النسب السريع' },
      { domain: /إحصاء|احتمال|مقارن|stat|comp/i, title: 'الإحصاء والاحتمالات والمقارنات', titleAr: 'الإحصاء والاحتمالات والمقارنات', url: '/qudrat/?ch=qud-compare', ix: 'استراتيجيات المقارنة السريعة' }
    ],
    pgat: [
      { domain: /arithmetic|ratio|financial|pacing|estimation|work|motion/i, title: 'Arithmetic, Ratios, Rates & Mental Pacing', titleAr: 'الحساب السريع والنسب ومعدلات العمل', url: '/pgat/?ch=pgat-arithmetic-ratios', ix: 'Ratio & Mixture Explorer' },
      { domain: /algebra|exponent|inequal|surd/i, title: 'Graduate Algebra, Exponents & Identities', titleAr: 'الجبر والأسس والجذور والمتطابقات', url: '/pgat/?ch=pgat-algebra-equations', ix: 'Identity & Power Explorer' },
      { domain: /comparison|qc|مقارن/i, title: 'Graduate Quantitative Comparisons (المقارنات الكمية)', titleAr: 'المقارنات الكمية للجامعيين', url: '/pgat/?ch=pgat-quant-comparisons', ix: 'QC Boundary Explorer' },
      { domain: /geometry|spatial|cube|net/i, title: 'Geometry & 3D Spatial / Cube-Net Shapes', titleAr: 'الهندسة والتفكير المكاني وفرد المكعب', url: '/pgat/?ch=pgat-geometry-spatial', ix: '3D Spatial & Cube-Net Explorer' },
      { domain: /logic|syllogism|deduct|venn|order/i, title: 'Deductive Logic, Syllogisms & Venn Diagrams', titleAr: 'الاستدلال المنطقي والقياس وأشكال فن', url: '/pgat/?ch=pgat-logic-deduction', ix: 'Syllogism & Venn Explorer' },
      { domain: /sequence|matrix|pattern/i, title: 'Sequences, Second Differences & Matrices', titleAr: 'المتتابعات ومصفوفات الأنماط', url: '/pgat/?ch=pgat-sequences-patterns', ix: 'Sequence & Matrix Explorer' },
      { domain: /data|stat|prob|count/i, title: 'Data Interpretation, Counting & Probability', titleAr: 'تحليل البيانات والعد والاحتمالات', url: '/pgat/?ch=pgat-data-probability', ix: 'Statistical Data Explorer' }
    ],
    satrw: [
      { domain: /craft|word|struct|purpose/i, title: 'Words in Context & Structure/Purpose', titleAr: 'المفردات السياقية والبنية البلاغية', url: '/satrw/?ch=satrw-words-context', ix: 'Polarity & Purpose Explorer' },
      { domain: /info|idea|evid|inf/i, title: 'Central Ideas & Command of Evidence', titleAr: 'الفكرة المركزية والأدلة الكمية', url: '/satrw/?ch=satrw-evidence-inf', ix: 'Data Matcher Explorer' },
      { domain: /convent|bound|form|expr|trans/i, title: 'Conventions & Rhetorical Transitions', titleAr: 'حدود الجمل والصيغ والانتقالات', url: '/satrw/?ch=satrw-conventions-bounds', ix: 'Clause Legality Lab' }
    ],
    acter: [
      { domain: /convent|struct|punct|usage|prod/i, title: 'ACT English Mechanics, Conciseness & Org', titleAr: 'قواعد الإنجليزية والإيجاز والتنظيم', url: '/acter/?ch=acter-sentence-struct', ix: 'ACT Conciseness & Clause Lab' },
      { domain: /key|craft|integ|read/i, title: 'ACT Reading Comprehension & Paired Texts', titleAr: 'القراءة الاستيعابية والنصوص المزدوجة', url: '/acter/?ch=acter-key-ideas', ix: 'Paired Passage Comparator' }
    ],
    estlw: [
      { domain: /literacy i|read|evid|rhet|pair/i, title: 'EST Literacy I: Reading & Graphs', titleAr: 'EST I القراءة والثنائيات والرسوم', url: '/estlw/?ch=estlw-reading-ideas', ix: 'Coupled Evidence Solver' },
      { domain: /literacy ii|writ|expr|convent|punct/i, title: 'EST Literacy II: Expression & Punctuation', titleAr: 'EST II التعبير والقواعد والترقيم', url: '/estlw/?ch=estlw-writing-expression', ix: 'EST Punctuation Legal Lab' }
    ],
    qudratv: [
      { domain: /analog|تناظر/i, title: 'Verbal Analogies', titleAr: 'التناظر اللفظي واتجاه العلاقات', url: '/qudratv/?ch=qudv-analogies', ix: 'Analogy Bridge Explorer' },
      { domain: /completion|إكمال/i, title: 'Sentence Completion', titleAr: 'إكمال الجمل والروابط المنطقية', url: '/qudratv/?ch=qudv-completion', ix: 'Clause Polarity Explorer' },
      { domain: /context|سياقي|odd|شاذة/i, title: 'Contextual Error & Odd-One-Out', titleAr: 'الخطأ السياقي والمفردة الشاذة', url: '/qudratv/?ch=qudv-context-error', ix: 'Antonym Healing Explorer' },
      { domain: /reading|مقروء|centur|قرون|review/i, title: 'Reading Comprehension & Centuries', titleAr: 'استيعاب المقروء والقرون الهجرية', url: '/qudratv/?ch=qudv-reading-comp', ix: 'Century & Reading Scope' }
    ],
    step: [
      { domain: /reading|blueprint|strategy/i, title: 'STEP Reading Comprehension (40%)', titleAr: 'استيعاب المقروء (٤٠٪)', url: '/step/?ch=step-reading-main', ix: 'Macro-Scope & Vocab Lab' },
      { domain: /structure|grammar/i, title: 'STEP Structure & Grammar (30%)', titleAr: 'التراكيب النحوية (٣٠٪)', url: '/step/?ch=step-grammar-verbs', ix: 'Tense Timeline & Clause Stripper' },
      { domain: /listening/i, title: 'STEP Listening Comprehension (20%)', titleAr: 'فهم المسموع (٢٠٪)', url: '/step/?ch=step-listening-dialog', ix: 'Idiom Decoder & Signpost Lab' },
      { domain: /compositional|analysis|writing/i, title: 'STEP Compositional Analysis (10%)', titleAr: 'التحليل الكتابي (١٠٪)', url: '/step/?ch=step-comp-analysis', ix: 'Punctuation & Unity Lab' }
    ],
    pgatv: [
      { domain: /analog|completion|إكمال|تناظر/i, title: 'Graduate Analogies & Completion', titleAr: 'التناظر الأكاديمي وإكمال الجمل الفكرية', url: '/pgatv/?ch=pgatv-analogies', ix: 'Epistemic Bridge Explorer' },
      { domain: /context|odd|سياقي|شاذة/i, title: 'Scholarly Context Error & Outliers', titleAr: 'الخطأ السياقي البحثي والتصنيف', url: '/pgatv/?ch=pgatv-context-error', ix: 'Logic Fault Explorer' },
      { domain: /reading|مقروء|research/i, title: 'Deep Research Reading Comprehension', titleAr: 'استيعاب المقروء البحثي ونقد الدراسات', url: '/pgatv/?ch=pgatv-reading-comp', ix: 'Claim Fence Explorer' },
      { domain: /critical|نقدي|deduct|استنباط/i, title: 'Critical Reasoning & Verbal Deduction', titleAr: 'التفكير النقدي والاستنباط المنطقي', url: '/pgatv/?ch=pgatv-critical-arg', ix: 'Negation & Syllogism Lab' }
    ],
    tahsili: [
      { domain: /جبر|دوال|مصفوف|alg|func/i, title: 'الجبر والدوال والمصفوفات', titleAr: 'الجبر والدوال والمصفوفات', url: '/tahsili/?ch=tah-algebra', ix: 'محددات ونظير المصفوفات' },
      { domain: /هندسة|مثلث|geo|trig/i, title: 'الهندسة وحساب المثلثات', titleAr: 'الهندسة وحساب المثلثات', url: '/tahsili/?ch=tah-trig', ix: 'دائرة الوحدة والمتطابقات' },
      { domain: /متجه|قطوع|vector|conic/i, title: 'المتجهات والقطوع المخروطية', titleAr: 'المتجهات والقطوع المخروطية', url: '/tahsili/?ch=tah-geometry', ix: 'القطع المكافئ والناقص' },
      { domain: /تفاضل|تكامل|احتمال|calc|stat/i, title: 'التفاضل والتكامل والاحتمالات', titleAr: 'التفاضل والتكامل والاحتمالات', url: '/tahsili/?ch=tah-calc1', ix: 'قواعد الاشتقاق والتكامل' }
    ],
    tahphys: [
      { domain: /kinematic|force|newton|energy|حركة|قوى|طاقة/i, title: 'Kinematics, Forces & Energy', titleAr: 'الميكانيكا والطاقة والزخم', url: '/tahphys/?ch=tphy-kinematics', ix: 'Projectile & Spring Lab' },
      { domain: /thermo|fluid|wave|optics|حرارة|موجات/i, title: 'Fluids, Thermo, Waves & Optics', titleAr: 'الموائع والحرارة والموجات والبصريات', url: '/tahphys/?ch=tphy-waves', ix: 'Harmonic & Calorimetry Lab' },
      { domain: /electro|circuit|magnet|كهرباء|دوائر/i, title: 'Electrostatics, Circuits & Magnetism', titleAr: 'الكهرباء والمغناطيسية والدوائر', url: '/tahphys/?ch=tphy-circuits', ix: 'Ohm & Plate Voltage Lab' },
      { domain: /quantum|nuclear|حديثة|نووية/i, title: 'Quantum, Atomic & Nuclear', titleAr: 'الفيزياء الحديثة والنووية', url: '/tahphys/?ch=tphy-modern', ix: 'Half-Life Decay Explorer' }
    ],
    tahchem: [
      { domain: /atomic|bonding|vsepr|stoich|ذري|روابط|مول/i, title: 'Atomic Trends, Bonding & Mole', titleAr: 'الذرة والتهجين والحسابات الكيميائية', url: '/tahchem/?ch=tche-atomic', ix: 'Aufbau & VSEPR Explorers' },
      { domain: /gas|solution|thermo|equil|غازات|اتزان/i, title: 'Gases, Solutions & Equilibrium', titleAr: 'الغازات والمحاليل والاتزان', url: '/tahchem/?ch=tche-thermo', ix: 'Boyle & Activation Energy Lab' },
      { domain: /acid|ph|redox|electro|أحماض|أكسدة/i, title: 'Acids/pH, Titration & Redox', titleAr: 'الأحماض والأكسدة والخلايا الجلفانية', url: '/tahchem/?ch=tche-redox', ix: 'pH & Galvanic Cell Explorer' },
      { domain: /organic|biochem|عضوية/i, title: 'Organic & Biochemistry', titleAr: 'الكيمياء العضوية والحيوية', url: '/tahchem/?ch=tche-organic', ix: 'Hydrocarbon Classifier' }
    ],
    tahbio: [
      { domain: /cell|energy|mitos|meios|خلية|طاقة/i, title: 'Cells, Osmosis & Bioenergetics', titleAr: 'الخلية والنقل والانقسام والطاقة', url: '/tahbio/?ch=tbio-cells', ix: 'Osmosis & ATP Explorers' },
      { domain: /genetic|dna|protein|microb|وراثة|ميكروب/i, title: 'Genetics, DNA & Microbes', titleAr: 'الوراثة و DNA والميكروبات والتصنيف', url: '/tahbio/?ch=tbio-genetics', ix: 'Chargaff & Kingdom Lab' },
      { domain: /plant|animal|نبات|حيوان|سلوك/i, title: 'Botany, Zoology & Behavior', titleAr: 'النباتات واللافقاريات والفقاريات والسلوك', url: '/tahbio/?ch=tbio-plants', ix: 'Phytohormone & Heart Explorers' },
      { domain: /human|immun|ecolog|إنسان|بيئة/i, title: 'Human Physiology, Immunity & Ecology', titleAr: 'أجهزة الإنسان والمناعة والبيئة', url: '/tahbio/?ch=tbio-human', ix: 'Homeostasis & Pyramid Lab' }
    ],
    igcse: [
      { domain: /number/i, title: 'Number & Estimation', titleAr: 'الأعداد والحسابات', url: '/igcse/?ch=ig-number', ix: 'Fractions & Bounds' },
      { domain: /algebra|graph/i, title: 'Algebra & Graphs', titleAr: 'الجبر والتمثيل البياني', url: '/igcse/?ch=ig-algebra', ix: 'Linear & Quadratic Graphs' },
      { domain: /coordinate|trig/i, title: 'Coordinate Geometry & Trigonometry', titleAr: 'الهندسة الإحداثية والمثلثات', url: '/igcse/?ch=ig-trig', ix: 'Sine/Cosine Rules' },
      { domain: /geometry|mensuration/i, title: 'Geometry & Mensuration', titleAr: 'الهندسة والقياس والحجوم', url: '/igcse/?ch=ig-geometry', ix: 'Circle Theorems' },
      { domain: /prob|stat/i, title: 'Probability & Statistics', titleAr: 'الاحتمالات والإحصاء', url: '/igcse/?ch=ig-stats', ix: 'Ogives & Boxplots' }
    ],
    aslevel: [
      { domain: /pure\s*2|iteration|trapez|log/i, title: 'Pure Mathematics 2 (P2 / WMA12)', titleAr: 'الرياضيات البحتة 2', url: '/aslevel/as-pure2/', ix: 'Trapezium & Iteration Explorer' },
      { domain: /pure|algebra|quad|diff|integ|trig/i, title: 'Pure Mathematics 1 (P1 / WMA11)', titleAr: 'الرياضيات البحتة 1', url: '/aslevel/as-algebra/', ix: 'Calculus & Functions' },
      { domain: /mech|force|kinemat|newton|energy/i, title: 'Mechanics (Paper 4 / WME01)', titleAr: 'الميكانيكا وحركة الأجسام', url: '/aslevel/as-mechanics/', ix: 'Forces & Newton Laws' },
      { domain: /prob|stat|normal|binom|perm/i, title: 'Probability & Statistics 1 (Paper 5 / WST01)', titleAr: 'الإحصاء والاحتمالات S1', url: '/aslevel/as-normdist/', ix: 'Normal Distribution' }
    ],
    a2level: [
      { domain: /alg|func|log|exp|trig/i, title: 'Algebra, Logs & Advanced Trig (P3)', titleAr: 'الجبر واللوغاريتمات والمثلثات', url: '/a2level/a2l-functions/', ix: 'Modulus & Trig Explorer' },
      { domain: /diff|integ|calc|de|numer/i, title: 'Differentiation, Integration & DEs (P3/P4)', titleAr: 'التفاضل والتكامل والمعادلات التفاضلية', url: '/a2level/a2l-integ/', ix: 'Calculus Explorer' },
      { domain: /mech|moment|project|impulse/i, title: 'A-Level Mechanics (Paper 4 / WME02)', titleAr: 'ميكانيكا المستوى المتقدم M2', url: '/a2level/a2l-mechanics/', ix: 'Projectile Trajectory Explorer' },
      { domain: /vec|complex|stat|poisson|sampl|hypoth/i, title: 'Vectors, Complex Numbers & S2', titleAr: 'المتجهات والأعداد المركبة والإحصاء S2', url: '/a2level/a2l-complex/', ix: 'Argand Diagram Explorer' }
    ],
    calculus: [
      { domain: /limit|cont/i, title: 'Limits & Continuity', titleAr: 'النهايات والاتصال', url: '/calculus/?ch=ch-limits', ix: 'Limits & Tangent Visualizer' },
      { domain: /deriv|diff|app/i, title: 'Derivatives & Applications', titleAr: 'الاشتقاق وتطبيقاته', url: '/calculus/?ch=ch-derivatives', ix: 'Slope & Tangent Line' },
      { domain: /integ|ftc|series/i, title: 'Integrals & Fundamental Theorem', titleAr: 'التكامل والنظرية الأساسية', url: '/calculus/?ch=ch-integrals', ix: 'Riemann Sums & Area' }
    ],
    edexcel: [
      { domain: /foundation|ratio|percent|hcf|lcm|polygon/i, title: 'Foundation Core (1F / 2F)', titleAr: 'أساسيات المستوى التأسيسي (1F / 2F)', url: '/edexcel/edx-foundation-core/', ix: 'Compound Growth Explorer' },
      { domain: /number|surd|bound|set/i, title: 'Number, Surds, Bounds & Set Theory', titleAr: 'الأعداد والجذور والحدود والمجموعات', url: '/edexcel/edx-number-surds-sets/', ix: 'Bounds & Venn Explorer' },
      { domain: /algebra|quad|function|series/i, title: 'Algebra, Functions & Series', titleAr: 'الجبر والدوال والمتسلسلات', url: '/edexcel/edx-algebra-quadratics/', ix: 'Quadratic & Function Explorer' },
      { domain: /circle|trig|vector|coord/i, title: 'Geometry, Circle Theorems & Vectors', titleAr: 'الهندسة ونظريات الدائرة والمتجهات', url: '/edexcel/edx-geometry-circles/', ix: 'Circle & 3D Trig Explorer' },
      { domain: /diff|kinemat|stat|prob|hist/i, title: 'Calculus, Kinematics & Statistics', titleAr: 'التفاضل والحركة والإحصاء', url: '/edexcel/edx-calculus-kinematics/', ix: 'Kinematics & Histogram Explorer' },
      { domain: /matri|factor|remainder|4mb1/i, title: 'Matrices & Factor Theorem (4MB1)', titleAr: 'المصفوفات ونظرية العامل (4MB1)', url: '/edexcel/edx-matrices-factor-4mb1/', ix: 'Matrix Transformation Explorer' }
    ],
    gaten: [
      { domain: /arithmetic|ratio|percent|work|motion/i, title: 'GAT Arithmetic, Ratios & Speed Shortcuts', titleAr: 'الحساب والنسب والسرعة (GAT)', url: '/gaten/?ch=ge-arithmetic-shortcuts', ix: 'Speed & Ratio Explorer' },
      { domain: /comparison|geometry|data|average/i, title: 'GAT Comparisons, Geometry & Data', titleAr: 'المقارنات الكمية والهندسة والبيانات', url: '/gaten/?ch=ge-quant-comparisons', ix: 'QC & Shaded Area Explorer' },
      { domain: /logic|matrix|complex|function|seq|log/i, title: 'SAAT Algebra, Matrices & Functions', titleAr: 'الجبر والمصفوفات والدوال (SAAT)', url: '/gaten/?ch=ge-saat-algebra-matrices', ix: 'Matrix & Function Explorer' },
      { domain: /trig|conic|vector|calc|limit|deriv|integ/i, title: 'SAAT Trig, Conics & Calculus', titleAr: 'المثلثات والقطوع والتفاضل والتكامل (SAAT)', url: '/gaten/?ch=ge-saat-calculus', ix: 'Conics & Calculus Explorer' }
    ],
    olympiad: [
      { domain: /nsmo|mawhiba|lte|screening/i, title: 'NSMO of KSA (Mawhiba Stages 1–3)', titleAr: 'الأولمبياد الوطني نسما (موهبة 1–3)', url: '/olympiad/?ch=ol-nsmo-stage1-2', ix: 'NSMO Pacing & LTE Lab' },
      { domain: /kaust|kmc|relay|academy/i, title: 'KAUST Mathematics Competition (KMC)', titleAr: 'مسابقة كاوست للرياضيات وأكاديمية كاوست', url: '/olympiad/?ch=ol-kaust-kmc-qualifier', ix: 'KAUST Roots & Relay Simulator' },
      { domain: /algebra|vieta|inequal|diophant|modular|prime/i, title: 'Olympiad Algebra & Number Theory', titleAr: 'جبر الأولمبياد ونظرية الأعداد', url: '/olympiad/?ch=ol-algebraic-techniques', ix: 'Vieta & Modular Explorer' },
      { domain: /count|pigeon|recurrence|prob|invariant|game/i, title: 'Combinatorics, Recurrences & Invariants', titleAr: 'التوافيق والعلاقات التكرارية والثوابت', url: '/olympiad/?ch=ol-combinatorics-counting', ix: 'Stars & Bars / Nim Lab' },
      { domain: /circle|power|triangle|ceva|menelaus|stewart/i, title: 'Olympiad Circle & Triangle Geometry', titleAr: 'هندسة الدوائر والمثلثات الأولمبية', url: '/olympiad/?ch=ol-euclidean-circles', ix: 'Power of a Point & Ceva Lab' }
    ],
    addmath: [
      { domain: /func|quad|poly|binomial|log|exp/i, title: 'Functions, Quadratics, Polynomials & Logs', titleAr: 'الدوال والتربيعيات واللوغاريتمات', url: '/addmath/?ch=am-functions-quadratics', ix: 'Composite & Log Explorer' },
      { domain: /trig|circular|perm|comb|vector/i, title: 'Circular Measure, Trig, Combinatorics & Vectors', titleAr: 'القياس الدائري والمثلثات والمتجهات', url: '/addmath/?ch=am-trigonometry-circular', ix: 'Radian & Vector Explorer' },
      { domain: /diff|integ|kinemat|rate/i, title: 'Calculus & Kinematics (0606 / 4PM1)', titleAr: 'التفاضل والتكامل والديناميكا', url: '/addmath/?ch=am-differentiation-rates', ix: 'Kinematics Explorer' }
    ],
    mathai: [
      { domain: /vector|norm|embed|matrix|transform/i, title: 'Vectors, Embeddings & Matrix Transformations', titleAr: 'المتجهات والتضمينات والمصفوفات', url: '/mathai/?ch=ai-vectors-embeddings', ix: 'Cosine Similarity Explorer' },
      { domain: /gradient|optim|loss|regress/i, title: 'Gradient Descent & Regression Models', titleAr: 'الانحدار التدريجي ونماذج الانحدار', url: '/mathai/?ch=ai-gradient-descent', ix: 'Loss Landscape Explorer' },
      { domain: /prob|bayes|dist|mle|pca|eigen/i, title: 'Bayesian Probability, Distributions & PCA', titleAr: 'احتمالات بايز والتوزيعات وتحليل المكونات', url: '/mathai/?ch=ai-pca-dimensionality', ix: 'PCA Projection Explorer' }
    ],
    act: [
      { domain: /pre|elem|inter|algebra|function/i, title: 'ACT Algebra & Functions', titleAr: 'الجبر والدوال في اختبار ACT', url: '/act/?ch=act-algebra', ix: 'Algebra Explorer' },
      { domain: /coord|plane|geo|trig/i, title: 'ACT Geometry & Trigonometry', titleAr: 'الهندسة والمثلثات في اختبار ACT', url: '/act/?ch=act-planegeo', ix: 'Geometry Explorer' },
      { domain: /stat|prob|num|matrix|complex/i, title: 'ACT Statistics, Matrices & Number', titleAr: 'الإحصاء والمصفوفات والأعداد', url: '/act/?ch=act-stats', ix: 'Probability Explorer' }
    ],
    act2: [
      { domain: /alg|func|poly|rat|exp|log/i, title: 'ACT Subject Test 1 — Algebra & Functions', titleAr: 'الجبر والدوال (ACT 2 L1)', url: '/act2/', ix: 'Function Explorer' },
      { domain: /geo|trig|conic|seq|lim|stat/i, title: 'ACT Subject Test 1 — Geometry, Trig & Precalc', titleAr: 'الهندسة والمثلثات (ACT 2 L1)', url: '/act2/', ix: 'Trig & Conic Explorer' }
    ],
    act2l2: [
      { domain: /complex|matrix|vector|seq/i, title: 'ACT Subject Test 2 — Complex, Matrices & Vectors', titleAr: 'الأعداد المركبة والمصفوفات والمتجهات', url: '/act2l2/', ix: 'Matrix & Vector Explorer' },
      { domain: /func|trig|polar|conic|limit/i, title: 'ACT Subject Test 2 — Advanced Functions, Polar & Limits', titleAr: 'الدوال المتقدمة والإحداثيات القطبية والنهايات', url: '/act2l2/', ix: 'Polar & Limit Explorer' }
    ],
    gmat: [
      { domain: /number|ratio|percent|rate|algebra|exponent|ineq|func|seq|word|prob|stat|comb/i, title: 'GMAT™ Focus — Quantitative Reasoning (No Calculator)', titleAr: 'جيمات — الاستدلال الكمي (بدون حاسبة)', url: '/gmat/', ix: 'GMAT Quantitative Explorer' }
    ],
    gmatdi: [
      { domain: /ds|suffic|algebra|number|word|stat/i, title: 'GMAT™ Focus DI — Data Sufficiency', titleAr: 'جيمات تحليل البيانات — كفاية المعطيات', url: '/gmatdi/', ix: 'DS Determinant & Filter Lab' },
      { domain: /table|graph|two-part|multi-source/i, title: 'GMAT™ Focus DI — Tables, Graphics, Two-Part & MSR', titleAr: 'جيمات تحليل البيانات — الجداول والرسوم والتحليل الثنائي', url: '/gmatdi/', ix: 'Data Insights Simulator' }
    ],
    gmatvr: [
      { domain: /cr|boldface|assum|streng|weak|paradox|flaw/i, title: 'GMAT™ Focus VR — Critical Reasoning Arguments', titleAr: 'جيمات اللفظي — التفكير النقدي والافتراضات', url: '/gmatvr/', ix: 'CR Negation & Causal Lab' },
      { domain: /rc|main|infer|evid|science|business/i, title: 'GMAT™ Focus VR — Reading Comprehension Passages', titleAr: 'جيمات اللفظي — استيعاب المقروء والأدلة', url: '/gmatvr/', ix: 'RC Scope & Inference Lab' }
    ],
    est2phys: [
      { domain: /kinemat|dynam|energy|moment|thermal|fluid/i, title: 'EST II Physics — Mechanics & Thermal Physics', titleAr: 'EST II الفيزياء — الميكانيكا والحرارة', url: '/est2phys/', ix: 'Projectile & Carnot Lab' },
      { domain: /wave|optic|elect|magnet|modern|nuclear/i, title: 'EST II Physics — Waves, EM & Quantum', titleAr: 'EST II الفيزياء — الموجات والكهرباء والحديثة', url: '/est2phys/', ix: 'Optics & Photoelectric Lab' }
    ],
    est2chem: [
      { domain: /atom|bond|stoich|gas|solution|thermo|kin/i, title: 'EST II Chemistry — Structure, Stoichiometry & Energetics', titleAr: 'EST II الكيمياء — الذرة والروابط والمول والغازات', url: '/est2chem/', ix: 'VSEPR & Kinetics Explorer' },
      { domain: /equil|acid|redox|electro|organic/i, title: 'EST II Chemistry — Equilibrium, pH, Redox & Organic', titleAr: 'EST II الكيمياء — الاتزان والأحماض والأكسدة والعضوية', url: '/est2chem/', ix: 'Titration & Cell Explorer' }
    ],
    est2bio: [
      { domain: /cell|biochem|energ|enz|genet|dna|biotech/i, title: 'EST II Biology — Cell Energetics, Genetics & Biotech', titleAr: 'EST II الأحياء — الخلية والوراثة والتقانة', url: '/est2bio/', ix: 'Water Potential & PCR Lab' },
      { domain: /evol|physiol|plant|ecol|behav/i, title: 'EST II Biology — Evolution, Physiology, Botany & Ecology', titleAr: 'EST II الأحياء — التطور والوظائف والنبات والبيئة', url: '/est2bio/', ix: 'Hardy-Weinberg & Logistic Lab' }
    ],
    act2phys: [
      { domain: /kinemat|force|rotat|osc|wave|optic/i, title: 'ACT 2 Physics — Session 1: Mechanics, SHM & Optics', titleAr: 'ACT 2 الفيزياء — الجلسة ١: الميكانيكا والموجات', url: '/act2phys/', ix: 'SHM & Malus Lab' },
      { domain: /elect|magnet|thermo|quant|atom/i, title: 'ACT 2 Physics — Session 2: EM, Heat & Nuclear', titleAr: 'ACT 2 الفيزياء — الجلسة ٢: الكهرومغناطيسية والنووية', url: '/act2phys/', ix: 'RC & Cyclotron Lab' }
    ],
    act2chem: [
      { domain: /matter|atom|bond|stoich|gas|solution/i, title: 'ACT 2 Chemistry — Session 1: Matter, Bonding & Gases', titleAr: 'ACT 2 الكيمياء — الجلسة ١: المادة والروابط والغازات', url: '/act2chem/', ix: 'Gas & Dilution Lab' },
      { domain: /energ|equil|acid|redox|organic|lab/i, title: 'ACT 2 Chemistry — Session 2: Kinetics, Equilibrium & Redox', titleAr: 'ACT 2 الكيمياء — الجلسة ٢: الحركية والاتزان والأكسدة', url: '/act2chem/', ix: 'pH & Faraday Explorer' }
    ],
    act2bio: [
      { domain: /biochem|respir|photo|mendel|gene|dna/i, title: 'ACT 2 Biology — Session 1: Biochemistry, Energetics & Genetics', titleAr: 'ACT 2 الأحياء — الجلسة ١: الكيمياء الحيوية والوراثة', url: '/act2bio/', ix: 'Enzyme & Gel Explorer' },
      { domain: /select|tax|hom|system|botany|eco/i, title: 'ACT 2 Biology — Session 2: Evolution, Systems, Botany & Ecology', titleAr: 'ACT 2 الأحياء — الجلسة ٢: التطور والوظائف والبيئة', url: '/act2bio/', ix: 'MAP & Rule of 70 Lab' }
    ],
    est: [
      { domain: /linear|algebra|system|ineq/i, title: 'EST I — Heart of Algebra & Linear Systems', titleAr: 'الجبر والمعادلات الخطية (EST I)', url: '/est/', ix: 'Linear Explorer' },
      { domain: /quad|poly|func|exp|data|geo|trig/i, title: 'EST I — Advanced Math, Data & Geometry', titleAr: 'الرياضيات المتقدمة والبيانات والهندسة (EST I)', url: '/est/', ix: 'Parabola & Data Explorer' }
    ],
    est2: [
      { domain: /alg|func|coord|seq/i, title: 'EST II Level 1 — Algebra, Functions & Coordinate Geometry', titleAr: 'الجبر والدوال والهندسة الإحداثية (EST 2 L1)', url: '/est2/', ix: 'Coordinate Explorer' },
      { domain: /geo|trig|stat|prob/i, title: 'EST II Level 1 — Geometry, Trig & Statistics', titleAr: 'الهندسة والمثلثات والإحصاء (EST 2 L1)', url: '/est2/', ix: 'Trig Explorer' }
    ],
    est2l2: [
      { domain: /complex|matrix|vector|seq|alg|func/i, title: 'EST II Level 2 — Complex Numbers, Vectors & Functions', titleAr: 'الأعداد المركبة والمتجهات والدوال (EST 2 L2)', url: '/est2l2/', ix: 'Vector Explorer' },
      { domain: /trig|conic|calc|deriv|integ|stat/i, title: 'EST II Level 2 — Trig, Conics, Calculus & Probability', titleAr: 'المثلثات والقطوع والتفاضل والاحتمالات (EST 2 L2)', url: '/est2l2/', ix: 'Calculus Explorer' }
    ],
    apab: [
      { domain: /limit|deriv|diff|rate|opt/i, title: 'AP Calculus AB — Limits & Differential Calculus', titleAr: 'النهايات وحساب التفاضل (AP AB)', url: '/apab/', ix: 'Derivative Explorer' },
      { domain: /integ|ftc|de|area|vol/i, title: 'AP Calculus AB — Integrals, DEs & Volumes', titleAr: 'التكامل والمعادلات التفاضلية والحجوم (AP AB)', url: '/apab/', ix: 'Riemann & Volume Explorer' }
    ],
    apbc: [
      { domain: /limit|deriv|integ|de/i, title: 'AP Calculus BC — Core AB & Advanced Integration', titleAr: 'التفاضل والتكامل المتقدم (AP BC)', url: '/apbc/', ix: 'Integration Explorer' },
      { domain: /param|polar|vector|series|taylor/i, title: 'AP Calculus BC — Parametric, Polar & Infinite Series', titleAr: 'المنحنيات القطبية ومتسلسلات تايلور (AP BC)', url: '/apbc/', ix: 'Taylor & Polar Explorer' }
    ],
    appc: [
      { domain: /poly|rat|exp|log/i, title: 'AP Precalculus — Polynomial, Rational, Exp & Log', titleAr: 'كثيرات الحدود والدوال الأسية واللوغاريتمية', url: '/appc/', ix: 'Function Explorer' },
      { domain: /trig|sin|polar|param|vector|matrix/i, title: 'AP Precalculus — Trig, Polar, Vectors & Matrices', titleAr: 'الدوال المثلثية والقطبية والمصفوفات', url: '/appc/', ix: 'Sinusoidal & Polar Explorer' }
    ],
    apstats: [
      { domain: /explor|data|sampl|exper|prob|dist/i, title: 'AP Statistics — Exploring Data, Sampling & Probability', titleAr: 'استكشاف البيانات والمعاينة والاحتمالات', url: '/apstats/', ix: 'Distribution Explorer' },
      { domain: /infer|conf|hypoth|chi|regress/i, title: 'AP Statistics — Statistical Inference & Regression', titleAr: 'الاستدلال الإحصائي واختبارات الفرضيات', url: '/apstats/', ix: 'Inference Explorer' }
    ],
    apchem: [
      { domain: /atom|bond|imf|gas|stoich|react/i, title: 'AP Chemistry — Atomic PES, Bonding, IMFs & Reactions', titleAr: 'البنية الذرية والروابط والتفاعلات (AP Chem)', url: '/apchem/', ix: 'PES & VSEPR Labs' },
      { domain: /kinet|thermo|equil|acid|base|electro/i, title: 'AP Chemistry — Kinetics, Equilibrium, Buffers & Electrochem', titleAr: 'الحركية والاتزان والأحماض والكهروكيمياء (AP Chem)', url: '/apchem/', ix: 'Titration & Gibbs Labs' }
    ],
    apbio: [
      { domain: /chem|cell|energ|signal|cycle/i, title: 'AP Biology — Biochemistry, Water Potential & Energetics', titleAr: 'الكيمياء الحيوية والخلية والطاقة (AP Bio)', url: '/apbio/', ix: 'Osmosis & Enzyme Labs' },
      { domain: /hered|gene|select|evol|ecol/i, title: 'AP Biology — Heredity, Gene Regulation, Evolution & Ecology', titleAr: 'الوراثة والتعبير الجيني والتطور والبيئة (AP Bio)', url: '/apbio/', ix: 'Hardy-Weinberg & Logistic Labs' }
    ],
    apush: [
      { domain: /period\s*[1-5]|indigenous|colonial|revolution|constit|market|reform|civil war|reconst/i, title: 'AP U.S. History — Periods 1–5 (1491–1877)', titleAr: 'تاريخ الولايات المتحدة AP — الفترات 1–5 (1491–1877)', url: '/apush/', ix: 'Colonial, Constitutional & Civil War Labs' },
      { domain: /period\s*[6-9]|gilded|industr|progress|depress|world war|cold war|civil right|conserv|global/i, title: 'AP U.S. History — Periods 6–9 (1865–Present)', titleAr: 'تاريخ الولايات المتحدة AP — الفترات 6–9 (1865–الحاضر)', url: '/apush/', ix: 'Gilded Age, New Deal & Cold War Labs' }
    ],
    igcsebio: [
      { domain: /cell|molec|enzym|plant|human/i, title: 'Cambridge 0610 — Cells, Enzymes, Plants & Human Systems', titleAr: 'الخلية والإنزيمات والنبات والإنسان (كامبريدج 0610)', url: '/igcsebio/', ix: 'Magnification & Enzyme Labs' },
      { domain: /circ|resp|excret|coord|reprod|dna|ecol/i, title: 'Cambridge 0610 — Circulation, Coordination, Genetics & Ecology', titleAr: 'الدوران والتنسيق والوراثة والبيئة (كامبريدج 0610)', url: '/igcsebio/', ix: 'Cardiac & Ecology Labs' }
    ],
    asbio: [
      { domain: /cell|micro|molec|enzym|membr/i, title: 'Cambridge 9700 AS — Microscopy, Biomolecules, Enzymes & Membranes', titleAr: 'المجهر الإلكتروني والجزيئات والإنزيمات والأغشية (AS 9700)', url: '/asbio/', ix: 'TEM & Water Potential Labs' },
      { domain: /mito|nucleic|dna|transp|immun|diseas/i, title: 'Cambridge 9700 AS — Mitosis, DNA, Transport & Immunity', titleAr: 'الانقسام و DNA والنقل والمناعة (AS 9700)', url: '/asbio/', ix: 'Bohr & Immunity Labs' }
    ],
    a2bio: [
      { domain: /respir|photo|homeo|kidney|nerv|synap/i, title: 'Cambridge 9700 A2 — Respiration, Photosynthesis, Kidney & Synapses', titleAr: 'التنفس والبناء الضوئي والكلية والأعصاب (A2 9700)', url: '/a2bio/', ix: 'RQ & Nephron Labs' },
      { domain: /inherit|select|hardy|class|biodiv|genet|crispr/i, title: 'Cambridge 9700 A2 — Genetics, Hardy-Weinberg, Biodiversity & CRISPR', titleAr: 'الوراثة وهاردي-واينبرغ والتنوع وتقنيات CRISPR (A2 9700)', url: '/a2bio/', ix: 'Hardy-Weinberg & Lincoln Labs' }
    ],
    aqao: [
      { domain: /number|surd|bound|algebra|ratio|function/i, title: 'AQA GCSE/IGCSE — Number, Surds, Algebra, Proportion & Functions', titleAr: 'الأعداد والجذور والجبر والتناسب والدوال (AQA O/GCSE)', url: '/aqao/', ix: 'Surds & 9-Family Functions Labs' },
      { domain: /geom|circle|trig|vector|matri|calc|prob|stat/i, title: 'AQA GCSE/IGCSE — Geometry, Trig, Matrices, Intro Calculus & Stats', titleAr: 'الهندسة والمثلثات والمصفوفات والتفاضل والإحصاء (AQA O/GCSE)', url: '/aqao/', ix: 'Circle, Matrix & Histogram Labs' }
    ],
    aqaas: [
      { domain: /proof|quad|poly|coord|binom|trig|exp|log/i, title: 'AQA AS — Pure Algebra, Graphs, Circles, Binomial, Trig & Logs', titleAr: 'البحتة والجبر والمنحنيات وذات الحدين والمثلثات واللوغاريتمات (AS)', url: '/aqaas/', ix: '9-Family Functions & Circle Labs' },
      { domain: /calc|diff|int|stat|mech/i, title: 'AQA AS — Differentiation, Integration, Statistics & Mechanics', titleAr: 'التفاضل والتكامل والإحصاء والميكانيكا للمستوى AS', url: '/aqaas/', ix: 'Calculus & SUVAT Labs' }
    ],
    aqaa2: [
      { domain: /partial|func|param|series|trig|diff/i, title: 'AQA A2 — Partial Fractions, Parametrics, Series, Trig & Differentiation', titleAr: 'الكسور الجزئية والبارامترية والمثلثات والاشتقاق المتقدم (A2)', url: '/aqaa2/', ix: '9-Family Functions & Harmonic Labs' },
      { domain: /int|ode|vector|prob|stat|mech|dynam/i, title: 'AQA A2 — Integration, ODEs, 3D Vectors, Inference & Mechanics', titleAr: 'التكامل والمعادلات التفاضلية والمتجهات والاستدلال والميكانيكا (A2)', url: '/aqaa2/', ix: 'Normal & Projectile Labs' }
    ],
    apphys1: [
      { domain: /kinem|force|dynam|work|energ|moment/i, title: 'AP Physics 1 — Kinematics, Dynamics, Energy & Momentum', titleAr: 'الحركة والقوى والطاقة والزخم (AP Phys 1)', url: '/apphys1/', ix: 'Mechanics & Collision Labs' },
      { domain: /torq|rot|oscil|shm|fluid/i, title: 'AP Physics 1 — Rotation, SHM & Unit 8 Fluids', titleAr: 'الدوران والتذبذبات ووحدة الموائع (AP Phys 1)', url: '/apphys1/', ix: 'Torque & Venturi Labs' }
    ],
    apphys2: [
      { domain: /thermo|electr|circuit|mag|induct/i, title: 'AP Physics 2 — Thermodynamics, Electrostatics, Circuits & Induction', titleAr: 'الحرارة والكهرباء والدوائر والحث (AP Phys 2)', url: '/apphys2/', ix: 'PV & RC Circuit Labs' },
      { domain: /opt|wave|modern|quant|exp|lab/i, title: 'AP Physics 2 — Optics, Waves, Modern Physics & Linearization', titleAr: 'البصريات والموجات والفيزياء الحديثة (AP Phys 2)', url: '/apphys2/', ix: 'Double-Slit & Photoelectric Labs' }
    ],
    apphyscm: [
      { domain: /kinem|force|drag|work|poten|moment/i, title: 'AP Physics C: Mech — Calculus Kinematics, Drag ODEs & Potential Wells', titleAr: 'الحركة التفاضلية ومعادلات المقاومة وبئر الجهد (AP C Mech)', url: '/apphyscm/', ix: 'Calculus Drag & Well Labs' },
      { domain: /torq|rot|roll|oscil|grav|orbit/i, title: 'AP Physics C: Mech — Integral Inertia, Rolling, Pendulums & Orbits', titleAr: 'تكامل القصور والدوران والبندول والمدارات (AP C Mech)', url: '/apphyscm/', ix: 'Inertia & Orbital Labs' }
    ],
    apphyscem: [
      { domain: /charge|gauss|poten|conduct|capac|diel/i, title: 'AP Physics C: E&M — Continuous Charge, Gauss, Conductors & Dielectrics', titleAr: 'غاوس والموصلات والعوازل (AP C E&M)', url: '/apphyscem/', ix: 'Gauss & Dielectric Labs' },
      { domain: /circuit|rc|mag|biot|amper|farad|rl|lc|maxwell/i, title: 'AP Physics C: E&M — RC/RL/LC ODEs, Ampère, Faraday & Maxwell', titleAr: 'معادلات RC/RL/LC وأمبير وفاراداي وماكسويل (AP C E&M)', url: '/apphyscem/', ix: 'Ampère & LC Tank Labs' }
    ],
    ibsl: [
      { domain: /number|alg|func|trig/i, title: 'IB Math SL — Number, Functions & Trigonometry', titleAr: 'الأعداد والدوال وحساب المثلثات (IB SL)', url: '/ibsl/', ix: 'Functions & Trig Explorer' },
      { domain: /stat|prob|calc|deriv|integ/i, title: 'IB Math SL — Statistics, Probability & Calculus', titleAr: 'الإحصاء والاحتمالات والتفاضل والتكامل (IB SL)', url: '/ibsl/', ix: 'Calculus & Normal Explorer' }
    ],
    ibhl: [
      { domain: /alg|complex|proof|func|trig|vector/i, title: 'IB Math HL — Complex Numbers, Proof & 3D Vectors', titleAr: 'الأعداد المركبة والبرهان والمتجهات (IB HL)', url: '/ibhl/', ix: '3D Vector & Complex Explorer' },
      { domain: /stat|prob|bayes|calc|de|maclaurin/i, title: 'IB Math HL — Advanced Calculus, DEs & Distributions', titleAr: 'التفاضل والتكامل المتقدم ومتسلسلات ماكلورين (IB HL)', url: '/ibhl/', ix: 'Maclaurin & DE Explorer' }
    ],
    algebra: [
      { domain: /linear|ineq|system|func/i, title: 'Algebra 1 — Linear Equations, Systems & Functions', titleAr: 'المعادلات الخطية والأنظمة والدوال', url: '/algebra/', ix: 'Linear Explorer' },
      { domain: /exp|poly|quad|radical|data/i, title: 'Algebra 1 — Exponents, Polynomials & Quadratics', titleAr: 'الأسس وكثيرات الحدود والمعادلات التربيعية', url: '/algebra/', ix: 'Parabola Explorer' }
    ],
    geo: [
      { domain: /angle|parallel|triang|congru|simil/i, title: 'Geometry — Proof, Triangles, Congruence & Similarity', titleAr: 'البرهان والمثلثات والتطابق والتشابه', url: '/geo/', ix: 'Triangle Explorer' },
      { domain: /trig|circle|coord|area|vol/i, title: 'Geometry — Right-Triangle Trig, Circles & 3D Solids', titleAr: 'حساب المثلثات والدوائر والمجسمات', url: '/geo/', ix: 'Circle & Volume Explorer' }
    ],
    alg2: [
      { domain: /func|quad|complex|poly|rat/i, title: 'Algebra 2 — Quadratics, Complex, Polynomials & Rationals', titleAr: 'التربيعيات والأعداد المركبة وكثيرات الحدود', url: '/alg2/', ix: 'Polynomial Explorer' },
      { domain: /exp|log|radical|seq|conic|trig/i, title: 'Algebra 2 — Exponentials, Logs, Series & Conics', titleAr: 'الدوال الأسية واللوغاريتمية والقطوع', url: '/alg2/', ix: 'Conics & Log Explorer' }
    ],
    precalc: [
      { domain: /func|trig|ident|analytic/i, title: 'Pre-Calculus — Functions & Analytical Trigonometry', titleAr: 'الدوال وحساب المثلثات التحليلي', url: '/precalc/', ix: 'Unit Circle Explorer' },
      { domain: /vector|polar|param|conic|matrix|seq|limit/i, title: 'Pre-Calculus — Vectors, Polar, Conics & Limits', titleAr: 'المتجهات والإحداثيات القطبية والقطوع والنهايات', url: '/precalc/', ix: 'Polar & Conics Explorer' }
    ],
    linalg: [
      { domain: /vector|system|matrix|det|subspace/i, title: 'Linear Algebra — Systems, Matrices, Determinants & Subspaces', titleAr: 'الأنظمة الخطية والمصفوفات والفضاءات المتجهة', url: '/linalg/', ix: 'Matrix Transformation Explorer' },
      { domain: /transform|eigen|orthog|svd|symm/i, title: 'Linear Algebra — Eigenvalues, Orthogonality & SVD', titleAr: 'القيم الذاتية والتعامد وتحليل القيم المفردة', url: '/linalg/', ix: 'Eigenvector Explorer' }
    ],
    mvc: [
      { domain: /vector|curve|partial|grad|opt/i, title: 'Multivariable Calculus — 3D Vectors, Partial Derivatives & Gradients', titleAr: 'المتجهات ثلاثية الأبعاد والمشتقات الجزئية والتدرج', url: '/mvc/', ix: 'Gradient Explorer' },
      { domain: /double|triple|integ|line|green|stokes|div/i, title: 'Multivariable Calculus — Multiple Integrals & Vector Fields', titleAr: 'التكاملات المتعددة وحساب المتجهات', url: '/mvc/', ix: 'Vector Field Explorer' }
    ],
    odes: [
      { domain: /first|separ|linear|exact|second/i, title: 'Differential Equations — First & Second Order ODEs', titleAr: 'المعادلات التفاضلية من الرتبة الأولى والثانية', url: '/odes/', ix: 'Slope Field Explorer' },
      { domain: /laplace|system|phase|series|bvp|fourier/i, title: 'Differential Equations — Laplace, Systems & Series', titleAr: 'تحويل لابلاس والأنظمة الخطية ومتسلسلات فورييه', url: '/odes/', ix: 'Phase Portrait Explorer' }
    ]
  };

  function escT(s) {
    return s ? String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') : '';
  }

  function parseAnswerIndex(q) {
    if (typeof q.answer === 'number') return q.answer;
    if (typeof q.answer === 'string') {
      var trimmed = q.answer.trim().toUpperCase();
      if (/^[A-D]$/.test(trimmed)) return trimmed.charCodeAt(0) - 65;
      if (q.choices && q.choices.length) {
        for (var i = 0; i < q.choices.length; i++) {
          if (String(q.choices[i]).trim() === q.answer.trim()) return i;
        }
      }
    }
    return 0;
  }

  function getOrCreateModal() {
    var overlay = document.getElementById('cs-diagnostic-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'cs-diagnostic-overlay';
      overlay.className = 'cs-diag-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Diagnostic Assessment');
      document.body.appendChild(overlay);
    }
    return overlay;
  }

  var SKIP_DIAG_DOMAINS = /test format|strategy|overview|exam format/i;

  function normalizeDiff(q) {
    var d = (q.difficulty || q.level || '').toLowerCase();
    if (d === 'easy' || d === 'foundation' || d === 'basic' || d === '1') return 'easy';
    if (d === 'hard' || d === 'advanced' || d === '3') return 'hard';
    return 'medium';
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var j = a.length - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1));
      var temp = a[j]; a[j] = a[k]; a[k] = temp;
    }
    return a;
  }

  function _autoMath(s) {
    if (window.CSAutoMath) return window.CSAutoMath(s);
    if (!s && s !== 0) return '';
    s = String(s).trim();
    if (s.indexOf('\\(') !== -1 || s.indexOf('\\[') !== -1 || s.indexOf('$$') !== -1) return s;
    if (s.startsWith('$') && s.endsWith('$') && s.length > 2) return '\\(' + s.slice(1, -1).trim() + '\\)';
    if (/<[a-z/][\s\S]*>/i.test(s) || /[\u0600-\u06FF]/.test(s)) return s;
    if (s.indexOf('\\') !== -1) return '\\(' + s + '\\)';
    if (/[\^_{}±≤≥≠≈√πθ∞×÷·°]/.test(s) && !/[^\\]%|^%/.test(s)) return '\\(' + s + '\\)';
    if (/^[-+]?\d+(?:\.\d+)?%?$/.test(s)) return '\\(' + s + '\\)';
    var fracMatch = /^([-+]?)\s*([0-9a-zA-Z]+)\s*\/\s*([0-9a-zA-Z]+)$/.exec(s);
    if (fracMatch) return '\\(' + (fracMatch[1] || '') + '\\frac{' + fracMatch[2] + '}{' + fracMatch[3] + '}\\)';
    if (/^\(\s*[-+]?[0-9a-zA-Z.]+\s*,\s*[-+]?[0-9a-zA-Z.]+\s*\)$/.test(s)) return '\\(' + s + '\\)';
    if (/^[(\[]\s*[-+]?[0-9a-zA-Z.]+\s*,\s*[-+]?[0-9a-zA-Z.]+\s*[)\]]$/.test(s)) return '\\(' + s + '\\)';
    if (/^[-+]?\d*[a-zA-Z]$/.test(s)) return '\\(' + s + '\\)';
    var mathFns = { sin: 1, cos: 1, tan: 1, sec: 1, csc: 1, cot: 1, log: 1, ln: 1, lim: 1, exp: 1, det: 1, deg: 1, rad: 1 };
    var words = s.match(/[a-zA-Z]{2,}/g) || [];
    if (words.some(function (w) { return !mathFns[w.toLowerCase()]; })) {
      if (/^[a-zA-Z](?:\([a-zA-Z0-9]+\))?\s*(=|<|>|<=|>=)\s*[-+]?[0-9a-zA-Z]/.test(s) && !/[^\\]%|^%/.test(s)) {
        return '\\(' + s.replace(/\b(or|and)\b/g, '\\text{ $1 }') + '\\)';
      }
      return s;
    }
    if (/[-+*/=<>|()]/.test(s) && /^[-+*/=<>()0-9a-zA-Z.,\s|]+$/.test(s)) return '\\(' + s + '\\)';
    return s;
  }

  function formatMath(s) {
    if (!s && s !== 0) return '';
    s = String(s);
    s = s.replace(/\$\$([\s\S]+?)\$\$/g, '\\[$1\\]');
    s = s.replace(/\\\$/g, '\uE000');
    s = s.replace(/\$(?!\s)([^$\n]+?)(?<!\s)\$/g, function (m, inner) {
      if (/^\d[\d,]*(?:\.\d+)?(?:$|\s*[,.;:!?)%]|\s+[a-zA-Z\u0600-\u06FF]{2,})/.test(inner)) return m;
      var stripped = inner.replace(/\\(?:text|textbf|textit|mathrm|mathbf|operatorname|mbox)\s*\{[^}]*\}/g, '').replace(/\\[a-zA-Z]+/g, '');
      if (/[a-zA-Z]{3,}\s+[a-zA-Z]{2,}\s+[a-zA-Z]{2,}/.test(stripped) || /[\u0600-\u06FF]{2,}\s+[\u0600-\u06FF]{2,}/.test(stripped)) return m;
      return '\\(' + inner + '\\)';
    });
    s = s.replace(/\uE000/g, '\\$');
    s = _autoMath(s);
    var out = '', inM = false, i = 0, L = s.length;
    while (i < L) {
      if (!inM && s.slice(i, i + 2) === '\\(') { out += '\\('; i += 2; inM = true; continue; }
      if (!inM && s.slice(i, i + 2) === '\\[') { out += '\\['; i += 2; inM = true; continue; }
      if (inM && s.slice(i, i + 2) === '\\)') { out += '\\)'; i += 2; inM = false; continue; }
      if (inM && s.slice(i, i + 2) === '\\]') { out += '\\]'; i += 2; inM = false; continue; }
      if (!inM && s[i] === '<' && i + 1 < L && (s[i + 1] === '/' || /[a-zA-Z]/.test(s[i + 1]))) {
        var tj = s.indexOf('>', i);
        if (tj !== -1 && tj - i <= 64) {
          var _tg = s.slice(i, tj + 1);
          if ((window._isSafeFormattingTag && window._isSafeFormattingTag(_tg)) || /^<\/?(?:br|b|strong|i|em|u|sub|sup|code|table|thead|tbody|tr|th|td)\s*\/?>$/i.test(_tg)) {
            out += _tg; i = tj + 1; continue;
          }
        }
      }
      if (!inM && s[i] === '\\' && i + 1 < L && (s[i + 1] === '%' || s[i + 1] === '$')) {
        out += s[i + 1]; i += 2; continue;
      }
      var c = s[i];
      if (c === '&') {
        var sm = s.indexOf(';', i + 1);
        if (sm !== -1 && sm - i <= 8 && /^&[a-zA-Z#0-9]+;/.test(s.slice(i, sm + 1))) {
          out += s.slice(i, sm + 1); i = sm + 1; continue;
        }
        out += '&amp;';
      } else if (c === '<') { out += '&lt;'; }
      else if (c === '>') { out += '&gt;'; }
      else if (c === '"') { out += '&quot;'; }
      else { out += c; }
      i++;
    }
    return out;
  }

  function _isPlainTableFig(f) {
    if (!f || typeof f !== 'object') return false;
    if (f.type && f.type !== 'table') return false;
    if (f.cols || f.columns || f.colLabels || f.col_labels || f.column_labels || f.columnLabels || f.col_totals || f.column_totals || f.cell_values || f.observed) return false;
    if (Array.isArray(f.rows) && f.rows.length && !Array.isArray(f.rows[0])) return false;
    return f.type === 'table' || Array.isArray(f.headers) || Array.isArray(f.rows);
  }

  function renderFig(q) {
    var f = (window.CSItemLocale && typeof window.CSItemLocale.figure === 'function')
      ? window.CSItemLocale.figure(q)
      : (q.figure || q.fig || q.table);
    if (!f) return '';
    if (typeof f === 'string') return '<div class="cs-diag-figure">' + f + '</div>';
    if (_isPlainTableFig(f)) {
      var hdrs = (Array.isArray(f.headers) ? f.headers : []).map(function (th) { return '<th>' + formatMath(th != null ? String(th) : '') + '</th>'; }).join('');
      var rawRows = Array.isArray(f.rows) ? f.rows : (Array.isArray(f.data) ? f.data : []);
      var rws = rawRows.map(function (r) {
        return '<tr>' + (Array.isArray(r) ? r.map(function (c) { return '<td>' + formatMath(c != null ? String(c) : '') + '</td>'; }).join('') : '<td>' + formatMath(r != null ? String(r) : '') + '</td>') + '</tr>';
      }).join('');
      return '<div class="cs-diag-figure"><table class="exam-table">' + (hdrs ? '<thead><tr>' + hdrs + '</tr></thead>' : '') + '<tbody>' + rws + '</tbody></table></div>';
    }
    if (window._renderFig) return '<div class="cs-diag-figure">' + window._renderFig(f) + '</div>';
    if (window.renderMathFigure) return '<div class="cs-diag-figure">' + window.renderMathFigure(f) + '</div>';
    return '';
  }

  // ── WP-43: 3PL Bayesian EAP Computerized Adaptive Testing (CAT) Engine ──────
  var RAPID_GUESS_MS = 2500;
  var RAPID_GUESS_WEIGHT = 0.15;
  var MIN_CAT_ITEMS = 6;
  var MAX_CAT_ITEMS = 15;
  var SEM_STOP_THRESHOLD = 0.32;

  function getItemIRT(q) {
    if (q && q.irt && typeof q.irt.a === 'number' && typeof q.irt.b === 'number') {
      return {
        a: q.irt.a,
        b: q.irt.b,
        c: typeof q.irt.c === 'number' ? q.irt.c : (q.type === 'spr' ? 0.0 : 0.25)
      };
    }
    var diff = normalizeDiff(q || {});
    var b = diff === 'easy' ? -1.15 : (diff === 'hard' ? 1.35 : 0.05);
    var nChoices = (q && Array.isArray(q.choices) && q.choices.length >= 3) ? q.choices.length : 4;
    return {
      a: 1.25,
      b: b,
      c: (q && q.type === 'spr') ? 0.0 : Math.round((1.0 / nChoices) * 100) / 100
    };
  }

  function prob3PL(theta, prm) {
    var z = -1.702 * prm.a * (theta - prm.b);
    var ez = z > 35 ? Infinity : (z < -35 ? 0 : Math.exp(z));
    var p = prm.c + (1 - prm.c) / (1 + ez);
    if (p < 1e-9) p = 1e-9;
    if (p > 1 - 1e-9) p = 1 - 1e-9;
    return p;
  }

  function fisherInformation3PL(q, theta) {
    var prm = getItemIRT(q);
    var p = prob3PL(theta, prm);
    var denom = (1 - prm.c) * (1 - prm.c) * p;
    if (denom <= 1e-12) return 0;
    var num = 2.896804 * prm.a * prm.a * (p - prm.c) * (p - prm.c) * (1 - p);
    return num / denom;
  }

  function computeEAPPosterior(items, outcomes, dwellMsMap) {
    var nodes = 61;
    var minT = -4.0, maxT = 4.0, step = (maxT - minT) / (nodes - 1);
    var thetas = new Array(nodes);
    var logPost = new Array(nodes);
    var maxLP = -Infinity;
    var rapidCount = 0;

    for (var i0 = 0; i0 < items.length; i0++) {
      var dw0 = dwellMsMap ? dwellMsMap[i0] : undefined;
      if (typeof dw0 === 'number' && dw0 > 0 && dw0 < RAPID_GUESS_MS) rapidCount++;
    }

    for (var g = 0; g < nodes; g++) {
      var th = minT + g * step;
      thetas[g] = th;
      var lp = -0.5 * th * th; // N(0, 1) prior
      for (var i = 0; i < items.length; i++) {
        if (outcomes[i] === undefined || outcomes[i] === null) continue;
        var prm = getItemIRT(items[i]);
        var p = prob3PL(th, prm);
        var dw = dwellMsMap ? dwellMsMap[i] : undefined;
        var w = (typeof dw === 'number' && dw > 0 && dw < RAPID_GUESS_MS) ? RAPID_GUESS_WEIGHT : 1.0;
        lp += w * (outcomes[i] ? Math.log(p) : Math.log(1 - p));
      }
      logPost[g] = lp;
      if (lp > maxLP) maxLP = lp;
    }

    var sumW = 0, sumTW = 0;
    var weights = new Array(nodes);
    for (var j = 0; j < nodes; j++) {
      var wt = Math.exp(logPost[j] - maxLP);
      weights[j] = wt;
      sumW += wt;
      sumTW += thetas[j] * wt;
    }
    var mean = sumW > 0 ? (sumTW / sumW) : 0;
    var sumVar = 0;
    for (var k = 0; k < nodes; k++) {
      var d = thetas[k] - mean;
      sumVar += d * d * weights[k];
    }
    var sem = sumW > 0 ? Math.sqrt(Math.max(0.01, sumVar / sumW)) : 1.0;
    return {
      theta: Math.round(mean * 1000) / 1000,
      sem: Math.round(sem * 1000) / 1000,
      rapidCount: rapidCount
    };
  }

  function checkDiagAnswer(q, userAns) {
    if (!q || userAns === undefined || userAns === null) return false;
    if (q.type === 'spr') {
      var val = String(userAns).trim().toLowerCase();
      var target = String(q.sprAnswer != null ? q.sprAnswer : (q.ans != null ? q.ans : '')).trim().toLowerCase();
      if (!val || !target) return false;
      if (val === target) return true;
      if (window.ClipSATAnswerCheck && typeof window.ClipSATAnswerCheck.equivalent === 'function') {
        try { if (window.ClipSATAnswerCheck.equivalent(val, target)) return true; } catch (_e) { }
      }
      var toNum = function (s) {
        if (!s) return NaN;
        if (s.indexOf('/') !== -1) {
          var p = s.split('/');
          var n = parseFloat(p[0]), d = parseFloat(p[1]);
          return (d !== 0 && !isNaN(n) && !isNaN(d)) ? (n / d) : NaN;
        }
        return parseFloat(s);
      };
      var vn = toNum(val), tn = toNum(target);
      return (!isNaN(vn) && !isNaN(tn) && Math.abs(vn - tn) < 1e-4);
    }
    return userAns === parseAnswerIndex(q);
  }

  function shouldStopCAT(answeredCount, sem, maxItems) {
    var cap = maxItems || MAX_CAT_ITEMS;
    if (answeredCount >= cap) return true;
    if (answeredCount >= MIN_CAT_ITEMS && typeof sem === 'number' && sem <= SEM_STOP_THRESHOLD) return true;
    return false;
  }

  function thetaToDifficultyLabel(theta) {
    if (theta <= -0.45) return 'easy';
    if (theta >= 0.65) return 'hard';
    return 'medium';
  }

  function pickNextAdaptiveQuestion(state) {
    var theta = typeof state.theta === 'number' ? state.theta : 0.0;
    var targetDiff = state.currentDifficulty || thetaToDifficultyLabel(theta);

    // Domain exposure control: prioritize least-exposed domains
    var domainCounts = {};
    state.domains.forEach(function (d) { domainCounts[d] = 0; });
    state.questions.forEach(function (q) {
      var d = q.domain || 'General Mathematics';
      domainCounts[d] = (domainCounts[d] || 0) + 1;
    });

    var minCount = Infinity;
    state.domains.forEach(function (d) {
      var c = domainCounts[d] || 0;
      if (c < minCount) minCount = c;
    });

    // Candidate domains within +1 exposure of minimum
    var eligibleDomains = state.domains.filter(function (d) {
      return (domainCounts[d] || 0) <= minCount;
    });
    if (!eligibleDomains.length) eligibleDomains = state.domains.slice();

    // Select candidate maximizing 3PL Fisher Information I_i(theta)
    var bestItem = null;
    var bestInfo = -1;
    var bestKey = '';

    for (var di = 0; di < eligibleDomains.length; di++) {
      var dom = eligibleDomains[di];
      var diffMap = state.byDomainAndDiff[dom];
      if (!diffMap) continue;
      var domAll = (diffMap.easy || []).concat(diffMap.medium || []).concat(diffMap.hard || []);
      for (var pi = 0; pi < domAll.length; pi++) {
        var cand = domAll[pi];
        var key = (cand.id || cand.text || cand.q || '') + '|' + dom;
        if (state.usedIndices[key]) continue;
        var info = fisherInformation3PL(cand, theta);
        // Gentle bonus when item's difficulty tier matches current step target
        if (normalizeDiff(cand) === targetDiff) info *= 1.08;
        if (info > bestInfo) {
          bestInfo = info;
          bestItem = cand;
          bestKey = key;
        }
      }
    }

    // Ultimate fallback across entire pool
    if (!bestItem && state.pool.length) {
      for (var k = 0; k < state.pool.length; k++) {
        var anyQ = state.pool[k];
        var anyKey = (anyQ.id || anyQ.text || anyQ.q || '') + '|' + (anyQ.domain || '');
        if (!state.usedIndices[anyKey]) {
          var anyInfo = fisherInformation3PL(anyQ, theta);
          if (anyInfo > bestInfo) {
            bestInfo = anyInfo;
            bestItem = anyQ;
            bestKey = anyKey;
          }
        }
      }
    }

    if (bestItem) {
      state.usedIndices[bestKey] = true;
      var assignedDiff = normalizeDiff(bestItem);
      bestItem._adaptiveDiff = assignedDiff;
      state.questions.push(bestItem);
      state.difficultyHistory.push(assignedDiff);
    }
    return bestItem;
  }

  function renderQuestion() {
    var overlay = getOrCreateModal();
    var state = _diagState;
    if (!state) return;

    state.shownAtMs = Date.now();
    var q = state.questions[state.currentIdx];
    var total = state.targetCount;
    var progressPct = Math.round(((state.currentIdx + 1) / total) * 100);
    var trackLabel = TRACK_NAMES[state.trackId] || state.trackId.toUpperCase();
    var userAns = state.userAnswers[state.currentIdx];
    var figHtml = renderFig(q);

    var curDiff = q._adaptiveDiff || state.currentDifficulty || 'medium';
    var diffBadgeHtml = '';
    if (curDiff === 'easy') {
      diffBadgeHtml = '<span class="cs-diag-cat-badge easy">🌱 Foundation / Level 1</span>';
    } else if (curDiff === 'hard') {
      diffBadgeHtml = '<span class="cs-diag-cat-badge hard">🔥 Advanced / Level 3</span>';
    } else {
      diffBadgeHtml = '<span class="cs-diag-cat-badge medium">⚖️ Standard / Level 2</span>';
    }
    var isArUi = (window.i18n && window.i18n.getLocale && window.i18n.getLocale() === 'ar') || document.documentElement.dir === 'rtl' || state.lang === 'ar';
    var qStem = (window.CSItemLocale && typeof window.CSItemLocale.text === 'function')
      ? window.CSItemLocale.text(q)
      : (q.text || q.q || '');
    var qChoices = (window.CSItemLocale && typeof window.CSItemLocale.choices === 'function')
      ? window.CSItemLocale.choices(q)
      : (q.choices || []);
    var semLevel = (typeof state.sem === 'number')
      ? (state.sem <= 0.38 ? (isArUi ? 'دقة عالية' : 'High Precision') : (state.sem <= 0.55 ? (isArUi ? 'قيد المعايرة' : 'Calibrating') : (isArUi ? 'استكشاف المستوى' : 'Adapting')))
      : '';
    var semChip = (typeof state.sem === 'number' && state.currentIdx > 0)
      ? '<span class="cs-diag-counter" title="3PL IRT Posterior θ=' + (state.theta >= 0 ? '+' : '') + state.theta.toFixed(2) + ' ±' + state.sem.toFixed(2) + '">' + semLevel + '</span>'
      : '';

    var responseAreaHtml = '';
    if (q.type === 'spr') {
      var curSpr = userAns != null ? String(userAns) : '';
      responseAreaHtml = '<div class="cs-diag-spr-wrap" style="margin-top:14px;padding:14px;border:1.5px solid var(--border,#cbd5e1);border-radius:10px;background:var(--paper-2,#f8fafc)">'
        + '<label style="display:block;font-size:.82rem;font-weight:700;color:var(--indigo,#1e3a8a);margin-bottom:6px">' + (isArUi ? '✍️ إجابة مقالية قصيرة (أدخل عددًا صحيحًا أو كسرًا مثل 7/4 أو عددًا عشريًا):' : '✍️ Student-Produced Response (Enter integer, fraction like 7/4, or decimal):') + '</label>'
        + '<input type="text" class="cs-diag-spr-input" value="' + escT(curSpr) + '" placeholder="' + (isArUi ? 'أدخل القيمة الدقيقة…' : 'Type exact value…') + '" '
        + 'oninput="window.inputDiagSpr(this.value)" '
        + 'style="width:100%;max-width:260px;padding:10px 12px;border:2px solid var(--border,#94a3b8);border-radius:8px;font-family:var(--mono,monospace);font-size:1.05rem;font-weight:700">'
        + '</div>';
    } else {
      var LTR = isArUi ? ['أ', 'ب', 'ج', 'د', 'هـ'] : ['A', 'B', 'C', 'D', 'E'];
      responseAreaHtml = '<div class="cs-diag-choices">' + qChoices.map(function (choice, cIdx) {
        var letter = LTR[cIdx] || String.fromCharCode(65 + cIdx);
        var isSelected = userAns === cIdx;
        return '<button type="button" class="cs-diag-choice' + (isSelected ? ' selected' : '') + '" onclick="window.selectDiagChoice(' + cIdx + ')">'
          + '<span class="cs-diag-letter">' + letter + '</span>'
          + '<span class="cs-diag-choice-text">' + formatMath(choice) + '</span>'
          + '</button>';
      }).join('') + '</div>';
    }

    var isLast = state.currentIdx === total - 1;
    var diagAudioUrl = (window.CSListeningAudio && typeof window.CSListeningAudio.resolveUrl === 'function') ? window.CSListeningAudio.resolveUrl(q) : '';
    var diagAudioBar = diagAudioUrl ? window.CSListeningAudio.renderPlayer(diagAudioUrl, { lang: isArUi ? 'ar' : 'en' }) : '';
    var diagStemHtml = formatMath(qStem);
    if (diagAudioUrl && window.CSListeningAudio && typeof window.CSListeningAudio.formatStemWithTranscript === 'function') {
      diagStemHtml = window.CSListeningAudio.formatStemWithTranscript(diagStemHtml, true, isArUi);
    }

    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', isArUi ? 'الاختبار التشخيصي التكيفي' : 'Diagnostic Assessment');
    overlay.innerHTML = '<div class="cs-diag-card">'
      + '<div class="cs-diag-head">'
      + '  <div class="cs-diag-meta">'
      + '    <span class="cs-diag-track-badge">🎯 ' + escT(trackLabel) + ' 3PL CAT</span>'
      + '    <span class="cs-diag-counter">' + (isArUi ? ('السؤال ' + (state.currentIdx + 1) + ' من ' + total) : ('Question ' + (state.currentIdx + 1) + ' of up to ' + total)) + '</span>'
      + '    ' + diffBadgeHtml + semChip
      + '  </div>'
      + '  <div style="display:flex;align-items:center;gap:6px">'
      + '    <button type="button" class="cs-diag-nav-btn" style="padding:5px 9px;font-size:.78rem" onclick="window.toggleFloatingCalc&&window.toggleFloatingCalc()" title="Calculator">🧮</button>'
      + '    <button type="button" class="cs-diag-nav-btn" style="padding:5px 9px;font-size:.78rem" onclick="window.openFormulaModal&&window.openFormulaModal()" title="Formulas">📐</button>'
      + '    <button type="button" class="cs-diag-close" onclick="window.closeDiagnosticTest()" aria-label="Close diagnostic">✕</button>'
      + '  </div>'
      + '</div>'
      + '<div class="cs-diag-progress-bar"><div class="cs-diag-progress-fill" style="width:' + progressPct + '%"></div></div>'
      + '<div class="cs-diag-body">'
      + '  <div class="cs-diag-domain-tag">' + escT(q.domain || 'Core Mathematics') + '</div>'
      + (figHtml ? '<div class="cs-diag-fig-wrap">' + figHtml + '</div>' : '')
      + diagAudioBar
      + '  <div class="cs-diag-q-text">' + diagStemHtml + '</div>'
      + '  ' + responseAreaHtml
      + '</div>'
      + '<div class="cs-diag-footer">'
      + '  <button type="button" class="cs-diag-nav-btn" onclick="window.prevDiagQuestion()"' + (state.currentIdx === 0 ? ' disabled' : '') + '>' + (isArUi ? '→ السابق' : '← Previous') + '</button>'
      + '  <div class="cs-diag-footer-spacer"></div>'
      + '  <button type="button" class="btn cs-diag-next-btn" onclick="' + (isLast ? 'window.finishDiagnosticTest()' : 'window.nextDiagQuestion()') + '">'
      + (isLast ? (isArUi ? 'إنهاء التشخيص ✓' : 'Submit Diagnostic ✓') : (isArUi ? 'السؤال التالي ←' : 'Next Question →'))
      + '  </button>'
      + '</div>'
      + '</div>';

    typesetMath(overlay);
    var closeBtn = overlay.querySelector('.cs-diag-close');
    if (closeBtn && state.currentIdx === 0 && !overlay.contains(document.activeElement)) {
      try { closeBtn.focus(); } catch (_) { }
    }
  }

  function getProjectedScore(trackId, pct) {
    if (trackId === 'sat' || trackId === 'satrw' || trackId === 'est' || trackId === 'estlw' || trackId === 'est2' || trackId === 'est2l2' || trackId === 'est2phys' || trackId === 'est2chem' || trackId === 'est2bio') {
      var s = 420 + Math.round((pct / 100) * 380);
      var low = Math.max(400, s - 30);
      var high = Math.min(800, s + 30);
      var tag200 = trackId === 'satrw' ? ' (SAT R&W)' : (trackId === 'estlw' ? ' (EST Literacy)' : (trackId === 'sat' ? ' (SAT Math)' : (trackId === 'est2phys' ? ' (EST II Physics)' : (trackId === 'est2chem' ? ' (EST II Chemistry)' : (trackId === 'est2bio' ? ' (EST II Biology)' : ' (EST Scale)')))));
      return low + '–' + high + tag200;
    }
    if (trackId === 'act' || trackId === 'acter' || trackId === 'act2' || trackId === 'act2l2' || trackId === 'act2phys' || trackId === 'act2chem' || trackId === 'act2bio') {
      var actScore = Math.min(36, Math.max(14, Math.round(14 + (pct / 100) * 22)));
      return actScore + ' / 36 (' + (trackId === 'acter' ? 'ACT E&R Scale' : (trackId === 'act2phys' ? 'ACT Physics' : (trackId === 'act2chem' ? 'ACT Chemistry' : (trackId === 'act2bio' ? 'ACT Biology' : 'ACT Scale')))) + ')';
    }
    if (trackId === 'gmat' || trackId === 'gmatdi' || trackId === 'gmatvr') {
      var secScale = Math.min(90, Math.max(60, Math.round(60 + (pct / 100) * 30)));
      var secLbl = trackId === 'gmatdi' ? 'GMAT DI' : (trackId === 'gmatvr' ? 'GMAT VR' : 'GMAT QR');
      return secScale + ' / 90 (' + secLbl + ' Scale)';
    }
    if (trackId === 'step') {
      var stScore = Math.max(25, Math.min(100, Math.round(pct)));
      var stCefr = stScore >= 83 ? 'CEFR C1' : (stScore >= 68 ? 'CEFR B2' : (stScore >= 52 ? 'CEFR B1' : 'CEFR A2'));
      return stScore + ' / 100 (' + stCefr + ' · Qiyas STEP)';
    }
    if (trackId === 'qudrat' || trackId === 'qudratv' || trackId === 'tahsili' || trackId === 'tahphys' || trackId === 'tahchem' || trackId === 'tahbio' || trackId === 'pgat' || trackId === 'pgatv' || trackId === 'gaten') {
      var qScore = Math.round(55 + (pct / 100) * 44);
      return qScore + '%+ (Percentile)';
    }
    if (trackId === 'igcse' || trackId === 'igcsebio' || trackId === 'asbio' || trackId === 'a2bio' || trackId === 'aqao' || trackId === 'aqaas' || trackId === 'aqaa2' || trackId === 'edexcel' || trackId === 'aslevel' || trackId === 'a2level' || trackId === 'addmath' || (DIAG_BANK_MAP && DIAG_BANK_MAP[trackId])) {
      if (pct >= 85) return '9 / A* (Distinction)';
      if (pct >= 72) return '8 / A (Merit)';
      if (pct >= 58) return '6–7 / B (Proficient)';
      if (pct >= 45) return '4–5 / C (Passing)';
      return 'Developing';
    }
    if (trackId === 'olympiad') {
      var amc = Math.round((pct / 100) * 150);
      return amc + '/150 (' + (amc >= 100 ? 'AIME Qualifier' : 'Contest Level') + ')';
    }
    if (trackId === 'mathai') {
      if (pct >= 80) return 'Mastery (Level 4)';
      if (pct >= 65) return 'Proficient (Level 3)';
      if (pct >= 50) return 'Basic (Level 2)';
      return 'Emerging (Level 1)';
    }
    if (trackId === 'ibsl' || trackId === 'ibhl') {
      var g = Math.min(7, Math.max(2, Math.round(1 + (pct / 100) * 6)));
      return 'Grade ' + g + ' of 7';
    }
    if (trackId === 'apab' || trackId === 'apbc' || trackId === 'appc' || trackId === 'apstats' || trackId === 'apchem' || trackId === 'apbio' || trackId === 'apphys1' || trackId === 'apphys2' || trackId === 'apphyscm' || trackId === 'apphyscem' || trackId === 'apush') {
      var ap = pct >= 80 ? 5 : (pct >= 65 ? 4 : (pct >= 50 ? 3 : (pct >= 35 ? 2 : 1)));
      return 'Score ' + ap + ' on AP';
    }
    return pct + '% Proficiency';
  }

  function renderResults() {
    var overlay = getOrCreateModal();
    var state = _diagState;
    if (!state) return;

    var total = state.questions.length;
    var correct = 0;
    var outcomesArr = [];
    var domainStats = {};

    state.questions.forEach(function (q, i) {
      var d = q.domain || 'General Mathematics';
      if (!domainStats[d]) domainStats[d] = { correct: 0, total: 0 };
      domainStats[d].total++;

      var isRight = checkDiagAnswer(q, state.userAnswers[i]);
      outcomesArr.push(isRight);
      if (isRight) {
        correct++;
        domainStats[d].correct++;
      }
    });

    var eap = computeEAPPosterior(state.questions, outcomesArr, state.dwellMs || {});
    state.theta = eap.theta;
    state.sem = eap.sem;

    // Map 3PL posterior theta [-2.8, +2.6] -> [15, 99]% ability percentile
    var normAbility = Math.max(0, Math.min(1, (eap.theta + 2.6) / 5.2));
    var rawPct = total > 0 ? Math.round((correct / total) * 100) : 0;
    var catPct = Math.min(99, Math.max(18, Math.round(18 + normAbility * 81)));
    var isArabic = (state.lang === 'ar');
    var trackLabel = isArabic ? (TRACK_NAMES_AR[state.trackId] || state.trackId) : (TRACK_NAMES[state.trackId] || state.trackId.toUpperCase());
    var projBase = getProjectedScore(state.trackId, catPct);
    var projScore = projBase + ' · θ=' + (eap.theta >= 0 ? '+' : '') + eap.theta.toFixed(2) + ' (±' + eap.sem.toFixed(2) + ' SEM)';

    // Persist diagnostic result with 3PL IRT estimates
    try {
      localStorage.setItem('clipsat_diagnostic_' + state.trackId, JSON.stringify({
        date: Date.now(),
        score: correct,
        total: total,
        rawPct: rawPct,
        catPct: catPct,
        theta: eap.theta,
        sem: eap.sem,
        rapidCount: eap.rapidCount,
        projectedScore: projScore,
        domains: domainStats
      }));
    } catch (e) { }

    // Unified Mastery Spine: award XP + milestone + sync wrong items into ML once per session
    if (!state._masteryRecorded) {
      state._masteryRecorded = true;
      if (window.CSGamify && typeof window.CSGamify.addXP === 'function') {
        window.CSGamify.addXP(20 + correct * 5);
        if (typeof window.CSGamify.checkMilestones === 'function') {
          window.CSGamify.checkMilestones('first_diag');
        }
      }
      if (window.ML && typeof window.ML.add === 'function') {
        state.questions.forEach(function(q, qi) {
          if (outcomesArr[qi] || !q) return;
          var ch = Array.isArray(q.choices) ? q.choices : [];
          var ua = state.userAnswers[qi];
          var wrongStr = (typeof ua === 'number' && ch[ua] != null) ? String(ch[ua]) : (ua != null ? String(ua) : 'Skipped');
          var rightStr = (typeof q.answer === 'number' && ch[q.answer] != null) ? String(ch[q.answer]) : String(q.sprAnswer || q.finalAnswer || q.answer || '');
          window.ML.add({
            id: q.id || ('diag-' + state.trackId + '-' + qi),
            viewId: state.trackId,
            q: String(q.text || q.q || 'Diagnostic Question').slice(0, 300),
            wrong: wrongStr,
            right: rightStr,
            domain: q.domain || 'Diagnostic',
            src: 'diagnostic',
            sol: q.sol || q.exp || '',
            choices: ch
          });
        });
      }
    }

    // Track aggregate analytics + anonymized empirical item calibration telemetry
    if (window.ClipSATAnalytics) {
      window.ClipSATAnalytics.track('diagnostic_complete', {
        track: state.trackId,
        score: correct,
        total: total,
        catPct: catPct,
        theta: eap.theta,
        sem: eap.sem
      });
      state.questions.forEach(function (q, qi) {
        if (q && q.id) {
          var dwell = (state.dwellMs && state.dwellMs[qi]) || 0;
          window.ClipSATAnalytics.track('item_calibration', {
            item_id: q.id,
            track: state.trackId,
            correct: !!outcomesArr[qi],
            is_correct: outcomesArr[qi] ? 1 : 0,
            dwell_ms: dwell,
            rapid_guess: dwell > 0 && dwell < 3500,
            theta_est: eap.theta,
            theta_bucket: Math.round(eap.theta * 2) / 2
          });
        }
      });
    }

    // Identify weak domains
    var weakDomains = Object.keys(domainStats).map(function (k) {
      var ds = domainStats[k];
      return { domain: k, correct: ds.correct, total: ds.total, pct: Math.round((ds.correct / ds.total) * 100) };
    }).sort(function (a, b) { return a.pct - b.pct; });

    var topWeak = weakDomains.filter(function (d) { return d.pct < 75; }).slice(0, 3);
    if (!topWeak.length && weakDomains.length) topWeak = [weakDomains[0]];

    // WhatsApp Message
    var weakSummaryStr = topWeak.map(function (d) { return d.domain + ' (' + d.pct + '%)'; }).join(', ');
    var waMsg = isArabic
      ? ('مرحباً أستاذ محمد، أتممت تقييم ClipSAT التشخيصي لمادة ' + trackLabel + '.\n'
        + 'النتيجة: ' + correct + '/' + total + ' (' + catPct + '%)\n'
        + 'التقدير المتوقع: ' + projScore + '\n'
        + 'المجالات ذات الأولوية: ' + (weakSummaryStr || 'جميع المجالات فوق 75%') + '\n'
        + 'أرغب في خطة دراسية موجهة لرفع درجتي!')
      : ('Hello Mr. Mohamed! I just finished the ClipSAT ' + trackLabel + ' Adaptive Diagnostic.\n'
        + 'My Score: ' + correct + '/' + total + ' (' + catPct + '% proficiency)\n'
        + 'Projected Target: ' + projScore + '\n'
        + 'Priority Focus Areas: ' + (weakSummaryStr || 'All areas above 75%') + '\n'
        + 'I would like your guidance on a study plan!');

    var waUrl = 'https://wa.me/966597688647?text=' + encodeURIComponent(waMsg);

    // Domain breakdown bars
    var domainBarsHtml = Object.keys(domainStats).map(function (d) {
      var st = domainStats[d];
      var dpct = Math.round((st.correct / st.total) * 100);
      var barClass = dpct >= 75 ? 'high' : (dpct >= 50 ? 'med' : 'low');
      return '<div class="cs-diag-domain-row">'
        + '<div class="cs-diag-domain-header">'
        + '  <span class="cs-diag-domain-name">' + escT(d) + '</span>'
        + '  <span class="cs-diag-domain-score ' + barClass + '">' + dpct + '% (' + st.correct + '/' + st.total + ')</span>'
        + '</div>'
        + '<div class="cs-diag-mini-bar"><div class="cs-diag-mini-fill ' + barClass + '" style="width:' + dpct + '%"></div></div>'
        + '</div>';
    }).join('');

    // Study Schedule Generator (Pillar 4.4)
    var trackMapList = TRACK_CHAPTER_MAP[state.trackId] || [];
    function findChapterForDomain(domName) {
      for (var mi = 0; mi < trackMapList.length; mi++) {
        if (trackMapList[mi].domain.test(domName)) {
          return trackMapList[mi];
        }
      }
      return null;
    }

    var planTab = state.planTab || '7day';
    var planItemsHtml = '';

    if (planTab === '7day') {
      var d1 = topWeak[0] ? topWeak[0].domain : (state.domains[0] || 'Core Algebra');
      var d2 = topWeak[1] ? topWeak[1].domain : (state.domains[1] || 'Functions & Geometry');
      var d3 = topWeak[2] ? topWeak[2].domain : (state.domains[2] || 'Advanced Problem Solving');

      var c1 = findChapterForDomain(d1);
      var c2 = findChapterForDomain(d2);
      var c3 = findChapterForDomain(d3);

      function resolveChapterHref(chObj) {
        if (!chObj || !chObj.url) return (isArabic ? '/ar/' : '/') + state.trackId + '/';
        var m = chObj.url.match(/^\/([a-z0-9_-]+)\/\?ch=([a-z0-9_-]+)$/i);
        if (m) return (isArabic ? '/ar/' : '/') + m[1] + '/' + m[2] + '/';
        return (isArabic && chObj.url.indexOf('/ar/') !== 0) ? ('/ar' + chObj.url) : chObj.url;
      }

      var items = [
        {
          day: isArabic ? 'اليوم 1–2' : 'Days 1–2',
          task: isArabic ? ('مراجعة التأسيس والمفاهيم لـ: ' + d1) : ('Foundational review & interactive explorer: ' + d1),
          link: c1 ? '<a href="' + resolveChapterHref(c1) + '" class="cs-diag-schedule-link" target="_blank">' + (isArabic ? '📖 فتح الدرس' : '📖 View Notes') + ' →</a>' : '<a href="' + (isArabic ? '/ar/' : '/') + state.trackId + '/" class="cs-diag-schedule-link">' + (isArabic ? 'المنهج' : 'Syllabus') + ' →</a>'
        },
        {
          day: isArabic ? 'اليوم 3–4' : 'Days 3–4',
          task: isArabic ? ('حل تدريبات مكثفة على: ' + d2) : ('Targeted practice problems & error spotting: ' + d2),
          link: c2 ? '<a href="' + resolveChapterHref(c2) + '" class="cs-diag-schedule-link" target="_blank">' + (isArabic ? '🎛️ المستكشف' : '🎛️ Explorer') + ' →</a>' : '<a href="' + (isArabic ? '/ar/' : '/') + state.trackId + '/" class="cs-diag-schedule-link">' + (isArabic ? 'التمارين' : 'Practice') + ' →</a>'
        },
        {
          day: isArabic ? 'اليوم 5–6' : 'Days 5–6',
          task: isArabic ? ('تمارين متقدمة على المسائل المركبة: ' + d3) : ('Timed section drills & question bank variations: ' + d3),
          link: c3 ? '<a href="' + resolveChapterHref(c3) + '" class="cs-diag-schedule-link" target="_blank">' + (isArabic ? '📝 اختبار' : '📝 Quiz') + ' →</a>' : '<a href="' + (isArabic ? '/ar/' : '/') + state.trackId + '/" class="cs-diag-schedule-link">' + (isArabic ? 'التمارين' : 'Practice') + ' →</a>'
        },
        {
          day: isArabic ? 'اليوم 7' : 'Day 7',
          task: isArabic ? 'خوض محاكاة اختبار كامل في بيئة CBT الرسمية' : 'Full-length authentic timed CBT exam simulation',
          link: '<button type="button" class="cs-diag-schedule-link" onclick="window.closeDiagnosticTest(); window.openMockExam(\'' + state.trackId + '\', 0);">' + (isArabic ? '💻 محاكي CBT' : '💻 Launch CBT') + ' ↗</button>'
        }
      ];

      planItemsHtml = items.map(function (it) {
        return '<div class="cs-diag-schedule-item">'
          + '<span class="cs-diag-schedule-day">' + it.day + '</span>'
          + '<span class="cs-diag-schedule-task">' + it.task + '</span>'
          + it.link
          + '</div>';
      }).join('');
    } else {
      var wItems = [
        {
          day: isArabic ? 'الأسبوع 1' : 'Week 1',
          task: isArabic ? 'إتقان المجال الأضعف بالكامل من خلال الشروحات المرئية والمستكشفات' : 'Deep dive into weakest domain with interactive figures & notes',
          link: '<a href="' + (isArabic ? '/ar/' : '/') + state.trackId + '/" class="cs-diag-schedule-link" target="_blank">' + (isArabic ? 'ابدأ' : 'Begin') + ' →</a>'
        },
        {
          day: isArabic ? 'الأسبوع 2' : 'Week 2',
          task: isArabic ? 'التركيز على حل بنوك الأسئلة للمستوى المتوسط والمتقدم وسجل الأخطاء' : 'Solve intermediate/hard question banks & review mistake journal',
          link: '<a href="' + (isArabic ? '/ar/' : '/') + state.trackId + '/practice/" class="cs-diag-schedule-link" target="_blank">' + (isArabic ? 'تمارين' : 'Drills') + ' →</a>'
        },
        {
          day: isArabic ? 'الأسبوع 3' : 'Week 3',
          task: isArabic ? 'إدارة الوقت والتكتيكات غير المعتمدة على الآلة الحاسبة وأساليب السرعة' : 'Pacing strategies, mental math shortcuts, and speed drills',
          link: '<button type="button" class="cs-diag-schedule-link" onclick="window.closeDiagnosticTest(); window.openMockExam(\'' + state.trackId + '\', 0);">' + (isArabic ? 'محاكاة' : 'Simulate') + ' →</button>'
        },
        {
          day: isArabic ? 'الأسبوع 4' : 'Week 4',
          task: isArabic ? 'خوض 3 امتحانات تجريبية كاملة تحت الضغط الزمني الفعلي' : 'Take 3 full-length timed mock exams under realistic test conditions',
          link: '<button type="button" class="cs-diag-schedule-link" onclick="window.closeDiagnosticTest(); window.openMockExam(\'' + state.trackId + '\', 0);">' + (isArabic ? '💻 محاكي CBT' : '💻 Launch CBT') + ' ↗</button>'
        }
      ];

      planItemsHtml = wItems.map(function (it) {
        return '<div class="cs-diag-schedule-item">'
          + '<span class="cs-diag-schedule-day">' + it.day + '</span>'
          + '<span class="cs-diag-schedule-task">' + it.task + '</span>'
          + it.link
          + '</div>';
      }).join('');
    }

    // Solutions review accordion (supports both MCQ and SPR items)
    var solutionsHtml = state.questions.map(function (q, i) {
      var userAns = state.userAnswers[i];
      var isCorrect = checkDiagAnswer(q, userAns);
      var userDisp = '', targetDisp = '';
      if (q.type === 'spr') {
        userDisp = (userAns !== undefined && String(userAns).trim() !== '') ? escT(String(userAns)) : (isArabic ? 'لم تتم الإجابة' : 'Not answered');
        targetDisp = formatMath(String(q.sprAnswer != null ? q.sprAnswer : (q.ans != null ? q.ans : '')));
      } else {
        var targetAns = parseAnswerIndex(q);
        var userLetter = userAns !== undefined ? String.fromCharCode(65 + userAns) : (isArabic ? 'بدون إجابة' : 'None');
        var targetLetter = String.fromCharCode(65 + targetAns);
        var userChoiceText = userAns !== undefined && q.choices ? q.choices[userAns] : (isArabic ? 'لم تتم الإجابة' : 'Not answered');
        var targetChoiceText = q.choices ? q.choices[targetAns] : '';
        userDisp = userLetter + ' (' + formatMath(userChoiceText) + ')';
        targetDisp = targetLetter + ' (' + formatMath(targetChoiceText) + ')';
      }
      var figHtml = renderFig(q);
      var qDiff = q._adaptiveDiff || 'medium';

      return '<div class="cs-diag-sol-card ' + (isCorrect ? 'correct' : 'incorrect') + '">'
        + '<div class="cs-diag-sol-head">'
        + '  <span class="cs-diag-sol-badge ' + (isCorrect ? 'correct' : 'incorrect') + '">' + (isCorrect ? (isArabic ? '✓ إجابة صحيحة' : '✓ Correct') : (isArabic ? '✗ إجابة غير صحيحة' : '✗ Incorrect')) + '</span>'
        + '  <span class="cs-diag-sol-num">' + (isArabic ? 'سؤال ' : 'Question ') + (i + 1) + ' · ' + escT(q.domain || '') + ' (' + qDiff + ')</span>'
        + '</div>'
        + (figHtml ? '<div class="cs-diag-fig-wrap">' + figHtml + '</div>' : '')
        + '<div class="cs-diag-sol-q">' + formatMath(q.text || q.q || '') + '</div>'
        + '<div class="cs-diag-sol-answers">'
        + '  <div>' + (isArabic ? 'إجابتك: ' : 'Your Answer: ') + '<b class="' + (isCorrect ? 'text-correct' : 'text-incorrect') + '">' + userDisp + '</b></div>'
        + (!isCorrect ? '<div>' + (isArabic ? 'الإجابة الصحيحة: ' : 'Correct Answer: ') + '<b class="text-correct">' + targetDisp + '</b></div>' : '')
        + '</div>'
        + (q.sol ? '<div class="cs-diag-sol-expl"><b>' + (isArabic ? 'الشرح والتوضيح: ' : 'Explanation: ') + '</b>' + formatMath(q.sol) + '</div>' : '')
        + '</div>';
    }).join('');

    overlay.innerHTML = '<div class="cs-diag-card cs-diag-results-card">'
      + '<div class="cs-diag-head">'
      + '  <div class="cs-diag-meta">'
      + '    <span class="cs-diag-track-badge">📊 ' + (isArabic ? 'نتائج التقييم التشخيصي' : 'Diagnostic Results') + '</span>'
      + '    <span class="cs-diag-counter">' + escT(trackLabel) + '</span>'
      + '  </div>'
      + '  <div style="display:flex;align-items:center;gap:10px">'
      + '    <div class="cs-diag-lang-toggle">'
      + '      <button type="button" class="cs-diag-lang-btn' + (!isArabic ? ' active' : '') + '" onclick="window.setDiagReportLang(\'en\')">EN</button>'
      + '      <button type="button" class="cs-diag-lang-btn' + (isArabic ? ' active' : '') + '" onclick="window.setDiagReportLang(\'ar\')">عربي</button>'
      + '    </div>'
      + '    <button type="button" class="cs-diag-close" onclick="window.closeDiagnosticTest()" aria-label="Close diagnostic">✕</button>'
      + '  </div>'
      + '</div>'
      + '<div class="cs-diag-results-body">'
      + '  <div class="cs-diag-score-banner">'
      + '    <div class="cs-diag-score-circle">'
      + '      <span class="cs-diag-score-num">' + catPct + '%</span>'
      + '      <span class="cs-diag-score-sub">' + correct + ' / ' + total + '</span>'
      + '    </div>'
      + '    <div class="cs-diag-score-text">'
      + '      <h3>' + (isArabic
        ? (catPct >= 80 ? 'إتقان ممتاز وتمكن أكاديمي!' : (catPct >= 60 ? 'أساس صلب مع فرص تميز' : 'فرصة تدريبية واعدة للتحسن'))
        : (catPct >= 80 ? 'Exceptional Mastery!' : (catPct >= 60 ? 'Solid Foundation' : 'High Growth Potential'))) + '</h3>'
      + '      <p>' + (isArabic
        ? ('التقدير المتوقع: <strong>' + projScore + '</strong>. ركز على المجالات ذات الأولوية الموضحة أدناه لضمان تحقيق أعلى تصنيف.')
        : ('Projected Target: <strong>' + projScore + '</strong>. Targeting the focus areas below will yield the fastest score elevation.'))
      + '      </p>'
      + '    </div>'
      + '  </div>'
      + '  <div class="cs-diag-section-title">' + (isArabic ? 'تحليل المجالات الدراسية' : 'Domain Breakdown') + '</div>'
      + '  <div class="cs-diag-domains-grid">' + domainBarsHtml + '</div>'
      + '  <div class="cs-diag-section-title">' + (isArabic ? '🗓️ الخطة الدراسية المخصصة المقترحة' : '🗓️ Actionable Study Roadmap') + '</div>'
      + '  <div class="cs-diag-plan-tabs">'
      + '    <button type="button" class="cs-diag-plan-tab' + (planTab === '7day' ? ' active' : '') + '" onclick="window.setDiagPlanTab(\'7day\')">' + (isArabic ? '⚡ خطة 7 أيام مكثفة' : '⚡ 7-Day Intensive Plan') + '</button>'
      + '    <button type="button" class="cs-diag-plan-tab' + (planTab === '30day' ? ' active' : '') + '" onclick="window.setDiagPlanTab(\'30day\')">' + (isArabic ? '📅 خطة 30 يوم شاملة' : '📅 30-Day Mastery Plan') + '</button>'
      + '  </div>'
      + '  <div class="cs-diag-schedule-list">' + planItemsHtml + '</div>'
      + (window.STANDALONE_ANDROID ? (
          '  <div class="cs-diag-report-actions" style="margin-top:20px;display:flex;gap:10px;flex-wrap:wrap">'
        + '    <button type="button" class="btn cs-diag-nav-btn cs-diag-print-btn" onclick="window.printDiagReport()" style="align-items:center;gap:6px">'
        + '      <span>📄 ' + (isArabic ? 'طباعة / حفظ التقرير (PDF)' : 'Print / Save PDF') + '</span>'
        + '    </button>'
        + '  </div>'
      ) : (
          '  <div class="cs-diag-wa-card" style="margin-top:20px">'
        + '    <div class="cs-diag-wa-info">'
        + '      <div class="cs-diag-wa-badge">1:1 Mentorship · الأستاذ محمد عبد الله</div>'
        + '      <h4>' + (isArabic ? 'مناقشة خطتك الدراسية مباشرة مع الأستاذ محمد' : 'Discuss Your Custom Prep Plan with Mr. Mohamed') + '</h4>'
        + '      <p>' + (isArabic
          ? 'هل ترغب في توجيه مخصص لرفع درجتك؟ تواصل عبر واتساب لمراجعة نقاط قوتك وخطة المذاكرة.'
          : 'Have questions about your diagnostic breakdown? Chat with Mr. Mohamed directly on WhatsApp to get tailored study advice and recommendations.')
        + '      </p>'
        + '    </div>'
        + '    <div style="display:flex;gap:10px;flex-wrap:wrap">'
        + '      <a href="' + waUrl + '" target="_blank" rel="noopener noreferrer" class="btn cs-diag-wa-action" onclick="if(window.ClipSATAnalytics)window.ClipSATAnalytics.track(\'whatsapp_click\',{source:\'diagnostic\',track:\'' + state.trackId + '\'})">'
        + '        <span>💬 ' + (isArabic ? 'مراسلة عبر واتساب (+966 59 768 8647)' : 'Chat on WhatsApp (+966 59 768 8647)') + '</span> ↗'
        + '      </a>'
        + '      <button type="button" class="btn cs-diag-nav-btn cs-diag-print-btn" onclick="window.printDiagReport()" style="align-items:center;gap:6px">'
        + '        <span>📄 ' + (isArabic ? 'طباعة / حفظ التقرير (PDF)' : 'Print / Save PDF') + '</span>'
        + '      </button>'
        + '    </div>'
        + '  </div>'
      ))
      + '  <div class="cs-diag-solutions-wrap">'
      + '    <button type="button" class="cs-diag-toggle-sol-btn" onclick="document.getElementById(\'cs-diag-sols\').classList.toggle(\'show\')">' + (isArabic ? '📖 مراجعة جميع الأسئلة والحلول بالتفصيل ▾' : '📖 Review All Questions &amp; Worked Solutions ▾') + '</button>'
      + '    <div id="cs-diag-sols" class="cs-diag-solutions-list">' + solutionsHtml + '</div>'
      + '  </div>'
      + '</div>'
      + '<div class="cs-diag-footer">'
      + '  <button type="button" class="btn cs-diag-retake-btn" onclick="window.openDiagnosticTest(\'' + state.trackId + '\')">↺ ' + (isArabic ? 'إعادة التقييم' : 'Retake Diagnostic') + '</button>'
      + '  <div class="cs-diag-footer-spacer"></div>'
      + '  <button type="button" class="cs-diag-nav-btn" onclick="window.closeDiagnosticTest()">' + (isArabic ? 'إغلاق' : 'Close') + '</button>'
      + '</div>'
      + '</div>';

    typesetMath(overlay);
  }

  function typesetMath(el) {
    if (!el) return;
    var delimiters = [
      { left: '$$', right: '$$', display: true },
      { left: '\\[', right: '\\]', display: true },
      { left: '\\(', right: '\\)', display: false }
    ];

    function _run() {
      try {
        if (typeof window.CSRenderMathIn === 'function') {
          window.CSRenderMathIn(el);
        } else if (window.renderMathInElement && typeof window.renderMathInElement === 'function') {
          window.renderMathInElement(el, { delimiters: delimiters, ignoredClasses: ['katex', 'katex-display', 'katex-html', 'katex-mathml', 'sr-only'], output: 'html', throwOnError: false });
        }
      } catch (e) { }
    }

    _run();
    setTimeout(_run, 60);
    setTimeout(_run, 350);
  }

  // ── Public Global Diagnostic Methods ─────────────────────────────────
  window.openDiagnosticTest = function (trackId) {
    trackId = trackId || window.CLIPSAT_TRACK || 'sat';
    var bankId = DIAG_BANK_MAP[trackId] || trackId;
    var overlay = getOrCreateModal();
    overlay.classList.add('show');
    overlay.innerHTML = '<div class="cs-diag-card cs-diag-loading">'
      + '<div class="cs-diag-spinner"></div>'
      + '<p>Preparing your Computerized Adaptive (CAT) ' + escT(TRACK_NAMES[trackId] || trackId) + ' diagnostic…</p>'
      + '</div>';

    var loadBank = (window.CS_loadTrackBank && typeof window.CS_loadTrackBank === 'function')
      ? window.CS_loadTrackBank(bankId)
      : Promise.resolve();
    var loadFigs = (typeof window._ensureFigures === 'function')
      ? window._ensureFigures().catch(function () { })
      : Promise.resolve();

    Promise.all([loadBank, loadFigs]).then(function () {
      var bank = window.fullExamBank && (window.fullExamBank[trackId] || window.fullExamBank[bankId]);
      var rawPool = (bank && bank.pool) ? bank.pool : [];
      if (!rawPool.length) {
        overlay.innerHTML = '<div class="cs-diag-card">'
          + '<div class="cs-diag-head"><b>Diagnostic Assessment</b><button type="button" class="cs-diag-close" onclick="window.closeDiagnosticTest()">✕</button></div>'
          + '<div class="cs-diag-body"><p class="tv-empty">Questions for this track are being synchronized. Please check back shortly!</p></div>'
          + '</div>';
        return;
      }

      // Filter and group by domain and difficulty (supports both MCQ and SPR items)
      var byDomainAndDiff = {};
      var validPool = [];
      for (var i = 0; i < rawPool.length; i++) {
        var item = rawPool[i];
        if (item.type && item.type !== 'mcq' && item.type !== 'spr') continue;
        var d = item.domain || 'Core Mathematics';
        if (SKIP_DIAG_DOMAINS.test(d)) continue;
        var diff = normalizeDiff(item);
        if (!byDomainAndDiff[d]) {
          byDomainAndDiff[d] = { easy: [], medium: [], hard: [] };
        }
        byDomainAndDiff[d][diff].push(item);
        validPool.push(item);
      }

      var allDomains = Object.keys(byDomainAndDiff);
      allDomains.forEach(function (d) {
        byDomainAndDiff[d].easy = shuffle(byDomainAndDiff[d].easy);
        byDomainAndDiff[d].medium = shuffle(byDomainAndDiff[d].medium);
        byDomainAndDiff[d].hard = shuffle(byDomainAndDiff[d].hard);
      });

      _diagState = {
        trackId: trackId,
        catMode: true,
        targetCount: MAX_CAT_ITEMS,
        currentIdx: 0,
        currentDifficulty: 'medium',
        theta: 0.0,
        sem: 1.0,
        shownAtMs: Date.now(),
        dwellMs: {},
        pool: validPool,
        byDomainAndDiff: byDomainAndDiff,
        domains: allDomains,
        questions: [],
        userAnswers: {},
        answersCorrect: {},
        difficultyHistory: [],
        usedIndices: {},
        lang: 'en',
        planTab: '7day'
      };

      pickNextAdaptiveQuestion(_diagState);
      renderQuestion();
    }).catch(function (err) {
      overlay.innerHTML = '<div class="cs-diag-card">'
        + '<div class="cs-diag-head"><b>Error</b><button type="button" class="cs-diag-close" onclick="window.closeDiagnosticTest()">✕</button></div>'
        + '<div class="cs-diag-body"><p style="color:#dc2626">Failed to load question bank: ' + escT(err.message || 'Network error') + '</p></div>'
        + '</div>';
    });
  };

  window.closeDiagnosticTest = function () {
    if (window.CSListeningAudio) window.CSListeningAudio.stop();
    var overlay = document.getElementById('cs-diagnostic-overlay');
    if (overlay) overlay.classList.remove('show');
  };

  window.inputDiagSpr = function (val) {
    if (!_diagState) return;
    _diagState.userAnswers[_diagState.currentIdx] = String(val == null ? '' : val);
  };

  window.selectDiagChoice = function (choiceIdx) {
    if (!_diagState) return;
    _diagState.userAnswers[_diagState.currentIdx] = choiceIdx;
    var overlay = document.getElementById('cs-diagnostic-overlay');
    var btns = overlay ? overlay.querySelectorAll('.cs-diag-choice') : null;
    if (btns && btns.length) {
      for (var bIdx = 0; bIdx < btns.length; bIdx++) {
        if (bIdx === choiceIdx) {
          btns[bIdx].classList.add('selected');
        } else {
          btns[bIdx].classList.remove('selected');
        }
      }
    } else {
      renderQuestion();
    }
  };

  window.nextDiagQuestion = function () {
    if (!_diagState) return;
    if (window.CSListeningAudio) window.CSListeningAudio.stop();
    var idx = _diagState.currentIdx;
    var currentQ = _diagState.questions[idx];
    var userAns = _diagState.userAnswers[idx];
    var elapsed = Date.now() - (_diagState.shownAtMs || Date.now());
    _diagState.dwellMs[idx] = (_diagState.dwellMs[idx] || 0) + Math.max(1, elapsed);

    var isCorrect = checkDiagAnswer(currentQ, userAns);
    _diagState.answersCorrect[idx] = isCorrect;

    // Recompute 3PL Bayesian EAP posterior (theta, SEM) with rapid-guessing downweighting
    var outcomesSoFar = [];
    for (var j = 0; j < _diagState.questions.length; j++) {
      outcomesSoFar.push(_diagState.answersCorrect[j]);
    }
    var post = computeEAPPosterior(_diagState.questions, outcomesSoFar, _diagState.dwellMs);
    _diagState.theta = post.theta;
    _diagState.sem = post.sem;
    _diagState.currentDifficulty = thetaToDifficultyLabel(post.theta);

    var answeredCount = idx + 1;
    if (!shouldStopCAT(answeredCount, post.sem, _diagState.targetCount)) {
      _diagState.currentIdx++;
      if (_diagState.questions.length <= _diagState.currentIdx) {
        pickNextAdaptiveQuestion(_diagState);
      }
      renderQuestion();
    } else {
      renderResults();
    }
  };

  window.prevDiagQuestion = function () {
    if (!_diagState) return;
    if (window.CSListeningAudio) window.CSListeningAudio.stop();
    if (_diagState.currentIdx > 0) {
      _diagState.currentIdx--;
      renderQuestion();
    }
  };

  window.finishDiagnosticTest = function () {
    if (!_diagState) return;
    if (window.CSListeningAudio) window.CSListeningAudio.stop();
    var idx = _diagState.currentIdx;
    var currentQ = _diagState.questions[idx];
    var userAns = _diagState.userAnswers[idx];
    var elapsed = Date.now() - (_diagState.shownAtMs || Date.now());
    _diagState.dwellMs[idx] = (_diagState.dwellMs[idx] || 0) + Math.max(1, elapsed);
    _diagState.answersCorrect[idx] = checkDiagAnswer(currentQ, userAns);
    renderResults();
  };

  window.setDiagReportLang = function (lang) {
    if (!_diagState) return;
    _diagState.lang = lang;
    renderResults();
  };

  window.setDiagPlanTab = function (tab) {
    if (!_diagState) return;
    _diagState.planTab = tab;
    renderResults();
  };

  window.printDiagReport = function () {
    window.print();
  };

  // Expose 3PL CAT primitives for unit and psychometric verification (WP-43)
  window.CSDiagnosticCAT = {
    RAPID_GUESS_MS: RAPID_GUESS_MS,
    RAPID_GUESS_WEIGHT: RAPID_GUESS_WEIGHT,
    MIN_CAT_ITEMS: MIN_CAT_ITEMS,
    MAX_CAT_ITEMS: MAX_CAT_ITEMS,
    SEM_STOP_THRESHOLD: SEM_STOP_THRESHOLD,
    getItemIRT: getItemIRT,
    prob3PL: prob3PL,
    fisherInformation3PL: fisherInformation3PL,
    computeEAPPosterior: computeEAPPosterior,
    checkDiagAnswer: checkDiagAnswer,
    shouldStopCAT: shouldStopCAT,
    pickNextAdaptiveQuestion: pickNextAdaptiveQuestion,
    getProjectedScore: getProjectedScore
  };

  // Video facade global click handler
  window.playVideoFacade = function (el) {
    if (!el) return;
    var vid = el.getAttribute('data-video-id');
    var label = el.getAttribute('aria-label') || 'Video lesson';
    if (!vid) return;
    el.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + escT(vid) + '?autoplay=1&rel=0" title="' + escT(label) + '" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
    el.classList.add('cs-video-playing');
    if (window.ClipSATAnalytics) {
      window.ClipSATAnalytics.track('video_play', { video_id: vid });
    }
  };

})();
