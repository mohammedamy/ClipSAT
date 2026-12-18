#!/usr/bin/env node
'use strict';

/**
 * Generates College Board AP Biology (2025-2026 CED, 8 Units)
 * -> content/apbio/ (_meta.json, apbio-u1..u8.json, _practice-set.json) + src/apbio/index.njk
 */

const { b, writeApSciTrack } = require('./ap_sci_curr_helpers');

const APBIO_CFG = {
  id: 'apbio',
  pfx: 'apbio',
  shortCode: 'AP Bio',
  trackLabel: 'AP Biology',
  titleEn: 'AP Biology',
  titleAr: 'الأحياء المتقدمة (AP Biology)',
  subEn: 'Complete 8-unit College Board CED curriculum covering Macromolecules, Water Potential, Energetics, Signal Transduction, Chi-Square Genetics, Operons, Hardy-Weinberg & Ecology',
  subAr: 'منهج مجلس الكليات الكامل في 8 وحدات: الجزيئات الحيوية، جهد الماء، الطاقة الخلوية، نقل الإشارات، الوراثة ومربع كاي، الأوبرونات، هاردي-واينبرغ وعلم البيئة',
  enTitle: 'AP Biology · 8-Unit College Board CED Syllabus & Question Bank',
  enDesc: 'Master AP Biology with 8 bilingual CED units, interactive biology labs, 1,344+ verified MCQs & FRQs, AP Equations Sheet, worksheets, and 20 full practice exams.',
  keywords: 'AP Biology, College Board CED, Water Potential, Chi-Square, Hardy-Weinberg, Operons, Ecology, AP Bio practice exams',
  color: '#059669',
  icon: '🧬',
  tags: ['AP', 'College Board', 'Biology', 'STEM', 'Lab Science'],
  scopeNotice: b(
    'Aligned 100% to the College Board AP Biology Course and Exam Description (CED): 8 official units, 60 MCQ (90 min, 50%) + 6 FRQs (2 Long + 4 Short, 90 min, 50%), four-function/scientific/graphing calculator and AP Biology Equations & Formulas Sheet permitted throughout.',
    'متوافق 100% مع وصف منهج واختبار AP Biology الرسمي من مجلس الكليات: 8 وحدات رسمية، 60 سؤال اختيار من متعدد (90 دقيقة، 50%) و6 أسئلة مقالية حرة (2 طويلان و4 قصيرة، 90 دقيقة، 50%) مع السماح بالحاسبة وورقة معادلات الأحياء في القسمين.'
  ),
  introDlEn: 'Download print-ready AP Biology unit worksheets, 20 full-length exams, complete Preparation Book (PDF & DOCX), and CBT packs.',
  introDlAr: 'حمّل أوراق عمل وحدات AP Biology القابلة للطباعة و20 اختباراً كاملاً وكتاب التحضير الشامل بصيغتي PDF وDOCX وحزم الاختبار المحوسب.',
  pdfTitle: b('AP Biology Complete Preparation Book (PDF)', 'كتاب التحضير الشامل لأحياء AP (PDF)'),
  pdfDesc: b('200 curated AP-level biology questions across all 8 CED units with experimental design analysis and AP equations sheet.', '200 سؤال أحياء بمستوى AP عبر الوحدات الثماني مع تحليل التجارب وورقة المعادلات الرسمية.'),
  docxTitle: b('AP Biology Editable Preparation Book (DOCX)', 'كتاب تحضير AP Biology القابل للتعديل (DOCX)'),
  docxDesc: b('Editable Word companion for AP Biology teachers and lab investigations.', 'نسخة Word قابلة للتعديل لمعلمي أحياء AP والتجارب المخبرية.'),
  wsLibraryText: b('8 bilingual CED unit worksheets + 20 printable full-length exams with AP scoring rubrics.', '8 أوراق عمل ثنائية اللغة و20 اختباراً كاملاً قابلاً للطباعة مع نماذج التصحيح.'),
  eyebrow: b('College Board AP® · 8 Official CED Units', 'مجلس الكليات AP® · 8 وحدات منهج رسمية'),
  stats: [
    b('8 CED Units', '8 وحدات رسمية'),
    b('1,344 Bank Items (MCQ + FRQ)', '1,344 سؤالاً (متعدد ومقالي)'),
    b('8 Interactive Bio Labs', '8 مختبرات أحياء تفاعلية'),
    b('AP Bio Equations & Chi²', 'معادلات AP وجدول كاي تربيع'),
  ],
  tgTitle: b('AP Biology Full Exam (60 MCQ + 6 FRQ · 180 min)', 'اختبار AP Biology الكامل (60 متعدد + 6 مقالي · 180 دقيقة)'),
  tgTitleEn: 'AP Biology Full Exam',
  tgSprintTitle: b('AP Biology Timed Section I Sprint (20 Qs · 30 min)', 'تدريب سريع لقسم AP Biology الأول (20 سؤالاً · 30 دقيقة)'),
  tgSections: b('Section I: 60 MCQ (90 min) · Section II: 6 FRQ (90 min) · Calculator & Bio Formulas', 'القسم الأول: 60 متعدد (90 د) · القسم الثاني: 6 مقالي (90 د) · الحاسبة وورقة المعادلات'),
  tgIntro: b('Generate zero-redundancy AP Biology exams calibrated to College Board CED weights and 3PL IRT parameters.', 'ولّد اختبارات AP Biology خالية من التكرار وموزونة حسب أوزان مجلس الكليات.'),
  tgDesc: b('Full Section I + Section II blueprint covering all 8 CED units with AP scoring guidelines.', 'مخطط كامل للقسمين الأول والثاني يغطي الوحدات الثماني مع معايير التصحيح.'),
  examBtnSummary: '60 MCQ + 6 FRQ · 180 min',
  examBtnSummaryAr: '60 متعدد + 6 مقالي · 180 د',
  examMinutes: 180,
  psHeading: b('AP Biology 50-Problem Mastery Set', 'مجموعة الإتقان (50 مسألة) لأحياء AP'),
  psIntro: b('Fifty non-redundant AP Biology problems spanning all 8 CED units including water potential, enzyme kinetics, chi-square, Hardy-Weinberg, and population ecology.', 'خمسون مسألة أحياء AP غير مكررة تغطي الوحدات الثماني شاملةً جهد الماء وحركية الإنزيمات ومربع كاي وهاردي-واينبرغ والبيئة.'),
  crossLinks: [
    { label: 'AP Chemistry', chapterId: 'apchem-u1', trackId: 'apchem' },
    { label: 'AP Statistics', chapterId: 'apstats-ch1', trackId: 'apstats' },
  ],
  syllabusMap: {
    heading: b('Official College Board AP Biology CED Blueprint (8 Units)', 'المخطط الرسمي لمنهج AP Biology من مجلس الكليات (8 وحدات)'),
    intro: b('Unit weights match the official College Board AP Biology Course and Exam Description.', 'الأوزان أدناه تطابق الوصف الرسمي لمجلس الكليات.'),
    columns: [b('CED Unit', 'الوحدة'), b('Core Topics', 'المحاور الأساسية'), b('Exam Weight', 'وزن الاختبار')],
    rows: [
      [b('Unit 1', 'الوحدة 1'), b('Water Polarity, Macromolecules, Nucleic Acids & Proteins', 'قطبية الماء، الجزيئات الكبرى، الأحماض النووية والبروتينات'), b('8–11%', '8–11%')],
      [b('Unit 2', 'الوحدة 2'), b('Organelles, SA:V Ratio, Membranes & Water Potential Ψ', 'العضيات، نسبة السطح للحجم، الأغشية وجهد الماء'), b('10–13%', '10–13%')],
      [b('Unit 3', 'الوحدة 3'), b('Enzymes, Photosynthesis, Respiration & Chemiosmosis', 'الإنزيمات، البناء الضوئي، التنفس الخلوي والأسموزية الكيميائية'), b('12–16%', '12–16%')],
      [b('Unit 4', 'الوحدة 4'), b('Signal Transduction, Feedback Loops, Mitosis & Checkpoints', 'نقل الإشارة، التغذية الراجعة، الانقسام المتساوي ونقاط التفتيش'), b('10–15%', '10–15%')],
      [b('Unit 5', 'الوحدة 5'), b('Meiosis, Mendelian/Non-Mendelian Inheritance & Chi-Square', 'الانقسام المنصف، الوراثة المندلية وغير المندلية ومربع كاي'), b('8–11%', '8–11%')],
      [b('Unit 6', 'الوحدة 6'), b('Replication, Transcription, Translation, Operons & Biotech', 'التضاعف، النسخ، الترجمة، الأوبرونات والتقنية الحيوية'), b('12–16%', '12–16%')],
      [b('Unit 7', 'الوحدة 7'), b('Natural Selection, Hardy-Weinberg, Speciation & Phylogeny', 'الانتخاب الطبيعي، هاردي-واينبرغ، التنوع والتطور'), b('13–20%', '13–20%')],
      [b('Unit 8', 'الوحدة 8'), b('Population Growth, Community Diversity & Trophic Cascades', 'نمو الجماعات، تنوع المجتمعات والشلالات الغذائية'), b('10–15%', '10–15%')],
    ],
  },
};

const APBIO_LINKS = [
  { label: b('College Board AP Biology CED', 'وصف منهج AP Biology الرسمي'), url: 'https://apcentral.collegeboard.org/courses/ap-biology' },
  { label: b('AP Biology Equations & Formulas Sheet', 'ورقة معادلات وقوانين أحياء AP'), url: 'https://apcentral.collegeboard.org/media/pdf/ap-biology-equations-and-formulas-sheet.pdf' },
];

const UNITS = [
  {
    id: 'apbio-u1',
    titleEn: 'Chemistry of Life',
    titleAr: 'كيمياء الحياة',
    railEn: '1. Chemistry of Life',
    railAr: '1. كيمياء الحياة',
    unitBadge: 'Unit 1',
    weightBadge: '8–11%',
    domain: 'Unit 1 · Chemistry of Life',
    introEn: 'Unit 1 establishes how water’s polarity and hydrogen bonding sustain life and how dehydration synthesis and hydrolysis assemble and break down carbohydrates, lipids, proteins, and antiparallel nucleic acids.',
    introAr: 'تؤسس الوحدة الأولى لكيفية دعم قطبية الماء وروابطه الهيدروجينية للحياة وكيف يبني التكثيف والتحلل المائي الكربوهيدرات والليبيدات والبروتينات والأحماض النووية متعاكسة الاتجاه.',
    def: [
      'Definition · Directionality & Polymer Linkages',
      'تعريف · الاتجاهية وروابط البوليمرات الحيوية',
      'Dehydration synthesis removes \\(\\text{H}_2\\text{O}\\) to form covalent linkages (glycosidic, ester, peptide, phosphodiester); hydrolysis adds \\(\\text{H}_2\\text{O}\\) to cleave them. DNA/RNA run antiparallel (\\(5\'\\to 3\'\\)) and proteins run \\(\\text{N-terminus}\\to\\text{C-terminus}\\).',
      'يزيل التكثيف جزيء ماء لتكوين روابط تساهمية بينما يضيف التحلل المائي الماء لكسرها، وتعمل سلاسل DNA/RNA باتجاه متعاكس \\(5\'\\to 3\'\\) والبروتينات من الطرف الأميني للكربوكسيلي.',
    ],
    fig1: { type: 'bars', title: 'Thermal & Cohesion Metrics of Water vs Ethanol', bars: [{ label: 'H2O c (J/gC)', value: 4.18 }, { label: 'EtOH c (J/gC)', value: 2.44 }, { label: 'H2O H-bonds', value: 4.0 }] },
    fig1Cap: ['Extensive hydrogen bonding gives water exceptionally high specific heat, cohesion, adhesion, and surface tension.', 'تمنح الروابط الهيدروجينية الماء حرارة نوعية وتماسكاً وتلاصقاً وتوتراً سطحياً استثنائياً.'],
    core: [
      'Protein structure has four hierarchical levels: primary (covalent peptide sequence), secondary (backbone H-bonded \\(\\alpha\\)-helices and \\(\\beta\\)-sheets), tertiary (R-group hydrophobic, ionic, disulfide, and H-bond folding), and quaternary (multiple polypeptides).',
      'لبنية البروتين أربعة مستويات: الأولية (تسلسل الأحماض الأمينية)، الثانوية (روابط هيدروجينية للهيكل)، الثالثية (تفاعلات المجموعات الجانبية R)، والرابعية (تجمع عدة سلاسل عديد ببتيد).',
    ],
    thm: [
      'Structure-Function Principle · R-Group Chemistry',
      'مبدأ البنية والوظيفة · كيمياء المجموعات الجانبية R',
      'Substituting a hydrophobic nonpolar amino acid (e.g., valine) for a hydrophilic charged residue (e.g., glutamate in sickle-cell hemoglobin) disrupts tertiary/quaternary folding and alters biological function.',
      'استبدال حمض أميني كاره للماء بآخر مشحون محب للماء يخل بالطي الثالثي والرابعي للبروتين ويغير وظيفته الحيوية.',
    ],
    exp: {
      canvasId: 'apbioU1Canvas',
      titleEn: 'Interactive Water H-Bond & Protein Folding Lab',
      titleAr: 'مختبر الروابط الهيدروجينية وطي البروتين',
      ariaEn: 'Interactive biological pH, temperature, and protein stability simulator',
      ariaAr: 'محاكي تفاعلي لأثر الحرارة ودرجة الحموضة على ثبات البروتين',
      capEn: 'Temperature, pH, H-bond stability, and retained native protein fold',
      capAr: 'الحرارة والأس الهيدروجيني وثبات الطي الطبيعي للبروتين',
      controls: [
        { id: 'apbioU1T', labelEn: 'Temp (°C)', labelAr: 'الحرارة (°C)', min: 10, max: 85, value: 37, step: 1, dispId: 'apbioU1TVal', dispVal: '37 °C' },
        { id: 'apbioU1PH', labelEn: 'Solution pH', labelAr: 'الأس الهيدروجيني', min: 2, max: 12, value: 7.4, step: 0.2, dispId: 'apbioU1PHVal', dispVal: '7.4' },
      ],
      readouts: [
        ['apbioU1Fold', 'Native Fold (%)', 'الطي السليم (%)', '100%'],
        ['apbioU1State', 'Protein Status', 'حالة البروتين', 'Functional Native'],
        ['apbioU1Bond', 'Primary Bonds', 'الروابط الأولية', 'Intact Peptide'],
      ],
      noteEn: 'Extreme heat or pH breaks non-covalent H-bonds and ionic R-group bridges (denaturation) while leaving primary peptide bonds intact.',
      noteAr: 'تكسر الحرارة أو الحموضة المتطرفة الروابط غير التساهمية (التمسخ) بينما تبقى الروابط الببتيدية الأولية سليمة.',
    },
    fig2: { type: 'table', headers: ['Macromolecule', 'Monomer', 'Key Elements', 'Linkage'], rows: [['Carbohydrate', 'Monosaccharide', 'C, H, O', 'Glycosidic'], ['Protein', 'Amino Acid', 'C, H, O, N, (S)', 'Peptide'], ['Nucleic Acid', 'Nucleotide', 'C, H, O, N, P', 'Phosphodiester'], ['Lipid', 'Glycerol + Fatty Acids', 'C, H, O, (P)', 'Ester']] },
    fig2Cap: ['Elemental signatures distinguish nucleic acids (P, N) from proteins (N, S) and carbohydrates (C, H, O).', 'تميّز العناصر الكيميائية الأحماض النووية بالفوسفور والبروتينات بالنيتروجين والكبريت.'],
    deep: [
      'DNA uses deoxyribose and thymine (A–T with 2 H-bonds, G–C with 3 H-bonds), giving higher melting temperature to GC-rich helices; RNA uses ribose (2\'-OH) and uracil.',
      'يستخدم DNA سكر منقوص الأكسجين والثايمين (رابطتان بين A-T وثلاث بين G-C)، بينما يستخدم RNA سكر الريبوز واليوراسيل.',
    ],
    warn: [
      'AP FRQ Pitfall · Denaturation Does NOT Break Peptide Bonds',
      'خطأ شائع · التمسخ لا يكسر الروابط الببتيدية',
      'Thermal or pH denaturation disrupts secondary/tertiary/quaternary interactions, NEVER the covalent primary amino acid sequence.',
      'يؤثر التمسخ على التراكيب الثانوية والثالثية والرابعية فقط دون كسر تسلسل الأحماض الأمينية الأولي.',
    ],
    pf: [
      'Molecular Mechanism · Transpiration Pull in Xylem',
      'آلية جزيئية · سحب النتح في الخشب النباتي',
      'Hydrogen bonds between water molecules create cohesion (continuous water column) while H-bonds to polar cellulose cell walls create adhesion against gravity.',
      'تُنشئ الروابط الهيدروجينية بين جزيئات الماء التماسك، وبين الماء وجدران الخشب التلاصق لرفع العصارة عكس الجاذبية.',
    ],
    tip: [
      'Exam Strategy · Chargaff Base-Pair Math',
      'استراتيجية · حساب نسب القواعد النيتروجينية',
      'In double-stranded DNA, \\(\\%A = \\%T\\) and \\(\\%G = \\%C\\) with \\(\\%A + \\%G = 50\\%\\). If cytosine is 22%, guanine is 22%, leaving 56% split evenly as 28% A and 28% T.',
      'في DNA ثنائي الشريط تتساوى نسب A مع T وG مع C، فإذا كان السيتوسين 22% فإن الأدينين 28%.',
    ],
    table: [
      'DNA vs RNA Structural Comparison',
      'مقارنة بنيوية بين DNA وRNA',
      [['Feature', 'الخاصية'], ['DNA', 'DNA'], ['RNA', 'RNA']],
      [
        [['Pentose Sugar', 'السكر الخماسي'], ['Deoxyribose (2\'-H)', 'منقوص الأكسجين'], ['Ribose (2\'-OH)', 'ريبوز']],
        [['Pyrimidines', 'البيريميدينات'], ['Cytosine, Thymine', 'سيتوسين وثايمين'], ['Cytosine, Uracil', 'سيتوسين ويوراسيل']],
        [['Strands', 'السلاسل'], ['Double-stranded antiparallel', 'مزدوج الشريط متعاكس'], ['Usually single-stranded', 'غالباً أحادي الشريط']],
      ],
    ],
    cards: [
      ['Dehydration Synthesis', 'تفاعل التكثيف', 'Removes H2O to join monomers covalently', 'يزيل جزيء ماء لربط المونومرات تساهمياً'],
      ['Water Specific Heat', 'الحرارة النوعية للماء', 'High due to H-bonds; buffers organismal temp', 'مرتفعة بسبب الروابط الهيدروجينية فتثبّت حرارة الكائنات'],
      ['Phospholipid Amphipathy', 'طبيعة الفوسفوليبيد المزدوجة', 'Hydrophilic phosphate head + hydrophobic fatty tails', 'رأس فوسفاتي محب للماء وذيلان دهنيان كارهان للماء'],
      ['Antiparallel DNA', 'تعاكس سلسلتي DNA', '5\'→3\' paired against 3\'→5\'', 'شريط 5\'→3\' يقابله شريط 3\'→5\''],
      ['R-Group Folding', 'طي المجموعات الجانبية', 'Hydrophobic R-groups fold inward in aqueous cytosol', 'تنطوي المجموعات الكارهة للماء نحو الداخل المائي'],
    ],
    worked: [
      ['Chargaff Base Composition', 'نسب القواعد حسب تشارجاف', 'A double-stranded DNA genome is 18% guanine. Calculate the percentages of C, A, and T.', 'جينوم DNA ثنائي الشريط يحوي 18% جوانين. احسب نسب C وA وT.', 'G = C = 18% (sum 36%). Remaining 64% splits equally → A = 32% and T = 32%.', 'بما أن G=C=18% يتبقى 64% تنقسم بالتساوي لتكون A=32% وT=32%.'],
      ['Radioactive Tracing (P vs S)', 'التتبع الإشعاعي للفوسفور والكبريت', 'Why did Hershey & Chase use \\(^{32}\\text{P}\\) to label DNA and \\(^{35}\\text{S}\\) to label protein?', 'لماذا استخدم هيرشي وتشيس \\(^{32}\\text{P}\\) لوسم DNA و\\(^{35}\\text{S}\\) لوسم البروتين؟', 'Phosphate groups in nucleotide backbones contain P (absent in proteins), whereas cysteine/methionine amino acids contain S (absent in DNA).', 'يوجد الفوسفور في هيكل DNA دون البروتينات بينما يوجد الكبريت في البروتينات دون DNA.'],
      ['Unsaturated Lipid Fluidity', 'سيولة الدهون غير المشبعة', 'Why do cis double bonds in phospholipid tails keep membranes fluid at low temperatures?', 'لماذا تحافظ الروابط المزدوجة cis في ذيول الفوسفوليبيد على سيولة الغشاء عند البرد؟', 'Cis double bonds introduce rigid kinks that prevent tight van der Waals packing between adjacent fatty acid tails.', 'تحدث الروابط المزدوجة انثناءات تمنع التراص المحكم بين ذيول الأحماض الدهنية فتزيد السيولة.'],
      ['Point Mutation Effect on Tertiary Folding', 'أثر الطفرة النقطية في الطي الثالثي', 'A mutation replaces a surface polar serine with nonpolar leucine. Predict how the protein folds in aqueous cytosol.', 'طفرة تستبدل سيرين قطبي على السطح بليوسين غير قطبي. توقع أثرها في الطي.', 'Nonpolar leucine avoids water and pulls inward or causes abnormal hydrophobic aggregation with neighboring proteins.', 'يميل الليوسين الكاره للماء للانطواء نحو الداخل أو التجمع الشاذ مع بروتينات مجاورة.'],
    ],
    practice: [
      ['How many water molecules are released when 12 amino acids join into a linear polypeptide?', 'كم جزيء ماء يتحرر عند ارتباط 12 حمضاً أمينياً في سلسلة خطية؟', 'Joining \\(n\\) monomers forms \\(n-1\\) peptide bonds, releasing \\(12 - 1 = 11\\) water molecules.', 'يربط تكوين سلسلة من n مونومر بـ n-1 رابطة، فيتحرر 11 جزيء ماء.', [['Count peptide bonds between 12 residues.', 'احسب عدد الروابط الببتيدية بين 12 حمضاً.'], ['Each bond removes 1 H2O.', 'كل رابطة تزيل جزيء ماء واحد.'], ['Compute 12 - 1 = 11.', 'الناتج 11.']]],
      ['Why does ice float on liquid water and protect aquatic life?', 'لماذا يطفو الجليد فوق الماء السائل ويحمي الحياة المائية؟', 'In solid ice, each water molecule locks into a crystalline lattice of 4 H-bonds that spaces molecules farther apart, making ice less dense than liquid water.', 'ترتب الروابط الهيدروجينية جزيئات الجليد في شبكة بلورية متباعدة تقلل كثافته عن الماء السائل فيطفو ويعزل الماء تحته.', [['Compare molecular spacing in ice vs liquid.', 'قارن تباعد الجزيئات في الجليد والسائل.'], ['Link spacing to lower density.', 'اربط التباعد بانخفاض الكثافة.'], ['Explain thermal insulation.', 'اشرح العزل الحراري للحياة المائية.']]],
      ['Which level of protein structure is stabilized primarily by backbone H-bonds?', 'أي مستوى من بنية البروتين يثبته بشكل رئيسي الترابط الهيدروجيني في الهيكل الأساسي؟', 'Secondary structure (\\(\\alpha\\)-helices and \\(\\beta\\)-pleated sheets) is stabilized by H-bonds between backbone carbonyl O and amide H atoms.', 'البنية الثانوية (حلزون ألفا وصفائح بيتا) تثبتها الروابط الهيدروجينية للهيكل الببتيدي.', [['Distinguish backbone vs R-groups.', 'ميّز بين الهيكل الأساسي والمجموعات الجانبية.'], ['Recall alpha-helix and beta-sheet.', 'تذكر حلزون ألفا وصفائح بيتا.'], ['Identify secondary structure.', 'حدد البنية الثانوية.']]],
      ['Write the complementary antiparallel DNA strand to \\(5\'\\text{-ATGCTA-3\'}\\).', 'اكتب شريط DNA المكمل والمتعاكس للشريط \\(5\'\\text{-ATGCTA-3\'}\\).', 'Pairing A↔T and G↔C antiparallel gives \\(3\'\\text{-TACGAT-5\'}\\) (or \\(5\'\\text{-TAGCAT-3\'}\\)).', 'بمزاوجة القواعد باتجاه متعاكس ينتج \\(3\'\\text{-TACGAT-5\'}\\).', [['Pair A-T and G-C.', 'زاوج A مع T وG مع C.'], ['Flip 5\' and 3\' ends.', 'اعكس النهايتين 5\' و3\'.'], ['Double-check orientation.', 'تحقق من الاتجاه.']]],
      ['Why does starch serve as energy storage while cellulose builds rigid plant cell walls?', 'لماذا يعمل النشا كمخزن طاقة بينما يبني السليلوز جدران الخلايا الصلبة؟', 'Starch uses \\(\\alpha\\)-1,4 glycosidic linkages (helical, digestible), whereas cellulose uses \\(\\beta\\)-1,4 linkages forming straight H-bonded microfibrils.', 'يرتبط النشا بروابط ألفا-1,4 الحلزونية القابلة للهضم بينما يرتبط السليلوز بروابط بيتا-1,4 المستقيمة شديدة التماسك.', [['Compare alpha vs beta glucose.', 'قارن جلوكوز ألفا وبيتا.'], ['Link linkage geometry to shape.', 'اربط نوع الرابطة بالشكل.'], ['Connect shape to function.', 'اربط الشكل بالوظيفة.']]],
    ],
  },
  {
    id: 'apbio-u2',
    titleEn: 'Cell Structure, Membranes & Water Potential',
    titleAr: 'بنية الخلية والأغشية وجهد الماء',
    railEn: '2. Cells & Ψ',
    railAr: '2. الخلية وجهد الماء',
    unitBadge: 'Unit 2',
    weightBadge: '10–13%',
    domain: 'Unit 2 · Cell Structure and Function',
    introEn: 'Unit 2 examines compartmentalized organelles, surface-area-to-volume (SA:V) constraints, fluid-mosaic selective permeability, active vs passive transport, endosymbiosis, and quantitative water potential \\(\\Psi = \\Psi_p + \\Psi_s\\).',
    introAr: 'تدرس الوحدة الثانية عضيات الخلية وتجزئتها ونسبة المساحة السطحية للحجم والنفاذية الانتقائية للغشاء البلازمي والنقل النشط والسلبي والتكافل الداخلي وحساب جهد الماء \\(\\Psi = \\Psi_p + \\Psi_s\\).',
    def: [
      'Definition · Water Potential & Solute Potential',
      'تعريف · جهد الماء وجهد المذاب',
      'Total water potential is \\(\\Psi = \\Psi_p + \\Psi_s\\) where solute potential is \\(\\Psi_s = -iCRT\\) (\\(R = 0.0831\\,\\text{L}\\cdot\\text{bar}/(\\text{mol}\\cdot\\text{K})\\)). Water always moves spontaneously from HIGHER (less negative) \\(\\Psi\\) to LOWER (more negative) \\(\\Psi\\).',
      'جهد الماء الكلي \\(\\Psi = \\Psi_p + \\Psi_s\\) حيث \\(\\Psi_s = -iCRT\\). ويتحرك الماء تلقائياً دائماً من الجهد المائي الأعلى إلى الجهد المائي الأقل.',
    ],
    fig1: { type: 'plot', title: 'Cube Surface-Area-to-Volume Ratio (SA:V = 6/s)', xl: [1, 10], yl: [0, 6.5], fns: [{ expr: '6/x', color: '#059669' }], pts: [[1, 6], [2, 3], [6, 1]] },
    fig1Cap: ['Smaller cells achieve far higher SA:V ratios, enabling rapid nutrient uptake and waste removal across the plasma membrane.', 'تحقق الخلايا الأصغر نسبة سطح إلى حجم أعلى بكثير مما يسرّع تبادل المواد عبر الغشاء.'],
    core: [
      'Small nonpolar molecules (\\(\\text{O}_2, \\text{CO}_2, \\text{N}_2\\)) diffuse freely through the hydrophobic phospholipid core; polar water moves rapidly via aquaporins, while ions require channel or carrier proteins.',
      'تنتشر الجزيئات الصغيرة غير القطبية بحرية عبر اللب الدهني، بينما يتحرك الماء عبر الأكوابورينات وتحتاج الأيونات لبروتينات قنوية أو ناقلة.',
    ],
    thm: [
      'Endosymbiotic Theory · Origin of Mitochondria & Chloroplasts',
      'نظرية التكافل الداخلي · أصل الميتوكوندريا والبلاستيدات',
      'Mitochondria and chloroplasts originated as free-living prokaryotes engulfed by ancestral eukaryotes—evidenced by double membranes, circular naked DNA, 70S ribosomes, and binary fission.',
      'نشأت الميتوكوندريا والبلاستيدات من بدائيات نواة متكافلة، بدليل الأغشية المزدوجة والـ DNA الحلقي وريبوسومات 70S والانشطار الثنائي.',
    ],
    exp: {
      canvasId: 'apbioU2Canvas',
      titleEn: 'Interactive Water Potential (Ψ = Ψp + Ψs) Lab',
      titleAr: 'مختبر جهد الماء والأسموزية التفاعلي',
      ariaEn: 'Interactive AP Biology water potential Ψ = Ψp - iCRT osmosis calculator',
      ariaAr: 'حاسبة تفاعلية لجهد الماء والأسموزية في أحياء AP',
      capEn: 'Solute molarity C, ionization constant i, pressure Ψp, and net water flow',
      capAr: 'تركيز المذاب وثابت التأين وجهد الضغط واتجاه حركة الماء',
      controls: [
        { id: 'apbioU2C', labelEn: 'Molarity C (M)', labelAr: 'التركيز المولاري C', min: 0, max: 1.0, value: 0.4, step: 0.05, dispId: 'apbioU2CVal', dispVal: '0.40 M' },
        { id: 'apbioU2I', labelEn: 'Ionization i (1=sucr, 2=NaCl)', labelAr: 'ثابت التأين i', min: 1, max: 2, value: 1, step: 1, dispId: 'apbioU2IVal', dispVal: '1 (Sucrose)' },
        { id: 'apbioU2Pp', labelEn: 'Pressure Ψp (bar)', labelAr: 'جهد الضغط Ψp', min: 0, max: 12, value: 3, step: 0.5, dispId: 'apbioU2PpVal', dispVal: '+3.0 bar' },
      ],
      readouts: [
        ['apbioU2Ps', 'Solute Ψs (295 K)', 'جهد المذاب Ψs', '-9.81 bar'],
        ['apbioU2Psi', 'Total Ψ (bar)', 'جهد الماء الكلي', '-6.81 bar'],
        ['apbioU2Flow', 'In Pure Water (Ψ=0)', 'في الماء النقي', 'Water Enters Cell'],
      ],
      noteEn: 'Set i = 2 for NaCl (dissociates into Na+ and Cl-) vs i = 1 for sucrose; watch Ψs double in magnitude.',
      noteAr: 'اختر i=2 لكلوريد الصوديوم مقابل i=1 للسكروز ولاحظ تضاعف جهد المذاب.',
    },
    fig2: { type: 'bars', title: 'Potato Core Mass Change (%) vs Sucrose Molarity', bars: [{ label: '0.0 M', value: 18 }, { label: '0.2 M', value: 6 }, { label: '0.4 M', value: -4 }, { label: '0.8 M', value: -19 }] },
    fig2Cap: ['The x-intercept (0% mass change, ~0.32 M) identifies the isotonic sucrose concentration matching the potato cell solute potential.', 'نقطة تقاطع المنحنى مع الصفر تحدد التركيز متساوي الأسموزية المكافئ لجهد المذاب داخل خلايا البطاطس.'],
    deep: [
      'The \\(\\text{Na}^+/\\text{K}^+\\) ATPase pump hydrolyzes ATP to export 3 \\(\\text{Na}^+\\) and import 2 \\(\\text{K}^+\\) against both concentration gradients, establishing an electrogenic membrane potential.',
      'تضخ مضخة الصوديوم-البوتاسيوم 3 أيونات صوديوم للخارج وأيوني بوتاسيوم للداخل باستهلاك ATP مكونة جهداً غشائياً كهربائياً.',
    ],
    warn: [
      'AP FRQ Pitfall · Forgetting the Negative Sign or Ionization Factor i',
      'خطأ شائع · نسيان الإشارة السالبة أو عامل التأين i',
      'Adding solute ALWAYS makes \\(\\Psi_s\\) MORE NEGATIVE. Remember \\(i = 1\\) for sucrose/glucose, \\(i = 2\\) for NaCl, and \\(i = 3\\) for \\(\\text{CaCl}_2\\), with temperature in KELVIN (\\(T = ^\\circ\\text{C} + 273\\)).',
      'إضافة المذاب تجعل \\(\\Psi_s\\) سالباً دائماً؛ تذكر \\(i=1\\) للسكروز و\\(i=2\\) لـ NaCl ودرجة الحرارة بالكلفن.',
    ],
    pf: [
      'Plant vs Animal Cells in Hypotonic Solution',
      'الخلايا النباتية مقابل الحيوانية في الوسط منخفض التركيز',
      'Water rushes in; animal cells lyse (burst), whereas plant cells build positive turgor pressure \\(\\Psi_p > 0\\) against the rigid cellulose cell wall until \\(\\Psi_{\\text{cell}} = \\Psi_{\\text{env}}\\).',
      'يتدفق الماء للداخل فتتحلل الخلية الحيوانية، بينما يبني الجدار الخلوي النباتي ضغط امتلاء موجباً حتى يتساوى جهد الماء.',
    ],
    tip: [
      'Exam Strategy · SA:V Formulas on AP Sheet',
      'استراتيجية · حساب نسبة المساحة للحجم',
      'Sphere: \\(SA/V = 3/r\\); Cube: \\(SA/V = 6/s\\). Folded membranes (cristae, microvilli, thylakoids) maximize SA:V without enlarging cell volume.',
      'للكرة \\(3/r\\) وللمكعب \\(6/s\\)، وتزيد الطيات مثل الأعراف والخملات المساحة السطحية دون تضخيم الحجم.',
    ],
    table: [
      'Membrane Transport Modes',
      'أنماط النقل عبر الغشاء البلازمي',
      [['Mode', 'النمط'], ['Gradient Direction', 'اتجاه التدرج'], ['ATP Needed?', 'يحتاج ATP؟'], ['Example', 'مثال']],
      [
        [['Simple Diffusion', 'انتشار بسيط'], ['High → Low', 'مرتفع ← منخفض'], ['No', 'لا'], ['O2, CO2', 'O2, CO2']],
        [['Facilitated Diffusion', 'انتشار ميسّر'], ['High → Low', 'مرتفع ← منخفض'], ['No', 'لا'], ['Aquaporins, GLUT', 'أكوابورينات']],
        [['Active Transport', 'نقل نشط'], ['Low → High', 'منخفض ← مرتفع'], ['Yes', 'نعم'], ['Na+/K+ pump, H+ pump', 'مضخة Na+/K+']],
      ],
    ],
    cards: [
      ['Water Potential', 'جهد الماء', '\\(\\Psi = \\Psi_p + \\Psi_s\\)', '\\(\\Psi = \\Psi_p + \\Psi_s\\)'],
      ['Solute Potential', 'جهد المذاب', '\\(\\Psi_s = -iCRT\\) (\\(R = 0.0831\\))', '\\(\\Psi_s = -iCRT\\)'],
      ['Open Beaker Ψp', 'جهد الضغط في كأس مفتوح', '\\(\\Psi_p = 0\\) bar in open atmospheric containers', '\\(\\Psi_p = 0\\) في الأوعية المفتوحة'],
      ['Cube SA:V', 'نسبة السطح لحجم المكعب', '\\(SA/V = 6/s\\) (larger for smaller cells)', '\\(SA/V = 6/s\\) وتكبر بصغر الخلية'],
      ['Endomembrane Path', 'مسار الإفراز الخلوي', 'Rough ER → Golgi → Secretory Vesicle → Exocytosis', 'الشبكة الخشنة ← جولجي ← حويصلات ← إخراج خلوي'],
    ],
    worked: [
      ['Sucrose Solute Potential', 'حساب جهد المذاب للسكروز', 'Calculate \\(\\Psi_s\\) of an open \\(0.50\\,\\text{M}\\) sucrose beaker at \\(27^\\circ\\text{C}\\).', 'احسب \\(\\Psi_s\\) لمحلول سكروز مفتوح \\(0.50\\,\\text{M}\\) عند \\(27^\\circ\\text{C}\\).', '\\(T = 300\\,\\text{K}, i = 1 \\Rightarrow \\Psi_s = -(1)(0.50)(0.0831)(300) = -12.5\\,\\text{bar}\\).', '\\(\\Psi_s = -(1)(0.50)(0.0831)(300) = -12.5\\,\\text{bar}\\).'],
      ['Net Osmotic Flow Direction', 'تحديد اتجاه حركة الماء', 'A plant cell has \\(\\Psi_s = -8.0\\,\\text{bar}\\) and \\(\\Psi_p = +3.0\\,\\text{bar}\\). It is placed in an open \\(-3.5\\,\\text{bar}\\) solution. Which way does water move?', 'خلية نباتية \\(\\Psi_s = -8\\) و\\(\\Psi_p = +3\\) وضعت في محلول \\(-3.5\\,\\text{bar}\\). أين يتحرك الماء؟', 'Cell \\(\\Psi = -8.0 + 3.0 = -5.0\\,\\text{bar}\\). Since \\(-3.5 > -5.0\\), water flows INTO the cell.', 'جهد الخلية \\(-5.0\\,\\text{bar}\\) وهو أقل من المحلول \\(-3.5\\,\\text{bar}\\) فيدخل الماء للخلية.'],
      ['SA:V Ratio Comparison', 'مقارنة نسبة السطح للحجم', 'Compare SA:V for a 2 μm cube cell versus a 6 μm cube cell.', 'قارن نسبة السطح للحجم لمكعب ضلعه 2 μm مقابل 6 μm.', '\\(6/2 = 3.0\\,\\mu\\text{m}^{-1}\\) vs \\(6/6 = 1.0\\,\\mu\\text{m}^{-1}\\): the smaller cell has 3× higher SA:V.', 'للمكعب الأصغر نسبة \\(3.0\\) مقابل \\(1.0\\) أي ثلاثة أضعاف كفاءة التبادل.'],
      ['Compartmentalization Advantage', 'فائدة التجزئة الخلوية', 'Why do lysosomes maintain internal pH ~4.8 inside a pH 7.2 cytosol?', 'لماذا تحافظ الليسوسومات على pH داخلي 4.8 داخل سيتوسول pH 7.2؟', 'Membrane compartmentalization allows proton pumps to optimize hydrolytic enzyme activity inside lysosomes while protecting cytosolic proteins from digestion.', 'تحصر الأغشية الإنزيمات الهاضمة في وسطها الحمضي الأمثل وتحمي بروتينات السيتوسول من التحلل.'],
    ],
    practice: [
      ['Find \\(\\Psi_s\\) of \\(0.20\\,\\text{M}\\,\\text{NaCl}\\) at 298 K.', 'احسب \\(\\Psi_s\\) لمحلول \\(0.20\\,\\text{M}\\,\\text{NaCl}\\) عند 298 K.', 'With \\(i = 2\\), \\(\\Psi_s = -(2)(0.20)(0.0831)(298) = -9.91\\,\\text{bar}\\).', 'مع \\(i=2\\) نجد \\(\\Psi_s = -9.91\\,\\text{bar}\\).', [['Use i = 2 for NaCl.', 'استخدم i=2 لكلوريد الصوديوم.'], ['Multiply -i*C*R*T.', 'احسب -iCRT.'], ['Report negative bars.', 'اكتب الناتج السالب بالبار.']]],
      ['What happens to a red blood cell placed in a hypertonic saline solution?', 'ماذا يحدث لخلية دم حمراء عند وضعها في محلول ملحي عالي التركيز؟', 'The outside solution has lower (more negative) water potential, so water leaves the cell by osmosis and it shrivels (crenates).', 'يمتلك المحلول الخارجي جهد ماء أقل فيخرج الماء من الخلية وتنكمش.', [['Compare Ψ inside vs outside.', 'قارن جهد الماء داخلاً وخارجاً.'], ['Flow goes high Ψ to low Ψ.', 'يتجه الماء من الأعلى للأقل جهداً.'], ['Predict cell shrinkage.', 'توقع انكماش الخلية.']]],
      ['Which organelle modifies, sorts, and packages secretory proteins into vesicles?', 'أي عضية تعدّل وتفرز وتغلف البروتينات الإفرازية في حويصلات؟', 'The Golgi apparatus processes proteins arriving from the rough ER and ships them to target membranes or secretion.', 'جهاز جولجي يستقبل البروتينات من الشبكة الخشنة ويعدّلها ويغلفها.', [['Trace secretory pathway.', 'تتبع مسار الإفراز.'], ['Identify sorting hub.', 'حدد مركز الفرز والتغليف.'], ['Name Golgi apparatus.', 'اذكر جهاز جولجي.']]],
      ['Why is a 10 μm spherical cell more efficient at diffusion than a 30 μm sphere?', 'لماذا تكون خلية كروية قطرها 10 μm أكفأ في الانتشار من 30 μm؟', 'Because \\(SA/V = 3/r\\) is 3× larger for the smaller sphere, giving shorter internal diffusion distance and more membrane per unit volume.', 'لأن \\(3/r\\) أكبر بثلاث مرات للخلية الأصغر مع مسافة انتشار داخلية أقصر.', [['Apply SA/V = 3/r.', 'طبّق 3/r.'], ['Compute ratio 3×.', 'احسب النسبة 3 أضعاف.'], ['Link to nutrient exchange rate.', 'اربط ذلك بسرعة التبادل.']]],
      ['List two lines of evidence supporting endosymbiosis for chloroplasts.', 'اذكر دليلين يدعمان نظرية التكافل الداخلي للبلاستيدات الخضراء.', 'Chloroplasts possess circular DNA distinct from nuclear DNA, 70S bacterial-like ribosomes, double membranes, and replicate via binary fission.', 'تمتلك DNA حلقياً وريبوسومات 70S وغشاءً مزدوجاً وتنقسم بالانشطار الثنائي.', [['Mention circular DNA.', 'اذكر الـ DNA الحلقي.'], ['Mention 70S ribosomes or double membrane.', 'اذكر ريبوسومات 70S أو الغشاء المزدوج.'], ['Link to prokaryotic ancestry.', 'اربطها ببدائيات النواة.']]],
    ],
  },
  {
    id: 'apbio-u3',
    titleEn: 'Cellular Energetics',
    titleAr: 'الطاقة الخلوية (الإنزيمات والتنفس والبناء الضوئي)',
    railEn: '3. Energetics',
    railAr: '3. الطاقة الخلوية',
    unitBadge: 'Unit 3',
    weightBadge: '12–16%',
    domain: 'Unit 3 · Cellular Energetics',
    introEn: 'Unit 3 connects enzyme kinetics and competitive/allosteric inhibition to metabolic energy capture in photosynthesis (light reactions & Calvin cycle) and cellular respiration (glycolysis, Krebs, ETC, and chemiosmosis).',
    introAr: 'تربط الوحدة الثالثة حركية الإنزيمات والتثبيط التنافسي وغير التنافسي باقتناص الطاقة في البناء الضوئي والتنفس الخلوي والأسموزية الكيميائية.',
    def: [
      'Definition · Enzyme Catalysis & Chemiosmosis',
      'تعريف · التحفيز الإنزيمي والأسموزية الكيميائية',
      'Enzymes bind substrates at an active site to lower activation energy \\(E_a\\) without altering \\(\\Delta G\\). Both mitochondria and chloroplasts synthesize ATP via a proton-motive \\(\\text{H}^+\\) gradient driving ATP synthase.',
      'ترتبط الإنزيمات بالركيزة لخفض طاقة التنشيط دون تغيير \\(\\Delta G\\)، وتصنع الميتوكوندريا والبلاستيدات ATP عبر تدرج بروتونات \\(\\text{H}^+\\) يشغّل إنزيم ATP synthase.',
    ],
    fig1: { type: 'plot', title: 'Enzyme Rate vs [Substrate]: Normal vs Competitive Inhibitor', xl: [0, 10], yl: [0, 11], fns: [{ expr: '10*x/(1+x)', color: '#059669' }, { expr: '10*x/(4+x)', color: '#dc2626' }] },
    fig1Cap: ['A competitive inhibitor raises apparent Km but high [S] still reaches the same Vmax; a noncompetitive inhibitor permanently lowers Vmax.', 'يرفع المثبط التنافسي Km لكنه يبلغ نفس Vmax عند تراكيز ركيزة عالية، بينما يخفض المثبط غير التنافسي Vmax.'],
    core: [
      'In photosynthesis, light reactions on the thylakoid membrane split \\(\\text{H}_2\\text{O}\\) (releasing \\(\\text{O}_2\\)) to produce ATP and NADPH, which power carbon fixation in the stroma (Calvin cycle).',
      'في البناء الضوئي تشطر التفاعلات الضوئية الماء على أغشية الثايلاكويد لإنتاج ATP وNADPH اللازمين لتثبيت الكربون في حلقة كالفن داخل اللحمة.',
    ],
    thm: [
      'Respiration Coupling · Role of Oxygen & Fermentation',
      'اقتران التنفس · دور الأكسجين والتخمر',
      'Oxygen serves as the terminal electron acceptor of the mitochondrial ETC, forming \\(\\text{H}_2\\text{O}\\). Without \\(\\text{O}_2\\), fermentation regenerates \\(\\text{NAD}^+\\) from NADH so glycolysis can keep producing 2 net ATP.',
      'يعمل الأكسجين كمستقبل نهائي للإلكترونات مكوناً الماء، وعند غيابه يجدد التخمر \\(\\text{NAD}^+\\) لاستمرار التحلل السكري.',
    ],
    exp: {
      canvasId: 'apbioU3Canvas',
      titleEn: 'Interactive Enzyme Kinetics & Inhibition Lab',
      titleAr: 'مختبر حركية الإنزيمات والتثبيط التفاعلي',
      ariaEn: 'Interactive Michaelis-Menten enzyme velocity and inhibition lab',
      ariaAr: 'مختبر تفاعلي لسرعة الإنزيمات والتثبيط التنافسي وغير التنافسي',
      capEn: 'Substrate concentration, inhibitor mode, Vmax, and reaction velocity',
      capAr: 'تركيز الركيزة ونوع المثبط والسرعة القصوى وسرعة التفاعل',
      controls: [
        { id: 'apbioU3Sub', labelEn: '[Substrate] (mM)', labelAr: 'تركيز الركيزة (mM)', min: 0.5, max: 10, value: 3, step: 0.5, dispId: 'apbioU3SubVal', dispVal: '3.0 mM' },
        { id: 'apbioU3Inh', labelEn: 'Inhibitor (0=None,1=Comp,2=Non)', labelAr: 'المثبط (0-2)', min: 0, max: 2, value: 0, step: 1, dispId: 'apbioU3InhVal', dispVal: 'None' },
      ],
      readouts: [
        ['apbioU3Vel', 'Reaction Rate v', 'سرعة التفاعل', '7.50 μmol/s'],
        ['apbioU3Vmax', 'Effective Vmax', 'السرعة القصوى', '10.0 μmol/s'],
        ['apbioU3Km', 'Apparent Km', 'ثابت Km الظاهري', '1.0 mM'],
      ],
      noteEn: 'Compare inhibitor 1 (competitive—overcome by high [S]) with inhibitor 2 (noncompetitive—lowers Vmax at all [S]).',
      noteAr: 'قارن المثبط التنافسي (يمكن التغلب عليه بزيادة الركيزة) مع غير التنافسي (يخفض Vmax دائماً).',
    },
    fig2: { type: 'bars', title: 'Approximate ATP Yield per Glucose Molecule', bars: [{ label: 'Glycolysis', value: 2 }, { label: 'Krebs Cycle', value: 2 }, { label: 'Oxidative Phos.', value: 28 }] },
    fig2Cap: ['Oxidative phosphorylation via ETC chemiosmosis produces ~90% of aerobic cellular ATP.', 'تنتج الفسفرة التأكسدية عبر الأسموزية الكيميائية نحو 90% من مجمل ATP الهوائي.'],
    deep: [
      'Proton gradients face opposite geometries: mitochondria pump \\(\\text{H}^+\\) FROM matrix TO intermembrane space (low pH in IMS), whereas chloroplasts pump \\(\\text{H}^+\\) FROM stroma INTO the thylakoid lumen (low pH in lumen).',
      'تضخ الميتوكوندريا البروتونات من الحشوة إلى الحيز بين الغشائي، بينما تضخها البلاستيدات من اللحمة إلى تجويف الثايلاكويد.',
    ],
    warn: [
      'AP FRQ Pitfall · Purpose of Fermentation Is NOT Making Extra ATP',
      'خطأ شائع · هدف التخمر ليس إنتاج ATP إضافي',
      'Fermentation reactions themselves produce ZERO ATP; their sole essential role is oxidizing NADH back to \\(\\text{NAD}^+\\) so glycolysis does not stall.',
      'تفاعلات التخمر ذاتها لا تنتج أي ATP؛ هدفها الوحيد إعادة أكسدة NADH إلى \\(\\text{NAD}^+\\) لمنع توقف التحلل السكري.',
    ],
    pf: [
      'Uncouplers & Brown Fat Thermogenesis',
      'فصل الاقتران وتوليد الحرارة',
      'A proton-leak uncoupler (like DNP or UCP1) allows \\(\\text{H}^+\\) to bypass ATP synthase, collapsing ATP synthesis while ETC oxygen consumption accelerates and energy dissipates as heat.',
      'تسمح مواد فصل الاقتران بتسرب البروتونات بعيداً عن ATP synthase فيتوقف إنتاج ATP وتتبدد الطاقة كحرارة.',
    ],
    tip: [
      'Exam Strategy · Track Carbon & Electron Carriers',
      'استراتيجية · تتبع الكربون وحاملات الإلكترونات',
      'Respiration uses \\(\\text{NAD}^+ / \\text{FAD}\\) to strip electrons from glucose to \\(\\text{CO}_2\\); Photosynthesis uses \\(\\text{NADP}^+\\) (P for Photosynthesis) to reduce \\(\\text{CO}_2\\) into G3P sugar.',
      'يستخدم التنفس \\(\\text{NAD}^+ / \\text{FAD}\\) بينما يستخدم البناء الضوئي \\(\\text{NADP}^+\\).',
    ],
    table: [
      'Cellular Respiration vs Photosynthesis',
      'مقارنة التنفس الخلوي والبناء الضوئي',
      [['Stage', 'المرحلة'], ['Location', 'الموقع'], ['Key Outputs', 'النواتج الرئيسة']],
      [
        [['Glycolysis', 'التحلل السكري'], ['Cytosol (all organisms)', 'السيتوسول'], ['2 Pyruvate, 2 ATP, 2 NADH', '2 بيروفات، 2 ATP، 2 NADH']],
        [['Citric Acid Cycle', 'حلقة كربس'], ['Mitochondrial Matrix', 'حشوة الميتوكوندريا'], ['CO2, 2 ATP, 6 NADH, 2 FADH2', 'CO2، 2 ATP، 6 NADH، 2 FADH2']],
        [['Light Reactions', 'التفاعلات الضوئية'], ['Thylakoid Membrane', 'غشاء الثايلاكويد'], ['O2, ATP, NADPH', 'O2، ATP، NADPH']],
        [['Calvin Cycle', 'حلقة كالفن'], ['Chloroplast Stroma', 'لحمة البلاستيدة'], ['G3P sugar (uses ATP, NADPH)', 'سكر G3P']],
      ],
    ],
    cards: [
      ['Competitive Inhibitor', 'مثبط تنافسي', 'Binds active site; overcome by raising [substrate]', 'يرتبط بالموقع النشط ويُتغلب عليه بزيادة الركيزة'],
      ['Allosteric / Noncompetitive', 'مثبط غير تنافسي', 'Binds allosteric site; alters active-site shape, lowers Vmax', 'يرتبط بموقع آخر ويغيّر شكل الموقع النشط ويخفض Vmax'],
      ['Terminal e- Acceptor', 'المستقبل النهائي للإلكترونات', 'O2 in aerobic ETC → forms H2O', 'الأكسجين O2 في التنفس الهوائي لتكوين الماء'],
      ['Source of O2 in Plants', 'مصدر الأكسجين بالبناء الضوئي', 'Photolysis of H2O at Photosystem II (not CO2)', 'تحلل الماء في النظام الضوئي الثاني وليس من CO2'],
      ['Universal Pathway', 'المسار الأيضي المشترك', 'Glycolysis occurs in cytosol of all domains of life', 'يحدث التحلل السكري في سيتوسول جميع الكائنات الحية'],
    ],
    worked: [
      ['Identifying Inhibitor Type', 'تحديد نوع المثبط الإنزيمي', 'Adding compound X lowers enzyme rate at low [S], but excess [S] restores full Vmax. Classify X.', 'إضافة المركب X تخفض السرعة عند تركيز ركيزة منخفض لكن زيادة الركيزة تعيد Vmax كاملة. صنّف X.', 'Compound X is a competitive inhibitor competing directly with substrate for the active site.', 'المركب X مثبط تنافسي ينافس الركيزة مباشرة على الموقع النشط.'],
      ['Proton Gradient pH Prediction', 'توقع pH التدرج البروتوني', 'During active light reactions in chloroplasts, does the thylakoid lumen become more acidic or more basic than the stroma?', 'أثناء التفاعلات الضوئية هل يصبح تجويف الثايلاكويد أكثر حمضية أم قاعدية من اللحمة؟', 'More acidic (lower pH): ETC pumps \\(\\text{H}^+\\) into the thylakoid lumen and water splitting releases additional \\(\\text{H}^+\\) there.', 'أكثر حمضية لأن سلسلة نقل الإلكترون تضخ \\(\\text{H}^+\\) إلى التجويف كما يحرره انشطار الماء.'],
      ['Respirometer O2 Consumption', 'قياس استهلاك الأكسجين في المسعر التنفسي', 'Why is KOH placed in a respirometer measuring germinating pea respiration?', 'لماذا يُوضع KOH في جهاز قياس تنفس البذور النابتة؟', 'KOH absorbs evolved \\(\\text{CO}_2\\) gas into solid carbonate so volume decrease directly reflects \\(\\text{O}_2\\) consumed.', 'يمتص KOH غاز \\(\\text{CO}_2\\) المنطلق بحيث يعكس نقص الحجم مباشرة استهلاك الأكسجين.'],
      ['Cyanide Poisoning Mechanism', 'آلية التسمم بالسيانيد', 'Cyanide blocks Complex IV of the ETC. Predict immediate effects on proton gradient and ATP synthesis.', 'يعيق السيانيد المعقد الرابع في سلسلة نقل الإلكترون. توقع أثره على تدرج البروتونات وإنتاج ATP.', 'Electron flow halts, proton pumping stops, the \\(\\text{H}^+\\) gradient collapses, and oxidative phosphorylation ceases.', 'يتوقف نقل الإلكترونات وضخ البروتونات فينهار التدرج ويتوقف تصنيع ATP التأكسدي.'],
    ],
    practice: [
      ['Where does the \\(\\text{O}_2\\) released during photosynthesis originate?', 'ما مصدر غاز الأكسجين المنطلق في البناء الضوئي؟', 'From the splitting (photolysis) of water molecules at Photosystem II, confirmed using \\(^{18}\\text{O}\\)-labeled water.', 'من انشطار جزيئات الماء في النظام الضوئي الثاني.', [['Recall Photosystem II.', 'تذكر النظام الضوئي الثاني.'], ['Contrast H2O vs CO2.', 'قارن الماء وثاني أكسيد الكربون.'], ['Cite 18O isotope experiment.', 'استشهد بتجربة نظير 18O.']]],
      ['Why does glycolysis support common ancestry across all domains of life?', 'لماذا يدعم التحلل السكري السلف المشترك لجميع الكائنات؟', 'Glycolysis uses conserved enzymes in the cytosol without requiring organelles or oxygen, indicating evolution before eukaryotic compartmentalization and atmospheric \\(\\text{O}_2\\).', 'يحدث التحلل السكري بإنزيمات محفوظة في السيتوسول دون عضيات أو أكسجين في جميع الكائنات.', [['Note cytosolic location.', 'لاحظ حدوثه في السيتوسول.'], ['Note anaerobic nature.', 'لاحظ أنه لا يحتاج أكسجين.'], ['Link to early common ancestor.', 'اربطه بالسلف المشترك القديم.']]],
      ['What happens to ATP synthase if the inner mitochondrial membrane becomes freely permeable to \\(\\text{H}^+\\)?', 'ماذا يحدث لإنتاج ATP إذا أصبح الغشاء الداخلي للميتوكوندريا منفذاً بحرية للبروتونات؟', 'Protons diffuse across the lipid bilayer without passing through ATP synthase, eliminating the proton-motive force and halting ATP production.', 'تتسرب البروتونات خارج إنزيم ATP synthase فينهار التدرج ويتوقف إنتاج ATP.', [['Check requirement for chemiosmosis.', 'تحقق من شرط الأسموزية الكيميائية.'], ['Trace proton bypass.', 'تتبع تسرب البروتونات.'], ['Predict ATP drop.', 'توقع توقف ATP.']]],
      ['How does the Calvin cycle stall immediately in total darkness?', 'لماذا تتوقف حلقة كالفن سريعاً في الظلام التام؟', 'Although it does not absorb light directly, the Calvin cycle rapidly depletes ATP and NADPH generated exclusively by the light reactions.', 'لأنها تستهلك سريعاً ATP وNADPH اللذين تنتجهما التفاعلات الضوئية فقط.', [['Identify Calvin inputs.', 'حدد مدخلات حلقة كالفن.'], ['Link to light-reaction products.', 'اربطها بنواتج التفاعلات الضوئية.'], ['Conclude cycle halts.', 'استنتج توقف الحلقة.']]],
      ['Explain why enzyme activity drops steeply above its optimum temperature.', 'فسّر هبوط نشاط الإنزيم بحدة فوق حرارته المثلى.', 'Excess thermal kinetic energy disrupts H-bonds and hydrophobic interactions, denaturing the active-site 3D shape so substrate can no longer bind.', 'تؤدي الحرارة المفرطة لتمسخ الشكل ثلاثي الأبعاد للموقع النشط فتعجز الركيزة عن الارتباط.', [['Distinguish kinetic rise vs denaturation.', 'ميّز بين زيادة التصادم والتمسخ.'], ['Cite active-site deformation.', 'اذكر تغير شكل الموقع النشط.'], ['Conclude binding fails.', 'استنتج فشل ارتباط الركيزة.']]],
    ],
  },
  {
    id: 'apbio-u4',
    titleEn: 'Cell Communication & Cell Cycle',
    titleAr: 'التواصل الخلوي ودورة الخلية',
    railEn: '4. Signaling & Cycle',
    railAr: '4. الإشارات والانقسام',
    unitBadge: 'Unit 4',
    weightBadge: '10–15%',
    domain: 'Unit 4 · Cell Communication and Cell Cycle',
    introEn: 'Unit 4 covers reception–transduction–response cascades (GPCRs, phosphorylation, cAMP second messengers), positive vs negative feedback homeostasis, mitosis, and cyclin-CDK cell cycle checkpoints.',
    introAr: 'تغطي الوحدة الرابعة سلاسل الاستقبال والتحويل والاستجابة (مستقبلات GPCR والفسفرة وcAMP) والتغذية الراجعة السلبية والإيجابية والانقسام المتساوي ونقاط التفتيش بمركب سايكلين-CDK.',
    def: [
      'Definition · Signal Transduction & Feedback Loops',
      'تعريف · نقل الإشارة وحلقات التغذية الراجعة',
      'Signaling proceeds in three stages: Reception (ligand binds specific receptor), Transduction (phosphorylation cascades amplify signal via kinases/cAMP), and Cellular Response. Negative feedback restores set points; positive feedback amplifies change.',
      'يمر التواصل بثلاث مراحل: الاستقبال، التحويل والتضخيم بالفسفرة والرسل الثانوية، ثم الاستجابة. وتعيد التغذية الراجعة السلبية التوازن بينما تضخّم الإيجابية التغير.',
    ],
    fig1: { type: 'plot', title: 'Cyclin Concentration & MPF Activity Across Cell Cycle', xl: [0, 10], yl: [0, 10], fns: [{ expr: '1.5 + 7*((x%5)/5)', color: '#059669' }, { expr: 'x%5 > 3.8 ? 8.5 : 1.5', color: '#dc2626' }] },
    fig1Cap: ['Cyclin accumulates steadily during interphase, activating CDK to form MPF at the G2/M checkpoint, then rapidly degrades to exit mitosis.', 'يتراكم السايكلين خلال الطور البيني لتنشيط CDK عند نقطة G2/M ثم يتحلل سريعاً لإنهاء الانقسام.'],
    core: [
      'Hydrophilic peptide ligands (epinephrine, insulin) bind plasma-membrane receptors; hydrophobic steroid ligands (testosterone, estrogen) cross the bilayer to bind intracellular transcription-factor receptors.',
      'ترتبط الليجندات الببتيدية المحبة للماء بمستقبلات غشائية، بينما تعبر الستيرويدات الكارهة للماء الغشاء لترتبط بمستقبلات داخلية.',
    ],
    thm: [
      'Checkpoint Control · Proto-Oncogenes vs Tumor Suppressors',
      'نقاط التفتيش · الجينات المسرطنة والكابحة للأورام',
      'G1, G2, and M checkpoints halt division if DNA is damaged or chromosomes are unattached. Gain-of-function mutations in proto-oncogenes (gas pedal) or loss-of-function in tumor suppressors like p53 (brakes) drive uncontrolled proliferation.',
      'توقف نقاط G1 وG2 وM الانقسام عند تلف DNA، وتؤدي طفرات تنشيط الجينات المسرطنة أو تعطيل كابحات الأورام مثل p53 إلى تكاثر غير منضبط.',
    ],
    exp: {
      canvasId: 'apbioU4Canvas',
      titleEn: 'Interactive Signal Amplification & Feedback Lab',
      titleAr: 'مختبر تضخيم الإشارة والتغذية الراجعة',
      ariaEn: 'Interactive kinase cascade signal amplification and insulin-glucose feedback simulator',
      ariaAr: 'محاكي تفاعلي لتضخيم الإشارة بالفسفرة والتغذية الراجعة',
      capEn: 'Cascade depth, amplification factor, and activated target proteins',
      capAr: 'عمق السلسلة ومعامل التضخيم وعدد البروتينات المنشّطة',
      controls: [
        { id: 'apbioU4Steps', labelEn: 'Kinase Steps', labelAr: 'خطوات الكيناز', min: 1, max: 5, value: 3, step: 1, dispId: 'apbioU4StepsVal', dispVal: '3 steps' },
        { id: 'apbioU4Gain', labelEn: 'Gain per Step', labelAr: 'التضخيم/خطوة', min: 2, max: 10, value: 5, step: 1, dispId: 'apbioU4GainVal', dispVal: '5×' },
      ],
      readouts: [
        ['apbioU4Amp', 'Total Amplification', 'التضخيم الكلي', '125×'],
        ['apbioU4Time', 'Response Speed', 'سرعة الاستجابة', 'Seconds (Cytosolic)'],
        ['apbioU4Off', 'Reset Enzyme', 'إنزيم الإيقاف', 'Protein Phosphatase'],
      ],
      noteEn: 'Protein kinases ADD phosphates to relay signals; protein phosphatases REMOVE phosphates to turn the cascade off.',
      noteAr: 'تضيف إنزيمات الكيناز الفوسفات لنقل الإشارة، وتزيلها إنزيمات الفوسفاتاز لإيقافها.',
    },
    fig2: { type: 'bars', title: 'Duration of Mitotic Cell Cycle Phases (24 h Cell)', bars: [{ label: 'G1 (10 h)', value: 10 }, { label: 'S (8 h)', value: 8 }, { label: 'G2 (4 h)', value: 4 }, { label: 'M (2 h)', value: 2 }] },
    fig2Cap: ['Cells spend ~90% of the cycle in Interphase (G1, S, G2); DNA replicates exclusively during S phase.', 'تقضي الخلية نحو 90% من دورتها في الطور البيني ويتضاعف DNA حصراً في طور S.'],
    deep: [
      'A single ligand can trigger different responses in liver cells versus heart muscle cells because each differentiated cell expresses distinct receptor subtypes or intracellular relay proteins.',
      'يمكن لليجند واحد إحداث استجابات مختلفة في خلايا مختلفة تبعاً لاختلاف المستقبلات أو بروتينات التوصيل الداخلية المعبر عنها.',
    ],
    warn: [
      'AP FRQ Pitfall · Confusing Negative Feedback With "Bad" Outcome',
      'خطأ شائع · الخلط بين التغذية السلبية والنتيجة السيئة',
      'Negative feedback is BENEFICIAL homeostasis (insulin lowering high blood glucose, thermoregulation). Positive feedback amplifies a deviation (oxytocin during childbirth, fruit ripening by ethylene).',
      'التغذية الراجعة السلبية مفيدة للاستتباب (مثل الأنسولين)، أما الإيجابية فتضخم التغير مثل الأوكسيتوسين عند الولادة والإيثيلين في نضج الثمار.',
    ],
    pf: [
      'Mitosis Preserves Ploidy & Genetic Identity',
      'حفظ الصيغة الصبغية في الانقسام المتساوي',
      'After S-phase replication creates sister chromatids joined at centromeres, mitosis aligns chromosomes on the metaphase plate and separates sister chromatids during anaphase to produce two genetically identical 2n daughter cells.',
      'بعد تضاعف الكروماتيدات الشقيقة في S يفصل الطور الانفصالي الكروماتيدات الشقيقة لإنتاج خليتين متطابقتين جينياً بنفس العدد الصبغي 2n.',
    ],
    tip: [
      'Exam Strategy · Signaling Disruption Questions',
      'استراتيجية · أسئلة تعطيل مسار الإشارة',
      'If a toxin locks adenylyl cyclase permanently ON (e.g., cholera toxin), cAMP stays continuously high even in the absence of ligand; if a drug blocks receptor binding, all downstream steps stay OFF.',
      'إذا أُغلق المستقبل تتوقف كل الخطوات اللاحقة، وإذا ثُبّت إنزيم وسطي في وضع التشغيل تستمر الاستجابة حتى بغياب الإشارة.',
    ],
    table: [
      'Cell Signaling Distances',
      'أنماط التواصل الخلوي حسب المسافة',
      [['Type', 'النوع'], ['Mechanism', 'الآلية'], ['Example', 'مثال']],
      [
        [['Direct Contact', 'اتصال مباشر'], ['Gap junctions / plasmodesmata / surface markers', 'وصلات فجوية وبلازموديزما'], ['Immune APC–T cell', 'خلايا مناعية']],
        [['Paracrine / Synaptic', 'موضعي / مشبكي'], ['Local diffusion across narrow space', 'انتشار محلي قصير'], ['Neurotransmitters, growth factors', 'نواقل عصبية']],
        [['Endocrine', 'غدي صماوي'], ['Hormones travel via bloodstream', 'هرمونات عبر مجرى الدم'], ['Insulin, epinephrine', 'أنسولين وأدرينالين']],
      ],
    ],
    cards: [
      ['Kinase vs Phosphatase', 'الكيناز مقابل الفوسفاتاز', 'Kinase adds PO4 (activates); Phosphatase removes PO4', 'الكيناز يضيف فوسفات والفوسفاتاز يزيله'],
      ['Second Messengers', 'الرسل الثانوية', 'Small non-protein diffusers: cAMP, Ca2+, IP3', 'جزيئات صغيرة سريعة الانتشار مثل cAMP وCa2+'],
      ['G0 Phase', 'طور السكون G0', 'Non-dividing quiescent state (neurons, mature muscle)', 'طور عدم الانقسام مثل الخلايا العصبية'],
      ['CDK vs Cyclin', 'مقارنة CDK والسايكلين', 'CDK level is constant; Cyclin concentration oscillates', 'مستوى CDK ثابت بينما يتذبذب السايكلين'],
      ['Apoptosis', 'الموت الخلوي المبرمج', 'Controlled cell suicide eliminating damaged/webbed cells', 'موت خلوي منظم يزيل الخلايا التالفة'],
    ],
    worked: [
      ['Mutated Receptor vs Constitutive Kinase', 'طفرة المستقبل مقابل الكيناز الدائم', 'A cell has a permanently active intracellular kinase even without ligand. Will blocking the surface receptor stop the response?', 'خلية تحوي كينازاً داخلياً نشطاً باستمرار. هل يوقف حجب المستقبل السطحي الاستجابة؟', 'No—because the mutated kinase sits downstream of the receptor and self-activates without upstream ligand input.', 'لا، لأن الكيناز الطافر يقع بعد المستقبل في السلسلة ويواصل التفعيل ذاتياً.'],
      ['Blood Glucose Negative Feedback', 'التغذية الراجعة السلبية لسكر الدم', 'Explain how the pancreas restores homeostasis after a high-carbohydrate meal.', 'اشرح كيف يعيد البنكرياس الاستتباب بعد وجبة غنية بالكربوهيدرات.', 'Rising blood glucose stimulates beta cells to secrete insulin, triggering liver/muscle glucose uptake and glycogen storage until blood glucose returns to set point.', 'يحفز ارتفاع السكر إفراز الأنسولين لتخزين الجلوكوز كجليكوجين حتى يعود لمستواه الطبيعي.'],
      ['Mitotic Index Calculation', 'حساب مؤشر الانقسام المتساوي', 'In 200 root-tip cells, 40 are in mitosis (20 prophase, 8 metaphase, 6 anaphase, 6 telophase). Estimate the duration of metaphase in a 15-hour cycle.', 'في 200 خلية هناك 8 في الطور الاستوائي ودورة الخلية 15 ساعة. قدّر مدة الطور الاستوائي.', 'Fraction in metaphase = \\(8/200 = 0.04\\) → \\(0.04 \\times 15\\,\\text{h} = 0.60\\,\\text{h} = 36\\,\\text{min}\\).', 'نسبة الطور الاستوائي 4%، وبضربها في 15 ساعة نحصل على 36 دقيقة.'],
      ['p53 Loss of Function', 'فقدان وظيفة الجين p53', 'Predict how a loss-of-function mutation in both alleles of tumor suppressor p53 affects the G1 checkpoint.', 'توقع أثر تعطيل أليلي الجين p53 على نقطة تفتيش G1.', 'Cells with DNA damage fail to arrest at G1 or trigger apoptosis, accumulating mutations and dividing uncontrollably.', 'تفشل الخلايا المتضررة في التوقف عند G1 أو الخضوع للموت المبرمج فتتراكم الطفرات وتتكاثر بلا ضابط.'],
    ],
    practice: [
      ['Why can steroid hormones bind intracellular receptors while insulin cannot?', 'لماذا ترتبط الهرمونات الستيرويدية بمستقبلات داخلية بعكس الأنسولين؟', 'Steroids are nonpolar hydrophobic lipids that diffuse across the phospholipid bilayer; insulin is a large polar peptide blocked by the hydrophobic membrane core.', 'الستيرويدات دهون غير قطبية تعبر الغشاء، أما الأنسولين فببتيد قطبي كبير لا يعبر اللب الدهني.', [['Compare polarity of steroid vs peptide.', 'قارن قطبية الستيرويد والببتيد.'], ['Recall bilayer core is hydrophobic.', 'تذكر أن لب الغشاء كاره للماء.'], ['Match receptor location.', 'طابق موقع المستقبل.']]],
      ['Which checkpoint verifies that every chromosome is attached to spindle fibers before anaphase?', 'أي نقطة تفتيش تتحقق من ارتباط جميع الكروموسومات بخيوط المغزل قبل الانفصالي؟', 'The M (spindle assembly) checkpoint ensures proper kinetochore attachment before sister chromatids separate.', 'نقطة التفتيش M (المغزل) تضمن ارتباط السنتروميرات قبل انفصال الكروماتيدات.', [['Identify mitotic stage.', 'حدد مرحلة الانقسام.'], ['Check kinetochore tension.', 'تحقق من شد خيوط المغزل.'], ['Name M checkpoint.', 'اذكر نقطة التفتيش M.']]],
      ['Why is a multi-step phosphorylation cascade advantageous over a single-step response?', 'ما ميزة سلسلة الفسفرة متعددة الخطوات على الاستجابة وحيدة الخطوة؟', 'Each step amplifies one ligand signal into thousands of activated molecules and creates multiple points for fine regulation.', 'تضاعف كل خطوة الإشارة آلاف المرات وتوفر نقاطاً متعددة للتنظيم الدقيق.', [['Mention signal amplification.', 'اذكر تضخيم الإشارة.'], ['Mention regulatory control points.', 'اذكر نقاط الضبط المتعددة.'], ['Contrast with 1-to-1 binding.', 'قارن مع ارتباط 1 لـ 1.']]],
      ['Classify ethylene-driven ripening of clustered bananas as positive or negative feedback.', 'صنّف نضج الموز بتحفيز الإيثيلين كتغذية راجعة إيجابية أم سلبية.', 'Positive feedback: ripening fruit emits ethylene gas, which stimulates neighboring fruit to ripen faster and emit even more ethylene.', 'تغذية راجعة إيجابية لأن الثمار الناضجة تفرز الإيثيلين الذي يسرّع نضج الثمار المجاورة وإنتاج المزيد منه.', [['Check if change amplifies or reverses.', 'تحقق هل يتضخم التغير أم ينعكس.'], ['Trace ethylene loop.', 'تتبع حلقة الإيثيلين.'], ['Conclude positive feedback.', 'استنتج تغذية إيجابية.']]],
      ['During which interphase subphase does cellular DNA content double from 2C to 4C?', 'في أي طور فرعي من الطور البيني يتضاعف محتوى DNA من 2C إلى 4C؟', 'During S (synthesis) phase, each chromosome replicates into two identical sister chromatids.', 'خلال طور التخليق S يتضاعف كل كروموسوم إلى كروماتيدين شقيقين.', [['Recall G1, S, G2 roles.', 'تذكر أدوار G1 وS وG2.'], ['Match Synthesis to DNA replication.', 'اربط S بتضاعف DNA.'], ['Confirm 2C -> 4C.', 'تحقق من تضاعف المحتوى.']]],
    ],
  },
  {
    id: 'apbio-u5',
    titleEn: 'Heredity, Meiosis & Chi-Square',
    titleAr: 'الوراثة والانقسام المنصف واختبار مربع كاي',
    railEn: '5. Heredity & χ²',
    railAr: '5. الوراثة وكاي²',
    unitBadge: 'Unit 5',
    weightBadge: '8–11%',
    domain: 'Unit 5 · Heredity',
    introEn: 'Unit 5 integrates meiosis (crossing over, independent assortment, nondisjunction), Mendelian probability, sex-linked and mitochondrial inheritance, gene linkage recombination frequency, and chi-square (\\(\\chi^2\\)) hypothesis testing.',
    introAr: 'تدمج الوحدة الخامسة الانقسام المنصف والعبور والتوزيع المستقل واحتمالات مندل والصفات المرتبطة بالجنس والميتوكوندريا وتردد العبور واختبار مربع كاي \\(\\chi^2\\).',
    def: [
      'Definition · Chi-Square Goodness-of-Fit Test',
      'تعريف · اختبار مربع كاي لجودة المطابقة',
      '\\(\\chi^2 = \\sum \\frac{(O - E)^2}{E}\\) with degrees of freedom \\(df = n - 1\\) (number of phenotype classes minus 1). If \\(\\chi^2 > \\chi^2_{\\text{crit}}\\) at \\(p = 0.05\\), REJECT the null hypothesis; if \\(\\chi^2 \\le \\chi^2_{\\text{crit}}\\), FAIL TO REJECT the null.',
      '\\(\\chi^2 = \\sum (O - E)^2 / E\\) بدرجات حرية \\(df = n - 1\\). إذا تجاوزت القيمة المحسوبة القيمة الحرجة عند \\(p = 0.05\\) نرفض الفرض الصفري، وإلا نفشل في رفضه.',
    ],
    fig1: { type: 'bars', title: 'Dihybrid Testcross: Unlinked (1:1:1:1) vs Linked', bars: [{ label: 'Parental 1', value: 42 }, { label: 'Parental 2', value: 42 }, { label: 'Recomb 1', value: 8 }, { label: 'Recomb 2', value: 8 }] },
    fig1Cap: ['Excess parental phenotypes and 16% recombinants indicate linked genes separated by 16 map units (cM) on the same chromosome.', 'غلبة الأنماط الأبوية وبروز 16% تراكيب جديدة يدل على ارتباط الجينين بمسافة 16 وحدة خريطة.'],
    core: [
      'Three sources of genetic variation in sexual reproduction: (1) crossing over between non-sister chromatids in Prophase I, (2) independent assortment of homologous pairs in Metaphase I, and (3) random fertilization.',
      'المصادر الثلاثة للتنوع الوراثي: العبور في التمهيدي الأول، والتوزيع المستقل في الاستوائي الأول، والإخصاب العشوائي.',
    ],
    thm: [
      'Inheritance Signatures · X-Linked & Mitochondrial Pedigrees',
      'بصمات الوراثة · السجلات المرتبطة بـ X والميتوكوندريا',
      'X-linked recessive traits appear far more often in males and never pass father-to-son. Mitochondrial/chloroplast genes show strict maternal inheritance (affected mothers pass to ALL offspring; affected fathers to NONE).',
      'الصفات المتنحية المرتبطة بـ X تشيع في الذكور ولا تنتقل من الأب لابنه، بينما تنتقل جينات الميتوكوندريا من الأم فقط لجميع أبنائها.',
    ],
    exp: {
      canvasId: 'apbioU5Canvas',
      titleEn: 'Interactive Chi-Square (χ²) Genetics Lab',
      titleAr: 'مختبر مربع كاي الوراثي التفاعلي',
      ariaEn: 'Interactive AP Biology chi-square 3:1 monohybrid hypothesis testing calculator',
      ariaAr: 'حاسبة تفاعلية لاختبار مربع كاي للنسبة المندلية 3:1',
      capEn: 'Observed dominant/recessive counts, expected 3:1 values, χ², and null decision',
      capAr: 'الأعداد المشاهدة والمتوقعة وقيمة مربع كاي وقرار الفرض الصفري',
      controls: [
        { id: 'apbioU5Dom', labelEn: 'Observed Dominant', labelAr: 'السائد المشاهد', min: 50, max: 95, value: 72, step: 1, dispId: 'apbioU5DomVal', dispVal: '72 / 100' },
      ],
      readouts: [
        ['apbioU5Chi', 'Chi-Square χ²', 'قيمة مربع كاي', '0.48'],
        ['apbioU5Crit', 'Critical (df=1, p=0.05)', 'القيمة الحرجة', '3.84'],
        ['apbioU5Dec', 'Null Decision', 'قرار الفرض الصفري', 'Fail to Reject H0'],
      ],
      noteEn: 'AP Biology NEVER says "accept" or "prove" the null hypothesis—always state "fail to reject H0" or "reject H0".',
      noteAr: 'في أحياء AP لا تقل أبداً «نقبل» أو «نثبت» الفرض الصفري؛ استخدم دائماً «نفشل في رفض H0» أو «نرفض H0».',
    },
    fig2: { type: 'table', headers: ['df', 'p = 0.05 Critical χ²', 'p = 0.01 Critical χ²'], rows: [['1 (2 classes)', '3.84', '6.63'], ['2 (3 classes)', '5.99', '9.21'], ['3 (4 classes)', '7.81', '11.34'], ['4 (5 classes)', '9.49', '13.28']] },
    fig2Cap: ['Official AP Biology Chi-Square critical values table (p = 0.05 is the standard threshold unless specified otherwise).', 'جدول القيم الحرجة الرسمي لمربع كاي في أحياء AP عند مستوى دلالة 0.05.'],
    deep: [
      'Phenotypic plasticity shows that identical genotypes can produce distinct phenotypes under different environments (e.g., hydrangea flower color changing with soil pH, Himalayan rabbit coat pigment with temperature).',
      'توضح المرونة المظهرية أن نفس الطراز الجيني قد يعطي مظاهر مختلفة باختلاف البيئة مثل لون زهر الهيدرانجيا بتغير pH التربة.',
    ],
    warn: [
      'AP FRQ Pitfall · Degrees of Freedom = Categories - 1 (NOT Sample Size - 1)',
      'خطأ شائع · درجات الحرية = عدد الفئات - 1 وليس حجم العينة',
      'In a dihybrid cross with 4 phenotype classes and 400 flies, \\(df = 4 - 1 = 3\\) (critical 7.81), NEVER 399!',
      'في التزاوج الثنائي ذي 4 فئات مظهرية و400 ذبابة تكون درجات الحرية \\(4 - 1 = 3\\) وليست 399.',
    ],
    pf: [
      'Meiosis I vs Meiosis II Separation',
      'الفصل في المنصف الأول مقابل الثاني',
      'Meiosis I is reductional (separates HOMOLOGOUS CHROMOSOMES, \\(2n \\to n\\)); Meiosis II is equational (separates SISTER CHROMATIDS, \\(n \\to n\\)).',
      'يفصل المنصف الأول الكروموسومات المتماثلة ليختزل العدد إلى n، بينما يفصل المنصف الثاني الكروماتيدات الشقيقة.',
    ],
    tip: [
      'Exam Strategy · Multiplication Rule Beats Giant Punnett Squares',
      'استراتيجية · قاعدة الضرب أسرع من مربع بانيت الضخم',
      'For \\(\\text{AaBbCc} \\times \\text{AaBbcc}\\), multiply single-gene probabilities: \\(P(\\text{aaBbcc}) = \\frac{1}{4} \\times \\frac{1}{2} \\times \\frac{1}{2} = \\frac{1}{16}\\).',
      'للتزاوج متعدد الجينات اضرب احتمالات كل جين على حدة بدلاً من رسم جدول ضخم.',
    ],
    table: [
      'Non-Mendelian Inheritance Patterns',
      'أنماط الوراثة غير المندلية',
      [['Pattern', 'النمط'], ['Mechanism', 'الآلية'], ['Signature Ratio / Clue', 'العلامة المميزة']],
      [
        [['Incomplete Dominance', 'سيادة غير تامة'], ['Heterozygote is intermediate blend', 'الهجين وسط بين الأبوين'], ['1:2:1 phenotype ratio', 'نسبة مظهرية 1:2:1']],
        [['Codominance', 'سيادة مشتركة'], ['Both alleles expressed fully', 'تعبير كامل للأليلين'], ['ABO type AB blood', 'فصيلة الدم AB']],
        [['Epistasis', 'التفوق الجيني'], ['One gene masks another', 'جين يحجب تعبير جين آخر'], ['9:3:4 or 9:7 ratio', 'نسبة 9:3:4 أو 9:7']],
        [['Linked Genes', 'الجينات المرتبطة'], ['Close loci on same chromosome', 'مواقع متقاربة على نفس الكروموسوم'], ['Recombinant % < 50%', 'تراكيب جديدة < 50%']],
      ],
    ],
    cards: [
      ['Chi-Square Formula', 'معادلة مربع كاي', '\\(\\chi^2 = \\sum (O - E)^2 / E\\), \\(df = n - 1\\)', '\\(\\chi^2 = \\sum (O - E)^2 / E\\)'],
      ['Recombination Frequency', 'تردد العبور', '\\(\\text{RF} = (\\text{Recombinants} / \\text{Total}) \\times 100\\%\\)', '(التراكيب الجديدة ÷ الكلي) × 100%'],
      ['Nondisjunction', 'عدم الانفصال الصبغي', 'Failure of homologs/chromatids to separate → aneuploidy', 'فشل انفصال الكروموسومات مسبباً اختلال الصيغة الصبغية'],
      ['Maternal Inheritance', 'الوراثة الأمومية', 'Mitochondrial/chloroplast DNA passed only via egg', 'تنتقل عبر البويضة فقط من الأم'],
      ['Independent Assortment', 'التوزيع المستقل', 'Metaphase I alignment yields \\(2^n\\) gamete combinations', 'يعطي \\(2^n\\) توليفة أمشاج مختلفة'],
    ],
    worked: [
      ['Chi-Square 3:1 Evaluation', 'تقييم مربع كاي لنسبة 3:1', 'Out of 100 F2 plants, 65 are tall and 35 are short (expected 3:1). Calculate \\(\\chi^2\\) and evaluate at \\(p = 0.05\\) (\\(\\chi^2_{\\text{crit}} = 3.84\\)).', 'من 100 نبتة كانت 65 طويلة و35 قصيرة (المتوقع 3:1). احسب \\(\\chi^2\\) واتخذ القرار.', 'Expected: 75 tall, 25 short. \\(\\chi^2 = (65-75)^2/75 + (35-25)^2/25 = 1.33 + 4.00 = 5.33 > 3.84\\) → REJECT null hypothesis.', 'المتوقع 75 و25 فتكون \\(\\chi^2 = 5.33 > 3.84\\) لذا نرفض الفرض الصفري.'],
      ['Recombination Map Distance', 'المسافة الخرائطية بالعبور', 'A testcross yields 430 AB, 420 ab, 78 Ab, and 72 aB offspring. Find map distance between A and B.', 'أعطى تزاوج اختباري 430 AB و420 ab و78 Ab و72 aB. احسب المسافة الخرائطية.', 'Recombinants = \\(78 + 72 = 150\\) out of 1000 → \\(15.0\\% = 15\\,\\text{map units (cM)}\\).', 'التراكيب الجديدة 150 من 1000 أي مسافة 15 وحدة خريطة.'],
      ['Multi-Locus Probability', 'احتمال متعدد الجينات', 'In \\(\\text{AaBb} \\times \\text{Aabb}\\), find the probability of an \\(\\text{Aabb}\\) offspring.', 'في التزاوج \\(\\text{AaBb} \\times \\text{Aabb}\\) أوجد احتمال ناتج \\(\\text{Aabb}\\).', '\\(P(\\text{Aa}) = 1/2\\) and \\(P(\\text{bb}) = 1/2 \\Rightarrow (1/2)(1/2) = 1/4 = 25\\%\\).', '\\(P(\\text{Aa}) = 1/2\\) و\\(P(\\text{bb}) = 1/2\\) فالحاصل \\(1/4\\).'],
      ['X-Linked Carrier Cross', 'تزاوج صفة مرتبطة بـ X', 'A carrier mother (\\(X^H X^h\\)) and unaffected father (\\(X^H Y\\)) have a son. What is the probability he expresses the recessive trait?', 'أم حاملة للمرض وأب سليم أنجبا ذكراً. ما احتمال إصابته؟', 'A son inherits Y from dad and either \\(X^H\\) or \\(X^h\\) from mom → \\(50\\%\\) chance of \\(X^h Y\\).', 'يرث الابن Y من الأب وإحدى X من الأم فاحتمال إصابته 50%.'],
    ],
    practice: [
      ['How many degrees of freedom apply to a 9:3:3:1 dihybrid chi-square test?', 'كم درجة حرية تنطبق على اختبار مربع كاي لنسبة 9:3:3:1؟', 'There are 4 phenotypic classes, so \\(df = 4 - 1 = 3\\).', 'يوجد 4 فئات مظهرية فتكون درجات الحرية \\(4 - 1 = 3\\).', [['Count phenotype categories (4).', 'عدّ الفئات المظهرية.'], ['Subtract 1.', 'اطرح 1.'], ['State df = 3.', 'الناتج df = 3.']]],
      ['When does crossing over between homologous chromosomes occur?', 'متى يحدث العبور الوراثي بين الكروموسومات المتماثلة؟', 'During Prophase I of meiosis when homologous pairs synapse to form tetrads.', 'خلال الطور التمهيدي الأول للانقسام المنصف.', [['Distinguish Meiosis I vs II.', 'ميّز بين المنصف الأول والثاني.'], ['Identify synapsis stage.', 'حدد مرحلة التصالب.'], ['Name Prophase I.', 'اذكر التمهيدي الأول.']]],
      ['A male has a mitochondrial disorder. What fraction of his children will inherit it?', 'رجل مصاب باضطراب ميتوكوندري. ما نسبة أبنائه الذين سيرثونه؟', '0%—mitochondria are inherited strictly from the mother’s egg cytoplasm.', '0% لأن الميتوكوندريا تورث حصراً من سيتوبلازم بويضة الأم.', [['Recall organelle inheritance.', 'تذكر وراثة العضيات.'], ['Sperm contributes nucleus only.', 'الحيوان المنوي يساهم بالنواة فقط.'], ['Conclude 0%.', 'استنتج 0%.']]],
      ['If an organism has \\(2n = 12\\), how many unique gamete combinations form from independent assortment alone?', 'إذا كان \\(2n = 12\\) فكم توليفة أمشاج تنتج من التوزيع المستقل وحده؟', 'Haploid \\(n = 6\\), giving \\(2^6 = 64\\) unique combinations.', 'العدد الأحادي \\(n=6\\) فيعطي \\(2^6 = 64\\) توليفة.', [['Divide 2n by 2 to get n.', 'اقسم 2n على 2.'], ['Compute 2^n.', 'احسب 2^n.'], ['Result = 64.', 'الناتج 64.']]],
      ['Why can recombination frequency between two linked genes never exceed 50%?', 'لماذا لا يتجاوز تردد العبور بين جينين مرتبطين 50%؟', '50% recombinant gametes is indistinguishable from unlinked independent assortment (even with multiple crossovers, half remain parental).', 'لأن 50% تعادل التوزيع المستقل تماماً ولا يمكن تمييزها عن الجينات غير المرتبطة.', [['Compare 50% to unlinked ratio.', 'قارن 50% بالتوزيع المستقل.'], ['Recall double crossovers restore parentals.', 'تذكر أن العبور المزدوج يعيد الأبوي.'], ['Conclude max RF = 50%.', 'استنتج الحد الأقصى 50%.']]],
    ],
  },
  {
    id: 'apbio-u6',
    titleEn: 'Gene Expression, Operons & Biotech',
    titleAr: 'التعبير الجيني والأوبرونات والتقنية الحيوية',
    railEn: '6. Gene Expression',
    railAr: '6. التعبير الجيني',
    unitBadge: 'Unit 6',
    weightBadge: '12–16%',
    domain: 'Unit 6 · Gene Expression and Regulation',
    introEn: 'Unit 6 traces the Central Dogma (semiconservative replication, eukaryotic transcription & RNA splicing, translation), prokaryotic lac/trp operons, epigenetic chromatin control, mutations, and PCR/gel electrophoresis/CRISPR.',
    introAr: 'تتتبع الوحدة السادسة العقيدة المركزية (التضاعف شبه المحافظ، النسخ وتضفير RNA، الترجمة)، وأوبرونات بدائيات النواة (lac/trp)، والتنظيم فوق الجيني، والطفرات، وتقنيات PCR والفصل الكهربائي.',
    def: [
      'Definition · Central Dogma & Synthesis Polarity',
      'تعريف · العقيدة المركزية واتجاه البناء',
      'DNA polymerase and RNA polymerase ALWAYS synthesize new strands in the \\(5\'\\to 3\'\\) direction (reading template \\(3\'\\to 5\'\\)). Retroviruses use reverse transcriptase (\\(\\text{RNA}\\to\\text{DNA}\\)).',
      'تبني إنزيمات بلمرة DNA وRNA السلاسل الجديدة دائماً بالاتجاه \\(5\'\\to 3\'\\) قراءةً للقالب من \\(3\'\\to 5\'\\). وتستخدم الفيروسات الراجعة النسخ العكسي.',
    ],
    fig1: { type: 'bars', title: 'Gel Electrophoresis Migration Distance (mm) vs Fragment Size (kb)', bars: [{ label: '8.0 kb', value: 12 }, { label: '4.0 kb', value: 24 }, { label: '2.0 kb', value: 38 }, { label: '0.5 kb', value: 62 }] },
    fig1Cap: ['Negatively charged DNA migrates toward the positive anode; smaller fragments travel much farther through agarose pores.', 'يتهاجر DNA سالب الشحنة نحو القطب الموجب، وتقطع القطع الأصغر مسافة أطول بكثير عبر مسام الهلام.'],
    core: [
      'Eukaryotic pre-mRNA undergoes three nuclear modifications before export: 5\' GTP cap, 3\' poly-A tail, and spliceosome removal of introns—with alternative splicing enabling one gene to yield multiple distinct proteins.',
      'يخضع pre-mRNA في حقيقيات النواة لإضافة قبعة 5\' وذيل poly-A وإزالة الإنترونات، ويتيح التضفير البديل إنتاج عدة بروتينات من جين واحد.',
    ],
    thm: [
      'Operon Logic · Inducible (lac) vs Repressible (trp)',
      'منطق الأوبرونات · المحفّز (lac) مقابل المثبّط (trp)',
      'In the inducible lac operon, the repressor is normally ACTIVE until allolactose binds and inactivates it (turning transcription ON). In the repressible trp operon, the repressor is normally INACTIVE until excess tryptophan binds as a corepressor (turning transcription OFF).',
      'في أوبرون lac يكون الكابح نشطاً أصلاً حتى يثبطه اللاكتوز ليبدأ النسخ، وفي أوبرون trp يكون الكابح خاملاً حتى يفعّله فائض التربتوفان لإيقاف النسخ.',
    ],
    exp: {
      canvasId: 'apbioU6Canvas',
      titleEn: 'Interactive lac Operon & Gel Electrophoresis Lab',
      titleAr: 'مختبر أوبرون lac والفصل الكهربائي',
      ariaEn: 'Interactive prokaryotic lac operon glucose and lactose transcriptional control simulator',
      ariaAr: 'محاكي تفاعلي لتنظيم أوبرون اللاكتوز بوجود الجلوكوز واللاكتوز',
      capEn: 'Lactose presence, glucose presence, repressor state, CAP-cAMP binding, and transcription rate',
      capAr: 'وجود اللاكتوز والجلوكوز وحالة الكابح ومعدل النسخ',
      controls: [
        { id: 'apbioU6Lac', labelEn: 'Lactose (0=Off, 1=On)', labelAr: 'اللاكتوز (0/1)', min: 0, max: 1, value: 1, step: 1, dispId: 'apbioU6LacVal', dispVal: 'Present' },
        { id: 'apbioU6Glu', labelEn: 'Glucose (0=Low, 1=High)', labelAr: 'الجلوكوز (0/1)', min: 0, max: 1, value: 0, step: 1, dispId: 'apbioU6GluVal', dispVal: 'Low' },
      ],
      readouts: [
        ['apbioU6Rep', 'Repressor on Operator', 'الكابح على المشغّل', 'Unbound (Inactive)'],
        ['apbioU6Cap', 'cAMP-CAP Complex', 'معقد cAMP-CAP', 'Bound (Activated)'],
        ['apbioU6Rate', 'Transcription Level', 'مستوى النسخ', 'HIGH (100%)'],
      ],
      noteEn: 'Maximum lac operon expression requires BOTH lactose present (removes repressor) AND glucose low (high cAMP activates CAP).',
      noteAr: 'يتطلب أعلى تعبير لأوبرون اللاكتوز وجود اللاكتوز (لإزالة الكابح) وانخفاض الجلوكوز معاً (لتنشيط CAP).',
    },
    fig2: { type: 'table', headers: ['Mutation Type', 'Codon Change', 'Protein Consequence'], rows: [['Silent', 'UUA → UUG (both Leu)', 'Identical amino acid (wobble)'], ['Missense', 'GAG (Glu) → GUG (Val)', 'Single amino acid substitution'], ['Nonsense', 'UAC (Tyr) → UAG (STOP)', 'Truncated nonfunctional polypeptide'], ['Frameshift', '+1 or -1 base indel', 'Alters all downstream codons']] },
    fig2Cap: ['Frameshift and early nonsense mutations typically cause the most severe loss of protein function.', 'تسبب طفرات الإزاحة والتوقف المبكر عادةً أشد فقدان لوظيفة البروتين.'],
    deep: [
      'Epigenetic control tunes eukaryotic transcription without altering DNA sequence: histone acetylation loosens chromatin into active euchromatin (↑ transcription), whereas DNA methylation condenses heterochromatin (↓ transcription).',
      'يرخي أستلة الهستونات الكروماتين لزيادة النسخ بينما تكثّف مثيلة DNA الكروماتين لتقليله دون تغيير تسلسل القواعد.',
    ],
    warn: [
      'AP FRQ Pitfall · Introns Are Excised, Exons Are Expressed',
      'خطأ شائع · تُحذف الإنترونات وتُعبّر الإكسونات',
      'Never confuse the two: INtrons stay IN the nucleus (removed by spliceosomes), while EXons EXit the nucleus in mature mRNA to be translated.',
      'تُزال الإنترونات داخل النواة بينما تغادر الإكسونات في mRNA الناضج للترجمة.',
    ],
    pf: [
      'PCR Exponential Amplification',
      'التضخيم الأسي في تفاعل PCR',
      'Each thermal cycle (Denature 95°C → Anneal primers ~55°C → Extend via heat-stable Taq polymerase 72°C) doubles target DNA copies: \\(N = N_0 \\cdot 2^n\\).',
      'تضاعف كل دورة حرارية (تمسخ ← ارتباط البادئات ← استطالة بإنزيم Taq) عدد النسخ أسياً وفق \\(N_0 \\cdot 2^n\\).',
    ],
    tip: [
      'Exam Strategy · Prokaryotic vs Eukaryotic Transcription Coupling',
      'استراتيجية · اقتران النسخ والترجمة',
      'Prokaryotes lack a nuclear envelope, so ribosomes translate mRNA simultaneously while RNA polymerase is still transcribing; eukaryotes separate nuclear RNA processing from cytosolic translation.',
      'في بدائيات النواة يحدث النسخ والترجمة معاً لغياب الغلاف النووي، بينما ينفصلان في حقيقيات النواة.',
    ],
    table: [
      'Key DNA Replication Enzymes',
      'الإنزيمات الرئيسة في تضاعف DNA',
      [['Enzyme', 'الإنزيم'], ['Primary Function', 'الوظيفة الأساسية']],
      [
        [['Topoisomerase', 'توبوأيزوميراز'], ['Relieves supercoiling tension ahead of fork', 'يخفف الالتواء الزائد أمام الشوكة']],
        [['Helicase', 'هيليكاز'], ['Unwinds double helix by breaking H-bonds', 'يفك اللولب بكسر الروابط الهيدروجينية']],
        [['Primase', 'بريماز'], ['Synthesizes short RNA primer for 3\'-OH start', 'يصنع بادئ RNA لبدء البناء']],
        [['DNA Polymerase III', 'بوليميراز DNA الثالث'], ['Elongates 5\'→3\' leading & Okazaki fragments', 'يبني السلسلة الجديدة 5\'→3\'']],
        [['DNA Ligase', 'ليجاز DNA'], ['Seals phosphodiester nicks between Okazaki fragments', 'يلحم قطع أوكازاكي']],
      ],
    ],
    cards: [
      ['Leading vs Lagging', 'الرائدة مقابل المتأخرة', 'Leading: continuous 5\'→3\'; Lagging: Okazaki fragments', 'الرائدة مستمرة والمتأخرة بقطع أوكازاكي'],
      ['Histone Acetylation', 'أستلة الهستونات', 'Loosens chromatin → increases transcription', 'ترخي الكروماتين فتزيد النسخ'],
      ['DNA Methylation', 'مثيلة DNA', 'Condenses chromatin → decreases transcription', 'تكثف الكروماتين فتثبط النسخ'],
      ['Gel Electrophoresis', 'الفصل الكهربائي للهلام', 'DNA (-) moves to (+); smaller fragments travel farthest', 'القطع الأصغر تتحرك أسرع نحو القطب الموجب'],
      ['pGLO Transformation', 'التحول البكتيري بالبلازميد', 'AmpR confers ampicillin resistance; GFP glows with arabinose', 'يمنح البلازميد مقاومة الأمبيسلين وتوهج GFP مع الأرابينوز'],
    ],
    worked: [
      ['Template to mRNA to Polypeptide', 'من القالب إلى mRNA إلى البروتين', 'Transcribe the DNA template \\(3\'\\text{-TAC GGA ATT-5\'}\\) into mRNA and identify the start/stop signals.', 'انسخ قالب DNA المعطى إلى mRNA وحدد كودوني البدء والتوقف.', 'mRNA is \\(5\'\\text{-AUG CCU UAA-3\'}\\): AUG = Start (Met), CCU = Pro, UAA = Stop.', 'شريط mRNA هو \\(5\'\\text{-AUG CCU UAA-3\'}\\) يبدأ بـ Met ثم Pro ويتوقف عند UAA.'],
      ['Plasmid Restriction Digest', 'الهضم الإنزيمي للبلازميد', 'A circular 10 kb plasmid has 3 EcoRI sites producing fragments of 5 kb, 3 kb, and 2 kb. Which band lies closest to the wells?', 'بلازميد حلقي طوله 10 kb قُطع إلى 5 و3 و2 kb. أي حزمة تكون الأقرب للآبار؟', 'The largest fragment (5 kb) experiences the greatest friction in agarose gel and remains closest to the negative loading wells.', 'القطعة الأكبر (5 kb) تواجه أعلى مقاومة وتبقى الأقرب إلى آبار التحميل.'],
      ['lac Operon Operator Mutation', 'طفرة مشغّل أوبرون اللاكتوز', 'A mutation prevents the lac repressor from binding the operator. Predict enzyme expression with NO lactose present.', 'طفرة تمنع ارتباط كابح اللاكتوز بالمشغّل. توقع التعبير الجيني بغياب اللاكتوز.', 'Because the repressor cannot block RNA polymerase, lac genes are transcribed constitutively (always ON) even without lactose.', 'لعدم قدرة الكابح على الإغلاق تُنسخ الجينات باستمرار حتى بغياب اللاكتوز.'],
      ['PCR Copy Count', 'حساب نسخ PCR', 'Starting from 1 target DNA duplex, how many copies exist after 10 PCR cycles?', 'بدءاً من نسخة DNA واحدة، كم نسخة تتكون بعد 10 دورات PCR؟', '\\(2^{10} = 1{,}024\\) double-stranded DNA copies.', '\\(2^{10} = 1{,}024\\) نسخة DNA.'],
    ],
    practice: [
      ['Why is the lagging strand synthesized discontinuously in Okazaki fragments?', 'لماذا تُبنى السلسلة المتأخرة بشكل متقطع كقطع أوكازاكي؟', 'DNA polymerase can only add nucleotides to a free 3\'-OH (\\(5\'\\to 3\'\\)), forcing synthesis away from the moving replication fork on the antiparallel template.', 'لأن بوليميراز DNA يبني بالاتجاه \\(5\'\\to 3\'\\) فقط مما يفرض البناء عكس اتجاه حركة شوكة التضاعف.', [['State polymerase 5\'→3\' rule.', 'اذكر قاعدة البناء 5\'→3\'.'], ['Note antiparallel strands.', 'لاحظ تعاكس الشريطين.'], ['Connect to fork motion.', 'اربطه باتجاه الشوكة.']]],
      ['How can human cells make >100,000 proteins from only ~20,000 genes?', 'كيف تصنع خلايا الإنسان أكثر من 100,000 بروتين من 20,000 جين فقط؟', 'Through alternative RNA splicing, which combines different subsets of exons from the same pre-mRNA into multiple mature mRNAs.', 'عبر التضفير البديل الذي يجمع توليفات مختلفة من الإكسونات لنفس الجين.', [['Recall eukaryotic RNA processing.', 'تذكر معالجة RNA في النواة.'], ['Define alternative splicing.', 'عرّف التضفير البديل.'], ['Link to multiple protein isoforms.', 'اربطه بتعدد البروتينات.']]],
      ['Why is a 3-base deletion less disruptive than a 1-base deletion?', 'لماذا يكون حذف 3 قواعد أقل تدميراً من حذف قاعدة واحدة؟', 'Deleting 3 bases removes one single amino acid while preserving the downstream reading frame; deleting 1 base causes a frameshift scrambling every subsequent codon.', 'حذف 3 قواعد يزيل حمضاً أمينياً واحداً ويحفظ إطار القراءة، أما حذف قاعدة واحدة فيسبب إزاحة لكل الكودونات اللاحقة.', [['Recall triplet genetic code.', 'تذكر الشفرة الثلاثية.'], ['Compare 3-base vs 1-base frame.', 'قارن أثرهما على إطار القراءة.'], ['Contrast single loss vs frameshift.', 'قارن فقد حمض واحد بالإزاحة الكاملة.']]],
      ['Why do bacteria fail to translate an unmodified human gene containing introns?', 'لماذا تعجز البكتيريا عن ترجمة جين بشري غير معدل يحوي إنترونات؟', 'Prokaryotes lack spliceosomes to excise introns, so biotech workflows insert intron-free cDNA made via reverse transcriptase.', 'تفتقر البكتيريا لأجسام التضفير لإزالة الإنترونات، لذا يُستخدم cDNA خالٍ من الإنترونات.', [['Check prokaryotic RNA processing.', 'تحقق من غياب التضفير في البكتيريا.'], ['Explain intron interference.', 'اشرح تشويش الإنترونات.'], ['Mention cDNA solution.', 'اذكر حل cDNA.']]],
      ['In what direction does a ribosome read mRNA during translation?', 'بأي اتجاه يقرأ الريبوسوم شريط mRNA أثناء الترجمة؟', 'Ribosomes always read mRNA codons from \\(5\'\\to 3\'\\) while pairing antiparallel tRNA anticodons (\\(3\'\\to 5\'\\)).', 'يقرأ الريبوسوم الكودونات دائماً بالاتجاه \\(5\'\\to 3\'\\).', [['Recall mRNA polarity.', 'تذكر قطبية mRNA.'], ['Link 5\' cap to start codon.', 'اربط قبعة 5\' بكودون البدء.'], ['State 5\'→3\'.', 'اذكر 5\'→3\'.']]],
    ],
  },
  {
    id: 'apbio-u7',
    titleEn: 'Natural Selection & Hardy-Weinberg',
    titleAr: 'الانتخاب الطبيعي واتزان هاردي-واينبرغ',
    railEn: '7. Evolution & HW',
    railAr: '7. التطور وهاردي-واينبرغ',
    unitBadge: 'Unit 7',
    weightBadge: '13–20%',
    domain: 'Unit 7 · Natural Selection',
    introEn: 'Unit 7 is the largest unit in AP Biology (13–20%), synthesizing Darwinian fitness, genetic drift, gene flow, Hardy-Weinberg population genetics (\\(p+q=1, p^2+2pq+q^2=1\\)), reproductive isolation/speciation, and phylogenetic trees.',
    introAr: 'الوحدة السابعة هي الأكبر وزناً في أحياء AP (13–20%)، وتجمع اللياقة الداروينية والانحراف الوراثي وتدفق الجينات ومعادلات هاردي-واينبرغ والعزل التكاثري والأشجار التطورية.',
    def: [
      'Definition · Hardy-Weinberg Equilibrium Equations',
      'تعريف · معادلتا اتزان هاردي-واينبرغ',
      'Allele frequencies satisfy \\(p + q = 1\\) and genotype frequencies satisfy \\(p^2 + 2pq + q^2 = 1\\) ONLY under 5 strict conditions: large population, random mating, no mutation, no migration (gene flow), and no natural selection.',
      'تحقق ترددات الأليلات \\(p+q=1\\) والطرز الجينية \\(p^2+2pq+q^2=1\\) فقط عند تحقق 5 شروط: جماعة كبيرة، تزاوج عشوائي، لا طفرات، لا هجرة، ولا انتخاب طبيعي.',
    ],
    fig1: { type: 'plot', title: 'Hardy-Weinberg Genotype Frequencies vs Recessive Allele q', xl: [0, 1], yl: [0, 1], fns: [{ expr: '(1-x)^2', color: '#0284c7' }, { expr: '2*x*(1-x)', color: '#059669' }, { expr: 'x^2', color: '#dc2626' }], pts: [[0.5, 0.5]] },
    fig1Cap: ['Heterozygote frequency 2pq peaks at 0.50 when p = q = 0.50, while recessive phenotype frequency q² grows quadratically.', 'يبلغ تردد الهجائن 2pq ذروته (0.50) عند p=q=0.50 بينما ينمو تردد المتنحي تربيعياً.'],
    core: [
      'Natural selection acts on PHENOTYPES of individuals, but EVOLUTION occurs in POPULATIONS as heritable allele frequencies shift across generations.',
      'يعمل الانتخاب الطبيعي على الأنماط المظهرية للأفراد، لكن التطور يحدث في الجماعات بتغيّر ترددات الأليلات الوراثية عبر الأجيال.',
    ],
    thm: [
      'Phylogenetics · Clades, Synapomorphies & Parsimony',
      'علم السلالات · التفرعات والصفات المشتقة المشتركة والاقتصاد',
      'A cladogram groups taxa by shared derived characters (synapomorphies) and molecular homology (DNA/amino acid differences). Rotating branches around a node NEVER changes evolutionary relationships.',
      'تُصنّف شجرة السلالات الكائنات بالصفات المشتقة المشتركة والتماثل الجزيئي، وتدوير الفروع حول العقدة لا يغيّر علاقات القرابة أبداً.',
    ],
    exp: {
      canvasId: 'apbioU7Canvas',
      titleEn: 'Interactive Hardy-Weinberg Equilibrium Calculator',
      titleAr: 'حاسبة اتزان هاردي-واينبرغ التفاعلية',
      ariaEn: 'Interactive AP Biology Hardy-Weinberg allele and genotype frequency simulator',
      ariaAr: 'محاكي تفاعلي لترددات الأليلات والطرز الجينية في هاردي-واينبرغ',
      capEn: 'Recessive phenotype percentage q², allele frequencies p and q, and carrier frequency 2pq',
      capAr: 'نسبة المتنحي q² وتردد الأليلين p وq وتردد الحاملين 2pq',
      controls: [
        { id: 'apbioU7Q2', labelEn: 'Recessive Phenotype q² (%)', labelAr: 'المتنحي q² (%)', min: 1, max: 64, value: 16, step: 1, dispId: 'apbioU7Q2Val', dispVal: '16%' },
      ],
      readouts: [
        ['apbioU7Q', 'Recessive Allele q', 'الأليل المتنحي q', '0.400'],
        ['apbioU7P', 'Dominant Allele p', 'الأليل السائد p', '0.600'],
        ['apbioU7Het', 'Carriers 2pq (%)', 'نسبة الحاملين 2pq', '48.0%'],
      ],
      noteEn: 'Always solve Hardy-Weinberg problems starting from the homozygous recessive phenotype q²—never assume dominant phenotypes equal p²!',
      noteAr: 'ابدأ حل مسائل هاردي-واينبرغ دائماً من المتنحي q²؛ ولا تفترض أبداً أن المظهر السائد يساوي p² وحده!',
    },
    fig2: { type: 'bars', title: 'Modes of Selection: Trait Mean vs Variance', bars: [{ label: 'Directional', value: 85 }, { label: 'Stabilizing', value: 50 }, { label: 'Disruptive', value: 90 }] },
    fig2Cap: ['Directional selection shifts the mean; stabilizing narrows variance around intermediates; disruptive favors both extremes.', 'يزيح الانتخاب الموجه المتوسط، ويضيّق المثبت التباين، ويرجّح المفرق الطرفين المتقابلين.'],
    deep: [
      'Genetic drift (bottleneck and founder effects) causes random allele-frequency fluctuations that are strongest in SMALL populations and reduce genetic diversity regardless of fitness.',
      'يسبب الانحراف الوراثي (عنق الزجاجة والمؤسس) تقلبات عشوائية أشد في الجماعات الصغيرة ويقلل التنوع الجيني.',
    ],
    warn: [
      'AP FRQ Pitfall · Never Use Lamarckian "Need" Language',
      'خطأ شائع · لا تكتب أن الكائنات «تتطور لأنها تحتاج»',
      'Antibiotics do NOT create resistant mutations; random variation ALREADY existed in the bacterial population, and the antibiotic simply selected pre-existing resistant cells with higher reproductive success.',
      'المضادات الحيوية لا تصنع طفرات المقاومة؛ بل التباين العشوائي موجود مسبقاً وينتخب المضاد الخلايا المقاومة ذات النجاح التكاثري الأعلى.',
    ],
    pf: [
      'Allopatric vs Sympatric Speciation',
      'التنوع المتباين مقابل المتماثل جغرافياً',
      'Allopatric speciation begins with physical geographic barriers interrupting gene flow; sympatric speciation occurs in the same geographic area via polyploidy, habitat differentiation, or sexual selection.',
      'يبدأ التنوع المتباين بحاجز جغرافي يوقف تدفق الجينات، بينما يحدث المتماثل في نفس الموطن عبر تعدد المجموعات الصبغية أو العزل السلوكي.',
    ],
    tip: [
      'Exam Strategy · Reading Phylogenetic Trees Accurately',
      'استراتيجية · قراءة الأشجار التطورية بدقة',
      'Never judge relatedness by tip proximity along the top edge—trace back to the MOST RECENT COMMON ANCESTOR (MRCA) node!',
      'لا تحكم على القرابة من تجاور الأسماء على الحافة، بل تتبع أحدث سلف مشترك (MRCA)!',
    ],
    table: [
      'Prezygotic vs Postzygotic Reproductive Barriers',
      'حواجز العزل التكاثري قبل وبعد الزيجوت',
      [['Category', 'التصنيف'], ['Barrier Type', 'نوع الحاجز'], ['Example', 'مثال']],
      [
        [['Prezygotic', 'قبل الزيجوت'], ['Temporal / Behavioral / Mechanical', 'زمني / سلوكي / ميكانيكي'], ['Different mating seasons or songs', 'اختلاف مواسم أو أهازيج التزاوج']],
        [['Prezygotic', 'قبل الزيجوت'], ['Habitat / Gametic Isolation', 'بيئي / مشيجي'], ['Incompatible sperm-egg receptors', 'عدم توافق مستقبلات الأمشاج']],
        [['Postzygotic', 'بعد الزيجوت'], ['Hybrid Inviability / Sterility', 'عدم بقاء أو عقم الهجين'], ['Sterile mule (horse × donkey)', 'البغل العقيم']],
      ],
    ],
    cards: [
      ['Hardy-Weinberg', 'هاردي-واينبرغ', '\\(p + q = 1\\) and \\(p^2 + 2pq + q^2 = 1\\)', '\\(p+q=1\\) و\\(p^2+2pq+q^2=1\\)'],
      ['Evolutionary Fitness', 'اللياقة التطورية', 'Relative contribution of surviving fertile offspring', 'المساهمة النسبية بالنسل الحي الخصب'],
      ['Homology vs Analogy', 'التماثل مقابل التشابه الوظيفي', 'Homologous = common ancestor; Analogous = convergent', 'المتماثل من سلف مشترك؛ المتشابه من تطور متقارب'],
      ['Bottleneck Effect', 'أثر عنق الزجاجة', 'Sudden population crash sharply reduces genetic diversity', 'تراجع حاد في العدد يقلل التنوع الجيني عشوائياً'],
      ['Heterozygote Advantage', 'أفضلية الهجين', 'Maintains recessive allele (e.g. sickle-cell vs malaria)', 'تحافظ على الأليل المتنحي مثل مقاومة الملاريا'],
    ],
    worked: [
      ['Hardy-Weinberg Carrier Frequency', 'حساب تردد الحاملين', 'In a population at Hardy-Weinberg equilibrium, 9% express a recessive trait. Find \\(q\\), \\(p\\), and heterozygote frequency \\(2pq\\).', 'في جماعة متزنة يظهر 9% الصفة المتنحية. أوجد q وp وتردد الهجائن 2pq.', '\\(q^2 = 0.09 \\Rightarrow q = 0.30, p = 0.70 \\Rightarrow 2pq = 2(0.70)(0.30) = 0.42 = 42\\%\\).', '\\(q = 0.30\\) و\\(p = 0.70\\) وتردد الهجائن \\(2pq = 42\\%\\).'],
      ['Testing HW Equilibrium Deviation', 'اختبار انحراف الجماعة عن الاتزان', 'A population of 100 has 45 AA, 10 Aa, and 45 aa. Find allele frequencies and expected HW heterozygotes.', 'جماعة من 100 فرد فيها 45 AA و10 Aa و45 aa. احسب تردد الأليلات والهجائن المتوقعة.', '\\(p = (90+10)/200 = 0.50, q = 0.50\\). Expected Aa = \\(2(0.5)(0.5)(100) = 50\\) vs observed 10 → strong deviation (assortative mating or selection).', '\\(p=q=0.50\\) والهجائن المتوقعة 50 مقابل 10 مشاهدة مما يثبت عدم الاتزان.'],
      ['Molecular Cladogram Distance', 'بناء شجرة تطورية جزيئية', 'Species A differs from B by 2 amino acids, from C by 12, and from outgroup D by 24. Which two share the most recent common ancestor?', 'يختلف النوع A عن B بحمضين أمينيين وعن C بـ 12 وعن D بـ 24. أي نوعين أقرب سلفاً؟', 'Species A and B have the fewest molecular differences (2), indicating they diverged most recently and form a sister clade.', 'النوعان A وB هما الأقل اختلافاً جزيئياً لذا يشتركان في أحدث سلف مشترك.'],
      ['Convergent Evolution Recognition', 'تمييز التطور المتقارب', 'Dolphins (mammals) and sharks (fish) both evolved streamlined fins. Are these homologous or analogous?', 'تطورت زعانف انسيابية لدى الدلافين وأسماك القرش. هل هي متماثلة أم متشابهة وظيفياً؟', 'Analogous structures arising from convergent evolution under similar aquatic hydrodynamic selection pressures.', 'تراكيب متشابهة وظيفياً (متقاربة) نشأت استجابة لضغوط بيئية مائية متماثلة.'],
    ],
    practice: [
      ['If 1 in 10,000 newborns has a recessive condition, estimate carrier frequency \\(2pq\\).', 'إذا أصيب 1 من كل 10,000 مولود بحالة متنحية فقدّر تردد الحاملين.', '\\(q^2 = 10^{-4} \\Rightarrow q = 0.01, p = 0.99 \\Rightarrow 2pq = 2(0.99)(0.01) \\approx 0.020 = 2\\%\\).', '\\(q = 0.01\\) وتردد الحاملين \\(2pq \\approx 2\\%\\).', [['Take square root of 1e-4.', 'خذ الجذر التربيعي لـ 1e-4.'], ['Find p = 1 - q.', 'احسب p = 1 - q.'], ['Compute 2pq ≈ 2%.', 'احسب 2pq.']]],
      ['Which evolutionary mechanism consistently produces adaptive evolution?', 'أي آلية تطورية تنتج التكيف البيئي باستمرار؟', 'Natural selection—because drift, mutation, and gene flow are random with respect to environmental fitness.', 'الانتخاب الطبيعي لأن الانحراف والطفرات والتدفق عشوائية بالنسبة للتكيف.', [['List the 5 evolutionary agents.', 'اذكر الآليات الخمس.'], ['Eliminate random mechanisms.', 'استبعد الآليات العشوائية.'], ['Select natural selection.', 'اختر الانتخاب الطبيعي.']]],
      ['Why does gene flow between two separated populations slow down speciation?', 'لماذا يبطئ تدفق الجينات بين جماعتين عملية تكون الأنواع؟', 'Migration continually mixes alleles between the two gene pools, preventing genetic divergence and reproductive isolation.', 'يمزج تدفق الجينات الأليلات باستمرار مما يمنع التباعد الوراثي والعزل التكاثري.', [['Define gene flow.', 'عرّف تدفق الجينات.'], ['Link to shared allele pool.', 'اربطه بتماثل المجمع الجيني.'], ['Connect to speciation barrier.', 'اربطه بمنع التباعد.']]],
      ['Why is the genetic code strong evidence for universal common ancestry?', 'لماذا تُعد الشفرة الوراثية دليلاً قوياً على السلف المشترك العام؟', 'Virtually all organisms from bacteria to humans use the same triplet codons to specify the exact same 20 amino acids.', 'تستخدم جميع الكائنات تقريباً نفس الكودونات الثلاثية لنفس الأحماض الأمينية العشرين.', [['Note codon universality.', 'لاحظ عالمية الكودونات.'], ['Contrast with independent origins.', 'قارن باحتمال النشوء المستقل.'], ['Conclude shared ancestry.', 'استنتج السلف المشترك.']]],
      ['Why does genetic drift have a much larger effect on an island population of 25 birds than on 25,000 mainland birds?', 'لماذا يؤثر الانحراف الوراثي بقوة أكبر في 25 طائراً بجزيرة مقارنة بـ 25,000؟', 'Sampling error scales inversely with population size; random mortality of a few individuals can rapidly fix or eliminate alleles in a tiny gene pool.', 'أخطاء العينات العشوائية تتضخم في الجماعات الصغيرة وقد تثبت أو تفقد أليلات بسرعة.', [['Compare sample sizes 25 vs 25,000.', 'قارن حجم الجماعتين.'], ['Link to random sampling error.', 'اربطه بخطأ العينة العشوائي.'], ['Note allele fixation/loss.', 'اذكر تثبيت أو فقد الأليل.']]],
    ],
  },
  {
    id: 'apbio-u8',
    titleEn: 'Ecology & Population Dynamics',
    titleAr: 'علم البيئة وديناميكية الجماعات',
    railEn: '8. Ecology',
    railAr: '8. علم البيئة',
    unitBadge: 'Unit 8',
    weightBadge: '10–15%',
    domain: 'Unit 8 · Ecology',
    introEn: 'Unit 8 models behavioral responses, exponential vs logistic population growth (\\(dN/dt\\)), carrying capacity \\(K\\), Simpson’s Diversity Index, community interactions, keystone species, 10% trophic energy transfer, and biogeochemical resilience.',
    introAr: 'تنمذج الوحدة الثامنة الاستجابات السلوكية والنمو الأسي واللوجستي للجماعات والسعة الاستيعابية \\(K\\) ومؤشر سيمبسون للتنوع والتفاعلات الحيوية والأنواع المفتاحية وقاعدة انتقال الطاقة 10%.',
    def: [
      'Definition · Exponential, Logistic Growth & Simpson Diversity',
      'تعريف · النمو الأسي واللوجستي ومؤشر سيمبسون للتنوع',
      'Exponential: \\(\\frac{dN}{dt} = r_{\\max}N\\); Logistic: \\(\\frac{dN}{dt} = r_{\\max}N\\left(\\frac{K-N}{K}\\right)\\). Simpson’s Diversity Index is \\(D = 1 - \\sum\\left(\\frac{n}{N}\\right)^2\\) (closer to 1 = higher diversity and resilience).',
      'النمو الأسي \\(dN/dt = r_{\\max}N\\)، واللوجستي \\(dN/dt = r_{\\max}N(K-N)/K\\)، ومؤشر سيمبسون للتنوع \\(D = 1 - \\sum(n/N)^2\\) وكلما اقترب من 1 زاد التنوع والمرونة البيئية.',
    ],
    fig1: { type: 'plot', title: 'Logistic Growth S-Curve (K = 1000, Max Rate at N = K/2)', xl: [0, 12], yl: [0, 1100], fns: [{ expr: '1000/(1 + 19*Math.exp(-0.6*x))', color: '#059669' }], pts: [[4.9, 500]] },
    fig1Cap: ['Logistic population growth rate dN/dt reaches its maximum inflection point at N = K/2 and approaches zero as N → K.', 'تبلغ سرعة النمو اللوجستي ذروتها عند نصف السعة الاستيعابية K/2 ثم تتباطأ نحو الصفر عند K.'],
    core: [
      'Energy flows ONE-WAY through ecosystems (sun → producers → consumers → heat, ~10% transferred per trophic level), whereas matter (C, N, P, \\(\\text{H}_2\\text{O}\\)) cycles continuously.',
      'تتدفق الطاقة باتجاه واحد عبر المستويات الغذائية بنسبة ~10% وتُفقد كحرارة، بينما تدور المادة (الكربون والنيتروجين والفوسفور) باستمرار.',
    ],
    thm: [
      'Community Ecology · Keystone Species & Trophic Cascades',
      'بيئة المجتمعات · الأنواع المفتاحية والشلالات الغذائية',
      'A keystone species (e.g., sea otters eating urchins in kelp forests, wolves in Yellowstone) exerts a disproportionately large stabilizing effect relative to its biomass; removing it triggers a trophic cascade collapsing diversity.',
      'يمتلك النوع المفتاحي تأثيراً منظماً هائلاً مقارنة بكتلته الحيوية، وإزالته تُطلق شلالاً غذائياً ينهار معه التنوع البيئي.',
    ],
    exp: {
      canvasId: 'apbioU8Canvas',
      titleEn: 'Interactive Logistic Growth & Diversity Lab',
      titleAr: 'مختبر النمو اللوجستي والتنوع البيئي',
      ariaEn: 'Interactive AP Biology logistic population growth dN/dt and carrying capacity simulator',
      ariaAr: 'محاكي تفاعلي للنمو اللوجستي للجماعات والسعة الاستيعابية K',
      capEn: 'Intrinsic rate r_max, carrying capacity K, current N, and instantaneous dN/dt',
      capAr: 'معدل النمو r والسعة الاستيعابية K والحجم الحالي وسرعة النمو اللحظية',
      controls: [
        { id: 'apbioU8R', labelEn: 'Growth Rate r_max', labelAr: 'معدل النمو r_max', min: 0.1, max: 1.0, value: 0.4, step: 0.1, dispId: 'apbioU8RVal', dispVal: '0.40' },
        { id: 'apbioU8K', labelEn: 'Carrying Capacity K', labelAr: 'السعة الاستيعابية K', min: 200, max: 1000, value: 600, step: 100, dispId: 'apbioU8KVal', dispVal: '600' },
        { id: 'apbioU8N', labelEn: 'Current Size N', labelAr: 'الحجم الحالي N', min: 50, max: 950, value: 300, step: 50, dispId: 'apbioU8NVal', dispVal: '300' },
      ],
      readouts: [
        ['apbioU8Rate', 'Instant dN/dt', 'سرعة النمو dN/dt', '+60.0 / yr'],
        ['apbioU8Frac', 'Unused Factor (K-N)/K', 'عامل السعة المتاحة', '0.50'],
        ['apbioU8Trend', 'Population Trend', 'اتجاه الجماعة', 'Peak Growth (N = K/2)'],
      ],
      noteEn: 'Drag N past K to observe negative dN/dt (density-dependent crash back toward carrying capacity).',
      noteAr: 'حرّك N ليتجاوز K لملاحظة تحول سرعة النمو إلى سالبة وعودة الجماعة نحو السعة الاستيعابية.',
    },
    fig2: { type: 'bars', title: '10% Trophic Energy Pyramid (kcal/m²/yr)', bars: [{ label: 'Producers', value: 10000 }, { label: 'Primary Cons.', value: 1000 }, { label: 'Secondary', value: 100 }, { label: 'Tertiary', value: 10 }] },
    fig2Cap: ['Because ~90% of energy is lost to cellular respiration and heat at each link, food chains rarely exceed 4–5 trophic levels.', 'بسبب فقد نحو 90% من الطاقة بالتنفس والحرارة في كل مستوى نادراً ما تتجاوز السلاسل الغذائية 4–5 مستويات.'],
    deep: [
      'Net Primary Productivity (\\(\\text{NPP} = \\text{GPP} - R\\)) measures the chemical energy stored in producer biomass actually available to primary consumers.',
      'صافي الإنتاجية الأولية (\\(\\text{NPP} = \\text{GPP} - R\\)) يقيس الطاقة الكيميائية المخزنة في المنتجين والمتاحة فعلياً للمستهلكين.',
    ],
    warn: [
      'AP FRQ Pitfall · Per-Capita Rate vs Population Rate dN/dt',
      'خطأ شائع · التمييز بين معدل الفرد ومعدل الجماعة dN/dt',
      'In logistic growth, per-capita growth rate \\(r_{\\max}(K-N)/K\\) decreases linearly as \\(N\\) rises, whereas total population growth rate \\(dN/dt\\) peaks at \\(N = K/2\\).',
      'ينخفض معدل النمو للفرد خطياً مع زيادة N بينما يبلغ معدل نمو الجماعة الكلي \\(dN/dt\\) ذروته عند \\(N = K/2\\).',
    ],
    pf: [
      'Why Invasive Species Explode Exponentially',
      'لماذا تنفجر الأنواع الغازية أسياً',
      'Invasive species introduced to a new ecosystem lack their coevolved predators, parasites, and competitors, allowing near-exponential expansion that competitively excludes native species.',
      'تفتقر الأنواع الغازية لمفترساتها وطفيلياتها الطبيعية في الموطن الجديد فتتوسع أسياً وتقصي الأنواع المحلية.',
    ],
    tip: [
      'Exam Strategy · Endotherm vs Ectotherm Energy Budgets',
      'استراتيجية · ميزانية طاقة ثابتات ومتغيرات الحرارة',
      'Endotherms maintain constant internal body temperature via high metabolic respiration (small endotherms like shrews have the highest mass-specific metabolic rate due to high SA:V heat loss).',
      'تحافظ ثابتات الحرارة على حرارتها بأيض مرتفع، ويمتلك الأصغر حجماً أعلى معدل أيض لكل جرام بسبب ارتفاع نسبة السطح للحجم.',
    ],
    table: [
      'Interspecific Community Interactions',
      'التفاعلات بين الأنواع في المجتمع الحيوي',
      [['Interaction', 'التفاعل'], ['Effect (+ / - / 0)', 'الأثر'], ['Example', 'مثال']],
      [
        [['Mutualism', 'تقايض'], ['+ / +', '+ / +'], ['Mycorrhizae fungi & plant roots', 'فطريات الجذور والنبات']],
        [['Commensalism', 'تعايش'], ['+ / 0', '+ / 0'], ['Barnacles on whales', 'البرنقيل على الحيتان']],
        [['Predation / Parasitism', 'افتراس / تطفل'], ['+ / -', '+ / -'], ['Lynx & snowshoe hare', 'الوشق والأرنب']],
        [['Competition', 'تنافس'], ['- / -', '- / -'], ['Competitive exclusion / niche partitioning', 'الإقصاء التنافسي وتقسيم النمط']],
      ],
    ],
    cards: [
      ['Logistic Growth', 'النمو اللوجستي', '\\(dN/dt = r_{\\max}N(K-N)/K\\)', '\\(dN/dt = r_{\\max}N(K-N)/K\\)'],
      ['Simpson Diversity', 'مؤشر سيمبسون', '\\(D = 1 - \\sum (n/N)^2\\)', '\\(D = 1 - \\sum (n/N)^2\\)'],
      ['Net Primary Productivity', 'صافي الإنتاجية الأولية', '\\(\\text{NPP} = \\text{GPP} - R\\)', '\\(\\text{NPP} = \\text{GPP} - R\\)'],
      ['10% Energy Rule', 'قاعدة 10% للطاقة', '~10% passes to next trophic level; ~90% lost as heat', 'ينتقل 10% للمستوى التالي ويفقد 90% كحرارة'],
      ['Density-Dependent Factors', 'عوامل تعتمد على الكثافة', 'Competition, disease, predation (regulate K)', 'التنافس والأمراض والافتراس تنظم K'],
    ],
    worked: [
      ['Logistic Growth Rate Calculation', 'حساب سرعة النمو اللوجستي', 'A deer population has \\(r_{\\max} = 0.25\\), \\(K = 800\\), and \\(N = 600\\). Calculate \\(dN/dt\\).', 'جماعة غزلان \\(r_{\\max} = 0.25\\) و\\(K = 800\\) و\\(N = 600\\). احسب \\(dN/dt\\).', '\\(dN/dt = 0.25(600)(800 - 600)/800 = 150(0.25) = +37.5\\) deer/year.', '\\(dN/dt = 0.25(600)(200/800) = 37.5\\) غزالاً/سنة.'],
      ['Simpson Diversity Index', 'حساب مؤشر سيمبسون للتنوع', 'A meadow has 40 Species A, 30 Species B, and 30 Species C (\\(N = 100\\)). Compute Simpson’s Diversity Index.', 'مرج فيه 40 من النوع A و30 من B و30 من C. احسب مؤشر سيمبسون.', '\\(D = 1 - (0.4^2 + 0.3^2 + 0.3^2) = 1 - (0.16 + 0.09 + 0.09) = 0.66\\).', '\\(D = 1 - (0.16 + 0.09 + 0.09) = 0.66\\).'],
      ['Trophic Energy Transfer', 'انتقال الطاقة عبر السلسلة الغذائية', 'Producers fix \\(50{,}000\\,\\text{kcal/m}^2\\). How much energy reaches tertiary consumers at 10% efficiency per step?', 'تثبت المنتِجات \\(50{,}000\\,\\text{kcal/m}^2\\). كم يصل للمستهلكات الثالثية بكفاءة 10% لكل خطوة؟', 'Primary: 5,000 → Secondary: 500 → Tertiary: \\(50\\,\\text{kcal/m}^2\\).', 'الأولية 5000 ← الثانوية 500 ← الثالثية \\(50\\,\\text{kcal/m}^2\\).'],
      ['Keystone Removal Prediction', 'توقع إزالة نوع مفتاحي', 'Removing predatory sea stars (Pisaster) caused mussel dominance and halved intertidal species richness. Explain.', 'أدت إزالة نجم البحر المفترس لهيمنة بلح البحر وهبوط التنوع للنصف. فسّر.', 'Sea stars are a keystone predator keeping competitively dominant mussels in check; without them mussels monopolize rock space and exclude other species.', 'نجم البحر مفترس مفتاحي يكبح هيمنة بلح البحر التنافسية، وبغيابه يحتكر بلح البحر المساحة ويقصي بقية الأنواع.'],
    ],
    practice: [
      ['At what population size \\(N\\) is logistic growth rate \\(dN/dt\\) maximized?', 'عند أي حجم جماعة N تبلغ سرعة النمو اللوجستي ذروتها؟', 'At \\(N = K/2\\), half of carrying capacity, where \\(N(K-N)\\) is maximized.', 'عند نصف السعة الاستيعابية \\(N = K/2\\).', [['Inspect quadratic N(K - N).', 'تأمل المقدار N(K - N).'], ['Find vertex of parabola.', 'أوجد قمة القطع المكافئ.'], ['Conclude N = K/2.', 'استنتج N = K/2.']]],
      ['Compare Community X (\\(D = 0.82\\)) and Community Y (\\(D = 0.31\\)) after a drought.', 'قارن مرونة المجتمع X (\\(D=0.82\\)) والمجتمع Y (\\(D=0.31\\)) بعد جفاف.', 'Community X has higher species diversity and trophic redundancy, making it significantly more resilient to environmental disturbance.', 'المجتمع X أعلى تنوعاً وأكثر مرونة وقدرة على التعافي من الاضطراب البيئي.', [['Higher D = higher diversity.', 'القيمة الأكبر تعني تنوعاً أعلى.'], ['Link diversity to resilience.', 'اربط التنوع بالمرونة البيئية.'], ['Select Community X.', 'اختر المجتمع X.']]],
      ['Classify a hurricane flooding a coastal marsh as density-dependent or density-independent.', 'صنّف إعصاراً يغمر مستنقعاً ساحلياً كعامل يعتمد على الكثافة أم مستقل عنها.', 'Density-independent: abiotic weather disasters reduce populations regardless of population density.', 'مستقل عن الكثافة لأنه كارثة لا حيوية تؤثر بغض النظر عن كثافة الجماعة.', [['Check biotic vs abiotic.', 'تحقق هل هو حيوي أم لا حيوي.'], ['Check dependence on crowding.', 'هل يعتمد على الازدحام؟'], ['State density-independent.', 'مستقل عن الكثافة.']]],
      ['Compute NPP if aquatic algae have \\(\\text{GPP} = 18.4\\,\\text{mg O}_2/\\text{L}\\) and respiration \\(R = 6.2\\,\\text{mg O}_2/\\text{L}\\).', 'احسب NPP إذا كانت GPP = 18.4 وR = 6.2.', '\\(\\text{NPP} = 18.4 - 6.2 = 12.2\\,\\text{mg O}_2/\\text{L}\\).', '\\(\\text{NPP} = 18.4 - 6.2 = 12.2\\,\\text{mg O}_2/\\text{L}\\).', [['Write NPP = GPP - R.', 'اكتب NPP = GPP - R.'], ['Subtract 6.2 from 18.4.', 'اطرح 6.2 من 18.4.'], ['Keep units.', 'حافظ على الوحدة.']]],
      ['Why does removing nitrogen-fixing bacteria from soil reduce primary productivity?', 'لماذا يخفض غياب البكتيريا المثبتة للنيتروجين الإنتاجية الأولية للنبات؟', 'Plants cannot assimilate atmospheric \\(\\text{N}_2\\) directly; without fixed \\(\\text{NH}_4^+/\\text{NO}_3^-\\), plants lack nitrogen needed to synthesize amino acids, proteins, and nucleic acids.', 'تعجز النباتات عن امتصاص \\(\\text{N}_2\\) الجوي مباشرة وتحتاج النيتروجين المثبّت لبناء البروتينات والأحماض النووية.', [['Recall plants cannot use N2 gas.', 'تذكر أن النبات لا يستخدم N2 مباشرة.'], ['Identify molecules needing N.', 'اذكر الجزيئات المحتاجة للنيتروجين.'], ['Link to lower biomass growth.', 'اربطه بانخفاض النمو.']]],
    ],
  },
];

// Generate 50 unique, rich, bilingual AP Biology practice-set problems (>=14 diagrams, >=160-char EN solutions)
const PS_TEMPLATES = [
  ['easy', 'Unit 1 · Chargaff DNA', (i) => {
    const g = 16 + i * 3; const a = 50 - g;
    return {
      qEn: `Analysis of a double-stranded eukaryotic DNA sample shows that guanine constitutes \\(${g}\\%\\) of all nitrogenous bases. Calculate the percentages of cytosine, adenine, and thymine.`,
      qAr: `يُظهر تحليل عينة DNA ثنائي الشريط أن الجوانين يشكل \\(${g}\\%\\) من جميع القواعد النيتروجينية. احسب نسب السيتوسين والأدينين والثايمين.`,
      solEn: `By Chargaff's complementary base-pairing rules in double-stranded DNA, \\(\\%G = \\%C = ${g}\\%\\), accounting for \\(${2 * g}\\%\\) of all bases. The remaining \\(${100 - 2 * g}\\%\\) is divided equally between complementary adenine and thymine, giving \\(\\%A = \\%T = ${a}\\%\\).`,
      solAr: `وفق قواعد تشارجاف \\(\\%G = \\%C = ${g}\\%\\) ومجموعهما \\(${2 * g}\\%\\)، فينقسم المتبقي \\(${100 - 2 * g}\\%\\) بالتساوي بين الأدينين والثايمين لتكون نسبة كل منهما \\(${a}\\%\\).`,
      fig: i < 2 ? { type: 'bars', title: `DNA Base Composition (G=${g}%)`, bars: [{ label: 'G', value: g }, { label: 'C', value: g }, { label: 'A', value: a }, { label: 'T', value: a }] } : undefined,
    };
  }],
  ['easy', 'Unit 2 · SA:V Ratio', (i) => {
    const s = 2 + i * 2; const sav = (6 / s).toFixed(2);
    return {
      qEn: `${i === 0 ? 'Referring to the SA:V scaling curve shown, compute' : 'Compute'} the surface-area-to-volume ratio (\\(SA:V\\)) of a cuboidal epithelial cell with side length \\(s = ${s}\\,\\mu\\text{m}\\), and explain how increasing cell size affects diffusion efficiency.`,
      qAr: `احسب نسبة المساحة السطحية إلى الحجم لخلية مكعبة طول ضلعها \\(s = ${s}\\,\\mu\\text{m}\\)، واشرح أثر زيادة حجم الخلية في كفاءة الانتشار.`,
      solEn: `For a cube of side \\(s = ${s}\\,\\mu\\text{m}\\), surface area is \\(6s^2 = ${6 * s * s}\\,\\mu\\text{m}^2\\) and volume is \\(s^3 = ${s * s * s}\\,\\mu\\text{m}^3\\), giving \\(SA:V = 6/s = ${sav}\\,\\mu\\text{m}^{-1}\\). As cells grow larger, volume rises faster than surface area, slowing passive nutrient exchange.`,
      solAr: `نسبة المساحة السطحية للحجم للمكعب هي \\(6/s = 6/${s} = ${sav}\\,\\mu\\text{m}^{-1}\\). ومع كبر الخلية يزداد الحجم أسرع من المساحة مما يبطئ كفاءة الانتشار.`,
      fig: i === 0 ? { type: 'plot', title: 'Cube SA:V Scaling (6/s)', xl: [1, 12], yl: [0, 6.5], fns: [{ expr: '6/x', color: '#059669' }], pts: [[s, 6 / s]] } : undefined,
    };
  }],
  ['medium', 'Unit 2 · Water Potential', (i) => {
    const C = (0.20 + i * 0.10).toFixed(2); const ion = i % 2 === 0 ? 1 : 2; const T = 295;
    const ps = (-(ion * parseFloat(C) * 0.0831 * T)).toFixed(2);
    const solute = ion === 1 ? 'sucrose (\\(i=1\\))' : 'NaCl (\\(i=2\\))';
    const soluteAr = ion === 1 ? 'السكروز (\\(i=1\\))' : 'كلوريد الصوديوم (\\(i=2\\))';
    return {
      qEn: `An open beaker at \\(22^\\circ\\text{C}\\) (\\(295\\,\\text{K}\\)) holds a \\(${C}\\,\\text{M}\\) aqueous solution of ${solute}. Calculate the solute potential \\(\\Psi_s\\) and total water potential \\(\\Psi\\) in bars.`,
      qAr: `يحتوي كأس مفتوح عند \\(22^\\circ\\text{C}\\) على محلول مائي بتركيز \\(${C}\\,\\text{M}\\) من ${soluteAr}. احسب جهد المذاب \\(\\Psi_s\\) وجهد الماء الكلي \\(\\Psi\\) بالبار.`,
      solEn: `Apply \\(\\Psi_s = -iCRT\\) with \\(R = 0.0831\\,\\text{L}\\cdot\\text{bar}/(\\text{mol}\\cdot\\text{K})\\): \\(\\Psi_s = -(${ion})(${C})(0.0831)(295) = ${ps}\\,\\text{bar}\\). Because the beaker is open to atmospheric pressure, \\(\\Psi_p = 0\\), so total water potential equals \\(\\Psi = ${ps}\\,\\text{bar}\\).`,
      solAr: `بتطبيق \\(\\Psi_s = -iCRT\\) نجد \\(\\Psi_s = ${ps}\\,\\text{bar}\\)، ولأن الكأس مفتوح فإن \\(\\Psi_p = 0\\) وجهد الماء الكلي \\(${ps}\\,\\text{bar}\\).`,
      fig: i < 2 ? { type: 'bars', title: `Solute Potential Magnitude (|Ψs| bar)`, bars: [{ label: 'i=1', value: +(parseFloat(C) * 0.0831 * T).toFixed(1) }, { label: 'i=2', value: +(2 * parseFloat(C) * 0.0831 * T).toFixed(1) }] } : undefined,
    };
  }],
  ['medium', 'Unit 3 · Energetics', (i) => {
    const subs = [1, 2, 4, 6, 8][i]; const v0 = ((12 * subs) / (2 + subs)).toFixed(2); const vc = ((12 * subs) / (6 + subs)).toFixed(2);
    return {
      qEn: `${i < 2 ? 'Using the Michaelis-Menten velocity curves shown, an' : 'An'} enzyme follows Michaelis-Menten kinetics with \\(V_{\\max} = 12.0\\,\\mu\\text{mol/s}\\) and \\(K_m = 2.0\\,\\text{mM}\\). Compare its velocity at \\([S] = ${subs}.0\\,\\text{mM}\\) without inhibitor versus with a competitive inhibitor raising apparent \\(K_m\\) to \\(6.0\\,\\text{mM}\\).`,
      qAr: `يتبع إنزيم حركية ميكايليس-منتن بسرعة قصوى \\(12.0\\,\\mu\\text{mol/s}\\) وثابت \\(K_m = 2.0\\,\\text{mM}\\). قارن سرعته عند \\([S] = ${subs}.0\\,\\text{mM}\\) قبل وبعد مثبط تنافسي يرفع \\(K_m\\) إلى \\(6.0\\,\\text{mM}\\).`,
      solEn: `Using \\(v = \\frac{V_{\\max}[S]}{K_m + [S]}\\), the uninhibited rate is \\(\\frac{12(${subs})}{2+${subs}} = ${v0}\\,\\mu\\text{mol/s}\\). With the competitive inhibitor, the rate drops to \\(\\frac{12(${subs})}{6+${subs}} = ${vc}\\,\\mu\\text{mol/s}\\), though saturating substrate still restores \\(V_{\\max}\\).`,
      solAr: `بدون مثبط تكون السرعة \\(${v0}\\,\\mu\\text{mol/s}\\)، ومع المثبط التنافسي تنخفض إلى \\(${vc}\\,\\mu\\text{mol/s}\\) مع إمكانية بلوغ \\(V_{\\max}\\) عند تركيز ركيزة عالٍ.`,
      fig: i < 2 ? { type: 'plot', title: `Enzyme Kinetics at [S]=${subs} mM`, xl: [0, 12], yl: [0, 13], fns: [{ expr: '12*x/(2+x)', color: '#059669' }, { expr: '12*x/(6+x)', color: '#dc2626' }], pts: [[subs, parseFloat(v0)], [subs, parseFloat(vc)]] } : undefined,
    };
  }],
  ['medium', 'Unit 4 · Cell Cycle', (i) => {
    const mit = 12 + i * 4; const hrs = 20; const dur = ((mit / 200) * hrs).toFixed(2);
    return {
      qEn: `Microscopic scoring of 200 onion root-tip cells identifies \\(${mit}\\) cells actively undergoing mitosis. Given a total cell-cycle length of \\(${hrs}\\,\\text{hours}\\), calculate the mitotic index and estimated duration of M phase.`,
      qAr: `أظهر فحص 200 خلية قمة جذرية وجود \\(${mit}\\) خلية في الانقسام المتساوي خلال دورة خلوية طولها \\(${hrs}\\) ساعة. احسب مؤشر الانقسام ومدة الطور M.`,
      solEn: `The mitotic index equals the fraction of dividing cells: \\(\\frac{${mit}}{200} = ${(mit / 200).toFixed(2)}\\) (\\(${mit / 2}\\%\\)). Multiplying by the \\(${hrs}\\,\\text{h}\\) cycle duration gives an estimated M-phase length of \\(${dur}\\,\\text{hours}\\), confirming interphase occupies the vast majority of the cycle.`,
      solAr: `مؤشر الانقسام هو \\(${mit}/200 = ${(mit / 200).toFixed(2)}\\) وبضربه في \\(${hrs}\\) ساعة تبلغ مدة الطور M نحو \\(${dur}\\) ساعة.`,
    };
  }],
  ['medium', 'Unit 5 · Chi-Square', (i) => {
    const o1 = 68 + i * 4; const o2 = 100 - o1;
    const chi = (((o1 - 75) ** 2) / 75 + ((o2 - 25) ** 2) / 25).toFixed(2);
    const dec = parseFloat(chi) > 3.84 ? 'reject H0' : 'fail to reject H0';
    const decAr = parseFloat(chi) > 3.84 ? 'نرفض الفرض الصفري' : 'نفشل في رفض الفرض الصفري';
    return {
      qEn: `${i < 2 ? 'Using the observed-vs-expected data table shown, a' : 'A'} monohybrid F2 cross of 100 seedlings yields \\(${o1}\\) dominant and \\(${o2}\\) recessive individuals against an expected 3:1 Mendelian ratio. Compute \\(\\chi^2\\) and compare against \\(\\chi^2_{\\text{crit}} = 3.84\\) (\\(df=1, p=0.05\\)).`,
      qAr: `أعطى تزاوج أحادي لـ 100 نبتة \\(${o1}\\) سائدة و\\(${o2}\\) متنحية مقابل النسبة المندلية المتوقعة 3:1. احسب \\(\\chi^2\\) وقارنها بالقيمة الحرجة \\(3.84\\).`,
      solEn: `Expected counts for 3:1 out of 100 are 75 dominant and 25 recessive. Computing \\(\\chi^2 = \\frac{(${o1}-75)^2}{75} + \\frac{(${o2}-25)^2}{25} = ${chi}\\). Comparing \\(${chi}\\) with critical value 3.84 (\\(df=1\\)), we ${dec} at the \\(p=0.05\\) significance level.`,
      solAr: `المتوقع 75 و25 وبالتعويض نجد \\(\\chi^2 = ${chi}\\)، وبالمقارنة مع القيمة الحرجة 3.84 فإننا ${decAr}.`,
      fig: i < 2 ? { type: 'table', headers: ['Phenotype', 'Observed (O)', 'Expected (E)'], rows: [['Dominant', String(o1), '75'], ['Recessive', String(o2), '25']] } : undefined,
    };
  }],
  ['hard', 'Unit 5 · Recombination', (i) => {
    const r = 40 + i * 15; const p = 500 - r; const rf = ((2 * r) / 10).toFixed(1);
    return {
      qEn: `A Drosophila testcross for two linked loci yields \\(${p}\\) each of the two parental phenotypes and \\(${r}\\) each of the two recombinant phenotypes (1,000 total). Calculate the recombination frequency and map distance.`,
      qAr: `أعطى تزاوج اختباري لذبابة الفاكهة \\(${p}\\) من كل نمط أبوي و\\(${r}\\) من كل نمط تركيب جديد (المجموع 1000). احسب تردد العبور والمسافة الخرائطية.`,
      solEn: `Total recombinant offspring equal \\(${r} + ${r} = ${2 * r}\\) out of 1,000 flies. Dividing recombinants by total progeny gives recombination frequency \\(\\frac{${2 * r}}{1000} \\times 100\\% = ${rf}\\%\\), placing the two loci \\(${rf}\\,\\text{map units (cM)}\\) apart on the same chromosome.`,
      solAr: `مجموع التراكيب الجديدة \\(${2 * r}\\) من 1000، فيكون تردد العبور \\(${rf}\\%\\) والمسافة الخرائطية \\(${rf}\\,\\text{cM}\\).`,
    };
  }],
  ['hard', 'Unit 6 · PCR & Gene Reg', (i) => {
    const cyc = 8 + i * 2; const copies = 2 ** cyc;
    return {
      qEn: `Starting from a single double-stranded target template molecule, how many identical target DNA copies are produced after \\(${cyc}\\) complete cycles of Polymerase Chain Reaction (PCR), and why is Taq polymerase required?`,
      qAr: `بدءاً من جزيء قالب DNA واحد، كم نسخة متطابقة تنتج بعد \\(${cyc}\\) دورة كاملة من تفاعل PCR، ولماذا يُشترط استخدام إنزيم Taq بوليميراز؟`,
      solEn: `Each PCR thermal cycle doubles the target sequence exponentially according to \\(N = N_0 \\cdot 2^n = 1 \\cdot 2^{${cyc}} = ${copies.toLocaleString('en-US')}\\) DNA copies. Thermostable Taq polymerase (isolated from thermophilic bacteria) resists denaturation during the \\(95^\\circ\\text{C}\\) strand-separation step.`,
      solAr: `تتضاعف النسخ أسياً وفق \\(2^{${cyc}} = ${copies.toLocaleString('en-US')}\\) نسخة، ويُستخدم إنزيم Taq المقاوم للحرارة لأنه لا يتمسخ عند \\(95^\\circ\\text{C}\\).`,
      fig: i < 2 ? { type: 'bars', title: `PCR Exponential Growth (up to ${cyc} cycles)`, bars: [{ label: `${cyc - 4} cyc`, value: 2 ** (cyc - 4) }, { label: `${cyc - 2} cyc`, value: 2 ** (cyc - 2) }, { label: `${cyc} cyc`, value: copies }] } : undefined,
    };
  }],
  ['hard', 'Unit 7 · Hardy-Weinberg', (i) => {
    const q = [0.1, 0.2, 0.3, 0.4, 0.5][i]; const p = +(1 - q).toFixed(2);
    const q2 = +(q * q).toFixed(4); const het = +(2 * p * q).toFixed(2);
    return {
      qEn: `In an isolated island beetle population in Hardy-Weinberg equilibrium, \\(${(q2 * 100).toFixed(0)}\\%\\) of beetles display a recessive pale-shell phenotype. Calculate allele frequencies \\(q\\) and \\(p\\) plus the percentage of heterozygous carriers.`,
      qAr: `في جماعة خنافس معزولة في اتزان هاردي-واينبرغ يُظهر \\(${(q2 * 100).toFixed(0)}\\%\\) منها الصفة المتنحية. احسب تردد الأليلين q وp ونسبة الهجائن الحاملين.`,
      solEn: `Set homozygous recessive frequency \\(q^2 = ${q2}\\), then take the square root to obtain \\(q = ${q.toFixed(2)}\\). Since \\(p + q = 1\\), dominant allele frequency is \\(p = ${p.toFixed(2)}\\). Heterozygous carrier frequency is \\(2pq = 2(${p.toFixed(2)})(${q.toFixed(2)}) = ${het}\\) (\\(${(het * 100).toFixed(0)}\\%\\)).`,
      solAr: `بأخذ الجذر التربيعي لـ \\(q^2 = ${q2}\\) نحصل على \\(q = ${q.toFixed(2)}\\) ومنه \\(p = ${p.toFixed(2)}\\) وتردد الحاملين \\(2pq = ${(het * 100).toFixed(0)}\\%\\).`,
      fig: i < 2 ? { type: 'bars', title: `HW Genotype Breakdown (q=${q})`, bars: [{ label: 'p² (AA)', value: +(p * p * 100).toFixed(0) }, { label: '2pq (Aa)', value: +(het * 100).toFixed(0) }, { label: 'q² (aa)', value: +(q2 * 100).toFixed(0) }] } : undefined,
    };
  }],
  ['hard', 'Unit 8 · Logistic Ecology', (i) => {
    const r = (0.2 + i * 0.1).toFixed(1); const K = 1000; const N = 200 + i * 150;
    const rate = (parseFloat(r) * N * ((K - N) / K)).toFixed(1);
    return {
      qEn: `${i < 2 ? 'Referring to the logistic growth rate curve shown, a' : 'A'} wildlife reserve tracks a herd growing logistically with \\(r_{\\max} = ${r}\\,\\text{yr}^{-1}\\) and carrying capacity \\(K = ${K}\\). Compute instantaneous growth rate \\(dN/dt\\) when current population size is \\(N = ${N}\\).`,
      qAr: `تتابع محمية طبيعية قطيعاً ينمو لوجستياً بمعدل \\(r_{\\max} = ${r}\\,\\text{yr}^{-1}\\) وسعة استيعابية \\(K = ${K}\\). احسب سرعة النمو اللحظية \\(dN/dt\\) عندما يكون \\(N = ${N}\\).`,
      solEn: `Substitute into the AP Biology logistic growth model \\(\\frac{dN}{dt} = r_{\\max}N\\left(\\frac{K-N}{K}\\right) = (${r})(${N})\\left(\\frac{${K}-${N}}{${K}}\\right) = +${rate}\\) individuals per year. Density-dependent competition progressively shrinks \\((K-N)/K\\) as \\(N\\) nears \\(K\\).`,
      solAr: `بالتعويض في معادلة النمو اللوجستي نجد \\(dN/dt = (${r})(${N})(${K - N}/${K}) = +${rate}\\) فرداً في السنة.`,
      fig: i < 2 ? { type: 'plot', title: `Logistic dN/dt vs N (r=${r}, K=${K})`, xl: [0, 1000], yl: [0, 200], fns: [{ expr: `${r}*x*(1000-x)/1000`, color: '#059669' }], pts: [[N, parseFloat(rate)]] } : undefined,
    };
  }],
];

const practiceRaw = [];
for (let t = 0; t < 10; t++) {
  const [diff, , fn] = PS_TEMPLATES[t];
  for (let i = 0; i < 5; i++) {
    practiceRaw.push({ diff, ...fn(i) });
  }
}

writeApSciTrack(APBIO_CFG, UNITS, practiceRaw, APBIO_LINKS);
