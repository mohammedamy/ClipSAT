#!/usr/bin/env node
'use strict';

/**
 * Generates College Board AP Physics C: Electricity and Magnetism (Calculus-Based, Revised 2025-2026 CED Units 8-13 -> 8 Chapters)
 * -> content/apphyscem/ (_meta.json, apphyscem-u1..u8.json, _practice-set.json) + src/apphyscem/index.njk
 */

const { b, writeApSciTrack } = require('./ap_sci_curr_helpers');

const APPHYSCEM_CFG = {
  id: 'apphyscem',
  pfx: 'apphyscem',
  shortCode: 'AP Phys C: E&M',
  trackLabel: 'AP Physics C: Electricity and Magnetism',
  titleEn: 'AP Physics C: Electricity and Magnetism (Calculus-Based)',
  titleAr: 'الفيزياء المتقدمة C: الكهرباء والمغناطيسية بالتفاضل والتكامل (AP Physics C: E&M)',
  subEn: 'Revised 2025–2026 College Board Calculus-Based CED: Continuous Coulomb Integrals, Gauss\'s Law, Potential Gradients, Dielectrics, RC/RL/LC ODEs, Biot-Savart, Ampère, Faraday & Maxwell',
  subAr: 'منهج مجلس الكليات المحدث 2025–2026 بالتفاضل والتكامل: تكاملات كولوم وقانون غاوس وتدرج الجهد والعوازل ومعادلات RC وRL وLC وبيو-سافار وأمبير وفاراداي وماكسويل',
  enTitle: 'AP Physics C: Electricity & Magnetism (Calculus-Based) · 2025–2026 CED Syllabus & Bank',
  enDesc: 'Master AP Physics C: E&M with 8 calculus-based bilingual chapters, interactive E&M labs, 1,344+ verified MCQs & FRQs, equations sheet, and 20 full exams.',
  keywords: 'AP Physics C E&M, Electricity and Magnetism, College Board 2025 CED, Gauss Law, Biot-Savart, Ampere Law, Faraday Law, RC RL LC Circuits, Maxwell Equations',
  color: '#0284c7',
  icon: '🧲',
  tags: ['AP', 'College Board', 'Physics C', 'E&M', 'Calculus-Based', 'STEM'],
  scopeNotice: b(
    'Aligned 100% to the revised 2025–2026 College Board AP Physics C: E&M CED (unified 3-hour exam format): 40 MCQ (80 min, 4-choice A–D, 50%) + 4 FRQs (100 min, 50%: Mathematical Routines, Translation Between Representations, Experimental Design, QQT). Graphing calculator & Equations Sheet permitted throughout.',
    'متوافق 100% مع منهج AP Physics C: E&M المحدث 2025–2026 (صيغة 3 ساعات الموحدة): 40 سؤال اختيار من متعدد (80 د، 50%) و4 أسئلة مقالية (100 د، 50%) مع السماح بالحاسبة البيانية وورقة القوانين.'
  ),
  introDlEn: 'Download print-ready AP Physics C: E&M calculus worksheets, 20 full-length exams, complete Preparation Book (PDF & DOCX), and CBT packs.',
  introDlAr: 'حمّل أوراق عمل AP Physics C: E&M القابلة للطباعة و20 اختباراً كاملاً وكتاب التحضير الشامل بصيغتي PDF وDOCX وحزم الاختبار المحوسب.',
  pdfTitle: b('AP Physics C: E&M Complete Preparation Book (PDF)', 'كتاب التحضير الشامل لفيزياء AP C: الكهرباء والمغناطيسية (PDF)'),
  pdfDesc: b('200 curated calculus-based AP Physics C: E&M problems covering Gauss, Biot-Savart, Ampère, Faraday, and RC/RL/LC ODEs.', '200 مسألة كهرباء ومغناطيسية بالتفاضل والتكامل تغطي غاوس وبيو-سافار وأمبير وفاراداي ودوائر RC وRL وLC.'),
  docxTitle: b('AP Physics C: E&M Editable Book (DOCX)', 'كتاب تحضير AP Physics C: الكهرباء والمغناطيسية القابل للتعديل (DOCX)'),
  docxDesc: b('Editable Word companion for AP Physics C: E&M instructors and university physics labs.', 'نسخة Word قابلة للتعديل لمعلمي فيزياء AP C والمختبرات الجامعية.'),
  wsLibraryText: b('8 bilingual E&M unit worksheets + 20 printable full-length exams with AP scoring rubrics.', '8 أوراق عمل ثنائية اللغة و20 اختباراً كاملاً قابلاً للطباعة مع نماذج التصحيح.'),
  eyebrow: b('College Board AP® · Calculus-Based E&M 2025–2026 CED', 'مجلس الكليات AP® · الكهرباء والمغناطيسية 2025–2026'),
  stats: [
    b('8 Calculus E&M Chapters', '8 فصول كهرباء ومغناطيسية'),
    b('1,344 Bank Items (MCQ + FRQ)', '1,344 سؤالاً (متعدد ومقالي)'),
    b('8 Interactive E&M Labs', '8 مختبرات تفاعلية'),
    b('40 MCQ + 4 FRQ · 180 min', '40 متعدد + 4 مقالي · 180 د'),
  ],
  tgTitle: b('AP Physics C: E&M Full Exam (40 MCQ + 4 FRQ · 180 min)', 'اختبار AP Physics C: الكهرباء والمغناطيسية الكامل (40 متعدد + 4 مقالي · 180 د)'),
  tgTitleEn: 'AP Physics C: E&M Full Exam',
  tgSprintTitle: b('AP Physics C: E&M Timed Sprint (20 Qs · 40 min)', 'تدريب سريع لفيزياء AP C: E&M (20 سؤالاً · 40 دقيقة)'),
  tgSections: b('Section I: 40 MCQ (80 min) · Section II: 4 FRQ (100 min) · Calculator & Equations Sheet', 'القسم الأول: 40 متعدد (80 د) · القسم الثاني: 4 مقالي (100 د) · الحاسبة وورقة القوانين'),
  tgIntro: b('Generate zero-redundancy AP Physics C: E&M exams calibrated to the revised 2025–2026 CED weights.', 'ولّد اختبارات AP Physics C: E&M خالية من التكرار وموزونة وفق المنهج المحدث.'),
  tgDesc: b('Full Section I + 4-archetype Section II calculus E&M blueprint with scoring rubrics.', 'مخطط كامل للقسمين الأول والثاني بالتفاضل والتكامل مع نماذج التصحيح.'),
  examBtnSummary: '40 MCQ + 4 FRQ · 180 min',
  examBtnSummaryAr: '40 متعدد + 4 مقالي · 180 د',
  examMinutes: 180,
  psHeading: b('AP Physics C: E&M 50-Problem Mastery Set', 'مجموعة الإتقان (50 مسألة) لفيزياء AP C: الكهرباء والمغناطيسية'),
  psIntro: b('Fifty non-redundant calculus E&M problems spanning continuous charge integrals, Gauss symmetry, potential gradients, dielectrics, RC/RL/LC ODEs, Biot-Savart, Ampère, Faraday, and Maxwell.', 'خمسون مسألة كهرباء ومغناطيسية بالتفاضل والتكامل تغطي تكاملات الشحنة وقانون غاوس وتدرج الجهد والعوازل ومعادلات RC/RL/LC وبيو-سافار وأمبير وفاراداي وماكسويل.'),
  crossLinks: [
    { label: 'AP Physics C: Mechanics', chapterId: 'apphyscm-u1', trackId: 'apphyscm' },
    { label: 'AP Calculus BC', chapterId: 'apbc-c1', trackId: 'apbc' },
  ],
  syllabusMap: {
    heading: b('Revised 2025–2026 College Board AP Physics C: E&M CED Blueprint', 'المخطط الرسمي المحدث لمنهج AP Physics C: الكهرباء والمغناطيسية'),
    intro: b('Maps the 6 revised CED units (Units 8–13) into 8 tightly scoped calculus mastery chapters.', 'يوزع الوحدات الرسمية الست المحدثة (الوحدات 8–13) على 8 فصول إتقان بالتفاضل والتكامل.'),
    columns: [b('Chapter / CED', 'الفصل / الوحدة'), b('Calculus E&M Focus', 'محاور التفاضل والتكامل'), b('Exam Weight', 'وزن الاختبار')],
    rows: [
      [b('Ch. 1 · CED Unit 8A', 'فصل 1 · وحدة 8A'), b('Coulomb Superposition & Continuous Charge Integrals ∫k dq/r²', 'تراكب كولوم وتكاملات توزيعات الشحنة المتصلة'), b('8–12%', '8–12%')],
      [b('Ch. 2 · CED Unit 8B', 'فصل 2 · وحدة 8B'), b('Electric Flux ∮E·dA = Q_enc/ε₀ & Spherical/Cylindrical/Planar Symmetry', 'التدفق الكهربائي وقانون غاوس والتماثل الكروي والأسطواني'), b('10–14%', '10–14%')],
      [b('Ch. 3 · CED Unit 9', 'فصل 3 · وحدة 9'), b('Electric Potential V = -∫E·dr, Gradient E = -dV/dr & Energy', 'الجهد الكهربائي وتدرج الجهد وطاقة التجميع'), b('10–15%', '10–15%')],
      [b('Ch. 4 · CED Unit 10', 'فصل 4 · وحدة 10'), b('Electrostatic Equilibrium, Cylindrical/Spherical Capacitors & Dielectrics', 'الاتزان الساكن والمكثفات الأسطوانية والكروية والعوازل'), b('10–15%', '10–15%')],
      [b('Ch. 5 · CED Unit 11', 'فصل 5 · وحدة 11'), b('Current Density J, Kirchhoff Loops & RC Transient ODEs', 'كثافة التيار وكيرشوف والمعادلات التفاضلية لدوائر RC'), b('15–25%', '15–25%')],
      [b('Ch. 6 · CED Unit 12', 'فصل 6 · وحدة 12'), b('Lorentz Force, Biot-Savart dB & Ampère\'s Law ∮B·dl = μ₀I_enc', 'قوة لورنتز وقانون بيو-سافار وقانون أمبير'), b('15–20%', '15–20%')],
      [b('Ch. 7 · CED Unit 13A', 'فصل 7 · وحدة 13A'), b('Faraday/Lenz ∮E·dl = -dΦ_B/dt, Motional EMF & RL ODEs', 'قانون فاراداي ولنز والقوة الدافعة الحركية ودوائر RL'), b('12–18%', '12–18%')],
      [b('Ch. 8 · CED Unit 13B', 'فصل 8 · وحدة 13B'), b('LC Harmonic Oscillations, Mutual Inductance & Displacement Current', 'تذبذبات LC والحث المتبادل وتيار الإزاحة ومعادلات ماكسويل'), b('8–12%', '8–12%')],
    ],
  },
};

const APPHYSCEM_LINKS = [
  { label: b('College Board AP Physics C: E&M CED', 'وصف منهج AP Physics C: E&M'), url: 'https://apcentral.collegeboard.org/courses/ap-physics-c-electricity-and-magnetism' },
  { label: b('AP Physics C: E&M Equations Sheet', 'ورقة قوانين AP Physics C: E&M'), url: 'https://apcentral.collegeboard.org/media/pdf/ap-physics-c-electricity-and-magnetism-equations-sheet.pdf' },
];

const UNITS = [
  {
    id: 'apphyscem-u1',
    titleEn: 'Electric Charges, Fields & Continuous Coulomb Integrals',
    titleAr: 'الشحنات والمجالات الكهربائية وتكاملات كولوم المتصلة',
    railEn: '1. Coulomb Integrals',
    railAr: '1. تكاملات كولوم',
    unitBadge: 'CED Unit 8A',
    weightBadge: '8–12%',
    domain: 'Unit 8A · Continuous Electrostatics',
    introEn: 'Continuous electrostatics computes electric fields of finite rods, circular arcs, rings, and disks by integrating vector field elements \\(d\\vec{E} = k\\,\\frac{dq}{r^2}\\hat{r}\\) with symmetry cancellation.',
    introAr: 'تحسب الكهروستاتيكا المتصلة المجالات الكهربائية للقضبان والأقواس والحلقات والأقراص عبر تكامل عناصر المجال المتجه مع استغلال التماثل.',
    def: [
      'Definition · Continuous Charge Density & Vector Field Integral',
      'تعريف · كثافات الشحنة المتصلة وتكامل المجال الكهربائي',
      'Express charge elements via \\(dq = \\lambda\\,dx\\) (1D), \\(dq = \\sigma\\,dA\\) (2D), or \\(dq = \\rho\\,dV\\) (3D), then integrate vector components \\(\\vec{E} = \\frac{1}{4\\pi\\varepsilon_0}\\int \\frac{dq}{r^2}\\hat{r}\\).',
      'نعبّر عن عنصر الشحنة بالكثافة الخطية أو السطحية أو الحجمية ثم نكامل مركبات المجال المتجه.',
    ],
    fig1: { type: 'plot', title: 'Axial Ring Field E(x)/(kQ/R²) = x/(x²+1)^(3/2)', xl: [0, 4.5], yl: [0, 0.45], fns: [{ expr: 'x/((x^2+1)^1.5)', color: '#0284c7' }], pts: [[0.71, 0.385]] },
    fig1Cap: ['Axial field of a uniformly charged ring of radius R peaks sharply at x = R/√2 ≈ 0.707R.', 'يبلغ المجال المحوري لحلقة مشحونة بانتظام ذروته عند x = R/√2.'],
    core: [
      'For a uniformly charged ring of radius \\(R\\) and charge \\(Q\\), radial components cancel by rotational symmetry, leaving \\(E_x = \\frac{kQx}{(x^2+R^2)^{3/2}}\\). Integrating concentric rings yields the charged disk field \\(E = \\frac{\\sigma}{2\\varepsilon_0}\\left(1 - \\frac{x}{\\sqrt{x^2+R^2}}\\right)\\).',
      'لحلقة مشحونة تتلاشى المركبات الشعاعية بالتماثل ويبقى المجال المحوري \\(kQx/(x^2+R^2)^{3/2}\\), وبتكامل حلقات متحدة المركز نحصل على مجال القرص.',
    ],
    thm: [
      'Asymptotic Point-Charge & Infinite-Sheet Limits',
      'حدا الشحنة النقطية والصفيحة اللانهائية',
      'Far from any finite charge distribution (\\(x \\gg R\\) or \\(d \\gg L\\)), \\(E \\to kQ/r^2\\); close to a wide charged disk (\\(x \\ll R\\)), \\(E \\to \\sigma/(2\\varepsilon_0)\\).',
      'بعيداً عن أي توزيع محدود يؤول المجال إلى \\(kQ/r^2\\)، وقريباً من قرص واسع يؤول إلى \\(\\sigma/(2\\varepsilon_0)\\).',
    ],
    exp: {
      canvasId: 'apphyscemU1Canvas',
      titleEn: 'Interactive Continuous Rod & Ring Field Integrator',
      titleAr: 'مكامل مجال القضيب والحلقة المتصل التفاعلي',
      ariaEn: 'Interactive finite rod axial electric field vs point charge approximation explorer',
      ariaAr: 'مستكشف تفاعلي للمجال الكهربائي لقضيب مشحون مقابل الشحنة النقطية',
      capEn: 'Rod length L, distance d from near end, exact E_rod vs point-charge E_pt',
      capAr: 'طول القضيب والمسافة والمجال الدقيق مقابل تقريب الشحنة النقطية',
      controls: [
        { id: 'apphyscemU1L', labelEn: 'Rod Length L (m)', labelAr: 'طول القضيب L', min: 1, max: 8, value: 4, step: 0.5, dispId: 'apphyscemU1LVal', dispVal: '4.0 m' },
        { id: 'apphyscemU1D', labelEn: 'Near Distance d (m)', labelAr: 'البعد d (m)', min: 0.5, max: 6, value: 2, step: 0.25, dispId: 'apphyscemU1DVal', dispVal: '2.00 m' },
      ],
      readouts: [
        ['apphyscemU1E', 'Exact Rod E / (kQ)', 'مجال القضيب الدقيق', '0.083 m⁻²'],
        ['apphyscemU1Pt', 'Center Point E / (kQ)', 'تقريب الشحنة النقطية', '0.063 m⁻²'],
        ['apphyscemU1Ratio', 'Ratio E_rod / E_pt', 'نسبة الدقيق للتقريب', '1.33'],
      ],
      noteEn: 'As d >> L, d(d+L) approaches (d+L/2)² and the finite rod merges smoothly with a point charge.',
      noteAr: 'عندما يكون d >> L يتطابق مجال القضيب المحدود تدريجياً مع الشحنة النقطية في مركزه.',
    },
    fig2: { type: 'plot', title: 'Charged Disk Axial Field E(x)/(σ/2ε₀) = 1 - x/√(x²+1)', xl: [0, 4], yl: [0, 1.1], fns: [{ expr: '1 - x/sqrt(x^2+1)', color: '#7c3aed' }], pts: [[0, 1], [1, 0.293]] },
    fig2Cap: ['Disk axial field smoothly decays from σ/(2ε₀) at x = 0 toward inverse-square behavior for x >> R.', 'يتناقص مجال القرص تدريجياً من σ/(2ε₀) نحو التربيع العكسي عند المسافات البعيدة.'],
    deep: [
      'An electric dipole of moment \\(\\vec{p} = q\\vec{s}\\) experiences torque \\(\\vec{\\tau} = \\vec{p}\\times\\vec{E}\\) and potential energy \\(U = -\\vec{p}\\cdot\\vec{E}\\) in a uniform field, while producing a \\(1/r^3\\) field far away.',
      'يتعرض ثنائي القطب لعزم \\(\\vec{p}\\times\\vec{E}\\) وطاقة وضع \\(-\\vec{p}\\cdot\\vec{E}\\) وينتج مجالاً يتناقص وفق \\(1/r^3\\).',
    ],
    warn: [
      'AP FRQ Pitfall · Integrating Scalar Magnitudes Without Projection',
      'خطأ شائع · تكامل المقادير القياسية دون إسقاط المتجهات',
      'For a semicircular arc of radius \\(R\\), you must multiply \\(dE = k\\lambda d\\theta/R\\) by \\(\\cos\\theta\\) before integrating over \\([-\\pi/2, \\pi/2]\\); omitting \\(\\cos\\theta\\) gives \\(\\pi k\\lambda/R\\) instead of the true \\(2k\\lambda/R\\).',
      'في القوس نصف الدائري يجب الضرب في \\(\\cos\\theta\\) قبل التكامل وإلا نتجت قيمة مضخمة خاطئة.',
    ],
    pf: [
      'Calculus Derivation · Finite Rod Along Its Own Axis',
      'برهان · مجال قضيب منتظم على امتداد محوره',
      'Place a rod of length \\(L\\) on \\([0, L]\\) and evaluate at \\(x = -d\\): \\(E = k\\lambda\\int_0^L \\frac{dx}{(d+x)^2} = k\\lambda\\left[\\frac{1}{d} - \\frac{1}{d+L}\\right] = \\frac{k(\\lambda L)}{d(d+L)} = \\frac{kQ}{d(d+L)}\\).',
      'بتكامل \\(dx/(d+x)^2\\) من 0 إلى L نحصل مباشرة على \\(E = kQ/[d(d+L)]\\).',
    ],
    tip: [
      'Exam Strategy · Always Verify the Far-Field Limit',
      'استراتيجية · التحقق من الحد البعيد دوماً',
      'Whenever you derive \\(E(x)\\) on an AP Physics C FRQ, test \\(x \\gg L\\) or \\(x \\gg R\\): if your expression does not simplify to \\(kQ/x^2\\), re-check your integration limits or power of \\(r\\).',
      'اختبر نتيجتك التكاملية عند المسافات البعيدة؛ يجب أن تؤول دائماً إلى \\(kQ/x^2\\).',
    ],
    table: [
      'Canonical Continuous Electrostatics Fields',
      'المجالات القياسية لتوزيعات الشحنة المتصلة',
      [['Distribution', 'التوزيع'], ['Exact Field', 'المجال الدقيق'], ['Special Limit', 'الحد المميز']],
      [
        [['Finite rod on axis', 'قضيب على محوره'], ['kQ / [d(d+L)]', 'kQ / [d(d+L)]'], ['d >> L -> kQ/d²', 'شحنة نقطية']],
        [['Charged ring on axis', 'حلقة مشحونة'], ['kQx / (x²+R²)^(3/2)', 'kQx / (x²+R²)^(3/2)'], ['Max at x = R/√2', 'ذروة عند R/√2']],
        [['Semicircular arc center', 'مركز قوس نصف دائري'], ['2kλ / R', '2kλ / R'], ['Full ring -> 0', 'حلقة كاملة صفر']],
      ],
    ],
    cards: [
      ['Continuous Field Integral', 'تكامل المجال المتصل', '\\(\\vec{E} = k\\int \\frac{dq}{r^2}\\hat{r}\\)', '\\(\\vec{E} = k\\int \\frac{dq}{r^2}\\hat{r}\\)'],
      ['Finite Rod on Axis', 'قضيب محدود على محوره', '\\(E = \\frac{kQ}{d(d+L)}\\)', '\\(E = \\frac{kQ}{d(d+L)}\\)'],
      ['Ring Maximum Field', 'ذروة مجال الحلقة', '\\(x_{\\max} = R/\\sqrt{2}\\)', '\\(x_{\\max} = R/\\sqrt{2}\\)'],
      ['Charged Disk Field', 'مجال القرص المشحون', '\\(E = \\frac{\\sigma}{2\\varepsilon_0}(1 - x/\\sqrt{x^2+R^2})\\)', '\\(E = \\frac{\\sigma}{2\\varepsilon_0}(1 - x/\\sqrt{x^2+R^2})\\)'],
      ['Dipole Torque & U', 'عزم وطاقة ثنائي القطب', '\\(\\vec{\\tau}=\\vec{p}\\times\\vec{E},\\; U=-\\vec{p}\\cdot\\vec{E}\\)', '\\(\\vec{\\tau}=\\vec{p}\\times\\vec{E},\\; U=-\\vec{p}\\cdot\\vec{E}\\)'],
    ],
    worked: [
      ['Non-Uniform Rod Charge', 'شحنة قضيب غير منتظم', 'A rod on \\(0 \\le x \\le 2\\,\\text{m}\\) has linear charge density \\(\\lambda(x) = 3x^2\\,\\mu\\text{C/m}\\). Find its total charge \\(Q\\).', 'قضيب على \\([0,2]\\) كثافته \\(\\lambda(x) = 3x^2\\,\\mu\\text{C/m}\\). أوجد \\(Q\\).', '\\(Q = \\int_0^2 3x^2\\,dx = [x^3]_0^2 = 8.0\\,\\mu\\text{C}\\).', '\\(Q = [x^3]_0^2 = 8.0\\,\\mu\\text{C}\\).'],
      ['Finite Rod Axial Field', 'المجال المحوري لقضيب محدود', 'A uniform rod of charge \\(Q = 6\\,\\text{nC}\\) and length \\(L = 2\\,\\text{m}\\) sits on \\([0, 2]\\). Find \\(E\\) at \\(x = 3\\,\\text{m}\\) (\\(d = 1\\,\\text{m}\\)).', 'قضيب منتظم شحنته 6 nC وطوله 2 m. أوجد المجال على بعد 1 m من طرفه.', '\\(E = \\frac{kQ}{d(d+L)} = \\frac{(9\\times 10^9)(6\\times 10^{-9})}{1(3)} = 18.0\\,\\text{N/C}\\).', '\\(E = 54/3 = 18.0\\,\\text{N/C}\\).'],
      ['Ring Peak Position', 'موقع ذروة مجال الحلقة', 'Set \\(dE/dx = 0\\) for \\(E(x) = kQx(x^2+R^2)^{-3/2}\\) to prove maximum axial field occurs at \\(x = R/\\sqrt{2}\\).', 'أثبت أن ذروة المجال المحوري للحلقة تقع عند \\(x = R/\\sqrt{2}\\).', '\\((x^2+R^2)^{-3/2} - 3x^2(x^2+R^2)^{-5/2} = 0 \\Rightarrow R^2 - 2x^2 = 0 \\Rightarrow x = R/\\sqrt{2}\\).', 'بتصفير المشتقة ينتج \\(R^2 = 2x^2\\) ومنه \\(x = R/\\sqrt{2}\\).'],
      ['Semicircular Arc Center', 'المجال في مركز قوس نصف دائري', 'Find the electric field magnitude at the center of a semicircular arc of radius \\(R\\) carrying uniform density \\(+\\lambda\\).', 'أوجد المجال في مركز قوس نصف دائري نصف قطره R وكثافته الخطية \\(+\\lambda\\).', '\\(E = \\int_{-\\pi/2}^{\\pi/2} \\frac{k(\\lambda R\\,d\\theta)}{R^2}\\cos\\theta = \\frac{k\\lambda}{R}[\\sin\\theta]_{-\\pi/2}^{\\pi/2} = \\frac{2k\\lambda}{R}\\).', '\\(E = \\frac{2k\\lambda}{R}\\).'],
    ],
    practice: [
      ['A rod on \\([0, 3]\\,\\text{m}\\) has \\(\\lambda(x) = 4x\\,\\text{nC/m}\\). Find total charge \\(Q\\).', 'قضيب على \\([0, 3]\\) كثافته \\(\\lambda(x) = 4x\\,\\text{nC/m}\\). أوجد \\(Q\\).', '\\(Q = \\int_0^3 4x\\,dx = [2x^2]_0^3 = 18\\,\\text{nC}\\).', '\\(Q = 2(9) = 18\\,\\text{nC}\\).', [['Write Q = ∫ λ(x) dx.', 'اكتب Q = ∫ λ(x) dx.'], ['Antiderivative of 4x is 2x².', 'تكامل 4x هو 2x².'], ['Evaluate at x = 3 -> 18 nC.', 'عوّض x = 3 لتحصل على 18 nC.']]],
      ['A uniformly charged ring of radius \\(R = 4\\,\\text{cm}\\) reaches maximum axial field at what distance \\(x\\)?', 'حلقة نصف قطرها 4 cm، عند أي بعد x يبلغ مجالها المحوري ذروته؟', '\\(x = R/\\sqrt{2} = 4/\\sqrt{2} = 2\\sqrt{2} \\approx 2.83\\,\\text{cm}\\).', '\\(x = 2\\sqrt{2} \\approx 2.83\\,\\text{cm}\\).', [['Use x = R/√2.', 'استخدم x = R/√2.'], ['Compute 4/√2.', 'احسب 4/√2.'], ['2.83 cm.', '2.83 سم.']]],
      ['As \\(x \\to 0^+\\), what value does the axial electric field of a uniformly charged disk of density \\(\\sigma\\) approach?', 'إلى أي قيمة يؤول المجال المحوري لقرص كثافته \\(\\sigma\\) عند \\(x \\to 0^+\\)؟', '\\(E \\to \\sigma/(2\\varepsilon_0)\\) (infinite non-conducting sheet limit).', '\\(E \\to \\sigma/(2\\varepsilon_0)\\).', [['Use disk formula (σ/2ε₀)(1 - x/√(x²+R²)).', 'عوض في صيغة القرص.'], ['Set x = 0.', 'اجعل x = 0.'], ['Result: σ/(2ε₀).', 'الناتج σ/(2ε₀).']]],
      ['Far from an electric dipole (\\(r \\gg s\\)), if distance \\(r\\) doubles, by what factor does \\(E\\) change?', 'بعيداً عن ثنائي قطب، إذا تضاعف البعد r فكيف يتغير المجال E؟', 'Dipole field scales as \\(1/r^3\\), so doubling \\(r\\) cuts \\(E\\) by a factor of \\(1/8\\).', 'ينخفض المجال إلى الثُمن (1/8) لأن \\(E \\propto 1/r^3\\).', [['Recall dipole field scaling 1/r³.', 'تذكر التناسب 1/r³.'], ['Compute 1/2³.', 'احسب 1/2³.'], ['1/8.', '1/8.']]],
      ['What is the net electric field at the exact center of a full uniformly charged ring?', 'ما المجال الكهربائي المحصل في مركز حلقة كاملة مشحونة بانتظام؟', '\\(E = 0\\) because every charge element \\(dq\\) is canceled by an identical diametrically opposite element.', 'صفر بسبب إلغاء كل عنصر شحنة للعنصر المقابل له قطرياً.', [['Pair opposite elements dq.', 'زاوج العناصر المتقابلة قطرياً.'], ['Their dE vectors cancel.', 'تتلاشى متجهات المجال المتعاكسة.'], ['Net E = 0.', 'المجال المحصل صفر.']]],
    ],
  },
  {
    id: 'apphyscem-u2',
    titleEn: 'Gauss\'s Law & Symmetry Distributions',
    titleAr: 'قانون غاوس وتوزيعات التماثل',
    railEn: '2. Gauss\'s Law',
    railAr: '2. قانون غاوس',
    unitBadge: 'CED Unit 8B',
    weightBadge: '10–14%',
    domain: 'Unit 8B · Gauss\'s Law',
    introEn: 'Gauss\'s Law \\(\\oint \\vec{E}\\cdot d\\vec{A} = Q_{\\text{enc}}/\\varepsilon_0\\) converts difficult 3D Coulomb integrals into algebraic steps whenever spherical, cylindrical, or planar symmetry holds.',
    introAr: 'يحوّل قانون غاوس التكاملات الثلاثية المعقدة إلى خطوات جبرية دقيقة كلما توفر تماثل كروي أو أسطواني أو مستوٍ.',
    def: [
      'Definition · Electric Flux & Gauss\'s Law',
      'تعريف · التدفق الكهربائي وقانون غاوس',
      'Net outward electric flux through any closed Gaussian surface depends solely on enclosed charge: \\(\\Phi_E = \\oint \\vec{E}\\cdot d\\vec{A} = \\frac{Q_{\\text{enc}}}{\\varepsilon_0}\\), with \\(Q_{\\text{enc}}(r) = \\int_0^r \\rho(r\')\\,4\\pi r\'^2\\,dr\'\\) in spherical symmetry.',
      'يتوقف التدفق الصافي عبر أي سطح مغلق على الشحنة المحصورة فقط \\(Q_{\\text{enc}}/\\varepsilon_0\\).',
    ],
    fig1: { type: 'plot', title: 'Uniform Insulating Sphere E(r)/E(R): Linear Inside, 1/r² Outside', xl: [0, 3.5], yl: [0, 1.2], fns: [{ expr: 'x<1 ? x : 1/(x^2)', color: '#0284c7' }], pts: [[1, 1], [2, 0.25]] },
    fig1Cap: ['Inside a uniform insulating sphere E(r) grows linearly with r; outside r > R it falls as 1/r².', 'يتزايد المجال خطياً داخل كرة عازلة منتظمة ثم يتناقص وفق 1/r² خارجها.'],
    core: [
      'Inside a solid uniform sphere of density \\(\\rho\\), \\(E(r) = \\frac{\\rho r}{3\\varepsilon_0}\\). Inside a uniform infinite solid cylinder, \\(E(r) = \\frac{\\rho r}{2\\varepsilon_0}\\) and outside \\(E(r) = \\frac{\\lambda}{2\\pi\\varepsilon_0 r}\\).',
      'داخل كرة عازلة منتظمة \\(E = \\rho r/(3\\varepsilon_0)\\)، وداخل أسطوانة منتظمة \\(E = \\rho r/(2\\varepsilon_0)\\) وخارجها \\(\\lambda/(2\\pi\\varepsilon_0 r)\\).',
    ],
    thm: [
      'Electrostatic Equilibrium & Induced Surface Charges on Shells',
      'الاتزان الكهروستاتيكي والشحنات المستحثة على القشرات الموصلة',
      'Inside the metal of any conductor in static equilibrium, \\(\\vec{E} = 0\\); a Gaussian surface buried inside the conductor proves \\(Q_{\\text{enc}} = 0\\), forcing exact opposite charge \\(-q_{\\text{cav}}\\) onto the cavity wall.',
      'داخل معدن أي موصل متزن ساكن ينعدم المجال، مما يجبر جدار التجويف الداخلي على حمل شحنة مساوية ومعاكسة للشحنة المحصورة.',
    ],
    exp: {
      canvasId: 'apphyscemU2Canvas',
      titleEn: 'Interactive Gauss\'s Law Symmetry & E(r) Explorer',
      titleAr: 'مستكشف قانون غاوس ومنحنيات المجال التفاعلي',
      ariaEn: 'Interactive Gauss law spherical uniform non-uniform and cylindrical E(r) explorer',
      ariaAr: 'مستكشف تفاعلي لمنحنيات المجال الكهربائي بقانون غاوس',
      capEn: 'Geometry selector (Uniform Sphere, ρ∝r Sphere, Cylinder), probe r/R, Q_enc/Q and E/E(R)',
      capAr: 'نوع الهندسة ونسبة نصف القطر والشحنة المحصورة والمجال المعياري',
      controls: [
        { id: 'apphyscemU2Geo', labelEn: 'Geometry', labelAr: 'الهندسة', kind: 'select', value: 'sphere', options: [{ value: 'sphere', en: 'Uniform Sphere (ρ=const)', ar: 'كرة منتظمة' }, { value: 'nonunif', en: 'Non-Uniform Sphere (ρ∝r)', ar: 'كرة غير منتظمة ρ∝r' }, { value: 'cyl', en: 'Solid Cylinder (ρ=const)', ar: 'أسطوانة صلبة منتظمة' }] },
        { id: 'apphyscemU2R', labelEn: 'Probe r / R', labelAr: 'الموضع r / R', min: 0.2, max: 3.0, value: 1.0, step: 0.1, dispId: 'apphyscemU2RVal', dispVal: '1.00 R' },
      ],
      readouts: [
        ['apphyscemU2Qenc', 'Enclosed Q_enc / Q', 'نسبة الشحنة المحصورة', '1.00'],
        ['apphyscemU2E', 'Field E(r) / E(R)', 'المجال المعياري E(r)/E(R)', '1.00'],
        ['apphyscemU2Regime', 'Region & Scaling', 'المنطقة والتناسب', 'Surface (r = R)'],
      ],
      noteEn: 'For ρ(r) ∝ r, enclosed charge inside scales as r⁴ so interior field scales quadratically as E ∝ r²!',
      noteAr: 'عندما ρ(r) ∝ r تتناسب الشحنة المحصورة مع r⁴ فيتناسب المجال الداخلي تربيعياً مع r²!',
    },
    fig2: { type: 'plot', title: 'Infinite Solid Cylinder E(r)/E(R): Linear Inside, 1/r Outside', xl: [0, 3.5], yl: [0, 1.2], fns: [{ expr: 'x<1 ? x : 1/x', color: '#059669' }], pts: [[1, 1], [2, 0.5]] },
    fig2Cap: ['Infinite solid cylinder field decays more slowly outside (1/r) than a spherical source (1/r²).', 'يتناقص مجال الأسطوانة خارجياً وفق 1/r وهو أبطأ من التربيع العكسي للكرة.'],
    deep: [
      'For any radially varying spherical density \\(\\rho(r) = \\alpha r^n\\), integrating \\(Q_{\\text{enc}} = \\int_0^r \\alpha r\'^n (4\\pi r\'^2 dr\') = \\frac{4\\pi\\alpha}{n+3}r^{n+3}\\) gives \\(E(r) = \\frac{\\alpha}{(n+3)\\varepsilon_0}r^{n+1}\\) for \\(r < R\\).',
      'للكثافة الكروية \\(\\rho(r) = \\alpha r^n\\) يعطي التكامل مجالاً داخلياً \\(E(r) = \\frac{\\alpha}{(n+3)\\varepsilon_0}r^{n+1}\\).',
    ],
    warn: [
      'AP FRQ Pitfall · Multiplying Variable ρ(r) by Sphere Volume',
      'خطأ شائع · ضرب الكثافة المتغيرة في حجم الكرة مباشرة',
      'Never compute \\(Q_{\\text{enc}} = \\rho(r)\\cdot\\frac{4}{3}\\pi r^3\\) when \\(\\rho\\) depends on \\(r\\); you must integrate spherical shells \\(dV = 4\\pi r^2 dr\\) (or cylindrical shells \\(dV = 2\\pi r L\\,dr\\)).',
      'لا تضرب الكثافة المتغيرة في الحجم الكلي؛ كامل القشرات الكروية \\(4\\pi r^2 dr\\) دائماً.',
    ],
    pf: [
      'Calculus Proof · Non-Uniform Sphere ρ(r) = αr',
      'برهان · مجال كرة كثافتها ρ(r) = αr',
      '\\(Q_{\\text{enc}}(r) = \\int_0^r (\\alpha r\')(4\\pi r\'^2\\,dr\') = \\pi\\alpha r^4\\). Applying \\(E(4\\pi r^2) = Q_{\\text{enc}}/\\varepsilon_0\\) yields \\(E(r) = \\frac{\\alpha r^2}{4\\varepsilon_0}\\).',
      'بتكامل \\(4\\pi\\alpha r\'^3 dr\'\\) ينتج \\(\\pi\\alpha r^4\\) وبقسمته على \\(4\\pi\\varepsilon_0 r^2\\) ينتج \\(\\alpha r^2/(4\\varepsilon_0)\\).',
    ],
    tip: [
      'Exam Strategy · Sketching Piecewise E(r) Across Concentric Shells',
      'استراتيجية · رسم منحنى E(r) للقشرات المتراكزة',
      'Label every boundary radius \\(a, b, c\\), draw \\(E = 0\\) explicitly inside every conducting wall, and show vertical jump discontinuities wherever a thin surface charge \\(\\sigma\\) sits.',
      'حدد أنصاف الأقطار على المحور وضع E=0 داخل جدران الموصل وأوضح القفزات عند السطوح المشحونة.',
    ],
    table: [
      'Gaussian Surface Symmetry Reference',
      'مرجع السطوح الغاوسية حسب التماثل',
      [['Symmetry', 'التماثل'], ['Surface Area', 'مساحة السطح'], ['Exterior Field', 'المجال الخارجي']],
      [
        [['Spherical (Q)', 'كروي'], ['4πr²', '4πr²'], ['Q / (4πε₀ r²)', 'Q / (4πε₀ r²)']],
        [['Cylindrical (λ)', 'أسطواني'], ['2πrL', '2πrL'], ['λ / (2πε₀ r)', 'λ / (2πε₀ r)']],
        [['Non-conducting sheet (σ)', 'صفيحة عازلة'], ['2A (both caps)', '2A (قاعدتان)'], ['σ / (2ε₀)', 'σ / (2ε₀)']],
      ],
    ],
    cards: [
      ['Gauss\'s Law', 'قانون غاوس', '\\(\\oint \\vec{E}\\cdot d\\vec{A} = Q_{\\text{enc}}/\\varepsilon_0\\)', '\\(\\oint \\vec{E}\\cdot d\\vec{A} = Q_{\\text{enc}}/\\varepsilon_0\\)'],
      ['Uniform Sphere (r<R)', 'داخل كرة منتظمة', '\\(E = \\frac{\\rho r}{3\\varepsilon_0} = \\frac{kQr}{R^3}\\)', '\\(E = \\frac{\\rho r}{3\\varepsilon_0}\\)'],
      ['Infinite Line Charge', 'خط شحنة لانهائي', '\\(E = \\frac{\\lambda}{2\\pi\\varepsilon_0 r}\\)', '\\(E = \\frac{\\lambda}{2\\pi\\varepsilon_0 r}\\)'],
      ['Conductor Surface E', 'مجال سطح موصل', '\\(E = \\sigma/\\varepsilon_0\\)', '\\(E = \\sigma/\\varepsilon_0\\)'],
      ['Spherical Volume Element', 'عنصر الحجم الكروي', '\\(dV = 4\\pi r^2\\,dr\\)', '\\(dV = 4\\pi r^2\\,dr\\)'],
    ],
    worked: [
      ['Non-Uniform Spherical Density', 'كثافة شحنة كروية غير منتظمة', 'A sphere of radius \\(R\\) has \\(\\rho(r) = \\alpha r\\). Find \\(E(r)\\) for \\(r < R\\).', 'كرة كثافتها \\(\\rho(r) = \\alpha r\\). أوجد \\(E(r)\\) داخلها.', '\\(Q_{\\text{enc}} = \\int_0^r \\alpha r\'(4\\pi r\'^2 dr\') = \\pi\\alpha r^4 \\Rightarrow E = \\frac{\\pi\\alpha r^4}{4\\pi\\varepsilon_0 r^2} = \\frac{\\alpha r^2}{4\\varepsilon_0}\\).', '\\(E(r) = \\frac{\\alpha r^2}{4\\varepsilon_0}\\).'],
      ['Concentric Conducting Shell', 'قشرة كروية موصلة متحدة المركز', 'A \\(+4\\,\\mu\\text{C}\\) charge sits inside a neutral conducting spherical shell. Find charges on its inner and outer surfaces.', 'شحنة \\(+4\\,\\mu\\text{C}\\) داخل قشرة موصلة متعادلة. أوجد شحنتي السطحين الداخلي والخارجي.', 'Inside metal \\(E = 0 \\Rightarrow Q_{\\text{enc}} = 0 \\Rightarrow q_{\\text{in}} = -4\\,\\mu\\text{C}\\); conservation gives \\(q_{\\text{out}} = +4\\,\\mu\\text{C}\\).', 'السطح الداخلي \\(-4\\,\\mu\\text{C}\\) والخارجي \\(+4\\,\\mu\\text{C}\\).'],
      ['Solid Insulating Cylinder', 'أسطوانة عازلة صلبة', 'An infinite solid cylinder has uniform density \\(\\rho\\). Find \\(E(r)\\) for \\(r < R\\).', 'أسطوانة صلبة لانهائية كثافتها \\(\\rho\\). أوجد المجال داخلها.', '\\(E(2\\pi rL) = \\rho(\\pi r^2 L)/\\varepsilon_0 \\Rightarrow E = \\frac{\\rho r}{2\\varepsilon_0}\\).', '\\(E = \\frac{\\rho r}{2\\varepsilon_0}\\).'],
      ['Flux Through One Cube Face', 'التدفق عبر وجه واحد لمكعب', 'A point charge \\(q\\) sits at the center of a cube. Find flux through one face.', 'شحنة نقطية q في مركز مكعب. أوجد التدفق عبر وجه واحد.', 'By 6-fold symmetry, \\(\\Phi_{\\text{face}} = \\frac{q}{6\\varepsilon_0}\\).', 'بالتماثل \\(\\Phi = \\frac{q}{6\\varepsilon_0}\\).'],
    ],
    practice: [
      ['A uniform insulating sphere has surface field \\(E_0\\). Find \\(E\\) at \\(r = R/2\\).', 'كرة عازلة منتظمة مجالها السطحي \\(E_0\\). أوجد المجال عند \\(r = R/2\\).', '\\(E(R/2) = E_0/2\\) because \\(E \\propto r\\) inside.', '\\(E = E_0/2\\).', [['Inside uniform sphere E ∝ r.', 'داخلياً E ∝ r.'], ['Evaluate at r = R/2.', 'عوّض r = R/2.'], ['E₀/2.', 'E₀/2.']]],
      ['A sphere has \\(\\rho(r) = \\beta/r\\). Find \\(E(r)\\) inside the sphere.', 'كرة كثافتها \\(\\rho(r) = \\beta/r\\). أوجد \\(E(r)\\) داخلها.', '\\(Q_{\\text{enc}} = \\int_0^r (\\beta/r\')(4\\pi r\'^2 dr\') = 2\\pi\\beta r^2 \\Rightarrow E = \\frac{\\beta}{2\\varepsilon_0}\\) (constant!).', '\\(E = \\frac{\\beta}{2\\varepsilon_0}\\) ثابت لا يعتمد على r.', [['Integrate 4πβr dr -> 2πβr².', 'التكامل يعطي 2πβr².'], ['Divide by 4πε₀r².', 'اقسم على 4πε₀r².'], ['r² cancels -> constant β/(2ε₀).', 'يختصر r² فيصبح ثابتاً.']]],
      ['Two parallel infinite non-conducting sheets carry \\(+\\sigma\\) and \\(-\\sigma\\). Find \\(E\\) between them.', 'صفيحتان عازلتان متوازيتان بكثافتين \\(+\\sigma\\) و\\(-\\sigma\\). أوجد المجال بينهما.', 'Each contributes \\(\\sigma/(2\\varepsilon_0)\\) in the same direction between the plates, summing to \\(E = \\sigma/\\varepsilon_0\\).', '\\(E = \\sigma/\\varepsilon_0\\).', [['Each sheet gives σ/(2ε₀).', 'كل صفيحة تعطي σ/(2ε₀).'], ['Fields add between sheets.', 'المجالان يجمعان بينهما.'], ['Total σ/ε₀.', 'المجموع σ/ε₀.']]],
      ['A point charge \\(+q\\) sits at one corner of a cube. Find total flux exiting the cube.', 'شحنة \\(+q\\) عند رأس مكعب. أوجد التدفق الكلي الخارج من المكعب.', '8 cubes symmetrically surround the corner, so the cube captures \\(\\Phi = q/(8\\varepsilon_0)\\).', '\\(\\Phi = q/(8\\varepsilon_0)\\).', [['Surround corner with 8 cubes.', 'أحط الرأس بـ 8 مكعبات.'], ['Total flux is q/ε₀.', 'التدفق الكلي q/ε₀.'], ['Divide by 8 -> q/(8ε₀).', 'اقسم على 8.']]],
      ['What is \\(E\\) inside a hollow uniformly charged spherical shell of total charge \\(Q\\)?', 'ما قيمة E داخل قشرة كروية مجوفة مشحونة بانتظام؟', '\\(E = 0\\) everywhere inside since a concentric Gaussian sphere encloses \\(Q_{\\text{enc}} = 0\\).', '\\(E = 0\\) لانعدام الشحنة المحصورة.', [['Draw concentric Gaussian sphere r < R.', 'ارسم كرة غاوس r < R.'], ['Q_enc = 0.', 'الشحنة المحصورة صفر.'], ['E = 0.', 'المجال صفر.']]],
    ],
  },
  {
    id: 'apphyscem-u3',
    titleEn: 'Electric Potential, Gradients & Electrostatic Energy',
    titleAr: 'الجهد الكهربائي والتدرج وطاقة الوضع الكهروستاتيكية',
    railEn: '3. Potential & Gradients',
    railAr: '3. الجهد والتدرج',
    unitBadge: 'CED Unit 9',
    weightBadge: '10–15%',
    domain: 'Unit 9 · Electric Potential',
    introEn: 'Electric potential \\(V\\) simplifies multi-charge and continuous electrostatics to scalar integrals while linking directly to electric fields via the negative gradient \\(\\vec{E} = -\\nabla V\\).',
    introAr: 'يبسّط الجهد الكهربائي المسائل المتصلة إلى تكاملات قياسية ويربطها بالمجال عبر التدرج السالب \\(\\vec{E} = -\\nabla V\\).',
    def: [
      'Definition · Line-Integral Potential & Partial-Derivative Gradient',
      'تعريف · الجهد بالتكامل الخطي وتدرج المجال',
      '\\(\\Delta V = V_B - V_A = -\\int_A^B \\vec{E}\\cdot d\\vec{r}\\), inversely \\(E_x = -\\frac{\\partial V}{\\partial x}\\), \\(E_y = -\\frac{\\partial V}{\\partial y}\\), \\(E_z = -\\frac{\\partial V}{\\partial z}\\), and scalar integral \\(V = k\\int \\frac{dq}{r}\\).',
      'فرق الجهد هو سالب تكامل المجال الخطي، ومركبات المجال هي سالب المشتقات الجزئية للجهد.',
    ],
    fig1: { type: 'plot', title: 'Uniform Insulating Sphere Potential V(r)/(kQ/R): V(0) = 1.5 kQ/R', xl: [0, 3.5], yl: [0, 1.65], fns: [{ expr: 'x<1 ? 0.5*(3 - x^2) : 1/x', color: '#0284c7' }], pts: [[0, 1.5], [1, 1]] },
    fig1Cap: ['Potential of a uniform insulating sphere rises parabolically inside to 1.5 kQ/R at the center.', 'يرتفع جهد كرة عازلة منتظمة بشكل قطع مكافئ ليبلغ 1.5 kQ/R في المركز.'],
    core: [
      'Because \\(\\vec{E}\\) is conservative, potential is path-independent and continuous across boundaries even where \\(E\\) jumps. Inside a uniform insulating sphere, integrating \\(E = kQr/R^3\\) from \\(R\\) to \\(r\\) adds \\(\\frac{kQ}{2R}(1 - r^2/R^2)\\) to the surface potential \\(kQ/R\\).',
      'الجهد مستمر عند الحدود حتى عند قفزات المجال؛ وداخل كرة عازلة منتظمة يساوي \\(\\frac{kQ}{2R}(3 - r^2/R^2)\\).',
    ],
    thm: [
      'Coaxial Logarithmic Potential & Equipotential Orthogonality',
      'الجهد اللوغاريتمي المحوري وتعامد سطوح تساوي الجهد',
      'For cylindrical symmetry \\(E = \\lambda/(2\\pi\\varepsilon_0 r)\\), integrating radially gives \\(V(a) - V(b) = \\frac{\\lambda}{2\\pi\\varepsilon_0}\\ln(b/a)\\). Field lines always cross equipotential surfaces orthogonally toward lower \\(V\\).',
      'للتماثل الأسطواني يعطي التكامل فرق جهد لوغاريتمياً، وتتقاطع خطوط المجال عمودياً مع سطوح تساوي الجهد نحو الجهد الأقل.',
    ],
    exp: {
      canvasId: 'apphyscemU3Canvas',
      titleEn: 'Interactive Potential V(r) & Gradient E = -dV/dr Lab',
      titleAr: 'مختبر الجهد الكهربائي وتدرج المجال التفاعلي',
      ariaEn: 'Interactive conducting vs insulating sphere potential and electric field explorer',
      ariaAr: 'مستكشف تفاعلي لمقارنة جهد ومجال الكرة الموصلة والعازلة',
      capEn: 'Charge Q, radius R, surface potential V(R), insulating center V(0), and surface field E(R)',
      capAr: 'الشحنة ونصف القطر وجهد السطح وجهد المركز ومجال السطح',
      controls: [
        { id: 'apphyscemU3Q', labelEn: 'Charge Q (nC)', labelAr: 'الشحنة Q (nC)', min: 1, max: 12, value: 6, step: 1, dispId: 'apphyscemU3QVal', dispVal: '6 nC' },
        { id: 'apphyscemU3A', labelEn: 'Radius R (m)', labelAr: 'نصف القطر R', min: 0.5, max: 3.0, value: 1.5, step: 0.25, dispId: 'apphyscemU3AVal', dispVal: '1.50 m' },
      ],
      readouts: [
        ['apphyscemU3Vs', 'Surface V(R)', 'جهد السطح V(R)', '36.0 V'],
        ['apphyscemU3V0', 'Insulating Center V(0)', 'جهد مركز العازل', '54.0 V'],
        ['apphyscemU3E', 'Surface Field E(R)', 'مجال السطح E(R)', '24.0 V/m'],
      ],
      noteEn: 'Inside a conducting sphere V stays flat at V(R), whereas inside an insulating sphere V rises 50% higher to 1.5 V(R)!',
      noteAr: 'يبقى الجهد ثابتاً داخل الكرة الموصلة بينما يرتفع بمقدار 50% في مركز الكرة العازلة المنتظمة.',
    },
    fig2: { type: 'plot', title: 'Potential V(x)=x²-3x vs Negative Gradient E_x=3-2x', xl: [-2, 4], yl: [-5, 7], fns: [{ expr: 'x^2 - 3*x', color: '#0284c7' }, { expr: '3 - 2*x', color: '#dc2626' }], pts: [[1.5, -2.25], [1.5, 0]] },
    fig2Cap: ['Electric field E_x = -dV/dx crosses zero precisely at the minimum of potential V(x).', 'ينعدم المجال الكهربائي تماماً عند نقطة النهاية الصغرى للجهد.'],
    deep: [
      'Total electrostatic potential energy of a discrete collection of point charges equals \\(U = \\sum_{i<j} \\frac{k q_i q_j}{r_{ij}}\\), which equals the work done by an external agent assembling them from infinity at constant speed.',
      'طاقة الوضع الكلية لمجموعة شحنات تساوي مجموع طاقات جميع الأزواج الفريدة وتعادل شغل التجميع من اللانهاية.',
    ],
    warn: [
      'AP FRQ Pitfall · Assuming V = 0 Inside a Charged Conductor',
      'خطأ شائع · افتراض أن الجهد صفر داخل موصل مشحون',
      '\\(E = 0\\) inside a conductor implies \\(dV/dr = 0\\) (constant \\(V\\)), NOT \\(V = 0\\)! Its interior potential equals its surface potential \\(V(R)\\).',
      'انعدام المجال داخل الموصل يعني ثبات الجهد لا انعدامه؛ فجهده الداخلي يساوي جهد سطحه.',
    ],
    pf: [
      'Calculus Proof · Center Potential of a Uniform Insulating Sphere',
      'برهان · جهد مركز كرة عازلة منتظمة',
      '\\(V(0) - V(R) = -\\int_R^0 \\frac{kQr}{R^3}\\,dr = +\\frac{kQ}{R^3}\\left[\\frac{r^2}{2}\\right]_0^R = \\frac{kQ}{2R}\\). Adding \\(V(R) = \\frac{kQ}{R}\\) gives \\(V(0) = \\frac{3kQ}{2R}\\).',
      'بإضافة تكامل المجال الداخلي \\(kQ/(2R)\\) إلى جهد السطح \\(kQ/R\\) ينتج \\(3kQ/(2R)\\).',
    ],
    tip: [
      'Exam Strategy · Integrate From Infinity Inward Piece-by-Piece',
      'استراتيجية · التكامل من اللانهاية نحو الداخل قطعة قطعة',
      'For concentric spherical shells, compute \\(V\\) by summing \\(kQ_i/R_i\\) from shells outside \\(r\\) plus \\(kQ_j/r\\) from shells inside \\(r\\) — fast, exact, and error-free.',
      'للقشرات الكروية المتراكزة اجمع \\(kQ_i/R_i\\) للقشرات المحيطة و\\(kQ_j/r\\) للقشرات الداخلية.',
    ],
    table: [
      'Electric Potential & Gradient Summary',
      'ملخص الجهد الكهربائي وتدرج المجال',
      [['System', 'النظام'], ['Potential V', 'الجهد V'], ['Field E = -dV/dr', 'المجال E']],
      [
        [['Conducting sphere (r<R)', 'كرة موصلة داخلياً'], ['kQ / R (const)', 'kQ / R (ثابت)'], ['0', '0']],
        [['Uniform insulator (r<R)', 'عازل كروي منتظم'], ['(kQ/2R)(3 - r²/R²)', '(kQ/2R)(3 - r²/R²)'], ['kQr / R³', 'kQr / R³']],
        [['Charged ring on axis', 'حلقة على محورها'], ['kQ / √(x²+R²)', 'kQ / √(x²+R²)'], ['kQx / (x²+R²)^(3/2)', 'kQx / (x²+R²)^(3/2)']],
      ],
    ],
    cards: [
      ['Potential Difference', 'فرق الجهد الخطي', '\\(\\Delta V = -\\int \\vec{E}\\cdot d\\vec{r}\\)', '\\(\\Delta V = -\\int \\vec{E}\\cdot d\\vec{r}\\)'],
      ['Electric Field Gradient', 'المجال من تدرج الجهد', '\\(E_x = -\\partial V/\\partial x\\)', '\\(E_x = -\\partial V/\\partial x\\)'],
      ['Insulating Sphere V(0)', 'جهد مركز كرة عازلة', '\\(V(0) = \\frac{3}{2}\\frac{kQ}{R}\\)', '\\(V(0) = \\frac{3}{2}\\frac{kQ}{R}\\)'],
      ['Coaxial Potential Drop', 'فرق الجهد المحوري', '\\(\\Delta V = \\frac{\\lambda}{2\\pi\\varepsilon_0}\\ln(b/a)\\)', '\\(\\Delta V = \\frac{\\lambda}{2\\pi\\varepsilon_0}\\ln(b/a)\\)'],
      ['Assembly Energy', 'طاقة تجميع شحنتين', '\\(U = k q_1 q_2 / r\\)', '\\(U = k q_1 q_2 / r\\)'],
    ],
    worked: [
      ['2D Potential Gradient', 'تدرج جهد ثنائي الأبعاد', 'Given \\(V(x,y) = 4x^2y - 6y\\,\\text{V}\\), find \\(\\vec{E}\\) at \\((1, 2)\\,\\text{m}\\).', 'إذا كان \\(V(x,y) = 4x^2y - 6y\\), أوجد المجال عند (1,2).', '\\(E_x = -8xy = -16\\,\\text{V/m}\\), \\(E_y = -(4x^2-6) = +2\\,\\text{V/m}\\).', '\\(E_x = -16\\,\\text{V/m}\\) و\\(E_y = +2\\,\\text{V/m}\\).'],
      ['Insulating Sphere Center V', 'جهد مركز كرة عازلة', 'A uniform insulating sphere has surface potential \\(V(R) = 40\\,\\text{V}\\). Find \\(V(0)\\).', 'كرة عازلة منتظمة جهد سطحها 40 V. أوجد جهد مركزها.', '\\(V(0) = 1.5 V(R) = 60\\,\\text{V}\\).', '\\(V(0) = 60\\,\\text{V}\\).'],
      ['Coaxial Potential Difference', 'فرق الجهد بين أسطوانتين', 'A coaxial cable has \\(\\lambda/(2\\pi\\varepsilon_0) = 10\\,\\text{V}\\), \\(a = 1\\,\\text{cm}\\), \\(b = e^2\\,\\text{cm}\\). Find \\(\\Delta V\\).', 'كابل محوري نصفا قطريه 1 cm و\\(e^2\\,\\text{cm}\\). أوجد فرق الجهد.', '\\(\\Delta V = 10\\ln(e^2) = 20\\,\\text{V}\\).', '\\(\\Delta V = 20\\,\\text{V}\\).'],
      ['Ring Axial Potential', 'جهد حلقة مشحونة', 'A ring of charge \\(Q = 5\\,\\text{nC}\\) and radius \\(R = 3\\,\\text{m}\\) lies in the \\(yz\\)-plane. Find \\(V\\) at \\(x = 4\\,\\text{m}\\).', 'حلقة شحنتها 5 nC ونصف قطرها 3 m. أوجد الجهد عند x=4 m.', '\\(r = \\sqrt{3^2+4^2} = 5\\,\\text{m}\\), so \\(V = \\frac{kQ}{r} = \\frac{45}{5} = 9.0\\,\\text{V}\\).', '\\(V = 9.0\\,\\text{V}\\).'],
    ],
    practice: [
      ['Given \\(V(x) = 5x^3 - 10x\\,\\text{V}\\), find \\(E_x\\) at \\(x = 2\\,\\text{m}\\).', 'إذا كان \\(V(x) = 5x^3 - 10x\\) أوجد \\(E_x\\) عند x=2 m.', '\\(E_x = -(15x^2 - 10) = -(60 - 10) = -50\\,\\text{V/m}\\).', '\\(E_x = -50\\,\\text{V/m}\\).', [['Differentiate V(x) -> 15x²-10.', 'اشتق الجهد.'], ['Negate for E_x = -dV/dx.', 'اضرب بسالب.'], ['Substitute x = 2 -> -50 V/m.', 'عوض x=2.']]],
      ['A conducting sphere has surface potential \\(100\\,\\text{V}\\). What is \\(V\\) at \\(r = R/3\\)?', 'كرة موصلة جهد سطحها 100 V. ما الجهد عند r = R/3؟', '\\(100\\,\\text{V}\\) because \\(E = 0\\) inside keeps potential uniform.', '\\(100\\,\\text{V}\\) لثبات الجهد داخل الموصل.', [['Inside conductor E = 0.', 'داخل الموصل E = 0.'], ['ΔV = -∫ E dr = 0.', 'فرق الجهد الداخلي صفر.'], ['V stays 100 V.', 'يبقى 100 فولت.']]],
      ['If \\(E_r = -6r\\,\\text{V/m}\\) and \\(V(0) = 10\\,\\text{V}\\), find \\(V(2)\\).', 'إذا كان \\(E_r = -6r\\) و\\(V(0)=10\\,\\text{V}\\) أوجد V(2).', '\\(V(2) = 10 - \\int_0^2 (-6r)\\,dr = 10 + 12 = 22\\,\\text{V}\\).', '\\(V(2) = 22\\,\\text{V}\\).', [['V(2)-V(0) = -∫₀² (-6r) dr.', 'كامل -E_r من 0 إلى 2.'], ['= +[3r²]₀² = +12 V.', 'التكامل +12 فولت.'], ['10 + 12 = 22 V.', 'المجموع 22 فولت.']]],
      ['Three equal charges \\(+q\\) sit at vertices of an equilateral triangle of side \\(a\\). Find total \\(U\\).', 'ثلاث شحنات +q على رؤوس مثلث متساوي الأضلاع ضلعه a. أوجد U الكلية.', 'Three distinct pairs contribute \\(3kq^2/a\\).', '\\(U = 3kq^2/a\\).', [['Count unique pairs: 3.', 'عدد الأزواج الفريدة 3.'], ['Each pair gives kq²/a.', 'كل زوج kq²/a.'], ['Sum = 3kq²/a.', 'المجموع 3kq²/a.']]],
      ['An electron accelerates from rest across \\(\\Delta V = +200\\,\\text{V}\\). Find kinetic energy in eV.', 'إلكترون يتسارع من السكون عبر 200 V. أوجد طاقته الحركية بـ eV.', '\\(K = |q\\Delta V| = 200\\,\\text{eV}\\).', '\\(K = 200\\,\\text{eV}\\).', [['Use K = |q ΔV|.', 'استخدم K = |q ΔV|.'], ['1 e × 200 V.', '1 e × 200 V.'], ['200 eV.', '200 eV.']]],
    ],
  },
  {
    id: 'apphyscem-u4',
    titleEn: 'Conductors, Capacitors & Dielectrics',
    titleAr: 'الموصلات والمكثفات والمواد العازلة',
    railEn: '4. Capacitors & Dielectrics',
    railAr: '4. المكثفات والعوازل',
    unitBadge: 'CED Unit 10',
    weightBadge: '10–15%',
    domain: 'Unit 10 · Conductors & Capacitance',
    introEn: 'Derive cylindrical and spherical capacitances from Gauss\'s Law and potential integrals, evaluate electric field energy density \\(u_E = \\frac{1}{2}\\kappa\\varepsilon_0 E^2\\), and contrast isolated vs battery-connected dielectric insertion.',
    introAr: 'اشتق سعات المكثفات الأسطوانية والكروية وتتبع كثافة الطاقة الكهربائية وقارن إدخال العازل عند العزل مقابل التوصيل بالبطارية.',
    def: [
      'Definition · Geometric Capacitance & Energy Density',
      'تعريف · السعة الهندسية وكثافة الطاقة الكهربائية',
      '\\(C = Q/\\Delta V\\) depends purely on geometry and dielectric \\(\\kappa\\): \\(C_{\\text{cyl}} = \\frac{2\\pi\\varepsilon_0 L}{\\ln(b/a)}\\), \\(C_{\\text{sph}} = 4\\pi\\varepsilon_0\\frac{ab}{b-a}\\), and energy density \\(u_E = \\frac{1}{2}\\kappa\\varepsilon_0 E^2\\).',
      'تعتمد السعة على الهندسة والعازل فقط، وتُختزن الطاقة في المجال الكهربائي بكثافة \\(\\frac{1}{2}\\kappa\\varepsilon_0 E^2\\).',
    ],
    fig1: { type: 'plot', title: 'Dielectric Insertion Energy U/U₀: Constant V (κ) vs Constant Q (1/κ)', xl: [1, 6], yl: [0, 6.2], fns: [{ expr: 'x', color: '#dc2626' }, { expr: '1/x', color: '#0284c7' }], pts: [[3, 3], [3, 0.333]] },
    fig1Cap: ['Inserting dielectric κ increases stored energy by κ when battery-connected (V fixed) but drops energy to U₀/κ when isolated (Q fixed).', 'إدخال العازل يضاعف الطاقة بمعامل κ عند ثبات الجهد ويقسمها على κ عند ثبات الشحنة.'],
    core: [
      'When two charged conducting spheres of radii \\(R_1, R_2\\) are linked by a long thin wire, charge flows until \\(V_1 = V_2 \\Rightarrow Q_1/R_1 = Q_2/R_2\\), so surface charge density \\(\\sigma = Q/(4\\pi R^2) \\propto 1/R\\) concentrates on the sharper (smaller-radius) sphere.',
      'عند توصيل كرتين موصلتين بسلك طويل يتساوى الجهد فتتركز الكثافة السطحية للشحنة على الكرة الأصغر نصف قطر.',
    ],
    thm: [
      'Partially Filled Dielectric Decomposition Theorem',
      'تحليل المكثفات المملوءة جزئياً بعازل',
      'A dielectric slab filling part of the plate area \\(A\\) (full gap \\(d\\)) acts as two capacitors in parallel; a slab filling part of the gap thickness \\(d\\) (full area \\(A\\)) acts as two capacitors in series.',
      'شريحة عازل تملأ جزءاً من المساحة تتكافأ مع توازي مكثفين، بينما تملأ جزءاً من السُمك تتكافأ مع توالي مكثفين.',
    ],
    exp: {
      canvasId: 'apphyscemU4Canvas',
      titleEn: 'Interactive Dielectric Insertion Lab (Constant-Q vs Constant-V)',
      titleAr: 'مختبر إدخال العازل التفاعلي (ثبات الشحنة مقابل الجهد)',
      ariaEn: 'Interactive dielectric constant insertion comparing isolated Q fixed vs battery V fixed',
      ariaAr: 'مستكشف تفاعلي لمقارنة إدخال العازل في مكثف معزول مقابل متصل ببطارية',
      capEn: 'Dielectric κ, connection mode, normalized C/C0, V/V0, Q/Q0, and U/U0',
      capAr: 'ثابت العزل ووضع الدائرة والنسب المعيارية للسعة والجهد والشحنة والطاقة',
      controls: [
        { id: 'apphyscemU4K', labelEn: 'Dielectric κ', labelAr: 'ثابت العزل κ', min: 1, max: 6, value: 3, step: 0.5, dispId: 'apphyscemU4KVal', dispVal: '3.0' },
        { id: 'apphyscemU4Mode', labelEn: 'Circuit State', labelAr: 'حالة الدائرة', kind: 'select', value: 'isolated', options: [{ value: 'isolated', en: 'Isolated (Q fixed)', ar: 'معزول (ثبات Q)' }, { value: 'battery', en: 'Battery Connected (V fixed)', ar: 'بطارية متصلة (ثبات V)' }] },
      ],
      readouts: [
        ['apphyscemU4C', 'Capacitance C / C₀', 'السعة C / C₀', '3.00'],
        ['apphyscemU4V', 'Voltage V / V₀', 'الجهد V / V₀', '0.33'],
        ['apphyscemU4U', 'Stored Energy U / U₀', 'الطاقة U / U₀', '0.33'],
      ],
      noteEn: 'At constant Q, energy drops as the dielectric enters, meaning the electric fringe field actively PULLS the slab inward!',
      noteAr: 'عند ثبات الشحنة تنخفض الطاقة مع دخول العازل مما يعني أن المجال يجذب شريحة العازل إلى الداخل!',
    },
    fig2: { type: 'plot', title: 'Cylindrical Capacitance C/(2πε₀L) = 1/ln(b/a)', xl: [1.2, 5], yl: [0, 6], fns: [{ expr: '1/ln(x)', color: '#7c3aed' }], pts: [[2.718, 1]] },
    fig2Cap: ['Cylindrical capacitance per unit length equals 2πε₀ when outer radius b = e·a.', 'تساوي سعة المكثف الأسطواني لوحدة الطول 2πε₀ عندما b = e·a.'],
    deep: [
      'Integrating \\(U = \\int \\frac{1}{2}\\varepsilon_0 E^2\\,dV\\) over the space between concentric shells reproduces \\(Q^2/(2C)\\) identically, proving electrostatic energy resides in the field volume rather than on the metal.',
      'تكامل كثافة الطاقة \\(\\frac{1}{2}\\varepsilon_0 E^2\\) في الحيز بين اللوحين يطابق \\(Q^2/(2C)\\) ويثبت اختزان الطاقة في المجال.',
    ],
    warn: [
      'AP FRQ Pitfall · Confusing Constant-Q vs Constant-V Dielectric Energy',
      'خطأ شائع · الخلط في تغير الطاقة عند إدخال العازل',
      'Use \\(U = Q^2/(2C)\\) when isolated (\\(U\\) drops by \\(1/\\kappa\\)) and \\(U = \\frac{1}{2}CV^2\\) when connected to a battery (\\(U\\) rises by \\(\\kappa\\)).',
      'استخدم \\(Q^2/(2C)\\) للمعزول و\\(\\frac{1}{2}CV^2\\) للمتصل بالبطارية حتى لا تخطئ اتجاه تغير الطاقة.',
    ],
    pf: [
      'Calculus Proof · Cylindrical Capacitor Formula',
      'برهان · اشتقاق سعة المكثف الأسطواني',
      'Gauss gives \\(E(r) = \\frac{Q}{2\\pi\\varepsilon_0 L r}\\). Integrating \\(\\Delta V = \\int_a^b E\\,dr = \\frac{Q}{2\\pi\\varepsilon_0 L}\\ln(b/a)\\) yields \\(C = Q/\\Delta V = \\frac{2\\pi\\varepsilon_0 L}{\\ln(b/a)}\\).',
      'بتكامل مجال غاوس الأسطواني من a إلى b نحصل على \\(\\Delta V\\) وبقسمة Q عليه تنتج السعة الأسطوانية.',
    ],
    tip: [
      'Exam Strategy · 4-Step Universal Capacitance Derivation',
      'استراتيجية · الخطوات الأربع لاشتقاق أي سعة',
      'On every capacitance FRQ: (1) assign \\(\\pm Q\\), (2) get \\(E(r)\\) via Gauss, (3) integrate \\(\\Delta V = \\int E\\,dr\\), (4) compute \\(C = Q/\\Delta V\\) and confirm \\(Q\\) cancels!',
      'افترض ±Q ثم أوجد E بغاوس ثم كامل ΔV ثم اقسم Q/ΔV وتأكد من اختصار Q.',
    ],
    table: [
      'Dielectric Insertion Comparison',
      'مقارنة أثر إدخال العازل',
      [['Quantity', 'الكمية'], ['Isolated (Q fixed)', 'معزول (ثبات Q)'], ['Battery (V fixed)', 'بطارية (ثبات V)']],
      [
        [['Capacitance C', 'السعة C'], ['κ C₀', 'κ C₀'], ['κ C₀', 'κ C₀']],
        [['Voltage V & Field E', 'الجهد والمجال'], ['V₀/κ , E₀/κ', 'V₀/κ , E₀/κ'], ['V₀ , E₀ (unchanged)', 'ثابتان']],
        [['Stored Energy U', 'الطاقة المختزنة U'], ['U₀ / κ (decreases)', 'تقل إلى U₀/κ'], ['κ U₀ (increases)', 'تزداد إلى κ U₀']],
      ],
    ],
    cards: [
      ['Cylindrical Capacitor', 'المكثف الأسطواني', '\\(C = \\frac{2\\pi\\varepsilon_0 L}{\\ln(b/a)}\\)', '\\(C = \\frac{2\\pi\\varepsilon_0 L}{\\ln(b/a)}\\)'],
      ['Spherical Capacitor', 'المكثف الكروي', '\\(C = 4\\pi\\varepsilon_0\\frac{ab}{b-a}\\)', '\\(C = 4\\pi\\varepsilon_0\\frac{ab}{b-a}\\)'],
      ['Isolated Sphere C', 'سعة كرة معزولة', '\\(C = 4\\pi\\varepsilon_0 R\\)', '\\(C = 4\\pi\\varepsilon_0 R\\)'],
      ['Electric Energy Density', 'كثافة الطاقة الكهربائية', '\\(u_E = \\frac{1}{2}\\kappa\\varepsilon_0 E^2\\)', '\\(u_E = \\frac{1}{2}\\kappa\\varepsilon_0 E^2\\)'],
      ['Connected Spheres Ratio', 'نسبة الكثافة على كرتين متصلتين', '\\(\\sigma_1/\\sigma_2 = R_2/R_1\\)', '\\(\\sigma_1/\\sigma_2 = R_2/R_1\\)'],
    ],
    worked: [
      ['Spherical Capacitor Calculation', 'حساب سعة مكثف كروي', 'A spherical capacitor has \\(a = 2\\,\\text{cm}\\) and \\(b = 4\\,\\text{cm}\\). Express \\(C\\) in terms of \\(4\\pi\\varepsilon_0\\).', 'مكثف كروي نصفا قطريه 2 cm و4 cm. عبّر عن سعته بدلالة \\(4\\pi\\varepsilon_0\\).', '\\(C = 4\\pi\\varepsilon_0\\frac{(0.02)(0.04)}{0.04-0.02} = 0.04(4\\pi\\varepsilon_0)\\,\\text{F}\\).', '\\(C = 0.04(4\\pi\\varepsilon_0)\\,\\text{F}\\).'],
      ['Two Connected Conducting Spheres', 'كرتان موصلتان متصلتان', 'A sphere of radius \\(R\\) carrying \\(12\\,\\mu\\text{C}\\) connects via a long wire to an uncharged sphere of radius \\(2R\\). Find final charges.', 'كرة نصف قطرها R وشحنتها 12 μC وُصلت بكرة متعادلة 2R. أوجد الشحنتين.', '\\(Q_1/R = Q_2/(2R) \\Rightarrow Q_2 = 2Q_1\\); with \\(Q_1+Q_2=12\\), \\(Q_1 = 4\\,\\mu\\text{C}\\) and \\(Q_2 = 8\\,\\mu\\text{C}\\).', '\\(Q_1 = 4\\,\\mu\\text{C}\\) و\\(Q_2 = 8\\,\\mu\\text{C}\\).'],
      ['Half-Area Parallel Dielectric', 'عازل يملأ نصف المساحة', 'Half the plate area of capacitor \\(C_0\\) is filled with dielectric \\(\\kappa = 5\\). Find new capacitance.', 'مُلئ نصف مساحة مكثف \\(C_0\\) بعازل \\(\\kappa = 5\\). أوجد السعة الجديدة.', 'Parallel combination: \\(C = 0.5 C_0 + 0.5(5 C_0) = 3.0 C_0\\).', '\\(C = 3.0 C_0\\).'],
      ['Half-Thickness Series Dielectric', 'عازل يملأ نصف السُمك', 'A slab \\(\\kappa = 3\\) fills thickness \\(d/2\\) across full area of \\(C_0\\). Find new capacitance.', 'شريحة عازل \\(\\kappa = 3\\) تملأ نصف السُمك \\(d/2\\). أوجد السعة الجديدة.', 'Series pair \\(C_1 = 2C_0\\) and \\(C_2 = 6C_0\\) gives \\(C = \\frac{12}{8}C_0 = 1.5 C_0\\).', '\\(C = 1.5 C_0\\).'],
    ],
    practice: [
      ['An isolated capacitor storing \\(24\\,\\text{mJ}\\) receives dielectric \\(\\kappa = 4\\). Find new energy.', 'مكثف معزول طاقته 24 mJ أُدخل فيه عازل κ=4. أوجد طاقته الجديدة.', '\\(U = U_0/\\kappa = 24/4 = 6.0\\,\\text{mJ}\\).', '\\(U = 6.0\\,\\text{mJ}\\).', [['Isolated means Q is fixed.', 'المعزول يعني ثبات Q.'], ['U = U₀/κ.', 'U = U₀/κ.'], ['24/4 = 6 mJ.', '6 ملي جول.']]],
      ['A battery-connected capacitor storing \\(10\\,\\text{mJ}\\) receives dielectric \\(\\kappa = 3\\). Find new energy.', 'مكثف متصل ببطارية طاقته 10 mJ أُدخل فيه عازل κ=3. أوجد طاقته.', '\\(U = \\kappa U_0 = 30\\,\\text{mJ}\\).', '\\(U = 30\\,\\text{mJ}\\).', [['Battery keeps V fixed.', 'البطارية تثبّت الجهد.'], ['U = κ U₀.', 'تتضاعف الطاقة بـ κ.'], ['30 mJ.', '30 ملي جول.']]],
      ['If a cylindrical capacitor doubles its length \\(L\\) at fixed \\(a, b\\), how does \\(C\\) change?', 'إذا تضاعف طول مكثف أسطواني مع ثبات a وb كيف تتغير سعته؟', '\\(C_{\\text{cyl}} \\propto L\\), so capacitance doubles (\\(2C\\)).', 'تتضاعف السعة (2C).', [['Check C = 2πε₀L/ln(b/a).', 'السعة طردية مع L.'], ['Double L -> double C.', 'مضاعفة L تضاعف C.'], ['2C.', '2C.']]],
      ['Two capacitors \\(6\\,\\mu\\text{F}\\) and \\(3\\,\\mu\\text{F}\\) are wired in series. Find \\(C_{\\text{eq}}\\).', 'مكثفان 6 μF و3 μF على التوالي. أوجد السعة المكافئة.', '\\(C_{\\text{eq}} = (6\\times 3)/(6+3) = 2.0\\,\\mu\\text{F}\\).', '\\(C_{\\text{eq}} = 2.0\\,\\mu\\text{F}\\).', [['Use product over sum.', 'حاصل الضرب على المجموع.'], ['18/9 = 2.', '18/9 = 2.'], ['2 μF.', '2 μF.']]],
      ['An isolated parallel-plate capacitor has its separation \\(d\\) doubled. What happens to \\(E\\) between the plates?', 'مكثف معزول ضوعفت المسافة d بين لوحيه. ماذا يحدث للمجال E؟', '\\(E = \\sigma/\\varepsilon_0\\) stays unchanged while \\(V = Ed\\) and \\(U\\) double.', 'يبقى المجال E ثابتاً بينما يتضاعف الجهد والطاقة.', [['Q and σ stay fixed.', 'Q وσ ثابتتان.'], ['E = σ/ε₀ has no d.', 'المجال لا يعتمد على d.'], ['E is unchanged.', 'يبقى E ثابتاً.']]],
    ],
  },
  {
    id: 'apphyscem-u5',
    titleEn: 'DC Circuits, Current Density & RC Differential Equations',
    titleAr: 'دوائر التيار المستمر وكثافة التيار ومعادلات RC التفاضلية',
    railEn: '5. DC & RC Circuits',
    railAr: '5. دوائر DC وRC',
    unitBadge: 'CED Unit 11',
    weightBadge: '15–25%',
    domain: 'Unit 11 · Electric Circuits & RC ODEs',
    introEn: 'Unit 11 links microscopic current density \\(\\vec{J} = \\sigma\\vec{E}\\) to macroscopic Ohm\'s Law, Kirchhoff\'s rules, and first-order separable RC circuit differential equations.',
    introAr: 'تربط الوحدة 11 كثافة التيار المجهرية بقانون أوم وقواعد كيرشوف والمعادلات التفاضلية من الرتبة الأولى لدوائر RC.',
    def: [
      'Definition · Current Density Integral & RC Charging ODE',
      'تعريف · تكامل كثافة التيار والمعادلة التفاضلية لشحن RC',
      'Total current \\(I = \\int \\vec{J}\\cdot d\\vec{A}\\). Kirchhoff\'s loop law yields \\(\\mathcal{E} - R\\frac{dq}{dt} - \\frac{q}{C} = 0\\), with solution \\(q(t) = C\\mathcal{E}(1 - e^{-t/RC})\\) and \\(I(t) = \\frac{\\mathcal{E}}{R}e^{-t/RC}\\).',
      'التيار الكلي هو تكامل كثافة التيار، وحل معادلة كيرشوف التفاضلية يعطي الشحن الأسي للمكثف.',
    ],
    fig1: { type: 'plot', title: 'RC Charging Transients: q(t)/Q_max & I(t)/I₀ vs t/τ', xl: [0, 5], yl: [0, 1.15], fns: [{ expr: '1 - exp(-x)', color: '#0284c7' }, { expr: 'exp(-x)', color: '#dc2626' }], pts: [[1, 0.632], [1, 0.368]] },
    fig1Cap: ['In one time constant τ = RC, capacitor charge climbs to 63.2% of Cℰ while current drops to 36.8% of ℰ/R.', 'خلال ثابت زمني واحد τ = RC تصل الشحنة إلى 63.2% ويهبط التيار إلى 36.8%.'],
    core: [
      'In multi-resistor RC networks, replace the resistive sub-network by its Thevenin resistance \\(R_{\\text{Th}}\\) (shorting ideal batteries) to obtain the exact transient time constant \\(\\tau = R_{\\text{Th}} C\\).',
      'في شبكات RC المعقدة نستخدم مقاومة ثيفينين المكافئة \\(R_{\\text{Th}}\\) لحساب الثابت الزمني الدقيق \\(\\tau = R_{\\text{Th}}C\\).',
    ],
    thm: [
      'RC Boundary Shortcuts & 50% Energy Dissipation Theorem',
      'اختصارات حدود RC ومبرهنة تبديد نصف الطاقة',
      'At \\(t = 0^+\\), an uncharged capacitor acts like a wire (\\(V_C = 0\\)); at \\(t \\to \\infty\\), it acts like an open switch (\\(I_C = 0\\)). Charging from 0 to \\(\\mathcal{E}\\) always dissipates \\(\\frac{1}{2}C\\mathcal{E}^2\\) in \\(R\\), independent of \\(R\\)!',
      'عند t=0⁺ يتصرف المكثف الفارغ كسلك وعند اللانهاية كدائرة مفتوحة، ويتبدد دوماً نصف شغل البطارية حرارة في المقاومة مهما كانت قيمتها.',
    ],
    exp: {
      canvasId: 'apphyscemU5Canvas',
      titleEn: 'Interactive RC Differential Equation & Time Constant Lab',
      titleAr: 'مختبر المعادلة التفاضلية لدائرة RC التفاعلي',
      ariaEn: 'Interactive RC circuit resistance capacitance time constant charging lab',
      ariaAr: 'مستكشف تفاعلي لدائرة RC والثابت الزمني ومنحنى الشحن',
      capEn: 'Resistance R (kΩ), capacitance C (μF), time constant τ, initial current I0, and half-time t_50',
      capAr: 'المقاومة والسعة والثابت الزمني والتيار الابتدائي وزمن النصف',
      controls: [
        { id: 'apphyscemU5R', labelEn: 'Resistance R (kΩ)', labelAr: 'المقاومة R (kΩ)', min: 1, max: 20, value: 5, step: 1, dispId: 'apphyscemU5RVal', dispVal: '5 kΩ' },
        { id: 'apphyscemU5C', labelEn: 'Capacitance C (μF)', labelAr: 'السعة C (μF)', min: 10, max: 200, value: 100, step: 10, dispId: 'apphyscemU5CVal', dispVal: '100 μF' },
      ],
      readouts: [
        ['apphyscemU5Tau', 'Time Constant τ = RC', 'الثابت الزمني τ', '0.50 s'],
        ['apphyscemU5I0', 'Initial I₀ (12 V)', 'التيار الابتدائي', '2.40 mA'],
        ['apphyscemU5T50', '50% Charge Time', 'زمن 50% شحن', '0.35 s'],
      ],
      noteEn: 'Doubling either R or C doubles τ = RC, stretching the exponential charging curve horizontally.',
      noteAr: 'مضاعفة المقاومة أو السعة تضاعف الثابت الزمني وتمدّد منحنى الشحن أفقياً.',
    },
    fig2: { type: 'plot', title: 'Maximum Power Transfer P_L/(ℰ²/r) = x/(x+1)² vs x = R_L/r', xl: [0, 5], yl: [0, 0.3], fns: [{ expr: 'x/((x+1)^2)', color: '#059669' }], pts: [[1, 0.25]] },
    fig2Cap: ['Load power peaks at P_max = ℰ²/(4r) precisely when external load R_L matches internal resistance r.', 'تبلغ قدرة الحمل ذروتها عندما تتساوى مقاومة الحمل مع المقاومة الداخلية للبطارية.'],
    deep: [
      'For a resistive conductor whose cross-section or resistivity varies continuously along \\(x\\), slice thin disks of resistance \\(dR = \\frac{\\rho(x)\\,dx}{A(x)}\\) and integrate in series from \\(0\\) to \\(L\\).',
      'لموصل متغير المقطع أو المقاومية نجزئه لشرائح رقيقة \\(dR = \\rho(x)dx/A(x)\\) ونكاملها على التوالي.',
    ],
    warn: [
      'AP FRQ Pitfall · Wrong Effective Resistance in Multi-Branch RC Circuits',
      'خطأ شائع · استخدام مقاومة خاطئة للثابت الزمني في الدوائر المتفرعة',
      'When a resistor \\(R_2\\) sits in parallel with capacitor \\(C\\) while \\(R_1\\) is in series with the battery, charging uses \\(R_{\\text{Th}} = R_1 \\parallel R_2\\), whereas discharging after opening the battery switch uses only \\(R_2\\)!',
      'في الشحن نستخدم توازي \\(R_1\\) و\\(R_2\\) أما عند فتح مفتاح البطارية فيفرغ المكثف عبر \\(R_2\\) فقط.',
    ],
    pf: [
      'Calculus Proof · Solving the RC Charging Separable ODE',
      'برهان · حل معادلة الشحن التفاضلية بفصل المتغيرات',
      'Rewrite \\(\\frac{dq}{C\\mathcal{E} - q} = \\frac{dt}{RC}\\); integrating from \\(q(0) = 0\\) yields \\(-\\ln\\left(1 - \\frac{q}{C\\mathcal{E}}\\right) = \\frac{t}{RC} \\Rightarrow q(t) = C\\mathcal{E}(1 - e^{-t/RC})\\).',
      'بفصل المتغيرات والتكامل من الصفر نحصل مباشرة على الدالة الأسية \\(C\\mathcal{E}(1-e^{-t/RC})\\).',
    ],
    tip: [
      'Exam Strategy · Linearize RC Lab Data via ln(I) vs t',
      'استراتيجية · تحويل بيانات دائرة RC خطياً برسم ln(I) ضد t',
      'Plotting \\(\\ln(I)\\) versus \\(t\\) gives a straight line of slope \\(-1/(RC)\\), letting you determine unknown capacitance \\(C = -1/(R\\cdot\\text{slope})\\) with high accuracy.',
      'رسم \\(\\ln(I)\\) مقابل الزمن يعطي خطاً مستقيماً ميله \\(-1/(RC)\\) لحساب السعة بدقة.',
    ],
    table: [
      'RC Circuit Transient Equations',
      'معادلات دوائر RC العابرة',
      [['Regime', 'الحالة'], ['Charge q(t)', 'الشحنة q(t)'], ['Current I(t)', 'التيار I(t)']],
      [
        [['Charging from 0', 'الشحن من الصفر'], ['Cℰ(1 - e^(-t/RC))', 'Cℰ(1 - e^(-t/RC))'], ['(ℰ/R) e^(-t/RC)', '(ℰ/R) e^(-t/RC)']],
        [['Discharging from Q₀', 'التفريغ من Q₀'], ['Q₀ e^(-t/RC)', 'Q₀ e^(-t/RC)'], ['-(Q₀/RC) e^(-t/RC)', '-(Q₀/RC) e^(-t/RC)']],
        [['Energy Balance (Charging)', 'موازنة الطاقة'], ['U_C = (1/2)Cℰ²', 'طاقة المكثف'], ['E_R = (1/2)Cℰ² (50%)', 'حرارة المقاومة (50%)']],
      ],
    ],
    cards: [
      ['Microscopic Ohm\'s Law', 'قانون أوم المجهري', '\\(\\vec{J} = \\sigma\\vec{E} = nq\\vec{v}_d\\)', '\\(\\vec{J} = \\sigma\\vec{E} = nq\\vec{v}_d\\)'],
      ['RC Time Constant', 'الثابت الزمني RC', '\\(\\tau = R_{\\text{Th}} C\\)', '\\(\\tau = R_{\\text{Th}} C\\)'],
      ['RC Charging Current', 'تيار شحن RC', '\\(I(t) = (\\mathcal{E}/R)e^{-t/RC}\\)', '\\(I(t) = (\\mathcal{E}/R)e^{-t/RC}\\)'],
      ['Max Power Transfer', 'شرط أقصى قدرة', '\\(R_L = r_{\\text{int}}\\)', '\\(R_L = r_{\\text{int}}\\)'],
      ['Variable Resistance', 'مقاومة موصل متغير', '\\(R = \\int_0^L \\frac{\\rho(x)}{A(x)}\\,dx\\)', '\\(R = \\int_0^L \\frac{\\rho(x)}{A(x)}\\,dx\\)'],
    ],
    worked: [
      ['Non-Uniform Wire Current', 'التيار في سلك بكثافة متغيرة', 'A wire of radius \\(R\\) has \\(J(r) = J_0(r/R)\\). Find total current \\(I\\).', 'سلك نصف قطره R وكثافة تياره \\(J_0(r/R)\\). أوجد التيار الكلي.', '\\(I = \\int_0^R J_0(r/R)(2\\pi r\\,dr) = \\frac{2}{3}\\pi R^2 J_0\\).', '\\(I = \\frac{2}{3}\\pi R^2 J_0\\).'],
      ['50% Charging Time', 'زمن الوصول إلى 50% شحن', 'An RC circuit has \\(R = 10\\,\\text{k}\\Omega\\) and \\(C = 200\\,\\mu\\text{F}\\). When does \\(q(t)\\) reach half its max value?', 'دائرة RC مقاومتها 10 kΩ وسعتها 200 μF. متى تصل الشحنة لنصف العظمى؟', '\\(\\tau = 2.0\\,\\text{s}\\); \\(1 - e^{-t/2} = 0.5 \\Rightarrow t = 2\\ln 2 = 1.39\\,\\text{s}\\).', '\\(t = 2\\ln 2 = 1.39\\,\\text{s}\\).'],
      ['Thevenin RC Time Constant', 'الثابت الزمني بثيفينين', 'Battery \\(\\mathcal{E}\\) drives \\(R\\) in series with a parallel pair \\(R \\parallel C\\). Find charging \\(\\tau\\).', 'بطارية متصلة بـ R على التوالي مع توازي R وC. أوجد الثابت الزمني.', 'Shorting battery gives \\(R_{\\text{Th}} = R \\parallel R = R/2\\), so \\(\\tau = RC/2\\).', '\\(\\tau = RC/2\\).'],
      ['Linearly Varying Resistivity', 'مقاومية متغيرة خطياً', 'A bar of length \\(L\\) and area \\(A\\) has \\(\\rho(x) = \\rho_0(1 + x/L)\\). Find \\(R\\).', 'قضيب مقاوميته \\(\\rho_0(1+x/L)\\) ومقطعه A. أوجد مقاومته.', '\\(R = \\frac{\\rho_0}{A}\\int_0^L (1 + x/L)\\,dx = \\frac{3\\rho_0 L}{2A}\\).', '\\(R = \\frac{3\\rho_0 L}{2A}\\).'],
    ],
    practice: [
      ['What fraction of battery energy becomes heat in \\(R\\) during full charging of an empty capacitor?', 'ما نسبة طاقة البطارية المتبددة حرارة أثناء الشحن الكامل لمكثف فارغ؟', '\\(1/2\\) (50%), completely independent of \\(R\\).', 'النصف (50%) بغض النظر عن قيمة المقاومة.', [['Battery work = Cℰ².', 'شغل البطارية Cℰ².'], ['Capacitor stores ½Cℰ².', 'المكثف يختزن ½Cℰ².'], ['Remaining ½ goes to R.', 'النصف الآخر حرارة.']]],
      ['Find \\(\\tau\\) for \\(R = 4\\,\\text{k}\\Omega\\) and \\(C = 50\\,\\mu\\text{F}\\).', 'أوجد الثابت الزمني لـ 4 kΩ و50 μF.', '\\(\\tau = 4000 \\times 50\\times 10^{-6} = 0.20\\,\\text{s}\\).', '\\(\\tau = 0.20\\,\\text{s}\\).', [['Multiply R by C.', 'اضرب R في C.'], ['4×10³ × 5×10⁻⁵.', '4×10³ × 5×10⁻⁵.'], ['0.20 s.', '0.20 s.']]],
      ['At \\(t = 0^+\\), an uncharged capacitor connects in series with \\(6\\,\\Omega\\) and \\(12\\,\\text{V}\\). Find \\(I(0^+)\\).', 'عند t=0⁺ وصل مكثف فارغ مع 6 Ω و12 V. أوجد التيار الابتدائي.', '\\(I(0^+) = \\mathcal{E}/R = 12/6 = 2.0\\,\\text{A}\\).', '\\(I(0^+) = 2.0\\,\\text{A}\\).', [['V_C(0⁺) = 0.', 'جهد المكثف الفارغ صفر.'], ['I₀ = 12/6.', '12/6.'], ['2.0 A.', '2.0 A.']]],
      ['A battery (\\(12\\,\\text{V}, r = 2\\,\\Omega\\)) delivers maximum power to what load \\(R_L\\)?', 'بطارية مقاومتها الداخلية 2 Ω تعطي أقصى قدرة لأي حمل \\(R_L\\)؟', '\\(R_L = r = 2.0\\,\\Omega\\).', '\\(R_L = 2.0\\,\\Omega\\).', [['Use max power transfer theorem.', 'شرط أقصى نقل قدرة.'], ['Set R_L = r.', 'R_L = r.'], ['2 Ω.', '2 Ω.']]],
      ['Write the discharging differential equation for \\(q(t)\\) across \\(R\\) and \\(C\\).', 'اكتب المعادلة التفاضلية لتفريغ مكثف C عبر مقاومة R.', '\\(R\\frac{dq}{dt} + \\frac{q}{C} = 0\\).', '\\(R\\frac{dq}{dt} + \\frac{q}{C} = 0\\).', [['Sum voltages = 0.', 'مجموع الجهود صفر.'], ['q/C + R(dq/dt) = 0.', 'q/C + R dq/dt = 0.'], ['Gives exponential decay.', 'تعطي اضمحلالاً أسياً.']]],
    ],
  },
  {
    id: 'apphyscem-u6',
    titleEn: 'Magnetic Fields, Biot-Savart & Ampère\'s Law',
    titleAr: 'المجالات المغناطيسية وقانونا بيو-سافار وأمبير',
    railEn: '6. Biot-Savart & Ampère',
    railAr: '6. بيو-سافار وأمبير',
    unitBadge: 'CED Unit 12',
    weightBadge: '15–20%',
    domain: 'Unit 12 · Magnetostatics',
    introEn: 'Magnetostatics pairs Lorentz force dynamics with the two fundamental field laws: the differential Biot-Savart Law for arbitrary arcs/loops and Ampère\'s Law for high-symmetry currents.',
    introAr: 'تجمع المغناطيسية الساكنة ديناميكا قوة لورنتز مع قانوني بيو-سافار وأمبير لحساب المجالات المغناطيسية.',
    def: [
      'Definition · Biot-Savart Law & Ampère\'s Law',
      'تعريف · قانونا بيو-سافار وأمبير',
      '\\(d\\vec{B} = \\frac{\\mu_0}{4\\pi}\\frac{I\\,d\\vec{l}\\times\\hat{r}}{r^2}\\) integrates arbitrary current paths; \\(\\oint \\vec{B}\\cdot d\\vec{l} = \\mu_0 I_{\\text{enc}}\\) extracts \\(B\\) directly for long wires, coaxial cables, ideal solenoids, and toroids.',
      'يُكامل قانون بيو-سافار المسارات المحدودة والأقواس بينما يستخرج قانون أمبير المجال للتوزيعات المتماثلة.',
    ],
    fig1: { type: 'plot', title: 'Uniform Cylindrical Wire B(r)/B(R): Linear Inside, 1/r Outside', xl: [0, 3.5], yl: [0, 1.2], fns: [{ expr: 'x<1 ? x : 1/x', color: '#0284c7' }], pts: [[1, 1], [2, 0.5]] },
    fig1Cap: ['Magnetic field of a uniform solid wire rises linearly to the surface r = R, then decays as 1/r outside.', 'يرتفع المجال المغناطيسي لسلك سميك خطياً حتى السطح ثم يتناقص وفق 1/r خارجه.'],
    core: [
      'Using Biot-Savart, a circular arc of angle \\(\\theta\\) (in radians) and radius \\(R\\) yields \\(B = \\frac{\\mu_0 I\\theta}{4\\pi R}\\). On the axis of a full loop, \\(B(x) = \\frac{\\mu_0 I R^2}{2(x^2+R^2)^{3/2}}\\).',
      'بقانون بيو-سافار ينتج القوس الدائري \\(B = \\mu_0 I\\theta/(4\\pi R)\\)، وعلى محور حلقة كاملة \\(\\mu_0 IR^2/[2(x^2+R^2)^{3/2}]\\).',
    ],
    thm: [
      'Parallel Wire Force & Ideal Solenoid/Toroid Fields',
      'القوة بين سلكين متوازيين ومجالا الملف اللولبي والحلقي',
      'Parallel currents attract (antiparallel repel) with \\(F/L = \\frac{\\mu_0 I_1 I_2}{2\\pi d}\\). Inside an ideal solenoid \\(B = \\mu_0 n I\\) (uniform), while inside a toroid \\(B = \\frac{\\mu_0 N I}{2\\pi r}\\).',
      'التيارات المتوازية تتجاذب بقوة \\(\\mu_0 I_1 I_2/(2\\pi d)\\)؛ ومجال اللولبي منتظم \\(\\mu_0 nI\\) أما الحلقي فيتناسب مع \\(1/r\\).',
    ],
    exp: {
      canvasId: 'apphyscemU6Canvas',
      titleEn: 'Interactive Ampère\'s Law Wire & Coaxial B(r) Lab',
      titleAr: 'مختبر قانون أمبير للمجال المغناطيسي التفاعلي',
      ariaEn: 'Interactive Ampere law magnetic field inside and outside cylindrical wire explorer',
      ariaAr: 'مستكشف تفاعلي لقانون أمبير والمجال المغناطيسي داخل السلك وخارجه',
      capEn: 'Current I (A), probe radius r/R, enclosed current I_enc, and magnetic field B (μT)',
      capAr: 'التيار ونسبة نصف القطر والتيار المحصور والمجال المغناطيسي',
      controls: [
        { id: 'apphyscemU6I', labelEn: 'Current I (A)', labelAr: 'التيار I (A)', min: 2, max: 20, value: 10, step: 2, dispId: 'apphyscemU6IVal', dispVal: '10 A' },
        { id: 'apphyscemU6R', labelEn: 'Probe r / R', labelAr: 'الموضع r / R', min: 0.2, max: 3.0, value: 1.0, step: 0.1, dispId: 'apphyscemU6RVal', dispVal: '1.00 R' },
      ],
      readouts: [
        ['apphyscemU6Ienc', 'Enclosed I_enc (A)', 'التيار المحصور', '10.0 A'],
        ['apphyscemU6B', 'Field B (R=1 cm)', 'المجال B (μT)', '200 μT'],
        ['apphyscemU6Regime', 'Scaling Regime', 'نمط التناسب', 'Peak at Surface'],
      ],
      noteEn: 'Inside a uniform wire I_enc = I(r/R)², so B = μ₀Ir/(2πR²) peaks cleanly at r = R!',
      noteAr: 'داخل سلك منتظم يتناسب التيار المحصور مع r² فيبلغ المجال المغناطيسي ذروته عند السطح r = R.',
    },
    fig2: { type: 'plot', title: 'Circular Current Loop Axial B(x)/B(0) = 1/(1+x²)^(3/2)', xl: [0, 3.5], yl: [0, 1.1], fns: [{ expr: '1/((1+x^2)^1.5)', color: '#059669' }], pts: [[0, 1], [1, 0.354]] },
    fig2Cap: ['Axial field of a current loop drops off as 1/x³ at large distances like a magnetic dipole μ = IA.', 'يتناقص المجال المحوري لحلقة تيار وفق 1/x³ بعيداً مثل ثنائي قطب مغناطيسي.'],
    deep: [
      'A current loop of magnetic dipole moment \\(\\vec{\\mu} = N I \\vec{A}\\) experiences torque \\(\\vec{\\tau} = \\vec{\\mu}\\times\\vec{B}\\) and potential energy \\(U = -\\vec{\\mu}\\cdot\\vec{B}\\), mirroring electric dipoles exactly.',
      'يتعرض ثنائي القطب المغناطيسي لعزم \\(\\vec{\\mu}\\times\\vec{B}\\) وطاقة وضع \\(-\\vec{\\mu}\\cdot\\vec{B}\\).',
    ],
    warn: [
      'AP FRQ Pitfall · Confusing Solenoid vs Toroid Interior Fields',
      'خطأ شائع · الخلط بين مجال الملف اللولبي والملف الحلقي',
      'Inside an ideal long solenoid \\(B = \\mu_0 n I\\) is independent of radial position \\(r\\); inside a toroid \\(B = \\mu_0 N I/(2\\pi r)\\) is stronger near the inner radius and weaker near the outer radius.',
      'مجال اللولبي منتظم لا يعتمد على r، أما مجال الحلقي فيضعف كلما زاد r.',
    ],
    pf: [
      'Calculus Proof · Non-Uniform Wire J(r) = cr',
      'برهان · قانون أمبير لسلك بكثافة تيار غير منتظمة',
      '\\(I_{\\text{enc}} = \\int_0^r (cr\')(2\\pi r\'\\,dr\') = \\frac{2\\pi c r^3}{3}\\). Setting \\(B(2\\pi r) = \\mu_0 I_{\\text{enc}}\\) yields \\(B(r) = \\frac{\\mu_0 c r^2}{3}\\) for \\(r < R\\).',
      'بتكامل \\(2\\pi c r\'^2 dr\'\\) ثم القسمة على \\(2\\pi r\\) ينتج \\(B = \\mu_0 c r^2 / 3\\).',
    ],
    tip: [
      'Exam Strategy · Straight Segments Aimed at Point P Contribute Zero',
      'استراتيجية · القطع المستقيمة الموجهة نحو النقطة تساهم بصفر',
      'In composite arc-and-wire Biot-Savart problems, any straight wire segment whose line passes through \\(P\\) has \\(d\\vec{l}\\times\\hat{r} = 0\\) — immediately cross it out and sum only the curved arcs!',
      'في مسائل الأقواس والأسلاك المركبة تتلاشى مساهمة أي قطعة مستقيمة يمر امتدادها بالنقطة P.',
    ],
    table: [
      'Magnetostatic Field Formulas',
      'صيغ المجالات المغناطيسية القياسية',
      [['Source', 'المصدر'], ['Formula', 'الصيغة'], ['Law Used', 'القانون']],
      [
        [['Circular arc (angle θ)', 'قوس دائري (زاوية θ)'], ['μ₀ I θ / (4πR)', 'μ₀ I θ / (4πR)'], ['Biot-Savart', 'بيو-سافار']],
        [['Long straight wire', 'سلك مستقيم طويل'], ['μ₀ I / (2πr)', 'μ₀ I / (2πr)'], ['Ampère', 'أمبير']],
        [['Ideal solenoid (n=N/L)', 'ملف لولبي مثالي'], ['μ₀ n I', 'μ₀ n I'], ['Ampère (rectangle)', 'أمبير']],
      ],
    ],
    cards: [
      ['Biot-Savart Law', 'قانون بيو-سافار', '\\(d\\vec{B} = \\frac{\\mu_0}{4\\pi}\\frac{I\\,d\\vec{l}\\times\\hat{r}}{r^2}\\)', '\\(d\\vec{B} = \\frac{\\mu_0}{4\\pi}\\frac{I\\,d\\vec{l}\\times\\hat{r}}{r^2}\\)'],
      ['Ampère\'s Law', 'قانون أمبير', '\\(\\oint \\vec{B}\\cdot d\\vec{l} = \\mu_0 I_{\\text{enc}}\\)', '\\(\\oint \\vec{B}\\cdot d\\vec{l} = \\mu_0 I_{\\text{enc}}\\)'],
      ['Full Loop Center B', 'مركز حلقة تيار', '\\(B = \\mu_0 I / (2R)\\)', '\\(B = \\mu_0 I / (2R)\\)'],
      ['Parallel Wire Force/L', 'قوة سلكين متوازيين', '\\(F/L = \\mu_0 I_1 I_2 / (2\\pi d)\\)', '\\(F/L = \\mu_0 I_1 I_2 / (2\\pi d)\\)'],
      ['Magnetic Dipole Torque', 'عزم ثنائي القطب', '\\(\\vec{\\tau} = \\vec{\\mu}\\times\\vec{B}\\)', '\\(\\vec{\\tau} = \\vec{\\mu}\\times\\vec{B}\\)'],
    ],
    worked: [
      ['Non-Uniform Wire Ampère', 'أمبير لسلك غير منتظم', 'A wire of radius \\(R\\) carries \\(J(r) = cr\\). Find \\(B(r)\\) for \\(r < R\\).', 'سلك كثافة تياره \\(J(r) = cr\\). أوجد B(r) داخله.', '\\(I_{\\text{enc}} = \\frac{2\\pi c r^3}{3} \\Rightarrow B(r) = \\frac{\\mu_0 c r^2}{3}\\).', '\\(B(r) = \\frac{\\mu_0 c r^2}{3}\\).'],
      ['Quarter-Circle Arc Field', 'قوس ربع دائري', 'A quarter-circle arc (\\(\\theta = \\pi/2\\)) of radius \\(R\\) carries \\(I\\). Find \\(B\\) at the center.', 'قوس ربع دائري نصف قطره R وتياره I. أوجد B في المركز.', '\\(B = \\frac{\\mu_0 I (\\pi/2)}{4\\pi R} = \\frac{\\mu_0 I}{8R}\\).', '\\(B = \\frac{\\mu_0 I}{8R}\\).'],
      ['Velocity Selector Speed', 'سرعة منتقي السرعة', 'Ions travel straight through \\(E = 4\\times 10^4\\,\\text{V/m}\\) and \\(B = 0.2\\,\\text{T}\\). Find \\(v\\).', 'أيونات تعبر بلا انحراف عبر E=4×10⁴ وB=0.2 T. أوجد سرعتها.', '\\(v = E/B = 2.0\\times 10^5\\,\\text{m/s}\\).', '\\(v = 2.0\\times 10^5\\,\\text{m/s}\\).'],
      ['Force Between Parallel Wires', 'قوة بين سلكين متوازيين', 'Two wires \\(0.10\\,\\text{m}\\) apart carry \\(5\\,\\text{A}\\) and \\(8\\,\\text{A}\\) in the same direction. Find \\(F/L\\).', 'سلكان بينهما 0.10 m يحملان 5 A و8 A بنفس الاتجاه. أوجد F/L.', '\\(F/L = \\frac{(4\\pi\\times 10^{-7})(40)}{2\\pi(0.10)} = 8.0\\times 10^{-5}\\,\\text{N/m}\\) (attractive).', '\\(F/L = 8.0\\times 10^{-5}\\,\\text{N/m}\\) تجاذباً.'],
    ],
    practice: [
      ['What is \\(B\\) at the center of a full circular loop of radius \\(R\\) carrying current \\(I\\)?', 'ما B في مركز حلقة دائرية كاملة نصف قطرها R وتيارها I؟', '\\(B = \\mu_0 I/(2R)\\).', '\\(B = \\mu_0 I/(2R)\\).', [['Use θ = 2π in arc formula.', 'عوض θ = 2π.'], ['2π/(4π) = 1/2.', '2π/4π = 1/2.'], ['μ₀I/(2R).', 'μ₀I/(2R).']]],
      ['A uniform thick wire has surface field \\(B_0\\). Find \\(B\\) at \\(r = R/4\\).', 'سلك سميك منتظم مجاله السطحي B₀. أوجد B عند r = R/4.', '\\(B = B_0/4\\) because \\(B \\propto r\\) inside.', '\\(B = B_0/4\\).', [['B ∝ r inside uniform wire.', 'داخلياً B ∝ r.'], ['Evaluate at R/4.', 'عوّض R/4.'], ['B₀/4.', 'B₀/4.']]],
      ['What is \\(B\\) outside an ideal coaxial cable carrying \\(+I\\) inside and \\(-I\\) on the outer shield?', 'ما قيمة B خارج كابل محوري تياره الداخلي +I والخارجي -I؟', '\\(B = 0\\) because \\(I_{\\text{enc}} = +I - I = 0\\).', '\\(B = 0\\) لانعدام التيار المحصور.', [['Apply Ampère outside.', 'طبق أمبير خارجياً.'], ['I_enc = +I - I = 0.', 'التيار المحصور صفر.'], ['B = 0.', 'B = 0.']]],
      ['An ideal solenoid has \\(500\\,\\text{turns/m}\\) and carries \\(4\\,\\text{A}\\). Express \\(B\\) in terms of \\(\\mu_0\\).', 'ملف لولبي فيه 500 لفة/م وتياره 4 A. عبّر عن B بدلالة \\(\\mu_0\\).', '\\(B = \\mu_0 n I = 2000\\mu_0\\,\\text{T}\\).', '\\(B = 2000\\mu_0\\,\\text{T}\\).', [['Use B = μ₀nI.', 'استخدم μ₀nI.'], ['500 × 4.', '500 × 4.'], ['2000 μ₀ T.', '2000 μ₀ T.']]],
      ['What is the Biot-Savart contribution of a straight wire segment aimed directly at point \\(P\\)?', 'ما مساهمة قطعة سلك مستقيم يمر امتدادها بالنقطة P؟', '\\(0\\) because \\(d\\vec{l}\\times\\hat{r} = 0\\).', 'صفر لأن الضرب الاتجاهي صفر.', [['Angle θ = 0° or 180°.', 'الزاوية صفر أو 180.'], ['sin θ = 0.', 'sin θ = 0.'], ['dB = 0.', 'المساهمة صفر.']]],
    ],
  },
  {
    id: 'apphyscem-u7',
    titleEn: 'Faraday\'s Law, Lenz\'s Law & RL Differential Circuits',
    titleAr: 'قانونا فاراداي ولنز ودوائر RL التفاضلية',
    railEn: '7. Faraday & RL ODEs',
    railAr: '7. فاراداي ودوائر RL',
    unitBadge: 'CED Unit 13A',
    weightBadge: '12–18%',
    domain: 'Unit 13A · Electromagnetic Induction & RL',
    introEn: 'Time-varying magnetic flux induces non-conservative electric fields, motional EMF braking ODEs, self-inductance \\(L\\), and exponential RL circuit transients.',
    introAr: 'يولّد التغير الزمني للتدفق المغناطيسي مجالات كهربائية غير محافظة ومعادلات كبح حركي وحثاً ذاتياً ودوائر RL أسية.',
    def: [
      'Definition · Faraday\'s Integral Law & RL Energization ODE',
      'تعريف · صيغة فاراداي التكاملية ومعادلة دائرة RL التفاضلية',
      '\\(\\mathcal{E} = \\oint \\vec{E}\\cdot d\\vec{l} = -\\frac{d\\Phi_B}{dt}\\). For a series RL circuit, \\(\\mathcal{E} - IR - L\\frac{dI}{dt} = 0\\) yields \\(I(t) = \\frac{\\mathcal{E}}{R}(1 - e^{-Rt/L})\\) with \\(\\tau = L/R\\).',
      'تساوي القوة الدافعة سالب مشتقة التدفق، وتحل معادلة دائرة RL أسياً بالثابت الزمني \\(\\tau = L/R\\).',
    ],
    fig1: { type: 'plot', title: 'RL Energization Transients: I(t)/I_max & V_L(t)/ℰ vs t/τ', xl: [0, 5], yl: [0, 1.15], fns: [{ expr: '1 - exp(-x)', color: '#0284c7' }, { expr: 'exp(-x)', color: '#dc2626' }], pts: [[1, 0.632], [1, 0.368]] },
    fig1Cap: ['RL current rises as 1 - e^(-t/τ) while inductor back-EMF V_L = L dI/dt decays exponentially to zero.', 'ينمو تيار RL وفق 1 - e^(-t/τ) ويتلاشى جهد المحث نحو الصفر في الحالة المستقرة.'],
    core: [
      'Inside a long solenoid of radius \\(R\\) with changing field \\(dB/dt\\), Faraday\'s Law on a circular path gives induced electric field \\(E = \\frac{r}{2}\\left|\\frac{dB}{dt}\\right|\\) for \\(r < R\\) and \\(E = \\frac{R^2}{2r}\\left|\\frac{dB}{dt}\\right|\\) for \\(r > R\\).',
      'المجال الكهربائي المستحث حول ملف لولبي يساوي \\((r/2)|dB/dt|\\) داخله و\\((R^2/2r)|dB/dt|\\) خارجه.',
    ],
    thm: [
      'Motional Braking ODE & Magnetic Field Energy Density',
      'معادلة الكبح الحركي وكثافة الطاقة المغناطيسية',
      'A sliding bar of mass \\(m\\) and length \\(\\ell\\) on rails of resistance \\(R\\) satisfies \\(m\\frac{dv}{dt} = -\\frac{B^2\\ell^2}{R}v\\), decaying with \\(\\tau = \\frac{mR}{B^2\\ell^2}\\). Inductors store \\(U_L = \\frac{1}{2}LI^2\\) at density \\(u_B = B^2/(2\\mu_0)\\).',
      'تتناقص سرعة القضيب المنزلق أسياً نتيجة الكبح المغناطيسي، وتُختزن الطاقة المغناطيسية بكثافة \\(B^2/(2\\mu_0)\\).',
    ],
    exp: {
      canvasId: 'apphyscemU7Canvas',
      titleEn: 'Interactive RL Differential Circuit & Magnetic Energy Lab',
      titleAr: 'مختبر دائرة RL التفاضلية والطاقة المغناطيسية',
      ariaEn: 'Interactive RL circuit inductance resistance time constant and stored energy explorer',
      ariaAr: 'مستكشف تفاعلي لدائرة RL والثابت الزمني L/R والطاقة المغناطيسية',
      capEn: 'Inductance L (H), resistance R (Ω), time constant τ=L/R, steady I_max, and stored energy U_L',
      capAr: 'الحث والمقاومة والثابت الزمني والتيار المستقر والطاقة المختزنة',
      controls: [
        { id: 'apphyscemU7L', labelEn: 'Inductance L (H)', labelAr: 'الحث L (H)', min: 0.5, max: 10, value: 4, step: 0.5, dispId: 'apphyscemU7LVal', dispVal: '4.0 H' },
        { id: 'apphyscemU7R', labelEn: 'Resistance R (Ω)', labelAr: 'المقاومة R (Ω)', min: 2, max: 20, value: 8, step: 2, dispId: 'apphyscemU7RVal', dispVal: '8 Ω' },
      ],
      readouts: [
        ['apphyscemU7Tau', 'Time Constant τ = L/R', 'الثابت الزمني L/R', '0.50 s'],
        ['apphyscemU7Imax', 'Steady I_max (24 V)', 'التيار المستقر', '3.00 A'],
        ['apphyscemU7UL', 'Stored Energy ½LI²', 'الطاقة المختزنة', '18.0 J'],
      ],
      noteEn: 'Unlike RC circuits, INCREASING R in an RL circuit DECREASES τ = L/R, making the transient settle faster!',
      noteAr: 'على عكس دوائر RC فإن زيادة المقاومة في دائرة RL تقلل الثابت الزمني L/R وتسرّع الاستقرار!',
    },
    fig2: { type: 'plot', title: 'Induced Curly Electric Field E_ind(r)/E(R) Around Solenoid', xl: [0, 3.5], yl: [0, 1.2], fns: [{ expr: 'x<1 ? x : 1/x', color: '#7c3aed' }], pts: [[1, 1], [2, 0.5]] },
    fig2Cap: ['Induced electric field exists even outside the solenoid where B = 0 because magnetic flux inside the loop is changing.', 'يوجد مجال كهربائي مستحث خارج الملف اللولبي رغم انعدام B هناك لأن التدفق المحصور يتغير.'],
    deep: [
      'Integrating \\(I = \\frac{1}{R}\\left|\\frac{d\\Phi_B}{dt}\\right|\\) over time proves total induced charge \\(|\\Delta q| = \\frac{|\\Delta\\Phi_B|}{R}\\) depends solely on net flux change and resistance, never on how fast the flux changed.',
      'تكامل التيار المستحث يثبت أن الشحنة الكلية \\(|\\Delta q| = |\\Delta\\Phi_B|/R\\) لا تعتمد على سرعة التغير.',
    ],
    warn: [
      'AP FRQ Pitfall · Inverting the RL Time Constant',
      'خطأ شائع · قلب صيغة الثابت الزمني لدائرة RL',
      'Check units: \\([L/R] = (\\text{V}\\cdot\\text{s/A})/(\\text{V/A}) = \\text{s}\\). Never write \\(\\tau = LR\\) or \\(R/L\\)!',
      'تحقق بالوحدات: \\(L/R\\) تعطي ثانية؛ لا تكتب أبداً \\(LR\\) أو \\(R/L\\).',
    ],
    pf: [
      'Calculus Proof · Solenoid Self-Inductance L = μ₀n²Aℓ',
      'برهان · اشتقاق الحث الذاتي لملف لولبي',
      'Total flux linkage across \\(N = n\\ell\\) turns is \\(N\\Phi_B = (n\\ell)(\\mu_0 n I A) = \\mu_0 n^2 A \\ell I\\). Dividing by \\(I\\) yields \\(L = \\mu_0 n^2 A \\ell\\).',
      'بقسمة التدفق الكلي \\(N\\Phi_B\\) على التيار \\(I\\) ينتج \\(L = \\mu_0 n^2 A \\ell\\).',
    ],
    tip: [
      'Exam Strategy · Inductor Instantaneous Continuity of Current',
      'استراتيجية · استمرارية التيار اللحظية عبر المحث',
      'Because \\(V_L = L\\,dI/dt\\) cannot be infinite, current through an inductor NEVER jumps instantaneously when a switch flips: \\(I_L(0^+) = I_L(0^-)\\)!',
      'تيار المحث لا يقفز لحظياً أبداً عند تبديل المفتاح: \\(I_L(0^+) = I_L(0^-)\\).',
    ],
    table: [
      'Induction & RL Circuit Summary',
      'ملخص الحث الكهرومغناطيسي ودوائر RL',
      [['Concept', 'المفهوم'], ['Formula', 'الصيغة'], ['Key Fact', 'حقيقة مفتاحية']],
      [
        [['Solenoid Inductance', 'الحث الذاتي للولبي'], ['L = μ₀ n² A ℓ', 'L = μ₀ n² A ℓ'], ['Scales as N²', 'يتناسب مع N²']],
        [['Induced E (r < R)', 'المجال المستحث'], ['(r/2)|dB/dt|', '(r/2)|dB/dt|'], ['Non-conservative', 'غير محافظ']],
        [['RL Time Constant', 'الثابت الزمني RL'], ['τ = L / R', 'τ = L / R'], ['Larger R -> smaller τ', 'المقاومة الأكبر تسرّع']],
      ],
    ],
    cards: [
      ['Faraday Integral Law', 'قانون فاراداي التكاملي', '\\(\\oint \\vec{E}\\cdot d\\vec{l} = -d\\Phi_B/dt\\)', '\\(\\oint \\vec{E}\\cdot d\\vec{l} = -d\\Phi_B/dt\\)'],
      ['RL Time Constant', 'الثابت الزمني RL', '\\(\\tau = L/R\\)', '\\(\\tau = L/R\\)'],
      ['Inductor Energy', 'طاقة المحث', '\\(U_L = \\frac{1}{2}LI^2\\)', '\\(U_L = \\frac{1}{2}LI^2\\)'],
      ['Magnetic Energy Density', 'كثافة الطاقة المغناطيسية', '\\(u_B = B^2/(2\\mu_0)\\)', '\\(u_B = B^2/(2\\mu_0)\\)'],
      ['Total Induced Charge', 'الشحنة المستحثة الكلية', '\\(|\\Delta q| = |\\Delta\\Phi_B|/R\\)', '\\(|\\Delta q| = |\\Delta\\Phi_B|/R\\)'],
    ],
    worked: [
      ['Induced E Inside Solenoid', 'المجال الكهربائي المستحث', 'Inside a solenoid of radius \\(0.20\\,\\text{m}\\), \\(dB/dt = 4\\,\\text{T/s}\\). Find induced \\(E\\) at \\(r = 0.10\\,\\text{m}\\).', 'داخل ملف لولبي \\(dB/dt = 4\\,\\text{T/s}\\). أوجد E عند r = 0.10 m.', '\\(E = \\frac{r}{2}\\frac{dB}{dt} = \\frac{0.10}{2}(4) = 0.20\\,\\text{V/m}\\).', '\\(E = 0.20\\,\\text{V/m}\\).'],
      ['Sliding Bar Terminal Velocity', 'السرعة الحدية لقضيب ساقط', 'A bar (mass \\(m\\), length \\(\\ell\\), resistance \\(R\\)) falls vertically on rails in horizontal \\(B\\). Find \\(v_t\\).', 'قضيب يسقط رأسياً على سكة في مجال B. أوجد سرعته الحدية.', 'Setting magnetic drag \\(B^2\\ell^2 v_t/R = mg\\) gives \\(v_t = \\frac{mgR}{B^2\\ell^2}\\).', '\\(v_t = \\frac{mgR}{B^2\\ell^2}\\).'],
      ['Flux Through Loop Near Wire', 'التدفق عبر حلقة قرب سلك', 'A rectangular loop of height \\(h\\) spans \\(r = a\\) to \\(r = 3a\\) beside wire current \\(I\\). Find \\(\\Phi_B\\).', 'حلقة ارتفاعها h تمتد من a إلى 3a قرب سلك تياره I. أوجد التدفق.', '\\(\\Phi_B = \\int_a^{3a} \\frac{\\mu_0 I}{2\\pi r}h\\,dr = \\frac{\\mu_0 I h}{2\\pi}\\ln 3\\).', '\\(\\Phi_B = \\frac{\\mu_0 Ih}{2\\pi}\\ln 3\\).'],
      ['RL Initial dI/dt & Steady I', 'معدل التغير الابتدائي في RL', 'A \\(24\\,\\text{V}\\) battery connects to \\(R = 6\\,\\Omega\\) and \\(L = 3\\,\\text{H}\\). Find \\(dI/dt(0^+)\\) and \\(I_\\infty\\).', 'بطارية 24 V مع R=6 Ω وL=3 H. أوجد \\(dI/dt(0^+)\\) و\\(I_\\infty\\).', '\\(dI/dt(0^+) = \\mathcal{E}/L = 8.0\\,\\text{A/s}\\); \\(I_\\infty = \\mathcal{E}/R = 4.0\\,\\text{A}\\).', '\\(dI/dt(0^+) = 8.0\\,\\text{A/s}\\) و\\(I_\\infty = 4.0\\,\\text{A}\\).'],
    ],
    practice: [
      ['Find \\(\\tau\\) for an RL circuit with \\(L = 6\\,\\text{H}\\) and \\(R = 12\\,\\Omega\\).', 'أوجد الثابت الزمني لـ L=6 H وR=12 Ω.', '\\(\\tau = L/R = 6/12 = 0.50\\,\\text{s}\\).', '\\(\\tau = 0.50\\,\\text{s}\\).', [['Use τ = L/R.', 'استخدم L/R.'], ['6/12.', '6/12.'], ['0.50 s.', '0.50 s.']]],
      ['An inductor \\(L = 4\\,\\text{H}\\) carries \\(3\\,\\text{A}\\). Find stored magnetic energy.', 'محث 4 H يحمل 3 A. أوجد طاقته المختزنة.', '\\(U_L = \\frac{1}{2}(4)(3^2) = 18\\,\\text{J}\\).', '\\(U_L = 18\\,\\text{J}\\).', [['Use ½LI².', 'استخدم ½LI².'], ['0.5 × 4 × 9.', '0.5 × 4 × 9.'], ['18 J.', '18 J.']]],
      ['Doubling solenoid turns \\(N\\) at fixed \\(\\ell\\) and \\(A\\) changes \\(L\\) by what factor?', 'مضاعفة عدد لفات اللولبي مع ثبات طوله ومساحته تغير L بأي معامل؟', 'Quadruples (\\(4L\\)) since \\(L \\propto N^2\\).', 'يتضاعف 4 مرات (4L).', [['L = μ₀N²A/ℓ.', 'L يتناسب مع N².'], ['2² = 4.', '2² = 4.'], ['4L.', '4L.']]],
      ['Flux through a loop is \\(\\Phi_B(t) = 3t^2 - 4t\\,\\text{Wb}\\). Find \\(|\\mathcal{E}|\\) at \\(t = 2\\,\\text{s}\\).', 'التدفق \\(3t^2 - 4t\\). أوجد مقدار القوة الدافعة عند t=2 s.', '\\(|d\\Phi/dt| = |6(2) - 4| = 8.0\\,\\text{V}\\).', '\\(|\\mathcal{E}| = 8.0\\,\\text{V}\\).', [['Differentiate -> 6t - 4.', 'اشتق 6t-4.'], ['Substitute t = 2.', 'عوض t=2.'], ['8 V.', '8 V.']]],
      ['In steady state, what is the voltage drop across an ideal inductor in a DC circuit?', 'في الحالة المستقرة ما فرق الجهد عبر محث مثالي بدائرة DC؟', '\\(0\\,\\text{V}\\) since \\(dI/dt = 0\\).', 'صفر لأن dI/dt = 0.', [['V_L = L dI/dt.', 'V_L = L dI/dt.'], ['Steady state: dI/dt = 0.', 'في الاستقرار dI/dt = 0.'], ['0 V.', 'صفر.']]],
    ],
  },
  {
    id: 'apphyscem-u8',
    titleEn: 'LC Oscillations, Mutual Inductance & Maxwell\'s Equations',
    titleAr: 'تذبذبات LC والحث المتبادل ومعادلات ماكسويل',
    railEn: '8. LC & Maxwell\'s Eqns',
    railAr: '8. دوائر LC وماكسويل',
    unitBadge: 'CED Unit 13B',
    weightBadge: '8–12%',
    domain: 'Unit 13B · LC Oscillations & Maxwell Synthesis',
    introEn: 'The final chapter unifies electricity and magnetism through the harmonic LC oscillator ODE, mutual inductance, displacement current, and all four integral Maxwell equations.',
    introAr: 'يوحّد الفصل الأخير الكهرباء والمغناطيسية عبر معادلة تذبذب LC والحث المتبادل وتيار الإزاحة ومعادلات ماكسويل الأربع.',
    def: [
      'Definition · LC Harmonic Oscillator ODE & Ampère-Maxwell Law',
      'تعريف · معادلة تذبذب LC وقانون أمبير-ماكسويل',
      'Loop equation \\(L\\frac{d^2 q}{dt^2} + \\frac{q}{C} = 0\\) yields \\(\\omega = \\frac{1}{\\sqrt{LC}}\\). Maxwell completed Ampère\'s Law with displacement current: \\(\\oint \\vec{B}\\cdot d\\vec{l} = \\mu_0\\left(I + \\varepsilon_0\\frac{d\\Phi_E}{dt}\\right)\\).',
      'تذبذب دائرة LC توافقياً بتردد \\(\\omega = 1/\\sqrt{LC}\\)، وأكمل ماكسويل قانون أمبير بإضافة تيار الإزاحة.',
    ],
    fig1: { type: 'plot', title: 'Ideal LC Energy Exchange: U_E = cos²(ωt) & U_B = sin²(ωt)', xl: [0, 6.28], yl: [0, 1.1], fns: [{ expr: 'cos(x)^2', color: '#0284c7' }, { expr: 'sin(x)^2', color: '#dc2626' }], pts: [[0.785, 0.5], [1.571, 1]] },
    fig1Cap: ['Total energy U_E + U_B stays identically constant as electric and magnetic energies swap twice per cycle.', 'يبقى مجموع الطاقة ثابتاً مع تبادل الطاقة الكهربائية والمغناطيسية مرتين كل دورة.'],
    core: [
      'An ideal LC circuit maps one-to-one onto a mass-spring oscillator: \\(L \\leftrightarrow m\\), \\(1/C \\leftrightarrow k\\), \\(q \\leftrightarrow x\\), \\(I \\leftrightarrow v\\), giving \\(I_{\\max} = \\omega Q_{\\max} = Q_{\\max}/\\sqrt{LC}\\).',
      'تماثل دائرة LC المثالية نظام الكتلة والنابض تماماً مما يعطي \\(I_{\\max} = Q_{\\max}/\\sqrt{LC}\\).',
    ],
    thm: [
      'Maxwell\'s Displacement Current & Electromagnetic Wave Speed',
      'تيار الإزاحة لماكسويل وسرعة الموجات الكهرومغناطيسية',
      'Between charging capacitor plates, \\(I_d = \\varepsilon_0 d\\Phi_E/dt = I_{\\text{cond}}\\), generating a circular \\(B\\)-field in empty space. Coupling Faraday and Ampère-Maxwell predicts EM waves at \\(c = 1/\\sqrt{\\mu_0\\varepsilon_0}\\).',
      'يساوي تيار الإزاحة تيار التوصيل بين لوحي المكثف، ويدمج قانونا فاراداي وأمبير-ماكسويل لإنتاج سرعة الضوء \\(c = 1/\\sqrt{\\mu_0\\varepsilon_0}\\).',
    ],
    exp: {
      canvasId: 'apphyscemU8Canvas',
      titleEn: 'Interactive LC Harmonic Oscillator & Resonance Lab',
      titleAr: 'مختبر تذبذب دائرة LC والرنين التفاعلي',
      ariaEn: 'Interactive LC oscillator inductance capacitance frequency period and energy exchange explorer',
      ariaAr: 'مستكشف تفاعلي لدائرة LC والتردد الزاوي والزمن الدوري وتبادل الطاقة',
      capEn: 'Inductance L (mH), capacitance C (μF), angular frequency ω, frequency f, and period T',
      capAr: 'الحث والسعة والتردد الزاوي والتردد والزمن الدوري',
      controls: [
        { id: 'apphyscemU8L', labelEn: 'Inductance L (mH)', labelAr: 'الحث L (mH)', min: 1, max: 25, value: 4, step: 1, dispId: 'apphyscemU8LVal', dispVal: '4 mH' },
        { id: 'apphyscemU8C', labelEn: 'Capacitance C (μF)', labelAr: 'السعة C (μF)', min: 1, max: 25, value: 9, step: 1, dispId: 'apphyscemU8CVal', dispVal: '9 μF' },
      ],
      readouts: [
        ['apphyscemU8W', 'Angular Freq ω', 'التردد الزاوي ω', '5270 rad/s'],
        ['apphyscemU8F', 'Resonant Freq f', 'تردد الرنين f', '839 Hz'],
        ['apphyscemU8T', 'Period T = 2π√(LC)', 'الزمن الدوري T', '1.19 ms'],
      ],
      noteEn: 'Charge q(t) and current I(t) are 90° out of phase: when q = 0 at t = T/4, current and U_B reach maximum!',
      noteAr: 'فرق الطور بين الشحنة والتيار 90 درجة؛ فعند انعدام الشحنة عند T/4 يبلغ التيار ذروته.',
    },
    fig2: { type: 'plot', title: 'LC Phase Quadrature: q(t)/Q_max = cos(ωt) vs I(t)/I_max = -sin(ωt)', xl: [0, 6.28], yl: [-1.1, 1.1], fns: [{ expr: 'cos(x)', color: '#0284c7' }, { expr: '-sin(x)', color: '#059669' }], pts: [[1.571, 0], [1.571, -1]] },
    fig2Cap: ['Current peaks one-quarter period (T/4) after starting from a fully charged capacitor.', 'يبلغ التيار ذروته بعد ربع دورة من بدء التفريغ من شحن كامل.'],
    deep: [
      'Mutual inductance \\(M\\) couples two neighboring coils symmetrically (\\(M_{12} = M_{21} = M\\)) via \\(\\mathcal{E}_2 = -M\\frac{dI_1}{dt}\\), governing transformers and wireless power transfer.',
      'يربط الحث المتبادل ملفين متجاورين بتماثل تام عبر \\(\\mathcal{E}_2 = -M\\,dI_1/dt\\).',
    ],
    warn: [
      'AP FRQ Pitfall · Confusing Energy Frequency With Current Frequency',
      'خطأ شائع · الخلط بين تردد الطاقة وتردد التيار',
      'Since \\(\\cos^2(\\omega t) = \\frac{1}{2}(1 + \\cos 2\\omega t)\\), electrical and magnetic energies oscillate at TWICE the current frequency (\\(2f\\))!',
      'تتذبذب الطاقة الكهربائية والمغناطيسية بضعف تردد التيار (2f) بسبب التربيع.',
    ],
    pf: [
      'Calculus Proof · Displacement Current Equals Conduction Current',
      'برهان · تساوي تيار الإزاحة مع تيار التوصيل',
      'Between capacitor plates, \\(\\Phi_E = EA = \\frac{Q}{\\varepsilon_0 A}\\cdot A = \\frac{Q}{\\varepsilon_0}\\). Differentiating gives \\(I_d = \\varepsilon_0\\frac{d\\Phi_E}{dt} = \\frac{dQ}{dt} = I\\).',
      'باشتقاق التدفق \\(Q/\\varepsilon_0\\) بالنسبة للزمن وضربه بـ \\(\\varepsilon_0\\) ينتج \\(dQ/dt = I\\).',
    ],
    tip: [
      'Exam Strategy · Use Energy Conservation to Skip LC Calculus',
      'استراتيجية · استخدام حفظ الطاقة لاختصار حسابات LC',
      'Whenever asked for \\(I\\) at a given partial charge \\(q\\), write \\(\\frac{Q_{\\max}^2}{2C} = \\frac{q^2}{2C} + \\frac{1}{2}LI^2\\) immediately — faster and cleaner than inverse trig!',
      'لإيجاد التيار عند شحنة جزئية استخدم حفظ الطاقة مباشرة بدلاً من الدوال المثلثية العكسية.',
    ],
    table: [
      'Maxwell\'s Four Integral Equations',
      'معادلات ماكسويل الأربع بالصيغة التكاملية',
      [['Law', 'القانون'], ['Equation', 'المعادلة'], ['Meaning', 'المعنى الفيزيائي']],
      [
        [['Gauss (Electric)', 'غاوس للكهرباء'], ['∮ E·dA = Q_enc / ε₀', '∮ E·dA = Q_enc / ε₀'], ['Charges source E', 'الشحنات مصدر المجال']],
        [['Gauss (Magnetic)', 'غاوس للمغناطيسية'], ['∮ B·dA = 0', '∮ B·dA = 0'], ['No monopoles', 'لا أقطاب منفردة']],
        [['Faraday & Ampère-Maxwell', 'فاراداي وأمبير-ماكسويل'], ['∮E·dl=-dΦ_B/dt; ∮B·dl=μ₀(I+ε₀dΦ_E/dt)', 'قانونا الحث وتيار الإزاحة'], ['EM waves at c=1/√(μ₀ε₀)', 'موجات بسرعة الضوء']],
      ],
    ],
    cards: [
      ['LC Angular Frequency', 'التردد الزاوي LC', '\\(\\omega = 1/\\sqrt{LC}\\)', '\\(\\omega = 1/\\sqrt{LC}\\)'],
      ['LC Max Current', 'أقصى تيار في LC', '\\(I_{\\max} = Q_{\\max}/\\sqrt{LC}\\)', '\\(I_{\\max} = Q_{\\max}/\\sqrt{LC}\\)'],
      ['Mutual Inductance EMF', 'الحث المتبادل', '\\(\\mathcal{E}_2 = -M\\,dI_1/dt\\)', '\\(\\mathcal{E}_2 = -M\\,dI_1/dt\\)'],
      ['Displacement Current', 'تيار الإزاحة', '\\(I_d = \\varepsilon_0\\,d\\Phi_E/dt\\)', '\\(I_d = \\varepsilon_0\\,d\\Phi_E/dt\\)'],
      ['Speed of Light', 'سرعة الضوء', '\\(c = 1/\\sqrt{\\mu_0\\varepsilon_0}\\)', '\\(c = 1/\\sqrt{\\mu_0\\varepsilon_0}\\)'],
    ],
    worked: [
      ['LC Equal Energy Split', 'تساوي الطاقتين في LC', 'When \\(U_E = U_B\\) in an ideal LC oscillator, express \\(|q|\\) in terms of \\(Q_{\\max}\\).', 'عند تساوي الطاقتين في LC عبّر عن |q| بدلالة Q_max.', '\\(q^2/(2C) = \\frac{1}{2}[Q_{\\max}^2/(2C)] \\Rightarrow |q| = Q_{\\max}/\\sqrt{2}\\).', '\\(|q| = Q_{\\max}/\\sqrt{2}\\).'],
      ['Field Inside Charging Capacitor', 'المجال داخل مكثف يُشحن', 'A circular capacitor of radius \\(R\\) charges with current \\(I\\). Find \\(B\\) between plates at \\(r = R/2\\).', 'مكثف دائري نصف قطره R يُشحن بتيار I. أوجد B عند r = R/2.', '\\(I_{d,\\text{enc}} = I/4\\); \\(B(2\\pi(R/2)) = \\mu_0(I/4) \\Rightarrow B = \\frac{\\mu_0 I}{4\\pi R}\\).', '\\(B = \\frac{\\mu_0 I}{4\\pi R}\\).'],
      ['Mutual Inductance EMF', 'القوة الدافعة بالحث المتبادل', 'Two coils have \\(M = 0.40\\,\\text{H}\\). If \\(dI_1/dt = 15\\,\\text{A/s}\\), find \\(|\\mathcal{E}_2|\\).', 'ملفان حثهما المتبادل 0.40 H و\\(dI_1/dt = 15\\,\\text{A/s}\\). أوجد \\(|\\mathcal{E}_2|\\).', '\\(|\\mathcal{E}_2| = (0.40)(15) = 6.0\\,\\text{V}\\).', '\\(|\\mathcal{E}_2| = 6.0\\,\\text{V}\\).'],
      ['LC Resonant Frequency', 'تردد الرنين في LC', 'Find \\(\\omega\\) and \\(I_{\\max}\\) for \\(L = 0.25\\,\\text{H}\\), \\(C = 16\\,\\mu\\text{F}\\), and \\(Q_{\\max} = 2\\,\\text{mC}\\).', 'أوجد \\(\\omega\\) و\\(I_{\\max}\\) لـ L=0.25 H وC=16 μF وQ_max=2 mC.', '\\(\\omega = 1/\\sqrt{4\\times 10^{-6}} = 500\\,\\text{rad/s}\\); \\(I_{\\max} = 500(0.002) = 1.0\\,\\text{A}\\).', '\\(\\omega = 500\\,\\text{rad/s}\\) و\\(I_{\\max} = 1.0\\,\\text{A}\\).'],
    ],
    practice: [
      ['Find \\(\\omega\\) for an LC circuit with \\(L = 0.25\\,\\text{H}\\) and \\(C = 16\\,\\mu\\text{F}\\).', 'أوجد \\(\\omega\\) لـ L=0.25 H وC=16 μF.', '\\(\\omega = 1/\\sqrt{0.25 \\times 16\\times 10^{-6}} = 500\\,\\text{rad/s}\\).', '\\(\\omega = 500\\,\\text{rad/s}\\).', [['LC = 4×10⁻⁶.', 'LC = 4×10⁻⁶.'], ['√(LC) = 2×10⁻³.', 'الجذر 2×10⁻³.'], ['1/(2×10⁻³) = 500 rad/s.', '500 rad/s.']]],
      ['Starting from full charge at \\(t = 0\\), after what fraction of \\(T\\) is all energy first purely magnetic?', 'بدءاً من الشحن الكامل، بعد أي كسر من T تصبح الطاقة مغناطيسية بالكامل لأول مرة؟', '\\(t = T/4\\) (when \\(q = 0\\) and \\(|I| = I_{\\max}\\)).', '\\(T/4\\).', [['q = Q_max cos(2πt/T) = 0.', 'تنعدم الشحنة عند طور π/2.'], ['2πt/T = π/2.', '2πt/T = π/2.'], ['t = T/4.', 't = T/4.']]],
      ['A capacitor charges with conduction current \\(3.5\\,\\text{A}\\). Find total displacement current \\(I_d\\).', 'مكثف يُشحن بتيار توصيل 3.5 A. أوجد تيار الإزاحة الكلي.', '\\(I_d = 3.5\\,\\text{A}\\) by continuity of Ampère-Maxwell\'s Law.', '\\(I_d = 3.5\\,\\text{A}\\).', [['I_d = ε₀ dΦ_E/dt = I.', 'تيار الإزاحة يساوي تيار التوصيل.'], ['I = 3.5 A.', '3.5 A.'], ['3.5 A.', '3.5 A.']]],
      ['Which Maxwell equation guarantees that magnetic field lines always form closed loops?', 'أي معادلة لماكسويل تضمن إغلاق خطوط المجال المغناطيسي دائماً؟', 'Gauss\'s Law for Magnetism (\\(\\oint \\vec{B}\\cdot d\\vec{A} = 0\\)).', 'قانون غاوس للمغناطيسية.', [['Zero net flux out of closed surface.', 'التدفق المغلق صفر.'], ['No magnetic monopoles.', 'لا أقطاب منفردة.'], ['∮ B·dA = 0.', '∮ B·dA = 0.']]],
      ['If both \\(L\\) and \\(C\\) are quadrupled, how does the LC period \\(T\\) change?', 'إذا تضاعف L وC أربع مرات، كيف يتغير الزمن الدوري T؟', 'Quadruples (\\(4T\\)) because \\(T = 2\\pi\\sqrt{(4L)(4C)} = 4T_0\\).', 'يتضاعف 4 مرات (4T).', [['Use T = 2π√(LC).', 'T = 2π√(LC).'], ['√(16 LC) = 4√(LC).', 'جذر 16 يساوي 4.'], ['4T.', '4T.']]],
    ],
  },
];

// 50 Non-Redundant Calculus E&M Practice-Set Problems (10 parametric families × 5 = 50 items, 16 validated diagrams)
const PS_TEMPLATES = [
  ['easy', 'Unit 8A · Continuous Coulomb', (i) => {
    const a = 2 + i; const L = 2 + (i % 3); const Q = ((a * Math.pow(L, 3)) / 3).toFixed(2);
    return {
      qEn: `An insulating rod lies on \\(0 \\le x \\le ${L}\\,\\text{m}\\) with non-uniform linear charge density \\(\\lambda(x) = ${a}x^2\\,\\text{nC/m}\\). Integrate \\(Q = \\int_0^{${L}} \\lambda(x)\\,dx\\) to find the total charge stored on the rod.`,
      qAr: `قضيب عازل يمتد على \\(0 \\le x \\le ${L}\\,\\text{m}\\) بكثافة شحنة خطية \\(\\lambda(x) = ${a}x^2\\,\\text{nC/m}\\). كامل لإيجاد الشحنة الكلية المخزنة على القضيب.`,
      solEn: `Evaluating the definite integral \\(Q = \\int_0^{${L}} ${a}x^2\\,dx = \\left[\\frac{${a}}{3}x^3\\right]_0^{${L}} = \\frac{${a}(${Math.pow(L, 3)})}{3} = ${Q}\\,\\text{nC}\\). Because \\(\\lambda(x) \\ge 0\\) everywhere, the total charge is strictly positive and grows cubically with length \\(L\\).`,
      solAr: `بإجراء التكامل المحدد \\(Q = \\left[\\frac{${a}}{3}x^3\\right]_0^{${L}} = ${Q}\\,\\text{nC}\\).`,
    };
  }],
  ['easy', 'Unit 8A · Finite Rod Field', (i) => {
    const Q = 4 + i * 2; const L = 2 + i; const d = 1 + (i % 2);
    const E = ((9 * Q) / (d * (d + L))).toFixed(2);
    return {
      qEn: `${i < 2 ? 'Using the finite rod axial field graph shown, a' : 'A'} uniform insulating rod of charge \\(Q = ${Q}\\,\\text{nC}\\) and length \\(L = ${L}\\,\\text{m}\\) lies along the \\(x\\)-axis. Calculate the exact electric field magnitude \\(E\\) at a point along its axis located distance \\(d = ${d}\\,\\text{m}\\) from the near end.`,
      qAr: `قضيب منتظم شحنته \\(${Q}\\,\\text{nC}\\) وطوله \\(${L}\\,\\text{m}\\). احسب مقدار المجال الكهربائي الدقيق على امتداد محوره على بعد \\(d = ${d}\\,\\text{m}\\) من طرفه القريب.`,
      solEn: `Integrating \\(dE = \\frac{k(Q/L)\\,dx}{(d+x)^2}\\) over \\([0, L]\\) yields the exact geometric-mean formula \\(E = \\frac{kQ}{d(d+L)} = \\frac{(9\\times 10^9)(${Q}\\times 10^{-9})}{${d}(${d}+${L})} = \\frac{${9 * Q}}{${d * (d + L)}} = ${E}\\,\\text{N/C}\\).`,
      solAr: `بتطبيق صيغة تكامل القضيب المحدود \\(E = \\frac{kQ}{d(d+L)} = ${E}\\,\\text{N/C}\\).`,
      fig: i < 2 ? { type: 'plot', title: `Finite Rod Axial E(d) (Q=${Q} nC, L=${L} m)`, xl: [0.5, 5], yl: [0, 40], fns: [{ expr: `${9 * Q}/(x*(x+${L}))`, color: '#0284c7' }], pts: [[d, parseFloat(E)]] } : undefined,
    };
  }],
  ['easy', 'Unit 8B · Gauss Non-Uniform Sphere', (i) => {
    const n = i + 1; const c = n + 3; const frac = 0.5;
    const ratio = Math.pow(frac, n + 1).toFixed(3);
    return {
      qEn: `${i < 2 ? 'Referring to the radial electric field curve shown, a' : 'A'} solid insulating sphere of radius \\(R\\) carries radially varying charge density \\(\\rho(r) = \\alpha r^{${n}}\\). Apply Gauss's Law to determine the ratio \\(E(R/2)/E(R)\\) of the interior field at half-radius to the surface field.`,
      qAr: `كرة عازلة مصمتة نصف قطرها R كثافتها \\(\\rho(r) = \\alpha r^{${n}}\\). طبّق قانون غاوس لإيجاد النسبة \\(E(R/2)/E(R)\\).`,
      solEn: `Integrating spherical shells \\(Q_{\\text{enc}}(r) = \\int_0^r \\alpha r'^{${n}}(4\\pi r'^2\\,dr') = \\frac{4\\pi\\alpha}{${c}}r^{${c}}\\) and dividing by \\(4\\pi\\varepsilon_0 r^2\\) gives \\(E(r) \\propto r^{${n + 1}}\\). Evaluating at \\(r = R/2\\) yields \\(E(R/2)/E(R) = (0.5)^{${n + 1}} = ${ratio}\\).`,
      solAr: `بالتكامل الكروي يتناسب المجال الداخلي مع \\(r^{${n + 1}}\\) فالنسبة عند نصف القطر تساوي \\((0.5)^{${n + 1}} = ${ratio}\\).`,
      fig: i < 2 ? { type: 'plot', title: `Non-Uniform Sphere E(r)/E(R) for ρ ∝ r^${n}`, xl: [0, 2.5], yl: [0, 1.15], fns: [{ expr: `x<1 ? x^${n + 1} : 1/(x^2)`, color: '#059669' }], pts: [[0.5, parseFloat(ratio)], [1, 1]] } : undefined,
    };
  }],
  ['medium', 'Unit 9 · Potential Gradient', (i) => {
    const a = 2 + i; const bVal = 4 + i * 2; const x0 = 2; const y0 = 1 + (i % 2);
    const ex = -(2 * a * x0 * y0); const ey = -(a * x0 * x0 - bVal);
    const mag = Math.sqrt(ex * ex + ey * ey).toFixed(2);
    return {
      qEn: `An electrostatic potential in the \\(xy\\)-plane is described by \\(V(x,y) = ${a}x^2 y - ${bVal}y\\,\\text{V}\\). Compute the partial-derivative components \\(E_x\\), \\(E_y\\), and total magnitude \\(|\\vec{E}|\\) at the point \\((${x0}, ${y0})\\,\\text{m}\\).`,
      qAr: `يُعطى الجهد الكهربائي بالدالة \\(V(x,y) = ${a}x^2 y - ${bVal}y\\,\\text{V}\\). احسب مركبتي المجال ومقداره الكلي عند \\((${x0}, ${y0})\\,\\text{m}\\).`,
      solEn: `Taking negative partial derivatives gives \\(E_x = -\\frac{\\partial V}{\\partial x} = -${2 * a}xy = ${ex}\\,\\text{V/m}\\) and \\(E_y = -\\frac{\\partial V}{\\partial y} = -(${a}x^2 - ${bVal}) = ${ey}\\,\\text{V/m}\\). Combining orthogonal components gives \\(|\\vec{E}| = \\sqrt{(${ex})^2 + (${ey})^2} = ${mag}\\,\\text{V/m}\\).`,
      solAr: `بالاشتقاق الجزئي السالب \\(E_x = ${ex}\\,\\text{V/m}\\) و\\(E_y = ${ey}\\,\\text{V/m}\\) والمقدار الكلي \\(${mag}\\,\\text{V/m}\\).`,
    };
  }],
  ['medium', 'Unit 10 · Dielectric Comparison', (i) => {
    const k = 2 + i; const U0 = 12 + i * 4; const Uiso = (U0 / k).toFixed(2); const Ubat = (U0 * k).toFixed(2);
    return {
      qEn: `${i < 2 ? 'Using the dielectric insertion comparison table shown, a' : 'A'} parallel-plate capacitor initially stores \\(U_0 = ${U0}\\,\\text{mJ}\\) in vacuum. A dielectric slab of constant \\(\\kappa = ${k}\\) fills the gap completely. Contrast the final stored energy \\(U_{\\text{iso}}\\) (isolated at fixed \\(Q\\)) against \\(U_{\\text{bat}}\\) (battery-connected at fixed \\(V\\)).`,
      qAr: `مكثف يختزن \\(${U0}\\,\\text{mJ}\\) في الفراغ ثم مُلئ بعازل \\(\\kappa = ${k}\\). قارن الطاقة النهائية عند العزل مقابل بقائه متصلاً بالبطارية.`,
      solEn: `Inserting \\(\\kappa = ${k}\\) increases capacitance to \\(C = ${k}C_0\\). When isolated (\\(Q\\) constant), \\(U_{\\text{iso}} = Q^2/(2\\kappa C_0) = ${U0}/${k} = ${Uiso}\\,\\text{mJ}\\). When battery-connected (\\(V\\) constant), \\(U_{\\text{bat}} = \\frac{1}{2}(\\kappa C_0)V^2 = ${k}(${U0}) = ${Ubat}\\,\\text{mJ}\\).`,
      solAr: `عند العزل تنخفض الطاقة إلى \\(${Uiso}\\,\\text{mJ}\\)، ومع البطارية ترتفع إلى \\(${Ubat}\\,\\text{mJ}\\).`,
      fig: i < 2 ? { type: 'table', headers: ['Condition', 'Fixed Variable', 'Energy Formula', 'Value (mJ)'], rows: [['Isolated', 'Charge Q', 'U0 / κ', `${Uiso}`], ['Battery', 'Voltage V', 'κ · U0', `${Ubat}`]] } : undefined,
    };
  }],
  ['medium', 'Unit 11 · RC Transients', (i) => {
    const Rk = 4 + i * 2; const Cu = 50 + i * 25; const tau = ((Rk * Cu) / 1000).toFixed(2);
    const t50 = (parseFloat(tau) * Math.LN2).toFixed(2);
    return {
      qEn: `${i < 2 ? 'Referring to the RC charging curve shown, an' : 'An'} initially uncharged \\(${Cu}\\,\\mu\\text{F}\\) capacitor is wired in series with a \\(${Rk}\\,\\text{k}\\Omega\\) resistor and a \\(12\\,\\text{V}\\) ideal battery. Find the RC time constant \\(\\tau\\) and the exact time \\(t_{50}\\) required for the capacitor charge to reach \\(50\\%\\) of its steady-state maximum.`,
      qAr: `مكثف فارغ سعته \\(${Cu}\\,\\mu\\text{F}\\) موصول على التوالي مع مقاومة \\(${Rk}\\,\\text{k}\\Omega\\) وبطارية 12 V. أوجد الثابت الزمني \\(\\tau\\) وزمن وصول الشحنة إلى 50%.`,
      solEn: `Computing the time constant gives \\(\\tau = RC = (${Rk}\\times 10^3)(${Cu}\\times 10^{-6}) = ${tau}\\,\\text{s}\\). Solving \\(1 - e^{-t/\\tau} = 0.5\\) yields \\(e^{-t/\\tau} = 0.5 \\Rightarrow t_{50} = \\tau\\ln 2 = (${tau})(0.693) = ${t50}\\,\\text{s}\\).`,
      solAr: `الثابت الزمني \\(\\tau = ${tau}\\,\\text{s}\\) وزمن النصف \\(t_{50} = \\tau\\ln 2 = ${t50}\\,\\text{s}\\).`,
      fig: i < 2 ? { type: 'plot', title: `RC Charging q(t)/Q_max (τ = ${tau} s)`, xl: [0, 4], yl: [0, 1.1], fns: [{ expr: `1 - exp(-x/${tau})`, color: '#0284c7' }], pts: [[parseFloat(t50), 0.5]] } : undefined,
    };
  }],
  ['medium', 'Unit 12 · Non-Uniform Wire Ampère', (i) => {
    const n = i + 1; const c = n + 2; const frac = 0.5;
    const ratio = Math.pow(frac, n + 1).toFixed(3);
    return {
      qEn: `${i < 2 ? 'Using the cylindrical current-density summary table shown, a' : 'A'} long cylindrical wire of radius \\(R\\) carries non-uniform current density \\(J(r) = k r^{${n}}\\). Apply Ampère's Law inside the wire (\\(r < R\\)) to compute the ratio \\(B(R/2)/B(R)\\).`,
      qAr: `سلك أسطواني طويل نصف قطره R يحمل كثافة تيار \\(J(r) = k r^{${n}}\\). طبّق قانون أمبير داخله لإيجاد النسبة \\(B(R/2)/B(R)\\).`,
      solEn: `Integrating annular rings \\(I_{\\text{enc}}(r) = \\int_0^r k r'^{${n}}(2\\pi r'\\,dr') = \\frac{2\\pi k}{${c}}r^{${c}}\\) and applying \\(B(2\\pi r) = \\mu_0 I_{\\text{enc}}\\) yields \\(B(r) = \\frac{\\mu_0 k}{${c}}r^{${n + 1}}\\). Hence \\(B(R/2)/B(R) = (0.5)^{${n + 1}} = ${ratio}\\).`,
      solAr: `بالتكامل الأسطواني يتناسب المجال مع \\(r^{${n + 1}}\\) فالنسبة عند نصف القطر تساوي \\(${ratio}\\).`,
      fig: i < 2 ? { type: 'table', headers: ['Quantity', 'Scaling with r (r < R)', 'At r = R/2'], rows: [['J(r)', `r^${n}`, `${Math.pow(0.5, n).toFixed(3)}`], ['I_enc(r)', `r^${c}`, `${Math.pow(0.5, c).toFixed(3)}`], ['B(r)', `r^${n + 1}`, `${ratio}`]] } : undefined,
    };
  }],
  ['hard', 'Unit 13A · Faraday Loop Near Wire', (i) => {
    const mult = 2 + i; const lnVal = Math.log(mult).toFixed(3); const dIdt = 10 + i * 5;
    const emfCoeff = (0.2 * dIdt * parseFloat(lnVal)).toFixed(2);
    return {
      qEn: `A rectangular conducting loop of height \\(h = 1.0\\,\\text{m}\\) extends radially from \\(r = a\\) to \\(r = ${mult}a\\) in the plane of a long straight wire whose current ramps at \\(dI/dt = ${dIdt}\\,\\text{A/s}\\). Integrate the magnetic flux and compute the induced EMF magnitude in microvolts (\\(\\mu_0/(2\\pi) = 2\\times 10^{-7}\\,\\text{T}\\cdot\\text{m/A}\\)).`,
      qAr: `حلقة مستطيلة ارتفاعها 1.0 m تمتد من a إلى \\(${mult}a\\) بجانب سلك يتغير تياره بمعدل \\(${dIdt}\\,\\text{A/s}\\). كامل التدفق واحسب القوة الدافعة المستحثة بالميكروفولت.`,
      solEn: `Integrating \\(\\Phi_B = \\int_a^{${mult}a} \\frac{\\mu_0 I}{2\\pi r} h\\,dr = \\frac{\\mu_0 I h}{2\\pi}\\ln(${mult})\\) and differentiating with respect to time gives \\(|\\mathcal{E}| = (2\\times 10^{-7})(${dIdt})(1.0)\\ln(${mult}) = ${emfCoeff}\\,\\mu\\text{V}\\). Notice the result depends only on the radius ratio \\(${mult}\\), not on \\(a\\)!`,
      solAr: `بالتكامل اللوغاريتمي والاشتقاق الزمني ينتج \\(|\\mathcal{E}| = ${emfCoeff}\\,\\mu\\text{V}\\).`,
    };
  }],
  ['hard', 'Unit 13A · RL Circuit Transients', (i) => {
    const L = 2 + i * 1.5; const R = 4 + i * 2; const E = 24;
    const tau = (L / R).toFixed(2); const Imax = (E / R).toFixed(2); const UL = (0.5 * L * parseFloat(Imax) * parseFloat(Imax)).toFixed(2);
    return {
      qEn: `${i < 2 ? 'Referring to the RL energization bars shown, a' : 'A'} \\(24\\,\\text{V}\\) battery connects at \\(t = 0\\) in series with \\(R = ${R}\\,\\Omega\\) and \\(L = ${L.toFixed(1)}\\,\\text{H}\\). Calculate the RL time constant \\(\\tau\\), steady-state current \\(I_{\\infty}\\), and final magnetic energy \\(U_L\\) stored in the inductor.`,
      qAr: `بطارية 24 V وصلت على التوالي مع \\(R = ${R}\\,\\Omega\\) و\\(L = ${L.toFixed(1)}\\,\\text{H}\\). احسب الثابت الزمني \\(\\tau\\) والتيار المستقر والطاقة المغناطيسية النهائية.`,
      solEn: `Using \\(\\tau = L/R = ${L.toFixed(1)}/${R} = ${tau}\\,\\text{s}\\), steady-state current reaches \\(I_\\infty = \\mathcal{E}/R = 24/${R} = ${Imax}\\,\\text{A}\\) once \\(dI/dt \\to 0\\). Final stored magnetic energy equals \\(U_L = \\frac{1}{2}LI_\\infty^2 = 0.5(${L.toFixed(1)})(${Imax})^2 = ${UL}\\,\\text{J}\\).`,
      solAr: `الثابت الزمني \\(\\tau = ${tau}\\,\\text{s}\\) والتيار المستقر \\(${Imax}\\,\\text{A}\\) والطاقة المختزنة \\(${UL}\\,\\text{J}\\).`,
      fig: i < 2 ? { type: 'bars', title: `RL Circuit Metrics (L=${L.toFixed(1)}H, R=${R}Ω)`, bars: [{ label: 'τ (s)', value: parseFloat(tau) }, { label: 'I_max (A)', value: parseFloat(Imax) }, { label: 'U_L / 10', value: +(parseFloat(UL) / 10).toFixed(2) }] } : undefined,
    };
  }],
  ['hard', 'Unit 13B · LC Oscillations & Maxwell', (i) => {
    const L_mH = [1, 4, 9, 16, 25][i]; const C_uF = [4, 9, 16, 25, 4][i];
    const w = Math.round(1 / Math.sqrt(L_mH * 1e-3 * C_uF * 1e-6));
    const Qm = 2; const Im = ((w * Qm) / 1000).toFixed(2);
    const Tms = ((2 * Math.PI * 1000) / w).toFixed(2);
    return {
      qEn: `${i < 2 ? 'Using the harmonic LC charge waveform shown, an' : 'An'} ideal LC circuit with \\(L = ${L_mH}\\,\\text{mH}\\) and \\(C = ${C_uF}\\,\\mu\\text{F}\\) starts at \\(t = 0\\) with maximum charge \\(Q_{\\max} = 2.0\\,\\text{mC}\\) and zero current. Compute its angular frequency \\(\\omega\\), period \\(T\\), and peak current \\(I_{\\max}\\).`,
      qAr: `دائرة LC مثالية فيها \\(L = ${L_mH}\\,\\text{mH}\\) و\\(C = ${C_uF}\\,\\mu\\text{F}\\) تبدأ بشحنة عظمى \\(2.0\\,\\text{mC}\\). احسب التردد الزاوي والزمن الدوري والتيار الأعظمي.`,
      solEn: `The LC oscillator ODE \\(d^2q/dt^2 = -q/(LC)\\) gives \\(\\omega = 1/\\sqrt{(${L_mH}\\times 10^{-3})(${C_uF}\\times 10^{-6})} \\approx ${w}\\,\\text{rad/s}\\) and period \\(T = 2\\pi/\\omega \\approx ${Tms}\\,\\text{ms}\\). By energy conservation, peak current equals \\(I_{\\max} = \\omega Q_{\\max} = (${w})(0.002) = ${Im}\\,\\text{A}\\).`,
      solAr: `التردد الزاوي \\(${w}\\,\\text{rad/s}\\) والزمن الدوري \\(${Tms}\\,\\text{ms}\\) والتيار الأعظمي \\(${Im}\\,\\text{A}\\).`,
      fig: i < 2 ? { type: 'sinusoid', amplitude: 2.0, period: parseFloat(Tms), title: `LC Charge q(t) (L=${L_mH}mH, C=${C_uF}μF, T=${Tms}ms)` } : undefined,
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

writeApSciTrack(APPHYSCEM_CFG, UNITS, practiceRaw, APPHYSCEM_LINKS);
