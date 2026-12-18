#!/usr/bin/env node
'use strict';

/**
 * Generates College Board AP Physics 1 (Algebra-Based, Revised 2025-2026 CED, 8 Units incl. Unit 8 Fluids)
 * -> content/apphys1/ (_meta.json, apphys1-u1..u8.json, _practice-set.json) + src/apphys1/index.njk
 */

const { b, writeApSciTrack } = require('./ap_sci_curr_helpers');

const APPHYS1_CFG = {
  id: 'apphys1',
  pfx: 'apphys1',
  shortCode: 'AP Phys 1',
  trackLabel: 'AP Physics 1',
  titleEn: 'AP Physics 1 (Algebra-Based)',
  titleAr: 'الفيزياء المتقدمة 1 الجبرية (AP Physics 1)',
  subEn: 'Revised 2025–2026 8-unit College Board CED curriculum covering Kinematics, Dynamics, Energy, Momentum, Torque & Rotation, Oscillations, and Unit 8 Fluids',
  subAr: 'منهج مجلس الكليات المحدث 2025–2026 في 8 وحدات: الكينماتيكا، الديناميكا، الطاقة، الزخم، العزم والدوران، التذبذبات، والوحدة الثامنة الموائع',
  enTitle: 'AP Physics 1 (Algebra-Based) · Revised 2025–2026 CED Syllabus & Bank',
  enDesc: 'Master AP Physics 1 with all 8 revised CED units (including Fluids), interactive physics labs, 1,344+ verified MCQs & FRQs (MR/TBR/Lab/QQT), and 20 full exams.',
  keywords: 'AP Physics 1, College Board 2025 CED, Algebra-Based Physics, Unit 8 Fluids, Rotation, SHM, AP Physics 1 FRQ',
  color: '#2563eb',
  icon: '🚀',
  tags: ['AP', 'College Board', 'Physics', 'Algebra-Based', 'STEM'],
  scopeNotice: b(
    'Aligned 100% to the revised 2025–2026 College Board AP Physics 1 CED (8 units, including Unit 8 Fluids): 40 MCQ (80 min, 4-choice A–D, 50%) + 4 FRQs (100 min, 50%: Mathematical Routines, Translation Between Representations, Experimental Design, Qualitative/Quantitative Translation). Calculator & Equations Sheet permitted throughout.',
    'متوافق 100% مع منهج AP Physics 1 المحدث 2025–2026 من مجلس الكليات (8 وحدات تشمل الوحدة 8 الموائع): 40 سؤال اختيار من متعدد (80 د، 50%) و4 أسئلة مقالية (100 د، 50%) مع السماح بالآلة الحاسبة وورقة القوانين في القسمين.'
  ),
  introDlEn: 'Download print-ready AP Physics 1 unit worksheets, 20 full-length exams, complete Preparation Book (PDF & DOCX), and CBT packs.',
  introDlAr: 'حمّل أوراق عمل وحدات AP Physics 1 القابلة للطباعة و20 اختباراً كاملاً وكتاب التحضير الشامل بصيغتي PDF وDOCX وحزم الاختبار المحوسب.',
  pdfTitle: b('AP Physics 1 Complete Preparation Book (PDF)', 'كتاب التحضير الشامل لفيزياء AP 1 (PDF)'),
  pdfDesc: b('200 curated AP Physics 1 problems across all 8 revised CED units (including Fluids) with FBD diagrams and equations sheet.', '200 مسألة فيزياء AP 1 عبر الوحدات الثماني المحدثة مع مخططات الجسم الحر وورقة القوانين.'),
  docxTitle: b('AP Physics 1 Editable Preparation Book (DOCX)', 'كتاب تحضير AP Physics 1 القابل للتعديل (DOCX)'),
  docxDesc: b('Editable Word companion for AP Physics 1 teachers and inquiry labs.', 'نسخة Word قابلة للتعديل لمعلمي فيزياء AP 1 والمختبرات الاستقصائية.'),
  wsLibraryText: b('8 bilingual revised-CED unit worksheets + 20 printable full-length exams with AP scoring rubrics.', '8 أوراق عمل ثنائية اللغة و20 اختباراً كاملاً قابلاً للطباعة مع نماذج التصحيح.'),
  eyebrow: b('College Board AP® · Revised 2025–2026 CED (8 Units)', 'مجلس الكليات AP® · المنهج المحدث 2025–2026 (8 وحدات)'),
  stats: [
    b('8 Revised CED Units', '8 وحدات محدثة (تشمل الموائع)'),
    b('1,344 Bank Items (MCQ + FRQ)', '1,344 سؤالاً (متعدد ومقالي)'),
    b('8 Interactive Physics Labs', '8 مختبرات فيزياء تفاعلية'),
    b('40 MCQ + 4 FRQ · 180 min', '40 متعدد + 4 مقالي · 180 د'),
  ],
  tgTitle: b('AP Physics 1 Full Exam (40 MCQ + 4 FRQ · 180 min)', 'اختبار AP Physics 1 الكامل (40 متعدد + 4 مقالي · 180 دقيقة)'),
  tgTitleEn: 'AP Physics 1 Full Exam',
  tgSprintTitle: b('AP Physics 1 Timed Section I Sprint (20 Qs · 40 min)', 'تدريب سريع لقسم AP Physics 1 الأول (20 سؤالاً · 40 دقيقة)'),
  tgSections: b('Section I: 40 MCQ (80 min) · Section II: 4 FRQ (100 min) · Calculator & Equations Sheet', 'القسم الأول: 40 متعدد (80 د) · القسم الثاني: 4 مقالي (100 د) · الحاسبة وورقة القوانين'),
  tgIntro: b('Generate zero-redundancy AP Physics 1 exams aligned to revised 2025–2026 CED unit weights.', 'ولّد اختبارات AP Physics 1 خالية من التكرار وموزونة وفق أوزان المنهج المحدث.'),
  tgDesc: b('Complete Section I + 4-archetype Section II blueprint (MR, TBR, Lab, QQT) with rubrics.', 'مخطط كامل للقسمين الأول والثاني بأصناف الأسئلة المقالية الأربعة.'),
  examBtnSummary: '40 MCQ + 4 FRQ · 180 min',
  examBtnSummaryAr: '40 متعدد + 4 مقالي · 180 د',
  examMinutes: 180,
  psHeading: b('AP Physics 1 50-Problem Mastery Set', 'مجموعة الإتقان (50 مسألة) لفيزياء AP 1'),
  psIntro: b('Fifty non-redundant AP Physics 1 problems spanning all 8 revised CED units from kinematics and rotational dynamics to Bernoulli fluids.', 'خمسون مسألة فيزياء AP 1 غير مكررة تغطي الوحدات الثماني المحدثة من الكينماتيكا والدوران حتى معادلة برنولي.'),
  crossLinks: [
    { label: 'AP Physics 2', chapterId: 'apphys2-u1', trackId: 'apphys2' },
    { label: 'AP Physics C: Mechanics', chapterId: 'apphyscm-u1', trackId: 'apphyscm' },
  ],
  syllabusMap: {
    heading: b('Revised 2025–2026 College Board AP Physics 1 CED Blueprint (8 Units)', 'المخطط الرسمي المحدث لمنهج AP Physics 1 (8 وحدات)'),
    intro: b('Reflects the current College Board revision moving Fluids into AP Physics 1 Unit 8 and unifying the 3-hour 40 MCQ + 4 FRQ format.', 'يعكس التحديث الرسمي لمجلس الكليات بنقل الموائع إلى الوحدة الثامنة وتوحيد صيغة الاختبار.'),
    columns: [b('CED Unit', 'الوحدة'), b('Core Topics', 'المحاور الأساسية'), b('Exam Weight', 'وزن الاختبار')],
    rows: [
      [b('Unit 1', 'الوحدة 1'), b('Kinematics, Motion Graphs, Projectiles & Relative Motion', 'الكينماتيكا، رسوم الحركة، المقذوفات والحركة النسبية'), b('10–15%', '10–15%')],
      [b('Unit 2', 'الوحدة 2'), b('FBDs, Newton Laws, Friction, Inclines, Circular & Gravity', 'مخططات القوى، قوانين نيوتن، الاحتكاك، الدائرية والجاذبية'), b('18–23%', '18–23%')],
      [b('Unit 3', 'الوحدة 3'), b('Work, Energy Conservation, Springs & Mechanical Power', 'الشغل، حفظ الطاقة، النوابض والقدرة الميكانيكية'), b('18–23%', '18–23%')],
      [b('Unit 4', 'الوحدة 4'), b('Linear Momentum, Impulse, Collisions & Center of Mass', 'الزخم الخطي، الدفع، التصادمات ومركز الكتلة'), b('10–15%', '10–15%')],
      [b('Unit 5', 'الوحدة 5'), b('Torque, Rotational Inertia, Parallel-Axis & Equilibrium', 'العزم، القصور الدوراني، المحور الموازي والاتزان'), b('10–15%', '10–15%')],
      [b('Unit 6', 'الوحدة 6'), b('Rotational KE, Rolling Without Slipping & Angular Momentum', 'الطاقة الدورانية، التدحرج دون انزلاق والزخم الزاوي'), b('5–8%', '5–8%')],
      [b('Unit 7', 'الوحدة 7'), b('Simple Harmonic Motion, Mass-Spring & Pendulum Graphs', 'الحركة التوافقية البسيطة، النابض والبندول البسيط'), b('5–8%', '5–8%')],
      [b('Unit 8', 'الوحدة 8'), b('Fluids: Density, Hydrostatic Pressure, Buoyancy & Bernoulli', 'الموائع: الكثافة، الضغط الهيدروستاتيكي، الطفو وبرنولي'), b('10–15%', '10–15%')],
    ],
  },
};

const APPHYS1_LINKS = [
  { label: b('College Board AP Physics 1 CED', 'وصف منهج AP Physics 1 الرسمي'), url: 'https://apcentral.collegeboard.org/courses/ap-physics-1' },
  { label: b('AP Physics 1 Equations Sheet', 'ورقة قوانين AP Physics 1 الرسمية'), url: 'https://apcentral.collegeboard.org/media/pdf/ap-physics-1-equations-sheet.pdf' },
];

const UNITS = [
  {
    id: 'apphys1-u1',
    titleEn: 'Kinematics & Projectile Motion',
    titleAr: 'الكينماتيكا وحركة المقذوفات',
    railEn: '1. Kinematics',
    railAr: '1. الكينماتيكا',
    unitBadge: 'Unit 1',
    weightBadge: '10–15%',
    domain: 'Unit 1 · Kinematics',
    introEn: 'Unit 1 analyzes 1D and 2D translational motion via vector displacement, velocity/acceleration graphs, constant-acceleration kinematics equations, relative velocity, and independent horizontal/vertical projectile components.',
    introAr: 'تحلل الوحدة الأولى الحركة الانتقالية في بعد وبعدين عبر الإزاحة المتجهة ورسوم السرعة والتسارع ومعادلات التسارع الثابت والحركة النسبية والمقذوفات.',
    def: [
      'Definition · Motion Graph Slopes & Areas',
      'تعريف · ميول ومساحات رسوم الحركة',
      'Slope of \\(x(t)\\) is velocity \\(v\\); slope of \\(v(t)\\) is acceleration \\(a\\). Signed area under \\(v(t)\\) is displacement \\(\\Delta x\\); signed area under \\(a(t)\\) is velocity change \\(\\Delta v\\).',
      'ميل منحنى الموضع هو السرعة وميل منحنى السرعة هو التسارع؛ المساحة تحت منحنى السرعة هي الإزاحة وتحت التسارع هي التغير في السرعة.',
    ],
    fig1: { type: 'plot', title: 'Projectile Trajectory y(x) (v0=20 m/s, θ=45°, g=10)', xl: [0, 42], yl: [0, 12], fns: [{ expr: 'x - 0.025*x*x', color: '#2563eb' }], pts: [[20, 10], [40, 0]] },
    fig1Cap: ['With negligible air resistance, horizontal velocity stays constant while vertical velocity undergoes uniform downward acceleration g.', 'مع إهمال مقاومة الهواء تبقى السرعة الأفقية ثابتة بينما تتسارع الرأسية لأسفل بانتظام.'],
    core: [
      'The three AP constant-acceleration equations apply ONLY when acceleration is constant: \\(v_x = v_{x0} + a_x t\\), \\(x = x_0 + v_{x0}t + \\frac{1}{2}a_x t^2\\), and \\(v_x^2 = v_{x0}^2 + 2a_x(x - x_0)\\).',
      'تُطبّق معادلات الحركة الثلاث فقط عندما يكون التسارع ثابتاً.',
    ],
    thm: [
      'Projectile Independence Principle',
      'مبدأ استقلالية مركبتي المقذوف',
      'A ball launched horizontally from height \\(h\\) hits level ground at the exact same instant \\(t = \\sqrt{2h/g}\\) as an identical ball dropped from rest from height \\(h\\).',
      'تصل كرة مقذوفة أفقياً من ارتفاع h إلى الأرض في نفس اللحظة تماماً التي تصل فيها كرة ساقطة من السكون من نفس الارتفاع.',
    ],
    exp: {
      canvasId: 'apphys1U1Canvas',
      titleEn: 'Interactive 2D Projectile Motion Lab',
      titleAr: 'مختبر حركة المقذوفات التفاعلي',
      ariaEn: 'Interactive projectile motion launch speed and angle trajectory simulator',
      ariaAr: 'محاكي تفاعلي لحركة المقذوفات وزاوية الإطلاق والمدى',
      capEn: 'Launch speed v0, angle θ, flight time, peak height, and horizontal range',
      capAr: 'سرعة الإطلاق والزاوية وزمن الطيران وأقصى ارتفاع والمدى الأفقي',
      controls: [
        { id: 'apphys1U1V', labelEn: 'Launch Speed v0 (m/s)', labelAr: 'السرعة الابتدائية (m/s)', min: 10, max: 40, value: 20, step: 2, dispId: 'apphys1U1VVal', dispVal: '20 m/s' },
        { id: 'apphys1U1A', labelEn: 'Launch Angle θ (°)', labelAr: 'زاوية الإطلاق (°)', min: 15, max: 75, value: 45, step: 5, dispId: 'apphys1U1AVal', dispVal: '45°' },
      ],
      readouts: [
        ['apphys1U1T', 'Time of Flight', 'زمن الطيران', '2.88 s'],
        ['apphys1U1H', 'Max Height', 'أقصى ارتفاع', '10.2 m'],
        ['apphys1U1R', 'Horizontal Range', 'المدى الأفقي', '40.8 m'],
      ],
      noteEn: 'Verify that complementary angles (e.g., 30° and 60°) yield identical horizontal range on level ground.',
      noteAr: 'تحقق من أن الزوايا المتتامة مثل 30° و60° تعطي نفس المدى الأفقي على أرض مستوية.',
    },
    fig2: { type: 'plot', title: 'Velocity-Time Graph: Constant Acceleration + Reverse', xl: [0, 8], yl: [-6, 10], fns: [{ expr: '8 - 2*x', color: '#dc2626' }], pts: [[0, 8], [4, 0], [8, -8]] },
    fig2Cap: ['Crossing v = 0 at t = 4 s marks the turning point; net displacement over [0, 8 s] equals zero because positive and negative areas cancel.', 'تقاطع السرعة مع الصفر يحدد نقطة الانعكاس، وتلغي المساحتان الموجبة والسالبة بعضهما.'],
    deep: [
      'Speeding up occurs whenever velocity and acceleration share the SAME sign (both + or both -); slowing down occurs whenever \\(v\\) and \\(a\\) have OPPOSITE signs.',
      'تزداد السرعة العددية عندما تتفق إشارتا السرعة والتسارع، وتتناقص عندما تختلفان.',
    ],
    warn: [
      'AP FRQ Pitfall · Acceleration at Projectile Apex Is NOT Zero',
      'خطأ شائع · التسارع عند قمة المقذوف لا يساوي صفراً',
      'At the highest point of a projectile trajectory, \\(v_y = 0\\) instantaneously, but acceleration remains \\(a_y = -g = -9.8\\,\\text{m/s}^2\\) downward!',
      'عند أعلى نقطة في مسار المقذوف تنعدم السرعة الرأسية لحظياً، لكن التسارع يبقى \\(-g\\) لأسفل طوال المسار.',
    ],
    pf: [
      'Linearization of Free-Fall Data',
      'التمثيل الخطي لبيانات السقوط الحر',
      'Because \\(h = \\frac{1}{2}g t^2\\), plotting height \\(h\\) versus \\(t^2\\) produces a straight line through the origin with slope \\(m = \\frac{1}{2}g\\), so experimental \\(g = 2 \\times \\text{slope}\\).',
      'رسم الارتفاع h مقابل مربع الزمن \\(t^2\\) يعطي خطاً مستقيماً ميله \\(\\frac{1}{2}g\\) مما يتيح إيجاد \\(g = 2\\times\\text{slope}\\).',
    ],
    tip: [
      'Exam Strategy · Use g ≈ 10 m/s² When Permitted',
      'استراتيجية · استخدام g = 9.8 أو 10 m/s²',
      'College Board accepts \\(g = 9.8\\,\\text{m/s}^2\\) or \\(10\\,\\text{m/s}^2\\) on AP Physics 1; for quick MCQ checks, \\(g = 10\\) makes mental kinematics instantaneous.',
      'يسمح مجلس الكليات باستخدام 9.8 أو 10؛ واستخدام 10 يسرّع التحقق الذهني في أسئلة الاختيار من متعدد.',
    ],
    table: [
      'Kinematic Variable & Graph Translation',
      'ترجمة متغيرات الحركة والرسوم البيانية',
      [['Graph', 'الرسم البياني'], ['Slope Gives', 'الميل يعطي'], ['Area Under Curve Gives', 'المساحة تعطي']],
      [
        [['x vs t', 'الموضع مقابل الزمن'], ['Velocity v', 'السرعة v'], ['Not physically meaningful', 'ليس لها معنى فيزيائي']],
        [['v vs t', 'السرعة مقابل الزمن'], ['Acceleration a', 'التسارع a'], ['Displacement Δx', 'الإزاحة Δx']],
        [['a vs t', 'التسارع مقابل الزمن'], ['Jerk', 'معدل تغير التسارع'], ['Change in velocity Δv', 'التغير في السرعة Δv']],
      ],
    ],
    cards: [
      ['Velocity Equation', 'معادلة السرعة', '\\(v = v_0 + at\\)', '\\(v = v_0 + at\\)'],
      ['Position Equation', 'معادلة الموضع', '\\(\\Delta x = v_0 t + \\frac{1}{2}at^2\\)', '\\(\\Delta x = v_0 t + \\frac{1}{2}at^2\\)'],
      ['Time-Independent', 'المعادلة الخالية من الزمن', '\\(v^2 = v_0^2 + 2a\\Delta x\\)', '\\(v^2 = v_0^2 + 2a\\Delta x\\)'],
      ['Horizontal Launch Range', 'مدى المقذوف الأفقي', '\\(R = v_{0x}\\sqrt{2h/g}\\)', '\\(R = v_{0x}\\sqrt{2h/g}\\)'],
      ['Relative Velocity', 'السرعة النسبية', '\\(\\vec{v}_{AC} = \\vec{v}_{AB} + \\vec{v}_{BC}\\)', '\\(\\vec{v}_{AC} = \\vec{v}_{AB} + \\vec{v}_{BC}\\)'],
    ],
    worked: [
      ['Stopping Distance Scaling', 'تناسب مسافة التوقف', 'A car moving at speed \\(v\\) brakes to rest in distance \\(d\\) with constant deceleration. What stopping distance is required at speed \\(3v\\)?', 'تتوقف سيارة سرعتها v خلال مسافة d بتباطؤ ثابت. كم تكون مسافة التوقف عند سرعة 3v؟', 'From \\(0 = v^2 - 2ad \\Rightarrow d = v^2/(2a) \\propto v^2\\). Tripling speed multiplies stopping distance by \\(3^2 = 9d\\).', 'بما أن مسافة التوقف تتناسب مع مربع السرعة فإن مضاعفة السرعة 3 مرات تضاعف المسافة 9 مرات (9d).'],
      ['Cliff Horizontal Projectile', 'مقذوف أفقي من جرف', 'A stone rolls off a 45 m cliff at \\(12\\,\\text{m/s}\\) horizontally (\\(g=10\\)). Find time of flight and horizontal landing distance.', 'تدحرج حجر أفقياً بسرعة 12 m/s من جرف ارتفاعه 45 m. أوجد زمن السقوط والمدى الأفقي.', '\\(t = \\sqrt{2(45)/10} = 3.0\\,\\text{s}\\); \\(x = v_{0x}t = 12(3.0) = 36\\,\\text{m}\\).', 'زمن السقوط 3.0 s والمدى الأفقي \\(12 \\times 3.0 = 36\\,\\text{m}\\).'],
      ['v-t Area Displacement', 'الإزاحة من مساحة v-t', 'A cart accelerates linearly from 4 m/s to 16 m/s over 5 s. Find its displacement.', 'تتسارع عربة خطياً من 4 إلى 16 m/s خلال 5 ثوانٍ. احسب إزاحتها.', 'Trapezoid area: \\(\\Delta x = \\frac{1}{2}(4 + 16)(5) = 50\\,\\text{m}\\).', 'مساحة شبه المنحرف \\(\\frac{1}{2}(4+16)(5) = 50\\,\\text{m}\\).'],
      ['River Crossing Relative Motion', 'عبور النهر بالحركة النسبية', 'A boat rows north at 4.0 m/s relative to a river flowing east at 3.0 m/s across a 120 m wide river. Find crossing time and downstream drift.', 'قارب يجدف شمالاً بسرعة 4.0 m/s عبر نهر عرضه 120 m يجري شرقاً بسرعة 3.0 m/s. أوجد زمن العبور والإزاحة شرقاً.', '\\(t = 120/4.0 = 30\\,\\text{s}\\); downstream drift \\(x = 3.0(30) = 90\\,\\text{m}\\).', 'زمن العبور 30 ثانية والإزاحة مع التيار 90 متراً.'],
    ],
    practice: [
      ['An object dropped from rest falls for 4.0 s (\\(g=10\\)). How far does it fall?', 'جسم يسقط من السكون لمدة 4.0 s. ما المسافة التي يقطعها؟', '\\(y = \\frac{1}{2}gt^2 = \\frac{1}{2}(10)(16) = 80\\,\\text{m}\\).', '\\(y = 0.5(10)(4^2) = 80\\,\\text{m}\\).', [['Use v0 = 0.', 'عوّض v0 = 0.'], ['Apply 0.5*g*t^2.', 'طبّق 0.5*g*t^2.'], ['Compute 80 m.', 'الناتج 80 m.']]],
      ['A ball is tossed straight up at 30 m/s (\\(g=10\\)). Find its maximum height.', 'قُذفت كرة رأسياً لأعلى بسرعة 30 m/s. أوجد أقصى ارتفاع.', '\\(0 = 30^2 - 2(10)h \\Rightarrow h = 900/20 = 45\\,\\text{m}\\).', '\\(h = v_0^2/(2g) = 900/20 = 45\\,\\text{m}\\).', [['Set v = 0 at apex.', 'اجعل السرعة صفراً عند القمة.'], ['Use v^2 = v0^2 - 2gh.', 'استخدم المعادلة الخالية من الزمن.'], ['Solve h = 45 m.', 'الناتج 45 m.']]],
      ['If a particle has \\(v = -6\\,\\text{m/s}\\) and \\(a = -2\\,\\text{m/s}^2\\), is it speeding up or slowing down?', 'إذا كانت \\(v = -6\\,\\text{m/s}\\) و\\(a = -2\\,\\text{m/s}^2\\) فهل يتسارع أم يتباطأ الجسم؟', 'Speeding up (in the negative direction), because velocity and acceleration point in the same direction.', 'يتسارع في الاتجاه السالب لأن السرعة والتسارع لهما نفس الإشارة.', [['Compare signs of v and a.', 'قارن إشارتي v وa.'], ['Same sign = speeding up.', 'نفس الإشارة يعني تزايد السرعة العددية.'], ['State speeding up.', 'الجسم يتسارع.']]],
      ['At the apex of a 60° projectile launched at 20 m/s, what is its speed?', 'عند قمة مقذوف أُطلق بزاوية 60° وبسرعة 20 m/s، ما سرعته؟', '\\(v_y = 0\\) and \\(v_x = 20\\cos 60^\\circ = 10\\,\\text{m/s}\\), so speed is \\(10\\,\\text{m/s}\\).', 'عند القمة تنعدم الرأسية وتبقى الأفقية \\(20\\cos 60^\\circ = 10\\,\\text{m/s}\\).', [['Set vy = 0 at apex.', 'اجعل vy = 0 عند القمة.'], ['Compute vx = v0 cos 60°.', 'احسب المركبة الأفقية.'], ['Speed equals |vx| = 10 m/s.', 'السرعة 10 m/s.']]],
      ['How does the time of flight of a horizontally launched ball change if launch speed doubles from the same table?', 'كيف يتغير زمن طيران كرة مقذوفة أفقياً من نفس الطاولة إذا ضوعفت سرعتها الأفقية؟', 'Time of flight is UNCHANGED (\\(t = \\sqrt{2h/g}\\) depends only on height), while horizontal range doubles.', 'لا يتغير زمن الطيران أبداً لأنه يعتمد على الارتفاع فقط، بينما يتضاعف المدى الأفقي.', [['Separate vertical and horizontal motion.', 'افصل الحركة الرأسية عن الأفقية.'], ['Check formula t = sqrt(2h/g).', 'تحقق من قانون زمن السقوط.'], ['Conclude t unchanged.', 'استنتج ثبات الزمن.']]],
    ],
  },
  {
    id: 'apphys1-u2',
    titleEn: 'Force & Translational Dynamics',
    titleAr: 'القوة والديناميكا الانتقالية والجاذبية',
    railEn: '2. Forces & Gravity',
    railAr: '2. القوى والجاذبية',
    unitBadge: 'Unit 2',
    weightBadge: '18–23%',
    domain: 'Unit 2 · Force and Translational Dynamics',
    introEn: 'Unit 2 (18–23% of AP Physics 1) masters free-body diagrams, Newton’s three laws, inclined planes, coupled Atwood systems, static/kinetic friction, Hooke’s Law springs, uniform circular motion, and universal gravitation.',
    introAr: 'تغطي الوحدة الثانية (18–23% من الاختبار) مخططات الجسم الحر وقوانين نيوتن والسطوح المائلة وبكرات آتوود والاحتكاك ونوابض هوك والحركة الدائرية والجاذبية الكونية.',
    def: [
      'Definition · Newton’s Second Law & Centripetal Acceleration',
      'تعريف · قانون نيوتن الثاني والتسارع المركزي',
      '\\(\\vec{a}_{\\text{sys}} = \\frac{\\sum \\vec{F}_{\\text{ext}}}{m_{\\text{sys}}}\\). Static friction satisfies \\(f_s \\le \\mu_s F_N\\); kinetic friction is \\(f_k = \\mu_k F_N\\). Circular motion requires net inward force \\(F_c = \\frac{mv^2}{r}\\).',
      'التسارع يساوي محصلة القوى الخارجية مقسوماً على الكتلة الكلية، ويتطلب المسار الدائري قوة محصلة نحو المركز \\(mv^2/r\\).',
    ],
    fig1: { type: 'plot', title: 'Orbital Speed v = sqrt(GM/r) vs Orbital Radius r', xl: [1, 8], yl: [0, 11], fns: [{ expr: '10/Math.sqrt(x)', color: '#2563eb' }], pts: [[1, 10], [4, 5]] },
    fig1Cap: ['Quadrupling orbital radius reduces circular orbital speed by half (v ∝ 1/√r), independent of satellite mass.', 'مضاعفة نصف قطر المدار 4 مرات تنصّف السرعة المدارية بصرف النظر عن كتلة القمر الصناعي.'],
    core: [
      'System-approach acceleration treats coupled blocks as one combined mass \\(m_1 + m_2\\) so internal tension cancels, then isolates one block to solve for tension \\(T\\).',
      'تتعامل طريقة النظام مع الكتل المترابطة ككتلة واحدة لإلغاء الشد الداخلي وإيجاد التسارع، ثم تعزل كتلة واحدة لحساب الشد.',
    ],
    thm: [
      'Newton’s Third Law Pair Test',
      'اختبار زوج الفعل ورد الفعل لنيوتن الثالث',
      'Action-reaction forces ALWAYS act on TWO DIFFERENT objects with equal magnitude, opposite direction, and identical force type (e.g., Earth pulls book down ↔ book pulls Earth up; normal force and gravity on the same book are NOT a 3rd-law pair).',
      'تؤثر قوتا الفعل ورد الفعل دائماً على جسمين مختلفين بمقدار متساوٍ واتجاه متعاكس ومن نفس النوع الفيزيائي.',
    ],
    exp: {
      canvasId: 'apphys1U2Canvas',
      titleEn: 'Interactive Incline & Friction Dynamics Lab',
      titleAr: 'مختبر السطح المائل والاحتكاك التفاعلي',
      ariaEn: 'Interactive inclined plane free body diagram and acceleration simulator',
      ariaAr: 'محاكي تفاعلي للسطح المائل والاحتكاك ومخطط الجسم الحر',
      capEn: 'Incline angle θ, friction μ, normal force, friction force, and net acceleration',
      capAr: 'زاوية الميل ومعامل الاحتكاك والقوة العمودية والاحتكاك والتسارع',
      controls: [
        { id: 'apphys1U2Ang', labelEn: 'Incline Angle θ (°)', labelAr: 'زاوية الميل (°)', min: 10, max: 60, value: 30, step: 5, dispId: 'apphys1U2AngVal', dispVal: '30°' },
        { id: 'apphys1U2Mu', labelEn: 'Friction Coeff μ', labelAr: 'معامل الاحتكاك μ', min: 0, max: 0.6, value: 0.2, step: 0.05, dispId: 'apphys1U2MuVal', dispVal: '0.20' },
      ],
      readouts: [
        ['apphys1U2Fn', 'Normal Force (10 kg)', 'القوة العمودية', '84.9 N'],
        ['apphys1U2Ff', 'Friction Force', 'قوة الاحتكاك', '17.0 N'],
        ['apphys1U2Acc', 'Acceleration a', 'التسارع a', '3.20 m/s²'],
      ],
      noteEn: 'Notice the block accelerates down the incline only when tan(θ) > μ_s, independent of mass m!',
      noteAr: 'لاحظ أن الكتلة تنزلق فقط عندما \\(\\tan\\theta > \\mu_s\\) باستقلالية تامة عن كتلتها!',
    },
    fig2: { type: 'bars', title: 'Apparent Weight (Normal Force) in Elevator (m=60 kg, g=10)', bars: [{ label: 'Accel Up (+2)', value: 720 }, { label: 'Const v (0)', value: 600 }, { label: 'Accel Down (-2)', value: 480 }] },
    fig2Cap: ['A scale reads normal force F_N = m(g + a_y): heavier when accelerating upward, lighter when accelerating downward.', 'يقرأ الميزان القوة العمودية التي تزداد عند التسارع لأعلى وتقل عند التسارع لأسفل.'],
    deep: [
      'On a flat road, static friction provides centripetal force (\\(v_{\\max} = \\sqrt{\\mu_s g r}\\)). At the top of a vertical loop, minimum speed to stay on track occurs when \\(F_N = 0\\) so \\(v_{\\min} = \\sqrt{gr}\\).',
      'على منعطف أفقي يوفر الاحتكاك السكوني القوة المركزية (\\(v_{\\max}=\\sqrt{\\mu_s g r}\\))، وفي أعلى حلقة رأسية \\(v_{\\min}=\\sqrt{gr}\\).',
    ],
    warn: [
      'AP FRQ Pitfall · NEVER Draw "Centripetal Force" or "Net Force" on a Free-Body Diagram',
      'خطأ شائع · لا ترسم أبداً «القوة المركزية» أو «القوة المحصلة» على مخطط الجسم الحر',
      'AP Physics 1 FBDs may ONLY show real physical interaction forces (\\(F_g, F_N, F_T, F_f, F_s\\))—never draw \\(F_c\\), \\(ma\\), or components directly on a graded FBD.',
      'مخطط الجسم الحر يُظهر القوى الفيزيائية الحقيقية فقط (الوزن، العمودية، الشد، الاحتكاك) دون رسم \\(F_c\\) أو \\(ma\\).',
    ],
    pf: [
      'Derivation · Modified Atwood Machine Acceleration',
      'اشتقاق · تسارع نظام آتوود المعدّل',
      'For block \\(m_1\\) on a frictionless table pulled by hanging \\(m_2\\), external gravity \\(m_2 g\\) accelerates total mass \\(m_1 + m_2\\), giving \\(a = \\frac{m_2 g}{m_1 + m_2}\\) and tension \\(T = m_1 a < m_2 g\\).',
      'تسحب الجاذبية \\(m_2 g\\) الكتلة الكلية \\(m_1 + m_2\\) فيكون التسارع \\(a = m_2 g/(m_1+m_2)\\) والشد أقل دائماً من \\(m_2 g\\).',
    ],
    tip: [
      'Exam Strategy · Surface Gravity Scaling',
      'استراتيجية · تناسب تسارع الجاذبية السطحي',
      'Surface gravitational field is \\(g = GM/R^2\\). A planet with \\(2M\\) and \\(2R\\) has \\(g_{\\text{new}} = 2/4\\,g = \\frac{1}{2}g\\).',
      'تسارع الجاذبية \\(g = GM/R^2\\)، فمضاعفة الكتلة ونصف القطر معاً تخفض الجاذبية إلى النصف.',
    ],
    table: [
      'Key Forces & Mathematical Models',
      'القوى الأساسية ونماذجها الرياضية',
      [['Force', 'القوة'], ['Equation', 'المعادلة'], ['Direction', 'الاتجاه']],
      [
        [['Universal Gravity', 'الجاذبية الكونية'], ['F_g = G m1 m2 / r²', 'F_g = G m1 m2 / r²'], ['Attractive along line of centers', 'تجاذب نحو المركز']],
        [['Spring (Hooke)', 'قوة النابض'], ['|F_s| = k |Δx|', '|F_s| = k |Δx|'], ['Restoring toward equilibrium', 'استرجاعية نحو الاتزان']],
        [['Static Friction', 'الاحتكاك السكوني'], ['f_s ≤ μ_s F_N', 'f_s ≤ μ_s F_N'], ['Opposes impending slip', 'يعاكس ميل الانزلاق']],
      ],
    ],
    cards: [
      ['Newton 2nd Law', 'قانون نيوتن الثاني', '\\(\\vec{a} = \\sum\\vec{F}/m\\)', '\\(\\vec{a} = \\sum\\vec{F}/m\\)'],
      ['Centripetal Accel', 'التسارع المركزي', '\\(a_c = v^2 / r\\) directed inward', '\\(a_c = v^2 / r\\) نحو المركز'],
      ['Incline Components', 'مركبات الوزن على مائل', 'Parallel: \\(mg\\sin\\theta\\); Normal: \\(mg\\cos\\theta\\)', 'موازي \\(mg\\sin\\theta\\) وعمودي \\(mg\\cos\\theta\\)'],
      ['Orbital Speed', 'السرعة المدارية', '\\(v = \\sqrt{GM/r}\\)', '\\(v = \\sqrt{GM/r}\\)'],
      ['Series vs Parallel Springs', 'توصيل النوابض', 'Parallel: \\(k_{\\text{eq}}=k_1+k_2\\); Series: \\(1/k_{\\text{eq}}=1/k_1+1/k_2\\)', 'التوازي يجمع الثوابت والتوالي يجمع المقلوب'],
    ],
    worked: [
      ['Atwood Machine Acceleration & Tension', 'تسارع وشد بكرة آتوود', 'Masses 3 kg and 5 kg hang over an ideal pulley (\\(g=10\\)). Find acceleration and string tension.', 'كتلتان 3 kg و5 kg معلقتان عبر بكرة مثالية. أوجد التسارع والشد.', '\\(a = \\frac{(5-3)(10)}{5+3} = 2.5\\,\\text{m/s}^2\\); on 3 kg block: \\(T - 30 = 3(2.5) \\Rightarrow T = 37.5\\,\\text{N}\\).', 'التسارع \\(2.5\\,\\text{m/s}^2\\) والشد \\(T = 37.5\\,\\text{N}\\).'],
      ['Banked/Flat Turn Max Speed', 'أقصى سرعة في منعطف أفقي', 'A car turns on a flat circle of radius 40 m with \\(\\mu_s = 0.40\\) (\\(g=10\\)). Find maximum safe speed.', 'سيارة تنعطف في مسار أفقي نصف قطره 40 m ومعامل احتكاكه 0.40. أوجد أقصى سرعة آمنة.', '\\(v_{\\max} = \\sqrt{\\mu_s g r} = \\sqrt{(0.40)(10)(40)} = \\sqrt{160} \\approx 12.6\\,\\text{m/s}\\).', '\\(v_{\\max} = \\sqrt{0.40 \\times 10 \\times 40} = 12.6\\,\\text{m/s}\\).'],
      ['Vertical Loop Bottom Normal Force', 'القوة العمودية أسفل حلقة رأسية', 'A 2 kg cart passes the bottom of a vertical loop (\\(r=5\\,\\text{m}\\)) at 10 m/s (\\(g=10\\)). Find \\(F_N\\).', 'عربة 2 kg تمر بأسفل حلقة رأسية نصف قطرها 5 m بسرعة 10 m/s. أوجد القوة العمودية.', '\\(F_N - mg = mv^2/r \\Rightarrow F_N = 20 + 2(100)/5 = 60\\,\\text{N}\\).', '\\(F_N = 20 + 40 = 60\\,\\text{N}\\).'],
      ['Planet Surface Field Ratio', 'نسبة جاذبية كوكب جديد', 'Planet X has 3× Earth’s mass and 2× Earth’s radius. Express \\(g_X\\) in terms of \\(g_E\\).', 'كوكب كتلته 3 أضعاف الأرض ونصف قطره ضعف الأرض. احسب جاذبيته.', '\\(g_X = G(3M)/(2R)^2 = \\frac{3}{4}g_E = 0.75\\,g_E\\).', '\\(g_X = 3/4\\,g_E = 0.75\\,g_E\\).'],
    ],
    practice: [
      ['A 4 kg block slides down a frictionless 30° incline (\\(g=10\\)). Find its acceleration.', 'تنزلق كتلة 4 kg على سطح مائل أملس بزاوية 30°. أوجد تسارعها.', '\\(a = g\\sin 30^\\circ = 10(0.5) = 5.0\\,\\text{m/s}^2\\).', '\\(a = 10\\sin 30^\\circ = 5.0\\,\\text{m/s}^2\\).', [['Resolve gravity parallel to incline.', 'حلّل الوزن موازياً للمائل.'], ['Divide mg sin30 by m.', 'اقسم على m.'], ['Compute 5.0 m/s^2.', 'الناتج 5.0 m/s^2.']]],
      ['A 50 N horizontal pull moves a 10 kg box at constant velocity across a floor. Find \\(\\mu_k\\) (\\(g=10\\)).', 'سحب أفقي 50 N يحرك صندوقاً 10 kg بسرعة ثابتة. أوجد \\(\\mu_k\\).', 'Constant velocity → \\(f_k = 50\\,\\text{N}\\), \\(F_N = 100\\,\\text{N} \\Rightarrow \\mu_k = 50/100 = 0.50\\).', 'بما أن السرعة ثابتة فإن \\(f_k = 50\\,\\text{N}\\) ومنه \\(\\mu_k = 0.50\\).', [['Set a = 0.', 'اجعل التسارع صفراً.'], ['Equate fk = 50 N.', 'ساوِ الاحتكاك بـ 50 N.'], ['Divide by FN = 100 N.', 'اقسم على القوة العمودية 100 N.']]],
      ['If distance between two stars triples, by what factor does gravitational force change?', 'إذا تضاعفت المسافة بين نجمين 3 مرات فبأي عامل تتغير قوة الجاذبية؟', 'By inverse-square law \\(1/r^2\\), force becomes \\(1/9\\) of its original value.', 'وفق قانون التربيع العكسي تقل القوة إلى \\(1/9\\).', [['Recall F ∝ 1/r^2.', 'تذكر التربيع العكسي.'], ['Square factor 3 -> 9.', 'ربع العامل 3 ليصبح 9.'], ['Conclude 1/9.', 'الناتج 1/9.']]],
      ['Two identical springs of constant \\(k = 200\\,\\text{N/m}\\) are connected in series. Find \\(k_{\\text{eq}}\\).', 'نابضان متماثلان ثابت كل منهما 200 N/m موصولان على التوالي. أوجد الثابت المكافئ.', '\\(1/k_{\\text{eq}} = 1/200 + 1/200 = 1/100 \\Rightarrow k_{\\text{eq}} = 100\\,\\text{N/m}\\).', 'على التوالي ينخفض الثابت للنصف فيصبح \\(100\\,\\text{N/m}\\).', [['Use series spring formula.', 'استخدم قانون التوالي للنوابض.'], ['Sum reciprocals.', 'اجمع المقلوبين.'], ['Invert to get 100 N/m.', 'اقلب لتحصل على 100 N/m.']]],
      ['Why is the string tension in a vertical conical pendulum greater than \\(mg\\)?', 'لماذا يكون الشد في خيط بندول مخروطي أكبر من الوزن mg؟', 'The vertical component \\(T\\cos\\theta = mg\\) balances weight while the horizontal component \\(T\\sin\\theta = mv^2/r\\) provides centripetal acceleration, so \\(T = mg/\\cos\\theta > mg\\).', 'لأن المركبة الرأسية وحدها تعادل الوزن \\(T\\cos\\theta = mg\\) فتكون \\(T > mg\\).', [['Write vertical equilibrium T cosθ = mg.', 'اكتب الاتزان الرأسي.'], ['Note cosθ < 1.', 'لاحظ أن cosθ < 1.'], ['Conclude T > mg.', 'استنتج T > mg.']]],
    ],
  },
  {
    id: 'apphys1-u3',
    titleEn: 'Work, Energy & Power',
    titleAr: 'الشغل والطاقة والقدرة الميكانيكية',
    railEn: '3. Work & Energy',
    railAr: '3. الشغل والطاقة',
    unitBadge: 'Unit 3',
    weightBadge: '18–23%',
    domain: 'Unit 3 · Work, Energy, and Power',
    introEn: 'Unit 3 (18–23% of AP Physics 1) develops energy-bar-chart reasoning, open vs closed system boundaries, work-energy theorem, spring/gravitational potential energy, dissipation by friction, and instantaneous power.',
    introAr: 'تطور الوحدة الثالثة (18–23% من الاختبار) تحليل مخططات الطاقة وتحديد حدود النظام المفتوح والمغلق ومبرهنة الشغل-الطاقة وطاقة الوضع المرونية والجاذبية وتبدد الطاقة بالاحتكاك والقدرة.',
    def: [
      'Definition · Work, Mechanical Energy & Power',
      'تعريف · الشغل والطاقة الميكانيكية والقدرة',
      'Constant-force work is \\(W = F_{\\parallel}d = Fd\\cos\\theta\\) (area under \\(F(x)\\) graph for variable force). Mechanical forms: \\(K = \\frac{1}{2}mv^2\\), \\(U_g = mgy\\) (or \\(-GMm/r\\)), \\(U_s = \\frac{1}{2}kx^2\\). Power: \\(P = \\frac{\\Delta E}{\\Delta t} = F_{\\parallel}v\\).',
      'الشغل \\(W = Fd\\cos\\theta\\) (والمساحة تحت منحنى القوة-الموضع للقوة المتغيرة)، والقدرة \\(P = \\Delta E/\\Delta t = F_{\\parallel}v\\).',
    ],
    fig1: { type: 'plot', title: 'Spring Force F(x) = kx: Triangular Area = (1/2)kx²', xl: [0, 0.5], yl: [0, 120], fns: [{ expr: '200*x', color: '#2563eb' }], pts: [[0.4, 80]] },
    fig1Cap: ['Area under the linear Hooke-law graph F = kx equals elastic potential energy stored in the spring, Us = (1/2)kx².', 'المساحة المثلثية تحت منحنى هوك تساوي طاقة الوضع المرونية المختزنة في النابض.'],
    core: [
      'System choice determines whether a force does EXTERNAL work or transfers INTERNAL potential energy: gravity does external work on a block-only system, whereas \\(U_g\\) belongs inside a block-Earth system.',
      'تحديد النظام يقرر ما إذا كانت القوة تبذل شغلاً خارجياً أم تمثل طاقة وضع داخلية؛ فطاقة الوضع الجاذبية توجد فقط إذا كانت الأرض داخل النظام.',
    ],
    thm: [
      'Work-Kinetic Energy Theorem',
      'مبرهنة الشغل والطاقة الحركية',
      'The net work done by ALL forces acting on a single rigid object ALWAYS equals its change in translational kinetic energy: \\(W_{\\text{net}} = \\Delta K = \\frac{1}{2}mv_f^2 - \\frac{1}{2}mv_i^2\\).',
      'الشغل المحصل لجميع القوى المؤثرة على جسم يساوي دائماً التغير في طاقته الحركية الانتقالية \\(\\Delta K\\).',
    ],
    exp: {
      canvasId: 'apphys1U3Canvas',
      titleEn: 'Interactive Roller-Coaster Energy Conservation Lab',
      titleAr: 'مختبر حفظ الطاقة الميكانيكية التفاعلي',
      ariaEn: 'Interactive mechanical energy conservation kinetic potential and thermal bar chart lab',
      ariaAr: 'مختبر تفاعلي لحفظ الطاقة الحركية وطاقة الوضع والاحتكاك',
      capEn: 'Initial height h, friction μ, kinetic energy, thermal loss, and bottom speed',
      capAr: 'الارتفاع الابتدائي ومعامل الاحتكاك والطاقة الحركية والفقد الحراري والسرعة',
      controls: [
        { id: 'apphys1U3H', labelEn: 'Start Height h (m)', labelAr: 'ارتفاع البداية h (m)', min: 2, max: 20, value: 10, step: 1, dispId: 'apphys1U3HVal', dispVal: '10 m' },
        { id: 'apphys1U3Loss', labelEn: 'Thermal Loss (%)', labelAr: 'الفقد الحراري (%)', min: 0, max: 50, value: 10, step: 5, dispId: 'apphys1U3LossVal', dispVal: '10%' },
      ],
      readouts: [
        ['apphys1U3E0', 'Initial Ug (2 kg)', 'طاقة الوضع الابتدائية', '196 J'],
        ['apphys1U3Kf', 'Bottom KE', 'الطاقة الحركية أسفل', '176 J'],
        ['apphys1U3Vf', 'Bottom Speed', 'السرعة عند القاع', '13.3 m/s'],
      ],
      noteEn: 'At 0% thermal loss, bottom speed √(2gh) is completely independent of ramp shape and object mass.',
      noteAr: 'عند انعدام الفقد الحراري تعتمد السرعة عند القاع \\(\\sqrt{2gh}\\) على الارتفاع فقط بصرف النظر عن الكتلة أو شكل المسار.',
    },
    fig2: { type: 'bars', title: 'Energy Partition of Falling Block + Spring System (J)', bars: [{ label: 'Initial Ug', value: 100 }, { label: 'Mid KE', value: 60 }, { label: 'Max Us', value: 85 }, { label: 'Thermal', value: 15 }] },
    fig2Cap: ['Total system energy stays strictly conserved: Ug + K + Us + ΔE_th = constant for a closed system.', 'يبقى مجموع طاقات النظام المغلق ثابتاً تماماً بما في ذلك الطاقة الحرارية الناتجة عن الاحتكاك.'],
    deep: [
      'A force perpendicular to instantaneous velocity (such as normal force on a fixed track or centripetal tension in circular motion) ALWAYS does ZERO work (\\(\\cos 90^\\circ = 0\\)).',
      'القوة العمودية على اتجاه السرعة اللحظية تبذل دائماً شغلاً يساوي صفراً.',
    ],
    warn: [
      'AP FRQ Pitfall · Single Object Cannot Store Potential Energy Alone',
      'خطأ شائع · جسم مفرد لا يمتلك طاقة وضع بمفرده',
      'Never write "the block has gravitational potential energy" if the prompt defines the system as ONLY the block—potential energy is a property of a multi-object interacting system (block + Earth or block + spring).',
      'لا تنسب طاقة الوضع الجاذبية للكتلة وحدها إذا عُرّف النظام بأنه الكتلة فقط؛ بل للنظام المشترك (الكتلة + الأرض).',
    ],
    pf: [
      'Spring Launch Compression Scaling',
      'تناسب انضغاط النابض مع ارتفاع القذف',
      'Equating \\(\\frac{1}{2}kx^2 = mgh\\) gives \\(h = \\frac{kx^2}{2mg}\\): doubling spring compression \\(x\\) quadruples maximum launch height \\(h\\).',
      'من تساوي \\(\\frac{1}{2}kx^2 = mgh\\) نجد أن مضاعفة انضغاط النابض تضاعف أقصى ارتفاع 4 مرات.',
    ],
    tip: [
      'Exam Strategy · Energy Beats Kinematics on Curved Tracks',
      'استراتيجية · الطاقة أسرع من الكينماتيكا على المسارات المنحنية',
      'Whenever acceleration varies (curved ramps, pendulums, nonlinear springs), kinematics fails—immediately invoke conservation of energy!',
      'عندما يتغير التسارع على مسار منحنٍ أو نابض، تخلَّ عن معادلات التسارع الثابت واستخدم حفظ الطاقة فوراً!',
    ],
    table: [
      'System Choice & Energy Accounting',
      'اختيار النظام والمحاسبة الطاقية',
      [['System Definition', 'تعريف النظام'], ['Internal Energies', 'الطاقات الداخلية'], ['External Work Agents', 'القوى الخارجية']],
      [
        [['Block only', 'الكتلة فقط'], ['K only', 'K فقط'], ['Gravity, spring, friction, pull', 'الجاذبية والنابض والاحتكاك']],
        [['Block + Earth', 'الكتلة + الأرض'], ['K + Ug', 'K + Ug'], ['Spring, friction, pull', 'النابض والاحتكاك']],
        [['Block + Earth + Spring + Surface', 'النظام الكامل'], ['K + Ug + Us + Eth', 'كل الطاقات'], ['None (W_ext = 0)', 'لا يوجد (نظام مغلق)']],
      ],
    ],
    cards: [
      ['Work Formula', 'قانون الشغل', '\\(W = Fd\\cos\\theta\\) (area under F–x)', '\\(W = Fd\\cos\\theta\\)'],
      ['Kinetic Energy', 'الطاقة الحركية', '\\(K = \\frac{1}{2}mv^2\\)', '\\(K = \\frac{1}{2}mv^2\\)'],
      ['Spring Energy', 'طاقة الوضع المرونية', '\\(U_s = \\frac{1}{2}kx^2\\)', '\\(U_s = \\frac{1}{2}kx^2\\)'],
      ['Universal Grav U_g', 'طاقة الوضع الكونية', '\\(U_g = -GMm/r\\)', '\\(U_g = -GMm/r\\)'],
      ['Instantaneous Power', 'القدرة اللحظية', '\\(P = dE/dt = Fv\\cos\\theta\\)', '\\(P = Fv\\cos\\theta\\)'],
    ],
    worked: [
      ['Spring Launcher Speed', 'سرعة إطلاق النابض', 'A spring (\\(k = 400\\,\\text{N/m}\\)) compressed 0.20 m launches a 0.50 kg cart horizontally without friction. Find launch speed.', 'نابض ثابته 400 N/m مضغوط 0.20 m يطلق عربة 0.50 kg أفقياً بلا احتكاك. أوجد السرعة.', '\\(\\frac{1}{2}(400)(0.04) = 8.0\\,\\text{J} = \\frac{1}{2}(0.50)v^2 \\Rightarrow v = \\sqrt{32} = 5.66\\,\\text{m/s}\\).', 'طاقة النابض 8.0 J ومنها السرعة \\(v = \\sqrt{32} = 5.66\\,\\text{m/s}\\).'],
      ['Ramp With Friction Stopping Distance', 'مسافة التوقف بالاحتكاك بعد منحدر', 'A 2 kg block slides down a frictionless 5 m ramp (\\(g=10\\)) onto a rough floor (\\(\\mu_k = 0.25\\)). How far does it slide on the floor?', 'تنزلق كتلة 2 kg من ارتفاع 5 m بلا احتكاك إلى أرضية خشنة (\\(\\mu_k = 0.25\\)). ما مسافة توقفها؟', '\\(mgh = \\mu_k mg d \\Rightarrow d = h/\\mu_k = 5/0.25 = 20\\,\\text{m}\\) (independent of mass!).', '\\(d = h/\\mu_k = 5/0.25 = 20\\,\\text{m}\\) باستقلالية عن الكتلة.'],
      ['Constant-Speed Climbing Power', 'قدرة صعود بسرعة ثابتة', 'A 1200 kg car drives up a hill at constant 15 m/s against 2000 N total resistive + gravity parallel force. Find engine power.', 'سيارة تصعد تلاً بسرعة ثابتة 15 m/s ضد قوة مقاومة وجاذبية 2000 N. احسب القدرة.', '\\(P = Fv = (2000\\,\\text{N})(15\\,\\text{m/s}) = 30{,}000\\,\\text{W} = 30\\,\\text{kW}\\).', '\\(P = 2000 \\times 15 = 30\\,\\text{kW}\\).'],
      ['Pendulum Speed at Lowest Point', 'سرعة البندول عند أدنى نقطة', 'A pendulum bob is released from height 0.80 m above its lowest point (\\(g=10\\)). Find its speed at the bottom.', 'أُطلقت كرة بندول من ارتفاع 0.80 m فوق أدنى نقطة. أوجد سرعتها عند القاع.', '\\(v = \\sqrt{2gh} = \\sqrt{2(10)(0.80)} = 4.0\\,\\text{m/s}\\).', '\\(v = \\sqrt{2(10)(0.80)} = 4.0\\,\\text{m/s}\\).'],
    ],
    practice: [
      ['How much work does gravity do on a satellite completing one circular orbit?', 'ما الشغل الذي تبذله الجاذبية على قمر صناعي في مدار دائري؟', 'Zero—gravitational force is always perpendicular to the tangential displacement of a circular orbit.', 'صفر لأن قوة الجاذبية عمودية دائماً على الإزاحة المماسية.', [['Check angle between Fg and v.', 'تحقق من الزاوية بين القوة والسرعة.'], ['Recall cos 90° = 0.', 'تذكر cos 90° = 0.'], ['State W = 0.', 'الشغل صفر.']]],
      ['A net work of 75 J accelerates a 6 kg sled from rest. Find its final speed.', 'شغل محصل 75 J يسرّع زلاجة 6 kg من السكون. أوجد سرعتها النهائية.', '\\(75 = \\frac{1}{2}(6)v^2 \\Rightarrow v^2 = 25 \\Rightarrow v = 5.0\\,\\text{m/s}\\).', '\\(3v^2 = 75\\) ومنه \\(v = 5.0\\,\\text{m/s}\\).', [['Apply Wnet = ΔK.', 'طبّق مبرهنة الشغل والطاقة.'], ['Solve 3v^2 = 75.', 'حل 3v^2 = 75.'], ['Take square root -> 5 m/s.', 'الناتج 5 m/s.']]],
      ['A 500 W motor lifts a 25 kg load vertically at constant speed (\\(g=10\\)). Find lift speed.', 'محرك قدرته 500 W يرفع كتلة 25 kg رأسياً بسرعة ثابتة. أوجد سرعة الرفع.', '\\(P = mgv \\Rightarrow 500 = 250v \\Rightarrow v = 2.0\\,\\text{m/s}\\).', '\\(v = 500/250 = 2.0\\,\\text{m/s}\\).', [['Find required lifting force mg = 250 N.', 'احسب الوزن 250 N.'], ['Use P = Fv.', 'استخدم P = Fv.'], ['Divide 500 by 250.', 'الناتج 2.0 m/s.']]],
      ['If kinetic energy of an object quadruples, by what factor does its speed change?', 'إذا تضاعفت الطاقة الحركية لجسم 4 مرات فبأي عامل تتغير سرعته؟', 'Since \\(K \\propto v^2\\), speed doubles (\\(\\sqrt{4} = 2\\)).', 'بما أن الطاقة الحركية تتناسب مع مربع السرعة تتضاعف السرعة مرتين.', [['Write K = (1/2)mv^2.', 'اكتب قانون الطاقة الحركية.'], ['Take square root of 4.', 'خذ الجذر التربيعي لـ 4.'], ['Speed doubles.', 'تتضاعف السرعة.']]],
      ['A spring stores 12 J when stretched 0.20 m. How much energy does it store when stretched 0.40 m?', 'يخزن نابض 12 J عند استطالته 0.20 m. كم يخزن عند استطالته 0.40 m؟', 'Doubling stretch multiplies \\(U_s = \\frac{1}{2}kx^2\\) by 4 → \\(48\\,\\text{J}\\).', 'مضاعفة الاستطالة تضاعف الطاقة المرونية 4 مرات فتصبح 48 J.', [['Recall Us ∝ x^2.', 'تذكر التناسب مع مربع الاستطالة.'], ['Square factor 2 -> 4.', 'مربع 2 يساوي 4.'], ['Multiply 12 × 4 = 48 J.', 'الناتج 48 J.']]],
    ],
  },
  {
    id: 'apphys1-u4',
    titleEn: 'Linear Momentum & Collisions',
    titleAr: 'الزخم الخطي والدفع والتصادمات',
    railEn: '4. Momentum',
    railAr: '4. الزخم الخطي',
    unitBadge: 'Unit 4',
    weightBadge: '10–15%',
    domain: 'Unit 4 · Linear Momentum',
    introEn: 'Unit 4 treats vector momentum \\(\\vec{p} = m\\vec{v}\\), the impulse-momentum theorem (area under \\(F(t)\\)), elastic vs inelastic collisions, ballistic pendulums, explosions, and center-of-mass velocity conservation.',
    introAr: 'تتناول الوحدة الرابعة الزخم الخطي المتجه ومبرهنة الدفع والزخم (المساحة تحت منحنى القوة والزمن) والتصادمات المرنة وغير المرنة والبندول القذفي وحفظ سرعة مركز الكتلة.',
    def: [
      'Definition · Impulse-Momentum Theorem & Conservation',
      'تعريف · مبرهنة الدفع والزخم وحفظ الزخم',
      'Impulse \\(\\vec{J} = \\vec{F}_{\\text{avg}}\\Delta t = \\Delta \\vec{p}\\) equals the signed area under an \\(F\\)-vs-\\(t\\) graph. When net external impulse is zero, total momentum \\(\\sum m_i \\vec{v}_i\\) and center-of-mass velocity \\(\\vec{v}_{\\text{cm}}\\) are strictly conserved.',
      'الدفع يساوي المساحة تحت منحنى القوة والزمن ويساوي التغير في الزخم، ويُحفظ الزخم الكلي وسرعة مركز الكتلة عند انعدام الدفع الخارجي.',
    ],
    fig1: { type: 'plot', title: 'Collision Force Pulse F(t): Area = Impulse J = Δp', xl: [0, 6], yl: [0, 120], fns: [{ expr: 'x>=1 && x<=5 ? 100*(1 - Math.abs(x-3)/2) : 0', color: '#dc2626' }], pts: [[3, 100]] },
    fig1Cap: ['Triangular force pulse of peak 100 N lasting 4 ms delivers impulse J = (1/2)(0.004 s)(100 N) = 0.20 N·s.', 'تعطي النبضة المثلثية دفعاً يساوي نصف القاعدة في الارتفاع ويكافئ التغير في الزخم.'],
    core: [
      'Momentum is conserved in ALL isolated collisions (elastic, inelastic, perfectly inelastic), whereas kinetic energy is conserved ONLY in elastic collisions (where relative speed of approach equals relative speed of separation).',
      'الزخم محفوظ في جميع التصادمات المعزولة، أما الطاقة الحركية فمحفوظة فقط في التصادمات المرنة تماماً.',
    ],
    thm: [
      'Theorem · Center-of-Mass Motion During Internal Interactions',
      'مبرهنة · حركة مركز الكتلة أثناء التفاعلات الداخلية',
      'Internal collision or explosion forces ALWAYS occur in Newton-3rd-law pairs summing to zero, so \\(\\vec{v}_{\\text{cm}} = \\frac{\\sum m_i \\vec{v}_i}{\\sum m_i}\\) remains completely unchanged before, during, and after the event.',
      'القوى الداخلية متبادلة ومجموعها صفر، لذا تبقى سرعة مركز الكتلة ثابتة تماماً قبل وأثناء وبعد التصادم أو الانفجار.',
    ],
    exp: {
      canvasId: 'apphys1U4Canvas',
      titleEn: 'Interactive 1D Elastic & Inelastic Collision Lab',
      titleAr: 'مختبر التصادمات المرنة وغير المرنة التفاعلي',
      ariaEn: 'Interactive 1D momentum conservation elastic and perfectly inelastic collision simulator',
      ariaAr: 'محاكي تفاعلي لحفظ الزخم والتصادمات المرنة وعديمة المرونة',
      capEn: 'Cart masses, initial velocities, restitution, final velocities, and KE retained',
      capAr: 'كتل العربات والسرعات الابتدائية والنهائية ونسبة الطاقة الحركية المحفوظة',
      controls: [
        { id: 'apphys1U4M1', labelEn: 'Mass m1 (kg)', labelAr: 'الكتلة m1 (kg)', min: 1, max: 6, value: 2, step: 1, dispId: 'apphys1U4M1Val', dispVal: '2 kg' },
        { id: 'apphys1U4M2', labelEn: 'Mass m2 (kg)', labelAr: 'الكتلة m2 (kg)', min: 1, max: 6, value: 4, step: 1, dispId: 'apphys1U4M2Val', dispVal: '4 kg' },
        { id: 'apphys1U4El', labelEn: 'Elastic (1) / Sticky (0)', labelAr: 'مرن (1) / ملتحم (0)', min: 0, max: 1, value: 0, step: 1, dispId: 'apphys1U4ElVal', dispVal: 'Sticky (Inelastic)' },
      ],
      readouts: [
        ['apphys1U4Vcm', 'v_cm (Conserved)', 'سرعة مركز الكتلة', '2.00 m/s'],
        ['apphys1U4Vf', 'Final v1 / v2', 'السرعتان النهائيتان', '2.0 / 2.0 m/s'],
        ['apphys1U4Ke', 'KE Retained (%)', 'الطاقة المحفوظة (%)', '33.3%'],
      ],
      noteEn: 'Toggle elastic vs sticky to observe that total momentum and v_cm stay identical even when 67% of KE converts to heat!',
      noteAr: 'بدّل بين المرن والملتحم لملاحظة ثبات الزخم وسرعة مركز الكتلة حتى عند تحول معظم الطاقة الحركية لحرارة.',
    },
    fig2: { type: 'bars', title: 'Bouncing Rubber Ball vs Clay Ball Impulse on Wall', bars: [{ label: 'Clay (stops)', value: 10 }, { label: 'Rubber (rebounds)', value: 18 }] },
    fig2Cap: ['Rebounding reverses velocity direction, giving Δp = m(v_f - v_i) nearly twice as large as sticking.', 'ارتداد الكرة يعكس اتجاه السرعة مما يضاعف الدفع تقريباً مقارنة بالالتصاق.'],
    deep: [
      'Airbags and crumple zones do NOT change total impulse \\(\\Delta p\\) during a crash; they increase collision duration \\(\\Delta t\\) to dramatically reduce average impact force \\(F_{\\text{avg}} = \\Delta p / \\Delta t\\).',
      'لا تغيّر الوسائد الهوائية الدفع الكلي، بل تطيل زمن التصادم \\(\\Delta t\\) لخفض متوسط قوة الصدمة بقوة.',
    ],
    warn: [
      'AP FRQ Pitfall · Forgetting Signs in Vector Momentum & Ballistic Pendulum Steps',
      'خطأ شائع · نسيان الإشارات المتجهة وخلط مرحلتي البندول القذفي',
      'In a ballistic pendulum, NEVER equate initial bullet KE to final potential energy! Step 1 (impact) conserves ONLY momentum; Step 2 (swing up) conserves mechanical energy.',
      'في البندول القذفي لا تساوِ الطاقة الحركية الابتدائية بطاقة الوضع أبداً؛ المرحلة الأولى تحفظ الزخم فقط والثانية تحفظ الطاقة.',
    ],
    pf: [
      'Proof · Fractional KE Retained in Sticky Hit on Stationary Target',
      'برهان · نسبة الطاقة الحركية المحفوظة عند الالتحام بهدف ساكن',
      '\\(v_f = \\frac{m_1}{m_1+m_2}v_0 \\Rightarrow \\frac{K_f}{K_i} = \\frac{\\frac{1}{2}(m_1+m_2)v_f^2}{\\frac{1}{2}m_1 v_0^2} = \\frac{m_1}{m_1 + m_2}\\).',
      'النسبة المحفوظة من الطاقة الحركية تساوي \\(\\frac{m_1}{m_1 + m_2}\\) وتُفقد البقية كحرارة وتشوه.',
    ],
    tip: [
      'Exam Strategy · Equal-Mass 1D Elastic Collision',
      'استراتيجية · التصادم المرن لكتلتين متساويتين',
      'When two identical masses collide elastically in 1D, they simply SWAP velocities (moving ball stops, stationary ball moves away at \\(v_0\\)).',
      'عند تصادم كتلتين متساويتين تصادماً مرناً في بعد واحد تتبادلان سرعتيهما تماماً.',
    ],
    table: [
      'Collision Types Comparison',
      'مقارنة أنواع التصادمات',
      [['Type', 'النوع'], ['Momentum Conserved?', 'الزخم محفوظ؟'], ['KE Conserved?', 'الطاقة الحركية محفوظة؟']],
      [
        [['Elastic', 'مرن تماماً'], ['Yes (isolated)', 'نعم'], ['Yes (Kf = Ki)', 'نعم']],
        [['Inelastic', 'غير مرن'], ['Yes (isolated)', 'نعم'], ['No (Kf < Ki)', 'لا']],
        [['Perfectly Inelastic (Sticky)', 'عديم المرونة (ملتحم)'], ['Yes (isolated)', 'نعم'], ['Max KE lost for given p', 'أقصى فقد للطاقة']],
        [['Explosion / Recoil', 'انفجار / ارتداد'], ['Yes (isolated)', 'نعم'], ['No (Kf > Ki from internal E)', 'تزداد من طاقة داخلية']],
      ],
    ],
    cards: [
      ['Linear Momentum', 'الزخم الخطي', '\\(\\vec{p} = m\\vec{v}\\) (kg·m/s)', '\\(\\vec{p} = m\\vec{v}\\)'],
      ['Impulse Theorem', 'مبرهنة الدفع', '\\(\\vec{J} = \\vec{F}_{\\text{avg}}\\Delta t = \\Delta\\vec{p}\\)', '\\(\\vec{J} = \\vec{F}\\Delta t = \\Delta\\vec{p}\\)'],
      ['Center of Mass Vel', 'سرعة مركز الكتلة', '\\(v_{\\text{cm}} = (m_1 v_1 + m_2 v_2)/(m_1 + m_2)\\)', '\\(v_{\\text{cm}} = \\sum mv / \\sum m\\)'],
      ['2D Conservation', 'حفظ الزخم في بعدين', 'Conserve \\(p_x\\) and \\(p_y\\) independently', 'يُحفظ الزخم أفقياً ورأسياً بشكل مستقل'],
      ['KE–Momentum Link', 'الطاقة والزخم', '\\(K = p^2 / (2m)\\)', '\\(K = p^2 / (2m)\\)'],
    ],
    worked: [
      ['Rebound Wall Impulse', 'دفع ارتداد كرة عن جدار', 'A 0.40 kg ball strikes a wall at \\(+15\\,\\text{m/s}\\) and rebounds at \\(-10\\,\\text{m/s}\\) in 0.020 s. Find impulse and average wall force.', 'كرة 0.40 kg تصطدم بجدار بسرعة +15 وترتد بسرعة -10 m/s خلال 0.020 s. أوجد الدفع ومتوسط القوة.', '\\(J = 0.40(-10 - 15) = -10.0\\,\\text{N}\\cdot\\text{s}\\); \\(F_{\\text{avg}} = -10.0 / 0.020 = -500\\,\\text{N}\\).', 'الدفع \\(-10.0\\,\\text{N}\\cdot\\text{s}\\) ومتوسط القوة 500 N عكس الاتجاه.'],
      ['Ballistic Pendulum Height', 'ارتفاع البندول القذفي', 'A 0.020 kg dart at 100 m/s embeds in a hanging 0.98 kg block (\\(g=10\\)). Find maximum swing height.', 'سهم 0.020 kg بسرعة 100 m/s ينغرز في كتلة 0.98 kg. أوجد أقصى ارتفاع.', 'Step 1: \\(v_f = (0.02\\times 100)/1.00 = 2.0\\,\\text{m/s}\\). Step 2: \\(h = v_f^2/(2g) = 4/20 = 0.20\\,\\text{m}\\).', 'سرعة الالتحام 2.0 m/s ثم من حفظ الطاقة يكون الارتفاع 0.20 m.'],
      ['Spring Recoil Explosion', 'ارتداد عربتين بنابض', 'A compressed spring pushes apart a 2 kg cart and a 6 kg cart from rest. If the 2 kg cart moves at +6 m/s, find the 6 kg cart velocity.', 'يدفع نابض عربتين 2 kg و6 kg من السكون فتتحرك الأولى بسرعة +6 m/s. أوجد سرعة الثانية.', '\\(0 = 2(6) + 6v_2 \\Rightarrow v_2 = -2.0\\,\\text{m/s}\\).', '\\(v_2 = -12/6 = -2.0\\,\\text{m/s}\\).'],
      ['2D Perpendicular Collision', 'تصادم متعامد في بعدين', 'A 2 kg puck moving east at 4 m/s sticks to a 2 kg puck moving north at 3 m/s. Find combined speed.', 'قرصان متساويان 2 kg يتحركان شرقاً 4 m/s وشمالاً 3 m/s ويلتحمان. أوجد السرعة النهائية.', '\\(p_x = 8, p_y = 6 \\Rightarrow p_{\\text{tot}} = 10\\,\\text{kg}\\cdot\\text{m/s} \\Rightarrow v_f = 10/4 = 2.5\\,\\text{m/s}\\).', 'الزخم المحصل 10 وبقسمته على 4 kg تكون السرعة 2.5 m/s.'],
    ],
    practice: [
      ['A 3 kg cart at 4 m/s collides and sticks to a stationary 1 kg cart. Find final velocity.', 'تصطدم عربة 3 kg بسرعة 4 m/s بعربة ساكنة 1 kg وتلتحمان. أوجد السرعة النهائية.', '\\(v_f = (3\\times 4)/(3+1) = 3.0\\,\\text{m/s}\\).', '\\(v_f = 12/4 = 3.0\\,\\text{m/s}\\).', [['Find total momentum 12.', 'احسب الزخم الكلي 12.'], ['Divide by total mass 4.', 'اقسم على الكتلة الكلية 4.'], ['Result 3.0 m/s.', 'الناتج 3.0 m/s.']]],
      ['Compare the impulse magnitudes on two colliding cars of mass 1000 kg and 3000 kg.', 'قارن مقدار الدفع على سيارتين متصادمتين كتلتاهما 1000 و3000 kg.', 'Equal in magnitude and opposite in direction by Newton’s Third Law (equal force magnitude for identical contact time \\(\\Delta t\\)).', 'متساويان في المقدار ومتعاكسان في الاتجاه حسب قانون نيوتن الثالث.', [['Apply Newton 3rd Law to impact force.', 'طبّق نيوتن الثالث على القوة.'], ['Note identical Δt.', 'لاحظ تساوي زمن التلامس.'], ['Conclude equal impulse magnitude.', 'استنتج تساوي مقدار الدفع.']]],
      ['A 20 N constant force acts on a 4 kg block for 3 s. Find change in momentum.', 'تؤثر قوة ثابتة 20 N على كتلة 4 kg لمدة 3 s. أوجد تغير الزخم.', '\\(\\Delta p = F\\Delta t = 20(3) = 60\\,\\text{kg}\\cdot\\text{m/s}\\).', '\\(\\Delta p = 20 \\times 3 = 60\\,\\text{kg}\\cdot\\text{m/s}\\).', [['Use J = F*Δt.', 'استخدم J = FΔt.'], ['Multiply 20 × 3.', 'اضرب 20 × 3.'], ['Mass 4 kg is unneeded for Δp.', 'الكتلة غير مطلوبة لـ Δp.']]],
      ['In a recoil spring release of masses \\(m\\) and \\(3m\\), which cart gets more kinetic energy?', 'عند ارتداد كتلتين m و3m بنابض أيهما تحصل على طاقة حركية أكبر؟', 'The lighter mass \\(m\\) gets 3× more kinetic energy because both share equal momentum magnitude \\(p\\) and \\(K = p^2/(2m)\\).', 'الكتلة الأخف m تحصل على طاقة حركية أكبر بثلاث مرات لأن \\(K = p^2/(2m)\\).', [['Both get equal |p|.', 'كلاهما يكتسب نفس مقدار الزخم.'], ['Apply K = p^2/(2m).', 'طبّق K = p^2/(2m).'], ['Smaller m -> larger K.', 'الأخف يأخذ طاقة أكبر.']]],
      ['A projectile explodes mid-air into two fragments. What happens to the trajectory of its center of mass before landing?', 'انفجر مقذوف في الهواء إلى شظيتين. ما مصير مسار مركز كتلته؟', 'It continues along the exact same parabolic path because the explosion forces are purely internal.', 'يواصل مركز الكتلة نفس المسار المكافئ تماماً لأن قوى الانفجار داخلية.', [['Identify explosion as internal force.', 'حدد أن الانفجار قوة داخلية.'], ['Recall only external gravity acts on COM.', 'تذكر أن الجاذبية فقط قوة خارجية.'], ['Conclude identical parabola.', 'يستمر في نفس المسار.']]],
    ],
  },
  {
    id: 'apphys1-u5',
    titleEn: 'Torque & Rotational Dynamics',
    titleAr: 'العزم والديناميكا الدورانية والاتزان السكوني',
    railEn: '5. Torque & Rotation',
    railAr: '5. العزم والدوران',
    unitBadge: 'Unit 5',
    weightBadge: '10–15%',
    domain: 'Unit 5 · Torque and Rotational Dynamics',
    introEn: 'Unit 5 maps linear kinematics and Newton’s laws onto rigid-body rotation: angular kinematics (\\(\\theta, \\omega, \\alpha\\)), torque \\(\\tau = r_{\\perp}F\\), moment of inertia \\(I = \\sum m_i r_i^2\\), parallel-axis theorem, and static equilibrium.',
    introAr: 'تنقل الوحدة الخامسة الكينماتيكا وقوانين نيوتن إلى دوران الأجسام الصلبة: الكينماتيكا الزاوية والعزم وعزم القصور الذاتي ومبرهنة المحور الموازي والاتزان السكوني.',
    def: [
      'Definition · Torque, Rotational Inertia & Rotational 2nd Law',
      'تعريف · العزم والقصور الدوراني وقانون نيوتن الدوراني',
      'Torque is \\(\\tau = rF\\sin\\theta = r_{\\perp}F\\). Rotational inertia measures mass distribution from the axis: \\(I = \\sum m_i r_i^2\\) (parallel-axis: \\(I = I_{\\text{cm}} + Md^2\\)). Rotational dynamics: \\(\\alpha = \\frac{\\sum \\tau}{I}\\).',
      'العزم \\(\\tau = rF\\sin\\theta\\)، وعزم القصور الذاتي \\(I = \\sum m_i r_i^2\\) ومبرهنة المحور الموازي \\(I = I_{\\text{cm}} + Md^2\\)، والتسارع الزاوي \\(\\alpha = \\sum\\tau/I\\).',
    ],
    fig1: { type: 'bars', title: 'Moment of Inertia Coefficient c in I = cMR²', bars: [{ label: 'Solid Sphere (0.4)', value: 0.4 }, { label: 'Solid Disk (0.5)', value: 0.5 }, { label: 'Hollow Sphere (0.67)', value: 0.67 }, { label: 'Thin Hoop (1.0)', value: 1.0 }] },
    fig1Cap: ['Mass placed farther from the rotation axis increases I, making a thin hoop harder to angularly accelerate than a solid sphere of identical M and R.', 'توزيع الكتلة أبعد عن محور الدوران يزيد القصور الدوراني فيجعل الحلقة أصعب في التسارع الزاوي من الكرة المصمتة.'],
    core: [
      'Static equilibrium requires BOTH zero net force (\\(\\sum F_x = 0, \\sum F_y = 0\\)) AND zero net torque about ANY chosen pivot (\\(\\sum \\tau = 0\\)). Place your pivot on an unknown hinge force to eliminate it!',
      'يتطلب الاتزان السكوني انعدام محصلة القوى وانعدام محصلة العزوم حول أي محور اختياري؛ وضع المحور عند المفصل يلغي قوى المفصل المجهولة فوراً.',
    ],
    thm: [
      'Link Between Linear & Angular Quantities',
      'الرابط بين الكميات الخطية والزاوية',
      'For a point at radius \\(r\\) on a rigid wheel (or rolling without slipping): \\(s = r\\theta\\), \\(v_t = r\\omega\\), tangential \\(a_t = r\\alpha\\), while centripetal acceleration remains \\(a_c = r\\omega^2 = v_t^2/r\\).',
      'لأي نقطة على بعد r من المحور: \\(v_t = r\\omega\\) و\\(a_t = r\\alpha\\) بينما التسارع المركزي \\(a_c = r\\omega^2\\).',
    ],
    exp: {
      canvasId: 'apphys1U5Canvas',
      titleEn: 'Interactive Torque & Seesaw Equilibrium Lab',
      titleAr: 'مختبر العزم والاتزان الدوراني التفاعلي',
      ariaEn: 'Interactive lever arm torque balance and angular acceleration simulator',
      ariaAr: 'محاكي تفاعلي لتوازن العزوم والذراع والتسارع الزاوي',
      capEn: 'Applied force, lever arm radius, angle θ, net torque, and angular acceleration',
      capAr: 'القوة المؤثرة وطول الذراع والزاوية والعزم المحصل والتسارع الزاوي',
      controls: [
        { id: 'apphys1U5F', labelEn: 'Force F (N)', labelAr: 'القوة F (N)', min: 5, max: 50, value: 20, step: 5, dispId: 'apphys1U5FVal', dispVal: '20 N' },
        { id: 'apphys1U5R', labelEn: 'Lever Arm r (m)', labelAr: 'طول الذراع r (m)', min: 0.2, max: 2.0, value: 1.0, step: 0.2, dispId: 'apphys1U5RVal', dispVal: '1.0 m' },
        { id: 'apphys1U5Th', labelEn: 'Angle θ (°)', labelAr: 'الزاوية θ (°)', min: 15, max: 90, value: 90, step: 15, dispId: 'apphys1U5ThVal', dispVal: '90°' },
      ],
      readouts: [
        ['apphys1U5Tau', 'Torque τ (N·m)', 'العزم τ', '20.0 N·m'],
        ['apphys1U5Alp', 'Angular α (I=4)', 'التسارع الزاوي α', '5.00 rad/s²'],
        ['apphys1U5Perp', 'Lever Arm r⊥', 'الذراع العمودي', '1.00 m'],
      ],
      noteEn: 'Force applied directly along the radius (θ = 0° or 180°) produces ZERO torque regardless of magnitude.',
      noteAr: 'القوة المارة بمحور الدوران (زاوية 0° أو 180°) تنتج عزماً يساوي صفراً مهما كبر مقدارها.',
    },
    fig2: { type: 'table', headers: ['Linear Quantity', 'Rotational Analog', 'Linking Formula'], rows: [['x, v, a', 'θ, ω, α', 's=rθ, v=rω, a_t=rα'], ['Mass m', 'Inertia I', 'I = Σ m r²'], ['Force F', 'Torque τ', 'τ = r F sinθ'], ['F = ma', 'τ = Iα', 'a_t = r τ / I']] },
    fig2Cap: ['One-to-one dictionary between translational and rotational mechanics simplifies every AP Physics 1 derivation.', 'القاموس التناظري المباشر بين الحركة الخطية والدورانية يبسّط جميع اشتقاقات فيزياء AP 1.'],
    deep: [
      'When a hanging mass \\(m\\) unwinds a string from a massive pulley (\\(I = \\frac{1}{2}MR^2\\)), the pulley accelerates angularly so tensions on the two sides of a massive pulley are NO LONGER EQUAL.',
      'عندما تكون البكرة ذات كتلة وعزم قصور ذاتي فإن الشدين على جانبيها غير متساويين لتوليد عزم محصل يدير البكرة.',
    ],
    warn: [
      'AP FRQ Pitfall · Forgetting Center-of-Mass Gravity Torque of a Uniform Beam',
      'خطأ شائع · نسيان عزم وزن العارضة المنتظمة عند مركز كتلتها',
      'A uniform beam of length \\(L\\) and mass \\(M\\) has its weight \\(Mg\\) acting at its midpoint \\(L/2\\) from either end—never omit it from torque equilibrium!',
      'يؤثر وزن العارضة المنتظمة عند منتصفها \\(L/2\\) ويجب إدخال عزمه دائماً في معادلة الاتزان الدوراني.',
    ],
    pf: [
      'Parallel-Axis Proof · Rod Pivoted at One End',
      'تطبيق المحور الموازي · قضيب يدور حول طرفه',
      'Given \\(I_{\\text{cm}} = \\frac{1}{12}ML^2\\), shifting the axis by \\(d = L/2\\) yields \\(I_{\\text{end}} = \\frac{1}{12}ML^2 + M(L/2)^2 = \\frac{1}{3}ML^2\\).',
      'بإزاحة المحور مسافة \\(L/2\\) نجد \\(I_{\\text{end}} = \\frac{1}{12}ML^2 + \\frac{1}{4}ML^2 = \\frac{1}{3}ML^2\\).',
    ],
    tip: [
      'Exam Strategy · Massive Pulley Trick',
      'استراتيجية · تسارع كتلة تسحب بكرة مصمتة',
      'A solid disk pulley of mass \\(M\\) adds effective linear inertia \\(I/R^2 = \\frac{1}{2}M\\) to the system denominator: \\(a = \\frac{mg}{m + \\frac{1}{2}M}\\).',
      'تضيف البكرة القرصية المصمتة كتلة فعالة \\(\\frac{1}{2}M\\) إلى المقام فيصبح التسارع \\(a = mg/(m + 0.5M)\\).',
    ],
    table: [
      'Standard Moments of Inertia (About COM)',
      'عزوم القصور الذاتي القياسية حول مركز الكتلة',
      [['Rigid Body', 'الجسم الصلب'], ['I_cm', 'عزم القصور حول المركز']],
      [
        [['Thin Hoop / Ring', 'حلقة رقيقة'], ['MR²', 'MR²']],
        [['Solid Cylinder / Disk', 'قرص / أسطوانة مصمتة'], ['(1/2) MR²', '(1/2) MR²']],
        [['Solid Sphere', 'كرة مصمتة'], ['(2/5) MR²', '(2/5) MR²']],
        [['Uniform Rod (center / end)', 'قضيب منتظم (المركز / الطرف)'], ['(1/12)ML² / (1/3)ML²', '(1/12)ML² / (1/3)ML²']],
      ],
    ],
    cards: [
      ['Torque', 'العزم', '\\(\\tau = rF\\sin\\theta\\)', '\\(\\tau = rF\\sin\\theta\\)'],
      ['Rotational 2nd Law', 'نيوتن الثاني الدوراني', '\\(\\alpha = \\sum\\tau / I\\)', '\\(\\alpha = \\sum\\tau / I\\)'],
      ['Parallel-Axis Theorem', 'مبرهنة المحور الموازي', '\\(I = I_{\\text{cm}} + Md^2\\)', '\\(I = I_{\\text{cm}} + Md^2\\)'],
      ['Static Equilibrium', 'الاتزان السكوني', '\\(\\sum F = 0\\) AND \\(\\sum\\tau = 0\\)', 'محصلة القوى = 0 ومحصلة العزوم = 0'],
      ['Angular Kinematics', 'الكينماتيكا الزاوية', '\\(\\omega = \\omega_0 + \\alpha t\\), \\(\\Delta\\theta = \\omega_0 t + \\frac{1}{2}\\alpha t^2\\)', '\\(\\omega = \\omega_0 + \\alpha t\\)'],
    ],
    worked: [
      ['Uniform Diving Board Equilibrium', 'اتزان لوح غطس منتظم', 'A uniform 4.0 m, 20 kg beam rests on a pivot at its midpoint with a 60 kg diver 1.0 m right of pivot. Where must a 30 kg counterweight sit left of pivot?', 'عارضة منتظمة مرتكزة بمنتصفها عليها غطاس 60 kg على بعد 1.0 m يمين المحور. أين نضع ثقلاً 30 kg يساراً للاتزان؟', 'Weight of beam exerts 0 torque at midpoint. Balance: \\(60g(1.0) = 30g(x) \\Rightarrow x = 2.0\\,\\text{m}\\) left of pivot.', 'عزم وزن العارضة صفر عند المنتصف، وبموازنة العزوم نجد \\(x = 2.0\\,\\text{m}\\).'],
      ['Solid Disk Pulley Unwinding', 'تدحرج خيط من بكرة قرصية', 'A 2 kg block hangs from a string wrapped around a solid disk pulley (\\(M = 4\\,\\text{kg}, R = 0.2\\,\\text{m}, g = 10\\)). Find block acceleration.', 'كتلة 2 kg معلقة بخيط ملفوف حول بكرة قرصية مصمتة كتلتها 4 kg. أوجد تسارع الكتلة.', '\\(a = \\frac{mg}{m + 0.5M} = \\frac{20}{2 + 2} = 5.0\\,\\text{m/s}^2\\).', '\\(a = 20/(2+2) = 5.0\\,\\text{m/s}^2\\).'],
      ['Angular Braking Revolutions', 'عدد دورات التباطؤ الزاوي', 'A flywheel spinning at 20 rad/s brakes uniformly at \\(-4\\,\\text{rad/s}^2\\) to rest. Find angular displacement.', 'حدافة تدور بسرعة 20 rad/s تتباطأ بانتظام بمعدل \\(-4\\,\\text{rad/s}^2\\) حتى السكون. أوجد الإزاحة الزاوية.', '\\(0 = 20^2 + 2(-4)\\Delta\\theta \\Rightarrow \\Delta\\theta = 50\\,\\text{rad}\\).', '\\(\\Delta\\theta = 400/8 = 50\\,\\text{rad}\\).'],
      ['Point-Mass Inertia Calculation', 'عزم القصور الذاتي لكتل نقطية', 'Two 2 kg beads sit at 0.5 m and 1.0 m along a massless rod pivoted at 0 m. Find total \\(I\\).', 'خرزتان كتلة كل منهما 2 kg عند 0.5 m و1.0 m من محور الدوران. احسب \\(I\\).', '\\(I = 2(0.5)^2 + 2(1.0)^2 = 0.5 + 2.0 = 2.5\\,\\text{kg}\\cdot\\text{m}^2\\).', '\\(I = 0.5 + 2.0 = 2.5\\,\\text{kg}\\cdot\\text{m}^2\\).'],
    ],
    practice: [
      ['A 30 N force pulls perpendicular to a 0.40 m wrench. Calculate torque.', 'قوة 30 N تسحب عمودياً على مفتاح طوله 0.40 m. احسب العزم.', '\\(\\tau = (0.40)(30)\\sin 90^\\circ = 12.0\\,\\text{N}\\cdot\\text{m}\\).', '\\(\\tau = 0.40 \\times 30 = 12.0\\,\\text{N}\\cdot\\text{m}\\).', [['Use τ = rF sinθ.', 'استخدم τ = rF sinθ.'], ['Sin 90° = 1.', 'sin 90° = 1.'], ['Multiply 0.4 × 30.', 'الناتج 12 N·m.']]],
      ['A 24 N·m net torque acts on a wheel with \\(I = 6.0\\,\\text{kg}\\cdot\\text{m}^2\\). Find \\(\\alpha\\).', 'عزم محصل 24 N·m يؤثر على عجلة عزم قصورها 6.0. أوجد التسارع الزاوي.', '\\(\\alpha = 24 / 6.0 = 4.0\\,\\text{rad/s}^2\\).', '\\(\\alpha = 24/6.0 = 4.0\\,\\text{rad/s}^2\\).', [['Use α = τ/I.', 'استخدم α = τ/I.'], ['Divide 24 by 6.', 'اقسم 24 على 6.'], ['Units rad/s^2.', 'الوحدة rad/s^2.']]],
      ['Using the parallel-axis theorem, find \\(I\\) of a solid disk (\\(I_{\\text{cm}} = \\frac{1}{2}MR^2\\)) pivoted at its rim.', 'باستخدام مبرهنة المحور الموازي أوجد عزم قصور قرص مصمت حول حافته.', '\\(I = \\frac{1}{2}MR^2 + MR^2 = \\frac{3}{2}MR^2\\).', '\\(I = \\frac{1}{2}MR^2 + MR^2 = \\frac{3}{2}MR^2\\).', [['Set shift distance d = R.', 'ضع مسافة الإزاحة d = R.'], ['Add MR^2 to (1/2)MR^2.', 'اجمع MR^2 إلى (1/2)MR^2.'], ['Obtain (3/2)MR^2.', 'الناتج (3/2)MR^2.']]],
      ['A 0.5 m radius wheel spins at 10 rad/s. Find tangential speed of its rim.', 'عجلة نصف قطرها 0.5 m تدور بسرعة 10 rad/s. أوجد السرعة المماسية لحافتها.', '\\(v_t = r\\omega = (0.5)(10) = 5.0\\,\\text{m/s}\\).', '\\(v_t = 0.5 \\times 10 = 5.0\\,\\text{m/s}\\).', [['Use v = rω.', 'استخدم v = rω.'], ['Multiply 0.5 × 10.', 'اضرب 0.5 × 10.'], ['Result 5.0 m/s.', 'الناتج 5.0 m/s.']]],
      ['Why is a door handle mounted far from the hinges?', 'لماذا يُركّب مقبض الباب بعيداً عن المفصلات؟', 'Maximizing lever arm \\(r\\) achieves the required opening torque \\(\\tau = rF\\) with the smallest applied force \\(F\\).', 'لتعظيم طول ذراع العزم r مما يقلل القوة اللازمة لفتح الباب.', [['Recall τ = rF.', 'تذكر τ = rF.'], ['Larger r needs smaller F.', 'كلما كبر r قلت القوة F.'], ['Explain torque advantage.', 'وضّح الفائدة الميكانيكية.']]],
    ],
  },
  {
    id: 'apphys1-u6',
    titleEn: 'Energy & Momentum of Rotating Systems',
    titleAr: 'الطاقة والزخم الزاوي للأنظمة الدوارة',
    railEn: '6. Rolling & Ang. Mom.',
    railAr: '6. التدحرج والزخم الزاوي',
    unitBadge: 'Unit 6',
    weightBadge: '5–8%',
    domain: 'Unit 6 · Energy and Momentum of Rotating Systems',
    introEn: 'Unit 6 unites rotational kinetic energy \\(K_{\\text{rot}} = \\frac{1}{2}I\\omega^2\\), rolling-without-slipping downhill races, angular momentum \\(L = I\\omega\\) and \\(L = rmv\\sin\\theta\\), angular impulse, and planetary Kepler-II angular momentum conservation.',
    introAr: 'تجمع الوحدة السادسة الطاقة الحركية الدورانية وسباق الأجسام المتدحرجة دون انزلاق والزخم الزاوي للأجسام والكتل النقطية والدفع الزاوي وحفظ الزخم الزاوي في المدارات.',
    def: [
      'Definition · Rotational Energy, Rolling & Angular Momentum',
      'تعريف · الطاقة الدورانية والتدحرج والزخم الزاوي',
      'Total rolling kinetic energy is \\(K = \\frac{1}{2}Mv_{\\text{cm}}^2 + \\frac{1}{2}I_{\\text{cm}}\\omega^2\\) with \\(v_{\\text{cm}} = R\\omega\\). Angular momentum is \\(L = I\\omega\\) (rigid body) or \\(L = r_{\\perp}mv\\) (point particle), with \\(\\Delta L = \\tau_{\\text{ext}}\\Delta t\\).',
      'طاقة التدحرج \\(K = \\frac{1}{2}Mv^2 + \\frac{1}{2}I\\omega^2\\)، والزخم الزاوي \\(L = I\\omega\\) أو \\(r_{\\perp}mv\\) ويُحفظ عند انعدام العزم الخارجي.',
    ],
    fig1: { type: 'bars', title: 'Downhill Race Speed Ratio v / sqrt(2gh) (No Slipping)', bars: [{ label: 'Slide Block (1.00)', value: 1.0 }, { label: 'Solid Sphere (0.85)', value: 0.85 }, { label: 'Solid Disk (0.82)', value: 0.82 }, { label: 'Thin Hoop (0.71)', value: 0.71 }] },
    fig1Cap: ['Smaller shape factor c = I/(MR²) wins the downhill rolling race: sliding block > solid sphere > solid disk > thin hoop (independent of M and R!).', 'الجسم ذو معامل القصور الأصغر يفوز بسباق التدحرج نزولاً بصرف النظر عن الكتلة ونصف القطر!'],
    core: [
      'Static friction during rolling without slipping does ZERO net work (the contact point is instantaneously at rest), serving only to convert a fraction of translational KE into rotational KE.',
      'الاحتكاك السكوني أثناء التدحرج دون انزلاق لا يبدد طاقة لأنه يؤثر على نقطة تلامس ساكنة لحظياً، بل يحول جزءاً من الطاقة الانتقالية إلى دورانية.',
    ],
    thm: [
      'Ice-Skater & Elliptical Orbit Conservation of L',
      'حفظ الزخم الزاوي في المتزلج والمدارات الإهليلجية',
      'Pulling arms inward decreases \\(I\\), forcing \\(\\omega\\) to rise so \\(I_1\\omega_1 = I_2\\omega_2\\); meanwhile rotational kinetic energy \\(K = \\frac{L^2}{2I}\\) INCREASES because internal muscles do positive work! In elliptical orbits, gravity exerts zero torque about the star so \\(r_1 v_1 = r_2 v_2\\).',
      'ضم الذراعين يخفض I فتزداد \\(\\omega\\) وتزداد الطاقة الحركية الدورانية \\(L^2/(2I)\\) بشغل داخلي؛ وفي المدارات الإهليلجية \\(r_1 v_1 = r_2 v_2\\).',
    ],
    exp: {
      canvasId: 'apphys1U6Canvas',
      titleEn: 'Interactive Rolling Race & Ice-Skater Lab',
      titleAr: 'مختبر سباق التدحرج وحفظ الزخم الزاوي',
      ariaEn: 'Interactive rolling without slipping energy split and angular momentum simulator',
      ariaAr: 'محاكي تفاعلي لسباق التدحرج وتوزع الطاقة وحفظ الزخم الزاوي',
      capEn: 'Shape factor c, ramp height h, translational vs rotational KE split, and bottom speed',
      capAr: 'معامل الشكل وارتفاع المنحدر وتوزع الطاقة الانتقالية والدورانية والسرعة',
      controls: [
        { id: 'apphys1U6C', labelEn: 'Shape c (0.4 sph, 0.5 disk, 1 hoop)', labelAr: 'معامل الشكل c', min: 0.4, max: 1.0, value: 0.5, step: 0.1, dispId: 'apphys1U6CVal', dispVal: '0.50 (Disk)' },
        { id: 'apphys1U6H', labelEn: 'Ramp Height h (m)', labelAr: 'ارتفاع المنحدر (m)', min: 2, max: 15, value: 6, step: 1, dispId: 'apphys1U6HVal', dispVal: '6 m' },
      ],
      readouts: [
        ['apphys1U6V', 'Bottom Speed v', 'السرعة عند القاع', '8.85 m/s'],
        ['apphys1U6Ktr', 'Translational %', 'نسبة الانتقالية', '66.7%'],
        ['apphys1U6Krot', 'Rotational %', 'نسبة الدورانية', '33.3%'],
      ],
      noteEn: 'Formula: v = √(2gh / (1 + c)). Notice mass M and radius R cancel completely!',
      noteAr: 'القانون \\(v = \\sqrt{2gh/(1+c)}\\)؛ لاحظ اختفاء الكتلة ونصف القطر تماماً!',
    },
    fig2: { type: 'plot', title: 'Skater Angular Speed ω = L/I and KE = L²/(2I) vs Inertia I', xl: [1, 5], yl: [0, 12], fns: [{ expr: '10/x', color: '#2563eb' }, { expr: '5/x', color: '#059669' }] },
    fig2Cap: ['When rotational inertia I drops by half at constant L, both ω and K_rot double.', 'عندما ينخفض عزم القصور إلى النصف مع ثبات L تتضاعف كل من السرعة الزاوية والطاقة الحركية الدورانية.'],
    deep: [
      'When clay hits and sticks to a pivoted rod, linear momentum is NOT conserved (the pivot exerts an external impulse), mechanical energy is NOT conserved (inelastic), ONLY angular momentum about the pivot is conserved!',
      'عند اصطدام طين بقضيب مثبّت بمفصل لا يُحفظ الزخم الخطي ولا الطاقة الحركية، بل يُحفظ الزخم الزاوي حول المفصل فقط!',
    ],
    warn: [
      'AP FRQ Pitfall · Rotational KE Is NOT Conserved When a Skater Pulls Arms In',
      'خطأ شائع · الطاقة الحركية الدورانية لا تُحفظ عند ضم الذراعين',
      'Angular momentum \\(L\\) is conserved, but \\(K = L^2/(2I)\\) INCREASES when \\(I\\) shrinks because the skater’s internal muscles convert chemical energy into mechanical work.',
      'يُحفظ الزخم الزاوي L بينما تزداد الطاقة الحركية الدورانية لأن العضلات تبذل شغلاً داخلياً موجباً.',
    ],
    pf: [
      'Rolling Speed Derivation',
      'اشتقاق سرعة التدحرج دون انزلاق',
      '\\(Mgh = \\frac{1}{2}Mv^2 + \\frac{1}{2}(cMR^2)(v/R)^2 = \\frac{1}{2}(1+c)Mv^2 \\Rightarrow v = \\sqrt{\\frac{2gh}{1+c}}\\).',
      'بتوحيد الطاقة الانتقالية والدورانية نحصل على \\(v = \\sqrt{2gh/(1+c)}\\).',
    ],
    tip: [
      'Exam Strategy · Rotational Collision Checklist',
      'استراتيجية · قائمة التحقق لتصادمات الدوران',
      'Pivoted rod hit by dart: \\(r_{\\perp} m v_0 = (I_{\\text{rod}} + m r^2)\\omega_f\\). Free rod on ice hit off-center: conserve BOTH linear \\(p\\) and angular \\(L\\) about COM.',
      'قضيب بمفصل: احفظ الزخم الزاوي حول المفصل؛ قضيب حر على جليد: احفظ الخطي والزاوي معاً.',
    ],
    table: [
      'Conservation Laws in Rotational Collisions',
      'قوانين الحفظ في التصادمات الدورانية',
      [['Scenario', 'الحالة'], ['Linear p', 'الزخم الخطي'], ['Angular L (pivot)', 'الزخم الزاوي'], ['Mechanical E', 'الطاقة الميكانيكية']],
      [
        [['Dart sticks to pivoted rod', 'سهم يلتحم بقضيب بمفصل'], ['No (pivot impulse)', 'لا'], ['Yes', 'نعم'], ['No (sticky)', 'لا']],
        [['Skater pulls arms in', 'متزلج يضم ذراعيه'], ['Yes (0)', 'نعم'], ['Yes', 'نعم'], ['No (increases)', 'تزداد']],
        [['Rolling down rough ramp', 'تدحرج دون انزلاق'], ['No (gravity/friction)', 'لا'], ['No (torque)', 'لا'], ['Yes (K_tr + K_rot + Ug)', 'نعم']],
      ],
    ],
    cards: [
      ['Rotational KE', 'الطاقة الدورانية', '\\(K_{\\text{rot}} = \\frac{1}{2}I\\omega^2 = L^2/(2I)\\)', '\\(K_{\\text{rot}} = \\frac{1}{2}I\\omega^2\\)'],
      ['Rolling Speed', 'سرعة التدحرج', '\\(v = \\sqrt{2gh/(1 + c)}\\)', '\\(v = \\sqrt{2gh/(1+c)}\\)'],
      ['Rigid Angular Mom.', 'الزخم الزاوي الصلب', '\\(L = I\\omega\\)', '\\(L = I\\omega\\)'],
      ['Particle Angular Mom.', 'الزخم الزاوي لجسيم', '\\(L = rmv\\sin\\theta = r_{\\perp}mv\\)', '\\(L = r_{\\perp}mv\\)'],
      ['Elliptical Orbit L', 'المدار الإهليلجي', '\\(r_p v_p = r_a v_a\\) (faster at perihelion)', 'أسرع عند الحضيض \\(r_p v_p = r_a v_a\\)'],
    ],
    worked: [
      ['Solid Disk Rolling Down Ramp', 'تدحرج قرص مصمت على منحدر', 'A solid disk (\\(c=0.5\\)) rolls without slipping from height 3.0 m (\\(g=10\\)). Find bottom speed.', 'قرص مصمت يتدحرج دون انزلاق من ارتفاع 3.0 m. أوجد سرعته عند القاع.', '\\(v = \\sqrt{2(10)(3.0)/(1 + 0.5)} = \\sqrt{40} = 6.32\\,\\text{m/s}\\).', '\\(v = \\sqrt{60/1.5} = 6.32\\,\\text{m/s}\\).'],
      ['Turntable + Dropped Clay Disk', 'قرص دوار يُسقط عليه قرص آخر', 'A turntable (\\(I_1 = 4\\)) spins at 6 rad/s; a non-rotating disk (\\(I_2 = 2\\)) drops coaxially onto it. Find final \\(\\omega\\).', 'قرص دوار \\(I_1 = 4\\) بسرعة 6 rad/s يسقط عليه قرص ساكن \\(I_2 = 2\\). أوجد السرعة النهائية.', '\\(L = 4(6) = (4+2)\\omega_f \\Rightarrow \\omega_f = 4.0\\,\\text{rad/s}\\).', '\\(\\omega_f = 24/6 = 4.0\\,\\text{rad/s}\\).'],
      ['Dart Hits Pivoted Rod', 'سهم يصطدم بقضيب مثبّت بمفصل', 'A 0.5 kg dart at 8 m/s hits and sticks at the end of a pivoted rod (\\(L=1\\,\\text{m}, I_{\\text{rod}}=1.5\\)). Find \\(\\omega_f\\).', 'سهم 0.5 kg بسرعة 8 m/s يلتحم بطرف قضيب طوله 1 m وقصوره 1.5. أوجد \\(\\omega_f\\).', '\\(L_i = (1)(0.5)(8) = 4.0 = (1.5 + 0.5\\cdot 1^2)\\omega_f = 2.0\\omega_f \\Rightarrow \\omega_f = 2.0\\,\\text{rad/s}\\).', '\\(\\omega_f = 4.0/2.0 = 2.0\\,\\text{rad/s}\\).'],
      ['Satellite Perihelion Speed', 'سرعة القمر عند الحضيض', 'A comet moves at 10 km/s at aphelion \\(4R\\). Find its speed at perihelion \\(R\\).', 'مذنب سرعته 10 km/s عند الأوج \\(4R\\). أوجد سرعته عند الحضيض \\(R\\).', 'By angular momentum conservation, \\(v_p = v_a (4R/R) = 40\\,\\text{km/s}\\).', 'من حفظ الزخم الزاوي \\(v_p = 40\\,\\text{km/s}\\).'],
    ],
    practice: [
      ['Which reaches the bottom of an incline first when released together: a solid sphere or a thin hoop?', 'أيهما يصل أسفل المنحدر أولاً بالتدحرج دون انزلاق: كرة مصمتة أم حلقة رقيقة؟', 'The solid sphere (\\(c = 0.4\\)) beats the thin hoop (\\(c = 1.0\\)) because less energy goes into rotation.', 'الكرة المصمتة لأن معامل قصورها أصغر فتتحول نسبة أكبر لطاقة انتقالية.', [['Compare c = 2/5 vs c = 1.', 'قارن 2/5 مع 1.'], ['Recall v = sqrt(2gh/(1+c)).', 'تذكر قانون سرعة التدحرج.'], ['Smaller c wins.', 'الأصغر يفوز.']]],
      ['A figure skater halves her moment of inertia from 4 to 2 \\(\\text{kg}\\cdot\\text{m}^2\\). If initial \\(\\omega = 3\\,\\text{rad/s}\\), find final \\(\\omega\\).', 'متزلجة تخفض عزم قصورها من 4 إلى 2. إذا كانت سرعتها 3 rad/s فأوجد السرعة الجديدة.', '\\(4(3) = 2\\omega_f \\Rightarrow \\omega_f = 6.0\\,\\text{rad/s}\\).', '\\(\\omega_f = 12/2 = 6.0\\,\\text{rad/s}\\).', [['Apply I1*ω1 = I2*ω2.', 'طبّق حفظ الزخم الزاوي.'], ['Halving I doubles ω.', 'تنصيف I يضاعف ω.'], ['Result 6 rad/s.', 'الناتج 6 rad/s.']]],
      ['For a rolling solid disk (\\(c = 0.5\\)), what fraction of total kinetic energy is rotational?', 'لقرص مصمت يتدحرج دون انزلاق ما الكسر الدوراني من طاقته الحركية الكلية؟', '\\(\\frac{c}{1+c} = \\frac{0.5}{1.5} = 1/3\\) (33.3% rotational, 66.7% translational).', 'الثلث \\(1/3\\) دورانية والثلثان انتقالية.', [['Compare (1/2)cMv^2 to total (1/2)(1+c)Mv^2.', 'قارن الطاقتين.'], ['Evaluate 0.5 / 1.5.', 'احسب 0.5/1.5.'], ['Obtain 1/3.', 'الناتج 1/3.']]],
      ['A 2 kg particle flies along line \\(y = 3\\,\\text{m}\\) at 5 m/s. Find its angular momentum about the origin.', 'جسيم 2 kg يطير على خط \\(y=3\\,\\text{m}\\) بسرعة 5 m/s. أوجد زخمه الزاوي حول الأصل.', '\\(L = r_{\\perp}mv = (3)(2)(5) = 30\\,\\text{kg}\\cdot\\text{m}^2/\\text{s}\\).', '\\(L = 3 \\times 2 \\times 5 = 30\\,\\text{kg}\\cdot\\text{m}^2/\\text{s}\\).', [['Identify perpendicular distance r⊥ = 3 m.', 'حدد البعد العمودي 3 m.'], ['Multiply r⊥*m*v.', 'اضرب 3×2×5.'], ['Result 30.', 'الناتج 30.']]],
      ['How does total kinetic energy change when a stationary disk drops onto a spinning turntable?', 'كيف تتغير الطاقة الحركية الكلية عند سقوط قرص ساكن على قرص دوار؟', 'It decreases—friction between the disks dissipates mechanical energy into thermal energy while angular momentum stays conserved.', 'تنخفض لأن الاحتكاك بين القرصين يبدد جزءاً من الطاقة كحرارة مع بقاء الزخم الزاوي محفوظاً.', [['Classify as rotational inelastic collision.', 'صنّفه كتصادم دوراني غير مرن.'], ['Compute Kf = L^2/(2 I_total).', 'احسب الطاقة النهائية.'], ['Larger I_total -> lower K.', 'زيادة القصور تخفض الطاقة.']]],
    ],
  },
  {
    id: 'apphys1-u7',
    titleEn: 'Simple Harmonic Oscillations',
    titleAr: 'التذبذبات والحركة التوافقية البسيطة',
    railEn: '7. Oscillations',
    railAr: '7. التذبذبات SHM',
    unitBadge: 'Unit 7',
    weightBadge: '5–8%',
    domain: 'Unit 7 · Oscillations',
    introEn: 'Unit 7 studies linear restoring forces \\(F = -kx\\), mass-spring oscillators (\\(T_s = 2\\pi\\sqrt{m/k}\\)), small-angle simple pendulums (\\(T_p = 2\\pi\\sqrt{L/g}\\)), sinusoidal phase relationships, and SHM energy graphs.',
    introAr: 'تدرس الوحدة السابعة قوى الاسترجاع الخطية وهزاز الكتلة-النابض والبندول البسيط للزوايا الصغيرة وعلاقات الطور الجيبية ورسوم طاقة الحركة التوافقية البسيطة.',
    def: [
      'Definition · SHM Periods & Sinusoidal Kinematics',
      'تعريف · الزمن الدوري والكينماتيكا الجيبية للحركة التوافقية',
      'Mass-spring: \\(T_s = 2\\pi\\sqrt{\\frac{m}{k}}\\) (independent of \\(A\\) and \\(g\\)); Simple pendulum: \\(T_p = 2\\pi\\sqrt{\\frac{L}{g}}\\) (independent of \\(m\\) and small \\(\\theta\\)). Position \\(x(t) = A\\cos(\\omega t)\\), \\(v_{\\max} = \\omega A\\), \\(a_{\\max} = \\omega^2 A\\).',
      'للنابض \\(T_s = 2\\pi\\sqrt{m/k}\\) (مستقل عن السعة وg)، وللبندول \\(T_p = 2\\pi\\sqrt{L/g}\\) (مستقل عن الكتلة)، وتكون \\(v_{\\max} = \\omega A\\) و\\(a_{\\max} = \\omega^2 A\\).',
    ],
    fig1: { type: 'plot', title: 'SHM Energy Curves vs Position x (E_tot = K + U = const)', xl: [-2, 2], yl: [0, 12], fns: [{ expr: '2.5*x*x', color: '#dc2626' }, { expr: '10 - 2.5*x*x', color: '#2563eb' }], pts: [[0, 10], [2, 10], [-2, 10]] },
    fig1Cap: ['At equilibrium x = 0, K is maximized and U = 0; at turning points x = ±A, v = 0 and |a|, |F|, and U reach maximum.', 'عند الاتزان تبلغ الطاقة الحركية ذروتها، وعند نقطتي الانعكاس ±A تبلغ طاقة الوضع والتسارع ذروتهما.'],
    core: [
      'Hanging a spring vertically shifts the equilibrium position downward by \\(y_0 = mg/k\\), but does NOT change the period \\(T = 2\\pi\\sqrt{m/k}\\) because constant gravity simply offsets the linear Hooke-law restoring slope.',
      'تعليق النابض رأسياً يزيح موضع الاتزان للأسفل فقط ولا يغيّر الزمن الدوري \\(2\\pi\\sqrt{m/k}\\) أبداً.',
    ],
    thm: [
      'Phase Offsets Between x(t), v(t), and a(t)',
      'علاقات الطور بين الموضع والسرعة والتسارع',
      'Acceleration \\(a(t) = -\\omega^2 x(t)\\) is ALWAYS 180° out of phase with displacement (opposite sign), while velocity \\(v(t)\\) leads/lags by 90° (a quarter period \\(T/4\\)).',
      'التسارع معاكس دائماً لإشارة الإزاحة (فرق طور 180°)، بينما تختلف السرعة بربع دورة (90°).',
    ],
    exp: {
      canvasId: 'apphys1U7Canvas',
      titleEn: 'Interactive SHM Spring & Pendulum Lab',
      titleAr: 'مختبر النابض والبندول التفاعلي',
      ariaEn: 'Interactive simple harmonic motion mass-spring oscillator and energy simulator',
      ariaAr: 'محاكي تفاعلي لهزاز الكتلة والنابض وطاقته التوافقية',
      capEn: 'Mass m, spring constant k, amplitude A, period T, max speed, and total energy',
      capAr: 'الكتلة وثابت النابض والسعة والزمن الدوري والسرعة القصوى والطاقة الكلية',
      controls: [
        { id: 'apphys1U7M', labelEn: 'Mass m (kg)', labelAr: 'الكتلة m (kg)', min: 0.5, max: 8.0, value: 2.0, step: 0.5, dispId: 'apphys1U7MVal', dispVal: '2.0 kg' },
        { id: 'apphys1U7K', labelEn: 'Spring k (N/m)', labelAr: 'ثابت النابض k', min: 20, max: 200, value: 80, step: 20, dispId: 'apphys1U7KVal', dispVal: '80 N/m' },
        { id: 'apphys1U7A', labelEn: 'Amplitude A (m)', labelAr: 'السعة A (m)', min: 0.1, max: 0.6, value: 0.3, step: 0.05, dispId: 'apphys1U7AVal', dispVal: '0.30 m' },
      ],
      readouts: [
        ['apphys1U7T', 'Period T (s)', 'الزمن الدوري T', '0.99 s'],
        ['apphys1U7Vmax', 'Max Speed v_max', 'السرعة القصوى', '1.90 m/s'],
        ['apphys1U7Etot', 'Total Energy E', 'الطاقة الكلية', '3.60 J'],
      ],
      noteEn: 'Change amplitude A: notice total energy scales as A² and v_max scales as A, while Period T stays 100% unchanged!',
      noteAr: 'غيّر السعة A ولاحظ أن الطاقة تتناسب مع \\(A^2\\) والسرعة القصوى مع A بينما يبقى الزمن الدوري T ثابتاً تماماً.',
    },
    fig2: { type: 'sinusoid', amplitude: 3, period: 4, title: 'SHM Displacement x(t) = 3 cos((π/2)t)' },
    fig2Cap: ['One full cycle from crest to crest equals period T = 4 s, giving frequency f = 0.25 Hz.', 'دورة كاملة من قمة إلى قمة تساوي الزمن الدوري T = 4 s والتردد 0.25 Hz.'],
    deep: [
      'On the Moon (\\(g_{\\text{Moon}} = g/6\\)), a simple pendulum oscillates \\(\\sqrt{6} \\approx 2.45\\times\\) slower (longer period), whereas a mass-spring oscillator keeps the EXACT same period.',
      'على سطح القمر يتباطأ البندول البسيط بمقدار \\(\\sqrt{6}\\)، بينما يحتفظ هزاز الكتلة والنابض بنفس الزمن الدوري تماماً.',
    ],
    warn: [
      'AP FRQ Pitfall · Doubling Amplitude Does NOT Change SHM Period',
      'خطأ شائع · مضاعفة السعة لا تغيّر الزمن الدوري',
      'Because stronger restoring force at larger amplitude accelerates the mass proportionally faster, period \\(T\\) is strictly independent of amplitude in ideal SHM.',
      'لأن قوة الاسترجاع تزداد طردياً مع الإزاحة فإن الزمن الدوري مستقل تماماً عن السعة في الحركة التوافقية المثالية.',
    ],
    pf: [
      'Linearizing Pendulum Data to Measure g',
      'التمثيل الخطي لبيانات البندول لحساب g',
      'Squaring \\(T = 2\\pi\\sqrt{L/g}\\) gives \\(T^2 = \\frac{4\\pi^2}{g} L\\); plotting \\(T^2\\) versus \\(L\\) yields slope \\(m = 4\\pi^2/g\\), so \\(g = 4\\pi^2 / \\text{slope}\\).',
      'بتربيع قانون البندول نحصل على \\(T^2 = (4\\pi^2/g)L\\) ومنه \\(g = 4\\pi^2/\\text{slope}\\).',
    ],
    tip: [
      'Exam Strategy · Sticky Mass Dropped at Equilibrium vs Turning Point',
      'استراتيجية · إسقاط كتلة على هزاز عند الاتزان مقابل الطرف',
      'Dropping clay onto an oscillating block at \\(x = \\pm A\\) (where \\(v=0\\)) leaves amplitude \\(A\\) and energy unchanged while increasing \\(T\\); dropping it at \\(x = 0\\) reduces velocity via momentum conservation, shrinking both energy and amplitude!',
      'إسقاط كتلة عند الطرف لا يغير السعة ويزيد الزمن الدوري، أما عند الاتزان فيخفض السرعة والطاقة والسعة معاً.',
    ],
    table: [
      'SHM State at Key Positions',
      'حالة الحركة التوافقية عند المواضع الرئيسة',
      [['Position', 'الموضع'], ['Velocity |v|', 'السرعة'], ['Acceleration |a|', 'التسارع'], ['Energy Split', 'توزع الطاقة']],
      [
        [['Equilibrium (x = 0)', 'الاتزان x=0'], ['Maximum (ωA)', 'قصوى'], ['Zero', 'صفر'], ['100% K, 0% U', '100% حركية']],
        [['Turning Points (x = ±A)', 'الأطراف ±A'], ['Zero', 'صفر'], ['Maximum (ω²A)', 'قصوى'], ['0% K, 100% U', '100% وضع']],
        [['Half Amplitude (x = A/2)', 'نصف السعة'], ['(√3/2) v_max', '86.6% قصوى'], ['(1/2) a_max', 'نصف الأقصى'], ['75% K, 25% U', '75% حركية، 25% وضع']],
      ],
    ],
    cards: [
      ['Spring Period', 'الزمن الدوري للنابض', '\\(T_s = 2\\pi\\sqrt{m/k}\\)', '\\(T_s = 2\\pi\\sqrt{m/k}\\)'],
      ['Pendulum Period', 'الزمن الدوري للبندول', '\\(T_p = 2\\pi\\sqrt{L/g}\\)', '\\(T_p = 2\\pi\\sqrt{L/g}\\)'],
      ['Total SHM Energy', 'طاقة الهزاز الكلية', '\\(E = \\frac{1}{2}kA^2 = \\frac{1}{2}mv_{\\max}^2\\)', '\\(E = \\frac{1}{2}kA^2\\)'],
      ['Restoring Acceleration', 'تسارع الاسترجاع', '\\(a = -(k/m)x = -\\omega^2 x\\)', '\\(a = -\\omega^2 x\\)'],
      ['Frequency & Period', 'التردد والزمن الدوري', '\\(f = 1/T\\), \\(\\omega = 2\\pi f\\)', '\\(f = 1/T\\), \\(\\omega = 2\\pi f\\)'],
    ],
    worked: [
      ['Spring Maximum Speed', 'أقصى سرعة لهزاز نابضي', 'A 0.50 kg block on a \\(k = 200\\,\\text{N/m}\\) spring oscillates with amplitude 0.15 m. Find \\(v_{\\max}\\) and \\(a_{\\max}\\).', 'كتلة 0.50 kg على نابض 200 N/m تتذبذب بسعة 0.15 m. أوجد أقصى سرعة وأقصى تسارع.', '\\(\\omega = \\sqrt{200/0.50} = 20\\,\\text{rad/s}\\); \\(v_{\\max} = 20(0.15) = 3.0\\,\\text{m/s}\\); \\(a_{\\max} = 400(0.15) = 60\\,\\text{m/s}^2\\).', '\\(\\omega = 20\\,\\text{rad/s}\\) فتكون \\(v_{\\max} = 3.0\\,\\text{m/s}\\) و\\(a_{\\max} = 60\\,\\text{m/s}^2\\).'],
      ['Pendulum Length for 2-Second Period', 'طول بندول زمنه الدوري ثانيتان', 'Find the length of a simple pendulum on Earth (\\(g = 9.8\\)) with period \\(T = 2.0\\,\\text{s}\\).', 'أوجد طول بندول بسيط زمنه الدوري ثانيتان على الأرض.', '\\(L = gT^2/(4\\pi^2) = 9.8(4)/(39.48) \\approx 0.99\\,\\text{m}\\).', '\\(L = gT^2/(4\\pi^2) \\approx 0.99\\,\\text{m}\\).'],
      ['Half-Amplitude Energy Partition', 'توزع الطاقة عند نصف السعة', 'At \\(x = A/2\\), what fraction of a spring oscillator’s total energy is kinetic?', 'عند \\(x = A/2\\) ما نسبة الطاقة الحركية من الطاقة الكلية؟', '\\(U = \\frac{1}{2}k(A/2)^2 = \\frac{1}{4}E \\Rightarrow K = \\frac{3}{4}E = 75\\%\\).', 'طاقة الوضع ربع الطاقة الكلية فتكون الحركية 75%.'],
      ['Mass Scaling on Spring', 'أثر مضاعفة الكتلة على الزمن الدوري', 'A mass-spring system has period 1.2 s. What is the new period if mass is quadrupled?', 'هزاز نابضي زمنه الدوري 1.2 s. ما زمنه الدوري إذا تضاعفت كتلته 4 مرات؟', 'Since \\(T \\propto \\sqrt{m}\\), quadrupling mass doubles period to \\(2.4\\,\\text{s}\\).', 'بما أن \\(T\\propto\\sqrt{m}\\) يتضاعف الزمن الدوري إلى 2.4 s.'],
    ],
    practice: [
      ['How does quadrupling a pendulum’s bob mass change its period?', 'كيف يؤثر مضاعفة كتلة كرة البندول 4 مرات في زمنه الدوري؟', 'No change—simple pendulum period \\(2\\pi\\sqrt{L/g}\\) is independent of bob mass.', 'لا يتغير أبداً لأن الزمن الدوري للبندول مستقل عن الكتلة.', [['Check pendulum period formula.', 'راجع قانون البندول.'], ['Does m appear?', 'هل تظهر m في القانون؟'], ['Conclude unchanged.', 'يبقى ثابتاً.']]],
      ['A spring oscillator completes 20 cycles in 10 s. Find frequency and period.', 'يكمل هزاز 20 دورة في 10 ثوانٍ. أوجد التردد والزمن الدوري.', '\\(f = 20/10 = 2.0\\,\\text{Hz}\\) and \\(T = 1/f = 0.50\\,\\text{s}\\).', 'التردد 2.0 Hz والزمن الدوري 0.50 s.', [['f = cycles / time.', 'التردد = الدورات ÷ الزمن.'], ['T = 1/f.', 'الزمن الدوري مقلوب التردد.'], ['Compute 2 Hz and 0.5 s.', 'الناتج 2 Hz و0.5 s.']]],
      ['A mass-spring clock runs accurately on Earth. How does its period change on Mars (\\(g/2.6\\))?', 'ساعة نابضية مضبوطة على الأرض. كيف يتغير زمنها الدوري على المريخ؟', 'Unchanged—spring period \\(2\\pi\\sqrt{m/k}\\) does not depend on gravitational field \\(g\\).', 'لا يتغير لأن زمن النابض الدوري مستقل عن الجاذبية g.', [['Compare Ts vs Tp.', 'قارن قانون النابض بالبندول.'], ['Note g is absent from Ts.', 'لاحظ غياب g من قانون النابض.'], ['Conclude unchanged.', 'يبقى ثابتاً.']]],
      ['What is the total distance traveled by an oscillator of amplitude 0.25 m during one full period?', 'ما المسافة الكلية التي يقطعها جسم متذبذب سعته 0.25 m خلال دورة كاملة؟', 'One complete cycle covers \\(4A = 4(0.25) = 1.00\\,\\text{m}\\) (while net displacement is 0).', 'يقطع الجسم \\(4A = 1.00\\,\\text{m}\\) في الدورة الكاملة.', [['Trace +A -> 0 -> -A -> 0 -> +A.', 'تتبع المسار الكامل للدورة.'], ['Sum 4 amplitudes.', 'اجمع 4 سعات.'], ['Compute 1.00 m.', 'الناتج 1.00 m.']]],
      ['If spring stiffness \\(k\\) is doubled and amplitude stays fixed, how does total energy change?', 'إذا ضوعف ثابت النابض k مع ثبات السعة كيف تتغير الطاقة الكلية؟', 'Since \\(E = \\frac{1}{2}kA^2\\), total energy doubles.', 'تتضاعف الطاقة الكلية لأن \\(E = \\frac{1}{2}kA^2\\).', [['Write E = (1/2)kA^2.', 'اكتب قانون الطاقة.'], ['Double k with fixed A.', 'ضاعف k وثبّت A.'], ['Conclude E doubles.', 'تتضاعف الطاقة.']]],
    ],
  },
  {
    id: 'apphys1-u8',
    titleEn: 'Fluids: Pressure, Buoyancy & Bernoulli',
    titleAr: 'الموائع: الضغط الهيدروستاتيكي والطفو وبرنولي',
    railEn: '8. Fluids (2025 CED)',
    railAr: '8. الموائع (منهج 2025)',
    unitBadge: 'Unit 8',
    weightBadge: '10–15%',
    domain: 'Unit 8 · Fluids',
    introEn: 'Newly incorporated into AP Physics 1 in the 2025–2026 College Board CED (10–15%), Unit 8 covers density, hydrostatic pressure \\(P = P_0 + \\rho gh\\), Archimedes’ buoyant force, continuity \\(A_1 v_1 = A_2 v_2\\), Bernoulli’s equation, and Torricelli efflux.',
    introAr: 'أُدرجت الوحدة الثامنة حديثاً في منهج AP Physics 1 المحدث 2025–2026 (10–15%)، وتغطي الكثافة والضغط الهيدروستاتيكي وقوة الطفو لأرخميدس ومعادلة الاستمرارية ومعادلة برنولي وتوريشيلي.',
    def: [
      'Definition · Hydrostatics, Buoyancy & Ideal Fluid Dynamics',
      'تعريف · الهيدروستاتيكا والطفو وديناميكا الموائع المثالية',
      'Hydrostatic pressure: \\(P = P_0 + \\rho gh\\). Buoyant force: \\(F_B = \\rho_{\\text{fluid}} V_{\\text{sub}} g\\). Continuity: \\(A_1 v_1 = A_2 v_2\\). Bernoulli: \\(P_1 + \\rho gy_1 + \\frac{1}{2}\\rho v_1^2 = P_2 + \\rho gy_2 + \\frac{1}{2}\\rho v_2^2\\).',
      'الضغط \\(P = P_0 + \\rho gh\\)، وقوة الطفو \\(F_B = \\rho_{\\text{fluid}} V_{\\text{sub}} g\\)، والاستمرارية \\(A_1v_1=A_2v_2\\)، وبرنولي لحفظ الطاقة لكل وحدة حجم.',
    ],
    fig1: { type: 'plot', title: 'Absolute Pressure in Water vs Depth h (P0 = 101 kPa)', xl: [0, 20], yl: [90, 320], fns: [{ expr: '101 + 9.8*x', color: '#0284c7' }], pts: [[0, 101], [10, 199], [20, 297]] },
    fig1Cap: ['Every 10.3 m of freshwater depth adds approximately 1 atmosphere (101 kPa) of gauge pressure, independent of container shape.', 'كل 10.3 m عمقاً في الماء العذب يضيف نحو ضغط جوي واحد بصرف النظر عن شكل الوعاء.'],
    core: [
      'For a freely floating object, buoyant force equals weight (\\(\\rho_{\\text{fluid}} V_{\\text{sub}} g = \\rho_{\\text{obj}} V_{\\text{obj}} g\\)), so the submerged fraction equals the density ratio \\(V_{\\text{sub}}/V_{\\text{obj}} = \\rho_{\\text{obj}}/\\rho_{\\text{fluid}}\\).',
      'للجسم الطافي تتعادل قوة الطفو مع الوزن، فيكون الكسر المغمور مساوياً لنسبة كثافة الجسم إلى كثافة السائل.',
    ],
    thm: [
      'Bernoulli Energy Conservation & Torricelli Speed',
      'حفظ الطاقة لبرنولي وسرعة توريشيلي',
      'Bernoulli’s equation is conservation of energy per unit volume. Where a horizontal pipe narrows, fluid speeds up (continuity) so static pressure DROPS. Water exiting a tank hole depth \\(h\\) below an open surface exits at \\(v = \\sqrt{2gh}\\).',
      'معادلة برنولي تمثل حفظ الطاقة لكل وحدة حجم؛ وعندما يضيق الأنبوب تزداد السرعة وينخفض الضغط، وسرعة التدفق من ثقب بعمق h هي \\(\\sqrt{2gh}\\).',
    ],
    exp: {
      canvasId: 'apphys1U8Canvas',
      titleEn: 'Interactive Venturi Pipe & Buoyancy Lab',
      titleAr: 'مختبر أنبوب فنتوري والطفو التفاعلي',
      ariaEn: 'Interactive Bernoulli Venturi pipe fluid speed and pressure drop simulator',
      ariaAr: 'محاكي تفاعلي لأنبوب فنتوري ومعادلة الاستمرارية وبرنولي',
      capEn: 'Pipe diameter ratio, inlet speed, throat speed, and Venturi pressure drop ΔP',
      capAr: 'نسبة قطري الأنبوب وسرعة الدخول والسرعة في الاختناق وهبوط الضغط',
      controls: [
        { id: 'apphys1U8R', labelEn: 'Radius Ratio r1 / r2', labelAr: 'نسبة نصفي القطر r1/r2', min: 1.0, max: 3.0, value: 2.0, step: 0.25, dispId: 'apphys1U8RVal', dispVal: '2.0×' },
        { id: 'apphys1U8V1', labelEn: 'Inlet Speed v1 (m/s)', labelAr: 'سرعة الدخول v1', min: 1, max: 6, value: 2, step: 0.5, dispId: 'apphys1U8V1Val', dispVal: '2.0 m/s' },
      ],
      readouts: [
        ['apphys1U8V2', 'Throat Speed v2', 'السرعة بالاختناق v2', '8.0 m/s'],
        ['apphys1U8DP', 'Pressure Drop ΔP', 'هبوط الضغط ΔP', '30.0 kPa'],
        ['apphys1U8Q', 'Volume Flow Rate', 'معدل التدفق الحجمي', 'Conserved A1v1'],
      ],
      noteEn: 'Halving pipe radius quarters cross-sectional area A = πr², multiplying fluid speed by 4× and dynamic pressure by 16×!',
      noteAr: 'تنصيف نصف قطر الأنبوب يخفض المساحة للربع فيضاعف السرعة 4 مرات!',
    },
    fig2: { type: 'bars', title: 'Submerged Fraction (%) in Water (1000 kg/m³)', bars: [{ label: 'Wood (600)', value: 60 }, { label: 'Ice (917)', value: 92 }, { label: 'Aluminum (2700)', value: 100 }] },
    fig2Cap: ['Objects denser than water sink (100% submerged, F_B < mg); floating wood and ice displace water weight equal to their own weight.', 'الأجسام الأكثر كثافة من الماء تغوص كلياً بينما يزيح الجسم الطافي وزناً من الماء يساوي وزنه.'],
    deep: [
      'A fully submerged rock experiences the SAME buoyant force at depth 2 m as at depth 20 m (in an incompressible fluid) because buoyant force equals the pressure DIFFERENCE between bottom and top, which depends only on height of the object, not depth.',
      'تتلقى صخرة مغمورة كلياً نفس قوة الطفو على عمق 2 m أو 20 m لأن الطفو يعتمد على فرق الضغط بين أسفلها وأعلاها فقط.',
    ],
    warn: [
      'AP FRQ Pitfall · Floating Object Buoyant Force Equals Weight, NOT ρ_fluid V_total g',
      'خطأ شائع · قوة الطفو لجسم طافٍ تستخدم الحجم المغمور فقط وليس الكلي',
      'Always use \\(V_{\\text{sub}}\\) (volume displaced), NOT total object volume, for floating objects—and remember a scale under a beaker of water READS HIGHER by \\(F_B\\) when you suspend a submerged metal block in the water!',
      'استخدم الحجم المغمور فقط في قوة الطفو، وتذكر أن الميزان تحت الكأس يزداد قراءة بمقدار قوة الطفو عند غمر كتلة معلقة في الماء.',
    ],
    pf: [
      'Why Melting Floating Ice Does NOT Raise Water Level',
      'لماذا لا يرفع ذوبان جليد طافٍ مستوى الماء',
      'Floating ice displaces water whose weight equals the ice’s weight; when melted, the ice becomes water of that EXACT same volume, keeping the water level unchanged.',
      'يزيح الجليد الطافي حجماً من الماء يساوي وزنه، وعند ذوبانه يشغل نفس الحجم تماماً فلا يتغير منسوب الماء.',
    ],
    tip: [
      'Exam Strategy · Continuity Scales With r²',
      'استراتيجية · معادلة الاستمرارية تتناسب مع مربع نصف القطر',
      'Since \\(A = \\pi r^2\\), \\(v_2 = v_1 (r_1/r_2)^2 = v_1 (d_1/d_2)^2\\). Never forget to square diameter/radius ratios!',
      'بما أن المساحة \\(\\pi r^2\\) لا تنسَ أبداً تربيع نسبة القطر أو نصف القطر عند حساب السرعة!',
    ],
    table: [
      'Buoyancy Cases Summary',
      'ملخص حالات الطفو والغوص',
      [['Condition', 'الشرط'], ['Outcome', 'النتيجة'], ['Buoyant Force', 'قوة الطفو']],
      [
        [['ρ_obj < ρ_fluid', 'كثافة الجسم أقل'], ['Floats partially submerged', 'يطفو جزئياً'], ['F_B = mg (V_sub/V = ρ_obj/ρ_f)', 'تعادل الوزن']],
        [['ρ_obj = ρ_fluid', 'متساويتا الكثافة'], ['Neutrally buoyant', 'متعادل معلق'], ['F_B = mg (100% submerged)', 'تعادل الوزن']],
        [['ρ_obj > ρ_fluid', 'كثافة الجسم أكبر'], ['Sinks to bottom', 'يغوص للقاع'], ['F_B = ρ_f V_obj g < mg', 'أقل من الوزن']],
      ],
    ],
    cards: [
      ['Hydrostatic Pressure', 'الضغط الهيدروستاتيكي', '\\(P = P_0 + \\rho gh\\)', '\\(P = P_0 + \\rho gh\\)'],
      ['Buoyant Force', 'قوة الطفو لأرخميدس', '\\(F_B = \\rho_{\\text{fluid}} V_{\\text{sub}} g\\)', '\\(F_B = \\rho_f V_{\\text{sub}} g\\)'],
      ['Continuity Equation', 'معادلة الاستمرارية', '\\(A_1 v_1 = A_2 v_2\\)', '\\(A_1 v_1 = A_2 v_2\\)'],
      ['Bernoulli Equation', 'معادلة برنولي', '\\(P + \\rho gy + \\frac{1}{2}\\rho v^2 = \\text{const}\\)', '\\(P + \\rho gy + \\frac{1}{2}\\rho v^2 = \\text{const}\\)'],
      ['Torricelli Efflux', 'سرعة توريشيلي', '\\(v = \\sqrt{2gh}\\) from open tank depth \\(h\\)', '\\(v = \\sqrt{2gh}\\)'],
    ],
    worked: [
      ['Submerged Block Apparent Weight', 'الوزن الظاهري لجسم مغمور', 'A 5.0 kg aluminum block (\\(V = 0.0020\\,\\text{m}^3\\)) hangs fully submerged in water (\\(\\rho = 1000, g = 10\\)). Find string tension.', 'كتلة ألومنيوم 5.0 kg وحجمها 0.0020 m³ مغمورة كلياً بالماء. أوجد شد الخيط.', '\\(F_B = (1000)(0.0020)(10) = 20\\,\\text{N}\\); \\(T = mg - F_B = 50 - 20 = 30\\,\\text{N}\\).', 'قوة الطفو 20 N فيكون الشد الظاهري \\(50 - 20 = 30\\,\\text{N}\\).'],
      ['Venturi Pressure Drop', 'هبوط الضغط في أنبوب فنتوري', 'Water (\\(\\rho = 1000\\)) flows at 2.0 m/s in a horizontal pipe of radius 4 cm and enters a 2 cm radius section at pressure \\(P_1 = 150\\,\\text{kPa}\\). Find \\(v_2\\) and \\(P_2\\).', 'يتدفق الماء بسرعة 2.0 m/s في أنبوب نصف قطره 4 cm ثم يضيق إلى 2 cm عند ضغط 150 kPa. أوجد السرعة والضغط الجديدين.', '\\(v_2 = 2.0(4/2)^2 = 8.0\\,\\text{m/s}\\); \\(P_2 = 150{,}000 + 500(4 - 64) = 120{,}000\\,\\text{Pa} = 120\\,\\text{kPa}\\).', 'السرعة الجديدة 8.0 m/s والضغط ينخفض إلى 120 kPa.'],
      ['Torricelli Water Stream Range', 'مدى تيار ماء خارج من خزان', 'A wide open water tank sits on a table; a tiny hole is 0.80 m below the water surface and 1.25 m above the floor (\\(g=10\\)). Find horizontal landing distance.', 'خزان ماء مفتوح به ثقب صغير على عمق 0.80 m تحت السطح وارتفاع 1.25 m فوق الأرض. أوجد المدى الأفقي للماء.', '\\(v = \\sqrt{2(10)(0.80)} = 4.0\\,\\text{m/s}\\); \\(t = \\sqrt{2(1.25)/10} = 0.50\\,\\text{s} \\Rightarrow x = 4.0(0.50) = 2.0\\,\\text{m}\\).', 'سرعة الخروج 4.0 m/s وزمن السقوط 0.50 s فالمدى الأفقي 2.0 m.'],
      ['Hydraulic Lift Force Multiplication', 'مضاعفة القوة في المكبس الهيدروليكي', 'A hydraulic press has pistons of areas \\(0.02\\,\\text{m}^2\\) and \\(0.50\\,\\text{m}^2\\). What input force lifts a 10,000 N car?', 'مكبس هيدروليكي مساحتا مكبسيه 0.02 و0.50 m². ما القوة اللازمة لرفع سيارة وزنها 10,000 N؟', 'Pascal’s Principle: \\(F_1/A_1 = F_2/A_2 \\Rightarrow F_1 = 10{,}000(0.02/0.50) = 400\\,\\text{N}\\).', 'بمبدأ باسكال \\(F_1 = 10000 \\times (0.02/0.50) = 400\\,\\text{N}\\).'],
    ],
    practice: [
      ['Calculate the gauge pressure at a depth of 15 m in freshwater (\\(\\rho = 1000, g = 10\\)).', 'احسب الضغط المقياسي على عمق 15 m في الماء العذب.', '\\(P_{\\text{gauge}} = \\rho gh = (1000)(10)(15) = 1.5\\times 10^5\\,\\text{Pa} = 150\\,\\text{kPa}\\).', '\\(P_{\\text{gauge}} = 150\\,\\text{kPa}\\).', [['Use P_gauge = ρgh.', 'استخدم ρgh.'], ['Multiply 1000 × 10 × 15.', 'اضرب القيم.'], ['Convert to 150 kPa.', 'الناتج 150 kPa.']]],
      ['A wooden raft of density \\(750\\,\\text{kg/m}^3\\) floats in freshwater. What percent of its volume is submerged?', 'طوف خشبي كثافته 750 يطفو في ماء عذب. ما نسبة حجمه المغمور؟', '\\(V_{\\text{sub}}/V = 750/1000 = 75\\%\\).', 'نسبة الحجم المغمور 75%.', [['Use density ratio ρ_obj/ρ_water.', 'اقسم كثافة الجسم على كثافة الماء.'], ['Compute 750 / 1000.', 'احسب 750/1000.'], ['Express as 75%.', 'الناتج 75%.']]],
      ['If water speed doubles inside a horizontal pipe, does static pressure increase or decrease?', 'إذا تضاعفت سرعة الماء داخل أنبوب أفقي فهل يزداد الضغط أم ينخفض؟', 'Static pressure decreases according to Bernoulli’s equation (\\(P + \\frac{1}{2}\\rho v^2 = \\text{const}\\)).', 'ينخفض الضغط الساكن وفق معادلة برنولي.', [['Write horizontal Bernoulli.', 'اكتب برنولي الأفقي.'], ['Higher v raises (1/2)ρv^2.', 'زيادة السرعة ترفع الطاقة الحركية الحجمية.'], ['So P must drop.', 'إذن ينخفض الضغط.']]],
      ['How does the buoyant force on a floating boat change when it sails from freshwater into denser saltwater?', 'كيف تتغير قوة الطفو على قارب طافٍ عند انتقاله من ماء عذب إلى ماء مالح؟', 'Buoyant force stays EQUAL to the boat’s unchanged weight (though the boat rides higher, displacing less volume of denser saltwater).', 'تبقى قوة الطفو ثابتة مساوية لوزن القارب بينما يقل الحجم المغمور في الماء المالح.', [['Boat floats in both waters.', 'القارب يطفو في الحالتين.'], ['Floating -> FB = mg.', 'الطافي يحقق FB = mg.'], ['Only V_sub decreases.', 'الحجم المغمور فقط يقل.']]],
      ['A pipe of diameter 6 cm carries water at 1.0 m/s into a 3 cm nozzle. Find exit speed.', 'أنبوب قطره 6 cm يحمل ماءً بسرعة 1.0 m/s إلى فوهة قطرها 3 cm. أوجد سرعة الخروج.', '\\(v_2 = 1.0(6/3)^2 = 4.0\\,\\text{m/s}\\).', '\\(v_2 = 1.0 \\times 4 = 4.0\\,\\text{m/s}\\).', [['Use A1v1 = A2v2.', 'استخدم الاستمرارية.'], ['Square diameter ratio (6/3)^2 = 4.', 'ربع نسبة القطرين.'], ['Result 4.0 m/s.', 'الناتج 4.0 m/s.']]],
    ],
  },
];

// Generate 50 unique, rich, bilingual AP Physics 1 practice-set problems (>=14 diagrams, >=160-char EN solutions)
const PS_TEMPLATES = [
  ['easy', 'Unit 1 · Projectiles', (i) => {
    const h = [20, 45, 80, 125, 180][i]; const v0 = 10 + i * 4; const t = Math.sqrt((2 * h) / 10); const R = (v0 * t).toFixed(1);
    return {
      qEn: `${i < 2 ? 'Using the horizontal projectile trajectory curve shown, a' : 'A'} steel sphere rolls horizontally off a cliff of height \\(h = ${h}\\,\\text{m}\\) at speed \\(v_0 = ${v0}\\,\\text{m/s}\\) (\\(g = 10\\,\\text{m/s}^2\\)). Find its flight time and horizontal range.`,
      qAr: `تتدحرج كرة فولاذية أفقياً من حافة جرف ارتفاعه \\(h = ${h}\\,\\text{m}\\) بسرعة \\(v_0 = ${v0}\\,\\text{m/s}\\). احسب زمن الطيران والمدى الأفقي.`,
      solEn: `Because vertical and horizontal motions are independent with \\(v_{0y} = 0\\), fall time satisfies \\(h = \\frac{1}{2}gt^2 \\Rightarrow t = \\sqrt{2(${h})/10} = ${t.toFixed(1)}\\,\\text{s}\\). Constant horizontal velocity then gives landing range \\(R = v_0 t = (${v0})(${t.toFixed(1)}) = ${R}\\,\\text{m}\\).`,
      solAr: `زمن السقوط الرأسي \\(t = \\sqrt{2(${h})/10} = ${t.toFixed(1)}\\,\\text{s}\\) وبثبات السرعة الأفقية يكون المدى \\(R = ${v0}\\times ${t.toFixed(1)} = ${R}\\,\\text{m}\\).`,
      fig: i < 2 ? { type: 'plot', title: `Horizontal Projectile (h=${h} m, v0=${v0} m/s)`, xl: [0, parseFloat(R) + 5], yl: [0, h + 5], fns: [{ expr: `${h} - 5*(x/${v0})^2`, color: '#2563eb' }], pts: [[parseFloat(R), 0]] } : undefined,
    };
  }],
  ['easy', 'Unit 2 · Atwood', (i) => {
    const m1 = 2 + i; const m2 = 6 + i; const a = (((m2 - m1) * 10) / (m1 + m2)).toFixed(2); const T = (m1 * (10 + parseFloat(a))).toFixed(1);
    return {
      qEn: `Blocks of mass \\(m_1 = ${m1}\\,\\text{kg}\\) and \\(m_2 = ${m2}\\,\\text{kg}\\) hang over a massless, frictionless pulley (\\(g = 10\\,\\text{m/s}^2\\)). Determine the magnitude of their common acceleration and the string tension.`,
      qAr: `كتلتان \\(m_1 = ${m1}\\,\\text{kg}\\) و\\(m_2 = ${m2}\\,\\text{kg}\\) معلقتان عبر بكرة مثالية عديمة الكتلة. أوجد مقدار التسارع المشترك وشد الخيط.`,
      solEn: `Treating both blocks as one system gives net external driving force \\((m_2 - m_1)g = ${(m2 - m1) * 10}\\,\\text{N}\\) on total mass \\(${m1 + m2}\\,\\text{kg}\\), yielding \\(a = ${a}\\,\\text{m/s}^2\\). Isolating the lighter ascending block gives \\(T = m_1(g + a) = ${m1}(10 + ${a}) = ${T}\\,\\text{N}\\).`,
      solAr: `التسارع المشترك \\(a = (${m2}-${m1})(10)/(${m1 + m2}) = ${a}\\,\\text{m/s}^2\\) وبعزل الكتلة الصاعدة نحصل على الشد \\(T = ${T}\\,\\text{N}\\).`,
      fig: i < 2 ? { type: 'bars', title: `Atwood Forces (m1=${m1}kg, m2=${m2}kg)`, bars: [{ label: 'm1 g', value: m1 * 10 }, { label: 'Tension T', value: parseFloat(T) }, { label: 'm2 g', value: m2 * 10 }] } : undefined,
    };
  }],
  ['easy', 'Unit 2 · Circular', (i) => {
    const r = 20 + i * 10; const mu = (0.3 + i * 0.1).toFixed(1); const vmax = Math.sqrt(parseFloat(mu) * 10 * r).toFixed(2);
    return {
      qEn: `A car rounds a flat unbanked circular turn of radius \\(r = ${r}\\,\\text{m}\\) where static friction coefficient between tires and pavement is \\(\\mu_s = ${mu}\\) (\\(g = 10\\,\\text{m/s}^2\\)). Calculate the maximum safe cornering speed without skidding.`,
      qAr: `تستدير سيارة في منعطف أفقي نصف قطره \\(r = ${r}\\,\\text{m}\\) ومعامل الاحتكاك السكوني \\(\\mu_s = ${mu}\\). احسب أقصى سرعة آمنة دون انزلاق.`,
      solEn: `Static friction supplies the required inward centripetal force: \\(\\mu_s mg = \\frac{mv^2}{r}\\). Notice mass cancels identically, leaving \\(v_{\\max} = \\sqrt{\\mu_s g r} = \\sqrt{(${mu})(10)(${r})} = ${vmax}\\,\\text{m/s}\\).`,
      solAr: `يوفر الاحتكاك السكوني القوة المركزية \\(\\mu_s mg = mv^2/r\\) فتختصر الكتلة وتصبح \\(v_{\\max} = \\sqrt{(${mu})(10)(${r})} = ${vmax}\\,\\text{m/s}\\).`,
    };
  }],
  ['medium', 'Unit 3 · Spring Energy', (i) => {
    const k = 200 + i * 100; const x = 0.2; const m = 1.0 + i * 0.5;
    const E = (0.5 * k * x * x).toFixed(1); const v = Math.sqrt((2 * parseFloat(E)) / m).toFixed(2);
    return {
      qEn: `${i < 2 ? 'Referring to the Hooke-law force-displacement graph shown, an' : 'An'} ideal spring of constant \\(k = ${k}\\,\\text{N/m}\\) is compressed \\(x = 0.20\\,\\text{m}\\) against a \\(${m.toFixed(1)}\\,\\text{kg}\\) cart on a frictionless track. Find the stored elastic energy and launch speed.`,
      qAr: `ضُغط نابض ثابته \\(k = ${k}\\,\\text{N/m}\\) بمقدار \\(0.20\\,\\text{m}\\) أمام عربة كتلتها \\(${m.toFixed(1)}\\,\\text{kg}\\) على مسار أملس. احسب الطاقة المرونية وسرعة الإطلاق.`,
      solEn: `Elastic potential energy stored in the compressed spring is \\(U_s = \\frac{1}{2}kx^2 = \\frac{1}{2}(${k})(0.20)^2 = ${E}\\,\\text{J}\\). In the closed cart-spring system, all elastic energy converts to kinetic energy \\(\\frac{1}{2}mv^2 = ${E}\\,\\text{J}\\), yielding \\(v = \\sqrt{2(${E})/${m.toFixed(1)}} = ${v}\\,\\text{m/s}\\).`,
      solAr: `الطاقة المرونية المختزنة \\(U_s = ${E}\\,\\text{J}\\) وتتحول كلياً إلى طاقة حركية فتعطي سرعة إطلاق \\(v = ${v}\\,\\text{m/s}\\).`,
      fig: i < 2 ? { type: 'plot', title: `Spring Force Graph F = ${k}x`, xl: [0, 0.25], yl: [0, k * 0.25], fns: [{ expr: `${k}*x`, color: '#2563eb' }], pts: [[0.2, k * 0.2]] } : undefined,
    };
  }],
  ['medium', 'Unit 3 · Ramp + Friction', (i) => {
    const h = 4 + i * 2; const mu = [0.2, 0.25, 0.4, 0.5, 0.2][i]; const d = (h / mu).toFixed(1);
    return {
      qEn: `A block starts from rest at height \\(h = ${h}\\,\\text{m}\\) on a frictionless curved slide and enters a rough horizontal floor with kinetic friction \\(\\mu_k = ${mu}\\). How far does it slide on the horizontal floor before stopping?`,
      qAr: `تبدأ كتلة من السكون من ارتفاع \\(h = ${h}\\,\\text{m}\\) على منحدر أملس ثم تدخل أرضية أفقية خشنة معامل احتكاكها \\(\\mu_k = ${mu}\\). ما المسافة التي تنزلقها قبل التوقف؟`,
      solEn: `By conservation of energy for the block-Earth-floor system, initial gravitational potential energy dissipates completely into thermal energy via friction: \\(mgh = \\mu_k mg d\\). Both \\(m\\) and \\(g\\) cancel cleanly, giving \\(d = \\frac{h}{\\mu_k} = \\frac{${h}}{${mu}} = ${d}\\,\\text{m}\\).`,
      solAr: `تتحول طاقة الوضع الابتدائية كلياً لشغل احتكاك \\(mgh = \\mu_k mg d\\) وباختصار m وg نحصل على \\(d = ${h}/${mu} = ${d}\\,\\text{m}\\).`,
    };
  }],
  ['medium', 'Unit 4 · Collisions', (i) => {
    const m1 = 2 + i; const v1 = 6 + i * 2; const m2 = 4; const vf = ((m1 * v1) / (m1 + m2)).toFixed(2);
    const ki = 0.5 * m1 * v1 * v1; const kf = 0.5 * (m1 + m2) * parseFloat(vf) * parseFloat(vf);
    const pct = ((kf / ki) * 100).toFixed(1);
    return {
      qEn: `A \\(${m1}\\,\\text{kg}\\) lab cart moving at \\(${v1}\\,\\text{m/s}\\) collides and sticks to a stationary \\(${m2}\\,\\text{kg}\\) cart on a frictionless air track. Compute the final combined velocity and percentage of initial kinetic energy retained.`,
      qAr: `تصطدم عربة كتلتها \\(${m1}\\,\\text{kg}\\) وسرعتها \\(${v1}\\,\\text{m/s}\\) بعربة ساكنة \\(${m2}\\,\\text{kg}\\) وتلتحمان. احسب السرعة النهائية ونسبة الطاقة الحركية المحفوظة.`,
      solEn: `Isolating the two-cart system conserves linear momentum: \\(v_f = \\frac{m_1 v_1}{m_1 + m_2} = \\frac{(${m1})(${v1})}{${m1 + m2}} = ${vf}\\,\\text{m/s}\\). The retained kinetic energy fraction equals \\(\\frac{m_1}{m_1 + m_2} = \\frac{${m1}}{${m1 + m2}} = ${pct}\\%\\), with the remainder converted to internal thermal energy.`,
      solAr: `من حفظ الزخم \\(v_f = (${m1}\\times ${v1})/${m1 + m2} = ${vf}\\,\\text{m/s}\\)، ونسبة الطاقة الحركية المحفوظة هي \\(${pct}\\%\\).`,
      fig: i < 2 ? { type: 'bars', title: `Inelastic KE Split (m1=${m1}kg, m2=${m2}kg)`, bars: [{ label: 'Initial KE (J)', value: Math.round(ki) }, { label: 'Final KE (J)', value: Math.round(kf) }] } : undefined,
    };
  }],
  ['medium', 'Unit 5 · Torque', (i) => {
    const M = 4 + i * 2; const m = 2 + i; const a = ((m * 10) / (m + 0.5 * M)).toFixed(2);
    return {
      qEn: `A hanging \\(${m}\\,\\text{kg}\\) block unwinds a massless cord wrapped around a solid cylindrical pulley (\\(M = ${M}\\,\\text{kg}, I = \\frac{1}{2}MR^2, g = 10\\,\\text{m/s}^2\\)) free to rotate without axle friction. Calculate the block’s downward linear acceleration.`,
      qAr: `تتصل كتلة معلقة \\(${m}\\,\\text{kg}\\) بخيط ملفوف حول بكرة أسطوانية مصمتة كتلتها \\(${M}\\,\\text{kg}\\). احسب التسارع الخطي للكتلة أثناء هبوطها.`,
      solEn: `Coupling translational Newton’s second law \\(mg - T = ma\\) with rotational dynamics \\(TR = (\\frac{1}{2}MR^2)(a/R) \\Rightarrow T = \\frac{1}{2}Ma\\) eliminates tension and yields \\(a = \\frac{mg}{m + 0.5M} = \\frac{${m * 10}}{${m + 0.5 * M}} = ${a}\\,\\text{m/s}^2\\).`,
      solAr: `بدمج معادلتي الحركة الانتقالية والدورانية نجد \\(a = mg/(m + 0.5M) = ${a}\\,\\text{m/s}^2\\).`,
    };
  }],
  ['hard', 'Unit 6 · Rolling Race', (i) => {
    const shapes = [['solid sphere', 'كرة مصمتة', 0.4], ['solid disk', 'قرص مصمت', 0.5], ['hollow sphere', 'كرة مجوفة', 0.67], ['thin hoop', 'حلقة رقيقة', 1.0], ['solid cylinder', 'أسطوانة مصمتة', 0.5]];
    const [sEn, sAr, c] = shapes[i]; const h = 5 + i * 2; const v = Math.sqrt((2 * 10 * h) / (1 + c)).toFixed(2);
    return {
      qEn: `A uniform ${sEn} (\\(I = ${c}MR^2\\)) is released from rest at height \\(h = ${h}\\,\\text{m}\\) and rolls without slipping down an incline (\\(g = 10\\,\\text{m/s}^2\\)). Find its translational center-of-mass speed at the bottom.`,
      qAr: `أُطلقت ${sAr} منتظمة (\\(I = ${c}MR^2\\)) من السكون من ارتفاع \\(h = ${h}\\,\\text{m}\\) فتدحرجت دون انزلاق. أوجد سرعتها الانتقالية عند القاع.`,
      solEn: `Mechanical energy conservation splits initial \\(Mgh\\) into translational and rotational kinetic energy: \\(Mgh = \\frac{1}{2}Mv^2 + \\frac{1}{2}(${c}MR^2)(v/R)^2 = \\frac{1}{2}(${(1 + c).toFixed(2)})Mv^2\\). Solving gives \\(v = \\sqrt{\\frac{2(10)(${h})}{${(1 + c).toFixed(2)}}} = ${v}\\,\\text{m/s}\\).`,
      solAr: `من حفظ الطاقة الميكانيكية \\(v = \\sqrt{2gh/(1+${c})} = ${v}\\,\\text{m/s}\\).`,
      fig: i < 2 ? { type: 'bars', title: `Energy Split for ${sEn} (c=${c})`, bars: [{ label: 'K_trans (%)', value: Math.round(100 / (1 + c)) }, { label: 'K_rot (%)', value: Math.round((100 * c) / (1 + c)) }] } : undefined,
    };
  }],
  ['hard', 'Unit 7 · SHM', (i) => {
    const m = [0.5, 1.0, 2.0, 4.0, 8.0][i]; const k = 50 * (i + 1); const A = 0.2;
    const w = Math.sqrt(k / m); const T = ((2 * Math.PI) / w).toFixed(2); const vmax = (w * A).toFixed(2);
    return {
      qEn: `${i < 2 ? 'Using the SHM sinusoidal displacement curve shown, a' : 'A'} \\(${m}\\,\\text{kg}\\) glider attached to a horizontal spring (\\(k = ${k}\\,\\text{N/m}\\)) oscillates in simple harmonic motion with amplitude \\(A = 0.20\\,\\text{m}\\). Determine its period \\(T\\) and maximum speed \\(v_{\\max}\\).`,
      qAr: `يتذبذب جسم كتلته \\(${m}\\,\\text{kg}\\) متصل بنابض ثابته \\(k = ${k}\\,\\text{N/m}\\) بحركة توافقية بسيطة سعتها \\(0.20\\,\\text{m}\\). أوجد الزمن الدوري والسرعة القصوى.`,
      solEn: `Compute angular frequency \\(\\omega = \\sqrt{k/m} = \\sqrt{${k}/${m}} = ${w.toFixed(2)}\\,\\text{rad/s}\\). Period is \\(T = 2\\pi/\\omega = ${T}\\,\\text{s}\\) (independent of amplitude), and maximum speed at equilibrium is \\(v_{\\max} = \\omega A = (${w.toFixed(2)})(0.20) = ${vmax}\\,\\text{m/s}\\).`,
      solAr: `التردد الزاوي \\(\\omega = ${w.toFixed(2)}\\,\\text{rad/s}\\) فيكون الزمن الدوري \\(T = ${T}\\,\\text{s}\\) وأقصى سرعة \\(v_{\\max} = ${vmax}\\,\\text{m/s}\\).`,
      fig: i < 2 ? { type: 'sinusoid', amplitude: 0.2, period: parseFloat(T), title: `SHM x(t) (T = ${T} s, A = 0.20 m)` } : undefined,
    };
  }],
  ['hard', 'Unit 8 · Fluids & Bernoulli', (i) => {
    const rRatio = [2, 2.5, 3, 2, 3][i]; const v1 = 1 + i * 0.5; const v2 = +(v1 * rRatio * rRatio).toFixed(2);
    const dP = +(0.5 * 1000 * (v2 * v2 - v1 * v1) / 1000).toFixed(1);
    return {
      qEn: `${i < 2 ? 'Referring to the Venturi speed-pressure comparison shown, water' : 'Water'} (\\(\\rho = 1000\\,\\text{kg/m}^3\\)) flows horizontally at \\(v_1 = ${v1.toFixed(1)}\\,\\text{m/s}\\) through a pipe whose radius narrows by a factor of \\(${rRatio}\\). Find the narrowed throat speed \\(v_2\\) and the Venturi pressure drop \\(\\Delta P = P_1 - P_2\\) in kPa.`,
      qAr: `يتدفق الماء أفقياً بسرعة \\(v_1 = ${v1.toFixed(1)}\\,\\text{m/s}\\) داخل أنبوب يضيق نصف قطره بمقدار \\(${rRatio}\\) مرات. احسب السرعة في الاختناق وهبوط الضغط \\(\\Delta P\\) بوحدة kPa.`,
      solEn: `Continuity \\(A_1 v_1 = A_2 v_2\\) scales speed with the square of the radius ratio: \\(v_2 = ${v1.toFixed(1)}(${rRatio})^2 = ${v2}\\,\\text{m/s}\\). Applying horizontal Bernoulli's equation gives \\(\\Delta P = \\frac{1}{2}\\rho(v_2^2 - v_1^2) = 500(${v2}^2 - ${v1.toFixed(1)}^2) = ${dP}\\,\\text{kPa}\\).`,
      solAr: `من الاستمرارية \\(v_2 = ${v1.toFixed(1)}(${rRatio})^2 = ${v2}\\,\\text{m/s}\\) ومن معادلة برنولي ينخفض الضغط بمقدار \\(\\Delta P = ${dP}\\,\\text{kPa}\\).`,
      fig: i < 2 ? { type: 'bars', title: `Venturi Speed Boost (r1/r2 = ${rRatio})`, bars: [{ label: 'v1 (m/s)', value: v1 }, { label: 'v2 (m/s)', value: v2 }] } : undefined,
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

writeApSciTrack(APPHYS1_CFG, UNITS, practiceRaw, APPHYS1_LINKS);
