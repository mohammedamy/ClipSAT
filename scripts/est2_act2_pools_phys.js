'use strict';

const H = require('./est2_act2_sci_bank_helpers');

const EST2_DOMAINS = {
  'est2phys-mechanics-kinematics': 'Kinematics, Vectors & Projectiles (الحركة والمتجهات والمقذوفات)',
  'est2phys-dynamics-gravitation': 'Dynamics, Equilibrium & Gravitation (الديناميكا والاتزان والجاذبية)',
  'est2phys-energy-momentum': 'Work, Energy & Momentum (الشغل والطاقة والزخم)',
  'est2phys-waves-optics': 'Waves, Acoustics & Ray Optics (الموجات والصوت والبصريات)',
  'est2phys-electricity-circuits': 'Electrostatics, Capacitance & DC Circuits (الكهرباء والمكثفات والدوائر)',
  'est2phys-magnetism-induction': 'Magnetism, Faraday Induction & AC (المغناطيسية والحث والتيار المتردد)',
  'est2phys-thermal-fluids': 'Fluids, Ideal Gases & Thermodynamics (الموائع والغازات والديناميكا الحرارية)',
  'est2phys-modern-nuclear': 'Quantum, Relativity & Nuclear Physics (الكم والنسبية والنووية)',
};

const ACT2_DOMAINS = {
  'act2phys-kinematics-vectors': 'Motion Diagrams & Projectile Analysis (مخططات الحركة وتحليل المقذوفات)',
  'act2phys-forces-rotational': 'Forces, Torque & Orbital Motion (القوى والعزم والحركة المدارية)',
  'act2phys-work-energy-oscillations': 'Energy, Collisions & Harmonic Oscillations (الطاقة والتصادمات والاهتزازات)',
  'act2phys-waves-sound-light': 'Wave Interference, Doppler & Optics (التداخل ودوبلر والانكسار)',
  'act2phys-electrostatics-dc': 'Electrostatic Potential & DC Networks (الجهد الساكن ودوائر المقاومات)',
  'act2phys-electromagnetism': 'Magnetic Forces, Induction & Transformers (المغناطيسية والحث والمحولات)',
  'act2phys-thermodynamics-matter': 'Buoyancy, Fluids & Heat Cycles (الطفو والموائع والدورات الحرارية)',
  'act2phys-quantum-atomic': 'Photoelectric, Bohr Spectra & Nuclear Decay (الكم والأطياف والنشاط الإشعاعي)',
};

function roundNice(val, dp = 4) {
  if (Math.abs(val) < 1e-12) return 0;
  const f = Math.pow(10, dp);
  return Math.round(val * f) / f;
}

function makeDecCert(exprPy, val, scale = 1000) {
  const r = roundNice(val, 4);
  if (Number.isInteger(r)) return H.makeSympyIntCert(exprPy, r);
  const num = Math.round(r * scale);
  const g = H.gcd(num, scale);
  return H.makeSympyRatCert(exprPy, num / g, scale / g);
}

function makeUniqueAlts(val, cands) {
  const rv = roundNice(val, 4);
  const used = [rv];
  const out = [];
  const tryAdd = (raw) => {
    if (out.length >= 3) return;
    const c = roundNice(raw, 4);
    if (!Number.isFinite(c) || c < 0) return;
    if (used.some((u) => Math.abs(u - c) < 1e-6)) return;
    used.push(c);
    const tex = `\\(${c}\\)`;
    out.push([tex, tex]);
  };
  for (const c of cands) tryAdd(c);
  const step = Number.isInteger(rv) ? 1 : 0.5;
  for (let m = 1; out.length < 3 && m < 40; m++) {
    tryAdd(rv + m * step);
    if (out.length < 3) tryAdd(Math.max(0.1, rv - m * step));
  }
  return out;
}

function finalizeChapter(pfx, domainMap, chId, items) {
  if (items.length !== 160) {
    throw new Error(`${chId}: expected 160 items, got ${items.length}`);
  }
  const counts = { easy: 0, medium: 0, hard: 0 };
  items.forEach((it) => counts[it.spec.difficulty]++);
  if (counts.easy !== 54 || counts.medium !== 53 || counts.hard !== 53) {
    throw new Error(`${chId}: invalid difficulty split ${JSON.stringify(counts)}`);
  }
  return items.map(({ spec, sub }, idx) => {
    const fn = spec.val != null ? H.makeSciNum : H.makeSciConcept;
    return fn(pfx, domainMap, true, chId, idx, sub, spec);
  });
}

// Shared distinct scenario descriptors so each item in an 8-item family has unique wording & <0.35 Jaccard
const EST2_OPENERS = [
  (act, ctx) => `Consulting the calibration table recorded for ${act} ${ctx},`,
  (act, ctx) => `As illustrated in the engineering curve obtained from ${act} ${ctx},`,
  (act, ctx) => `During an EST performance benchmark, ${act} operates ${ctx}:`,
  (act, ctx) => `Telemetry sensors tracking ${act} ${ctx} provide the following measurements:`,
  (act, ctx) => `Referring to the operational data table logged by ${act} ${ctx},`,
  (act, ctx) => `Inspecting the diagnostic graph captured while ${act} runs ${ctx},`,
  (act, ctx) => `Consider a field trial in which ${act} functions ${ctx} as specified:`,
  (act, ctx) => `Engineers calibrating ${act} ${ctx} monitor the exact parameters below:`,
];

const EST2_OPENERS_AR = [
  (act, ctx) => `بالرجوع إلى جدول المعايرة المسجّل لحركة ${act} ${ctx}،`,
  (act, ctx) => `كما يوضح المنحنى البياني الهندسي الخاص بـ ${act} ${ctx}،`,
  (act, ctx) => `خلال اختبار أداء هندسي يعمل فيه ${act} ${ctx}،`,
  (act, ctx) => `سجّلت مستشعرات القياس عن بُعد لـ ${act} ${ctx} القيم التالية:`,
  (act, ctx) => `وفق جدول البيانات التشغيلية المرصود من ${act} ${ctx}،`,
  (act, ctx) => `من قراءة الرسم البياني التشخيصي أثناء تشغيل ${act} ${ctx}،`,
  (act, ctx) => `افترض تجربة ميدانية يعمل فيها ${act} ${ctx} وفق المعطيات الآتية:`,
  (act, ctx) => `يرصد المهندسون أثناء ضبط ${act} ${ctx} القياسات الدقيقة الآتية:`,
];

const ACT2_OPENERS = [
  (act, ctx) => `From the Session 1 experimental data table collected with ${act} ${ctx},`,
  (act, ctx) => `Inspecting the laboratory graph plotted from ${act} ${ctx},`,
  (act, ctx) => `In a controlled two-session lab investigation using ${act} ${ctx},`,
  (act, ctx) => `Digital probes attached to ${act} ${ctx} capture the measurements below:`,
  (act, ctx) => `Using the lab log table recorded on ${act} ${ctx},`,
  (act, ctx) => `Examining the curve generated by ${act} ${ctx} during Session 2,`,
  (act, ctx) => `Suppose a physics student configures ${act} ${ctx} with these parameters:`,
  (act, ctx) => `Lab partners verifying ${act} ${ctx} obtain the exact readings stated here:`,
];

const ACT2_OPENERS_AR = [
  (act, ctx) => `من جدول البيانات التجريبية في المختبر باستخدام ${act} ${ctx}،`,
  (act, ctx) => `بفحص المنحنى البياني المخبري المرسوم من ${act} ${ctx}،`,
  (act, ctx) => `في استقصاء معملي منضبط يعتمد على ${act} ${ctx}،`,
  (act, ctx) => `رصدت المجسات الرقمية المتصلة بـ ${act} ${ctx} القياسات التالية:`,
  (act, ctx) => `بالاعتماد على جدول السجل المخبري المسجّل لـ ${act} ${ctx}،`,
  (act, ctx) => `من خلال المنحنى الناتج عن تشغيل ${act} ${ctx} في الجلسة الثانية،`,
  (act, ctx) => `افترض أن طالباً ضبط ${act} ${ctx} وفق القيم الآتية:`,
  (act, ctx) => `حصل باحثان يتحققان من ${act} ${ctx} على القراءات الدقيقة الآتية:`,
];

const EST2_ASKS = [
  (what, unit) => `Calculate ${what} in ${unit}.`,
  (what, unit) => `What is ${what}, expressed in ${unit}?`,
  (what, unit) => `Determine the resulting value of ${what} in ${unit}.`,
  (what, unit) => `Compute the numerical magnitude of ${what} in ${unit}.`,
  (what, unit) => `Find ${what} in ${unit} using calculator precision.`,
  (what, unit) => `Evaluate ${what} cleanly in ${unit}.`,
  (what, unit) => `What exact value (in ${unit}) represents ${what}?`,
  (what, unit) => `Report the calculated quantity for ${what} in ${unit}.`,
];

const EST2_ASKS_AR = [
  (what, unit) => `احسب ${what} بوحدة ${unit}.`,
  (what, unit) => `ما مقدار ${what} معبّراً عنه بوحدة ${unit}؟`,
  (what, unit) => `حدد القيمة الناتجة لـ ${what} بوحدة ${unit}.`,
  (what, unit) => `أوجد المقدار العددي لـ ${what} بوحدة ${unit}.`,
  (what, unit) => `استخرج ${what} بوحدة ${unit} بدقة الحاسبة.`,
  (what, unit) => `قيّم مقدار ${what} بوحدة ${unit}.`,
  (what, unit) => `أي قيمة بوحدة ${unit} تمثل ${what}؟`,
  (what, unit) => `سجّل القيمة المحسوبة لـ ${what} بوحدة ${unit}.`,
];

const ACT2_ASKS = [
  (what, unit) => `Based on these lab readings, what is ${what} in ${unit}?`,
  (what, unit) => `Calculate the experimental value of ${what} in ${unit}.`,
  (what, unit) => `Which answer matches ${what} in ${unit}?`,
  (what, unit) => `Determine ${what} (in ${unit}) for this trial.`,
  (what, unit) => `Compute ${what} in ${unit} from the recorded session data.`,
  (what, unit) => `Find the resulting ${what} in ${unit}.`,
  (what, unit) => `Evaluate ${what} measured in ${unit} for this setup.`,
  (what, unit) => `What value should the student report for ${what} in ${unit}?`,
];

const ACT2_ASKS_AR = [
  (what, unit) => `بناءً على هذه القراءات المخبرية، ما قيمة ${what} بوحدة ${unit}؟`,
  (what, unit) => `احسب القيمة التجريبية لـ ${what} بوحدة ${unit}.`,
  (what, unit) => `أي خيار يطابق ${what} بوحدة ${unit}؟`,
  (what, unit) => `حدد ${what} بوحدة ${unit} لهذه التجربة.`,
  (what, unit) => `استنتج ${what} بوحدة ${unit} من بيانات الجلسة المسجّلة.`,
  (what, unit) => `أوجد مقدار ${what} الناتج بوحدة ${unit}.`,
  (what, unit) => `احسب ${what} مقاساً بوحدة ${unit} لهذه التهيئة.`,
  (what, unit) => `ما القيمة التي يجب أن يسجلها الطالب لـ ${what} بوحدة ${unit}؟`,
];

function makeTablePair(idTag, capEn, capAr, hEn, hAr, rEn, rAr) {
  return H.figTable(`${capEn} (${idTag})`, `${capAr} (${idTag})`, hEn, hAr, rEn, rAr);
}

// ═════════════════════════════════════════════════════════════════════════════
// PART A: EST II PHYSICS (est2phys) — 8 Chapters × 160 = 1,280 Items
// ═════════════════════════════════════════════════════════════════════════════

function buildEst2Ch1() {
  const out = [];
  const push = (spec, sub) => out.push({ sub, spec });

  const actors = [
    ['a high-speed maglev prototype', 'نموذج قطار مغناطيسي فائق السرعة', 'on an enclosed linear track', 'على مسار خطي مغلق'],
    ['an autonomous launch sled', 'زلاجة إطلاق ذاتية القيادة', 'along a flat desert test strip', 'على مدرج اختبار صحراوي مستوٍ'],
    ['a robotic gantry carrier', 'عربة رافعة روبوتية', 'across a calibrated steel rail', 'على سكة فولاذية معايرة'],
    ['a heavy electric locomotive', 'قاطرة كهربائية ثقيلة', 'along a straight rail corridor', 'في ممر سكك مستقيم'],
    ['a wind-tunnel test carriage', 'عربة نفق هوائي', 'inside an instrumentation bay', 'داخل منصة قياس هوائية'],
    ['a cargo sorting shuttle', 'مركبة فرز آلية', 'between laser timing gates', 'بين بوابتين ليزريتين'],
    ['an aerospace braking bogie', 'عربة كبح فضائية', 'along a dry concrete runway', 'على مدرج خرساني جاف'],
    ['a precision servo glider', 'منزلقة سيرفو دقيقة', 'over an air-bearing bench', 'فوق منضدة هوائية مصقولة'],
  ];

  // F1 (Easy, 8): v_f = v_0 + a*t (decimals)
  for (let k = 0; k < 8; k++) {
    const v0 = 4.5 + k * 1.5;
    const a = 1.5 + (k % 4) * 0.5;
    const t = 4 + (k % 3) * 2;
    const vf = roundNice(v0 + a * t);
    const [aE, aA, cE, cA] = actors[k];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E1F1-${k}`, 'EST Velocity Calibration Table', 'جدول معايرة السرعة', ['Metric', 'Reading'], ['المتغير', 'القراءة'], [['Initial v0 (m/s)', String(v0)], ['Accel a (m/s^2)', String(a)], ['Time t (s)', String(t)]], [['السرعة الابتدائية', String(v0)], ['التسارع', String(a)], ['الزمن', String(t)]])
      : (k === 1 || k === 5)
        ? H.figPlot(`EST Linear Velocity-Time Graph (v0=${v0}, a=${a})`, `منحنى السرعة والزمن الخطي (${v0}، ${a})`, [0, t + 1], [0, vf + 5], [`${v0} + ${a}*x`], [[0, v0], [t, vf]])
        : (k === 3 || k === 6)
          ? H.figBars(`Acceleration Trial Inputs (Case E1A-${k + 1})`, `مدخلات التسارع (حالة ${k + 1})`, ['v0 (m/s)', 'a (m/s^2)', 't (s)'], ['السرعة الابتدائية', 'التسارع', 'الزمن'], [v0, a, t])
          : {};
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](aE, cE)} initial speed is \\(v_0 = ${v0}\\text{ m/s}\\) under uniform acceleration \\(a = ${a}\\text{ m/s}^2\\) over \\(t = ${t}\\text{ s}\\). ${EST2_ASKS[k]('its final velocity', '\\(\\text{m/s}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](aA, cA)} تبلغ السرعة الابتدائية \\(v_0 = ${v0}\\text{ m/s}\\) بتسارع منتظم \\(a = ${a}\\text{ m/s}^2\\) لمدة \\(t = ${t}\\text{ s}\\). ${EST2_ASKS_AR[k]('السرعة النهائية', '\\(\\text{m/s}\\)')}`,
      val: vf,
      alts: makeUniqueAlts(vf, [v0 + a + t, a * t, vf + 3, vf - 2]),
      solEn: `Apply the first uniform-acceleration equation: \\(v_f = v_0 + at = ${v0} + (${a})(${t}) = ${vf}\\text{ m/s}\\).`,
      solAr: `بتطبيق معادلة الحركة الأولى: \\(v_f = v_0 + at = ${v0} + (${a})(${t}) = ${vf}\\text{ m/s}\\).`,
      hintsEn: ['Recall v_f = v_0 + a t for constant acceleration.', `Multiply acceleration ${a} by duration ${t}, then add ${v0}.`, 'Check that final speed exceeds initial speed because acceleration is positive.'],
      hintsAr: ['استخدم معادلة السرعة والزمن \\(v_f = v_0 + at\\).', `اضرب التسارع \\(${a}\\) في الزمن \\(${t}\\) ثم أضف \\(${v0}\\).`, 'تأكد أن السرعة النهائية أكبر من الابتدائية لأن التسارع موجب.'],
      sympy_cert: makeDecCert(`sp.Rational(${Math.round(v0 * 10)},10) + sp.Rational(${Math.round(a * 10)},10)*(${t})`, vf),
      ...fig,
    }, 'kin-vf');
  }

  // F2 (Easy, 8): d = v0*t + 0.5*a*t^2
  for (let k = 0; k < 8; k++) {
    const v0 = 2.5 + k * 0.5;
    const a = 1.2 + (k % 4) * 0.4;
    const t = 5;
    const d = roundNice(v0 * t + 0.5 * a * t * t);
    const [aE, aA, cE, cA] = actors[(k + 2) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E1F2-${k}`, 'EST Displacement Run Table', 'جدول إزاحة التشغيل', ['Initial Speed', 'Accel', 'Elapsed t'], ['السرعة الأولية', 'التسارع', 'الزمن'], [[`${v0} m/s`, `${a} m/s^2`, `${t} s`]], [[`${v0}`, `${a}`, `${t}`]])
      : (k === 1 || k === 5)
        ? H.figPlot(`EST Quadratic Position Curve (a=${a})`, `منحنى الموقع التربيعي (${a})`, [0, t + 1], [0, d + 6], [`${v0}*x + ${0.5 * a}*x*x`], [[t, d]])
        : (k === 3 || k === 6)
          ? H.figNumberline(`Track Milestone Positions (0 to ${d} m)`, `مواضع المسار من الصفر حتى ${d} م`, 0, Math.ceil(d / 10) * 10 + 10, 10, [{ x: 0, label: 'Start' }, { x: v0 * t, label: 'v0*t' }], [{ x: 0, label: 'البداية' }, { x: v0 * t, label: 'جزء أول' }])
          : {};
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](aE, cE)} the unit starts at \\(${v0}\\text{ m/s}\\) and maintains \\(a = ${a}\\text{ m/s}^2\\) for \\(t = ${t}\\text{ s}\\). ${EST2_ASKS[k]('total displacement covered', '\\(\\text{m}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](aA, cA)} تنطلق الوحدة بسرعة \\(${v0}\\text{ m/s}\\) وتحافظ على تسارع \\(a = ${a}\\text{ m/s}^2\\) مدة \\(t = ${t}\\text{ s}\\). ${EST2_ASKS_AR[k]('الإزاحة الكلية المقطوعة', '\\(\\text{m}\\)')}`,
      val: d,
      alts: makeUniqueAlts(d, [v0 * t + a * t * t, v0 * t + 0.5 * a * t, d + 5, d - 4]),
      solEn: `Using \\(\\Delta x = v_0 t + \\frac{1}{2}at^2 = (${v0})(${t}) + 0.5(${a})(${t}^2) = ${v0 * t} + ${roundNice(0.5 * a * t * t)} = ${d}\\text{ m}\\).`,
      solAr: `بتطبيق \\(\\Delta x = v_0 t + \\frac{1}{2}at^2 = ${v0 * t} + ${roundNice(0.5 * a * t * t)} = ${d}\\text{ m}\\).`,
      hintsEn: ['Select the displacement equation linking v_0, a, and t.', 'Square t = 5 before multiplying by 0.5*a.', 'Add the initial-velocity term v_0*t to the acceleration term.'],
      hintsAr: ['اختر معادلة الإزاحة بدلالة السرعة الابتدائية والتسارع والزمن.', 'ربّع الزمن أولاً ثم اضرب في نصف التسارع.', 'اجمع حد السرعة الابتدائية مع حد التسارع.'],
      sympy_cert: makeDecCert(`sp.Rational(${Math.round(v0 * 10)},10)*(${t}) + sp.Rational(1,2)*sp.Rational(${Math.round(a * 10)},10)*(${t})**2`, d),
      ...fig,
    }, 'kin-disp');
  }

  // F3 (Easy, 8): km/h <-> m/s conversions (exact decimals)
  for (let k = 0; k < 8; k++) {
    const ms = 12.5 + k * 2.5;
    const kmh = roundNice(ms * 3.6);
    const [aE, aA, cE, cA] = actors[(k + 4) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E1F3-${k}`, 'EST Highway Speed Conversion Table', 'جدول تحويل السرعة الدولية', ['Highway km/h', 'SI m/s'], ['السرعة كم/س', 'السرعة الدولية'], [[String(kmh), '?']], [[String(kmh), '؟']])
      : (k === 1 || k === 5 || k === 6)
        ? H.figBars(`Speedometer Telemetry (${kmh} km/h)`, `قراءة عداد السرعة (${kmh})`, ['Recorded (km/h)', 'Factor (×10)'], ['السرعة المسجلة', 'المعامل'], [kmh, 36])
        : {};
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](aE, cE)} onboard speedometers log \\(${kmh}\\text{ km/h}\\) steady transit speed. ${EST2_ASKS[k]('this speed converted to SI units', '\\(\\text{m/s}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](aA, cA)} يسجّل العداد سرعة ثابتة قدرها \\(${kmh}\\text{ km/h}\\). ${EST2_ASKS_AR[k]('هذه السرعة محوّلة للنظام الدولي', '\\(\\text{m/s}\\)')}`,
      val: ms,
      alts: makeUniqueAlts(ms, [kmh / 2, kmh * 0.25, ms + 4, ms - 3]),
      solEn: `Divide kilometers per hour by \\(3.6\\): \\(${kmh} \\div 3.6 = ${ms}\\text{ m/s}\\).`,
      solAr: `نقسم على معامل التحويل \\(3.6\\): \\(${kmh} \\div 3.6 = ${ms}\\text{ m/s}\\).`,
      hintsEn: ['1 km = 1000 m and 1 h = 3600 s.', 'Divide km/h by 3.6 to obtain m/s.', 'Check that m/s is numerically smaller than km/h.'],
      hintsAr: ['كل كيلومتر ١٠٠٠ متر والساعة ٣٦٠٠ ثانية.', 'اقسم القيمة على ٣٫٦ للتحويل إلى م/ث.', 'تأكد أن الناتج أصغر عدداً من القيمة الأصلية.'],
      sympy_cert: makeDecCert(`sp.Rational(${Math.round(kmh * 10)},10) / sp.Rational(36,10)`, ms),
      ...fig,
    }, 'kin-conv');
  }

  // F4 (Easy, 8): Free fall under g = 9.8 m/s^2 -> drop height h = 0.5 * 9.8 * t^2
  for (let k = 0; k < 8; k++) {
    const t = 1.5 + k * 0.5;
    const h = roundNice(4.9 * t * t);
    const [aE, aA, cE, cA] = actors[(k + 1) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E1F4-${k}`, 'Drop Tower Calibration Table', 'جدول برج السقوط الحر', ['Drop Time (s)', 'g (m/s^2)', 'Height (m)'], ['زمن السقوط', 'الجاذبية', 'الارتفاع'], [[String(t), '9.8', '?']], [[String(t), '9.8', '؟']])
      : (k === 1 || k === 5 || k === 3)
        ? H.figPlot(`Free-Fall Distance Curve (g=9.8, t=${t}s)`, `منحنى مسافة السقوط الحر (زمن ${t})`, [0, t + 1], [0, h + 15], ['4.9*x*x'], [[t, h]])
        : {};
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](aE, cE)} a steel sensor capsule drops from rest (\\(g = 9.8\\text{ m/s}^2\\)) and strikes the pad after \\(${t}\\text{ s}\\). ${EST2_ASKS[k]('the vertical drop height', '\\(\\text{m}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](aA, cA)} أُسقطت كبسولة استشعار من السكون (\\(g = 9.8\\text{ m/s}^2\\)) فوصلت الأرض بعد \\(${t}\\text{ s}\\). ${EST2_ASKS_AR[k]('الارتفاع الرأسي للسقوط', '\\(\\text{m}\\)')}`,
      val: h,
      alts: makeUniqueAlts(h, [9.8 * t, 9.8 * t * t, h + 6, h - 4]),
      solEn: `From rest, \\(h = \\frac{1}{2}gt^2 = 4.9(${t})^2 = ${h}\\text{ m}\\).`,
      solAr: `من السكون \\(h = \\frac{1}{2}(9.8)(${t})^2 = ${h}\\text{ m}\\).`,
      hintsEn: ['Initial vertical velocity is zero when dropped from rest.', 'Use h = 0.5 * 9.8 * t^2.', 'Square t before multiplying by 4.9.'],
      hintsAr: ['السرعة الابتدائية عند الإفلات تساوي صفراً.', 'استخدم العلاقة \\(h = 4.9 t^2\\).', 'ربّع الزمن أولاً ثم اضرب في ٤٫٩.'],
      sympy_cert: makeDecCert(`sp.Rational(49,10) * sp.Rational(${Math.round(t * 10)},10)**2`, h),
      ...fig,
    }, 'kin-fall');
  }

  // F5 (Easy, 8): Vector components Fx = F cos(60) or Fy = F sin(30)
  for (let k = 0; k < 8; k++) {
    const F = 25 + k * 7;
    const isCos60 = k % 2 === 0;
    const comp = roundNice(F * 0.5);
    const [aE, aA, cE, cA] = actors[(k + 3) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E1F5-${k}`, 'Vector Projection Table', 'جدول تحليل المتجهات', ['Magnitude F (N)', 'Angle (deg)', 'Component'], ['مقدار المتجه', 'الزاوية', 'المركبة'], [[String(F), isCos60 ? '60' : '30', '?']], [[String(F), isCos60 ? '60' : '30', '؟']])
      : (k === 1 || k === 3 || k === 6)
        ? H.figBars(`Vector Magnitude Parameter (F=${F}N)`, `معطيات تحليل المتجه (${F})`, ['Total F (N)', 'Angle (deg)'], ['المقدار الكلي', 'الزاوية'], [F, isCos60 ? 60 : 30])
        : {};
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](aE, cE)} a tow cable pulls at \\(${F}\\text{ N}\\) angled \\(${isCos60 ? 60 : 30}^\\circ\\) above horizontal. ${EST2_ASKS[k](isCos60 ? 'its horizontal component' : 'its vertical component', '\\(\\text{N}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](aA, cA)} يسحب كابل بقوة \\(${F}\\text{ N}\\) تميل بزاوية \\(${isCos60 ? 60 : 30}^\\circ\\) فوق الأفقي. ${EST2_ASKS_AR[k](isCos60 ? 'مركبته الأفقية' : 'مركبته الرأسية', '\\(\\text{N}\\)')}`,
      val: comp,
      alts: makeUniqueAlts(comp, [F, roundNice(F * 0.866, 2), comp + 5, comp - 3]),
      solEn: `${isCos60 ? 'Horizontal' : 'Vertical'} projection equals \\(${F}\\times 0.5 = ${comp}\\text{ N}\\).`,
      solAr: `المركبة المطلوبة تساوي \\(${F} \\times 0.5 = ${comp}\\text{ N}\\).`,
      hintsEn: ['Recall cos(60°) = sin(30°) = 0.5.', 'Multiply total vector magnitude by 0.5.', 'A single component cannot exceed total magnitude.'],
      hintsAr: ['تذكر أن \\(\\cos 60^\\circ = \\sin 30^\\circ = 0.5\\).', 'اضرب مقدار القوة في نصف.', 'المركبة أصغر دائماً من مقدار المحصلة.'],
      sympy_cert: makeDecCert(`(${F}) * ${isCos60 ? 'sp.cos(sp.pi/3)' : 'sp.sin(sp.pi/6)'}`, comp),
      ...fig,
    }, 'kin-comp');
  }

  // F6 (Medium, 8): Braking distance d = v0^2 / (2*|a|)
  for (let k = 0; k < 8; k++) {
    const v0 = 18 + k * 3;
    const dec = 4 + (k % 4) * 2;
    const dist = roundNice((v0 * v0) / (2 * dec));
    const [aE, aA, cE, cA] = actors[(k + 5) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E1F6-${k}`, 'EST Emergency Braking Table', 'جدول الكبح الطارئ', ['Entry v0 (m/s)', 'Decel |a| (m/s^2)', 'Stop d (m)'], ['سرعة الدخول', 'التباطؤ', 'المسافة'], [[String(v0), String(dec), '?']], [[String(v0), String(dec), '؟']])
      : (k === 2 || k === 5 || k === 6)
        ? H.figPlot(`Deceleration Velocity Curve (v0=${v0}, a=-${dec})`, `منحنى التباطؤ الخطي (${v0}، ${dec})`, [0, Math.ceil(v0 / dec) + 1], [0, v0 + 4], [`${v0} - ${dec}*x`], [[0, v0], [roundNice(v0 / dec, 2), 0]])
        : {};
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](aE, cE)} brakes apply steady deceleration \\(${dec}\\text{ m/s}^2\\) from initial entry speed \\(${v0}\\text{ m/s}\\) until complete halt. ${EST2_ASKS[k]('the required stopping distance', '\\(\\text{m}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](aA, cA)} تؤثر المكابح بتباطؤ منتظم \\(${dec}\\text{ m/s}^2\\) بدءاً من سرعة \\(${v0}\\text{ m/s}\\) حتى التوقف التام. ${EST2_ASKS_AR[k]('مسافة التوقف اللازمة', '\\(\\text{m}\\)')}`,
      val: dist,
      alts: makeUniqueAlts(dist, [roundNice((v0 * v0) / dec, 2), roundNice(v0 / dec, 2), dist + 8, dist - 6]),
      solEn: `Setting \\(v_f = 0\\) in \\(v_f^2 = v_0^2 - 2|a|d\\) yields \\(d = \\frac{${v0}^2}{2(${dec})} = ${dist}\\text{ m}\\).`,
      solAr: `بتصفير السرعة النهائية: \\(d = \\frac{${v0}^2}{2(${dec})} = ${dist}\\text{ m}\\).`,
      hintsEn: ['Time is omitted, so apply v_f² = v_0² + 2ad.', 'Set v_f = 0 and a = -' + dec + '.', 'Divide v_0² by 2*|a|.'],
      hintsAr: ['استخدم المعادلة الخالية من الزمن \\(v_f^2 = v_0^2 + 2ad\\).', 'ضع السرعة النهائية صفراً والتسارع سالباً.', 'اقسم مربع السرعة على ضعف التباطؤ.'],
      sympy_cert: makeDecCert(`(${v0})**2 / (2*(${dec}))`, dist),
      ...fig,
    }, 'kin-brake');
  }

  // F7 (Medium, 8): Orthogonal 2D vector resultant (Pythagorean triples scaled cleanly)
  const pyTriples = [[5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [10, 24, 26], [15, 20, 25], [7, 24, 25], [18, 24, 30]];
  for (let k = 0; k < 8; k++) {
    const [px, py, pr] = pyTriples[k];
    const [aE, aA, cE, cA] = actors[(k + 6) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E1F7-${k}`, 'Orthogonal Navigation Vector Table', 'جدول الإزاحات المتعامدة', ['East Leg (m)', 'North Leg (m)', 'Net (m)'], ['الشرق', 'الشمال', 'المحصلة'], [[String(px), String(py), '?']], [[String(px), String(py), '؟']])
      : H.figTriangle(`Orthogonal Vector Legs (${px} m, ${py} m)`, `مثلث الإزاحتين المتعامدتين (${px}، ${py})`, [[0, 0], [px, 0], [px, py]], [String(px), String(py), '?'], ['', '90°', ''], 1);
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](aE, cE)} the guidance path executes \\(${px}\\text{ m}\\) east followed by \\(${py}\\text{ m}\\) north as drawn. ${EST2_ASKS[k]('the straight-line resultant displacement', '\\(\\text{m}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](aA, cA)} ينفذ المسار الملاحي \\(${px}\\text{ m}\\) شرقاً متبوعاً بـ \\(${py}\\text{ m}\\) شمالاً. ${EST2_ASKS_AR[k]('مقدار الإزاحة المحصلة المستقيمة', '\\(\\text{m}\\)')}`,
      val: pr,
      alts: makeUniqueAlts(pr, [px + py, Math.abs(py - px), pr + 3, pr - 2]),
      solEn: `Perpendicular displacements combine via Pythagoras: \\(R = \\sqrt{${px}^2 + ${py}^2} = ${pr}\\text{ m}\\).`,
      solAr: `المتجهان متعامدان فتكون المحصلة \\(R = \\sqrt{${px}^2 + ${py}^2} = ${pr}\\text{ m}\\).`,
      hintsEn: ['East and north legs meet at 90 degrees.', 'Compute sqrt(x² + y²).', 'Hypotenuse exceeds each leg but is less than their sum.'],
      hintsAr: ['الشرق والشمال متعامدان بزاوية قائمة.', 'طبّق نظرية فيثاغورس على الضلعين.', 'الوتر أكبر من كل ضلع وأصغر من مجموعهما.'],
      sympy_cert: H.makeSympyIntCert(`sp.sqrt((${px})**2 + (${py})**2)`, pr),
      ...fig,
    }, 'kin-vec2d');
  }

  // F8 (Medium, 8): Horizontal projectile drop from height h = 4.9 * t^2 -> range R = vx * t
  for (let k = 0; k < 8; k++) {
    const t = 2 + (k % 4);
    const h = roundNice(4.9 * t * t);
    const vx = 14 + k * 2.5;
    const R = roundNice(vx * t);
    const [aE, aA, cE, cA] = actors[(k + 7) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E1F8-${k}`, 'Cliff Launch Drop Table', 'جدول القذف الأفقي من ارتفاع', ['Cliff Height (m)', 'Horizontal v_x (m/s)', 'g (m/s^2)'], ['الارتفاع', 'السرعة الأفقية', 'الجاذبية'], [[String(h), String(vx), '9.8']], [[String(h), String(vx), '9.8']])
      : (k === 1 || k === 3 || k === 6)
        ? H.figPlot(`Horizontal Projectile Curve (h=${h}, R=${R})`, `منحنى مسار القذف الأفقي (${h}، ${R})`, [0, R + 10], [0, h + 10], [`${h} - ${roundNice(4.9 / (vx * vx), 6)}*x*x`], [[0, h], [R, 0]])
        : {};
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](aE, cE)} a payload releases horizontally at \\(${vx}\\text{ m/s}\\) from height \\(${h}\\text{ m}\\) (\\(g = 9.8\\text{ m/s}^2\\)). ${EST2_ASKS[k]('its horizontal travel distance upon impact', '\\(\\text{m}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](aA, cA)} تنفصل حمولة أفقياً بسرعة \\(${vx}\\text{ m/s}\\) من ارتفاع \\(${h}\\text{ m}\\) (\\(g=9.8\\text{ m/s}^2\\)). ${EST2_ASKS_AR[k]('المسافة الأفقية عند ملامسة الأرض', '\\(\\text{m}\\)')}`,
      val: R,
      alts: makeUniqueAlts(R, [roundNice(vx * t * 2), roundNice(vx * (h / 9.8)), R + 10, R - 8]),
      solEn: `Drop duration \\(t = \\sqrt{2(${h})/9.8} = ${t}\\text{ s}\\), yielding horizontal reach \\(x = (${vx})(${t}) = ${R}\\text{ m}\\).`,
      solAr: `زمن السقوط \\(\\sqrt{2(${h})/9.8} = ${t}\\text{ s}\\)، إذن المدى الأفقي \\(${vx} \\times ${t} = ${R}\\text{ m}\\).`,
      hintsEn: ['Solve vertical free-fall time first via t = sqrt(2h/g).', 'Horizontal velocity remains constant while falling.', 'Multiply v_x by flight time t.'],
      hintsAr: ['احسب زمن السقوط أولاً من \\(t = \\sqrt{2h/g}\\).', 'السرعة الأفقية ثابتة طوال السقوط.', 'اضرب السرعة الأفقية في زمن السقوط.'],
      sympy_cert: makeDecCert(`sp.Rational(${Math.round(vx * 10)},10) * sp.sqrt(2*sp.Rational(${Math.round(h * 10)},10)/sp.Rational(98,10))`, R),
      ...fig,
    }, 'kin-hproj');
  }

  // F9 (Medium, 8): Piecewise v-t trapezoidal displacement
  for (let k = 0; k < 8; k++) {
    const v1 = 6 + k * 2;
    const t1 = 4;
    const t2 = 5 + (k % 3);
    const dx = roundNice(0.5 * t1 * v1 + t2 * v1);
    const [aE, aA, cE, cA] = actors[k];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E1F9-${k}`, 'Two-Stage Velocity Log Table', 'جدول الحركة على مرحلتين', ['Stage', 'Duration (s)', 'Speed Change'], ['المرحلة', 'المدة', 'السرعة'], [['Ramp', String(t1), `0 -> ${v1}`], ['Cruise', String(t2), String(v1)]], [['تسارع', String(t1), `0 -> ${v1}`], ['ثبات', String(t2), String(v1)]])
      : H.figBars(`Piecewise Speed Stage Inputs (${v1} m/s)`, `معطيات مرحلتي السرعة (${v1})`, ['Peak v (m/s)', 'Ramp t1 (s)', 'Cruise t2 (s)'], ['السرعة القصوى', 'زمن التسارع', 'زمن الثبات'], [v1, t1, t2]);
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](aE, cE)} velocity climbs linearly from rest to \\(${v1}\\text{ m/s}\\) in \\(${t1}\\text{ s}\\), then holds steady for \\(${t2}\\text{ s}\\). ${EST2_ASKS[k]('the total displacement over both segments', '\\(\\text{m}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](aA, cA)} تتزايد السرعة خطياً من الصفر إلى \\(${v1}\\text{ m/s}\\) خلال \\(${t1}\\text{ s}\\) ثم تثبت لمدة \\(${t2}\\text{ s}\\). ${EST2_ASKS_AR[k]('الإزاحة الكلية خلال المرحلتين', '\\(\\text{m}\\)')}`,
      val: dx,
      alts: makeUniqueAlts(dx, [(t1 + t2) * v1, t2 * v1, dx + 12, dx - 8]),
      solEn: `Sum triangle and rectangle areas under the velocity-time profile: \\(\\Delta x = \\frac{1}{2}(${t1})(${v1}) + (${t2})(${v1}) = ${dx}\\text{ m}\\).`,
      solAr: `مجموع مساحتي المثلث والمستطيل: \\(0.5(${t1})(${v1}) + (${t2})(${v1}) = ${dx}\\text{ m}\\).`,
      hintsEn: ['Area under a v-t curve equals displacement.', 'Add triangular ramp area to rectangular cruise area.', 'Avoid multiplying total time by peak speed directly.'],
      hintsAr: ['المساحة تحت منحنى السرعة والزمن تساوي الإزاحة.', 'اجمع مساحة مثلث التسارع مع مستطيل الثبات.', 'لا تضرب الزمن الكلي في السرعة القصوى لأنها بدأت من الصفر.'],
      sympy_cert: H.makeSympyIntCert(`sp.Rational(1,2)*(${t1})*(${v1}) + (${t2})*(${v1})`, dx),
      ...fig,
    }, 'kin-trap');
  }

  // F10 (Medium, 8): River crossing time & drift magnitude
  for (let k = 0; k < 8; k++) {
    const W = 90 + k * 30;
    const vb = 3 + (k % 3) * 1.5;
    const vr = 2 + (k % 4) * 0.5;
    const t = roundNice(W / vb);
    const drift = roundNice(vr * t);
    const [aE, aA, cE, cA] = actors[(k + 2) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E1F10-${k}`, 'Channel Drift Crossing Table', 'جدول عبور القناة المائية', ['Width (m)', 'Boat v_b (m/s)', 'Stream v_r (m/s)'], ['العرض', 'سرعة القارب', 'سرعة التيار'], [[String(W), String(vb), String(vr)]], [[String(W), String(vb), String(vr)]])
      : (k === 1 || k === 5)
        ? H.figBars(`Cross-Stream Velocity Vector Data (W=${W}m)`, `معطيات عبور المجرى (عرض ${W})`, ['Width/10 (m)', 'Boat v_b', 'Stream v_r'], ['العرض/١٠', 'القارب', 'التيار'], [W / 10, vb, vr])
        : {};
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](aE, cE)} an autonomous ferry aims perpendicular across a \\(${W}\\text{ m}\\) channel at \\(${vb}\\text{ m/s}\\) while the current flows downstream at \\(${vr}\\text{ m/s}\\). ${EST2_ASKS[k]('its downstream drift distance', '\\(\\text{m}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](aA, cA)} يتجه قارب آلي عمودياً عبر قناة عرضها \\(${W}\\text{ m}\\) بسرعة \\(${vb}\\text{ m/s}\\) مع تيار يجري بسرعة \\(${vr}\\text{ m/s}\\). ${EST2_ASKS_AR[k]('مسافة الانجراف مع التيار', '\\(\\text{m}\\)')}`,
      val: drift,
      alts: makeUniqueAlts(drift, [t, W, drift + 15, drift - 10]),
      solEn: `Crossing duration \\(t = \\frac{${W}}{${vb}} = ${t}\\text{ s}\\), producing downstream drift \\(d = (${vr})(${t}) = ${drift}\\text{ m}\\).`,
      solAr: `زمن العبور \\(${W}/${vb} = ${t}\\text{ s}\\)، إذن الانجراف \\(${vr} \\times ${t} = ${drift}\\text{ m}\\).`,
      hintsEn: ['Crossing time depends only on channel width and perpendicular boat speed.', 'Compute t = W / v_b.', 'Multiply crossing time by stream current speed v_r.'],
      hintsAr: ['يعتمد زمن العبور على العرض والسرعة العمودية فقط.', 'احسب الزمن بقسمة العرض على سرعة القارب.', 'اضرب الزمن في سرعة التيار.'],
      sympy_cert: makeDecCert(`sp.Rational(${Math.round(vr * 10)},10) * (${W}) / sp.Rational(${Math.round(vb * 10)},10)`, drift),
      ...fig,
    }, 'kin-river');
  }

  // F11 (Hard, 8): Harmonic mean average speed across equal outbound/return distance
  const speedPairs = [[30, 60, 40], [20, 30, 24], [40, 60, 48], [15, 30, 20], [36, 45, 40], [24, 40, 30], [30, 70, 42], [28, 42, 33.6]];
  for (let k = 0; k < 8; k++) {
    const [v1, v2, vavg] = speedPairs[k];
    const [aE, aA, cE, cA] = actors[(k + 3) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E1F11-${k}`, 'Round-Trip Transit Speed Table', 'جدول سرعات الذهاب والإياب', ['Leg', 'Speed (km/h)'], ['المرحلة', 'السرعة كم/س'], [['Outbound', String(v1)], ['Return', String(v2)]], [['الذهاب', String(v1)], ['الإياب', String(v2)]])
      : (k === 2 || k === 6)
        ? H.figBars(`Round-Trip Speed Profile (${v1} vs ${v2})`, `مقارنة سرعتي الذهاب والإياب (${v1}، ${v2})`, ['Outbound', 'Return'], ['الذهاب', 'الإياب'], [v1, v2])
        : {};
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](aE, cE)} a courier travels a straight corridor at \\(${v1}\\text{ km/h}\\) and returns the exact same distance at \\(${v2}\\text{ km/h}\\). ${EST2_ASKS[k]('the true round-trip average speed', '\\(\\text{km/h}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](aA, cA)} يقطع ناقل مسافة مستقيمة بسرعة \\(${v1}\\text{ km/h}\\) ويعود المسافة نفسها تماماً بسرعة \\(${v2}\\text{ km/h}\\). ${EST2_ASKS_AR[k]('السرعة القياسية المتوسطة للرحلة الكاملة', '\\(\\text{km/h}\\)')}`,
      val: vavg,
      alts: makeUniqueAlts(vavg, [roundNice((v1 + v2) / 2, 2), v1, v2, vavg + 5]),
      solEn: `For equal leg distances, harmonic mean applies: \\(v_{\\text{avg}} = \\frac{2(${v1})(${v2})}{${v1} + ${v2}} = ${vavg}\\text{ km/h}\\).`,
      solAr: `عند تساوي المسافتين نستخدم المتوسط التوافقي: \\(\\frac{2(${v1})(${v2})}{${v1}+${v2}} = ${vavg}\\text{ km/h}\\).`,
      hintsEn: ['Equal distances mean unequal travel times, so arithmetic mean fails.', 'Use v_avg = 2 v₁ v₂ / (v₁ + v₂).', 'Average speed always falls slightly below the arithmetic midpoint.'],
      hintsAr: ['تساوي المسافتين يعني اختلاف الزمنين، فلا تجمع وتقسم على ٢.', 'طبق المتوسط التوافقي \\(\\frac{2 v_1 v_2}{v_1 + v_2}\\).', 'الناتج أقل دائماً من المتوسط الحسابي.'],
      sympy_cert: makeDecCert(`2 * (${v1}) * (${v2}) / ((${v1}) + (${v2}))`, vavg),
      ...fig,
    }, 'kin-harm');
  }

  // F12 (Hard, 8): Angled projectile apex height H = (v0 * sin 30)^2 / (2*9.8) = v0^2 / 78.4 or 45 deg
  for (let k = 0; k < 8; k++) {
    const v0y = 14 + k * 7; // multiples of 7 -> v0y^2 / 19.6 is clean! 19.6 = 9.8 * 2
    const v0 = v0y * 2; // 30 deg launch
    const Hmax = roundNice((v0y * v0y) / 19.6);
    const [aE, aA, cE, cA] = actors[(k + 5) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E1F12-${k}`, 'Angled Ballistics Elevation Table', 'جدول إطلاق بزاوية مائلة', ['Launch v0 (m/s)', 'Angle (deg)', 'g (m/s^2)'], ['سرعة الإطلاق', 'الزاوية', 'الجاذبية'], [[String(v0), '30', '9.8']], [[String(v0), '30', '9.8']])
      : (k === 1 || k === 3 || k === 6)
        ? H.figPlot(`Projectile Vertical Elevation Curve (v0y=${v0y})`, `منحنى الارتفاع الرأسي للمقذوف (${v0y})`, [0, roundNice(2 * v0y / 9.8, 1) + 1], [0, Hmax + 8], [`${v0y}*x - 4.9*x*x`], [[roundNice(v0y / 9.8, 2), Hmax]])
        : {};
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](aE, cE)} an instrumented projectile launches at \\(${v0}\\text{ m/s}\\) inclined \\(30^\\circ\\) above level ground (\\(g = 9.8\\text{ m/s}^2\\)). ${EST2_ASKS[k]('its apex height above launch level', '\\(\\text{m}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](aA, cA)} أُطلق مقذوف بسرعة \\(${v0}\\text{ m/s}\\) بزاوية \\(30^\\circ\\) فوق سطح أفقي (\\(g=9.8\\text{ m/s}^2\\)). ${EST2_ASKS_AR[k]('أقصى ارتفاع يصل إليه', '\\(\\text{m}\\)')}`,
      val: Hmax,
      alts: makeUniqueAlts(Hmax, [roundNice((v0 * v0) / 19.6, 2), roundNice(v0y / 9.8, 2), Hmax + 12, Hmax - 7]),
      solEn: `Vertical launch component \\(v_{0y} = ${v0}\\sin 30^\\circ = ${v0y}\\text{ m/s}\\). Peak height equals \\(H = \\frac{${v0y}^2}{2(9.8)} = ${Hmax}\\text{ m}\\).`,
      solAr: `المركبة الرأسية \\(${v0y}\\text{ m/s}\\)، إذن أقصى ارتفاع \\(\\frac{${v0y}^2}{19.6} = ${Hmax}\\text{ m}\\).`,
      hintsEn: ['First isolate vertical velocity v_0y = v_0 sin 30°.', 'At peak height vertical speed drops to zero.', 'Evaluate v_0y² / (2 * 9.8).'],
      hintsAr: ['أوجد أولاً المركبة الرأسية \\(v_0 \\sin 30^\\circ\\).', 'عند القمة تنعدم المركبة الرأسية فقط.', 'احسب مربع المركبة الرأسية مقسوماً على ١٩٫٦.'],
      sympy_cert: makeDecCert(`((${v0})*sp.sin(sp.pi/6))**2 / (2*sp.Rational(98,10))`, Hmax),
      ...fig,
    }, 'kin-apex');
  }

  // F13 (Hard, 8): Opposite-direction overtaking / collision closure time
  for (let k = 0; k < 8; k++) {
    const d0 = 360 + k * 60;
    const vA = 14 + k * 2;
    const vB = 16 + (k % 4) * 4;
    const tMeet = roundNice(d0 / (vA + vB));
    const [aE, aA, cE, cA] = actors[(k + 1) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E1F13-${k}`, 'Opposing Track Closure Table', 'جدول تقارب مركبتين متقابلتين', ['Separation (m)', 'Speed A (m/s)', 'Speed B (m/s)'], ['المسافة الفاصلة', 'سرعة الأولى', 'سرعة الثانية'], [[String(d0), String(vA), String(vB)]], [[String(d0), String(vA), String(vB)]])
      : (k === 2 || k === 5)
        ? H.figNumberline(`Initial Track Separation (${d0} m)`, `المسافة الأولية على المسار (${d0} م)`, 0, d0 + 60, 120, [{ x: 0, label: `vA=${vA}` }, { x: d0, label: `vB=${vB}` }], [{ x: 0, label: 'أ' }, { x: d0, label: 'ب' }])
        : {};
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](aE, cE)} two test units separated by \\(${d0}\\text{ m}\\) depart simultaneously toward each other at steady \\(${vA}\\text{ m/s}\\) and \\(${vB}\\text{ m/s}\\). ${EST2_ASKS[k]('the elapsed time until they meet', '\\(\\text{s}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](aA, cA)} تنطلق وحدتا اختبار تفصلهما مسافة \\(${d0}\\text{ m}\\) نحو بعضهما بسرعتين ثابتتين \\(${vA}\\text{ m/s}\\) و\\(${vB}\\text{ m/s}\\). ${EST2_ASKS_AR[k]('الزمن اللازم للتقائهما', '\\(\\text{s}\\)')}`,
      val: tMeet,
      alts: makeUniqueAlts(tMeet, [roundNice(d0 / Math.max(2, Math.abs(vB - vA)), 2), roundNice(d0 / vA, 2), tMeet + 4, tMeet - 2]),
      solEn: `Combined closing speed equals \\(${vA} + ${vB} = ${vA + vB}\\text{ m/s}\\), so meeting time is \\(t = \\frac{${d0}}{${vA + vB}} = ${tMeet}\\text{ s}\\).`,
      solAr: `سرعة الاقتراب النسبية \\(${vA} + ${vB} = ${vA + vB}\\text{ m/s}\\)، إذن زمن الالتقاء \\(${d0}/${vA + vB} = ${tMeet}\\text{ s}\\).`,
      hintsEn: ['Opposite motion adds speeds to give relative closing rate.', 'Divide initial separation by (v_A + v_B).', 'Check that both positions add to total separation at time t.'],
      hintsAr: ['الحركة المتقابلة تجمع السرعتين لإيجاد سرعة التقارب.', 'اقسم المسافة الكلية على مجموع السرعتين.', 'تأكد أن مجموع مسافتيهما يساوي المسافة الابتدائية.'],
      sympy_cert: makeDecCert(`(${d0}) / ((${vA}) + (${vB}))`, tMeet),
      ...fig,
    }, 'kin-rel');
  }

  // F14 (Hard, 8): Upward vertical throw round-trip flight time T = 2*v0 / 9.8
  for (let k = 0; k < 8; k++) {
    const tUp = 1.5 + k * 0.5;
    const v0 = roundNice(9.8 * tUp);
    const tTot = roundNice(2 * tUp);
    const [aE, aA, cE, cA] = actors[(k + 7) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E1F14-${k}`, 'Vertical Flare Launch Table', 'جدول إطلاق رأسي للأعلى', ['Initial v0 (m/s)', 'g (m/s^2)', 'Round-Trip t (s)'], ['سرعة القذف', 'الجاذبية', 'الزمن الكلي'], [[String(v0), '9.8', '?']], [[String(v0), '9.8', '؟']])
      : (k === 1 || k === 3 || k === 6)
        ? H.figPlot(`Vertical Throw Velocity Graph (v0=${v0})`, `منحنى السرعة للرمي الرأسي (${v0})`, [0, tTot + 0.5], [-v0 - 5, v0 + 5], [`${v0} - 9.8*x`], [[tUp, 0]])
        : {};
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](aE, cE)} a flare fires vertically upward at \\(${v0}\\text{ m/s}\\) under \\(g = 9.8\\text{ m/s}^2\\). ${EST2_ASKS[k]('the complete round-trip airborne duration', '\\(\\text{s}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](aA, cA)} أُطلقت إشارة رأسياً للأعلى بسرعة \\(${v0}\\text{ m/s}\\) حيث \\(g = 9.8\\text{ m/s}^2\\). ${EST2_ASKS_AR[k]('زمن التحليق الكلي حتى العودة لنقطة الإطلاق', '\\(\\text{s}\\)')}`,
      val: tTot,
      alts: makeUniqueAlts(tTot, [tUp, tTot + 2, tTot * 2, tTot - 1.5]),
      solEn: `Ascent time \\(t_{\\text{up}} = \\frac{${v0}}{9.8} = ${tUp}\\text{ s}\\); by free-fall symmetry total round-trip time equals \\(2(${tUp}) = ${tTot}\\text{ s}\\).`,
      solAr: `زمن الصعود \\(${v0}/9.8 = ${tUp}\\text{ s}\\)، وبالتماثل يكون الزمن الكلي \\(${tTot}\\text{ s}\\).`,
      hintsEn: ['Vertical velocity equals zero at maximum height.', 'Ascent time is v_0 / g.', 'Double ascent time for total up-and-down duration.'],
      hintsAr: ['تنعدم السرعة الرأسية عند أقصى ارتفاع.', 'زمن الصعود يساوي السرعة الابتدائية مقسومة على ٩٫٨.', 'ضاعف زمن الصعود لحساب زمن الرحلة كاملة.'],
      sympy_cert: makeDecCert(`2 * sp.Rational(${Math.round(v0 * 10)},10) / sp.Rational(98,10)`, tTot),
      ...fig,
    }, 'kin-vthrow');
  }

  // F15 (Hard, 8): 2D resultant from 2 orthogonal vectors given at non-axis components (sum of two vectors)
  for (let k = 0; k < 8; k++) {
    const ax = 6 + k * 2;
    const ay = 3 + k;
    const bx = 3 * (k + 1) - ax; // wait ensure clean 3-4-5, 5-12-13, 8-15-17 etc!
    const [rx, ry, rr] = pyTriples[(k + 3) % 8];
    const x1 = Math.floor(rx / 2);
    const x2 = rx - x1;
    const y1 = Math.floor(ry / 2) + 1;
    const y2 = ry - y1;
    const [aE, aA, cE, cA] = actors[(k + 4) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E1F15-${k}`, 'Two-Vector Component Table', 'جدول مركبتي متجهين', ['Vector', 'x-Component', 'y-Component'], ['المتجه', 'المركبة الأفقية', 'المركبة الرأسية'], [['A', String(x1), String(y1)], ['B', String(x2), String(y2)]], [['الأول', String(x1), String(y1)], ['الثاني', String(x2), String(y2)]])
      : (k === 2 || k === 5)
        ? H.figBars(`Combined Vector Sum Components (${rx}, ${ry})`, `مجموع المركبات الأفقية والرأسية (${rx}، ${ry})`, ['Net x', 'Net y'], ['محصلة س', 'محصلة ص'], [rx, ry])
        : {};
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](aE, cE)} vector \\(\\vec{A} = (${x1},\\,${y1})\\text{ m}\\) adds to vector \\(\\vec{B} = (${x2},\\,${y2})\\text{ m}\\). ${EST2_ASKS[k]('the resultant vector magnitude', '\\(\\text{m}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](aA, cA)} يُجمع المتجه \\((${x1},\\,${y1})\\text{ m}\\) مع المتجه \\((${x2},\\,${y2})\\text{ m}\\). ${EST2_ASKS_AR[k]('مقدار المحصلة النهائية', '\\(\\text{m}\\)')}`,
      val: rr,
      alts: makeUniqueAlts(rr, [rx + ry, Math.abs(rx - ry), rr + 4, rr - 3]),
      solEn: `Sum orthogonal components: \\(R_x = ${x1}+${x2}=${rx}\\text{ m}\\), \\(R_y = ${y1}+${y2}=${ry}\\text{ m}\\). Resultant \\(|\\vec{R}| = \\sqrt{${rx}^2 + ${ry}^2} = ${rr}\\text{ m}\\).`,
      solAr: `نجمع المركبات المتناظرة لنحصل على \\((${rx}, ${ry})\\)، إذن المحصلة \\(\\sqrt{${rx}^2 + ${ry}^2} = ${rr}\\text{ m}\\).`,
      hintsEn: ['Add x-components together and y-components together first.', 'Apply Pythagorean theorem to R_x and R_y.', 'Confirm resultant is shorter than R_x + R_y.'],
      hintsAr: ['اجمع المركبات السينية معاً والصادية معاً أولاً.', 'طبّق فيثاغورس على المركبتين المحصلتين.', 'المحصلة أقل دائماً من مجموع المركبتين.'],
      sympy_cert: H.makeSympyIntCert(`sp.sqrt(((${x1})+(${x2}))**2 + ((${y1})+(${y2}))**2)`, rr),
      ...fig,
    }, 'kin-vecadd');
  }

  // 40 Unique Conceptual Items (14 easy, 13 medium, 13 hard)
  const ch1Concepts = [
    ['easy', 'Which physical pair contains strictly scalar quantities having magnitude without spatial direction?', 'أي زوج من الكميات الفيزيائية يتكون بالكامل من كميات قياسية لها مقدار فقط دون اتجاه؟', 'Electric charge and mass', 'الشحنة الكهربائية والكتلة', [['Displacement and acceleration', 'الإزاحة والتسارع'], ['Force and linear momentum', 'القوة والزخم الخطي'], ['Velocity and gravitational field', 'السرعة المتجهة ومجال الجاذبية']], 'Both mass and electric charge are completely specified by signed numerical magnitude without spatial orientation.', 'كل من الكتلة والشحنة الكهربائية يتحدد بالمقدار فقط دون حاجة لتحديد اتجاه مكاني.', ['Ask which quantities stay identical if coordinate axes rotate.', 'تذكر أن الكمية القياسية لا تتغير بتدوير المحاور.', 'Force, velocity, and acceleration require direction.']],
    ['easy', 'On a straight-line position-time graph, what physical feature corresponds to a flat horizontal segment?', 'في منحنى الموقع والزمن، ما المدلول الفيزيائي لقطعة أفقية مستوية؟', 'Zero instantaneous velocity (object stationary)', 'انعدام السرعة اللحظية (الجسم ساكن)', [['Maximum constant acceleration', 'تسارع ثابت بأقصى قيمة'], ['Constant nonzero cruising speed', 'سرعة منتظمة غير صفرية'], ['Uniform motion in reverse direction', 'حركة منتظمة في الاتجاه المعاكس']], 'A horizontal position-time line has zero slope, meaning position stays constant and velocity equals zero.', 'ميل الخط الأفقي في منحنى الموقع والزمن يساوي صفراً مما يعني ثبات الموقع وتوقف الجسم.', ['Slope of x-t represents velocity.', 'يمثل ميل منحنى الموقع والزمن قيمة السرعة.', 'What is the slope of a horizontal line?']],
    ['easy', 'Which condition guarantees that average speed equals the magnitude of average velocity over an interval?', 'ما الشرط الذي يضمن تساوي السرعة القياسية المتوسطة مع مقدار السرعة المتجهة المتوسطة؟', 'Motion strictly in one direction without reversing', 'الحركة في خط مستقيم وباتجاه واحد دون تراجع', [['Circular motion returning to the origin', 'الحركة الدائرية والعودة لنقطة الأصل'], ['Oscillating back and forth symmetrically', 'الاهتزاز ذهاباً وإياباً بتماثل'], ['Zero instantaneous speed at the midpoint', 'توقف لحظي عند منتصف المسافة']], 'Only unidirectional straight-line travel makes total path length equal net displacement magnitude.', 'فقط عند الحركة في خط مستقيم وباتجاه واحد تتطابق المسافة الكلية مع مقدار الإزاحة.', ['Compare distance traveled versus straight-line displacement.', 'قارن بين المسافة الفعلية والإزاحة المستقيمة.', 'Any turnback makes distance exceed displacement.']],
    ['easy', 'At the very top of a vertical ball toss (neglecting drag), what are vertical velocity and acceleration?', 'عند أقصى ارتفاع لكرة قُذفت رأسياً للأعلى بإهمال مقاومة الهواء، ما قيمتا السرعة والتسارع الرأسيين؟', 'Velocity is zero; acceleration is 9.8 m/s² downward', 'السرعة صفر والتسارع ٩٫٨ م/ث² للأسفل', [['Both velocity and acceleration are zero', 'تنعدم كل من السرعة والتسارع معاً'], ['Velocity is 9.8 m/s; acceleration is zero', 'السرعة ٩٫٨ م/ث والتسارع صفر'], ['Velocity is zero; acceleration reverses upward', 'السرعة صفر والتسارع ينعكس للأعلى']], 'Instantaneous vertical speed pauses at zero while turning around, yet Earth gravity accelerates the ball downward continuously.', 'تتوقف السرعة لحظياً عند نقطة الانقلاب إلى الصفر، بينما يظل تسارع الجاذبية مستمراً نحو الأسفل.', ['Does gravity shut off at the peak?', 'هل تنعدم الجاذبية الأرضية عند القمة؟', 'Distinguish instantaneous speed from rate of velocity change.']],
    ['easy', 'Which launch angle over level ground produces the maximum horizontal projectile range in vacuum?', 'أي زاوية إطلاق فوق أرض مستوية تحقق أكبر مدى أفقي للمقذوف في الفراغ؟', '\\(45^\\circ\\)', '\\(45^\\circ\\)', [['\\(15^\\circ\\)', '\\(15^\\circ\\)'], ['\\(30^\\circ\\)', '\\(30^\\circ\\)'], ['\\(75^\\circ\\)', '\\(75^\\circ\\)']], 'Horizontal range R = v₀² sin(2θ)/g peaks when sin(2θ) = 1, occurring at 2θ = 90° or θ = 45°.', 'تبلغ دالة جيب ضعف الزاوية قيمتها العظمى ١ عند الزاوية ٤٥ درجة.', ['Write range R = v₀² sin(2θ) / g.', 'اكتب قانون المدى الأفقي للمقذوف.', 'Maximize sin(2θ).']],
    ['easy', 'Two complementary launch angles \\(25^\\circ\\) and \\(65^\\circ\\) fire projectiles at equal speed over flat terrain. How do their ranges compare?', 'أُطلق مقذوفان بالسرعة نفسها بزاويتين متتامتين ٢٥° و٦٥° فوق أرض مستوية. كيف يتقارن مداهما الأفقي؟', 'Both reach identical horizontal ranges', 'يقطعان المدى الأفقي نفسه تماماً', [['The 25° shot travels twice as far', 'يقطع المقذوف ٢٥° ضعف المسافة'], ['The 65° shot travels farther', 'يقطع المقذوف ٦٥° مدى أكبر'], ['Neither can share range unless speed doubles', 'لا يتساوى المدى إلا بمضاعفة السرعة']], 'Since sin(50°) = sin(130°), complementary launch angles achieve equal horizontal range while 65° flies higher and longer.', 'لأن جيب ٥٠° يساوي جيب ١٣٠° يتساوى المدى الأفقي للزاويتين المتتامتين رغم اختلاف زمن التحليق.', ['Check sin(2 × 25°) versus sin(2 × 65°).', 'قارن جيب ضعف الزاوية في الحالتين.', 'Complementary angles sum to 90°.']],
    ['easy', 'What does the signed area enclosed between a velocity-time curve and the horizontal time axis represent?', 'ماذا تمثل المساحة المحصورة بين منحنى السرعة والزمن والمحور الأفقي؟', 'Net displacement during that interval', 'الإزاحة الصافية خلال تلك الفترة', [['Instantaneous acceleration', 'التسارع اللحظي للجسم'], ['Average force applied', 'متوسط القوة المؤثرة'], ['Total change in acceleration', 'التغير الكلي في التسارع']], 'Integrating velocity over time yields displacement; positive lobes add forward motion while negative lobes subtract reverse travel.', 'تكامل السرعة بالنسبة للزمن يعطي الإزاحة الصافية بإشارتها الموجبة أو السالبة.', ['Multiply vertical axis units (m/s) by horizontal units (s).', 'اضرب وحدة المحور الرأسي في وحدة المحور الأفقي.', 'What quantity has units of meters?']],
    ['easy', 'In projectile motion without air resistance, which component stays constant from launch until landing?', 'في حركة المقذوفات بإهمال مقاومة الهواء، أي كمية تظل ثابتة من الإطلاق حتى السقوط؟', 'Horizontal velocity component', 'المركبة الأفقية للسرعة', [['Vertical velocity magnitude', 'مقدار المركبة الرأسية للسرعة'], ['Total speed magnitude', 'مقدار السرعة الكلية'], ['Kinetic energy', 'الطاقة الحركية']], 'Zero horizontal force ensures a_x = 0, preserving constant horizontal velocity v_x = v₀ cos θ throughout flight.', 'انعدام القوى الأفقية يبقي التسارع الأفقي صفراً فتظل المركبة الأفقية للسرعة ثابتة.', ['Gravity pulls strictly downward.', 'الجاذبية تؤثر رأسياً فقط للأسفل.', 'Which axis has zero acceleration?']],
    ['easy', 'A stone is dropped from a cliff simultaneously as an identical stone is fired horizontally from the same height. Which hits the flat floor first?', 'أُفلت حجر من جرف في اللحظة نفسها التي قُذف فيها حجر مماثل أفقياً من الارتفاع نفسه. أيهما يصل الأرض أولاً؟', 'Both strike the ground at the exact same instant', 'يصل الحجران إلى الأرض في اللحظة نفسها', [['The dropped stone lands significantly sooner', 'يصل الحجر الساقط عمودياً قبل الآخر'], ['The horizontally fired stone lands sooner', 'يصل المقذوف أفقياً أسرع'], ['Only the heavier stone arrives first', 'الأثقل وزناً يصل أولاً']], 'Vertical and horizontal axes are independent; both stones start with v_0y = 0 and experience identical vertical acceleration g.', 'الحركة الرأسية مستقلة تماماً عن الأفقية، وكلاهما يبدأ بسرعة رأسية صفرية ويسقط بتسارع الجاذبية نفسه.', ['Compare initial vertical velocities of both stones.', 'قارن المركبة الرأسية الابتدائية لكلا الحجرين.', 'Horizontal motion does not delay vertical free fall.']],
    ['easy', 'Which instrument error shifts every repeated measurement by a fixed constant offset that averaging trials cannot eliminate?', 'أي نوع من أخطاء القياس يزيح كل القراءات المتكررة بمقدار ثابت لا يزول بحساب المتوسط؟', 'Systematic zero calibration error', 'الخطأ المنتظم الناتج عن عدم المعايرة', [['Random stopwatch reaction jitter', 'الخطأ العشوائي في زمن الاستجابة'], ['Statistical sample spread', 'التشتت الإحصائي العشوائي'], ['Thermal air turbulence fluctuation', 'تقلبات تيارات الهواء العشوائية']], 'Systematic bias shifts all readings in one consistent direction and must be removed by instrument zeroing or calibration.', 'الخطأ المنتظم يكرر الانحراف بالاتجاه نفسه في كل محاولة ولا يعالجه إلا معايرة الجهاز.', ['Does averaging remove a +0.2 cm ruler offset?', 'هل حساب المتوسط يزيل خطأ صفرياً ثابتاً؟', 'Distinguish accuracy bias from random precision scatter.']],
    ['easy', 'What shape does an object trace when launched at an oblique angle under uniform downward gravity and zero drag?', 'ما شكل المسار الهندسي لمقذوف أُطلق بزاوية مائلة تحت تأثير جاذبية منتظمة دون مقاومة هواء؟', 'A symmetric downward-opening parabola', 'قطع مكافئ متماثل مفتوح للأسفل', [['A straight oblique line segment', 'خط مستقيم مائل'], ['A semicircular orbital arc', 'قوس دائري منتظم'], ['An exponential decay spiral', 'منحنى أسي متناقص']], 'Linear horizontal x(t) paired with quadratic vertical y(t) generates the parabolic trajectory y(x).', 'تزايد الإزاحة الأفقية خطياً مع الزمن واقتران الرأسية بتربيع الزمن يرسم قطعاً مكافئاً.', ['Combine x = v_x t with y = v_y t − ½gt².', 'عوّض بالزمن من معادلة السينات في معادلة الصادات.', 'Eliminating t produces a quadratic y(x).']],
    ['easy', 'Which SI base unit belongs to the seven fundamental International System units rather than derived units?', 'أي وحدة فيزيائية مما يلي تُعد من الوحدات الأساسية السبع في النظام الدولي وليست مشتقة؟', 'Kelvin (K)', 'كلفن (K)', [['Newton (N)', 'نيوتن (N)'], ['Joule (J)', 'جول (J)'], ['Watt (W)', 'واط (W)']], 'Kelvin (thermodynamic temperature) is an SI base unit, whereas Newton, Joule, and Watt are derived mechanical units.', 'الكلفن لدرجة الحرارة وحدة أساسية في النظام الدولي بينما النيوتن والجول والواط مشتقة.', ['List the 7 SI base units: m, kg, s, A, K, mol, cd.', 'راجع الوحدات الأساسية السبع في النظام الدولي.', 'Force, energy, and power combine mass, length, and time.']],
    ['easy', 'An athlete runs two full 400 m laps around an oval track finishing at the start line. What is her net displacement?', 'أنهت عداءة دورتين كاملتين حول مضمار طوله ٤٠٠ متر وعادت إلى خط البداية. ما مقدار إزاحتها الصافية؟', '\\(0\\text{ m}\\)', '\\(0\\text{ m}\\)', [['\\(400\\text{ m}\\)', '\\(400\\text{ m}\\)'], ['\\(800\\text{ m}\\)', '\\(800\\text{ m}\\)'], ['\\(200\\text{ m}\\)', '\\(200\\text{ m}\\)']], 'Displacement depends solely on final minus initial position vectors; returning to the starting mark yields zero net displacement.', 'الإزاحة تعتمد على نقطتي البداية والنهاية فقط، وبالعودة لنفس النقطة تصبح الإزاحة صفراً.', ['Distinguish path distance (800 m) from vector displacement.', 'فرّق بين المسافة الكلية المقطوعة ومتجه الإزاحة.', 'Where did she finish relative to start?']],
    ['easy', 'Two vectors of magnitudes \\(8\\text{ N}\\) and \\(5\\text{ N}\\) act on one ring. What is the smallest possible resultant magnitude?', 'تؤثر قوتان مقدارهما ٨ نيوتن و٥ نيوتن في حلقة واحدة. ما أصغر قيمة ممكنة لمقدار محصلتهما؟', '\\(3\\text{ N}\\)', '\\(3\\text{ N}\\)', [['\\(0\\text{ N}\\)', '\\(0\\text{ N}\\)'], ['\\(6.5\\text{ N}\\)', '\\(6.5\\text{ N}\\)'], ['\\(13\\text{ N}\\)', '\\(13\\text{ N}\\)']], 'Minimum resultant occurs at 180° opposition, equal to |8 − 5| = 3 N, while maximum occurs aligned at 8 + 5 = 13 N.', 'تتحقق أصغر محصلة عندما تتعاكس القوتان بزاوية ١٨٠° وتساوي الفرق المطلق بينهما ٣ نيوتن.', ['Check aligned sum (0°) versus opposite difference (180°).', 'احسب المحصلة عند التوازي والتعاكس التام.', 'Resultant always lies in [|A−B|, A+B].']],
    ['medium', 'On a velocity-time graph, how can you recognize uniform positive acceleration moving in the negative direction?', 'كيف تميّز في منحنى السرعة والزمن جسماً يتحرك بالاتجاه السالب مع تسارع موجب منتظم؟', 'Straight line with positive slope lying below the time axis', 'خط مستقيم ميله موجب ويقع تحت محور الزمن', [['Horizontal line below the time axis', 'خط أفقي موازٍ ويقع تحت محور الزمن'], ['Straight line with negative slope above the time axis', 'خط مستقيم ميله سالب ويقع فوق محور الزمن'], ['Parabolic curve flattening toward zero', 'منحنى تربيعي يثبت عند الصفر']], 'Negative velocity places the curve below v = 0, while positive acceleration creates an upward positive slope.', 'القيم السالبة للسرعة تقع أسفل المحور الأفقي، والتسارع الموجب يعني ميلاً صاعداً نحو الأعلى.', ['Check sign of v (below axis) and slope dv/dt (positive).', 'راقب إشارة السرعة (تحت المحور) وإشارة الميل (موجب).', 'This corresponds to slowing down while moving backward.']],
    ['medium', 'When air resistance is included on an angled projectile, how do actual apex height and horizontal range compare to vacuum predictions?', 'عند وجود مقاومة الهواء لمقذوف مائل، كيف يتغير أقصى ارتفاع ومداه الأفقي مقارنة بالحركة في الفراغ؟', 'Both maximum height and horizontal range decrease, and descent is steeper', 'يقل كل من أقصى ارتفاع والمدى الأفقي ويكون الهبوط أكثر انحداراً', [['Range drops while peak height doubles', 'يقل المدى بينما يتضاعف الارتفاع'], ['Trajectory remains a symmetric parabola', 'يبقى المسار قطعاً مكافئاً متماثلاً'], ['Horizontal speed increases due to downward drag', 'تزداد السرعة الأفقية بفعل السحب']], 'Aerodynamic drag opposes velocity continuously, shrinking both horizontal advance and ascent while breaking parabolic symmetry.', 'تقاوم مقاومة الهواء الحركة باستمرار فتخفض الارتفاع والمدى وتكسر تماثل القطع المكافئ.', ['Drag always opposes instantaneous velocity.', 'قوة السحب تعاكس اتجاه السرعة في كل لحظة.', 'Energy loss prevents reaching ideal vacuum range.']],
    ['medium', 'At what point along an angled projectile trajectory is total speed at its minimum?', 'عند أي موضع على مسار مقذوف مائل تبلغ السرعة الكلية أدنى قيمة لها؟', 'At the trajectory apex, where speed equals v_x', 'عند قمة المسار حيث تساوي السرعة المركبة الأفقية فقط', [['Immediately after leaving the launcher', 'لحظة مغادرة فوهة الإطلاق مباشرة'], ['Just before hitting level terrain', 'قبل ملامسة الأرض مباشرة'], ['Halfway up the ascending branch', 'في منتصف مسار الصعود']], 'Total speed √(v_x² + v_y²) minimizes when vertical component v_y hits zero at the vertex, leaving only v_x.', 'تنخفض السرعة الكلية لأدنى مقدار عند قمة المسار لأن المركبة الرأسية تتلاشى وتبقى الأفقية وحدها.', ['Write speed v = sqrt(v_x² + v_y²).', 'اكتب مقدار السرعة بدلالة مركبتيها.', 'Notice v_x stays constant while v_y = 0 at top.']],
    ['medium', 'A position-time curve bends concave upward. What does its curvature signify about acceleration?', 'ينحني منحنى الموقع والزمن مقعّراً للأعلى. ماذا يدل هذا التقوّس عن التسارع؟', 'Positive acceleration (slope is steadily increasing)', 'تسارع موجب (ميل المنحنى يتزايد باستمرار)', [['Zero net acceleration', 'انعدام التسارع تماماً'], ['Negative deceleration throughout', 'تباطؤ سالب مستمر'], ['Constant negative velocity', 'سرعة سالبة ثابتة']], 'Concave-up x(t) means velocity (the tangent slope) grows continuously with time, indicating positive acceleration.', 'التقعر للأعلى في منحنى الموقع والزمن يعني تزايد ميل المماس (السرعة) مع الزمن أي تسارعاً موجباً.', ['Trace tangent slopes from left to right.', 'تتبع ميل المماس من اليسار لليمين.', 'Increasing slope equals positive dv/dt.']],
    ['medium', 'If vector \\(\\vec{A}\\) points due east and vector \\(\\vec{B}\\) points due south with equal magnitude, which direction points along \\(\\vec{A} - \\vec{B}\\)?', 'إذا اتجه المتجه الأول شرقاً والثاني جنوباً بالمقدار نفسه، فما اتجاه طرح المتجه الثاني من الأول؟', 'Northeast (45° north of east)', 'شمال شرق (بزاوية ٤٥° شمال الشرق)', [['Southeast (45° south of east)', 'جنوب شرق'], ['Southwest (45° south of west)', 'جنوب غرب'], ['Northwest (45° north of west)', 'شمال غرب']], 'Subtracting south (-B) reverses its direction to north; combining equal east and north legs points strictly northeast.', 'عكس المتجه الجنوبي يجعله متجهاً شمالاً، وجمع شرق وشمال متساويين يتجه نحو الشمال الشرقي.', ['Rewrite A − B as A + (−B).', 'حوّل الطرح إلى جمع مع معكوس المتجه الثاني.', 'Opposite of south is north.']],
    ['medium', 'Which pair of measurements exhibits high precision yet poor accuracy?', 'أي مجموعة قياسات تتصف بدقة تكرار عالية لكنها ضعيفة الصحة (مبتعدة عن الحقيقة)؟', 'Readings 4.11, 4.12, 4.11 cm when true length is 5.00 cm', 'قراءات ٤٫١١ و٤٫١٢ و٤٫١١ سم والطول الحقيقي ٥٫٠٠ سم', [['Readings 4.6, 5.4, 5.0 cm when true length is 5.00 cm', 'قراءات ٤٫٦ و٥٫٤ و٥٫٠ سم والطول ٥٫٠٠ سم'], ['Readings 4.99, 5.01, 5.00 cm when true length is 5.00 cm', 'قراءات ٤٫٩٩ و٥٫٠١ و٥٫٠٠ سم والطول ٥٫٠٠ سم'], ['Single reading 5.0 cm with unknown variance', 'قراءة وحيدة ٥٫٠ سم دون تكرار']], 'Precision measures tight repeatability among trials (0.01 cm spread), whereas accuracy measures closeness to the 5.00 cm true value.', 'الدقة التكرارية تعني تقارب القراءات من بعضها رغم ابتعادها جميعاً عن القيمة الحقيقية (سوء الصحة).', ['Precision = tight clustering; accuracy = near true target.', 'الدقة التكرارية تعني تقارب القيم، والصحة تعني القرب من الهدف.', 'Look for narrow spread shifted away from 5.00 cm.']],
    ['medium', 'A passenger inside a train moving at steady 30 m/s tosses a coin straight upward relative to herself. Neglecting drafts, where does the coin land?', 'يقذف راكب داخل قطار يسير بسرعة ثابتة ٣٠ م/ث عملةً رأسياً للأعلى بالنسبة له. أين تسقط العملة؟', 'Back directly into the passenger’s hand', 'تعود مباشرة إلى يد الراكب نفسها', [['Behind the seat proportional to train speed', 'خلف المقعد بمسافة تتناسب مع سرعة القطار'], ['Ahead of the passenger due to forward inertia', 'أمام الراكب بسبب القصور الأمامي'], ['Directly onto the aisle floor at the train rear', 'في مؤخرة القطار']], 'Before release the coin already shares 30 m/s forward horizontal speed with the train, staying synchronized overhead throughout flight.', 'تحمل العملة قبل القذف سرعة القطار الأفقية نفسها فتظل متحاذية فوق يد الراكب طوال طيرانها.', ['What horizontal velocity does the coin share at release?', 'ما السرعة الأفقية المشتركة بين العملة والقطار؟', 'Inertial frames obey identical projectile mechanics.']],
    ['medium', 'Why does doubling initial projectile launch speed at fixed angle quadruple horizontal level range?', 'لماذا تتضاعف مسافة المدى الأفقي أربع مرات عند مضاعفة سرعة الإطلاق مع ثبات الزاوية؟', 'Both horizontal velocity and airborne flight time double simultaneously', 'لأن السرعة الأفقية وزمن التحليق يتضاعفان معاً', [['Air drag vanishes above critical velocity', 'لأن مقاومة الهواء تنعدم عند السرعات العالية'], ['Gravity acceleration drops in half at high altitude', 'لأن تسارع الجاذبية يقل للنصف'], ['Launch angle effectively doubles to 90°', 'لأن زاوية الإطلاق تتضاعف تلقائياً']], 'Horizontal range R = v_x · T doubles from v_x doubling AND doubles again because vertical ascent/descent time T doubles.', 'المدى يساوي حاصل ضرب السرعة الأفقية في زمن التحليق، ومضاعفة السرعة الابتدائية تضاعف كليهما معاً.', ['Write R = (v₀ cos θ)(2 v₀ sin θ / g).', 'اكتب معادلة المدى كحاصل ضرب السرعة الأفقية والزمن.', 'Notice each factor contains one power of v₀.']],
    ['medium', 'On a velocity-time graph, an object starts moving forward, crosses v = 0 at t = 4 s, and accelerates negatively onward. What happens at t = 4 s?', 'في منحنى السرعة والزمن، يتحرك جسم للأمام ثم يقطع محور الزمن عند ٤ ثوانٍ ويواصل بتسارع سالب. ماذا يحدث عند ٤ ثوانٍ؟', 'The object momentarily stops and reverses its direction of travel', 'يتوقف الجسم لحظياً ويعكس اتجاه حركته', [['Its acceleration vanishes to zero permanently', 'ينعدم تسارعه بشكل دائم'], ['It passes back through the origin position', 'يعود إلى نقطة الأصل تماماً'], ['Its speed reaches an absolute maximum', 'تبلغ سرعته أقصى قيمة ممكنة']], 'Crossing from positive v to negative v reverses velocity sign, marking the exact turnaround instant.', 'عبور منحنى السرعة من الموجب إلى السالب يعني تغيّر إشارة الحركة وانعكاس اتجاهها.', ['Examine velocity sign before versus after t = 4 s.', 'قارن إشارة السرعة قبل ٤ ثوانٍ وبعدها.', 'Crossing v = 0 is a turning point in position.']],
    ['medium', 'Two cars accelerate side by side from rest: Car A at 4 m/s² for 3 s, Car B at 2 m/s² for 6 s. Which car travels farther?', 'تتسارع سيارتان من السكون: الأولى بتسارع ٤ م/ث² لمدة ٣ ثوانٍ، والثانية بتسارع ٢ م/ث² لمدة ٦ ثوانٍ. أيهما تقطع مسافة أكبر؟', 'Car B travels twice as far (36 m vs 18 m)', 'تقطع السيارة الثانية ضعف المسافة (٣٦ م مقابل ١٨ م)', [['Car A travels farther due to double acceleration', 'تقطع الأولى مسافة أكبر لقوة تسارعها'], ['Both travel identical distances of 18 m', 'تقطعان المسافة نفسها ١٨ متراً'], ['Car B travels four times farther', 'تقطع الثانية أربعة أمثال المسافة']], 'Applying ½at² gives ½(4)(9) = 18 m for A versus ½(2)(36) = 36 m for B because time is squared.', 'بتطبيق \\(\\frac{1}{2}at^2\\) نجد الأولى ١٨ م والثانية ٣٦ م لأن الزمن يدخل مربعاً.', ['Compute ½ a t² for each car.', 'احسب الإزاحة لكل سيارة باستخدام مربع الزمن.', 'Doubling time outweighs halving acceleration.']],
    ['medium', 'Which statement accurately describes the relationship between two perpendicular components of any nonzero 2D vector?', 'أي عبارة تصف بدقة العلاقة بين المركبتين المتعامدتين لأي متجه ثنائي الأبعاد غير صفري؟', 'Changing one orthogonal component does not alter the perpendicular component', 'تغيير إحدى المركبتين المتعامدتين لا يؤثر في المركبة العمودية عليها', [['Each component always exceeds the resultant magnitude', 'كل مركبة أكبر دائماً من المحصلة'], ['Doubling the x-component doubles the y-component automatically', 'مضاعفة السينية تضاعف الصادية تلقائياً'], ['Adding both scalar magnitudes always equals resultant length', 'مجموعهما العددي يساوي المحصلة دائماً']], 'Orthogonal basis directions are linearly independent; altering x-projection leaves y-projection untouched.', 'المحوران المتعامدان مستقلان خطياً؛ فتعديل المركبة الأفقية لا يغيّر المركبة الرأسية إطلاقاً.', ['Consider projecting onto perpendicular axes.', 'فكّر في إسقاط المتجه على محورين متعامدين.', 'Only diagonal length and angle shift when one leg changes.']],
    ['medium', 'In a kinematics lab, why does plotting position against time-squared (\\(x\\) vs \\(t^2\\)) yield a straight line from rest under uniform acceleration?', 'في مختبر الحركة، لماذا ينتج رسم الموقع مقابل مربع الزمن (\\(x\\) مع \\(t^2\\)) خطاً مستقيماً عند التسارع الثابت من السكون؟', 'Because x = (½a) t² makes x directly proportional to t² with slope ½a', 'لأن \\(x = (\\frac{1}{2}a)t^2\\) يجعل العلاقة خطية بميل يساوي نصف التسارع', [['Because acceleration increases linearly with position', 'لأن التسارع يتزايد خطياً مع الموقع'], ['Because instantaneous velocity stays constant from t = 0', 'لأن السرعة اللحظية تبقى ثابتة'], ['Because time squared cancels gravitational units', 'لأن مربع الزمن يلغي وحدة التسارع']], 'Treating u = t² transforms the parabola x = ½a t² into linear y = m u where slope m equals ½a.', 'استبدال الزمن بمربع الزمن يحوّل العلاقة التربيعية إلى خط مستقيم ميله نصف التسارع.', ['Compare x = (½a)(t²) with y = m u.', 'قارن المعادلة بصيغة الخط المستقيم.', 'Read slope as ½a.']],
    ['medium', 'How does instantaneous velocity differ mathematically from average velocity on a curved position-time plot?', 'كيف تختلف السرعة اللحظية هندسياً عن السرعة المتوسطة على منحنى موقع وزمن منحنٍ؟', 'Instantaneous is the tangent slope at one instant; average is the secant chord slope between two points', 'اللحظية هي ميل المماس عند لحظة، والمتوسطة هي ميل القاطع بين نقطتين', [['Instantaneous is always greater than average velocity', 'اللحظية أكبر دائماً من المتوسطة'], ['Average velocity uses tangent lines while instantaneous uses chord area', 'المتوسطة تستخدم المماس واللحظية المساحة'], ['They never agree even along straight constant-velocity segments', 'لا يتساويان أبداً حتى في الخط المستقيم']], 'Secant chord Δx/Δt spans a finite interval, shrinking to the tangent derivative dx/dt at a single instant.', 'ميل الوتر القاطع يقيس متوسط السرعة خلال فترة، بينما ميل المماس يحدد السرعة اللحظية عند نقطة واحدة.', ['Visualize a tangent line touching one point vs a chord cutting two.', 'تخيّل خطاً يمس المنحنى عند نقطة مقابل قاطع يصل نقطتين.', 'They become equal everywhere when x(t) is linear.']],
    ['hard', 'An observer stands on a cart coasting right at steady velocity and drops a wrench. How does the wrench path appear to a stationary sidewalk observer?', 'يقف مراقب على عربة تسير يميناً بسرعة ثابتة ويسقط مفتاحاً. كيف يرى مراقب ثابت على الرصيف مسار سقوط المفتاح؟', 'A forward-curving parabolic arc landing beside the moving cart', 'مساراً مكافئاً منحنياً للأمام يسقط بمحاذاة العربة المتحركة', [['A vertical straight drop hitting far behind the cart', 'سقوطاً رأسياً مستقيماً خلف العربة'], ['A backward-curving arc drifting behind the cart', 'قوساً منحنياً للخلف'], ['A straight diagonal line at constant velocity', 'خطاً مستقيماً مائلاً بسرعة ثابتة']], 'Relative to the ground, the wrench inherits the cart’s horizontal speed upon release while accelerating downward at g, tracing a parabola.', 'بالنسبة للأرض يحمل المفتاح سرعة العربة الأفقية لحظة إفلاته ويسقط بتسارع الجاذبية فيرسم قطعاً مكافئاً للأمام.', ['Check initial velocity relative to the sidewalk.', 'حدد السرعة الابتدائية للمفتاح بالنسبة للرصيف الثابت.', 'Horizontal speed + vertical gravity = parabola.']],
    ['hard', 'Two stones are launched simultaneously from the same cliff height at identical initial speed: one 30° above horizontal, one 30° below horizontal. Neglecting drag, compare landing speeds.', 'أُطلق حجران بالسرعة الابتدائية نفسها من ارتفاع جرف واحد: الأول بزاوية ٣٠° فوق الأفقي والثاني ٣٠° تحت الأفقي. قارن سرعتي اصطدامهما بالأرض.', 'Both impact the ground at identical final speeds', 'يصطدم الحجران بالأرض بمقدار السرعة النهائية نفسه', [['The downward-angled stone hits significantly faster', 'المقذوف للأسفل يصطدم بسرعة أكبر بكثير'], ['The upward-angled stone hits faster due to longer drop', 'المقذوف للأعلى يصطدم أسرع'], ['Only their vertical speed components match while horizontal speeds differ', 'تتساوى المركبتان الرأسيتان وتختلف الأفقيتان']], 'The upward stone passes launch altitude going downward at the exact same downward angle and speed, experiencing identical remaining drop.', 'يعود المقذوف للأعلى عند مروره بمستوى الإطلاق بنفس الزاوية والسرعة للأسفل فتتطابق سرعتهما النهائية تماماً.', ['Apply projectile symmetry back to cliff level (or energy conservation).', 'تذكر تماثل القذف عند العودة لمستوى الانطلاق.', 'Same initial speed + same height drop = same final speed.']],
    ['hard', 'On a multi-stage velocity-time plot, total distance traveled equals 80 m while net displacement equals 20 m. What must be true about the curve?', 'في منحنى السرعة والزمن بلغت المسافة الكلية ٨٠ م بينما الإزاحة الصافية ٢٠ م. ما الذي يجب تحققه في المنحنى؟', 'The curve crosses the time axis so negative-velocity area equals 30 m', 'يقطع المنحنى محور الزمن بحيث تبلغ المساحة السالبة ٣٠ م', [['Velocity remains strictly positive with zero slope', 'تظل السرعة موجبة دائماً بميل صفري'], ['Area above the axis equals 20 m and below equals 60 m', 'المساحة العلوية ٢٠ م والسفلية ٦٠ م'], ['Acceleration stays positive throughout the entire trip', 'يبقى التسارع موجباً طوال الرحلة']], 'If positive area A⁺ = 50 m and negative area magnitude A⁻ = 30 m, displacement A⁺ − A⁻ = 20 m and distance A⁺ + A⁻ = 80 m.', 'تحقق المعادلتين \\(A^+ - A^- = 20\\) و\\(A^+ + A^- = 80\\) يعطي مساحة موجبة ٥٠ م وسالبة ٣٠ م.', ['Solve A⁺ + A⁻ = 80 and A⁺ − A⁻ = 20.', 'حل نظام معادلتين لمجموع وفرق المساحتين.', 'Negative velocity area reduces displacement while adding distance.']],
    ['hard', 'A pilot aims due north at 200 km/h airspeed while wind blows due east at 150 km/h. To travel due north over the ground instead, what must the pilot do?', 'يوجّه طيار طائرته شمالاً بسرعة هوائية ٢٠٠ كم/س وسط رياح شرقية ١٥٠ كم/س. ماذا يجب أن يفعل ليتجه مساره الأرضي شمالاً بالضبط؟', 'Aim west of north (at sin θ = 150/200), yielding slower ground speed', 'يتجه غرب الشمال (بزاوية جيبها ١٥٠/٢٠٠) فتصبح سرعته الأرضية أبطأ', [['Aim west of north, raising ground speed to 250 km/h', 'يتجه غرب الشمال فتزيد سرعته إلى ٢٥٠ كم/س'], ['Aim east of north to ride the tail component', 'يتجه شرق الشمال للاستفادة من الرياح'], ['Keep heading due north and increase throttle slightly', 'يبقي اتجاهه شمالاً ويزيد الدفع فقط']], 'Tilting the nose west of north cancels the 150 km/h east wind vector, leaving north ground component √(200² − 150²) ≈ 132 km/h.', 'توجيه المقدمة غرب الشمال يلغي أثر الرياح الشرقية تماماً على حساب انخفاض المركبة الشمالية للسرعة.', ['Cancel the eastward 150 km/h component with a westward nose component.', 'ألغِ المركبة الشرقية للرياح بمركبة غربية من الطائرة.', 'Hypotenuse 200 exceeds the remaining north leg.']],
    ['hard', 'During which interval of an acceleration-time graph does a car starting from rest reach its highest instantaneous velocity?', 'خلال أي مرحلة على منحنى التسارع والزمن تبلغ سيارة بدأت من السكون أقصى سرعة لحظية لها؟', 'At the instant acceleration first crosses from positive to zero', 'عند اللحظة التي ينتقل فيها التسارع من الموجب إلى الصفر', [['At the instant acceleration reaches its peak positive value', 'عند لحظة بلوغ التسارع قمته الموجبة'], ['When acceleration hits its sharpest negative minimum', 'عند أدنى قيمة سالبة للتسارع'], ['At t = 0 before acceleration builds', 'عند نقطة البداية قبل تزايد التسارع']], 'Velocity keeps rising as long as acceleration stays positive (even while decreasing!) and peaks right where a(t) hits zero before turning negative.', 'تستمر السرعة بالازدياد طالما التسارع موجب ولو كان متناقصاً، وتبلغ ذروتها لحظة عبور التسارع نحو الصفر.', ['Velocity accumulates positive area under a(t).', 'تتراكم السرعة بجمع المساحة الموجبة تحت منحنى التسارع.', 'Positive a(t) adds speed; negative a(t) subtracts speed.']],
    ['hard', 'Why does an object dropped inside an ascending constant-velocity hot-air balloon initially appear to rise to a ground observer?', 'لماذا يبدو جسم أُفلت من منطاد صاعد بسرعة ثابتة وكأنه يتحرك للأعلى مؤقتاً في نظر مراقب على الأرض؟', 'Its initial upward velocity equals the balloon’s ascent speed at release', 'لأن سرعته الابتدائية لحظة الإفلات تساوي سرعة صعود المنطاد للأعلى', [['Air buoyancy pushes small dense objects upward first', 'لأن دفع الهواء يرفع الأجسام الثقيلة أولاً'], ['Gravity reverses direction briefly at high altitude', 'لأن الجاذبية تنعكس لحظياً في الارتفاعات العالية'], ['Balloon exhaust imparts extra upward impulse', 'لأن عادم المنطاد يدفع الجسم للأعلى']], 'Upon release the object maintains the balloon’s upward velocity, climbing briefly while gravity slows it toward rest before falling.', 'يحتفظ الجسم لحظة تركه بسرعة المنطاد الصاعدة فيستمر بالصعود قليلاً تحت تباطؤ الجاذبية قبل أن يهبط.', ['Check the initial velocity vector before gravity alters it.', 'حدد متجه السرعة الابتدائية لحظة الانفصال عن المنطاد.', 'Inertia preserves initial upward velocity.']],
    ['hard', 'A ball is thrown vertically upward and caught at the same height. Compare its acceleration vectors halfway up versus halfway down.', 'قُذفت كرة رأسياً للأعلى وعادت لمستوى اليد نفسها. قارن متجه التسارع في منتصف الصعود بمنتصف الهبوط.', 'Identical in both magnitude (9.8 m/s²) and downward direction', 'متطابقان تماماً في المقدار (٩٫٨ م/ث²) والاتجاه نحو الأسفل', [['Equal magnitude, opposite directions (up vs down)', 'متساويان مقداراً ومتعاكسان اتجاهاً'], ['Greater downward during ascent, smaller during descent', 'أكبر أثناء الصعود وأقل أثناء الهبوط'], ['Zero during ascent until gravity takes over at peak', 'صفراً في الصعود حتى تبدأ الجاذبية عند القمة']], 'Constant gravitational force produces an invariant downward acceleration vector g = 9.8 m/s² throughout ascent, apex, and descent.', 'قوة الجاذبية ثابتة المقدار والاتجاه للأسفل طوال المسار صعوداً وهبوطاً.', ['Distinguish velocity vector (flips sign) from acceleration vector.', 'ميّز بين متجه السرعة المنعكس ومتجه التسارع الثابت.', 'Earth pulls strictly downward the whole time.']],
    ['hard', 'If three coplanar vectors of magnitudes 4, 7, and 13 units act on a particle, can their vector sum ever equal zero?', 'إذا أثرت ثلاث قوى مستوية مقاديرها ٤ و٧ و١٣ وحدة في جسيم، فهل يمكن أن تساوي محصلتها صفراً؟', 'No, because 4 + 7 = 11 is strictly less than 13', 'لا، لأن مجموع الأصغرين (١١) أصغر من القوة الثالثة (١٣)', [['Yes, if placed 120° apart symmetrically', 'نعم، إذا توزعت بزوايا ١٢٠° متماثلة'], ['Yes, if the 13-unit vector sits perpendicular to the 7-unit vector', 'نعم، إذا تعامدت القوة ١٣ مع القوة ٧'], ['Yes, only if the particle accelerates uniformly', 'نعم، فقط إذا تسارع الجسيم بانتظام']], 'By the vector triangle inequality, the two smaller magnitudes (4 + 7 = 11) cannot balance the largest vector (13) even when aligned opposite.', 'بحسب متباينة المثلث للمتجهات، مجموع الضلعين الأصغرين لا يكفي لموازنة الضلع الأكبر ١٣ حتى لو اتجها معاً عكسه.', ['Maximize combined pull of 4 and 7 against 13.', 'احسب أقصى محصلة ممكنة من جمع ٤ و٧ معاً.', 'Can 11 balance 13?']],
    ['hard', 'A particle moves with position \\(x(t) = 3t^2 - 12t + 5\\) (SI units). At what time \\(t\\) does the particle momentarily pause?', 'يتحرك جسيم وفق معادلة الموقع \\(x(t) = 3t^2 - 12t + 5\\) بالنظام الدولي. عند أي زمن يتوقف الجسيم لحظياً؟', '\\(t = 2.0\\text{ s}\\)', '\\(t = 2.0\\text{ s}\\)', [['\\(t = 0.0\\text{ s}\\)', '\\(t = 0.0\\text{ s}\\)'], ['\\(t = 4.0\\text{ s}\\)', '\\(t = 4.0\\text{ s}\\)'], ['\\(t = 6.0\\text{ s}\\)', '\\(t = 6.0\\text{ s}\\)']], 'Matching x = x₀ + v₀t + ½at² gives v₀ = −12 m/s and a = +6 m/s², so velocity v(t) = −12 + 6t vanishes at t = 2.0 s.', 'بالمقارنة مع معادلة الحركة نجد \\(v_0 = -12\\) و\\(a = 6\\)، وتنعدم السرعة \\(-12 + 6t = 0\\) عند \\(t = 2.0\\text{ s}\\).', ['Compare x(t) to x₀ + v₀ t + ½ a t².', 'قارن المعادلة بصيغة الحركة القياسية.', 'Find when v₀ + a t = 0 (or vertex −b/(2a)).']],
    ['hard', 'What physical information is lost when a kinematic problem replaces instantaneous velocity curves with average velocity over a 10-second run?', 'ما المعلومة الفيزيائية المفقودة عند استبدال منحنى السرعة اللحظية بقيمة السرعة المتوسطة خلال ١٠ ثوانٍ؟', 'Intermediate acceleration changes, stops, or reversals inside the 10 s interval', 'تغيرات التسارع والتوقفات اللحظية أو عكس الاتجاه داخل الفترة', [['The net overall displacement across the 10 s run', 'الإزاحة الصافية الكلية خلال العشر ثوانٍ'], ['Total elapsed duration of the run', 'الزمن الكلي المستغرق للرحلة'], ['Difference between final and initial positions', 'الفرق بين نقطتي البداية والنهاية']], 'Average velocity preserves net displacement (v_avg · Δt = Δx) but erases all intermediate speed variations and accelerations.', 'السرعة المتوسطة تحفظ الإزاحة النهائية والزمن الكلي لكنها تخفي تفاصيل التسارع والتوقف داخل الفترة.', ['Does v_avg · Δt still equal Δx?', 'هل تظل السرعة المتوسطة مضروبة في الزمن تعطي الإزاحة؟', 'Look for details inside the interval rather than endpoints.']],
    ['hard', 'Which coordinate system orientation simplifies an inclined-plane kinematics problem the most?', 'أي اختيار لمحاور الإحداثيات يبسّط حل مسائل الحركة على سطح مائل بأفضل صورة؟', 'Aligning the x-axis parallel to the ramp and y-axis perpendicular to it', 'توجيه المحور السيني موازياً للسطح المائل والصادي عمودياً عليه', [['Keeping x-axis horizontal and y-axis strictly vertical', 'إبقاء السينات أفقياً والصادات رأسياً'], ['Aligning axes along Earth’s magnetic poles', 'توجيه المحاور مع القطبين المغناطيسيين'], ['Rotating axes continuously with projectile speed', 'تدوير المحاور باستمرار مع تغير السرعة']], 'Tilting axes along the incline forces acceleration solely along the x-axis (a_y = 0), eliminating two coupled trigonometric equations.', 'إمالة المحاور مع السطح تجعل الحركة والتسارع محصورين في محور واحد وتصفر التسارع العمودي على السطح.', ['In which frame is perpendicular acceleration identically zero?', 'في أي إطار محاور ينعدم التسارع العمودي تماماً؟', 'Motion occurs strictly along the ramp surface.']],
    ['hard', 'Two vectors of unequal lengths cannot sum to zero, yet can three vectors of unequal lengths sum to zero?', 'لا يمكن لمتجهين مختلفين في المقدار أن يتزنا بمجموع صفري؛ هل يمكن لثلاثة متجهات مختلفة المقدار أن تساوي صفراً؟', 'Yes, whenever they can close into a valid triangle (longest < sum of the other two)', 'نعم، متى أمكنها إغلاق مثلث صحيح (الأكبر أصغر من مجموع الآخرين)', [['No, zero sum always requires equal lengths', 'لا، المجموع الصفري يتطلب تساوي الأطوال دائماً'], ['Yes, only if two vectors sit parallel in the same direction', 'نعم، فقط إذا توازي متجهان بالاتجاه نفسه'], ['Yes, regardless of how extreme the longest vector is', 'نعم، مهما كبر طول المتجه الأطول']], 'Closing three vectors head-to-tail into a triangle yields zero net resultant whenever the triangle inequality holds.', 'إغلاق ثلاثة متجهات رأساً لذيل على شكل مثلث يعطي محصلة صفرية ما دام أطولها أصغر من مجموع الآخرين.', ['Visualize placing three arrows head-to-tail back to the origin.', 'تخيل رسم المتجهات الثلاثة رأساً لذيل للعودة لنقطة الأصل.', 'Triangle inequality determines closure.']],
    ['hard', 'An object exhibits nonzero acceleration while its speed remains strictly constant. Which trajectory satisfies this condition?', 'يمتلك جسم تسارعاً غير صفري رغم ثبات مقدار سرعته تماماً. أي مسار يحقق هذه الحالة؟', 'Uniform circular motion (velocity direction turns continuously)', 'الحركة الدائرية المنتظمة لتغير اتجاه السرعة باستمرار', [['Uniform straight-line motion along a track', 'الحركة المستقيمة بسرعة منتظمة'], ['Stationary equilibrium on a ramp', 'السكون التام على منحدر'], ['Free fall straight downward from rest', 'السقوط الحر رأسياً من السكون']], 'Because velocity is a vector, bending direction at constant speed still produces centripetal acceleration dv/dt ≠ 0.', 'لأن السرعة كمية متجهة، فإن تغيير اتجاهها المستمر في الدائرة يولّد تسارعاً مركزياً غير صفري.', ['Acceleration measures change in velocity vector, not just speed.', 'التسارع يقيس تغير متجه السرعة مقداراً أو اتجاهاً.', 'Which motion bends direction steadily without changing speed?']],
  ];

  ch1Concepts.forEach(([diff, qEn, qAr, ansEn, ansAr, dist, solEn, solAr, [h0, h1, h2]], ci) => {
    const hintsAr = [h1, 'تحقق من الفرق بين الكمية القياسية والمتجهة والميل والمساحة.', 'تأكد من اتساق الوحدات والاتجاه الفيزيائي.'];
    const hintsEn = [h0, h2, 'Cross-check vector signs and axis labels before finalizing.'];
    let fig = {};
    if (ci % 4 === 0) {
      fig = H.figVenn(
        `EST Kinematics Classification #${ci + 1}`,
        `تصنيف مفاهيم الحركة (${ci + 1})`,
        'Vector Quantities', 'كميات متجهة', 'Scalar Quantities', 'كميات قياسية', 4, 4, 0, 1
      );
    }
    push({ difficulty: diff, qEn, qAr, ansEn, ansAr, dist, solEn, solAr, hintsEn, hintsAr, sympy_cert: null, ...fig }, 'kin-concept');
  });

  return finalizeChapter('e2p', EST2_DOMAINS, 'est2phys-mechanics-kinematics', out);
}

function buildEst2Ch2() {
  const out = [];
  const push = (spec, sub) => out.push({ sub, spec });

  const rigs = [
    ['an industrial cargo pallet', 'منصة شحن صناعية', 'across a warehouse floor', 'فوق أرضية مستودع'],
    ['a steel machine housing', 'هيكل آلة فولاذي', 'on a horizontal assembly bed', 'على منصة تجميع أفقية'],
    ['a calibration sled block', 'كتلة معايرة منزلقة', 'along a brushed aluminum guide', 'على مجرى ألمنيوم مصقول'],
    ['a shipping container skid', 'حاوية شحن منزلقة', 'across a concrete loading bay', 'عبر رصيف تحميل خرساني'],
    ['an engineering test crate', 'صندوق اختبار هندسي', 'over a leveled friction deck', 'فوق سطح احتكاك مستوٍ'],
    ['a turbine rotor crate', 'صندوق دوّار توربيني', 'along a flat steel skid', 'فوق مزلجة فولاذية مستوية'],
    ['a heavy tool cabinet', 'خزانة أدوات ثقيلة', 'across a workshop floor', 'على أرضية ورشة عمل'],
    ['a laboratory mass block', 'كتلة مخبرية قياسية', 'over a calibrated horizontal bench', 'فوق طاولة معايرة أفقية'],
  ];

  // F1 (Easy, 8): F_net = m*a with opposing friction
  for (let k = 0; k < 8; k++) {
    const m = 4 + (k % 4) * 2;
    const a = 2.5 + k * 0.5;
    const ff = 8 + (k % 3) * 4;
    const fPush = roundNice(m * a + ff);
    const [rE, rA, cE, cA] = rigs[k];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E2F1-${k}`, 'Horizontal Force Balance Table', 'جدول توازن القوى الأفقية', ['Mass (kg)', 'Applied F (N)', 'Friction (N)'], ['الكتلة', 'القوة المؤثرة', 'الاحتكاك'], [[String(m), String(fPush), String(ff)]], [[String(m), String(fPush), String(ff)]])
      : (k === 1 || k === 3 || k === 6)
        ? H.figBars(`Applied vs Opposing Force (m=${m}kg)`, `مقارنة الدفع والاحتكاك (${m} كجم)`, ['Applied F', 'Friction f_k'], ['القوة الدافعة', 'الاحتكاك'], [fPush, ff])
        : {};
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](rE, cE)} a horizontal pull of \\(${fPush}\\text{ N}\\) drags the \\(${m}\\text{ kg}\\) load against \\(${ff}\\text{ N}\\) kinetic friction. ${EST2_ASKS[k]('its horizontal acceleration', '\\(\\text{m/s}^2\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](rA, cA)} تسحب قوة أفقية \\(${fPush}\\text{ N}\\) كتلة \\(${m}\\text{ kg}\\) في مواجهة احتكاك حركي \\(${ff}\\text{ N}\\). ${EST2_ASKS_AR[k]('التسارع الأفقي الناتج', '\\(\\text{m/s}^2\\)')}`,
      val: a,
      alts: makeUniqueAlts(a, [roundNice(fPush / m, 2), roundNice((fPush + ff) / m, 2), a + 2, a - 1]),
      solEn: `Net force \\(F_{\\text{net}} = ${fPush} - ${ff} = ${roundNice(m * a)}\\text{ N}\\), so \\(a = \\frac{${roundNice(m * a)}}{${m}} = ${a}\\text{ m/s}^2\\).`,
      solAr: `القوة المحصلة \\(${fPush} - ${ff} = ${roundNice(m * a)}\\text{ N}\\)، إذن التسارع \\(\\frac{${roundNice(m * a)}}{${m}} = ${a}\\text{ m/s}^2\\).`,
      hintsEn: ['Subtract opposing friction from applied pull first.', 'Divide net force by object mass.', 'Confirm acceleration points along net force.'],
      hintsAr: ['اطرح قوة الاحتكاك المعاكسة من القوة الدافعة أولاً.', 'اقسم القوة المحصلة على الكتلة.', 'تأكد أن اتجاه التسارع يوافق القوة الأكبر.'],
      sympy_cert: makeDecCert(`(sp.Rational(${Math.round(fPush * 10)},10) - (${ff})) / (${m})`, a),
      ...fig,
    }, 'dyn-n2l');
  }

  // F2 (Easy, 8): Kinetic friction f_k = mu_k * m * 9.8
  for (let k = 0; k < 8; k++) {
    const m = 5 + k * 5;
    const mu = roundNice(0.15 + (k % 4) * 0.05, 2);
    const fk = roundNice(mu * m * 9.8);
    const [rE, rA, cE, cA] = rigs[(k + 1) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E2F2-${k}`, 'Kinetic Friction Coefficient Table', 'جدول معامل الاحتكاك الحركي', ['Mass (kg)', 'mu_k', 'g (m/s^2)'], ['الكتلة', 'معامل الاحتكاك', 'الجاذبية'], [[String(m), String(mu), '9.8']], [[String(m), String(mu), '9.8']])
      : (k === 2 || k === 5)
        ? H.figPlot(`Friction vs Normal Force Graph (mu=${mu})`, `منحنى الاحتكاك والقوة العمودية (${mu})`, [0, m * 12], [0, fk + 25], [`${mu}*x`], [[roundNice(m * 9.8, 1), fk]])
        : {};
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](rE, cE)} the \\(${m}\\text{ kg}\\) load slides across a flat surface having \\(\\mu_k = ${mu}\\) (\\(g = 9.8\\text{ m/s}^2\\)). ${EST2_ASKS[k]('the kinetic friction force', '\\(\\text{N}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](rA, cA)} تنزلق الكتلة \\(${m}\\text{ kg}\\) على سطح أفقي معامل احتكاكه الحركي \\(${mu}\\) (\\(g = 9.8\\text{ m/s}^2\\)). ${EST2_ASKS_AR[k]('قوة الاحتكاك الحركي', '\\(\\text{N}\\)')}`,
      val: fk,
      alts: makeUniqueAlts(fk, [roundNice(mu * m, 2), roundNice(m * 9.8, 2), fk + 6, fk - 4]),
      solEn: `Normal force \\(F_N = mg = (${m})(9.8) = ${roundNice(m * 9.8)}\\text{ N}\\), so \\(f_k = ${mu}(${roundNice(m * 9.8)}) = ${fk}\\text{ N}\\).`,
      solAr: `القوة العمودية \\(${m} \\times 9.8 = ${roundNice(m * 9.8)}\\text{ N}\\)، إذن الاحتكاك \\(${mu} \\times ${roundNice(m * 9.8)} = ${fk}\\text{ N}\\).`,
      hintsEn: ['Calculate flat-surface normal force F_N = m*g.', 'Multiply normal force by kinetic coefficient mu_k.', 'Friction force must stay below total weight.'],
      hintsAr: ['احسب القوة العمودية على السطح الأفقي \\(F_N = mg\\).', 'اضرب القوة العمودية في معامل الاحتكاك الحركي.', 'الاحتكاك أقل من الوزن الكلي لأن المعامل أقل من ١.'],
      sympy_cert: makeDecCert(`sp.Rational(${Math.round(mu * 100)},100) * (${m}) * sp.Rational(98,10)`, fk),
      ...fig,
    }, 'dyn-fric');
  }

  // F3 (Easy, 8): Apparent weight in elevator F_N = m(9.8 ± a)
  for (let k = 0; k < 8; k++) {
    const m = 50 + k * 5;
    const up = k % 2 === 0;
    const a = 1.2 + (k % 4) * 0.4;
    const fn = roundNice(m * (up ? 9.8 + a : 9.8 - a));
    const [rE, rA, cE, cA] = rigs[(k + 2) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E2F3-${k}`, 'Elevator Load-Cell Table', 'جدول قراءة ميزان المصعد', ['Mass (kg)', 'Direction', 'Accel (m/s^2)'], ['الكتلة', 'الاتجاه', 'التسارع'], [[String(m), up ? 'Upward' : 'Downward', String(a)]], [[String(m), up ? 'أعلى' : 'أسفل', String(a)]])
      : (k === 1 || k === 5 || k === 6)
        ? H.figBars(`Elevator Acceleration Input (${a} m/s^2)`, `معطيات حركة المصعد (${a})`, ['Mass (kg)', 'g (m/s^2)', 'a (m/s^2)'], ['الكتلة', 'الجاذبية', 'التسارع'], [m, 9.8, a])
        : {};
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](rE, cE)} a \\(${m}\\text{ kg}\\) load rests on a floor scale inside a freight elevator accelerating ${up ? 'upward' : 'downward'} at \\(${a}\\text{ m/s}^2\\) (\\(g = 9.8\\text{ m/s}^2\\)). ${EST2_ASKS[k]('the scale reading', '\\(\\text{N}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](rA, cA)} تقف كتلة \\(${m}\\text{ kg}\\) على ميزان داخل مصعد شحن يتسارع نحو ${up ? 'الأعلى' : 'الأسفل'} بمعدل \\(${a}\\text{ m/s}^2\\) (\\(g=9.8\\)). ${EST2_ASKS_AR[k]('قراءة الميزان الظاهرية', '\\(\\text{N}\\)')}`,
      val: fn,
      alts: makeUniqueAlts(fn, [roundNice(m * 9.8), roundNice(m * (up ? 9.8 - a : 9.8 + a)), fn + 30, fn - 25]),
      solEn: `Using \\(F_N = m(g ${up ? '+' : '-'} a) = ${m}(9.8 ${up ? '+' : '-'} ${a}) = ${fn}\\text{ N}\\).`,
      solAr: `القوة العمودية \\(F_N = ${m}(9.8 ${up ? '+' : '-'} ${a}) = ${fn}\\text{ N}\\).`,
      hintsEn: ['Upward acceleration adds to g; downward acceleration subtracts from g.', 'Write F_N − mg = ±ma.', 'Verify scale reads greater than mg when accelerating upward.'],
      hintsAr: ['التسارع للأعلى يُجمع مع الجاذبية وللأسفل يُطرح منها.', 'طبّق قانون نيوتن الثاني رأسياً.', 'تأكد من اتجاه تغير الوزن الظاهري.'],
      sympy_cert: makeDecCert(`(${m}) * (sp.Rational(98,10) ${up ? '+' : '-'} sp.Rational(${Math.round(a * 10)},10))`, fn),
      ...fig,
    }, 'dyn-elev');
  }

  // F4 (Easy, 8): Hooke's law spring load F = k*x
  for (let k = 0; k < 8; k++) {
    const kval = 160 + k * 40;
    const xcm = 12 + (k % 4) * 4;
    const F = roundNice(kval * (xcm / 100));
    const [rE, rA, cE, cA] = rigs[(k + 3) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E2F4-${k}`, 'Hooke Spring Calibration Table', 'جدول معايرة النابض المرن', ['Stiffness k (N/m)', 'Stretch (cm)', 'Force (N)'], ['ثابت النابض', 'الاستطالة سم', 'القوة'], [[String(kval), String(xcm), '?']], [[String(kval), String(xcm), '؟']])
      : (k === 1 || k === 5)
        ? H.figPlot(`Hooke Linear Force Curve (k=${kval})`, `منحنى قانون هوك الخطي (${kval})`, [0, 0.3], [0, F + 20], [`${kval}*x`], [[roundNice(xcm / 100, 2), F]])
        : {};
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](rE, cE)} a suspension spring (\\(k = ${kval}\\text{ N/m}\\)) extends \\(${xcm}\\text{ cm}\\) from equilibrium. ${EST2_ASKS[k]('the restoring spring force magnitude', '\\(\\text{N}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](rA, cA)} يستطيل نابض تعليق ثابته \\(k = ${kval}\\text{ N/m}\\) مسافة \\(${xcm}\\text{ cm}\\) عن موضع اتزانه. ${EST2_ASKS_AR[k]('مقدار قوة الاستعادة', '\\(\\text{N}\\)')}`,
      val: F,
      alts: makeUniqueAlts(F, [kval * xcm, roundNice(0.5 * F, 2), F + 10, F - 8]),
      solEn: `Convert extension to meters (\\(x = ${roundNice(xcm / 100, 2)}\\text{ m}\\)), then apply Hooke’s law: \\(F = (${kval})(${roundNice(xcm / 100, 2)}) = ${F}\\text{ N}\\).`,
      solAr: `نحوّل الاستطالة للمتر \\(${roundNice(xcm / 100, 2)}\\text{ m}\\)، ومن قانون هوك \\(F = ${kval} \\times ${roundNice(xcm / 100, 2)} = ${F}\\text{ N}\\).`,
      hintsEn: ['Convert centimeters to meters first.', 'Apply F = k x.', 'Force is proportional to extension.'],
      hintsAr: ['حوّل السنتيمتر إلى متر بالقسمة على ١٠٠.', 'اضرب ثابت النابض في الاستطالة بالمتر.', 'تأكد من تجانس الوحدات.'],
      sympy_cert: makeDecCert(`(${kval}) * sp.Rational(${xcm}, 100)`, F),
      ...fig,
    }, 'dyn-hooke');
  }

  // F5 (Easy, 8): Centripetal force F_c = m * v^2 / r
  for (let k = 0; k < 8; k++) {
    const m = 4 + (k % 4) * 2;
    const v = 6 + k * 2;
    const r = 4 + (k % 2) * 4;
    const fc = roundNice((m * v * v) / r);
    const [rE, rA, cE, cA] = rigs[(k + 4) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E2F5-${k}`, 'Circular Rotor Telemetry Table', 'جدول دوران الدوار الدائري', ['Mass (kg)', 'Speed (m/s)', 'Radius (m)'], ['الكتلة', 'السرعة', 'نصف القطر'], [[String(m), String(v), String(r)]], [[String(m), String(v), String(r)]])
      : H.figCircle(`Circular Path Rotor Radius ${r} m (${k + 1})`, `مسار دائري نصف قطره ${r} م (${k + 1})`, r, 80 + k * 5, `v=${v} m/s`, `r=${r} m`);
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](rE, cE)} a \\(${m}\\text{ kg}\\) counterweight circles uniformly at \\(${v}\\text{ m/s}\\) on radius \\(${r}\\text{ m}\\). ${EST2_ASKS[k]('the required centripetal force', '\\(\\text{N}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](rA, cA)} يدور ثقل موازنة كتلته \\(${m}\\text{ kg}\\) بانتظام بسرعة \\(${v}\\text{ m/s}\\) على نصف قطر \\(${r}\\text{ m}\\). ${EST2_ASKS_AR[k]('القوة الجاذبة المركزية اللازمة', '\\(\\text{N}\\)')}`,
      val: fc,
      alts: makeUniqueAlts(fc, [roundNice((m * v) / r, 2), roundNice((v * v) / r, 2), fc * 2, fc + 16]),
      solEn: `Apply \\(F_c = \\frac{mv^2}{r} = \\frac{(${m})(${v}^2)}{${r}} = ${fc}\\text{ N}\\).`,
      solAr: `القوة المركزية \\(F_c = \\frac{(${m})(${v}^2)}{${r}} = ${fc}\\text{ N}\\).`,
      hintsEn: ['Recall F_c = m v² / r.', 'Square tangential speed v before multiplying by m.', 'Divide by circle radius r.'],
      hintsAr: ['تذكر قانون القوة الجاذبة المركزية \\(mv^2 / r\\).', 'ربّع السرعة المماسية أولاً.', 'اقسم على نصف قطر الدوران.'],
      sympy_cert: makeDecCert(`(${m})*(${v})**2 / (${r})`, fc),
      ...fig,
    }, 'dyn-circ');
  }

  // F6 (Medium, 8): Static lever torque balance F1 * r1 = F2 * r2
  for (let k = 0; k < 8; k++) {
    const f1 = 45 + k * 15;
    const r1 = 1.2 + (k % 3) * 0.4;
    const r2 = 1.8 + (k % 2) * 0.6;
    const f2 = roundNice((f1 * r1) / r2);
    const [rE, rA, cE, cA] = rigs[(k + 5) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E2F6-${k}`, 'Pivot Lever Equilibrium Table', 'جدول اتزان الرافعة الدوراني', ['Side', 'Force (N)', 'Lever Arm (m)'], ['الجانب', 'القوة', 'ذراع القوة'], [['Left', String(f1), String(r1)], ['Right', '?', String(r2)]], [['اليسار', String(f1), String(r1)], ['اليمين', '؟', String(r2)]])
      : (k === 1 || k === 5)
        ? H.figNumberline(`Fulcrum Lever Distances (${r1} m vs ${r2} m)`, `أبعاد العزوم حول نقطة الارتكاز (${r1}، ${r2})`, -3, 3, 1, [{ x: -r1, label: `${f1}N` }, { x: 0, label: 'Pivot' }], [{ x: -r1, label: 'يسار' }, { x: 0, label: 'ارتكاز' }])
        : {};
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](rE, cE)} a downward \\(${f1}\\text{ N}\\) load sits \\(${r1}\\text{ m}\\) left of a balanced fulcrum. What downward force \\(${r2}\\text{ m}\\) right restores rotational balance? ${EST2_ASKS[k]('this balancing force', '\\(\\text{N}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](rA, cA)} يرتكز ثقل \\(${f1}\\text{ N}\\) يسار المحور على بُعد \\(${r1}\\text{ m}\\). ما القوة اللازمة على بُعد \\(${r2}\\text{ m}\\) يميناً لإعادة الاتزان؟ ${EST2_ASKS_AR[k]('هذه القوة الموازنة', '\\(\\text{N}\\)')}`,
      val: f2,
      alts: makeUniqueAlts(f2, [roundNice((f1 * r2) / r1, 2), f1, f2 + 10, f2 - 8]),
      solEn: `Equating opposing torques \\(${f1}(${r1}) = F_2(${r2})\\) yields \\(F_2 = ${f2}\\text{ N}\\).`,
      solAr: `بتساوي العزمين \\(${f1}(${r1}) = F_2(${r2})\\) نحصل على \\(F_2 = ${f2}\\text{ N}\\).`,
      hintsEn: ['Rotational equilibrium sets Στ = 0.', 'Compute counterclockwise torque F₁ r₁.', 'Divide by right lever arm r₂.'],
      hintsAr: ['شرط الاتزان الدوراني هو تساوي العزمين المتعاكسين.', 'اضرب القوة اليسرى في ذراعها.', 'اقسم الناتج على الذراع اليمنى.'],
      sympy_cert: makeDecCert(`(${f1}) * sp.Rational(${Math.round(r1 * 10)},10) / sp.Rational(${Math.round(r2 * 10)},10)`, f2),
      ...fig,
    }, 'dyn-torque');
  }

  // F7 (Medium, 8): Inclined plane downslope acceleration without or with friction (30 deg sin=0.5, cos=0.866 or frictionless 30/60)
  for (let k = 0; k < 8; k++) {
    const m = 6 + k * 2;
    const fFric = 5 + (k % 4) * 3;
    const fParallel = roundNice(m * 9.8 * 0.5); // sin(30)=0.5
    const a = roundNice((fParallel - fFric) / m);
    const [rE, rA, cE, cA] = rigs[(k + 6) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E2F7-${k}`, 'Inclined Ramp Friction Table', 'جدول السطح المائل والاحتكاك', ['Mass (kg)', 'Ramp Angle', 'Friction (N)'], ['الكتلة', 'زاوية الميل', 'الاحتكاك'], [[String(m), '30 deg', String(fFric)]], [[String(m), '30', String(fFric)]])
      : H.figTriangle(`30-Degree Inclined Plane Ramp (${m} kg)`, `منحدر بزاوية ٣٠ درجة (${m} كجم)`, [[0, 0], [8, 0], [8, 4.6]], ['Ramp', 'Base', 'Height'], ['30°', '90°', '60°'], 1);
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](rE, cE)} the \\(${m}\\text{ kg}\\) block slides down a \\(30^\\circ\\) ramp opposed by \\(${fFric}\\text{ N}\\) kinetic friction (\\(g = 9.8\\text{ m/s}^2\\)). ${EST2_ASKS[k]('its downslope acceleration', '\\(\\text{m/s}^2\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](rA, cA)} تنزلق الكتلة \\(${m}\\text{ kg}\\) على منحدر زاويته \\(30^\\circ\\) وسط قوة احتكاك معاكسة \\(${fFric}\\text{ N}\\) (\\(g=9.8\\)). ${EST2_ASKS_AR[k]('التسارع الصافي على المنحدر', '\\(\\text{m/s}^2\\)')}`,
      val: a,
      alts: makeUniqueAlts(a, [4.9, roundNice((m * 9.8 - fFric) / m, 2), a + 1.5, a - 1.0]),
      solEn: `Downslope gravity component is \\(${m}(9.8)\\sin 30^\\circ = ${fParallel}\\text{ N}\\). Net force \\(${fParallel} - ${fFric} = ${roundNice(fParallel - fFric)}\\text{ N}\\), giving \\(a = ${a}\\text{ m/s}^2\\).`,
      solAr: `مركبة الوزن الموازية \\(${fParallel}\\text{ N}\\)، والمحصلة \\(${roundNice(fParallel - fFric)}\\text{ N}\\)، إذن التسارع \\(${a}\\text{ m/s}^2\\).`,
      hintsEn: ['Resolve downslope gravity: mg sin 30° = 0.5 mg.', 'Subtract opposing kinetic friction.', 'Divide net downslope force by mass m.'],
      hintsAr: ['احسب مركبة الوزن الموازية للسطح \\(mg\\sin 30^\\circ\\).', 'اطرح قوة الاحتكاك المعاكسة.', 'اقسم القوة المحصلة على الكتلة.'],
      sympy_cert: makeDecCert(`((${m})*sp.Rational(98,10)*sp.sin(sp.pi/6) - (${fFric})) / (${m})`, a),
      ...fig,
    }, 'dyn-ramp');
  }

  // F8 (Medium, 8): Inverse-square universal gravitation F' = F * (r1/r2)^2
  for (let k = 0; k < 8; k++) {
    const F0 = (k + 2) * 180;
    const scaleR = (k % 3) + 2; // 2, 3, 4
    const Fnew = roundNice(F0 / (scaleR * scaleR));
    const [rE, rA, cE, cA] = rigs[(k + 7) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E2F8-${k}`, 'Orbital Gravity Distance Table', 'جدول الجاذبية والبعد المداري', ['Surface Weight (N)', 'Distance Factor', 'Orbital Weight'], ['الوزن السطحي', 'عامل المسافة', 'الوزن المداري'], [[String(F0), `${scaleR} R_E`, '?']], [[String(F0), `${scaleR} R`, '؟']])
      : (k === 1 || k === 5)
        ? H.figPlot(`Inverse-Square Weight Curve (W0=${F0}N)`, `منحنى التربيع العكسي للوزن (${F0})`, [1, scaleR + 1], [0, F0 + 80], [`${F0}/(x*x)`], [[1, F0], [scaleR, Fnew]])
        : {};
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](rE, cE)} an instrument probe weighs \\(${F0}\\text{ N}\\) at Earth’s surface (radius \\(R_E\\)) before ascending to orbital distance \\(${scaleR} R_E\\) from Earth’s center. ${EST2_ASKS[k]('its gravitational weight there', '\\(\\text{N}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](rA, cA)} يزن مجس \\(${F0}\\text{ N}\\) على سطح الأرض ثم يصعد إلى بُعد \\(${scaleR} R_E\\) من مركز الأرض. ${EST2_ASKS_AR[k]('وزنه عند ذلك الارتفاع', '\\(\\text{N}\\)')}`,
      val: Fnew,
      alts: makeUniqueAlts(Fnew, [roundNice(F0 / scaleR, 2), F0 * scaleR, Fnew + 25, Fnew - 15]),
      solEn: `By Newton’s inverse-square law, dividing center distance by factor \\(${scaleR}\\) reduces weight by \\(${scaleR}^2 = ${scaleR * scaleR}\\): \\(${F0} / ${scaleR * scaleR} = ${Fnew}\\text{ N}\\).`,
      solAr: `وفق قانون التربيع العكسي يُقسم الوزن على مربع المسافة \\(${scaleR * scaleR}\\): \\(${F0} / ${scaleR * scaleR} = ${Fnew}\\text{ N}\\).`,
      hintsEn: ['Weight obeys F ∝ 1/r² from Earth’s center.', 'Square the distance multiplier.', 'Divide surface weight by r_factor².'],
      hintsAr: ['تتناقص الجاذبية عكسياً مع مربع البعد عن المركز.', 'ربّع عامل مضاعفة البعد.', 'اقسم الوزن السطحي على مربع العامل.'],
      sympy_cert: makeDecCert(`(${F0}) / (${scaleR})**2`, Fnew),
      ...fig,
    }, 'dyn-grav');
  }

  // F9 (Medium, 8): Kepler III Law T2 = T1 * (r2/r1)^(3/2)
  const kepTriples = [[4, 8], [9, 27], [16, 64], [25, 125], [4, 8], [9, 27], [16, 64], [25, 125]];
  for (let k = 0; k < 8; k++) {
    const [rRatio, tMult] = kepTriples[k];
    const T1 = 1.5 + Math.floor(k / 4) * 1.5 + (k % 4) * 0.5;
    const T2 = roundNice(T1 * tMult);
    const [rE, rA, cE, cA] = rigs[k];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E2F9-${k}`, 'Satellite Kepler Orbit Table', 'جدول مدارات الأقمار الصناعية', ['Inner Period (yr)', 'Radius Ratio r2/r1', 'Outer Period'], ['الزمن الداخلي', 'نسبة المدارين', 'الزمن الخارجي'], [[String(T1), String(rRatio), '?']], [[String(T1), String(rRatio), '؟']])
      : (k === 2 || k === 6)
        ? H.figBars(`Kepler Orbital Scaling (r ratio ${rRatio})`, `نسب مدارات كبلر (${rRatio})`, ['Radius Ratio', 'Inner T (yr)'], ['نسبة البعد', 'الزمن الداخلي'], [rRatio, T1])
        : {};
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](rE, cE)} an inner moon orbits in \\(${T1}\\text{ years}\\) while an outer moon orbits the same planet at \\(${rRatio}\\) times that orbital radius. ${EST2_ASKS[k]('the outer moon’s orbital period', 'years')}`,
      qAr: `${EST2_OPENERS_AR[k](rA, cA)} يدور قمر داخلي بزمن دوري \\(${T1}\\) سنة، بينما يدور قمر خارجي على بُعد \\(${rRatio}\\) أضعاف نصف قطره. ${EST2_ASKS_AR[k]('الزمن الدوري للقمر الخارجي', 'سنوات')}`,
      val: T2,
      alts: makeUniqueAlts(T2, [roundNice(T1 * rRatio, 2), roundNice(T1 * rRatio * rRatio, 2), T2 + 12, T2 - 8]),
      solEn: `Kepler’s Third Law gives \\((T_2/${T1})^2 = ${rRatio}^3\\), so \\(T_2 = ${T1} \\times ${tMult} = ${T2}\\text{ years}\\).`,
      solAr: `من قانون كبلر الثالث \\((T_2/${T1})^2 = ${rRatio}^3\\)، إذن \\(T_2 = ${T1} \\times ${tMult} = ${T2}\\) سنة.`,
      hintsEn: ['Apply (T₂ / T₁)² = (r₂ / r₁)³.', 'Cube the radius ratio first, then take square root.', 'Multiply by inner orbital period.'],
      hintsAr: ['استخدم قانون كبلر الثالث \\(T^2 \\propto r^3\\).', 'كعّب نسبة نصف القطر ثم خذ الجذر التربيعي.', 'اضرب في الزمن الدوري الداخلي.'],
      sympy_cert: makeDecCert(`sp.Rational(${Math.round(T1 * 10)},10) * sp.sqrt((${rRatio})**3)`, T2),
      ...fig,
    }, 'dyn-kepler');
  }

  // F10 (Medium, 8): Concurrent perpendicular forces F_x, F_y -> acceleration a = sqrt(Fx^2+Fy^2)/m
  for (let k = 0; k < 8; k++) {
    const triples = [[6, 8, 10], [9, 12, 15], [5, 12, 13], [8, 15, 17], [12, 16, 20], [15, 20, 25], [10, 24, 26], [18, 24, 30]];
    const [fx, fy, fnet] = triples[k];
    const m = 2 + (k % 3) * 2;
    const a = roundNice(fnet / m);
    const [rE, rA, cE, cA] = rigs[(k + 1) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E2F10-${k}`, 'Perpendicular Force Vector Table', 'جدول القوى المتعامدة', ['Mass (kg)', 'F_x (N)', 'F_y (N)'], ['الكتلة', 'القوة السينية', 'القوة الصادية'], [[String(m), String(fx), String(fy)]], [[String(m), String(fx), String(fy)]])
      : H.figTriangle(`Concurrent Forces Triangle (${fx} N, ${fy} N)`, `مثلث القوتين المتعامدتين (${fx}، ${fy})`, [[0, 0], [fx, 0], [fx, fy]], [String(fx), String(fy), 'F_net'], ['', '90°', ''], 1);
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](rE, cE)} perpendicular forces \\(${fx}\\text{ N}\\) and \\(${fy}\\text{ N}\\) act jointly on the \\(${m}\\text{ kg}\\) load. ${EST2_ASKS[k]('its acceleration magnitude', '\\(\\text{m/s}^2\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](rA, cA)} تؤثر قوتان متعامدتان \\(${fx}\\text{ N}\\) و\\(${fy}\\text{ N}\\) معاً في كتلة \\(${m}\\text{ kg}\\). ${EST2_ASKS_AR[k]('مقدار التسارع المحصل', '\\(\\text{m/s}^2\\)')}`,
      val: a,
      alts: makeUniqueAlts(a, [roundNice((fx + fy) / m, 2), fnet, a + 2, a - 1]),
      solEn: `Net force \\(F_{\\text{net}} = \\sqrt{${fx}^2 + ${fy}^2} = ${fnet}\\text{ N}\\), yielding acceleration \\(a = ${fnet}/${m} = ${a}\\text{ m/s}^2\\).`,
      solAr: `محصلة القوى المتعامدة \\(${fnet}\\text{ N}\\)، إذن التسارع \\(${fnet}/${m} = ${a}\\text{ m/s}^2\\).`,
      hintsEn: ['Compute Pythagorean resultant force first.', 'Do not add perpendicular forces arithmetically.', 'Divide net force magnitude by mass m.'],
      hintsAr: ['أوجد محصلة القوتين المتعامدتين بفيثاغورس أولاً.', 'لا تجمع القوتين جمعاً جبرياً مباشراً.', 'اقسم المحصلة على الكتلة.'],
      sympy_cert: makeDecCert(`sp.sqrt((${fx})**2 + (${fy})**2) / (${m})`, a),
      ...fig,
    }, 'dyn-fnet2d');
  }

  // F11 (Hard, 8): Atwood pulley system tension T = 2*m1*m2*9.8 / (m1 + m2)
  for (let k = 0; k < 8; k++) {
    const m1 = 2 + k;
    const m2 = 6 + k;
    const a = roundNice(((m2 - m1) * 9.8) / (m1 + m2));
    const T = roundNice((2 * m1 * m2 * 9.8) / (m1 + m2));
    const [rE, rA, cE, cA] = rigs[(k + 2) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E2F11-${k}`, 'Atwood Pulley Mass Table', 'جدول نظام بكرة آتوود', ['Mass m1 (kg)', 'Mass m2 (kg)', 'g (m/s^2)'], ['الكتلة الأولى', 'الكتلة الثانية', 'الجاذبية'], [[String(m1), String(m2), '9.8']], [[String(m1), String(m2), '9.8']])
      : (k === 2 || k === 5)
        ? H.figBars(`Atwood System Mass Split (${m1} vs ${m2} kg)`, `مقارنة كتلتي البكرة (${m1} و${m2})`, ['m1 (kg)', 'm2 (kg)'], ['الكتلة الصغرى', 'الكتلة الكبرى'], [m1, m2])
        : {};
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](rE, cE)} masses \\(m_1 = ${m1}\\text{ kg}\\) and \\(m_2 = ${m2}\\text{ kg}\\) hang across a frictionless massless pulley (\\(g = 9.8\\text{ m/s}^2\\)). ${EST2_ASKS[k]('the rope tension during acceleration', '\\(\\text{N}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](rA, cA)} تتدلى كتلتان \\(m_1 = ${m1}\\text{ kg}\\) و\\(m_2 = ${m2}\\text{ kg}\\) عبر بكرة ملساء مهملة الكتلة (\\(g=9.8\\)). ${EST2_ASKS_AR[k]('قوة الشد في الحبل', '\\(\\text{N}\\)')}`,
      val: T,
      alts: makeUniqueAlts(T, [roundNice(m1 * 9.8, 2), roundNice(m2 * 9.8, 2), T + 8, T - 6]),
      solEn: `System acceleration \\(a = \\frac{(${m2}-${m1})(9.8)}{${m1 + m2}} = ${a}\\text{ m/s}^2\\). Tension \\(T = m_1(g+a) = \\frac{2(${m1})(${m2})(9.8)}{${m1 + m2}} = ${T}\\text{ N}\\).`,
      solAr: `بتطبيق قانون آتوود للشد: \\(T = \\frac{2(${m1})(${m2})(9.8)}{${m1 + m2}} = ${T}\\text{ N}\\).`,
      hintsEn: ['First find system acceleration a = (m₂ − m₁)g / (m₁ + m₂).', 'Apply Newton II to rising lighter mass: T − m₁g = m₁a.', 'Tension must lie strictly between m₁g and m₂g.'],
      hintsAr: ['أوجد التسارع المشترك أولاً من فرق الوزنين على مجموع الكتلتين.', 'اعزل الكتلة الصغرى الصاعدة: الشد يساوي \\(m_1(g+a)\\).', 'يجب أن يقع الشد بين وزني الكتلتين.'],
      sympy_cert: makeDecCert(`2*(${m1})*(${m2})*sp.Rational(98,10) / ((${m1})+(${m2}))`, T, 10000),
      ...fig,
    }, 'dyn-atwood');
  }

  // F12 (Hard, 8): Unbanked curve max speed v_max = sqrt(mu_s * 9.8 * r)
  for (let k = 0; k < 8; k++) {
    const mu = 0.5;
    const rList = [20, 45, 80, 125, 180, 245, 320, 405]; // 0.5*9.8*r = 4.9 * r -> 98? wait: 4.9 * 10 = 49 (v=7), 4.9 * 40 = 196 (v=14), 4.9 * 90 = 441 (v=21)!!
    const sqMult = [1, 4, 9, 16, 25, 36, 49, 64][k];
    const r = 10 * sqMult; // Wait: 0.5 * 9.8 * 10 = 49 -> sqrt = 7! 49*4 = 196 -> 14! Let's use r smaller by using mu=0.2 or 0.5: 10*1 = 10m (v=7), 10*4 = 40m (v=14), 10*9 = 90m (v=21), 10*16 = 160m (v=28), 10*25 = 250m (v=35)...
    const vmax = 7 * (k + 1);
    const [rE, rA, cE, cA] = rigs[(k + 3) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E2F12-${k}`, 'Curve Traction Speed Table', 'جدول سرعة الانعطاف الآمنة', ['Radius r (m)', 'Static mu_s', 'g (m/s^2)'], ['نصف القطر', 'الاحتكاك السكوني', 'الجاذبية'], [[String(r), '0.50', '9.8']], [[String(r), '0.50', '9.8']])
      : H.figCircle(`Unbanked Turn Curve Radius ${r} m (${k + 1})`, `منعطف أفقي نصف قطره ${r} م (${k + 1})`, r, 90, 'v_max = ?', `r=${r} m`);
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](rE, cE)} a vehicle enters a flat unbanked circular curve of radius \\(${r}\\text{ m}\\) with tire static friction \\(\\mu_s = 0.50\\) (\\(g = 9.8\\text{ m/s}^2\\)). ${EST2_ASKS[k]('the maximum speed without skidding', '\\(\\text{m/s}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](rA, cA)} تدخل مركبة منعطفاً دائرياً أفقياً نصف قطره \\(${r}\\text{ m}\\) بمعامل احتكاك سكوني \\(\\mu_s = 0.50\\) (\\(g=9.8\\)). ${EST2_ASKS_AR[k]('أقصى سرعة آمنة دون انزلاق', '\\(\\text{m/s}\\)')}`,
      val: vmax,
      alts: makeUniqueAlts(vmax, [vmax * 2, roundNice(4.9 * r, 1), vmax + 5, vmax - 3]),
      solEn: `Equating \\(\\mu_s mg = mv^2/r\\) yields \\(v_{\\max} = \\sqrt{0.50(9.8)(${r})} = \\sqrt{${roundNice(4.9 * r)}} = ${vmax}\\text{ m/s}\\).`,
      solAr: `بمساواة الاحتكاك السكوني بالقوة المركزية: \\(v_{\\max} = \\sqrt{0.50 \\times 9.8 \\times ${r}} = ${vmax}\\text{ m/s}\\).`,
      hintsEn: ['Static friction supplies centripetal force mv²/r.', 'Mass cancels out: v = sqrt(mu_s * g * r).', 'Take the square root of 4.9 * r.'],
      hintsAr: ['يوفر الاحتكاك السكوني القوة الجاذبة المركزية.', 'تُختصر الكتلة فينتج \\(\\sqrt{\\mu_s g r}\\).', 'احسب الجذر التربيعي لـ \\(4.9 \\times r\\).'],
      sympy_cert: H.makeSympyIntCert(`sp.sqrt(sp.Rational(1,2)*sp.Rational(98,10)*(${r}))`, vmax),
      ...fig,
    }, 'dyn-turn');
  }

  // F13 (Hard, 8): Bridge beam support reaction via torque balance
  for (let k = 0; k < 8; k++) {
    const L = 8;
    const mBeam = 40 + k * 10;
    const mLoad = 20 + k * 10;
    const xLoad = 2 + (k % 3); // 2, 3, 4
    const Fr = roundNice((mBeam * 9.8 * 4 + mLoad * 9.8 * xLoad) / L);
    const [rE, rA, cE, cA] = rigs[(k + 4) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E2F13-${k}`, 'Beam Support Torque Table', 'جدول اتزان دعامات الجسر', ['Beam Mass (kg)', 'Load Mass (kg)', 'Load Pos (m)'], ['كتلة الجسر', 'كتلة الحمل', 'موقع الحمل'], [[String(mBeam), String(mLoad), String(xLoad)]], [[String(mBeam), String(mLoad), String(xLoad)]])
      : (k === 1 || k === 5)
        ? H.figNumberline(`8m Bridge Load Placement (${xLoad} m from Left)`, `توزيع الأحمال على جسر ٨ أمتار (${xLoad} م)`, 0, 8, 2, [{ x: xLoad, label: `${mLoad}kg` }, { x: 4, label: 'CM' }], [{ x: xLoad, label: 'حمل' }, { x: 4, label: 'المركز' }])
        : {};
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](rE, cE)} a uniform \\(8.0\\text{ m}\\) span of mass \\(${mBeam}\\text{ kg}\\) rests on end piers with an extra \\(${mLoad}\\text{ kg}\\) motor placed \\(${xLoad}\\text{ m}\\) from the left pier (\\(g = 9.8\\)). ${EST2_ASKS[k]('the upward force at the right pier', '\\(\\text{N}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](rA, cA)} عارضة متجانسة طولها \\(8.0\\text{ m}\\) وكتلتها \\(${mBeam}\\text{ kg}\\) ترتكز على دعامتين عند الطرفين، ووضع محرك \\(${mLoad}\\text{ kg}\\) على بُعد \\(${xLoad}\\text{ m}\\) من اليسار (\\(g=9.8\\)). ${EST2_ASKS_AR[k]('قوة الرفع عند الدعامة اليمنى', '\\(\\text{N}\\)')}`,
      val: Fr,
      alts: makeUniqueAlts(Fr, [roundNice((mBeam + mLoad) * 9.8, 2), roundNice((mBeam + mLoad) * 4.9, 2), Fr + 49, Fr - 35]),
      solEn: `Taking torques about left pier eliminates left force: \\(8.0 F_R = (${mBeam})(9.8)(4.0) + (${mLoad})(9.8)(${xLoad})\\), giving \\(F_R = ${Fr}\\text{ N}\\).`,
      solAr: `بأخذ العزوم حول الدعامة اليسرى: \\(8.0 F_R = (${mBeam})(9.8)(4) + (${mLoad})(9.8)(${xLoad})\\) فتنتج \\(${Fr}\\text{ N}\\).`,
      hintsEn: ['Place the torque pivot at the left pier to eliminate left force.', 'Uniform beam weight acts at its midpoint (4.0 m).', 'Divide total clockwise torque by full 8.0 m span.'],
      hintsAr: ['ضع محور العزم عند الدعامة اليسرى لإلغاء مجهولها.', 'وزن العارضة المتجانسة يؤثر في المنتصف عند ٤ أمتار.', 'اقسم مجموع العزوم على طول الجسر الكلي.'],
      sympy_cert: makeDecCert(`((${mBeam})*sp.Rational(98,10)*4 + (${mLoad})*sp.Rational(98,10)*(${xLoad})) / 8`, Fr),
      ...fig,
    }, 'dyn-beam');
  }

  // F14 (Hard, 8): Orbital speed ratio v_1 / v_2 or planetary surface g' = g * (M/R^2)
  for (let k = 0; k < 8; k++) {
    const mMult = 2 + (k % 3); // 2, 3, 4
    const rMult = 2 + Math.floor(k / 3); // 2, 3, 4
    const gp = roundNice(9.8 * (mMult / (rMult * rMult)), 4);
    const [rE, rA, cE, cA] = rigs[(k + 5) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E2F14-${k}`, 'Exoplanet Gravity Scaling Table', 'جدول جاذبية الكواكب الخارجية', ['Planet Mass / M_E', 'Radius / R_E', 'Earth g'], ['نسبة الكتلة', 'نسبة نصف القطر', 'جاذبية الأرض'], [[String(mMult), String(rMult), '9.8']], [[String(mMult), String(rMult), '9.8']])
      : (k === 2 || k === 6)
        ? H.figBars(`Exoplanet Gravity Factors (${mMult}M, ${rMult}R)`, `عوامل جاذبية الكوكب (${mMult}، ${rMult})`, ['Mass Ratio', 'Radius Ratio'], ['نسبة الكتلة', 'نسبة القطر'], [mMult, rMult])
        : {};
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](rE, cE)} a surveyed rocky planet possesses \\(${mMult}\\) times Earth’s mass and \\(${rMult}\\) times Earth’s radius (take Earth \\(g = 9.8\\text{ m/s}^2\\)). ${EST2_ASKS[k]('surface gravitational acceleration on that planet', '\\(\\text{m/s}^2\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](rA, cA)} يمتلك كوكب صخري \\(${mMult}\\) أمثال كتلة الأرض و\\(${rMult}\\) أمثال نصف قطرها (جاذبية الأرض \\(9.8\\text{ m/s}^2\\)). ${EST2_ASKS_AR[k]('تسارع الجاذبية على سطحه', '\\(\\text{m/s}^2\\)')}`,
      val: gp,
      alts: makeUniqueAlts(gp, [roundNice((9.8 * mMult) / rMult, 2), roundNice(9.8 * rMult / mMult, 2), gp + 2.5, gp + 5]),
      solEn: `Surface gravity scales as \\(g\' = g_E \\frac{M/M_E}{(R/R_E)^2} = 9.8 \\times \\frac{${mMult}}{${rMult}^2} = ${gp}\\text{ m/s}^2\\).`,
      solAr: `يتناسب تسارع الجاذبية مع \\(M/R^2\\)؛ لذا \\(g\' = 9.8 \\times \\frac{${mMult}}{${rMult}^2} = ${gp}\\text{ m/s}^2\\).`,
      hintsEn: ['Write g = G M / R².', 'Divide mass multiplier by squared radius multiplier.', 'Multiply ratio by 9.8 m/s².'],
      hintsAr: ['استخدم \\(g = GM/R^2\\).', 'اقسم عامل الكتلة على مربع عامل نصف القطر.', 'اضرب النسبة في ٩٫٨.'],
      sympy_cert: makeDecCert(`sp.Rational(98,10) * (${mMult}) / (${rMult})**2`, gp, 10000),
      ...fig,
    }, 'dyn-exog');
  }

  // F15 (Hard, 8): Two-block horizontal pull tension between m1 and m2 on rough or frictionless deck
  for (let k = 0; k < 8; k++) {
    const m1 = 3 + k;
    const m2 = 5 + (k % 4) * 2;
    const Fpull = (m1 + m2) * (2 + (k % 3)); // clean integer a!
    const a = Fpull / (m1 + m2);
    const T = m1 * a; // m1 trails behind m2 pulled by Fpull
    const [rE, rA, cE, cA] = rigs[(k + 6) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E2F15-${k}`, 'Coupled Train Pull Table', 'جدول سحب العربات المربوطة', ['Rear m1 (kg)', 'Lead m2 (kg)', 'Lead Pull F (N)'], ['الخلفية', 'الأمامية', 'قوة السحب'], [[String(m1), String(m2), String(Fpull)]], [[String(m1), String(m2), String(Fpull)]])
      : (k === 1 || k === 5)
        ? H.figBars(`Coupled Masses & Applied Pull (${m1}+${m2}kg)`, `الكتلتان المترابطتان والقوة (${m1}، ${m2})`, ['Rear m1 (kg)', 'Lead m2 (kg)', 'Pull F (N)'], ['الخلفية', 'الأمامية', 'السحب'], [m1, m2, Fpull])
        : {};
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](rE, cE)} a rear \\(${m1}\\text{ kg}\\) cart is linked by a taut cable to a front \\(${m2}\\text{ kg}\\) cart pulled forward by \\(${Fpull}\\text{ N}\\) on a frictionless rail. ${EST2_ASKS[k]('the tension in the connecting cable', '\\(\\text{N}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](rA, cA)} عربة خلفية \\(${m1}\\text{ kg}\\) مربوطة بعربة أمامية \\(${m2}\\text{ kg}\\) وتسحبهما قوة أمامية \\(${Fpull}\\text{ N}\\) على سكة ملساء. ${EST2_ASKS_AR[k]('قوة الشد في الكابل الواصل بينهما', '\\(\\text{N}\\)')}`,
      val: T,
      alts: makeUniqueAlts(T, [Fpull, m2 * a, T + 6, T - 4]),
      solEn: `Combined system acceleration \\(a = \\frac{${Fpull}}{${m1}+${m2}} = ${a}\\text{ m/s}^2\\). Tension pulls only rear cart \\(m_1\\): \\(T = ${m1}(${a}) = ${T}\\text{ N}\\).`,
      solAr: `التسارع الكلي \\(${a}\\text{ m/s}^2\\)، والشد يسحب العربة الخلفية وحدها: \\(T = ${m1}(${a}) = ${T}\\text{ N}\\).`,
      hintsEn: ['Compute shared acceleration a = F / (m₁ + m₂) first.', 'Only the rear cart is pulled solely by the cable tension.', 'Multiply m₁ by shared acceleration a.'],
      hintsAr: ['احسب التسارع المشترك بقسمة القوة على مجموع الكتلتين.', 'العربة الخلفية تتحرك بفضل الشد وحده.', 'اضرب كتلة الخلفية في التسارع المشترك.'],
      sympy_cert: H.makeSympyIntCert(`(${m1}) * (${Fpull}) / ((${m1}) + (${m2}))`, T),
      ...fig,
    }, 'dyn-couple');
  }

  // 40 Unique Conceptual Items (14E, 13M, 13H)
  const ch2Concepts = [
    ['easy', 'Which physical property measures an object’s intrinsic resistance to changes in its velocity state?', 'أي خاصية فيزيائية تقيس مقاومة الجسم الذاتية لتغير حالته الحركية؟', 'Inertial mass', 'الكتلة القصورية', [['Instantaneous weight', 'الوزن الآني'], ['Kinetic friction coefficient', 'معامل الاحتكاك الحركي'], ['Surface contact area', 'مساحة التلامس السطحية']], 'Newton’s First Law defines inertia—quantified strictly by mass—as resistance to acceleration.', 'يقيس القصور الذاتي بالكتلة ويمثل ممانعة الجسم لتغير سرعته.', ['Relate F = m a when F is held fixed.', 'تذكر قانون نيوتن الثاني عند ثبات القوة.', 'Does mass change on the Moon?']],
    ['easy', 'A book rests motionless on a horizontal desk. What forms the Newton Third Law reaction partner to Earth’s downward gravitational pull on the book?', 'كتاب ساكن على طاولة أفقية. ما قوة رد الفعل وفق قانون نيوتن الثالث لجذب الأرض للكتاب نحو الأسفل؟', 'Upward gravitational pull of the book on Earth', 'قوة جذب الكتاب للأرض نحو الأعلى', [['Upward normal force from the desk onto the book', 'القوة العمودية من الطاولة على الكتاب'], ['Downward push of the book onto the desk', 'ضغط الكتاب على الطاولة للأسفل'], ['Static friction preventing sliding', 'الاحتكاك السكوني الأفقي']], 'Action-reaction pairs reverse the two interacting bodies and share the exact same interaction force type (gravity here).', 'قوتا الفعل ورد الفعل تكونان من النوع نفسه وتتبادلان الجسمين (الأرض تجذب الكتاب والكتاب يجذب الأرض).', ['Normal force is contact; gravity is non-contact.', 'العمودية قوة تلامس والجاذبية قوة مجال.', 'Swap "Earth" and "book" in the interaction phrase.']],
    ['easy', 'When an elevator travels upward at strictly constant speed, how does a passenger’s scale reading compare to true stationary weight?', 'عندما يصعد مصعد بسرعة ثابتة تماماً، كيف تكون قراءة الميزان مقارنة بالوزن الحقيقي؟', 'Exactly equal to true weight mg', 'مساوية تماماً للوزن الحقيقي mg', [['Noticeably heavier than mg', 'أكبر من الوزن الحقيقي'], ['Noticeably lighter than mg', 'أصغر من الوزن الحقيقي'], ['Zero due to uniform upward drift', 'صفراً بسبب الصعود المنتظم']], 'Constant speed in one direction yields zero acceleration (a = 0), so upward normal force matches downward weight.', 'السرعة المنتظمة تعني انعدام التسارع؛ لذا تتساوى القوة العمودية مع الوزن الحقيقي تماماً.', ['What is acceleration when velocity is steady?', 'كم التسارع عند ثبات السرعة؟', 'Set a = 0 in F_N − mg = ma.']],
    ['easy', 'Which factor alters maximum static friction between two dry wooden surfaces resting on a horizontal floor?', 'أي عامل يغيّر أقصى قوة احتكاك سكوني بين سطحين خشبيين جافين على أرضية أفقية؟', 'Normal force pressing the two surfaces together', 'القوة العمودية الضاغطة بين السطحين', [['Apparent surface contact area', 'مساحة التلامس الظاهرية'], ['Sliding speed once moving slowly', 'سرعة الحركة البطيئة'], ['Color and thickness of the wooden block', 'لون الكتلة وسمكها']], 'Dry Coulomb friction f_s,max = μ_s F_N depends on surface nature (μ_s) and normal load F_N, not macroscopic area.', 'يتوقف الاحتكاك الجاف على طبيعة السطحين والقوة العمودية الضاغطة ولا يعتمد على مساحة السطح.', ['Write f_s,max = μ_s F_N.', 'اكتب صيغة أقصى احتكاك سكوني.', 'Area does not appear in Coulomb’s law.']],
    ['easy', 'In uniform circular motion, what is the direction of the instantaneous velocity vector relative to the net centripetal force?', 'في الحركة الدائرية المنتظمة، ما الزاوية بين متجه السرعة اللحظية ومتجه القوة المركزية؟', 'Strictly perpendicular (90°, tangent vs inward radial)', 'متعامدان تماماً بزاوية ٩٠° (مماسي ونحو المركز)', [['Parallel in the same forward direction (0°)', 'متوازيان في الاتجاه نفسه'], ['Antiparallel directly opposite (180°)', 'متعاكسان تماماً بزاوية ١٨٠°'], ['Always angled at 45° outward', 'بزاوية ٤٥° للخارج']], 'Tangential velocity grazes the circle rim while centripetal force pulls straight inward toward the center at 90°.', 'تتجه السرعة مماسياً للدائرة بينما تشير القوة المركزية نحو المركز عمودياً على الحركة.', ['Velocity traces the tangent; force points along radius.', 'السرعة مماسية والقوة نصف قطرية نحو المركز.', 'What angle meets a radius at a tangent?']],
    ['easy', 'If the string whirling a horizontal ball snaps suddenly at the northmost point of a counterclockwise orbit, which way does the ball fly?', 'انقطع خيط يدير كرة في مسار أفقي عكس عقارب الساعة عند أقصى نقطة شمالاً. في أي اتجاه تطير الكرة؟', 'Straight west along the instantaneous tangent', 'غرباً في خط مستقيم مع المماس اللحظي', [['Radially outward straight north', 'شمالاً نحو الخارج مباشرة'], ['Radially inward toward the hand', 'نحو المركز مباشرة'], ['Along a tightening spiral curve', 'في مسار حلزوني متضيق']], 'Once centripetal force vanishes, Newton’s First Law carries the ball straight along its current westward tangent velocity.', 'بزوال الشد تستمر الكرة بالقصور الذاتي في خط مستقيم باتجاه المماس الغربي لتلك اللحظة.', ['Which direction does velocity point at the top of a CCW circle?', 'أين تتجه السرعة في قمة دائرة عكس عقارب الساعة؟', 'No force means straight-line inertia.']],
    ['easy', 'Why do astronauts orbiting aboard the International Space Station float weightlessly inside the cabin?', 'لماذا يطفو رواد الفضاء داخل محطة الفضاء الدولية وكأنهم بلا وزن؟', 'Both astronauts and station continuously free-fall around Earth together', 'لأن الرواد والمحطة في حالة سقوط حر مستمر معاً حول الأرض', [['Earth’s gravitational field drops to zero at 400 km altitude', 'لأن جاذبية الأرض تنعدم عند ارتفاع ٤٠٠ كم'], ['Cabin air pressure cancels all gravitational forces', 'لأن ضغط الهواء يلغي الجاذبية'], ['Centrifugal thrust from rocket engines balances gravity', 'لأن المحركات تدفعهم للأعلى دائماً']], 'Gravity at ISS altitude is still ~89% of surface strength, supplying the centripetal acceleration of continuous orbital free fall.', 'تظل جاذبية الأرض قوية في المدار، لكن سقوط المحطة والرائد معاً بالتسارع نفسه يلغي قوة التلامس العمودية.', ['Compute g at 400 km vs R_E = 6370 km.', 'تأكد أن الجاذبية لا تنعدم في المدار المنخفض.', 'Orbital motion is continuous free fall.']],
    ['easy', 'How does kinetic friction typically compare to maximum static friction for identical dry surfaces?', 'كيف يُقارن الاحتكاك الحركي بأقصى احتكاك سكوني للسطحين الجافين نفسيهما؟', 'Kinetic friction is smaller (μ_k < μ_s)', 'الاحتكاك الحركي أصغر دائماً (μ_k < μ_s)', [['Kinetic friction is strictly larger', 'الاحتكاك الحركي أكبر دائماً'], ['Both coefficients are always identical', 'يتساويان في جميع المواد'], ['Kinetic friction drops instantaneously to zero', 'ينعدم الاحتكاك الحركي فور الحركة']], 'Interlocking microscopic asperities grip more strongly while stationary, so breaking free requires a larger initial push.', 'تتداخل النتوءات المجهرية بقوة أكبر أثناء السكون؛ لذا يلزم دفع أكبر لبدء الحركة مقارنة باستمرارها.', ['Think about pushing a heavy desk to get it moving vs keeping it sliding.', 'قارن قوة بدء تحريك مكتب ثقيل بالقوة اللازمة لاستمرار انزلاقه.', 'μ_s exceeds μ_k.']],
    ['easy', 'If Earth’s radius somehow doubled while keeping its total mass unchanged, what would happen to surface gravitational field g?', 'لو تضاعف نصف قطر الأرض مرتين مع بقاء كتلتها ثابتة، فكيف يتغير تسارع الجاذبية السطحي؟', 'It would drop to one-fourth (2.45 m/s²)', 'ينخفض إلى الربع ليصبح ٢٫٤٥ م/ث²', [['It would drop in half (4.9 m/s²)', 'ينخفض إلى النصف فقط'], ['It would double (19.6 m/s²)', 'يتضاعف مرتين'], ['It would stay invariant at 9.8 m/s²', 'يبقى ثابتاً عند ٩٫٨ م/ث²']], 'Since g = GM/R², doubling radius divides surface field by 2² = 4.', 'لأن تسارع الجاذبية يتناسب عكسياً مع مربع نصف القطر فإنه ينقسم على ٤.', ['Recall g = GM / R².', 'اكتب معادلة تسارع الجاذبية السطحي.', 'Substitute 2R into the denominator.']],
    ['easy', 'What condition guarantees translational equilibrium for a suspended traffic light hanging from two angled cables?', 'ما الشرط الكافي للاتزان الانتقالي لإشارة مرور معلقة بحبلين مائلين؟', 'Both horizontal and vertical force components sum independently to zero', 'انعدام مجموع المركبات الأفقية ومجموع المركبات الرأسية كلاً على حدة', [['Horizontal tension equals downward weight', 'تساوي الشد الأفقي مع الوزن'], ['Both cables always pull strictly upward at 90°', 'شد الحبلين عمودياً دائماً'], ['Net force equals upward acceleration g', 'تساوي المحصلة مع الجاذبية']], 'Equilibrium requires ∑F_x = 0 and ∑F_y = 0 simultaneously across orthogonal axes.', 'يتطلب الاتزان انعدام المحصلة في الاتجاهين الأفقي والرأسي معاً.', ['Decompose angled tensions into x and y components.', 'حلل قوتي الشد إلى مركبتين متعامدتين.', 'Both axes must balance to zero.']],
    ['easy', 'Which physical quantity changes continuously during uniform circular motion even though speed stays steady?', 'أي كمية فيزيائية تتغير باستمرار في الحركة الدائرية المنتظمة رغم ثبات مقدار السرعة؟', 'Linear momentum and velocity vectors', 'متجها السرعة والزخم الخطي', [['Kinetic energy', 'الطاقة الحركية'], ['Orbital radius', 'نصف قطر المدار'], ['Angular speed magnitude', 'مقدار السرعة الزاوية']], 'Velocity and linear momentum are vectors whose directions rotate continuously around the circle.', 'السرعة والزخم الخطي كميتان متجهتان يتغير اتجاههما في كل لحظة على المسار الدائري.', ['Which listed quantities depend on direction?', 'أي كمية من الخيارات تحمل اتجاهاً؟', 'Scalar KE stays invariant.']],
    ['easy', 'When two forces of 12 N and 12 N pull symmetrically at 120° apart on a bolt, what is their resultant magnitude?', 'تؤثر قوتان متساويتان ١٢ نيوتن و١٢ نيوتن بزاوية ١٢٠° بينهما في مسمار. ما مقدار محصلتهما؟', '\\(12\\text{ N}\\)', '\\(12\\text{ N}\\)', [['\\(0\\text{ N}\\)', '\\(0\\text{ N}\\)'], ['\\(17\\text{ N}\\)', '\\(17\\text{ N}\\)'], ['\\(24\\text{ N}\\)', '\\(24\\text{ N}\\)']], 'Symmetric components along the bisector equal 2(12)cos(60°) = 24(0.5) = 12 N.', 'تتلغى المركبات المتعامدة وتُجمع المركبات على المنصف: \\(2(12)\\cos 60^\\circ = 12\\text{ N}\\).', ['Bisect 120° into two 60° components.', 'قسّم الزاوية ١٢٠° إلى ٦٠° لكل متجه مع المنصف.', 'Evaluate 2 F cos 60°.']],
    ['easy', 'Why does a car passenger feel pressed against the outside door during a sharp left turn?', 'لماذا يشعر راكب السيارة بانضغاط نحو الباب الخارجي عند الانعطاف السريع يساراً؟', 'Inertia carries the passenger straight forward while the car accelerates left', 'القصور الذاتي يدفع جسمه للاستمرار بخط مستقيم بينما تنعطف السيارة يساراً', [['An actual centrifugal source pulls outward from the road', 'قوة طرد مركزية حقيقية تجذبه للخارج'], ['Air pressure inside the car shifts rightward', 'اندفاع ضغط الهواء داخل المقصورة'], ['Gravity tilts sideways during turns', 'ميلان اتجاه الجاذبية الأرضية جانبياً']], 'There is no outward centrifugal force in an inertial frame; the door exerts an inward centripetal push deflecting the passenger.', 'لا توجد قوة طرد حقيقية؛ بل الباب يضغط الراكب للداخل ليجبره على تغيير مساره المستقيم إلى منحنٍ.', ['Invoke Newton’s First Law in the ground reference frame.', 'طبق قانون نيوتن الأول من منظور الأرض.', 'What force actually pushes on the passenger’s shoulder?']],
    ['easy', 'Which force allows a pedestrian to walk forward across a dry concrete sidewalk?', 'ما القوة المسؤولة عن دفع قدم السائر للأمام على رصيف جاف؟', 'Forward static friction exerted by the sidewalk on the shoe', 'قوة الاحتكاك السكوني الأمامية من الرصيف على الحذاء', [['Backward kinetic friction opposing motion', 'الاحتكاك الحركي الخلفي'], ['Upward normal support force alone', 'القوة العمودية الصاعدة فقط'], ['Forward inertia pushing off air molecules', 'القصور الذاتي ضد جزيئات الهواء']], 'The shoe pushes backward on the concrete, so by Newton’s Third Law static friction pushes the pedestrian forward.', 'تدفع القدم الرصيف للخلف، فيدفع الرصيف الحذاء للأمام بقوة احتكاك سكوني دون انزلاق.', ['Which direction does the shoe push against the ground?', 'في أي اتجاه تدفع القدم الأرض عند المشي؟', 'Apply Newton’s Third Law to shoe-ground contact.']],
    ['medium', 'A block rests on an inclined ramp whose tilt angle gradually increases without slipping yet. How does static friction change as tilt rises?', 'يستقر صندوق على لوح مائل تزداد زاوية ميله تدريجياً دون أن ينزلق بعد. كيف تتغير قوة الاحتكاك السكوني؟', 'It increases proportionally to mg sin θ to match downslope gravity', 'تزداد طردياً مع \\(mg\\sin\\theta\\) لموازنة مركبة الوزن', [['It stays constant equal to μ_s mg', 'تبقى ثابتة عند \\(\\mu_s mg\\)'], ['It decreases proportionally to mg cos θ', 'تقل مع نقصان \\(\\cos\\theta\\)'], ['It remains zero until sliding begins', 'تبقى صفراً حتى لحظة بدء الانزلاق']], 'Before slip occurs, static friction matches downslope gravity exactly: f_s = mg sin θ, rising with angle until hitting μ_s mg cos θ.', 'قبل الانزلاق يساوي الاحتكاك السكوني مركبة الوزن الموازية تماماً فيزداد بزيادة الزاوية حتى يبلغ حد الانزلاق.', ['Do NOT confuse static friction f_s with its maximum ceiling μ_s F_N.', 'فرّق بين قيمة الاحتكاك السكوني الحالية وقيمته القصوى.', 'At rest on slope, f_s must cancel mg sin θ.']],
    ['medium', 'How does orbital speed of a circular satellite depend on the satellite’s own mass when orbital radius stays fixed?', 'كيف تعتمد السرعة المدارية لقمر صناعي في مدار دائري على كتلة القمر نفسه عند ثبات نصف القطر؟', 'Completely independent of satellite mass', 'لا تعتمد إطلاقاً على كتلة القمر الصناعي', [['Increases linearly with satellite mass', 'تزداد طردياً مع كتلة القمر'], ['Decreases inversely with √m', 'تقل عكسياً مع جذر الكتلة'], ['Requires heavier satellites to orbit faster', 'تتطلب للأقمار الأثقل سرعة أكبر']], 'Equating GMm/r² = mv²/r cancels satellite mass m, leaving v = √(GM/r).', 'باختصار كتلة القمر من طرفي معادلة المدار تنتج سرعة لا تعتمد إلا على كتلة الكوكب ونصف القطر.', ['Cancel m in GMm/r² = mv²/r.', 'اختصر كتلة القمر من طرفي معادلة الجذب والقوة المركزية.', 'Only central planet mass M stays inside v.']],
    ['medium', 'A conical pendulum swings in a horizontal circle on an angled cord. Which force component supplies the centripetal acceleration?', 'يدور بندول مخروطي في دائرة أفقية بخيط مائل. أي مركبة توفر القوة الجاذبة المركزية؟', 'Horizontal inward component of cord tension (T sin θ)', 'المركبة الأفقية للشد نحو المحور (T sin θ)', [['Vertical upward component of tension (T cos θ)', 'المركبة الرأسية للشد'], ['Downward gravitational weight mg', 'قوة الوزن الرأسية للأسفل'], ['Tangential air drag component', 'مقاومة الهواء المماسية']], 'Vertical tension balances weight (T cos θ = mg) while horizontal tension pulls radially inward (T sin θ = mv²/r).', 'المركبة الرأسية توازن الوزن بينما تتجه المركبة الأفقية نحو مركز الدائرة.', ['Look at the horizontal plane of the circular orbit.', 'حدد مستوى الدائرة الأفقية ومركزها.', 'Centripetal force always points horizontally toward center.']],
    ['medium', 'Why are highway exit ramps banked inward at an angle θ relative to horizontal?', 'لماذا تُبنى المنعطفات السريعة مائلة نحو الداخل بزاوية θ؟', 'The horizontal normal force component assists centripetal turning even without friction', 'لتسهم المركبة الأفقية للقوة العمودية في توفير القوة المركزية حتى بلا احتكاك', [['Banking increases downward gravitational force mg', 'لزيادة قوة الجاذبية الأرضية'], ['Banking reduces tire contact friction to zero deliberately', 'لإلغاء الاحتكاك تماماً في الإطارات'], ['Banking eliminates vehicle mass from kinetic energy', 'لإلغاء الكتلة من الطاقة الحركية']], 'Tilting the road directs normal force inward by N sin θ = mv²/r, reducing reliance on tire friction.', 'إمالة الطريق توجه القوة العمودية نحو المركز فتساعد في الالتفاف بأمان.', ['Sketch the normal vector perpendicular to a tilted road.', 'ارسم القوة العمودية على سطح مائل.', 'Notice N now leans inward toward turn center.']],
    ['medium', 'According to Kepler’s Second Law (equal areas in equal times), where in an elliptical orbit does a comet move fastest?', 'وفق قانون كبلر الثاني (مساحات متساوية في أزمنة متساوية)، أين تكون سرعة المذنب أكبر ما يمكن في مداره الإهليلجي؟', 'At perihelion, closest to the Sun', 'عند الحضيض في أقرب نقطة من الشمس', [['At aphelion, farthest from the Sun', 'عند الأوج في أبعد نقطة عن الشمس'], ['Uniformly identical everywhere along the ellipse', 'بسرعة متساوية في كل المدار'], ['Midway between aphelion and perihelion', 'في منتصف المسافة بينهما']], 'Angular momentum L = mvr and area-sweeping rate require larger speed v at smaller radial distance r.', 'حفظ الزخم الزاوي ومساحة القطاع تقتضي تسارع المذنب عند اقترابه من الشمس.', ['Compare thin wide triangle vs short wide arc swept in equal Δt.', 'قارن القوس الممسوح قرب الشمس بمثيله البعيد.', 'Closer distance means faster speed.']],
    ['medium', 'Two hanging masses m and 3m attach over an Atwood pulley. Compare the magnitude of string tension T with the weight of the lighter mass mg.', 'كتلتان m و3m معلقتان على بكرة آتوود ملساء. قارن مقدار شد الخيط T بوزن الكتلة الصغرى mg.', 'Tension T exceeds mg (specifically T = 1.5 mg) while remaining below 3mg', 'الشد أكبر من mg (تحديداً 1.5 mg) وأقل من 3mg', [['Tension equals mg exactly', 'يساوي mg بالضبط'], ['Tension equals 3mg exactly', 'يساوي 3mg بالضبط'], ['Tension equals the arithmetic average 2mg', 'يساوي المتوسط الحسابي 2mg']], 'Since lighter mass m accelerates upward, upward pull T must exceed downward weight mg: T = 2m(3m)g/(4m) = 1.5 mg.', 'لأن الكتلة الصغرى تتسارع للأعلى يجب أن يفوق الشد وزنها، ويظل دون وزن الكتلة الكبرى الهابطة.', ['Which direction does lighter mass m accelerate?', 'بأي اتجاه تتسارع الكتلة الصغرى؟', 'Apply T − mg = ma with a > 0.']],
    ['medium', 'When jumping straight up from a bathroom scale, at what moment does the scale display the highest reading?', 'عند القفز عمودياً للأعلى من فوق ميزان، في أي لحظة يسجل الميزان أعلى قراءة؟', 'While bending and pushing upward aggressively before feet leave the scale', 'أثناء الدفع بقوة للأعلى قبيل مغادرة القدمين للميزان', [['While airborne at peak height', 'في الهواء عند أقصى ارتفاع'], ['While crouching motionless before pushing', 'عند القرفصاء الساكنة قبل الدفع'], ['Just before landing while still falling', 'في الهواء قبيل ملامسة الميزان']], 'To accelerate upward at rate a, feet push down with normal force m(g + a) > mg.', 'يتطلب التسارع للأعلى قوة عمودية من الميزان تفوق الوزن الحقيقي بمقدار الكتلة في التسارع.', ['Scale reads normal force F_N = m(g + a).', 'يقيس الميزان القوة العمودية اللحظية.', 'When is upward acceleration a greatest?']],
    ['medium', 'Why does universal gravitation constant G remain identical on Mars and Earth while free-fall acceleration g differs?', 'لماذا يبقى ثابت الجذب الكوني G متطابقاً على المريخ والأرض بينما يختلف تسارع الجاذبية السطحي g؟', 'G is a fundamental universal constant, whereas g = GM/R² depends on planet mass and radius', 'لأن G ثابت كوني شامل بينما يعتمد g على كتلة الكوكب ونصف قطره', [['G changes linearly with atmospheric density', 'يتغير G مع كثافة الغلاف الجوي'], ['Mars lacks orbital magnetic fields to create G', 'يفتقر المريخ لمجال مغناطيسي'], ['g stays constant across all rocky planets', 'يتساوى g على كل الكواكب الصخرية']], 'Cavendish’s constant G governs gravity everywhere in the cosmos; local g reflects planetary parameters M and R.', 'ثابت كافندش ثابت في الكون كله، أما شدة مجال الجاذبية السطحية فتتغير من جرم لآخر.', ['Contrast universal constant G with local field g.', 'ميّز بين الثابت الكوني العام وشدة مجال الكوكب المحلي.', 'Check the formula g = GM/R².']],
    ['medium', 'A horizontal pull P holds a block pressed motionless against a vertical wall with static friction coefficient μ_s. Which force directly supports the downward weight?', 'قوة أفقية تثبت جسماً ساكناً على جدار رأسي بمعامل احتكاك سكوني. أي قوة توازن وزنه المتجه للأسفل؟', 'Upward static friction proportional to the horizontal wall normal force', 'الاحتكاك السكوني الصاعد المتناسب مع القوة العمودية للجدار', [['The horizontal push P itself balances vertical weight', 'القوة الأفقية نفسها توازن الوزن'], ['Wall normal force points upward vertically', 'القوة العمودية من الجدار تتجه للأعلى'], ['Air pressure from below holds the block', 'ضغط الهواء من الأسفل يرفع الجسم']], 'Horizontal push P sets wall normal force F_N = P, enabling upward static friction f_s ≤ μ_s P to balance mg.', 'القوة الأفقية تولد قوة عمودية أفقية على الجدار، وهو ما يسمح للاحتكاك السكوني بالاتجاه رأسياً للأعلى لموازنة الوزن.', ['Draw normal force perpendicular to the vertical wall (horizontal).', 'ارسم القوة العمودية على الجدار الرأسي لتجدها أفقية.', 'Friction runs parallel to the vertical wall surface.']],
    ['medium', 'Two identical satellites orbit Earth at altitudes R_E and 3R_E above the surface (center radii 2R_E and 4R_E). Compare their orbital speeds.', 'قمران صناعيان يدوران حول الأرض بنصفي قطر مداريين 2R_E و4R_E من مركزها. قارن سرعتيهما المداريتين.', 'The inner satellite moves faster by factor √2', 'يدور القمر الداخلي أسرع بمقدار جذر ٢', [['The outer satellite moves twice as fast', 'القمر الخارجي أسرع مرتين'], ['The inner satellite moves four times faster', 'الداخلي أسرع أربع مرات'], ['Both orbit at identical speeds', 'لهما السرعة المدارية نفسها']], 'Since v = √(GM/r), halving center radius increases speed by √2.', 'السرعة المدارية عكسية مع الجذر التربيعي لبعد المدار عن المركز.', ['Check orbital speed formula v = √(GM / r).', 'استخدم علاقة السرعة المدارية بدلالة البعد عن المركز.', 'Compare center radii 2R_E vs 4R_E.']],
    ['medium', 'When does static equilibrium require torque summation around TWO different pivots rather than just force summation?', 'متى يتطلب التحقق من الاتزان الكامل تصفير العزوم حول محور دوران إضافة إلى تصفير القوى؟', 'When forces act at different points along an extended rigid body (causing rotation)', 'عندما تؤثر القوى في نقاط مختلفة على جسم جاسئ ممتد قد يدور', [['Only when total mass exceeds 100 kg', 'فقط عندما تتجاوز الكتلة ١٠٠ كجم'], ['Whenever all forces pass through the exact same single point', 'عند تلاقي كل القوى في نقطة واحدة'], ['When the object moves at steady terminal velocity', 'عند الهبوط بسرعة حدية ثابتة']], 'Even if ∑F = 0, a force couple acting at offset positions generates net torque and angular acceleration.', 'تلاشي القوى لا يمنع الدوران إذا أثرت القوى على خطوط عمل متوازية غير منطبقة.', ['Consider two equal opposite pulls on opposite ends of a wrench.', 'تخيل شدّ طرفي مفتاح بقوتين متساويتين متعاكستين.', 'Forces cancel, yet rotation occurs.']],
    ['medium', 'A parachutist descends at steady terminal velocity after opening her chute. What is the net force acting on her?', 'تهبط مظلية بسرعة حدية ثابتة بعد فتح المظلة. ما مقدار القوة المحصلة المؤثرة فيها؟', 'Zero newtons (air drag equals downward weight)', 'صفر نيوتن (تساوي مقاومة الهواء مع الوزن)', [['Equal to downward mg', 'مساوية لوزنها للأسفل'], ['Twice downward mg', 'ضعف وزنها للأسفل'], ['Equal to upward normal buoyancy', 'مساوية لقوة الطفو فقط']], 'Steady velocity means zero acceleration, so upward aerodynamic drag balances downward gravitational pull.', 'ثبات السرعة يعني انعدام التسارع؛ أي اتزان مقاومة الهواء الصاعدة مع الجاذبية.', ['Steady velocity implies a = 0.', 'السرعة الحدية ثابتة أي التسارع صفر.', 'Apply Newton’s Second Law F_net = ma.']],
    ['medium', 'What happens to a spring scale reading when an elevator accelerates downward at 9.8 m/s² (free fall)?', 'ماذا يحدث لقراءة ميزان في مصعد عندما يتسارع للأسفل بمقدار ٩٫٨ م/ث² (سقوط حر)؟', 'It drops cleanly to zero newtons', 'تهبط القراءة إلى الصفر تماماً', [['It doubles to 2 mg', 'تتضاعف إلى ضعف الوزن'], ['It remains equal to mg', 'تبقى مساوية للوزن'], ['It drops to half of mg', 'تنخفض إلى نصف الوزن']], 'F_N = m(g − a) = m(9.8 − 9.8) = 0 N because passenger and floor fall together identically.', 'يتسارع الميزان والراكب معاً بنفس تسارع الجاذبية فتختفي قوة التلامس العمودية تماماً.', ['Plug a = g downward into F_N = m(g − a).', 'عوّض بتسارع يساوي g في معادلة الوزن الظاهري.', 'True weight mg persists, while normal force vanishes.']],
    ['hard', 'A heavy locomotive collides head-on with a tiny mosquito on the highway. Compare force magnitudes and resulting accelerations during impact.', 'تصطدم قاطرة ثقيلة ببعوضة صغيرة وجهاً لوجه. قارن مقداري قوتي التصادم والتسارعين الناتجين.', 'Both experience equal force magnitudes, while the mosquito suffers vastly greater acceleration', 'تتعرضان لمقدار القوة نفسه، لكن البعوضة تكتسب تسارعاً هائلاً أكبر', [['The locomotive exerts far more force onto the mosquito', 'القاطرة تؤثر بقوة أكبر بكثير على البعوضة'], ['The mosquito experiences greater force and greater acceleration', 'تتعرض البعوضة لقوة أكبر وتسارع أكبر'], ['Both undergo equal acceleration due to equal impulse', 'يكتسب الجسمان التسارع نفسه']], 'Newton’s Third Law mandates equal-opposite interaction forces; a = F/m scales inversely with mass.', 'قوتا الفعل ورد الفعل متساويتان دائماً بموجب قانون نيوتن الثالث، لكن التسارع عكسي مع الكتلة.', ['Separate interaction force (3rd Law) from acceleration (2nd Law).', 'افصل بين تساوي القوتين واختلاف الكتلتين في التسارع.', 'Smaller m yields much larger F/m.']],
    ['hard', 'A box slides up a rough incline and then slides back down to its start point. Compare acceleration magnitude while ascending vs descending.', 'انزلق صندوق صعوداً على منحدر خشن ثم عاد هبوطاً لنقطة البداية. قارن مقدار التسارع في الصعود والهبوط.', 'Deceleration magnitude going up exceeds acceleration magnitude coming down', 'مقدار التباطؤ أثناء الصعود أكبر من التسارع أثناء الهبوط', [['Acceleration coming down is strictly larger', 'التسارع أثناء الهبوط أكبر'], ['Both magnitudes are equal because slope angle is unchanged', 'يتساويان لأن زاوية المنحدر لم تتغير'], ['Friction helps pull the box down faster than g sin θ', 'يساعد الاحتكاك على تسريع الهبوط']], 'Going up, BOTH gravity component and friction oppose motion (g(sin θ + μ cos θ)); coming down, friction opposes gravity (g(sin θ − μ cos θ)).', 'أثناء الصعود يتجمع الاحتكاك ومركبة الوزن معاً في الاتجاه المعاكس، بينما يتعاكسان أثناء الهبوط.', ['Determine friction direction while sliding UP vs DOWN.', 'حدد اتجاه قوة الاحتكاك في حالتي الصعود والهبوط.', 'Friction reverses direction when velocity reverses.']],
    ['hard', 'A ladder leans against a frictionless vertical wall and rests on a rough floor. Which force prevents the base of the ladder from slipping outward?', 'سلم يستند إلى جدار رأسي أملس ويرتكز على أرضية خشنة. أي قوة تمنع قاعدة السلم من الانزلاق للخارج؟', 'Horizontal inward static friction from the rough floor', 'الاحتكاك السكوني الأفقي نحو الداخل من الأرضية الخشنة', [['Vertical upward friction along the smooth wall', 'الاحتكاك الرأسي على الجدار الأملس'], ['Vertical normal support from the floor', 'القوة العمودية الرأسية من الأرض'], ['Torque from the ladder’s own center of mass', 'عزم مركز كتلة السلم نفسه']], 'Because the smooth wall exerts a purely horizontal outward normal force, floor static friction must pull inward to keep ∑F_x = 0.', 'يدفع الجدار الأملس السلم أفقياً للخارج فقط؛ لذا يوازن احتكاك الأرضية الأفقي للداخل مجموع القوى الأفقية.', ['Check horizontal forces: wall normal pushes outward.', 'حلل القوى الأفقية: الجدار يدفع للخارج.', 'Which horizontal contact force balances it?']],
    ['hard', 'How does orbital period T of a satellite near Earth’s surface change if Earth magically shrank to half its radius while keeping its total mass M unchanged?', 'كيف يتغير الزمن الدوري لقمر صناعي في مدار ثابت حول الأرض لو تقلص نصف قطر الأرض للنصف مع ثبات كتلتها؟', 'The satellite’s orbital period stays completely unchanged', 'يبقى الزمن الدوري للقمر الصناعي ثابتاً دون أي تغيير', [['The orbital period drops to half', 'ينخفض الزمن الدوري للنصف'], ['The orbital period increases by √8', 'يزداد بمقدار جذر ٨'], ['The satellite immediately escapes orbit', 'يفلت القمر من المدار فوراً']], 'By Newton’s shell theorem and Kepler’s Third Law, orbital motion outside radius r depends solely on enclosed mass M and orbital radius r.', 'تعتمد الجاذبية المدارية خارج الكوكب على كتلته الكلية ونصف قطر مدار القمر فقط دون تأثر بانكماش الكوكب داخلياً.', ['Did enclosed mass M or satellite radius r change?', 'هل تغيرت الكتلة الكلية أو بعد القمر عن المركز؟', 'Exterior gravity behaves as a point mass M at the center.']],
    ['hard', 'A block of mass m rests on top of a larger block of mass M sitting on a frictionless table. What maximum horizontal force can pull the lower block without the upper block slipping?', 'كتلة m فوق كتلة أكبر M على طاولة ملساء، ومعامل الاحتكاك بينهما μ_s. ما أقصى قوة أفقية لسحب السفلى دون انزلاق العليا؟', '\\(\\mu_s (m + M) g\\)', '\\(\\mu_s (m + M) g\\)', [['\\(\\mu_s m g\\)', '\\(\\mu_s m g\\)'], ['\\(\\mu_s M g\\)', '\\(\\mu_s M g\\)'], ['\\(\\frac{\\mu_s m^2 g}{M}\\)', '\\(\\frac{\\mu_s m^2 g}{M}\\)']], 'Maximum acceleration of upper block m is μ_s g (from friction); accelerating both blocks together demands F = (m + M) a_max = μ_s (m + M) g.', 'أقصى تسارع تمنحه قوة الاحتكاك للكتلة العليا هو \\(\\mu_s g\\)، ولتحريك الكتلتين معاً بالتسارع نفسه تلزم قوة \\(\\mu_s(m+M)g\\).', ['Find max horizontal acceleration of the top block alone: a_max = μ_s g.', 'احسب أقصى تسارع للكتلة العليا من احتكاكها السكوني.', 'Apply F = (m + M) a_max to the whole system.']],
    ['hard', 'Which factor alters the tension in the cable of a conical pendulum when both cord length L and vertical angle θ stay fixed?', 'أي عامل يغيّر الشد في خيط بندول مخروطي إذا ظل طول الخيط وزاوية ميله ثابتين؟', 'Both bob mass m and local gravity g', 'كل من كتلة الكرة m وتسارع الجاذبية g', [['Bob mass m only, never g', 'كتلة الكرة فقط دون الجاذبية'], ['Only tangential speed without changing mass', 'السرعة المماسية فقط مع ثبات الكتلة'], ['Cord thickness and color', 'سمك الخيط ولونه']], 'Vertical equilibrium requires T cos θ = mg, tying tension directly to m and g at any fixed angle θ.', 'تتطلب الموازنة الرأسية \\(T\\cos\\theta = mg\\)؛ فيتحدد الشد بالكتلة والجاذبية لأي زاوية ثابتة.', ['Write vertical equilibrium: T cos θ = mg.', 'اكتب معادلة الاتزان الرأسي للخيط المائل.', 'Solve for T in terms of m, g, and θ.']],
    ['hard', 'Why does a car’s braking distance on wet asphalt remain roughly independent of total passenger mass when tires lock into kinetic sliding?', 'لماذا لا تتغير مسافة الكبح تقريباً على طريق مبتل بزيادة كتلة الركاب عند انغلاق الإطارات؟', 'Both inertial mass and kinetic friction force scale linearly with mass, canceling m out of deceleration', 'لأن الكتلة القصورية وقوة الاحتكاك الحركي تتضاعفان معاً فتُختصر الكتلة من التسارع', [['Wet tires produce constant speed-independent aerodynamic lift', 'تولد الإطارات المبتلة رفعاً هوائياً ثابتاً'], ['Brake pads exert constant mass-independent normal force', 'تؤثر المكابح بقوة عمودية ثابتة'], ['Water reduces momentum linearly with mass', 'يقلل الماء الزخم خطياً مع الكتلة']], 'Deceleration a = f_k/m = (μ_k mg)/m = μ_k g cancels mass m identically.', 'التباطؤ الناتج من الاحتكاك يساوي \\(\\mu_k g\\) بعد اختصار الكتلة من البسط والمقام.', ['Equate F_net = μ_k mg = m a.', 'ساوِ قوة الاحتكاك بحاصل ضرب الكتلة في التباطؤ.', 'Notice mass m cancels on both sides.']],
    ['hard', 'A heavy iron cylinder and light aluminum cylinder slide from rest down identical frictionless ramps. Compare their arrival times.', 'تنزلق أسطوانة حديدية ثقيلة وأخرى ألومنيوم خفيفة من السكون على منحدرين أملسين متطابقين. قارن زمن وصولهما.', 'Both reach the bottom simultaneously with identical speed', 'تصلان في اللحظة نفسها وبالسرعة نفسها تماماً', [['The heavy iron cylinder wins decisively', 'تصل الأسطوانة الحديدية أولاً بفارق واضح'], ['The lighter aluminum cylinder accelerates faster', 'تتسارع الألومنيوم الخفيفة أسرع'], ['Arrival time depends on cylinder radius squared', 'يعتمد الزمن على مربع نصف القطر']], 'Frictionless sliding acceleration a = g sin θ is strictly independent of object mass or density.', 'التسارع على سطح أملس \\(g\\sin\\theta\\) لا يعتمد على الكتلة إطلاقاً.', ['Notice both cylinders are SLIDING without friction.', 'انتبه أن الأسطوانتين تنزلقان على سطح أملس دون احتكاك.', 'Check a = g sin θ.']],
    ['hard', 'What keeps a satellite from crashing straight onto Earth despite Earth’s gravitational pull continuously accelerating it inward?', 'ما الذي يمنع القمر الصناعي من السقوط عمودياً نحو سطح الأرض رغم تسارعه الدائم نحو المركز؟', 'Its huge tangential speed bends its fall continuously to match Earth’s curvature', 'سرعته المماسية الكبيرة تجعل انحناء سقوطه موازياً تماماً لانحناء سطح الأرض', [['Solar radiation pressure pushes it outward constantly', 'ضغط الإشعاع الشمسي يدفعه للخارج'], ['Atmospheric lift supports circular orbit at 500 km', 'الرفع الهوائي يدعمه في المدار'], ['Magnetic repulsion from Earth’s core cancels gravity', 'التنافر المغناطيسي يلغي الجاذبية']], 'A satellite continuously falls inward toward Earth, yet its high tangential speed carries it forward fast enough that Earth curves away underneath.', 'يسقط القمر نحو الأرض باستمرار، لكن سرعته المماسية العالية تبقيه منحرفاً بمقدار انحناء الأرض نفسه.', ['Visualize Newton’s orbital cannonball thought experiment.', 'تخيل تجربة مدفع نيوتن المدارية.', 'High tangential velocity + inward acceleration = circular orbit.']],
    ['hard', 'A sphere hangs from the ceiling of a subway car accelerating horizontally forward at 4.9 m/s². What angle does the string make with vertical?', 'تتدلى كرة بخيط من سقف عربة قطار تتسارع أفقياً للأمام بمقدار ٤٫٩ م/ث². ما زاوية ميل الخيط عن الرأسي؟', '\\(\\tan\\theta = 0.50\\) (\\(\\approx 26.6^\\circ\\) backward)', '\\(\\tan\\theta = 0.50\\) (نحو الخلف بزاوية \\(26.6^\\circ\\))', [['\\(0^\\circ\\) hanging straight vertical', 'تبقى عمودية بزاوية صفر'], ['\\(45^\\circ\\) leaning forward', 'تميل بزاوية ٤٥° للأمام'], ['\\(90^\\circ\\) strictly horizontal', 'تميل بزاوية ٩٠° أفقياً']], 'Horizontal tension T sin θ = ma divided by vertical T cos θ = mg gives tan θ = a/g = 4.9/9.8 = 0.50 backward.', 'بقسمة معادلة التسارع الأفقي على الاتزان الرأسي ينتج \\(\\tan\\theta = a/g = 4.9/9.8 = 0.50\\) للخلف.', ['Balance T cos θ = mg and T sin θ = ma.', 'اكتب معادلة الشد أفقياً ورأسياً.', 'Divide horizontal equation by vertical equation.']],
    ['hard', 'Why does a hollow cylinder lose a rolling race down a ramp against a solid sphere of identical mass and radius?', 'لماذا تخسر الأسطوانة المجوفة سباق التدحرج أسفل منحدر أمام كرة مصمتة مطابقة لها في الكتلة ونصف القطر؟', 'More of its mass lies far from the center, locking a larger fraction of energy into rotation instead of forward translation', 'لأن كتلتها متركزة بعيداً عن المحور فتستهلك نصيباً أكبر في الدوران على حساب السرعة الخطية', [['The hollow cylinder experiences larger air buoyancy drag', 'تواجه الأسطوانة مقاومة هواء أكبر'], ['The sphere has higher sliding kinetic friction', 'للكرة احتكاك انزلاقي أكبر'], ['Gravity pulls harder per kilogram on solid shapes', 'الجاذبية تجذب الأجسام المصمتة بقوة أكبر']], 'Higher moment of inertia (MR² vs ⅖MR²) demands greater rotational kinetic energy, leaving less translational speed v.', 'عزم القصور الأكبر يستهلك قدراً أكبر من طاقة الوضع في الدوران فتقل السرعة الانتقالية.', ['Compare rotational inertia I = c M R².', 'قارن معامل القصور الدوراني للشكلين.', 'Larger I leaves smaller translational ½mv².']],
    ['hard', 'Two binary stars of masses M and 3M orbit their shared center of mass under mutual gravity. Compare their orbital force magnitudes and radii from the center of mass.', 'نجمان مزدوجان كتلتاهما M و3M يدوران حول مركز كتلتهما المشترك. قارن مقداري قوتي الجذب وبُعديهما عن مركز الكتلة.', 'Equal mutual forces; the lighter star M orbits at 3 times the radius of 3M', 'القوتان متساويتان، ويدور النجم الأخف على بُعد ٣ أمثال بُعد الأثقل', [['The 3M star pulls harder and orbits 3 times farther', 'الأثقل يجذب أقوى ويدور أبعد ٣ مرات'], ['Both orbit at identical radii around the midpoint', 'يدوران على البعد نفسه من المنتصف'], ['The M star feels 3 times less force', 'يشعر الأخف بقوة أقل ٣ مرات']], 'Center of mass balance m₁ r₁ = m₂ r₂ places M three times farther out, while Newton’s Third Law ensures equal gravitational pull.', 'يحفظ مركز الكتلة العلاقة \\(M r_1 = 3M r_2\\) فيبعد الأخف ٣ أضعاف المسافة مع تساوي قوة التجاذب.', ['Equate m₁ r₁ = m₂ r₂ for center of mass.', 'طبق شرط مركز الكتلة بين الكتلتين.', 'Apply Newton III to mutual gravitational attraction.']],
    ['hard', 'On a horizontal frictionless table, a puck tied to a central pin moves in a circle. If you slowly pull the string downward through a tiny center hole to halve radius, how does speed change?', 'يدور قرص على طاولة ملساء مربوطاً بخيط يمر عبر ثقب مركزي. إذا سُحب الخيط للأسفل ببطء لينقص نصف القطر للنصف، فكيف تتغير السرعة؟', 'Speed doubles (conserving angular momentum mvr)', 'تتضاعف السرعة مرتين لحفظ الزخم الزاوي', [['Speed stays unchanged because no horizontal torque acts', 'تبقى السرعة ثابتة لعدم وجود عزم أفقي'], ['Speed drops in half proportionally to radius', 'تنخفض السرعة للنصف'], ['Speed quadruples to keep centripetal force fixed', 'تتضاعف السرعة ٤ مرات']], 'Radial inward pull produces zero torque about the center hole, conserving angular momentum L = mvr so halving r doubles v.', 'السحب نحو المركز لا يولّد عزماً دورانياً؛ لذا يُحفظ الزخم الزاوي \\(mvr\\) وتتضاعف السرعة مرتين.', ['Check whether radial string tension exerts torque around the hole.', 'تحقق هل قوة الشد المركزية تصنع عزماً حول المركز.', 'Conserve L = m v r.']],
  ];

  ch2Concepts.forEach(([diff, qEn, qAr, ansEn, ansAr, dist, solEn, solAr, [h0, h1, h2]], ci) => {
    const hintsAr = [h1, 'ارسم مخطط القوى وحدد الاتجاه الموجب والسالب بدقة.', 'تأكد من عدم الخلط بين الوزن الحقيقي والظاهري.'];
    const hintsEn = [h0, h2, 'Check free-body vectors carefully before choosing.'];
    let fig = {};
    if (ci % 4 === 0) {
      fig = H.figVenn(
        `EST Dynamics & Forces Comparison #${ci + 1}`,
        `تصنيف قوى الديناميكا (${ci + 1})`,
        'Contact Forces', 'قوى تلامس', 'Field Forces', 'قوى مجال', 5, 3, 0, 1
      );
    }
    push({ difficulty: diff, qEn, qAr, ansEn, ansAr, dist, solEn, solAr, hintsEn, hintsAr, sympy_cert: null, ...fig }, 'dyn-concept');
  });

  return finalizeChapter('e2p', EST2_DOMAINS, 'est2phys-dynamics-gravitation', out);
}

function buildEst2Ch3() {
  const out = [];
  const push = (spec, sub) => out.push({ sub, spec });

  const machines = [
    ['an industrial hydraulic crane', 'رافعة هيدروليكية صناعية', 'inside a heavy steel bay', 'داخل عنبر فولاذي'],
    ['a warehouse electric hoist', 'ونش كهربائي بالمستودع', 'along an overhead rail', 'على سكة علوية'],
    ['a coil-spring catapult rig', 'منصة إطلاق بنابض حلزوني', 'on a horizontal test bench', 'فوق منضدة اختبار أفقية'],
    ['a freight conveyor drive', 'محرك سير نقل الشحن', 'in an automated dock', 'في رصيف شحن آلي'],
    ['a ballistic rail carriage', 'عربة اختبار باليستية', 'along an air-bearing rail', 'على مسار هوائي أملس'],
    ['a pendulum drop hammer', 'مطرقة سقوط بندولية', 'during a structural impact test', 'خلال اختبار تصادم هيكلي'],
    ['a quarry ore skip', 'عربة نقل خامات', 'on a straight inclined ramp', 'على منحدر مستقيم'],
    ['a high-speed flywheel trolley', 'عربة حدافة سريعة', 'inside a calibration gallery', 'داخل ممر معايرة'],
  ];

  // F1 (Easy, 8): Mechanical Work W = F * d * cos(60) or F * d
  for (let k = 0; k < 8; k++) {
    const F = 30 + k * 10;
    const d = 6 + (k % 4) * 2;
    const angled = k % 2 === 1;
    const W = roundNice(F * d * (angled ? 0.5 : 1));
    const [mE, mA, cE, cA] = machines[k];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E3F1-${k}`, 'EST Mechanical Work Table', 'جدول الشغل الميكانيكي', ['Force (N)', 'Dist (m)', 'Angle (deg)'], ['القوة', 'الإزاحة', 'الزاوية'], [[String(F), String(d), angled ? '60' : '0']], [[String(F), String(d), angled ? '60' : '0']])
      : (k === 1 || k === 5)
        ? H.figPlot(`Constant Force Work Curve (F=${angled ? F * 0.5 : F}N)`, `منحنى الشغل لقوة ثابتة (${angled ? F * 0.5 : F})`, [0, d + 2], [0, F + 20], [String(angled ? F * 0.5 : F)], [[d, angled ? F * 0.5 : F]])
        : {};
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](mE, cE)} a steady cable pull of \\(${F}\\text{ N}\\) moves a load \\(${d}\\text{ m}\\) ${angled ? 'angled at \\(60^\\circ\\) above horizontal' : 'parallel to displacement'}. ${EST2_ASKS[k]('the mechanical work delivered', '\\(\\text{J}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](mA, cA)} تسحب قوة ثابتة \\(${F}\\text{ N}\\) حملاً مسافة \\(${d}\\text{ m}\\) ${angled ? 'بزاوية \\(60^\\circ\\) فوق الأفقي' : 'في اتجاه الإزاحة نفسه'}. ${EST2_ASKS_AR[k]('الشغل الميكانيكي المبذول', '\\(\\text{J}\\)')}`,
      val: W,
      alts: makeUniqueAlts(W, [F * d * (angled ? 1 : 0.5), F + d, W + 40, W - 30]),
      solEn: `Apply \\(W = Fd\\cos\\theta = (${F})(${d})${angled ? '\\cos 60^\\circ' : ''} = ${W}\\text{ J}\\).`,
      solAr: `الشغل الميكانيكي \\(W = (${F})(${d})${angled ? '\\cos 60^\\circ' : ''} = ${W}\\text{ J}\\).`,
      hintsEn: ['Recall W = F d cos θ.', angled ? 'cos 60° = 0.5.' : 'Parallel angle 0° gives cos 0° = 1.', 'Verify units N·m = Joules.'],
      hintsAr: ['تذكر معادلة الشغل \\(W = Fd\\cos\\theta\\).', angled ? 'جيب تمام ٦٠° يساوي نصفاً.' : 'المتجهان في نفس الاتجاه فجيب تمام الصفر ١.', 'الوحدة نيوتن·متر تكافئ الجول.'],
      sympy_cert: makeDecCert(`(${F}) * (${d}) * ${angled ? 'sp.cos(sp.pi/3)' : '1'}`, W),
      ...fig,
    }, 'erg-work');
  }

  // F2 (Easy, 8): Kinetic Energy K = 0.5 * m * v^2
  for (let k = 0; k < 8; k++) {
    const m = 3 + k;
    const v = 6 + (k % 4) * 2;
    const K = roundNice(0.5 * m * v * v);
    const [mE, mA, cE, cA] = machines[(k + 1) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E3F2-${k}`, 'Kinetic Energy Measurement Table', 'جدول قياس الطاقة الحركية', ['Mass (kg)', 'Speed (m/s)', 'KE (J)'], ['الكتلة', 'السرعة', 'الطاقة الحركية'], [[String(m), String(v), '?']], [[String(m), String(v), '؟']])
      : (k === 2 || k === 5)
        ? H.figPlot(`Kinetic Energy vs Speed Curve (m=${m}kg)`, `منحنى الطاقة الحركية مع السرعة (${m})`, [0, v + 2], [0, K + 40], [`${0.5 * m}*x*x`], [[v, K]])
        : {};
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](mE, cE)} a \\(${m}\\text{ kg}\\) shuttle accelerates smoothly to cruising speed \\(${v}\\text{ m/s}\\). ${EST2_ASKS[k]('its translational kinetic energy', '\\(\\text{J}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](mA, cA)} تتحرك مركبة كتلتها \\(${m}\\text{ kg}\\) بسرعة \\(${v}\\text{ m/s}\\). ${EST2_ASKS_AR[k]('طاقتها الحركية الانتقالية', '\\(\\text{J}\\)')}`,
      val: K,
      alts: makeUniqueAlts(K, [m * v * v, 0.5 * m * v, K + 25, K - 18]),
      solEn: `Evaluate \\(K = \\frac{1}{2}mv^2 = 0.5(${m})(${v})^2 = ${K}\\text{ J}\\).`,
      solAr: `الطاقة الحركية \\(K = 0.5(${m})(${v}^2) = ${K}\\text{ J}\\).`,
      hintsEn: ['Use K = ½ m v².', 'Square velocity v before multiplying by 0.5 m.', 'Units kg·m²/s² equal Joules.'],
      hintsAr: ['استخدم \\(K = \\frac{1}{2}mv^2\\).', 'ربّع السرعة قبل الضرب في نصف الكتلة.', 'تأكد من وحدة الجول.'],
      sympy_cert: makeDecCert(`sp.Rational(1,2)*(${m})*(${v})**2`, K),
      ...fig,
    }, 'erg-ke');
  }

  // F3 (Easy, 8): Spring elastic potential energy U = 0.5 * k * x^2
  for (let k = 0; k < 8; k++) {
    const kstiff = 200 + k * 100;
    const xcm = 10 + (k % 4) * 5;
    const U = roundNice(0.5 * kstiff * Math.pow(xcm / 100, 2));
    const [mE, mA, cE, cA] = machines[(k + 2) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E3F3-${k}`, 'Spring Elastic Storage Table', 'جدول طاقة النابض المختزنة', ['Spring k (N/m)', 'Stretch (cm)', 'Energy (J)'], ['ثابت النابض', 'الانضغاط سم', 'الطاقة'], [[String(kstiff), String(xcm), '?']], [[String(kstiff), String(xcm), '؟']])
      : (k === 1 || k === 3 || k === 6)
        ? H.figPlot(`Elastic Energy Parabola (k=${kstiff})`, `منحنى طاقة الوضع المرونية (${kstiff})`, [0, 0.3], [0, U + 10], [`${0.5 * kstiff}*x*x`], [[roundNice(xcm / 100, 2), U]])
        : {};
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](mE, cE)} a buffer spring of stiffness \\(${kstiff}\\text{ N/m}\\) compresses by \\(${xcm}\\text{ cm}\\). ${EST2_ASKS[k]('the stored elastic potential energy', '\\(\\text{J}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](mA, cA)} ينضغط نابض ثابته \\(${kstiff}\\text{ N/m}\\) بمقدار \\(${xcm}\\text{ cm}\\). ${EST2_ASKS_AR[k]('طاقة الوضع المرونية المختزنة', '\\(\\text{J}\\)')}`,
      val: U,
      alts: makeUniqueAlts(U, [roundNice(kstiff * (xcm / 100), 2), roundNice(U * 2, 2), U + 3, U - 1.5]),
      solEn: `Convert \\(${xcm}\\text{ cm} = ${roundNice(xcm / 100, 2)}\\text{ m}\\); then \\(U_s = \\frac{1}{2}(${kstiff})(${roundNice(xcm / 100, 2)})^2 = ${U}\\text{ J}\\).`,
      solAr: `نحوّل السنتيمتر إلى متر \\(${roundNice(xcm / 100, 2)}\\text{ m}\\)، فتكون الطاقة \\(0.5(${kstiff})(${roundNice(xcm / 100, 2)}^2) = ${U}\\text{ J}\\).`,
      hintsEn: ['Convert cm to meters by dividing by 100.', 'Use U_s = ½ k x².', 'Do not forget to square x.'],
      hintsAr: ['حوّل الانضغاط إلى المتر أولاً.', 'استخدم \\(\\frac{1}{2}kx^2\\).', 'تأكد من تربيع المسافة بالمتر.'],
      sympy_cert: makeDecCert(`sp.Rational(1,2)*(${kstiff})*sp.Rational(${xcm},100)**2`, U, 10000),
      ...fig,
    }, 'erg-spring');
  }

  // F4 (Easy, 8): Mechanical Power P = m * 9.8 * h / t
  for (let k = 0; k < 8; k++) {
    const m = 100 + k * 50;
    const h = 4 + (k % 3) * 2;
    const t = 8 + (k % 2) * 2;
    const P = roundNice((m * 9.8 * h) / t);
    const [mE, mA, cE, cA] = machines[(k + 3) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E3F4-${k}`, 'Hoist Lift Power Table', 'جدول قدرة الرفع الرأسي', ['Mass (kg)', 'Height (m)', 'Duration (s)'], ['الكتلة', 'الارتفاع', 'الزمن'], [[String(m), String(h), String(t)]], [[String(m), String(h), String(t)]])
      : (k === 2 || k === 5)
        ? H.figBars(`Lift Power Inputs (m=${m}kg, h=${h}m)`, `مدخلات قدرة الرافعة (${m} كجم)`, ['Mass/10', 'Height (m)', 'Time (s)'], ['الكتلة/١٠', 'الارتفاع', 'الزمن'], [m / 10, h, t])
        : {};
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](mE, cE)} the lift raises a \\(${m}\\text{ kg}\\) girder vertically \\(${h}\\text{ m}\\) at steady speed in \\(${t}\\text{ s}\\) (\\(g = 9.8\\text{ m/s}^2\\)). ${EST2_ASKS[k]('the useful mechanical power output', '\\(\\text{W}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](mA, cA)} ترفع الآلة كتلة \\(${m}\\text{ kg}\\) رأسياً مسافة \\(${h}\\text{ m}\\) خلال \\(${t}\\text{ s}\\) (\\(g=9.8\\)). ${EST2_ASKS_AR[k]('القدرة الميكانيكية المفيدة', '\\(\\text{W}\\)')}`,
      val: P,
      alts: makeUniqueAlts(P, [roundNice(m * 9.8 * h, 1), roundNice((m * h) / t, 1), P + 120, P - 90]),
      solEn: `Gravitational work \\(W = mgh = (${m})(9.8)(${h})\\text{ J}\\). Power equals \\(P = \\frac{W}{t} = ${P}\\text{ W}\\).`,
      solAr: `الشغل المبذول \\(mgh\\) وبقسمته على الزمن \\(${t}\\text{ s}\\) تكون القدرة \\(${P}\\text{ W}\\).`,
      hintsEn: ['Compute gravitational potential gain W = mgh.', 'Divide work by lift time t.', 'Check watts = J/s.'],
      hintsAr: ['احسب الشغل ضد الجاذبية \\(mgh\\).', 'اقسم الشغل على زمن الرفع.', 'الواط يعادل جول لكل ثانية.'],
      sympy_cert: makeDecCert(`(${m})*sp.Rational(98,10)*(${h})/(${t})`, P),
      ...fig,
    }, 'erg-pow');
  }

  // F5 (Easy, 8): Linear momentum & impulse J = F * dt
  for (let k = 0; k < 8; k++) {
    const F = 120 + k * 30;
    const dt = roundNice(0.15 + (k % 4) * 0.05, 2);
    const J = roundNice(F * dt);
    const [mE, mA, cE, cA] = machines[(k + 4) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E3F5-${k}`, 'Impulse Force-Duration Table', 'جدول الدفع وزمن التأثير', ['Avg Force (N)', 'Contact dt (s)', 'Impulse (N·s)'], ['متوسط القوة', 'زمن التصادم', 'الدفع'], [[String(F), String(dt), '?']], [[String(F), String(dt), '؟']])
      : (k === 1 || k === 3 || k === 6)
        ? H.figPlot(`Constant Impact Force Pulse (F=${F}N)`, `نبضة قوة التصادم (${F})`, [0, dt * 1.5], [0, F + 40], [String(F)], [[dt, F]])
        : {};
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](mE, cE)} an actuator delivers steady thrust \\(${F}\\text{ N}\\) over a brief \\(${dt}\\text{ s}\\) pulse. ${EST2_ASKS[k]('the net impulse imparted', '\\(\\text{N}\\cdot\\text{s}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](mA, cA)} تؤثر قوة دفع ثابتة \\(${F}\\text{ N}\\) خلال نبضة مدتها \\(${dt}\\text{ s}\\). ${EST2_ASKS_AR[k]('مقدار الدفع الناتج', '\\(\\text{N}\\cdot\\text{s}\\)')}`,
      val: J,
      alts: makeUniqueAlts(J, [roundNice(F / dt, 1), roundNice(0.5 * J, 2), J + 8, J - 5]),
      solEn: `Constant-force impulse equals \\(J = F\\Delta t = (${F})(${dt}) = ${J}\\text{ N}\\cdot\\text{s}\\).`,
      solAr: `الدفع يساوي القوة في زمن التأثير: \\((${F})(${dt}) = ${J}\\text{ N}\\cdot\\text{s}\\).`,
      hintsEn: ['Apply J = F Δt.', 'Multiply force directly by pulse duration.', 'Units N·s match kg·m/s.'],
      hintsAr: ['الدفع يساوي حاصل ضرب القوة في زمن التأثير.', 'اضرب القوة في المدة بالثواني.', 'تأكد من وحدة نيوتن·ثانية.'],
      sympy_cert: makeDecCert(`(${F}) * sp.Rational(${Math.round(dt * 100)},100)`, J),
      ...fig,
    }, 'erg-imp');
  }

  // F6 (Medium, 8): Conservation of mechanical energy drop speed v = sqrt(2*9.8*h)
  for (let k = 0; k < 8; k++) {
    const v = 7 * (k + 1); // wait 4.9 -> 19.6 * h = v^2 -> h = v^2 / 19.6! For v = 7*(k+1): h = 49*(k+1)^2 / 19.6 = 2.5 * (k+1)^2!
    const h = roundNice(2.5 * (k + 1) * (k + 1)); // 2.5, 10, 22.5, 40, 62.5, 90, 122.5, 160 -> super realistic!
    const [mE, mA, cE, cA] = machines[(k + 5) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E3F6-${k}`, 'Frictionless Chute Drop Table', 'جدول المنحدر الأملس والطاقة', ['Drop Height (m)', 'g (m/s^2)', 'Bottom v (m/s)'], ['الارتفاع', 'الجاذبية', 'السرعة السفلى'], [[String(h), '9.8', '?']], [[String(h), '9.8', '؟']])
      : (k === 2 || k === 5)
        ? H.figPie(`Energy Exchange at Bottom (h=${h}m)`, `تحول الطاقة الكامل عند القاع (${h} م)`, [{ label: `Kinetic ${roundNice(h * 9.8)} J/kg`, value: roundNice(h * 9.8) }, { label: 'Potential 0 J/kg', value: 0.1 }])
        : {};
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](mE, cE)} a sled slides from rest down a frictionless chute dropping \\(${h}\\text{ m}\\) vertically (\\(g = 9.8\\text{ m/s}^2\\)). ${EST2_ASKS[k]('its speed at the bottom', '\\(\\text{m/s}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](mA, cA)} تنزلق عربة من السكون على مسار أملس هابطة مسافة رأسية \\(${h}\\text{ m}\\) (\\(g=9.8\\)). ${EST2_ASKS_AR[k]('سرعتها عند القاع', '\\(\\text{m/s}\\)')}`,
      val: v,
      alts: makeUniqueAlts(v, [roundNice(9.8 * h, 1), roundNice(v * 1.5, 1), v + 4, v - 3]),
      solEn: `Equating gravitational potential drop to kinetic gain gives \\(v = \\sqrt{2gh} = \\sqrt{2(9.8)(${h})} = ${v}\\text{ m/s}\\).`,
      solAr: `بتحول طاقة الوضع إلى حركة: \\(v = \\sqrt{2(9.8)(${h})} = ${v}\\text{ m/s}\\).`,
      hintsEn: ['Apply mechanical energy conservation: mgh = ½mv².', 'Mass cancels cleanly: v = sqrt(2gh).', 'Evaluate sqrt(19.6 * h).'],
      hintsAr: ['ساوِ طاقة الوضع الابتدائية بطاقة الحركة النهائية.', 'تُختصر الكتلة من الطرفين.', 'احسب \\(\\sqrt{19.6 \\times h}\\).'],
      sympy_cert: H.makeSympyIntCert(`sp.sqrt(2*sp.Rational(98,10)*sp.Rational(${Math.round(h * 10)},10))`, v),
      ...fig,
    }, 'erg-cons');
  }

  // F7 (Medium, 8): Work-Energy Theorem W = 0.5*m*(vf^2 - vi^2)
  for (let k = 0; k < 8; k++) {
    const m = 4 + (k % 4) * 2;
    const vi = 4 + k;
    const vf = vi + 6;
    const W = roundNice(0.5 * m * (vf * vf - vi * vi));
    const [mE, mA, cE, cA] = machines[(k + 6) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E3F7-${k}`, 'Speed-Gain Energy Table', 'جدول تغير الطاقة الحركية', ['Mass (kg)', 'Initial v (m/s)', 'Final v (m/s)'], ['الكتلة', 'الابتدائية', 'النهائية'], [[String(m), String(vi), String(vf)]], [[String(m), String(vi), String(vf)]])
      : (k === 1 || k === 3 || k === 6)
        ? H.figBars(`Speed Transition Parameters (m=${m}kg)`, `سرعتا البداية والنهاية (${m} كجم)`, ['Initial v', 'Final v'], ['الابتدائية', 'النهائية'], [vi, vf])
        : {};
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](mE, cE)} a \\(${m}\\text{ kg}\\) payload speeds up from \\(${vi}\\text{ m/s}\\) to \\(${vf}\\text{ m/s}\\) along a level guide. ${EST2_ASKS[k]('the net mechanical work done on the payload', '\\(\\text{J}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](mA, cA)} تتسارع كتلة \\(${m}\\text{ kg}\\) من \\(${vi}\\text{ m/s}\\) إلى \\(${vf}\\text{ m/s}\\) على مسار أفقي. ${EST2_ASKS_AR[k]('الشغل الصافي المبذول عليها', '\\(\\text{J}\\)')}`,
      val: W,
      alts: makeUniqueAlts(W, [roundNice(0.5 * m * Math.pow(vf - vi, 2), 1), m * (vf * vf - vi * vi), W + 50, W - 40]),
      solEn: `By Work-Energy Theorem, \\(W_{\\text{net}} = \\frac{1}{2}(${m})(${vf}^2 - ${vi}^2) = ${W}\\text{ J}\\).`,
      solAr: `وفق نظرية الشغل والطاقة: \\(W = 0.5(${m})(${vf}^2 - ${vi}^2) = ${W}\\text{ J}\\).`,
      hintsEn: ['Apply W_net = ΔK = ½ m (v_f² − v_i²).', 'Do NOT compute ½ m (v_f − v_i)²!', 'Square each speed before subtracting.'],
      hintsAr: ['طبق نظرية الشغل والطاقة الحركية.', 'ربّع كل سرعة أولاً ثم اطرح المربعين.', 'لا تربع الفرق بين السرعتين!'],
      sympy_cert: H.makeSympyIntCert(`sp.Rational(1,2)*(${m})*((${vf})**2 - (${vi})**2)`, W),
      ...fig,
    }, 'erg-wet');
  }

  // F8 (Medium, 8): Variable F-x trapezoid graph work
  for (let k = 0; k < 8; k++) {
    const f1 = 10 + k * 2;
    const f2 = 24 + k * 4;
    const dx = 4 + (k % 3) * 2;
    const W = roundNice(0.5 * (f1 + f2) * dx);
    const slope = roundNice((f2 - f1) / dx);
    const [mE, mA, cE, cA] = machines[(k + 7) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E3F8-${k}`, 'Variable Force Profile Table', 'جدول القوة المتغيرة خطياً', ['Start F (N)', 'End F (N)', 'Span dx (m)'], ['قوة البداية', 'قوة النهاية', 'الإزاحة'], [[String(f1), String(f2), String(dx)]], [[String(f1), String(f2), String(dx)]])
      : H.figPlot(`Linear Variable Force Graph (${f1} to ${f2}N)`, `منحنى القوة المتغيرة (${f1} إلى ${f2})`, [0, dx + 1], [0, f2 + 10], [`${f1} + ${slope}*x`], [[0, f1], [dx, f2]]);
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](mE, cE)} an applied pull ramps linearly from \\(${f1}\\text{ N}\\) at \\(x=0\\) to \\(${f2}\\text{ N}\\) at \\(x=${dx}\\text{ m}\\) as plotted on the curve. ${EST2_ASKS[k]('the work performed by this force', '\\(\\text{J}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](mA, cA)} تتزايد القوة خطياً من \\(${f1}\\text{ N}\\) عند الصفر إلى \\(${f2}\\text{ N}\\) عند \\(${dx}\\text{ m}\\) وفق المنحنى البياني. ${EST2_ASKS_AR[k]('الشغل المبذول خلال هذه الإزاحة', '\\(\\text{J}\\)')}`,
      val: W,
      alts: makeUniqueAlts(W, [f2 * dx, f1 * dx, W + 20, W - 15]),
      solEn: `Compute trapezoidal area under the \\(F(x)\\) graph: \\(W = \\frac{${f1} + ${f2}}{2}\\times ${dx} = ${W}\\text{ J}\\).`,
      solAr: `الشغل يساوي مساحة شبه المنحرف تحت المنحنى: \\(\\frac{${f1}+${f2}}{2} \\times ${dx} = ${W}\\text{ J}\\).`,
      hintsEn: ['Area under a force-displacement graph equals work.', 'Use trapezoid area ½(F₁ + F₂)Δx.', 'Check average force × distance.'],
      hintsAr: ['المساحة تحت منحنى القوة والإزاحة تساوي الشغل.', 'احسب مساحة شبه المنحرف.', 'اضرب متوسط القوة في الإزاحة.'],
      sympy_cert: H.makeSympyIntCert(`sp.Rational(1,2)*((${f1})+(${f2}))*(${dx})`, W),
      ...fig,
    }, 'erg-fx');
  }

  // F9 (Medium, 8): Rebound wall impulse average force F_avg = m*(v_i + v_f) / dt
  for (let k = 0; k < 8; k++) {
    const m = 0.5 + (k % 3) * 0.25;
    const vi = 12 + k * 2;
    const vf = 8 + (k % 4) * 2;
    const dt = 0.05;
    const Favg = roundNice((m * (vi + vf)) / dt);
    const [mE, mA, cE, cA] = machines[k];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E3F9-${k}`, 'Rebound Impulse Sensor Table', 'جدول ارتداد التصادم والدفع', ['Mass (kg)', 'In v (m/s)', 'Out v (m/s)'], ['الكتلة', 'سرعة الدخول', 'سرعة الارتداد'], [[String(m), String(vi), String(vf)]], [[String(m), String(vi), String(vf)]])
      : (k === 1 || k === 5)
        ? H.figBars(`Rebound Impact Speeds (m=${m}kg)`, `سرعتا السقوط والارتداد (${m} كجم)`, ['Inbound v', 'Rebound v'], ['الدخول', 'الارتداد'], [vi, vf])
        : {};
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](mE, cE)} a \\(${m}\\text{ kg}\\) test bumper hits a rigid barrier at \\(${vi}\\text{ m/s}\\) and rebounds opposite at \\(${vf}\\text{ m/s}\\) over \\(0.05\\text{ s}\\) contact. ${EST2_ASKS[k]('the average barrier impact force', '\\(\\text{N}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](mA, cA)} تصطدم كتلة \\(${m}\\text{ kg}\\) بحاجز صلب بسرعة \\(${vi}\\text{ m/s}\\) وترتد بالاتجاه المعاكس بسرعة \\(${vf}\\text{ m/s}\\) خلال \\(0.05\\text{ s}\\). ${EST2_ASKS_AR[k]('متوسط قوة الصدم', '\\(\\text{N}\\)')}`,
      val: Favg,
      alts: makeUniqueAlts(Favg, [roundNice((m * Math.abs(vi - vf)) / dt, 1), roundNice(m * (vi + vf), 1), Favg + 40, Favg - 30]),
      solEn: `Velocity reverses sign, so \\(|\\Delta p| = ${m}(${vi} + ${vf})\\). Dividing by \\(0.05\\text{ s}\\) gives \\(F_{\\text{avg}} = ${Favg}\\text{ N}\\).`,
      solAr: `لأن الاتجاه ينعكس نجمع السرعتين في التغير في الزخم، وبقسمته على \\(0.05\\text{ s}\\) ينتج \\(${Favg}\\text{ N}\\).`,
      hintsEn: ['Velocity reverses direction, so Δv = v_i + v_f.', 'Multiply mass by Δv for impulse.', 'Divide impulse by contact duration 0.05 s.'],
      hintsAr: ['بما أن الارتداد يعكس الاتجاه نجمع مقداري السرعتين.', 'اضرب الكتلة في مجموع السرعتين لحساب الدفع.', 'اقسم الدفع على زمن التلامس ٠٫٠٥ ثانية.'],
      sympy_cert: makeDecCert(`sp.Rational(${Math.round(m * 100)},100)*((${vi})+(${vf})) / sp.Rational(5,100)`, Favg),
      ...fig,
    }, 'erg-reb');
  }

  // F10 (Medium, 8): Machine efficiency eta = (W_out / W_in) * 100
  for (let k = 0; k < 8; k++) {
    const win = 500 + k * 250;
    const eta = 68 + k * 3; // 68..89%
    const wout = roundNice((win * eta) / 100);
    const [mE, mA, cE, cA] = machines[(k + 1) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E3F10-${k}`, 'Hoist Machine Efficiency Table', 'جدول كفاءة الآلة الميكانيكية', ['Input Work (J)', 'Useful Output (J)', 'Efficiency (%)'], ['الشغل الداخل', 'الشغل المفيد', 'الكفاءة %'], [[String(win), String(wout), '?']], [[String(win), String(wout), '؟']])
      : H.figPie(`Machine Work Loss Breakdown (${eta}% Eff)`, `توزيع الطاقة وكفاءة الآلة (${eta}٪)`, [{ label: `Useful ${wout} J`, value: wout }, { label: `Heat ${roundNice(win - wout)} J`, value: roundNice(win - wout) }]);
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](mE, cE)} the drive consumes \\(${win}\\text{ J}\\) electrical energy while hoisting a load with \\(${wout}\\text{ J}\\) useful gravitational gain. ${EST2_ASKS[k]('its percentage efficiency', '\\(\\%\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](mA, cA)} تستهلك الآلة طاقة داخلة \\(${win}\\text{ J}\\) لإنتاج شغل مفيد قدره \\(${wout}\\text{ J}\\). ${EST2_ASKS_AR[k]('كفاءة الآلة المئوية', '\\(\\%\\)')}`,
      val: eta,
      alts: makeUniqueAlts(eta, [roundNice(100 - eta, 1), roundNice((win / wout) * 100, 1), eta + 6, eta - 5]),
      solEn: `Efficiency equals \\(\\eta = \\frac{${wout}}{${win}} \\times 100\\% = ${eta}\\%\\).`,
      solAr: `الكفاءة تساوي \\(\\frac{${wout}}{${win}} \\times 100\\% = ${eta}\\%\\).`,
      hintsEn: ['Divide useful output work by total input energy.', 'Multiply the decimal ratio by 100.', 'Efficiency must remain below 100%.'],
      hintsAr: ['اقسم الشغل المفيد على الطاقة الكلية الداخلة.', 'اضرب الناتج في ١٠٠ للنسبة المئوية.', 'الكفاءة أقل دائماً من ١٠٠٪.'],
      sympy_cert: H.makeSympyIntCert(`100 * sp.Rational(${Math.round(wout * 10)},10) / (${win})`, eta),
      ...fig,
    }, 'erg-eff');
  }

  // F11 (Hard, 8): Friction dissipated energy on rough ramp: Q_fric = m*9.8*h - 0.5*m*v^2
  for (let k = 0; k < 8; k++) {
    const m = 4 + (k % 3) * 2;
    const h = 5 + k;
    const v = 6 + (k % 4);
    const Qloss = roundNice(m * 9.8 * h - 0.5 * m * v * v);
    const [mE, mA, cE, cA] = machines[(k + 2) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E3F11-${k}`, 'Rough Ramp Thermal Loss Table', 'جدول الفقد الحراري بالاحتكاك', ['Mass (kg)', 'Height (m)', 'Exit Speed (m/s)'], ['الكتلة', 'الارتفاع', 'سرعة القاع'], [[String(m), String(h), String(v)]], [[String(m), String(h), String(v)]])
      : (k === 2 || k === 6)
        ? H.figPie(`Ramp Energy Split (m=${m}kg, h=${h}m)`, `توزع طاقة المنحدر (${m} كجم)`, [{ label: `KE ${roundNice(0.5 * m * v * v)} J`, value: roundNice(0.5 * m * v * v) }, { label: `Thermal ${Qloss} J`, value: Qloss }])
        : {};
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](mE, cE)} a \\(${m}\\text{ kg}\\) package slides from rest down a rough chute dropping \\(${h}\\text{ m}\\) and emerges at \\(${v}\\text{ m/s}\\) (\\(g = 9.8\\text{ m/s}^2\\)). ${EST2_ASKS[k]('the mechanical energy lost to friction', '\\(\\text{J}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](mA, cA)} تنزلق كتلة \\(${m}\\text{ kg}\\) من السكون على منحدر خشن بارتفاع \\(${h}\\text{ m}\\) فتصل القاع بسرعة \\(${v}\\text{ m/s}\\) (\\(g=9.8\\)). ${EST2_ASKS_AR[k]('الطاقة المفقودة بسبب الاحتكاك', '\\(\\text{J}\\)')}`,
      val: Qloss,
      alts: makeUniqueAlts(Qloss, [roundNice(m * 9.8 * h, 1), roundNice(0.5 * m * v * v, 1), Qloss + 30, Qloss - 25]),
      solEn: `Initial potential energy \\(mgh = ${roundNice(m * 9.8 * h)}\\text{ J}\\) minus final kinetic energy \\(\\frac{1}{2}mv^2 = ${roundNice(0.5 * m * v * v)}\\text{ J}\\) leaves \\(${Qloss}\\text{ J}\\) thermal loss.`,
      solAr: `نطرح الطاقة الحركية النهائية \\(${roundNice(0.5 * m * v * v)}\\text{ J}\\) من طاقة الوضع الأولية \\(${roundNice(m * 9.8 * h)}\\text{ J}\\) لنحصل على \\(${Qloss}\\text{ J}\\).`,
      hintsEn: ['Compute initial gravitational PE = mgh.', 'Compute final kinetic energy KE = ½mv².', 'Subtract KE from initial PE to get thermal loss.'],
      hintsAr: ['احسب طاقة الوضع الابتدائية عند القمة.', 'احسب الطاقة الحركية النهائية عند القاع.', 'الفارق بينهما يساوي الشغل المفقود بالاحتكاك.'],
      sympy_cert: makeDecCert(`(${m})*sp.Rational(98,10)*(${h}) - sp.Rational(1,2)*(${m})*(${v})**2`, Qloss),
      ...fig,
    }, 'erg-ncloss');
  }

  // F12 (Hard, 8): Perfectly inelastic 1D collision v_f = (m1*v1 + m2*v2) / (m1 + m2)
  for (let k = 0; k < 8; k++) {
    const m1 = 3 + k;
    const v1 = 8 + (k % 4) * 2;
    const m2 = 2 + (k % 3);
    const v2 = 1 + (k % 2) * 2;
    const vf = roundNice((m1 * v1 + m2 * v2) / (m1 + m2), 3);
    const [mE, mA, cE, cA] = machines[(k + 3) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E3F12-${k}`, 'Coupling Collision Momentum Table', 'جدول التصادم غير المرن', ['Cart 1 (kg, m/s)', 'Cart 2 (kg, m/s)', 'Coupled v_f'], ['العربة الأولى', 'العربة الثانية', 'السرعة النهائية'], [[`${m1}, ${v1}`, `${m2}, ${v2}`, '?']], [[`${m1}, ${v1}`, `${m2}, ${v2}`, '؟']])
      : (k === 1 || k === 5)
        ? H.figBars(`Pre-Collision Momenta (${m1 * v1} & ${m2 * v2})`, `زخم العربتين قبل الالتحام (${m1 * v1}، ${m2 * v2})`, ['p1 (kg·m/s)', 'p2 (kg·m/s)'], ['زخم الأولى', 'زخم الثانية'], [m1 * v1, m2 * v2])
        : {};
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](mE, cE)} a \\(${m1}\\text{ kg}\\) cart moving at \\(${v1}\\text{ m/s}\\) overtakes and locks onto a \\(${m2}\\text{ kg}\\) cart moving ahead at \\(${v2}\\text{ m/s}\\). ${EST2_ASKS[k]('their coupled post-collision velocity', '\\(\\text{m/s}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](mA, cA)} تلحق عربة \\(${m1}\\text{ kg}\\) بسرعة \\(${v1}\\text{ m/s}\\) بعربة أمامية \\(${m2}\\text{ kg}\\) تسير في الاتجاه نفسه بسرعة \\(${v2}\\text{ m/s}\\) وتلتحمان. ${EST2_ASKS_AR[k]('سرعتهما المشتركة بعد الالتحام', '\\(\\text{m/s}\\)')}`,
      val: vf,
      alts: makeUniqueAlts(vf, [roundNice((v1 + v2) / 2, 2), roundNice((m1 * v1) / (m1 + m2), 2), vf + 1.5, vf - 1.2]),
      solEn: `Total initial momentum \\(${m1}(${v1}) + ${m2}(${v2}) = ${m1 * v1 + m2 * v2}\\text{ kg}\\cdot\\text{m/s}\\) divided by combined mass \\(${m1 + m2}\\text{ kg}\\) gives \\(v_f = ${vf}\\text{ m/s}\\).`,
      solAr: `مجموع الزخم الابتدائي \\(${m1 * v1 + m2 * v2}\\) مقسوماً على الكتلة المشتركة \\(${m1 + m2}\\) يعطي \\(${vf}\\text{ m/s}\\).`,
      hintsEn: ['Sum both initial momenta p₁ + p₂.', 'Divide total momentum by combined mass (m₁ + m₂).', 'Final speed lies between v₂ and v₁.'],
      hintsAr: ['اجمع الزخم الابتدائي لكلتا العربتين.', 'اقسم الزخم الكلي على مجموع الكتلتين.', 'السرعة المشتركة تقع بين السرعتين الأوليتين.'],
      sympy_cert: makeDecCert(`((${m1})*(${v1}) + (${m2})*(${v2})) / ((${m1}) + (${m2}))`, vf, 10000),
      ...fig,
    }, 'erg-inel');
  }

  // F13 (Hard, 8): Elastic head-on collision with stationary target -> v2' = 2*m1*v1 / (m1 + m2)
  for (let k = 0; k < 8; k++) {
    const m1 = 2 + k;
    const m2 = 4 + (k % 3) * 2;
    const v1 = 6 + (k % 4) * 3;
    const v2p = roundNice((2 * m1 * v1) / (m1 + m2), 3);
    const [mE, mA, cE, cA] = machines[(k + 4) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E3F13-${k}`, 'Elastic Collision Target Table', 'جدول التصادم المرن للهدف الساكن', ['Striker m1 (kg)', 'Initial v1 (m/s)', 'Target m2 (kg)'], ['المتصادمة', 'سرعتها', 'الهدف الساكن'], [[String(m1), String(v1), String(m2)]], [[String(m1), String(v1), String(m2)]])
      : (k === 2 || k === 6)
        ? H.figBars(`Elastic Impact Mass Ratio (${m1} vs ${m2} kg)`, `كتلتا التصادم المرن (${m1} و${m2})`, ['Striker m1', 'Target m2'], ['الكتلة الأولى', 'الثانية'], [m1, m2])
        : {};
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](mE, cE)} a \\(${m1}\\text{ kg}\\) puck moving at \\(${v1}\\text{ m/s}\\) collides elastically head-on with a stationary \\(${m2}\\text{ kg}\\) target puck. ${EST2_ASKS[k]('the post-collision speed of the target puck', '\\(\\text{m/s}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](mA, cA)} يصطدم قرص \\(${m1}\\text{ kg}\\) بسرعة \\(${v1}\\text{ m/s}\\) تصادماً مرناً وجهاً لوجه بقرص هدف ساكن كتلته \\(${m2}\\text{ kg}\\). ${EST2_ASKS_AR[k]('سرعة قرص الهدف بعد التصادم', '\\(\\text{m/s}\\)')}`,
      val: v2p,
      alts: makeUniqueAlts(v2p, [roundNice((m1 * v1) / (m1 + m2), 2), v1, v2p + 2, v2p - 1.5]),
      solEn: `By elastic conservation of momentum and kinetic energy, \\(v_2\' = \\frac{2(${m1})(${v1})}{${m1} + ${m2}} = ${v2p}\\text{ m/s}\\).`,
      solAr: `في التصادم المرن مع جسم ساكن: \\(v_2\' = \\frac{2(${m1})(${v1})}{${m1}+${m2}} = ${v2p}\\text{ m/s}\\).`,
      hintsEn: ['Both momentum and kinetic energy conserve in elastic impact.', 'Apply v₂\' = 2 m₁ v₁ / (m₁ + m₂).', 'Target moves forward faster than the inelastic sticky limit.'],
      hintsAr: ['يُحفظ الزخم والطاقة الحركية معاً في التصادم المرن.', 'استخدم صيغة الهدف الساكن \\(\\frac{2m_1 v_1}{m_1+m_2}\\).', 'سرعة الهدف هنا ضعف سرعة الالتحام غير المرن.'],
      sympy_cert: makeDecCert(`2*(${m1})*(${v1}) / ((${m1})+(${m2}))`, v2p, 10000),
      ...fig,
    }, 'erg-elas');
  }

  // F14 (Hard, 8): Spring launching mass up to vertical or horizontal speed -> compression x or launch speed v
  for (let k = 0; k < 8; k++) {
    const kstiff = [200, 320, 450, 500, 800, 900, 1250, 1800][k];
    const m = 0.5 + (k % 2) * 0.5;
    const x = 0.2 + (k % 3) * 0.1;
    const v = roundNice(x * Math.sqrt(kstiff / m), 4);
    const [mE, mA, cE, cA] = machines[(k + 5) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E3F14-${k}`, 'Spring Catapult Launch Table', 'جدول إطلاق النابض الأفقي', ['Stiffness (N/m)', 'Compression (m)', 'Mass (kg)'], ['ثابت النابض', 'الانضغاط', 'الكتلة'], [[String(kstiff), String(x), String(m)]], [[String(kstiff), String(x), String(m)]])
      : (k === 1 || k === 5)
        ? H.figPlot(`Spring Release Energy Curve (k=${kstiff})`, `منحنى طاقة إطلاق النابض (${kstiff})`, [0, x + 0.1], [0, roundNice(0.5 * kstiff * x * x + 5)], [`${0.5 * kstiff}*x*x`], [[x, roundNice(0.5 * kstiff * x * x, 2)]])
        : {};
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](mE, cE)} a \\(${kstiff}\\text{ N/m}\\) catapult spring compressed \\(${x}\\text{ m}\\) propels a \\(${m}\\text{ kg}\\) glider across a frictionless track. ${EST2_ASKS[k]('the glider launch speed', '\\(\\text{m/s}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](mA, cA)} ينطلق جسم \\(${m}\\text{ kg}\\) من نابض ثابته \\(${kstiff}\\text{ N/m}\\) منضغط بمقدار \\(${x}\\text{ m}\\) على مسار أملس. ${EST2_ASKS_AR[k]('سرعة الانطلاق الناتجة', '\\(\\text{m/s}\\)')}`,
      val: v,
      alts: makeUniqueAlts(v, [roundNice(v * 0.5, 2), roundNice(v * 2, 2), v + 3, v - 2]),
      solEn: `Equating elastic energy to kinetic energy \\(\\frac{1}{2}kx^2 = \\frac{1}{2}mv^2\\) yields \\(v = ${x}\\sqrt{\\frac{${kstiff}}{${m}}} = ${v}\\text{ m/s}\\).`,
      solAr: `بتحول طاقة النابض المرونية لطاقة حركة: \\(v = ${x}\\sqrt{\\frac{${kstiff}}{${m}}} = ${v}\\text{ m/s}\\).`,
      hintsEn: ['Set ½ k x² equal to ½ m v².', 'Cancel ½ and solve v = x sqrt(k / m).', 'Verify units give m/s.'],
      hintsAr: ['ساوِ طاقة الوضع المرونية بطاقة الحركة.', 'اختصر النصف واستخرج السرعة \\(x\\sqrt{k/m}\\).', 'تأكد أن الجذر التربيعي صحيح الوحدات.'],
      sympy_cert: makeDecCert(`sp.Rational(${Math.round(x * 10)},10) * sp.sqrt((${kstiff}) / sp.Rational(${Math.round(m * 10)},10))`, v, 10000),
      ...fig,
    }, 'erg-cat');
  }

  // F15 (Hard, 8): Recoil / Explosion momentum split -> K_lighter
  for (let k = 0; k < 8; k++) {
    const mLight = 2 + (k % 3);
    const mHeavy = mLight * (2 + (k % 3));
    const vHeavy = 3 + k;
    const vLight = (mHeavy * vHeavy) / mLight;
    const kLight = roundNice(0.5 * mLight * vLight * vLight);
    const [mE, mA, cE, cA] = machines[(k + 6) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E3F15-${k}`, 'Spring Recoil Separation Table', 'جدول ارتداد انفصال الكتلتين', ['Light Mass (kg)', 'Heavy Mass (kg)', 'Heavy v (m/s)'], ['الصغرى', 'الكبرى', 'سرعة الكبرى'], [[String(mLight), String(mHeavy), String(vHeavy)]], [[String(mLight), String(mHeavy), String(vHeavy)]])
      : (k === 2 || k === 6)
        ? H.figBars(`Recoil Separation Parameters (${mLight} vs ${mHeavy} kg)`, `معطيات ارتداد الكتلتين (${mLight}، ${mHeavy})`, ['Light m', 'Heavy M', 'Heavy v'], ['الصغرى', 'الكبرى', 'سرعتها'], [mLight, mHeavy, vHeavy])
        : {};
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](mE, cE)} a stationary \\(${mLight}\\text{ kg}\\) and \\(${mHeavy}\\text{ kg}\\) pair bursts apart via an internal spring, sending the heavier block off at \\(${vHeavy}\\text{ m/s}\\). ${EST2_ASKS[k]('the kinetic energy carried by the lighter block', '\\(\\text{J}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](mA, cA)} تنفصل كتلتان ساكنتان \\(${mLight}\\text{ kg}\\) و\\(${mHeavy}\\text{ kg}\\) بفعل نابض داخلي فتندفع الكبرى بسرعة \\(${vHeavy}\\text{ m/s}\\). ${EST2_ASKS_AR[k]('الطاقة الحركية للكتلة الصغرى', '\\(\\text{J}\\)')}`,
      val: kLight,
      alts: makeUniqueAlts(kLight, [roundNice(0.5 * mHeavy * vHeavy * vHeavy, 1), mHeavy * vHeavy, kLight + 40, kLight - 30]),
      solEn: `Momentum from rest gives \\(v_{\\text{light}} = \\frac{(${mHeavy})(${vHeavy})}{${mLight}} = ${vLight}\\text{ m/s}\\), so \\(K_{\\text{light}} = \\frac{1}{2}(${mLight})(${vLight}^2) = ${kLight}\\text{ J}\\).`,
      solAr: `بحفظ الزخم تبلغ سرعة الصغرى \\(${vLight}\\text{ m/s}\\)، فتكون طاقتها الحركية \\(0.5(${mLight})(${vLight}^2) = ${kLight}\\text{ J}\\).`,
      hintsEn: ['Total momentum before separation equals zero.', 'Solve v_light = (M_heavy * v_heavy) / m_light.', 'Plug v_light into ½ m_light v_light².'],
      hintsAr: ['الزخم الكلي قبل الانفصال يساوي صفراً.', 'احسب سرعة الصغرى من تساوي الزخمين.', 'عوّض بالسرعة في معادلة الطاقة الحركية.'],
      sympy_cert: H.makeSympyIntCert(`sp.Rational(1,2)*(${mLight})*(((${mHeavy})*(${vHeavy}))/(${mLight}))**2`, kLight),
      ...fig,
    }, 'erg-recoil');
  }

  // 40 Unique Conceptual Items (14E, 13M, 13H)
  const ch3Concepts = [
    ['easy', 'Which applied force performs strictly zero mechanical work on a smoothly gliding satellite?', 'أي قوة مما يلي تبذل شغلاً ميكانيكياً يساوي صفراً تماماً على قمر صناعي في مدار دائري؟', 'Centripetal gravity acting perpendicular to circular orbital displacement', 'قوة الجاذبية المركزية المتعامدة مع الإزاحة المدارية المماسية', [['Motor thrust pushing along forward tangent', 'دفع المحرك في اتجاه المماس الأمامي'], ['Atmospheric drag opposing backward', 'مقاومة الغلاف الجوي المعاكسة'], ['Retro-rocket braking opposite velocity', 'صواريخ الكبح المعاكسة للسرعة']], 'Because centripetal gravity always sits at 90° to instantaneous circular velocity, W = Fd cos 90° = 0.', 'تتعامد قوة الجذب مع اتجاه الحركة المماسي في كل لحظة، وجيب تمام ٩٠° يساوي صفراً.', ['Check angle θ between force and displacement in W = Fd cos θ.', 'تحقق من الزاوية بين القوة والإزاحة.', 'cos 90° = 0.']],
    ['easy', 'If a vehicle’s speed triples, by what factor does its translational kinetic energy multiply?', 'إذا تضاعفت سرعة مركبة ٣ مرات، فبكم مرة تتضاعف طاقتها الحركية؟', '9 times greater', '٩ أضعاف', [['3 times greater', '٣ أضعاف'], ['6 times greater', '٦ أضعاف'], ['27 times greater', '٢٧ ضعفاً']], 'Kinetic energy K = ½mv² depends on velocity squared, so 3² = 9.', 'تتناسب الطاقة الحركية مع مربع السرعة، ومربع الثلاثة يساوي تسعة.', ['Inspect exponent on v inside K = ½ m v².', 'راقب أس السرعة في معادلة الطاقة الحركية.', 'Compute 3².']],
    ['easy', 'Which physical quantity equals the area under a force-versus-time curve?', 'أي كمية فيزيائية تساوي المساحة تحت منحنى القوة والزمن؟', 'Net impulse imparted (change in momentum)', 'الدفع الكلي المؤثر (التغير في الزخم)', [['Mechanical work performed', 'الشغل الميكانيكي المبذول'], ['Instantaneous power delivered', 'القدرة اللحظية المبذولة'], ['Spring potential energy stored', 'طاقة الوضع المرونية']], 'Integrating force over time produces impulse J = ∫F dt = Δp.', 'المساحة تحت منحنى القوة والزمن تكافئ حاصل ضرب القوة في الزمن أي الدفع.', ['Multiply vertical axis (N) by horizontal axis (s).', 'اضرب وحدة القوة في وحدة الزمن.', 'N·s is the unit of impulse/momentum.']],
    ['easy', 'Why do modern car crumple zones and airbags reduce passenger injury during collisions?', 'لماذا تقلل المناطق القابلة للانبعاج والوسائد الهوائية إصابات الركاب عند الاصطدام؟', 'They lengthen stopping duration Δt, lowering average impact force for the same impulse Δp', 'لأنها تطيل زمن التوقف فتخفض متوسط القوة لنفس التغير في الزخم', [['They reduce the car’s mass during braking', 'لأنها تخفض كتلة السيارة عند الكبح'], ['They eliminate total momentum change to zero', 'لأنها تلغي التغير في الزخم تماماً'], ['They reverse the collision into a purely elastic bounce', 'لأنها تحول التصادم إلى مرن تام']], 'Stopping requires fixed impulse Δp = F_avg Δt; stretching Δt decreases F_avg inversely.', 'إيقاف الراكب يتطلب دفعاً ثابتاً، وزيادة زمن التصادم تخفض متوسط قوة الصدم عكسياً.', ['Write F_avg = Δp / Δt.', 'اكتب قانون متوسط القوة بدلالة الدفع وزمنه.', 'Does airbag change initial momentum mv?']],
    ['easy', 'Which quantity is conserved in EVERY isolated collision, whether elastic or sticky inelastic?', 'أي كمية تبقى محفوظة دائماً في كل تصادم معزول سواء كان مرناً أو غير مرن؟', 'Total linear momentum vector', 'متجه الزخم الخطي الكلي', [['Total kinetic energy', 'مجموع الطاقة الحركية'], ['Total mechanical potential energy', 'طاقة الوضع الميكانيكية'], ['Individual velocities of both objects', 'سرعة كل جسم على حدة']], 'Internal collision forces cancel by Newton’s Third Law, conserving total momentum even when kinetic energy converts to heat.', 'تُلغي القوى الداخلية بعضها وفق قانون نيوتن الثالث فيُحفظ الزخم الكلي حتى مع تحول جزء من الطاقة الحركية لحرارة.', ['Compare momentum conservation vs kinetic energy conservation.', 'قارن حفظ الزخم بحفظ الطاقة الحركية في التصادمات.', 'Heat and sound drain KE, not total momentum.']],
    ['easy', 'A rock slides down two frictionless ramps of equal vertical height H—one steep, one gentle. How do bottom speeds compare?', 'ينزلق حجر على منحدرين أملسين لهما الارتفاع الرأسي نفسه أحدهما شديد الانحدار والآخر خفيف. كيف تتقارن سرعتاهما في القاع؟', 'Equal final speeds at the bottom of both ramps', 'تتساوى سرعتهما النهائية عند القاع تماماً', [['The steep ramp yields higher final speed', 'المنحدر الشديد يعطي سرعة نهائية أكبر'], ['The gentle ramp yields higher speed due to longer run', 'المنحدر الطويل يعطي سرعة أكبر'], ['Only heavy stones reach equal speeds', 'تتساوى السرعات للكتل الكبيرة فقط']], 'Gravity is conservative: speed depends solely on vertical drop Δh via √(2gH), independent of path slope.', 'الجاذبية قوة محافظة؛ فتعتمد السرعة النهائية على الارتفاع الرأسي فقط دون تأثر بطول المسار أو ميله.', ['Apply conservation of energy mgh = ½mv².', 'طبق حفظ الطاقة الميكانيكية على السطح الأملس.', 'Path angle affects time, not final speed.']],
    ['easy', 'Which physical unit is mathematically equivalent to one Watt?', 'أي وحدة فيزيائية تكافئ الواط الواحد رياضياً؟', 'One Joule per second (J/s)', 'جول واحد في الثانية (J/s)', [['One Newton per second (N/s)', 'نيوتن لكل ثانية'], ['One Joule times second (J·s)', 'جول في ثانية'], ['One Newton per meter (N/m)', 'نيوتن لكل متر']], 'Power measures energy transfer rate P = W/t = J/s.', 'القدرة هي المعدل الزمني لبذل الشغل أو نقل الطاقة وتقاس بالجول لكل ثانية.', ['Use P = W / t.', 'استخدم تعريف القدرة P = W / t.', 'Divide energy units by time units.']],
    ['easy', 'What happens to a spring’s stored elastic energy if its compression distance doubles?', 'كيف تتغير طاقة الوضع المرونية المختزنة في نابض إذا تضاعف انضغاطه مرتين؟', 'It quadruples (increases by 4 times)', 'تتضاعف أربع مرات', [['It doubles (increases by 2 times)', 'تتضاعف مرتين'], ['It remains constant for a fixed spring constant k', 'تبقى ثابتة لثبات ثابت النابض'], ['It increases eightfold', 'تتضاعف ثماني مرات']], 'Elastic potential energy U_s = ½kx² scales quadratically with displacement x.', 'تتناسب طاقة النابض مع مربع الإزاحة؛ فمضاعفتها تضاعف الطاقة ٤ مرات.', ['Check exponent on x inside ½ k x².', 'انظر إلى أس الإزاحة في قانون طاقة النابض.', 'Compute 2².']],
    ['easy', 'Which type of force produces path-dependent mechanical work so energy dissipates permanently into thermal warmth?', 'أي نوع من القوى يبذل شغلاً يعتمد على طول المسار ويحول الطاقة الميكانيكية إلى حرارة؟', 'Non-conservative kinetic friction', 'قوة الاحتكاك الحركي غير المحافظة', [['Uniform downward gravitational weight', 'قوة الجاذبية الأرضية المنتظمة'], ['Ideal Hooke spring restoring force', 'قوة استعادة النابض المثالي'], ['Static electrostatic attraction between charges', 'القوة الكهروستاتيكية الساكنة']], 'Gravity, springs, and electrostatics are conservative; friction dissipates mechanical energy along the path.', 'الجاذبية والنابض والمجال الساكن قوى محافظة، بينما الاحتكاك قوة مبددة تعتمد على المسار.', ['Test whether work over a closed round-trip loop vanishes.', 'اسأل أي قوة يضيع شغلها عند الذهاب والعودة لنفس النقطة.', 'Friction wastes heat on both outbound and return legs.']],
    ['easy', 'When you walk slowly vs run fast up the same staircase carrying identical mass, which quantity differs?', 'عند صعود الدرج نفسه مرة مشياً ببطء ومرة جرياً بسرعة بالكتلة نفسها، أي كمية تختلف؟', 'Mechanical power output (rate of work)', 'القدرة الميكانيكية المبذولة (معدل الشغل)', [['Total gravitational potential gain mgh', 'التغير في طاقة الوضع mgh'], ['Total mechanical work done against gravity', 'الشغل الكلي ضد الجاذبية'], ['Gravitational force opposing your climb', 'قوة الجاذبية المعاكسة']], 'Work mgh depends solely on height gained, while power P = mgh/t doubles if climb time halves.', 'الشغل متساوٍ في الحالتين لأنه يعتمد على الارتفاع فقط، لكن الصعود الأسرع يستهلك قدرة أعلى.', ['Compare W = mgh with P = W / t.', 'قارن بين الشغل الميكانيكي والقدرة الزمنية.', 'Shorter time t boosts power P.']],
    ['easy', 'What distinguishes an elastic collision from a totally inelastic collision?', 'ما الفارق الحاسم بين التصادم المرن التام والتصادم غير المرن التام؟', 'Kinetic energy is conserved in elastic collisions but partially converted to heat/deformation in inelastic ones', 'الطاقة الحركية تُحفظ في المرن بينما يتحول جزء منها لحرارة وتشوه في غير المرن', [['Momentum is conserved only in elastic collisions', 'الزخم يُحفظ في التصادم المرن فقط'], ['Objects stick together only during elastic collisions', 'تلتحم الأجسام في المرن فقط'], ['Elastic collisions violate Newton’s Third Law', 'التصادم المرن يخالف قانون نيوتن الثالث']], 'Momentum always holds in isolated collisions; elastic collisions uniquely preserve total kinetic energy.', 'الزخم محفوظ في كل التصادمات المعزولة، وتنفرد التصادمات المرنة بحفظ مجموع الطاقة الحركية.', ['Total energy (including heat) is conserved everywhere; check kinetic energy.', 'تحقق من حفظ الطاقة الحركية تحديداً.', 'Sticking together maximizes kinetic energy loss.']],
    ['easy', 'A light drone and heavy truck move with equal kinetic energy. Which has the larger momentum magnitude?', 'طائرة مسيرة خفيفة وشاحنة ثقيلة تتحركان بالطاقة الحركية نفسها. أيهما يمتلك زخماً خطياً أكبر؟', 'The heavy truck (larger mass m)', 'الشاحنة الثقيلة ذات الكتلة الأكبر', [['The light drone (higher velocity)', 'الطائرة المسيرة لسرعتها الأعلى'], ['Both have identical momentum magnitudes', 'يمتلكان الزخم نفسه تماماً'], ['Momentum cannot be compared without time', 'لا يمكن المقارنة دون معرفة الزمن']], 'Since p = √(2mK), at equal K momentum grows proportionally to √m.', 'من العلاقة \\(p = \\sqrt{2mK}\\) يتناسب الزخم طردياً مع جذر الكتلة عند تساوي الطاقة الحركية.', ['Express p in terms of m and K: p = sqrt(2mK).', 'اكتب الزخم بدلالة الكتلة والطاقة الحركية.', 'Compare √m_truck vs √m_drone.']],
    ['easy', 'Why can a real lever or pulley system never achieve efficiency exceeding 100%?', 'لماذا لا تتجاوز كفاءة أي آلة ميكانيكية حقيقية ١٠٠٪؟', 'Conservation of energy forbids output work from exceeding input work, and friction always wastes energy', 'قانون حفظ الطاقة يمنع أن يفوق الشغل الناتج الشغل المبذول كما يبدد الاحتكاك جزءاً منها', [['Gravity doubles input force on pulleys automatically', 'الجاذبية تضاعف القوة الداخلة تلقائياً'], ['Ideal mechanical advantage is always less than 1', 'الفائدة الميكانيكية المثالية أصغر من ١ دائماً'], ['Power increases exponentially with distance', 'تزداد القدرة أسياً مع المسافة']], 'By energy conservation, W_out ≤ W_in; real bearings and flex convert part of effort into thermal waste.', 'بموجب حفظ الطاقة لا يمكن توليد طاقة من العدم، وتفقد الآلات جزءاً من الشغل في صورة احتكاك وحرارة.', ['Relate efficiency to First Law energy balance.', 'اربط الكفاءة بقانون حفظ الطاقة.', 'Output work cannot surpass supplied input work.']],
    ['easy', 'If a moving ball strikes a massive stationary wall perpendicularly and bounces back with identical speed, what is its change in kinetic energy vs momentum?', 'كرة تصطدم بجدار ضخم عمودياً وترتد بمقدار السرعة نفسه تماماً. كيف يتغير كل من طاقتها الحركية وزخمها؟', 'Kinetic energy change is zero; momentum change is −2mv', 'تغير الطاقة الحركية صفر، وتغير الزخم يساوي −2mv', [['Both kinetic energy and momentum change by zero', 'تغير الطاقة والزخم يساوي صفراً'], ['Kinetic energy doubles while momentum stays constant', 'تتضاعف الطاقة ويثبت الزخم'], ['Kinetic energy drops by half while momentum reverses', 'تنخفض الطاقة للنصف وينعكس الزخم']], 'Scalar speed squared stays unchanged (ΔK = 0), while vector momentum flips from +mv to −mv (Δp = −2mv).', 'الطاقة الحركية كمية قياسية فلا تتغير بثبات مقدار السرعة، بينما الزخم متجه فينعكس ويتضاعف تغيره إلى \\(-2mv\\).', ['Kinetic energy is scalar (depends on v²); momentum is vector.', 'الطاقة الحركية قياسية والزخم متجه.', 'Subtract (+mv) from (−mv).']],
    ['medium', 'A cannon sits on frictionless ice and fires a shell forward. How do the shell’s kinetic energy and momentum compare with the heavier cannon’s?', 'مدفع على جليد أملس يطلق قذيفة للأمام. كيف تتقارن طاقة حركة وزخم القذيفة مع المدفع الأثقل؟', 'Equal momentum magnitudes; the lighter shell carries much larger kinetic energy', 'يتساويان في مقدار الزخم، وتحمل القذيفة الأخف طاقة حركية أكبر بكثير', [['Both carry identical momentum and identical kinetic energy', 'يتساويان في الزخم والطاقة الحركية معاً'], ['The heavy cannon carries larger momentum and kinetic energy', 'يحمل المدفع زخماً وطاقة أكبر'], ['The shell carries larger momentum due to higher speed', 'تحمل القذيفة زخماً أكبر لسرعتها العالية']], 'From rest, recoil sets |p_shell| = |p_cannon|; by K = p²/(2m), the tiny shell receives nearly all kinetic energy.', 'الزخم الكلي صفر فيتساوى الزخمان مقداراً، ووفق \\(p^2/(2m)\\) تنال القذيفة الأخف نصيباً هائلاً من الطاقة الحركية.', ['Check momentum conservation first: p_shell = −p_cannon.', 'تذكر حفظ الزخم عند الانطلاق من السكون.', 'Use K = p² / (2m) to compare kinetic energies.']],
    ['medium', 'If a conservative force is solely pushing an object in the direction of its potential energy drop, what happens to kinetic energy?', 'إذا عملت قوة محافظة بمفردها على دفع جسم باتجاه انخفاض طاقة وضعه، فماذا يحدث لطاقته الحركية؟', 'Kinetic energy increases by the exact loss in potential energy', 'تزداد الطاقة الحركية بنفس مقدار النقص في طاقة الوضع', [['Kinetic energy decreases to keep total potential constant', 'تنخفض الطاقة الحركية'], ['Both kinetic and potential energy increase together', 'تزداد كل من طاقة الوضع والحركة معاً'], ['Total mechanical energy decreases smoothly', 'تتناقص الطاقة الميكانيكية الكلية']], 'Mechanical conservation ΔK + ΔU = 0 converts potential decrease directly into equal kinetic gain.', 'ينص حفظ الطاقة الميكانيكية على تحول النقص في طاقة الوضع مباشرة إلى زيادة مساوية في طاقة الحركة.', ['Apply ΔK + ΔU = 0.', 'طبق معادلة حفظ الطاقة الميكانيكية \\(\\Delta K + \\Delta U = 0\\).', 'Falling down a hill lowers U and raises K.']],
    ['medium', 'Why does a crane motor rated at fixed maximum power P lift heavier loads more slowly at constant speed?', 'لماذا يرفع محرك رافعة ذو قدرة قصوى ثابتة الأحمال الثقيلة بسرعة أبطأ عند السرعة الثابتة؟', 'Because P = Fv forces steady upward speed v = P/(mg) to vary inversely with load weight', 'لأن \\(P = Fv\\) يجعل السرعة تتناسب عكسياً مع الوزن عند ثبات القدرة', [['Because motor efficiency drops above 50 kg', 'لأن كفاءة المحرك تسقط فوق ٥٠ كجم'], ['Because gravity increases with payload mass', 'لأن تسارع الجاذبية يزداد بزيادة الكتلة'], ['Because mechanical work W = mgh vanishes at slow speeds', 'لأن الشغل ينعدم عند السرعات البطيئة']], 'At fixed output power P, lifting weight F = mg fixes constant lift speed v = P/mg.', 'بثبات القدرة المستمرة تنقسم على القوة (الوزن) فتقل السرعة الخطية كلما زاد الحمل.', ['Write P = F v = (mg) v.', 'اكتب قانون القدرة بدلالة القوة والسرعة.', 'Solve for v when P is fixed.']],
    ['medium', 'A ball drops onto a trampoline and bounces upward to its exact release height. Is momentum of the ball conserved throughout the bounce?', 'سقطت كرة على ترامبولين وارتدت إلى ارتفاع إطلاقها نفسه. هل زخم الكرة محفوظ طوال هذه العملية؟', 'No—external gravity and trampoline normal forces continuously change the ball’s momentum', 'لا—تغيّر قوة الجاذبية وقوة الترامبولين الخارجية زخم الكرة باستمرار', [['Yes—equal rebound height guarantees momentum conservation for the ball alone', 'نعم—العودة لنفس الارتفاع تثبت حفظ زخم الكرة وحدها'], ['Yes—only downward velocity stays constant', 'نعم—تثبت السرعة الهابطة فقط'], ['No—only during upward bounce, while conserved during free fall', 'لا—فقط عند الصعود دون السقوط']], 'Momentum of a single object changes whenever net external force acts; only total Earth+ball momentum is conserved.', 'يتغير زخم الكرة وحدها بفعل القوى الخارجية كالجاذبية ودفع السطح المرن؛ إذ لا يُحفظ الزخم إلا للنظام المغلق الكامل.', ['Check whether net external force on the ball alone is zero.', 'تحقق هل القوى الخارجية على الكرة تساوي صفراً.', 'Gravity pulls down while trampoline pushes up.']],
    ['medium', 'A block compresses a spring on a frictionless table and rebounds. At maximum compression, what happens to velocity, acceleration, and energy?', 'ضغط جسم نابضاً على طاولة ملساء. عند لحظة أقصى انضغاط، كيف تكون السرعة والتسارع والطاقة؟', 'Velocity is zero, acceleration and elastic PE are maximum', 'السرعة صفر بينما يبلغ التسارع وطاقة الوضع المرونية أقصاهما', [['Both velocity and acceleration are zero', 'تنعدم كل من السرعة والتسارع'], ['Velocity is maximum while acceleration is zero', 'السرعة قصوى والتسارع صفر'], ['Kinetic energy and elastic PE share energy 50/50', 'تتقاسم طاقة الحركة والوضع النصف بالنصف']], 'At turning point x = x_max, motion halts momentarily (v = 0) while spring force kx and elastic energy ½kx² reach their peaks.', 'عند أقصى انضغاط يتوقف الجسم لحظياً لتبلغ قوة النابض وتسارع الارتداد وطاقة الوضع أقصى قيمة.', ['At turning point the block reverses direction (v = 0).', 'عند نقطة الانقلاب تتوقف السرعة لحظياً.', 'Hooke restoring force F = −kx is strongest at maximum x.']],
    ['medium', 'How does the net work done on an object moving at constant speed around a rough circular track compare to the work done by friction?', 'يتحرك جسم بسرعة ثابتة في مسار دائري خشن. كيف يُقارن الشغل الصافي على الجسم بشغل الاحتكاك؟', 'Net work is zero, while engine thrust supplies positive work canceling negative friction work', 'الشغل الصافي صفر، بينما تبذل قوة الدفع شغلاً موجباً يساوي شغل الاحتكاك السالب', [['Net work equals friction work because centripetal force adds positive work', 'الشغل الصافي يساوي شغل الاحتكاك'], ['Friction does zero work on circular paths', 'شغل الاحتكاك في المسار الدائري صفر'], ['Net work equals kinetic energy', 'الشغل الصافي يساوي الطاقة الحركية']], 'Constant speed gives ΔK = 0, so W_net = 0; driving force supplies +f_k d to offset −f_k d from friction.', 'ثبات السرعة يعني انعدام التغير في الطاقة الحركية (الشغل الصافي صفر) بتعادل الشغل الدافع الموجب مع شغل الاحتكاك السالب.', ['Apply Work-Energy Theorem W_net = ΔK.', 'استخدم نظرية الشغل والطاقة عندما تثبت السرعة.', 'Constant speed means ΔK = 0.']],
    ['medium', 'Two identical blocks slide off tables onto a rough floor with speeds v and 2v. Compare their sliding stopping distances.', 'ينزلق قالبا خشب متطابقان على أرضية خشنة بسرعتين v و2v حتى يتوقفا. قارن مسافتي توقفهما.', 'The faster block slides 4 times farther', 'ينزلق الأسرع مسافة أطول ٤ مرات', [['The faster block slides twice as far', 'ينزلق مسافة أطول مرتين'], ['Both stop in identical distances because friction is equal', 'يتوقفان بالمسافة نفسها'], ['The faster block slides 8 times farther', 'ينزلق ٨ مرات أبعد']], 'Friction removes initial kinetic energy via f_k d = ½mv², so stopping distance scales as v².', 'يتحول كامل الطاقة الحركية لشغل احتكاك؛ لذا تتناسب مسافة التوقف مع مربع السرعة.', ['Equate f_k d = ½ m v².', 'ساوِ شغل الاحتكاك بالطاقة الحركية الابتدائية.', 'Check v² scaling: 2² = 4.']],
    ['medium', 'During a 2D collision between two air-hockey pucks with no external horizontal forces, which component(s) of total momentum stay conserved?', 'خلال تصادم ثنائي الأبعاد لقرصين على طاولة هوائية ملساء دون قوى خارجية أفقية، أي مركبات للزخم تبقى محفوظة؟', 'Both x-component and y-component independently conserve total momentum', 'تُحفظ المركبة السينية والمركبة الصادية كل على حدة', [['Only total scalar speed magnitude stays constant', 'مقدار السرعة فقط يظل ثابتاً'], ['Only the x-component along initial motion is conserved', 'المركبة السينية وحدها محفوظة'], ['Neither component conserves unless masses are equal', 'لا يُحفظ أي منهما إلا بتساوي الكتلتين']], 'Vector conservation ∑p_before = ∑p_after requires independent equality along every orthogonal axis.', 'حفظ متجه الزخم في المستوي يعني تساوي مجموع المركبات السينية قبل التصادم وبعده وكذلك الصادية.', ['Momentum is a vector quantity.', 'الزخم كمية متجهة تتفكك لمحاور مستقلة.', 'Apply ∑F_x = 0 and ∑F_y = 0.']],
    ['medium', 'If you double the mechanical advantage of a frictionless ramp by doubling its length for fixed height H, what happens to the work needed to push a crate up?', 'إذا ضاعفت الفائدة الميكانيكية لمنحدر أملس بمضاعفة طوله مع ثبات الارتفاع الرأسي، فكيف يتغير الشغل اللازم لرفع الصندوق؟', 'Work stays identical (mgh), while required pushing force halves', 'يبقى الشغل المبذول ثابتاً (mgh) بينما تنخفض القوة اللازمة للنصف', [['Work doubles because distance doubles', 'يتضاعف الشغل لمضاعفة المسافة'], ['Work halves because force halves', 'ينخفض الشغل للنصف لنقص القوة'], ['Work quadruples to overcome ramp inclination', 'يتضاعف الشغل ٤ مرات']], 'Simple machines trade smaller force over longer distance while conserving ideal mechanical work mgh.', 'الآلات البسيطة تقلل القوة اللازمة على حساب زيادة المسافة، ويبقى الشغل الكلي المنجز ضد الجاذبية ثابتاً.', ['Compare F_push = mg sin θ with distance L = H / sin θ.', 'اضرب قوة الدفع في طول المنحدر.', 'sin θ cancels out in F · L.']],
    ['medium', 'Why does a bullet fired horizontally into a suspended wooden block swing the block lower than an elastic steel-ball bounce from the same block?', 'لماذا يرتفع بندول خشبي مسافة أقل عند انغراس رصاصة فيه مقارنة بارتداد كرة فولاذية بنفس الكتلة والسرعة تصطدم به مرناً؟', 'Rebounding imparts nearly twice the impulse to the block as sticking', 'لأن الارتداد للخلف يمنح الكتلة دفعاً مضاعفاً مقارنة بالتصادم الالتحامي', [['The bullet loses momentum to air drag inside the barrel', 'الرصاصة تفقد زخمها في الهواء'], ['Sticking produces larger momentum transfer than bouncing', 'الالتحام ينقل زخماً أكبر من الارتداد'], ['Kinetic energy is conserved only when the bullet embeds', 'الطاقة الحركية تُحفظ عند الانغراس فقط']], 'A bouncing ball changes momentum by up to 2mv, transferring far more impulse to the pendulum than stopping at v_f.', 'الارتداد بعكس الاتجاه يضاعف التغير في الزخم المنقول للبندول مقارنة بتوقف المقذوف داخله.', ['Compare Δp_ball when stopping vs reversing direction.', 'قارن تغير الزخم للكرة الملتصقة مقابل المرتدة.', 'Larger Δp transferred to block means higher swing.']],
    ['medium', 'What does the slope of a potential energy vs. position graph (\\(U(x)\\)) represent physically?', 'ماذا يمثل ميل منحنى طاقة الوضع مع الموقع (\\(U(x)\\)) فيزيائياً؟', 'The negative of the conservative force (−dU/dx)', 'سالب القوة المحافظة المؤثرة في الجسم', [['Instantaneous kinetic energy', 'الطاقة الحركية اللحظية'], ['Mechanical power delivered', 'القدرة الميكانيكية'], ['Total linear momentum', 'الزخم الخطي الكلي']], 'Conservative force pushes objects toward lower potential energy: F_x = −dU/dx.', 'تتجه القوة المحافظة دوماً نحو تناقص طاقة الوضع، ويساوي مقدارها سالب ميل المنحنى.', ['Check units: J/m = Newtons.', 'تحقق من الوحدات: جول على متر يساوي نيوتن.', 'Steeper hill pushes harder downhill.']],
    ['medium', 'A satellite moves in an elliptical orbit around Earth. Which pair of quantities remains strictly conserved at both perigee and apogee?', 'يدور قمر صناعي في مدار إهليلجي حول الأرض. أي زوج من الكميات يبقى محفوظاً تماماً عند الحضيض والأوج؟', 'Total mechanical energy (K + U) and angular momentum L', 'الطاقة الميكانيكية الكلية والزخم الزاوي', [['Kinetic energy K and linear speed v', 'الطاقة الحركية ومقدار السرعة'], ['Gravitational potential energy U alone', 'طاقة الوضع الجاذبية وحدها'], ['Linear momentum vector p', 'متجه الزخم الخطي']], 'Gravity is central (zero torque, conserving L) and conservative (zero non-conservative work, conserving K + U).', 'الجاذبية قوة مركزية محافظة؛ فلا تصنع عزماً فتُحفظ الزخم الزاوي ولا تبدد طاقة فتُحفظ الطاقة الميكانيكية الكلية.', ['Gravity points radially along r (r × F = 0).', 'اتجاه الجاذبية يوازي نصف القطر فينعدم عزمها.', 'Both K and U trade off while K + U stays constant.']],
    ['medium', 'When two objects of unequal mass collide elastically in 1D, how does the magnitude of relative velocity after impact compare to before impact?', 'عند تصادم جسمين مختلفي الكتلة تصادماً مرناً في بُعد واحد، كيف تُقارن السرعة النسبية بعد التصادم بما قبله؟', 'Equal magnitude, reversed direction (v_1f − v_2f = −(v_1i − v_2i))', 'متساوية في المقدار ومعكوسة في الاتجاه', [['Halved if the target is twice as heavy', 'تنخفض للنصف إذا كان الهدف أثقل مرتين'], ['Zero because both exit together', 'تساوي صفراً لأن الجسمين يلتحمان'], ['Doubled to conserve potential energy', 'تتضاعف لحفظ طاقة الوضع']], 'Combining momentum and kinetic energy conservation proves approach speed equals separation speed in every elastic collision.', 'يبرهن حل معادلتي حفظ الزخم والطاقة أن سرعة الاقتراب قبل التصادم المرن تساوي سرعة الابتعاد بعده تماماً.', ['Recall relative velocity rule for 1D elastic collisions.', 'تذكر قاعدة السرعة النسبية في التصادم المرن.', 'Approach speed = separation speed.']],
    ['hard', 'An astronaut floating stationary outside a capsule pushes a heavy toolbox away. Where does the center of mass of the astronaut + toolbox system move?', 'رائد فضاء ساكن في الفضاء يدفع صندوق أدوات ثقيلاً بعيداً عنه. كيف يتحرك مركز كتلة النظام (الرائد + الصندوق)؟', 'It remains completely stationary at its original position', 'يبقى ساكناً تماماً في موضعه الأصلي دون حركة', [['It drifts slowly in the direction of the lighter astronaut', 'يتحرك نحو الرائد الأخف'], ['It moves toward the heavier toolbox', 'يتحرك نحو الصندوق الأثقل'], ['It accelerates indefinitely due to zero air drag', 'يتسارع باستمرار لانعدام مقاومة الهواء']], 'Internal push forces sum to zero externally; with zero initial velocity and zero net external force, the system CM stays fixed.', 'القوة داخلية بين الرائد والصندوق؛ ومع انعدام القوى الخارجية والسرعة الابتدائية يثبت مركز الكتلة في مكانه.', ['Total external force on {astronaut + toolbox} = 0.', 'المحصلة الخارجية على النظام الكلي صفر.', 'Initial v_cm = 0 implies v_cm remains 0.']],
    ['hard', 'A fireworks rocket explodes mid-air along a parabolic arc into multiple fragments. Neglecting air drag, what path does the center of mass of all fragments follow afterward?', 'ينفجر صاروخ ألعاب نارية في الهواء أثناء سيره على قوس مكافئ إلى عدة شظايا. ما المسار الذي يتبعه مركز كتلة الشظايا جميعها؟', 'The exact same parabolic curve as if no explosion had occurred', 'المسار المكافئ نفسه تماماً كما لو لم يحدث أي انفجار', [['Straight vertical free fall straight down from the burst point', 'سقوط رأسي مستقيم من نقطة الانفجار'], ['A wider parabola with halved horizontal range', 'قطع مكافئ بنصف المدى'], ['Each fragment moves radially while the CM halts mid-air', 'يتوقف مركز الكتلة معلقاً في الهواء']], 'Internal chemical explosion forces cancel identically inside the system, leaving gravity as the sole external force guiding the CM.', 'الانفجار قوة داخلية لا تغير حركة مركز الكتلة الذي يستمر خاضعاً للجاذبية الخارجية وحدها.', ['Explosion forces are internal action-reaction pairs.', 'قوى الانفجار داخلية متبادلة بين الشظايا.', 'Only external gravity accelerates the center of mass.']],
    ['hard', 'Object A (mass m) moving at speed v collides and sticks to identical stationary Object B (mass m). What fraction of initial kinetic energy is converted to heat?', 'كتلة m بسرعة v تصطدم بكتلة ساكنة مطابقة لها وتلتحمان. ما نسبة الطاقة الحركية الابتدائية التي تتحول إلى حرارة؟', '50% (one-half of initial kinetic energy)', '٥٠٪ (نصف الطاقة الحركية الابتدائية)', [['0% (elastic conservation)', '٠٪ (تُحفظ الطاقة كاملة)'], ['25% (one-fourth lost)', '٢٥٪ (الربع فقط)'], ['75% (three-fourths lost)', '٧٥٪ (ثلاثة أرباع الطاقة)']], 'Final speed halves to v/2 across combined mass 2m: K_f = ½(2m)(v/2)² = ¼mv² = ½ K_i, losing 50% to heat.', 'تنخفض السرعة للنصف مع تضاعف الكتلة؛ فتصبح الطاقة الحركية النهائية نصف الابتدائية ويفقد النصف الآخر.', ['Find v_f = v/2 by momentum conservation.', 'أوجد السرعة المشتركة من حفظ الزخم.', 'Compare ½(2m)(v/2)² with ½mv².']],
    ['hard', 'When a superball bounces off a concrete floor and reaches 81% of its drop height, what fraction of its initial speed does it retain right after rebound?', 'سقطت كرة مطاطية على أرضية خرسانية وارتدت إلى ٨١٪ من ارتفاع إسقاطها الأصلي. ما نسبة سرعتها بعد الارتداد إلى سرعتها قبله؟', '0.90 (90% of impact speed)', '٠٫٩٠ (٩٠٪ من سرعة الاصطدام)', [['0.81 (81% of impact speed)', '٠٫٨١ (٨١٪ من السرعة)'], ['0.65 (65% of impact speed)', '٠٫٦٥ (٦٥٪ من السرعة)'], ['0.45 (45% of impact speed)', '٠٫٤٥ (٤٥٪ من السرعة)']], 'Since bounce height scales with speed squared (h = v²/2g), velocity retention equals √0.81 = 0.90.', 'يتناسب الارتفاع مع مربع السرعة؛ لذا تساوي نسبة السرعة الجذر التربيعي لنسبة الارتفاع \\(\\sqrt{0.81} = 0.90\\).', ['Use h_rebound / h_drop = (v_rebound / v_drop)².', 'نسبة الارتفاعين تساوي مربع نسبة السرعتين.', 'Take square root of 0.81.']],
    ['hard', 'A compressed spring is clamped to half its length and dissolved completely in acid inside an insulated beaker. Where does the stored elastic potential energy go?', 'نابض معدني مضغوط مُثبت بالانضغاط أُذيب بالكامل في حمض داخل كأس معزولة. أين تذهب طاقة الوضع المرونية المختزنة فيه؟', 'It raises the thermal energy (temperature) of the acid solution slightly more than an uncompressed spring', 'ترفع الطاقة الحرارية للمحلول الحمضي بمقدار أكبر قليلاً مقارنة بنابض غير مضغوط', [['It vanishes entirely because the spring coils disappear', 'تختفي تماماً بتلاشي لفات النابض'], ['It converts purely into gravitational potential of the beaker', 'تتحول إلى طاقة وضع جاذبية'], ['It radiates away instantly as visible laser light', 'تنبعث فوراً كشعاع ليزر مرئي']], 'By total energy conservation, strained atomic bonds release extra chemical/thermal energy as they dissolve into solution.', 'بموجب قانون حفظ الطاقة الكلي تتحرر الطاقة الميكانيكية المختزنة في الروابط المجهدة كطاقة حرارية إضافية ترفع حرارة المحلول.', ['Energy cannot be destroyed when solid bonds break.', 'الطاقة لا تفنى عند ذوبان المعدن.', 'Think of microscopic atomic potential energy entering thermal motion.']],
    ['hard', 'Two pucks slide toward the origin at right angles with momenta p₁ = 3p₀ east and p₂ = 4p₀ north and stick together. How does total final kinetic energy compare to individual energies?', 'قرصان ينزلقان نحو الأصل بزاوية قائمة بزخمين 3p₀ شرقاً و4p₀ شمالاً ويلتحمان. ما مقدار الزخم المحصل بعد الالتحام؟', '5 p₀ directed northeast', '5 p₀ باتجاه شمال شرق', [['7 p₀ along the bisector', '7 p₀ على المنصف'], ['1 p₀ eastward', '1 p₀ شرقاً'], ['12 p₀ northeast', '12 p₀ شمال شرق']], 'Orthogonal momenta obey vector addition: √((3p₀)² + (4p₀)²) = 5 p₀.', 'يتجمع المتجهان المتعامدان بفيثاغورس لتصبح المحصلة \\(5 p_0\\).', ['Add perpendicular momentum vectors via Pythagoras.', 'اجمع متجهي الزخم المتعامدين بنظرية فيثاغورس.', 'Recall the 3-4-5 right triangle.']],
    ['hard', 'Why does a car use significantly more fuel accelerating from 20 m/s to 30 m/s than accelerating from 0 m/s to 10 m/s over the same short time?', 'لماذا تستهلك السيارة وقوداً أكبر بكثير للتسارع من ٢٠ إلى ٣٠ م/ث مقارنة بالتسارع من صفر إلى ١٠ م/ث خلال المدة نفسها؟', 'ΔK scales with v_f² − v_i², requiring 5 times more energy gain (500 vs 100 J/kg)', 'لأن التغير في الطاقة الحركية يتبع فرق المربعين، فيتطلب ٥ أضعاف الطاقة (٥٠٠ مقابل ١٠٠ جول/كجم)', [['Force needed is five times larger for equal Δv', 'لأن القوة المطلوبة أكبر ٥ مرات لنفس تغير السرعة'], ['Mass increases relativistically above 20 m/s', 'لأن الكتلة تزداد نسبياً فوق ٢٠ م/ث'], ['Acceleration from 20 to 30 doubles friction coefficient', 'لأن الاحتكاك يتضاعف بعد ٢٠ م/ث']], 'Equal Δv = 10 m/s requires identical impulse, yet ΔK = ½m(30² − 20²) = 250m J far exceeds ½m(10² − 0²) = 50m J.', 'رغم تساوي التغير في السرعة والدفع، فإن فرق مربعي السرعتين بين ٢٠ و٣٠ يبلغ خمسة أمثال مثيله بين صفر و١٠.', ['Compare (30² − 20²) with (10² − 0²).', 'قارن فرق المربعين (٩٠٠ − ٤٠٠) مع (١٠٠ − ٠).', 'Work = ΔK, not Δv!']],
    ['hard', 'In a ballistic pendulum experiment, why is mechanical energy NOT conserved during the initial bullet-block collision, yet IS conserved during the upward swing?', 'في تجربة البندول القذفي، لماذا لا تُحفظ الطاقة الميكانيكية لحظة التصادم لكنها تُحفظ أثناء ارتفاع البندول للأعلى؟', 'Non-conservative impact deformation dissipates heat during capture, while only conservative gravity acts during the smooth swing', 'لأن تشوه التصادم يبدد جزءاً من الطاقة كحرارة أثناء الالتحام، بينما تعمل الجاذبية المحافظة وحدها أثناء التأرجح', [['Gravity switches off during collision and turns back on during swing', 'تتوقف الجاذبية لحظة التصادم ثم تعود في التأرجح'], ['Momentum is only conserved during the swing phase', 'يُحفظ الزخم أثناء التأرجح فقط'], ['Air drag acts solely during bullet penetration', 'تعمل مقاومة الهواء أثناء الاختراق فقط']], 'Inelastic embedding converts KE into thermal/sound energy; afterward only gravity and perpendicular cord tension act.', 'الالتحام غير مرن فيحول طاقة لحرارة، أما التأرجح بعدها فيخضع للجاذبية المحافظة وقوة الشد المتعامدة عديمة الشغل.', ['Separate phase 1 (inelastic embedding) from phase 2 (gravity swing).', 'افصل بين مرحلة الاختراق غير المرنة ومرحلة التأرجح الحر.', 'Cord tension is always perpendicular to arc displacement.']],
    ['hard', 'If two particles carry identical kinetic energies, how does the ratio of their linear momenta depend on their masses?', 'إذا امتلك جسيمان الطاقة الحركية نفسها، فكيف تعتمد نسبة زخميهما الخطيين على كتلتيهما؟', 'Directly proportional to the square root of mass ratio (p₁/p₂ = √(m₁/m₂))', 'طردياً مع الجذر التربيعي لنسبة الكتلتين', [['Inversely proportional to mass ratio (m₂/m₁)', 'عكسياً مع نسبة الكتلتين'], ['Directly proportional to mass ratio (m₁/m₂)', 'طردياً مع نسبة الكتلتين'], ['Inversely proportional to square root of mass ratio', 'عكسياً مع جذر نسبة الكتلتين']], 'From p = √(2mK), constant K yields p₁/p₂ = √(m₁/m₂).', 'من العلاقة \\(p = \\sqrt{2mK}\\) بثبات الطاقة الحركية تتناسب النسبة طردياً مع \\(\\sqrt{m_1/m_2}\\).', ['Write p = sqrt(2mK).', 'اكتب الزخم بدلالة الكتلة والطاقة الحركية.', 'Take ratio p₁ / p₂ at constant K.']],
    ['hard', 'A conveyor belt lifts grain steadily upward at constant speed v. What does the belt motor’s work primarily turn into?', 'يرفع سير ناقل حبوباً للأعلى بسرعة ثابتة. فيمَ يتحول شغل محرك السير بالدرجة الأولى؟', 'Increasing gravitational potential energy of the grain', 'زيادة طاقة الوضع الجاذبية للحبوب المرفوعة', [['Continuously increasing grain kinetic energy', 'زيادة مستمرة في الطاقة الحركية'], ['Compressing spring potential energy along rollers', 'اختزان طاقة مرونية في البكرات'], ['Creating upward momentum without changing position', 'توليد زخم صاعد دون تغيير الموقع']], 'Because speed v stays constant, kinetic energy per kilogram stays constant while continuous vertical lifting raises U_g = mgh.', 'ثبات السرعة يعني ثبات الطاقة الحركية، بينما يُرفع الحجم الكلي باستمرار فتزداد طاقة الوضع الجاذبية.', ['Check ΔK when speed is constant.', 'تحقق من تغير الطاقة الحركية عند ثبات السرعة.', 'Height h rises continuously.']],
    ['hard', 'During uniform circular motion on a horizontal air table, which conserved quantities stay invariant at every instant?', 'أثناء حركة قرص دائري منتظم على طاولة هوائية أفقية، أي مجموعة كميات تبقى محفوظة ثابتة في كل لحظة؟', 'Kinetic energy, speed, and angular momentum magnitude', 'الطاقة الحركية ومقدار السرعة ومقدار الزخم الزاوي', [['Linear velocity vector and linear momentum vector', 'متجه السرعة ومتجه الزخم الخطي'], ['Acceleration vector direction and force direction', 'اتجاه متجه التسارع واتجاه القوة'], ['Potential energy and tangential acceleration', 'طاقة الوضع والتسارع المماسي']], 'Speed and radius stay fixed, keeping K = ½mv² and L = mvr invariant while vectors v, p, and F continuously rotate.', 'تبقى السرعة ونصف القطر ثابتين فتنحفظ الطاقة الحركية ومقدار الزخم الزاوي، بينما يدور اتجاه السرعة والزخم والقوة باستمرار.', ['Separate invariant scalar magnitudes from rotating vector directions.', 'افصل بين المقادير القياسية الثابتة والمتجهات الدوارة.', 'Central force exerts zero torque.']],
    ['hard', 'If net external work done on a rigid body is positive, what MUST increase?', 'إذا كان الشغل الصافي المبذول على جسم جاسئ موجباً، فما الكمية التي يَجِب أن تزداد حتماً؟', 'Total kinetic energy (translational + rotational)', 'إجمالي الطاقة الحركية (الانتقالية والدورانية)', [['Gravitational potential energy', 'طاقة الوضع الجاذبية'], ['Mass of the rigid body', 'كتلة الجسم الجاسئ'], ['Static friction coefficient', 'معامل الاحتكاك السكوني']], 'By the Work-Energy Theorem, W_net = ΔK holds universally for net work summed over all forces.', 'تنص نظرية الشغل والطاقة أن الشغل الكلي الموجب يرفع الطاقة الحركية الكلية دائماً.', ['Apply W_net = ΔK.', 'طبق نظرية الشغل والطاقة الحركية.', 'Note W_net includes gravity if gravity acts!']],
    ['hard', 'A skydiver deploys a parachute and slows sharply before reaching lower terminal speed. During this rapid braking interval, which work term is largest in magnitude?', 'يفتح مظلي مظلته فيتباطأ بقوة قبل أن يثبت على سرعة حدية منخفضة. خلال لحظة التباطؤ الشديد هذه، أي شغل يكون مقداره أكبر؟', 'Negative work done by aerodynamic parachute drag', 'الشغل السالب لمقاومة الهواء على المظلة', [['Positive work done by downward gravity', 'الشغل الموجب للجاذبية الأرضية'], ['Positive work done by upward buoyant air', 'الشغل الموجب لطفو الهواء'], ['Zero net work because mechanical energy conserves', 'الشغل الصافي صفر لحفظ الطاقة']], 'Kinetic energy drops rapidly (ΔK < 0), meaning upward drag (negative work) exceeds downward gravity (positive work).', 'تناقص الطاقة الحركية يعني أن الشغل السالب لمقاومة الهواء يفوق الشغل الموجب للجاذبية خلال فترة التباطؤ.', ['Check sign of ΔK while skydiver slows down.', 'حدد إشارة التغير في الطاقة الحركية أثناء التباطؤ.', 'W_drag + W_grav = ΔK < 0.']],
  ];

  ch3Concepts.forEach(([diff, qEn, qAr, ansEn, ansAr, dist, solEn, solAr, [h0, h1, h2]], ci) => {
    const hintsAr = [h1, 'ميّز بين الشغل والقدرة والزخم والطاقة الحركية بدقة.', 'تحقق من إشارة الشغل وحفظ الزخم قبل الاختيار.'];
    const hintsEn = [h0, h2, 'Check whether energy or momentum conservation governs the interaction.'];
    let fig = {};
    if (ci % 4 === 0) {
      fig = H.figVenn(
        `EST Conservation Laws Partition #${ci + 1}`,
        `تصنيف قوانين الحفظ (${ci + 1})`,
        'Conserves Momentum', 'يحفظ الزخم', 'Conserves KE', 'يحفظ الطاقة الحركية', 3, 0, 3, 1
      );
    }
    push({ difficulty: diff, qEn, qAr, ansEn, ansAr, dist, solEn, solAr, hintsEn, hintsAr, sympy_cert: null, ...fig }, 'erg-concept');
  });

  return finalizeChapter('e2p', EST2_DOMAINS, 'est2phys-energy-momentum', out);
}

function buildEst2Ch4() {
  const out = [];
  const push = (spec, sub) => out.push({ sub, spec });

  const benches = [
    ['an acoustic resonance bench', 'منضدة رنين صوتي', 'inside an anechoic studio', 'داخل غرفة عزل صوتي'],
    ['a laser optical rail', 'سكة بصرية ليزرية', 'on a vibration-isolated table', 'على طاولة معزولة الاهتزاز'],
    ['a standing-wave string rig', 'جهاز أوتار الموجات الموقوفة', 'during an acoustics calibration', 'أثناء معايرة صوتية'],
    ['a thin-lens collimation track', 'مسار عدسات متوازية', 'in an optics engineering lab', 'في مختبر الهندسة البصرية'],
    ['a harmonic oscillator spring bed', 'سرير اهتزاز توافقي بنابض', 'under controlled laser timing', 'تحت قياس ليزري دقيق'],
    ['an ultrasonic transducer bay', 'منصة محول فوق صوتي', 'across a calibrated air column', 'عبر عمود هواء معاير'],
    ['a spherical mirror bench', 'منضدة مرايا كروية', 'during ray-tracing verification', 'خلال فحص تتبع الأشعة'],
    ['a fiber-optic refraction prism', 'منشور انكسار للألياف البصرية', 'at a photonics test station', 'في محطة اختبار ضوئيات'],
  ];

  // F1 (Easy, 8): Wave equation v = lambda * f
  for (let k = 0; k < 8; k++) {
    const f = 150 + k * 50;
    const lam = roundNice(0.4 + (k % 4) * 0.2, 2);
    const v = roundNice(f * lam);
    const [bE, bA, cE, cA] = benches[k];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E4F1-${k}`, 'Wave Speed Telemetry Table', 'جدول قياس سرعة الموجة', ['Frequency (Hz)', 'Wavelength (m)', 'Speed (m/s)'], ['التردد', 'الطول الموجي', 'السرعة'], [[String(f), String(lam), '?']], [[String(f), String(lam), '؟']])
      : H.figSinusoid(`Transverse Wave Snapshot (f=${f} Hz)`, `موجة جيبية بتردد ${f} هرتز`, 1.5 + (k % 3) * 0.5, roundNice(1000 / f, 2));
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](bE, cE)} a harmonic wave oscillates at frequency \\(${f}\\text{ Hz}\\) with measured wavelength \\(${lam}\\text{ m}\\). ${EST2_ASKS[k]('the wave propagation speed', '\\(\\text{m/s}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](bA, cA)} تهتز موجة بتردد \\(${f}\\text{ Hz}\\) وطول موجي مقاس \\(${lam}\\text{ m}\\). ${EST2_ASKS_AR[k]('سرعة انتشار الموجة', '\\(\\text{m/s}\\)')}`,
      val: v,
      alts: makeUniqueAlts(v, [roundNice(f / lam, 1), roundNice(lam / f, 4), v + 40, v - 30]),
      solEn: `Apply the fundamental wave equation \\(v = \\lambda f = (${lam})(${f}) = ${v}\\text{ m/s}\\).`,
      solAr: `بتطبيق قانون سرعة الموجة \\(v = \\lambda f = (${lam})(${f}) = ${v}\\text{ m/s}\\).`,
      hintsEn: ['Recall v = λ f.', 'Multiply wavelength in meters by frequency in Hz.', 'Verify m · s⁻¹ = m/s.'],
      hintsAr: ['استخدم علاقة الموجة \\(v = \\lambda f\\).', 'اضرب الطول الموجي بالمتر في التردد بالهرتز.', 'تحقق من وحدة متر لكل ثانية.'],
      sympy_cert: makeDecCert(`sp.Rational(${Math.round(lam * 100)},100) * (${f})`, v),
      ...fig,
    }, 'wav-speed');
  }

  // F2 (Easy, 8): Frequency from Period f = 1/T (ms -> Hz)
  for (let k = 0; k < 8; k++) {
    const tMs = [2, 2.5, 4, 5, 8, 10, 12.5, 20][k];
    const f = roundNice(1000 / tMs);
    const [bE, bA, cE, cA] = benches[(k + 1) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E4F2-${k}`, 'Oscilloscope Period Table', 'جدول الزمن الدوري بالملي ثانية', ['Period T (ms)', 'Amplitude (mm)', 'Freq (Hz)'], ['الزمن الدوري', 'السعة مم', 'التردد'], [[String(tMs), '4.0', '?']], [[String(tMs), '4.0', '؟']])
      : H.figSinusoid(`Oscilloscope Periodic Trace (T=${tMs} ms)`, `أثر راسم الذبذبات (${tMs} ملي ثانية)`, 2.0, tMs);
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](bE, cE)} an acoustic transducer exhibits a steady oscillation period of \\(${tMs}\\text{ ms}\\). ${EST2_ASKS[k]('its oscillation frequency', '\\(\\text{Hz}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](bA, cA)} يُظهر محول صوتي زمناً دورياً ثابتاً قدره \\(${tMs}\\text{ ms}\\). ${EST2_ASKS_AR[k]('تردد الاهتزاز', '\\(\\text{Hz}\\)')}`,
      val: f,
      alts: makeUniqueAlts(f, [tMs, roundNice(1 / tMs, 3), f * 2, f + 50]),
      solEn: `Convert \\(${tMs}\\text{ ms} = ${roundNice(tMs / 1000, 5)}\\text{ s}\\), yielding frequency \\(f = \\frac{1}{T} = \\frac{1000}{${tMs}} = ${f}\\text{ Hz}\\).`,
      solAr: `نحوّل الملي ثانية إلى ثانية بالقسمة على ١٠٠٠ ثم نقلب الزمن: \\(f = \\frac{1000}{${tMs}} = ${f}\\text{ Hz}\\).`,
      hintsEn: ['Convert milliseconds to seconds (divide by 1000).', 'Use f = 1 / T.', 'Note 1 ms period corresponds to 1000 Hz.'],
      hintsAr: ['حوّل الملي ثانية إلى ثانية بالقسمة على ألف.', 'احسب التردد كمقلوب الزمن الدوري.', 'تأكد من أن الملي ثانية يعطي مئات أو عشرات الهرتز.'],
      sympy_cert: makeDecCert(`1000 / sp.Rational(${Math.round(tMs * 10)},10)`, f),
      ...fig,
    }, 'wav-freq');
  }

  // F3 (Easy, 8): Open-open pipe fundamental f1 = v / (2L)
  for (let k = 0; k < 8; k++) {
    const v = 340;
    const L = [0.5, 0.85, 1.0, 1.7, 2.0, 2.5, 0.425, 0.25][k];
    const f1 = roundNice(v / (2 * L));
    const [bE, bA, cE, cA] = benches[(k + 2) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E4F3-${k}`, 'Open Resonance Pipe Table', 'جدول رنين الأنبوب المفتوح', ['Pipe Type', 'Length (m)', 'Sound v (m/s)'], ['النوع', 'الطول', 'سرعة الصوت'], [['Open-Open', String(L), '340']], [['مفتوح الطرفين', String(L), '340']])
      : (k === 2 || k === 5)
        ? H.figBars(`Open Pipe Fundamental Parameters (L=${L}m)`, `معطيات الأنبوب المفتوح (${L} م)`, ['Sound v/10', 'Length L (m)'], ['السرعة/١٠', 'الطول'], [34, L])
        : {};
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](bE, cE)} an open-open acoustic tube of length \\(${L}\\text{ m}\\) resonates in air where sound speed is \\(340\\text{ m/s}\\). ${EST2_ASKS[k]('the fundamental resonance frequency', '\\(\\text{Hz}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](bA, cA)} أنبوب هوائي مفتوح الطرفين طوله \\(${L}\\text{ m}\\) يحدث فيه رنين بالهواء (سرعة الصوت \\(340\\text{ m/s}\\)). ${EST2_ASKS_AR[k]('التردد الرنيني الأساسي', '\\(\\text{Hz}\\)')}`,
      val: f1,
      alts: makeUniqueAlts(f1, [roundNice(v / (4 * L), 1), roundNice(v / L, 1), f1 + 40, f1 - 30]),
      solEn: `Open-open fundamental wavelength equals \\(\\lambda_1 = 2L = ${2 * L}\\text{ m}\\), giving \\(f_1 = \\frac{340}{${2 * L}} = ${f1}\\text{ Hz}\\).`,
      solAr: `في الأنبوب المفتوح \\(\\lambda_1 = 2L = ${2 * L}\\text{ m}\\)، إذن التردد الأساسي \\(340 / ${2 * L} = ${f1}\\text{ Hz}\\).`,
      hintsEn: ['An open-open tube holds half a wavelength at its fundamental.', 'Use f₁ = v / (2L).', 'Evaluate 340 / (2 * L).'],
      hintsAr: ['يستوعب الأنبوب المفتوح نصف طول موجي في رنينه الأول.', 'استخدم \\(f_1 = v/(2L)\\).', 'اقسم ٣٤٠ على ضعف الطول.'],
      sympy_cert: makeDecCert(`340 / (2 * sp.Rational(${Math.round(L * 1000)},1000))`, f1),
      ...fig,
    }, 'wav-open');
  }

  // F4 (Easy, 8): Beat frequency f_beat = |f1 - f2| or unknown frequency from beats
  for (let k = 0; k < 8; k++) {
    const f1 = 250 + k * 25;
    const f2 = f1 + 3 + (k % 5);
    const fb = f2 - f1;
    const [bE, bA, cE, cA] = benches[(k + 3) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E4F4-${k}`, 'Acoustic Beat Tuning Table', 'جدول تردد الضربات الصوتية', ['Fork 1 (Hz)', 'Fork 2 (Hz)', 'Beat Freq'], ['الشوكة الأولى', 'الشوكة الثانية', 'الضربات'], [[String(f1), String(f2), '?']], [[String(f1), String(f2), '؟']])
      : (k === 1 || k === 3 || k === 6)
        ? H.figBars(`Dual Oscillator Frequency Pair (${f1} & ${f2} Hz)`, `ترددا المذبذبين (${f1}، ${f2} Hz)`, ['Source A (Hz)', 'Source B (Hz)'], ['المصدر الأول', 'الثاني'], [f1, f2])
        : {};
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](bE, cE)} two acoustic emitters sound simultaneously at \\(${f1}\\text{ Hz}\\) and \\(${f2}\\text{ Hz}\\). ${EST2_ASKS[k]('the resulting beat frequency heard', '\\(\\text{Hz}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](bA, cA)} يصدر مصدران صوتيان معاً ترددين قدرهما \\(${f1}\\text{ Hz}\\) و\\(${f2}\\text{ Hz}\\). ${EST2_ASKS_AR[k]('تردد الضربات المسموع', '\\(\\text{Hz}\\)')}`,
      val: fb,
      alts: makeUniqueAlts(fb, [f1 + f2, fb + 2, fb * 2, Math.max(1, fb - 2)]),
      solEn: `Beat frequency equals absolute frequency difference: \\(f_{\\text{beat}} = |${f2} - ${f1}| = ${fb}\\text{ Hz}\\).`,
      solAr: `تردد الضربات يساوي القيمة المطلقة للفرق بين الترددين: \\(|${f2} - ${f1}| = ${fb}\\text{ Hz}\\).`,
      hintsEn: ['Apply f_beat = |f₂ − f₁|.', 'Subtract the two nearby frequencies.', 'Never add the frequencies for beats.'],
      hintsAr: ['تردد الضربات هو الفرق المطلق بين الترددين.', 'اطرح الترددين المتقاربين.', 'لا تجمع الترددين أبداً.'],
      sympy_cert: H.makeSympyIntCert(`abs((${f2}) - (${f1}))`, fb),
      ...fig,
    }, 'wav-beat');
  }

  // F5 (Easy, 8): Light speed and wavelength inside refractive medium v = c/n or lambda_n = lambda_0 / n
  for (let k = 0; k < 8; k++) {
    const lam0 = [600, 540, 480, 660, 500, 630, 560, 450][k];
    const n = [1.5, 1.35, 1.6, 1.5, 1.25, 1.4, 1.4, 1.5][k];
    const lamN = roundNice(lam0 / n);
    const [bE, bA, cE, cA] = benches[(k + 4) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E4F5-${k}`, 'Refractive Wavelength Shift Table', 'جدول انكماش الطول الموجي بالانكسار', ['Vacuum λ (nm)', 'Medium Index n', 'Inside λ (nm)'], ['في الفراغ', 'معامل الانكسار', 'في الوسط'], [[String(lam0), String(n), '?']], [[String(lam0), String(n), '؟']])
      : (k === 2 || k === 5)
        ? H.figBars(`Medium Wavelength Compression (n=${n})`, `معطيات الانكسار الضوئي (${n})`, ['Vacuum λ (nm)', 'Index n'], ['الموجي بالفراغ', 'معامل الانكسار'], [lam0, n])
        : {};
    push({
      difficulty: 'easy',
      qEn: `${EST2_OPENERS[k](bE, cE)} monochromatic light of vacuum wavelength \\(${lam0}\\text{ nm}\\) penetrates an optical crystal of index \\(n = ${n}\\). ${EST2_ASKS[k]('its wavelength inside the crystal', '\\(\\text{nm}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](bA, cA)} ينفذ ضوء أحادي اللون طوله الموجي في الفراغ \\(${lam0}\\text{ nm}\\) داخل بلورة معامل انكسارها \\(n = ${n}\\). ${EST2_ASKS_AR[k]('طوله الموجي داخل البلورة', '\\(\\text{nm}\\)')}`,
      val: lamN,
      alts: makeUniqueAlts(lamN, [roundNice(lam0 * n, 1), lam0, lamN + 50, lamN - 40]),
      solEn: `Frequency remains invariant while wavelength contracts by \\(n\\): \\(\\lambda_n = \\frac{${lam0}}{${n}} = ${lamN}\\text{ nm}\\).`,
      solAr: `ينخفض الطول الموجي داخل الوسط بالقسمة على معامل الانكسار: \\(${lam0} / ${n} = ${lamN}\\text{ nm}\\).`,
      hintsEn: ['Frequency stays unchanged across medium boundaries.', 'Divide vacuum wavelength by refractive index n.', 'Wavelength inside glass/water is always shorter than in vacuum.'],
      hintsAr: ['يبقى التردد ثابتاً بينما يقصر الطول الموجي.', 'اقسم الطول الموجي في الفراغ على معامل الانكسار.', 'الناتج أصغر دائماً من القيمة في الفراغ.'],
      sympy_cert: makeDecCert(`(${lam0}) / sp.Rational(${Math.round(n * 100)},100)`, lamN),
      ...fig,
    }, 'wav-med');
  }

  // F6 (Medium, 8): Pendulum period scaling T = 2*pi*sqrt(L/g) when L changes
  for (let k = 0; k < 8; k++) {
    const T1 = 1.5 + (k % 4) * 0.5;
    const scaleL = [4, 9, 16, 25, 4, 9, 16, 25][k];
    const mult = Math.sqrt(scaleL);
    const T2 = roundNice(T1 * mult);
    const [bE, bA, cE, cA] = benches[(k + 5) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E4F6-${k}`, 'Pendulum Length Period Table', 'جدول طول البندول والزمن الدوري', ['Initial T (s)', 'Length Scale', 'New T (s)'], ['الزمن الأول', 'مضاعفة الطول', 'الزمن الجديد'], [[String(T1), `${scaleL} L`, '?']], [[String(T1), `${scaleL} L`, '؟']])
      : (k === 1 || k === 5)
        ? H.figPlot(`Pendulum Period Curve T(L) = ${T1}·sqrt(x)`, `منحنى الزمن الدوري للبندول (${T1})`, [0, scaleL + 2], [0, T2 + 2], [`${T1}*sqrt(x)`], [[1, T1], [scaleL, T2]])
        : {};
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](bE, cE)} a simple pendulum oscillates with period \\(${T1}\\text{ s}\\) before its suspension length increases by factor \\(${scaleL}\\). ${EST2_ASKS[k]('the new oscillation period', '\\(\\text{s}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](bA, cA)} بندول بسيط زمنه الدوري \\(${T1}\\text{ s}\\) ثم زيد طول خيطه بمقدار \\(${scaleL}\\) أضعاف. ${EST2_ASKS_AR[k]('الزمن الدوري الجديد', '\\(\\text{s}\\)')}`,
      val: T2,
      alts: makeUniqueAlts(T2, [roundNice(T1 * scaleL, 1), roundNice(T1 / mult, 2), T2 + 2, T2 - 1]),
      solEn: `Since \\(T \\propto \\sqrt{L}\\), multiplying length by \\(${scaleL}\\) multiplies period by \\(\\sqrt{${scaleL}} = ${mult}\\), giving \\(${T1}\\times ${mult} = ${T2}\\text{ s}\\).`,
      solAr: `يتناسب الزمن الدوري مع جذر الطول؛ فزيادة الطول \\(${scaleL}\\) مرات تضاعف الزمن بمقدار \\(${mult}\\) ليصبح \\(${T2}\\text{ s}\\).`,
      hintsEn: ['Recall T = 2π √(L/g).', 'Take the square root of the length multiplier.', 'Multiply initial period by sqrt(scale).'],
      hintsAr: ['تذكر علاقة الزمن الدوري للبندول \\(T \\propto \\sqrt{L}\\).', 'خذ الجذر التربيعي لمعامل مضاعفة الطول.', 'اضرب الزمن الأصلي في الناتج.'],
      sympy_cert: makeDecCert(`sp.Rational(${Math.round(T1 * 10)},10) * sp.sqrt(${scaleL})`, T2),
      ...fig,
    }, 'wav-pend');
  }

  // F7 (Medium, 8): Thin converging lens image distance 1/di = 1/f - 1/do
  const lensTriples = [[10, 15, 30], [12, 20, 30], [15, 20, 60], [20, 30, 60], [10, 30, 15], [12, 30, 20], [15, 60, 20], [20, 60, 30]];
  for (let k = 0; k < 8; k++) {
    const [f, doDist, diDist] = lensTriples[k];
    const [bE, bA, cE, cA] = benches[(k + 6) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E4F7-${k}`, 'Optical Bench Lens Table', 'جدول العدسة اللامة البصرية', ['Focal f (cm)', 'Object d_o (cm)', 'Image d_i (cm)'], ['البعد البؤري', 'بعد الجسم', 'بعد الصورة'], [[String(f), String(doDist), '?']], [[String(f), String(doDist), '؟']])
      : (k === 2 || k === 6)
        ? H.figNumberline(`Optical Axis Focal & Object Marks (f=${f}, do=${doDist})`, `موضع البؤرة والجسم على المحور البصري (${f}، ${doDist})`, 0, doDist + 15, 10, [{ x: f, label: `f=${f}` }, { x: doDist, label: `do=${doDist}` }], [{ x: f, label: 'بؤرة' }, { x: doDist, label: 'جسم' }])
        : {};
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](bE, cE)} an illuminated target sits \\(${doDist}\\text{ cm}\\) in front of a thin converging lens of focal length \\(${f}\\text{ cm}\\). ${EST2_ASKS[k]('the real image distance on the opposite side', '\\(\\text{cm}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](bA, cA)} يقع جسم مضيء على بُعد \\(${doDist}\\text{ cm}\\) أمام عدسة محدبة بعدها البؤري \\(${f}\\text{ cm}\\). ${EST2_ASKS_AR[k]('بُعد الصورة الحقيقية المتكونة', '\\(\\text{cm}\\)')}`,
      val: diDist,
      alts: makeUniqueAlts(diDist, [doDist - f, doDist + f, diDist + 10, Math.max(5, diDist - 8)]),
      solEn: `Using \\(\\frac{1}{d_i} = \\frac{1}{${f}} - \\frac{1}{${doDist}} = \\frac{1}{${diDist}}\\) yields \\(d_i = ${diDist}\\text{ cm}\\).`,
      solAr: `من معادلة العدسة الرقيقة \\(\\frac{1}{d_i} = \\frac{1}{${f}} - \\frac{1}{${doDist}}\\) ينتج بُعد الصورة \\(${diDist}\\text{ cm}\\).`,
      hintsEn: ['Apply 1/f = 1/d_o + 1/d_i.', 'Subtract 1/d_o from 1/f carefully using a common denominator.', 'Invert the resulting fraction to obtain d_i.'],
      hintsAr: ['طبق معادلة العدسة الرقيقة \\(1/f = 1/d_o + 1/d_i\\).', 'اطرح مقلوب بُعد الجسم من مقلوب البعد البؤري.', 'اقلب الكسر الناتج للحصول على بُعد الصورة.'],
      sympy_cert: H.makeSympyIntCert(`1 / (sp.Rational(1, ${f}) - sp.Rational(1, ${doDist}))`, diDist),
      ...fig,
    }, 'wav-lens');
  }

  // F8 (Medium, 8): Closed-open acoustic pipe fundamental & odd harmonics
  for (let k = 0; k < 8; k++) {
    const L = [0.425, 0.50, 0.85, 1.0, 1.7, 0.25, 0.34, 0.68][k];
    const nHarm = k % 2 === 0 ? 1 : 3;
    const freq = roundNice((nHarm * 340) / (4 * L));
    const [bE, bA, cE, cA] = benches[(k + 7) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E4F8-${k}`, 'Closed-End Air Column Table', 'جدول عمود هواء مغلق الطرف', ['Pipe Length (m)', 'Harmonic n', 'Speed (m/s)'], ['الطول', 'التوافق', 'السرعة'], [[String(L), String(nHarm), '340']], [[String(L), String(nHarm), '340']])
      : (k === 1 || k === 5)
        ? H.figBars(`Closed-End Tube Resonance Inputs (n=${nHarm})`, `معطيات الأنبوب المغلق (${nHarm})`, ['Sound v/10', 'Harmonic n'], ['السرعة/١٠', 'رقم التوافق'], [34, nHarm])
        : {};
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](bE, cE)} a \\(${L}\\text{ m}\\) pipe closed at one end and open at the other resonates in its ${nHarm === 1 ? 'fundamental (1st harmonic)' : 'next allowed (3rd harmonic)'} mode (\\(v = 340\\text{ m/s}\\)). ${EST2_ASKS[k]('this resonant frequency', '\\(\\text{Hz}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](bA, cA)} أنبوب طوله \\(${L}\\text{ m}\\) مغلق من طرف واحد يهتز في ${nHarm === 1 ? 'تردده الأساسي الأول' : 'توافقه المسموح التالي (الثالث)'} (سرعة الصوت \\(340\\text{ m/s}\\)). ${EST2_ASKS_AR[k]('تردد هذا الرنين', '\\(\\text{Hz}\\)')}`,
      val: freq,
      alts: makeUniqueAlts(freq, [roundNice((nHarm * 340) / (2 * L), 1), roundNice(340 / L, 1), freq + 50, freq - 40]),
      solEn: `Closed-open pipes resonate at odd harmonics \\(f_n = \\frac{n v}{4L} = \\frac{${nHarm}(340)}{4(${L})} = ${freq}\\text{ Hz}\\).`,
      solAr: `ترددات الرنين في الأنبوب المغلق \\(f_n = \\frac{${nHarm}(340)}{4(${L})} = ${freq}\\text{ Hz}\\).`,
      hintsEn: ['Closed-open pipe fundamental is v / (4L).', 'Only odd multiples n = 1, 3, 5... resonate.', 'Substitute n = ' + nHarm + ' into nv/(4L).'],
      hintsAr: ['التردد الأساسي للأنبوب المغلق هو \\(v/(4L)\\).', 'الأنبوب المغلق يقبل التوافقيات الفردية فقط.', 'عوّض برقم التوافق المناسب.'],
      sympy_cert: makeDecCert(`(${nHarm}) * 340 / (4 * sp.Rational(${Math.round(L * 1000)},1000))`, freq),
      ...fig,
    }, 'wav-closed');
  }

  // F9 (Medium, 8): Sound/light intensity inverse square I2 = I1 * (r1/r2)^2
  for (let k = 0; k < 8; k++) {
    const r1 = 2 + (k % 3);
    const mult = 2 + (k % 3); // 2, 3, 4
    const r2 = r1 * mult;
    const I1 = (k + 2) * 36;
    const I2 = roundNice(I1 / (mult * mult));
    const [bE, bA, cE, cA] = benches[k];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E4F9-${k}`, 'Acoustic Intensity Distance Table', 'جدول تغير شدة الصوت مع البعد', ['Near r1 (m)', 'Near I1 (W/m^2)', 'Far r2 (m)'], ['القريب', 'الشدة الأولى', 'البعيد'], [[String(r1), String(I1), String(r2)]], [[String(r1), String(I1), String(r2)]])
      : H.figPlot(`Inverse-Square Intensity Curve (I1=${I1})`, `منحنى انخفاض شدة الإشعاع (${I1})`, [r1, r2 + 2], [0, I1 + 20], [`${I1 * r1 * r1}/(x*x)`], [[r1, I1], [r2, I2]]);
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](bE, cE)} an isotropic speaker registers \\(${I1}\\text{ W/m}^2\\) at \\(${r1}\\text{ m}\\). ${EST2_ASKS[k](`the intensity recorded farther away at \\(${r2}\\text{ m}\\)`, '\\(\\text{W/m}^2\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](bA, cA)} يسجل مجس شدة موجة \\(${I1}\\text{ W/m}^2\\) على بُعد \\(${r1}\\text{ m}\\). ${EST2_ASKS_AR[k](`شدة الموجة على بُعد \\(${r2}\\text{ m}\\)`, '\\(\\text{W/m}^2\\)')}`,
      val: I2,
      alts: makeUniqueAlts(I2, [roundNice(I1 / mult, 1), I1 * mult, I2 + 8, I2 - 4]),
      solEn: `Spherical wave spreading reduces intensity by \\((r_1/r_2)^2 = 1/${mult * mult}\\): \\(I_2 = ${I1} / ${mult * mult} = ${I2}\\text{ W/m}^2\\).`,
      solAr: `تتناسب الشدة عكسياً مع مربع البعد عن المصدر: \\(I_2 = ${I1} / ${mult * mult} = ${I2}\\text{ W/m}^2\\).`,
      hintsEn: ['Apply spherical inverse-square law I ∝ 1/r².', 'Square the distance ratio r₂ / r₁.', 'Divide I₁ by squared ratio.'],
      hintsAr: ['تتناقص الشدة عكسياً مع مربع المسافة.', 'احسب نسبة المسافة ثم ربّعها.', 'اقسم الشدة الأولى على المربع.'],
      sympy_cert: makeDecCert(`(${I1}) * sp.Rational(${r1}, ${r2})**2`, I2),
      ...fig,
    }, 'wav-invsq');
  }

  // F10 (Medium, 8): Decibel intensity jumps (+10 dB = 10x, +20 dB = 100x, +30 dB = 1000x)
  for (let k = 0; k < 8; k++) {
    const db1 = 40 + (k % 4) * 10;
    const jumps = 1 + (k % 3); // 1, 2, 3 decades -> +10, +20, +30 dB
    const db2 = db1 + jumps * 10;
    const factor = Math.pow(10, jumps);
    const [bE, bA, cE, cA] = benches[(k + 1) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E4F10-${k}`, 'Decibel Level Comparison Table', 'جدول مقارنة مستويات الديسيبل', ['Quiet Level (dB)', 'Loud Level (dB)', 'Intensity Ratio'], ['المستوى الأقل', 'المستوى الأعلى', 'نسبة الشدة'], [[String(db1), String(db2), '?']], [[String(db1), String(db2), '؟']])
      : (k === 2 || k === 6)
        ? H.figBars(`Sound Level Jump (${db1} to ${db2} dB)`, `ارتفاع مستوى الصوت (${db1} إلى ${db2})`, ['Quiet (dB)', 'Loud (dB)'], ['المنخفض', 'المرتفع'], [db1, db2])
        : {};
    push({
      difficulty: 'medium',
      qEn: `${EST2_OPENERS[k](bE, cE)} acoustic testing raises sound level from \\(${db1}\\text{ dB}\\) to \\(${db2}\\text{ dB}\\). ${EST2_ASKS[k]('the multiplicative factor by which sound intensity increases', 'times')}`,
      qAr: `${EST2_OPENERS_AR[k](bA, cA)} يرتفع مستوى شدة الصوت في الاختبار من \\(${db1}\\text{ dB}\\) إلى \\(${db2}\\text{ dB}\\). ${EST2_ASKS_AR[k]('معامل تضاعف شدة الصوت الفعلية', 'مرات')}`,
      val: factor,
      alts: makeUniqueAlts(factor, [jumps * 10, jumps * 2, factor * 10, Math.max(2, factor / 2)]),
      solEn: `Difference \\(\\Delta\\beta = ${jumps * 10}\\text{ dB} = ${jumps} \\times 10\\text{ dB}\\), multiplying physical intensity by \\(10^{${jumps}} = ${factor}\\).`,
      solAr: `كل زيادة بمقدار ١٠ ديسيبل تضاعف الشدة ١٠ مرات؛ والزيادة بمقدار \\(${jumps * 10}\\text{ dB}\\) تضاعفها \\(10^{${jumps}} = ${factor}\\) مرة.`,
      hintsEn: ['Every +10 dB step multiplies intensity by 10.', 'Count how many 10-dB steps separate the two levels.', 'Compute 10 raised to that step count.'],
      hintsAr: ['كل ١٠ ديسيبل تعني مضاعفة الشدة بعامل ١٠.', 'احسب عدد العشرات في الفارق.', 'ارفع ١٠ للأس الناتج.'],
      sympy_cert: H.makeSympyIntCert(`10**(((${db2}) - (${db1})) // 10)`, factor),
      ...fig,
    }, 'wav-db');
  }

  // F11 (Hard, 8): Double-slit fringe spacing dy = lambda * L / d
  for (let k = 0; k < 8; k++) {
    const lamNm = 450 + k * 25;
    const L = 1.6 + (k % 3) * 0.4;
    const dMm = [0.2, 0.25, 0.4, 0.5, 0.2, 0.25, 0.4, 0.5][k];
    const dyMm = roundNice((lamNm * 1e-6 * L) / dMm, 4); // wait: lam(nm)*1e-9 * L(m) / (dMm*1e-3) -> in meters, *1000 for mm = lamNm * 1e-3 * L / dMm!
    const dyVal = roundNice((lamNm * 1e-3 * L) / dMm, 4);
    const [bE, bA, cE, cA] = benches[(k + 2) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E4F11-${k}`, 'Young Double-Slit Optics Table', 'جدول تجربة الشق المزدوج', ['Laser λ (nm)', 'Screen L (m)', 'Slit Gap d (mm)'], ['الطول الموجي', 'بعد الشاشة', 'المسافة بين الشقين'], [[String(lamNm), String(L), String(dMm)]], [[String(lamNm), String(L), String(dMm)]])
      : (k === 1 || k === 5)
        ? H.figNumberline(`Screen Bright Fringe Spacing (${dyVal} mm)`, `تباعد أهداب التداخل (${dyVal} مم)`, 0, Math.ceil(dyVal * 4), Math.max(1, Math.round(dyVal)), [{ x: 0, label: 'm=0' }, { x: dyVal, label: 'm=1' }, { x: 2 * dyVal, label: 'm=2' }], [{ x: 0, label: 'مركزي' }, { x: dyVal, label: 'أول' }, { x: 2 * dyVal, label: 'ثانٍ' }])
        : {};
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](bE, cE)} a \\(${lamNm}\\text{ nm}\\) laser hits double slits spaced \\(${dMm}\\text{ mm}\\) apart, projecting fringes onto a screen \\(${L}\\text{ m}\\) away. ${EST2_ASKS[k]('the distance between adjacent bright fringes', '\\(\\text{mm}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](bA, cA)} يسقط ليزر طوله الموجي \\(${lamNm}\\text{ nm}\\) على شقين تفصلهما \\(${dMm}\\text{ mm}\\) لتظهر الأهداب على شاشة تبعد \\(${L}\\text{ m}\\). ${EST2_ASKS_AR[k]('المسافة بين هدبين مضيئين متتاليين', '\\(\\text{mm}\\)')}`,
      val: dyVal,
      alts: makeUniqueAlts(dyVal, [roundNice(dyVal * 2, 2), roundNice(dyVal * 0.5, 2), roundNice(dyVal + 1.5, 2), roundNice(dyVal + 3, 2)]),
      solEn: `Apply \\(\\Delta y = \\frac{\\lambda L}{d} = \\frac{(${lamNm}\\times 10^{-9})(${L})}{${dMm}\\times 10^{-3}} = ${dyVal}\\text{ mm}\\).`,
      solAr: `بتطبيق قانون الشق المزدوج \\(\\Delta y = \\frac{\\lambda L}{d}\\) والتحويل للمليمتر ينتج \\(${dyVal}\\text{ mm}\\).`,
      hintsEn: ['Convert nm to 10⁻⁹ m and mm to 10⁻³ m.', 'Apply Δy = λ L / d.', 'Multiply meters by 1000 to report in mm.'],
      hintsAr: ['حوّل النانومتر إلى متر والمليمتر إلى متر.', 'احسب \\(\\Delta y = \\lambda L / d\\).', 'حوّل الناتج النهائي إلى مليمتر بالضرب في ألف.'],
      sympy_cert: makeDecCert(`sp.Rational(${lamNm}, 1000) * sp.Rational(${Math.round(L * 10)},10) / sp.Rational(${Math.round(dMm * 100)},100)`, dyVal, 10000),
      ...fig,
    }, 'wav-slit');
  }

  // F12 (Hard, 8): Doppler shift moving source approaching or receding
  for (let k = 0; k < 8; k++) {
    const app = k % 2 === 0;
    const vs = 17 * (1 + (k % 3)); // 17, 34, 51 -> 340 ± vs = 323/306/289 or 357/374/391 (clean multiples of 17!)
    const f0 = 340 === 340 ? (app ? (340 - vs) * (2 + (k % 3)) : (340 + vs) * (2 + (k % 3))) : 500;
    // Wait: f' = f0 * 340 / (340 -/+ vs) -> make f0 clean multiple of (340 -/+ vs)!
    const mult = k < 4 ? 2 : 3;
    const denom = app ? (340 - vs) : (340 + vs);
    const fEmit = denom * mult;
    const fObs = 340 * mult;
    const [bE, bA, cE, cA] = benches[(k + 3) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E4F12-${k}`, 'Doppler Acoustic Velocity Table', 'جدول تأثير دوبلر الصوتي', ['Emitted f (Hz)', 'Source Speed (m/s)', 'Motion'], ['التردد المرسل', 'سرعة المصدر', 'الاتجاه'], [[String(fEmit), String(vs), app ? 'Approaching' : 'Receding']], [[String(fEmit), String(vs), app ? 'اقتراب' : 'ابتعاد']])
      : (k === 2 || k === 6)
        ? H.figBars(`Doppler Speed Parameters (${vs} m/s)`, `سرعة المصدر مقارنة بالصوت (${vs})`, ['Sound v', 'Source v_s'], ['سرعة الصوت', 'سرعة المصدر'], [340, vs])
        : {};
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](bE, cE)} an alarm horn emitting \\(${fEmit}\\text{ Hz}\\) moves ${app ? 'straight toward' : 'straight away from'} a stationary microphone at \\(${vs}\\text{ m/s}\\) (\\(v_{\\text{sound}} = 340\\text{ m/s}\\)). ${EST2_ASKS[k]('the frequency detected by the microphone', '\\(\\text{Hz}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](bA, cA)} يتحرك مصدر صوتي تردده \\(${fEmit}\\text{ Hz}\\) ${app ? 'مقترباً نحو' : 'مبتعداً عن'} لاقط ساكن بسرعة \\(${vs}\\text{ m/s}\\) (سرعة الصوت \\(340\\text{ m/s}\\)). ${EST2_ASKS_AR[k]('التردد الذي يلتقطه اللاقط', '\\(\\text{Hz}\\)')}`,
      val: fObs,
      alts: makeUniqueAlts(fObs, [fEmit, fObs + 60, fObs - 50, roundNice((fEmit * denom) / 340, 1)]),
      solEn: `Moving source formula gives \\(f\' = ${fEmit}\\left(\\frac{340}{340 ${app ? '-' : '+'} ${vs}}\\right) = ${fObs}\\text{ Hz}\\).`,
      solAr: `بتطبيق قانون دوبلر للمصدر المتحرك: \\(f\' = ${fEmit}\\left(\\frac{340}{340 ${app ? '-' : '+'} ${vs}}\\right) = ${fObs}\\text{ Hz}\\).`,
      hintsEn: [app ? 'Approaching source compresses waves, raising pitch.' : 'Receding source stretches waves, lowering pitch.', `Use denominator 340 ${app ? '−' : '+'} ${vs}.`, 'Multiply emitted frequency by 340 / denominator.'],
      hintsAr: [app ? 'اقتراب المصدر يرفع التردد المسموع.' : 'ابتعاد المصدر يخفض التردد المسموع.', `ضع في المقام \\(340 ${app ? '-' : '+'} ${vs}\\).`, 'اضرب التردد المرسل في النسبة.'],
      sympy_cert: H.makeSympyIntCert(`(${fEmit}) * 340 / (340 ${app ? '-' : '+'} (${vs}))`, fObs),
      ...fig,
    }, 'wav-dop');
  }

  // F13 (Hard, 8): Mirror / Lens magnification & image height hi = - (di/do) * ho
  for (let k = 0; k < 8; k++) {
    const f = 10 + (k % 3) * 5; // 10, 15, 20
    const doVal = [15, 20, 30, 25, 20, 30, 40, 25][k]; // ensure do != f! Let's pair carefully:
    const pairs = [[10, 15, 30], [10, 20, 20], [15, 20, 60], [15, 30, 30], [20, 30, 60], [20, 60, 30], [12, 20, 30], [12, 30, 20]];
    const [ff, ddO, ddI] = pairs[k];
    const ho = 4 + (k % 4) * 2;
    const hiMag = roundNice((ddI / ddO) * ho);
    const [bE, bA, cE, cA] = benches[(k + 4) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E4F13-${k}`, 'Concave Mirror Magnification Table', 'جدول تكبير المرآة المقعرة', ['Focal f (cm)', 'Object d_o (cm)', 'Obj Height (cm)'], ['البعد البؤري', 'بعد الجسم', 'طول الجسم'], [[String(ff), String(ddO), String(ho)]], [[String(ff), String(ddO), String(ho)]])
      : (k === 1 || k === 5)
        ? H.figBars(`Mirror Geometry Specs (f=${ff}, do=${ddO})`, `معطيات المرآة المقعرة (${ff}، ${ddO})`, ['Focal f (cm)', 'Object do (cm)', 'Height (cm)'], ['البعد البؤري', 'بعد الجسم', 'الطول'], [ff, ddO, ho])
        : {};
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](bE, cE)} an object \\(${ho}\\text{ cm}\\) tall sits \\(${ddO}\\text{ cm}\\) before a concave mirror of focal length \\(${ff}\\text{ cm}\\). ${EST2_ASKS[k]('the height magnitude of the real image formed', '\\(\\text{cm}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](bA, cA)} يقف جسم طوله \\(${ho}\\text{ cm}\\) على بُعد \\(${ddO}\\text{ cm}\\) أمام مرآة مقعرة بعدها البؤري \\(${ff}\\text{ cm}\\). ${EST2_ASKS_AR[k]('مقدار طول الصورة الحقيقية المتكونة', '\\(\\text{cm}\\)')}`,
      val: hiMag,
      alts: makeUniqueAlts(hiMag, [ho, ddI, hiMag + 3, Math.max(1, hiMag - 2)]),
      solEn: `Mirror formula gives \\(d_i = ${ddI}\\text{ cm}\\); magnification magnitude \\(|m| = \\frac{${ddI}}{${ddO}}\\), yielding image height \\(${ho}\\times\\frac{${ddI}}{${ddO}} = ${hiMag}\\text{ cm}\\).`,
      solAr: `من معادلة المرآة ينتج \\(d_i = ${ddI}\\text{ cm}\\)، والتكبير \\(${ddI}/${ddO}\\)؛ لذا طول الصورة \\(${hiMag}\\text{ cm}\\).`,
      hintsEn: ['First find d_i via 1/d_i = 1/f − 1/d_o.', 'Compute magnification magnitude |m| = d_i / d_o.', 'Multiply |m| by object height h_o.'],
      hintsAr: ['أوجد بُعد الصورة أولاً من معادلة المرآة.', 'احسب مقدار التكبير بقسمة بُعد الصورة على بُعد الجسم.', 'اضرب التكبير في طول الجسم.'],
      sympy_cert: makeDecCert(`(${ho}) * (1 / (sp.Rational(1,${ff}) - sp.Rational(1,${ddO}))) / (${ddO})`, hiMag),
      ...fig,
    }, 'wav-mag');
  }

  // F14 (Hard, 8): Critical angle or Snell sin theta2 = (n1/n2)*sin(theta1)
  for (let k = 0; k < 8; k++) {
    const pairs = [[1.5, 1.0, 0.5, 30], [2.0, 1.0, 0.5, 30], [1.6, 1.2, 0.75, 48.6], [1.8, 1.2, 0.667, 41.8], [1.6, 0.8, 0.5, 30], [1.5, 1.2, 0.8, 53.1], [2.4, 1.2, 0.5, 30], [1.4, 1.05, 0.75, 48.6]];
    const [n1, n2, sinC] = pairs[k];
    const [bE, bA, cE, cA] = benches[(k + 5) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E4F14-${k}`, 'Optical Interface TIR Table', 'جدول الانعكاس الكلي الداخلي', ['Core Index n1', 'Cladding n2', 'sin(theta_c)'], ['معامل القلب', 'معامل الغلاف', 'جيب الزاوية'], [[String(n1), String(n2), '?']], [[String(n1), String(n2), '؟']])
      : (k === 2 || k === 6)
        ? H.figBars(`Core vs Cladding Refractive Indices (${n1} vs ${n2})`, `معاملا الانكسار (${n1}، ${n2})`, ['Core n1', 'Clad n2'], ['القلب', 'الغلاف'], [n1, n2])
        : {};
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](bE, cE)} light travels inside a dense core (\\(n_1 = ${n1}\\)) toward a boundary with cladding (\\(n_2 = ${n2}\\)). ${EST2_ASKS[k]('the exact sine of the critical angle, \\(\\sin\\theta_c\\)', 'dimensionless ratio')}`,
      qAr: `${EST2_OPENERS_AR[k](bA, cA)} ينتقل شعاع داخل ليف معامل انكساره \\(n_1 = ${n1}\\) نحو غلاف معامل انكساره \\(n_2 = ${n2}\\). ${EST2_ASKS_AR[k]('جيب الزاوية الحرجة للانعكاس الكلي \\(\\sin\\theta_c\\)', 'نسبة عددية')}`,
      val: sinC,
      alts: makeUniqueAlts(sinC, [roundNice(n1 / n2, 3), roundNice(n1 - n2, 2), roundNice(sinC * 0.5, 3), roundNice(Math.min(0.95, sinC + 0.15), 3)]),
      solEn: `Total internal reflection starts when refracted angle reaches \\(90^\\circ\\): \\(\\sin\\theta_c = \\frac{n_2}{n_1} = \\frac{${n2}}{${n1}} = ${sinC}\\).`,
      solAr: `يحدث الانعكاس الكلي عندما تصبح زاوية الانكسار ٩٠°؛ أي \\(\\sin\\theta_c = \\frac{${n2}}{${n1}} = ${sinC}\\).`,
      hintsEn: ['Apply Snell’s law with θ₂ = 90° (sin 90° = 1).', 'Divide smaller index n₂ by larger index n₁.', 'Verify sin θ_c ≤ 1.'],
      hintsAr: ['ضع زاوية الانكسار ٩٠° في قانون سنيل.', 'اقسم معامل الانكسار الأصغر على الأكبر.', 'يجب أن تكون النسبة أقل من الواحد الصحيح.'],
      sympy_cert: makeDecCert(`sp.Rational(${Math.round(n2 * 100)},100) / sp.Rational(${Math.round(n1 * 100)},100)`, sinC, 1000),
      ...fig,
    }, 'wav-tir');
  }

  // F15 (Hard, 8): Spring-mass SHM max speed v_max = A * sqrt(k/m)
  for (let k = 0; k < 8; k++) {
    const kstiff = [100, 160, 200, 250, 320, 400, 450, 500][k];
    const m = [1.0, 0.4, 0.5, 0.1, 0.8, 1.0, 0.5, 0.5][k]; // k/m = 100, 400, 400, 2500, 400, 400, 900, 1000? Wait: 100, 400, 400, 2500, 400, 400, 900, let's make last one m=0.5,k=450 or k=800,m=0.5 (1600 -> sqrt=40)!
    const mFix = k === 7 ? 0.8 : m; // 500/0.8=625 (sqrt=25)!
    const omega = Math.round(Math.sqrt(kstiff / mFix));
    const A = 0.08 + (k % 4) * 0.04;
    const vmax = roundNice(omega * A);
    const [bE, bA, cE, cA] = benches[(k + 6) % 8];
    const fig = (k === 0 || k === 4)
      ? makeTablePair(`E4F15-${k}`, 'Harmonic Oscillator Max Speed Table', 'جدول أقصى سرعة للمهتز', ['Spring k (N/m)', 'Mass (kg)', 'Amplitude (m)'], ['ثابت النابض', 'الكتلة', 'السعة'], [[String(kstiff), String(mFix), String(A)]], [[String(kstiff), String(mFix), String(A)]])
      : H.figSinusoid(`SHM Displacement vs Time (A=${A} m, ω=${omega})`, `منحنى الإزاحة التوافقية (سعة ${A} م)`, A, roundNice((2 * Math.PI) / omega, 3));
    push({
      difficulty: 'hard',
      qEn: `${EST2_OPENERS[k](bE, cE)} a \\(${mFix}\\text{ kg}\\) block oscillates on a \\(${kstiff}\\text{ N/m}\\) spring with amplitude \\(${A}\\text{ m}\\). ${EST2_ASKS[k]('its maximum speed passing through equilibrium', '\\(\\text{m/s}\\)')}`,
      qAr: `${EST2_OPENERS_AR[k](bA, cA)} تهتز كتلة \\(${mFix}\\text{ kg}\\) على نابض ثابته \\(${kstiff}\\text{ N/m}\\) بسعة \\(${A}\\text{ m}\\). ${EST2_ASKS_AR[k]('أقصى سرعة عند المرور بموضع الاتزان', '\\(\\text{m/s}\\)')}`,
      val: vmax,
      alts: makeUniqueAlts(vmax, [omega, roundNice(vmax * 0.5, 2), vmax + 1.5, vmax - 0.8]),
      solEn: `Angular frequency \\(\\omega = \\sqrt{${kstiff}/${mFix}} = ${omega}\\text{ rad/s}\\), so maximum speed equals \\(v_{\\max} = \\omega A = (${omega})(${A}) = ${vmax}\\text{ m/s}\\).`,
      solAr: `التردد الزاوي \\(${omega}\\text{ rad/s}\\)، إذن أقصى سرعة \\(${omega} \\times ${A} = ${vmax}\\text{ m/s}\\).`,
      hintsEn: ['Find angular frequency ω = sqrt(k / m).', 'Maximum speed occurs at equilibrium: v_max = ω A.', 'Multiply ω by amplitude A in meters.'],
      hintsAr: ['احسب التردد الزاوي \\(\\sqrt{k/m}\\).', 'أقصى سرعة تتحقق عند الاتزان وتساوي \\(\\omega A\\).', 'اضرب التردد الزاوي في السعة بالمتر.'],
      sympy_cert: makeDecCert(`sp.Rational(${Math.round(A * 100)},100) * sp.sqrt((${kstiff}) / sp.Rational(${Math.round(mFix * 10)},10))`, vmax),
      ...fig,
    }, 'wav-shm');
  }

  // 40 Conceptual Items (14E, 13M, 13H)
  const ch4Concepts = [
    ['easy', 'Which physical property distinguishes transverse waves from longitudinal waves?', 'أي خاصية تميّز الموجات المستعرضة عن الموجات الطولية؟', 'Direction of particle oscillation relative to wave propagation direction', 'اتجاه اهتزاز دقائق الوسط مقارنة باتجاه انتشار الموجة', [['Whether the wave carries energy through space', 'نقل الطاقة عبر الفضاء'], ['Whether frequency obeys v = λf', 'خضوع التردد لمعادلة الموجة'], ['Presence of reflection and refraction boundaries', 'حدوث الانعكاس والانكسار']], 'Transverse particles vibrate perpendicular to travel; longitudinal particles vibrate parallel to travel.', 'تهتز الجسيمات عمودياً على الانتشار في المستعرضة، وموازية له في الطولية.', ['Sketch particle vibration arrows versus wave travel arrow.', 'ارسم اتجاه الاهتزاز مقابل اتجاه انتشار الموجة.', 'Only transverse waves can be polarized.']],
    ['easy', 'Which wave family cannot propagate across empty interplanetary vacuum?', 'أي نوع من الموجات لا يستطيع الانتقال عبر الفراغ الفضائي؟', 'Mechanical sound waves', 'الموجات الصوتية الميكانيكية', [['Visible sunlight waves', 'موجات الضوء المرئي'], ['Solar ultraviolet radiation', 'الأشعة فوق البنفسجية'], ['Radio telemetry waves', 'موجات الراديو']], 'Sound requires compressible matter particles to transmit pressure pulses, whereas electromagnetic waves travel through vacuum.', 'يحتاج الصوت لوسط مادي مرن ينقل التضاغطات والتخلخلات، بعكس الموجات الكهرومغناطيسية.', ['Compare mechanical waves with electromagnetic waves.', 'قارن الموجات الميكانيكية بالموجات الكهرومغناطيسية.', 'Space has no air molecules.']],
    ['easy', 'For a simple pendulum swinging with small amplitude, which change leaves its oscillation period completely unchanged?', 'لبندول بسيط يهتز بسعة صغيرة، أي تغيير يبقي الزمن الدوري ثابتاً دون أي تغير؟', 'Doubling the mass of the pendulum bob', 'مضاعفة كتلة ثقل البندول', [['Quadrupling string suspension length', 'مضاعفة طول الخيط ٤ مرات'], ['Moving the pendulum to Mars (lower g)', 'نقل البندول إلى المريخ'], ['Decreasing gravitational field strength by half', 'خفض شدة الجاذبية للنصف']], 'Period T = 2π √(L/g) cancels bob mass completely, just like free fall.', 'قانون الزمن الدوري للبندول لا يحتوي الكتلة تماماً مثل السقوط الحر.', ['Inspect variables inside T = 2π √(L/g).', 'انظر إلى المتغيرات داخل قانون زمن البندول.', 'Mass does not appear in the formula.']],
    ['easy', 'When light crosses obliquely from air into dense glass, which wave property remains strictly unchanged?', 'عند انتقال شعاع ضوئي مائلاً من الهواء إلى زجاج كثيف، أي خاصية موجية تبقى ثابتة تماماً؟', 'Wave frequency f', 'تردد الموجة الضوئية f', [['Wave propagation speed v', 'سرعة انتشار الموجة'], ['Wavelength λ inside glass', 'الطول الموجي داخل الزجاج'], ['Propagation angle relative to normal', 'زاوية الانتشار مع العمودي']], 'Boundaries force continuous crest matching, locking frequency f constant while speed and wavelength drop by factor n.', 'تفرض الحدود استمرار تتابع القمم فيثبت التردد، بينما تقل السرعة والطول الموجي بقسمتهما على معامل الانكسار.', ['Color/frequency is set by the source, not medium.', 'التردد يحدده المصدر الضوئي لا الوسط.', 'Check v = λ f when v drops by factor n.']],
    ['easy', 'What type of image does a single flat plane bathroom mirror ALWAYS form for a real object?', 'ما نوع الصورة التي تكوّنها المرآة المستوية دائماً لجسم حقيقي؟', 'Virtual, upright, left-right reversed, and identical size', 'تقديرية معتدلة معكوسة جانبياً ومساوية للجسم', [['Real, inverted, and diminished', 'حقيقية مقلوبة ومصغرة'], ['Real, upright, and magnified', 'حقيقية معتدلة ومكبرة'], ['Virtual, inverted, and equal height', 'تقديرية مقلوبة ومساوية']], 'Plane mirrors diverge reflected rays appearing to meet behind the glass at equal distance (m = +1).', 'المرآة المستوية تعطي صورة خيالية خلف السطح معتدلة ومساوية في الحجم والبعد.', ['Look at yourself in a flat mirror.', 'تأمل صورتك في مرآة مستوية.', 'Image sits behind the glass (virtual) and right-side up.']],
    ['easy', 'Why can visible light pass through polarizing sunglasses while sound waves in air cannot be polarized?', 'لماذا يمر الضوء عبر النظارات المستقطبة بينما لا يحدث استقطاب للصوت في الهواء؟', 'Light is transverse while airborne sound is longitudinal', 'لأن الضوء موجة مستعرضة بينما الصوت في الهواء موجة طولية', [['Sound wavelengths are always shorter than visible light', 'الطول الموجي للصوت أقصر من الضوء'], ['Sound travels faster than plastic lenses', 'سرعة الصوت أسرع من العدسات'], ['Light lacks oscillating electric fields', 'يفتقر الضوء للمجالات المهتزة']], 'Polarization filters oscillation direction perpendicular to travel—impossible for longitudinal compression waves.', 'الاستقطاب ينتقي اتجاه الاهتزاز العمودي على خط الانتشار، وهو ما ينعدم في الموجات الطولية.', ['Which wave oscillates strictly along its travel line?', 'أي موجة تهتز في اتجاه انتشارها نفسه؟', 'Only transverse oscillations exhibit polarization planes.']],
    ['easy', 'Which lens type corrects nearsightedness (myopia) so distant street signs focus sharply on the retina?', 'أي نوع عدسات يعالج قصر النظر ليركز صور الأجسام البعيدة بدقة على الشبكية؟', 'Diverging concave lens (negative focal length)', 'عدسة مقعرة مفرقة ذات بعد بؤري سالب', [['Converging convex lens (positive focal length)', 'عدسة محدبة لامة'], ['Flat plane glass filter', 'لوح زجاجي مستوٍ'], ['Opaque circular aperture diaphragm', 'فتحة دائرية معتمة']], 'Myopic eyes focus distant rays too early in front of the retina; a diverging lens spreads rays slightly before entering the eye.', 'قصر النظر يجمع الأشعة قبل الشبكية، فتعمل العدسة المقعرة على تفريقها قليلاً لتقع على الشبكية بدقة.', ['Does myopia over-converge or under-converge light?', 'هل العين المصابة بقصر النظر تجمع الأشعة قبل الشبكية أم خلفها؟', 'Use diverging lens to push focus backward onto retina.']],
    ['easy', 'What condition creates constructive interference when two coherent waves overlap at a point?', 'ما الشرط الذي يحقق التداخل البناء عند التقاء موجتين مترابطتين في نقطة واحدة؟', 'Path difference equals an integer multiple of full wavelengths (mλ)', 'أن يكون فارق المسار عدداً صحيحاً من الأطوال الموجية الكاملة', [['Path difference equals an odd half-wavelength', 'أن يكون فارق المسار عدداً فردياً من أنصاف الأطوال الموجية'], ['Waves vibrate strictly in opposite phase (180°)', 'اهتزاز الموجتين بفرق طور ١٨٠°'], ['Frequencies differ by more than 50 Hz', 'اختلاف الترددين بأكثر من ٥٠ هرتز']], 'Whole-wavelength path difference aligns crests onto crests and troughs onto troughs, doubling amplitude.', 'الأعداد الصحيحة من الأطوال الموجية تضمن تلاقي القمم مع القمم فتتضاعف السعة.', ['Align two sine waves shifted by 0, λ, 2λ.', 'تخيل تطابق قمة على قمة عند إزاحة موجة كاملة.', 'Integer mλ yields constructive reinforcement.']],
    ['easy', 'Which electromagnetic band sits immediately HIGHER in frequency than visible violet light?', 'أي نطاق كهرومغناطيسي يقع تردده أعلى مباشرة من الضوء البنفسجي المرئي؟', 'Ultraviolet (UV) radiation', 'الأشعة فوق البنفسجية (UV)', [['Infrared (IR) radiation', 'الأشعة تحت الحمراء'], ['Microwave communication band', 'موجات الميكروويف'], ['FM radio band', 'موجات الراديو FM']], 'EM spectrum rises in frequency: Radio → Microwave → IR → Visible → UV → X-ray → Gamma.', 'يرتفع التردد بالترتيب: راديو ثم ميكروويف ثم تحت الحمراء ثم المرئي ثم فوق البنفسجية.', ['Order visible colors from red (low f) to violet (high f).', 'رتب ألوان الطيف من الأحمر للأعلى تردداً البنفسجي.', 'Ultra-violet sits directly above violet.']],
    ['easy', 'As a train whistling steadily races directly toward a waiting passenger, what happens to the pitch heard?', 'عندما يقترب قطار يطلق صافرته بسرعة عالية من مسافر واقف، كيف يتغير التردد المسموع؟', 'Heard pitch is higher than emitted pitch (compressed wavelengths)', 'يرتفع التردد المسموع عن التردد الأصلي لتقارب القمم الموجية', [['Heard pitch drops lower due to wind', 'ينخفض التردد المسموع بسبب الرياح'], ['Only sound loudness changes while pitch stays exact', 'تتغير الشدة فقط ويثبت التردد'], ['Sound speed in air jumps equal to train speed', 'تزداد سرعة الصوت في الهواء']], 'Forward source motion crowds wavefronts closer together ahead, shortening λ and raising perceived frequency f = v/λ.', 'حركة المصدر نحو السامع تضغط جبهات الموجة فيقصر الطول الموجي ويرتفع التردد.', ['Recall Doppler shift for approaching source.', 'استحضر تأثير دوبلر عند اقتراب المصدر.', 'Shorter spacing between crests means higher frequency.']],
    ['easy', 'Which spherical mirror type is installed on convenience-store corners because it always produces a wide-field upright virtual image?', 'أي نوع مرايا كروية يُركّب في زوايا المتاجر والسيارات لإعطاء مجال رؤية واسع وصورة معتدلة دائماً؟', 'Diverging convex mirror', 'المرآة المحدبة المفرقة', [['Converging concave mirror', 'المرآة المقعرة اللامة'], ['Parabolic telescope primary mirror', 'مرآة التلسكوب المكافئة'], ['Double-convex converging lens', 'العدسة المحدبة المزدوجة']], 'Convex mirrors spread reflected rays outward, guaranteeing upright diminished virtual images across wide viewing angles.', 'المرآة المحدبة تكوّن دائماً صوراً خيالية معتدلة ومصغرة مما يوسّع مجال الرؤية.', ['Which mirror NEVER flips real objects upside down?', 'أي مرآة لا تقلب الصور أبداً؟', 'Upright diminished wide-angle view = convex mirror.']],
    ['easy', 'In a standing wave along a taut violin string, what describes a node?', 'في الموجة الموقوفة على وتر مشدود، ما الذي يصف العقدة؟', 'A fixed point of continuous zero displacement caused by destructive interference', 'نقطة ثابتة ينعدم عندها الاهتزاز تماماً بفعل التداخل الهدام', [['The point of peak vertical vibration amplitude', 'موضع أقصى سعة اهتزاز للوتر'], ['A traveling crest moving at string tension speed', 'قمة متحركة تنتقل بسرعة الوتر'], ['The point where wave frequency doubles', 'الموضع الذي يتضاعف فيه التردد']], 'Oppositely traveling waves cancel identically at nodes while reinforcing to peak amplitude at antinodes.', 'تتلاقى الموجتان الساقطة والمنعكسة متعاكستين عند العقد فتثبت نقاطها دون حركة.', ['Contrast Node (no motion) vs Antinode (peak swing).', 'فرّق بين العقدة الساكنة والبطن المهتز بأقصى سعة.', 'Think of the pinned string endpoints.']],
    ['easy', 'What physical quantity determines the loudness (intensity) of a mechanical sound wave?', 'أي خاصية موجية تحدد علو الصوت (شدة الصوت) لموجة ميكانيكية؟', 'Wave oscillation amplitude squared (A²)', 'مربع سعة اهتزاز الموجة', [['Wave propagation frequency alone', 'تردد الموجة وحده'], ['Total wavelength in meters', 'الطول الموجي بالمتر'], ['Phase angle offset in radians', 'زاوية الطور بالراديان']], 'Mechanical wave energy and intensity scale with amplitude squared, whereas frequency determines musical pitch.', 'طاقة الموجة وشدتها تتناسبان مع مربع السعة، بينما يحدد التردد حدة الصوت أو غلظته.', ['Separate loudness (amplitude) from pitch (frequency).', 'ميّز بين الشدة (السعة) ودرجة الصوت (التردد).', 'Energy ∝ A².']],
    ['easy', 'Which glass-air optical setup is strictly REQUIRED for total internal reflection to happen?', 'أي شرط يجب تحققه لحدوث الانعكاس الكلي الداخلي للضوء عند سطح فاصل؟', 'Light must travel from higher refractive index toward lower refractive index above critical angle', 'انتقال الضوء من وسط معامل انكساره أكبر إلى وسط معامل انكساره أصغر بزاوية أكبر من الحرجة', [['Light must enter from air into dense diamond', 'انتقال الضوء من الهواء نحو الماس'], ['Incident angle must equal strictly 0° along the normal', 'سقوط الشعاع عمودياً بزاوية صفر'], ['Refractive indices of both media must be equal', 'تساوي معاملَي الانكسار في الوسطين']], 'Total internal reflection bends rays past 90° only when exiting an optically denser medium (n₁ > n₂).', 'ينكسر الشعاع مبتعداً عن العمودي نحو السطح فقط عند خروجه من وسط أعلى كثافة ضوئية إلى أقل.', ['Can air-to-glass ever exceed 90° refraction?', 'هل ينكسر الضوء مبتعداً عن العمودي عند دخوله الزجاج من الهواء؟', 'Require n₁ > n₂ and θ₁ > θ_c.']],
    ['medium', 'How does total mechanical energy of a harmonic mass-spring system change if oscillation amplitude doubles?', 'كيف تتغير الطاقة الميكانيكية الكلية لنظام كتلة ونابض توافقي إذا تضاعفت سعة الاهتزاز مرتين؟', 'Total energy quadruples (E = ½kA²)', 'تتضاعف الطاقة الكلية أربع مرات', [['Total energy doubles proportionally to A', 'تتضاعف مرتين فقط'], ['Total energy stays unchanged because period is invariant', 'تبقى ثابتة لأن الزمن الدوري ثابت'], ['Total energy drops by half', 'تنخفض للنصف']], 'Because turning-point elastic energy ½kA² contains all mechanical energy, doubling amplitude quadruples E.', 'تتناسب الطاقة الكلية للنظام التوافقي مع مربع السعة؛ لذا تتضاعف ٤ مرات.', ['Check E = ½ k A² at turning point v = 0.', 'تحقق من الطاقة الكلية عند أقصى إزاحة.', 'Compute 2².']],
    ['medium', 'Why does white sunlight disperse into a rainbow spectrum through a triangular glass prism?', 'لماذا يتحلل الضوء الأبيض إلى ألوان الطيف عند مروره في منشور زجاجي؟', 'Glass refractive index depends slightly on wavelength (violet refracts more than red)', 'لأن معامل انكسار الزجاج يعتمد قليلاً على الطول الموجي فينحرف البنفسجي أكثر من الأحمر', [['Glass absorbs red frequencies and amplifies violet', 'يمتص الزجاج الأحمر ويضخم البنفسجي'], ['Different colors travel at wildly different speeds in vacuum', 'تختلف سرعة الألوان في الفراغ'], ['Total internal reflection traps green wavelengths', 'يحتجز الانعكاس الكلي اللون الأخضر']], 'Material dispersion makes n_violet > n_red in glass, bending shorter violet waves more strongly toward the base.', 'التشتت اللوني يجعل معامل انكسار البنفسجي أعلى قليلاً من الأحمر فينكسر البنفسجي بزاوية أكبر.', ['Which color bends farthest from the original beam?', 'أي لون ينكسر بزاوية انحراف أكبر؟', 'Shorter λ sees higher glass index n.']],
    ['medium', 'An upright real object moves steadily from far away toward a converging lens focal point. How does its real image move and scale?', 'يتحرك جسم حقيقي مقترباً من بعيد نحو بؤرة عدسة محدبة. كيف تتغير صورته الحقيقية؟', 'The real image moves farther behind the lens and grows larger', 'تبتعد الصورة الحقيقية خلف العدسة ويزداد حجمها', [['The image moves closer to the lens and shrinks', 'تقترب الصورة من العدسة وتصغر'], ['The image stays pinned at f regardless of object distance', 'تبقى الصورة ثابتة عند البؤرة'], ['The image turns upright immediately at 2f', 'تصبح معتدلة عند ضعف البعد البؤري']], 'As 1/d_o climbs toward 1/f, 1/d_i shrinks toward zero so d_i and magnification |d_i/d_o| expand dramatically.', 'كلما اقترب الجسم من البؤرة ابتعدت الصورة الحقيقية المقلوبة وتضاعف تكبيرها حتى اللانهاية عند البؤرة.', ['Test d_o = 3f → 2f → 1.2f in 1/d_i = 1/f − 1/d_o.', 'جرّب القيم في معادلة العدسة الرقيقة.', 'Closer to focal point stretches image outward.']],
    ['medium', 'Which wave property explains why you can hear someone speaking around a solid brick hallway corner before seeing them?', 'أي ظاهرة موجية تفسر سماعك لصوت شخص يتحدث خلف زاوية ممر قبل أن تراه؟', 'Diffraction of long acoustic wavelengths around the doorway edge', 'حيود الموجات الصوتية الطويلة حول حافة الزاوية', [['Total internal reflection off corridor air molecules', 'الانعكاس الكلي في الهواء'], ['Polarization filtering through drywall', 'الاستقطاب عبر الجدار'], ['Chromatic dispersion inside air layers', 'التشتت اللوني في طبقات الهواء']], 'Sound wavelengths (~0.5–2 m) compare with doorway widths and diffract widely, whereas sub-micron light scarcely bends.', 'الأطوال الموجية للصوت تقارب أبعاد الأبواب فتحيد بوضوح، بخلاف الضوء ذي الطول الموجي الدقيق جداً.', ['Compare wavelength size (~1 m sound vs ~500 nm light) with doorway width.', 'قارن الطول الموجي للصوت والضوء بعرض الباب.', 'Waves bend appreciably when λ ~ aperture width.']],
    ['medium', 'A taut string of length L fixed at both ends resonates at its 4th harmonic. How many nodes and antinodes appear along the string (including ends)?', 'وتر طوله L مثبت الطرفين يهتز في توافقه الرابع. كم عدد العقد والبطون على طوله شاملة الطرفين؟', '5 nodes and 4 antinodes', '٥ عقد و٤ بطون', [['4 nodes and 4 antinodes', '٤ عقد و٤ بطون'], ['4 nodes and 5 antinodes', '٤ عقد و٥ بطون'], ['3 nodes and 4 antinodes', '٣ عقد و٤ بطون']], 'The n-th harmonic of a fixed-end string displays n antinodes (loops) bounded by n + 1 nodes.', 'التوافق الرابع يحتوي ٤ بطون مهتزة تحصرها ٥ عقد ساكنة بما فيها نقطتا التثبيت.', ['Draw 4 half-wavelength loops between two fixed walls.', 'ارسم ٤ بطون متصلة بين طرفين ثابتين.', 'Count pinned endpoints + interior zeros.']],
    ['medium', 'In Young’s double-slit experiment, how do bright fringes shift if the apparatus is submerged entirely in water (n = 1.33)?', 'في تجربة الشق المزدوج ليونغ، كيف تتغير المسافة بين الأهداب المضيئة عند غمر الجهاز بالكامل في الماء؟', 'Fringes move closer together (spacing shrinks by factor 1/n)', 'تتقارب الأهداب وتصغر المسافة بينها بالقسمة على معامل الانكسار', [['Fringes spread wider apart by factor n', 'تتباعد الأهداب بضربها في n'], ['Fringes vanish completely because water absorbs light', 'تختفي الأهداب تماماً في الماء'], ['Fringe spacing stays strictly invariant', 'تبقى المسافة ثابتة دون تغيير']], 'Wavelength shrinks in water (λ_w = λ_0/n), reducing Δy = λL/d proportionally.', 'ينكمش الطول الموجي للضوء في الماء فيصغر تباعد الأهداب طردياً معه.', ['Check λ_water = λ_air / n.', 'احسب تغير الطول الموجي داخل الماء.', 'Recall Δy = λ L / d.']],
    ['medium', 'What distinguishes an open-open pipe’s acoustic spectrum from a closed-open pipe of the exact same length?', 'ما الفارق الأساسي بين طيف ترددات أنبوب مفتوح الطرفين وآخر مغلق من طرف واحد بالطور نفسه؟', 'The open-open pipe sounds an octave higher fundamental (2×) and contains both even and odd harmonics', 'تردده الأساسي ضعف المغلق ويصدر جميع التوافقيات الزوجية والفردية', [['Both pipes have the exact same fundamental pitch', 'لهما التردد الأساسي نفسه'], ['Only the closed-open pipe generates even harmonics', 'الأنبوب المغلق وحده يصدر التوافقيات الزوجية'], ['The open-open pipe resonates only at odd harmonics', 'المفتوح يقتصر على الفردية فقط']], 'Open-open f₁ = v/(2L) doubles closed-open f₁ = v/(4L) and supports n = 1, 2, 3, 4..., whereas closed supports n = 1, 3, 5....', 'الأنبوب المفتوح يبلغ تردده الأساسي ضعف المغلق ويدعم كل التوافقيات الصحيحة، بينما المغلق فردي فقط.', ['Compare v/(2L) with v/(4L).', 'قارن التردد الأساسي لكل من الأنبوبين.', 'Check node-antinode boundary rules.']],
    ['medium', 'In a horizontal spring-mass SHM oscillator, at what position does restoring acceleration reach maximum magnitude while velocity momentarily equals zero?', 'في حركة توافقية بسيطة لنابض أفقي، متى يبلغ مقدار التسارع ذروته وتنعدم السرعة لحظياً؟', 'At the extreme turning points x = ±A', 'عند نقطتي أقصى إزاحة ±A', [['At the central equilibrium point x = 0', 'عند موضع الاتزان الأوسط x = 0'], ['Halfway to equilibrium at x = ±A/2', 'عند منتصف المسافة ±A/2'], ['Only once during the initial launch release', 'في بداية الإطلاق فقط']], 'Hooke’s law F = −kx maximizes acceleration a = −(k/m)x at ±A where the mass reverses velocity.', 'قوة الاستعادة والتسارع يتناسبان طردياً مع الإزاحة؛ فيبلغان أقصاهما عند الطرفين لحظة توقف السرعة.', ['Relate acceleration to displacement via a = −ω² x.', 'اربط التسارع بالإزاحة \\(a = -\\omega^2 x\\).', 'Velocity vanishes when reversing at endpoints.']],
    ['medium', 'Why does a diverging (concave) thin lens NEVER produce a real image of a single real physical object?', 'لماذا لا تستطيع العدسة المقعرة المفرقة تكوين صورة حقيقية لجسم حقيقي بمفردها؟', 'Negative focal length makes 1/d_i = 1/f − 1/d_o strictly negative, forcing rays to diverge', 'لأن بعدها البؤري سالب فينتج بُعد صورة سالباً دائماً مع تشتت الأشعة المنكسرة', [['Because glass thickness blocks central rays', 'لأن سمك الزجاج يحجب الأشعة المركزية'], ['Because magnification always equals −1', 'لأن التكبير يساوي سالب واحد دائماً'], ['Because focal length equals zero', 'لأن البعد البؤري يساوي صفراً']], 'For f < 0 and d_o > 0, 1/d_i is strictly negative, yielding virtual, upright, diminished images.', 'بُعد الصورة يكون سالباً دائماً مما يعني تكون صورة تقديرية معتدلة مصغرة في جهة الجسم نفسها.', ['Check sign of 1/f − 1/d_o when f < 0 and d_o > 0.', 'تحقق من إشارة \\(1/f - 1/d_o\\) عندما يكون البعد البؤري سالباً.', 'Negative d_i means virtual image.']],
    ['medium', 'A tuning fork sets a nearby identical fork vibrating across the room without physical contact. Which phenomenon causes this?', 'تبدأ شوكة رنانة بالاهتزاز تلقائياً عند قرع شوكة أخرى مطابقة لها عن بُعد. ما اسم هذه الظاهرة؟', 'Acoustic resonance at matching natural frequency', 'الرنين الصوتي لتطابق التردد الطبيعي للشوكتين', [['Destructive wave diffraction', 'الحيود الهدام للموجة'], ['Total internal acoustic reflection', 'الانعكاس الصوتي الكلي'], ['Doppler harmonic shifting', 'انزياح دوبلر التوافقي']], 'Periodic sound pulses at the exact natural frequency transfer energy efficiently to build large oscillation amplitude.', 'تطابق تردد الموجة مع التردد الطبيعي للجسم الثاني ينقل الطاقة بكفاءة عالية ويسبب اهتزازاً رنينياً.', ['Match driving frequency with natural oscillator frequency.', 'تذكر شرط تطابق التردد المؤثر مع التردد الطبيعي.', 'This energy transfer peak is called resonance.']],
    ['medium', 'If light intensity doubles at constant frequency, how do wave amplitude and photon energy change (classically)?', 'إذا تضاعفت شدة موجة ضوئية مع ثبات ترددها، فكيف تتغير سعة الموجة وطاقة الفوتون المفرد؟', 'Wave amplitude grows by √2 while single-photon energy stays unchanged', 'تزيد السعة بمقدار جذر ٢ بينما تبقى طاقة الفوتون ثابتة', [['Amplitude doubles and photon energy doubles', 'تتضاعف السعة وطاقة الفوتون معاً'], ['Amplitude quadruples while frequency halves', 'تتضاعف السعة ٤ مرات ويقل التردد للنصف'], ['Amplitude stays fixed while speed doubles', 'تثبت السعة وتتضاعف السرعة']], 'Intensity scales with A² (so 2× I means √2× A), while photon energy E = hf depends purely on frequency.', 'الشدة تتناسب مع مربع السعة، أما طاقة الفوتون فتتوقف على التردد فقط.', ['Intensity ∝ A²; photon energy = h f.', 'تذكر علاقة الشدة بمربع السعة وعلاقة بلانك بالتردد.', 'Solve √2 for amplitude factor.']],
    ['medium', 'Why are ultrasonic sonar waves preferred over low-frequency audible hums for sharp medical imaging?', 'لماذا تُفضل الموجات فوق الصوتية عالية التردد في التصوير الطبي على الأصوات المسموعة منخفضة التردد؟', 'Higher frequency yields tiny millimeter wavelengths that minimize diffraction blurring', 'لأن التردد العالي يعطي طولاً موجياً صغيراً يقلل التشتت بالحيود ويزيد وضوح التفاصيل', [['Ultrasound travels ten times faster in water than audible sound', 'تنتشر فوق الصوتية أسرع ١٠ مرات في الماء'], ['Low frequencies undergo total internal reflection in air', 'تعاني الترددات المنخفضة انعكاساً كلياً'], ['Ultrasound carries zero mechanical energy', 'لا تحمل طاقة ميكانيكية']], 'Imaging resolution requires λ smaller than target features; short wavelengths from high f limit diffraction spreading.', 'الدقة التصويرية تتطلب طولاً موجياً أصغر من تفاصيل العضو لتقليل الحيود وتشوش الصورة.', ['Relate λ = v / f at high f.', 'اربط ارتفاع التردد بقصر الطول الموجي.', 'Shorter λ reduces diffraction blurring around small organs.']],
    ['medium', 'When two wave pulses of equal height (+A and −A) pass through each other in opposite directions on a rope, what happens right after they pass?', 'عند التقاء نبضتين متعاكستين متساويتي السعة (+A و−A) على حبل، ماذا يحدث بعد عبورهما مباشرة؟', 'Both pulses emerge completely intact preserving their original shapes, speeds, and directions', 'تعبر كل نبضة وتستأنف شكلها وسرعتها واتجاهها الأصلي دون أي تغير', [['Both pulses permanently annihilate to zero everywhere', 'تتفانى النبضتان نهائياً وتزولان للأبد'], ['Both bounce backward reversing direction', 'ترتد النبضتان للخلف'], ['Their amplitudes halve permanently due to collision', 'تتناقص سعتهما للنصف للأبد']], 'By linear wave superposition, waves cancel only during momentary overlap and pass right through undamaged.', 'مبدأ التراكب الخطي يسمح بمرور النبضات خلال بعضها دون تشويه دائم بعد تجاوز منطقة التلاقي.', ['Superposition alters net y only while pulses overlap.', 'التداخل يؤثر لحظياً في منطقة الالتقاء فقط.', 'After passing, each wave carries its original energy onward.']],
    ['hard', 'At an optical boundary from air into water, why does an incident ray perpendicular to the surface (θ₁ = 0°) pass straight without bending even though speed drops?', 'عند سقوط شعاع ضوئي عمودياً على سطح الماء (زاوية السقوط صفر)، لماذا ينفذ دون انحراف رغم انخفاض سرعته؟', 'Snell’s law gives n₁ sin 0° = n₂ sin θ₂ → θ₂ = 0° because all parts of the wavefront slow simultaneously', 'لأن قانون سنيل يعطي زاوية انكسار صفراً إذ تتباطأ كامل جبهة الموجة في اللحظة نفسها', [['Water refractive index becomes 1.00 for vertical rays', 'يصبح معامل انكسار الماء ١ للزوايا العمودية'], ['Light speed stays at c along the vertical axis', 'تبقى سرعة الضوء ثابتة عمودياً'], ['Reflected energy cancels all refraction forces', 'تلغي الطاقة المنعكسة قوى الانكسار']], 'Bending occurs only when one edge of a wavefront enters the slower medium before the other; at 0° the entire front slows in unison.', 'يحدث الانحراف فقط عندما يسبق طرف جبهة الموجة الطرف الآخر في التباطؤ، أما عمودياً فتتباطأ الجبهة كلها معاً.', ['Plug θ₁ = 0° into n₁ sin θ₁ = n₂ sin θ₂.', 'عوّض بزاوية سقوط صفر في قانون سنيل.', 'Wave speed still drops to c/n even though angle stays 0°.']],
    ['hard', 'If you cut the bottom half of a converging lens and cover it with black tape, what happens to the real image projected on a screen?', 'إذا غُطّي النصف السفلي من عدسة محدبة بشريط أسود معتم، فماذا يحدث للصورة الحقيقية المتكونة على الشاشة؟', 'The full complete image remains visible, only reduced to half brightness', 'تبقى الصورة كاملة واضحة لكن سطوعها ينخفض إلى النصف فقط', [['The bottom half of the image vanishes completely', 'يختفي النصف السفلي من الصورة تماماً'], ['The top half of the image vanishes due to inversion', 'يختفي النصف العلوي لأن الصورة مقلوبة'], ['The image shrinks to half size on the screen', 'يصغر حجم الصورة إلى النصف']], 'Every point on the object radiates light across the entire lens; the uncovered top half still refracts complete rays from every object point.', 'كل نقطة من الجسم ترسل أشعة تمر عبر كامل سطح العدسة، فيرسم النصف المكشوف الصورة كاملة بإضاءة أقل.', ['Trace rays from top and bottom of object through top half of lens.', 'تتبع مسار الأشعة من طرفي الجسم عبر النصف العلوي للعدسة.', 'Fewer rays reach screen → dimmer, yet complete image.']],
    ['hard', 'Why does an observer moving perpendicular (transverse) across a stationary siren line detect virtually no first-order Doppler shift at the closest passing point?', 'لماذا لا يرصد مراقب يتحرك عمودياً على خط البصر مع صفارة ثابتة أي انزياح دوبلر لحظة مروره بأقرب نقطة؟', 'At closest approach the radial velocity component toward or away from the source is zero', 'لأن المركبة القطرية للسرعة باتجاه المصدر أو بعيداً عنه تنعدم لحظياً عند أقرب نقطة', [['Sound waves cannot diffract laterally', 'لأن الموجات الصوتية لا تحيد جانبياً'], ['Sound speed increases along transverse paths', 'تزداد سرعة الصوت عرضياً'], ['Frequency doubles and cancels period shift', 'يتضاعف التردد فيلغي الانزياح']], 'Classical acoustic Doppler shift depends exclusively on the radial velocity component changing source-observer separation.', 'يعتمد انزياح دوبلر الصوتي الكلاسيكي على سرعة الاقتراب أو الابتعاد على خط البصر، وهي صفر لحظة التعامد.', ['Check v_radial = v cos 90° at closest passing.', 'تحقق من مركبة السرعة على خط الواصل بين المصدر والمراقب.', 'Radial distance rate dr/dt = 0 at minimum distance.']],
    ['hard', 'A single slit diffraction pattern is produced using red laser light. If you replace the laser with blue light without moving the slit or screen, how does the central bright band change?', 'أُجريت تجربة حيود الشق المفرد بليزر أحمر ثم استُبدل بليزر أزرق دون تغيير الشق أو الشاشة. كيف يتغير الهدب المركزي المضيء؟', 'It becomes noticeably narrower because blue wavelength is shorter', 'يضيق الهدب المركزي بوضوح لقصر الطول الموجي للضوء الأزرق', [['It widens significantly due to higher photon energy', 'يتسع كثيراً لارتفاع طاقة الفوتون'], ['It remains identical since slit width did not change', 'يبقى ثابتاً لثبات عرض الشق'], ['It turns completely dark at the center axis', 'يصير مظلماً تماماً في المركز']], 'Angular width scales as λ/a; shorter blue wavelength diffracts less, narrowing the central maximum.', 'يتناسب عرض هدب الحيود طردياً مع الطول الموجي؛ فقصر موجة الأزرق يقلل الحيود ويضيق الهدب المركزي.', ['Check sin θ = λ / a for first diffraction minimum.', 'استخدم علاقة الهدب المظلم الأول \\(\\sin\\theta = \\lambda/a\\).', 'Blue has shorter λ than red.']],
    ['hard', 'In a thin-film anti-reflective lens coating (n_air < n_coat < n_glass), what phase shifts occur at the top and bottom coating reflections?', 'في طلاء منع الانعكاس على العدسات (معامل الهواء < الطلاء < الزجاج)، ما تغير الطور الحادث عند السطحين العلوي والسفلي؟', 'Both top and bottom reflections undergo a λ/2 (π) phase inversion', 'يحدث انقلاب طور نصف موجة عند السطحين العلوي والسفلي كليهما', [['Neither surface shifts wave phase', 'لا يحدث أي انقلاب طور عند السطحين'], ['Only top surface shifts phase by λ/2', 'ينقلب الطور عند السطح العلوي فقط'], ['Bottom surface shifts by full wavelength λ', 'ينقلب الطور عند السطح السفلي بموجة كاملة']], 'Both interfaces step up to a higher index (1.0→1.38 and 1.38→1.52), giving two equal λ/2 phase inversions that cancel relative shift.', 'كلا السطحين يعكسان الضوء عن وسط أكبر معامل انكسار، فينقلب الطور في الانعكاسين معاً.', ['Compare n_air vs n_coat and n_coat vs n_glass.', 'قارن معاملات الانكسار عند العبور من طبقة لأخرى.', 'Hard reflection (low n → high n) always flips π.']],
    ['hard', 'Why does a hollow glass sphere filled with air placed underwater act like a diverging lens even though its glass shape looks convex?', 'لماذا تعمل كرة زجاجية مملوءة بالهواء ومغمورة تحت الماء كعدسة مفرقة رغم شكلها الكروي المحدب؟', 'Light inside air travels faster (lower n) than surrounding water, reversing Snell bending outward', 'لأن معامل انكسار الهواء بالداخل أقل من الماء المحيط فتنكسر الأشعة مبتعدة للخارج', [['Water turns glass opaque to central rays', 'الماء يحجب الأشعة المركزية'], ['Air inside increases speed above c', 'الهواء يرفع السرعة فوق سرعة الضوء'], ['Surface tension flattens the curved glass boundary', 'التوتر السطحي يسطح الكرة']], 'Convex lenses converge only when n_lens > n_surrounding; when n_air < n_water, curved refraction reverses from converging to diverging.', 'تجميع العدسة المحدبة يتطلب أن يكون معامل انكسار مادتها أكبر من الوسط المحيط؛ وبانعكاس الشرط ينعكس سلوكها.', ['Compare n_inside (1.00) with n_outside (1.33).', 'قارن معامل انكسار داخل الفقاعة بالوسط المحيط.', 'Lower interior n reverses lens focal sign.']],
    ['hard', 'A standing wave forms on a stretched copper wire of length L. If wire tension quadruples while length and mass stay fixed, how do resonant frequencies change?', 'تتكون موجة موقوفة على سلك نحاسي مشدود طوله L. إذا تضاعفت قوة الشد ٤ مرات مع ثبات الطول والكتلة، فكيف تتغير ترددات الرنين؟', 'All resonant harmonic frequencies double (2×)', 'تتضاعف جميع ترددات الرنين مرتين', [['All harmonic frequencies quadruple (4×)', 'تتضاعف ٤ مرات'], ['Frequencies drop in half', 'تنخفض إلى النصف'], ['Only the fundamental changes while overtones stay fixed', 'يتغير الأساسي فقط']], 'Wave speed v = √(F_T/μ) doubles when F_T quadruples, doubling every harmonic f_n = nv/(2L).', 'تتضاعف سرعة الموجة على الوتر بمقدار جذر ٤ أي مرتين، فتتضاعف جميع الترددات الرنينية.', ['Write v = sqrt(F_T / μ) and f_n = n v / (2L).', 'اربط سرعة الوتر بجذر الشد والتردد بالسرعة.', 'Compute √4 = 2.']],
    ['hard', 'Why do musicians tune string instruments slightly higher after warming up in a cool concert hall, whereas wind instruments sharpen in pitch as warm breath heats the air inside?', 'لماذا يرتفع تردد رنين الآلات الهوائية عندما يسخن الهواء بداخلها أثناء العزف؟', 'Sound speed v in warm air rises (∝ √T_K), raising resonant frequency f = v/(2L) for fixed tube length', 'لأن سرعة الصوت في الهواء الدافئ تزداد فتزيد الترددات الرنينية للأنبوب الثابت الطول', [['Warm air increases pipe length significantly enough to raise pitch', 'تمدد الأنبوب يرفع التردد'], ['Cold air increases atmospheric wavelength infinitely', 'الهواء البارد يطيل الموجة إلى اللانهاية'], ['Warm breath lowers acoustic amplitude', 'تخفض الحرارة سعة الصوت']], 'Gas speed of sound scales as √T_K; warmer air inside the flute speeds up waves across fixed tube length L, sharpening frequency.', 'تزداد سرعة الصوت في الغاز بارتفاع درجة حرارته بالكلفن، ومع ثبات طول الأنبوب يرتفع التردد طردياً مع السرعة.', ['Relate sound speed in gas to Kelvin temperature T.', 'تذكر تغير سرعة الصوت في الهواء مع درجة الحرارة.', 'Check f = v / (2L) when v increases.']],
    ['hard', 'What physical mechanism causes beats when two musical notes of 440 Hz and 443 Hz play simultaneously?', 'ما الآلية الفيزيائية التي تولد الضربات الصوتية عند عزف نغمتين بتردد ٤٤٠ هرتز و٤٤٣ هرتز معاً؟', 'Alternating constructive and destructive interference in time as relative phase cycles smoothly', 'تناوب التداخل البناء والهدام زمنياً نتيجة تغير فرق الطور الدوري بين الموجتين', [['Permanent cancellation of both sound waves everywhere', 'تلاشي الموجتين نهائياً في كل مكان'], ['Refraction bouncing waves between walls', 'انكسار الموجات بين الجدران'], ['Nonlinear frequency multiplication to 883 Hz', 'تضاعف التردد إلى ٨٨٣ هرتز']], 'Slightly different frequencies drift gradually in and out of phase 3 times per second, modulating amplitude envelope.', 'اختلاف الترددين البسيط يجعل الموجتين تتفقان وتتعاندان في الطور بشكل دوري بمعدل ٣ مرات بالثانية.', ['Think of superposition of two slightly detuned cosine waves.', 'فكّر في تراكب موجتين متقاربتين في التردد بمرور الزمن.', 'Beats represent temporal interference modulation.']],
    ['hard', 'When observing an object submerged at the bottom of a swimming pool straight down from air above, why does the pool appear shallower than its true depth?', 'عند النظر عمودياً من الهواء إلى جسم في قاع مسبح، لماذا يبدو القاع أقرب للسطح من عمقه الحقيقي؟', 'Light rays exiting water bend away from the normal, causing backward extensions to intersect higher (d_app = d_real / n)', 'لأن الأشعة الخارجة من الماء تنكسر مبتعدة عن العمودي فتلتقي امتداداتها عند عمق ظاهري أقل', [['Water reflects all light downward making objects shrink', 'الماء يعكس الضوء للأسفل'], ['Light speeds up inside water and bends toward normal', 'تزداد سرعة الضوء في الماء فينكسر مقترباً'], ['Atmospheric pressure compresses light rays vertically', 'الضغط الجوي يضغط الأشعة رأسياً']], 'Rays exiting denser water bend away from normal; the eye traces straight virtual extensions back to apparent depth d/n.', 'تنكسر الأشعة الخارجة إلى الهواء مبتعدة عن العمودي فتتراءى للعين من نقطة أقرب إلى السطح.', ['Sketch two rays diverging slightly from a coin on the pool floor into air.', 'ارسم شعاعين خارجين من القاع إلى الهواء.', 'Extend refracted air rays straight backward into water.']],
    ['hard', 'If the focal length of a camera lens is 50 mm and it focuses clearly on a distant mountain, where does the camera sensor sit?', 'إذا كان البعد البؤري لعدسة كاميرا ٥٠ ملم وتلتقط صورة واضحة لجبل بعيد جداً، فأين يقع المستشعر؟', 'At the focal plane 50 mm behind the lens', 'عند المستوى البؤري على بُعد ٥٠ ملم خلف العدسة', [['At 2f = 100 mm behind the lens', 'على بُعد ١٠٠ ملم عند ضعف البؤرة'], ['Inside the focal plane at 25 mm', 'قبل البؤرة عند ٢٥ ملم'], ['Infinitely far behind the camera', 'على بُعد لا نهائي خلف الكاميرا']], 'Parallel rays from distant objects (d_o → ∞) make 1/d_o → 0, focusing cleanly at d_i = f = 50 mm.', 'الأجسام البعيدة جداً ترسل أشعة متوازية تتجمع تماماً في البؤرة على مسافة ٥٠ ملم.', ['Let d_o → ∞ in 1/f = 1/d_o + 1/d_i.', 'ضع بُعد الجسم يؤول للانهاية في معادلة العدسة.', '1/∞ = 0 leaves d_i = f.']],
    ['hard', 'How many distinct images appear between two flat mirrors hinged together at a 60° angle for a candle placed asymmetrically inside?', 'كم عدد الصور المتكونة لشمعة موضوعة بين مرآتين مستويتين تحصران بينهما زاوية ٦٠°؟', '5 images', '٥ صور', [['2 images', 'صورتان'], ['3 images', '٣ صور'], ['6 images', '٦ صور']], 'Symmetric reflection formula N = 360°/θ − 1 gives 360/60 − 1 = 5 distinct virtual images.', 'يحسب عدد الصور في المرايا المتقابلة بزاوية عبر العلاقة \\(360/\\theta - 1\\) فيساوي ٥ صور.', ['Apply mirror-angle image count formula 360°/θ − 1.', 'استخدم صيغة عدد الصور بين مرآتين \\(360/\\theta - 1\\).', 'Compute 360/60 − 1.']],
    ['hard', 'A pendulum clock keeps exact time on Earth. What happens if the clock is carried up to a high mountain peak where g decreases slightly?', 'ساعة بندولية تضبط الوقت بدقة عند سطح البحر. ماذا يحدث لها عند نقلها إلى قمة جبل مرتفع حيث يقل تسارع الجاذبية g قليلاً؟', 'Each tick takes longer (period increases), so the clock runs slow and loses time', 'يطول الزمن الدوري لكل ذبذبة فتتأخر الساعة عن الوقت الصحيح', [['Period shortens so the clock runs fast', 'يقصر الزمن الدوري فتتقدم الساعة'], ['Period stays unchanged because bob mass is constant', 'تبقى دقيقة لثبات الكتلة'], ['The pendulum stops swinging once g drops below 9.8', 'تتوقف عن التأرجح تماماً']], 'Since T = 2π √(L/g), lowering g increases period T, making each second take longer than real time.', 'انخفاض الجاذبية في المرتفعات يطيل الزمن الدوري للبندول فتتباطأ حركة العقارب وتتأخر الساعة.', ['Check T = 2π √(L/g) when g decreases.', 'تأمل تغير الزمن الدوري عند نقصان g في المقام.', 'Longer period per tick = clock runs slow.']],
  ];

  ch4Concepts.forEach(([diff, qEn, qAr, ansEn, ansAr, dist, solEn, solAr, [h0, h1, h2]], ci) => {
    const hintsAr = [h1, 'تحقق من إشارة البعد البؤري أو شروط التداخل والموجات الموقوفة.', 'تأكد من ثبات التردد عند عبور الحدود بين الأوساط.'];
    const hintsEn = [h0, h2, 'Check boundary conditions and optical sign rules carefully.'];
    let fig = {};
    if (ci % 4 === 0) {
      fig = H.figVenn(
        `EST Wave Properties Overlap #${ci + 1}`,
        `تصنيف خصائص الموجات (${ci + 1})`,
        'Mechanical Waves', 'موجات ميكانيكية', 'EM Waves', 'موجات كهرومغناطيسية', 2, 2, 4, 0
      );
    }
    push({ difficulty: diff, qEn, qAr, ansEn, ansAr, dist, solEn, solAr, hintsEn, hintsAr, sympy_cert: null, ...fig }, 'wav-concept');
  });

  return finalizeChapter('e2p', EST2_DOMAINS, 'est2phys-waves-optics', out);
}
