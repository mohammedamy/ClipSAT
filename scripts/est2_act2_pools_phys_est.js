'use strict';

const H = require('./est2_act2_sci_bank_helpers');
const { EST2PHYS_DOMAINS } = require('./est2_act2_curr_phys');

function roundNice(val, dp = 6) {
  if (Math.abs(val) < 1e-12) return 0;
  const f = Math.pow(10, dp);
  return Math.round(val * f) / f;
}

function makeExactCert(exprPy, val) {
  const r = roundNice(val, 6);
  if (Number.isInteger(r)) return H.makeSympyIntCert(exprPy, r);
  const scale = 1000000;
  const num = Math.round(r * scale);
  const g = H.gcd(num, scale);
  return H.makeSympyRatCert(exprPy, num / g, scale / g);
}

function makeUniqueAlts(val, cands) {
  const rv = roundNice(val, 6);
  const used = [rv];
  const out = [];
  const tryAdd = (raw) => {
    if (out.length >= 3) return;
    const c = roundNice(raw, 6);
    if (!Number.isFinite(c) || c <= 0) return;
    if (used.some((u) => Math.abs(u - c) < 1e-6)) return;
    used.push(c);
    const tex = `\\(${c}\\)`;
    out.push([tex, tex]);
  };
  for (const c of cands) tryAdd(c);
  const step = Number.isInteger(rv) ? Math.max(1, Math.round(Math.abs(rv) * 0.1) || 1) : 0.5;
  for (let m = 1; out.length < 3 && m < 50; m++) {
    tryAdd(rv + m * step);
    if (out.length < 3) tryAdd(rv - m * step);
  }
  return out;
}

function finalizeChapter(chId, items) {
  if (items.length !== 160) {
    throw new Error(`${chId}: expected 160 items, got ${items.length}`);
  }
  const counts = { easy: 0, medium: 0, hard: 0 };
  items.forEach((it) => { counts[it.spec.difficulty]++; });
  if (counts.easy !== 54 || counts.medium !== 53 || counts.hard !== 53) {
    throw new Error(`${chId}: invalid difficulty split ${JSON.stringify(counts)}`);
  }
  return items.map(({ spec, sub }, idx) => {
    const fn = spec.val != null ? H.makeSciNum : H.makeSciConcept;
    return fn('e2p', EST2PHYS_DOMAINS, true, chId, idx, sub, spec);
  });
}

// Note: k=0 ALWAYS pairs with table-style opener; k=1 ALWAYS pairs with graph/curve-style opener;
// k=2..7 NEVER mention table/graph/curve unless explicitly attaching a chart/diagram.
const EST_OPEN_NOFIG = [
  (a, c) => `During an EST II engineering trial, ${a} operates ${c}:`,
  (a, c) => `Telemetry sensors monitoring ${a} ${c} log these conditions:`,
  (a, c) => `Consider a field test in which ${a} functions ${c}:`,
  (a, c) => `Metrology engineers testing ${a} ${c} record the parameters below:`,
  (a, c) => `In an instrumented run involving ${a} ${c},`,
  (a, c) => `A precision benchmark places ${a} ${c} under the conditions stated:`,
];

const EST_OPEN_NOFIG_AR = [
  (a, c) => `خلال تجربة هندسية يعمل فيها ${a} ${c}،`,
  (a, c) => `سجّلت مستشعرات القياس لحركة ${a} ${c} المعطيات التالية:`,
  (a, c) => `افترض اختباراً ميدانياً يعمل فيه ${a} ${c} وفق الآتي:`,
  (a, c) => `يرصد مهندسو القياس أثناء تشغيل ${a} ${c} القيم الآتية:`,
  (a, c) => `في تشغيل معاير يشمل ${a} ${c}،`,
  (a, c) => `يضع اختبار أداء دقيق ${a} ${c} تحت الشروط الآتية:`,
];

function getEstOpener(k, figKind, aEn, aAr, cEn, cAr) {
  if (figKind === 'table') {
    return {
      en: k === 0
        ? `Consulting the calibration table logged for ${aEn} ${cEn},`
        : `Referring to the benchmark data table recorded on ${aEn} ${cEn},`,
      ar: k === 0
        ? `بالرجوع إلى جدول المعايرة المسجل لـ ${aAr} ${cAr}،`
        : `وفق جدول البيانات القياسية المرصود لـ ${aAr} ${cAr}،`,
    };
  }
  if (figKind === 'graph') {
    return {
      en: k === 1
        ? `As illustrated on the plotted curve for ${aEn} ${cEn},`
        : `Inspecting the diagnostic graph captured while ${aEn} runs ${cEn},`,
      ar: k === 1
        ? `كما يظهر في المنحنى البياني المرسوم لـ ${aAr} ${cAr}،`
        : `من قراءة الرسم البياني التشخيصي أثناء عمل ${aAr} ${cAr}،`,
    };
  }
  if (figKind === 'bars') {
    return {
      en: `Inspecting the parameter bar chart logged for ${aEn} ${cEn},`,
      ar: `بفحص مخطط الأعمدة البياني لمعطيات ${aAr} ${cAr}،`,
    };
  }
  if (figKind === 'pie') {
    return {
      en: `From the pie breakdown chart recorded for ${aEn} ${cEn},`,
      ar: `من المخطط الدائري المسجل لتوزيع قيم ${aAr} ${cAr}،`,
    };
  }
  if (figKind === 'numberline') {
    return {
      en: `Reading the labeled number line axis for ${aEn} ${cEn},`,
      ar: `من قراءة خط الأعداد المرقّم لـ ${aAr} ${cAr}،`,
    };
  }
  if (figKind === 'triangle') {
    return {
      en: `From the right-triangle vector diagram drawn for ${aEn} ${cEn},`,
      ar: `من مخطط المثلث القائم المرسوم لـ ${aAr} ${cAr}،`,
    };
  }
  if (figKind === 'circle') {
    return {
      en: `Referring to the circular path diagram for ${aEn} ${cEn},`,
      ar: `من مخطط المسار الدائري الموضح لـ ${aAr} ${cAr}،`,
    };
  }
  const idx = (k - 2 + 6) % 6;
  return {
    en: EST_OPEN_NOFIG[idx](aEn, cEn),
    ar: EST_OPEN_NOFIG_AR[idx](aAr, cAr),
  };
}

const EST_ASKS = [
  (w, u) => `Calculate ${w} in ${u}.`,
  (w, u) => `What is ${w}, expressed in ${u}?`,
  (w, u) => `Determine the resulting value of ${w} in ${u}.`,
  (w, u) => `Compute the numerical magnitude of ${w} in ${u}.`,
  (w, u) => `Find ${w} in ${u} with scientific-calculator precision.`,
  (w, u) => `Evaluate ${w} cleanly in ${u}.`,
  (w, u) => `Which value in ${u} equals ${w}?`,
  (w, u) => `Report the calculated magnitude for ${w} in ${u}.`,
];

const EST_ASKS_AR = [
  (w, u) => `احسب ${w} بوحدة ${u}.`,
  (w, u) => `ما مقدار ${w} بوحدة ${u}؟`,
  (w, u) => `حدد القيمة الناتجة لمقدار ${w} بوحدة ${u}.`,
  (w, u) => `أوجد القيمة العددية لـ ${w} بوحدة ${u}.`,
  (w, u) => `استخرج ${w} بوحدة ${u} باستخدام الحاسبة العلمية.`,
  (w, u) => `قيّم مقدار ${w} بوحدة ${u}.`,
  (w, u) => `أي قيمة بوحدة ${u} تساوي ${w}؟`,
  (w, u) => `سجل الناتج المحسوب لـ ${w} بوحدة ${u}.`,
];

function tbl(capEn, capAr, hEn, hAr, rEn, rAr) {
  return H.figTable(capEn, capAr, hEn, hAr, rEn, rAr);
}

function pushConcepts(out, arr, vennLabelPair, chTag) {
  arr.forEach(([diff, qEn, qAr, ansEn, ansAr, dist, solEn, solAr, [h0, h1, h2], optFig], ci) => {
    const hintsEn = [h0, h2, 'Verify physical definitions, conservation principles, and SI units.'];
    const hintsAr = [h1, 'تحقق من اتساق المبدأ الفيزيائي واتجاهات الكميات المتجهة.', 'تأكد من صحة الوحدات الفيزيائية قبل اعتماد الخيار.'];
    let fig = optFig || {};
    if (!optFig && ci % 7 === 0) {
      const k = Math.floor(ci / 7) + 1;
      fig = H.figVenn(
        `${chTag} Concept Overlap Matrix #${k}`,
        `تصنيف المفاهيم الفيزيائية (${chTag}-${k})`,
        vennLabelPair[0], vennLabelPair[1], vennLabelPair[2], vennLabelPair[3],
        k + 1, k + 2, k + 3, k
      );
      qEn = `${qEn} (Contrast the concept domains classified in the Venn diagram.)`;
      qAr = `${qAr} (قارن بين المجموعتين في شكل فن التوضيحي.)`;
    }
    out.push({
      sub: `${chTag.toLowerCase()}-concept`,
      spec: { difficulty: diff, qEn, qAr, ansEn, ansAr, dist, solEn, solAr, hintsEn, hintsAr, sympy_cert: null, ...fig },
    });
  });
}

// ── Ch 1: Kinematics, Vectors & Projectiles ───────────────────────────────────
function buildEst2Ch1() {
  const out = [];
  const push = (spec, sub) => out.push({ sub, spec });
  const actors = [
    ['a maglev test shuttle', 'مكوك اختبار مغناطيسي', 'on an enclosed linear track', 'على مسار خطي مغلق'],
    ['an autonomous launch sled', 'زلاجة إطلاق ذاتية', 'along a flat desert test strip', 'على مدرج صحراوي مستوٍ'],
    ['a robotic gantry trolley', 'عربة رافعة روبوتية', 'across a calibrated steel rail', 'على سكة فولاذية معايرة'],
    ['an electric freight engine', 'قاطرة شحن كهربائية', 'along a straight rail corridor', 'في ممر سكك مستقيم'],
    ['a wind-tunnel test carriage', 'عربة نفق هوائي', 'inside an instrumentation bay', 'داخل منصة قياس هوائية'],
    ['a parcel sorting carrier', 'مركبة فرز آلية', 'between laser timing gates', 'بين بوابتين ليزريتين'],
    ['an aerospace braking bogie', 'عربة كبح فضائية', 'along a dry concrete runway', 'على مدرج خرساني جاف'],
    ['a precision servo glider', 'منزلقة سيرفو دقيقة', 'over an air-bearing bench', 'فوق منضدة هوائية مصقولة'],
  ];

  // 1. Easy: v_f = v_0 + a*t
  for (let k = 0; k < 8; k++) {
    const v0 = 4.5 + k * 1.5;
    const a = 1.5 + (k % 4) * 0.5;
    const t = 4 + (k % 3) * 2;
    const vf = roundNice(v0 + a * t);
    const [aE, aA, cE, cA] = actors[k];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : (k === 2 ? 'bars' : 'none'));
    const op = getEstOpener(k, fKind, aE, aA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`EST Ch1 Velocity Log (${k})`, `جدول معايرة السرعة (${k})`, ['Metric', 'Value'], ['المتغير', 'القيمة'], [['Initial v0 (m/s)', String(v0)], ['Accel a (m/s^2)', String(a)], ['Time t (s)', String(t)]], [['السرعة الابتدائية', String(v0)], ['التسارع', String(a)], ['الزمن', String(t)]])
      : fKind === 'graph'
        ? H.figPlot(`Velocity-Time Ramp (${v0} + ${a}t)`, `منحنى السرعة والزمن`, [0, t + 1], [0, vf + 4], [`${v0} + ${a}*x`], [[0, v0]])
        : fKind === 'bars'
          ? H.figBars(`Motion Run Inputs (Trial E1-${k})`, `معطيات التسارع (${k})`, ['v0', 'a', 't'], ['الابتدائية', 'التسارع', 'الزمن'], [v0, a, t])
          : {};
    const midEn = k % 2 === 0
      ? `initial velocity is \\(v_0 = ${v0}\\text{ m/s}\\) while maintaining constant acceleration \\(a = ${a}\\text{ m/s}^2\\) for \\(t = ${t}\\text{ s}\\)`
      : `it accelerates uniformly at \\(a = ${a}\\text{ m/s}^2\\) over \\(t = ${t}\\text{ s}\\) starting from \\(v_0 = ${v0}\\text{ m/s}\\)`;
    const midAr = k % 2 === 0
      ? `تبلغ سرعتها الابتدائية \\(v_0 = ${v0}\\text{ m/s}\\) بتسارع منتظم \\(a = ${a}\\text{ m/s}^2\\) لمدة \\(t = ${t}\\text{ s}\\)`
      : `تتسارع بانتظام بمعدل \\(a = ${a}\\text{ m/s}^2\\) خلال \\(t = ${t}\\text{ s}\\) انطلاقاً من \\(v_0 = ${v0}\\text{ m/s}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('its final speed', '\\(\\text{m/s}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('السرعة النهائية', '\\(\\text{m/s}\\)')}`,
      val: vf,
      alts: makeUniqueAlts(vf, [v0 + a + t, a * t, vf + 3, vf - 2]),
      solEn: `Apply \\(v_f = v_0 + at = ${v0} + (${a})(${t}) = ${vf}\\text{ m/s}\\).`,
      solAr: `بتطبيق معادلة السرعة والزمن \\(v_f = v_0 + at = ${v0} + (${a})(${t}) = ${vf}\\text{ m/s}\\).`,
      hintsEn: ['Recall v_f = v_0 + a t for constant acceleration.', `Multiply ${a} by ${t}, then add ${v0}.`, 'Check that final speed exceeds initial speed.'],
      hintsAr: ['استخدم معادلة الحركة الأولى \\(v_f = v_0 + at\\).', `اضرب التسارع \\(${a}\\) في الزمن \\(${t}\\) ثم أضف \\(${v0}\\).`, 'تأكد أن السرعة تزداد لأن التسارع موجب.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(v0 * 10)},10) + sp.Rational(${Math.round(a * 10)},10)*(${t})`, vf),
      ...fig,
    }, 'kin-vf');
  }

  // 2. Easy: d = v0*t + 0.5*a*t^2
  for (let k = 0; k < 8; k++) {
    const v0 = 2.5 + k * 0.5;
    const a = 1.2 + (k % 4) * 0.4;
    const t = 5;
    const d = roundNice(v0 * t + 0.5 * a * t * t);
    const [aE, aA, cE, cA] = actors[(k + 2) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, aE, aA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`EST Ch1 Distance Log (${k})`, `جدول الإزاحة (${k})`, ['v0 (m/s)', 'a (m/s^2)', 't (s)'], ['السرعة الأولية', 'التسارع', 'الزمن'], [[String(v0), String(a), String(t)]], [[String(v0), String(a), String(t)]])
      : fKind === 'graph'
        ? H.figPlot(`Quadratic Position Curve (${v0}t + ${0.5 * a}t^2)`, `منحنى الموقع التربيعي`, [0, t + 1], [0, d + 5], [`${v0}*x + ${0.5 * a}*x*x`], [[0, 0]])
        : {};
    const midEn = k % 2 === 0
      ? `motion begins at \\(${v0}\\text{ m/s}\\) with constant acceleration \\(a = ${a}\\text{ m/s}^2\\) over \\(t = ${t}\\text{ s}\\)`
      : `for \\(${t}\\text{ s}\\) the vehicle accelerates steadily at \\(${a}\\text{ m/s}^2\\) from an entry speed of \\(${v0}\\text{ m/s}\\)`;
    const midAr = k % 2 === 0
      ? `تبدأ الحركة بسرعة \\(${v0}\\text{ m/s}\\) وبتسارع ثابت \\(a = ${a}\\text{ m/s}^2\\) خلال \\(t = ${t}\\text{ s}\\)`
      : `تتسارع المركبة لمدة \\(${t}\\text{ s}\\) بمعدل \\(${a}\\text{ m/s}^2\\) من سرعة ابتدائية \\(${v0}\\text{ m/s}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('total linear displacement', '\\(\\text{m}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الإزاحة الكلية المقطوعة', '\\(\\text{m}\\)')}`,
      val: d,
      alts: makeUniqueAlts(d, [v0 * t + a * t * t, v0 * t + 0.5 * a * t, d + 6, d - 4]),
      solEn: `Compute \\(\\Delta x = v_0 t + \\frac{1}{2}at^2 = (${v0})(${t}) + 0.5(${a})(${t}^2) = ${d}\\text{ m}\\).`,
      solAr: `بتطبيق \\(\\Delta x = v_0 t + \\frac{1}{2}at^2 = (${v0})(${t}) + 0.5(${a})(${t}^2) = ${d}\\text{ m}\\).`,
      hintsEn: ['Use Δx = v_0 t + ½ a t².', 'Square t before multiplying by 0.5 a.', 'Sum the steady-velocity and acceleration terms.'],
      hintsAr: ['استخدم معادلة الإزاحة والزمن.', 'ربّع الزمن أولاً ثم اضربه في نصف التسارع.', 'اجمع الحدين للحصول على الإزاحة الكلية.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(v0 * 10)},10)*(${t}) + sp.Rational(1,2)*sp.Rational(${Math.round(a * 10)},10)*(${t})**2`, d),
      ...fig,
    }, 'kin-disp');
  }

  // 3. Easy: km/h -> m/s
  for (let k = 0; k < 8; k++) {
    const ms = 12.5 + k * 2.5;
    const kmh = roundNice(ms * 3.6);
    const [aE, aA, cE, cA] = actors[(k + 3) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, aE, aA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`EST Speed Unit Log (${k})`, `جدول تحويل السرعة (${k})`, ['Reading (km/h)', 'Target Unit'], ['القراءة كم/س', 'الوحدة المطلوبة'], [[String(kmh), 'm/s']], [[String(kmh), 'م/ث']])
      : fKind === 'bars'
        ? H.figBars(`Cruise Speed Gauge (${kmh} km/h)`, `مقياس سرعة الطريق (${kmh})`, ['Speed (km/h)', 'Factor 3.6'], ['السرعة', 'معامل التحويل'], [kmh, 3.6])
        : {};
    const midEn = k % 2 === 0
      ? `radar records a steady cruising speed of \\(${kmh}\\text{ km/h}\\)`
      : `dashboard telemetry reads \\(${kmh}\\text{ km/h}\\) in standard highway units`;
    const midAr = k % 2 === 0
      ? `يسجل الرادار سرعة ثابتة مقدارها \\(${kmh}\\text{ km/h}\\)`
      : `تُظهر لوحة القياس سرعة مقدارها \\(${kmh}\\text{ km/h}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('this equivalent speed in SI units', '\\(\\text{m/s}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('هذه السرعة بوحدة', '\\(\\text{m/s}\\)')}`,
      val: ms,
      alts: makeUniqueAlts(ms, [roundNice(kmh / 10, 2), roundNice(kmh * 3.6, 1), ms + 5, ms - 3]),
      solEn: `Divide \\(\\text{km/h}\\) by \\(3.6\\): \\(v = \\frac{${kmh}}{3.6} = ${ms}\\text{ m/s}\\).`,
      solAr: `نقسم السرعة بوحدة \\(\\text{km/h}\\) على \\(3.6\\): \\(v = \\frac{${kmh}}{3.6} = ${ms}\\text{ m/s}\\).`,
      hintsEn: ['1 km = 1000 m and 1 hour = 3600 s.', 'Divide km/h by 3.6 to get m/s.', 'Verify m/s is smaller numerically than km/h.'],
      hintsAr: ['الكيلومتر ١٠٠٠ متر والساعة ٣٦٠٠ ثانية.', 'اقسم القيمة على ٣٫٦ للتحويل إلى متر لكل ثانية.', 'القيمة بوحدة م/ث أصغر من كم/س.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(kmh * 10)},10) / sp.Rational(36,10)`, ms),
      ...fig,
    }, 'kin-kmh');
  }

  // 4. Easy: Orthogonal 2D vector resultant magnitude
  const vecTriples = [[6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25], [10, 24, 26], [15, 20, 25]];
  for (let k = 0; k < 8; k++) {
    const [vx, vy, vr] = vecTriples[k];
    const [aE, aA, cE, cA] = actors[(k + 4) % 8];
    const fKind = k <= 1 ? 'triangle' : (k === 4 ? 'table' : 'none');
    const op = getEstOpener(k, fKind, aE, aA, cE, cA);
    const fig = fKind === 'triangle'
      ? H.figTriangle(`Perpendicular Component Diagram #${k}`, `مثلث المركبات المتعامدة ${k}`, [[0, 0], [vx, 0], [vx, vy]], [`${vx} m/s`, `${vy} m/s`, '?'], ['', '90°', ''], 1)
      : fKind === 'table'
        ? tbl(`EST 2D Vector Table (${k})`, `جدول مركبات السرعة (${k})`, ['East v_x (m/s)', 'North v_y (m/s)', 'Resultant'], ['شرقاً', 'شمالاً', 'المحصلة'], [[String(vx), String(vy), '?']], [[String(vx), String(vy), '؟']])
        : {};
    const midEn = k % 2 === 0
      ? `navigation resolves velocity into perpendicular legs \\(v_x = ${vx}\\text{ m/s}\\) east and \\(v_y = ${vy}\\text{ m/s}\\) north`
      : `orthogonal velocity components measure \\(${vx}\\text{ m/s}\\) horizontally and \\(${vy}\\text{ m/s}\\) vertically`;
    const midAr = k % 2 === 0
      ? `تتحلل السرعة إلى مركبتين متعامدتين \\(v_x = ${vx}\\text{ m/s}\\) شرقاً و\\(v_y = ${vy}\\text{ m/s}\\) شمالاً`
      : `تبلغ المركبة الأفقية للسرعة \\(${vx}\\text{ m/s}\\) والمركبة الرأسية المتعامدة معها \\(${vy}\\text{ m/s}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the resultant speed magnitude', '\\(\\text{m/s}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('مقدار السرعة المحصلة', '\\(\\text{m/s}\\)')}`,
      val: vr,
      alts: makeUniqueAlts(vr, [vx + vy, vy - vx, vr + 2, vr - 2]),
      solEn: `Apply the Pythagorean theorem: \\(v = \\sqrt{${vx}^2 + ${vy}^2} = \\sqrt{${vx * vx + vy * vy}} = ${vr}\\text{ m/s}\\).`,
      solAr: `بتطبيق فيثاغورس على المركبتين المتعامدتين: \\(v = \\sqrt{${vx}^2 + ${vy}^2} = ${vr}\\text{ m/s}\\).`,
      hintsEn: ['Perpendicular components combine via the Pythagorean norm.', 'Square both components, add them, and take the square root.', 'The resultant must exceed either single component.'],
      hintsAr: ['تُحسب محصلة متجهين متعامدين بنظرية فيثاغورس.', 'ربّع المركبتين واجمعهما ثم خذ الجذر التربيعي.', 'المحصلة أكبر من كل مركبة على حدة.'],
      sympy_cert: makeExactCert(`sp.sqrt((${vx})**2 + (${vy})**2)`, vr),
      ...fig,
    }, 'kin-vec');
  }

  // 5. Easy: Average velocity over two segments
  for (let k = 0; k < 8; k++) {
    const v1 = 10 + k * 2;
    const t1 = 4;
    const v2 = 16 + k * 2;
    const t2 = 6;
    const dTot = v1 * t1 + v2 * t2;
    const vAvg = roundNice(dTot / (t1 + t2));
    const [aE, aA, cE, cA] = actors[(k + 5) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'numberline' : 'none');
    const op = getEstOpener(k, fKind, aE, aA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Two-Leg Motion Table (${k})`, `جدول مرحلتي الحركة (${k})`, ['Leg 1', 'Leg 2'], ['المرحلة ١', 'المرحلة ٢'], [[`${v1} m/s for ${t1} s`, `${v2} m/s for ${t2} s`]], [[`${v1} لمدة ${t1} ث`, `${v2} لمدة ${t2} ث`]])
      : fKind === 'numberline'
        ? H.figNumberline(`Displacement Milestones #${k}`, `مواضع الإزاحة على المسار ${k}`, 0, dTot + 20, 40, [{ x: 0, label: 'Start' }, { x: v1 * t1, label: 'Leg1' }, { x: dTot, label: 'End' }], [{ x: 0, label: 'بداية' }, { x: v1 * t1, label: 'أول' }, { x: dTot, label: 'نهاية' }])
        : {};
    const midEn = k % 2 === 0
      ? `the carrier advances forward at \\(${v1}\\text{ m/s}\\) for \\(${t1}\\text{ s}\\) and then at \\(${v2}\\text{ m/s}\\) for \\(${t2}\\text{ s}\\)`
      : `it travels straight ahead covering \\(${t1}\\text{ s}\\) at \\(${v1}\\text{ m/s}\\) followed immediately by \\(${t2}\\text{ s}\\) at \\(${v2}\\text{ m/s}\\)`;
    const midAr = k % 2 === 0
      ? `تتقدم المركبة للأمام بسرعة \\(${v1}\\text{ m/s}\\) مدة \\(${t1}\\text{ s}\\) ثم بسرعة \\(${v2}\\text{ m/s}\\) مدة \\(${t2}\\text{ s}\\)`
      : `تقطع مساراً مستقيماً خلال \\(${t1}\\text{ s}\\) بسرعة \\(${v1}\\text{ m/s}\\) يتبعها مباشرة \\(${t2}\\text{ s}\\) بسرعة \\(${v2}\\text{ m/s}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('its time-weighted average velocity', '\\(\\text{m/s}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('السرعة المتجهة المتوسطة', '\\(\\text{m/s}\\)')}`,
      val: vAvg,
      alts: makeUniqueAlts(vAvg, [roundNice((v1 + v2) / 2, 2), v1, v2, vAvg + 2]),
      solEn: `Total displacement \\(${v1 * t1} + ${v2 * t2} = ${dTot}\\text{ m}\\) over \\(${t1 + t2}\\text{ s}\\) yields \\(v_{\\text{avg}} = \\frac{${dTot}}{${t1 + t2}} = ${vAvg}\\text{ m/s}\\).`,
      solAr: `الإزاحة الكلية \\(${dTot}\\text{ m}\\) خلال زمن كلي \\(${t1 + t2}\\text{ s}\\) تعطي \\(\\frac{${dTot}}{${t1 + t2}} = ${vAvg}\\text{ m/s}\\).`,
      hintsEn: ['Compute total displacement across both segments first.', 'Divide total displacement by total elapsed time (10 s).', 'Time-weighted average lies closer to the longer-duration speed.'],
      hintsAr: ['احسب الإزاحة في كل مرحلة واجمعهما أولاً.', 'اقسم الإزاحة الكلية على الزمن الكلي ١٠ ثوانٍ.', 'المتوسط الزمني أقرب إلى سرعة الفترة الأطول.'],
      sympy_cert: makeExactCert(`((${v1})*(${t1}) + (${v2})*(${t2})) / ((${t1}) + (${t2}))`, vAvg),
      ...fig,
    }, 'kin-avgv');
  }

  // 6. Medium: Timeless stopping/acceleration distance dx = (vf^2 - v0^2) / (2a)
  for (let k = 0; k < 8; k++) {
    const v0 = 18 + k * 3;
    const vf = 6 + (k % 3) * 3;
    const aMag = 3 + (k % 3) * 1.5;
    // Choose clean divisibility: make v0 = 12 + 4*k, vf = 4 + 2*(k%2), aMag = 2*(1 + k%2)
    const V0 = 16 + k * 4;
    const VF = 4 + (k % 2) * 4;
    const A = 2 + (k % 2) * 2;
    const dx = roundNice((V0 * V0 - VF * VF) / (2 * A));
    const [aE, aA, cE, cA] = actors[(k + 1) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, aE, aA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Braking Distance Log (${k})`, `جدول الكبح المنتظم (${k})`, ['v_i (m/s)', 'v_f (m/s)', '|a| (m/s^2)'], ['الابتدائية', 'النهائية', 'التباطؤ'], [[String(V0), String(VF), String(A)]], [[String(V0), String(VF), String(A)]])
      : fKind === 'graph'
        ? H.figPlot(`Deceleration Ramp (v0=${V0}, |a|=${A})`, `منحنى التباطؤ الخطي`, [0, Math.ceil((V0 - VF) / A) + 1], [0, V0 + 4], [`${V0} - ${A}*x`], [[0, V0]])
        : {};
    const midEn = k % 2 === 0
      ? `brakes decelerate the unit uniformly at \\(${A}\\text{ m/s}^2\\) from \\(${V0}\\text{ m/s}\\) down to \\(${VF}\\text{ m/s}\\)`
      : `uniform braking drops speed from \\(${V0}\\text{ m/s}\\) to \\(${VF}\\text{ m/s}\\) under deceleration magnitude \\(${A}\\text{ m/s}^2\\)`;
    const midAr = k % 2 === 0
      ? `تتباطأ الوحدة بانتظام بمعدل \\(${A}\\text{ m/s}^2\\) من \\(${V0}\\text{ m/s}\\) إلى \\(${VF}\\text{ m/s}\\)`
      : `ينخفض مقدار السرعة بكبح منتظم قدره \\(${A}\\text{ m/s}^2\\) من \\(${V0}\\text{ m/s}\\) حتى \\(${VF}\\text{ m/s}\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the braking distance traveled', '\\(\\text{m}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('مسافة التباطؤ المقطوعة', '\\(\\text{m}\\)')}`,
      val: dx,
      alts: makeUniqueAlts(dx, [roundNice((V0 - VF) / A, 2), roundNice((V0 * V0 + VF * VF) / (2 * A), 2), dx + 12, dx - 8]),
      solEn: `Apply \\(v_f^2 = v_0^2 + 2a\\Delta x\\) with \\(a = -${A}\\): \\(\\Delta x = \\frac{${V0}^2 - ${VF}^2}{2(${A})} = ${dx}\\text{ m}\\).`,
      solAr: `من المعادلة \\(v_f^2 = v_0^2 + 2a\\Delta x\\) نجد \\(\\Delta x = \\frac{${V0}^2 - ${VF}^2}{2(${A})} = ${dx}\\text{ m}\\).`,
      hintsEn: ['Select the timeless kinematic equation v_f² = v_0² + 2 a Δx.', 'Keep acceleration negative during braking.', 'Divide the difference of squared speeds by 2 |a|.'],
      hintsAr: ['استخدم معادلة السرعة دون زمن \\(v_f^2 = v_0^2 + 2a\\Delta x\\).', 'عوض التسارع بإشارة سالبة أثناء التباطؤ.', 'اقسم فرق مربعي السرعتين على ضعف مقدار التباطؤ.'],
      sympy_cert: makeExactCert(`((${V0})**2 - (${VF})**2) / (2*(${A}))`, dx),
      ...fig,
    }, 'kin-v2');
  }

  // 7. Medium: Free-fall height h = 0.5 * 9.8 * t^2
  for (let k = 0; k < 8; k++) {
    const t = 1.5 + k * 0.5;
    const h = roundNice(0.5 * 9.8 * t * t);
    const [aE, aA, cE, cA] = actors[(k + 6) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, aE, aA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Free-Fall Drop Log (${k})`, `جدول السقوط الحر (${k})`, ['Release Speed', 'g (m/s^2)', 'Fall Time (s)'], ['سرعة الإفلات', 'الجاذبية', 'زمن السقوط'], [['0 m/s', '9.8', String(t)]], [['٠ م/ث', '9.8', String(t)]])
      : fKind === 'graph'
        ? H.figPlot(`Free-Fall Drop Curve (g=9.8)`, `منحنى مسافة السقوط الحر`, [0, t + 1], [0, h + 5], ['4.9*x*x'], [[t, h]])
        : {};
    const midEn = k % 2 === 0
      ? `a sensor capsule drops freely from rest in vacuum (\\(g = 9.8\\text{ m/s}^2\\)) and strikes the pad after \\(${t}\\text{ s}\\)`
      : `released from rest under gravity (\\(g = 9.8\\text{ m/s}^2\\)), a calibrated probe falls vertically for \\(${t}\\text{ s}\\)`;
    const midAr = k % 2 === 0
      ? `تسقط كبسولة استشعار من السكون سقوطاً حراً (\\(g = 9.8\\text{ m/s}^2\\)) فتصل القاعدة بعد \\(${t}\\text{ s}\\)`
      : `أُفلت مجس معاير من السكون تحت الجاذبية (\\(g = 9.8\\text{ m/s}^2\\)) ليسقط رأسياً مدة \\(${t}\\text{ s}\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the vertical drop height', '\\(\\text{m}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('ارتفاع السقوط الرأسي', '\\(\\text{m}\\)')}`,
      val: h,
      alts: makeUniqueAlts(h, [roundNice(9.8 * t, 2), roundNice(9.8 * t * t, 2), h + 4.9, h - 2.45]),
      solEn: `With \\(v_0 = 0\\), \\(h = \\frac{1}{2}gt^2 = 4.9(${t})^2 = ${h}\\text{ m}\\).`,
      solAr: `بما أن السرعة الابتدائية صفر، \\(h = 4.9(${t})^2 = ${h}\\text{ m}\\).`,
      hintsEn: ['Use Δy = ½ g t² from rest.', 'Square fall time t first, then multiply by 4.9.', 'Verify units yield meters.'],
      hintsAr: ['استخدم \\(h = \\frac{1}{2}gt^2\\) عند الإفلات من السكون.', 'ربّع الزمن ثم اضربه في \\(4.9\\).', 'الناتج بوحدة المتر.'],
      sympy_cert: makeExactCert(`sp.Rational(1,2) * sp.Rational(98,10) * sp.Rational(${Math.round(t * 10)},10)**2`, h),
      ...fig,
    }, 'kin-drop');
  }

  // 8. Medium: Horizontal cliff launch range x = v0 * sqrt(2h/g)
  for (let k = 0; k < 8; k++) {
    const tDrop = 2 + (k % 4); // 2, 3, 4, 5 -> h = 19.6, 44.1, 78.4, 122.5 (exact!)
    const h = roundNice(4.9 * tDrop * tDrop);
    const vx = 12 + k * 3;
    const xRange = roundNice(vx * tDrop);
    const [aE, aA, cE, cA] = actors[(k + 7) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, aE, aA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Horizontal Cliff Launch Table (${k})`, `جدول القذف الأفقي (${k})`, ['Cliff Height (m)', 'Launch vx (m/s)', 'g (m/s^2)'], ['الارتفاع', 'السرعة الأفقية', 'الجاذبية'], [[String(h), String(vx), '9.8']], [[String(h), String(vx), '9.8']])
      : fKind === 'graph'
        ? H.figPlot(`Cliff Launch Trajectory (h=${h}m)`, `منحنى مسار القذف الأفقي`, [0, tDrop + 0.5], [0, h + 4], [`${h} - 4.9*x*x`], [[0, h]])
        : {};
    const midEn = k % 2 === 0
      ? `a projectile is launched purely horizontally at \\(${vx}\\text{ m/s}\\) off a cliff \\(${h}\\text{ m}\\) high (\\(g = 9.8\\text{ m/s}^2\\))`
      : `an apparatus fires horizontally at \\(${vx}\\text{ m/s}\\) from an elevated tower \\(${h}\\text{ m}\\) above level ground (\\(g = 9.8\\text{ m/s}^2\\))`;
    const midAr = k % 2 === 0
      ? `قُذف جسم أفقياً بسرعة \\(${vx}\\text{ m/s}\\) من حافة جرف ارتفاعه \\(${h}\\text{ m}\\) (\\(g = 9.8\\text{ m/s}^2\\))`
      : `أُطلق مقذوف أفقياً تماماً بسرعة \\(${vx}\\text{ m/s}\\) من برج ارتفاعه \\(${h}\\text{ m}\\) فوق أرض مستوية (\\(g = 9.8\\text{ m/s}^2\\))`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the horizontal landing distance from the base', '\\(\\text{m}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('المسافة الأفقية لنقطة السقوط', '\\(\\text{m}\\)')}`,
      val: xRange,
      alts: makeUniqueAlts(xRange, [vx + h, roundNice(vx * tDrop * 2, 1), xRange + 10, xRange - 6]),
      solEn: `Vertical drop time is \\(t = \\sqrt{\\frac{2(${h})}{9.8}} = ${tDrop}\\text{ s}\\), so horizontal reach equals \\(x = ${vx}(${tDrop}) = ${xRange}\\text{ m}\\).`,
      solAr: `زمن السقوط \\(t = \\sqrt{\\frac{2(${h})}{9.8}} = ${tDrop}\\text{ s}\\)، فتبلغ الإزاحة الأفقية \\(${vx} \\times ${tDrop} = ${xRange}\\text{ m}\\).`,
      hintsEn: ['Find vertical drop time first using t = sqrt(2h / g).', 'Horizontal velocity remains constant with a_x = 0.', 'Multiply v_x by the calculated drop time.'],
      hintsAr: ['احسب زمن السقوط من الارتفاع فقط عبر \\(t = \\sqrt{2h/g}\\).', 'تبقى المركبة الأفقية للسرعة ثابتة.', 'اضرب السرعة الأفقية في زمن السقوط.'],
      sympy_cert: makeExactCert(`(${vx}) * sp.sqrt(2 * sp.Rational(${Math.round(h * 100)},100) / sp.Rational(98,10))`, xRange),
      ...fig,
    }, 'kin-cliff');
  }

  // 9. Medium: Vertical apex height H = v0y^2 / (2g)
  for (let k = 0; k < 8; k++) {
    const v0y = 9.8 * (1 + k * 0.5); // 9.8, 14.7, 19.6, 24.5, 29.4, 34.3, 39.2, 44.1 -> exact H!
    const v0yClean = roundNice(v0y);
    const Hmax = roundNice((v0yClean * v0yClean) / 19.6);
    const [aE, aA, cE, cA] = actors[k];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : (k === 2 ? 'bars' : 'none'));
    const op = getEstOpener(k, fKind, aE, aA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Vertical Launch Telemetry (${k})`, `جدول الإطلاق الرأسي (${k})`, ['Initial vy (m/s)', 'g (m/s^2)', 'Apex vy'], ['السرعة الابتدائية', 'الجاذبية', 'السرعة عند القمة'], [[String(v0yClean), '9.8', '0']], [[String(v0yClean), '9.8', '0']])
      : fKind === 'graph'
        ? H.figPlot(`Vertical Altitude Curve (vy=${v0yClean})`, `منحنى الارتفاع الرأسي`, [0, (2 * v0yClean) / 9.8 + 0.5], [0, Hmax + 8], [`${v0yClean}*x - 4.9*x*x`], [[0, 0]])
        : fKind === 'bars'
          ? H.figBars(`Vertical Ascent Data #${k}`, `معطيات الصعود الرأسي ${k}`, ['v0_y (m/s)', 'g (m/s^2)'], ['السرعة الابتدائية', 'الجاذبية'], [v0yClean, 9.8])
          : {};
    const midEn = k % 2 === 0
      ? `a vertical sensor pod shoots straight upward at \\(${v0yClean}\\text{ m/s}\\) (\\(g = 9.8\\text{ m/s}^2\\))`
      : `launched vertically upward at \\(${v0yClean}\\text{ m/s}\\) under gravity (\\(g = 9.8\\text{ m/s}^2\\))`;
    const midAr = k % 2 === 0
      ? `ينطلق مجس رأسياً للأعلى بسرعة ابتدائية \\(${v0yClean}\\text{ m/s}\\) (\\(g = 9.8\\text{ m/s}^2\\))`
      : `أُطلقت كبسولة رأسياً للأعلى بسرعة \\(${v0yClean}\\text{ m/s}\\) تحت تأثير الجاذبية (\\(g = 9.8\\text{ m/s}^2\\))`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the maximum altitude reached above launch', '\\(\\text{m}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('أقصى ارتفاع يبلغه الجسم', '\\(\\text{m}\\)')}`,
      val: Hmax,
      alts: makeUniqueAlts(Hmax, [roundNice(v0yClean * 2 / 9.8, 2), roundNice(Hmax * 2, 2), Hmax + 5, Hmax - 3]),
      solEn: `At apex \\(v_y = 0\\), giving \\(H = \\frac{v_{0y}^2}{2g} = \\frac{${v0yClean}^2}{19.6} = ${Hmax}\\text{ m}\\).`,
      solAr: `تنعدم السرعة عند القمة؛ لذا \\(H = \\frac{v_{0y}^2}{2g} = \\frac{${v0yClean}^2}{19.6} = ${Hmax}\\text{ m}\\).`,
      hintsEn: ['Vertical velocity equals zero at maximum height.', 'Apply v_y² = v_0y² − 2 g H.', 'Divide v_0y² by 2g = 19.6.'],
      hintsAr: ['تنعدم السرعة الرأسية لحظياً عند أقصى ارتفاع.', 'استخدم العلاقة \\(0 = v_{0y}^2 - 2gH\\).', 'اقسم مربع السرعة على ضعف تسارع الجاذبية.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(v0yClean * 10)},10)**2 / (2 * sp.Rational(98,10))`, Hmax),
      ...fig,
    }, 'kin-proj-h');
  }

  // 10. Medium: Harmonic mean average speed over equal distances
  const harmPairs = [[20, 30, 24], [30, 60, 40], [15, 30, 20], [12, 24, 16], [10, 40, 16], [24, 40, 30], [18, 36, 24], [20, 60, 30]];
  for (let k = 0; k < 8; k++) {
    const [v1, v2, vAvg] = harmPairs[k];
    const [aE, aA, cE, cA] = actors[(k + 3) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, aE, aA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Equal-Distance Speed Table (${k})`, `جدول السرعات لمسافتين متساويتين (${k})`, ['Outbound Speed', 'Return Speed', 'Distance Split'], ['ذهاباً', 'إياباً', 'توزيع المسافة'], [[`${v1} m/s`, `${v2} m/s`, '50% / 50%']], [[`${v1} م/ث`, `${v2} م/ث`, 'نصفان متساويان']])
      : fKind === 'bars'
        ? H.figBars(`Round-Trip Leg Speeds #${k}`, `سرعتا الذهاب والإياب ${k}`, ['Outbound v1', 'Return v2'], ['سرعة الذهاب', 'سرعة الإياب'], [v1, v2])
        : {};
    const midEn = k % 2 === 0
      ? `a courier completes the first half of a straight route at \\(${v1}\\text{ m/s}\\) and the equal remaining half at \\(${v2}\\text{ m/s}\\)`
      : `covering an exact outbound leg at \\(${v1}\\text{ m/s}\\) and returning along an identical distance at \\(${v2}\\text{ m/s}\\)`;
    const midAr = k % 2 === 0
      ? `تقطع مركبة نصف المسافة المستقيمة الأول بسرعة \\(${v1}\\text{ m/s}\\) والنصف الثاني المساوي بسرعة \\(${v2}\\text{ m/s}\\)`
      : `تتحرك مسافة ذهاباً بسرعة \\(${v1}\\text{ m/s}\\) وتقطع مسافة مماثلة تماماً بسرعة \\(${v2}\\text{ m/s}\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the average speed for the entire journey', '\\(\\text{m/s}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('السرعة المتوسطة للرحلة الكاملة', '\\(\\text{m/s}\\)')}`,
      val: vAvg,
      alts: makeUniqueAlts(vAvg, [roundNice((v1 + v2) / 2, 1), v1 + 2, v2 - 2, vAvg + 4]),
      solEn: `For equal distances, harmonic mean applies: \\(v_{\\text{avg}} = \\frac{2(${v1})(${v2})}{${v1} + ${v2}} = \\frac{${2 * v1 * v2}}{${v1 + v2}} = ${vAvg}\\text{ m/s}\\).`,
      solAr: `عند تساوي المسافتين نستخدم المتوسط التوافقي: \\(v_{\\text{avg}} = \\frac{2(${v1})(${v2})}{${v1} + ${v2}} = ${vAvg}\\text{ m/s}\\).`,
      hintsEn: ['Do NOT use the arithmetic mean when leg distances rather than leg times are equal.', 'Compute total distance 2d divided by total time (d/v1 + d/v2).', 'The harmonic mean is strictly less than the arithmetic mean.'],
      hintsAr: ['لا تأخذ المتوسط الحسابي عند تساوي المسافتين لا الزمنين.', 'طبق صيغة المتوسط التوافقي \\(\\frac{2v_1 v_2}{v_1+v_2}\\).', 'المتوسط التوافقي أصغر دائماً من المتوسط الحسابي.'],
      sympy_cert: makeExactCert(`2*(${v1})*(${v2}) / ((${v1}) + (${v2}))`, vAvg),
      ...fig,
    }, 'kin-harm');
  }

  // 11. Hard: Catch-up pursuit distance x = 2 * vc^2 / a
  for (let k = 0; k < 8; k++) {
    const vc = 12 + k * 2;
    const a = 2 + (k % 3); // 2, 3, 4
    // make sure vc is divisible by a cleanly? Wait 2*vc^2 / a: pick a = 2 or 4 when vc even, or a=3 when vc mult of 3!
    const A = [2, 4, 3, 2, 4, 2, 3, 4][k];
    const VC = [12, 16, 15, 18, 20, 22, 24, 28][k];
    const xCatch = roundNice((2 * VC * VC) / A);
    const [aE, aA, cE, cA] = actors[(k + 1) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, aE, aA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Pursuit Catch-Up Table (${k})`, `جدول اللحاق والمطاردة (${k})`, ['Target Speed (m/s)', 'Pursuer a (m/s^2)'], ['سرعة الهدف', 'تسارع المطارد'], [[String(VC), String(A)]], [[String(VC), String(A)]])
      : fKind === 'graph'
        ? H.figPlot(`Pursuit Intersection Curves (vc=${VC}, a=${A})`, `تقاطع منحنيي المطاردة`, [0, (2 * VC) / A + 2], [0, xCatch + 30], [`${VC}*x`, `${0.5 * A}*x*x`], [[0, 0]])
        : {};
    const midEn = k % 2 === 0
      ? `a target glider passes a gate at constant \\(${VC}\\text{ m/s}\\) just as a stationary interceptor starts from rest after it at \\(a = ${A}\\text{ m/s}^2\\)`
      : `simultaneously as a steady cruiser glides past at \\(${VC}\\text{ m/s}\\), a chase unit accelerates from rest behind it with \\(a = ${A}\\text{ m/s}^2\\)`;
    const midAr = k % 2 === 0
      ? `يمر هدف بسرعة ثابتة \\(${VC}\\text{ m/s}\\) لحظة انطلاق معترض من السكون خلفه بتسارع \\(a = ${A}\\text{ m/s}^2\\)`
      : `تزامناً مع مرور مركبة بسرعة ثابتة \\(${VC}\\text{ m/s}\\)، تنطلق عربة لحاق من السكون بتسارع منتظم \\(a = ${A}\\text{ m/s}^2\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the distance traveled before overtaking occurs', '\\(\\text{m}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('المسافة المقطوعة عند نقطة اللحاق', '\\(\\text{m}\\)')}`,
      val: xCatch,
      alts: makeUniqueAlts(xCatch, [roundNice((VC * VC) / A, 1), roundNice((2 * VC) / A, 1), xCatch + 40, xCatch - 25]),
      solEn: `Equate positions \\(${VC}t = \\frac{1}{2}(${A})t^2\\) to find catch time \\(t = \\frac{2(${VC})}{${A}}\\), then substitute into \\(x = ${VC}t = \\frac{2(${VC})^2}{${A}} = ${xCatch}\\text{ m}\\).`,
      solAr: `بمساواة الموضعين \\(${VC}t = \\frac{1}{2}(${A})t^2\\) ينتج زمن اللحاق \\(\\frac{2(${VC})}{${A}}\\)، وبالتعويض تصبح المسافة \\(${xCatch}\\text{ m}\\).`,
      hintsEn: ['Set constant-velocity position v_c t equal to ½ a t².', 'Solve for the non-zero catch-up time t = 2 v_c / a.', 'Multiply catch-up time t by constant speed v_c.'],
      hintsAr: ['ساوِ معادلة موضع الجسم الأول مع الثاني.', 'أوجد زمن اللحاق غير الصفري \\(t = 2v_c/a\\).', 'اضرب زمن اللحاق في السرعة الثابتة.'],
      sympy_cert: makeExactCert(`2 * (${VC})**2 / (${A})`, xCatch),
      ...fig,
    }, 'kin-catchup');
  }

  // 12. Hard: Projectile range R = v0^2 * sin(2*theta) / g (theta=45 or 15 deg so sin(2*theta) is 1 or 0.5)
  for (let k = 0; k < 8; k++) {
    const v0 = 7 * (2 + k); // 14, 21, 28, 35, 42, 49, 56, 63 -> v0^2 / 9.8 = 20, 45, 80, 125, 180, 245, 320, 405!
    const deg = k % 2 === 0 ? 45 : 15;
    const sin2t = deg === 45 ? 1 : 0.5;
    const R = roundNice((v0 * v0 * sin2t) / 9.8);
    const [aE, aA, cE, cA] = actors[(k + 2) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, aE, aA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Level Ballistic Range Table (${k})`, `جدول مدى المقذوف (${k})`, ['Speed v0 (m/s)', 'Angle (deg)', 'g (m/s^2)'], ['السرعة', 'الزاوية', 'الجاذبية'], [[String(v0), String(deg), '9.8']], [[String(v0), String(deg), '9.8']])
      : fKind === 'graph'
        ? H.figPlot(`Ballistic Arc y(x) (${deg} deg)`, `منحنى مسار المقذوف`, [0, R + 5], [0, R * 0.3], [`x*0.268*(1 - x/${R})`], [[0, 0]])
        : {};
    const midEn = k % 2 === 0
      ? `a test mortar fires across level terrain at \\(v_0 = ${v0}\\text{ m/s}\\) elevated at \\(${deg}^\\circ\\) (\\(g = 9.8\\text{ m/s}^2\\))`
      : `over flat testing ground, a launcher propels a ball at \\(${v0}\\text{ m/s}\\) inclined \\(${deg}^\\circ\\) above horizontal (\\(g = 9.8\\text{ m/s}^2\\))`;
    const midAr = k % 2 === 0
      ? `يُطلق مقذوف على أرض مستوية بسرعة \\(${v0}\\text{ m/s}\\) وبزاوية \\(${deg}^\\circ\\) (\\(g = 9.8\\text{ m/s}^2\\))`
      : `تقذف منصة جسماً على مستوى أفقي بسرعة \\(${v0}\\text{ m/s}\\) مائلاً بزاوية \\(${deg}^\\circ\\) فوق الأفقي (\\(g = 9.8\\text{ m/s}^2\\))`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the total horizontal range', '\\(\\text{m}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('المدى الأفقي الكلي', '\\(\\text{m}\\)')}`,
      val: R,
      alts: makeUniqueAlts(R, [roundNice(R * 2, 1), roundNice(R * 0.5, 1), R + 15, R - 10]),
      solEn: `Using level range \\(R = \\frac{v_0^2\\sin(2\\theta)}{g} = \\frac{${v0}^2\\sin(${2 * deg}^\\circ)}{9.8} = ${R}\\text{ m}\\).`,
      solAr: `بتطبيق قانون المدى الأفقي \\(R = \\frac{v_0^2\\sin(2\\theta)}{g} = \\frac{${v0}^2 \\times ${sin2t}}{9.8} = ${R}\\text{ m}\\).`,
      hintsEn: ['Apply R = v_0² sin(2θ) / g on level terrain.', `Evaluate sin(${2 * deg}°).`, 'Divide v_0² sin(2θ) by 9.8.'],
      hintsAr: ['طبق معادلة المدى الأفقي \\(R = v_0^2\\sin(2\\theta)/g\\).', `احسب جيب الزاوية المضاعفة ${2 * deg}°.`, 'اقسم الناتج على تسارع الجاذبية ٩٫٨.'],
      sympy_cert: makeExactCert(`(${v0})**2 * ${deg === 45 ? '1' : 'sp.Rational(1,2)'} / sp.Rational(98,10)`, R),
      ...fig,
    }, 'kin-proj-r');
  }

  // 13. Hard: River crossing downstream drift dy = v_r * (W / v_b)
  for (let k = 0; k < 8; k++) {
    const vb = 4 + (k % 4); // 4, 5, 6, 7
    const tCross = 20 + k * 5;
    const W = vb * tCross;
    const vr = 1.5 + (k % 3) * 0.5;
    const drift = roundNice(vr * tCross);
    const [aE, aA, cE, cA] = actors[(k + 4) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'triangle' : 'none');
    const op = getEstOpener(k, fKind, aE, aA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`River Crossing Telemetry (${k})`, `جدول عبور النهر (${k})`, ['Width W (m)', 'Boat vb (m/s)', 'Current vr (m/s)'], ['عرض النهر', 'سرعة القارب', 'سرعة التيار'], [[String(W), String(vb), String(vr)]], [[String(W), String(vb), String(vr)]])
      : fKind === 'triangle'
        ? H.figTriangle(`Cross-Current Velocity Triangle #${k}`, `مثلث سرعة العبور النهري ${k}`, [[0, 0], [vb * 10, 0], [vb * 10, vr * 10]], [`vb=${vb}`, `vr=${vr}`, 'v_net'], ['', '90°', ''], 1)
        : {};
    const midEn = k % 2 === 0
      ? `a survey boat aims straight perpendicular across a \\(${W}\\text{ m}\\) river at still-water speed \\(${vb}\\text{ m/s}\\) while water flows downstream at \\(${vr}\\text{ m/s}\\)`
      : `pointed directly normal to the bank across a \\(${W}\\text{ m}\\) wide channel, an autonomous craft motors at \\(${vb}\\text{ m/s}\\) in a \\(${vr}\\text{ m/s}\\) current`;
    const midAr = k % 2 === 0
      ? `يتجه قارب مسح عمودياً مباشرة عبر نهر عرضه \\(${W}\\text{ m}\\) بسرعة \\(${vb}\\text{ m/s}\\) وسط تيار جانبي سرعته \\(${vr}\\text{ m/s}\\)`
      : `تُوجَّه مركبة مائية عمودياً نحو الضفة المقابلة لقناة عرضها \\(${W}\\text{ m}\\) بسرعة ذاتية \\(${vb}\\text{ m/s}\\) مع تيار نهري \\(${vr}\\text{ m/s}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('how far downstream the craft lands', '\\(\\text{m}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الإزاحة الجانبية باتجاه المصب', '\\(\\text{m}\\)')}`,
      val: drift,
      alts: makeUniqueAlts(drift, [roundNice(W * vr / vb + 12, 1), tCross, drift + 15, drift - 10]),
      solEn: `Crossing duration \\(t = \\frac{${W}}{${vb}} = ${tCross}\\text{ s}\\), producing downstream drift \\(\\Delta y = ${vr}(${tCross}) = ${drift}\\text{ m}\\).`,
      solAr: `زمن العبور \\(t = \\frac{${W}}{${vb}} = ${tCross}\\text{ s}\\)، فتكون الإزاحة الجانبية مع التيار \\(${vr} \\times ${tCross} = ${drift}\\text{ m}\\).`,
      hintsEn: ['Perpendicular river crossing time depends only on width W and v_b.', 'Calculate t = W / v_b first.', 'Multiply downstream current speed v_r by crossing time t.'],
      hintsAr: ['زمن العبور العمودي يعتمد على العرض وسرعة القارب فقط.', 'احسب أولاً زمن العبور \\(t = W/v_b\\).', 'اضرب سرعة التيار النهري في زمن العبور.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(vr * 10)},10) * (${W}) / (${vb})`, drift),
      ...fig,
    }, 'kin-river');
  }

  // 14. Hard: Piecewise v-t area displacement (constant plateau + linear braking)
  for (let k = 0; k < 8; k++) {
    const vTop = 16 + k * 4;
    const t1 = 4 + (k % 3);
    const t2 = 3 + (k % 2) * 2;
    const vEnd = 4 + (k % 3) * 2;
    const disp = roundNice(vTop * t1 + 0.5 * (vTop + vEnd) * t2);
    const [aE, aA, cE, cA] = actors[(k + 5) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, aE, aA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Two-Phase Velocity Profile (${k})`, `جدول مرحلتي السرعة (${k})`, ['Phase 1 (Steady)', 'Phase 2 (Linear Ramp)'], ['المرحلة ١ ثابتة', 'المرحلة ٢ خطية'], [[`${vTop} m/s for ${t1} s`, `${vTop} to ${vEnd} m/s in ${t2} s`]], [[`${vTop} لمدة ${t1} ث`, `${vTop} إلى ${vEnd} خلال ${t2} ث`]])
      : fKind === 'graph'
        ? H.figPlot(`Piecewise Braking Phase (${vTop} -> ${vEnd})`, `منحنى التباطؤ في المرحلة الثانية`, [0, t2 + 1], [0, vTop + 4], [`${vTop} - ${roundNice((vTop - vEnd) / t2, 4)}*x`], [[0, vTop], [t2, vEnd]])
        : {};
    const midEn = k % 2 === 0
      ? `the carrier cruises steadily at \\(${vTop}\\text{ m/s}\\) for \\(${t1}\\text{ s}\\) and then slows linearly to \\(${vEnd}\\text{ m/s}\\) over the next \\(${t2}\\text{ s}\\)`
      : `speed holds constant at \\(${vTop}\\text{ m/s}\\) during the initial \\(${t1}\\text{ s}\\) before ramping linearly down to \\(${vEnd}\\text{ m/s}\\) in \\(${t2}\\text{ s}\\)`;
    const midAr = k % 2 === 0
      ? `تسير المركبة بسرعة ثابتة \\(${vTop}\\text{ m/s}\\) لمدة \\(${t1}\\text{ s}\\) ثم تتباطأ خطياً إلى \\(${vEnd}\\text{ m/s}\\) خلال \\(${t2}\\text{ s}\\) التالية`
      : `تثبت السرعة عند \\(${vTop}\\text{ m/s}\\) في أول \\(${t1}\\text{ s}\\) ثم تتناقص خطياً لتصل \\(${vEnd}\\text{ m/s}\\) خلال \\(${t2}\\text{ s}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the net displacement over the entire run', '\\(\\text{m}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الإزاحة الكلية خلال المرحلتين', '\\(\\text{m}\\)')}`,
      val: disp,
      alts: makeUniqueAlts(disp, [vTop * (t1 + t2), vTop * t1 + vEnd * t2, disp + 14, disp - 12]),
      solEn: `Sum rectangle area \\(${vTop}(${t1}) = ${vTop * t1}\\text{ m}\\) plus trapezoid area \\(\\frac{${vTop}+${vEnd}}{2}(${t2}) = ${roundNice(0.5 * (vTop + vEnd) * t2)}\\text{ m}\\) to get \\(${disp}\\text{ m}\\).`,
      solAr: `مساحة المستطيل \\(${vTop * t1}\\text{ m}\\) زائد مساحة شبه المنحرف \\(${roundNice(0.5 * (vTop + vEnd) * t2)}\\text{ m}\\) تساوي \\(${disp}\\text{ m}\\).`,
      hintsEn: ['Break the velocity-time area into a rectangle plus a trapezoid.', 'Rectangle area = v_top × t_1.', 'Trapezoid area = ½ (v_top + v_end) × t_2.'],
      hintsAr: ['قسّم المساحة تحت المنحنى إلى مستطيل وشبه منحرف.', 'مساحة المرحلة الثابتة تساوي السرعة × الزمن.', 'مساحة التباطؤ تساوي متوسط السرعتين × زمنها.'],
      sympy_cert: makeExactCert(`(${vTop})*(${t1}) + sp.Rational(1,2)*((${vTop}) + (${vEnd}))*(${t2})`, disp),
      ...fig,
    }, 'kin-vtarea');
  }

  // 15. Hard: Two-stage vertical rocket height (boost + coasting)
  for (let k = 0; k < 8; k++) {
    const aBoost = 4.9 * (1 + (k % 3)); // 4.9, 9.8, 14.7 -> v1 = 4.9*m*tBoost -> coast h2 = v1^2 / 19.6
    const aClean = roundNice(aBoost);
    const tBoost = 4 + (k % 2) * 2;
    const h1 = roundNice(0.5 * aClean * tBoost * tBoost);
    const v1 = roundNice(aClean * tBoost);
    const h2 = roundNice((v1 * v1) / 19.6);
    const hTot = roundNice(h1 + h2);
    const [aE, aA, cE, cA] = actors[(k + 6) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, aE, aA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Two-Stage Sounding Rocket (${k})`, `جدول الصاروخ ذي المرحلتين (${k})`, ['Boost a (m/s^2)', 'Burn Time (s)', 'g (m/s^2)'], ['تسارع الدفع', 'زمن الاحتراق', 'الجاذبية'], [[String(aClean), String(tBoost), '9.8']], [[String(aClean), String(tBoost), '9.8']])
      : fKind === 'bars'
        ? H.figBars(`Rocket Burn Stage Inputs #${k}`, `بيانات مرحلة الاحتراق ${k}`, ['Boost a', 'Burn t (s)', 'g'], ['التسارع', 'الزمن', 'الجاذبية'], [aClean, tBoost, 9.8])
        : {};
    const midEn = k % 2 === 0
      ? `a vertical sounding rocket blasts off from rest with upward net acceleration \\(${aClean}\\text{ m/s}^2\\) for \\(${tBoost}\\text{ s}\\) before engine cutoff, then coasts freely under gravity (\\(g = 9.8\\text{ m/s}^2\\))`
      : `rising straight up from rest at net acceleration \\(${aClean}\\text{ m/s}^2\\) for \\(${tBoost}\\text{ s}\\), a probe shuts off its thruster and coasts to apex under \\(g = 9.8\\text{ m/s}^2\\)`;
    const midAr = k % 2 === 0
      ? `ينطلق صاروخ استطلاع رأسياً من السكون بتسارع محصل للأعلى \\(${aClean}\\text{ m/s}^2\\) مدة \\(${tBoost}\\text{ s}\\) ثم ينطفئ محركه ليكمل صعوده تحت الجاذبية (\\(g = 9.8\\text{ m/s}^2\\))`
      : `يصعد مجس رأسياً من السكون بتسارع \\(${aClean}\\text{ m/s}^2\\) خلال \\(${tBoost}\\text{ s}\\) قبل إطفاء المحرك ومواصلة الصعود بالقصور تحت \\(g = 9.8\\text{ m/s}^2\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the total peak altitude reached', '\\(\\text{m}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('أقصى ارتفاع كلي يصله الصاروخ', '\\(\\text{m}\\)')}`,
      val: hTot,
      alts: makeUniqueAlts(hTot, [h1, h2, roundNice(hTot * 1.5, 1), hTot - 15]),
      solEn: `Burn height \\(h_1 = 0.5(${aClean})(${tBoost}^2) = ${h1}\\text{ m}\\) and cutoff speed \\(v_1 = ${v1}\\text{ m/s}\\); coasting adds \\(h_2 = \\frac{${v1}^2}{19.6} = ${h2}\\text{ m}\\), totaling \\(${hTot}\\text{ m}\\).`,
      solAr: `ارتفاع الاحتراق \\(${h1}\\text{ m}\\) وسرعة الانطفاء \\(${v1}\\text{ m/s}\\)، فيضيف الصعود الحر \\(${h2}\\text{ m}\\) ليبلغ المجموع \\(${hTot}\\text{ m}\\).`,
      hintsEn: ['Split the flight into powered boost (h_1, v_1) and free coast (h_2).', 'Find cutoff velocity v_1 = a_boost t_boost.', 'Compute coasting rise h_2 = v_1² / (2g) and add h_1.'],
      hintsAr: ['قسّم الرحلة إلى مرحلة الدفع ثم مرحلة الصعود الحر.', 'احسب سرعة نهاية الاحتراق \\(v_1 = a t\\) وارتفاعها.', 'أضف مسافة الصعود الإضافية \\(v_1^2/(2g)\\) إلى الارتفاع الأول.'],
      sympy_cert: makeExactCert(`sp.Rational(1,2)*sp.Rational(${Math.round(aClean * 10)},10)*(${tBoost})**2 + (sp.Rational(${Math.round(aClean * 10)},10)*(${tBoost}))**2 / (2*sp.Rational(98,10))`, hTot),
      ...fig,
    }, 'kin-twostage');
  }

  // Conceptual (40: 14E, 13M, 13H)
  const concepts = [
    ['easy', 'Which kinematic quantity is represented by the slope of a position-versus-time graph?', 'أي كمية فيزيائية يمثلها ميل المماس في منحنى الموقع والزمن؟', 'Instantaneous velocity', 'السرعة المتجهة اللحظية', [['Instantaneous acceleration', 'التسارع اللحظي'], ['Total distance traveled', 'المسافة الكلية المقطوعة'], ['Net gravitational impulse', 'الدفع الجاذبي الكلي']], 'Because velocity equals Δx/Δt, the tangent slope on an x-t plot measures instantaneous velocity.', 'السرعة هي معدل تغير الموقع بالنسبة للزمن؛ لذا يمثلها ميل منحنى الموقع والزمن.', ['Compare rise Δx over run Δt.', 'تذكّر أن الميل يساوي التغير الرأسي على الأفقي.', 'Slope Δx/Δt has units m/s.']],
    ['easy', 'What does the signed area enclosed between a velocity-time curve and the horizontal time axis equal?', 'ماذا تمثل المساحة المحصورة بين منحنى السرعة والزمن ومحور الزمن؟', 'Net displacement', 'الإزاحة الكلية الصافية', [['Average acceleration', 'التسارع المتوسط'], ['Instantaneous jerk', 'معدل تغير التسارع'], ['Applied friction force', 'قوة الاحتكاك المؤثرة']], 'Integrating or multiplying velocity (m/s) by time (s) yields signed displacement in meters.', 'حاصل ضرب السرعة في الزمن يمثل الإزاحة، وتُؤخذ المساحة أسفل المحور بإشارة سالبة.', ['Check units of (m/s) × s.', 'تحقق من وحدة ناتج ضرب المحور الرأسي في الأفقي.', 'Area under v-t curve gives Δx.']],
    ['easy', 'How do scalar speed and vector velocity differ fundamentally?', 'ما الفرق الجوهري بين السرعة القياسية والسرعة المتجهة؟', 'Velocity specifies both magnitude and direction of motion', 'السرعة المتجهة تحدد المقدار والاتجاه معاً', [['Speed uses kilometers while velocity strictly uses miles', 'تختلفان في وحدة القياس فقط'], ['Velocity is always strictly larger than speed', 'المتجهة أكبر دائماً'], ['Speed can be negative on a straight highway', 'القياسية قد تكون سالبة']], 'Scalar speed is magnitude only (never negative), whereas velocity is a vector specifying direction as well.', 'السرعة القياسية كمية موجبة أو صفرية بدون اتجاه، أما المتجهة فتتضمن اتجاهاً محدداً.', ['Recall scalar vs vector quantities.', 'فرّق بين الكمية القياسية والكمية المتجهة.', 'Direction distinguishes velocity from speed.']],
    ['easy', 'At the very top of its parabolic arc, what are the vertical velocity and acceleration of a ball tossed upward?', 'عند أقصى ارتفاع يصل إليه جسم مقذوف للأعلى، ما قيمة سرعته الرأسية وتسارعه؟', 'Vertical velocity is zero; vertical acceleration equals g downward', 'السرعة الرأسية صفر، والتسارع يساوي g لأسفل', [['Both vertical velocity and acceleration equal zero', 'تنعدم السرعة والتسارع معاً'], ['Velocity equals g while acceleration vanishes', 'السرعة تساوي g والتسارع صفر'], ['Acceleration reverses upward at apex', 'ينعكس اتجاه التسارع للأعلى']], 'Gravity pulls continuously downward at 9.8 m/s² even during the instant vertical speed passes through zero.', 'تظل الجاذبية تؤثر دائماً بتسارع ثابت لأسفل حتى في لحظة سكون الجسم عند القمة.', ['Think: if acceleration were zero at apex, would the ball ever fall back?', 'لو انعدم التسارع عند القمة لظل الجسم معلقاً.', 'Gravity never switches off at peak height.']],
    ['easy', 'Two balls of identical size—one solid steel and one hollow plastic—drop simultaneously from 20 m in vacuum. Which hits first?', 'سقطت كرتان متطابقتا الحجم من الحديد والبلاستيك معاً في مفرغ من الهواء من ارتفاع ٢٠ متراً. أيهما تصل أولاً؟', 'Both strike the floor at the exact same instant', 'تصل الكرتان إلى الأرض في اللحظة نفسها تماماً', [['The heavy steel sphere lands much earlier', 'تصل كرة الحديد أولاً'], ['The lighter plastic sphere accelerates faster', 'تتسارع البلاستيكية أسرع'], ['Arrival order depends solely on density ratio', 'يعتمد الوصول على الكثافة']], 'Without air resistance, all objects share identical gravitational acceleration g regardless of mass or composition.', 'في غياب مقاومة الهواء تتسارع جميع الأجسام بتسارع السقوط الحر نفسه بغض النظر عن كتلتها.', ['Remember Galileo’s vacuum drop principle.', 'تذكّر مبدأ السقوط الحر في الفراغ.', 'Mass cancels in F = m g = m a.']],
    ['easy', 'Which launch angle on flat horizontal terrain maximizes the horizontal range of an ideal projectile?', 'أي زاوية إطلاق على أرض مستوية تعطي أكبر مدى أفقي لمقذوف مثالي؟', '45° above horizontal', '٤٥° فوق الأفق', [['30° above horizontal', '٣٠° فوق الأفق'], ['60° above horizontal', '٦٠° فوق الأفق'], ['90° straight upward', '٩٠° رأسياً للأعلى']], 'Because R = v₀² sin(2θ)/g peaks when sin(2θ) = 1, maximum range occurs at 2θ = 90° → θ = 45°.', 'تبلغ الدالة \\(\\sin(2\\theta)\\) قيمتها العظمى ١ عند الزاوية ٤٥°.', ['Inspect sin(2θ) inside the range equation.', 'تأمل قيمة \\(\\sin(2\\theta)\\) في معادلة المدى.', 'Maximize sin(2θ) = 1.']],
    ['easy', 'During a 1D straight-line motion where velocity is positive and acceleration is negative, what happens to the object’s speed?', 'في حركة خطية موجبة الاتجاه (السرعة موجبة) مع تسارع سالب، ماذا يحدث لمقدار السرعة؟', 'The object slows down (decelerates)', 'تتناقص سرعة الجسم ويتباطأ', [['The object speeds up rapidly', 'تزداد سرعة الجسم'], ['Speed remains constant', 'تثبت السرعة'], ['The object immediately moves backward', 'يعكس حركته فوراً']], 'Whenever acceleration points opposite to velocity, the object decelerates until velocity crosses zero.', 'تعاكس إشارة التسارع مع إشارة السرعة يعني تباطؤ الحركة.', ['Check signs of v and a.', 'قارن إشارة السرعة بإشارة التسارع.', 'Opposite signs always slow motion down.']],
    ['easy', 'If an object moves along a straight horizontal track at constant velocity, what is its net acceleration?', 'إذا تحرك جسم على مسار مستقيم بسرعة ثابتة مقداراً واتجاهاً، فما قيمة تسارعه؟', 'Zero (0 m/s²)', 'صفر (0 m/s²)', [['9.8 m/s² downward', '9.8 m/s² لأسفل'], ['Equal to velocity divided by 2', 'نصف السرعة'], ['Cannot be determined without object mass', 'لا يمكن تحديده دون الكتلة']], 'Acceleration measures rate of change of velocity; constant speed in a fixed direction has Δv = 0.', 'التسارع هو معدل تغير السرعة، وثبات السرعة مقداراً واتجاهاً يعني انعدامه.', ['Recall a = Δv / Δt.', 'تذكر تعريف التسارع كمعدل لتغير السرعة.', 'No change in speed or direction means a = 0.']],
    ['easy', 'Which pair of quantities are BOTH vectors?', 'أي زوج من الكميات الفيزيائية التالية يمثل كميتين متجهتين معاً؟', 'Displacement and acceleration', 'الإزاحة والتسارع', [['Distance and speed', 'المسافة والسرعة القياسية'], ['Mass and elapsed time', 'الكتلة والزمن'], ['Temperature and kinetic energy', 'درجة الحرارة والطاقة الحركية']], 'Displacement and acceleration both carry direction alongside magnitude, unlike scalar distance, mass, time, or energy.', 'الإزاحة والتسارع لهما مقدار واتجاه محدد، بخلاف المسافة والكتلة والزمن.', ['Check which pairs require a compass direction.', 'ابحث عن الكميات التي تتطلب تحديد الاتجاه.', 'Scalars lack direction.']],
    ['easy', 'For a car driving steadily around a closed circular test track back to its starting line, how do distance and displacement compare?', 'في دورة كاملة لسيارة حول مضمار دائري مغلق عودةً إلى نقطة البداية، كيف تقارن المسافة بالإزاحة؟', 'Distance equals circumference (2πR), while net displacement is zero', 'المسافة تساوي المحيط بينما الإزاحة الكلية صفر', [['Both distance and displacement equal circumference', 'كلاهما يساوي المحيط'], ['Displacement equals circumference while distance is zero', 'الإزاحة تساوي المحيط والمسافة صفر'], ['Displacement equals track diameter', 'الإزاحة تساوي القطر']], 'Distance accumulates total path length along the loop, whereas displacement connects start to finish (zero when returning to start).', 'المسافة تقيس طول المسار الفعلي، أما الإزاحة فهي المتجه الواصل من البداية إلى النهاية.', ['Check start position versus end position.', 'قارن نقطة البداية بنقطة النهاية.', 'Closed loop ends at origin → Δr = 0.']],
    ['easy', 'Which factor controls the hang time of a ball launched purely horizontally off a level rooftop?', 'أي عامل يحدد زمن بقاء كرة مقذوفة أفقياً تماماً من سطح مبنى في الهواء؟', 'Only the vertical height of the rooftop (and g)', 'ارتفاع السطح الرأسي وتسارع الجاذبية فقط', [['Horizontal launch speed alone', 'السرعة الأفقية وحدها'], ['Mass of the launched ball', 'كتلة الكرة المقذوفة'], ['Horizontal air distance traveled', 'المسافة الأفقية المقطوعة']], 'Because initial vertical speed is zero, t = √(2h/g) depends purely on drop height h and gravity.', 'لأن المركبة الرأسية الابتدائية للسرعة صفر، يعتمد زمن السقوط على الارتفاع الرأسي فقط.', ['Decouple vertical y-axis from horizontal x-axis.', 'افصل الحركة الرأسية عن الأفقية.', 'Use h = ½ g t².']],
    ['easy', 'What shape does the path of a non-vertical projectile take in the absence of air drag?', 'ما الشكل الهندسي لمسار مقذوف أُطلق بزاوية غير رأسية مع إهمال مقاومة الهواء؟', 'A symmetric downward-opening parabola', 'قطع مكافئ متماثل مفتوح للأسفل', [['A straight inclined triangle', 'مثلث مستقيم الأضلاع'], ['A circular arc of constant radius', 'قوس دائري ثابت نصف القطر'], ['An exponential decay curve', 'منحنى أسي متناقص']], 'Constant horizontal velocity x ∝ t paired with quadratic vertical drop y(t) generates a parabolic trajectory y(x).', 'ثبات السرعة الأفقية مع التسارع الرأسي الثابت ينتج معادلة تربيعية ترسم قطعاً مكافئاً.', ['Combine x = v_x t with y = v_y t − ½ g t².', 'عوض الزمن من الإحداثي الأفقي في معادلة الارتفاع.', 'y depends on x².']],
    ['easy', 'On a velocity-time graph, how is a period of constant acceleration represented?', 'في منحنى السرعة والزمن، كيف تظهر فترة الحركة بتسارع ثابت غير صفري؟', 'A straight slanted line with constant non-zero slope', 'خط مستقيم مائل بميل ثابت غير صفري', [['A flat horizontal line along the time axis', 'خط أفقي منطبق على المحور'], ['A curved parabola bending upward', 'منحنى قطع مكافئ'], ['A vertical jump discontinuity', 'قفزة رأسية مفاجئة']], 'Constant acceleration means dv/dt = a is constant, producing a straight tilted line on a v-t graph.', 'ثبات التسارع يعني ثبات معدل تغير السرعة؛ أي خط مستقيم مائل.', ['Remember slope of v-t equals acceleration.', 'ميل منحنى السرعة والزمن يساوي التسارع.', 'Constant slope = straight tilted line.']],
    ['easy', 'When two vectors point in exact opposite directions (180° apart), how do you find their resultant magnitude?', 'عندما يشير متجهان في اتجاهين متعاكسين تماماً (زاوية ١٨٠°)، كيف تحسب مقدار محصلتهما؟', 'Subtract the smaller magnitude from the larger magnitude', 'طرح مقدار المتجه الأصغر من مقدار الأكبر', [['Add both magnitudes directly', 'جمع المقدارين مباشرة'], ['Compute the square root of the sum of squares', 'حساب الجذر لمجموع المربعين'], ['Multiply both magnitudes together', 'ضرب المقدارين معاً']], 'Opposite collinear vectors subtract directly along their shared axis, pointing along the larger vector.', 'المتجهان المتعاكسان على خط واحد يُطرحان ويأخذ الناتج اتجاه الأكبر.', ['Think of +10 N right and 4 N left.', 'فكر في قوتين متعاكستين على نفس الخط.', 'Net = |A − B|.']],
    ['medium', 'Why do two projectiles fired at complementary angles (such as 25° and 65°) at identical speed land at the same level horizontal distance?', 'لماذا يقطع مقذوفان أُطلقا بالسرعة نفسها بزاويتين متتامتين مثل ٢٥° و٦٥° نفس المدى الأفقي على أرض مستوية؟', 'Because sin(2×25°) = sin(50°) equals sin(2×65°) = sin(130°)', 'لأن جيب ضعف الزاوية متساوٍ للزاويتين المتتامتين', [['Both experience identical peak heights', 'لتساوي أقصى ارتفاع لكليهما'], ['Both spend the exact same time in the air', 'لتساوي زمن التحليق لكليهما'], ['Horizontal speeds match identically at launch', 'لتساوي السرعة الأفقية الابتدائية']], 'Supplementary angles 2θ and 180°−2θ share identical sine values in R = v₀² sin(2θ)/g, though the steeper shot stays airborne longer.', 'تتساوى قيمة \\(\\sin(2\\theta)\\) للزاويتين المتتامتين، مع بقاء المقذوف ذي الزاوية الأكبر وقتاً أطول في الهواء.', ['Plug 2×25° and 2×65° into sin(2θ).', 'احسب جيب ٥٠° وجيب ١٣٠°.', 'Supplementary angles have identical sines.']],
    ['medium', 'An airplane maintains constant airspeed heading north while a steady eastbound crosswind blows. How does the plane’s ground speed compare to its airspeed?', 'طائرة تحافظ على سرعة هوائية ثابتة شمالاً وسط رياح جانبية ثابتة تهب شرقاً. كيف تقارن سرعتها الأرضية بسرعتها الهوائية؟', 'Ground speed is greater (√(v_plane² + v_wind²))', 'السرعة الأرضية أكبر بمقدار جذر مجموع المربعين', [['Ground speed equals airspeed exactly', 'تتساوى السرعتان تماماً'], ['Ground speed is slower due to lateral drift', 'الأرضية أبطأ بسبب الانجراف'], ['Northward progress speeds up beyond airspeed', 'تزداد المركبة الشمالية للسرعة']], 'Because the wind vector adds perpendicularly, the hypotenuse ground speed √(v_p² + v_w²) exceeds the northward airspeed leg.', 'إضافة متجه الرياح المتعامد يجعل المحصلة الوتر أكبر من السرعة الهوائية الأصلية.', ['Sketch a right triangle of plane and wind vectors.', 'ارسم مثلث المتجهين المتعامدين.', 'Hypotenuse exceeds each leg.']],
    ['medium', 'On a v-t graph, a car travels forward at +10 m/s for 4 s and then reverses at −5 m/s for 4 s. What distinguishes its distance from displacement?', 'يتحرك جسم بسرعة +١٠ م/ث مدة ٤ ثوانٍ ثم بسرعة −٥ م/ث مدة ٤ ثوانٍ. ما الفارق بين المسافة والإزاحة؟', 'Distance is 60 m while net displacement is +20 m', 'المسافة ٦٠ متراً بينما الإزاحة +٢٠ متراً', [['Both distance and displacement equal 60 m', 'كلاهما ٦٠ متراً'], ['Distance is 20 m while displacement is 60 m', 'المسافة ٢٠ والإزاحة ٦٠'], ['Both equal +20 m because speed reversed', 'كلاهما +٢٠ متراً']], 'Forward leg adds +40 m and backward leg adds −20 m displacement (total +20 m), while path distance sums |40| + |−20| = 60 m.', 'المسافة تجمع القيم المطلقة (٤٠ + ٢٠ = ٦٠)، أما الإزاحة فتطرح الاتجاه المعاكس (٤٠ − ٢٠ = +٢٠).', ['Sum absolute areas for distance; sum signed areas for displacement.', 'المسافة تجمع المساحات موجبة، والإزاحة تأخذ الإشارة بعين الاعتبار.', '40 ± 20.']],
    ['medium', 'When a cannonball is fired upward at an angle, at what point along its ideal trajectory is its speed MINIMUM?', 'عند قذف كرة بزاوية مائلة للأعلى في غياب الهواء، عند أي نقطة على مسارها تكون سرعتها الكلية أقل ما يمكن؟', 'At the peak apex, where speed equals only horizontal v_x', 'عند القمة حيث تساوي سرعتها المركبة الأفقية فقط', [['Just before striking the landing ground', 'قبل ملامسة الأرض مباشرة'], ['Immediately upon leaving the barrel', 'لحظة الخروج من الفوهة'], ['Halfway up the ascending branch', 'في منتصف مسار الصعود']], 'Horizontal speed v_x stays constant throughout flight, so total speed √(v_x² + v_y²) minimizes when v_y = 0 at apex.', 'تثبت المركبة الأفقية للسرعة بينما تنعدم الرأسية عند القمة فتصبح السرعة الكلية عند أدنى قيمة.', ['Compare speed formula sqrt(v_x² + v_y²) everywhere.', 'قارن \\(\\sqrt{v_x^2 + v_y^2}\\) في كل النقاط.', 'Minimum occurs where v_y = 0.']],
    ['medium', 'A train accelerates uniformly from rest. During the 2nd second of motion versus the 1st second, how do distances covered compare?', 'ينطلق قطار بانتظام من السكون. ما نسبة المسافة المقطوعة خلال الثانية الثانية وحدها إلى المسافة في الثانية الأولى؟', '3 : 1 (three times as much distance in the 2nd second)', '٣ : ١ (ثلاثة أضعاف المسافة في الثانية الأولى)', [['2 : 1 (twice as much distance)', '٢ : ١ (الضعف)'], ['4 : 1 (four times as much distance)', '٤ : ١ (أربعة أضعاف)'], ['1 : 1 (equal distances each second)', '١ : ١ (مسافات متساوية)']], 'Total distance after 1 s is ½a(1)² = 0.5a; after 2 s is ½a(2)² = 2.0a. Distance in the 2nd second alone is 2.0a − 0.5a = 1.5a = 3×(0.5a).', 'المسافة التراكمية تتناسب مع مربع الزمن؛ فيكون الفارق في الثانية الثانية ثلاثة أمثال الأولى.', ['Compute x(2) − x(1) versus x(1) − x(0).', 'احسب المسافة بعد ثانيتين مطروحاً منها مسافة الثانية الأولى.', '4 − 1 = 3.']],
    ['medium', 'Why can an object have zero instantaneous velocity while simultaneously having non-zero acceleration?', 'كيف يمكن لجسم أن يمتلك سرعة لحظية تساوي صفراً وفي الوقت نفسه يمتلك تسارعاً غير صفري؟', 'At a turning-point reversal where velocity passes smoothly through zero while force acts', 'عند نقطة انعكاس الحركة حيث تعبر السرعة الصفر تحت تأثير قوة مستمرة', [['Impossible; zero velocity forces zero acceleration always', 'مستحيل؛ سكون السرعة يعني انعدام التسارع'], ['Only if mass drops to zero momentarily', 'فقط إذا انعدمت الكتلة'], ['Only during uniform circular orbits', 'في المسار الدائري المنتظم فقط']], 'A ball tossed straight up stops for an instant at apex (v = 0) while gravity continues accelerating it at −9.8 m/s².', 'الكرة المقذوفة للأعلى تسكن لحظة عند القمة رغم استمرار تسارع الجاذبية في سحبها للأسفل.', ['Think of a ball reversing at its top apex.', 'فكّر في كرة مقذوفة للأعلى لحظة توقفها في القمة.', 'Acceleration is rate of change of v, not v itself.']],
    ['medium', 'If vector A has magnitude 10 and vector B has magnitude 6, what is the range of all possible resultant magnitudes |A + B|?', 'إذا كان مقدار المتجه A يساوي ١٠ ومقدار المتجه B يساوي ٦، فما مدى القيم الممكنة لمقدار محصلتهما؟', 'Between 4 and 16 inclusive', 'بين ٤ و١٦ شاملة الطرفين', [['Between 0 and 16', 'بين ٠ و١٦'], ['Between 6 and 10', 'بين ٦ و١٠'], ['Strictly equal to 11.7 only', 'تساوي ١١٫٧ فقط']], 'Resultant spans from anti-parallel difference |10 − 6| = 4 up to parallel sum 10 + 6 = 16.', 'أصغر محصلة عند التعاكس (الطرح ١٠ − ٦ = ٤) وأكبرها عند التطابق (الجمع ١٠ + ٦ = ١٦).', ['Check 180° opposite and 0° aligned extremes.', 'اختبر حالتي التوازي والتعاكس.', 'Min = |A − B|, Max = A + B.']],
    ['medium', 'On a curved position-time graph that bends upward (concave up), what can you conclude about acceleration?', 'في منحنى الموقع والزمن المقعر للأعلى، ما الذي نستنتجه عن إشارة التسارع؟', 'Acceleration is positive (velocity is increasing)', 'التسارع موجب والسرعة المتجهة تتزايد', [['Acceleration is zero everywhere', 'التسارع يساوي صفراً'], ['Acceleration is strictly negative', 'التسارع سالب حتماً'], ['Position remains stationary', 'الجسم ساكن لا يتحرك']], 'Upward concavity means tangent slope (velocity) becomes more positive over time, indicating positive acceleration.', 'التقعر للأعلى يعني تزايد ميل المماس (السرعة) مع الزمن، وهو ما يعني تسارعاً موجباً.', ['Track how tangent slope changes from left to right.', 'راقب تغير ميل المماس من اليسار لليمين.', 'Steeper positive slope = positive acceleration.']],
    ['medium', 'Two cars travel along the same straight lane: Car A moves steadily at 20 m/s, while Car B accelerates from rest at 4 m/s². When do they have identical velocity?', 'تتحرك سيارة A بسرعة ثابتة ٢٠ م/ث وتنطلق سيارة B من السكون بتسارع ٤ م/ث². متى تتساوى سرعتاهما؟', 'At t = 5 s (before B actually catches up in position)', 'عند الزمن ٥ ثوانٍ قبل أن تلحق B بالموضع', [['At t = 10 s when positions match', 'عند ١٠ ثوانٍ لحظة تساوي الموضعين'], ['At t = 2.5 s', 'عند ٢٫٥ ثانية'], ['Never, because B starts from rest', 'لا تتساوى أبداً']], 'Setting 4 t = 20 gives equal speed at t = 5 s, whereas B is still behind A and only overtakes in position at t = 10 s.', 'تتساوى السرعتان عند t = 5 s، وعندها تكون المسافة بين السيارتين في أقصى اتساعها ثم تبدأ B بالاقتراب.', ['Equate v_B(t) = a t to v_A = 20.', 'ساوِ سرعة السيارة المتسارعة بالسرعة الثابتة.', 'Equal speed occurs at half the overtake time.']],
    ['medium', 'In uniform circular motion at constant speed v, why is the object still accelerating?', 'في الحركة الدائرية المنتظمة بسرعة قياسية ثابتة، لماذا يمتلك الجسم تسارعاً غير صفري؟', 'Because the direction of the velocity vector changes continuously', 'لأن اتجاه متجه السرعة يتغير باستمرار حول المسار', [['Because speed alternates slightly around the ring', 'لأن السرعة القياسية تتذبذب'], ['Because mass increases radially outward', 'لأن الكتلة تزداد نحو الخارج'], ['Because tangential distance shrinks each lap', 'لأن المسافة المماسية تتناقص']], 'Velocity is a vector; changing direction alone changes Δv⃗ ≠ 0 and requires inward centripetal acceleration v²/r.', 'أي تغير في مقدار السرعة أو اتجاهها يولّد تسارعاً، وفي الدائرة يتغير الاتجاه لحظياً نحو المركز.', ['Recall velocity combines speed AND direction.', 'السرعة كمية متجهة تعتمد على المقدار والاتجاه.', 'Turning requires perpendicular centripetal acceleration.']],
    ['medium', 'How does doubling initial speed affect braking stopping distance if deceleration remains constant?', 'كيف تتغير مسافة التوقف اللازمة للسيارة عند مضاعفة سرعتها الابتدائية مع ثبات تباطؤ المكابح؟', 'Stopping distance quadruples (4× longer)', 'تتضاعف مسافة التوقف أربع مرات', [['Stopping distance doubles (2× longer)', 'تتضاعف مرتين فقط'], ['Stopping distance increases by √2', 'تزداد بمقدار جذر ٢'], ['Stopping distance remains unchanged', 'تبقى ثابتة']], 'From 0 = v₀² − 2ad, stopping distance d = v₀²/(2a) scales with the square of initial speed.', 'من معادلة السرعة دون زمن تتناسب مسافة التوقف طردياً مع مربع السرعة الابتدائية.', ['Inspect v_0 inside d = v_0² / (2|a|).', 'تأمل علاقة مسافة التوقف بمربع السرعة الابتدائية.', 'Compute 2².']],
    ['medium', 'A horizontal velocity component v_x and vertical component v_y match in magnitude (|v_x| = |v_y|). What angle does the vector make with the horizontal?', 'إذا تساوى مقدارا المركبة الأفقية والمركبة الرأسية لمتجه سرعة، فما زاوية ميل المتجه مع المحور الأفقي؟', '45°', '٤٥°', [['30°', '٣٠°'], ['60°', '٦٠°'], ['90°', '٩٠°']], 'Since tan θ = v_y / v_x = 1, the angle equals arctan(1) = 45°.', 'بما أن ظل الزاوية يساوي قسمة المركبة الرأسية على الأفقية أي ١، فالزاوية ٤٥°.', ['Compute tan θ = v_y / v_x.', 'استخدم علاقة ظل الزاوية بالمركبتين.', 'tan 45° = 1.']],
    ['medium', 'An astronaut drops a wrench from 1.8 m on the Moon (g_moon ≈ g_earth / 6). Compared to Earth, how does the fall time change?', 'أسقط رائد فضاء أداة من ارتفاع ١٫٨ متر على سطح القمر حيث الجاذبية سدس جاذبية الأرض. كيف يتغير زمن السقوط؟', 'Fall time increases by factor √6 (≈ 2.45× longer)', 'يزداد زمن السقوط بمقدار جذر ٦ (نحو ٢٫٤٥ ضعف)', [['Fall time increases six-fold (6×)', 'يزداد ٦ أضعاف'], ['Fall time drops to one-sixth', 'يقل إلى السدس'], ['Fall time remains identical', 'يبقى الزمن نفسه']], 'Because t = √(2h/g), dividing g by 6 multiplies fall time by √6.', 'الزمن يتناسب عكسياً مع الجذر التربيعي لتسارع الجاذبية؛ لذا يزداد بمقدار جذر ٦.', ['Check t = sqrt(2h / g) when g → g/6.', 'انظر إلى موقع الجاذبية تحت الجذر في قانون الزمن.', '1 / sqrt(1/6) = sqrt(6).']],
    ['hard', 'Two stones are released from the same cliff edge: Stone A is dropped from rest, while Stone B is thrown horizontally at 25 m/s at the same instant. Which lands first (neglecting air)?', 'أُفلت حجر A من السكون من حافة جرف، وبالتزامن قُذف حجر B أفقياً بسرعة ٢٥ م/ث من الارتفاع نفسه. أيهما يصل الأرض أولاً بإهمال الهواء؟', 'Both stones reach the ground at the exact same instant', 'يصل الحجران إلى سطح الأرض في اللحظة نفسها تماماً', [['Stone A lands first because its path is shorter', 'يصل الحجر A أولاً لقصر مساره'], ['Stone B lands first because its total speed is faster', 'يصل الحجر B أولاً لكبر سرعته الكلية'], ['Stone B lands twice as late due to horizontal glide', 'يتأخر B للضعف بسبب سرعته الأفقية']], 'Vertical acceleration g acts identically on both with v_0y = 0; horizontal velocity has zero influence on vertical drop duration.', 'الحركة الرأسية مستقلة تماماً عن الأفقية؛ كلا الحجرين يبدأ بسرعة رأسية صفرية ويقطع الارتفاع نفسه بالتسارع نفسه.', ['Separate vertical y-motion from horizontal x-motion.', 'افصل المحور الرأسي عن الأفقي تماماً.', 'Both have v_0y = 0 and Δy = −H.']],
    ['hard', 'In a shooting-monkey experiment, a dart launcher aims directly along a straight line at a target held high on a branch. At the exact moment the dart fires, the target drops from rest. What occurs?', 'في تجربة تصويب قذيفة مباشرة نحو هدف معلق يسقط من السكون لحظة الإطلاق نفسها، ماذا يحدث؟', 'The dart strikes the falling target midair regardless of firing speed (above minimum reach)', 'تصيب القذيفة الهدف الساقط في الهواء لأن الجاذبية تسقطهما بالمسافة نفسها', [['The dart sails straight over the falling target', 'تمر القذيفة أعلى الهدف الساقط'], ['The dart drops underneath the target early', 'تسقط القذيفة أسفل الهدف'], ['It only hits if fired horizontally at 0°', 'لا تصيبه إلا عند الإطلاق الأفقي']], 'Both target and dart fall below the straight line-of-sight by the exact same vertical gravity drop ½ g t² at any time t.', 'الهدف يسقط من السكون مسافة \\(\\frac{1}{2}gt^2\\)، والقذيفة تنحرف عن خط التصويب المستقيم بالمسافة نفسها تماماً.', ['Compare vertical drop ½ g t² of both objects below the aiming line.', 'قارن مقدار هبوط كل منهما عن خط النظر المستقيم.', 'Gravity pulls both downward equally from the line of sight.']],
    ['hard', 'A car goes around a flat circle at constant speed v. Compare the directions of velocity v⃗ and acceleration a⃗ at every instant.', 'تدور سيارة في مسار دائري أفقي بسرعة قياسية ثابتة. ما العلاقة الاتجاهية بين متجه السرعة ومتجه التسارع في كل لحظة؟', 'They are strictly perpendicular (90° apart): v⃗ tangent, a⃗ toward center', 'متعامدان دائماً (٩٠°): السرعة مماسية والتسارع نحو المركز', [['They point parallel in the forward tangent direction', 'متوازيان في اتجاه المماس'], ['They point opposite at 180°', 'متعاكسان بزاوية ١٨٠°'], ['Acceleration points radially outward away from center', 'التسارع يتجه نحو الخارج']], 'Uniform circular motion produces purely radial centripetal acceleration perpendicular to tangential velocity, altering direction without changing speed.', 'التسارع المركزي عمودي دائماً على السرعة المماسية ليغيّر اتجاهها فقط دون تغيير مقدارها.', ['Parallel acceleration changes speed; perpendicular acceleration curves path.', 'التسارع الموازي يغير المقدار والعمودي يغير الاتجاه.', 'Center-seeking a⃗ ⊥ tangent v⃗.']],
    ['hard', 'Suppose an object moves along the x-axis with velocity v(t) = 12 − 3t. Between t = 0 and t = 6 s, how does displacement compare to distance?', 'يتحرك جسم على محور أفقي وفق السرعة \\(v(t) = 12 - 3t\\) بين \\(t = 0\\) و\\(t = 6\\text{ s}\\). كيف تقارن الإزاحة بالمسافة؟', 'Displacement is +18 m while distance traveled is 30 m', 'الإزاحة +١٨ متراً بينما المسافة المقطوعة ٣٠ متراً', [['Both equal +18 m', 'كلاهما ١٨ متراً'], ['Both equal 30 m', 'كلاهما ٣٠ متراً'], ['Displacement is 24 m while distance is 18 m', 'الإزاحة ٢٤ والمسافة ١٨']], 'Velocity crosses zero at t = 4 s: forward triangle (0..4 s) has area +½(4)(12) = +24 m; backward triangle (4..6 s) has area −½(2)(6) = −6 m. Net Δx = 18 m, distance = 30 m.', 'يتوقف الجسم عند ٤ ثوانٍ ثم يعكس حركته؛ الإزاحة ٢٤ − ٦ = +١٨، أما المسافة ٢٤ + ٦ = ٣٠.', ['Find the time when v(t) = 0 to locate the reversal.', 'أوجد لحظة انعدام السرعة لتحديد نقطة الانعكاس.', 'Compute forward and backward triangle areas separately.']],
    ['hard', 'What must be true when adding three vectors A + B + C = 0 graphically tip-to-tail?', 'ماذا يتحقق هندسياً عند جمع ثلاثة متجهات غير خطية جمعاً متجهياً يساوي صفراً؟', 'Their tip-to-tail vectors form a closed triangle', 'تكوّن المتجهات المرسومة متتابعة مثلثاً مغلقاً', [['All three vectors must have equal length', 'يجب أن تتساوى أطوالها الثلاثة'], ['One vector must have zero magnitude', 'يجب انعدام أحدها'], ['Angles between consecutive vectors must all equal 90°', 'يجب أن تكون الزوايا قائمة']], 'Zero vector sum means returning identically to the starting tail, closing a triangle (satisfying the triangle inequality).', 'انعدام المحصلة يعني العودة لنقطة البداية نفسها بتشكيل مضلع مثلثي مغلق.', ['Trace tip-to-tail from origin back to origin.', 'تتبع رسم الرأس على الذيل للعودة إلى نقطة الأصل.', 'Closed loop = zero resultant.']],
    ['hard', 'A boat crosses a fast river aimed 30° upstream so its actual path across the water goes straight perpendicular to the banks. How do boat speed and current speed relate?', 'قارب يوجه مقدمته بزاوية ٣٠° عكس التيار ليعبر النهر عمودياً تماماً نحو الضفة المقابلة. ما العلاقة بين سرعة القارب والتيار؟', 'Current speed equals v_boat sin 30° = 0.5 v_boat', 'سرعة التيار تساوي نصف سرعة القارب في الماء الساكن', [['Current speed equals v_boat cos 30°', 'تساوي جيب تمام ٣٠° من سرعة القارب'], ['Current speed exceeds boat speed', 'سرعة التيار أكبر من القارب'], ['Boat speed equals current speed exactly', 'تتساوى السرعتان']], 'To cancel downstream drift completely, the upstream component v_boat sin 30° must balance v_river.', 'لالغاء الانجراف الجانبي تماماً، تعادل المركبة المعاكسة للتيار \\(v_b\\sin 30^\\circ\\) سرعة التيار.', ['Resolve boat velocity along the river-bank axis.', 'حلل سرعة القارب بموازاة ضفة النهر.', 'v_river = v_boat sin 30°.']],
    ['hard', 'An elevator moves downward while accelerating upward (slowing down to stop at the ground floor). Which direction do velocity and acceleration vectors point?', 'مصعد يتحرك للأسفل ويتباطأ ليتوقف عند الطابق الأرضي. ما اتجاه كل من السرعة والتسارع؟', 'Velocity points downward; acceleration points upward', 'السرعة للأسفل والتسارع للأعلى', [['Both velocity and acceleration point downward', 'كلاهما للأسفل'], ['Velocity points upward; acceleration points downward', 'السرعة للأعلى والتسارع للأسفل'], ['Both velocity and acceleration equal zero', 'كلاهما يساوي صفراً']], 'Direction of motion sets velocity (downward); slowing down requires acceleration opposite to velocity (upward).', 'اتجاه الحركة يحدد اتجاه السرعة (لأسفل)، والتباطؤ يتطلب تسارعاً معاكساً له (لأعلى).', ['Velocity follows motion direction; braking acceleration opposes velocity.', 'السرعة تتبع اتجاه الحركة والتسارع يعاكسها عند التباطؤ.', 'Down + slowing → a points up.']],
    ['hard', 'Two stones are launched simultaneously from the same height: Stone 1 straight up at +v₀, Stone 2 straight down at −v₀. Ignoring air drag, how do their speeds compare when hitting the ground below?', 'أُطلق حجران من ارتفاع واحد بسرعة مقدارها \\(v_0\\)، الأول رأسياً للأعلى والثاني رأسياً للأسفل. كيف تقارن سرعتاهما لحظة الاصطدام بالأرض؟', 'Both strike the ground at the exact same speed', 'يصطدمان بالأرض بالسرعة نفسها تماماً', [['Stone 2 hits faster because it never climbed', 'الثاني أسرع لأنه لم يصعد'], ['Stone 1 hits faster because it falls from higher apex', 'الأول أسرع لأنه سقط من قمة أعلى'], ['Stone 1 hits with half the speed of Stone 2', 'الأول بنصف سرعة الثاني']], 'When Stone 1 returns to launch height it has speed −v₀ downward, identical to Stone 2’s initial condition, so both land at the same speed √(v₀² + 2gh).', 'عند عودة الحجر الأول إلى مستوى الإطلاق تصبح سرعته لأسفل \\(v_0\\) مطابقةً للثاني، فيصلان بالسرعة النهائية نفسها.', ['Apply v_f² = v_0² + 2 g h using (−v_0)² = (+v_0)².', 'تذكر أن مربع السرعة الابتدائية متساوٍ في الحالتين.', 'Speed at ground depends on v_0² and h, not launch sign.']],
    ['hard', 'In a projectile graph y(x) = x − 0.04 x², how do you read the horizontal range directly without calculus?', 'في معادلة مسار المقذوف \\(y(x) = x - 0.04x^2\\) على أرض أفقية، كيف تحسب المدى الأفقي مباشرة؟', 'Factor y(x) = x(1 − 0.04x) = 0 to locate landing root x = 25 m', 'بجعل الارتفاع صفراً وحل المعادلة \\(x(1 - 0.04x) = 0\\) لينتج ٢٥ متراً', [['Evaluate y(0) at the origin', 'إيجاد قيمة الدالة عند الصفر'], ['Multiply coefficient 0.04 by 100', 'ضرب المعامل في ١٠٠'], ['Read slope at x = 25 m', 'حساب الميل عند ٢٥']], 'Landing occurs when elevation returns to y = 0 (excluding launch x = 0), yielding 1 − 0.04x = 0 → x = 25 m.', 'يصل المقذوف للأرض عند عودة الارتفاع y إلى الصفر؛ فنحل لإيجاد الجذر غير الصفري.', ['Set y = 0 for ground impact.', 'ضع الارتفاع يساوي صفراً عند السقوط.', 'Solve 0.04 x = 1.']],
    ['hard', 'If air drag is included on an upward-tossed ball, how does ascent time compare with descent time back to hand height?', 'عند أخذ مقاومة الهواء بالحسبان لكرة مقذوفة للأعلى عائدة إلى نقطة القذف، كيف يقارن زمن الصعود بزمن الهبوط؟', 'Descent takes LONGER than ascent because air drag reduces speed and average deceleration is smaller downward', 'زمن الهبوط أطول من زمن الصعود لأن مقاومة الهواء تعاكس الجاذبية أثناء الهبوط فتُبطئه', [['Ascent and descent times stay strictly symmetric', 'يتساويان تماماً'], ['Ascent takes longer because gravity pulls harder going up', 'الصعود أطول'], ['Air drag cancels gravity completely during fall', 'تلغي المقاومة الجاذبية أثناء الهبوط']], 'Going up, gravity + drag both pull down (a > g, short time); coming down, drag opposes gravity (a < g, slower average speed over same height → longer time).', 'أثناء الصعود يجتمع الوزن والمقاومة للأسفل فيتسارع التوقف، وأثناء الهبوط تعاكس المقاومة الوزن فيقل التسارع ويطول الزمن.', ['Check net vertical acceleration going up (g + f/m) vs down (g − f/m).', 'قارن محصلة القوى صعوداً وهبوطاً.', 'Lower downward acceleration over equal distance takes longer.']],
    ['hard', 'Why does a speedometer measure instantaneous speed rather than average velocity?', 'لماذا يعطي عداد السرعة في السيارة السرعة اللحظية القياسية وليس السرعة المتجهة المتوسطة؟', 'It reads wheel rotation rate at that instant without recording direction or cumulative displacement', 'لأنه يقيس معدل دوران العجلات في تلك اللحظة دون رصد الاتجاه أو الإزاحة الكلية', [['Because cars only travel along straight north lines', 'لأن السيارة تسير شمالاً فقط'], ['Because wheel odometers track negative vectors', 'لأن العداد يقيس متجهات سالبة'], ['Because speedometers integrate force over mass', 'لأنه يكامل القوة على الكتلة']], 'Speedometers track scalar wheel speed at each moment regardless of turns or closed-loop displacement.', 'يقيس العداد سرعة دوران العجلات اللحظية بغض النظر عن اتجاه المسار أو العودة لنقطة البداية.', ['Think about driving in a circle at 60 km/h.', 'فكر في القيادة في دوار بسرعة ثابتة ٦٠ كم/س.', 'Instantaneous speed has magnitude only at one moment.']],
    ['hard', 'An object has acceleration a(t) = 6t starting from rest at t = 0. Why can you NOT use Δx = ½ a t² with instantaneous a(t) directly?', 'يتحرك جسم من السكون بتسارع متغير \\(a(t) = 6t\\). لماذا لا يصح استخدام العلاقة \\(\\Delta x = \\frac{1}{2}at^2\\) مباشرة؟', 'Standard SUVAT equations assume strictly CONSTANT acceleration', 'لأن معادلات الحركة التقليدية مشتقة بشرط ثبات التسارع تماماً', [['Because t cannot be squared when starting from rest', 'لأن الزمن لا يُربّع من السكون'], ['Because acceleration is in m/s rather than m/s²', 'لاختلاف الوحدة'], ['Because mass changes as acceleration grows', 'لتغير الكتلة مع التسارع']], 'Kinematics formulas v = v₀ + at and Δx = v₀t + ½at² apply exclusively when acceleration is uniform (constant in time).', 'القوانين الخطية للحركة تفترض تسارعاً ثابتاً لا يتغير مع الزمن.', ['Check the core assumption behind constant-acceleration formulas.', 'تحقق من الشرط الأساسي لاشتقاق معادلات الحركة.', 'Non-constant a(t) breaks constant-a equations.']],
    ['hard', 'A cyclist pedals east at 8 m/s while rain drops fall vertically relative to ground at 6 m/s. At what speed does rain hit the cyclist’s face shield?', 'يركب دراج شرقاً بسرعة ٨ م/ث بينما تسقط قطرات المطر رأسياً بالنسبة للأرض بسرعة ٦ م/ث. ما سرعة ارتطام المطر بالراكب؟', '10 m/s angled forward toward the cyclist', '١٠ م/ث بزاوية مائلة للأمام', [['14 m/s vertically downward', '١٤ م/ث رأسياً'], ['2 m/s horizontally backward', '٢ م/ث أفقياً'], ['6 m/s vertically regardless of cycling speed', '٦ م/ث رأسياً']], 'Relative velocity combines perpendicular horizontal (−8 m/s) and vertical (−6 m/s) components: √(8² + 6²) = 10 m/s.', 'السرعة النسبية للمطر بالنسبة للدراج محصلة متجهين متعامدين: ٨ م/ث أفقياً و٦ م/ث رأسياً، ومقدارها ١٠ م/ث.', ['Apply relative vector subtraction v_rain − v_cyclist.', 'طبق طرح المتجهين المتعامدين للسرعة النسبية.', '3-4-5 right triangle scaled ×2.']],
  ];
  pushConcepts(out, concepts, ['Scalar Quantities', 'كميات قياسية', 'Vector Quantities', 'كميات متجهة'], 'E1');
  return finalizeChapter('est2phys-mechanics-kinematics', out);
}

// ── Ch 2: Newton's Laws, Equilibrium, Circular Motion & Gravitation ────────────
function buildEst2Ch2() {
  const out = [];
  const push = (spec, sub) => out.push({ sub, spec });
  const rigs = [
    ['an industrial cargo pallet', 'منصة شحن صناعية', 'across a warehouse floor', 'فوق أرضية مستودع'],
    ['a steel machine housing', 'هيكل آلة فولاذي', 'on a horizontal assembly bed', 'على منصة تجميع أفقية'],
    ['a calibration sled block', 'كتلة معايرة منزلقة', 'along a brushed aluminum guide', 'على مجرى ألمنيوم مصقول'],
    ['a shipping container skid', 'حاوية شحن منزلقة', 'across a concrete bay', 'عبر رصيف تحميل خرساني'],
    ['an engineering test crate', 'صندوق اختبار هندسي', 'over a leveled friction deck', 'فوق سطح احتكاك مستوٍ'],
    ['a turbine rotor block', 'كتلة دوّار توربيني', 'along a flat steel skid', 'فوق مزلجة فولاذية مستوية'],
    ['a heavy tool cabinet', 'خزانة أدوات ثقيلة', 'across a workshop floor', 'على أرضية ورشة عمل'],
    ['a laboratory mass block', 'كتلة مخبرية قياسية', 'over a calibrated bench', 'فوق طاولة معايرة أفقية'],
  ];

  // 1. Easy: F_net = m*a with opposing friction
  for (let k = 0; k < 8; k++) {
    const m = 4 + (k % 4) * 2;
    const a = 2.5 + k * 0.5;
    const ff = 8 + (k % 3) * 4;
    const fPush = roundNice(m * a + ff);
    const [rE, rA, cE, cA] = rigs[k];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Horizontal Force Balance (${k})`, `جدول توازن القوى (${k})`, ['Mass (kg)', 'Pull F (N)', 'Friction (N)'], ['الكتلة', 'قوة السحب', 'الاحتكاك'], [[String(m), String(fPush), String(ff)]], [[String(m), String(fPush), String(ff)]])
      : fKind === 'bars'
        ? H.figBars(`Pull vs Friction (m=${m}kg)`, `مقارنة السحب والاحتكاك (${m} كجم)`, ['Pull F (N)', 'Friction f (N)'], ['السحب', 'الاحتكاك'], [fPush, ff])
        : {};
    const midEn = k % 2 === 0
      ? `a horizontal pull of \\(${fPush}\\text{ N}\\) drags the \\(${m}\\text{ kg}\\) load against \\(${ff}\\text{ N}\\) kinetic friction`
      : `while kinetic friction opposes motion with \\(${ff}\\text{ N}\\), a \\(${fPush}\\text{ N}\\) cable pulls the \\(${m}\\text{ kg}\\) block horizontally`;
    const midAr = k % 2 === 0
      ? `تسحب قوة أفقية \\(${fPush}\\text{ N}\\) كتلة \\(${m}\\text{ kg}\\) في مواجهة احتكاك حركي \\(${ff}\\text{ N}\\)`
      : `تؤثر قوة دفع أفقية \\(${fPush}\\text{ N}\\) على كتلة \\(${m}\\text{ kg}\\) مع وجود احتكاك معاكس قدره \\(${ff}\\text{ N}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('its horizontal acceleration', '\\(\\text{m/s}^2\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('التسارع الأفقي الناتج', '\\(\\text{m/s}^2\\)')}`,
      val: a,
      alts: makeUniqueAlts(a, [roundNice(fPush / m, 2), roundNice((fPush + ff) / m, 2), a + 2, a - 1]),
      solEn: `Net force \\(${fPush} - ${ff} = ${roundNice(m * a)}\\text{ N}\\), so \\(a = \\frac{${roundNice(m * a)}}{${m}} = ${a}\\text{ m/s}^2\\).`,
      solAr: `القوة المحصلة \\(${roundNice(m * a)}\\text{ N}\\)، إذن التسارع \\(\\frac{${roundNice(m * a)}}{${m}} = ${a}\\text{ m/s}^2\\).`,
      hintsEn: ['Subtract opposing friction from applied force.', 'Divide net force by object mass.', 'Confirm units N/kg = m/s².'],
      hintsAr: ['اطرح قوة الاحتكاك من القوة المؤثرة أولاً.', 'اقسم المحصلة على الكتلة.', 'تحقق من وحدة التسارع.'],
      sympy_cert: makeExactCert(`(sp.Rational(${Math.round(fPush * 10)},10) - (${ff})) / (${m})`, a),
      ...fig,
    }, 'dyn-n2l');
  }

  // 2. Easy: Kinetic friction fk = mu_k * m * 9.8
  for (let k = 0; k < 8; k++) {
    const m = 5 + k * 5;
    const mu = roundNice(0.15 + (k % 4) * 0.05, 2);
    const fk = roundNice(mu * m * 9.8);
    const [rE, rA, cE, cA] = rigs[(k + 1) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Kinetic Friction Parameters (${k})`, `جدول معامل الاحتكاك (${k})`, ['Mass (kg)', 'mu_k', 'g (m/s^2)'], ['الكتلة', 'المعامل', 'الجاذبية'], [[String(m), String(mu), '9.8']], [[String(m), String(mu), '9.8']])
      : fKind === 'graph'
        ? H.figPlot(`Friction vs Normal Force (mu=${mu})`, `منحنى الاحتكاك والقوة العمودية`, [0, m * 12], [0, fk + 20], [`${mu}*x`], [[roundNice(m * 9.8, 1), fk]])
        : {};
    const midEn = k % 2 === 0
      ? `the \\(${m}\\text{ kg}\\) load slides across a flat deck having \\(\\mu_k = ${mu}\\) (\\(g = 9.8\\text{ m/s}^2\\))`
      : `sliding over a horizontal surface with \\(\\mu_k = ${mu}\\), the \\(${m}\\text{ kg}\\) block experiences gravity \\(g = 9.8\\text{ m/s}^2\\)`;
    const midAr = k % 2 === 0
      ? `تنزلق الكتلة \\(${m}\\text{ kg}\\) على سطح أفقي معامل احتكاكه الحركي \\(${mu}\\) (\\(g = 9.8\\text{ m/s}^2\\))`
      : `تتحرك كتلة \\(${m}\\text{ kg}\\) فوق سطح أفقي بمعامل احتكاك حركي \\(${mu}\\) وتسارع جاذبية \\(9.8\\text{ m/s}^2\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the kinetic friction force', '\\(\\text{N}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('قوة الاحتكاك الحركي', '\\(\\text{N}\\)')}`,
      val: fk,
      alts: makeUniqueAlts(fk, [roundNice(mu * m, 2), roundNice(m * 9.8, 2), fk + 8, fk - 5]),
      solEn: `Normal force \\(F_N = ${m}(9.8) = ${roundNice(m * 9.8)}\\text{ N}\\), so \\(f_k = ${mu}(${roundNice(m * 9.8)}) = ${fk}\\text{ N}\\).`,
      solAr: `القوة العمودية \\(${roundNice(m * 9.8)}\\text{ N}\\)، إذن الاحتكاك الحركي \\(${fk}\\text{ N}\\).`,
      hintsEn: ['Compute normal force F_N = m g on level ground.', 'Multiply F_N by kinetic coefficient mu_k.', 'Friction cannot exceed full weight.'],
      hintsAr: ['احسب القوة العمودية \\(F_N = mg\\).', 'اضرب القوة العمودية في معامل الاحتكاك.', 'الاحتكاك أقل من الوزن الكلي.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(mu * 100)},100) * (${m}) * sp.Rational(98,10)`, fk),
      ...fig,
    }, 'dyn-fric');
  }

  // 3. Easy: Elevator apparent weight FN = m(9.8 +/- a)
  for (let k = 0; k < 8; k++) {
    const m = 50 + k * 5;
    const up = k % 2 === 0;
    const a = 1.2 + (k % 4) * 0.4;
    const fn = roundNice(m * (up ? 9.8 + a : 9.8 - a));
    const [rE, rA, cE, cA] = rigs[(k + 2) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Elevator Load-Cell Table (${k})`, `جدول قراءة ميزان المصعد (${k})`, ['Mass (kg)', 'Accel Direction', 'a (m/s^2)'], ['الكتلة', 'اتجاه التسارع', 'التسارع'], [[String(m), up ? 'Upward' : 'Downward', String(a)]], [[String(m), up ? 'أعلى' : 'أسفل', String(a)]])
      : fKind === 'bars'
        ? H.figBars(`Elevator Acceleration Data #${k}`, `بيانات تسارع المصعد ${k}`, ['Mass (kg)', 'g (m/s^2)', 'a (m/s^2)'], ['الكتلة', 'الجاذبية', 'التسارع'], [m, 9.8, a])
        : {};
    const midEn = up
      ? `a \\(${m}\\text{ kg}\\) payload rests on a scale inside an elevator accelerating upward at \\(${a}\\text{ m/s}^2\\) (\\(g = 9.8\\text{ m/s}^2\\))`
      : `an elevator carrying a \\(${m}\\text{ kg}\\) crate accelerates downward at \\(${a}\\text{ m/s}^2\\) (\\(g = 9.8\\text{ m/s}^2\\))`;
    const midAr = up
      ? `تستقر كتلة \\(${m}\\text{ kg}\\) على ميزان داخل مصعد يتسارع للأعلى بمقدار \\(${a}\\text{ m/s}^2\\) (\\(g = 9.8\\text{ m/s}^2\\))`
      : `يتسارع مصعد يحمل كتلة \\(${m}\\text{ kg}\\) نحو الأسفل بمقدار \\(${a}\\text{ m/s}^2\\) (\\(g = 9.8\\text{ m/s}^2\\))`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the normal force reading on the floor scale', '\\(\\text{N}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('قراءة الميزان للوزن الظاهري', '\\(\\text{N}\\)')}`,
      val: fn,
      alts: makeUniqueAlts(fn, [roundNice(m * 9.8, 1), roundNice(m * (up ? 9.8 - a : 9.8 + a), 1), fn + 40, fn - 30]),
      solEn: `Apply \\(F_N = m(g ${up ? '+' : '-'} a) = ${m}(9.8 ${up ? '+' : '-'} ${a}) = ${fn}\\text{ N}\\).`,
      solAr: `بتطبيق قانون الوزن الظاهري \\(F_N = m(9.8 ${up ? '+' : '-'} ${a}) = ${fn}\\text{ N}\\).`,
      hintsEn: [up ? 'Upward acceleration increases apparent weight.' : 'Downward acceleration reduces apparent weight.', 'Compute F_N = m (g ± a).', 'Compare against true weight m g.'],
      hintsAr: [up ? 'التسارع للأعلى يزيد القراءة عن الوزن الحقيقي.' : 'التسارع للأسفل ينقص القراءة عن الوزن الحقيقي.', 'احسب \\(F_N = m(g \\pm a)\\).', 'قارن الناتج مع الوزن الساكن.'],
      sympy_cert: makeExactCert(`(${m}) * (sp.Rational(98,10) ${up ? '+' : '-'} sp.Rational(${Math.round(a * 10)},10))`, fn),
      ...fig,
    }, 'dyn-elev');
  }

  // 4. Easy: Hooke's law F = k * x
  for (let k = 0; k < 8; k++) {
    const kst = 150 + k * 50;
    const xcm = 4 + (k % 4) * 2;
    const F = roundNice(kst * (xcm / 100));
    const [rE, rA, cE, cA] = rigs[(k + 3) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Hooke Spring Stretch Table (${k})`, `جدول استطالة النابض (${k})`, ['Stiffness k (N/m)', 'Extension (cm)', 'Force (N)'], ['ثابت النابض', 'الاستطالة سم', 'القوة'], [[String(kst), String(xcm), '?']], [[String(kst), String(xcm), '؟']])
      : fKind === 'graph'
        ? H.figPlot(`Hooke Restoring Force Line (k=${kst})`, `منحنى قانون هوك الخطي`, [0, 0.15], [0, F + 10], [`${kst}*x`], [[roundNice(xcm / 100, 2), F]])
        : {};
    const midEn = k % 2 === 0
      ? `a precision calibration spring (\\(k = ${kst}\\text{ N/m}\\)) stretches by \\(${xcm}\\text{ cm}\\) within its elastic limit`
      : `extending a linear coil spring of constant \\(k = ${kst}\\text{ N/m}\\) by \\(${xcm}\\text{ cm}\\)`;
    const midAr = k % 2 === 0
      ? `يستطيل نابض معايرة ثابته \\(k = ${kst}\\text{ N/m}\\) بمقدار \\(${xcm}\\text{ cm}\\) ضمن حد المرونة`
      : `عند شد نابض خطي ثابته \\(k = ${kst}\\text{ N/m}\\) ليستطيل مسافة \\(${xcm}\\text{ cm}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the elastic restoring force', '\\(\\text{N}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('قوة الاستعادة المرونية', '\\(\\text{N}\\)')}`,
      val: F,
      alts: makeUniqueAlts(F, [kst * xcm, roundNice(F * 2, 1), F + 5, F - 3]),
      solEn: `Convert extension \\(${xcm}\\text{ cm} = ${roundNice(xcm / 100, 3)}\\text{ m}\\); then \\(F = kx = (${kst})(${roundNice(xcm / 100, 3)}) = ${F}\\text{ N}\\).`,
      solAr: `نحوّل الاستطالة للمتر فتصبح \\(${roundNice(xcm / 100, 3)}\\text{ m}\\)، ثم \\(F = kx = ${F}\\text{ N}\\).`,
      hintsEn: ['Convert cm to meters by dividing by 100.', 'Apply Hooke’s law F = k x.', 'Verify units (N/m) × m = N.'],
      hintsAr: ['حوّل السنتيمتر إلى متر بالقسمة على ١٠٠.', 'طبق قانون هوك \\(F = kx\\).', 'تأكد أن وحدة الثابت مضروبة في المتر تعطي نيوتن.'],
      sympy_cert: makeExactCert(`(${kst}) * sp.Rational(${xcm}, 100)`, F),
      ...fig,
    }, 'dyn-hooke');
  }

  // 5. Easy: Planetary surface weight W = m * g_planet
  for (let k = 0; k < 8; k++) {
    const m = 40 + k * 10;
    const gp = [3.7, 8.9, 1.6, 24.8, 10.4, 3.7, 11.2, 8.9][k];
    const Wp = roundNice(m * gp);
    const [rE, rA, cE, cA] = rigs[(k + 4) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Planetary Gravity Weight Log (${k})`, `جدول الوزن الكوكبي (${k})`, ['Mass (kg)', 'Local g (m/s^2)', 'Weight (N)'], ['الكتلة', 'جاذبية الكوكب', 'الوزن'], [[String(m), String(gp), '?']], [[String(m), String(gp), '؟']])
      : fKind === 'bars'
        ? H.figBars(`Planetary Surface Parameters #${k}`, `معطيات الكتلة والجاذبية ${k}`, ['Mass (kg)', 'Surface g'], ['الكتلة', 'الجاذبية'], [m, gp])
        : {};
    const midEn = k % 2 === 0
      ? `a rover instrument of mass \\(${m}\\text{ kg}\\) is deployed onto an exoplanet surface where \\(g_{\\text{local}} = ${gp}\\text{ m/s}^2\\)`
      : `standing on an expedition world with gravitational field \\(${gp}\\text{ m/s}^2\\), a \\(${m}\\text{ kg}\\) lander unit is weighed`;
    const midAr = k % 2 === 0
      ? `تهبط أداة علمية كتلتها \\(${m}\\text{ kg}\\) على سطح كوكب تسارع جاذبيته \\(${gp}\\text{ m/s}^2\\)`
      : `تُقاس قوة الجاذبية على وحدة هبوط كتلتها \\(${m}\\text{ kg}\\) فوق سطح شدة مجاله \\(${gp}\\text{ m/s}^2\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('its local gravitational weight', '\\(\\text{N}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('وزنها الجاذبي المحلي', '\\(\\text{N}\\)')}`,
      val: Wp,
      alts: makeUniqueAlts(Wp, [roundNice(m * 9.8, 1), roundNice(m / gp, 1), Wp + 25, Wp - 15]),
      solEn: `Gravitational weight equals \\(W = m g_{\\text{local}} = (${m})(${gp}) = ${Wp}\\text{ N}\\).`,
      solAr: `الوزن يساوي حاصل ضرب الكتلة في الجاذبية المحلية: \\((${m})(${gp}) = ${Wp}\\text{ N}\\).`,
      hintsEn: ['Mass stays invariant everywhere; weight equals m × g_local.', 'Multiply mass in kg by local gravitational acceleration.', 'Confirm units yield Newtons.'],
      hintsAr: ['الكتلة ثابتة في كل مكان أما الوزن فيساوي الكتلة × الجاذبية المحلية.', 'اضرب الكتلة بالكيلوجرام في جاذبية الكوكب.', 'الوحدة النهائية هي النيوتن.'],
      sympy_cert: makeExactCert(`(${m}) * sp.Rational(${Math.round(gp * 10)},10)`, Wp),
      ...fig,
    }, 'dyn-weight');
  }

  // 6. Medium: Centripetal force Fc = m v^2 / r
  for (let k = 0; k < 8; k++) {
    const m = 600 + k * 200;
    const r = [25, 40, 50, 80, 100, 45, 64, 50][k];
    const v = [10, 20, 15, 20, 30, 15, 16, 25][k];
    const fc = roundNice((m * v * v) / r);
    const [rE, rA, cE, cA] = rigs[(k + 5) % 8];
    const fKind = k <= 1 ? 'circle' : (k === 4 ? 'table' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'circle'
      ? H.figCircle(`Circular Test Loop #${k} (v=${v}m/s)`, `المسار الدائري ${k}`, r, 90, `v=${v} m/s`, `r=${r} m`)
      : fKind === 'table'
        ? tbl(`Circular Turn Telemetry (${k})`, `جدول الحركة الدائرية (${k})`, ['Mass (kg)', 'Speed (m/s)', 'Radius (m)'], ['الكتلة', 'السرعة', 'نصف القطر'], [[String(m), String(v), String(r)]], [[String(m), String(v), String(r)]])
        : {};
    const midEn = k % 2 === 0
      ? `a \\(${m}\\text{ kg}\\) vehicle rounds a flat circular curve of radius \\(${r}\\text{ m}\\) at steady speed \\(${v}\\text{ m/s}\\)`
      : `cornering along a horizontal arc of radius \\(${r}\\text{ m}\\) at \\(${v}\\text{ m/s}\\), a \\(${m}\\text{ kg}\\) rig maintains circular path`;
    const midAr = k % 2 === 0
      ? `تدور مركبة كتلتها \\(${m}\\text{ kg}\\) في منعطف دائري أفقي نصف قطره \\(${r}\\text{ m}\\) بسرعة ثابتة \\(${v}\\text{ m/s}\\)`
      : `تقطع عربة كتلتها \\(${m}\\text{ kg}\\) قوساً دائرياً نصف قطره \\(${r}\\text{ m}\\) بسرعة \\(${v}\\text{ m/s}\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the required inward centripetal force', '\\(\\text{N}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('القوة الجاذبة المركزية اللازمة', '\\(\\text{N}\\)')}`,
      val: fc,
      alts: makeUniqueAlts(fc, [roundNice((m * v) / r, 1), roundNice((v * v) / r, 1), fc + 400, fc - 300]),
      solEn: `Centripetal force \\(F_c = \\frac{mv^2}{r} = \\frac{(${m})(${v}^2)}{${r}} = ${fc}\\text{ N}\\).`,
      solAr: `القوة المركزية \\(F_c = \\frac{mv^2}{r} = \\frac{(${m})(${v}^2)}{${r}} = ${fc}\\text{ N}\\).`,
      hintsEn: ['Apply F_c = m v² / r.', 'Square tangential speed v before dividing by radius r.', 'Check units kg·m/s² = N.'],
      hintsAr: ['استخدم قانون القوة المركزية \\(F_c = mv^2/r\\).', 'ربّع السرعة المماسية قبل القسمة على نصف القطر.', 'تحقق من وحدة النيوتن.'],
      sympy_cert: makeExactCert(`(${m}) * (${v})**2 / (${r})`, fc),
      ...fig,
    }, 'dyn-cent');
  }

  // 7. Medium: Frictionless 30 deg incline parallel force or normal force (sin 30 = 0.5)
  for (let k = 0; k < 8; k++) {
    const m = 10 + k * 5;
    const Fpar = roundNice(m * 9.8 * 0.5);
    const [rE, rA, cE, cA] = rigs[(k + 6) % 8];
    const fKind = k <= 1 ? 'triangle' : (k === 4 ? 'table' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'triangle'
      ? H.figTriangle(`30-Degree Ramp Geometry #${k}`, `مثلث المنحدر ٣٠° (${k})`, [[0, 0], [34.6, 0], [34.6, 20]], ['Base', 'Height', `m=${m}kg`], ['30°', '90°', '60°'], 1)
      : fKind === 'table'
        ? tbl(`Inclined Plane Log (${k})`, `جدول المستوى المائل (${k})`, ['Mass (kg)', 'Incline', 'Friction'], ['الكتلة', 'زاوية الميل', 'الاحتكاك'], [[String(m), '30°', 'None']], [[String(m), '٣٠°', 'مهمل']])
        : {};
    const midEn = k % 2 === 0
      ? `the \\(${m}\\text{ kg}\\) load rests on a frictionless ramp tilted at \\(30^\\circ\\) above horizontal (\\(g = 9.8\\text{ m/s}^2\\))`
      : `placed on a smooth \\(30^\\circ\\) inclined chute under gravity \\(g = 9.8\\text{ m/s}^2\\), the \\(${m}\\text{ kg}\\) block is held stationary by a parallel cable`;
    const midAr = k % 2 === 0
      ? `تستقر كتلة \\(${m}\\text{ kg}\\) على مستوى مائل أملس زاويته \\(30^\\circ\\) فوق الأفقي (\\(g = 9.8\\text{ m/s}^2\\))`
      : `على منحدر أملس يميل بزاوية \\(30^\\circ\\)، يُمسَك جسم كتلته \\(${m}\\text{ kg}\\) بحبل موازٍ للسطح (\\(g = 9.8\\text{ m/s}^2\\))`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the downslope gravitational force component', '\\(\\text{N}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('مركبة الوزن الموازية للمنحدر', '\\(\\text{N}\\)')}`,
      val: Fpar,
      alts: makeUniqueAlts(Fpar, [roundNice(m * 9.8, 1), roundNice(m * 4.9 * 2, 1), Fpar + 12, Fpar - 8]),
      solEn: `Downslope gravity component equals \\(mg\\sin 30^\\circ = (${m})(9.8)(0.5) = ${Fpar}\\text{ N}\\).`,
      solAr: `المركبة الموازية للمنحدر تساوي \\(mg\\sin 30^\\circ = (${m})(9.8)(0.5) = ${Fpar}\\text{ N}\\).`,
      hintsEn: ['Downslope gravity component equals m g sin θ.', 'Recall sin 30° = 0.5.', 'The parallel pull equals half the total weight.'],
      hintsAr: ['المركبة الموازية للميل تساوي \\(mg\\sin\\theta\\).', 'تذكر أن جيب ٣٠° يساوي نصفاً.', 'نصف الوزن الكلي يسحب الجسم لأسفل المنحدر.'],
      sympy_cert: makeExactCert(`(${m}) * sp.Rational(98,10) * sp.sin(sp.pi/6)`, Fpar),
      ...fig,
    }, 'dyn-ramp');
  }

  // 8. Medium: Atwood machine acceleration a = (m2 - m1)/(m1 + m2) * g
  const atPairs = [[3, 7], [4, 6], [2, 8], [6, 14], [5, 15], [7, 13], [8, 12], [1, 9]];
  for (let k = 0; k < 8; k++) {
    const [m1, m2] = atPairs[k];
    const a = roundNice(((m2 - m1) / (m1 + m2)) * 9.8);
    const [rE, rA, cE, cA] = rigs[(k + 7) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Atwood Pulley Mass Table (${k})`, `جدول كتل البكرة المزدوجة (${k})`, ['Left m1 (kg)', 'Right m2 (kg)', 'g (m/s^2)'], ['الكتلة اليسرى', 'الكتلة اليمنى', 'الجاذبية'], [[String(m1), String(m2), '9.8']], [[String(m1), String(m2), '9.8']])
      : fKind === 'bars'
        ? H.figBars(`Atwood Hanging Masses #${k}`, `الكتلتان المعلقتان ${k}`, ['Mass m1', 'Mass m2'], ['الكتلة ١', 'الكتلة ٢'], [m1, m2])
        : {};
    const midEn = k % 2 === 0
      ? `masses \\(m_1 = ${m1}\\text{ kg}\\) and \\(m_2 = ${m2}\\text{ kg}\\) hang on opposite sides of a light frictionless Atwood pulley (\\(g = 9.8\\text{ m/s}^2\\))`
      : `an ideal Atwood pulley links hanging blocks \\(${m1}\\text{ kg}\\) and \\(${m2}\\text{ kg}\\) released from rest under \\(g = 9.8\\text{ m/s}^2\\)`;
    const midAr = k % 2 === 0
      ? `تتدلى كتلتان \\(m_1 = ${m1}\\text{ kg}\\) و\\(m_2 = ${m2}\\text{ kg}\\) على جانبي بكرة مثالية ملساء (\\(g = 9.8\\text{ m/s}^2\\))`
      : `تربط بكرة أتود مهملة الاحتكاك والكتلة بين جسمين معلقين \\(${m1}\\text{ kg}\\) و\\(${m2}\\text{ kg}\\) تحت \\(g = 9.8\\text{ m/s}^2\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the common acceleration magnitude of the blocks', '\\(\\text{m/s}^2\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('مقدار تسارع المجموعة', '\\(\\text{m/s}^2\\)')}`,
      val: a,
      alts: makeUniqueAlts(a, [roundNice(((m2 + m1) / (m2 - m1)) * 1.0, 2), roundNice(((m2 - m1) / m2) * 9.8, 2), a + 1.96, Math.max(0.49, a - 0.98)]),
      solEn: `Net driving force \\((m_2 - m_1)g\\) accelerates total mass \\(m_1 + m_2\\): \\(a = \\frac{${m2} - ${m1}}{${m2} + ${m1}}(9.8) = ${a}\\text{ m/s}^2\\).`,
      solAr: `القوة المحركة الصافية تحرك مجموع الكتلتين: \\(a = \\frac{${m2}-${m1}}{${m2}+${m1}}(9.8) = ${a}\\text{ m/s}^2\\).`,
      hintsEn: ['Both blocks move together, so total inertia is m_1 + m_2.', 'Net unbalanced gravity equals (m_2 − m_1) g.', 'Compute a = [(m_2 − m_1) / (m_1 + m_2)] g.'],
      hintsAr: ['تتحرك الكتلتان معاً؛ لذا الكتلة الكلية هي مجموعهما.', 'القوة المحصلة تساوي فرق الكتلتين مضروباً في الجاذبية.', 'اقسم القوة المحصلة على مجموع الكتلتين.'],
      sympy_cert: makeExactCert(`((${m2}) - (${m1})) * sp.Rational(98,10) / ((${m1}) + (${m2}))`, a),
      ...fig,
    }, 'dyn-atwood');
  }

  // 9. Medium: Balanced torque lever F1*r1 = F2*r2
  for (let k = 0; k < 8; k++) {
    const f1 = 40 + k * 20;
    const r1 = 1.5 + (k % 3) * 0.5;
    const f2 = 60 + (k % 4) * 20;
    // make sure (f1 * r1) / f2 is clean: use f1=60+k*15, r1=2.0, f2=40+(k%3)*20? Wait:
    const F1 = 120 + k * 20;
    const R1 = 1.5 + (k % 2) * 0.5;
    const F2 = [90, 80, 100, 120, 150, 160, 120, 100][k];
    const R2 = roundNice((F1 * R1) / F2);
    const [rE, rA, cE, cA] = rigs[k];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'numberline' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Static Torque Balance Table (${k})`, `جدول اتزان العزوم (${k})`, ['Left Load (N)', 'Left Arm (m)', 'Right Load (N)'], ['القوة اليسرى', 'الذراع الأيسر', 'القوة اليمنى'], [[String(F1), String(R1), String(F2)]], [[String(F1), String(R1), String(F2)]])
      : fKind === 'numberline'
        ? H.figNumberline(`Lever Fulcrum Positions #${k}`, `مواضع الأثقال حول الارتكاز ${k}`, -3, 5, 1, [{ x: -R1, label: `${F1}N` }, { x: 0, label: 'Pivot' }], [{ x: -R1, label: 'ثقل ١' }, { x: 0, label: 'الارتكاز' }])
        : {};
    const midEn = k % 2 === 0
      ? `a uniform beam pivots at its center while \\(${F1}\\text{ N}\\) hangs \\(${R1}\\text{ m}\\) left of the fulcrum and \\(${F2}\\text{ N}\\) hangs on the right`
      : `to keep a centrally pivoted uniform bar in horizontal equilibrium, \\(${F1}\\text{ N}\\) sits \\(${R1}\\text{ m}\\) left while \\(${F2}\\text{ N}\\) balances it on the right`;
    const midAr = k % 2 === 0
      ? `يرتكز لوح متجانس من منتصفه ويُعلق ثقل \\(${F1}\\text{ N}\\) يساراً على بُعد \\(${R1}\\text{ m}\\) وثقل \\(${F2}\\text{ N}\\) على اليمين`
      : `لتحقيق الاتزان الدوراني للوح متجانس مرتكز في وسطه، وُضع \\(${F1}\\text{ N}\\) يساراً ببعد \\(${R1}\\text{ m}\\) ويوازنه \\(${F2}\\text{ N}\\) يميناً`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the right-side lever arm distance', '\\(\\text{m}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('ذراع القوة على الجانب الأيمن', '\\(\\text{m}\\)')}`,
      val: R2,
      alts: makeUniqueAlts(R2, [roundNice((F2 * R1) / F1, 2), roundNice(R1 + 1, 2), R2 + 1.5, R2 + 2.5]),
      solEn: `Equating counter-clockwise and clockwise torques gives \\((${F1})(${R1}) = (${F2})r_2 \\Rightarrow r_2 = ${R2}\\text{ m}\\).`,
      solAr: `بتساوي العزمين: \\((${F1})(${R1}) = (${F2})r_2 \\Rightarrow r_2 = ${R2}\\text{ m}\\).`,
      hintsEn: ['Beam weight passes through the central pivot (zero torque).', 'Set F_1 r_1 = F_2 r_2.', 'Solve for right-side distance r_2.'],
      hintsAr: ['وزن اللوح يمر بمحور الارتكاز فعزمه صفر.', 'ساوِ العزم الأيسر بالعزم الأيمن \\(F_1 r_1 = F_2 r_2\\).', 'اقسم على القوة اليمنى لإيجاد البعد.'],
      sympy_cert: makeExactCert(`(${F1}) * sp.Rational(${Math.round(R1 * 10)},10) / (${F2})`, R2),
      ...fig,
    }, 'dyn-torque');
  }

  // 10. Medium: Universal gravitation inverse-square scaling F2 = F1 * (r1/r2)^2
  for (let k = 0; k < 8; k++) {
    const scale = [2, 3, 4, 5, 2, 3, 4, 5][k];
    const closer = k % 2 === 1;
    const F1 = closer ? 100 + k * 25 : (scale * scale) * (10 + k * 5);
    const F2 = roundNice(closer ? F1 * scale * scale : F1 / (scale * scale));
    const [rE, rA, cE, cA] = rigs[(k + 1) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Gravitational Distance Scaling (${k})`, `جدول تغير الجاذبية مع المسافة (${k})`, ['Initial F (N)', 'Distance Ratio r2/r1'], ['القوة الابتدائية', 'نسبة البعد'], [[String(F1), closer ? `1/${scale}` : String(scale)]], [[String(F1), closer ? `1/${scale}` : String(scale)]])
      : fKind === 'graph'
        ? H.figPlot(`Inverse-Square Gravity Profile #${k}`, `منحنى التربيع العكسي للجاذبية`, [1, 6], [0, Math.max(F1, F2) * 1.1], [`${F1}/(x*x)`], [[scale, F2]])
        : {};
    const midEn = closer
      ? `gravitational attraction between two satellites equals \\(${F1}\\text{ N}\\) at baseline separation, and their center-to-center distance shrinks to \\(1/${scale}\\) of its initial value`
      : `two spacecraft pull on each other with \\(${F1}\\text{ N}\\) before moving apart to \\(${scale}\\) times their initial center-to-center distance`;
    const midAr = closer
      ? `تبلغ قوة التجاذب الجاذبي بين جسمين \\(${F1}\\text{ N}\\) ثم تتقلص المسافة بين مركزيهما إلى \\(1/${scale}\\) من قيمتها الأصلية`
      : `يتجاذب قمران بقوة \\(${F1}\\text{ N}\\) ثم تتضاعف المسافة الفاصلة بين مركزيهما بمقدار \\(${scale}\\) مرات`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the new gravitational force magnitude', '\\(\\text{N}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('مقدار قوة الجاذبية الجديدة', '\\(\\text{N}\\)')}`,
      val: F2,
      alts: makeUniqueAlts(F2, [roundNice(closer ? F1 * scale : F1 / scale, 2), F1, F2 + 25, Math.max(2, F2 - 10)]),
      solEn: `By Newton’s inverse-square law \\(F \\propto 1/r^2\\), ${closer ? 'shrinking' : 'expanding'} distance by factor \\(${scale}\\) ${closer ? 'multiplies' : 'divides'} force by \\(${scale}^2 = ${scale * scale}\\), giving \\(${F2}\\text{ N}\\).`,
      solAr: `وفق قانون التربيع العكسي تتناسب القوة عكسياً مع مربع المسافة؛ لذا ${closer ? 'تتضاعف' : 'تنقسم'} القوة على \\(${scale}^2\\) لتساوي \\(${F2}\\text{ N}\\).`,
      hintsEn: ['Gravitational force varies inversely with distance squared (1/r²).', `Square the distance factor ${scale}.`, closer ? 'Closer bodies pull more strongly.' : 'Farther bodies pull much more weakly.'],
      hintsAr: ['تتناسب قوة الجاذبية عكسياً مع مربع المسافة.', `ربّع معامل المسافة \\(${scale}\\).`, closer ? 'الاقتراب يضاعف القوة.' : 'الابتعاد يضعف القوة بمقدار المربع.'],
      sympy_cert: makeExactCert(closer ? `(${F1}) * (${scale})**2` : `(${F1}) / (${scale})**2`, F2),
      ...fig,
    }, 'dyn-grav');
  }

  // 11. Hard: Coupled multi-car tension T = m_rear * F_pull / (m_front + m_rear)
  for (let k = 0; k < 8; k++) {
    const mFront = 12 + k * 2;
    const mRear = 8 + k * 2;
    const aSys = 2 + (k % 4) * 0.5;
    const fPull = roundNice((mFront + mRear) * aSys);
    const T = roundNice(mRear * aSys);
    const [rE, rA, cE, cA] = rigs[(k + 2) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Coupled Train Tension Log (${k})`, `جدول شد الوصلة الخلفية (${k})`, ['Front m1 (kg)', 'Rear m2 (kg)', 'Lead Pull (N)'], ['الأمامية', 'الخلفية', 'سحب القاطرة'], [[String(mFront), String(mRear), String(fPull)]], [[String(mFront), String(mRear), String(fPull)]])
      : fKind === 'bars'
        ? H.figBars(`Coupled Masses & Pull #${k}`, `كتلتا العربتين وقوة السحب ${k}`, ['Front m1', 'Rear m2', 'Pull/10'], ['الأمامية', 'الخلفية', 'السحب/١٠'], [mFront, mRear, roundNice(fPull / 10, 2)])
        : {};
    const midEn = k % 2 === 0
      ? `a lead car (\\(${mFront}\\text{ kg}\\)) linked by a tow bar to a rear trailer (\\(${mRear}\\text{ kg}\\)) is pulled forward over frictionless rails by \\(${fPull}\\text{ N}\\)`
      : `an engine pulling \\(${fPull}\\text{ N}\\) accelerates a frictionless two-car assembly consisting of a \\(${mFront}\\text{ kg}\\) front car towing a \\(${mRear}\\text{ kg}\\) rear car`;
    const midAr = k % 2 === 0
      ? `تُسحب عربة أمامية (\\(${mFront}\\text{ kg}\\)) موصولة بقضيب سحب إلى مقطورة خلفية (\\(${mRear}\\text{ kg}\\)) على مسار أملس بقوة أمامية \\(${fPull}\\text{ N}\\)`
      : `تجر قوة أمامية \\(${fPull}\\text{ N}\\) قطاراً ملساً من عربتين: أمامية كتلتها \\(${mFront}\\text{ kg}\\) وخلفية كتلتها \\(${mRear}\\text{ kg}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the tension in the coupling bar between the two cars', '\\(\\text{N}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('قوة الشد في الوصلة بين العربتين', '\\(\\text{N}\\)')}`,
      val: T,
      alts: makeUniqueAlts(T, [roundNice(mFront * aSys, 1), fPull, T + 12, T - 8]),
      solEn: `System acceleration is \\(a = \\frac{${fPull}}{${mFront}+${mRear}} = ${aSys}\\text{ m/s}^2\\); coupling tension pulls only the rear car: \\(T = ${mRear}(${aSys}) = ${T}\\text{ N}\\).`,
      solAr: `تسارع المجموعة \\(${aSys}\\text{ m/s}^2\\)، وبما أن الشد يسحب الخلفية وحدها فإن \\(T = ${mRear} \\times ${aSys} = ${T}\\text{ N}\\).`,
      hintsEn: ['First find system acceleration a = F_pull / (m_front + m_rear).', 'Isolate the rear car on its own free-body diagram.', 'Tension equals m_rear × a.'],
      hintsAr: ['أوجد أولاً تسارع العربتين معاً بقسمة القوة على مجموع الكتلتين.', 'اعزل العربة الخلفية وحدها في مخطط القوى.', 'قوة الشد تساوي كتلة العربة الخلفية في التسارع.'],
      sympy_cert: makeExactCert(`(${mRear}) * sp.Rational(${Math.round(fPull * 10)},10) / ((${mFront}) + (${mRear}))`, T),
      ...fig,
    }, 'dyn-train');
  }

  // 12. Hard: Flat curve maximum safe speed v_max = sqrt(mu_s * 9.8 * r)
  const bankSets = [[0.2, 5, 3.13], [0.5, 20, 9.9], [0.4, 10, 6.26], [0.25, 40, 9.9]];
  // Make EXACT squares under sqrt(mu_s * 9.8 * r)!
  // Let mu_s * r = 10 * n^2 / 2 = 5 * n^2? Wait: 9.8 = 49/5! So mu_s * 9.8 * r = (49/5) * (5 * k^2) = 49 * k^2 -> sqrt = 7 * k!
  // Let's pick mu_s and r so mu_s * r = 5 * n^2:
  // k=0: mu=0.25, r=20 -> 5 -> v=7
  // k=1: mu=0.50, r=40 -> 20 -> v=14
  // k=2: mu=0.45, r=100 -> 45 -> v=21
  // k=3: mu=0.80, r=100 -> 80 -> v=28
  // k=4: mu=0.40, r=50 -> 20 -> v=14? Wait make k=4 distinct: mu=0.50, r=90 -> 45 -> v=21!
  // Let's make 8 completely distinct (mu, r, v):
  const curveTuples = [
    [0.25, 20, 7],
    [0.50, 40, 14],
    [0.45, 100, 21],
    [0.80, 100, 28],
    [0.40, 50, 14],
    [0.20, 100, 14],
    [0.50, 125, 24.7487], // wait: make exact! 5*n^2: for n=2.5 -> 31.25 -> mu=0.625, r=50 -> 31.25 -> 31.25*9.8 = 306.25 -> sqrt = 17.5!
    [0.75, 60, 21],
  ];
  const exactCurves = [
    [0.25, 20, 7],
    [0.40, 50, 14],
    [0.45, 100, 21],
    [0.80, 100, 28],
    [0.625, 50, 17.5],
    [0.20, 25, 7], // wait: 0.2*25 = 5 -> 7; let's use n=1.5 -> 5*2.25 = 11.25 -> mu=0.45, r=25 -> v=10.5!
    [0.50, 90, 21], // wait: n=3.5 -> 5*12.25 = 61.25 -> mu=0.6125 no; use n=5 -> 125 -> mu=0.50, r=250 -> v=35!
    [0.60, 75, 21], // wait: n=2 -> mu=0.20, r=100 -> v=14; n=4 -> mu=0.32, r=250 -> 80 -> v=28!
  ];
  const curveSpecs = [
    [0.25, 20, 7],
    [0.45, 25, 10.5],
    [0.40, 50, 14],
    [0.625, 50, 17.5],
    [0.45, 100, 21],
    [0.80, 100, 28],
    [0.50, 250, 35],
    [0.32, 250, 28],
  ];
  for (let k = 0; k < 8; k++) {
    const [mu, rad, vmax] = curveSpecs[k];
    const [rE, rA, cE, cA] = rigs[(k + 3) % 8];
    const fKind = k <= 1 ? 'circle' : (k === 4 ? 'table' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'circle'
      ? H.figCircle(`Flat Skidpad Curve #${k} (mu=${mu})`, `منعطف الاحتكاك السكوني ${k}`, rad, 90, `mu=${mu}`, `r=${rad} m`)
      : fKind === 'table'
        ? tbl(`Skidpad Safety Limit Table (${k})`, `جدول حد الانزلاق (${k})`, ['Radius r (m)', 'Static mu_s', 'g (m/s^2)'], ['نصف القطر', 'الاحتكاك السكوني', 'الجاذبية'], [[String(rad), String(mu), '9.8']], [[String(rad), String(mu), '9.8']])
        : {};
    const midEn = k % 2 === 0
      ? `a vehicle navigates an unbanked curve of radius \\(${rad}\\text{ m}\\) on pavement with static friction coefficient \\(\\mu_s = ${mu}\\) (\\(g = 9.8\\text{ m/s}^2\\))`
      : `traveling around a flat horizontal turn of radius \\(${rad}\\text{ m}\\), tires grip asphalt characterized by \\(\\mu_s = ${mu}\\) (\\(g = 9.8\\text{ m/s}^2\\))`;
    const midAr = k % 2 === 0
      ? `تسير مركبة على منعطف أفقي غير مائل نصف قطره \\(${rad}\\text{ m}\\) بمعامل احتكاك سكوني \\(\\mu_s = ${mu}\\) (\\(g = 9.8\\text{ m/s}^2\\))`
      : `تنعطف عربة في مسار دائري مستوٍ نصف قطره \\(${rad}\\text{ m}\\) على سطح معامل احتكاكه السكوني \\(\\mu_s = ${mu}\\) (\\(g = 9.8\\text{ m/s}^2\\))`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the maximum safe speed before skidding', '\\(\\text{m/s}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('أقصى سرعة آمنة دون انزلاق', '\\(\\text{m/s}\\)')}`,
      val: vmax,
      alts: makeUniqueAlts(vmax, [roundNice(vmax * 2, 1), roundNice(mu * rad, 1), vmax + 4, Math.max(2, vmax - 3)]),
      solEn: `Equate maximum static friction to centripetal demand: \\(\\mu_s m g = \\frac{m v^2}{r} \\Rightarrow v_{\\max} = \\sqrt{(${mu})(9.8)(${rad})} = ${vmax}\\text{ m/s}\\).`,
      solAr: `بمساواة أقصى احتكاك سكوني بالقوة المركزية: \\(v_{\\max} = \\sqrt{(${mu})(9.8)(${rad})} = ${vmax}\\text{ m/s}\\).`,
      hintsEn: ['Set maximum lateral friction μ_s m g equal to m v² / r.', 'Notice object mass cancels cleanly out of both sides.', 'Take sqrt(μ_s g r).'],
      hintsAr: ['ساوِ أقصى قوة احتكاك سكوني بالقوة الجاذبة المركزية.', 'تُختصر الكتلة من طرفي المعادلة.', 'احسب الجذر التربيعي لـ \\(\\mu_s g r\\).'],
      sympy_cert: makeExactCert(`sp.sqrt(sp.Rational(${Math.round(mu * 1000)},1000) * sp.Rational(98,10) * (${rad}))`, vmax),
      ...fig,
    }, 'dyn-bank');
  }

  // 13. Hard: Kepler's 3rd Law T2 = T1 * (r2/r1)^(3/2)
  for (let k = 0; k < 8; k++) {
    const rScale = k % 2 === 0 ? 4 : 9;
    const mult = k < 4 ? 1 : 2; // T1 in days/hours
    const T1 = (k % 2 === 0) ? (3 + k) : (2 + k);
    // Keep clean T2: if r2 = rScale * r1 -> T2 = T1 * rScale^(3/2) -> 8 or 27 times T1!
    // Or if shrinking r2 = r1 / rScale -> make T1 a multiple of 8 or 27!
    const shrink = k >= 4;
    const factor = rScale === 4 ? 8 : 27;
    const tInit = shrink ? factor * (2 + (k - 4)) : (3 + k * 2);
    const tFinal = shrink ? (2 + (k - 4)) : tInit * factor;
    const [rE, rA, cE, cA] = rigs[(k + 4) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'circle' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Kepler Orbital Period Table (${k})`, `جدول كبلر للمدارات (${k})`, ['Orbit 1 Period (days)', 'Radius Ratio r2/r1'], ['الزمن الدوري ١', 'نسبة نصف القطر'], [[String(tInit), shrink ? `1/${rScale}` : String(rScale)]], [[String(tInit), shrink ? `1/${rScale}` : String(rScale)]])
      : fKind === 'circle'
        ? H.figCircle(`Circular Planetary Orbit #${k}`, `المدار الدائري ${k}`, rScale, 120, `T1=${tInit} d`, `r2=${rScale}r1`)
        : {};
    const midEn = shrink
      ? `an inner probe moves to a circular orbit whose radius is \\(1/${rScale}\\) that of an outer satellite orbiting with period \\(${tInit}\\text{ days}\\)`
      : `comparing two circular orbits around a star, satellite A orbits with period \\(${tInit}\\text{ days}\\) while satellite B orbits at \\(${rScale}\\) times A’s orbital radius`;
    const midAr = shrink
      ? `يدور قمر خارجي بزمن دوري \\(${tInit}\\text{ days}\\) بينما يدور مجس داخلي في مدار نصف قطره \\(1/${rScale}\\) من نصف قطر الخارجي`
      : `يدور قمر صناعي بزمن دوري \\(${tInit}\\text{ days}\\) حول كوكب، بينما يدور قمر ثانٍ على بُعد يساوي \\(${rScale}\\) أمثال نصف قطر الأول`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the orbital period of the second satellite', 'days')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الزمن الدوري للقمر الثاني', 'أيام')}`,
      val: tFinal,
      alts: makeUniqueAlts(tFinal, [shrink ? roundNice(tInit / rScale, 2) : tInit * rScale, tInit, tFinal + 16, Math.max(1, tFinal - 1)]),
      solEn: `By Kepler’s Third Law \\(T^2 \\propto r^3\\), scaling radius by \\(${shrink ? `1/${rScale}` : rScale}\\) scales period by \\((${shrink ? `1/${rScale}` : rScale})^{3/2} = ${shrink ? `1/${factor}` : factor}\\), yielding \\(${tFinal}\\text{ days}\\).`,
      solAr: `وفق قانون كبلر الثالث يتناسب مربع الزمن الدوري مع مكعب نصف القطر؛ لذا يتغير الزمن الدوري بعامل \\(${shrink ? `1/${factor}` : factor}\\) ليبلغ \\(${tFinal}\\) يوماً.`,
      hintsEn: ['Apply Kepler’s Third Law: (T_2 / T_1)² = (r_2 / r_1)³.', 'Take the square root of the cubed radius ratio.', 'Multiply T_1 by (r_2 / r_1)^(3/2).'],
      hintsAr: ['طبق قانون كبلر الثالث \\((T_2/T_1)^2 = (r_2/r_1)^3\\).', 'كعّب نسبة نصفي القطر ثم خذ الجذر التربيعي.', 'اضرب الزمن الدوري الأول في المعامل الناتج.'],
      sympy_cert: makeExactCert(shrink ? `(${tInit}) * sp.Rational(1, ${rScale})**sp.Rational(3,2)` : `(${tInit}) * (${rScale})**sp.Rational(3,2)`, tFinal),
      ...fig,
    }, 'dyn-kepler');
  }

  // 14. Hard: Rough 30-deg incline constant-speed haul pull F = mg sin 30 + fk
  for (let k = 0; k < 8; k++) {
    const m = 20 + k * 5;
    const fk = 14 + (k % 4) * 6;
    const F = roundNice(m * 4.9 + fk);
    const [rE, rA, cE, cA] = rigs[(k + 5) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Rough Ramp Winch Table (${k})`, `جدول السحب على منحدر خشن (${k})`, ['Mass (kg)', 'Angle', 'Kinetic Friction (N)'], ['الكتلة', 'زاوية الميل', 'الاحتكاك الحركي'], [[String(m), '30°', String(fk)]], [[String(m), '٣٠°', String(fk)]])
      : fKind === 'bars'
        ? H.figBars(`Haul Parameters (m=${m}kg)`, `معطيات السحب الصاعد (${m})`, ['Weight mg/2', 'Friction fk'], ['نصف الوزن', 'الاحتكاك'], [roundNice(m * 4.9, 1), fk])
        : {};
    const midEn = k % 2 === 0
      ? `a winch hauls a \\(${m}\\text{ kg}\\) crate up a rough \\(30^\\circ\\) ramp at constant velocity against \\(${fk}\\text{ N}\\) kinetic friction (\\(g = 9.8\\text{ m/s}^2\\))`
      : `pulled upward at steady speed along a \\(30^\\circ\\) incline experiencing \\(${fk}\\text{ N}\\) kinetic friction, the \\(${m}\\text{ kg}\\) assembly overcomes both gravity and drag (\\(g = 9.8\\text{ m/s}^2\\))`;
    const midAr = k % 2 === 0
      ? `تسحب رافعة صندوقاً كتلته \\(${m}\\text{ kg}\\) للأعلى بسرعة ثابتة على منحدر خشن زاويته \\(30^\\circ\\) في مواجهة احتكاك \\(${fk}\\text{ N}\\) (\\(g = 9.8\\text{ m/s}^2\\))`
      : `لتحريك كتلة \\(${m}\\text{ kg}\\) بسرعة منتظمة صعوداً على سطح مائل بزاوية \\(30^\\circ\\) ضد احتكاك حركي \\(${fk}\\text{ N}\\) (\\(g = 9.8\\text{ m/s}^2\\))`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the upward parallel pulling force required', '\\(\\text{N}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('قوة السحب الموازية المطلوبة للأعلى', '\\(\\text{N}\\)')}`,
      val: F,
      alts: makeUniqueAlts(F, [roundNice(m * 4.9 - fk, 1), roundNice(m * 9.8 + fk, 1), F + 15, F - 10]),
      solEn: `At constant speed (\\(a = 0\\)), upward pull balances both downslope gravity and friction: \\(F = ${m}(9.8)\\sin 30^\\circ + ${fk} = ${roundNice(m * 4.9)} + ${fk} = ${F}\\text{ N}\\).`,
      solAr: `بثبات السرعة تتزن القوة الصاعدة مع مركبة الوزن الموازية والاحتكاك معاً: \\(${roundNice(m * 4.9)} + ${fk} = ${F}\\text{ N}\\).`,
      hintsEn: ['Constant velocity means net parallel force equals zero.', 'Both m g sin 30° and kinetic friction pull downslope against the haul.', 'Add m g sin 30° plus f_k.'],
      hintsAr: ['ثبات السرعة يعني انعدام المحصلة الموازية للميل.', 'تعاكس مركبة الوزن والاحتكاك الحركي اتجاه السحب للأعلى.', 'اجمع مركبة الوزن مع قوة الاحتكاك.'],
      sympy_cert: makeExactCert(`(${m})*sp.Rational(98,10)*sp.sin(sp.pi/6) + (${fk})`, F),
      ...fig,
    }, 'dyn-inclinef');
  }

  // 15. Hard: Bridge beam dual-support reaction force RB = (Wb*(L/2) + WL*x) / L
  for (let k = 0; k < 8; k++) {
    const L = 10;
    const Wb = 400 + k * 100;
    const WL = 200 + (k % 4) * 100;
    const x = 6 + (k % 4); // distance from left pier A
    const RB = roundNice((Wb * 5 + WL * x) / L);
    const [rE, rA, cE, cA] = rigs[(k + 6) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'numberline' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Bridge Beam Support Table (${k})`, `جدول دعامات الجسر (${k})`, ['Span L (m)', 'Beam Wt (N)', 'Load Wt (N)', 'Load Pos x (m)'], ['طول الجسر', 'وزن الجسر', 'وزن الحمل', 'موقع الحمل'], [[String(L), String(Wb), String(WL), String(x)]], [[String(L), String(Wb), String(WL), String(x)]])
      : fKind === 'numberline'
        ? H.figNumberline(`Beam Span Load Positions #${k}`, `مواضع الأحمال على الجسر ${k}`, 0, L, 2, [{ x: 0, label: 'Pier A' }, { x: 5, label: 'CM' }, { x: x, label: 'Load' }, { x: L, label: 'Pier B' }], [{ x: 0, label: 'دعامة أ' }, { x: 5, label: 'مركز' }, { x: x, label: 'حمل' }, { x: L, label: 'دعامة ب' }])
        : {};
    const midEn = k % 2 === 0
      ? `a uniform \\(${L}\\text{ m}\\) steel span weighing \\(${Wb}\\text{ N}\\) rests on end piers A (at \\(0\\text{ m}\\)) and B (at \\(${L}\\text{ m}\\)) while supporting an off-center \\(${WL}\\text{ N}\\) load at \\(x = ${x}\\text{ m}\\) from pier A`
      : `supported at both ends A (\\(x=0\\)) and B (\\(x=${L}\\text{ m}\\)), a uniform \\(${Wb}\\text{ N}\\) bridge deck carries a \\(${WL}\\text{ N}\\) crate stationed \\(${x}\\text{ m}\\) from end A`;
    const midAr = k % 2 === 0
      ? `يرتكز جسر متجانس طوله \\(${L}\\text{ m}\\) ووزنه \\(${Wb}\\text{ N}\\) على دعامتي الطرفين A عند الصفر و B عند \\(${L}\\text{ m}\\)، ويحمل ثقلاً إضافياً \\(${WL}\\text{ N}\\) على بُعد \\(${x}\\text{ m}\\) من الطرف A`
      : `عارضة منتظمة طولها \\(${L}\\text{ m}\\) ووزنها \\(${Wb}\\text{ N}\\) محمولة عند الطرفين A و B، وتحمل صندوقاً وزنه \\(${WL}\\text{ N}\\) على مسافة \\(${x}\\text{ m}\\) من الدعامة A`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the upward support force exerted by pier B', '\\(\\text{N}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('رد الفعل الرأسي عند الدعامة B', '\\(\\text{N}\\)')}`,
      val: RB,
      alts: makeUniqueAlts(RB, [roundNice(Wb + WL - RB, 1), roundNice((Wb + WL) / 2, 1), RB + 40, RB - 30]),
      solEn: `Taking moments about pier A eliminates \\(R_A\\): \\(R_B(${L}) = ${Wb}(5) + ${WL}(${x}) \\Rightarrow R_B = ${RB}\\text{ N}\\).`,
      solAr: `بأخذ العزوم حول الدعامة A: \\(R_B(${L}) = ${Wb}(5) + ${WL}(${x}) \\Rightarrow R_B = ${RB}\\text{ N}\\).`,
      hintsEn: ['Choose end pier A as your pivot so R_A exerts zero torque.', 'Remember uniform beam weight acts at its midpoint (5 m).', 'Sum clockwise torques and divide by span L = 10 m.'],
      hintsAr: ['خذ نقطة الدوران عند الدعامة A لإلغاء رد فعلها.', 'يؤثر وزن العارضة المنتظمة في منتصفها عند ٥ أمتار.', 'اقسم مجموع العزوم على طول العارضة الكلي.'],
      sympy_cert: makeExactCert(`((${Wb})*5 + (${WL})*(${x})) / (${L})`, RB),
      ...fig,
    }, 'dyn-beam');
  }

  // Conceptual (40: 14E, 13M, 13H)
  const concepts = [
    ['easy', 'According to Newton’s First Law, what happens to an isolated spacecraft drifting deep in space when its thrusters shut off?', 'وفق قانون نيوتن الأول، ماذا يحدث لمركبة فضائية في الفضاء السحيق عند إطفاء محركاتها؟', 'It continues moving forever at constant velocity in a straight line', 'تستمر في الحركة بسرعة ثابتة في خط مستقيم للأبد', [['It slows gradually until stopping completely', 'تتباطأ تدريجياً حتى تتوقف'], ['It curves into a circular orbit automatically', 'تنحرف تلقائياً إلى مدار دائري'], ['It reverses direction back toward Earth', 'تعكس حركتها نحو الأرض']], 'With zero net external force, inertia preserves constant speed and straight-line direction.', 'بانعدام القوة المحصلة يحفظ القصور الذاتي السرعة والاتجاه ثابتين دون تغير.', ['Check F_net = 0 implications.', 'تحقق من نتيجة انعدام القوة المحصلة.', 'Motion needs no force to continue in vacuum.']],
    ['easy', 'In Newton’s Third Law, a hammer strikes a nail with force F. How does the nail push back on the hammer?', 'عندما يضرب شاكوش مسماراً بقوة F، كيف يؤثر المسمار في الشاكوش وفق قانون نيوتن الثالث؟', 'With an equal magnitude force F in the exact opposite direction', 'بقوة مساوية في المقدار F ومعاكسة تماماً في الاتجاه', [['With zero force because the nail is lighter', 'بقوة صفر لصغر كتلة المسمار'], ['With a smaller force since the nail moves inward', 'بقوة أصغر لأن المسمار ينغرس'], ['With a larger force because steel is rigid', 'بقوة أكبر لصلابة الفولاذ']], 'Action-reaction pairs between two interacting objects are ALWAYS equal in magnitude and opposite in direction simultaneously.', 'قوتا الفعل ورد الفعل متساويتان في المقدار ومتعاكستان في الاتجاه دائماً مهما اختلفت الكتلتان.', ['Remember F_AB = −F_BA regardless of mass.', 'تذكر تساوي قوتي الفعل ورد الفعل دوماً.', 'Mass differences affect acceleration, not pair force size.']],
    ['easy', 'Which physical property quantifies an object’s intrinsic resistance to changes in its velocity?', 'أي خاصية فيزيائية تقيس ممانعة الجسم لتغير حالته الحركية (القصور الذاتي)؟', 'Inertial mass (in kilograms)', 'الكتلة القصورية بالكيلوجرام', [['Weight in Newtons', 'الوزن بالنيوتن'], ['Surface area in square meters', 'المساحة السطحية'], ['Volume in cubic meters', 'الحجم']], 'Mass measures inertia directly in a = F_net / m; unlike weight, mass remains unchanged across planets.', 'الكتلة هي مقياس القصور الذاتي ولا تتغير من مكان لآخر بعكس الوزن.', ['Contrast mass (intrinsic inertia) vs weight (gravity pull).', 'ميّز بين الكتلة الذاتية والوزن الجاذبي.', 'Look at m inside F = m a.']],
    ['easy', 'If you double the net force acting on a fixed-mass sled while cutting friction to zero, how does its acceleration change?', 'إذا تضاعفت القوة المحصلة المؤثرة على جسم ثابت الكتلة، كيف يتغير تسارعه؟', 'Acceleration doubles proportionally', 'يتضاعف التسارع مرتين طردياً', [['Acceleration halves', 'ينخفض للنصف'], ['Acceleration quadruples', 'يتضاعف ٤ مرات'], ['Acceleration stays unchanged', 'يبقى ثابتاً']], 'By Newton’s Second Law a = F_net / m, acceleration scales linearly with net unbalanced force at fixed mass.', 'من قانون نيوتن الثاني يتناسب التسارع طردياً مع القوة المحصلة عند ثبات الكتلة.', ['Check a = F / m.', 'تحقق من تناسب التسارع مع القوة.', 'Double F → double a.']],
    ['easy', 'Why does sliding friction typically measure LOWER than maximum static starting friction between the same two dry surfaces?', 'لماذا يكون معامل الاحتكاك الحركي غالباً أصغر من معامل الاحتكاك السكوني الأقصى بين السطحين نفسيهما؟', 'Microscopic surface welds continuously break without time to settle deeply during motion', 'لأن التلامسات المجهرية تنفصل أثناء الحركة دون فرصة للانغراس العميق كما في السكون', [['Gravity weakens slightly whenever motion starts', 'تقل الجاذبية عند الحركة'], ['Mass decreases dynamically with velocity', 'تقل الكتلة مع السرعة'], ['Normal force disappears once sliding starts', 'تتلاشى القوة العمودية أثناء الانزلاق']], 'Moving asperities ride higher across microscopic peaks, making μ_k < μ_s for nearly all dry material pairs.', 'في السكون تتداخل نتوءات السطحين بعمق أكبر مما يجعل قوة بدء الحركة أعلى من قوة استمرار الانزلاق.', ['Compare μ_s vs μ_k values.', 'قارن معامل السكون بمعامل الحركة.', 'Breaking static bonds demands higher peak push.']],
    ['easy', 'Which force direction acts perpendicular to the contact surface between a crate and a tilted ramp?', 'ما اتجاه القوة العمودية التي يؤثر بها سطح مائل في صندوق مستقر عليه؟', 'Perpendicular outward away from the ramp surface', 'عمودياً على سطح المنحدر نحو الخارج', [['Straight vertically upward parallel to gravity', 'رأسياً للأعلى عكس الجاذبية تماماً'], ['Downslope parallel to the ramp', 'موازياً للميل للأسفل'], ['Horizontally along the floor', 'أفقياً بموازاة الأرض']], 'The normal force always acts perpendicular ("normal") to the contacting plane, equaling mg cos θ on a passive ramp.', 'القوة العمودية تصنع دائماً زاوية ٩٠° مع سطح التلامس وليس بالضرورة عكس الجاذبية الرأسية.', ['Normal means perpendicular to contact plane.', 'كلمة عمودية تعني متعامدة مع السطح الملامس.', 'Wait: on a ramp, vertical ≠ normal!']],
    ['easy', 'If a book rests motionless on a horizontal desk, which pair of forces are equal in magnitude and opposite in direction ON THE BOOK?', 'عند استقرار كتاب ساكن فوق طاولة أفقية، أي قوتين متزنتين تؤثران مباشرة في الكتاب نفسه؟', 'Earth’s downward gravitational pull and the desk’s upward normal force', 'قوة جذب الأرض للأسفل وقوة رد فعل الطاولة العمودية للأعلى', [['Action of book on Earth and reaction of Earth on book only', 'الفعل ورد الفعل على جسمين مختلفين'], ['Horizontal static friction and air pressure', 'الاحتكاك السكوني وضغط الهواء'], ['Book weight and downward desk push', 'الوزن ودفع الطاولة للأسفل']], 'Equilibrium on a single free-body diagram balances external forces acting directly on that object (weight vs normal support).', 'اتزان الكتاب يعني تساوي القوتين الواقعتين عليه مباشرة: وزنه وقوة دعم الطاولة.', ['Distinguish single-body equilibrium from Third-Law two-body pairs.', 'فرق بين توازن القوى على جسم واحد وزوج نيوتن الثالث.', 'FBD of the book alone shows W and F_N.']],
    ['easy', 'What supplies the inward centripetal force keeping the Moon orbiting nearly circularly around Earth?', 'ما القوة التي توفر الجذب المركزي اللازم لبقاء القمر في مداره حول الأرض؟', 'Earth’s mutual gravitational attraction on the Moon', 'قوة التجاذب الجاذبي المتبادل بين الأرض والقمر', [['Magnetic flux from Earth’s core', 'المجال المغناطيسي الأرضي'], ['Solar wind radiation pressure', 'ضغط الرياح الشمسية'], ['A centrifugal outward tension rope', 'قوة طرد مركزي حقيقية']], 'Gravity acts radially inward toward Earth’s center, continuously curving the Moon’s tangential velocity into an orbit.', 'تعمل الجاذبية الأرضية كقوة مركزية دائمة التوجيه نحو المركز لتثني مسار القمر في مداره.', ['Name the physical interaction pulling Moon toward Earth.', 'سمِّ التفاعل الطبيعي الذي يجذب القمر نحو الأرض.', 'Centripetal force is a role, gravity supplies it.']],
    ['easy', 'Where does the center of gravity of a uniform solid circular hoop lie?', 'أين يقع مركز ثقل حلقة معدنية دائرية منتظمة الكثافة؟', 'At its empty geometric center outside the solid metal', 'في مركزها الهندسي الفارغ خارج المادة المعدنية', [['Uniformly along the bottom edge', 'على الحافة السفلية فقط'], ['At the heaviest welded point on the rim', 'عند أسمك نقطة في الإطار'], ['Directly above the rim at height R', 'فوق الحلقة بارتفاع نصف القطر']], 'Symmetry places center of mass at the geometric center, even when that central point sits in empty space.', 'يقع مركز الكتلة في نقطة التماثل الهندسي للحلقة ولو لم توجد مادة في تلك النقطة.', ['Use radial symmetry of the ring.', 'استخدم التماثل الدائري الكامل للحلقة.', 'Center of mass does not need to lie inside solid material.']],
    ['easy', 'Which SI unit measures mechanical torque?', 'ما الوحدة الدولية لقياس عزم القوة (التورك)؟', 'Newton-meter (N·m)', 'نيوتن·متر (N·m)', [['Newton per meter (N/m)', 'نيوتن لكل متر'], ['Kilogram-meter per second (kg·m/s)', 'كيلوجرام·متر/ثانية'], ['Watt per radian (W/rad)', 'واط لكل راديان']], 'Torque τ = r F sin θ multiplies lever arm (m) by force (N), yielding N·m.', 'العزم هو حاصل ضرب ذراع القوة بالمتر في القوة بالنيوتن.', ['Check formula τ = r F sin θ.', 'تحقق من وحدات \\(\\tau = r F \\sin\\theta\\).', 'Force × distance = N·m.']],
    ['easy', 'If an astronaut travels to a planet with identical mass to Earth but twice Earth’s radius, how does surface gravity g compare?', 'إذا انتقل رائد فضاء إلى كوكب كتلته مساوية لكتلة الأرض ولكن نصف قطره ضعف نصف قطر الأرض، فكيف يتغير تسارع الجاذبية السطحية؟', 'It drops to one-quarter (g / 4)', 'ينخفض إلى الربع (g / 4)', [['It halves to g / 2', 'ينخفض إلى النصف'], ['It quadruples to 4g', 'يتضاعف أربع مرات'], ['It remains equal to g', 'يبقى مساوياً لجاذبية الأرض']], 'Since g = G M / R², doubling planetary radius R divides surface gravity by 2² = 4.', 'من قانون \\(g = GM/R^2\\) مضاعفة نصف القطر تقسم الجاذبية على ٤.', ['Plug 2R into g = G M / R².', 'عوض بضعف نصف القطر في مقام قانون الجاذبية.', '1 / 2² = 1/4.']],
    ['easy', 'Why are doorknobs always mounted near the edge farthest from the hinges?', 'لماذا تُثبت مقابض الأبواب عند الطرف الأبعد عن المفصلات؟', 'To maximize the perpendicular lever arm r and produce needed torque with minimal force', 'لتكبير ذراع القوة r وإنتاج العزم المطلوب بأقل قوة ممكنة', [['To minimize rotational inertia of the door', 'لتقليل القصور الدوراني'], ['To eliminate static friction inside the hinge', 'لإلغاء الاحتكاك'], ['To increase the door’s gravitational weight', 'لزيادة وزن الباب']], 'Because τ = r F, a wider lever arm r achieves the opening torque using much smaller hand force.', 'زيادة المسافة عن محور الدوران تضاعف العزم المبذول بنفس القوة.', ['Recall τ = r F sin θ.', 'تذكر علاقة العزم بذراع القوة.', 'Longer lever arm reduces effort force.']],
    ['easy', 'What condition defines complete static equilibrium for a rigid body?', 'ما الشرطان اللازمان واللذان يحددان الاتزان السكوني الكامل لجسم صلب؟', 'Both net external force equals zero AND net external torque equals zero', 'انعدام محصلة القوى الخارجية وانعدام محصلة العزوم الخارجية معاً', [['Only net horizontal force equals zero', 'انعدام القوى الأفقية فقط'], ['Net torque equals net weight', 'تساوي العزم مع الوزن'], ['Center of mass velocity equals constant 1 m/s', 'ثبات السرعة عند ١ م/ث']], 'Translational equilibrium needs ΣF = 0 and rotational equilibrium needs Στ = 0 simultaneously.', 'الاتزان الكامل يتطلب انتفاء الحركة الانتقالية (انعدام القوى) وانتفاء الدوران (انعدام العزوم).', ['Check both translation and rotation.', 'تحقق من شرطي الاتزان الانتقالي والدوراني.', 'ΣF = 0 and Στ = 0.']],
    ['easy', 'Why do passengers lurch forward when a speeding bus brakes abruptly?', 'لماذا يندفع الركاب للأمام عند توقف الحافلة فجأة؟', 'Their bodies’ inertia tends to preserve their forward velocity while the bus floor slows underneath', 'بفعل القصور الذاتي الذي يحفظ استمرار حركة أجسامهم للأمام بينما تتباطأ الحافلة', [['A real forward force pushes them from behind', 'تؤثر عليهم قوة دفع حقيقية للأمام'], ['Gravity briefly tilts forward during braking', 'يميل اتجاه الجاذبية للأمام'], ['Static friction pulls passengers forward', 'يسحبهم الاحتكاك للأمام']], 'No forward push acts; passengers merely keep moving forward at prior speed until seatbelts/hands apply backward braking force.', 'القصور الذاتي يقاوم التغير المفاجئ في السرعة؛ الجسم يواصل اندفاعه حتى تبطئه قوة خارجية.', ['Apply Newton’s First Law to the passenger.', 'طبق قانون نيوتن الأول على جسم الراكب.', 'Inertia maintains original forward motion.']],
    ['medium', 'A wooden block sits at rest on an inclined plane that slowly tilts steeper without slipping yet. How does the magnitude of static friction change?', 'يستقر صندوق على لوح مائل تزداد زاوية ميله تدريجياً دون انزلاق بعد. كيف يتغير مقدار الاحتكاك السكوني؟', 'It grows proportionally with mg sin θ until reaching maximum slip threshold', 'يزداد طردياً مع \\(mg\\sin\\theta\\) حتى يبلغ حد الانزلاق', [['It stays constant equal to μ_s mg', 'يبقى ثابتاً'], ['It drops proportionally to mg cos θ', 'يقل مع \\(\\cos\\theta\\)'], ['It stays zero until sliding begins', 'يبقى صفراً قبل الحركة']], 'While static, friction matches downslope gravity exactly (f_s = mg sin θ), rising steadily as tilt θ increases.', 'الاحتكاك السكوني يساوي مركبة الوزن الموازية ما دام الجسم ساكناً، لذا يزداد بزيادة زاوية الميل.', ['Balance forces parallel to slope while stationary.', 'وازن القوى الموازية للسطح أثناء السكون.', 'f_s = m g sin θ ≤ μ_s m g cos θ.']],
    ['medium', 'If a car doubles its speed on the exact same circular turn, by what factor must horizontal tire friction increase to avoid skidding?', 'إذا ضاعفت سيارة سرعتها في المنعطف الدائري نفسه، فبكم مرة يجب أن تزيد قوة الاحتكاك الجانبية لمنع الانزلاق؟', 'Four times (4×)', 'أربع مرات (4×)', [['Two times (2×)', 'مرتين فقط'], ['Eight times (8×)', 'ثماني مرات'], ['Unchanged (1×)', 'تبقى ثابتة']], 'Because centripetal demand F_c = mv²/r depends on speed squared, doubling v quadruples needed inward friction.', 'القوة المركزية تتناسب مع مربع السرعة؛ لذا مضاعفة السرعة تتطلب أربعة أضعاف قوة الاحتكاك.', ['Look at v² in F_c = m v² / r.', 'انظر إلى مربع السرعة في قانون القوة المركزية.', 'Compute 2².']],
    ['medium', 'In a conical pendulum swinging horizontally on an angled string, which force component supplies the centripetal acceleration?', 'في بندول مخروطي يدور أفقياً بخيط مائل، أي مركبة قوة توفر التسارع المركزي؟', 'The horizontal inward component of string tension (T sin θ)', 'المركبة الأفقية الداخلية لقوة الشد', [['The vertical upward component of tension (T cos θ)', 'المركبة الرأسية للشد'], ['Downward gravitational weight mg', 'الوزن الرأسي للأسفل'], ['Tangential aerodynamic drag', 'مقاومة الهواء المماسية']], 'Vertical tension component balances weight mg, leaving the inward radial tension component to steer circular motion.', 'المركبة الرأسية توازن الوزن بينما تتجه المركبة الأفقية نحو مركز الدائرة.', ['Resolve string tension into vertical and horizontal axes.', 'حلل قوة الشد إلى مركبتين رأسية وأفقية.', 'Inward horizontal vector curves the bob.']],
    ['medium', 'Why do action and reaction forces in Newton’s Third Law never cancel each other to zero?', 'لماذا لا تلغي قوتا الفعل ورد الفعل بعضهما بعضاً لتصبح المحصلة صفراً؟', 'They act on two different interacting objects, never on the same object', 'لأنهما تؤثران في جسمين مختلفين لا في جسم واحد', [['Because action always occurs slightly earlier than reaction', 'لأن الفعل يسبق رد الفعل زمنياً'], ['Because reaction force is always slightly smaller', 'لأن رد الفعل أصغر قليلاً'], ['Because friction absorbs one of the forces', 'لأن الاحتكاك يمتص إحداهما']], 'Acceleration of any single object depends only on forces applied TO THAT OBJECT; third-law pairs sit on separate bodies.', 'القوى على جسم واحد فقط تُجمع لتحديد تسارعه، أما الفعل ورد الفعل فكل منهما يقع على جسم مستقل.', ['Ask: how many free-body diagrams contain a single pair?', 'اسأل: هل تقع القوتان في مخطط الجسم الحر نفسه؟', 'Different targets → no self-cancellation.']],
    ['medium', 'Which statement holds true for an astronaut floating "weightless" inside an orbiting space station at 400 km altitude?', 'أي عبارة صحيحة عن رائد فضاء يطفو بانعدام وزن ظاهري داخل محطة فضائية تدور على ارتفاع ٤٠٠ كم؟', 'Earth’s gravity there is still ~89% of surface g; both astronaut and station free-fall together around Earth', 'تبلغ جاذبية الأرض هناك نحو ٨٩٪ من قيمتها السطحية، لكن الرائد والمحطة في سقوط حر متزامن حول الأرض', [['Earth’s gravity vanishes completely above 100 km', 'تنعدم الجاذبية تماماً فوق ١٠٠ كم'], ['Centrifugal thrust cancels gravity inside the cabin', 'قوة طرد تلغي الجاذبية'], ['Astronaut mass drops to zero in orbit', 'تنعدم كتلة الرائد']], 'Orbital weightlessness is perpetual free fall where normal support force N = 0 even though gravity remains strong.', 'الجاذبية تبقى قوية عند مدار المحطة وهي التي تحفظه، لكن انعدام رد الفعل الأرضي أثناء السقوط المتواصل يولد الإحساس بانعدام الوزن.', ['Calculate (6371 / 6771)² ≈ 0.89.', 'احسب نسبة الجاذبية على ارتفاع ٤٠٠ كم مقارنة بنصف قطر الأرض.', 'Free fall eliminates normal support force.']],
    ['medium', 'On a frictionless Atwood machine with unequal masses (m₂ > m₁), how does string tension T compare to the weights m₁g and m₂g during acceleration?', 'في آلة أتود ملساء بكتلتين غير متساويتين (\\(m_2 > m_1\\))، كيف يُقارن الشد في الخيط مع وزني الكتلتين؟', 'Tension lies strictly between them: m₁g < T < m₂g', 'الشد محصور بينهما: أكبر من وزن الصغرى وأصغر من وزن الكبرى', [['Tension equals the average (m₁+m₂)g/2', 'يساوي متوسط الوزنين'], ['Tension exceeds m₂g to lift both weights', 'أكبر من وزن الكبرى'], ['Tension equals zero because blocks free-fall', 'ينعدم الشد أثناء السقوط']], 'Lighter m₁ accelerates upward (so T > m₁g) while heavier m₂ accelerates downward (so T < m₂g).', 'الصغرى تتسارع للأعلى فالشد أكبر من وزنها، والكبرى تتسارع للأسفل فالشد أصغر من وزنها.', ['Write F_net for each block separately.', 'اكتب معادلة نيوتن الثانية لكل كتلة على حدة.', 'm1 goes up, m2 goes down.']],
    ['medium', 'How does doubling the linear distance between the Sun and an asteroid change the asteroid’s orbital speed (assuming circular orbit)?', 'إذا تضاعف نصف قطر مدار دائري لكويكب حول الشمس بمقدار ٤ مرات، فكيف تتغير سرعته المدارية؟', 'Orbital speed halves (factor 1/2)', 'تنخفض سرعته المدارية إلى النصف', [['Orbital speed drops to one-quarter', 'تنخفض إلى الربع'], ['Orbital speed doubles', 'تتضاعف مرتين'], ['Orbital speed remains invariant', 'تبقى ثابتة']], 'From mv²/r = GMm/r², circular orbital speed obeys v = √(GM/r), scaling inversely with √r.', 'السرعة المدارية تساوي \\(\\sqrt{GM/r}\\)؛ فبمضاعفة المسافة ٤ مرات تنقسم السرعة على جذر ٤ أي النصف.', ['Derive v = sqrt(G M / r).', 'استنتج قانون السرعة المدارية \\(v = \\sqrt{GM/r}\\).', '1 / sqrt(4) = 1/2.']],
    ['medium', 'Why can a heavy truck take much longer to stop on wet ice than on dry asphalt even with identical brakes?', 'لماذا تحتاج الشاحنة مسافة توقف أطول بكثير على الجليد مقارنة بالإسفلت الجاف رغم كفاءة المكابح؟', 'Maximum static/kinetic tire-to-road friction μ is far smaller on ice, limiting net horizontal stopping force', 'لأن معامل الاحتكاك بين الإطار والجليد منخفض جداً مما يحدّ من القوة الأفقية الكابحة', [['Brakes lose hydraulic pressure in cold weather', 'تضعف المكابح في البرد'], ['Truck mass increases on ice', 'تزداد الكتلة على الجليد'], ['Air resistance reverses push on ice', 'تعكس مقاومة الهواء الدفع']], 'Braking deceleration cannot exceed μg provided by road-tire contact; wet ice slashes μ by roughly 80–90%.', 'قوة التوقف القصوى يحددها الاحتكاك مع الطريق وليس قوة إطباق المكابح على القرص فقط.', ['Identify the external horizontal force stopping the vehicle.', 'حدد القوة الخارجية الأفقية المسؤولة عن إيقاف المركبة.', 'a_max = μ g.']],
    ['medium', 'A rope pulls a sled steadily at angle θ above horizontal across a rough floor. How does tilting the pull upward affect normal force F_N?', 'يسحب حبل مزلجة بزاوية للأعلى فوق أرضية خشنة. كيف يؤثر رفع زاوية السحب على القوة العمودية F_N؟', 'Normal force decreases (F_N = mg − F sin θ), reducing kinetic friction too', 'تقل القوة العمودية لأن المركبة الرأسية للسحب ترفع المزلجة جزئياً فيقل الاحتكاك', [['Normal force increases because total force is angled', 'تزداد القوة العمودية'], ['Normal force stays fixed equal to mg', 'تبقى مساوية للوزن تماماً'], ['Friction rises proportionally to F sin θ', 'يزداد الاحتكاك مع السحب المائل']], 'Upward component F sin θ partially supports weight, lowering ground compression F_N = mg − F sin θ and cutting friction.', 'المركبة الرأسية للسحب تخفف الضغط على الأرضية، فتقل القوة العمودية ويتراجع الاحتكاك معها.', ['Balance vertical forces: F_N + F sin θ = mg.', 'وازن القوى الرأسية مع وجود مركبة السحب للأعلى.', 'Lower F_N → lower μ_k F_N.']],
    ['medium', 'Why does banked highway pavement allow cars to turn safely faster than flat pavement?', 'لماذا تسمح المنعطفات المائلة للطرق السريعة بعبور السيارات بسرعات أعلى أماناً مقارنة بالطرق الأفقية؟', 'The horizontal component of the road’s normal support force pushes inward toward the turn center', 'لأن المركبة الأفقية لرد فعل الطريق العمودي تساعد في توفير القوة الجاذبة المركزية نحو المركز', [['Tilting eliminates gravity completely along the turn', 'يلغي الميل أثر الجاذبية'], ['Tilting increases downward normal force above car weight', 'تزيد القوة العمودية فقط دون اتجاه مركزي'], ['Banked concrete always doubles μ_s', 'يضاعف الميل معامل الاحتكاك']], 'Tilting the road aims normal force F_N inward, providing horizontal component F_N sin θ toward the center without relying solely on friction.', 'يميل متجه القوة العمودية عن الرأسي فتنشأ له مركبة أفقية تتجه نحو مركز المنعطف وتعين الاحتكاك.', ['Resolve tilted normal force N into vertical and radial axes.', 'حلل القوة العمودية المائلة رأسياً وأفقياً.', 'N sin θ points inward toward center.']],
    ['medium', 'If Earth shrank to half its current radius while keeping its exact same total mass, how would your weight at the new surface change?', 'لو انكمشت الأرض إلى نصف نصف قطرها الحالي مع بقاء كتلتها ثابتة، كيف يتغير وزنك على سطحها الجديد؟', 'Your weight would quadruple (4×)', 'يتضاعف وزنك أربع مرات (4×)', [['Your weight would double (2×)', 'يتضاعف مرتين'], ['Your weight would drop to one-quarter', 'يقل إلى الربع'], ['Your weight would stay unchanged', 'يبقى ثابتاً']], 'Surface gravity g = GM/R² increases by 1/(1/2)² = 4 when radius halves at constant mass.', 'نقصان نصف القطر للنصف في المقام المربع يضاعف شدة مجال الجاذبية أربع مرات.', ['Plug R/2 into G M m / R².', 'عوض بنصف القطر الجديد في قانون الجذب العام.', '1 / (1/2)² = 4.']],
    ['medium', 'Which statement describes static equilibrium of a ladder leaning safely against a frictionless vertical wall?', 'أي عبارة تصف اتزان سلم يستند بأمان على جدار رأسي أملس وأرضية خشنة؟', 'Rough floor friction prevents the bottom from slipping outward while balancing horizontal wall push', 'يوفر احتكاك الأرضية السكوني القوة الأفقية المعاكسة لدفع الجدار الأملس لمنع الانزلاق', [['The smooth wall supplies upward friction holding the ladder', 'الجدار الأملس يوفر احتكاكاً للأعلى'], ['Zero horizontal force acts on the ladder base', 'لا توجد قوة أفقية عند القاعدة'], ['Normal force from floor equals wall push', 'تتساوى عمودية الأرض مع دفع الجدار']], 'Smooth wall exerts only horizontal normal push; static floor friction must push inward to keep ΣF_x = 0 and balance torques.', 'الجدار الأملس لا يولد احتكاكاً، لذا يعتمد الاتزان الأفقي على احتكاك الأرضية عند قاعدة السلم.', ['Draw normal forces at wall (horizontal) and floor (vertical).', 'ارسم القوى عند نقطتي التلامس.', 'Something horizontal must balance wall push.']],
    ['medium', 'What happens to the orbital period of a satellite if its mass triples while staying at the exact same circular orbit radius around Earth?', 'ماذا يحدث للزمن الدوري لقمر صناعي إذا تضاعفت كتلته ٣ مرات مع بقائه في المدار الدائري نفسه حول الأرض؟', 'Its orbital period stays completely unchanged', 'يبقى الزمن الدوري ثابتاً دون أي تغير', [['Period increases by √3', 'يزداد بمقدار جذر ٣'], ['Period triples to keep momentum constant', 'يتضاعف ٣ مرات'], ['Period drops to one-third', 'ينخفض إلى الثلث']], 'In circular orbits, satellite mass m cancels out of mv²/r = GMm/r², leaving speed and period dependent solely on M_Earth and r.', 'تُختصر كتلة القمر من معادلة الاتزان المداري؛ فيعتمد الزمن الدوري على كتلة الأرض ونصف القطر فقط.', ['Check whether satellite mass m appears in Kepler’s 3rd law.', 'هل تظهر كتلة القمر الصناعي في قانون كبلر الثالث؟', 'All objects orbit at same speed at same r.']],
    ['hard', 'A heavy block hangs suspended by two ropes angled symmetrically at 30° above horizontal. How does tension T in each rope compare to the block’s weight W?', 'ثقل وزنه W معلق بحبلين متماثلين يميل كل منهما بزاوية ٣٠° فوق الأفقي. كيف يُقارن الشد T في كل حبل بالوزن W؟', 'T equals W exactly (T = W, because 2 T sin 30° = W)', 'الشد في كل حبل يساوي الوزن W تماماً', [['T equals W / 2', 'يساوي نصف الوزن'], ['T equals W / √3', 'يساوي الوزن على جذر ٣'], ['T equals 2W', 'يساوي ضعف الوزن']], 'Vertical balance 2 T sin 30° = W gives 2 T (0.5) = W → T = W.', 'المركبتان الرأسيتان للشد تحملان الوزن معاً: \\(2T\\sin 30^\\circ = W\\) وبما أن \\(\\sin 30^\\circ = 0.5\\) إذن \\(T = W\\).', ['Balance vertical components 2 T sin 30° = W.', 'وازن المركبتين الرأسيتين للشد مع الوزن.', '2 × 0.5 = 1.']],
    ['hard', 'Why is it physically IMPOSSIBLE to stretch a heavy clothesline horizontally until it hangs perfectly straight with zero sag?', 'لماذا يستحيل فيزيائياً شد حبل غسيل ثقيل أفقياً ليصبح مستقيماً تماماً دون أي انحناء للأسفل؟', 'Without a vertical slope angle, rope tension has zero vertical component to support gravity’s downward pull', 'لأن انعدام الميل يعني انعدام المركبة الرأسية لقوة الشد التي تحمل وزن الحبل للأسفل', [['Because steel wire stretches infinitely under tension', 'لأن السلك يتمدد إلى اللانهاية'], ['Because gravity only acts vertically at the endpoints', 'لأن الجاذبية تؤثر في الطرفين فقط'], ['Because horizontal tension cancels normal weight', 'لأن الشد الأفقي يلغي الوزن']], 'Vertical equilibrium requires T sin θ = W/2; if θ → 0, tension T would have to approach infinity.', 'موازنة الوزن تتطلب مركبة رأسية للشد؛ وعند الزاوية صفر تنعدم المركبة الرأسية مما يستلزم قوة شد لا نهائية.', ['Apply 2 T sin θ = mg and test θ → 0°.', 'فكّر في قيمة الشد عندما تؤول زاوية الترهل إلى الصفر.', 'Horizontal forces cannot balance vertical gravity.']],
    ['hard', 'A skydiver jumps out of a high-altitude plane and accelerates downward until reaching terminal velocity. How do downward acceleration and air drag evolve during the fall?', 'قفز مظلي من طائرة وتسارع للأسفل حتى بلغ السرعة الحدية. كيف يتغير تسارعه وقوة مقاومة الهواء أثناء السقوط؟', 'Air drag increases up to mg while downward acceleration smoothly decreases to zero', 'تزداد مقاومة الهواء حتى تساوي الوزن بينما يتناقص التسارع تدريجياً ليصل الصفر', [['Both drag and downward acceleration steadily increase', 'يزداد كل من المقاومة والتسارع معاً'], ['Drag stays constant while velocity peaks', 'تثبت المقاومة وتبلغ السرعة ذروتها'], ['Acceleration increases linearly until parachute deployment', 'يزداد التسارع خطياً']], 'Growing speed raises upward drag f_air until f_air = mg, reducing net force (mg − f_air) and acceleration to zero at terminal velocity.', 'مع ازدياد السرعة تزداد مقاومة الهواء للأعلى فتقل المحصلة وينخفض التسارع حتى ينعدم عند تساوي المقاومة مع الوزن.', ['Write a = (mg − f_drag(v)) / m.', 'اكتب معادلة التسارع مع تزايد مقاومة الهواء.', 'Terminal velocity = dynamic equilibrium (a = 0).']],
    ['hard', 'If you spin a bucket of water in a vertical circle at minimum threshold speed at the top so water does not spill, what equals the water’s centripetal force at the apex?', 'عند تدوير دلو ماء في دائرة رأسية بأدنى سرعة تمنع انسكاب الماء عند القمة، ما الذي يوفر القوة الجاذبة المركزية عند القمة؟', 'Gravitational weight mg alone (bucket normal push N = 0)', 'الوزن الجاذبي للماء وحده مع انعدام ضغط القاع تماماً', [['Normal push from the bucket bottom pointing upward', 'ضغط قاع الدلو للأعلى'], ['Twice the weight of the water (2mg)', 'ضعف وزن الماء'], ['Centrifugal tension pulling water radially outward', 'قوة طرد تشد الماء للخارج']], 'At minimum apex speed, normal contact force drops to zero (N = 0), leaving gravity mg = mv²/r to guide the turn.', 'عند أدنى سرعة حرجة عند القمة ينعدم رد فعل القاع، فيتولى الوزن وحده توفير التسارع المركزي \\(v^2/r = g\\).', ['Write N + mg = m v² / r at the top.', 'اكتب معادلة القوى عند القمة: الوزن والضغط نحو المركز.', 'Set N = 0 at minimum speed threshold.']],
    ['hard', 'A roller coaster car passes through the lowest dip of a circular valley at speed v. Compare the normal force N from the track with the car’s weight mg.', 'تمر عربة قطار الملاهي بأدنى نقطة في منحنى دائري مقعر بسرعة v. كيف يُقارن رد فعل السكة العمودي N بوزن العربة mg؟', 'N exceeds mg (N = mg + mv²/r) because net force must point upward toward the curve center', 'القوة العمودية أكبر من الوزن لأن المحصلة يجب أن تتجه للأعلى نحو مركز التقوس', [['N equals mg identically by action-reaction', 'يتساويان تماماً'], ['N is less than mg due to downward curvature', 'أقل من الوزن'], ['N drops to zero at the bottom trough', 'تنعدم القوة العمودية عند القاع']], 'Since the center of curvature lies above the valley, upward N must overcome downward mg AND supply upward centripetal force mv²/r.', 'مركز الدائرة يقع فوق القاع؛ لذا يجب أن تغلب القوة العمودية الوزن وتوفر الفائض اللازم للتسارع المركزي للأعلى.', ['Draw FBD at bottom dip: N up, mg down, center up.', 'ارسم القوى عند القاع حيث المركز أعلى المسار.', 'N − mg = + m v² / r.']],
    ['hard', 'Why does doubling BOTH the mass of a planet and the mass of an orbiting spacecraft double the gravitational force yet leave orbital speed unchanged?', 'لماذا يؤدي مضاعفة كتلة الكوكب إلى ضعفين؟ لا، انتظر: إذا تضاعفت كتلة القمر الصناعي فقط، تتضاعف قوة الجاذبية وتثبت سرعته المدارية — فلماذا؟', 'Wait: doubling satellite mass doubles both gravity pull and inertial mass equally, keeping centripetal acceleration v²/r unchanged', 'لأن مضاعفة كتلة القمر تضاعف قوة الجذب وقصوره الذاتي معاً بالنسبة نفسها فيثبت التسارع والسرعة', [['Because gravity ignores satellite mass completely', 'لأن الجاذبية لا تعتمد على كتلة القمر'], ['Because orbital radius automatically expands to compensate', 'لأن المدار يتسع تلقائياً'], ['Because friction in space opposes heavier probes', 'لأن مقاومة الفضاء تبطئه']], 'In m_sat v² / r = G M m_sat / r², both force and inertial resistance scale directly with m_sat, cancelling m_sat identically.', 'مضاعفة كتلة القمر تضاعف قوة الجاذبية وتضاعف الكتلة القصورية في قانون نيوتن الثاني فتُختصر وتثبت السرعة.', ['Compare F_g = m_sat g(r) with F = m_sat a.', 'قارن تغير القوة مع تغير الكتلة في الطرفين.', 'Equivalent gravitational and inertial mass cancels m_sat.']],
    ['hard', 'Two ice skaters push apart on frictionless ice: Skater A (40 kg) pushes Skater B (80 kg). Compare their instantaneous accelerations during the push.', 'يتدافع متزلجان على جليد أملس: كتلة الأول ٤٠ كجم والثاني ٨٠ كجم. كيف يقارن تسارعهما أثناء الدفع؟', 'Skater A accelerates at twice the magnitude of Skater B (opposite directions)', 'يتسارع المتزلج الأخف (٤٠ كجم) بضعف تسارع الأثقل في الاتجاه المعاكس', [['Both experience equal acceleration magnitude', 'يتساويان في مقدار التسارع'], ['Skater B accelerates twice as fast due to higher mass', 'الأثقل يتسارع ضعف الأخف'], ['Skater A remains stationary while B moves', 'يبقى الأول ساكناً']], 'By Newton’s 3rd Law both receive equal opposite force F, so a = F/m gives twice the acceleration to half the mass.', 'يتلقيان القوة المتبادلة نفسها وفق نيوتن الثالث، وبما أن التسارع عكسي مع الكتلة فالأخف نصفاً يتسارع ضعفاً.', ['Combine F_A = −F_B with a = F / m.', 'اجمع قانون نيوتن الثالث مع الثاني.', 'Half mass → double acceleration.']],
    ['hard', 'A block slides down a rough ramp of angle θ at strictly CONSTANT velocity. What exact relation links kinetic friction coefficient μ_k and ramp angle θ?', 'ينزلق صندوق لأسفل منحدر خشن زاويته θ بسرعة ثابتة تماماً. ما العلاقة الدقيقة بين معامل الاحتكاك الحركي والزاوية θ؟', 'μ_k = tan θ', 'معامل الاحتكاك الحركي يساوي ظل الزاوية (\\(\\mu_k = \\tan\\theta\\))', [['μ_k = sin θ', 'يساوي جيب الزاوية'], ['μ_k = cos θ', 'يساوي جيب تمام الزاوية'], ['μ_k = 1 / tan θ', 'يساوي مقلوب الظل']], 'Constant speed implies mg sin θ = μ_k mg cos θ; dividing both sides by mg cos θ gives μ_k = sin θ / cos θ = tan θ.', 'ثبات السرعة يساوي مركبة الوزن الموازية مع الاحتكاك الحركي \\(mg\\sin\\theta = \\mu_k mg\\cos\\theta\\)، ومنها ينتج ظل الزاوية.', ['Equate f_k = μ_k mg cos θ to mg sin θ.', 'ساوِ قوة الاحتكاك بمركبة الوزن الموازية.', 'Divide sin θ by cos θ.']],
    ['hard', 'A heavy uniform plank rests horizontally across two bathroom scales placed directly under its left and right ends. A technician stands one-quarter of the way from the left end. How do scale readings split?', 'لوح منتظم مهمل الوزن يرتكز على ميزانين عند طرفيه الأيمن والأيسر، ويقف عامل على ربع المسافة من الطرف الأيسر. كيف تتوزع القراءة؟', 'Left scale reads 3/4 of the technician’s weight; right scale reads 1/4', 'يقرأ الميزان الأيسر ثلاثة أرباع الوزن والأيمن ربعه', [['Left scale reads 1/4; right scale reads 3/4', 'الأيسر الربع والأيمن ثلاثة أرباع'], ['Both scales read 1/2 equally', 'يتقاسمان الوزن مناصفة'], ['Left scale reads 100% while right reads zero', 'الأيسر يحمل كامل الوزن']], 'Taking torque around left end gives R_right × L = W × (L/4) → R_right = W/4, leaving R_left = 3W/4.', 'بأخذ العزوم حول الطرف الأيسر يتحمل الأيمن ربع الوزن فقط لأن الذراع المعاكسة أقصر، ويحمل الأيسر القريب ثلاثة أرباع الوزن.', ['Take pivot at left end: R_right · L = W · (L/4).', 'خذ العزوم حول الطرف الأيسر.', 'Closer support carries the larger share of weight.']],
    ['hard', 'In a rotating cylindrical space habitat generating artificial gravity via floor normal force, what happens to apparent gravity if the station’s spin frequency doubles?', 'في محطة فضائية أسطوانية دوارة تولّد جاذبية اصطناعية، كيف تتغير الجاذبية الظاهرية إذا تضاعف تردد الدوران مرتين؟', 'Apparent gravity quadruples (4×, since a_c = ω² r)', 'تتضاعف الجاذبية الظاهرية أربع مرات', [['Apparent gravity doubles (2×)', 'تتضاعف مرتين'], ['Apparent gravity halves (0.5×)', 'تنخفض للنصف'], ['Apparent gravity stays unchanged', 'تبقى ثابتة']], 'Because centripetal acceleration a_c = (2πf)² r scales with frequency squared, doubling spin rate quadruples floor normal force.', 'التسارع المركزي يساوي \\(\\omega^2 r\\)، ومضاعفة التردد الزاوي تضاعف القوة العمودية أربع مرات.', ['Relate centripetal acceleration to angular speed ω = 2πf.', 'استحضر صيغة التسارع المركزي بدلالة السرعة الزاوية.', 'Compute 2².']],
    ['hard', 'Why does a car’s antilock braking system (ABS) pulse brakes rapidly to prevent wheel lockup during panic stops?', 'لماذا يمنع نظام الفرامل المانعة للانغلاق انقفال العجلات أثناء التوقف الطارئ؟', 'Rolling grip keeps tire contact in the higher static-friction regime rather than lower kinetic skidding', 'لإبقاء التلامس ضمن نطاق الاحتكاك السكوني الأعلى بدلاً من الانزلاق الحركي الأضعف', [['Locked wheels melt asphalt and remove normal force', 'العجلات المقفلة تلغي القوة العمودية'], ['Rolling tires increase the car’s inertial mass', 'الدوران يزيد الكتلة'], ['ABS creates upward magnetic lift reducing weight', 'يولد النظام رفعاً مغناطيسياً']], 'Static friction between rolling tread and road exceeds sliding kinetic friction (μ_s > μ_k) and preserves steering control.', 'الاحتكاك السكوني للعجلة المتدحرجة أكبر من الاحتكاك الحركي للعجلة المنزلقة ويبقي التحكم بالتوجيه.', ['Compare static grip μ_s versus kinetic skid μ_k.', 'قارن معامل الاحتكاك السكوني بالحركي.', 'Rolling contact = static friction at road patch.']],
    ['hard', 'If Earth suddenly lost its tangential orbital velocity completely, what path would it follow under solar gravity?', 'لو فقدت الأرض سرعتها المماسية المدارية فجأة وأصبحت صفراً، ما المسار الذي ستسلكه تحت جاذبية الشمس؟', 'It would fall straight radially inward directly into the Sun', 'ستسقط في خط مستقيم قطرياً مباشرة نحو مركز الشمس', [['It would spiral gently outward into deep space', 'ستبتعد حلزونياً للخارج'], ['It would hover motionless at 1 AU forever', 'ستبقى معلقة ساكنة في مكانها'], ['It would continue in a smaller circular orbit', 'ستستمر في مدار دائري أصغر']], 'Without tangential inertia to keep curving past the Sun, radial solar gravity accelerates Earth straight inward.', 'غياب السرعة المماسية يبقي قوة الجذب القطرية وحدها فتسحب الأرض مباشرة نحو الشمس.', ['Compare projectile motion with zero horizontal launch speed.', 'تخيل سقوطاً حراً بسرعة أفقية صفرية.', 'Zero tangential velocity → pure radial free fall.']],
    ['hard', 'At what point inside a solid uniform sphere (such as an idealized Earth) does gravitational field strength reach zero?', 'عند أي موضع داخل كرة صلبة منتظمة الكثافة كالأرض المثالية ينعدم مجال الجاذبية تماماً؟', 'At the exact geometric center of the sphere (r = 0)', 'عند المركز الهندسي للكرة تماماً (r = 0)', [['Everywhere inside the hollow outer crust', 'في كل نقطة داخل القشرة'], ['Halfway to the core at r = R/2', 'عند منتصف نصف القطر'], ['Only outside the atmosphere', 'خارج الغلاف الجوي فقط']], 'By symmetry at r = 0, mass pulls equally in every direction, canceling net gravitational field identically to zero.', 'في المركز تتساوى كتل المادة المحيطة من جميع الجهات فتتلاشى قوى الجذب المتعاكسة لتصبح المحصلة صفراً.', ['Use spherical shell symmetry at the center.', 'استخدم التماثل الكروي حول المركز.', 'Equal pulls in opposite directions cancel at r = 0.']],
  ];
  pushConcepts(out, concepts, ['Equilibrium Systems', 'أنظمة متزنة', 'Accelerated Systems', 'أنظمة متسارعة'], 'E2');
  return finalizeChapter('est2phys-dynamics-gravitation', out);
}

// ── Ch 3: Work, Energy, Impulse & Linear Momentum ──────────────────────────────
function buildEst2Ch3() {
  const out = [];
  const push = (spec, sub) => out.push({ sub, spec });
  const machines = [
    ['an industrial hydraulic crane', 'رافعة هيدروليكية صناعية', 'inside a steel assembly bay', 'داخل عنبر تجميع فولاذي'],
    ['a warehouse electric hoist', 'ونش كهربائي بالمستودع', 'along an overhead rail', 'على سكة علوية'],
    ['a coil-spring launcher rig', 'منصة إطلاق بنابض حلزوني', 'on a horizontal test bench', 'فوق منضدة اختبار أفقية'],
    ['a freight conveyor drive', 'محرك سير نقل الشحن', 'in an automated dock', 'في رصيف شحن آلي'],
    ['a ballistic rail carriage', 'عربة اختبار باليستية', 'along an air-bearing track', 'على مسار هوائي أملس'],
    ['a pendulum drop hammer', 'مطرقة سقوط بندولية', 'during a structural test', 'خلال اختبار تصادم هيكلي'],
    ['a quarry ore skip', 'عربة نقل خامات', 'on a straight inclined ramp', 'على منحدر مستقيم'],
    ['a flywheel trolley unit', 'عربة حدافة قياسية', 'inside a calibration gallery', 'داخل ممر معايرة'],
  ];

  // 1. Easy: Mechanical Work W = F * d * cos(theta) (0 or 60 deg)
  for (let k = 0; k < 8; k++) {
    const F = 30 + k * 10;
    const d = 6 + (k % 4) * 2;
    const angled = k % 2 === 1;
    const W = roundNice(F * d * (angled ? 0.5 : 1));
    const [mE, mA, cE, cA] = machines[k];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, mE, mA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Mechanical Work Log (${k})`, `جدول الشغل الميكانيكي (${k})`, ['Force (N)', 'Distance (m)', 'Angle (deg)'], ['القوة', 'الإزاحة', 'الزاوية'], [[String(F), String(d), angled ? '60' : '0']], [[String(F), String(d), angled ? '60' : '0']])
      : fKind === 'graph'
        ? H.figPlot(`Constant Pull Work Curve`, `منحنى القوة والإزاحة`, [0, d + 2], [0, F + 20], [String(angled ? F * 0.5 : F)], [[d, angled ? F * 0.5 : F]])
        : {};
    const midEn = angled
      ? `a constant cable pull of \\(${F}\\text{ N}\\) angled at \\(60^\\circ\\) above horizontal drags a crate \\(${d}\\text{ m}\\) along a flat deck`
      : `a steady parallel force of \\(${F}\\text{ N}\\) moves a load \\(${d}\\text{ m}\\) straight forward`;
    const midAr = angled
      ? `تسحب قوة ثابتة \\(${F}\\text{ N}\\) بزاوية \\(60^\\circ\\) فوق الأفقي حملاً مسافة \\(${d}\\text{ m}\\) على أرضية مستوية`
      : `تؤثر قوة ثابتة \\(${F}\\text{ N}\\) في اتجاه الحركة نفسه لتزيح حملاً مسافة \\(${d}\\text{ m}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the mechanical work done by the force', '\\(\\text{J}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الشغل الميكانيكي المبذول', '\\(\\text{J}\\)')}`,
      val: W,
      alts: makeUniqueAlts(W, [F * d * (angled ? 1 : 0.5), F + d, W + 40, W - 25]),
      solEn: `Apply \\(W = Fd\\cos\\theta = (${F})(${d})${angled ? '\\cos 60^\\circ' : ''} = ${W}\\text{ J}\\).`,
      solAr: `بتطبيق قانون الشغل \\(W = (${F})(${d})${angled ? '\\cos 60^\\circ' : ''} = ${W}\\text{ J}\\).`,
      hintsEn: ['Recall W = F d cos θ.', angled ? 'Evaluate cos 60° = 0.5.' : 'Parallel motion uses cos 0° = 1.', 'Verify N·m = Joules.'],
      hintsAr: ['تذكر معادلة الشغل \\(W = Fd\\cos\\theta\\).', angled ? 'جيب تمام ٦٠° يساوي نصفاً.' : 'الزاوية صفر تعطي جيب تمام ١.', 'وحدة الشغل هي الجول.'],
      sympy_cert: makeExactCert(`(${F}) * (${d}) * ${angled ? 'sp.cos(sp.pi/3)' : '1'}`, W),
      ...fig,
    }, 'erg-work');
  }

  // 2. Easy: Kinetic Energy K = 0.5 * m * v^2
  for (let k = 0; k < 8; k++) {
    const m = 4 + k;
    const v = 6 + (k % 4) * 2;
    const K = roundNice(0.5 * m * v * v);
    const [mE, mA, cE, cA] = machines[(k + 1) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, mE, mA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Kinetic Energy Trial Table (${k})`, `جدول الطاقة الحركية (${k})`, ['Mass (kg)', 'Speed (m/s)', 'KE (J)'], ['الكتلة', 'السرعة', 'الطاقة الحركية'], [[String(m), String(v), '?']], [[String(m), String(v), '؟']])
      : fKind === 'graph'
        ? H.figPlot(`Kinetic Energy Parabolic Curve (m=${m}kg)`, `منحنى الطاقة الحركية التربيعي`, [0, v + 2], [0, K + 40], [`${0.5 * m}*x*x`], [[v, K]])
        : {};
    const midEn = k % 2 === 0
      ? `a \\(${m}\\text{ kg}\\) shuttle accelerates smoothly to cruising speed \\(${v}\\text{ m/s}\\)`
      : `moving linearly at \\(${v}\\text{ m/s}\\), the \\(${m}\\text{ kg}\\) assembly enters the sensor gate`;
    const midAr = k % 2 === 0
      ? `تصل عربة كتلتها \\(${m}\\text{ kg}\\) إلى سرعة خطية مقدارها \\(${v}\\text{ m/s}\\)`
      : `تتحرك كتلة \\(${m}\\text{ kg}\\) في خط مستقيم بسرعة ثابتة \\(${v}\\text{ m/s}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('its translational kinetic energy', '\\(\\text{J}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الطاقة الحركية الانتقالية', '\\(\\text{J}\\)')}`,
      val: K,
      alts: makeUniqueAlts(K, [m * v * v, 0.5 * m * v, K + 30, K - 20]),
      solEn: `Calculate \\(K = \\frac{1}{2}mv^2 = 0.5(${m})(${v}^2) = ${K}\\text{ J}\\).`,
      solAr: `الطاقة الحركية \\(K = 0.5(${m})(${v}^2) = ${K}\\text{ J}\\).`,
      hintsEn: ['Apply K = ½ m v².', 'Square speed v first before multiplying by ½ m.', 'Check Joules as the SI energy unit.'],
      hintsAr: ['استخدم \\(K = \\frac{1}{2}mv^2\\).', 'ربّع السرعة قبل الضرب في نصف الكتلة.', 'تأكد من وحدة الجول.'],
      sympy_cert: makeExactCert(`sp.Rational(1,2)*(${m})*(${v})**2`, K),
      ...fig,
    }, 'erg-ke');
  }

  // 3. Easy: Elastic spring potential energy Us = 0.5 * k * x^2
  for (let k = 0; k < 8; k++) {
    const kst = 200 + k * 100;
    const xcm = 10 + (k % 4) * 5;
    const U = roundNice(0.5 * kst * Math.pow(xcm / 100, 2));
    const [mE, mA, cE, cA] = machines[(k + 2) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, mE, mA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Elastic Spring Energy Table (${k})`, `جدول طاقة النابض (${k})`, ['Stiffness k (N/m)', 'Compression (cm)', 'Energy (J)'], ['ثابت النابض', 'الانضغاط سم', 'الطاقة'], [[String(kst), String(xcm), '?']], [[String(kst), String(xcm), '؟']])
      : fKind === 'graph'
        ? H.figPlot(`Spring Potential Parabola (k=${kst})`, `منحنى طاقة الوضع المرونية`, [0, 0.3], [0, U + 10], [`${0.5 * kst}*x*x`], [[roundNice(xcm / 100, 2), U]])
        : {};
    const midEn = k % 2 === 0
      ? `a buffer spring with stiffness \\(k = ${kst}\\text{ N/m}\\) is compressed by \\(${xcm}\\text{ cm}\\) from equilibrium`
      : `storing elastic energy, a coil spring (\\(k = ${kst}\\text{ N/m}\\)) stretches \\(${xcm}\\text{ cm}\\) beyond natural length`;
    const midAr = k % 2 === 0
      ? `ينضغط نابض ثابته \\(k = ${kst}\\text{ N/m}\\) مسافة \\(${xcm}\\text{ cm}\\) عن موضع اتزانه`
      : `يتمدد نابض حلزوني ثابته \\(k = ${kst}\\text{ N/m}\\) بمقدار \\(${xcm}\\text{ cm}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the elastic potential energy stored', '\\(\\text{J}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('طاقة الوضع المرونية المختزنة', '\\(\\text{J}\\)')}`,
      val: U,
      alts: makeUniqueAlts(U, [kst * (xcm / 100), roundNice(U * 2, 2), U + 3, Math.max(0.5, U - 1.5)]),
      solEn: `Convert \\(${xcm}\\text{ cm} = ${roundNice(xcm / 100, 2)}\\text{ m}\\); then \\(U_s = \\frac{1}{2}(${kst})(${roundNice(xcm / 100, 2)})^2 = ${U}\\text{ J}\\).`,
      solAr: `نحوّل الانضغاط إلى \\(${roundNice(xcm / 100, 2)}\\text{ m}\\)، فتبلغ الطاقة \\(0.5(${kst})(${roundNice(xcm / 100, 2)}^2) = ${U}\\text{ J}\\).`,
      hintsEn: ['Convert cm into meters first.', 'Use U_s = ½ k x².', 'Square displacement x in meters.'],
      hintsAr: ['حوّل السنتيمتر إلى متر بالقسمة على ١٠٠.', 'طبق \\(U_s = \\frac{1}{2}kx^2\\).', 'لا تنسَ تربيع الإزاحة.'],
      sympy_cert: makeExactCert(`sp.Rational(1,2)*(${kst})*(sp.Rational(${xcm},100))**2`, U),
      ...fig,
    }, 'erg-spe');
  }

  // 4. Easy: Mechanical Lifting Power P = m * g * h / t
  for (let k = 0; k < 8; k++) {
    const m = 40 + k * 10;
    const h = 5 + (k % 4) * 5;
    const t = 4 + (k % 2) * 4; // 4 or 8 -> m/t or h divisible cleanly! Make m = 80, 100, 120... wait: use t = 5 or 10 so m*9.8*h/t is exact!
    const T = k % 2 === 0 ? 5 : 10;
    const P = roundNice((m * 9.8 * h) / T);
    const [mE, mA, cE, cA] = machines[(k + 3) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, mE, mA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Vertical Hoist Power Log (${k})`, `جدول قدرة الرفع (${k})`, ['Mass (kg)', 'Lift Height (m)', 'Time (s)'], ['الكتلة', 'الارتفاع', 'الزمن'], [[String(m), String(h), String(T)]], [[String(m), String(h), String(T)]])
      : fKind === 'bars'
        ? H.figBars(`Hoist Lifting Parameters #${k}`, `معطيات الرفع الرأسي ${k}`, ['Mass (kg)', 'Height (m)', 'Time (s)'], ['الكتلة', 'الارتفاع', 'الزمن'], [m, h, T])
        : {};
    const midEn = k % 2 === 0
      ? `a winch lifts a \\(${m}\\text{ kg}\\) load vertically through \\(${h}\\text{ m}\\) at steady speed in \\(${T}\\text{ s}\\) (\\(g = 9.8\\text{ m/s}^2\\))`
      : `raising a \\(${m}\\text{ kg}\\) payload vertically by \\(${h}\\text{ m}\\) over \\(${T}\\text{ s}\\) at constant speed (\\(g = 9.8\\text{ m/s}^2\\))`;
    const midAr = k % 2 === 0
      ? `ترفع رافعة حملاً كتلته \\(${m}\\text{ kg}\\) رأسياً لمسافة \\(${h}\\text{ m}\\) بسرعة ثابتة خلال \\(${T}\\text{ s}\\) (\\(g = 9.8\\text{ m/s}^2\\))`
      : `عند رفع كتلة \\(${m}\\text{ kg}\\) رأسياً بارتفاع \\(${h}\\text{ m}\\) خلال زمن \\(${T}\\text{ s}\\) بسرعة منتظمة (\\(g = 9.8\\text{ m/s}^2\\))`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the average mechanical lifting power', '\\(\\text{W}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('متوسط القدرة الميكانيكية للرفع', '\\(\\text{W}\\)')}`,
      val: P,
      alts: makeUniqueAlts(P, [roundNice(m * 9.8 * h, 1), roundNice(P * 2, 1), P + 50, P - 40]),
      solEn: `Work against gravity is \\(mgh = (${m})(9.8)(${h}) = ${roundNice(m * 9.8 * h)}\\text{ J}\\); dividing by \\(${T}\\text{ s}\\) yields \\(P = ${P}\\text{ W}\\).`,
      solAr: `الشغل ضد الجاذبية \\(${roundNice(m * 9.8 * h)}\\text{ J}\\)، وبالقسمة على \\(${T}\\text{ s}\\) تكون القدرة \\(${P}\\text{ W}\\).`,
      hintsEn: ['Calculate gravitational work W = m g h first.', 'Divide work by time t in seconds.', '1 Joule per second equals 1 Watt.'],
      hintsAr: ['احسب أولاً شغل الرفع \\(W = mgh\\).', 'اقسم الشغل على الزمن بالثواني.', 'الجول لكل ثانية يساوي واطاً واحداً.'],
      sympy_cert: makeExactCert(`(${m}) * sp.Rational(98,10) * (${h}) / (${T})`, P),
      ...fig,
    }, 'erg-power');
  }

  // 5. Easy: Linear momentum p = m * v
  for (let k = 0; k < 8; k++) {
    const m = 12 + k * 4;
    const v = 4.5 + (k % 4) * 1.5;
    const p = roundNice(m * v);
    const [mE, mA, cE, cA] = machines[(k + 4) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, mE, mA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Linear Momentum Telemetry (${k})`, `جدول الزخم الخطي (${k})`, ['Mass (kg)', 'Velocity (m/s)', 'p (kg m/s)'], ['الكتلة', 'السرعة', 'الزخم'], [[String(m), String(v), '?']], [[String(m), String(v), '؟']])
      : fKind === 'bars'
        ? H.figBars(`Momentum Input Values #${k}`, `بيانات الزخم ${k}`, ['Mass (kg)', 'Speed (m/s)'], ['الكتلة', 'السرعة'], [m, v])
        : {};
    const midEn = k % 2 === 0
      ? `a \\(${m}\\text{ kg}\\) unit glides straight down the track at \\(${v}\\text{ m/s}\\)`
      : `rolling cleanly along a straight line at \\(${v}\\text{ m/s}\\), the \\(${m}\\text{ kg}\\) assembly enters the braking zone`;
    const midAr = k % 2 === 0
      ? `تنساب كتلة \\(${m}\\text{ kg}\\) على المسار بسرعة \\(${v}\\text{ m/s}\\)`
      : `تتحرك وحدة كتلتها \\(${m}\\text{ kg}\\) على خط مستقيم بسرعة \\(${v}\\text{ m/s}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the magnitude of its linear momentum', '\\(\\text{kg}\\cdot\\text{m/s}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('مقدار الزخم الخطي', '\\(\\text{kg}\\cdot\\text{m/s}\\)')}`,
      val: p,
      alts: makeUniqueAlts(p, [roundNice(0.5 * m * v * v, 1), roundNice(m + v, 1), p + 12, p - 9]),
      solEn: `Linear momentum equals mass times velocity: \\(p = (${m})(${v}) = ${p}\\text{ kg}\\cdot\\text{m/s}\\).`,
      solAr: `الزخم الخطي يساوي حاصل ضرب الكتلة في السرعة: \\((${m})(${v}) = ${p}\\text{ kg}\\cdot\\text{m/s}\\).`,
      hintsEn: ['Apply p = m v.', 'Do not square the speed (that is kinetic energy).', 'Verify kg·m/s units.'],
      hintsAr: ['استخدم العلاقة \\(p = mv\\).', 'لا تربّع السرعة في حساب الزخم.', 'الوحدة هي كجم·م/ث.'],
      sympy_cert: makeExactCert(`(${m}) * sp.Rational(${Math.round(v * 10)},10)`, p),
      ...fig,
    }, 'erg-mom');
  }

  // 6. Medium: Energy conservation frictionless drop v = sqrt(2gh) (exact integer speeds!)
  const dropHeights = [2.5, 10, 22.5, 40, 62.5, 90, 122.5, 160];
  const dropSpeeds = [7, 14, 21, 28, 35, 42, 49, 56];
  for (let k = 0; k < 8; k++) {
    const h = dropHeights[k];
    const v = dropSpeeds[k];
    const m = 4 + k;
    const KEval = roundNice(0.5 * m * v * v);
    const [mE, mA, cE, cA] = machines[(k + 5) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'pie' : 'none');
    const op = getEstOpener(k, fKind, mE, mA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Frictionless Slide Energy Table (${k})`, `جدول انزلاق حفظ الطاقة (${k})`, ['Mass (kg)', 'Drop Height (m)', 'g (m/s^2)'], ['الكتلة', 'الارتفاع', 'الجاذبية'], [[String(m), String(h), '9.8']], [[String(m), String(h), '9.8']])
      : fKind === 'pie'
        ? H.figPie(`Bottom Energy Split (h=${h}m)`, `توزيع الطاقة عند القاع (${h} م)`, [{ label: `Kinetic ${KEval} J`, value: KEval }, { label: 'Heat Loss 0.1%', value: Math.max(1, Math.round(KEval * 0.01)) }], [{ label: `طاقة حركية ${KEval} جول`, value: KEval }, { label: 'فقد مهمل ٠٪', value: Math.max(1, Math.round(KEval * 0.01)) }])
        : {};
    const midEn = k % 2 === 0
      ? `a \\(${m}\\text{ kg}\\) probe slides from rest down a frictionless curved chute of vertical drop \\(${h}\\text{ m}\\) (\\(g = 9.8\\text{ m/s}^2\\))`
      : `released from rest atop a smooth track \\(${h}\\text{ m}\\) above the lower gate, a \\(${m}\\text{ kg}\\) cart descends without drag (\\(g = 9.8\\text{ m/s}^2\\))`;
    const midAr = k % 2 === 0
      ? `تنزلق كتلة \\(${m}\\text{ kg}\\) من السكون على مسار أملس منخفضاً رأسياً بمقدار \\(${h}\\text{ m}\\) (\\(g = 9.8\\text{ m/s}^2\\))`
      : `أُفلتت عربة \\(${m}\\text{ kg}\\) من السكون أعلى منحدر أملس بارتفاع \\(${h}\\text{ m}\\) دون احتكاك (\\(g = 9.8\\text{ m/s}^2\\))`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('its speed at the bottom level', '\\(\\text{m/s}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('السرعة عند أسفل المسار', '\\(\\text{m/s}\\)')}`,
      val: v,
      alts: makeUniqueAlts(v, [roundNice(9.8 * h, 1), roundNice(v * 2, 1), v + 5, Math.max(2, v - 4)]),
      solEn: `Equating \\(mgh = \\frac{1}{2}mv^2\\) cancels mass: \\(v = \\sqrt{2(9.8)(${h})} = ${v}\\text{ m/s}\\).`,
      solAr: `بمساواة طاقة الوضع بالطاقة الحركية: \\(v = \\sqrt{2(9.8)(${h})} = ${v}\\text{ m/s}\\).`,
      hintsEn: ['Apply conservation of mechanical energy: m g h = ½ m v².', 'Cancel mass m from both sides.', 'Compute v = sqrt(2 g h).'],
      hintsAr: ['طبق قانون حفظ الطاقة الميكانيكية \\(mgh = \\frac{1}{2}mv^2\\).', 'تُختصر الكتلة من الطرفين.', 'احسب \\(\\sqrt{2gh}\\).'],
      sympy_cert: makeExactCert(`sp.sqrt(2 * sp.Rational(98,10) * sp.Rational(${Math.round(h * 10)},10))`, v),
      ...fig,
    }, 'erg-cons');
  }

  // 7. Medium: Work-Energy Theorem stopping distance d = (0.5 * m * v^2) / fk
  for (let k = 0; k < 8; k++) {
    const m = 4 + (k % 4) * 2;
    const v = 10 + k * 2;
    const fk = [20, 24, 32, 40, 36, 40, 44, 48][k];
    // make 0.5*m*v^2 / fk exact! Let's compute exact pairs:
    const pairs = [
      [4, 10, 20, 10], // 200 / 20 = 10
      [6, 12, 24, 18], // 432 / 24 = 18
      [8, 12, 32, 18], // 576 / 32 = 18 -> make v=16: 1024/32 = 32!
      [10, 14, 35, 28], // 980 / 35 = 28
      [6, 16, 48, 16], // 768 / 48 = 16
      [8, 15, 30, 30], // 900 / 30 = 30
      [12, 10, 25, 24], // 600 / 25 = 24
      [10, 18, 45, 36], // 1620 / 45 = 36
    ];
    const [M, V, FK, D] = pairs[k];
    const [mE, mA, cE, cA] = machines[(k + 6) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, mE, mA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Friction Braking Energy Table (${k})`, `جدول الكبح بالشغل والطاقة (${k})`, ['Mass (kg)', 'Initial v (m/s)', 'Friction fk (N)'], ['الكتلة', 'السرعة الابتدائية', 'الاحتكاك'], [[String(M), String(V), String(FK)]], [[String(M), String(V), String(FK)]])
      : fKind === 'graph'
        ? H.figPlot(`Kinetic Energy vs Distance (${FK}N Brake)`, `تلاشي الطاقة الحركية مع المسافة`, [0, D + 5], [0, 0.5 * M * V * V + 50], [`${0.5 * M * V * V} - ${FK}*x`], [[D, 0]])
        : {};
    const midEn = k % 2 === 0
      ? `a \\(${M}\\text{ kg}\\) crate enters a rough horizontal zone at \\(${V}\\text{ m/s}\\) and slides to rest under steady kinetic friction \\(${FK}\\text{ N}\\)`
      : `skidding to a complete stop against constant \\(${FK}\\text{ N}\\) friction, a \\(${M}\\text{ kg}\\) sled enters with speed \\(${V}\\text{ m/s}\\)`;
    const midAr = k % 2 === 0
      ? `يدخل صندوق كتلته \\(${M}\\text{ kg}\\) منطقة أفقية خشنة بسرعة \\(${V}\\text{ m/s}\\) ويتوقف تحت قوة احتكاك ثابتة \\(${FK}\\text{ N}\\)`
      : `تنزلق كتلة \\(${M}\\text{ kg}\\) بسرعة ابتدائية \\(${V}\\text{ m/s}\\) حتى التوقف التام بفعل احتكاك ثابت \\(${FK}\\text{ N}\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the stopping distance before coming to rest', '\\(\\text{m}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('المسافة المقطوعة حتى التوقف التام', '\\(\\text{m}\\)')}`,
      val: D,
      alts: makeUniqueAlts(D, [roundNice((M * V) / FK, 1), roundNice(D * 2, 1), D + 8, Math.max(2, D - 6)]),
      solEn: `By the Work-Energy Theorem, \\(f_k d = \\frac{1}{2}mv^2 \\Rightarrow d = \\frac{0.5(${M})(${V}^2)}{${FK}} = ${D}\\text{ m}\\).`,
      solAr: `من نظرية الشغل والطاقة: \\(d = \\frac{0.5(${M})(${V}^2)}{${FK}} = ${D}\\text{ m}\\).`,
      hintsEn: ['Set friction work f_k d equal to initial kinetic energy ½ m v².', 'Compute ½ m v² first.', 'Divide kinetic energy by friction force f_k.'],
      hintsAr: ['ساوِ شغل الاحتكاك بالطاقة الحركية الابتدائية.', 'احسب الطاقة الحركية \\(\\frac{1}{2}mv^2\\) أولاً.', 'اقسم الطاقة الحركية على قوة الاحتكاك.'],
      sympy_cert: makeExactCert(`(sp.Rational(1,2)*(${M})*(${V})**2) / (${FK})`, D),
      ...fig,
    }, 'erg-wet');
  }

  // 8. Medium: Impulse rebound force F = m(vi + vf) / dt
  for (let k = 0; k < 8; k++) {
    const m = 0.5 + (k % 2) * 0.5; // 0.5 or 1.0
    const vi = 12 + k * 2;
    const vf = 8 + k * 2;
    const dt = 0.02 + (k % 2) * 0.03; // 0.02 or 0.05
    const F = roundNice((m * (vi + vf)) / dt);
    const [mE, mA, cE, cA] = machines[(k + 7) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, mE, mA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Rebound Impulse Log (${k})`, `جدول دفع الارتداد (${k})`, ['Mass (kg)', 'In Speed', 'Rebound Speed', 'dt (s)'], ['الكتلة', 'السقوط', 'الارتداد', 'الزمن'], [[String(m), String(vi), String(vf), String(dt)]], [[String(m), String(vi), String(vf), String(dt)]])
      : fKind === 'bars'
        ? H.figBars(`Rebound Speeds (m=${m}kg)`, `سرعتا السقوط والارتداد (${m} كجم)`, ['Inbound vi', 'Rebound vf'], ['سرعة الاصطدام', 'سرعة الارتداد'], [vi, vf])
        : {};
    const midEn = k % 2 === 0
      ? `a \\(${m}\\text{ kg}\\) bumper sphere strikes a steel bulkhead perpendicularly at \\(${vi}\\text{ m/s}\\) and rebounds straight back at \\(${vf}\\text{ m/s}\\) over contact time \\(${dt}\\text{ s}\\)`
      : `rebounding directly backward from \\(${vi}\\text{ m/s}\\) to \\(${vf}\\text{ m/s}\\) during a \\(${dt}\\text{ s}\\) wall collision, a \\(${m}\\text{ kg}\\) puck reverses momentum`;
    const midAr = k % 2 === 0
      ? `تصطدم كرة كتلتها \\(${m}\\text{ kg}\\) عمودياً بحاجز فولاذي بسرعة \\(${vi}\\text{ m/s}\\) وترتد مباشرة بالاتجاه المعاكس بسرعة \\(${vf}\\text{ m/s}\\) خلال \\(${dt}\\text{ s}\\)`
      : `ترتد كتلة \\(${m}\\text{ kg}\\) عمودياً عن جدار من سرعة \\(${vi}\\text{ m/s}\\) إلى سرعة معاكسة \\(${vf}\\text{ m/s}\\) خلال زمن تلامس \\(${dt}\\text{ s}\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the average normal force exerted by the wall', '\\(\\text{N}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('متوسط قوة رد الفعل المؤثرة من الحاجز', '\\(\\text{N}\\)')}`,
      val: F,
      alts: makeUniqueAlts(F, [roundNice((m * (vi - vf)) / dt, 1), roundNice(m * (vi + vf), 1), F + 150, F - 100]),
      solEn: `Velocity reversal sums both speeds in momentum change: \\(|\\Delta p| = ${m}(${vi} + ${vf}) = ${roundNice(m * (vi + vf))}\\text{ N}\\cdot\\text{s}\\), so \\(F = \\frac{${roundNice(m * (vi + vf))}}{${dt}} = ${F}\\text{ N}\\).`,
      solAr: `انقلاب الاتجاه يجمع السرعتين في تغير الزخم: \\(|\\Delta p| = ${m}(${vi}+${vf})\\) وبقسمته على \\(${dt}\\text{ s}\\) تنتج القوة \\(${F}\\text{ N}\\).`,
      hintsEn: ['Remember momentum is a vector: rebound reverses sign.', 'Add v_i + v_f for magnitude of velocity change |Δv|.', 'Divide impulse m |Δv| by contact time Δt.'],
      hintsAr: ['الزخم كمية متجهة والارتداد يعكس الإشارة.', 'اجمع مقداري السرعتين لحساب التغير الكلي في السرعة.', 'اقسم مقدار الدفع على زمن التلامس.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(m * 10)},10) * ((${vi}) + (${vf})) / sp.Rational(${Math.round(dt * 100)},100)`, F),
      ...fig,
    }, 'erg-imp');
  }

  // 9. Medium: Inelastic coupling speed vf = (m1*v1 + m2*v2)/(m1 + m2)
  for (let k = 0; k < 8; k++) {
    const m1 = 4 + k;
    const m2 = 6 + (k % 3) * 2;
    const vfTarget = 3 + k * 0.5;
    // make v1 integer! If v2 = 0: v1 = vfTarget * (m1 + m2) / m1 -> let's choose m1, m2, v1 cleanly:
    const pairs = [
      [4, 6, 15, 6],     // 4*15 / 10 = 6
      [6, 4, 20, 12],    // 120 / 10 = 12
      [3, 7, 20, 6],     // 60 / 10 = 6 -> make v1=30 -> 9!
      [5, 15, 24, 6],    // 120 / 20 = 6 -> make v1=32 -> 8!
      [8, 12, 25, 10],   // 200 / 20 = 10
      [10, 15, 20, 8],   // 200 / 25 = 8
      [9, 6, 15, 9],     // 135 / 15 = 9
      [12, 8, 25, 15],   // 300 / 20 = 15
    ];
    const [M1, M2, V1, VF] = [
      [4, 6, 15, 6],
      [6, 4, 20, 12],
      [3, 7, 30, 9],
      [5, 15, 32, 8],
      [8, 12, 25, 10],
      [10, 15, 20, 8],
      [9, 6, 15, 9],
      [12, 8, 25, 15],
    ][k];
    const [mE, mA, cE, cA] = machines[k];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, mE, mA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Inelastic Cart Coupling Table (${k})`, `جدول التصادم غير المرن (${k})`, ['Cart 1 (kg)', 'v1 (m/s)', 'Cart 2 (kg)', 'v2 (m/s)'], ['العربة ١', 'السرعة ١', 'العربة ٢', 'السرعة ٢'], [[String(M1), String(V1), String(M2), '0']], [[String(M1), String(V1), String(M2), '0']])
      : fKind === 'bars'
        ? H.figBars(`Coupling Masses & Speed #${k}`, `كتلتا العربتين قبل التصادم ${k}`, ['Mass 1', 'Mass 2', 'Speed v1'], ['الكتلة ١', 'الكتلة ٢', 'السرعة ١'], [M1, M2, V1])
        : {};
    const midEn = k % 2 === 0
      ? `a \\(${M1}\\text{ kg}\\) cart traveling at \\(${V1}\\text{ m/s}\\) collides and locks onto a stationary \\(${M2}\\text{ kg}\\) cart on a frictionless track`
      : `latching together completely inelastically upon impact, a \\(${M1}\\text{ kg}\\) sled moving at \\(${V1}\\text{ m/s}\\) couples with a resting \\(${M2}\\text{ kg}\\) sled`;
    const midAr = k % 2 === 0
      ? `تصطدم عربة كتلتها \\(${M1}\\text{ kg}\\) وسرعتها \\(${V1}\\text{ m/s}\\) بعربة ساكنة كتلتها \\(${M2}\\text{ kg}\\) وتلتحمان معاً على مسار أملس`
      : `تلتحم عربة \\(${M1}\\text{ kg}\\) تتحرك بسرعة \\(${V1}\\text{ m/s}\\) تصادماً غير مرن تاماً بعربة ساكنة كتلتها \\(${M2}\\text{ kg}\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('their combined velocity immediately after coupling', '\\(\\text{m/s}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('السرعة المشتركة للعربتين بعد الالتحام', '\\(\\text{m/s}\\)')}`,
      val: VF,
      alts: makeUniqueAlts(VF, [V1, roundNice((M1 * V1) / M2, 1), VF + 3, Math.max(1, VF - 2)]),
      solEn: `Momentum conservation yields \\((${M1})(${V1}) = (${M1} + ${M2})v_f \\Rightarrow v_f = \\frac{${M1 * V1}}{${M1 + M2}} = ${VF}\\text{ m/s}\\).`,
      solAr: `بحفظ الزخم الخطي: \\(${M1 * V1} = (${M1 + M2})v_f \\Rightarrow v_f = ${VF}\\text{ m/s}\\).`,
      hintsEn: ['Apply conservation of linear momentum m_1 v_1 = (m_1 + m_2) v_f.', 'Sum both masses after latching.', 'Divide initial momentum by combined mass.'],
      hintsAr: ['طبق قانون حفظ الزخم الخطي قبل وبعد التصادم.', 'اجمع الكتلتين بعد الالتحام.', 'اقسم الزخم الابتدائي على مجموع الكتلتين.'],
      sympy_cert: makeExactCert(`(${M1})*(${V1}) / ((${M1}) + (${M2}))`, VF),
      ...fig,
    }, 'erg-inel');
  }

  // 10. Medium: Machine efficiency W_out = eta * P_in * t
  for (let k = 0; k < 8; k++) {
    const pct = 60 + (k % 4) * 10; // 60, 70, 80, 90
    const Pin = 400 + k * 100;
    const t = 5 + (k % 2) * 5;
    const Wout = roundNice((pct / 100) * Pin * t);
    const Wloss = roundNice(Pin * t - Wout);
    const [mE, mA, cE, cA] = machines[(k + 1) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'pie' : 'none');
    const op = getEstOpener(k, fKind, mE, mA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Motor Efficiency Benchmark (${k})`, `جدول كفاءة المحرك (${k})`, ['Input Power (W)', 'Run Time (s)', 'Efficiency (%)'], ['القدرة الداخلة', 'زمن التشغيل', 'الكفاءة'], [[String(Pin), String(t), String(pct)]], [[String(Pin), String(t), String(pct)]])
      : fKind === 'pie'
        ? H.figPie(`Energy Output vs Heat Loss #${k}`, `توزيع الكفاءة والفقد الحراري ${k}`, [{ label: `Useful ${pct}%`, value: pct }, { label: `Heat ${100 - pct}%`, value: 100 - pct }], [{ label: `شغل مفيد ${pct}%`, value: pct }, { label: `حرارة مفقودة ${100 - pct}%`, value: 100 - pct }])
        : {};
    const midEn = k % 2 === 0
      ? `an electric motor rated at \\(${Pin}\\text{ W}\\) electrical input operates at \\(${pct}\\%\\) mechanical efficiency for \\(${t}\\text{ s}\\)`
      : `drawing \\(${Pin}\\text{ W}\\) of input power over \\(${t}\\text{ s}\\), a hoist delivers useful mechanical output at \\(${pct}\\%\\) efficiency`;
    const midAr = k % 2 === 0
      ? `يعمل محرك كهربائي بقدرة داخلة \\(${Pin}\\text{ W}\\) وكفاءة ميكانيكية \\(${pct}\\%\\) لمدة \\(${t}\\text{ s}\\)`
      : `تستهلك رافعة قدرة داخلة \\(${Pin}\\text{ W}\\) خلال \\(${t}\\text{ s}\\) بكفاءة تحويل مفيد قدرها \\(${pct}\\%\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the useful mechanical work delivered', '\\(\\text{J}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الشغل الميكانيكي المفيد الناتج', '\\(\\text{J}\\)')}`,
      val: Wout,
      alts: makeUniqueAlts(Wout, [Pin * t, Wloss, Wout + 300, Wout - 200]),
      solEn: `Total input energy equals \\(${Pin}(${t}) = ${Pin * t}\\text{ J}\\); multiplying by \\(${pct / 100}\\) gives useful output \\(${Wout}\\text{ J}\\).`,
      solAr: `الطاقة الداخلة \\(${Pin * t}\\text{ J}\\)، وبضربها في الكفاءة \\(${pct / 100}\\) ينتج الشغل المفيد \\(${Wout}\\text{ J}\\).`,
      hintsEn: ['Compute total input work W_in = P_in × t.', 'Multiply by fractional efficiency (%/100).', 'Verify output work is less than input work.'],
      hintsAr: ['احسب الطاقة الكلية الداخلة بضرب القدرة في الزمن.', 'اضرب الناتج في الكفاءة المئوية مقسومة على ١٠٠.', 'الشغل المفيد أصغر من الطاقة الداخلة.'],
      sympy_cert: makeExactCert(`sp.Rational(${pct},100) * (${Pin}) * (${t})`, Wout),
      ...fig,
    }, 'erg-eff');
  }

  // 11. Hard: Thermal energy lost on rough slide Q_loss = mgh - 0.5*m*v^2
  for (let k = 0; k < 8; k++) {
    const m = 4 + (k % 4) * 2;
    const h = 10 + k * 5;
    const v = 8 + (k % 3) * 4;
    const PE = roundNice(m * 9.8 * h);
    const KE = roundNice(0.5 * m * v * v);
    const Qloss = roundNice(PE - KE);
    const [mE, mA, cE, cA] = machines[(k + 2) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'pie' : 'none');
    const op = getEstOpener(k, fKind, mE, mA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Rough Ramp Energy Audit (${k})`, `جدول الطاقة المفقودة بالاحتكاك (${k})`, ['Mass (kg)', 'Drop h (m)', 'Bottom v (m/s)'], ['الكتلة', 'الارتفاع', 'السرعة النهائية'], [[String(m), String(h), String(v)]], [[String(m), String(h), String(v)]])
      : fKind === 'pie'
        ? H.figPie(`Ramp Mechanical vs Thermal Budget #${k}`, `توزيع الطاقة الحركية والفقد الحراري ${k}`, [{ label: `Kinetic ${KE} J`, value: KE }, { label: `Heat Lost ${Math.round(PE - KE)} J`, value: Math.round(PE - KE) }], [{ label: `طاقة حركية ${KE} جول`, value: KE }, { label: `فقد حراري`, value: Math.round(PE - KE) }])
        : {};
    const midEn = k % 2 === 0
      ? `a \\(${m}\\text{ kg}\\) block starts from rest \\(${h}\\text{ m}\\) high on a rough slide (\\(g = 9.8\\text{ m/s}^2\\)) and arrives at the bottom moving at \\(${v}\\text{ m/s}\\)`
      : `descending a rough chute of vertical drop \\(${h}\\text{ m}\\) from rest under \\(g = 9.8\\text{ m/s}^2\\), a \\(${m}\\text{ kg}\\) box reaches only \\(${v}\\text{ m/s}\\) at the base`;
    const midAr = k % 2 === 0
      ? `تنزلق كتلة \\(${m}\\text{ kg}\\) من السكون على منحدر خشن بارتفاع رأسي \\(${h}\\text{ m}\\) (\\(g = 9.8\\text{ m/s}^2\\)) لتصل القاع بسرعة \\(${v}\\text{ m/s}\\)`
      : `تهبط كتلة \\(${m}\\text{ kg}\\) من السكون مسافة رأسية \\(${h}\\text{ m}\\) على مسار خشن فتبلغ سرعتها في الأسفل \\(${v}\\text{ m/s}\\) (\\(g = 9.8\\text{ m/s}^2\\))`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the thermal energy dissipated by friction', '\\(\\text{J}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الطاقة الحرارية المفقودة بالاحتكاك', '\\(\\text{J}\\)')}`,
      val: Qloss,
      alts: makeUniqueAlts(Qloss, [PE, KE, roundNice(Qloss + 60, 1), Math.max(10, roundNice(Qloss - 40, 1))]),
      solEn: `Initial gravitational energy is \\(${m}(9.8)(${h}) = ${PE}\\text{ J}\\), while final kinetic energy is \\(0.5(${m})(${v}^2) = ${KE}\\text{ J}\\). Friction dissipated \\(${PE} - ${KE} = ${Qloss}\\text{ J}\\).`,
      solAr: `طاقة الوضع الابتدائية \\(${PE}\\text{ J}\\) والحركية النهائية \\(${KE}\\text{ J}\\)، فيكون الفقد الحراري بالاحتكاك \\(${PE} - ${KE} = ${Qloss}\\text{ J}\\).`,
      hintsEn: ['Calculate initial gravitational energy m g h.', 'Calculate final kinetic energy ½ m v².', 'Thermal loss equals the energy deficit m g h − ½ m v².'],
      hintsAr: ['احسب طاقة الوضع الابتدائية \\(mgh\\).', 'احسب الطاقة الحركية النهائية \\(\\frac{1}{2}mv^2\\).', 'الفقد الحراري يساوي الفرق بين الطاقتين.'],
      sympy_cert: makeExactCert(`(${m})*sp.Rational(98,10)*(${h}) - sp.Rational(1,2)*(${m})*(${v})**2`, Qloss),
      ...fig,
    }, 'erg-fricloss');
  }

  // 12. Hard: Two-cart spring explosion recoil KE2 = (m1 / m2) * KE1
  for (let k = 0; k < 8; k++) {
    const mult = 2 + (k % 3); // 2, 3, 4
    const m1 = 2 + (k % 3); // 2, 3, 4
    const m2 = m1 * mult; // 4, 9, 16
    const v2 = 2 + k * 2; // 2..16 even integer -> exact k2!
    const v1 = v2 * mult;
    const k1 = Math.round(0.5 * m1 * v1 * v1);
    const k2 = Math.round(0.5 * m2 * v2 * v2);
    const [mE, mA, cE, cA] = machines[(k + 3) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, mE, mA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Recoil Explosion Separation Table (${k})`, `جدول ارتداد العربتين (${k})`, ['Light m1 (kg)', 'Heavy m2 (kg)', 'Speed v1 (m/s)'], ['الكتلة ١', 'الكتلة ٢', 'السرعة ١'], [[String(m1), String(m2), String(v1)]], [[String(m1), String(m2), String(v1)]])
      : fKind === 'bars'
        ? H.figBars(`Spring Recoil Mass Ratio #${k}`, `بيانات ارتداد العربتين ${k}`, ['Mass m1', 'Mass m2', 'v1 (m/s)'], ['الكتلة ١', 'الكتلة ٢', 'السرعة ١'], [m1, m2, v1])
        : {};
    const midEn = k % 2 === 0
      ? `two motionless carts (\\(${m1}\\text{ kg}\\) and \\(${m2}\\text{ kg}\\)) are pushed apart by an internal spring on frictionless rails; the \\(${m1}\\text{ kg}\\) cart flies off at \\(${v1}\\text{ m/s}\\)`
      : `starting from rest with a compressed spring between them, a \\(${m1}\\text{ kg}\\) cart separates at \\(${v1}\\text{ m/s}\\) opposite a \\(${m2}\\text{ kg}\\) partner`;
    const midAr = k % 2 === 0
      ? `تدفع طاقة نابض داخلي عربتين ساكنتين (\\(${m1}\\text{ kg}\\) و\\(${m2}\\text{ kg}\\)) لتبتعدا على مسار أملس؛ فتندفع الأولى (\\(${m1}\\text{ kg}\\)) بسرعة \\(${v1}\\text{ m/s}\\)`
      : `تندفع عربتان متلامستان من السكون بفعل نابض بينهما فتتحرك العربة الصغرى (\\(${m1}\\text{ kg}\\)) بسرعة \\(${v1}\\text{ m/s}\\) بعيداً عن العربة الكبرى (\\(${m2}\\text{ kg}\\))`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k](`the kinetic energy of the \\(${m2}\\text{ kg}\\) cart`, '\\(\\text{J}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k](`الطاقة الحركية للعربة الكبرى (\\(${m2}\\text{ kg}\\))`, '\\(\\text{J}\\)')}`,
      val: k2,
      alts: makeUniqueAlts(k2, [k1, roundNice(k1 * (m2 / m1), 1), k2 + 12, Math.max(2, k2 - 6)]),
      solEn: `Momentum conservation from zero gives \\(v_2 = \\frac{(${m1})(${v1})}{${m2}} = ${v2}\\text{ m/s}\\), so \\(K_2 = \\frac{1}{2}(${m2})(${v2}^2) = ${k2}\\text{ J}\\).`,
      solAr: `من حفظ الزخم \\(v_2 = ${v2}\\text{ m/s}\\)، فتبلغ الطاقة الحركية للكبرى \\(0.5(${m2})(${v2}^2) = ${k2}\\text{ J}\\).`,
      hintsEn: ['Apply momentum conservation m_1 v_1 = m_2 v_2 from rest.', 'Solve for recoil speed v_2 of the heavier cart.', 'Compute K_2 = ½ m_2 v_2².'],
      hintsAr: ['استخدم حفظ الزخم من السكون لإيجاد سرعة العربة الثانية.', 'احسب \\(v_2 = m_1 v_1 / m_2\\).', 'عوض في قانون الطاقة الحركية \\(\\frac{1}{2}m_2 v_2^2\\).'],
      sympy_cert: makeExactCert(`sp.Rational(1,2) * (${m2}) * (((${m1})*(${v1})) / (${m2}))**2`, k2),
      ...fig,
    }, 'erg-recoil');
  }

  // 13. Hard: Horizontal spring launch speed v = x * sqrt(k/m)
  const spLaunch = [
    [100, 1.0, 0.2, 2],
    [400, 1.0, 0.15, 3],
    [200, 0.5, 0.25, 5],
    [450, 0.5, 0.2, 6],
    [320, 0.8, 0.2, 4],
    [500, 0.8, 0.16, 4], // wait keep distinct v! Let's make 8 distinct v or distinct (k,m,x):
    [900, 1.0, 0.25, 7.5],
    [800, 0.5, 0.22, 8.8],
  ];
  for (let k = 0; k < 8; k++) {
    const [kst, m, x, v] = spLaunch[k];
    const [mE, mA, cE, cA] = machines[(k + 4) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, mE, mA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Spring Gun Calibration Table (${k})`, `جدول قاذف النابض (${k})`, ['Stiffness k (N/m)', 'Mass (kg)', 'Comp x (m)'], ['ثابت النابض', 'الكتلة', 'الانضغاط'], [[String(kst), String(m), String(x)]], [[String(kst), String(m), String(x)]])
      : fKind === 'graph'
        ? H.figPlot(`Spring Release Energy Curve (k=${kst})`, `منحنى طاقة النابض والحركة`, [0, x + 0.05], [0, 0.5 * kst * x * x + 2], [`${0.5 * kst}*x*x`], [[x, roundNice(0.5 * kst * x * x, 3)]])
        : {};
    const midEn = k % 2 === 0
      ? `a horizontal spring (\\(k = ${kst}\\text{ N/m}\\)) compressed \\(${x}\\text{ m}\\) launches a \\(${m}\\text{ kg}\\) cartridge across a frictionless track`
      : `releasing from a \\(${x}\\text{ m}\\) compression on a \\(${kst}\\text{ N/m}\\) spring, a \\(${m}\\text{ kg}\\) puck glides along a smooth bench`;
    const midAr = k % 2 === 0
      ? `ينضغط نابض أفقي (\\(k = ${kst}\\text{ N/m}\\)) بمقدار \\(${x}\\text{ m}\\) ليطلق كبسولة كتلتها \\(${m}\\text{ kg}\\) على مسار أملس`
      : `تندفع كتلة \\(${m}\\text{ kg}\\) على سطح أملس بعد تحرير نابض ثابته \\(${kst}\\text{ N/m}\\) مضغوط بمقدار \\(${x}\\text{ m}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the launch exit speed', '\\(\\text{m/s}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('سرعة الانطلاق عند تحرر النابض', '\\(\\text{m/s}\\)')}`,
      val: v,
      alts: makeUniqueAlts(v, [roundNice(v * 2, 1), roundNice(0.5 * kst * x * x, 2), v + 3, Math.max(0.5, v - 1.5)]),
      solEn: `Equating \\(\\frac{1}{2}kx^2 = \\frac{1}{2}mv^2\\) gives \\(v = ${x}\\sqrt{\\frac{${kst}}{${m}}} = ${v}\\text{ m/s}\\).`,
      solAr: `بتحول كامل الطاقة المرونية إلى حركية: \\(v = ${x}\\sqrt{\\frac{${kst}}{${m}}} = ${v}\\text{ m/s}\\).`,
      hintsEn: ['Set ½ k x² equal to ½ m v².', 'Cancel ½ from both sides and solve v = x sqrt(k / m).', 'Compute sqrt(k/m) first, then multiply by x.'],
      hintsAr: ['ساوِ طاقة الوضع المرونية بالطاقة الحركية.', 'اختصر النصف من الطرفين: \\(v = x\\sqrt{k/m}\\).', 'احسب الجذر التربيعي أولاً ثم اضرب في الانضغاط.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(x * 100)},100) * sp.sqrt((${kst}) / sp.Rational(${Math.round(m * 10)},10))`, v),
      ...fig,
    }, 'erg-springlaunch');
  }

  // 14. Hard: 2D perpendicular collision resultant speed
  const col2d = [
    [3, 4, 4, 3, 2, 2.5], // p1=12, p2=12? no make Pythagorean momenta: (6, 8 -> 10) or (9, 12 -> 15)!
    [2, 3, 2, 4, 2, 2.5], // p1=6, p2=8 -> p=10, M=4 -> 2.5!
    [3, 4, 3, 3, 6, 2.5], // make distinct vf!
  ];
  const col2dSpecs = [
    [2, 3, 2, 4, 4, 2.5],      // p1=6, p2=8 -> P=10, M=4 -> vf=2.5
    [3, 4, 4, 4, 5, 4],        // p1=12, p2=16 -> P=20, M=5 -> vf=4
    [1, 5, 3, 4, 2, 6.5],      // p1=5, p2=12 -> P=13, M=2 -> vf=6.5
    [4, 4, 5, 6, 10, 3.4],     // p1=16, p2=30 -> P=34, M=10 -> vf=3.4
    [3, 5, 4, 9, 5, 7.8],      // p1=15, p2=36 -> P=39, M=5 -> vf=7.8
    [4, 6, 3, 10, 6, 6],       // wait: p1=24, p2=30 no; use p1=18, p2=24 -> P=30! m1=3,v1=6, m2=4,v2=6 -> M=5 -> wait m1+m2 = 7? Let's make m1+m2 divide P cleanly!
    [4, 6, 4, 8, 8, 5],        // p1=24, p2=32 -> P=40, M=8 -> vf=5
    [5, 8, 5, 6, 10, 5],       // wait make distinct vf=10: m1=2,v1=12 -> p1=24, m2=3,v2=10? no 18 -> 30, M=5 -> vf=6!
  ];
  const col2dExact = [
    [2, 3, 2, 4, 2.5],   // p1=6, p2=8, P=10, M=4 -> 2.5
    [3, 4, 2, 8, 4],     // p1=12, p2=16, P=20, M=5 -> 4
    [1, 5, 1, 12, 6.5],  // p1=5, p2=12, P=13, M=2 -> 6.5
    [4, 4, 6, 5, 3.4],   // p1=16, p2=30, P=34, M=10 -> 3.4
    [3, 5, 2, 18, 7.8],  // p1=15, p2=36, P=39, M=5 -> 7.8
    [2, 9, 3, 8, 6],     // p1=18, p2=24, P=30, M=5 -> 6
    [4, 6, 4, 8, 5],     // p1=24, p2=32, P=40, M=8 -> 5
    [5, 7, 5, 24, 12.5], // p1=35, p2=120 -> P=125, M=10 -> 12.5
  ];
  for (let k = 0; k < 8; k++) {
    const [m1, v1, m2, v2, vf] = col2dExact[k];
    const p1 = m1 * v1;
    const p2 = m2 * v2;
    const [mE, mA, cE, cA] = machines[(k + 5) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'triangle' : 'none');
    const op = getEstOpener(k, fKind, mE, mA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`2D Orthogonal Collision Table (${k})`, `جدول التصادم المتعامد (${k})`, ['East m1 (kg)', 'East v1', 'North m2 (kg)', 'North v2'], ['كتلة شرق', 'سرعة شرق', 'كتلة شمال', 'سرعة شمال'], [[String(m1), String(v1), String(m2), String(v2)]], [[String(m1), String(v1), String(m2), String(v2)]])
      : fKind === 'triangle'
        ? H.figTriangle(`Perpendicular Momentum Vector Sum #${k}`, `مثلث الزخم المتعامد ${k}`, [[0, 0], [p1, 0], [p1, p2]], [`p1=${p1}`, `p2=${p2}`, '?'], ['', '90°', ''], 1)
        : {};
    const midEn = k % 2 === 0
      ? `a \\(${m1}\\text{ kg}\\) puck moving east at \\(${v1}\\text{ m/s}\\) collides and sticks to a \\(${m2}\\text{ kg}\\) puck moving north at \\(${v2}\\text{ m/s}\\) on smooth ice`
      : `coupler latches lock a \\(${m1}\\text{ kg}\\) eastbound unit (\\(${v1}\\text{ m/s}\\)) onto a \\(${m2}\\text{ kg}\\) northbound unit (\\(${v2}\\text{ m/s}\\)) upon intersection`;
    const midAr = k % 2 === 0
      ? `يتصادم قرص كتلته \\(${m1}\\text{ kg}\\) يتحرك شرقاً بسرعة \\(${v1}\\text{ m/s}\\) مع قرص آخر كتلته \\(${m2}\\text{ kg}\\) يتحرك شمالاً بسرعة \\(${v2}\\text{ m/s}\\) ويلتحمان معاً`
      : `يلتحم جسم كتلته \\(${m1}\\text{ kg}\\) يتحرك شرقاً بسرعة \\(${v1}\\text{ m/s}\\) بجسم متعامد معه كتلته \\(${m2}\\text{ kg}\\) يتحرك شمالاً بسرعة \\(${v2}\\text{ m/s}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the common speed of the joined pair after collision', '\\(\\text{m/s}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('مقدار السرعة المشتركة بعد التصادم', '\\(\\text{m/s}\\)')}`,
      val: vf,
      alts: makeUniqueAlts(vf, [roundNice((p1 + p2) / (m1 + m2), 2), roundNice(Math.sqrt(v1 * v1 + v2 * v2), 2), vf + 2, Math.max(0.5, vf - 1.5)]),
      solEn: `Perpendicular momenta \\(p_x = ${p1}\\) and \\(p_y = ${p2}\\) combine to \\(P = \\sqrt{${p1}^2 + ${p2}^2} = ${Math.round(Math.hypot(p1, p2))}\\text{ kg}\\cdot\\text{m/s}\\); dividing by \\(${m1 + m2}\\text{ kg}\\) yields \\(${vf}\\text{ m/s}\\).`,
      solAr: `محصلة الزخم المتعامد \\(P = \\sqrt{${p1}^2+${p2}^2} = ${Math.round(Math.hypot(p1, p2))}\\)، وبقسمتها على مجموع الكتلتين \\(${m1 + m2}\\text{ kg}\\) تنتج السرعة \\(${vf}\\text{ m/s}\\).`,
      hintsEn: ['Momentum is conserved independently along East (x) and North (y).', 'Combine perpendicular momenta via P = sqrt(p_x² + p_y²).', 'Divide net momentum magnitude by total mass (m_1 + m_2).'],
      hintsAr: ['يُحفظ الزخم في الاتجاهين المتعامدين شرقاً وشمالاً.', 'احسب محصلة الزخم بفيثاغورس \\(\\sqrt{p_x^2 + p_y^2}\\).', 'اقسم الزخم المحصل على مجموع الكتلتين.'],
      sympy_cert: makeExactCert(`sp.sqrt((${m1}*${v1})**2 + (${m2}*${v2})**2) / ((${m1}) + (${m2}))`, vf),
      ...fig,
    }, 'erg-2dcol');
  }

  // 15. Hard: Ballistic pendulum vertical swing rise h = v_post^2 / (2 * 9.8)
  const balSpecs = [
    [0.05, 0.95, 70, 0.625],   // vpost = 3.5 -> 3.5^2 / 19.6 = 12.25/19.6 = 0.625 m
    [0.05, 1.95, 280, 2.5],    // vpost = 7 -> 49/19.6 = 2.5 m
    [0.04, 1.96, 140, 0.4],    // vpost = 2.8 -> 7.84/19.6 = 0.4 m
    [0.02, 0.98, 210, 0.9],    // vpost = 4.2 -> 17.64/19.6 = 0.9 m
    [0.05, 2.45, 280, 1.6],    // vpost = 5.6 -> 31.36/19.6 = 1.6 m
    [0.10, 1.90, 280, 10.0],   // vpost = 14 -> 196/19.6 = 10.0 m
    [0.04, 1.56, 420, 5.625],  // vpost = 10.5 -> 110.25/19.6 = 5.625 m
    [0.05, 0.95, 196, 4.9],    // vpost = 9.8 -> 96.04/19.6 = 4.9 m
  ];
  for (let k = 0; k < 8; k++) {
    const [mb, M, vb, hRise] = balSpecs[k];
    const [mE, mA, cE, cA] = machines[(k + 6) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, mE, mA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Ballistic Pendulum Test Table (${k})`, `جدول البندول القذفي (${k})`, ['Dart Mass (kg)', 'Block Mass (kg)', 'Dart Speed (m/s)'], ['كتلة القذيفة', 'كتلة الكتلة', 'سرعة القذيفة'], [[String(mb), String(M), String(vb)]], [[String(mb), String(M), String(vb)]])
      : fKind === 'bars'
        ? H.figBars(`Ballistic Pendulum Inputs #${k}`, `بيانات البندول القذفي ${k}`, ['Total Mass (kg)', 'v_dart / 10'], ['الكتلة الكلية', 'السرعة / ١٠'], [roundNice(mb + M, 2), roundNice(vb / 10, 1)])
        : {};
    const midEn = k % 2 === 0
      ? `a \\(${mb}\\text{ kg}\\) pellet moving horizontally at \\(${vb}\\text{ m/s}\\) embeds inside a hanging \\(${M}\\text{ kg}\\) pendulum block (\\(g = 9.8\\text{ m/s}^2\\))`
      : `caught inside a suspended \\(${M}\\text{ kg}\\) wooden target, a \\(${mb}\\text{ kg}\\) projectile arrives at \\(${vb}\\text{ m/s}\\) and swings the combined mass upward (\\(g = 9.8\\text{ m/s}^2\\))`;
    const midAr = k % 2 === 0
      ? `تنغرس قذيفة كتلتها \\(${mb}\\text{ kg}\\) وسرعتها الأفقية \\(${vb}\\text{ m/s}\\) داخل كتلة بندول معلقة \\(${M}\\text{ kg}\\) لتتأرجحا معاً للأعلى (\\(g = 9.8\\text{ m/s}^2\\))`
      : `تستقر قذيفة كتلتها \\(${mb}\\text{ kg}\\) وسرعتها \\(${vb}\\text{ m/s}\\) داخل هدف خشبي معلق كتلته \\(${M}\\text{ kg}\\) وتندفع المجموعة صعوداً (\\(g = 9.8\\text{ m/s}^2\\))`;
    const vPost = roundNice((mb * vb) / (mb + M));
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the maximum vertical swing height reached', '\\(\\text{m}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('أقصى ارتفاع رأسي يبلغه البندول', '\\(\\text{m}\\)')}`,
      val: hRise,
      alts: makeUniqueAlts(hRise, [vPost, roundNice(hRise * 2, 3), roundNice(hRise + 1.2, 3), Math.max(0.1, roundNice(hRise * 0.5, 3))]),
      solEn: `First conserve momentum during embedding: \\(v_{\\text{post}} = \\frac{(${mb})(${vb})}{${roundNice(mb + M, 2)}} = ${vPost}\\text{ m/s}\\). Then conserve mechanical energy during swing: \\(h = \\frac{${vPost}^2}{19.6} = ${hRise}\\text{ m}\\).`,
      solAr: `أولاً حفظ الزخم لحظة الانغراس يعطي \\(v_{\\text{post}} = ${vPost}\\text{ m/s}\\)، ثم حفظ الطاقة أثناء التأرجح يعطي \\(h = \\frac{${vPost}^2}{19.6} = ${hRise}\\text{ m}\\).`,
      hintsEn: ['Do NOT equate initial dart KE directly to final m g h (inelastic impact loses heat!).', 'Step 1: Conserve momentum during capture to find v_post.', 'Step 2: Conserve mechanical energy during upward swing: h = v_post² / (2g).'],
      hintsAr: ['لا تساوِ طاقة القذيفة الحركية الابتدائية بطاقة الوضع مباشرة لأن التصادم غير مرن.', 'احسب السرعة المشتركة بعد الالتحام من حفظ الزخم أولاً.', 'طبّق حفظ الطاقة على التأرجح الصاعد: \\(h = v_{\\text{post}}^2/(2g)\\).'],
      sympy_cert: makeExactCert(`((sp.Rational(${Math.round(mb * 100)},100)*(${vb})) / (sp.Rational(${Math.round(mb * 100)},100) + sp.Rational(${Math.round(M * 100)},100)))**2 / (2*sp.Rational(98,10))`, hRise),
      ...fig,
    }, 'erg-balpen');
  }

  // Conceptual (40: 14E, 13M, 13H)
  const concepts = [
    ['easy', 'Under what exact condition does a force acting on a moving crate perform ZERO mechanical work?', 'تحت أي شرط تؤدي قوة مؤثرة في صندوق متحرك شغلاً ميكانيكياً يساوي صفراً؟', 'When the force acts strictly perpendicular (90°) to displacement', 'عندما تكون القوة عمودية تماماً (٩٠°) على اتجاه الإزاحة', [['Whenever displacement is nonzero', 'كلما كانت الإزاحة غير صفرية'], ['Whenever the force exceeds object weight', 'عندما تتجاوز القوة الوزن'], ['When the object speeds up along the pull', 'عند تسارع الجسم في اتجاه القوة']], 'Because W = F d cos 90° = 0, perpendicular forces (like gravity on flat ground or normal support) transfer zero energy.', 'الشغل يساوي \\(Fd\\cos\\theta\\)، وعند الزاوية ٩٠° يكون جيب التمام صفراً فينعدم الشغل.', ['Check cos θ in W = F d cos θ.', 'تحقق من قيمة جيب تمام الزاوية في قانون الشغل.', 'cos 90° = 0.']],
    ['easy', 'Which physical quantity equals the area under a Force-versus-Displacement (F–x) graph?', 'أي كمية فيزيائية تمثلها المساحة المحصورة تحت منحنى القوة والإزاحة؟', 'Mechanical work done (energy transferred)', 'الشغل الميكانيكي المبذول (الطاقة المنقولة)', [['Linear impulse delivered', 'الدفع الخطي المؤثر'], ['Instantaneous mechanical power', 'القدرة اللحظية'], ['Change in momentum', 'التغير في الزخم']], 'Integrating or multiplying Force (N) by Displacement (m) produces Joules of work.', 'المساحة تحت منحنى القوة والموقع تقيس الشغل المنجز بالجول.', ['Multiply vertical axis (N) by horizontal axis (m).', 'اضرب وحدة المحور الرأسي في الأفقي.', 'N·m = Joule (work).']],
    ['easy', 'What does the area enclosed beneath a Force-versus-Time (F–t) curve equal?', 'ماذا تمثل المساحة المحصورة تحت منحنى القوة والزمن؟', 'Linear impulse (equal to change in momentum Δp)', 'الدفع الخطي (المساوي للتغير في الزخم)', [['Mechanical work done', 'الشغل الميكانيكي'], ['Kinetic energy gained', 'الطاقة الحركية المكتسبة'], ['Instantaneous acceleration', 'التسارع اللحظي']], 'Impulse J = ∫ F dt equals Force × time (N·s), matching vector momentum change Δp.', 'المساحة تحت منحنى القوة والزمن تساوي الدفع الذي يكافئ التغير في الزخم.', ['Multiply vertical axis (N) by horizontal axis (s).', 'اضرب وحدة النيوتن في الثانية.', 'N·s = impulse = Δp.']],
    ['easy', 'Which quantity is conserved in EVERY isolated two-body collision regardless of whether kinetic energy is lost to heat and sound?', 'أي كمية تبقى محفوظة دائماً في كل تصادم معزول بين جسمين سواء حُفظت الطاقة الحركية أم فُقد بعضها؟', 'Total vector linear momentum', 'الزخم الخطي المتجه الكلي', [['Total kinetic energy', 'الطاقة الحركية الكلية'], ['Total scalar speed', 'مجموع السرعات القياسية'], ['Elastic spring potential', 'طاقة النابض المرونية']], 'Internal action-reaction forces cancel over the isolated system, guaranteeing Σp_initial = Σp_final in elastic AND inelastic impacts.', 'قوى التصادم داخلية متساوية متعاكسة، لذا ينحفظ الزخم الكلي في التصادمات المرنة وغير المرنة جميعاً.', ['Contrast momentum conservation with kinetic-energy conservation.', 'قارن حفظ الزخم بحفظ الطاقة الحركية.', 'Momentum survives sticky collisions; KE does not.']],
    ['easy', 'By what factor does translational kinetic energy change when a train’s speed triples while its mass stays constant?', 'بكم مرة تتضاعف الطاقة الحركية لقطار إذا تضاعفت سرعته ٣ مرات مع ثبات كتلته؟', 'Nine times (9×)', 'تسع مرات (9×)', [['Three times (3×)', 'ثلاث مرات'], ['Six times (6×)', 'ست مرات'], ['One-third (1/3×)', 'تقل للثلث']], 'Since K = ½ m v², kinetic energy scales as speed squared: 3² = 9.', 'تتناسب الطاقة الحركية مع مربع السرعة؛ لذا تصبح ٣² = ٩ أمثال.', ['Inspect exponent of v in ½ m v².', 'انظر إلى أس السرعة في قانون الطاقة الحركية.', '3² = 9.']],
    ['easy', 'Why do automobile crumple zones and airbags reduce passenger injury forces during crashes?', 'لماذا تقلل مناطق الانبعاج والوسائد الهوائية في السيارات من قوة الإصابة أثناء الحوادث؟', 'They extend impact stopping duration Δt, reducing average force F = Δp / Δt', 'لأنها تطيل زمن التوقف Δt فتقل القوة المتوسطة المؤثرة على الراكب', [['They decrease the car’s total momentum change Δp', 'تقلل التغير الكلي في الزخم'], ['They bounce the car backward at double speed', 'ترتد بالسيارة بضعف السرعة'], ['They cancel gravitational weight during collision', 'تلغي الوزن لحظة التصادم']], 'Since Δp = m v_0 to 0 is fixed, spreading that impulse across a longer Δt sharply cuts peak force F = Δp/Δt.', 'التغير في الزخم ثابت من السرعة الابتدائية إلى الصفر، وإطالة زمن التصادم تخفض القوة اللحظية بشدة.', ['Recall F_avg = Δp / Δt for fixed Δp.', 'تذكر علاقة الدفع بالقوة وزمن التأثير.', 'Longer Δt → smaller peak F.']],
    ['easy', 'Which defining property characterizes an ELASTIC collision between two ideal billiard balls?', 'ما الخاصية المميزة للتصادم المرن التام بين كرتي بلياردو مثاليتين؟', 'Both total linear momentum AND total kinetic energy are conserved', 'انحفاظ كل من الزخم الكلي والطاقة الحركية الكلية معاً', [['Balls stick together moving as one mass', 'تلتصق الكرتان معاً بعد التصادم'], ['Kinetic energy drops to zero after impact', 'تتلاشى الطاقة الحركية'], ['Momentum is lost to acoustic sound', 'يفقد الزخم في الصوت']], 'Elastic impacts conserve mechanical kinetic energy alongside total momentum without permanent deformation.', 'التصادم المرن يحفظ الزخم والطاقة الحركية دون فقد حراري أو تشوه دائم.', ['Check both p and K in elastic vs inelastic impacts.', 'قارن حفظ الزخم وحفظ الطاقة الحركية في التصادم المرن.', 'Elastic = both p and K conserved.']],
    ['easy', 'Which SI unit is equivalent to one Watt of mechanical power?', 'أي وحدة دولية مكافئة لواط واحد من القدرة الميكانيكية؟', 'One Joule per second (J/s)', 'جول واحد لكل ثانية (J/s)', [['One Newton per second (N/s)', 'نيوتن لكل ثانية'], ['One Joule-second (J·s)', 'جول في ثانية'], ['One kilogram-meter (kg·m)', 'كيلوجرام في متر']], 'Power measures energy transfer rate P = W/t = J/s = kg·m²/s³.', 'القدرة هي معدل إنجاز الشغل؛ أي الطاقة مقسومة على الزمن.', ['Check P = W / Δt.', 'تحقق من تعريف القدرة P = W / t.', 'Energy / time = J / s.']],
    ['easy', 'A satellite moves in a strictly circular orbit around Earth at constant speed. How much net work does gravity perform on the satellite each lap?', 'يدور قمر صناعي في مدار دائري تماماً حول الأرض بسرعة ثابتة. كم مقدار الشغل الكلي الذي تبذله الجاذبية خلال دورة كاملة؟', 'Zero Joules', 'صفر جول', [['Positive work proportional to circumference', 'شغل موجب يتناسب مع المحيط'], ['Negative work equal to −GMm/r', 'شغل سالب'], ['Work equals centripetal force times radius', 'يساوي القوة المركزية × نصف القطر']], 'Gravity points radially inward perpendicular to tangential displacement everywhere along a circle, so work = 0 and kinetic energy stays constant.', 'القوة الجاذبية المركزية متعامدة دائماً مع اتجاه الحركة المماسية في الدائرة؛ لذا لا تبذل شغلاً.', ['Check angle between centripetal gravity and orbital tangent.', 'ما الزاوية بين القوة المركزية واتجاه الحركة المماسي؟', '90° force → zero work.']],
    ['easy', 'When you push horizontally against a stubborn concrete wall that never moves an inch, how much mechanical work do you perform ON the wall?', 'عندما تدفع جداراً خرسانياً ثابتاً بكل قوتك دون أن يتحرك ملمتراً واحداً، ما مقدار الشغل الميكانيكي المبذول على الجدار؟', 'Zero work (because wall displacement Δx = 0)', 'صفر جول لأن إزاحة الجدار تساوي صفراً', [['Large positive work proportional to muscle fatigue', 'شغل كبير يتناسب مع التعب'], ['Negative work equal to −Fd', 'شغل سالب'], ['Work equals force divided by wall mass', 'القوة مقسومة على كتلة الجدار']], 'Mechanical work W = F d cos θ requires actual displacement of the point of application; zero displacement means W = 0.', 'الشغل الفيزيائي يشترط حدوث إزاحة؛ وبما أن الجدار لم يتحرك فالشغل المبذول عليه صفر.', ['Plug d = 0 into W = F d cos θ.', 'عوض بالإزاحة الصفرية في معادلة الشغل.', 'Physiological muscle fatigue ≠ mechanical work on wall.']],
    ['easy', 'Which force is classified as NON-CONSERVATIVE because its work depends on path length traveled?', 'أي قوة التالية تُعد قوة غير محافظة لأن شغلها يعتمد على طول المسار الفعلي؟', 'Kinetic sliding friction', 'قوة الاحتكاك الحركي الانزلاقي', [['Earth’s uniform gravitational weight', 'قوة الجاذبية الأرضية'], ['Ideal elastic spring force', 'قوة النابض المثالي'], ['Static electrostatic Coulomb force', 'القوة الكهربائية الساكنة']], 'Gravity, springs, and electrostatics store recoverable potential energy independent of path, whereas friction converts mechanical energy irreversibly into heat along longer paths.', 'الاحتكاك يبدد الطاقة كحرارة ويزداد الشغل المفقود كلما طال المسار، بخلاف الجاذبية والنابض.', ['Check whether energy can be fully recovered along a closed loop.', 'هل تسترد الطاقة كاملة عند العودة لنقطة البداية؟', 'Friction heats surfaces irreversibly.']],
    ['easy', 'If a moving particle’s kinetic energy quadruples while its mass stays constant, how does its linear momentum change?', 'إذا تضاعفت الطاقة الحركية لجسيم متحرك أربع مرات مع ثبات كتلته، فكيف يتغير مقدار زخمه الخطي؟', 'Linear momentum doubles (2×)', 'يتضاعف الزخم الخطي مرتين (2×)', [['Linear momentum quadruples (4×)', 'يتضاعف ٤ مرات'], ['Linear momentum increases 16×', 'يتضاعف ١٦ مرة'], ['Linear momentum halves', 'ينخفض للنصف']], 'Quadrupling K = p²/(2m) corresponds to doubling speed and momentum (√4 = 2).', 'الطاقة الحركية تساوي \\(p^2/(2m)\\)؛ فأربعة أضعاف الطاقة الحركية تعني ضعف السرعة وضعف الزخم.', ['Relate K = p² / (2m).', 'اربط الطاقة الحركية بمربع الزخم.', 'sqrt(4) = 2.']],
    ['easy', 'At what point does an ideal simple pendulum possess MAXIMUM kinetic energy?', 'عند أي موضع في تأرجح بندول بسيط مثالي تبلغ طاقته الحركية قيمتها العظمى؟', 'At the lowest bottom equilibrium point', 'عند أدنى نقطة في منتصف المسار (موضع الاتزان)', [['At the highest left and right turning points', 'عند أقصى إزاحة يميناً ويساراً'], ['Halfway up the rising swing', 'في منتصف مسار الصعود'], ['Equally everywhere along the arc', 'متساوية في كل النقاط']], 'Total energy converts completely into kinetic energy at minimum height where potential energy U = mgh is lowest.', 'عند أدنى نقطة تبلغ طاقة الوضع حدها الأدنى فتتحول كامل الطاقة المتاحة إلى طاقة حركية قصوى.', ['Compare gravitational height h across the swing.', 'قارن الارتفاع على طول مسار التأرجح.', 'Lowest h = highest speed.']],
    ['easy', 'How is instantaneous mechanical power expressed in terms of force F and instantaneous velocity v parallel to each other?', 'كيف يُعبَّر عن القدرة الميكانيكية اللحظية بدلالة القوة والسرعة المتجهة الموازيتين؟', 'P = F · v (force times speed)', 'القدرة تساوي حاصل ضرب القوة في السرعة (\\(P = Fv\\))', [['P = F / v', 'القوة مقسومة على السرعة'], ['P = ½ F v²', 'نصف القوة في مربع السرعة'], ['P = F · v²', 'القوة في مربع السرعة']], 'Dividing incremental work dW = F dx by dt yields instantaneous power P = F (dx/dt) = F v.', 'بقسمة الشغل \\(F\\Delta x\\) على الزمن \\(\\Delta t\\) ينتج حاصل ضرب القوة في السرعة.', ['Divide W = F Δx by Δt.', 'اقسم الشغل على الزمن لاستبدال الإزاحة/الزمن بالسرعة.', 'P = F v.']],
    ['medium', 'Two carts—one light (1 kg) and one heavy (9 kg)—have EQUAL kinetic energy. How do their momentum magnitudes compare?', 'عربتان إحداهما خفيفة (١ كجم) والأخرى ثقيلة (٩ كجم) تمتلكان الطاقة الحركية نفسها. كيف يُقارن مقدار زخمهما؟', 'The heavy 9 kg cart has three times the momentum of the 1 kg cart', 'يمتلك الثقيل (٩ كجم) ثلاثة أضعاف زخم الخفيف', [['Both carts have equal momentum', 'لهما الزخم نفسه'], ['The light 1 kg cart has three times the momentum', 'الخفيف يمتلك ٣ أضعاف الزخم'], ['The heavy cart has nine times the momentum', 'الثقيل يمتلك ٩ أضعاف الزخم']], 'From p = √(2 m K), at equal kinetic energy K, momentum scales as √m: √9 / √1 = 3.', 'من العلاقة \\(p = \\sqrt{2mK}\\) عند تساوي الطاقة يتناسب الزخم مع جذر الكتلة، وجذر ٩ يساوي ٣.', ['Write p = sqrt(2 m K).', 'استخدم صيغة الزخم بدلالة الكتلة والطاقة الحركية.', 'sqrt(9) = 3.']],
    ['medium', 'Why does a car climbing a steady hill at constant speed require continuous engine work even though its kinetic energy never changes?', 'لماذا يحتاج المحرك لبذل شغل مستمر لصعود سيارة تلة بسرعة ثابتة رغم أن طاقتها الحركية لا تتغير؟', 'Engine work increases gravitational potential energy (mgh) and overcomes drag/rolling resistance', 'لأن شغل المحرك يرفع طاقة الوضع الجاذبية \\((mgh)\\) ويتغلب على المقاومة والاحتكاك', [['Because kinetic energy changes sign on inclines', 'لأن إشارة الطاقة الحركية تنعكس'], ['Because mass increases during ascent', 'لزيادة الكتلة'], ['Because constant speed still requires ΔK > 0', 'لأن ثبات السرعة يعني تزايد الطاقة الحركية']], 'Total work-energy theorem accounts for ΔK + ΔU_g + thermal loss; zero ΔK still demands energy to lift weight mg up height h.', 'ثبات السرعة يعني انعدام تغير الطاقة الحركية، لكن الشغل المبذول يُخزَّن كطاقة وضع جاذبية بزيادة الارتفاع.', ['Check ΔK + ΔU_g + Q_loss = W_engine.', 'تذكر أن الشغل الكلي يرفع الارتفاع ويعوض الفقد.', 'Climbing adds m g h continuously.']],
    ['medium', 'If a rubber ball and a lump of soft clay of identical mass hit a wall at identical speed, which transfers MORE impulse to the wall?', 'إذا اصطدمت كرة مطاطية مرنة وقطعة طين متساويتا الكتلة بجدار بالسرعة نفسها، أيهما ينقل دفعاً أكبر إلى الجدار؟', 'The bouncing rubber ball transfers nearly twice the impulse', 'الكرة المطاطية المرتدة تنقل قرابة ضعف الدفع', [['The sticky clay transfers more impulse', 'الطين الملتصق ينقل دفعاً أكبر'], ['Both transfer identical impulse because mass and arrival speed match', 'ينقلان الدفع نفسه تماماً'], ['The rubber ball transfers zero impulse', 'لا تنقل الكرة دفعاً']], 'Clay stops (|Δp| = mv), whereas the bouncing ball reverses momentum from +mv toward −mv (|Δp| ≈ 2mv).', 'الطين يتوقف فقط (التغير mv)، أما الكرة فتنعكس سرعتها فتتضاعف قيمة التغير في الزخم إلى نحو 2mv.', ['Compare Δp_stop = mv with Δp_bounce = m(v − (−v)) = 2mv.', 'قارن التوقف التام بالارتداد في الاتجاه المعاكس.', 'Reversing direction roughly doubles impulse.']],
    ['medium', 'A spring gun compressed distance x launches a steel ball vertically to height h. What vertical height will compressing the spring 2x achieve?', 'قاذف نابض ينضغط مسافة x ليقذف كرة رأسياً إلى ارتفاع h. ما الارتفاع الذي تصله إذا ضغطت النابض مسافة 2x؟', '4h (four times as high)', '4h (أربعة أضعاف الارتفاع)', [['2h (twice as high)', 'ضعف الارتفاع'], ['√2 h', 'جذر ٢ من الارتفاع'], ['8h (eight times as high)', 'ثمانية أضعاف الارتفاع']], 'Elastic energy ½ k (2x)² = 4 × (½ k x²) transforms into four times mgh, quadrupling height.', 'طاقة النابض تتناسب مع مربع الانضغاط؛ وبانعدام الفقد تتضاعف طاقة الوضع القصوى ٤ مرات فيتضاعف الارتفاع ٤ مرات.', ['Equate ½ k x² = m g h.', 'ساوِ طاقة النابض بطاقة الوضع عند القمة.', '2² = 4.']],
    ['medium', 'In a completely inelastic collision between a moving truck and an initially stationary car, what happens to total mechanical kinetic energy?', 'في تصادم غير مرن تام بين شاحنة متحركة وسيارة ساكنة تلتحمان بعده، ماذا يحدث للطاقة الحركية الكلية؟', 'Some kinetic energy converts irreversibly into thermal heat, sound, and deformation', 'يتحول جزء من الطاقة الحركية إلى حرارة وصوت وتشوه دائم في المعدن', [['Kinetic energy stays 100% conserved', 'تبقى محفوظة ١٠٠٪'], ['Kinetic energy increases after latching', 'تزداد الطاقة الحركية بعد الالتحام'], ['All kinetic energy vanishes to zero unless masses match', 'تتلاشى كلياً للصفر']], 'Inelastic impacts conserve momentum completely while losing fraction m₂/(m₁+m₂) of kinetic energy to internal work.', 'في التصادم غير المرن ينحفظ الزخم تماماً بينما يُبدَّد جزء من الطاقة الحركية في التشوه والحرارة.', ['Remember: sticky collisions NEVER conserve kinetic energy when target was resting.', 'تذكر: الالتحام يفقد طاقة حركية دائماً.', 'Momentum conserved; KE decreases.']],
    ['medium', 'Two children slide down two DIFFERENT frictionless water slides of the exact same vertical height H (one straight steep, one long winding curve). How do bottom speeds compare?', 'ينزلق طفلان على مزلقتين مائيتين ملساوين مختلفتين في الشكل والانحدار لكن لهما الارتفاع الرأسي نفسه H. كيف تقارن سرعتاهما عند القاع؟', 'Both reach the exact same speed at the bottom (√(2gH))', 'يصلان إلى القاع بالسرعة نفسها تماماً', [['The steeper slide yields higher bottom speed', 'المزلق الأكثر انحداراً يعطي سرعة أعلى'], ['The longer curved slide produces higher final speed', 'الأطول يعطي سرعة أعلى'], ['Speed depends on slide mass ratio', 'تعتمد على نسبة الكتلتين']], 'Gravity is conservative: speed depends solely on vertical elevation drop H, though the steeper slide reaches the bottom sooner.', 'الجاذبية قوة محافظة؛ تعتمد السرعة النهائية على فرق الارتفاع الرأسي فقط، رغم أن المسار الأشد انحداراً يصل في زمن أقصر.', ['Apply energy conservation m g H = ½ m v².', 'طبق حفظ الطاقة بين القمة والقاع.', 'Path shape affects time, not final frictionless speed.']],
    ['medium', 'Which statement must hold if net external force acting on a system equals zero?', 'أي عبارة يجب أن تتحقق إذا كانت محصلة القوى الخارجية المؤثرة على نظام تساوي صفراً؟', 'The system’s total linear momentum remains constant in magnitude and direction', 'يبقى الزخم الخطي الكلي للنظام ثابتاً في المقدار والاتجاه', [['Internal kinetic energy cannot ever change', 'لا تتغير الطاقة الحركية الداخلية أبداً'], ['No objects inside the system can move', 'لا تتحرك الأجسام داخله'], ['Every part of the system must move at equal speed', 'تتحرك جميع الأجزاء بالسرعة نفسها']], 'By F_ext = dP/dt, zero net external force guarantees total momentum conservation even if internal springs/explosions alter kinetic energy.', 'انعدام القوة الخارجية يحفظ الزخم الكلي للنظام حتى لو أحدثت قوى داخلية انفجاراً يغير الطاقة الحركية.', ['Check Newton’s 2nd Law in momentum form: F_net = ΔP / Δt.', 'راجع صيغة نيوتن الثانية بدلالة الزخم.', 'ΔP = 0 permits internal energy releases.']],
    ['medium', 'An archer pulls a bowstring back, storing 60 J of elastic work. If arrow transfer efficiency is 80%, how much kinetic energy enters the arrow?', 'يشد رامٍ وتر قوس مخزناً ٦٠ جولاً من الطاقة المرونية. إذا كانت كفاءة نقل الطاقة للسهم ٨٠٪، فما الطاقة الحركية للسهم؟', '48 J', '٤٨ جولاً', [['60 J', '٦٠ جولاً'], ['75 J', '٧٥ جولاً'], ['12 J', '١٢ جولاً']], 'Multiply stored energy by efficiency: 0.80 × 60 = 48 J (with 12 J dissipated as bow vibration/sound).', 'تُضرب الطاقة المخزنة في الكفاءة: \\(0.80 \\times 60 = 48\\text{ J}\\).', ['Compute 80% of 60 J.', 'احسب ٨٠٪ من ٦٠ جولاً.', '0.8 × 60 = 48.']],
    ['medium', 'When does a rocket in deep vacuum experience the greatest impulse from burning 1 kg of propellant?', 'متى يتلقى صاروخ في الفضاء الفراغي دفعاً أكبر عند حرق ١ كجم من الوقود؟', 'When exhaust gas exits backward at higher relative speed', 'عندما تندفع غازات العادم للخلف بسرعة نسبية أعلى', [['When exhaust gas exits slowly near zero speed', 'عند خروج الغازات ببطء شديد'], ['Only when pushing off nearby atmospheric air', 'فقط عند دفع الهواء الخارجي'], ['When rocket exterior has wider aerodynamic fins', 'عند تزويد الصاروخ بزعانف عريضة']], 'By momentum conservation, rocket forward impulse equals backward exhaust momentum m_gas v_exhaust; faster exhaust maximizes thrust.', 'يعمل الصاروخ بحفظ الزخم في الفراغ؛ فكلما زادت سرعة طرد العادم للخلف زاد الدفع الأمامي المكتسب.', ['Apply Δp_rocket = −Δp_exhaust = m_gas v_exhaust.', 'تذكر أن الدفع في الفراغ يعتمد على زخم الغازات المطرودة.', 'Rockets push against their own exhaust, not air.']],
    ['medium', 'Two identical cars drive up the same mountain pass: Car A takes 4 minutes, Car B takes 2 minutes. Compare gravitational work and engine power.', 'تصعد سيارتان متماثلتان الممر الجبلي نفسه: تستغرق الأولى ٤ دقائق والثانية دقيقتين. كيف يقارن شغل الجاذبية وقدرة كل منهما؟', 'Both do identical gravitational work, while Car B produces twice the power', 'يبذلان شغل الجاذبية نفسه بينما تنتج السيارة B ضعف القدرة', [['Car B does twice the work and twice the power', 'تضاعف الشغل والقدرة معاً'], ['Both do identical work and identical power', 'يتساويان في الشغل والقدرة'], ['Car A develops more power because it climbs longer', 'تنتج A قدرة أكبر لطول الزمن']], 'Gravitational work mgh depends solely on mass and height; halving time doubles rate P = W/t.', 'الشغل ضد الجاذبية يعتمد على الارتفاع والكتلة فقط، بينما تقسم القدرة هذا الشغل على الزمن.', ['Compare W = mgh with P = W / t.', 'قارن قانون الشغل بقانون القدرة.', 'Half time = double power.']],
    ['medium', 'How does kinetic energy transform when a pole-vaulter clears the bar starting from a fast sprint?', 'كيف تتحول الطاقة لدى لاعب القفز بالزانة بدءاً من الجري السريع حتى عبور العارضة؟', 'Kinetic energy → elastic bend energy of the pole → gravitational potential energy', 'طاقة حركية ← طاقة وضع مرونية في العصا ← طاقة وضع جاذبية في القمة', [['Gravitational energy → chemical energy → sound', 'جاذبية ← كيميائية ← صوت'], ['Thermal energy → kinetic energy → magnetic', 'حرارية ← حركية ← مغناطيسية'], ['Elastic energy → zero energy at peak', 'مرونية ← انعدام الطاقة']], 'Horizontal sprint kinetic energy flexes the fiberglass pole (elastic U_s), which unbends to lift the athlete to peak height (mgh).', 'تتحول الطاقة الحركية للجري إلى طاقة مرونية في انثناء الزانة ثم ترفع اللاعب إلى طاقة وضع قصوى فوق العارضة.', ['Track energy carrier forms from runway to pole bend to bar.', 'تتبع تحولات الطاقة من الركض إلى انحناء الزانة ثم الارتفاع.', 'K → U_elastic → U_grav.']],
    ['medium', 'In a frictionless 1D head-on ELASTIC collision between two IDENTICAL masses where Target 2 starts at rest, what happens immediately after impact?', 'في تصادم مرن تام وجهاً لوجه بين كرتين متماثلتي الكتلة بحيث كانت الثانية ساكنة، ماذا يحدث لحظة التصادم؟', 'Ball 1 stops dead while Ball 2 moves away with Ball 1’s exact original velocity', 'تتوقف الكرة الأولى تماماً وتنطلق الثانية بالسرعة الأصلية للأولى', [['Both balls move together at half speed', 'تتحركان معاً بنصف السرعة'], ['Ball 1 bounces backward at full speed', 'ترتد الأولى للخلف بكامل سرعتها'], ['Both balls share energy moving forward at 0.7 v', 'تقتسمان السرعة للأمام']], 'Equal-mass elastic head-on impacts swap velocities cleanly (v₁’ = v₂ = 0, v₂’ = v₁), as seen in Newton’s cradle.', 'تتبادل الكتلتان المتساويتان سرعتيهما في التصادم المرن؛ فتسكن المهاجمة وتأخذ الساكنة كامل سرعتها.', ['Check both momentum and KE equations for m₁ = m₂.', 'تأمل لعبة بندول نيوتن (كرات الفولاذ المتماثلة).', 'Equal mass elastic swap!']],
    ['medium', 'Which statement accurately describes negative mechanical work done on an object?', 'أي عبارة تصف بدقة الشغل الميكانيكي السالب المبذول على جسم متحرك؟', 'The applied force points opposite to displacement, removing kinetic energy from the object', 'تؤثر القوة عكس اتجاه الإزاحة فتسحب طاقة حركية من الجسم وتبطئه', [['The object moved backward along negative coordinates only', 'تحرك الجسم في الإحداثيات السالبة'], ['The force exceeded gravity in magnitude', 'تجاوزت القوة مقدار الوزن'], ['Energy was created inside the object', 'تولدت طاقة إضافية داخل الجسم']], 'When angle θ > 90° (cos θ < 0), net negative work reduces object kinetic energy (e.g., braking friction).', 'عندما تعاكس القوة الإزاحة يكون الشغل سالباً وينقص الطاقة الحركية وفق نظرية الشغل والطاقة.', ['Apply ΔK = W_net when W_net < 0.', 'طبق نظرية الشغل والطاقة عندما يكون الشغل سالباً.', 'Negative work extracts kinetic energy.']],
    ['hard', 'A light ping-pong ball bounces elastically off a massive stationary bowling ball. Approximately what rebound speed does the ping-pong ball leave with?', 'تصطدم كرة تنس خفيفة تصادماً مرناً بكرة بولينج ضخمة ساكنة بسرعة v. ما سرعة ارتداد كرة التنس تقريباً؟', 'Nearly the exact incoming speed v in the opposite direction', 'تقريباً نفس سرعتها الواردة v في الاتجاه المعاكس', [['Nearly zero speed while bowling ball flies forward at v', 'تقريباً صفر'], ['Double speed 2v backward', 'ضعف السرعة للخلف'], ['Half speed 0.5v backward', 'نصف السرعة للخلف']], 'Against a vastly heavier stationary wall/bowling ball (M ≫ m), target recoil is negligible so elastic conservation leaves light ball speed ≈ v reversed.', 'في التصادم المرن مع جسم أضخم بكثير وساكن، يظل الجسم الضخم شبه ساكن وترتد الكرة الخفيفة بالسرعة نفسها تقريباً.', ['Treat massive stationary M ≫ m as a fixed elastic wall.', 'تعامل مع الكتلة الضخمة جداً كجدار ثابت مرن.', 'v_final ≈ −v_initial.']],
    ['hard', 'Now flip the target: a massive bowling ball traveling at v collides elastically head-on with a tiny stationary ping-pong ball. How fast does the ping-pong ball fly forward?', 'الآن بالعكس: تصطدم كرة بولينج ضخمة تتحرك بسرعة v تصادماً مرناً وجهاً لوجه بكرة تنس خفيفة ساكنة. بأي سرعة تنطلق كرة التنس للأمام؟', 'Nearly twice the bowling ball’s speed (≈ 2v)', 'بما يقارب ضعف سرعة كرة البولينج (≈ 2v)', [['At the exact same speed v', 'بالسرعة نفسها v'], ['At half speed 0.5v', 'بنصف السرعة'], ['At infinite speed', 'بسرعة لا نهائية']], 'In the bowling ball’s moving frame, the ping-pong ball approaches at v and bounces back at v relative to the bowling ball → 2v in the lab frame!', 'في الإطار المرجعي للكرة الضخمة تقترب الخفيفة بسرعة v وترتد بسرعة v بالنسبة لها؛ أي بسرعة 2v في المختبر.', ['Switch to center-of-mass / bowling-ball frame.', 'انظر للتصادم من إطار كرة البولينج المتحركة.', 'Relative speed of separation equals relative speed of approach (v).']],
    ['hard', 'An explosive firework shell traveling along a parabola bursts midair into three fragments. Neglecting air drag, how does the center of mass of all fragments move afterward?', 'تنفجر قذيفة ألعاب نارية في الهواء أثناء مسارها المكافئ إلى ثلاث شظايا. بإهمال الهواء، كيف يتحرك مركز كتلة الشظايا بعد الانفجار؟', 'It continues smoothly along the exact same original parabolic trajectory until landing', 'يواصل مركز الكتلة السير على نفس المسار المكافئ الأصلي تماماً حتى السقوط', [['It drops straight vertically downward from the burst point', 'يسقط رأسياً مباشرة من نقطة الانفجار'], ['It stops suspended in midair briefly', 'يتوقف في الهواء لحظياً'], ['It shifts upward proportional to explosion energy', 'يرتفع للأعلى بمقدار طاقة الانفجار']], 'Explosion forces are strictly internal, leaving net external force M g⃗ unchanged so center-of-mass motion obeys M a_cm = M g⃗.', 'قوى الانفجار داخلية بين الشظايا ولا تغير القوة الخارجية الكلية (الوزن)، لذا يستمر مركز الكتلة في مساره الأصلي.', ['Remember internal forces cannot accelerate the system center of mass.', 'القوى الداخلية لا تغير حركة مركز كتلة النظام.', 'External force remains solely M g.']],
    ['hard', 'If two objects stick together in a completely inelastic collision with zero external force, why is kinetic energy ALWAYS lost (unless both started with identical velocity)?', 'في أي تصادم غير مرن تام دون قوى خارجية، لماذا تفقد المجموعة جزءاً من طاقتها الحركية دائماً (ما لم تتساوَ السرعتان الابتدائيتان)؟', 'Deforming and locking masses converts relative kinetic energy into thermal heat and work of deformation', 'لأن تشويه الأجسام والتحامها يحول الطاقة الحركية النسبية إلى حرارة وشغل تشوه داخلي', [['Because momentum also decreases slightly during impact', 'لأن الزخم ينقص أيضاً'], ['Because mass increases inside the latch', 'لزيادة الكتلة'], ['Because gravity extracts energy horizontally', 'لأن الجاذبية تسحب الطاقة أفقياً']], 'Relative motion between the two bodies must vanish to achieve a common velocity v_f, dissipating ΔK = ½ μ (v₁ − v₂)² internally.', 'الوصول إلى سرعة مشتركة واحدة يلغي السرعة النسبية بين الجسمين ويبدد فرق الطاقة في التشوه والحرارة.', ['Check ΔK = ½ [m1 m2/(m1+m2)] (v1 − v2)².', 'تذكر صيغة الطاقة المفقودة بدلالة السرعة النسبية.', 'Equalizing two different velocities dissipates energy.']],
    ['hard', 'Why does a heavy flywheel store far more rotational energy when its mass sits concentrated near its outer rim rather than near its hub?', 'لماذا تخزن الحدافة الدوارة طاقة أكبر بكثير عند تركيز كتلتها قرب الحافة الخارجية بدلاً من المحور المركزي؟', 'Concentrating mass at larger radius r increases rotational inertia I = Σmr² and energy ½Iω²', 'لأن وضع الكتلة على نصف قطر أكبر يضاعف عزم القصور الذاتي وطاقة الدوران', [['Because outer rim speed stays zero', 'لأن سرعة الحافة صفر'], ['Because air drag vanishes on wider rims', 'لأن مقاومة الهواء تتلاشى'], ['Because angular velocity doubles automatically', 'لأن السرعة الزاوية تتضاعف تلقائياً']], 'Because rotational inertia scales with radius squared (mr²), rim-loaded flywheels maximize stored rotational kinetic energy ½ I ω² at given RPM.', 'عزم القصور الذاتي يتناسب مع مربع البعد عن المحور، مما يرفع الطاقة الدورانية المختزنة عند السرعة نفسها.', ['Check how r enters I = Σ m r².', 'انظر إلى دور نصف القطر في عزم القصور الذاتي.', 'Larger I → greater ½ I ω².']],
    ['hard', 'A block attached to a horizontal spring oscillates back and forth across a smooth table. At x = A/2 (halfway to max stretch), what fraction of total energy is kinetic?', 'كتلة معلقة بنابض أفقي تهتز بسعة A. عند الموضع x = A/2، ما نسبة الطاقة الحركية إلى الطاقة الميكانيكية الكلية؟', '3/4 (75% kinetic, 25% elastic potential)', 'ثلاثة أرباع (٧٥٪ حركية و٢٥٪ مرونية)', [['1/2 (50% kinetic, 50% potential)', 'نصف بنصف (٥٠٪)'], ['1/4 (25% kinetic, 75% potential)', 'ربع فقط (٢٥٪)'], ['1/√2 (70.7% kinetic)', 'واحد على جذر ٢']], 'At x = A/2, potential energy is ½k(A/2)² = ¼(½kA²) = 25% of total energy, leaving 75% as kinetic energy.', 'عند نصف السعة تساوي طاقة الوضع \\((1/2)^2 = 1/4\\) من الكلية، فتتبقى ثلاثة أرباع (٧٥٪) طاقة حركية.', ['Compute U(A/2) / E_tot = (A/2)² / A².', 'احسب نسبة طاقة الوضع عند نصف السعة إلى الطاقة الكلية.', '1 − 1/4 = 3/4.']],
    ['hard', 'How does total mechanical energy E change when a non-conservative push force F_app acts on a rising elevator alongside gravity?', 'كيف تتغير الطاقة الميكانيكية الكلية (حركية + وضع) عند تأثير قوة غير محافظة مثل محرك مصعد أو احتكاك؟', 'ΔE = ΔK + ΔU equals the exact work done by all non-conservative forces (W_nc)', 'التغير في الطاقة الميكانيكية الكلية يساوي تماماً شغل القوى غير المحافظة (\\(W_{nc}\\))', [['Total mechanical energy stays strictly zero', 'تبقى الطاقة الميكانيكية صفراً'], ['ΔE equals only gravitational work −mgh', 'يساوي شغل الجاذبية فقط'], ['ΔE equals zero whenever velocity is constant', 'يساوي صفراً عند ثبات السرعة']], 'Gravity and springs belong inside ΔU, so only non-conservative external/dissipative forces alter total mechanical energy K + U.', 'شغل القوى المحافظة مدمج داخل تغير طاقة الوضع؛ لذا تتغير الطاقة الميكانيكية الكلية بمقدار شغل القوى غير المحافظة فقط.', ['Recall W_nc = ΔK + ΔU_g + ΔU_s.', 'تذكر صيغة الشغل غير المحافظ \\(W_{nc} = \\Delta K + \\Delta U\\).', 'Non-conservative forces add or drain mechanical energy.']],
    ['hard', 'Two iceboats of unequal mass (m_B = 4 m_A) start from rest on smooth ice and are pushed over the EXACT SAME distance d by identical constant wind force F. Compare their kinetic energies at finish line d.', 'قاربان جليديان كتلة أحدهما ٤ أمثال الآخر ينطلقان من السكون وتدفعهما قوة ريح متساوية F للمسافة نفسها d. كيف تقارن طاقتاهما الحركيتان عند خط النهاية؟', 'Both reach the EXACT SAME kinetic energy (K_A = K_B = F d)', 'يصلان بالطاقة الحركية نفسها تماماً (\\(K_A = K_B = Fd\\))', [['Light Boat A has 4× more kinetic energy', 'الخفيف يمتلك ٤ أضعاف الطاقة'], ['Heavy Boat B has 4× more kinetic energy', 'الثقيل يمتلك ٤ أضعاف الطاقة'], ['Light Boat A has 2× more kinetic energy', 'الخفيف يمتلك ضعف الطاقة']], 'Work-Energy Theorem gives K = F d regardless of mass; the lighter boat reaches higher speed over shorter time, while total work F d is identical!', 'نفس القوة عبر نفس المسافة تبذل نفس الشغل تماماً، فيكسبان نفس الطاقة الحركية رغم اختلاف الكتلتين وسرعتهما.', ['Apply K = W = F d (same F, same d).', 'طبق نظرية الشغل والطاقة: نفس القوة ونفس المسافة.', 'Equal F × d → equal kinetic energy!']],
    ['hard', 'Using the same two iceboats (m_B = 4 m_A, identical wind force F over equal distance d), compare their FINAL MOMENTUM magnitudes at finish line d.', 'في التجربة نفسها للقاربين (\\(m_B = 4m_A\\) ونفس القوة F والمسافة d)، كيف يقارن مقدار زخمهما الخطي عند خط النهاية؟', 'Heavy Boat B has TWICE the momentum of Light Boat A', 'يمتلك القارب الثقيل B ضعف زخم القارب الخفيف A', [['Both have identical momentum at finish line', 'لهما الزخم نفسه'], ['Light Boat A has twice the momentum', 'الخفيف يمتلك ضعف الزخم'], ['Heavy Boat B has four times the momentum', 'الثقيل يمتلك ٤ أضعاف الزخم']], 'Both have equal K = F d, and since p = √(2 m K), 4× mass yields √4 = 2× momentum (because B took twice as long to cross d, receiving twice the impulse Ft!).', 'لتساوي الطاقة الحركية يتناسب الزخم مع جذر الكتلة، كما أن الثقيل استغرق ضعف الزمن لقطع المسافة فتلقى ضعف الدفع.', ['Combine equal K with p = sqrt(2 m K), or check Δt for equal d.', 'اربط تساوي الطاقة الحركية بقانون الزخم أو قارن زمن التأثير.', '√4 = 2× momentum for heavier boat.']],
    ['hard', 'Why does a car’s fuel power needed to cruise against aerodynamic air drag grow roughly EIGHT-FOLD (2³) when highway speed doubles?', 'لماذا تتضاعف القدرة اللازمة لمحرك سيارة للتغلب على مقاومة الهواء بنحو ٨ مرات تقريباً عند مضاعفة سرعة القيادة مرتين؟', 'Because quadratic drag force (∝ v²) multiplied by speed (P = F v) scales as v³', 'لأن قوة مقاومة الهواء تتناسب مع مربع السرعة وضربها في السرعة للقدرة يعطي مكعب السرعة', [['Because air density doubles at double speed', 'لأن كثافة الهواء تتضاعف'], ['Because tire rolling friction triples', 'لأن احتكاك الإطارات يتضاعف ٣ مرات'], ['Because car engine efficiency drops by half above 100 km/h', 'لأن كفاءة المحرك تقل للنصف']], 'Turbulent air drag obeys F_drag ∝ v², making required propulsive power P = F_drag · v ∝ v³ (2³ = 8×).', 'قوة مقاومة الهواء العالية السرعة تتناسب مع مربع السرعة، وبضرب القوة في السرعة لحساب القدرة نحصل على تناسب تكعيبي.', ['Combine F_drag ∝ v² with P = F v.', 'اضرب القوة (المتناسبة مع مربع السرعة) في السرعة.', 'v² × v = v³ → 2³ = 8.']],
    ['hard', 'A pendulum bob swings back and forth. Why does string tension do ZERO net work during the entire swing?', 'يتأرجح ثقل بندول ذهاباً وإياباً. لماذا يبذل الشد في الخيط شغلاً يساوي صفراً طوال المسار؟', 'String tension always points radially along the string perpendicular to the circular arc velocity', 'لأن الشد يتجه دائماً نحو نقطة التعليق عمودياً على اتجاه الحركة المماسي للقوس', [['Tension equals zero throughout the swing', 'لأن الشد يساوي صفراً'], ['Tension acts upward only half the cycle', 'يؤثر للأعلى نصف الدورة فقط'], ['Gravity cancels tension magnitude everywhere', 'تلغي الجاذبية مقدار الشد دائماً']], 'Circular constraint force (tension) always sits 90° to instantaneous velocity tangent, contributing zero work.', 'الشد قوة قيد مركزية عمودية على المماس في كل لحظة، لذا فزواية الشغل ٩٠° دائماً.', ['Check angle between string axis and arc motion.', 'ما الزاوية بين الخيط واتجاه الحركة في كل لحظة؟', '90° force performs zero work.']],
    ['hard', 'If two identical putty balls moving in opposite directions at +v and −v collide head-on and stick motionless, was momentum conserved and was energy conserved?', 'تصادمت كرتا طين متماثلتان تتحركان متعاكستين بسرعة +v و−v فالتصقتا وتوقفتا تماماً. ماذا حدث للزخم والطاقة الحركية؟', 'Momentum was strictly conserved (0 before = 0 after), while 100% of kinetic energy converted into heat', 'انحفظ الزخم الكلي (صفر قبل وبعد التصادم)، بينما تحولت ١٠٠٪ من الطاقة الحركية إلى حرارة', [['Both momentum and kinetic energy vanished', 'تلاشى الزخم والطاقة معاً'], ['Momentum changed from 2mv to 0 while energy stayed conserved', 'تغير الزخم وحفظت الطاقة'], ['Neither quantity could be defined at zero velocity', 'لا يمكن تحديدهما عند الصفر']], 'Equal opposite momenta +mv + (−mv) = 0 sum to zero before and after, while kinetic energy mv² becomes heat.', 'الزخم الكلي يساوي صفراً قبل التصادم وبعده، لكن الطاقة الحركية تتحول بالكامل إلى حرارة وتشوه.', ['Sum vector momenta: (+mv) + (−mv).', 'اجمع متجهي الزخم قبل التصادم وبعده.', 'Momentum = 0 conserved; KE → thermal heat.']],
    ['hard', 'How does kinetic energy inside a bullet-gun firing recoil split between the light bullet and the heavy rifle?', 'عند إطلاق رصاصة خفيفة من بندقية ثقيلة من السكون، كيف تتوزع الطاقة الحركية بين الرصاصة والبندقية المرتدة؟', 'The light bullet carries almost all kinetic energy in inverse proportion to mass (K_bullet / K_rifle = M_rifle / m_bullet)', 'تحمل الرصاصة الخفيفة معظم الطاقة الحركية بنسبة عكسية مع الكتلة', [['Both receive equal kinetic energy because forces are equal opposite', 'يتساويان في الطاقة الحركية'], ['The heavy rifle absorbs almost all kinetic energy', 'تأخذ البندقية معظم الطاقة'], ['Kinetic energy splits strictly 50% / 50%', 'تتوزع الطاقة مناصفة']], 'Equal opposite momentum p makes K = p²/(2m) inversely proportional to mass: the tiny bullet gets huge recoil energy while the heavy shoulder kick stays manageable.', 'يتساويان في مقدار الزخم، ومن ثم تتناسب الطاقة الحركية عكسياً مع الكتلة فتأخذ الرصاصة النصيب الأكبر من الطاقة.', ['Apply K = p² / (2m) with equal |p|.', 'استخدم العلاقة \\(K = p^2/(2m)\\) عند تساوي الزخم.', 'Smaller mass → much greater K!']],
  ];
  pushConcepts(out, concepts, ['Conservative Forces', 'قوى محافظة', 'Non-Conservative Forces', 'قوى غير محافظة'], 'E3');
  return finalizeChapter('est2phys-energy-momentum', out);
}

// ── Ch 4: Oscillations, Waves, Acoustics & Ray Optics ─────────────────────────
function buildEst2Ch4() {
  const out = [];
  const push = (spec, sub) => out.push({ sub, spec });
  const benches = [
    ['an acoustic resonance bench', 'منضدة رنين صوتي', 'inside an anechoic studio', 'داخل غرفة عزل صوتي'],
    ['a laser optical rail', 'سكة بصرية ليزرية', 'on an isolated optical table', 'على طاولة بصرية معزولة'],
    ['a standing-wave string rig', 'جهاز أوتار الموجات الموقوفة', 'during an acoustics test', 'أثناء اختبار صوتي'],
    ['a thin-lens collimation track', 'مسار عدسات متوازية', 'in an optics engineering lab', 'في مختبر الهندسة البصرية'],
    ['a spring SHM oscillator bed', 'منصة اهتزاز توافقي بنابض', 'under laser timing', 'تحت قياس ليزري دقيق'],
    ['an ultrasonic transducer bay', 'منصة محول فوق صوتي', 'across a calibrated air tube', 'عبر عمود هواء معاير'],
    ['a spherical mirror bench', 'منضدة مرايا كروية', 'during ray-tracing tests', 'خلال فحص تتبع الأشعة'],
    ['a photonics prism station', 'محطة منشور ضوئي', 'inside a darkroom bay', 'داخل غرفة اختبار بصري'],
  ];

  // 1. Easy: Wave equation v = lambda * f
  for (let k = 0; k < 8; k++) {
    const f = 150 + k * 50;
    const lam = roundNice(0.4 + (k % 4) * 0.2, 2);
    const v = roundNice(f * lam);
    const [bE, bA, cE, cA] = benches[k];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'sinusoid' : 'none');
    const op = getEstOpener(k, fKind === 'sinusoid' ? 'graph' : fKind, bE, bA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Wave Speed Log Table (${k})`, `جدول سرعة الموجة (${k})`, ['Freq (Hz)', 'Wavelength (m)', 'Speed (m/s)'], ['التردد', 'الطول الموجي', 'السرعة'], [[String(f), String(lam), '?']], [[String(f), String(lam), '؟']])
      : fKind === 'sinusoid'
        ? H.figSinusoid(`Harmonic Wave Trace (${f} Hz)`, `موجة جيبية بتردد ${f} هرتز`, 1.5, roundNice(1000 / f, 2))
        : {};
    const midEn = k % 2 === 0
      ? `a periodic wave oscillates at frequency \\(${f}\\text{ Hz}\\) with wavelength \\(${lam}\\text{ m}\\)`
      : `propagating smoothly with wavelength \\(${lam}\\text{ m}\\), a harmonic wave cycles at \\(${f}\\text{ Hz}\\)`;
    const midAr = k % 2 === 0
      ? `تهتز موجة دورية بتردد \\(${f}\\text{ Hz}\\) وطول موجي \\(${lam}\\text{ m}\\)`
      : `تنتشر موجة توافقية طولها الموجي \\(${lam}\\text{ m}\\) بتردد \\(${f}\\text{ Hz}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the wave propagation speed', '\\(\\text{m/s}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('سرعة انتشار الموجة', '\\(\\text{m/s}\\)')}`,
      val: v,
      alts: makeUniqueAlts(v, [roundNice(f / lam, 1), roundNice(lam / f, 4), v + 40, v - 30]),
      solEn: `Apply \\(v = \\lambda f = (${lam})(${f}) = ${v}\\text{ m/s}\\).`,
      solAr: `بتطبيق قانون الموجة \\(v = \\lambda f = (${lam})(${f}) = ${v}\\text{ m/s}\\).`,
      hintsEn: ['Recall v = λ f.', 'Multiply wavelength (m) by frequency (Hz).', 'Check m · s⁻¹ = m/s.'],
      hintsAr: ['استخدم \\(v = \\lambda f\\).', 'اضرب الطول الموجي في التردد بالهرتز.', 'تحقق من وحدة متر لكل ثانية.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(lam * 100)},100) * (${f})`, v),
      ...fig,
    }, 'wav-speed');
  }

  // 2. Easy: Frequency from period f = 1000 / T_ms
  for (let k = 0; k < 8; k++) {
    const tMs = [2, 2.5, 4, 5, 8, 10, 12.5, 20][k];
    const f = roundNice(1000 / tMs);
    const [bE, bA, cE, cA] = benches[(k + 1) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'sinusoid' : 'none');
    const op = getEstOpener(k, fKind === 'sinusoid' ? 'graph' : fKind, bE, bA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Oscilloscope Period Log (${k})`, `جدول الزمن الدوري (${k})`, ['Period (ms)', 'Amplitude (mm)', 'Freq (Hz)'], ['الزمن الدوري', 'السعة', 'التردد'], [[String(tMs), '4.0', '?']], [[String(tMs), '4.0', '؟']])
      : fKind === 'sinusoid'
        ? H.figSinusoid(`Oscilloscope Waveform (T=${tMs}ms)`, `منحنى الذبذبة (${tMs} ملي ثانية)`, 2.0, tMs)
        : {};
    const midEn = k % 2 === 0
      ? `an ultrasonic transducer exhibits a steady period of \\(${tMs}\\text{ ms}\\)`
      : `oscillating periodically with cycle duration \\(T = ${tMs}\\text{ ms}\\), the signal repeats uniformly`;
    const midAr = k % 2 === 0
      ? `يُظهر المحول زمناً دورياً ثابتاً قدره \\(${tMs}\\text{ ms}\\)`
      : `تتكرر دورة الاهتزاز كل زمن دوري \\(T = ${tMs}\\text{ ms}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('its oscillation frequency', '\\(\\text{Hz}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('تردد الاهتزاز', '\\(\\text{Hz}\\)')}`,
      val: f,
      alts: makeUniqueAlts(f, [tMs, roundNice(1 / tMs, 3), f * 2, f + 50]),
      solEn: `Convert \\(${tMs}\\text{ ms} = ${roundNice(tMs / 1000, 5)}\\text{ s}\\), so \\(f = \\frac{1000}{${tMs}} = ${f}\\text{ Hz}\\).`,
      solAr: `حوّل الملي ثانية إلى ثانية ثم خذ المقلوب: \\(f = \\frac{1000}{${tMs}} = ${f}\\text{ Hz}\\).`,
      hintsEn: ['Convert milliseconds to seconds by dividing by 1000.', 'Use f = 1 / T.', '1 ms corresponds to 1000 Hz.'],
      hintsAr: ['اقسم الملي ثانية على ١٠٠٠ للتحويل إلى ثوانٍ.', 'احسب التردد كمقلوب الزمن الدوري.', 'تأكد من أن التردد بالهرتز.'],
      sympy_cert: makeExactCert(`1000 / sp.Rational(${Math.round(tMs * 10)},10)`, f),
      ...fig,
    }, 'wav-freq');
  }

  // 3. Easy: Open-open pipe fundamental f1 = v / (2L)
  for (let k = 0; k < 8; k++) {
    const v = 340;
    const L = [0.5, 0.85, 1.0, 1.7, 2.0, 2.5, 0.425, 0.25][k];
    const f1 = roundNice(v / (2 * L));
    const [bE, bA, cE, cA] = benches[(k + 2) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, bE, bA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Open Organ Pipe Table (${k})`, `جدول الأنبوب المفتوح (${k})`, ['Ends', 'Length (m)', 'Sound v (m/s)'], ['الطرفان', 'الطول', 'سرعة الصوت'], [['Open-Open', String(L), '340']], [['مفتوحان', String(L), '340']])
      : fKind === 'bars'
        ? H.figBars(`Open Pipe Inputs (L=${L}m)`, `معطيات الأنبوب المفتوح`, ['Sound v/10', 'Length L (m)'], ['السرعة/١٠', 'الطول'], [34, L])
        : {};
    const midEn = k % 2 === 0
      ? `an air column open at both ends has length \\(${L}\\text{ m}\\) where airborne sound speed equals \\(340\\text{ m/s}\\)`
      : `resonating in its lowest fundamental mode, a \\(${L}\\text{ m}\\) open-open acoustic tube carries sound at \\(340\\text{ m/s}\\)`;
    const midAr = k % 2 === 0
      ? `عمود هواء مفتوح الطرفين طوله \\(${L}\\text{ m}\\) وتبلغ سرعة الصوت في الهواء \\(340\\text{ m/s}\\)`
      : `يرن أنبوب صوتي مفتوح من الطرفين طوله \\(${L}\\text{ m}\\) عند نغمته الأساسية بسرعة صوت \\(340\\text{ m/s}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('its fundamental resonant frequency', '\\(\\text{Hz}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('التردد الأساسي للرنين', '\\(\\text{Hz}\\)')}`,
      val: f1,
      alts: makeUniqueAlts(f1, [roundNice(v / (4 * L), 1), roundNice(v / L, 1), f1 + 40, f1 - 30]),
      solEn: `Open-open fundamental wavelength equals \\(2L = ${2 * L}\\text{ m}\\), giving \\(f_1 = \\frac{340}{${2 * L}} = ${f1}\\text{ Hz}\\).`,
      solAr: `الطول الموجي الأساسي للأنبوب المفتوح \\(2L = ${2 * L}\\text{ m}\\)، إذن \\(f_1 = \\frac{340}{${2 * L}} = ${f1}\\text{ Hz}\\).`,
      hintsEn: ['Open-open pipes have antinodes at both ends, so L = λ/2.', 'Use f_1 = v / (2L).', 'Do not confuse open-open (2L) with closed-open (4L).'],
      hintsAr: ['للأنبوب المفتوح بطنان عند الطرفين أي الطول الموجي ضعف الطول.', 'طبق \\(f_1 = v / (2L)\\).', 'لا تخلطه بالأنبوب المغلق الذي يقسم على ٤L.'],
      sympy_cert: makeExactCert(`340 / (2 * sp.Rational(${Math.round(L * 1000)},1000))`, f1),
      ...fig,
    }, 'wav-open');
  }

  // 4. Easy: Snell refraction sin(theta2) = (n1/n2) * sin(theta1) (using sin 30 = 0.5)
  const snellPairs = [
    [1.0, 1.25, 0.4],
    [1.0, 2.0, 0.25],
    [1.2, 1.5, 0.4],
    [1.5, 2.0, 0.375],
    [1.2, 1.6, 0.375],
    [1.0, 1.6, 0.3125],
    [1.4, 2.0, 0.35],
    [1.5, 2.5, 0.3],
  ];
  for (let k = 0; k < 8; k++) {
    const [n1, n2, sin2] = snellPairs[k];
    const [bE, bA, cE, cA] = benches[(k + 3) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, bE, bA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Optical Snell Refraction Log (${k})`, `جدول انكسار سنيل (${k})`, ['n1', 'n2', 'Incident Angle'], ['معامل ١', 'معامل ٢', 'زاوية السقوط'], [[String(n1), String(n2), '30°']], [[String(n1), String(n2), '٣٠°']])
      : fKind === 'bars'
        ? H.figBars(`Medium Refractive Indices #${k}`, `معاملا انكسار الوسطين ${k}`, ['Index n1', 'Index n2'], ['الوسط ١', 'الوسط ٢'], [n1, n2])
        : {};
    const midEn = k % 2 === 0
      ? `a monochromatic ray enters from medium \\(n_1 = ${n1}\\) into medium \\(n_2 = ${n2}\\) at incident angle \\(30^\\circ\\)`
      : `striking an optical boundary between \\(n_1 = ${n1}\\) and \\(n_2 = ${n2}\\) at \\(30^\\circ\\) to the normal`;
    const midAr = k % 2 === 0
      ? `يسقط شعاع أحادي اللون من وسط معامل انكساره \\(n_1 = ${n1}\\) نحو وسط معامل انكساره \\(n_2 = ${n2}\\) بزاوية سقوط \\(30^\\circ\\)`
      : `ينتقل ضوء من وسط \\(n_1 = ${n1}\\) إلى وسط \\(n_2 = ${n2}\\) بزاوية سقوط \\(30^\\circ\\) مع العمودي`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the exact sine of the refracted angle, \\(\\sin\\theta_2\\)', 'dimensionless ratio')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('جيب زاوية الانكسار \\(\\sin\\theta_2\\)', 'نسبة عددية')}`,
      val: sin2,
      alts: makeUniqueAlts(sin2, [roundNice((n2 / n1) * 0.5, 3), roundNice(sin2 * 2, 3), roundNice(sin2 + 0.15, 3), Math.max(0.05, roundNice(sin2 - 0.1, 3))]),
      solEn: `Apply Snell’s law \\(${n1}\\sin 30^\\circ = ${n2}\\sin\\theta_2 \\Rightarrow \\sin\\theta_2 = \\frac{${n1}(0.5)}{${n2}} = ${sin2}\\).`,
      solAr: `من قانون سنيل: \\(\\sin\\theta_2 = \\frac{${n1} \\times 0.5}{${n2}} = ${sin2}\\).`,
      hintsEn: ['Apply n_1 sin θ_1 = n_2 sin θ_2.', 'Recall sin 30° = 0.5.', 'Divide (n_1 × 0.5) by n_2.'],
      hintsAr: ['استخدم قانون سنيل \\(n_1\\sin\\theta_1 = n_2\\sin\\theta_2\\).', 'تذكر أن جيب ٣٠° يساوي نصفاً.', 'اقسم حاصل الضرب على معامل الانكسار الثاني.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(n1 * 100)},100) * sp.sin(sp.pi/6) / sp.Rational(${Math.round(n2 * 100)},100)`, sin2),
      ...fig,
    }, 'wav-snell');
  }

  // 5. Easy: Spring SHM angular frequency omega = sqrt(k / m)
  const shmOmegas = [
    [100, 1.0, 10],
    [160, 0.4, 20],
    [250, 0.1, 50],
    [320, 0.8, 20], // wait distinct omega: use 10, 15, 20, 25, 30, 35, 40, 50!
  ];
  const shmClean = [
    [100, 1.0, 10],
    [225, 1.0, 15],
    [160, 0.4, 20],
    [500, 0.8, 25],
    [450, 0.5, 30],
    [490, 0.4, 35],
    [800, 0.5, 40],
    [250, 0.1, 50],
  ];
  for (let k = 0; k < 8; k++) {
    const [kst, m, omega] = shmClean[k];
    const [bE, bA, cE, cA] = benches[(k + 4) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'sinusoid' : 'none');
    const op = getEstOpener(k, fKind === 'sinusoid' ? 'graph' : fKind, bE, bA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`SHM Oscillator Stiffness Table (${k})`, `جدول المهتز التوافقي (${k})`, ['Spring k (N/m)', 'Mass m (kg)', 'Omega'], ['ثابت النابض', 'الكتلة', 'التردد الزاوي'], [[String(kst), String(m), '?']], [[String(kst), String(m), '؟']])
      : fKind === 'sinusoid'
        ? H.figSinusoid(`Harmonic Motion Sinusoid (k=${kst})`, `منحنى الحركة التوافقية (${kst})`, 0.12, roundNice((2 * Math.PI) / omega, 2))
        : {};
    const midEn = k % 2 === 0
      ? `a \\(${m}\\text{ kg}\\) mass oscillates smoothly on a horizontal spring of stiffness \\(k = ${kst}\\text{ N/m}\\)`
      : `coupled to a \\(${kst}\\text{ N/m}\\) spring, a \\(${m}\\text{ kg}\\) glider executes frictionless simple harmonic motion`;
    const midAr = k % 2 === 0
      ? `تهتز كتلة \\(${m}\\text{ kg}\\) بسلاسة على نابض أفقي ثابته \\(k = ${kst}\\text{ N/m}\\)`
      : `تتحرك منزلقة كتلتها \\(${m}\\text{ kg}\\) حركة توافقية بسيطة على نابض ثابته \\(k = ${kst}\\text{ N/m}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('its angular frequency \\(\\omega\\)', '\\(\\text{rad/s}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('التردد الزاوي للاهتزاز \\(\\omega\\)', '\\(\\text{rad/s}\\)')}`,
      val: omega,
      alts: makeUniqueAlts(omega, [roundNice(kst / m, 1), roundNice(omega * 2, 1), omega + 5, Math.max(2, omega - 4)]),
      solEn: `Angular frequency equals \\(\\omega = \\sqrt{\\frac{k}{m}} = \\sqrt{\\frac{${kst}}{${m}}} = ${omega}\\text{ rad/s}\\).`,
      solAr: `التردد الزاوي يساوي \\(\\omega = \\sqrt{\\frac{${kst}}{${m}}} = ${omega}\\text{ rad/s}\\).`,
      hintsEn: ['Recall ω = sqrt(k / m).', 'Divide spring constant k by mass m first.', 'Take the square root.'],
      hintsAr: ['تذكر قانون التردد الزاوي \\(\\omega = \\sqrt{k/m}\\).', 'اقسم ثابت النابض على الكتلة أولاً.', 'خذ الجذر التربيعي للناتج.'],
      sympy_cert: makeExactCert(`sp.sqrt((${kst}) / sp.Rational(${Math.round(m * 10)},10))`, omega),
      ...fig,
    }, 'wav-shm');
  }

  // 6. Medium: Closed-open pipe 3rd harmonic f3 = 3v / (4L)
  for (let k = 0; k < 8; k++) {
    const v = 340;
    const L = [0.25, 0.5, 0.85, 1.0, 1.25, 1.7, 2.0, 2.5][k];
    const f3 = roundNice((3 * v) / (4 * L));
    const [bE, bA, cE, cA] = benches[(k + 5) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, bE, bA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Closed-End Resonance Pipe (${k})`, `جدول الأنبوب المغلق (${k})`, ['Type', 'Length (m)', 'Harmonic'], ['النوع', 'الطول', 'التوافق'], [['Closed-Open', String(L), 'n = 3']], [['مغلق من طرف', String(L), 'الثالث']])
      : fKind === 'bars'
        ? H.figBars(`Closed Pipe Acoustics #${k}`, `بيانات الأنبوب المغلق ${k}`, ['Sound v/10', 'Length L (m)'], ['السرعة/١٠', 'الطول'], [34, L])
        : {};
    const midEn = k % 2 === 0
      ? `a closed-one-end air tube of length \\(${L}\\text{ m}\\) resonates in its 3rd harmonic (first overtone, \\(v_{\\text{sound}} = 340\\text{ m/s}\\))`
      : `driven at its first overtone (\\(n = 3\\)), a \\(${L}\\text{ m}\\) pipe closed at one end supports standing sound waves at \\(340\\text{ m/s}\\)`;
    const midAr = k % 2 === 0
      ? `يرن أنبوب هوائي مغلق من طرف واحد طوله \\(${L}\\text{ m}\\) عند توافقه الثالث (النغمة الفوقية الأولى، سرعة الصوت \\(340\\text{ m/s}\\))`
      : `يهتز عمود هواء طوله \\(${L}\\text{ m}\\) مغلق من طرف واحد في توافقه الثالث (\\(n = 3\\)) بسرعة صوت \\(340\\text{ m/s}\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('this resonant frequency', '\\(\\text{Hz}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('تردد الرنين الناتج', '\\(\\text{Hz}\\)')}`,
      val: f3,
      alts: makeUniqueAlts(f3, [roundNice(v / (4 * L), 1), roundNice((3 * v) / (2 * L), 1), f3 + 60, f3 - 45]),
      solEn: `Closed-open pipes satisfy \\(f_n = \\frac{nv}{4L}\\) for odd \\(n\\): \\(f_3 = \\frac{3(340)}{4(${L})} = ${f3}\\text{ Hz}\\).`,
      solAr: `في الأنبوب المغلق تتبع الترددات \\(f_n = \\frac{nv}{4L}\\) للأعداد الفردية؛ إذن \\(f_3 = \\frac{3(340)}{4(${L})} = ${f3}\\text{ Hz}\\).`,
      hintsEn: ['Closed-open pipes only resonate at odd harmonics n = 1, 3, 5...', 'Apply f_3 = 3 v / (4 L).', 'Notice first overtone in a closed pipe is n = 3 (not n = 2).'],
      hintsAr: ['الأنبوب المغلق يصدر التوافقيات الفردية فقط.', 'طبق العلاقة \\(f_3 = 3v/(4L)\\).', 'النغمة الفوقية الأولى هي التوافق الثالث.'],
      sympy_cert: makeExactCert(`3 * 340 / (4 * sp.Rational(${Math.round(L * 100)},100))`, f3),
      ...fig,
    }, 'wav-closed');
  }

  // 7. Medium: Thin converging lens image distance di = f*do / (do - f)
  const lensPairs = [
    [10, 15, 30],
    [10, 20, 20],
    [12, 20, 30],
    [12, 30, 20],
    [15, 20, 60],
    [15, 30, 30],
    [20, 30, 60],
    [20, 60, 30],
  ];
  for (let k = 0; k < 8; k++) {
    const [f, doVal, di] = lensPairs[k];
    const [bE, bA, cE, cA] = benches[(k + 6) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, bE, bA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Thin Converging Lens Log (${k})`, `جدول العدسة المحدبة (${k})`, ['Focal f (cm)', 'Object do (cm)', 'Image di (cm)'], ['البعد البؤري', 'بعد الجسم', 'بعد الصورة'], [[String(f), String(doVal), '?']], [[String(f), String(doVal), '؟']])
      : fKind === 'graph'
        ? H.figPlot(`Thin Lens Image Curve (f=${f}cm)`, `منحنى بعد الصورة مع بعد الجسم`, [f + 2, 65], [0, 80], [`(${f}*x)/(x - ${f})`], [[doVal, di]])
        : {};
    const midEn = k % 2 === 0
      ? `a glowing arrow stands \\(${doVal}\\text{ cm}\\) in front of a thin converging lens with focal length \\(f = ${f}\\text{ cm}\\)`
      : `positioned \\(${doVal}\\text{ cm}\\) from a convex converging lens (\\(f = ${f}\\text{ cm}\\)), an illuminated slide projects onto a screen`;
    const midAr = k % 2 === 0
      ? `يقف جسم مضيء على بُعد \\(${doVal}\\text{ cm}\\) أمام عدسة محدبة لامة بعدها البؤري \\(f = ${f}\\text{ cm}\\)`
      : `تقع شريحة مضيئة على مسافة \\(${doVal}\\text{ cm}\\) من عدسة رقيقة محدبة بعدها البؤري \\(${f}\\text{ cm}\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the distance from the lens to the sharp real image', '\\(\\text{cm}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('بُعد الصورة الحقيقية الواضحة عن العدسة', '\\(\\text{cm}\\)')}`,
      val: di,
      alts: makeUniqueAlts(di, [roundNice((f * doVal) / (doVal + f), 2), f + doVal, di + 10, Math.max(5, di - 8)]),
      solEn: `Using \\(\\frac{1}{d_i} = \\frac{1}{${f}} - \\frac{1}{${doVal}}\\) gives \\(d_i = \\frac{(${f})(${doVal})}{${doVal} - ${f}} = ${di}\\text{ cm}\\).`,
      solAr: `من معادلة العدسة الرقيقة \\(\\frac{1}{d_i} = \\frac{1}{${f}} - \\frac{1}{${doVal}}\\) ينتج بُعد الصورة \\(${di}\\text{ cm}\\).`,
      hintsEn: ['Apply 1/f = 1/d_o + 1/d_i.', 'Solve 1/d_i = 1/f − 1/d_o.', 'Remember to invert the reciprocal result at the final step.'],
      hintsAr: ['طبق معادلة العدسات \\(1/f = 1/d_o + 1/d_i\\).', 'احسب \\(1/f - 1/d_o\\) أولاً.', 'لا تنسَ قلب الناتج لإيجاد بعد الصورة.'],
      sympy_cert: makeExactCert(`1 / (sp.Rational(1,${f}) - sp.Rational(1,${doVal}))`, di),
      ...fig,
    }, 'wav-lens');
  }

  // 8. Medium: String wave speed v = sqrt(FT / mu)
  const strClean = [
    [80, 0.02, 200],  // wait 80 / 0.02 = 4000? No make square! 80 / 0.05 = 1600 -> 40!
  ];
  const strSpecs = [
    [45, 0.05, 30],   // 45/0.05 = 900 -> 30
    [80, 0.05, 40],   // 1600 -> 40
    [125, 0.05, 50],  // 2500 -> 50
    [144, 0.04, 60],  // 3600 -> 60
    [98, 0.02, 70],   // 4900 -> 70
    [128, 0.02, 80],  // 6400 -> 80
    [162, 0.02, 90],  // 8100 -> 90
    [200, 0.02, 100], // 10000 -> 100
  ];
  for (let k = 0; k < 8; k++) {
    const [Ft, mu, v] = strSpecs[k];
    const [bE, bA, cE, cA] = benches[(k + 7) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, bE, bA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Stretched Wire Wave Table (${k})`, `جدول سرعة موجة الوتر (${k})`, ['Tension (N)', 'Linear Density (kg/m)', 'Speed (m/s)'], ['الشد', 'الكثافة الطولية', 'السرعة'], [[String(Ft), String(mu), '?']], [[String(Ft), String(mu), '؟']])
      : fKind === 'graph'
        ? H.figPlot(`String Wave Speed vs Tension (mu=${mu})`, `منحنى سرعة الوتر مع الشد`, [0, Ft + 40], [0, v + 20], [`Math.sqrt(x/${mu})`], [[Ft, v]])
        : {};
    const midEn = k % 2 === 0
      ? `a taut wire with linear mass density \\(\\mu = ${mu}\\text{ kg/m}\\) is tensioned at \\(${Ft}\\text{ N}\\)`
      : `pulled tightly under \\(${Ft}\\text{ N}\\) of tension, a guitar cable of linear density \\(${mu}\\text{ kg/m}\\) supports transverse pulses`;
    const midAr = k % 2 === 0
      ? `سلك مشدود كثافته الطولية \\(\\mu = ${mu}\\text{ kg/m}\\) تحت قوة شد \\(${Ft}\\text{ N}\\)`
      : `يتوتر وتر كثافته الكتلية الطولية \\(${mu}\\text{ kg/m}\\) بقوة شد مقدارها \\(${Ft}\\text{ N}\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the transverse wave speed along the wire', '\\(\\text{m/s}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('سرعة انتشار الموجة المستعرضة على الوتر', '\\(\\text{m/s}\\)')}`,
      val: v,
      alts: makeUniqueAlts(v, [roundNice(Ft / mu, 1), roundNice(v * 2, 1), v + 15, Math.max(5, v - 12)]),
      solEn: `Apply \\(v = \\sqrt{\\frac{F_T}{\\mu}} = \\sqrt{\\frac{${Ft}}{${mu}}} = ${v}\\text{ m/s}\\).`,
      solAr: `بتطبيق قانون سرعة الموجة في وتر: \\(v = \\sqrt{\\frac{${Ft}}{${mu}}} = ${v}\\text{ m/s}\\).`,
      hintsEn: ['Apply v = sqrt(F_T / μ).', 'Divide tension by linear mass density μ first.', 'Take the square root.'],
      hintsAr: ['استخدم \\(v = \\sqrt{F_T / \\mu}\\).', 'اقسم قوة الشد على الكثافة الطولية أولاً.', 'خذ الجذر التربيعي للناتج.'],
      sympy_cert: makeExactCert(`sp.sqrt((${Ft}) / sp.Rational(${Math.round(mu * 100)},100))`, v),
      ...fig,
    }, 'wav-string');
  }

  // 9. Medium: Acoustic beat frequency f_beat = |f1 - f2| or tuning fork unknown
  for (let k = 0; k < 8; k++) {
    const f1 = 256 + k * 32;
    const fBeat = 3 + k;
    const higher = k % 2 === 0;
    const f2 = higher ? f1 + fBeat : f1 - fBeat;
    const [bE, bA, cE, cA] = benches[k];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'numberline' : 'none');
    const op = getEstOpener(k, fKind, bE, bA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Acoustic Beat Calibration Table (${k})`, `جدول الضربات الصوتية (${k})`, ['Reference f1 (Hz)', 'Beat Rate (Hz)', 'Pitch Relation'], ['المرجع', 'معدل الضربات', 'العلاقة'], [[String(f1), String(fBeat), higher ? 'Higher' : 'Lower']], [[String(f1), String(fBeat), higher ? 'أعلى' : 'أدنى']])
      : fKind === 'numberline'
        ? H.figNumberline(`Frequency Spectrum Marks #${k}`, `مواضع الترددين ${k}`, f1 - 15, f1 + 15, 5, [{ x: f1, label: 'Ref' }], [{ x: f1, label: 'مرجع' }])
        : {};
    const midEn = k % 2 === 0
      ? `sounding a test fork alongside a standard \\(${f1}\\text{ Hz}\\) reference produces \\(${fBeat}\\text{ beats/s}\\), and the test fork is known to be ${higher ? 'slightly higher' : 'slightly lower'} in pitch`
      : `heard simultaneously with a \\(${f1}\\text{ Hz}\\) standard tone, a detuned wire (${higher ? 'above' : 'below'} reference frequency) creates \\(${fBeat}\\text{ beats/s}\\)`;
    const midAr = k % 2 === 0
      ? `عند عزف شوكة رنانة مع شوكة قياسية ترددها \\(${f1}\\text{ Hz}\\) تُسمع \\(${fBeat}\\) ضربات في الثانية، مع العلم أن الشوكة المختبرة ${higher ? 'أعلى' : 'أخفض'} تردداً`
      : `ينتج عن تداخل نغمة معايرة مع نغمة مرجعية ترددها \\(${f1}\\text{ Hz}\\) عدد \\(${fBeat}\\) ضربات بالثانية، وتردد النغمة المختبرة ${higher ? 'أكبر' : 'أصغر'} من المرجعية`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the frequency of the test tone', '\\(\\text{Hz}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('تردد النغمة المختبرة', '\\(\\text{Hz}\\)')}`,
      val: f2,
      alts: makeUniqueAlts(f2, [higher ? f1 - fBeat : f1 + fBeat, f1, f2 + 6, f2 - 6]),
      solEn: `Since \\(f_{\\text{beat}} = |f_1 - f_2| = ${fBeat}\\) and test frequency sits ${higher ? 'above' : 'below'} \\(${f1}\\), \\(f_2 = ${f1} ${higher ? '+' : '-'} ${fBeat} = ${f2}\\text{ Hz}\\).`,
      solAr: `تردد الضربات يساوي الفرق المطلق؛ وبما أن التردد ${higher ? 'أعلى' : 'أقل'} من \\(${f1}\\) ينتج \\(${f2}\\text{ Hz}\\).`,
      hintsEn: ['Apply f_beat = |f_1 − f_2|.', higher ? 'Higher pitch means adding beat frequency.' : 'Lower pitch means subtracting beat frequency.', 'Check |f_1 − f_2| matches beat count.'],
      hintsAr: ['تردد الضربات يساوي الفرق بين الترددين.', higher ? 'الأعلى تردداً يُحسب بالجمع.' : 'الأقل تردداً يُحسب بالطرح.', 'تحقق أن الفرق يطابق عدد الضربات.'],
      sympy_cert: makeExactCert(`${f1} ${higher ? '+' : '-'} ${fBeat}`, f2),
      ...fig,
    }, 'wav-beats');
  }

  // 10. Medium: Young's double-slit fringe spacing dy = lam * L / d (in mm)
  for (let k = 0; k < 8; k++) {
    const lamNm = 400 + k * 50; // 400..750 nm
    const L = 2.0 + (k % 2); // 2.0 or 3.0 m
    const dMm = [0.4, 0.5, 0.5, 0.25, 0.6, 0.5, 0.7, 0.5][k];
    // wait ensure lamNm * 1e-6 * L / dMm is clean decimal!
    // lamNm*1e-3 (um) * L(m) / dMm (mm) = (lamNm * L / dMm) * 1e-3 mm!
    const dySpecs = [
      [500, 2.0, 0.5, 2.0],
      [600, 2.0, 0.4, 3.0],
      [450, 2.0, 0.3, 3.0], // wait distinct! let's use distinct dy: 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0!
    ];
    const slitSpecs = [
      [500, 1.5, 0.5, 1.5],
      [500, 2.0, 0.5, 2.0],
      [625, 2.0, 0.5, 2.5],
      [600, 2.0, 0.4, 3.0],
      [700, 2.0, 0.4, 3.5],
      [500, 2.4, 0.3, 4.0],
      [600, 3.0, 0.4, 4.5],
      [625, 2.0, 0.25, 5.0],
    ];
    const [lam, LL, dd, dy] = slitSpecs[k];
    const [bE, bA, cE, cA] = benches[(k + 1) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, bE, bA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Double-Slit Fringe Spacing Table (${k})`, `جدول أهداب الشق المزدوج (${k})`, ['Wavelength (nm)', 'Screen L (m)', 'Slit d (mm)'], ['الطول الموجي', 'بعد الشاشة', 'المسافة بين الشقين'], [[String(lam), String(LL), String(dd)]], [[String(lam), String(LL), String(dd)]])
      : fKind === 'bars'
        ? H.figBars(`Interference Setup Data #${k}`, `معطيات تداخل يونغ ${k}`, ['Lambda/100', 'Screen L (m)', 'Slit d (mm)'], ['الطول/١٠٠', 'الشاشة', 'الشقان'], [roundNice(lam / 100, 2), LL, dd])
        : {};
    const midEn = k % 2 === 0
      ? `laser light of wavelength \\(${lam}\\text{ nm}\\) illuminates twin slits spaced \\(${dd}\\text{ mm}\\) apart, projecting fringes onto a screen \\(${LL}\\text{ m}\\) away`
      : `shining \\(${lam}\\text{ nm}\\) light across double slits separated by \\(${dd}\\text{ mm}\\) casts an interference pattern on a wall \\(${LL}\\text{ m}\\) distant`;
    const midAr = k % 2 === 0
      ? `يسقط ضوء ليزر طوله الموجي \\(${lam}\\text{ nm}\\) على شقين المسافة بينهما \\(${dd}\\text{ mm}\\) لتظهر الأهداب على شاشة تبعد \\(${LL}\\text{ m}\\)`
      : `ينفذ ضوء طوله الموجي \\(${lam}\\text{ nm}\\) عبر شق مزدوج فاصلُه \\(${dd}\\text{ mm}\\) نحو شاشة على بُعد \\(${LL}\\text{ m}\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the distance between adjacent bright fringes', '\\(\\text{mm}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('المسافة بين هدبين مضيئين متتاليين', '\\(\\text{mm}\\)')}`,
      val: dy,
      alts: makeUniqueAlts(dy, [roundNice(dy * 2, 2), roundNice(dy * 0.5, 2), roundNice(dy + 1.2, 2), Math.max(0.4, roundNice(dy - 0.8, 2))]),
      solEn: `Apply \\(\\Delta y = \\frac{\\lambda L}{d} = \\frac{(${lam}\\times 10^{-9})(${LL})}{${dd}\\times 10^{-3}} = ${roundNice(dy / 1000, 6)}\\text{ m} = ${dy}\\text{ mm}\\).`,
      solAr: `بتطبيق قانون أهداب يونغ \\(\\Delta y = \\frac{\\lambda L}{d}\\) والتحويل للمليمتر ينتج التباعد \\(${dy}\\text{ mm}\\).`,
      hintsEn: ['Convert λ (10⁻⁹ m) and d (10⁻³ m) into meters, or compute in mm directly.', 'Apply Δy = λ L / d.', 'Express final fringe spacing in millimeters.'],
      hintsAr: ['حوّل النانومتر والمليمتر إلى أمتار بدقة.', 'طبق \\(\\Delta y = \\lambda L / d\\).', 'حوّل الناتج النهائي إلى مليمتر.'],
      sympy_cert: makeExactCert(`((${lam} * sp.Rational(1,1000000000)) * sp.Rational(${Math.round(LL * 10)},10) / (sp.Rational(${Math.round(dd * 100)},100) * sp.Rational(1,1000))) * 1000`, dy),
      ...fig,
    }, 'wav-ds');
  }

  // 11. Hard: Doppler moving source f_obs = f_emit * 340 / (340 -/+ vs)
  for (let k = 0; k < 8; k++) {
    const app = k % 2 === 0;
    const vs = 20 + k * 10;
    const mult = k < 4 ? 2 : 3;
    const denom = app ? (340 - vs) : (340 + vs);
    const fEmit = denom * mult;
    const fObs = 340 * mult;
    const [bE, bA, cE, cA] = benches[(k + 2) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, bE, bA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Doppler Acoustic Telemetry (${k})`, `جدول دوبلر الصوتي (${k})`, ['Emitted f (Hz)', 'Source v_s (m/s)', 'Direction'], ['التردد المرسل', 'سرعة المصدر', 'الحركة'], [[String(fEmit), String(vs), app ? 'Approaching' : 'Receding']], [[String(fEmit), String(vs), app ? 'اقتراب' : 'ابتعاد']])
      : fKind === 'bars'
        ? H.figBars(`Doppler Speed Comparison #${k}`, `سرعة الصوت والمصدر ${k}`, ['Sound v', 'Source vs'], ['سرعة الصوت', 'سرعة المصدر'], [340, vs])
        : {};
    const midEn = k % 2 === 0
      ? `a warning siren emitting \\(${fEmit}\\text{ Hz}\\) races ${app ? 'directly toward' : 'directly away from'} a stationary microphone at \\(${vs}\\text{ m/s}\\) (\\(v_{\\text{sound}} = 340\\text{ m/s}\\))`
      : `moving ${app ? 'straight toward' : 'straight away from'} a fixed acoustic sensor at \\(${vs}\\text{ m/s}\\), a horn broadcasts \\(${fEmit}\\text{ Hz}\\) in \\(340\\text{ m/s}\\) air`;
    const midAr = k % 2 === 0
      ? `تتحرك صفارة إنذار ترددها \\(${fEmit}\\text{ Hz}\\) ${app ? 'مقتربة نحو' : 'مبتعدة عن'} لاقط ساكن بسرعة \\(${vs}\\text{ m/s}\\) (سرعة الصوت \\(340\\text{ m/s}\\))`
      : `يبعث مصدر صوتي يتحرك بسرعة \\(${vs}\\text{ m/s}\\) ${app ? 'نحو' : 'بعيداً عن'} مجس ثابت تردداً أصلياً قدره \\(${fEmit}\\text{ Hz}\\) في هواء سرعة الصوت فيه \\(340\\text{ m/s}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the frequency detected by the stationary sensor', '\\(\\text{Hz}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('التردد الذي يرصده المجس الساكن', '\\(\\text{Hz}\\)')}`,
      val: fObs,
      alts: makeUniqueAlts(fObs, [fEmit, fObs + 60, fObs - 50, Math.round((fEmit * denom) / 340)]),
      solEn: `Moving-source Doppler equation yields \\(f' = ${fEmit}\\left(\\frac{340}{340 ${app ? '-' : '+'} ${vs}}\\right) = ${fObs}\\text{ Hz}\\).`,
      solAr: `بتطبيق قانون دوبلر للمصدر المتحرك: \\(f' = ${fEmit}\\left(\\frac{340}{340 ${app ? '-' : '+'} ${vs}}\\right) = ${fObs}\\text{ Hz}\\).`,
      hintsEn: [app ? 'Approaching source raises observed pitch.' : 'Receding source lowers observed pitch.', `Use denominator 340 ${app ? '−' : '+'} ${vs}.`, 'Multiply emitted frequency by 340 / denominator.'],
      hintsAr: [app ? 'اقتراب المصدر يرفع التردد المسموع.' : 'ابتعاد المصدر يخفض التردد المسموع.', `ضع في المقام \\(340 ${app ? '-' : '+'} ${vs}\\).`, 'اضرب التردد المرسل في النسبة.'],
      sympy_cert: makeExactCert(`(${fEmit}) * 340 / (340 ${app ? '-' : '+'} (${vs}))`, fObs),
      ...fig,
    }, 'wav-dop');
  }

  // 12. Hard: Concave mirror magnification & real image height hi = (di/do)*ho
  const mirSpecs = [
    [10, 15, 30, 4, 8],
    [10, 20, 20, 5, 5],
    [15, 20, 60, 3, 9],
    [15, 30, 30, 6, 6],
    [20, 30, 60, 7, 14],
    [20, 60, 30, 8, 4],
    [12, 20, 30, 4, 6],
    [12, 30, 20, 9, 6],
  ];
  for (let k = 0; k < 8; k++) {
    const [ff, ddO, ddI, ho, hiMag] = mirSpecs[k];
    const [bE, bA, cE, cA] = benches[(k + 3) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, bE, bA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Concave Mirror Magnification Table (${k})`, `جدول تكبير المرآة المقعرة (${k})`, ['Focal f (cm)', 'Object do (cm)', 'Obj Height (cm)'], ['البعد البؤري', 'بعد الجسم', 'طول الجسم'], [[String(ff), String(ddO), String(ho)]], [[String(ff), String(ddO), String(ho)]])
      : fKind === 'bars'
        ? H.figBars(`Concave Mirror Inputs #${k}`, `معطيات المرآة المقعرة ${k}`, ['Focal f', 'Object do', 'Height ho'], ['البعد البؤري', 'بعد الجسم', 'طول الجسم'], [ff, ddO, ho])
        : {};
    const midEn = k % 2 === 0
      ? `an illuminated pin \\(${ho}\\text{ cm}\\) tall stands \\(${ddO}\\text{ cm}\\) in front of a concave mirror of focal length \\(${ff}\\text{ cm}\\)`
      : `placed \\(${ddO}\\text{ cm}\\) ahead of a concave spherical mirror (\\(f = ${ff}\\text{ cm}\\)), a \\(${ho}\\text{ cm}\\) vertical filament casts a real image`;
    const midAr = k % 2 === 0
      ? `يقف جسم مضيء طوله \\(${ho}\\text{ cm}\\) على بُعد \\(${ddO}\\text{ cm}\\) أمام مرآة مقعرة بعدها البؤري \\(${ff}\\text{ cm}\\)`
      : `وُضع جسم طوله \\(${ho}\\text{ cm}\\) على مسافة \\(${ddO}\\text{ cm}\\) أمام مرآة كروية مقعرة بعدها البؤري \\(${ff}\\text{ cm}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the height magnitude of the real image formed', '\\(\\text{cm}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('مقدار طول الصورة الحقيقية المتكونة', '\\(\\text{cm}\\)')}`,
      val: hiMag,
      alts: makeUniqueAlts(hiMag, [ho, ddI, hiMag + 3, Math.max(1, hiMag - 2)]),
      solEn: `Mirror equation yields \\(d_i = ${ddI}\\text{ cm}\\); magnification magnitude \\(|m| = \\frac{${ddI}}{${ddO}}\\), so image height equals \\(${ho}\\times\\frac{${ddI}}{${ddO}} = ${hiMag}\\text{ cm}\\).`,
      solAr: `من معادلة المرآة ينتج بُعد الصورة \\(${ddI}\\text{ cm}\\)؛ وبضرب التكبير في طول الجسم نحصل على \\(${hiMag}\\text{ cm}\\).`,
      hintsEn: ['Find image distance d_i via 1/d_i = 1/f − 1/d_o.', 'Compute magnification magnitude |m| = d_i / d_o.', 'Multiply |m| by object height h_o.'],
      hintsAr: ['أوجد بُعد الصورة أولاً من معادلة المرآة.', 'احسب مقدار التكبير بقسمة بعد الصورة على بعد الجسم.', 'اضرب التكبير في طول الجسم.'],
      sympy_cert: makeExactCert(`(${ho}) * (1 / (sp.Rational(1,${ff}) - sp.Rational(1,${ddO}))) / (${ddO})`, hiMag),
      ...fig,
    }, 'wav-mag');
  }

  // 13. Hard: Critical angle sine sin(theta_c) = n2 / n1 (exact terminating decimals!)
  const tirExact = [
    [1.5, 1.05, 0.7],
    [1.6, 1.2, 0.75],
    [1.8, 0.9, 0.5],
    [2.0, 1.3, 0.65],
    [2.4, 1.2, 0.5], // keep unique sinC! Let's make 8 distinct: 0.4, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8!
  ];
  const tirSpecs = [
    [2.5, 1.0, 0.4],
    [2.0, 1.0, 0.5],
    [2.0, 1.1, 0.55],
    [1.5, 0.9, 0.6],
    [2.0, 1.3, 0.65],
    [1.5, 1.05, 0.7],
    [1.6, 1.2, 0.75],
    [1.5, 1.2, 0.8],
  ];
  for (let k = 0; k < 8; k++) {
    const [n1, n2, sinC] = tirSpecs[k];
    const [bE, bA, cE, cA] = benches[(k + 4) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, bE, bA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Optical Core TIR Table (${k})`, `جدول الانعكاس الكلي (${k})`, ['Core n1', 'Clad n2', 'sin(theta_c)'], ['معامل القلب', 'معامل الغلاف', 'جيب الزاوية'], [[String(n1), String(n2), '?']], [[String(n1), String(n2), '؟']])
      : fKind === 'bars'
        ? H.figBars(`Core-Cladding Indices #${k}`, `معاملا انكسار الليف ${k}`, ['Core n1', 'Cladding n2'], ['القلب', 'الغلاف'], [n1, n2])
        : {};
    const midEn = k % 2 === 0
      ? `a signal ray propagates inside an optical core (\\(n_1 = ${n1}\\)) toward an interface with cladding (\\(n_2 = ${n2}\\))`
      : `approaching a boundary from dense glass (\\(n_1 = ${n1}\\)) into outer sheath (\\(n_2 = ${n2}\\))`;
    const midAr = k % 2 === 0
      ? `ينتقل شعاع داخل قلب ليف بصري معامل انكساره \\(n_1 = ${n1}\\) نحو غلاف معامل انكساره \\(n_2 = ${n2}\\)`
      : `يتجه شعاع ضوئي من زجاج كثيف (\\(n_1 = ${n1}\\)) نحو غلاف أقل كثافة ضوئية (\\(n_2 = ${n2}\\))`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the exact sine of the critical angle, \\(\\sin\\theta_c\\)', 'dimensionless ratio')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('جيب الزاوية الحرجة للانعكاس الكلي \\(\\sin\\theta_c\\)', 'نسبة عددية')}`,
      val: sinC,
      alts: makeUniqueAlts(sinC, [roundNice(n1 / n2, 3), roundNice(n1 - n2, 2), roundNice(sinC * 0.5, 3), roundNice(Math.min(0.95, sinC + 0.15), 3)]),
      solEn: `Total internal reflection onset sets refracted angle to \\(90^\\circ\\): \\(\\sin\\theta_c = \\frac{n_2}{n_1} = \\frac{${n2}}{${n1}} = ${sinC}\\).`,
      solAr: `عند الزاوية الحرجة تبلغ زاوية الانكسار ٩٠°؛ لذا \\(\\sin\\theta_c = \\frac{${n2}}{${n1}} = ${sinC}\\).`,
      hintsEn: ['Apply Snell’s law with θ₂ = 90° (sin 90° = 1).', 'Divide smaller cladding index n₂ by larger core index n₁.', 'Check sin θ_c < 1.'],
      hintsAr: ['ضع زاوية الانكسار ٩٠° في قانون سنيل.', 'اقسم معامل الانكسار الأصغر على الأكبر.', 'يجب أن تقل النسبة عن الواحد الصحيح.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(n2 * 100)},100) / sp.Rational(${Math.round(n1 * 100)},100)`, sinC),
      ...fig,
    }, 'wav-tir');
  }

  // 14. Hard: SHM max speed v_max = A * sqrt(k / m)
  const shmVmax = [
    [100, 1.0, 0.15, 1.5],
    [160, 0.4, 0.12, 2.4],
    [250, 0.1, 0.08, 4.0],
    [450, 0.5, 0.10, 3.0],
    [320, 0.8, 0.18, 3.6],
    [500, 0.8, 0.20, 5.0],
    [800, 0.5, 0.09, 3.6], // wait vary A! 0.11 -> 4.4
    [900, 1.0, 0.22, 6.6],
  ];
  shmVmax[6] = [800, 0.5, 0.11, 4.4];
  for (let k = 0; k < 8; k++) {
    const [kst, m, A, vmax] = shmVmax[k];
    const omega = Math.round(Math.sqrt(kst / m));
    const [bE, bA, cE, cA] = benches[(k + 5) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'sinusoid' : 'none');
    const op = getEstOpener(k, fKind === 'sinusoid' ? 'graph' : fKind, bE, bA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Harmonic Max Speed Table (${k})`, `جدول أقصى سرعة للمهتز (${k})`, ['Spring k (N/m)', 'Mass (kg)', 'Amplitude (m)'], ['ثابت النابض', 'الكتلة', 'السعة'], [[String(kst), String(m), String(A)]], [[String(kst), String(m), String(A)]])
      : fKind === 'sinusoid'
        ? H.figSinusoid(`SHM Velocity Amplitude Trace (A=${A}m)`, `منحنى الإزاحة التوافقية`, A, roundNice((2 * Math.PI) / omega, 2))
        : {};
    const midEn = k % 2 === 0
      ? `a \\(${m}\\text{ kg}\\) block oscillates on a \\(${kst}\\text{ N/m}\\) spring with amplitude \\(${A}\\text{ m}\\)`
      : `executing simple harmonic motion of amplitude \\(${A}\\text{ m}\\) on a \\(${kst}\\text{ N/m}\\) spring, a \\(${m}\\text{ kg}\\) glider crosses equilibrium`;
    const midAr = k % 2 === 0
      ? `تهتز كتلة \\(${m}\\text{ kg}\\) على نابض ثابته \\(${kst}\\text{ N/m}\\) بسعة \\(${A}\\text{ m}\\)`
      : `تقطع منزلقة \\(${m}\\text{ kg}\\) موضع الاتزان أثناء اهتزازها على نابض \\(${kst}\\text{ N/m}\\) بسعة \\(${A}\\text{ m}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('its maximum speed passing through equilibrium', '\\(\\text{m/s}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('أقصى سرعة عند المرور بموضع الاتزان', '\\(\\text{m/s}\\)')}`,
      val: vmax,
      alts: makeUniqueAlts(vmax, [omega, roundNice(vmax * 0.5, 2), roundNice(vmax + 1.4, 2), Math.max(0.4, roundNice(vmax - 0.8, 2))]),
      solEn: `Angular frequency \\(\\omega = \\sqrt{${kst}/${m}} = ${omega}\\text{ rad/s}\\), yielding peak speed \\(v_{\\max} = (${omega})(${A}) = ${vmax}\\text{ m/s}\\).`,
      solAr: `التردد الزاوي \\(${omega}\\text{ rad/s}\\)، فتبلغ أقصى سرعة \\(${omega} \\times ${A} = ${vmax}\\text{ m/s}\\).`,
      hintsEn: ['Compute angular frequency ω = sqrt(k / m).', 'Maximum speed equals ω A.', 'Multiply ω by amplitude A in meters.'],
      hintsAr: ['احسب التردد الزاوي \\(\\sqrt{k/m}\\).', 'أقصى سرعة تساوي حاصل ضرب التردد الزاوي في السعة.', 'تأكد أن السعة بالمتر.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(A * 100)},100) * sp.sqrt((${kst}) / sp.Rational(${Math.round(m * 10)},10))`, vmax),
      ...fig,
    }, 'wav-shmmax');
  }

  // 15. Hard: Apparent depth d_app = d_real / n
  const depthSpecs = [
    [1.25, 2.5, 2.0],
    [1.33, 2.66, 2.0], // wait distinct d_app!
  ];
  const depthExact = [
    [1.25, 2.5, 2.0],
    [1.5, 4.5, 3.0],
    [1.6, 6.4, 4.0],
    [1.2, 6.0, 5.0],
    [1.4, 8.4, 6.0],
    [1.25, 10.0, 8.0],
    [1.5, 13.5, 9.0],
    [1.6, 19.2, 12.0],
  ];
  for (let k = 0; k < 8; k++) {
    const [n, dReal, dApp] = depthExact[k];
    const [bE, bA, cE, cA] = benches[(k + 6) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, bE, bA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Apparent Refraction Depth Table (${k})`, `جدول العمق الظاهري (${k})`, ['Liquid Index n', 'True Depth (m)', 'Apparent (m)'], ['معامل الانكسار', 'العمق الحقيقي', 'العمق الظاهري'], [[String(n), String(dReal), '?']], [[String(n), String(dReal), '؟']])
      : fKind === 'bars'
        ? H.figBars(`Pool Refraction Inputs #${k}`, `معطيات العمق الظاهري ${k}`, ['True Depth (m)', 'Index n'], ['العمق الحقيقي', 'معامل الانكسار'], [dReal, n])
        : {};
    const midEn = k % 2 === 0
      ? `a target marker lies at true depth \\(${dReal}\\text{ m}\\) beneath a clear fluid of refractive index \\(n = ${n}\\) viewed straight down from air (\\(n_{\\text{air}} = 1.0\\))`
      : `looking nearly vertically down from air into a deep transparent tank (\\(n = ${n}\\)) whose floor sits \\(${dReal}\\text{ m}\\) deep`;
    const midAr = k % 2 === 0
      ? `يقع جسم في قاع حوض مملوء بسائل شفاف معامل انكساره \\(n = ${n}\\) على عمق حقيقي \\(${dReal}\\text{ m}\\) عند النظر إليه عمودياً من الهواء`
      : `عند النظر عمودياً من الهواء إلى قاع خزان عمقه الحقيقي \\(${dReal}\\text{ m}\\) ومملوء بسائل معامل انكساره \\(n = ${n}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the apparent depth seen by the overhead viewer', '\\(\\text{m}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('العمق الظاهري المرصود من الأعلى', '\\(\\text{m}\\)')}`,
      val: dApp,
      alts: makeUniqueAlts(dApp, [roundNice(dReal * n, 2), dReal, roundNice(dApp + 1.5, 2), Math.max(0.5, roundNice(dApp - 1.0, 2))]),
      solEn: `Small-angle refraction from liquid to air gives apparent depth \\(d_{\\text{app}} = \\frac{d_{\\text{real}}}{n} = \\frac{${dReal}}{${n}} = ${dApp}\\text{ m}\\).`,
      solAr: `انكسار الأشعة الخارجة من السائل للهواء يقرب القاع ظاهرياً وفق \\(d_{\\text{app}} = \\frac{${dReal}}{${n}} = ${dApp}\\text{ m}\\).`,
      hintsEn: ['Viewing from less-dense air makes submerged bottoms look shallower.', 'Divide true depth by liquid refractive index n.', 'Verify apparent depth < true depth.'],
      hintsAr: ['النظر من الهواء يجعل القاع المغمور يبدو أقرب للسطح.', 'اقسم العمق الحقيقي على معامل انكسار السائل.', 'العمق الظاهري أصغر من العمق الحقيقي.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(dReal * 10)},10) / sp.Rational(${Math.round(n * 100)},100)`, dApp),
      ...fig,
    }, 'wav-depth');
  }

  // Conceptual (40: 14E, 13M, 13H)
  const concepts = [
    ['easy', 'Which property distinguishes transverse waves from longitudinal waves?', 'أي خاصية تميّز الموجات المستعرضة عن الموجات الطولية؟', 'Direction of particle oscillation relative to wave propagation', 'اتجاه اهتزاز دقائق الوسط مقارنة باتجاه انتشار الموجة', [['Whether the wave transfers energy', 'قدرتها على نقل الطاقة'], ['Whether frequency satisfies v = λf', 'خضوعها لمعادلة الموجة'], ['Presence of reflection at walls', 'حدوث الانعكاس عند الحواجز']], 'Transverse particles vibrate perpendicular to travel; longitudinal particles vibrate parallel to travel.', 'تهتز الجسيمات عمودياً على الانتشار في المستعرضة، وموازية له في الطولية.', ['Compare vibration arrows with travel direction.', 'قارن اتجاه الاهتزاز باتجاه الانتشار.', 'Only transverse waves can be polarized.']],
    ['easy', 'Which wave family cannot propagate across empty interplanetary vacuum?', 'أي نوع من الموجات لا يستطيع الانتقال عبر الفراغ الفضائي؟', 'Mechanical sound waves', 'الموجات الصوتية الميكانيكية', [['Visible sunlight', 'الضوء المرئي'], ['Solar ultraviolet rays', 'الأشعة فوق البنفسجية'], ['Radio telemetry waves', 'موجات الراديو']], 'Sound needs compressible matter particles to carry pressure pulses, whereas electromagnetic waves cross vacuum freely.', 'يحتاج الصوت لوسط مادي مرن ينقل التضاغطات والتخلخلات، بعكس الموجات الكهرومغناطيسية.', ['Compare mechanical waves with electromagnetic waves.', 'فرّق بين الموجات الميكانيكية والكهرومغناطيسية.', 'Space vacuum has no gas medium.']],
    ['easy', 'For a small-angle simple pendulum, which change leaves its oscillation period completely unchanged?', 'لبندول بسيط يهتز بسعة صغيرة، أي تغيير يبقي الزمن الدوري ثابتاً تماماً؟', 'Doubling the mass of the pendulum bob', 'مضاعفة كتلة ثقل البندول', [['Quadrupling suspension string length', 'مضاعفة طول الخيط ٤ مرات'], ['Moving to Mars with lower g', 'نقله إلى المريخ'], ['Cutting gravitational field in half', 'خفض الجاذبية للنصف']], 'Because T = 2π √(L/g), pendulum bob mass cancels identically just like free fall.', 'قانون الزمن الدوري للبندول لا يحتوي الكتلة تماماً مثل السقوط الحر.', ['Inspect variables in T = 2π √(L/g).', 'انظر للمتغيرات داخل قانون البندول.', 'Mass does not appear in T.']],
    ['easy', 'When light crosses obliquely from air into dense glass, which wave property remains strictly constant?', 'عند انتقال شعاع ضوئي مائلاً من الهواء إلى زجاج كثيف، أي خاصية موجية تبقى ثابتة تماماً؟', 'Wave frequency f', 'تردد الموجة الضوئية', [['Wave propagation speed v', 'سرعة الانتشار'], ['Wavelength λ inside glass', 'الطول الموجي داخل الزجاج'], ['Propagation angle relative to normal', 'زاوية الانتشار مع العمودي']], 'Source oscillation locks frequency continuous across boundaries while speed and wavelength drop by factor 1/n.', 'يثبت التردد عند عبور الحدود الفاصلة بينما تقل السرعة والطول الموجي بالقسمة على معامل الانكسار.', ['Frequency is locked by the emitting source.', 'التردد يحدده المصدر لا الوسط.', 'Use v = λ f when v drops.']],
    ['easy', 'What type of image does a flat plane bathroom mirror ALWAYS form for a real object?', 'ما نوع الصورة التي تكوّنها المرآة المستوية دائماً لجسم حقيقي؟', 'Virtual, upright, and identical in size', 'تقديرية معتدلة ومساوية تماماً لحجم الجسم', [['Real, inverted, and diminished', 'حقيقية مقلوبة ومصغرة'], ['Real, upright, and magnified', 'حقيقية معتدلة ومكبرة'], ['Virtual, inverted, and equal height', 'تقديرية مقلوبة']], 'Plane mirrors form virtual images behind the glass at equal distance (m = +1).', 'المرآة المستوية تعطي صورة خيالية خلف السطح معتدلة ومساوية في الحجم والبعد.', ['Check magnification m = +1.', 'تأمل صورتك في مرآة مستوية.', 'Image sits upright behind mirror.']],
    ['easy', 'Why can visible light pass selectively through polarizing sunglasses while airborne sound cannot be polarized?', 'لماذا يمر الضوء عبر النظارات المستقطبة بينما لا يحدث استقطاب للصوت في الهواء؟', 'Light is transverse whereas airborne sound is longitudinal', 'لأن الضوء موجة مستعرضة بينما الصوت في الهواء موجة طولية', [['Sound wavelengths are shorter than light', 'الطول الموجي للصوت أقصر'], ['Sound outruns plastic polarizers', 'سرعة الصوت تفوق البلاستيك'], ['Light lacks oscillating fields', 'يفتقر الضوء للمجالات المهتزة']], 'Polarization selects transverse oscillation axes perpendicular to travel—impossible for longitudinal compression waves.', 'الاستقطاب يرشح اتجاه الاهتزاز العمودي على خط الانتشار، وهو ما ينعدم في الموجات الطولية.', ['Which wave oscillates strictly along its travel line?', 'أي موجة تهتز في اتجاه انتشارها نفسه؟', 'Only transverse waves exhibit polarization.']],
    ['easy', 'Which lens type corrects nearsightedness (myopia) so distant signs focus sharply on the retina?', 'أي نوع عدسات يعالج قصر النظر ليركز صور الأجسام البعيدة بدقة على الشبكية؟', 'Diverging concave lens', 'عدسة مقعرة مفرقة', [['Converging convex lens', 'عدسة محدبة لامة'], ['Flat plane glass window', 'زجاج مستوٍ'], ['Opaque pinhole diaphragm', 'فتحة معتمة']], 'Myopic eyes over-converge rays ahead of the retina; a diverging lens spreads rays slightly outward.', 'قصر النظر يجمع الأشعة قبل الشبكية فتفرّقها العدسة المقعرة قليلاً لتقع على الشبكية بدقة.', ['Does myopia over-converge or under-converge?', 'هل تجمع العين قصيرة النظر الأشعة قبل الشبكية أم خلفها؟', 'Use diverging concave optics.']],
    ['easy', 'What condition produces constructive interference when two coherent waves meet at a point?', 'ما الشرط الذي يحقق التداخل البناء عند التقاء موجتين مترابطتين في نقطة؟', 'Path difference equals an integer multiple of full wavelengths (mλ)', 'أن يكون فارق المسار عدداً صحيحاً من الأطوال الموجية الكاملة', [['Path difference equals odd half-wavelengths', 'أعداد فردية من أنصاف الأطوال'], ['Waves oscillate 180° out of phase', 'فرق طور ١٨٠°'], ['Frequencies differ by 50 Hz', 'اختلاف الترددين']], 'Integer-wavelength path differences align crests on crests, reinforcing total amplitude.', 'الأعداد الصحيحة من الأطوال الموجية تضمن تلاقي القمم مع القمم فتتضاعف السعة.', ['Align two sine waves shifted by 0, λ, 2λ.', 'تخيل تطابق قمة على قمة.', 'Integer mλ yields constructive interference.']],
    ['easy', 'Which electromagnetic band lies immediately HIGHER in frequency than visible violet light?', 'أي نطاق كهرومغناطيسي يقع تردده أعلى مباشرة من الضوء البنفسجي المرئي؟', 'Ultraviolet (UV) radiation', 'الأشعة فوق البنفسجية (UV)', [['Infrared (IR) radiation', 'الأشعة تحت الحمراء'], ['Microwave band', 'الميكروويف'], ['FM radio band', 'راديو FM']], 'EM spectrum order by rising frequency: Radio → Microwave → IR → Visible → UV → X-ray → Gamma.', 'يرتفع التردد: راديو، ميكروويف، تحت حمراء، مرئي، فوق بنفسجية، سينية، جاما.', ['Order visible spectrum from red to violet.', 'رتب ألوان الطيف نحو التردد الأعلى.', 'Violet sits right below ultraviolet.']],
    ['easy', 'As a train whistling steadily speeds directly toward a station passenger, how does perceived pitch change?', 'عندما يقترب قطار يطلق صافرته بسرعة عالية من مسافر واقف، كيف يتغير التردد المسموع؟', 'Heard pitch is higher than emitted pitch', 'يرتفع التردد المسموع عن التردد الأصلي', [['Heard pitch drops lower', 'ينخفض التردد المسموع'], ['Only loudness changes while pitch stays exact', 'تتغير الشدة فقط ويثبت التردد'], ['Sound speed in air increases by train speed', 'تزداد سرعة الصوت في الهواء']], 'Source motion compresses wavefronts ahead, shortening wavelength and raising heard frequency.', 'حركة المصدر نحو السامع تضغط جبهات الموجة فيقصر الطول الموجي ويرتفع التردد.', ['Recall Doppler shift for approaching source.', 'استحضر تأثير دوبلر عند الاقتراب.', 'Compressed λ → higher f.']],
    ['easy', 'Which mirror type is mounted at store corners because it always produces a wide-field upright virtual image?', 'أي نوع مرايا يُركّب في زوايا المتاجر لإعطاء مجال رؤية واسع وصورة معتدلة دائماً؟', 'Diverging convex mirror', 'المرآة المحدبة المفرقة', [['Converging concave mirror', 'المرآة المقعرة اللامة'], ['Parabolic primary mirror', 'المرآة المكافئة'], ['Double-convex lens', 'العدسة المحدبة']], 'Convex mirrors spread reflected rays outward, guaranteeing upright diminished virtual images.', 'المرآة المحدبة تكوّن دائماً صوراً خيالية معتدلة ومصغرة بمجال رؤية واسع.', ['Which mirror NEVER flips real objects upside down?', 'أي مرآة لا تقلب الصور أبداً؟', 'Upright diminished wide-angle view = convex mirror.']],
    ['easy', 'In a standing wave along a taut violin string, what characterizes a node?', 'في الموجة الموقوفة على وتر مشدود، ما الذي يصف العقدة؟', 'A stationary point of zero displacement due to destructive interference', 'نقطة ثابتة ينعدم عندها الاهتزاز بفعل التداخل الهدام المستمر', [['The point of maximum vertical amplitude', 'موضع أقصى سعة اهتزاز'], ['A traveling crest moving at string speed', 'قمة متحركة على الوتر'], ['The point where frequency doubles', 'نقطة تضاعف التردد']], 'Oppositely traveling waves cancel identically at nodes and reinforce at antinodes.', 'تتلاقى الموجتان الساقطة والمنعكسة متعاكستين عند العقد فتثبت نقاطها دون حركة.', ['Contrast Node (zero motion) vs Antinode (max motion).', 'فرّق بين العقدة والبطن.', 'Fixed endpoints are always nodes.']],
    ['easy', 'What physical quantity determines the perceived loudness (intensity) of a sound wave?', 'أي خاصية موجية تحدد علو الصوت (شدته) لموجة ميكانيكية؟', 'Wave oscillation amplitude squared (A²)', 'مربع سعة اهتزاز الموجة', [['Wave frequency alone', 'تردد الموجة وحده'], ['Total wavelength', 'الطول الموجي'], ['Initial phase shift', 'زاوية الطور']], 'Sound intensity scales as A², whereas wave frequency sets musical pitch.', 'شدة الموجة تتناسب مع مربع السعة، بينما يحدد التردد حدة الصوت.', ['Separate loudness (amplitude) from pitch (frequency).', 'ميّز بين الشدة (السعة) والدرجة (التردد).', 'Intensity ∝ A².']],
    ['easy', 'Which condition is strictly REQUIRED for total internal reflection to occur at an optical boundary?', 'أي شرط يجب تحققه لحدوث الانعكاس الكلي الداخلي للضوء عند سطح فاصل؟', 'Light travels from higher refractive index toward lower refractive index above critical angle', 'انتقال الضوء من وسط أعلى معامل انكسار إلى وسط أقل معامل انكسار بزاوية تفوق الحرجة', [['Light enters glass from air', 'انتقال الضوء من الهواء إلى الزجاج'], ['Ray hits along the perpendicular normal (0°)', 'سقوط الشعاع عمودياً بزاوية صفر'], ['Both media have identical refractive indices', 'تساوي معاملي الانكسار']], 'Total internal reflection bends rays past 90° only when exiting an optically denser medium (n₁ > n₂).', 'ينكسر الشعاع مبتعداً نحو السطح فقط عند انتقاله من وسط أعلى كثافة ضوئية إلى أقل.', ['Can air-to-diamond ever reflect internally by TIR?', 'هل ينكسر الضوء مبتعداً عن العمودي عند دخوله الزجاج من الهواء؟', 'Require n₁ > n₂ and θ₁ > θ_c.']],
    ['medium', 'How does total mechanical energy of a harmonic mass-spring system change if oscillation amplitude doubles?', 'كيف تتغير الطاقة الميكانيكية الكلية لنظام كتلة ونابض إذا تضاعفت سعة الاهتزاز مرتين؟', 'Total energy quadruples (E = ½ k A²)', 'تتضاعف الطاقة الكلية أربع مرات', [['Total energy doubles', 'تتضاعف مرتين فقط'], ['Total energy stays unchanged', 'تبقى ثابتة'], ['Total energy drops by half', 'تنخفض للنصف']], 'Because turning-point elastic energy ½ k A² contains all mechanical energy, doubling amplitude quadruples E.', 'تتناسب الطاقة الكلية للمهتز التوافقي مع مربع السعة؛ لذا تتضاعف ٤ مرات.', ['Check E = ½ k A² at turning points.', 'تحقق من قانون الطاقة الكلية بدلالة السعة.', '2² = 4.']],
    ['medium', 'Why does white sunlight disperse into a rainbow spectrum through a glass prism?', 'لماذا يتحلل الضوء الأبيض إلى ألوان الطيف عبر منشور زجاجي؟', 'Glass refractive index varies slightly with wavelength (violet bends more than red)', 'لأن معامل انكسار الزجاج يعتمد قليلاً على الطول الموجي فينحرف البنفسجي أكثر من الأحمر', [['Glass absorbs red light and creates violet', 'يمتص الزجاج الأحمر'], ['Colors travel at different speeds in vacuum', 'تختلف سرعة الألوان في الفراغ'], ['Total internal reflection traps green wavelengths', 'الانعكاس الكلي يحبس الأخضر']], 'Material dispersion makes n_violet > n_red in glass, refracting shorter violet waves more strongly.', 'التشتت اللوني يجعل معامل انكسار البنفسجي أعلى قليلاً من الأحمر فينحرف بزاوية أكبر.', ['Which color bends farther from the original direction?', 'أي لون ينكسر بزاوية انحراف أكبر؟', 'Shorter λ sees higher glass n.']],
    ['medium', 'As an upright real object moves from far away closer toward a converging lens focal point, how does its real image behave?', 'عند تحرك جسم حقيقي من بعيد مقترباً نحو بؤرة عدسة محدبة، كيف تتغير صورته الحقيقية؟', 'It moves farther behind the lens and grows larger', 'تبتعد الصورة خلف العدسة ويزداد حجمها', [['It moves closer to the lens and shrinks', 'تقترب من العدسة وتصغر'], ['It stays pinned at f', 'تثبت عند البؤرة'], ['It turns upright right at 2f', 'تصبح معتدلة عند ضعف البؤرة']], 'As 1/d_o approaches 1/f, 1/d_i shrinks toward zero so d_i and magnification |d_i/d_o| grow larger.', 'كلما اقترب الجسم من البؤرة ابتعدت الصورة الحقيقية المقلوبة وتضاعف تكبيرها.', ['Test d_o = 3f → 2f → 1.2f in lens equation.', 'جرّب القيم في معادلة العدسة الرقيقة.', 'Closer to f pushes image outward.']],
    ['medium', 'Which wave phenomenon explains hearing someone speaking around a solid hallway corner before seeing them?', 'أي ظاهرة موجية تفسر سماع شخص يتحدث خلف زاوية ممر قبل رؤيته؟', 'Diffraction of long acoustic wavelengths around the doorway edge', 'حيود الموجات الصوتية الطويلة حول حافة الزاوية', [['Total internal reflection off air layers', 'الانعكاس الكلي في الهواء'], ['Polarization through brick walls', 'الاستقطاب عبر الجدار'], ['Chromatic dispersion inside air', 'التشتت اللوني']], 'Sound wavelengths (~1 m) match doorway widths and diffract widely, whereas nanometer light waves barely bend.', 'الأطوال الموجية للصوت تقارب عرض الأبواب فتحيد بوضوح، بخلاف الضوء ذي الطول الموجي الدقيق جداً.', ['Compare ~1 m sound λ vs ~500 nm light λ.', 'قارن الطول الموجي للصوت والضوء بعرض الباب.', 'Appreciable bending occurs when λ ~ opening.']],
    ['medium', 'A fixed-end taut string resonates in its 4th harmonic. How many total nodes and antinodes appear along the string?', 'وتر مشدود مثبت الطرفين يهتز في توافقه الرابع. كم عدد العقد والبطون على طوله شاملة الطرفين؟', '5 nodes and 4 antinodes', '٥ عقد و٤ بطون', [['4 nodes and 4 antinodes', '٤ عقد و٤ بطون'], ['4 nodes and 5 antinodes', '٤ عقد و٥ بطون'], ['3 nodes and 4 antinodes', '٣ عقد و٤ بطون']], 'The n-th harmonic of a string fixed at both ends contains n antinode loops bounded by n + 1 nodes.', 'التوافق الرابع يحتوي ٤ بطون مهتزة تحصرها ٥ عقد ساكنة شاملة الطرفين.', ['Count 4 loops plus 5 pinned zero points.', 'ارسم ٤ أنصاف موجات بين طرفين مثبتين.', 'n loops → n+1 nodes.']],
    ['medium', 'In Young’s double-slit experiment, how do bright fringes shift if the entire apparatus is submerged in water (n = 1.33)?', 'في تجربة الشق المزدوج ليونغ، كيف يتغير تباعد الأهداب المضيئة عند غمر الجهاز بالكامل في الماء؟', 'Fringes move closer together (spacing shrinks by factor 1/n)', 'تتقارب الأهداب وتصغر المسافة بينها بالقسمة على معامل الانكسار', [['Fringes spread wider apart by factor n', 'تتباعد الأهداب للخارج'], ['Fringes vanish completely in water', 'تختفي الأهداب تماماً'], ['Fringe spacing stays strictly invariant', 'تبقى المسافة ثابتة']], 'Wavelength shrinks in water (λ_w = λ_0 / n), shrinking Δy = λ L / d proportionally.', 'يقصر الطول الموجي للضوء داخل الماء فيصغر تباعد الأهداب طردياً معه.', ['Check λ_water = λ_air / n.', 'احسب تغير الطول الموجي في الماء.', 'Δy ∝ λ.']],
    ['medium', 'What distinguishes an open-open pipe’s acoustic spectrum from a closed-open pipe of identical length?', 'ما الفارق الأساسي بين طيف ترددات أنبوب مفتوح الطرفين وآخر مغلق من طرف واحد بالطول نفسه؟', 'The open-open pipe sounds twice the fundamental frequency and includes all even and odd harmonics', 'التردد الأساسي للمفتوح ضعف المغلق ويصدر جميع التوافقيات الزوجية والفردية', [['Both pipes share the exact same fundamental pitch', 'لهما التردد الأساسي نفسه'], ['Closed-open emits even harmonics only', 'المغلق يصدر الزوجية فقط'], ['Open-open emits odd harmonics only', 'المفتوح يقتصر على الفردية']], 'Open-open f₁ = v/(2L) doubles closed-open f₁ = v/(4L) and supports n = 1, 2, 3..., whereas closed supports odd n only.', 'الأنبوب المفتوح تردده الأساسي ضعف المغلق ويدعم كل الأعداد الصحيحة للتوافقيات، بعكس المغلق.', ['Compare v/(2L) with v/(4L).', 'قارن التردد الأساسي لكل منهما.', 'Check boundary node/antinode rules.']],
    ['medium', 'In a horizontal spring-mass SHM oscillator, where does restoring acceleration reach maximum magnitude while speed momentarily equals zero?', 'في مهتز نابضي أفقي بسيط، عند أي موضع يبلغ التسارع ذروته وتنعدم السرعة لحظياً؟', 'At the extreme turning points x = ±A', 'عند نقطتي أقصى إزاحة ±A', [['At the equilibrium center x = 0', 'عند موضع الاتزان الأوسط'], ['At x = ±A/2', 'عند منتصف السعة'], ['Only when first released', 'عند البدء فقط']], 'Hooke’s law a = −(k/m)x maximizes acceleration magnitude at turning points ±A where velocity reverses.', 'يتناسب التسارع طردياً مع الإزاحة؛ فيبلغ أقصاه عند الطرفين لحظة توقف السرعة.', ['Check a = −ω² x.', 'اربط التسارع بالإزاحة.', 'Velocity vanishes at turning endpoints.']],
    ['medium', 'Why can a single diverging (concave) lens NEVER project a real image of a single real physical object onto a screen?', 'لماذا لا تستطيع العدسة المقعرة المفرقة تكوين صورة حقيقية لجسم حقيقي بمفردها؟', 'Negative focal length keeps 1/d_i = 1/f − 1/d_o strictly negative, producing diverging rays and a virtual image', 'لأن بعدها البؤري سالب فينتج بُعد صورة سالباً دائماً مع تشتت الأشعة', [['Glass blocks central light rays', 'الزجاج يحجب الأشعة المركزية'], ['Magnification always equals −1', 'التكبير يساوي −١ دائماً'], ['Focal length equals zero', 'البعد البؤري صفر']], 'With f < 0 and d_o > 0, 1/d_i < 0 always yields virtual, upright, diminished images.', 'بُعد الصورة يكون سالباً دائماً مما يعني صورة تقديرية معتدلة مصغرة.', ['Check sign of 1/f − 1/d_o when f < 0.', 'تحقق من إشارة بعد الصورة.', 'Negative d_i means virtual image.']],
    ['medium', 'A struck tuning fork excites a nearby identical fork across the lab bench without touching it. What causes this?', 'تبدأ شوكة رنانة بالاهتزاز تلقائياً عند قرع شوكة أخرى مطابقة لها عن بُعد. ما اسم هذه الظاهرة؟', 'Acoustic resonance at matching natural frequency', 'الرنين الصوتي لتطابق التردد الطبيعي للشوكتين', [['Destructive wave diffraction', 'الحيود الهدام'], ['Total internal reflection', 'الانعكاس الكلي'], ['Doppler harmonic shifting', 'انزياح دوبلر']], 'Periodic pressure pulses at the receiver’s exact natural frequency build up large oscillation amplitude.', 'تطابق تردد الموجة مع التردد الطبيعي للجسم الثاني ينقل الطاقة بكفاءة مسبباً الرنين.', ['Match driving frequency with natural frequency.', 'تطابق التردد يولد أقصى استجابة.', 'Energy transfer peaks at resonance.']],
    ['medium', 'If monochromatic light intensity doubles at fixed color, how do classical wave amplitude and single-photon energy change?', 'إذا تضاعفت شدة ضوء أحادي اللون مع ثبات تردده، كيف تتغير سعة الموجة وطاقة الفوتون الواحد؟', 'Amplitude increases by √2 while single-photon energy stays unchanged', 'تزيد السعة بمقدار جذر ٢ بينما تبقى طاقة الفوتون ثابتة', [['Both amplitude and photon energy double', 'يتضاعفان معاً'], ['Amplitude quadruples while frequency halves', 'تتضاعف السعة ٤ مرات'], ['Amplitude stays fixed while wave speed doubles', 'تثبت السعة وتزيد السرعة']], 'Intensity ∝ A² scales amplitude by √2, whereas photon energy E = hf depends purely on frequency.', 'الشدة تتناسب مع مربع السعة، بينما تعتمد طاقة الفوتون على التردد فقط.', ['Intensity ∝ A²; photon E = h f.', 'تذكر علاقة الشدة بالسعة وعلاقة بلانك بالتردد.', 'Double I → √2 A.']],
    ['medium', 'Why are high-frequency ultrasonic pulses preferred over audible bass waves for medical imaging?', 'لماذا تُفضل الموجات فوق الصوتية عالية التردد في التصوير الطبي على الترددات السمعية المنخفضة؟', 'Shorter millimeter wavelengths greatly reduce diffraction blurring around small organs', 'لأن الطول الموجي القصير يقلل الحيود ويزيد وضوح تفاصيل الأعضاء الدقيقة', [['Ultrasound travels ten times faster in tissue', 'تنتشر أسرع ١٠ مرات'], ['Low frequencies undergo total reflection in air', 'تنعكس المنخفضة كلياً'], ['Ultrasound carries zero mechanical energy', 'لا تحمل طاقة ميكانيكية']], 'Resolving small structures requires wavelengths smaller than target features to suppress diffraction spreading.', 'الدقة التصويرية تتطلب طولاً موجياً أقصر من أبعاد الأنسجة لتقليل الحيود وتشوش الصورة.', ['Relate λ = v / f at high f.', 'اربط ارتفاع التردد بقصر الطول الموجي.', 'Shorter λ sharpens diffraction limit.']],
    ['medium', 'When two rope wave pulses (+A and −A) travel toward each other, what happens immediately after they finish passing through each other?', 'عند التقاء نبضتين متعاكستين (+A و−A) على حبل، ماذا يحدث بعد عبورهما مباشرة؟', 'Both pulses resume traveling completely unchanged in shape, speed, and direction', 'تستأنف كل نبضة حركتها وشكلها وسرعتها واتجاهها الأصلي دون أي تغير', [['Both annihilate permanently to zero', 'تتلاشيان نهائياً'], ['Both bounce backward reversing travel', 'ترتدان للخلف'], ['Amplitudes halve permanently', 'تنخفض سعتهما للنصف للأبد']], 'Linear wave superposition cancels only during momentary overlap; waves pass right through undamaged.', 'مبدأ التراكب الخطي يغير الإزاحة لحظياً في منطقة الالتقاء فقط ثم تواصل كل نبضة مسارها سليمة.', ['Superposition alters net y only while overlapping.', 'التداخل يؤثر لحظياً وقت التلاقي فقط.', 'Energy passes straight through.']],
    ['hard', 'Why does a light ray striking an air-to-water boundary perpendicularly (θ₁ = 0°) enter straight without bending even though speed drops?', 'عند سقوط شعاع ضوئي عمودياً على سطح الماء (زاوية السقوط صفر)، لماذا ينفذ دون انحراف رغم انخفاض سرعته؟', 'Every portion of the flat wavefront slows simultaneously, leaving θ₂ = 0° by Snell’s law', 'لأن كامل جبهة الموجة تتباطأ في اللحظة نفسها فتكون زاوية الانكسار صفراً وفق سنيل', [['Water index drops to 1.00 vertically', 'يصبح المعامل ١ عمودياً'], ['Speed remains c along vertical lines', 'تثبت السرعة عمودياً'], ['Reflected rays cancel bending', 'تلغي الأشعة المنعكسة الانحراف']], 'Refraction turns a beam only when one side of an angled wavefront enters the slower medium earlier.', 'يحدث الانحراف عندما يسبق طرف من الجبهة الطرف الآخر في التباطؤ، أما عمودياً فتتباطأ الجبهة كلها معاً.', ['Plug θ₁ = 0° into Snell’s law.', 'عوّض بصفر في قانون سنيل.', 'Speed still drops to c/n at θ₂ = 0°.']],
    ['hard', 'If you tape opaque black paper over the bottom half of a converging camera lens, what happens to the real image projected on the sensor?', 'إذا غُطّي النصف السفلي من عدسة محدبة بورق أسود معتم، فماذا يحدث للصورة الحقيقية المتكونة على الشاشة؟', 'The complete full image stays visible, only dimmed to half brightness', 'تبقى الصورة كاملة واضحة ولكن تنخفض إضاءتها إلى النصف فقط', [['The bottom half of the image disappears', 'يختفي النصف السفلي من الصورة'], ['The top half disappears due to inversion', 'يختفي النصف العلوي'], ['The image shrinks to half dimensions', 'يصغر حجم الصورة للنصف']], 'Every object point sends light rays through the entire lens aperture; the uncovered top half still forms the whole image with half the light flux.', 'كل نقطة في الجسم ترسل أشعة تمر عبر جميع أجزاء العدسة؛ لذا يرسم النصف المكشوف الصورة كاملة بسطوع أقل.', ['Trace rays from object top and bottom through top lens half.', 'تتبع الأشعة من طرفي الجسم عبر النصف المكشوف.', 'Aperture cuts brightness, not field of view.']],
    ['hard', 'Why does a receiver moving perpendicular across a stationary siren line measure zero first-order Doppler shift at the exact point of closest pass?', 'لماذا لا يرصد مراقب يتحرك عمودياً على خط البصر مع صفارة ثابتة أي انزياح دوبلر لحظة أقرب نقطة؟', 'At closest approach the radial velocity component along the line of sight equals zero', 'لأن المركبة القطرية للسرعة على خط البصر تنعدم لحظياً عند أقرب مسافة', [['Sound waves lack lateral wave fronts', 'لا توجد جبهات جانبية'], ['Transverse speed alters air density', 'تتغير كثافة الهواء'], ['Frequency doubles and cancels shift', 'يتضاعف التردد فيلغي الانزياح']], 'Acoustic Doppler shift depends strictly on radial closing/opening speed dr/dt, which vanishes at perpendicular passage.', 'انزياح دوبلر يعتمد على سرعة الاقتراب أو الابتعاد القطرية، وهي صفر لحظة التعامد.', ['Check v_radial = v cos 90°.', 'تحقق من مركبة السرعة على خط الواصل.', 'dr/dt = 0 at minimum distance.']],
    ['hard', 'A single-slit diffraction pattern is formed with red laser light, then switched to violet laser without moving anything. How does the central bright band change?', 'أُجريت تجربة حيود الشق المفرد بليزر أحمر ثم استُبدل بليزر بنفسجي دون تغيير الأبعاد. كيف يتغير الهدب المركزي المضيء؟', 'The central bright band narrows noticeably because violet wavelength is shorter', 'يضيق الهدب المركزي بوضوح لقصر الطول الموجي للضوء البنفسجي', [['The central band widens dramatically', 'يتسع كثيراً'], ['Pattern width stays unchanged', 'يبقى العرض ثابتاً'], ['Center turns completely dark', 'يصبح مظلماً تماماً']], 'Diffraction angular width scales as λ/a; shorter violet wavelength spreads less.', 'يتناسب عرض هدب الحيود طردياً مع الطول الموجي، فقصر موجة البنفسجي يضيق الهدب المركزي.', ['Check sin θ = λ / a for first dark fringe.', 'استخدم علاقة الهدب المظلم الأول \\(\\sin\\theta = \\lambda/a\\).', 'Violet has shorter λ than red.']],
    ['hard', 'In an anti-reflective lens coating where n_air < n_coat < n_glass, what phase shifts occur upon reflection at the top and bottom coating surfaces?', 'في طلاء منع الانعكاس على العدسات (معامل الهواء أقل من الطلاء وأقل من الزجاج)، ما تغير الطور عند السطحين؟', 'Both top and bottom reflections undergo a λ/2 (π) phase inversion', 'يحدث انقلاب طور نصف موجة عند السطحين العلوي والسفلي معاً', [['Neither surface flips phase', 'لا ينقلب الطور عند أي سطح'], ['Only top surface flips phase', 'ينقلب عند العلوي فقط'], ['Bottom surface shifts by full wavelength λ', 'ينقلب عند السفلي بموجة كاملة']], 'Both boundaries step up from lower index to higher index, giving two matching π inversions that cancel relative phase shift.', 'كلا الانعكاسين يحدثان عن وسط أعلى معامل انكسار؛ فينقلب الطور في المرتين معاً.', ['Compare n_air vs n_coat and n_coat vs n_glass.', 'قارن معاملات الانكسار في الطبقات المتتالية.', 'Low-to-high index reflection always flips π.']],
    ['hard', 'Why does a thin glass shell filled with air submerged underwater act like a DIVERGING lens despite its convex outer shape?', 'لماذا تعمل كرة زجاجية مملوءة بالهواء ومغمورة في الماء كعدسة مفرقة رغم شكلها المحدب؟', 'Light speeds up inside air (lower n than water), reversing Snell bending outward', 'لأن معامل انكسار الهواء بالداخل أقل من الماء المحيط فتنكسر الأشعة مبتعدة للخارج', [['Water makes convex glass opaque', 'الماء يعتم الزجاج'], ['Light exceeds c inside the air pocket', 'تتجاوز السرعة سرعة الضوء'], ['Water pressure flattens curvature', 'الضغط يسطح العدسة']], 'Convex shapes converge only when n_inside > n_outside; when n_air (1.0) < n_water (1.33), focal power reverses sign.', 'تجميع العدسة المحدبة يتطلب أن يكون معامل انكسار مادتها أكبر من الوسط المحيط؛ وبانعكاس الشرط تنقلب مفرقة.', ['Compare n_air (1.00) with n_water (1.33).', 'قارن معامل انكسار الداخل بالخارج.', 'Reversed index ratio flips lens convergence.']],
    ['hard', 'A standing wave forms on a stretched copper wire of fixed length L. If wire tension quadruples while mass and length stay fixed, how do resonant frequencies change?', 'تتكون موجة موقوفة على سلك مشدود طوله ثابت. إذا تضاعفت قوة الشد ٤ مرات، فكيف تتغير ترددات الرنين؟', 'All resonant harmonic frequencies double (2×)', 'تتضاعف جميع ترددات الرنين مرتين', [['All frequencies quadruple (4×)', 'تتضاعف ٤ مرات'], ['Frequencies drop in half', 'تنخفض للنصف'], ['Only fundamental changes', 'يتغير الأساسي فقط']], 'Wave speed v = √(F_T/μ) doubles when F_T quadruples, doubling every harmonic f_n = nv/(2L).', 'تتضاعف سرعة الموجة على الوتر بمقدار جذر ٤ أي مرتين، فتتضاعف جميع الترددات الرنينية.', ['Write v = sqrt(F_T / μ) and f_n = n v / (2L).', 'اربط سرعة الوتر بجذر الشد والتردد بالسرعة.', 'Compute √4 = 2.']],
    ['hard', 'Why do wind instruments (like flutes) sharpen upward in pitch as warm breath heats the air column inside?', 'لماذا يرتفع تردد رنين الآلات الهوائية عندما يسخن الهواء بداخلها أثناء العزف؟', 'Sound speed in warm air rises (∝ √T_K), raising f = v/(2L) across fixed tube length', 'لأن سرعة الصوت في الهواء الدافئ تزداد فتزيد الترددات الرنينية للأنبوب الثابت الطول', [['Tube thermal expansion alone raises pitch', 'تمدد الأنبوب يرفع التردد'], ['Warm breath removes acoustic nodes', 'تختفي العقد في الدفء'], ['Air viscosity increases wavelength', 'اللزوجة تطيل الموجة']], 'Gas sound speed scales with √T_K; faster waves inside nearly fixed tube length L elevate resonant frequencies.', 'ترتفع سرعة الصوت في الغاز بارتفاع درجة الحرارة بالكلفن، ومع ثبات طول الأنبوب يرتفع التردد طردياً.', ['Relate sound speed in air to Kelvin temperature T.', 'تذكر تغير سرعة الصوت مع الحرارة.', 'Higher v at fixed L → higher f.']],
    ['hard', 'What wave interference mechanism creates rhythmic loudness swells (beats) when 440 Hz and 443 Hz play together?', 'ما الآلية الفيزيائية التي تولد الضربات الصوتية عند عزف نغمتين بتردد ٤٤٠ هرتز و٤٤٣ هرتز معاً؟', 'Alternating constructive and destructive interference in time as relative phase cycles', 'تناوب التداخل البناء والهدام زمنياً نتيجة تغير فرق الطور الدوري بين الموجتين', [['Permanent cancellation everywhere', 'تلاشي الموجتين نهائياً'], ['Wall refraction trapping sound', 'انكسار الموجات في الجدران'], ['Nonlinear summing to 883 Hz', 'جمع الترددين إلى ٨٨٣ هرتز']], 'Slightly unequal frequencies drift smoothly in and out of phase 3 times per second, modulating envelope amplitude.', 'اختلاف الترددين البسيط يجعل الموجتين تتفقان وتتعاندان طورياً بانتظام بمعدل ٣ مرات بالثانية.', ['Superpose two slightly detuned cosine waves in time.', 'تراكب موجتين متقاربتين في التردد بمرور الزمن.', 'Beats = temporal interference modulation.']],
    ['hard', 'When peering straight down into a clear swimming pool, why does the bottom appear shallower than its real depth?', 'عند النظر عمودياً من الهواء إلى قاع مسبح صافٍ، لماذا يبدو القاع أقرب للسطح من عمقه الحقيقي؟', 'Light rays exiting water bend away from the normal, causing backward extensions to intersect higher', 'لأن الأشعة الخارجة إلى الهواء تنكسر مبتعدة عن العمودي فتلتقي امتداداتها عند عمق ظاهري أقل', [['Water reflects rays downward', 'الماء يعكس الضوء للأسفل'], ['Light speeds up in water toward normal', 'تزداد سرعة الضوء في الماء'], ['Air pressure flattens depth perception', 'الضغط الجوي يغير العمق']], 'Rays exiting denser water bend away from normal; the eye traces straight virtual rays back to apparent depth d/n.', 'تنكسر الأشعة الخارجة للهواء مبتعدة عن العمودي فتتراءى للعين من نقطة أقرب إلى السطح.', ['Trace two diverging rays from pool floor into air.', 'ارسم شعاعين خارجين من القاع للهواء.', 'Extend refracted air rays straight backward.']],
    ['hard', 'A 50 mm focal-length camera lens focuses sharply on a distant mountain peak. Where is the digital sensor positioned?', 'عدسة كاميرا بعدها البؤري ٥٠ ملم تلتقط صورة حادة لجبل بعيد جداً. أين يقع المستشعر خلف العدسة؟', 'At the focal plane 50 mm behind the lens', 'عند المستوى البؤري على بُعد ٥٠ ملم خلف العدسة', [['At 2f = 100 mm', 'على بُعد ١٠٠ ملم'], ['At 25 mm inside focus', 'على بُعد ٢٥ ملم'], ['Infinitely far behind the lens', 'على بُعد لا نهائي']], 'Parallel rays from distant targets (d_o → ∞) set 1/d_o → 0, converging directly at d_i = f = 50 mm.', 'الأجسام البعيدة ترسل أشعة متوازية تتجمع تماماً عند البؤرة على مسافة ٥٠ ملم.', ['Let d_o → ∞ in thin lens equation.', 'اجعل بعد الجسم يؤول للانهاية في معادلة العدسة.', '1/∞ = 0 → d_i = f.']],
    ['hard', 'How many distinct virtual images appear between two flat mirrors hinged at a 60° angle for a small candle placed between them?', 'كم عدد الصور المتكونة لشمعة موضوعة بين مرآتين مستويتين تحصران بينهما زاوية ٦٠°؟', '5 images', '٥ صور', [['2 images', 'صورتان'], ['3 images', '٣ صور'], ['6 images', '٦ صور']], 'Symmetric reflection formula N = 360°/θ − 1 gives 360/60 − 1 = 5 distinct virtual images.', 'يحسب عدد الصور في المرايا المتقابلة بزاوية عبر العلاقة \\(360/\\theta - 1\\) فيساوي ٥ صور.', ['Use N = 360° / θ − 1.', 'استخدم صيغة عدد الصور بين مرآتين.', 'Compute 360/60 − 1.']],
    ['hard', 'A grandfather pendulum clock keeps exact time at sea level. If moved to a high mountain top where g drops slightly, how does it behave?', 'ساعة بندولية تضبط الوقت بدقة عند سطح البحر. ماذا يحدث لها عند نقلها إلى قمة جبل مرتفع حيث يقل تسارع الجاذبية g قليلاً؟', 'Period increases so each tick takes longer, causing the clock to run slow', 'يطول الزمن الدوري لكل ذبذبة فتتأخر الساعة عن الوقت الصحيح', [['Period shortens so clock runs fast', 'يقصر الزمن الدوري فتتقدم'], ['Period stays identical because mass is fixed', 'يبقى الزمن ثابتاً لثبات الكتلة'], ['Pendulum freezes stationary below 9.8', 'يتوقف البندول تماماً']], 'Since T = 2π √(L/g), lowering g lengthens T, making the clock tick slower than real seconds.', 'انخفاض الجاذبية في المرتفعات يطيل الزمن الدوري للبندول فتتأخر الساعة.', ['Inspect T = 2π √(L/g) when g decreases.', 'تحقق من تغير الزمن الدوري عند نقصان g في المقام.', 'Longer period per tick = clock loses time.']],
  ];
  pushConcepts(out, concepts, ['Mechanical Waves', 'موجات ميكانيكية', 'Electromagnetic Waves', 'موجات كهرومغناطيسية'], 'E4');
  return finalizeChapter('est2phys-waves-optics', out);
}

// ── Ch 5: Electrostatics, Capacitance & DC Circuits ───────────────────────────
function buildEst2Ch5() {
  const out = [];
  const push = (spec, sub) => out.push({ sub, spec });
  const labs = [
    ['a DC bench power module', 'وحدة تغذية تيار مستمر', 'on an electronics test board', 'على لوحة اختبار إلكترونية'],
    ['a parallel-plate sensor rig', 'مكثف استشعار متوازي اللوحين', 'inside an electrostatic chamber', 'داخل حجرة كهرباء ساكنة'],
    ['a resistive bridge network', 'شبكة مقاومات مخبرية', 'across a regulated power bus', 'عبر خط تغذية منظم'],
    ['a precision capacitor bank', 'مصرف مكثفات دقيق', 'in a pulse-forming circuit', 'في دائرة توليد نبضات'],
    ['a multi-branch load panel', 'لوحة أحمال متعددة الفروع', 'under steady DC telemetry', 'تحت قياس تيار مستمر'],
    ['a high-voltage plate array', 'صفائح جهد عالٍ متوازية', 'inside a vacuum test cell', 'داخل خلية تفريغ كهربائي'],
    ['a nichrome heating element', 'عنصر تسخين من النيكروم', 'mounted on a ceramic insulator', 'مثبتاً على عازل خزفي'],
    ['a regulated battery pack', 'حزمة بطاريات منظمة', 'driving an external resistive load', 'لتغذية حمل مقاوم خارجي'],
  ];

  // 1. Easy: Ohm's law I = V / R
  for (let k = 0; k < 8; k++) {
    const I = 1.5 + k * 0.5;
    const R = 4 + (k % 4) * 2;
    const V = roundNice(I * R);
    const [lE, lA, cE, cA] = labs[k];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Ohmic Resistor Calibration (${k})`, `جدول معايرة قانون أوم (${k})`, ['Voltage (V)', 'Resistance (Ω)', 'Current (A)'], ['الجهد', 'المقاومة', 'التيار'], [[String(V), String(R), '?']], [[String(V), String(R), '؟']])
      : fKind === 'graph'
        ? H.figPlot(`Ohmic Current-Voltage Line (R=${R} ohm)`, `منحنى التيار والجهد الأومي`, [0, V + 4], [0, I + 2], [`x/${R}`], [[V, I]])
        : {};
    const midEn = k % 2 === 0
      ? `a steady voltage of \\(${V}\\text{ V}\\) is applied across an ohmic resistor of \\(${R}\\text{ }\\Omega\\)`
      : `connecting an ohmic \\(${R}\\text{ }\\Omega\\) load directly across a regulated \\(${V}\\text{ V}\\) DC source`;
    const midAr = k % 2 === 0
      ? `يُطبق فرق جهد ثابت \\(${V}\\text{ V}\\) عبر مقاومة أومية قيمتها \\(${R}\\text{ }\\Omega\\)`
      : `توصل مقاومة أومية \\(${R}\\text{ }\\Omega\\) مباشرة بمصدر تيار مستمر جهده \\(${V}\\text{ V}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the steady electric current flowing', '\\(\\text{A}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('شدة التيار الكهربائي المار', '\\(\\text{A}\\)')}`,
      val: I,
      alts: makeUniqueAlts(I, [roundNice(V * R, 1), roundNice(R / V, 3), I + 1.5, Math.max(0.5, I - 1.0)]),
      solEn: `Apply Ohm’s law: \\(I = \\frac{V}{R} = \\frac{${V}}{${R}} = ${I}\\text{ A}\\).`,
      solAr: `بتطبيق قانون أوم: \\(I = \\frac{V}{R} = \\frac{${V}}{${R}} = ${I}\\text{ A}\\).`,
      hintsEn: ['Apply Ohm’s law I = V / R.', 'Divide voltage in Volts by resistance in Ohms.', 'Verify V = I R.'],
      hintsAr: ['استخدم قانون أوم \\(I = V/R\\).', 'اقسم الجهد بالفولت على المقاومة بالأوم.', 'تحقق من وحدة الأمبير.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(V * 10)},10) / (${R})`, I),
      ...fig,
    }, 'elec-ohm');
  }

  // 2. Easy: Joule dissipation power P = I^2 * R
  for (let k = 0; k < 8; k++) {
    const I = 2 + (k % 4);
    const R = 5 + k * 5;
    const P = roundNice(I * I * R);
    const [lE, lA, cE, cA] = labs[(k + 1) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Joule Heating Power Table (${k})`, `جدول القدرة الحرارية (${k})`, ['Current (A)', 'Resistance (Ω)', 'Power (W)'], ['التيار', 'المقاومة', 'القدرة'], [[String(I), String(R), '?']], [[String(I), String(R), '؟']])
      : fKind === 'graph'
        ? H.figPlot(`Joule Power Parabola (R=${R} ohm)`, `منحنى القدرة مع التيار`, [0, I + 2], [0, P + 40], [`${R}*x*x`], [[I, P]])
        : {};
    const midEn = k % 2 === 0
      ? `a steady current of \\(${I}\\text{ A}\\) passes through a heating coil of resistance \\(${R}\\text{ }\\Omega\\)`
      : `carrying \\(${I}\\text{ A}\\) continuously, a resistive element measures \\(${R}\\text{ }\\Omega\\)`;
    const midAr = k % 2 === 0
      ? `يمر تيار مستمر شدته \\(${I}\\text{ A}\\) في ملف تسخين مقاومته \\(${R}\\text{ }\\Omega\\)`
      : `يسري تيار \\(${I}\\text{ A}\\) عبر عنصر مقاوم قيمته \\(${R}\\text{ }\\Omega\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the thermal power dissipated', '\\(\\text{W}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('القدرة الحرارية المستهلكة', '\\(\\text{W}\\)')}`,
      val: P,
      alts: makeUniqueAlts(P, [I * R, roundNice(P * 2, 1), P + 25, Math.max(5, P - 15)]),
      solEn: `Apply Joule’s power law: \\(P = I^2 R = (${I}^2)(${R}) = ${P}\\text{ W}\\).`,
      solAr: `القدرة الحرارية المستهلكة \\(P = I^2 R = (${I}^2)(${R}) = ${P}\\text{ W}\\).`,
      hintsEn: ['Apply P = I² R.', 'Square current I before multiplying by resistance R.', 'Units A²·Ω equal Watts.'],
      hintsAr: ['استخدم \\(P = I^2 R\\).', 'ربّع شدة التيار أولاً ثم اضرب في المقاومة.', 'الوحدة الدولية هي الواط.'],
      sympy_cert: makeExactCert(`(${I})**2 * (${R})`, P),
      ...fig,
    }, 'elec-pow');
  }

  // 3. Easy: Capacitor stored charge Q = C * V (in uC)
  for (let k = 0; k < 8; k++) {
    const C = 4 + k * 2;
    const V = 12 + (k % 4) * 6;
    const Q = roundNice(C * V);
    const [lE, lA, cE, cA] = labs[(k + 2) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Capacitor Plate Charge Table (${k})`, `جدول شحنة المكثف (${k})`, ['Capacitance (uF)', 'Voltage (V)', 'Charge (uC)'], ['السعة ميكروفاراد', 'الجهد', 'الشحنة'], [[String(C), String(V), '?']], [[String(C), String(V), '؟']])
      : fKind === 'bars'
        ? H.figBars(`Capacitor Charge Inputs #${k}`, `معطيات شحن المكثف ${k}`, ['Cap (uF)', 'Voltage (V)'], ['السعة', 'الجهد'], [C, V])
        : {};
    const midEn = k % 2 === 0
      ? `a \\(${C}\\text{ }\\mu\\text{F}\\) capacitor is fully charged across a \\(${V}\\text{ V}\\) DC battery`
      : `connected to a \\(${V}\\text{ V}\\) source until steady state, a \\(${C}\\text{ }\\mu\\text{F}\\) parallel-plate unit stores static charge`;
    const midAr = k % 2 === 0
      ? `يُشحن مكثف سعته \\(${C}\\text{ }\\mu\\text{F}\\) بالكامل ببطارية جهدها \\(${V}\\text{ V}\\)`
      : `يتصل مكثف متوازي اللوحين سعته \\(${C}\\text{ }\\mu\\text{F}\\) بمصدر جهد \\(${V}\\text{ V}\\) حتى تمام الشحن`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the magnitude of charge stored on each plate', '\\(\\mu\\text{C}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('مقدار الشحنة المختزنة على كل لوح', '\\(\\mu\\text{C}\\)')}`,
      val: Q,
      alts: makeUniqueAlts(Q, [roundNice(V / C, 2), roundNice(0.5 * C * V * V, 1), Q + 24, Math.max(4, Q - 18)]),
      solEn: `Apply \\(Q = C V = (${C}\\text{ }\\mu\\text{F})(${V}\\text{ V}) = ${Q}\\text{ }\\mu\\text{C}\\).`,
      solAr: `الشحنة المختزنة تساوي حاصل ضرب السعة في الجهد: \\((${C})(${V}) = ${Q}\\text{ }\\mu\\text{C}\\).`,
      hintsEn: ['Apply Q = C V.', 'Capacitance in μF times Volts gives charge directly in μC.', 'Do not square V unless computing stored energy.'],
      hintsAr: ['استخدم \\(Q = CV\\).', 'ضرب الميكروفاراد في الفولت يعطي ميكروكولوم مباشرة.', 'لا تربع الجهد عند حساب الشحنة.'],
      sympy_cert: makeExactCert(`(${C}) * (${V})`, Q),
      ...fig,
    }, 'elec-capq');
  }

  // 4. Easy: Three-resistor series current I = V / (R1 + R2 + R3)
  for (let k = 0; k < 8; k++) {
    const R1 = 4 + k;
    const R2 = 6 + (k % 3) * 2;
    const R3 = 10 + (k % 2) * 4;
    const Rtot = R1 + R2 + R3;
    const I = 1.5 + (k % 4) * 0.5;
    const V = roundNice(I * Rtot);
    const [lE, lA, cE, cA] = labs[(k + 3) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Series DC Loop Table (${k})`, `جدول المقاومات على التوالي (${k})`, ['R1 (Ω)', 'R2 (Ω)', 'R3 (Ω)', 'Source (V)'], ['المقاومة ١', 'المقاومة ٢', 'المقاومة ٣', 'المصدر'], [[String(R1), String(R2), String(R3), String(V)]], [[String(R1), String(R2), String(R3), String(V)]])
      : fKind === 'bars'
        ? H.figBars(`Series Resistor Chain #${k}`, `سلسلة مقاومات التوالي ${k}`, ['R1 (Ω)', 'R2 (Ω)', 'R3 (Ω)'], ['م١', 'م٢', 'م٣'], [R1, R2, R3])
        : {};
    const midEn = k % 2 === 0
      ? `resistors of \\(${R1}\\text{ }\\Omega\\), \\(${R2}\\text{ }\\Omega\\), and \\(${R3}\\text{ }\\Omega\\) are wired in series across a \\(${V}\\text{ V}\\) battery`
      : `a single-loop series circuit joins \\(${R1}\\text{ }\\Omega\\), \\(${R2}\\text{ }\\Omega\\), and \\(${R3}\\text{ }\\Omega\\) to an ideal \\(${V}\\text{ V}\\) supply`;
    const midAr = k % 2 === 0
      ? `تُوصل ثلاث مقاومات \\(${R1}\\text{ }\\Omega\\) و\\(${R2}\\text{ }\\Omega\\) و\\(${R3}\\text{ }\\Omega\\) على التوالي ببطارية جهدها \\(${V}\\text{ V}\\)`
      : `في حلقة توالٍ واحدة تتصل مقاومات \\(${R1}\\text{ }\\Omega\\) و\\(${R2}\\text{ }\\Omega\\) و\\(${R3}\\text{ }\\Omega\\) بمصدر مثالي جهده \\(${V}\\text{ V}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the common series current', '\\(\\text{A}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('شدة التيار المار في الدائرة', '\\(\\text{A}\\)')}`,
      val: I,
      alts: makeUniqueAlts(I, [roundNice(V / R1, 2), roundNice(V / R3, 2), I + 1.5, Math.max(0.5, I - 0.5)]),
      solEn: `Series total resistance equals \\(${R1} + ${R2} + ${R3} = ${Rtot}\\text{ }\\Omega\\), so \\(I = \\frac{${V}}{${Rtot}} = ${I}\\text{ A}\\).`,
      solAr: `المقاومة المكافئة على التوالي \\(${Rtot}\\text{ }\\Omega\\)، فيكون التيار \\(I = \\frac{${V}}{${Rtot}} = ${I}\\text{ A}\\).`,
      hintsEn: ['Sum series resistances: R_eq = R_1 + R_2 + R_3.', 'Divide battery voltage by R_eq.', 'Series current is identical through every resistor.'],
      hintsAr: ['اجمع المقاومات الثلاث في التوالي أولاً.', 'اقسم جهد البطارية على المقاومة المكافئة.', 'التيار متساوٍ في جميع عناصر التوالي.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(V * 10)},10) / ((${R1}) + (${R2}) + (${R3}))`, I),
      ...fig,
    }, 'elec-series');
  }

  // 5. Easy: Uniform electric field E = dV / d (in V/m)
  for (let k = 0; k < 8; k++) {
    const V = 60 + k * 30;
    const dCm = 2 + (k % 4) * 2; // 2, 4, 6, 8 cm -> V/d_m exact!
    // make sure V / (dCm/100) is clean! Wait any integer V divided by 0.02, 0.04, 0.06, 0.08:
    // make V divisible by 3 when dCm = 6! Notice 60 + k*30 IS always divisible by 3!
    const E = roundNice((V * 100) / dCm);
    const [lE, lA, cE, cA] = labs[(k + 4) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Parallel-Plate Field Table (${k})`, `جدول المجال بين اللوحين (${k})`, ['Potential Diff (V)', 'Gap (cm)', 'E-Field (V/m)'], ['فرق الجهد', 'المسافة سم', 'شدة المجال'], [[String(V), String(dCm), '?']], [[String(V), String(dCm), '؟']])
      : fKind === 'bars'
        ? H.figBars(`Plate Potential & Spacing #${k}`, `جهد ومسافة اللوحين ${k}`, ['Voltage (V)', 'Gap (cm)'], ['الجهد', 'المسافة'], [V, dCm])
        : {};
    const midEn = k % 2 === 0
      ? `two large flat parallel plates separated by \\(${dCm}\\text{ cm}\\) maintain a potential difference of \\(${V}\\text{ V}\\)`
      : `establishing a uniform electric field across a \\(${dCm}\\text{ cm}\\) gap, parallel metal plates hold \\(${V}\\text{ V}\\) between them`;
    const midAr = k % 2 === 0
      ? `لوحان معدنيان متوازيان يفصل بينهما \\(${dCm}\\text{ cm}\\) وفرق الجهد بينهما \\(${V}\\text{ V}\\)`
      : `يتكون مجال كهربائي منتظم بين لوحين متوازيين المسافة بينهما \\(${dCm}\\text{ cm}\\) بفرق جهد \\(${V}\\text{ V}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the uniform electric field magnitude between the plates', '\\(\\text{V/m}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('شدة المجال الكهربائي المنتظم بين اللوحين', '\\(\\text{V/m}\\)')}`,
      val: E,
      alts: makeUniqueAlts(E, [roundNice(V / dCm, 1), roundNice(V * dCm, 1), E + 500, E - 300]),
      solEn: `Convert \\(${dCm}\\text{ cm} = ${roundNice(dCm / 100, 2)}\\text{ m}\\); then \\(E = \\frac{\\Delta V}{d} = \\frac{${V}}{${roundNice(dCm / 100, 2)}} = ${E}\\text{ V/m}\\).`,
      solAr: `حوّل المسافة إلى \\(${roundNice(dCm / 100, 2)}\\text{ m}\\)، ثم \\(E = \\frac{${V}}{${roundNice(dCm / 100, 2)}} = ${E}\\text{ V/m}\\).`,
      hintsEn: ['Convert plate separation from cm to meters.', 'Use E = ΔV / d.', '1 V/m equals 1 N/C.'],
      hintsAr: ['حوّل المسافة الفاصلة إلى متر بالقسمة على ١٠٠.', 'احسب \\(E = \\Delta V / d\\).', 'وحدة فولت/متر تكافئ نيوتن/كولوم.'],
      sympy_cert: makeExactCert(`(${V}) / sp.Rational(${dCm},100)`, E),
      ...fig,
    }, 'elec-field');
  }

  // 6. Medium: Coulomb electrostatic force F = 9e9 * q1 * q2 / r^2 (q in uC, r in m, answer in N or mN)
  const coulSpecs = [
    [2, 4, 0.3, 0.8],    // 9e9 * 8e-12 / 0.09 = 0.8 N
    [3, 6, 0.3, 1.8],    // 9e9 * 18e-12 / 0.09 = 1.8 N
    [4, 4, 0.2, 3.6],    // 9e9 * 16e-12 / 0.04 = 3.6 N
    [5, 8, 0.6, 1.0],    // 9e9 * 40e-12 / 0.36 = 1.0 N
    [4, 9, 0.3, 3.6],    // wait keep unique! use [6, 6, 0.3, 3.6]? Wait make r=0.6 -> 0.9!
    [6, 6, 0.6, 0.9],    // 9e9 * 36e-12 / 0.36 = 0.9 N
    [8, 5, 0.2, 9.0],    // 9e9 * 40e-12 / 0.04 = 9.0 N
    [10, 4, 0.5, 1.44],  // 9e9 * 40e-12 / 0.25 = 1.44 N
    [8, 9, 0.6, 1.8],    // wait distinct from 1.8 -> [10, 9, 0.3, 9.0]? Use [12, 5, 0.3, 6.0]!
  ];
  const coulExact = [
    [2, 4, 0.3, 0.8],
    [3, 6, 0.3, 1.8],
    [4, 4, 0.2, 3.6],
    [5, 8, 0.6, 1.0],
    [6, 6, 0.6, 0.9],
    [8, 5, 0.2, 9.0],
    [10, 4, 0.5, 1.44],
    [12, 5, 0.3, 6.0],
  ];
  for (let k = 0; k < 8; k++) {
    const [q1, q2, r, F] = coulExact[k];
    const [lE, lA, cE, cA] = labs[(k + 5) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Coulomb Point Charge Table (${k})`, `جدول قوة كولوم (${k})`, ['Charge q1 (uC)', 'Charge q2 (uC)', 'Distance r (m)'], ['الشحنة ١', 'الشحنة ٢', 'المسافة'], [[String(q1), String(q2), String(r)]], [[String(q1), String(q2), String(r)]])
      : fKind === 'graph'
        ? H.figPlot(`Coulomb Inverse-Square Curve (${q1}uC, ${q2}uC)`, `منحنى قوة كولوم مع المسافة`, [0.15, 0.8], [0, F * 2 + 1], [`${roundNice(9e-3 * q1 * q2, 6)}/(x*x)`], [[r, F]])
        : {};
    const midEn = k % 2 === 0
      ? `two small point charges \\(q_1 = +${q1}\\text{ }\\mu\\text{C}\\) and \\(q_2 = +${q2}\\text{ }\\mu\\text{C}\\) sit \\(${r}\\text{ m}\\) apart in air (\\(k_e = 9\\times 10^9\\text{ N}\\cdot\\text{m}^2/\\text{C}^2\\))`
      : `separated by \\(${r}\\text{ m}\\) in vacuum, static charges of \\(${q1}\\text{ }\\mu\\text{C}\\) and \\(${q2}\\text{ }\\mu\\text{C}\\) interact under \\(k_e = 9\\times 10^9\\text{ N}\\cdot\\text{m}^2/\\text{C}^2\\)`;
    const midAr = k % 2 === 0
      ? `شحنتان نقطيتان \\(q_1 = +${q1}\\text{ }\\mu\\text{C}\\) و\\(q_2 = +${q2}\\text{ }\\mu\\text{C}\\) تفصل بينهما مسافة \\(${r}\\text{ m}\\) (\\(k_e = 9\\times 10^9\\))`
      : `تتفاعل شحنتان نقطيتان مقدارهما \\(${q1}\\text{ }\\mu\\text{C}\\) و\\(${q2}\\text{ }\\mu\\text{C}\\) على بُعد \\(${r}\\text{ m}\\) في الفراغ (\\(k_e = 9\\times 10^9\\))`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the magnitude of the electrostatic force between them', '\\(\\text{N}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('مقدار القوة الكهربائية المتبادلة بينهما', '\\(\\text{N}\\)')}`,
      val: F,
      alts: makeUniqueAlts(F, [roundNice(F * r, 3), roundNice(F * 10, 2), roundNice(F + 0.5, 2), Math.max(0.1, roundNice(F * 0.5, 2))]),
      solEn: `Convert \\(\\mu\\text{C} = 10^{-6}\\text{ C}\\); Coulomb’s law gives \\(F = \\frac{(9\\times 10^9)(${q1}\\times 10^{-6})(${q2}\\times 10^{-6})}{${r}^2} = ${F}\\text{ N}\\).`,
      solAr: `بتحويل الميكروكولوم إلى \\(10^{-6}\\text{ C}\\) وتطبيق قانون كولوم تنتج القوة \\(${F}\\text{ N}\\).`,
      hintsEn: ['Convert microcoulombs (μC) to 10⁻⁶ C.', 'Remember to square separation distance r.', 'Combine powers of ten: 10⁹ × 10⁻⁶ × 10⁻⁶ = 10⁻³.'],
      hintsAr: ['حوّل الميكروكولوم إلى كولوم بالضرب في \\(10^{-6}\\).', 'لا تنسَ تربيع المسافة في المقام.', 'تأكد من جمع أسس العشرة بدقة.'],
      sympy_cert: makeExactCert(`(9 * 10**9 * (${q1}*sp.Rational(1,1000000)) * (${q2}*sp.Rational(1,1000000))) / (sp.Rational(${Math.round(r * 10)},10))**2`, F),
      ...fig,
    }, 'elec-coul');
  }

  // 7. Medium: Parallel equivalent resistance (2 or 3 branches)
  const parExact = [
    [6, 12, 4],
    [10, 15, 6],
    [12, 24, 8],
    [20, 30, 12],
    [15, 30, 10],
    [12, 36, 9],
    [24, 40, 15],
    [30, 60, 20],
  ];
  for (let k = 0; k < 8; k++) {
    const [r1, r2, req] = parExact[k];
    const [lE, lA, cE, cA] = labs[(k + 6) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Parallel Resistance Network (${k})`, `جدول مقاومات التوازي (${k})`, ['Branch R1 (Ω)', 'Branch R2 (Ω)', 'Req (Ω)'], ['الفرع ١', 'الفرع ٢', 'المكافئة'], [[String(r1), String(r2), '?']], [[String(r1), String(r2), '؟']])
      : fKind === 'bars'
        ? H.figBars(`Parallel Resistor Values #${k}`, `قيم مقاومات التوازي ${k}`, ['Branch R1', 'Branch R2'], ['الفرع ١', 'الفرع ٢'], [r1, r2])
        : {};
    const midEn = k % 2 === 0
      ? `resistors \\(${r1}\\text{ }\\Omega\\) and \\(${r2}\\text{ }\\Omega\\) are wired cleanly in parallel between nodes A and B`
      : `bridging common terminals in parallel, a \\(${r1}\\text{ }\\Omega\\) coil sits beside a \\(${r2}\\text{ }\\Omega\\) coil`;
    const midAr = k % 2 === 0
      ? `وُصلت مقاومتان \\(${r1}\\text{ }\\Omega\\) و\\(${r2}\\text{ }\\Omega\\) على التوازي بين النقطتين A و B`
      : `تشترك مقاومتان \\(${r1}\\text{ }\\Omega\\) و\\(${r2}\\text{ }\\Omega\\) في الطرفين نفسيهما على التوازي`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the equivalent parallel resistance', '\\(\\Omega\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('المقاومة المكافئة على التوازي', '\\(\\Omega\\)')}`,
      val: req,
      alts: makeUniqueAlts(req, [r1 + r2, roundNice((r1 + r2) / 2, 1), req + 3, Math.max(1, req - 2)]),
      solEn: `Parallel combination yields \\(R_{\\text{eq}} = \\frac{(${r1})(${r2})}{${r1} + ${r2}} = \\frac{${r1 * r2}}{${r1 + r2}} = ${req}\\text{ }\\Omega\\).`,
      solAr: `المكافئة على التوازي تساوي حاصل الضرب على المجموع: \\(\\frac{${r1 * r2}}{${r1 + r2}} = ${req}\\text{ }\\Omega\\).`,
      hintsEn: ['Apply 1/R_eq = 1/R_1 + 1/R_2 (product over sum).', 'Verify equivalent parallel resistance is smaller than the smallest branch.', 'Compute (R_1 R_2) / (R_1 + R_2).'],
      hintsAr: ['طبق قاعدة التوازي: حاصل ضربهما على مجموعهما.', 'تأكد أن المقاومة المكافئة أصغر من أصغر فرع.', 'احسب الناتج بالأوم.'],
      sympy_cert: makeExactCert(`1 / (sp.Rational(1,${r1}) + sp.Rational(1,${r2}))`, req),
      ...fig,
    }, 'elec-parr');
  }

  // 8. Medium: Dielectric capacitor energy U = 0.5 * kappa * C0 * V^2 (in uJ)
  for (let k = 0; k < 8; k++) {
    const c0 = 4 + (k % 4) * 2;
    const kappa = 2 + (k % 3); // 2, 3, 4
    const V = 10 + (k % 2) * 10; // 10 or 20
    const U = roundNice(0.5 * kappa * c0 * V * V);
    const [lE, lA, cE, cA] = labs[(k + 7) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Dielectric Capacitor Energy Table (${k})`, `جدول طاقة المكثف بالعازل (${k})`, ['Air C0 (uF)', 'Dielectric k', 'Battery V (V)'], ['السعة بالهواء', 'ثابت العزل', 'الجهد'], [[String(c0), String(kappa), String(V)]], [[String(c0), String(kappa), String(V)]])
      : fKind === 'bars'
        ? H.figBars(`Dielectric Energy Inputs #${k}`, `معطيات المكثف بالعازل ${k}`, ['Air C0 (uF)', 'Kappa', 'Volts'], ['السعة', 'ثابت العزل', 'الجهد'], [c0, kappa, V])
        : {};
    const midEn = k % 2 === 0
      ? `an air-filled \\(${c0}\\text{ }\\mu\\text{F}\\) capacitor receives a dielectric slab (\\(\\kappa = ${kappa}\\)) while remaining wired across a \\(${V}\\text{ V}\\) battery`
      : `kept connected to a constant \\(${V}\\text{ V}\\) supply, an initially \\(${c0}\\text{ }\\mu\\text{F}\\) parallel-plate capacitor is completely filled with a \\(\\kappa = ${kappa}\\) dielectric`;
    const midAr = k % 2 === 0
      ? `أُدخل عازل ثابته \\(\\kappa = ${kappa}\\) بين لوحي مكثف سعته الهوائية \\(${c0}\\text{ }\\mu\\text{F}\\) مع بقائه متصلاً ببطارية \\(${V}\\text{ V}\\)`
      : `مكثف سعته في الفراغ \\(${c0}\\text{ }\\mu\\text{F}\\) متصل باستمرار بمصدر \\(${V}\\text{ V}\\) ومُلئ فراغه بعازل ثابته \\(\\kappa = ${kappa}\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the new electrostatic energy stored', '\\(\\mu\\text{J}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الطاقة الكهربائية المختزنة الجديدة', '\\(\\mu\\text{J}\\)')}`,
      val: U,
      alts: makeUniqueAlts(U, [roundNice(0.5 * c0 * V * V, 1), roundNice(U * 2, 1), U + 200, Math.max(50, U - 150)]),
      solEn: `New capacitance equals \\(\\kappa C_0 = ${kappa}(${c0}) = ${kappa * c0}\\text{ }\\mu\\text{F}\\); energy at constant \\(${V}\\text{ V}\\) is \\(U = \\frac{1}{2}(${kappa * c0})(${V}^2) = ${U}\\text{ }\\mu\\text{J}\\).`,
      solAr: `تزداد السعة إلى \\(${kappa * c0}\\text{ }\\mu\\text{F}\\) ومع ثبات الجهد تبلغ الطاقة \\(0.5(${kappa * c0})(${V}^2) = ${U}\\text{ }\\mu\\text{J}\\).`,
      hintsEn: ['Inserting dielectric multiplies capacitance C = κ C_0.', 'Voltage stays fixed at V because the battery remains connected.', 'Evaluate U = ½ C V² in μJ directly.'],
      hintsAr: ['إدخال العازل يضاعف السعة في ثابت العزل.', 'الجهد ثابت لأن البطارية لا تزال موصولة.', 'طبق \\(U = \\frac{1}{2}CV^2\\).'],
      sympy_cert: makeExactCert(`sp.Rational(1,2) * (${kappa}) * (${c0}) * (${V})**2`, U),
      ...fig,
    }, 'elec-diel');
  }

  // 9. Medium: Wire resistivity scaling R2 = R1 * (L2/L1) * (d1/d2)^2 (constant volume or given dimensions)
  for (let k = 0; k < 8; k++) {
    const r0 = 2 + k * 2; // ohms
    const lScale = 2 + (k % 2); // 2 or 3
    const dScale = k % 4 < 2 ? 2 : 1; // diameter doubled (area x4) or same! If same, test area halved!
    const Afactor = k % 2 === 0 ? 4 : 2; // if diam doubled -> /4; if diam unchanged & L doubled -> *2; make clean!
    const Rnew = k % 2 === 0
      ? roundNice(r0 * lScale * 4) // wire stretched/replaced with L*lScale and half radius (area /4)!
      : roundNice((r0 * lScale) / 4); // L*lScale and double diameter (area *4)!
    // Ensure integer or clean decimal! If Rnew = r0 * lScale / 4 -> make r0 divisible by 4 when k odd!
    const R0 = k % 2 === 1 ? (4 * (k + 1)) : (3 + k * 2);
    const Lfac = k % 2 === 0 ? 2 : 3;
    const ansR = k % 2 === 0 ? roundNice(R0 * Lfac * 4) : roundNice((R0 * Lfac) / 4);
    const [lE, lA, cE, cA] = labs[k];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Wire Geometry Resistance Log (${k})`, `جدول مقاومة السلك والهندسة (${k})`, ['Base R0 (Ω)', 'Length Factor', 'Diameter Factor'], ['المقاومة الأصلية', 'نسبة الطول', 'نسبة القطر'], [[String(R0), `${Lfac}x`, k % 2 === 0 ? '0.5x' : '2x']], [[String(R0), `${Lfac}x`, k % 2 === 0 ? '0.5x' : '2x']])
      : fKind === 'bars'
        ? H.figBars(`Wire Scaling Factors #${k}`, `معاملات أبعاد السلك ${k}`, ['Base R0 (Ω)', 'Length Mult'], ['المقاومة الأصلية', 'معامل الطول'], [R0, Lfac])
        : {};
    const midEn = k % 2 === 0
      ? `a uniform copper wire of resistance \\(${R0}\\text{ }\\Omega\\) is compared with another copper wire of \\(${Lfac}\\) times the length and half the diameter`
      : `made from the identical alloy at the same temperature, a wire \\(${Lfac}\\) times longer and twice the diameter replaces a \\(${R0}\\text{ }\\Omega\\) reference wire`;
    const midAr = k % 2 === 0
      ? `يُقارن سلك نحاسي مقاومته \\(${R0}\\text{ }\\Omega\\) بسلك آخر من المادة نفسها طوله \\(${Lfac}\\) أمثال الأول وقطره نصف قطر الأول`
      : `استُبدل بسلك مرجعي مقاومته \\(${R0}\\text{ }\\Omega\\) سلك آخر من السبيكة نفسها طوله \\(${Lfac}\\) أمثال الأول وقطره ضعف قطر الأول`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the new wire resistance', '\\(\\Omega\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('مقاومة السلك الجديد', '\\(\\Omega\\)')}`,
      val: ansR,
      alts: makeUniqueAlts(ansR, [R0 * Lfac, roundNice(R0 * 2, 1), ansR + 4, Math.max(1, ansR - 2)]),
      solEn: `Since \\(R = \\rho L / A\\) with \\(A \\propto d^2\\), ${k % 2 === 0 ? `halving diameter cuts area to 1/4, multiplying resistance by ${Lfac} × 4 = ${Lfac * 4}` : `doubling diameter quadruples area, scaling resistance by ${Lfac}/4`} to yield \\(${ansR}\\text{ }\\Omega\\).`,
      solAr: `تتناسب المقاومة طردياً مع الطول وعكسياً مع مربع القطر (المساحة)، فتصبح القيمة الجديدة \\(${ansR}\\text{ }\\Omega\\).`,
      hintsEn: ['Apply R = ρ L / A where cross-section A = π(d/2)² scales as d².', 'Square the diameter ratio carefully.', 'Combine length factor in numerator and area factor in denominator.'],
      hintsAr: ['تتناسب المقاومة مع الطول وتنقسم على مربع القطر.', 'ربّع نسبة القطر لتحديد تغير المساحة.', 'اضرب في معامل الطول واقسم على معامل المساحة.'],
      sympy_cert: makeExactCert(k % 2 === 0 ? `(${R0}) * (${Lfac}) / (sp.Rational(1,2))**2` : `(${R0}) * (${Lfac}) / (2)**2`, ansR),
      ...fig,
    }, 'elec-wire');
  }

  // 10. Medium: Electron kinetic energy gain K = q * dV in keV (for q = e or ion +2e)
  for (let k = 0; k < 8; k++) {
    const z = k % 2 === 0 ? 1 : 2;
    const kv = 15 + k * 5;
    const keV = roundNice(z * kv);
    const [lE, lA, cE, cA] = labs[(k + 1) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'numberline' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Ion Acceleration Voltage Log (${k})`, `جدول تسريع الأيون (${k})`, ['Charge State', 'Potential Drop (kV)', 'Gain (keV)'], ['الشحنة', 'فرق الجهد', 'الطاقة'], [[z === 1 ? '1e' : '2e', String(kv), '?']], [[z === 1 ? '1e' : '2e', String(kv), '؟']])
      : fKind === 'numberline'
        ? H.figNumberline(`Potential Gradient Axis #${k}`, `تدرج الجهد المتسارع ${k}`, 0, kv + 10, 10, [{ x: 0, label: '0 kV' }, { x: kv, label: `${kv} kV` }], [{ x: 0, label: 'صفر' }, { x: kv, label: `${kv} ك.ف` }])
        : {};
    const midEn = z === 1
      ? `a proton (\\(q = +1e\\)) accelerates from rest across an electrostatic potential drop of \\(${kv}\\text{ kV}\\)`
      : `a doubly ionized alpha particle (\\(q = +2e\\)) accelerates from rest through a \\(${kv}\\text{ kV}\\) potential difference`;
    const midAr = z === 1
      ? `يتسارع بروتون (\\(q = +1e\\)) من السكون عبر فرق جهد كهربائي مقداره \\(${kv}\\text{ kV}\\)`
      : `تتسارع نواة هيليوم ثنائية الشحنة (\\(q = +2e\\)) من السكون عبر فرق جهد مقداره \\(${kv}\\text{ kV}\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the kinetic energy acquired by the particle', '\\(\\text{keV}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الطاقة الحركية المكتسبة بوحدة', '\\(\\text{keV}\\)')}`,
      val: keV,
      alts: makeUniqueAlts(keV, [kv * (z === 1 ? 2 : 1), roundNice(keV * 1.6, 1), keV + 10, Math.max(5, keV - 10)]),
      solEn: `Kinetic energy gain equals \\(K = q\\Delta V = (${z}e)(${kv}\\text{ kV}) = ${keV}\\text{ keV}\\).`,
      solAr: `الطاقة الحركية المكتسبة تساوي حاصل ضرب الشحنة الأولية في فرق الجهد: \\((${z})(${kv}) = ${keV}\\text{ keV}\\).`,
      hintsEn: ['Recall 1 elementary charge crossing 1 Volt gains 1 eV.', 'Multiply charge multiplicity Z by potential difference in kV.', 'Do not convert to Joules when answer unit is keV.'],
      hintsAr: ['شحنة أولية واحدة تعبر ١ فولت تكتسب ١ إلكترون فولت.', 'اضرب عدد الشحنات الأولية في الجهد بالكيلوفولت.', 'المطلوب بالكيلوإلكترون فولت مباشرة.'],
      sympy_cert: makeExactCert(`(${z}) * (${kv})`, keV),
      ...fig,
    }, 'elec-work');
  }

  // 11. Hard: Battery internal resistance load power P_load = I*(Emf - I*r)
  for (let k = 0; k < 8; k++) {
    const emf = 12 + k * 3;
    const r = 0.4 + (k % 4) * 0.2; // 0.4, 0.6, 0.8, 1.0
    const I = 2.5 + (k % 2) * 2.5; // 2.5 or 5.0
    const Vt = roundNice(emf - I * r);
    const P = roundNice(Vt * I);
    const [lE, lA, cE, cA] = labs[(k + 2) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Battery Terminal Voltage Log (${k})`, `جدول الجهد الطرفي للبطارية (${k})`, ['EMF (V)', 'Internal r (Ω)', 'Current I (A)'], ['القوة الدافعة', 'المقاومة الداخلية', 'التيار'], [[String(emf), String(r), String(I)]], [[String(emf), String(r), String(I)]])
      : fKind === 'graph'
        ? H.figPlot(`Terminal Voltage Drop Curve (r=${r})`, `منحنى الجهد الطرفي مع التيار`, [0, Math.ceil(emf / r)], [0, emf + 2], [`${emf} - ${r}*x`], [[I, Vt]])
        : {};
    const midEn = k % 2 === 0
      ? `a battery with open-circuit EMF \\(${emf}\\text{ V}\\) and internal resistance \\(r = ${r}\\text{ }\\Omega\\) delivers \\(${I}\\text{ A}\\) to an external motor`
      : `supplying \\(${I}\\text{ A}\\) to an external circuit, a cell rated at \\(\\mathcal{E} = ${emf}\\text{ V}\\) has internal resistance \\(${r}\\text{ }\\Omega\\)`;
    const midAr = k % 2 === 0
      ? `بطارية قوتها الدافعة \\(${emf}\\text{ V}\\) ومقاومتها الداخلية \\(r = ${r}\\text{ }\\Omega\\) تدفع تياراً \\(${I}\\text{ A}\\) في محرك خارجي`
      : `تغذي خلية قوتها الدافعة \\(${emf}\\text{ V}\\) ومقاومتها الداخلية \\(${r}\\text{ }\\Omega\\) حملاً خارجياً بتيار شدته \\(${I}\\text{ A}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the useful electrical power delivered to the external load', '\\(\\text{W}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('القدرة الكهربائية الواصلة إلى الحمل الخارجي', '\\(\\text{W}\\)')}`,
      val: P,
      alts: makeUniqueAlts(P, [roundNice(emf * I, 1), roundNice(I * I * r, 2), P + 10, Math.max(2, P - 8)]),
      solEn: `Terminal voltage equals \\(V_t = ${emf} - (${I})(${r}) = ${Vt}\\text{ V}\\); external power is \\(P = (${Vt})(${I}) = ${P}\\text{ W}\\).`,
      solAr: `الجهد الطرفي \\(V_t = ${emf} - ${roundNice(I * r, 2)} = ${Vt}\\text{ V}\\)، فتكون القدرة الخارجية \\(${Vt} \\times ${I} = ${P}\\text{ W}\\).`,
      hintsEn: ['Subtract internal voltage drop I r from EMF to find terminal voltage V_t.', 'Multiply terminal voltage V_t by load current I.', 'Do not include I² r heat wasted inside the battery.'],
      hintsAr: ['اطرح الهبوط الداخلي للجهد I r من القوة الدافعة لإيجاد الجهد الطرفي.', 'اضرب الجهد الطرفي في التيار المار بالحمل.', 'القدرة المطلوبة هي الواصلة للحمل الخارجي فقط.'],
      sympy_cert: makeExactCert(`(${emf} - (${I})*sp.Rational(${Math.round(r * 10)},10)) * (${I})`, P),
      ...fig,
    }, 'elec-term');
  }

  // 12. Hard: Series capacitors voltage division V1 = Vtot * C2 / (C1 + C2)
  const capSerSpecs = [
    [3, 6, 18, 12],
    [4, 12, 24, 18],
    [2, 6, 20, 15],
    [5, 15, 40, 30],
    [6, 12, 36, 24],
    [4, 4, 28, 14],
    [3, 9, 44, 33],
    [6, 18, 32, 24],
  ];
  for (let k = 0; k < 8; k++) {
    const [c1, c2, vTot, v1] = capSerSpecs[k];
    const [lE, lA, cE, cA] = labs[(k + 3) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Series Capacitor Divider Table (${k})`, `جدول تقسيم الجهد على مكثفين (${k})`, ['C1 (uF)', 'C2 (uF)', 'Supply (V)'], ['المكثف ١', 'المكثف ٢', 'المصدر'], [[String(c1), String(c2), String(vTot)]], [[String(c1), String(c2), String(vTot)]])
      : fKind === 'bars'
        ? H.figBars(`Series Capacitors #${k}`, `مكثفا التوالي ${k}`, ['C1 (uF)', 'C2 (uF)', 'Supply V'], ['مكثف ١', 'مكثف ٢', 'الجهد'], [c1, c2, vTot])
        : {};
    const midEn = k % 2 === 0
      ? `capacitors \\(${c1}\\text{ }\\mu\\text{F}\\) and \\(${c2}\\text{ }\\mu\\text{F}\\) are wired in series across a \\(${vTot}\\text{ V}\\) battery`
      : `sharing identical charge in a series branch under \\(${vTot}\\text{ V}\\), a \\(${c1}\\text{ }\\mu\\text{F}\\) unit sits in line with a \\(${c2}\\text{ }\\mu\\text{F}\\) unit`;
    const midAr = k % 2 === 0
      ? `وُصل مكثفان \\(${c1}\\text{ }\\mu\\text{F}\\) و\\(${c2}\\text{ }\\mu\\text{F}\\) على التوالي بمصدر جهده \\(${vTot}\\text{ V}\\)`
      : `يحمل مكثفان موصولان على التوالي (\\(${c1}\\text{ }\\mu\\text{F}\\) و\\(${c2}\\text{ }\\mu\\text{F}\\)) الشحنة نفسها تحت جهد كلي \\(${vTot}\\text{ V}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k](`the voltage across the \\(${c1}\\text{ }\\mu\\text{F}\\) capacitor`, '\\(\\text{V}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k](`فرق الجهد على المكثف \\(${c1}\\text{ }\\mu\\text{F}\\)`, '\\(\\text{V}\\)')}`,
      val: v1,
      alts: makeUniqueAlts(v1, [roundNice(vTot - v1, 1), roundNice(vTot / 2, 1), v1 + 6, Math.max(2, v1 - 4)]),
      solEn: `Series capacitance is \\(\\frac{${c1}\\times ${c2}}{${c1}+${c2}}\\), storing common charge \\(Q = C_{\\text{eq}}V\\), giving \\(V_1 = V_{\\text{tot}}\\frac{${c2}}{${c1}+${c2}} = ${v1}\\text{ V}\\).`,
      solAr: `في التوالي تتساوى الشحنة على المكثفين، فيأخذ المكثف الأصغر سعة الجهد الأكبر: \\(V_1 = ${vTot}\\frac{${c2}}{${c1}+${c2}} = ${v1}\\text{ V}\\).`,
      hintsEn: ['Series capacitors store equal charge Q = C_eq V.', 'Find C_eq = (C_1 C_2)/(C_1 + C_2), then Q = C_eq V.', 'Divide common charge Q by C_1 (smaller C holds larger V).'],
      hintsAr: ['المكثفات على التوالي تحمل الشحنة نفسها.', 'احسب السعة المكافئة والشحنة الكلية ثم اقسم الشحنة على السعة الأولى.', 'المكثف الأصغر سعة يأخذ فرق الجهد الأكبر.'],
      sympy_cert: makeExactCert(`(${vTot}) * (${c2}) / ((${c1}) + (${c2}))`, v1),
      ...fig,
    }, 'elec-capser');
  }

  // 13. Hard: Mixed series-parallel DC circuit total current I = V / (R_series + (R2||R3))
  const mixSpecs = [
    [4, 12, 12, 30, 3],   // Rpar=6, Rtot=10, V=30 -> 3A
    [6, 12, 24, 28, 2],   // Rpar=8, Rtot=14, V=28 -> 2A
    [5, 10, 15, 22, 2],   // Rpar=6, Rtot=11, V=22 -> 2A -> make unique I!
  ];
  const mixExact = [
    [4, 12, 12, 30, 3],
    [6, 12, 24, 28, 2],
    [5, 10, 15, 44, 4],
    [3, 10, 40, 55, 5],
    [8, 12, 24, 24, 1.5],
    [2, 12, 24, 35, 3.5],
    [4, 10, 40, 54, 4.5],
    [7, 12, 24, 90, 6],
  ];
  for (let k = 0; k < 8; k++) {
    const [rs, r2, r3, V, I] = mixExact[k];
    const rPar = roundNice((r2 * r3) / (r2 + r3));
    const [lE, lA, cE, cA] = labs[(k + 4) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Mixed Series-Parallel DC Log (${k})`, `جدول الدائرة المختلطة (${k})`, ['Series R1 (Ω)', 'Parallel R2 (Ω)', 'Parallel R3 (Ω)', 'Battery (V)'], ['التوالي م١', 'التوازي م٢', 'التوازي م٣', 'البطارية'], [[String(rs), String(r2), String(r3), String(V)]], [[String(rs), String(r2), String(r3), String(V)]])
      : fKind === 'bars'
        ? H.figBars(`Mixed DC Branch Resistors #${k}`, `مقاومات الدائرة المختلطة ${k}`, ['Series R1', 'Par R2', 'Par R3'], ['التوالي', 'توازي ١', 'توازي ٢'], [rs, r2, r3])
        : {};
    const midEn = k % 2 === 0
      ? `a \\(${rs}\\text{ }\\Omega\\) series resistor feeds a parallel pair of \\(${r2}\\text{ }\\Omega\\) and \\(${r3}\\text{ }\\Omega\\) wired across a \\(${V}\\text{ V}\\) battery`
      : `powered by \\(${V}\\text{ V}\\), a \\(${rs}\\text{ }\\Omega\\) feeder sits in series with two parallel branches (\\(${r2}\\text{ }\\Omega\\) and \\(${r3}\\text{ }\\Omega\\))`;
    const midAr = k % 2 === 0
      ? `تتصل مقاومة \\(${rs}\\text{ }\\Omega\\) على التوالي مع مقاومتين موصولتين على التوازي (\\(${r2}\\text{ }\\Omega\\) و\\(${r3}\\text{ }\\Omega\\)) ومصدر جهده \\(${V}\\text{ V}\\)`
      : `تغذي بطارية \\(${V}\\text{ V}\\) مقاومة رئيسة \\(${rs}\\text{ }\\Omega\\) موصولة على التوالي مع فرعين متوازيين قيمتهما \\(${r2}\\text{ }\\Omega\\) و\\(${r3}\\text{ }\\Omega\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the total current drawn from the battery', '\\(\\text{A}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('التيار الكلي المسحوب من البطارية', '\\(\\text{A}\\)')}`,
      val: I,
      alts: makeUniqueAlts(I, [roundNice(V / (rs + r2 + r3), 2), roundNice(V / rs, 2), I + 1.5, Math.max(0.5, I - 1.0)]),
      solEn: `Parallel pair reduces to \\(R_p = ${rPar}\\text{ }\\Omega\\); adding series \\(${rs}\\text{ }\\Omega\\) gives \\(R_{\\text{tot}} = ${rs + rPar}\\text{ }\\Omega\\) and total current \\(I = \\frac{${V}}{${rs + rPar}} = ${I}\\text{ A}\\).`,
      solAr: `مكافئة التوازي \\(${rPar}\\text{ }\\Omega\\) وبإضافتها للتوالي تصبح الكلية \\(${rs + rPar}\\text{ }\\Omega\\)، فيكون التيار \\(${I}\\text{ A}\\).`,
      hintsEn: ['Collapse the parallel branches R_2 || R_3 first.', 'Add the series resistor R_1 to get R_total.', 'Apply I = V / R_total.'],
      hintsAr: ['احسب مكافئة الفرعين المتوازيين أولاً.', 'اجمع الناتج مع مقاومة التوالي.', 'اقسم جهد البطارية على المقاومة الكلية.'],
      sympy_cert: makeExactCert(`(${V}) / ((${rs}) + 1/(sp.Rational(1,${r2}) + sp.Rational(1,${r3})))`, I),
      ...fig,
    }, 'elec-mixdc');
  }

  // 14. Hard: RC time constant tau = R * C (in ms)
  for (let k = 0; k < 8; k++) {
    const Rk = 5 + k * 5; // kOhm -> 1000 Ohm
    const CuF = 4 + (k % 4) * 2; // uF -> 1e-6 F
    // R(kOhm) * C(uF) = Rk * CuF * 1e-3 s = Rk * CuF ms!
    const tauMs = roundNice(Rk * CuF);
    const [lE, lA, cE, cA] = labs[(k + 5) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`RC Charging Time Constant Table (${k})`, `جدول ثابت الزمن RC (${k})`, ['Resistor (kOhm)', 'Capacitor (uF)', 'Tau (ms)'], ['المقاومة ك.أوم', 'السعة ميكروفاراد', 'ثابت الزمن'], [[String(Rk), String(CuF), '?']], [[String(Rk), String(CuF), '؟']])
      : fKind === 'bars'
        ? H.figBars(`RC Circuit Parameters #${k}`, `معاملات دائرة الشحن ${k}`, ['R (kOhm)', 'C (uF)'], ['المقاومة ك.أوم', 'السعة'], [Rk, CuF])
        : {};
    const midEn = k % 2 === 0
      ? `a \\(${CuF}\\text{ }\\mu\\text{F}\\) capacitor charges through a \\(${Rk}\\text{ k}\\Omega\\) series resistor`
      : `discharging across a \\(${Rk}\\text{ k}\\Omega\\) load resistor, an isolated \\(${CuF}\\text{ }\\mu\\text{F}\\) bank follows exponential decay`;
    const midAr = k % 2 === 0
      ? `يُشحن مكثف سعته \\(${CuF}\\text{ }\\mu\\text{F}\\) عبر مقاومة توالٍ مقدارها \\(${Rk}\\text{ k}\\Omega\\)`
      : `يتفرغ مكثف سعته \\(${CuF}\\text{ }\\mu\\text{F}\\) عبر مقاومة حمل مقدارها \\(${Rk}\\text{ k}\\Omega\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the RC circuit time constant \\(\\tau\\)', '\\(\\text{ms}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('ثابت الزمن للدائرة \\(\\tau\\)', '\\(\\text{ms}\\)')}`,
      val: tauMs,
      alts: makeUniqueAlts(tauMs, [roundNice(Rk / CuF, 2), roundNice(tauMs * 10, 1), tauMs + 25, Math.max(5, tauMs - 15)]),
      solEn: `Multiply \\(R = ${Rk}\\times 10^3\\text{ }\\Omega\\) by \\(C = ${CuF}\\times 10^{-6}\\text{ F}\\): \\(\\tau = RC = ${tauMs}\\times 10^{-3}\\text{ s} = ${tauMs}\\text{ ms}\\).`,
      solAr: `ثابت الزمن \\(\\tau = R C = (${Rk}\\times 10^3)(${CuF}\\times 10^{-6}) = ${tauMs}\\text{ ms}\\).`,
      hintsEn: ['Apply τ = R C.', 'Note kΩ (10³) × μF (10⁻⁶) gives milliseconds (10⁻³ s).', 'Verify units Ω·F = seconds.'],
      hintsAr: ['طبق صيغة ثابت الزمن \\(\\tau = RC\\).', 'الكيلو أوم في الميكروفاراد يعطي ملي ثانية مباشرة.', 'تحقق من ضرب القيمتين.'],
      sympy_cert: makeExactCert(`((${Rk}*1000) * (${CuF}*sp.Rational(1,1000000))) * 1000`, tauMs),
      ...fig,
    }, 'elec-rc');
  }

  // 15. Hard: Water heating time with electrical Joule heater t = (m * c * dT) / (V * I)
  const heatExact = [
    [1.0, 4200, 10, 210, 10, 20],  // 42000 / 2100 = 20 s
    [1.0, 4200, 15, 210, 10, 30],  // 63000 / 2100 = 30 s
    [2.0, 4200, 10, 210, 10, 40],  // 84000 / 2100 = 40 s
    [1.5, 4200, 10, 210, 12, 25],  // 63000 / 2520 = 25 s
    [2.0, 4200, 15, 210, 12, 50],  // 126000 / 2520 = 50 s
    [1.0, 4200, 20, 240, 7, 50],   // wait unique! 84000 / 1680 = 50 -> use I=10, V=240 -> 84000/2400 = 35 s!
    [1.5, 4200, 20, 210, 10, 60],  // 126000 / 2100 = 60 s
    [2.5, 4200, 12, 210, 10, 60],  // wait unique -> make dT=14: 2.5*4200*14 / 2100 = 70 s!
  ];
  heatExact[5] = [1.0, 4200, 20, 240, 10, 35];
  heatExact[7] = [2.5, 4200, 14, 210, 10, 70];
  for (let k = 0; k < 8; k++) {
    const [m, c, dT, V, I, tSec] = heatExact[k];
    const Qkj = roundNice((m * c * dT) / 1000, 1);
    const [lE, lA, cE, cA] = labs[(k + 6) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'pie' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Electric Kettle Calorimetry Log (${k})`, `جدول التسخين الكهربائي (${k})`, ['Water (kg)', 'Temp Rise (K)', 'Heater V (V)', 'Current I (A)'], ['الماء كجم', 'الارتفاع كلفن', 'الجهد', 'التيار'], [[String(m), String(dT), String(V), String(I)]], [[String(m), String(dT), String(V), String(I)]])
      : fKind === 'pie'
        ? H.figPie(`Kettle Thermal Input Breakdown #${k}`, `طاقة التسخين الحرارية ${k}`, [{ label: `Water Heat ${Qkj} kJ`, value: Qkj }, { label: 'Loss 0.5 kJ', value: 0.5 }], [{ label: `حرارة الماء ${Qkj} كيلوجول`, value: Qkj }, { label: 'فقد مهمل', value: 0.5 }])
        : {};
    const midEn = k % 2 === 0
      ? `an electric immersion heater drawing \\(${I}\\text{ A}\\) at \\(${V}\\text{ V}\\) transfers 100% of its electrical power to warm \\(${m}\\text{ kg}\\) of water (\\(c = 4200\\text{ J/kg}\\cdot\\text{K}\\)) by \\(${dT}\\text{ K}\\)`
      : `delivering \\(${I}\\text{ A}\\) from a \\(${V}\\text{ V}\\) line with negligible heat loss, a coil raises \\(${m}\\text{ kg}\\) of water (\\(c = 4200\\text{ J/kg}\\cdot\\text{K}\\)) by \\(${dT}\\text{ K}\\)`;
    const midAr = k % 2 === 0
      ? `يسخن سخان غاطس يسحب تياراً \\(${I}\\text{ A}\\) عند جهد \\(${V}\\text{ V}\\) كمية \\(${m}\\text{ kg}\\) من الماء (\\(c = 4200\\text{ J/kg}\\cdot\\text{K}\\)) لرفع حرارتها \\(${dT}\\text{ K}\\) دون فقد`
      : `بقدرة كهربائية ناتجة عن تيار \\(${I}\\text{ A}\\) وجهد \\(${V}\\text{ V}\\) دون فقد حراري، ترتفع حرارة \\(${m}\\text{ kg}\\) من الماء (\\(c = 4200\\)) بمقدار \\(${dT}\\text{ K}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the heating time required', '\\(\\text{s}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الزمن اللازم للتسخين', '\\(\\text{s}\\)')}`,
      val: tSec,
      alts: makeUniqueAlts(tSec, [roundNice(tSec * 2, 1), roundNice((V * I) / 100, 1), tSec + 15, Math.max(5, tSec - 10)]),
      solEn: `Equate electrical energy \\(V I t\\) to thermal heat \\(m c \\Delta T\\): \\(t = \\frac{(${m})(4200)(${dT})}{(${V})(${I})} = ${tSec}\\text{ s}\\).`,
      solAr: `بمساواة الطاقة الكهربائية بالحرارة المكتسبة: \\(t = \\frac{(${m})(4200)(${dT})}{(${V})(${I})} = ${tSec}\\text{ s}\\).`,
      hintsEn: ['Calculate thermal energy Q = m c ΔT in Joules.', 'Calculate electrical power P = V I in Watts.', 'Divide thermal energy Q by electrical power P.'],
      hintsAr: ['احسب الحرارة اللازمة بالجول عبر \\(Q = mc\\Delta T\\).', 'احسب القدرة الكهربائية \\(P = VI\\).', 'اقسم الطاقة الحرارية على القدرة الكهربائية.'],
      sympy_cert: makeExactCert(`(sp.Rational(${Math.round(m * 10)},10) * 4200 * (${dT})) / ((${V}) * (${I}))`, tSec),
      ...fig,
    }, 'elec-heat');
  }

  // Conceptual (40: 14E, 13M, 13H)
  const concepts = [
    ['easy', 'What happens to the electrostatic force between two point charges if their separation distance triples?', 'ماذا يحدث للقوة الكهربائية بين شحنتين نقطيتين إذا تضاعفت المسافة بينهما ٣ مرات؟', 'The force decreases to one-ninth (1/9)', 'تقل القوة إلى التسع (1/9)', [['The force drops to one-third', 'تقل إلى الثلث'], ['The force triples', 'تتضاعف ٣ مرات'], ['The force increases nine-fold', 'تتضاعف ٩ مرات']], 'By Coulomb’s inverse-square law F ∝ 1/r², tripling r divides force by 3² = 9.', 'تتناسب قوة كولوم عكسياً مع مربع المسافة؛ لذا تقل بمقدار ١/٣² = ١/٩.', ['Apply Coulomb inverse-square law F ∝ 1/r².', 'طبق قانون التربيع العكسي لكولوم.', '1 / 3² = 1/9.']],
    ['easy', 'Which SI unit measures electric potential difference (voltage)?', 'ما الوحدة الدولية لقياس فرق الجهد الكهربائي؟', 'Volt (equal to 1 Joule per Coulomb)', 'الفولت (ويكافئ جولاً واحداً لكل كولوم)', [['Ampere (Coulomb per second)', 'الأمبير'], ['Ohm (Volt per Ampere)', 'الأوم'], ['Farad (Coulomb per Volt)', 'الفاراد']], 'Voltage measures electrostatic potential energy per unit charge: 1 V = 1 J/C.', 'الجهد يقيس الشغل أو طاقة الوضع الكهربائية لكل وحدة شحنة: ١ فولت = ١ جول/كولوم.', ['Recall V = W / q.', 'تذكر تعريف الجهد كطاقة لكل كولوم.', 'Joule / Coulomb = Volt.']],
    ['easy', 'How do electric field lines point near an isolated positive point charge vs a negative point charge?', 'كيف تتجه خطوط المجال الكهربائي حول شحنة نقطية موجبة منفردة مقارنة بسالبة؟', 'Radially outward away from positive; radially inward toward negative', 'خارجية قطرياً من الموجبة، وداخلية قطرياً نحو السالبة', [['Radially inward toward positive; outward from negative', 'داخلية للموجبة وخارجية للسالبة'], ['Circular loops circling both charges', 'حلقات دائرية حولهما'], ['Strictly parallel horizontal lines', 'خطوط متوازية فقط']], 'Electric field direction matches the force felt by a small positive test charge: repelled away from +, pulled toward −.', 'اتجاه المجال هو اتجاه القوة المؤثرة في شحنة اختبار موجبة؛ فتتنافر عن الموجب وتنجذب نحو السالب.', ['Place an imaginary positive test charge nearby.', 'تخيل شحنة اختبار موجبة قرب الشحنة المصدر.', 'Like repels (+ away); opposite attracts (− in).']],
    ['easy', 'When two unequal resistors are wired in SERIES across a battery, which quantity MUST be identical for both?', 'عند توصيل مقاومتين غير متساويتين على التوالي ببطارية، ما الكمية التي يجب أن تتساوى فيهما معاً؟', 'Electric current I passing through both', 'شدة التيار الكهربائي المار في كلتيهما', [['Voltage drop across each resistor', 'فرق الجهد عبر كل منهما'], ['Power dissipated by each resistor', 'القدرة المستهلكة في كل منهما'], ['Electric resistance in Ohms', 'مقدار المقاومة']], 'Charge has only a single continuous path in series, so current I is identical everywhere while voltage divides proportionally to R.', 'في التوالي لا يوجد إلا مسار واحد للتيار فيمر فيهما التيار نفسه تماماً بينما يتجزأ الجهد.', ['Follow electron flow along a single unbranched wire.', 'تتبع مسار الإلكترونات في سلك واحد غير متفرع.', 'Series = shared current; Parallel = shared voltage.']],
    ['easy', 'In any parallel resistive branch setup connected to an ideal DC source, which electrical measurement stays uniform across every separate branch?', 'عند توصيل مقاومتين غير متساويتين على التوازي ببطارية، ما الكمية التي تتساوى فيهما معاً؟', 'Voltage (potential difference) across each branch', 'فرق الجهد الكهربائي على طرفي كل منهما', [['Branch electric current I', 'تيار كل فرع'], ['Heat power dissipated', 'القدرة الحرارية'], ['Drift electron speed', 'سرعة الانجراف']], 'Parallel branches connect directly between the same two shared equipotential nodes, fixing equal ΔV across each.', 'تصل فروع التوازي بين النقطتين نفسيهما فيتساوى فرق الجهد على كل فرع ويتجزأ التيار.', ['Check nodes at both ends of parallel branches.', 'انظر إلى نقطتي التفرع المشتركتين.', 'Parallel = equal V.']],
    ['easy', 'Which physical parameter does NOT change when you charge or discharge an ideal parallel-plate capacitor at fixed geometry?', 'أي خاصية للمكثف متوازي اللوحين تبقى ثابتة عندما تغير شحنته أو جهده مع ثبات أبعاده؟', 'Its capacitance C = ε₀ A / d', 'سعته الكهربائية (\\(C = \\varepsilon_0 A/d\\))', [['Stored charge Q on the plates', 'الشحنة المختزنة'], ['Electric field E inside the gap', 'المجال الكهربائي'], ['Stored energy U between plates', 'الطاقة المختزنة']], 'Capacitance depends solely on geometric plate area, separation gap, and dielectric permittivity—not on applied voltage.', 'السعة خاصية هندسية ومادية تعتمد على المساحة والمسافة والعازل فقط ولا تتغير بتغير الجهد.', ['Inspect C = κ ε₀ A / d.', 'تحقق من العوامل التي تحدد السعة.', 'Q and V change together in constant ratio C = Q/V.']],
    ['easy', 'How does adding more parallel appliances to a household 120 V wall circuit affect total resistance and main breaker current?', 'كيف يؤثر توصيل أجهزة إضافية على التوازي في الدائرة المنزلية على المقاومة الكلية والتيار الرئيسي؟', 'Total equivalent resistance drops while total main current increases', 'تقل المقاومة الكلية المكافئة ويزداد التيار الكلي المسحوب', [['Both total resistance and current increase', 'تزداد المقاومة والتيار معاً'], ['Total resistance rises while current drops', 'تزيد المقاومة ويقل التيار'], ['Main current stays unchanged', 'يثبت التيار الرئيسي']], 'Each parallel branch opens an extra current pathway, lowering net resistance and drawing higher total current from the breaker.', 'كل جهاز على التوازي يفتح مساراً إضافياً للتيار؛ فتقل المقاومة المكافئة ويرتفع التيار الرئيسي.', ['Think of adding extra toll lanes on a highway.', 'تشبه إضافة مسارات إضافية لتدفق السيارات.', 'More parallel paths → lower R_eq → higher I.']],
    ['easy', 'Where does excess static charge reside on an isolated solid copper sphere in electrostatic equilibrium?', 'أين تتوزع الشحنة الكهربائية الفائضة على كرة نحاسية مصمتة في حالة الاتزان الساكن؟', 'Exclusively on the outer exterior surface', 'على السطح الخارجي للكرة فقط', [['Uniformly throughout the entire interior volume', 'بانتظام داخل حجم الكرة'], ['Concentrated tightly at the dead center', 'متركزة عند المركز'], ['Along a single equatorial ring', 'في حلقة استوائية واحدة']], 'Like charges repel as far apart as possible inside a conductor, migrating to the exterior surface until interior field E = 0.', 'تتنافر الشحنات المتماثلة إلى أبعد مسافة ممكنة داخل الموصل فتستقر على السطح الخارجي لينعدم المجال بالداخل.', ['Mutual repulsion pushes mobile charges outward.', 'التنافر المتبادل يدفع الشحنات الحرة لأقصى الخارج.', 'Interior field inside an equilibrium conductor is zero.']],
    ['easy', 'What prevents a household circuit breaker from allowing wiring to overheat and ignite?', 'كيف يحمي قاطع الدائرة الكهربائية المنزلي الأسلاك من السخونة الزائدة والحرائق؟', 'It opens (trips) the circuit in series whenever total current exceeds a safe threshold', 'يفتح الدائرة الكهربائية المتصل بها على التوالي فور تجاوز التيار للحد الآمن', [['It lowers wall voltage down to 12 V', 'يخفض الجهد إلى ١٢ فولت'], ['It absorbs excess electrons into Earth continuously', 'يمتص الإلكترونات الزائدة للأرض'], ['It reverses current from AC to DC', 'يحول التيار إلى مستمر']], 'Wired in series with the main feed, a breaker trips open when total parallel draw creates dangerous I²R wire heating.', 'يُوصل القاطع على التوالي في خط التغذية الرئيسي ليفصل التيار فوراً عند تجاوز الأمبير المقرر.', ['Breakers protect against overcurrent heating I²R.', 'القاطع يفصل المسار عند ارتفاع شدة التيار عن المسموح.', 'Must be wired in series to cut total current.']],
    ['easy', 'What happens to the resistance of a typical metallic copper wire when its temperature increases significantly?', 'ماذا يحدث لمقاومة سلك نحاسي معدني نموذجي عند ارتفاع درجة حرارته بشكل ملحوظ؟', 'Resistance increases due to more vigorous lattice vibrations scattering electrons', 'تزداد المقاومة لشدة اهتزاز ذرات الشبكة البلورية وزيادة تصادم الإلكترونات', [['Resistance decreases to zero', 'تقل المقاومة للصفر'], ['Resistance stays strictly constant', 'تبقى ثابتة تماماً'], ['Copper turns into an insulator immediately', 'يتحول فوراً إلى عازل']], 'Thermal agitation of positive metal ions increases collision frequency against drifting conduction electrons, raising resistivity.', 'زيادة الحرارة تزيد سعة اهتزاز الذرات فتزداد إعاقة حركة الإلكترونات الحرة وترتفع المقاومة.', ['Contrast metals (higher T → higher R) with semiconductors.', 'قارن المعادن بأشباه الموصلات عند التسخين.', 'Hotter metal lattice = more electron scattering.']],
    ['easy', 'Which physical rule directly expresses conservation of electric charge at any circuit junction?', 'أي قانون فيزيائي يعبر مباشرة عن حفظ الشحنة الكهربائية عند أي نقطة تفرع في الدائرة؟', 'Kirchhoff’s Junction Rule (Σ I_in = Σ I_out)', 'قاعدة كيرشوف للوصلة (مجموع التيارات الداخلة يساوي الخارجة)', [['Kirchhoff’s Loop Rule (Σ ΔV = 0)', 'قاعدة الحلقة للجهد'], ['Ohm’s proportionality law', 'قانون أوم'], ['Coulomb’s force law', 'قانون كولوم']], 'Because charge cannot accumulate or vanish at a wire node, entering current per second equals exiting current per second.', 'لا تتراكم الشحنات ولا تفنى عند العقد؛ لذا فإن معدل دخولها (التيار الداخل) يساوي معدل خروجها.', ['Check what conservation law backs Kirchhoff’s current rule.', 'ما مبدأ الحفظ الكامن وراء قاعدة الوصلة؟', 'Current = charge flow per second.']],
    ['easy', 'Which physical conservation law underlies Kirchhoff’s Loop Rule (Σ ΔV = 0 around any closed circuit loop)?', 'ما قانون الحفظ الأساسي الذي تقوم عليه قاعدة كيرشوف للحلقة المغلقة؟', 'Conservation of energy', 'قانون حفظ الطاقة', [['Conservation of electric charge', 'حفظ الشحنة الكهربائية'], ['Conservation of linear momentum', 'حفظ الزخم الخطي'], ['Conservation of magnetic flux', 'حفظ التدفق المغناطيسي']], 'Potential difference equals energy per unit charge; returning to the starting node must leave net potential energy change zero.', 'فرق الجهد يمثل طاقة لكل وحدة شحنة؛ والعودة للنقطة نفسها في مسار مغلق تساوي تغير الطاقة الكلي بالصفر.', ['Relate voltage to potential energy per Coulomb.', 'اربط الجهد بطاقة الوضع الكهربائية.', 'Closed loop return → zero net ΔU/q.']],
    ['easy', 'How do electric potential lines (equipotential surfaces) always orient relative to electric field vectors?', 'كيف تتجه أسطح تساوي الجهد دائماً بالنسبة لخطوط المجال الكهربائي؟', 'Strictly perpendicular (90°) everywhere', 'متعامدة دائماً (بزاوية ٩٠°) في كل نقطة', [['Parallel along the same direction', 'موازية لها في الاتجاه نفسه'], ['Tilted at 45° near flat plates', 'مائلة بزاوية ٤٥°'], ['Tangent only at positive charges', 'مماسية عند الشحنات فقط']], 'Moving a charge along a constant-voltage surface requires zero work W = q E d cos θ = 0, forcing E ⊥ equipotential.', 'نقل شحنة على سطح تساوي الجهد لا يبذل شغلاً؛ لذا يجب أن يتعامد المجال الكهربائي مع السطح.', ['Work along equipotential ΔV = 0 requires cos θ = 0.', 'الشغل على سطح تساوي الجهد صفر فالقوة عمودية.', 'E ⊥ equipotential everywhere.']],
    ['easy', 'If a neutral glass rod becomes positively charged by rubbing with silk, what actually transferred between them?', 'عند شحن ساق زجاجية متعادلة بشحنة موجبة بدلكها بالحرير، ما الجسيمات التي انتقلت فعلياً؟', 'Negatively charged electrons transferred from the glass rod onto the silk', 'انتقلت إلكترونات سالبة الشحنة من ساق الزجاج إلى قطعة الحرير', [['Positive protons moved from silk into glass', 'انتقلت بروتونات موجبة من الحرير إلى الزجاج'], ['Neutrons decayed into protons inside glass', 'تحولت نيوترونات إلى بروتونات'], ['Positive ions evaporated from the rod', 'تبخرت أيونات موجبة']], 'Protons remain locked inside atomic nuclei; solid charging occurs strictly via mobile surface electron transfer.', 'البروتونات ثابتة داخل الأنوية ولا تتحرك؛ التكهرب بالدلك ينتج عن انتقال الإلكترونات السالبة فقط.', ['Only electrons move freely between solid insulators.', 'الإلكترونات وحدها القادرة على الانتقال في الأجسام الصلبة.', 'Losing negative electrons leaves net positive charge.']],
    ['medium', 'An isolated charged parallel-plate capacitor is DISCONNECTED from its battery, and its plates are pulled twice as far apart. What happens to voltage and stored energy?', 'فُصل مكثف مشحون عن البطارية ثم بُعد لوحاه إلى ضعف المسافة الأصلية. ماذا يحدث لفرق الجهد والطاقة المختزنة؟', 'Both voltage and stored energy DOUBLE (because Q stays fixed while C halves)', 'يتضاعف كل من الجهد والطاقة المختزنة مرتين لثبات الشحنة ونقصان السعة للنصف', [['Both voltage and energy stay unchanged', 'يبقى الجهد والطاقة ثابتين'], ['Voltage halves while energy drops to half', 'يقل الجهد والطاقة للنصف'], ['Voltage doubles while energy stays unchanged', 'يتضاعف الجهد وتثبت الطاقة']], 'Disconnected plates trap constant charge Q; doubling gap d halves C = ε₀A/d, so V = Q/C and U = Q²/(2C) both double (your hand supplied mechanical pull work!).', 'انفصال البطارية يثبت الشحنة، ومضاعفة المسافة تخفض السعة للنصف فيتضاعف الجهد والطاقة بمقدار شغل اليد الساحبة.', ['Check Q fixed → C halves → V = Q/C and U = Q²/(2C).', 'ثبّت الشحنة وتأمل أثر تضاعف المسافة على السعة ثم الجهد والطاقة.', 'Pulling attracting plates apart adds energy.']],
    ['medium', 'Now keep the capacitor CONNECTED to the battery while pulling its plates twice as far apart. What happens to stored charge and energy?', 'الآن بقي المكثف متصلاً بالبطارية أثناء إبعاد لوحيه إلى ضعف المسافة. كيف تتغير الشحنة والطاقة المختزنة؟', 'Both stored charge Q and energy U DROP TO HALF (because V stays fixed while C halves)', 'تنخفض كل من الشحنة والطاقة المختزنة إلى النصف لثبات الجهد ونقصان السعة للنصف', [['Both Q and U double', 'تتضاعفان مرتين'], ['Q stays constant while U doubles', 'تثبت الشحنة وتتضاعف الطاقة'], ['Both remain completely invariant', 'تبقى القيمتان ثابتتين']], 'Connected battery locks voltage V constant while doubling d halves C; therefore Q = CV and U = ½ CV² both halve.', 'بقاء البطارية يثبت الجهد، وهبوط السعة للنصف يقلل الشحنة والطاقة إلى النصف.', ['Check V fixed → C halves → Q = C V and U = ½ C V².', 'ثبّت الجهد وتأمل أثر هبوط السعة للنصف.', 'Constant V vs constant Q reverse the scaling!']],
    ['medium', 'How does electric field strength inside a hollow uniformly charged spherical metal shell compare to the electric potential inside?', 'كيف يُقارن المجال الكهربائي داخل قشرة معدنية كروية مجوفة مشحونة بالجهد الكهربائي داخلها؟', 'Electric field is ZERO everywhere inside, while electric potential is CONSTANT and nonzero (kQ/R)', 'المجال الكهربائي صفر في كل الداخل بينما الجهد الكهربائي ثابت وغير صفري ومساوٍ لجهد السطح', [['Both electric field and potential equal zero inside', 'كلاهما يساوي صفراً'], ['Electric field peaks at center while potential is zero', 'المجال أعظمي والجهد صفر'], ['Both vary inversely as 1/r² inside', 'يتغيران عكسياً مع مربع البعد']], 'By Gauss’s law zero enclosed charge gives E = 0 throughout the cavity, so no work is needed to move inside and V stays constant at surface value kQ/R.', 'ينعدم المجال لخلو الداخل من الشحنة وفق جاوس، ولانعدام الشغل عند نقل شحنة بالداخل يثبت الجهد عند قيمة السطح.', ['Apply Gauss’s law inside hollow conductor.', 'طبق قانون جاوس داخل الموصل المجوف.', 'Zero E means V has zero spatial slope → constant V.']],
    ['medium', 'Two identical lightbulbs are connected in SERIES to an ideal battery. If you rewire the same two bulbs in PARALLEL to the same battery, how does total circuit brightness compare?', 'وُصل مصباحان متماثلان على التوالي ببطارية مثالية، ثم أُعيد توصيلهما على التوازي بالبطارية نفسها. كيف تقارن الإضاءة الكلية؟', 'Total power (brightness) becomes FOUR TIMES brighter in parallel', 'تزداد القدرة الكلية (السطوع) أربع مرات في توصيل التوازي', [['Twice as bright in parallel', 'تتضاعف مرتين فقط'], ['Four times dimmer in parallel', 'تقل أربع مرات'], ['Identical brightness in both circuits', 'تتساوى الإضاءة تماماً']], 'Series resistance is 2R (P = V²/2R); parallel resistance is R/2 (P = V²/(R/2) = 2V²/R), giving 4× total power!', 'المقاومة المكافئة في التوازي ربع مقاومتها في التوالي؛ ومع ثبات الجهد تتضاعف القدرة \\(V^2/R_{eq}\\) أربع مرات.', ['Compare R_series = 2R vs R_parallel = R/2 in P = V² / R_eq.', 'قارن المقاومة المكافئة في الحالتين داخل \\(P = V^2/R\\).', '(1 / 0.5) / (1 / 2) = 4.']],
    ['medium', 'Three identical resistors are wired in parallel across an ideal battery. If one resistor burns out and opens its branch, what happens to current in the OTHER two resistors?', 'ثلاث مقاومات متماثلة موصولة على التوازي ببطارية مثالية. إذا احترقت إحداها وانقطع فرعها، فماذا يحدث للتيار في المقاومتين الأخريين؟', 'Current in each remaining resistor stays unchanged while total battery current drops by 1/3', 'يبقى التيار في كل مقاومة متبقية ثابتاً بينما ينخفض التيار الكلي للبطارية بمقدار الثلث', [['Current in the remaining two increases by 50%', 'يزداد التيار في كل منهما ٥٠٪'], ['Current in all branches drops to zero', 'ينعدم التيار في الدائرة'], ['Remaining currents drop by one-third too', 'ينخفض التيار في كل فرع للثلث']], 'With an ideal zero-internal-resistance battery, node voltage V stays locked across each remaining branch, keeping I = V/R unchanged.', 'لأن البطارية المثالية تثبت فرق الجهد على الفروع المتبقية فلا يتغير تيار أي فرع سليم، إنما يقل التيار الكلي فقط.', ['Check whether branch voltage V changes on an ideal battery.', 'هل يتغير فرق الجهد على الفرعين السليمين؟', 'Independent parallel branches keep same V/R.']],
    ['medium', 'Why do high-voltage cross-country power lines transmit electricity at hundreds of kilovolts rather than 220 V?', 'لماذا تُنقل الطاقة الكهربائية عبر خطوط الضغط العالي بمئات الكيلوفولتات بدلاً من ٢٢٠ فولت؟', 'Higher voltage lowers transmission current I = P/V, slashing wire I²R resistive heat losses dramatically', 'لأن رفع الجهد يقلل شدة التيار المنقول بنفس القدرة مما يخفض الفقد الحراري \\(I^2 R\\) في الأسلاك بدرجة كبيرة', [['Higher voltage reduces wire resistance Ω/km', 'يقلل الجهد مقاومة الأسلاك'], ['Electrons move faster at high voltage so friction drops', 'تسرع الإلكترونات دون احتكاك'], ['Transformers only accept AC above 100 kV', 'المحولات لا تعمل عند جهد منخفض']], 'For fixed power P = VI, raising V tenfold cuts current tenfold and reduces Joule wire loss I²R by 100×.', 'لنقل نفس القدرة يقلل رفع الجهد بمقدار ١٠ أمثال شدة التيار إلى العشر؛ فتتراجع الخسارة الحرارية مئة ضعف.', ['Check P_loss = I² R_line where I = P_delivered / V.', 'تحقق من الفقد الحراري بدلالة التيار عند ثبات القدرة المنقولة.', 'I² drops sharply when V rises.']],
    ['medium', 'An electron enters a uniform electric field pointing straight EAST. Which direction does the electrostatic force accelerate the electron?', 'يدخل إلكترون منطقة مجال كهربائي منتظم يتجه نحو الشرق تماماً. في أي اتجاه يتسارع الإلكترون بتأثير القوة الكهربائية؟', 'Straight WEST (opposite the electric field vector)', 'نحو الغرب تماماً (عكس اتجاه خطوط المجال الكهربائي)', [['Straight EAST along the field', 'نحو الشرق مع المجال'], ['Straight NORTH perpendicular to field', 'نحو الشمال عمودياً'], ['Zero force if the electron starts moving fast', 'تنعدم القوة']], 'By F⃗ = q E⃗, negative charge q = −e flips force opposite to field direction E⃗.', 'لأن شحنة الإلكترون سالبة، تكون القوة المؤثرة عليه معاكسة لاتجاه المجال الكهربائي دائماً.', ['Apply F⃗ = q E⃗ with q < 0.', 'طبق \\(\\vec{F} = q\\vec{E}\\) مع إشارة الإلكترون السالبة.', 'Negative charge accelerates opposite to E⃗.']],
    ['medium', 'What happens to a battery’s measured terminal voltage V_t as it delivers larger and larger current I to a heavy starter motor?', 'كيف يتغير الجهد الطرفي المقاس للبطارية كلما سُحب منها تيار أكبر لتشغيل محرك؟', 'Terminal voltage drops linearly (V_t = EMF − I r) due to internal resistance voltage loss', 'ينخفض الجهد الطرفي خطياً بسبب هبوط الجهد عبر المقاومة الداخلية للبطارية', [['Terminal voltage rises above open-circuit EMF', 'يرتفع فوق القوة الدافعة'], ['Terminal voltage stays strictly constant', 'يبقى ثابتاً تماماً'], ['Internal resistance drops to zero under load', 'تنعدم المقاومة الداخلية']], 'Real batteries contain internal resistance r; heavier current increases internal drop Ir, leaving less terminal voltage across posts.', 'البطارية الحقيقية لها مقاومة داخلية تستهلك جهداً مقداره Ir يزداد بازدياد التيار المسحوب.', ['Use V_t = ε − I r as I grows.', 'تحقق من معادلة الجهد الطرفي مع زيادة التيار.', 'Headlights dim while cranking car starter!']],
    ['medium', 'How does adding a third resistor in PARALLEL change the total current drawn from a constant-voltage battery?', 'كيف يتغير التيار الكلي المسحوب من بطارية ثابتة الجهد عند إضافة مقاومة ثالثة على التوازي؟', 'Total current increases because equivalent resistance decreases', 'يزداد التيار الكلي لأن المقاومة المكافئة تقل', [['Total current decreases because voltage splits', 'يقل التيار الكلي'], ['Total current stays unchanged', 'يثبت التيار'], ['Total current drops to zero', 'ينعدم التيار']], 'Parallel connection always lowers R_eq below the smallest resistor, raising I = V/R_eq.', 'إضافة فرع توازي جديد يخفض المقاومة الكلية فيزداد التيار المسحوب من المصدر.', ['Parallel branches reduce R_eq.', 'التوصيل على التوازي يخفض المقاومة المكافئة.', 'Lower R_eq at constant V → higher total I.']],
    ['medium', 'Why do real digital voltmeters need extremely HIGH internal resistance while ammeters need extremely LOW internal resistance?', 'لماذا تُصمم أجهزة الفولتميتر بمقاومة داخلية ضخمة جداً بينما تُصمم أجهزة الأميتر بمقاومة داخلية متناهية الصغر؟', 'Parallel voltmeters must draw negligible current; series ammeters must cause negligible voltage drop', 'لأن الفولتميتر يوصّل على التوازي فلا يصح أن يسحب تياراً، والأميتر على التوالي فلا يصح أن يسبب هبوطاً في الجهد', [['Voltmeters amplify current while ammeters amplify voltage', 'لتكبير القراءات'], ['Both meters are always wired in series', 'لأنهما يوصلان على التوالي معاً'], ['High resistance prevents battery reversal', 'لمنع انعكاس القطبية']], 'Ideal parallel voltmeters act like open paths (R → ∞) and ideal series ammeters act like lossless wires (R → 0) so neither alters the measured circuit.', 'الجهاز المثالي لا يغيّر الدائرة المقاسة: التوازي يحتاج مقاومة لا نهائية والتوالي يحتاج مقاومة صفرية.', ['Match connection mode (parallel vs series) to minimal disturbance.', 'اربط طريقة التوصيل بعدم التشويش على الدائرة.', 'Parallel → huge R; Series → tiny R.']],
    ['medium', 'In a charging RC circuit connected to a DC battery at t = 0 with an uncharged capacitor, what are the initial current and final steady-state current?', 'في دائرة RC تُوصل ببطارية عند الزمن صفر ومكثفها غير مشحون، ما قيمة التيار لحظة الغلق وما قيمته بعد زمن طويل؟', 'Initial current is maximum (I = ε/R); final steady-state current drops to zero', 'التيار الابتدائي أعظمي (\\(\\mathcal{E}/R\\))، وبعد اكتمال الشحن ينخفض إلى الصفر', [['Initial current is zero; final current equals ε/R', 'يبدأ صفراً وينتهي أعظمياً'], ['Current stays constant at ε/R forever', 'يثبت دائماً'], ['Initial current is infinite even with resistor R', 'يكون لا نهائياً']], 'Uncharged capacitor has ΔV_C = 0 at t = 0 so full ε drops across R (I_0 = ε/R); once fully charged to ε, current stops.', 'عند البداية يكون جهد المكثف صفراً فيمر أقصى تيار، وعند امتلاء الشحنة يتساوى جهده مع البطارية فيتوقف التيار.', ['Check V_C(0) = 0 vs V_C(∞) = ε.', 'تحقق من جهد المكثف عند البداية وعند الاستقرار.', 'Full capacitor blocks steady DC current.']],
    ['medium', 'Why is it safer to sit inside a metal car cabin during a lightning storm than standing under an open tree?', 'لماذا يكون البقاء داخل هيكل سيارة معدني أكثر أماناً أثناء عاصفة رعدية من الوقوف في العراء؟', 'The conductive metal body acts as a Faraday cage guiding charge around the exterior while interior E = 0', 'لأن الهيكل المعدني يعمل كقفص فاراداي يمرر الشحنات على السطح الخارجي ويبقي المجال بالداخل صفراً', [['Rubber tires completely isolate millions of volts across air', 'الإطارات المطاطية تمنع الصاعقة'], ['Car cabins create an upward magnetic shield', 'المقصورة تولد درعاً مغناطيسياً'], ['Metal reflects electric charge away into clouds', 'المعدن يعكس الشحنة للسحاب']], 'Lightning easily jumps air gaps past tires, but the continuous steel body conducts current safely along the outside skin with zero interior electric field.', 'يمرر المعدن الموصل التيار الهائل على سطحه الخارجي نحو الأرض تاركاً المجال الكهربائي داخل المقصورة صفراً.', ['Remember Faraday cage electrostatic shielding.', 'تذكر مبدأ الحماية الكهروستاتيكية (قفص فاراداي).', 'Rubber tires do not stop lightning bolts that already crossed miles of air!']],
    ['medium', 'What happens to the electrostatic potential energy of two NEGATIVE point charges as you push them closer together?', 'ماذا يحدث لطاقة الوضع الكهربائية لشحنتين نقطيتين سالبتين عند تقريبهما قسراً من بعضهما؟', 'Potential energy INCREASES positively because positive external work is required against repulsion', 'تزداد طاقة الوضع الكهربائية لأن تقريبهما يتطلب بذل شغل موجب ضد التنافر', [['Potential energy becomes negative and decreases', 'تتناقص طاقة الوضع وتصبح سالبة'], ['Potential energy stays zero for like charges', 'تبقى صفراً'], ['Charges attract spontaneously releasing energy', 'تتجاذبان تلقائياً']], 'Because (−q₁)(−q₂) > 0, potential energy U = k q₁ q₂ / r is positive and climbs higher as r shrinks.', 'شحنتان سالبتان تتنافران كالموجبتين تماماً؛ وحاصل ضربهما موجب فتزداد طاقة الوضع كلما قلت المسافة.', ['Check sign of U = k q1 q2 / r when both q1, q2 < 0.', 'تحقق من إشارة حاصل ضرب الشحنتين السالبتين في قانون طاقة الوضع.', '(−) × (−) = (+) repulsive energy!']],
    ['hard', 'Three identical lightbulbs A, B, and C sit in a circuit: A is in series with the battery, while B and C sit in parallel with each other downstream. If C is unscrewed, how does A’s brightness change?', 'ثلاثة مصابيح متماثلة: المصباح A على التوالي مع البطارية، ويتبعه المصباحان B و C على التوازي. إذا أُزيل المصباح C، كيف تتغير إضاءة المصباح A؟', 'Bulb A becomes DIMMER because removing a parallel branch increases total circuit resistance and cuts battery current', 'تخفت إضاءة المصباح A لأن فتح فرع التوازي يرفع المقاومة الكلية للدائرة فيقل التيار الرئيسي', [['Bulb A glows brighter because more current enters it', 'تزداد إضاءة A'], ['Bulb A stays unchanged', 'تبقى إضاءة A ثابتة'], ['Bulb A turns completely off', 'ينطفئ A تماماً']], 'Initially R_tot = R + R/2 = 1.5 R; removing C raises R_tot to R + R = 2 R, reducing main current through A by 25%!', 'إزالة فرع توازي ترفع المقاومة الكلية من ١٫٥R إلى ٢R فينخفض التيار الكلي المار في A ويخفت سطوعه.', ['Compute total resistance before (1.5 R) and after (2.0 R).', 'احسب المقاومة المكافئة للدائرة قبل نزع C وبعده.', 'Higher R_tot → smaller main current through series bulb A.']],
    ['hard', 'In that exact same circuit (A in series with parallel B || C), when C is unscrewed, how does remaining parallel bulb B’s brightness change?', 'في الدائرة نفسها (المصباح A على التوالي مع التوازي B و C)، عند إزالة المصباح C، كيف تتغير إضاءة المصباح المتبقي B؟', 'Bulb B becomes BRIGHTER because A takes a smaller voltage drop, leaving larger voltage across B', 'تزداد إضاءة المصباح B لأن انخفاض تيار الدائرة يقلل هبوط الجهد على A فيرتفع الجهد الواصل إلى B', [['Bulb B gets dimmer along with A', 'تخفت إضاءة B مثل A'], ['Bulb B stays unchanged', 'تثبت إضاءة B'], ['Bulb B turns off immediately', 'ينطفئ B فوراً']], 'Before: B and C shared R/2 (voltage split V/3 across B, 2V/3 across A). After: A and B share equal R (voltage splits V/2 across B > V/3)!', 'قبل الإزالة كان هبوط الجهد على A ثلثي الجهد الكلي وعلى التوازي الثلث؛ بعد الإزالة يتساوى المصباحان فيأخذ B نصف الجهد فيزداد سطوعه.', ['Use V_B = V_batt − I R_A when main current I decreases.', 'تحقق من جهد المصباح B باستخدام \\(V_B = V_{batt} - I R_A\\).', 'Smaller I → smaller V_A → larger V_B!']],
    ['hard', 'Four point charges of equal magnitude (+Q, +Q, −Q, −Q) sit at the four corners of a square. What is the electric potential V at the exact center if like signs sit on opposite corners vs adjacent corners?', 'أربع شحنات متساوية المقدار (+Q, +Q, −Q, −Q) عند رؤوس مربع. ما قيمة الجهد الكهربائي V عند مركز المربع في الحالتين؟', 'Potential V is ZERO in every corner arrangement, whereas electric field E⃗ is zero only when like signs sit on opposite corners', 'الجهد الكهربائي عند المركز صفر في جميع الترتيبات، بينما ينعدم المجال الكهربائي فقط عند وضع المتشابهتين قطرياً', [['Both V and E are zero in all arrangements', 'ينعدمان معاً في كل الترتيبات'], ['V is nonzero if like charges are adjacent', 'الجهد غير صفري عند التجاور'], ['E is always zero at the center', 'المجال صفر دائماً في المركز']], 'Scalar potential sums k(+Q + Q − Q − Q)/r = 0 regardless of order, whereas vector fields cancel at center only when opposing diagonal pairs balance symmetrically.', 'الجهد كمية قياسية يجمع جبرياً فيساوي صفراً دائماً، أما المجال فمتجه يتطلب تناظراً قطرياً لكي يتلاشى.', ['Contrast scalar sum V = Σ kq/r with vector sum E⃗.', 'فرق بين الجمع القياسي للجهد والجمع المتجهي للمجال.', 'Scalars ignore direction; vectors cancel diagonally.']],
    ['hard', 'An electric dipole sits inside a uniform horizontal electric field pointing right, tilted at 30° to the field. What are the net force and net torque on the dipole?', 'ثنائي قطب كهربائي موضوع بزاوية ٣٠° داخل مجال كهربائي منتظم متجه لليمين. ما مقدار القوة المحصلة والعزم المحصل عليه؟', 'Net translational force is ZERO, while a nonzero restoring torque twists it toward alignment with the field', 'القوة الانتقالية المحصلة تساوي صفراً، بينما يؤثر عليه عزم دوران يديره ليصطف مع المجال', [['Both net force and torque are nonzero', 'كلاهما غير صفري'], ['Both net force and torque equal zero', 'كلاهما صفر'], ['Net force pushes right while torque equals zero', 'قوة لليمين وعزم صفر']], 'In a uniform field, equal opposite forces +qE and −qE sum to zero net force while creating a couple torque pE sin 30°.', 'في المجال المنتظم تتساوى القوتان على قطبي ثنائي القطب وتتعاكسان فمحصلتهما صفر، لكنهما تولدان عزماً يدوّره.', ['Check F_net = (+q − q)E vs τ = p E sin θ.', 'قارن القوة المحصلة بعزم الازدواج في مجال منتظم.', 'Equal opposite forces on offset ends = pure torque!']],
    ['hard', 'Why does connecting two capacitors C₁ (charged to V₀) and C₂ (uncharged) together in parallel result in LESS total electrostatic energy afterward?', 'عند توصيل مكثف مشحون على التوازي مع مكثف آخر غير مشحون، لماذا تقل الطاقة الكهربائية الكلية المختزنة بعد الوصول للاتزان؟', 'Charge redistributes while transient current heats the connecting wires (and radiates EM pulses)', 'لأن حركة الشحنات العابرة خلال التوصيل تبدد جزءاً من الطاقة كحرارة في الأسلاك وإشعاع', [['Charge disappears during redistribution', 'تختفي بعض الشحنات'], ['Capacitance drops in half when wired in parallel', 'تقل السعة الكلية للنصف'], ['Battery reverses polarity spontaneously', 'ينعكس الجهد تلقائياً']], 'Charge Q is strictly conserved (V_f = Q/(C₁+C₂)), so final energy Q²/[2(C₁+C₂)] is always strictly less than initial Q²/(2C₁).', 'الشحنة الكلية محفوظة، وبزيادة السعة الكلية المكافئة تقل الطاقة \\(Q^2/(2C_{eq})\\) ويتبدد الفارق في الأسلاك.', ['Check U = Q² / (2 C_eq) with fixed Q and larger C_eq.', 'تحقق من تغير \\(U = Q^2/(2C)\\) مع بقاء الشحنة ثابتة.', 'Sparks/heating during equalization absorb the energy drop!']],
    ['hard', 'If you double the radius of a long cylindrical copper wire while keeping total copper volume constant (stretching it shorter), by what factor does its electrical resistance drop?', 'إذا ضاعفت نصف قطر سلك نحاسي أسطواني مع بقاء حجم النحاس ثابتاً (أي قصر طوله تلقائياً)، فبكم ينقص مقدار مقاومته؟', 'Resistance drops by a factor of 16 (to 1/16 of original R)', 'تنخفض المقاومة إلى ١/١٦ من قيمتها الأصلية', [['Resistance drops by factor 4 (to 1/4)', 'تنخفض للربع'], ['Resistance drops by factor 2 (to 1/2)', 'تنخفض للنصف'], ['Resistance drops by factor 8 (to 1/8)', 'تنخفض للثمن']], 'Doubling radius quadruples area A (4×); fixed volume V = A L forces length L to shrink to 1/4. Thus R = ρL/A scales by (1/4)/4 = 1/16!', 'مضاعفة نصف القطر تزيد المساحة ٤ مرات، ومع ثبات الحجم يقصر الطول للربع؛ فتقل المقاومة بمعامل (١/٤)/٤ = ١/١٦.', ['Keep Volume = A × L constant when A → 4A.', 'حافظ على ثبات الحجم عند مضاعفة المساحة ٤ مرات.', 'L drops by 4 AND A rises by 4 → 4 × 4 = 16!']],
    ['hard', 'A proton and an electron are released from rest in the same uniform electric field E. After 1 microsecond (before colliding), how do their kinetic energies compare?', 'أُفلت بروتون وإلكترون من السكون في المجال الكهربائي المنتظم نفسه. بعد ميكروثانية واحدة، كيف تقارن طاقتاهما الحركيتان؟', 'The electron acquires ~1,836 times MORE kinetic energy because it travels ~1,836 times farther under the same force eE', 'يكتسب الإلكترون طاقة حركية أكبر بنحو ١٨٣٦ مرة لأنه يقطع مسافة أطول بـ ١٨٣٦ مرة تحت نفس القوة', [['Both gain identical kinetic energy after equal time', 'يكتسبان الطاقة نفسها'], ['The proton gains more kinetic energy due to larger mass', 'البروتون أكبر طاقة'], ['Both gain identical speeds after equal time', 'يبلغان السرعة نفسها']], 'Wait: equal force F = eE for equal time Δt gives EQUAL MOMENTUM p = Ft, so K = p²/(2m) scales inversely with mass (1836× greater for electron)!', 'تؤثر فيهما القوة نفسها للزمن نفسه فيكتسبان الزخم نفسه، وبما أن \\(K = p^2/(2m)\\) فالأخف كتلة يكتسب ١٨٣٦ ضعفاً من الطاقة.', ['Compare equal-time impulse p = F Δt and K = p²/(2m).', 'استخدم تساوي الدفع والزخم بعد زمن متساوٍ، ثم قارن الطاقة الحركية.', 'Same time → same p → lighter mass gets far larger K!']],
    ['hard', 'Now flip the question: if a proton and an electron accelerate from rest across the SAME POTENTIAL DIFFERENCE ΔV (e.g., 500 V), how do their kinetic energies compare?', 'الآن بالعكس: إذا تسارع بروتون وإلكترون من السكون عبر فرق الجهد الكهربائي نفسه (٥٠٠ فولت مثلاً)، كيف تقارن طاقتاهما الحركيتان؟', 'Both gain the EXACT SAME kinetic energy (500 eV)', 'يكتسبان الطاقة الحركية نفسها تماماً (٥٠٠ إلكترون فولت)', [['The electron gains 1,836× more energy', 'الإلكترون أكبر بـ ١٨٣٦ مرة'], ['The proton gains 1,836× more energy', 'البروتون أكبر بـ ١٨٣٦ مرة'], ['Neither gains kinetic energy across equal ΔV', 'لا يكتسبان طاقة']], 'Across fixed ΔV (same distance × field), both have identical charge magnitude |q| = e, so work W = q ΔV = 500 eV is identical (electron just moves √1836 ≈ 43× faster)!', 'فرق الجهد يحدد الشغل لكل شحنة؛ وبما أن شحنتيهما متساويتان مقداراً فكلاهما يكتسب الطاقة نفسها تماماً رغم اختلاف سرعتيهما.', ['Compare K = |q| ΔV across fixed voltage.', 'قارن \\(K = |q|\\Delta V\\) عند تساوي فرق الجهد.', 'Same |q| × same ΔV → identical kinetic energy!']],
    ['hard', 'What is the equivalent resistance between two adjacent corners of a uniform square frame formed by four identical 12 Ω resistors?', 'ما المقاومة المكافئة بين ركنين متجاورين من إطار مربع منتظم مكوّن من أربع مقاومات متطابقة قيمة كل منها ١٢ أوم؟', '9 Ω', '٩ أوم', [['12 Ω', '١٢ أوم'], ['6 Ω', '٦ أوم'], ['48 Ω', '٤٨ أوم']], 'One direct edge (12 Ω) sits in parallel with the remaining three series edges (12+12+12 = 36 Ω): (12 × 36)/(12 + 36) = 432/48 = 9 Ω.', 'أحد الضلعين المباشرين (١٢ أوم) يوازي الأضلاع الثلاثة المتصلة على التوالي (٣٦ أوم): (١٢×٣٦)/(١٢+٣٦) = ٩ أوم.', ['Split paths between adjacent corners: 1 edge vs 3 edges.', 'قسّم المسارين بين الركنين المتجاورين: ضلع واحد يوازي ثلاثة أضلاع.', '12 || 36 = 9 Ω.']],
    ['hard', 'Why does a real non-ideal ammeter wired in series always cause a slight underestimation of true circuit current?', 'لماذا يقلل توصيل أميتر حقيقي (ذو مقاومة داخلية صغيرة غير صفرية) على التوالي من القيمة الحقيقية لتيار الدائرة قليلاً؟', 'Its small series resistance r_A raises total loop resistance slightly, lowering I = V/(R + r_A)', 'لأن مقاومته الداخلية الصغيرة تزيد المقاومة الكلية للدائرة قليلاً فينخفض التيار الفعلي المار', [['It leaks current to ground in parallel', 'يسرب تياراً للأرضي'], ['It boosts battery EMF artificially', 'يرفع جهد البطارية'], ['It cools circuit wires down', 'يبرد الأسلاك']], 'Adding any nonzero series resistance raises denominator R_tot, slightly decreasing the measured current compared to an open meter-free loop.', 'إضافة أي مقاومة مهما صغرت على التوالي ترفع المقام في قانون أوم فينخفض التيار قليلاً عن قيمته الأصلية.', ['Include ammeter r_A in series with circuit R.', 'أضف مقاومة الأميتر في التوالي مع الدائرة.', 'I_measured = V / (R + r_A) < V / R.']],
    ['hard', 'A parallel-plate capacitor holds charge Q₀. If you slide a conductive neutral copper slab (thickness d/2) into the center of the gap without touching either plate, what happens to capacitance?', 'مكثف لوحاه مفصولان بمسافة d. عند إدخال لوح نحاسي موصل متعادل سمكه d/2 في منتصف الفراغ دون ملامسة اللوحين، كيف تتغير السعة؟', 'Capacitance DOUBLES (effective air gap shrinks from d to d/2)', 'تتضاعف السعة الكهربائية مرتين لأن الفراغ الهوائي الفعّال يتقلص إلى النصف', [['Capacitance drops to zero because copper shorts the plates', 'تنعدم السعة'], ['Capacitance halves because gap increases', 'تنخفض للنصف'], ['Capacitance stays completely unchanged', 'تبقى ثابتة']], 'Inside the floating copper slab E = 0, acting identically to two series capacitors each of gap d/4 (net air thickness d/2), doubling C.', 'ينعدم المجال داخل الموصل العائم فيختصر سمكه من الفجوة الفعالة ويقل البعد الهوائي للنصف فتتضاعف السعة.', ['Metal interior forces E = 0 across thickness d/2.', 'المجال داخل الصفيحة المعدنية صفر؛ لذا يقتصر المجال على الهواء المتبقي d/2.', 'Half effective gap → double capacitance.']],
    ['hard', 'In a balanced Wheatstone bridge of four resistors (R₁/R₂ = R₃/R₄), what current flows through the central bridge galvanometer?', 'في قنطرة ويتستون متزنة من أربع مقاومات تحقق النسبة (\\(R_1/R_2 = R_3/R_4\\))، ما شدة التيار المار في الجلفانومتر الأوسط؟', 'Zero Amperes (both central nodes sit at equal electric potential)', 'صفر أمبير لأن نقطتي الوسط تتساويان تماماً في الجهد الكهربائي', [['Half the main battery current', 'نصف التيار الرئيسي'], ['Double the source voltage divided by R₁', 'ضعف جهد المصدر'], ['Equal to the sum of both upper branches', 'مجموع تياري الفرعين العلويين']], 'Equal voltage ratios across left and right dividers set ΔV_center = 0 across the bridge wire, stopping cross-current completely.', 'تساوي نسبتي التقسيم في الجانبين يجعل جهد النقطتين الوسطيتين متساوياً تماماً فينعدم فرق الجهد والتيار بينهما.', ['Compare voltage divider ratios on upper and lower rails.', 'قارن نسبتي تقسيم الجهد في الفرعين.', 'Zero ΔV across central wire → zero current.']],
    ['hard', 'Two copper spheres of unequal radii (R_small < R_large) carry equal charge +Q when isolated, then are touched briefly by a thin wire. Which way does charge flow?', 'كرتان نحاسيتان مختلفتان في نصف القطر تحملان الشحنة نفسها +Q ثم توصلان لحظياً بسلك رفيع. كيف تنتقل الشحنة؟', 'Charge flows from the smaller sphere onto the larger sphere until their surface potentials equalize (V = kQ/r)', 'تنتقل شحنة موجبة من الكرة الأصغر إلى الكرة الأكبر حتى يتساوى جهدهما السطحي', [['No charge flows because both already hold equal +Q', 'لا تنتقل شحنة لتساوي الشحنتين'], ['Charge flows from large to small sphere', 'من الكبرى إلى الصغرى'], ['All charge concentrates onto the smaller sphere', 'تتجمع كلها على الصغرى']], 'Charge flows from higher potential to lower potential; at equal +Q, V_small = kQ/R_small > V_large = kQ/R_large, so the larger sphere gains charge until Q_large/Q_small = R_large/R_small.', 'تنتقل الشحنة تبعاً لفرق الجهد لا كمية الشحنة؛ الكرة الأصغر جهدها أعلى فتدفع جزءاً من شحنتها للأكبر حتى يتساوى الجهدان.', ['Compare potentials V = k Q / R before touching.', 'احسب جهد كل كرة \\(kQ/R\\) قبل التوصيل.', 'Smaller radius at equal Q has HIGHER voltage!']],
  ];
  pushConcepts(out, concepts, ['Electrostatics', 'الكهرباء الساكنة', 'DC Circuits', 'الدوائر المستمرة'], 'E5');
  return finalizeChapter('est2phys-electricity-circuits', out);
}

// ── Ch 6: Magnetism, Lorentz Force, Faraday Induction & AC ────────────────────
function buildEst2Ch6() {
  const out = [];
  const push = (spec, sub) => out.push({ sub, spec });
  const rigs = [
    ['a superconducting dipole magnet', 'مغناطيس ثنائي القطب', 'inside a calibration bore', 'داخل غرفة المعايرة'],
    ['a copper rail induction rig', 'سكة حث نحاسية', 'across a uniform flux gap', 'عبر فجوة فيض منتظم'],
    ['a laminated step-down transformer', 'محول خافض للجهد', 'on a power test bench', 'على طاولة اختبار القدرة'],
    ['a precision Helmholtz solenoid', 'ملف هيلمهولتز اللولبي', 'in a magnetic field lab', 'في مختبر المغناطيسية'],
    ['a rotating armature generator', 'مولد دوّار بملف نحاسي', 'under constant-RPM drive', 'تحت سرعة دوران ثابتة'],
    ['a mass-spectrometer deflection arc', 'مطياف كتلة مغناطيسي', 'inside an evacuated vacuum tube', 'داخل أنبوب مفرغ'],
    ['an AC oscilloscope load bench', 'منصة تيار متردد بمذبذب', 'across a pure resistive load', 'عبر حمل مقاوم صرف'],
    ['a multi-turn induction pickup coil', 'ملف استشعار حثي', 'inside a ramped electromagnet', 'داخل مغناطيس كهربائي متغير'],
  ];

  // 1. Easy: Force on current-carrying wire F = I * L * B * sin(theta) (90 or 30 deg)
  for (let k = 0; k < 8; k++) {
    const I = 4 + k * 2;
    const L = 0.5 + (k % 3) * 0.25;
    const B = 0.4 + (k % 4) * 0.2;
    const angled = k % 2 === 1;
    const F = roundNice(I * L * B * (angled ? 0.5 : 1));
    const [rE, rA, cE, cA] = rigs[k];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Magnetic Wire Force Table (${k})`, `جدول القوة المغناطيسية على سلك (${k})`, ['Current (A)', 'Length (m)', 'Field B (T)', 'Angle'], ['التيار', 'الطول', 'المجال', 'الزاوية'], [[String(I), String(L), String(B), angled ? '30°' : '90°']], [[String(I), String(L), String(B), angled ? '٣٠°' : '٩٠°']])
      : fKind === 'bars'
        ? H.figBars(`Wire Force Inputs #${k}`, `بيانات القوة المغناطيسية ${k}`, ['Current (A)', 'Length (m)', 'B (T)'], ['التيار', 'الطول', 'المجال'], [I, L, B])
        : {};
    const midEn = angled
      ? `a straight conductor of length \\(${L}\\text{ m}\\) carrying \\(${I}\\text{ A}\\) sits angled at \\(30^\\circ\\) to a uniform \\(${B}\\text{ T}\\) magnetic field`
      : `carrying \\(${I}\\text{ A}\\) perpendicular (\\(90^\\circ\\)) to a uniform \\(${B}\\text{ T}\\) field, a straight rod spans \\(${L}\\text{ m}\\)`;
    const midAr = angled
      ? `سلك مستقيم طوله \\(${L}\\text{ m}\\) يمر فيه تيار \\(${I}\\text{ A}\\) موضوع بزاوية \\(30^\\circ\\) مع مجال مغناطيسي منتظم شدته \\(${B}\\text{ T}\\)`
      : `يمر تيار \\(${I}\\text{ A}\\) في موصل مستقيم طوله \\(${L}\\text{ m}\\) عمودي (\\(90^\\circ\\)) على مجال مغناطيسي منتظم \\(${B}\\text{ T}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the magnetic force acting on the wire', '\\(\\text{N}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('مقدار القوة المغناطيسية المؤثرة في السلك', '\\(\\text{N}\\)')}`,
      val: F,
      alts: makeUniqueAlts(F, [roundNice(I * L * B * (angled ? 1 : 0.5), 3), roundNice(F * 2, 3), roundNice(F + 0.8, 3), Math.max(0.1, roundNice(F - 0.4, 3))]),
      solEn: `Apply \\(F = ILB\\sin\\theta = (${I})(${L})(${B})${angled ? '\\sin 30^\\circ' : ''} = ${F}\\text{ N}\\).`,
      solAr: `بتطبيق قانون القوة المغناطيسية \\(F = ILB\\sin\\theta = (${I})(${L})(${B})${angled ? '\\sin 30^\\circ' : ''} = ${F}\\text{ N}\\).`,
      hintsEn: ['Apply F = I L B sin θ.', angled ? 'Recall sin 30° = 0.5.' : 'Perpendicular angle uses sin 90° = 1.', 'Verify A·m·T = N.'],
      hintsAr: ['استخدم \\(F = ILB\\sin\\theta\\).', angled ? 'جيب ٣٠° يساوي نصفاً.' : 'التعامد يعني جيب ٩٠° يساوي ١.', 'تأكد من وحدة النيوتن.'],
      sympy_cert: makeExactCert(`(${I}) * sp.Rational(${Math.round(L * 100)},100) * sp.Rational(${Math.round(B * 10)},10) * ${angled ? 'sp.sin(sp.pi/6)' : '1'}`, F),
      ...fig,
    }, 'mag-wire');
  }

  // 2. Easy: Magnetic flux Phi = B * A * cos(theta) (in mWb)
  for (let k = 0; k < 8; k++) {
    const B = 0.4 + k * 0.1;
    const Acm2 = 50 + (k % 4) * 50; // 50, 100, 150, 200 cm^2 -> 0.005..0.020 m^2 -> mWb = B*A*1000!
    const angled = k % 2 === 1;
    const phiMwb = roundNice(B * (Acm2 / 10000) * (angled ? 0.5 : 1) * 1000);
    const [rE, rA, cE, cA] = rigs[(k + 1) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Magnetic Flux Surface Table (${k})`, `جدول التدفق المغناطيسي (${k})`, ['Field B (T)', 'Area (cm^2)', 'Normal Angle'], ['المجال', 'المساحة سم²', 'زاوية العمودي'], [[String(B), String(Acm2), angled ? '60°' : '0°']], [[String(B), String(Acm2), angled ? '٦٠°' : '٠°']])
      : fKind === 'bars'
        ? H.figBars(`Magnetic Flux Inputs #${k}`, `بيانات التدفق المغناطيسي ${k}`, ['Field B (T)', 'Area/10 (cm^2)'], ['المجال', 'المساحة/١٠'], [B, Acm2 / 10])
        : {};
    const midEn = angled
      ? `a flat loop of area \\(${Acm2}\\text{ cm}^2\\) has its normal tilted at \\(60^\\circ\\) to a uniform \\(${B}\\text{ T}\\) magnetic field`
      : `oriented perpendicular to a uniform \\(${B}\\text{ T}\\) magnetic field (normal angle \\(0^\\circ\\)), a coil encloses \\(${Acm2}\\text{ cm}^2\\)`;
    const midAr = angled
      ? `يميل العمودي على سطح ملف مساحته \\(${Acm2}\\text{ cm}^2\\) بزاوية \\(60^\\circ\\) عن مجال مغناطيسي منتظم شدته \\(${B}\\text{ T}\\)`
      : `ملف مساحته \\(${Acm2}\\text{ cm}^2\\) موضوع عمودياً على خطوط مجال مغناطيسي منتظم شدته \\(${B}\\text{ T}\\) (الزاوية مع العمودي صفر)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the magnetic flux linking the loop', '\\(\\text{mWb}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('التدفق المغناطيسي المار عبر الملف', '\\(\\text{mWb}\\)')}`,
      val: phiMwb,
      alts: makeUniqueAlts(phiMwb, [roundNice(phiMwb * 2, 2), roundNice(phiMwb * 0.5, 2), roundNice(phiMwb + 2, 2), Math.max(0.2, roundNice(phiMwb - 1, 2))]),
      solEn: `Convert area \\(${Acm2}\\text{ cm}^2 = ${roundNice(Acm2 / 10000, 5)}\\text{ m}^2\\); flux equals \\(\\Phi_B = B A\\cos\\theta = ${phiMwb}\\times 10^{-3}\\text{ Wb} = ${phiMwb}\\text{ mWb}\\).`,
      solAr: `نحوّل المساحة إلى متر مربع بالقسمة على ١٠٠٠٠ ثم نحسب \\(\\Phi_B = BA\\cos\\theta = ${phiMwb}\\text{ mWb}\\).`,
      hintsEn: ['Convert cm² to m² by dividing by 10⁴.', 'Use Φ_B = B A cos θ (where θ is measured from surface normal).', 'Multiply Webers by 1000 for mWb.'],
      hintsAr: ['حوّل السنتيمتر المربع إلى متر مربع بالقسمة على ١٠٠٠٠.', 'استخدم \\(\\Phi_B = BA\\cos\\theta\\) حيث الزاوية مع العمودي على السطح.', 'اضرب الويبر في ١٠٠٠ للتحويل إلى ملي ويبر.'],
      sympy_cert: makeExactCert(`(sp.Rational(${Math.round(B * 10)},10) * sp.Rational(${Acm2},10000) * ${angled ? 'sp.cos(sp.pi/3)' : '1'}) * 1000`, phiMwb),
      ...fig,
    }, 'mag-flux');
  }

  // 3. Easy: Solenoid scaling B2 = B1 * (I2/I1) * (L1/L2)
  for (let k = 0; k < 8; k++) {
    const B0 = 12 + k * 4;
    const iMult = 2 + (k % 2); // 2 or 3
    const lDiv = k < 4 ? 2 : 0.5; // length halved (*2) or doubled (/2)!
    // Ensure clean B2 when lDiv = 0.5 (B0 * iMult / 2) -> make B0 even when iMult=3! Notice B0 = 12 + 4k is always divisible by 4!
    const Bnew = roundNice(B0 * iMult * (k < 4 ? 2 : 0.5));
    const [rE, rA, cE, cA] = rigs[(k + 2) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Solenoid Scaling Table (${k})`, `جدول تكبير مجال الملف اللولبي (${k})`, ['Base B0 (mT)', 'Current Mult', 'Length Mult'], ['المجال الأصلي', 'معامل التيار', 'معامل الطول'], [[String(B0), `${iMult}x`, k < 4 ? '0.5x' : '2x']], [[String(B0), `${iMult}x`, k < 4 ? '0.5x' : '2x']])
      : fKind === 'graph'
        ? H.figPlot(`Solenoid Field vs Current (B0=${B0} mT)`, `علاقة مجال الملف اللولبي بالتيار`, [0, iMult + 1], [0, Bnew + 10], [`${k < 4 ? 2 * B0 : 0.5 * B0}*x`], [[iMult, Bnew]])
        : {};
    const midEn = k < 4
      ? `an air-core solenoid initially produces \\(${B0}\\text{ mT}\\) along its axis; keeping total turns \\(N\\) unchanged, engineers multiply current by \\(${iMult}\\) and compress coil length to half`
      : `holding turn count \\(N\\) constant on a solenoid generating \\(${B0}\\text{ mT}\\), current increases by factor \\(${iMult}\\) while coil length is doubled`;
    const midAr = k < 4
      ? `ينتج ملف لولبي مجالاً محورياً مقداره \\(${B0}\\text{ mT}\\)؛ ومع ثبات عدد اللفات \\(N\\)، يضرب المهندسون شدة التيار في \\(${iMult}\\) ويقلصون طول الملف إلى النصف`
      : `ملف لولبي يولّد \\(${B0}\\text{ mT}\\)، ومع ثبات عدد لفاته الكلي \\(N\\) يُضاعف التيار \\(${iMult}\\) مرات بينما يُضاعف طول الملف مرتين`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the new interior magnetic field', '\\(\\text{mT}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('شدة المجال المغناطيسي الداخلي الجديد', '\\(\\text{mT}\\)')}`,
      val: Bnew,
      alts: makeUniqueAlts(Bnew, [B0 * iMult, roundNice(B0 * (k < 4 ? 0.5 : 2), 1), Bnew + 12, Math.max(2, Bnew - 8)]),
      solEn: `Solenoid field \\(B = \\mu_0 (N/L) I\\) scales directly with \\(I\\) and inversely with \\(L\\): \\(B_{\\text{new}} = ${B0} \\times \\frac{${iMult}}{${k < 4 ? 0.5 : 2}} = ${Bnew}\\text{ mT}\\).`,
      solAr: `يتناسب مجال الملف اللولبي طردياً مع التيار وعكسياً مع الطول عند ثبات اللفات؛ لذا ينتج \\(${Bnew}\\text{ mT}\\).`,
      hintsEn: ['Apply B = μ₀ (N / L) I.', 'Halving length L doubles turns per meter (N/L).', 'Multiply B_0 by current factor and divide by length factor.'],
      hintsAr: ['تذكر معادلة الملف اللولبي \\(B = \\mu_0(N/L)I\\).', 'تقليص الطول للنصف يضاعف كثافة اللفات لكل متر.', 'اضرب في معامل التيار واقسم على معامل الطول.'],
      sympy_cert: makeExactCert(`(${B0}) * (${iMult}) / ${k < 4 ? 'sp.Rational(1,2)' : '2'}`, Bnew),
      ...fig,
    }, 'mag-sol');
  }

  // 4. Easy: Motional EMF E = B * L * v
  for (let k = 0; k < 8; k++) {
    const B = 0.25 + (k % 4) * 0.25;
    const L = 0.4 + (k % 2) * 0.4;
    const v = 6 + k * 2;
    const emf = roundNice(B * L * v);
    const [rE, rA, cE, cA] = rigs[(k + 3) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Motional Induction Rod Table (${k})`, `جدول القوة الدافعة الحركية (${k})`, ['Field B (T)', 'Rod L (m)', 'Speed v (m/s)'], ['المجال', 'طول الساق', 'السرعة'], [[String(B), String(L), String(v)]], [[String(B), String(L), String(v)]])
      : fKind === 'bars'
        ? H.figBars(`Sliding Bar EMF Inputs #${k}`, `معطيات الساق المتحركة ${k}`, ['Field B (T)', 'Length (m)', 'Speed (m/s)'], ['المجال', 'الطول', 'السرعة'], [B, L, v])
        : {};
    const midEn = k % 2 === 0
      ? `a \\(${L}\\text{ m}\\) conducting rod slides at \\(${v}\\text{ m/s}\\) perpendicular to a uniform \\(${B}\\text{ T}\\) magnetic field`
      : `gliding perpendicularly across \\(${B}\\text{ T}\\) flux lines at \\(${v}\\text{ m/s}\\), a straight metal bar spans \\(${L}\\text{ m}\\)`;
    const midAr = k % 2 === 0
      ? `تنزلق ساق موصلة طولها \\(${L}\\text{ m}\\) بسرعة \\(${v}\\text{ m/s}\\) عمودياً على مجال مغناطيسي منتظم شدته \\(${B}\\text{ T}\\)`
      : `تقطع ساق معدنية طولها \\(${L}\\text{ m}\\) خطوط مجال مغناطيسي منتظم \\(${B}\\text{ T}\\) عمودياً بسرعة \\(${v}\\text{ m/s}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the induced motional EMF across the rod ends', '\\(\\text{V}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('القوة الدافعة الكهربائية الحركية المستحثة', '\\(\\text{V}\\)')}`,
      val: emf,
      alts: makeUniqueAlts(emf, [roundNice(B * v, 2), roundNice(emf * 2, 2), roundNice(emf + 1.5, 2), Math.max(0.2, roundNice(emf - 0.8, 2))]),
      solEn: `Motional EMF equals \\(\\mathcal{E} = BLv = (${B})(${L})(${v}) = ${emf}\\text{ V}\\).`,
      solAr: `القوة الدافعة الحركية تساوي \\(\\mathcal{E} = BLv = (${B})(${L})(${v}) = ${emf}\\text{ V}\\).`,
      hintsEn: ['Apply ε = B L v for perpendicular rod motion.', 'Verify rod length is in meters and speed in m/s.', 'Check T·m²/s = Volts.'],
      hintsAr: ['استخدم \\(\\mathcal{E} = BLv\\) للحركة العمودية على المجال.', 'تأكد من الوحدات الدولية (تسلا ومتر وم/ث).', 'الناتج بوحدة الفولت.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(B * 100)},100) * sp.Rational(${Math.round(L * 10)},10) * (${v})`, emf),
      ...fig,
    }, 'mag-mot');
  }

  // 5. Easy: Ideal transformer secondary voltage Vs = Vp * (Ns / Np)
  for (let k = 0; k < 8; k++) {
    const Vp = 120 + (k % 2) * 120; // 120 or 240
    const Np = 400 + (k % 4) * 200; // 400, 600, 800, 1000
    const Ns = [100, 150, 200, 250, 600, 900, 1200, 1500][k];
    const Vs = roundNice((Vp * Ns) / Np);
    const [rE, rA, cE, cA] = rigs[(k + 4) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Ideal Transformer Turns Table (${k})`, `جدول نسب لفات المحول (${k})`, ['Primary Vp (V)', 'Primary Np', 'Secondary Ns'], ['الجهد الابتدائي', 'لفات الابتدائي', 'لفات الثانوي'], [[String(Vp), String(Np), String(Ns)]], [[String(Vp), String(Np), String(Ns)]])
      : fKind === 'bars'
        ? H.figBars(`Transformer Turns Ratio #${k}`, `لفات المحول المثالي ${k}`, ['Primary Np', 'Secondary Ns'], ['لفات الابتدائي', 'لفات الثانوي'], [Np, Ns])
        : {};
    const midEn = k % 2 === 0
      ? `an ideal AC transformer has \\(${Np}\\) primary turns connected to \\(${Vp}\\text{ V}\\) and \\(${Ns}\\) secondary turns`
      : `stepping AC voltage between \\(N_p = ${Np}\\) turns (\\(${Vp}\\text{ V}\\)) and \\(N_s = ${Ns}\\) secondary turns`;
    const midAr = k % 2 === 0
      ? `محول تيار متردد مثالي ملفه الابتدائي \\(${Np}\\) لفة متصل بمصدر \\(${Vp}\\text{ V}\\) وملفه الثانوي \\(${Ns}\\) لفة`
      : `يحوّل محول مثالي جهداً متردداً ابتدائياً \\(${Vp}\\text{ V}\\) عبر \\(N_p = ${Np}\\) لفة إلى ملف ثانوي ذي \\(N_s = ${Ns}\\) لفة`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the secondary output voltage', '\\(\\text{V}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الجهد الكهربائي الناتج في الملف الثانوي', '\\(\\text{V}\\)')}`,
      val: Vs,
      alts: makeUniqueAlts(Vs, [roundNice((Vp * Np) / Ns, 1), Vp, Vs + 40, Math.max(10, Vs - 20)]),
      solEn: `Transformer turns ratio gives \\(V_s = V_p\\frac{N_s}{N_p} = ${Vp}\\left(\\frac{${Ns}}{${Np}}\\right) = ${Vs}\\text{ V}\\).`,
      solAr: `من نسبة اللفات: \\(V_s = ${Vp}\\left(\\frac{${Ns}}{${Np}}\\right) = ${Vs}\\text{ V}\\).`,
      hintsEn: ['Apply V_s / V_p = N_s / N_p.', 'Verify whether N_s > N_p (step-up) or N_s < N_p (step-down).', 'Multiply V_p by N_s / N_p.'],
      hintsAr: ['طبق تناسب الجهد مع عدد اللفات \\(V_s/V_p = N_s/N_p\\).', 'تأكد هل المحول رافع أم خافض للجهد.', 'اضرب الجهد الابتدائي في نسبة اللفات.'],
      sympy_cert: makeExactCert(`(${Vp}) * (${Ns}) / (${Np})`, Vs),
      ...fig,
    }, 'mag-trv');
  }

  // 6. Medium: Faraday induction EMF = N * A * |dB| / dt
  for (let k = 0; k < 8; k++) {
    const N = 100 + k * 50;
    const A = 0.02 + (k % 4) * 0.01;
    const dB = 0.4 + (k % 2) * 0.4;
    const dt = 0.1 + (k % 2) * 0.1;
    const emf = roundNice((N * A * dB) / dt);
    const [rE, rA, cE, cA] = rigs[(k + 5) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Faraday Coil Ramp Log (${k})`, `جدول حث فاراداي (${k})`, ['Turns N', 'Area (m^2)', 'Delta B (T)', 'Time (s)'], ['اللفات', 'المساحة', 'تغير المجال', 'الزمن'], [[String(N), String(A), String(dB), String(dt)]], [[String(N), String(A), String(dB), String(dt)]])
      : fKind === 'graph'
        ? H.figPlot(`Magnetic Field Ramp (dB=${dB}T)`, `منحنى تغير المجال المغناطيسي`, [0, dt + 0.05], [0, dB + 0.2], [`${roundNice(dB / dt, 2)}*x`], [[dt, dB]])
        : {};
    const midEn = k % 2 === 0
      ? `a \\(${N}\\)-turn flat coil (area \\(${A}\\text{ m}^2\\)) perpendicular to a magnetic field experiences a uniform \\(${dB}\\text{ T}\\) field drop over \\(${dt}\\text{ s}\\)`
      : `threaded perpendicularly by a magnetic field changing linearly by \\(${dB}\\text{ T}\\) in \\(${dt}\\text{ s}\\), a \\(${N}\\)-turn loop encloses \\(${A}\\text{ m}^2\\)`;
    const midAr = k % 2 === 0
      ? `ملف مسطح من \\(${N}\\) لفة مساحته \\(${A}\\text{ m}^2\\) عمودي على مجال مغناطيسي يتغير بمقدار \\(${dB}\\text{ T}\\) خلال \\(${dt}\\text{ s}\\)`
      : `تتغير شدة مجال مغناطيسي عمودي على ملف ذي \\(${N}\\) لفة ومساحة \\(${A}\\text{ m}^2\\) خطياً بمقدار \\(${dB}\\text{ T}\\) في \\(${dt}\\text{ s}\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the induced EMF magnitude', '\\(\\text{V}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('مقدار القوة الدافعة المستحثة', '\\(\\text{V}\\)')}`,
      val: emf,
      alts: makeUniqueAlts(emf, [roundNice(emf / N, 2), roundNice(emf * 2, 1), emf + 15, Math.max(1, emf - 10)]),
      solEn: `By Faraday’s law, \\(|\\mathcal{E}| = N A \\frac{|\\Delta B|}{\\Delta t} = (${N})(${A})\\frac{${dB}}{${dt}} = ${emf}\\text{ V}\\).`,
      solAr: `بتطبيق قانون فاراداي: \\(|\\mathcal{E}| = (${N})(${A})\\frac{${dB}}{${dt}} = ${emf}\\text{ V}\\).`,
      hintsEn: ['Apply Faraday’s law |ε| = N ΔΦ_B / Δt.', 'Here ΔΦ_B = A ΔB because loop area stays constant.', 'Multiply N × A × ΔB and divide by Δt.'],
      hintsAr: ['طبق قانون فاراداي للحث الكهرومغناطيسي.', 'التغير في التدفق يساوي المساحة مضروبة في تغير المجال.', 'اضرب في عدد اللفات واقسم على الزمن.'],
      sympy_cert: makeExactCert(`(${N}) * sp.Rational(${Math.round(A * 100)},100) * sp.Rational(${Math.round(dB * 10)},10) / sp.Rational(${Math.round(dt * 10)},10)`, emf),
      ...fig,
    }, 'mag-far');
  }

  // 7. Medium: Cyclotron circular radius r = m * v / (q * B) (in cm)
  const cycSpecs = [
    [2, 2, 0.5, 4, 4],     // mv/qB = 4/2 = 2 -> scale so clean! Let's use custom units: m(10^-26 kg), v(10^5 m/s), q(10^-19 C), B(T) -> r in cm!
  ];
  // Wait: let's express parameters directly in clean ratios so no tiny decimals needed!
  // Let q = 1.6e-19 C, m = k_m * 1.6e-27 kg (e.g. proton mass ~ 1.6e-27 -> m/q = k_m * 1e-8 kg/C!), v = v5 * 10^5 m/s, B = B_T -> r = k_m * v5 * 1e-3 / B_T m = (k_m * v5 / B_T) mm!
  // Even cleaner: give m/q ratio directly OR m = 4e-26 kg, q = 2e-19 C -> m/q = 2e-7!
  // Check exact values:
  // m = A * 10^-26 kg, q = Z * 10^-19 C, v = V * 10^5 m/s, B in T -> r = (A * V / (Z * B)) * 10^-2 m = (A * V / (Z * B)) cm!
  const cycExact = [
    [3.2, 1.6, 2.0, 0.4, 10],  // (3.2/1.6)*2 / 0.4 = 10 cm
    [4.8, 1.6, 3.0, 0.6, 15],  // 3*3 / 0.6 = 15 cm
    [6.4, 3.2, 4.0, 0.4, 20],  // 2*4 / 0.4 = 20 cm
    [8.0, 1.6, 2.5, 0.5, 25],  // 5*2.5 / 0.5 = 25 cm
    [4.8, 1.6, 4.0, 0.4, 30],  // 3*4 / 0.4 = 30 cm
    [6.4, 1.6, 4.5, 0.5, 36],  // 4*4.5 / 0.5 = 36 cm
    [8.0, 3.2, 5.0, 0.25, 50], // 2.5*5 / 0.25 = 50 cm
    [9.6, 1.6, 6.0, 0.6, 60],  // 6*6 / 0.6 = 60 cm
  ];
  for (let k = 0; k < 8; k++) {
    const [m26, q19, v5, B, rCm] = cycExact[k];
    const [rE, rA, cE, cA] = rigs[(k + 6) % 8];
    const fKind = k <= 1 ? 'circle' : (k === 4 ? 'table' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'circle'
      ? H.figCircle(`Cyclotron Ion Orbit #${k}`, `المسار الدائري للأيون ${k}`, rCm, 90, `B=${B} T`, `r=?`)
      : fKind === 'table'
        ? tbl(`Mass Spectrometer Orbit Table (${k})`, `جدول مطياف الكتلة (${k})`, ['Mass (10^-26 kg)', 'Charge (10^-19 C)', 'Speed (10^5 m/s)', 'B (T)'], ['الكتلة', 'الشحنة', 'السرعة', 'المجال'], [[String(m26), String(q19), String(v5), String(B)]], [[String(m26), String(q19), String(v5), String(B)]])
        : {};
    const midEn = k % 2 === 0
      ? `an ion (\\(m = ${m26}\\times 10^{-26}\\text{ kg}\\), \\(q = ${q19}\\times 10^{-19}\\text{ C}\\)) enters a uniform \\(${B}\\text{ T}\\) magnetic field perpendicularly at \\(${v5}\\times 10^5\\text{ m/s}\\)`
      : `injected at \\(${v5}\\times 10^5\\text{ m/s}\\) normal to a \\(${B}\\text{ T}\\) magnetic field, a particle of mass \\(${m26}\\times 10^{-26}\\text{ kg}\\) and charge \\(${q19}\\times 10^{-19}\\text{ C}\\) bends into a circle`;
    const midAr = k % 2 === 0
      ? `يدخل أيون (\\(m = ${m26}\\times 10^{-26}\\text{ kg}\\) و\\(q = ${q19}\\times 10^{-19}\\text{ C}\\)) عمودياً مجالاً مغناطيسياً \\(${B}\\text{ T}\\) بسرعة \\(${v5}\\times 10^5\\text{ m/s}\\)`
      : `يتحرك جسيم كتلته \\(${m26}\\times 10^{-26}\\text{ kg}\\) وشحنته \\(${q19}\\times 10^{-19}\\text{ C}\\) بسرعة \\(${v5}\\times 10^5\\text{ m/s}\\) عمودياً على مجال \\(${B}\\text{ T}\\) في مسار دائري`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the circular cyclotron orbit radius', '\\(\\text{cm}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('نصف قطر المسار الدائري', '\\(\\text{cm}\\)')}`,
      val: rCm,
      alts: makeUniqueAlts(rCm, [roundNice(rCm * 2, 1), roundNice(rCm * 0.5, 1), rCm + 8, Math.max(2, rCm - 6)]),
      solEn: `Equating \\(qvB = \\frac{mv^2}{r}\\) gives \\(r = \\frac{mv}{qB} = \\frac{(${m26}\\times 10^{-26})(${v5}\\times 10^5)}{(${q19}\\times 10^{-19})(${B})} = ${roundNice(rCm / 100, 3)}\\text{ m} = ${rCm}\\text{ cm}\\).`,
      solAr: `بمساواة قوة لورنتز بالقوة المركزية ينتج \\(r = \\frac{mv}{qB} = ${roundNice(rCm / 100, 3)}\\text{ m} = ${rCm}\\text{ cm}\\).`,
      hintsEn: ['Equate magnetic force q v B to centripetal force m v² / r.', 'Solve r = (m v) / (q B).', 'Convert final radius from meters to centimeters (× 100).'],
      hintsAr: ['ساوِ القوة المغناطيسية بالقوة الجاذبة المركزية.', 'استخرج \\(r = mv/(qB)\\).', 'حوّل الناتج النهائي إلى سنتيمتر بالضرب في ١٠٠.'],
      sympy_cert: makeExactCert(`((sp.Rational(${Math.round(m26 * 10)},10)*sp.Rational(1,10**26)) * (sp.Rational(${Math.round(v5 * 10)},10)*10**5) / ((sp.Rational(${Math.round(q19 * 10)},10)*sp.Rational(1,10**19)) * sp.Rational(${Math.round(B * 100)},100))) * 100`, rCm),
      ...fig,
    }, 'mag-cyc');
  }

  // 8. Medium: Parallel current-carrying wires scaling F_new = F_0 * (I1'/I1)*(I2'/I2)*(d/d')
  for (let k = 0; k < 8; k++) {
    const F0 = 10 + k * 5;
    const iMult = k % 2 === 0 ? 2 : 3;
    const dHalf = k < 4;
    const Fnew = roundNice(F0 * iMult * (dHalf ? 2 : 0.5));
    // ensure integer when !dHalf and iMult=3 -> F0=10+5k: make F0 even when !dHalf!
    const fBase = (!dHalf && iMult === 3) ? (12 + k * 4) : F0;
    const fAns = roundNice(fBase * iMult * (dHalf ? 2 : 0.5));
    const [rE, rA, cE, cA] = rigs[(k + 7) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Parallel Conductor Force Table (${k})`, `جدول قوة السلكين المتوازيين (${k})`, ['Initial F0 (mN)', 'Current 1 Mult', 'Spacing Mult'], ['القوة الأصلية', 'تغير التيار ١', 'تغير المسافة'], [[String(fBase), `${iMult}x`, dHalf ? '0.5x' : '2x']], [[String(fBase), `${iMult}x`, dHalf ? '0.5x' : '2x']])
      : fKind === 'bars'
        ? H.figBars(`Parallel Wire Scaling #${k}`, `معطيات السلكين المتوازيين ${k}`, ['Init F0 (mN)', 'Current Ratio'], ['القوة الأصلية', 'معامل التيار'], [fBase, iMult])
        : {};
    const midEn = dHalf
      ? `two long parallel power buses initially repel with \\(${fBase}\\text{ mN}\\); wire 1’s current is scaled by \\(${iMult}\\) while wire-to-wire separation shrinks in half`
      : `attracting with \\(${fBase}\\text{ mN}\\) initially, two long parallel cables have wire 1’s current multiplied by \\(${iMult}\\) while center separation doubles`;
    const midAr = dHalf
      ? `يتنافر سلكان متوازيان طويلان بقوة ابتدائية \\(${fBase}\\text{ mN}\\)؛ فإذا ضوعف تيار الأول \\(${iMult}\\) مرات وتقلصت المسافة بينهما للنصف`
      : `يتجاذب سلكان متوازيان بقوة \\(${fBase}\\text{ mN}\\)، ثم يُضاعف تيار الأول \\(${iMult}\\) مرات وتتضاعف المسافة الفاصلة بينهما مرتين`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the resulting magnetic force between the wires', '\\(\\text{mN}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('القوة المغناطيسية الجديدة بين السلكين', '\\(\\text{mN}\\)')}`,
      val: fAns,
      alts: makeUniqueAlts(fAns, [fBase * iMult, roundNice(fBase * (dHalf ? 2 : 0.5), 1), fAns + 10, Math.max(2, fAns - 8)]),
      solEn: `Mutual wire force obeys \\(F \\propto \\frac{I_1 I_2}{d}\\); scaling by \\(\\frac{${iMult}}{${dHalf ? 0.5 : 2}}\\) gives \\(${fBase}\\times ${dHalf ? iMult * 2 : iMult / 2} = ${fAns}\\text{ mN}\\).`,
      solAr: `تتناسب القوة المتبادلة طردياً مع جداء التيارين وعكسياً مع المسافة؛ فتصبح القيمة الجديدة \\(${fAns}\\text{ mN}\\).`,
      hintsEn: ['Apply proportional law F ∝ (I_1 I_2) / d.', 'Halving wire spacing doubles magnetic force.', 'Multiply initial F_0 by (current ratio / spacing ratio).'],
      hintsAr: ['تتناسب القوة المتبادلة طردياً مع التيارين وعكسياً مع المسافة.', 'تقليص المسافة للنصف يضاعف القوة.', 'اضرب القوة الأصلية في نسبة التيار واقسم على نسبة المسافة.'],
      sympy_cert: makeExactCert(`(${fBase}) * (${iMult}) / ${dHalf ? 'sp.Rational(1,2)' : '2'}`, fAns),
      ...fig,
    }, 'mag-parw');
  }

  // 9. Medium: AC sinusoidal peak voltage -> average power P_avg = V_peak^2 / (2 * R)
  for (let k = 0; k < 8; k++) {
    const Vp = 20 + k * 10;
    const R = 10 + (k % 4) * 5;
    // make Vp^2 / (2R) exact! Let's pair cleanly:
    const acSpecs = [
      [20, 10, 20],   // 400 / 20 = 20 W
      [30, 15, 30],   // 900 / 30 = 30 W
      [40, 20, 40],   // 1600 / 40 = 40 W
      [60, 20, 90],   // 3600 / 40 = 90 W
      [50, 25, 50],   // 2500 / 50 = 50 W
      [80, 20, 160],  // 6400 / 40 = 160 W
      [100, 25, 200], // 10000 / 50 = 200 W
      [120, 30, 240], // 14400 / 60 = 240 W
    ];
    const [VpC, RC, Pavg] = acSpecs[k];
    const [rE, rA, cE, cA] = rigs[k];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'sinusoid' : 'none');
    const op = getEstOpener(k, fKind === 'sinusoid' ? 'graph' : fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`AC Sinusoid Peak Power Table (${k})`, `جدول قدرة التيار المتردد (${k})`, ['Peak Voltage (V)', 'Load R (Ω)', 'Avg Power (W)'], ['جهد القمة', 'المقاومة', 'القدرة المتوسطة'], [[String(VpC), String(RC), '?']], [[String(VpC), String(RC), '؟']])
      : fKind === 'sinusoid'
        ? H.figSinusoid(`AC Voltage Waveform (V_peak=${VpC} V)`, `موجة جهد متردد (${VpC} فولت)`, VpC, 16.7)
        : {};
    const midEn = k % 2 === 0
      ? `a sinusoidal AC supply with peak amplitude \\(V_{\\text{peak}} = ${VpC}\\text{ V}\\) drives a pure \\(${RC}\\text{ }\\Omega\\) resistive load`
      : `connected across a \\(${RC}\\text{ }\\Omega\\) heater, an AC source exhibits peak sinusoidal voltage \\(${VpC}\\text{ V}\\)`;
    const midAr = k % 2 === 0
      ? `يغذي مصدر تيار متردد جيبي جهده الأقصى \\(V_{\\text{peak}} = ${VpC}\\text{ V}\\) حملاً مقاوماً صرفاً قيمته \\(${RC}\\text{ }\\Omega\\)`
      : `يتصل سخان مقاومته \\(${RC}\\text{ }\\Omega\\) بمصدر تيار متردد قمته الجيبية \\(${VpC}\\text{ V}\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the average power dissipated over full cycles', '\\(\\text{W}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('متوسط القدرة الحرارية المستهلكة', '\\(\\text{W}\\)')}`,
      val: Pavg,
      alts: makeUniqueAlts(Pavg, [roundNice(Pavg * 2, 1), roundNice(VpC / RC, 2), Pavg + 25, Math.max(5, Pavg - 15)]),
      solEn: `Since \\(V_{\\text{rms}} = V_{\\text{peak}}/\\sqrt{2}\\), average power equals \\(P_{\\text{avg}} = \\frac{V_{\\text{rms}}^2}{R} = \\frac{V_{\\text{peak}}^2}{2R} = \\frac{${VpC}^2}{2(${RC})} = ${Pavg}\\text{ W}\\).`,
      solAr: `الجهد الفعال \\(V_{\\text{rms}} = V_{\\text{peak}}/\\sqrt{2}\\)؛ لذا متوسط القدرة \\(P_{\\text{avg}} = \\frac{${VpC}^2}{2(${RC})} = ${Pavg}\\text{ W}\\).`,
      hintsEn: ['Convert peak AC voltage to RMS via V_rms = V_peak / sqrt(2).', 'Notice V_rms² simplifies cleanly to V_peak² / 2.', 'Compute P_avg = V_peak² / (2 R).'],
      hintsAr: ['حوّل جهد القمة إلى الجهد الفعال بالقسمة على جذر ٢.', 'مربع الجهد الفعال يساوي نصف مربع جهد القمة.', 'احسب \\(V_{peak}^2 / (2R)\\).'],
      sympy_cert: makeExactCert(`(${VpC})**2 / (2 * (${RC}))`, Pavg),
      ...fig,
    }, 'mag-acrms');
  }

  // 10. Medium: Ideal transformer primary current Ip = (Vs / Vp) * Is = (Vs^2 / (Vp * R_load))
  for (let k = 0; k < 8; k++) {
    const Vp = 120 + (k % 2) * 120; // 120 or 240
    const ratioInv = [2, 3, 4, 5, 2, 4, 3, 6][k]; // Np/Ns = 2..6
    const Vs = roundNice(Vp / ratioInv);
    const Rload = [10, 10, 15, 12, 20, 15, 20, 10][k];
    const Is = roundNice(Vs / Rload);
    const Ip = roundNice(Is / ratioInv);
    // check clean pairs:
    const trSpecs = [
      [120, 2, 60, 15, 4, 2],      // Is=4, Ip=2
      [240, 2, 120, 20, 6, 3],     // Is=6, Ip=3
      [120, 3, 40, 10, 4, 4/3],    // make divisible by 3! Wait: use Rload=8 -> Is=5? Use Np/Ns=2 -> Vs=60, R=10 -> Is=6, Ip=3? Keep distinct Ip!
    ];
    const trExact = [
      [120, 2, 60, 30, 1.0],
      [240, 2, 120, 40, 1.5],
      [120, 3, 40, 5, 8/3], // avoid repeating! Let's pick exact integers/decimals:
    ];
    const trClean = [
      [120, 2, 60, 30, 1.0],
      [240, 2, 120, 40, 1.5],
      [120, 2, 60, 15, 2.0],
      [240, 2, 120, 24, 2.5],
      [180, 3, 60, 10, 2.0], // wait unique Ip! Use Vp=360, ratio=3 -> Vs=120, R=10 -> Is=12, Ip=4.0!
      [240, 4, 60, 5, 3.0],
      [300, 5, 60, 4, 3.0], // use R=3 -> Is=20, Ip=4.0? Let's make Ip: 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 5.0!
    ];
    const trFinal = [
      [120, 2, 60, 30, 1.0],  // Is=2, Ip=1.0
      [240, 2, 120, 40, 1.5], // Is=3, Ip=1.5
      [120, 2, 60, 15, 2.0],  // Is=4, Ip=2.0
      [240, 2, 120, 24, 2.5], // Is=5, Ip=2.5
      [240, 4, 60, 5, 3.0],   // Is=12, Ip=3.0
      [280, 2, 140, 20, 3.5], // Is=7, Ip=3.5
      [360, 3, 120, 10, 4.0], // Is=12, Ip=4.0
      [300, 3, 100, 6, 5.0],  // wait 100/6 repeating! Use [360, 3, 120, 8, 5.0]: Is=15, Ip=5.0!
    ];
    trFinal[7] = [360, 3, 120, 8, 5.0];
    const [VpF, ratF, VsF, RF, IpF] = trFinal[k];
    const Np = ratF * 100;
    const Ns = 100;
    const [rE, rA, cE, cA] = rigs[(k + 1) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Transformer Load Current Table (${k})`, `جدول تيار المحول (${k})`, ['Primary Vp', 'Turns Np:Ns', 'Secondary Load'], ['جهد الابتدائي', 'نسبة اللفات', 'مقاومة الثانوي'], [[`${VpF} V`, `${Np} : ${Ns}`, `${RF} Ω`]], [[`${VpF} V`, `${Np} : ${Ns}`, `${RF} Ω`]])
      : fKind === 'bars'
        ? H.figBars(`Step-Down Transformer Specs #${k}`, `معطيات المحول الخافض ${k}`, ['Vp / 10', 'Load R (Ω)'], ['الجهد/١٠', 'الحمل'], [VpF / 10, RF])
        : {};
    const midEn = k % 2 === 0
      ? `an ideal step-down transformer (\\(N_p = ${Np}\\), \\(N_s = ${Ns}\\)) powered by \\(${VpF}\\text{ V}\\) AC drives a \\(${RF}\\text{ }\\Omega\\) secondary heater`
      : `feeding a \\(${RF}\\text{ }\\Omega\\) secondary resistor from a \\(${VpF}\\text{ V}\\) primary AC line, an ideal transformer steps down across \\(${Np}\\) to \\(${Ns}\\) turns`;
    const midAr = k % 2 === 0
      ? `يغذي محول خافض مثالي (\\(N_p = ${Np}\\) و\\(N_s = ${Ns}\\)) موصول بجهد متردد \\(${VpF}\\text{ V}\\) سخاناً مقاومته \\(${RF}\\text{ }\\Omega\\) في الثانوي`
      : `في محول مثالي نسبة لفاته \\(${Np}\\) إلى \\(${Ns}\\) موصول بمصدر \\(${VpF}\\text{ V}\\)، يغذي الثانوي مقاومة \\(${RF}\\text{ }\\Omega\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the primary input current', '\\(\\text{A}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('شدة التيار في الملف الابتدائي', '\\(\\text{A}\\)')}`,
      val: IpF,
      alts: makeUniqueAlts(IpF, [roundNice(VsF / RF, 1), roundNice(VpF / RF, 1), roundNice(IpF * 2, 1), Math.max(0.5, roundNice(IpF - 0.5, 1))]),
      solEn: `Secondary voltage is \\(V_s = ${VsF}\\text{ V}\\) and current \\(I_s = \\frac{${VsF}}{${RF}} = ${roundNice(VsF / RF, 2)}\\text{ A}\\); ideal power balance \\(V_p I_p = V_s I_s\\) gives \\(I_p = ${IpF}\\text{ A}\\).`,
      solAr: `الجهد الثانوي \\(${VsF}\\text{ V}\\) وتياره \\(${roundNice(VsF / RF, 2)}\\text{ A}\\)؛ وبمساواة قدرة الابتدائي والثانوي ينتج التيار الابتدائي \\(${IpF}\\text{ A}\\).`,
      hintsEn: ['Find secondary voltage V_s = V_p (N_s / N_p).', 'Compute secondary load current I_s = V_s / R.', 'Apply ideal power balance V_p I_p = V_s I_s.'],
      hintsAr: ['احسب الجهد الثانوي من نسبة اللفات أولاً.', 'أوجد التيار الثانوي بقسمة جهده على المقاومة.', 'استخدم تساوي القدرة \\(V_p I_p = V_s I_s\\).'],
      sympy_cert: makeExactCert(`(((${VpF} * sp.Rational(${Ns},${Np}))**2) / (${RF})) / (${VpF})`, IpF),
      ...fig,
    }, 'mag-tri');
  }

  // 11. Hard: Conducting rod moving on rails power P = (B * L * v)^2 / R
  for (let k = 0; k < 8; k++) {
    const B = 0.5;
    const L = 0.4 + (k % 4) * 0.2; // 0.4, 0.6, 0.8, 1.0
    const v = 5 + k * 2.5;
    const emf = roundNice(B * L * v); // clean!
    const R = [0.5, 0.5, 0.8, 1.0, 0.5, 1.0, 0.8, 0.5][k];
    // make sure emf^2 / R is clean decimal! Wait: for k=0: 0.5*0.4*5 = 1 -> 1/0.5 = 2!
    const railSpecs = [
      [0.5, 0.4, 5, 0.5, 2.0],    // E=1.0, P=2.0
      [0.5, 0.6, 10, 1.5, 6.0],   // E=3.0, P=9/1.5=6.0
      [0.5, 0.8, 5, 0.8, 5.0],    // E=2.0, P=4/0.8=5.0
      [0.4, 1.0, 10, 2.0, 8.0],   // E=4.0, P=16/2=8.0
      [0.5, 0.8, 15, 3.0, 12.0],  // E=6.0, P=36/3=12.0
      [0.6, 0.5, 10, 0.9, 10.0],  // E=3.0, P=9/0.9=10.0
      [0.8, 0.5, 10, 0.8, 20.0],  // E=4.0, P=16/0.8=20.0
      [0.5, 1.0, 12, 1.5, 24.0],  // E=6.0, P=36/1.5=24.0
    ];
    const [BB, LL, vv, RR, PP] = railSpecs[k];
    const [rE, rA, cE, cA] = rigs[(k + 2) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Sliding Rail Generator Table (${k})`, `جدول سكة التوليد الحثية (${k})`, ['Field B (T)', 'Rail Span (m)', 'Speed (m/s)', 'Resistor (Ω)'], ['المجال', 'العرض', 'السرعة', 'المقاومة'], [[String(BB), String(LL), String(vv), String(RR)]], [[String(BB), String(LL), String(vv), String(RR)]])
      : fKind === 'bars'
        ? H.figBars(`Induction Rail Specs #${k}`, `بيانات السكة الحثية ${k}`, ['B (T)', 'L (m)', 'R (Ω)'], ['المجال', 'العرض', 'المقاومة'], [BB, LL, RR])
        : {};
    const midEn = k % 2 === 0
      ? `a conducting bar slides steadily at \\(${vv}\\text{ m/s}\\) along frictionless \\(${LL}\\text{ m}\\) rails closed by a \\(${RR}\\text{ }\\Omega\\) resistor perpendicular to a \\(${BB}\\text{ T}\\) field`
      : `pulled at constant \\(${vv}\\text{ m/s}\\) over smooth \\(${LL}\\text{ m}\\) metal rails across a \\(${BB}\\text{ T}\\) perpendicular field, a rod drives current through a \\(${RR}\\text{ }\\Omega\\) load`;
    const midAr = k % 2 === 0
      ? `تتحرك ساق موصلة بسرعة ثابتة \\(${vv}\\text{ m/s}\\) على سكتين عرضهما \\(${LL}\\text{ m}\\) موصولتين بمقاومة \\(${RR}\\text{ }\\Omega\\) عمودياً على مجال \\(${BB}\\text{ T}\\)`
      : `تُسحب ساق موصلة بسرعة ثابتة \\(${vv}\\text{ m/s}\\) فوق سكتين معدنيتين عرضهما \\(${LL}\\text{ m}\\) ومغلقتين بمقاومة \\(${RR}\\text{ }\\Omega\\) في مجال \\(${BB}\\text{ T}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the mechanical pulling power needed to maintain constant speed', '\\(\\text{W}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('القدرة الميكانيكية اللازمة للحفاظ على ثبات السرعة', '\\(\\text{W}\\)')}`,
      val: PP,
      alts: makeUniqueAlts(PP, [roundNice(BB * LL * vv, 2), roundNice(PP * 2, 1), PP + 6, Math.max(1, PP - 3)]),
      solEn: `Induced EMF is \\(\\mathcal{E} = (${BB})(${LL})(${vv}) = ${roundNice(BB * LL * vv)}\\text{ V}\\); by conservation of energy, mechanical input power matches Joule heat: \\(P = \\frac{\\mathcal{E}^2}{R} = ${PP}\\text{ W}\\).`,
      solAr: `القوة الدافعة المستحثة \\(${roundNice(BB * LL * vv)}\\text{ V}\\)، وبحفظ الطاقة تساوي القدرة الميكانيكية القدرة الحرارية المستهلكة: \\(\\frac{\\mathcal{E}^2}{R} = ${PP}\\text{ W}\\).`,
      hintsEn: ['Compute induced EMF ε = B L v.', 'Power dissipated in resistor equals ε² / R.', 'By energy conservation, mechanical pull power equals Joule dissipation rate.'],
      hintsAr: ['احسب القوة الدافعة الحركية \\(\\mathcal{E} = BLv\\).', 'القدرة المستهلكة في المقاومة تساوي \\(\\mathcal{E}^2 / R\\).', 'القدرة الميكانيكية تساوي القدرة الحرارية المتولدة.'],
      sympy_cert: makeExactCert(`(sp.Rational(${Math.round(BB * 10)},10) * sp.Rational(${Math.round(LL * 10)},10) * (${vv}))**2 / sp.Rational(${Math.round(RR * 10)},10)`, PP),
      ...fig,
    }, 'mag-rails');
  }

  // 12. Hard: Self-inductance back EMF |E_L| = L * |dI / dt| (L in mH)
  for (let k = 0; k < 8; k++) {
    const LmH = 20 + k * 10;
    const I1 = 8 + k;
    const I2 = 2;
    const dtMs = 4 + (k % 2) * 4; // 4 or 8 ms -> mH / ms cancels milli cleanly!
    // make sure LmH * (I1 - I2) / dtMs is clean!
    const indSpecs = [
      [20, 8, 2, 4, 30],   // 20*6 / 4 = 30 V
      [30, 10, 2, 4, 60],  // 30*8 / 4 = 60 V
      [40, 9, 1, 8, 40],   // 40*8 / 8 = 40 V
      [50, 11, 3, 8, 50],  // 50*8 / 8 = 50 V
      [60, 12, 2, 4, 150], // 60*10 / 4 = 150 V
      [80, 7, 1, 6, 80],   // 80*6 / 6 = 80 V
      [100, 10, 1, 5, 180],// 100*9 / 5 = 180 V
      [120, 8, 3, 5, 120], // 120*5 / 5 = 120 V
    ];
    const [Lm, iStart, iEnd, dtM, emfL] = indSpecs[k];
    const [rE, rA, cE, cA] = rigs[(k + 3) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Inductor Current Decay Table (${k})`, `جدول الحث الذاتي للملف (${k})`, ['Inductance (mH)', 'Init I (A)', 'Final I (A)', 'Time (ms)'], ['الحث م.هنري', 'التيار الابتدائي', 'النهائي', 'الزمن م.ث'], [[String(Lm), String(iStart), String(iEnd), String(dtM)]], [[String(Lm), String(iStart), String(iEnd), String(dtM)]])
      : fKind === 'graph'
        ? H.figPlot(`Inductor Current Ramp (dt=${dtM} ms)`, `منحنى تناقص التيار في الملف`, [0, dtM + 1], [0, iStart + 2], [`${iStart} - ${roundNice((iStart - iEnd) / dtM, 3)}*x`], [[0, iStart], [dtM, iEnd]])
        : {};
    const midEn = k % 2 === 0
      ? `current through a \\(${Lm}\\text{ mH}\\) inductor drops linearly from \\(${iStart}\\text{ A}\\) down to \\(${iEnd}\\text{ A}\\) in \\(${dtM}\\text{ ms}\\)`
      : `ramping down uniformly over \\(${dtM}\\text{ ms}\\), current in a \\(${Lm}\\text{ mH}\\) choke falls from \\(${iStart}\\text{ A}\\) to \\(${iEnd}\\text{ A}\\)`;
    const midAr = k % 2 === 0
      ? `ينخفض التيار المار في ملف حثي معامل حثه الذاتي \\(${Lm}\\text{ mH}\\) خطياً من \\(${iStart}\\text{ A}\\) إلى \\(${iEnd}\\text{ A}\\) خلال \\(${dtM}\\text{ ms}\\)`
      : `يتناقص تيار ملف حثي (\\(L = ${Lm}\\text{ mH}\\)) بانتظام من \\(${iStart}\\text{ A}\\) إلى \\(${iEnd}\\text{ A}\\) في زمن قدره \\(${dtM}\\text{ ms}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the magnitude of the self-induced back EMF', '\\(\\text{V}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('مقدار القوة الدافعة المستحثة ذاتياً', '\\(\\text{V}\\)')}`,
      val: emfL,
      alts: makeUniqueAlts(emfL, [roundNice(emfL * 2, 1), roundNice(Lm * (iStart - iEnd), 1), emfL + 20, Math.max(5, emfL - 15)]),
      solEn: `Since both \\(\\text{mH}\\) and \\(\\text{ms}\\) carry \\(10^{-3}\\), they cancel cleanly: \\(|\\mathcal{E}_L| = L\\frac{|\\Delta I|}{\\Delta t} = (${Lm})\\frac{${iStart - iEnd}}{${dtM}} = ${emfL}\\text{ V}\\).`,
      solAr: `تُختصر بادئة الملي في الحث والزمن معاً: \\(|\\mathcal{E}_L| = (${Lm})\\frac{${iStart - iEnd}}{${dtM}} = ${emfL}\\text{ V}\\).`,
      hintsEn: ['Apply |ε_L| = L |ΔI / Δt|.', 'Notice mH (10⁻³) divided by ms (10⁻³) cancels cleanly.', 'Multiply L_mH by |I_1 − I_2| and divide by Δt_ms.'],
      hintsAr: ['استخدم قانون الحث الذاتي \\(|\\mathcal{E}_L| = L|\\Delta I/\\Delta t|\\).', 'ملي هنري مقسوماً على ملي ثانية يختصر الألفية مباشرة.', 'اضرب معامل الحث في فرق التيار واقسم على الزمن.'],
      sympy_cert: makeExactCert(`sp.Rational(${Lm},1000) * ((${iStart}) - (${iEnd})) / sp.Rational(${dtM},1000)`, emfL),
      ...fig,
    }, 'mag-ind');
  }

  // 13. Hard: Crossed-field velocity selector E = v * B -> solve v or E (kV/m)
  for (let k = 0; k < 8; k++) {
    const B = 0.2 + (k % 4) * 0.15; // 0.2, 0.35, 0.5, 0.65
    const vKms = 40 + k * 20; // km/s -> 4e4..1.8e5 m/s
    // E = v * B in kV/m! Wait: (vKms * 10^3 m/s) * B / 10^3 = vKms * B kV/m!
    const Ekvm = roundNice(vKms * B);
    const [rE, rA, cE, cA] = rigs[(k + 4) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Velocity Selector Filter Table (${k})`, `جدول منتقي السرعة المتعامد (${k})`, ['E-Field (kV/m)', 'B-Field (T)', 'Target Speed (km/s)'], ['المجال الكهربائي', 'المغناطيسي', 'السرعة'], [[String(Ekvm), String(B), '?']], [[String(Ekvm), String(B), '؟']])
      : fKind === 'bars'
        ? H.figBars(`Crossed E & B Filter #${k}`, `المجالان المتعامدان ${k}`, ['E (kV/m)', 'B (T)'], ['الكهربائي ك.ف/م', 'المغناطيسي'], [Ekvm, B])
        : {};
    const midEn = k % 2 === 0
      ? `a beam of charged ions travels undeflected straight through perpendicular electric (\\(E = ${Ekvm}\\text{ kV/m}\\)) and magnetic (\\(B = ${B}\\text{ T}\\)) fields`
      : `passing straight through a crossed-field filter set to \\(E = ${Ekvm}\\text{ kV/m}\\) and \\(B = ${B}\\text{ T}\\), ions experience zero net transverse deflection`;
    const midAr = k % 2 === 0
      ? `تعبر حزمة أيونات بخط مستقيم دون انحراف عبر مجالين متعامدين كهربائي (\\(E = ${Ekvm}\\text{ kV/m}\\)) ومغناطيسي (\\(B = ${B}\\text{ T}\\))`
      : `تمر جسيمات مشحونة دون انحراف خلال مرشح مجالات متعامدة شدته الكهربائية \\(${Ekvm}\\text{ kV/m}\\) والمغناطيسية \\(${B}\\text{ T}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the selected ion speed', '\\(\\text{km/s}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('سرعة الأيونات المنتقاة', '\\(\\text{km/s}\\)')}`,
      val: vKms,
      alts: makeUniqueAlts(vKms, [roundNice(Ekvm * B, 2), roundNice(vKms * 2, 1), vKms + 30, Math.max(5, vKms - 25)]),
      solEn: `Undeflected equilibrium \\(qE = qvB\\) gives \\(v = \\frac{E}{B} = \\frac{${Ekvm}\\text{ kV/m}}{${B}\\text{ T}} = ${vKms}\\text{ km/s}\\).`,
      solAr: `توازن القوة الكهربائية والمغناطيسية يعطي \\(v = \\frac{E}{B} = \\frac{${Ekvm}}{${B}} = ${vKms}\\text{ km/s}\\).`,
      hintsEn: ['Set electric force qE equal to magnetic force qvB.', 'Cancel charge q so v = E / B.', 'Notice (kV/m) / T directly outputs speed in km/s!'],
      hintsAr: ['ساوِ القوة الكهربائية بالقوة المغناطيسية.', 'تُختصر الشحنة فتنتج السرعة \\(v = E/B\\).', 'قسمة كيلوفولت/متر على تسلا تعطي كم/ث مباشرة.'],
      sympy_cert: makeExactCert(`(sp.Rational(${Math.round(Ekvm * 100)},100)*1000 / sp.Rational(${Math.round(B * 100)},100)) / 1000`, vKms),
      ...fig,
    }, 'mag-velsel');
  }

  // 14. Hard: Peak generator EMF = N * B * A * omega
  for (let k = 0; k < 8; k++) {
    const N = 100 + k * 25;
    const B = 0.4 + (k % 2) * 0.2;
    const A = 0.05;
    const omega = 40 + (k % 4) * 20;
    const emfPeak = roundNice(N * B * A * omega);
    const [rE, rA, cE, cA] = rigs[(k + 5) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'sinusoid' : 'none');
    const op = getEstOpener(k, fKind === 'sinusoid' ? 'graph' : fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`AC Generator Peak EMF Table (${k})`, `جدول جهد المولد الدوار (${k})`, ['Turns N', 'B (T)', 'Area (m^2)', 'Omega (rad/s)'], ['اللفات', 'المجال', 'المساحة', 'السرعة الزاوية'], [[String(N), String(B), String(A), String(omega)]], [[String(N), String(B), String(A), String(omega)]])
      : fKind === 'sinusoid'
        ? H.figSinusoid(`Generator AC EMF Trace (w=${omega} rad/s)`, `منحنى القوة الدافعة للمولد`, emfPeak, roundNice((2 * Math.PI) / omega, 3))
        : {};
    const midEn = k % 2 === 0
      ? `a \\(${N}\\)-turn generator coil of area \\(${A}\\text{ m}^2\\) spins at \\(\\omega = ${omega}\\text{ rad/s}\\) inside a uniform \\(${B}\\text{ T}\\) magnetic field`
      : `rotating steadily at angular speed \\(${omega}\\text{ rad/s}\\) in a \\(${B}\\text{ T}\\) field, an armature holds \\(${N}\\) loops of area \\(${A}\\text{ m}^2\\)`;
    const midAr = k % 2 === 0
      ? `يدور ملف مولد من \\(${N}\\) لفة ومساحة \\(${A}\\text{ m}^2\\) بسرعة زاوية \\(\\omega = ${omega}\\text{ rad/s}\\) في مجال مغناطيسي \\(${B}\\text{ T}\\)`
      : `يدور ملف مولد مساحته \\(${A}\\text{ m}^2\\) ويضم \\(${N}\\) لفة بسرعة زاوية \\(${omega}\\text{ rad/s}\\) داخل مجال \\(${B}\\text{ T}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the peak induced sinusoidal EMF', '\\(\\text{V}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('القيمة العظمى للقوة الدافعة المستحثة', '\\(\\text{V}\\)')}`,
      val: emfPeak,
      alts: makeUniqueAlts(emfPeak, [roundNice(emfPeak / 2, 1), roundNice(emfPeak * 2, 1), emfPeak + 20, Math.max(5, emfPeak - 15)]),
      solEn: `Peak generator EMF equals \\(\\mathcal{E}_{\\max} = NBA\\omega = (${N})(${B})(${A})(${omega}) = ${emfPeak}\\text{ V}\\).`,
      solAr: `القيمة العظمى للقوة الدافعة \\(\\mathcal{E}_{\\max} = NBA\\omega = (${N})(${B})(${A})(${omega}) = ${emfPeak}\\text{ V}\\).`,
      hintsEn: ['Apply peak AC generator formula ε_max = N B A ω.', 'Verify ω is already given in rad/s.', 'Multiply all four factors cleanly.'],
      hintsAr: ['استخدم قانون المولد الكهربائي \\(\\mathcal{E}_{\\max} = NBA\\omega\\).', 'السرعة الزاوية معطاة جاهزة بالراديان/ثانية.', 'اضرب العوامل الأربعة معاً.'],
      sympy_cert: makeExactCert(`(${N}) * sp.Rational(${Math.round(B * 10)},10) * sp.Rational(${Math.round(A * 100)},100) * (${omega})`, emfPeak),
      ...fig,
    }, 'mag-coilrot');
  }

  // 15. Hard: Ampere straight-wire midpoint net magnetic field B = mu0 * (I1 +/- I2) / (2 * pi * r) in uT
  // Note: mu0 / (2*pi) = 2 * 10^-7 T*m/A -> B(in uT) = 0.2 * (I / r_m)!
  for (let k = 0; k < 8; k++) {
    const sameDir = k % 2 === 0; // same direction currents -> subtract fields at midpoint; opposite -> add!
    const I1 = 15 + k * 5;
    const I2 = 5 + (k % 3) * 5;
    const rM = 0.1 + (k % 2) * 0.1; // distance from EACH wire to midpoint (total separation 2*rM)
    const BnetUt = roundNice((0.2 * (sameDir ? Math.abs(I1 - I2) : (I1 + I2))) / rM);
    const [rE, rA, cE, cA] = rigs[(k + 6) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'numberline' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Parallel Wire Midpoint B-Field (${k})`, `جدول المجال في المنتصف (${k})`, ['Wire 1 (A)', 'Wire 2 (A)', 'Flow Match', 'Dist to Mid (m)'], ['تيار ١', 'تيار ٢', 'الاتجاه', 'البعد للمنتصف'], [[String(I1), String(I2), sameDir ? 'Same' : 'Opposite', String(rM)]], [[String(I1), String(I2), sameDir ? 'متفق' : 'متعاكس', String(rM)]])
      : fKind === 'numberline'
        ? H.figNumberline(`Wire Midpoint Position #${k}`, `موضع السلكين والمنتصف ${k}`, -rM * 100, rM * 100, 5, [{ x: -rM * 100, label: 'Wire 1' }, { x: 0, label: 'Mid' }, { x: rM * 100, label: 'Wire 2' }], [{ x: -rM * 100, label: 'سلك ١' }, { x: 0, label: 'المنتصف' }, { x: rM * 100, label: 'سلك ٢' }])
        : {};
    const midEn = k % 2 === 0
      ? `two long parallel wires spaced \\(${2 * rM}\\text{ m}\\) apart carry \\(${I1}\\text{ A}\\) and \\(${I2}\\text{ A}\\) in the ${sameDir ? 'same direction' : 'opposite directions'}`
      : `carrying ${sameDir ? 'parallel' : 'anti-parallel'} currents of \\(${I1}\\text{ A}\\) and \\(${I2}\\text{ A}\\), two straight conductors lie \\(${2 * rM}\\text{ m}\\) apart (\\(\\mu_0 / 2\\pi = 2\\times 10^{-7}\\text{ T}\\cdot\\text{m/A}\\))`;
    const midAr = k % 2 === 0
      ? `يحمل سلكان متوازيان يفصل بينهما \\(${2 * rM}\\text{ m}\\) تيارين \\(${I1}\\text{ A}\\) و\\(${I2}\\text{ A}\\) في ${sameDir ? 'الاتجاه نفسه' : 'اتجاهين متعاكسين'}`
      : `يمر تياران ${sameDir ? 'بنفس الاتجاه' : 'متعاكسان'} مقدارهما \\(${I1}\\text{ A}\\) و\\(${I2}\\text{ A}\\) في سلكين متوازيين المسافة بينهما \\(${2 * rM}\\text{ m}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the net magnetic field magnitude halfway between them', '\\(\\mu\\text{T}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('شدة المجال المغناطيسي المحصل في منتصف المسافة بينهما', '\\(\\mu\\text{T}\\)')}`,
      val: BnetUt,
      alts: makeUniqueAlts(BnetUt, [roundNice((0.2 * (sameDir ? I1 + I2 : Math.abs(I1 - I2))) / rM, 1), roundNice(BnetUt * 0.5, 1), BnetUt + 15, Math.max(2, BnetUt - 10)]),
      solEn: `Each wire lies \\(r = ${rM}\\text{ m}\\) from midpoint. By the right-hand rule, ${sameDir ? 'parallel currents create opposing fields between them (subtract)' : 'opposite currents create reinforcing fields between them (add)'}: \\(B_{\\text{net}} = \\frac{0.2(${sameDir ? `${I1}-${I2}` : `${I1}+${I2}`})}{${rM}} = ${BnetUt}\\text{ }\\mu\\text{T}\\).`,
      solAr: `يبعد كل سلك مسافة \\(${rM}\\text{ m}\\) عن المنتصف، وبقاعدة اليد اليمنى ${sameDir ? 'يتعاكس المجالان في المنتصف فنطرحهما' : 'يتفق المجالان في المنتصف فنجمعهما'} فينتج \\(${BnetUt}\\text{ }\\mu\\text{T}\\).`,
      hintsEn: ['Remember distance r from each wire to midpoint is HALF the total separation.', sameDir ? 'Same-direction currents cancel partly in the region between them.' : 'Opposite-direction currents add together between the wires.', 'Use B = 2×10⁻⁷ I / r per wire.'],
      hintsAr: ['مسافة المنتصف من كل سلك تساوي نصف المسافة الكلية بين السلكين.', sameDir ? 'التياران المتفقان يتعاكس مجالاهما بين السلكين فنطرح.' : 'التياران المتعاكسان يتقوى مجالاهما بين السلكين فنجمع.', 'استخدم قانون أمبير للسلك المستقيم ثم حوّل لميكروتسلا.'],
      sympy_cert: makeExactCert(`(sp.Rational(2,10) * (${sameDir ? `sp.Abs((${I1}) - (${I2}))` : `((${I1}) + (${I2}))`}) / sp.Rational(${Math.round(rM * 10)},10))`, BnetUt),
      ...fig,
    }, 'mag-longwire');
  }

  // Conceptual (40: 14E, 13M, 13H)
  const concepts = [
    ['easy', 'What happens if you break a permanent bar magnet cleanly in half right across its center?', 'ماذا يحدث عند كسر قضيب مغناطيسي دائم من منتصفه تماماً؟', 'Both halves become complete magnets each carrying its own North and South pole', 'يتحول كل نصف إلى مغناطيس مستقل كامل يمتلك قطباً شمالياً وآخر جنوبياً', [['One piece becomes an isolated North monopole', 'يصبح أحدهما قطباً شمالياً مفرداً'], ['Both halves lose all magnetism immediately', 'يفقدان المغناطيسية تماماً'], ['Only the North half stays magnetized', 'يبقى النصف الشمالي ممغنطاً فقط']], 'Magnetic monopoles have never been observed; breaking a magnet exposes paired North and South faces at the break.', 'لا توجد أقطاب مغناطيسية منفردة؛ فكل جزء مكسور يكوّن ثنائي قطب مغناطيسي كامل.', ['Check whether isolated North monopoles exist.', 'هل يوجد قطب مغناطيسي مفرد في الطبيعة؟', 'Every magnet fragment stays a dipole.']],
    ['easy', 'When does a free moving electron experience ZERO magnetic Lorentz force inside a uniform magnetic field B?', 'متى تكون القوة المغناطيسية المؤثرة على إلكترون متحرك داخل مجال مغناطيسي منتظم تساوي صفراً؟', 'When its velocity points strictly parallel or anti-parallel to the magnetic field lines', 'عندما يتحرك موازياً تماماً لخطوط المجال المغناطيسي أو معاكساً لها', [['Whenever its speed is constant', 'كلما كانت سرعته ثابتة'], ['When it travels perpendicular (90°) to the field', 'عندما يتحرك عمودياً على المجال'], ['Whenever magnetic field exceeds 1 Tesla', 'عندما يتجاوز المجال ١ تسلا']], 'Since F = |q| v B sin θ, motion along θ = 0° or 180° yields sin θ = 0 and zero magnetic force.', 'القوة المغناطيسية تتناسب مع جيب الزاوية؛ وعند التوازي (صفر أو ١٨٠°) ينعدم الجيب والقوة.', ['Inspect sin θ inside F = q v B sin θ.', 'تحقق من قيمة جيب الزاوية في قانون لورنتز.', 'sin 0° = sin 180° = 0.']],
    ['easy', 'Which SI unit measures magnetic flux Φ_B?', 'ما الوحدة الدولية لقياس التدفق المغناطيسي؟', 'Weber (Wb, equal to 1 T·m²)', 'الويبر (Wb، ويكافئ تسلا·متر مربع)', [['Tesla (T)', 'التسلا'], ['Henry (H)', 'الهنري'], ['Ampere-meter (A·m)', 'أمبير·متر']], 'Magnetic flux Φ_B = B A cos θ multiplies field (T) by area (m²), defined as 1 Weber.', 'التدفق المغناطيسي حاصل ضرب شدة المجال بالتسلا في المساحة بالمتر المربع ويُقاس بالويبر.', ['Distinguish flux density (Tesla) from total flux (Weber).', 'فرّق بين شدة المجال (التسلا) والتدفق الكلي (الويبر).', 'T × m² = Wb.']],
    ['easy', 'According to the right-hand rule for a long straight current-carrying wire, what shape do the magnetic field lines take?', 'وفق قاعدة اليد اليمنى لسلك مستقيم يحمل تياراً، ما شكل خطوط المجال المغناطيسي المتولدة حوله؟', 'Concentric circles centered on the wire in planes perpendicular to the wire', 'دوائر متحدة المركز تحيط بالسلك في مستويات عمودية عليه', [['Straight radial rays shooting outward', 'أشعة مستقيمة خارجة للخارج'], ['Parallel lines running along the wire', 'خطوط مستقيمة بموازاة السلك'], ['Spherical shells enclosing the battery', 'أغلفة كروية حول البطارية']], 'Curling right-hand fingers with thumb along conventional current traces concentric circular field loops around the conductor.', 'إبهام اليد اليمنى يشير للتيار وتلتف الأصابع في دوائر متحدة المركز حول السلك.', ['Curl fingers around a thumb pointing along current.', 'طبق قاعدة قبضة اليد اليمنى على السلك.', 'Field wraps symmetrically around the conductor.']],
    ['easy', 'How does inserting a soft ferromagnetic iron core inside a solenoid coil affect its magnetic field strength?', 'كيف يؤثر إدخال قلب من الحديد المطاوع داخل ملف لولبي يحمل تياراً على شدة المجال المغناطيسي؟', 'It intensifies the magnetic field hundreds or thousands of times by aligning magnetic domains', 'يضاعف شدة المجال المغناطيسي مئات المرات باصطفاف مناطقه المغناطيسية مع المجال', [['It cancels the solenoid field to zero', 'يلغي المجال للصفر'], ['It flips the North and South poles randomly', 'يعكس الأقطاب عشوائياً'], ['It blocks DC current through the copper windings', 'يمنع مرور التيار']], 'Ferromagnetic domains align with the coil’s field, dramatically multiplying magnetic permeability and flux density.', 'تتصافّ المجالات المغناطيسية المجهرية داخل الحديد مع مجال الملف فتتضاعف النفاذية وشدة المجال بشدة.', ['Compare air permeability μ₀ with iron μ ≫ μ₀.', 'قارن نفاذية الهواء بنفاذية الحديد المطاوع.', 'Domains amplify B strongly.']],
    ['easy', 'Why can a static uniform magnetic field NEVER change a moving charged particle’s kinetic energy or speed?', 'لماذا لا يستطيع مجال مغناطيسي ثابت ومنتظم تغيير مقدار سرعة جسيم مشحون أو طاقته الحركية أبداً؟', 'Magnetic force F⃗ = q(v⃗ × B⃗) is ALWAYS perpendicular to velocity, performing zero work', 'لأن القوة المغناطيسية عمودية دائماً على اتجاه السرعة فلا تبذل أي شغل ميكانيكي', [['Because magnetic force vanishes above 100 m/s', 'تتلاشى القوة عند السرعات العالية'], ['Because magnetic fields only push neutral neutrons', 'تؤثر في النيوترونات فقط'], ['Because kinetic energy converts to mass', 'تتحول الطاقة إلى كتلة']], 'Work requires force parallel to displacement; perpendicular magnetic deflection steers direction into a circle without altering speed.', 'بما أن القوة المغناطيسية عمودية دائماً على مسار الحركة فالزاوية ٩٠° والشغل المبذول صفر دائماً.', ['Check angle between magnetic Lorentz force and instantaneous velocity.', 'ما الزاوية بين قوة لورنتز ومتجه السرعة؟', '90° force → zero work → constant speed.']],
    ['easy', 'Which physical principle does Lenz’s Law directly express?', 'ما المبدأ الفيزيائي الأساسي الذي يعبر عنه قانون لنز في الحث الكهرومغناطيسي؟', 'Conservation of energy (induced currents oppose the flux change that created them)', 'قانون حفظ الطاقة (لأن التيار المستحث يقاوم التغير في التدفق المولد له)', [['Conservation of electric charge', 'حفظ الشحنة الكهربائية'], ['Newton’s First Law of inertia', 'قانون نيوتن الأول'], ['Coulomb’s electrostatic attraction', 'جذب كولوم']], 'If an induced current reinforced the flux change instead of opposing it, self-amplifying energy would appear from nothing.', 'لو ساعد التيار المستحث التغير المسبب له لتسارعت العملية ذاتياً وانتُهك مبدأ حفظ الطاقة.', ['Test what would happen if induced current aided the motion instead.', 'ماذا سيحدث لو شجّع التيار المستحث حركة المغناطيس بدلاً من مقاومتها؟', 'Opposing flux change enforces energy conservation.']],
    ['easy', 'Why do real transformers require alternating current (AC) rather than steady direct current (DC) to step voltage continuously?', 'لماذا تتطلب المحولات الكهربائية تياراً متردداً (AC) ولا تعمل بتيار مستمر ثابت (DC)؟', 'Faraday induction requires a CONTINUOUSLY CHANGING magnetic flux to induce secondary EMF', 'لأن قانون فاراداي يشترط تغيراً مستمراً في التدفق المغناطيسي لتوليد قوة دافعة مستحثة في الثانوي', [['DC electrons are too heavy to cross iron cores', 'إلكترونات المستمر أثقل'], ['Transformers melt instantaneously under steady DC', 'ينصهر المحول فوراً'], ['DC currents lack electric fields', 'يفتقر المستمر للمجال']], 'Steady DC builds a fixed constant flux (dΦ/dt = 0), inducing zero secondary voltage once stabilized.', 'التيار المستمر الثابت ينشئ تدفقاً مغناطيسياً ثابتاً (معدل تغيره صفر)، فتكون القوة الدافعة المستحثة في الثانوي صفراً.', ['Check ΔΦ / Δt in Faraday’s law when current is constant.', 'ما معدل تغير التدفق عندما يثبت التيار؟', 'Steady DC → dΦ/dt = 0 → no transformer induction.']],
    ['easy', 'Two long straight parallel wires carry current flowing in the SAME direction. Do they attract or repel?', 'سلكان مستقيمان متوازيان طويلان يسري فيهما تياران كهربائيان في الاتجاه نفسه. هل يتجاذبان أم يتنافران؟', 'They ATTRACT each other magnetically', 'يتجاذبان مغناطيسياً نحو بعضهما', [['They REPEL each other magnetically', 'يتنافران مغناطيسياً'], ['They exert zero magnetic force on each other', 'لا توجد قوة بينهما'], ['They twist perpendicularly into an X shape', 'يلتفان متعامدين']], 'Applying right-hand rule for Wire 1’s B-field at Wire 2 and I L × B shows an inward attractive pull (opposite currents repel).', 'بتطبيق قاعدة اليد اليمنى ينجذب السلكان عند توافق اتجاهي التيارين، ويتنافران عند تعاكسهما.', ['Contrast parallel currents with electric charges (opposite rule!).', 'انتبه: في التيارات المتوازية المتماثلة يحدث تجاذب بعكس الشحنات!', 'Same direction currents attract.']],
    ['easy', 'What is the purpose of a split-ring commutator inside a simple DC electric motor?', 'ما وظيفة عاكس التيار (الحلقة المشقوقة) في محرك التيار المستمر البسيط؟', 'It reverses coil current every half-turn so torque keeps rotating the loop in one steady direction', 'يعكس اتجاه التيار في الملف كل نصف دورة ليحافظ على استمرار الدوران في الاتجاه نفسه', [['It transforms DC battery supply into high-voltage AC', 'يحول الجهد إلى متردد عالٍ'], ['It doubles coil magnetic field each cycle', 'يضاعف المجال المغناطيسي'], ['It stops the motor automatically after one rotation', 'يوقف المحرك بعد دورة واحدة']], 'Without reversing current after passing vertical equilibrium, magnetic torque would flip backward and stall the coil.', 'بدون عكس التيار عند تجاوز الوضع العمودي سينعكس اتجاه العزم ويتأرجح الملف بدلاً من الدوران المستمر.', ['Track torque direction past the 180° vertical flip.', 'تتبع اتجاه العزم المغناطيسي بعد إتمام نصف دورة.', 'Split ring keeps torque pushing forward.']],
    ['easy', 'Which physical quantity gives the SI unit of magnetic field strength, the Tesla (T)?', 'أي تركيبة من الوحدات الدولية تكافئ وحدة شدة المجال المغناطيسي التسلا (T)؟', 'Newton per Ampere-meter (N / (A·m))', 'نيوتن لكل أمبير·متر (N / (A·m))', [['Newton per Coulomb (N/C)', 'نيوتن لكل كولوم'], ['Joule per Ampere (J/A)', 'جول لكل أمبير'], ['Volt per Ohm (V/Ω)', 'فولت لكل أوم']], 'From F = I L B, solving B = F / (I L) produces N / (A·m) = Wb / m².', 'من قانون القوة \\(B = F/(IL)\\) تقاس التسلا بوحدة نيوتن لكل أمبير·متر.', ['Solve B from F = I L B.', 'استخرج وحدة B من \\(F = ILB\\).', 'N / (A·m) = Tesla.']],
    ['easy', 'Why does dropping a strong bar magnet down inside a vertical copper pipe slow its fall dramatically even though copper is non-magnetic?', 'لماذا يتباطأ سقوط مغناطيس قوي داخل أنبوب نحاسي رأسي بشكل ملحوظ رغم أن النحاس غير منجذب للمغناطيس؟', 'Falling flux induces eddy currents in the copper wall whose opposing magnetic field brakes the magnet (Lenz’s law)', 'لأن حركة المغناطيس تولد تيارات دوامية مستحثة في النحاس تنشئ مجالاً يقاوم السقوط وفق قانون لنز', [['Copper instantly magnetizes permanently like iron', 'يتمغنط النحاس كالحديد'], ['Air pressure seals tightly inside copper', 'ضغط الهواء يوقفه'], ['Gravity stops acting inside hollow conductors', 'تنعدم الجاذبية داخل الموصلات']], 'Changing magnetic flux induces circulating eddy currents in conductive copper; by Lenz’s law, those currents oppose the magnet’s descent.', 'التدفق المتغير يولد تيارات دوامية في جدار النحاس الموصل، فتنتج قوة مقاومة تعاكس السقوط وتحوله لحرارة.', ['Recall Lenz’s law eddy-current braking.', 'تذكر الكبح بالتيارات الدوامية وقانون لنز.', 'Opposing induced field resists magnet motion.']],
    ['easy', 'If an ideal step-up transformer triples voltage from 120 V to 360 V, what happens to the output current compared to the input current?', 'إذا ضاعف محول مثالي رافع للجهد قيمة الجهد ٣ مرات من ١٢٠ فولت إلى ٣٦٠ فولت، كيف يتغير التيار الخارج مقارنة بالداخل؟', 'Output current drops to one-third of the input current', 'ينخفض التيار الخارج إلى ثلث التيار الداخل', [['Output current triples along with voltage', 'يتضاعف ٣ مرات'], ['Output current stays identical', 'يبقى ثابتاً'], ['Output current drops to one-ninth', 'ينخفض للتسع']], 'By power conservation P_in = P_out (V_p I_p = V_s I_s), stepping voltage up 3× cuts current by 1/3.', 'المحول لا يخلق طاقة؛ رفع الجهد ٣ مرات يستلزم انخفاض التيار للثلث لتحفظ القدرة \\(VI\\).', ['Conserve power V_p I_p = V_s I_s.', 'طبق حفظ القدرة بين الملفين.', '3× V → 1/3 × I.']],
    ['easy', 'Which household device converts mechanical rotational energy directly into electrical energy using Faraday induction?', 'أي جهاز يحوّل الطاقة الحركية الدورانية مباشرة إلى طاقة كهربائية باستخدام حث فاراداي؟', 'An electric generator (dynamo/alternator)', 'المولد الكهربائي (الدينامو)', [['A DC electric motor', 'المحرك الكهربائي'], ['A step-down transformer', 'المحول الخافض للجهد'], ['A parallel-plate capacitor', 'المكثف المتوازي اللوحين']], 'Rotating a coil in a magnetic field sweeps changing flux through the loops, generating EMF from mechanical work.', 'تدوير ملف داخل مجال مغناطيسي يغير التدفق باستمرار فيولد تياراً كهربائياً من الشغل الميكانيكي.', ['Distinguish generator (Mech → Elec) from motor (Elec → Mech).', 'فرّق بين المولد والمحرك والمحول.', 'Spinning coil produces electricity = generator.']],
    ['medium', 'An electron traveling north enters a magnetic field pointing straight vertically DOWNWARD into the ground. Which direction does the initial magnetic force push the electron?', 'يتحرك إلكترون شمالاً ويدخل مجالاً مغناطيسياً متجهاً رأسياً للأسفل نحو الأرض. إلى أي اتجاه تدفعه القوة المغناطيسية؟', 'Straight WEST', 'نحو الغرب تماماً', [['Straight EAST', 'نحو الشرق'], ['Straight UPWARD', 'رأسياً للأعلى'], ['Straight SOUTH', 'نحو الجنوب']], 'Right-hand cross product v⃗(North) × B⃗(Down) points East; multiplying by negative electron charge q = −e flips force to WEST!', 'حاصل الضرب الاتجاهي (شمال × أسفل) يشير شرقاً، وبسبب شحنة الإلكترون السالبة تنعكس القوة إلى الغرب.', ['Apply v⃗ × B⃗ for positive charge first, then flip sign for electron.', 'طبق قاعدة اليد اليمنى للشحنة الموجبة ثم اعكس الاتجاه للإلكترون.', 'North × Down = East → flip (−) → West!']],
    ['medium', 'A rectangular wire loop sits motionless completely inside a huge uniform magnetic field. Under which change will ZERO EMF be induced?', 'حلقة مستطيلة ساكنة بالكامل داخل مجال مغناطيسي منتظم واسع. أي تغيير لن يولّد أي قوة دافعة مستحثة؟', 'Translating the loop sideways slowly inside the uniform field without rotating or tilting', 'تحريك الحلقة جانبياً ببطء داخل المنطقة المنتظمة دون تدويرها أو إخراجها', [['Rotating the loop around its diameter', 'تدوير الحلقة حول قطرها'], ['Pulling the loop halfway out of the field', 'سحب الحلقة لخارج المجال'], ['Decreasing the magnetic field strength smoothly', 'خفض شدة المجال تدريجياً']], 'Translating inside a uniform region leaves area, field B, and angle θ constant, so ΔΦ_B = 0 and induced EMF is zero.', 'ما دامت الحلقة بالكامل داخل مجال منتظم ولم يتغير اتجاهها ولا شدة المجال، يبقى التدفق ثابتاً فينعدم الحث.', ['Check whether Φ_B = B A cos θ actually changes.', 'تحقق هل تغير التدفق المغناطيسي أم بقي ثابتاً؟', 'Constant B, A, θ → zero ΔΦ.']],
    ['medium', 'How does doubling the rotational frequency ω of an AC generator coil affect BOTH the peak induced voltage and the AC frequency?', 'كيف تؤثر مضاعفة السرعة الزاوية ω لملف مولد تيار متردد على كل من ذروة الجهد المتولد وتردد التيار؟', 'Both peak voltage (NBAω) AND output frequency (ω/2π) double', 'يتضاعف كل من الجهد الأقصى وتردد التيار المتردد مرتين معاً', [['Frequency doubles while peak voltage stays unchanged', 'يتضاعف التردد ويثبت الجهد'], ['Peak voltage doubles while frequency stays constant', 'يتضاعف الجهد ويثبت التردد'], ['Peak voltage quadruples while frequency doubles', 'يتضاعف الجهد ٤ مرات']], 'Spinning twice as fast sweeps flux twice per second (2× f) AND doubles rate dΦ/dt (2× ε_max).', 'مضاعفة سرعة الدوران تضاعف عدد الدورات في الثانية وتضاعف معدل تغير التدفق المغناطيسي معاً.', ['Inspect ε_max = N B A ω and f = ω / (2π).', 'تأمل علاقة كل من الجهد الأقصى والتردد بالسرعة الزاوية.', 'Both scale linearly with ω!']],
    ['medium', 'Two isotopes of Neon (²⁰Ne and ²²Ne) carry identical +1e charge and enter a mass spectrometer at identical speed v perpendicular to B. Which curves into a wider circle?', 'نظيران للنيون (²⁰Ne و²²Ne) لهما الشحنة نفسها (+1e) ويدخلان مطياف الكتلة بالسرعة نفسها عمودياً على المجال B. أيهما يرسم دائرة أكبر؟', '²²Ne bends into a wider radius (r = mv/qB scales directly with mass)', 'النظير الأثقل ²²Ne يرسم نصف قطر أكبر لتناسب نصف القطر طردياً مع الكتلة', [['²⁰Ne bends into a wider radius', 'النظير الأخف ٢٠ يرسم دائرة أكبر'], ['Both follow the exact same circle because charge and speed match', 'يرسمان المسار نفسه تماماً'], ['²²Ne stops midway inside the magnetic chamber', 'يتوقف الأثقل في المنتصف']], 'At identical v, q, and B, greater mass gives greater inertia (r = mv/qB), curving less sharply into a larger radius.', 'بنفس السرعة والشحنة والمجال، يمتلك النظير الأثقل قصوراً أكبر فينحني بصعوبة أكبر ويرسم نصف قطر أوسع.', ['Check r = m v / (q B) as m increases.', 'انظر لموقع الكتلة في قانون نصف قطر مطياف الكتلة.', 'Heavier ion → larger orbit radius.']],
    ['medium', 'Why are laminated thin iron sheets insulated by varnish used in transformer cores instead of a single solid iron block?', 'لماذا يُصنع قلب المحول الحديدي من شرائح رقيقة معزولة بدلاً من كتلة حديدية مصمتة واحدة؟', 'Laminations break up circulating eddy-current loops, sharply slashing resistive I²R core heat loss', 'لتقطيع مسار التيارات الدوامية الدائرية وتقليل الفقد الحراري المهدر داخل القلب الحديدي', [['Laminations double magnetic saturation limit', 'تضاعف حد التشبع المغناطيسي'], ['Solid iron cannot conduct magnetic flux', 'الحديد المصمت لا ينقل التدفق'], ['Varnish layers generate extra step-up voltage', 'الورنيش يولد جهداً إضافياً']], 'Thin insulated laminations confine induced eddy voltages to narrow strips with high electrical resistance, minimizing core heating.', 'تقييد التيارات الدوامية ضمن شرائح ضيقة معزولة يرفع مقاومتها ويقلل الضياع الحراري بكفاءة عالية.', ['Recall eddy-current heating losses in solid conductors.', 'تذكر كيفية تقليل التيارات الدوامية في قلوب المحولات.', 'Slice core perpendicular to eddy loops!']],
    ['medium', 'A circular wire loop shrinks inward uniformly toward a point inside a steady perpendicular magnetic field pointing INTO the page. Which direction does induced current flow?', 'حلقة سلكية دائرية مرنة تنكمش للداخل داخل مجال مغناطيسي ثابت متجه إلى داخل الصفحة. في أي اتجاه يسري التيار المستحث؟', 'Clockwise (generating inward flux to oppose the loss of inward flux)', 'مع اتجاه عقارب الساعة لتوليد مجال داخلي يعوض نقص التدفق للداخل', [['Counter-clockwise', 'عكس عقارب الساعة'], ['Zero current because B stays constant', 'ينعدم التيار لثبات شدة المجال'], ['Alternating back and forth rapidly', 'يتردد ذهاباً وإياباً']], 'Shrinking area A reduces inward flux Φ = B A; by Lenz’s law, induced current flows clockwise to restore inward magnetic flux.', 'تقلص مساحة الحلقة ينقص التدفق المتجه للداخل؛ فيسري تيار مع عقارب الساعة حسب لنز ليعوّض هذا النقص.', ['Check whether inward flux is increasing or decreasing.', 'هل يتزايد التدفق للداخل أم يتناقص عند تقلص المساحة؟', 'Decreasing inward flux → induced field must also point IN (clockwise).']],
    ['medium', 'Why does an AC circuit reading "220 V" on a wall outlet actually peak near 311 V?', 'لماذا تبلغ القيمة العظمى لجهد مأخذ منزلي مكتوب عليه ٢٢٠ فولت نحو ٣١١ فولت؟', 'Rated AC voltages specify RMS value (220 V), whose sinusoidal peak is √2 × 220 ≈ 311 V', 'لأن التقييم الرسمي يحدد الجهد الفعال، وقيمة القمة الجيبية تساويه مضروباً في جذر ٢', [['Wall friction adds 91 V surge spikes', 'الاحتكاك يضيف ٩١ فولت'], ['Peak voltage equals twice RMS divided by 1.41', 'تساوي ضعف الجهد مقسوماً على ١٫٤١'], ['Outlets average three phases together', 'محصلة ثلاثة أطوار']], 'RMS voltage matches the DC equivalent for heating power, sitting at V_peak / √2 for sine waves.', 'الجهد الفعال يعادل التيار المستمر في التسخين ويساوي القمة مقسومة على جذر ٢.', ['Multiply 220 × √2 ≈ 220 × 1.414.', 'اضرب ٢٢٠ في جذر ٢.', 'V_peak = √2 V_rms.']],
    ['medium', 'An inductor carries steady current I and stores magnetic field energy ½ L I². How does stored magnetic energy change if current triples?', 'ملف حثي يمر فيه تيار I ويخزن طاقة مغناطيسية \\(\\frac{1}{2}LI^2\\). كيف تتغير الطاقة المختزنة إذا تضاعف التيار ٣ مرات؟', 'Stored magnetic energy increases nine-fold (9×)', 'تتضاعف الطاقة المغناطيسية المختزنة تسع مرات (9×)', [['Energy triples (3×)', 'تتضاعف ٣ مرات'], ['Energy increases six-fold (6×)', 'تتضاعف ٦ مرات'], ['Energy stays unchanged', 'تبقى ثابتة']], 'Because U_L = ½ L I² scales with current squared, 3× current multiplies energy by 3² = 9.', 'الطاقة في الملف تتناسب مع مربع التيار؛ لذا زيادة التيار ٣ مرات تضاعف الطاقة ٩ مرات.', ['Inspect exponent on I in ½ L I².', 'انظر لأس التيار في قانون طاقة الملف.', '3² = 9.']],
    ['medium', 'A horizontal north-bound wire carries current straight north through Earth’s horizontal northward magnetic field. What magnetic force acts on the wire?', 'سلك أفقي يحمل تياراً نحو الشمال الجغرافي في منطقة يتجه فيها المجال المغناطيسي الأرضي أفقياً نحو الشمال أيضاً. ما القوة المغناطيسية المؤثرة عليه؟', 'Zero magnetic force', 'صفر (لا توجد قوة مغناطيسية)', [['Strong upward lift', 'قوة رفع للأعلى'], ['Strong downward pull', 'قوة سحب للأسفل'], ['Force pointing due East', 'قوة نحو الشرق']], 'Current and magnetic field run parallel (θ = 0°), making F = I L B sin 0° = 0.', 'التيار موازٍ للمجال المغناطيسي (الزاوية صفر)، فتكون القوة المغناطيسية صفراً.', ['Check angle θ between current and field.', 'ما الزاوية بين التيار والمجال؟', 'Parallel → sin 0° = 0.']],
    ['medium', 'Why do charged solar-wind particles spiral in helices around Earth’s magnetic field lines toward the polar auroras?', 'لماذا تتحرك جسيمات الرياح الشمسية المشحونة في مسارات حلزونية حول خطوط المجال المغناطيسي الأرضي نحو القطبين؟', 'The perpendicular velocity component circles around field lines while the parallel velocity component glides freely along them', 'لأن المركبة العمودية للسرعة تدور دائرياً حول خط المجال بينما تنساب المركبة الموازية دون مقاومة على طوله', [['Gravity twists the particles into cones', 'الجاذبية تلوي المسار'], ['Earth’s electric field spins protons axially', 'المجال الكهربائي يديرها'], ['Solar radiation pressure bends straight paths into helices', 'ضغط الإشعاع يحني المسار']], 'Parallel motion experiences zero Lorentz force (continues along B⃗) while perpendicular motion executes uniform circular cyclotron motion—combining into a helix!', 'لا تتأثر المركبة الموازية للمجال بأي قوة فتتقدم للأمام، بينما تنحني المركبة العمودية في دائرة فيجتمعان في مسار لولبي.', ['Decompose velocity into v_parallel and v_perpendicular to B⃗.', 'حلل سرعة الجسيم إلى مركبة موازية للمجال وأخرى عمودية عليه.', 'Translation + circle = helix.']],
    ['medium', 'What distinguishes Earth’s geographic North Pole from the magnetic pole located near the Arctic?', 'ما الذي يميز القطب الشمالي الجغرافي للأرض عن القطب المغناطيسي الموجود قرب القطب الشمالي؟', 'The pole near the geographic North acts magnetically as a SOUTH magnetic pole (attracting a compass needle’s North tip)', 'القطب القريب من الشمال الجغرافي هو فيزيائياً قطب مغناطيسي جنوبي يجذب الطرف الشمالي لإبرة البوصلة', [['Both are strictly North magnetic poles', 'كلاهما قطب مغناطيسي شمالي'], ['Geographic North has zero vertical magnetic field', 'ينعدم المجال المغناطيسي هناك'], ['Compasses point South everywhere in the Northern Hemisphere', 'تشير البوصلة جنوباً في النصف الشمالي']], 'Opposite poles attract: because a compass needle’s North pole points North, the Arctic magnetic pole is actually a magnetic S-pole.', 'الأقطاب المختلفة تتجاذب؛ وبما أن القطب الشمالي للبوصلة ينجذب شمالاً، فذلك الموضع قطب مغناطيسي جنوبي.', ['Remember opposite magnetic poles attract.', 'تذكر قاعدة تجاذب الأقطاب المغناطيسية المختلفة.', 'Compass N-pole points to Arctic → Arctic = magnetic S-pole!']],
    ['medium', 'Which effect explains why a spinning aluminum disk stops immediately when swinging between strong magnet poles?', 'أي تأثير يفسر توقف قرص ألمنيوم دوار فوراً عند دخوله بين قطبي مغناطيس قوي؟', 'Magnetic eddy-current damping dissipating kinetic energy as heat in aluminum', 'التخميد بالتيارات الدوامية الذي يحوّل الطاقة الحركية للقرص إلى حرارة داخل الألمنيوم', [['Ferromagnetic attraction locking aluminum permanently', 'جذب مغناطيسي دائم للألمنيوم'], ['Static electric charging on the disk rim', 'شحن كهربائي ساكن على الحافة'], ['Air turbulence inside the magnet gap', 'اضطراب الهواء داخل الفجوة']], 'Moving conductor slices varying flux, inducing circulating eddy currents whose Lorentz force opposes motion (used in train/roller-coaster eddy brakes).', 'الموصل المتحرك يقطع تدفقاً متغيراً فتتولد فيه تيارات دوامية تقاوم حركته وتبدد طاقته كحرارة.', ['Non-magnetic aluminum conducts eddy currents well!', 'الألمنيوم موصل ممتاز يسمح بتكون تيارات دوامية رغم عدم انجذابه للمغناطيس.', 'Lenz braking converts KE to Joule heat.']],
    ['medium', 'If a transformer has 90% efficiency rather than 100%, how does output power compare with input power?', 'إذا كانت كفاءة محول حقيقي ٩٠٪ بدلاً من ١٠٠٪، فكيف تقارن القدرة الخارجة بالقدرة الداخلة؟', 'Output power equals 90% of input power (10% lost to coil I²R heat, hysteresis, and eddy losses)', 'القدرة الخارجة تساوي ٩٠٪ من الداخلة بينما تُفقد ١٠٪ كحرارة في الأسلاك والقلب الحديدي', [['Output voltage exceeds turns-ratio prediction', 'يرتفع الجهد فوق نسبة اللفات'], ['Output power equals 110% of input power', 'القدرة الخارجة ١١٠٪'], ['Output frequency drops by 10%', 'ينخفض التردد بنسبة ١٠٪']], 'Real transformers lose energy via copper winding resistance, core eddy currents, and magnetic hysteresis, leaving P_out = η P_in.', 'المقاومة النحاسية والتيارات الدوامية والتخلف المغناطيسي تبدد ١٠٪ من الطاقة حرارةً، فتكون القدرة الخارجة ٩٠٪ من الداخلة.', ['Apply P_out = η P_in.', 'طبق تعريف الكفاءة على القدرة.', 'Transformers cannot amplify power; η < 1.']],
    ['hard', 'A strong bar magnet falls vertically N-pole first toward a horizontal copper ring sitting on a table. Before the magnet reaches the ring, what force does the ring exert on the magnet?', 'يسقط قضيب مغناطيسي قوياً بقطبه الشمالي أولاً نحو حلقة نحاسية أفقية. قبل وصوله إليها، ما نوع القوة التي تؤثر بها الحلقة في المغناطيس؟', 'An upward REPULSIVE magnetic force opposing the magnet’s approach', 'قوة تنافر مغناطيسية للأعلى تقاوم اقتراب المغناطيس', [['A downward attractive pull speeding up fall', 'قوة جذب للأسفل'], ['Zero force until physical contact occurs', 'لا توجد قوة قبل التلامس'], ['A sideways horizontal torque only', 'عزم جانبي فقط']], 'By Lenz’s law, increasing downward flux induces an upward magnetic pole (North face on top of ring) repelling the falling N-pole.', 'حسب قانون لنز، تزايد التدفق الساقط يولد في الحلقة وجهاً شمالياً للأعلى يتنافر مع القطب الشمالي الساقط ليبطئه.', ['Apply Lenz’s law: oppose the incoming N-pole.', 'طبق قانون لنز بمقاومة اقتراب القطب الشمالي.', 'Ring top becomes North → repels incoming North!']],
    ['hard', 'Once that falling magnet passes completely through the copper ring and moves away BELOW it (S-pole leaving downward), what force does the ring exert now?', 'بعد أن يعبر المغناطيس الحلقة كاملة ويبتعد هابطاً أسفلها (قطبه الجنوبي يبتعد للأسفل)، ما القوة المؤثرة عليه من الحلقة؟', 'Still an UPWARD ATTRACTIVE pull opposing the magnet’s departure', 'قوة جذب للأعلى تقاوم ابتعاد المغناطيس عن الحلقة', [['A downward repulsive push accelerating it away', 'دفع للأسفل'], ['Zero induced force once outside', 'تنعدم القوة'], ['Horizontal spin torque', 'عزم دوران أفقي']], 'As the S-pole moves away below, downward flux weakens; Lenz’s law turns the ring bottom into an N-pole to attract and oppose departure!', 'ابتعاد القطب الجنوبي يقلل التدفق، فيولد التيار المستحث في أسفل الحلقة قطباً شمالياً يجذب الجنوبي المبتعد ليقاوم ابتعاده.', ['Apply Lenz’s law to decreasing downward flux.', 'طبق لنز على تناقص التدفق أثناء الابتعاد.', 'Lenz ALWAYS opposes motion—repels approach AND attracts departure!']],
    ['hard', 'In a velocity selector with crossed uniform E and B fields, an ion of double charge (+2e) and double mass (2m) enters at the exact same selected speed v = E/B. What happens?', 'في منتقي سرعة بمجالين متعامدين، دخل أيون مضاعف الشحنة (+2e) ومضاعف الكتلة (2m) بالسرعة المنتقاة نفسها \\(v = E/B\\). ماذا يحدث له؟', 'It STILL passes completely straight undeflected because both q and m cancel in qE = qvB', 'يعبر في خط مستقيم دون أي انحراف أيضاً لأن الشحنة والكتلة لا تؤثران على شرط الاتزان \\(v = E/B\\)', [['It deflects twice as much toward the electric plate', 'ينحرف للضعف نحو الكهربائي'], ['It deflects strongly toward the magnetic direction', 'ينحرف بشدة مغناطيسياً'], ['It slows down inside the selector', 'يتباطأ داخل المنتقي']], 'Both electric force qE and magnetic force qvB scale identically with q and ignore m, so qE = qvB holds for EVERY charge/mass ratio at v = E/B!', 'كل من القوة الكهربائية والمغناطيسية تتناسب طردياً مع الشحنة، فتتساويان عند السرعة \\(E/B\\) أياً كانت الشحنة أو الكتلة.', ['Check whether q or m remains in v = E / B.', 'تحقق هل تظهر الكتلة أو الشحنة في شرط المرور المستقيم.', 'Only speed v = E/B determines straight passage!']],
    ['hard', 'Why does a coil spinning inside an electric motor produce a "back EMF" that reduces current once the motor reaches full cruising speed?', 'لماذا يولّد ملف المحرك الكهربائي أثناء دورانه "قوة دافعة عكسية" تقلل التيار عندما يبلغ سرعته القصوى؟', 'Spinning the armature coils in the motor’s own magnetic field acts simultaneously as a generator opposing applied voltage', 'لأن دوران الملف داخل المجال المغناطيسي للمحرك نفسه يجعله يعمل كمولد يولّد قوة دافعة تعاكس جهد البطارية', [['Copper wires grow cold at high RPM', 'تبرد الأسلاك عند الدوران السريع'], ['Friction generates opposite static charge', 'الاحتكاك يولّد شحنة معاكسة'], ['Commutator brushes lose all contact at high speed', 'تفقد الفرش التلامس']], 'Moving loops cut magnetic flux lines automatically; by Lenz’s law, generated back EMF opposes the driving source (I = (V − ε_back)/R).', 'حركة الملف داخل المجال تولد حثاً عكسياً وفق لنز يعاكس المصدر؛ لذا يكون تيار الإقلاع عالياً ثم ينخفض عند الدوران.', ['Combine motor drive with Faraday generator induction inside the same spinning coil.', 'تذكر أن كل محرك دوار هو مولد في الوقت نفسه.', 'Explains why stalled motors draw huge surge current!']],
    ['hard', 'An open-ended metal loop with a small air gap moves sideways across a uniform magnetic field. Is there an induced voltage across the gap, and does current flow?', 'حلقة معدنية مفتوحة بها ثغرة هوائية صغيرة تتحرك داخل مجال متغير؟ لا، تتحرك لتخرج من مجال مغناطيسي منتظم. هل ينشأ فرق جهد عبر الثغرة وهل يسري تيار؟', 'A nonzero induced EMF voltage appears across the gap, while steady current stays ZERO because the circuit is open', 'تنشأ قوة دافعة كهربائية مستحثة بين طرفي الثغرة، لكن التيار يساوي صفراً لأن المسار مفتوح', [['Both EMF and current are zero because loop is broken', 'ينعدمان معاً'], ['Both EMF and large current flow across the air', 'يسري تيار كبير'], ['Current flows while voltage equals zero', 'يسري تيار بجهد صفر']], 'Faraday’s law generates potential difference along the moving metal segments regardless of whether the loop closes, though open air prevents current flow.', 'تتراكم الشحنات على طرفي السلك مكونة فرق جهد مستحث، غير أن فتح الدائرة يمنع استمرار مرور التيار.', ['Separate induced EMF (electric field pushing charges to ends) from closed-loop current.', 'فرّق بين تولد فرق الجهد المستحث وسريان التيار في دائرة مغلقة.', 'Open circuit → V ≠ 0, I = 0!']],
    ['hard', 'A circular loop of wire sits in the plane of the page inside a magnetic field pointing out of the page that suddenly reverses direction in 0.1 s (from +B to −B). What is ΔΦ_B?', 'حلقة دائرية مساحتها A في مجال مغناطيسي عمودي شدته +B انعكس اتجاهه فجأة ليصبح −B خلال ٠٫١ ثانية. ما مقدار التغير الكلي في التدفق؟', '2 B A (twice B A, not zero!)', 'ضعف القيمة (\\(2BA\\)) وليس صفراً', [['Zero because field magnitude stayed at B', 'صفر لتساوي المقدار'], ['B A (half of the flip)', 'نصف القيمة الكلية (BA)'], ['B A / 2', 'نصف BA']], 'Reversing vector direction flips flux from +BA to −BA, giving ΔΦ_B = (−BA) − (+BA) = −2BA (magnitude 2BA)!', 'انعكاس الاتجاه يقلب التدفق من موجب إلى سالب؛ فيكون الفرق بينهما ضعف القيمة الأصلية \\(2BA\\).', ['Compute Φ_final − Φ_initial = (−BA) − (+BA).', 'اطرح التدفق الابتدائي الموجب من النهائي السالب.', 'Reversal = double the single-pass flux change!']],
    ['hard', 'Why does the induced current in a conducting loop depend on loop RESISTANCE R whereas the induced EMF does NOT?', 'لماذا تعتمد شدة التيار المستحث في حلقة موصلة على مقاومتها الكهربائية R بينما لا تعتمد القوة الدافعة المستحثة على R؟', 'EMF depends solely on N and rate dΦ_B/dt (Faraday), while Ohm’s law sets I = |ε| / R', 'لأن القوة الدافعة تحددها سرعة تغير التدفق فقط (فاراداي)، بينما يحكم قانون أوم التيار \\(I = \\mathcal{E}/R\\)', [['Higher resistance boosts magnetic flux rate', 'المقاومة العالية تزيد التدفق'], ['Faraday’s law divides dΦ/dt by R', 'قانون فاراداي يقسم على R'], ['Copper loops have zero inductance', 'حلقات النحاس عديمة الحث']], 'A plastic loop experiences the exact same induced electric field/EMF as a copper loop of equal size, yet virtually zero current flows due to huge R.', 'حلقة من مادة ضعيفة التوصيل تتعرض للقوة الدافعة نفسها لكن تيارها يكون ضئيلاً جداً لارتفاع مقاومتها.', ['Check Faraday ε = −N ΔΦ/Δt vs Ohm I = ε/R.', 'انظر إلى قانوني فاراداي وأوم منفصلين.', 'EMF is set by flux change; current = EMF / R.']],
    ['hard', 'A proton enters a region containing BOTH a uniform electric field E⃗ and a uniform magnetic field B⃗ pointing PARALLEL to each other along +x, with initial proton speed along +y. Describe the path.', 'دخل بروتون منطقة بها مجال كهربائي ومجال مغناطيسي متوازيان معاً في اتجاه (+x)، وكانت سرعته الابتدائية في اتجاه (+y). صف مسار البروتون.', 'A helix along +x whose pitch spacing stretches wider and wider over time', 'مسار حلزوني على طول محور (+x) تزداد المسافة بين لفاته باستمرار مع الزمن', [['A flat circle confined strictly to the y-z plane', 'دائرة مستوية ثابتة'], ['A straight parabola bending only in x-y', 'قطع مكافئ مستوٍ'], ['Stationary oscillation back and forth at origin', 'اهتزاز ثابت في الأصل']], 'Magnetic force bends y-velocity into a circle in the y-z plane while parallel electric force continuously accelerates the proton along +x, stretching the helix pitch.', 'يدير المجال المغناطيسي السرعة في مستوى (y-z)، بينما يسرّع المجال الكهربائي الموازي لـ (+x) الجسيم للأمام باستمرار فتتباعد الحلقات.', ['Combine magnetic circling in y-z with constant +x electric acceleration.', 'ادمج الدوران المغناطيسي في y-z مع التسارع الكهربائي المستمر في x.', 'Circle in y-z + accelerating x = expanding-pitch helix!']],
    ['hard', 'What happens to the energy stored inside an air-core inductor carrying constant current I if an iron core (permeability κ_m = 500) is slid inside while current I stays constant?', 'ملف لولبي يمر به تيار ثابت I. إذا أُدخل بداخله قلب حديدي يرفع معامل الحث الذاتي ٥٠٠ مرة مع بقاء التيار I ثابتاً، فكيف تتغير الطاقة المغناطيسية المختزنة؟', 'Stored magnetic energy increases 500× (since U_L = ½ L I² scales linearly with L)', 'تزداد الطاقة المغناطيسية المختزنة ٥٠٠ مرة لأن \\(U_L = \\frac{1}{2}LI^2\\) طردية مع L', [['Stored energy drops 500×', 'تقل ٥٠٠ مرة'], ['Stored energy stays unchanged because current is fixed', 'تبقى ثابتة'], ['Stored energy increases 250,000×', 'تزداد مربع ٥٠٠ مرة']], 'Because inductance L scales directly with core permeability μ and U_L = ½ L I², at fixed current energy scales directly with L.', 'معامل الحث الذاتي يرتفع ٥٠٠ ضعف بإدخال الحديد، وعند ثبات التيار تتضاعف الطاقة المخزنة ٥٠٠ ضعف أيضاً.', ['Check U_L = ½ L I² when L → 500 L at constant I.', 'تحقق من علاقة الطاقة الحثية بمعامل الحث عند ثبات التيار.', 'Direct proportionality to L!']],
    ['hard', 'Two circular coils sit coaxially side by side: Coil 1 carries steady clockwise current that is suddenly switched OFF. Which way does induced current flow in Coil 2?', 'ملفان دائريان متجاوران على المحور نفسه؛ يمر في الأول تيار مستمر مع عقارب الساعة ثم فُتح مفتاح الدائرة فجأة لينقطع التيار. ما اتجاه التيار المستحث في الملف الثاني؟', 'Clockwise (trying to sustain the vanishing magnetic flux from Coil 1)', 'مع عقارب الساعة (لمقاومة تلاشي المجال المغناطيسي الصادر من الملف الأول)', [['Counter-clockwise', 'عكس عقارب الساعة'], ['Zero induced current because coils do not touch', 'لا ينشأ تيار لعدم التلامس'], ['Alternating sinusoidal wave', 'تيار متردد متذبذب']], 'When Coil 1’s clockwise flux dies away, Lenz’s law drives a clockwise current in Coil 2 to support and maintain the fading flux.', 'عند هبوط التيار يتناقص التدفق المغناطيسي، فيحاول الملف الثاني تعويض النقص بتوليد تيار مستحث في الاتجاه نفسه.', ['Apply Lenz’s law when primary flux suddenly drops toward zero.', 'طبق قانون لنز عند هبوط التدفق المغناطيسي نحو الصفر.', 'Loss of clockwise flux → induced clockwise current opposes loss.']],
    ['hard', 'Why does a real transformer hum audibly at twice the AC line frequency (120 Hz for 60 Hz power)?', 'لماذا يصدر المحول الكهربائي طنيناً مسموعاً بتردد يساوي ضعف تردد الشبكة (١٢٠ هرتز لشبكة ٦٠ هرتز)؟', 'Magnetostriction stretches the iron core symmetrically on BOTH positive and negative current peaks twice per cycle', 'لأن التمدد المغناطيسي للقلب الحديدي يحدث عند قمتي الموجة الموجبة والسالبة معاً أي مرتين في كل دورة', [['Transformers convert 60 Hz into 120 Hz AC', 'يحول المحول التردد للضعف'], ['Copper windings vibrate only at double harmonics', 'الأسلاك تهتز بالتوافق الثاني'], ['Air pressure inside laminations doubles voltage', 'ضغط الهواء يضاعف التردد']], 'Core elongation depends on B² (independent of field polarity), peaking twice every full AC period (2 × 60 = 120 Hz).', 'تمدد الحديد المرن يعتمد على مربع شدة المجال بغض النظر عن القطبية؛ فيبلغ ذروته مرتين كل دورة.', ['Check whether magnetostriction depends on B or B².', 'هل يعتمد استطالة القلب المغناطيسية على اتجاه القطب أم على شدته المربعة؟', 'Two peaks per sine cycle → 2f hum!']],
    ['hard', 'How can an engineer double the self-inductance L of a long cylindrical air-core solenoid without changing its length or cross-sectional area?', 'كيف يستطيع مهندس مضاعفة معامل الحث الذاتي L لملف لولبي طويل دون تغيير طوله أو مساحة مقطعه؟', 'Increase total winding turns N by factor √2 (since L = μ₀ N² A / l)', 'زيادة عدد اللفات الكلي بمقدار جذر ٢ (لأن الحث يتناسب مع مربع عدد اللفات)', [['Double total winding turns N (2×)', 'مضاعفة عدد اللفات مرتين'], ['Double the DC current flowing through it', 'مضاعفة شدة التيار'], ['Halve the wire gauge thickness only', 'تقليص سمك السلك للنصف']], 'Because inductance L = μ₀ N² A / l scales as N², doubling L requires √2 × N (whereas doubling N quadruples L!).', 'يتناسب الحث الذاتي مع مربع عدد اللفات؛ لذا لمضاعفة الحث مرتين يلزم ضرب عدد اللفات في جذر ٢ فقط.', ['Inspect exponent on N in L = μ₀ N² A / l.', 'انظر إلى أس عدد اللفات في قانون معامل الحث الذاتي.', '(√2)² = 2.']],
    ['hard', 'Suppose an AC circuit contains a pure resistor wired to an AC voltage source. How do the phases of instantaneous current and voltage compare?', 'في دائرة تيار متردد تحتوي على مقاومة أومية صرفة فقط متصلة بمصدر متردد، ما علاقة الطور بين التيار اللحظي والجهد اللحظي؟', 'Current and voltage are strictly IN PHASE (0° phase lag, peaking together)', 'التيار والجهد متفقان تماماً في الطور (فرق الطور صفر ويبلغان القمة معاً)', [['Current leads voltage by 90°', 'يتقدم التيار بـ ٩٠°'], ['Current lags voltage by 90°', 'يتأخر التيار بـ ٩٠°'], ['Current and voltage sit 180° opposite', 'متعاكسان بزاوية ١٨٠°']], 'Ohmic relation i(t) = v(t)/R holds instantaneously at every moment, keeping zero phase offset.', 'العلاقة اللحظية \\(i(t) = v(t)/R\\) تجعل التيار يتبع الجهد لحظة بلحظة دون تأخير أو تقديم طوري.', ['Contrast pure R (0° phase) vs pure C (I leads 90°) vs pure L (I lags 90°).', 'فرّق بين المقاومة الصرفة والمكثف والملف في فرق الطور.', 'Pure resistor = zero phase shift.']],
  ];
  pushConcepts(out, concepts, ['Magnetic Forces', 'القوى المغناطيسية', 'Electromagnetic Induction', 'الحث الكهرومغناطيسي'], 'E6');
  return finalizeChapter('est2phys-magnetism-induction', out);
}

// ── Ch 7: Fluids, Ideal Gases & Thermodynamics ────────────────────────────────
function buildEst2Ch7() {
  const out = [];
  const push = (spec, sub) => out.push({ sub, spec });
  const rigs = [
    ['a deep-sea hydrostatic tank', 'خزان ضغط مائي عميق', 'during submergence testing', 'أثناء اختبار الغمر'],
    ['a hydraulic garage lift', 'رافعة هيدروليكية للسيارات', 'under incompressible oil pressure', 'تحت ضغط زيت غير قابل للانضغاط'],
    ['a Venturi flow-channel pipe', 'أنبوب تدفق فنتوري', 'during fluid continuity calibration', 'أثناء معايرة الجريان'],
    ['an insulated calorimeter flask', 'مسعر حراري معزول', 'under controlled thermal mixing', 'في تجربة خلط حراري'],
    ['a frictionless gas piston cylinder', 'أسطوانة غاز بمكبس أملس', 'inside a thermostatic bath', 'داخل حمام حراري مضبوط'],
    ['a Carnot heat-engine cycle rig', 'منصة دورة كارنو الحرارية', 'between hot and cold reservoirs', 'بين مستودعين حراريين'],
    ['a stainless heat-exchanger rod', 'قضيب توصيل حراري معدني', 'between regulated end plates', 'بين لوحين ثابتي الحرارة'],
    ['an elevated water storage tower', 'خزان مياه علوي مفتوح', 'feeding a lower discharge nozzle', 'يغذي فتحة تصريف سفلية'],
  ];

  // 1. Easy: Hydrostatic pressure P_abs = 101 + 9.8 * h (in kPa for fresh water)
  for (let k = 0; k < 8; k++) {
    const h = 5 + k * 5;
    const P = roundNice(101 + 9.8 * h);
    const [rE, rA, cE, cA] = rigs[k];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Hydrostatic Depth Pressure Log (${k})`, `جدول الضغط الهيدروستاتيكي (${k})`, ['Surface P0 (kPa)', 'Depth h (m)', 'Density (kg/m^3)'], ['الضغط الجوي', 'العمق', 'الكثافة'], [['101', String(h), '1000']], [['101', String(h), '1000']])
      : fKind === 'graph'
        ? H.figPlot(`Hydrostatic Depth Curve (P0=101 kPa)`, `منحنى الضغط المطلق مع العمق`, [0, h + 5], [90, P + 30], ['101 + 9.8*x'], [[h, P]])
        : {};
    const midEn = k % 2 === 0
      ? `a pressure sensor rests \\(${h}\\text{ m}\\) below the surface of open freshwater (\\(\\rho = 1000\\text{ kg/m}^3\\), \\(g = 9.8\\text{ m/s}^2\\), atmospheric \\(P_0 = 101\\text{ kPa}\\))`
      : `submerged \\(${h}\\text{ m}\\) deep in a freshwater pool (\\(\\rho = 1000\\text{ kg/m}^3\\), \\(g = 9.8\\text{ m/s}^2\\)) open to \\(101\\text{ kPa}\\) air`;
    const midAr = k % 2 === 0
      ? `يقع حساس ضغط على عمق \\(${h}\\text{ m}\\) تحت سطح ماء عذب مفتوح للهواء الجوي (\\(P_0 = 101\\text{ kPa}\\) و\\(\\rho = 1000\\text{ kg/m}^3\\) و\\(g = 9.8\\text{ m/s}^2\\))`
      : `تحت عمق \\(${h}\\text{ m}\\) من سطح ماء عذب (كثافته \\(1000\\text{ kg/m}^3\\) و\\(g = 9.8\\)) معرض لضغط جوي \\(101\\text{ kPa}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the total absolute fluid pressure', '\\(\\text{kPa}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الضغط المطلق الكلي عند هذا العمق', '\\(\\text{kPa}\\)')}`,
      val: P,
      alts: makeUniqueAlts(P, [roundNice(9.8 * h, 1), roundNice(101 + h, 1), P + 25, P - 20]),
      solEn: `Hydrostatic gauge adds \\(\\rho g h = 1000(9.8)(${h}) = ${roundNice(9.8 * h)}\\text{ kPa}\\) above atmosphere: \\(P = 101 + ${roundNice(9.8 * h)} = ${P}\\text{ kPa}\\).`,
      solAr: `ضغط عمود الماء يساوي \\(${roundNice(9.8 * h)}\\text{ kPa}\\) وبإضافة الضغط الجوي ينتج الضغط المطلق \\(${P}\\text{ kPa}\\).`,
      hintsEn: ['Absolute pressure equals atmospheric P_0 plus gauge ρ g h.', 'Convert ρ g h from Pascals to kilopascals (÷ 1000).', 'Add 101 kPa atmospheric pressure.'],
      hintsAr: ['الضغط المطلق يساوي الضغط الجوي مضافاً إليه ضغط السائل.', 'حوّل ضغط العمود من باسكال إلى كيلوباسكال بالقسمة على ١٠٠٠.', 'أضف ١٠١ كيلوباسكال.'],
      sympy_cert: makeExactCert(`101 + (1000 * sp.Rational(98,10) * (${h})) / 1000`, P),
      ...fig,
    }, 'thm-hydro');
  }

  // 2. Easy: Pascal hydraulic press F2 = F1 * (A2 / A1)
  for (let k = 0; k < 8; k++) {
    const A1 = 4 + (k % 2) * 2; // 4 or 6 cm^2
    const A2 = A1 * (25 + k * 5);
    const F1 = 120 + k * 30;
    const F2 = roundNice((F1 * A2) / A1);
    const [rE, rA, cE, cA] = rigs[(k + 1) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Hydraulic Press Piston Log (${k})`, `جدول المكبس الهيدروليكي (${k})`, ['Input Force (N)', 'Small A1 (cm^2)', 'Large A2 (cm^2)'], ['القوة الصغرى', 'المساحة ١', 'المساحة ٢'], [[String(F1), String(A1), String(A2)]], [[String(F1), String(A1), String(A2)]])
      : fKind === 'bars'
        ? H.figBars(`Hydraulic Piston Areas #${k}`, `مساحتا المكبسين ${k}`, ['Small A1', 'Large A2'], ['المكبس الصغير', 'المكبس الكبير'], [A1, A2])
        : {};
    const midEn = k % 2 === 0
      ? `a hydraulic press applies \\(${F1}\\text{ N}\\) downward on an input piston of area \\(${A1}\\text{ cm}^2\\) connected to a lift piston of area \\(${A2}\\text{ cm}^2\\)`
      : `pushing with \\(${F1}\\text{ N}\\) across a \\(${A1}\\text{ cm}^2\\) narrow cylinder elevates an output piston spanning \\(${A2}\\text{ cm}^2\\)`;
    const midAr = k % 2 === 0
      ? `تؤثر قوة \\(${F1}\\text{ N}\\) على المكبس الصغير ذي المساحة \\(${A1}\\text{ cm}^2\\) في رافعة هيدروليكية مساحة مكبسها الكبير \\(${A2}\\text{ cm}^2\\)`
      : `بدفع مكبس صغير مساحته \\(${A1}\\text{ cm}^2\\) بقوة \\(${F1}\\text{ N}\\) يرتفع المكبس الكبير ذو المساحة \\(${A2}\\text{ cm}^2\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the upward output force lifted', '\\(\\text{N}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('قوة الرفع الناتجة على المكبس الكبير', '\\(\\text{N}\\)')}`,
      val: F2,
      alts: makeUniqueAlts(F2, [roundNice((F1 * A1) / A2, 1), F1 + A2, F2 + 600, F2 - 400]),
      solEn: `By Pascal’s principle \\(F_1/A_1 = F_2/A_2\\), so \\(F_2 = ${F1}\\left(\\frac{${A2}}{${A1}}\\right) = ${F2}\\text{ N}\\).`,
      solAr: `وفق مبدأ باسكال يتساوى الضغط في الفرعين: \\(F_2 = ${F1}\\left(\\frac{${A2}}{${A1}}\\right) = ${F2}\\text{ N}\\).`,
      hintsEn: ['Apply Pascal’s law: F_1 / A_1 = F_2 / A_2.', 'Area ratio A_2 / A_1 cancels cm² units directly.', 'Multiply F_1 by (A_2 / A_1).'],
      hintsAr: ['طبق مبدأ باسكال لتساوي الضغط على المكبسين.', 'نسبة المساحتين تلغي الحاجة للتحويل من سم² إلى م².', 'اضرب القوة الصغرى في نسبة المساحتين.'],
      sympy_cert: makeExactCert(`(${F1}) * (${A2}) / (${A1})`, F2),
      ...fig,
    }, 'thm-pasc');
  }

  // 3. Easy: Fluid continuity v2 = v1 * (r1 / r2)^2
  for (let k = 0; k < 8; k++) {
    const r2 = 2 + (k % 3); // 2, 3, 4 cm
    const ratio = 2 + (k % 2); // 2 or 3 -> r1 = ratio * r2 -> area ratio = 4 or 9!
    const r1 = r2 * ratio;
    const v1 = 1.5 + k * 0.5;
    const v2 = roundNice(v1 * ratio * ratio);
    const [rE, rA, cE, cA] = rigs[(k + 2) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Pipe Continuity Flow Table (${k})`, `جدول معادلة الاستمرارية (${k})`, ['Wide Radius r1 (cm)', 'In Speed v1 (m/s)', 'Narrow r2 (cm)'], ['نصف القطر ١', 'السرعة ١', 'نصف القطر ٢'], [[String(r1), String(v1), String(r2)]], [[String(r1), String(v1), String(r2)]])
      : fKind === 'bars'
        ? H.figBars(`Pipe Radius Reduction #${k}`, `أبعاد تضيق الأنبوب ${k}`, ['Wide r1 (cm)', 'Narrow r2 (cm)', 'In v1 (m/s)'], ['القطر الأكبر', 'الأصغر', 'السرعة'], [r1, r2, v1])
        : {};
    const midEn = k % 2 === 0
      ? `incompressible water flows at \\(${v1}\\text{ m/s}\\) through a cylindrical pipe of radius \\(${r1}\\text{ cm}\\) that narrows smoothly to radius \\(${r2}\\text{ cm}\\)`
      : `entering a \\(${r1}\\text{ cm}\\) radius conduit at \\(${v1}\\text{ m/s}\\), steady fluid speeds up into a constricted \\(${r2}\\text{ cm}\\) nozzle`;
    const midAr = k % 2 === 0
      ? `يتدفق ماء غير قابل للانضغاط بسرعة \\(${v1}\\text{ m/s}\\) داخل أنبوب نصف قطره \\(${r1}\\text{ cm}\\) يضيق تدريجياً إلى نصف قطر \\(${r2}\\text{ cm}\\)`
      : `يدخل سائل مثالي بسرعة \\(${v1}\\text{ m/s}\\) أنبوباً نصف قطره \\(${r1}\\text{ cm}\\) ثم يتسارع عند مروره في اختناق نصف قطره \\(${r2}\\text{ cm}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the fluid exit speed in the narrow section', '\\(\\text{m/s}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('سرعة تدفق السائل في الجزء الضيق', '\\(\\text{m/s}\\)')}`,
      val: v2,
      alts: makeUniqueAlts(v2, [roundNice(v1 * ratio, 2), roundNice(v1 / ratio, 2), v2 + 4, Math.max(1, v2 - 3)]),
      solEn: `Volume flow continuity \\(A_1 v_1 = A_2 v_2\\) uses \\(A = \\pi r^2\\): \\(v_2 = ${v1}\\left(\\frac{${r1}}{${r2}}\\right)^2 = ${v1}(${ratio * ratio}) = ${v2}\\text{ m/s}\\).`,
      solAr: `من معادلة الاستمرارية تتناسب السرعة عكسياً مع مربع نصف القطر: \\(v_2 = ${v1}\\left(\\frac{${r1}}{${r2}}\\right)^2 = ${v2}\\text{ m/s}\\).`,
      hintsEn: ['Apply continuity equation A_1 v_1 = A_2 v_2.', 'Remember circular cross-section A = π r² squares the radius ratio!', 'Multiply v_1 by (r_1 / r_2)².'],
      hintsAr: ['طبق معادلة الاستمرارية \\(A_1 v_1 = A_2 v_2\\).', 'المساحة الدائرية تتناسب مع مربع نصف القطر.', 'اضرب السرعة في مربع نسبة نصفي القطر.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(v1 * 10)},10) * (${r1} / (${r2}))**2`, v2),
      ...fig,
    }, 'thm-cont');
  }

  // 4. Easy: Specific heat calorimetry Q = m * c * dT (in kJ)
  for (let k = 0; k < 8; k++) {
    const m = 2 + k;
    const dT = 15 + (k % 4) * 5;
    const c = k % 2 === 0 ? 4.2 : 0.9; // kJ/(kg K): water 4.2, aluminum 0.9!
    const Qkj = roundNice(m * c * dT);
    const [rE, rA, cE, cA] = rigs[(k + 3) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Calorimetry Heating Table (${k})`, `جدول التسخين النوعي (${k})`, ['Mass (kg)', 'Specific Heat (kJ/kg·K)', 'Temp Rise (K)'], ['الكتلة', 'الحرارة النوعية', 'فرق الحرارة'], [[String(m), String(c), String(dT)]], [[String(m), String(c), String(dT)]])
      : fKind === 'bars'
        ? H.figBars(`Calorimetry Inputs #${k}`, `بيانات السعة الحرارية ${k}`, ['Mass (kg)', 'Delta T (K)'], ['الكتلة', 'فرق الحرارة'], [m, dT])
        : {};
    const matEn = k % 2 === 0 ? 'water (\\(c = 4.2\\text{ kJ/kg}\\cdot\\text{K}\\))' : 'aluminum (\\(c = 0.90\\text{ kJ/kg}\\cdot\\text{K}\\))';
    const matAr = k % 2 === 0 ? 'الماء (\\(c = 4.2\\text{ kJ/kg}\\cdot\\text{K}\\))' : 'الألمنيوم (\\(c = 0.90\\text{ kJ/kg}\\cdot\\text{K}\\))';
    const midEn = `heating \\(${m}\\text{ kg}\\) of ${matEn} raises its temperature uniformly by \\(${dT}\\text{ K}\\)`;
    const midAr = `يتطلب تسخين كتلة \\(${m}\\text{ kg}\\) من ${matAr} رفع درجة حرارتها بمقدار \\(${dT}\\text{ K}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the thermal energy absorbed', '\\(\\text{kJ}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الطاقة الحرارية الممتصة بوحدة', '\\(\\text{kJ}\\)')}`,
      val: Qkj,
      alts: makeUniqueAlts(Qkj, [roundNice(m * dT, 1), roundNice(Qkj * 2, 1), roundNice(Qkj + 20, 1), Math.max(5, roundNice(Qkj - 15, 1))]),
      solEn: `Apply \\(Q = m c \\Delta T = (${m})(${c})(${dT}) = ${Qkj}\\text{ kJ}\\).`,
      solAr: `كمية الحرارة تساوي \\(Q = m c \\Delta T = (${m})(${c})(${dT}) = ${Qkj}\\text{ kJ}\\).`,
      hintsEn: ['Apply Q = m c ΔT.', 'Notice specific heat c is already given in kJ/(kg·K).', 'Multiply mass × c × temperature change ΔT.'],
      hintsAr: ['طبق معادلة المسعريات \\(Q = mc\\Delta T\\).', 'الحرارة النوعية معطاة بالكيلوجول مباشرة.', 'اضرب الكتلة في الحرارة النوعية في تغير الحرارة.'],
      sympy_cert: makeExactCert(`(${m}) * sp.Rational(${Math.round(c * 10)},10) * (${dT})`, Qkj),
      ...fig,
    }, 'thm-cal');
  }

  // 5. Easy: Ideal gas Boyle isothermal P2 = P1 * V1 / V2
  for (let k = 0; k < 8; k++) {
    const P1 = 120 + k * 30;
    const V1 = 4 + (k % 4) * 2;
    const V2 = k % 2 === 0 ? V1 / 2 : V1 * 2;
    const P2 = roundNice((P1 * V1) / V2);
    const [rE, rA, cE, cA] = rigs[(k + 4) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Isothermal Boyle Compression Table (${k})`, `جدول قانون بويل بثبات الحرارة (${k})`, ['Init P1 (kPa)', 'Init V1 (L)', 'Final V2 (L)'], ['الضغط الأولي', 'الحجم الأولي', 'الحجم النهائي'], [[String(P1), String(V1), String(V2)]], [[String(P1), String(V1), String(V2)]])
      : fKind === 'graph'
        ? H.figPlot(`Boyle Isotherm Curve (P1V1=${P1 * V1})`, `منحنى بويل الأيزوثيرمي`, [Math.min(V1, V2) * 0.7, Math.max(V1, V2) * 1.3], [0, Math.max(P1, P2) * 1.2], [`${P1 * V1}/x`], [[V2, P2]])
        : {};
    const midEn = k % 2 === 0
      ? `a sealed ideal gas sample initially at \\(${P1}\\text{ kPa}\\) and \\(${V1}\\text{ L}\\) is compressed isothermally at fixed temperature to \\(${V2}\\text{ L}\\)`
      : `holding temperature constant on \\(${V1}\\text{ L}\\) of helium at \\(${P1}\\text{ kPa}\\), a piston expands volume smoothly to \\(${V2}\\text{ L}\\)`;
    const midAr = k % 2 === 0
      ? `عينة غاز مثالي محصورة ضغطها \\(${P1}\\text{ kPa}\\) وحجمها \\(${V1}\\text{ L}\\) تنضغط أيزوثيرمياً بثبات درجة الحرارة إلى \\(${V2}\\text{ L}\\)`
      : `تتمدد عينة غاز حجمها \\(${V1}\\text{ L}\\) وضغطها \\(${P1}\\text{ kPa}\\) بثبات درجة الحرارة حتى يصبح الحجم \\(${V2}\\text{ L}\\)`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the final gas pressure', '\\(\\text{kPa}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('ضغط الغاز النهائي', '\\(\\text{kPa}\\)')}`,
      val: P2,
      alts: makeUniqueAlts(P2, [roundNice((P1 * V2) / V1, 1), P1, P2 + 40, Math.max(20, P2 - 30)]),
      solEn: `By Boyle’s law \\(P_1 V_1 = P_2 V_2\\), \\(P_2 = \\frac{(${P1})(${V1})}{${V2}} = ${P2}\\text{ kPa}\\).`,
      solAr: `بقانون بويل \\(P_1 V_1 = P_2 V_2\\) ينتج الضغط النهائي \\(${P2}\\text{ kPa}\\).`,
      hintsEn: ['At constant temperature and mole count, P V = constant.', 'Halving volume doubles pressure; doubling volume halves pressure.', 'Solve P_2 = P_1 V_1 / V_2.'],
      hintsAr: ['عند ثبات درجة الحرارة يتناسب الضغط عكسياً مع الحجم.', 'طبق قانون بويل \\(P_1 V_1 = P_2 V_2\\).', 'اقسم حاصل الضرب على الحجم النهائي.'],
      sympy_cert: makeExactCert(`(${P1}) * (${V1}) / (${V2})`, P2),
      ...fig,
    }, 'thm-boyle');
  }

  // 6. Medium: Archimedes buoyant apparent weight W_app = W_air - rho*g*V (or solve volume in L)
  for (let k = 0; k < 8; k++) {
    const Vliters = 1.5 + k * 0.5;
    const Fbuoy = roundNice(1000 * 9.8 * (Vliters / 1000)); // 9.8 * Vliters N
    const Wair = roundNice(Fbuoy * (2 + (k % 3)));
    const Wapp = roundNice(Wair - Fbuoy);
    const [rE, rA, cE, cA] = rigs[(k + 5) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Archimedes Buoyancy Test Table (${k})`, `جدول قوة طفو أرخميدس (${k})`, ['Air Weight (N)', 'Submerged App (N)', 'Fluid Density'], ['الوزن بالهواء', 'الوزن بالماء', 'كثافة الماء'], [[String(Wair), String(Wapp), '1000 kg/m^3']], [[String(Wair), String(Wapp), '1000 كجم/م³']])
      : fKind === 'bars'
        ? H.figBars(`Submerged Weight Loss #${k}`, `فقدان الوزن بالطفو ${k}`, ['Air W (N)', 'Water W_app (N)'], ['الوزن بالهواء', 'الوزن بالماء'], [Wair, Wapp])
        : {};
    const midEn = k % 2 === 0
      ? `a solid metal block weighs \\(${Wair}\\text{ N}\\) in air and reads \\(${Wapp}\\text{ N}\\) when completely submerged in freshwater (\\(\\rho = 1000\\text{ kg/m}^3\\), \\(g = 9.8\\text{ m/s}^2\\))`
      : `hung from a spring scale, an alloy sample drops from \\(${Wair}\\text{ N}\\) in air to \\(${Wapp}\\text{ N}\\) once fully immersed in water (\\(\\rho = 1000\\text{ kg/m}^3\\), \\(g = 9.8\\text{ m/s}^2\\))`;
    const midAr = k % 2 === 0
      ? `يزن جسم معدني مصمت \\(${Wair}\\text{ N}\\) في الهواء وتقرأ الموازين \\(${Wapp}\\text{ N}\\) عند غمره كلياً في الماء العذب (\\(\\rho = 1000\\text{ kg/m}^3\\) و\\(g = 9.8\\text{ m/s}^2\\))`
      : `تهبط قراءة الميزان الزنبركي لعينة معدنية من \\(${Wair}\\text{ N}\\) في الهواء إلى \\(${Wapp}\\text{ N}\\) بعد غمرها تماماً في الماء (\\(\\rho = 1000\\) و\\(g = 9.8\\))`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the volume of the metal sample', '\\(\\text{L}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('حجم العينة المعدنية بوحدة اللتر', '\\(\\text{L}\\)')}`,
      val: Vliters,
      alts: makeUniqueAlts(Vliters, [roundNice(Vliters * 2, 2), roundNice(Fbuoy, 2), roundNice(Vliters + 1.5, 2), Math.max(0.5, roundNice(Vliters - 0.5, 2))]),
      solEn: `Buoyant lift equals apparent weight loss \\(F_B = ${Wair} - ${Wapp} = ${Fbuoy}\\text{ N}\\). Setting \\(\\rho g V = ${Fbuoy}\\) gives \\(V = \\frac{${Fbuoy}}{9800}\\text{ m}^3 = ${Vliters}\\text{ L}\\).`,
      solAr: `قوة الطفو تساوي النقص الظاهري في الوزن \\(${Fbuoy}\\text{ N}\\)، وبقسمتها على \\(9800\\) وتحويلها للتر ينتج الحجم \\(${Vliters}\\text{ L}\\).`,
      hintsEn: ['Buoyant force F_B equals (weight in air − apparent weight in water).', 'Set F_B = ρ_water g V to find volume in m³.', 'Multiply cubic meters by 1000 to convert to Liters.'],
      hintsAr: ['قوة الطفو تساوي الفرق بين الوزن الحقيقي والوزن الظاهري في الماء.', 'احسب الحجم بالمتر المكعب عبر \\(V = F_B / (\\rho g)\\).', 'اضرب المتر المكعب في ١٠٠٠ للتحويل إلى لتر.'],
      sympy_cert: makeExactCert(`((sp.Rational(${Math.round(Wair * 100)},100) - sp.Rational(${Math.round(Wapp * 100)},100)) / (1000 * sp.Rational(98,10))) * 1000`, Vliters),
      ...fig,
    }, 'thm-arch');
  }

  // 7. Medium: Torricelli efflux speed v = sqrt(2gh)
  const torrH = [2.5, 10, 22.5, 40, 62.5, 90, 122.5, 160];
  const torrV = [7, 14, 21, 28, 35, 42, 49, 56];
  for (let k = 0; k < 8; k++) {
    const h = torrH[k];
    const v = torrV[k];
    const [rE, rA, cE, cA] = rigs[(k + 6) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Torricelli Tank Drain Table (${k})`, `جدول سرعة التدفق لتوريشيلي (${k})`, ['Water Head h (m)', 'g (m/s^2)', 'Exit v (m/s)'], ['عمق الفتحة', 'الجاذبية', 'سرعة الخروج'], [[String(h), '9.8', '?']], [[String(h), '9.8', '؟']])
      : fKind === 'graph'
        ? H.figPlot(`Torricelli Efflux Speed Curve (g=9.8)`, `منحنى سرعة التدفق مع العمق`, [0, h + 10], [0, v + 8], ['Math.sqrt(19.6*x)'], [[h, v]])
        : {};
    const midEn = k % 2 === 0
      ? `water pours from a small side orifice located \\(${h}\\text{ m}\\) below the free open top surface of a wide tank (\\(g = 9.8\\text{ m/s}^2\\))`
      : `situated \\(${h}\\text{ m}\\) beneath an open atmospheric reservoir surface, a small discharge nozzle drains water freely under \\(g = 9.8\\text{ m/s}^2\\)`;
    const midAr = k % 2 === 0
      ? `ينساب الماء من فتحة جانبية صغيرة تقع على عمق \\(${h}\\text{ m}\\) تحت السطح الحر المفتوح لخزان واسع (\\(g = 9.8\\text{ m/s}^2\\))`
      : `تندفع المياه من فوهة تصريف جانبية على عمق \\(${h}\\text{ m}\\) أسفل سطح خزان مفتوح للضغط الجوي (\\(g = 9.8\\text{ m/s}^2\\))`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the ideal water efflux exit speed', '\\(\\text{m/s}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('سرعة خروج الماء المثالية من الفتحة', '\\(\\text{m/s}\\)')}`,
      val: v,
      alts: makeUniqueAlts(v, [roundNice(9.8 * h, 1), roundNice(v * 2, 1), v + 5, Math.max(2, v - 4)]),
      solEn: `Applying Torricelli’s theorem from Bernoulli’s law: \\(v = \\sqrt{2gh} = \\sqrt{2(9.8)(${h})} = ${v}\\text{ m/s}\\).`,
      solAr: `بتطبيق قانون توريشيلي المشتق من برنولي: \\(v = \\sqrt{2(9.8)(${h})} = ${v}\\text{ m/s}\\).`,
      hintsEn: ['Apply Bernoulli between open surface (P_atm, v ≈ 0) and exit jet (P_atm).', 'Torricelli’s theorem gives v = sqrt(2 g h).', 'Compute sqrt(19.6 × h).'],
      hintsAr: ['طبق معادلة برنولي بين سطح الخزان والفتحة عند تساوي الضغط الجوي.', 'استخدم قانون توريشيلي \\(v = \\sqrt{2gh}\\).', 'احسب الجذر التربيعي لـ \\(19.6 \\times h\\).'],
      sympy_cert: makeExactCert(`sp.sqrt(2 * sp.Rational(98,10) * sp.Rational(${Math.round(h * 10)},10))`, v),
      ...fig,
    }, 'thm-torr');
  }

  // 8. Medium: Isobaric gas expansion work W = P * dV (P in kPa, V in L -> J!)
  for (let k = 0; k < 8; k++) {
    const P = 150 + k * 50; // kPa -> 10^3 Pa
    const V1 = 2 + (k % 3); // L -> 10^-3 m^3
    const V2 = V1 + 2 + (k % 4);
    // Notice (kPa) * (L) = (10^3 Pa) * (10^-3 m^3) = Joules directly!
    const W = roundNice(P * (V2 - V1));
    const [rE, rA, cE, cA] = rigs[(k + 7) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Isobaric Expansion PV Table (${k})`, `جدول التمدد الأيزوباري (${k})`, ['Fixed P (kPa)', 'Init V1 (L)', 'Final V2 (L)'], ['الضغط الثابت', 'الحجم الأولي', 'الحجم النهائي'], [[String(P), String(V1), String(V2)]], [[String(P), String(V1), String(V2)]])
      : fKind === 'graph'
        ? H.figPlot(`Isobaric PV Diagram (P=${P} kPa)`, `مخطط الضغط والحجم بثبات الضغط`, [0, V2 + 2], [0, P + 50], [String(P)], [[V1, P], [V2, P]])
        : {};
    const midEn = k % 2 === 0
      ? `an ideal gas expands at constant pressure \\(${P}\\text{ kPa}\\) from \\(${V1}\\text{ L}\\) to \\(${V2}\\text{ L}\\)`
      : `held at steady \\(${P}\\text{ kPa}\\) pressure, a cylinder piston expands gas volume from \\(${V1}\\text{ L}\\) up to \\(${V2}\\text{ L}\\)`;
    const midAr = k % 2 === 0
      ? `يتمدد غاز مثالي تحت ضغط ثابت مقداره \\(${P}\\text{ kPa}\\) من حجم \\(${V1}\\text{ L}\\) إلى \\(${V2}\\text{ L}\\)`
      : `تحت ضغط أيزوباري ثابت \\(${P}\\text{ kPa}\\) يتمدد غاز داخل أسطوانة من \\(${V1}\\text{ L}\\) إلى \\(${V2}\\text{ L}\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the work done by the expanding gas', '\\(\\text{J}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الشغل الميكانيكي الذي يبذله الغاز المتمدد', '\\(\\text{J}\\)')}`,
      val: W,
      alts: makeUniqueAlts(W, [P * V2, P * V1, W + 150, Math.max(50, W - 100)]),
      solEn: `Since \\(1\\text{ kPa}\\cdot\\text{L} = 1\\text{ J}\\), isobaric work equals \\(W = P\\Delta V = ${P}(${V2} - ${V1}) = ${W}\\text{ J}\\).`,
      solAr: `بما أن ضرب الكيلوباسكال في اللتر يعطي الجول مباشرة، يكون الشغل \\(W = ${P}(${V2}-${V1}) = ${W}\\text{ J}\\).`,
      hintsEn: ['Isobaric work equals P (V_2 − V_1).', 'Note kPa (10³ Pa) times Liters (10⁻³ m³) yields Joules directly!', 'Multiply P by ΔV.'],
      hintsAr: ['الشغل عند ثبات الضغط يساوي الضغط في التغير بالحجم.', 'الكيلوباسكال في اللتر يعطي الجول مباشرة.', 'اطرح الحجم الأولي من النهائي ثم اضرب في الضغط.'],
      sympy_cert: makeExactCert(`(${P}) * ((${V2}) - (${V1}))`, W),
      ...fig,
    }, 'thm-isob');
  }

  // 9. Medium: First Law of Thermodynamics dU = Q - W
  for (let k = 0; k < 8; k++) {
    const Q = 450 + k * 50;
    const W = 120 + (k % 4) * 40;
    const dU = roundNice(Q - W);
    const [rE, rA, cE, cA] = rigs[k];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'pie' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`First Law Energy Balance Table (${k})`, `جدول القانون الأول للديناميكا الحرارية (${k})`, ['Heat Added Q (J)', 'Work By Gas W (J)', 'Delta U (J)'], ['الحرارة المضافة', 'الشغل المبذول', 'تغير الطاقة'], [[String(Q), String(W), '?']], [[String(Q), String(W), '؟']])
      : fKind === 'pie'
        ? H.figPie(`Heat Energy Split (Q=${Q} J) #${k}`, `توزع الحرارة الداخلة ${k}`, [{ label: `Internal dU`, value: dU }, { label: `Work ${W} J`, value: W }], [{ label: `طاقة داخلية`, value: dU }, { label: `شغل ${W} جول`, value: W }])
        : {};
    const midEn = k % 2 === 0
      ? `a closed gas system absorbs \\(${Q}\\text{ J}\\) of heat while doing \\(${W}\\text{ J}\\) of mechanical work on its surroundings`
      : `while expanding to perform \\(${W}\\text{ J}\\) of external piston work, a gas absorbs \\(${Q}\\text{ J}\\) of heat`;
    const midAr = k % 2 === 0
      ? `يمتص نظام غازي مغلق حرارة مقدارها \\(${Q}\\text{ J}\\) ويبذل في الوقت نفسه شغلاً خارجياً قدره \\(${W}\\text{ J}\\)`
      : `أثناء بذله شغلاً ميكانيكياً خارجياً مقداره \\(${W}\\text{ J}\\)، يكتسب الغاز كمية حرارة قدرها \\(${Q}\\text{ J}\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the net increase in internal energy \\(\\Delta U\\)', '\\(\\text{J}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الزيادة الصافية في الطاقة الداخلية \\(\\Delta U\\)', '\\(\\text{J}\\)')}`,
      val: dU,
      alts: makeUniqueAlts(dU, [Q + W, roundNice(Q / 2, 1), dU + 60, Math.max(10, dU - 50)]),
      solEn: `By the First Law of Thermodynamics, \\(\\Delta U = Q - W = ${Q} - ${W} = ${dU}\\text{ J}\\).`,
      solAr: `من القانون الأول للديناميكا الحرارية: \\(\\Delta U = Q - W = ${Q} - ${W} = ${dU}\\text{ J}\\).`,
      hintsEn: ['Apply ΔU = Q − W (where Q > 0 enters gas, W > 0 leaves gas via expansion).', 'Subtract external expansion work from heat absorbed.', 'Positive ΔU indicates gas temperature rose.'],
      hintsAr: ['طبق القانون الأول \\(\\Delta U = Q - W\\).', 'اطرح الشغل الذي بذله الغاز من الحرارة المكتسبة.', 'إشارة الناتج الموجبة تعني ارتفاع الطاقة الداخلية.'],
      sympy_cert: makeExactCert(`(${Q}) - (${W})`, dU),
      ...fig,
    }, 'thm-first');
  }

  // 10. Medium: Fourier thermal conduction rate H = k * A * dT / L
  for (let k = 0; k < 8; k++) {
    const kCond = 200 + (k % 2) * 200; // 200 (Al) or 400 (Cu) W/mK
    const Acm2 = 10 + (k % 4) * 5; // 10..25 cm^2 -> 10e-4..25e-4 m^2
    const dT = 40 + k * 10;
    const L = 0.2 + (k % 2) * 0.2; // 0.2 or 0.4 m
    const rate = roundNice((kCond * (Acm2 / 10000) * dT) / L);
    const [rE, rA, cE, cA] = rigs[(k + 1) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Fourier Thermal Conduction Log (${k})`, `جدول التوصيل الحراري (${k})`, ['Conductivity k', 'Area (cm^2)', 'Length (m)', 'Delta T (K)'], ['الموصلية', 'المساحة سم²', 'الطول', 'فرق الحرارة'], [[String(kCond), String(Acm2), String(L), String(dT)]], [[String(kCond), String(Acm2), String(L), String(dT)]])
      : fKind === 'bars'
        ? H.figBars(`Thermal Conduction Specs #${k}`, `معطيات التوصيل الحراري ${k}`, ['k (W/mK)', 'Delta T (K)', 'Area (cm^2)'], ['الموصلية', 'فرق الحرارة', 'المساحة'], [kCond, dT, Acm2])
        : {};
    const midEn = k % 2 === 0
      ? `a uniform metal bar (\\(k = ${kCond}\\text{ W/m}\\cdot\\text{K}\\)) of cross-section \\(${Acm2}\\text{ cm}^2\\) and length \\(${L}\\text{ m}\\) conducts heat steadily across a \\(${dT}\\text{ K}\\) temperature difference`
      : `bridging hot and cold plates differing by \\(${dT}\\text{ K}\\), a \\(${L}\\text{ m}\\) rod (\\(k = ${kCond}\\text{ W/m}\\cdot\\text{K}\\)) has cross-sectional area \\(${Acm2}\\text{ cm}^2\\)`;
    const midAr = k % 2 === 0
      ? `قضيب معدني منتظم موصليته الحرارية \\(k = ${kCond}\\text{ W/m}\\cdot\\text{K}\\) ومقطعه \\(${Acm2}\\text{ cm}^2\\) وطوله \\(${L}\\text{ m}\\) ينقل الحرارة بثبات عبر فرق درجات \\(${dT}\\text{ K}\\)`
      : `ينقل قضيب طوله \\(${L}\\text{ m}\\) ومقطعه \\(${Acm2}\\text{ cm}^2\\) وموصليته \\(${kCond}\\text{ W/m}\\cdot\\text{K}\\) الحرارة بانتظام بين طرفين فرق حرارتهما \\(${dT}\\text{ K}\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the steady rate of heat conduction', '\\(\\text{W}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('معدل انتقال الحرارة بالتوصيل', '\\(\\text{W}\\)')}`,
      val: rate,
      alts: makeUniqueAlts(rate, [roundNice(rate * 2, 1), roundNice(rate * 0.5, 1), rate + 25, Math.max(5, rate - 15)]),
      solEn: `Convert area \\(${Acm2}\\text{ cm}^2 = ${roundNice(Acm2 / 10000, 5)}\\text{ m}^2\\); Fourier’s law gives \\(P = \\frac{k A \\Delta T}{L} = ${rate}\\text{ W}\\).`,
      solAr: `بتحويل المساحة إلى متر مربع وتطبيق قانون فورييه \\(P = k A \\Delta T / L\\) ينتج معدل التدفق الحراري \\(${rate}\\text{ W}\\).`,
      hintsEn: ['Convert cm² to m² by dividing by 10⁴.', 'Apply Fourier conduction rate H = k A ΔT / L.', 'Check Watts (J/s) units.'],
      hintsAr: ['حوّل السنتيمتر المربع إلى متر مربع بالقسمة على ١٠٠٠٠.', 'طبق قانون التوصيل الحراري \\(k A \\Delta T / L\\).', 'القدرة الحرارية تقاس بالواط.'],
      sympy_cert: makeExactCert(`(${kCond}) * sp.Rational(${Acm2},10000) * (${dT}) / sp.Rational(${Math.round(L * 10)},10)`, rate),
      ...fig,
    }, 'thm-cond');
  }

  // 11. Hard: Carnot heat engine work / heat intake between Tc(C) and Th(C)
  const carnotSpecs = [
    [127, 527, 800, 400],   // Th=800K, Tc=400K -> eff=0.5, Qh=800 -> W=400 MW
    [27, 327, 600, 300],    // Th=600K, Tc=300K -> eff=0.5, Qh=600 -> W=300 MW
    [27, 627, 900, 600],    // Th=900K, Tc=300K -> eff=2/3, Qh=900 -> W=600 MW
    [127, 727, 1000, 600],  // Th=1000K, Tc=400K -> eff=0.6, Qh=1000 -> W=600 -> make Qh=1200 -> W=720 MW!
    [77, 427, 700, 350],    // Th=700K, Tc=350K -> eff=0.5, Qh=700 -> W=350 MW
    [27, 927, 1200, 900],   // Th=1200K, Tc=300K -> eff=0.75, Qh=1200 -> W=900 MW
    [227, 727, 500, 250],   // Th=1000K, Tc=500K -> eff=0.5, Qh=500 -> W=250 MW
    [127, 327, 600, 200],   // Th=600K, Tc=400K -> eff=1/3, Qh=600 -> W=200 MW
  ];
  carnotSpecs[3] = [127, 727, 1200, 720];
  for (let k = 0; k < 8; k++) {
    const [TcC, ThC, Qh, Wout] = carnotSpecs[k];
    const [rE, rA, cE, cA] = rigs[(k + 2) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'pie' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Carnot Engine Reservoir Log (${k})`, `جدول محرك كارنو الحراري (${k})`, ['Boiler T_H (°C)', 'Condenser T_C (°C)', 'Heat Input (MW)'], ['حرارة الغلاية', 'المبرد', 'الحرارة الممتصة'], [[String(ThC), String(TcC), String(Qh)]], [[String(ThC), String(TcC), String(Qh)]])
      : fKind === 'pie'
        ? H.figPie(`Carnot Cycle Energy Split #${k}`, `توزيع طاقة دورة كارنو ${k}`, [{ label: `Net Work ${Wout} MW`, value: Wout }, { label: `Exhaust ${Qh - Wout} MW`, value: Qh - Wout }], [{ label: `شغل مفيد ${Wout} م.واط`, value: Wout }, { label: `حرارة مطرودة`, value: Qh - Wout }])
        : {};
    const midEn = k % 2 === 0
      ? `an ideal Carnot power engine absorbs \\(${Qh}\\text{ MW}\\) of thermal power from a \\(${ThC}^\\circ\\text{C}\\) boiler and exhausts waste heat to a \\(${TcC}^\\circ\\text{C}\\) sink`
      : `operating reversibly between \\(${ThC}^\\circ\\text{C}\\) and \\(${TcC}^\\circ\\text{C}\\) reservoirs, an engine takes in \\(${Qh}\\text{ MW}\\) of heat`;
    const midAr = k % 2 === 0
      ? `يمتص محرك كارنو مثالي قدرة حرارية مقدارها \\(${Qh}\\text{ MW}\\) من مستودع ساخن عند \\(${ThC}^\\circ\\text{C}\\) ويطرد الفائض إلى مستودع بارد عند \\(${TcC}^\\circ\\text{C}\\)`
      : `يعمل محرك حراري مثالي بين درجتي حرارة \\(${ThC}^\\circ\\text{C}\\) و\\(${TcC}^\\circ\\text{C}\\) بامتصاص حرارة بمعدل \\(${Qh}\\text{ MW}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the maximum mechanical output power produced', '\\(\\text{MW}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('أقصى قدرة ميكانيكية ناتجة من المحرك', '\\(\\text{MW}\\)')}`,
      val: Wout,
      alts: makeUniqueAlts(Wout, [roundNice(Qh * (1 - TcC / ThC), 1), roundNice(Qh - Wout, 1), Wout + 100, Math.max(50, Wout - 80)]),
      solEn: `Convert to Kelvin: \\(T_H = ${ThC + 273}\\text{ K}\\), \\(T_C = ${TcC + 273}\\text{ K}\\); Carnot efficiency \\(\\eta = 1 - \\frac{${TcC + 273}}{${ThC + 273}}\\) yields output \\(W = ${Qh}\\eta = ${Wout}\\text{ MW}\\).`,
      solAr: `نحوّل للكلفن (بإضافة ٢٧٣) ثم نحسب كفاءة كارنو \\(1 - T_C/T_H\\) ونضربها في الحرارة الداخلة لتعطي القدرة الناتجة \\(${Wout}\\text{ MW}\\).`,
      hintsEn: ['Always convert Celsius temperatures to Kelvin (+ 273) first!', 'Compute Carnot efficiency η = 1 − T_C / T_H.', 'Multiply efficiency by heat intake rate Q_H / t.'],
      hintsAr: ['حوّل درجات الحرارة المئوية إلى كلفن بإضافة ٢٧٣ دائماً.', 'احسب كفاءة كارنو \\(\\eta = 1 - T_C/T_H\\).', 'اضرب الكفاءة في معدل امتصاص الحرارة.'],
      sympy_cert: makeExactCert(`(${Qh}) * (1 - sp.Rational(${TcC + 273}, ${ThC + 273}))`, Wout),
      ...fig,
    }, 'thm-carnot');
  }

  // 12. Hard: Calorimetry thermal equilibrium Tf = (m1*T1 + m2*T2) / (m1 + m2)
  const mixExact = [
    [2, 20, 3, 70, 50],
    [3, 15, 2, 65, 35],
    [4, 25, 1, 75, 35], // wait distinct Tf! Let's use 30, 35, 40, 45, 50, 55, 60, 65!
  ];
  const mixSpecs = [
    [2, 20, 2, 40, 30], // (40+80)/4 = 30
    [3, 15, 2, 65, 35], // (45+130)/5 = 35
    [3, 20, 2, 70, 40], // (60+140)/5 = 40
    [1, 15, 3, 55, 45], // (15+165)/4 = 45
    [2, 20, 3, 70, 50], // (40+210)/5 = 50
    [1, 15, 4, 65, 55], // (15+260)/5 = 55
    [2, 20, 6, 73.33, 60], // keep integers! [2, 20, 3, 86.67] no -> [1, 20, 3, 73.33] no -> [1, 10, 5, 70, 60] (10+350)/6 = 60!
    [1, 15, 4, 77.5, 65], // [1, 25, 4, 75, 65] -> (25+300)/5 = 65!
  ];
  mixSpecs[6] = [1, 10, 5, 70, 60];
  mixSpecs[7] = [1, 25, 4, 75, 65];
  for (let k = 0; k < 8; k++) {
    const [m1, t1, m2, t2, tf] = mixSpecs[k];
    const [rE, rA, cE, cA] = rigs[(k + 3) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'numberline' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Thermal Mixing Calorimeter Table (${k})`, `جدول الاتزان الحراري بالخلط (${k})`, ['Cold Water (kg)', 'Cold T1 (°C)', 'Hot Water (kg)', 'Hot T2 (°C)'], ['كتلة البارد', 'حرارة البارد', 'كتلة الساخن', 'حرارة الساخن'], [[String(m1), String(t1), String(m2), String(t2)]], [[String(m1), String(t1), String(m2), String(t2)]])
      : fKind === 'numberline'
        ? H.figNumberline(`Water Mixing Temperature Range #${k}`, `نطاق درجات حرارة الخلط ${k}`, 0, 100, 10, [{ x: t1, label: `T1=${t1}` }, { x: t2, label: `T2=${t2}` }], [{ x: t1, label: 'بارد' }, { x: t2, label: 'ساخن' }])
        : {};
    const midEn = k % 2 === 0
      ? `\\(${m1}\\text{ kg}\\) of cold water at \\(${t1}^\\circ\\text{C}\\) is mixed in an insulated flask with \\(${m2}\\text{ kg}\\) of hot water at \\(${t2}^\\circ\\text{C}\\)`
      : `combining \\(${m2}\\text{ kg}\\) of \\(${t2}^\\circ\\text{C}\\) water and \\(${m1}\\text{ kg}\\) of \\(${t1}^\\circ\\text{C}\\) water inside an adiabatic calorimeter`;
    const midAr = k % 2 === 0
      ? `خُلطت كتلة \\(${m1}\\text{ kg}\\) من الماء البارد عند \\(${t1}^\\circ\\text{C}\\) مع \\(${m2}\\text{ kg}\\) من الماء الساخن عند \\(${t2}^\\circ\\text{C}\\) داخل مسعر معزول`
      : `مُزج \\(${m2}\\text{ kg}\\) من ماء درجة حرارته \\(${t2}^\\circ\\text{C}\\) مع \\(${m1}\\text{ kg}\\) من ماء درجته \\(${t1}^\\circ\\text{C}\\) في وعاء معزول حرارياً`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the final equilibrium temperature', '\\(^\\circ\\text{C}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('درجة حرارة الاتزان النهائية للمزيج', '\\(^\\circ\\text{C}\\)')}`,
      val: tf,
      alts: makeUniqueAlts(tf, [roundNice((t1 + t2) / 2, 1), tf + 8, Math.max(t1 + 1, tf - 8), t2 - 5]),
      solEn: `Because specific heat cancels for water + water, heat lost equals heat gained: \\(${m1}(T_f - ${t1}) = ${m2}(${t2} - T_f) \\Rightarrow T_f = \\frac{${m1}(${t1}) + ${m2}(${t2})}{${m1 + m2}} = ${tf}^\\circ\\text{C}\\).`,
      solAr: `تُختصر الحرارة النوعية لتطابق السائلين، وبمساواة الحرارة المفقودة والمكتسبة تنتج درجة الاتزان \\(${tf}^\\circ\\text{C}\\).`,
      hintsEn: ['Apply Q_gained + Q_lost = 0 inside the insulated vessel.', 'Equal specific heat c cancels cleanly across water-water mixing.', 'Compute mass-weighted temperature average (m_1 T_1 + m_2 T_2)/(m_1 + m_2).'],
      hintsAr: ['اجعل الحرارة المفقودة من الساخن مساوية للحرارة المكتسبة للبارد.', 'الحرارة النوعية متماثلة فتُختصر من الطرفين.', 'احسب المتوسط الموزون بالكتل.'],
      sympy_cert: makeExactCert(`((${m1})*(${t1}) + (${m2})*(${t2})) / ((${m1}) + (${m2}))`, tf),
      ...fig,
    }, 'thm-mix');
  }

  // 13. Hard: Phase change + warming ice -> water Q = m*Lf + m*c*dT (Lf=334 kJ/kg, c=4.2 kJ/kgK)
  for (let k = 0; k < 8; k++) {
    const m = 1 + k * 0.5;
    const Tw = 10 + (k % 4) * 10; // final water temp above 0 C
    const Qkj = roundNice(m * (334 + 4.2 * Tw));
    const [rE, rA, cE, cA] = rigs[(k + 4) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Ice Melting & Heating Log (${k})`, `جدول الانصهار والتسخين (${k})`, ['Ice Mass (kg)', 'Final T (°C)', 'Lf (kJ/kg)', 'Water c'], ['كتلة الجليد', 'الحرارة النهائية', 'حرارة الانصهار', 'النوعية للماء'], [[String(m), String(Tw), '334', '4.2']], [[String(m), String(Tw), '334', '4.2']])
      : fKind === 'graph'
        ? H.figPlot(`Ice-to-Water Heating Profile (${m}kg)`, `منحنى الانصهار والتسخين`, [0, Qkj + 50], [0, Tw + 5], [`${Tw}/(${Qkj} - ${334 * m})*(x - ${334 * m})`], [[Qkj, Tw]])
        : {};
    const midEn = k % 2 === 0
      ? `\\(${m}\\text{ kg}\\) of ice at \\(0^\\circ\\text{C}\\) melts completely and warms to liquid water at \\(${Tw}^\\circ\\text{C}\\) (\\(L_f = 334\\text{ kJ/kg}\\), \\(c_w = 4.2\\text{ kJ/kg}\\cdot\\text{K}\\))`
      : `starting as solid ice at \\(0^\\circ\\text{C}\\), a \\(${m}\\text{ kg}\\) block absorbs heat to become \\(${Tw}^\\circ\\text{C}\\) water (\\(L_f = 334\\text{ kJ/kg}\\), \\(c_w = 4.2\\text{ kJ/kg}\\cdot\\text{K}\\))`;
    const midAr = k % 2 === 0
      ? `ينصهر \\(${m}\\text{ kg}\\) من الجليد عند \\(0^\\circ\\text{C}\\) تماماً ثم يسخن ليصبح ماءً سائلاً عند \\(${Tw}^\\circ\\text{C}\\) (\\(L_f = 334\\text{ kJ/kg}\\) و\\(c_w = 4.2\\))`
      : `تتحول كتلة جليد \\(${m}\\text{ kg}\\) عند الصفر المئوي إلى ماء سائل عند \\(${Tw}^\\circ\\text{C}\\) (حرارة الانصهار \\(334\\text{ kJ/kg}\\) والنوعية \\(4.2\\))`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the total heat energy required', '\\(\\text{kJ}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('كمية الحرارة الكلية اللازمة', '\\(\\text{kJ}\\)')}`,
      val: Qkj,
      alts: makeUniqueAlts(Qkj, [roundNice(m * 4.2 * Tw, 1), roundNice(m * 334, 1), roundNice(Qkj + 120, 1), Math.max(50, roundNice(Qkj - 90, 1))]),
      solEn: `Sum latent melting heat plus sensible water warming: \\(Q = ${m}(334) + ${m}(4.2)(${Tw}) = ${roundNice(m * 334)} + ${roundNice(m * 4.2 * Tw)} = ${Qkj}\\text{ kJ}\\).`,
      solAr: `تُجمع حرارة الانصهار الكامنة وحرارة تسخين الماء الناتج: \\(${roundNice(m * 334)} + ${roundNice(m * 4.2 * Tw)} = ${Qkj}\\text{ kJ}\\).`,
      hintsEn: ['Include BOTH phase change (m L_f) at 0 °C and liquid warming (m c ΔT).', 'Compute m × 334 first.', 'Add m × 4.2 × ΔT.'],
      hintsAr: ['احسب الحرارة على مرحلتين: انصهار عند الصفر ثم تسخين السائل.', 'حرارة الانصهار \\(m L_f\\) لا تغير درجة الحرارة.', 'أضف حرارة رفع درجة حرارة الماء \\(m c \\Delta T\\).'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(m * 10)},10) * (334 + sp.Rational(42,10)*(${Tw}))`, Qkj),
      ...fig,
    }, 'thm-phase');
  }

  // 14. Hard: Combined ideal gas law P2 = P1 * (V1/V2) * (T2/T1) (Kelvin!)
  const gasSpecs = [
    [100, 6.0, 27, 4.0, 127, 200],   // 100 * (6/4) * (400/300) = 200 kPa
    [120, 4.0, 27, 2.0, 177, 360],   // 120 * 2 * (450/300) = 360 kPa
    [150, 5.0, 27, 2.5, 87, 360],    // wait distinct! 360/300=1.2 -> 150*2*1.2 = 360 -> use T2=147(420K): 150*2*1.4 = 420 kPa!
    [180, 3.0, 27, 6.0, 327, 180],   // 180 * 0.5 * 2 = 180 -> use P1=160 -> 160 kPa!
    [200, 3.0, 127, 4.0, 327, 225],  // 200 * (3/4) * (600/400) = 225 kPa
    [100, 8.0, 127, 4.0, 327, 300],  // 100 * 2 * 1.5 = 300 kPa
    [120, 6.0, 27, 3.0, 227, 400],   // 120 * 2 * (500/300) = 400 kPa
    [160, 5.0, 127, 2.0, 27, 300],   // 160 * 2.5 * (300/400) = 300 -> use V2=2.5 -> 160*2*0.75 = 240 kPa!
  ];
  gasSpecs[2] = [150, 5.0, 27, 2.5, 147, 420];
  gasSpecs[3] = [160, 3.0, 27, 6.0, 327, 160];
  gasSpecs[7] = [160, 5.0, 127, 2.5, 27, 240];
  for (let k = 0; k < 8; k++) {
    const [P1, V1, t1C, V2, t2C, P2] = gasSpecs[k];
    const [rE, rA, cE, cA] = rigs[(k + 5) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Combined Ideal Gas Law Log (${k})`, `جدول القانون العام للغازات (${k})`, ['P1 (kPa)', 'V1 (L)', 'T1 (°C)', 'V2 (L)', 'T2 (°C)'], ['الضغط ١', 'الحجم ١', 'الحرارة ١', 'الحجم ٢', 'الحرارة ٢'], [[String(P1), String(V1), String(t1C), String(V2), String(t2C)]], [[String(P1), String(V1), String(t1C), String(V2), String(t2C)]])
      : fKind === 'bars'
        ? H.figBars(`Ideal Gas State Shift #${k}`, `تغير حالة الغاز ${k}`, ['Init P1 (kPa)', 'Vol V1', 'Vol V2'], ['الضغط ١', 'الحجم ١', 'الحجم ٢'], [P1, V1, V2])
        : {};
    const midEn = k % 2 === 0
      ? `a sealed helium sample at \\(${P1}\\text{ kPa}\\), \\(${V1}\\text{ L}\\), and \\(${t1C}^\\circ\\text{C}\\) is adjusted to volume \\(${V2}\\text{ L}\\) and temperature \\(${t2C}^\\circ\\text{C}\\)`
      : `initially holding \\(${V1}\\text{ L}\\) at \\(${P1}\\text{ kPa}\\) and \\(${t1C}^\\circ\\text{C}\\), a fixed gas quantity reaches \\(${V2}\\text{ L}\\) at \\(${t2C}^\\circ\\text{C}\\)`;
    const midAr = k % 2 === 0
      ? `عينة هيليوم محصورة ضغطها \\(${P1}\\text{ kPa}\\) وحجمها \\(${V1}\\text{ L}\\) وحرارتها \\(${t1C}^\\circ\\text{C}\\) عُدل حجمها إلى \\(${V2}\\text{ L}\\) وحرارتها إلى \\(${t2C}^\\circ\\text{C}\\)`
      : `كمية ثابتة من غاز مثالي عند \\(${P1}\\text{ kPa}\\) و\\(${V1}\\text{ L}\\) و\\(${t1C}^\\circ\\text{C}\\) تتغير إلى حجم \\(${V2}\\text{ L}\\) وحرارة \\(${t2C}^\\circ\\text{C}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the final equilibrium pressure', '\\(\\text{kPa}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('ضغط الغاز النهائي', '\\(\\text{kPa}\\)')}`,
      val: P2,
      alts: makeUniqueAlts(P2, [roundNice((P1 * V1 * t2C) / (V2 * t1C), 1), roundNice((P1 * V1) / V2, 1), P2 + 50, Math.max(20, P2 - 40)]),
      solEn: `Convert temperatures to Kelvin (\\(T_1 = ${t1C + 273}\\text{ K}\\), \\(T_2 = ${t2C + 273}\\text{ K}\\)); combined law gives \\(P_2 = ${P1}\\left(\\frac{${V1}}{${V2}}\\right)\\left(\\frac{${t2C + 273}}{${t1C + 273}}\\right) = ${P2}\\text{ kPa}\\).`,
      solAr: `حوّل الحرارة للكلفن ثم طبق القانون العام للغازات \\(P_2 = P_1(V_1/V_2)(T_2/T_1)\\) لينتج الضغط \\(${P2}\\text{ kPa}\\).`,
      hintsEn: ['Convert BOTH Celsius temperatures to Kelvin (+ 273) before dividing!', 'Apply P_1 V_1 / T_1 = P_2 V_2 / T_2.', 'Solve P_2 = P_1 (V_1/V_2) (T_2/T_1).'],
      hintsAr: ['حوّل كلتا درجتي الحرارة إلى كلفن بإضافة ٢٧٣ أولاً.', 'طبق القانون العام \\(P_1 V_1 / T_1 = P_2 V_2 / T_2\\).', 'اضرب الضغط في نسبة الحجم ونسبة الحرارة المطلقة.'],
      sympy_cert: makeExactCert(`(${P1}) * (sp.Rational(${Math.round(V1 * 10)},10)/sp.Rational(${Math.round(V2 * 10)},10)) * sp.Rational(${t2C + 273}, ${t1C + 273})`, P2),
      ...fig,
    }, 'thm-comb');
  }

  // 15. Hard: Horizontal Bernoulli pipe pressure drop P2 = P1 + 0.5*rho*(v1^2 - v2^2) (in kPa)
  const bernSpecs = [
    [150, 2, 6, 134],  // 150 - 0.5*(36-4) = 150 - 16 = 134 kPa
    [160, 2, 8, 130],  // 160 - 0.5*(64-4) = 160 - 30 = 130 kPa
    [180, 4, 8, 156],  // 180 - 0.5*(64-16) = 180 - 24 = 156 kPa
    [200, 2, 10, 152], // 200 - 0.5*(100-4) = 200 - 48 = 152 kPa
    [210, 4, 10, 168], // 210 - 0.5*(100-16) = 210 - 42 = 168 kPa
    [220, 6, 10, 188], // 220 - 0.5*(100-36) = 220 - 32 = 188 kPa
    [240, 4, 12, 176], // 240 - 0.5*(144-16) = 240 - 64 = 176 kPa
    [250, 6, 12, 196], // 250 - 0.5*(144-36) = 250 - 54 = 196 kPa
  ];
  for (let k = 0; k < 8; k++) {
    const [P1, v1, v2, P2] = bernSpecs[k];
    const [rE, rA, cE, cA] = rigs[(k + 6) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, rE, rA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Horizontal Bernoulli Flow Log (${k})`, `جدول برنولي الأفقي (${k})`, ['Wide P1 (kPa)', 'Wide v1 (m/s)', 'Narrow v2 (m/s)'], ['الضغط ١', 'السرعة ١', 'السرعة ٢'], [[String(P1), String(v1), String(v2)]], [[String(P1), String(v1), String(v2)]])
      : fKind === 'bars'
        ? H.figBars(`Bernoulli Constriction Speeds #${k}`, `سرعتا التدفق في الأنبوب ${k}`, ['Wide v1 (m/s)', 'Narrow v2 (m/s)'], ['الواسع', 'الضيق'], [v1, v2])
        : {};
    const midEn = k % 2 === 0
      ? `water (\\(\\rho = 1000\\text{ kg/m}^3\\)) enters a horizontal pipe at \\(P_1 = ${P1}\\text{ kPa}\\) and \\(v_1 = ${v1}\\text{ m/s}\\), speeding up to \\(v_2 = ${v2}\\text{ m/s}\\) in a constriction`
      : `flowing steadily horizontally without friction at \\(v_1 = ${v1}\\text{ m/s}\\) and \\(${P1}\\text{ kPa}\\), water (\\(\\rho = 1000\\text{ kg/m}^3\\)) accelerates to \\(v_2 = ${v2}\\text{ m/s}\\)`;
    const midAr = k % 2 === 0
      ? `يتدفق ماء (\\(\\rho = 1000\\text{ kg/m}^3\\)) في أنبوب أفقي بضغط \\(${P1}\\text{ kPa}\\) وسرعة \\(${v1}\\text{ m/s}\\) ثم يتسارع في الاختناق إلى \\(${v2}\\text{ m/s}\\)`
      : `يدخل الماء (كثافته \\(1000\\text{ kg/m}^3\\)) أنبوباً أفقياً بسرعة \\(${v1}\\text{ m/s}\\) وضغط \\(${P1}\\text{ kPa}\\) ليصل في القسم الضيق إلى \\(${v2}\\text{ m/s}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the static water pressure in the narrow constriction', '\\(\\text{kPa}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الضغط الساكن للماء داخل القسم الضيق', '\\(\\text{kPa}\\)')}`,
      val: P2,
      alts: makeUniqueAlts(P2, [roundNice(P1 + (P1 - P2), 1), roundNice(P1 - (v2 - v1), 1), P2 + 12, Math.max(20, P2 - 12)]),
      solEn: `Bernoulli’s horizontal relation \\(P_2 = P_1 - \\frac{1}{2}\\rho(v_2^2 - v_1^2)\\) gives drop \\(0.5(1000)(${v2}^2 - ${v1}^2)/1000 = ${P1 - P2}\\text{ kPa}\\), leaving \\(P_2 = ${P2}\\text{ kPa}\\).`,
      solAr: `من معادلة برنولي الأفقية ينخفض الضغط في التضيق بمقدار \\(${P1 - P2}\\text{ kPa}\\) ليصبح \\(${P2}\\text{ kPa}\\).`,
      hintsEn: ['Apply horizontal Bernoulli: P_1 + ½ ρ v_1² = P_2 + ½ ρ v_2².', 'Faster fluid inside constriction always lowers static pressure.', 'Convert ½ ρ (v_2² − v_1²) from Pa to kPa by dividing by 1000.'],
      hintsAr: ['طبق معادلة برنولي عند ثبات الارتفاع.', 'زيادة السرعة في التضيق تخفض الضغط دائماً.', 'اقسم التغير بالباسكال على ١٠٠٠ للتحويل إلى كيلوباسكال.'],
      sympy_cert: makeExactCert(`${P1} - (sp.Rational(1,2)*1000*((${v2})**2 - (${v1})**2))/1000`, P2),
      ...fig,
    }, 'thm-bern');
  }

  // Conceptual (40: 14E, 13M, 13H)
  const concepts = [
    ['easy', 'What does Archimedes’ Principle state about the upward buoyant force acting on a submerged stone?', 'على ماذا ينص مبدأ أرخميدس بخصوص قوة الطفو المؤثرة في حجر مغمور في سائل؟', 'Upward buoyant force equals the weight of the fluid displaced by the stone', 'قوة الطفو للأعلى تساوي وزن السائل المزاح بواسطة الحجر', [['Buoyant force equals stone mass times volume', 'تساوي كتلة الحجر مضروبة في حجمه'], ['Buoyant force depends solely on stone density', 'تعتمد على كثافة الحجر فقط'], ['Buoyant force increases linearly down to ocean floor', 'تزداد خطياً نحو القاع']], 'Immersed bodies displace a fluid volume equal to their submerged volume, feeling upward lift equal to displaced fluid weight.', 'قوة الطفو تساوي وزن المائع الذي يشغل حيز الجسم المغمور أي \\(\\rho_f g V_{sub}\\).', ['Think of the weight of water pushed out of the way.', 'فكّر في وزن السائل الذي أزاحه الجسم.', 'F_B = ρ_fluid g V_displaced.']],
    ['easy', 'Which principle explains why squeezing an enclosed hydraulic fluid bottle transmits pressure equally everywhere inside?', 'أي مبدأ يفسر انتقال الضغط الإضافي بالتساوي إلى جميع أجزاء سائل محصور عند الضغط عليه؟', 'Pascal’s Principle', 'مبدأ باسكال', [['Bernoulli’s velocity principle', 'مبدأ برنولي'], ['Boyle’s gas law', 'قانون بويل'], ['Archimedes’ buoyancy law', 'قاعدة أرخميدس']], 'An external pressure increment applied to an enclosed incompressible fluid transmits undiminished to every point and vessel wall.', 'أي تغير في الضغط عند نقطة من مائع محصور ينتقل بتمامه إلى كافة نقاط المائع وجدران الوعاء.', ['Connect enclosed hydraulic pressure transmission to Pascal.', 'اربط انتقال الضغط في المكابس الهيدروليكية باسم باسكال.', 'P_1 = P_2 everywhere at equal height.']],
    ['easy', 'What happens to a solid metal cube’s density if it is sawed cleanly into two identical smaller cubes?', 'ماذا يحدث لكثافة مكعب معدني مصمت عند قطعه إلى مكعبين أصغر متطابقين؟', 'Density stays completely unchanged', 'تبقى الكثافة ثابتة تماماً لا تتغير', [['Density drops in half', 'تنخفض للنصف'], ['Density doubles', 'تتضاعف مرتين'], ['Density drops to one-quarter', 'تقل للربع']], 'Density is an intensive material property (mass/volume): halving both mass and volume keeps ratio m/V identical.', 'الكثافة خاصية مميزة للمادة لا تعتمد على الكمية؛ فنقصان الكتلة والحجم معاً للنصف يبقي نسبتهما ثابتة.', ['Check intensive vs extensive properties.', 'قارن الكتلة والحجم عند تقسيم المادة.', 'm/2 ÷ V/2 = m/V.']],
    ['easy', 'Why does an aluminum foil boat float easily on water while a crushed ball of the exact same foil sinks?', 'لماذا يطفو قارب مصنوع من رقائق الألمنيوم بينما تغوص الكتلة نفسها من الرقائق إذا كُوّرت بشدة؟', 'The hollow boat shape displaces a far larger volume of water, lowering its average enclosed density below water', 'لأن التجويف يزيد حجم الماء المزاح فيجعل متوسط كثافة القارب ككل أقل من كثافة الماء', [['Flattening foil eliminates gravitational pull', 'التسطيح يلغي الجاذبية'], ['Crushed foil chemically reacts with water', 'الكرة تتفاعل مع الماء'], ['Boat shape lowers Earth’s water density', 'يخفض كثافة الماء']], 'A hollow hull encloses trapped air, raising total displaced water volume until average density (total mass / total hull volume) drops below 1000 kg/m³.', 'تضمين الهواء داخل التجويف يكبّر الحجم المزاح كثيراً فتتفوق قوة الطفو على الوزن.', ['Compare average density M / V_hull with water density.', 'قارن متوسط كثافة الجسم المجوف بكثافة الماء.', 'More displaced water → greater upward buoyancy!']],
    ['easy', 'According to Bernoulli’s principle along a horizontal pipe, what happens to static fluid pressure where fluid speed speeds up?', 'وفق مبدأ برنولي في أنبوب أفقي، ماذا يحدث لضغط المائع الساكن عندما تزداد سرعة تدفقه في منطقة ضيقة؟', 'Static fluid pressure decreases', 'ينخفض الضغط الساكن للمائع', [['Static pressure increases proportionally', 'يزداد الضغط طردياً'], ['Static pressure stays unchanged', 'يثبت الضغط'], ['Fluid density doubles inside constriction', 'تتضاعف الكثافة']], 'Along a horizontal streamline, P + ½ ρ v² = constant: higher kinetic energy ½ ρ v² requires lower pressure energy P.', 'عند ثبات الارتفاع، زيادة السرعة ترفع حد الطاقة الحركية على حساب انخفاض حد الضغط.', ['Inspect P + ½ ρ v² = constant when v rises.', 'تحقق من ثبات المجموع \\(P + \\frac{1}{2}\\rho v^2\\).', 'Faster speed → lower static pressure.']],
    ['easy', 'At what temperature on the Kelvin scale does pure water freeze at 1 atm pressure?', 'كم تبلغ درجة تجمد الماء النقي عند الضغط الجوي القياسي على مقياس كلفن؟', '273.15 K (commonly 273 K)', '٢٧٣٫١٥ كلفن (أو ٢٧٣ كلفن تقريباً)', [['0 K', 'صفر كلفن'], ['100 K', '١٠٠ كلفن'], ['373 K', '٣٧٣ كلفن']], 'Convert Celsius to Kelvin via T_K = T_C + 273.15, placing 0 °C at 273.15 K.', 'تُضاف ٢٧٣٫١٥ إلى الدرجة المئوية للتحويل إلى مقياس كلفن المطلق.', ['Add 273.15 to 0 °C.', 'أضف ٢٧٣٫١٥ إلى درجة التجمد المئوية صفر.', 'Boiling water = 373 K; freezing = 273 K.']],
    ['easy', 'Which heat transfer mechanism brings sunlight across empty outer space to warm Earth?', 'ما آلية انتقال الحرارة التي تنقل طاقة الشمس عبر الفضاء الفارغ لتدفئة الأرض؟', 'Electromagnetic thermal radiation', 'الإشعاع الحراري الكهرومغناطيسي', [['Molecular air conduction', 'التوصيل الحراري'], ['Buoyant gas convection', 'الحمل الحراري'], ['Latent steam condensation', 'التكثف الكامن']], 'Conduction and convection require matter particles; only electromagnetic radiation crosses empty vacuum.', 'التوصيل والحمل يحتاجان وسطاً مادياً، بينما ينتقل الإشعاع الكهرومغناطيسي في الفراغ التام.', ['Which heat transfer mode works in vacuum?', 'أي آلية لا تحتاج إلى جزيئات مادية؟', 'Space vacuum blocks conduction and convection.']],
    ['easy', 'Why does a liquid feel cool on your skin as it evaporates quickly?', 'لماذا تشعر بالبرودة على جلدك عند تبخر سائل كالكحول أو العرق بسرعة؟', 'The fastest highest-kinetic-energy molecules escape into vapor, lowering average kinetic energy left behind', 'لأن أسرع الجزيئات وأعلاها طاقة حركية تنفلت إلى بخار، فينخفض متوسط الطاقة الحركية للباقي', [['Air molecules condense and freeze onto skin', 'تتجمد جزيئات الهواء'], ['Evaporation releases exothermic nuclear heat', 'التبخر تفاعل طارد للحرارة'], ['Liquid lowers skin thermal conductivity', 'يقلل التوصيل الحراري للجلد']], 'Phase change from liquid to gas absorbs latent heat of vaporization directly from the remaining liquid and skin.', 'التبخر يمتص حرارة التبخر الكامنة من الجلد والسائل المتبقي عندما تغادر الجزيئات الأعلى طاقة.', ['Evaporation is endothermic and removes high-energy molecules.', 'خروج الجزيئات النشطة يخفض متوسط الحرارة المتبقي.', 'Absorbs latent heat of vaporization.']],
    ['easy', 'During a constant-temperature melting phase change from 0 °C ice to 0 °C liquid water, where does absorbed heat go?', 'أثناء انصهار الجليد عند درجة حرارة ثابتة ٠° مئوية ليتحول إلى ماء سائل عند ٠° مئوية، أين تذهب الحرارة الممتصة؟', 'It breaks rigid intermolecular crystal bonds (raising potential energy) rather than kinetic energy', 'تُستهلك في تفكيك الروابط البلورية بين الجزيئات (رفع طاقة الوضع) لا في رفع الطاقة الحركية', [['It heats thermometer mercury invisibly', 'ترفع الحرارة خفية'], ['It escapes completely back into the room', 'تتسرب كلها للخارج'], ['It destroys water molecule mass', 'تفني الكتلة']], 'Temperature measures average molecular translational kinetic energy; latent heat alters structural potential energy instead.', 'درجة الحرارة تقيس متوسط الطاقة الحركية الانتقالية، بينما تفك الحرارة الكامنة البنية البلورية الصلبة دون رفع الحرارة.', ['Distinguish sensible heat (ΔK → ΔT) from latent heat (ΔU_intermolecular).', 'فرّق بين الحرارة المحسوسة والحرارة الكامنة للتحول.', 'Constant T = constant average KE.']],
    ['easy', 'What does the Second Law of Thermodynamics forbid any cyclic heat engine from doing?', 'ما الذي يمنعه القانون الثاني للديناميكا الحرارية على أي محرك حراري دوري؟', 'Converting 100% of absorbed heat into mechanical work without rejecting waste heat to a colder sink', 'تحويل ١٠٠٪ من الحرارة الممتصة إلى شغل ميكانيكي كامل دون طرد حرارة فائضة لمستودع أبرد', [['Transferring heat from hot tea to cool air', 'نقل الحرارة من الساخن للبارد'], ['Operating a refrigerator using electrical wall power', 'تشغيل ثلاجة بالكهرباء'], ['Achieving mechanical efficiency above 20%', 'بلوغ كفاءة تفوق ٢٠٪']], 'Kelvin-Planck statement forbids a 100%-efficient cyclic heat engine; every cycle must reject Q_C > 0 unless T_C = 0 K.', 'لا يمكن بناء محرك حراري دوري يحول كامل الحرارة الممتصة إلى شغل بنسبة ١٠٠٪؛ لا بد من طرد جزء لمستودع أبرد.', ['Recall Kelvin-Planck limit on cyclic heat engines.', 'استحضر نص كلفن-بلانك للقانون الثاني.', 'η = 1 − T_C/T_H < 1 always for T_C > 0 K.']],
    ['easy', 'If an ideal gas inside a rigid sealed steel tank is heated so its Kelvin temperature doubles, what happens to the gas pressure?', 'إذا سُخّن غاز مثالي محصور داخل أسطوانة فولاذية صلبة ثابتة الحجم فتضاعفت حرارته المطلقة (بالكلفن) مرتين، كيف يتغير الضغط؟', 'Pressure doubles proportionally (2×)', 'يتضاعف الضغط مرتين طردياً (2×)', [['Pressure halves', 'ينخفض للنصف'], ['Pressure quadruples', 'يتضاعف ٤ مرات'], ['Pressure stays unchanged', 'يبقى ثابتاً']], 'At fixed volume and moles, Gay-Lussac’s law P ∝ T_K doubles pressure when Kelvin temperature doubles.', 'بثبات الحجم وكمية الغاز يتناسب الضغط طردياً مع درجة الحرارة المطلقة بالكلفن.', ['Apply P V = n R T at constant V.', 'استخدم قانون الغاز المثالي عند ثبات الحجم.', 'Double T_K → double P.']],
    ['easy', 'Which physical quantity does absolute Kelvin temperature measure directly for an ideal monatomic gas?', 'ما الكمية المجهرية التي تقيسها درجة الحرارة المطلقة (بالكلفن) مباشرة لغاز مثالي أحادي الذرة؟', 'Average translational kinetic energy per gas molecule', 'متوسط الطاقة الحركية الانتقالية للجزيء الواحد', [['Total gravitational potential energy', 'طاقة الوضع الكلية'], ['Individual molecule rest mass', 'كتلة السكون للجزيء'], ['Total volume occupied by container', 'الحجم الكلي للوعاء']], 'Kinetic theory establishes K_avg = (3/2) k_B T, linking Kelvin temperature directly to average molecular kinetic energy.', 'النظرية الحركية للغازات تربط الحرارة بالكلفن مباشرة بمتوسط الطاقة الحركية لجزيئات الغاز \\(\\frac{3}{2}k_B T\\).', ['Recall kinetic molecular theory K_avg = 3/2 k_B T.', 'تذكر علاقة النظرية الحركية \\(K_{avg} = \\frac{3}{2}k_B T\\).', 'Higher T = faster average molecular motion.']],
    ['easy', 'Why are wooden handles preferred over solid copper handles on cooking skillets?', 'لماذا يُفضَّل تركيب مقابض خشبية أو بلاستيكية على أواني الطهي بدلاً من مقابض نحاسية مصمتة؟', 'Wood has vastly lower thermal conductivity k than copper, slowing heat conduction to your hand', 'لأن الموصلية الحرارية للخشب أقل بكثير من النحاس مما يبطئ انتقال الحرارة لليد', [['Wood has higher specific heat than steel only', 'سعته الحرارية أعلى فقط'], ['Wood reflects infrared flames completely', 'يعكس اللهب'], ['Copper blocks convection inside soup', 'النحاس يمنع الحمل']], 'Copper conducts thermal energy hundreds of times faster than insulating wood or polymer handles.', 'النحاس موصل حراري ممتاز جداً، بينما الخشب عازل رديء التوصيل فيحمي اليد.', ['Compare thermal conductivity k of metals vs insulators.', 'قارن معامل التوصيل الحراري للمعادن والعوازل.', 'Good conductor = fast burn; low k = safe grip.']],
    ['easy', 'On a Pressure-Volume (P–V) graph of an expanding gas, what geometric feature equals the mechanical work done by the gas?', 'في مخطط الضغط والحجم (P–V) لتمدد غاز، ما السمة الهندسية التي تساوي الشغل الميكانيكي المبذول؟', 'The area under the P–V curve between initial and final volumes', 'المساحة المحصورة تحت منحنى الضغط والحجم بين الحجم الابتدائي والنهائي', [['The slope of the P–V curve', 'ميل المنحنى'], ['The vertical y-intercept', 'المقطع الرأسي'], ['The horizontal x-intercept', 'المقطع الأفقي']], 'Integrating W = ∫ P dV shows that work equals area bounded below the curve down to the volume axis.', 'التكامل \\(\\int P\\,dV\\) يعني هندسياً المساحة تحت المنحنى فوق محور الحجم.', ['Multiply vertical axis (Pa) by horizontal axis (m³).', 'اضرب وحدة الضغط (نيوتن/م²) في الحجم (م³).', 'Pa · m³ = N·m = Joules!']],
    ['medium', 'A wooden block floats in a bucket of water inside an elevator at rest, with 60% of its volume submerged. Now the elevator accelerates UPWARD steadily. Does the submerged fraction change?', 'تطفو قطعة خشب في دلو ماء داخل مصعد ساكن بحيث ينغمر ٦٠٪ من حجمها. إذا تسارع المصعد للأعلى بانتظام، فكيف تتغير نسبة الجزء المغمور؟', 'It stays EXACTLY 60% submerged because effective gravity cancels out between block weight and water buoyancy', 'تبقى نسبة الانغمار ٦٠٪ تماماً دون تغير لأن الجاذبية الفعالة تُختصر بين الوزن وقوة الطفو', [['It sinks deeper above 60%', 'تغوص بنسبة أكبر'], ['It rises higher so less than 60% stays submerged', 'تطفو أكثر فينغمر أقل من ٦٠٪'], ['It sinks completely to the bottom', 'تغرق للقاع']], 'Equilibrium sets ρ_block V_total g_eff = ρ_water V_sub g_eff; effective gravity g_eff = g + a cancels identically on both sides!', 'كلا وزني الخشب والماء المزاح يزدادان بالمعامل نفسه \\((g+a)\\)؛ فتُختصر الجاذبية الفعالة وتثبت نسبة الانغمار.', ['Write ρ_obj V g_eff = ρ_liq V_sub g_eff.', 'اكتب معادلة تساوي الوزن الظاهري مع الطفو الظاهري.', 'g_eff cancels identically!']],
    ['medium', 'An ice cube floats quietly in a glass filled to the brim with pure freshwater. When the ice cube melts completely, does the water level rise, drop, or stay exact?', 'يطفو مكعب جليد في كوب مملوء تماماً بالماء النقي حتى الحافة. عندما ينصهر الجليد بالكامل، هل يفيض الماء أم ينخفض أم يبقى ثابتاً؟', 'The water level stays at the EXACT SAME height without spilling a drop', 'يبقى مستوى الماء عند الارتفاع نفسه تماماً دون أن يفيض أو ينقص', [['Water overflows over the rim', 'يفيض الماء خارج الكوب'], ['Water level drops noticeably', 'ينخفض مستوى الماء'], ['Water freezes again at bottom', 'يتجمد مجدداً في القاع']], 'Floating ice displaces water whose weight equals the ice’s weight—meaning once melted, the liquid water volume equals the exact submerged cavity volume!', 'وزن الجليد يساوي وزن الماء المزاح؛ لذا عند ذوبانه يتحول إلى حجم ماء يملأ تماماً الحيز المغمور سابقاً دون زيادة أو نقصان.', ['Equate mass of ice to mass of displaced liquid water.', 'ساوِ كتلة مكعب الجليد بكتلة الماء المزاح حالياً.', 'Melted volume = displaced volume!']],
    ['medium', 'What if that floating ice cube contains a heavy solid iron bolt frozen inside it? When the ice melts and the bolt drops to the bottom, what happens to the water level?', 'الآن افترض أن مكعب الجليد الطافي يحتوي بداخله مسماراً حديدياً ثقيلاً. عند ذوبان الجليد وسقوط المسمار للقاع، ماذا يحدث لمستوى الماء؟', 'The water level DROPS noticeably', 'ينخفض مستوى سطح الماء بوضوح', [['The water level rises and overflows', 'يرتفع ويفيض الماء'], ['The water level stays unchanged', 'يبقى ثابتاً'], ['Only bolt volume raises level higher', 'يرتفع بمقدار حجم المسمار']], 'While floating inside ice, the dense bolt forced ice to displace water equal to the bolt’s WEIGHT (~7.8× its volume). Once at the bottom, the bolt displaces only its tiny VOLUME!', 'أثناء الطفو أزاح المسمار ماءً يساوي وزنه (نحو ٨ أضعاف حجمه)، أما بعد سقوطه للقاع فيزيح ماءً يساوي حجمه الصغير فقط فينخفض السطح.', ['Compare displaced volume while floating (W_bolt / ρ_w) vs sunk (V_bolt).', 'قارن الماء المزاح عند طفو المسمار بالماء المزاح بعد استقراره في القاع.', '7.8 V_bolt floating → 1.0 V_bolt sunk → level drops!']],
    ['medium', 'During a closed thermodynamic cycle returning a gas back to its exact initial state (P₀, V₀, T₀), what must equal zero?', 'في دورة حرارية مغلقة يعود فيها الغاز المثالي إلى حالته الابتدائية نفسها، أي كمية يجب أن تساوي صفراً حتماً؟', 'Net change in internal energy ΔU_cycle = 0', 'التغير الكلي في الطاقة الداخلية للغاز (\\(\\Delta U_{\\text{cycle}} = 0\\))', [['Net mechanical work W_cycle = 0', 'الشغل الكلي المبذول'], ['Net heat transferred Q_cycle = 0', 'كمية الحرارة الصافية'], ['Instantaneous pressure P = 0', 'الضغط لحظة البداية']], 'Internal energy U is a state function depending solely on state coordinates (T); returning to initial T leaves ΔU = 0 while net W = Q equals loop area.', 'الطاقة الداخلية دالة حالة تتبع درجة الحرارة فقط؛ فبالعودة للنقطة نفسها يساوي تغيرها صفراً بينما يساوي الشغل مساحة الحلقة.', ['Contrast state functions (U, T, P, V) with path functions (Q, W).', 'فرّق بين دوال الحالة وكميات المسار كالشغل والحرارة.', 'ΔU_cycle = 0 → W_cycle = Q_cycle.']],
    ['medium', 'How does an ideal gas’s temperature change during a rapid ADIABATIC expansion (no heat enters or leaves, Q = 0)?', 'كيف تتغير درجة حرارة غاز مثالي أثناء تمدد أديباتي سريع (معزول حرارياً تماماً، \\(Q = 0\\))؟', 'Temperature DROPS because the gas spends its own internal energy to push the piston outward', 'تنخفض درجة الحرارة لأن الغاز يستهلك من طاقته الداخلية لدفع المكبس وبذل الشغل', [['Temperature rises due to fast expansion', 'ترتفع درجة الحرارة'], ['Temperature stays constant because Q = 0', 'تثبت لأن لا حرارة دخلت'], ['Internal energy increases proportionally to ΔV', 'تزداد الطاقة الداخلية']], 'First law with Q = 0 gives ΔU = −W: positive expansion work W > 0 drains internal energy U, cooling the gas!', 'في التمدد الأديباتي \\(Q=0\\)؛ وبما أن الغاز يبذل شغلاً موجباً فإن طاقته الداخلية تنقص وتنخفض حرارته.', ['Plug Q = 0 and W > 0 into ΔU = Q − W.', 'عوّض \\(Q=0\\) مع شغل تمدد موجب في القانون الأول.', 'Think of cool gas spraying out of an aerosol can!']],
    ['medium', 'Why do railroad engineers leave narrow expansion gaps between long steel rail sections?', 'لماذا يترك مهندسو السكك الحديدية فواصل ضيقة بين قضبان الحديد الطويلة؟', 'To allow thermal linear expansion ΔL = α L₀ ΔT on hot summer days without rail buckling', 'للسماح بالتمدد الحراري الطولي صيفاً دون التواء القضبان وتقوسها', [['To allow rainwater drainage between rails', 'لتصريف مياه الأمطار'], ['To absorb train magnetic eddy currents', 'لامتصاص التيارات الدوامية'], ['To reduce rail gravitational weight', 'لتقليل وزن القضبان']], 'Steel expands in proportion to length and temperature rise; blocked expansion generates huge compressive stresses that buckle tracks.', 'يتمدد الفولاذ طردياً مع الطول وارتفاع الحرارة، وإعاقة التمدد تولد إجهادات انضغاطية ضخمة تسبب التواء السكة.', ['Recall linear thermal expansion ΔL = α L_0 ΔT.', 'استحضر قانون التمدد الحراري الطولي للمعادن.', 'Unconstrained gaps prevent thermal buckling.']],
    ['medium', 'Compare water gauge pressure at the bottom of two open tanks holding identical 3 m water depth: Tank A is a narrow vertical straw, while Tank B is a giant wide swimming pool.', 'قارن ضغط الماء عند قاع خزانين مفتوحين عمق الماء في كل منهما ٣ أمتار بالضبط: الأول أنبوب ضيق جداً والثاني مسبح عملاق.', 'Both have the EXACT SAME bottom pressure (P = P₀ + ρgh)', 'الضغط عند القاع متساوٍ تماماً في كليهما', [['Pool B has far higher bottom pressure due to huge water mass', 'ضغط المسبح أكبر بكثير لكبر الكتلة'], ['Narrow tube A has higher pressure due to wall squeeze', 'الأنبوب الضيق أكبر ضغطاً'], ['Pool B has lower pressure due to wide area', 'ضغط المسبح أقل لاتساع المساحة']], 'Hydrostatic pressure depends purely on fluid density, gravity, and vertical column depth h—completely independent of container width or total fluid mass (hydrostatic paradox).', 'الضغط الهيدروستاتيكي يعتمد على الكثافة والجاذبية والعمق الرأسي فقط ولا يتأثر بعرض الإناء أو كمية الماء (مفارقة باسكال).', ['Check variables in P = P_0 + ρ g h.', 'تحقق من المتغيرات في معادلة الضغط الهيدروستاتيكي.', 'Container width/shape does not enter ρ g h!']],
    ['medium', 'Two ideal gases—light Helium (4 g/mol) and heavy Oxygen (32 g/mol)—sit at the EXACT SAME temperature 300 K inside a mixture. Compare their average molecular speeds.', 'خليط غازي يحتوي على هيليوم خفيف (٤ جم/مول) وأكسجين أثقل (٣٢ جم/مول) عند درجة الحرارة نفسها ٣٠٠ كلفن. كيف تقارن متوسط سرعة جزيئاتهما؟', 'Helium molecules move √8 ≈ 2.83 times FASTER than Oxygen molecules on average', 'تتحرك جزيئات الهيليوم الأخف بسرعة متوسطة أسرع بنحو جذر ٨ (٢٫٨٣ ضعف) من الأكسجين', [['Both share identical molecular speed at equal T', 'لهما السرعة نفسها لتساوي الحرارة'], ['Oxygen moves faster because of larger momentum', 'الأكسجين أسرع لكبر كتلته'], ['Helium moves 8 times faster', 'الهيليوم أسرع ٨ مرات']], 'Equal temperature means equal average translational kinetic energy ½ m v_rms²; 8× lighter mass gives √8 ≈ 2.83× higher RMS speed.', 'تساوي الحرارة يعني تساوي متوسط الطاقة الحركية للجزيء الواحد؛ فالجزيء الأخف بـ ٨ مرات يكون أسرع بجذر ٨ مرات.', ['Equate ½ m_He v_He² = ½ m_O2 v_O2².', 'ساوِ متوسط الطاقة الحركية للنوعين عند الحرارة نفسها.', 'v_rms ∝ 1 / sqrt(M).']],
    ['medium', 'In a closed room, why does running an open refrigerator with its door swung wide open actually WARM the room up over time rather than cooling it?', 'في غرفة مغلقة معزولة، لماذا يؤدي ترك باب الثلاجة مفتوحاً على مصراعيه إلى تسخين الغرفة بمرور الوقت بدلاً من تبريدها؟', 'The compressor draws electrical power W_elec from the wall outlet and exhausts Q_H = Q_C + W_elec into the exact same room', 'لأن المحرك يسحب طاقة كهربائية إضافية من المقبس ويطرد في الخلف حرارة أكبر من البرودة الخارجة من الباب', [['Refrigerator coils absorb coldness from walls', 'المكثف يمتص البرودة'], ['Freon evaporates out into air', 'يتبخر الفريون في الغرفة'], ['Thermostat shuts off above 20 °C', 'يتوقف المنظم عن العمل']], 'By energy conservation on the whole room, electrical work W_elec enters from outside power lines and ends up entirely as net thermal energy inside the room.', 'بتطبيق حفظ الطاقة على الغرفة ككل، تتحول الطاقة الكهربائية الداخلة للضاغط بالكامل إلى حرارة إضافية ترفع حرارة الغرفة.', ['Apply First Law to the entire closed room as system.', 'تأمل الغرفة كلها كنظام مغلق يدخله شغل كهربائي من الخارج.', 'Net heat dumped = Q_exhaust − Q_absorbed = +W_elec > 0!']],
    ['medium', 'How does doubling the absolute temperature difference (ΔT) across a copper rod while doubling its length L affect the steady conduction rate H?', 'إذا تضاعف فرق درجتي الحرارة على طرفي قضيب نحاسي مرتين مع مضاعفة طوله مرتين أيضاً وثبات مقطعه، كيف يتغير معدل التوصيل الحراري؟', 'Conduction rate stays completely UNCHANGED (2 / 2 = 1×)', 'يبقى معدل انتقال الحرارة ثابتاً تماماً دون تغير', [['Conduction rate doubles', 'يتضاعف مرتين'], ['Conduction rate quadruples', 'يتضاعف ٤ مرات'], ['Conduction rate drops to half', 'ينخفض للنصف']], 'In Fourier’s law H = k A ΔT / L, doubling both numerator ΔT and denominator L cancels cleanly.', 'تضاعف البسط (فرق الحرارة) وتضاعف المقام (الطول) يلغيان أثر بعضهما فيبقى التدفق ثابتاً.', ['Plug 2 ΔT and 2 L into H = k A ΔT / L.', 'عوض بضعف فرق الحرارة وضعف الطول في قانون فورييه.', '2 / 2 = 1.']],
    ['medium', 'Why does hot air inside a hot-air balloon rise upward through cooler surrounding outdoor air?', 'لماذا يرتفع منطاد الهواء الساخن للأعلى وسط الهواء الجوي المحيط الأبرد منه؟', 'Heating expands internal air, reducing its density below outside cold air so buoyant lift exceeds weight', 'لأن تسخين الهواء يمدده ويقلل كثافته دون كثافة الهواء البارد الخارجي فتتغلب قوة الطفو على الوزن', [['Hot air molecules repel Earth’s gravity directly', 'تتنافر الجزيئات مع الجاذبية'], ['Burner flame exerts rocket thrust downward', 'اللهب يدفع كالصاروخ'], ['Hot air increases atmospheric pressure above the balloon', 'يزداد الضغط فوق المنطاد']], 'Lower interior gas density at atmospheric pressure reduces internal air mass per cubic meter while displacing denser cool outside air.', 'الهواء الساخن أقل كثافة من البارد المحيط عند نفس الضغط، مما يولد طفواً صاعداً أكبر من وزنه.', ['Compare ρ_hot inside balloon vs ρ_cold outside.', 'قارن كثافة الهواء الساخن داخل المنطاد بالهواء البارد خارجه.', 'Lower interior density → buoyant upward net force.']],
    ['medium', 'What distinguishes an ISOBARIC process from an ISOCHORIC (isovolumetric) process on a P–V diagram?', 'ما الفارق الهندسي والفيزيائي بين العملية الأيزوبارية والعملية الأيزوكورية (ثابتة الحجم) في مخطط الضغط والحجم؟', 'Isobaric is horizontal (constant P, nonzero work PΔV); isochoric is vertical (constant V, zero work)', 'الأيزوبارية خط أفقي بثبات الضغط وبذل شغل، أما الأيزوكورية فخط رأسي بثبات الحجم وانعدام الشغل', [['Isobaric is vertical; isochoric is horizontal', 'الأيزوبارية رأسية والأيزوكورية أفقية'], ['Both perform identical mechanical work', 'كلاهما يبذل الشغل نفسه'], ['Isochoric keeps temperature constant', 'الأيزوكورية تثبت درجة الحرارة']], 'Horizontal P–V segment spans ΔV ≠ 0 (work = PΔV), whereas vertical segment has ΔV = 0 so W = 0 and all heat Q alters internal energy ΔU.', 'تغير الحجم في المسار الأفقي ينتج شغلاً، أما في المسار الرأسي فالحجم ثابت فلا يوجد شغل وتذهب الحرارة كلها لتغير الطاقة الداخلية.', ['Check which axis (P vs V) stays constant.', 'أي محور يبقى ثابتاً في كل عملية؟', 'Vertical line → ΔV = 0 → zero mechanical work!']],
    ['medium', 'Why does water have a surprisingly high specific heat capacity (4186 J/kg·K) compared to metals like copper (385 J/kg·K)?', 'لماذا تمتلك المياه سعة حرارية نوعية مرتفعة جداً (4186 جول/كجم·كلفن) مقارنة بالمعادن كالنحاس؟', 'Extensive hydrogen bonding absorbs substantial thermal energy to stretch/break bonds before molecular speed rises', 'لأن الروابط الهيدروجينية القوية تمتص قدراً كبيراً من الطاقة لتفكيكها واهتزازها قبل ارتفاع سرعة الحركة الانتقالية', [['Water molecules are much heavier than copper atoms', 'جزيئات الماء أثقل'], ['Water conducts heat faster than copper', 'الماء أسرع توصيلاً'], ['Water has zero internal degrees of freedom', 'تفتقر لدرجات الحرية']], 'Polar water molecules store energy across hydrogen bonds, rotation, and vibration, requiring ~11× more heat per kg per Kelvin than copper.', 'توزع جزيئات الماء الطاقة في كسر وتمديد الروابط الهيدروجينية والحركات الدورانية مما يبطئ ارتفاع الحرارة.', ['Connect high specific heat to intermolecular hydrogen bonding.', 'اربط ارتفاع السعة الحرارية للماء بالروابط الهيدروجينية.', 'More energy goes into bond potential/rotation before ΔT!']],
    ['hard', 'A gas engine runs around a clockwise rectangular cycle on a P–V plot spanning P between 100 and 300 kPa and V between 2 L and 5 L. How much NET work does one full cycle output?', 'يعمل محرك غازي في دورة مستطيلة مع عقارب الساعة على مخطط (P-V) بين الضغطين ١٠٠ و٣٠٠ كيلوباسكال والحجمين ٢ و٥ لترات. ما صافي الشغل الناتج في دورة كاملة؟', '600 J (enclosed rectangular area = ΔP × ΔV)', '٦٠٠ جول (المساحة المغلقة للمستطيل)', [['900 J', '٩٠٠ جول'], ['1500 J', '١٥٠٠ جول'], ['0 J because cycle returns to start', 'صفر لأنها دورة مغلقة']], 'Expansion at 300 kPa outputs +900 J while compression at 100 kPa consumes −300 J; net work equals enclosed rectangle area (300−100)(5−2) = 200 × 3 = 600 J.', 'صافي الشغل في الدورة المغلقة يساوي المساحة المحصورة داخل المستطيل: \\((300-100)(5-2) = 600\\text{ J}\\).', ['Compute enclosed area (P_high − P_low) × (V_high − V_low).', 'احسب مساحة المستطيل المغلق على مخطط الضغط والحجم.', 'kPa × L = Joules!']],
    ['hard', 'Why does a real Carnot engine NEVER achieve 100% thermal efficiency in any practical power plant?', 'لماذا لا يستطيع أي محرك حراري واقعي أو حتى محرك كارنو بلوغ كفاءة حرارية ١٠٠٪ في محطات الطاقة؟', '100% efficiency would require a cold sink at absolute zero (T_C = 0 K), which is thermodynamically unattainable', 'لأن بلوغ كفاءة ١٠٠٪ يتطلب مستودعاً بارداً عند الصفر المطلق (صفر كلفن) وهو مستحيل فيزيائياً', [['Friction inside steel pistons is impossible to reduce below 50%', 'الاحتكاك يمنعها دائماً'], ['Steam boils above 100 °C at high pressure', 'غليان الماء يتجاوز ١٠٠°م'], ['Hot boilers cannot exceed 500 K', 'الغلايات لا تتعدى ٥٠٠ كلفن']], 'Even with zero friction and reversible ideal steps, η_Carnot = 1 − T_C/T_H equals 1 only if T_C = 0 K (forbidden by Third Law).', 'حتى مع انعدام الاحتكاك والمثالية التامة، يتطلب قانون كارنو \\(T_C = 0\\text{ K}\\) لبلوغ ١٠٠٪، وهو غير ممكن عملياً.', ['Check η = 1 − T_C / T_H.', 'تأمل شرط انعدام الكسر \\(T_C / T_H\\) في كفاءة كارنو.', 'Ambient exhaust T_C ≈ 300 K keeps η < 1.']],
    ['hard', 'Why does deep ocean pressure at 100 m depend identically on vertical depth yet remain unaffected by the horizontal width of the ocean?', 'لماذا يعتمد الضغط في المحيط على عمق ١٠٠ متر على العمق الرأسي وحده دون أن يتأثر باتساع عرض المحيط؟', 'Horizontal fluid elements balance sideways across neighboring columns, so each vertical unit area supports only the water column directly above it', 'لأن القوى الأفقية تتوازن بين الأعمدة المتجاورة فلا تحمل وحدة المساحة في القاع إلا وزن عمود الماء الواقع فوقها مباشرة', [['Ocean currents cancel horizontal mass', 'التيارات تلغي الكتلة الجانبية'], ['Earth’s rotation removes lateral water weight', 'دوران الأرض يلغي الوزن الجانبي'], ['Water viscosity freezes horizontal layers', 'اللزوجة تجمد الطبقات']], 'Pressure is weight per unit area (mg/A = ρ A h g / A = ρgh); widening area A multiplies both mass and area equally, leaving ratio ρgh unchanged.', 'مضاعفة مساحة القاعدة تضاعف الوزن فوقها والمساحة نفسها فيُختصر العاملان وتبقى النسبة ثابتة عند \\(\\rho gh\\).', ['Compute Weight / Area = (ρ A h g) / A.', 'اقسم وزن العمود على مساحته لتلاحظ اختصار المساحة.', 'Area A cancels completely!']],
    ['hard', 'If you triple the Kelvin temperature of an ideal gas while simultaneously compressing its volume to one-third, by what factor does gas pressure increase?', 'إذا تضاعفت درجة الحرارة المطلقة بالكلفن لغاز مثالي ٣ مرات مع تقليص حجمه في الوقت نفسه إلى الثلث، فبكم مرة يتضاعف ضغطه؟', 'Nine times (9×)', 'تسع مرات (9×)', [['Three times (3×)', 'ثلاث مرات'], ['Six times (6×)', 'ست مرات'], ['Unchanged (1×)', 'يبقى ثابتاً']], 'From P = n R T / V, tripling numerator T and dividing denominator V by 3 multiplies pressure by 3 / (1/3) = 9.', 'من معادلة الغاز المثالي، تكبير البسط ٣ مرات وتصغير المقام للثلث يضاعف الضغط ٣ ÷ (١/٣) = ٩ مرات.', ['Solve P = n R T / V with T → 3T and V → V/3.', 'عوض بتغيري الحرارة والحجم في معادلة الغاز المثالي.', '3 ÷ (1/3) = 9.']],
    ['hard', 'Why does wind blowing briskly across the flat roof of a house during a hurricane create an UPWARD lift force that can tear the roof off?', 'لماذا تسبب الرياح العاتية المارة سريعاً فوق سقف منزل مسطح قوة رفع للأعلى قد تقتلع السقف؟', 'Fast air above lowers exterior roof pressure below still atmospheric air pressure trapped inside the attic (Bernoulli)', 'لأن الهواء السريع فوق السقف يخفض الضغط الخارجي مقارنة بالضغط الجوي الساكن المحصور داخل المنزل حسب برنولي', [['Wind pushes directly upward from inside walls', 'تدفع الرياح من الداخل للأعلى'], ['Air density rises above the roof', 'ترتفع كثافة الهواء فوق السقف'], ['Gravity decreases beneath storm clouds', 'تقل الجاذبية تحت العاصفة']], 'Fast exterior flow reduces roof-top pressure P_top < P_inside; net pressure difference (P_inside − P_top) × Area pushes strongly upward!', 'سرعة الهواء فوق السطح تخفض ضغطه، فيصبح الضغط الجوي الساكن أسفل السقف في الداخل أعلى ويدفع السقف للأعلى بقوة هائلة.', ['Apply Bernoulli comparing indoor still air (v=0) vs outdoor gale (high v).', 'قارن ضغط الهواء الساكن في الداخل بضغط الهواء المندفع فوق السقف.', 'Lower pressure on top → upward net pressure!']],
    ['hard', 'A solid brass ring with a circular hole drilled cleanly through its center is heated uniformly in an oven from 20 °C to 300 °C. What happens to the diameter of the central hole?', 'سُخّنت حلقة نحاسية مفرغة بها ثقب دائري في مركزها بانتظام في فرن من ٢٠°م إلى ٣٠٠°م. ماذا يحدث لقطر الثقب المركزي؟', 'The hole EXPANDS proportionally at the exact same thermal expansion rate as solid brass', 'يتسع الثقب ويتمدد قطره بالمعامل نفسه لتمدد النحاس المصمت تماماً', [['The hole shrinks inward as brass swells into it', 'ينكمش الثقب للداخل'], ['The hole stays identical in diameter', 'يبقى القطر ثابتاً'], ['Only outer circumference expands while inner diameter drops', 'يتمدد الخارج وينكمش الداخل']], 'Thermal expansion magnifies every linear dimension like a photographic enlargement—every circumference and hole diameter expands by (1 + α ΔT).', 'التمدد الحراري يشبه التكبير الهندسي المتجانس للصورة؛ فكل الأبعاد الخطية والثقوب الداخلية تتسع بالنسبة نفسها.', ['Think of a photographic zoom-in of the entire ring.', 'تخيل تكبيراً هندسياً متماثلاً للحلقة بأكملها.', 'Hole expands as if filled with solid brass!']],
    ['hard', 'A mercury barometer is carried from sea level up to a high mountain observatory. How does the height of the mercury column change and why?', 'نُقل بارومتر زئبقي من مستوى سطح البحر إلى مرصد فوق قمة جبل مرتفع. كيف يتغير ارتفاع عمود الزئبق ولماذا؟', 'The mercury column DROPS because thinner overhead air exerts lower atmospheric pressure', 'ينخفض ارتفاع عمود الزئبق لأن قلة الهواء فوق القمة تخفض الضغط الجوي المؤثر على الحوض', [['The column rises due to colder mountain temperatures', 'يرتفع بسبب برودة الجبل'], ['The column stays fixed at 760 mm everywhere', 'يبقى ثابتاً عند ٧٦٠ ملم'], ['Mercury boils immediately at 2000 m', 'يغلي الزئبق فوراً']], 'Atmospheric weight pushes mercury up the evacuated tube (P_atm = ρ_Hg g h); lower air pressure on mountain tops supports a shorter mercury column.', 'الضغط الجوي هو الذي يدفع الزئبق صعوداً في الأنبوب المفرغ؛ وبانخفاضه في المرتفعات يقصر عمود الزئبق.', ['Relate mercury height h to ambient P_atm = ρ g h.', 'اربط ارتفاع العمود بالضغط الجوي المحيط.', 'Less air column above → lower P_atm → shorter Hg column.']],
    ['hard', 'Why does entropy of an isolated universe ALWAYS increase (or stay constant for ideal reversible steps) in every spontaneous natural process?', 'لماذا تزداد إنتروبيا أي نظام معزول دائماً في العمليات الطبيعية التلقائية؟', 'Energy spreads spontaneously from concentrated states into vastly more probable dispersed microstates', 'لأن الطاقة تنتشر تلقائياً من الحالات المركزة إلى حالات مجهرية مبعثرة أعلى احتمالاً إحصائياً', [['Total energy increases spontaneously over time', 'تزداد الطاقة الكلية مع الزمن'], ['Heat naturally flows from cold objects into hot flames', 'تنتقل الحرارة من البارد للساخن'], ['Molecules stop colliding at equilibrium', 'تتوقف التصادمات عند الاتزان']], 'Statistical thermodynamics connects entropy S = k_B ln Ω to multiplicity Ω; spontaneous heat/gas mixing moves toward vastly greater microstate multiplicity.', 'الإنتروبيا تقيس تعدد الحالات المجهرية الممكنة؛ فانتشار الحرارة واختلاط الغازات يتجه دوماً نحو التوزيع الأكثر احتمالاً والأكبر إنتروبيا.', ['Connect entropy ΔS ≥ 0 to statistical probability & energy dispersal.', 'اربط زيادة الإنتروبيا بتشتت الطاقة وزيادة عدد الحالات المجهرية.', 'Concentrated order disperses toward equilibrium.']],
    ['hard', 'If two separate blocks—1 kg of Aluminum (c = 900 J/kg·K) and 1 kg of Iron (c = 450 J/kg·K)—absorb the exact same 9,000 J of heat, which warms up by more degrees?', 'كتلتان متساويتان (١ كجم ألمنيوم حرارته النوعية ٩٠٠، و١ كجم حديد حرارته النوعية ٤٥٠) امتصتا كمية الحرارة نفسها ٩٠٠٠ جول. أيهما ترتفع درجة حرارته بمقدار أكبر؟', 'Iron warms up by TWICE as many degrees (ΔT = 20 K vs Aluminum’s 10 K)', 'ترتفع حرارة الحديد بمقدار ضعف ارتفاع حرارة الألمنيوم (٢٠ كلفن مقابل ١٠ كلفن)', [['Aluminum warms up twice as much', 'الألمنيوم يرتفع الضعف'], ['Both warm by the exact same ΔT', 'يرتفعان المقدار نفسه'], ['Aluminum warms four times as much', 'الألمنيوم ٤ أضعاف']], 'From ΔT = Q / (m c), smaller specific heat c produces larger temperature swing for identical heat input.', 'من العلاقة \\(\\Delta T = Q/(mc)\\)، كلما صغرت الحرارة النوعية قفزت درجة الحرارة بمقدار أكبر لنفس كمية الحرارة.', ['Check ΔT = Q / (m c) when c_Fe = ½ c_Al.', 'قارن \\(\\Delta T\\) عند انخفاض الحرارة النوعية للنصف.', 'Half c → double ΔT!']],
    ['hard', 'When an ideal gas is compressed ISOTHERMALLY at constant temperature T, what are the signs of work W_by_gas and heat Q?', 'عند ضغط غاز مثالي أيزوثيرمياً مع ثبات درجة حرارته تماماً، ما إشارة كل من الشغل المبذول بواسطة الغاز والحرارة؟', 'Work done BY gas is negative (compression), so heat Q must be negative (heat leaves the gas to maintain constant T)', 'الشغل المبذول بواسطة الغاز سالب (انضغاط)، ولذا تخرج حرارة سالبة من الغاز للحفاظ على ثبات الحرارة', [['Both work and heat are positive', 'كلاهما موجب'], ['Work is negative while heat is positive', 'الشغل سالب والحرارة موجبة'], ['Both work and heat equal zero', 'كلاهما صفر']], 'Constant temperature on an ideal gas locks ΔU = 0; First Law gives Q = W_by_gas < 0, meaning compression work added by the piston must escape as waste heat.', 'ثبات الحرارة للغاز المثالي يعني \\(\\Delta U = 0\\)؛ فالشغل السالب للانضغاط يفرض خروج حرارة مساوية له للخارج حتى لا يسخن الغاز.', ['Set ΔU = 0 in ΔU = Q − W with compression W < 0.', 'اجعل تغير الطاقة الداخلية صفراً في القانون الأول مع شغل انضغاط سالب.', 'Compressing a gas warms it unless heat escapes!']],
    ['hard', 'Why does a sharp knife slice effortlessly compared to a dull knife pushed with the exact same hand force?', 'لماذا تقطع السكين الحادة بسهولة فائقة مقارنة بسكين غير حادة عند الدفع بقوة اليد نفسها؟', 'The microscopic razor edge concentrates force onto a tiny contact area, creating immense local pressure P = F/A', 'لأن الحافة الدقيقة تركز القوة على مساحة تلامس متناهية الصغر فتولّد ضغطاً هائلاً يكفي لاختراق المادة', [['Sharp steel lowers surface friction coefficient to zero', 'يلغي الاحتكاك للصفر'], ['Sharp edges multiply hand force by leverage', 'يضاعف قوة اليد'], ['Dull blades carry less kinetic mass', 'النصل غير الحاد أخف']], 'Pressure equals Force divided by contact Area; shrinking contact width a thousandfold boosts cutting pressure thousandfold.', 'الضغط يساوي القوة مقسومة على مساحة التلامس؛ فتصغير المساحة يضاعف الضغط آلاف المرات بنفس القوة.', ['Relate cutting threshold to P = F / A.', 'اربط الاختراق بالضغط الناتج عن قسمة القوة على المساحة.', 'Tiny A → huge pressure P!']],
    ['hard', 'During an adiabatic FREE expansion of an ideal gas into an evacuated vacuum chamber (rigid insulated walls, no piston pushed), how does temperature change?', 'في تمدد حر أديباتي لغاز مثالي داخل حجرة مفرغة ذات جدران صلبة معزولة دون تحريك مكبس، كيف تتغير درجة حرارته؟', 'Temperature stays completely UNCHANGED (Q = 0 and W = 0 → ΔU = 0)', 'تبقى درجة الحرارة ثابتة تماماً لأن الحرارة المنقولة صفر والشغل المبذول صفر', [['Temperature drops sharply as gas cools', 'تنخفض الحرارة بشدة'], ['Temperature rises from wall collisions', 'ترتفع الحرارة'], ['Pressure doubles during expansion into vacuum', 'يتضاعف الضغط']], 'Expanding into empty vacuum moves no boundary (W = 0) across insulated walls (Q = 0), leaving ΔU = 0 and temperature invariant for an ideal gas.', 'التمدد في الفراغ لا يدفع مكبساً فالشغل صفر، والعزل يمنع تبادل الحرارة فالحرارة صفر، ومن ثم تثبت الطاقة الداخلية ودرجة الحرارة للغاز المثالي.', ['Check W when expanding against zero vacuum pressure (P_ext = 0).', 'ما قيمة الشغل عندما يتمدد الغاز في فراغ ضغطه الخارجي صفر؟', 'Q = 0, W = 0 → ΔU = 0 → ΔT = 0!']],
    ['hard', 'Why does atmospheric pressure decrease exponentially with altitude rather than linearly like liquid water pressure in an ocean?', 'لماذا يتناقص الضغط الجوي أسياً مع الارتفاع في الغلاف الجوي بدلاً من التناقص الخطي كما في المحيط المائي؟', 'Air is compressible so lower layers squeeze denser under upper air weight, whereas water is nearly incompressible', 'لأن الهواء غاز قابل للانضغاط فتزداد كثافته قرب السطح تحت ثقل الطبقات العليا، بخلاف الماء شبه غير القابل للانضغاط', [['Gravity weakens exponentially above 10 km', 'الجاذبية تضعف أسياً'], ['Upper atmosphere consists purely of heavy CO₂', 'الطبقات العليا أثقل'], ['Solar heating evaporates all lower air', 'الحرارة تبخر الهواء']], 'Constant water density ρ yields linear P = P₀ + ρgh, whereas ideal gas compression ρ ∝ P makes dP/dh ∝ −P, producing exponential decay.', 'ثبات كثافة الماء يجعل العلاقة مع العمق خطية، أما انضغاطية الهواء فتجعل الكثافة متناسبة مع الضغط مما ينتج تناقصاً أسياً.', ['Compare constant ρ in liquids vs compressible ρ ∝ P in gases.', 'قارن ثبات كثافة السوائل بانضغاطية الغازات.', 'Compressible atmosphere thins out exponentially!']],
  ];
  pushConcepts(out, concepts, ['Fluid Mechanics', 'ميكانيكا الموائع', 'Thermodynamics', 'الديناميكا الحرارية'], 'E7');
  return finalizeChapter('est2phys-thermal-fluids', out);
}

// ── Ch 8: Quantum, Relativity & Nuclear Physics ───────────────────────────────
function buildEst2Ch8() {
  const out = [];
  const push = (spec, sub) => out.push({ sub, spec });
  const labs = [
    ['a vacuum photoelectric tube', 'خلية كهروضوئية مفرغة', 'under monochromatic UV/visible illumination', 'تحت إضاءة أحادية اللون'],
    ['a hydrogen discharge spectrometer', 'مطياف انبعاث الهيدروجين', 'during Balmer-Lyman calibration', 'أثناء معايرة خطوط الطيف'],
    ['a Geiger-Müller radiation bench', 'منصة عداد جايجر للإشعاع', 'monitoring radioisotope decay', 'لرصد التحلل الإشعاعي'],
    ['a relativistic muon telemetry station', 'محطة رصد الميونات النسبية', 'calibrating onboard atomic clocks', 'لمعايرة الساعات الذرية'],
    ['an electron diffraction tube', 'أنبوب حيود الإلكترونات', 'across a regulated anode potential', 'تحت جهد تسريع مضبوط'],
    ['a nuclear binding mass spectrometer', 'مطياف الكتلة النووي', 'measuring fusion mass defects', 'لقياس نقص الكتلة النووي'],
    ['a calibrated laser photon counter', 'عداد فوتونات ليزري معاير', 'at fixed beam output power', 'عند قدرة شعاع ثابتة'],
    ['a nuclear reactor fission target', 'هدف انشطار نووي معاير', 'under thermal neutron capture', 'تحت قصف نيوتروني حراري'],
  ];

  // 1. Easy: Photon energy E = 1240 / lambda_nm (eV)
  const photSpecs = [
    [620, 2.0],
    [496, 2.5],
    [400, 3.1],
    [310, 4.0],
    [248, 5.0],
    [200, 6.2],
    [155, 8.0],
    [124, 10.0],
  ];
  for (let k = 0; k < 8; k++) {
    const [lam, eV] = photSpecs[k];
    const [lE, lA, cE, cA] = labs[k];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Photon Wavelength Energy Table (${k})`, `جدول طاقة الفوتون والطول الموجي (${k})`, ['Wavelength (nm)', 'hc (eV·nm)', 'Energy (eV)'], ['الطول الموجي', 'الثابت', 'طاقة الفوتون'], [[String(lam), '1240', '?']], [[String(lam), '1240', '؟']])
      : fKind === 'graph'
        ? H.figPlot(`Photon Energy Curve E(λ) = 1240/λ`, `منحنى طاقة الفوتون مع الطول الموجي`, [100, 700], [0, 12], ['1240/x'], [[lam, eV]])
        : {};
    const midEn = k % 2 === 0
      ? `a monochromatic light beam has wavelength \\(\\lambda = ${lam}\\text{ nm}\\) (use \\(hc = 1240\\text{ eV}\\cdot\\text{nm}\\))`
      : `photons emitted at wavelength \\(${lam}\\text{ nm}\\) arrive at the detector (\\(hc = 1240\\text{ eV}\\cdot\\text{nm}\\))`;
    const midAr = k % 2 === 0
      ? `حزمة ضوئية أحادية اللون طولها الموجي \\(\\lambda = ${lam}\\text{ nm}\\) (اعتبر \\(hc = 1240\\text{ eV}\\cdot\\text{nm}\\))`
      : `تصل فوتونات طولها الموجي \\(${lam}\\text{ nm}\\) إلى الكاشف (\\(hc = 1240\\text{ eV}\\cdot\\text{nm}\\))`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the energy of a single photon', '\\(\\text{eV}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('طاقة الفوتون الواحد بوحدة', '\\(\\text{eV}\\)')}`,
      val: eV,
      alts: makeUniqueAlts(eV, [roundNice(lam / 100, 2), roundNice(eV * 2, 2), roundNice(eV + 1.5, 2), Math.max(0.5, roundNice(eV - 1.0, 2))]),
      solEn: `Apply Planck-Einstein relation \\(E = \\frac{hc}{\\lambda} = \\frac{1240}{${lam}} = ${eV}\\text{ eV}\\).`,
      solAr: `بتطبيق علاقة بلانك \\(E = \\frac{hc}{\\lambda} = \\frac{1240}{${lam}} = ${eV}\\text{ eV}\\).`,
      hintsEn: ['Apply E = h c / λ.', 'Since hc = 1240 eV·nm and λ is in nm, divide directly.', 'Shorter wavelengths yield higher photon energy.'],
      hintsAr: ['استخدم العلاقة \\(E = hc / \\lambda\\).', 'اقسم ١٢٤٠ على الطول الموجي بالنانومتر مباشرة.', 'الأطوال الموجية الأقصر تعطي فوتونات أعلى طاقة.'],
      sympy_cert: makeExactCert(`1240 / (${lam})`, eV),
      ...fig,
    }, 'mod-phot');
  }

  // 2. Easy: Photoelectric max kinetic energy KE_max = E_phot - phi
  const peSpecs = [
    [310, 2.28, 1.72],  // 4.00 - 2.28 = 1.72 eV
    [248, 2.30, 2.70],  // 5.00 - 2.30 = 2.70 eV
    [400, 2.10, 1.00],  // 3.10 - 2.10 = 1.00 eV
    [200, 4.50, 1.70],  // 6.20 - 4.50 = 1.70 eV
    [155, 4.70, 3.30],  // 8.00 - 4.70 = 3.30 eV
    [124, 5.10, 4.90],  // 10.0 - 5.10 = 4.90 eV
    [496, 1.80, 0.70],  // 2.50 - 1.80 = 0.70 eV
    [248, 4.10, 0.90],  // 5.00 - 4.10 = 0.90 eV
  ];
  for (let k = 0; k < 8; k++) {
    const [lam, phi, keMax] = peSpecs[k];
    const [lE, lA, cE, cA] = labs[(k + 1) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Photoelectric Cathode Emission Table (${k})`, `جدول الانبعاث الكهروضوئي (${k})`, ['Wavelength (nm)', 'Work Func (eV)', 'hc (eV·nm)'], ['الطول الموجي', 'دالة الشغل', 'الثابت'], [[String(lam), String(phi), '1240']], [[String(lam), String(phi), '1240']])
      : fKind === 'bars'
        ? H.figBars(`Photoelectric Energy Balance #${k}`, `توازن طاقة الفوتون ودالة الشغل ${k}`, ['Photon E (eV)', 'Work Func (eV)'], ['طاقة الفوتون', 'دالة الشغل'], [roundNice(1240 / lam, 2), phi])
        : {};
    const midEn = k % 2 === 0
      ? `ultraviolet/visible photons of wavelength \\(${lam}\\text{ nm}\\) strike a cathode metal whose work function is \\(\\phi = ${phi}\\text{ eV}\\) (\\(hc = 1240\\text{ eV}\\cdot\\text{nm}\\))`
      : `illuminated by \\(${lam}\\text{ nm}\\) radiation (\\(hc = 1240\\text{ eV}\\cdot\\text{nm}\\)), a photocathode of work function \\(${phi}\\text{ eV}\\) ejects electrons`;
    const midAr = k % 2 === 0
      ? `تسقط فوتونات طولها الموجي \\(${lam}\\text{ nm}\\) على مهبط فلزي دالة شغله \\(\\phi = ${phi}\\text{ eV}\\) (\\(hc = 1240\\text{ eV}\\cdot\\text{nm}\\))`
      : `يحرر ضوء طوله الموجي \\(${lam}\\text{ nm}\\) إلكترونات من فلز دالة شغله \\(${phi}\\text{ eV}\\) (\\(hc = 1240\\text{ eV}\\cdot\\text{nm}\\))`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the maximum kinetic energy of emitted photoelectrons', '\\(\\text{eV}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الطاقة الحركية العظمى للإلكترونات المتحررة', '\\(\\text{eV}\\)')}`,
      val: keMax,
      alts: makeUniqueAlts(keMax, [roundNice(1240 / lam, 2), roundNice(1240 / lam + phi, 2), roundNice(keMax + 1.2, 2), Math.max(0.2, roundNice(keMax - 0.5, 2))]),
      solEn: `Photon energy is \\(E = 1240 / ${lam} = ${roundNice(1240 / lam, 2)}\\text{ eV}\\); Einstein’s equation yields \\(K_{\\max} = ${roundNice(1240 / lam, 2)} - ${phi} = ${keMax}\\text{ eV}\\).`,
      solAr: `طاقة الفوتون \\(${roundNice(1240 / lam, 2)}\\text{ eV}\\)، وبحسب معادلة أينشتاين الكهروضوئية \\(K_{\\max} = ${roundNice(1240 / lam, 2)} - ${phi} = ${keMax}\\text{ eV}\\).`,
      hintsEn: ['Calculate incident photon energy E = 1240 / λ first.', 'Subtract cathode work function φ using K_max = E − φ.', 'Verify E > φ so emission occurs.'],
      hintsAr: ['احسب طاقة الفوتون الساقط \\(1240 / \\lambda\\) أولاً.', 'اطرح دالة الشغل من طاقة الفوتون.', 'تأكد أن طاقة الفوتون أكبر من دالة الشغل.'],
      sympy_cert: makeExactCert(`sp.Rational(1240, ${lam}) - sp.Rational(${Math.round(phi * 100)},100)`, keMax),
      ...fig,
    }, 'mod-pe');
  }

  // 3. Easy: Radioactive half-life decay remaining activity A = A0 / 2^n
  for (let k = 0; k < 8; k++) {
    const thalf = 4 + k * 2;
    const nHalf = 2 + (k % 3); // 2, 3, or 4 half-lives
    const tTotal = thalf * nHalf;
    const A0 = (160 + k * 40) * Math.pow(2, nHalf - 2);
    const Arem = roundNice(A0 / Math.pow(2, nHalf));
    const [lE, lA, cE, cA] = labs[(k + 2) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Radioisotope Decay Activity Table (${k})`, `جدول التحلل الإشعاعي (${k})`, ['Init Activity (Bq)', 'Half-Life (h)', 'Elapsed (h)'], ['النشاط الابتدائي', 'عمر النصف', 'الزمن المنقضي'], [[String(A0), String(thalf), String(tTotal)]], [[String(A0), String(thalf), String(tTotal)]])
      : fKind === 'bars'
        ? H.figBars(`Half-Life Interval Count #${k}`, `فترات عمر النصف ${k}`, ['Half-Life (h)', 'Total Time (h)'], ['عمر النصف', 'الزمن الكلي'], [thalf, tTotal])
        : {};
    const midEn = k % 2 === 0
      ? `a medical isotope with half-life \\(${thalf}\\text{ hours}\\) initially registers \\(${A0}\\text{ Bq}\\) and decays undisturbed for \\(${tTotal}\\text{ hours}\\)`
      : `starting at \\(${A0}\\text{ Bq}\\) activity, a sample whose half-life equals \\(${thalf}\\text{ hours}\\) sits shielded for \\(${tTotal}\\text{ hours}\\)`;
    const midAr = k % 2 === 0
      ? `عينة نظير مشع عمر النصف لها \\(${thalf}\\) ساعة، نشاطها الابتدائي \\(${A0}\\text{ Bq}\\) وتتحلل لمدة \\(${tTotal}\\) ساعة`
      : `بدأت عينة مشعة عمر نصفها \\(${thalf}\\) ساعة بنشاط \\(${A0}\\text{ Bq}\\) وتُركت لتتحلل مدة \\(${tTotal}\\) ساعة`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the remaining decay activity', '\\(\\text{Bq}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('النشاط الإشعاعي المتبقي', '\\(\\text{Bq}\\)')}`,
      val: Arem,
      alts: makeUniqueAlts(Arem, [roundNice(A0 / nHalf, 1), roundNice(Arem * 2, 1), Arem + 30, Math.max(10, Arem - 20)]),
      solEn: `Elapsed time spans \\(n = \\frac{${tTotal}}{${thalf}} = ${nHalf}\\) half-lives, leaving \\(A = \\frac{${A0}}{2^{${nHalf}}} = ${Arem}\\text{ Bq}\\).`,
      solAr: `عدد فترات عمر النصف يساوي \\(${nHalf}\\)؛ فيتبقى من النشاط \\(\\frac{${A0}}{2^{${nHalf}}} = ${Arem}\\text{ Bq}\\).`,
      hintsEn: ['Divide total elapsed time by half-life to count half-life steps n.', 'Multiply initial activity by (1/2)^n.', 'Do NOT divide linearly by n.'],
      hintsAr: ['احسب عدد فترات عمر النصف بقسمة الزمن الكلي على عمر النصف.', 'اضرب النشاط الابتدائي في \\((1/2)^n\\).', 'لا تقسم على n قسمة خطية بل على \\(2^n\\).'],
      sympy_cert: makeExactCert(`(${A0}) / (2**(${tTotal} / ${thalf}))`, Arem),
      ...fig,
    }, 'mod-half');
  }

  // 4. Easy: Bohr hydrogen transition photon energy dE = E_high - E_low (exact decimals from -13.6/n^2)
  const bohrLevels = { 1: -13.6, 2: -3.4, 3: -1.51, 4: -0.85, 5: -0.544 };
  const bohrTrans = [
    [2, 1, 10.2],
    [3, 1, 12.09],
    [4, 1, 12.75],
    [3, 2, 1.89],
    [4, 2, 2.55],
    [5, 2, 2.856],
    [4, 3, 0.66],
    [5, 3, 0.966],
  ];
  for (let k = 0; k < 8; k++) {
    const [nh, nl, dE] = bohrTrans[k];
    const Eh = bohrLevels[nh];
    const El = bohrLevels[nl];
    const [lE, lA, cE, cA] = labs[(k + 3) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'numberline' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Bohr Hydrogen Energy States (${k})`, `جدول مستويات طاقة الهيدروجين (${k})`, ['Upper Level', 'Lower Level', 'E_high (eV)', 'E_low (eV)'], ['المستوى الأعلى', 'الأدنى', 'طاقة الأعلى', 'طاقة الأدنى'], [[`n=${nh}`, `n=${nl}`, String(Eh), String(El)]], [[`n=${nh}`, `n=${nl}`, String(Eh), String(El)]])
      : fKind === 'numberline'
        ? H.figNumberline(`Hydrogen Bound Levels #${k}`, `خط مستويات طاقة الهيدروجين ${k}`, -14, 0, 2, [{ x: El, label: `n=${nl}` }, { x: Eh, label: `n=${nh}` }], [{ x: El, label: `n=${nl}` }, { x: Eh, label: `n=${nh}` }])
        : {};
    const midEn = k % 2 === 0
      ? `an electron in atomic hydrogen drops from level \\(n = ${nh}\\) (\\(E_${nh} = ${Eh}\\text{ eV}\\)) down to level \\(n = ${nl}\\) (\\(E_${nl} = ${El}\\text{ eV}\\))`
      : `transitioning between Bohr states \\(E_${nh} = ${Eh}\\text{ eV}\\) and \\(E_${nl} = ${El}\\text{ eV}\\), a hydrogen electron emits one photon`;
    const midAr = k % 2 === 0
      ? `يهبط إلكترون ذرة الهيدروجين من المستوى \\(n = ${nh}\\) (طاقته \\(${Eh}\\text{ eV}\\)) إلى المستوى \\(n = ${nl}\\) (طاقته \\(${El}\\text{ eV}\\))`
      : `ينتقل إلكترون الهيدروجين بين مستويي الطاقة \\(E_${nh} = ${Eh}\\text{ eV}\\) و\\(E_${nl} = ${El}\\text{ eV}\\) باعثاً فوتوناً واحداً`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the emitted photon energy', '\\(\\text{eV}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('طاقة الفوتون المنبعث بوحدة', '\\(\\text{eV}\\)')}`,
      val: dE,
      alts: makeUniqueAlts(dE, [roundNice(Math.abs(Eh + El), 2), roundNice(Math.abs(Eh), 2), roundNice(dE + 1.5, 3), Math.max(0.2, roundNice(dE - 0.4, 3))]),
      solEn: `Photon energy equals the level gap: \\(\\Delta E = (${Eh}) - (${El}) = ${dE}\\text{ eV}\\).`,
      solAr: `طاقة الفوتون تساوي الفرق بين طاقتي المستويين: \\((${Eh}) - (${El}) = ${dE}\\text{ eV}\\).`,
      hintsEn: ['Apply ΔE = E_upper − E_lower.', 'Watch both negative signs carefully.', 'Express difference as a positive emitted photon energy in eV.'],
      hintsAr: ['احسب فرق الطاقة بين المستويين \\(E_{upper} - E_{lower}\\).', 'انتبه للإشارات السالبة عند الطرح.', 'طاقة الفوتون المنبعث موجبة دائماً.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(Eh * 1000)},1000) - sp.Rational(${Math.round(El * 1000)},1000)`, dE),
      ...fig,
    }, 'mod-bohr');
  }

  // 5. Easy: Alpha / beta nuclear decay mass number or atomic number balance
  const nucSpecs = [
    ['U', 238, 92, 'alpha', 'mass number A', 'العدد الكتلي A', 234],
    ['Ra', 226, 88, 'alpha', 'atomic number Z', 'العدد الذري Z', 86],
    ['Th', 234, 90, 'beta', 'atomic number Z', 'العدد الذري Z', 91],
    ['Po', 210, 84, 'alpha', 'mass number A', 'العدد الكتلي A', 206],
    ['C', 14, 6, 'beta', 'atomic number Z', 'العدد الذري Z', 7],
    ['Rn', 222, 86, 'alpha', 'atomic number Z', 'العدد الذري Z', 84],
    ['Co', 60, 27, 'beta', 'atomic number Z', 'العدد الذري Z', 28],
    ['Pu', 240, 94, 'alpha', 'mass number A', 'العدد الكتلي A', 236],
  ];
  for (let k = 0; k < 8; k++) {
    const [sym, A, Z, mode, askEn, askAr, ansVal] = nucSpecs[k];
    const [lE, lA, cE, cA] = labs[(k + 4) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Nuclear Decay Balance Log (${k})`, `جدول التحلل النووي (${k})`, ['Parent Isotope', 'Parent A', 'Parent Z', 'Decay Mode'], ['النظير الأم', 'الكتلي', 'الذري', 'نوع التحلل'], [[sym, String(A), String(Z), mode]], [[sym, String(A), String(Z), mode === 'alpha' ? 'ألفا' : 'بيتا السالبة']])
      : fKind === 'bars'
        ? H.figBars(`Parent Nucleus Numbers #${k}`, `عددا النواة الأم ${k}`, ['Mass A', 'Atomic Z'], ['الكتلي', 'الذري'], [A, Z])
        : {};
    const isAlpha = mode === 'alpha';
    const isA = askEn.includes('mass');
    const midEn = isAlpha
      ? `a parent nucleus \\(^{${A}}_{${Z}}\\text{${sym}}\\) emits an alpha particle (\\(^4_2\\text{He}\\))`
      : `a radioactive nucleus \\(^{${A}}_{${Z}}\\text{${sym}}\\) undergoes negative beta (\\(\\beta^-\\), \\(^0_{-1}e\\)) decay`;
    const midAr = isAlpha
      ? `تطلق نواة أم \\(^{${A}}_{${Z}}\\text{${sym}}\\) جسيم ألفا (\\(^4_2\\text{He}\\))`
      : `تتحلل نواة \\(^{${A}}_{${Z}}\\text{${sym}}\\) بانبعاث جسيم بيتا السالب (\\(^0_{-1}e\\))`;
    push({
      difficulty: 'easy',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k](`the daughter nucleus ${askEn}`, 'nucleons/protons')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k](`${askAr} للنواة الابنة الناتجة`, 'عدداً صحيحاً')}`,
      val: ansVal,
      alts: makeUniqueAlts(ansVal, [ansVal + 2, Math.max(1, ansVal - 2), isAlpha ? (isA ? A : Z - 1) : Z - 1, ansVal + 4]),
      solEn: isAlpha
        ? `Alpha emission removes \\(4\\) nucleons and \\(2\\) protons, giving daughter ${isA ? `A = ${A} - 4 = ${ansVal}` : `Z = ${Z} - 2 = ${ansVal}`}.`
        : `Negative beta converts a neutron into a proton plus emitted electron (\\(^0_{-1}e\\)), raising atomic number by \\(+1\\): \\(Z = ${Z} + 1 = ${ansVal}\\).`,
      solAr: isAlpha
        ? `ينقص جسيم ألفا العدد الكتلي ٤ والذري ٢؛ فينتج \\(${ansVal}\\).`
        : `تحلل بيتا السالب يرفع العدد الذري بمقدار ١ لأن نيوتروناً يتحول إلى بروتون؛ فينتج \\(${ansVal}\\).`,
      hintsEn: ['Conserve both total nucleon number A and net electric charge Z.', isAlpha ? 'Alpha particle carries A = 4, Z = 2.' : 'Beta-minus electron carries A = 0, Z = −1.', 'Balance left-hand parent against right-hand daughter + particle.'],
      hintsAr: ['احفظ مجموع العدد الكتلي ومجموع العدد الذري في طرفي المعادلة.', isAlpha ? 'جسيم ألفا عدده الكتلي ٤ والذري ٢.' : 'إلكترون بيتا عدده الكتلي صفر والذري −١.', 'اطرح خصائص الجسيم المنبعث من النواة الأم.'],
      sympy_cert: makeExactCert(isAlpha ? (isA ? `(${A}) - 4` : `(${Z}) - 2`) : `(${Z}) + 1`, ansVal),
      ...fig,
    }, 'mod-nucbal');
  }

  // 6. Medium: Photoelectric threshold wavelength lam0 = 1240 / phi (nm)
  const threshSpecs = [
    [2.0, 620],
    [2.5, 496],
    [3.1, 400],
    [4.0, 310],
    [5.0, 248],
    [1.6, 775],
    [3.2, 387.5],
    [6.2, 200],
  ];
  for (let k = 0; k < 8; k++) {
    const [phi, lam0] = threshSpecs[k];
    const [lE, lA, cE, cA] = labs[(k + 5) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Metal Threshold Work Function Log (${k})`, `جدول طول موجة العتبة (${k})`, ['Work Function (eV)', 'hc (eV·nm)', 'Cutoff (nm)'], ['دالة الشغل', 'الثابت', 'طول العتبة'], [[String(phi), '1240', '?']], [[String(phi), '1240', '؟']])
      : fKind === 'graph'
        ? H.figPlot(`Photoelectric Cutoff Wavelength (hc=1240)`, `منحنى طول موجة العتبة مع دالة الشغل`, [1.5, 6.5], [150, 820], ['1240/x'], [[phi, lam0]])
        : {};
    const midEn = k % 2 === 0
      ? `a clean alkali/metal cathode has photoelectric work function \\(\\phi = ${phi}\\text{ eV}\\) (\\(hc = 1240\\text{ eV}\\cdot\\text{nm}\\))`
      : `requiring at least \\(${phi}\\text{ eV}\\) to liberate surface electrons (\\(hc = 1240\\text{ eV}\\cdot\\text{nm}\\)), a sensor target sits inside an evacuated tube`;
    const midAr = k % 2 === 0
      ? `مهبط فلزي نقي دالة شغله الكهروضوئية \\(\\phi = ${phi}\\text{ eV}\\) (اعتبر \\(hc = 1240\\text{ eV}\\cdot\\text{nm}\\))`
      : `يتطلب تحرير الإلكترونات من سطح مهبط حساس طاقة لا تقل عن \\(${phi}\\text{ eV}\\) (\\(hc = 1240\\text{ eV}\\cdot\\text{nm}\\))`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('its longest threshold wavelength \\(\\lambda_0\\) capable of photoemission', '\\(\\text{nm}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('أطول طول موجي للعتبة يحرر الإلكترونات \\(\\lambda_0\\)', '\\(\\text{nm}\\)')}`,
      val: lam0,
      alts: makeUniqueAlts(lam0, [roundNice(1240 * phi, 1), roundNice(lam0 * 0.5, 1), roundNice(lam0 + 60, 1), Math.max(50, roundNice(lam0 - 50, 1))]),
      solEn: `Threshold emission sets \\(K_{\\max} = 0\\), giving \\(\\lambda_0 = \\frac{hc}{\\phi} = \\frac{1240}{${phi}} = ${lam0}\\text{ nm}\\).`,
      solAr: `يحدث طول موجة العتبة عند انعدام الطاقة الحركية؛ لذا \\(\\lambda_0 = \\frac{1240}{${phi}} = ${lam0}\\text{ nm}\\).`,
      hintsEn: ['At cutoff wavelength λ_0, photon energy equals work function φ exactly.', 'Solve λ_0 = 1240 / φ.', 'Light longer than λ_0 cannot eject electrons regardless of intensity.'],
      hintsAr: ['عند طول موجة العتبة تتساوى طاقة الفوتون مع دالة الشغل.', 'اقسم ١٢٤٠ على دالة الشغل بالإلكترون فولت.', 'الأطوال الأطول من العتبة لا تحرر إلكترونات مهما زادت الشدة.'],
      sympy_cert: makeExactCert(`1240 / sp.Rational(${Math.round(phi * 10)},10)`, lam0),
      ...fig,
    }, 'mod-thresh');
  }

  // 7. Medium: Stopping potential Vs = (1240/lam - phi) in Volts
  const stopSpecs = [
    [310, 2.25, 1.75],
    [248, 2.40, 2.60],
    [200, 3.80, 2.40],
    [155, 4.50, 3.50],
    [400, 1.90, 1.20],
    [124, 5.20, 4.80],
    [496, 1.65, 0.85],
    [248, 1.85, 3.15],
  ];
  for (let k = 0; k < 8; k++) {
    const [lam, phi, Vs] = stopSpecs[k];
    const [lE, lA, cE, cA] = labs[(k + 6) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Stopping Potential Phototube Log (${k})`, `جدول جهد الإيقاف الكهروضوئي (${k})`, ['Light λ (nm)', 'Work Func φ (eV)', 'Stop V_s (V)'], ['الطول الموجي', 'دالة الشغل', 'جهد الإيقاف'], [[String(lam), String(phi), '?']], [[String(lam), String(phi), '؟']])
      : fKind === 'graph'
        ? H.figPlot(`Stopping Voltage vs Frequency (phi=${phi})`, `منحنى جهد الإيقاف مع التردد`, [0, 3], [-phi - 0.5, 8], [`4.14*x - ${phi}`], [[roundNice(phi / 4.14, 2), 0]])
        : {};
    const midEn = k % 2 === 0
      ? `illuminating a cathode (\\(\\phi = ${phi}\\text{ eV}\\)) with \\(${lam}\\text{ nm}\\) photons (\\(hc = 1240\\text{ eV}\\cdot\\text{nm}\\))`
      : `monochromatic \\(${lam}\\text{ nm}\\) light hits a metal target of work function \\(${phi}\\text{ eV}\\) (\\(hc = 1240\\text{ eV}\\cdot\\text{nm}\\))`;
    const midAr = k % 2 === 0
      ? `يسقط ضوء طوله الموجي \\(${lam}\\text{ nm}\\) على مهبط دالة شغله \\(\\phi = ${phi}\\text{ eV}\\) (\\(hc = 1240\\text{ eV}\\cdot\\text{nm}\\))`
      : `تتعرض صفيحة فلزية دالة شغلها \\(${phi}\\text{ eV}\\) لفوتونات طولها الموجي \\(${lam}\\text{ nm}\\) (\\(hc = 1240\\text{ eV}\\cdot\\text{nm}\\))`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the stopping voltage \\(V_s\\) needed to halt all photocurrent', '\\(\\text{V}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('جهد الإيقاف اللازم لقطع التيار الكهروضوئي تماماً', '\\(\\text{V}\\)')}`,
      val: Vs,
      alts: makeUniqueAlts(Vs, [roundNice(1240 / lam, 2), roundNice(1240 / lam + phi, 2), roundNice(Vs + 1.0, 2), Math.max(0.2, roundNice(Vs - 0.6, 2))]),
      solEn: `Maximum kinetic energy is \\(K_{\\max} = \\frac{1240}{${lam}} - ${phi} = ${Vs}\\text{ eV}\\); dividing by \\(1e\\) gives stopping voltage \\(V_s = ${Vs}\\text{ V}\\).`,
      solAr: `الطاقة الحركية العظمى \\(${Vs}\\text{ eV}\\)؛ ومن ثم يساوي جهد الإيقاف المقابل بوحدة الفولت \\(${Vs}\\text{ V}\\).`,
      hintsEn: ['Compute maximum electron kinetic energy in eV: K_max = 1240/λ − φ.', 'Since K_max = e V_s, the voltage in Volts equals the energy in eV numerically!', 'Verify positive stopping voltage.'],
      hintsAr: ['احسب الطاقة الحركية العظمى بالإلكترون فولت أولاً.', 'بما أن \\(K_{\\max} = e V_s\\) فإن قيمة جهد الإيقاف بالفولت تساوي الطاقة بالإلكترون فولت عددياً.', 'تأكد من طرح دالة الشغل من طاقة الفوتون.'],
      sympy_cert: makeExactCert(`sp.Rational(1240, ${lam}) - sp.Rational(${Math.round(phi * 100)},100)`, Vs),
      ...fig,
    }, 'mod-stop');
  }

  // 8. Medium: de Broglie electron wavelength scaling lambda2 = lambda1 / sqrt(V2 / V1)
  for (let k = 0; k < 8; k++) {
    const V1 = 100 + (k % 2) * 50; // 100 or 150 V
    const multV = k % 4 < 2 ? 4 : 9;
    const V2 = V1 * multV;
    const sqrtM = multV === 4 ? 2 : 3;
    const lam1 = sqrtM === 2 ? (0.12 + k * 0.02) : (0.18 + k * 0.03);
    const lam1Clean = roundNice(lam1, 3);
    const lam2 = roundNice(lam1Clean / sqrtM, 4);
    const [lE, lA, cE, cA] = labs[(k + 7) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Electron Diffraction Voltage Table (${k})`, `جدول طول موجة دي برولي (${k})`, ['Init Voltage (V)', 'Init λ1 (nm)', 'New Voltage (V)'], ['الجهد الابتدائي', 'الطول الموجي ١', 'الجهد الجديد'], [[String(V1), String(lam1Clean), String(V2)]], [[String(V1), String(lam1Clean), String(V2)]])
      : fKind === 'bars'
        ? H.figBars(`Electron Accelerating Voltages #${k}`, `جهدا تسريع الإلكترونات ${k}`, ['Init V1 (V)', 'New V2 (V)'], ['الجهد ١', 'الجهد ٢'], [V1, V2])
        : {};
    const midEn = k % 2 === 0
      ? `electrons accelerated through \\(${V1}\\text{ V}\\) display a de Broglie wavelength of \\(${lam1Clean}\\text{ nm}\\); the accelerating voltage is then raised to \\(${V2}\\text{ V}\\)`
      : `increasing anode potential from \\(${V1}\\text{ V}\\) to \\(${V2}\\text{ V}\\) modifies the de Broglie matter wavelength from its initial \\(${lam1Clean}\\text{ nm}\\) value`;
    const midAr = k % 2 === 0
      ? `تُسرَّع إلكترونات عبر فرق جهد \\(${V1}\\text{ V}\\) بطول موجي لدي برولي قدره \\(${lam1Clean}\\text{ nm}\\)، ثم يُرفع الجهد إلى \\(${V2}\\text{ V}\\)`
      : `عند رفع جهد التسريع من \\(${V1}\\text{ V}\\) إلى \\(${V2}\\text{ V}\\) يتغير الطول الموجي المادي لإلكترون كان طوله الموجي الأول \\(${lam1Clean}\\text{ nm}\\)`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the new electron de Broglie wavelength', '\\(\\text{nm}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الطول الموجي الجديد لدي برولي', '\\(\\text{nm}\\)')}`,
      val: lam2,
      alts: makeUniqueAlts(lam2, [roundNice(lam1Clean / multV, 4), roundNice(lam1Clean * sqrtM, 4), roundNice(lam2 + 0.04, 4), Math.max(0.01, roundNice(lam2 * 0.5, 4))]),
      solEn: `Since \\(\\lambda = \\frac{h}{\\sqrt{2meV}} \\propto \\frac{1}{\\sqrt{V}}\\), raising voltage \\(${multV}\\times\\) divides wavelength by \\(\\sqrt{${multV}} = ${sqrtM}\\), giving \\(\\frac{${lam1Clean}}{${sqrtM}} = ${lam2}\\text{ nm}\\).`,
      solAr: `يتناسب طول موجة دي برولي عكسياً مع الجذر التربيعي لجهد التسريع؛ وبمضاعفة الجهد \\(${multV}\\) مرات ينقسم الطول الموجي على \\(${sqrtM}\\) لينتج \\(${lam2}\\text{ nm}\\).`,
      hintsEn: ['Relate non-relativistic momentum p = sqrt(2 m e V) to λ = h / p.', 'Wavelength scales inversely with sqrt(V).', 'Divide initial wavelength by sqrt(V_2 / V_1).'],
      hintsAr: ['طول موجة دي برولي يتناسب عكسياً مع الزخم والزخم طردي مع جذر الجهد.', 'إذن الطول الموجي عكسي مع الجذر التربيعي لفرق الجهد.', 'اقسم الطول الموجي الأول على جذر نسبة الجهدين.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(lam1Clean * 1000)},1000) / sp.sqrt(sp.Rational(${V2}, ${V1}))`, lam2),
      ...fig,
    }, 'mod-debrog');
  }

  // 9. Medium: Nuclear mass-energy equivalence Q = dm * 931.5 MeV
  for (let k = 0; k < 8; k++) {
    const dm = 0.01 + k * 0.01; // 0.01 .. 0.08 u
    const Qmev = roundNice(dm * 931.5);
    const [lE, lA, cE, cA] = labs[k];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Nuclear Mass Defect Conversion (${k})`, `جدول تحويل نقص الكتلة لطاقة (${k})`, ['Mass Defect (u)', 'Conversion (MeV/u)', 'Energy (MeV)'], ['نقص الكتلة', 'معامل التحويل', 'الطاقة'], [[String(roundNice(dm, 3)), '931.5', '?']], [[String(roundNice(dm, 3)), '931.5', '؟']])
      : fKind === 'bars'
        ? H.figBars(`Mass-Energy Equivalence #${k}`, `بيانات نقص الكتلة النووي ${k}`, ['100*dm (u)', '931.5 MeV/u'], ['١٠٠×نقص الكتلة', 'المعامل'], [Math.round(dm * 100), 931.5])
        : {};
    const dmStr = String(roundNice(dm, 3));
    const midEn = k % 2 === 0
      ? `a nuclear reaction converts a total mass defect of \\(\\Delta m = ${dmStr}\\text{ u}\\) directly into kinetic energy and radiation (\\(1\\text{ u} = 931.5\\text{ MeV}/c^2\\))`
      : `measuring reactants minus products leaves a mass loss of \\(${dmStr}\\text{ u}\\) during a nuclear transition (\\(1\\text{ u} = 931.5\\text{ MeV}/c^2\\))`;
    const midAr = k % 2 === 0
      ? `يتحول في تفاعل نووي نقص كتلة مقداره \\(\\Delta m = ${dmStr}\\text{ u}\\) مباشرة إلى طاقة وإشعاع (\\(1\\text{ u} = 931.5\\text{ MeV}/c^2\\))`
      : `ينقص مجموع كتل النواتج عن المتفاعلات بمقدار \\(${dmStr}\\text{ u}\\) في تفاعل نووي (\\(1\\text{ u} = 931.5\\text{ MeV}/c^2\\))`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the nuclear energy released', '\\(\\text{MeV}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الطاقة النووية المتحررة بوحدة', '\\(\\text{MeV}\\)')}`,
      val: Qmev,
      alts: makeUniqueAlts(Qmev, [roundNice(Qmev * 2, 2), roundNice(Qmev * 0.5, 2), roundNice(Qmev + 9.315, 3), Math.max(1, roundNice(Qmev - 4.5, 3))]),
      solEn: `Apply Einstein’s mass-energy equivalence: \\(Q = (${dmStr})(931.5) = ${Qmev}\\text{ MeV}\\).`,
      solAr: `بتطبيق تكافؤ الكتلة والطاقة لأينشتاين: \\(Q = (${dmStr})(931.5) = ${Qmev}\\text{ MeV}\\).`,
      hintsEn: ['Apply E = Δm c² using atomic mass conversion 931.5 MeV/u.', 'Multiply mass defect Δm in u by 931.5.', 'Check decimal placement carefully.'],
      hintsAr: ['اضرب نقص الكتلة بوحدة الكتل الذرية u في معامل التحويل ٩٣١٫٥.', 'تأكد من موقع الفاصلة العشرية عند الضرب.', 'الناتج بوحدة ميجا إلكترون فولت.'],
      sympy_cert: makeExactCert(`sp.Rational(${Math.round(dm * 100)},100) * sp.Rational(9315,10)`, Qmev),
      ...fig,
    }, 'mod-mass');
  }

  // 10. Medium: Special relativity time dilation dt = gamma * dt0 (using v=0.6c -> gamma=1.25, or v=(12/13)c -> gamma=2.6, or v=(15/17)c -> gamma=2.125!)
  const relTimeSpecs = [
    [0.6, 1.25, 16, 20],
    [0.6, 1.25, 24, 30],
    [0.6, 1.25, 32, 40],
    [0.6, 1.25, 40, 50],
    ['12/13', 2.6, 10, 26],
    ['12/13', 2.6, 15, 39],
    ['15/17', 2.125, 16, 34],
    ['21/29', 1.45, 20, 29],
  ];
  for (let k = 0; k < 8; k++) {
    const [betaDisp, gamma, dt0, dtObs] = relTimeSpecs[k];
    const betaPy = typeof betaDisp === 'number' ? `sp.Rational(${Math.round(betaDisp * 10)},10)` : `sp.Rational(${betaDisp.replace('/', ',')})`;
    const [lE, lA, cE, cA] = labs[(k + 1) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Special Relativity Clock Log (${k})`, `جدول تمدد الزمن النسبي (${k})`, ['Speed v/c', 'Lorentz γ', 'Proper Time (min)'], ['السرعة/c', 'معامل لورنتز', 'الزمن الذاتي'], [[String(betaDisp), String(gamma), String(dt0)]], [[String(betaDisp), String(gamma), String(dt0)]])
      : fKind === 'bars'
        ? H.figBars(`Relativity Time Dilation #${k}`, `مقارنة الزمن الذاتي والمرصود ${k}`, ['Lorentz γ', 'Ship Time (min)'], ['معامل لورنتز', 'زمن السفينة'], [gamma, dt0])
        : {};
    const vTex = typeof betaDisp === 'number' ? `${betaDisp}c` : `\\frac{${betaDisp.split('/')[0]}}{${betaDisp.split('/')[1]}}c`;
    const midEn = k % 2 === 0
      ? `a deep-space probe passes an Earth beacon at constant relativistic speed \\(v = ${vTex}\\) (Lorentz factor \\(\\gamma = ${gamma}\\)) while its onboard proper clock records \\(\\Delta t_0 = ${dt0}\\text{ min}\\)`
      : `cruising past a stationary station at \\(${vTex}\\) (\\(\\gamma = ${gamma}\\)), a spacecraft crew measures \\(${dt0}\\text{ min}\\) on their cabin clock`;
    const midAr = k % 2 === 0
      ? `تعبر مركبة فضائية أمام محطة أرضية بسرعة نسبية \\(v = ${vTex}\\) (معامل لورنتز \\(\\gamma = ${gamma}\\)) وتسجل ساعتها الذاتية زمناً قدره \\(${dt0}\\) دقيقة`
      : `تتحرك مركبة بسرعة ثابتة \\(${vTex}\\) (\\(\\gamma = ${gamma}\\)) وتقيس ساعتها على متنها مرور \\(${dt0}\\) دقيقة`;
    push({
      difficulty: 'medium',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the dilated elapsed time measured by stationary station clocks', 'minutes')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الزمن المتمدد الذي تقيسه ساعة المحطة الثابتة', 'دقائق')}`,
      val: dtObs,
      alts: makeUniqueAlts(dtObs, [roundNice(dt0 / gamma, 2), dt0, dtObs + 8, Math.max(2, dtObs - 6)]),
      solEn: `Stationary clocks measure dilated time \\(\\Delta t = \\gamma \\Delta t_0 = (${gamma})(${dt0}) = ${dtObs}\\text{ min}\\).`,
      solAr: `تقيس الساعات الثابتة في المحطة زمناً أطول (متمدداً): \\(\\Delta t = (${gamma})(${dt0}) = ${dtObs}\\) دقيقة.`,
      hintsEn: ['Moving clocks always appear to run slower to stationary observers, so Δt > Δt_0.', 'Compute γ = 1 / sqrt(1 − (v/c)²).', 'Multiply proper ship time Δt_0 by Lorentz factor γ.'],
      hintsAr: ['الساعة المتحركة تبدو أبطأ بالنسبة للمراقب الساكن؛ لذا الزمن المتمدد أكبر من الزمن الذاتي.', 'تحقق من معامل لورنتز \\(\\gamma = 1/\\sqrt{1-(v/c)^2}\\).', 'اضرب الزمن الذاتي في معامل لورنتز.'],
      sympy_cert: makeExactCert(`(${dt0}) / sp.sqrt(1 - (${betaPy})**2)`, dtObs),
      ...fig,
    }, 'mod-lorentz');
  }

  // 11. Hard: Relativistic length contraction L = L0 * sqrt(1 - (v/c)^2)
  const relLenSpecs = [
    [0.6, 0.8, 50, 40],
    [0.6, 0.8, 125, 100],
    [0.8, 0.6, 60, 36],
    [0.8, 0.6, 150, 90],
    [0.28, 0.96, 50, 48],
    [0.28, 0.96, 100, 96],
    [0.96, 0.28, 50, 14],
    [0.96, 0.28, 250, 70],
  ];
  for (let k = 0; k < 8; k++) {
    const [beta, invG, L0, Lobs] = relLenSpecs[k];
    const [lE, lA, cE, cA] = labs[(k + 2) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Relativistic Length Contraction Table (${k})`, `جدول انكماش الطول النسبي (${k})`, ['Speed v/c', 'Rest Length L0 (m)', 'Contracted L (m)'], ['السرعة/c', 'الطول السكوني', 'الطول المنكمش'], [[String(beta), String(L0), '?']], [[String(beta), String(L0), '؟']])
      : fKind === 'bars'
        ? H.figBars(`Length Contraction Specs #${k}`, `معطيات انكماش الطول ${k}`, ['v/c Ratio', 'Rest L0 (m)'], ['نسبة السرعة', 'الطول السكوني'], [beta, L0])
        : {};
    const midEn = k % 2 === 0
      ? `a starship measuring \\(L_0 = ${L0}\\text{ m}\\) when parked at rest streaks past an orbital platform at \\(v = ${beta}c\\)`
      : `having proper rest length \\(${L0}\\text{ m}\\), a relativistic spacecraft flies parallel to its hull at \\(${beta}c\\) past an observer`;
    const midAr = k % 2 === 0
      ? `مركبة فضائية طولها السكوني \\(L_0 = ${L0}\\text{ m}\\) تمر بسرعة نسبية \\(v = ${beta}c\\) أمام محطة رصد`
      : `طول صاروخ في حالة السكون يساوي \\(${L0}\\text{ m}\\)، وينطلق موازياً لمحوره بسرعة \\(${beta}c\\) أمام مراقب ساكن`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the contracted hull length measured by the platform observer', '\\(\\text{m}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('الطول المنكمش للمركبة كما يرصده المراقب الساكن', '\\(\\text{m}\\)')}`,
      val: Lobs,
      alts: makeUniqueAlts(Lobs, [roundNice(L0 / invG, 1), L0, Lobs + 12, Math.max(4, Lobs - 8)]),
      solEn: `Contraction factor equals \\(\\sqrt{1 - (${beta})^2} = ${invG}\\), yielding observed length \\(L = (${L0})(${invG}) = ${Lobs}\\text{ m}\\).`,
      solAr: `معامل الانكماش \\(\\sqrt{1-${beta}^2} = ${invG}\\)؛ لذا يبلغ الطول المرصود \\((${L0})(${invG}) = ${Lobs}\\text{ m}\\).`,
      hintsEn: ['Moving objects contract along the direction of motion: L < L_0.', 'Compute sqrt(1 − (v/c)²).', 'Multiply proper length L_0 by sqrt(1 − β²).'],
      hintsAr: ['الأجسام المتحركة نسبياً تنكمش في اتجاه حركتها فيكون الطول المرصود أصغر من السكوني.', 'احسب الجذر \\(\\sqrt{1-(v/c)^2}\\).', 'اضرب الطول السكوني في هذا الجذر.'],
      sympy_cert: makeExactCert(`(${L0}) * sp.sqrt(1 - sp.Rational(${Math.round(beta * 100)},100)**2)`, Lobs),
      ...fig,
    }, 'mod-length');
  }

  // 12. Hard: Nuclear fission balanced free neutron count
  const fisSpecs = [
    [235, 92, 'Ba', 141, 56, 'Kr', 92, 36, 3],
    [235, 92, 'Xe', 140, 54, 'Sr', 94, 38, 2],
    [235, 92, 'Cs', 137, 55, 'Rb', 95, 37, 4],
    [235, 92, 'Sn', 132, 50, 'Mo', 101, 42, 3],
    [235, 92, 'Te', 135, 52, 'Zr', 97, 40, 4],
    [239, 94, 'Ba', 144, 56, 'Sr', 93, 38, 3],
    [239, 94, 'Xe', 138, 54, 'Zr', 100, 40, 2],
    [233, 92, 'Ba', 139, 56, 'Kr', 92, 36, 3],
  ];
  for (let k = 0; k < 8; k++) {
    const [Af, Zf, s1, A1, Z1, s2, A2, Z2, xNeut] = fisSpecs[k];
    const [lE, lA, cE, cA] = labs[(k + 3) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Nuclear Fission Reaction Log (${k})`, `جدول تفاعل الانشطار النووي (${k})`, ['Target Nucleus', 'Incoming', 'Frag 1', 'Frag 2'], ['النواة الهدف', 'القذيفة', 'الشظية ١', 'الشظية ٢'], [[`A=${Af}`, '1 neutron', `${s1}-${A1}`, `${s2}-${A2}`]], [[`A=${Af}`, 'نيوترون ١', `${s1}-${A1}`, `${s2}-${A2}`]])
      : fKind === 'bars'
        ? H.figBars(`Fission Mass Nucleon Totals #${k}`, `أعداد الكتلة في الانشطار ${k}`, ['Total Left A', 'Frag 1 A', 'Frag 2 A'], ['الأيسر الكلي', 'شظية ١', 'شظية ٢'], [Af + 1, A1, A2])
        : {};
    const midEn = k % 2 === 0
      ? `a thermal neutron (\\(^1_0 n\\)) strikes a \\(^{${Af}}_{${Zf}}\\text{X}\\) nucleus, splitting it into \\(^{${A1}}_{${Z1}}\\text{${s1}}\\), \\(^{${A2}}_{${Z2}}\\text{${s2}}\\), and \\(x\\) free neutrons`
      : `capturing one incident neutron (\\(^1_0 n\\)), \\(^{${Af}}_{${Zf}}\\text{X}\\) fissions into heavy fragments \\(^{${A1}}_{${Z1}}\\text{${s1}}\\) and \\(^{${A2}}_{${Z2}}\\text{${s2}}\\) plus \\(x\\) released neutrons`;
    const midAr = k % 2 === 0
      ? `يقصف نيوترون حراري (\\(^1_0 n\\)) نواة كتلتها \\(^{${Af}}_{${Zf}}\\text{X}\\) فتنشطر إلى \\(^{${A1}}_{${Z1}}\\text{${s1}}\\) و\\(^{${A2}}_{${Z2}}\\text{${s2}}\\) مع تحرر \\(x\\) نيوتروناً حراً`
      : `تندمج نواة \\(^{${Af}}_{${Zf}}\\text{X}\\) مع نيوترون واحد ثم تنقسم إلى الشظيتين \\(^{${A1}}_{${Z1}}\\text{${s1}}\\) و\\(^{${A2}}_{${Z2}}\\text{${s2}}\\) إضافة إلى \\(x\\) نيوترونات حرة`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the exact integer number of free neutrons \\(x\\) released', 'neutrons')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('العدد الدقيق للنيوترونات الحرة المتحررة \\(x\\)', 'نيوترونات')}`,
      val: xNeut,
      alts: makeUniqueAlts(xNeut, [xNeut + 1, Math.max(1, xNeut - 1), xNeut + 3, xNeut + 2]),
      solEn: `Total nucleons on the left equal \\(${Af} + 1 = ${Af + 1}\\); subtracting fragments leaves \\(x = ${Af + 1} - (${A1} + ${A2}) = ${xNeut}\\) free neutrons.`,
      solAr: `مجموع العدد الكتلي قبل الانشطار \\(${Af + 1}\\)، وبطرح كتل الشظيتين \\(${A1 + A2}\\) يتبقى \\(${xNeut}\\) نيوترونات حرة.`,
      hintsEn: ['Do NOT forget the 1 incoming trigger neutron on the left-hand side!', 'Sum total mass numbers on left: A_target + 1.', 'Subtract (A_1 + A_2) to find free neutrons released.'],
      hintsAr: ['لا تنسَ إضافة النيوترون القاذف (١) في الطرف الأيسر للمعادلة!', 'اجمع العدد الكتلي للطرف الأيسر كاملاً.', 'اطرح مجموع الشظيتين لإيجاد عدد النيوترونات الحرة.'],
      sympy_cert: makeExactCert(`((${Af}) + 1) - ((${A1}) + (${A2}))`, xNeut),
      ...fig,
    }, 'mod-fission');
  }

  // 13. Hard: Solve for half-life t_half from activity ratio
  const hlSolve = [
    [4800, 600, 15, 5],   // ratio 1/8 -> 3 steps -> 15/3 = 5
    [6400, 400, 24, 6],   // ratio 1/16 -> 4 steps -> 24/4 = 6
    [3200, 800, 16, 8],   // ratio 1/4 -> 2 steps -> 16/2 = 8
    [9600, 600, 36, 9],   // ratio 1/16 -> 4 steps -> 36/4 = 9
    [8000, 1000, 30, 10], // ratio 1/8 -> 3 steps -> 30/3 = 10
    [4000, 500, 36, 12],  // ratio 1/8 -> 3 steps -> 36/3 = 12
    [12000, 1500, 45, 15],// ratio 1/8 -> 3 steps -> 45/3 = 15
    [6400, 200, 100, 20], // ratio 1/32 -> 5 steps -> 100/5 = 20
  ];
  for (let k = 0; k < 8; k++) {
    const [A0, Af, Ttot, th] = hlSolve[k];
    const steps = Math.round(Ttot / th);
    const [lE, lA, cE, cA] = labs[(k + 4) % 8];
    const fKind = k === 0 ? 'table' : (k === 1 ? 'graph' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Half-Life Determination Table (${k})`, `جدول تعيين عمر النصف (${k})`, ['Init Count (/min)', 'Final Count (/min)', 'Elapsed (days)'], ['العد الابتدائي', 'العد النهائي', 'المدة بالأيام'], [[String(A0), String(Af), String(Ttot)]], [[String(A0), String(Af), String(Ttot)]])
      : fKind === 'graph'
        ? H.figPlot(`Exponential Decay Curve (t_half=${th}d)`, `منحنى الاضمحلال الأسي`, [0, Ttot + 4], [0, A0 + 500], [`${A0}*Math.pow(0.5, x/${th})`], [[Ttot, Af]])
        : {};
    const midEn = k % 2 === 0
      ? `a radioactive specimen initially registers \\(${A0}\\text{ counts/min}\\) and drops to \\(${Af}\\text{ counts/min}\\) exactly \\(${Ttot}\\text{ days}\\) later`
      : `over a \\(${Ttot}\\)-day decay run, detector count rate from a fresh isotope decreases from \\(${A0}\\text{ counts/min}\\) down to \\(${Af}\\text{ counts/min}\\)`;
    const midAr = k % 2 === 0
      ? `تسجل عينة مشعة نشاطاً ابتدائياً قدره \\(${A0}\\) عدة/دقيقة وينخفض بعد \\(${Ttot}\\) يوماً إلى \\(${Af}\\) عدة/دقيقة`
      : `خلال \\(${Ttot}\\) يوماً ينخفض معدل الإشعاع المقاس لعينة مشعة من \\(${A0}\\) عدة/دقيقة إلى \\(${Af}\\) عدة/دقيقة`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the isotope half-life', 'days')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('عمر النصف للنظير المشع', 'أيام')}`,
      val: th,
      alts: makeUniqueAlts(th, [Ttot, roundNice(Ttot / 2, 1), th + 4, Math.max(1, th - 2)]),
      solEn: `Activity dropped by \\(${Af}/${A0} = 1/${Math.pow(2, steps)} = (1/2)^{${steps}}\\), indicating \\(${steps}\\) half-lives in \\(${Ttot}\\text{ days}\\): \\(t_{1/2} = \\frac{${Ttot}}{${steps}} = ${th}\\text{ days}\\).`,
      solAr: `نسبة النشاط المتبقي تساوي \\(1/${Math.pow(2, steps)} = (1/2)^{${steps}}\\) أي مرت \\(${steps}\\) فترات عمر نصف؛ إذن عمر النصف \\(${Ttot}/${steps} = ${th}\\) يوماً.`,
      hintsEn: ['Compute ratio A_final / A_initial as a fraction 1 / 2^n.', 'Determine how many halvings n occurred.', 'Divide total elapsed days by n.'],
      hintsAr: ['احسب نسبة النشاط النهائي إلى الابتدائي على صورة \\(1 / 2^n\\).', 'حدد عدد مرات التنصيف المتتالية.', 'اقسم الزمن الكلي على عدد الفترات.'],
      sympy_cert: makeExactCert(`(${Ttot}) / sp.log(sp.Rational(${A0}, ${Af}), 2)`, th),
      ...fig,
    }, 'mod-halft');
  }

  // 14. Hard: Laser photon emission rate N/t = P / (h*f) (expressed in 10^18 photons/s)
  // Let's keep SI clean: h = 6.6e-34 J*s, f = 5.0e14 Hz -> E_ph = 3.3e-19 J!
  // Then for P = 3.3 W -> N/t = 1.0e19 = 10 * 10^18 photons/s!
  const beamSpecs = [
    [6.6, 5.0, 3.3, 10],   // E = 3.3e-19 J, P=3.3 W -> 10 * 10^18 /s
    [6.6, 5.0, 6.6, 20],   // P=6.6 W -> 20 * 10^18 /s
    [6.6, 4.0, 6.6, 25],   // E=2.64e-19, P=6.6 -> 25 * 10^18 /s
    [6.6, 6.0, 9.9, 25],   // wait distinct! use P=11.88 -> 30! Let's keep clean P:
  ];
  const beamExact = [
    [5.0, 3.3, 10],    // 3.3 / (6.6e-34 * 5e14) = 10 * 10^18
    [5.0, 4.95, 15],   // 4.95 / 3.3e-19 = 15 * 10^18
    [5.0, 6.6, 20],    // 6.6 / 3.3e-19 = 20 * 10^18
    [4.0, 6.6, 25],    // 6.6 / 2.64e-19 = 25 * 10^18
    [5.0, 9.9, 30],    // 9.9 / 3.3e-19 = 30 * 10^18
    [6.0, 19.8, 50],   // 19.8 / 3.96e-19 = 50 * 10^18
    [4.0, 13.2, 50],   // wait distinct ans! Use [2.5, 6.6, 40]: 6.6 / 1.65e-19 = 40!
    [5.0, 16.5, 50],   // wait unique! Use [6.0, 17.82, 45]: 17.82/3.96 = 4.5 -> 45!
  ];
  beamExact[6] = [2.5, 6.6, 40];
  beamExact[7] = [6.0, 17.82, 45];
  for (let k = 0; k < 8; k++) {
    const [f14, Pow, N18] = beamExact[k];
    const [lE, lA, cE, cA] = labs[(k + 5) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'bars' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Laser Photon Flux Calibration (${k})`, `جدول تدفق فوتونات الليزر (${k})`, ['Power (W)', 'Freq (10^14 Hz)', 'Planck h'], ['القدرة', 'التردد', 'ثابت بلانك'], [[String(Pow), String(f14), '6.6×10⁻³⁴ J·s']], [[String(Pow), String(f14), '6.6×10⁻³⁴']])
      : fKind === 'bars'
        ? H.figBars(`Laser Beam Inputs #${k}`, `بيانات شعاع الليزر ${k}`, ['Power (W)', 'Freq (10^14 Hz)'], ['القدرة', 'التردد ×١٠¹⁴'], [Pow, f14])
        : {};
    const midEn = k % 2 === 0
      ? `a continuous \\(${Pow}\\text{ W}\\) monochromatic laser emits light at frequency \\(${f14}\\times 10^{14}\\text{ Hz}\\) (take \\(h = 6.6\\times 10^{-34}\\text{ J}\\cdot\\text{s}\\))`
      : `delivering \\(${Pow}\\text{ W}\\) optical beam power at \\(${f14}\\times 10^{14}\\text{ Hz}\\), a diode laser radiates single photons (\\(h = 6.6\\times 10^{-34}\\text{ J}\\cdot\\text{s}\\))`;
    const midAr = k % 2 === 0
      ? `يبعث جهاز ليزر مستمر قدرة \\(${Pow}\\text{ W}\\) بتردد \\(${f14}\\times 10^{14}\\text{ Hz}\\) (اعتبر \\(h = 6.6\\times 10^{-34}\\text{ J}\\cdot\\text{s}\\))`
      : `يشع ليزر قدرة ضوئية ثابتة مقدارها \\(${Pow}\\text{ W}\\) بتردد أحادي \\(${f14}\\times 10^{14}\\text{ Hz}\\) (\\(h = 6.6\\times 10^{-34}\\))`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the photon emission rate in units of \\(10^{18}\\text{ photons/s}\\)', '\\(10^{18}\\text{ s}^{-1}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('معدل انبعاث الفوتونات بوحدة \\(10^{18}\\) فوتون/ثانية', '\\(10^{18}\\text{ s}^{-1}\\)')}`,
      val: N18,
      alts: makeUniqueAlts(N18, [roundNice(N18 * 2, 1), roundNice(N18 * 0.5, 1), N18 + 8, Math.max(2, N18 - 5)]),
      solEn: `One photon carries \\(E = hf = (6.6\\times 10^{-34})(${f14}\\times 10^{14}) = ${roundNice(6.6 * f14 * 0.1, 3)}\\times 10^{-19}\\text{ J}\\); dividing \\(${Pow}\\text{ J/s}\\) by \\(E\\) gives \\(${N18}\\times 10^{18}\\text{ photons/s}\\).`,
      solAr: `طاقة الفوتون الواحد \\(${roundNice(6.6 * f14 * 0.1, 3)}\\times 10^{-19}\\text{ J}\\)؛ وبقسمة القدرة الكلية عليها ينتج \\(${N18}\\times 10^{18}\\) فوتون/ثانية.`,
      hintsEn: ['First compute single-photon energy E = h f in Joules.', 'Divide total power P (J/s) by single-photon energy E.', 'Convert scientific output into multiples of 10¹⁸ photons/s.'],
      hintsAr: ['احسب طاقة الفوتون الواحد بالجول \\(E = hf\\) أولاً.', 'اقسم القدرة الكلية بالواط على طاقة الفوتون الواحد.', 'اكتب الناتج كمضاعف للمعامل \\(10^{18}\\).'],
      sympy_cert: makeExactCert(`(sp.Rational(${Math.round(Pow * 100)},100) / ((sp.Rational(66,10)*sp.Rational(1,10**34)) * (sp.Rational(${Math.round(f14 * 10)},10)*10**14))) / 10**18`, N18),
      ...fig,
    }, 'mod-planck');
  }

  // 15. Hard: Hydrogen ionization energy from level n (E_ion = 13.6 / n^2, exact decimals for n=1,2,4,5)
  const ionSpecs = [
    [1, 13.6, 13.6],
    [2, 3.4, 3.4],
    [4, 0.85, 0.85],
    [5, 0.544, 0.544],
    // Or multi-atom / helium-like ion Z=2 (E_n = -13.6 * 4 / n^2)!
    [1, 54.4, 54.4], // He+ n=1: 54.4 eV
    [2, 13.6, 13.6], // wait keep distinct val! Use Z=3 Li2+ (Z^2=9): n=3 -> 13.6; n=2 -> 30.6 eV!
    [2, 30.6, 30.6], // Li2+ n=2: 13.6 * 9 / 4 = 30.6 eV
    [4, 3.4, 3.4],   // wait distinct! Use He+ n=4 -> 3.4 vs Be3+ n=5 -> 13.6*16/25 = 8.704 eV!
    [3, 6.044, 6.044], // avoid repeating! Use Be3+ (Z=4, Z^2=16): n=2 -> 54.4; n=4 -> 13.6; n=5 -> 8.704; Z=5 B4+ (Z^2=25): n=2 -> 85.0 eV!
  ];
  const ionExact = [
    ['H', 1, 1, 13.6],
    ['H', 1, 2, 3.4],
    ['H', 1, 4, 0.85],
    ['H', 1, 5, 0.544],
    ['He^+', 2, 1, 54.4],
    ['Li^{2+}', 3, 2, 30.6],
    ['Be^{3+}', 4, 5, 8.704],
    ['B^{4+}', 5, 2, 85.0],
  ];
  for (let k = 0; k < 8; k++) {
    const [ionSym, Z, nLvl, Eion] = ionExact[k];
    const [lE, lA, cE, cA] = labs[(k + 6) % 8];
    const fKind = k === 0 ? 'table' : (k === 2 ? 'numberline' : 'none');
    const op = getEstOpener(k, fKind, lE, lA, cE, cA);
    const fig = fKind === 'table'
      ? tbl(`Hydrogenic Ionization Energy Table (${k})`, `جدول طاقة التأين المدارية (${k})`, ['Ion Species', 'Atomic Z', 'Orbit n'], ['الأيون', 'العدد الذري', 'المدار'], [[ionSym, String(Z), String(nLvl)]], [[ionSym, String(Z), String(nLvl)]])
      : fKind === 'numberline'
        ? H.figNumberline(`Ionized Free Continuum #${k}`, `مستوى التأين الصفر ${k}`, -5, 0, 1, [{ x: -Eion, label: `n=${nLvl}` }, { x: 0, label: 'Free' }], [{ x: -Eion, label: `n=${nLvl}` }, { x: 0, label: 'حر' }])
        : {};
    const midEn = k % 2 === 0
      ? `a single-electron \\(\\mathrm{${ionSym}}\\) species (\\(Z = ${Z}\\)) holds its electron in excited/bound Bohr state \\(n = ${nLvl}\\) (using \\(E_n = -13.6 Z^2 / n^2\\text{ eV}\\))`
      : `bound inside state \\(n = ${nLvl}\\) of a hydrogen-like \\(\\mathrm{${ionSym}}\\) ion (\\(Z = ${Z}\\)), the electron obeys \\(E_n = -13.6 Z^2 / n^2\\text{ eV}\\)`;
    const midAr = k % 2 === 0
      ? `أيون وحيد الإلكترون \\(\\mathrm{${ionSym}}\\) (\\(Z = ${Z}\\)) إلكترونه في مستوى الطاقة \\(n = ${nLvl}\\) وفق علاقة \\(E_n = -13.6 Z^2 / n^2\\text{ eV}\\)`
      : `في المدار \\(n = ${nLvl}\\) لأيون شبيه بالهيدروجين \\(\\mathrm{${ionSym}}\\) (\\(Z = ${Z}\\)) طاقته \\(E_n = -13.6 Z^2 / n^2\\text{ eV}\\)`;
    push({
      difficulty: 'hard',
      qEn: `${op.en} ${midEn}. ${EST_ASKS[k]('the minimum photon energy required to ionize the electron completely free', '\\(\\text{eV}\\)')}`,
      qAr: `${op.ar} ${midAr}. ${EST_ASKS_AR[k]('أدنى طاقة فوتون لازمة لتأيين الإلكترون وتحريره تماماً', '\\(\\text{eV}\\)')}`,
      val: Eion,
      alts: makeUniqueAlts(Eion, [roundNice(13.6 * Z * Z, 2), roundNice(Eion * 2, 3), roundNice(Eion + 4.2, 3), Math.max(0.2, roundNice(Eion * 0.5, 3))]),
      solEn: `Ionization removes the electron from \\(E_n = -\\frac{13.6(${Z}^2)}{${nLvl}^2} = -${Eion}\\text{ eV}\\) to \\(0\\text{ eV}\\), requiring \\(${Eion}\\text{ eV}\\).`,
      solAr: `طاقة المستوى \\(-${Eion}\\text{ eV}\\)، ولتحرير الإلكترون إلى الصفر تلزمه طاقة مقدارها \\(${Eion}\\text{ eV}\\).`,
      hintsEn: ['Free unbound threshold sits at E_∞ = 0 eV.', 'Evaluate E_n = −13.6 Z² / n².', 'Ionization energy equals |E_n| = 0 − E_n.'],
      hintsAr: ['مستوى الإلكترون الحر تماماً يساوي صفراً.', 'احسب طاقة المستوى \\(-13.6 Z^2 / n^2\\).', 'طاقة التأين تساوي القيمة المطلقة لطاقة هذا المستوى.'],
      sympy_cert: makeExactCert(`sp.Rational(136,10) * (${Z})**2 / (${nLvl})**2`, Eion),
      ...fig,
    }, 'mod-series');
  }

  // Conceptual (40: 14E, 13M, 13H)
  const concepts = [
    ['easy', 'In Einstein’s photoelectric effect, what happens if you increase light INTENSITY while keeping frequency BELOW threshold f₀?', 'في الظاهرة الكهروضوئية لأينشتاين، ماذا يحدث إذا زدت شدة الضوء الساقط مع بقاء تردده أقل من تردد العتبة f₀؟', 'Zero photoelectrons are emitted regardless of how bright the beam becomes', 'لا تنبعث أي إلكترونات ضوئية مهما بلغت شدة سطوع الشعاع', [['More electrons emerge at lower speed', 'تتحرر إلكترونات أكثر بسرعة أبطأ'], ['Electrons emerge after a long heating delay', 'تتحرر بعد فترة تسخين'], ['Maximum electron kinetic energy increases slowly', 'ترتفع طاقتها الحركية تدريجياً']], 'Each single photon carries E = hf < φ, insufficient to knock an electron out individually regardless of photon flux.', 'كل فوتون مفرد طاقته أقل من دالة الشغل؛ ولا يمكن لفوتونين التجمع معاً لتحرير إلكترون واحد.', ['Remember one-photon-to-one-electron interaction.', 'تذكر مبدأ تصادم فوتون واحد بإلكترون واحد.', 'f < f₀ → zero photoemission at any brightness.']],
    ['easy', 'Now keep frequency ABOVE threshold f₀ and double light INTENSITY. How do photoelectron count and max kinetic energy change?', 'الآن بقي التردد أعلى من تردد العتبة وتضاعفت شدة الضوء مرتين. كيف يتغير عدد الإلكترونات المتحررة وطاقتها الحركية العظمى؟', 'Twice as many electrons per second emerge, while maximum kinetic energy stays unchanged', 'يتضاعف عدد الإلكترونات المنبعثة في الثانية مرتين بينما تبقى طاقتها الحركية العظمى ثابتة', [['Both count and maximum kinetic energy double', 'يتضاعف العدد والطاقة معاً'], ['Maximum kinetic energy doubles while count stays fixed', 'تتضاعف الطاقة ويثبت العدد'], ['Both remain completely unchanged', 'يثبتان معاً']], 'Doubling intensity doubles photon count per second (doubling photocurrent), whereas single-photon energy hf depends only on frequency.', 'زيادة الشدة تعني زيادة عدد الفوتونات الساقطة بالثانية، بينما تعتمد طاقة كل فوتون على تردده فقط.', ['Separate intensity (photon rate) from frequency (photon energy).', 'ميّز بين الشدة (عدد الفوتونات) والتردد (طاقة كل فوتون).', 'Higher intensity → higher current; higher f → higher K_max.']],
    ['easy', 'Which experiment first demonstrated that an atom’s positive charge and nearly all its mass sit in a tiny dense central nucleus?', 'أي تجربة تاريخية أثبتت أن شحنة الذرة الموجبة ومعظم كتلتها تتركز في نواة مركزية صغيرة جداً؟', 'Rutherford’s alpha-particle gold-foil scattering experiment', 'تجربة رذرفورد لتشتت جسيمات ألفا على صفيحة الذهب الرقيقة', [['Millikan’s oil-drop charge measurement', 'تجربة قطرة الزيت لمليكان'], ['Thomson’s cathode-ray deflection tube', 'أنبوب أشعة المهبط لطومسون'], ['Young’s double-slit optical fringes', 'تجربة الشق المزدوج ليونغ']], 'Rare large-angle alpha back-scatters proved positive charge cannot be spread diffusely like Thomson’s plum pudding.', 'ارتداد نسبة ضئيلة من جسيمات ألفا بزاويا حادة دلّ على وجود نواة كثيفة موجبة الشحنة صغيرة جداً في المركز.', ['Match rare alpha back-scattering to nuclear model.', 'اربط ارتداد جسيمات ألفا عن الذهب باكتشاف النواة.', 'Nucleus occupies ~10⁻¹⁵ m within ~10⁻¹⁰ m atom.']],
    ['easy', 'Why do discrete bright spectral emission lines appear when low-pressure hydrogen gas glows inside a discharge tube?', 'لماذا يظهر طيف الانبعاث لغاز الهيدروجين المتوهج على هيئة خطوط ضوئية منفصلة محددة الأطوال الموجية وليس طيفاً متصلاً؟', 'Atomic electrons occupy discrete quantized energy levels and emit photons matching exact level gaps ΔE = hf', 'لأن الإلكترونات تشغل مستويات طاقة مكمّاة محددة فتطلق فوتونات تطابق الفروق الثابتة بينها', [['Glass tube walls block intermediate wavelengths', 'الزجاج يحجب الأطوال الوسطى'], ['Protons oscillate at random thermal frequencies', 'البروتونات تهتز عشوائياً'], ['Hydrogen atoms reflect ambient room lamps', 'تعكس إضاءة المختبر']], 'Quantized Bohr stationary states forbid intermediate energies, producing sharp monochromatic lines unique to each chemical element.', 'تكميم مستويات الطاقة يحدد انتقالات مسموحة معينة فقط فينتج طيف خطي يميز كل عنصر كيميائي كبصمة.', ['Connect sharp line spectra to quantized electron energy levels.', 'اربط الخطوط الطيفية الحادة بتكميم مدارات الذرة.', 'hf = E_upper − E_lower.']],
    ['easy', 'What does Einstein’s de Broglie matter-wave equation λ = h / (m v) reveal about ALL moving particles?', 'ماذا تكشف معادلة دي برولي للموجات المادية \\(\\lambda = h / (mv)\\) عن جميع الجسيمات المتحركة؟', 'Every moving particle exhibits wave properties (diffraction/interference) inversely proportional to momentum', 'كل جسم متحرك تصاحبه خصائص موجية (كالحيود والتداخل) يتناسب طولها الموجي عكسياً مع زخمه', [['Only massless photons exhibit wave behavior', 'الفوتونات فقط لها موجات'], ['Matter wavelength grows longer as speed increases', 'يزداد الطول الموجي مع زيادة السرعة'], ['Heavy baseballs diffract around doorways visibly', 'الكرات الثقيلة تحيد بوضوح']], 'Electrons diffract through crystals identically to X-rays, whereas macroscopic objects have infinitesimally tiny λ (~10⁻³⁴ m).', 'تحيد الإلكترونات عبر البلورات تماماً كالأمواج، بينما يكون الطول الموجي للأجسام الكبيرة صغيراً جداً فلا يُلاحظ.', ['Check λ = h / p for microscopic vs macroscopic masses.', 'تحقق من قيمة الطول الموجي المصاحب للإلكترون مقابل كرة ثقيلة.', 'Higher momentum → shorter de Broglie λ.']],
    ['easy', 'Which nuclear particle has ZERO electric charge and nearly identical mass to a proton?', 'أي جسيم نووي يمتلك شحنة كهربائية تساوي صفراً وكتلة مقاربة جداً لكتلة البروتون؟', 'Neutron', 'النيوترون', [['Positron', 'البوزيترون'], ['Alpha particle', 'جسيم ألفا'], ['Beta electron', 'إلكترون بيتا']], 'Atomic nuclei consist of positively charged protons (+1e) and uncharged neutral neutrons (0e).', 'تتكون النواة من بروتونات موجبة ونيوترونات متعادلة كهربائياً متقاربة في الكتلة.', ['Recall constituent nucleons inside the nucleus.', 'استحضر مكونات النواة الأساسية.', 'Neutral nucleon = neutron.']],
    ['easy', 'Which fundamental nuclear force binds positively charged protons tightly together inside an atomic nucleus against fierce Coulomb repulsion?', 'ما القوة الأساسية التي تربط البروتونات الموجبة معاً بإحكام داخل النواة رغم التنافر الكهربائي الشديد بينها؟', 'The strong nuclear force', 'القوة النووية القوية', [['Gravitational attraction between nucleons', 'التجاذب الجاذبي بين النيوكليونات'], ['Magnetic dipole alignment', 'التجاذب المغناطيسي'], ['Weak radioactive beta force', 'القوة النووية الضعيفة']], 'The short-range strong nuclear force (~10⁻¹⁵ m) overwhelms electrostatic repulsion between neighboring nucleons.', 'القوة النووية القوية قصيرة المدى جداً وتتغلب على التنافر الكهربائي بين البروتونات المتجاورة لتحفظ استقرار النواة.', ['Identify the dominant short-range nuclear glue.', 'سمِّ القوة قصيرة المدى التي تمنع تفكك النواة.', 'Strong force ≫ Coulomb force at ~1 fm.']],
    ['easy', 'Compare penetrating abilities of alpha (α), beta (β), and gamma (γ) radiation through matter.', 'قارن القدرة على النفاذ عبر المواد بين أشعة ألفا (α) وبيتا (β) وجاما (γ).', 'Gamma is most penetrating (needs thick lead/concrete), beta intermediate (aluminum), alpha least (stopped by paper/skin)', 'أشعة جاما الأعلى نفاذاً، تليها بيتا المتوسطة، وألفا الأضعف نفاذاً (توقفها ورقة)', [['Alpha penetrates farthest through lead walls', 'ألفا الأكثر نفاذاً'], ['Beta penetrates farther than gamma', 'بيتا أنفذ من جاما'], ['All three have identical penetration range', 'متساوية في النفاذية']], 'Heavy +2e alpha particles ionize air violently and stop within millimeters; neutral high-energy gamma photons pass deeply.', 'جسيمات ألفا الكبيرة والمشحونة تفقد طاقتها سريعاً بالتأين، بينما فوتونات جاما المتعادلة تنفذ لمسافات عميقة.', ['Rank charge/mass vs penetrating depth.', 'قارن الكتلة والشحنة بقدرة الاختراق.', 'Paper stops α; Al stops β; thick Pb attenuates γ.']],
    ['easy', 'In Heisenberg’s Uncertainty Principle Δx · Δp ≥ ħ/2, what happens if we measure a particle’s position x with extreme precision (tiny Δx)?', 'في مبدأ عدم اليقين لهايزنبرغ، ماذا يحدث إذا قسنا موضع إلكترون بدقة فائقة جداً (صغر \\(\\Delta x\\) كثيراً)؟', 'Uncertainty in its momentum Δp must become very large', 'يزداد عدم اليقين في زخمه (\\(\\Delta p\\)) زيادة كبيرة حتماً', [['Momentum becomes exact simultaneously', 'يتحدد الزخم بدقة تامة أيضاً'], ['Particle mass drops to zero', 'تنعدم كتلة الجسيم'], ['Planck’s constant shrinks dynamically', 'ينكمش ثابت بلانك']], 'Wave-packet localization narrows spatial Δx only by superposing a wide range of wavelengths/momenta Δp.', 'تحديد الموضع بدقة يتطلب تراكب طيف واسع من الأطوال الموجية مما يرفع اللايقين في الزخم بالضرورة.', ['Keep product Δx · Δp ≥ constant.', 'حافظ على حاصل ضرب اللايقين في الموضع والزخم أكبر من حد ثابت.', 'Smaller Δx forces larger Δp.']],
    ['easy', 'What distinguishes nuclear FISSION from nuclear FUSION?', 'ما الفارق الأساسي بين الانشطار النووي والاندماج النووي؟', 'Fission splits a heavy nucleus (like ²³⁵U) into lighter fragments; fusion joins light nuclei (like ²H + ³H) into heavier ones', 'الانشطار يقسم نواة ثقيلة إلى أنوية أخف، بينما الاندماج يدمج أنوية خفيفة لتكوين نواة أثقل', [['Fission powers the Sun; fusion powers current reactors', 'الانشطار يغذي الشمس'], ['Fusion absorbs energy while fission creates mass', 'الاندماج يمتص طاقة'], ['Fission only involves electrons while fusion involves protons', 'الانشطار يخص الإلكترونات فقط']], 'Both processes move nuclei closer toward the iron-56 binding-energy peak, releasing huge energy Δm c².', 'كلا العمليتين تتجهان نحو ذروة طاقة الربط قرب الحديد-٥٦ فتحرران طاقة هائلة من نقص الكتلة.', ['Contrast splitting heavy ²³⁵U vs fusing light Hydrogen isotopes.', 'فرّق بين شطر اليورانيوم الثقيل ودمج نظائر الهيدروجين الخفيفة.', 'Both release Δm c²!']],
    ['easy', 'What happens to atomic number Z and mass number A when an excited nucleus emits a high-energy GAMMA ray (γ)?', 'ماذا يحدث للعدد الذري Z والعدد الكتلي A عندما تطلق نواة مثارة أشعة جاما (γ) عالية الطاقة؟', 'Neither Z nor A changes—the nucleus simply drops to a lower nuclear energy state', 'لا يتغير العدد الذري ولا العدد الكتلي؛ إنما تهبط النواة إلى مستوى طاقة نووية أقل فقط', [['Z drops by 2 and A drops by 4', 'ينقص الذري ٢ والكتلي ٤'], ['Z increases by 1 while A stays constant', 'يزداد الذري ١'], ['A decreases by 1 neutron', 'ينقص الكتلي ١']], 'Gamma photons carry zero mass and zero charge (⁰₀γ), releasing pure nuclear excitation energy.', 'فوتون جاما عديم الشحنة والكتلة، فينبعث عند انتقال النواة من حالة إثارة إلى حالة استقرار دون تغير في هويتها.', ['Check charge and nucleon number of a gamma photon.', 'ما العدد الكتلي والذري لفوتون جاما؟', '0 mass, 0 charge → same isotope!']],
    ['easy', 'In Special Relativity, what happens to the speed of light c measured in vacuum when a spaceship races toward a star at 0.9c?', 'في النسبية الخاصة لأينشتاين، ما سرعة الضوء في الفراغ التي يقيسها رائد فضاء ينطلق بسرعة ٠٫٩c نحو نجم يبعث ضوءاً؟', 'Exactly c (speed of light in vacuum is invariant for all inertial observers)', 'تساوي c تماماً لأن سرعة الضوء في الفراغ ثابتة لجميع المراقبين القصوريين', [['1.9c (c + 0.9c)', '١٫٩c'], ['0.1c (c − 0.9c)', '٠٫١c'], ['0.9c', '٠٫٩c']], 'Einstein’s Second Postulate states light always propagates in vacuum at universal constant c independent of source or observer motion.', 'الفرضية الثانية للنسبية الخاصة تؤكد ثبات سرعة الضوء في الفراغ لجميع الأطر المرجعية دون جمع سرعات كلاسيكي.', ['Recall Einstein’s Second Postulate of Special Relativity.', 'استحضر الفرضية الثانية للنسبية الخاصة.', 'c never adds or subtracts like Newtonian speeds!']],
    ['easy', 'Why is the measured total mass of a stable Helium-4 nucleus LESS than the sum of 2 free protons + 2 free neutrons?', 'لماذا تكون الكتلة المقاسة لنواة الهيليوم-٤ المستقرة أصغر من مجموع كتل بروتونين حرين ونيوترونين حرين منفصلين؟', 'The missing mass defect converted into nuclear binding energy (E_b = Δm c²) released upon forming the nucleus', 'لأن الكتلة المفقودة تحولت إلى طاقة ربط نووية تحررت عند تكوين النواة', [['Electrons stole that mass inside the shells', 'سرقت الإلكترونات الكتلة'], ['Free neutrons shrink inside strong forces', 'النيوترونات تتقلص'], ['Mass spectrometers ignore uncharged neutrons', 'المطياف يتجاهل النيوترونات']], 'Binding energy equals the work needed to pull a stable nucleus completely apart into separate free nucleons.', 'نقص الكتلة يكافئ طاقة الربط النووية اللازمة لفك النواة إلى مكوناتها المنفردة.', ['Connect mass defect Δm directly to binding energy Δm c².', 'اربط نقص الكتلة مباشرة بطاقة الربط النووية.', 'Bound state sits at lower mass-energy!']],
    ['easy', 'Which subatomic particle is emitted during β⁺ (positron) decay alongside a neutrino?', 'أي جسيم يُبعث في تحلل بيتا الموجب (β⁺) مصحوباً بنيوترينو؟', 'A positron (positively charged anti-electron, ⁰₊₁e)', 'بوزيترون (ضديد الإلكترون موجب الشحنة)', [['An ordinary negative electron', 'إلكترون سالب اعتيادي'], ['A heavy Helium-4 alpha nucleus', 'نواة هيليوم'], ['A neutron', 'نيوترون']], 'Inside proton-rich nuclei, p → n + e⁺ + ν_e lowers atomic number Z by 1 while conserving A.', 'في الأنوية الغنية بالبروتونات يتحول بروتون إلى نيوترون مع انبعاث بوزيترون موجب يخفض العدد الذري بمقدار ١.', ['Check charge conservation in p → n + ?.', 'احفظ الشحنة عند تحول البروتون الموجب إلى نيوترون متعادل.', 'Proton (+1) → Neutron (0) + Positron (+1).']],
    ['medium', 'How does the work function φ of a metal surface appear graphically on a Stopping-Voltage (V_s) versus Frequency (f) photoelectric plot?', 'كيف تظهر دالة الشغل φ لسطح فلزي بيانياً على منحنى جهد الإيقاف مقابل التردد (\\(V_s - f\\))؟', 'As the magnitude of the negative vertical V_s-intercept multiplied by e (and slope equals h/e)', 'كمقدار المقطع الرأسي السالب لمحور الجهد مضروباً في شحنة الإلكترون (بينما الميل يساوي h/e)', [['As the horizontal slope of the line', 'كميل الخط المستقيم'], ['As the positive x-intercept value alone', 'كمقطع محور التردد وحده'], ['As the area under the line', 'كالمساحة تحت الخط']], 'Writing e V_s = h f − φ gives V_s = (h/e) f − (φ/e): universal slope h/e for ALL metals, and negative y-intercept magnitude φ/e!', 'المعادلة الخطية \\(V_s = (h/e)f - \\phi/e\\) تعطي ميلاً ثابتاً للفلزات جميعها ومقطعاً رأسياً سالباً يحدد دالة الشغل.', ['Match e V_s = h f − φ to straight line y = m x + b.', 'طابق معادلة أينشتاين مع معادلة الخط المستقيم.', 'Slope = h/e; y-intercept = −φ/e; x-intercept = f₀!']],
    ['medium', 'Why do ALL different target metals produce strictly PARALLEL lines with the exact same slope when plotting photoelectric K_max versus frequency f?', 'لماذا تعطي الفلزات المختلفة جميعها خطوطاً متوازية تماماً لها نفس الميل عند رسم الطاقة الحركية العظمى مقابل التردد؟', 'Because the slope equals Planck’s universal constant h, which is independent of the cathode metal', 'لأن ميل الخط يساوي ثابت بلانك الكوني h وهو ثابت عالمي لا يعتمد على نوع الفلز', [['Because all metals share identical work functions', 'لتساوي دوال الشغل'], ['Because threshold frequency f₀ is constant across metals', 'لثبات تردد العتبة'], ['Because electron mass cancels out', 'لاختصار كتلة الإلكترون']], 'In K_max = h f − φ, changing the metal shifts the horizontal threshold f₀ and y-intercept −φ, while slope h never changes.', 'تغير الفلز يغير تردد العتبة والمقطع الرأسي (دالة الشغل) فقط، أما ميل المنحنى فيظل مساوياً لثابت بلانك.', ['Inspect K_max = h f − φ.', 'انظر إلى معامل التردد f في معادلة أينشتاين.', 'Slope = h (universal!).']],
    ['medium', 'Muons created high in Earth’s upper atmosphere have a short proper lifetime of only 2.2 μs yet routinely reach sea-level detectors before decaying. Why?', 'تتكون جسيمات الميون في أعالي الغلاف الجوي بعمر ذاتي قصير جداً (٢٫٢ ميكروثانية) ومع ذلك تصل إلى أجهزة الرصد على سطح الأرض بأعداد كبيرة. لماذا؟', 'Time dilation stretches their observed lifetime in Earth’s frame (and from the muon’s frame, atmospheric height is length-contracted)', 'بفعل تمدد الزمن في مرجع الأرض الذي يطيل عمرها المرصود، وبانكماش سمك الغلاف الجوي في مرجع الميون نفسه', [['Earth’s magnetic field regenerates new muons continuously', 'المجال المغناطيسي يجددها'], ['Air friction slows decay clocks chemically', 'الاحتكاك يبطئ التحلل'], ['Muons exceed speed of light c in upper atmosphere', 'تتجاوز سرعة الضوء']], 'At v ≈ 0.998c, γ ≈ 15 elongates muon survival ~15× from Earth’s perspective (or contracts 10 km air down to ~660 m for the muon).', 'عند السرعات القريبة من الضوء يتمدد عمر الميون المرصود أرضياً أضعافاً كثيرة مما يكفي لوصوله إلى السطح.', ['Connect muon survival directly to relativistic time dilation & length contraction.', 'اربط بقاء الميون بتمدد الزمن النسبي وانكماش الطول.', 'Both frames agree on sea-level arrival!']],
    ['medium', 'If a sample starts with 100% radioactive nuclei and decays for THREE half-lives, what fraction of the ORIGINAL nuclei has ALREADY DECAYED?', 'إذا بدأت عينة مشعة بـ ١٠٠٪ من أنويتها غير المتحللة ومضت ثلاث فترات عمر نصف، ما نسبة الأنوية الأصلية التي تحللت بالفعل؟', '7/8 (87.5% decayed, leaving 1/8 = 12.5% remaining)', '٧/٨ (تحلل ٨٧٫٥٪ وبقي ١٢٫٥٪)', [['1/8 (12.5% decayed)', '١/٨ تحلل'], ['3/4 (75% decayed)', '٣/٤ تحلل'], ['1/3 (33.3% decayed)', 'ثلث تحلل']], 'After 3 half-lives, (1/2)³ = 1/8 remains undecayed, meaning 1 − 1/8 = 7/8 has already decayed!', 'بعد ٣ فترات يتبقى الثُمن (١/٨) دون تحلل، وبالتالي فإن الجزء الذي تحلل بالفعل هو ٧/٨ (٨٧٫٥٪).', ['Read carefully: asked for DECAYED fraction, not remaining fraction!', 'اقرأ بدقة: المطلوب الجزء الذي تحلل بالفعل لا المتبقي.', '1 − (1/2)³ = 7/8.']],
    ['medium', 'Why does an unstable carbon-14 nucleus inside a fossil decay smoothly at predictable half-life rates unaffected by boiling, freezing, or acid dissolution?', 'لماذا لا يتأثر معدل التحلل الإشعاعي لعينة كربون-١٤ بالتسخين الشديد أو التجميد أو التفاعلات الكيميائية؟', 'Radioactive decay originates inside the deep nuclear core shielded completely from outer electron-shell chemistry and thermal collisions', 'لأن التحلل الإشعاعي ظاهرة نووية بحتة في عمق النواة المحمية تماماً عن تفاعلات الأغلفة الإلكترونية والحرارة المعتادة', [['Acid shields neutrons from alpha emission', 'الأحماض تحمي النواة'], ['Carbon-14 molecules do not absorb heat', 'لا يمتص الحرارة'], ['Radioactivity occurs only at 0 °C', 'يحدث عند الصفر فقط']], 'Thermal/chemical energies (~0.03–5 eV) are millions of times too weak to disturb nuclear energy barriers (~MeV).', 'الطاقات الكيميائية والحرارية لا تتجاوز بضعة إلكترون فولت، وهي أضعف بملايين المرات من التأثير على مستويات النواة.', ['Compare chemical/thermal eV scale vs nuclear MeV scale.', 'قارن طاقة التفاعلات الكيميائية (eV) بطاقة النواة (MeV).', 'Radioactive half-life is an invariant nuclear clock.']],
    ['medium', 'In Bohr’s model of the hydrogen atom, how do the angular momentum L and orbital radius r change as an electron jumps from n = 1 up to n = 3?', 'في نموذج بور لذرة الهيدروجين، كيف يتغير الزخم الزاوي L ونصف قطر المدار r عند انتقال الإلكترون من n = 1 إلى n = 3؟', 'Angular momentum triples (3×) while orbital radius grows nine-fold (9×)', 'يتضاعف الزخم الزاوي ٣ مرات بينما يتسع نصف القطر ٩ مرات', [['Both triple (3×)', 'يتضاعفان ٣ مرات'], ['Radius triples while angular momentum grows nine-fold', 'القطر ٣ مرات والزخم ٩ مرات'], ['Radius drops to one-ninth', 'ينخفض القطر للتسع']], 'Bohr quantized angular momentum L_n = n ħ (linear in n) while orbital radius scales as r_n = n² a₀ (quadratic in n).', 'يتكمم الزخم الزاوي خطياً مع رقم المدار \\(n\\hbar\\)، بينما يتناسب نصف قطر المدار مع مربع رقم المدار \\(n^2 r_1\\).', ['Check L_n ∝ n vs r_n ∝ n².', 'قارن اعتماد الزخم الزاوي على n باعتماد نصف القطر على n².', '3× for L; 3² = 9× for radius!']],
    ['medium', 'Why does Compton scattering of X-rays off free electrons prove that photons carry linear momentum p = h / λ even though photons have zero rest mass?', 'لماذا يثبت تشتت كومبتون للأشعة السينية عن الإلكترونات الحرة أن الفوتونات تحمل زخماً خطياً رغم أن كتلتها السكونية صفر؟', 'Scattered X-rays emerge at longer wavelength (lower energy/momentum) matching elastic billiard-like momentum conservation with the recoiling electron', 'لأن الأشعة السينية المشتتة تخرج بطول موجي أطول بفقدان طاقة وزخم مطابقين لقوانين التصادم المرن وحفظ الزخم مع الإلكترون المرتد', [['X-rays stop moving completely upon hitting electrons', 'تتوقف الأشعة السينية تماماً'], ['Electrons turn into X-ray photons after collision', 'تتحول الإلكترونات لفوتونات'], ['Wavelength shrinks shorter after bouncing off electrons', 'يقصر الطول الموجي بعد التصادم']], 'Only a particle collision conserving both relativistic energy and vector momentum p = h/λ explains the angle-dependent wavelength shift Δλ = (h/m_e c)(1 − cos θ).', 'تفسير استطالة الطول الموجي للفوتون المشتت بدلالة زاوية التشتت يتطلب معاملة الفوتون كجسيم يحمل زخماً \\(h/\\lambda\\).', ['Connect longer scattered λ to lost photon energy & momentum given to electron.', 'اربط زيادة الطول الموجي المشتت بنقل طاقة وزخم إلى الإلكترون.', 'Δλ > 0 confirms photon momentum!']],
    ['medium', 'Which fundamental principle explains why a cold metal wire emits only faint red light at 800 °C but glows bright white-blue above 6,000 K?', 'ما القانون الإشعاعي الذي يفسر تحول توهج جسم ساخن من الأحمر الخافت عند ٨٠٠°م إلى الأبيض المزرق عند ٦٠٠٠ كلفن؟', 'Wien’s Displacement Law (λ_peak T = constant) shifts peak emission to shorter higher-frequency wavelengths as T rises', 'قانون فين للإزاحة الذي يزيح ذروة الطيف نحو أطوال موجية أقصر وترددات أعلى كلما ارتفعت الحرارة المطلقة', [['Doppler blue-shift from hot expanding metal', 'انزياح دوبلر لتمدد المعدن'], ['Bohr orbital ionization of iron vapor', 'تأين بخار الحديد'], ['Rutherford alpha emission', 'انبعاث ألفا']], 'Planck blackbody radiation shifts peak wavelength inversely with Kelvin temperature (λ_peak ∝ 1/T) while total radiated power climbs as T⁴ (Stefan-Boltzmann).', 'كلما ارتفعت درجة الحرارة انزاحت قمة المنحنى الإشعاعي نحو الأطوال الموجية الأقصر (الأزرق) وزادت الشدة الكلية مع الأس الرابع للحرارة.', ['Recall Wien’s law λ_max ∝ 1 / T.', 'استحضر قانون فين \\(\\lambda_{max} T = \\text{const}\\).', 'Hotter blackbody → shorter peak λ.']],
    ['medium', 'A relativistic rocket moving at 0.8c fires a laser pulse straight forward. What speed does a stationary space station measure for that laser light?', 'صاروخ ينطلق بسرعة نسبية ٠٫٨c يطلق نبضة ليزر مباشرة للأمام. ما سرعة ضوء الليزر التي ترصدها محطة فضاء ساكنة؟', 'Exactly c (1.0c)', 'تساوي c تماماً (1.0c)', [['1.8c', '1.8c'], ['0.2c', '0.2c'], ['0.8c', '0.8c']], 'Light speed in vacuum is universally c regardless of source motion; the laser pulse is instead Doppler blue-shifted in frequency.', 'سرعة الضوء في الفراغ ثابتة عند c ولا تُجمع مع سرعة الصاروخ؛ وإنما يظهر أثر الحركة في انزياح تردد الليزر نحو الأزرق.', ['Remember Einstein’s light-speed invariance postulate.', 'تذكر ثبات سرعة الضوء لكل المراقبين القصوريين.', 'Wave speed stays c; frequency blue-shifts.']],
    ['medium', 'Why are heavy nuclear elements beyond Iron-56 (such as Uranium-235) less tightly bound per nucleon than medium-mass Iron-56?', 'لماذا تكون طاقة الربط لكل نيوكليون في الأنوية الثقيلة جداً كاليورانيوم-٢٣٥ أقل منها في العناصر المتوسطة كالحديد-٥٦؟', 'Long-range Coulomb proton repulsion accumulates across the wide nucleus while short-range strong attraction saturates on nearest neighbors', 'لأن التنافر الكهربائي طويل المدى يتراكم بين كل البروتونات داخل النواة الكبيرة بينما تقتصر القوة النووية القوية على الجيران المباشرين فقط', [['Neutrons repel each other inside Uranium', 'تتنافر النيوترونات معاً'], ['Uranium has fewer neutrons than protons', 'اليورانيوم يملك نيوترونات أقل'], ['Strong nuclear force switches off above Z = 50', 'تنعدم القوة النووية فوق ٥٠']], 'Short-range strong attraction saturates once nucleons are fully surrounded, whereas every added proton repels ALL other protons across the whole nucleus.', 'تتشبع القوة النووية بمجاورة عدد محدود من النيوكليونات، أما التنافر الكهربائي فيجمع تأثير كل البروتونات عبر النواة كلها.', ['Contrast short-range strong saturation vs long-range Coulomb sum.', 'قارن قصر مدى القوة النووية بامتداد التنافر الكهربائي.', 'Explains why heavy nuclei release energy by fissioning toward Fe-56!']],
    ['medium', 'How does an electron’s relativistic total energy E = γ m c² behave as its speed approaches the speed of light c?', 'كيف تتغير الطاقة الكلية النسبية لإلكترون \\(E = \\gamma m c^2\\) كلما اقتربت سرعته من سرعة الضوء c؟', 'Total energy grows without bound toward infinity as γ → ∞, forbidding any massive particle from reaching speed c', 'تتزايد الطاقة الكلية بلا حدود نحو اللانهاية مما يمنع أي جسم ذي كتلة سكونية من بلوغ سرعة الضوء c', [['Energy plateaus flat at m c²', 'تثبت عند \\(mc^2\\)'], ['Energy reaches 2 m c² cleanly at v = c', 'تصل إلى \\(2mc^2\\) عند c'], ['Mass disappears right at 0.99c', 'تتلاشى الكتلة عند ٠٫٩٩c']], 'Since γ = 1/√(1 − v²/c²) diverges toward +∞ as v → c, accelerating any nonzero rest mass to c would demand infinite energy.', 'بما أن معامل لورنتز يؤول إلى اللانهاية عند الاقتراب من سرعة الضوء، فيستحيل تزويد جسم ذي كتلة بطاقة لا نهائية لبلوغها.', ['Check γ = 1 / sqrt(1 − v²/c²) as v → c.', 'تأمل قيمة معامل لورنتز كلما اقترب المقام من الصفر.', 'Infinite work needed → speed c is unreachable for mass > 0.']],
    ['medium', 'What happens to a hydrogen emission line when a distant galaxy races rapidly AWAY from Earth at relativistic speeds?', 'ماذا يحدث لخطوط الطيف المنبعثة من مجرة بعيدة تبتعد عن الأرض بسرعة كبيرة؟', 'All spectral lines shift toward LONGER wavelengths (cosmological redshift)', 'تنزاح جميع الخطوط الطيفية نحو أطوال موجية أطول (انزياح نحو الأحمر)', [['All lines shift toward shorter ultraviolet wavelengths', 'تنزاح نحو الأزرق'], ['Lines double in intensity while wavelength stays fixed', 'يثبت الطول الموجي وتزيد الشدة'], ['Spectral lines merge into one continuous white band', 'تندمج في طيف متصل']], 'Receding sources stretch electromagnetic wavefront spacing, lowering observed frequency and shifting emission lines toward the red end.', 'ابتعاد المجرة يمدد المسافة بين جبهات الموجة الضوئية فيزداد الطول الموجي المرصود نحو الطرف الأحمر للطيف.', ['Recall optical Doppler redshift for receding galaxies.', 'تذكر تأثير دوبلر الضوئي للمصادر المبتعدة.', 'Moving away → longer λ (redder).']],
    ['medium', 'Which subatomic particle emission leaves BOTH mass number A AND atomic number Z unchanged while releasing nuclear energy?', 'أي انبعاث إشعاعي يترك كلّاً من العدد الكتلي A والعدد الذري Z ثابتين تماماً؟', 'Gamma photon (γ) emission', 'انبعاث أشعة جاما (γ)', [['Alpha (α) decay', 'اضمحلال ألفا'], ['Beta-minus (β⁻) decay', 'بيتا السالب'], ['Positron (β⁺) decay', 'بيتا الموجب']], 'Gamma emission de-excites an excited nuclear state without altering proton or neutron counts.', 'فوتون جاما يخفض طاقة الإثارة النووية فقط دون تغيير عدد البروتونات أو النيوترونات.', ['Look for massless, chargeless nuclear radiation.', 'ابحث عن الإشعاع عديم الشحنة والكتلة.', 'γ = pure EM photon from nucleus.']],
    ['hard', 'In a double-slit experiment fired ONE ELECTRON AT A TIME onto a phosphor screen, what appears after 50,000 individual electrons land?', 'في تجربة الشق المزدوج عند إطلاق إلكترون واحد تلو الآخر نحو شاشة كاشفة، ماذا يظهر بعد وصول ٥٠٬٠٠٠ إلكترون منفرد؟', 'A crisp alternating interference fringe pattern emerges dot by dot, showing each single electron interfered with itself as a probability wave', 'تظهر أهداب تداخل متناوبة واضحة نقطة بنقطة، مما يثبت أن كل إلكترون مفرد تداخل مع نفسه كموجة احتمال', [['Two bright single-slit Gaussian mounds with no interference', 'حزمتان فقط دون أهداب تداخل'], ['A completely uniform flat wash across the entire screen', 'توزيع متجانس بلا أهداب'], ['All electrons bounce backward off the slits', 'ترتد كلها للخلف']], 'Each electron hits at one localized spot yet its arrival probability follows |ψ₁ + ψ₂|², building full wave interference fringes cumulatively.', 'يصل كل إلكترون كنقطة محددة لكن احتمالية وصوله تتبع تراكب الدالة الموجية عبر الشقين معاً فترتسم أهداب التداخل.', ['Quantum wave-particle duality operates even for single quanta.', 'ازدواجية الموجة والجسيم تتحقق حتى للجسيم الواحد المنفرد.', 'Single electrons build interference fringes over time!']],
    ['hard', 'Now place a "which-slit" detector right behind one slit to measure which slit each electron actually goes through. What happens to the interference fringes?', 'الآن وُضع كاشف خلف أحد الشقين لتحديد أي شق يعبره كل إلكترون بالضبط. ماذا يحدث لأهداب التداخل؟', 'The interference fringes VANISH completely, leaving only the sum of two plain single-slit bands', 'تختفي أهداب التداخل تماماً ويتبقى مجموع حزمتي حيود الشقين منفصلتين فقط', [['Interference fringes grow twice as sharp', 'تصبح الأهداب أوضح مرتين'], ['Fringes invert bright and dark positions', 'تنقلب الأهداب المضيئة والمظلمة'], ['Electrons cease passing through the slits', 'تتوقف الإلكترونات عن المرور']], 'Acquiring which-path information collapses/entangles the spatial superposition between slits, destroying phase coherence.', 'معرفة المسار المحدد تلغي التراكب الكمي بين الشقين وتُذهب التماسك الطوري فينعدم التداخل.', ['Wave coherence requires indistinguishable paths.', 'بقاء التداخل يشترط عدم رصد المسار المحدد.', 'Which-way measurement destroys interference!']],
    ['hard', 'Why can a stationary free neutron decay spontaneously (n → p + e⁻ + ν̄_e), whereas a stationary free proton CANNOT decay into a neutron in empty space?', 'لماذا يتحلل النيوترون الحر تلقائياً بينما يستحيل تحلل البروتون الحر الساكن تلقائياً إلى نيوترون في الفراغ؟', 'Because a free neutron is slightly MORE massive (~1.3 MeV/c²) than a proton + electron, making n → p energetically downhill while p → n violates energy conservation', 'لأن كتلة النيوترون الحر أكبر قليلاً من كتلة البروتون والإلكترون معاً، فالتحلل نحو البروتون يطلق طاقة بينما العكس مستحيل تلقائياً لعدم كفاية الطاقة', [['Because protons lack quarks inside them', 'لأن البروتون بلا كواركات'], ['Because neutrons have positive electric charge', 'النيوترون موجب الشحنة'], ['Because weak nuclear force forbids proton interactions', 'القوة الضعيفة تمنعه']], 'Isolated spontaneous decays require initial rest mass to exceed total product rest mass; m_n (939.57 MeV) > m_p (938.27 MeV) + m_e (0.511 MeV).', 'التحلل التلقائي لا يحدث إلا نحو نواتج مجموع كتلها أقل من كتلة الجسيم الأصلي لحفظ الطاقة الكلية.', ['Compare rest mass-energy of neutron (939.6 MeV) vs proton (938.3 MeV).', 'قارن كتلة السكون للنيوترون مع البروتون.', 'm_n > m_p + m_e allows n decay; forbids isolated p decay!']],
    ['hard', 'According to Einstein’s photoelectric equation, why can even an intense low-frequency radio transmitter running at 1,000,000 Watts fail to eject a single electron from zinc?', 'لماذا يعجز جهاز إرسال راديوي قدراته مليون واط بتردد منخفض جداً عن تحرير إلكترون واحد من صفيحة خارصين؟', 'Individual radio photons carry micro-eV energies vastly smaller than zinc’s ~4.3 eV work function, and electrons cannot save up multiple photons sequentially', 'لأن طاقة الفوتون الراديوي المفرد ضئيلة جداً مقارنة بدالة شغل الخارصين، والإلكترون لا يدّخر طاقة فوتونات متعددة متتالية', [['Radio waves bounce harmlessly off zinc nuclei', 'ترتد عن النواة'], ['High wattage ionizes surrounding air first', 'تؤين الهواء أولاً'], ['Zinc reflects all frequencies below X-rays', 'يعكس كل الترددات']], 'Electrons inside metal dissipate sub-threshold collisions into lattice phonons in femtoseconds, requiring a SINGLE photon with hf ≥ φ.', 'يفقد الإلكترون أي طاقة ضئيلة بالتصادمات الحرارية في أجزاء من الفيمتو ثانية قبل وصول فوتون آخر، لذا يشترط فوتوناً واحداً بطاقة تكفي دالة الشغل.', ['Compare single radio photon E ~ 10⁻⁶ eV vs zinc φ ~ 4.3 eV.', 'قارن طاقة فوتون الراديو الواحد بدالة شغل الخارصين.', 'Power raises photon count, NOT energy per photon!']],
    ['hard', 'What is the maximum number of DIFFERENT photon emission wavelengths possible when a large sample of hydrogen atoms starts excited in state n = 4 and cascades to n = 1?', 'ما أقصى عدد ممكن من الأطوال الموجية الطيفية المختلفة المنبعثة عند عودة مجموعة كبيرة من ذرات الهيدروجين المثارة في المستوى n = 4 نحو المستوى الأرضي n = 1؟', '6 distinct spectral lines (4→3, 4→2, 4→1, 3→2, 3→1, 2→1)', '٦ خطوط طيفية مختلفة', [['3 spectral lines', '٣ خطوط فقط'], ['4 spectral lines', '٤ خطوط فقط'], ['12 spectral lines', '١٢ خطاً']], 'Any pair chosen from the 4 levels emits a unique jump: C(4, 2) = 4(4−1)/2 = 6 distinct lines across Lyman, Balmer, and Paschen series.', 'كل زوج من المستويات الأربعة يعطي انتقالاً مختلفاً: \\(4\\times 3 / 2 = 6\\) خطوط طيفية مميزة.', ['Count all distinct downward transitions among n = 4, 3, 2, 1.', 'احسب عدد التوافيق الممكنة لاختيار مستويين من ٤ مستويات.', 'n(n−1)/2 = 4×3/2 = 6.']],
    ['hard', 'Why does pair production (turning one high-energy gamma photon into an electron + positron) NEVER happen in completely empty vacuum far from any atomic nucleus?', 'لماذا لا يحدث إنتاج الأزواج (تحول فوتون جاما واحد إلى إلكترون وبوزيترون) أبداً في الفراغ التام بعيداً عن أي نواة ذرية مجاورة؟', 'A lone photon cannot conserve BOTH relativistic energy and relativistic momentum simultaneously without a nearby heavy nucleus absorbing recoil momentum', 'لأنه يستحيل حفظ كل من الطاقة الكلية والزخم الكلي معاً لفوتون وحيد في الفراغ دون وجود نواة ثقيلة تمتص ارتداد الزخم', [['Empty vacuum lacks electric charge to form positrons', 'الفراغ يفتقر للشحنة'], ['Gamma photons travel too slowly in empty vacuum', 'جاما أبطأ في الفراغ'], ['Positrons vanish instantly unless inside gold', 'تتلاشى خارج الذهب']], 'Energy conservation gives E_γ = 2 γ m c² while momentum conservation gives p_γ = E_γ/c = 2 γ m v < 2 γ m c² (since v < c)—an algebraic contradiction unless a nearby nucleus takes recoil momentum!', 'مقارنة معادلتي حفظ الطاقة والزخم لفوتون واحد تُظهر استحالة تساويهما معاً لكون سرعة الجسيمات دون c، لذا لا بد من نواة مجاورة تتلقى الزخم الفائض.', ['Check E_γ / c vs 2 γ m v when v < c.', 'قارن زخم الفوتون بزخم الزوج الناتج عندما تكون السرعة أقل من c.', 'Recoil nucleus balances momentum at negligible energy cost!']],
    ['hard', 'An electron and a proton are accelerated to the EXACT SAME kinetic energy (non-relativistic). Which particle has the LONGER de Broglie wavelength?', 'تُسرَّع إلكترون وبروتون إلى الطاقة الحركية غير النسبية نفسها تماماً. أيهما يمتلك طولاً موجياً لدي برولي أطول؟', 'The lighter ELECTRON has a ~43× longer de Broglie wavelength (λ = h / √(2 m K))', 'الإلكترون الأخف يمتلك طولاً موجياً أطول بنحو ٤٣ مرة', [['The heavier proton has longer wavelength', 'البروتون الأثقل أطول موجياً'], ['Both have the exact same wavelength because kinetic energies match', 'يتساويان تماماً لتساوي الطاقة'], ['Neither particle has a wavelength once accelerated', 'لا يمتلكان موجة بعد التسريع']], 'At identical K, momentum p = √(2 m K) is smaller for lighter mass m; hence λ = h/p is √(1836) ≈ 42.8× longer for the electron.', 'عند تساوي الطاقة الحركية يكون زخم الجسيم الأخف أصغر بجذر نسبة الكتلتين، وبالتالي يكون طوله الموجي أطول بنحو ٤٣ ضعفاً.', ['Substitute p = sqrt(2 m K) into λ = h / p.', 'عوض بالزخم بدلالة الكتلة والطاقة الحركية في علاقة دي برولي.', 'Smaller m → smaller p → longer λ!']],
    ['hard', 'In special relativity, an astronaut travels out to a star 10 light-years away at 0.8c and returns at 0.8c while her twin stays home on Earth. Who ages LESS and why?', 'في مفارقة التوأم النسبية، يسافر رائد فضاء إلى نجم على بُعد ١٠ سنوات ضوئية بسرعة ٠٫٨c ثم يعود بينما يبقى توأمه على الأرض. أيهما يكون أصغر سناً عند العودة ولماذا؟', 'The traveling astronaut ages LESS because turning around breaks inertial symmetry (switching frames at the star)', 'يكون الرائد المسافر أصغر سناً لأن عكس اتجاهه عند النجم للعودة يكسر التماثل بين المرجعين القصوريين', [['Both twins age identically by symmetry', 'يتساويان في العمر تماماً'], ['The Earth twin ages less due to gravity', 'التوأم الأرضي أصغر سناً'], ['Traveling twin ages faster during return trip', 'يتقدم المسافر عمراً أثناء العودة']], 'Unlike the stay-at-home twin in a single inertial frame, the astronaut must accelerate/decelerate to reverse velocity, creating an unambiguous proper-time deficit (15 yr vs 25 yr!).', 'التوأم الأرضي بقي في إطار قصوري واحد، بينما غيّر المسافر إطاره بالتسارع عند الدوران فمر عليه زمن ذاتي أقل.', ['Identify which twin stays in ONE single inertial frame vs switches inertial frames.', 'أي التوأمين بقي في إطار مرجعي قصوري واحد طوال الرحلة؟', 'Turnaround acceleration breaks symmetry!']],
    ['hard', 'Why does Carbon-14 dating fail accurately on dinosaur fossils that are ~65 million years old?', 'لماذا لا يصلح التأريخ بالكربون-١٤ لتقدير أعمار أحافير الديناصورات التي يبلغ عمرها نحو ٦٥ مليون سنة؟', 'With t₁/₂ ≈ 5,730 years, over 11,000 half-lives have passed, leaving virtually zero measurable ¹⁴C atoms above background noise', 'لأن عمر نصف الكربون-١٤ نحو ٥٧٣٠ سنة فقط، وبعد عشرات الملايين من السنين تتلاشى نسبة الكربون المتبقي إلى الصفر تقريباً دون مستوى القياس', [['Dinosaurs lacked organic carbon inside bones', 'الديناصورات تخلو من الكربون'], ['Carbon-14 half-life speeds up after 1 million years', 'يتسرع التحلل بعد مليون سنة'], ['Rocks absorb cosmic rays and reset ¹⁴C', 'الصخور تعيد ضبط الساعة']], 'Radiocarbon dating works cleanly out to ~50,000–60,000 years (~10 half-lives); ancient fossils require long-lived isotopes like Uranium-Lead (t₁/₂ ~ 4.5 Gyr).', 'بعد نحو ٥٠–٦٠ ألف سنة تصبح كمية الكربون-١٤ المتبقية ضئيلة جداً يعجز القياس عن تمييزها، فتُستخدم نظائر أطول عمراً كاليورانيوم-رصاص.', ['Divide 65,000,000 yr by 5,730 yr half-life.', 'اقسم ٦٥ مليون سنة على عمر النصف القصير للكربون-١٤.', '(1/2)^11000 ≈ 0!']],
    ['hard', 'How can an electron inside a Scanning Tunneling Microscope (STM) cross a vacuum air gap whose potential barrier exceeds the electron’s kinetic energy?', 'كيف يعبر إلكترون في المجهر النفق الماسح فجوة فراغ يبلغ حاجز جهدها أعلى من طاقته الحركية؟', 'Quantum tunneling allows the electron’s wave function ψ to decay exponentially through the thin barrier with nonzero probability of emerging on the far side', 'عبر ظاهرة النفق الكمي حيث تمتد الدالة الموجية للإلكترون متضائلة داخل الحاجز الرقيق باحتمال غير صفري للظهور في الجانب الآخر', [['Electrons temporarily borrow infinite energy forever', 'يقترض الإلكترون طاقة لا نهائية'], ['Air molecules carry electrons across as sparks', 'تنقله جزيئات الهواء'], ['Vacuum lowers barrier potential to zero between metal tips', 'الفراغ يلغي الحاجز']], 'While classically forbidden (K < U), Schrödinger’s wave equation gives nonzero exponential penetration ψ ∝ e^(−κx) across nanometer gaps.', 'كلاسيكياً يرتد الجسيم، أما ميكانيكياً كمياً فتخترق الدالة الموجية الحاجز النانومتري باحتمال أسي حساس جداً للمسافة.', ['Connect STM nanometer current sensitivity to quantum wave-function tunneling.', 'اربط حساسية المجهر الماسح الفائقة بالنفق الكمي للدالة الموجية.', 'Exponential sensitivity to gap width images single atoms!']],
    ['hard', 'When a stationary nucleus emits an alpha particle, why does the light alpha particle fly off with roughly 98% of the released kinetic energy while the heavy daughter nucleus recoils slowly?', 'عندما تطلق نواة ثقيلة ساكنة جسيم ألفا، لماذا يأخذ جسيم ألفا الخفيف قرابة ٩٨٪ من الطاقة الحركية المتحررة بينما ترتد النواة الابنة الثقيلة ببطء شديد؟', 'Equal opposite momentum conservation forces K = p²/(2m) to split inversely with mass, handing nearly all energy to the far lighter alpha particle', 'لأن حفظ الزخم يفرض تساوي مقدار زخمي الناتجين؛ فتتوزع الطاقة الحركية \\(p^2/(2m)\\) عكسياً مع الكتلة لصالح جسيم ألفا الأخف كثيراً', [['Alpha particles carry negative potential mass', 'يحمل ألفا كتلة سالبة'], ['Daughter nucleus radiates away 98% as gamma rays immediately', 'الابنة تشعها كجاما'], ['Strong force pushes exclusively on alpha leaving daughter untouched', 'القوة تدفع ألفا وحده']], 'Since |p_α| = |p_daughter|, kinetic energy ratio K_α / K_d = M_d / m_α (~234/4 ≈ 58:1), giving ~98.3% of Q to the alpha particle!', 'تساوي الزخم يجعل طاقة جسيم ألفا أكبر بقدر نسبة كتلة الابنة إليه (نحو ٥٨ ضعفاً)، فيحمل قرابة ٩٨٪ من الطاقة.', ['Apply K = p² / (2m) at equal opposite momentum.', 'طبق \\(K = p^2/(2m)\\) عند تساوي مقدار الزخم.', 'Lighter recoil fragment takes nearly all kinetic energy!']],
    ['hard', 'What keeps a white dwarf star from collapsing completely under its own immense inward gravity once nuclear fusion fuel runs out?', 'ما الضغط الكمي الذي يمنع نجماً قزماً أبيض من الانهيار الكامل تحت جاذبيته الهائلة بعد نفاد وقوده النووي؟', 'Electron degeneracy pressure arising from the Pauli Exclusion Principle forbidding identical electrons from occupying the same quantum state', 'ضغط انحلال الإلكترونات الناتج عن مبدأ باولي للاستبعاد الذي يمنع وجود إلكترونين متماثلين في الحالة الكمية نفسها', [['Thermal gas pressure from leftover helium fusion', 'الضغط الحراري المستمر'], ['Electrostatic repulsion between iron nuclei alone', 'تنافر أنوية الحديد فقط'], ['Centrifugal spin lifting outer shells outward', 'الدوران السريع للنجم']], 'Squeezing electrons into cramped volume forces them into high-momentum quantum states (Pauli Exclusion), creating temperature-independent degeneracy support up to the Chandrasekhar limit.', 'ضغط الإلكترونات في حيز ضيق يجبرها على شغل مستويات طاقة وزخم مرتفعة وفق مبدأ باولي فتقاوم الانضغاط الجاذبي.', ['Connect white-dwarf stability to Pauli Exclusion Principle.', 'اربط استقرار القزم الأبيض بمبدأ باولي للاستبعاد للإلكترونات.', 'Quantum exclusion resists crushing beyond ~1.4 solar masses.']],
    ['hard', 'Why does a nuclear fission chain reaction in Uranium-235 require a water or graphite "moderator" around fuel rods?', 'لماذا تحتاج مفاعلات الانشطار النووي لليورانيوم-٢٣٥ إلى "مُهدئ" من الماء أو الجرافيت بين قضبان الوقود؟', 'To slow fast fission neutrons (~2 MeV) down to thermal energies (~0.025 eV) where ²³⁵U capture cross-section is hundreds of times higher', 'لإبطاء النيوترونات السريعة الناتجة عن الانشطار إلى طاقات حرارية بطيئة ترفع احتمالية أسرها وانشطار نوى ²³⁵U مئات المرات', [['To speed neutrons up past relativistic thresholds', 'لتسريع النيوترونات'], ['To absorb and eliminate all free neutrons permanently', 'لامتصاص كل النيوترونات'], ['To convert Uranium-235 directly into Plutonium fuel', 'لتحويله لبلوتونيوم']], 'Light hydrogen/carbon nuclei strip neutron kinetic energy efficiently via elastic collisions without capturing them, turning fast neutrons into slow thermal triggers.', 'تصادم النيوترونات السريعة مع أنوية خفيفة كالهيدروجين أو الكربون يبطئها بفعالية فتلتقطها أنوية اليورانيوم-٢٣٥ بسهولة أعلى بكثير.', ['Distinguish moderators (slow neutrons down) from control rods (absorb neutrons).', 'فرّق بين المهدئ (يبطئ النيوترون) وقضبان التحكم (تمتص النيوترون).', 'Thermal neutrons trigger ²³⁵U fission far more efficiently!']],
  ];
  pushConcepts(out, concepts, ['Quantum & Atomic', 'الكم والذرة', 'Relativity & Nuclear', 'النسبية والنووية'], 'E8');
  return finalizeChapter('est2phys-modern-nuclear', out);
}

function buildAllEst2Phys() {
  return [
    ...buildEst2Ch1(),
    ...buildEst2Ch2(),
    ...buildEst2Ch3(),
    ...buildEst2Ch4(),
    ...buildEst2Ch5(),
    ...buildEst2Ch6(),
    ...buildEst2Ch7(),
    ...buildEst2Ch8(),
  ];
}

module.exports = { buildAllEst2Phys };
