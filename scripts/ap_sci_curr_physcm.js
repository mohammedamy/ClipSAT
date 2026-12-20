#!/usr/bin/env node
'use strict';

/**
 * Generates College Board AP Physics C: Mechanics (Calculus-Based, Revised 2025-2026 CED Units 1-7 + Gravitation/Drag Synthesis = 8 Chapters)
 * -> content/apphyscm/ (_meta.json, apphyscm-u1..u8.json, _practice-set.json) + src/apphyscm/index.njk
 */

const { b, writeApSciTrack } = require('./ap_sci_curr_helpers');

const APPHYSCM_CFG = {
  id: 'apphyscm',
  pfx: 'apphyscm',
  shortCode: 'AP Phys C: Mech',
  trackLabel: 'AP Physics C: Mechanics',
  titleEn: 'AP Physics C: Mechanics (Calculus-Based)',
  titleAr: 'الفيزياء المتقدمة C: الميكانيكا بالتفاضل والتكامل (AP Physics C: Mechanics)',
  subEn: 'Revised 2025–2026 College Board Calculus-Based CED: Differential/Integral Kinematics, Air-Drag ODEs, Potential Gradients, COM & Inertia Integrals, Rolling, SHM ODEs & Kepler Orbits',
  subAr: 'منهج مجلس الكليات المحدث 2025–2026 بالتفاضل والتكامل: الكينماتيكا التفاضلية، معادلات مقاومة الهواء، تدرج طاقة الوضع، تكاملات مركز الكتلة وعزم القصور، التذبذب التوافقي والمدارات',
  enTitle: 'AP Physics C: Mechanics (Calculus-Based) · 2025–2026 CED Syllabus & Bank',
  enDesc: 'Master AP Physics C: Mechanics with 8 calculus-based bilingual chapters, interactive physics labs, 1,344+ verified MCQs & FRQs, equations sheet, and 20 full exams.',
  keywords: 'AP Physics C Mechanics, Calculus-Based Physics, College Board 2025 CED, Air Drag ODE, Moment of Inertia Integral, Physical Pendulum, Kepler Orbits',
  color: '#ea580c',
  icon: '⚙️',
  tags: ['AP', 'College Board', 'Physics C', 'Calculus-Based', 'STEM'],
  scopeNotice: b(
    'Aligned 100% to the revised 2025–2026 College Board AP Physics C: Mechanics CED (unified 3-hour exam format): 40 MCQ (80 min, 4-choice A–D, 50%) + 4 FRQs (100 min, 50%: Mathematical Routines, Translation Between Representations, Experimental Design, QQT). Graphing calculator & Equations Sheet permitted throughout.',
    'متوافق 100% مع منهج AP Physics C: Mechanics المحدث 2025–2026 (صيغة 3 ساعات الموحدة): 40 سؤال اختيار من متعدد (80 د، 50%) و4 أسئلة مقالية (100 د، 50%) مع السماح بالحاسبة البيانية وورقة القوانين.'
  ),
  introDlEn: 'Download print-ready AP Physics C: Mechanics calculus worksheets, 20 full-length exams, complete Preparation Book (PDF & DOCX), and CBT packs.',
  introDlAr: 'حمّل أوراق عمل AP Physics C: Mechanics القابلة للطباعة و20 اختباراً كاملاً وكتاب التحضير الشامل بصيغتي PDF وDOCX وحزم الاختبار المحوسب.',
  pdfTitle: b('AP Physics C: Mechanics Complete Preparation Book (PDF)', 'كتاب التحضير الشامل لفيزياء AP C: الميكانيكا (PDF)'),
  pdfDesc: b('200 curated calculus-based AP Physics C: Mechanics problems with differential-equation proofs and complete solutions.', '200 مسألة ميكانيكا بالتفاضل والتكامل مع اشتقاقات المعادلات التفاضلية والحلول التفصيلية.'),
  docxTitle: b('AP Physics C: Mechanics Editable Book (DOCX)', 'كتاب تحضير AP Physics C: الميكانيكا القابل للتعديل (DOCX)'),
  docxDesc: b('Editable Word companion for AP Physics C instructors and calculus-based mechanics labs.', 'نسخة Word قابلة للتعديل لمعلمي فيزياء AP C والمختبرات.'),
  wsLibraryText: b('8 bilingual calculus-mechanics unit worksheets + 20 printable full-length exams with AP scoring rubrics.', '8 أوراق عمل ثنائية اللغة و20 اختباراً كاملاً قابلاً للطباعة مع نماذج التصحيح.'),
  eyebrow: b('College Board AP® · Calculus-Based 2025–2026 CED', 'مجلس الكليات AP® · بالتفاضل والتكامل 2025–2026'),
  stats: [
    b('8 Calculus-Based Chapters', '8 فصول بالتفاضل والتكامل'),
    b('1,344 Bank Items (MCQ + FRQ)', '1,344 سؤالاً (متعدد ومقالي)'),
    b('8 Interactive Mechanics Labs', '8 مختبرات ميكانيكا تفاعلية'),
    b('40 MCQ + 4 FRQ · 180 min', '40 متعدد + 4 مقالي · 180 د'),
  ],
  tgTitle: b('AP Physics C: Mechanics Full Exam (40 MCQ + 4 FRQ · 180 min)', 'اختبار AP Physics C: الميكانيكا الكامل (40 متعدد + 4 مقالي · 180 د)'),
  tgTitleEn: 'AP Physics C: Mechanics Full Exam',
  tgSprintTitle: b('AP Physics C: Mechanics Timed Sprint (20 Qs · 40 min)', 'تدريب سريع لفيزياء AP C: الميكانيكا (20 سؤالاً · 40 دقيقة)'),
  tgSections: b('Section I: 40 MCQ (80 min) · Section II: 4 FRQ (100 min) · Calculator & Equations Sheet', 'القسم الأول: 40 متعدد (80 د) · القسم الثاني: 4 مقالي (100 د) · الحاسبة وورقة القوانين'),
  tgIntro: b('Generate zero-redundancy AP Physics C: Mechanics exams calibrated to the revised 2025–2026 CED weights.', 'ولّد اختبارات AP Physics C: الميكانيكا خالية من التكرار وموزونة وفق المنهج المحدث.'),
  tgDesc: b('Full Section I + 4-archetype Section II calculus blueprint with scoring rubrics.', 'مخطط كامل للقسمين الأول والثاني بالتفاضل والتكامل مع نماذج التصحيح.'),
  examBtnSummary: '40 MCQ + 4 FRQ · 180 min',
  examBtnSummaryAr: '40 متعدد + 4 مقالي · 180 د',
  examMinutes: 180,
  psHeading: b('AP Physics C: Mechanics 50-Problem Mastery Set', 'مجموعة الإتقان (50 مسألة) لفيزياء AP C: الميكانيكا'),
  psIntro: b('Fifty non-redundant calculus-based mechanics problems spanning derivatives, drag ODEs, line-integral work, inertia integrals, physical pendulums, and central orbits.', 'خمسون مسألة ميكانيكا بالتفاضل والتكامل تغطي الاشتقاق ومقاومة الهواء والتكامل الخطي وعزم القصور والبندول الفيزيائي والمدارات.'),
  crossLinks: [
    { label: 'AP Physics C: E&M', chapterId: 'apphyscem-u1', trackId: 'apphyscem' },
    { label: 'AP Calculus BC', chapterId: 'apbc-c1', trackId: 'apbc' },
  ],
  syllabusMap: {
    heading: b('Revised 2025–2026 College Board AP Physics C: Mechanics CED Blueprint', 'المخطط الرسمي المحدث لمنهج AP Physics C: الميكانيكا'),
    intro: b('Covers all 7 official revised CED units plus dedicated synthesis of Universal Gravitation, Kepler Orbits & Separable ODEs.', 'يغطي الوحدات السبع الرسمية المحدثة إضافة إلى فصل متخصص في الجاذبية الكونية والمدارات والمعادلات التفاضلية.'),
    columns: [b('Chapter / CED', 'الفصل / الوحدة'), b('Calculus Focus', 'محاور التفاضل والتكامل'), b('Exam Weight', 'وزن الاختبار')],
    rows: [
      [b('Ch. 1 · CED Unit 1', 'فصل 1 · وحدة 1'), b('Derivatives/Integrals of r(t), v(t), a(t) & Parametric 2D', 'مشتقات وتكاملات الموضع والسرعة والتسارع'), b('10–15%', '10–15%')],
      [b('Ch. 2 · CED Unit 2', 'فصل 2 · وحدة 2'), b('Newton 2nd Law, Coupled Systems & Linear/Quadratic Drag ODEs', 'نيوتن الثاني ومعادلات مقاومة الهواء التفاضلية'), b('20–25%', '20–25%')],
      [b('Ch. 3 · CED Unit 3', 'فصل 3 · وحدة 3'), b('Work Line Integrals ∫F·dr, F = -dU/dx & Stability Equilibria', 'تكامل الشغل وتدرج طاقة الوضع والاستقرار'), b('15–20%', '15–20%')],
      [b('Ch. 4 · CED Unit 4', 'فصل 4 · وحدة 4'), b('Impulse Integrals ∫F dt, Continuous COM ∫x dm & Collisions', 'تكامل الدفع ومركز الكتلة المتصل والتصادمات'), b('10–15%', '10–15%')],
      [b('Ch. 5 · CED Unit 5', 'فصل 5 · وحدة 5'), b('Torque Cross Product r×F & Moment of Inertia Integrals ∫r² dm', 'الضرب الاتجاهي للعزم وتكاملات عزم القصور الذاتي'), b('10–15%', '10–15%')],
      [b('Ch. 6 · CED Unit 6', 'فصل 6 · وحدة 6'), b('Rolling Dynamics With Friction, L = r×p & Angular Impulse', 'ديناميكا التدحرج والزخم الزاوي المتجه والدفع الزاوي'), b('10–15%', '10–15%')],
      [b('Ch. 7 · CED Unit 7', 'فصل 7 · وحدة 7'), b('SHM ODE d²x/dt² = -ω²x, Physical & Torsional Pendulums', 'المعادلة التفاضلية للتذبذب والبندول الفيزيائي والالتوائي'), b('10–15%', '10–15%')],
      [b('Ch. 8 · Orbits & ODEs', 'فصل 8 · المدارات وODE'), b('Shell Theorem, Kepler Laws, Escape Speed & Calculus Lab FRQs', 'مبرهنة القشرة وقوانين كبلر وسرعة الإفلات'), b('Integrated', 'مدمج بالاختبار')],
    ],
  },
};

const APPHYSCM_LINKS = [
  { label: b('College Board AP Physics C: Mechanics CED', 'وصف منهج AP Physics C: الميكانيكا'), url: 'https://apcentral.collegeboard.org/courses/ap-physics-c-mechanics' },
  { label: b('AP Physics C: Mechanics Equations Sheet', 'ورقة قوانين AP Physics C: الميكانيكا'), url: 'https://apcentral.collegeboard.org/media/pdf/ap-physics-c-mechanics-equations-sheet.pdf' },
];

const UNITS = [
  {
    id: 'apphyscm-u1',
    titleEn: 'Kinematics With Calculus',
    titleAr: 'الكينماتيكا بالتفاضل والتكامل',
    railEn: '1. Calculus Kinematics',
    railAr: '1. الكينماتيكا التفاضلية',
    unitBadge: 'CED Unit 1',
    weightBadge: '10–15%',
    domain: 'Unit 1 · Kinematics (Calculus)',
    introEn: 'Unit 1 replaces constant-acceleration algebra with instantaneous derivatives \\(\\vec{v} = d\\vec{r}/dt\\), \\(\\vec{a} = d\\vec{v}/dt\\), definite integrals \\(\\Delta x = \\int v\\,dt\\), and chain-rule acceleration \\(a = v\\,dv/dx\\) for non-uniform motion.',
    introAr: 'تستبدل الوحدة الأولى جبر التسارع الثابت بالمشتقات اللحظية والتكاملات المحددة وقاعدة السلسلة \\(a = v\\,dv/dx\\) للحركة ذات التسارع المتغير.',
    def: [
      'Definition · Instantaneous Vector Derivatives & Integrals',
      'تعريف · المشتقات والتكاملات المتجهة للحركة',
      '\\(\\vec{v}(t) = \\frac{d\\vec{r}}{dt}\\), \\(\\vec{a}(t) = \\frac{d\\vec{v}}{dt} = \\frac{d^2\\vec{r}}{dt^2}\\), and inversely \\(\\Delta\\vec{v} = \\int_{t_1}^{t_2}\\vec{a}(t)\\,dt\\) and \\(\\Delta\\vec{r} = \\int_{t_1}^{t_2}\\vec{v}(t)\\,dt\\).',
      'السرعة مشتقة الموضع والتسارع مشتقة السرعة، وبالتكامل المحدد نحصل على تغير السرعة والإزاحة من المنحنيات المتغيرة.',
    ],
    fig1: { type: 'plot', title: 'Cubic Position x(t)=t³-6t²+9t vs Velocity v(t)=3t²-12t+9', xl: [0, 4.5], yl: [-5, 10], fns: [{ expr: 'x^3 - 6*x^2 + 9*x', color: '#ea580c' }, { expr: '3*x^2 - 12*x + 9', color: '#2563eb' }], pts: [[1, 4], [3, 0]] },
    fig1Cap: ['Zeros of v(t) at t = 1 s and t = 3 s correspond precisely to local extrema (turning points) of x(t).', 'أصفار السرعة عند t=1 وt=3 تطابق تماماً القيم العظمى والصغرى المحلية لمنحنى الموضع.'],
    core: [
      'When acceleration is given as a function of position \\(a(x)\\) instead of time, apply the chain rule \\(a = \\frac{dv}{dt} = \\frac{dv}{dx}\\frac{dx}{dt} = v\\frac{dv}{dx}\\), integrating \\(\\frac{1}{2}(v^2 - v_0^2) = \\int_{x_0}^x a(x)\\,dx\\).',
      'عندما يُعطى التسارع كدالة في الموضع نستخدم قاعدة السلسلة \\(a = v\\,dv/dx\\) ونكامل الطرفين مباشرة.',
    ],
    thm: [
      '2D Parametric Speed & Normal/Tangential Acceleration',
      'السرعة البارامترية والتسارع المماسي والعمودي',
      'Given \\(\\vec{r}(t) = x(t)\\hat{i} + y(t)\\hat{j}\\), speed is \\(|\\vec{v}| = \\sqrt{\\dot{x}^2 + \\dot{y}^2}\\); tangential acceleration \\(a_t = d|\\vec{v}|/dt\\) changes speed while normal acceleration \\(a_n = v^2/R\\) curves the trajectory.',
      'السرعة العددية \\(\\sqrt{\\dot{x}^2 + \\dot{y}^2}\\)؛ يغيّر التسارع المماسي مقدار السرعة بينما يحني العمودي اتجاه المسار.',
    ],
    exp: {
      canvasId: 'apphyscmU1Canvas',
      titleEn: 'Interactive Non-Uniform Acceleration & Integral Lab',
      titleAr: 'مختبر التسارع المتغير والتكامل التفاعلي',
      ariaEn: 'Interactive calculus kinematics polynomial position velocity acceleration explorer',
      ariaAr: 'مستكشف تفاعلي لمشتقات وتكاملات الموضع والسرعة والتسارع',
      capEn: 'Time t, cubic coefficient β, instantaneous x(t), v(t), and a(t)',
      capAr: 'الزمن ومعامل التكعيب والموضع والسرعة والتسارع اللحظي',
      controls: [
        { id: 'apphyscmU1T', labelEn: 'Time t (s)', labelAr: 'الزمن t (s)', min: 0, max: 4.0, value: 2.0, step: 0.25, dispId: 'apphyscmU1TVal', dispVal: '2.00 s' },
        { id: 'apphyscmU1B', labelEn: 'Jerk Param β (m/s³)', labelAr: 'معامل الجيرك β', min: 1, max: 6, value: 3, step: 1, dispId: 'apphyscmU1BVal', dispVal: '3 m/s³' },
      ],
      readouts: [
        ['apphyscmU1X', 'x(t) = (β/6)t³', 'الموضع x(t)', '4.00 m'],
        ['apphyscmU1V', 'v(t) = (β/2)t²', 'السرعة v(t)', '6.00 m/s'],
        ['apphyscmU1A', 'a(t) = βt', 'التسارع a(t)', '6.00 m/s²'],
      ],
      noteEn: 'Never apply v = v0 + at when a(t) varies with time—always integrate a(t) dt!',
      noteAr: 'لا تستخدم معادلات التسارع الثابت أبداً عندما يتغير التسارع مع الزمن؛ كامل a(t) dt دائماً!',
    },
    fig2: { type: 'plot', title: 'Time-Varying Acceleration a(t) = 6t (Area = Δv = 3t²)', xl: [0, 4], yl: [0, 26], fns: [{ expr: '6*x', color: '#dc2626' }], pts: [[2, 12], [4, 24]] },
    fig2Cap: ['Integrating linear acceleration a(t) = 6t from 0 to 4 s yields Δv = 48 m/s (triangular area).', 'تكامل التسارع الخطي 6t من 0 إلى 4 ثوانٍ يعطي تغير سرعة 48 m/s.'],
    deep: [
      'Total distance traveled equals \\(\\int_{t_1}^{t_2} |v(t)|\\,dt\\), requiring you to split the integral at every velocity zero where the particle reverses direction.',
      'المسافة الكلية تساوي تكامل القيمة المطلقة للسرعة \\(\\int |v(t)|dt\\) مما يتطلب تجزئة التكامل عند نقاط انعكاس الحركة.',
    ],
    warn: [
      'AP FRQ Pitfall · Forgetting Integration Constants (Initial Conditions)',
      'خطأ شائع · نسيان ثوابت التكامل (الشروط الابتدائية)',
      'Always include \\(v_0\\) when integrating \\(a(t)\\) and \\(x_0\\) when integrating \\(v(t)\\): \\(v(t) = v_0 + \\int_0^t a(t\')\\,dt\'\\).',
      'أضف دائماً السرعة الابتدائية \\(v_0\\) والموضع الابتدائي \\(x_0\\) عند إجراء التكامل المحدد.',
    ],
    pf: [
      'Calculus Proof of Constant-Acceleration Kinematics',
      'برهان معادلات التسارع الثابت بالتكامل',
      'For constant \\(a\\), \\(v(t) = v_0 + \\int_0^t a\\,dt = v_0 + at\\); integrating again yields \\(x(t) = x_0 + v_0 t + \\frac{1}{2}at^2\\).',
      'بتكامل التسارع الثابت مرتين مع الشروط الابتدائية نحصل مباشرة على معادلتي السرعة والموضع.',
    ],
    tip: [
      'Exam Strategy · Distance vs Displacement Check',
      'استراتيجية · التمييز بين المسافة والإزاحة بالتكامل',
      'Displacement \\(\\int v\\,dt\\) lets negative areas subtract; total distance \\(\\int |v|\\,dt\\) adds the magnitudes of every interval between roots of \\(v(t) = 0\\).',
      'الإزاحة تطرح المساحات السالبة أما المسافة فتجمع مقادير المساحات بين أصفار السرعة.',
    ],
    table: [
      'Calculus Kinematics Operators',
      'مؤثرات الكينماتيكا بالتفاضل والتكامل',
      [['Given', 'المعطى'], ['To Find', 'المطلوب'], ['Operation', 'العملية الرياضية']],
      [
        [['x(t)', 'الموضع'], ['v(t), a(t)', 'السرعة والتسارع'], ['Differentiate dx/dt, d²x/dt²', 'الاشتقاق بالنسبة للزمن']],
        [['a(t), v0', 'التسارع'], ['v(t)', 'السرعة'], ['v0 + ∫ a(t) dt', 'التكامل المحدد']],
        [['a(x), v0', 'تسارع بدلالة x'], ['v(x)', 'سرعة بدلالة x'], ['(1/2)(v² - v0²) = ∫ a(x) dx', 'قاعدة السلسلة v dv/dx']],
      ],
    ],
    cards: [
      ['Velocity Derivative', 'مشتقة الموضع', '\\(\\vec{v} = d\\vec{r}/dt\\)', '\\(\\vec{v} = d\\vec{r}/dt\\)'],
      ['Acceleration Derivative', 'مشتقة السرعة', '\\(\\vec{a} = d\\vec{v}/dt = d^2\\vec{r}/dt^2\\)', '\\(\\vec{a} = d\\vec{v}/dt\\)'],
      ['Chain-Rule Accel', 'قاعدة السلسلة للتسارع', '\\(a = v\\,dv/dx\\)', '\\(a = v\\,dv/dx\\)'],
      ['Total Distance', 'المسافة الكلية', '\\(D = \\int_{t_1}^{t_2} |v(t)|\\,dt\\)', '\\(D = \\int |v(t)|\\,dt\\)'],
      ['Average Velocity', 'متوسط السرعة', '\\(\\bar{v} = \\frac{1}{t_2-t_1}\\int_{t_1}^{t_2} v(t)\\,dt\\)', '\\(\\bar{v} = \\Delta x / \\Delta t\\)'],
    ],
    worked: [
      ['Cubic Position Turning Points', 'نقاط انعكاس حركة تكعيبية', 'A particle moves as \\(x(t) = 2t^3 - 9t^2 + 12t\\). Find all times when velocity is zero and acceleration at \\(t = 2\\,\\text{s}\\).', 'يتحرك جسيم وفق \\(x(t) = 2t^3 - 9t^2 + 12t\\). أوجد لحظات السكون اللحظي والتسارع عند 2 s.', '\\(v(t) = 6t^2 - 18t + 12 = 6(t-1)(t-2) = 0 \\Rightarrow t = 1, 2\\,\\text{s}\\). \\(a(t) = 12t - 18 \\Rightarrow a(2) = +6\\,\\text{m/s}^2\\).', 'السرعة تنعدم عند \\(t=1, 2\\,\\text{s}\\) والتسارع عند 2 s هو \\(+6\\,\\text{m/s}^2\\).'],
      ['Integrating Linear Acceleration', 'تكامل تسارع خطي متغير', 'Starting from rest at \\(x = 0\\), a rocket has \\(a(t) = 4t\\). Find velocity and position at \\(t = 3\\,\\text{s}\\).', 'ينطلق صاروخ من السكون بتسارع \\(a(t) = 4t\\). أوجد السرعة والموضع عند 3 ثوانٍ.', '\\(v(t) = 2t^2 \\Rightarrow v(3) = 18\\,\\text{m/s}\\); \\(x(t) = \\frac{2}{3}t^3 \\Rightarrow x(3) = 18\\,\\text{m}\\).', '\\(v(3) = 18\\,\\text{m/s}\\) و\\(x(3) = 18\\,\\text{m}\\).'],
      ['Position-Dependent Acceleration', 'تسارع دالة في الموضع', 'A particle at \\(x = 0\\) with \\(v_0 = 2\\,\\text{m/s}\\) has \\(a(x) = 3x^2\\). Find speed at \\(x = 2\\,\\text{m}\\).', 'جسيم سرعته الابتدائية 2 m/s عند الأصل وتسارعه \\(a(x) = 3x^2\\). أوجد سرعته عند 2 m.', '\\(\\frac{1}{2}(v^2 - 4) = \\int_0^2 3x^2\\,dx = 8 \\Rightarrow v^2 = 20 \\Rightarrow v = 4.47\\,\\text{m/s}\\).', '\\(v^2 - 4 = 16\\) ومنه \\(v = \\sqrt{20} = 4.47\\,\\text{m/s}\\).'],
      ['2D Parametric Acceleration Magnitude', 'مقدار التسارع البارامتري ثنائي البعد', 'Given \\(\\vec{r}(t) = (3t^2)\\hat{i} + (4t^3)\\hat{j}\\), find \\(|\\vec{a}(1)|\\).', 'إذا كان \\(\\vec{r}(t) = 3t^2\\hat{i} + 4t^3\\hat{j}\\) فأوجد مقدار التسارع عند 1 s.', '\\(\\vec{a}(t) = 6\\hat{i} + 24t\\hat{j} \\Rightarrow |\\vec{a}(1)| = \\sqrt{6^2 + 24^2} = \\sqrt{612} = 24.7\\,\\text{m/s}^2\\).', '\\(|\\vec{a}(1)| = \\sqrt{36 + 576} = 24.7\\,\\text{m/s}^2\\).'],
    ],
    practice: [
      ['Given \\(x(t) = 5t^2 - 20t + 7\\), find the time when the particle reverses direction.', 'إذا كان \\(x(t) = 5t^2 - 20t + 7\\) فأوجد لحظة انعكاس الحركة.', '\\(v(t) = 10t - 20 = 0 \\Rightarrow t = 2.0\\,\\text{s}\\).', '\\(v(t) = 10t - 20 = 0 \\Rightarrow t = 2.0\\,\\text{s}\\).', [['Differentiate x(t) to get v(t).', 'اشتق x(t) لإيجاد v(t).'], ['Set 10t - 20 = 0.', 'ساوِ السرعة بالصفر.'], ['Solve t = 2 s.', 'الناتج 2 s.']]],
      ['If \\(v(t) = 3t^2\\) and \\(x(0) = 5\\,\\text{m}\\), find \\(x(2)\\).', 'إذا كانت \\(v(t) = 3t^2\\) و\\(x(0) = 5\\,\\text{m}\\) فأوجد \\(x(2)\\).', '\\(x(2) = 5 + \\int_0^2 3t^2\\,dt = 5 + 8 = 13\\,\\text{m}\\).', '\\(x(2) = 5 + 2^3 = 13\\,\\text{m}\\).', [['Integrate 3t^2 -> t^3.', 'كامل 3t^2 لتصبح t^3.'], ['Evaluate at t = 2 -> 8.', 'عوّض t=2 لتحصل على 8.'], ['Add initial x(0) = 5.', 'أضف الموضع الابتدائي 5.']]],
      ['A particle has \\(v(t) = 4 - 2t\\). Find total distance traveled from \\(t = 0\\) to \\(t = 4\\,\\text{s}\\).', 'سرعة جسيم \\(v(t) = 4 - 2t\\). أوجد المسافة الكلية من 0 إلى 4 ثوانٍ.', 'Zero at \\(t=2\\): \\(\\int_0^2 (4-2t)dt = +4\\), \\(\\int_2^4 |4-2t|dt = 4\\) → total distance = \\(8.0\\,\\text{m}\\) (displacement = 0).', 'ينعكس عند t=2 فتكون المسافة \\(4 + 4 = 8.0\\,\\text{m}\\).', [['Find root v=0 at t=2.', 'أوجد جذر السرعة t=2.'], ['Integrate [0,2] and [2,4] separately.', 'كامل الفترتين منفصلتين.'], ['Sum absolute values: 4 + 4 = 8 m.', 'اجمع القيم المطلقة: 8 m.']]],
      ['Given \\(a(t) = 6\\cos(2t)\\) and \\(v(0) = 0\\), write \\(v(t)\\).', 'إذا كان \\(a(t) = 6\\cos(2t)\\) و\\(v(0)=0\\) فاكتب \\(v(t)\\).', '\\(v(t) = \\int_0^t 6\\cos(2t\')\\,dt\' = 3\\sin(2t)\\).', '\\(v(t) = 3\\sin(2t)\\).', [['Antiderivative of cos(2t) is (1/2)sin(2t).', 'تكامل cos(2t) هو (1/2)sin(2t).'], ['Multiply by 6 -> 3 sin(2t).', 'اضرب في 6.'], ['Check v(0) = 0.', 'تحقق من v(0)=0.']]],
      ['When is speed increasing for a 1D particle described by \\(v(t)\\) and \\(a(t)\\)?', 'متى تتزايد السرعة العددية لجسيم في بعد واحد بدلالة v(t) وa(t)؟', 'Whenever \\(v(t) \\cdot a(t) > 0\\) (since \\(\\frac{d}{dt}(v^2) = 2va > 0\\)).', 'عندما يكون حاصل الضرب \\(v(t)\\cdot a(t) > 0\\).', [['Differentiate v^2 with respect to t.', 'اشتق v^2 بالنسبة للزمن.'], ['Require 2va > 0.', 'اشترط 2va > 0.'], ['Same sign for v and a.', 'نفس الإشارة لـ v وa.']]],
    ],
  },
  {
    id: 'apphyscm-u2',
    titleEn: 'Newtonian Dynamics & Air-Drag ODEs',
    titleAr: 'الديناميكا النيوتنية ومعادلات مقاومة الهواء التفاضلية',
    railEn: '2. Dynamics & Drag ODE',
    railAr: '2. الديناميكا ومقاومة الهواء',
    unitBadge: 'CED Unit 2',
    weightBadge: '20–25%',
    domain: 'Unit 2 · Force and Translational Dynamics (Calculus)',
    introEn: 'The highest-weighted AP Physics C: Mechanics unit (20–25%) combines vector Newton’s laws, coupled Atwood/incline systems, banked circular curves, and separable differential equations for linear (\\(-bv\\)) and quadratic (\\(-cv^2\\)) resistive drag.',
    introAr: 'أعلى وحدات الميكانيكا وزناً (20–25%)، تجمع قوانين نيوتن المتجهة والمنعطفات المائلة وحل المعادلات التفاضلية القابلة للفصل لمقاومة الهواء الخطية والتربيعية.',
    def: [
      'Definition · Velocity-Dependent Linear Drag ODE',
      'تعريف · المعادلة التفاضلية لمقاومة الهواء الخطية',
      'For a falling mass under \\(F_{\\text{drag}} = -bv\\): \\(m\\frac{dv}{dt} = mg - bv\\). Terminal velocity occurs when \\(dv/dt = 0 \\Rightarrow v_T = mg/b\\). Separating variables yields \\(v(t) = v_T(1 - e^{-bt/m})\\).',
      'لجسم ساقط بمقاومة خطية \\(m\\frac{dv}{dt} = mg - bv\\)، السرعة الحدية \\(v_T = mg/b\\) والحل الأسي \\(v(t) = v_T(1 - e^{-bt/m})\\).',
    ],
    fig1: { type: 'plot', title: 'Falling Object With Linear Air Drag v(t) = v_T (1 - e^(-t/τ))', xl: [0, 8], yl: [0, 22], fns: [{ expr: '20*(1 - Math.exp(-x/1.5))', color: '#ea580c' }, { expr: '20', color: '#64748b' }], pts: [[1.5, 12.64]] },
    fig1Cap: ['Velocity starts with slope g (zero drag at t=0) and asymptotically approaches terminal speed v_T = mg/b with time constant τ = m/b.', 'تبدأ السرعة بميل g وتقترب تقاربياً من السرعة الحدية v_T بثابت زمني τ = m/b.'],
    core: [
      'For quadratic air drag \\(F_d = cv^2\\) (high-speed skydiver), terminal speed is \\(v_T = \\sqrt{mg/c}\\): doubling mass increases terminal speed by \\(\\sqrt{2}\\) (whereas linear drag doubles \\(v_T\\)).',
      'في مقاومة الهواء التربيعية \\(cv^2\\) تكون السرعة الحدية \\(v_T = \\sqrt{mg/c}\\) فتتناسب مع جذر الكتلة.',
    ],
    thm: [
      'Horizontal Drag Exponential Decay & Finite Stopping Distance',
      'التباطؤ الأسي الأفقي ومسافة التوقف المحدودة',
      'If a boat coasts horizontally under \\(-bv = m\\frac{dv}{dt}\\), speed decays as \\(v(t) = v_0 e^{-bt/m}\\), yet integrating \\(\\int_0^\\infty v(t)\\,dt\\) gives a FINITE total coasting distance \\(x_{\\max} = mv_0/b\\)!',
      'لجسم يتباطأ أفقياً بمقاومة خطية تتناقص سرعته أسياً \\(v_0 e^{-bt/m}\\) لكن المسافة الكلية محدودة تماماً \\(x_{\\max} = mv_0/b\\)!',
    ],
    exp: {
      canvasId: 'apphyscmU2Canvas',
      titleEn: 'Interactive Resistive Drag ODE & Terminal Speed Lab',
      titleAr: 'مختبر معادلة مقاومة الهواء التفاضلية',
      ariaEn: 'Interactive AP Physics C linear drag differential equation terminal velocity simulator',
      ariaAr: 'محاكي تفاعلي للمعادلة التفاضلية لمقاومة الهواء الخطية والسرعة الحدية',
      capEn: 'Mass m, drag coefficient b, terminal velocity v_T, time constant τ = m/b, and v(τ)',
      capAr: 'الكتلة ومعامل المقاومة والسرعة الحدية وثابت الزمن τ والسرعة عند τ',
      controls: [
        { id: 'apphyscmU2M', labelEn: 'Mass m (kg)', labelAr: 'الكتلة m (kg)', min: 1, max: 10, value: 4, step: 1, dispId: 'apphyscmU2MVal', dispVal: '4 kg' },
        { id: 'apphyscmU2B', labelEn: 'Drag b (N·s/m)', labelAr: 'معامل المقاومة b', min: 0.5, max: 4.0, value: 2.0, step: 0.5, dispId: 'apphyscmU2BVal', dispVal: '2.0 N·s/m' },
      ],
      readouts: [
        ['apphyscmU2Vt', 'Terminal Speed v_T', 'السرعة الحدية v_T', '19.6 m/s'],
        ['apphyscmU2Tau', 'Time Constant τ = m/b', 'ثابت الزمن τ', '2.00 s'],
        ['apphyscmU2A0', 'Initial Accel a(0)', 'التسارع الابتدائي', '9.80 m/s²'],
      ],
      noteEn: 'Watch how a(t) = g e^(-bt/m) starts at g and decays exponentially to zero as drag force approaches mg.',
      noteAr: 'لاحظ أن التسارع يبدأ من g ويتناقص أسياً نحو الصفر كلما اقتربت قوة المقاومة من الوزن mg.',
    },
    fig2: { type: 'plot', title: 'Acceleration Decay a(t) = g e^(-bt/m) During Linear Drag Fall', xl: [0, 8], yl: [0, 11], fns: [{ expr: '9.8*Math.exp(-x/1.5)', color: '#dc2626' }], pts: [[0, 9.8], [1.5, 3.6]] },
    fig2Cap: ['Because net force mg - bv shrinks as speed builds, downward acceleration decreases monotonically from g toward zero.', 'مع تزايد السرعة تتقلص القوة المحصلة فيتناقص التسارع تدريجياً من g نحو الصفر.'],
    deep: [
      'On a frictionless banked curve of angle \\(\\theta\\), horizontal normal component provides centripetal force \\(F_N\\sin\\theta = mv^2/r\\) while \\(F_N\\cos\\theta = mg\\), yielding ideal speed \\(v = \\sqrt{rg\\tan\\theta}\\).',
      'على منعطف مائل أملس توفر المركبة الأفقية للقوة العمودية القوة المركزية بسرعة مثالية \\(v = \\sqrt{rg\\tan\\theta}\\).',
    ],
    warn: [
      'AP FRQ Pitfall · Forgetting the Negative Sign When Integrating dv/(mg - bv)',
      'خطأ شائع · نسيان الإشارة السالبة عند تكامل dv/(mg - bv)',
      'With substitution \\(u = mg - bv\\), \\(du = -b\\,dv\\), so \\(\\int_0^v \\frac{dv}{mg - bv} = -\\frac{1}{b}\\ln\\left(\\frac{mg - bv}{mg}\\right) = \\frac{t}{m}\\). Always verify \\(v(0)=0\\) and \\(v(\\infty)=mg/b\\)!',
      'عند التعويض \\(u = mg - bv\\) تذكر عامل \\(-1/b\\) وتحقق دائماً من الشرطين \\(v(0)=0\\) و\\(v(\\infty)=mg/b\\)!',
    ],
    pf: [
      'Separable ODE Solution for Horizontal Quadratic Drag',
      'حل المعادلة التفاضلية لمقاومة الهواء التربيعية الأفقية',
      '\\(m\\frac{dv}{dt} = -cv^2 \\Rightarrow \\int_{v_0}^v \\frac{dv}{v^2} = -\\frac{c}{m}t \\Rightarrow \\frac{1}{v} - \\frac{1}{v_0} = \\frac{ct}{m} \\Rightarrow v(t) = \\frac{v_0}{1 + (cv_0/m)t}\\).',
      'بفصل المتغيرات وتكامل \\(dv/v^2\\) نحصل على الحل الصريح \\(v(t) = v_0/(1 + cv_0 t/m)\\).',
    ],
    tip: [
      'Exam Strategy · Coffee-Filter Terminal Speed Linearization',
      'استراتيجية · التحويل الخطي لتجربة فلاتر القهوة',
      'For quadratic drag \\(N mg = c v_T^2\\), plotting \\(v_T^2\\) vs number of stacked filters \\(N\\) yields a straight line of slope \\(mg/c\\).',
      'في تجربة فلاتر القهوة ارسم \\(v_T^2\\) مقابل عدد الفلاتر N لتحصل على خط مستقيم ميله \\(mg/c\\).',
    ],
    table: [
      'Linear vs Quadratic Drag Solutions',
      'مقارنة المقاومة الخطية والتربيعية',
      [['Drag Law', 'قانون المقاومة'], ['ODE (Falling)', 'المعادلة التفاضلية'], ['Terminal Speed v_T', 'السرعة الحدية']],
      [
        [['Linear (-bv)', 'خطية (-bv)'], ['m dv/dt = mg - bv', 'm dv/dt = mg - bv'], ['v_T = mg / b (∝ m)', 'mg / b']],
        [['Quadratic (-cv²)', 'تربيعية (-cv²)'], ['m dv/dt = mg - cv²', 'm dv/dt = mg - cv²'], ['v_T = √(mg / c) (∝ √m)', '√(mg / c)']],
      ],
    ],
    cards: [
      ['Linear Drag v(t)', 'سرعة السقوط بمقاومة خطية', '\\(v(t) = \\frac{mg}{b}(1 - e^{-bt/m})\\)', '\\(v(t) = (mg/b)(1 - e^{-bt/m})\\)'],
      ['Horizontal Linear x_max', 'أقصى مسافة تباطؤ خطي', '\\(x_{\\max} = mv_0 / b\\)', '\\(x_{\\max} = mv_0 / b\\)'],
      ['Quadratic Terminal v_T', 'السرعة الحدية التربيعية', '\\(v_T = \\sqrt{mg / c}\\)', '\\(v_T = \\sqrt{mg / c}\\)'],
      ['Banked Curve Speed', 'سرعة المنعطف المائل', '\\(v = \\sqrt{rg\\tan\\theta}\\) (frictionless)', '\\(v = \\sqrt{rg\\tan\\theta}\\)'],
      ['Drag Time Constant', 'ثابت الزمن للمقاومة', '\\(\\tau = m / b\\)', '\\(\\tau = m / b\\)'],
    ],
    worked: [
      ['Solving Linear Drag ODE', 'حل معادلة السقوط بمقاومة خطية', 'A 2.0 kg sphere falls from rest with \\(F_d = -4.0v\\) (\\(g=10\\)). Find \\(v_T\\), \\(\\tau\\), and speed at \\(t = 0.50\\,\\text{s}\\).', 'تسقط كرة 2.0 kg من السكون بمقاومة \\(-4.0v\\). أوجد السرعة الحدية وثابت الزمن والسرعة عند 0.50 s.', '\\(v_T = 20/4.0 = 5.0\\,\\text{m/s}\\), \\(\\tau = 2.0/4.0 = 0.50\\,\\text{s}\\); \\(v(0.50) = 5.0(1 - e^{-1}) = 3.16\\,\\text{m/s}\\).', '\\(v_T = 5.0\\,\\text{m/s}\\) و\\(\\tau = 0.50\\,\\text{s}\\) والسرعة عند \\(\\tau\\) هي \\(3.16\\,\\text{m/s}\\).'],
      ['Finite Stopping Distance in Viscous Fluid', 'مسافة التوقف في مائع لزج', 'A 0.50 kg puck glides horizontally with \\(v_0 = 8.0\\,\\text{m/s}\\) under \\(F_d = -2.0v\\). Find total distance before stopping.', 'ينزلق قرص 0.50 kg بسرعة 8.0 m/s بمقاومة \\(-2.0v\\). أوجد أقصى مسافة.', '\\(x_{\\max} = \\int_0^\\infty v_0 e^{-bt/m}\\,dt = mv_0/b = (0.50)(8.0)/2.0 = 2.0\\,\\text{m}\\).', '\\(x_{\\max} = mv_0/b = 2.0\\,\\text{m}\\).'],
      ['Quadratic Drag Scaling', 'تناسب السرعة الحدية التربيعية', 'One coffee filter has terminal speed 1.2 m/s under \\(cv^2\\). Find terminal speed of 4 stacked filters.', 'فلتر قهوة سرعته الحدية 1.2 m/s. ما السرعة الحدية لـ 4 فلاتر متراكبة؟', 'Quadrupling mass doubles \\(v_T = \\sqrt{4mg/c} = 2(1.2) = 2.4\\,\\text{m/s}\\).', 'مضاعفة الكتلة 4 مرات تضاعف السرعة الحدية مرتين إلى 2.4 m/s.'],
      ['Banked Highway Ideal Speed', 'السرعة المثالية لمنعطف مائل', 'A frictionless curve of radius 90 m is banked at 30° (\\(g=10\\)). Find ideal design speed.', 'منعطف أملس نصف قطره 90 m ومائل بزاوية 30°. أوجد السرعة المثالية.', '\\(v = \\sqrt{(90)(10)\\tan 30^\\circ} = \\sqrt{519.6} = 22.8\\,\\text{m/s}\\).', '\\(v = \\sqrt{900\\tan 30^\\circ} = 22.8\\,\\text{m/s}\\).'],
    ],
    practice: [
      ['Write the differential equation for a mass \\(m\\) launched straight UP with linear drag \\(-bv\\).', 'اكتب المعادلة التفاضلية لكتلة قُذفت رأسياً لأعلى بوجود مقاومة هواء خطية.', 'Taking upward as positive, both gravity and drag point downward: \\(m\\frac{dv}{dt} = -mg - bv\\).', 'باعتبار الأعلى موجباً تشير القوتان لأسفل: \\(m\\frac{dv}{dt} = -mg - bv\\).', [['Check direction of gravity (down).', 'الجاذبية لأسفل.'], ['Check direction of drag while rising (down).', 'المقاومة تعاكس الصعود فتكون لأسفل.'], ['Write m dv/dt = -mg - bv.', 'اكتب المعادلة.']]],
      ['A falling object reaches terminal speed \\(v_T = 30\\,\\text{m/s}\\) under linear drag. What is its acceleration when \\(v = 15\\,\\text{m/s}\\)?', 'جسم سرعته الحدية 30 m/s بمقاومة خطية. ما تسارعه عند سرعة 15 m/s؟', '\\(a = g(1 - v/v_T) = g(1 - 15/30) = 0.5g \\approx 4.9\\,\\text{m/s}^2\\).', '\\(a = g(1 - 0.5) = 0.5g\\).', [['Substitute bv = mg(v/v_T).', 'عوّض عن bv بدلالة v_T.'], ['Factor a = g(1 - v/v_T).', 'استخرج g عاملاً مشتركاً.'], ['Evaluate 0.5g.', 'الناتج 0.5g.']]],
      ['Using \\(m\\frac{dv}{dt} = -cv^2\\), what happens to total stopping distance \\(\\int_0^\\infty v(t)\\,dt\\)?', 'في المقاومة التربيعية الأفقية \\(-cv^2\\)، ما ناتج تكامل المسافة الكلية؟', 'Since \\(v(t) \\sim 1/t\\), the integral \\(\\int dt/t\\) diverges logarithmically (mathematically unbounded unless another friction stops it).', 'يتباعد التكامل لوغاريتمياً لأن \\(v(t) \\sim 1/t\\).', [['Recall v(t) = v0/(1 + kt).', 'تذكر شكل v(t).'], ['Integrate 1/(1+kt) -> ln(1+kt).', 'التكامل لوغاريتمي.'], ['Diverges as t -> ∞.', 'يتباعد عند اللانهاية.']]],
      ['A particle moving at \\(v_0\\) under \\(F = -bv\\) slows to \\(v_0/e\\) in 3.0 s. Find \\(m/b\\).', 'جسيم يتباطأ من \\(v_0\\) إلى \\(v_0/e\\) خلال 3.0 s تحت مقاومة \\(-bv\\). أوجد \\(m/b\\).', 'By definition of the exponential time constant, \\(\\tau = m/b = 3.0\\,\\text{s}\\).', 'ثابت الزمن \\(\\tau = m/b = 3.0\\,\\text{s}\\).', [['Write v(t) = v0 e^(-t/τ).', 'اكتب معادلة التناقص.'], ['Match v0 e^(-1) at t = 3 s.', 'طابق الأس عند t=3 s.'], ['Conclude m/b = 3.0 s.', 'الناتج 3.0 s.']]],
      ['In a conical pendulum, how does increasing angular speed \\(\\omega\\) affect angle \\(\\theta\\) from the vertical?', 'في بندول مخروطي كيف يؤثر رفع السرعة الزاوية ω في الزاوية θ مع الرأسي؟', 'Since \\(\\cos\\theta = g/(L\\omega^2)\\), increasing \\(\\omega\\) decreases \\(\\cos\\theta\\) and swings the bob OUTWARD (larger \\(\\theta\\)).', 'بما أن \\(\\cos\\theta = g/(L\\omega^2)\\) فإن زيادة ω توسّع الزاوية θ للخارج.', [['Balance T cosθ = mg and T sinθ = mω²L sinθ.', 'وازن المركبتين.'], ['Solve cosθ = g/(Lω²).', 'احسب cosθ.'], ['Larger ω -> larger θ.', 'زيادة ω تكبر الزاوية.']]],
    ],
  },
  {
    id: 'apphyscm-u3',
    titleEn: 'Work Integrals & Potential Energy Gradients',
    titleAr: 'تكاملات الشغل وتدرج طاقة الوضع والاستقرار',
    railEn: '3. Work & F=-dU/dx',
    railAr: '3. تكامل الشغل وF=-dU/dx',
    unitBadge: 'CED Unit 3',
    weightBadge: '15–20%',
    domain: 'Unit 3 · Work, Energy, and Power (Calculus)',
    introEn: 'Unit 3 generalizes work to line integrals \\(W = \\int \\vec{F}\\cdot d\\vec{r}\\), derives conservative force from potential energy via \\(F_x = -dU/dx\\), classifies stable/unstable equilibria using \\(d^2U/dx^2\\), and computes instantaneous power \\(P = dW/dt = \\vec{F}\\cdot\\vec{v}\\).',
    introAr: 'تعمم الوحدة الثالثة الشغل إلى التكامل الخطي وتشتق القوى المحافظة من طاقة الوضع عبر \\(F_x = -dU/dx\\) وتصنف نقاط الاتزان المستقر وغير المستقر باستخدام المشتقة الثانية.',
    def: [
      'Definition · Conservative Force Gradient & Equilibrium Stability',
      'تعريف · تدرج القوة المحافظة واستقرار الاتزان',
      '\\(W = \\int_{r_1}^{r_2} \\vec{F}\\cdot d\\vec{r}\\), \\(\\Delta U = -\\int \\vec{F}_c\\cdot d\\vec{r}\\), and \\(F_x = -\\frac{dU}{dx}\\). Equilibrium occurs where \\(\\frac{dU}{dx} = 0\\): stable if \\(\\frac{d^2U}{dx^2} > 0\\) (local minimum), unstable if \\(\\frac{d^2U}{dx^2} < 0\\) (local maximum).',
      'القوة المحافظة تساوي سالب مشتقة طاقة الوضع \\(F_x = -dU/dx\\)، والاتزان مستقر عند الصغرى المحلية (\\(U\'\'>0\\)) وغير مستقر عند العظمى المحلية (\\(U\'\'<0\\)).',
    ],
    fig1: { type: 'plot', title: 'Potential Energy Well U(x) = x⁴ - 4x² + 4 (Stable Minima at ±√2)', xl: [-2.4, 2.4], yl: [-1, 8], fns: [{ expr: 'x^4 - 4*x^2 + 4', color: '#ea580c' }, { expr: '2.5', color: '#059669' }], pts: [[-1.41, 0], [0, 4], [1.41, 0]] },
    fig1Cap: ['A particle with total mechanical energy E = 2.5 J is trapped in one potential well; turning points occur where U(x) = E.', 'جسيم طاقته الميكانيكية 2.5 J محصور في أحد البئرين وتحدث نقطتا الانعكاس عند تساوي U(x) مع E.'],
    core: [
      'A force is conservative if and only if its work around every closed loop is zero (path-independent). Non-conservative forces like kinetic friction convert mechanical energy into thermal energy \\(\\Delta E_{\\text{mech}} = W_{\\text{nc}}\\).',
      'تكون القوة محافظة إذا وفقط إذا انعدم شغلها حول أي مسار مغلق (لا يعتمد على المسار).',
    ],
    thm: [
      'Small-Oscillation Frequency Near a Potential Minimum',
      'تردد التذبذب الصغير قرب صغرى طاقة الوضع',
      'Expanding \\(U(x)\\) in a Taylor series around a stable minimum \\(x_0\\) gives effective spring constant \\(k_{\\text{eff}} = U\'\'(x_0)\\) and small-amplitude angular frequency \\(\\omega = \\sqrt{U\'\'(x_0)/m}\\).',
      'قرب أي نقطة اتزان مستقر \\(x_0\\) يعمل النظام كنابض فعال ثابته \\(k_{\\text{eff}} = U\'\'(x_0)\\) وتردده \\(\\omega = \\sqrt{U\'\'(x_0)/m}\\).',
    ],
    exp: {
      canvasId: 'apphyscmU3Canvas',
      titleEn: 'Interactive Potential Well U(x) & Turning Points Lab',
      titleAr: 'مختبر بئر طاقة الوضع ونقاط الانعكاس',
      ariaEn: 'Interactive potential energy curve force derivative and kinetic energy explorer',
      ariaAr: 'مستكشف تفاعلي لمنحنى طاقة الوضع ومشتقة القوة والطاقة الحركية',
      capEn: 'Total energy E, particle position x, force F = -dU/dx, and kinetic energy K(x)',
      capAr: 'الطاقة الكلية وموضع الجسيم والقوة المحافظة والطاقة الحركية',
      controls: [
        { id: 'apphyscmU3E', labelEn: 'Total Energy E (J)', labelAr: 'الطاقة الكلية E (J)', min: 1, max: 7, value: 3, step: 0.5, dispId: 'apphyscmU3EVal', dispVal: '3.0 J' },
        { id: 'apphyscmU3X', labelEn: 'Position x (m)', labelAr: 'الموضع x (m)', min: -2.0, max: 2.0, value: 1.0, step: 0.2, dispId: 'apphyscmU3XVal', dispVal: '1.0 m' },
      ],
      readouts: [
        ['apphyscmU3U', 'U(x) Value', 'قيمة طاقة الوضع', '1.00 J'],
        ['apphyscmU3K', 'Kinetic K = E - U', 'الطاقة الحركية K', '2.00 J'],
        ['apphyscmU3F', 'Force F = -dU/dx', 'القوة المحافظة F', '+4.00 N'],
      ],
      noteEn: 'Force ALWAYS pushes a particle "downhill" along U(x), toward regions of lower potential energy.',
      noteAr: 'تدفع القوة المحافظة الجسيم دائماً «لأسفل التل» على منحنى طاقة الوضع U(x).',
    },
    fig2: { type: 'plot', title: 'Nonlinear Spring Work W = ∫(100x + 40x³)dx', xl: [0, 1.5], yl: [0, 300], fns: [{ expr: '100*x + 40*x^3', color: '#2563eb' }], pts: [[1, 140]] },
    fig2Cap: ['For a nonlinear stiffening spring F = kx + αx³, elastic potential energy is U(x) = (1/2)kx² + (1/4)αx⁴.', 'للنابض غير الخطي تتكامل القوة لتعطي طاقة وضع من الدرجة الرابعة.'],
    deep: [
      'Constant-power acceleration (\\(P = Fv = mv\\,dv/dt = \\text{const}\\)) integrates directly to \\(\\frac{1}{2}mv^2 = Pt \\Rightarrow v(t) = \\sqrt{2Pt/m}\\), so acceleration decreases as \\(a \\propto t^{-1/2}\\).',
      'التسارع بقدرة ثابتة يعطي \\(v(t) = \\sqrt{2Pt/m}\\) ويتناقص التسارع مع الزمن.',
    ],
    warn: [
      'AP FRQ Pitfall · Forgetting the Minus Sign in F_x = -dU/dx',
      'خطأ شائع · نسيان الإشارة السالبة في F_x = -dU/dx',
      'Where \\(U(x)\\) slopes UPWARD to the right (\\(dU/dx > 0\\)), the restoring force points LEFT (\\(F_x < 0\\))!',
      'عندما يصعد منحنى U(x) نحو اليمين يكون ميله موجباً فتكون القوة سالبة (نحو اليسار).',
    ],
    pf: [
      'Work-Energy Proof Via Chain Rule',
      'برهان مبرهنة الشغل والطاقة بقاعدة السلسلة',
      '\\(W_{\\text{net}} = \\int_{x_1}^{x_2} m\\left(v\\frac{dv}{dx}\\right)dx = \\int_{v_1}^{v_2} mv\\,dv = \\frac{1}{2}mv_2^2 - \\frac{1}{2}mv_1^2\\).',
      'بتعويض \\(a = v\\,dv/dx\\) داخل تكامل الشغل ينتج التغير في الطاقة الحركية مباشرة.',
    ],
    tip: [
      'Exam Strategy · Forbidden Regions on U(x) Plots',
      'استراتيجية · المناطق المحظورة على منحنى U(x)',
      'Since kinetic energy \\(K = E - U(x) \\ge 0\\), a classical particle can NEVER enter any region where \\(U(x) > E\\).',
      'بما أن الطاقة الحركية غير سالبة يستحيل كلاسيكياً دخول الجسيم أي منطقة يكون فيها \\(U(x) > E\\).',
    ],
    table: [
      'Equilibrium Classification via U(x)',
      'تصنيف نقاط الاتزان من طاقة الوضع',
      [['Type', 'النوع'], ['1st Deriv dU/dx', 'المشتقة الأولى'], ['2nd Deriv d²U/dx²', 'المشتقة الثانية']],
      [
        [['Stable', 'مستقر'], ['0', '0'], ['> 0 (concave up / valley)', '> 0 (قاع)']],
        [['Unstable', 'غير مستقر'], ['0', '0'], ['< 0 (concave down / peak)', '< 0 (قمة)']],
        [['Neutral', 'متعادل'], ['0', '0'], ['0 (flat plateau)', '0 (مستوٍ)']],
      ],
    ],
    cards: [
      ['Work Line Integral', 'التكامل الخطي للشغل', '\\(W = \\int \\vec{F}\\cdot d\\vec{r}\\)', '\\(W = \\int \\vec{F}\\cdot d\\vec{r}\\)'],
      ['Conservative Force', 'القوة المحافظة', '\\(F_x = -dU/dx\\)', '\\(F_x = -dU/dx\\)'],
      ['Instantaneous Power', 'القدرة اللحظية', '\\(P = dW/dt = \\vec{F}\\cdot\\vec{v}\\)', '\\(P = \\vec{F}\\cdot\\vec{v}\\)'],
      ['Stable Equilibrium', 'الاتزان المستقر', '\\(U\'(x_0) = 0\\) and \\(U\'\'(x_0) > 0\\)', '\\(U\'=0\\) و\\(U\'\'>0\\)'],
      ['Small-Oscillation ω', 'تردد التذبذب الصغير', '\\(\\omega = \\sqrt{U\'\'(x_0)/m}\\)', '\\(\\omega = \\sqrt{U\'\'(x_0)/m}\\)'],
    ],
    worked: [
      ['Force & Equilibria From U(x)', 'القوة ونقاط الاتزان من U(x)', 'A particle has \\(U(x) = x^3 - 12x\\). Find \\(F(x)\\) and classify all equilibrium points.', 'طاقة وضع جسيم \\(U(x) = x^3 - 12x\\). أوجد القوة وصنف نقاط الاتزان.', '\\(F(x) = -3x^2 + 12 = 0 \\Rightarrow x = \\pm 2\\). \\(U\'\'(x) = 6x\\): at \\(x = +2\\), \\(U\'\'=+12 > 0\\) (stable); at \\(x = -2\\), \\(U\'\'=-12 < 0\\) (unstable).', 'نقطتا الاتزان عند \\(\\pm 2\\): عند +2 مستقر وعند -2 غير مستقر.'],
      ['Nonlinear Spring Work Integral', 'تكامل شغل نابض غير خطي', 'Stretching a nonlinear cord requires \\(F(x) = 20x + 12x^2\\). Find work from \\(x = 0\\) to \\(x = 1.0\\,\\text{m}\\).', 'قوة شد حبل غير خطي \\(F(x) = 20x + 12x^2\\). احسب الشغل من 0 إلى 1.0 m.', '\\(W = \\int_0^1 (20x + 12x^2)\\,dx = [10x^2 + 4x^3]_0^1 = 14.0\\,\\text{J}\\).', '\\(W = 10(1) + 4(1) = 14.0\\,\\text{J}\\).'],
      ['Maximum Speed in Potential Well', 'أقصى سرعة في بئر طاقة وضع', 'A 2 kg particle with \\(E = 10\\,\\text{J}\\) moves in \\(U(x) = 2x^2 - 8x + 10\\). Find its maximum speed.', 'جسيم 2 kg طاقته الكلية 10 J يتحرك في \\(U(x) = 2x^2 - 8x + 10\\). أوجد أقصى سرعة.', 'Minimum \\(U\\) at \\(x = 2\\): \\(U_{\\min} = 2\\,\\text{J} \\Rightarrow K_{\\max} = 8\\,\\text{J} \\Rightarrow v_{\\max} = \\sqrt{2(8)/2} = 2.83\\,\\text{m/s}\\).', 'أدنى طاقة وضع 2 J فتكون أقصى حركية 8 J والسرعة العظمى 2.83 m/s.'],
      ['Constant-Power Car Acceleration', 'تسارع سيارة بقدرة ثابتة', 'A 1000 kg car accelerates from rest at constant power 50 kW. Find its speed after 9.0 s.', 'تتسارع سيارة 1000 kg من السكون بقدرة ثابتة 50 kW. أوجد سرعتها بعد 9.0 s.', '\\(\\frac{1}{2}(1000)v^2 = (50{,}000)(9.0) = 450{,}000 \\Rightarrow v = 30.0\\,\\text{m/s}\\).', '\\(v = \\sqrt{2Pt/m} = 30.0\\,\\text{m/s}\\).'],
    ],
    practice: [
      ['Given \\(U(x) = 4x^2 - 16x\\), find the force at \\(x = 3\\,\\text{m}\\).', 'إذا كانت \\(U(x) = 4x^2 - 16x\\) فأوجد القوة عند 3 m.', '\\(F(x) = -dU/dx = -(8x - 16) = 16 - 8x \\Rightarrow F(3) = -8.0\\,\\text{N}\\).', '\\(F(3) = 16 - 24 = -8.0\\,\\text{N}\\).', [['Differentiate U(x) -> 8x - 16.', 'اشتق U(x).'], ['Negate to get 16 - 8x.', 'اعكس الإشارة.'], ['Plug in x = 3 -> -8 N.', 'عوّض x=3.']]],
      ['Compute work done by \\(F(x) = 6x^2\\) from \\(x = 1\\) to \\(x = 3\\,\\text{m}\\).', 'احسب شغل القوة \\(F(x) = 6x^2\\) من 1 إلى 3 m.', '\\(W = [2x^3]_1^3 = 54 - 2 = 52\\,\\text{J}\\).', '\\(W = 2(27 - 1) = 52\\,\\text{J}\\).', [['Antiderivative of 6x^2 is 2x^3.', 'تكامل 6x^2 هو 2x^3.'], ['Evaluate at 3 and 1.', 'عوّض 3 و1.'], ['Subtract 54 - 2 = 52 J.', 'الناتج 52 J.']]],
      ['Find \\(\\vec{F}\\cdot\\vec{v}\\) instantaneous power for \\(\\vec{F} = 3\\hat{i} + 4\\hat{j}\\,\\text{N}\\) and \\(\\vec{v} = 2\\hat{i} - 1\\hat{j}\\,\\text{m/s}\\).', 'احسب القدرة اللحظية للقوة والسرعة المتجهتين المعطاتين.', '\\(P = (3)(2) + (4)(-1) = 6 - 4 = 2.0\\,\\text{W}\\).', '\\(P = 6 - 4 = 2.0\\,\\text{W}\\).', [['Compute dot product Fx*vx + Fy*vy.', 'احسب الضرب النقطي.'], ['6 + (-4) = 2 W.', 'الناتج 2 W.'], ['Power is scalar.', 'القدرة كمية قياسية.']]],
      ['At a stable equilibrium point \\(U(x_0)\\), what are the signs of \\(U\'(x_0)\\) and \\(U\'\'(x_0)\\)?', 'عند نقطة اتزان مستقر ما إشارتا المشتقتين الأولى والثانية لـ U؟', '\\(U\'(x_0) = 0\\) and \\(U\'\'(x_0) > 0\\).', '\\(U\'(x_0) = 0\\) و\\(U\'\'(x_0) > 0\\).', [['Equilibrium -> F = -U\' = 0.', 'الاتزان يعني U\'=0.'], ['Stable -> concave up valley.', 'المستقر يعني تقعر لأعلى.'], ['U\'\' > 0.', 'المشتقة الثانية موجبة.']]],
      ['If \\(U(x) = A/x^2 - B/x\\), find the equilibrium bond length \\(x_0\\).', 'إذا كانت \\(U(x) = A/x^2 - B/x\\) فأوجد طول الرابطة المتزن.', '\\(dU/dx = -2A/x^3 + B/x^2 = 0 \\Rightarrow x_0 = 2A/B\\).', '\\(x_0 = 2A/B\\).', [['Differentiate power terms.', 'اشتق الحدود.'], ['Set equal to 0.', 'ساوِ بالصفر.'], ['Solve x0 = 2A/B.', 'الناتج 2A/B.']]],
    ],
  },
  {
    id: 'apphyscm-u4',
    titleEn: 'Impulse Integrals & Continuous Center of Mass',
    titleAr: 'تكامل الدفع ومركز الكتلة المتصل والتصادمات',
    railEn: '4. Impulse & COM ∫',
    railAr: '4. الدفع ومركز الكتلة',
    unitBadge: 'CED Unit 4',
    weightBadge: '10–15%',
    domain: 'Unit 4 · Linear Momentum (Calculus)',
    introEn: 'Unit 4 formulates Newton’s second law as \\(\\vec{F} = d\\vec{p}/dt\\), computes impulse via \\(\\vec{J} = \\int \\vec{F}(t)\\,dt\\), locates continuous center of mass using \\(x_{\\text{cm}} = \\frac{1}{M}\\int x\\,dm\\), and analyzes 1D/2D collisions and rocket/variable-mass systems.',
    introAr: 'تصوغ الوحدة الرابعة نيوتن الثاني كـ \\(d\\vec{p}/dt\\) وتحسب الدفع بتكامل القوة مع الزمن وتحدد مركز الكتلة للأجسام المتصلة بالتكامل وتحلل التصادمات.',
    def: [
      'Definition · Continuous Center of Mass & Impulse Integral',
      'تعريف · مركز الكتلة المتصل وتكامل الدفع',
      '\\(\\vec{J} = \\int_{t_1}^{t_2} \\vec{F}(t)\\,dt = \\Delta\\vec{p}\\). For a non-uniform rod of linear density \\(\\lambda(x)\\): \\(M = \\int_0^L \\lambda(x)\\,dx\\) and \\(x_{\\text{cm}} = \\frac{\\int_0^L x\\,\\lambda(x)\\,dx}{\\int_0^L \\lambda(x)\\,dx}\\).',
      'الدفع تكامل القوة بالنسبة للزمن، ومركز الكتلة لقضيب غير منتظم يساوي \\(\\int x\\lambda(x)dx / \\int \\lambda(x)dx\\).',
    ],
    fig1: { type: 'plot', title: 'Linear Density λ(x) = 2x Along Rod [0, 3 m] → x_cm = (2/3)L = 2.0 m', xl: [0, 3.2], yl: [0, 6.5], fns: [{ expr: '2*x', color: '#ea580c' }], pts: [[2, 4]] },
    fig1Cap: ['When density increases linearly from 0 at the left end to λ_max at L, center of mass shifts to (2/3)L.', 'عندما تزداد الكثافة خطياً من الصفر عند الطرف الأيسر ينزاح مركز الكتلة إلى ثلثي الطول (2/3)L.'],
    core: [
      'Even when external forces act on a multi-body system, the center of mass accelerates purely as a point particle of total mass \\(M\\): \\(\\sum \\vec{F}_{\\text{ext}} = M\\vec{a}_{\\text{cm}}\\).',
      'يتسارع مركز كتلة أي نظام كما لو كانت كل الكتلة مركزة فيه تحت تأثير القوى الخارجية فقط.',
    ],
    thm: [
      'General 1D Elastic Collision Formula & COM Frame',
      'صيغة التصادم المرن العام وإطار مركز الكتلة',
      'In an elastic 1D collision with target \\(m_2\\) initially at rest: \\(v_{1f} = \\frac{m_1 - m_2}{m_1 + m_2}v_0\\) and \\(v_{2f} = \\frac{2m_1}{m_1 + m_2}v_0\\). Relative velocity reverses sign identically!',
      'في التصادم المرن مع هدف ساكن ينعكس مقدار السرعة النسبية تماماً وتُحسب السرعتان النهائيتان بدقة من نسب الكتلتين.',
    ],
    exp: {
      canvasId: 'apphyscmU4Canvas',
      titleEn: 'Interactive Non-Uniform Rod COM & Impulse Lab',
      titleAr: 'مختبر تكامل مركز الكتلة والدفع التفاعلي',
      ariaEn: 'Interactive continuous center of mass power-law density integral simulator',
      ariaAr: 'محاكي تفاعلي لتكامل مركز الكتلة لقضيب بكثافة أسّية متغيرة',
      capEn: 'Density power n in λ(x)=c x^n, rod length L, and exact x_cm / L ratio',
      capAr: 'أس الكثافة n وطول القضيب L ونسبة موضع مركز الكتلة',
      controls: [
        { id: 'apphyscmU4N', labelEn: 'Density Power n (λ∝xⁿ)', labelAr: 'أس الكثافة n', min: 0, max: 4, value: 1, step: 1, dispId: 'apphyscmU4NVal', dispVal: 'n = 1 (Linear)' },
        { id: 'apphyscmU4L', labelEn: 'Rod Length L (m)', labelAr: 'طول القضيب L (m)', min: 1, max: 6, value: 3, step: 0.5, dispId: 'apphyscmU4LVal', dispVal: '3.0 m' },
      ],
      readouts: [
        ['apphyscmU4Frac', 'Ratio x_cm / L', 'النسبة x_cm / L', '0.667 (2/3)'],
        ['apphyscmU4Xcm', 'Exact x_cm (m)', 'مركز الكتلة x_cm', '2.00 m'],
        ['apphyscmU4Form', 'Closed Formula', 'الصيغة المغلقة', '(n+1)/(n+2) L'],
      ],
      noteEn: 'Verify the universal calculus result: for λ(x) = c xⁿ on [0, L], x_cm = ((n+1)/(n+2)) L!',
      noteAr: 'تحقق من النتيجة التكاملية العامة: عندما \\(\\lambda(x) = c x^n\\) يكون \\(x_{\\text{cm}} = \\frac{n+1}{n+2}L\\)!',
    },
    fig2: { type: 'plot', title: 'Sinusoidal Force Pulse F(t) = 50 sin(πt) on [0, 1 s]', xl: [0, 1.1], yl: [0, 55], fns: [{ expr: '50*Math.sin(Math.PI*x)', color: '#dc2626' }], pts: [[0.5, 50]] },
    fig2Cap: ['Integrating half-sine impulse from 0 to 1 s gives J = 50(2/π) = 31.8 N·s.', 'تكامل نبضة جيبية من 0 إلى 1 s يعطي دفعاً 31.8 N·s.'],
    deep: [
      'When a person walks from one end of a frictionless boat on calm water to the other, the boat shifts backward so that the combined system’s center of mass stays stationary (\\(m_p \\Delta x_p + m_b \\Delta x_b = 0\\)).',
      'عندما يمشي شخص داخل قارب عائم بلا احتكاك يتحرك القارب للخلف بحيث يبقى مركز الكتلة الكلي ساكناً تماماً.',
    ],
    warn: [
      'AP FRQ Pitfall · Forgetting to Compute Total Mass M = ∫ dm Before Dividing',
      'خطأ شائع · نسيان حساب الكتلة الكلية M = ∫ dm قبل القسمة',
      'For a variable-density rod, \\(M \\ne \\lambda(L) L\\)! Always integrate BOTH the denominator \\(M = \\int \\lambda(x)\\,dx\\) and numerator \\(\\int x\\lambda(x)\\,dx\\).',
      'للقضيب غير المنتظم يجب تكامل المقام لحساب الكتلة الكلية \\(\\int \\lambda(x)dx\\) قبل القسمة.',
    ],
    pf: [
      'Proof of x_cm for λ(x) = c xⁿ',
      'برهان مركز الكتلة لكثافة أسّية',
      '\\(M = c\\int_0^L x^n\\,dx = \\frac{cL^{n+1}}{n+1}\\), \\(\\int_0^L x\\,dm = c\\int_0^L x^{n+1}\\,dx = \\frac{cL^{n+2}}{n+2}\\), so ratio \\(x_{\\text{cm}} = \\frac{n+1}{n+2}L\\).',
      'بقسمة تكامل البسط على تكامل المقام يختصر الثابت c وينتج \\(\\frac{n+1}{n+2}L\\).',
    ],
    tip: [
      'Exam Strategy · Center-of-Mass Energy Decomposition',
      'استراتيجية · تفكيك الطاقة الحركية في التصادمات',
      'In any 2-body sticky collision, maximum energy lost is the KE relative to the COM frame; kinetic energy of the COM \\(\\frac{1}{2}(m_1+m_2)v_{\\text{cm}}^2\\) can NEVER be lost in an isolated collision!',
      'لا يمكن فقد الطاقة الحركية لمركز الكتلة أبداً في تصادم معزول.',
    ],
    table: [
      'Common Continuous COM Results',
      'مواقع مركز الكتلة لأجسام متصلة شائعة',
      [['Object', 'الجسم'], ['Density / Shape', 'الكثافة / الشكل'], ['x_cm', 'مركز الكتلة']],
      [
        [['Uniform Rod', 'قضيب منتظم'], ['λ = const', 'كثافة ثابتة'], ['L / 2', 'L / 2']],
        [['Linear-Density Rod', 'قضيب خطي الكثافة'], ['λ = c x', 'λ = c x'], ['(2/3) L', '(2/3) L']],
        [['Quadratic-Density Rod', 'قضيب تربيعي الكثافة'], ['λ = c x²', 'λ = c x²'], ['(3/4) L', '(3/4) L']],
      ],
    ],
    cards: [
      ['Impulse Integral', 'تكامل الدفع', '\\(\\vec{J} = \\int \\vec{F}(t)\\,dt = \\Delta\\vec{p}\\)', '\\(\\vec{J} = \\int \\vec{F}(t)\\,dt\\)'],
      ['Continuous COM', 'مركز الكتلة المتصل', '\\(x_{\\text{cm}} = \\frac{1}{M}\\int x\\,dm\\)', '\\(x_{\\text{cm}} = \\frac{1}{M}\\int x\\,dm\\)'],
      ['Rocket Thrust', 'دفع الصاروخ', '\\(F_{\\text{thrust}} = v_{\\text{ex}} |dm/dt|\\)', '\\(F = v_{\\text{ex}} |dm/dt|\\)'],
      ['Elastic Target v2f', 'سرعة الهدف بالتصادم المرن', '\\(v_{2f} = \\frac{2m_1}{m_1+m_2}v_0\\)', '\\(v_{2f} = 2m_1 v_0/(m_1+m_2)\\)'],
      ['Newton 2nd (Momentum)', 'نيوتن الثاني بالزخم', '\\(\\vec{F}_{\\text{net}} = d\\vec{p}/dt = M\\vec{a}_{\\text{cm}}\\)', '\\(\\vec{F} = d\\vec{p}/dt\\)'],
    ],
    worked: [
      ['Integrating Non-Uniform Rod COM', 'تكامل مركز كتلة قضيب غير منتظم', 'A 2.0 m rod has linear density \\(\\lambda(x) = 3x^2\\,\\text{kg/m}\\). Find total mass and \\(x_{\\text{cm}}\\).', 'قضيب طوله 2.0 m كثافته \\(\\lambda(x) = 3x^2\\). أوجد كتلته الكلية ومركز كتلته.', '\\(M = \\int_0^2 3x^2\\,dx = 8.0\\,\\text{kg}\\); \\(\\int_0^2 3x^3\\,dx = 12\\,\\text{kg}\\cdot\\text{m} \\Rightarrow x_{\\text{cm}} = 12/8 = 1.50\\,\\text{m}\\) (= 3/4 L).', 'الكتلة 8.0 kg ومركز الكتلة 1.50 m (= 3/4 الطول).'],
      ['Polynomial Force Pulse Impulse', 'دفع نبضة قوة متعددة الحدود', 'A 2 kg block at rest experiences \\(F(t) = 12t - 3t^2\\) from \\(t=0\\) to \\(t=4\\,\\text{s}\\). Find final velocity.', 'كتلة 2 kg ساكنة تتعرض لقوة \\(F(t) = 12t - 3t^2\\) حتى 4 s. أوجد سرعتها النهائية.', '\\(J = \\int_0^4 (12t - 3t^2)\\,dt = [6t^2 - t^3]_0^4 = 96 - 64 = 32\\,\\text{N}\\cdot\\text{s} \\Rightarrow v_f = 32/2 = 16\\,\\text{m/s}\\).', 'الدفع 32 N·s وبقسمته على 2 kg تصبح السرعة 16 m/s.'],
      ['Light Ball Hits Heavy Wall Elastically', 'تصادم مرن بين كرة خفيفة وثقيلة', 'A 1 kg ball at 10 m/s strikes a stationary 3 kg ball elastically. Find both final velocities.', 'كرة 1 kg بسرعة 10 m/s تصطدم بمرونة بكرة ساكنة 3 kg. أوجد السرعتين النهائيتين.', '\\(v_{1f} = \\frac{1-3}{4}(10) = -5.0\\,\\text{m/s}\\); \\(v_{2f} = \\frac{2(1)}{4}(10) = +5.0\\,\\text{m/s}\\).', 'ترتد الأولى بسرعة -5.0 m/s وتنطلق الثانية بسرعة +5.0 m/s.'],
      ['Boat Shift on Calm Water', 'إزاحة القارب بحفظ مركز الكتلة', 'A 60 kg person walks 4.0 m right along a 180 kg boat on frictionless water. How far does the boat move?', 'يمشي شخص 60 kg مسافة 4.0 m يميناً داخل قارب 180 kg. كم يتحرك القارب؟', '\\(60(4.0 - d) = 180 d \\Rightarrow 240 = 240 d \\Rightarrow d = 1.0\\,\\text{m}\\) left.', 'يتحرك القارب 1.0 m يساراً للحفاظ على ثبات مركز الكتلة.'],
    ],
    practice: [
      ['Find \\(x_{\\text{cm}}\\) of a 4.0 m rod with \\(\\lambda(x) = 5x\\).', 'أوجد مركز كتلة قضيب طوله 4.0 m كثافته \\(\\lambda(x) = 5x\\).', 'For \\(n = 1\\), \\(x_{\\text{cm}} = \\frac{2}{3}L = \\frac{8}{3} = 2.67\\,\\text{m}\\).', '\\(x_{\\text{cm}} = (2/3)(4.0) = 2.67\\,\\text{m}\\).', [['Integrate 5x and 5x^2 on [0,4].', 'كامل 5x و5x^2.'], ['Use (n+1)/(n+2) L = (2/3)L.', 'استخدم (2/3)L.'], ['Result 2.67 m.', 'الناتج 2.67 m.']]],
      ['Compute impulse of \\(F(t) = 6t^2\\) from \\(t=0\\) to \\(t=2\\,\\text{s}\\).', 'احسب دفع القوة \\(F(t) = 6t^2\\) من 0 إلى 2 s.', '\\(J = [2t^3]_0^2 = 16\\,\\text{N}\\cdot\\text{s}\\).', '\\(J = 2(2^3) = 16\\,\\text{N}\\cdot\\text{s}\\).', [['Antiderivative of 6t^2 is 2t^3.', 'التكامل 2t^3.'], ['Evaluate at t=2.', 'عوّض 2.'], ['Result 16 N·s.', 'الناتج 16 N·s.']]],
      ['A rocket ejects exhaust at \\(2000\\,\\text{m/s}\\) at rate \\(5.0\\,\\text{kg/s}\\). Find thrust force.', 'يقذف صاروخ عادماً بسرعة 2000 m/s بمعدل 5.0 kg/s. أوجد قوة الدفع.', '\\(F = v_{\\text{ex}}|dm/dt| = (2000)(5.0) = 10{,}000\\,\\text{N}\\).', '\\(F = 2000 \\times 5.0 = 10{,}000\\,\\text{N}\\).', [['Use F = v_ex |dm/dt|.', 'استخدم قانون دفع الصاروخ.'], ['Multiply 2000 × 5.', 'اضرب 2000 × 5.'], ['Result 10 kN.', 'الناتج 10 kN.']]],
      ['If momentum is \\(p(t) = 4t^3 - 2t\\), find net force at \\(t = 2\\,\\text{s}\\).', 'إذا كان الزخم \\(p(t) = 4t^3 - 2t\\) فأوجد القوة عند 2 s.', '\\(F(t) = dp/dt = 12t^2 - 2 \\Rightarrow F(2) = 48 - 2 = 46\\,\\text{N}\\).', '\\(F(2) = 12(4) - 2 = 46\\,\\text{N}\\).', [['Differentiate p(t).', 'اشتق p(t).'], ['Plug in t = 2.', 'عوّض t=2.'], ['Result 46 N.', 'الناتج 46 N.']]],
      ['In a 1D elastic collision, what is the ratio of relative speed of separation to relative speed of approach?', 'في تصادم مرن أحادي البعد ما نسبة سرعة التباعد النسبية إلى سرعة الاقتراب النسبية؟', 'Exactly 1 (coefficient of restitution \\(e = 1\\)).', 'تساوي 1 تماماً.', [['Recall elastic collision identity.', 'تذكر خاصية التصادم المرن.'], ['v1i - v2i = -(v1f - v2f).', 'تنعكس السرعة النسبية بنفس المقدار.'], ['Ratio = 1.', 'النسبة 1.']]],
    ],
  },
  {
    id: 'apphyscm-u5',
    titleEn: 'Moment of Inertia Integrals & Rotational Dynamics',
    titleAr: 'تكاملات عزم القصور الذاتي والديناميكا الدورانية',
    railEn: '5. Inertia ∫ & Torque',
    railAr: '5. تكامل القصور والعزم',
    unitBadge: 'CED Unit 5',
    weightBadge: '10–15%',
    domain: 'Unit 5 · Torque and Rotational Dynamics (Calculus)',
    introEn: 'Unit 5 derives moments of inertia from first principles via \\(I = \\int r^2\\,dm\\) (uniform & non-uniform rods, rings, solid disks), applies the vector cross product \\(\\vec{\\tau} = \\vec{r}\\times\\vec{F}\\), parallel-axis shifts, and coupled rotational-translational Newton equations.',
    introAr: 'تشتق الوحدة الخامسة عزوم القصور الذاتي بالتكامل \\(I = \\int r^2\\,dm\\) للقضبان والأقراص غير المنتظمة وتطبّق الضرب الاتجاهي للعزم ومبرهنة المحور الموازي.',
    def: [
      'Definition · Continuous Rotational Inertia & Vector Torque',
      'تعريف · تكامل عزم القصور الذاتي والعزم المتجه',
      '\\(I = \\int r^2\\,dm\\) where \\(r\\) is perpendicular distance from the rotation axis. Parallel-axis theorem: \\(I = I_{\\text{cm}} + Md^2\\). Vector torque: \\(\\vec{\\tau} = \\vec{r}\\times\\vec{F}\\).',
      'عزم القصور المتصل \\(I = \\int r^2\\,dm\\) ومبرهنة المحور الموازي \\(I = I_{\\text{cm}} + Md^2\\) والعزم المتجه \\(\\vec{\\tau} = \\vec{r}\\times\\vec{F}\\).',
    ],
    fig1: { type: 'plot', title: 'Parallel-Axis Parabola I(d) = (1/12)ML² + Md² (M=1, L=2)', xl: [-1.2, 1.2], yl: [0, 1.8], fns: [{ expr: '0.333 + x*x', color: '#ea580c' }], pts: [[0, 0.333], [1, 1.333]] },
    fig1Cap: ['Moment of inertia is ALWAYS minimized about an axis through the center of mass (d = 0) and grows parabolically as Md².', 'يبلغ عزم القصور الذاتي قيمته الصغرى دائماً حول محور يمر بمركز الكتلة ويزداد تربيعياً مع d².'],
    core: [
      'To integrate a solid uniform disk of radius \\(R\\) and areal density \\(\\sigma = M/(\\pi R^2)\\), slice into concentric thin rings of area \\(dA = 2\\pi r\\,dr\\): \\(I = \\int_0^R r^2 (\\sigma\\cdot 2\\pi r\\,dr) = \\frac{1}{2}MR^2\\).',
      'لتكامل قرص مصمت نقسّمه لحلقات متحدة المركز مساحتها \\(2\\pi r\\,dr\\) فينتج \\(\\frac{1}{2}MR^2\\).',
    ],
    thm: [
      'Non-Uniform Rod Inertia About End vs Center of Mass',
      'عزم قصور قضيب غير منتظم حول الطرف مقابل مركز الكتلة',
      'First compute \\(I_{\\text{end}} = \\int_0^L x^2\\lambda(x)\\,dx\\) and \\(x_{\\text{cm}}\\), then shift BACK to the center of mass by subtracting \\(I_{\\text{cm}} = I_{\\text{end}} - M x_{\\text{cm}}^2\\)!',
      'احسب أولاً عزم القصور حول الطرف بالتكامل ثم اطرح \\(M x_{\\text{cm}}^2\\) للوصول إلى عزم القصور حول مركز الكتلة.',
    ],
    exp: {
      canvasId: 'apphyscmU5Canvas',
      titleEn: 'Interactive Inertia Integral ∫r² dm & Parallel-Axis Lab',
      titleAr: 'مختبر تكامل عزم القصور والمحور الموازي',
      ariaEn: 'Interactive moment of inertia integral and parallel axis shift simulator',
      ariaAr: 'محاكي تفاعلي لتكامل عزم القصور الذاتي وإزاحة المحور الموازي',
      capEn: 'Density power n, shift distance d/L, I_end/(ML²), and I_cm/(ML²)',
      capAr: 'أس الكثافة ومسافة الإزاحة وعزم القصور حول الطرف والمركز',
      controls: [
        { id: 'apphyscmU5N', labelEn: 'Rod Density n (λ∝xⁿ)', labelAr: 'أس الكثافة n', min: 0, max: 3, value: 0, step: 1, dispId: 'apphyscmU5NVal', dispVal: 'n = 0 (Uniform)' },
        { id: 'apphyscmU5D', labelEn: 'Axis Position x0 / L', labelAr: 'موضع المحور x0/L', min: 0, max: 1.0, value: 0.5, step: 0.1, dispId: 'apphyscmU5DVal', dispVal: '0.50 L' },
      ],
      readouts: [
        ['apphyscmU5Iend', 'I_end / (ML²)', 'I_end / ML²', '0.333 (1/3)'],
        ['apphyscmU5Icm', 'I_cm / (ML²)', 'I_cm / ML²', '0.083 (1/12)'],
        ['apphyscmU5Icur', 'I(x0) / (ML²)', 'I(x0) / ML²', '0.083'],
      ],
      noteEn: 'Verify I_end = ((n+1)/(n+3)) ML² for λ(x) = c xⁿ: n=0 gives 1/3 ML², n=1 gives 1/2 ML²!',
      noteAr: 'تحقق من الصيغة التكاملية \\(I_{\\text{end}} = \\frac{n+1}{n+3}ML^2\\) حيث n=0 تعطي 1/3 وn=1 تعطي 1/2!',
    },
    fig2: { type: 'bars', title: 'Rod I_end / (ML²) by Linear Density Power n', bars: [{ label: 'Uniform (0.33)', value: 0.333 }, { label: 'λ∝x (0.50)', value: 0.5 }, { label: 'λ∝x² (0.60)', value: 0.6 }, { label: 'Point at L (1.0)', value: 1.0 }] },
    fig2Cap: ['Concentrating more mass near x = L pushes I_end steadily from (1/3)ML² toward the point-mass limit ML².', 'تركيز الكتلة نحو الطرف x=L يرفع عزم القصور من ثلث ML² باتجاه حد الكتلة النقطية ML².'],
    deep: [
      'A falling uniform rod hinged at one end experiences instantaneous initial angular acceleration \\(\\alpha = \\frac{Mg(L/2)}{(1/3)ML^2} = \\frac{3g}{2L}\\), making the free tip accelerate downward at \\(a_{\\text{tip}} = \\alpha L = 1.5g > g\\)!',
      'طرف قضيب منتظم يسقط حول مفصل في طرفه يتسارع لأسفل بـ \\(1.5g\\) أي أسرع من السقوط الحر!',
    ],
    warn: [
      'AP FRQ Pitfall · Applying Parallel-Axis Between Two Non-COM Axes Directly',
      'خطأ شائع · تطبيق المحور الموازي مباشرة بين محورين لا يمر أيهما بمركز الكتلة',
      '\\(I_2 = I_1 + Md^2\\) is ONLY valid when \\(I_1\\) passes through the CENTER OF MASS! To jump between two off-center axes, always pass through \\(I_{\\text{cm}}\\) first.',
      'صيغة \\(I = I_{\\text{cm}} + Md^2\\) صالحة فقط انطلاقاً من محور يمر بمركز الكتلة!',
    ],
    pf: [
      'Disk Integration Proof',
      'برهان عزم قصور القرص المصمت بالتكامل',
      '\\(I = \\int_0^R r^2\\left(\\frac{M}{\\pi R^2}\\cdot 2\\pi r\\,dr\\right) = \\frac{2M}{R^2}\\left[\\frac{r^4}{4}\\right]_0^R = \\frac{1}{2}MR^2\\).',
      'بتكامل حلقات القرص \\(r^3 dr\\) نحصل على \\(\\frac{1}{2}MR^2\\).',
    ],
    tip: [
      'Exam Strategy · Cross Product Determinant for Torque',
      'استراتيجية · المحدد للضرب الاتجاهي للعزم',
      'For 2D vectors \\(\\vec{r} = (x, y)\\) and \\(\\vec{F} = (F_x, F_y)\\), \\(\\tau_z = x F_y - y F_x\\) (+ counterclockwise, - clockwise).',
      'في المستوى الثنائي \\(\\tau_z = x F_y - y F_x\\) (+ عكس عقارب الساعة، - معها).',
    ],
    table: [
      'Calculus Inertia Integrals Summary',
      'ملخص تكاملات عزم القصور الذاتي',
      [['Body & Axis', 'الجسم والمحور'], ['Mass Element dm', 'عنصر الكتلة dm'], ['Result I', 'الناتج']],
      [
        [['Uniform Rod (end)', 'قضيب منتظم (الطرف)'], ['(M/L) dx on [0, L]', '(M/L) dx'], ['(1/3) ML²', '(1/3) ML²']],
        [['Linear Rod λ=cx (end)', 'قضيب خطي الكثافة'], ['cx dx on [0, L]', 'cx dx'], ['(1/2) ML²', '(1/2) ML²']],
        [['Solid Disk (center)', 'قرص مصمت (المركز)'], ['(2M/R²) r dr on [0, R]', 'حلقات متحدة المركز'], ['(1/2) MR²', '(1/2) MR²']],
      ],
    ],
    cards: [
      ['Inertia Integral', 'تكامل عزم القصور', '\\(I = \\int r^2\\,dm\\)', '\\(I = \\int r^2\\,dm\\)'],
      ['Vector Torque', 'العزم المتجه', '\\(\\vec{\\tau} = \\vec{r} \\times \\vec{F}\\)', '\\(\\vec{\\tau} = \\vec{r}\\times\\vec{F}\\)'],
      ['Hinged Falling Rod', 'تسارع طرف القضيب الساقط', '\\(\\alpha_0 = 3g/(2L)\\), \\(a_{\\text{tip}} = 1.5g\\)', '\\(\\alpha_0 = 3g/(2L)\\)'],
      ['Parallel-Axis Shift', 'المحور الموازي', '\\(I = I_{\\text{cm}} + Md^2\\)', '\\(I = I_{\\text{cm}} + Md^2\\)'],
      ['Rotational Power', 'القدرة الدورانية', '\\(P = \\tau\\omega\\)', '\\(P = \\tau\\omega\\)'],
    ],
    worked: [
      ['Integrating Non-Uniform Rod Inertia', 'تكامل عزم قصور قضيب غير منتظم', 'A rod of length \\(L\\) has density \\(\\lambda(x) = bx\\). Derive \\(I\\) about \\(x = 0\\) in terms of total mass \\(M\\) and \\(L\\).', 'قضيب طوله L كثافته \\(\\lambda(x) = bx\\). اشتق عزم قصوره حول x=0 بدلالة M وL.', '\\(M = \\frac{1}{2}bL^2 \\Rightarrow b = 2M/L^2\\). \\(I = \\int_0^L x^2(bx)\\,dx = \\frac{1}{4}bL^4 = \\frac{1}{2}ML^2\\).', 'بتعويض \\(b = 2M/L^2\\) في التكامل نجد \\(I = \\frac{1}{2}ML^2\\).'],
      ['Vector Torque Cross Product', 'حساب العزم بالضرب الاتجاهي', 'Force \\(\\vec{F} = 4\\hat{i} + 5\\hat{j}\\,\\text{N}\\) acts at \\(\\vec{r} = 2\\hat{i} - 1\\hat{j}\\,\\text{m}\\). Find \\(\\vec{\\tau}\\).', 'قوة \\(4\\hat{i}+5\\hat{j}\\) تؤثر عند \\(2\\hat{i}-\\hat{j}\\). أوجد العزم المتجه.', '\\(\\tau_z = (2)(5) - (-1)(4) = 10 + 4 = +14\\,\\text{N}\\cdot\\text{m}\\,\\hat{k}\\).', '\\(\\vec{\\tau} = +14\\hat{k}\\,\\text{N}\\cdot\\text{m}\\).'],
      ['Falling Hinged Rod Bottom Speed', 'سرعة قضيب متأرجح عند الأسفل', 'A uniform rod of length \\(L\\) pivoted at one end is released from horizontal. Find \\(\\omega\\) when vertical.', 'أُطلق قضيب منتظم طوله L من الوضع الأفقي حول مفصل بطرفه. أوجد سرعته الزاوية عند الوضع الرأسي.', 'COM drops by \\(L/2\\): \\(Mg(L/2) = \\frac{1}{2}(\\frac{1}{3}ML^2)\\omega^2 \\Rightarrow \\omega = \\sqrt{3g/L}\\).', 'من حفظ الطاقة \\(\\omega = \\sqrt{3g/L}\\).'],
      ['Hollow Annular Cylinder Inertia', 'عزم قصور أسطوانة مجوفة سميكة', 'Integrate a thick ring of inner radius \\(R_1\\), outer radius \\(R_2\\), and uniform mass \\(M\\).', 'كامل عزم قصور حلقة سميكة بين نصفي قطرين \\(R_1\\) و\\(R_2\\).', '\\(I = \\frac{2M}{R_2^2 - R_1^2}\\int_{R_1}^{R_2} r^3\\,dr = \\frac{1}{2}M(R_1^2 + R_2^2)\\).', '\\(I = \\frac{1}{2}M(R_1^2 + R_2^2)\\).'],
    ],
    practice: [
      ['Calculate \\(I\\) of a uniform rod (\\(M = 3\\,\\text{kg}, L = 2\\,\\text{m}\\)) pivoted at its end.', 'احسب عزم قصور قضيب منتظم كتلته 3 kg وطوله 2 m حول طرفه.', '\\(I = \\frac{1}{3}(3)(2^2) = 4.0\\,\\text{kg}\\cdot\\text{m}^2\\).', '\\(I = (1/3)(3)(4) = 4.0\\,\\text{kg}\\cdot\\text{m}^2\\).', [['Use I_end = (1/3)ML^2.', 'استخدم (1/3)ML^2.'], ['Plug M=3, L=2.', 'عوّض M=3 وL=2.'], ['Result 4.0.', 'الناتج 4.0.']]],
      ['Find \\(\\tau_z\\) for \\(\\vec{r} = 3\\hat{i}\\,\\text{m}\\) and \\(\\vec{F} = -2\\hat{j}\\,\\text{N}\\).', 'أوجد العزم للقوة \\(-2\\hat{j}\\) عند \\(3\\hat{i}\\).', '\\(\\tau_z = (3)(-2) - 0 = -6.0\\,\\text{N}\\cdot\\text{m}\\) (clockwise).', '\\(\\tau_z = -6.0\\,\\text{N}\\cdot\\text{m}\\).', [['Compute x*Fy - y*Fx.', 'احسب xFy - yFx.'], ['3 × (-2) = -6.', '3 × (-2) = -6.'], ['Negative = clockwise.', 'سالب يعني مع عقارب الساعة.']]],
      ['A uniform sphere (\\(I_{\\text{cm}} = \\frac{2}{5}MR^2\\)) rotates about a tangent axis on its surface. Find \\(I\\).', 'كرة مصمتة تدور حول محور مماس لسطحها. أوجد عزم قصورها.', '\\(I = \\frac{2}{5}MR^2 + MR^2 = \\frac{7}{5}MR^2\\).', '\\(I = (7/5)MR^2\\).', [['Set shift d = R.', 'ضع d = R.'], ['Add MR^2 to (2/5)MR^2.', 'اجمع MR^2 إلى (2/5)MR^2.'], ['Result (7/5)MR^2.', 'الناتج (7/5)MR^2.']]],
      ['What is the initial downward acceleration of the free tip of a horizontal uniform rod released from a hinge?', 'ما التسارع الابتدائي للطرف الحر لقضيب أفقي منتظم أُطلق حول مفصل؟', '\\(a_{\\text{tip}} = \\alpha L = \\frac{3}{2}g = 1.5g\\).', '\\(a_{\\text{tip}} = 1.5g\\).', [['Find α = (Mg L/2) / (ML²/3).', 'احسب α = 3g/(2L).'], ['Multiply by L.', 'اضرب في L.'], ['Obtain 1.5g.', 'الناتج 1.5g.']]],
      ['A motor applies 15 N·m torque at 40 rad/s. Find mechanical power output.', 'يولّد محرك عزماً 15 N·m بسرعة 40 rad/s. احسب قدرته.', '\\(P = \\tau\\omega = 15(40) = 600\\,\\text{W}\\).', '\\(P = 15 \\times 40 = 600\\,\\text{W}\\).', [['Use P = τω.', 'استخدم P = τω.'], ['Multiply 15 × 40.', 'اضرب 15 × 40.'], ['Result 600 W.', 'الناتج 600 W.']]],
    ],
  },
  {
    id: 'apphyscm-u6',
    titleEn: 'Rolling Dynamics & Vector Angular Momentum',
    titleAr: 'ديناميكا التدحرج والزخم الزاوي المتجه',
    railEn: '6. Rolling & L = r×p',
    railAr: '6. التدحرج والزخم الزاوي',
    unitBadge: 'CED Unit 6',
    weightBadge: '10–15%',
    domain: 'Unit 6 · Energy and Momentum of Rotating Systems (Calculus)',
    introEn: 'Unit 6 solves coupled rolling-with-friction dynamics (including transition from slipping to pure rolling), computes required minimum static friction \\(\\mu_{s,\\min}\\), and applies vector angular momentum \\(\\vec{L} = \\vec{r}\\times\\vec{p}\\), \\(\\vec{\\tau} = d\\vec{L}/dt\\), and angular impulse \\(\\int \\tau\\,dt\\).',
    introAr: 'تحل الوحدة السادسة معادلات التدحرج مع الاحتكاك والانتقال من الانزلاق إلى التدحرج الخالص والحد الأدنى لمعامل الاحتكاك وتطبق الزخم الزاوي المتجه وتكامل الدفع الزاوي.',
    def: [
      'Definition · Coupled Rolling Dynamics & Angular Impulse',
      'تعريف · ديناميكا التدحرج المقترنة والدفع الزاوي',
      'On an incline: \\(Mg\\sin\\theta - f_s = Ma\\) and \\(f_s R = (cMR^2)(a/R) \\Rightarrow a = \\frac{g\\sin\\theta}{1+c}\\) and \\(f_s = \\frac{c}{1+c}Mg\\sin\\theta\\). Vector angular momentum: \\(\\vec{L} = \\vec{r}\\times\\vec{p}\\), \\(\\Delta\\vec{L} = \\int \\vec{\\tau}\\,dt\\).',
      'على منحدر يكون تسارع التدحرج \\(a = g\\sin\\theta/(1+c)\\) والاحتكاك السكوني \\(f_s = \\frac{c}{1+c}Mg\\sin\\theta\\)، والدفع الزاوي تكامل العزم مع الزمن.',
    ],
    fig1: { type: 'plot', title: 'Transition From Pure Slipping to Rolling (Bowling Ball: v(t) & Rω(t))', xl: [0, 5], yl: [0, 11], fns: [{ expr: 'x<2.86 ? 10 - 1*x : 7.14', color: '#ea580c' }, { expr: 'x<2.86 ? 2.5*x : 7.14', color: '#2563eb' }], pts: [[2.86, 7.14]] },
    fig1Cap: ['Kinetic friction slows translational speed v while spinning up Rω until v = Rω = (5/7)v0 for a solid sphere, after which friction drops to zero!', 'يبطئ الاحتكاك الحركي السرعة الانتقالية ويسرّع الدوران حتى يتحقق v = Rω = (5/7)v0 للكرة المصمتة ثم ينعدم الاحتكاك!'],
    core: [
      'Minimum static friction coefficient to prevent slipping down an incline of angle \\(\\theta\\) is \\(\\mu_{s,\\min} = \\frac{c}{1+c}\\tan\\theta\\) (e.g., \\(\\frac{1}{3}\\tan\\theta\\) for a solid disk, \\(\\frac{2}{7}\\tan\\theta\\) for a solid sphere).',
      'الحد الأدنى لمعامل الاحتكاك لمنع الانزلاق على منحدر هو \\(\\frac{c}{1+c}\\tan\\theta\\).',
    ],
    thm: [
      'Bowling Ball Slipping-to-Rolling Conservation Shortcut',
      'اختصار حفظ الزخم الزاوي في كرة البولينج المنزلقة',
      'About any fixed point on the flat floor, friction passes directly through the pivot (zero torque!), so angular momentum \\(L_{\\text{floor}} = Mv_0 R = Mv_f R + cMR^2(v_f/R)\\) is strictly conserved, instantly giving \\(v_f = \\frac{v_0}{1+c}\\)!',
      'حول أي نقطة على الأرضية يمر الاحتكاك بالمحور (عزمه صفر)، فيُحفظ الزخم الزاوي وتصبح السرعة النهائية \\(v_f = v_0/(1+c)\\) فوراً!',
    ],
    exp: {
      canvasId: 'apphyscmU6Canvas',
      titleEn: 'Interactive Rolling Incline & Slipping Threshold Lab',
      titleAr: 'مختبر التدحرج على المنحدر وعتبة الانزلاق',
      ariaEn: 'Interactive rolling without slipping acceleration static friction and minimum mu simulator',
      ariaAr: 'محاكي تفاعلي لتسارع التدحرج والاحتكاك السكوني وحد الانزلاق',
      capEn: 'Shape factor c, incline angle θ, acceleration a, required friction f_s, and μ_min',
      capAr: 'معامل الشكل وزاوية الميل والتسارع والاحتكاك المطلوب ومعامل الاحتكاك الأدنى',
      controls: [
        { id: 'apphyscmU6C', labelEn: 'Shape c (0.4 sph, 0.5 disk, 1 hoop)', labelAr: 'معامل الشكل c', min: 0.4, max: 1.0, value: 0.5, step: 0.1, dispId: 'apphyscmU6CVal', dispVal: '0.50 (Disk)' },
        { id: 'apphyscmU6Th', labelEn: 'Incline Angle θ (°)', labelAr: 'زاوية المنحدر (°)', min: 15, max: 60, value: 30, step: 5, dispId: 'apphyscmU6ThVal', dispVal: '30°' },
      ],
      readouts: [
        ['apphyscmU6A', 'Accel a (m/s²)', 'التسارع a', '3.27 m/s²'],
        ['apphyscmU6Mu', 'Min Static μ_s', 'أدنى معامل احتكاك', '0.192'],
        ['apphyscmU6Vf', 'Bowling v_f / v0', 'نسبة سرعة البولينج', '0.667'],
      ],
      noteEn: 'Notice a thin hoop (c=1) needs the largest friction (0.5 tanθ) to roll without slipping and accelerates slowest at (1/2)g sinθ.',
      noteAr: 'تحتاج الحلقة الرقيقة لأكبر معامل احتكاك لتتدحرج دون انزلاق وتتسارع بأبطأ معدل.',
    },
    fig2: { type: 'bars', title: 'Minimum Static Friction μ_min on 45° Incline (tan45° = 1)', bars: [{ label: 'Solid Sphere (0.29)', value: 0.286 }, { label: 'Solid Disk (0.33)', value: 0.333 }, { label: 'Thin Hoop (0.50)', value: 0.5 }] },
    fig2Cap: ['Because a hoop needs more torque to spin up its larger inertia, it slips at a smaller angle than a solid sphere.', 'تحتاج الحلقة لعزم احتكاك أكبر فتنزلق عند زاوية أصغر من الكرة المصمتة.'],
    deep: [
      'When pulling a yo-yo or spool string at angle \\(\\theta\\), rolling direction reverses at the critical angle \\(\\cos\\theta_c = r/R\\) where the string’s line of action passes straight through the bottom contact point!',
      'يتغير اتجاه تدحرج البكرة المسحوبة بخيط عند الزاوية الحرجة \\(\\cos\\theta_c = r/R\\) عندما يمر خط الخيط بنقطة التلامس السفلية.',
    ],
    warn: [
      'AP FRQ Pitfall · Friction on an Incline Is NOT μ_s Mg cosθ While Rolling Without Slipping',
      'خطأ شائع · الاحتكاك أثناء التدحرج دون انزلاق لا يساوي μ_s N إلا عند عتبة الانزلاق',
      'Always solve for \\(f_s\\) dynamically from \\(f_s = I_{\\text{cm}}a/R^2 = \\frac{c}{1+c}Mg\\sin\\theta\\); only compare it to \\(\\mu_s Mg\\cos\\theta\\) to test whether slipping occurs!',
      'احسب قوة الاحتكاك دائماً من معادلتي الديناميكا وقارنها فقط بالحد الأقصى \\(\\mu_s N\\) للتحقق من عدم الانزلاق.',
    ],
    pf: [
      'Angular Impulse Theorem',
      'مبرهنة الدفع الزاوي بالتكامل',
      'Integrating \\(\\tau(t) = dL/dt\\) over \\([t_1, t_2]\\) yields \\(\\Delta L = I(\\omega_2 - \\omega_1) = \\int_{t_1}^{t_2} \\tau(t)\\,dt\\).',
      'تكامل العزم بالنسبة للزمن يعطي التغير في الزخم الزاوي مباشرة.',
    ],
    tip: [
      'Exam Strategy · Free Rod Hit Off-Center on Ice',
      'استراتيجية · اصطدام بقضيب حر على جليد',
      'With no pivot, conserve BOTH linear momentum (\\(m v_0 = (m+M)v_{\\text{cm}}\\)) AND angular momentum about the NEW combined center of mass!',
      'بغياب المفصل احفظ الزخم الخطي والزاوي معاً حول مركز الكتلة المشترك الجديد!',
    ],
    table: [
      'Rolling Without Slipping Formulas (I = cMR²)',
      'قوانين التدحرج دون انزلاق',
      [['Quantity', 'الكمية'], ['General Formula', 'القانون العام'], ['Solid Disk (c=1/2)', 'قرص مصمت']],
      [
        [['Incline Acceleration', 'التسارع على المائل'], ['g sinθ / (1 + c)', 'g sinθ / (1+c)'], ['(2/3) g sinθ', '(2/3) g sinθ']],
        [['Static Friction f_s', 'قوة الاحتكاك'], ['(c/(1+c)) Mg sinθ', '(c/(1+c)) Mg sinθ'], ['(1/3) Mg sinθ', '(1/3) Mg sinθ']],
        [['Min Friction μ_min', 'أدنى معامل احتكاك'], ['(c/(1+c)) tanθ', '(c/(1+c)) tanθ'], ['(1/3) tanθ', '(1/3) tanθ']],
        [['Bowling Ball Final v_f', 'سرعة البولينج النهائية'], ['v0 / (1 + c)', 'v0 / (1+c)'], ['(2/3) v0', '(2/3) v0']],
      ],
    ],
    cards: [
      ['Rolling Accel', 'تسارع التدحرج', '\\(a = g\\sin\\theta / (1 + c)\\)', '\\(a = g\\sin\\theta/(1+c)\\)'],
      ['Slipping Threshold', 'عتبة الانزلاق', '\\(\\mu_{s,\\min} = \\frac{c}{1+c}\\tan\\theta\\)', '\\(\\mu_{s,\\min} = \\frac{c}{1+c}\\tan\\theta\\)'],
      ['Bowling Ball v_f', 'سرعة التدحرج النهائية', '\\(v_f = v_0 / (1 + c)\\)', '\\(v_f = v_0 / (1 + c)\\)'],
      ['Angular Impulse', 'الدفع الزاوي', '\\(\\Delta L = \\int \\tau(t)\\,dt\\)', '\\(\\Delta L = \\int \\tau(t)\\,dt\\)'],
      ['Vector L', 'الزخم الزاوي المتجه', '\\(\\vec{L} = \\vec{r}\\times\\vec{p}\\)', '\\(\\vec{L} = \\vec{r}\\times\\vec{p}\\)'],
    ],
    worked: [
      ['Bowling Ball Transition Time', 'زمن انتقال كرة البولينج للتدحرج الخالص', 'A solid sphere (\\(c=2/5\\)) slides at \\(v_0 = 7.0\\,\\text{m/s}\\) on a lane (\\(\\mu_k = 0.20, g = 10\\)). Find final rolling speed and slipping time.', 'تنزلق كرة بولينج مصمتة بسرعة 7.0 m/s على ممر احتكاكه 0.20. أوجد السرعة النهائية وزمن الانزلاق.', '\\(v_f = v_0 / (1 + 2/5) = (5/7)(7.0) = 5.0\\,\\text{m/s}\\). Since \\(a = -\\mu_k g = -2.0\\,\\text{m/s}^2\\), \\(t = (5.0 - 7.0)/(-2.0) = 1.0\\,\\text{s}\\).', 'السرعة النهائية 5.0 m/s وزمن الانزلاق 1.0 ثانية.'],
      ['Time-Varying Torque Angular Impulse', 'دفع زاوي لعزم متغير زمنياً', 'A wheel (\\(I = 4\\)) at rest feels \\(\\tau(t) = 6t^2\\) from \\(t=0\\) to \\(t=2\\,\\text{s}\\). Find final \\(\\omega\\).', 'عجلة \\(I=4\\) تتعرض لعزم \\(\\tau(t) = 6t^2\\) من 0 إلى 2 s. أوجد سرعتها الزاوية.', '\\(\\Delta L = \\int_0^2 6t^2\\,dt = 16\\,\\text{N}\\cdot\\text{m}\\cdot\\text{s} \\Rightarrow \\omega = 16/4 = 4.0\\,\\text{rad/s}\\).', 'الدفع الزاوي 16 فتكون \\(\\omega = 4.0\\,\\text{rad/s}\\).'],
      ['Minimum Friction on 37° Incline', 'أدنى احتكاك على منحدر 37°', 'Find minimum \\(\\mu_s\\) for a solid sphere (\\(c=2/5\\)) to roll without slipping on a 37° ramp (\\(\\tan 37^\\circ = 0.75\\)).', 'أوجد أدنى معامل احتكاك سكوني لتدحرج كرة مصمتة دون انزلاق على زاوية 37°.', '\\(\\mu_{\\min} = \\frac{2/5}{7/5}(0.75) = \\frac{2}{7}(0.75) = 0.214\\).', '\\(\\mu_{\\min} = (2/7)(0.75) = 0.214\\).'],
      ['Yo-Yo Unwinding Acceleration', 'تسارع هبوط اليويو', 'A uniform solid disk yo-yo (\\(c = 0.5\\)) unwinds vertically from a fixed ceiling string (\\(g = 10\\)). Find downward acceleration.', 'يويو على شكل قرص مصمت ينفك رأسياً من خيط مثبت بالسقف. أوجد تسارعه.', 'Setting \\(\\theta = 90^\\circ\\) in rolling formula gives \\(a = g/(1 + 0.5) = \\frac{2}{3}g = 6.67\\,\\text{m/s}^2\\) and \\(T = \\frac{1}{3}Mg\\).', 'التسارع \\(\\frac{2}{3}g = 6.67\\,\\text{m/s}^2\\) والشد ثلث الوزن.'],
    ],
    practice: [
      ['What is the acceleration of a thin hoop rolling without slipping down a 30° incline (\\(g = 10\\))?', 'ما تسارع حلقة رقيقة تتدحرج دون انزلاق على منحدر 30°؟', '\\(a = \\frac{g\\sin 30^\\circ}{1 + 1} = 5.0/2 = 2.5\\,\\text{m/s}^2\\).', '\\(a = 5.0/2 = 2.5\\,\\text{m/s}^2\\).', [['Use c = 1 for hoop.', 'ضع c=1 للحلقة.'], ['g sin30 = 5.', 'g sin30 = 5.'], ['Divide by 1 + 1 = 2.', 'اقسم على 2.']]],
      ['Once a bowling ball reaches pure rolling on a flat horizontal lane, what is the static friction force?', 'بمجرد بلوغ كرة البولينج التدحرج الخالص على أرضية أفقية، ما قوة الاحتكاك؟', 'Zero! Constant velocity on a flat surface requires neither translational acceleration nor angular acceleration.', 'صفر لأن التدحرج بسرعة ثابتة أفقياً لا يتطلب أي تسارع خطي أو زاوي.', [['Check horizontal net force for const v.', 'التسارع الخطي صفر.'], ['Check net torque for const ω.', 'التسارع الزاوي صفر.'], ['Friction = 0.', 'الاحتكاك صفر.']]],
      ['A 2 kg particle at \\(\\vec{r} = (2, 3, 0)\\) has \\(\\vec{v} = (0, 4, 0)\\). Find \\(\\vec{L}\\).', 'جسيم 2 kg عند (2,3,0) سرعته (0,4,0). أوجد زخمه الزاوي المتجه.', '\\(L_z = m(x v_y - y v_x) = 2(2\\cdot 4 - 0) = +16\\hat{k}\\,\\text{kg}\\cdot\\text{m}^2/\\text{s}\\).', '\\(\\vec{L} = +16\\hat{k}\\).', [['Compute p = (0, 8, 0).', 'احسب الزخم p.'], ['Cross r × p.', 'احسب الضرب الاتجاهي.'], ['Result +16 k.', 'الناتج +16 k.']]],
      ['Which direction does static friction point when a sphere rolls UP an incline slowing down?', 'في أي اتجاه يشير الاحتكاك السكوني عندما تتدحرج كرة صعوداً على منحدر وهي تتباطأ؟', 'UP the incline! To slow its counterclockwise spin (\\(\\alpha\\) clockwise), friction must exert a clockwise torque—pointing UP the ramp!', 'لأعلى المنحدر لتوليد عزم يبطئ دورانها مع تباطؤ صعودها!', [['Rolling up -> ω is slowing down.', 'السرعة الزاوية تتناقص.'], ['Torque must oppose ω.', 'العزم يعاكس الدوران.'], ['Friction points UP the incline.', 'يشير الاحتكاك لأعلى المنحدر.']]],
      ['If \\(L(t) = 5t^2 - 3t\\), find net torque at \\(t = 2\\,\\text{s}\\).', 'إذا كان الزخم الزاوي \\(L(t) = 5t^2 - 3t\\) فأوجد العزم عند 2 s.', '\\(\\tau = dL/dt = 10t - 3 \\Rightarrow \\tau(2) = 17\\,\\text{N}\\cdot\\text{m}\\).', '\\(\\tau(2) = 20 - 3 = 17\\,\\text{N}\\cdot\\text{m}\\).', [['Differentiate L(t).', 'اشتق L(t).'], ['Evaluate 10(2) - 3.', 'عوّض t=2.'], ['Result 17 N·m.', 'الناتج 17 N·m.']]],
    ],
  },
  {
    id: 'apphyscm-u7',
    titleEn: 'SHM Differential Equations & Physical Pendulums',
    titleAr: 'المعادلات التفاضلية للتذبذب والبندول الفيزيائي',
    railEn: '7. SHM ODE & Pendulums',
    railAr: '7. معادلة SHM والبندول',
    unitBadge: 'CED Unit 7',
    weightBadge: '10–15%',
    domain: 'Unit 7 · Oscillations (Calculus)',
    introEn: 'Unit 7 derives simple harmonic motion from the second-order differential equation \\(\\frac{d^2x}{dt^2} = -\\omega^2 x\\), extending to physical pendulums (\\(T = 2\\pi\\sqrt{I/(Mgd)}\\)), torsional pendulums (\\(T = 2\\pi\\sqrt{I/\\kappa}\\)), and small-angle linearization.',
    introAr: 'تشتق الوحدة السابعة الحركة التوافقية البسيطة من المعادلة التفاضلية من الرتبة الثانية، وتمتد إلى البندول الفيزيائي والبندول الالتوائي والخطية للزوايا الصغيرة.',
    def: [
      'Definition · Universal SHM ODE & Pendulum Periods',
      'تعريف · المعادلة التفاضلية للحركة التوافقية والبندول الفيزيائي',
      'Any coordinate satisfying \\(\\frac{d^2q}{dt^2} = -\\omega^2 q\\) oscillates sinusoidally with period \\(T = 2\\pi/\\omega\\). Physical pendulum: \\(T = 2\\pi\\sqrt{\\frac{I}{Mgd}}\\) (\\(d\\) = pivot-to-COM distance). Torsional pendulum: \\(T = 2\\pi\\sqrt{\\frac{I}{\\kappa}}\\).',
      'أي متغير يحقق \\(\\ddot{q} = -\\omega^2 q\\) يتذبذب توافقياً بزمن دوري \\(2\\pi/\\omega\\). للبندول الفيزيائي \\(2\\pi\\sqrt{I/(Mgd)}\\) وللالتوائي \\(2\\pi\\sqrt{I/\\kappa}\\).',
    ],
    fig1: { type: 'plot', title: 'Small-Angle Approximation: sin(θ) vs θ (rad)', xl: [0, 1.4], yl: [0, 1.4], fns: [{ expr: 'x', color: '#64748b' }, { expr: 'Math.sin(x)', color: '#ea580c' }], pts: [[0.2, 0.199], [1.0, 0.841]] },
    fig1Cap: ['For small angles (θ < 0.25 rad ≈ 14°), sin(θ) ≈ θ within 1%, linearizing the nonlinear pendulum ODE into SHM.', 'للزوايا الصغيرة يتطابق \\(\\sin\\theta\\) مع \\(\\theta\\) بدقة تفوق 99% مما يحول معادلة البندول لمعادلة توافقية خطية.'],
    core: [
      'For a uniform rod of length \\(L\\) swung as a physical pendulum from one end: \\(I = \\frac{1}{3}ML^2\\) and \\(d = L/2\\), yielding \\(T = 2\\pi\\sqrt{\\frac{2L}{3g}}\\)—faster than a simple pendulum of length \\(L\\)!',
      'لقضيب منتظم يتأرجح كبندول فيزيائي حول طرفه يكون \\(T = 2\\pi\\sqrt{2L/(3g)}\\) أي أسرع من بندول بسيط بنفس الطول.',
    ],
    thm: [
      'Deriving ω Directly From Energy Differentiation',
      'اشتقاق التردد الزاوي باشتقاق الطاقة الكلية',
      'When forces are complicated (like a rolling cylinder inside a curved track), write total energy \\(E = \\frac{1}{2}A\\dot{q}^2 + \\frac{1}{2}Bq^2 = \\text{const}\\), differentiate \\(dE/dt = 0\\) to get \\(A\\ddot{q} + Bq = 0 \\Rightarrow \\omega = \\sqrt{B/A}\\).',
      'باشتقاق معادلة الطاقة الكلية الثابتة بالنسبة للزمن نحصل مباشرة على المعادلة التفاضلية للتذبذب وتردده \\(\\sqrt{B/A}\\).',
    ],
    exp: {
      canvasId: 'apphyscmU7Canvas',
      titleEn: 'Interactive Physical Pendulum & SHM ODE Lab',
      titleAr: 'مختبر البندول الفيزيائي ومعادلة SHM',
      ariaEn: 'Interactive AP Physics C physical pendulum pivot position and period minimizer',
      ariaAr: 'محاكي تفاعلي للبندول الفيزيائي وتأثير موضع المحور على الزمن الدوري',
      capEn: 'Rod length L, pivot offset d from COM, inertia I, and physical pendulum period T',
      capAr: 'طول القضيب وبعد المحور عن المركز وعزم القصور والزمن الدوري',
      controls: [
        { id: 'apphyscmU7L', labelEn: 'Rod Length L (m)', labelAr: 'طول القضيب L (m)', min: 0.5, max: 3.0, value: 1.5, step: 0.25, dispId: 'apphyscmU7LVal', dispVal: '1.50 m' },
        { id: 'apphyscmU7D', labelEn: 'COM Offset d / L', labelAr: 'إزاحة المحور d/L', min: 0.1, max: 0.5, value: 0.5, step: 0.05, dispId: 'apphyscmU7DVal', dispVal: '0.50 L (End)' },
      ],
      readouts: [
        ['apphyscmU7T', 'Physical Period T', 'الزمن الدوري T', '2.01 s'],
        ['apphyscmU7Leq', 'Equiv. Length I/(Md)', 'الطول المكافئ', '1.00 m'],
        ['apphyscmU7W', 'Angular Freq ω', 'التردد الزاوي ω', '3.13 rad/s'],
      ],
      noteEn: 'Set d/L = 0.289 (L/√12): amazingly, the rod’s period reaches a MINIMUM there—both near the center (d→0) and at the end it swings slower!',
      noteAr: 'عند d/L = 0.289 يبلغ الزمن الدوري أدنى قيمة ممكنة له!',
    },
    fig2: { type: 'plot', title: 'Physical Pendulum Period T(d) for 1.5 m Rod (Min at d = L/√12)', xl: [0.1, 0.8], yl: [1.5, 4.5], fns: [{ expr: '2*Math.PI*Math.sqrt((1.5*1.5/12 + x*x)/(9.8*x))', color: '#ea580c' }], pts: [[0.433, 1.87], [0.75, 2.01]] },
    fig2Cap: ['Optimizing T(d) via dT/dd = 0 places minimum period at d = √(I_cm/M) = L/√12.', 'باشتقاق الزمن الدوري بالنسبة لبعد المحور نجد أصغر زمن دوري عند \\(d = \\sqrt{I_{\\text{cm}}/M}\\).'],
    deep: [
      'For a solid cylinder rolling back and forth attached to a horizontal spring \\(k\\), energy \\(E = \\frac{1}{2}(1+c)M\\dot{x}^2 + \\frac{1}{2}kx^2\\) gives \\(T = 2\\pi\\sqrt{\\frac{(1+c)M}{k}}\\) (e.g., \\(2\\pi\\sqrt{3M/(2k)}\\) for a solid disk!).',
      'لأسطوانة مصمتة تتدحرج متصلة بنابض أفقي يكون الزمن الدوري \\(2\\pi\\sqrt{3M/(2k)}\\).',
    ],
    warn: [
      'AP FRQ Pitfall · Using I_cm Instead of I_pivot in Physical Pendulum Formula',
      'خطأ شائع · استخدام عزم القصور حول المركز بدل المحور في البندول الفيزيائي',
      'The numerator of \\(T = 2\\pi\\sqrt{I/(Mgd)}\\) MUST be the moment of inertia ABOUT THE PIVOT (\\(I_{\\text{cm}} + Md^2\\)), NEVER \\(I_{\\text{cm}}\\) alone!',
      'البسط في قانون البندول الفيزيائي يجب أن يكون عزم القصور حول المفصل \\(I_{\\text{cm}} + Md^2\\) وليس حول المركز!',
    ],
    pf: [
      'Physical Pendulum ODE Derivation',
      'اشتقاق المعادلة التفاضلية للبندول الفيزيائي',
      'Restoring gravity torque is \\(\\tau = -Mgd\\sin\\theta = I\\frac{d^2\\theta}{dt^2}\\). Using \\(\\sin\\theta \\approx \\theta\\) gives \\(\\frac{d^2\\theta}{dt^2} = -\\frac{Mgd}{I}\\theta\\), identifying \\(\\omega = \\sqrt{\\frac{Mgd}{I}}\\).',
      'بتقريب \\(\\sin\\theta \\approx \\theta\\) تتحول معادلة العزم مباشرة إلى معادلة توافقية بتردد \\(\\sqrt{Mgd/I}\\).',
    ],
    tip: [
      'Exam Strategy · Phase-Shifted General SHM Solution',
      'استراتيجية · الحل العام بإزاحة الطور',
      '\\(x(t) = A\\cos(\\omega t + \\phi)\\) satisfies \\(v(t) = -\\omega A\\sin(\\omega t + \\phi)\\) and \\(a(t) = -\\omega^2 x(t)\\); match \\(x(0)\\) and \\(v(0)\\) to lock \\(A\\) and \\(\\phi\\).',
      'استخدم \\(x(t) = A\\cos(\\omega t + \\phi)\\) وطابق الشرطين الابتدائيين لتحديد السعة والطور.',
    ],
    table: [
      'AP Physics C Oscillators Cheat Sheet',
      'ملخص الهزازات التوافقية في فيزياء AP C',
      [['Oscillator', 'الهزاز'], ['Restoring ODE', 'المعادلة التفاضلية'], ['Period T', 'الزمن الدوري T']],
      [
        [['Mass-Spring', 'كتلة ونابض'], ['m x\'\' = -k x', 'm x\'\' = -k x'], ['2π √(m / k)', '2π √(m/k)']],
        [['Physical Pendulum', 'بندول فيزيائي'], ['I θ\'\' = -Mgd θ', 'I θ\'\' = -Mgd θ'], ['2π √(I / Mgd)', '2π √(I/Mgd)']],
        [['Torsional Pendulum', 'بندول التوائي'], ['I θ\'\' = -κ θ', 'I θ\'\' = -κ θ'], ['2π √(I / κ)', '2π √(I/κ)']],
        [['Rolling Disk + Spring', 'قرص متدحرج ونابض'], ['(3/2)M x\'\' = -k x', '(3/2)M x\'\' = -k x'], ['2π √(3M / 2k)', '2π √(3M/2k)']],
      ],
    ],
    cards: [
      ['SHM ODE', 'المعادلة التفاضلية لـ SHM', '\\(d^2x/dt^2 = -\\omega^2 x\\)', '\\(d^2x/dt^2 = -\\omega^2 x\\)'],
      ['Physical Pendulum', 'البندول الفيزيائي', '\\(T = 2\\pi\\sqrt{I_{\\text{pivot}}/(Mgd)}\\)', '\\(T = 2\\pi\\sqrt{I/(Mgd)}\\)'],
      ['Torsional Pendulum', 'البندول الالتوائي', '\\(T = 2\\pi\\sqrt{I / \\kappa}\\)', '\\(T = 2\\pi\\sqrt{I/\\kappa}\\)'],
      ['Uniform Rod Pendulum', 'بندول القضيب المنتظم', '\\(T = 2\\pi\\sqrt{2L / (3g)}\\) (end pivot)', '\\(T = 2\\pi\\sqrt{2L/(3g)}\\)'],
      ['Rolling Spring Disk', 'قرص متدحرج مع نابض', '\\(T = 2\\pi\\sqrt{3M / (2k)}\\)', '\\(T = 2\\pi\\sqrt{3M/(2k)}\\)'],
    ],
    worked: [
      ['Hoop Swinging From Nail', 'حلقة تتأرجح من مسمار على حافتها', 'A thin hoop of radius \\(R\\) hangs on a frictionless nail at its rim. Find its small-angle period.', 'حلقة رقيقة نصف قطرها R معلقة من حافتها على مسمار. أوجد زمنها الدوري.', '\\(I_{\\text{rim}} = MR^2 + MR^2 = 2MR^2\\), \\(d = R \\Rightarrow T = 2\\pi\\sqrt{2MR^2/(MgR)} = 2\\pi\\sqrt{2R/g}\\).', '\\(I = 2MR^2\\) و\\(d=R\\) فينتج \\(T = 2\\pi\\sqrt{2R/g}\\).'],
      ['Torsional Wire Constant', 'ثابت الالتواء لسلك بندول', 'A disk (\\(I = 0.040\\,\\text{kg}\\cdot\\text{m}^2\\)) oscillates torsionally with \\(\\omega = 10\\,\\text{rad/s}\\). Find torsion constant \\(\\kappa\\).', 'قرص \\(I=0.040\\) يتذبذب التوائياً بـ \\(\\omega = 10\\,\\text{rad/s}\\). أوجد ثابت الالتواء.', '\\(\\kappa = I\\omega^2 = (0.040)(100) = 4.0\\,\\text{N}\\cdot\\text{m/rad}\\).', '\\(\\kappa = 0.040 \\times 100 = 4.0\\,\\text{N}\\cdot\\text{m/rad}\\).'],
      ['SHM Phase From Initial Conditions', 'السعة والطور من الشروط الابتدائية', 'An oscillator with \\(\\omega = 4\\,\\text{rad/s}\\) starts at \\(x(0) = 0.30\\,\\text{m}\\) with \\(v(0) = 1.60\\,\\text{m/s}\\). Find amplitude \\(A\\).', 'هزاز تردده 4 rad/s يبدأ عند 0.30 m بسرعة 1.60 m/s. أوجد السعة A.', '\\(A = \\sqrt{x_0^2 + (v_0/\\omega)^2} = \\sqrt{0.30^2 + 0.40^2} = 0.50\\,\\text{m}\\).', '\\(A = \\sqrt{0.09 + 0.16} = 0.50\\,\\text{m}\\).'],
      ['Solid Disk Pivoted at Rim', 'قرص مصمت يتأرجح حول حافته', 'Find the equivalent simple pendulum length of a uniform solid disk of radius \\(R\\) pivoted at its rim.', 'أوجد طول البندول البسيط المكافئ لقرص مصمت نصف قطره R معلق من حافته.', '\\(I = \\frac{3}{2}MR^2, d = R \\Rightarrow L_{\\text{eq}} = I/(Md) = 1.5R\\).', '\\(L_{\\text{eq}} = 1.5R\\).'],
    ],
    practice: [
      ['An oscillator satisfies \\(\\ddot{x} + 36x = 0\\). Find its angular frequency and period.', 'يحقق هزاز المعادلة \\(\\ddot{x} + 36x = 0\\). أوجد التردد الزاوي والزمن الدوري.', '\\(\\omega = \\sqrt{36} = 6\\,\\text{rad/s}\\) and \\(T = 2\\pi/6 = \\pi/3 \\approx 1.05\\,\\text{s}\\).', '\\(\\omega = 6\\,\\text{rad/s}\\) و\\(T = \\pi/3\\,\\text{s}\\).', [['Match ω² = 36.', 'طابق ω² = 36.'], ['Take sqrt -> ω = 6.', 'ω = 6 rad/s.'], ['Compute T = 2π/6.', 'T = π/3 s.']]],
      ['Compare the period of a 1.5 m uniform rod swung from its end to a 1.5 m simple pendulum.', 'قارن الزمن الدوري لقضيب طوله 1.5 m معلق من طرفه ببندول بسيط طوله 1.5 m.', 'The rod has shorter period by factor \\(\\sqrt{2/3} \\approx 0.816\\) because its center of mass is closer to the pivot.', 'الزمن الدوري للقضيب أقصر بعامل \\(\\sqrt{2/3}\\) لقرب مركز كتلته من المحور.', [['Rod L_eq = (2/3)L.', 'الطول المكافئ (2/3)L.'], ['Simple pendulum L_eq = L.', 'البسيط طوله L.'], ['Ratio = sqrt(2/3).', 'النسبة جذر 2/3.']]],
      ['A solid cylinder (\\(M = 2\\,\\text{kg}\\)) rolls without slipping attached to a \\(k = 300\\,\\text{N/m}\\) spring. Find \\(\\omega\\).', 'أسطوانة مصمتة 2 kg تتدحرج متصلة بنابض 300 N/m. أوجد \\(\\omega\\).', '\\(\\omega = \\sqrt{k/(1.5M)} = \\sqrt{300/3} = 10\\,\\text{rad/s}\\).', '\\(\\omega = \\sqrt{300/3} = 10\\,\\text{rad/s}\\).', [['Effective mass is (1+0.5)M = 3 kg.', 'الكتلة الفعالة 1.5M = 3 kg.'], ['Compute sqrt(300/3).', 'احسب جذر 100.'], ['Result 10 rad/s.', 'الناتج 10 rad/s.']]],
      ['If a torsional pendulum’s wire is replaced with one having 4× the torsion constant \\(\\kappa\\), how does period change?', 'إذا استُبدل سلك البندول الالتوائي بآخر ثابته 4 أضعاف كيف يتغير الزمن الدوري؟', 'Since \\(T \\propto 1/\\sqrt{\\kappa}\\), the period is cut in HALF.', 'ينخفض الزمن الدوري إلى النصف.', [['Use T = 2π sqrt(I/κ).', 'استخدم قانون البندول الالتوائي.'], ['Divide by sqrt(4) = 2.', 'اقسم على جذر 4.'], ['Period halves.', 'ينصف الزمن الدوري.']]],
      ['Does a large-amplitude simple pendulum (e.g., 60°) have a slightly LONGER or SHORTER period than the small-angle formula?', 'هل يكون الزمن الدوري لبندول بسعة كبيرة (60°) أطول أم أقصر قليلاً من صيغة الزوايا الصغيرة؟', 'Slightly LONGER—because \\(\\sin\\theta < \\theta\\), the true restoring torque is slightly weaker than the linear approximation.', 'أطول قليلاً لأن \\(\\sin\\theta < \\theta\\) فعزم الاسترجاع الفعلي أضعف قليلاً من التقريب الخطي.', [['Compare sinθ vs θ.', 'قارن sinθ مع θ.'], ['Weaker restoring torque -> slower.', 'استرجاع أضعف يعني أبطأ.'], ['Longer period.', 'زمن دوري أطول.']]],
    ],
  },
  {
    id: 'apphyscm-u8',
    titleEn: 'Universal Gravitation, Orbits & AP Calculus FRQ Synthesis',
    titleAr: 'الجاذبية الكونية والمدارات والأسئلة المقالية بالتفاضل',
    railEn: '8. Orbits & Shell Thm',
    railAr: '8. المدارات ومبرهنة القشرة',
    unitBadge: 'Gravitation & FRQ',
    weightBadge: 'Synthesis',
    domain: 'Unit 8 · Universal Gravitation and Orbits (Calculus)',
    introEn: 'Synthesizes Newton’s Shell Theorem (\\(g_{\\text{inside}} \\propto r\\), gravitational SHM tunnel through a planet), exact orbital energy \\(E = -\\frac{GMm}{2r}\\), escape speed \\(\\sqrt{2GM/R}\\), Kepler’s three laws, elliptical Hohmann transfers, and calculus-based AP Lab FRQs.',
    introAr: 'تجمع الوحدة الثامنة مبرهنة القشرة لنيوتن ونفق الجاذبية التوافقي وطاقة المدار الكلية وسرعة الإفلات وقوانين كبلر الثلاثة والانتقالات المدارية والأسئلة المقالية.',
    def: [
      'Definition · Shell Theorem, Orbital Energy & Escape Velocity',
      'تعريف · مبرهنة القشرة وطاقة المدار وسرعة الإفلات',
      'Inside a uniform sphere of radius \\(R\\): \\(g(r) = \\frac{GM}{R^3}r\\); outside: \\(g(r) = \\frac{GM}{r^2}\\). Circular orbit: \\(K = \\frac{GMm}{2r}\\), \\(U = -\\frac{GMm}{r}\\), \\(E = -\\frac{GMm}{2r}\\). Escape velocity (\\(E=0\\)): \\(v_{\\text{esc}} = \\sqrt{\\frac{2GM}{R}}\\).',
      'داخل كرة منتظمة يزداد \\(g\\) خطياً مع r وخارجها يتناقص مع \\(1/r^2\\)؛ الطاقة المدارية \\(-GMm/(2r)\\) وسرعة الإفلات \\(\\sqrt{2GM/R}\\).',
    ],
    fig1: { type: 'plot', title: 'Gravitational Field g(r) Inside (∝ r) & Outside (∝ 1/r²) Planet (R=2)', xl: [0, 8], yl: [0, 12], fns: [{ expr: 'x<=2 ? 5*x : 40/(x*x)', color: '#ea580c' }], pts: [[2, 10], [4, 2.5]] },
    fig1Cap: ['By Newton’s Shell Theorem, enclosed mass M_enc = M(r/R)³ produces a linear restoring field inside a uniform planet and inverse-square field outside.', 'بمبرهنة القشرة يتناسب المجال خطياً داخل الكوكب وعكسياً مع مربع المسافة خارجه.'],
    core: [
      'Kepler’s Third Law for circular or elliptical orbits of semi-major axis \\(a\\) derives directly from \\(GMm/r^2 = m(4\\pi^2/T^2)r\\): \\(T^2 = \\frac{4\\pi^2}{GM}a^3\\).',
      'قانون كبلر الثالث \\(T^2 = \\frac{4\\pi^2}{GM}a^3\\) يتيح استخراج كتلة النجم المركزي مباشرة من ميل رسم \\(T^2\\) مقابل \\(a^3\\).',
    ],
    thm: [
      'Virial Theorem & Counter-Intuitive Atmospheric Drag Paradox',
      'مبرهنة فيريال ومفارقة مقاومة الغلاف الجوي للأقمار',
      'Because \\(E = -K = \\frac{1}{2}U\\) in circular orbit, light atmospheric drag removes total energy \\(E\\) (making \\(E\\) MORE negative), pulling the satellite to a SMALLER radius \\(r\\) where orbital speed \\(v = \\sqrt{GM/r}\\) actually INCREASES!',
      'لأن الطاقة الكلية سالبة وتساوي سالب الحركية، فإن فقد الطاقة بمقاومة الهواء يخفض نصف قطر المدار فتزداد سرعة القمر الصناعي!',
    ],
    exp: {
      canvasId: 'apphyscmU8Canvas',
      titleEn: 'Interactive Kepler Orbit & Escape Speed Lab',
      titleAr: 'مختبر مدارات كبلر وسرعة الإفلات',
      ariaEn: 'Interactive orbital mechanics energy velocity and Kepler period simulator',
      ariaAr: 'محاكي تفاعلي لطاقة المدار وسرعة الإفلات وقانون كبلر الثالث',
      capEn: 'Orbital radius r/R, circular speed v_orb, escape speed v_esc, and Kepler period ratio',
      capAr: 'نصف قطر المدار والسرعة المدارية وسرعة الإفلات ونسبة الزمن الدوري',
      controls: [
        { id: 'apphyscmU8R', labelEn: 'Orbit Radius r / R_E', labelAr: 'نصف قطر المدار r/R', min: 1.0, max: 6.0, value: 2.0, step: 0.5, dispId: 'apphyscmU8RVal', dispVal: '2.0 R_E' },
      ],
      readouts: [
        ['apphyscmU8Vorb', 'Circular Speed v_orb', 'السرعة المدارية', '5.59 km/s'],
        ['apphyscmU8Vesc', 'Local Escape Speed', 'سرعة الإفلات المحلية', '7.91 km/s'],
        ['apphyscmU8T', 'Period Ratio T / T_0', 'نسبة الزمن الدوري', '2.83×'],
      ],
      noteEn: 'At ANY radius r, local escape speed is ALWAYS exactly √2 × circular orbital speed (v_esc = √2 v_orb)!',
      noteAr: 'عند أي نصف قطر تساوي سرعة الإفلات دائماً \\(\\sqrt{2}\\) مضروبة في السرعة المدارية الدائرية!',
    },
    fig2: { type: 'bars', title: 'Circular Orbit Energy Balance (Units of GMm/2r)', bars: [{ label: 'Kinetic (+1)', value: 1 }, { label: 'Total E (-1)', value: -1 }, { label: 'Potential (-2)', value: -2 }] },
    fig2Cap: ['Bound orbits ALWAYS have negative total energy E = -GMm/(2a); E = 0 is parabolic escape and E > 0 is hyperbolic.', 'المدارات المقيدة طاقتها الكلية سالبة دائماً، وعند E=0 يتحقق الإفلات.'],
    deep: [
      'A straight frictionless tunnel bored through the center of a uniform planet experiences restoring gravity \\(F_r = -(GMm/R^3)r\\)—exact SHM with period \\(T = 2\\pi\\sqrt{R^3/(GM)} = 2\\pi\\sqrt{R/g}\\), identical to a surface grazing satellite (~84 min on Earth)!',
      'جسم يُسقط في نفق مستقيم يمر بمركز كوكب منتظم يتذبذب بحركة توافقية بسيطة زمنها الدوري مطابق تماماً لزمن دوران قمر ملاصق للسطح (~84 دقيقة على الأرض)!',
    ],
    warn: [
      'AP FRQ Pitfall · Elliptical Orbits Conserve BOTH E and L, NOT Circular Speed Formula',
      'خطأ شائع · المدارات الإهليلجية تحفظ الطاقة والزخم الزاوي معاً ولا تتبع v = √(GM/r)',
      'For an elliptical orbit between periapsis \\(r_p\\) and apoapsis \\(r_a\\), solve the coupled pair \\(r_p v_p = r_a v_a\\) AND \\(\\frac{1}{2}v_p^2 - \\frac{GM}{r_p} = \\frac{1}{2}v_a^2 - \\frac{GM}{r_a}\\)!',
      'للمدار الإهليلجي احل معادلتي حفظ الزخم الزاوي وحفظ الطاقة معاً عند الحضيض والأوج!',
    ],
    pf: [
      'Integral Proof of Gravitational Potential Energy',
      'برهان طاقة الوضع الجاذبية بالتكامل',
      '\\(U(r) - U(\\infty) = -\\int_\\infty^r \\left(-\\frac{GMm}{r\'^2}\\right)dr\' = -\\frac{GMm}{r}\\).',
      'بتكامل قوة الجاذبية من اللانهاية حتى r نحصل على \\(U(r) = -GMm/r\\).',
    ],
    tip: [
      'Exam Strategy · Energy Needed to Raise an Orbit From r1 to r2',
      'استراتيجية · الطاقة اللازمة لرفع مدار من r1 إلى r2',
      'Compute \\(\\Delta E = E_2 - E_1 = \\frac{GMm}{2}\\left(\\frac{1}{r_1} - \\frac{1}{r_2}\\right)\\)—never forget the factor of \\(\\frac{1}{2}\\) because kinetic energy drops while potential energy rises!',
      'لا تنسَ عامل النصف \\(\\frac{1}{2}\\) لأن رفع المدار يرفع طاقة الوضع لكنه يخفض الطاقة الحركية.',
    ],
    table: [
      'Gravitational Mechanics Master Formulas',
      'القوانين الشاملة للجاذبية والمدارات',
      [['Quantity', 'الكمية'], ['Formula', 'القانون'], ['Validity', 'نطاق الصلاحية']],
      [
        [['Inside Uniform Planet', 'داخل كوكب منتظم'], ['g(r) = (GM/R³) r', 'تناسب خطي مع r'], ['r ≤ R (hollow cavity = 0)', 'r ≤ R']],
        [['Circular Speed', 'سرعة المدار الدائري'], ['v = √(GM / r)', '√(GM/r)'], ['Circular orbit only', 'دائري فقط']],
        [['Escape Speed', 'سرعة الإفلات'], ['v_esc = √(2GM / R)', '√(2GM/R)'], ['Independent of launch angle', 'مستقل عن الزاوية']],
        [['Kepler 3rd Law', 'قانون كبلر الثالث'], ['T² = (4π²/GM) a³', 'T² ∝ a³'], ['All closed orbits', 'دائرية وإهليلجية']],
      ],
    ],
    cards: [
      ['Shell Theorem Inside', 'مبرهنة القشرة بالداخل', 'Hollow shell: \\(g = 0\\); solid sphere: \\(g \\propto r\\)', 'داخل قشرة مجوفة صفر، وداخل كرة مصمتة خطي'],
      ['Total Orbit Energy', 'طاقة المدار الكلية', '\\(E = -GMm / (2a)\\)', '\\(E = -GMm/(2a)\\)'],
      ['Escape Speed', 'سرعة الإفلات', '\\(v_{\\text{esc}} = \\sqrt{2GM/R} = \\sqrt{2}\\,v_{\\text{orb}}\\)', '\\(v_{\\text{esc}} = \\sqrt{2GM/R}\\)'],
      ['Kepler 3rd Law', 'كبلر الثالث', '\\(T^2 = (4\\pi^2/(GM))a^3\\)', '\\(T^2 = (4\\pi^2/GM)a^3\\)'],
      ['Planet Tunnel SHM', 'نفق الكوكب التوافقي', '\\(T = 2\\pi\\sqrt{R/g}\\) (matches low orbit!)', '\\(T = 2\\pi\\sqrt{R/g}\\)'],
    ],
    worked: [
      ['Kepler Period Ratio', 'نسبة الزمن الدوري بقانون كبلر', 'Satellite A orbits at radius \\(R\\) with period 2.0 h. Find the period of Satellite B orbiting at \\(4R\\).', 'قمر صناعي على نصف قطر R زمنه الدوري 2.0 ساعة. ما الزمن الدوري لقمر على 4R؟', '\\(T_B / T_A = (4/1)^{3/2} = 8 \\Rightarrow T_B = 16.0\\,\\text{h}\\).', '\\(T_B = 2.0 \\times 4^{3/2} = 16.0\\,\\text{h}\\).'],
      ['Energy to Lift Satellite to 3R', 'طاقة رفع قمر صناعي من R إلى 3R', 'Express the minimum work required to move a satellite of mass \\(m\\) from circular orbit \\(R\\) to circular orbit \\(3R\\).', 'احسب أقل شغل لنقل قمر صناعي من مدار دائري R إلى مدار 3R.', '\\(W = E_f - E_i = -\\frac{GMm}{6R} - \\left(-\\frac{GMm}{2R}\\right) = +\\frac{GMm}{3R}\\).', '\\(W = \\frac{GMm}{2R} - \\frac{GMm}{6R} = \\frac{GMm}{3R}\\).'],
      ['Maximum Height of Vertical Rocket', 'أقصى ارتفاع لصاروخ رأسي بدون إهمال تغير g', 'A rocket launches vertically from Earth’s surface at \\(v_0 = \\sqrt{GM/R}\\). Find maximum distance from Earth’s center.', 'أُطلق صاروخ رأسياً بسرعة \\(\\sqrt{GM/R}\\). أوجد أقصى بعد عن مركز الأرض.', '\\(\\frac{1}{2}m(GM/R) - \\frac{GMm}{R} = -\\frac{GMm}{r_{\\max}} \\Rightarrow -\\frac{1}{2R} = -\\frac{1}{r_{\\max}} \\Rightarrow r_{\\max} = 2R\\).', 'من حفظ الطاقة \\(r_{\\max} = 2R\\) أي ارتفاع R فوق السطح.'],
      ['Gravity Inside Uniform Planet', 'الجاذبية داخل كوكب منتظم', 'At depth \\(R/2\\) below the surface of a uniform planet of surface gravity \\(g_0\\), what is \\(g\\)?', 'على عمق نصف نصف القطر داخل كوكب منتظم، ما قيمة التسارع الجاذبي؟', 'At \\(r = R/2\\), linear shell scaling gives \\(g = (r/R)g_0 = 0.5\\,g_0\\).', 'بالتناسب الخطي يكون \\(g = 0.5\\,g_0\\).'],
    ],
    practice: [
      ['What is the gravitational field inside a hollow spherical shell of mass \\(M\\) and radius \\(R\\)?', 'ما شدة مجال الجاذبية داخل قشرة كروية مجوفة؟', 'Zero everywhere inside the hollow cavity by Newton’s Shell Theorem.', 'صفر في كل نقطة داخل التجويف بمبرهنة القشرة.', [['Invoke Newton Shell Theorem.', 'استحضر مبرهنة القشرة.'], ['Enclosed mass is 0.', 'الكتلة المحصورة صفر.'], ['Field is zero everywhere inside.', 'المجال صفر بالداخل.']]],
      ['If a satellite in circular orbit has kinetic energy \\(K = 5.0\\,\\text{GJ}\\), find its potential energy \\(U\\) and total energy \\(E\\).', 'قمر صناعي طاقته الحركية 5.0 GJ في مدار دائري. أوجد طاقة وضعه وطاقته الكلية.', 'By virial theorem, \\(U = -2K = -10.0\\,\\text{GJ}\\) and \\(E = -K = -5.0\\,\\text{GJ}\\).', '\\(U = -10.0\\,\\text{GJ}\\) و\\(E = -5.0\\,\\text{GJ}\\).', [['Recall U = -2K.', 'تذكر U = -2K.'], ['Recall E = -K.', 'تذكر E = -K.'], ['Compute -10 GJ and -5 GJ.', 'الناتج -10 و-5 GJ.']]],
      ['Planet Y has 2× Earth’s mass and 2× Earth’s radius. Compare its escape velocity to Earth’s.', 'كوكب كتلته ضعف الأرض ونصف قطره ضعف الأرض. قارن سرعة إفلاته بالأرض.', '\\(v_{\\text{esc}} = \\sqrt{2G(2M)/(2R)} = \\sqrt{2GM/R}\\) — IDENTICAL to Earth’s!', 'مطابقة تماماً لسرعة الإفلات من الأرض!', [['Write sqrt(2GM/R).', 'اكتب قانون سرعة الإفلات.'], ['Cancel 2M / 2R.', 'اختصر 2 من البسط والمقام.'], ['Unchanged.', 'متطابقة.']]],
      ['A planet orbits in an ellipse with \\(r_p = 2\\,\\text{AU}\\) and \\(r_a = 6\\,\\text{AU}\\). Find its semi-major axis \\(a\\) and speed ratio \\(v_p/v_a\\).', 'كوكب مداره الإهليلجي حضيضه 2 AU وأوجه 6 AU. أوجد نصف المحور الأكبر ونسبة السرعتين.', '\\(a = (2+6)/2 = 4\\,\\text{AU}\\); by angular momentum conservation, \\(v_p/v_a = r_a/r_p = 6/2 = 3\\).', 'نصف المحور الأكبر 4 AU ونسبة السرعتين 3.', [['a = (rp + ra)/2 = 4.', 'متوسط الحضيض والأوج 4.'], ['L = mrv -> vp/va = ra/rp.', 'احفظ الزخم الزاوي.'], ['Ratio = 3.', 'النسبة 3.']]],
      ['How does the slope of \\(T^2\\) vs \\(r^3\\) yield central star mass \\(M\\)?', 'كيف يُستخرج كتلة النجم المركزي M من ميل رسم T² مقابل r³؟', 'Since \\(T^2 = \\frac{4\\pi^2}{GM}r^3\\), slope \\(m = 4\\pi^2/(GM) \\Rightarrow M = 4\\pi^2/(G\\cdot\\text{slope})\\).', 'الميل يساوي \\(4\\pi^2/(GM)\\) ومنه \\(M = 4\\pi^2/(G\\cdot\\text{slope})\\).', [['Write Kepler 3rd Law.', 'اكتب كبلر الثالث.'], ['Identify slope = 4π²/(GM).', 'حدد الميل.'], ['Solve for M.', 'استخرج M.']]],
    ],
  },
];

// Generate 50 unique calculus-based AP Physics C: Mechanics practice-set items (>=14 diagrams, >=160-char EN solutions)
const PS_TEMPLATES = [
  ['easy', 'Unit 1 · Calculus Kinematics', (i) => {
    const a = 2 + i; const t = 2 + i; const v = (3 * a * t * t - 4 * t); const acc = (6 * a * t - 4);
    return {
      qEn: `${i < 2 ? 'Referring to the non-uniform velocity curve shown, a' : 'A'} particle moves along the x-axis with position \\(x(t) = ${a}t^3 - 2t^2 + 5\\). Differentiate to find its instantaneous velocity \\(v(${t})\\) and acceleration \\(a(${t})\\) at \\(t = ${t}\\,\\text{s}\\).`,
      qAr: `يتحرك جسيم وفق \\(x(t) = ${a}t^3 - 2t^2 + 5\\). اشتق لإيجاد السرعة والتسارع اللحظيين عند \\(t = ${t}\\,\\text{s}\\).`,
      solEn: `Differentiating term-by-term gives \\(v(t) = \\frac{dx}{dt} = ${3 * a}t^2 - 4t\\) and \\(a(t) = \\frac{dv}{dt} = ${6 * a}t - 4\\). Evaluating at \\(t = ${t}\\,\\text{s}\\) yields \\(v(${t}) = ${v}\\,\\text{m/s}\\) and \\(a(${t}) = ${acc}\\,\\text{m/s}^2\\), demonstrating non-constant acceleration.`,
      solAr: `بالاشتقاق \\(v(t) = ${3 * a}t^2 - 4t\\) و\\(a(t) = ${6 * a}t - 4\\)، وعند \\(t = ${t}\\) نحصل على \\(v = ${v}\\,\\text{m/s}\\) و\\(a = ${acc}\\,\\text{m/s}^2\\).`,
      fig: i < 2 ? { type: 'plot', title: `Velocity v(t) = ${3 * a}t² - 4t`, xl: [0, t + 1], yl: [-5, v + 10], fns: [{ expr: `${3 * a}*x*x - 4*x`, color: '#ea580c' }], pts: [[t, v]] } : undefined,
    };
  }],
  ['easy', 'Unit 1 · Integration', (i) => {
    const c = 3 + i * 3; const t = 2; const v0 = 4 + i; const vf = v0 + 0.5 * c * t * t; const dx = v0 * t + (c * t * t * t) / 6;
    return {
      qEn: `An electric sled starts at \\(x = 0\\) with \\(v_0 = ${v0}\\,\\text{m/s}\\) and accelerates as \\(a(t) = ${c}t\\). Integrate to find its velocity and displacement at \\(t = 2.0\\,\\text{s}\\).`,
      qAr: `تبدأ زلاجة من الأصل بسرعة \\(${v0}\\,\\text{m/s}\\) وتسارع \\(a(t) = ${c}t\\). كامل لإيجاد سرعتها وإزاحتها عند \\(t = 2.0\\,\\text{s}\\).`,
      solEn: `Integrating \\(a(t) = ${c}t\\) with initial condition \\(v_0 = ${v0}\\) gives \\(v(t) = ${v0} + ${(c / 2).toFixed(1)}t^2\\), so \\(v(2) = ${vf.toFixed(1)}\\,\\text{m/s}\\). Integrating again from 0 to 2 s yields \\(\\Delta x = [${v0}t + ${(c / 6).toFixed(2)}t^3]_0^2 = ${dx.toFixed(1)}\\,\\text{m}\\).`,
      solAr: `بالتكامل مع الشرط الابتدائي نحصل على \\(v(2) = ${vf.toFixed(1)}\\,\\text{m/s}\\) وإزاحة \\(\\Delta x = ${dx.toFixed(1)}\\,\\text{m}\\).`,
    };
  }],
  ['medium', 'Unit 2 · Linear Drag ODE', (i) => {
    const m = 2 + i; const b = 0.5 * (i + 1); const vt = ((m * 10) / b).toFixed(1); const tau = (m / b).toFixed(2);
    return {
      qEn: `${i < 2 ? 'Using the exponential drag velocity curve shown, a' : 'A'} \\(${m}\\,\\text{kg}\\) probe falls from rest in a viscous medium with linear drag \\(F_d = -${b.toFixed(1)}v\\) (\\(g = 10\\,\\text{m/s}^2\\)). Solve the separable ODE for terminal speed \\(v_T\\), time constant \\(\\tau\\), and speed at \\(t = \\tau\\).`,
      qAr: `يسقط مسبار كتلته \\(${m}\\,\\text{kg}\\) من السكون بمقاومة خطية \\(-${b.toFixed(1)}v\\). احسب السرعة الحدية وثابت الزمن والسرعة عند \\(t = \\tau\\).`,
      solEn: `Separating \\(m\\frac{dv}{dt} = mg - bv\\) yields \\(v(t) = v_T(1 - e^{-t/\\tau})\\) with terminal velocity \\(v_T = \\frac{mg}{b} = \\frac{${m * 10}}{${b.toFixed(1)}} = ${vt}\\,\\text{m/s}\\) and time constant \\(\\tau = \\frac{m}{b} = ${tau}\\,\\text{s}\\). At \\(t = \\tau\\), \\(v(\\tau) = 0.632\\,v_T = ${(0.632 * parseFloat(vt)).toFixed(1)}\\,\\text{m/s}\\).`,
      solAr: `السرعة الحدية \\(v_T = ${vt}\\,\\text{m/s}\\) وثابت الزمن \\(\\tau = ${tau}\\,\\text{s}\\) والسرعة عند \\(\\tau\\) هي \\(${(0.632 * parseFloat(vt)).toFixed(1)}\\,\\text{m/s}\\).`,
      fig: i < 2 ? { type: 'plot', title: `Linear Drag v(t) (vT=${vt} m/s, τ=${tau} s)`, xl: [0, parseFloat(tau) * 4], yl: [0, parseFloat(vt) * 1.15], fns: [{ expr: `${vt}*(1 - Math.exp(-x/${tau}))`, color: '#ea580c' }], pts: [[parseFloat(tau), +(0.632 * parseFloat(vt)).toFixed(1)]] } : undefined,
    };
  }],
  ['medium', 'Unit 3 · Work & Gradient', (i) => {
    const k = 3 + i; const x0 = 2; const eq = Math.sqrt(3 * k / (3)).toFixed(2);
    const Uval = k * x0 * x0 * x0 - 3 * k * x0; const Fval = -(3 * k * x0 * x0 - 3 * k);
    return {
      qEn: `${i < 2 ? 'Referring to the potential-energy curve shown, a' : 'A'} particle moves in conservative potential \\(U(x) = ${k}x^3 - ${3 * k}x\\) (J). Compute the force \\(F(x) = -dU/dx\\) at \\(x = 2.0\\,\\text{m}\\) and identify the stable equilibrium position.`,
      qAr: `يتحرك جسيم في جهد محافظ \\(U(x) = ${k}x^3 - ${3 * k}x\\). احسب القوة عند \\(x = 2.0\\,\\text{m}\\) وحدد موضع الاتزان المستقر.`,
      solEn: `Differentiating gives \\(F(x) = -\\frac{dU}{dx} = -${3 * k}x^2 + ${3 * k}\\), so at \\(x = 2.0\\,\\text{m}\\), \\(F(2) = ${Fval}\\,\\text{N}\\) (where \\(U(2) = ${Uval}\\,\\text{J}\\)). Setting \\(F=0\\) yields \\(x = \\pm 1.0\\,\\text{m}\\); since \\(U\'\'(x) = ${6 * k}x > 0\\) at \\(x = +1.0\\,\\text{m}\\), \\(x = +1.0\\,\\text{m}\\) is stable (\\(x = -1.0\\,\\text{m}\\) is unstable).`,
      solAr: `القوة \\(F(x) = -${3 * k}x^2 + ${3 * k}\\) وعند 2 m تساوي \\(${Fval}\\,\\text{N}\\)، والاتزان المستقر عند \\(x = +1.0\\,\\text{m}\\) حيث المشتقة الثانية موجبة.`,
      fig: i < 2 ? { type: 'plot', title: `Potential U(x) = ${k}x³ - ${3 * k}x`, xl: [-2, 2.2], yl: [-3 * k, 4 * k], fns: [{ expr: `${k}*x^3 - ${3 * k}*x`, color: '#ea580c' }], pts: [[1, -2 * k], [-1, 2 * k]] } : undefined,
    };
  }],
  ['medium', 'Unit 4 · Continuous COM', (i) => {
    const n = i; const L = 2 + i; const ratio = ((n + 1) / (n + 2)).toFixed(3); const xcm = (((n + 1) / (n + 2)) * L).toFixed(2);
    return {
      qEn: `A slender rod along \\([0, ${L}.0\\,\\text{m}]\\) has variable linear mass density \\(\\lambda(x) = c x^{${n}}\\). Evaluate \\(x_{\\text{cm}} = \\frac{\\int_0^L x\\lambda(x)\\,dx}{\\int_0^L \\lambda(x)\\,dx}\\) analytically.`,
      qAr: `قضيب على الفترة \\([0, ${L}.0\\,\\text{m}]\\) كثافته الخطية \\(\\lambda(x) = c x^{${n}}\\). احسب موضع مركز كتلته بالتكامل التحليلي.`,
      solEn: `Total mass integrates to \\(M = c\\int_0^L x^{${n}}\\,dx = \\frac{cL^{${n + 1}}}{${n + 1}}\\), while the first moment is \\(c\\int_0^L x^{${n + 1}}\\,dx = \\frac{cL^{${n + 2}}}{${n + 2}}\\). Taking the ratio cancels \\(c\\) cleanly: \\(x_{\\text{cm}} = \\frac{${n + 1}}{${n + 2}}L = ${ratio}(${L}.0) = ${xcm}\\,\\text{m}\\).`,
      solAr: `بقسمة تكامل البسط على تكامل المقام نحصل على \\(x_{\\text{cm}} = \\frac{${n + 1}}{${n + 2}}(${L}.0) = ${xcm}\\,\\text{m}\\).`,
      fig: i < 2 ? { type: 'bars', title: `COM Ratio x_cm / L (n=${n})`, bars: [{ label: 'x_cm (m)', value: parseFloat(xcm) }, { label: 'Length L (m)', value: L }] } : undefined,
    };
  }],
  ['medium', 'Unit 5 · Inertia Integral', (i) => {
    const n = i; const M = 4 + i * 2; const L = 2.0; const c = (n + 1) / (n + 3); const I = (c * M * L * L).toFixed(2);
    return {
      qEn: `A rod of total mass \\(M = ${M}\\,\\text{kg}\\) and length \\(L = 2.0\\,\\text{m}\\) has density \\(\\lambda(x) = b x^{${n}}\\) measured from its left pivot \\(x = 0\\). Integrate \\(I = \\int_0^L x^2\\lambda(x)\\,dx\\) to find its moment of inertia about the left end.`,
      qAr: `قضيب كتلته الكلية \\(${M}\\,\\text{kg}\\) وطوله \\(2.0\\,\\text{m}\\) كثافته \\(\\lambda(x) = b x^{${n}}\\). كامل لإيجاد عزم قصوره حول الطرف x=0.`,
      solEn: `Eliminating \\(b\\) via \\(M = \\frac{bL^{${n + 1}}}{${n + 1}}\\) and integrating \\(I = b\\int_0^L x^{${n + 2}}\\,dx = \\frac{bL^{${n + 3}}}{${n + 3}}\\) yields the exact closed form \\(I = \\frac{${n + 1}}{${n + 3}}ML^2 = \\frac{${n + 1}}{${n + 3}}(${M})(4.0) = ${I}\\,\\text{kg}\\cdot\\text{m}^2\\).`,
      solAr: `التكامل المغلق يعطي \\(I = \\frac{${n + 1}}{${n + 3}}ML^2 = ${I}\\,\\text{kg}\\cdot\\text{m}^2\\).`,
      fig: i < 2 ? { type: 'bars', title: `Rod End Inertia (n=${n}, M=${M}kg)`, bars: [{ label: 'c = (n+1)/(n+3)', value: +c.toFixed(2) }, { label: 'I / 10', value: +(parseFloat(I) / 10).toFixed(2) }] } : undefined,
    };
  }],
  ['hard', 'Unit 6 · Rolling & Slipping', (i) => {
    const shapes = [['solid sphere', 'كرة مصمتة', 0.4], ['solid disk', 'قرص مصمت', 0.5], ['hollow sphere', 'كرة مجوفة', 0.67], ['thin hoop', 'حلقة رقيقة', 1.0], ['solid cylinder', 'أسطوانة مصمتة', 0.5]];
    const [sEn, sAr, c] = shapes[i]; const th = 30 + i * 5; const rad = (th * Math.PI) / 180;
    const a = ((10 * Math.sin(rad)) / (1 + c)).toFixed(2); const muMin = ((c / (1 + c)) * Math.tan(rad)).toFixed(3);
    return {
      qEn: `A uniform ${sEn} (\\(I_{\\text{cm}} = ${c}MR^2\\)) rolls without slipping down an incline angled at \\(\\theta = ${th}^\\circ\\) (\\(g = 10\\,\\text{m/s}^2\\)). Derive its linear acceleration \\(a\\) and the minimum static friction coefficient \\(\\mu_{s,\\min}\\) required to prevent slipping.`,
      qAr: `تتدحرج ${sAr} منتظمة دون انزلاق على منحدر زاويته \\(${th}^\\circ\\). احسب التسارع الخطي وأدنى معامل احتكاك سكوني يمنع الانزلاق.`,
      solEn: `Coupling \\(Mg\\sin\\theta - f_s = Ma\\) and \\(f_s R = (${c}MR^2)(a/R)\\) gives \\(a = \\frac{g\\sin ${th}^\\circ}{1+${c}} = ${a}\\,\\text{m/s}^2\\). Requiring \\(f_s = \\frac{${c}}{1+${c}}Mg\\sin\\theta \\le \\mu_s Mg\\cos\\theta\\) gives \\(\\mu_{s,\\min} = \\frac{${c}}{1+${c}}\\tan ${th}^\\circ = ${muMin}\\).`,
      solAr: `التسارع \\(a = ${a}\\,\\text{m/s}^2\\) وأدنى معامل احتكاك سكوني \\(\\mu_{s,\\min} = ${muMin}\\).`,
    };
  }],
  ['hard', 'Unit 7 · Physical Pendulum', (i) => {
    const L = 1.2 + i * 0.3; const T = (2 * Math.PI * Math.sqrt((2 * L) / (3 * 9.8))).toFixed(2);
    return {
      qEn: `A uniform rigid rod of length \\(L = ${L.toFixed(1)}\\,\\text{m}\\) is pivoted smoothly at one end and released from a small angle (\\(g = 9.8\\,\\text{m/s}^2\\)). Derive its small-angle physical pendulum period from \\(\\tau = I\\ddot{\\theta}\\).`,
      qAr: `قضيب منتظم طوله \\(${L.toFixed(1)}\\,\\text{m}\\) معلق من طرفه يتأرجح بزاوية صغيرة. اشتق زمنه الدوري كبندول فيزيائي.`,
      solEn: `With \\(I_{\\text{end}} = \\frac{1}{3}ML^2\\) and lever distance \\(d = L/2\\), the small-angle torque ODE \\(\\frac{1}{3}ML^2\\ddot{\\theta} = -Mg(L/2)\\theta\\) reduces to \\(\\ddot{\\theta} = -\\frac{3g}{2L}\\theta\\). Hence \\(T = 2\\pi\\sqrt{\\frac{2(${L.toFixed(1)})}{3(9.8)}} = ${T}\\,\\text{s}\\).`,
      solAr: `بتعويض \\(I = \\frac{1}{3}ML^2\\) و\\(d = L/2\\) ينتج \\(T = 2\\pi\\sqrt{2L/(3g)} = ${T}\\,\\text{s}\\).`,
      fig: i < 2 ? { type: 'sinusoid', amplitude: 0.15, period: parseFloat(T), title: `Physical Pendulum θ(t) (L=${L.toFixed(1)} m, T=${T} s)` } : undefined,
    };
  }],
  ['hard', 'Unit 8 · Shell Theorem', (i) => {
    const frac = [0.25, 0.5, 0.75, 2.0, 3.0][i]; const g0 = 10;
    const gVal = frac <= 1 ? (frac * g0).toFixed(2) : (g0 / (frac * frac)).toFixed(2);
    return {
      qEn: `${i < 2 ? 'Referring to the Shell Theorem gravitational field curve shown, a' : 'A'} uniform solid planet of radius \\(R\\) has surface gravitational field \\(g_0 = 10.0\\,\\text{m/s}^2\\). Apply Newton's Shell Theorem to evaluate \\(g(r)\\) at radial distance \\(r = ${frac}R\\) from the planet's center.`,
      qAr: `كوكب كروي منتظم نصف قطره R وتسارع الجاذبية على سطحه \\(10.0\\,\\text{m/s}^2\\). طبّق مبرهنة القشرة لإيجاد \\(g\\) عند \\(r = ${frac}R\\).`,
      solEn: frac <= 1
        ? `Inside a uniform solid sphere (\\(r \\le R\\)), enclosed mass scales as \\((r/R)^3\\), making gravitational field strictly linear: \\(g(r) = g_0(r/R) = 10.0(${frac}) = ${gVal}\\,\\text{m/s}^2\\), pointing radially inward.`
        : `Outside a uniform sphere (\\(r > R\\)), the entire mass \\(M\\) acts as if concentrated at the center, obeying the inverse-square law: \\(g(r) = g_0(R/r)^2 = 10.0/(${frac})^2 = ${gVal}\\,\\text{m/s}^2\\).`,
      solAr: frac <= 1
        ? `داخل الكوكب يتناسب المجال خطياً مع r فتكون \\(g = 10.0(${frac}) = ${gVal}\\,\\text{m/s}^2\\).`
        : `خارج الكوكب ينطبق قانون التربيع العكسي فتكون \\(g = 10.0/(${frac})^2 = ${gVal}\\,\\text{m/s}^2\\).`,
      fig: i < 2 ? { type: 'plot', title: `Shell Theorem g(r) (r=${frac}R)`, xl: [0, 3.5], yl: [0, 11], fns: [{ expr: 'x<=1 ? 10*x : 10/(x*x)', color: '#ea580c' }], pts: [[frac, parseFloat(gVal)]] } : undefined,
    };
  }],
  ['hard', 'Unit 8 · Orbital Energy & Kepler', (i) => {
    const mult = [2, 3, 4, 5, 6][i]; const per = (Math.pow(mult, 1.5)).toFixed(2);
    return {
      qEn: `${i < 2 ? 'Using the orbital mechanics comparison table shown, a' : 'A'} satellite initially in circular orbit of radius \\(R\\) and period \\(T_0\\) transfers to a higher circular orbit of radius \\(${mult}R\\). Express its new period in terms of \\(T_0\\) and compute the minimum work \\(\\Delta E\\) required in terms of \\(GMm/R\\).`,
      qAr: `ينتقل قمر صناعي من مدار دائري نصف قطره R وزمنه الدوري \\(T_0\\) إلى مدار نصف قطره \\(${mult}R\\). احسب زمنه الدوري الجديد وأقل شغل لازم بدلالة \\(GMm/R\\).`,
      solEn: `By Kepler's Third Law \\(T \\propto r^{3/2}\\), the new period is \\(T = ${mult}^{3/2}T_0 = ${per}\\,T_0\\). Using total circular orbital energy \\(E = -\\frac{GMm}{2r}\\), required work equals \\(\\Delta E = -\\frac{GMm}{${2 * mult}R} - \\left(-\\frac{GMm}{2R}\\right) = \\frac{${mult - 1}}{${2 * mult}}\\frac{GMm}{R}\\).`,
      solAr: `وفق كبلر الثالث الزمن الدوري الجديد \\(${per}\\,T_0\\) والشغل اللازم لرفع المدار هو \\(\\frac{${mult - 1}}{${2 * mult}}\\frac{GMm}{R}\\).`,
      fig: i < 2 ? { type: 'table', headers: ['Orbit Radius', 'Total Energy E', 'Period T'], rows: [['R', '-GMm / (2R)', 'T0'], [`${mult}R`, `-GMm / (${2 * mult}R)`, `${per} T0`]] } : undefined,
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

writeApSciTrack(APPHYSCM_CFG, UNITS, practiceRaw, APPHYSCM_LINKS);
