'use strict';

/**
 * Zero-Redundancy Schema v2 Bank Generator for AP Physics C: Mechanics (`apphyscm`).
 * 8 Calculus-Based College Board CED Chapters (Units 1–7 + Gravitation/Shell Theorem) × (160 MCQ + 8 FRQ) = 1,344 items.
 */

const { H, buildQuantFamily, buildUnitFrqs, makeSimplePart, makeDistinctFrqStem, makeDistinctConceptStem } = require('./ap_sci_bank_core');
const { domainMap } = H.loadDomainMap('apphyscm');

const SYS = [
  ['variable-thrust test rocket', 'صاروخ اختبار متغير الدفع'],
  ['viscous-drag vertical drop sphere', 'كرة ساقطة بمقاومة لزوجة'],
  ['anharmonic potential-well bead', 'خرزة في بئر جهد لا خطي'],
  ['nonuniform linear density rod', 'قضيب متغير الكثافة الخطية'],
  ['compound physical pendulum bar', 'بندول فيزيائي مركب'],
  ['torsional wire disk oscillator', 'مهتز قرصي بسلك ليّ'],
  ['eccentric planetary transfer probe', 'مسبار مداري إهليلجي'],
  ['rolling cylindrical yo-yo spool', 'بكرة أسطوانية متدحرجة'],
  ['nonlinear stiffening spring rail', 'مسار بنابض غير خطي'],
  ['variable-mass conveyor hopper', 'ناقل متغير الكتلة'],
  ['hollow planetary shell tunnel', 'نفق داخل قشرة كوكبية'],
  ['rotating dumbbell rigid frame', 'إطار دوار صلب'],
];

const ANGLES = [
  ['differential-equation analysis', 'تحليل المعادلة التفاضلية'],
  ['definite-integral evaluation', 'تقييم التكامل المحدد'],
  ['asymptotic terminal-limit check', 'فحص الحد التقاربي النهائي'],
  ['potential-gradient stability test', 'اختبار استقرار تدرج الجهد'],
  ['continuous mass-element integration', 'تكامل عناصر الكتلة المتصلة'],
  ['vector cross-product verification', 'التحقق من الضرب الاتجاهي'],
  ['small-oscillation ODE linearization', 'خطية معادلة الاهتزاز الصغير'],
  ['orbital angular-momentum synthesis', 'توليف الزخم الزاوي المداري'],
  ['variational scaling check', 'فحص التناسب التغيري'],
  ['calculus boundary-condition audit', 'تدقيق الشروط الحدية التفاضلية'],
];

const Q = {
  'apphyscm-u1': [
    (i) => { const c = 2 + i; const t = 2 + (i % 3); const v = 3 * c * t * t; return {
      ctxEn: `cubic trajectory instantaneous velocity dx/dt #${i + 1}`, ctxAr: `السرعة اللحظية من مشتقة الموضع #${i + 1}`,
      bodyEn: `a particle follows \\(x(t) = ${c}t^3\\,\\text{m}\\) along the x-axis`,
      bodyAr: `يتحرك جسيم وفق \\(x(t) = ${c}t^3\\,\\text{m}\\)`,
      askEn: `the instantaneous velocity \\(v = dx/dt\\) at \\(t = ${t}\\,\\text{s}\\) (in m/s)`, askAr: `السرعة اللحظية عند \\(t = ${t}\\,\\text{s}\\)`,
      val: v, dec: 0, sympy_cert: H.sympyRatCert(`sp.diff(${c}*t**3, t).subs(t, ${t})`),
      solEn: `\\(v(t) = ${3 * c}t^2 \\Rightarrow v(${t}) = ${v}\\,\\text{m/s}\\).`, solAr: `السرعة اللحظية \\(${v}\\).`,
    }; },
    (i) => { const a = 2 + i; const t = 3; const acc = 6 * a * t; return {
      ctxEn: `second-derivative acceleration d²x/dt² #${i + 1}`, ctxAr: `التسارع اللحظي من المشتقة الثانية #${i + 1}`,
      bodyEn: `position obeys \\(x(t) = ${a}t^3 + 4t\\,\\text{m}\\)`,
      bodyAr: `يتبع الموضع العلاقة \\(x(t) = ${a}t^3 + 4t\\,\\text{m}\\)`,
      askEn: 'the acceleration \\(a = d^2x/dt^2\\) at \\(t = 3\\,\\text{s}\\) in \\(\\text{m/s}^2\\)', askAr: 'التسارع عند 3 ثوانٍ',
      val: acc, dec: 0, sympy_cert: H.sympyRatCert(`sp.diff(${a}*t**3 + 4*t, t, 2).subs(t, 3)`),
      solEn: `\\(a(t) = ${6 * a}t \\Rightarrow a(3) = ${acc}\\,\\text{m/s}^2\\).`, solAr: `التسارع \\(${acc}\\).`,
    }; },
    (i) => { const k = 3 + i * 3; const T = 2; const dx = (k * T ** 3) / 3; return {
      ctxEn: `definite-integral displacement from v(t) #${i + 1}`, ctxAr: `الإزاحة بتكامل دالة السرعة #${i + 1}`,
      bodyEn: `velocity varies as \\(v(t) = ${k}t^2\\,\\text{m/s}\\) from \\(t = 0\\) to \\(t = 2\\,\\text{s}\\)`,
      bodyAr: `تتغير السرعة وفق \\(v(t) = ${k}t^2\\) من 0 إلى 2 ثانية`,
      askEn: 'the displacement \\(\\int_0^2 v(t)\\,dt\\) in meters', askAr: 'الإزاحة الكلية بالمتر',
      val: dx, dec: 0, sympy_cert: H.sympyRatCert(`sp.integrate(${k}*t**2, (t, 0, 2))`),
      solEn: `\\(\\Delta x = [${k / 3}t^3]_0^2 = ${dx}\\,\\text{m}\\).`, solAr: `الإزاحة تساوي \\(${dx}\\,\\text{m}\\).`,
      figure: i < 5 ? { type: 'plot', title: 'Velocity v(t) = kt^2', xLabel: 't (s)', yLabel: 'v (m/s)', xl: [0, 3], yl: [0, 50], fns: [{ expr: `${k}*x^2`, label: 'v(t)' }], pts: [{ x: 2, y: 4 * k, label: 't=2' }] } : undefined,
    }; },
    (i) => { const b = 4 + i * 2; const T = 3; const dv = (b * T * T) / 2; return {
      ctxEn: `velocity change from linear jerk a(t) #${i + 1}`, ctxAr: `تغير السرعة من تكامل التسارع #${i + 1}`,
      bodyEn: `a rocket accelerates along \\(a(t) = ${b}t\\,\\text{m/s}^2\\) starting from rest for \\(3\\,\\text{s}\\)`,
      bodyAr: `يتسارع صاروخ وفق \\(a(t) = ${b}t\\) من السكون لمدة 3 ثوانٍ`,
      askEn: 'the final velocity \\(\\int_0^3 a(t)\\,dt\\) in m/s', askAr: 'السرعة النهائية بالمتر/ثانية',
      val: dv, dec: 0, sympy_cert: H.sympyRatCert(`sp.integrate(${b}*t, (t, 0, 3))`),
      solEn: `\\(v(3) = \\tfrac{1}{2}(${b})(9) = ${dv}\\,\\text{m/s}\\).`, solAr: `السرعة النهائية \\(${dv}\\).`,
    }; },
    (i) => { const p = 2 + i; const q = 3 + (i % 4); const t = 2; const v = Math.hypot(2 * p * t, q); const vx = 3 * (i + 1); const vy = 4 * (i + 1); const spd = 5 * (i + 1); return {
      ctxEn: `2D parametric trajectory instantaneous speed #${i + 1}`, ctxAr: `مقدار السرعة اللحظية في مسار بارامتري #${i + 1}`,
      bodyEn: `a 2D particle follows \\(\\vec{r}(t) = (${vx}t)\\hat{\\imath} + (${vy}t)\\hat{\\jmath}\\,\\text{m}\\)`,
      bodyAr: `يتحرك جسيم وفق \\(\\vec{r}(t) = (${vx}t)\\hat{\\imath} + (${vy}t)\\hat{\\jmath}\\)`,
      askEn: 'the constant speed magnitude \\(|d\\vec{r}/dt|\\) in m/s', askAr: 'مقدار السرعة الثابتة',
      val: spd, dec: 0, sympy_cert: H.sympyRatCert(`sp.sqrt(${vx}**2 + ${vy}**2)`),
      solEn: `\\(|\\vec{v}| = \\sqrt{${vx}^2 + ${vy}^2} = ${spd}\\,\\text{m/s}\\).`, solAr: `مقدار السرعة \\(${spd}\\).`,
    }; },
    (i) => { const k = 2 + i; const x = 3; const a = k * k * x; return {
      ctxEn: `position-dependent velocity chain-rule a = v dv/dx #${i + 1}`, ctxAr: `التسارع بقاعدة السلسلة v dv/dx #${i + 1}`,
      bodyEn: `velocity depends on position as \\(v(x) = ${k}x\\,\\text{m/s}\\)`,
      bodyAr: `تعتمد السرعة على الموضع وفق \\(v(x) = ${k}x\\)`,
      askEn: 'the acceleration \\(a = v\\,dv/dx\\) at \\(x = 3\\,\\text{m}\\) in \\(\\text{m/s}^2\\)', askAr: 'التسارع عند الموضع 3 متر',
      val: a, dec: 0, sympy_cert: H.sympyRatCert(`(${k}*x * sp.diff(${k}*x, x)).subs(x, 3)`),
      solEn: `\\(a = (${k}x)(${k}) = ${k * k}x \\Rightarrow a(3) = ${a}\\,\\text{m/s}^2\\).`, solAr: `التسارع يساوي \\(${a}\\).`,
    }; },
    (i) => { const A = 6 + i * 2; const tPeak = A / 2; return {
      ctxEn: `turning-point time from quadratic velocity #${i + 1}`, ctxAr: `لحظة السكون اللحظي من مشتقة الموضع #${i + 1}`,
      bodyEn: `a cart moves along \\(x(t) = ${A}t - t^2\\,\\text{m}\\)`,
      bodyAr: `يتحرك جسم وفق \\(x(t) = ${A}t - t^2\\)`,
      askEn: 'the time \\(t\\) (in s) when instantaneous velocity equals zero', askAr: 'الزمن الذي تنعدم عنده السرعة',
      val: tPeak, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${A}, 2)`),
      solEn: `\\(v(t) = ${A} - 2t = 0 \\Rightarrow t = ${tPeak}\\,\\text{s}\\).`, solAr: `ينعدم السرعة عند \\(${tPeak}\\,\\text{s}\\).`,
    }; },
    (i) => { const c = 1 + i; const jerk = 6 * c; return {
      ctxEn: `third-derivative constant jerk d³x/dt³ #${i + 1}`, ctxAr: `المشتقة الثالثة للموضع (الرجفة) #${i + 1}`,
      bodyEn: `elevator displacement follows \\(x(t) = ${c}t^3 + 5t^2\\,\\text{m}\\)`,
      bodyAr: `تتبع إزاحة مصعد العلاقة \\(x(t) = ${c}t^3 + 5t^2\\)`,
      askEn: 'the constant jerk \\(j = d^3x/dt^3\\) in \\(\\text{m/s}^3\\)', askAr: 'مقدار المشتقة الثالثة للتسارع',
      val: jerk, dec: 0, sympy_cert: H.sympyRatCert(`sp.diff(${c}*t**3 + 5*t**2, t, 3)`),
      solEn: `\\(d^3x/dt^3 = 6(${c}) = ${jerk}\\,\\text{m/s}^3\\).`, solAr: `المشتقة الثالثة \\(${jerk}\\).`,
    }; },
  ],
  'apphyscm-u2': [
    (i) => { const m = 2 + (i % 5); const b = [1, 2, 4, 5, 1, 2, 4, 5, 2, 4][i]; const vt = Number(((m * 10) / b).toFixed(2)); return {
      ctxEn: `linear viscous drag terminal velocity #${i + 1}`, ctxAr: `السرعة الحدية في مقاومة خطية #${i + 1}`,
      bodyEn: `a \\(${m}\\,\\text{kg}\\) sphere falls under linear drag \\(F_d = -bv\\) with \\(b = ${b}\\,\\text{N}\\cdot\\text{s/m}\\) (\\(g = 10\\,\\text{m/s}^2\\))`,
      bodyAr: `تسقط كرة \\(${m}\\,\\text{kg}\\) تحت مقاومة خطية ثابته \\(b = ${b}\\)`,
      askEn: 'the terminal velocity \\(v_t = mg/b\\) in m/s', askAr: 'السرعة الحدية النهائية',
      val: vt, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${m} * 10, ${b})`),
      solEn: `At terminal speed \\(bv_t = mg \\Rightarrow v_t = ${m}(10)/${b} = ${vt}\\,\\text{m/s}\\).`, solAr: `السرعة الحدية \\(${vt}\\).`,
    }; },
    (i) => { const m = 4 + i * 2; const b = 2; const tau = m / b; return {
      ctxEn: `linear drag exponential time constant #${i + 1}`, ctxAr: `الثابت الزمني للهبوط الأسي في مقاومة الهواء #${i + 1}`,
      bodyEn: `a \\(${m}\\,\\text{kg}\\) drop probe obeys \\(m\\,dv/dt = mg - bv\\) with \\(b = 2\\,\\text{kg/s}\\)`,
      bodyAr: `جسم كتلته \\(${m}\\,\\text{kg}\\) يخضع لمعادلة مقاومة خطية معاملها \\(b = 2\\)`,
      askEn: 'the velocity time constant \\(\\tau = m/b\\) in seconds', askAr: 'الثابت الزمني بالثانية',
      val: tau, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${m}, 2)`),
      solEn: `\\(\\tau = m/b = ${m}/2 = ${tau}\\,\\text{s}\\).`, solAr: `الثابت الزمني \\(${tau}\\,\\text{s}\\).`,
    }; },
    (i) => { const m = 2 + (i % 4); const c = 0.5; const vt2 = (m * 10) / c; return {
      ctxEn: `quadratic aerodynamic drag terminal speed-squared #${i + 1}`, ctxAr: `السرعة الحدية في المقاومة التربيعية #${i + 1}`,
      bodyEn: `a \\(${m}\\,\\text{kg}\\) capsule experiences quadratic air drag \\(F_d = cv^2\\) with \\(c = 0.5\\,\\text{kg/m}\\) (\\(g = 10\\,\\text{m/s}^2\\))`,
      bodyAr: `كبسولة \\(${m}\\,\\text{kg}\\) تتعرض لمقاومة تربيعية \\(0.5v^2\\)`,
      askEn: 'the squared terminal speed \\(v_t^2 = mg/c\\) in \\(\\text{m}^2/\\text{s}^2\\)', askAr: 'مربع السرعة الحدية',
      val: vt2, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(20 * ${m})`),
      solEn: `\\(v_t^2 = mg/c = ${m}(10)/0.5 = ${vt2}\\).`, solAr: `مربع السرعة الحدية \\(${vt2}\\).`,
    }; },
    (i) => { const m = 2; const k = 4 + i * 2; const t = 3; const a = (k * t) / m; return {
      ctxEn: `time-varying net force instantaneous acceleration #${i + 1}`, ctxAr: `التسارع اللحظي تحت قوة متغيرة زمنياً #${i + 1}`,
      bodyEn: `net force \\(F(t) = ${k}t\\,\\text{N}\\) pushes a \\(2\\,\\text{kg}\\) block along a frictionless rail`,
      bodyAr: `تؤثر قوة \\(F(t) = ${k}t\\) على كتلة \\(2\\,\\text{kg}\\)`,
      askEn: 'the acceleration at \\(t = 3\\,\\text{s}\\) in \\(\\text{m/s}^2\\)', askAr: 'التسارع عند 3 ثوانٍ',
      val: a, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${k} * 3, 2)`),
      solEn: `\\(a(3) = F(3)/2 = ${k}(3)/2 = ${a}\\,\\text{m/s}^2\\).`, solAr: `التسارع \\(${a}\\).`,
    }; },
    (i) => { const m = 4; const b = 2; const v = 5 + i; const a = Number((10 - (b * v) / m).toFixed(2)); return {
      ctxEn: `mid-fall acceleration with linear drag #${i + 1}`, ctxAr: `التسارع أثناء السقوط بوجود مقاومة خطية #${i + 1}`,
      bodyEn: `a \\(4\\,\\text{kg}\\) mass falls under \\(F_d = -2v\\) (\\(g = 10\\,\\text{m/s}^2\\)) at instantaneous speed \\(v = ${v}\\,\\text{m/s}\\)`,
      bodyAr: `كتلة \\(4\\,\\text{kg}\\) تسقط تحت مقاومة \\(-2v\\) بسرعة لحظية \\(${v}\\,\\text{m/s}\\)`,
      askEn: 'the downward acceleration \\(g - (b/m)v\\) in \\(\\text{m/s}^2\\)', askAr: 'التسارع اللحظي لأسفل',
      val: a, dec: 2, sympy_cert: H.sympyRatCert(`10 - sp.Rational(${v}, 2)`),
      solEn: `\\(a = 10 - (2/4)(${v}) = ${a}\\,\\text{m/s}^2\\).`, solAr: `التسارع اللحظي \\(${a}\\).`,
    }; },
    (i) => { const r = 2; const alpha = 3 + i; const at = r * alpha; return {
      ctxEn: `nonuniform circular tangential acceleration #${i + 1}`, ctxAr: `التسارع المماسي في حركة دائرية غير منتظمة #${i + 1}`,
      bodyEn: `a bead on a circular track of radius \\(r = 2\\,\\text{m}\\) has angular acceleration \\(\\alpha = ${alpha}\\,\\text{rad/s}^2\\)`,
      bodyAr: `خرزة على مسار دائري نصف قطره \\(2\\,\\text{m}\\) بتسارع زاوي \\(${alpha}\\)`,
      askEn: 'the tangential acceleration \\(a_t = r\\alpha\\) in \\(\\text{m/s}^2\\)', askAr: 'التسارع المماسي',
      val: at, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2 * ${alpha})`),
      solEn: `\\(a_t = r\\alpha = 2(${alpha}) = ${at}\\,\\text{m/s}^2\\).`, solAr: `التسارع المماسي \\(${at}\\).`,
    }; },
    (i) => { const m = 2; const r = 4; const tanT = 0.5 + (i % 4) * 0.25; const v2 = Number((r * 10 * tanT).toFixed(1)); return {
      ctxEn: `frictionless banked highway design speed-squared #${i + 1}`, ctxAr: `السرعة المثالية على منعطف مائل أملس #${i + 1}`,
      bodyEn: `a frictionless banked curve of radius \\(r = 4\\,\\text{m}\\) has bank slope \\(\\tan\\theta = ${tanT.toFixed(2)}\\) (\\(g = 10\\,\\text{m/s}^2\\))`,
      bodyAr: `منعطف مائل أملس نصف قطره \\(4\\,\\text{m}\\) وميله \\(\\tan\\theta = ${tanT.toFixed(2)}\\)`,
      askEn: 'the squared ideal speed \\(v^2 = rg\\tan\\theta\\)', askAr: 'مربع السرعة المثالية',
      val: v2, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(40 * ${Math.round(tanT * 100)}, 100)`),
      solEn: `\\(v^2 = 4(10)(${tanT.toFixed(2)}) = ${v2}\\).`, solAr: `مربع السرعة \\(${v2}\\).`,
    }; },
    (i) => { const dm = 2 + i; const vEx = 500; const F = dm * vEx; return {
      ctxEn: `variable-mass rocket thrust equation #${i + 1}`, ctxAr: `قوة دفع صاروخ متغير الكتلة #${i + 1}`,
      bodyEn: `a rocket engine ejects exhaust at \\(v_{\\text{rel}} = 500\\,\\text{m/s}\\) with mass burn rate \\(|dm/dt| = ${dm}\\,\\text{kg/s}\\)`,
      bodyAr: `يقذف محرك صاروخ غازاً بسرعة \\(500\\,\\text{m/s}\\) بمعدل استهلاك كتلة \\(${dm}\\,\\text{kg/s}\\)`,
      askEn: 'the generated rocket thrust \\(v_{\\text{rel}}|dm/dt|\\) in newtons', askAr: 'قوة الدفع بالنيوتن',
      val: F, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(500 * ${dm})`),
      solEn: `\\(F_{\\text{thrust}} = 500(${dm}) = ${F}\\,\\text{N}\\).`, solAr: `قوة الدفع \\(${F}\\,\\text{N}\\).`,
    }; },
  ],
  'apphyscm-u3': [
    (i) => { const c = 3 + i * 3; const W = (c * 8) / 3; return {
      ctxEn: `variable-force work integral ∫F(x)dx #${i + 1}`, ctxAr: `تكامل الشغل لقوة متغيرة مع الموضع #${i + 1}`,
      bodyEn: `a nonlinear spring exerts \\(F(x) = ${c}x^2\\,\\text{N}\\) as a bead moves from \\(x = 0\\) to \\(x = 2\\,\\text{m}\\)`,
      bodyAr: `تؤثر قوة \\(F(x) = ${c}x^2\\) على جسم يتحرك من 0 إلى 2 متر`,
      askEn: 'the mechanical work \\(\\int_0^2 F(x)\\,dx\\) in joules', askAr: 'الشغل المبذول بالتكامل بالجول',
      val: W, dec: 0, sympy_cert: H.sympyRatCert(`sp.integrate(${c}*x**2, (x, 0, 2))`),
      solEn: `\\(W = [${c / 3}x^3]_0^2 = ${W}\\,\\text{J}\\).`, solAr: `الشغل المبذول \\(${W}\\,\\text{J}\\).`,
    }; },
    (i) => { const a = 2 + i; const x = 2; const F = -3 * a * x * x; return {
      ctxEn: `conservative force from F = -dU/dx #${i + 1}`, ctxAr: `القوة المحافظة من سالب مشتقة طاقة الوضع #${i + 1}`,
      bodyEn: `potential energy is given by \\(U(x) = ${a}x^3\\,\\text{J}\\)`,
      bodyAr: `تُعطى طاقة الوضع بالدالة \\(U(x) = ${a}x^3\\,\\text{J}\\)`,
      askEn: 'the signed conservative force \\(F_x = -dU/dx\\) at \\(x = 2\\,\\text{m}\\) (in N)', askAr: 'القوة المحافظة بالإشارة عند 2 متر',
      val: F, dec: 0, sympy_cert: H.sympyRatCert(`(-sp.diff(${a}*x**3, x)).subs(x, 2)`),
      solEn: `\\(F_x = -${3 * a}x^2 \\Rightarrow F_x(2) = ${F}\\,\\text{N}\\).`, solAr: `القوة تساوي \\(${F}\\,\\text{N}\\).`,
      figure: i < 5 ? { type: 'plot', title: 'Potential Energy U(x)', xLabel: 'x (m)', yLabel: 'U (J)', xl: [-2, 3], yl: [-30, 80], fns: [{ expr: `${a}*x^3`, label: 'U(x)' }], pts: [{ x: 2, y: 8 * a, label: 'x=2' }] } : undefined,
    }; },
    (i) => { const k = 4 + i * 2; const eq = k / 2; return {
      ctxEn: `potential-well stable equilibrium coordinate #${i + 1}`, ctxAr: `إحداثي الاتزان المستقر لبئر جهد #${i + 1}`,
      bodyEn: `a particle sits in potential \\(U(x) = x^2 - ${k}x\\,\\text{J}\\)`,
      bodyAr: `يتحرك جسيم في بئر جهد \\(U(x) = x^2 - ${k}x\\)`,
      askEn: 'the stable equilibrium coordinate \\(x_{\\text{eq}}\\) (in m) where \\(dU/dx = 0\\)', askAr: 'موضع الاتزان المستقر بالمتر',
      val: eq, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${k}, 2)`),
      solEn: `\\(dU/dx = 2x - ${k} = 0 \\Rightarrow x_{\\text{eq}} = ${eq}\\,\\text{m}\\).`, solAr: `موضع الاتزان \\(${eq}\\,\\text{m}\\).`,
    }; },
    (i) => { const fx = 3 + i; const fy = 4 + (i % 4); const dx = 2; const dy = 3; const W = fx * dx + fy * dy; return {
      ctxEn: `3D vector dot-product mechanical work #${i + 1}`, ctxAr: `الشغل بالضرب القياسي للمتجهات #${i + 1}`,
      bodyEn: `force \\(\\vec{F} = ${fx}\\hat{\\imath} + ${fy}\\hat{\\jmath}\\,\\text{N}\\) acts over displacement \\(\\Delta\\vec{r} = 2\\hat{\\imath} + 3\\hat{\\jmath}\\,\\text{m}\\)`,
      bodyAr: `تؤثر قوة \\(${fx}\\hat{\\imath} + ${fy}\\hat{\\jmath}\\) عبر إزاحة \\(2\\hat{\\imath} + 3\\hat{\\jmath}\\)`,
      askEn: 'the dot-product work \\(\\vec{F}\\cdot\\Delta\\vec{r}\\) in joules', askAr: 'الشغل بالجول',
      val: W, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2*${fx} + 3*${fy})`),
      solEn: `\\(W = (${fx})(2) + (${fy})(3) = ${W}\\,\\text{J}\\).`, solAr: `الشغل يساوي \\(${W}\\,\\text{J}\\).`,
    }; },
    (i) => { const c = 2 + i; const t = 2; const P = 3 * c * t * t; return {
      ctxEn: `instantaneous power from dW/dt #${i + 1}`, ctxAr: `القدرة اللحظية من مشتقة الشغل #${i + 1}`,
      bodyEn: `an actuator performs cumulative work \\(W(t) = ${c}t^3\\,\\text{J}\\)`,
      bodyAr: `يبذل محرك شغلاً تراكمياً \\(W(t) = ${c}t^3\\,\\text{J}\\)`,
      askEn: 'the instantaneous power \\(P = dW/dt\\) at \\(t = 2\\,\\text{s}\\) in watts', askAr: 'القدرة اللحظية عند ثانيتين بالواط',
      val: P, dec: 0, sympy_cert: H.sympyRatCert(`sp.diff(${c}*t**3, t).subs(t, 2)`),
      solEn: `\\(P(2) = 3(${c})(4) = ${P}\\,\\text{W}\\).`, solAr: `القدرة اللحظية \\(${P}\\,\\text{W}\\).`,
    }; },
    (i) => { const a = 4 + i * 2; const W = (a * 16) / 4; return {
      ctxEn: `cubic stiffening spring stored potential energy #${i + 1}`, ctxAr: `طاقة الوضع المخزنة في نابض تكعيبي #${i + 1}`,
      bodyEn: `an anharmonic spring restores with \\(F(x) = -${a}x^3\\,\\text{N}\\)`,
      bodyAr: `نابض غير خطي قوة إرجاعه \\(-${a}x^3\\)`,
      askEn: `the stored potential energy \\(U(2) = \\int_0^2 ${a}x^3\\,dx\\) in joules`, askAr: 'طاقة الوضع المخزنة عند 2 متر بالجول',
      val: W, dec: 0, sympy_cert: H.sympyRatCert(`sp.integrate(${a}*x**3, (x, 0, 2))`),
      solEn: `\\(U(2) = (${a}/4)(2^4) = ${W}\\,\\text{J}\\).`, solAr: `طاقة الوضع \\(${W}\\,\\text{J}\\).`,
    }; },
    (i) => { const E = 40 + i * 10; const U = 12 + i * 2; const K = E - U; return {
      ctxEn: `potential-well turning-point kinetic energy #${i + 1}`, ctxAr: `الطاقة الحركية داخل بئر الجهد #${i + 1}`,
      bodyEn: `a conserved particle with total energy \\(E = ${E}\\,\\text{J}\\) passes a point where \\(U(x) = ${U}\\,\\text{J}\\)`,
      bodyAr: `يمر جسيم طاقته الكلية \\(${E}\\,\\text{J}\\) بنقطة طاقة وضعها \\(${U}\\,\\text{J}\\)`,
      askEn: 'the kinetic energy \\(K = E - U\\) in joules', askAr: 'الطاقة الحركية بالجول',
      val: K, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${E} - ${U})`),
      solEn: `\\(K = ${E} - ${U} = ${K}\\,\\text{J}\\).`, solAr: `الطاقة الحركية \\(${K}\\,\\text{J}\\).`,
    }; },
    (i) => { const b = 2 + i; const d2U = 2 * b; return {
      ctxEn: `small-oscillation effective stiffness d²U/dx² #${i + 1}`, ctxAr: `الثابت المكافئ للاهتزازات الصغيرة من المشتقة الثانية #${i + 1}`,
      bodyEn: `near equilibrium, potential energy expands as \\(U(x) = ${b}x^2 + 3x^4\\,\\text{J}\\)`,
      bodyAr: `قرب الاتزان تُعطى طاقة الوضع بـ \\(U(x) = ${b}x^2 + 3x^4\\)`,
      askEn: 'the effective small-oscillation stiffness \\(k_{\\text{eff}} = d^2U/dx^2|_{x=0}\\) in N/m', askAr: 'الثابت المكافئ عند نقطة الأصل',
      val: d2U, dec: 0, sympy_cert: H.sympyRatCert(`sp.diff(${b}*x**2 + 3*x**4, x, 2).subs(x, 0)`),
      solEn: `\\(k_{\\text{eff}} = 2(${b}) = ${d2U}\\,\\text{N/m}\\).`, solAr: `الثابت المكافئ \\(${d2U}\\).`,
    }; },
  ],
  'apphyscm-u4': [
    (i) => { const c = 3 + i * 3; const J = (c * 8) / 3; return {
      ctxEn: `variable-force impulse integral ∫F(t)dt #${i + 1}`, ctxAr: `تكامل الدفع لقوة متغيرة زمنياً #${i + 1}`,
      bodyEn: `an impact force varies as \\(F(t) = ${c}t^2\\,\\text{N}\\) from \\(t = 0\\) to \\(t = 2\\,\\text{s}\\)`,
      bodyAr: `تتغير قوة تصادم وفق \\(F(t) = ${c}t^2\\) من 0 إلى 2 ثانية`,
      askEn: 'the total linear impulse \\(\\int_0^2 F(t)\\,dt\\) in \\(\\text{N}\\cdot\\text{s}\\)', askAr: 'الدفع الكلي بالتكامل',
      val: J, dec: 0, sympy_cert: H.sympyRatCert(`sp.integrate(${c}*t**2, (t, 0, 2))`),
      solEn: `\\(J = [${c / 3}t^3]_0^2 = ${J}\\,\\text{N}\\cdot\\text{s}\\).`, solAr: `الدفع الكلي \\(${J}\\).`,
      figure: i < 5 ? { type: 'plot', title: 'Impact Force F(t)', xLabel: 't (s)', yLabel: 'F (N)', xl: [0, 2.5], yl: [0, Math.max(40, 4 * c + 5)], fns: [{ expr: `${c}*x^2`, label: 'F(t)' }], pts: [{ x: 2, y: 4 * c, label: 't=2' }] } : undefined,
    }; },
    (i) => { const L = 3 * (i + 1); const xcm = (2 * L) / 3; return {
      ctxEn: `linear-density rod center of mass #${i + 1}`, ctxAr: `مركز كتلة قضيب خطي الكثافة #${i + 1}`,
      bodyEn: `a thin rod along \\(0 \\le x \\le ${L}\\,\\text{m}\\) has linear mass density \\(\\lambda(x) = kx\\)`,
      bodyAr: `قضيب طوله \\(${L}\\,\\text{m}\\) كثافته الخطية \\(\\lambda(x) = kx\\)`,
      askEn: 'the center-of-mass coordinate \\(x_{\\text{cm}} = \\tfrac{2}{3}L\\) in meters', askAr: 'موضع مركز الكتلة بالمتر',
      val: xcm, dec: 0, sympy_cert: H.sympyRatCert(`sp.integrate(x**2, (x, 0, ${L})) / sp.integrate(x, (x, 0, ${L}))`),
      solEn: `\\(x_{\\text{cm}} = (L^3/3)/(L^2/2) = \\tfrac{2}{3}(${L}) = ${xcm}\\,\\text{m}\\).`, solAr: `مركز الكتلة \\(${xcm}\\,\\text{m}\\).`,
    }; },
    (i) => { const L = 4 * (i + 1); const xcm = (3 * L) / 4; return {
      ctxEn: `quadratic-density rod center of mass #${i + 1}`, ctxAr: `مركز كتلة قضيب تربيعي الكثافة #${i + 1}`,
      bodyEn: `a nonuniform rod of length \\(L = ${L}\\,\\text{m}\\) has linear density \\(\\lambda(x) = cx^2\\)`,
      bodyAr: `قضيب طوله \\(${L}\\,\\text{m}\\) كثافته \\(\\lambda(x) = cx^2\\)`,
      askEn: 'the center-of-mass position \\(x_{\\text{cm}} = \\tfrac{3}{4}L\\) in meters', askAr: 'إحداثي مركز الكتلة بالمتر',
      val: xcm, dec: 0, sympy_cert: H.sympyRatCert(`sp.integrate(x**3, (x, 0, ${L})) / sp.integrate(x**2, (x, 0, ${L}))`),
      solEn: `\\(x_{\\text{cm}} = (L^4/4)/(L^3/3) = \\tfrac{3}{4}(${L}) = ${xcm}\\,\\text{m}\\).`, solAr: `مركز الكتلة \\(${xcm}\\,\\text{m}\\).`,
    }; },
    (i) => { const k = 2 + i; const L = 2; const M = 0.5 * k * L * L; return {
      ctxEn: `total rod mass from ∫λ(x)dx #${i + 1}`, ctxAr: `الكتلة الكلية لقضيب غير متجانس #${i + 1}`,
      bodyEn: `a \\(2\\,\\text{m}\\) rod has linear density \\(\\lambda(x) = ${k}x\\,\\text{kg/m}\\)`,
      bodyAr: `قضيب طوله \\(2\\,\\text{m}\\) كثافته \\(\\lambda(x) = ${k}x\\)`,
      askEn: 'the total mass \\(M = \\int_0^2 \\lambda(x)\\,dx\\) in kg', askAr: 'الكتلة الكلية بالكيلوغرام',
      val: M, dec: 0, sympy_cert: H.sympyRatCert(`sp.integrate(${k}*x, (x, 0, 2))`),
      solEn: `\\(M = [${k}/2 \\cdot x^2]_0^2 = ${M}\\,\\text{kg}\\).`, solAr: `الكتلة الكلية \\(${M}\\,\\text{kg}\\).`,
    }; },
    (i) => { const c = 4 + i * 2; const t = 2; const F = 2 * c * t; return {
      ctxEn: `instantaneous net force dp/dt #${i + 1}`, ctxAr: `القوة المحصلة من مشتقة الزخم #${i + 1}`,
      bodyEn: `a particle's linear momentum evolves as \\(p(t) = ${c}t^2\\,\\text{kg}\\cdot\\text{m/s}\\)`,
      bodyAr: `يتغير زخم جسيم وفق \\(p(t) = ${c}t^2\\)`,
      askEn: 'the net force \\(F = dp/dt\\) at \\(t = 2\\,\\text{s}\\) in newtons', askAr: 'القوة المحصلة عند ثانيتين بالنيوتن',
      val: F, dec: 0, sympy_cert: H.sympyRatCert(`sp.diff(${c}*t**2, t).subs(t, 2)`),
      solEn: `\\(F(2) = 2(${c})(2) = ${F}\\,\\text{N}\\).`, solAr: `القوة المحصلة \\(${F}\\,\\text{N}\\).`,
    }; },
    (i) => { const m1 = 2; const m2 = 6; const v1 = 8 + i * 4; const vcm = (m1 * v1) / (m1 + m2); return {
      ctxEn: `isolated two-body center-of-mass velocity #${i + 1}`, ctxAr: `سرعة مركز الكتلة لنظام معزول #${i + 1}`,
      bodyEn: `mass \\(m_1 = 2\\,\\text{kg}\\) moves at \\(${v1}\\,\\text{m/s}\\) toward stationary \\(m_2 = 6\\,\\text{kg}\\)`,
      bodyAr: `تتحرك كتلة \\(2\\,\\text{kg}\\) بسرعة \\(${v1}\\,\\text{m/s}\\) نحو كتلة ساكنة \\(6\\,\\text{kg}\\)`,
      askEn: 'the constant center-of-mass speed \\(v_{\\text{cm}}\\) in m/s', askAr: 'سرعة مركز الكتلة',
      val: vcm, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(2 * ${v1}, 8)`),
      solEn: `\\(v_{\\text{cm}} = 2(${v1})/8 = ${vcm}\\,\\text{m/s}\\).`, solAr: `سرعة مركز الكتلة \\(${vcm}\\).`,
    }; },
    (i) => { const m1 = 2; const m2 = 6; const v1 = 8 + i * 4; const v2f = (2 * m1 * v1) / (m1 + m2); return {
      ctxEn: `1D elastic target recoil speed #${i + 1}`, ctxAr: `سرعة ارتداد الهدف في تصادم مرن #${i + 1}`,
      bodyEn: `a \\(2\\,\\text{kg}\\) glider moving at \\(${v1}\\,\\text{m/s}\\) collides elastically head-on with a stationary \\(6\\,\\text{kg}\\) glider`,
      bodyAr: `يصطدم منزلق \\(2\\,\\text{kg}\\) بسرعة \\(${v1}\\) تصادماً مرناً بمنزلق ساكن \\(6\\,\\text{kg}\\)`,
      askEn: 'the post-collision speed of the \\(6\\,\\text{kg}\\) target glider in m/s', askAr: 'سرعة المنزلق الهدف بعد التصادم',
      val: v2f, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(4 * ${v1}, 8)`),
      solEn: `\\(v_{2f} = \\frac{2m_1}{m_1+m_2}v_1 = \\tfrac{4}{8}(${v1}) = ${v2f}\\,\\text{m/s}\\).`, solAr: `سرعة الهدف \\(${v2f}\\).`,
    }; },
    (i) => { const Fmax = 12 + i * 6; const T = 2; const J = (2 * Fmax * T) / 3; return {
      ctxEn: `parabolic impact pulse impulse ∫(Fmax - kt²)dt #${i + 1}`, ctxAr: `الدفع لنبضة تصادم قطع مكافئ #${i + 1}`,
      bodyEn: `a symmetric force pulse follows \\(F(t) = ${Fmax}(1 - t^2)\\,\\text{N}\\) over \\(-1 \\le t \\le 1\\,\\text{s}\\)`,
      bodyAr: `تتبع نبضة قوة العلاقة \\(F(t) = ${Fmax}(1 - t^2)\\) من \\(-1\\) إلى \\(1\\) ثانية`,
      askEn: 'the total impulse \\(\\int_{-1}^1 F(t)\\,dt\\) in \\(\\text{N}\\cdot\\text{s}\\)', askAr: 'الدفع الكلي للنبضة',
      val: J, dec: 0, sympy_cert: H.sympyRatCert(`sp.integrate(${Fmax}*(1 - t**2), (t, -1, 1))`),
      solEn: `\\(J = ${Fmax}[t - t^3/3]_{-1}^1 = \\tfrac{4}{3}(${Fmax}) = ${J}\\,\\text{N}\\cdot\\text{s}\\).`, solAr: `الدفع الكلي \\(${J}\\).`,
    }; },
  ],
  'apphyscm-u5': [
    (i) => { const M = 3 + i * 3; const L = 2; const Iend = (M * L * L) / 3; return {
      ctxEn: `uniform rod end-axis inertia integral #${i + 1}`, ctxAr: `تكامل عزم القصور الذاتي لقضيب حول طرفه #${i + 1}`,
      bodyEn: `a uniform thin rod of mass \\(M = ${M}\\,\\text{kg}\\) and length \\(L = 2\\,\\text{m}\\) pivots about one end`,
      bodyAr: `قضيب متجانس كتلته \\(${M}\\,\\text{kg}\\) وطوله \\(2\\,\\text{m}\\) يدور حول أحد طرفيه`,
      askEn: 'the rotational inertia \\(I = \\tfrac{1}{3}ML^2\\) in \\(\\text{kg}\\cdot\\text{m}^2\\)', askAr: 'عزم القصور الذاتي حول الطرف',
      val: Iend, dec: 0, sympy_cert: H.sympyRatCert(`sp.integrate(sp.Rational(${M}, 2) * x**2, (x, 0, 2))`),
      solEn: `\\(I = \\tfrac{1}{3}(${M})(4) = ${Iend}\\,\\text{kg}\\cdot\\text{m}^2\\).`, solAr: `عزم القصور \\(${Iend}\\).`,
    }; },
    (i) => { const k = 4 + i * 4; const L = 2; const I = (k * 16) / 4; return {
      ctxEn: `nonuniform linear-density rod inertia ∫kx³dx #${i + 1}`, ctxAr: `عزم القصور لقضيب خطي الكثافة #${i + 1}`,
      bodyEn: `a rod along \\(0 \\le x \\le 2\\,\\text{m}\\) has density \\(\\lambda(x) = ${k}x\\,\\text{kg/m}\\) pivoted at \\(x = 0\\)`,
      bodyAr: `قضيب طوله \\(2\\,\\text{m}\\) كثافته \\(\\lambda(x) = ${k}x\\) يدور حول \\(x = 0\\)`,
      askEn: `the rotational inertia \\(\\int_0^2 x^2(${k}x)\\,dx\\) in \\(\\text{kg}\\cdot\\text{m}^2\\)`, askAr: 'عزم القصور بالتكامل',
      val: I, dec: 0, sympy_cert: H.sympyRatCert(`sp.integrate(${k}*x**3, (x, 0, 2))`),
      solEn: `\\(I = [${k}/4 \\cdot x^4]_0^2 = ${I}\\,\\text{kg}\\cdot\\text{m}^2\\).`, solAr: `عزم القصور \\(${I}\\).`,
    }; },
    (i) => { const M = 6 + i * 6; const L = 2; const Icm = (M * L * L) / 12; const d = 1; const Ipar = Icm + M * d * d; return {
      ctxEn: `parallel-axis theorem shifted rod inertia #${i + 1}`, ctxAr: `نظرية المحور الموازي لقضيب متجانس #${i + 1}`,
      bodyEn: `a uniform rod (\\(M = ${M}\\,\\text{kg}\\), \\(L = 2\\,\\text{m}\\), \\(I_{\\text{cm}} = ML^2/12\\)) pivots at distance \\(d = 1\\,\\text{m}\\) from its center`,
      bodyAr: `قضيب متجانس كتلته \\(${M}\\,\\text{kg}\\) وطوله \\(2\\,\\text{m}\\) يدور حول محور يبعد \\(1\\,\\text{m}\\) عن مركزه`,
      askEn: 'the total inertia \\(I_{\\text{cm}} + Md^2\\) in \\(\\text{kg}\\cdot\\text{m}^2\\)', askAr: 'عزم القصور حول المحور المزاح',
      val: Ipar, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${M}*4, 12) + ${M}`),
      solEn: `\\(I = ${Icm} + ${M}(1^2) = ${Ipar}\\,\\text{kg}\\cdot\\text{m}^2\\).`, solAr: `عزم القصور \\(${Ipar}\\).`,
    }; },
    (i) => { const rx = 2; const ry = 3 + i; const Fx = 4; const Fy = 5 + i; const tz = rx * Fy - ry * Fx; return {
      ctxEn: `vector cross-product torque z-component #${i + 1}`, ctxAr: `المركبة الصادية للعزم بالضرب الاتجاهي #${i + 1}`,
      bodyEn: `force \\(\\vec{F} = 4\\hat{\\imath} + ${Fy}\\hat{\\jmath}\\,\\text{N}\\) acts at position \\(\\vec{r} = 2\\hat{\\imath} + ${ry}\\hat{\\jmath}\\,\\text{m}\\)`,
      bodyAr: `تؤثر قوة \\(4\\hat{\\imath} + ${Fy}\\hat{\\jmath}\\) عند الموضع \\(2\\hat{\\imath} + ${ry}\\hat{\\jmath}\\)`,
      askEn: 'the signed z-component of torque \\(\\tau_z = r_x F_y - r_y F_x\\)', askAr: 'المركبة العينية للعزم بالإشارة',
      val: tz, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${rx}*${Fy} - ${ry}*${Fx})`),
      solEn: `\\(\\tau_z = (2)(${Fy}) - (${ry})(4) = ${tz}\\,\\text{N}\\cdot\\text{m}\\).`, solAr: `العزم يساوي \\(${tz}\\).`,
    }; },
    (i) => { const M = 4 + i * 2; const R = 2; const g = 10; const a = Number(((2 * g) / 3).toFixed(2)); const mHang = 2 + i; const mPul = 4; const a2 = Number(((mHang * 10) / (mHang + 2)).toFixed(2)); const mpList = [2, 4, 6, 8, 10, 2, 4, 6, 8, 10]; const mH = mpList[i]; const mP = 2 * (10 - mH); const aP = mH; return {
      ctxEn: `massive-pulley falling-mass acceleration #${i + 1}`, ctxAr: `تسارع كتلة معلقة ببكرة ذات كتلة #${i + 1}`,
      bodyEn: `a hanging block \\(m = ${mH}\\,\\text{kg}\\) unwinds from a solid-disk pulley of mass \\(M = ${mP}\\,\\text{kg}\\) (\\(I = \\tfrac{1}{2}MR^2\\), \\(g = 10\\,\\text{m/s}^2\\))`,
      bodyAr: `تهبط كتلة \\(${mH}\\,\\text{kg}\\) مربوطة ببكرة قرصية كتلتها \\(${mP}\\,\\text{kg}\\)`,
      askEn: 'the downward linear acceleration \\(a = mg/(m + M/2)\\) in \\(\\text{m/s}^2\\)', askAr: 'التسارع الخطي للكتلة الهابطة',
      val: aP, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${mH} * 10, ${mH} + ${mP}/2)`),
      solEn: `\\(a = ${mH}(10)/(${mH} + ${mP / 2}) = ${aP}\\,\\text{m/s}^2\\).`, solAr: `التسارع \\(${aP}\\).`,
    }; },
    (i) => { const c = 2 + i; const t = 2; const w = 3 * c * t * t; return {
      ctxEn: `calculus angular speed dθ/dt #${i + 1}`, ctxAr: `السرعة الزاوية اللحظية من المشتقة #${i + 1}`,
      bodyEn: `a flywheel turns according to \\(\\theta(t) = ${c}t^3\\,\\text{rad}\\)`,
      bodyAr: `يدور قرص وفق \\(\\theta(t) = ${c}t^3\\)`,
      askEn: 'the angular velocity \\(\\omega = d\\theta/dt\\) at \\(t = 2\\,\\text{s}\\) in rad/s', askAr: 'السرعة الزاوية عند ثانيتين',
      val: w, dec: 0, sympy_cert: H.sympyRatCert(`sp.diff(${c}*t**3, t).subs(t, 2)`),
      solEn: `\\(\\omega(2) = 3(${c})(4) = ${w}\\,\\text{rad/s}\\).`, solAr: `السرعة الزاوية \\(${w}\\).`,
    }; },
    (i) => { const M = 5 + i * 5; const R = 2; const Isph = (2 * M * R * R) / 5; return {
      ctxEn: `solid uniform sphere rotational inertia #${i + 1}`, ctxAr: `عزم القصور الذاتي لكرة مصمتة متجانسة #${i + 1}`,
      bodyEn: `a uniform solid sphere has mass \\(M = ${M}\\,\\text{kg}\\) and radius \\(R = 2\\,\\text{m}\\)`,
      bodyAr: `كرة مصمتة متجانسة كتلتها \\(${M}\\,\\text{kg}\\) ونصف قطرها \\(2\\,\\text{m}\\)`,
      askEn: 'the rotational inertia \\(I = \\tfrac{2}{5}MR^2\\) in \\(\\text{kg}\\cdot\\text{m}^2\\)', askAr: 'عزم القصور الذاتي للكرة',
      val: Isph, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(2 * ${M} * 4, 5)`),
      solEn: `\\(I = \\tfrac{2}{5}(${M})(4) = ${Isph}\\,\\text{kg}\\cdot\\text{m}^2\\).`, solAr: `عزم القصور \\(${Isph}\\).`,
      figure: i < 5 ? { type: 'table', headers: ['Body', 'Mass M (kg)', 'Radius R (m)'], rows: [['Solid Sphere', `${M}`, '2']] } : undefined,
    }; },
    (i) => { const M = 4 + i * 2; const R1 = 1; const R2 = 3; const Iann = 0.5 * M * (R1 * R1 + R2 * R2); return {
      ctxEn: `thick hollow annular cylinder inertia #${i + 1}`, ctxAr: `عزم القصور لأسطوانة مجوفة سميكة #${i + 1}`,
      bodyEn: `a thick annular cylinder (\\(M = ${M}\\,\\text{kg}\\)) has inner radius \\(R_1 = 1\\,\\text{m}\\) and outer radius \\(R_2 = 3\\,\\text{m}\\)`,
      bodyAr: `أسطوانة مجوفة سميكة كتلتها \\(${M}\\,\\text{kg}\\) بنصفي قطر 1 و3 متر`,
      askEn: 'the rotational inertia \\(\\tfrac{1}{2}M(R_1^2 + R_2^2)\\) in \\(\\text{kg}\\cdot\\text{m}^2\\)', askAr: 'عزم القصور الذاتي للأسطوانة',
      val: Iann, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${M} * 10, 2)`),
      solEn: `\\(I = \\tfrac{1}{2}(${M})(1 + 9) = ${Iann}\\,\\text{kg}\\cdot\\text{m}^2\\).`, solAr: `عزم القصور \\(${Iann}\\).`,
    }; },
  ],
  'apphyscm-u6': [
    (i) => { const sinT = 0.3 + (i % 4) * 0.15; const g = 10; const a = Number(((2 * g * sinT) / 3).toFixed(2)); const sList = [0.3, 0.6, 0.9, 0.3, 0.6, 0.9, 0.3, 0.6, 0.9, 0.45]; const sn = sList[i]; const acc = Number(((2 * 10 * sn) / 3).toFixed(1)); return {
      ctxEn: `pure-rolling solid disk incline acceleration #${i + 1}`, ctxAr: `تسارع قرص مصمت متدحرج على منحدر #${i + 1}`,
      bodyEn: `a uniform solid disk rolls without slipping down a ramp with \\(\\sin\\theta = ${sn}\\) (\\(g = 10\\,\\text{m/s}^2\\))`,
      bodyAr: `يتدحرج قرص مصمت دون انزلاق على منحدر حيث \\(\\sin\\theta = ${sn}\\)`,
      askEn: 'the center-of-mass acceleration \\(a = \\tfrac{2}{3}g\\sin\\theta\\) in \\(\\text{m/s}^2\\)', askAr: 'تسارع مركز الكتلة',
      val: acc, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(2 * 10 * ${Math.round(sn * 100)}, 300)`),
      solEn: `\\(a = \\tfrac{2}{3}(10)(${sn}) = ${acc}\\,\\text{m/s}^2\\).`, solAr: `التسارع \\(${acc}\\).`,
    }; },
    (i) => { const rx = 2; const ry = 4; const px = 3; const py = 5 + i; const Lz = rx * py - ry * px; return {
      ctxEn: `vector angular momentum L = r × p #${i + 1}`, ctxAr: `الزخم الزاوي بالضرب الاتجاهي r × p #${i + 1}`,
      bodyEn: `a particle at \\(\\vec{r} = 2\\hat{\\imath} + 4\\hat{\\jmath}\\,\\text{m}\\) carries momentum \\(\\vec{p} = 3\\hat{\\imath} + ${py}\\hat{\\jmath}\\,\\text{kg}\\cdot\\text{m/s}\\)`,
      bodyAr: `جسيم عند \\(2\\hat{\\imath} + 4\\hat{\\jmath}\\) يحمل زخماً \\(3\\hat{\\imath} + ${py}\\hat{\\jmath}\\)`,
      askEn: 'the signed z-component \\(L_z = r_x p_y - r_y p_x\\)', askAr: 'المركبة العينية للزخم الزاوي',
      val: Lz, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2*${py} - 12)`),
      solEn: `\\(L_z = 2(${py}) - 4(3) = ${Lz}\\).`, solAr: `الزخم الزاوي \\(${Lz}\\).`,
    }; },
    (i) => { const c = 3 + i * 3; const dL = (c * 8) / 3; return {
      ctxEn: `time-dependent torque angular impulse ∫τ(t)dt #${i + 1}`, ctxAr: `تكامل الدفع الزاوي لعزم متغير زمنياً #${i + 1}`,
      bodyEn: `a variable torque \\(\\tau(t) = ${c}t^2\\,\\text{N}\\cdot\\text{m}\\) acts on a flywheel from \\(t = 0\\) to \\(t = 2\\,\\text{s}\\)`,
      bodyAr: `يؤثر عزم متغير \\(\\tau(t) = ${c}t^2\\) من 0 إلى 2 ثانية`,
      askEn: 'the change in angular momentum \\(\\int_0^2 \\tau(t)\\,dt\\)', askAr: 'التغير في الزخم الزاوي بالتكامل',
      val: dL, dec: 0, sympy_cert: H.sympyRatCert(`sp.integrate(${c}*t**2, (t, 0, 2))`),
      solEn: `\\(\\Delta L = [${c / 3}t^3]_0^2 = ${dL}\\).`, solAr: `التغير في الزخم الزاوي \\(${dL}\\).`,
      figure: i < 5 ? { type: 'plot', title: 'Torque vs Time τ(t)', xLabel: 't (s)', yLabel: 'τ (N·m)', xl: [0, 2.5], yl: [0, Math.max(40, 4 * c + 5)], fns: [{ expr: `${c}*x^2`, label: 'τ(t)' }], pts: [{ x: 2, y: 4 * c, label: 't=2' }] } : undefined,
    }; },
    (i) => { const M = 5 + i * 5; const v = 4; const Ktot = (7 * M * v * v) / 10; return {
      ctxEn: `rolling solid sphere total kinetic energy #${i + 1}`, ctxAr: `الطاقة الحركية الكلية لكرة مصمتة متدحرجة #${i + 1}`,
      bodyEn: `a uniform solid sphere (\\(M = ${M}\\,\\text{kg}\\), \\(I = \\tfrac{2}{5}MR^2\\)) rolls without slipping at \\(v = 4\\,\\text{m/s}\\)`,
      bodyAr: `تتدحرج كرة مصمتة كتلتها \\(${M}\\,\\text{kg}\\) دون انزلاق بسرعة \\(4\\,\\text{m/s}\\)`,
      askEn: 'the total kinetic energy \\(\\tfrac{7}{10}Mv^2\\) in joules', askAr: 'الطاقة الحركية الكلية بالجول',
      val: Ktot, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(7 * ${M} * 16, 10)`),
      solEn: `\\(K_{\\text{tot}} = \\tfrac{7}{10}(${M})(16) = ${Ktot}\\,\\text{J}\\).`, solAr: `الطاقة الكلية \\(${Ktot}\\,\\text{J}\\).`,
    }; },
    (i) => { const m = 2; const v = 5 + i * 2; const Lrod = 2; const I = 2 + (i % 4) * 2; const wf = Number(((m * v * Lrod) / (I + m * Lrod * Lrod)).toFixed(2)); const iList = [2, 12, 2, 12, 2, 12, 2, 12, 2, 12]; const Irod = iList[i]; const w = Number(((2 * v * 2) / (Irod + 8)).toFixed(2)); return {
      ctxEn: `pivoted-rod clay capture angular speed #${i + 1}`, ctxAr: `السرعة الزاوية بعد التصاق كتلة بقضيب مثبت #${i + 1}`,
      bodyEn: `a \\(2\\,\\text{kg}\\) clay ball at \\(v = ${v}\\,\\text{m/s}\\) sticks perpendicularly to the tip of a \\(2\\,\\text{m}\\) pivoted rod (\\(I_{\\text{rod}} = ${Irod}\\,\\text{kg}\\cdot\\text{m}^2\\))`,
      bodyAr: `تلتصق كرة \\(2\\,\\text{kg}\\) بسرعة \\(${v}\\,\\text{m/s}\\) بطرف قضيب طوله \\(2\\,\\text{m}\\) وعزم قصوره \\(${Irod}\\)`,
      askEn: 'the post-collision angular speed \\(\\omega_f\\) in rad/s', askAr: 'السرعة الزاوية بعد التصادم',
      val: w, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(4 * ${v}, ${Irod} + 8)`),
      solEn: `\\(\\omega_f = mvL/(I_{\\text{rod}} + mL^2) = 4(${v})/(${Irod}+8) = ${w}\\,\\text{rad/s}\\).`, solAr: `السرعة الزاوية \\(${w}\\).`,
    }; },
    (i) => { const c = 4 + i * 2; const t = 3; const tau = 2 * c * t; return {
      ctxEn: `instantaneous net torque dL/dt #${i + 1}`, ctxAr: `العزم المحصل من مشتقة الزخم الزاوي #${i + 1}`,
      bodyEn: `a gyroscope's angular momentum changes as \\(L(t) = ${c}t^2\\,\\text{kg}\\cdot\\text{m}^2/\\text{s}\\)`,
      bodyAr: `يتغير الزخم الزاوي وفق \\(L(t) = ${c}t^2\\)`,
      askEn: 'the net torque \\(\\tau = dL/dt\\) at \\(t = 3\\,\\text{s}\\) in \\(\\text{N}\\cdot\\text{m}\\)', askAr: 'العزم المحصل عند 3 ثوانٍ',
      val: tau, dec: 0, sympy_cert: H.sympyRatCert(`sp.diff(${c}*t**2, t).subs(t, 3)`),
      solEn: `\\(\\tau(3) = 2(${c})(3) = ${tau}\\,\\text{N}\\cdot\\text{m}\\).`, solAr: `العزم المحصل \\(${tau}\\).`,
    }; },
    (i) => { const M = 3 + i * 3; const g = 10; const T = (M * g) / 3; return {
      ctxEn: `unwinding solid-cylinder yo-yo string tension #${i + 1}`, ctxAr: `شد الخيط في يويو أسطواني هابط #${i + 1}`,
      bodyEn: `a solid-cylinder yo-yo of mass \\(M = ${M}\\,\\text{kg}\\) unwinds vertically downward from rest (\\(g = 10\\,\\text{m/s}^2\\))`,
      bodyAr: `يهبط يويو أسطواني مصمت كتلته \\(${M}\\,\\text{kg}\\) رأسياً من السكون`,
      askEn: 'the upward string tension \\(T = \\tfrac{1}{3}Mg\\) in newtons', askAr: 'شد الخيط لأعلى بالنيوتن',
      val: T, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${M} * 10, 3)`),
      solEn: `Since \\(a = \\tfrac{2}{3}g\\), \\(T = M(g - a) = \\tfrac{1}{3}(${M})(10) = ${T}\\,\\text{N}\\).`, solAr: `شد الخيط \\(${T}\\,\\text{N}\\).`,
    }; },
    (i) => { const M = 4 + i * 2; const v0 = 6; const I = 0.5 * M; const K = 0.75 * M * v0 * v0; const w0 = 3 + i; const tau = 4; const W = tau * w0; const a = 2 + i; const Wrot = (a * 16) / 2; return {
      ctxEn: `variable-torque rotational work ∫τ(θ)dθ #${i + 1}`, ctxAr: `تكامل الشغل الدوراني لعزم متغير #${i + 1}`,
      bodyEn: `a torsion motor applies \\(\\tau(\\theta) = ${a}\\theta\\,\\text{N}\\cdot\\text{m}\\) from \\(\\theta = 0\\) to \\(\\theta = 4\\,\\text{rad}\\)`,
      bodyAr: `يؤثر عزم متغير \\(\\tau(\\theta) = ${a}\\theta\\) من 0 إلى 4 راديان`,
      askEn: 'the rotational work \\(\\int_0^4 \\tau(\\theta)\\,d\\theta\\) in joules', askAr: 'الشغل الدوراني بالجول',
      val: Wrot, dec: 0, sympy_cert: H.sympyRatCert(`sp.integrate(${a}*x, (x, 0, 4))`),
      solEn: `\\(W_{\\text{rot}} = \\tfrac{1}{2}(${a})(16) = ${Wrot}\\,\\text{J}\\).`, solAr: `الشغل الدوراني \\(${Wrot}\\,\\text{J}\\).`,
    }; },
  ],
  'apphyscm-u7': [
    (i) => { const w = 2 + i; const A = 0.5; const amax = w * w * A; return {
      ctxEn: `SHM ODE peak acceleration ω²A #${i + 1}`, ctxAr: `أقصى تسارع من معادلة SHM التفاضلية #${i + 1}`,
      bodyEn: `an oscillator satisfies \\(d^2x/dt^2 = -${w * w}x\\) with amplitude \\(A = 0.5\\,\\text{m}\\)`,
      bodyAr: `يحقق مهتز المعادلة \\(d^2x/dt^2 = -${w * w}x\\) بسعة \\(0.5\\,\\text{m}\\)`,
      askEn: 'the maximum acceleration magnitude \\(\\omega^2 A\\) in \\(\\text{m/s}^2\\)', askAr: 'أقصى تسارع للمهتز',
      val: amax, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${w}**2, 2)`),
      solEn: `\\(a_{\\max} = ${w * w}(0.5) = ${amax}\\,\\text{m/s}^2\\).`, solAr: `أقصى تسارع \\(${amax}\\).`,
      figure: i < 5 ? { type: 'table', headers: ['ODE Parameter ω²', 'Amplitude A (m)', 'Peak |a|'], rows: [[`${w * w}`, '0.5', '?']] } : undefined,
    }; },
    (i) => { const k = 20 + i * 20; const I = 2; const w2 = k / I; return {
      ctxEn: `torsional pendulum squared angular frequency #${i + 1}`, ctxAr: `التردد الزاوي لبندول الليّ #${i + 1}`,
      bodyEn: `a disk of inertia \\(I = 2\\,\\text{kg}\\cdot\\text{m}^2\\) hangs from a torsion wire with \\(\\kappa = ${k}\\,\\text{N}\\cdot\\text{m/rad}\\)`,
      bodyAr: `قرص عزم قصوره 2 معلق بسلك ليّ ثابته \\(${k}\\)`,
      askEn: 'the squared angular frequency \\(\\omega^2 = \\kappa/I\\) in \\(\\text{rad}^2/\\text{s}^2\\)', askAr: 'مربع التردد الزاوي لبندول الليّ',
      val: w2, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${k}, 2)`),
      solEn: `\\(\\omega^2 = \\kappa/I = ${k}/2 = ${w2}\\).`, solAr: `مربع التردد الزاوي \\(${w2}\\).`,
    }; },
    (i) => { const m = 2 + (i % 4); const d = 2; const I = 4; const w2 = (m * 10 * d) / I; return {
      ctxEn: `physical pendulum small-angle ω² = mgd/I #${i + 1}`, ctxAr: `مربع التردد الزاوي لبندول فيزيائي #${i + 1}`,
      bodyEn: `a physical pendulum (\\(m = ${m}\\,\\text{kg}\\), \\(I = 4\\,\\text{kg}\\cdot\\text{m}^2\\), CM distance \\(d = 2\\,\\text{m}\\)) swings at small angles (\\(g = 10\\,\\text{m/s}^2\\))`,
      bodyAr: `بندول فيزيائي كتلته \\(${m}\\,\\text{kg}\\) وعزم قصوره 4 وبُعد مركز كتلته \\(2\\,\\text{m}\\)`,
      askEn: 'the squared angular frequency \\(\\omega^2 = mgd/I\\)', askAr: 'مربع التردد الزاوي للبندول الفيزيائي',
      val: w2, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(5 * ${m})`),
      solEn: `\\(\\omega^2 = (${m})(10)(2)/4 = ${w2}\\).`, solAr: `مربع التردد الزاوي \\(${w2}\\).`,
    }; },
    (i) => { const k1 = 40 + i * 10; const k2 = 60 + i * 10; const kPar = k1 + k2; return {
      ctxEn: `parallel dual-spring effective stiffness #${i + 1}`, ctxAr: `ثابت النابض المكافئ على التوازي #${i + 1}`,
      bodyEn: `two springs (\\(k_1 = ${k1}\\,\\text{N/m}\\) and \\(k_2 = ${k2}\\,\\text{N/m}\\)) attach in parallel to one sliding block`,
      bodyAr: `نابضان ثابتهما \\(${k1}\\) و\\(${k2}\\) متصلان على التوازي بكتلة واحدة`,
      askEn: 'the effective spring constant \\(k_{\\text{eff}}\\) in N/m', askAr: 'ثابت النابض المكافئ',
      val: kPar, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${k1} + ${k2})`),
      solEn: `Parallel springs add: \\(k_{\\text{eff}} = ${k1} + ${k2} = ${kPar}\\,\\text{N/m}\\).`, solAr: `الثابت المكافئ \\(${kPar}\\).`,
    }; },
    (i) => { const k = 120 + i * 60; const kSer = k / 2; return {
      ctxEn: `identical series-spring effective constant #${i + 1}`, ctxAr: `ثابت النابض المكافئ لنابضين متماثلين على التوالي #${i + 1}`,
      bodyEn: `two identical springs each of stiffness \\(k = ${k}\\,\\text{N/m}\\) are linked end-to-end in series`,
      bodyAr: `نابضان متماثلان ثابت كل منهما \\(${k}\\,\\text{N/m}\\) متصلان على التوالي`,
      askEn: 'the series equivalent stiffness \\(k/2\\) in N/m', askAr: 'الثابت المكافئ على التوالي',
      val: kSer, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${k}, 2)`),
      solEn: `\\(k_{\\text{ser}} = ${k}/2 = ${kSer}\\,\\text{N/m}\\).`, solAr: `الثابت المكافئ \\(${kSer}\\).`,
    }; },
    (i) => { const L = 1.5 * (i + 1); const Leff = (2 * L) / 3; return {
      ctxEn: `pivoted uniform rod effective pendulum length #${i + 1}`, ctxAr: `الطول الفعال لبندول قضيب متجانس #${i + 1}`,
      bodyEn: `a uniform thin rod of length \\(L = ${L.toFixed(1)}\\,\\text{m}\\) swings as a physical pendulum from one end`,
      bodyAr: `يتأرجح قضيب متجانس طوله \\(${L.toFixed(1)}\\,\\text{m}\\) حول أحد طرفيه`,
      askEn: 'the equivalent simple-pendulum length \\(L_{\\text{eff}} = \\tfrac{2}{3}L\\) in meters', askAr: 'الطول المكافئ للبندول البسيط بالمتر',
      val: Leff, dec: 1, sympy_cert: H.sympyRatCert(`sp.Integer(${i} + 1)`),
      solEn: `\\(L_{\\text{eff}} = I/(md) = (ML^2/3)/(ML/2) = \\tfrac{2}{3}(${L.toFixed(1)}) = ${Leff}\\,\\text{m}\\).`, solAr: `الطول المكافئ \\(${Leff}\\,\\text{m}\\).`,
    }; },
    (i) => { const k = 50; const m = 2; const A = 2 + i; const vmax = 5 * A; return {
      ctxEn: `spring-mass equilibrium phase speed #${i + 1}`, ctxAr: `السرعة القصوى لمهتز نابضي #${i + 1}`,
      bodyEn: `a \\(2\\,\\text{kg}\\) mass on a \\(50\\,\\text{N/m}\\) spring oscillates with amplitude \\(A = ${A}\\,\\text{m}\\)`,
      bodyAr: `كتلة \\(2\\,\\text{kg}\\) على نابض \\(50\\,\\text{N/m}\\) تتذبذب بسعة \\(${A}\\,\\text{m}\\)`,
      askEn: 'the peak speed \\(v_{\\max} = \\sqrt{k/m}\\,A\\) in m/s', askAr: 'السرعة القصوى عند الاتزان',
      val: vmax, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(5 * ${A})`),
      solEn: `\\(\\omega = \\sqrt{50/2} = 5\\), so \\(v_{\\max} = 5(${A}) = ${vmax}\\,\\text{m/s}\\).`, solAr: `السرعة القصوى \\(${vmax}\\).`,
    }; },
    (i) => { const m = 2; const k = 50 + i * 50; const bc = 2 * Math.sqrt(k * m); const kList = [2, 8, 18, 32, 50, 72, 98, 128, 162, 200]; const kk = kList[i]; const bcrit = 2 * Math.round(Math.sqrt(kk * 2)); return {
      ctxEn: `critically damped oscillator threshold coefficient #${i + 1}`, ctxAr: `معامل التخميد الحرج للمهتز #${i + 1}`,
      bodyEn: `a damped mass-spring (\\(m = 2\\,\\text{kg}\\), \\(k = ${kk}\\,\\text{N/m}\\)) obeys \\(m\\ddot{x} + b\\dot{x} + kx = 0\\)`,
      bodyAr: `مهتز مخمد كتلته \\(2\\,\\text{kg}\\) وثابته \\(${kk}\\,\\text{N/m}\\)`,
      askEn: 'the critical damping coefficient \\(b_c = 2\\sqrt{km}\\) in kg/s', askAr: 'معامل التخميد الحرج',
      val: bcrit, dec: 0, sympy_cert: H.sympyRatCert(`2 * sp.sqrt(${kk} * 2)`),
      solEn: `\\(b_c = 2\\sqrt{2(${kk})} = ${bcrit}\\,\\text{kg/s}\\).`, solAr: `معامل التخميد الحرج \\(${bcrit}\\).`,
    }; },
  ],
  'apphyscm-u8': [
    (i) => { const r = 2 + (i % 4); const gSurf = 10; const gIn = Number(((gSurf * (i + 1)) / 10).toFixed(1)); return {
      ctxEn: `Shell Theorem interior linear gravity #${i + 1}`, ctxAr: `مبرهنة القشرة للجاذبية داخل كوكب متجانس #${i + 1}`,
      bodyEn: `a uniform solid planet has surface gravity \\(g_s = 10\\,\\text{m/s}^2\\) at radius \\(R\\); a tunnel sensor sits at \\(r = ${(0.1 * (i + 1)).toFixed(1)}R\\)`,
      bodyAr: `كوكب كروي متجانس جاذبيته السطحية \\(10\\,\\text{m/s}^2\\) ومسبار عند \\(r = ${(0.1 * (i + 1)).toFixed(1)}R\\)`,
      askEn: 'the interior gravitational field \\(g(r) = g_s (r/R)\\) in \\(\\text{m/s}^2\\)', askAr: 'شدة الجاذبية الداخلية',
      val: gIn, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(10 * (${i} + 1), 10)`),
      solEn: `By Newton Shell Theorem, \\(g(r) = 10(${(0.1 * (i + 1)).toFixed(1)}) = ${gIn}\\,\\text{m/s}^2\\).`, solAr: `الجاذبية الداخلية \\(${gIn}\\).`,
    }; },
    (i) => { const K = 40 + i * 10; const E = -K; return {
      ctxEn: `virial theorem circular-orbit total energy #${i + 1}`, ctxAr: `الطاقة الميكانيكية الكلية لمدار دائري #${i + 1}`,
      bodyEn: `a satellite orbits in a stable circle with kinetic energy \\(K = ${K}\\,\\text{MJ}\\)`,
      bodyAr: `يدور قمر صناعي في مدار دائري بطاقة حركية \\(${K}\\,\\text{MJ}\\)`,
      askEn: 'the signed total mechanical energy \\(E = -K\\) in MJ', askAr: 'الطاقة الميكانيكية الكلية بالإشارة',
      val: E, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(-${K})`),
      solEn: `In circular orbits \\(U = -2K\\), so \\(E = K + U = -K = ${E}\\,\\text{MJ}\\).`, solAr: `الطاقة الكلية \\(${E}\\).`,
    }; },
    (i) => { const K = 30 + i * 10; const U = -2 * K; return {
      ctxEn: `circular-orbit gravitational potential energy #${i + 1}`, ctxAr: `طاقة الوضع الجاذبية في مدار دائري #${i + 1}`,
      bodyEn: `an orbiting telescope maintains circular kinetic energy \\(K = ${K}\\,\\text{MJ}\\)`,
      bodyAr: `قمر صناعي في مدار دائري طاقته الحركية \\(${K}\\,\\text{MJ}\\)`,
      askEn: 'its signed gravitational potential energy \\(U = -2K\\) in MJ', askAr: 'طاقة الوضع الجاذبية بالإشارة',
      val: U, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(-2 * ${K})`),
      solEn: `\\(U = -2K = -2(${K}) = ${U}\\,\\text{MJ}\\).`, solAr: `طاقة الوضع \\(${U}\\).`,
    }; },
    (i) => { const r1 = 2; const v1 = 12 + i * 2; const r2 = 4; const v2 = (r1 * v1) / r2; return {
      ctxEn: `elliptical perihelion-to-aphelion speed #${i + 1}`, ctxAr: `حفظ الزخم الزاوي بين الحضيض والأوج #${i + 1}`,
      bodyEn: `a comet moves at \\(v_p = ${v1}\\,\\text{km/s}\\) at perihelion \\(r_p = 2\\,\\text{AU}\\) and reaches aphelion \\(r_a = 4\\,\\text{AU}\\)`,
      bodyAr: `يتحرك مذنب بسرعة \\(${v1}\\,\\text{km/s}\\) عند حضيض 2 وحدة فلكية ويصل أوج 4 وحدات`,
      askEn: 'the aphelion speed \\(v_a\\) in km/s', askAr: 'سرعة المذنب عند الأوج',
      val: v2, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${v1}, 2)`),
      solEn: `By \\(r_p v_p = r_a v_a\\), \\(v_a = ${v1}/2 = ${v2}\\,\\text{km/s}\\).`, solAr: `سرعة الأوج \\(${v2}\\).`,
    }; },
    (i) => { const T1 = 1 + i; const rRatio = 4; const T2 = T1 * 8; return {
      ctxEn: `Kepler third-law period scaling #${i + 1}`, ctxAr: `قانون كبلر الثالث لتناسب الزمن الدوري #${i + 1}`,
      bodyEn: `inner moon A has orbital period \\(T_A = ${T1}\\,\\text{yr}\\) at radius \\(R\\); outer moon B orbits at \\(4R\\)`,
      bodyAr: `قمر داخلي زمنه الدوري \\(${T1}\\) سنة عند نصف قطر \\(R\\) وقمر خارجي عند \\(4R\\)`,
      askEn: 'the orbital period \\(T_B\\) of outer moon B in years', askAr: 'الزمن الدوري للقمر الخارجي بالسنوات',
      val: T2, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(8 * ${T1})`),
      solEn: `\\(T_B = T_A (4)^{3/2} = 8(${T1}) = ${T2}\\,\\text{yr}\\).`, solAr: `الزمن الدوري \\(${T2}\\) سنة.`,
    }; },
    (i) => { const vOrb = 4 + i; const vEsc2 = 2 * vOrb * vOrb; return {
      ctxEn: `escape speed-squared vs circular orbit speed #${i + 1}`, ctxAr: `العلاقة بين سرعة الإفلات والسرعة المدارية #${i + 1}`,
      bodyEn: `a low circular satellite orbits a planet at \\(v_{\\text{orb}} = ${vOrb}\\,\\text{km/s}\\)`,
      bodyAr: `يدور قمر في مدار دائري منخفض بسرعة \\(${vOrb}\\,\\text{km/s}\\)`,
      askEn: 'the squared escape speed \\(v_{\\text{esc}}^2 = 2v_{\\text{orb}}^2\\) in \\(\\text{km}^2/\\text{s}^2\\)', askAr: 'مربع سرعة الإفلات',
      val: vEsc2, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2 * ${vOrb}**2)`),
      solEn: `\\(v_{\\text{esc}}^2 = 2(${vOrb})^2 = ${vEsc2}\\).`, solAr: `مربع سرعة الإفلات \\(${vEsc2}\\).`,
    }; },
    (i) => { const g0 = 16 + i * 4; const gH = g0 / 4; return {
      ctxEn: `inverse-square altitude gravity drop #${i + 1}`, ctxAr: `تناقص الجاذبية مع الارتفاع فوق السطح #${i + 1}`,
      bodyEn: `a planet has surface gravity \\(g_0 = ${g0}\\,\\text{m/s}^2\\); a probe ascends to altitude \\(h = R\\) (distance \\(2R\\) from center)`,
      bodyAr: `كوكب جاذبيته السطحية \\(${g0}\\) ويصعد مسبار لارتفاع يساوي نصف قطر الكوكب`,
      askEn: 'the gravitational field at altitude \\(h = R\\) in \\(\\text{m/s}^2\\)', askAr: 'شدة الجاذبية عند ذلك الارتفاع',
      val: gH, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${g0}, 4)`),
      solEn: `At \\(r = 2R\\), \\(g = g_0/4 = ${g0}/4 = ${gH}\\,\\text{m/s}^2\\).`, solAr: `الجاذبية \\(${gH}\\).`,
    }; },
    (i) => { const K = 25 + i * 5; return {
      ctxEn: `minimum extra kinetic energy to escape orbit #${i + 1}`, ctxAr: `الطاقة الحركية الإضافية اللازمة للإفلات من مدار دائري #${i + 1}`,
      bodyEn: `a probe in circular orbit has kinetic energy \\(K = ${K}\\,\\text{MJ}\\) (total energy \\(E = -${K}\\,\\text{MJ}\\))`,
      bodyAr: `مسبار في مدار دائري طاقته الحركية \\(${K}\\,\\text{MJ}\\)`,
      askEn: 'the minimum additional burn energy needed to escape to infinity (in MJ)', askAr: 'أدنى طاقة إضافية للإفلات',
      val: K, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${K})`),
      solEn: `To lift \\(E = -K\\) up to \\(E = 0\\) requires adding exactly \\(+K = ${K}\\,\\text{MJ}\\).`, solAr: `يلزم إضافة \\(${K}\\) ميجاجول.`,
    }; },
  ],
};

const CONCEPTS = {
  'apphyscm-u1': [
    ['Derivative vs integral chain of x, v, a', 'سلسلة التفاضل والتكامل بين الموضع والسرعة والتسارع', 'Differentiation moves from x(t) to v(t) to a(t), whereas definite integration recovers Δv from ∫a dt and Δx from ∫v dt', 'التفاضل ينقل من الموضع للسرعة للتسارع والتكامل المحدد يسترجع تغير السرعة والإزاحة', [['Integrating x(t) with respect to time yields instantaneous acceleration', 'تكامل الموضع يعطي التسارع'], ['Constant kinematic equations apply whenever acceleration varies as t²', 'تُطبق معادلات التسارع الثابت عندما يتغير التسارع مع الزمن'], ['Zero derivative of v(t) requires velocity itself to be zero', 'انعدام مشتقة السرعة يعني انعدام السرعة']]],
    ['Separation of variables for v(x) = dx/dt', 'فصل المتغيرات عند اعتماد التسارع على الموضع', 'When acceleration is given as a(x), rewrite a = v dv/dx so ∫v dv = ∫a(x)dx yields speed directly as a function of position', 'عندما يُعطى التسارع بدلالة الموضع نكتب a = v dv/dx للتكامل المباشر وإيجاد السرعة بدلالة الموضع', [['Integrate a(x) with respect to x to obtain velocity v directly', 'تكامل a(x) يعطي السرعة مباشرة لا نصف مربعها'], ['Chain rule gives a = dv/dx without multiplying by v', 'قاعدة السلسلة تعطي a = dv/dx'], ['Position-dependent forces violate Newton second law', 'القوى المعتمدة على الموضع تخالف نيوتن الثاني']]],
    ['2D projectile tangent velocity & normal acceleration', 'السرعة المماسية والتسارع العمودي في المقذوفات', 'Along a curved trajectory, velocity is always tangent to the path while acceleration decomposes into tangential dv/dt and normal v²/R components', 'تكون السرعة مماسية للمسار دائماً ويتحلل التسارع لمركبة مماسية وأخرى عمودية نحو مركز التقوس', [['At the apex of a projectile, radius of curvature is zero', 'نصف قطر التقوس صفر عند قمة المقذوف'], ['Normal acceleration changes the scalar speed of a particle', 'يغير التسارع العمودي مقدار السرعة'], ['Tangential acceleration points toward the center of curvature', 'يشير التسارع المماسي لمركز التقوس']]],
    ['Inflection points on x(t) & sign of jerk', 'نقاط الانعطاف في منحنى الموضع وإشارة الرجفة', 'An inflection point on x(t) corresponds to zero acceleration (local extremum of v(t)) where concavity switches sign', 'تمثل نقطة الانعطاف في منحنى الموضع لحظة انعدام التسارع وذروة محلية للسرعة', [['Inflection points on x(t) indicate zero velocity', 'تدل نقطة الانعطاف على انعدام السرعة'], ['Positive jerk means velocity is necessarily decreasing', 'الرجفة الموجبة تعني تناقص السرعة'], ['Concavity of v(t) gives displacement sign', 'تقعر منحنى السرعة يعطي إشارة الإزاحة']]],
    ['Air-drag projectile range asymmetry', 'عدم تناظر مسار المقذوف بوجود مقاومة الهواء', 'Air resistance continuously opposes velocity, shortening horizontal range, lowering peak height, and making the descent steeper than the ascent', 'تعاكس مقاومة الهواء السرعة باستمرار فتقلص المدى والارتفاع وتجعل الهبوط أشد انحداراً من الصعود', [['Air drag makes a projectile trajectory perfectly symmetric', 'يبقى مسار المقذوف متناظراً مع مقاومة الهواء'], ['With air drag, 45° strictly maximizes horizontal range', 'تعظّم زاوية 45 المدى مع وجود مقاومة الهواء'], ['Descent time is always shorter than ascent time with air drag', 'زمن الهبوط أقصر من الصعود مع مقاومة الهواء']]],
    ['Vector differentiation in polar/Cartesian coordinates', 'تفاضل المتجهات في الإحداثيات الديكارتية والقطبية', 'In Cartesian axes unit vectors stay constant, whereas in polar coordinates rotating unit vectors yield both radial r̈ - rθ̇² and azimuthal rθ̈ + 2ṙθ̇ accelerations', 'تبقى متجهات الوحدة ثابتة في الديكارتية بينما يولد دورانها في القطبية حدود التسارع الشعاعي والسمتي', [['Polar unit vectors r̂ and θ̂ are constant in time', 'متجهات الوحدة القطبية ثابتة زمنياً'], ['Cartesian acceleration adds cross-terms between x and y', 'تضيف الديكارتية حدوداً مختلطة'], ['Zero radial velocity implies zero centripetal acceleration', 'انعدام السرعة الشعاعية يلغي التسارع المركزي']]],
    ['Signed area vs total distance traveled', 'المساحة الموقّعة مقابل المسافة الكلية المقطوعة', 'Net displacement is ∫v(t)dt (signed area), whereas total distance traveled integrates speed ∫|v(t)|dt', 'تساوي الإزاحة التكامل الموقّع للسرعة بينما تساوي المسافة الكلية تكامل القيمة المطلقة للسرعة', [['Displacement always exceeds total distance traveled', 'الإزاحة أكبر دائماً من المسافة المقطوعة'], ['Reversing velocity sign leaves ∫v dt equal to ∫|v| dt', 'انعكاس إشارة السرعة لا يفرق بين الإزاحة والمسافة'], ['Speed is the negative of velocity during leftward motion only', 'السرعة العددية سالبة عند الحركة لليسار']]],
    ['Initial conditions fixing integration constants', 'دور الشروط الابتدائية في تحديد ثوابت التكامل', 'Integrating a(t) twice introduces two integration constants fixed uniquely by initial velocity v(0) and initial position x(0)', 'يولّد تكامل التسارع مرتين ثابتين يُحددان حصراً بالسرعة الابتدائية والموضع الابتدائي', [['Integration constants are always zero in AP Physics C', 'ثوابت التكامل صفر دائماً في AP C'], ['Knowing a(t) alone uniquely determines x(t) without initial data', 'معرفة التسارع وحده تحدد الموضع تماماً'], ['Initial position alters instantaneous acceleration a(t)', 'يغير الموضع الابتدائي قيمة التسارع']]],
  ],
  'apphyscm-u2': [
    ['Exponential approach to terminal velocity in linear drag', 'الاقتراب الأسي من السرعة الحدية في المقاومة الخطية', 'Solving m dv/dt = mg - bv from rest yields v(t) = v_t(1 - e^(-bt/m)), with acceleration decaying exponentially as g e^(-bt/m)', 'يعطي حل معادلة المقاومة الخطية نمواً أسياً متقارباً للسرعة الحدية واضمحلالاً أسياً للتسارع', [['Acceleration stays constant at g until terminal velocity is hit abruptly', 'يبقى التسارع ثابتاً عند g حتى بلوغ السرعة الحدية فجأة'], ['Terminal velocity is reached in exactly one time constant τ = m/b', 'تُبلغ السرعة الحدية تماماً بعد ثابت زمني واحد'], ['Heavier objects with equal drag constant b reach lower terminal speeds', 'الأجسام الأثقل تصل لسرعة حدية أقل']]],
    ['Linear vs quadratic drag scaling with mass', 'تناسب السرعة الحدية مع الكتلة في المقاومة الخطية مقابل التربيعية', 'Terminal speed scales linearly with mass (v_t ∝ m) for linear drag bv, but as square root of mass (v_t ∝ √m) for quadratic drag cv²', 'تتناسب السرعة الحدية خطياً مع الكتلة في المقاومة الخطية ومع جذرها في التربيعية', [['Quadrupling mass quadruples terminal speed under quadratic air drag', 'مضاعفة الكتلة 4 مرات تضاعف السرعة الحدية 4 مرات في التربيعية'], ['Drag force exceeds gravity after terminal velocity is reached during falling', 'تفوق المقاومة الوزن بعد بلوغ السرعة الحدية'], ['Thrown faster than terminal speed, a downward ball speeds up further', 'تتسارع الكرة لأسفل لو قُذفت أسرع من حديتها']]],
    ['Newton second law differential form F = dp/dt', 'الصيغة التفاضلية لقانون نيوتن الثاني F = dp/dt', 'F_net = dp/dt = m dv/dt + v dm/dt generalizes mechanics to variable-mass systems like rockets and falling chains', 'تعمم الصيغة التفاضلية قانون نيوتن ليشمل الأنظمة متغيرة الكتلة كالصواريخ والسلاسل', [['F = ma remains exact without modification when mass changes rapidly', 'تبقى F=ma دقيقة وحدها عند تغير الكتلة'], ['A rocket needs surrounding atmosphere to push against for thrust', 'يحتاج الصاروخ لهواء خارجي ليدفعه'], ['Variable-mass systems conserve kinetic energy automatically', 'تحفظ الأنظمة متغيرة الكتلة الطاقة الحركية']]],
    ['Conical pendulum tension & period', 'الشد والزمن الدوري للبندول المخروطي', 'Vertical tension balances gravity (T cosθ = mg) while horizontal tension provides centripetal acceleration (T sinθ = mv²/r), giving T > mg', 'يوازن الشد الرأسي الوزن ويوفر الأفقي القوة المركزية مما يجعل الشد أكبر من الوزن', [['Tension in a conical pendulum is smaller than mg', 'الشد في البندول المخروطي أصغر من الوزن'], ['A conical pendulum string can swing perfectly horizontally (θ = 90°)', 'يمكن لخيط البندول المخروطي أن يدور أفقياً تماماً'], ['Centripetal acceleration points vertically upward', 'يشير التسارع المركزي لأعلى']]],
    ['Non-inertial accelerating frame pseudo-forces', 'القوى الوهمية في الأطر المرجعية المتسارعة', 'Inside a frame accelerating at a_0, apparent equations include an inertial pseudo-force -m a_0, whereas an inertial observer uses only real forces', 'تظهر قوى قصورية ظاهرية داخل الإطار المتسارع بينما يستخدم الراصد القصوري القوى الحقيقية فقط', [['Centrifugal force is a real third-law interaction pair in inertial frames', 'القوة الطاردة قوة حقيقية في الإطار القصوري'], ['A plumb bob hangs tilted forward inside a forward-accelerating train', 'يميل الخيط للأمام في قطار يتسارع للأمام'], ['Inertial observers must include -ma_0 on every free-body diagram', 'يجب على الراصد القصوري إدراج القوى الوهمية']]],
    ['Stacked blocks maximum no-slip acceleration', 'أقصى تسارع لكتلتين متراصتين دون انزلاق', 'Static friction between stacked blocks accelerates the upper block up to a_max = μ_s g; pulling harder causes relative slipping where kinetic friction μ_k mg acts', 'يسارع الاحتكاك السكوني الكتلة العليا حتى حد أقصى يساوي μ_s g وبعده يحدث الانزلاق النسبي', [['Static friction between stacked blocks always points backward on the top block', 'يشير الاحتكاك على الكتلة العليا للخلف دائماً'], ['Heavier top blocks allow greater maximum no-slip acceleration μ_s g', 'تزيد الكتلة العليا أقصى تسارع دون انزلاق'], ['Kinetic friction equals static friction once slipping begins', 'يتساوى الاحتكاك الحركي والسكوني عند الانزلاق']]],
    ['Vertical loop-the-loop minimum top speed', 'السرعة الدنيا عند قمة حلقة رأسية', 'At the apex of a vertical loop, normal force approaches zero at threshold speed v_min = √(gR), where gravity alone supplies centripetal force', 'عند قمة الحلقة الرأسية تنعدم القوة العمودية عند السرعة الحرجة √(gR) وتوفر الجاذبية وحدها القوة المركزية', [['At minimum top speed, the cart velocity is zero at the loop apex', 'سرعة العربة صفر عند القمة في الحد الأدنى'], ['Normal force points upward at the inside top of a vertical loop', 'تشير القوة العمودية لأعلى عند قمة الحلقة'], ['Starting from height 2R smoothly completes a vertical loop of radius R', 'البدء من ارتفاع 2R يكفي لإكمال الحلقة دون سقوط']]],
    ['Time-dependent force integration to velocity', 'تكامل القوة المتغيرة زمنياً لإيجاد السرعة', 'Integrating F(t)/m over time gives Δv, and integrating v(t) once more yields displacement Δx', 'تكامل القوة مقسومة على الكتلة يعطي تغير السرعة وتكاملها مرة أخرى يعطي الإزاحة', [['Dividing final F(t) by m gives average acceleration', 'قسمة القوة النهائية على الكتلة تعطي التسارع المتوسط'], ['Impulse divided by final time equals instantaneous velocity', 'قسمة الدفع على الزمن تعطي السرعة اللحظية'], ['Non-constant force means momentum theorem fails', 'تفشل مبرهنة الدفع عند القوة المتغيرة']]],
  ],
  'apphyscm-u3': [
    ['Equilibrium stability from U″(x) curvature', 'استقرار الاتزان من تقعر المشتقة الثانية لطاقة الوضع', 'At critical points where dU/dx = 0, positive curvature (d²U/dx² > 0) gives stable equilibrium, negative curvature gives unstable equilibrium, and zero flat plateau gives neutral equilibrium', 'عند انعدام المشتقة الأولى يعطي التقعر الموجب اتزاناً مستقراً والسالب غير مستقر والصفري محايداً', [['d²U/dx² < 0 defines a stable potential well minimum', 'المشتقة الثانية السالبة تعني اتزاناً مستقراً'], ['Turning points occur where dU/dx = 0', 'تقع نقاط الانقلاب حيث تنعدم المشتقة'], ['A particle has maximum speed at local maxima of U(x)', 'تبلغ السرعة ذروتها عند قمم طاقة الوضع']]],
    ['Line integral path independence & curl-free conservative fields', 'استقلال التكامل الخطي عن المسار للحقول المحافظة', 'For conservative forces (F = -∇U), the closed-loop line integral ∮F·dr = 0 and work depends exclusively on endpoints', 'للقوى المحافظة ينعدم التكامل الخطي على أي مسار مغلق ويعتمد الشغل على نقطتي البداية والنهاية فقط', [['Friction satisfies ∮F·dr = 0 around closed horizontal loops', 'يحقق الاحتكاك تكاملاً مغلقاً صفرياً'], ['Conservative work depends on particle speed along the path', 'يعتمد شغل القوة المحافظة على سرعة الجسيم'], ['Nonconservative forces always possess a scalar potential U(x,y)', 'للقوى غير المحافظة دالة جهد قياسية']]],
    ['Classical forbidden regions where E < U(x)', 'المناطق المحظورة كلاسيكياً حيث E < U(x)', 'Because kinetic energy K = E - U(x) ≥ 0 classically, a particle reflects at turning points where U(x) = E and cannot enter regions where U(x) > E', 'لأن الطاقة الحركية غير سالبة كلاسيكياً يرتد الجسيم عند نقاط الانقلاب U(x) = E ولا يدخل مناطق U > E', [['Particles move fastest inside regions where U(x) > E', 'يتحرك الجسيم بأقصى سرعة حيث U > E'], ['Turning points occur where kinetic energy equals total energy', 'تحدث نقاط الانقلاب عندما تساوي الحركة الكلية'], ['Negative total energy implies negative kinetic energy', 'الطاقة الكلية السالبة تعني طاقة حركية سالبة']]],
    ['Work-kinetic energy theorem for variable net force', 'مبرهنة الشغل والطاقة الحركية لقوة محصلة متغيرة', 'W_net = ∫F_net·dr = ΔK holds universally for ALL forces (both conservative and nonconservative) along any 3D curve', 'تصح مبرهنة الشغل الصافي يساوي تغير الطاقة الحركية لجميع القوى المحافظة وغير المحافظة على أي مسار', [['Work-kinetic energy theorem fails when friction is present', 'تفشل المبرهنة عند وجود احتكاك'], ['W_net equals ΔU rather than ΔK', 'يساوي الشغل الصافي تغير طاقة الوضع'], ['Internal conservative forces cannot change kinetic energy', 'لا تغير القوى المحافظة الطاقة الحركية']]],
    ['Instantaneous power P = F · v vector dot product', 'القدرة اللحظية كضرب قياسي للقوة والسرعة', 'Instantaneous power P = dW/dt = F·v vanishes whenever net force is orthogonal to velocity and peaks when parallel', 'تنعدم القدرة اللحظية عند تعامد القوة مع السرعة وتبلغ أقصاها عند التوازي', [['Constant power yields constant acceleration for a car from rest', 'القدرة الثابتة تعطي تسارعاً ثابتاً من السكون'], ['Integrating power P(t) over time gives linear impulse', 'تكامل القدرة زمنياً يعطي الدفع'], ['Power is a vector directed along acceleration', 'القدرة كمية متجهة باتجاه التسارع']]],
    ['Nonlinear anharmonic spring potential energy', 'طاقة الوضع لنابض لا خطي متشدد', 'For F(x) = -kx - αx³, integrating -∫F dx gives U(x) = 0.5kx² + 0.25αx⁴, stiffening restoring force at large amplitude', 'يعطي تكامل قوة إرجاع لا خطية دالة طاقة وضع رباعية تزيد صلابة الإرجاع عند السعات الكبيرة', [['Nonlinear springs violate conservation of mechanical energy', 'تخالف النوابض غير الخطية حفظ الطاقة'], ['U(x) for F = -αx³ equals +αx⁴/3', 'طاقة الوضع لـ -αx³ تساوي ثلث αx⁴'], ['Oscillation period of a cubic spring is independent of amplitude', 'لا يعتمد زمن النابض التكعيبي على السعة']]],
    ['Taylor expansion of arbitrary smooth wells near minima', 'مفكوك تايلور لآبار الجهد الملساء قرب القاع', 'Any smooth potential minimum approximates a quadratic parabola U ≈ U0 + ½U″(x0)(x-x0)², explaining universal small-amplitude SHM', 'يقترب أي قاع أملس لطاقة الوضع من قطع مكافئ تربيعي مما يفسر شيوع الحركة التوافقية الصغيرة', [['First derivative U′(x0) sets the small-oscillation frequency', 'تحدد المشتقة الأولى تردد الاهتزاز الصغير'], ['Only ideal steel springs can exhibit small-angle SHM', 'تقتصر الحركة التوافقية على النوابض الفولاذية فقط'], ['Higher-order odd terms vanish identically for every molecular bond', 'تنعدم الحدود الفردية لكل رابطة جزيئية']]],
    ['Escape from local potential barrier', 'تجاوز حاجز الجهد الموضعي', 'A particle trapped in a local well escapes past an adjacent barrier peak U_max only if its total mechanical energy E exceeds U_max', 'لا يتجاوز الجسيم المحصور حاجز جهد مجاور إلا إذا فاقت طاقته الكلية قمة الحاجز', [['Any positive kinetic energy at the well bottom guarantees barrier escape', 'أي طاقة حركية موجبة تكفي لتجاوز الحاجز'], ['Lowering barrier height lowers particle speed at the well bottom', 'خفض الحاجز يبطئ الجسيم في القاع'], ['Force is maximum at the very peak of the barrier', 'تبلغ القوة ذروتها عند قمة الحاجز']]],
  ],
  'apphyscm-u4': [
    ['Continuous center-of-mass integral r_cm = (1/M)∫r dm', 'التكامل المتصل لمركز الكتلة للأجسام غير المتجانسة', 'For rods with λ(x) rising toward the right end, mass weights heavier toward x = L so x_cm shifts strictly past L/2', 'عندما تزداد الكثافة الخطية نحو الطرف الأيمن ينزاح مركز الكتلة بوضوح نحو ذلك الطرف متجاوزاً المنتصف', [['Nonuniform rods always balance at x = L/2', 'يتزن القضيب غير المتجانس عند المنتصف دائماً'], ['Center of mass equals ∫x λ(x)dx without dividing by total mass M', 'لا يُقسم التكامل على الكتلة الكلية'], ['Center of mass shifts toward the lighter end of a tapered rod', 'ينزاح مركز الكتلة نحو الطرف الأخف']]],
    ['Center-of-mass frame elastic collision simplicity', 'تبسيط التصادم المرن في إطار مركز الكتلة', 'In the zero-momentum CM frame, a 1D elastic collision simply reverses each particle velocity (v′ -> -v′) while preserving speeds', 'في إطار مركز الكتلة يعكس التصادم المرن اتجاه سرعة كل جسيم مع ثبات مقدارها', [['Total kinetic energy is zero in the CM frame during elastic collisions', 'الطاقة الحركية الكلية صفر في إطار مركز الكتلة'], ['Total momentum is nonzero in the CM frame', 'الزخم الكلي غير صفري في إطار مركز الكتلة'], ['CM velocity changes abruptly during internal elastic impacts', 'تتغير سرعة مركز الكتلة فجأة أثناء التصادم']]],
    ['Maximum kinetic energy dissipation in perfectly inelastic impacts', 'أقصى تبدد للطاقة الحركية في التصادم غير المرن كلياً', 'Sticking together converts the entire relative CM-frame kinetic energy into thermal/deformation energy while preserving the mandatory CM translational KE ½(m1+m2)v_cm²', 'يحول الالتحام كامل طاقة الحركة النسبية لحرارة مع بقاء الطاقة الحركية الإلزامية لمركز الكتلة', [['A perfectly inelastic collision between a moving and stationary block always loses 100% of KE', 'يفقد التصادم غير المرن 100% من الطاقة الحركية دائماً'], ['Relative velocity after a perfectly inelastic collision equals initial speed', 'السرعة النسبية بعد الالتحام تساوي الابتدائية'], ['Momentum loss equals kinetic energy loss', 'فقدان الزخم يساوي فقدان الطاقة']]],
    ['Rocket equation Δv = v_ex ln(m_i / m_f)', 'معادلة الصاروخ اللوغاريتمية لتسيولكوفسكي', 'Integrating m dv = -v_ex dm in gravity-free space yields Δv = v_ex ln(m_i/m_f), explaining multi-stage rocket design', 'يعطي تكامل معادلة الصاروخ في الفراغ علاقة لوغاريتمية تفسر الحاجة لتعدد مراحل الصواريخ', [['Rocket final speed cannot exceed exhaust speed v_ex', 'لا يمكن للصاروخ تجاوز سرعة العادم'], ['Δv scales linearly with mass ratio m_i/m_f', 'يتناسب تغير السرعة خطياً مع نسبة الكتلة'], ['Exhaust speed has no effect on final spacecraft velocity', 'لا تؤثر سرعة العادم على سرعة المركبة']]],
    ['Newton second law for multi-particle systems ΣF_ext = M a_cm', 'قانون نيوتن لنظام الجسيمات المتعددة', 'Internal forces cancel pairwise by Newton third law, so the center of mass moves identically to a single point particle of total mass M subject only to ΣF_ext', 'تلغى القوى الداخلية زوجياً فيتحرك مركز الكتلة كجسيم واحد كتلته M تحت محصلة القوى الخارجية فقط', [['Internal spring forces accelerate the system center of mass', 'تسارع قوى النابض الداخلية مركز الكتلة'], ['A shell exploding mid-air alters the parabolic path of its CM before pieces hit ground', 'يغير الانفجار الجوي مسار مركز الكتلة'], ['Gravity acts as an internal force for falling fireworks alone', 'الجاذبية قوة داخلية للمقذوف وحده']]],
    ['Continuous mass-flow force on conveyor belts', 'قوة تغير الزخم على سير ناقل متساقط عليه رمل', 'Dropping sand vertically onto a belt moving at speed v requires horizontal force F = v (dm/dt), half powering kinetic energy gain and half dissipated as friction heat', 'يتطلب إسقاط رمل على سير متحرك قوة أفقية v(dm/dt) يذهب نصف قدرتها لطاقة الحركة ونصفها حرارة احتكاك', [['Zero horizontal force is needed to keep the belt at constant speed', 'لا تلزم قوة أفقية للحفاظ على سرعة السير'], ['100% of motor work converts into sand kinetic energy with zero heat', 'يتحول 100% من شغل المحرك لطاقة حركية دون حرارة'], ['Required force scales as v²(dm/dt)', 'تتناسب القوة مع مربع السرعة']]],
    ['Coefficient of restitution e = v_sep / v_app', 'معامل الارتداد وتصنيف التصادمات', 'Coefficient of restitution equals 1 for perfectly elastic collisions, 0 for perfectly inelastic sticking, and lies between 0 and 1 for partial inelastic impacts', 'يساوي معامل الارتداد 1 في المرن الكامل و0 في غير المرن الكلي وبينهما في الجزئي', [['Perfectly elastic collisions have e = 0', 'معامل الارتداد صفر في التصادم المرن'], ['Values of e > 1 occur in passive passive rubber-ball bounces', 'يتجاوز معامل الارتداد 1 في ارتداد كرة مطاطية عادية'], ['Coefficient of restitution depends on choice of inertial reference frame', 'يعتمد معامل الارتداد على الإطار القصوري']]],
    ['Impulse-momentum integral for variable force F(t)', 'تكامل الدفع لقوة متغيرة زمنياً', 'Net impulse J = ∫F(t)dt equals exact momentum change Δp, allowing average force determination F_avg = J/Δt', 'يساوي تكامل القوة بالنسبة للزمن التغير الدقيق في الزخم ويتيح حساب متوسط القوة', [['Average force always equals half the peak force for any pulse shape', 'يساوي متوسط القوة نصف الذروة لأي شكل نبضة'], ['Impulse equals ∫F(x)dx over displacement', 'الدفع هو تكامل القوة بالنسبة للإزاحة'], ['Zero net impulse implies force was zero at every instant', 'انعدام الدفع الكلي يعني انعدام القوة في كل لحظة']]],
  ],
  'apphyscm-u5': [
    ['Moment of inertia integral I = ∫r² dm', 'التكامل الحجمي والخطي لعزم القصور الذاتي', 'Summing r² dm across continuous solids weighs outer mass quadratically, explaining why a hollow cylinder (MR²) exceeds a solid cylinder (½MR²)', 'يوزن تكامل عزم القصور الكتلة البعيدة بمربع المسافة مما يجعل عزم الحلقة أكبر من القرص', [['I = ∫r dm weighs mass linearly with radius', 'يعتمد عزم القصور خطياً على المسافة r'], ['Parallel-axis theorem applies between any two arbitrary parallel axes directly', 'تُطبق نظرية المحور الموازي بين أي محورين دون المرور بمركز الكتلة'], ['Hollow spheres have smaller rotational inertia than solid spheres of equal M and R', 'للكرة المجوفة عزم قصور أصغر من المصمتة']]],
    ['Perpendicular-axis theorem for planar laminae', 'مبرهنة المحاور المتعامدة للصفائح المستوية', 'For any flat 2D lamina lying in the xy-plane, the out-of-plane inertia equals the sum of two perpendicular in-plane inertias: I_z = I_x + I_y', 'لأي صفيحة مستوية يساوي عزم القصور العمودي مجموع عزمي القصور حول محورين متعامدين داخل مستواها', [['Perpendicular-axis theorem applies to thick 3D solid spheres', 'تُطبق مبرهنة المحاور المتعامدة على الكرات ثلاثية الأبعاد'], ['I_z equals I_x - I_y for flat disks', 'يساوي I_z الفرق بين المحورين'], ['A flat ring has I_diameter = MR²', 'عزم الحلقة حول قطرها يساوي MR²']]],
    ['Parallel-axis theorem minimum at center of mass', 'أصغر عزم قصور ذاتي يقع عند مركز الكتلة', 'Because I = I_cm + Md² adds a strictly positive term Md², the parallel axis through the center of mass ALWAYS minimizes rotational inertia', 'بما أن Md² موجب دائماً فإن المحور المار بمركز الكتلة يحقق أصغر عزم قصور ممكن', [['Shifting an axis away from CM can sometimes reduce rotational inertia', 'إزاحة المحور عن مركز الكتلة قد تقلل عزم القصور'], ['Parallel-axis theorem uses d instead of d²', 'تستخدم النظرية المسافة d دون تربيع'], ['I_cm is always zero for rigid rods', 'عزم القصور المركزي صفر للقضبان']]],
    ['Vector torque τ = r × F anti-commutativity', 'عدم تبادلية الضرب الاتجاهي في متجه العزم', 'Reversing cross-product order negates torque (F × r = -r × F), and any radial force parallel to r yields zero torque', 'عكس ترتيب الضرب الاتجاهي يعكس إشارة العزم، وأي قوة موازية للمتجه الشعاعي عزمها صفر', [['Vector cross product is commutative: r × F = F × r', 'الضرب الاتجاهي تبادلي'], ['Torque points parallel to the applied force F', 'يتجه العزم بموازاة القوة المطبقة'], ['Magnitude of r × F equals rF cosθ', 'مقدار الضرب الاتجاهي يساوي rF cosθ']]],
    ['Coupled translation & rotation in massive-pulley systems', 'اقتران الحركة الانتقالية والدورانية في البكرات ذات الكتلة', 'With no-slip cord condition a = Rα, pulley rotational inertia I adds an effective inertial mass I/R² to the denominator of system acceleration', 'يضيف عزم قصور البكرة كتلة قصورية فعالة I/R² في مقام تسارع النظام مع شرط عدم الانزلاق', [['A massive pulley speeds up falling Atwood weights', 'تسرّع البكرة الثقيلة هبوط الأثقال'], ['Tensions on both sides of a massive rotating pulley stay identical', 'يبقى الشد متساوياً على جانبي بكرة ثقيلة متسارعة'], ['No-slip cord condition is v = ω/R', 'شرط عدم الانزلاق هو v = ω/R']]],
    ['Initial angular acceleration of a released hinged rod', 'التسارع الزاوي الابتدائي لقضيب أفقي مُطلق من السكون', 'Releasing a uniform horizontal rod hinged at one end produces α = 3g/(2L), so the free tip accelerates downward at 1.5g — faster than free fall!', 'يعطي إطلاق قضيب أفقي مثبت من طرفه تسارعاً للطرف الحر يساوي 1.5g أي أسرع من السقوط الحر', [['The free tip of a falling hinged rod accelerates downward at exactly g', 'يتسارع الطرف الحر بمقدار g تماماً'], ['The hinge exerts zero upward force at the instant of release', 'قوة المفصل الرأسية صفر لحظة الإطلاق'], ['Angular acceleration stays constant throughout the entire 90° swing', 'يبقى التسارع الزاوي ثابتاً طوال السقوط']]],
    ['Thin cylindrical shell vs solid cylinder radial integration', 'التكامل الشعاعي لقشرة رقيقة مقابل أسطوانة مصمتة', 'Integrating concentric cylindrical shells dm = 2πrρL dr with r² gives ½MR² for a solid disk versus MR² when all mass sits at R', 'تكامل القشرات الأسطوانية المتداخلة يعطي نصف MR² للقرص المصمت مقابل MR² للحلقة', [['Integrating r² dr from 0 to R gives R³/2', 'تكامل r² يعطي نصف R³'], ['Doubling disk thickness while holding mass M fixed changes I', 'مضاعفة سماكة قرص مع ثبات الكتلة يغير عزم قصوره'], ['Disk inertia scales linearly with radius R', 'يتناسب عزم القرص خطياً مع نصف القطر']]],
    ['Hinge reaction force during rod release', 'قوة رد فعل المفصل لحظة إطلاق القضيب', 'Because the CM of a released horizontal rod accelerates downward at ¾g, the hinge supports ¼Mg upward right at t = 0', 'بما أن مركز كتلة القضيب يتسارع لأسفل بـ 3/4 g فإن المفصل يرفع ربع الوزن لحظة الإطلاق', [['The hinge supports the entire weight Mg right after release', 'يحمل المفصل كامل الوزن لحظة الإطلاق'], ['The center of mass accelerates downward at 1.5g', 'يتسارع مركز الكتلة بمقدار 1.5g'], ['Hinge torque accelerates the rod downward', 'يولد المفصل عزماً يسرّع القضيب']]],
  ],
  'apphyscm-u6': [
    ['Rolling incline acceleration a = g sinθ / (1 + c)', 'تسارع التدحرج النقي على منحدر بدلالة عامل الشكل', 'Combining mg sinθ - f_s = ma and f_s R = (cMR²)(a/R) gives a = g sinθ/(1 + c) and required static friction f_s = c mg sinθ/(1 + c)', 'بجمع معادلتي الانتقال والدوران ينتج تسارع التدحرج g sinθ/(1+c) ويُحسب الاحتكاك السكوني اللازم بدقة', [['Static friction required for rolling is independent of shape factor c', 'لا يعتمد الاحتكاك السكوني على عامل الشكل'], ['A hollow hoop requires smaller μ_s than a solid sphere to avoid slipping', 'تحتاج الحلقة لمعامل احتكاك أصغر من الكرة'], ['Static friction does negative work reducing bottom speed of a rolling disk', 'يبذل الاحتكاك السكوني شغلاً سالباً في التدحرج النقي']]],
    ['Yo-yo spool torque & direction of rolling under angled pull', 'اتجاه تدحرج بكرة اليويو تحت شد مائل', 'Pulling the inner axle string horizontally rolls the spool forward; pulling steeper than critical angle cosθ_c = r/R reverses torque and rolls it backward', 'الشد الأفقي يدحرج البكرة للأمام بينما الشد بزاوية أشد من الحرجة يعكس العزم حول نقطة التماس فيدحرجها للخلف', [['Pulling the string straight upward rolls a spool forward', 'الشد الرأسي لأعلى يدحرج البكرة للأمام'], ['Static friction always points backward on a pulled yo-yo spool', 'يشير الاحتكاك للخلف دائماً في البكرة المسحوبة'], ['Net torque about the instantaneous ground contact point is always zero', 'العزم حول نقطة التماس صفر دائماً']]],
    ['Sliding-to-rolling transition via angular momentum about floor line', 'حفظ الزخم الزاوي حول خط الأرض أثناء الانتقال للتدحرج', 'About any fixed point on the flat floor, friction passes through the pivot (zero torque), so angular momentum L = Mv_0R stays strictly conserved throughout slipping!', 'حول أي نقطة على الأرض يمر الاحتكاك بمحور الدوران فيُحفظ الزخم الزاوي طوال مرحلة الانزلاق حتى التدحرج النقي', [['Angular momentum about the floor is destroyed by kinetic friction', 'يدمر الاحتكاك الحركي الزخم الزاوي حول الأرض'], ['A sliding solid sphere transitions to rolling at v_f = v_0/2', 'تصل الكرة المصمتة للتدحرج عند نصف السرعة الابتدائية'], ['Mechanical energy is conserved during sliding-to-rolling transition', 'تُحفظ الطاقة الميكانيكية أثناء الانزلاق']]],
    ['Free rod eccentric impact: both p and L conserved', 'التصادم اللامركزي مع قضيب حر على جليد أملس', 'On frictionless ice with no hinge, an off-center impact conserves BOTH linear momentum p (setting v_cm) and angular momentum L about the CM (setting ω)', 'على سطح أملس بلا مفصل يحفظ التصادم اللامركزي كلاً من الزخم الخطي والزخم الزاوي حول مركز الكتلة', [['An off-center hit gives smaller v_cm than a center hit of equal impulse', 'تعطي الضربة الطرفية سرعة مركز كتلة أصغر'], ['Angular momentum cannot be defined for a freely sliding rod', 'لا يُعرّف الزخم الزاوي لقضيب حر'], ['Both kinetic energy and linear momentum are conserved when clay sticks', 'تُحفظ الطاقة الحركية عند التصاق الصلصال']]],
    ['Gyroscopic precession torque perpendicular to L', 'ترنّح الجيروسكوب بتأثير عزم عمودي على الزخم الزاوي', 'Gravity exerts horizontal torque τ = r × mg perpendicular to spin angular momentum L, changing the direction of L horizontally at precession rate Ω = τ/L', 'يولّد الوزن عزماً أفقياً عمودياً على الزخم الزاوي فيدير اتجاهه أفقياً بسرعة ترنح تساوي τ/L', [['Gravity torque causes a fast spinning wheel to fall straight down faster', 'يسرّع الدوران السريع سقوط العجلة رأسياً'], ['Faster spin ω speeds up gyroscopic precession rate Ω', 'الدوران الأسرع يسرّع معدل الترنح'], ['Precession violates dL/dt = τ', 'يخالف الترنح علاقة العزم بمشتقة الزخم الزاوي']]],
    ['Instantaneous axis of rotation at rolling contact point', 'المحور اللحظي للدوران عند نقطة التماس مع الأرض', 'Pure rolling can be analyzed equivalently as pure instantaneous rotation about the bottom contact point with inertia I_contact = I_cm + MR²', 'يمكن تحليل التدحرج النقي كدوران بحت حول نقطة التماس السفلية بعزم قصور I_cm + MR²', [['Total kinetic energy equals ½I_cm ω² alone during pure rolling', 'الطاقة الكلية تساوي الطاقة الدورانية حول المركز وحدها'], ['Contact point velocity equals Rω backward', 'سرعة نقطة التماس تساوي Rω للخلف'], ['Gravity exerts zero torque about the contact point on an incline', 'عزم الجاذبية حول نقطة التماس صفر على منحدر']]],
    ['Angular momentum of a straight-line moving particle', 'الزخم الزاوي لجسيم يتحرك في خط مستقيم', 'A free particle moving in a straight line at constant velocity has constant nonzero angular momentum L = m v r_⊥ about any point not on its line of motion', 'يمتلك جسيم متحرك في خط مستقيم زخماً زاوياً ثابتاً غير صفري حول أي نقطة لا تقع على مساره', [['Only objects moving in circles possess angular momentum', 'الأجسام الدائرة فقط تمتلك زخماً زاوياً'], ['Angular momentum of a straight-moving particle increases linearly with time', 'يزداد الزخم الزاوي لجسيم مستقيم الحركة مع الزمن'], ['L = r × p vanishes whenever r is not perpendicular to p', 'ينعدم الزخم الزاوي إذا لم يتعامد الموضع مع الزخم']]],
    ['Rotational work-kinetic energy theorem ∫τ dθ = ΔK_rot', 'مبرهنة الشغل والطاقة الدورانية بالتكامل', 'Integrating net torque over angular displacement equals change in rotational kinetic energy, with instantaneous rotational power P = τω', 'يساوي تكامل العزم المحصل عبر الإزاحة الزاوية تغير الطاقة الحركية الدورانية وتساوي القدرة τω', [['Rotational power equals τ/ω', 'القدرة الدورانية تساوي العزم مقسوماً على السرعة الزاوية'], ['Work done by torque equals τ Δt', 'شغل العزم يساوي العزم في الزمن'], ['Constant torque produces constant rotational kinetic energy', 'العزم الثابت يبقي الطاقة الدورانية ثابتة']]],
  ],
  'apphyscm-u7': [
    ['Canonical SHM differential equation d²x/dt² + ω²x = 0', 'المعادلة التفاضلية القياسية للحركة التوافقية البسيطة', 'Any system reducible to d²q/dt² = -ω²q executes pure sinusoidal SHM with period T = 2π/ω determined strictly by the restoring-to-inertial ratio', 'أي نظام يؤول إلى d²q/dt² = -ω²q يتحرك توافقياً بسيطاً بزمن دوري محدد بنسبة معامل الإرجاع للقصور', [['Period of SHM depends on initial velocity v0', 'يعتمد الزمن الدوري على السرعة الابتدائية'], ['Phase constant φ changes oscillation frequency ω', 'يغير ثابت الطور تردد التذبذب'], ['Velocity and position are completely in phase', 'السرعة والموضع متفقان في الطور']]],
    ['Small-angle approximation sinθ ≈ θ for pendulums', 'تقريب الزوايا الصغيرة في البندول الفيزيائي والبسيط', 'Linearizing τ = -mgd sinθ ≈ -mgdθ yields exact SHM for small angles; at large angles sinθ < θ weakens restoring torque and lengthens period slightly', 'يجعل تقريب sinθ ≈ θ المعادلة خطية، وعند الزوايا الكبيرة يضعف عزم الإرجاع فيطول الزمن الدوري قليلاً', [['Large-angle pendulums swing with strictly shorter periods than small-angle ones', 'الزوايا الكبيرة تعطي زمناً دورياً أقصر'], ['Physical pendulum period is independent of rotational inertia I', 'لا يعتمد زمن البندول الفيزيائي على عزم القصور'], ['Mounting a rod at its center of mass maximizes its oscillation frequency', 'تعليق القضيب من مركز كتلته يعظّم تردده']]],
    ['Series vs parallel spring combinations', 'توصيل النوابض على التوالي مقابل التوازي', 'Parallel springs share equal stretch and add stiffness (k_eff = k1 + k2, shorter T), whereas series springs share equal tension and reduce stiffness (1/k_eff = 1/k1 + 1/k2, longer T)', 'تجمع النوابض على التوازي ثوابتها فتقصر الزمن الدوري بينما تقلل نوابض التوالي الثابت فتطيل الزمن الدوري', [['Connecting two identical springs in series doubles stiffness and cuts period', 'توصيل نابضين على التوالي يضاعف الثابت'], ['Cutting a spring in half halves its spring constant k', 'قطع نابض لنصفين يقلل ثابته للنصف'], ['Parallel springs lengthen oscillation period by √2', 'يطيل التوازي الزمن الدوري بمعامل √2']]],
    ['Underdamped, critically damped & overdamped regimes', 'أنظمة التخميد: دون الحرج والحرج وفوق الحرج', 'Critically damped systems (b = 2√(km)) return to equilibrium fastest without overshooting, whereas underdamped systems oscillate with exponentially decaying envelope e^(-bt/2m)', 'يعود التخميد الحرج للاتزان بأسرع وقت دون تجاوز بينما يتذبذب دون الحرج بسعة مضمحلة أسياً', [['Overdamped shock absorbers return to equilibrium faster than critically damped ones', 'يعود فوق الحرج أسرع من الحرج'], ['Damping increases the natural oscillation frequency ω', 'يزيد التخميد التردد الطبيعي للاهتزاز'], ['Underdamped oscillations maintain constant amplitude forever', 'يبقى التذبذب دون الحرج ثابت السعة']]],
    ['Driven resonance amplitude peak', 'ذروة الرنين في الاهتزاز القسري', 'Driving a lightly damped oscillator near its natural frequency ω0 maximizes energy transfer and steady-state amplitude', 'يدفع التردد القسري القريب من التردد الطبيعي سعة الاهتزاز المستقر إلى ذروتها القصوى', [['Resonance amplitude peaks at driving frequency zero', 'يبلغ الرنين ذروته عند تردد صفر'], ['Heavy damping sharpens and raises the resonance peak', 'التخميد الشديد يرفع قمة الرنين'], ['Driving frequency never affects steady-state response', 'لا يؤثر التردد القسري على الاستجابة']]],
    ['Rolling cylinder attached to horizontal spring', 'تذبذب أسطوانة متدحرجة متصلة بنابض أفقي', 'Pure rolling adds rotational kinetic energy (cMv²/2), increasing effective inertia to (1 + c)M and lengthening period to T = 2π√((1+c)M/k)', 'تضيف الطاقة الدورانية قصوراً فعالاً (1+c)M فتطيل الزمن الدوري للأسطوانة المتدحرجة على نابض', [['A rolling disk oscillates faster than a frictionless sliding block of equal mass', 'يتذبذب القرص المتدحرج أسرع من الكتلة المنزلقة'], ['Static friction damps out pure rolling spring SHM rapidly', 'يخمد الاحتكاك السكوني تذبذب التدحرج النقي'], ['Rotational inertia has zero effect on rolling SHM period', 'لا يؤثر عزم القصور على زمن التذبذب']]],
    ['Phase space ellipse of harmonic oscillator', 'المسار الإهليلجي في فضاء الطور للمهتز التوافقي', 'Conservation of ½kx² + ½mv² = E traces a closed ellipse in the (x, v) phase plane; damping turns the ellipse into an inward spiral', 'يرسم حفظ الطاقة قطعاً ناقصاً مغلقاً في مستوى (x, v) ويحوله التخميد إلى لولب داخلي', [['Ideal SHM traces a straight diagonal line in (x, v) phase space', 'يرسم المهتز خطاً مستقيماً في فضاء الطور'], ['Velocity and acceleration are out of phase by 180°', 'السرعة والتسارع متعاكسان بزاوية 180 درجة'], ['Displacement and acceleration are strictly in phase (0°)', 'الإزاحة والتسارع متفقان في الطور']]],
    ['Earth-tunnel diametral gravity oscillator', 'الحركة التوافقية عبر نفق يمر بمركز كوكب متجانس', 'Inside a uniform planet, Shell Theorem gives F = -(mg_s/R)r proportional to -r, producing pure SHM with period T = 2π√(R/g_s) identical to a surface circular orbit!', 'يعطي قانون القشرة قوة خطية داخل كوكب متجانس فتنشأ حركة توافقية زمنها الدوري مطابق لزمن مدار سطحي', [['A ball dropped into an Earth tunnel stops permanently at the center', 'تتوقف الكرة فوراً عند مركز الأرض'], ['Gravitational force peaks at the planet center r = 0', 'تبلغ الجاذبية ذروتها عند مركز الكوكب'], ['Tunnel oscillation period depends on dropped ball mass', 'يعتمد زمن النفق على كتلة الكرة']]],
  ],
  'apphyscm-u8': [
    ['Newton Shell Theorem inside a hollow spherical shell', 'مبرهنة القشرة داخل غلاف كروي مجوف', 'Everywhere inside a uniform hollow spherical shell, gravitational forces from opposite wall patches cancel identically to zero, making interior potential constant', 'ينعدم المجال الجاذبي تماماً في كل نقطة داخل قشرة كروية متجانسة مجوفة ويكون الجهد ثابتاً', [['Gravitational field inside a hollow shell pulls toward the geometric center', 'يسحب المجال داخل قشرة مجوفة نحو المركز'], ['Gravitational potential inside a hollow shell equals zero everywhere', 'الجهد داخل القشرة يساوي صفراً'], ['Exterior to a spherical shell, gravity differs from a central point mass', 'خارج القشرة تختلف الجاذبية عن كتلة نقطية مركزية']]],
    ['Kepler laws: elliptical orbits, equal areas & T² ∝ a³', 'قوانين كبلر الثلاثة للمدارات الكوكبية', 'Planets trace ellipses with the star at one focus, sweep equal areas in equal times (dA/dt = L/2m = const), and satisfy T² = (4π²/GM)a³', 'تدور الكواكب في قطوع ناقصة بمساحات متساوية في أزمنة متساوية مع تناسب T² مع مكعب نصف المحور الأكبر', [['Planetary orbital period depends strongly on the planet mass m', 'يعتمد زمن مدار الكوكب بشدة على كتلته'], ['Equal areas are swept only in perfectly circular orbits', 'قانون المساحات للدارات الدائرية فقط'], ['Orbital speed is highest at aphelion', 'السرعة المدارية أعلى عند الأوج']]],
    ['Total energy E = -GMm/(2a) depends solely on semi-major axis', 'اعتماد الطاقة المدارية الكلية على نصف المحور الأكبر فقط', 'Any two orbits (circular or highly eccentric) around the same star sharing semi-major axis a possess identical total energy E = -GMm/(2a) and identical orbital period T', 'أي مدارين حول النجم نفسه لهما نصف المحور الأكبر نفسه يتساويان في الطاقة الكلية والزمن الدوري', [['More eccentric ellipses have strictly lower energy than circles of equal semi-major axis', 'المدار الأكثر تفلطحاً طاقته أقل لنفس نصف المحور الأكبر'], ['Raising a satellite to a higher circular orbit increases its orbital speed', 'رفع قمر لمدار أعلى يزيد سرعته المدارية'], ['Higher circular orbits have lower (more negative) total energy', 'المدارات الأعلى طاقتها الكلية أقل']]],
    ['Satellite orbital drag paradox (speeding up while losing E)', 'مفارقة احتكاك الغلاف الجوي للأقمار الصناعية', 'Thin atmospheric drag lowers total energy E = -GMm/(2r), shrinking orbital radius r so kinetic energy K = +GMm/(2r) and orbital speed actually INCREASE', 'يخفض الاحتكاك الطاقة الكلية فيتقلص نصف قطر المدار فتزداد السرعة والطاقة الحركية فعلياً', [['Atmospheric drag slows an orbiting satellite down as it spirals inward', 'يبطئ الاحتكاك الجوي القمر وهو يهبط'], ['Potential energy rises as a satellite loses mechanical energy', 'تزداد طاقة الوضع عند هبوط القمر'], ['Orbital period lengthens as drag pulls a satellite closer to Earth', 'يطول الزمن الدوري كلما اقترب القمر من الأرض']]],
    ['Hohmann elliptical transfer between circular orbits', 'مدار هوهمان الإهليلجي للانتقال بين مدارين دائريين', 'A brief prograde burn at r1 raises speed and total energy into an ellipse tangent to r2; a second prograde burn at apogee circularizes the orbit at r2', 'تضيف دفعة أمامية عند الحضيض طاقة للانتقال لمدار إهليلجي ثم دفعة ثانية عند الأوج لتحويله لمدار دائري أعلى', [['One single impulse at r1 suffices to enter a higher circular orbit directly', 'تكفي دفعة واحدة للانتقال مباشرة لمدار دائري أعلى'], ['Firing thrusters backward raises a spacecraft into a higher orbit', 'الدفع للخلف يرفع القمر لمدار أعلى'], ['Angular momentum stays unchanged during rocket thruster burns', 'يبقى الزخم الزاوي ثابتاً أثناء تشغيل المحرك']]],
    ['Binary star mutual orbit about common center of mass', 'مدار النجمين الثنائيين حول مركز الكتلة المشترك', 'Two mutually orbiting stars revolve with identical angular velocity ω around their shared center of mass, with the less massive star tracing the wider circle', 'يدور النجمان الثنائيان بالسرعة الزاوية نفسها حول مركز الكتلة المشترك ويتبع الأخف الدائرة الأوسع', [['The heavier binary star orbits at larger radius and higher speed', 'يدور النجم الأثقل في نصف قطر أكبر'], ['Binary stars have different orbital periods proportional to their masses', 'يختلف الزمن الدوري للنجمين الثنائيين'], ['Gravitational force on the lighter star exceeds that on the heavier star', 'القوة على النجم الأخف أكبر من الأثقل']]],
    ['Effective radial potential & centrifugal barrier', 'الجهد الشعاعي الفعال والحاجز الطارد المركزي', 'Combining U_eff(r) = -GMm/r + L²/(2mr²) explains why nonzero angular momentum prevents an orbiting planet from plunging into the star center', 'يفسر الجهد الفعال الذي يضم حد الزخم الزاوي سبب عدم سقوط الكواكب داخل النجم', [['Angular momentum barrier pulls planets straight into the sun', 'يسحب حد الزخم الزاوي الكواكب داخل الشمس'], ['Minimum of U_eff(r) corresponds to an unstable orbit', 'يمثل قاع الجهد الفعال مداراً غير مستقر'], ['Circular orbits have zero angular momentum L = 0', 'الزخم الزاوي للمدار الدائري صفر']]],
    ['Gravitational potential integral from infinity', 'تكامل طاقة الوضع الجاذبية من اللانهاية', 'Integrating -∫_∞^r (-GMm/r′²)dr′ yields U(r) = -GMm/r, ensuring zero potential reference at infinite separation and U < 0 for all finite separations', 'يعطي تكامل القوة من اللانهاية دالة جهد سالبة تؤول للصفر عند اللانهاية', [['U(r) = mgh stays exact out to interplanetary distances', 'تبقى mgh دقيقة للمسافات الكوكبية'], ['Gravitational force is the positive derivative +dU/dr', 'القوة تساوي المشتقة الموجبة لطاقة الوضع'], ['Doubling mass of both planets halves escape speed', 'مضاعفة الكتلة تقلص سرعة الإفلات للنصف']]],
  ],
};

function buildPhysCmFrqs(chId) {
  const u = Number(chId.replace('apphyscm-u', ''));
  const [sEn, sAr] = SYS[u - 1];
  const cKin = 2 + u;
  const mDrag = 2 + (u % 4); const bDrag = 2; const vt = (mDrag * 10) / bDrag; const tau = mDrag / bDrag;
  const aPot = 2 + u; const xEq = aPot;
  const Lrod = 3 * (1 + (u % 3)); const xcm = (2 * Lrod) / 3;
  const Mrod = 3 * (1 + (u % 3)); const Iend = (Mrod * 4) / 3;
  const kSpr = 20 + u * 10; const Irot = 2; const w2 = kSpr / Irot;
  const Korb = 30 + u * 10;
  const cImp = 3 * (1 + (u % 4)); const Jimp = (cImp * 8) / 3;

  const labs = [
    ['Calculus Kinematics Telemetry Lab', 'مختبر الحركية التفاضلية'],
    ['Viscous Drag Drop-Tower Rig', 'برج السقوط بمقاومة الموائع'],
    ['Anharmonic Potential-Well Bench', 'منصة آبار الجهد غير الخطية'],
    ['Nonuniform Mass & Impulse Bay', 'مختبر الكتلة المتصلة والدفع'],
    ['Rigid-Body Inertia Pendulum Lab', 'مختبر عزم القصور الذاتي'],
    ['Rolling & Gyroscope Mechanics Suite', 'جناح التدحرج والجيروسكوب'],
    ['Damped & Torsion SHM Bench', 'منصة الاهتزاز المخمد والليّ'],
    ['Orbital & Shell-Theorem Observatory', 'مرصد المدارات ومبرهنة القشرة'],
  ];
  const [labEn, labAr] = labs[u - 1];

  const raw = [
    {
      qEn: `Calculus Kinematics & Jerk FRQ (Unit ${u}, ${sEn}): A rocket sled moves along \\(x(t) = ${cKin}t^3\\,\\text{m}\\) for \\(t \\ge 0\\).`,
      qAr: `سؤال مقالي للحركية التفاضلية (وحدة ${u}، ${sAr}): يتحرك جسم وفق \\(x(t) = ${cKin}t^3\\,\\text{m}\\).`,
      solEn: `(a) \\(v(2) = ${12 * cKin}\\,\\text{m/s}\\). (b) \\(a(2) = ${12 * cKin}\\,\\text{m/s}^2\\). (c) Constant jerk \\(= ${6 * cKin}\\,\\text{m/s}^3\\).`,
      solAr: `(a) \\(${12 * cKin}\\). (b) \\(${12 * cKin}\\). (c) \\(${6 * cKin}\\).`,
      parts: [
        makeSimplePart('(a)', 'Compute instantaneous velocity v(2) = dx/dt at t = 2 s.', 'احسب السرعة اللحظية عند ثانيتين.', 12 * cKin, 3, 'numeric', 'Differentiates ct^3 -> 3ct^2', 'يفاضل الموضع لإيجاد السرعة', `Obtains ${12 * cKin}`, `يحصل على ${12 * cKin}`),
        makeSimplePart('(b)', 'Compute instantaneous acceleration a(2) = d^2x/dt^2 at t = 2 s.', 'احسب التسارع اللحظي عند ثانيتين.', 12 * cKin, 3, 'numeric', 'Differentiates 3ct^2 -> 6ct', 'يفاضل السرعة لإيجاد التسارع', `Obtains ${12 * cKin}`, `يحصل على ${12 * cKin}`),
        makeSimplePart('(c)', 'Determine the constant jerk j = d^3x/dt^3.', 'حدد مقدار المشتقة الثالثة للتسارع.', 6 * cKin, 2, 'numeric', 'Computes 6c', 'يحسب المشتقة الثالثة', `Obtains ${6 * cKin}`, `يحصل على ${6 * cKin}`),
      ],
    },
    {
      qEn: `Linear Viscous Drag ODE FRQ (Unit ${u}): A \\(${mDrag}\\,\\text{kg}\\) sphere falls from rest under linear drag \\(F_d = -2v\\,\\text{N}\\) (\\(g = 10\\,\\text{m/s}^2\\)).`,
      qAr: `سؤال مقالي لمقاومة الهواء الخطية (وحدة ${u}): تسقط كرة \\(${mDrag}\\,\\text{kg}\\) من السكون تحت مقاومة \\(-2v\\).`,
      solEn: `(a) \\(v_t = ${vt}\\,\\text{m/s}\\). (b) \\(\\tau = ${tau}\\,\\text{s}\\). (c) Initial acceleration at \\(t=0\\) is \\(10\\,\\text{m/s}^2\\).`,
      solAr: `(a) \\(${vt}\\). (b) \\(${tau}\\). (c) 10.`,
      parts: [
        makeSimplePart('(a)', 'Find terminal velocity vt = mg/b in m/s.', 'أوجد السرعة الحدية النهائية.', vt, 3, 'numeric', 'Sets mg - bv = 0', 'يساوي الوزن بالمقاومة', `Obtains ${vt}`, `يحصل على ${vt}`),
        makeSimplePart('(b)', 'Calculate the exponential time constant τ = m/b in seconds.', 'احسب الثابت الزمني بالثانية.', tau, 3, 'numeric', 'Divides mass by b=2', 'يقسم الكتلة على معامل المقاومة', `Obtains ${tau}`, `يحصل على ${tau}`),
        makeSimplePart('(c)', 'State the downward acceleration right at release (t = 0) in m/s^2.', 'اذكر التسارع لحظة الإطلاق.', 10, 2, 'numeric', 'Evaluates a(0) = g since v(0)=0', 'التسارع الابتدائي يساوي g', 'Obtains 10', 'يحصل على 10'),
      ],
    },
    {
      qEn: `Potential Well & Equilibrium Stability FRQ (Unit ${u}): A conservative 1D particle moves in potential \\(U(x) = x^2 - ${2 * xEq}x\\,\\text{J}\\).`,
      qAr: `سؤال مقالي لبئر الجهد والاستقرار (وحدة ${u}): يتحرك جسيم في بئر جهد \\(U(x) = x^2 - ${2 * xEq}x\\).`,
      solEn: `(a) \\(x_{\\text{eq}} = ${xEq}\\,\\text{m}\\). (b) \\(U_{\\min} = ${-(xEq * xEq)}\\,\\text{J}\\). (c) \\(k_{\\text{eff}} = d^2U/dx^2 = 2\\,\\text{N/m}\\).`,
      solAr: `(a) \\(${xEq}\\). (b) \\(${-(xEq * xEq)}\\). (c) 2.`,
      parts: [
        makeSimplePart('(a)', 'Determine equilibrium position x_eq where dU/dx = 0 (in m).', 'حدد موضع الاتزان المستقر.', xEq, 3, 'numeric', 'Solves 2x - 2x_eq = 0', 'يحل المشتقة الأولى صفراً', `Obtains ${xEq}`, `يحصل على ${xEq}`),
        makeSimplePart('(b)', 'Evaluate minimum potential energy U(x_eq) in joules.', 'احسب أدنى طاقة وضع بالجول.', -(xEq * xEq), 3, 'numeric', 'Substitutes x_eq into U(x)', 'يعوض موضع الاتزان في الدالة', `Obtains ${-(xEq * xEq)}`, `يحصل على ${-(xEq * xEq)}`),
        makeSimplePart('(c)', 'Compute effective stiffness d^2U/dx^2 at equilibrium (in N/m).', 'احسب الثابت المكافئ من المشتقة الثانية.', 2, 2, 'numeric', 'Computes d^2(x^2)/dx^2 = 2', 'يحسب المشتقة الثانية', 'Obtains 2', 'يحصل على 2'),
      ],
    },
    {
      qEn: `Nonuniform Linear-Density Rod FRQ (Unit ${u}): A thin rod along \\(0 \\le x \\le ${Lrod}\\,\\text{m}\\) has linear mass density \\(\\lambda(x) = 2x\\,\\text{kg/m}\\).`,
      qAr: `سؤال مقالي لقضيب متغير الكثافة (وحدة ${u}): قضيب طوله \\(${Lrod}\\,\\text{m}\\) كثافته \\(\\lambda(x) = 2x\\).`,
      solEn: `(a) \\(M = ${Lrod * Lrod}\\,\\text{kg}\\). (b) \\(x_{\\text{cm}} = ${xcm}\\,\\text{m}\\). (c) \\(I_0 = \\int 2x^3 dx = ${0.5 * Lrod ** 4}\\).`,
      solAr: `(a) \\(${Lrod * Lrod}\\). (b) \\(${xcm}\\). (c) \\(${0.5 * Lrod ** 4}\\).`,
      parts: [
        makeSimplePart('(a)', 'Integrate λ(x) from 0 to L to find total mass M in kg.', 'كامل الكثافة الخطية لإيجاد الكتلة الكلية.', Lrod * Lrod, 2, 'numeric', 'Integrates 2x -> L^2', 'يكامل 2x', `Obtains ${Lrod * Lrod}`, `يحصل على ${Lrod * Lrod}`),
        makeSimplePart('(b)', 'Compute center-of-mass coordinate x_cm = (2/3)L in meters.', 'احسب إحداثي مركز الكتلة بالمتر.', xcm, 3, 'numeric', 'Evaluates (∫x dm)/M', 'يقسم تكامل العزم على الكتلة', `Obtains ${xcm}`, `يحصل على ${xcm}`),
        makeSimplePart('(c)', 'Integrate I = ∫x^2(2x)dx about x = 0.', 'كامل لإيجاد عزم القصور الذاتي حول الأصل.', 0.5 * Lrod ** 4, 3, 'numeric', 'Evaluates 0.5 L^4', 'يكامل 2x^3', `Obtains ${0.5 * Lrod ** 4}`, `يحصل على ${0.5 * Lrod ** 4}`),
      ],
    },
    {
      qEn: `Parallel-Axis & Hinged Rod FRQ (Unit ${u}): A uniform rod of mass \\(M = ${Mrod}\\,\\text{kg}\\) and length \\(L = 2\\,\\text{m}\\) pivots frictionlessly about one end.`,
      qAr: `سؤال مقالي لقضيب مثبت بمفصل (وحدة ${u}): قضيب متجانس كتلته \\(${Mrod}\\,\\text{kg}\\) وطوله \\(2\\,\\text{m}\\) يدور حول أحد طرفيه.`,
      solEn: `(a) \\(I_{\\text{end}} = ${Iend}\\). (b) Initial tip acceleration = 15 m/s². (c) Equivalent simple-pendulum length = 4/3 m (1.33 m).`,
      solAr: `(a) \\(${Iend}\\). (b) 15. (c) 1.33.`,
      parts: [
        makeSimplePart('(a)', 'Compute rotational inertia I_end = ML^2/3 in kg·m^2.', 'احسب عزم القصور حول الطرف.', Iend, 3, 'numeric', 'Applies ML^2/3', 'يطبق ML^2/3', `Obtains ${Iend}`, `يحصل على ${Iend}`),
        makeSimplePart('(b)', 'Calculate initial downward acceleration of the free tip when released horizontally (g=10 m/s^2).', 'احسب التسارع الابتدائي للطرف الحر لحظة إطلاقه أفقياً.', 15, 3, 'numeric', 'Computes a_tip = 1.5 g = 15 m/s^2', 'يطبق 1.5g', 'Obtains 15', 'يحصل على 15'),
        makeSimplePart('(c)', 'Compute equivalent pendulum length L_eff = 2L/3 in meters (to 2 decimals).', 'احسب الطول المكافئ للبندول البسيط.', 1.33, 2, 'numeric', 'Evaluates 4/3 = 1.33 m', 'يحسب ثلثي الطول', 'Obtains 1.33 m', 'يحصل على 1.33'),
      ],
    },
    {
      qEn: `Torsional Wire Harmonic Oscillator FRQ (Unit ${u}): A solid disk (\\(I = 2\\,\\text{kg}\\cdot\\text{m}^2\\)) hangs from a torsion wire of constant \\(\\kappa = ${kSpr}\\,\\text{N}\\cdot\\text{m/rad}\\).`,
      qAr: `سؤال مقالي لبندول الليّ التوافقي (وحدة ${u}): قرص عزم قصوره 2 معلق بسلك ليّ ثابته \\(${kSpr}\\).`,
      solEn: `(a) \\(\\omega^2 = ${w2}\\). (b) At \\(\\theta_0 = 0.5\\,\\text{rad}\\), \\(\\tau_{\\max} = ${0.5 * kSpr}\\). (c) Stored energy \\(U = ${0.125 * kSpr}\\,\\text{J}\\).`,
      solAr: `(a) \\(${w2}\\). (b) \\(${0.5 * kSpr}\\). (c) \\(${0.125 * kSpr}\\).`,
      parts: [
        makeSimplePart('(a)', 'Compute squared angular frequency ω^2 = κ/I.', 'احسب مربع التردد الزاوي.', w2, 3, 'numeric', 'Divides κ by I=2', 'يقسم ثابت اللي على عزم القصور', `Obtains ${w2}`, `يحصل على ${w2}`),
        makeSimplePart('(b)', 'Find maximum restoring torque magnitude at θ0 = 0.5 rad.', 'أوجد أقصى عزم إرجاع عند زاوية 0.5 راديان.', 0.5 * kSpr, 2, 'numeric', 'Computes κ θ0', 'يطبق قانون الليّ', `Obtains ${0.5 * kSpr}`, `يحصل على ${0.5 * kSpr}`),
        makeSimplePart('(c)', 'Calculate total torsional energy 0.5 κ θ0^2 in joules.', 'احسب الطاقة الكلية للذبذبة بالجول.', Number((0.125 * kSpr).toFixed(2)), 3, 'numeric', 'Evaluates 0.5 κ (0.25)', 'يطبق 0.5κθ^2', `Obtains ${(0.125 * kSpr).toFixed(2)}`, `يحصل على ${(0.125 * kSpr).toFixed(2)}`),
      ],
    },
    {
      qEn: `Orbital Energetics & Escape FRQ (Unit ${u}): A research probe in a circular planetary orbit maintains kinetic energy \\(K = ${Korb}\\,\\text{MJ}\\).`,
      qAr: `سؤال مقالي لطاقة المدارات والإفلات (وحدة ${u}): مسبار في مدار دائري طاقته الحركية \\(${Korb}\\,\\text{MJ}\\).`,
      solEn: `(a) \\(U = ${-2 * Korb}\\,\\text{MJ}\\). (b) \\(E = ${-Korb}\\,\\text{MJ}\\). (c) Escape burn energy \\(= ${Korb}\\,\\text{MJ}\\).`,
      solAr: `(a) \\(${-2 * Korb}\\). (b) \\(${-Korb}\\). (c) \\(${Korb}\\).`,
      parts: [
        makeSimplePart('(a)', 'Determine signed gravitational potential energy U = -2K in MJ.', 'حدد طاقة الوضع الجاذبية بالإشارة.', -2 * Korb, 3, 'numeric', 'Applies virial relation U = -2K', 'يطبق علاقة فيريال', `Obtains ${-2 * Korb}`, `يحصل على ${-2 * Korb}`),
        makeSimplePart('(b)', 'Compute total mechanical energy E = K + U in MJ.', 'احسب الطاقة الميكانيكية الكلية بالإشارة.', -Korb, 3, 'numeric', 'Sums K + (-2K) = -K', 'يجمع الحركية والوضع', `Obtains ${-Korb}`, `يحصل على ${-Korb}`),
        makeSimplePart('(c)', 'State the minimum extra kinetic energy (in MJ) needed to escape to infinity.', 'اذكر أدنى طاقة إضافية للإفلات للانهاية.', Korb, 2, 'numeric', 'Brings total energy from -K to 0', 'يرفع الطاقة الكلية للصفر', `Obtains ${Korb}`, `يحصل على ${Korb}`),
      ],
    },
    {
      qEn: `Variable-Force Impulse & Momentum FRQ (Unit ${u}): A \\(2\\,\\text{kg}\\) block initially at rest receives net force \\(F(t) = ${cImp}t^2\\,\\text{N}\\) from \\(t = 0\\) to \\(t = 2\\,\\text{s}\\).`,
      qAr: `سؤال مقالي للدفع التفاضلي والزخم (وحدة ${u}): تتأثر كتلة \\(2\\,\\text{kg}\\) ساكنة بقوة \\(F(t) = ${cImp}t^2\\) لمدة ثانيتين.`,
      solEn: `(a) \\(J = ${Jimp}\\,\\text{N}\\cdot\\text{s}\\). (b) \\(v_f = ${Jimp / 2}\\,\\text{m/s}\\). (c) \\(F_{\\text{avg}} = ${Jimp / 2}\\,\\text{N}\\).`,
      solAr: `(a) \\(${Jimp}\\). (b) \\(${Jimp / 2}\\). (c) \\(${Jimp / 2}\\).`,
      parts: [
        makeSimplePart('(a)', 'Evaluate total impulse ∫F(t)dt from t = 0 to 2 s.', 'احسب الدفع الكلي بالتكامل.', Jimp, 3, 'numeric', 'Integrates c t^2 -> (c/3)8', 'يكامل دالة القوة', `Obtains ${Jimp}`, `يحصل على ${Jimp}`),
        makeSimplePart('(b)', 'Determine final velocity vf of the 2 kg block in m/s.', 'حدد السرعة النهائية للكتلة.', Jimp / 2, 3, 'numeric', 'Divides impulse by m = 2 kg', 'يقسم الدفع على الكتلة', `Obtains ${Jimp / 2}`, `يحصل على ${Jimp / 2}`),
        makeSimplePart('(c)', 'Compute average force F_avg = J/Δt over the 2 s interval (in N).', 'احسب متوسط القوة خلال الثانيتين.', Jimp / 2, 2, 'numeric', 'Divides impulse by Δt = 2 s', 'يقسم الدفع على الزمن', `Obtains ${Jimp / 2}`, `يحصل على ${Jimp / 2}`),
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
    const chId = `apphyscm-u${u}`;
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
        const stem = makeDistinctConceptStem('AP Physics C: Mechanics', u, ci, v, tEn, tAr, spEn, spAr, angEn, angAr);
        cItems.push({
          subskill: `concept-${ci + 1}`,
          qEn: stem.qEn, qAr: stem.qAr, ansEn, ansAr, dist,
          solEn: `By College Board AP Physics C: Mechanics CED principles for ${tEn}: ${ansEn}.`,
          solAr: `وفق منهج فيزياء AP C الميكانيكا حول ${tAr}: ${ansAr}.`,
        });
      }
    }
    pool.push(...H.buildApUnitPool({ domainMap, chId, mcqQuota: 160, quantFamilies: qFams, conceptItems: cItems, frqSpecs: buildPhysCmFrqs(chId) }));
  }
  H.assertCleanApBank('apphyscm', pool, 160, 8);
}

main();
