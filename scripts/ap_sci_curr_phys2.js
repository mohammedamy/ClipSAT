#!/usr/bin/env node
'use strict';

/**
 * Generates College Board AP Physics 2 (Algebra-Based, Revised 2025-2026 CED Units 9-15 + Lab FRQ Synthesis = 8 Chapters)
 * -> content/apphys2/ (_meta.json, apphys2-u1..u8.json, _practice-set.json) + src/apphys2/index.njk
 */

const { b, writeApSciTrack } = require('./ap_sci_curr_helpers');

const APPHYS2_CFG = {
  id: 'apphys2',
  pfx: 'apphys2',
  shortCode: 'AP Phys 2',
  trackLabel: 'AP Physics 2',
  titleEn: 'AP Physics 2 (Algebra-Based)',
  titleAr: 'الفيزياء المتقدمة 2 الجبرية (AP Physics 2)',
  subEn: 'Revised 2025–2026 College Board CED Units 9–15 + Experimental Synthesis: Thermodynamics, Electrostatics, Circuits, Magnetism, Geometric Optics, Waves/Physical Optics & Modern Physics',
  subAr: 'منهج مجلس الكليات المحدث 2025–2026 (الوحدات 9–15 + التجارب): الديناميكا الحرارية، الكهروستاتيكا، الدوائر، المغناطيسية، البصريات الهندسية والموجية، والفيزياء الحديثة',
  enTitle: 'AP Physics 2 (Algebra-Based) · Revised 2025–2026 CED Syllabus & Bank',
  enDesc: 'Master AP Physics 2 with 8 bilingual chapters covering CED Units 9–15, interactive labs, 1,344+ verified MCQs & FRQs, equations sheet, worksheets, and 20 full exams.',
  keywords: 'AP Physics 2, College Board 2025 CED, Thermodynamics, Circuits, Magnetism, Optics, Modern Physics, AP Physics 2 FRQ',
  color: '#7c3aed',
  icon: '⚡',
  tags: ['AP', 'College Board', 'Physics', 'Algebra-Based', 'STEM'],
  scopeNotice: b(
    'Aligned 100% to the revised 2025–2026 College Board AP Physics 2 CED (Units 9–15: Fluids moved to Physics 1; Waves & Sound added to Unit 14): 40 MCQ (80 min, 4-choice, 50%) + 4 FRQs (100 min, 50%: MR, TBR, Experimental Design, QQT). Calculator & Equations Sheet permitted throughout.',
    'متوافق 100% مع منهج AP Physics 2 المحدث 2025–2026 (الوحدات 9–15 مع إضافة الموجات والصوت للوحدة 14): 40 سؤال اختيار من متعدد (80 د، 50%) و4 أسئلة مقالية (100 د، 50%) مع السماح بالحاسبة وورقة القوانين.'
  ),
  introDlEn: 'Download print-ready AP Physics 2 unit worksheets, 20 full-length exams, complete Preparation Book (PDF & DOCX), and CBT packs.',
  introDlAr: 'حمّل أوراق عمل وحدات AP Physics 2 القابلة للطباعة و20 اختباراً كاملاً وكتاب التحضير الشامل بصيغتي PDF وDOCX وحزم الاختبار المحوسب.',
  pdfTitle: b('AP Physics 2 Complete Preparation Book (PDF)', 'كتاب التحضير الشامل لفيزياء AP 2 (PDF)'),
  pdfDesc: b('200 curated AP Physics 2 problems across Thermodynamics, E&M, Optics, Waves, and Quantum/Nuclear Physics.', '200 مسألة فيزياء AP 2 عبر الديناميكا الحرارية والكهرباء والمغناطيسية والبصريات والفيزياء الحديثة.'),
  docxTitle: b('AP Physics 2 Editable Preparation Book (DOCX)', 'كتاب تحضير AP Physics 2 القابل للتعديل (DOCX)'),
  docxDesc: b('Editable Word companion for AP Physics 2 teachers and lab investigations.', 'نسخة Word قابلة للتعديل لمعلمي فيزياء AP 2 والمختبرات.'),
  wsLibraryText: b('8 bilingual revised-CED chapter worksheets + 20 printable full-length exams with AP rubrics.', '8 أوراق عمل ثنائية اللغة و20 اختباراً كاملاً قابلاً للطباعة مع نماذج التصحيح.'),
  eyebrow: b('College Board AP® · Revised 2025–2026 CED (Units 9–15)', 'مجلس الكليات AP® · المنهج المحدث 2025–2026 (الوحدات 9–15)'),
  stats: [
    b('8 Chapters (CED Units 9–15)', '8 فصول (الوحدات 9–15 + التجارب)'),
    b('1,344 Bank Items (MCQ + FRQ)', '1,344 سؤالاً (متعدد ومقالي)'),
    b('8 Interactive Physics 2 Labs', '8 مختبرات فيزياء تفاعلية'),
    b('40 MCQ + 4 FRQ · 180 min', '40 متعدد + 4 مقالي · 180 د'),
  ],
  tgTitle: b('AP Physics 2 Full Exam (40 MCQ + 4 FRQ · 180 min)', 'اختبار AP Physics 2 الكامل (40 متعدد + 4 مقالي · 180 دقيقة)'),
  tgTitleEn: 'AP Physics 2 Full Exam',
  tgSprintTitle: b('AP Physics 2 Timed Section I Sprint (20 Qs · 40 min)', 'تدريب سريع لقسم AP Physics 2 الأول (20 سؤالاً · 40 دقيقة)'),
  tgSections: b('Section I: 40 MCQ (80 min) · Section II: 4 FRQ (100 min) · Calculator & Equations Sheet', 'القسم الأول: 40 متعدد (80 د) · القسم الثاني: 4 مقالي (100 د) · الحاسبة وورقة القوانين'),
  tgIntro: b('Generate zero-redundancy AP Physics 2 exams aligned to revised 2025–2026 CED unit weights.', 'ولّد اختبارات AP Physics 2 خالية من التكرار وموزونة وفق المنهج المحدث.'),
  tgDesc: b('Full Section I + 4-archetype Section II blueprint (MR, TBR, Lab, QQT) with rubrics.', 'مخطط كامل للقسمين الأول والثاني بأصناف الأسئلة المقالية الأربعة.'),
  examBtnSummary: '40 MCQ + 4 FRQ · 180 min',
  examBtnSummaryAr: '40 متعدد + 4 مقالي · 180 د',
  examMinutes: 180,
  psHeading: b('AP Physics 2 50-Problem Mastery Set', 'مجموعة الإتقان (50 مسألة) لفيزياء AP 2'),
  psIntro: b('Fifty non-redundant AP Physics 2 problems spanning PV cycles, electrostatics, RC circuits, Faraday induction, thin lenses, double-slit optics, and photoelectric quantum physics.', 'خمسون مسألة فيزياء AP 2 غير مكررة تغطي دورات PV والكهروستاتيكا ودوائر RC وفاراداي والعدسات والتداخل والظاهرة الكهروضوئية.'),
  crossLinks: [
    { label: 'AP Physics 1', chapterId: 'apphys1-u1', trackId: 'apphys1' },
    { label: 'AP Physics C: E&M', chapterId: 'apphyscem-u1', trackId: 'apphyscem' },
  ],
  syllabusMap: {
    heading: b('Revised 2025–2026 College Board AP Physics 2 CED Blueprint (Units 9–15 + Lab Synthesis)', 'المخطط الرسمي المحدث لمنهج AP Physics 2 (الوحدات 9–15 + التجارب)'),
    intro: b('Follows College Board’s 2025–2026 revision starting at Unit 9 Thermodynamics and integrating Mechanical Waves & Sound into Unit 14.', 'يتبع تحديث 2025–2026 بدءاً من الوحدة 9 الديناميكا الحرارية ودمج الموجات الميكانيكية والصوت في الوحدة 14.'),
    columns: [b('Chapter / CED', 'الفصل / الوحدة'), b('Core Topics', 'المحاور الأساسية'), b('Exam Weight', 'وزن الاختبار')],
    rows: [
      [b('Ch. 1 · CED Unit 9', 'فصل 1 · وحدة 9'), b('Kinetic Theory, Ideal Gas, First Law, PV Diagrams & Entropy', 'النظرية الحركية، القانون الأول، مخططات PV والإنتروبي'), b('15–18%', '15–18%')],
      [b('Ch. 2 · CED Unit 10', 'فصل 2 · وحدة 10'), b('Coulomb Law, Electric Field, Potential & Equipotentials', 'قانون كولوم، المجال الكهربائي، الجهد وتساوي الجهد'), b('15–18%', '15–18%')],
      [b('Ch. 3 · CED Unit 11', 'فصل 3 · وحدة 11'), b('Ohm Law, Resistivity, Kirchhoff Rules & RC Circuits', 'قانون أوم، المقاومية، كيرشوف ودوائر RC'), b('15–18%', '15–18%')],
      [b('Ch. 4 · CED Unit 12', 'فصل 4 · وحدة 12'), b('Magnetic Force, B-Fields, Faraday/Lenz Law & Motional EMF', 'القوة المغناطيسية، المجالات، فاراداي ولنز'), b('12–15%', '12–15%')],
      [b('Ch. 5 · CED Unit 13', 'فصل 5 · وحدة 13'), b('Reflection, Snell Refraction, TIR, Mirrors & Thin Lenses', 'الانعكاس، سنل، الانعكاس الكلي، المرايا والعدسات'), b('12–15%', '12–15%')],
      [b('Ch. 6 · CED Unit 14', 'فصل 6 · وحدة 14'), b('Waves, Sound, Doppler, Double-Slit Interference & Thin Films', 'الموجات، الصوت، دوبلر، تداخل يونغ والأغشية الرقيقة'), b('12–15%', '12–15%')],
      [b('Ch. 7 · CED Unit 15', 'فصل 7 · وحدة 15'), b('Photoelectric Effect, de Broglie, Atomic Spectra & Nuclear Decay', 'الكهروضوئية، دي برولي، الأطياف الذرية والانحلال النووي'), b('12–15%', '12–15%')],
      [b('Ch. 8 · AP Lab FRQ', 'فصل 8 · مختبر AP'), b('Experimental Design, Graph Linearization, Uncertainty & QQT', 'التصميم التجريبي، التحويل الخطي، عدم اليقين والأسئلة المقالية'), b('Integrated', 'مدمج بالاختبار')],
    ],
  },
};

const APPHYS2_LINKS = [
  { label: b('College Board AP Physics 2 CED', 'وصف منهج AP Physics 2 الرسمي'), url: 'https://apcentral.collegeboard.org/courses/ap-physics-2' },
  { label: b('AP Physics 2 Equations Sheet', 'ورقة قوانين AP Physics 2 الرسمية'), url: 'https://apcentral.collegeboard.org/media/pdf/ap-physics-2-equations-sheet.pdf' },
];

const UNITS = [
  {
    id: 'apphys2-u1',
    titleEn: 'Thermodynamics & PV Cycles',
    titleAr: 'الديناميكا الحرارية ودورات الضغط والحجم',
    railEn: '1. Thermodynamics (U9)',
    railAr: '1. الديناميكا الحرارية',
    unitBadge: 'CED Unit 9',
    weightBadge: '15–18%',
    domain: 'Unit 9 · Thermodynamics',
    introEn: 'CED Unit 9 explores kinetic theory of monatomic ideal gases, thermal conduction, the First Law of Thermodynamics (\\(\\Delta U = Q + W\\) with AP Physics 2 sign convention \\(W = -P\\Delta V\\)), PV cyclic engines, and entropy.',
    introAr: 'تستكشف الوحدة التاسعة النظرية الحركية للغازات المثالية والتوصيل الحراري والقانون الأول للديناميكا الحرارية ومخططات PV والإنتروبي.',
    def: [
      'Definition · First Law (AP Sign Convention) & Internal Energy',
      'تعريف · القانون الأول للديناميكا الحرارية والطاقة الداخلية',
      'For a monatomic ideal gas, \\(U = \\frac{3}{2}nRT = \\frac{3}{2}PV\\). AP Physics 2 defines work done ON the gas as \\(W = -P\\Delta V\\) (compression is +W, expansion is -W), so \\(\\Delta U = Q + W\\).',
      'للغاز المثالي أحادي الذرة \\(U = \\frac{3}{2}nRT\\)، ويُعرّف الشغل المبذول على الغاز بـ \\(W = -P\\Delta V\\) بحيث \\(\\Delta U = Q + W\\).',
    ],
    fig1: { type: 'plot', title: 'Isothermal Expansion P = 12/V vs Isobaric Path', xl: [1, 6], yl: [0, 14], fns: [{ expr: '12/x', color: '#7c3aed' }, { expr: '6', color: '#0284c7' }], pts: [[2, 6], [4, 3]] },
    fig1Cap: ['Area beneath a PV curve equals magnitude of work |W|; a clockwise closed cycle outputs net work (heat engine).', 'تساوي المساحة تحت منحنى PV مقدار الشغل، والدورة المغلقة مع عقارب الساعة تُنتج شغلاً صافياً (محرك حراري).'],
    core: [
      'Four canonical processes: Isobaric (\\(\\Delta P=0, W=-P\\Delta V\\)), Isochoric (\\(\\Delta V=0, W=0, \\Delta U=Q\\)), Isothermal (\\(\\Delta T=0, \\Delta U=0, Q=-W\\)), Adiabatic (\\(Q=0, \\Delta U=W\\), steeper than isotherm).',
      'العمليات الأربع: أيزوبارية (ثابت الضغط)، أيزوكورية (ثابت الحجم، الشغل صفر)، أيزوثيرمية (ثابت الحرارة، \\(\\Delta U=0\\))، وأدياباتية (\\(Q=0\\)).',
    ],
    thm: [
      'Thermal Conduction & Second Law (Entropy)',
      'التوصيل الحراري والقانون الثاني (الإنتروبي)',
      'Conductive heat transfer rate is \\(\\frac{Q}{\\Delta t} = \\frac{kA\\Delta T}{L}\\). By the Second Law, total entropy of an isolated system never decreases, and heat flows spontaneously from hot to cold.',
      'معدل التوصيل الحراري \\(Q/\\Delta t = kA\\Delta T/L\\)، ولا ينقص إنتروبي النظام المعزول أبداً حسب القانون الثاني.',
    ],
    exp: {
      canvasId: 'apphys2U1Canvas',
      titleEn: 'Interactive PV Diagram & Ideal Gas Engine Lab',
      titleAr: 'مختبر مخطط PV والمحرك الحراري التفاعلي',
      ariaEn: 'Interactive thermodynamic PV process work heat and internal energy calculator',
      ariaAr: 'محاكي تفاعلي لعمليات الغاز المثالي على مخطط الضغط والحجم',
      capEn: 'Isobaric pressure P, volume change ΔV, work W, ΔU, and heat Q',
      capAr: 'الضغط وتغير الحجم والشغل والطاقة الداخلية والحرارة Q',
      controls: [
        { id: 'apphys2U1P', labelEn: 'Pressure P (kPa)', labelAr: 'الضغط P (kPa)', min: 50, max: 300, value: 150, step: 25, dispId: 'apphys2U1PVal', dispVal: '150 kPa' },
        { id: 'apphys2U1DV', labelEn: 'ΔV (L, +exp/-comp)', labelAr: 'تغير الحجم ΔV (L)', min: -4, max: 4, value: 2, step: 1, dispId: 'apphys2U1DVVal', dispVal: '+2 L' },
      ],
      readouts: [
        ['apphys2U1W', 'Work ON Gas W', 'الشغل على الغاز W', '-300 J'],
        ['apphys2U1DU', 'ΔU = (3/2)PΔV', 'تغير الطاقة الداخلية', '+450 J'],
        ['apphys2U1Q', 'Heat Absorbed Q', 'الحرارة الممتصة Q', '+750 J'],
      ],
      noteEn: 'For monatomic isobaric expansion, Q = (5/2)PΔV: 60% raises internal energy U and 40% performs expansion work!',
      noteAr: 'في التمدد الأيزوباري لغاز أحادي الذرة تذهب 60% من الحرارة للطاقة الداخلية و40% للشغل!',
    },
    fig2: { type: 'bars', title: 'Energy Flow in Monatomic Isobaric Expansion (PΔV = 100 J)', bars: [{ label: 'Heat In Q', value: 250 }, { label: 'ΔU (+150)', value: 150 }, { label: '|W_by| (100)', value: 100 }] },
    fig2Cap: ['Isobaric expansion requires Q = ΔU + PΔV = 2.5 PΔV for a monatomic ideal gas.', 'يتطلب التمدد الأيزوباري حرارة قدرها 2.5 PΔV للغاز المثالي أحادي الذرة.'],
    deep: [
      'In a complete closed cycle returning to its initial state (\\(P_i, V_i, T_i\\)), net \\(\\Delta U_{\\text{cycle}} = 0\\), so net heat absorbed equals net work done BY the gas (enclosed PV loop area).',
      'في الدورة المغلقة الكاملة يكون التغير الصافي في الطاقة الداخلية صفراً، وتساوي الحرارة الصافية مساحة الحلقة المغلقة.',
    ],
    warn: [
      'AP FRQ Pitfall · Work ON Gas vs Work BY Gas Sign Flip',
      'خطأ شائع · إشارة الشغل على الغاز مقابل الشغل المبذول من الغاز',
      'Always read whether the question asks for work done ON the gas (\\(W_{\\text{on}} = -P\\Delta V\\)) or work done BY the gas (\\(W_{\\text{by}} = +P\\Delta V\\))! In AP Physics 2 equations sheet, \\(\\Delta U = Q + W\\) uses \\(W_{\\text{on}}\\).',
      'تحقق دائماً من صياغة السؤال: الشغل «على» الغاز سالب في التمدد، أما الشغل «بواسطة» الغاز فموجب في التمدد.',
    ],
    pf: [
      'Why Adiabatic Compression Heats a Gas Without Heat Input',
      'لماذا يسخن الغاز بالانضغاط الأدياباتي دون إضافة حرارة',
      'With \\(Q = 0\\) and compression \\(\\Delta V < 0\\), positive work \\(W = -P\\Delta V > 0\\) is done ON the gas, forcing \\(\\Delta U = W > 0\\) and raising gas temperature \\(T\\).',
      'مع \\(Q=0\\) والانضغاط يكون الشغل المبذول على الغاز موجباً مما يرفع الطاقة الداخلية ودرجة الحرارة مباشرة.',
    ],
    tip: [
      'Exam Strategy · Instant Temperature Comparison on PV Plots',
      'استراتيجية · مقارنة درجات الحرارة على مخطط PV',
      'Since \\(T \\propto PV\\), any state farther up-and-right from the origin (larger product \\(PV\\)) is at a HIGHER temperature!',
      'بما أن \\(T \\propto PV\\) فالنقطة ذات حاصل الضرب الأكبر \\(PV\\) تمتلك درجة حرارة أعلى دائماً.',
    ],
    table: [
      'Four Thermodynamic Processes Matrix',
      'مصفوفة العمليات الحرارية الأربع',
      [['Process', 'العملية'], ['Held Constant', 'الثابت'], ['Key Zero', 'القيمة الصفرية'], ['First Law Result', 'نتيجة القانون الأول']],
      [
        [['Isobaric', 'أيزوبارية'], ['Pressure P', 'الضغط'], ['ΔP = 0', 'ΔP = 0'], ['W = -PΔV, ΔU = Q + W', 'W = -PΔV']],
        [['Isochoric', 'أيزوكورية'], ['Volume V', 'الحجم'], ['W = 0', 'W = 0'], ['ΔU = Q', 'ΔU = Q']],
        [['Isothermal', 'أيزوثيرمية'], ['Temp T', 'الحرارة'], ['ΔU = 0', 'ΔU = 0'], ['Q = -W', 'Q = -W']],
        [['Adiabatic', 'أدياباتية'], ['No heat', 'لا حرارة'], ['Q = 0', 'Q = 0'], ['ΔU = W', 'ΔU = W']],
      ],
    ],
    cards: [
      ['First Law (AP)', 'القانون الأول', '\\(\\Delta U = Q + W\\), \\(W = -P\\Delta V\\)', '\\(\\Delta U = Q + W\\)'],
      ['Monatomic U', 'الطاقة الداخلية', '\\(U = \\frac{3}{2}nRT = \\frac{3}{2}PV\\)', '\\(U = \\frac{3}{2}nRT\\)'],
      ['Thermal Conduction', 'التوصيل الحراري', '\\(Q/\\Delta t = kA\\Delta T/L\\)', '\\(Q/\\Delta t = kA\\Delta T/L\\)'],
      ['Carnot Max Eff.', 'كفاءة كارنو القصوى', '\\(e_{\\max} = 1 - T_C/T_H\\) (Kelvin!)', '\\(e_{\\max} = 1 - T_C/T_H\\)'],
      ['RMS Gas Speed', 'السرعة الجذرية', '\\(v_{\\text{rms}} = \\sqrt{3k_B T / m}\\)', '\\(v_{\\text{rms}} = \\sqrt{3k_B T / m}\\)'],
    ],
    worked: [
      ['Isobaric Gas Expansion', 'تمدد غازي أيزوباري', 'A monatomic gas expands isobarically at \\(200\\,\\text{kPa}\\) from \\(0.010\\,\\text{m}^3\\) to \\(0.025\\,\\text{m}^3\\). Find \\(W_{\\text{on}}\\), \\(\\Delta U\\), and \\(Q\\).', 'تمدد غاز أحادي الذرة عند ضغط ثابت 200 kPa من 0.010 إلى 0.025 m³. أوجد الشغل وΔU والحرارة Q.', '\\(W_{\\text{on}} = -(200{,}000)(0.015) = -3000\\,\\text{J}\\); \\(\\Delta U = 1.5(3000) = +4500\\,\\text{J}\\); \\(Q = \\Delta U - W_{\\text{on}} = +7500\\,\\text{J}\\).', 'الشغل على الغاز -3000 J و\\(\\Delta U = +4500\\,\\text{J}\\) والحرارة الممتصة +7500 J.'],
      ['Rectangular PV Cycle Work', 'شغل دورة PV مستطيلة', 'A clockwise rectangular PV cycle spans \\(P = 100\\) to \\(300\\,\\text{kPa}\\) and \\(V = 0.01\\) to \\(0.04\\,\\text{m}^3\\). Find net heat input per cycle.', 'دورة مستطيلة مع عقارب الساعة بين 100 و300 kPa وحجم 0.01 إلى 0.04 m³. أوجد صافي الحرارة.', 'Net \\(\\Delta U = 0\\), so \\(Q_{\\text{net}} = W_{\\text{by}} = (200{,}000)(0.03) = 6000\\,\\text{J}\\).', 'تساوي الحرارة الصافية مساحة المستطيل \\(200000 \\times 0.03 = 6000\\,\\text{J}\\).'],
      ['Conduction Rod Scaling', 'معدل التوصيل الحراري لقضيب', 'Doubling a metal rod’s radius and halving its length changes thermal conduction rate by what factor?', 'مضاعفة نصف قطر قضيب وتنصيف طوله يغير معدل التوصيل الحراري بأي عامل؟', 'Area \\(A\\propto r^2\\) quadruples (4×) and dividing by \\(L/2\\) doubles (2×) → \\(8\\times\\) heat flow rate.', 'تتضاعف المساحة 4 مرات وتنصيف الطول يضاعف النسبة مرتين فيصبح المعدل 8 أضعاف.'],
      ['Carnot Efficiency Ceiling', 'أقصى كفاءة لمحرك كارنو', 'A heat engine operates between 600 K and 300 K. What is its maximum theoretical efficiency?', 'محرك حراري يعمل بين 600 K و300 K. ما أقصى كفاءة نظرية له؟', '\\(e_{\\max} = 1 - 300/600 = 0.50 = 50\\%\\).', '\\(e_{\\max} = 1 - 300/600 = 50\\%\\).'],
    ],
    practice: [
      ['During an isochoric heating process, 400 J of heat enters a gas. Find \\(\\Delta U\\) and \\(W\\).', 'في تسخين ثابت الحجم دخلت 400 J للغاز. أوجد \\(\\Delta U\\) و\\(W\\).', 'Since \\(\\Delta V = 0\\), \\(W = 0\\) and \\(\\Delta U = Q = +400\\,\\text{J}\\).', 'الشغل صفر و\\(\\Delta U = +400\\,\\text{J}\\).', [['Recall isochoric means ΔV = 0.', 'ثابت الحجم يعني ΔV = 0.'], ['Therefore W = 0.', 'إذن الشغل صفر.'], ['ΔU = Q = +400 J.', 'الناتج +400 J.']]],
      ['In an isothermal compression, 500 J of work is done ON a gas. Find heat \\(Q\\).', 'في انضغاط ثابت الحرارة بُذل شغل 500 J على الغاز. أوجد الحرارة Q.', '\\(\\Delta U = 0 \\Rightarrow Q = -W = -500\\,\\text{J}\\) (500 J leaves the gas as heat).', '\\(Q = -500\\,\\text{J}\\) أي تنطلق 500 J من الغاز.', [['Isothermal -> ΔU = 0.', 'ثابت الحرارة يعني ΔU = 0.'], ['0 = Q + 500.', '0 = Q + 500.'], ['Solve Q = -500 J.', 'Q = -500 J.']]],
      ['How does \\(v_{\\text{rms}}\\) change if Kelvin temperature of an ideal gas quadruples?', 'كيف تتغير السرعة الجذرية للغاز إذا تضاعفت درجة الحرارة المطلقة 4 مرات؟', 'Since \\(v_{\\text{rms}} \\propto \\sqrt{T}\\), rms speed doubles.', 'تتضاعف السرعة الجذرية مرتين لأن \\(v_{\\text{rms}} \\propto \\sqrt{T}\\).', [['Write v_rms ∝ sqrt(T).', 'تذكر التناسب مع جذر T.'], ['Take sqrt(4) = 2.', 'جذر 4 يساوي 2.'], ['Speed doubles.', 'تتضاعف السرعة.']]],
      ['Why can a real heat engine never reach 100% thermal efficiency?', 'لماذا لا يبلغ أي محرك حراري كفاءة 100%؟', 'By the Second Law of Thermodynamics, some heat must always be expelled to a cold reservoir (\\(T_C > 0\\,\\text{K}\\)) to prevent net entropy decrease.', 'وفق القانون الثاني يجب طرد جزء من الحرارة لمستودع بارد ولا يمكن بلوغ الصفر المطلق.', [['Cite 2nd Law / Carnot limit.', 'استشهد بالقانون الثاني.'], ['Note Tc cannot be 0 K.', 'لاحظ استحالة Tc = 0 K.'], ['Conclude e < 100%.', 'الكفاءة دائماً أقل من 100%.']]],
      ['Which curve is steeper on a PV diagram: an adiabat or an isotherm passing through the same point?', 'أيهما أشد انحداراً على مخطط PV: المنحنى الأدياباتي أم الأيزوثيرمي؟', 'The adiabat is steeper because adiabatic expansion cools the gas (\\(T\\) drops), making pressure fall faster than isothermal \\(P \\propto 1/V\\).', 'الأدياباتي أشد انحداراً لأن التمدد الأدياباتي يبرّد الغاز فينخفض الضغط أسرع.', [['Compare T during adiabatic vs isothermal expansion.', 'قارن تغير T في العمليتين.'], ['Cooling lowers P faster.', 'التبريد يخفض الضغط أسرع.'], ['Adiabat is steeper.', 'الأدياباتي أشد انحداراً.']]],
    ],
  },
  {
    id: 'apphys2-u2',
    titleEn: 'Electric Force, Field & Potential',
    titleAr: 'القوة الكهربائية والمجال والجهد الكهربائي',
    railEn: '2. Electrostatics (U10)',
    railAr: '2. الكهروستاتيكا',
    unitBadge: 'CED Unit 10',
    weightBadge: '15–18%',
    domain: 'Unit 10 · Electric Force, Field, and Electric Potential',
    introEn: 'CED Unit 10 develops vector Coulomb forces, electric field maps, scalar electric potential \\(V\\), equipotential isolines perpendicular to \\(\\vec{E}\\), uniform parallel-plate capacitors, and electrostatic energy.',
    introAr: 'تطور الوحدة العاشرة قانون كولوم المتجه وخرائط المجال الكهربائي والجهد القياسي وخطوط تساوي الجهد المتعامدة مع المجال والمكثفات المتوازية.',
    def: [
      'Definition · Electric Field, Scalar Potential & Parallel Plates',
      'تعريف · المجال والجهد القياسي والألواح المتوازية',
      'Point charge: \\(E = k|q|/r^2\\) (vector) and \\(V = kq/r\\) (scalar). Electric field points toward decreasing potential: \\(E_x = -\\Delta V/\\Delta x\\). Parallel plates: \\(C = \\kappa\\varepsilon_0 A/d\\), \\(Q = CV\\), \\(U_C = \\frac{1}{2}CV^2\\).',
      'للشحنة النقطية \\(E = k|q|/r^2\\) متجه و\\(V = kq/r\\) قياسي، ويشير المجال نحو تناقص الجهد \\(E = -\\Delta V/\\Delta x\\).',
    ],
    fig1: { type: 'plot', title: 'Point Charge Field E ~ 1/r² vs Potential V ~ 1/r', xl: [1, 5], yl: [0, 10], fns: [{ expr: '9/(x*x)', color: '#dc2626' }, { expr: '9/x', color: '#7c3aed' }], pts: [[1, 9], [3, 1], [3, 3]] },
    fig1Cap: ['Field magnitude drops as 1/r² while scalar potential falls more gently as 1/r.', 'يتناقص المجال الكهربائي مع 1/r² بينما يتناقص الجهد القياسي ببطء أكبر مع 1/r.'],
    core: [
      'Inside a solid conductor in electrostatic equilibrium, \\(\\vec{E} = 0\\) everywhere, all excess charge resides on the outer surface, and the entire conductor is an equipotential volume.',
      'داخل موصل في اتزان كهروستاتيكي ينعدم المجال تماماً وتتوزع الشحنات الفائضة على السطح الخارجي ويكون الجهد ثابتاً في كل أجزائه.',
    ],
    thm: [
      'Work & Kinetic Energy Across Potential Difference',
      'الشغل والطاقة الحركية عبر فرق الجهد',
      'Moving charge \\(q\\) across potential difference \\(\\Delta V\\) changes electric potential energy by \\(\\Delta U_E = q\\Delta V\\), so an isolated charge accelerates to \\(\\Delta K = -q\\Delta V\\) (positive charges fall toward lower \\(V\\); negative electrons accelerate toward HIGHER \\(V\\)!).',
      'تتغير طاقة الوضع الكهربائية بمقدار \\(q\\Delta V\\)، فتتسارع الشحنة الموجبة نحو الجهد الأقل بينما تتسارع الإلكترونات السالبة نحو الجهد الأعلى.',
    ],
    exp: {
      canvasId: 'apphys2U2Canvas',
      titleEn: 'Interactive Parallel-Plate Capacitor & Dielectric Lab',
      titleAr: 'مختبر المكثف المتوازي والعازل التفاعلي',
      ariaEn: 'Interactive parallel plate capacitor dielectric field and stored energy simulator',
      ariaAr: 'محاكي تفاعلي للمكثف ذي اللوحين المتوازيين والعازل والطاقة المختزنة',
      capEn: 'Plate voltage V, separation d, dielectric κ, electric field E, and energy U',
      capAr: 'جهد اللوحين والمسافة والعازل والمجال الكهربائي والطاقة المختزنة',
      controls: [
        { id: 'apphys2U2V', labelEn: 'Voltage V (V)', labelAr: 'الجهد V (V)', min: 2, max: 24, value: 12, step: 2, dispId: 'apphys2U2VVal', dispVal: '12 V' },
        { id: 'apphys2U2D', labelEn: 'Separation d (mm)', labelAr: 'المسافة d (mm)', min: 1, max: 10, value: 4, step: 1, dispId: 'apphys2U2DVal', dispVal: '4 mm' },
        { id: 'apphys2U2K', labelEn: 'Dielectric κ', labelAr: 'ثابت العزل κ', min: 1, max: 5, value: 1, step: 1, dispId: 'apphys2U2KVal', dispVal: '1 (Vacuum)' },
      ],
      readouts: [
        ['apphys2U2E', 'Uniform Field E', 'المجال المنتظم E', '3000 V/m'],
        ['apphys2U2C', 'Rel. Capacitance', 'السعة النسبية', '0.25 C0'],
        ['apphys2U2U', 'Energy Scale', 'مقياس الطاقة', '18.0 units'],
      ],
      noteEn: 'Inserting a dielectric κ increases C by κ: if battery stays connected (V fixed), Q and U increase by κ; if disconnected (Q fixed), V and U DECREASE by 1/κ!',
      noteAr: 'إدخال عازل يضاعف السعة: مع البطارية المتصلة تزداد الشحنة والطاقة، ومع البطارية المفصولة ينخفض الجهد والطاقة بمقدار 1/κ!',
    },
    fig2: { type: 'bars', title: 'Dielectric κ=3 Insertion: Battery Connected vs Disconnected', bars: [{ label: 'Connected U/U0', value: 3.0 }, { label: 'Disconnected U/U0', value: 0.33 }] },
    fig2Cap: ['Always identify whether a capacitor stays connected to a battery (fixed V) or isolated (fixed Q) before changing d or κ.', 'حدد دائماً هل المكثف متصل بالبطارية (V ثابت) أم معزول (Q ثابت) قبل تغيير المسافة أو العازل.'],
    deep: [
      'Equipotential surfaces are ALWAYS perpendicular to electric field lines, and denser equipotential spacing (for equal \\(\\Delta V\\) steps) indicates a STRONGER electric field.',
      'تتعامد سطوح تساوي الجهد دائماً مع خطوط المجال، وتقاربها يعني مجالاً كهربائياً أقوى.',
    ],
    warn: [
      'AP FRQ Pitfall · Zero Field Does NOT Require Zero Potential',
      'خطأ شائع · انعدام المجال لا يعني انعدام الجهد',
      'Midway between two identical positive charges \\(+q\\) and \\(+q\\), vector fields cancel (\\(E = 0\\)), but scalar potentials ADD (\\(V = 2kq/r > 0\\)). Conversely, midway between \\(+q\\) and \\(-q\\), \\(V = 0\\) while \\(E \\ne 0\\)!',
      'في المنتصف بين شحنتين موجبتين متطابقتين ينعدم المجال لكن الجهد موجب؛ وبين \\(+q\\) و\\(-q\\) ينعدم الجهد لكن المجال لا ينعدم!',
    ],
    pf: [
      'Electron-Volt Energy Conversion',
      'التحويل بين الإلكترون-فولت والجول',
      'One electron-volt is the kinetic energy gained by an elementary charge \\(e\\) across \\(1\\,\\text{V}\\): \\(1\\,\\text{eV} = 1.60\\times 10^{-19}\\,\\text{J}\\).',
      'الإلكترون-فولت الواحد يساوي \\(1.60\\times 10^{-19}\\,\\text{J}\\).',
    ],
    tip: [
      'Exam Strategy · Sign Discipline for Scalar V vs Vector E',
      'استراتيجية · الإشارات بين الجهد القياسي والمجال المتجه',
      'Include the charge sign (+ or -) directly in \\(V = kq/r\\) and \\(U_E = kq_1 q_2 / r\\). For vector \\(\\vec{E}\\) and \\(\\vec{F}\\), compute magnitudes with \\(|q|\\) and assign directions geometrically!',
      'أدخل إشارة الشحنة مباشرة في الجهد وطاقة الوضع، أما في المجال والقوة فاحسب المقدار بـ |q| وحدد الاتجاه هندسياً.',
    ],
    table: [
      'Electrostatic Quantities Comparison',
      'مقارنة الكميات الكهروستاتيكية',
      [['Quantity', 'الكمية'], ['Type', 'النوع'], ['Point Charge Formula', 'قانون الشحنة النقطية']],
      [
        [['Force F', 'القوة'], ['Vector', 'متجه'], ['k |q1 q2| / r²', 'k |q1 q2| / r²']],
        [['Field E', 'المجال'], ['Vector', 'متجه'], ['k |q| / r²', 'k |q| / r²']],
        [['Potential Energy U_E', 'طاقة الوضع'], ['Scalar', 'قياسي'], ['k q1 q2 / r', 'k q1 q2 / r']],
        [['Electric Potential V', 'الجهد'], ['Scalar', 'قياسي'], ['k q / r', 'k q / r']],
      ],
    ],
    cards: [
      ['Coulomb Force', 'قوة كولوم', '\\(F = k|q_1 q_2|/r^2\\) (\\(k = 9\\times 10^9\\))', '\\(F = k|q_1 q_2|/r^2\\)'],
      ['Uniform Field', 'المجال المنتظم', '\\(E = \\Delta V / d\\) (V/m = N/C)', '\\(E = \\Delta V / d\\)'],
      ['Capacitance', 'السعة الكهربائية', '\\(C = Q/V = \\kappa\\varepsilon_0 A/d\\)', '\\(C = Q/V = \\kappa\\varepsilon_0 A/d\\)'],
      ['Capacitor Energy', 'طاقة المكثف', '\\(U_C = \\frac{1}{2}QV = \\frac{1}{2}CV^2 = Q^2/(2C)\\)', '\\(U_C = \\frac{1}{2}CV^2\\)'],
      ['Conductor Equilibrium', 'اتزان الموصل', '\\(E_{\\text{inside}} = 0\\), \\(V = \\text{const}\\)', '\\(E_{\\text{inside}} = 0\\) وجهد ثابت'],
    ],
    worked: [
      ['Midpoint Dipole Field & Potential', 'المجال والجهد في منتصف ثنائي القطب', 'Charges \\(+4\\,\\mu\\text{C}\\) and \\(-4\\,\\mu\\text{C}\\) sit 0.20 m apart. Find \\(V\\) and \\(E\\) at the midpoint.', 'شحنتان \\(+4\\,\\mu\\text{C}\\) و\\(-4\\,\\mu\\text{C}\\) تفصلهما 0.20 m. أوجد الجهد والمجال بالمنتصف.', '\\(r = 0.10\\,\\text{m}\\): \\(V = k(+q-q)/r = 0\\,\\text{V}\\); both fields point toward \\(-q\\), so \\(E = 2(9\\times10^9)(4\\times10^{-6})/0.01 = 7.2\\times 10^6\\,\\text{N/C}\\).', 'الجهد صفر بينما يجمع المجالان ليعطيا \\(7.2\\times 10^6\\,\\text{N/C}\\).'],
      ['Electron Accelerated Across Plates', 'تسريع إلكترون بين لوحين', 'An electron starts from rest at a 0 V plate and crosses to a +500 V plate. Find its kinetic energy in eV and joules.', 'انطلق إلكترون من السكون من لوح 0 V إلى +500 V. أوجد طاقته الحركية.', '\\(K = |q\\Delta V| = 500\\,\\text{eV} = 500(1.6\\times 10^{-19}) = 8.0\\times 10^{-17}\\,\\text{J}\\).', 'الطاقة الحركية 500 eV أو \\(8.0\\times 10^{-17}\\,\\text{J}\\).'],
      ['Isolated Capacitor Plate Pull', 'سحب لوحي مكثف معزول', 'An isolated charged capacitor has energy 20 μJ. Its plates are pulled to double separation \\(2d\\). Find new energy.', 'مكثف معزول طاقته 20 μJ ضوعفت المسافة بين لوحيه إلى 2d. أوجد طاقته الجديدة.', 'With \\(Q\\) fixed, doubling \\(d\\) halves \\(C\\), so \\(U = Q^2/(2C)\\) DOUBLES to \\(40\\,\\mu\\text{J}\\) (external pull does +20 μJ work).', 'بثبات الشحنة ونصف السعة تتضاعف الطاقة إلى 40 μJ.'],
      ['Equipotential Field Magnitude', 'المجال من خطوط تساوي الجهد', 'Equipotential lines of 40 V and 10 V are separated by 0.050 m. Find average field magnitude and direction.', 'خطا تساوي جهد 40 V و10 V تفصلهما 0.050 m. أوجد المجال واتجاهه.', '\\(E = (40 - 10)/0.050 = 600\\,\\text{V/m}\\) pointing from 40 V toward 10 V.', '\\(E = 30/0.050 = 600\\,\\text{V/m}\\) من 40 V نحو 10 V.'],
    ],
    practice: [
      ['Moving a +2 C charge along an equipotential line of 50 V requires how much work?', 'ما الشغل اللازم لتحريك شحنة +2 C على خط تساوي جهد 50 V؟', 'Zero—since \\(\\Delta V = 0\\) everywhere along an equipotential line, \\(W = q\\Delta V = 0\\).', 'صفر لأن فرق الجهد \\(\\Delta V = 0\\) على خط تساوي الجهد.', [['Check ΔV along equipotential.', 'تحقق من ΔV على الخط.'], ['Use W = qΔV.', 'استخدم W = qΔV.'], ['Result 0 J.', 'الشغل صفر.']]],
      ['A 4 μF capacitor is charged to 10 V. Find stored charge and energy.', 'شُحن مكثف 4 μF بجهد 10 V. أوجد الشحنة والطاقة المختزنة.', '\\(Q = CV = 40\\,\\mu\\text{C}\\); \\(U = \\frac{1}{2}CV^2 = 200\\,\\mu\\text{J}\\).', 'الشحنة 40 μC والطاقة 200 μJ.', [['Multiply C*V for Q.', 'احسب Q = CV.'], ['Compute 0.5*C*V^2.', 'احسب 0.5*C*V^2.'], ['Check μ units.', 'تحقق من وحدة الميكرو.']]],
      ['If an electron moves in the direction of electric field lines, does its potential energy increase or decrease?', 'إذا تحرك إلكترون في نفس اتجاه خطوط المجال هل تزداد طاقة وضعه أم تقل؟', 'Increases—electric field points toward lower \\(V\\), and since electron charge \\(q < 0\\), \\(\\Delta U = q\\Delta V > 0\\).', 'تزداد لأن المجال يتجه نحو جهد أقل وللإلكترون شحنة سالبة فيكون \\(q\\Delta V > 0\\).', [['Field points to lower V (ΔV < 0).', 'المجال يتجه لجهد أقل.'], ['Electron has q < 0.', 'شحنة الإلكترون سالبة.'], ['(-)(-) = +ΔU.', 'إذن طاقة الوضع تزداد.']]],
      ['What is the electric field inside a hollow charged metallic sphere in equilibrium?', 'ما المجال الكهربائي داخل كرة معدنية مجوفة مشحونة في حالة اتزان؟', 'Zero everywhere inside the cavity and conducting shell.', 'صفر في كل نقطة داخل الكرة المعدنية.', [['Recall conductor shielding.', 'تذكر الحجب الكهروستاتيكي للموصل.'], ['State E = 0 inside.', 'المجال صفر بالداخل.'], ['All charge sits on outer surface.', 'تتوزع الشحنة على السطح الخارجي.']]],
      ['How does Coulomb force change if both charges double and distance doubles?', 'كيف تتغير قوة كولوم إذا ضوعفت الشحنتان والمسافة معاً؟', '\\(F_{\\text{new}} = (2\\cdot 2)/2^2 F = F\\) — completely unchanged!', 'لا تتغير لأن \\((2\\times 2)/2^2 = 1\\).', [['Numerator scales by 4.', 'البسط يضاعف 4 مرات.'], ['Denominator scales by 2^2 = 4.', 'المقام يضاعف 4 مرات.'], ['Ratio = 1 (unchanged).', 'تبقى ثابتة.']]],
    ],
  },
  {
    id: 'apphys2-u3',
    titleEn: 'Electric Circuits & RC Transients',
    titleAr: 'الدوائر الكهربائية ودوائر الشحن والتفريغ RC',
    railEn: '3. Circuits & RC (U11)',
    railAr: '3. الدوائر وRC',
    unitBadge: 'CED Unit 11',
    weightBadge: '15–18%',
    domain: 'Unit 11 · Electric Circuits',
    introEn: 'CED Unit 11 covers resistivity \\(R = \\rho L/A\\), Ohm’s Law, power dissipation, internal battery resistance (\\(\\Delta V = \\mathcal{E} - Ir\\)), Kirchhoff’s Junction & Loop Rules, ammeter/voltmeter placement, and qualitative/quantitative RC charging and discharging.',
    introAr: 'تغطي الوحدة الحادية عشرة المقاومية وقانون أوم والقدرة والمقاومة الداخلية للبطارية وقانوني كيرشوف وتوصيل الأميتر والفولتميتر ودوائر الشحن والتفريغ RC.',
    def: [
      'Definition · Kirchhoff’s Rules & RC Time Constant',
      'تعريف · قانونا كيرشوف وثابت الزمن لدائرة RC',
      'Junction Rule (conservation of charge): \\(\\sum I_{\\text{in}} = \\sum I_{\\text{out}}\\). Loop Rule (conservation of energy): \\(\\sum \\Delta V = 0\\). RC time constant \\(\\tau = RC\\): charging \\(V_C(t) = \\mathcal{E}(1 - e^{-t/\\tau})\\), discharging \\(V_C(t) = V_0 e^{-t/\\tau}\\).',
      'قاعدة الوصلة تحفظ الشحنة، وقاعدة الحلقة تحفظ الطاقة، وثابت الزمن \\(\\tau = RC\\) يحدد وتيرة الشحن والتفريغ الأسّي.',
    ],
    fig1: { type: 'plot', title: 'RC Charging Capacitor Voltage Vc(t) & Current I(t) (τ=2 s)', xl: [0, 10], yl: [0, 13], fns: [{ expr: '12*(1 - Math.exp(-x/2))', color: '#7c3aed' }, { expr: '12*Math.exp(-x/2)', color: '#dc2626' }], pts: [[2, 7.58], [2, 4.41]] },
    fig1Cap: ['At t = τ = RC, a charging capacitor reaches 63.2% of ε while current decays to 36.8% of I_0.', 'عند t = τ يبلغ جهد المكثف المشحون 63.2% بينما يهبط التيار إلى 36.8%.'],
    core: [
      'Capacitor limit shortcuts on AP exams: at \\(t = 0^+\\), an UNCHARGED capacitor behaves as a ZERO-resistance closed wire (short circuit); as \\(t \\to \\infty\\) (steady state), a fully charged capacitor behaves as an INFINITE-resistance open switch!',
      'عند لحظة إغلاق المفتاح \\(t=0^+\\) يتصرف المكثف الفارغ كسلك مغلق (مقاومة صفر)، وفي الحالة المستقرة \\(t\\to\\infty\\) يتصرف كمفتاح مفتوح!',
    ],
    thm: [
      'Terminal Voltage & Brightness Ranking',
      'الجهد الطرفي للبطارية وترتيب سطوع المصابيح',
      'A real battery with EMF \\(\\mathcal{E}\\) and internal resistance \\(r\\) has terminal voltage \\(\\Delta V_{\\text{term}} = \\mathcal{E} - Ir\\) (slope of \\(V\\)-vs-\\(I\\) graph is \\(-r\\), y-intercept is \\(\\mathcal{E}\\)). Bulb brightness tracks power \\(P = I^2 R = V^2/R\\).',
      'الجهد الطرفي لبطارية حقيقية \\(\\mathcal{E} - Ir\\)، وسطوع المصباح يتناسب مع قدرته الكهربائية \\(I^2R = V^2/R\\).',
    ],
    exp: {
      canvasId: 'apphys2U3Canvas',
      titleEn: 'Interactive RC Charging & Kirchhoff Circuit Lab',
      titleAr: 'مختبر دائرة RC وكيرشوف التفاعلي',
      ariaEn: 'Interactive RC circuit time constant charging voltage and current decay simulator',
      ariaAr: 'محاكي تفاعلي لثابت الزمن RC وشحن المكثف وتناقص التيار',
      capEn: 'Resistance R, capacitance C, EMF ε, time constant τ, initial current I0, and V(τ)',
      capAr: 'المقاومة والسعة والقوة الدافعة وثابت الزمن والتيار الابتدائي والجهد عند τ',
      controls: [
        { id: 'apphys2U3R', labelEn: 'Resistance R (kΩ)', labelAr: 'المقاومة R (kΩ)', min: 1, max: 10, value: 4, step: 1, dispId: 'apphys2U3RVal', dispVal: '4 kΩ' },
        { id: 'apphys2U3C', labelEn: 'Capacitance C (μF)', labelAr: 'السعة C (μF)', min: 100, max: 1000, value: 500, step: 100, dispId: 'apphys2U3CVal', dispVal: '500 μF' },
      ],
      readouts: [
        ['apphys2U3Tau', 'Time Constant τ', 'ثابت الزمن τ', '2.00 s'],
        ['apphys2U3I0', 'Initial I0 (12 V)', 'التيار الابتدائي', '3.00 mA'],
        ['apphys2U3Vtau', 'V_C at t = τ', 'الجهد عند t=τ', '7.58 V'],
      ],
      noteEn: 'Remember: resistors add in series (R1+R2), whereas capacitors add in PARALLEL (C1+C2)!',
      noteAr: 'تذكر: المقاومات تُجمع على التوالي بينما السعات تُجمع على التوازي!',
    },
    fig2: { type: 'bars', title: 'Equivalent Resistance of Two 6 Ω Resistors', bars: [{ label: 'Series (12 Ω)', value: 12 }, { label: 'Single (6 Ω)', value: 6 }, { label: 'Parallel (3 Ω)', value: 3 }] },
    fig2Cap: ['Adding a parallel branch ALWAYS lowers total circuit resistance and increases total current drawn from an ideal battery.', 'إضافة فرع على التوازي تخفض المقاومة المكافئة دائماً وتزيد التيار الكلي من البطارية.'],
    deep: [
      'Ideal ammeters have ZERO resistance and connect in SERIES; ideal voltmeters have INFINITE resistance and connect in PARALLEL across the measured element.',
      'الأميتر المثالي مقاومته صفر ويوصل على التوالي، والفولتميتر المثالي مقاومته لانهائية ويوصل على التوازي.',
    ],
    warn: [
      'AP FRQ Pitfall · Confusing Series/Parallel Rules for Capacitors vs Resistors',
      'خطأ شائع · الخلط بين قواعد التوالي والتوازي للمكثفات والمقاومات',
      'Capacitors follow the OPPOSITE algebra of resistors: parallel capacitors add directly (\\(C_{\\text{eq}} = C_1 + C_2\\)), while series capacitors share equal charge and add reciprocally (\\(1/C_{\\text{eq}} = 1/C_1 + 1/C_2\\)).',
      'المكثفات عكس المقاومات تماماً: التوازي يجمع السعات مباشرة والتوالي يجمع المقلوب.',
    ],
    pf: [
      'Why Adding Parallel Bulbs Keeps Each Ideal-Battery Bulb Same Brightness',
      'لماذا لا يتغير سطوع المصابيح الموصلة على التوازي ببطارية مثالية',
      'Each parallel branch connects directly across constant EMF \\(\\mathcal{E}\\), so \\(P = \\mathcal{E}^2/R\\) is unchanged for existing bulbs while battery current rises.',
      'كل فرع موازٍ يتصل مباشرة بجهد البطارية الثابت فتبقى قدرته ثابتة ويزداد تيار البطارية الكلي فقط.',
    ],
    tip: [
      'Exam Strategy · Real Battery Voltage Sag',
      'استراتيجية · هبوط جهد البطارية الحقيقية',
      'With NON-zero internal resistance \\(r\\), adding a parallel branch raises \\(I_{\\text{tot}}\\), which increases internal drop \\(Ir\\) and slightly DIMS existing parallel bulbs!',
      'مع وجود مقاومة داخلية r يؤدي ارتفاع التيار الكلي لهبوط الجهد الطرفي فينخفض سطوع المصابيح الموازية قليلاً.',
    ],
    table: [
      'Series vs Parallel Summary',
      'ملخص التوالي والتوازي',
      [['Component', 'العنصر'], ['Series Rule', 'قاعدة التوالي'], ['Parallel Rule', 'قاعدة التوازي']],
      [
        [['Resistors', 'المقاومات'], ['R_eq = R1 + R2 (same I)', 'تُجمع المقاومات (نفس I)'], ['1/R_eq = 1/R1 + 1/R2 (same V)', 'تُجمع المقلوبات (نفس V)']],
        [['Capacitors', 'المكثفات'], ['1/C_eq = 1/C1 + 1/C2 (same Q)', 'تُجمع المقلوبات (نفس Q)'], ['C_eq = C1 + C2 (same V)', 'تُجمع السعات (نفس V)']],
      ],
    ],
    cards: [
      ['Resistivity', 'المقاومية الكهربائية', '\\(R = \\rho L / A\\)', '\\(R = \\rho L / A\\)'],
      ['Electric Power', 'القدرة الكهربائية', '\\(P = IV = I^2 R = V^2/R\\)', '\\(P = IV = I^2R = V^2/R\\)'],
      ['Terminal Voltage', 'الجهد الطرفي', '\\(\\Delta V = \\mathcal{E} - Ir\\)', '\\(\\Delta V = \\mathcal{E} - Ir\\)'],
      ['RC Time Constant', 'ثابت الزمن RC', '\\(\\tau = RC\\) (seconds)', '\\(\\tau = RC\\)'],
      ['Capacitor Limits', 'حدود المكثف', '\\(t=0^+\\): wire; \\(t\\to\\infty\\): open switch', 'عند t=0 سلك، وعند الاستقرار مفتاح مفتوح'],
    ],
    worked: [
      ['Series-Parallel Network Current', 'تيار شبكة توالٍ وتوازٍ', 'A 12 V battery feeds a 4 Ω resistor in series with a parallel pair of 6 Ω and 3 Ω resistors. Find battery current.', 'بطارية 12 V تغذي مقاومة 4 Ω على التوالي مع توازٍ لـ 6 Ω و3 Ω. أوجد تيار البطارية.', 'Parallel pair: \\((6\\times 3)/(6+3) = 2\\,\\Omega\\). Total \\(R_{\\text{eq}} = 4 + 2 = 6\\,\\Omega \\Rightarrow I = 12/6 = 2.0\\,\\text{A}\\).', 'مقاومة التوازي 2 Ω والكلية 6 Ω فالتيار 2.0 A.'],
      ['Internal Resistance Graph', 'المقاومة الداخلية من الرسم البياني', 'A battery reads 9.0 V open-circuit and 7.8 V when delivering 2.0 A. Find EMF and internal resistance.', 'بطارية تقرأ 9.0 V مفتوحة و7.8 V عند تيار 2.0 A. أوجد القوة الدافعة والمقاومة الداخلية.', '\\(\\mathcal{E} = 9.0\\,\\text{V}\\); \\(r = (9.0 - 7.8)/2.0 = 0.60\\,\\Omega\\).', '\\(\\mathcal{E} = 9.0\\,\\text{V}\\) و\\(r = 1.2/2.0 = 0.60\\,\\Omega\\).'],
      ['RC Steady-State Voltage', 'جهد المكثف في الحالة المستقرة', 'In a 12 V circuit, R1 = 4 Ω is in series with R2 = 8 Ω, and a 5 μF capacitor sits in parallel with R2. Find steady-state charge on C.', 'في دائرة 12 V تتوالى 4 Ω مع 8 Ω والمكثف 5 μF موازٍ لـ 8 Ω. أوجد شحنة المكثف المستقرة.', 'At steady state C draws zero current, so \\(I = 12/12 = 1.0\\,\\text{A}\\), \\(V_C = V_{R2} = 8.0\\,\\text{V}\\), and \\(Q = 5(8) = 40\\,\\mu\\text{C}\\).', 'جهد المكثف يساوي جهد المقاومة 8 Ω أي 8.0 V فالشحنة 40 μC.'],
      ['Wire Stretch Resistivity', 'مقاومة سلك ممدود', 'A cylindrical wire of resistance 5 Ω is stretched uniformly to double its length (constant volume). Find new resistance.', 'مُدَّ سلك مقاومته 5 Ω بانتظام لضعف طوله بثبات الحجم. أوجد مقاومته الجديدة.', 'Doubling \\(L\\) halves cross-sectional area \\(A\\), so \\(R = \\rho(2L)/(A/2) = 4R_0 = 20\\,\\Omega\\).', 'مضاعفة الطول وتنصيف المساحة تضاعف المقاومة 4 مرات لتصبح 20 Ω.'],
    ],
    practice: [
      ['Find equivalent capacitance of 6 μF and 3 μF capacitors connected in series.', 'أوجد السعة المكافئة لمكثفين 6 μF و3 μF على التوالي.', '\\(C_{\\text{eq}} = (6\\times 3)/(6+3) = 2.0\\,\\mu\\text{F}\\).', '\\(C_{\\text{eq}} = 2.0\\,\\mu\\text{F}\\).', [['Use reciprocal sum for series C.', 'اجمع المقلوبات لتوالي المكثفات.'], ['(6×3)/(6+3).', '(6×3)/(6+3).'], ['Result 2.0 μF.', 'الناتج 2.0 μF.']]],
      ['Calculate the RC time constant of a \\(20\\,\\text{k}\\Omega\\) resistor and \\(50\\,\\mu\\text{F}\\) capacitor.', 'احسب ثابت الزمن لمقاومة 20 kΩ ومكثف 50 μF.', '\\(\\tau = (2.0\\times 10^4)(5.0\\times 10^{-5}) = 1.0\\,\\text{s}\\).', '\\(\\tau = 1.0\\,\\text{s}\\).', [['Convert kΩ to Ω and μF to F.', 'حوّل الوحدات.'], ['Multiply R * C.', 'اضرب R × C.'], ['Result 1.0 s.', 'الناتج 1.0 s.']]],
      ['Which Kirchhoff rule expresses conservation of electric charge?', 'أي قانون لكيرشوف يعبر عن حفظ الشحنة الكهربائية؟', 'Kirchhoff’s Junction (Node) Rule: total current entering any junction equals total current leaving it.', 'قاعدة الوصلة (العقدة) تعبر عن حفظ الشحنة.', [['Contrast Junction vs Loop.', 'قارن الوصلة والحلقة.'], ['Charge -> Junction.', 'الشحنة للوصلة.'], ['Energy -> Loop.', 'الطاقة للحلقة.']]],
      ['A 100 W bulb operates at 120 V. Find its operating resistance.', 'مصباح قدرته 100 W يعمل على 120 V. أوجد مقاومته.', '\\(R = V^2/P = 14{,}400/100 = 144\\,\\Omega\\).', '\\(R = 120^2/100 = 144\\,\\Omega\\).', [['Use P = V^2 / R.', 'استخدم P = V^2/R.'], ['Solve R = 14400 / 100.', 'اقسم 14400 على 100.'], ['Result 144 Ω.', 'الناتج 144 Ω.']]],
      ['What happens to a circuit if an ideal voltmeter is accidentally wired in series with a bulb?', 'ماذا يحدث إذا وُصّل فولتميتر مثالي بالخطأ على التوالي مع مصباح؟', 'Because an ideal voltmeter has infinite resistance, current drops to zero and the bulb goes completely dark.', 'مقاومة الفولتميتر المثالي لانهائية فينقطع التيار وينطفئ المصباح تماماً.', [['Recall voltmeter R → ∞.', 'تذكر أن مقاومة الفولتميتر لانهائية.'], ['Series R_tot → ∞.', 'المقاومة الكلية تصبح لانهائية.'], ['Current becomes 0.', 'ينعدم التيار.']]],
    ],
  },
  {
    id: 'apphys2-u4',
    titleEn: 'Magnetism & Electromagnetic Induction',
    titleAr: 'المغناطيسية والحث الكهرومغناطيسي',
    railEn: '4. Magnetism & Faraday (U12)',
    railAr: '4. المغناطيسية وفاراداي',
    unitBadge: 'CED Unit 12',
    weightBadge: '12–15%',
    domain: 'Unit 12 · Magnetism and Electromagnetism',
    introEn: 'CED Unit 12 examines Lorentz magnetic forces on moving charges and currents, circular cyclotron orbits, velocity selectors, wire/solenoid magnetic fields, magnetic flux, Faraday’s Law, Lenz’s Law, and motional EMF.',
    introAr: 'تدرس الوحدة الثانية عشرة قوة لورنتز المغناطيسية ومسارات السيكلوترون ومنتقي السرعة ومجالات الأسلاك والملفات والتدفق المغناطيسي وقانوني فاراداي ولنز والقوة الدافعة الحركية.',
    def: [
      'Definition · Magnetic Force, Wire Field & Faraday’s Law',
      'تعريف · القوة المغناطيسية ومجال السلك وقانون فاراداي',
      'Force: \\(F_B = |q|vB\\sin\\theta\\) and \\(F = ILB\\sin\\theta\\). Long wire field: \\(B = \\frac{\\mu_0 I}{2\\pi r}\\). Magnetic flux \\(\\Phi_B = BA\\cos\\theta\\), induced EMF \\(|\\mathcal{E}| = N\\left|\\frac{\\Delta\\Phi_B}{\\Delta t}\\right|\\), motional EMF \\(|\\mathcal{E}| = BLv\\).',
      'القوة \\(qvB\\sin\\theta\\)، ومجال السلك \\(\\mu_0 I/(2\\pi r)\\)، وقانون فاراداي \\(|\\mathcal{E}| = N|\\Delta\\Phi_B/\\Delta t|\\)، والحركية \\(BLv\\).',
    ],
    fig1: { type: 'plot', title: 'Long Straight Wire Magnetic Field B(r) ~ 1/r (I = 10 A)', xl: [1, 10], yl: [0, 220], fns: [{ expr: '200/x', color: '#2563eb' }], pts: [[2, 100], [4, 50], [10, 20]] },
    fig1Cap: ['Magnetic field around a long wire curls concentrically (right-hand rule) and falls inversely as 1/r.', 'يلتف المجال المغناطيسي حول السلك بدوائر متحدة المركز ويتناقص عكسياً مع 1/r.'],
    core: [
      'Magnetic force is ALWAYS perpendicular to particle velocity (\\(\\vec{F}_B \\perp \\vec{v}\\)), so a static magnetic field does ZERO work and NEVER changes a charge’s speed—only its direction (cyclotron radius \\(r = mv/(|q|B)\\)).',
      'القوة المغناطيسية عمودية دائماً على السرعة فلا تبذل شغلاً ولا تغيّر مقدار السرعة بل تحني المسار دائرياً بنصف قطر \\(r = mv/(|q|B)\\).',
    ],
    thm: [
      'Lenz’s Law · Opposition to Flux CHANGE',
      'قانون لنز · معاكسة التغير في التدفق المغناطيسي',
      'Induced current ALWAYS generates an induced magnetic field \\(\\vec{B}_{\\text{ind}}\\) that OPPOSES the CHANGE in magnetic flux (NOT the flux itself!), enforcing conservation of energy.',
      'يولّد التيار المستحث مجالاً يعاكس التغير في التدفق المغناطيسي (وليس التدفق نفسه) تحقيقاً لحفظ الطاقة.',
    ],
    exp: {
      canvasId: 'apphys2U4Canvas',
      titleEn: 'Interactive Mass Spectrometer & Motional EMF Lab',
      titleAr: 'مختبر مطياف الكتلة والقوة الدافعة الحركية',
      ariaEn: 'Interactive cyclotron radius and sliding rail motional EMF simulator',
      ariaAr: 'محاكي تفاعلي لنصف قطر مسار السيكلوترون والقوة الدافعة الحركية',
      capEn: 'Magnetic field B, rod speed v, length L, motional EMF, current, and drag force',
      capAr: 'المجال المغناطيسي وسرعة القضيب وطوله والقوة الدافعة والتيار وقوة الكبح',
      controls: [
        { id: 'apphys2U4B', labelEn: 'Field B (T)', labelAr: 'المجال B (T)', min: 0.2, max: 2.0, value: 0.8, step: 0.2, dispId: 'apphys2U4BVal', dispVal: '0.8 T' },
        { id: 'apphys2U4V', labelEn: 'Rod Speed v (m/s)', labelAr: 'السرعة v (m/s)', min: 1, max: 10, value: 5, step: 1, dispId: 'apphys2U4VVal', dispVal: '5 m/s' },
      ],
      readouts: [
        ['apphys2U4Emf', 'Motional EMF (L=0.5m)', 'القوة الدافعة الحركية', '2.00 V'],
        ['apphys2U4I', 'Current (R=4 Ω)', 'التيار المستحث', '0.50 A'],
        ['apphys2U4F', 'Magnetic Drag F', 'قوة الكبح المغناطيسي', '0.20 N'],
      ],
      noteEn: 'Pulling a conducting rod across rails requires mechanical power Fv = B²L²v²/R, which exactly equals electrical Joule heating I²R!',
      noteAr: 'القدرة الميكانيكية اللازمة لسحب القضيب \\(B^2L^2v^2/R\\) تساوي تماماً القدرة الحرارية الكهربائية \\(I^2R\\)!',
    },
    fig2: { type: 'bars', title: 'Cyclotron Orbit Radius r = mv/(qB) Comparison (Same v, B)', bars: [{ label: 'Proton (1u,+1)', value: 1 }, { label: 'Deuteron (2u,+1)', value: 2 }, { label: 'Alpha (4u,+2)', value: 2 }] },
    fig2Cap: ['Deuteron (2m, +e) and alpha particle (4m, +2e) share the exact same mass-to-charge ratio m/q and trace identical circular radii.', 'يتشارك الديوترون وجسيم ألفا في نفس نسبة الكتلة للشحنة فيرسمان نفس نصف القطر الدائري.'],
    deep: [
      'Two parallel wires carrying currents in the SAME direction ATTRACT each other; opposite currents REPEL. Velocity selectors balance \\(qE = qvB \\Rightarrow v = E/B\\) independent of mass and charge.',
      'السلكان المتوازيان بتيارين بنفس الاتجاه يتجاذبان، وباتجاهين متعاكسين يتنافران، ومنتقي السرعة يمرر \\(v = E/B\\).',
    ],
    warn: [
      'AP FRQ Pitfall · Stationary Loop in Constant Strong B-Field Has ZERO Induced EMF',
      'خطأ شائع · حلقة ساكنة في مجال مغناطيسي ثابت قوي تولّد قوة دافعة تساوي صفراً',
      'Large flux alone does NOT induce current—flux must CHANGE (via changing \\(B\\), area \\(A\\), or angle \\(\\theta\\))!',
      'التدفق الكبير وحده لا يولّد تياراً؛ يجب أن يتغير التدفق عبر تغيّر المجال أو المساحة أو الزاوية.',
    ],
    pf: [
      'Right-Hand Rule Negative Charge Flip',
      'عكس قاعدة اليد اليمنى للشحنة السالبة',
      'Point fingers along \\(\\vec{v}\\), curl toward \\(\\vec{B}\\), thumb gives force on a POSITIVE charge—always FLIP 180° for electrons or negative ions!',
      'طبّق قاعدة اليد اليمنى للشحنة الموجبة ثم اعكس الاتجاه 180° للإلكترونات والأيونات السالبة.',
    ],
    tip: [
      'Exam Strategy · Lenz Law 3-Step Checklist',
      'استراتيجية · خطوات قانون لنز الثلاث',
      '(1) Direction of external \\(\\vec{B}\\)? (2) Is flux increasing or decreasing? (3) Point \\(\\vec{B}_{\\text{ind}}\\) OPPOSITE if increasing, SAME if decreasing, then curl right-hand fingers to read current direction!',
      '(1) اتجاه المجال الخارجي، (2) هل التدفق يزداد أم ينقص؟ (3) اجعل المجال المستحث معاكساً عند الزيادة وموافقاً عند النقصان.',
    ],
    table: [
      'Electric vs Magnetic Force on a Charge',
      'مقارنة القوة الكهربائية والمغناطيسية',
      [['Property', 'الخاصية'], ['Electric Force qE', 'القوة الكهربائية'], ['Magnetic Force qv×B', 'القوة المغناطيسية']],
      [
        [['Acts on stationary q?', 'تؤثر على شحنة ساكنة؟'], ['Yes', 'نعم'], ['No (requires v ≠ 0)', 'لا']],
        [['Direction', 'الاتجاه'], ['Parallel to E', 'موازية للمجال'], ['Perpendicular to BOTH v and B', 'عمودية على v وB معاً']],
        [['Work done on charge', 'الشغل المبذول'], ['Can change speed/KE', 'تغيّر السرعة والطاقة'], ['Always ZERO work', 'الشغل صفر دائماً']],
      ],
    ],
    cards: [
      ['Lorentz Force', 'قوة لورنتز', '\\(F = |q|vB\\sin\\theta\\), \\(F = ILB\\sin\\theta\\)', '\\(F = |q|vB\\sin\\theta\\)'],
      ['Cyclotron Radius', 'نصف قطر السيكلوترون', '\\(r = mv / (|q|B)\\)', '\\(r = mv / (|q|B)\\)'],
      ['Velocity Selector', 'منتقي السرعة', '\\(v = E / B\\) (undeflected)', '\\(v = E / B\\)'],
      ['Faraday Law', 'قانون فاراداي', '\\(|\\mathcal{E}| = N|\\Delta(BA\\cos\\theta)/\\Delta t|\\)', '\\(|\\mathcal{E}| = N|\\Delta\\Phi_B/\\Delta t|\\)'],
      ['Motional EMF', 'القوة الدافعة الحركية', '\\(|\\mathcal{E}| = BLv\\)', '\\(|\\mathcal{E}| = BLv\\)'],
    ],
    worked: [
      ['Velocity Selector Field', 'حساب المجال في منتقي السرعة', 'Protons travel straight at \\(2.0\\times 10^5\\,\\text{m/s}\\) through crossed \\(B = 0.25\\,\\text{T}\\) and \\(E\\). Find \\(E\\).', 'تتحرك بروتونات باستقامة بسرعة \\(2.0\\times 10^5\\,\\text{m/s}\\) في مجال \\(B = 0.25\\,\\text{T}\\). أوجد E.', '\\(E = vB = (2.0\\times 10^5)(0.25) = 5.0\\times 10^4\\,\\text{V/m}\\).', '\\(E = vB = 5.0\\times 10^4\\,\\text{V/m}\\).'],
      ['Faraday Coil Induction', 'الحث في ملف متعدد اللفات', 'A 50-turn coil of area \\(0.020\\,\\text{m}^2\\) faces a field dropping from 0.60 T to 0.10 T in 0.25 s. Find induced EMF.', 'ملف من 50 لفة مساحته 0.020 m² يتناقص المجال العمودي عليه من 0.60 إلى 0.10 T خلال 0.25 s. أوجد EMF.', '\\(|\\mathcal{E}| = 50(0.020)(0.50)/0.25 = 2.0\\,\\text{V}\\).', '\\(|\\mathcal{E}| = 50\\times 0.020 \\times 0.50 / 0.25 = 2.0\\,\\text{V}\\).'],
      ['Motional Rail Current', 'تيار قضيب منزلق على قضبان', 'A 0.40 m rod slides at 5.0 m/s perpendicular to \\(B = 0.50\\,\\text{T}\\) on rails closed by a 2.0 Ω resistor. Find current.', 'قضيب طوله 0.40 m ينزلق بسرعة 5.0 m/s في مجال 0.50 T مع مقاومة 2.0 Ω. أوجد التيار.', '\\(\\mathcal{E} = (0.50)(0.40)(5.0) = 1.0\\,\\text{V} \\Rightarrow I = 1.0/2.0 = 0.50\\,\\text{A}\\).', 'القوة الدافعة 1.0 V والتيار المستحث 0.50 A.'],
      ['Parallel Wire Field Cancellation', 'انعدام المجال بين سلكين متوازيين', 'Two parallel wires 12 cm apart carry equal currents \\(I\\) in the same direction. Where is net \\(B = 0\\)?', 'سلكان متوازيان بينهما 12 cm يحملان نفس التيار في نفس الاتجاه. أين ينعدم المجال؟', 'Exact midpoint (6 cm from each wire), where their concentric fields point in opposite directions with equal magnitude.', 'في المنتصف تماماً (6 cm من كل سلك) حيث يتعاكس المجالان ويتساويان.'],
    ],
    practice: [
      ['A proton moves parallel to a uniform magnetic field \\(\\vec{B}\\). Find the magnetic force on it.', 'يتحرك بروتون موازياً لمجال مغناطيسي منتظم. ما القوة المغناطيسية عليه؟', 'Zero—since \\(\\theta = 0^\\circ\\) and \\(\\sin 0^\\circ = 0\\).', 'صفر لأن \\(\\sin 0^\\circ = 0\\).', [['Check angle between v and B.', 'تحقق من الزاوية بين v وB.'], ['Recall sin 0° = 0.', 'تذكر sin 0° = 0.'], ['Force is zero.', 'القوة صفر.']]],
      ['How does the magnetic field at distance \\(r\\) from a long wire change if current doubles and distance doubles?', 'كيف يتغير مجال سلك طويل إذا تضاعف التيار والمسافة معاً؟', 'Unchanged—\\(B = \\mu_0(2I)/(2\\pi\\cdot 2r) = B_0\\).', 'لا يتغير لأن عامل 2 يختصر بين البسط والمقام.', [['Write B = μ0 I / (2πr).', 'اكتب قانون مجال السلك.'], ['Scale I by 2 and r by 2.', 'ضاعف I وr معاً.'], ['Cancel 2/2 = 1.', 'يبقى ثابتاً.']]],
      ['A magnetic field pointing INTO the page through a wire loop increases rapidly. What is the direction of induced current?', 'مجال مغناطيسي داخل الصفحة عبر حلقة يزداد بسرعة. ما اتجاه التيار المستحث؟', 'Counterclockwise—Lenz’s Law produces an OUT-of-page induced field to oppose the increasing inward flux.', 'عكس عقارب الساعة لتوليد مجال خارج الصفحة يعاكس زيادة التدفق.', [['Flux INTO page is increasing.', 'التدفق للداخل يزداد.'], ['Induced B points OUT of page.', 'المجال المستحث للخارج.'], ['Right-hand curl -> CCW.', 'التيار عكس عقارب الساعة.']]],
      ['A 0.50 m wire carrying 4.0 A sits perpendicular to a 0.30 T field. Find the magnetic force.', 'سلك طوله 0.50 m يمر به 4.0 A عمودياً على مجال 0.30 T. أوجد القوة.', '\\(F = ILB = (4.0)(0.50)(0.30) = 0.60\\,\\text{N}\\).', '\\(F = 4.0 \\times 0.50 \\times 0.30 = 0.60\\,\\text{N}\\).', [['Use F = ILB sin90°.', 'استخدم F = ILB.'], ['Multiply 4 × 0.5 × 0.3.', 'اضرب القيم.'], ['Result 0.60 N.', 'الناتج 0.60 N.']]],
      ['If a particle’s speed doubles in a uniform magnetic field, what happens to its circular orbit radius?', 'إذا تضاعفت سرعة جسيم في مجال مغناطيسي منتظم ماذا يحدث لنصف قطر مساره؟', 'Radius doubles since \\(r = mv/(|q|B) \\propto v\\).', 'يتضاعف نصف القطر لأنه يتناسب طردياً مع السرعة.', [['Write r = mv/(qB).', 'اكتب قانون نصف القطر.'], ['Double v.', 'ضاعف v.'], ['Radius doubles.', 'يتضاعف نصف القطر.']]],
    ],
  },
  {
    id: 'apphys2-u5',
    titleEn: 'Geometric Optics: Mirrors & Thin Lenses',
    titleAr: 'البصريات الهندسية: المرايا والعدسات الرقيقة',
    railEn: '5. Geometric Optics (U13)',
    railAr: '5. البصريات الهندسية',
    unitBadge: 'CED Unit 13',
    weightBadge: '12–15%',
    domain: 'Unit 13 · Geometric Optics',
    introEn: 'CED Unit 13 develops law of reflection, Snell’s Law of refraction, total internal reflection (critical angle), principal ray diagrams, and the thin-lens / spherical-mirror equation with strict sign conventions.',
    introAr: 'تطور الوحدة الثالثة عشرة قانون الانعكاس وقانون سنل للانكسار والانعكاس الكلي الداخلي ومخططات الأشعة الرئيسة ومعادلة المرايا والعدسات الرقيقة.',
    def: [
      'Definition · Snell’s Law, Critical Angle & Imaging Equation',
      'تعريف · قانون سنل والزاوية الحرجة ومعادلة التصوير',
      'Refraction: \\(n_1\\sin\\theta_1 = n_2\\sin\\theta_2\\) with \\(v = c/n\\) and \\(\\sin\\theta_c = n_2/n_1\\) (\\(n_1 > n_2\\)). Imaging: \\(\\frac{1}{f} = \\frac{1}{s_o} + \\frac{1}{s_i}\\) and lateral magnification \\(M = \\frac{h_i}{h_o} = -\\frac{s_i}{s_o}\\).',
      'الانكسار \\(n_1\\sin\\theta_1 = n_2\\sin\\theta_2\\)، والزاوية الحرجة \\(\\sin\\theta_c = n_2/n_1\\)، ومعادلة التصوير \\(1/f = 1/s_o + 1/s_i\\) والتكبير \\(M = -s_i/s_o\\).',
    ],
    fig1: { type: 'plot', title: 'Image Distance s_i vs Object Distance s_o (f = +10 cm)', xl: [12, 40], yl: [10, 60], fns: [{ expr: '10*x/(x-10)', color: '#7c3aed' }], pts: [[20, 20], [30, 15]] },
    fig1Cap: ['For a converging lens/mirror (f = +10 cm), placing an object at s_o = 2f = 20 cm forms an inverted real image of equal size at s_i = 20 cm.', 'عند وضع الجسم عند ضعفي البعد البؤري 2f تتكون صورة حقيقية مقلوبة مساوية للحجم عند 2f.'],
    core: [
      'When light crosses into a higher-index medium (\\(n_2 > n_1\\)), frequency \\(f\\) stays STRICTLY CONSTANT while speed \\(v\\) and wavelength \\(\\lambda = \\lambda_0 / n\\) decrease and the ray bends TOWARD the normal.',
      'عند دخول الضوء لوسط أعلى معامل انكسار يبقى التردد ثابتاً تماماً بينما تنخفض السرعة والطول الموجي وينكسر الشعاع نحو العمود المقام.',
    ],
    thm: [
      'Diverging Optics Universal Rule',
      'القاعدة الشاملة للعدسات المقعرة والمرايا المحدبة',
      'A single diverging lens or convex mirror (\\(f < 0\\)) ALWAYS forms a VIRTUAL, UPRIGHT, REDUCED image (\\(s_i < 0, 0 < M < 1\\)) regardless of where the real object is placed.',
      'تُكوّن العدسة المفرقة أو المرآة المحدبة دائماً صورة خيالية معتدلة مصغرة مهما كان موضع الجسم.',
    ],
    exp: {
      canvasId: 'apphys2U5Canvas',
      titleEn: 'Interactive Thin Lens & Snell Refraction Lab',
      titleAr: 'مختبر العدسة الرقيقة وقانون سنل التفاعلي',
      ariaEn: 'Interactive converging and diverging thin lens ray tracing and magnification calculator',
      ariaAr: 'محاكي تفاعلي للعدسات الرقيقة وموضع الصورة والتكبير',
      capEn: 'Focal length f, object distance s_o, image distance s_i, magnification M, and image type',
      capAr: 'البعد البؤري وبعد الجسم وبعد الصورة والتكبير ونوع الصورة',
      controls: [
        { id: 'apphys2U5F', labelEn: 'Focal Length f (cm)', labelAr: 'البعد البؤري f (cm)', min: -20, max: 20, value: 10, step: 5, dispId: 'apphys2U5FVal', dispVal: '+10 cm' },
        { id: 'apphys2U5So', labelEn: 'Object Dist s_o (cm)', labelAr: 'بعد الجسم s_o (cm)', min: 5, max: 40, value: 15, step: 5, dispId: 'apphys2U5SoVal', dispVal: '15 cm' },
      ],
      readouts: [
        ['apphys2U5Si', 'Image Dist s_i', 'بعد الصورة s_i', '+30.0 cm'],
        ['apphys2U5M', 'Magnification M', 'التكبير M', '-2.00×'],
        ['apphys2U5Type', 'Image Properties', 'صفات الصورة', 'Real, Inverted, Enlarged'],
      ],
      noteEn: 'Move s_o inside f (e.g., s_o = 5 cm with f = +10 cm) to turn a converging lens into an upright magnifying glass!',
      noteAr: 'قرّب الجسم ليصبح أصغر من f (مثلاً 5 cm مع f=+10 cm) لتحويل العدسة المجمعة إلى عدسة مكبّرة بصورة خيالية معتدلة!',
    },
    fig2: { type: 'bars', title: 'Critical Angle θ_c in Air (n2 = 1.00) by Material', bars: [{ label: 'Water (48.8°)', value: 48.8 }, { label: 'Glass (41.8°)', value: 41.8 }, { label: 'Diamond (24.4°)', value: 24.4 }] },
    fig2Cap: ['Diamond’s high index (n = 2.42) gives a tiny 24.4° critical angle, trapping light via total internal reflection.', 'يمنح معامل انكسار الألماس العالي زاوية حرجة صغيرة جداً (24.4°) تحبس الضوء بالانعكاس الكلي.'],
    deep: [
      'Covering half of a converging lens with opaque black tape does NOT erase half the image—every unobstructed part of the lens still focuses rays from the entire object, so the full image remains intact at half brightness!',
      'تغطية نصف العدسة بشريط معتم لا تحذف نصف الصورة؛ بل تبقى الصورة كاملة لكن بسطوع أقل للنصف فقط!',
    ],
    warn: [
      'AP FRQ Pitfall · Total Internal Reflection Only Occurs From Higher n to Lower n',
      'خطأ شائع · الانعكاس الكلي يحدث فقط من وسط أكبر n إلى وسط أصغر n',
      'Light traveling from air into glass can NEVER undergo total internal reflection; TIR strictly requires \\(n_1 > n_2\\) AND \\(\\theta_1 > \\theta_c\\).',
      'لا يحدث الانعكاس الكلي أبداً عند الانتقال من الهواء للزجاج، بل حصراً من معامل انكسار أكبر لأصغر وبزاوية أكبر من الحرجة.',
    ],
    pf: [
      'AP Sign Convention Reference',
      'مرجع الإشارات القياسي في البصريات',
      'Converging (concave mirror / convex lens): \\(f > 0\\); Diverging (convex mirror / concave lens): \\(f < 0\\). Real image: \\(s_i > 0, M < 0\\) (inverted); Virtual image: \\(s_i < 0, M > 0\\) (upright).',
      'المجمّع \\(f>0\\) والمفرّق \\(f<0\\)؛ الصورة الحقيقية \\(s_i>0\\) ومقلوبة، والخيالية \\(s_i<0\\) ومعتدلة.',
    ],
    tip: [
      'Exam Strategy · Measuring Focal Length Directly',
      'استراتيجية · قياس البعد البؤري خطياً',
      'Plot \\(1/s_i\\) vs \\(1/s_o\\): both x-intercept and y-intercept equal \\(1/f\\), with slope exactly \\(-1\\)!',
      'رسم \\(1/s_i\\) مقابل \\(1/s_o\\) يعطي خطاً ميله \\(-1\\) ومقطعه \\(1/f\\).',
    ],
    table: [
      'Converging Lens / Concave Mirror Image Cases (f > 0)',
      'حالات تكون الصور في العدسة المجمعة والمرآة المقعرة',
      [['Object Position', 'موضع الجسم'], ['Image Type', 'نوع الصورة'], ['Orientation & Size', 'الوضع والحجم']],
      [
        [['s_o > 2f', 'أبعد من 2f'], ['Real (f < s_i < 2f)', 'حقيقية'], ['Inverted, Reduced', 'مقلوبة مصغرة']],
        [['s_o = 2f', 'عند 2f'], ['Real (s_i = 2f)', 'حقيقية'], ['Inverted, Same Size', 'مقلوبة مساوية']],
        [['f < s_o < 2f', 'بين f و2f'], ['Real (s_i > 2f)', 'حقيقية'], ['Inverted, Enlarged', 'مقلوبة مكبرة']],
        [['s_o < f', 'أقرب من f'], ['Virtual (s_i < 0)', 'خيالية'], ['Upright, Enlarged', 'معتدلة مكبرة']],
      ],
    ],
    cards: [
      ['Snell Law', 'قانون سنل', '\\(n_1\\sin\\theta_1 = n_2\\sin\\theta_2\\)', '\\(n_1\\sin\\theta_1 = n_2\\sin\\theta_2\\)'],
      ['Critical Angle', 'الزاوية الحرجة', '\\(\\sin\\theta_c = n_2 / n_1\\) (\\(n_1 > n_2\\))', '\\(\\sin\\theta_c = n_2 / n_1\\)'],
      ['Thin Lens / Mirror', 'معادلة العدسة والمرآة', '\\(1/f = 1/s_o + 1/s_i\\)', '\\(1/f = 1/s_o + 1/s_i\\)'],
      ['Magnification', 'التكبير الخطي', '\\(M = h_i/h_o = -s_i/s_o\\)', '\\(M = -s_i/s_o\\)'],
      ['Spherical Mirror f', 'بؤرة المرآة الكروية', '\\(f = R / 2\\)', '\\(f = R / 2\\)'],
    ],
    worked: [
      ['Converging Lens Image & Height', 'صورة وارتفاع عدسة مجمعة', 'A 3.0 cm object stands 30 cm from a converging lens (\\(f = +10\\,\\text{cm}\\)). Find \\(s_i\\), \\(M\\), and \\(h_i\\).', 'جسم ارتفاعه 3.0 cm على بعد 30 cm من عدسة مجمعة بعدها البؤري +10 cm. أوجد بعد الصورة والتكبير.', '\\(1/s_i = 1/10 - 1/30 = 2/30 \\Rightarrow s_i = +15\\,\\text{cm}\\); \\(M = -15/30 = -0.50\\); \\(h_i = -1.5\\,\\text{cm}\\) (real, inverted).', 'بعد الصورة +15 cm والتكبير -0.50 والارتفاع -1.5 cm (حقيقية مقلوبة).'],
      ['Diverging Lens Virtual Image', 'صورة عدسة مفرقة', 'An object sits 20 cm before a diverging lens (\\(f = -20\\,\\text{cm}\\)). Find \\(s_i\\) and \\(M\\).', 'جسم على بعد 20 cm أمام عدسة مفرقة بعدها البؤري -20 cm. أوجد بعد الصورة والتكبير.', '\\(1/s_i = -1/20 - 1/20 = -1/10 \\Rightarrow s_i = -10\\,\\text{cm}\\); \\(M = -(-10)/20 = +0.50\\) (virtual, upright).', 'بعد الصورة -10 cm والتكبير +0.50 (خيالية معتدلة مصغرة).'],
      ['Glass-to-Air Critical Angle', 'الزاوية الحرجة بين الزجاج والهواء', 'Find the critical angle for glass (\\(n = 1.50\\)) surrounded by air (\\(n = 1.00\\)).', 'أوجد الزاوية الحرجة للزجاج (n=1.50) في الهواء.', '\\(\\sin\\theta_c = 1.00/1.50 = 0.667 \\Rightarrow \\theta_c = 41.8^\\circ\\).', '\\(\\theta_c = \\arcsin(1/1.5) = 41.8^\\circ\\).'],
      ['Wavelength Inside Water', 'الطول الموجي داخل الماء', 'Red laser light of 660 nm in air enters water (\\(n = 1.33\\)). Find its wavelength inside water.', 'ضوء ليزر طوله الموجي 660 nm في الهواء يدخل الماء (n=1.33). أوجد طوله الموجي بالماء.', '\\(\\lambda_w = 660 / 1.33 = 496\\,\\text{nm}\\) while frequency remains unchanged.', '\\(\\lambda_w = 660/1.33 = 496\\,\\text{nm}\\) مع ثبات التردد.'],
    ],
    practice: [
      ['Can a convex mirror ever produce a real image of a real object?', 'هل تستطيع المرآة المحدبة تكوين صورة حقيقية لجسم حقيقي؟', 'No—a convex mirror (\\(f < 0\\)) always yields a virtual, upright, diminished image.', 'لا، لأن المرآة المحدبة تكوّن دائماً صورة خيالية معتدلة مصغرة.', [['Note f < 0 for convex mirror.', 'تذكر أن f سالب للمرآة المحدبة.'], ['Solve 1/si = 1/f - 1/so < 0.', 'سيكون si سالباً دائماً.'], ['Conclude always virtual.', 'خيالية دائماً.']]],
      ['Light travels at \\(2.0\\times 10^8\\,\\text{m/s}\\) in a transparent crystal. Find its index of refraction \\(n\\).', 'يسير الضوء بسرعة \\(2.0\\times 10^8\\,\\text{m/s}\\) في بلورة. أوجد معامل انكسارها.', '\\(n = c/v = (3.0\\times 10^8)/(2.0\\times 10^8) = 1.50\\).', '\\(n = 3.0/2.0 = 1.50\\).', [['Use n = c/v.', 'استخدم n = c/v.'], ['Divide 3e8 by 2e8.', 'اقسم 3e8 على 2e8.'], ['Result 1.50.', 'الناتج 1.50.']]],
      ['A concave mirror has radius of curvature 24 cm. Where must an object sit to form a real image of identical size?', 'مرآة مقعرة نصف قطر تكورها 24 cm. أين يوضع جسم لتكوين صورة حقيقية مساوية له؟', 'At the center of curvature \\(s_o = R = 2f = 24\\,\\text{cm}\\).', 'عند مركز التكور \\(2f = 24\\,\\text{cm}\\).', [['Recall f = R/2 = 12 cm.', 'البعد البؤري 12 cm.'], ['Same size occurs at 2f.', 'تساوي الحجم عند 2f.'], ['Answer 24 cm.', 'الناتج 24 cm.']]],
      ['If an object stands 8 cm from a +12 cm lens, is the image real or virtual?', 'جسم على بعد 8 cm من عدسة بعدها +12 cm. هل الصورة حقيقية أم خيالية؟', 'Virtual, upright, and enlarged (\\(s_i = -24\\,\\text{cm}, M = +3\\)) because \\(s_o < f\\).', 'خيالية معتدلة مكبرة لأن بعد الجسم أصغر من البعد البؤري.', [['Compare so (8) < f (12).', 'قارن 8 مع 12.'], ['Solve 1/si = 1/12 - 1/8 = -1/24.', 'احسب si = -24 cm.'], ['Negative si -> virtual.', 'القيمة السالبة تعني خيالية.']]],
      ['Which wave property stays constant when light refracts from air into glass?', 'أي خاصية موجية تبقى ثابتة عند انكسار الضوء من الهواء إلى الزجاج؟', 'Frequency \\(f\\) stays unchanged (determined solely by the source), while speed and wavelength both decrease by factor \\(1/n\\).', 'يبقى التردد f ثابتاً تماماً بينما تنخفض السرعة والطول الموجي.', [['Distinguish f, v, λ.', 'ميّز بين التردد والسرعة والطول الموجي.'], ['Source sets f.', 'المصدر يحدد التردد.'], ['State frequency is constant.', 'التردد ثابت.']]],
    ],
  },
  {
    id: 'apphys2-u6',
    titleEn: 'Waves, Sound & Physical Optics',
    titleAr: 'الموجات والصوت والبصريات الموجية',
    railEn: '6. Waves & Optics (U14)',
    railAr: '6. الموجات والتداخل',
    unitBadge: 'CED Unit 14',
    weightBadge: '12–15%',
    domain: 'Unit 14 · Waves, Sound, and Physical Optics',
    introEn: 'Expanded in the 2025–2026 CED (Unit 14), this unit combines mechanical waves, string/pipe standing-wave harmonics, beats, Doppler effect, Young’s double-slit interference, diffraction gratings, polarization, and thin-film interference.',
    introAr: 'تجمع الوحدة الرابعة عشرة المحدثة الموجات الميكانيكية والموجات الموقوفة والضربات وظاهرة دوبلر وتداخل الشق المزدوج ليونغ ومحزوز الحيود والاستقطاب وتداخل الأغشية الرقيقة.',
    def: [
      'Definition · Wave Speed, Standing Harmonics & Interference',
      'تعريف · سرعة الموجة والموجات الموقوفة والتداخل',
      'Wave speed \\(v = \\lambda f\\) (string: \\(v = \\sqrt{F_T/\\mu}\\)). Open-open pipe / string: \\(f_n = n\\frac{v}{2L}\\); closed-open pipe: odd harmonics only \\(f_n = n\\frac{v}{4L}\\) (\\(n=1,3,5\\)). Double-slit maxima: \\(d\\sin\\theta = m\\lambda\\) (\\(\\Delta y \\approx \\frac{\\lambda L}{d}\\)).',
      'سرعة الموجة \\(v = \\lambda f\\)، وتوافقات الأنبوب المغلق فردية فقط، وقمم الشق المزدوج \\(d\\sin\\theta = m\\lambda\\).',
    ],
    fig1: { type: 'plot', title: 'Double-Slit Fringe Intensity I(y) = cos²(π y / Δy)', xl: [-3, 3], yl: [0, 1.1], fns: [{ expr: 'Math.pow(Math.cos(Math.PI*x), 2)', color: '#7c3aed' }], pts: [[0, 1], [1, 1], [-1, 1], [0.5, 0]] },
    fig1Cap: ['Constructive maxima occur at path difference ΔL = mλ (integers) and destructive dark fringes at (m + 1/2)λ.', 'تحدث أهداب التداخل البناء عند فرق مسار عدد صحيح من λ والهدام عند أنصاف أعداد فردية.'],
    core: [
      'Thin-film interference requires tracking BOTH phase inversions (a \\(\\lambda/2\\) phase shift occurs ONLY upon reflecting off a HIGHER-index boundary \\(n_2 > n_1\\)) AND film wavelength \\(\\lambda_{\\text{film}} = \\lambda_{\\text{air}}/n_{\\text{film}}\\).',
      'يتطلب تداخل الأغشية الرقيقة تتبع انقلاب الطور (يحدث عند الانعكاس عن معامل انكسار أعلى فقط) واستخدام الطول الموجي داخل الغشاء \\(\\lambda/n\\).',
    ],
    thm: [
      'Malus Polarization & Beat Frequency',
      'قانون مالوس للاستقطاب وتردد الضربات',
      'Unpolarized light passing an ideal polarizer drops to \\(I_1 = \\frac{1}{2}I_0\\); a second polarizer at angle \\(\\theta\\) transmits \\(I_2 = I_1\\cos^2\\theta\\). Two close frequencies produce beat frequency \\(f_{\\text{beat}} = |f_1 - f_2|\\).',
      'ينخفض الضوء غير المستقطب للنصف بعد المستقطب الأول ثم يتبع \\(\\cos^2\\theta\\) (قانون مالوس)، وتردد الضربات \\(|f_1 - f_2|\\).',
    ],
    exp: {
      canvasId: 'apphys2U6Canvas',
      titleEn: 'Interactive Young Double-Slit & Harmonics Lab',
      titleAr: 'مختبر الشق المزدوج ليونغ والتوافقات الموجية',
      ariaEn: 'Interactive double slit interference fringe spacing wavelength and slit separation lab',
      ariaAr: 'مختبر تفاعلي لتباعد أهداب التداخل في تجربة الشق المزدوج',
      capEn: 'Wavelength λ, slit spacing d, screen distance L, and bright fringe spacing Δy',
      capAr: 'الطول الموجي وتباعد الشقين ومسافة الشاشة وتباعد الأهداب Δy',
      controls: [
        { id: 'apphys2U6Lam', labelEn: 'Wavelength λ (nm)', labelAr: 'الطول الموجي λ (nm)', min: 400, max: 700, value: 550, step: 25, dispId: 'apphys2U6LamVal', dispVal: '550 nm' },
        { id: 'apphys2U6D', labelEn: 'Slit Spacing d (mm)', labelAr: 'تباعد الشقين d (mm)', min: 0.1, max: 1.0, value: 0.25, step: 0.05, dispId: 'apphys2U6DVal', dispVal: '0.25 mm' },
      ],
      readouts: [
        ['apphys2U6Dy', 'Fringe Spacing (L=2m)', 'تباعد الأهداب Δy', '4.40 mm'],
        ['apphys2U6Col', 'Spectral Color', 'اللون الطيفي', 'Green'],
        ['apphys2U6Ord', '3rd Max Position', 'موضع الهدب الثالث', '13.2 mm'],
      ],
      noteEn: 'Submerging the entire double-slit apparatus in water reduces λ by 1/n, shrinking fringe spacing Δy!',
      noteAr: 'غمر تجربة الشق المزدوج في الماء يقلل الطول الموجي بمقدار 1/n فيقترب تباعد الأهداب Δy!',
    },
    fig2: { type: 'bars', title: 'Standing-Wave Harmonic Ratios (f_n / f_1)', bars: [{ label: 'Open-Open n=1,2,3', value: 2 }, { label: 'Closed-Open n=1,3,5', value: 3 }] },
    fig2Cap: ['Closed-open pipes (one node, one antinode) resonate ONLY at odd integer multiples (f1, 3f1, 5f1).', 'ترن الأنابيب المغلقة من طرف واحد عند التوافقات الفردية فقط (f1, 3f1, 5f1).'],
    deep: [
      'Transverse waves (like electromagnetic light) can be polarized; longitudinal waves (like sound in air) CANNOT be polarized because oscillation is parallel to propagation.',
      'الموجات المستعرضة كالضوء قابلة للاستقطاب بينما الموجات الطولية كالصوت غير قابلة للاستقطاب.',
    ],
    warn: [
      'AP FRQ Pitfall · Single-Slit Minimum Formula Looks Like Double-Slit Maximum',
      'خطأ شائع · معادلة الإظلام للشق الأحادي تشبه معادلة الإضاءة للشق المزدوج',
      'Double-slit BRIGHT maxima use \\(d\\sin\\theta = m\\lambda\\), whereas single-slit DARK minima use \\(a\\sin\\theta = m\\lambda\\) (with central bright fringe TWICE as wide as side maxima)!',
      'الشق المزدوج \\(d\\sin\\theta = m\\lambda\\) يعطي أهداباً مضيئة، بينما الشق الأحادي \\(a\\sin\\theta = m\\lambda\\) يعطي أهداباً مظلمة!',
    ],
    pf: [
      'Thin-Film Destructive Condition (Anti-Reflective Coating)',
      'شرط التداخل الهدام للطلاء المضاد للانعكاس',
      'For air (1.0) → coating (1.38) → glass (1.52), BOTH boundaries invert phase (net 0 shift), so destructive interference occurs at minimum thickness \\(2t = \\frac{1}{2}\\lambda_{\\text{film}} \\Rightarrow t_{\\min} = \\frac{\\lambda_0}{4n_{\\text{film}}}\\).',
      'عند انقلاب الطور عند السطحين معاً يحدث الإلغاء الهدام عند أقل سمك \\(t_{\\min} = \\lambda_0/(4n)\\).',
    ],
    tip: [
      'Exam Strategy · Doppler Shift Direction',
      'استراتيجية · اتجاه انزياح دوبلر',
      'Source and observer moving CLOSER → observed wavelength shrinks, observed frequency RISES (higher pitch / blue shift); moving APART → frequency DROPS (red shift).',
      'الاقتراب يضغط الطول الموجي ويرفع التردد (انزياح أزرق)، والابتعاد يخفض التردد (انزياح أحمر).',
    ],
    table: [
      'Wave Interference & Diffraction Formulas',
      'قوانين التداخل والحيود والاستقطاب',
      [['Phenomenon', 'الظاهرة'], ['Equation', 'المعادلة'], ['Meaning of m', 'دلالة m']],
      [
        [['Double Slit / Grating Max', 'أهداب الشق المزدوج والمحزوز'], ['d sinθ = mλ', 'd sinθ = mλ'], ['m = 0, ±1, ±2 (bright)', 'أهداب مضيئة']],
        [['Single-Slit Minima', 'إظلام الشق الأحادي'], ['a sinθ = mλ', 'a sinθ = mλ'], ['m = ±1, ±2 (dark)', 'أهداب مظلمة']],
        [['Malus Law', 'قانون مالوس'], ['I = I0 cos²θ', 'I = I0 cos²θ'], ['θ = angle between axes', 'الزاوية بين محوري الاستقطاب']],
      ],
    ],
    cards: [
      ['String Wave Speed', 'سرعة موجة الوتر', '\\(v = \\sqrt{F_T / \\mu}\\)', '\\(v = \\sqrt{F_T / \\mu}\\)'],
      ['Double-Slit Spacing', 'تباعد أهداب يونغ', '\\(\\Delta y = \\lambda L / d\\)', '\\(\\Delta y = \\lambda L / d\\)'],
      ['Closed Pipe Harmonics', 'توافقات الأنبوب المغلق', '\\(f_n = nv/(4L)\\), \\(n = 1, 3, 5\\dots\\)', 'توافقات فردية فقط'],
      ['Beat Frequency', 'تردد الضربات', '\\(f_{\\text{beat}} = |f_1 - f_2|\\)', '\\(f_{\\text{beat}} = |f_1 - f_2|\\)'],
      ['AR Film Thickness', 'سمك الطلاء المضاد للانعكاس', '\\(t_{\\min} = \\lambda_0 / (4n_{\\text{film}})\\) (2 shifts)', '\\(t_{\\min} = \\lambda_0 / (4n)\\)'],
    ],
    worked: [
      ['Double-Slit Fringe Spacing', 'تباعد أهداب تجربة يونغ', '600 nm light illuminates slits \\(0.20\\,\\text{mm}\\) apart; screen is 2.0 m away. Find adjacent bright fringe spacing \\(\\Delta y\\).', 'ضوء 600 nm يضيء شقين بينهما 0.20 mm وشاشة على بعد 2.0 m. أوجد تباعد الأهداب.', '\\(\\Delta y = (6.0\\times 10^{-7})(2.0)/(2.0\\times 10^{-4}) = 6.0\\times 10^{-3}\\,\\text{m} = 6.0\\,\\text{mm}\\).', '\\(\\Delta y = 6.0\\,\\text{mm}\\).'],
      ['Closed-Open Organ Pipe', 'رنين أنبوب مغلق الطرف', 'A 0.50 m pipe closed at one end resonates in air (\\(v = 340\\,\\text{m/s}\\)). Find its fundamental and next resonant frequency.', 'أنبوب طوله 0.50 m مغلق من طرف واحد في هواء سرعته 340 m/s. أوجد التردد الأساسي والتالي.', '\\(f_1 = 340/(4\\times 0.50) = 170\\,\\text{Hz}\\); next harmonic is \\(n=3 \\Rightarrow f_3 = 510\\,\\text{Hz}\\).', 'التردد الأساسي 170 Hz والتوافق التالي هو الثالث 510 Hz.'],
      ['Two-Polarizer Transmission', 'نفاذ الضوء عبر مستقطبين', 'Unpolarized light (\\(I_0 = 80\\,\\text{W/m}^2\\)) passes two polarizers angled at 60° to each other. Find final intensity.', 'ضوء غير مستقطب شدته 80 يمر عبر مستقطبين بينهما 60°. أوجد الشدة النهائية.', 'First cuts in half: \\(I_1 = 40\\). Second applies Malus: \\(I_2 = 40\\cos^2(60^\\circ) = 40(0.25) = 10\\,\\text{W/m}^2\\).', 'بعد الأول 40 وبعد الثاني \\(40\\cos^2 60^\\circ = 10\\,\\text{W/m}^2\\).'],
      ['Anti-Reflective Coating Thickness', 'سمك الطلاء المضاد للانعكاس', 'Find minimum thickness of \\(n = 1.40\\) coating on \\(n = 1.50\\) glass to eliminate reflection of 560 nm light.', 'أوجد أقل سمك لطلاء n=1.40 على زجاج n=1.50 لمنع انعكاس ضوء 560 nm.', 'Both interfaces shift by \\(\\lambda/2\\), so \\(t = \\lambda_0/(4n) = 560/(4\\times 1.40) = 100\\,\\text{nm}\\).', '\\(t = 560/(4\\times 1.40) = 100\\,\\text{nm}\\).'],
    ],
    practice: [
      ['Two tuning forks (440 Hz and 446 Hz) sound simultaneously. What beat frequency is heard?', 'تُقرع شوكتان رنانتان 440 Hz و446 Hz معاً. ما تردد الضربات المسموع؟', '\\(f_{\\text{beat}} = |446 - 440| = 6\\,\\text{Hz}\\).', '\\(f_{\\text{beat}} = 6\\,\\text{Hz}\\).', [['Subtract the two frequencies.', 'اطرح الترددين.'], ['Take absolute value.', 'خذ القيمة المطلقة.'], ['Result 6 Hz.', 'الناتج 6 Hz.']]],
      ['How does quadrupling tension on a guitar string change its fundamental frequency?', 'كيف يؤثر مضاعفة شد وتر جيتار 4 مرات في تردده الأساسي؟', 'Since \\(v = \\sqrt{F_T/\\mu}\\), wave speed and fundamental frequency both DOUBLE.', 'تتضاعف سرعة الموجة والتردد الأساسي مرتين.', [['Recall v ∝ sqrt(FT).', 'تذكر التناسب مع جذر الشد.'], ['Take sqrt(4) = 2.', 'جذر 4 يساوي 2.'], ['Frequency doubles.', 'يتضاعف التردد.']]],
      ['Why can sound waves NOT be polarized?', 'لماذا لا يمكن استقطاب الموجات الصوتية في الهواء؟', 'Sound in air is a longitudinal wave whose oscillations lie strictly parallel to the direction of propagation.', 'لأن الصوت في الهواء موجة طولية تهتز جزيئاتها موازية لاتجاه الانتشار.', [['Identify sound as longitudinal.', 'حدد الصوت كموجة طولية.'], ['Polarization needs transverse plane.', 'الاستقطاب يتطلب موجة مستعرضة.'], ['Conclude unpolarizable.', 'لا يستقطب.']]],
      ['In Young’s double-slit experiment, how does switching from blue to red light affect fringe spacing?', 'في تجربة الشق المزدوج كيف يؤثر استبدال الضوء الأزرق بالأحمر على تباعد الأهداب؟', 'Red light has a longer wavelength \\(\\lambda\\), so fringe spacing \\(\\Delta y = \\lambda L/d\\) INCREASES.', 'الطول الموجي للأحمر أكبر فتتسع المسافة بين الأهداب.', [['Compare λ_red > λ_blue.', 'قارن طولي الموجة.'], ['Use Δy ∝ λ.', 'استخدم التناسب الطردي.'], ['Spacing increases.', 'يزداد التباعد.']]],
      ['Two speakers emit 1.0 m wavelength sound in phase; a listener sits 5.0 m from one and 6.5 m from the other. Constructive or destructive?', 'سماعتان تبثان موجات طولها 1.0 m بطور متفق؛ مستمع على بعد 5.0 m و6.5 m. هل التداخل بناء أم هدام؟', 'Path difference \\(\\Delta L = 1.5\\,\\text{m} = 1.5\\lambda\\) (half-integer) → DESTRUCTIVE interference.', 'فرق المسار 1.5 طول موجي (نصف عدد فردي) لذا التداخل هدام.', [['Subtract distances: 1.5 m.', 'اطرح المسافتين: 1.5 m.'], ['Divide by λ = 1.0 m -> 1.5.', 'اقسم على λ.'], ['Half-integer = destructive.', 'نصف صحيح = هدام.']]],
    ],
  },
  {
    id: 'apphys2-u7',
    titleEn: 'Modern Physics: Quantum & Nuclear',
    titleAr: 'الفيزياء الحديثة: الكم والنووية',
    railEn: '7. Modern Physics (U15)',
    railAr: '7. الفيزياء الحديثة',
    unitBadge: 'CED Unit 15',
    weightBadge: '12–15%',
    domain: 'Unit 15 · Modern Physics',
    introEn: 'CED Unit 15 covers Planck-Einstein photons, the photoelectric effect (\\(K_{\\max} = hf - \\phi\\)), Compton scattering, de Broglie matter waves, discrete atomic emission/absorption spectra, mass-energy equivalence \\(E=mc^2\\), radioactive decay, and fission/fusion.',
    introAr: 'تغطي الوحدة الخامسة عشرة فوتونات بلانك-أينشتاين والظاهرة الكهروضوئية وتشتت كومبتون وموجات دي برولي والأطياف الذرية وتكافؤ الكتلة والطاقة والانحلال النووي والانشطار والاندماج.',
    def: [
      'Definition · Photoelectric Effect, de Broglie & Mass Defect',
      'تعريف · الظاهرة الكهروضوئية وموجات دي برولي ونقص الكتلة',
      'Photon energy \\(E = hf = hc/\\lambda\\) (\\(hc = 1240\\,\\text{eV}\\cdot\\text{nm}\\)). Photoelectric max KE: \\(K_{\\max} = hf - \\phi = e V_{\\text{stop}}\\). Matter wave: \\(\\lambda = h/p = h/(mv)\\). Nuclear energy: \\(E = \\Delta m c^2\\).',
      'طاقة الفوتون \\(E = hc/\\lambda\\)، والطاقة الحركية العظمى للإلكترونات \\(K_{\\max} = hf - \\phi = eV_{\\text{stop}}\\)، وطول موجة دي برولي \\(\\lambda = h/p\\).',
    ],
    fig1: { type: 'plot', title: 'Photoelectric K_max (eV) vs Frequency f (x10^15 Hz): Slope = h', xl: [0.4, 2.0], yl: [0, 6], fns: [{ expr: 'Math.max(0, 4.14*(x - 0.6))', color: '#7c3aed' }], pts: [[0.6, 0], [1.6, 4.14]] },
    fig1Cap: ['All metals yield the exact same slope (Planck’s constant h); x-intercept is threshold frequency f0 = φ/h and y-intercept is -φ.', 'تعطي جميع الفلزات نفس الميل (ثابت بلانك h)، والمقطع السيني هو تردد العتبة f0.'],
    core: [
      'Above threshold frequency \\(f_0\\), raising light INTENSITY increases the NUMBER of emitted photoelectrons (photocurrent) WITHOUT changing \\(K_{\\max}\\) or stopping potential \\(V_{\\text{stop}}\\); only raising FREQUENCY increases \\(K_{\\max}\\).',
      'فوق تردد العتبة يؤدي رفع شدة الضوء لزيادة عدد الإلكترونات (التيار) دون تغيير طاقتها العظمى؛ فقط رفع التردد يزيد الطاقة العظمى وجهد الإيقاف.',
    ],
    thm: [
      'Nuclear Conservation Laws & Radioactive Half-Life',
      'قوانين الحفظ النووية وعمر النصف الإشعاعي',
      'Every nuclear reaction strictly conserves nucleon number \\(A\\) (top), electric charge \\(Z\\) (bottom), momentum, and total mass-energy. Remaining nuclei obey \\(N(t) = N_0 (1/2)^{t/T_{1/2}}\\).',
      'تحفظ التفاعلات النووية العدد الكتلي A والعدد الذري Z والزخم والطاقة الكلية، ويتناقص النشاط الإشعاعي وفق \\(N_0 (1/2)^{t/T_{1/2}}\\).',
    ],
    exp: {
      canvasId: 'apphys2U7Canvas',
      titleEn: 'Interactive Photoelectric Effect & Stopping Potential Lab',
      titleAr: 'مختبر الظاهرة الكهروضوئية وجهد الإيقاف',
      ariaEn: 'Interactive AP Physics 2 photoelectric effect wavelength work function and stopping voltage simulator',
      ariaAr: 'محاكي تفاعلي للظاهرة الكهروضوئية ودالة الشغل وجهد الإيقاف',
      capEn: 'Incident wavelength λ, metal work function φ, photon energy, K_max, and V_stop',
      capAr: 'الطول الموجي الساقط ودالة الشغل وطاقة الفوتون والطاقة العظمى وجهد الإيقاف',
      controls: [
        { id: 'apphys2U7Lam', labelEn: 'Wavelength λ (nm)', labelAr: 'الطول الموجي (nm)', min: 150, max: 650, value: 310, step: 10, dispId: 'apphys2U7LamVal', dispVal: '310 nm' },
        { id: 'apphys2U7Phi', labelEn: 'Work Function φ (eV)', labelAr: 'دالة الشغل φ (eV)', min: 1.5, max: 5.0, value: 2.3, step: 0.1, dispId: 'apphys2U7PhiVal', dispVal: '2.3 eV' },
      ],
      readouts: [
        ['apphys2U7Eph', 'Photon Energy (eV)', 'طاقة الفوتون', '4.00 eV'],
        ['apphys2U7Kmax', 'Max KE (eV)', 'الطاقة الحركية العظمى', '1.70 eV'],
        ['apphys2U7Vstop', 'Stopping Potential', 'جهد الإيقاف', '1.70 V'],
      ],
      noteEn: 'Fast AP shortcut: E(eV) = 1240 / λ(nm)! If E < φ, ZERO electrons escape regardless of laser intensity.',
      noteAr: 'اختصار AP السريع: \\(E(\\text{eV}) = 1240/\\lambda(\\text{nm})\\)! وإذا كانت أقل من دالة الشغل لا ينبعث أي إلكترون مهما زادت الشدة.',
    },
    fig2: { type: 'bars', title: 'Hydrogen Energy Levels Magnitude |E_n| = 13.6 / n² (eV)', bars: [{ label: 'n=1 (13.6)', value: 13.6 }, { label: 'n=2 (3.40)', value: 3.4 }, { label: 'n=3 (1.51)', value: 1.51 }, { label: 'n=4 (0.85)', value: 0.85 }] },
    fig2Cap: ['Electrons emit a photon of exact energy ΔE = E_high - E_low when dropping between discrete energy levels.', 'تُطلق الذرة فوتوناً بطاقة مساوية تماماً لفرق المستويين عند هبوط الإلكترون.'],
    deep: [
      'Compton scattering proves photons carry momentum \\(p = h/\\lambda\\): when an X-ray photon bounces off an electron, the electron gains KE so the scattered photon loses energy and emerges with a LONGER wavelength.',
      'يثبت تشتت كومبتون أن للفوتون زخماً \\(h/\\lambda\\)، فعند تصادمه بإلكترون يفقد طاقة ويخرج بطول موجي أطول.',
    ],
    warn: [
      'AP FRQ Pitfall · Higher Binding Energy Means LESS Mass (Mass Defect)',
      'خطأ شائع · طاقة الربط الأكبر تعني كتلة أصغر (نقص الكتلة)',
      'A bound nucleus ALWAYS has LESS mass than the sum of its separated protons and neutrons! Both fusion (light nuclei → Fe) and fission (heavy nuclei → Fe) move toward higher binding energy per nucleon, converting lost mass into kinetic/gamma energy.',
      'كتلة النواة المتماسكة أقل دائماً من مجموع كتل نيوكليوناتها المنفصلة؛ والانشطار والاندماج يحولان نقص الكتلة إلى طاقة.',
    ],
    pf: [
      'Number of Distinct Emission Lines From Level n',
      'عدد خطوط الانبعاث الممكنة من المستوى n',
      'An ensemble of atoms excited to level \\(n\\) can cascade through \\(\\frac{n(n-1)}{2}\\) distinct downward transitions (e.g., from \\(n = 4\\): 6 distinct spectral lines).',
      'من المستوى n يمكن صدور \\(n(n-1)/2\\) خطاً طيفياً مميزاً (مثلاً 6 خطوط من المستوى الرابع).',
    ],
    tip: [
      'Exam Strategy · Nuclear Decay Modes Table',
      'استراتيجية · جدول أنماط الانحلال النووي',
      'Alpha (\\(^4_2\\text{He}\\)): \\(A-4, Z-2\\); Beta-minus (\\(^0_{-1}e\\)): \\(A\\) same, \\(Z+1\\); Beta-plus (\\(^0_{+1}e\\)): \\(A\\) same, \\(Z-1\\); Gamma (\\(^0_0\\gamma\\)): \\(A, Z\\) unchanged.',
      'ألفا ينقص A بـ 4 وZ بـ 2؛ بيتا السالبة ترفع Z بـ 1؛ بيتا الموجبة تنقص Z بـ 1؛ جاما لا تغير A أو Z.',
    ],
    table: [
      'Key Modern Physics Relations',
      'العلاقات الأساسية في الفيزياء الحديثة',
      [['Phenomenon', 'الظاهرة'], ['Formula', 'المعادلة'], ['Core Evidence', 'الدليل الفيزيائي']],
      [
        [['Photoelectric Effect', 'الظاهرة الكهروضوئية'], ['K_max = hf - φ', 'K_max = hf - φ'], ['Particle nature of light (photons)', 'الطبيعة الجسيمية للضوء']],
        [['de Broglie Diffraction', 'حيود دي برولي'], ['λ = h / (mv)', 'λ = h / (mv)'], ['Wave nature of electrons/matter', 'الطبيعة الموجية للمادة']],
        [['Mass-Energy', 'الكتلة والطاقة'], ['ΔE = Δm c²', 'ΔE = Δm c²'], ['Nuclear binding & fission/fusion', 'طاقة الربط النووي']],
      ],
    ],
    cards: [
      ['Photon Shortcut', 'اختصار طاقة الفوتون', '\\(E(\\text{eV}) = 1240 / \\lambda(\\text{nm})\\)', '\\(E(\\text{eV}) = 1240 / \\lambda(\\text{nm})\\)'],
      ['Photoelectric Law', 'معادلة أينشتاين الكهروضوئية', '\\(K_{\\max} = hf - \\phi = eV_{\\text{stop}}\\)', '\\(K_{\\max} = hf - \\phi\\)'],
      ['de Broglie Wave', 'طول موجة دي برولي', '\\(\\lambda = h / p = h / (mv)\\)', '\\(\\lambda = h / p\\)'],
      ['Compton Momentum', 'زخم الفوتون', '\\(p = E/c = h/\\lambda\\)', '\\(p = h/\\lambda\\)'],
      ['Radioactive Decay', 'التناقص الإشعاعي', '\\(N = N_0 (1/2)^{t/T_{1/2}}\\)', '\\(N = N_0 (1/2)^{t/T_{1/2}}\\)'],
    ],
    worked: [
      ['Photoelectric Stopping Potential', 'حساب جهد الإيقاف الكهروضوئي', 'Light of \\(\\lambda = 248\\,\\text{nm}\\) strikes a metal with work function \\(\\phi = 3.2\\,\\text{eV}\\). Find \\(K_{\\max}\\) and \\(V_{\\text{stop}}\\).', 'ضوء 248 nm يسقط على فلز دالة شغله 3.2 eV. أوجد الطاقة العظمى وجهد الإيقاف.', '\\(E = 1240/248 = 5.0\\,\\text{eV} \\Rightarrow K_{\\max} = 5.0 - 3.2 = 1.8\\,\\text{eV} \\Rightarrow V_{\\text{stop}} = 1.8\\,\\text{V}\\).', 'طاقة الفوتون 5.0 eV فتكون الطاقة العظمى 1.8 eV وجهد الإيقاف 1.8 V.'],
      ['Atomic Transition Wavelength', 'طول موجة الانتقال الذري', 'An electron drops from \\(-1.51\\,\\text{eV}\\) to \\(-3.40\\,\\text{eV}\\). Find the emitted photon’s wavelength.', 'هبط إلكترون من -1.51 إلى -3.40 eV. أوجد طول موجة الفوتون المنبعث.', '\\(\\Delta E = 1.89\\,\\text{eV} \\Rightarrow \\lambda = 1240/1.89 = 656\\,\\text{nm}\\) (red Balmer-alpha line).', '\\(\\Delta E = 1.89\\,\\text{eV}\\) والطول الموجي 656 nm (الخط الأحمر).'],
      ['Beta-Minus Nuclear Equation', 'معادلة انحلال بيتا السالبة', 'Complete the decay \\(^{14}_{6}\\text{C} \\to {^A_Z\\text{X}} + {^0_{-1}e} + \\bar{\\nu}_e\\).', 'أكمل معادلة انحلال الكربون-14 بإطلاق جسيم بيتا سالب.', 'Conserving \\(A=14\\) and \\(Z = 6 - (-1) = 7\\) yields Nitrogen-14 (\\(^{14}_{7}\\text{N}\\)).', 'بحفظ A=14 وZ=7 ينتج النيتروجين \\(^{14}_{7}\\text{N}\\).'],
      ['de Broglie Wavelength Comparison', 'مقارنة موجة دي برولي', 'An electron and proton move at the same speed \\(v\\). Which has the longer de Broglie wavelength?', 'إلكترون وبروتون يتحركان بنفس السرعة. أيهما أطول موجة دي برولي؟', 'The electron—since \\(\\lambda = h/(mv)\\) is inversely proportional to mass, and the electron is ~1836× lighter.', 'الإلكترون لأن طول موجة دي برولي يتناسب عكسياً مع الكتلة.'],
    ],
    practice: [
      ['Calculate the energy (in eV) of a 400 nm violet photon.', 'احسب طاقة فوتون بنفسجي طوله الموجي 400 nm بوحدة eV.', '\\(E = 1240 / 400 = 3.10\\,\\text{eV}\\).', '\\(E = 1240/400 = 3.10\\,\\text{eV}\\).', [['Use E(eV) = 1240 / λ(nm).', 'استخدم 1240/λ.'], ['Divide 1240 by 400.', 'اقسم 1240 على 400.'], ['Result 3.10 eV.', 'الناتج 3.10 eV.']]],
      ['In a photoelectric experiment above threshold, doubling light intensity affects \\(K_{\\max}\\) and photocurrent how?', 'في تجربة كهروضوئية فوق العتبة، كيف يؤثر مضاعفة شدة الضوء في الطاقة العظمى والتيار؟', '\\(K_{\\max}\\) stays UNCHANGED (photon energy \\(hf\\) is unchanged), while photocurrent DOUBLES (twice as many photons/sec).', 'تبقى الطاقة العظمى ثابتة بينما يتضاعف التيار الكهروضوئي.', [['Intensity = photon rate.', 'الشدة تمثل عدد الفوتونات.'], ['Frequency sets Kmax.', 'التردد يحدد الطاقة العظمى.'], ['Current doubles, Kmax same.', 'يتضاعف التيار وتثبت الطاقة.']]],
      ['\\(^{238}_{92}\\text{U}\\) emits an alpha particle. Identify the daughter nucleus.', 'يطلق اليورانيوم-238 جسيم ألفا. حدد النواة الوليدة.', '\\(A = 238 - 4 = 234\\), \\(Z = 92 - 2 = 90\\) → Thorium-234 (\\(^{234}_{90}\\text{Th}\\)).', 'تنقص الكتلة 4 والعدد الذري 2 لينتج الثوريوم \\(^{234}_{90}\\text{Th}\\).', [['Subtract 4 from A.', 'اطرح 4 من A.'], ['Subtract 2 from Z.', 'اطرح 2 من Z.'], ['Obtain 234-90 Th.', 'الناتج Th-234.']]],
      ['A radioactive sample has half-life 4 days. What fraction remains after 16 days?', 'عينة مشعة عمر نصفها 4 أيام. ما الكسر المتبقي بعد 16 يوماً؟', '16 days = 4 half-lives → \\((1/2)^4 = 1/16\\) (6.25%).', '4 أعمار نصف فيتبقى \\((1/2)^4 = 1/16\\).', [['Divide 16 by 4 = 4 half-lives.', 'احسب عدد أعمار النصف: 4.'], ['Raise 1/2 to 4th power.', 'ارفع 1/2 للأس 4.'], ['Result 1/16.', 'الناتج 1/16.']]],
      ['Why does an atom only absorb photons matching exact energy-level gaps?', 'لماذا تمتص الذرة فقط فوتونات تطابق تماماً فروق مستويات الطاقة؟', 'Bound electron energies are quantized; an electron can only transition to an allowed discrete state by absorbing a single photon with \\(E_{\\text{photon}} = \\Delta E\\).', 'لأن مستويات الطاقة مكمّاة فلا ينتقل الإلكترون إلا بامتصاص فوتون طاقته تطابق فرق المستويين بدقة.', [['Recall quantized energy states.', 'تذكر تكميم المستويات.'], ['Energy must be conserved exactly.', 'يجب حفظ الطاقة تماماً.'], ['Non-matching photons pass unabsorbed.', 'تمر الفوتونات المخالفة دون امتصاص.']]],
    ],
  },
  {
    id: 'apphys2-u8',
    titleEn: 'Experimental Design, Linearization & AP Lab FRQs',
    titleAr: 'التصميم التجريبي والتحويل الخطي والأسئلة المقالية',
    railEn: '8. AP Lab & FRQ',
    railAr: '8. المختبر والأسئلة المقالية',
    unitBadge: 'AP Science Practices',
    weightBadge: 'FRQ Mastery',
    domain: 'Unit 8 · Experimental Design and AP Lab Synthesis',
    introEn: 'Dedicated to the 4 unified College Board AP Physics 2 Section II FRQ archetypes (Mathematical Routines, Translation Between Representations, Experimental Design & Analysis, and Qualitative/Quantitative Translation), mastering graph linearization, slope uncertainty, and systematic error.',
    introAr: 'مخصص لأصناف الأسئلة المقالية الأربعة الموحدة في AP Physics 2، مع إتقان التصميم التجريبي والتحويل الخطي للبيانات وحساب عدم اليقين وتحديد الأخطاء المنهجية.',
    def: [
      'Definition · Graph Linearization & Best-Fit Line Rules',
      'تعريف · التحويل الخطي وقواعد خط التوفيق الأفضل',
      'Rewrite nonlinear physics laws in slope-intercept form \\(y = mx + b\\) so the target constant appears cleanly in slope \\(m\\). Compute slope ONLY from two widely spaced points ON the drawn best-fit line—NEVER from raw scattered data points!',
      'أعد كتابة القانون بصيغة \\(y = mx + b\\) لاستخراج الثابت من الميل، واحسب الميل دائماً من نقطتين متباعدتين على خط التوفيق وليس من نقاط البيانات الخام.',
    ],
    fig1: { type: 'plot', title: 'Linearized Snell Plot: sin(θ1) vs sin(θ2) (Slope = n2 = 1.50)', xl: [0, 0.7], yl: [0, 1.0], fns: [{ expr: '1.5*x', color: '#059669' }], pts: [[0.1, 0.16], [0.25, 0.37], [0.4, 0.61], [0.55, 0.82]] },
    fig1Cap: ['Plotting sin(θ1) against sin(θ2) transforms Snell’s Law into a straight line through the origin with slope n2/n1.', 'رسم sin(θ1) مقابل sin(θ2) يحول قانون سنل إلى خط مستقيم ميله n2/n1.'],
    core: [
      'Every AP Experimental Design FRQ earns full marks by specifying: (1) quantity measured & instrument (e.g., ammeter, vernier caliper, protractor), (2) control variables held constant, (3) multiple trials to reduce random uncertainty, and (4) exact linearized axes + algebraic mapping from slope to target constant.',
      'لتحقيق الدرجة الكاملة في سؤال التصميم التجريبي حدد: الأداة والكمية المقاسة، المتغيرات المثبّتة، تكرار المحاولات لتقليل الخطأ العشوائي، ومحاور الرسم الخطي وعلاقة الميل بالثابت.',
    ],
    thm: [
      'Random vs Systematic Uncertainty',
      'عدم اليقين العشوائي مقابل الخطأ المنهجي',
      'Multiple trials + averaging reduce RANDOM scatter (precision), whereas calibration zero-offset or parasitic wire resistance produces a SYSTEMATIC shift (accuracy) that averaging cannot eliminate.',
      'يقلل التكرار والمتوسط الأخطاء العشوائية، بينما يسبب خطأ المعايرة أو مقاومة الأسلاك انحيازاً منهجياً لا يزول بالتكرار.',
    ],
    exp: {
      canvasId: 'apphys2U8Canvas',
      titleEn: 'Interactive AP Physics Linearization & Slope Lab',
      titleAr: 'مختبر التحويل الخطي وحساب الميل التفاعلي',
      ariaEn: 'Interactive AP Physics experimental linearization and percent error lab',
      ariaAr: 'مختبر تفاعلي للتحويل الخطي للبيانات وحساب نسبة الخطأ',
      capEn: 'Target law, linearized y-axis, x-axis, best-fit slope, and extracted physical constant',
      capAr: 'القانون الفيزيائي والمحاور الخطية وميل الخط والثابت المستخرج',
      controls: [
        { id: 'apphys2U8Law', labelEn: 'Lab Law (1=Snell, 2=Lens, 3=Photoel)', labelAr: 'تجربة (1-3)', min: 1, max: 3, value: 1, step: 1, dispId: 'apphys2U8LawVal', dispVal: '1: Snell Law' },
        { id: 'apphys2U8Noise', labelEn: 'Random Scatter (%)', labelAr: 'التشتت العشوائي (%)', min: 0, max: 10, value: 3, step: 1, dispId: 'apphys2U8NoiseVal', dispVal: '3%' },
      ],
      readouts: [
        ['apphys2U8Axes', 'Linear Axes', 'المحاور الخطية', 'sin(θ1) vs sin(θ2)'],
        ['apphys2U8Slope', 'Best-Fit Slope', 'ميل الخط الأفضل', '1.50'],
        ['apphys2U8Const', 'Extracted Constant', 'الثابت المستخرج', 'n_glass = 1.50'],
      ],
      noteEn: 'Practice mapping all major AP Physics 2 laws onto straight lines so Experimental Design FRQs become automatic 10/10 scores.',
      noteAr: 'تدرّب على تحويل كل قوانين فيزياء AP 2 إلى خطوط مستقيمة لضمان العلامة الكاملة في سؤال التصميم التجريبي.',
    },
    fig2: { type: 'table', headers: ['Physics 2 Law', 'Plot y vs x', 'Slope Meaning', 'Intercept Meaning'], rows: [['V = ε - I r', 'V vs I', '-r (internal R)', 'ε (battery EMF)'], ['1/si = -1/so + 1/f', '1/si vs 1/so', '-1', '1/f'], ['Kmax = hf - φ', 'Kmax vs f', 'h (Planck)', '-φ (work function)'], ['Δy = (λL)/d', 'Δy vs L', 'λ / d', '0']] },
    fig2Cap: ['Master linearization table covering the four highest-frequency AP Physics 2 experimental FRQ graphs.', 'جدول التحويل الخطي لأكثر أربع تجارب تكراراً في الأسئلة المقالية لفيزياء AP 2.'],
    deep: [
      'In Qualitative/Quantitative Translation (QQT) FRQs, verify your algebraic equation matches extreme limits (e.g., as \\(R \\to \\infty\\) or \\(d \\to 0\\)) and confirm functional dependence agrees with your written physical explanation.',
      'في أسئلة التوافق الكمي والنوعي تحقق من تطابق معادلتك الجبرية عند الحدود القصوى مع تفسيرك الفيزيائي اللفظي.',
    ],
    warn: [
      'AP FRQ Pitfall · Never Say "Human Error"',
      'خطأ شائع · لا تكتب أبداً «خطأ بشري» في تحليل التجربة',
      'AP Physics rubrics award ZERO points for blaming "human error." Always specify a concrete physical mechanism (e.g., non-negligible ammeter resistance, ambient room light, or heat loss through insulation).',
      'لا تُمنح أي درجة لعبارة «خطأ بشري»؛ حدد دائماً سبباً فيزيائياً ملموساً مثل مقاومة الأسلاك أو فقد الحرارة.',
    ],
    pf: [
      'Percent Error vs Percent Difference',
      'النسبة المئوية للخطأ مقابل النسبة المئوية للفرق',
      'Use \\(\\%\\text{Error} = \\frac{|\\text{Exp} - \\text{Accepted}|}{\\text{Accepted}}\\times 100\\%\\) when an accepted literature constant exists (like \\(h\\) or \\(n_{\\text{water}}\\)).',
      'تُحسب نسبة الخطأ بطرح القيمة المقبولة من التجريبية مقسومة على المقبولة مضروبة في 100%.',
    ],
    tip: [
      'Exam Strategy · Check Units & Limiting Cases on Every Symbolic FRQ',
      'استراتيجية · فحص الوحدات والحدود القصوى في كل اشتقاق رمزي',
      'After deriving a symbolic formula like \\(I = BLv/(R + r)\\), test dimensions (\\(\\text{T}\\cdot\\text{m}\\cdot\\text{m/s}/\\Omega = \\text{A}\\)) and check \\(v = 0 \\Rightarrow I = 0\\).',
      'تحقق دائماً من اتساق الوحدات والحدود القصوى مثل انعدام التيار عند توقف الحركة.',
    ],
    table: [
      'The 4 Unified AP Physics Section II FRQ Archetypes',
      'أصناف الأسئلة المقالية الأربعة الموحدة في AP Physics',
      [['FRQ Type', 'نوع السؤال'], ['Time / Marks', 'الوقت / الدرجة'], ['Core Skill Tested', 'المهارة المختبرة']],
      [
        [['1. Mathematical Routines (MR)', 'الإجراءات الرياضية'], ['~20–25 min · 10 pts', '10 درجات'], ['Multi-step symbolic & numeric derivation', 'اشتقاق رمزي وعددي']],
        [['2. Translation Between Representations (TBR)', 'الترجمة بين التمثيلات'], ['~25–30 min · 12 pts', '12 درجة'], ['Linking diagrams, graphs, equations & prose', 'ربط الرسوم والمعادلات والشرح']],
        [['3. Experimental Design & Analysis (LAB)', 'التصميم التجريبي'], ['~25–30 min · 10 pts', '10 درجات'], ['Procedure, controls, linearization & error', 'الإجراءات والتحويل الخطي والخطأ']],
        [['4. Qualitative/Quantitative Translation (QQT)', 'الترجمة النوعية والكمية'], ['~20–25 min · 8 pts', '8 درجات'], ['Limiting-case reasoning & paragraph argument', 'الاستدلال الحدّي والفقرة التحليلية']],
      ],
    ],
    cards: [
      ['Best-Fit Slope Rule', 'قاعدة ميل الخط الأفضل', 'Pick 2 distant points ON the line, NOT raw data points', 'اختر نقطتين متباعدتين على الخط وليس البيانات الخام'],
      ['Ohmic Terminal Plot', 'رسم الجهد الطرفي', 'V vs I → slope = -r, y-intercept = ε', 'الميل -r والمقطع الصادي ε'],
      ['Lens Linearization', 'التحويل الخطي للعدسة', '1/si vs 1/so → intercept = 1/f', 'المقطع يساوي 1/f'],
      ['Photoelectric Plot', 'رسم الظاهرة الكهروضوئية', 'eV_stop vs f → slope = h, y-int = -φ', 'الميل ثابت بلانك h والمقطع -φ'],
      ['B-Field Linearization', 'التحويل الخطي لمجال السلك', 'B vs 1/r → slope = μ0 I / (2π)', 'الميل μ0 I / (2π)'],
    ],
    worked: [
      ['Linearizing Resistivity Data', 'التحويل الخطي لبيانات المقاومية', 'A student measures resistance \\(R\\) of wires of equal length \\(L = 2.0\\,\\text{m}\\) and varying cross-sectional area \\(A\\). What should be plotted to get a straight line whose slope yields \\(\\rho\\)?', 'قاس طالب مقاومة أسلاك بطول ثابت 2.0 m ومساحات مقطع مختلفة. ماذا يرسم للحصول على خط مستقيم لاستخراج المقاومية؟', 'Plot \\(R\\) on the y-axis vs \\(1/A\\) on the x-axis. Since \\(R = (\\rho L)(1/A)\\), slope \\(m = \\rho L\\), so \\(\\rho = \\text{slope} / L\\).', 'نرسم R مقابل \\(1/A\\) فيكون الميل \\(\\rho L\\) ومنه \\(\\rho = \\text{slope}/L\\).'],
      ['Extracting Internal Resistance From Line', 'استخراج المقاومة الداخلية من الخط', 'A best-fit line of battery terminal voltage \\(V\\) vs \\(I\\) passes through (0.5 A, 8.5 V) and (2.5 A, 6.5 V). Find \\(r\\) and \\(\\mathcal{E}\\).', 'يمر خط التوفيق بين V وI بالنقطتين (0.5, 8.5) و(2.5, 6.5). أوجد r وε.', 'Slope \\(= (6.5 - 8.5)/(2.5 - 0.5) = -1.0\\,\\Omega \\Rightarrow r = 1.0\\,\\Omega\\); \\(\\mathcal{E} = 8.5 + 1.0(0.5) = 9.0\\,\\text{V}\\).', 'الميل \\(-1.0\\,\\Omega\\) لذا \\(r = 1.0\\,\\Omega\\) و\\(\\mathcal{E} = 9.0\\,\\text{V}\\).'],
      ['Systematic Error From Unzeroed Caliper', 'خطأ منهجي من ميكرومتر غير مصفّر', 'If an optical bench meterstick has its zero shifted by +2 cm (reading 2 cm too large for \\(s_o\\) and \\(s_i\\)), how does calculated \\(f\\) shift?', 'إذا قرأت مسطرة البصريات زيادة ثابتة 2 cm في بعدي الجسم والصورة فكيف يتأثر البعد البؤري المحسوب؟', 'Overestimating both \\(s_o\\) and \\(s_i\\) makes \\(1/s_o + 1/s_i\\) smaller, systematically OVERESTIMATING focal length \\(f\\).', 'تضخيم البعدين يقلل مجموع مقلوبيهما فيعطي بعداً بؤرياً محسوباً أكبر من الحقيقي.'],
      ['Linearizing RC Discharge', 'التحويل الخطي لتفريغ مكثف RC', 'How do you linearize exponential capacitor discharge \\(V(t) = V_0 e^{-t/(RC)}\\) to extract capacitance \\(C\\)?', 'كيف تحوّل تفريغ المكثف الأسي إلى خط مستقيم لاستخراج السعة C؟', 'Take natural log: \\(\\ln V = -\\frac{1}{RC}t + \\ln V_0\\). Plot \\(\\ln V\\) vs \\(t\\); then \\(C = -1/(R \\cdot \\text{slope})\\).', 'نرسم \\(\\ln V\\) مقابل الزمن t فيكون الميل \\(-1/(RC)\\) ومنه نحسب السعة C.'],
    ],
    practice: [
      ['What axes linearize Coulomb’s Law \\(F = kq^2/r^2\\) to determine \\(q\\)?', 'ما المحاور التي تحول قانون كولوم إلى خط مستقيم لإيجاد الشحنة q؟', 'Plot \\(F\\) vs \\(1/r^2\\); the slope equals \\(kq^2\\), so \\(q = \\sqrt{\\text{slope}/k}\\).', 'نرسم F مقابل \\(1/r^2\\) فيكون الميل \\(kq^2\\) ومنه نحسب q.', [['Identify inverse-square variable 1/r^2.', 'حدد المتغير 1/r^2.'], ['Match slope = kq^2.', 'الميل يساوي kq^2.'], ['Solve q = sqrt(slope/k).', 'احسب q.']]],
      ['In a photoelectric lab, what physical constant equals the slope of \\(K_{\\max}\\) vs \\(f\\)?', 'في مختبر الظاهرة الكهروضوئية ما الثابت الذي يساوي ميل \\(K_{\\max}\\) مقابل التردد؟', 'Planck’s constant \\(h = 6.63\\times 10^{-34}\\,\\text{J}\\cdot\\text{s} = 4.14\\times 10^{-15}\\,\\text{eV}\\cdot\\text{s}\\).', 'ثابت بلانك h.', [['Write Kmax = hf - φ.', 'اكتب المعادلة.'], ['Compare with y = mx + b.', 'قارن مع y=mx+b.'], ['Slope m = h.', 'الميل هو h.']]],
      ['Why must multiple trials be averaged for each independent-variable setting?', 'لماذا يجب تكرار القياسات وحساب المتوسط لكل قيمة للمتغير المستقل؟', 'Averaging multiple independent trials reduces the impact of random measurement fluctuations and improves precision.', 'لتقليل تأثير التقلبات العشوائية وتحسين دقة القياس.', [['Distinguish random vs systematic.', 'ميّز العشوائي عن المنهجي.'], ['Averaging shrinks random spread.', 'المتوسط يقلل التشتت العشوائي.'], ['Improves precision.', 'يرفع الدقة.']]],
      ['A student measures \\(n_{\\text{water}} = 1.29\\) vs accepted \\(1.33\\). Compute percent error.', 'قاس طالب معامل انكسار الماء 1.29 مقابل المقبول 1.33. احسب نسبة الخطأ.', '\\(|1.29 - 1.33|/1.33 \\times 100\\% = 3.0\\%\\).', 'نسبة الخطأ 3.0%.', [['Find |1.29 - 1.33| = 0.04.', 'احسب الفرق 0.04.'], ['Divide by 1.33.', 'اقسم على 1.33.'], ['Multiply by 100% -> 3.0%.', 'الناتج 3.0%.']]],
      ['Why is a voltmeter connected in parallel rather than series when measuring bulb voltage?', 'لماذا يوصل الفولتميتر على التوازي وليس على التوالي لقياس جهد مصباح؟', 'Elements in parallel share identical potential difference, and the voltmeter’s huge resistance draws negligible current so it does not disturb the circuit.', 'لأن العناصر المتوازية تشترك في فرق الجهد ولأن مقاومته الهائلة لا تسحب تياراً يذكر.', [['Parallel = same ΔV.', 'التوازي يعطي نفس فرق الجهد.'], ['High R avoids loading circuit.', 'المقاومة العالية تمنع سحب تيار.'], ['Leaves bulb current intact.', 'لا تؤثر في الدائرة.']]],
    ],
  },
];

// Generate 50 unique, rich, bilingual AP Physics 2 practice-set problems (>=14 diagrams, >=160-char EN solutions)
const PS_TEMPLATES = [
  ['easy', 'Unit 9 · Thermo', (i) => {
    const P = 100 + i * 50; const dv = 0.01 * (i + 1);
    const W = -(P * 1000 * dv); const dU = 1.5 * (-W); const Q = dU - W;
    return {
      qEn: `${i < 2 ? 'Using the isobaric PV expansion bar chart shown, a' : 'A'} monatomic ideal gas expands isobarically at constant pressure \\(P = ${P}\\,\\text{kPa}\\) by \\(\\Delta V = ${dv.toFixed(2)}\\,\\text{m}^3\\). Calculate work done ON the gas \\(W\\), internal energy change \\(\\Delta U\\), and heat absorbed \\(Q\\).`,
      qAr: `يتمدد غاز مثالي أحادي الذرة عند ضغط ثابت \\(P = ${P}\\,\\text{kPa}\\) بمقدار \\(\\Delta V = ${dv.toFixed(2)}\\,\\text{m}^3\\). احسب الشغل المبذول على الغاز و\\(\\Delta U\\) والحرارة الممتصة Q.`,
      solEn: `Using the AP Physics 2 sign convention, work done ON the expanding gas is \\(W = -P\\Delta V = -(${P}{,}000\\,\\text{Pa})(${dv.toFixed(2)}\\,\\text{m}^3) = ${W.toFixed(0)}\\,\\text{J}\\). For a monatomic ideal gas, \\(\\Delta U = \\frac{3}{2}P\\Delta V = +${dU.toFixed(0)}\\,\\text{J}\\), so the First Law gives \\(Q = \\Delta U - W = +${Q.toFixed(0)}\\,\\text{J}\\).`,
      solAr: `الشغل على الغاز \\(W = ${W.toFixed(0)}\\,\\text{J}\\) وتغير الطاقة الداخلية \\(\\Delta U = +${dU.toFixed(0)}\\,\\text{J}\\) والحرارة الممتصة \\(Q = +${Q.toFixed(0)}\\,\\text{J}\\).`,
      fig: i < 2 ? { type: 'bars', title: `Isobaric Gas Run (P=${P} kPa)`, bars: [{ label: '|W| (J)', value: Math.abs(W) }, { label: 'ΔU (J)', value: dU }, { label: 'Q (J)', value: Q }] } : undefined,
    };
  }],
  ['easy', 'Unit 9 · Carnot', (i) => {
    const th = 500 + i * 100; const tc = 300; const eff = ((1 - tc / th) * 100).toFixed(1);
    return {
      qEn: `An ideal Carnot heat engine operates between a hot thermal reservoir at \\(T_H = ${th}\\,\\text{K}\\) and a cold reservoir at \\(T_C = ${tc}\\,\\text{K}\\). Determine its maximum theoretical efficiency.`,
      qAr: `يعمل محرك كارنو المثالي بين مستودع ساخن عند \\(${th}\\,\\text{K}\\) وبارد عند \\(${tc}\\,\\text{K}\\). احسب أقصى كفاءة نظرية له.`,
      solEn: `By the Second Law of Thermodynamics, maximum reversible heat-engine efficiency depends strictly on absolute Kelvin reservoir temperatures: \\(e_{\\max} = 1 - \\frac{T_C}{T_H} = 1 - \\frac{${tc}}{${th}} = ${eff}\\%\\). Any real engine with friction operates below this ceiling.`,
      solAr: `أقصى كفاءة نظرية لمحرك كارنو هي \\(e_{\\max} = 1 - ${tc}/${th} = ${eff}\\%\\).`,
    };
  }],
  ['easy', 'Unit 10 · Capacitors', (i) => {
    const C = 4 + i * 2; const V = 10 + i * 5; const Q = C * V; const U = 0.5 * C * V * V;
    return {
      qEn: `A parallel-plate capacitor of capacitance \\(C = ${C}\\,\\mu\\text{F}\\) is connected across a \\(${V}\\,\\text{V}\\) power supply until fully charged. Calculate the stored charge \\(Q\\) in \\(\\mu\\text{C}\\) and stored electrostatic energy \\(U_C\\) in \\(\\mu\\text{J}\\).`,
      qAr: `وُصل مكثف سعته \\(C = ${C}\\,\\mu\\text{F}\\) بمصدر جهد \\(${V}\\,\\text{V}\\) حتى اكتمل شحنه. احسب الشحنة المختزنة والطاقة الكهربائية.`,
      solEn: `Stored charge obeys \\(Q = CV = (${C}\\,\\mu\\text{F})(${V}\\,\\text{V}) = ${Q}\\,\\mu\\text{C}\\). Stored energy in the uniform electric field between the plates is \\(U_C = \\frac{1}{2}CV^2 = \\frac{1}{2}(${C}\\,\\mu\\text{F})(${V}\\,\\text{V})^2 = ${U}\\,\\mu\\text{J}\\).`,
      solAr: `الشحنة المختزنة \\(Q = ${Q}\\,\\mu\\text{C}\\) والطاقة المختزنة \\(U_C = \\frac{1}{2}CV^2 = ${U}\\,\\mu\\text{J}\\).`,
      fig: i < 2 ? { type: 'bars', title: `Capacitor Storage (C=${C} μF, V=${V} V)`, bars: [{ label: 'Q (μC)', value: Q }, { label: 'U/10 (10 μJ)', value: +(U / 10).toFixed(1) }] } : undefined,
    };
  }],
  ['medium', 'Unit 11 · Circuits', (i) => {
    const E = 12 + i * 3; const r = (0.5 + i * 0.25).toFixed(2); const R = 5.5 + i * 0.75;
    const I = (E / (R + parseFloat(r))).toFixed(2); const Vt = (E - parseFloat(I) * parseFloat(r)).toFixed(2);
    return {
      qEn: `${i < 2 ? 'Referring to the terminal voltage curve shown, a' : 'A'} battery with EMF \\(\\mathcal{E} = ${E}.0\\,\\text{V}\\) and internal resistance \\(r = ${r}\\,\\Omega\\) drives an external load resistor \\(R = ${R.toFixed(2)}\\,\\Omega\\). Find circuit current \\(I\\) and terminal voltage \\(\\Delta V_{\\text{term}}\\).`,
      qAr: `بطارية قوتها الدافعة \\(${E}.0\\,\\text{V}\\) ومقاومتها الداخلية \\(${r}\\,\\Omega\\) تغذي مقاومة خارجية \\(${R.toFixed(2)}\\,\\Omega\\). أوجد التيار والجهد الطرفي.`,
      solEn: `Total loop resistance is \\(R + r = ${(R + parseFloat(r)).toFixed(2)}\\,\\Omega\\), yielding circuit current \\(I = \\frac{\\mathcal{E}}{R+r} = ${I}\\,\\text{A}\\). Accounting for internal voltage drop gives terminal voltage \\(\\Delta V_{\\text{term}} = \\mathcal{E} - Ir = ${E}.0 - (${I})(${r}) = ${Vt}\\,\\text{V}\\).`,
      solAr: `التيار الكلي \\(I = ${I}\\,\\text{A}\\) والجهد الطرفي للبطارية \\(\\Delta V = ${E}.0 - Ir = ${Vt}\\,\\text{V}\\).`,
      fig: i < 2 ? { type: 'plot', title: `Battery Terminal V(I) = ${E} - ${r}I`, xl: [0, 6], yl: [0, E + 2], fns: [{ expr: `${E} - ${r}*x`, color: '#7c3aed' }], pts: [[parseFloat(I), parseFloat(Vt)]] } : undefined,
    };
  }],
  ['medium', 'Unit 11 · RC Circuits', (i) => {
    const R = 2 + i * 2; const C = 250 + i * 150; const tau = ((R * 1000 * C) / 1e6).toFixed(2);
    return {
      qEn: `${i < 2 ? 'Using the exponential RC charging curve shown, an' : 'An'} uncharged \\(${C}\\,\\mu\\text{F}\\) capacitor is wired in series with a \\(${R}.0\\,\\text{k}\\Omega\\) resistor and a \\(10.0\\,\\text{V}\\) battery. Find the time constant \\(\\tau\\) and capacitor voltage at \\(t = \\tau\\).`,
      qAr: `وُصل مكثف فارغ سعته \\(${C}\\,\\mu\\text{F}\\) على التوالي مع مقاومة \\(${R}.0\\,\\text{k}\\Omega\\) وبطارية \\(10.0\\,\\text{V}\\). أوجد ثابت الزمن \\(\\tau\\) وجهد المكثف عند \\(t = \\tau\\).`,
      solEn: `Compute the RC time constant directly in SI units: \\(\\tau = RC = (${R}\\times 10^3\\,\\Omega)(${C}\\times 10^{-6}\\,\\text{F}) = ${tau}\\,\\text{s}\\). At \\(t = \\tau\\), the charging exponential reaches \\(V_C(\\tau) = 10.0(1 - e^{-1}) = 6.32\\,\\text{V}\\).`,
      solAr: `ثابت الزمن \\(\\tau = RC = ${tau}\\,\\text{s}\\) وعند \\(t = \\tau\\) يبلغ جهد المكثف \\(6.32\\,\\text{V}\\).`,
      fig: i < 2 ? { type: 'plot', title: `RC Charging Curve (τ = ${tau} s)`, xl: [0, parseFloat(tau) * 5], yl: [0, 11], fns: [{ expr: `10*(1 - Math.exp(-x/${tau}))`, color: '#7c3aed' }], pts: [[parseFloat(tau), 6.32]] } : undefined,
    };
  }],
  ['medium', 'Unit 12 · Faraday', (i) => {
    const B = (0.4 + i * 0.2).toFixed(1); const L = 0.5; const v = 4 + i * 2; const R = 2.0;
    const emf = (parseFloat(B) * L * v).toFixed(2); const I = (parseFloat(emf) / R).toFixed(2);
    return {
      qEn: `A \\(0.50\\,\\text{m}\\) conducting rod slides smoothly at \\(v = ${v}.0\\,\\text{m/s}\\) across frictionless parallel rails closed by a \\(2.0\\,\\Omega\\) resistor inside a perpendicular magnetic field \\(B = ${B}\\,\\text{T}\\). Find induced motional EMF and current.`,
      qAr: `ينزلق قضيب موصل طوله \\(0.50\\,\\text{m}\\) بسرعة \\(${v}.0\\,\\text{m/s}\\) على قضبان مغلقة بمقاومة \\(2.0\\,\\Omega\\) في مجال مغناطيسي عمودي \\(B = ${B}\\,\\text{T}\\). أوجد القوة الدافعة الحركية والتيار.`,
      solEn: `By Faraday's Law for sweeping loop area \\(dA/dt = Lv\\), motional EMF is \\(|\\mathcal{E}| = BLv = (${B}\\,\\text{T})(0.50\\,\\text{m})(${v}.0\\,\\text{m/s}) = ${emf}\\,\\text{V}\\). Dividing by loop resistance gives induced current \\(I = \\mathcal{E}/R = ${emf}/2.0 = ${I}\\,\\text{A}\\).`,
      solAr: `القوة الدافعة الحركية \\(\\mathcal{E} = BLv = ${emf}\\,\\text{V}\\) والتيار المستحث \\(I = ${I}\\,\\text{A}\\).`,
    };
  }],
  ['medium', 'Unit 13 · Thin Lens', (i) => {
    const f = 10; const so = [15, 20, 30, 40, 60][i]; const si = ((f * so) / (so - f)).toFixed(1); const M = (-parseFloat(si) / so).toFixed(2);
    return {
      qEn: `${i < 2 ? 'Referring to the thin-lens imaging curve shown, an' : 'An'} object is placed \\(s_o = ${so}\\,\\text{cm}\\) in front of a converging thin lens of focal length \\(f = +10\\,\\text{cm}\\). Calculate image distance \\(s_i\\), magnification \\(M\\), and classify the image.`,
      qAr: `وُضع جسم على بعد \\(s_o = ${so}\\,\\text{cm}\\) أمام عدسة مجمعة بعدها البؤري \\(+10\\,\\text{cm}\\). احسب بعد الصورة والتكبير وصنّف الصورة.`,
      solEn: `Applying the thin-lens equation \\(\\frac{1}{s_i} = \\frac{1}{10} - \\frac{1}{${so}}\\) yields \\(s_i = +${si}\\,\\text{cm}\\). Lateral magnification is \\(M = -\\frac{s_i}{s_o} = ${M}\\). Because \\(s_i > 0\\) and \\(M < 0\\), the image is real and inverted on the opposite side of the lens.`,
      solAr: `من معادلة العدسة الرقيقة نجد \\(s_i = +${si}\\,\\text{cm}\\) والتكبير \\(M = ${M}\\) فتكون الصورة حقيقية ومقلوبة.`,
      fig: i < 2 ? { type: 'plot', title: `Converging Lens s_i vs s_o (f=+10 cm)`, xl: [12, 65], yl: [0, 45], fns: [{ expr: '10*x/(x-10)', color: '#7c3aed' }], pts: [[so, parseFloat(si)]] } : undefined,
    };
  }],
  ['hard', 'Unit 14 · Double-Slit', (i) => {
    const lam = 450 + i * 50; const d = 0.25; const L = 2.0;
    const dy = ((lam * 1e-9 * L) / (d * 1e-3) * 1000).toFixed(2);
    return {
      qEn: `Monochromatic light of wavelength \\(\\lambda = ${lam}\\,\\text{nm}\\) illuminates a double slit of spacing \\(d = 0.25\\,\\text{mm}\\), projecting interference fringes onto a screen \\(L = 2.0\\,\\text{m}\\) away. Compute the spacing \\(\\Delta y\\) between adjacent bright maxima.`,
      qAr: `يسقط ضوء أحادي اللون طوله الموجي \\(\\lambda = ${lam}\\,\\text{nm}\\) على شق مزدوج تباعده \\(0.25\\,\\text{mm}\\) وشاشة تبعد \\(2.0\\,\\text{m}\\). احسب تباعد الأهداب المضيئة المتجاورة.`,
      solEn: `Under the small-angle approximation valid when \\(d \\ll L\\), adjacent bright interference fringes are spaced by \\(\\Delta y = \\frac{\\lambda L}{d} = \\frac{(${lam}\\times 10^{-9}\\,\\text{m})(2.0\\,\\text{m})}{2.5\\times 10^{-4}\\,\\text{m}} = ${dy}\\,\\text{mm}\\).`,
      solAr: `تباعد الأهداب المضيئة \\(\\Delta y = \\lambda L / d = ${dy}\\,\\text{mm}\\).`,
      fig: i < 2 ? { type: 'bars', title: `Double-Slit Fringe Spacing (λ=${lam} nm)`, bars: [{ label: 'm=1 (mm)', value: parseFloat(dy) }, { label: 'm=2 (mm)', value: +(parseFloat(dy) * 2).toFixed(2) }] } : undefined,
    };
  }],
  ['hard', 'Unit 15 · Photoelectric', (i) => {
    const lam = [200, 248, 310, 350, 400][i]; const phi = 2.2;
    const Eph = +(1240 / lam).toFixed(2); const Kmax = +(Eph - phi).toFixed(2);
    return {
      qEn: `${i < 2 ? 'Using the photoelectric kinetic-energy graph shown, ultraviolet' : 'Ultraviolet'} radiation of wavelength \\(\\lambda = ${lam}\\,\\text{nm}\\) strikes a potassium cathode (\\(\\phi = 2.20\\,\\text{eV}\\)). Compute incident photon energy, maximum photoelectron kinetic energy \\(K_{\\max}\\), and stopping potential \\(V_{\\text{stop}}\\).`,
      qAr: `يسقط إشعاع طوله الموجي \\(${lam}\\,\\text{nm}\\) على مهبط بوتاسيوم دالة شغله \\(2.20\\,\\text{eV}\\). احسب طاقة الفوتون والطاقة الحركية العظمى وجهد الإيقاف.`,
      solEn: `Using \\(hc = 1240\\,\\text{eV}\\cdot\\text{nm}\\), each incident photon carries \\(E = 1240/${lam} = ${Eph}\\,\\text{eV}\\). Subtracting work function gives \\(K_{\\max} = ${Eph} - 2.20 = ${Kmax}\\,\\text{eV}\\), so stopping potential is \\(V_{\\text{stop}} = ${Kmax}\\,\\text{V}\\).`,
      solAr: `طاقة الفوتون \\(${Eph}\\,\\text{eV}\\) والطاقة العظمى \\(${Kmax}\\,\\text{eV}\\) وجهد الإيقاف \\(${Kmax}\\,\\text{V}\\).`,
      fig: i < 2 ? { type: 'plot', title: `Photoelectric Kmax vs E_photon (φ=2.2 eV)`, xl: [2, 7], yl: [0, 5], fns: [{ expr: 'Math.max(0, x - 2.2)', color: '#7c3aed' }], pts: [[Eph, Kmax]] } : undefined,
    };
  }],
  ['hard', 'Unit 8 · Lab Linearization', (i) => {
    const labs = [
      ['Snell refraction \\(n_1\\sin\\theta_1 = n_2\\sin\\theta_2\\)', '\\(\\sin\\theta_1\\) vs \\(\\sin\\theta_2\\)', '\\(n_2 / n_1\\)', '1.52'],
      ['Thin lens \\(1/s_i + 1/s_o = 1/f\\)', '\\(1/s_i\\) vs \\(1/s_o\\)', '\\(-1\\) with intercept \\(1/f\\)', '0.08 cm⁻¹'],
      ['Battery terminal voltage \\(V = \\mathcal{E} - Ir\\)', '\\(V\\) vs \\(I\\)', '\\(-r\\) with intercept \\(\\mathcal{E}\\)', '-0.75 Ω'],
      ['Photoelectric effect \\(eV_{\\text{stop}} = hf - \\phi\\)', '\\(eV_{\\text{stop}}\\) vs \\(f\\)', 'Planck constant \\(h\\)', '4.14e-15 eV·s'],
      ['Wire magnetic field \\(B = \\mu_0 I / (2\\pi r)\\)', '\\(B\\) vs \\(1/r\\)', '\\(\\mu_0 I / (2\\pi)\\)', '4.0e-7 T·m'],
    ];
    const [law, axes, slp, val] = labs[i];
    return {
      qEn: `${i < 2 ? 'Referring to the experimental linearization table shown, design' : 'Design'} a graph linearization strategy for ${law}: identify the linearized axes, explain what physical constant equals the slope, and note why raw scattered data points must not be used for slope calculation.`,
      qAr: `صمّم خطة تحويل خطي للتجربة ${law}: حدد محوري الرسم الخطي ومعنى الميل وسبب عدم استخدام نقطتي بيانات خام لحساب الميل.`,
      solEn: `Rearranging ${law} into slope-intercept form \\(y = mx + b\\) dictates plotting ${axes}, which yields a straight line whose slope encodes ${slp} (sample value ${val}). Computing slope from two widely spaced points ON the best-fit line averages out random experimental scatter.`,
      solAr: `بإعادة ترتيب القانون بصيغة خطية نرسم ${axes} فيمثل الميل ${slp}، ونختار نقطتين متباعدتين على خط التوفيق لتقليل الخطأ العشوائي.`,
      fig: i < 2 ? { type: 'table', headers: ['Axis', 'Plotted Quantity', 'Derived Parameter'], rows: [['Vertical (y)', axes.split(' vs ')[0], slp], ['Horizontal (x)', axes.split(' vs ')[1], val]] } : undefined,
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

writeApSciTrack(APPHYS2_CFG, UNITS, practiceRaw, APPHYS2_LINKS);
