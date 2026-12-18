'use strict';

/**
 * Zero-Redundancy Schema v2 Bank Generator for AP Physics C: Electricity & Magnetism (`apphyscem`).
 * 8 Calculus-Based College Board CED Chapters (Units 8–13 split cleanly) × (160 MCQ + 8 FRQ) = 1,344 items.
 */

const { H, buildQuantFamily, buildUnitFrqs, makeSimplePart, makeDistinctFrqStem, makeDistinctConceptStem } = require('./ap_sci_bank_core');
const { domainMap } = H.loadDomainMap('apphyscem');

const SYS = [
  ['charged arc Coulomb integration rig', 'قوس مشحون لتكامل كولوم'],
  ['concentric spherical Gauss chamber', 'غرفة غاوس الكروية متحدة المركز'],
  ['3D electrostatic potential mapper', 'راسم الجهد الكهربائي ثلاثي الأبعاد'],
  ['coaxial cylindrical dielectric cable', 'كابل محوري أسطواني بعازل'],
  ['transient RC differential circuit', 'دائرة RC تفاضلية عابرة'],
  ['coaxial Ampère current cylinder', 'أسطوانة أمبير المحورية للتيار'],
  ['toroidal solenoid RL bench', 'منصة ملف حلقي RL'],
  ['LC harmonic tank & Maxwell cavity', 'دائرة LC التوافقية وفجوة ماكسويل'],
  ['infinite charged conducting slab', 'صفيحة موصلة مشحونة ممتدة'],
  ['nonuniform radial charge sphere', 'كرة ذات كثافة شحنة شعاعية متغيرة'],
  ['Faraday coaxial mutual-inductance rig', 'جهاز الحث المتبادل المحوري'],
  ['discharging capacitor displacement gap', 'فجوة تيار الإزاحة لمكثف'],
];

const ANGLES = [
  ['surface-integral Gauss verification', 'تحقق التكامل السطحي لغاوس'],
  ['gradient-field E = -∇V analysis', 'تحليل تدرج المجال الكهربائي'],
  ['differential-equation transient audit', 'تدقيق المعادلة التفاضلية العابرة'],
  ['Ampère circulation loop check', 'فحص تكامل مسار أمبير المغلق'],
  ['Faraday & Lenz induction synthesis', 'توليف الحث لفاراداي ولنز'],
  ['boundary-condition continuity test', 'اختبار استمرارية الشروط الحدية'],
  ['energy-density field integration', 'تكامل كثافة طاقة المجال'],
  ['Maxwell symmetry & wave audit', 'تدقيق تماثل معادلات ماكسويل'],
  ['asymptotic radial-limit scaling', 'فحص الحدود الشعاعية التقاربية'],
  ['calculus circuit-state diagnosis', 'تشخيص حالة الدائرة التفاضلية'],
];

const Q = {
  'apphyscem-u1': [
    (i) => { const k = 4 + i * 2; const L = 2; const Qtot = 0.5 * k * L * L; return {
      ctxEn: `linear-density charged rod integral ∫λ(x)dx #${i + 1}`, ctxAr: `تكامل الشحنة الكلية لقضيب غير منتظم #${i + 1}`,
      bodyEn: `a thin insulating rod along \\(0 \\le x \\le 2\\,\\text{m}\\) carries linear charge density \\(\\lambda(x) = ${k}x\\,\\mu\\text{C/m}\\)`,
      bodyAr: `قضيب عازل طوله \\(2\\,\\text{m}\\) كثافة شحنته \\(\\lambda(x) = ${k}x\\,\\mu\\text{C/m}\\)`,
      askEn: 'the total rod charge \\(Q = \\int_0^2 \\lambda(x)\\,dx\\) in \\(\\mu\\text{C}\\)', askAr: 'الشحنة الكلية بالميكروكولوم',
      val: Qtot, dec: 0, sympy_cert: H.sympyRatCert(`sp.integrate(${k}*x, (x, 0, 2))`),
      solEn: `\\(Q = [${k}/2 \\cdot x^2]_0^2 = ${Qtot}\\,\\mu\\text{C}\\).`, solAr: `الشحنة الكلية \\(${Qtot}\\).`,
      figure: i < 5 ? { type: 'plot', title: 'Charge Density λ(x)', xLabel: 'x (m)', yLabel: 'λ (μC/m)', xl: [0, 2.5], yl: [0, Math.max(25, 2 * k + 4)], fns: [{ expr: `${k}*x`, label: 'λ(x)' }], pts: [{ x: 2, y: 2 * k, label: 'x=2' }] } : undefined,
    }; },
    (i) => { const q = 2 + i; const d = 2; const p = q * d; return {
      ctxEn: `electric dipole moment p = qd #${i + 1}`, ctxAr: `عزم ثنائي القطب الكهربائي #${i + 1}`,
      bodyEn: `opposite charges \\(\\pm ${q}\\,\\mu\\text{C}\\) are separated by \\(d = 2\\,\\text{mm}\\)`,
      bodyAr: `شحنتان متعاكستان \\(\\pm ${q}\\,\\mu\\text{C}\\) المسافة بينهما \\(2\\,\\text{mm}\\)`,
      askEn: 'the dipole moment magnitude \\(p = qd\\) in \\(\\text{nC}\\cdot\\text{m}\\)', askAr: 'عزم ثنائي القطب',
      val: p, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2 * ${q})`),
      solEn: `\\(p = (${q}\\times 10^{-6})(2\\times 10^{-3}) = ${p}\\,\\text{nC}\\cdot\\text{m}\\).`, solAr: `عزم ثنائي القطب \\(${p}\\).`,
    }; },
    (i) => { const p = 3 + i; const E = 10; const tau = p * E; return {
      ctxEn: `perpendicular dipole maximum torque #${i + 1}`, ctxAr: `أقصى عزم على ثنائي قطب كهربائي #${i + 1}`,
      bodyEn: `an electric dipole (\\(p = ${p}\\,\\text{nC}\\cdot\\text{m}\\)) sits perpendicular to uniform field \\(E = 10\\,\\text{kN/C}\\)`,
      bodyAr: `ثنائي قطب عزمه \\(${p}\\) عمودي على مجال منتظم \\(10\\,\\text{kN/C}\\)`,
      askEn: 'the torque magnitude \\(\\tau = pE\\) in \\(\\mu\\text{N}\\cdot\\text{m}\\)', askAr: 'مقدار العزم بالميكرونيوتن.متر',
      val: tau, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(10 * ${p})`),
      solEn: `\\(\\tau = (${p})(10) = ${tau}\\,\\mu\\text{N}\\cdot\\text{m}\\).`, solAr: `العزم يساوي \\(${tau}\\).`,
    }; },
    (i) => { const c = 3 + i * 3; const Qtot = (c * 8) / 3; return {
      ctxEn: `quadratic line-charge integration ∫cx²dx #${i + 1}`, ctxAr: `تكامل شحنة قضيب بكثافة تربيعية #${i + 1}`,
      bodyEn: `a filament along \\(0 \\le x \\le 2\\,\\text{m}\\) carries \\(\\lambda(x) = ${c}x^2\\,\\mu\\text{C/m}\\)`,
      bodyAr: `سلك طوله \\(2\\,\\text{m}\\) كثافة شحنته \\(${c}x^2\\,\\mu\\text{C/m}\\)`,
      askEn: `the integrated total charge \\(\\int_0^2 ${c}x^2\\,dx\\) in \\(\\mu\\text{C}\\)`, askAr: 'الشحنة الكلية بالتكامل',
      val: Qtot, dec: 0, sympy_cert: H.sympyRatCert(`sp.integrate(${c}*x**2, (x, 0, 2))`),
      solEn: `\\(Q = (${c}/3)(8) = ${Qtot}\\,\\mu\\text{C}\\).`, solAr: `الشحنة الكلية \\(${Qtot}\\).`,
    }; },
    (i) => { const Ex = 3 * (i + 1); const Ey = 4 * (i + 1); const Emag = 5 * (i + 1); return {
      ctxEn: `superposed orthogonal electric field magnitude #${i + 1}`, ctxAr: `محصلة مجالين كهربائيين متعامدين #${i + 1}`,
      bodyEn: `two perpendicular source rods create \\(E_x = ${Ex}\\,\\text{N/C}\\) and \\(E_y = ${Ey}\\,\\text{N/C}\\) at the origin`,
      bodyAr: `يولّد مصدران متعامدان مجالين \\(${Ex}\\) و\\(${Ey}\\) عند الأصل`,
      askEn: 'the resultant field magnitude \\(|\\vec{E}|\\) in N/C', askAr: 'مقدار المجال المحصل',
      val: Emag, dec: 0, sympy_cert: H.sympyRatCert(`sp.sqrt(${Ex}**2 + ${Ey}**2)`),
      solEn: `\\(|\\vec{E}| = \\sqrt{${Ex}^2 + ${Ey}^2} = ${Emag}\\,\\text{N/C}\\).`, solAr: `المجال المحصل \\(${Emag}\\).`,
    }; },
    (i) => { const lam = 4 + i * 2; const r = 2; const E = (18 * lam) / r; return {
      ctxEn: `infinite line-charge radial field 2kλ/r #${i + 1}`, ctxAr: `مجال خط شحنة لا نهائي #${i + 1}`,
      bodyEn: `an infinite wire with \\(\\lambda = ${lam}\\,\\mu\\text{C/m}\\) produces a field at \\(r = 2\\,\\text{m}\\) (\\(2k = 18\\times 10^9\\))`,
      bodyAr: `سلك لا نهائي كثافته \\(${lam}\\,\\mu\\text{C/m}\\) على بعد \\(2\\,\\text{m}\\)`,
      askEn: 'the radial electric field magnitude in kN/C', askAr: 'شدة المجال الكهربائي بوحدة kN/C',
      val: E, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(9 * ${lam})`),
      solEn: `\\(E = 2k\\lambda/r = 18(${lam})/2 = ${E}\\,\\text{kN/C}\\).`, solAr: `شدة المجال \\(${E}\\).`,
    }; },
    (i) => { const sig = 4 + i * 2; const R = 2; const Qring = 2 * sig * R; return {
      ctxEn: `charged circular disk surface integral (π-scaled) #${i + 1}`, ctxAr: `تكامل شحنة قرص دائري غير منتظم #${i + 1}`,
      bodyEn: `a circular disk of radius \\(R = 2\\,\\text{m}\\) has radial surface charge \\(\\sigma(r) = ${sig}r/(2\\pi)\\,\\mu\\text{C/m}^2\\)`,
      bodyAr: `قرص نصف قطره \\(2\\,\\text{m}\\) كثافته السطحية \\(\\sigma(r) = ${sig}r/(2\\pi)\\)`,
      askEn: 'the total disk charge \\(\\int_0^2 \\sigma(r)2\\pi r\\,dr\\) in \\(\\mu\\text{C}\\)', askAr: 'الشحنة الكلية للقرص بالميكروكولوم',
      val: (sig * 8) / 3 === Math.floor((sig * 8) / 3) ? (sig * 8) / 3 : 0, dec: 0,
      ...(function () { const s = 3 + i * 3; const qd = (s * 8) / 3; return {
        bodyEn: `a circular disk of radius \\(R = 2\\,\\text{m}\\) has radial surface charge \\(\\sigma(r) = ${s}r/(2\\pi)\\,\\mu\\text{C/m}^2\\)`,
        bodyAr: `قرص نصف قطره \\(2\\,\\text{m}\\) كثافته السطحية \\(\\sigma(r) = ${s}r/(2\\pi)\\)`,
        val: qd, dec: 0, sympy_cert: H.sympyRatCert(`sp.integrate(${s}*x**2, (x, 0, 2))`),
        solEn: `\\(Q = \\int_0^2 ${s}r^2\\,dr = ${qd}\\,\\mu\\text{C}\\).`, solAr: `الشحنة الكلية \\(${qd}\\).`,
      }; })(),
    }; },
    (i) => { const p = 4 + i * 2; const E = 5; const dU = 2 * p * E; return {
      ctxEn: `dipole flip potential-energy work 2pE #${i + 1}`, ctxAr: `الشغل اللازم لعكس اتجاه ثنائي قطب #${i + 1}`,
      bodyEn: `a dipole (\\(p = ${p}\\,\\text{nC}\\cdot\\text{m}\\)) aligned parallel to \\(E = 5\\,\\text{kN/C}\\) is rotated by \\(180^\\circ\\) to antiparallel`,
      bodyAr: `يُدار ثنائي قطب عزمه \\(${p}\\) بزاوية 180 درجة داخل مجال \\(5\\,\\text{kN/C}\\)`,
      askEn: 'the work required \\(\\Delta U = 2pE\\) in \\(\\mu\\text{J}\\)', askAr: 'الشغل اللازم بالميكروجول',
      val: dU, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(10 * ${p})`),
      solEn: `\\(\\Delta U = pE - (-pE) = 2(${p})(5) = ${dU}\\,\\mu\\text{J}\\).`, solAr: `الشغل اللازم \\(${dU}\\).`,
    }; },
  ],
  'apphyscem-u2': [
    (i) => { const q1 = 5 + i * 2; const q2 = -(2 + (i % 4)); const qNet = q1 + q2; return {
      ctxEn: `Gauss law enclosed net charge flux #${i + 1}`, ctxAr: `قانون غاوس والتدفق الصافي للشحنة المحصورة #${i + 1}`,
      bodyEn: `a closed Gaussian surface encloses \\(+${q1}\\,\\mu\\text{C}\\) and \\(${q2}\\,\\mu\\text{C}\\) (plus \\(+50\\,\\mu\\text{C}\\) outside)`,
      bodyAr: `يحصر سطح غاوس مغلق شحنتين \\(+${q1}\\) و\\(${q2}\\,\\mu\\text{C}\\) وخارجه شحنة \\(+50\\,\\mu\\text{C}\\)`,
      askEn: 'the net enclosed charge \\(Q_{\\text{enc}}\\) (in \\(\\mu\\text{C}\\)) setting \\(\\Phi_E = Q_{\\text{enc}}/\\varepsilon_0\\)', askAr: 'صافي الشحنة المحصورة بالميكروكولوم',
      val: qNet, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${q1} + ${q2})`),
      solEn: `Exterior charges contribute zero net flux; \\(Q_{\\text{enc}} = ${q1} + (${q2}) = ${qNet}\\,\\mu\\text{C}\\).`, solAr: `الشحنة المحصورة \\(${qNet}\\).`,
    }; },
    (i) => { const Q = 16 + i * 8; const Efac = Q / 8; return {
      ctxEn: `uniform insulating sphere interior enclosed charge #${i + 1}`, ctxAr: `الشحنة المحصورة داخل كرة عازلة متجانسة #${i + 1}`,
      bodyEn: `a uniform insulating sphere of radius \\(R\\) holds total charge \\(Q = ${Q}\\,\\mu\\text{C}\\)`,
      bodyAr: `كرة عازلة متجانسة شحنتها الكلية \\(${Q}\\,\\mu\\text{C}\\)`,
      askEn: 'the charge enclosed inside radius \\(r = R/2\\) in \\(\\mu\\text{C}\\)', askAr: 'الشحنة المحصورة داخل نصف القطر R/2',
      val: Efac, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${Q}, 8)`),
      solEn: `Volume scales as \\((1/2)^3 = 1/8\\), enclosing \\(${Q}/8 = ${Efac}\\,\\mu\\text{C}\\).`, solAr: `الشحنة المحصورة \\(${Efac}\\).`,
    }; },
    (i) => { const qIn = 6 + i * 2; const qShell = 4 + (i % 5); const qOut = qIn + qShell; return {
      ctxEn: `conducting spherical shell outer-surface induced charge #${i + 1}`, ctxAr: `الشحنة المستحثة على السطح الخارجي لغلاف موصل #${i + 1}`,
      bodyEn: `a point charge \\(+${qIn}\\,\\mu\\text{C}\\) sits inside the cavity of a conducting shell carrying net charge \\(+${qShell}\\,\\mu\\text{C}\\)`,
      bodyAr: `شحنة نقطية \\(+${qIn}\\,\\mu\\text{C}\\) داخل تجويف غلاف موصل شحنته الصافية \\(+${qShell}\\,\\mu\\text{C}\\)`,
      askEn: 'the charge residing on the OUTER surface of the conducting shell (in \\(\\mu\\text{C}\\))', askAr: 'الشحنة على السطح الخارجي للغلاف',
      val: qOut, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${qIn} + ${qShell})`),
      solEn: `Inner surface holds \\(-${qIn}\\), forcing outer surface to hold \\(${qShell} - (-${qIn}) = ${qOut}\\,\\mu\\text{C}\\).`, solAr: `شحنة السطح الخارجي \\(${qOut}\\).`,
      figure: i < 5 ? { type: 'table', headers: ['Region', 'Charge (uC)'], rows: [['Cavity Point', `+${qIn}`], ['Inner Wall', `-${qIn}`], ['Outer Wall', '?']] } : undefined,
    }; },
    (i) => { const E = 12 + i * 4; const A = 3; const phi = E * A; return {
      ctxEn: `planar uniform electric flux ∫E·dA #${i + 1}`, ctxAr: `التدفق الكهربائي عبر سطح مستوٍ #${i + 1}`,
      bodyEn: `a uniform field \\(E = ${E}\\,\\text{N/C}\\) passes normally through a flat square of area \\(A = 3\\,\\text{m}^2\\)`,
      bodyAr: `يمر مجال منتظم \\(${E}\\,\\text{N/C}\\) عمودياً عبر مربع مساحته \\(3\\,\\text{m}^2\\)`,
      askEn: 'the electric flux \\(\\Phi_E = EA\\) in \\(\\text{N}\\cdot\\text{m}^2/\\text{C}\\)', askAr: 'التدفق الكهربائي',
      val: phi, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(3 * ${E})`),
      solEn: `\\(\\Phi_E = (${E})(3) = ${phi}\\).`, solAr: `التدفق الكهربائي \\(${phi}\\).`,
    }; },
    (i) => { const c = 1 + i; const R = 2; const Q = c * 16; return {
      ctxEn: `nonuniform spherical charge ρ(r) = cr/(4π) integration #${i + 1}`, ctxAr: `تكامل الشحنة الكروية غير المنتظمة #${i + 1}`,
      bodyEn: `an insulating sphere of radius \\(R = 2\\,\\text{m}\\) has volume charge density \\(\\rho(r) = ${c}r/\\pi\\,\\mu\\text{C/m}^3\\)`,
      bodyAr: `كرة عازلة نصف قطرها \\(2\\,\\text{m}\\) كثافتها الحجمية \\(\\rho(r) = ${c}r/\\pi\\)`,
      askEn: 'the total enclosed charge \\(\\int_0^2 \\rho(r)4\\pi r^2\\,dr\\) in \\(\\mu\\text{C}\\)', askAr: 'الشحنة الكلية للكرة بالتكامل',
      val: Q, dec: 0, sympy_cert: H.sympyRatCert(`sp.integrate(4*${c}*x**3, (x, 0, 2))`),
      solEn: `\\(Q = \\int_0^2 4(${c})r^3\\,dr = ${c}(2^4) = ${Q}\\,\\mu\\text{C}\\).`, solAr: `الشحنة الكلية \\(${Q}\\).`,
    }; },
    (i) => { const q = 6 * (i + 1); const face = q / 6; return {
      ctxEn: `centered cube single-face Gaussian flux #${i + 1}`, ctxAr: `التدفق عبر وجه واحد لمكعب متماثل #${i + 1}`,
      bodyEn: `a charge \\(q = ${q}\\,\\mu\\text{C}\\) rests at the exact geometric center of a closed cube`,
      bodyAr: `شحنة \\(${q}\\,\\mu\\text{C}\\) في المركز الهندسي لمكعب مغلق`,
      askEn: 'the numerator \\(q/6\\) (in \\(\\mu\\text{C}\\)) for single-face flux \\(\\Phi_{\\text{face}} = (q/6)/\\varepsilon_0\\)', askAr: 'نصيب الوجه الواحد من الشحنة',
      val: face, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${q}, 6)`),
      solEn: `By 6-fold cube symmetry, each face intercepts \\(${q}/6 = ${face}\\,\\mu\\text{C}/\\varepsilon_0\\).`, solAr: `نصيب الوجه الواحد \\(${face}\\).`,
    }; },
    (i) => { const s1 = 10 + i * 2; const s2 = 4 + (i % 4); const dS = s1 + s2; return {
      ctxEn: `oppositely charged infinite sheets field superposition #${i + 1}`, ctxAr: `تراكب مجال صفيحتين لا نهائيتين متعاكستي الشحنة #${i + 1}`,
      bodyEn: `two large parallel sheets carry \\(+${s1}\\,\\mu\\text{C/m}^2\\) and \\(-${s2}\\,\\mu\\text{C/m}^2\\)`,
      bodyAr: `صفيحتان متوازيتان كثافتهما \\(+${s1}\\) و\\(-${s2}\\,\\mu\\text{C/m}^2\\)`,
      askEn: 'the combined numerator \\(\\sigma_1 + \\sigma_2\\) in \\(E_{\\text{between}} = (\\sigma_1 + \\sigma_2)/(2\\varepsilon_0)\\)', askAr: 'مجموع الكثافتين بين الصفيحتين',
      val: dS, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${s1} + ${s2})`),
      solEn: `Fields between opposite sheets point identically, summing to \\((${s1}+${s2})/(2\\varepsilon_0) = ${dS}/(2\\varepsilon_0)\\).`, solAr: `المجموع يساوي \\(${dS}\\).`,
    }; },
    (i) => { const qIn = 5 + i * 3; return {
      ctxEn: `conducting shell inner-wall induced charge #${i + 1}`, ctxAr: `الشحنة المستحثة على الجدار الداخلي لغلاف موصل #${i + 1}`,
      bodyEn: `a charge \\(+${qIn}\\,\\mu\\text{C}\\) is suspended inside a neutral hollow conducting shell`,
      bodyAr: `تُعلق شحنة \\(+${qIn}\\,\\mu\\text{C}\\) داخل تجويف غلاف موصل متعادل`,
      askEn: 'the signed induced charge on the inner cavity surface (in \\(\\mu\\text{C}\\))', askAr: 'الشحنة المستحثة على السطح الداخلي بالإشارة',
      val: -qIn, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(-${qIn})`),
      solEn: `Zero interior E inside metal forces \\(Q_{\\text{inner}} = -${qIn}\\,\\mu\\text{C}\\).`, solAr: `شحنة السطح الداخلي \\(-${qIn}\\).`,
    }; },
  ],
  'apphyscem-u3': [
    (i) => { const a = 2 + i; const x = 3; const Ex = -2 * a * x; return {
      ctxEn: `electric field gradient Ex = -∂V/∂x #${i + 1}`, ctxAr: `المجال الكهربائي من سالب مشتقة الجهد #${i + 1}`,
      bodyEn: `electric potential varies in 1D as \\(V(x) = ${a}x^2\\,\\text{V}\\)`,
      bodyAr: `يتغير الجهد الكهربائي وفق \\(V(x) = ${a}x^2\\,\\text{V}\\)`,
      askEn: 'the signed field component \\(E_x = -dV/dx\\) at \\(x = 3\\,\\text{m}\\) (in V/m)', askAr: 'مركبة المجال الكهربائي بالإشارة عند 3 متر',
      val: Ex, dec: 0, sympy_cert: H.sympyRatCert(`(-sp.diff(${a}*x**2, x)).subs(x, 3)`),
      solEn: `\\(E_x = -${2 * a}x \\Rightarrow E_x(3) = ${Ex}\\,\\text{V/m}\\).`, solAr: `المجال الكهربائي \\(${Ex}\\).`,
    }; },
    (i) => { const c = 3 + i * 3; const dV = -(c * 8) / 3; return {
      ctxEn: `potential difference integral ΔV = -∫E dx #${i + 1}`, ctxAr: `فرق الجهد من تكامل المجال الكهربائي #${i + 1}`,
      bodyEn: `an x-directed field obeys \\(E_x(x) = ${c}x^2\\,\\text{V/m}\\)`,
      bodyAr: `يتبع مجال كهربائي العلاقة \\(E_x(x) = ${c}x^2\\)`,
      askEn: 'the signed potential difference \\(V(2) - V(0) = -\\int_0^2 E_x\\,dx\\) in volts', askAr: 'فرق الجهد بالإشارة بالفولت',
      val: dV, dec: 0, sympy_cert: H.sympyRatCert(`-sp.integrate(${c}*x**2, (x, 0, 2))`),
      solEn: `\\(\\Delta V = -(${c}/3)(8) = ${dV}\\,\\text{V}\\).`, solAr: `فرق الجهد \\(${dV}\\,\\text{V}\\).`,
    }; },
    (i) => { const a = 2 + i; const b = 3; const Ex = -a; const Ey = -b; const Emag = Number(Math.hypot(a, b).toFixed(2)); const ax = 3 * (i + 1); const ay = 4 * (i + 1); const Em = 5 * (i + 1); return {
      ctxEn: `2D multivariable gradient magnitude |-∇V| #${i + 1}`, ctxAr: `مقدار تدرج الجهد في بعدين #${i + 1}`,
      bodyEn: `a planar electrostatic potential is \\(V(x,y) = ${ax}x + ${ay}y\\,\\text{V}\\)`,
      bodyAr: `يُعطى الجهد في المستوى بـ \\(V(x,y) = ${ax}x + ${ay}y\\)`,
      askEn: 'the electric field magnitude \\(|\\vec{E}| = \\sqrt{(\\partial V/\\partial x)^2 + (\\partial V/\\partial y)^2}\\) in V/m', askAr: 'مقدار المجال الكهربائي',
      val: Em, dec: 0, sympy_cert: H.sympyRatCert(`sp.sqrt(${ax}**2 + ${ay}**2)`),
      solEn: `\\(|\\vec{E}| = \\sqrt{${ax}^2 + ${ay}^2} = ${Em}\\,\\text{V/m}\\).`, solAr: `مقدار المجال \\(${Em}\\).`,
    }; },
    (i) => { const Q = 4 + i * 2; const R = 2; const Vsurf = (9 * Q) / R; return {
      ctxEn: `charged conducting sphere interior potential #${i + 1}`, ctxAr: `الجهد الثابت داخل كرة موصلة مشحونة #${i + 1}`,
      bodyEn: `a conducting sphere of radius \\(R = 2\\,\\text{m}\\) carries \\(Q = ${Q}\\,\\mu\\text{C}\\) (\\(k = 9\\times 10^9\\))`,
      bodyAr: `كرة موصلة نصف قطرها \\(2\\,\\text{m}\\) تحمل شحنة \\(${Q}\\,\\mu\\text{C}\\)`,
      askEn: 'the electric potential at the center \\(r = 0\\) (equals \\(kQ/R\\)) in kV', askAr: 'الجهد الكهربائي عند مركز الكرة بالكيلوفولت',
      val: Vsurf, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(9 * ${Q}, 2)`),
      solEn: `Inside a conductor \\(E=0\\), so \\(V(0) = V(R) = 9(${Q})/2 = ${Vsurf}\\,\\text{kV}\\).`, solAr: `الجهد عند المركز \\(${Vsurf}\\).`,
    }; },
    (i) => { const Q = 4 + i * 2; const r = 2; const Vring = (9 * Q) / Math.sqrt(r * r + 0); const a = 3; const z = 4; const Vax = Number(((9 * Q) / 5).toFixed(1)); return {
      ctxEn: `charged ring on-axis potential kQ/√(R²+z²) #${i + 1}`, ctxAr: `الجهد على محور حلقة مشحونة #${i + 1}`,
      bodyEn: `a ring of radius \\(R = 3\\,\\text{m}\\) and charge \\(Q = ${Q}\\,\\mu\\text{C}\\) is measured at axial distance \\(z = 4\\,\\text{m}\\)`,
      bodyAr: `حلقة مشحونة نصف قطرها \\(3\\,\\text{m}\\) وشحنتها \\(${Q}\\,\\mu\\text{C}\\) على بعد محوري \\(4\\,\\text{m}\\)`,
      askEn: 'the on-axis potential \\(kQ/\\sqrt{R^2 + z^2}\\) in kV', askAr: 'الجهد المحوري بالكيلوفولت',
      val: Vax, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(9 * ${Q}, 5)`),
      solEn: `\\(\\sqrt{3^2+4^2}=5\\), giving \\(V = 9(${Q})/5 = ${Vax}\\,\\text{kV}\\).`, solAr: `الجهد المحوري \\(${Vax}\\).`,
    }; },
    (i) => { const q1 = 2 + (i % 4); const q2 = 4 + i; const r = 3; const U = (9 * q1 * q2) / r; return {
      ctxEn: `two-charge electrostatic assembly energy #${i + 1}`, ctxAr: `طاقة الوضع لتجميع شحنتين نقطيتين #${i + 1}`,
      bodyEn: `point charges \\(${q1}\\,\\mu\\text{C}\\) and \\(${q2}\\,\\mu\\text{C}\\) are brought from infinity to separation \\(r = 3\\,\\text{m}\\)`,
      bodyAr: `تُقرّب شحنتان \\(${q1}\\) و\\(${q2}\\,\\mu\\text{C}\\) من اللانهاية إلى مسافة \\(3\\,\\text{m}\\)`,
      askEn: 'the system potential energy \\(k q_1 q_2 / r\\) in millijoules (mJ)', askAr: 'طاقة الوضع الكهربائية بالمليجول',
      val: U, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(3 * ${q1} * ${q2})`),
      solEn: `\\(U = 9(${q1})(${q2})/3 = ${U}\\,\\text{mJ}\\).`, solAr: `طاقة الوضع \\(${U}\\).`,
    }; },
    (i) => { const R1 = 1; const R2 = 3; const Q = 12 + i * 4; const q2 = (Q * R2) / (R1 + R2); return {
      ctxEn: `connected conducting spheres equilibrium charge sharing #${i + 1}`, ctxAr: `توزيع الشحنة بين كرتين موصلتين متصلتين بسلك #${i + 1}`,
      bodyEn: `total charge \\(Q = ${Q}\\,\\mu\\text{C}\\) equilibrates across two distant conducting spheres of radii \\(R_1 = 1\\,\\text{cm}\\) and \\(R_2 = 3\\,\\text{cm}\\) joined by a thin wire`,
      bodyAr: `تتوزع شحنة \\(${Q}\\,\\mu\\text{C}\\) على كرتين موصلتين بنصفي قطر 1 سم و3 سم متصلتين بسلك`,
      askEn: 'the equilibrium charge on the larger sphere (\\(R_2 = 3\\,\\text{cm}\\)) in \\(\\mu\\text{C}\\)', askAr: 'الشحنة المستقرة على الكرة الكبرى',
      val: q2, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(3 * ${Q}, 4)`),
      solEn: `Equal potentials require \\(q_1/R_1 = q_2/R_2\\), so \\(q_2 = \\tfrac{3}{4}(${Q}) = ${q2}\\,\\mu\\text{C}\\).`, solAr: `شحنة الكرة الكبرى \\(${q2}\\).`,
    }; },
    (i) => { const a = 2 + i; const x = 2; const V = a * x ** 3; const Ex = -3 * a * x * x; return {
      ctxEn: `cubic potential derivative field #${i + 1}`, ctxAr: `اشتقاق المجال من جهد تكعيبي #${i + 1}`,
      bodyEn: `electrostatic potential follows \\(V(x) = ${a}x^3\\,\\text{V}\\)`,
      bodyAr: `يتبع الجهد الكهربائي الدالة \\(V(x) = ${a}x^3\\)`,
      askEn: 'the signed electric field \\(E_x = -dV/dx\\) at \\(x = 2\\,\\text{m}\\) (in V/m)', askAr: 'شدة المجال الكهربائي بالإشارة عند 2 متر',
      val: Ex, dec: 0, sympy_cert: H.sympyRatCert(`(-sp.diff(${a}*x**3, x)).subs(x, 2)`),
      solEn: `\\(E_x(2) = -3(${a})(4) = ${Ex}\\,\\text{V/m}\\).`, solAr: `المجال الكهربائي \\(${Ex}\\).`,
      figure: i < 5 ? { type: 'plot', title: 'Potential V(x)', xLabel: 'x (m)', yLabel: 'V (V)', xl: [-1, 2.5], yl: [-10, Math.max(60, 8 * a + 5)], fns: [{ expr: `${a}*x^3`, label: 'V(x)' }], pts: [{ x: 2, y: 8 * a, label: 'x=2' }] } : undefined,
    }; },
  ],
  'apphyscem-u4': [
    (i) => { const C0 = 4 + i * 2; const k1 = 2; const k2 = 4; const Ceq = 0.5 * C0 * (k1 + k2); return {
      ctxEn: `half-width parallel-split dielectric capacitor #${i + 1}`, ctxAr: `مكثف مقسم نصفين متوازيين بعازلين #${i + 1}`,
      bodyEn: `an air capacitor (\\(C_0 = ${C0}\\,\\mu\\text{F}\\)) has its plate area split equally side-by-side with dielectrics \\(\\kappa_1 = 2\\) and \\(\\kappa_2 = 4\\)`,
      bodyAr: `مكثف سعته \\(${C0}\\,\\mu\\text{F}\\) يُقسم نصفا مساحته بجانبين عازلين ثابتهما 2 و4`,
      askEn: 'the combined parallel capacitance in \\(\\mu\\text{F}\\)', askAr: 'السعة المكافئة بالميكروفاراد',
      val: Ceq, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(3 * ${C0})`),
      solEn: `Side-by-side halves act in parallel: \\(C = \\tfrac{1}{2}C_0(2 + 4) = 3(${C0}) = ${Ceq}\\,\\mu\\text{F}\\).`, solAr: `السعة المكافئة \\(${Ceq}\\).`,
      figure: i < 5 ? { type: 'table', headers: ['Half-Area', 'Dielectric κ', 'Base C0 (μF)'], rows: [['Left 50%', '2', `${C0}`], ['Right 50%', '4', `${C0}`]] } : undefined,
    }; },
    (i) => { const C0 = 3 + i * 3; const k1 = 2; const k2 = 6; const Cser = (2 * C0 * k1 * k2) / (k1 + k2); return {
      ctxEn: `stacked series-split dielectric capacitor #${i + 1}`, ctxAr: `مكثف بطبقتي عازل متراصتين على التوالي #${i + 1}`,
      bodyEn: `an air capacitor (\\(C_0 = ${C0}\\,\\mu\\text{F}\\)) has its plate gap filled with two equal-thickness stacked slabs (\\(\\kappa_1 = 2\\), \\(\\kappa_2 = 6\\))`,
      bodyAr: `مكثف سعته \\(${C0}\\,\\mu\\text{F}\\) مملوء بطبقتين متساويتين من عازلين ثابتهما 2 و6`,
      askEn: 'the series equivalent capacitance in \\(\\mu\\text{F}\\)', askAr: 'السعة المكافئة على التوالي',
      val: Cser, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(3 * ${C0})`),
      solEn: `Stacked halves give \\(C_1 = 4C_0\\) and \\(C_2 = 12C_0\\) in series: \\(C_{\\text{eq}} = 3C_0 = ${Cser}\\,\\mu\\text{F}\\).`, solAr: `السعة المكافئة \\(${Cser}\\).`,
    }; },
    (i) => { const C1 = 4; const C2 = 6; const V0 = 10 + i * 5; const Vf = Number(((C1 * V0) / (C1 + C2)).toFixed(1)); return {
      ctxEn: `charge-sharing equilibrium between two capacitors #${i + 1}`, ctxAr: `تقاسم الشحنة بين مكثفين عند توصيلهما #${i + 1}`,
      bodyEn: `a \\(4\\,\\mu\\text{F}\\) capacitor charged to \\(${V0}\\,\\text{V}\\) is wired in parallel to an uncharged \\(6\\,\\mu\\text{F}\\) capacitor`,
      bodyAr: `يُوصل مكثف \\(4\\,\\mu\\text{F}\\) مشحون بجهد \\(${V0}\\,\\text{V}\\) على التوازي بمكثف فارغ \\(6\\,\\mu\\text{F}\\)`,
      askEn: 'the common equilibrium voltage \\(V_f\\) in volts', askAr: 'الجهد المشترك عند الاتزان بالفولت',
      val: Vf, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(4 * ${V0}, 10)`),
      solEn: `\\(V_f = Q_{\\text{tot}}/(C_1+C_2) = 4(${V0})/10 = ${Vf}\\,\\text{V}\\).`, solAr: `الجهد المشترك \\(${Vf}\\,\\text{V}\\).`,
    }; },
    (i) => { const U0 = 20 + i * 10; const kappa = 4; const Unew = U0 / kappa; return {
      ctxEn: `isolated capacitor energy drop upon dielectric insertion #${i + 1}`, ctxAr: `انخفاض طاقة مكثف معزول عند إدخال عازل #${i + 1}`,
      bodyEn: `an isolated capacitor storing \\(U_0 = ${U0}\\,\\text{mJ}\\) is filled with dielectric \\(\\kappa = 4\\)`,
      bodyAr: `مكثف معزول يختزن \\(${U0}\\,\\text{mJ}\\) يُملأ بعازل ثابته \\(\\kappa = 4\\)`,
      askEn: 'the final stored energy \\(U_0/\\kappa\\) in mJ', askAr: 'الطاقة المخزنة النهائية بالمليجول',
      val: Unew, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${U0}, 4)`),
      solEn: `At constant \\(Q\\), \\(U = Q^2/(2\\kappa C_0) = ${U0}/4 = ${Unew}\\,\\text{mJ}\\).`, solAr: `الطاقة النهائية \\(${Unew}\\).`,
    }; },
    (i) => { const E0 = 400 + i * 100; const k = 4; const Ein = E0 / k; return {
      ctxEn: `dielectric internal electric field screening #${i + 1}`, ctxAr: `ضعف المجال الكهربائي داخل مادة عازلة #${i + 1}`,
      bodyEn: `an external plate field \\(E_0 = ${E0}\\,\\text{V/m}\\) polarizes an inserted dielectric slab of \\(\\kappa = 4\\)`,
      bodyAr: `مجال كهربائي \\(${E0}\\,\\text{V/m}\\) يُستقطب داخله عازل ثابته 4`,
      askEn: 'the net electric field \\(E = E_0/\\kappa\\) inside the dielectric (in V/m)', askAr: 'صافي المجال داخل العازل',
      val: Ein, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${E0}, 4)`),
      solEn: `\\(E = ${E0}/4 = ${Ein}\\,\\text{V/m}\\).`, solAr: `المجال داخل العازل \\(${Ein}\\).`,
    }; },
    (i) => { const C = 4 + i * 2; const V = 10; const U = 0.5 * C * V * V; const U2 = 2 * U; return {
      ctxEn: `battery-connected dielectric energy increase #${i + 1}`, ctxAr: `زيادة طاقة مكثف متصل ببطارية عند إدخال عازل #${i + 1}`,
      bodyEn: `a \\(${C}\\,\\mu\\text{F}\\) capacitor stays connected to a \\(10\\,\\text{V}\\) battery while a dielectric \\(\\kappa = 2\\) fills the gap`,
      bodyAr: `مكثف \\(${C}\\,\\mu\\text{F}\\) متصل ببطارية \\(10\\,\\text{V}\\) يُملأ بعازل \\(\\kappa = 2\\)`,
      askEn: 'the final electrostatic energy \\(\\tfrac{1}{2}(\\kappa C)V^2\\) in \\(\\mu\\text{J}\\)', askAr: 'الطاقة الكهربائية النهائية بالميكروجول',
      val: U2, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${C} * 100)`),
      solEn: `\\(U_f = \\tfrac{1}{2}(2\\cdot ${C})(100) = ${U2}\\,\\mu\\text{J}\\).`, solAr: `الطاقة النهائية \\(${U2}\\).`,
    }; },
    (i) => { const a = 2; const b = 4; const k = 9; const Csph = Number(((a * b) / (b - a)).toFixed(1)); const fac = 2 + i; const rIn = fac; const rOut = 2 * fac; const ratio = (rIn * rOut) / (rOut - rIn); return {
      ctxEn: `concentric spherical capacitor geometric factor #${i + 1}`, ctxAr: `العامل الهندسي لمكثف كروي متحد المركز #${i + 1}`,
      bodyEn: `a concentric spherical capacitor has inner radius \\(a = ${rIn}\\,\\text{cm}\\) and outer radius \\(b = ${rOut}\\,\\text{cm}\\)`,
      bodyAr: `مكثف كروي متحد المركز بنصفي قطر \\(${rIn}\\) و\\(${rOut}\\) سم`,
      askEn: 'the geometric factor \\(ab/(b-a)\\) (in cm) entering \\(C = 4\\pi\\varepsilon_0 ab/(b-a)\\)', askAr: 'العامل الهندسي ab/(b-a) بالسنتيمتر',
      val: ratio, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${rIn} * ${rOut}, ${rOut} - ${rIn})`),
      solEn: `\\(ab/(b-a) = (${rIn})(${rOut})/${rIn} = ${ratio}\\,\\text{cm}\\).`, solAr: `العامل الهندسي \\(${ratio}\\).`,
    }; },
    (i) => { const E = 2 + i; const uFac = 0.5 * E * E; return {
      ctxEn: `electrostatic field energy density uE = ½ε₀E² #${i + 1}`, ctxAr: `كثافة طاقة المجال الكهربائي #${i + 1}`,
      bodyEn: `in vacuum units where \\(\\varepsilon_0 = 2\\), a uniform electric field has strength \\(E = ${E}\\)`,
      bodyAr: `في وحدات مخبرية حيث \\(\\varepsilon_0 = 2\\) وشدة المجال \\(E = ${E}\\)`,
      askEn: 'the energy density \\(u_E = \\tfrac{1}{2}\\varepsilon_0 E^2\\)', askAr: 'كثافة طاقة المجال الكهربائي',
      val: E * E, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${E}**2)`),
      solEn: `\\(u_E = \\tfrac{1}{2}(2)(${E}^2) = ${E * E}\\).`, solAr: `كثافة الطاقة \\(${E * E}\\).`,
    }; },
  ],
  'apphyscem-u5': [
    (i) => { const c = 4 + i * 2; const t = 2; const I = 2 * c * t; return {
      ctxEn: `instantaneous current from dq/dt #${i + 1}`, ctxAr: `التيار اللحظي من مشتقة الشحنة #${i + 1}`,
      bodyEn: `cumulative charge passing a junction obeys \\(q(t) = ${c}t^2 + 3\\,\\text{C}\\)`,
      bodyAr: `تتبع الشحنة المارة بوصلة العلاقة \\(q(t) = ${c}t^2 + 3\\)`,
      askEn: 'the instantaneous current \\(I = dq/dt\\) at \\(t = 2\\,\\text{s}\\) in amperes', askAr: 'التيار اللحظي عند ثانيتين بالأمبير',
      val: I, dec: 0, sympy_cert: H.sympyRatCert(`sp.diff(${c}*t**2 + 3, t).subs(t, 2)`),
      solEn: `\\(I(2) = 2(${c})(2) = ${I}\\,\\text{A}\\).`, solAr: `التيار اللحظي \\(${I}\\,\\text{A}\\).`,
    }; },
    (i) => { const k = 3 + i * 3; const R = 2; const I = (k * 8) / 3; return {
      ctxEn: `nonuniform current density surface integral ∫J·dA #${i + 1}`, ctxAr: `تكامل كثافة التيار غير المنتظمة عبر سلك #${i + 1}`,
      bodyEn: `a cylindrical wire of radius \\(R = 2\\,\\text{m}\\) carries radial current density \\(J(r) = ${k}r/(2\\pi)\\,\\text{A/m}^2\\)`,
      bodyAr: `سلك أسطواني نصف قطره \\(2\\,\\text{m}\\) كثافة تياره \\(J(r) = ${k}r/(2\\pi)\\)`,
      askEn: 'the total wire current \\(\\int_0^2 J(r)2\\pi r\\,dr\\) in amperes', askAr: 'التيار الكلي في السلك بالأمبير',
      val: I, dec: 0, sympy_cert: H.sympyRatCert(`sp.integrate(${k}*x**2, (x, 0, 2))`),
      solEn: `\\(I = \\int_0^2 ${k}r^2\\,dr = ${I}\\,\\text{A}\\).`, solAr: `التيار الكلي \\(${I}\\,\\text{A}\\).`,
    }; },
    (i) => { const emf = 20 + i * 10; const R = 5; const I0 = emf / R; return {
      ctxEn: `RC charging initial surge current at t = 0+ #${i + 1}`, ctxAr: `تيار البدء اللحظي لشحن مكثف RC #${i + 1}`,
      bodyEn: `an ideal \\(${emf}\\,\\text{V}\\) battery connects at \\(t = 0\\) through \\(R = 5\\,\\Omega\\) to an uncharged capacitor`,
      bodyAr: `تُغلق بطارية \\(${emf}\\,\\text{V}\\) عبر مقاومة \\(5\\,\\Omega\\) مع مكثف فارغ عند t = 0`,
      askEn: 'the initial charging current \\(I(0^+) = \\mathcal{E}/R\\) in amperes', askAr: 'تيار الشحن الابتدائي بالأمبير',
      val: I0, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${emf}, 5)`),
      solEn: `At \\(t=0^+\\), \\(V_C = 0\\) so \\(I_0 = ${emf}/5 = ${I0}\\,\\text{A}\\).`, solAr: `تيار البدء \\(${I0}\\,\\text{A}\\).`,
    }; },
    (i) => { const R = 250 + i * 50; const C = 2; const tau = (R * C) / 1000; return {
      ctxEn: `RC transient decay time constant #${i + 1}`, ctxAr: `الثابت الزمني لاضمحلال دائرة RC #${i + 1}`,
      bodyEn: `a \\(2\\,\\text{mF}\\) capacitor discharges through \\(R = ${R}\\,\\Omega\\)`,
      bodyAr: `يتفرغ مكثف \\(2\\,\\text{mF}\\) عبر مقاومة \\(${R}\\,\\Omega\\)`,
      askEn: 'the exponential decay time constant \\(\\tau = RC\\) in seconds', askAr: 'الثابت الزمني للتفريغ بالثانية',
      val: tau, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${R} * 2, 1000)`),
      solEn: `\\(\\tau = (${R})(0.002) = ${tau}\\,\\text{s}\\).`, solAr: `الثابت الزمني \\(${tau}\\,\\text{s}\\).`,
    }; },
    (i) => { const emf = 24 + i * 6; const R1 = 6; const R2 = 12; const Vc = (emf * R2) / (R1 + R2); return {
      ctxEn: `steady-state RC voltage divider capacitor voltage #${i + 1}`, ctxAr: `جهد المكثف في حالة الاستقرار لمجزئ جهد #${i + 1}`,
      bodyEn: `a \\(${emf}\\,\\text{V}\\) source drives \\(R_1 = 6\\,\\Omega\\) in series with \\(R_2 = 12\\,\\Omega\\), with capacitor \\(C\\) wired in parallel across \\(R_2\\)`,
      bodyAr: `مصدر \\(${emf}\\,\\text{V}\\) يغذي 6 أوم و12 أوم على التوالي والمكثف موازٍ لمقاومة 12 أوم`,
      askEn: 'the steady-state voltage across the capacitor in volts', askAr: 'جهد المكثف عند الاستقرار بالفولت',
      val: Vc, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${emf} * 12, 18)`),
      solEn: `In steady state \\(I_C = 0\\), so \\(V_C = V_{R_2} = \\tfrac{2}{3}(${emf}) = ${Vc}\\,\\text{V}\\).`, solAr: `جهد المكثف \\(${Vc}\\,\\text{V}\\).`,
    }; },
    (i) => { const J = 20 + i * 10; const rho = 0.05; const E = Number((rho * J).toFixed(2)); return {
      ctxEn: `microscopic Ohm law E = ρJ #${i + 1}`, ctxAr: `قانون أوم المجهري E = ρJ #${i + 1}`,
      bodyEn: `a conducting bar of resistivity \\(\\rho = 0.05\\,\\Omega\\cdot\\text{m}\\) carries uniform current density \\(J = ${J}\\,\\text{A/m}^2\\)`,
      bodyAr: `موصل مقاوميته النوعية \\(0.05\\) يحمل كثافة تيار \\(${J}\\,\\text{A/m}^2\\)`,
      askEn: 'the internal driving electric field \\(E = \\rho J\\) in V/m', askAr: 'شدة المجال الكهربائي داخل الموصل',
      val: E, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${J}, 20)`),
      solEn: `\\(E = (0.05)(${J}) = ${E}\\,\\text{V/m}\\).`, solAr: `شدة المجال \\(${E}\\).`,
    }; },
    (i) => { const emf = 10 + i * 2; const r = 2; const Pmax = (emf * emf) / (4 * r); return {
      ctxEn: `maximum power transfer theorem R_load = r #${i + 1}`, ctxAr: `مبرهنة أقصى انتقال للقدرة عند تساوي المقاومتين #${i + 1}`,
      bodyEn: `a battery (\\(\\mathcal{E} = ${emf}\\,\\text{V}\\), internal \\(r = 2\\,\\Omega\\)) feeds a matched load \\(R_L = 2\\,\\Omega\\)`,
      bodyAr: `بطارية قوتها الدافعة \\(${emf}\\,\\text{V}\\) ومقاومتها الداخلية \\(2\\,\\Omega\\) تغذي حملاً مطابقاً \\(2\\,\\Omega\\)`,
      askEn: 'the maximum power delivered to the load \\(\\mathcal{E}^2/(4r)\\) in watts', askAr: 'أقصى قدرة تصل إلى الحمل بالواط',
      val: Pmax, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${emf}**2, 8)`),
      solEn: `\\(P_{\\max} = ${emf}^2/8 = ${Pmax}\\,\\text{W}\\).`, solAr: `أقصى قدرة \\(${Pmax}\\,\\text{W}\\).`,
    }; },
    (i) => { const C = 4 + i * 2; const V = 10; const Udiss = 0.5 * C * V * V; return {
      ctxEn: `RC charging heat dissipated in resistor #${i + 1}`, ctxAr: `الحرارة المبددة في المقاومة أثناء شحن مكثف #${i + 1}`,
      bodyEn: `an ideal \\(10\\,\\text{V}\\) battery fully charges an initially empty \\(${C}\\,\\mu\\text{F}\\) capacitor through a resistor`,
      bodyAr: `تشحن بطارية \\(10\\,\\text{V}\\) مكثفاً فارغاً \\(${C}\\,\\mu\\text{F}\\) بالكامل عبر مقاومة`,
      askEn: 'the thermal energy dissipated in the resistor (\\(\\tfrac{1}{2}CV^2\\)) in \\(\\mu\\text{J}\\)', askAr: 'الطاقة الحرارية المبددة في المقاومة',
      val: Udiss, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${C} * 100, 2)`),
      solEn: `Battery supplies \\(CV^2\\); half stores in \\(C\\) and half (\\(${Udiss}\\,\\mu\\text{J}\\)) dissipates in \\(R\\).`, solAr: `الطاقة المبددة \\(${Udiss}\\).`,
    }; },
  ],
  'apphyscem-u6': [
    (i) => { const I = 8 + i * 4; const Ienc = I / 4; return {
      ctxEn: `Ampère law uniform-current wire interior I_enc #${i + 1}`, ctxAr: `قانون أمبير والتيار المحصور داخل سلك أسطواني #${i + 1}`,
      bodyEn: `a solid cylindrical wire of radius \\(R\\) carries uniform total current \\(I = ${I}\\,\\text{A}\\)`,
      bodyAr: `سلك أسطواني مصمت يحمل تياراً منتظماً \\(${I}\\,\\text{A}\\)`,
      askEn: 'the current enclosed inside a coaxial circle of radius \\(r = R/2\\) (in A)', askAr: 'التيار المحصور داخل نصف القطر R/2 بالأمبير',
      val: Ienc, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${I}, 4)`),
      solEn: `Area scales as \\((1/2)^2 = 1/4\\), enclosing \\(${I}/4 = ${Ienc}\\,\\text{A}\\).`, solAr: `التيار المحصور \\(${Ienc}\\,\\text{A}\\).`,
    }; },
    (i) => { const I1 = 10 + i * 2; const I2 = -(4 + (i % 4)); const Inet = I1 + I2; return {
      ctxEn: `Ampère closed-loop signed circulation ∮B·dl #${i + 1}`, ctxAr: `التيار الصافي المحصور في حلقة أمبير #${i + 1}`,
      bodyEn: `an Amperian loop encloses two wires carrying \\(+${I1}\\,\\text{A}\\) out of page and \\(${I2}\\,\\text{A}\\) into page`,
      bodyAr: `تحصر حلقة أمبير سلكين بتيارين \\(+${I1}\\,\\text{A}\\) و\\(${I2}\\,\\text{A}\\)`,
      askEn: 'the signed net enclosed current \\(I_{\\text{enc}}\\) (in A) for \\(\\oint\\vec{B}\\cdot d\\vec{\\ell} = \\mu_0 I_{\\text{enc}}\\)', askAr: 'صافي التيار المحصور بالأمبير',
      val: Inet, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${I1} + ${I2})`),
      solEn: `\\(I_{\\text{enc}} = ${I1} + (${I2}) = ${Inet}\\,\\text{A}\\).`, solAr: `صافي التيار \\(${Inet}\\,\\text{A}\\).`,
      figure: i < 5 ? { type: 'table', headers: ['Wire', 'Direction', 'Current (A)'], rows: [['Wire 1', 'Out of page (+)', `+${I1}`], ['Wire 2', 'Into page (-)', `${I2}`]] } : undefined,
    }; },
    (i) => { const N = 200 + i * 50; const I = 2; const L = 0.5; const nI = (N / L) * I; return {
      ctxEn: `ideal solenoid turn-density current product nI #${i + 1}`, ctxAr: `كثافة اللفات والتيار في ملف لولبي مثالي #${i + 1}`,
      bodyEn: `a long solenoid of length \\(L = 0.5\\,\\text{m}\\) has \\(N = ${N}\\) turns carrying \\(I = 2\\,\\text{A}\\)`,
      bodyAr: `ملف لولبي طوله \\(0.5\\,\\text{m}\\) وعدد لفاته \\(${N}\\) يحمل تياراً \\(2\\,\\text{A}\\)`,
      askEn: 'the factor \\(nI = (N/L)I\\) (in A/m) in \\(B = \\mu_0 nI\\)', askAr: 'قيمة المعامل nI بالأمبير/متر',
      val: nI, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(4 * ${N})`),
      solEn: `\\(nI = (${N}/0.5)(2) = ${nI}\\,\\text{A/m}\\).`, solAr: `القيمة \\(${nI}\\).`,
    }; },
    (i) => { const I = 2 + i; const N = 10; const A = 0.5; const mu = N * I * A; return {
      ctxEn: `magnetic dipole moment of current coil μ = NIA #${i + 1}`, ctxAr: `العزم المغناطيسي لملف يمر به تيار #${i + 1}`,
      bodyEn: `a 10-turn planar coil of area \\(A = 0.5\\,\\text{m}^2\\) carries steady current \\(I = ${I}\\,\\text{A}\\)`,
      bodyAr: `ملف من 10 لفات مساحته \\(0.5\\,\\text{m}^2\\) يمر به تيار \\(${I}\\,\\text{A}\\)`,
      askEn: 'the magnetic dipole moment \\(\\mu = NIA\\) in \\(\\text{A}\\cdot\\text{m}^2\\)', askAr: 'العزم المغناطيسي للملف',
      val: mu, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(5 * ${I})`),
      solEn: `\\(\\mu = 10(${I})(0.5) = ${mu}\\,\\text{A}\\cdot\\text{m}^2\\).`, solAr: `العزم المغناطيسي \\(${mu}\\).`,
    }; },
    (i) => { const vx = 2; const vy = 3 + i; const Bz = 4; const Fy = -vx * Bz; const Fx = vy * Bz; return {
      ctxEn: `3D Lorentz force cross-product q(v × B) #${i + 1}`, ctxAr: `الضرب الاتجاهي لقوة لورنتز المغناطيسية #${i + 1}`,
      bodyEn: `a \\(+1\\,\\text{C}\\) charge moves at \\(\\vec{v} = 2\\hat{\\imath} + ${vy}\\hat{\\jmath}\\,\\text{m/s}\\) in \\(\\vec{B} = 4\\hat{k}\\,\\text{T}\\)`,
      bodyAr: `شحنة \\(+1\\,\\text{C}\\) سرعتها \\(2\\hat{\\imath} + ${vy}\\hat{\\jmath}\\) في مجال \\(4\\hat{k}\\,\\text{T}\\)`,
      askEn: 'the x-component of magnetic force \\(F_x = q v_y B_z\\) in newtons', askAr: 'المركبة السينية للقوة المغناطيسية',
      val: Fx, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(4 * ${vy})`),
      solEn: `\\(\\hat{\\jmath}\\times\\hat{k} = \\hat{\\imath}\\), giving \\(F_x = (${vy})(4) = ${Fx}\\,\\text{N}\\).`, solAr: `المركبة السينية \\(${Fx}\\).`,
    }; },
    (i) => { const I = 4 + i * 2; const R = 2; const Bfac = I / (2 * R); return {
      ctxEn: `Biot-Savart circular loop center field factor #${i + 1}`, ctxAr: `قانون بيو-سافار لمركز حلقة دائرية #${i + 1}`,
      bodyEn: `a single circular loop of radius \\(R = 2\\,\\text{m}\\) carries current \\(I = ${I}\\,\\text{A}\\)`,
      bodyAr: `حلقة دائرية نصف قطرها \\(2\\,\\text{m}\\) تحمل تياراً \\(${I}\\,\\text{A}\\)`,
      askEn: 'the factor \\(I/(2R)\\) (in A/m) in \\(B_{\\text{center}} = \\mu_0 I/(2R)\\)', askAr: 'قيمة المعامل I/(2R)',
      val: Bfac, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${I}, 4)`),
      solEn: `\\(I/(2R) = ${I}/4 = ${Bfac}\\,\\text{A/m}\\).`, solAr: `القيمة \\(${Bfac}\\).`,
    }; },
    (i) => { const I = 6 + i * 2; const r = 2; const L = 5; const F = Number(((2 * I * I * L) / r).toFixed(0)); const I1 = 5 + i; const I2 = 4; const Fmic = 2 * I1 * I2 * 1; return {
      ctxEn: `parallel-wire magnetic force per unit length #${i + 1}`, ctxAr: `القوة المغناطيسية لكل وحدة طول بين سلكين #${i + 1}`,
      bodyEn: `two long parallel wires \\(d = 0.1\\,\\text{m}\\) apart carry \\(I_1 = ${I1}\\,\\text{A}\\) and \\(I_2 = 4\\,\\text{A}\\) (\\(\\mu_0/(2\\pi) = 2\\times 10^{-7}\\))`,
      bodyAr: `سلكان متوازيان يبعدان \\(0.1\\,\\text{m}\\) يحملان تياري \\(${I1}\\,\\text{A}\\) و\\(4\\,\\text{A}\\)`,
      askEn: 'the force per meter \\(F/L = \\frac{\\mu_0 I_1 I_2}{2\\pi d}\\) in \\(\\mu\\text{N/m}\\)', askAr: 'القوة لكل متر بالميكرونيوتن/متر',
      val: 8 * I1, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(8 * ${I1})`),
      solEn: `\\(F/L = (2\\times 10^{-7})(${I1})(4)/0.1 = ${8 * I1}\\,\\mu\\text{N/m}\\).`, solAr: `القوة لكل متر \\(${8 * I1}\\).`,
    }; },
    (i) => { const N = 400; const I = 3 + i; const r = 2; const factor = (N * I) / (2 * r); return {
      ctxEn: `ideal toroid Ampère interior magnetic field #${i + 1}`, ctxAr: `المجال المغناطيسي داخل ملف حلقي (تورويد) #${i + 1}`,
      bodyEn: `a toroidal coil of \\(N = 400\\) turns carries \\(I = ${I}\\,\\text{A}\\) at mean core radius \\(r = 2\\,\\text{m}\\)`,
      bodyAr: `ملف حلقي من 400 لفة يحمل تياراً \\(${I}\\,\\text{A}\\) عند نصف قطر \\(2\\,\\text{m}\\)`,
      askEn: 'the numerator \\(NI/(2r)\\) in \\(B = (\\mu_0/\\pi)(NI/2r)\\)', askAr: 'قيمة المعامل NI/(2r)',
      val: factor, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(100 * ${I})`),
      solEn: `\\(400(${I})/4 = ${factor}\\,\\text{A/m}\\).`, solAr: `القيمة \\(${factor}\\).`,
    }; },
  ],
  'apphyscem-u7': [
    (i) => { const c = 3 + i; const t = 2; const emf = 2 * c * t; return {
      ctxEn: `Faraday calculus derivative |dΦB/dt| #${i + 1}`, ctxAr: `مشتقة التدفق المغناطيسي في قانون فاراداي #${i + 1}`,
      bodyEn: `magnetic flux through a single conducting loop evolves as \\(\\Phi_B(t) = ${c}t^2\\,\\text{Wb}\\)`,
      bodyAr: `يتغير التدفق المغناطيسي عبر حلقة وفق \\(\\Phi_B(t) = ${c}t^2\\)`,
      askEn: 'the magnitude of induced emf \\(|d\\Phi_B/dt|\\) at \\(t = 2\\,\\text{s}\\) in volts', askAr: 'مقدار القوة الدافعة المستحثة عند ثانيتين بالفولت',
      val: emf, dec: 0, sympy_cert: H.sympyRatCert(`sp.diff(${c}*t**2, t).subs(t, 2)`),
      solEn: `\\(|\\mathcal{E}| = 2(${c})(2) = ${emf}\\,\\text{V}\\).`, solAr: `القوة الدافعة \\(${emf}\\,\\text{V}\\).`,
      figure: i < 5 ? { type: 'plot', title: 'Magnetic Flux Φ_B(t)', xLabel: 't (s)', yLabel: 'Φ_B (Wb)', xl: [0, 2.5], yl: [0, Math.max(35, 4 * c + 5)], fns: [{ expr: `${c}*x^2`, label: 'Φ_B(t)' }], pts: [{ x: 2, y: 4 * c, label: 't=2' }] } : undefined,
    }; },
    (i) => { const L = 2 + (i % 4); const dIdt = 5 + i * 2; const emf = L * dIdt; return {
      ctxEn: `inductor self-induced back-emf L|dI/dt| #${i + 1}`, ctxAr: `القوة الدافعة الحثية الذاتية لملف #${i + 1}`,
      bodyEn: `current through a \\(${L}\\,\\text{H}\\) inductor ramps steadily at \\(dI/dt = ${dIdt}\\,\\text{A/s}\\)`,
      bodyAr: `يتزايد التيار في ملف حثه \\(${L}\\,\\text{H}\\) بمعدل \\(${dIdt}\\,\\text{A/s}\\)`,
      askEn: 'the magnitude of self-induced emf \\(L|dI/dt|\\) in volts', askAr: 'مقدار القوة الدافعة الذاتية بالفولت',
      val: emf, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${L} * ${dIdt})`),
      solEn: `\\(|\\mathcal{E}_L| = (${L})(${dIdt}) = ${emf}\\,\\text{V}\\).`, solAr: `القوة الدافعة \\(${emf}\\,\\text{V}\\).`,
    }; },
    (i) => { const L = 2 + (i % 5); const I = 4 + i * 2; const Ul = 0.5 * L * I * I; return {
      ctxEn: `inductor stored magnetic energy ½LI² #${i + 1}`, ctxAr: `الطاقة المغناطيسية المخزنة في ملف حث #${i + 1}`,
      bodyEn: `an ideal inductor of \\(L = ${L}\\,\\text{H}\\) carries steady current \\(I = ${I}\\,\\text{A}\\)`,
      bodyAr: `ملف حثه \\(${L}\\,\\text{H}\\) يحمل تياراً مستقراً \\(${I}\\,\\text{A}\\)`,
      askEn: 'the stored magnetic field energy \\(U_L = \\tfrac{1}{2}LI^2\\) in joules', askAr: 'الطاقة المغناطيسية المخزنة بالجول',
      val: Ul, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${L} * ${I}**2, 2)`),
      solEn: `\\(U_L = \\tfrac{1}{2}(${L})(${I})^2 = ${Ul}\\,\\text{J}\\).`, solAr: `الطاقة المخزنة \\(${Ul}\\,\\text{J}\\).`,
    }; },
    (i) => { const L = 4 + i * 2; const R = 8; const tau = Number((L / R).toFixed(2)); return {
      ctxEn: `RL circuit inductive time constant τ = L/R #${i + 1}`, ctxAr: `الثابت الزمني لدائرة ملف ومقاومة RL #${i + 1}`,
      bodyEn: `an inductor \\(L = ${L}\\,\\text{H}\\) wires in series with resistance \\(R = 8\\,\\Omega\\)`,
      bodyAr: `ملف حثه \\(${L}\\,\\text{H}\\) متصل توالياً مع مقاومة \\(8\\,\\Omega\\)`,
      askEn: 'the RL time constant \\(\\tau = L/R\\) in seconds', askAr: 'الثابت الزمني بالثانية',
      val: tau, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${L}, 8)`),
      solEn: `\\(\\tau = ${L}/8 = ${tau}\\,\\text{s}\\).`, solAr: `الثابت الزمني \\(${tau}\\,\\text{s}\\).`,
    }; },
    (i) => { const emf = 24 + i * 6; const L = 3; const dI0 = emf / L; return {
      ctxEn: `RL switch-closing initial current slope dI/dt|_{0+} #${i + 1}`, ctxAr: `معدل تغير التيار الابتدائي لحظة إغلاق دائرة RL #${i + 1}`,
      bodyEn: `a \\(${emf}\\,\\text{V}\\) battery closes onto a series RL loop with \\(L = 3\\,\\text{H}\\) and \\(R = 6\\,\\Omega\\)`,
      bodyAr: `تُغلق بطارية \\(${emf}\\,\\text{V}\\) على دائرة RL فيها \\(L = 3\\,\\text{H}\\) و\\(R = 6\\,\\Omega\\)`,
      askEn: 'the initial current ramp rate \\((dI/dt)_{t=0^+} = \\mathcal{E}/L\\) in A/s', askAr: 'معدل تغير التيار الابتدائي',
      val: dI0, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${emf}, 3)`),
      solEn: `At \\(t=0^+\\), \\(I = 0\\) so full \\(\\mathcal{E}\\) drops across \\(L\\): \\(dI/dt = ${emf}/3 = ${dI0}\\,\\text{A/s}\\).`, solAr: `معدل التغير \\(${dI0}\\).`,
    }; },
    (i) => { const dBdt = 4 + i * 2; const r = 2; const Eind = 0.5 * r * dBdt; return {
      ctxEn: `Faraday non-conservative induced circulating E-field #${i + 1}`, ctxAr: `المجال الكهربائي الحثي الدائري لفاراداي #${i + 1}`,
      bodyEn: `inside a cylindrical solenoid, a uniform axial field ramps at \\(dB/dt = ${dBdt}\\,\\text{T/s}\\)`,
      bodyAr: `داخل ملف لولبي يتزايد المجال المغناطيسي بمعدل \\(${dBdt}\\,\\text{T/s}\\)`,
      askEn: 'the tangential induced electric field \\(E = \\tfrac{1}{2}r\\,dB/dt\\) at \\(r = 2\\,\\text{m}\\) (in V/m)', askAr: 'المجال الكهربائي المستحث عند 2 متر',
      val: Eind, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${dBdt})`),
      solEn: `\\(E(2\\pi r) = \\pi r^2(dB/dt) \\Rightarrow E = \\tfrac{1}{2}(2)(${dBdt}) = ${Eind}\\,\\text{V/m}\\).`, solAr: `المجال المستحث \\(${Eind}\\).`,
    }; },
    (i) => { const B = 2; const w = 5 + i; const L = 2; const emf = 0.5 * B * w * L * L; return {
      ctxEn: `rotating conducting rod Faraday disk emf #${i + 1}`, ctxAr: `القوة الدافعة المستحثة في قضيب يدور في مجال مغناطيسي #${i + 1}`,
      bodyEn: `a \\(2\\,\\text{m}\\) metal spoke rotates at \\(\\omega = ${w}\\,\\text{rad/s}\\) in perpendicular \\(B = 2\\,\\text{T}\\)`,
      bodyAr: `يدور قضيب طوله \\(2\\,\\text{m}\\) بسرعة زاوية \\(${w}\\,\\text{rad/s}\\) في مجال عمودي \\(2\\,\\text{T}\\)`,
      askEn: 'the hub-to-tip induced emf \\(\\tfrac{1}{2}B\\omega L^2\\) in volts', askAr: 'القوة الدافعة بين المحور والطرف بالفولت',
      val: emf, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(4 * ${w})`),
      solEn: `\\(\\mathcal{E} = \\int_0^2 B(\\omega r)\\,dr = \\tfrac{1}{2}(2)(${w})(4) = ${emf}\\,\\text{V}\\).`, solAr: `القوة الدافعة \\(${emf}\\,\\text{V}\\).`,
    }; },
    (i) => { const F = 10 + i * 5; const R = 2; const B = 2; const L = 1; const vt = (F * R) / (B * B * L * L); return {
      ctxEn: `falling conducting bar terminal speed on rails #${i + 1}`, ctxAr: `السرعة الحدية لقضيب يسقط على سكتين في مجال مغناطيسي #${i + 1}`,
      bodyEn: `a bar of weight \\(mg = ${F}\\,\\text{N}\\) and length \\(1\\,\\text{m}\\) falls on vertical rails (\\(R = 2\\,\\Omega\\), \\(B = 2\\,\\text{T}\\))`,
      bodyAr: `يسقط قضيب وزنه \\(${F}\\,\\text{N}\\) وطوله \\(1\\,\\text{m}\\) على سكتين بمقاومة \\(2\\,\\Omega\\) ومجال \\(2\\,\\text{T}\\)`,
      askEn: 'the terminal speed \\(v_t = mgR/(B^2 L^2)\\) in m/s', askAr: 'السرعة الحدية للقضيب الهابط',
      val: vt, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${F} * 2, 4)`),
      solEn: `At equilibrium \\(B^2 L^2 v_t/R = mg \\Rightarrow v_t = ${F}(2)/4 = ${vt}\\,\\text{m/s}\\).`, solAr: `السرعة الحدية \\(${vt}\\).`,
    }; },
  ],
  'apphyscem-u8': [
    (i) => { const wList = [5, 10, 20, 25, 40, 50, 100, 10, 20, 50]; const L = [4, 2, 1, 4, 5, 2, 1, 5, 5, 4][i]; const Cinv = L * wList[i] * wList[i]; const Lh = [1, 2, 4, 5, 1, 2, 4, 5, 2, 4][i]; const Cf = [1, 2, 4, 5, 4, 5, 1, 2, 2, 1][i]; const w2 = Number((1000 / (Lh * Cf)).toFixed(1)); return {
      ctxEn: `LC tank squared resonant angular frequency #${i + 1}`, ctxAr: `مربع التردد الزاوي الرنيني لدائرة LC #${i + 1}`,
      bodyEn: `an ideal LC circuit pairs inductor \\(L = ${Lh}\\,\\text{mH}\\) with capacitor \\(C = ${Cf}\\,\\text{mF}\\) (so \\(LC = ${Lh * Cf}\\times 10^{-6}\\,\\text{s}^2\\))`,
      bodyAr: `دائرة LC مثالية تضم ملفاً \\(${Lh}\\,\\text{mH}\\) ومكثفاً \\(${Cf}\\,\\text{mF}\\)`,
      askEn: 'the quantity \\(\\omega^2 / 1000 = 1000/(LC\\cdot 10^6)\\) in \\(10^3\\,\\text{rad}^2/\\text{s}^2\\)', askAr: 'مربع التردد الزاوي بوحدة ألف راديان²/ثانية²',
      val: w2, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(1000, ${Lh} * ${Cf})`),
      solEn: `\\(\\omega^2 = 1/(LC) = 10^6/(${Lh * Cf}) = ${w2}\\times 10^3\\,\\text{rad}^2/\\text{s}^2\\).`, solAr: `القيمة \\(${w2}\\).`,
    }; },
    (i) => { const C = 2; const V0 = 4 + i * 2; const L = 2; const Imax = V0; return {
      ctxEn: `LC energy conservation peak inductor current #${i + 1}`, ctxAr: `أقصى تيار في ملف دائرة LC من حفظ الطاقة #${i + 1}`,
      bodyEn: `an ideal LC oscillator (\\(L = 2\\,\\text{H}\\), \\(C = 2\\,\\text{F}\\)) starts with capacitor voltage \\(V_0 = ${V0}\\,\\text{V}\\) and zero current`,
      bodyAr: `مهتز LC فيه \\(L = 2\\,\\text{H}\\) و\\(C = 2\\,\\text{F}\\) يبدأ بجهد \\(${V0}\\,\\text{V}\\)`,
      askEn: 'the peak inductor current \\(I_{\\max} = V_0\\sqrt{C/L}\\) in amperes', askAr: 'أقصى تيار في الملف بالأمبير',
      val: Imax, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${V0})`),
      solEn: `Equating \\(\\tfrac{1}{2}LI_{\\max}^2 = \\tfrac{1}{2}CV_0^2\\) gives \\(I_{\\max} = ${V0}\\,\\text{A}\\).`, solAr: `أقصى تيار \\(${Imax}\\,\\text{A}\\).`,
    }; },
    (i) => { const M = 2 + (i % 4); const dI = 4 + i * 2; const e2 = M * dI; return {
      ctxEn: `mutual inductance secondary induced emf #${i + 1}`, ctxAr: `القوة الدافعة في الملف الثانوي بالحث المتبادل #${i + 1}`,
      bodyEn: `two coupled coils share mutual inductance \\(M = ${M}\\,\\text{H}\\) while primary current changes at \\(dI_1/dt = ${dI}\\,\\text{A/s}\\)`,
      bodyAr: `ملفان مترابطان بحَثّ متبادل \\(${M}\\,\\text{H}\\) ومعدل تغير تيار الابتدائي \\(${dI}\\,\\text{A/s}\\)`,
      askEn: 'the induced emf magnitude \\(|\\mathcal{E}_2| = M|dI_1/dt|\\) in volts', askAr: 'القوة الدافعة المستحثة في الثانوي بالفولت',
      val: e2, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${M} * ${dI})`),
      solEn: `\\(|\\mathcal{E}_2| = (${M})(${dI}) = ${e2}\\,\\text{V}\\).`, solAr: `القوة الدافعة \\(${e2}\\,\\text{V}\\).`,
    }; },
    (i) => { const Icond = 3 + i * 2; return {
      ctxEn: `Maxwell displacement current continuity in capacitor gap #${i + 1}`, ctxAr: `تيار الإزاحة لماكسويل داخل فجوة مكثف #${i + 1}`,
      bodyEn: `a wire carrying conduction current \\(I_c = ${Icond}\\,\\text{A}\\) charges a parallel-plate capacitor with negligible fringing`,
      bodyAr: `سلك يحمل تيار توصيل \\(${Icond}\\,\\text{A}\\) يشحن مكثفاً ذا لوحين متوازيين`,
      askEn: 'the Maxwell displacement current \\(I_d = \\varepsilon_0 d\\Phi_E/dt\\) through the empty gap (in A)', askAr: 'تيار الإزاحة داخل الفجوة بالأمبير',
      val: Icond, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${Icond})`),
      solEn: `By current continuity, \\(I_d = I_c = ${Icond}\\,\\text{A}\\).`, solAr: `تيار الإزاحة \\(${Icond}\\,\\text{A}\\).`,
    }; },
    (i) => { const E0 = 300 * (i + 1); const B0 = E0 / 300; return {
      ctxEn: `electromagnetic plane wave E/B = c amplitude ratio #${i + 1}`, ctxAr: `نسبة سعة المجالين الكهربائي والمغناطيسي في موجة كهرومغناطيسية #${i + 1}`,
      bodyEn: `a vacuum electromagnetic wave has electric field amplitude \\(E_0 = ${E0}\\,\\text{V/m}\\) (\\(c = 3\\times 10^8\\,\\text{m/s}\\))`,
      bodyAr: `موجة كهرومغناطيسية سعة مجالها الكهربائي \\(${E0}\\,\\text{V/m}\\)`,
      askEn: 'the magnetic field amplitude \\(B_0 = E_0/c\\) in microtesla (\\(\\mu\\text{T}\\))', askAr: 'سعة المجال المغناطيسي بالميكروتسلا',
      val: B0, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${E0}, 300)`),
      solEn: `\\(B_0 = ${E0}/(3\\times 10^8) = ${B0}\\,\\mu\\text{T}\\).`, solAr: `سعة المجال المغناطيسي \\(${B0}\\).`,
    }; },
    (i) => { const Q0 = 8 + i * 2; const E = 0.5 * Q0 * Q0; const halfU = E / 2; const U0 = 20 + i * 10; const frac = U0 / 2; return {
      ctxEn: `LC quarter-cycle equipartition of energy #${i + 1}`, ctxAr: `تساوي طاقة المكثف والملف في دائرة LC #${i + 1}`,
      bodyEn: `an LC oscillator with total energy \\(U_{\\text{tot}} = ${U0}\\,\\text{mJ}\\) passes the instant when \\(U_E = U_B\\)`,
      bodyAr: `مهتز LC طاقته الكلية \\(${U0}\\,\\text{mJ}\\) يمر بلحظة تساوي الطاقة الكهربائية والمغناطيسية`,
      askEn: 'the magnetic energy stored in the inductor at that instant (in mJ)', askAr: 'الطاقة المغناطيسية عند تلك اللحظة',
      val: frac, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${U0}, 2)`),
      solEn: `When \\(U_E = U_B\\), each equals \\(U_{\\text{tot}}/2 = ${frac}\\,\\text{mJ}\\).`, solAr: `الطاقة المغناطيسية \\(${frac}\\).`,
    }; },
    (i) => { const C = 4 + i * 2; const dVdt = 5; const Id = C * dVdt; return {
      ctxEn: `capacitor gap displacement current C dV/dt #${i + 1}`, ctxAr: `تيار الإزاحة من معدل تغير جهد المكثف #${i + 1}`,
      bodyEn: `voltage across a \\(${C}\\,\\mu\\text{F}\\) capacitor rises steadily at \\(dV/dt = 5\\,\\text{V/s}\\)`,
      bodyAr: `يرتفع الجهد عبر مكثف \\(${C}\\,\\mu\\text{F}\\) بمعدل \\(5\\,\\text{V/s}\\)`,
      askEn: 'the displacement current \\(I_d = C\\,dV/dt\\) in microamperes (\\(\\mu\\text{A}\\))', askAr: 'تيار الإزاحة بالميكروأمبير',
      val: Id, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(5 * ${C})`),
      solEn: `\\(I_d = (${C})(5) = ${Id}\\,\\mu\\text{A}\\).`, solAr: `تيار الإزاحة \\(${Id}\\).`,
    }; },
    (i) => { const B = 2 + i; const uB = 0.5 * B * B; return {
      ctxEn: `magnetic field energy density uB = B²/(2μ₀) #${i + 1}`, ctxAr: `كثافة طاقة المجال المغناطيسي #${i + 1}`,
      bodyEn: `in scaled lab units where \\(\\mu_0 = 0.5\\), a solenoid maintains magnetic field \\(B = ${B}\\)`,
      bodyAr: `في وحدات مخبرية حيث \\(\\mu_0 = 0.5\\) وشدة المجال المغناطيسي \\(B = ${B}\\)`,
      askEn: 'the magnetic energy density \\(u_B = B^2/(2\\mu_0)\\)', askAr: 'كثافة طاقة المجال المغناطيسي',
      val: B * B, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${B}**2)`),
      solEn: `\\(u_B = ${B}^2/(2\\cdot 0.5) = ${B * B}\\).`, solAr: `كثافة الطاقة \\(${B * B}\\).`,
    }; },
  ],
};

const CONCEPTS = {
  'apphyscem-u1': [
    ['Continuous Coulomb integration symmetry cancellation', 'إلغاء المركبات بالتماثل في تكامل كولوم المتصل', 'Before integrating dE = k dq/r², exploit mirror symmetry to cancel perpendicular components and integrate only the surviving vector projection', 'نستفيد من التماثل لإلغاء المركبات المتعامدة قبل التكامل ونكامل المركبة المتبقية فقط', [['Electric fields from continuous rings add purely as scalars without cosine projection', 'تُجمع مجالات الحلقة قياسياً دون إسقاط جيب التمام'], ['Field at the exact center of a uniformly charged ring is maximum', 'المجال عند مركز حلقة مشحونة يبلغ أقصاه'], ['Coulomb law applies only to discrete point charges, never rods', 'لا يطبق قانون كولوم على القضبان المتصلة']]],
    ['Far-field dipole 1/r³ falloff vs point-charge 1/r²', 'تناقص مجال ثنائي القطب كـ 1/r³ مقارنة بالشحنة النقطية', 'At distances r >> d, opposite charges in a neutral dipole partially cancel, causing the electric field to decay as 1/r³ rather than 1/r²', 'على مسافات كبيرة يتلاشى مجال ثنائي القطب بنسبة 1/r³ بسبب الإلغاء الجزئي بين الشحنتين المتعاكستين', [['Neutral electric dipoles produce zero electric field everywhere in space', 'ينعدم مجال ثنائي القطب في كل الفضاء'], ['Dipole electric field decays slower (1/r) than a point charge', 'يتناقص مجال ثنائي القطب أبطأ من الشحنة النقطية'], ['Electric potential of a dipole decays as 1/r', 'يتناقص جهد ثنائي القطب بنسبة 1/r']]],
    ['Ring-of-charge axial field peak at z = R/√2', 'ذروة المجال المحوري لحلقة مشحونة عند R/√2', 'Along the axis of a uniformly charged ring, E_z = kQz/(R²+z²)^(3/2) vanishes at z = 0 and z -> ∞, peaking at z = R/√2', 'ينعدم المجال المحوري للحلقة عند المركز واللانهاية ويبلغ ذروته عند z = R/√2', [['Axial field of a charged ring peaks right at the center z = 0', 'يبلغ مجال الحلقة ذروته عند المركز'], ['Ring axial field stays constant for all z > 0', 'يبقى مجال الحلقة ثابتاً لكل z'], ['For z >> R, a charged ring field scales as 1/z', 'على مسافات بعيدة يتناسب مجال الحلقة مع 1/z']]],
    ['Infinite charged disk limit E = σ/(2ε₀)', 'حد القرص اللانهائي المشحون بمجال منتظم', 'Taking radius R -> ∞ on a uniform charged disk yields a uniform distance-independent electric field E = σ/(2ε₀) on each side', 'عندما يؤول نصف قطر قرص مشحون للانهاية يصبح مجاله منتظماً لا يعتمد على البعد', [['Field of an infinite charged sheet drops off as 1/z', 'يتناقص مجال صفيحة لا نهائية بنسبة 1/z'], ['Doubling distance from an infinite sheet halves its electric field', 'مضاعفة البعد عن صفيحة لا نهائية تنصف المجال'], ['Conducting plate surface field equals σ/(4ε₀)', 'مجال سطح موصل يساوي ربع σ/ε₀']]],
    ['Electric dipole alignment & torque in uniform vs nonuniform E', 'عزم وقوة ثنائي القطب في مجال منتظم مقابل غير منتظم', 'In a uniform E-field a dipole feels torque τ = p × E with zero net translational force, whereas a nonuniform field gradient exerts a net pulling force', 'في مجال منتظم يتعرض ثنائي القطب لعزم دون قوة محصلة بينما يجذبه المجال غير المنتظم بقوة صافية', [['Uniform electric fields exert large net translational forces on neutral dipoles', 'تؤثر المجالات المنتظمة بقوة انتقالية كبيرة على ثنائي القطب'], ['Antiparallel dipole alignment (θ = 180°) is stable equilibrium', 'الاصطفاف المعاكس اتزان مستقر'], ['Torque is maximum when p is parallel to E', 'يبلغ العزم أقصاه عند التوازي']]],
    ['Charge conservation & quantization on continuous media', 'حفظ الشحنة وتكميمها في التوزيعات المتصلة', 'Total electric charge is strictly conserved in closed systems and quantized in multiples of e, while macroscopic densities λ, σ, ρ smooth discrete charges into integrable fields', 'تُحفظ الشحنة الكلية وتُكمّم بمضاعفات شحنة الإلكترون وتُنمذج كثافتها بدوال متصلة قابلة للتكامل', [['Integrating ρ dV over an isolated conductor changes total charge when moved', 'تتغير الشحنة الكلية عند تحريك موصل معزول'], ['Linear density λ has SI units of C/m²', 'وحدة الكثافة الخطية هي كولوم/متر²'], ['Surface density σ is always uniform on sharp conducting needles', 'تتساوى كثافة الشحنة على الرؤوس الحادة للموصلات']]],
    ['Conducting surface charge crowding at sharp curvature', 'تجمع الشحنة السطحية عند الرؤوس المدببة للموصل', 'On an irregular equipotential conductor, surface charge density σ and adjacent field E = σ/ε₀ are highest at regions of smallest radius of curvature', 'على موصل غير منتظم تتركز كثافة الشحنة والمجال السطحي بأعلى قيمة عند الأجزاء الأصغر نصف قطر تقوس', [['Sharp tips of a charged conductor carry lower electric field than flat faces', 'المجال أضعف عند الرؤوس المدببة'], ['Potential is strictly higher at the pointed tip than on the flat face', 'الجهد أعلى عند الرأس المدبب منه على السطح المستوي'], ['Electric field lines emerge parallel to sharp metal tips', 'تخرج خطوط المجال موازية لسطح الموصل']]],
    ['Semi-infinite & finite line-charge asymptotics', 'الحدود التقاربية لقضيب مشحون محدود وشبه لا نهائي', 'Near a finite rod (r << L) the field behaves as an infinite line (1/r), while far away (r >> L) it smoothly reduces to a point charge (1/r²)', 'قرب قضيب محدود يتصرف مجاله كسلك لا نهائي (1/r) وعلى مسافة بعيدة يؤول لشحنة نقطية (1/r²)', [['A finite rod obeys 1/r out to infinite distance', 'يتبع القضيب المحدود 1/r للانهاية'], ['Close to a rod, the field decays as 1/r³', 'قرب القضيب يتناقص المجال كـ 1/r³'], ['Point-charge approximation works best when r = 0.01L', 'ينجح تقريب الشحنة النقطية عند مسافات ضئيلة جداً']]],
  ],
  'apphyscem-u2': [
    ['Three Gaussian symmetry families: spherical, cylindrical, planar', 'عائلات التماثل الثلاث في قانون غاوس', 'Gauss law ∮E·dA = Q_enc/ε₀ is always true, but yields E algebraically ONLY for spherical, infinite cylindrical, and infinite planar symmetries where |E| is constant on the surface', 'يصح قانون غاوس دائماً لكنه يستخرج المجال جبرياً فقط في التماثلات الكروية والأسطوانية والمستوية', [['Gauss law fails for asymmetric cubical charge distributions', 'يبطل قانون غاوس للتوزيعات غير المتماثلة'], ['Gauss law directly computes E at the corner of a finite square plate', 'يحسب قانون غاوس المجال بسهولة عند زاوية صفيحة مربعة'], ['Exterior charges modify the total closed-surface electric flux', 'تغير الشحنات الخارجية التدفق الكلي المغلق']]],
    ['Nonuniform spherical volume charge ρ(r) ∝ r^n scaling', 'تناسب المجال داخل كرة عازلة ذات كثافة شعاعية متغيرة', 'For ρ(r) = α r^n, enclosed charge scales as r^(n+3), so Gauss law gives interior electric field scaling as E(r) ∝ r^(n+1)', 'لكثافة شحنة تتناسب مع r^n تتناسب الشحنة المحصورة مع r^(n+3) فيتناسب المجال الداخلي مع r^(n+1)', [['Any spherical charge distribution gives constant E inside', 'أي توزيع كروي يعطي مجالاً ثابتاً بالداخل'], ['For uniform ρ (n=0), interior electric field scales as 1/r²', 'للكثافة المنتظمة يتناقص المجال الداخلي كـ 1/r²'], ['Exterior to any spherically symmetric distribution, E depends on internal ρ(r) profile', 'خارج الكرة يعتمد المجال على تفاصيل التوزيع الداخلي']]],
    ['Coaxial cable radial field & zero exterior field', 'المجال الشعاعي في الكابل المحوري وانعدامه بالخارج', 'Between coaxial conductors of equal opposite linear density ±λ, E = λ/(2πε₀r) radially, while outside the outer shield Q_enc = 0 makes E = 0', 'بين موصلي الكابل المحوري يتناسب المجال مع 1/r بينما ينعدم بالخارج تماماً لانعدام الشحنة المحصورة', [['A coaxial cable produces strong 1/r electric fields outside its grounded shield', 'ينتج الكابل المحوري مجالاً قوياً بالخارج'], ['Field between coaxial cylinders is spatially uniform', 'المجال بين الأسطوانتين منتظم لا يتغير مع r'], ['Inner conductor charge moves entirely to the outside of the outer cylinder', 'تنتقل شحنة السلك الداخلي لخارج الكابل']]],
    ['Conducting slab vs insulating sheet surface field factor of 2', 'الفرق بعامل 2 بين سطح موصل وصفيحة عازلة', 'Inside a conducting slab E = 0, so a Gaussian pillbox has flux through ONLY ONE face giving E = σ/ε₀ — twice the single-sheet insulating value σ/(2ε₀)', 'ينعدم المجال داخل الموصل فيمر التدفق عبر وجه واحد لعلبة غاوس فيعطي σ/ε₀ ضعف الصفيحة العازلة', [['A metal surface has electric field σ/(2ε₀) just outside it', 'المجال خارج سطح موصل يساوي σ/(2ε₀)'], ['Electric field inside a solid copper slab equals σ/ε₀', 'المجال داخل صفيحة نحاس يساوي σ/ε₀'], ['Insulating thin sheets exclude electric field from one side', 'تمنع الصفيحة العازلة المجال من أحد جانبيها']]],
    ['Off-center charge inside a hollow conducting shell', 'شحنة غير مركزية داخل تجويف غلاف موصل', 'An off-center cavity charge induces a NONUNIFORM charge -q on the inner cavity wall, yet the outer spherical surface distributes +q UNIFORMLY because the conductor shields exterior space', 'تحث الشحنة غير المركزية توزيعاً غير منتظم على الجدار الداخلي بينما تتوزع الشحنة على السطح الخارجي بانتظام تام', [['Moving a cavity charge off-center shifts the outer electric field off-center', 'إزاحة الشحنة الداخلية تزيح المجال الخارجي'], ['Inner cavity wall always holds a uniform charge distribution', 'يحمل الجدار الداخلي توزيعاً منتظماً دائماً'], ['Outer wall charge equals zero when cavity charge is off-center', 'تنعدم شحنة السطح الخارجي عند الإزاحة']]],
    ['Zero net flux through closed surface with external field', 'انعدام التدفق الصافي لمجال خارجي عبر سطح مغلق', 'Every external field line entering a charge-free closed Gaussian surface must exit it, making net closed flux identically zero', 'كل خط مجال خارجي يدخل سطحاً مغلقاً خالياً من الشحنة يخرج منه فيكون التدفق الصافي صفراً تماماً', [['Zero net flux implies electric field is zero at every point on the surface', 'انعدام التدفق الكلي يعني انعدام المجال في كل نقطة'], ['Placing a cube in a stronger uniform field increases its net closed flux', 'تقوية المجال المنتظم تزيد التدفق الصافي عبر المكعب'], ['Net flux depends on the size of the Gaussian sphere around a point charge', 'يعتمد التدفق على نصف قطر كرة غاوس حول الشحنة']]],
    ['Continuity of E(r) across charge boundaries', 'اتصال أو قفزة المجال الكهربائي عبر حدود الشحنة', 'A finite volume density ρ gives a continuous E(r) across r = R, whereas an infinitesimally thin surface charge sheet σ causes a sharp jump ΔE = σ/ε₀', 'تعطي الكثافة الحجمية مجالاً متصلاً عبر السطح بينما تسبب الشحنة السطحية قفزة حادة مقدارها σ/ε₀', [['Electric field is always discontinuous across every mathematical boundary', 'المجال غير متصل عبر أي حد هندسي'], ['Electric potential V jumps discontinuously across a thin sheet of charge', 'يقفز الجهد الكهربائي بقفزة حادة عبر صفيحة رقيقة'], ['Surface charge density has zero effect on normal electric field jump', 'لا تؤثر الشحنة السطحية على تغير المجال']]],
    ['Uniqueness & electrostatic pressure on charged conductor', 'الضغط الكهروستاتيكي الخارجي على سطح موصل مشحون', 'A charged conducting surface experiences outward electrostatic pressure P = σ²/(2ε₀) because its own local patch field is excluded from self-force', 'يتعرض سطح الموصل المشحون لضغط كهربائي للخارج يساوي σ²/(2ε₀) دون القوة الذاتية للشريحة نفسها', [['Charged soap bubbles shrink inward under electrostatic attraction', 'تنكمش فقاعة الصابون المشحونة للداخل'], ['Electrostatic pressure on a conductor equals σ²/ε₀', 'الضغط الكهروستاتيكي يساوي σ²/ε₀'], ['Neutral conductors experience outward electrostatic pressure in vacuum', 'تتعرض الموصلات المتعادلة لضغط كهربائي في الفراغ']]],
  ],
  'apphyscem-u3': [
    ['Electric field as negative 3D gradient E = -∇V', 'المجال الكهربائي كسالب التدرج ثلاثي الأبعاد للجهد', 'Each Cartesian component obeys E_x = -∂V/∂x, E_y = -∂V/∂y, E_z = -∂V/∂z; field lines cross equipotentials orthogonally toward lower V', 'كل مركبة مجال تساوي سالب المشتقة الجزئية للجهد وتتجه الخطوط عمودياً نحو الجهد الأقل', [['Electric field points in the direction of steepest potential increase +∇V', 'يشير المجال نحو أسرع زيادة في الجهد'], ['Tightly packed equipotential contours indicate a weak electric field', 'تقارب خطوط تساوي الجهد يدل على مجال ضعيف'], ['Knowing V(x,y) cannot determine the direction of E', 'معرفة الجهد لا تحدد اتجاه المجال']]],
    ['Continuous potential across charged shells vs E discontinuity', 'استمرارية الجهد الكهربائي عبر القشرات المشحونة', 'Because V(r) = -∫E·dr integrates a finite-jump field, electric potential V(r) is ALWAYS continuous everywhere across spheres and shells', 'بما أن الجهد هو تكامل المجال فإن الجهد الكهربائي متصل دائماً بلا قفزات عبر سطوح الكرات والقشرات', [['Potential drops discontinuously to zero at the surface of a metal sphere', 'يهبط الجهد فجأة للصفر عند سطح الكرة المعدنية'], ['Inside a charged hollow conducting shell, potential is always zero', 'الجهد داخل قشرة موصلة مشحونة صفر دائماً'], ['Potential inside a uniform insulating sphere is constant everywhere', 'الجهد ثابت داخل كرة عازلة مشحونة']]],
    ['Potential inside a solid uniform insulating sphere', 'الجهد الكهربائي داخل كرة عازلة مشحونة بانتظام', 'Integrating E(r) = kQr/R³ inward from r = R yields V(r) = (kQ/2R)(3 - r²/R²), peaking at V(0) = 1.5 kQ/R at the center', 'يعطي تكامل المجال الخطي داخل كرة عازلة جهداً أقصى عند المركز يساوي 1.5 ضعف جهد السطح', [['Center potential of a uniform insulating sphere equals its surface potential kQ/R', 'جهد مركز الكرة العازلة يساوي جهد سطحها'], ['Potential is minimum at the center of a positively charged insulating sphere', 'الجهد أدنى ما يكون عند مركز كرة موجبة'], ['Inside an insulating sphere, V(r) varies as 1/r', 'يتغير الجهد داخل الكرة العازلة كـ 1/r']]],
    ['Equipotential volume of connected conductors', 'تساوي الجهد بين الموصلات المتصلة بسلك', 'Connecting two distant spheres with a conducting wire forces V1 = V2 (q1/R1 = q2/R2), giving the SMALLER sphere higher surface charge density σ and stronger surface E', 'توصيل كرتين بسلك يساوي جهدهما فتكون كثافة الشحنة والمجال السطحي أعلى على الكرة الأصغر نصف قطر', [['Connected unequal spheres share total charge 50/50 equally', 'تتقاسم الكرتان غير المتساويتين الشحنة بالتساوي'], ['The larger sphere develops the stronger surface electric field', 'للكرة الأكبر مجال سطحي أقوى'], ['Charge stops flowing only when both spheres have equal surface areas', 'يتوقف التدفق عند تساوي المساحتين']]],
    ['Path independence of electrostatic line integral ΔV = -∫E·dr', 'استقلال فرق الجهد عن مسار التكامل في الحقول الساكنة', 'Electrostatic fields are conservative (∮E·dr = 0), so the line integral between any two points depends strictly on endpoints', 'المجالات الكهروستاتيكية محافظة فينعدم تكاملها المغلق ويعتمد فرق الجهد على البداية والنهاية فقط', [['A longer curved path between two plates gives larger potential difference', 'المسار الأطول يعطي فرق جهد أكبر'], ['Induced Faraday electric fields satisfy ∮E·dr = 0 everywhere', 'تحقق المجالات الحثية تكاملاً مغلقاً صفرياً'], ['Moving a charge around a closed loop in a static field creates net energy', 'التحرك في مسار مغلق يخلق طاقة صافية']]],
    ['Reference-point choice for infinite cylindrical/planar V', 'اختيار نقطة مرجعية للجهد في التوزيعات اللانهائية', 'Infinite lines and sheets carry infinite total charge so V cannot be set to zero at r = ∞; instead choose a finite reference r0 giving V(r) = -(λ/2πε₀)ln(r/r0)', 'لأن شحنة السلك اللانهائي لا نهائية نختار مرجعاً محدوداً r0 فينتج جهد لوغاريتمي', [['Electric potential of an infinite charged wire equals zero at infinity', 'جهد سلك لا نهائي يساوي صفراً في اللانهاية'], ['Potential around a line charge varies as 1/r', 'يتغير جهد سلك مشحون كـ 1/r'], ['Shifting V by a constant changes the electric field E', 'إضافة ثابت للجهد تغير المجال الكهربائي']]],
    ['Multi-particle assembly potential energy Σ_{i<j} k q_i q_j / r_{ij}', 'طاقة التجميع الكهربائية لعدة شحنات نقطية', 'Total electrostatic energy sums over every unique pair once (no double counting); bringing a neutral assembly together costs zero net work if positive and negative pairs cancel', 'تُجمع طاقة التجميع على كل زوج فريد مرة واحدة دون تكرار', [['Double counting every pair gives exact assembly energy', 'العد المزدوج لكل زوج يعطي الطاقة الصحيحة'], ['Self-energy of a single point charge in empty space is finite and nonzero', 'طاقة وضع شحنة مفردة في الفراغ تساوي kq²'], ['External work to assemble three positive charges is negative', 'شغل تجميع ثلاث شحنات موجبة سالب']]],
    ['Relativistic-free energy conservation in electrostatic accelerators', 'حفظ الطاقة الميكانيكية في مسرّعات الشحنات الساكنة', 'When two free charges repel from rest, both momentum (m1v1 = m2v2) and energy (K1 + K2 = -ΔU) are conserved, giving the lighter particle the larger share of kinetic energy', 'عند تنافر شحنتين حرتين يُحفظ الزخم والطاقة معاً فتحصل الجسيمة الأخف على النصيب الأكبر من الطاقة الحركية', [['Both repelling unequal masses gain equal final kinetic energy', 'تكتسب الكتلتان غير المتساويتين الطاقة الحركية نفسها'], ['The heavier particle leaves with higher speed after mutual repulsion', 'تتحرك الجسيمة الأثقل بسرعة أكبر'], ['Final speeds depend on the exact trajectory shape between static plates', 'تعتمد السرعة النهائية على شكل المسار']]],
  ],
  'apphyscem-u4': [
    ['Deriving C = Q/ΔV for cylindrical & spherical geometries', 'اشتقاق السعة الكهربائية للمكثفات الأسطوانية والكروية', 'Assume ±Q, find E(r) by Gauss law, integrate ΔV = -∫E·dr between conductors, and divide Q/ΔV; capacitance depends purely on geometry and κ', 'نفرض شحنة ونحسب المجال بغاوس ونكامل الجهد ثم نقسم الشحنة على الجهد، وتعتمد السعة على الهندسة والعازل فقط', [['Capacitance depends proportionally on the battery voltage connected', 'تعتمد السعة على جهد البطارية الموصلة'], ['Doubling charge Q on a spherical capacitor doubles its capacitance C', 'مضاعفة الشحنة تضاعف السعة'], ['Coaxial cable capacitance scales linearly with outer radius b', 'تتناسب سعة الكابل المحوري خطياً مع b']]],
    ['Bound surface polarization charge σ_b = σ_f(1 - 1/κ)', 'كثافة الشحنة المستقطبة المقيدة على سطح العازل', 'Bound dipole charges on the dielectric faces oppose free plate charges, reducing internal field E = E0/κ while never fully canceling it for finite κ', 'تعاكس الشحنات المقيدة على وجهي العازل شحنة اللوحين الحرة فتخفض المجال الداخلي بنسبة 1/κ', [['Bound dielectric charges exceed free plate charges in magnitude', 'تفوق الشحنات المقيدة الشحنات الحرة مقداراً'], ['Free electrons flow across an ideal dielectric from plate to plate', 'تتدفق الإلكترونات الحرة عبر العازل المثالي'], ['Dielectric constant κ is always smaller than 1 for real insulators', 'ثابت العزل أصغر من 1 دائماً']]],
    ['Energy loss during capacitor charge-sharing', 'تبدد الطاقة الكهربائية عند تقاسم الشحنة بين مكثفين', 'Connecting a charged capacitor to an uncharged one conserves total charge Q but strictly LOSES electrostatic energy as Joule heat and radiation in the connecting wires', 'يحفظ توصيل مكثف مشحون بفارغ الشحنة الكلية لكنه يبدد جزءاً من الطاقة الكهربائية كحرارة في الأسلاك', [['Electrostatic energy stays 100% conserved when sharing charge with an empty capacitor', 'تُحفظ الطاقة بنسبة 100% عند تقاسم الشحنة'], ['Total charge drops by half during parallel capacitor sharing', 'تنخفض الشحنة الكلية للنصف'], ['Zero-resistance ideal wires eliminate all energy loss without radiating', 'الأسلاك عديمة المقاومة تحفظ كل الطاقة بلا إشعاع']]],
    ['Attraction force pulling a dielectric slab into a capacitor', 'قوة الجذب التي تسحب شريحة العازل داخل المكثف', 'Fringing fields pull an uncharged dielectric inward into both isolated (dU/dx < 0) and battery-connected capacitors, lowering total system free energy', 'تسحب المجالات الطرفية شريحة العازل إلى داخل المكثف في حالتي العزل والاتصال بالبطارية', [['Capacitor plates forcefully expel inserted dielectric slabs', 'تطرد ألواح المكثف شريحة العازل للخارج'], ['Force on a dielectric slab is zero when battery voltage is fixed', 'القوة على العازل صفر مع البطارية المتصلة'], ['Electric field energy density vanishes inside polarizable dielectrics', 'تنعدم كثافة الطاقة داخل العازل']]],
    ['Conducting slab inserted between capacitor plates', 'إدخال لوح موصل غير مشحون بين لوحي مكثف', 'Inserting an uncharged metal slab of thickness t reduces effective air gap to (d - t), raising capacitance C = ε₀A/(d - t) regardless of where the slab sits', 'يقلص لوح موصل بسمك t الفجوة الفعالة إلى d-t فيرفع السعة بغض النظر عن موضعه بين اللوحين', [['Inserting a metal slab decreases capacitance by blocking electric field', 'إدخال لوح معدني يقلل السعة'], ['Capacitance depends sharply on whether the metal slab sits near top or bottom', 'تعتمد السعة على موقع اللوح المعدني'], ['Touching one plate with a thin metal slab shorts out capacitance to zero', 'ملامسة لوح واحد تصفر السعة']]],
    ['Dielectric breakdown strength vs dielectric constant', 'شدة الانهيار الكهربائي للعازل مقابل ثابت العزل', 'Dielectric constant κ multiplies capacitance while dielectric strength E_max sets the maximum operating voltage V_max = E_max d before sparking', 'يضاعف ثابت العزل السعة بينما تحدد شدة الانهيار أقصى جهد تشغيل آمن قبل الشرارة', [['Higher dielectric constant always lowers maximum breakdown voltage', 'ثابت العزل الأعلى يخفض جهد الانهيار دائماً'], ['Dielectric strength has units of farads per meter', 'وحدة شدة الانهيار هي فاراد/متر'], ['Thinning the gap raises maximum breakdown voltage at fixed E_max', 'تضييق الفجوة يرفع جهد الانهيار']]],
    ['Spatial field energy integral U = ∫(½ε₀E²) dV', 'التكامل الحجمي لطاقة المجال الكهربائي', 'Integrating energy density u_E = ½ε₀E² over all space reproduces exact capacitor energy Q²/(2C), confirming energy resides physically in the electric field', 'يعيد تكامل كثافة طاقة المجال عبر الفضاء القيمة الدقيقة لطاقة المكثف مما يثبت أن الطاقة تسكن المجال', [['Electrostatic energy resides exclusively inside metal wires', 'تتركز الطاقة داخل أسلاك التوصيل فقط'], ['Doubling electric field doubles energy density u_E', 'مضاعفة المجال تضاعف كثافة الطاقة'], ['Energy density in a dielectric equals ½ε₀E²/κ', 'كثافة الطاقة في عازل تساوي نصف ε₀E²/κ']]],
    ['Series vs parallel partial dielectric fills', 'تقسيم العازل على التوالي مقابل التوازي', 'Vertical side-by-side slabs share identical voltage ΔV (parallel capacitors), whereas horizontal stacked layers share identical surface charge density σ (series capacitors)', 'الألواح المتجاورة تشترك في الجهد (توازي) بينما الطبقات المتراصة تشترك في الشحنة (توالي)', [['Stacked horizontal dielectric layers combine in parallel', 'تُجمع طبقات العازل المتراصة على التوازي'], ['Side-by-side dielectric slabs always carry equal free charge density σ', 'تحمل الألواح المتجاورة كثافة الشحنة الحرة نفسها'], ['Replacing air with two different dielectrics always leaves C unchanged', 'تُبقي العوازل السعة ثابتة']]],
  ],
  'apphyscem-u5': [
    ['RC charging & discharging differential equation solutions', 'حلول المعادلة التفاضلية لدائرة الشحن والتفريغ RC', 'Solving ε - IR - q/C = 0 yields q(t) = Cε(1 - e^(-t/RC)) and I(t) = (ε/R)e^(-t/RC), with capacitor voltage rising asymptotically while current decays exponentially', 'يعطي حل معادلة RC نمواً أسياً للشحنة والجهد واضمحلالاً أسياً للتيار بثابت زمني RC', [['Charging current increases exponentially toward ε/R as t -> ∞', 'يزداد تيار الشحن أسياً مع الزمن'], ['Capacitor reaches 100% full charge at t = 1 τ', 'يشحن المكثف 100% بعد ثابت زمني واحد'], ['During discharging, voltage and current decay with different time constants', 'تضمحل الشحنة والتيار بثوابت زمنية مختلفة']]],
    ['Multi-resistor Thévenin time constant τ = R_th C', 'الثابت الزمني الفعال بمقاومة ثيفينين المكافئة', 'In complex resistor-capacitor networks, turn off ideal voltage sources (replace by wires) to find equivalent R_th seen across the capacitor terminals so τ = R_th C', 'في الدوائر المركبة نُقصِر مصادر الجهد لحساب المقاومة المكافئة عبر طرفي المكثف فيكون الثابت الزمني R_th C', [['Only the resistor directly touching the battery enters the RC time constant', 'تدخل المقاومة المجاورة للبطارية فقط في الثابت الزمني'], ['Opening a switch leaves all parallel branches in the discharging time constant', 'تبقى الفروع المفصولة ضمن ثابت التفريغ'], ['Charging and discharging through different branches always share equal τ', 'يتساوى ثابت الشحن والتفريغ دائماً رغم اختلاف المسار']]],
    ['50% energy efficiency of constant-voltage RC charging', 'كفاءة الطاقة 50% عند شحن مكثف من مصدر جهد ثابت', 'Regardless of resistance value R (small or huge), charging an empty capacitor from a constant-voltage battery always dissipates exactly ½CV² as heat in R and stores ½CV² in C', 'بغض النظر عن قيمة المقاومة يُبدَّد بالضبط نصف طاقة البطارية حرارةً في المقاومة ويُخزن النصف في المكثف', [['Using a much smaller resistor cuts total heat lost during charging to nearly zero', 'استخدام مقاومة أصغر يلغي الحرارة المبددة تقريباً'], ['Doubling resistance doubles the total heat dissipated during full charging', 'مضاعفة المقاومة تضاعف الحرارة المبددة'], ['100% of battery work enters the capacitor electric field', 'يدخل 100% من شغل البطارية إلى المكثف']]],
    ['Steady-state charge conservation across series wire junctions', 'ثبات التيار في المقطع المتغير وحفظ الشحنة المستقرة', 'In steady DC flow through a tapered wire, total current I is uniform along the length, so narrower cross-sections have higher J = I/A, higher E = ρJ, and faster electron drift velocity v_d', 'في سلك متضيق يبقى التيار I ثابتاً فتزداد كثافة التيار والمجال وسرعة الانسياق في المقطع الأضيق', [['Current I is larger in the wider section of a series tapered wire', 'التيار أكبر في المقطع الأعرض'], ['Drift velocity slows down inside a narrower constriction', 'تبطئ سرعة الانسياق في التضيق'], ['Electric field inside a steady current-carrying resistor is zero', 'ينعدم المجال الكهربائي داخل مقاومة يمر بها تيار']]],
    ['Radial leakage resistance of cylindrical & spherical shells', 'المقاومة الشعاعية لغلاف أسطواني أو كروي موصل', 'Integrating cylindrical shells dR = ρ dr/(2πrL) gives R = (ρ/2πL)ln(b/a), and spherical shells dR = ρ dr/(4πr²) give R = (ρ/4π)(1/a - 1/b)', 'تكامل قشرات المقاومة المتسلسلة يعطي مقاومة لوغاريتمية للأسطوانة ومقلوب أنصاف الأقطار للكرة', [['Radial resistance of a thick shell equals ρ(b-a)/(4πb²)', 'تُحسب المقاومة الشعاعية بأكبر مساحة فقط'], ['Doubling shell length L doubles radial leakage resistance of a coaxial cable', 'مضاعفة طول الكابل تضاعف المقاومة الشعاعية'], ['Resistivity ρ depends on wire geometry rather than material', 'تعتمد المقاومية النوعية على شكل السلك']]],
    ['Kirchhoff loop matrix equations for multi-battery circuits', 'معادلات كيرشوف للدوائر متعددة البطاريات', 'Multi-battery networks that cannot reduce by series-parallel rules are solved systematically via independent junction equations and closed-loop voltage equations', 'تُحل الشبكات متعددة البطاريات غير القابلة للاختزال عبر معادلات الوصلات والحلقات المغلقة لكيرشوف', [['Series-parallel formulas reduce every possible multi-battery bridge circuit', 'تختزل قوانين التوالي والتوازي كل جسر متعدد البطاريات'], ['Guessing a branch current backward ruins Kirchhoff equations', 'فرض اتجاه تيار خاطئ يفسد معادلات كيرشوف'], ['A battery being charged has terminal voltage lower than its emf', 'البطارية أثناء الشحن جهدها الطرفي أقل من قوتها الدافعة']]],
    ['Temperature dependence of metallic vs semiconductor resistivity', 'تأثير الحرارة على مقاومية الفلزات مقابل أشباه الموصلات', 'Heating metals increases lattice phonon collisions (raising ρ), whereas heating semiconductors liberates more charge carriers (lowering ρ)', 'رفع الحرارة يزيد مقاومية الفلزات بسبب تصادمات الشبكة بينما يخفض مقاومية أشباه الموصلات بزيادة حاملات الشحنة', [['Metals become better conductors as temperature rises', 'تتحسن موصلية الفلزات بالتسخين'], ['Semiconductors increase resistance steeply when warmed', 'تزداد مقاومة أشباه الموصلات بالتسخين'], ['Superconductors retain small linear resistance below Tc', 'تحتفظ الموصلات الفائقة بمقاومة صغيرة تحت الحرارة الحرجة']]],
    ['Linearized ln(I) vs t plot for RC time-constant extraction', 'استخراج الثابت الزمني RC من خطية لوغاريتم التيار', 'Taking the natural log of I(t) = I0 e^(-t/τ) gives ln(I) = ln(I0) - t/τ, a straight line of slope -1/τ', 'رسم اللوغاريتم الطبيعي للتيار مقابل الزمن يعطي خطاً مستقيماً ميله يساوي سالب مقلوب الثابت الزمني', [['Plotting I vs t directly yields a straight line of slope -1/τ', 'رسم التيار مقابل الزمن مباشرة خط مستقيم'], ['Slope of ln(I) vs t equals +RC', 'ميل لوغاريتم التيار يساوي +RC'], ['Vertical intercept of ln(I) vs t equals -1/RC', 'التقاطع الصادي يساوي -1/RC']]],
  ],
  'apphyscem-u6': [
    ['Biot-Savart law dB = (μ₀/4π)(I dl × r̂)/r²', 'قانون بيو-سافار للمجال المغناطيسي لعنصر تيار', 'Biot-Savart integrates vector cross products along arbitrary wire shapes (circular arcs, finite segments, on-axis loops), vanishing along the line of a straight wire segment', 'يكامل بيو-سافار الضرب الاتجاهي على أي مسار سلكي وينعدم إسهام السلك على امتداد خطه المستقيم', [['Straight wire segments produce strong fields along their own axis', 'تنتج الأسلاك المستقيمة مجالاً قوياً على امتداد محورها'], ['Biot-Savart decays as 1/r³ for an infinite straight wire', 'يتناقص مجال سلك لا نهائي كـ 1/r³'], ['Field of a circular arc is independent of its central angle θ', 'لا يعتمد مجال القوس الدائري على زاويته المركزية']]],
    ['Ampère law inside nonuniform current density J(r) ∝ r^n', 'قانون أمبير داخل سلك ذي كثافة تيار غير منتظمة', 'For J(r) = α r^n, enclosed current ∫J·2πr dr scales as r^(n+2), so Ampère law yields interior magnetic field B(r) ∝ r^(n+1)', 'لكثافة تيار تتناسب مع r^n يتناسب التيار المحصور مع r^(n+2) فيتناسب المجال الداخلي مع r^(n+1)', [['Inside a uniform current wire, B(r) decreases as 1/r toward the surface', 'يتناقص المجال داخل سلك منتظم نحو السطح'], ['Outside a cylindrical wire, B(r) depends on internal radial profile J(r)', 'خارج السلك يعتمد المجال على تفاصيل توزيع J(r)'], ['Magnetic field at the exact center of a uniform wire is maximum', 'يبلغ المجال ذروته عند مركز السلك']]],
    ['Zero magnetic field outside an ideal solenoid & toroid', 'انعدام المجال المغناطيسي خارج ملف لولبي وتورويد مثاليين', 'In an ideal infinite solenoid and ideal toroid, Ampère law gives zero enclosed net current outside the windings (and zero inside the toroid hole), confining B inside the core', 'يحصر الملف اللولبي الطويل والتورويد المثالي المجال المغناطيسي داخلهما وينعدم خارجهما', [['Magnetic field inside a toroid is completely uniform across core radius r', 'المجال داخل التورويد منتظم تماماً ولا يعتمد على r'], ['An ideal toroid produces a strong 1/r field inside its central empty hole', 'ينتج التورويد مجالاً قوياً في فجوته المركزية'], ['Solenoid external field equals half its internal field', 'المجال خارج الملف اللولبي يساوي نصف الداخلي']]],
    ['Cyclotron period T = 2πm/(qB) speed independence', 'استقلال الزمن الدوري للسيكلوترون عن سرعة الجسيم', 'Because orbital radius r = mv/(qB) grows linearly with speed v, faster non-relativistic ions travel larger circles in the exact same cyclotron period T = 2πm/(qB)', 'بما أن نصف القطر يتناسب طردياً مع السرعة فإن الزمن الدوري للسيكلوترون مستقل تماماً عن سرعة الجسيم', [['Faster protons complete circular cyclotron orbits in half the time', 'تُكمل البروتونات الأسرع الدورة في نصف الزمن'], ['Helical motion occurs when velocity is strictly perpendicular to B', 'تحدث الحركة اللولبية عند التعامد التام مع B'], ['Doubling B doubles the orbital radius at fixed speed', 'مضاعفة المجال تضاعف نصف القطر']]],
    ['Hall effect determination of charge-carrier sign', 'تأثير هول وتحديد إشارة حاملات الشحنة', 'Magnetic deflection pushes drifting carriers to one side of a strip until transverse Hall electric field balances qE_H = qv_d B; Hall voltage polarity reveals whether carriers are positive or negative', 'يدفع المجال المغناطيسي حاملات الشحنة لأحد الجانبين حتى يتوازن مجال هول مع القوة المغناطيسية فتكشف القطبية إشارة الحاملات', [['Hall voltage has identical sign for positive holes and negative electrons', 'إشارة جهد هول متطابقة للشحنات الموجبة والسالبة'], ['Hall effect occurs even with zero magnetic field', 'يحدث تأثير هول دون مجال مغناطيسي'], ['Stronger current reduces the transverse Hall voltage', 'التيار الأكبر يخفض جهد هول']]],
    ['Magnetic torque τ = μ × B & potential energy U = -μ·B', 'العزم المغناطيسي وطاقة الوضع لحلقة تيار', 'A current loop in a uniform magnetic field experiences zero net force but feels torque τ = μ × B tending to align its dipole normal μ parallel to B (minimum U = -μB)', 'تتعرض حلقة تيار في مجال منتظم لعزم يديرها لمحاذاة عزمها المغناطيسي مع المجال دون قوة انتقالية صافية', [['A planar coil feels maximum torque when its normal μ is parallel to B', 'يبلغ العزم أقصاه عندما يوازي عمودي الحلقة المجال'], ['Uniform magnetic fields pull current loops translationally sideways', 'يسحب المجال المنتظم الحلقة جانبياً'], ['Magnetic dipole moment points parallel to the current wire plane', 'يشير العزم المغناطيسي داخل مستوى الحلقة']]],
    ['Infinite current sheet magnetic field B = ½μ₀K', 'المجال المغناطيسي المنتظم لصفيحة تيار لا نهائية', 'Applying a rectangular Amperian loop straddling an infinite surface current sheet K yields a uniform distance-independent field B = ½μ₀K reversing direction across the sheet', 'يعطي تطبيق حلقة أمبير حول صفيحة تيار لا نهائية مجالاً منتظماً لا يعتمد على البعد ويعكس اتجاهه على الجانبين', [['Current sheet magnetic field decays as 1/z away from the sheet', 'يتناقص مجال صفيحة التيار كـ 1/z'], ['Field points perpendicular to the sheet surface', 'يتجه المجال عمودياً على الصفيحة'], ['Magnetic field has the same direction on both sides of a current sheet', 'اتجاه المجال واحد على جانبي الصفيحة']]],
    ['Gauss law for magnetism ∮B·dA = 0', 'قانون غاوس للمغناطيسية وانعدام التدفق المغناطيسي المغلق', 'Because isolated magnetic monopoles do not exist, total magnetic flux through ANY closed 3D surface is identically zero', 'بسبب عدم وجود أقطاب مغناطيسية منفردة فإن التدفق المغناطيسي الكلي عبر أي سطح مغلق يساوي صفراً دائماً', [['Enclosing the north end of a bar magnet yields positive closed magnetic flux', 'إحاطة القطب الشمالي تعطي تدفقاً مغلقاً موجباً'], ['∮B·dA equals μ₀ I_enc for closed surfaces', 'يساوي التدفق المغلق μ₀ I_enc'], ['Magnetic field lines originate on protons', 'تبدأ خطوط المجال المغناطيسي من البروتونات']]],
  ],
  'apphyscem-u7': [
    ['Non-conservative Faraday electric field ∮E·dr = -dΦB/dt', 'المجال الكهربائي الحثي غير المحافظ لفاراداي', 'A time-varying magnetic field induces closed circular electric field loops with nonzero closed-path circulation ∮E·dr ≠ 0, so a unique scalar electric potential V CANNOT be defined', 'يولّد تغير المجال المغناطيسي حلقات مجال كهربائي مغلقة غير محافظة لا يمكن تعريف جهد قياسي وحيد لها', [['Induced Faraday electric fields are strictly conservative with ∮E·dr = 0', 'المجال الكهربائي المستحث محافظ دائماً'], ['No electric field exists in empty space around a ramping solenoid without a wire', 'لا يوجد مجال كهربائي مستحث دون سلك نحاسي'], ['Outside a ramping solenoid, induced E increases linearly with radius r', 'خارج الملف اللولبي يزداد المجال المستحث خطياً مع r']]],
    ['RL circuit switch-closing & opening transient limits', 'حدود دائرة RL عند إغلاق وفتح المفتاح', 'Because inductors oppose sudden current jumps (L dI/dt), an inductor acts like an open circuit (I = 0) right at t = 0+ and like a zero-resistance ideal wire at steady state (t -> ∞)', 'يقاوم الملف التغير المفاجئ للتيار فيتصرف كدائرة مفتوحة لحظة الإغلاق وكسلك عديم المقاومة عند الاستقرار', [['Inductor current jumps instantaneously to ε/R at t = 0+', 'يقفز تيار الملف فوراً إلى ε/R'], ['At steady state, an ideal inductor drops the full battery voltage ε', 'عند الاستقرار يسقط كامل جهد البطارية على الملف'], ['Doubling resistance R doubles the RL time constant τ = L/R', 'مضاعفة المقاومة تضاعف الثابت الزمني RL']]],
    ['Eddy current magnetic braking & Joule energy conversion', 'التيارات الدوامية والكبح المغناطيسي وتحول الطاقة', 'A solid conducting plate entering or leaving a magnetic field generates opposing eddy currents that brake motion and convert mechanical energy into thermal Joule heat; slotting the plate weakens braking', 'تولّد الصفيحة الموصلة تيارات دوامية تكبح حركتها وتحول طاقتها لحرارة، وتقطيع الصفيحة بشقوق يضعف الكبح', [['Eddy currents accelerate a copper pendulum swinging into a magnet', 'تسرّع التيارات الدوامية البندول النحاسي'], ['Cutting vertical slots in a metal plate strengthens eddy-current braking', 'تقطيع الصفيحة بشقوق يقوي الكبح'], ['Moving a flat plate completely inside a vast uniform B-field generates strong braking', 'الحركة بالكامل داخل مجال منتظم تولد كبحاً قوياً']]],
    ['Self-inductance solenoid geometry L = μ₀n²Al', 'المحاثة الذاتية الهندسية للملف اللولبي', 'Self-inductance L = NΦB/I = μ₀N²A/l depends purely on coil geometry and core permeability, quadrupling when total turns N double at fixed length', 'تعتمد المحاثة الذاتية على الهندسة وقلب الملف فقط وتتضاعف 4 مرات عند مضاعفة عدد اللفات بثبات الطول', [['Inductance L depends linearly on the current I flowing through the solenoid', 'تعتمد المحاثة خطياً على شدة التيار'], ['Doubling turns N at fixed length doubles self-inductance L', 'مضاعفة اللفات تضاعف المحاثة مرتين فقط'], ['Inserting an iron core lowers solenoid self-inductance', 'إدخال قلب حديدي يخفض المحاثة']]],
    ['Inductive voltage spike upon abruptly breaking an RL loop', 'قفزة الجهد العالية عند فتح دائرة ملف فجأة', 'Opening a switch carrying large inductor current forces huge |dI/dt|, generating a massive self-induced emf capable of arcing across switch contacts unless a flyback diode/resistor path exists', 'يسبب قطع تيار ملف فجأة معدل تغير هائل للتيار فتتولد قوة دافعة ضخمة قد تحدث شرارة ما لم يوجد مسار تفريغ', [['Opening a switch drops inductor voltage immediately to zero', 'فتح المفتاح يصفر جهد الملف فوراً'], ['Inductor current reverses sign immediately upon opening a switch', 'يعكس التيار اتجاهه فوراً عند فتح المفتاح'], ['Energy stored in an inductor vanishes without heating or sparking', 'تختفي طاقة الملف دون حرارة أو شرارة']]],
    ['Motional emf power balance F_pull v = I²R', 'توازن القدرة الميكانيكية والكهربائية في قضيب فاراداي', 'Pulling a sliding rail bar at constant speed v requires external mechanical power F_ext v = B²L²v²/R, matching exact Joule dissipation I²R in the circuit resistor', 'تساوي القدرة الميكانيكية المبذولة لسحب القضيب بسرعة ثابتة تماماً القدرة الحرارية المبددة في مقاومة الدائرة', [['Zero external force is required to pull a bar at constant speed through B', 'لا تلزم قوة خارجية لسحب القضيب بسرعة ثابتة'], ['Mechanical power input exceeds electrical heat dissipation by a factor of 2', 'القدرة الميكانيكية ضعف الحرارية'], ['Doubling bar speed v doubles Joule power dissipation', 'مضاعفة السرعة تضاعف القدرة مرتين فقط']]],
    ['Magnetic flux integration near a straight current wire', 'تكامل التدفق المغناطيسي في حلقة بجوار سلك طويل', 'Because B(r) = μ₀I/(2πr) is nonuniform across a nearby rectangular loop, flux requires integrating ΦB = (μ₀Ih/2π)ln((a+w)/a)', 'لتغير المجال مع 1/r نكامل التدفق عبر الحلقة المستطيلة فنحصل على علاقة لوغاريتمية', [['Flux through a loop beside a wire equals B_center × Area exactly', 'التدفق يساوي مجال المركز في المساحة تماماً'], ['Moving the loop parallel to the long wire induces a strong current', 'تحريك الحلقة بموازاة السلك يولد تياراً قوياً'], ['Pulling the loop farther from the wire keeps enclosed flux constant', 'إبعاد الحلقة يبقي التدفق ثابتاً']]],
    ['Magnetic energy density integral U_B = ∫(B²/2μ₀) dV', 'التكامل الحجمي لطاقة المجال المغناطيسي', 'Integrating u_B = B²/(2μ₀) across a solenoid volume yields ½LI², confirming inductive energy is stored in the magnetic field', 'يعيد تكامل كثافة الطاقة المغناطيسية عبر حجم الملف القيمة الدقيقة ½LI²', [['Magnetic energy density scales linearly with B', 'تتناسب كثافة الطاقة المغناطيسية خطياً مع B'], ['Magnetic field stores zero energy in empty vacuum', 'لا يخزن المجال المغناطيسي طاقة في الفراغ'], ['Doubling current I doubles magnetic energy stored in an inductor', 'مضاعفة التيار تضاعف الطاقة المخزنة مرتين فقط']]],
  ],
  'apphyscem-u8': [
    ['LC harmonic oscillator ODE d²q/dt² + (1/LC)q = 0', 'المعادلة التفاضلية التوافقية لدائرة LC', 'Kirchhoff loop equation L d²q/dt² + q/C = 0 is mathematically identical to a mechanical mass-spring SHM oscillator with L analogous to mass m and 1/C analogous to stiffness k', 'تتطابق معادلة دائرة LC رياضياً مع مهتز الكتلة والنابض حيث تناظر المحاثة الكتلة ومقلوب السعة ثابت النابض', [['Charge q and current I in an LC circuit peak simultaneously', 'تبلغ الشحنة والتيار ذروتهما في اللحظة نفسها'], ['Doubling both L and C leaves oscillation period unchanged', 'مضاعفة L وC معاً تبقي الزمن الدوري ثابتاً'], ['Inductance L plays the role of spring stiffness k', 'تناظر المحاثة ثابت النابض لا الكتلة']]],
    ['Maxwell displacement current completion of Ampère law', 'إضافة تيار الإزاحة لإتمام قانون أمبير-ماكسويل', 'Adding μ₀ε₀ dΦE/dt to Ampère law resolves the charging-capacitor surface paradox and establishes that changing electric fields generate magnetic fields', 'حلّ تيار الإزاحة مفارقة سطح المكثف وأثبت أن تغير المجال الكهربائي يولّد مجالاً مغناطيسياً', [['Displacement current consists of actual electrons jumping through vacuum', 'تيار الإزاحة إلكترونات حقيقية تقفز عبر الفراغ'], ['Inside a charging circular capacitor gap, B = 0 everywhere', 'ينعدم المجال المغناطيسي داخل فجوة مكثف يُشحن'], ['Maxwell added displacement current to Gauss law for magnetism', 'أضاف ماكسويل تيار الإزاحة لقانون غاوس للمغناطيسية']]],
    ['Four Maxwell equations & vacuum wave speed c = 1/√(μ₀ε₀)', 'معادلات ماكسويل الأربع وسرعة الضوء الكهرومغناطيسي', 'Coupling Faraday law and Ampère-Maxwell law in charge-free vacuum yields the electromagnetic wave equation propagating at speed c = 1/√(μ₀ε₀)', 'يؤدي اقتران فاراداي وأمبير-ماكسويل في الفراغ لمعادلة موجة كهرومغناطيسية تنتشر بسرعة c = 1/√(μ₀ε₀)', [['Maxwell equations predict electromagnetic waves require an elastic ether', 'تتطلب معادلات ماكسويل وسطاً مادياً للضوء'], ['E and B fields in a plane EM wave oscillate 90° out of phase in time', 'يتأخر المجال المغناطيسي بزاوية 90 درجة زمنياً عن الكهربائي'], ['E and B are parallel to each other in a vacuum electromagnetic wave', 'يتوازى المجالان الكهربائي والمغناطيسي في الموجة']]],
    ['Poynting vector S = (1/μ₀)(E × B) energy propagation', 'متجه بوينتنج واتجاه تدفق الطاقة الكهرومغناطيسية', 'The Poynting vector points in the direction of wave propagation (E × B) and measures instantaneous electromagnetic power flux in W/m²', 'يشير متجه بوينتنج في اتجاه انتشار الموجة ويقيس شدة تدفق الطاقة الكهرومغناطيسية بالواط لكل متر مربع', [['Electromagnetic waves carry energy exclusively inside their electric field', 'تحمل الموجة الطاقة في مجالها الكهربائي فقط'], ['Poynting vector points along the electric field E', 'يشير متجه بوينتنج بموازاة المجال الكهربائي'], ['Radiation pressure is zero because photons have zero rest mass', 'ضغط الإشعاع صفر لأن الفوتونات بلا كتلة سكون']]],
    ['Mutual inductance reciprocity M_12 = M_21', 'تبادلية الحث المتبادل بين ملفين مترابطين', 'Mutual inductance depends strictly on coil geometries and relative orientation, satisfying exact symmetry M_12 = M_21 even when the two coils differ dramatically in size', 'يعتمد الحث المتبادل على الهندسة والاتجاه ويحقق التناظر التام M12 = M21 حتى لو اختلف حجما الملفين بشدة', [['The larger coil always has larger mutual inductance M on the smaller coil', 'للملف الأكبر حث متبادل أكبر على الأصغر'], ['Rotating two coils perpendicular to each other maximizes mutual inductance', 'تعامد الملفين يعظّم الحث المتبادل'], ['Mutual inductance depends on primary AC frequency', 'يعتمد الحث المتبادل على تردد التيار']]],
    ['RLC damped electrical oscillation regimes', 'أنظمة الاهتزاز المخمد في دائرة RLC', 'Adding resistance R dissipates energy as I²R heat, producing underdamped decay when R < 2√(L/C) and critical damping at R_c = 2√(L/C)', 'تبدد المقاومة طاقة الدائرة كحرارة فيحدث التخميد الحرج عند R = 2√(L/C)', [['Resistance increases the oscillation frequency of an RLC circuit', 'ترفع المقاومة تردد اهتزاز RLC'], ['Zero resistance produces overdamped exponential decay', 'المقاومة الصفرية تعطي تخميداً فوق الحرج'], ['Total energy in an RLC circuit with R > 0 stays constant', 'تبقى الطاقة الكلية ثابتة عند وجود مقاومة']]],
    ['Induced magnetic field inside a charging circular capacitor', 'المجال المغناطيسي الدائري داخل فجوة مكثف دائري يُشحن', 'Inside radius r < R of a charging circular parallel-plate capacitor, displacement current scales as r² so B(r) increases linearly with r, then falls as 1/r outside r > R', 'داخل فجوة المكثف الدائري يتزايد المجال المغناطيسي خطياً مع r ثم يتناقص كـ 1/r خارج حافة الألواح', [['Magnetic field inside a charging capacitor gap decreases as 1/r', 'يتناقص المجال المغناطيسي داخل الفجوة كـ 1/r'], ['Magnetic field vanishes at the edge r = R of a charging capacitor', 'ينعدم المجال عند حافة اللوحين'], ['Magnetic field points axially straight from positive to negative plate', 'يشير المجال المغناطيسي محورياً بين اللوحين']]],
    ['Electromagnetic energy equipartition u_E = u_B in vacuum waves', 'تساوي كثافة الطاقة الكهربائية والمغناطيسية في موجة الفراغ', 'Because E = cB in a vacuum plane wave, electric energy density ½ε₀E² equals magnetic energy density B²/(2μ₀) at every point and instant', 'لأن E = cB في موجة الفراغ فإن كثافة الطاقة الكهربائية تساوي تماماً كثافة الطاقة المغناطيسية في كل لحظة', [['Electric field carries 99% of a light wave energy', 'يحمل المجال الكهربائي 99% من طاقة الضوء'], ['Doubling wave amplitude E0 doubles average intensity', 'مضاعفة السعة تضاعف الشدة مرتين فقط'], ['Magnetic energy density exceeds electric energy density in vacuum waves', 'كثافة الطاقة المغناطيسية أكبر في الفراغ']]],
  ],
};

function buildPhysCemFrqs(chId) {
  const u = Number(chId.replace('apphyscem-u', ''));
  const [sEn, sAr] = SYS[u - 1];
  const kRod = 2 + u * 2; const Qrod = 2 * kRod;
  const qCav = 4 + u * 2; const qSh = 6; const qOut = qCav + qSh;
  const aPot = 2 + u; const Ex2 = -4 * aPot;
  const C0 = 4 + u * 2; const U0 = 0.5 * C0 * 100;
  const emf = 20 + u * 5; const R = 5; const I0 = emf / R;
  const Itot = 8 + u * 4; const Ienc = Itot / 4;
  const cFlux = 2 + u; const emf3 = 6 * cFlux;
  const Lh = 2; const Cf = 2; const V0 = 6 + u * 2;

  const labs = [
    ['Coulomb Integration Electrostatics Bay', 'مختبر تكامل كولوم'],
    ['Gauss Symmetry & Concentric Shell Lab', 'مختبر غاوس والقشرات'],
    ['Potential Gradient & Equipotential Suite', 'جناح تدرج الجهد'],
    ['Coaxial & Dielectric Capacitor Bench', 'منصة المكثفات والعوازل'],
    ['RC Transient Differential Lab', 'مختبر دوائر RC العابرة'],
    ['Biot-Savart & Ampère Magnetics Bay', 'مختبر بيو-سافار وأمبير'],
    ['Faraday Induction & RL Bench', 'منصة فاراداي وRL'],
    ['LC Resonance & Maxwell Wave Lab', 'مختبر LC ومعادلات ماكسويل'],
  ];
  const [labEn, labAr] = labs[u - 1];

  const raw = [
    {
      qEn: `Continuous Charged Rod Integral FRQ (Unit ${u}, ${sEn}): An insulating rod along \\(0 \\le x \\le 2\\,\\text{m}\\) carries linear charge density \\(\\lambda(x) = ${kRod}x\\,\\mu\\text{C/m}\\).`,
      qAr: `سؤال مقالي لتكامل شحنة قضيب (وحدة ${u}، ${sAr}): قضيب عازل طوله \\(2\\,\\text{m}\\) كثافة شحنته \\(${kRod}x\\,\\mu\\text{C/m}\\).`,
      solEn: `(a) \\(Q = ${Qrod}\\,\\mu\\text{C}\\). (b) Half-rod charge on \\([0,1]\\) is \\(${kRod / 2}\\,\\mu\\text{C}\\). (c) Center of charge \\(x_q = 4/3\\,\\text{m}\\).`,
      solAr: `(a) \\(${Qrod}\\). (b) \\(${kRod / 2}\\). (c) 1.33.`,
      parts: [
        makeSimplePart('(a)', 'Integrate λ(x) over [0, 2] to find total rod charge in μC.', 'كامل الكثافة لإيجاد الشحنة الكلية بالميكروكولوم.', Qrod, 3, 'numeric', 'Evaluates ∫kx dx = 2k', 'يكامل دالة الشحنة', `Obtains ${Qrod}`, `يحصل على ${Qrod}`),
        makeSimplePart('(b)', 'Compute charge contained in the left half [0, 1] in μC.', 'احسب الشحنة في النصف الأيسر.', kRod / 2, 3, 'numeric', 'Integrates from 0 to 1', 'يكامل من 0 إلى 1', `Obtains ${kRod / 2}`, `يحصل على ${kRod / 2}`),
        makeSimplePart('(c)', 'Calculate the charge-weighted centroid x_q = (∫xλdx)/Q in meters (to 2 decimals).', 'احسب مركز الشحنة بالمتر.', 1.33, 2, 'numeric', 'Evaluates (2/3)L = 4/3 = 1.33 m', 'يحسب ثلثي الطول', 'Obtains 1.33 m', 'يحصل على 1.33'),
      ],
    },
    {
      qEn: `Concentric Conducting Shell Gauss FRQ (Unit ${u}): A point charge \\(+${qCav}\\,\\mu\\text{C}\\) sits inside a hollow conducting shell carrying net charge \\(+${qSh}\\,\\mu\\text{C}\\).`,
      qAr: `سؤال مقالي لغلاف موصل كروي (وحدة ${u}): شحنة نقطية \\(+${qCav}\\,\\mu\\text{C}\\) داخل غلاف موصل شحنته الصافية \\(+${qSh}\\,\\mu\\text{C}\\).`,
      solEn: `(a) Inner wall \\(= -${qCav}\\,\\mu\\text{C}\\). (b) Outer wall \\(= +${qOut}\\,\\mu\\text{C}\\). (c) Field inside metal wall = 0.`,
      solAr: `(a) \\(-${qCav}\\). (b) \\(${qOut}\\). (c) صفر.`,
      parts: [
        makeSimplePart('(a)', 'Determine the signed charge induced on the inner shell surface (in μC).', 'حدد الشحنة المستحثة على السطح الداخلي.', -qCav, 3, 'numeric', 'Uses Gauss law with E=0 in conductor', 'يطبق قانون غاوس داخل الموصل', `Obtains -${qCav}`, `يحصل على -${qCav}`),
        makeSimplePart('(b)', 'Determine the charge residing on the outer shell surface (in μC).', 'حدد الشحنة على السطح الخارجي.', qOut, 3, 'numeric', 'Applies charge conservation q_in + q_out = q_shell', 'يطبق حفظ الشحنة', `Obtains ${qOut}`, `يحصل على ${qOut}`),
        makeSimplePart('(c)', 'State the electric field magnitude (in V/m) inside the solid conducting metal wall.', 'اذكر شدة المجال داخل جدار الموصل.', 0, 2, 'numeric', 'Static equilibrium inside conductor gives E = 0', 'المجال داخل موصل ساكن صفر', 'Obtains 0', 'يحصل على صفر'),
      ],
    },
    {
      qEn: `Potential Gradient & Work FRQ (Unit ${u}): In a region of space, electrostatic potential obeys \\(V(x) = ${aPot}x^2\\,\\text{V}\\).`,
      qAr: `سؤال مقالي لتدرج الجهد الكهربائي (وحدة ${u}): يتغير الجهد وفق \\(V(x) = ${aPot}x^2\\,\\text{V}\\).`,
      solEn: `(a) \\(E_x(2) = ${Ex2}\\,\\text{V/m}\\). (b) \\(V(2) - V(0) = ${4 * aPot}\\,\\text{V}\\). (c) Work by E on \\(+1\\,\\text{C}\\) is \\(${-4 * aPot}\\,\\text{J}\\).`,
      solAr: `(a) \\(${Ex2}\\). (b) \\(${4 * aPot}\\). (c) \\(${-4 * aPot}\\).`,
      parts: [
        makeSimplePart('(a)', 'Evaluate signed electric field Ex = -dV/dx at x = 2 m (in V/m).', 'احسب المجال الكهربائي بالإشارة عند 2 متر.', Ex2, 3, 'numeric', 'Computes -2ax at x=2', 'يفاضل الجهد بإشارة سالبة', `Obtains ${Ex2}`, `يحصل على ${Ex2}`),
        makeSimplePart('(b)', 'Compute potential difference V(2) - V(0) in volts.', 'احسب فرق الجهد بين 2 و0 متر.', 4 * aPot, 2, 'numeric', 'Evaluates a(2)^2 - 0', 'يعوض في دالة الجهد', `Obtains ${4 * aPot}`, `يحصل على ${4 * aPot}`),
        makeSimplePart('(c)', 'Calculate signed work done by the electric field moving +1 C from x = 0 to x = 2 m (in J).', 'احسب شغل المجال على شحنة 1 كولوم.', -4 * aPot, 3, 'numeric', 'Applies W_E = -q ΔV', 'يطبق W = -qΔV', `Obtains ${-4 * aPot}`, `يحصل على ${-4 * aPot}`),
      ],
    },
    {
      qEn: `Dielectric Capacitor Energy FRQ (Unit ${u}): An air capacitor (\\(C_0 = ${C0}\\,\\mu\\text{F}\\)) is charged across \\(V_0 = 10\\,\\text{V}\\), disconnected, and filled with dielectric \\(\\kappa = 2\\).`,
      qAr: `سؤال مقالي لمكثف معزول بعازل (وحدة ${u}): مكثف \\(${C0}\\,\\mu\\text{F}\\) يُشحن بـ \\(10\\,\\text{V}\\) ثم يُفصل ويُملأ بعازل \\(\\kappa = 2\\).`,
      solEn: `(a) \\(U_0 = ${U0}\\,\\mu\\text{J}\\). (b) \\(C_{\\text{new}} = ${2 * C0}\\,\\mu\\text{F}\\). (c) \\(U_{\\text{new}} = ${U0 / 2}\\,\\mu\\text{J}\\).`,
      solAr: `(a) \\(${U0}\\). (b) \\(${2 * C0}\\). (c) \\(${U0 / 2}\\).`,
      parts: [
        makeSimplePart('(a)', 'Calculate initial stored energy U0 in μJ.', 'احسب الطاقة المخزنة الابتدائية.', U0, 3, 'numeric', 'Applies 0.5 C0 V0^2', 'يطبق 0.5CV^2', `Obtains ${U0}`, `يحصل على ${U0}`),
        makeSimplePart('(b)', 'Determine new capacitance C_new in μF.', 'حدد السعة الجديدة بالميكروفاراد.', 2 * C0, 2, 'numeric', 'Multiplies C0 by κ = 2', 'يضرب السعة في ثابت العزل', `Obtains ${2 * C0}`, `يحصل على ${2 * C0}`),
        makeSimplePart('(c)', 'Compute final stored energy U_new (in μJ) after inserting κ = 2 while isolated.', 'احسب الطاقة النهائية بعد إدخال العازل.', U0 / 2, 3, 'numeric', 'Uses U_new = U0 / κ', 'يقسم الطاقة على ثابت العزل', `Obtains ${U0 / 2}`, `يحصل على ${U0 / 2}`),
      ],
    },
    {
      qEn: `RC Transient Circuit ODE FRQ (Unit ${u}): An ideal \\(${emf}\\,\\text{V}\\) battery connects at \\(t = 0\\) through \\(R = 5\\,\\Omega\\) to an empty \\(2\\,\\text{F}\\) capacitor.`,
      qAr: `سؤال مقالي لدائرة RC العابرة (وحدة ${u}): تُغلق بطارية \\(${emf}\\,\\text{V}\\) عبر \\(5\\,\\Omega\\) مع مكثف فارغ \\(2\\,\\text{F}\\).`,
      solEn: `(a) \\(I_0 = ${I0}\\,\\text{A}\\). (b) \\(\\tau = 10\\,\\text{s}\\). (c) Final charge \\(Q_\\infty = ${2 * emf}\\,\\text{C}\\).`,
      solAr: `(a) \\(${I0}\\). (b) 10. (c) \\(${2 * emf}\\).`,
      parts: [
        makeSimplePart('(a)', 'Compute initial charging current I(0+) in amperes.', 'احسب تيار الشحن الابتدائي بالأمبير.', I0, 3, 'numeric', 'Applies ε/R at t=0+', 'يطبق ε/R عند البدء', `Obtains ${I0}`, `يحصل على ${I0}`),
        makeSimplePart('(b)', 'Calculate RC time constant τ in seconds.', 'احسب الثابت الزمني بالثانية.', 10, 2, 'numeric', 'Multiplies R=5 by C=2', 'يضرب المقاومة في السعة', 'Obtains 10 s', 'يحصل على 10'),
        makeSimplePart('(c)', 'Determine steady-state final capacitor charge Q_inf in coulombs.', 'حدد الشحنة النهائية عند الاستقرار بالكولوم.', 2 * emf, 3, 'numeric', 'Computes C × ε', 'يضرب السعة في جهد البطارية', `Obtains ${2 * emf}`, `يحصل على ${2 * emf}`),
      ],
    },
    {
      qEn: `Ampère Law Solid Conductor FRQ (Unit ${u}): A long solid cylindrical wire of radius \\(R\\) carries uniform current \\(I = ${Itot}\\,\\text{A}\\).`,
      qAr: `سؤال مقالي لقانون أمبير في سلك مصمت (وحدة ${u}): سلك أسطواني مصمت يحمل تياراً منتظماً \\(${Itot}\\,\\text{A}\\).`,
      solEn: `(a) At \\(r = R/2\\), \\(I_{\\text{enc}} = ${Ienc}\\,\\text{A}\\). (b) Field ratio \\(B(R/2)/B(R) = 0.5\\). (c) Field ratio \\(B(2R)/B(R) = 0.5\\).`,
      solAr: `(a) \\(${Ienc}\\). (b) 0.5. (c) 0.5.`,
      parts: [
        makeSimplePart('(a)', 'Calculate current enclosed inside r = R/2 in amperes.', 'احسب التيار المحصور داخل R/2 بالأمبير.', Ienc, 3, 'numeric', 'Scales I by (1/2)^2 = 1/4', 'يضرب التيار في ربع', `Obtains ${Ienc}`, `يحصل على ${Ienc}`),
        makeSimplePart('(b)', 'Compute ratio B(R/2) / B(R).', 'احسب النسبة بين المجال عند R/2 وعند السطح.', 0.5, 3, 'numeric', 'Uses linear interior scaling B ∝ r', 'يطبق التناسب الخطي بالداخل', 'Obtains 0.5', 'يحصل على 0.5'),
        makeSimplePart('(c)', 'Compute ratio B(2R) / B(R) outside the wire.', 'احسب النسبة بين المجال عند 2R وعند السطح.', 0.5, 2, 'numeric', 'Uses exterior 1/r decay', 'يطبق التناقص العكسي بالخارج', 'Obtains 0.5', 'يحصل على 0.5'),
      ],
    },
    {
      qEn: `Faraday Flux Derivative & Induced Power FRQ (Unit ${u}): Magnetic flux through a \\(2\\,\\Omega\\) single conducting loop varies as \\(\\Phi_B(t) = ${cFlux}t^2\\,\\text{Wb}\\).`,
      qAr: `سؤال مقالي لمشتقة التدفق والقدرة الحثية (وحدة ${u}): يتغير التدفق عبر حلقة مقاومتها \\(2\\,\\Omega\\) وفق \\(${cFlux}t^2\\).`,
      solEn: `(a) \\(|\\mathcal{E}(3)| = ${emf3}\\,\\text{V}\\). (b) \\(I(3) = ${emf3 / 2}\\,\\text{A}\\). (c) \\(P(3) = ${(emf3 * emf3) / 2}\\,\\text{W}\\).`,
      solAr: `(a) \\(${emf3}\\). (b) \\(${emf3 / 2}\\). (c) \\(${(emf3 * emf3) / 2}\\).`,
      parts: [
        makeSimplePart('(a)', 'Evaluate induced emf magnitude |dΦB/dt| at t = 3 s (in V).', 'احسب القوة الدافعة المستحثة عند 3 ثوانٍ.', emf3, 3, 'numeric', 'Differentiates ct^2 -> 2ct at t=3', 'يفاضل التدفق بالنسبة للزمن', `Obtains ${emf3}`, `يحصل على ${emf3}`),
        makeSimplePart('(b)', 'Determine induced current I(3) in amperes.', 'حدد التيار المستحث عند 3 ثوانٍ.', emf3 / 2, 2, 'numeric', 'Divides emf by R = 2 Ω', 'يقسم على المقاومة', `Obtains ${emf3 / 2}`, `يحصل على ${emf3 / 2}`),
        makeSimplePart('(c)', 'Calculate instantaneous Joule power dissipated at t = 3 s (in W).', 'احسب القدرة الحرارية المبددة عند 3 ثوانٍ.', (emf3 * emf3) / 2, 3, 'numeric', 'Evaluates I^2 R = emf^2 / R', 'يحسب القدرة الحرارية', `Obtains ${(emf3 * emf3) / 2}`, `يحصل على ${(emf3 * emf3) / 2}`),
      ],
    },
    {
      qEn: `Ideal LC Tank Oscillation FRQ (Unit ${u}): An ideal LC circuit (\\(L = 2\\,\\text{H}\\), \\(C = 2\\,\\text{F}\\)) starts at \\(t = 0\\) with capacitor voltage \\(V_0 = ${V0}\\,\\text{V}\\) and zero current.`,
      qAr: `سؤال مقالي لدائرة LC التوافقية (وحدة ${u}): دائرة LC مثالية فيها \\(L = 2\\,\\text{H}\\) و\\(C = 2\\,\\text{F}\\) تبدأ بجهد \\(${V0}\\,\\text{V}\\).`,
      solEn: `(a) \\(\\omega = 0.5\\,\\text{rad/s}\\). (b) \\(U_{\\text{tot}} = ${V0 * V0}\\,\\text{J}\\). (c) \\(I_{\\max} = ${V0}\\,\\text{A}\\).`,
      solAr: `(a) 0.5. (b) \\(${V0 * V0}\\). (c) \\(${V0}\\).`,
      parts: [
        makeSimplePart('(a)', 'Compute resonant angular frequency ω = 1/√(LC) in rad/s.', 'احسب التردد الزاوي الرنيني.', 0.5, 3, 'numeric', 'Computes 1/√4 = 0.5 rad/s', 'يحسب 1/√(LC)', 'Obtains 0.5', 'يحصل على 0.5'),
        makeSimplePart('(b)', 'Calculate total electromagnetic energy 0.5 C V0^2 in joules.', 'احسب الطاقة الكهرومغناطيسية الكلية بالجول.', V0 * V0, 2, 'numeric', 'Evaluates 0.5(2)V0^2', 'يطبق 0.5CV^2', `Obtains ${V0 * V0}`, `يحصل على ${V0 * V0}`),
        makeSimplePart('(c)', 'Determine peak inductor current I_max in amperes.', 'حدد أقصى تيار في الملف بالأمبير.', V0, 3, 'numeric', 'Solves 0.5(2)I_max^2 = V0^2', 'يساوي طاقة الملف بالطاقة الكلية', `Obtains ${V0}`, `يحصل على ${V0}`),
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
    const chId = `apphyscem-u${u}`;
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
        const stem = makeDistinctConceptStem('AP Physics C: E&M', u, ci, v, tEn, tAr, spEn, spAr, angEn, angAr);
        cItems.push({
          subskill: `concept-${ci + 1}`,
          qEn: stem.qEn, qAr: stem.qAr, ansEn, ansAr, dist,
          solEn: `By College Board AP Physics C: E&M CED principles for ${tEn}: ${ansEn}.`,
          solAr: `وفق منهج فيزياء AP C الكهرباء والمغناطيسية حول ${tAr}: ${ansAr}.`,
        });
      }
    }
    pool.push(...H.buildApUnitPool({ domainMap, chId, mcqQuota: 160, quantFamilies: qFams, conceptItems: cItems, frqSpecs: buildPhysCemFrqs(chId) }));
  }
  H.assertCleanApBank('apphyscem', pool, 160, 8);
}

main();
