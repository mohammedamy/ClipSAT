#!/usr/bin/env node
'use strict';

/**
 * Generates College Board AP Chemistry (2025-2026 CED, 9 Units)
 * -> content/apchem/ (_meta.json, apchem-u1..u9.json, _practice-set.json) + src/apchem/index.njk
 */

const { b, writeApSciTrack } = require('./ap_sci_curr_helpers');

const APCHEM_CFG = {
  id: 'apchem',
  pfx: 'apchem',
  shortCode: 'AP Chem',
  trackLabel: 'AP Chemistry',
  titleEn: 'AP Chemistry',
  titleAr: 'الكيمياء المتقدمة (AP Chemistry)',
  subEn: 'Complete 9-unit College Board CED curriculum covering PES, VSEPR, IMFs, Kinetics, Equilibrium, Acids/Buffers & Electrochemistry',
  subAr: 'منهج مجلس الكليات الكامل في 9 وحدات: التحليل الطيفي PES، هندسة VSEPR، القوى بين الجزيئية، الحركية، الاتزان، الأحماض والمحاليل المنظمة، والكيمياء الكهربائية',
  enTitle: 'AP Chemistry · 9-Unit College Board CED Syllabus & Question Bank',
  enDesc: 'Master AP Chemistry with 9 bilingual CED units, interactive labs, 1,350+ verified MCQs & FRQs, periodic table, worksheets, and 20 full practice exams.',
  keywords: 'AP Chemistry, College Board CED, PES, VSEPR, Equilibrium, Buffers, Electrochemistry, AP Chem practice exams',
  color: '#0284c7',
  icon: '⚗️',
  tags: ['AP', 'College Board', 'Chemistry', 'STEM', 'Lab Science'],
  scopeNotice: b(
    'Aligned 100% to the College Board AP Chemistry Course and Exam Description (CED): 9 official units, 60 MCQ (90 min, 50%) + 7 FRQs (3 Long + 4 Short, 105 min, 50%), scientific/graphing calculator, Periodic Table, and AP Chemistry Equations Sheet permitted on both sections.',
    'متوافق 100% مع وصف منهج واختبار AP Chemistry الرسمي من مجلس الكليات: 9 وحدات رسمية، 60 سؤال اختيار من متعدد (90 دقيقة، 50%) و7 أسئلة مقالية حرة (3 طويلة و4 قصيرة، 105 دقائق، 50%) مع السماح بالآلة الحاسبة والجدول الدوري وورقة المعادلات في القسمين.'
  ),
  introDlEn: 'Download print-ready AP Chemistry unit worksheets, 20 full-length exams, complete Preparation Book (PDF & DOCX), and CBT packs.',
  introDlAr: 'حمّل أوراق عمل وحدات AP Chemistry القابلة للطباعة و20 اختباراً كاملاً وكتاب التحضير الشامل بصيغتي PDF وDOCX وحزم الاختبار المحوسب.',
  pdfTitle: b('AP Chemistry Complete Preparation Book (PDF)', 'كتاب التحضير الشامل لكيمياء AP (PDF)'),
  pdfDesc: b('200 curated AP-level questions across all 9 CED units with step-by-step solutions and official reference sheets.', '200 سؤال مختار بمستوى AP عبر الوحدات التسع مع الحلول التفصيلية وورقة الثوابت والمعادلات.'),
  docxTitle: b('AP Chemistry Editable Preparation Book (DOCX)', 'كتاب تحضير AP Chemistry القابل للتعديل (DOCX)'),
  docxDesc: b('Fully editable Microsoft Word companion for AP teachers and classroom labs.', 'نسخة Word قابلة للتعديل بالكامل لمعلمي AP والمختبرات الصفية.'),
  wsLibraryText: b('9 bilingual CED unit worksheets + 20 printable full-length exams with AP scoring rubrics.', '9 أوراق عمل ثنائية اللغة حسب وحدات المنهج و20 اختباراً كاملاً قابلاً للطباعة مع نماذج التصحيح.'),
  eyebrow: b('College Board AP® · 9 Official CED Units', 'مجلس الكليات AP® · 9 وحدات منهج رسمية'),
  stats: [
    b('9 CED Units', '9 وحدات رسمية'),
    b('1,368 Bank Items (MCQ + FRQ)', '1,368 سؤالاً (متعدد ومقالي)'),
    b('9 Interactive Chem Labs', '9 مختبرات كيميائية تفاعلية'),
    b('Periodic Table + Equations', 'الجدول الدوري + ورقة المعادلات'),
  ],
  tgTitle: b('AP Chemistry Full Exam (60 MCQ + 7 FRQ · 195 min)', 'اختبار AP Chemistry الكامل (60 متعدد + 7 مقالي · 195 دقيقة)'),
  tgTitleEn: 'AP Chemistry Full Exam',
  tgSprintTitle: b('AP Chemistry Timed Section I Sprint (20 Qs · 30 min)', 'تدريب سريع لقسم AP Chemistry الأول (20 سؤالاً · 30 دقيقة)'),
  tgSections: b('Section I: 60 MCQ (90 min) · Section II: 7 FRQ (105 min) · Calculator & Periodic Table', 'القسم الأول: 60 سؤالاً متعدد الخيارات (90 د) · القسم الثاني: 7 أسئلة مقالية (105 د) · الحاسبة والجدول الدوري'),
  tgIntro: b('Generate zero-redundancy AP Chemistry exams calibrated to College Board CED weights and 3PL IRT difficulty.', 'ولّد اختبارات AP Chemistry خالية من التكرار وموزونة حسب أوزان مجلس الكليات ونموذج 3PL IRT.'),
  tgDesc: b('Full Section I + Section II blueprint covering all 9 CED units with scoring rubrics.', 'مخطط كامل للقسمين الأول والثاني يغطي الوحدات التسع مع معايير التصحيح.'),
  examBtnSummary: '60 MCQ + 7 FRQ · 195 min',
  examBtnSummaryAr: '60 متعدد + 7 مقالي · 195 د',
  examMinutes: 195,
  psHeading: b('AP Chemistry 50-Problem Mastery Set', 'مجموعة الإتقان (50 مسألة) لكيمياء AP'),
  psIntro: b('Fifty non-redundant AP Chemistry problems spanning all 9 College Board CED units with full dimensional analysis and bilingual step-by-step solutions.', 'خمسون مسألة كيمياء AP غير مكررة تغطي الوحدات التسع كاملةً مع التحليل البعدي والحلول التفصيلية الثنائية.'),
  crossLinks: [
    { label: 'AP Biology', chapterId: 'apbio-u1', trackId: 'apbio' },
    { label: 'AP Physics 2', chapterId: 'apphys2-u1', trackId: 'apphys2' },
  ],
  syllabusMap: {
    heading: b('Official College Board AP Chemistry CED Blueprint (9 Units)', 'المخطط الرسمي لمنهج AP Chemistry من مجلس الكليات (9 وحدات)'),
    intro: b('Every unit weight below mirrors the current College Board AP Chemistry Course and Exam Description.', 'كل وزن أدناه يطابق وصف المنهج والاختبار الرسمي لمجلس الكليات.'),
    columns: [b('CED Unit', 'الوحدة'), b('Core Topics', 'المحاور الأساسية'), b('Exam Weight', 'وزن الاختبار')],
    rows: [
      [b('Unit 1', 'الوحدة 1'), b('Moles, Mass Spec, PES, Coulomb & Periodic Trends', 'المولات، مطيافية الكتلة، PES، كولوم وتدرج الدوري'), b('7–9%', '7–9%')],
      [b('Unit 2', 'الوحدة 2'), b('Bonding, Lattice Energy, Lewis, VSEPR & Hybridization', 'الروابط، طاقة الشبكة، لويس، VSEPR والتهجين'), b('7–9%', '7–9%')],
      [b('Unit 3', 'الوحدة 3'), b('IMFs, Solids, Ideal Gases, Solutions & Beer-Lambert', 'القوى بين الجزيئية، الغازات المثالية، المحاليل وبير-لامبرت'), b('18–22%', '18–22%')],
      [b('Unit 4', 'الوحدة 4'), b('Net Ionic Equations, Stoichiometry, Titrations & Redox', 'المعادلات الأيونية الصافية، الحسابات الكيميائية، المعايرة والأكسدة'), b('7–9%', '7–9%')],
      [b('Unit 5', 'الوحدة 5'), b('Rate Laws, Integrated Kinetics, Mechanisms & Catalysis', 'قوانين السرعة، الحركية المتكاملة، الآليات والتحفيز'), b('7–9%', '7–9%')],
      [b('Unit 6', 'الوحدة 6'), b('Calorimetry, Enthalpy, Hess Law & Bond Energies', 'المسعرية، الإنثالبي، قانون هس وطاقات الروابط'), b('7–9%', '7–9%')],
      [b('Unit 7', 'الوحدة 7'), b('Equilibrium Kc/Kp, Q vs K, ICE Tables, Le Chatelier & Ksp', 'الاتزان، حاصل التفاعل، جداول ICE، لوشاتلييه وKsp'), b('7–9%', '7–9%')],
      [b('Unit 8', 'الوحدة 8'), b('pH/pOH, Weak Acids/Bases, Titration Curves & Buffers', 'الأس الهيدروجيني، الأحماض الضعيفة، منحنيات المعايرة والمنظمات'), b('11–15%', '11–15%')],
      [b('Unit 9', 'الوحدة 9'), b('Entropy, Gibbs Free Energy, Galvanic/Electrolytic & Nernst', 'الإنتروبي، طاقة جيبس، الخلايا الجلفانية والتحليلية ونيرنست'), b('7–9%', '7–9%')],
    ],
  },
};

const APCHEM_LINKS = [
  { label: b('College Board AP Chemistry CED', 'وصف منهج AP Chemistry الرسمي'), url: 'https://apcentral.collegeboard.org/courses/ap-chemistry' },
  { label: b('AP Chemistry Equations & Periodic Table', 'ورقة معادلات والجدول الدوري لكيمياء AP'), url: 'https://apcentral.collegeboard.org/media/pdf/chemistry-equations-sheet-2020.pdf' },
];

const UNITS = [
  {
    id: 'apchem-u1',
    titleEn: 'Atomic Structure & Properties',
    titleAr: 'البنية الذرية والخواص الدورية',
    railEn: '1. Atomic & PES',
    railAr: '1. الذرة وPES',
    unitBadge: 'Unit 1',
    weightBadge: '7–9%',
    domain: 'Unit 1 · Atomic Structure & Properties',
    introEn: 'Unit 1 builds quantitative mastery of the mole, isotope mass spectrometry, photoelectron spectroscopy (PES), electron configurations, and Coulombic explanations of periodic trends.',
    introAr: 'تبني الوحدة الأولى الإتقان الكمي للمول ومطيافية الكتلة للنظائر والتحليل الطيفي للإلكترونات الضوئية (PES) والتوزيع الإلكتروني والتفسيرات الكولومية للخواص الدورية.',
    def: [
      'Definition · Coulombic Attraction & PES',
      'تعريف · الجذب الكولومي والتحليل الطيفي PES',
      'Core attraction scales as \\(F \\propto \\frac{q_1 q_2}{r^2}\\). In a PES spectrum, each peak position gives the binding energy of a subshell while peak height is proportional to the number of electrons in that subshell.',
      'يتناسب الجذب الكولومي طردياً مع \\(\\frac{q_1 q_2}{r^2}\\). في طيف PES يحدد موضع كل قمة طاقة الربط للغلاف الفرعي بينما يتناسب ارتفاع القمة مع عدد الإلكترونات فيه.',
    ],
    fig1: { type: 'bars', title: 'Oxygen PES Peak Heights (1s2 2s2 2p4)', bars: [{ label: '1s (52.6 MJ)', value: 2 }, { label: '2s (3.12 MJ)', value: 2 }, { label: '2p (1.31 MJ)', value: 4 }] },
    fig1Cap: ['PES relative peak heights reveal subshell occupancy 1s² 2s² 2p⁴ for oxygen.', 'تُظهر ارتفاعات قمم طيف PES إشغال الأغلفة الفرعية لذرة الأكسجين.'],
    core: [
      'Average atomic mass weights each isotope by fractional abundance: \\(\\bar{M} = \\sum f_i m_i\\). Across a period, increasing effective nuclear charge \\(Z_{\\text{eff}}\\) contracts atomic radius and raises first ionization energy.',
      'تُحسب الكتلة الذرية المتوسطة بترجيح كل نظير بوفرته الكسرية \\(\\bar{M} = \\sum f_i m_i\\). ومع ازدياد الشحنة النووية الفعالة \\(Z_{\\text{eff}}\\) عبر الدورة يقل نصف القطر وتزداد طاقة التأين.',
    ],
    thm: [
      'Key Relation · Binding Energy & Shell Shielding',
      'علاقة محورية · طاقة الربط وحجب المستويات',
      'Down a group, adding principal energy shells increases average radius \\(r\\) and core shielding, lowering ionization energy despite larger nuclear charge \\(Z\\).',
      'نزولاً في المجموعة تزيد مستويات الطاقة الرئيسة من متوسط البعد \\(r\\) والحجب الداخلي مما يخفض طاقة التأين رغم ازدياد الشحنة النووية \\(Z\\).',
    ],
    exp: {
      canvasId: 'apchemU1Canvas',
      titleEn: 'Interactive PES & Ionization Simulator',
      titleAr: 'محاكي طيف PES وطاقة التأين التفاعلي',
      ariaEn: 'Interactive photoelectron spectroscopy simulator for elements Z=3 to Z=18',
      ariaAr: 'محاكي تفاعلي لطيف الإلكترونات الضوئية للعناصر من Z=3 إلى Z=18',
      capEn: 'Simulated PES subshell binding energies and electron counts',
      capAr: 'طاقات الربط المحاكاة وعدد إلكترونات الأغلفة الفرعية في PES',
      controls: [
        { id: 'apchemU1Z', labelEn: 'Atomic Number Z', labelAr: 'العدد الذري Z', min: 3, max: 18, value: 8, step: 1, dispId: 'apchemU1ZVal', dispVal: '8 (O)' },
      ],
      readouts: [
        ['apchemU1Cfg', 'Electron Config', 'التوزيع الإلكتروني', '1s² 2s² 2p⁴'],
        ['apchemU1IE', 'Valence BE (MJ/mol)', 'طاقة ربط التكافؤ', '1.31 MJ/mol'],
        ['apchemU1Core', '1s BE (MJ/mol)', 'طاقة ربط 1s', '52.6 MJ/mol'],
      ],
      noteEn: 'Drag Z from Lithium to Argon to watch the 1s binding energy shift sharply left as nuclear charge increases.',
      noteAr: 'حرّك العدد الذري من الليثيوم إلى الأرجون لملاحظة انزياح طاقة ربط الغلاف 1s بقوة مع زيادة الشحنة النووية.',
    },
    fig2: { type: 'plot', title: 'First Ionization Energy Across Period 2 (kJ/mol)', xl: [3, 10], yl: [400, 2200], fns: [{ expr: '180*x + 220', color: '#0284c7' }], pts: [[3, 520], [4, 900], [5, 801], [6, 1086], [7, 1402], [8, 1314], [9, 1681], [10, 2081]] },
    fig2Cap: ['Period 2 first ionization energy exhibits characteristic dips at B (2p subshell) and O (2p electron pairing).', 'يُظهر منحنى طاقة التأين الأولى في الدورة الثانية انخفاضين مميزين عند البورون والأكسجين.'],
    deep: [
      'Successive ionization energies exhibit a dramatic jump once all valence electrons are removed and the next electron comes from an inner core shell with smaller \\(r\\).',
      'تُظهر طاقات التأين المتتالية قفزة هائلة فور نزع جميع إلكترونات التكافؤ والبدء بنزع إلكترون من غلاف داخلي أقرب للنواة.',
    ],
    warn: [
      'AP FRQ Pitfall · Never Just Say "Periodic Trend"',
      'خطأ شائع في AP · لا تكتفِ بذكر الاتجاه الدوري',
      'AP readers award zero credit for writing "because it is further right on the periodic table." Always cite effective nuclear charge \\(Z_{\\text{eff}}\\), principal shell \\(n\\), shielding, or electron-electron repulsion.',
      'لا يمنح مصححو AP درجة لعبارة «لأنه يقع يمين الجدول». استند دائماً إلى الشحنة النووية الفعالة \\(Z_{\\text{eff}}\\) ومستوى الطاقة \\(n\\) والتنافر الإلكتروني.',
    ],
    pf: [
      'Reasoning · Why IE1(O) < IE1(N)',
      'برهان · لماذا طاقة تأين الأكسجين أقل من النيتروجين',
      'Nitrogen has a half-filled \\(2p^3\\) subshell with three singly occupied orbitals; oxygen has \\(2p^4\\) with one paired orbital, so extra electron-electron repulsion lowers the energy needed to remove that fourth electron.',
      'يمتلك النيتروجين غلافاً نصف ممتلئ \\(2p^3\\) بإلكترونات مفردة، بينما يمتلك الأكسجين زوجاً إلكترونياً في \\(2p^4\\) يولّد تنافراً إضافياً يسهل نزع الإلكترون الرابع.',
    ],
    tip: [
      'Exam Strategy · Empirical Formula Ratio',
      'استراتيجية الاختبار · إيجاد الصيغة الأولية',
      'Assume a 100 g sample when given mass percents, convert each element to moles, divide by the smallest mole value, and scale fractions like 1.33 or 1.50 to small whole integers.',
      'افترض عينة كتلتها 100 g عند إعطاء النسب المئوية الكتلية، حوّل إلى مولات، اقسم على الأصغر واضرب لتحويل الكسور إلى أعداد صحيحة.',
    ],
    table: [
      'Periodic Property Drivers',
      'محركات الخواص الدورية',
      [['Property', 'الخاصية'], ['Across Period (L→R)', 'عبر الدورة'], ['Down Group (T→B)', 'أسفل المجموعة'], ['Coulombic Cause', 'التفسير الكولومي']],
      [
        [['Atomic Radius', 'نصف القطر الذري'], ['Decreases', 'يتناقص'], ['Increases', 'يزداد'], ['Higher Zeff vs more shells', 'زيادة الشحنة الفعالة مقابل زيادة الأغلفة']],
        [['Ionization Energy', 'طاقة التأين'], ['Increases (dips at B, O)', 'تزداد (مع استثناءات)'], ['Decreases', 'تتناقص'], ['Stronger pull vs larger r', 'جذب أقوى مقابل بعد أكبر']],
        [['Electronegativity', 'السالبية الكهربائية'], ['Increases to F', 'تزداد نحو F'], ['Decreases', 'تتناقص'], ['Small r + high Zeff', 'صغر نصف القطر وقوة الجذب']],
      ],
    ],
    cards: [
      ['Avogadro Constant', 'ثابت أفوجادرو', '\\(N_A = 6.022 \\times 10^{23}\\,\\text{mol}^{-1}\\)', '\\(N_A = 6.022 \\times 10^{23}\\,\\text{mol}^{-1}\\)'],
      ['Average Atomic Mass', 'الكتلة الذرية المتوسطة', '\\(\\bar{M} = \\sum f_i m_i\\)', '\\(\\bar{M} = \\sum f_i m_i\\)'],
      ['Coulomb Force', 'قوة كولوم', '\\(F \\propto q_1 q_2 / r^2\\)', '\\(F \\propto q_1 q_2 / r^2\\)'],
      ['PES Peak Height', 'ارتفاع قمة PES', 'Proportional to subshell electron count', 'يتناسب مع عدد إلكترونات الغلاف الفرعي'],
      ['Isoelectronic Size', 'حجم الأيونات متساوية الإلكترونات', 'More protons → smaller ionic radius', 'كلما زادت البروتونات قل نصف القطر الأيوني'],
    ],
    worked: [
      ['Isotope Abundance', 'وفرة النظائر', 'Element X has isotopes \\(^{63}\\text{X}\\) (62.93 amu, 69.2%) and \\(^{65}\\text{X}\\) (64.93 amu, 30.8%). Find its average atomic mass.', 'يمتلك العنصر X نظيرين \\(^{63}\\text{X}\\) بكتلة 62.93 ووفرة 69.2% و\\(^{65}\\text{X}\\) بكتلة 64.93 ووفرة 30.8%. احسب الكتلة الذرية المتوسطة.', '\\(\\bar{M} = 0.692(62.93) + 0.308(64.93) = 43.55 + 20.00 = 63.55\\,\\text{amu}\\) (Copper).', '\\(\\bar{M} = 0.692(62.93) + 0.308(64.93) = 63.55\\,\\text{amu}\\) وهو عنصر النحاس.'],
      ['Empirical Formula', 'الصيغة الأولية', 'A compound contains 40.0% C, 6.71% H, and 53.29% O by mass with molar mass \\(180.16\\,\\text{g/mol}\\). Find its molecular formula.', 'مركب يحتوي 40.0% كربون و6.71% هيدروجين و53.29% أكسجين وكتلته المولية \\(180.16\\,\\text{g/mol}\\). أوجد الصيغة الجزيئية.', 'Moles in 100 g: C = 3.33, H = 6.66, O = 3.33 → ratio 1:2:1 (\\(\\text{CH}_2\\text{O}\\), 30.03 g/mol). Scale by \\(180.16/30.03 = 6\\) → \\(\\text{C}_6\\text{H}_{12}\\text{O}_6\\).', 'عدد المولات في 100 g يعطي النسبة 1:2:1 أي \\(\\text{CH}_2\\text{O}\\) وبقسمة 180.16 على 30.03 نحصل على 6 فتكون الصيغة \\(\\text{C}_6\\text{H}_{12}\\text{O}_6\\).'],
      ['PES Identification', 'تحديد عنصر من PES', 'A neutral atom shows PES peaks with relative heights 2, 2, 6, 2, 3 from highest to lowest binding energy. Identify the element.', 'يُظهر طيف PES لذرة متعادلة قمماً بارتفاعات نسبية 2، 2، 6، 2، 3 من أعلى طاقة ربط لأقلها. حدد العنصر.', 'Configuration is \\(1s^2 2s^2 2p^6 3s^2 3p^3\\) (15 electrons), which is Phosphorus (P).', 'التوزيع الإلكتروني هو \\(1s^2 2s^2 2p^6 3s^2 3p^3\\) أي 15 إلكتروناً وهو الفوسفور (P).'],
      ['Successive Ionization Jump', 'قفزة طاقات التأين المتتالية', 'A Period 3 element has IE values 738, 1451, and 7733 kJ/mol. Identify the element and explain the jump.', 'عنصر في الدورة الثالثة طاقات تأينه 738 و1451 و7733 kJ/mol. حدده وفسّر القفزة.', 'The 5× jump between IE2 and IE3 indicates 2 valence electrons (\\(3s^2\\)) and removal of a core \\(2p\\) electron on IE3 → Magnesium (Mg).', 'القفزة الكبيرة بين التأين الثاني والثالث تدل على وجود إلكتروني تكافؤ فقط في \\(3s^2\\) وبالتالي العنصر هو المغنيسيوم (Mg).'],
    ],
    practice: [
      ['Calculate the number of oxygen atoms in 22.0 g of \\(\\text{CO}_2\\) (molar mass 44.01 g/mol).', 'احسب عدد ذرات الأكسجين في 22.0 g من \\(\\text{CO}_2\\) علماً أن الكتلة المولية 44.01 g/mol.', '\\(n = 22.0/44.01 = 0.500\\,\\text{mol CO}_2\\). Each molecule has 2 O atoms → \\(1.00\\,\\text{mol O} = 6.02 \\times 10^{23}\\) O atoms.', '\\(n = 0.500\\,\\text{mol CO}_2\\) وكل جزيء فيه ذرتا أكسجين، لذا عدد ذرات الأكسجين \\(6.02 \\times 10^{23}\\).', [['Convert grams to moles of CO2.', 'حوّل الجرامات إلى مولات CO2.'], ['Multiply by 2 O atoms per CO2.', 'اضرب في ذرتي أكسجين لكل جزيء.'], ['Use Avogadro number.', 'استخدم ثابت أفوجادرو.']]],
      ['Compare the radii of isoelectronic ions \\(\\text{O}^{2-}\\) and \\(\\text{Mg}^{2+}\\).', 'قارن بين نصفي قطري الأيونين متساويي الإلكترونات \\(\\text{O}^{2-}\\) و\\(\\text{Mg}^{2+}\\).', 'Both have 10 electrons (\\(1s^2 2s^2 2p^6\\)), but \\(\\text{Mg}^{2+}\\) has 12 protons vs 8 in \\(\\text{O}^{2-}\\), giving stronger Coulombic pull and a smaller radius for \\(\\text{Mg}^{2+}\\).', 'كلاهما يمتلك 10 إلكترونات، لكن \\(\\text{Mg}^{2+}\\) يحوي 12 بروتوناً مقابل 8 في \\(\\text{O}^{2-}\\) فيكون جذب النواة أقوى ونصف قطره أصغر.', [['Count electrons in both ions.', 'احسب عدد الإلكترونات في الأيونين.'], ['Compare nuclear proton count Z.', 'قارن عدد البروتونات Z في النواة.'], ['Apply Coulomb attraction.', 'طبّق قانون الجذب الكولومي.']]],
      ['Write the ground-state electron configuration of \\(\\text{Fe}^{2+}\\).', 'اكتب التوزيع الإلكتروني في الحالة المستقرة لأيون \\(\\text{Fe}^{2+}\\).', 'Neutral Fe is \\([\\text{Ar}]4s^2 3d^6\\). Transition metals lose \\(4s\\) electrons first, giving \\([\\text{Ar}]3d^6\\).', 'الحديد المتعادل \\([\\text{Ar}]4s^2 3d^6\\) وتفقد الفلزات الانتقالية إلكترونات \\(4s\\) أولاً فيصبح الأيون \\([\\text{Ar}]3d^6\\).', [['Start with neutral Fe (Z=26).', 'ابدأ بالحديد المتعادل Z=26.'], ['Remove from highest principal shell n=4 first.', 'انزع من أعلى مستوى رئيسي n=4 أولاً.'], ['Keep the six 3d electrons.', 'أبقِ إلكترونات 3d الستة.']]],
      ['Why is the 1s PES binding energy of F larger than that of C?', 'لماذا تكون طاقة ربط الغلاف 1s في الفلور أكبر منها في الكربون؟', 'Fluorine has \\(Z=9\\) protons while carbon has \\(Z=6\\). Greater nuclear charge attracts the inner \\(1s\\) electrons much more strongly.', 'يمتلك الفلور 9 بروتونات مقابل 6 للكربون، لذا تجذب نواة الفلور إلكترونات \\(1s\\) الداخلية بقوة كولومية أكبر بكثير.', [['Compare proton counts of F and C.', 'قارن عدد البروتونات في الفلور والكربون.'], ['Recall 1s electrons are unshielded.', 'تذكر أن إلكترونات 1s غير محجوبة تقريباً.'], ['Link nuclear charge to binding energy.', 'اربط الشحنة النووية بطاقة الربط.']]],
      ['A hydrated salt \\(\\text{CuSO}_4 \\cdot x\\text{H}_2\\text{O}\\) loses 36.1% of its mass upon heating. Find \\(x\\).', 'يفقد ملح مائي \\(\\text{CuSO}_4 \\cdot x\\text{H}_2\\text{O}\\) ما نسبته 36.1% من كتلته بالتسخين. أوجد \\(x\\).', 'In 100 g: 63.9 g \\(\\text{CuSO}_4\\) (0.400 mol) and 36.1 g \\(\\text{H}_2\\text{O}\\) (2.00 mol). Ratio \\(2.00/0.400 = 5\\), so \\(x = 5\\).', 'في 100 g يوجد 0.400 mol من الملح الجاف و2.00 mol من الماء، وبالقسمة نجد \\(x = 5\\).', [['Assume 100 g hydrate.', 'افترض 100 g من الملح المائي.'], ['Convert dry salt and water to moles.', 'حوّل الملح الجاف والماء إلى مولات.'], ['Take mole ratio H2O / CuSO4.', 'احسب نسبة مولات الماء إلى الملح.']]],
    ],
  },
  {
    id: 'apchem-u2',
    titleEn: 'Compound Structure & Properties',
    titleAr: 'بنية المركبات وخواصها',
    railEn: '2. Bonding & VSEPR',
    railAr: '2. الروابط وVSEPR',
    unitBadge: 'Unit 2',
    weightBadge: '7–9%',
    domain: 'Unit 2 · Compound Structure & Properties',
    introEn: 'Unit 2 connects electronegativity differences, lattice energy, potential energy curves, Lewis structures, resonance, formal charge, VSEPR geometry, and orbital hybridization.',
    introAr: 'تربط الوحدة الثانية بين فروق السالبية الكهربائية وطاقة الشبكة ومنحنيات طاقة الوضع وتراكيب لويس والرنين والشحنة الرسمية وهندسة VSEPR والتهجين المداري.',
    def: [
      'Definition · Formal Charge & Lattice Energy',
      'تعريف · الشحنة الرسمية وطاقة الشبكة البلورية',
      'Formal charge is \\(FC = V - N_{\\text{nb}} - \\frac{1}{2}N_b\\). Preferred Lewis structures minimize \\(|FC|\\) and place negative formal charge on the most electronegative atom. Lattice energy increases with \\(|q_+ q_-|/r\\).',
      'الشحنة الرسمية \\(FC = V - N_{\\text{nb}} - \\frac{1}{2}N_b\\)، والتركيب الأفضل يقلل القيم المطلقة للشحنة الرسمية ويضع السالبة على الأعلى سالبية. وتزداد طاقة الشبكة مع \\(|q_+ q_-|/r\\).',
    ],
    fig1: { type: 'plot', title: 'Internuclear Potential Energy Curve (H2 Bond)', xl: [0.3, 3.0], yl: [-500, 300], fns: [{ expr: '436*((0.74/x)^12 - 2*(0.74/x)^6)', color: '#0284c7' }], pts: [[0.74, -436]] },
    fig1Cap: ['Minimum potential energy occurs at equilibrium bond length (74 pm for H2) with well depth equal to bond energy (-436 kJ/mol).', 'تحدث أقل طاقة وضع عند طول الرابطة المتزن (74 pm للهيدروجين) بعمق يساوي طاقة الرابطة.'],
    core: [
      'VSEPR predicts electron-domain geometry from total domains (bonding + lone pairs). Lone pairs occupy more angular volume than bonding pairs, compressing bond angles (e.g., \\(109.5^\\circ \\to 107^\\circ \\to 104.5^\\circ\\)).',
      'تتنبأ نظرية VSEPR بالشكل الهندسي من عدد المجالات الإلكترونية، وتضغط الأزواج غير الرابطة زوايا الروابط لأنها تشغل حيزاً زاوياً أكبر من الأزواج الرابطة.',
    ],
    thm: [
      'Theorem · Resonance & Delocalized Pi Bonding',
      'مبرهنة · الرنين والروابط باي غير المتمركزة',
      'When equivalent resonance structures exist (such as \\(\\text{CO}_3^{2-}\\) or \\(\\text{O}_3\\)), all equivalent bonds have identical fractional bond order and intermediate length rather than flipping rapidly.',
      'عند وجود تراكيب رنين مكافئة مثل \\(\\text{CO}_3^{2-}\\) تمتلك جميع الروابط رتبة كسرية متماثلة وطولاً وسطياً ثابتاً نتيجة عدم تمركز إلكترونات باي.',
    ],
    exp: {
      canvasId: 'apchemU2Canvas',
      titleEn: 'Interactive VSEPR & Potential Energy Lab',
      titleAr: 'مختبر VSEPR وطاقة الرابطة التفاعلي',
      ariaEn: 'Interactive VSEPR molecular geometry and bond angle explorer',
      ariaAr: 'مستكشف تفاعلي لهندسة الجزيئات VSEPR وزوايا الروابط',
      capEn: 'Electron domains, lone pairs, hybridization, and ideal bond angles',
      capAr: 'المجالات الإلكترونية والأزواج الحرة والتهجين وزوايا الروابط',
      controls: [
        { id: 'apchemU2Dom', labelEn: 'Steric Domains', labelAr: 'عدد المجالات', min: 2, max: 6, value: 4, step: 1, dispId: 'apchemU2DomVal', dispVal: '4' },
        { id: 'apchemU2LP', labelEn: 'Lone Pairs', labelAr: 'الأزواج الحرة', min: 0, max: 3, value: 1, step: 1, dispId: 'apchemU2LPVal', dispVal: '1' },
      ],
      readouts: [
        ['apchemU2Shape', 'Molecular Shape', 'الشكل الجزيئي', 'Trigonal Pyramidal'],
        ['apchemU2Hyb', 'Hybridization', 'التهجين', 'sp³'],
        ['apchemU2Ang', 'Approx. Angle', 'الزاوية التقريبية', '107°'],
      ],
      noteEn: 'Adjust steric domains (2–6) and lone pairs (0–3) to compare molecular shape, hybridization, and polarity.',
      noteAr: 'اضبط المجالات الإلكترونية والأزواج الحرة لمقارنة الشكل الجزيئي والتهجين والقطبية.',
    },
    fig2: { type: 'bars', title: 'Lattice Energy Magnitude Comparison (kJ/mol)', bars: [{ label: 'NaCl (1+,1-)', value: 787 }, { label: 'LiF (small r)', value: 1030 }, { label: 'MgO (2+,2-)', value: 3795 }] },
    fig2Cap: ['Doubling both ionic charges from NaCl to MgO multiplies Coulombic lattice energy roughly fourfold.', 'مضاعفة شحنتي الأيونين من NaCl إلى MgO تضاعف طاقة الشبكة قرابة أربع مرات.'],
    deep: [
      'Every single covalent bond has \\(1\\sigma\\) bond; double bonds have \\(1\\sigma + 1\\pi\\); triple bonds have \\(1\\sigma + 2\\pi\\). Substitutional alloys have similar atomic radii, whereas interstitial alloys place small atoms like C into metallic voids.',
      'تتكون الرابطة الأحادية من \\(1\\sigma\\) والثنائية من \\(1\\sigma + 1\\pi\\) والثلاثية من \\(1\\sigma + 2\\pi\\). وتتميز السبائك الاستبدالية بتقارب أنصاف الأقطار بينما تملأ الخلالية الفجوات بذرات صغيرة كالكربون.',
    ],
    warn: [
      'AP FRQ Pitfall · Hybridization on AP Exam',
      'تنبيه اختبار AP · حدود التهجين المطلوب',
      'College Board tests \\(sp, sp^2, sp^3\\) hybridization (2, 3, 4 domains) and explicitly excludes \\(d\\)-orbital hybridization labels like \\(sp^3d\\) or \\(sp^3d^2\\) for expanded octets.',
      'يختبر مجلس الكليات التهجين \\(sp, sp^2, sp^3\\) فقط، ويستبعد تسميات تهجين مدارات d لثُمانيات التكافؤ الموسعة.',
    ],
    pf: [
      'Proof · Why MgO Melts Higher Than NaF',
      'تفسير · لماذا ينصهر MgO عند حرارة أعلى من NaF',
      'Both have similar internuclear distances, but \\(\\text{Mg}^{2+}\\) and \\(\\text{O}^{2-}\\) carry \\(\\pm 2\\) charges versus \\(\\pm 1\\) in \\(\\text{NaF}\\), making the Coulombic lattice attraction ~4× stronger.',
      'المسافة البينية متقاربة لكن شحنة أيوني MgO هي \\(\\pm 2\\) مقارنة بـ \\(\\pm 1\\) في NaF مما يجعل طاقة الشبكة أقوى بنحو أربعة أضعاف.',
    ],
    tip: [
      'Exam Strategy · Dipole Cancellation Check',
      'استراتيجية · التحقق من إلغاء ثنائي القطب',
      'Polar bonds do not guarantee a polar molecule: symmetric shapes with identical terminal atoms (\\(\\text{CO}_2, \\text{BF}_3, \\text{CCl}_4, \\text{SF}_6\\)) have zero net dipole moment.',
      'الروابط القطبية لا تعني بالضرورة جزيئاً قطبياً؛ فالأشكال المتماثلة بذرات طرفية متطابقة تلغي عزوم ثنائي القطب.',
    ],
    table: [
      'VSEPR Shapes & Hybridization Summary',
      'ملخص أشكال VSEPR والتهجين',
      [['Domains / LP', 'المجالات / حرة'], ['Molecular Geometry', 'الشكل الجزيئي'], ['Bond Angle', 'الزاوية'], ['Example', 'مثال']],
      [
        [['2 / 0', '2 / 0'], ['Linear (sp)', 'خطي'], ['180°', '180°'], ['CO2', 'CO2']],
        [['3 / 0', '3 / 0'], ['Trigonal Planar (sp2)', 'مثلث مستوٍ'], ['120°', '120°'], ['BF3', 'BF3']],
        [['4 / 1', '4 / 1'], ['Trigonal Pyramidal (sp3)', 'هرم ثلاثي'], ['~107°', '~107°'], ['NH3', 'NH3']],
        [['4 / 2', '4 / 2'], ['Bent (sp3)', 'منحنٍ'], ['~104.5°', '~104.5°'], ['H2O', 'H2O']],
        [['5 / 1', '5 / 1'], ['Seesaw', 'أرجوحة'], ['<90°, <120°', '<90°, <120°'], ['SF4', 'SF4']],
        [['6 / 2', '6 / 2'], ['Square Planar', 'مربع مستوٍ'], ['90°', '90°'], ['XeF4', 'XeF4']],
      ],
    ],
    cards: [
      ['Formal Charge', 'الشحنة الرسمية', '\\(FC = V - N_{\\text{nb}} - \\frac{1}{2}N_b\\)', '\\(FC = V - N_{\\text{nb}} - \\frac{1}{2}N_b\\)'],
      ['Bond Order (Resonance)', 'رتبة الرابطة بالرنين', '\\(\\text{BO} = \\text{total shared pairs} / \\text{bond sites}\\)', 'مجموع أزواج الربط مقسوماً على عدد مواقع الرابطة'],
      ['Sigma & Pi Count', 'عدّ روابط سيجما وباي', 'Single=1σ, Double=1σ+1π, Triple=1σ+2π', 'أحادية=1σ، ثنائية=1σ+1π، ثلاثية=1σ+2π'],
      ['Interstitial Alloy', 'سبيكة خلالية', 'Small atoms (C) fill voids in host metal (Fe) → stiffer', 'ذرات صغيرة كالكربون تملأ فجوات الفلز فتزيد صلابته'],
      ['Ionic Conductivity', 'توصيل المركبات الأيونية', 'Conducts only when molten or aqueous (mobile ions)', 'توصّل الكهرباء فقط في الحالة المصهورة أو المحلول المائي'],
    ],
    worked: [
      ['Formal Charge Selection', 'اختيار التركيب بالشحنة الرسمية', 'Determine the preferred Lewis structure of \\(\\text{OCN}^-\\) using formal charges.', 'حدد تركيب لويس المفضل لأيون \\(\\text{OCN}^-\\) باستخدام الشحنة الرسمية.', 'Structure \\([\\text{O}-\\text{C}\\equiv\\text{N}]^-\\) gives FC(O)=-1, FC(C)=0, FC(N)=0, placing the -1 charge on the more electronegative O atom.', 'التركيب \\([\\text{O}-\\text{C}\\equiv\\text{N}]^-\\) يعطي شحنة رسمية -1 على الأكسجين الأعلى سالبية كهربائية وصفر على الكربون والنيتروجين.'],
      ['Resonance Bond Order', 'رتبة الرابطة بالرنين', 'Calculate the C–O bond order in the carbonate ion \\(\\text{CO}_3^{2-}\\).', 'احسب رتبة الرابطة C–O في أيون الكربونات \\(\\text{CO}_3^{2-}\\).', 'Three equivalent resonance structures share 4 bonding pairs across 3 C–O positions → bond order \\(= 4/3 = 1.33\\).', 'تشترك ثلاث بنيات رنين متكافئة في 4 أزواج ربط عبر 3 مواقع فرتبة الرابطة \\(4/3 = 1.33\\).'],
      ['Hybridization & Pi Bonds', 'التهجين وروابط باي', 'In acrylonitrile \\(\\text{H}_2\\text{C}=\\text{CH}-\\text{C}\\equiv\\text{N}\\), count total \\(\\sigma\\) and \\(\\pi\\) bonds and give the nitrile carbon hybridization.', 'في جزيء \\(\\text{H}_2\\text{C}=\\text{CH}-\\text{C}\\equiv\\text{N}\\) احسب روابط سيجما وباي وحدد تهجين كربون السيانيد.', 'There are 6 \\(\\sigma\\) bonds and 3 \\(\\pi\\) bonds (1 in C=C, 2 in C≡N). The nitrile C has 2 domains → \\(sp\\) hybridized.', 'يوجد 6 روابط سيجما و3 روابط باي، وكربون السيانيد يمتلك مجالين إلكترونيين فتهجينه \\(sp\\).'],
      ['Polarity of XeF4 vs SF4', 'قطبية XeF4 مقابل SF4', 'Explain why \\(\\text{SF}_4\\) is polar while \\(\\text{XeF}_4\\) is nonpolar.', 'فسّر لماذا \\(\\text{SF}_4\\) قطبي بينما \\(\\text{XeF}_4\\) غير قطبي.', '\\(\\text{SF}_4\\) is seesaw (5 domains, 1 LP), so bond dipoles do not cancel. \\(\\text{XeF}_4\\) is square planar (6 domains, 2 trans LP), so all four Xe–F dipoles cancel symmetrically.', '\\(\\text{SF}_4\\) شكله أرجوحة غير متماثل فتبقى محصلة قطبية، بينما \\(\\text{XeF}_4\\) مربع مستوٍ متماثل فتلغي عزوم الروابط بعضها.'],
    ],
    practice: [
      ['Predict the molecular geometry and polarity of \\(\\text{ClF}_3\\).', 'توقع الشكل الجزيئي والقطبية لجزيء \\(\\text{ClF}_3\\).', 'Cl has 3 bonding pairs and 2 lone pairs (5 domains) → T-shaped geometry, asymmetric, therefore polar.', 'يمتلك الكلور 3 أزواج رابطة وزوجين حرين (5 مجالات) فشكله حرف T غير متماثل وهو قطبي.', [['Count 28 valence electrons.', 'احسب 28 إلكترون تكافؤ.'], ['Place 2 lone pairs equatorially.', 'ضع الزوجين الحرين في الوضع الاستوائي.'], ['Check symmetry of dipoles.', 'تحقق من تماثل عزوم الروابط.']]],
      ['Compare lattice energy of \\(\\text{KCl}\\) vs \\(\\text{NaF}\\).', 'قارن طاقة الشبكة البلورية بين \\(\\text{KCl}\\) و\\(\\text{NaF}\\).', 'Both are +1/-1 salts, but \\(\\text{Na}^+\\) and \\(\\text{F}^-\\) have smaller ionic radii, yielding smaller \\(r\\) and much higher lattice energy for \\(\\text{NaF}\\).', 'كلاهما ملح أحادي الشحنة، لكن نصفي قطري أيوني NaF أصغر، لذا المسافة أقل وطاقة الشبكة أعلى في NaF.', [['Compare ion charges first.', 'قارن شحنات الأيونات أولاً.'], ['Compare ionic radii r.', 'قارن أنصاف الأقطار الأيونية.'], ['Apply Coulomb law.', 'طبّق قانون كولوم.']]],
      ['What is the formal charge on sulfur in sulfate \\(\\text{SO}_4^{2-}\\) with two S=O and two S–O bonds?', 'ما الشحنة الرسمية للكبريت في \\(\\text{SO}_4^{2-}\\) بوجود رابطتين ثنائيتين ورابطتين أحاديتين؟', 'Sulfur has 6 valence electrons, 0 nonbonding electrons, and 6 bonds (12 shared electrons) → \\(FC = 6 - 0 - 6 = 0\\).', 'للكبريت 6 إلكترونات تكافؤ ولا أزواج حرة و6 روابط، لذا \\(FC = 6 - 0 - 6 = 0\\).', [['Recall V = 6 for sulfur.', 'تذكر أن V=6 للكبريت.'], ['Count 6 total bonds around S.', 'احسب 6 روابط حول الكبريت.'], ['Compute FC = V - nb - b/2.', 'طبّق معادلة الشحنة الرسمية.']]],
      ['Why is steel (Fe + C) harder and less malleable than pure iron?', 'لماذا الفولاذ (حديد + كربون) أصلب وأقل قابلية للطرق من الحديد النقي؟', 'Small carbon atoms fit into interstitial spaces between Fe atoms, distorting lattice planes and restricting metal-layer sliding.', 'تدخل ذرات الكربون الصغيرة في الفجوات الخلالية بين ذرات الحديد فتعيق انزلاق الطبقات الفلزية.', [['Identify alloy type (interstitial).', 'حدد نوع السبيكة (خلالية).'], ['Compare radii of C and Fe.', 'قارن نصف قطر الكربون بالحديد.'], ['Link to slip-plane resistance.', 'اربط ذلك بمقاومة انزلاق الطبقات.']]],
      ['Why does solid NaCl fail to conduct electricity while aqueous NaCl conducts well?', 'لماذا لا يوصل NaCl الصلب الكهرباء بينما يوصلها محلوله المائي؟', 'In solid NaCl ions are locked in a rigid crystal lattice; when dissolved in water, hydrated \\(\\text{Na}^+\\) and \\(\\text{Cl}^-\\) ions move freely to carry charge.', 'في الحالة الصلبة تكون الأيونات مقيدة في الشبكة البلورية، وعند الذوبان تتحرر الأيونات المميّهة وتنقل الشحنة.', [['Check mobility of charge carriers.', 'تحقق من حرية حركة حاملات الشحنة.'], ['Distinguish lattice vs hydrated ions.', 'ميّز بين الشبكة الصلبة والأيونات المميّهة.'], ['State what conducts current.', 'وضّح ما الذي ينقل التيار.']]],
    ],
  },
  {
    id: 'apchem-u3',
    titleEn: 'Properties of Substances & Mixtures',
    titleAr: 'خواص المواد والمخاليط والغازات',
    railEn: '3. IMFs & Gases',
    railAr: '3. القوى والغازات',
    unitBadge: 'Unit 3',
    weightBadge: '18–22%',
    domain: 'Unit 3 · Properties of Substances & Mixtures',
    introEn: 'Unit 3 is the highest-weighted unit on the AP Chemistry exam (18–22%), uniting intermolecular forces (IMFs), solid classifications, kinetic molecular theory, ideal/real gases, solutions, chromatography, and Beer-Lambert spectrophotometry.',
    introAr: 'الوحدة الثالثة هي الأعلى وزناً في اختبار AP Chemistry (18–22%)، وتجمع القوى بين الجزيئية وتصنيف المواد الصلبة والنظرية الحركية للغازات والمحاليل والكروماتوغرافيا وقانون بير-لامبرت الطيفي.',
    def: [
      'Definition · Ideal Gas, KMT & Beer-Lambert Law',
      'تعريف · الغاز المثالي والنظرية الحركية وبير-لامبرت',
      'Ideal gases obey \\(PV = nRT\\) with average kinetic energy \\(KE_{\\text{avg}} = \\frac{3}{2}RT\\) depending only on Kelvin temperature. Spectrophotometric absorbance follows \\(A = \\varepsilon b c\\).',
      'تتبع الغازات المثالية \\(PV = nRT\\) بمتوسط طاقة حركية يعتمد على درجة الحرارة المطلقة فقط. ويتبع الامتصاص الطيفي قانون بير-لامبرت \\(A = \\varepsilon b c\\).',
    ],
    fig1: { type: 'plot', title: 'Beer-Lambert Calibration Curve (A = e*b*c)', xl: [0, 0.5], yl: [0, 1.0], fns: [{ expr: '1.8*x', color: '#0284c7' }], pts: [[0.1, 0.18], [0.2, 0.36], [0.3, 0.54], [0.4, 0.72]] },
    fig1Cap: ['Linear absorbance vs molarity curve (slope = εb) enables determination of unknown colored solute concentrations.', 'العلاقة الخطية بين الامتصاص والتركيز المولاري تتيح إيجاد تراكيز المحاليل المجهولة.'],
    core: [
      'London dispersion forces (LDF) exist in all molecules and strengthen with larger, more polarizable electron clouds. Hydrogen bonding occurs when H is covalently bonded to N, O, or F and interacts with a lone pair on N, O, or F.',
      'توجد قوى التشتت اللندنية في جميع الجزيئات وتزداد مع كبر السحابة الإلكترونية وقابليتها للاستقطاب، بينما تنشأ الرابطة الهيدروجينية عند ارتباط H تساهمياً بـ N أو O أو F.',
    ],
    thm: [
      'Key Principle · Real Gas Deviations',
      'مبدأ أساسي · انحرافات الغازات الحقيقية',
      'Real gases deviate most from \\(PV=nRT\\) at high pressure (finite molecular volume makes \\(V_{\\text{real}} > V_{\\text{ideal}}\\)) and low temperature (intermolecular attractions lower wall collision force, making \\(P_{\\text{real}} < P_{\\text{ideal}}\\)).',
      'تنحرف الغازات الحقيقية عند الضغط المرتفع بسبب الحجم الفعلي للجزيئات وعند الحرارة المنخفضة بسبب قوى التجاذب بين الجزيئات التي تقلل الضغط المقاس.',
    ],
    exp: {
      canvasId: 'apchemU3Canvas',
      titleEn: 'Interactive Maxwell-Boltzmann & Ideal Gas Lab',
      titleAr: 'مختبر ماكسويل-بولتزمان والغاز المثالي',
      ariaEn: 'Interactive Maxwell-Boltzmann speed distribution and ideal gas simulator',
      ariaAr: 'محاكي تفاعلي لتوزيع ماكسويل-بولتزمان وسرعات الغاز المثالي',
      capEn: 'Temperature and molar mass effects on root-mean-square speed and pressure',
      capAr: 'أثر درجة الحرارة والكتلة المولية على السرعة الجذرية والضغط',
      controls: [
        { id: 'apchemU3T', labelEn: 'Temperature (K)', labelAr: 'درجة الحرارة (K)', min: 200, max: 800, value: 300, step: 25, dispId: 'apchemU3TVal', dispVal: '300 K' },
        { id: 'apchemU3M', labelEn: 'Molar Mass (g/mol)', labelAr: 'الكتلة المولية', min: 4, max: 64, value: 28, step: 4, dispId: 'apchemU3MVal', dispVal: '28 g/mol' },
      ],
      readouts: [
        ['apchemU3Vrms', 'RMS Speed', 'السرعة الجذرية', '517 m/s'],
        ['apchemU3KE', 'Avg Molar KE', 'متوسط الطاقة الحركية', '3.74 kJ/mol'],
        ['apchemU3P', 'Pressure (1 mol, 10 L)', 'الضغط (1 مول، 10 لتر)', '2.46 atm'],
      ],
      noteEn: 'Raise T to broaden and flatten the speed curve rightward; increase molar mass M to shift the peak toward lower speeds.',
      noteAr: 'ارفع الحرارة لتوسيع منحنى السرعات نحو اليمين، وزِد الكتلة المولية لإزاحة القمة نحو سرعات أقل.',
    },
    fig2: { type: 'bars', title: 'Normal Boiling Points Driven by IMFs (K)', bars: [{ label: 'CH4 (LDF)', value: 112 }, { label: 'H2S (Dipole)', value: 213 }, { label: 'NH3 (H-bond)', value: 240 }, { label: 'H2O (2 H-bonds)', value: 373 }] },
    fig2Cap: ['Water boils far higher than H2S because each H2O molecule forms an extensive network of hydrogen bonds.', 'يغلي الماء عند حرارة أعلى بكثير من H2S بسبب شبكة الروابط الهيدروجينية القوية.'],
    deep: [
      'In paper or thin-layer chromatography, \\(R_f = d_{\\text{solute}} / d_{\\text{solvent}}\\). Polar solutes travel farther with polar mobile phases and stick tighter to polar stationary phases.',
      'في الكروماتوغرافيا يُعرّف معامل الإعاقة \\(R_f = d_{\\text{solute}} / d_{\\text{solvent}}\\)، وتنجذب المذابات القطبية أكثر للطور المتوافق معها في القطبية.',
    ],
    warn: [
      'AP FRQ Pitfall · Breaking Covalent Bonds vs IMFs',
      'خطأ شائع · كسر الروابط التساهمية مقابل القوى البينية',
      'Boiling molecular substances (like \\(\\text{H}_2\\text{O}\\) or \\(\\text{I}_2\\)) NEVER breaks intramolecular covalent bonds; it only overcomes intermolecular attractions between intact molecules.',
      'غليان المواد الجزيئية لا يكسر الروابط التساهمية داخل الجزيء أبداً، بل يتغلب فقط على القوى بين الجزيئات.',
    ],
    pf: [
      'Error Analysis · Wet Cuvette in Beer-Lambert Lab',
      'تحليل الخطأ · خلية مبللة في تجربة بير-لامبرت',
      'Rinsing a cuvette with distilled water instead of the sample dilutes concentration \\(c\\), lowering measured absorbance \\(A\\) and causing the calculated concentration to be artificially low.',
      'شطف الخلية بالماء المقطر بدل العينة يخفف التركيز \\(c\\) فيقل الامتصاص المقاس \\(A\\) ويعطي تركيزاً محسوباً أقل من الحقيقي.',
    ],
    tip: [
      'Exam Strategy · Solid Type Identification',
      'استراتيجية · تصنيف المواد الصلبة',
      'High melting point + conducts only when molten/aqueous = ionic; high MP + never conducts + very hard = covalent network (SiO2, diamond); low MP + soft = molecular.',
      'انصهار عالٍ وتوصيل بالمصهور = أيوني؛ انصهار عالٍ وعدم توصيل = شبكي تساهمي؛ انصهار منخفض ولين = جزيئي.',
    ],
    table: [
      'Four Classes of Crystalline Solids',
      'الأصناف الأربعة للمواد الصلبة البلورية',
      [['Solid Type', 'نوع الصلب'], ['Particles & Forces', 'الجسيمات والقوى'], ['Melting Point', 'درجة الانصهار'], ['Conductivity', 'التوصيل الكهربائي']],
      [
        [['Ionic (NaCl)', 'أيوني'], ['Cations/anions · Coulomb', 'أيونات · جذب كولومي'], ['High', 'مرتفعة'], ['Molten / aqueous only', 'مصهور أو محلول فقط']],
        [['Molecular (I2)', 'جزيئي'], ['Molecules · IMFs', 'جزيئات · قوى بينية'], ['Low', 'منخفضة'], ['None', 'غير موصل']],
        [['Covalent Network', 'شبكي تساهمي'], ['Atoms · covalent bonds', 'ذرات · روابط تساهمية'], ['Very High', 'عالية جداً'], ['None (except graphite)', 'غير موصل إلا الجرافيت']],
        [['Metallic (Cu)', 'فلزي'], ['Cations + sea of e-', 'أيونات موجبة وبحر إلكترونات'], ['Moderate–High', 'متوسطة–عالية'], ['Solid & liquid', 'صلب وسائل']],
      ],
    ],
    cards: [
      ['Ideal Gas Law', 'قانون الغاز المثالي', '\\(PV = nRT\\), \\(R = 0.08206\\,\\text{L}\\cdot\\text{atm}/(\\text{mol}\\cdot\\text{K})\\)', '\\(PV = nRT\\) حيث \\(R = 0.08206\\)'],
      ['Dalton Partial Pressure', 'قانون دالتون للضغوط الجزئية', '\\(P_A = X_A P_{\\text{total}}\\)', '\\(P_A = X_A P_{\\text{total}}\\)'],
      ['Beer-Lambert Law', 'قانون بير-لامبرت', '\\(A = \\varepsilon b c\\)', '\\(A = \\varepsilon b c\\)'],
      ['Photon Energy', 'طاقة الفوتون', '\\(E = h\\nu = hc/\\lambda\\)', '\\(E = h\\nu = hc/\\lambda\\)'],
      ['Dilution Equation', 'معادلة التخفيف', '\\(M_1 V_1 = M_2 V_2\\)', '\\(M_1 V_1 = M_2 V_2\\)'],
    ],
    worked: [
      ['Gas Density & Molar Mass', 'كثافة الغاز والكتلة المولية', 'A gas has density \\(1.96\\,\\text{g/L}\\) at \\(273\\,\\text{K}\\) and \\(1.00\\,\\text{atm}\\). Calculate its molar mass.', 'غاز كثافته \\(1.96\\,\\text{g/L}\\) عند \\(273\\,\\text{K}\\) وضغط \\(1.00\\,\\text{atm}\\). احسب كتلته المولية.', '\\(M = \\frac{dRT}{P} = \\frac{1.96(0.08206)(273)}{1.00} = 43.9\\,\\text{g/mol}\\) (consistent with \\(\\text{CO}_2\\)).', '\\(M = dRT/P = 43.9\\,\\text{g/mol}\\) وهو ما يتطابق مع \\(\\text{CO}_2\\).'],
      ['Dalton Partial Pressures', 'الضغوط الجزئية لدالتون', 'A rigid flask holds 0.40 mol He and 0.60 mol Ar at total pressure 5.0 atm. Find \\(P_{\\text{He}}\\).', 'دورق صلب يحوي 0.40 mol هيليوم و0.60 mol أرجون بضغط كلي 5.0 atm. أوجد الضغط الجزئي للهيليوم.', '\\(X_{\\text{He}} = 0.40 / 1.00 = 0.40\\), so \\(P_{\\text{He}} = 0.40 \\times 5.0 = 2.0\\,\\text{atm}\\).', 'الكسر المولي للهيليوم 0.40 وبضربه في 5.0 ينتج \\(P_{\\text{He}} = 2.0\\,\\text{atm}\\).'],
      ['Beer-Lambert Concentration', 'حساب التركيز بقانون بير-لامبرت', 'A \\(\\text{CuSO}_4\\) standard of \\(0.20\\,\\text{M}\\) has absorbance 0.48 in a 1.0 cm cuvette. What is the concentration of an unknown with absorbance 0.72?', 'محلول قياسي تركيزه \\(0.20\\,\\text{M}\\) امتصاصه 0.48 في خلية 1.0 cm. ما تركيز محلول مجهول امتصاصه 0.72؟', 'Since \\(A \\propto c\\), \\(c = 0.20 \\times (0.72 / 0.48) = 0.30\\,\\text{M}\\).', 'بما أن الامتصاص يتناسب طردياً مع التركيز فإن \\(c = 0.20 \\times (0.72/0.48) = 0.30\\,\\text{M}\\).'],
      ['Comparing IMF Boiling Points', 'مقارنة درجات الغليان بالقوى البينية', 'Explain why \\(\\text{I}_2\\) is a solid at room temperature while \\(\\text{Cl}_2\\) is a gas.', 'فسّر لماذا \\(\\text{I}_2\\) صلب في حرارة الغرفة بينما \\(\\text{Cl}_2\\) غاز.', 'Both are nonpolar with only LDF, but \\(\\text{I}_2\\) has far more electrons and a larger, more polarizable electron cloud, giving stronger LDF.', 'كلاهما غير قطبي بقوى تشتت فقط، لكن \\(\\text{I}_2\\) يمتلك سحابة إلكترونية أكبر وأكثر قابلية للاستقطاب مما يقوي قوى التشتت.'],
    ],
    practice: [
      ['At 300 K, how does the average kinetic energy of \\(\\text{He}\\) compare with \\(\\text{O}_2\\)?', 'عند 300 K كيف تقارن متوسط الطاقة الحركية للهيليوم مع الأكسجين؟', 'They are identical because average translational kinetic energy \\(\\frac{3}{2}k_B T\\) depends only on Kelvin temperature, though He moves faster.', 'متساويتان تماماً لأن متوسط الطاقة الحركية يعتمد على درجة الحرارة المطلقة فقط، وإن كان الهيليوم أسرع حركة.', [['Recall KMT energy formula.', 'تذكر قانون الطاقة الحركية للغازات.'], ['Check if molar mass enters KE_avg.', 'تحقق هل تدخل الكتلة المولية في متوسط الطاقة.'], ['Distinguish speed vs kinetic energy.', 'ميّز بين السرعة والطاقة الحركية.']]],
      ['Calculate the volume of 0.50 mol of an ideal gas at 2.0 atm and 400 K.', 'احسب حجم 0.50 mol من غاز مثالي عند 2.0 atm و400 K.', '\\(V = nRT/P = (0.50)(0.08206)(400)/2.0 = 8.21\\,\\text{L}\\).', '\\(V = nRT/P = 8.21\\,\\text{L}\\).', [['Write PV = nRT.', 'اكتب PV = nRT.'], ['Substitute R = 0.08206.', 'عوّض R = 0.08206.'], ['Divide by P = 2.0 atm.', 'اقسم على الضغط 2.0 atm.']]],
      ['A photon has wavelength 500 nm. Compute its energy in joules.', 'فوتون طوله الموجي 500 nm. احسب طاقته بالجول.', '\\(E = hc/\\lambda = (6.626\\times10^{-34})(3.00\\times10^8)/(5.00\\times10^{-7}) = 3.98\\times10^{-19}\\,\\text{J}\\).', '\\(E = hc/\\lambda = 3.98\\times10^{-19}\\,\\text{J}\\).', [['Convert 500 nm to meters.', 'حوّل 500 nm إلى متر.'], ['Use E = hc / lambda.', 'استخدم E = hc / lambda.'], ['Multiply h and c carefully.', 'اضرب الثوابت بدقة.']]],
      ['Why is ethanol (\\(\\text{CH}_3\\text{CH}_2\\text{OH}\\)) miscible with water while hexane is not?', 'لماذا يمتزج الإيثانول بالماء بينما لا يمتزج الهكسان؟', 'Ethanol forms hydrogen bonds with water via its –OH group; hexane only has LDF, which cannot compensate for breaking water–water H-bonds.', 'يكوّن الإيثانول روابط هيدروجينية مع الماء عبر مجموعة –OH، بينما يقتصر الهكسان على قوى التشتت الضعيفة.', [['Identify IMFs in water, ethanol, hexane.', 'حدد القوى البينية في المواد الثلاث.'], ['Compare solute-solvent attraction.', 'قارن تجاذب المذاب والمذيب.'], ['Explain why water H-bonds persist.', 'فسّر بقاء روابط الماء الهيدروجينية.']]],
      ['How many mL of 6.0 M HCl are needed to prepare 250 mL of 0.30 M HCl?', 'كم mL من HCl بتركيز 6.0 M يلزم لتحضير 250 mL بتركيز 0.30 M؟', '\\(V_1 = M_2 V_2 / M_1 = (0.30)(250)/6.0 = 12.5\\,\\text{mL}\\).', '\\(V_1 = (0.30)(250)/6.0 = 12.5\\,\\text{mL}\\).', [['Apply M1V1 = M2V2.', 'طبّق M1V1 = M2V2.'], ['Solve for V1 in mL.', 'احسب V1 بوحدة mL.'], ['Check reasonableness (small volume).', 'تحقق من معقولية الناتج.']]],
    ],
  },
  {
    id: 'apchem-u4',
    titleEn: 'Chemical Reactions & Stoichiometry',
    titleAr: 'التفاعلات الكيميائية والحسابات الكيميائية',
    railEn: '4. Reactions & Stoich',
    railAr: '4. التفاعلات والمولات',
    unitBadge: 'Unit 4',
    weightBadge: '7–9%',
    domain: 'Unit 4 · Chemical Reactions',
    introEn: 'Unit 4 masters particulate representations, net ionic equations, limiting-reactant stoichiometry, gravimetric and redox titrations, and Brønsted-Lowry proton transfers.',
    introAr: 'تركز الوحدة الرابعة على التمثيل الجسيمي والمعادلات الأيونية الصافية وحسابات المادة المحددة ومعايرات الترسيب والأكسدة والاختزال وتفاعلات برونستد-لوري.',
    def: [
      'Definition · Net Ionic & Redox Half-Reactions',
      'تعريف · المعادلة الأيونية الصافية وأنصاف تفاعلات الأكسدة',
      'Net ionic equations eliminate spectator ions that remain unchanged in aqueous solution. Redox reactions transfer electrons, balanced by charge and atoms in acidic or basic half-reactions.',
      'تحذف المعادلة الأيونية الصافية الأيونات المتفرجة غير المتغيرة في المحلول. وتوازن تفاعلات الأكسدة والاختزال بنقل الإلكترونات والشحنة والذرات في أنصاف التفاعل.',
    ],
    fig1: { type: 'bars', title: 'Limiting Reactant Stoichiometry (2 H2 + O2 -> 2 H2O)', bars: [{ label: 'H2 Initial (mol)', value: 5 }, { label: 'O2 Initial (mol)', value: 3 }, { label: 'H2O Formed (mol)', value: 5 }, { label: 'O2 Excess (mol)', value: 0.5 }] },
    fig1Cap: ['With 5.0 mol H2 and 3.0 mol O2, H2 is completely consumed (limiting) leaving 0.5 mol excess O2.', 'عند تفاعل 5 مول هيدروجين مع 3 مول أكسجين ينفد الهيدروجين كلياً ويبقى 0.5 مول فائض من الأكسجين.'],
    core: [
      'Always recall the universal solubility rule on AP Chemistry: all sodium (\\(\\text{Na}^+\\)), potassium (\\(\\text{K}^+\\)), ammonium (\\(\\text{NH}_4^+\\)), and nitrate (\\(\\text{NO}_3^-\\)) salts are soluble in water.',
      'تذكر قاعدة الذوبانية المعتمدة في AP Chemistry: جميع أملاح الصوديوم والبوتاسيوم والأمونيوم والنترات ذائبة تماماً في الماء.',
    ],
    thm: [
      'Equivalence Principle · Volumetric Titration',
      'مبدأ التكافؤ · المعايرة الحجمية',
      'At the equivalence point, stoichiometric moles of titrant equal moles of analyte: \\(\\frac{M_a V_a}{\\nu_a} = \\frac{M_b V_b}{\\nu_b}\\). Percent yield equals \\(\\frac{\\text{actual}}{\\text{theoretical}} \\times 100\\%\\).',
      'عند نقطة التكافؤ تتكافأ المولات الموزونة للمعاير والمحلل \\(\\frac{M_a V_a}{\\nu_a} = \\frac{M_b V_b}{\\nu_b}\\) وتُحسب النسبة المئوية للمردود بقسمة الفعلي على النظري.',
    ],
    exp: {
      canvasId: 'apchemU4Canvas',
      titleEn: 'Interactive Limiting Reactant & Titration Lab',
      titleAr: 'مختبر المادة المحددة والمعايرة التفاعلي',
      ariaEn: 'Interactive stoichiometry limiting reactant and yield simulator',
      ariaAr: 'محاكي تفاعلي للمادة المحددة والمردود الكيميائي',
      capEn: 'Reactant moles, limiting species, excess remaining, and product yield',
      capAr: 'مولات المتفاعلات والمادة المحددة والفائض والناتج',
      controls: [
        { id: 'apchemU4A', labelEn: 'Moles Fe (4Fe+3O2)', labelAr: 'مولات الحديد', min: 1, max: 12, value: 6, step: 1, dispId: 'apchemU4AVal', dispVal: '6 mol' },
        { id: 'apchemU4B', labelEn: 'Moles O2', labelAr: 'مولات الأكسجين', min: 1, max: 12, value: 5, step: 1, dispId: 'apchemU4BVal', dispVal: '5 mol' },
      ],
      readouts: [
        ['apchemU4Lim', 'Limiting Reactant', 'المادة المحددة', 'Fe'],
        ['apchemU4Prod', 'Fe2O3 Produced', 'الناتج Fe2O3', '3.00 mol'],
        ['apchemU4Exc', 'Excess Left', 'الفائض المتبقي', '0.50 mol O2'],
      ],
      noteEn: 'Vary initial moles of Fe and O2 in 4Fe + 3O2 → 2Fe2O3 to watch the limiting reagent flip across the stoichiometric ratio.',
      noteAr: 'غيّر مولات الحديد والأكسجين لملاحظة تغيّر المادة المحددة عند تجاوز النسبة المتكافئة.',
    },
    fig2: { type: 'table', headers: ['Half-Reaction Step', 'Acidic Solution Procedure'], rows: [['1. Atoms', 'Balance non-O/H atoms first'], ['2. Oxygen', 'Add H2O to O-deficient side'], ['3. Hydrogen', 'Add H+ to H-deficient side'], ['4. Charge', 'Add e- to more positive side']] },
    fig2Cap: ['Four-step acidic half-reaction method guarantees both mass and charge conservation.', 'الطريقة الرباعية لموازنة أنصاف التفاعل في الوسط الحمضي تضمن حفظ الكتلة والشحنة.'],
    deep: [
      'In gravimetric analysis, incomplete drying of a precipitate leaves trapped water, inflating measured precipitate mass and calculated analyte percentage.',
      'في التحليل الوزني يؤدي عدم تجفيف الراسب تماماً إلى بقاء ماء محصور مما يرفع الكتلة المقاسة والنسبة المئوية المحسوبة للمحلل.',
    ],
    warn: [
      'AP FRQ Pitfall · Weak Acids Stay Intact in Net Ionic Equations',
      'خطأ شائع · الأحماض الضعيفة لا تُفكك في المعادلة الصافية',
      'Only strong electrolytes (strong acids, strong bases, soluble ionic salts) dissociate into ions. Write weak acids like \\(\\text{HF}\\) or \\(\\text{CH}_3\\text{COOH}\\) as neutral molecules.',
      'تتفكك الإلكتروليتات القوية فقط؛ أما الأحماض الضعيفة مثل \\(\\text{CH}_3\\text{COOH}\\) فتُكتب كجزيئات متعادلة في المعادلة الأيونية الصافية.',
    ],
    pf: [
      'Error Analysis · Air Bubble in Buret Tip',
      'تحليل الخطأ · فقاعة هواء في طرف السحاحة',
      'If an air bubble exits the buret tip during titration, the recorded volume of titrant is larger than the volume actually delivered, artificially inflating calculated analyte molarity.',
      'خروج فقاعة هواء من السحاحة أثناء المعايرة يجعل الحجم المسجل أكبر من الحقيقي مما يضخم تركيز المحلل المحسوب.',
    ],
    tip: [
      'Exam Strategy · Oxidation State Shortcuts',
      'استراتيجية · حساب أعداد الأكسدة سريعاً',
      'Assign F = -1, Group 1 = +1, Group 2 = +2, H = +1 (with nonmetals), O = -2 (except peroxides -1), and verify the sum equals the overall ion charge.',
      'ثبّت الفلور -1 والقلويات +1 والهيدروجين +1 والأكسجين -2 وتأكد أن المجموع يساوي الشحنة الكلية للأيون.',
    ],
    table: [
      'AP Chemistry Reaction Classification',
      'تصنيف التفاعلات في AP Chemistry',
      [['Class', 'النوع'], ['Signature', 'العلامة المميزة'], ['Example', 'مثال']],
      [
        [['Precipitation', 'ترسيب'], ['Insoluble solid forms', 'تكوّن راسب صلب'], ['Ag+ + Cl- → AgCl(s)', 'Ag+ + Cl- → AgCl(s)']],
        [['Acid-Base', 'حمض وقاعدة'], ['H+ transfer', 'انتقال بروتون H+'], ['HF + OH- → F- + H2O', 'HF + OH- → F- + H2O']],
        [['Redox', 'أكسدة واختزال'], ['Oxidation number change', 'تغيّر عدد الأكسدة'], ['MnO4- + 5Fe2+ + 8H+ → ...', 'MnO4- + 5Fe2+ + 8H+ → ...']],
      ],
    ],
    cards: [
      ['Always-Soluble Ions', 'الأيونات الذائبة دائماً', '\\(\\text{Na}^+, \\text{K}^+, \\text{NH}_4^+, \\text{NO}_3^-\\)', '\\(\\text{Na}^+, \\text{K}^+, \\text{NH}_4^+, \\text{NO}_3^-\\)'],
      ['Percent Yield', 'النسبة المئوية للمردود', '\\(\\%\\text{Yield} = (\\text{Actual}/\\text{Theoretical})\\times 100\\%\\)', '(المردود الفعلي ÷ النظري) × 100%'],
      ['OIL RIG', 'تذكر الأكسدة والاختزال', 'Oxidation Is Loss of e-; Reduction Is Gain of e-', 'الأكسدة فقد إلكترونات والاختزال اكتساب إلكترونات'],
      ['Titration Equivalence', 'نقطة التكافؤ بالمعايرة', 'Stoichiometric moles titrant = moles analyte', 'مولات المعاير تكافئ مولات المحلل حسب المعادلة'],
      ['Gravimetric Precipitate', 'التحليل الوزني', 'Mass of dry AgCl yields moles of Cl- in sample', 'كتلة الراسب الجاف تحدد مولات الأيون في العينة'],
    ],
    worked: [
      ['Net Ionic Precipitation', 'معادلة أيونية صافية للترسيب', 'Write the balanced net ionic equation for mixing aqueous \\(\\text{Pb(NO}_3)_2\\) and \\(\\text{KI}\\).', 'اكتب المعادلة الأيونية الصافية لخلط محلولي \\(\\text{Pb(NO}_3)_2\\) و\\(\\text{KI}\\).', '\\(\\text{K}^+\\) and \\(\\text{NO}_3^-\\) are spectators, giving \\(\\text{Pb}^{2+}(aq) + 2\\text{I}^-(aq) \\to \\text{PbI}_2(s)\\).', 'بحذف الأيونات المتفرجة نحصل على \\(\\text{Pb}^{2+}(aq) + 2\\text{I}^-(aq) \\to \\text{PbI}_2(s)\\).'],
      ['Redox Titration', 'معايرة الأكسدة والاختزال', '25.0 mL of \\(\\text{Fe}^{2+}\\) requires 20.0 mL of \\(0.020\\,\\text{M}\\,\\text{MnO}_4^-\\) (1:5 mole ratio). Find \\([\\text{Fe}^{2+}]\\).', 'يلزم 20.0 mL من برمنجنات بتركيز 0.020 M لمعايرة 25.0 mL من \\(\\text{Fe}^{2+}\\) بنسبة 1:5. أوجد تركيز الحديد.', '\\(n(\\text{MnO}_4^-) = 4.0\\times10^{-4}\\,\\text{mol} \\Rightarrow n(\\text{Fe}^{2+}) = 2.0\\times10^{-3}\\,\\text{mol} \\Rightarrow [\\text{Fe}^{2+}] = 0.080\\,\\text{M}\\).', 'مولات البرمنجنات \\(4.0\\times10^{-4}\\) فتكون مولات الحديد \\(2.0\\times10^{-3}\\) والتركيز \\(0.080\\,\\text{M}\\).'],
      ['Limiting Reactant Mass', 'كتلة الناتج من المادة المحددة', 'Mix 10.8 g Al (27.0 g/mol) with 16.0 g \\(\\text{O}_2\\) (32.0 g/mol) in \\(4\\text{Al}+3\\text{O}_2\\to 2\\text{Al}_2\\text{O}_3\\). Find moles \\(\\text{Al}_2\\text{O}_3\\).', 'خُلط 10.8 g ألومنيوم مع 16.0 g أكسجين لتكوين \\(\\text{Al}_2\\text{O}_3\\). احسب مولات الناتج.', '0.40 mol Al produces 0.20 mol product; 0.50 mol \\(\\text{O}_2\\) could produce 0.33 mol. Al limits → 0.20 mol \\(\\text{Al}_2\\text{O}_3\\).', 'يعطي الألومنيوم 0.20 mol ناتجاً فقط وهو المادة المحددة، فالناتج 0.20 mol.'],
      ['Oxidation State in Dichromate', 'عدد الأكسدة في ثاني كرومات', 'Find the oxidation number of Cr in \\(\\text{Cr}_2\\text{O}_7^{2-}\\).', 'أوجد عدد أكسدة الكروم في \\(\\text{Cr}_2\\text{O}_7^{2-}\\).', '\\(2x + 7(-2) = -2 \\Rightarrow 2x = 12 \\Rightarrow x = +6\\).', '\\(2x - 14 = -2\\) ومنه عدد أكسدة الكروم \\(+6\\).'],
    ],
    practice: [
      ['Write the net ionic equation for \\(\\text{CH}_3\\text{COOH}(aq) + \\text{NaOH}(aq)\\).', 'اكتب المعادلة الأيونية الصافية لتفاعل حمض الخليك مع NaOH.', '\\(\\text{CH}_3\\text{COOH}(aq) + \\text{OH}^-(aq) \\to \\text{CH}_3\\text{COO}^-(aq) + \\text{H}_2\\text{O}(l)\\).', '\\(\\text{CH}_3\\text{COOH}(aq) + \\text{OH}^-(aq) \\to \\text{CH}_3\\text{COO}^-(aq) + \\text{H}_2\\text{O}(l)\\).', [['Keep weak acid undissociated.', 'أبقِ الحمض الضعيف غير مفكك.'], ['Remove spectator Na+.', 'احذف أيون Na+ المتفرج.'], ['Check charge balance.', 'تحقق من توازن الشحنة.']]],
      ['Find the oxidation number of Mn in \\(\\text{MnO}_4^-\\).', 'احسب عدد أكسدة المنغنيز في \\(\\text{MnO}_4^-\\).', '\\(x + 4(-2) = -1 \\Rightarrow x = +7\\).', '\\(x - 8 = -1 \\Rightarrow x = +7\\).', [['Set O = -2.', 'ضع O = -2.'], ['Equate sum to -1.', 'ساوِ المجموع بـ -1.'], ['Solve for x.', 'أوجد قيمة x.']]],
      ['If theoretical yield is 12.5 g and actual yield is 10.0 g, find percent yield.', 'إذا كان المردود النظري 12.5 g والفعلي 10.0 g فما النسبة المئوية للمردود؟', '\\((10.0 / 12.5) \\times 100\\% = 80.0\\%\\).', '\\((10.0 / 12.5) \\times 100\\% = 80.0\\%\\).', [['Divide actual by theoretical.', 'اقسم الفعلي على النظري.'], ['Multiply by 100%.', 'اضرب في 100%.'], ['Keep 3 sig figs.', 'حافظ على 3 أرقام معنوية.']]],
      ['How many electrons are transferred per \\(\\text{MnO}_4^-\\) reduced to \\(\\text{Mn}^{2+}\\)?', 'كم إلكتروناً يُكتسب عند اختزال \\(\\text{MnO}_4^-\\) إلى \\(\\text{Mn}^{2+}\\)؟', 'Mn drops from +7 to +2, gaining 5 electrons per permanganate ion.', 'ينخفض عدد أكسدة المنغنيز من +7 إلى +2 أي يكتسب 5 إلكترونات.', [['Find initial oxidation state (+7).', 'أوجد عدد الأكسدة الابتدائي (+7).'], ['Find final oxidation state (+2).', 'أوجد عدد الأكسدة النهائي (+2).'], ['Take difference.', 'احسب الفرق.']]],
      ['In gravimetric Cl- analysis, 1.433 g AgCl (143.3 g/mol) is collected. How many moles of Cl- were in the sample?', 'في تحليل وزني للكلوريد جُمِع 1.433 g من AgCl. كم مولاً من Cl- كان في العينة؟', '\\(1.433 / 143.3 = 0.01000\\,\\text{mol AgCl} = 0.01000\\,\\text{mol Cl}^-\\).', '\\(1.433 / 143.3 = 0.01000\\,\\text{mol}\\).', [['Divide mass by molar mass of AgCl.', 'اقسم الكتلة على الكتلة المولية لـ AgCl.'], ['Use 1:1 Cl- to AgCl stoichiometry.', 'استخدم نسبة 1:1.'], ['Report 0.0100 mol.', 'اكتب الناتج 0.0100 mol.']]],
    ],
  },
  {
    id: 'apchem-u5',
    titleEn: 'Chemical Kinetics',
    titleAr: 'الحركية الكيميائية',
    railEn: '5. Kinetics',
    railAr: '5. الحركية',
    unitBadge: 'Unit 5',
    weightBadge: '7–9%',
    domain: 'Unit 5 · Kinetics',
    introEn: 'Unit 5 analyzes differential and integrated rate laws (0th, 1st, 2nd order), constant first-order half-life, collision theory, Arrhenius activation energy, multistep reaction mechanisms, and catalysis.',
    introAr: 'تحلل الوحدة الخامسة قوانين السرعة التفاضلية والمتكاملة (الرتب 0 و1 و2) وعمر النصف الثابت للرتبة الأولى ونظرية التصادم وطاقة التنشيط وآليات التفاعل متعددة الخطوات والتحفيز.',
    def: [
      'Definition · Integrated Rate Laws & Linear Plots',
      'تعريف · قوانين السرعة المتكاملة والرسوم الخطية',
      '0th order: \\([A]_t = -kt + [A]_0\\); 1st order: \\(\\ln[A]_t = -kt + \\ln[A]_0\\) with constant \\(t_{1/2} = \\frac{0.693}{k}\\); 2nd order: \\(\\frac{1}{[A]_t} = kt + \\frac{1}{[A]_0}\\).',
      'الرتبة صفر: \\([A]_t = -kt + [A]_0\\)؛ الرتبة الأولى: \\(\\ln[A]_t = -kt + \\ln[A]_0\\) بعمر نصف ثابت \\(t_{1/2} = 0.693/k\\)؛ الرتبة الثانية: \\(1/[A]_t = kt + 1/[A]_0\\).',
    ],
    fig1: { type: 'plot', title: 'First-Order Exponential Decay [A](t) = [A]0 e^(-kt)', xl: [0, 10], yl: [0, 1.1], fns: [{ expr: 'Math.exp(-0.35*x)', color: '#0284c7' }], pts: [[0, 1], [1.98, 0.5], [3.96, 0.25], [5.94, 0.125]] },
    fig1Cap: ['First-order decay cuts concentration in half every constant interval t1/2 = 0.693 / k.', 'ينخفض التركيز في تفاعل الرتبة الأولى إلى النصف كل فترة زمنية ثابتة t1/2.'],
    core: [
      'A valid multistep mechanism must satisfy two tests: (1) the elementary steps sum to the overall balanced equation, and (2) the rate law derived from the slow (rate-determining) step matches the experimentally observed rate law.',
      'يجب أن تحقق آلية التفاعل شرطين: مجموع الخطوات الأولية يساوي المعادلة الكلية، وقانون سرعة الخطوة البطيئة يطابق قانون السرعة التجريبي.',
    ],
    thm: [
      'Theorem · Fast Reversible Pre-Equilibrium Substitution',
      'مبرهنة · التعويض عند الاتزان السريع المسبق',
      'When an intermediate appears in the slow-step rate law, equate forward and reverse rates of the preceding fast equilibrium to express the intermediate in terms of original reactants.',
      'إذا ظهر ناتج وسطي في قانون سرعة الخطوة البطيئة، نساوي سرعتي التفاعل الأمامي والعكسي في خطوة الاتزان السريع السابقة للتعويض عنه بتركيز المتفاعلات الأصلية.',
    ],
    exp: {
      canvasId: 'apchemU5Canvas',
      titleEn: 'Interactive Reaction Order & Energy Profile Lab',
      titleAr: 'مختبر رتبة التفاعل ومنحنى طاقة التنشيط',
      ariaEn: 'Interactive kinetics integrated rate law and activation energy explorer',
      ariaAr: 'مستكشف تفاعلي لقوانين السرعة المتكاملة وطاقة التنشيط',
      capEn: 'Reaction order, rate constant k, half-life, and concentration vs time',
      capAr: 'رتبة التفاعل وثابت السرعة وعمر النصف والتركيز مع الزمن',
      controls: [
        { id: 'apchemU5Ord', labelEn: 'Order (0, 1, 2)', labelAr: 'الرتبة', min: 0, max: 2, value: 1, step: 1, dispId: 'apchemU5OrdVal', dispVal: '1st Order' },
        { id: 'apchemU5K', labelEn: 'Rate Constant k', labelAr: 'ثابت السرعة k', min: 0.1, max: 1.0, value: 0.35, step: 0.05, dispId: 'apchemU5KVal', dispVal: '0.35' },
      ],
      readouts: [
        ['apchemU5Lin', 'Linear Plot', 'الرسم الخطي', 'ln[A] vs t'],
        ['apchemU5Half', 'First Half-Life', 'عمر النصف الأول', '1.98 s'],
        ['apchemU5Units', 'Units of k', 'وحدة k', 's⁻¹'],
      ],
      noteEn: 'Switch between 0th, 1st, and 2nd order to inspect how decay curvature and half-life dependence change.',
      noteAr: 'بدّل بين الرتب 0 و1 و2 لمراقبة تغير انحناء التناقص وعلاقة عمر النصف.',
    },
    fig2: { type: 'plot', title: 'Uncatalyzed vs Catalyzed Reaction Coordinate', xl: [0, 10], yl: [0, 120], fns: [{ expr: '40 + 65*Math.exp(-0.25*(x-5)^2) - 2*x', color: '#dc2626' }, { expr: '40 + 35*Math.exp(-0.25*(x-5)^2) - 2*x', color: '#059669' }] },
    fig2Cap: ['A catalyst provides an alternative pathway with lower activation energy Ea without changing overall ΔH.', 'يوفر العامل الحفاز مساراً بديلاً بطاقة تنشيط أقل دون تغيير الإنثالبي الكلي للتفاعل.'],
    deep: [
      'A catalyst is consumed in an early elementary step and regenerated in a later step, whereas a reaction intermediate is produced first and consumed later.',
      'يُستهلك العامل الحفاز في خطوة مبكرة ويُعاد إنتاجه في خطوة لاحقة، بينما يُنتج الناتج الوسطي أولاً ثم يُستهلك لاحقاً.',
    ],
    warn: [
      'AP FRQ Pitfall · Stoichiometric Coefficients Are NOT Reaction Orders',
      'خطأ شائع · المعاملات الموزونة ليست رتب التفاعل',
      'You may NEVER read reaction orders from the overall balanced equation; orders come only from experimental rate data or directly from an elementary step.',
      'لا تستخرج رتب التفاعل أبداً من المعادلة الكلية الموزونة، بل من البيانات التجريبية أو من خطوة أولية صريحة فقط.',
    ],
    pf: [
      'Collision Theory · Two Requirements for Effective Collisions',
      'نظرية التصادم · شرطا التصادم الفعال',
      'Reactant collisions form products only if colliding particles possess kinetic energy \\(E \\ge E_a\\) AND proper spatial orientation.',
      'لا تنتج التصادمات نواتج إلا إذا امتلكت الجسيمات طاقة حركية لا تقل عن طاقة التنشيط واتجاهاً فراغياً مناسباً.',
    ],
    tip: [
      'Exam Strategy · Instant Units of k',
      'استراتيجية · وحدة ثابت السرعة k فوراً',
      'For overall order \\(n\\), units of \\(k\\) are always \\(\\text{M}^{1-n}\\text{s}^{-1}\\): 0th = \\(\\text{M s}^{-1}\\), 1st = \\(\\text{s}^{-1}\\), 2nd = \\(\\text{M}^{-1}\\text{s}^{-1}\\), 3rd = \\(\\text{M}^{-2}\\text{s}^{-1}\\).',
      'للتفاعل من الرتبة الكلية n تكون وحدة k دائماً \\(\\text{M}^{1-n}\\text{s}^{-1}\\).',
    ],
    table: [
      'Integrated Rate Laws Cheat Sheet',
      'ملخص قوانين السرعة المتكاملة',
      [['Order', 'الرتبة'], ['Linear Plot', 'الرسم الخطي'], ['Slope', 'الميل'], ['Half-Life t1/2', 'عمر النصف']],
      [
        [['0th', 'صفر'], ['[A] vs t', '[A] مقابل t'], ['-k', '-k'], ['[A]0 / (2k)', '[A]0 / (2k)']],
        [['1st', 'أولى'], ['ln[A] vs t', 'ln[A] مقابل t'], ['-k', '-k'], ['0.693 / k (constant)', '0.693 / k ثابت']],
        [['2nd', 'ثانية'], ['1/[A] vs t', '1/[A] مقابل t'], ['+k', '+k'], ['1 / (k[A]0)', '1 / (k[A]0)']],
      ],
    ],
    cards: [
      ['First-Order Half-Life', 'عمر النصف للرتبة الأولى', '\\(t_{1/2} = \\ln 2 / k = 0.693 / k\\)', '\\(t_{1/2} = 0.693 / k\\) مستقل عن التركيز'],
      ['Arrhenius Equation', 'معادلة أرهينيوس', '\\(k = A e^{-E_a / (RT)}\\)', '\\(k = A e^{-E_a / (RT)}\\)'],
      ['Intermediate vs Catalyst', 'الوسيط مقابل الحفاز', 'Intermediate: made then used; Catalyst: used then regenerated', 'الوسيط يُنتج ثم يُستهلك؛ الحفاز يُستهلك ثم يُعاد إنتاجه'],
      ['Units of k', 'وحدات ثابت السرعة', '\\(\\text{M}^{1-n}\\text{time}^{-1}\\)', '\\(\\text{M}^{1-n}\\text{time}^{-1}\\)'],
      ['Rate Stoichiometry', 'ترابط سرعات التفاعل', '\\(-\\frac{1}{a}\\frac{\\Delta[A]}{\\Delta t} = +\\frac{1}{c}\\frac{\\Delta[C]}{\\Delta t}\\)', 'تتناسب سرعات التغير مع المعاملات الموزونة'],
    ],
    worked: [
      ['Method of Initial Rates', 'طريقة السرعات الابتدائية', 'Doubling \\([A]\\) quadruples rate; doubling \\([B]\\) leaves rate unchanged. Write the rate law and units of \\(k\\).', 'مضاعفة \\([A]\\) تضاعف السرعة 4 مرات ومضاعفة \\([B]\\) لا تغيرها. اكتب قانون السرعة ووحدة k.', 'Order in A is 2, order in B is 0 → \\(\\text{Rate} = k[A]^2\\), overall 2nd order, units of \\(k\\) are \\(\\text{M}^{-1}\\text{s}^{-1}\\).', 'الرتبة بالنسبة لـ A هي 2 وبالنسبة لـ B هي 0، لذا \\(\\text{Rate} = k[A]^2\\) ووحدة k هي \\(\\text{M}^{-1}\\text{s}^{-1}\\).'],
      ['First-Order Half-Life Decay', 'تناقص الرتبة الأولى بعمر النصف', 'A 1st-order reaction has \\(k = 0.0231\\,\\text{min}^{-1}\\). How long does it take for 75% of the reactant to decay?', 'تفاعل رتبة أولى ثابته \\(k = 0.0231\\,\\text{min}^{-1}\\). كم يلزم لاستهلاك 75% من المتفاعل؟', '\\(t_{1/2} = 0.693/0.0231 = 30.0\\,\\text{min}\\). Leaving 25% requires 2 half-lives = 60.0 min.', 'عمر النصف 30 دقيقة، وتبقي 25% يعني فترتي عمر نصف أي 60 دقيقة.'],
      ['Pre-Equilibrium Mechanism', 'آلية الاتزان السريع المسبق', 'Step 1 (fast eq): \\(2\\text{NO} \\rightleftharpoons \\text{N}_2\\text{O}_2\\). Step 2 (slow): \\(\\text{N}_2\\text{O}_2 + \\text{H}_2 \\to \\text{N}_2\\text{O} + \\text{H}_2\\text{O}\\). Derive the rate law.', 'الخطوة 1 سريعة متزنة \\(2\\text{NO} \\rightleftharpoons \\text{N}_2\\text{O}_2\\) والخطوة 2 بطيئة بتفاعلها مع \\(\\text{H}_2\\). اشتق قانون السرعة.', 'From Step 2, \\(\\text{Rate} = k_2[\\text{N}_2\\text{O}_2][\\text{H}_2]\\). From Step 1, \\([\\text{N}_2\\text{O}_2] = K_1[\\text{NO}]^2\\) → \\(\\text{Rate} = k_{\\text{obs}}[\\text{NO}]^2[\\text{H}_2]\\).', 'بالتعويض عن الوسيط من الاتزان السريع نحصل على \\(\\text{Rate} = k_{\\text{obs}}[\\text{NO}]^2[\\text{H}_2]\\).'],
      ['Second-Order Concentration', 'التركيز في الرتبة الثانية', 'For 2nd order with \\(k = 0.50\\,\\text{M}^{-1}\\text{s}^{-1}\\) and \\([A]_0 = 0.20\\,\\text{M}\\), find \\([A]\\) at \\(t = 10\\,\\text{s}\\).', 'لتفاعل رتبة ثانية حيث \\(k = 0.50\\) و\\([A]_0 = 0.20\\,\\text{M}\\) أوجد \\([A]\\) بعد 10 ثوانٍ.', '\\(1/[A]_t = 1/0.20 + (0.50)(10) = 5 + 5 = 10\\,\\text{M}^{-1} \\Rightarrow [A]_t = 0.10\\,\\text{M}\\).', '\\(1/[A]_t = 5 + 5 = 10\\) ومنه \\([A]_t = 0.10\\,\\text{M}\\).'],
    ],
    practice: [
      ['If \\(1/[A]\\) vs \\(t\\) is linear with slope \\(+0.040\\,\\text{M}^{-1}\\text{s}^{-1}\\), what is the order and \\(k\\)?', 'إذا كان رسم \\(1/[A]\\) مقابل الزمن خطياً بميل \\(+0.040\\)، فما الرتبة وقيمة k؟', 'Linear \\(1/[A]\\) vs \\(t\\) identifies a 2nd-order reaction with \\(k = 0.040\\,\\text{M}^{-1}\\text{s}^{-1}\\).', 'الرسم الخطي لـ \\(1/[A]\\) يدل على رتبة ثانية وثابت سرعة \\(k = 0.040\\,\\text{M}^{-1}\\text{s}^{-1}\\).', [['Match linear plot to order.', 'طابق الرسم الخطي مع الرتبة.'], ['Recall slope = +k for 2nd order.', 'تذكر أن الميل يساوي +k للرتبة الثانية.'], ['Include proper units.', 'أضف الوحدة الصحيحة.']]],
      ['In \\(2\\text{N}_2\\text{O}_5 \\to 4\\text{NO}_2 + \\text{O}_2\\), if \\(\\text{O}_2\\) forms at \\(0.015\\,\\text{M/s}\\), how fast does \\(\\text{NO}_2\\) form?', 'إذا تكوّن الأكسجين بمعدل \\(0.015\\,\\text{M/s}\\) فما معدل تكوّن \\(\\text{NO}_2\\)؟', 'By 4:1 stoichiometry, \\(\\Delta[\\text{NO}_2]/\\Delta t = 4(0.015) = 0.060\\,\\text{M/s}\\).', 'بنسبة 4:1 يكون معدل تكوّن \\(\\text{NO}_2\\) هو \\(0.060\\,\\text{M/s}\\).', [['Check coefficient ratio 4:1.', 'تحقق من نسبة المعاملات 4:1.'], ['Multiply O2 rate by 4.', 'اضرب معدل O2 في 4.'], ['Keep units M/s.', 'حافظ على الوحدة M/s.']]],
      ['Why does raising temperature sharply increase rate constant \\(k\\)?', 'لماذا يؤدي رفع درجة الحرارة إلى زيادة حادة في ثابت السرعة k؟', 'Higher temperature shifts the Maxwell-Boltzmann distribution rightward, greatly increasing the fraction of collisions with energy \\(\\ge E_a\\).', 'يرفع تسخين النظام نسبة الجزيئات التي تمتلك طاقة تصادم أكبر من أو تساوي طاقة التنشيط \\(E_a\\).', [['Invoke Maxwell-Boltzmann curve.', 'استحضر منحنى ماكسويل-بولتزمان.'], ['Compare fraction above Ea.', 'قارن الكسر فوق طاقة التنشيط.'], ['Mention collision frequency as secondary.', 'اذكر تكرار التصادمات كعامل ثانوي.']]],
      ['A 1st-order isotope has \\(t_{1/2} = 12\\,\\text{h}\\). What fraction remains after 36 h?', 'نظير عمر نصفه 12 ساعة. ما الكسر المتبقي بعد 36 ساعة؟', '36 h is 3 half-lives → \\((1/2)^3 = 1/8 = 12.5\\%\\).', '36 ساعة تعادل 3 أعمار نصف فيتبقى \\((1/2)^3 = 1/8\\).', [['Divide 36 by 12.', 'اقسم 36 على 12.'], ['Raise 1/2 to the 3rd power.', 'ارفع 1/2 للأس 3.'], ['Express as 1/8 or 12.5%.', 'اكتب الناتج 1/8 أو 12.5%.']]],
      ['Does a catalyst change the equilibrium constant \\(K\\)? Explain.', 'هل يغيّر العامل الحفاز ثابت الاتزان K؟ فسّر.', 'No. A catalyst lowers activation energy equally for forward and reverse pathways, speeding both rates equally without altering \\(\\Delta G^\\circ\\) or \\(K\\).', 'لا، لأنه يخفض طاقة التنشيط للتفاعلين الأمامي والعكسي بنفس المقدار دون تغيير \\(\\Delta G^\\circ\\) أو ثابت الاتزان.', [['Compare forward and reverse Ea.', 'قارن أثره على طاقة التنشيط الأمامية والعكسية.'], ['Recall K depends on Delta G.', 'تذكر أن K يعتمد على طاقة جيبس.'], ['Conclude K is unchanged.', 'استنتج ثبات K.']]],
    ],
  },
  {
    id: 'apchem-u6',
    titleEn: 'Thermochemistry',
    titleAr: 'الكيمياء الحرارية',
    railEn: '6. Thermochem',
    railAr: '6. الحرارية',
    unitBadge: 'Unit 6',
    weightBadge: '7–9%',
    domain: 'Unit 6 · Thermochemistry',
    introEn: 'Unit 6 quantifies heat transfer, coffee-cup calorimetry, heating curves with phase transitions, standard enthalpies of formation, Hess’s Law, and bond enthalpy approximations.',
    introAr: 'تقيس الوحدة السادسة انتقال الحرارة والمسعرية ومنحنيات التسخين وتحولات الطور وإنثالبيات التكوين القياسية وقانون هس وتقدير إنثالبي التفاعل من طاقات الروابط.',
    def: [
      'Definition · Calorimetry & Enthalpy Pathways',
      'تعريف · المسعرية وطرق حساب الإنثالبي',
      'Heat absorbed by solution is \\(q = mc\\Delta T\\), and \\(q_{\\text{rxn}} = -q_{\\text{soln}}\\) with \\(\\Delta H_{\\text{rxn}} = q_{\\text{rxn}}/n\\). Using formation enthalpies: \\(\\Delta H^\\circ = \\sum \\Delta H_f^\\circ(\\text{prod}) - \\sum \\Delta H_f^\\circ(\\text{react})\\).',
      'الحرارة الممتصة \\(q = mc\\Delta T\\) وتكون \\(q_{\\text{rxn}} = -q_{\\text{soln}}\\) و\\(\\Delta H = q_{\\text{rxn}}/n\\). ومن إنثالبيات التكوين نطرح المتفاعلات من النواتج.',
    ],
    fig1: { type: 'plot', title: 'Heating Curve of Water (Solid -> Liquid -> Gas)', xl: [0, 10], yl: [-20, 120], fns: [{ expr: 'x<2 ? -20+10*x : (x<4 ? 0 : (x<6 ? 50*(x-4) : (x<9 ? 100 : 100+20*(x-9))))', color: '#dc2626' }] },
    fig1Cap: ['Temperature plateaus during melting (ΔHfus) and boiling (ΔHvap) because added heat increases potential energy by overcoming IMFs.', 'تثبت درجة الحرارة عند الانصهار والغليان لأن الحرارة المضافة تزيد طاقة الوضع للتغلب على القوى بين الجزيئية.'],
    core: [
      'Because enthalpy \\(H\\) is a state function, Hess’s Law lets us reverse reactions (flip sign of \\(\\Delta H\\)), multiply equations (scale \\(\\Delta H\\)), and add steps to obtain target \\(\\Delta H_{\\text{rxn}}\\).',
      'لأن الإنثالبي دالة حالة يتيح قانون هس عكس المعادلات مع عكس إشارة \\(\\Delta H\\) وضربها وجمعها لحساب إنثالبي التفاعل المطلوب.',
    ],
    thm: [
      'Formula · Bond Enthalpy Estimation',
      'قانون · تقدير الإنثالبي من طاقات الروابط',
      'Breaking bonds is always endothermic (+) and forming bonds is always exothermic (-): \\(\\Delta H_{\\text{rxn}} \\approx \\sum D(\\text{bonds broken}) - \\sum D(\\text{bonds formed})\\).',
      'كسر الروابط ماص دائماً (+) وتكوينها طارد دائماً (-)، لذا \\(\\Delta H_{\\text{rxn}} \\approx \\sum D_{\\text{broken}} - \\sum D_{\\text{formed}}\\).',
    ],
    exp: {
      canvasId: 'apchemU6Canvas',
      titleEn: 'Interactive Coffee-Cup Calorimeter Lab',
      titleAr: 'مختبر المسعر الكيميائي التفاعلي',
      ariaEn: 'Interactive coffee-cup calorimetry heat transfer and molar enthalpy simulator',
      ariaAr: 'محاكي تفاعلي لمسعر الكوب وانتقال الحرارة والإنثالبي المولي',
      capEn: 'Solution mass, temperature change, heat released, and molar ΔHrxn',
      capAr: 'كتلة المحلول وتغير الحرارة والحرارة المنطلقة والإنثالبي المولي',
      controls: [
        { id: 'apchemU6Mass', labelEn: 'Total Mass (g)', labelAr: 'الكتلة الكلية (g)', min: 50, max: 250, value: 100, step: 10, dispId: 'apchemU6MassVal', dispVal: '100 g' },
        { id: 'apchemU6DT', labelEn: 'Temp Change ΔT (°C)', labelAr: 'تغير الحرارة ΔT', min: -15, max: 20, value: 8, step: 1, dispId: 'apchemU6DTVal', dispVal: '+8 °C' },
      ],
      readouts: [
        ['apchemU6Q', 'q_soln (kJ)', 'حرارة المحلول', '+3.34 kJ'],
        ['apchemU6DH', 'ΔH (per 0.05 mol)', 'الإنثالبي المولي', '-66.9 kJ/mol'],
        ['apchemU6Type', 'Process Sign', 'نوع التفاعل', 'Exothermic'],
      ],
      noteEn: 'Remember: a rising thermometer (ΔT > 0) means the solution gained heat from an EXOTHERMIC reaction (ΔH < 0).',
      noteAr: 'تذكر: ارتفاع قراءة الترمومتر يعني أن المحلول اكتسب حرارة من تفاعل طارد للحرارة (ΔH < 0).',
    },
    fig2: { type: 'bars', title: 'Phase Transition Energy of 1 mol H2O (kJ)', bars: [{ label: 'ΔH_fus (melt)', value: 6.01 }, { label: 'Warm 0→100°C', value: 7.53 }, { label: 'ΔH_vap (boil)', value: 40.7 }] },
    fig2Cap: ['Vaporizing water requires nearly 7× more energy than melting because boiling completely separates all intermolecular H-bonds.', 'يتطلب تبخير الماء نحو 7 أضعاف طاقة الانصهار لأنه يفصل جميع الروابط الهيدروجينية بالكامل.'],
    deep: [
      'When mixing two aqueous solutions in a calorimeter, the mass \\(m\\) in \\(q = mc\\Delta T\\) must be the TOTAL mass of the combined solution (often assuming density 1.00 g/mL and \\(c = 4.18\\,\\text{J/g}\\cdot^\\circ\\text{C}\\)).',
      'عند خلط محلولين مائيين في المسعر يجب استخدام الكتلة الكلية للمحلول المختلط في \\(q = mc\\Delta T\\).',
    ],
    warn: [
      'AP FRQ Pitfall · Reversed Subtraction for Bond Energies vs Formation Enthalpies',
      'خطأ شائع · عكس الطرح بين طاقات الروابط وإنثالبيات التكوين',
      'Formation enthalpies use Products MINUS Reactants, whereas Bond Energies use Broken (Reactants) MINUS Formed (Products). Mixing the two flips the sign of \\(\\Delta H\\)!',
      'إنثالبيات التكوين تكون (النواتج ناقص المتفاعلات)، بينما طاقات الروابط تكون (المكسورة ناقص المتكونة). الخلط بينهما يعكس الإشارة!',
    ],
    pf: [
      'Error Analysis · Heat Loss to Uninsulated Room',
      'تحليل الخطأ · فقد الحرارة للمحيط في المسعر',
      'For an exothermic neutralization, heat escaping to the surroundings makes observed \\(\\Delta T\\) smaller, so the calculated magnitude \\(|\\Delta H|\\) is smaller (less negative) than the true value.',
      'في التفاعل الطارد يؤدي تسرب الحرارة للمحيط إلى صغر \\(\\Delta T\\) المقاس فتظهر القيمة المطلقة لـ \\(\\Delta H\\) أقل من الحقيقية.',
    ],
    tip: [
      'Exam Strategy · Watch Units (J vs kJ)',
      'استراتيجية · انتبه لوحدة الجول والكيلوجول',
      '\\(q = mc\\Delta T\\) outputs joules (J) when \\(c = 4.18\\,\\text{J/g}\\cdot^\\circ\\text{C}\\), while AP molar \\(\\Delta H\\) asks for kJ/mol—always divide by 1000.',
      'يعطي \\(q = mc\\Delta T\\) الناتج بالجول بينما يُطلب الإنثالبي عادة بوحدة kJ/mol، لذا اقسم دائماً على 1000.',
    ],
    table: [
      'Four Ways to Determine ΔHrxn on AP Chemistry',
      'أربع طرق لحساب إنثالبي التفاعل في AP',
      [['Method', 'الطريقة'], ['Equation', 'المعادلة'], ['Notes', 'ملاحظات']],
      [
        [['Calorimetry', 'المسعرية'], ['ΔH = -mcΔT / n', 'ΔH = -mcΔT / n'], ['Use limiting reactant moles n', 'استخدم مولات المادة المحددة']],
        [['Hess Law', 'قانون هس'], ['ΔH = Σ ΔH_steps', 'مجموع خطوات التفاعل'], ['Flip sign when reversing', 'اعكس الإشارة عند عكس المعادلة']],
        [['Formation ΔHf°', 'إنثالبيات التكوين'], ['Σ Prod - Σ React', 'النواتج - المتفاعلات'], ['Elements in std state = 0', 'العناصر بحالتها القياسية = 0']],
        [['Bond Energies', 'طاقات الروابط'], ['Σ Broken - Σ Formed', 'المكسورة - المتكونة'], ['Gas-phase average values', 'قيم متوسطة في الطور الغازي']],
      ],
    ],
    cards: [
      ['Calorimetry Heat', 'حرارة المسعر', '\\(q = mc\\Delta T\\), \\(\\Delta H = -q_{\\text{soln}}/n\\)', '\\(q = mc\\Delta T\\) و\\(\\Delta H = -q_{\\text{soln}}/n\\)'],
      ['Enthalpy of Formation', 'إنثالبي التكوين', '\\(\\Delta H^\\circ = \\sum \\Delta H_f^\\circ(\\text{prod}) - \\sum \\Delta H_f^\\circ(\\text{react})\\)', 'مجموع النواتج ناقص المتفاعلات'],
      ['Bond Enthalpy', 'طاقات الروابط', '\\(\\Delta H \\approx \\sum D_{\\text{broken}} - \\sum D_{\\text{formed}}\\)', 'المكسورة ناقص المتكونة'],
      ['Standard Element ΔHf°', 'إنثالبي تكوين العنصر', '\\(\\Delta H_f^\\circ = 0\\) for O2(g), N2(g), C(graphite)', 'يساوي صفراً للعناصر بحالتها القياسية'],
      ['Thermal Equilibrium', 'الاتزان الحراري', '\\(m_1 c_1 (T_f - T_1) = -m_2 c_2 (T_f - T_2)\\)', 'الحرارة المكتسبة تساوي سالب المفقودة'],
    ],
    worked: [
      ['Neutralization Calorimetry', 'مسعرية التعادل', '50.0 mL of 1.0 M HCl and 50.0 mL of 1.0 M NaOH warm from 22.0 °C to 28.8 °C (100 g, \\(c=4.18\\)). Find \\(\\Delta H\\) in kJ/mol.', 'خلط 50 mL من HCl و50 mL من NaOH بتركيز 1.0 M فارتفعت الحرارة من 22.0 إلى 28.8 °C. احسب الإنثالبي المولي.', '\\(q_{\\text{soln}} = 100(4.18)(6.8) = 2842\\,\\text{J} = 2.84\\,\\text{kJ}\\). With \\(n = 0.050\\,\\text{mol}\\), \\(\\Delta H = -2.84/0.050 = -56.8\\,\\text{kJ/mol}\\).', 'حرارة المحلول 2.84 kJ وعدد المولات 0.050 mol فتكون \\(\\Delta H = -56.8\\,\\text{kJ/mol}\\).'],
      ['Hess Law Target', 'تطبيق قانون هس', 'Given \\(A\\to B\\) (\\(-40\\,\\text{kJ}\\)) and \\(C\\to B\\) (\\(+25\\,\\text{kJ}\\)), find \\(\\Delta H\\) for \\(A\\to C\\).', 'إذا كان \\(A\\to B\\) إنثالبيه -40 kJ و\\(C\\to B\\) إنثالبيه +25 kJ، أوجد \\(\\Delta H\\) للتفاعل \\(A\\to C\\).', 'Keep first (-40 kJ) and reverse second (-25 kJ); sum gives \\(-65\\,\\text{kJ}\\).', 'نعكس الثانية لتصبح -25 kJ وبالجمع ينتج \\(-65\\,\\text{kJ}\\).'],
      ['Bond Energy Estimation', 'تقدير الإنثالبي بطاقات الروابط', 'Estimate \\(\\Delta H\\) for \\(\\text{H}_2 + \\text{Cl}_2 \\to 2\\text{HCl}\\) given H–H 436, Cl–Cl 243, H–Cl 432 kJ/mol.', 'قدّر \\(\\Delta H\\) لتفاعل \\(\\text{H}_2 + \\text{Cl}_2 \\to 2\\text{HCl}\\) بطاقات الروابط المعطاة.', 'Broken: \\(436 + 243 = 679\\); Formed: \\(2(432) = 864\\) → \\(\\Delta H = 679 - 864 = -185\\,\\text{kJ/mol}\\).', 'المكسورة 679 والمتكونة 864 فتكون \\(\\Delta H = -185\\,\\text{kJ/mol}\\).'],
      ['Metal-Water Thermal Equilibrium', 'الاتزان الحراري بين فلز وماء', 'A 50 g metal block at 100 °C drops into 100 g water (\\(c=4.18\\)) at 20 °C; final \\(T = 24.0^\\circ\\text{C}\\). Find \\(c_{\\text{metal}}\\).', 'أُسقطت قطعة فلز 50 g عند 100 °C في 100 g ماء عند 20 °C فاستقرت الحرارة عند 24 °C. أوجد السعة النوعية للفلز.', '\\(q_w = 100(4.18)(4) = 1672\\,\\text{J} = 50 c_m (76) \\Rightarrow c_m = 0.44\\,\\text{J/g}\\cdot^\\circ\\text{C}\\).', 'الحرارة المكتسبة للماء 1672 J وبقسمتها على \\(50\\times 76\\) ينتج \\(0.44\\,\\text{J/g}\\cdot^\\circ\\text{C}\\).'],
    ],
    practice: [
      ['Dissolving \\(\\text{NH}_4\\text{NO}_3\\) drops water temperature from 24 °C to 18 °C. Is dissolution exothermic or endothermic?', 'إذابة \\(\\text{NH}_4\\text{NO}_3\\) تخفض حرارة الماء من 24 إلى 18 °C. هل الذوبان ماص أم طارد؟', 'Endothermic (\\(\\Delta H > 0\\)): the dissolution absorbs heat from the surrounding water, lowering water temperature.', 'ماص للحرارة (\\(\\Delta H > 0\\)) لأن عملية الذوبان تمتص الحرارة من الماء المحيط فتنخفض حرارته.', [['Check sign of ΔT of water.', 'تحقق من إشارة تغير حرارة الماء.'], ['Remember q_rxn = -q_water.', 'تذكر أن q_rxn = -q_water.'], ['Relate +q_rxn to endothermic.', 'اربط الإشارة الموجبة بالماص للحرارة.']]],
      ['Compute \\(\\Delta H^\\circ\\) for \\(\\text{CH}_4 + 2\\text{O}_2 \\to \\text{CO}_2 + 2\\text{H}_2\\text{O}(l)\\) given \\(\\Delta H_f^\\circ\\): CH4 -75, CO2 -394, H2O(l) -286 kJ/mol.', 'احسب \\(\\Delta H^\\circ\\) لاحتراق الميثان باستخدام إنثالبيات التكوين المعطاة.', '\\([-394 + 2(-286)] - [-75 + 0] = -966 + 75 = -891\\,\\text{kJ/mol}\\).', '\\([-394 - 572] - [-75] = -891\\,\\text{kJ/mol}\\).', [['Recall ΔHf°(O2) = 0.', 'تذكر أن إنثالبي تكوين O2 يساوي صفراً.'], ['Multiply H2O by 2.', 'اضرب إنثالبي الماء في 2.'], ['Subtract reactants from products.', 'اطرح المتفاعلات من النواتج.']]],
      ['Why is temperature constant during the melting plateau of ice?', 'لماذا تثبت درجة الحرارة أثناء انصهار الجليد؟', 'All absorbed thermal energy breaks intermolecular H-bonds (increasing potential energy) rather than increasing average molecular kinetic energy.', 'تُستهلك كل الحرارة الممتصة في إضعاف الروابط الهيدروجينية وزيادة طاقة الوضع دون زيادة متوسط الطاقة الحركية.', [['Link temperature to average KE.', 'اربط الحرارة بمتوسط الطاقة الحركية.'], ['Link phase change to potential energy.', 'اربط تغير الطور بطاقة الوضع.'], ['Mention overcoming IMFs.', 'اذكر التغلب على القوى البينية.']]],
      ['How much heat melts 36.0 g of ice at 0 °C (\\(\\Delta H_{\\text{fus}} = 6.01\\,\\text{kJ/mol}\\))?', 'كم حرارة تلزم لصهر 36.0 g من الجليد عند 0 °C؟', '\\(n = 36.0 / 18.02 = 2.00\\,\\text{mol} \\Rightarrow q = 2.00(6.01) = 12.0\\,\\text{kJ}\\).', 'عدد المولات 2.00 mol فالحرارة \\(2.00 \\times 6.01 = 12.0\\,\\text{kJ}\\).', [['Convert grams to moles of H2O.', 'حوّل الجرامات إلى مولات ماء.'], ['Multiply by ΔH_fus.', 'اضرب في حرارة الانصهار المولية.'], ['Keep units in kJ.', 'اكتب الناتج بالكيلوجول.']]],
      ['If a reaction is doubled and reversed, how does \\(\\Delta H\\) change?', 'إذا ضوعفت معادلة تفاعل وعُكست، كيف يتغير \\(\\Delta H\\)؟', 'It multiplies by \\(-2\\): reversing flips the sign and doubling multiplies magnitude by 2.', 'يُضرب في \\(-2\\): العكس يقلب الإشارة والمضاعفة تضرب المقدار في 2.', [['Reverse flips sign.', 'العكس يقلب الإشارة.'], ['Doubling scales by 2.', 'المضاعفة تضرب في 2.'], ['Combine factor = -2.', 'المعامل الكلي -2.']]],
    ],
  },
  {
    id: 'apchem-u7',
    titleEn: 'Chemical Equilibrium & Solubility',
    titleAr: 'الاتزان الكيميائي وحاصل الذوبانية',
    railEn: '7. Equilibrium & Ksp',
    railAr: '7. الاتزان وKsp',
    unitBadge: 'Unit 7',
    weightBadge: '7–9%',
    domain: 'Unit 7 · Equilibrium',
    introEn: 'Unit 7 governs reversible reactions, equilibrium constants \\(K_c\\) and \\(K_p\\), reaction quotient \\(Q\\) vs \\(K\\), ICE tables, Le Châtelier’s Principle, solubility product \\(K_{sp}\\), and the common-ion effect.',
    introAr: 'تحكم الوحدة السابعة التفاعلات العكسية وثوابت الاتزان \\(K_c\\) و\\(K_p\\) وحاصل التفاعل \\(Q\\) وجداول ICE ومبدأ لوشاتلييه وحاصل الذوبانية \\(K_{sp}\\) وأثر الأيون المشترك.',
    def: [
      'Definition · Reaction Quotient Q vs Equilibrium Constant K',
      'تعريف · حاصل التفاعل Q وثابت الاتزان K',
      'Pure solids and liquids are omitted from \\(K\\) and \\(Q\\). If \\(Q < K\\), the reaction shifts forward (right) to reach equilibrium; if \\(Q > K\\), it shifts reverse (left); if \\(Q = K\\), the system is at equilibrium.',
      'تُحذف المواد الصلبة والسائلة النقية من تعبيري \\(K\\) و\\(Q\\). إذا كان \\(Q < K\\) ينزاح التفاعل للأمام، وإذا كان \\(Q > K\\) ينزاح للخلف.',
    ],
    fig1: { type: 'plot', title: 'Approach to Dynamic Equilibrium (Reactant vs Product)', xl: [0, 10], yl: [0, 1.2], fns: [{ expr: '0.35 + 0.65*Math.exp(-0.6*x)', color: '#dc2626' }, { expr: '0.65*(1 - Math.exp(-0.6*x))', color: '#0284c7' }] },
    fig1Cap: ['Concentrations level off once forward and reverse rates become equal, NOT when concentrations are equal.', 'تثبت التراكيز عندما تتساوى سرعتا التفاعلين الأمامي والعكسي، وليس عند تساوي التراكيز نفسها.'],
    core: [
      'Manipulating equations changes \\(K\\) multiplicatively: reversing gives \\(1/K\\), multiplying by \\(n\\) raises to \\(K^n\\), and adding reactions multiplies their constants \\(K_{\\text{net}} = K_1 K_2\\).',
      'عند عكس المعادلة يصبح الثابت \\(1/K\\)، وعند ضربها في \\(n\\) يصبح \\(K^n\\)، وعند جمع معادلتين يُضرب الثابتان \\(K_{\\text{net}} = K_1 K_2\\).',
    ],
    thm: [
      'Key Rule · Only Temperature Changes K',
      'قاعدة ذهبية · درجة الحرارة فقط تغيّر ثابت الاتزان K',
      'Adding reactants, changing volume/pressure, or adding a catalyst NEVER changes \\(K\\)—only temperature alters \\(K\\) (raising \\(T\\) increases \\(K\\) for endothermic reactions and decreases \\(K\\) for exothermic reactions).',
      'تغيير التركيز أو الضغط أو إضافة حفاز لا يغيّر قيمة \\(K\\) أبداً؛ فقط درجة الحرارة تغيّر \\(K\\) برفعه للماص وخفضه للطارد.',
    ],
    exp: {
      canvasId: 'apchemU7Canvas',
      titleEn: 'Interactive Q vs K & Ksp Precipitation Lab',
      titleAr: 'مختبر Q مقابل K والترسيب التفاعلي',
      ariaEn: 'Interactive chemical equilibrium Q vs K and ICE table simulator',
      ariaAr: 'محاكي تفاعلي للاتزان الكيميائي وحاصل التفاعل Q وجدول ICE',
      capEn: 'Initial quotient Q, equilibrium constant K, shift direction, and molar solubility',
      capAr: 'حاصل التفاعل الابتدائي Q وثابت الاتزان K واتجاه الإزاحة والذوبانية المولية',
      controls: [
        { id: 'apchemU7K', labelEn: 'Equilibrium K', labelAr: 'ثابت الاتزان K', min: 0.2, max: 10, value: 4.0, step: 0.2, dispId: 'apchemU7KVal', dispVal: '4.0' },
        { id: 'apchemU7Q', labelEn: 'Initial Quotient Q', labelAr: 'حاصل التفاعل Q', min: 0.2, max: 10, value: 1.0, step: 0.2, dispId: 'apchemU7QVal', dispVal: '1.0' },
      ],
      readouts: [
        ['apchemU7Dir', 'Shift Direction', 'اتجاه الإزاحة', 'Forward (Q < K)'],
        ['apchemU7Ratio', 'Ratio Q / K', 'النسبة Q / K', '0.25'],
        ['apchemU7Fav', 'Favored Side', 'الجهة المفضلة', 'Products (K > 1)'],
      ],
      noteEn: 'Compare Q against K to predict shift direction quantitatively—AP graders prefer Q vs K arguments over vague Le Châtelier phrases.',
      noteAr: 'قارن Q بـ K للتنبؤ الكمي باتجاه الإزاحة كما يفضل مصححو AP Chemistry.',
    },
    fig2: { type: 'bars', title: 'Common-Ion Suppression of AgCl Solubility (x10^-5 M)', bars: [{ label: 'Pure H2O', value: 1.34 }, { label: '0.001 M NaCl', value: 0.018 }, { label: '0.01 M NaCl', value: 0.0018 }] },
    fig2Cap: ['Adding common Cl- ions forces Qsp > Ksp and dramatically suppresses AgCl molar solubility.', 'تؤدي إضافة أيون كلوريد مشترك إلى كبح ذوبانية AgCl المولية بشكل حاد.'],
    deep: [
      'For \\(\\text{MX}_2(s) \\rightleftharpoons \\text{M}^{2+} + 2\\text{X}^-\\), molar solubility \\(s\\) satisfies \\(K_{sp} = (s)(2s)^2 = 4s^3\\). Do NOT directly compare \\(K_{sp}\\) values of salts with different ion stoichiometries without solving for \\(s\\).',
      'للملح \\(\\text{MX}_2\\) تكون \\(K_{sp} = 4s^3\\)، ولا يجوز مقارنة \\(K_{sp}\\) مباشرة بين أملاح مختلفة نسب الأيونات قبل حساب الذوبانية المولية \\(s\\).',
    ],
    warn: [
      'AP FRQ Pitfall · Inert Gas at Constant Volume',
      'خطأ شائع · إضافة غاز خامل عند حجم ثابت',
      'Injecting an inert gas like He(g) into a rigid container raises total pressure but leaves every reactant/product partial pressure unchanged, so \\(Q = K\\) and NO shift occurs.',
      'حقن غاز خامل في وعاء ثابت الحجم يرفع الضغط الكلي لكنه لا يغيّر الضغوط الجزئية للمتفاعلات والنواتج فلا يحدث أي انزياح.',
    ],
    pf: [
      'Quantitative Proof · Why Diluting a Gas Reaction Shifts Toward More Moles',
      'برهان كمي · لماذا يزيح التوسيع نحو المولات الغازية الأكثر',
      'Doubling volume halves every gas concentration; for \\(\\text{N}_2\\text{O}_4 \\rightleftharpoons 2\\text{NO}_2\\), \\(Q = \\frac{([\\text{NO}_2]/2)^2}{[\\text{N}_2\\text{O}_4]/2} = \\frac{1}{2}K < K\\), forcing a shift right toward 2 moles of gas.',
      'مضاعفة الحجم تنصف التراكيز فيصبح \\(Q = \\frac{1}{2}K < K\\) مما يدفع التفاعل نحو الطرف ذي المولات الغازية الأكثر.',
    ],
    tip: [
      'Exam Strategy · pH Effect on Solubility',
      'استراتيجية · أثر الأس الهيدروجيني على الذوبانية',
      'Salts whose anion is a conjugate base of a weak acid (\\(\\text{CaCO}_3, \\text{Mg(OH)}_2, \\text{BaF}_2\\)) become MORE soluble in acidic solution because \\(\\text{H}^+\\) consumes the anion.',
      'تزداد ذوبانية الأملاح التي يكون أنيونها قاعدة مرافقة لحمض ضعيف في الوسط الحمضي لأن \\(\\text{H}^+\\) يستهلك الأنيون.',
    ],
    table: [
      'Stoichiometry to Ksp Solubility Mapping',
      'العلاقة بين الصيغة وحاصل الذوبانية Ksp',
      [['Salt Type', 'صيغة الملح'], ['Ksp Expression', 'تعبير Ksp'], ['Molar Solubility s', 'الذوبانية المولية s']],
      [
        [['AB (AgCl)', 'AB'], ['s²', 's²'], ['√Ksp', '√Ksp']],
        [['AB2 (PbI2)', 'AB2'], ['4s³', '4s³'], ['(Ksp / 4)^(1/3)', '(Ksp / 4)^(1/3)']],
        [['AB3 (Fe(OH)3)', 'AB3'], ['27s⁴', '27s⁴'], ['(Ksp / 27)^(1/4)', '(Ksp / 27)^(1/4)']],
      ],
    ],
    cards: [
      ['Q vs K Rule', 'قاعدة Q مقابل K', 'Q < K → right; Q > K → left; Q = K → eq', 'Q<K للأمام، Q>K للخلف، Q=K اتزان'],
      ['Kp and Kc', 'العلاقة بين Kp وKc', '\\(K_p = K_c(RT)^{\\Delta n_g}\\)', '\\(K_p = K_c(RT)^{\\Delta n_g}\\)'],
      ['Combined K', 'ثابت التفاعلات المجموعة', 'Add steps → multiply K; reverse → 1/K', 'الجمع يضرب الثوابت والعكس يقلبه'],
      ['Solubility Product', 'حاصل الذوبانية', 'Precipitation occurs iff \\(Q_{sp} > K_{sp}\\)', 'يحدث الترسيب فقط عندما \\(Q_{sp} > K_{sp}\\)'],
      ['Common Ion Effect', 'أثر الأيون المشترك', 'Presence of shared ion decreases molar solubility', 'وجود أيون مشترك يقلل الذوبانية المولية'],
    ],
    worked: [
      ['ICE Table Calculation', 'حساب جدول ICE', 'For \\(\\text{H}_2 + \\text{I}_2 \\rightleftharpoons 2\\text{HI}\\) with \\(K_c = 64\\), initial \\([\\text{H}_2]=[\\text{I}_2]=0.50\\,\\text{M}\\). Find \\([\\text{HI}]_{\\text{eq}}\\).', 'إذا كان \\(K_c = 64\\) وبدأنا بـ \\(0.50\\,\\text{M}\\) من كل متفاعل أوجد \\([\\text{HI}]\\) عند الاتزان.', '\\(\\frac{(2x)^2}{(0.50-x)^2} = 64 \\Rightarrow \\frac{2x}{0.50-x} = 8 \\Rightarrow 10x = 4 \\Rightarrow x = 0.40\\,\\text{M}\\), so \\([\\text{HI}] = 0.80\\,\\text{M}\\).', 'بأخذ الجذر التربيعي للطرفين نجد \\(x = 0.40\\,\\text{M}\\) وبالتالي \\([\\text{HI}] = 0.80\\,\\text{M}\\).'],
      ['Ksp Molar Solubility', 'الذوبانية المولية من Ksp', 'Calculate the molar solubility of \\(\\text{PbCl}_2\\) given \\(K_{sp} = 3.2\\times 10^{-5}\\).', 'احسب الذوبانية المولية لـ \\(\\text{PbCl}_2\\) إذا كان \\(K_{sp} = 3.2\\times 10^{-5}\\).', '\\(4s^3 = 3.2\\times 10^{-5} \\Rightarrow s^3 = 8.0\\times 10^{-6} \\Rightarrow s = 2.0\\times 10^{-2}\\,\\text{M}\\).', '\\(4s^3 = 3.2\\times 10^{-5}\\) وبأخذ الجذر التكعيبي نجد \\(s = 0.020\\,\\text{M}\\).'],
      ['Common-Ion Solubility', 'الذوبانية مع أيون مشترك', 'Find the molar solubility of \\(\\text{AgCl}\\) (\\(K_{sp} = 1.8\\times 10^{-10}\\)) in \\(0.10\\,\\text{M}\\,\\text{NaCl}\\).', 'أوجد ذوبانية \\(\\text{AgCl}\\) في محلول \\(0.10\\,\\text{M}\\,\\text{NaCl}\\).', '\\(s(0.10 + s) \\approx 0.10s = 1.8\\times 10^{-10} \\Rightarrow s = 1.8\\times 10^{-9}\\,\\text{M}\\).', 'بتقريب \\(0.10 + s \\approx 0.10\\) نجد \\(s = 1.8\\times 10^{-9}\\,\\text{M}\\).'],
      ['Combining K Values', 'دمج ثوابت الاتزان', 'If \\(A \\rightleftharpoons B\\) has \\(K_1 = 4\\) and \\(C \\rightleftharpoons B\\) has \\(K_2 = 2\\), find \\(K\\) for \\(2A \\rightleftharpoons 2C\\).', 'إذا كان \\(K_1=4\\) و\\(K_2=2\\) فأوجد ثابت الاتزان للتفاعل \\(2A \\rightleftharpoons 2C\\).', '\\(A\\rightleftharpoons C\\) has \\(K = K_1/K_2 = 2\\); doubling squares \\(K\\) → \\(2^2 = 4\\).', 'ثابت \\(A\\rightleftharpoons C\\) هو \\(4/2 = 2\\) وبمضاعفة المعادلة نربع ليصبح \\(K = 4\\).'],
    ],
    practice: [
      ['For an exothermic reaction, how does increasing temperature affect \\(K\\)?', 'لتفاعل طارد للحرارة كيف يؤثر رفع درجة الحرارة في ثابت الاتزان K؟', 'Increasing temperature shifts an exothermic equilibrium toward reactants, decreasing the value of \\(K\\).', 'يرفع تسخين التفاعل الطارد الاتجاه العكسي مما يقلل قيمة ثابت الاتزان \\(K\\).', [['Treat heat as a product.', 'اعتبر الحرارة ناتجاً.'], ['Apply Le Chatelier shift.', 'طبّق إزاحة لوشاتلييه.'], ['State K decreases.', 'وضّح انخفاض K.']]],
      ['Why is solid \\(\\text{CaCO}_3(s)\\) excluded from \\(K_p\\) in \\(\\text{CaCO}_3(s) \\rightleftharpoons \\text{CaO}(s) + \\text{CO}_2(g)\\)?', 'لماذا يُستثنى الصلب \\(\\text{CaCO}_3(s)\\) من تعبير \\(K_p\\)؟', 'Pure solids have constant density/activity equal to 1, so \\(K_p = P_{\\text{CO}_2}\\).', 'لأن المواد الصلبة النقية ذات تركيز ونشاط ثابت يساوي 1 فيكون \\(K_p = P_{\\text{CO}_2}\\).', [['Recall activity of pure solids.', 'تذكر نشاط المواد الصلبة النقية.'], ['Write Kp expression.', 'اكتب تعبير Kp.'], ['Note only CO2 gas appears.', 'لاحظ ظهور غاز CO2 فقط.']]],
      ['Mix equal volumes of \\(2.0\\times10^{-4}\\,\\text{M}\\,\\text{Ag}^+\\) and \\(2.0\\times10^{-4}\\,\\text{M}\\,\\text{Cl}^-\\). Does AgCl (\\(K_{sp}=1.8\\times10^{-10}\\)) precipitate?', 'عند خلط حجمين متساويين بتركيز \\(2.0\\times10^{-4}\\,\\text{M}\\) هل يترسب AgCl؟', 'Dilution halves each to \\(1.0\\times10^{-4}\\,\\text{M}\\), so \\(Q_{sp} = 1.0\\times10^{-8} > K_{sp}\\) → yes, AgCl precipitates.', 'ينخفض كل تركيز للنصف فيصبح \\(Q_{sp} = 1.0\\times10^{-8} > K_{sp}\\) نعم يترسب.', [['Halve both concentrations upon mixing.', 'نصّف التركيزين بسبب تضاعف الحجم.'], ['Compute Qsp = [Ag+][Cl-].', 'احسب حاصل التفاعل Qsp.'], ['Compare Qsp to Ksp.', 'قارن Qsp مع Ksp.']]],
      ['If \\(K_c = 10\\) for \\(A(g) \\rightleftharpoons B(g)\\), what is \\(K_p\\)?', 'إذا كان \\(K_c = 10\\) للتفاعل \\(A(g) \\rightleftharpoons B(g)\\) فما قيمة \\(K_p\\)؟', 'Since \\(\\Delta n_g = 1 - 1 = 0\\), \\(K_p = K_c(RT)^0 = 10\\).', 'بما أن \\(\\Delta n_g = 0\\) فإن \\(K_p = K_c = 10\\).', [['Find Δn_g = products - reactants.', 'احسب فرق مولات الغاز.'], ['Apply Kp = Kc(RT)^Δn.', 'طبّق العلاقة.'], ['Conclude Kp = 10.', 'استنتج Kp = 10.']]],
      ['Does adding \\(\\text{HNO}_3\\) increase the solubility of \\(\\text{CaF}_2(s)\\)?', 'هل تزيد إضافة حمض \\(\\text{HNO}_3\\) من ذوبانية \\(\\text{CaF}_2(s)\\)؟', 'Yes: \\(\\text{H}^+\\) reacts with weak-acid conjugate base \\(\\text{F}^-\\) to form HF, lowering \\([\\text{F}^-]\\) and shifting dissolution forward.', 'نعم لأن \\(\\text{H}^+\\) يتحد مع \\(\\text{F}^-\\) لتكوين HF الضعيف فينزاح الذوبان للأمام.', [['Check if F- is basic.', 'تحقق من قاعدية F-.'], ['Write H+ + F- -> HF.', 'اكتب تفاعل البروتون مع الفلوريد.'], ['Apply Q < K shift.', 'طبّق الإزاحة للأمام.']]],
    ],
  },
  {
    id: 'apchem-u8',
    titleEn: 'Acids, Bases & Buffers',
    titleAr: 'الأحماض والقواعد والمحاليل المنظمة',
    railEn: '8. Acids & Buffers',
    railAr: '8. الأحماض والمنظمات',
    unitBadge: 'Unit 8',
    weightBadge: '11–15%',
    domain: 'Unit 8 · Acids and Bases',
    introEn: 'Unit 8 (11–15% of the AP exam) masters pH/pOH, weak acid/base equilibria (\\(K_a, K_b\\)), conjugate strength, titration curves, half-equivalence points, Henderson-Hasselbalch buffers, and buffer capacity.',
    introAr: 'تغطي الوحدة الثامنة (11–15% من الاختبار) الأس الهيدروجيني واتزان الأحماض والقواعد الضعيفة ومنحنيات المعايرة ونقطة نصف التكافؤ ومعادلة هندرسون-هاسلبالخ وسعة المحلول المنظم.',
    def: [
      'Definition · Water Autoionization & Henderson-Hasselbalch',
      'تعريف · التأين الذاتي للماء ومعادلة هندرسون-هاسلبالخ',
      'At 25 °C, \\(K_w = K_a K_b = 1.0\\times10^{-14}\\) and \\(\\text{pH} + \\text{pOH} = 14\\). For a conjugate buffer pair: \\(\\text{pH} = \\text{p}K_a + \\log\\frac{[\\text{A}^-]}{[\\text{HA}]}\\).',
      'عند 25 °C يكون \\(K_w = K_a K_b = 10^{-14}\\)، وللمحلول المنظم \\(\\text{pH} = \\text{p}K_a + \\log([\\text{A}^-]/[\\text{HA}])\\).',
    ],
    fig1: { type: 'plot', title: 'Weak Acid Titrated With Strong Base (pKa = 4.74)', xl: [0, 40], yl: [2, 13], fns: [{ expr: 'x<24.5 ? 4.74 + Math.log10(Math.max(0.02,x/(25-x))) : (x<25.5 ? 8.7 : 12.2 + Math.log10((x-25)/15))', color: '#0284c7' }], pts: [[12.5, 4.74], [25, 8.72]] },
    fig1Cap: ['At the half-equivalence point (12.5 mL), [HA] = [A-] so pH = pKa; at equivalence (25 mL), conjugate base A- hydrolyzes to yield pH > 7.', 'عند نقطة نصف التكافؤ يتساوى الحمض وقاعدته المرافقة فيكون pH = pKa، وعند التكافؤ يكون الوسط قاعدياً (pH > 7).'],
    core: [
      'An ideal buffer contains appreciable, roughly equal concentrations of a weak acid and its conjugate base, operating effectively within \\(\\text{pH} = \\text{p}K_a \\pm 1\\). Raising both concentrations equally boosts buffer capacity without changing pH.',
      'يتكون المحلول المنظم المثالي من تراكيز متقاربة ومعتبرة من حمض ضعيف وقاعدته المرافقة ويعمل بكفاءة ضمن \\(\\text{p}K_a \\pm 1\\)، وتزيد سعته برفع التركيزين معاً دون تغيير pH.',
    ],
    thm: [
      'Dominant Species Rule · pH vs pKa',
      'قاعدة النوع السائد · مقارنة pH مع pKa',
      'When \\(\\text{pH} < \\text{p}K_a\\), the protonated acid \\(\\text{HA}\\) dominates; when \\(\\text{pH} > \\text{p}K_a\\), the deprotonated conjugate base \\(\\text{A}^-\\) dominates; at \\(\\text{pH} = \\text{p}K_a\\), \\([\\text{HA}] = [\\text{A}^-]\\).',
      'عندما \\(\\text{pH} < \\text{p}K_a\\) يسود الحمض \\(\\text{HA}\\)، وعندما \\(\\text{pH} > \\text{p}K_a\\) تسود القاعدة المرافقة \\(\\text{A}^-\\).',
    ],
    exp: {
      canvasId: 'apchemU8Canvas',
      titleEn: 'Interactive Titration Curve & Buffer Lab',
      titleAr: 'مختبر منحنى المعايرة والمحلول المنظم',
      ariaEn: 'Interactive weak acid strong base titration curve and Henderson-Hasselbalch lab',
      ariaAr: 'مختبر تفاعلي لمنحنى معايرة حمض ضعيف بقاعدة قوية ومعادلة هندرسون',
      capEn: 'Acid pKa, base added volume, buffer ratio, and live pH readout',
      capAr: 'قيمة pKa وحجم القاعدة المضافة ونسبة المنظم وقراءة pH',
      controls: [
        { id: 'apchemU8PKa', labelEn: 'Acid pKa', labelAr: 'قيمة pKa', min: 2.5, max: 9.5, value: 4.74, step: 0.25, dispId: 'apchemU8PKaVal', dispVal: '4.74' },
        { id: 'apchemU8Vol', labelEn: 'Base Added (mL / 25 eq)', labelAr: 'حجم القاعدة (mL)', min: 2, max: 35, value: 12.5, step: 0.5, dispId: 'apchemU8VolVal', dispVal: '12.5 mL' },
      ],
      readouts: [
        ['apchemU8PH', 'Live Solution pH', 'قراءة pH', '4.74'],
        ['apchemU8Reg', 'Titration Region', 'منطقة المعايرة', 'Half-Equivalence (pH = pKa)'],
        ['apchemU8Dom', 'Dominant Species', 'النوع السائد', '[HA] = [A⁻]'],
      ],
      noteEn: 'Set volume to 12.5 mL (half of 25 mL equivalence) to verify pH = pKa across every weak acid.',
      noteAr: 'اضبط الحجم عند 12.5 mL (نصف حجم التكافؤ 25 mL) للتحقق من تساوي pH وpKa.',
    },
    fig2: { type: 'bars', title: 'Equivalence-Point pH by Titration Pair', bars: [{ label: 'Weak Base + SA', value: 5.2 }, { label: 'Strong + Strong', value: 7.0 }, { label: 'Weak Acid + SB', value: 8.7 }] },
    fig2Cap: ['Only strong-acid + strong-base titrations reach equivalence at pH 7.0; weak-acid equivalence is basic (>7) and weak-base equivalence is acidic (<7).', 'معايرة القوي بالقوي فقط تتعادل عند pH=7؛ بينما معايرة الحمض الضعيف بقاعدة قوية تتعادل فوق 7.'],
    deep: [
      'Molecular structure governs acid strength: down Group 17 (HF < HCl < HBr < HI), weaker H–X bonds make stronger acids; in oxyacids (HClO < HClO2 < HClO3 < HClO4), extra electronegative oxygen atoms polarize the O–H bond and stabilize the conjugate base.',
      'تزداد قوة الأحماض الهالوجينية نزولاً في المجموعة لضعف الرابطة، وتزداد قوة الأحماض الأكسجينية بزيادة عدد ذرات الأكسجين الساحبة للإلكترونات.',
    ],
    warn: [
      'AP FRQ Pitfall · Neutral Water Above 25 °C Is NOT pH 7',
      'خطأ شائع · الماء المتعادل فوق 25 °C ليس pH = 7',
      'Water autoionization is endothermic, so heating water increases \\(K_w\\) and lowers neutral pH below 7—yet water remains strictly neutral because \\([\\text{H}_3\\text{O}^+] = [\\text{OH}^-]\\).',
      'التأين الذاتي للماء ماص للحرارة، فرفع الحرارة يزيد \\(K_w\\) ويخفض pH دون 7، لكن الماء يبقى متعادلاً تماماً لتساوي الأيونين.',
    ],
    pf: [
      'Buffer Action · Net Ionic Response to Added H+ or OH-',
      'آلية المنظم · استجابة المحلول المنظم للحمض والقاعدة',
      'Added strong acid is neutralized by conjugate base: \\(\\text{H}_3\\text{O}^+ + \\text{A}^- \\to \\text{HA} + \\text{H}_2\\text{O}\\); added strong base is neutralized by weak acid: \\(\\text{OH}^- + \\text{HA} \\to \\text{A}^- + \\text{H}_2\\text{O}\\).',
      'يعادل الأنيون \\(\\text{A}^-\\) الحمض القوي المضاف، ويعادل الحمض الضعيف \\(\\text{HA}\\) القاعدة القوية المضافة.',
    ],
    tip: [
      'Exam Strategy · Choosing an Indicator',
      'استراتيجية · اختيار الكاشف المناسب',
      'Pick an indicator whose \\(\\text{p}K_{\\text{In}}\\) lies within \\(\\pm 1\\) pH unit of the equivalence-point pH (e.g., phenolphthalein for weak acid + strong base).',
      'اختر كاشفاً تقع قيمة \\(\\text{p}K_{\\text{In}}\\) له ضمن \\(\\pm 1\\) من pH نقطة التكافؤ.',
    ],
    table: [
      'Acid-Base Quick Formulas (25 °C)',
      'قوانين الأحماض والقواعد السريعة',
      [['Quantity', 'الكمية'], ['Formula', 'القانون'], ['Use Case', 'الاستخدام']],
      [
        [['pH / pOH', 'الأس الهيدروجيني'], ['pH = -log[H3O+], pH+pOH=14', 'pH = -log[H3O+]'], ['All aqueous solutions', 'جميع المحاليل المائية']],
        [['Weak Acid', 'حمض ضعيف'], ['[H+] ≈ √(Ka · C0)', '[H+] ≈ √(Ka · C0)'], ['When x < 5% of C0', 'عندما يكون التفكك < 5%']],
        [['Buffer', 'محلول منظم'], ['pH = pKa + log([A-]/[HA])', 'هندرسون-هاسلبالخ'], ['Conjugate mixtures', 'خليط الحمض وقاعدته المرافقة']],
      ],
    ],
    cards: [
      ['Henderson-Hasselbalch', 'هندرسون-هاسلبالخ', '\\(\\text{pH} = \\text{p}K_a + \\log([\\text{A}^-]/[\\text{HA}])\\)', '\\(\\text{pH} = \\text{p}K_a + \\log([\\text{A}^-]/[\\text{HA}])\\)'],
      ['Conjugate Product', 'حاصل ضرب المرافقين', '\\(K_a \\cdot K_b = K_w = 1.0\\times 10^{-14}\\)', '\\(K_a \\cdot K_b = K_w\\)'],
      ['Half-Equivalence', 'نصف التكافؤ', '\\(\\text{pH} = \\text{p}K_a\\) when \\([\\text{HA}] = [\\text{A}^-]\\)', '\\(\\text{pH} = \\text{p}K_a\\) عند نصف التكافؤ'],
      ['Percent Ionization', 'نسبة التأين', '\\(([\\text{H}^+]/C_0)\\times 100\\%\\) (rises on dilution)', 'تزداد نسبة التأين بتخفيف الحمض الضعيف'],
      ['Best Buffer Pair', 'أفضل زوج منظم', 'Choose weak acid with \\(\\text{p}K_a \\approx\\) target pH', 'اختر حمضاً ضعيفاً \\(\\text{p}K_a\\) له قريب من pH المطلوب'],
    ],
    worked: [
      ['Weak Acid pH', 'حساب pH لحمض ضعيف', 'Find the pH of \\(0.10\\,\\text{M}\\,\\text{HA}\\) with \\(K_a = 1.0\\times 10^{-5}\\).', 'احسب pH لمحلول \\(0.10\\,\\text{M}\\) من حمض ضعيف \\(K_a = 1.0\\times 10^{-5}\\).', '\\([\\text{H}^+] = \\sqrt{0.10\\times 10^{-5}} = 1.0\\times 10^{-3}\\,\\text{M} \\Rightarrow \\text{pH} = 3.00\\).', '\\([\\text{H}^+] = 1.0\\times 10^{-3}\\,\\text{M}\\) ومنه \\(\\text{pH} = 3.00\\).'],
      ['Buffer pH After Base Addition', 'pH المنظم بعد إضافة قاعدة', 'A 1.0 L buffer has 0.30 mol HA (\\(\\text{p}K_a = 4.74\\)) and 0.30 mol \\(\\text{A}^-\\). Add 0.10 mol NaOH. Find new pH.', 'محلول منظم فيه 0.30 mol من HA و0.30 mol من A- أضيف إليه 0.10 mol من NaOH. احسب pH الجديد.', 'Stoichiometry gives 0.20 mol HA and 0.40 mol \\(\\text{A}^-\\) → \\(\\text{pH} = 4.74 + \\log(0.40/0.20) = 4.74 + 0.30 = 5.04\\).', 'يصبح الحمض 0.20 mol والقاعدة 0.40 mol فتكون \\(\\text{pH} = 4.74 + 0.30 = 5.04\\).'],
      ['Salt Hydrolysis pH', 'التميؤ الملحي', 'Predict whether aqueous \\(\\text{NH}_4\\text{Cl}\\) and \\(\\text{NaF}\\) are acidic or basic.', 'توقع حمضية أو قاعدية محلولي \\(\\text{NH}_4\\text{Cl}\\) و\\(\\text{NaF}\\).', '\\(\\text{NH}_4^+\\) is the conjugate acid of weak base \\(\\text{NH}_3\\) (acidic, pH < 7). \\(\\text{F}^-\\) is the conjugate base of weak acid HF (basic, pH > 7).', '\\(\\text{NH}_4\\text{Cl}\\) حمضي بسبب \\(\\text{NH}_4^+\\) بينما \\(\\text{NaF}\\) قاعدي بسبب \\(\\text{F}^-\\).'],
      ['Equivalence Point Volume', 'حجم نقطة التكافؤ', '20.0 mL of 0.15 M \\(\\text{CH}_3\\text{COOH}\\) is titrated with 0.10 M NaOH. Find equivalence volume and half-equivalence pH (\\(\\text{p}K_a = 4.74\\)).', 'عايرنا 20 mL من حمض الخليك 0.15 M بـ NaOH تركيزه 0.10 M. أوجد حجم التكافؤ وpH نصف التكافؤ.', '\\(V_{\\text{eq}} = (0.15\\times 20.0)/0.10 = 30.0\\,\\text{mL}\\); at 15.0 mL (half-equivalence), \\(\\text{pH} = \\text{p}K_a = 4.74\\).', 'حجم التكافؤ 30.0 mL وعند 15.0 mL تكون \\(\\text{pH} = 4.74\\).'],
    ],
    practice: [
      ['Find pH of \\(0.0050\\,\\text{M}\\,\\text{Ba(OH)}_2\\) at 25 °C.', 'احسب pH لمحلول \\(0.0050\\,\\text{M}\\,\\text{Ba(OH)}_2\\).', '\\([\\text{OH}^-] = 2(0.0050) = 0.010\\,\\text{M} \\Rightarrow \\text{pOH} = 2.00 \\Rightarrow \\text{pH} = 12.00\\).', '\\([\\text{OH}^-] = 0.010\\,\\text{M}\\) ومنه \\(\\text{pOH} = 2\\) و\\(\\text{pH} = 12.00\\).', [['Multiply molarity by 2 OH-.', 'اضرب التركيز في 2 لمجموعتي OH-.'], ['Compute pOH = -log(0.010).', 'احسب pOH.'], ['Subtract from 14.', 'اطرح من 14.']]],
      ['Which is stronger: \\(\\text{HClO}_3\\) or \\(\\text{HClO}_2\\)? Explain.', 'أيهما أقوى: \\(\\text{HClO}_3\\) أم \\(\\text{HClO}_2\\)؟ فسّر.', '\\(\\text{HClO}_3\\) is stronger because its extra electronegative oxygen withdraws electron density from the O–H bond and better stabilizes the conjugate base.', '\\(\\text{HClO}_3\\) أقوى لوجود ذرة أكسجين إضافية تزيد استقطاب رابطة O–H وتثبّت القاعدة المرافقة.', [['Count terminal oxygen atoms.', 'عدّ ذرات الأكسجين الطرفية.'], ['Link to inductive electron pull.', 'اربط ذلك بالسحب الإلكتروني.'], ['Link to conjugate base stability.', 'اربطه باستقرار القاعدة المرافقة.']]],
      ['An acid has \\(\\text{p}K_a = 3.8\\). In a solution at pH 6.0, does HA or A- dominate?', 'حمض قيمة \\(\\text{p}K_a = 3.8\\). في محلول pH له 6.0 أيهما يسود HA أم A-؟', 'Since \\(\\text{pH} > \\text{p}K_a\\), the deprotonated conjugate base \\(\\text{A}^-\\) strongly dominates.', 'بما أن \\(\\text{pH} > \\text{p}K_a\\) تسود القاعدة المرافقة \\(\\text{A}^-\\).', [['Compare pH (6.0) with pKa (3.8).', 'قارن pH مع pKa.'], ['Recall pH > pKa favors A-.', 'تذكر أن pH > pKa يرجّح A-.'], ['Confirm log([A-]/[HA]) > 0.', 'تحقق أن اللوغاريتم موجب.']]],
      ['Compute \\(K_b\\) for \\(\\text{F}^-\\) given \\(K_a(\\text{HF}) = 6.8\\times 10^{-4}\\).', 'احسب \\(K_b\\) لأيون \\(\\text{F}^-\\) علماً أن \\(K_a(\\text{HF}) = 6.8\\times 10^{-4}\\).', '\\(K_b = K_w / K_a = 1.0\\times 10^{-14} / 6.8\\times 10^{-4} = 1.5\\times 10^{-11}\\).', '\\(K_b = 1.0\\times 10^{-14} / 6.8\\times 10^{-4} = 1.5\\times 10^{-11}\\).', [['Use Ka * Kb = Kw.', 'استخدم Ka * Kb = Kw.'], ['Divide 1e-14 by 6.8e-4.', 'اقسم 1e-14 على 6.8e-4.'], ['Keep 2 sig figs.', 'حافظ على رقمين معنويين.']]],
      ['Why does a 1.0 M / 1.0 M buffer outperform a 0.1 M / 0.1 M buffer of the same acid?', 'لماذا يتفوق منظم 1.0 M / 1.0 M على منظم 0.1 M / 0.1 M من نفس الحمض؟', 'Both have identical initial pH (\\(\\text{p}K_a\\)), but the 1.0 M buffer has 10× higher buffer capacity and absorbs far more acid or base before pH shifts.', 'كلاهما يمتلك نفس pH الابتدائي، لكن الأول يمتلك سعة تنظيمية أكبر بعشرة أضعاف.', [['Compare initial [A-]/[HA] ratio.', 'قارن نسبة التركيزين الابتدائية.'], ['Compare total moles of buffer.', 'قارن إجمالي مولات المنظم.'], ['Define buffer capacity.', 'عرّف سعة المحلول المنظم.']]],
    ],
  },
  {
    id: 'apchem-u9',
    titleEn: 'Thermodynamics & Electrochemistry',
    titleAr: 'الديناميكا الحرارية والكيمياء الكهربائية',
    railEn: '9. Thermo & Electrochem',
    railAr: '9. الديناميكا والكهربائية',
    unitBadge: 'Unit 9',
    weightBadge: '7–9%',
    domain: 'Unit 9 · Applications of Thermodynamics',
    introEn: 'Unit 9 unifies entropy \\(\\Delta S\\), Gibbs free energy \\(\\Delta G^\\circ = \\Delta H^\\circ - T\\Delta S^\\circ = -RT\\ln K = -nFE^\\circ\\), kinetic vs thermodynamic control, galvanic and electrolytic cells, Nernst shifts, and Faraday’s Law.',
    introAr: 'توحد الوحدة التاسعة الإنتروبي \\(\\Delta S\\) وطاقة جيبس الحرة \\(\\Delta G^\\circ\\) وربطها بثابت الاتزان وجهد الخلية الجلفانية والتحليلية ومعادلة نيرنست وقانون فاراداي.',
    def: [
      'Definition · Thermodynamic Triad (ΔG°, K, E°)',
      'تعريف · مثلث الديناميكا الحرارية (ΔG°, K, E°)',
      'Thermodynamically favored processes have \\(\\Delta G^\\circ < 0\\), \\(K > 1\\), and \\(E^\\circ_{\\text{cell}} > 0\\), linked by \\(\\Delta G^\\circ = -RT\\ln K = -nFE^\\circ\\) (\\(F = 96{,}485\\,\\text{C/mol }e^-\\)).',
      'العمليات المفضلة ثيرموديناميكياً تحقق \\(\\Delta G^\\circ < 0\\) و\\(K > 1\\) و\\(E^\\circ > 0\\) وترتبط بالعلاقة \\(\\Delta G^\\circ = -RT\\ln K = -nFE^\\circ\\).',
    ],
    fig1: { type: 'plot', title: 'Nernst Cell Potential vs log(Q) at 298 K (n=2, E°=1.10 V)', xl: [-4, 4], yl: [0.9, 1.3], fns: [{ expr: '1.10 - (0.0592/2)*x', color: '#0284c7' }], pts: [[0, 1.1], [2, 1.041], [-2, 1.159]] },
    fig1Cap: ['By the Nernst equation, increasing [products] raises Q and lowers E_cell until E_cell = 0 at equilibrium (Q = K).', 'حسب معادلة نيرنست يؤدي ارتفاع حاصل التفاعل Q إلى انخفاض جهد الخلية حتى ينعدم عند الاتزان.'],
    core: [
      'In every electrochemical cell (galvanic OR electrolytic), oxidation ALWAYS occurs at the ANODE (AN OX) and reduction ALWAYS occurs at the CATHODE (RED CAT), with electrons flowing externally from anode to cathode.',
      'في جميع الخلايا الكهربائية (جلفانية أو تحليلية) تحدث الأكسدة دائماً عند المصعد والاختزال دائماً عند المهبط وتتدفق الإلكترونات خارجياً من المصعد للمهبط.',
    ],
    thm: [
      'Faraday Electrolysis Law',
      'قانون فاراداي للتحليل الكهربائي',
      'Total charge passed is \\(Q = I t\\), giving moles of electrons \\(n_{e^-} = \\frac{It}{F}\\), which converts via half-reaction stoichiometry to mass of metal plated or gas evolved.',
      'الشحنة الكلية \\(Q = It\\) ومنها مولات الإلكترونات \\(n_{e^-} = It/F\\) لحساب كتلة الفلز المترسب أو حجم الغاز المتصاعد.',
    ],
    exp: {
      canvasId: 'apchemU9Canvas',
      titleEn: 'Interactive Gibbs & Galvanic Cell Simulator',
      titleAr: 'محاكي جيبس والخلية الجلفانية التفاعلي',
      ariaEn: 'Interactive Gibbs free energy ΔG = ΔH - TΔS and Nernst galvanic cell explorer',
      ariaAr: 'مستكشف تفاعلي لطاقة جيبس وجهد الخلية الجلفانية',
      capEn: 'Enthalpy, entropy, temperature, ΔG°, and predicted spontaneity',
      capAr: 'الإنثالبي والإنتروبي والحرارة وطاقة جيبس والتلقائية',
      controls: [
        { id: 'apchemU9DH', labelEn: 'ΔH° (kJ/mol)', labelAr: 'الإنثالبي ΔH°', min: -100, max: 100, value: -40, step: 10, dispId: 'apchemU9DHVal', dispVal: '-40 kJ' },
        { id: 'apchemU9DS', labelEn: 'ΔS° (J/mol·K)', labelAr: 'الإنتروبي ΔS°', min: -200, max: 200, value: -100, step: 20, dispId: 'apchemU9DSVal', dispVal: '-100 J/K' },
        { id: 'apchemU9T', labelEn: 'Temp T (K)', labelAr: 'الحرارة T (K)', min: 200, max: 700, value: 300, step: 25, dispId: 'apchemU9TVal', dispVal: '300 K' },
      ],
      readouts: [
        ['apchemU9DG', 'ΔG° (kJ/mol)', 'طاقة جيبس ΔG°', '-10.0 kJ/mol'],
        ['apchemU9Sp', 'Favorability', 'التلقائية', 'Thermodynamically Favored'],
        ['apchemU9Tc', 'Crossover T', 'حرارة التحول', '400 K'],
      ],
      noteEn: 'Watch units carefully: ΔH° is in kJ/mol while ΔS° is in J/(mol·K), so divide TΔS° by 1000 before subtracting.',
      noteAr: 'انتبه للوحدات: ΔH° بالكيلوجول بينما ΔS° بالجول، لذا اقسم TΔS° على 1000 قبل الطرح.',
    },
    fig2: { type: 'table', headers: ['ΔH°', 'ΔS°', 'ΔG° = ΔH° - TΔS° Favorability'], rows: [['-', '+', 'Favored at ALL temperatures'], ['+', '-', 'NEVER favored (needs coupling/electricity)'], ['-', '-', 'Favored at LOW temperatures'], ['+', '+', 'Favored at HIGH temperatures']] },
    fig2Cap: ['Four-quadrant Gibbs sign matrix predicts temperature-dependent thermodynamic favorability.', 'مصفوفة إشارات جيبس تحدد التلقائية الثيرموديناميكية تبعاً لدرجة الحرارة.'],
    deep: [
      'A reaction with \\(\\Delta G^\\circ < 0\\) can still proceed undetectably slowly at room temperature if its activation energy \\(E_a\\) is huge (kinetic control, e.g., diamond converting to graphite).',
      'قد يكون التفاعل مفضلاً ثيرموديناميكياً (\\(\\Delta G^\\circ < 0\\)) لكنه بطيء جداً عملياً بسبب ارتفاع طاقة التنشيط (التحكم الحركي).',
    ],
    warn: [
      'AP FRQ Pitfall · Never Multiply Standard Reduction Potentials E°',
      'خطأ شائع · لا تضرب جهود الاختزال القياسية E° أبداً',
      'Cell potential \\(E^\\circ\\) is an intensive property (J/C). When balancing electrons by multiplying a half-reaction by 2 or 3, DO NOT multiply \\(E^\\circ\\)! Only flip its sign when reversing a half-reaction.',
      'جهد الاختزال خاصية مكثفة لا تتضاعف بضرب نصف التفاعل، بل تُعكس إشارته فقط عند عكس المعادلة.',
    ],
    pf: [
      'Role of the Salt Bridge',
      'دور القنطرة الملحية في الخلية الجلفانية',
      'Without a salt bridge, positive charge builds in the anode compartment and negative charge in the cathode compartment, instantly halting electron flow. Salt bridge anions migrate to the anode and cations to the cathode to preserve electrical neutrality.',
      'تمنع القنطرة الملحية تراكم الشحنات بتحرك الأنيونات نحو المصعد والكاتيونات نحو المهبط للحفاظ على التعادل الكهربائي واستمرار التيار.',
    ],
    tip: [
      'Exam Strategy · Always Compute E°cell = E°red(cathode) - E°red(anode)',
      'استراتيجية · حساب جهد الخلية بدقة',
      'For a spontaneous galvanic cell, select the half-reaction with the MORE POSITIVE \\(E^\\circ_{\\text{red}}\\) as the cathode and subtract the less positive anode potential.',
      'في الخلية الجلفانية التلقائية اختر نصف التفاعل الأعلى جهد اختزال مهبطاً واطرح منه جهد المصعد.',
    ],
    table: [
      'Galvanic vs Electrolytic Cells',
      'مقارنة الخلايا الجلفانية والتحليلية',
      [['Feature', 'الخاصية'], ['Galvanic (Voltaic)', 'جلفانية'], ['Electrolytic', 'تحليلية']],
      [
        [['ΔG° & E°cell', 'طاقة جيبس والجهد'], ['ΔG° < 0, E° > 0', 'ΔG° < 0 و E° > 0'], ['ΔG° > 0, E° < 0', 'ΔG° > 0 و E° < 0']],
        [['Anode / Cathode', 'المصعد / المهبط'], ['Oxidation / Reduction', 'أكسدة / اختزال'], ['Oxidation / Reduction', 'أكسدة / اختزال']],
        [['External Source', 'مصدر خارجي'], ['Produces current', 'تنتج تياراً'], ['Requires battery > |E°|', 'تتطلب بطارية خارجية']],
      ],
    ],
    cards: [
      ['Gibbs Free Energy', 'طاقة جيبس الحرة', '\\(\\Delta G^\\circ = \\Delta H^\\circ - T\\Delta S^\\circ\\)', '\\(\\Delta G^\\circ = \\Delta H^\\circ - T\\Delta S^\\circ\\)'],
      ['Free Energy & K', 'طاقة جيبس والاتزان', '\\(\\Delta G^\\circ = -RT\\ln K\\) (\\(R=8.314\\))', '\\(\\Delta G^\\circ = -RT\\ln K\\)'],
      ['Free Energy & E°', 'طاقة جيبس وجهد الخلية', '\\(\\Delta G^\\circ = -nFE^\\circ\\) (\\(F=96485\\))', '\\(\\Delta G^\\circ = -nFE^\\circ\\)'],
      ['Nernst Equation', 'معادلة نيرنست', '\\(E = E^\\circ - \\frac{RT}{nF}\\ln Q\\)', '\\(E = E^\\circ - \\frac{RT}{nF}\\ln Q\\)'],
      ['Faraday Charge', 'قانون فاراداي', '\\(n_{e^-} = It / 96{,}485\\)', '\\(n_{e^-} = It / 96{,}485\\)'],
    ],
    worked: [
      ['Gibbs Crossover Temperature', 'حرارة تحول التلقائية', 'A reaction has \\(\\Delta H^\\circ = +60\\,\\text{kJ/mol}\\) and \\(\\Delta S^\\circ = +150\\,\\text{J/(mol}\\cdot\\text{K)}\\). Above what temperature is it favored?', 'تفاعل له \\(\\Delta H^\\circ = +60\\,\\text{kJ}\\) و\\(\\Delta S^\\circ = +150\\,\\text{J/K}\\). فوق أي حرارة يصبح تلقائياً؟', 'Set \\(\\Delta G^\\circ = 0 \\Rightarrow T = \\Delta H^\\circ / \\Delta S^\\circ = 60{,}000 / 150 = 400\\,\\text{K}\\). Favored for \\(T > 400\\,\\text{K}\\).', 'بجعل \\(\\Delta G^\\circ = 0\\) نجد \\(T = 60000/150 = 400\\,\\text{K}\\) ويكون تلقائياً فوقها.'],
      ['Galvanic Cell Potential & ΔG°', 'جهد الخلية وطاقة جيبس', 'Given \\(\\text{Cu}^{2+}+2e^-\\to\\text{Cu}\\) (+0.34 V) and \\(\\text{Zn}^{2+}+2e^-\\to\\text{Zn}\\) (-0.76 V), find \\(E^\\circ_{\\text{cell}}\\) and \\(\\Delta G^\\circ\\).', 'احسب جهد خلية النحاس-الخارصين وطاقة جيبس القياسية لها.', '\\(E^\\circ = 0.34 - (-0.76) = +1.10\\,\\text{V}\\); \\(\\Delta G^\\circ = -(2)(96485)(1.10) = -212\\,\\text{kJ/mol}\\).', 'الجهد القياسي \\(+1.10\\,\\text{V}\\) وطاقة جيبس \\(-212\\,\\text{kJ/mol}\\).'],
      ['Faraday Metal Plating', 'طلاء فلزي بقانون فاراداي', 'A 5.00 A current plates \\(\\text{Cu}^{2+}\\) for 1930 s. Find grams of Cu (63.55 g/mol) deposited.', 'مرّ تيار 5.00 A لمدة 1930 ثانية في محلول \\(\\text{Cu}^{2+}\\). احسب كتلة النحاس المترسب.', '\\(Q = 9650\\,\\text{C} \\Rightarrow n_{e^-} = 0.100\\,\\text{mol} \\Rightarrow n_{\\text{Cu}} = 0.0500\\,\\text{mol} \\Rightarrow m = 3.18\\,\\text{g}\\).', 'مولات الإلكترونات 0.100 ومولات النحاس 0.0500 والكتلة المترسبة 3.18 g.'],
      ['Nernst Qualitative Shift', 'تأثير التركيز في نيرنست', 'In \\(\\text{Zn}(s) + \\text{Cu}^{2+}(aq) \\to \\text{Zn}^{2+}(aq) + \\text{Cu}(s)\\), how does raising \\([\\text{Cu}^{2+}]\\) affect \\(E_{\\text{cell}}\\)?', 'كيف يؤثر رفع تركيز \\([\\text{Cu}^{2+}]\\) في جهد الخلية؟', '\\(\\text{Cu}^{2+}\\) is a reactant, so raising it makes \\(Q < 1\\) (\\(\\ln Q < 0\\)), increasing \\(E_{\\text{cell}} > E^\\circ\\).', 'رفع تركيز متفاعل يخفض \\(Q\\) فيرتفع جهد الخلية فوق القيمة القياسية.'],
    ],
    practice: [
      ['Predict the sign of \\(\\Delta S^\\circ\\) for \\(2\\text{NH}_3(g) \\to \\text{N}_2(g) + 3\\text{H}_2(g)\\).', 'توقع إشارة الإنتروبي لتفكك الأمونيا الغازية.', 'Positive (\\(\\Delta S^\\circ > 0\\)): gas moles increase from 2 to 4, creating far more microstates.', 'موجبة لأن عدد مولات الغاز يزداد من 2 إلى 4 مما يرفع العشوائية.', [['Count gas moles on each side.', 'عدّ مولات الغاز في الطرفين.'], ['2 gas -> 4 gas increases microstates.', 'زيادة مولات الغاز تزيد الحالات المجهرية.'], ['Conclude ΔS° > 0.', 'استنتج ΔS° > 0.']]],
      ['If \\(K = 1.0\\times 10^{-4}\\) at 298 K, what is the sign of \\(\\Delta G^\\circ\\)?', 'إذا كان \\(K = 10^{-4}\\) فما إشارة \\(\\Delta G^\\circ\\)؟', 'Positive (\\(\\Delta G^\\circ > 0\\)): since \\(K < 1\\), \\(\\ln K < 0\\), so \\(-RT\\ln K > 0\\).', 'موجبة لأن \\(K < 1\\) فيكون \\(\\ln K < 0\\) وبالتالي \\(\\Delta G^\\circ > 0\\).', [['Use ΔG° = -RT ln K.', 'استخدم علاقة جيبس والاتزان.'], ['Check sign of ln(1e-4).', 'تحقق من إشارة اللوغاريتم.'], ['Multiply by negative sign.', 'اضرب في الإشارة السالبة.']]],
      ['In a galvanic cell, which electrode gains mass as the cell operates?', 'في الخلية الجلفانية أي قطب تزداد كتلته أثناء التشغيل؟', 'The cathode gains mass because aqueous metal cations are reduced and plate onto the solid cathode surface.', 'تزداد كتلة المهبط لأن كاتيونات الفلز تختزل وتترسب عليه.', [['Recall reduction happens at cathode.', 'تذكر حدوث الاختزال عند المهبط.'], ['Write M^(n+) + ne- -> M(s).', 'اكتب معادلة الاختزال.'], ['Conclude cathode mass increases.', 'استنتج زيادة كتلة المهبط.']]],
      ['How many coulombs are needed to deposit 1.0 mol of Al from \\(\\text{Al}^{3+}\\)?', 'كم كولوم يلزم لترسيب 1.0 mol ألومنيوم من \\(\\text{Al}^{3+}\\)؟', '1 mol Al requires 3 mol \\(e^-\\) → \\(Q = 3(96{,}485) = 2.89\\times 10^5\\,\\text{C}\\).', 'يلزم 3 مول إلكترونات أي \\(2.89\\times 10^5\\,\\text{C}\\).', [['Check charge 3+ on Al.', 'تحقق من شحنة الألومنيوم +3.'], ['Multiply 3 mol e- by F.', 'اضرب 3 في ثابت فاراداي.'], ['Report in coulombs.', 'اكتب الناتج بالكولوم.']]],
      ['Why does adding more solid Zn to a Zn/Cu galvanic cell NOT change \\(E_{\\text{cell}}\\)?', 'لماذا لا يغيّر إضافة مزيد من الخارصين الصلب جهد خلية Zn/Cu؟', 'Pure solids have constant activity of 1 and do not appear in \\(Q\\), so voltage is unchanged (though total run time increases).', 'المواد الصلبة النقية لا تدخل في حاصل التفاعل Q لذا لا يتغير الجهد وإن طالت مدة عمل الخلية.', [['Recall Q omits pure solids.', 'تذكر استبعاد المواد الصلبة من Q.'], ['Check Nernst equation.', 'راجع معادلة نيرنست.'], ['Distinguish voltage vs capacity.', 'ميّز بين الجهد وسعة التشغيل.']]],
    ],
  },
];

// Generate 50 unique, rich, bilingual AP Chemistry practice-set problems (>=14 diagrams, >=160-char EN solutions)
const PS_TEMPLATES = [
  ['easy', 'Unit 1 · Moles', (i) => {
    const g = 18 + i * 9; const mol = (g / 18.0).toFixed(2);
    return {
      qEn: `Calculate the number of water molecules contained in a pure \\(${g}.0\\,\\text{g}\\) sample of liquid \\(\\text{H}_2\\text{O}\\) (molar mass \\(18.0\\,\\text{g/mol}\\)).`,
      qAr: `احسب عدد جزيئات الماء الموجودة في عينة نقية كتلتها \\(${g}.0\\,\\text{g}\\) من الماء السائل \\(\\text{H}_2\\text{O}\\) علماً أن الكتلة المولية \\(18.0\\,\\text{g/mol}\\).`,
      solEn: `First convert the given mass of water into moles using the molar mass: \\(n = \\frac{${g}.0\\,\\text{g}}{18.0\\,\\text{g/mol}} = ${mol}\\,\\text{mol}\\). Next multiply by Avogadro's constant \\(6.022 \\times 10^{23}\\,\\text{mol}^{-1}\\) to obtain \\(${(parseFloat(mol) * 6.022).toFixed(2)} \\times 10^{23}\\) water molecules, verifying units cancel cleanly.`,
      solAr: `أولاً نحسب عدد المولات بقسمة الكتلة على الكتلة المولية \\(n = ${g}.0 / 18.0 = ${mol}\\,\\text{mol}\\)، ثم نضرب في ثابت أفوجادرو \\(6.022 \\times 10^{23}\\) فنحصل على \\(${(parseFloat(mol) * 6.022).toFixed(2)} \\times 10^{23}\\) جزيئاً.`,
      fig: i === 0 ? { type: 'bars', title: 'Sample Mass vs Moles H2O', bars: [{ label: '18 g', value: 1 }, { label: '36 g', value: 2 }, { label: '54 g', value: 3 }] } : undefined,
    };
  }],
  ['easy', 'Unit 1 · PES', (i) => {
    const els = [['Neon (Ne)', 'النيون', '1s² 2s² 2p⁶', 10, [2, 2, 6]], ['Magnesium (Mg)', 'المغنيسيوم', '1s² 2s² 2p⁶ 3s²', 12, [2, 2, 6, 2]], ['Sulfur (S)', 'الكبريت', '1s² 2s² 2p⁶ 3s² 3p⁴', 16, [2, 2, 6, 2, 4]], ['Chlorine (Cl)', 'الكلور', '1s² 2s² 2p⁶ 3s² 3p⁵', 17, [2, 2, 6, 2, 5]], ['Argon (Ar)', 'الأرجون', '1s² 2s² 2p⁶ 3s² 3p⁶', 18, [2, 2, 6, 2, 6]]];
    const [en, ar, cfg, z, hts] = els[i % els.length];
    return {
      qEn: `A neutral element produces a photoelectron spectrum (PES) with relative peak heights \\(${hts.join(', ')}\\) ordered from highest to lowest binding energy. Identify the element and its ground-state configuration.`,
      qAr: `يُنتج عنصر متعادل طيف إلكترونات ضوئية PES بارتفاعات قمم نسبية \\(${hts.join(', ')}\\) مرتبة من أعلى طاقة ربط لأقلها. حدد العنصر وتوزيعه الإلكتروني المستقر.`,
      solEn: `Each PES peak corresponds to an occupied subshell filled in Aufbau order from the innermost \\(1s\\) orbital outward. Summing the relative heights \\(${hts.join(' + ')} = ${z}\\) electrons yields configuration \\(${cfg}\\), which uniquely identifies neutral ${en} (\\(Z = ${z}\\)).`,
      solAr: `تمثل كل قمة في طيف PES غلافاً فرعياً مشغولاً بدءاً من \\(1s\\). وبجمع الارتفاعات النسبية نحصل على \\(${z}\\) إلكتروناً بالتوزيع \\(${cfg}\\) وهو ما يحدد عنصر ${ar}.`,
      fig: i < 2 ? { type: 'bars', title: `PES Subshell Occupancy (Z=${z})`, bars: hts.map((v, j) => ({ label: ['1s', '2s', '2p', '3s', '3p'][j], value: v })) } : undefined,
    };
  }],
  ['easy', 'Unit 2 · VSEPR', (i) => {
    const mols = [
      ['\\(\\text{PF}_3\\)', 'trigonal pyramidal', 'هرم ثلاثي', '107°', 'polar', 'قطبي', '3 bonding pairs and 1 lone pair'],
      ['\\(\\text{SO}_3\\)', 'trigonal planar', 'مثلث مستوٍ', '120°', 'nonpolar', 'غير قطبي', '3 bonding regions and 0 lone pairs'],
      ['\\(\\text{H}_2\\text{S}\\)', 'bent', 'منحنٍ', '104.5°', 'polar', 'قطبي', '2 bonding pairs and 2 lone pairs'],
      ['\\(\\text{CF}_4\\)', 'tetrahedral', 'رباعي الأوجه', '109.5°', 'nonpolar', 'غير قطبي', '4 bonding pairs and 0 lone pairs'],
      ['\\(\\text{ICl}_4^-\\)', 'square planar', 'مربع مستوٍ', '90°', 'nonpolar', 'غير قطبي', '4 bonding pairs and 2 lone pairs'],
    ];
    const [f, shEn, shAr, ang, polEn, polAr, dom] = mols[i % mols.length];
    return {
      qEn: `Use VSEPR theory to determine the molecular geometry, approximate bond angle, and overall polarity of ${f}.`,
      qAr: `استخدم نظرية VSEPR لتحديد الشكل الجزيئي والزاوية التقريبية والقطبية الكلية لـ ${f}.`,
      solEn: `Drawing the complete Lewis structure of ${f} reveals ${dom} around the central atom. Applying VSEPR electron-domain repulsion gives a ${shEn} geometry with ideal bond angle ${ang}, making the species ${polEn} after vector addition of all bond dipoles.`,
      solAr: `برسم تركيب لويس لـ ${f} يتضح التوزيع الإلكتروني حول الذرة المركزية، فتنتج هندسة ${shAr} بزاوية تقارب ${ang} مما يجعل النوع ${polAr}.`,
    };
  }],
  ['easy', 'Unit 3 · Gas Law', (i) => {
    const n = (0.25 * (i + 2)).toFixed(2); const T = 300 + i * 25; const V = 5 + i;
    const P = ((parseFloat(n) * 0.08206 * T) / V).toFixed(2);
    return {
      qEn: `${i === 0 ? 'Using the isothermal pressure-volume graph shown, a' : 'A'} sealed \\(${V}.0\\,\\text{L}\\) steel cylinder contains \\(${n}\\,\\text{mol}\\) of dry nitrogen gas at \\(${T}\\,\\text{K}\\). Assuming ideal behavior, compute the gas pressure in atmospheres.`,
      qAr: `تحتوي أسطوانة فولاذية مغلقة حجمها \\(${V}.0\\,\\text{L}\\) على \\(${n}\\,\\text{mol}\\) من غاز النيتروجين عند \\(${T}\\,\\text{K}\\). احسب ضغط الغاز بوحدة atm بافتراض سلوك مثالي.`,
      solEn: `Apply the ideal gas law \\(P = \\frac{nRT}{V}\\) with \\(R = 0.08206\\,\\text{L}\\cdot\\text{atm}/(\\text{mol}\\cdot\\text{K})\\). Substituting \\(P = \\frac{(${n})(0.08206)(${T})}{${V}.0} = ${P}\\,\\text{atm}\\). Dimensional analysis confirms mol, L, and K cancel cleanly leaving atmospheres.`,
      solAr: `بتطبيق قانون الغاز المثالي \\(P = nRT/V\\) وتعويض الثابت \\(R = 0.08206\\) نجد الضغط \\(P = ${P}\\,\\text{atm}\\).`,
      fig: i === 0 ? { type: 'plot', title: 'Isothermal Ideal Gas P vs V (300 K)', xl: [2, 10], yl: [0, 8], fns: [{ expr: '12.3/x', color: '#0284c7' }] } : undefined,
    };
  }],
  ['medium', 'Unit 3 · Beer-Lambert', (i) => {
    const eps = 120 + i * 30; const c = (0.002 + i * 0.001).toFixed(3); const A = (eps * parseFloat(c)).toFixed(3);
    return {
      qEn: `${i < 2 ? 'Referring to the linear Beer-Lambert calibration curve shown, in' : 'In'} a \\(1.00\\,\\text{cm}\\) path-length cuvette, a transition-metal complex has molar absorptivity \\(\\varepsilon = ${eps}\\,\\text{M}^{-1}\\text{cm}^{-1}\\) at \\(\\lambda_{\\max}\\). Calculate its concentration when measured absorbance is \\(A = ${A}\\).`,
      qAr: `في خلية طول مسارها \\(1.00\\,\\text{cm}\\) يمتلك معقد فلز انتقالي معامل امتصاص مولي \\(\\varepsilon = ${eps}\\,\\text{M}^{-1}\\text{cm}^{-1}\\). احسب تركيزه عندما يكون الامتصاص المقاس \\(A = ${A}\\).`,
      solEn: `By Beer-Lambert's Law, \\(A = \\varepsilon b c\\), so rearranging for molar concentration yields \\(c = \\frac{A}{\\varepsilon b} = \\frac{${A}}{(${eps}\\,\\text{M}^{-1}\\text{cm}^{-1})(1.00\\,\\text{cm})} = ${c}\\,\\text{M}\\). Using \\(\\lambda_{\\max}\\) maximizes sensitivity and minimizes slope error.`,
      solAr: `من قانون بير-لامبرت \\(c = A/(\\varepsilon b) = ${A}/(${eps}\\times 1.00) = ${c}\\,\\text{M}\\).`,
      fig: i < 2 ? { type: 'plot', title: `Beer-Lambert Curve (eps=${eps})`, xl: [0, 0.008], yl: [0, 1.2], fns: [{ expr: `${eps}*x`, color: '#0284c7' }], pts: [[parseFloat(c), parseFloat(A)]] } : undefined,
    };
  }],
  ['medium', 'Unit 4 · Titration', (i) => {
    const va = 25; const mb = (0.12 + i * 0.02).toFixed(2); const vb = 20 + i * 5;
    const ma = ((parseFloat(mb) * vb) / va).toFixed(3);
    return {
      qEn: `A \\(${va}.0\\,\\text{mL}\\) sample of monoprotic \\(\\text{HNO}_3\\) is neutralized completely by \\(${vb}.0\\,\\text{mL}\\) of \\(${mb}\\,\\text{M}\\,\\text{NaOH}\\). Determine the initial molarity of the nitric acid sample.`,
      qAr: `تعادلت عينة حجمها \\(${va}.0\\,\\text{mL}\\) من حمض النيتريك تماماً مع \\(${vb}.0\\,\\text{mL}\\) من \\(\\text{NaOH}\\) بتركيز \\(${mb}\\,\\text{M}\\). احسب التركيز المولاري الابتدائي للحمض.`,
      solEn: `Because \\(\\text{HNO}_3 + \\text{NaOH} \\to \\text{NaNO}_3 + \\text{H}_2\\text{O}\\) reacts in a 1:1 mole ratio, moles of base equal moles of acid at equivalence: \\(M_a = \\frac{M_b V_b}{V_a} = \\frac{(${mb}\\,\\text{M})(${vb}.0\\,\\text{mL})}{${va}.0\\,\\text{mL}} = ${ma}\\,\\text{M}\\).`,
      solAr: `لأن التفاعل بنسبة 1:1 تتساوى مولات الحمض والقاعدة عند التكافؤ، وبالتالي \\(M_a = (${mb}\\times ${vb}.0)/${va}.0 = ${ma}\\,\\text{M}\\).`,
    };
  }],
  ['medium', 'Unit 5 · Kinetics', (i) => {
    const hl = 15 + i * 5; const k = (0.693 / hl).toFixed(4); const t = hl * 3;
    return {
      qEn: `${i < 2 ? 'Using the first-order exponential decay curve shown, a' : 'A'} first-order decomposition has rate constant \\(k = ${k}\\,\\text{min}^{-1}\\). Determine its half-life and the fraction of original reactant remaining after \\(${t}\\,\\text{min}\\).`,
      qAr: `تفاعل تفكك من الرتبة الأولى ثابت سرعته \\(k = ${k}\\,\\text{min}^{-1}\\). أوجد عمر النصف والكسر المتبقي من المتفاعل الأصلي بعد \\(${t}\\,\\text{min}\\).`,
      solEn: `For a first-order process, half-life is concentration-independent: \\(t_{1/2} = \\frac{0.693}{${k}\\,\\text{min}^{-1}} = ${hl}.0\\,\\text{min}\\). Elapsed time \\(${t}\\,\\text{min}\\) represents exactly 3 half-lives, so the remaining fraction is \\((1/2)^3 = 1/8 = 12.5\\%\\).`,
      solAr: `عمر النصف للرتبة الأولى ثابت ويساوي \\(0.693 / ${k} = ${hl}.0\\,\\text{min}\\)، وبعد 3 أعمار نصف (\\(${t}\\,\\text{min}\\)) يتبقى \\(1/8 = 12.5\\%\\).`,
      fig: i < 2 ? { type: 'plot', title: `1st-Order Decay (t1/2 = ${hl} min)`, xl: [0, t], yl: [0, 1.05], fns: [{ expr: `Math.exp(-${k}*x)`, color: '#dc2626' }], pts: [[0, 1], [hl, 0.5], [hl * 2, 0.25], [t, 0.125]] } : undefined,
    };
  }],
  ['medium', 'Unit 6 · Calorimetry', (i) => {
    const m = 100 + i * 25; const dt = 4 + i * 2; const n = 0.05;
    const qkJ = ((m * 4.18 * dt) / 1000).toFixed(2);
    const dh = (-parseFloat(qkJ) / n).toFixed(1);
    return {
      qEn: `In an insulated calorimeter, reacting \\(0.050\\,\\text{mol}\\) of limiting reagent warms \\(${m}\\,\\text{g}\\) of aqueous solution (\\(c = 4.18\\,\\text{J/g}\\cdot^\\circ\\text{C}\\)) by \\(+${dt}.0^\\circ\\text{C}\\). Calculate \\(\\Delta H_{\\text{rxn}}\\) in kJ/mol.`,
      qAr: `في مسعر معزول أدى تفاعل \\(0.050\\,\\text{mol}\\) من المادة المحددة إلى تسخين \\(${m}\\,\\text{g}\\) من المحلول المائي بمقدار \\(+${dt}.0^\\circ\\text{C}\\). احسب \\(\\Delta H_{\\text{rxn}}\\) بوحدة kJ/mol.`,
      solEn: `Compute heat gained by the solution: \\(q_{\\text{soln}} = (${m}\\,\\text{g})(4.18\\,\\text{J/g}\\cdot^\\circ\\text{C})(${dt}.0^\\circ\\text{C}) = ${qkJ}\\,\\text{kJ}\\). Because temperature rose, the reaction is exothermic (\\(q_{\\text{rxn}} = -${qkJ}\\,\\text{kJ}\\)). Dividing by \\(0.050\\,\\text{mol}\\) gives \\(\\Delta H_{\\text{rxn}} = ${dh}\\,\\text{kJ/mol}\\).`,
      solAr: `حرارة المحلول \\(q_{\\text{soln}} = ${qkJ}\\,\\text{kJ}\\)، وبما أن الحرارة ارتفعت فالتفاعل طارد وبقسمة \\(-${qkJ}\\) على 0.050 mol نحصل على \\(\\Delta H_{\\text{rxn}} = ${dh}\\,\\text{kJ/mol}\\).`,
      fig: i < 2 ? { type: 'bars', title: `Calorimetry Run (m=${m}g, dT=+${dt}C)`, bars: [{ label: 'q_soln (kJ)', value: parseFloat(qkJ) }, { label: '|ΔH|/10', value: Math.abs(parseFloat(dh)) / 10 }] } : undefined,
    };
  }],
  ['hard', 'Unit 7 · Equilibrium & Ksp', (i) => {
    const s = [0.001, 0.002, 0.003, 0.004, 0.005][i % 5];
    const ksp = (4 * s * s * s).toExponential(2);
    return {
      qEn: `${i < 2 ? 'Using the ICE equilibrium table shown, at' : 'At'} 298 K, the sparingly soluble salt \\(\\text{MX}_2(s)\\) has molar solubility \\(s = ${s.toFixed(3)}\\,\\text{M}\\) in pure water. Calculate its solubility product constant \\(K_{sp}\\).`,
      qAr: `عند 298 K تبلغ الذوبانية المولية للملح شحيح الذوبان \\(\\text{MX}_2(s)\\) في الماء النقي \\(s = ${s.toFixed(3)}\\,\\text{M}\\). احسب حاصل الذوبانية \\(K_{sp}\\).`,
      solEn: `Dissociation proceeds as \\(\\text{MX}_2(s) \\rightleftharpoons \\text{M}^{2+}(aq) + 2\\text{X}^-(aq)\\), producing \\([\\text{M}^{2+}] = s\\) and \\([\\text{X}^-] = 2s\\). Substituting into \\(K_{sp} = [\\text{M}^{2+}][\\text{X}^-]^2 = (s)(2s)^2 = 4s^3 = 4(${s.toFixed(3)})^3 = ${ksp}\\).`,
      solAr: `يتفكك الملح إلى أيون فلز وأيوني لافلز فتكون \\(K_{sp} = 4s^3 = 4(${s.toFixed(3)})^3 = ${ksp}\\).`,
      fig: i < 2 ? { type: 'table', headers: ['Species', 'Initial', 'Equilibrium'], rows: [['MX2(s)', 'solid', 'solid'], ['M2+(aq)', '0', `${s.toFixed(3)} M`], ['X-(aq)', '0', `${(2 * s).toFixed(3)} M`]] } : undefined,
    };
  }],
  ['hard', 'Unit 8 · Buffers & Unit 9 · Electrochem', (i) => {
    if (i % 2 === 0) {
      const pka = (4.20 + i * 0.4).toFixed(2); const ratio = [0.5, 2.0, 4.0][Math.floor(i / 2) % 3];
      const ph = (parseFloat(pka) + Math.log10(ratio)).toFixed(2);
      return {
        qEn: `${i < 4 ? 'Referring to the Henderson-Hasselbalch buffer curve shown, a' : 'A'} buffer solution is prepared with weak acid \\(\\text{HA}\\) (\\(\\text{p}K_a = ${pka}\\)) and its conjugate base \\(\\text{A}^-\\) in a molar ratio \\([\\text{A}^-]/[\\text{HA}] = ${ratio.toFixed(1)}\\). Calculate the buffer pH.`,
        qAr: `حُضّر محلول منظم من حمض ضعيف قيمته \\(\\text{p}K_a = ${pka}\\) وقاعدته المرافقة بنسبة مولارية \\([\\text{A}^-]/[\\text{HA}] = ${ratio.toFixed(1)}\\). احسب pH المحلول.`,
        solEn: `Apply the Henderson-Hasselbalch equation directly: \\(\\text{pH} = \\text{p}K_a + \\log\\left(\\frac{[\\text{A}^-]}{[\\text{HA}]}\\right) = ${pka} + \\log(${ratio.toFixed(1)}) = ${ph}\\). Since both conjugate forms are present in appreciable amounts, the solution resists sharp pH changes.`,
        solAr: `بتطبيق معادلة هندرسون-هاسلبالخ نجد \\(\\text{pH} = ${pka} + \\log(${ratio.toFixed(1)}) = ${ph}\\).`,
        fig: i < 4 ? { type: 'plot', title: `Buffer pH vs Ratio (pKa=${pka})`, xl: [0.2, 5], yl: [parseFloat(pka) - 1, parseFloat(pka) + 1], fns: [{ expr: `${pka} + Math.log10(x)`, color: '#059669' }], pts: [[ratio, parseFloat(ph)]] } : undefined,
      };
    }
    const eCat = (0.34 + i * 0.1).toFixed(2); const eAn = (-0.76 + i * 0.05).toFixed(2);
    const eCell = (parseFloat(eCat) - parseFloat(eAn)).toFixed(2);
    const dg = (-(2 * 96485 * parseFloat(eCell)) / 1000).toFixed(1);
    return {
      qEn: `A 2-electron galvanic cell couples a cathode (\\(E^\\circ_{\\text{red}} = +${eCat}\\,\\text{V}\\)) with an anode (\\(E^\\circ_{\\text{red}} = ${eAn}\\,\\text{V}\\)). Compute \\(E^\\circ_{\\text{cell}}\\) and standard Gibbs free energy \\(\\Delta G^\\circ\\) in kJ/mol.`,
      qAr: `خلية جلفانية تنقل إلكترونين فيها جهد اختزال المهبط \\(+${eCat}\\,\\text{V}\\) وجهد اختزال المصعد \\(${eAn}\\,\\text{V}\\). احسب \\(E^\\circ_{\\text{cell}}\\) وطاقة جيبس القياسية \\(\\Delta G^\\circ\\) بوحدة kJ/mol.`,
      solEn: `Compute standard cell potential as \\(E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cat}} - E^\\circ_{\\text{an}} = (${eCat}) - (${eAn}) = +${eCell}\\,\\text{V}\\). Then apply \\(\\Delta G^\\circ = -nFE^\\circ = -(2)(96{,}485\\,\\text{C/mol})(${eCell}\\,\\text{V}) / 1000 = ${dg}\\,\\text{kJ/mol}\\), confirming thermodynamic favorability.`,
      solAr: `جهد الخلية \\(E^\\circ = ${eCell}\\,\\text{V}\\) ومن العلاقة \\(\\Delta G^\\circ = -nFE^\\circ\\) نجد \\(\\Delta G^\\circ = ${dg}\\,\\text{kJ/mol}\\).`,
      fig: { type: 'bars', title: `Galvanic Potentials (E°cell=${eCell} V)`, bars: [{ label: 'E° cathode', value: parseFloat(eCat) }, { label: 'E° cell', value: parseFloat(eCell) }] },
    };
  }],
];

const practiceRaw = [];
for (let t = 0; t < 10; t++) {
  const [diff, , fn] = PS_TEMPLATES[t];
  for (let i = 0; i < 5; i++) {
    const it = fn(i);
    practiceRaw.push({ diff, ...it });
  }
}

writeApSciTrack(APCHEM_CFG, UNITS, practiceRaw, APCHEM_LINKS);
