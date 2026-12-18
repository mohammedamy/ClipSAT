'use strict';

/**
 * Zero-Redundancy Schema v2 Bank Generator for AP Physics 1 (`apphys1`).
 * 8 Revised 2025–2026 College Board CED Units (incl. Unit 8 Fluids) × (160 MCQ + 8 Multi-Part FRQ) = 1,344 items.
 */

const { H, buildQuantFamily, buildUnitFrqs, makeSimplePart, makeDistinctFrqStem, makeDistinctConceptStem } = require('./ap_sci_bank_core');
const { domainMap } = H.loadDomainMap('apphys1');

const SYS = [
  ['low-friction dynamics cart', 'عربة ديناميكا قليلة الاحتكاك'],
  ['inclined Atwood pulley rig', 'نظام بكرة أتوود مائل'],
  ['composite flywheel rotor', 'حدافة دوارة مركبة'],
  ['helical steel spring oscillator', 'نابض فولاذي متذبذب'],
  ['ballistic pendulum catcher', 'بندول باليستي'],
  ['hydrostatic U-tube manometer', 'مانومتر أنبوبي هيدروستاتيكي'],
  ['Venturi nozzle flow pipe', 'أنبوب فنتوري لتدفق الموائع'],
  ['brass torsion beam', 'عارضة متوازنة نحاسية'],
  ['air-track elastic glider', 'منزلق هوائي مرن'],
  ['submerged aluminum buoy', 'عوامة ألمنيوم مغمورة'],
  ['conical string pendulum', 'بندول مخروطي بخيط'],
  ['calibrated force-plate sled', 'مزلقة لوحة قياس القوة'],
];

const ANGLES = [
  ['free-body diagram audit', 'تدقيق مخطط الجسم الحر'],
  ['energy-bar-chart analysis', 'تحليل مخطط الطاقة'],
  ['kinematic graph interpretation', 'تفسير الرسوم البيانية الحركية'],
  ['momentum conservation check', 'فحص حفظ الزخم'],
  ['rotational dynamics inquiry', 'استقصاء الديناميكا الدورانية'],
  ['oscillation phase diagnostics', 'تشخيص طور التذبذب'],
  ['fluid mechanics lab verification', 'تحقق مخبري في الموائع'],
  ['experimental uncertainty review', 'مراجعة الارتياب التجريبي'],
  ['limiting-case physical scaling', 'فحص الحالات الحدية'],
  ['qualitative-quantitative translation', 'الترجمة النوعية والكمية'],
];

const Q = {
  'apphys1-u1': [
    (i) => { const v0 = 4 + i * 2; const a = 2 + (i % 4); const t = 3 + (i % 4); const dx = v0 * t + 0.5 * a * t * t; return {
      ctxEn: `constant-acceleration track kinematics #${i + 1}`, ctxAr: `حركة بتسارع ثابت #${i + 1}`,
      bodyEn: `a cart starts at \\(v_0 = ${v0}\\,\\text{m/s}\\) and accelerates uniformly at \\(a = ${a}\\,\\text{m/s}^2\\) for \\(t = ${t}\\,\\text{s}\\)`,
      bodyAr: `تبدأ عربة بسرعة \\(${v0}\\,\\text{m/s}\\) وتتسارع بانتظام \\(${a}\\,\\text{m/s}^2\\) لمدة \\(${t}\\,\\text{s}\\)`,
      askEn: 'the total displacement \\(\\Delta x\\) in meters', askAr: 'الإزاحة الكلية بالمتر',
      val: dx, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${v0 * t * 2} + ${a * t * t}, 2)`),
      solEn: `\\(\\Delta x = v_0 t + \\tfrac{1}{2}at^2 = (${v0})(${t}) + \\tfrac{1}{2}(${a})(${t})^2 = ${dx}\\,\\text{m}\\).`, solAr: `الإزاحة تساوي \\(${dx}\\,\\text{m}\\).`,
      figure: i < 5 ? { type: 'plot', title: 'Velocity vs Time', xLabel: 't (s)', yLabel: 'v (m/s)', xl: [0, 8], yl: [0, 35], fns: [{ expr: `${v0}+${a}*x`, label: 'v(t)' }], pts: [{ x: t, y: v0 + a * t, label: `t=${t}s` }] } : undefined,
    }; },
    (i) => { const v0 = 10 + i * 2; const a = 2 + (i % 3); const dx = 20 + i * 5; const vf2 = v0 * v0 + 2 * a * dx; return {
      ctxEn: `time-independent speed-squared kinematics #${i + 1}`, ctxAr: `معادلة السرعة دون الزمن #${i + 1}`,
      bodyEn: `a sled enters a zone at \\(v_0 = ${v0}\\,\\text{m/s}\\) and accelerates at \\(a = ${a}\\,\\text{m/s}^2\\) over \\(\\Delta x = ${dx}\\,\\text{m}\\)`,
      bodyAr: `تدخل مزلقة بسرعة \\(${v0}\\,\\text{m/s}\\) وتتسارع بمقدار \\(${a}\\,\\text{m/s}^2\\) لمسافة \\(${dx}\\,\\text{m}\\)`,
      askEn: 'the squared final speed \\(v_f^2\\) in \\(\\text{m}^2/\\text{s}^2\\)', askAr: 'مربع السرعة النهائية',
      val: vf2, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${v0}**2 + 2*${a}*${dx})`),
      solEn: `\\(v_f^2 = v_0^2 + 2a\\Delta x = ${v0}^2 + 2(${a})(${dx}) = ${vf2}\\).`, solAr: `مربع السرعة النهائية \\(${vf2}\\).`,
    }; },
    (i) => { const vx = 6 + i * 2; const t = 2 + (i % 4); const R = vx * t; return {
      ctxEn: `horizontal cliff projectile range #${i + 1}`, ctxAr: `مدى مقذوف أفقي #${i + 1}`,
      bodyEn: `a steel sphere rolls horizontally off a lab bench at \\(v_x = ${vx}\\,\\text{m/s}\\) and stays airborne for \\(t = ${t}\\,\\text{s}\\)`,
      bodyAr: `تندفع كرة أفقياً بسرعة \\(${vx}\\,\\text{m/s}\\) وتبقى في الهواء \\(${t}\\,\\text{s}\\)`,
      askEn: 'the horizontal landing range \\(R\\) in meters', askAr: 'المدى الأفقي بالمتر',
      val: R, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${vx} * ${t})`),
      solEn: `\\(R = v_x t = (${vx})(${t}) = ${R}\\,\\text{m}\\).`, solAr: `المدى يساوي \\(${R}\\,\\text{m}\\).`,
    }; },
    (i) => { const t = 2 + (i % 5); const h = 5 * t * t; return {
      ctxEn: `free-fall vertical drop height #${i + 1}`, ctxAr: `ارتفاع السقوط الحر #${i + 1}`,
      bodyEn: `dropped from rest under \\(g = 10\\,\\text{m/s}^2\\), a sensor ball impacts after \\(t = ${t}\\,\\text{s}\\)`,
      bodyAr: `يسقط جسم من السكون تحت \\(g = 10\\,\\text{m/s}^2\\) ويصل الأرض بعد \\(${t}\\,\\text{s}\\)`,
      askEn: 'the release height \\(h\\) in meters', askAr: 'ارتفاع الإطلاق بالمتر',
      val: h, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(5 * ${t}**2)`),
      solEn: `\\(h = \\tfrac{1}{2}gt^2 = 5(${t})^2 = ${h}\\,\\text{m}\\).`, solAr: `الارتفاع \\(${h}\\,\\text{m}\\).`,
    }; },
    (i) => { const vy0 = 15 + i * 5; const tTop = Number((vy0 / 10).toFixed(1)); return {
      ctxEn: `vertical launch apex time #${i + 1}`, ctxAr: `زمن الوصول لأقصى ارتفاع #${i + 1}`,
      bodyEn: `a rocket launches straight up with initial vertical speed \\(v_{y0} = ${vy0}\\,\\text{m/s}\\) (\\(g = 10\\,\\text{m/s}^2\\))`,
      bodyAr: `ينطلق مقذوف رأسياً بسرعة \\(${vy0}\\,\\text{m/s}\\) تحت \\(g = 10\\,\\text{m/s}^2\\)`,
      askEn: 'the time to reach maximum altitude in seconds', askAr: 'زمن بلوغ القمة بالثانية',
      val: tTop, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${vy0}, 10)`),
      solEn: `\\(t_{\\text{top}} = v_{y0}/g = ${vy0}/10 = ${tTop}\\,\\text{s}\\).`, solAr: `زمن القمة \\(${tTop}\\,\\text{s}\\).`,
    }; },
    (i) => { const d1 = 60 + i * 10; const d2 = 40 + i * 10; const t1 = 4; const t2 = 6; const vAvg = (d1 + d2) / (t1 + t2); return {
      ctxEn: `two-leg average speed calculation #${i + 1}`, ctxAr: `السرعة المتوسطة لرحلة من مرحلتين #${i + 1}`,
      bodyEn: `a probe travels \\(${d1}\\,\\text{m}\\) in \\(4\\,\\text{s}\\) then \\(${d2}\\,\\text{m}\\) in \\(6\\,\\text{s}\\) along a straight track`,
      bodyAr: `يقطع مسبار \\(${d1}\\,\\text{m}\\) في 4 ثوانٍ ثم \\(${d2}\\,\\text{m}\\) في 6 ثوانٍ`,
      askEn: 'the overall average speed in m/s', askAr: 'السرعة المتوسطة الكلية',
      val: vAvg, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${d1} + ${d2}, 10)`),
      solEn: `\\(v_{\\text{avg}} = (${d1}+${d2})/10 = ${vAvg}\\,\\text{m/s}\\).`, solAr: `السرعة المتوسطة \\(${vAvg}\\).`,
    }; },
    (i) => { const vA = 12 + i * 2; const vB = 5 + (i % 5); const vRel = vA - vB; return {
      ctxEn: `relative velocity on parallel rails #${i + 1}`, ctxAr: `السرعة النسبية على مسارين متوازيين #${i + 1}`,
      bodyEn: `cart A moves east at \\(${vA}\\,\\text{m/s}\\) while cart B moves east at \\(${vB}\\,\\text{m/s}\\)`,
      bodyAr: `تتحرك العربة A شرقاً بسرعة \\(${vA}\\) والعربة B شرقاً بسرعة \\(${vB}\\)`,
      askEn: 'the speed of cart A relative to cart B in m/s', askAr: 'سرعة العربة A بالنسبة للعربة B',
      val: vRel, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${vA} - ${vB})`),
      solEn: `\\(v_{A/B} = ${vA} - ${vB} = ${vRel}\\,\\text{m/s}\\).`, solAr: `السرعة النسبية \\(${vRel}\\).`,
    }; },
    (i) => { const b = 4 + i; const h = 6 + (i % 5) * 2; const area = 0.5 * b * h; return {
      ctxEn: `triangular velocity-time graph displacement #${i + 1}`, ctxAr: `الإزاحة من مساحة منحنى السرعة والزمن #${i + 1}`,
      bodyEn: `a velocity-time graph forms a right triangle from rest to \\(v = ${h}\\,\\text{m/s}\\) over base \\(\\Delta t = ${b}\\,\\text{s}\\)`,
      bodyAr: `يشكّل منحنى السرعة والزمن مثلثاً قاعدته \\(${b}\\,\\text{s}\\) وارتفاعه \\(${h}\\,\\text{m/s}\\)`,
      askEn: 'the displacement from the area under the v-t graph (in m)', askAr: 'الإزاحة من المساحة تحت المنحنى',
      val: area, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${b} * ${h}, 2)`),
      solEn: `\\(\\Delta x = \\tfrac{1}{2}(${b})(${h}) = ${area}\\,\\text{m}\\).`, solAr: `الإزاحة \\(${area}\\,\\text{m}\\).`,
    }; },
  ],
  'apphys1-u2': [
    (i) => { const m1 = 1 + (i % 4); const m2 = 10 - m1; const a = Number((((m2 - m1) * 10) / 10).toFixed(1)); return {
      ctxEn: `vertical Atwood machine acceleration #${i + 1}`, ctxAr: `تسارع آلة أتوود الرأسية #${i + 1}`,
      bodyEn: `an ideal Atwood pulley links masses \\(m_1 = ${m1}\\,\\text{kg}\\) and \\(m_2 = ${m2}\\,\\text{kg}\\) (\\(g = 10\\,\\text{m/s}^2\\))`,
      bodyAr: `بكرة أتوود مثالية تربط كتلتين \\(${m1}\\,\\text{kg}\\) و\\(${m2}\\,\\text{kg}\\)`,
      askEn: 'the magnitude of system acceleration in \\(\\text{m/s}^2\\)', askAr: 'مقدار تسارع النظام',
      val: a, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational((${m2} - ${m1}) * 10, ${m1} + ${m2})`),
      solEn: `\\(a = (m_2-m_1)g/(m_1+m_2) = ${a}\\,\\text{m/s}^2\\).`, solAr: `التسارع يساوي \\(${a}\\).`,
      figure: i < 4 ? { type: 'table', headers: ['Mass 1 (kg)', 'Mass 2 (kg)', 'g (m/s^2)'], rows: [[`${m1}`, `${m2}`, '10']] } : undefined,
    }; },
    (i) => { const mList = [2, 4, 5, 8, 10, 2, 4, 5, 8, 10]; const m = mList[i]; const F = 30 + i * 6; const mu = 0.2; const fk = mu * m * 10; const a = Number(((F - fk) / m).toFixed(2)); return {
      ctxEn: `kinetic friction horizontal pull #${i + 1}`, ctxAr: `سحب كتلة مع احتكاك حركي #${i + 1}`,
      bodyEn: `a \\(${m}\\,\\text{kg}\\) block pulled horizontally by \\(F = ${F}\\,\\text{N}\\) slides with \\(\\mu_k = 0.2\\) (\\(g = 10\\,\\text{m/s}^2\\))`,
      bodyAr: `تُسحب كتلة \\(${m}\\,\\text{kg}\\) بقوة \\(${F}\\,\\text{N}\\) ومعامل احتكاك حركي \\(0.2\\)`,
      askEn: 'the horizontal acceleration in \\(\\text{m/s}^2\\)', askAr: 'التسارع الأفقي للكتلة',
      val: a, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${F} - 2*${m}, ${m})`),
      solEn: `\\(f_k = 0.2(${m})(10) = ${fk}\\,\\text{N}\\), so \\(a = (${F}-${fk})/${m} = ${a}\\,\\text{m/s}^2\\).`, solAr: `التسارع \\(${a}\\).`,
      figure: i < 4 ? { type: 'table', headers: ['Mass (kg)', 'Pull F (N)', 'μ_k'], rows: [[`${m}`, `${F}`, '0.2']] } : undefined,
    }; },
    (i) => { const m = 5 + i; const a = 2 + (i % 4); const N = m * (10 + a); return {
      ctxEn: `accelerating elevator apparent weight #${i + 1}`, ctxAr: `الوزن الظاهري في مصعد متسارع #${i + 1}`,
      bodyEn: `a \\(${m}\\,\\text{kg}\\) sensor rests on a scale inside an elevator accelerating upward at \\(a = ${a}\\,\\text{m/s}^2\\) (\\(g = 10\\,\\text{m/s}^2\\))`,
      bodyAr: `كتلة \\(${m}\\,\\text{kg}\\) على ميزان في مصعد يتسارع لأعلى بمقدار \\(${a}\\,\\text{m/s}^2\\)`,
      askEn: 'the normal force reading on the scale in newtons', askAr: 'قراءة القوة العمودية بالنيوتن',
      val: N, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${m} * (10 + ${a}))`),
      solEn: `\\(F_N = m(g + a) = ${m}(10 + ${a}) = ${N}\\,\\text{N}\\).`, solAr: `القوة العمودية \\(${N}\\,\\text{N}\\).`,
    }; },
    (i) => { const m = 2 + (i % 5); const v = 4 + i * 2; const r = [2, 4, 5, 2, 4, 5, 2, 4, 5, 2][i]; const Fc = Number(((m * v * v) / r).toFixed(1)); return {
      ctxEn: `uniform circular motion centripetal force #${i + 1}`, ctxAr: `القوة الجاذبة المركزية في حركة دائرية #${i + 1}`,
      bodyEn: `a \\(${m}\\,\\text{kg}\\) puck orbits at speed \\(v = ${v}\\,\\text{m/s}\\) on a horizontal circle of radius \\(r = ${r}\\,\\text{m}\\)`,
      bodyAr: `يدور قرص كتلته \\(${m}\\,\\text{kg}\\) بسرعة \\(${v}\\,\\text{m/s}\\) في دائرة نصف قطرها \\(${r}\\,\\text{m}\\)`,
      askEn: 'the required net centripetal force in newtons', askAr: 'القوة الجاذبة المركزية بالنيوتن',
      val: Fc, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${m} * ${v}**2, ${r})`),
      solEn: `\\(F_c = mv^2/r = (${m})(${v})^2/${r} = ${Fc}\\,\\text{N}\\).`, solAr: `القوة المركزية \\(${Fc}\\,\\text{N}\\).`,
    }; },
    (i) => { const mA = 2 + (i % 4); const mB = 10 - mA; const F = 12 * (i + 1); const T = Number(((F * mB) / 10).toFixed(2)); return {
      ctxEn: `two-block tension coupling on smooth floor #${i + 1}`, ctxAr: `قوة الشد بين كتلتين متصلتين #${i + 1}`,
      bodyEn: `a horizontal pull \\(F = ${F}\\,\\text{N}\\) drags front block \\(m_A = ${mA}\\,\\text{kg}\\) linked by string to rear block \\(m_B = ${mB}\\,\\text{kg}\\) on a frictionless surface`,
      bodyAr: `تسحب قوة \\(${F}\\,\\text{N}\\) كتلة أمامية \\(${mA}\\,\\text{kg}\\) متصلة بخلفية \\(${mB}\\,\\text{kg}\\) على سطح أملس`,
      askEn: 'the tension \\(T\\) in the connecting string (in N)', askAr: 'قوة الشد في الخيط بالنيوتن',
      val: T, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${F} * ${mB}, ${mA} + ${mB})`),
      solEn: `\\(T = m_B F/(m_A + m_B) = ${T}\\,\\text{N}\\).`, solAr: `قوة الشد \\(${T}\\,\\text{N}\\).`,
    }; },
    (i) => { const m = 4 + i * 2; const sinT = 0.6; const a = 6; const Fpar = Number((m * 10 * sinT).toFixed(0)); return {
      ctxEn: `frictionless 37-degree incline force component #${i + 1}`, ctxAr: `مركبة الوزن الموازية لسطح مائل #${i + 1}`,
      bodyEn: `a \\(${m}\\,\\text{kg}\\) crate rests on a frictionless ramp with \\(\\sin\\theta = 0.60\\) (\\(g = 10\\,\\text{m/s}^2\\))`,
      bodyAr: `صندوق كتلته \\(${m}\\,\\text{kg}\\) على منحدر أملس حيث \\(\\sin\\theta = 0.60\\)`,
      askEn: 'the downslope gravitational force component \\(mg\\sin\\theta\\) in newtons', askAr: 'مركبة الوزن الموازية للسطح بالنيوتن',
      val: Fpar, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${m} * 10 * 6, 10)`),
      solEn: `\\(F_{\\parallel} = mg\\sin\\theta = (${m})(10)(0.6) = ${Fpar}\\,\\text{N}\\).`, solAr: `المركبة الموازية \\(${Fpar}\\,\\text{N}\\).`,
    }; },
    (i) => { const k = 50 + i * 25; const x = 0.2 + (i % 4) * 0.1; const Fs = Number((k * x).toFixed(1)); return {
      ctxEn: `Hooke spring restoring force magnitude #${i + 1}`, ctxAr: `قوة الإرجاع في نابض هوك #${i + 1}`,
      bodyEn: `a spring of stiffness \\(k = ${k}\\,\\text{N/m}\\) is stretched by \\(x = ${x.toFixed(1)}\\,\\text{m}\\)`,
      bodyAr: `نابض ثابته \\(${k}\\,\\text{N/m}\\) يُستطال بمقدار \\(${x.toFixed(1)}\\,\\text{m}\\)`,
      askEn: 'the restoring spring force magnitude in newtons', askAr: 'مقدار قوة الإرجاع بالنيوتن',
      val: Fs, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${k} * ${Math.round(x * 10)}, 10)`),
      solEn: `\\(|F_s| = kx = (${k})(${x.toFixed(1)}) = ${Fs}\\,\\text{N}\\).`, solAr: `قوة الإرجاع \\(${Fs}\\,\\text{N}\\).`,
    }; },
    (i) => { const mu = 0.25 + (i % 4) * 0.15; const r = 20 + i * 5; const v2 = Number((mu * 10 * r).toFixed(1)); return {
      ctxEn: `unbanked curve maximum safe speed-squared #${i + 1}`, ctxAr: `أقصى مربع سرعة على منعطف أفقي #${i + 1}`,
      bodyEn: `a car rounds a flat turn of radius \\(r = ${r}\\,\\text{m}\\) with static friction \\(\\mu_s = ${mu.toFixed(2)}\\) (\\(g = 10\\,\\text{m/s}^2\\))`,
      bodyAr: `تلتف سيارة على منعطف أفقي نصف قطره \\(${r}\\,\\text{m}\\) بمعامل احتكاك سكوني \\(${mu.toFixed(2)}\\)`,
      askEn: 'the maximum safe speed-squared \\(v_{\\max}^2 = \\mu_s g r\\) in \\(\\text{m}^2/\\text{s}^2\\)', askAr: 'مربع السرعة القصوى الآمنة',
      val: v2, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(mu * 100)} * 10 * ${r}, 100)`),
      solEn: `\\(v_{\\max}^2 = \\mu_s g r = (${mu.toFixed(2)})(10)(${r}) = ${v2}\\).`, solAr: `مربع السرعة القصوى \\(${v2}\\).`,
    }; },
  ],
  'apphys1-u3': [
    (i) => { const m = 2 + (i % 5); const v = 4 + i * 2; const ke = 0.5 * m * v * v; return {
      ctxEn: `translational kinetic energy computation #${i + 1}`, ctxAr: `حساب الطاقة الحركية الانتقالية #${i + 1}`,
      bodyEn: `a \\(${m}\\,\\text{kg}\\) glider moves along a horizontal air track at \\(v = ${v}\\,\\text{m/s}\\)`,
      bodyAr: `يتحرك منزلق كتلته \\(${m}\\,\\text{kg}\\) بسرعة \\(${v}\\,\\text{m/s}\\)`,
      askEn: 'the translational kinetic energy in joules', askAr: 'الطاقة الحركية بالجول',
      val: ke, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${m} * ${v}**2, 2)`),
      solEn: `\\(K = \\tfrac{1}{2}mv^2 = \\tfrac{1}{2}(${m})(${v})^2 = ${ke}\\,\\text{J}\\).`, solAr: `الطاقة الحركية \\(${ke}\\,\\text{J}\\).`,
    }; },
    (i) => { const F = 20 + i * 5; const d = 4 + (i % 5); const cosT = 0.8; const W = Number((F * d * cosT).toFixed(1)); return {
      ctxEn: `angled-force mechanical work #${i + 1}`, ctxAr: `الشغل الميكانيكي لقوة مائلة #${i + 1}`,
      bodyEn: `a constant force \\(F = ${F}\\,\\text{N}\\) with \\(\\cos\\theta = 0.80\\) pulls a crate across \\(d = ${d}\\,\\text{m}\\)`,
      bodyAr: `تسحب قوة \\(${F}\\,\\text{N}\\) حيث \\(\\cos\\theta = 0.80\\) صندوقاً لمسافة \\(${d}\\,\\text{m}\\)`,
      askEn: 'the mechanical work done by the force in joules', askAr: 'الشغل المبذول بالجول',
      val: W, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${F} * ${d} * 8, 10)`),
      solEn: `\\(W = Fd\\cos\\theta = (${F})(${d})(0.80) = ${W}\\,\\text{J}\\).`, solAr: `الشغل المبذول \\(${W}\\,\\text{J}\\).`,
    }; },
    (i) => { const k = 100 + i * 50; const x = 0.2 + (i % 4) * 0.2; const Us = Number((0.5 * k * x * x).toFixed(1)); return {
      ctxEn: `elastic potential energy in compressed launcher #${i + 1}`, ctxAr: `طاقة الوضع المرونية في نابض مضغوط #${i + 1}`,
      bodyEn: `a launcher spring (\\(k = ${k}\\,\\text{N/m}\\)) is compressed by \\(x = ${x.toFixed(1)}\\,\\text{m}\\)`,
      bodyAr: `يُضغط نابض ثابته \\(${k}\\,\\text{N/m}\\) بمقدار \\(${x.toFixed(1)}\\,\\text{m}\\)`,
      askEn: 'the stored elastic potential energy \\(U_s\\) in joules', askAr: 'طاقة الوضع المرونية بالجول',
      val: Us, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${k} * ${Math.round(x * 10)}**2, 200)`),
      solEn: `\\(U_s = \\tfrac{1}{2}kx^2 = \\tfrac{1}{2}(${k})(${x.toFixed(1)})^2 = ${Us}\\,\\text{J}\\).`, solAr: `طاقة الوضع \\(${Us}\\,\\text{J}\\).`,
      figure: i < 5 ? { type: 'plot', title: 'Spring Potential Energy', xLabel: 'x (m)', yLabel: 'Us (J)', xl: [0, 1], yl: [0, 200], fns: [{ expr: `${0.5 * k}*x^2`, label: '0.5kx^2' }], pts: [{ x, y: Us, label: `x=${x.toFixed(1)}` }] } : undefined,
    }; },
    (i) => { const h = 5 * (i + 1); const v2 = 2 * 10 * h; return {
      ctxEn: `frictionless coaster speed-squared at bottom #${i + 1}`, ctxAr: `حفظ الطاقة الميكانيكية على مسار أملس #${i + 1}`,
      bodyEn: `a coaster starts from rest at vertical height \\(h = ${h}\\,\\text{m}\\) above a frictionless dip (\\(g = 10\\,\\text{m/s}^2\\))`,
      bodyAr: `تبدأ عربة من السكون من ارتفاع \\(${h}\\,\\text{m}\\) على مسار أملس`,
      askEn: 'the speed-squared \\(v^2\\) at the bottom in \\(\\text{m}^2/\\text{s}^2\\)', askAr: 'مربع السرعة عند القاع',
      val: v2, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(20 * ${h})`),
      solEn: `\\(v^2 = 2gh = 2(10)(${h}) = ${v2}\\).`, solAr: `مربع السرعة \\(${v2}\\).`,
    }; },
    (i) => { const F = 25 + i * 5; const v = 4 + (i % 5); const P = F * v; return {
      ctxEn: `instantaneous mechanical power delivery #${i + 1}`, ctxAr: `القدرة الميكانيكية اللحظية #${i + 1}`,
      bodyEn: `an electric winch exerts a constant parallel force \\(F = ${F}\\,\\text{N}\\) on a load moving at \\(v = ${v}\\,\\text{m/s}\\)`,
      bodyAr: `يبذل ونش قوة موازية \\(${F}\\,\\text{N}\\) على حمل يتحرك بسرعة \\(${v}\\,\\text{m/s}\\)`,
      askEn: 'the instantaneous power output in watts', askAr: 'القدرة اللحظية بالواط',
      val: P, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${F} * ${v})`),
      solEn: `\\(P = Fv = (${F})(${v}) = ${P}\\,\\text{W}\\).`, solAr: `القدرة تساوي \\(${P}\\,\\text{W}\\).`,
    }; },
    (i) => { const m = 2 + (i % 4); const h = 8 + i * 2; const loss = 15 + i * 5; const kf = m * 10 * h - loss; return {
      ctxEn: `nonconservative friction energy dissipation #${i + 1}`, ctxAr: `تبدد الطاقة الميكانيكية بالاحتكاك #${i + 1}`,
      bodyEn: `a \\(${m}\\,\\text{kg}\\) block slides from rest down height \\(h = ${h}\\,\\text{m}\\) while friction dissipates \\(${loss}\\,\\text{J}\\) (\\(g = 10\\,\\text{m/s}^2\\))`,
      bodyAr: `تنزلق كتلة \\(${m}\\,\\text{kg}\\) من ارتفاع \\(${h}\\,\\text{m}\\) مع تبدد \\(${loss}\\,\\text{J}\\) بالاحتكاك`,
      askEn: 'the kinetic energy at the bottom in joules', askAr: 'الطاقة الحركية عند القاع بالجول',
      val: kf, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${m} * 10 * ${h} - ${loss})`),
      solEn: `\\(K_f = mgh - |W_f| = ${m * 10 * h} - ${loss} = ${kf}\\,\\text{J}\\).`, solAr: `الطاقة الحركية \\(${kf}\\,\\text{J}\\).`,
    }; },
    (i) => { const W = 600 + i * 120; const t = 6 + (i % 4) * 2; const P = Number((W / t).toFixed(1)); return {
      ctxEn: `average motor lift power #${i + 1}`, ctxAr: `القدرة المتوسطة لرفع حمل #${i + 1}`,
      bodyEn: `a crane does \\(W = ${W}\\,\\text{J}\\) of work lifting steel beams in \\(\\Delta t = ${t}\\,\\text{s}\\)`,
      bodyAr: `تبذل رافعة شغلاً قدره \\(${W}\\,\\text{J}\\) خلال \\(${t}\\,\\text{s}\\)`,
      askEn: 'the average mechanical power in watts', askAr: 'القدرة المتوسطة بالواط',
      val: P, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${W}, ${t})`),
      solEn: `\\(P_{\\text{avg}} = W/\\Delta t = ${W}/${t} = ${P}\\,\\text{W}\\).`, solAr: `القدرة المتوسطة \\(${P}\\,\\text{W}\\).`,
    }; },
    (i) => { const k = 200; const m = 2; const v = 4 + i * 2; const x2 = Number(((m * v * v) / k).toFixed(2)); return {
      ctxEn: `block-spring stopping compression squared #${i + 1}`, ctxAr: `انضغاط النابض عند إيقاف كتلة #${i + 1}`,
      bodyEn: `a \\(2\\,\\text{kg}\\) block moving at \\(v = ${v}\\,\\text{m/s}\\) hits a frictionless spring (\\(k = 200\\,\\text{N/m}\\))`,
      bodyAr: `تصطدم كتلة \\(2\\,\\text{kg}\\) بسرعة \\(${v}\\,\\text{m/s}\\) بنابض ثابته \\(200\\,\\text{N/m}\\)`,
      askEn: 'the squared maximum compression \\(x_{\\max}^2\\) in \\(\\text{m}^2\\)', askAr: 'مربع أقصى انضغاط للنابض',
      val: x2, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${m} * ${v}**2, ${k})`),
      solEn: `\\(x_{\\max}^2 = mv^2/k = 2(${v})^2/200 = ${x2}\\,\\text{m}^2\\).`, solAr: `مربع الانضغاط \\(${x2}\\).`,
    }; },
  ],
  'apphys1-u4': [
    (i) => { const m1 = 2 + (i % 4); const v1 = 6 + i * 2; const m2 = 10 - m1; const vf = Number(((m1 * v1) / 10).toFixed(2)); return {
      ctxEn: `perfectly inelastic cart coupling #${i + 1}`, ctxAr: `تصادم غير مرن كلياً بين عربتين #${i + 1}`,
      bodyEn: `cart 1 (\\(m_1 = ${m1}\\,\\text{kg}\\), \\(v_1 = ${v1}\\,\\text{m/s}\\)) collides and sticks to stationary cart 2 (\\(m_2 = ${m2}\\,\\text{kg}\\))`,
      bodyAr: `تصطدم عربة \\(${m1}\\,\\text{kg}\\) بسرعة \\(${v1}\\,\\text{m/s}\\) بعربة ساكنة \\(${m2}\\,\\text{kg}\\) وتلتحمان`,
      askEn: 'the common post-collision speed in m/s', askAr: 'السرعة المشتركة بعد التصادم',
      val: vf, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${m1} * ${v1}, ${m1} + ${m2})`),
      solEn: `\\(v_f = m_1 v_1/(m_1+m_2) = ${vf}\\,\\text{m/s}\\).`, solAr: `السرعة المشتركة \\(${vf}\\).`,
    }; },
    (i) => { const F = 40 + i * 10; const dt = 0.2 + (i % 4) * 0.1; const J = Number((F * dt).toFixed(1)); return {
      ctxEn: `force-sensor impulse integration #${i + 1}`, ctxAr: `حساب الدفع من القوة والزمن #${i + 1}`,
      bodyEn: `an average net force \\(F_{\\text{avg}} = ${F}\\,\\text{N}\\) acts on a puck for \\(\\Delta t = ${dt.toFixed(1)}\\,\\text{s}\\)`,
      bodyAr: `تؤثر قوة متوسطة \\(${F}\\,\\text{N}\\) على قرص لمدة \\(${dt.toFixed(1)}\\,\\text{s}\\)`,
      askEn: 'the delivered linear impulse \\(J\\) in \\(\\text{N}\\cdot\\text{s}\\)', askAr: 'مقدار الدفع الخطي',
      val: J, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${F} * ${Math.round(dt * 10)}, 10)`),
      solEn: `\\(J = F_{\\text{avg}}\\Delta t = (${F})(${dt.toFixed(1)}) = ${J}\\,\\text{N}\\cdot\\text{s}\\).`, solAr: `الدفع يساوي \\(${J}\\).`,
    }; },
    (i) => { const m = 0.5; const v1 = 8 + i * 2; const v2 = 6 + (i % 5) * 2; const dp = Number((m * (v1 + v2)).toFixed(1)); return {
      ctxEn: `elastic wall rebound momentum change #${i + 1}`, ctxAr: `تغير الزخم عند الارتداد عن جدار #${i + 1}`,
      bodyEn: `a \\(0.5\\,\\text{kg}\\) ball hits a wall at \\(+${v1}\\,\\text{m/s}\\) and rebounds in the opposite direction at \\(-${v2}\\,\\text{m/s}\\)`,
      bodyAr: `تصطدم كرة \\(0.5\\,\\text{kg}\\) بجدار بسرعة \\(+${v1}\\) وترتد بالاتجاه المعاكس بسرعة \\(-${v2}\\)`,
      askEn: 'the magnitude of impulse \\(|\\Delta p|\\) in \\(\\text{kg}\\cdot\\text{m/s}\\)', askAr: 'مقدار التغير في الزخم',
      val: dp, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${v1} + ${v2}, 2)`),
      solEn: `\\(|\\Delta p| = m(v_1 + v_2) = 0.5(${v1} + ${v2}) = ${dp}\\).`, solAr: `مقدار تغير الزخم \\(${dp}\\).`,
    }; },
    (i) => { const m1 = 2 + (i % 3); const x1 = 1 + i; const m2 = 4 + (i % 3); const x2 = 7 + i; const xcm = Number(((m1 * x1 + m2 * x2) / (m1 + m2)).toFixed(2)); return {
      ctxEn: `two-particle center-of-mass coordinate #${i + 1}`, ctxAr: `إحداثي مركز الكتلة لجسيمين #${i + 1}`,
      bodyEn: `masses \\(m_1 = ${m1}\\,\\text{kg}\\) at \\(x_1 = ${x1}\\,\\text{m}\\) and \\(m_2 = ${m2}\\,\\text{kg}\\) at \\(x_2 = ${x2}\\,\\text{m}\\) lie on the x-axis`,
      bodyAr: `كتلة \\(${m1}\\,\\text{kg}\\) عند \\(${x1}\\,\\text{m}\\) وكتلة \\(${m2}\\,\\text{kg}\\) عند \\(${x2}\\,\\text{m}\\)`,
      askEn: 'the center-of-mass position \\(x_{\\text{cm}}\\) in meters', askAr: 'موضع مركز الكتلة بالمتر',
      val: xcm, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${m1}*${x1} + ${m2}*${x2}, ${m1} + ${m2})`),
      solEn: `\\(x_{\\text{cm}} = (${m1}(${x1}) + ${m2}(${x2}))/(${m1}+${m2}) = ${xcm}\\,\\text{m}\\).`, solAr: `مركز الكتلة \\(${xcm}\\,\\text{m}\\).`,
    }; },
    (i) => { const m1 = 2; const m2 = 6; const v1 = 6 + i * 3; const v2 = (m1 * v1) / m2; return {
      ctxEn: `spring-release recoil speed #${i + 1}`, ctxAr: `سرعة ارتداد عربتين بنابض مضغوط #${i + 1}`,
      bodyEn: `two stationary carts (\\(2\\,\\text{kg}\\) and \\(6\\,\\text{kg}\\)) push apart via an internal spring; the \\(2\\,\\text{kg}\\) cart leaves at \\(${v1}\\,\\text{m/s}\\)`,
      bodyAr: `تندفع عربتان ساكنتان \\(2\\,\\text{kg}\\) و\\(6\\,\\text{kg}\\) فتتحرك الصغرى بسرعة \\(${v1}\\,\\text{m/s}\\)`,
      askEn: 'the recoil speed of the \\(6\\,\\text{kg}\\) cart in m/s', askAr: 'سرعة ارتداد العربة الكبرى',
      val: v2, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${m1} * ${v1}, ${m2})`),
      solEn: `By zero total momentum, \\(v_2 = 2(${v1})/6 = ${v2}\\,\\text{m/s}\\).`, solAr: `سرعة الارتداد \\(${v2}\\).`,
    }; },
    (i) => { const Fmax = 40 + i * 20; const dt = 0.2 + (i % 4) * 0.1; const J = Number((0.5 * Fmax * dt).toFixed(1)); return {
      ctxEn: `triangular force-time pulse area #${i + 1}`, ctxAr: `الدفع من نبضة قوة مثلثية #${i + 1}`,
      bodyEn: `a bumper records a symmetric triangular impact peaking at \\(F_{\\max} = ${Fmax}\\,\\text{N}\\) over duration \\(\\Delta t = ${dt.toFixed(1)}\\,\\text{s}\\)`,
      bodyAr: `نبضة تصادم مثلثية ذروتها \\(${Fmax}\\,\\text{N}\\) ومدتها \\(${dt.toFixed(1)}\\,\\text{s}\\)`,
      askEn: 'the total impulse (triangle area) in \\(\\text{N}\\cdot\\text{s}\\)', askAr: 'الدفع الكلي من المساحة',
      val: J, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${Fmax} * ${Math.round(dt * 10)}, 20)`),
      solEn: `\\(J = \\tfrac{1}{2}F_{\\max}\\Delta t = ${J}\\,\\text{N}\\cdot\\text{s}\\).`, solAr: `الدفع \\(${J}\\).`,
      figure: i < 5 ? { type: 'table', headers: ['Peak Force (N)', 'Duration (s)', 'Shape'], rows: [[`${Fmax}`, `${dt.toFixed(1)}`, 'Triangle']] } : undefined,
    }; },
    (i) => { const px = 3 * (i + 1); const py = 4 * (i + 1); const pTot = 5 * (i + 1); return {
      ctxEn: `orthogonal 2D collision resultant momentum #${i + 1}`, ctxAr: `محصلة الزخم لتصادم ثنائي الأبعاد متعامد #${i + 1}`,
      bodyEn: `puck A carries \\(p_x = ${px}\\,\\text{kg}\\cdot\\text{m/s}\\) east and puck B carries \\(p_y = ${py}\\,\\text{kg}\\cdot\\text{m/s}\\) north before sticking`,
      bodyAr: `زخم القرص الأول \\(${px}\\) شرقاً والثاني \\(${py}\\) شمالاً قبل التحامهما`,
      askEn: 'the magnitude of total momentum after collision', askAr: 'مقدار الزخم الكلي بعد التصادم',
      val: pTot, dec: 0, sympy_cert: H.sympyRatCert(`sp.sqrt(${px}**2 + ${py}**2)`),
      solEn: `\\(p_{\\text{tot}} = \\sqrt{${px}^2 + ${py}^2} = ${pTot}\\).`, solAr: `الزخم الكلي \\(${pTot}\\).`,
    }; },
    (i) => { const m = 4; const v = 4 + i * 2; const keLost = Number((0.5 * m * v * v - 0.5 * (2 * m) * (v / 2) ** 2).toFixed(0)); return {
      ctxEn: `equal-mass inelastic kinetic energy loss #${i + 1}`, ctxAr: `الطاقة الحركية المفقودة في تصادم غير مرن #${i + 1}`,
      bodyEn: `a \\(4\\,\\text{kg}\\) glider at \\(${v}\\,\\text{m/s}\\) sticks to an identical stationary \\(4\\,\\text{kg}\\) glider`,
      bodyAr: `يلتحم منزلق \\(4\\,\\text{kg}\\) سرعته \\(${v}\\,\\text{m/s}\\) بآخر مماثل ساكن`,
      askEn: 'the mechanical kinetic energy lost to heat/sound (in J)', askAr: 'الطاقة الحركية المفقودة بالجول',
      val: keLost, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${v}**2)`),
      solEn: `Half of \\(K_i = 2v^2\\) dissipates: \\(\\Delta K_{\\text{lost}} = ${v}^2 = ${keLost}\\,\\text{J}\\).`, solAr: `الطاقة المفقودة \\(${keLost}\\,\\text{J}\\).`,
    }; },
  ],
  'apphys1-u5': [
    (i) => { const r = 0.5 + (i % 4) * 0.5; const F = 12 + i * 4; const tau = Number((r * F).toFixed(1)); return {
      ctxEn: `perpendicular lever-arm torque #${i + 1}`, ctxAr: `العزم لقوة عمودية على ذراع #${i + 1}`,
      bodyEn: `a wrench applies \\(F = ${F}\\,\\text{N}\\) perpendicularly at distance \\(r = ${r.toFixed(1)}\\,\\text{m}\\) from the bolt pivot`,
      bodyAr: `تؤثر قوة عمودية \\(${F}\\,\\text{N}\\) على بعد \\(${r.toFixed(1)}\\,\\text{m}\\) من محور الدوران`,
      askEn: 'the torque magnitude \\(\\tau\\) in \\(\\text{N}\\cdot\\text{m}\\)', askAr: 'مقدار العزم',
      val: tau, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(r * 10)} * ${F}, 10)`),
      solEn: `\\(\\tau = rF = (${r.toFixed(1)})(${F}) = ${tau}\\,\\text{N}\\cdot\\text{m}\\).`, solAr: `العزم يساوي \\(${tau}\\).`,
    }; },
    (i) => { const I = 2 + (i % 5); const alpha = 3 + i; const tau = I * alpha; return {
      ctxEn: `Newton second law for rotational flywheel #${i + 1}`, ctxAr: `قانون نيوتن الثاني للدوران #${i + 1}`,
      bodyEn: `a rotor with rotational inertia \\(I = ${I}\\,\\text{kg}\\cdot\\text{m}^2\\) undergoes angular acceleration \\(\\alpha = ${alpha}\\,\\text{rad/s}^2\\)`,
      bodyAr: `قرص عزم قصوره \\(${I}\\) يتسارع زاوياً بمقدار \\(${alpha}\\,\\text{rad/s}^2\\)`,
      askEn: 'the required net torque in \\(\\text{N}\\cdot\\text{m}\\)', askAr: 'العزم المحصل المطلوب',
      val: tau, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${I} * ${alpha})`),
      solEn: `\\(\\tau_{\\text{net}} = I\\alpha = (${I})(${alpha}) = ${tau}\\,\\text{N}\\cdot\\text{m}\\).`, solAr: `العزم المحصل \\(${tau}\\).`,
    }; },
    (i) => { const w0 = 2 + i; const alpha = 3 + (i % 4); const t = 4; const dth = w0 * t + 0.5 * alpha * t * t; return {
      ctxEn: `uniform angular acceleration displacement #${i + 1}`, ctxAr: `الإزاحة الزاوية بتسارع زاوي ثابت #${i + 1}`,
      bodyEn: `a turbine spins at \\(\\omega_0 = ${w0}\\,\\text{rad/s}\\) and accelerates at \\(\\alpha = ${alpha}\\,\\text{rad/s}^2\\) for \\(t = 4\\,\\text{s}\\)`,
      bodyAr: `توربين سرعته الابتدائية \\(${w0}\\,\\text{rad/s}\\) يتسارع بمقدار \\(${alpha}\\) لمدة 4 ثوانٍ`,
      askEn: 'the total angular displacement \\(\\Delta\\theta\\) in radians', askAr: 'الإزاحة الزاوية بالراديان',
      val: dth, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${w0}*4 + 8*${alpha})`),
      solEn: `\\(\\Delta\\theta = (${w0})(4) + \\tfrac{1}{2}(${alpha})(16) = ${dth}\\,\\text{rad}\\).`, solAr: `الإزاحة الزاوية \\(${dth}\\).`,
    }; },
    (i) => { const m = 4 + i * 2; const R = 2; const I = 0.5 * m * R * R; return {
      ctxEn: `solid cylinder rotational inertia #${i + 1}`, ctxAr: `عزم القصور الذاتي لأسطوانة مصمتة #${i + 1}`,
      bodyEn: `a uniform solid disk of mass \\(M = ${m}\\,\\text{kg}\\) and radius \\(R = 2\\,\\text{m}\\) rotates about its central axis`,
      bodyAr: `قرص مصمت متجانس كتلته \\(${m}\\,\\text{kg}\\) ونصف قطره \\(2\\,\\text{m}\\)`,
      askEn: 'the rotational inertia \\(I = \\tfrac{1}{2}MR^2\\) in \\(\\text{kg}\\cdot\\text{m}^2\\)', askAr: 'عزم القصور الذاتي للقرص',
      val: I, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2 * ${m})`),
      solEn: `\\(I = \\tfrac{1}{2}(${m})(2^2) = ${I}\\,\\text{kg}\\cdot\\text{m}^2\\).`, solAr: `عزم القصور \\(${I}\\).`,
    }; },
    (i) => { const m1 = 4 + i; const d1 = 3; const d2 = 2; const m2 = Number(((m1 * d1) / d2).toFixed(1)); return {
      ctxEn: `static rotational equilibrium seesaw balance #${i + 1}`, ctxAr: `الاتزان الدوراني السكوني لرافعة #${i + 1}`,
      bodyEn: `a \\(${m1}\\,\\text{kg}\\) mass sits \\(3\\,\\text{m}\\) left of a fulcrum; a counterweight balances it \\(2\\,\\text{m}\\) right of the fulcrum`,
      bodyAr: `توضع كتلة \\(${m1}\\,\\text{kg}\\) على بعد 3 متر يسار المرتكز وتُوازن بكتلة على بعد 2 متر يمينه`,
      askEn: 'the balancing counterweight mass in kg', askAr: 'كتلة الثقل الموازن بالكيلوغرام',
      val: m2, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${m1} * ${d1}, ${d2})`),
      solEn: `\\(m_2 = m_1 d_1 / d_2 = ${m1}(3)/2 = ${m2}\\,\\text{kg}\\).`, solAr: `الكتلة الموازنة \\(${m2}\\,\\text{kg}\\).`,
    }; },
    (i) => { const R = 0.5 + (i % 4) * 0.5; const w = 4 + i * 2; const v = Number((R * w).toFixed(1)); return {
      ctxEn: `rim tangential linear speed #${i + 1}`, ctxAr: `السرعة المماسية لحافة قرص دوار #${i + 1}`,
      bodyEn: `a wheel of radius \\(R = ${R.toFixed(1)}\\,\\text{m}\\) rotates at \\(\\omega = ${w}\\,\\text{rad/s}\\)`,
      bodyAr: `عجلة نصف قطرها \\(${R.toFixed(1)}\\,\\text{m}\\) تدور بسرعة زاوية \\(${w}\\,\\text{rad/s}\\)`,
      askEn: 'the tangential speed of a rim marker in m/s', askAr: 'السرعة المماسية لنقطة على الحافة',
      val: v, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(R * 10)} * ${w}, 10)`),
      solEn: `\\(v = R\\omega = (${R.toFixed(1)})(${w}) = ${v}\\,\\text{m/s}\\).`, solAr: `السرعة المماسية \\(${v}\\).`,
    }; },
    (i) => { const m = 2 + (i % 4); const d = 2 + (i % 3); const Icm = 4 + i; const I = Icm + m * d * d; return {
      ctxEn: `parallel-axis shifted inertia #${i + 1}`, ctxAr: `نظرية المحور الموازي لعزم القصور #${i + 1}`,
      bodyEn: `a rod (\\(M = ${m}\\,\\text{kg}\\), \\(I_{\\text{cm}} = ${Icm}\\,\\text{kg}\\cdot\\text{m}^2\\)) pivots around an axis shifted \\(d = ${d}\\,\\text{m}\\) from its center of mass`,
      bodyAr: `جسم كتلته \\(${m}\\,\\text{kg}\\) وعزم قصوره المركزي \\(${Icm}\\) يدور حول محور يبعد \\(${d}\\,\\text{m}\\)`,
      askEn: 'the shifted rotational inertia \\(I = I_{\\text{cm}} + Md^2\\)', askAr: 'عزم القصور حول المحور الجديد',
      val: I, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${Icm} + ${m}*${d}**2)`),
      solEn: `\\(I = ${Icm} + (${m})(${d})^2 = ${I}\\,\\text{kg}\\cdot\\text{m}^2\\).`, solAr: `عزم القصور الجديد \\(${I}\\).`,
    }; },
    (i) => { const F = 20 + i * 5; const r = 2; const sinT = 0.5; const tau = F * r * sinT; return {
      ctxEn: `30-degree oblique torque lever #${i + 1}`, ctxAr: `عزم قوة مائلة بزاوية 30 درجة #${i + 1}`,
      bodyEn: `a force \\(F = ${F}\\,\\text{N}\\) acts at \\(30^\\circ\\) (\\(\\sin 30^\\circ = 0.5\\)) to a \\(2\\,\\text{m}\\) hinged beam`,
      bodyAr: `تؤثر قوة \\(${F}\\,\\text{N}\\) بزاوية 30 درجة على عارضة طولها \\(2\\,\\text{m}\\)`,
      askEn: 'the torque magnitude \\(rF\\sin 30^\\circ\\) in \\(\\text{N}\\cdot\\text{m}\\)', askAr: 'مقدار العزم الناتج',
      val: tau, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${F})`),
      solEn: `\\(\\tau = (2)(${F})(0.5) = ${tau}\\,\\text{N}\\cdot\\text{m}\\).`, solAr: `العزم \\(${tau}\\).`,
    }; },
  ],
  'apphys1-u6': [
    (i) => { const I = 2 + (i % 4); const w = 4 + i * 2; const Krot = 0.5 * I * w * w; return {
      ctxEn: `flywheel rotational kinetic energy #${i + 1}`, ctxAr: `الطاقة الحركية الدورانية لحدافة #${i + 1}`,
      bodyEn: `a flywheel (\\(I = ${I}\\,\\text{kg}\\cdot\\text{m}^2\\)) spins at \\(\\omega = ${w}\\,\\text{rad/s}\\)`,
      bodyAr: `حدافة عزم قصورها \\(${I}\\) تدور بسرعة زاوية \\(${w}\\,\\text{rad/s}\\)`,
      askEn: 'the rotational kinetic energy in joules', askAr: 'الطاقة الحركية الدورانية بالجول',
      val: Krot, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${I} * ${w}**2, 2)`),
      solEn: `\\(K_{\\text{rot}} = \\tfrac{1}{2}I\\omega^2 = ${Krot}\\,\\text{J}\\).`, solAr: `الطاقة الدورانية \\(${Krot}\\,\\text{J}\\).`,
    }; },
    (i) => { const I1 = 6 + i * 2; const w1 = 4 + (i % 4); const I2 = [2, 4, 5, 2, 4, 5, 2, 4, 5, 2][i]; const w2 = Number(((I1 * w1) / I2).toFixed(2)); return {
      ctxEn: `figure-skater angular momentum conservation #${i + 1}`, ctxAr: `حفظ الزخم الزاوي لمتزلج دوار #${i + 1}`,
      bodyEn: `a spinning skater pulls arms inward, reducing inertia from \\(I_1 = ${I1}\\) to \\(I_2 = ${I2}\\,\\text{kg}\\cdot\\text{m}^2\\) from initial \\(\\omega_1 = ${w1}\\,\\text{rad/s}\\)`,
      bodyAr: `يقلل متزلج عزم قصوره من \\(${I1}\\) إلى \\(${I2}\\) انطلاقاً من سرعة زاوية \\(${w1}\\)`,
      askEn: 'the final angular velocity \\(\\omega_2\\) in rad/s', askAr: 'السرعة الزاوية النهائية',
      val: w2, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${I1} * ${w1}, ${I2})`),
      solEn: `\\(\\omega_2 = I_1\\omega_1/I_2 = ${w2}\\,\\text{rad/s}\\).`, solAr: `السرعة الزاوية النهائية \\(${w2}\\).`,
    }; },
    (i) => { const tau = 5 + i * 2; const dt = 4; const dL = tau * dt; return {
      ctxEn: `angular impulse delivered to turntable #${i + 1}`, ctxAr: `الدفع الزاوي المؤثر على قرص دوار #${i + 1}`,
      bodyEn: `a constant net torque \\(\\tau = ${tau}\\,\\text{N}\\cdot\\text{m}\\) acts on a turntable for \\(\\Delta t = 4\\,\\text{s}\\)`,
      bodyAr: `يؤثر عزم ثابت \\(${tau}\\) على قرص دوار لمدة 4 ثوانٍ`,
      askEn: 'the change in angular momentum \\(\\Delta L\\) in \\(\\text{kg}\\cdot\\text{m}^2/\\text{s}\\)', askAr: 'التغير في الزخم الزاوي',
      val: dL, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${tau} * 4)`),
      solEn: `\\(\\Delta L = \\tau\\Delta t = (${tau})(4) = ${dL}\\).`, solAr: `التغير في الزخم الزاوي \\(${dL}\\).`,
    }; },
    (i) => { const m = 2 + (i % 4); const v = 4 + i * 2; const Ktot = Number((0.75 * m * v * v).toFixed(1)); return {
      ctxEn: `rolling solid-disk total kinetic energy #${i + 1}`, ctxAr: `الطاقة الحركية الكلية لقرص متدحرج #${i + 1}`,
      bodyEn: `a uniform solid disk (\\(M = ${m}\\,\\text{kg}\\), \\(I = \\tfrac{1}{2}MR^2\\)) rolls without slipping at center speed \\(v = ${v}\\,\\text{m/s}\\)`,
      bodyAr: `يتدحرج قرص مصمت كتلته \\(${m}\\,\\text{kg}\\) دون انزلاق بسرعة مركز \\(${v}\\,\\text{m/s}\\)`,
      askEn: 'the total kinetic energy (\\(\\tfrac{3}{4}Mv^2\\)) in joules', askAr: 'الطاقة الحركية الكلية بالجول',
      val: Ktot, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(3 * ${m} * ${v}**2, 4)`),
      solEn: `\\(K_{\\text{tot}} = \\tfrac{1}{2}Mv^2 + \\tfrac{1}{4}Mv^2 = \\tfrac{3}{4}(${m})(${v})^2 = ${Ktot}\\,\\text{J}\\).`, solAr: `الطاقة الكلية \\(${Ktot}\\,\\text{J}\\).`,
    }; },
    (i) => { const m = 2; const v = 5 + i * 2; const r = 3 + (i % 3); const L = m * v * r; return {
      ctxEn: `point-particle angular momentum about pivot #${i + 1}`, ctxAr: `الزخم الزاوي لجسيم نقطي حول محور #${i + 1}`,
      bodyEn: `a \\(2\\,\\text{kg}\\) puck glides past a pivot at \\(v = ${v}\\,\\text{m/s}\\) with perpendicular lever arm \\(r_\\perp = ${r}\\,\\text{m}\\)`,
      bodyAr: `يمر جسيم \\(2\\,\\text{kg}\\) بسرعة \\(${v}\\,\\text{m/s}\\) على بعد عمودي \\(${r}\\,\\text{m}\\) من المحور`,
      askEn: 'the angular momentum \\(L = r_\\perp mv\\)', askAr: 'الزخم الزاوي حول المحور',
      val: L, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2 * ${v} * ${r})`),
      solEn: `\\(L = (${r})(2)(${v}) = ${L}\\).`, solAr: `الزخم الزاوي \\(${L}\\).`,
    }; },
    (i) => { const tau = 10 + i * 3; const dth = 5 + (i % 4); const W = tau * dth; return {
      ctxEn: `rotational work done by motor shaft #${i + 1}`, ctxAr: `الشغل الدوراني لعمود محرك #${i + 1}`,
      bodyEn: `a drive shaft applies constant torque \\(\\tau = ${tau}\\,\\text{N}\\cdot\\text{m}\\) through \\(\\Delta\\theta = ${dth}\\,\\text{rad}\\)`,
      bodyAr: `يبذل محرك عزماً ثابتاً \\(${tau}\\) عبر إزاحة زاوية \\(${dth}\\,\\text{rad}\\)`,
      askEn: 'the rotational work done in joules', askAr: 'الشغل الدوراني بالجول',
      val: W, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${tau} * ${dth})`),
      solEn: `\\(W_{\\text{rot}} = \\tau\\Delta\\theta = ${W}\\,\\text{J}\\).`, solAr: `الشغل الدوراني \\(${W}\\,\\text{J}\\).`,
    }; },
    (i) => { const h = 3 * (i + 1); const v2 = Number(((4 * 10 * h) / 3).toFixed(1)); return {
      ctxEn: `solid cylinder rolling down incline #${i + 1}`, ctxAr: `تدحرج أسطوانة مصمتة على منحدر #${i + 1}`,
      bodyEn: `a solid cylinder (\\(c = 1/2\\)) rolls without slipping from rest down vertical height \\(h = ${h}\\,\\text{m}\\) (\\(g = 10\\,\\text{m/s}^2\\))`,
      bodyAr: `تتدحرج أسطوانة مصمتة من السكون من ارتفاع \\(${h}\\,\\text{m}\\) دون انزلاق`,
      askEn: 'the squared bottom speed \\(v^2 = \\tfrac{4}{3}gh\\) in \\(\\text{m}^2/\\text{s}^2\\)', askAr: 'مربع سرعة القاع',
      val: v2, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(40 * ${h}, 3)`),
      solEn: `\\(v^2 = 2gh/(1+\\tfrac{1}{2}) = \\tfrac{4}{3}(10)(${h}) = ${v2}\\).`, solAr: `مربع السرعة \\(${v2}\\).`,
    }; },
    (i) => { const I1 = 4; const I2 = [1, 4, 6, 1, 4, 6, 1, 4, 6, 1][i]; const w1 = 6 + i * 2; const wf = Number(((I1 * w1) / (I1 + I2)).toFixed(2)); return {
      ctxEn: `clutch-disk rotational inelastic collision #${i + 1}`, ctxAr: `تصادم دوراني غير مرن بين قرصين #${i + 1}`,
      bodyEn: `a spinning disk (\\(I_1 = 4\\), \\(\\omega_1 = ${w1}\\,\\text{rad/s}\\)) drops coaxially onto a stationary disk (\\(I_2 = ${I2}\\))`,
      bodyAr: `يلتحم قرص دوار عزم قصوره 4 وسرعته \\(${w1}\\) بقرص ساكن عزم قصوره \\(${I2}\\)`,
      askEn: 'the common final angular speed in rad/s', askAr: 'السرعة الزاوية المشتركة النهائية',
      val: wf, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(4 * ${w1}, 4 + ${I2})`),
      solEn: `\\(\\omega_f = 4(${w1})/(4+${I2}) = ${wf}\\,\\text{rad/s}\\).`, solAr: `السرعة الزاوية النهائية \\(${wf}\\).`,
    }; },
  ],
  'apphys1-u7': [
    (i) => { const k = 100 + i * 50; const A = 0.2 + (i % 4) * 0.1; const E = Number((0.5 * k * A * A).toFixed(2)); return {
      ctxEn: `SHM total mechanical energy #${i + 1}`, ctxAr: `الطاقة الميكانيكية الكلية لحركة توافقية #${i + 1}`,
      bodyEn: `a block-spring oscillator (\\(k = ${k}\\,\\text{N/m}\\)) oscillates with amplitude \\(A = ${A.toFixed(1)}\\,\\text{m}\\)`,
      bodyAr: `مهتز نابضي ثابته \\(${k}\\,\\text{N/m}\\) يتذبذب بسعة \\(${A.toFixed(1)}\\,\\text{m}\\)`,
      askEn: 'the total mechanical energy \\(E = \\tfrac{1}{2}kA^2\\) in joules', askAr: 'الطاقة الميكانيكية الكلية بالجول',
      val: E, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${k} * ${Math.round(A * 10)}**2, 200)`),
      solEn: `\\(E = \\tfrac{1}{2}(${k})(${A.toFixed(1)})^2 = ${E}\\,\\text{J}\\).`, solAr: `الطاقة الكلية \\(${E}\\,\\text{J}\\).`,
    }; },
    (i) => { const k = 40 + i * 20; const m = 2; const A = 0.5; const amax = (k * A) / m; return {
      ctxEn: `SHM maximum turning-point acceleration #${i + 1}`, ctxAr: `أقصى تسارع عند نقطة الانقلاب #${i + 1}`,
      bodyEn: `a \\(2\\,\\text{kg}\\) mass on a spring (\\(k = ${k}\\,\\text{N/m}\\)) oscillates with amplitude \\(A = 0.5\\,\\text{m}\\)`,
      bodyAr: `كتلة \\(2\\,\\text{kg}\\) على نابض ثابته \\(${k}\\) تتذبذب بسعة \\(0.5\\,\\text{m}\\)`,
      askEn: 'the maximum acceleration magnitude \\(a_{\\max} = kA/m\\) in \\(\\text{m/s}^2\\)', askAr: 'أقصى تسارع للمهتز',
      val: amax, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${k}, 4)`),
      solEn: `\\(a_{\\max} = (${k})(0.5)/2 = ${amax}\\,\\text{m/s}^2\\).`, solAr: `أقصى تسارع \\(${amax}\\).`,
    }; },
    (i) => { const w = 2 + i; const A = 0.5 + (i % 3) * 0.5; const vmax = Number((w * A).toFixed(1)); return {
      ctxEn: `SHM equilibrium maximum speed #${i + 1}`, ctxAr: `أقصى سرعة عند موضع الاتزان #${i + 1}`,
      bodyEn: `an oscillator has angular frequency \\(\\omega = ${w}\\,\\text{rad/s}\\) and amplitude \\(A = ${A.toFixed(1)}\\,\\text{m}\\)`,
      bodyAr: `مهتز تردده الزاوي \\(${w}\\,\\text{rad/s}\\) وسعته \\(${A.toFixed(1)}\\,\\text{m}\\)`,
      askEn: 'the maximum speed \\(v_{\\max} = \\omega A\\) in m/s', askAr: 'أقصى سرعة عند الاتزان',
      val: vmax, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${w} * ${Math.round(A * 10)}, 10)`),
      solEn: `\\(v_{\\max} = (${w})(${A.toFixed(1)}) = ${vmax}\\,\\text{m/s}\\).`, solAr: `أقصى سرعة \\(${vmax}\\).`,
      figure: i < 3 ? { type: 'sinusoid', amplitude: A, period: 4, title: `SHM Position x(t) (ω=${w} rad/s)` } : undefined,
    }; },
    (i) => { const TList = [0.2, 0.4, 0.5, 0.8, 1.0, 2.0, 2.5, 4.0, 5.0, 0.25]; const T = TList[i]; const f = Number((1 / T).toFixed(2)); return {
      ctxEn: `oscillator frequency from period #${i + 1}`, ctxAr: `التردد من الزمن الدوري #${i + 1}`,
      bodyEn: `a laboratory pendulum completes one full cycle every \\(T = ${T}\\,\\text{s}\\)`,
      bodyAr: `يكمل بندول دورة كاملة كل \\(${T}\\,\\text{s}\\)`,
      askEn: 'the oscillation frequency \\(f\\) in hertz (Hz)', askAr: 'تردد التذبذب بالهرتز',
      val: f, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(100, ${Math.round(T * 100)})`),
      solEn: `\\(f = 1/T = 1/${T} = ${f}\\,\\text{Hz}\\).`, solAr: `التردد \\(${f}\\) هرتز.`,
    }; },
    (i) => { const T0 = 2 + (i % 4); const kMult = 4; const Tnew = T0 * 2; return {
      ctxEn: `pendulum length quadrupling period scaling #${i + 1}`, ctxAr: `تأثير مضاعفة طول البندول 4 مرات #${i + 1}`,
      bodyEn: `a simple pendulum with period \\(T_0 = ${T0}\\,\\text{s}\\) has its string length quadrupled (\\(4L\\))`,
      bodyAr: `بندول زمنه الدوري \\(${T0}\\,\\text{s}\\) يُضاعف طول خيطه 4 مرات`,
      askEn: 'the new oscillation period in seconds', askAr: 'الزمن الدوري الجديد بالثانية',
      val: Tnew, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2 * ${T0})`),
      solEn: `Since \\(T \\propto \\sqrt{L}\\), quadrupling \\(L\\) doubles \\(T\\) to \\(${Tnew}\\,\\text{s}\\).`, solAr: `الزمن الدوري الجديد \\(${Tnew}\\,\\text{s}\\).`,
    }; },
    (i) => { const k = 50 * (i + 1); const m = 2; const w2 = k / m; return {
      ctxEn: `spring oscillator squared angular frequency #${i + 1}`, ctxAr: `مربع التردد الزاوي لمهتز نابضي #${i + 1}`,
      bodyEn: `a \\(2\\,\\text{kg}\\) block attaches to a frictionless horizontal spring of constant \\(k = ${k}\\,\\text{N/m}\\)`,
      bodyAr: `كتلة \\(2\\,\\text{kg}\\) مرتبطة بنابض ثابته \\(${k}\\,\\text{N/m}\\)`,
      askEn: 'the squared angular frequency \\(\\omega^2 = k/m\\) in \\(\\text{rad}^2/\\text{s}^2\\)', askAr: 'مربع التردد الزاوي',
      val: w2, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${k}, 2)`),
      solEn: `\\(\\omega^2 = k/m = ${k}/2 = ${w2}\\).`, solAr: `مربع التردد الزاوي \\(${w2}\\).`,
    }; },
    (i) => { const E = 16 + i * 8; const K = Number((0.75 * E).toFixed(0)); return {
      ctxEn: `SHM kinetic energy at half-amplitude #${i + 1}`, ctxAr: `الطاقة الحركية عند نصف السعة #${i + 1}`,
      bodyEn: `a harmonic oscillator has total energy \\(E = ${E}\\,\\text{J}\\) and passes through \\(x = A/2\\)`,
      bodyAr: `مهتز طاقته الكلية \\(${E}\\,\\text{J}\\) يمر بالموضع \\(x = A/2\\)`,
      askEn: 'the instantaneous kinetic energy (\\(\\tfrac{3}{4}E\\)) in joules', askAr: 'الطاقة الحركية اللحظية بالجول',
      val: K, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(3 * ${E}, 4)`),
      solEn: `At \\(x=A/2\\), \\(U = E/4\\), leaving \\(K = \\tfrac{3}{4}(${E}) = ${K}\\,\\text{J}\\).`, solAr: `الطاقة الحركية \\(${K}\\,\\text{J}\\).`,
    }; },
    (i) => { const nCyc = 12 + i * 3; const t = 6; const f = Number((nCyc / t).toFixed(2)); return {
      ctxEn: `stopwatch oscillation frequency #${i + 1}`, ctxAr: `قياس التردد بساعة الإيقاف #${i + 1}`,
      bodyEn: `students count \\(${nCyc}\\) complete spring oscillations in \\(6\\,\\text{s}\\)`,
      bodyAr: `أحصى الطلاب \\(${nCyc}\\) اهتزازة كاملة خلال 6 ثوانٍ`,
      askEn: 'the measured frequency in Hz', askAr: 'التردد المقاس بالهرتز',
      val: f, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${nCyc}, 6)`),
      solEn: `\\(f = ${nCyc}/6 = ${f}\\,\\text{Hz}\\).`, solAr: `التردد \\(${f}\\) هرتز.`,
    }; },
  ],
  'apphys1-u8': [
    (i) => { const rho = 1000; const h = 3 + i * 2; const pg = rho * 10 * h / 1000; return {
      ctxEn: `hydrostatic gauge pressure at depth #${i + 1}`, ctxAr: `الضغط الهيدروستاتيكي عند عمق مائي #${i + 1}`,
      bodyEn: `a depth probe descends \\(h = ${h}\\,\\text{m}\\) below freshwater (\\(\\rho = 1000\\,\\text{kg/m}^3\\), \\(g = 10\\,\\text{m/s}^2\\))`,
      bodyAr: `يغوص مسبار لعمق \\(${h}\\,\\text{m}\\) في ماء عذب كثافته \\(1000\\,\\text{kg/m}^3\\)`,
      askEn: 'the hydrostatic gauge pressure \\(\\rho gh\\) in kilopascals (kPa)', askAr: 'الضغط المقاس بوحدة kPa',
      val: pg, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(10 * ${h})`),
      solEn: `\\(P_{\\text{gauge}} = \\rho gh = (1000)(10)(${h})/1000 = ${pg}\\,\\text{kPa}\\).`, solAr: `الضغط المقاس \\(${pg}\\) kPa.`,
    }; },
    (i) => { const V = 0.02 * (i + 1); const Fb = Math.round(1000 * 10 * V); return {
      ctxEn: `Archimedes submerged buoyant force #${i + 1}`, ctxAr: `قوة الطفو لأرخميدس لجسم مغمور #${i + 1}`,
      bodyEn: `a solid block of volume \\(V = ${V.toFixed(2)}\\,\\text{m}^3\\) is fully submerged in water (\\(\\rho = 1000\\,\\text{kg/m}^3\\), \\(g = 10\\,\\text{m/s}^2\\))`,
      bodyAr: `جسم حجمه \\(${V.toFixed(2)}\\,\\text{m}^3\\) مغمور كلياً في الماء`,
      askEn: 'the upward buoyant force \\(F_b\\) in newtons', askAr: 'قوة الطفو لأعلى بالنيوتن',
      val: Fb, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(200 * (${i} + 1))`),
      solEn: `\\(F_b = \\rho_f V g = (1000)(${V.toFixed(2)})(10) = ${Fb}\\,\\text{N}\\).`, solAr: `قوة الطفو \\(${Fb}\\,\\text{N}\\).`,
    }; },
    (i) => { const A1 = 8 + i * 2; const v1 = 3 + (i % 4); const A2 = 2; const v2 = (A1 * v1) / A2; return {
      ctxEn: `incompressible continuity nozzle speed #${i + 1}`, ctxAr: `معادلة الاستمرارية في أنبوب متضيق #${i + 1}`,
      bodyEn: `water flows at \\(v_1 = ${v1}\\,\\text{m/s}\\) through area \\(A_1 = ${A1}\\,\\text{cm}^2\\) into a constriction of area \\(A_2 = 2\\,\\text{cm}^2\\)`,
      bodyAr: `يتدفق الماء بسرعة \\(${v1}\\,\\text{m/s}\\) عبر مقطع \\(${A1}\\,\\text{cm}^2\\) إلى تضيق \\(2\\,\\text{cm}^2\\)`,
      askEn: 'the constricted exit speed \\(v_2\\) in m/s', askAr: 'سرعة التدفق عند التضيق',
      val: v2, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${A1} * ${v1}, 2)`),
      solEn: `\\(v_2 = A_1 v_1 / A_2 = (${A1})(${v1})/2 = ${v2}\\,\\text{m/s}\\).`, solAr: `السرعة في التضيق \\(${v2}\\).`,
      figure: i < 5 ? { type: 'table', headers: ['Section', 'Area (cm^2)', 'Speed (m/s)'], rows: [['Wide', `${A1}`, `${v1}`], ['Narrow', '2', '?']] } : undefined,
    }; },
    (i) => { const F1 = 50 + i * 15; const A1 = 5; const A2 = 40; const F2 = (F1 * A2) / A1; return {
      ctxEn: `Pascal hydraulic press force multiplication #${i + 1}`, ctxAr: `مضاعفة القوة في المكبس الهيدروليكي #${i + 1}`,
      bodyEn: `a hydraulic lift applies \\(F_1 = ${F1}\\,\\text{N}\\) to input piston \\(A_1 = 5\\,\\text{cm}^2\\) connected to output piston \\(A_2 = 40\\,\\text{cm}^2\\)`,
      bodyAr: `مكبس هيدروليكي يؤثر بقوة \\(${F1}\\,\\text{N}\\) على مساحة 5 لرفع حمل على مساحة 40`,
      askEn: 'the output lifting force \\(F_2\\) in newtons', askAr: 'قوة الرفع الناتجة بالنيوتن',
      val: F2, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${F1} * 8)`),
      solEn: `\\(F_2 = F_1(A_2/A_1) = ${F1}(8) = ${F2}\\,\\text{N}\\).`, solAr: `قوة الرفع \\(${F2}\\,\\text{N}\\).`,
    }; },
    (i) => { const h = 2 + i * 2; const v2 = 2 * 10 * h; return {
      ctxEn: `Torricelli tank orifice efflux speed-squared #${i + 1}`, ctxAr: `قانون توريشيلي لتدفق سائل من ثقب #${i + 1}`,
      bodyEn: `an open water tank has a small side spigot at depth \\(h = ${h}\\,\\text{m}\\) below the free surface (\\(g = 10\\,\\text{m/s}^2\\))`,
      bodyAr: `خزان ماء مفتوح به فتحة صغيرة على عمق \\(${h}\\,\\text{m}\\) تحت السطح`,
      askEn: 'the squared exit jet speed \\(v^2 = 2gh\\) in \\(\\text{m}^2/\\text{s}^2\\)', askAr: 'مربع سرعة خروج الماء',
      val: v2, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(20 * ${h})`),
      solEn: `By Bernoulli/Torricelli, \\(v^2 = 2gh = 20(${h}) = ${v2}\\).`, solAr: `مربع السرعة \\(${v2}\\).`,
    }; },
    (i) => { const v1 = 2; const v2 = 4 + i * 2; const dP = Number((0.5 * 1000 * (v2 * v2 - v1 * v1) / 1000).toFixed(1)); return {
      ctxEn: `horizontal Venturi Bernoulli pressure drop #${i + 1}`, ctxAr: `هبوط الضغط في أنبوب فنتوري الأفقي #${i + 1}`,
      bodyEn: `water (\\(\\rho = 1000\\,\\text{kg/m}^3\\)) speeds up horizontally from \\(v_1 = 2\\,\\text{m/s}\\) to \\(v_2 = ${v2}\\,\\text{m/s}\\)`,
      bodyAr: `تتسارع المياه أفقياً من \\(2\\,\\text{m/s}\\) إلى \\(${v2}\\,\\text{m/s}\\)`,
      askEn: 'the Bernoulli pressure drop \\(P_1 - P_2\\) in kPa', askAr: 'هبوط الضغط بوحدة kPa',
      val: dP, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${v2}**2 - 4, 2)`),
      solEn: `\\(\\Delta P = \\tfrac{1}{2}\\rho(v_2^2 - v_1^2) = 0.5(${v2}^2 - 4) = ${dP}\\,\\text{kPa}\\).`, solAr: `هبوط الضغط \\(${dP}\\) kPa.`,
    }; },
    (i) => { const rhoObj = 400 + i * 50; const frac = Number(((rhoObj / 1000) * 100).toFixed(0)); return {
      ctxEn: `floating wood submerged fraction #${i + 1}`, ctxAr: `النسبة المغمورة لجسم طافٍ #${i + 1}`,
      bodyEn: `a floating block of density \\(\\rho_{\\text{obj}} = ${rhoObj}\\,\\text{kg/m}^3\\) rests in freshwater (\\(\\rho_w = 1000\\,\\text{kg/m}^3\\))`,
      bodyAr: `جسم طافٍ كثافته \\(${rhoObj}\\,\\text{kg/m}^3\\) في ماء كثافته \\(1000\\,\\text{kg/m}^3\\)`,
      askEn: 'the percentage of total volume submerged (%)', askAr: 'النسبة المئوية للحجم المغمور (%)',
      val: frac, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${rhoObj}, 10)`),
      solEn: `\\(V_{\\text{sub}}/V = \\rho_{\\text{obj}}/\\rho_w = ${frac}\\%\\).`, solAr: `النسبة المغمورة \\(${frac}\\%\\).`,
    }; },
    (i) => { const Wair = 60 + i * 10; const Fb = 15 + i * 2; const Wapp = Wair - Fb; return {
      ctxEn: `submerged tension apparent weight #${i + 1}`, ctxAr: `الوزن الظاهري لجسم معلق مغمور #${i + 1}`,
      bodyEn: `a metal cylinder weighing \\(${Wair}\\,\\text{N}\\) in air experiences \\(F_b = ${Fb}\\,\\text{N}\\) when fully immersed`,
      bodyAr: `أسطوانة وزنها بالهواء \\(${Wair}\\,\\text{N}\\) وتتعرض لقوة طفو \\(${Fb}\\,\\text{N}\\)`,
      askEn: 'the spring-scale tension reading while submerged (in N)', askAr: 'قراءة الميزان أثناء الغمر بالنيوتن',
      val: Wapp, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${Wair} - ${Fb})`),
      solEn: `\\(T = W - F_b = ${Wair} - ${Fb} = ${Wapp}\\,\\text{N}\\).`, solAr: `قراءة الميزان \\(${Wapp}\\,\\text{N}\\).`,
    }; },
  ],
};

const CONCEPTS = {
  'apphys1-u1': [
    ['Slope & area of kinematic v-t graphs', 'الميل والمساحة في منحنى السرعة والزمن', 'The slope of a velocity-time graph gives acceleration while the signed area between the curve and the time axis gives displacement', 'يعطي ميل منحنى السرعة والزمن التسارع وتعطي المساحة تحته الإزاحة', [['The slope of a v-t graph equals total displacement', 'ميل منحنى السرعة يعطي الإزاحة'], ['The area under a position-time graph equals velocity', 'المساحة تحت منحنى الموضع تعطي السرعة'], ['Zero velocity guarantees zero acceleration simultaneously', 'انعدام السرعة يعني انعدام التسارع دائماً']]],
    ['Independence of projectile x and y components', 'استقلال المركبتين الأفقية والرأسية للمقذوف', 'With negligible air drag, horizontal velocity remains constant while vertical velocity accelerates downward at g regardless of launch speed', 'تبقى السرعة الأفقية ثابتة بينما تتسارع الرأسية لأسفل بمقدار g باستقلال تام', [['Horizontal velocity drops to zero at the trajectory apex', 'تنعدم السرعة الأفقية عند القمة'], ['A faster horizontally fired bullet takes longer to hit flat ground', 'الرصاصة الأسرع أفقياً تستغرق وقتاً أطول للسقوط'], ['Acceleration is zero at the highest point of flight', 'التسارع صفر عند أقصى ارتفاع']]],
    ['Free-fall mass independence', 'استقلال تسارع السقوط الحر عن الكتلة', 'In vacuum, gravitational force scales with mass so a = Fg/m = g is identical for heavy and light objects', 'تتناسب قوة الجاذبية مع الكتلة فيتساوى التسارع g لجميع الأجسام في الفراغ', [['Heavier spheres accelerate twice as fast in vacuum', 'تتسارع الأجسام الأثقل بمعدل مضاعف'], ['Acceleration depends on surface color in vacuum', 'يعتمد التسارع على لون السطح'], ['Dropped objects reach constant speed immediately in vacuum', 'تصل الأجسام لسرعة ثابتة فوراً في الفراغ']]],
    ['Direction of acceleration during deceleration', 'اتجاه التسارع أثناء التباطؤ', 'An object slows down whenever its acceleration vector points opposite to its velocity vector, regardless of whether acceleration is positive or negative', 'يتباطأ الجسم متى كان اتجاه التسارع معاكساً لاتجاه السرعة بغض النظر عن الإشارة', [['Negative acceleration always means an object is slowing down', 'التسارع السالب يعني تباطؤاً دائماً'], ['Positive acceleration always indicates rightward motion', 'التسارع الموجب يعني حركة لليمين دائماً'], ['Decelerating objects have zero net force', 'الأجسام المتباطئة محصلة قواها صفر']]],
    ['Relative velocity Galilean transformation', 'التحويل الغاليلي للسرعة النسبية', 'Velocities transform vectorially between inertial frames (v_AC = v_AB + v_BC) while acceleration stays invariant across frames moving at constant velocity', 'تُجمع السرعات اتجاهياً بين الإطارات القصورية ويبقى التسارع ثابتاً', [['Inertial frames measure different accelerations for the same cart', 'تقيس الإطارات القصورية تسارعات مختلفة'], ['Relative speed subtracts perpendicular velocity components directly', 'تُطرح المركبات المتعامدة جبرياً'], ['A dropped ball inside a constant-speed train lands behind the drop point', 'تسقط الكرة خلف نقطة الإفلات داخل قطار منتظم السرعة']]],
    ['Instantaneous vs average velocity', 'السرعة اللحظية مقابل السرعة المتوسطة', 'Average velocity equals total displacement divided by elapsed time, whereas instantaneous velocity is the tangent slope to the x-t curve at a specific instant', 'تساوي المتوسطة الإزاحة الكلية على الزمن بينما اللحظية هي ميل المماس عند لحظة محددة', [['Average velocity always equals average speed on round trips', 'السرعة المتجهة المتوسطة تساوي العددية في رحلة ذهاب وإياب'], ['A closed loop returning to start has nonzero average velocity', 'للرحلة المغلقة سرعة متجهة متوسطة غير صفرية'], ['Tangent slope of x-t gives acceleration', 'ميل المماس لمنحنى الموضع يعطي التسارع']]],
    ['Optimal 45-degree flat-ground range symmetry', 'تناظر مدى المقذوف بزاوية 45 درجة', 'On level ground without drag, complementary launch angles (30° and 60°) yield identical horizontal range, with 45° maximizing range', 'تعطي الزاويتان المتتامتان المدى الأفقي نفسه على أرض مستوية ويبلغ أقصاه عند 45 درجة', [['A 60° launch travels farther horizontally than 45°', 'زاوية 60 تعطي مدى أكبر من 45'], ['Complementary angles spend identical times in the air', 'تقضي الزاويتان المتتامتان الزمن نفسه في الهواء'], ['Range scales linearly with initial speed', 'يتناسب المدى خطياً مع السرعة الابتدائية']]],
    ['Curved x-t concavity & acceleration sign', 'تقعر منحنى الموضع والزمن وإشارة التسارع', 'Upward concavity on a position-time graph indicates positive acceleration, whereas downward concavity indicates negative acceleration', 'يدل التقعر لأعلى في منحنى الموضع على تسارع موجب ولأسفل على تسارع سالب', [['A straight sloped line on x-t indicates constant nonzero acceleration', 'الخط المستقيم المائل يعني تسارعاً ثابتاً غير صفري'], ['Horizontal line on x-t means constant nonzero velocity', 'الخط الأفقي يعني سرعة ثابتة غير صفرية'], ['Concavity reveals jerk rather than acceleration sign', 'يدل التقعر على المساحة لا التسارع']]],
  ],
  'apphys1-u2': [
    ['Newton third-law action-reaction pairs', 'أزواج الفعل ورد الفعل في قانون نيوتن الثالث', 'Action-reaction forces always act on two different objects with equal magnitude and opposite direction, even during collisions between unequal masses', 'تؤثر قوتا الفعل ورد الفعل على جسمين مختلفين بمقدار متساوٍ واتجاه متعاكس دائماً', [['The heavier truck exerts a greater force on the compact car', 'تؤثر الشاحنة الأثقل بقوة أكبر على السيارة'], ['Normal force and gravity on a single book form a third-law pair', 'القوة العمودية والوزن على كتاب واحد زوج فعل ورد فعل'], ['Action-reaction forces cancel each other out on one object', 'تلغي قوتا الفعل ورد الفعل بعضهما على جسم واحد']]],
    ['Static vs kinetic friction ceiling', 'الاحتكاك السكوني مقابل الاحتكاك الحركي', 'Static friction adjusts up to μsN to prevent slipping, whereas kinetic friction remains approximately constant at μkN opposing relative sliding', 'يتكيف الاحتكاك السكوني حتى حد أقصى بينما يبقى الحركي ثابتاً تقريباً ومعاكساً للانزلاق', [['Static friction always equals μsN even with zero applied push', 'يساوي الاحتكاك السكوني قيمته القصوى دائماً'], ['Kinetic friction increases steeply with sliding speed', 'يزداد الاحتكاك الحركي بشدة مع السرعة'], ['Friction always points opposite to the object motion in all cases', 'يشير الاحتكاك عكس حركة الجسم في جميع الحالات']]],
    ['Centripetal force as net inward radial force', 'القوة المركزية كمحصلة للقوى نحو المركز', 'Centripetal force is not a separate physical interaction; it is the net radial component of real forces (tension, gravity, normal, friction) pointing toward the circle center', 'ليست القوة المركزية قوة إضافية بل محصلة القوى الحقيقية نحو مركز الدائرة', [['Centrifugal force pushes a tethered ball outward in an inertial frame', 'تدفع قوة طاردة حقيقية الكرة للخارج'], ['Cutting the string sends a whirling puck radially straight outward', 'ينطلق القرص شعاعياً للخارج عند قطع الخيط'], ['Uniform circular motion has zero net force because speed is constant', 'محصلة القوى صفر لأن المقدار ثابت']]],
    ['Internal vs external system forces', 'القوى الداخلية مقابل الخارجية للنظام', 'Choosing a multi-block composite system cancels internal string tensions and normal contact forces, simplifying net external F = M_tot a', 'اختيار نظام مركب يلغي القوى الداخلية كالشد ويبسّط حساب تسارع النظام', [['String tension accelerates the two-block system externally', 'يسارع الشد الداخلي النظام كقوة خارجية'], ['Changing the system boundary alters the physical acceleration of blocks', 'تغيير حدود النظام يغير التسارع الفيزيائي'], ['Gravity is always an internal force for a single-block system', 'الجاذبية قوة داخلية لنظام من كتلة واحدة']]],
    ['Apparent weight in accelerating frames', 'الوزن الظاهري في المصاعد المتسارعة', 'A scale reads the normal force, exceeding mg when accelerating upward and reading zero during free fall even though gravity mg never vanishes', 'يقرأ الميزان القوة العمودية فتزيد عند التسارع لأعلى وتنعدم في السقوط الحر رغم بقاء الوزن', [['Gravity vanishes completely inside a freely falling elevator', 'تنعدم الجاذبية تماماً في السقوط الحر'], ['Moving upward at constant velocity increases scale reading above mg', 'الحركة لأعلى بسرعة ثابتة تزيد قراءة الميزان'], ['Normal force always equals mg on inclined planes', 'تساوي القوة العمودية الوزن دائماً على المنحدرات']]],
    ['Universal gravitation inverse-square scaling', 'قانون الجذب العام والتربيع العكسي', 'Doubling center-to-center orbital radius reduces gravitational force and orbital field strength g to one-quarter their original values', 'مضاعفة المسافة بين المركزين تقلل قوة الجاذبية والمجال إلى الربع', [['Orbiting astronauts experience zero gravitational pull from Earth', 'لا يتعرض رواد الفضاء لجاذبية الأرض'], ['Doubling distance halves gravitational attraction', 'مضاعفة المسافة تقلل الجاذبية للنصف'], ['Surface g depends on the mass of the dropped test object', 'يعتمد تسارع الجاذبية على كتلة الجسم الساقط']]],
    ['Equilibrium with constant velocity', 'الاتزان الميكانيكي مع السرعة الثابتة', 'Zero net force implies zero acceleration, which includes both rest and straight-line motion at constant velocity', 'انعدام القوة المحصلة يعني انعدام التسارع أي سكون أو حركة مستقيمة بسرعة ثابتة', [['Constant forward velocity requires a continuous net forward force', 'تتطلب السرعة الثابتة قوة محصلة للأمام'], ['Static equilibrium means zero individual forces act on the body', 'الاتزان يعني عدم وجود أي قوى مؤثرة'], ['An object instantaneously at rest must be in equilibrium', 'الجسم الساكن لحظياً يكون في اتزان دائماً']]],
    ['Free-body diagram cleanliness rule', 'قواعد رسم مخطط الجسم الحر الصحيح', 'AP free-body diagrams display only real external forces acting on the object, never velocity vectors, ma arrows, or resolved duplicate components alongside originals', 'يُظهر مخطط الجسم الحر القوى الخارجية الحقيقية فقط دون متجه السرعة أو ma', [['Include an arrow labeled ma pointing in the direction of acceleration', 'يجب رسم سهم باسم ma في المخطط'], ['Draw the force the object exerts on the floor in its own FBD', 'تُدرج القوة التي يبذلها الجسم على الأرض'], ['Velocity arrows must appear on every AP free-body diagram', 'يجب رسم متجه السرعة في المخطط']]],
  ],
  'apphys1-u3': [
    ['Work-energy theorem & path independence of gravity', 'مبرهنة الشغل والطاقة واستقلال شغل الجاذبية عن المسار', 'Gravity is conservative so gravitational work depends solely on vertical height change Δy, whereas kinetic friction depends on total path length', 'الجاذبية قوة محافظة يعتمد شغلها على تغير الارتفاع فقط بينما يعتمد الاحتكاك على طول المسار', [['A longer frictionless slide gives higher speed at the same vertical drop', 'المنحدر الأملس الأطول يعطي سرعة أكبر عند الارتفاع نفسه'], ['Normal force performs positive work along a curved frictionless track', 'تبذل القوة العمودية شغلاً موجباً على مسار منحنٍ'], ['Friction is a conservative force with a potential energy function', 'الاحتكاك قوة محافظة لها طاقة وضع']]],
    ['System choice: open vs closed energy accounting', 'اختيار النظام والمحاسبة المغلقة والمفتوحة للطاقة', 'Including Earth inside the system converts external gravitational work into internal Ug; excluding Earth leaves gravity as an external work agent', 'ضم الأرض للنظام يحول شغل الجاذبية لطاقة وضع داخلية بينما استبعادها يجعله شغلاً خارجياً', [['A single block alone can store gravitational potential energy', 'تخزن كتلة بمفردها طاقة وضع جاذبية'], ['Total energy changes when you merely redefine the system boundary', 'تتغير الحقيقة الفيزيائية بتغيير حدود النظام'], ['Spring potential energy exists without including the spring in the system', 'توجد طاقة وضع مرونية دون ضم النابض للنظام']]],
    ['Zero work by perpendicular forces', 'انعدام شغل القوى العمودية على الإزاحة', 'Any force perpendicular to instantaneous velocity (such as centripetal tension in uniform circular motion or normal force on a rigid track) does zero work', 'أي قوة عمودية على اتجاه الحركة تبذل شغلاً صفرياً ولا تغير مقدار السرعة', [['Centripetal force continuously increases an orbiting satellite kinetic energy', 'تزيد القوة المركزية طاقة القمر الحركية باستمرار'], ['Carrying a heavy crate horizontally at constant height does large gravitational work', 'حمل صندوق أفقياً يبذل شغلاً كبيراً للجاذبية'], ['Tension always does zero work in every mechanical system', 'لا يبذل الشد أي شغل في أي نظام']]],
    ['Conservative force as negative potential gradient', 'القوة المحافظة كميل سالب لمنحنى طاقة الوضع', 'The slope of a U(x) potential energy curve equals -F(x); local minima correspond to stable equilibria where restoring forces push back', 'يساوي ميل منحنى طاقة الوضع سالب القوة وتمثل القيعان مواضع اتزان مستقر', [['Local maxima of U(x) represent stable equilibrium positions', 'تمثل قمم طاقة الوضع اتزاناً مستقراً'], ['Positive slope of U(x) pushes a particle in the positive x direction', 'الميل الموجب يدفع الجسيم في الاتجاه الموجب'], ['Kinetic energy is negative whenever U(x) is negative', 'تكون الطاقة الحركية سالبة عندما تكون طاقة الوضع سالبة']]],
    ['Power scaling with velocity & time', 'تناسب القدرة الميكانيكية مع السرعة والزمن', 'Lifting identical loads through equal heights requires equal work regardless of speed, but completing the lift in half the time doubles average power', 'يتساوى الشغل لرفع الكتلة نفسها للارتفاع نفسه لكن تقليل الزمن للنصف يضاعف القدرة', [['Faster lifts require strictly less total mechanical work', 'الرفع الأسرع يبذل شغلاً أقل'], ['Power is measured in joules per meter', 'تقاس القدرة بالجول لكل متر'], ['Zero velocity with huge force produces enormous instantaneous power', 'القوة الكبيرة عند سرعة صفر تعطي قدرة هائلة']]],
    ['Thermal energy generation by kinetic friction', 'توليد الطاقة الحرارية بالاحتكاك الحركي', 'When a block slides across a rough floor, mechanical energy transforms into internal thermal energy ΔEth = fk·d within the block-floor system', 'يتحول نقص الطاقة الميكانيكية إلى طاقة حرارية داخلية تساوي قوة الاحتكاك في المسافة', [['Friction destroys energy completely out of the universe', 'يفني الاحتكاك الطاقة من الكون'], ['Kinetic friction adds positive mechanical energy to a sliding sled', 'يزيد الاحتكاك الطاقة الميكانيكية للمزلقة'], ['Thermal dissipation is reversible upon reversing sliding direction', 'التبدد الحراري بالاحتكاك قابل للعكس']]],
    ['Escape speed & negative gravitational potential energy', 'سرعة الإفلات وطاقة الوضع الجاذبية السالبة', 'With zero potential at infinity, bound orbits have negative total mechanical energy E < 0 and escape requires K + Ug = 0', 'عند اختيار الصفر في اللانهاية تكون طاقة المدارات المقيدة سالبة ويتطلب الإفلات طاقة كلية صفراً', [['Gravitational potential energy is positive for bound planetary orbits', 'طاقة الوضع موجبة للمدارات المقيدة'], ['Escape speed depends strongly on the rocket mass', 'تعتمد سرعة الإفلات على كتلة الصاروخ'], ['At infinity gravitational potential energy approaches minus infinity', 'تؤول طاقة الوضع في اللانهاية إلى سالب لانهاية']]],
    ['Force-displacement graph work integration', 'حساب الشغل من مساحة منحنى القوة والإزاحة', 'For variable forces such as springs, work equals the signed area under the F(x) vs x graph rather than F_final × x', 'للقوى المتغيرة كالنابض يساوي الشغل المساحة تحت منحنى القوة والإزاحة لا حاصل الضرب البسيط', [['Spring work equals kx² rather than 0.5kx²', 'شغل النابض يساوي kx²'], ['Area under a force-time graph equals work done', 'المساحة تحت منحنى القوة والزمن تعطي الشغل'], ['Negative force over positive displacement performs positive work', 'القوة السالبة عبر إزاحة موجبة تبذل شغلاً موجباً']]],
  ],
  'apphys1-u4': [
    ['Momentum conservation in isolated collisions', 'حفظ الزخم في التصادمات المعزولة', 'Linear momentum is conserved in ALL isolated collisions (elastic, inelastic, and explosions) whenever net external impulse is zero', 'يُحفظ الزخم الخطي في جميع التصادمات المعزولة سواء كانت مرنة أم غير مرنة', [['Momentum is conserved only in perfectly elastic collisions', 'يُحفظ الزخم في التصادمات المرنة فقط'], ['Kinetic energy is conserved in perfectly inelastic collisions', 'تُحفظ الطاقة الحركية في غير المرنة'], ['Internal explosion forces change total system momentum', 'تغير قوى الانفجار الداخلية الزخم الكلي']]],
    ['Impulse-momentum cushion & airbag physics', 'فيزياء الوسادة الهوائية وإطالة زمن التصادم', 'For a fixed momentum change Δp, extending collision duration Δt reduces peak impact force F_avg = Δp/Δt proportionally', 'لثبات التغير في الزخم فإن إطالة زمن التصادم تقلل متوسط قوة الاصطدام تناسبياً', [['Airbags reduce the total impulse required to stop the driver', 'تقلل الوسادة الهوائية الدفع الكلي'], ['Shorter stopping time decreases average impact force', 'قصر زمن التوقف يقلل القوة'], ['Bouncing off a wall delivers less impulse than sticking to it', 'الارتداد يعطي دفعاً أقل من الالتصاق']]],
    ['Center-of-mass velocity invariance', 'ثبات سرعة مركز الكتلة في نظام معزول', 'Internal forces (explosions, springs, collisions) cannot change the velocity or acceleration of a system center of mass', 'لا تستطيع القوى الداخلية تغيير سرعة أو تسارع مركز كتلة نظام معزول', [['An in-flight firework explosion shifts the center of mass sideways', 'يغير الانفجار الداخلي مسار مركز الكتلة'], ['A person walking inside a frictionless boat moves the system CM', 'المشي داخل قارب بلا احتكاك يحرك مركز الكتلة الكلي'], ['Center of mass must always lie inside solid material', 'يجب أن يقع مركز الكتلة داخل المادة الصلبة دائماً']]],
    ['Elastic collision relative-speed reversal', 'انعكاس السرعة النسبية في التصادم المرن', 'In 1D elastic collisions, both momentum and kinetic energy are conserved; equal-mass head-on gliders simply exchange velocities', 'في التصادم المرن أحادي البعد يُحفظ الزخم والطاقة الحركية وتتبادل الكتل المتساوية سرعاتها', [['Equal-mass elastic gliders always stick together', 'تلتصق الكتل المتساوية في التصادم المرن'], ['A light ball hitting a massive wall bounces back slower than before', 'ترتد الكرة الخفيفة ببطء شديد في تصادم مرن'], ['Elastic collisions convert half of kinetic energy into heat', 'يحول التصادم المرن نصف الطاقة لحرارة']]],
    ['Ballistic pendulum two-stage conservation', 'مراحل الحفظ في البندول الباليستي', 'Conserve momentum only during the brief inelastic embedding impact, then conserve mechanical energy only during the subsequent upward swing', 'يُحفظ الزخم أثناء التصادم غير المرن فقط ثم تُحفظ الطاقة الميكانيكية أثناء التأرجح لأعلى فقط', [['Mechanical energy is conserved during the bullet embedding collision', 'تُحفظ الطاقة الميكانيكية أثناء اختراق الرصاصة'], ['Linear momentum stays conserved throughout the upward pendulum swing', 'يُحفظ الزخم الخطي أثناء التأرجح لأعلى'], ['Equating 0.5mv² directly to (m+M)gh gives the exact bullet speed', 'مساواة طاقة الرصاصة بطاقة الوضع تعطي السرعة الدقيقة']]],
    ['2D collision component-wise conservation', 'حفظ الزخم مركّبياً في التصادم ثنائي الأبعاد', 'Total x-momentum and total y-momentum are conserved independently in isolated 2D glancing collisions', 'يُحفظ الزخم في المحور السيني والمحور الصادي بشكل مستقل في التصادم ثنائي الأبعاد', [['Total scalar speed is conserved in 2D inelastic collisions', 'تُحفظ السرعة العددية في التصادم ثنائي الأبعاد'], ['Y-momentum can transfer into x-momentum without external force', 'ينتقل زخم المحور الصادي للسيني تلقائياً'], ['Resultant momentum equals algebraic sum px + py', 'محصلة الزخم تساوي الجمع الجبري للمركبتين']]],
    ['Force-time graph area equals impulse', 'المساحة تحت منحنى القوة والزمن تساوي الدفع', 'The signed area between the F(t) curve and time axis gives total impulse J = Δp delivered to the object', 'تعطي المساحة الموقّعة تحت منحنى القوة والزمن الدفع الكلي المساوي لتغير الزخم', [['The slope of a force-time graph gives impulse', 'ميل منحنى القوة والزمن يعطي الدفع'], ['Area under F-t equals change in kinetic energy', 'المساحة تحت منحنى القوة والزمن تعطي تغير الطاقة الحركية'], ['Impulse is a scalar quantity without direction', 'الدفع كمية قياسية لا اتجاه لها']]],
    ['Open-system external impulse from gravity', 'الدفع الخارجي للجاذبية في الأنظمة المفتوحة', 'If a collision lasts a long time while gravity or friction acts externally, total momentum of the colliding blocks alone is not conserved', 'إذا أثرت قوى خارجية كبيرة كالاحتكاك أثناء تصادم طويل فإن زخم الكتلتين وحدهما لا يُحفظ', [['Momentum of a falling ball alone is conserved during free fall', 'زخم كرة ساقطة وحدها محفوظ'], ['Friction on a rough table has zero effect on block momentum', 'لا يؤثر احتكاك الطاولة على الزخم'], ['External forces only alter energy, never momentum', 'تغير القوى الخارجية الطاقة فقط لا الزخم']]],
  ],
  'apphys1-u5': [
    ['Rotational inertia mass-distribution dependence', 'اعتماد عزم القصور الذاتي على توزيع الكتلة', 'Placing mass farther from the rotation axis increases rotational inertia quadratically (I = Σmr²), making angular acceleration harder', 'كلما ابتعدت الكتلة عن محور الدوران زاد عزم القصور تربيعياً وصعب التسارع الزاوي', [['A solid disk has greater rotational inertia than an equal-mass hoop', 'عزم قصور القرص المصمت أكبر من الحلقة'], ['Rotational inertia depends only on total mass, not shape', 'يعتمد عزم القصور على الكتلة الكلية فقط'], ['Shifting the pivot away from CM decreases rotational inertia', 'إزاحة المحور عن مركز الكتلة تقلل عزم القصور']]],
    ['Dual conditions for static equilibrium', 'شرطا الاتزان السكوني الكامل', 'Complete static equilibrium requires both zero net force (ΣF = 0) and zero net torque (Στ = 0) about any chosen pivot', 'يتطلب الاتزان السكوني انعدام محصلة القوى وانعدام محصلة العزوم حول أي محور', [['Zero net force guarantees zero net torque automatically', 'انعدام القوة المحصلة يضمن انعدام العزم دائماً'], ['Static equilibrium holds only if pivot is placed at the left end', 'يتحقق الاتزان حول الطرف الأيسر فقط'], ['A couple of equal opposite parallel forces has zero net torque', 'مزدوج القوى له عزم محصل صفري']]],
    ['Massive pulley unequal string tensions', 'اختلاف الشد على جانبي بكرة ذات كتلة', 'When an Atwood pulley possesses nonzero rotational inertia I, the two string tensions must differ so net torque (T2 - T1)R = Iα accelerates the pulley', 'عندما تملك البكرة عزم قصور فإن الشد على جانبيها يختلف لتوليد عزم يدور البكرة', [['Tensions on both sides of a heavy accelerating pulley remain equal', 'يتساوى الشد على جانبي بكرة ثقيلة متسارعة'], ['Pulley mass increases the linear acceleration of hanging blocks', 'تزيد كتلة البكرة تسارع الكتل المعلقة'], ['Frictionless massless strings cannot exert torque on a rough pulley', 'لا يولد الخيط عزماً على البكرة']]],
    ['Moment arm & line-of-action geometry', 'ذراع القوة وخط عملها في حساب العزم', 'A force whose line of action passes directly through the pivot has zero lever arm and produces zero torque regardless of magnitude', 'أي قوة يمر خط عملها بمحور الدوران ذراعها صفر وعزمها صفر مهما كبرت', [['A force pointing straight toward the hinge produces maximum torque', 'القوة المتجهة نحو المفصل تعطي أقصى عزم'], ['Doubling lever arm while halving force quadruples torque', 'مضاعفة الذراع وتنصيف القوة يضاعف العزم 4 مرات'], ['Torque is maximized when force is parallel to position vector r', 'يبلغ العزم أقصاه عندما توازي القوة ذراعها']]],
    ['Angular vs linear kinematics on rigid bodies', 'العلاقة بين الحركة الزاوية والخطية لجسم جاسئ', 'Every point on a spinning rigid wheel shares the same ω and α, whereas tangential speed v = rω and centripetal acceleration rω² scale linearly with radius r', 'تشترك كل نقاط القرص في السرعة والتسارع الزاوي بينما تتناسب السرعة المماسية مع نصف القطر', [['Points closer to the hub have higher angular velocity ω', 'النقاط القريبة من المركز سرعتها الزاوية أكبر'], ['All points on a rigid rotor share identical tangential speed v', 'كل النقاط لها السرعة المماسية نفسها'], ['Total linear acceleration of an accelerating rim point is purely radial', 'التسارع الكلي لنقطة على الحافة شعاعي فقط']]],
    ['Sign convention of rotational torque & α', 'اصطلاح إشارة العزم والتسارع الزاوي', 'Counterclockwise torques are conventionally positive; a spinning wheel slows down whenever net torque opposes its current angular velocity', 'تتباطأ العجلة الدوارة متى كان العزم المحصل معاكساً لاتجاه سرعتها الزاوية', [['Negative torque always decelerates a spinning disk', 'العزم السالب يبطئ الدوران دائماً'], ['Torque-time slope gives angular displacement', 'ميل منحنى العزم والزمن يعطي الإزاحة الزاوية'], ['Rotational inertia changes sign when rotation reverses', 'تتغير إشارة عزم القصور بانعكاس الدوران']]],
    ['Center-of-gravity placement for uniform beams', 'موقع مركز الثقل للعارضة المتجانسة', 'For torque calculations, the entire weight of a uniform rigid beam acts at its geometric midpoint', 'في حسابات العزوم يُعامل وزن العارضة المتجانسة كقوة مركزة في منتصفها الهندسي', [['Beam weight acts exclusively at the wall hinge', 'يؤثر وزن العارضة عند المفصل فقط'], ['Half the beam weight disappears in static equilibrium', 'يختفي نصف وزن العارضة في الاتزان'], ['Nonuniform beams always balance at their geometric center', 'تتزن العوارض غير المتجانسة في منتصفها الهندسي']]],
    ['Right-hand rule axial vector orientation', 'قاعدة اليد اليمنى لاتجاه المتجهات الزاوية', 'Angular velocity and torque vectors point along the axis of rotation perpendicular to the plane of circular motion', 'يتجه متجه السرعة الزاوية والعزم على طول محور الدوران عمودياً على مستوى الحركة', [['Angular velocity points tangentially around the rim', 'تتجه السرعة الزاوية مماسياً على الحافة'], ['Torque vector lies inside the plane of rotation', 'يقع متجه العزم داخل مستوى الدوران'], ['Reversing spin leaves the angular velocity vector unchanged', 'عكس الدوران لا يغير اتجاه متجه السرعة الزاوية']]],
  ],
  'apphys1-u6': [
    ['Rolling-without-slipping race down an incline', 'سباق الأجسام المتدحرجة على منحدر', 'Down a ramp, objects with smaller shape factor c = I/(MR²) (solid sphere < solid cylinder < hollow hoop) allocate more energy to translation and win regardless of mass or radius', 'يفوز في التدحرج الجسم ذو عامل الشكل الأصغر بغض النظر عن كتلته أو نصف قطره', [['A hollow hoop beats a solid sphere down a ramp', 'تسبق الحلقة المجوفة الكرة المصمتة'], ['Heavier solid cylinders always roll down faster than lighter ones', 'الأسطوانة الأثقل تتدحرج أسرع دائماً'], ['Static friction dissipates mechanical energy during pure rolling', 'يبدد الاحتكاك السكوني الطاقة في التدحرج النقي']]],
    ['Angular momentum conservation & kinetic energy change', 'حفظ الزخم الزاوي وتغير الطاقة الحركية الدورانية', 'When a skater pulls arms inward with zero external torque, L = Iω stays constant while Krot = L²/(2I) increases due to internal muscular work', 'عند ضم الذراعين يبقى الزخم الزاوي ثابتاً وتزداد الطاقة الحركية الدورانية بفضل الشغل الداخلي', [['Rotational kinetic energy remains unchanged when a skater pulls arms in', 'تبقى الطاقة الدورانية ثابتة عند ضم الذراعين'], ['Angular velocity decreases as rotational inertia shrinks', 'تقل السرعة الزاوية بنقص عزم القصور'], ['External gravity supplies the extra rotational energy', 'توفر الجاذبية الخارجية الطاقة الدورانية الزائدة']]],
    ['Static friction role in pure rolling', 'دور الاحتكاك السكوني في التدحرج دون انزلاق', 'Static friction provides the torque enabling pure rolling without slipping, doing zero net mechanical work because the contact point is instantaneously at rest', 'يوفر الاحتكاك السكوني العزم اللازم للتدحرج دون بذل شغل لأن نقطة التماس ساكنة لحظياً', [['Pure rolling requires zero friction on an inclined plane', 'لا يحتاج التدحرج النقي لأي احتكاك على منحدر'], ['The bottom contact point of a rolling wheel moves at speed v', 'تتحرك نقطة التماس السفلية بسرعة v'], ['Static friction converts half of rolling energy into heat', 'يحول الاحتكاك السكوني نصف الطاقة لحرارة']]],
    ['Kepler second law from angular momentum conservation', 'قانون كبلر الثاني من حفظ الزخم الزاوي', 'Central gravitational force exerts zero torque about the star, conserving orbital L = mrv⊥ so planets move fastest at perihelion and slowest at aphelion', 'لا تبذل الجاذبية المركزية عزماً فيُحفظ الزخم الزاوي ويسرع الكوكب عند الحضيض ويبطئ عند الأوج', [['Planets travel fastest at aphelion farthest from the sun', 'تسرع الكواكب عند الأوج الأبعد عن الشمس'], ['Orbital speed stays strictly constant along elliptical paths', 'تبقى السرعة المدارية ثابتة على القطع الناقص'], ['Gravitational torque accelerates planets near perihelion', 'يسارع عزم الجاذبية الكوكب عند الحضيض']]],
    ['Particle-rod collision pivoted vs free', 'تصادم جسيم مع قضيب مثبت بمحور مقابل حر', 'If a rod is fixed to a wall hinge, the hinge exerts an external linear impulse so linear momentum is NOT conserved, whereas angular momentum about the hinge IS conserved', 'في القضيب المثبت بمفصل لا يُحفظ الزخم الخطي بسبب دفع المفصل لكن يُحفظ الزخم الزاوي حول المفصل', [['Both linear and angular momentum are conserved for a hinged rod', 'يُحفظ الزخم الخطي والزاوي معاً لقضيب بمفصل'], ['Angular momentum is lost at a frictionless hinge', 'يُفقد الزخم الزاوي عند مفصل أملس'], ['Kinetic energy is conserved when clay sticks to a rod', 'تُحفظ الطاقة الحركية عند التصاق صلصال بقضيب']]],
    ['Rolling wheel instantaneous point speeds', 'سرعة النقاط المختلفة على عجلة متدحرجة', 'For pure rolling at center speed v, the bottom contact point has instantaneous speed 0 while the very top of the rim moves forward at 2v', 'في التدحرج النقي تكون سرعة القاع صفراً وسرعة القمة ضعف سرعة المركز 2v', [['Top and bottom of a rolling wheel both move at speed v', 'تتحرك القمة والقاع بالسرعة نفسها v'], ['Top of a rolling tire moves backward at -v', 'تتحرك قمة الإطار للخلف'], ['Center of mass speed equals 2Rω during pure rolling', 'سرعة المركز تساوي 2Rω']]],
    ['Torque-time graph area equals angular impulse', 'المساحة تحت منحنى العزم والزمن تساوي الدفع الزاوي', 'The signed area under a net torque vs time graph equals ΔL = IΔω', 'تساوي المساحة تحت منحنى العزم والزمن التغير في الزخم الزاوي', [['Area under a torque-time graph equals rotational work', 'المساحة تحت منحنى العزم والزمن تعطي الشغل'], ['Slope of torque-time equals angular momentum', 'ميل العزم والزمن يساوي الزخم الزاوي'], ['Zero net torque requires zero angular velocity', 'انعدام العزم يعني توقف الدوران']]],
    ['Slipping-to-rolling transition physics', 'الانتقال من الانزلاق إلى التدحرج النقي', 'A sliding bowling ball experiences backward kinetic friction that slows v_cm while applying forward torque increasing ω until v_cm = Rω', 'يبطئ الاحتكاك الحركي سرعة المركز ويزيد السرعة الزاوية حتى يتحقق شرط التدحرج النقي', [['Kinetic friction speeds up linear motion of a sliding bowling ball', 'يسرع الاحتكاك الحركي الحركة الخطية للكرة'], ['Mechanical energy is conserved during the slipping phase', 'تُحفظ الطاقة الميكانيكية أثناء الانزلاق'], ['Angular speed stays zero until the ball hits the pins', 'تبقى السرعة الزاوية صفراً طوال المسار']]],
  ],
  'apphys1-u7': [
    ['Amplitude independence of SHM period', 'استقلال الزمن الدوري للحركة التوافقية عن السعة', 'For ideal mass-spring systems (T = 2π√(m/k)) and small-angle pendulums (T = 2π√(L/g)), period is completely independent of amplitude', 'لا يعتمد الزمن الدوري للمهتز النابضي أو البندول البسيط على السعة', [['Doubling amplitude doubles the period of a spring oscillator', 'مضاعفة السعة تضاعف الزمن الدوري'], ['Heavier pendulum bobs swing with much shorter periods', 'كتلة البندول الأكبر تقصر الزمن الدوري'], ['Taking a spring oscillator to the Moon changes its period', 'يتغير الزمن الدوري للنابض على القمر']]],
    ['Phase extrema of x, v, and a in SHM', 'القيم العظمى للموضع والسرعة والتسارع في SHM', 'At equilibrium x = 0, speed and kinetic energy peak while net force and acceleration vanish; at turning points x = ±A, speed vanishes while |a| and U peak', 'عند الاتزان تبلغ السرعة ذروتها وينعدم التسارع وعند الانقلاب تنعدم السرعة ويبلغ التسارع ذروته', [['Acceleration is maximum as the mass passes through equilibrium', 'يبلغ التسارع ذروته عند موضع الاتزان'], ['Velocity and acceleration reach maximum values simultaneously', 'تبلغ السرعة والتسارع ذروتهما معاً'], ['Restoring force points away from equilibrium', 'تشير قوة الإرجاع بعيداً عن الاتزان']]],
    ['Vertical vs horizontal spring period equivalence', 'تساوي الزمن الدوري للنابض الرأسي والأفقي', 'Hanging a mass vertically shifts its equilibrium downward by mg/k but leaves oscillation period T = 2π√(m/k) unchanged', 'يُزيح تعليق الكتلة رأسياً موضع الاتزان فقط دون تغيير الزمن الدوري للنابض', [['Gravity halves the period of a vertical mass-spring system', 'تقلل الجاذبية الزمن الدوري للنابض الرأسي للنصف'], ['Vertical springs violate Hooke restoring proportionality', 'تخالف النوابض الرأسية قانون هوك'], ['Vertical spring period depends on gravitational g', 'يعتمد زمن النابض الرأسي على g']]],
    ['Pendulum period on Moon vs Earth', 'الزمن الدوري للبندول على القمر مقابل الأرض', 'Because T = 2π√(L/g), lowering gravitational field strength g on the Moon lengthens a pendulum period by √6 while leaving a spring-mass period unchanged', 'يزيد انخفاض جاذبية القمر الزمن الدوري للبندول بينما يبقى زمن النابض ثابتاً', [['Both pendulum and spring periods increase on the Moon', 'يزداد زمن البندول والنابض معاً على القمر'], ['Pendulums swing faster in weaker gravity', 'يتأرجح البندول أسرع في جاذبية أضعف'], ['Pendulum period scales directly with bob mass', 'يتناسب زمن البندول طردياً مع كتلته']]],
    ['SHM linear restoring force definition', 'تعريف قوة الإرجاع الخطية في SHM', 'Simple harmonic motion occurs strictly when net restoring force is directly proportional to negative displacement (F = -kx) so a = -ω²x', 'تحدث الحركة التوافقية البسيطة حصراً عندما تتناسب قوة الإرجاع طردياً ومعاكساً مع الإزاحة', [['Any periodic bouncing motion is simple harmonic motion', 'أي حركة دورية تعد توافقية بسيطة'], ['Acceleration is constant throughout simple harmonic motion', 'التسارع ثابت في الحركة التوافقية'], ['Restoring force is proportional to x² in SHM', 'تتناسب قوة الإرجاع مع مربع الإزاحة']]],
    ['Energy exchange frequency vs oscillation frequency', 'تردد تبادل الطاقة مقارنة بتردد التذبذب', 'Kinetic and potential energy each cycle between zero and E twice per complete mechanical oscillation period', 'تتذبذب الطاقة الحركية وطاقة الوضع مرتين خلال كل دورة ميكانيكية كاملة', [['Kinetic energy peaks only once per full SHM period', 'تبلغ الطاقة الحركية ذروتها مرة واحدة كل دورة'], ['Total mechanical energy oscillates sinusoidally in ideal SHM', 'تتذبذب الطاقة الكلية جيبياً في النظام المثالي'], ['Potential energy equals kinetic energy at x = A/2', 'تتساوى الطاقتان عند نصف السعة']]],
    ['Linearizing pendulum T² vs L lab graph', 'خطية العلاقة بين مربع الزمن الدوري وطول البندول', 'Plotting T² against L produces a straight line through the origin with slope 4π²/g, enabling precise experimental determination of g', 'رسم مربع الزمن الدوري مقابل الطول يعطي خطاً مستقيماً ميله 4π²/g لحساب g بدقة', [['Plotting T vs L yields a straight line through the origin', 'رسم T مقابل L يعطي خطاً مستقيماً'], ['The slope of T² vs L equals g directly', 'ميل T² مقابل L يساوي g مباشرة'], ['Adding mass shifts the slope of T² vs L', 'تغيير الكتلة يغير ميل الخط']]],
    ['Inelastic impact at equilibrium vs turning point', 'تأثير الالتصاق غير المرن عند الاتزان مقابل الانقلاب', 'Dropping clay onto an oscillating block at a turning point leaves amplitude and energy unchanged (mass rises so T lengthens); dropping it at equilibrium reduces energy and amplitude', 'إسقاط كتلة عند نقطة الانقلاب يُبقي السعة ثابتة بينما إسقاطها عند الاتزان يقلل الطاقة والسعة', [['Adding mass at the turning point reduces amplitude immediately', 'إضافة كتلة عند الانقلاب تقلل السعة فوراً'], ['Adding mass at equilibrium leaves mechanical energy conserved', 'إضافة كتلة عند الاتزان تحفظ الطاقة الميكانيكية'], ['Period stays identical after doubling the oscillating mass', 'يبقى الزمن الدوري ثابتاً بعد مضاعفة الكتلة']]],
  ],
  'apphys1-u8': [
    ['Hydrostatic paradox: depth-only pressure dependence', 'مفارقة الهيدروستاتيكا واعتماد الضغط على العمق فقط', 'Static fluid pressure P = P0 + ρgh depends only on fluid density and vertical depth h, completely independent of container width or shape', 'يعتمد ضغط المائع الساكن على الكثافة والعمق الرأسي فقط دون تأثر بشكل الوعاء', [['Wider tanks produce greater bottom pressure at the same depth', 'الخزان الأعرض يعطي ضغطاً أكبر عند العمق نفسه'], ['Hydrostatic pressure acts strictly downward, never sideways', 'يؤثر ضغط المائع لأسفل فقط'], ['Bottom force always equals the total weight of water in a tapered funnel', 'تساوي قوة القاع وزن السائل دائماً في الأوعية المخروطية']]],
    ['Archimedes buoyancy on floating vs sinking blocks', 'قوة الطفو للأجسام الطافية مقابل الغاطسة', 'A floating object displaces fluid weight equal to its own weight (Fb = mg), whereas a sunken denser object displaces its own volume with Fb < mg', 'يزيح الجسم الطافي وزناً من السائل يساوي وزنه بينما يزيح الغاطس حجمه بطفو أقل من وزنه', [['A sunken lead block experiences zero buoyant force', 'قوة الطفو صفر على كتلة رصاص غاطسة'], ['Pushing a submerged steel cube deeper doubles its buoyant force', 'زيادة عمق مكعب مغمور يضاعف قوة الطفو'], ['Buoyant force depends on the density of the submerged solid', 'تعتمد قوة الطفو على كثافة الجسم الصلب لا المائع']]],
    ['Melting ice cube water-level invariance', 'ثبات مستوى الماء عند ذوبان مكعب جليد طافٍ', 'Floating pure ice already displaces a mass of water equal to its own mass, so melting leaves the liquid water level completely unchanged', 'يزيح الجليد الطافي كتلة ماء تساوي كتلته فيبقى مستوى الماء ثابتاً عند ذوبانه', [['Melting floating ice causes the glass to overflow', 'يفيض الكأس عند ذوبان الجليد الطافي'], ['Melting floating ice drops the water level sharply', 'ينخفض مستوى الماء عند ذوبان الجليد'], ['Dropping a rock from a floating boat into the pond raises pond level', 'إلقاء حجر من قارب في بركة يرفع مستوى البركة']]],
    ['Bernoulli speed-pressure trade-off', 'علاقة برنولي العكسية بين السرعة والضغط', 'Along a horizontal streamline of ideal incompressible fluid, higher flow speed inside a constriction corresponds to lower static internal pressure', 'في التدفق الأفقي لمائع مثالي يرافق زيادة السرعة في التضيق انخفاض في الضغط الساكن', [['Faster fluid flow inside a narrow pipe produces higher internal pressure', 'السرعة الأعلى في الأنبوب الضيق تعطي ضغطاً أعلى'], ['Continuity equation requires volumetric flow rate to increase in narrow pipes', 'يزداد معدل التدفق الحجمي في التضيق'], ['Bernoulli equation applies to strongly viscous compressible shockwaves', 'تُطبق معادلة برنولي على الموائع اللزجة القابلة للانضغاط']]],
    ['Pascal principle & hydraulic work conservation', 'مبدأ باسكال وحفظ الشغل في المكبس الهيدروليكي', 'Hydraulic presses multiply force by A2/A1 while conserving ideal work (F1d1 = F2d2), requiring the small piston to travel proportionally farther', 'يضاعف المكبس القوة بنسبة المساحتين مع حفظ الشغل فيتحرك المكبس الصغير مسافة أكبر تناسبياً', [['Hydraulic lifts create extra mechanical energy via pressure multiplication', 'يخلق المكبس الهيدروليكي طاقة ميكانيكية إضافية'], ['Both pistons move identical distances when forces differ', 'يتحرك المكبسان المسافة نفسها'], ['Pressure is larger at the wide piston than at the narrow piston', 'الضغط أكبر عند المكبس العريض']]],
    ['Barometer & U-tube density comparison', 'البارومتر ومقارنة الكثافات في الأنبوب ذي الشعبتين', 'In an open U-tube holding two immiscible liquids, the less dense liquid stands at a taller vertical column above the interface to balance ρ1gh1 = ρ2gh2', 'في أنبوب ذي شعبتين يرتفع السائل الأقل كثافة بارتفاع أكبر لموازنة الضغط عند السطح الفاصل', [['The denser liquid rises higher above the interface in a U-tube', 'يرتفع السائل الأكثر كثافة أعلى'], ['Atmospheric pressure can lift water to arbitrary infinite heights by suction', 'يمكن للشفط رفع الماء لارتفاع لا نهائي'], ['Gauge pressure includes atmospheric pressure P0', 'يشمل الضغط المقاس الضغط الجوي']]],
    ['Ideal fluid assumptions for AP Physics 1', 'افتراضات المائع المثالي في فيزياء AP 1', 'Ideal Bernoulli/continuity modeling assumes incompressible (constant density), non-viscous, steady laminar flow with negligible turbulence', 'يفترض نموذج المائع المثالي تدفقاً غير قابل للانضغاط وعديم اللزوجة ومستقراً صفائحياً', [['Ideal fluid flow assumes high viscosity and turbulent eddies', 'يفترض المائع المثالي لزوجة عالية ودوامات'], ['Density doubles inside pipe constrictions for ideal liquids', 'تتضاعف كثافة السائل المثالي في التضيق'], ['Volume flow rate Q = Av has units of m²/s', 'وحدة معدل التدفق الحجمي هي m²/s']]],
    ['Apparent weight & scale-under-beaker third-law reaction', 'الوزن الظاهري ورد فعل الطفو على الميزان', 'When a string suspends a submerged block inside a beaker on a scale, the fluid pushes upward on the block by Fb and the block pushes downward on the fluid by Fb, raising the scale reading by Fb', 'يزيد غمر جسم معلق بخيط قراءة الميزان أسفل الكأس بمقدار قوة الطفو تطبيقاً لقانون نيوتن الثالث', [['Lowering a suspended block into water leaves the bottom scale unchanged', 'لا تتغير قراءة الميزان أسفل الكأس'], ['The scale reading increases by the full dry weight of the dense block', 'تزيد القراءة بكامل الوزن الجاف للكتلة'], ['Buoyancy violates Newton third law inside fluids', 'يخالف الطفو قانون نيوتن الثالث']]],
  ],
};

function buildPhys1Frqs(chId) {
  const u = Number(chId.replace('apphys1-u', ''));
  const [sEn, sAr] = SYS[u - 1];
  const m1 = 2 + (u % 3); const m2 = m1 + 2;
  const aAt = Number((((m2 - m1) * 10) / (m1 + m2)).toFixed(2));
  const tAt = Number((m1 * (10 + aAt)).toFixed(2));
  const h = 4 + u * 2; const v2 = 20 * h;
  const mA = 2; const vA = 6 + u * 2; const mB = 4; const vC = Number(((mA * vA) / (mA + mB)).toFixed(2));
  const k = 100 + u * 25; const A = 0.4; const Eshm = Number((0.5 * k * A * A).toFixed(2));
  const I = 2 + u; const tau = 12 + u * 4; const alpha = Number((tau / I).toFixed(2));
  const A1 = 8; const v1 = 2 + (u % 3); const A2 = 2; const v2f = (A1 * v1) / A2;
  const dP = Number((0.5 * (v2f * v2f - v1 * v1)).toFixed(1));
  const Vsub = Number((0.02 * u).toFixed(2)); const Fb = Math.round(10000 * Vsub);
  const v0 = 10 + u * 2; const tAir = 2; const Rproj = v0 * tAir;

  const labs = [
    ['Kinematics Motion-Sensor Track', 'مسار مجسات الحركة'],
    ['Force-Plate & Atwood Bench', 'منصة القوة وأتوود'],
    ['Work-Energy Ramp Suite', 'جناح الشغل والطاقة'],
    ['Air-Track Collision Bay', 'مختبر التصادمات الهوائي'],
    ['Torque & Pulley Rig', 'جهاز العزوم والبكرات'],
    ['Rolling & Gyroscope Bench', 'منصة التدحرج والجيروسكوب'],
    ['SHM Spring & Pendulum Lab', 'مختبر الحركة التوافقية'],
    ['Hydrostatics & Venturi Flume', 'قناة الهيدروستاتيكا وفنتوري'],
  ];
  const [labEn, labAr] = labs[u - 1];

  const raw = [
    {
      qEn: `Atwood Dynamics & Tension FRQ (Unit ${u}, ${sEn}): An ideal pulley connects hanging masses \\(m_1 = ${m1}\\,\\text{kg}\\) and \\(m_2 = ${m2}\\,\\text{kg}\\) released from rest (\\(g = 10\\,\\text{m/s}^2\\)).`,
      qAr: `سؤال مقالي لآلة أتوود (وحدة ${u}، ${sAr}): بكرة مثالية تربط كتلتين \\(${m1}\\,\\text{kg}\\) و\\(${m2}\\,\\text{kg}\\) تنطلقان من السكون.`,
      solEn: `(a) \\(a = ${aAt}\\,\\text{m/s}^2\\). (b) \\(T = ${tAt}\\,\\text{N}\\). (c) After 2 s, \\(\\Delta y = ${Number((2 * aAt).toFixed(2))}\\,\\text{m}\\).`,
      solAr: `(a) \\(${aAt}\\). (b) \\(${tAt}\\). (c) \\(${Number((2 * aAt).toFixed(2))}\\).`,
      parts: [
        makeSimplePart('(a)', 'Compute the acceleration magnitude of the two-mass system in m/s^2.', 'احسب مقدار تسارع النظام.', aAt, 3, 'numeric', 'Applies (m2-m1)g/(m1+m2)', 'يطبق قانون نيوتن للنظام', `Obtains ${aAt}`, `يحصل على ${aAt}`),
        makeSimplePart('(b)', 'Determine the string tension T in newtons.', 'حدد قوة الشد في الخيط.', tAt, 3, 'numeric', 'Uses T = m1(g + a)', 'يطبق معادلة الكتلة الصاعدة', `Obtains ${tAt} N`, `يحصل على ${tAt}`),
        makeSimplePart('(c)', 'Find the vertical distance each block travels in the first 2.0 s.', 'أوجد المسافة الرأسية خلال أول ثانيتين.', Number((2 * aAt).toFixed(2)), 2, 'numeric', 'Uses 0.5 a t^2 with t=2', 'يطبق 0.5at^2', `Obtains ${(2 * aAt).toFixed(2)} m`, `يحصل على ${(2 * aAt).toFixed(2)}`),
      ],
    },
    {
      qEn: `Roller-Coaster Mechanical Energy FRQ (Unit ${u}): A \\(2\\,\\text{kg}\\) cart starts from rest at vertical height \\(h = ${h}\\,\\text{m}\\) on a frictionless track (\\(g = 10\\,\\text{m/s}^2\\)).`,
      qAr: `سؤال مقالي لحفظ الطاقة الميكانيكية (وحدة ${u}): تنطلق عربة \\(2\\,\\text{kg}\\) من السكون من ارتفاع \\(${h}\\,\\text{m}\\) على مسار أملس.`,
      solEn: `(a) \\(U_g = ${20 * h}\\,\\text{J}\\). (b) \\(v^2 = ${v2}\\). (c) At \\(h/2\\), \\(K = ${10 * h}\\,\\text{J}\\).`,
      solAr: `(a) \\(${20 * h}\\). (b) \\(${v2}\\). (c) \\(${10 * h}\\).`,
      parts: [
        makeSimplePart('(a)', 'Calculate initial gravitational potential energy in joules.', 'احسب طاقة الوضع الابتدائية بالجول.', 20 * h, 2, 'numeric', 'Applies mgh', 'يطبق mgh', `Obtains ${20 * h} J`, `يحصل على ${20 * h}`),
        makeSimplePart('(b)', 'Compute speed-squared v^2 at ground level (y=0).', 'احسب مربع السرعة عند القاع.', v2, 3, 'numeric', 'Equates 0.5mv^2 = mgh -> v^2 = 2gh', 'يساوي طاقة الحركة بالوضع', `Obtains ${v2}`, `يحصل على ${v2}`),
        makeSimplePart('(c)', 'Determine kinetic energy when passing midpoint height h/2.', 'حدد الطاقة الحركية عند نصف الارتفاع.', 10 * h, 3, 'numeric', 'Identifies K = 0.5 mgh', 'يحدد نصف الطاقة الكلية', `Obtains ${10 * h} J`, `يحصل على ${10 * h}`),
      ],
    },
    {
      qEn: `Inelastic Air-Track Collision FRQ (Unit ${u}): Glider A (\\(2\\,\\text{kg}\\), \\(${vA}\\,\\text{m/s}\\)) strikes and couples with stationary glider B (\\(4\\,\\text{kg}\\)).`,
      qAr: `سؤال مقالي للتصادم غير المرن (وحدة ${u}): يصطدم منزلق \\(2\\,\\text{kg}\\) بسرعة \\(${vA}\\,\\text{m/s}\\) بمنزلق ساكن \\(4\\,\\text{kg}\\) ويلتحمان.`,
      solEn: `(a) \\(p_i = ${mA * vA}\\). (b) \\(v_f = ${vC}\\,\\text{m/s}\\). (c) \\(K_i = ${vA * vA}\\,\\text{J}\\).`,
      solAr: `(a) \\(${mA * vA}\\). (b) \\(${vC}\\). (c) \\(${vA * vA}\\).`,
      parts: [
        makeSimplePart('(a)', 'Calculate initial system momentum in kg·m/s.', 'احسب الزخم الابتدائي للنظام.', mA * vA, 2, 'numeric', 'Computes mA vA', 'يحسب mA vA', `Obtains ${mA * vA}`, `يحصل على ${mA * vA}`),
        makeSimplePart('(b)', 'Determine the common post-collision velocity in m/s.', 'حدد السرعة المشتركة بعد الالتحام.', vC, 3, 'numeric', 'Divides total momentum by 6 kg', 'يقسم الزخم على الكتلة الكلية', `Obtains ${vC}`, `يحصل على ${vC}`),
        makeSimplePart('(c)', 'Calculate the initial kinetic energy of glider A before impact (in J).', 'احسب الطاقة الحركية الابتدائية للمنزلق الأول.', vA * vA, 3, 'numeric', 'Applies 0.5(2)vA^2', 'يطبق 0.5mv^2', `Obtains ${vA * vA} J`, `يحصل على ${vA * vA}`),
      ],
    },
    {
      qEn: `Horizontal Spring SHM Analysis FRQ (Unit ${u}): A \\(1\\,\\text{kg}\\) block attached to a spring (\\(k = ${k}\\,\\text{N/m}\\)) oscillates frictionlessly with amplitude \\(A = 0.4\\,\\text{m}\\).`,
      qAr: `سؤال مقالي للحركة التوافقية البسيطة (وحدة ${u}): كتلة \\(1\\,\\text{kg}\\) على نابض ثابته \\(${k}\\) تتذبذب بسعة \\(0.4\\,\\text{m}\\).`,
      solEn: `(a) \\(E = ${Eshm}\\,\\text{J}\\). (b) \\(F_{\\max} = ${Number((k * A).toFixed(1))}\\,\\text{N}\\). (c) \\(v_{\\max}^2 = ${Number((2 * Eshm).toFixed(2))}\\).`,
      solAr: `(a) \\(${Eshm}\\). (b) \\(${Number((k * A).toFixed(1))}\\). (c) \\(${Number((2 * Eshm).toFixed(2))}\\).`,
      parts: [
        makeSimplePart('(a)', 'Compute total mechanical energy E in joules.', 'احسب الطاقة الميكانيكية الكلية بالجول.', Eshm, 3, 'numeric', 'Applies 0.5 k A^2', 'يطبق 0.5kA^2', `Obtains ${Eshm} J`, `يحصل على ${Eshm}`),
        makeSimplePart('(b)', 'Find maximum restoring force magnitude at x = A (in N).', 'أوجد أقصى قوة إرجاع عند أقصى إزاحة.', Number((k * A).toFixed(1)), 2, 'numeric', 'Applies F = kA', 'يطبق قانون هوك', `Obtains ${(k * A).toFixed(1)} N`, `يحصل على ${(k * A).toFixed(1)}`),
        makeSimplePart('(c)', 'Determine squared maximum speed v_max^2 at x = 0.', 'حدد مربع السرعة القصوى عند الاتزان.', Number((2 * Eshm).toFixed(2)), 3, 'numeric', 'Uses 0.5(1)v^2 = E', 'يساوي طاقة الحركة بالطاقة الكلية', `Obtains ${(2 * Eshm).toFixed(2)}`, `يحصل على ${(2 * Eshm).toFixed(2)}`),
      ],
    },
    {
      qEn: `Rotational Flywheel Dynamics FRQ (Unit ${u}): A rotor of inertia \\(I = ${I}\\,\\text{kg}\\cdot\\text{m}^2\\) starts from rest under constant net torque \\(\\tau = ${tau}\\,\\text{N}\\cdot\\text{m}\\) for 3 s.`,
      qAr: `سؤال مقالي لديناميكا الحدافة الدوارة (وحدة ${u}): حدافة عزم قصورها \\(${I}\\) تبدأ من السكون بعزم ثابت \\(${tau}\\) لمدة 3 ثوانٍ.`,
      solEn: `(a) \\(\\alpha = ${alpha}\\). (b) \\(\\omega = ${Number((alpha * 3).toFixed(2))}\\). (c) \\(\\Delta L = ${tau * 3}\\).`,
      solAr: `(a) \\(${alpha}\\). (b) \\(${Number((alpha * 3).toFixed(2))}\\). (c) \\(${tau * 3}\\).`,
      parts: [
        makeSimplePart('(a)', 'Calculate angular acceleration α in rad/s^2.', 'احسب التسارع الزاوي.', alpha, 3, 'numeric', 'Applies α = τ/I', 'يطبق قانون نيوتن الدوراني', `Obtains ${alpha}`, `يحصل على ${alpha}`),
        makeSimplePart('(b)', 'Find angular speed ω after 3.0 s.', 'أوجد السرعة الزاوية بعد 3 ثوانٍ.', Number((alpha * 3).toFixed(2)), 2, 'numeric', 'Applies ω = αt', 'يطبق ω = αt', `Obtains ${(alpha * 3).toFixed(2)}`, `يحصل على ${(alpha * 3).toFixed(2)}`),
        makeSimplePart('(c)', 'Compute angular impulse ΔL delivered over 3.0 s.', 'احسب الدفع الزاوي خلال 3 ثوانٍ.', tau * 3, 3, 'numeric', 'Computes τ Δt', 'يحسب العزم في الزمن', `Obtains ${tau * 3}`, `يحصل على ${tau * 3}`),
      ],
    },
    {
      qEn: `Venturi Pipe Continuity & Bernoulli FRQ (Unit ${u}): Freshwater (\\(\\rho = 1000\\,\\text{kg/m}^3\\)) enters a horizontal pipe (\\(A_1 = 8\\,\\text{cm}^2\\), \\(v_1 = ${v1}\\,\\text{m/s}\\)) and narrows to \\(A_2 = 2\\,\\text{cm}^2\\).`,
      qAr: `سؤال مقالي لأنبوب فنتوري وبرنولي (وحدة ${u}): يتدفق ماء عذب عبر مقطع \\(8\\,\\text{cm}^2\\) بسرعة \\(${v1}\\,\\text{m/s}\\) نحو تضيق \\(2\\,\\text{cm}^2\\).`,
      solEn: `(a) \\(v_2 = ${v2f}\\,\\text{m/s}\\). (b) \\(\\Delta P = ${dP}\\,\\text{kPa}\\). (c) Flow ratio \\(v_2/v_1 = 4\\).`,
      solAr: `(a) \\(${v2f}\\). (b) \\(${dP}\\). (c) 4.`,
      parts: [
        makeSimplePart('(a)', 'Compute exit speed v2 in the narrow throat (in m/s).', 'احسب السرعة في التضيق.', v2f, 3, 'numeric', 'Applies A1v1 = A2v2', 'يطبق معادلة الاستمرارية', `Obtains ${v2f} m/s`, `يحصل على ${v2f}`),
        makeSimplePart('(b)', 'Calculate the Bernoulli pressure drop P1 - P2 in kPa.', 'احسب هبوط الضغط بوحدة kPa.', dP, 3, 'numeric', 'Applies 0.5ρ(v2^2 - v1^2)', 'يطبق معادلة برنولي', `Obtains ${dP} kPa`, `يحصل على ${dP}`),
        makeSimplePart('(c)', 'State the speed multiplication factor v2 / v1.', 'اذكر معامل تضاعف السرعة.', 4, 2, 'numeric', 'Computes A1/A2 = 8/2 = 4', 'يقسم المساحتين', 'Obtains 4', 'يحصل على 4'),
      ],
    },
    {
      qEn: `Archimedes Buoyancy & Apparent Weight FRQ (Unit ${u}): A solid metal cube of volume \\(V = ${Vsub.toFixed(2)}\\,\\text{m}^3\\) and dry weight \\(${Fb + 120}\\,\\text{N}\\) is submerged in freshwater (\\(\\rho = 1000\\,\\text{kg/m}^3\\), \\(g = 10\\,\\text{m/s}^2\\)).`,
      qAr: `سؤال مقالي لقوة الطفو والوزن الظاهري (وحدة ${u}): مكعب حجمه \\(${Vsub.toFixed(2)}\\,\\text{m}^3\\) ووزنه الجاف \\(${Fb + 120}\\,\\text{N}\\) يُغمر في ماء عذب.`,
      solEn: `(a) \\(F_b = ${Fb}\\,\\text{N}\\). (b) Submerged tension \\(T = 120\\,\\text{N}\\). (c) Bottom beaker scale rises by \\(${Fb}\\,\\text{N}\\).`,
      solAr: `(a) \\(${Fb}\\). (b) 120. (c) \\(${Fb}\\).`,
      parts: [
        makeSimplePart('(a)', 'Calculate the upward buoyant force Fb in newtons.', 'احسب قوة الطفو بالنيوتن.', Fb, 3, 'numeric', 'Applies ρVg', 'يطبق قانون أرخميدس', `Obtains ${Fb} N`, `يحصل على ${Fb}`),
        makeSimplePart('(b)', 'Determine the supporting string tension T while fully submerged.', 'حدد الشد في الخيط أثناء الغمر.', 120, 3, 'numeric', 'Subtracts Fb from dry weight', 'يطرح الطفو من الوزن', 'Obtains 120 N', 'يحصل على 120'),
        makeSimplePart('(c)', 'By how many newtons does the reading of a scale beneath the water tank increase?', 'بكم نيوتن تزيد قراءة الميزان أسفل الخزان؟', Fb, 2, 'numeric', 'Applies Newton 3rd law reaction = Fb', 'يطبق قانون نيوتن الثالث', `Obtains ${Fb} N`, `يحصل على ${Fb}`),
      ],
    },
    {
      qEn: `Horizontal Projectile Kinematics FRQ (Unit ${u}): A ball launches horizontally at \\(v_x = ${v0}\\,\\text{m/s}\\) from a cliff and lands after \\(t = 2.0\\,\\text{s}\\) (\\(g = 10\\,\\text{m/s}^2\\)).`,
      qAr: `سؤال مقالي للمقذوف الأفقي (وحدة ${u}): تنطلق كرة أفقياً بسرعة \\(${v0}\\,\\text{m/s}\\) وتصل الأرض بعد ثانيتين.`,
      solEn: `(a) Cliff height \\(h = 20\\,\\text{m}\\). (b) Range \\(R = ${Rproj}\\,\\text{m}\\). (c) Vertical landing speed \\(v_y = 20\\,\\text{m/s}\\).`,
      solAr: `(a) 20. (b) \\(${Rproj}\\). (c) 20.`,
      parts: [
        makeSimplePart('(a)', 'Calculate cliff release height h in meters.', 'احسب ارتفاع الجرف بالمتر.', 20, 2, 'numeric', 'Applies 0.5gt^2', 'يطبق 0.5gt^2', 'Obtains 20 m', 'يحصل على 20'),
        makeSimplePart('(b)', 'Compute horizontal landing range R in meters.', 'احسب المدى الأفقي بالمتر.', Rproj, 3, 'numeric', 'Applies R = vx t', 'يطبق R = vx t', `Obtains ${Rproj} m`, `يحصل على ${Rproj}`),
        makeSimplePart('(c)', 'Find the vertical velocity magnitude |vy| right before impact (in m/s).', 'أوجد مقدار السرعة الرأسية قبل الاصطدام.', 20, 3, 'numeric', 'Applies vy = gt', 'يطبق vy = gt', 'Obtains 20 m/s', 'يحصل على 20'),
      ],
    },
  ];

  return buildUnitFrqs(chId, domainMap[chId], raw.map((f, fi) => ({
    ...f,
    ...makeDistinctFrqStem(u, fi, labEn, labAr, `${domainMap[chId]} FRQ ${fi + 1}`, `مهمة ${fi + 1} في الوحدة ${u}`, f.qEn, f.qAr),
  })));
}

function main() {
  const pool = [];
  for (let u = 1; u <= 8; u++) {
    const chId = `apphys1-u${u}`;
    const qFams = Q[chId].map((fn, fi) =>
      buildQuantFamily(`quant-${fi + 1}`, 10, (i) => ({ ...fn(i), actorShift: fi, styleShift: u + fi }))
    );
    const cItems = [];
    const cList = CONCEPTS[chId];
    for (let ci = 0; ci < cList.length; ci++) {
      const [tEn, tAr, ansEn, ansAr, dist] = cList[ci];
      for (let v = 0; v < 10; v++) {
        const [angEn, angAr] = ANGLES[(v + ci) % ANGLES.length];
        const [spEn, spAr] = SYS[(u * 2 + ci * 3 + v) % SYS.length];
        const stem = makeDistinctConceptStem('AP Physics 1', u, ci, v, tEn, tAr, spEn, spAr, angEn, angAr);
        cItems.push({
          subskill: `concept-${ci + 1}`,
          qEn: stem.qEn, qAr: stem.qAr, ansEn, ansAr, dist,
          solEn: `By College Board AP Physics 1 CED principles for ${tEn}: ${ansEn}.`,
          solAr: `وفق منهج فيزياء AP 1 حول ${tAr}: ${ansAr}.`,
        });
      }
    }
    pool.push(...H.buildApUnitPool({ domainMap, chId, mcqQuota: 160, quantFamilies: qFams, conceptItems: cItems, frqSpecs: buildPhys1Frqs(chId) }));
  }
  H.assertCleanApBank('apphys1', pool, 160, 8);
}

main();
