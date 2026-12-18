'use strict';

/**
 * Zero-Redundancy Schema v2 Bank Generator for AP Physics 2 (`apphys2`).
 * 8 Revised 2025–2026 College Board CED Chapters (Units 9–15 + Experimental Linearization) × (160 MCQ + 8 FRQ) = 1,344 items.
 */

const { H, buildQuantFamily, buildUnitFrqs, makeSimplePart, makeDistinctFrqStem, makeDistinctConceptStem } = require('./ap_sci_bank_core');
const { domainMap } = H.loadDomainMap('apphys2');

const SYS = [
  ['monatomic helium heat engine', 'محرك حراري بغاز الهيليوم'],
  ['parallel-plate dielectric capacitor', 'مكثف لوحين متوازيين بعازل'],
  ['multi-loop DC resistor network', 'شبكة مقاومات تيار مستمر'],
  ['Helmholtz magnetic field coil', 'ملف هلمهولتز المغناطيسي'],
  ['biconvex optical bench lens', 'عدسة محدبة الوجهين على منضدة ضوئية'],
  ['double-slit laser interferometer', 'مقياس تداخل الشق المزدوج'],
  ['photoelectric vacuum phototube', 'خلية كهروضوئية مفرغة'],
  ['linearized sensor telemetry rig', 'جهاز قياس خطي للمجسات'],
  ['isobaric piston gas chamber', 'أسطوانة غاز متساوية الضغط'],
  ['RC charging breadboard circuit', 'دائرة شحن مكثف ومقاومة'],
  ['moving-rod Faraday rail', 'قضيب متحرك على سكة فاراداي'],
  ['concave spherical mirror bench', 'مرآة كروية مقعرة'],
];

const ANGLES = [
  ['thermodynamic PV-diagram review', 'مراجعة مخطط الضغط والحجم'],
  ['electric field-line diagnostics', 'تشخيص خطوط المجال الكهربائي'],
  ['Kirchhoff circuit loop audit', 'تدقيق حلقات كيرشوف'],
  ['Lorentz & Lenz direction check', 'فحص اتجاه لورنتز ولنز'],
  ['ray-tracing optical verification', 'تحقق تتبع الأشعة الضوئية'],
  ['wave interference fringe analysis', 'تحليل أهداب التداخل الموجي'],
  ['quantum photon-energy inquiry', 'استقصاء طاقة الفوتون الكمي'],
  ['experimental linearization protocol', 'بروتوكول الخطية التجريبية'],
  ['scaling & limiting-case reasoning', 'التحليل الحدي والتناسبي'],
  ['laboratory uncertainty assessment', 'تقييم الارتياب المخبري'],
];

const Q = {
  'apphys2-u1': [
    (i) => { const P = 100 + i * 25; const dV = 2 + (i % 5); const W = P * dV; return {
      ctxEn: `isobaric gas expansion work #${i + 1}`, ctxAr: `شغل تمدد غاز بثبات الضغط #${i + 1}`,
      bodyEn: `an ideal gas expands isobarically at \\(P = ${P}\\,\\text{kPa}\\) by volume increase \\(\\Delta V = ${dV}\\,\\text{m}^3\\)`,
      bodyAr: `يتمدد غاز مثالي عند ضغط ثابت \\(${P}\\,\\text{kPa}\\) بزيادة حجم \\(${dV}\\,\\text{m}^3\\)`,
      askEn: 'the magnitude of mechanical work \\(|W| = P\\Delta V\\) in kJ', askAr: 'مقدار الشغل الميكانيكي بالكيلوجول',
      val: W, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${P} * ${dV})`),
      solEn: `\\(|W| = P\\Delta V = (${P})(${dV}) = ${W}\\,\\text{kJ}\\).`, solAr: `مقدار الشغل \\(${W}\\) كيلوجول.`,
      figure: i < 6 ? { type: 'table', headers: ['P (kPa)', 'V1 (m^3)', 'V2 (m^3)'], rows: [[`${P}`, '1', `${1 + dV}`]] } : undefined,
    }; },
    (i) => { const Q = 400 + i * 60; const Wout = 150 + i * 20; const dU = Q - Wout; return {
      ctxEn: `first-law internal energy balance #${i + 1}`, ctxAr: `القانون الأول للديناميكا الحرارية #${i + 1}`,
      bodyEn: `a sealed gas absorbs \\(Q = ${Q}\\,\\text{J}\\) of heat while performing \\(${Wout}\\,\\text{J}\\) of expansion work on its surroundings`,
      bodyAr: `يمتص غاز \\(${Q}\\,\\text{J}\\) من الحرارة ويبذل شغلاً قدره \\(${Wout}\\,\\text{J}\\) على المحيط`,
      askEn: 'the change in internal energy \\(\\Delta U\\) in joules', askAr: 'التغير في الطاقة الداخلية بالجول',
      val: dU, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${Q} - ${Wout})`),
      solEn: `\\(\\Delta U = Q + W_{\\text{on}} = ${Q} - ${Wout} = ${dU}\\,\\text{J}\\).`, solAr: `التغير في الطاقة الداخلية \\(${dU}\\,\\text{J}\\).`,
    }; },
    (i) => { const Th = 500 + i * 50; const Tc = 300 + (i % 4) * 25; const eff = Number((((Th - Tc) / Th) * 100).toFixed(2)); const Th2 = [400, 500, 800, 1000, 500, 400, 800, 1000, 500, 400][i]; const Tc2 = [200, 300, 400, 600, 250, 300, 600, 500, 350, 240][i]; const e2 = Number((((Th2 - Tc2) / Th2) * 100).toFixed(1)); return {
      ctxEn: `Carnot heat-engine ceiling efficiency #${i + 1}`, ctxAr: `الكفاءة القصوى لمحرك كارنو #${i + 1}`,
      bodyEn: `a reversible Carnot engine operates between hot reservoir \\(T_H = ${Th2}\\,\\text{K}\\) and cold sink \\(T_C = ${Tc2}\\,\\text{K}\\)`,
      bodyAr: `يعمل محرك كارنو بين خزان ساخن \\(${Th2}\\,\\text{K}\\) وبارد \\(${Tc2}\\,\\text{K}\\)`,
      askEn: 'the maximum theoretical efficiency (%)', askAr: 'الكفاءة النظرية القصوى (%)',
      val: e2, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational((${Th2} - ${Tc2}) * 100, ${Th2})`),
      solEn: `\\(e_{\\max} = (1 - ${Tc2}/${Th2}) \\times 100\\% = ${e2}\\%\\).`, solAr: `الكفاءة القصوى \\(${e2}\\%\\).`,
    }; },
    (i) => { const k = 200; const A = 0.02; const dT = 20 + i * 10; const L = 0.5; const Hrate = (k * A * dT) / L; return {
      ctxEn: `Fourier thermal conduction rate #${i + 1}`, ctxAr: `معدل التوصيل الحراري لفورييه #${i + 1}`,
      bodyEn: `an aluminum rod (\\(k = 200\\,\\text{W/m}\\cdot\\text{K}\\), \\(A = 0.02\\,\\text{m}^2\\), \\(L = 0.5\\,\\text{m}\\)) spans \\(\\Delta T = ${dT}\\,\\text{K}\\)`,
      bodyAr: `قضيب ألمنيوم موصليته 200 ومساحته \\(0.02\\,\\text{m}^2\\) وطوله \\(0.5\\,\\text{m}\\) بين فرق حرارة \\(${dT}\\,\\text{K}\\)`,
      askEn: 'the steady heat conduction rate \\(Q/\\Delta t\\) in watts', askAr: 'معدل انتقال الحرارة بالواط',
      val: Hrate, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(8 * ${dT})`),
      solEn: `\\(P = kA\\Delta T/L = (200)(0.02)(${dT})/0.5 = ${Hrate}\\,\\text{W}\\).`, solAr: `معدل التوصيل \\(${Hrate}\\,\\text{W}\\).`,
    }; },
    (i) => { const Qh = 500 + i * 100; const Qc = 300 + i * 50; const W = Qh - Qc; return {
      ctxEn: `cyclic engine net mechanical work #${i + 1}`, ctxAr: `صافي الشغل الميكانيكي لمحرك حراري #${i + 1}`,
      bodyEn: `in each complete cycle, a heat engine draws \\(Q_H = ${Qh}\\,\\text{J}\\) and exhausts \\(Q_C = ${Qc}\\,\\text{J}\\)`,
      bodyAr: `يمتص محرك حراري \\(${Qh}\\,\\text{J}\\) في كل دورة ويطرح \\(${Qc}\\,\\text{J}\\)`,
      askEn: 'the net mechanical work output per cycle (in J)', askAr: 'صافي الشغل الميكانيكي للدورة بالجول',
      val: W, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${Qh} - ${Qc})`),
      solEn: `\\(W_{\\text{net}} = Q_H - Q_C = ${Qh} - ${Qc} = ${W}\\,\\text{J}\\).`, solAr: `صافي الشغل \\(${W}\\,\\text{J}\\).`,
    }; },
    (i) => { const n = 2 + (i % 4); const R = 8; const dT = 25 + i * 5; const dU = 1.5 * n * R * dT; return {
      ctxEn: `monatomic ideal-gas internal energy change #${i + 1}`, ctxAr: `تغير الطاقة الداخلية لغاز أحادي الذرة #${i + 1}`,
      bodyEn: `\\(${n}\\) moles of monatomic gas warm by \\(\\Delta T = ${dT}\\,\\text{K}\\) (use \\(R = 8\\,\\text{J/mol}\\cdot\\text{K}\\))`,
      bodyAr: `ترتفع حرارة \\(${n}\\) مول من غاز أحادي الذرة بمقدار \\(${dT}\\,\\text{K}\\)`,
      askEn: 'the internal energy change \\(\\Delta U = \\tfrac{3}{2}nR\\Delta T\\) in joules', askAr: 'تغير الطاقة الداخلية بالجول',
      val: dU, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(12 * ${n} * ${dT})`),
      solEn: `\\(\\Delta U = \\tfrac{3}{2}(${n})(8)(${dT}) = ${dU}\\,\\text{J}\\).`, solAr: `التغير يساوي \\(${dU}\\,\\text{J}\\).`,
    }; },
    (i) => { const dP = 40 + i * 10; const dV = 2 + (i % 4); const Wcyc = dP * dV; return {
      ctxEn: `rectangular PV-cycle enclosed work #${i + 1}`, ctxAr: `الشغل الصافي لدورة ضغط-حجم مستطيلة #${i + 1}`,
      bodyEn: `a clockwise rectangular PV cycle spans pressure width \\(\\Delta P = ${dP}\\,\\text{kPa}\\) and volume span \\(\\Delta V = ${dV}\\,\\text{m}^3\\)`,
      bodyAr: `دورة مستطيلة مع عقارب الساعة أبعادها \\(${dP}\\,\\text{kPa}\\) و\\(${dV}\\,\\text{m}^3\\)`,
      askEn: 'the net work output enclosed by the loop (in kJ)', askAr: 'صافي الشغل المحصور داخل الدورة بالكيلوجول',
      val: Wcyc, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${dP} * ${dV})`),
      solEn: `Enclosed rectangle area \\(= (${dP})(${dV}) = ${Wcyc}\\,\\text{kJ}\\).`, solAr: `صافي الشغل \\(${Wcyc}\\) كيلوجول.`,
    }; },
    (i) => { const Q = 600 + i * 200; const T = [200, 250, 400, 500, 200, 250, 400, 500, 200, 250][i]; const dS = Number((Q / T).toFixed(2)); return {
      ctxEn: `isothermal reservoir entropy increase #${i + 1}`, ctxAr: `تغير الإنتروبيا في عملية متساوية الحرارة #${i + 1}`,
      bodyEn: `a thermal bath at constant \\(T = ${T}\\,\\text{K}\\) absorbs \\(Q = ${Q}\\,\\text{J}\\) reversibly`,
      bodyAr: `يمتص خزان حراري عند \\(${T}\\,\\text{K}\\) كمية حرارة \\(${Q}\\,\\text{J}\\) عكسياً`,
      askEn: 'the entropy change \\(\\Delta S = Q/T\\) in J/K', askAr: 'التغير في الإنتروبيا بوحدة J/K',
      val: dS, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${Q}, ${T})`),
      solEn: `\\(\\Delta S = ${Q}/${T} = ${dS}\\,\\text{J/K}\\).`, solAr: `تغير الإنتروبيا \\(${dS}\\).`,
    }; },
  ],
  'apphys2-u2': [
    (i) => { const q1 = 2 + (i % 4); const q2 = 3 + (i % 5); const r = [1, 2, 3, 1, 2, 3, 1, 2, 3, 2][i]; const F = Number(((9 * q1 * q2) / (r * r)).toFixed(2)); const r2 = [1, 2, 1, 2, 1, 2, 1, 2, 1, 2][i]; const F2 = Number(((9 * q1 * q2) / (r2 * r2)).toFixed(2)); return {
      ctxEn: `Coulomb electrostatic force scaling #${i + 1}`, ctxAr: `قوة كولوم بين شحنتين نقطيتين #${i + 1}`,
      bodyEn: `charges \\(${q1}\\,\\mu\\text{C}\\) and \\(${q2}\\,\\mu\\text{C}\\) sit \\(r = ${r2}\\,\\text{m}\\) apart (\\(k = 9\\times 10^9\\,\\text{N}\\cdot\\text{m}^2/\\text{C}^2\\))`,
      bodyAr: `شحنتان \\(${q1}\\,\\mu\\text{C}\\) و\\(${q2}\\,\\mu\\text{C}\\) على بعد \\(${r2}\\,\\text{m}\\)`,
      askEn: 'the electrostatic force magnitude in millinewtons (mN)', askAr: 'مقدار القوة الكهربائية بوحدة mN',
      val: F2, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(9 * ${q1} * ${q2}, ${r2}**2)`),
      solEn: `\\(F = 9(${q1})(${q2})/${r2}^2 = ${F2}\\,\\text{mN}\\).`, solAr: `قوة كولوم \\(${F2}\\) mN.`,
    }; },
    (i) => { const dV = 24 + i * 12; const d = 0.04; const E = dV / d; return {
      ctxEn: `uniform parallel-plate electric field #${i + 1}`, ctxAr: `المجال الكهربائي المنتظم بين لوحين #${i + 1}`,
      bodyEn: `parallel plates separated by \\(d = 0.04\\,\\text{m}\\) are held at potential difference \\(\\Delta V = ${dV}\\,\\text{V}\\)`,
      bodyAr: `لوحان متوازيان المسافة بينهما \\(0.04\\,\\text{m}\\) وفرق جهدهما \\(${dV}\\,\\text{V}\\)`,
      askEn: 'the uniform electric field magnitude \\(E = \\Delta V/d\\) in V/m', askAr: 'شدة المجال الكهربائي المنتظم',
      val: E, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${dV} * 25)`),
      solEn: `\\(E = ${dV}/0.04 = ${E}\\,\\text{V/m}\\).`, solAr: `شدة المجال \\(${E}\\).`,
    }; },
    (i) => { const C = 4 + i * 2; const V = 10 + (i % 4) * 5; const Uc = 0.5 * C * V * V; return {
      ctxEn: `capacitor stored electrostatic energy #${i + 1}`, ctxAr: `الطاقة المخزنة في مكثف مشحون #${i + 1}`,
      bodyEn: `a \\(${C}\\,\\mu\\text{F}\\) capacitor is charged across \\(V = ${V}\\,\\text{V}\\)`,
      bodyAr: `مكثف سعته \\(${C}\\,\\mu\\text{F}\\) مشحون بجهد \\(${V}\\,\\text{V}\\)`,
      askEn: 'the stored electric energy \\(U_C = \\tfrac{1}{2}CV^2\\) in microjoules (\\(\\mu\\text{J}\\))', askAr: 'الطاقة الكهربائية المخزنة بالميكروجول',
      val: Uc, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${C} * ${V}**2, 2)`),
      solEn: `\\(U_C = \\tfrac{1}{2}(${C})(${V})^2 = ${Uc}\\,\\mu\\text{J}\\).`, solAr: `الطاقة المخزنة \\(${Uc}\\).`,
      figure: i < 6 ? { type: 'plot', title: 'Capacitor Energy vs V', xLabel: 'V (V)', yLabel: 'U (uJ)', xl: [0, 30], yl: [0, 2000], fns: [{ expr: `${0.5 * C}*x^2`, label: '0.5CV^2' }], pts: [{ x: V, y: Uc, label: `V=${V}` }] } : undefined,
    }; },
    (i) => { const q = 2 + (i % 5); const dV = 15 + i * 5; const W = q * dV; return {
      ctxEn: `charge acceleration electric work #${i + 1}`, ctxAr: `الشغل الكهربائي لتسريع شحنة #${i + 1}`,
      bodyEn: `a charge \\(q = ${q}\\,\\text{C}\\) moves across a potential drop \\(\\Delta V = ${dV}\\,\\text{V}\\)`,
      bodyAr: `تتحرك شحنة \\(${q}\\,\\text{C}\\) عبر فرق جهد \\(${dV}\\,\\text{V}\\)`,
      askEn: 'the kinetic energy gained \\(q\\Delta V\\) in joules', askAr: 'الطاقة الحركية المكتسبة بالجول',
      val: W, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${q} * ${dV})`),
      solEn: `\\(\\Delta K = q\\Delta V = (${q})(${dV}) = ${W}\\,\\text{J}\\).`, solAr: `الطاقة المكتسبة \\(${W}\\,\\text{J}\\).`,
    }; },
    (i) => { const C0 = 6 + i * 2; const kappa = 2 + (i % 4); const Cnew = C0 * kappa; return {
      ctxEn: `dielectric slab capacitance boost #${i + 1}`, ctxAr: `تأثير العازل على سعة المكثف #${i + 1}`,
      bodyEn: `an air-filled capacitor of \\(C_0 = ${C0}\\,\\mu\\text{F}\\) is completely filled with a dielectric of constant \\(\\kappa = ${kappa}\\)`,
      bodyAr: `يُملأ مكثف هوائي سعته \\(${C0}\\,\\mu\\text{F}\\) بعازل ثابته \\(\\kappa = ${kappa}\\)`,
      askEn: 'the new capacitance in \\(\\mu\\text{F}\\)', askAr: 'السعة الجديدة بالميكروفاراد',
      val: Cnew, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${C0} * ${kappa})`),
      solEn: `\\(C = \\kappa C_0 = (${kappa})(${C0}) = ${Cnew}\\,\\mu\\text{F}\\).`, solAr: `السعة الجديدة \\(${Cnew}\\).`,
    }; },
    (i) => { const q = 4 + i * 2; const E = 250 + i * 50; const F = q * E; return {
      ctxEn: `test-charge force in uniform field #${i + 1}`, ctxAr: `القوة الكهربائية على شحنة اختبار #${i + 1}`,
      bodyEn: `a particle of charge \\(q = ${q}\\,\\mu\\text{C}\\) enters a uniform field \\(E = ${E}\\,\\text{N/C}\\)`,
      bodyAr: `شحنة \\(${q}\\,\\mu\\text{C}\\) داخل مجال منتظم \\(${E}\\,\\text{N/C}\\)`,
      askEn: 'the electric force magnitude in micronewtons (\\(\\mu\\text{N}\\))', askAr: 'مقدار القوة الكهربائية بالميكرونيوتن',
      val: F, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${q} * ${E})`),
      solEn: `\\(F = qE = (${q})(${E}) = ${F}\\,\\mu\\text{N}\\).`, solAr: `القوة الكهربائية \\(${F}\\).`,
    }; },
    (i) => { const Q = 4 + i * 2; const r = [1, 2, 3, 1, 2, 3, 1, 2, 3, 2][i]; const r2 = [1, 2, 1, 2, 1, 2, 1, 2, 1, 2][i]; const V = Number(((9 * Q) / r2).toFixed(1)); return {
      ctxEn: `point-charge electric potential #${i + 1}`, ctxAr: `الجهد الكهربائي لشحنة نقطية #${i + 1}`,
      bodyEn: `a point source \\(Q = ${Q}\\,\\mu\\text{C}\\) creates an electric potential at distance \\(r = ${r2}\\,\\text{m}\\) (\\(k = 9\\times 10^9\\))`,
      bodyAr: `شحنة نقطية \\(${Q}\\,\\mu\\text{C}\\) على بعد \\(${r2}\\,\\text{m}\\)`,
      askEn: 'the electric potential \\(V = kQ/r\\) in kilovolts (kV)', askAr: 'الجهد الكهربائي بالكيلوفولت',
      val: V, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(9 * ${Q}, ${r2})`),
      solEn: `\\(V = 9(${Q})/${r2} = ${V}\\,\\text{kV}\\).`, solAr: `الجهد الكهربائي \\(${V}\\).`,
    }; },
    (i) => { const C = 5 + i; const V = 12 + (i % 4) * 4; const Q = C * V; return {
      ctxEn: `capacitor plate charge Q = CV #${i + 1}`, ctxAr: `شحنة لوح المكثف #${i + 1}`,
      bodyEn: `a \\(${C}\\,\\mu\\text{F}\\) capacitor connects across a \\(${V}\\,\\text{V}\\) battery`,
      bodyAr: `يوصل مكثف \\(${C}\\,\\mu\\text{F}\\) ببطارية \\(${V}\\,\\text{V}\\)`,
      askEn: 'the charge magnitude on each plate in \\(\\mu\\text{C}\\)', askAr: 'الشحنة المخزنة بالميكروكولوم',
      val: Q, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${C} * ${V})`),
      solEn: `\\(Q = CV = (${C})(${V}) = ${Q}\\,\\mu\\text{C}\\).`, solAr: `الشحنة \\(${Q}\\).`,
    }; },
  ],
  'apphys2-u3': [
    (i) => { const R1 = 6; const R2 = 12; const R3 = 2 + i; const Req = 4 + R3; return {
      ctxEn: `series-parallel resistor reduction #${i + 1}`, ctxAr: `المقاومة المكافئة لدائرة مركبة #${i + 1}`,
      bodyEn: `a \\(6\\,\\Omega\\) and \\(12\\,\\Omega\\) resistor in parallel connect in series with \\(R_3 = ${R3}\\,\\Omega\\)`,
      bodyAr: `مقاومتان 6 و12 أوم على التوازي متصلتان على التوالي مع مقاومة \\(${R3}\\,\\Omega\\)`,
      askEn: 'the equivalent circuit resistance in ohms', askAr: 'المقاومة المكافئة بالأوم',
      val: Req, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(4 + ${R3})`),
      solEn: `Parallel pair gives \\(4\\,\\Omega\\); adding \\(${R3}\\,\\Omega\\) gives \\(${Req}\\,\\Omega\\).`, solAr: `المقاومة المكافئة \\(${Req}\\).`,
      figure: i < 6 ? { type: 'table', headers: ['Branch', 'R (Ohm)', 'Config'], rows: [['R1, R2', '6, 12', 'Parallel'], ['R3', `${R3}`, 'Series']] } : undefined,
    }; },
    (i) => { const I = 2 + (i % 5); const R = 5 + i * 3; const P = I * I * R; return {
      ctxEn: `Joule resistor power dissipation #${i + 1}`, ctxAr: `القدرة الحرارية المبددة في مقاومة #${i + 1}`,
      bodyEn: `a steady current \\(I = ${I}\\,\\text{A}\\) flows through a heating resistor \\(R = ${R}\\,\\Omega\\)`,
      bodyAr: `يمر تيار ثابت \\(${I}\\,\\text{A}\\) عبر مقاومة \\(${R}\\,\\Omega\\)`,
      askEn: 'the electrical power dissipated \\(I^2 R\\) in watts', askAr: 'القدرة الكهربائية المبددة بالواط',
      val: P, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${I}**2 * ${R})`),
      solEn: `\\(P = I^2 R = (${I})^2(${R}) = ${P}\\,\\text{W}\\).`, solAr: `القدرة المبددة \\(${P}\\,\\text{W}\\).`,
    }; },
    (i) => { const emf = 12 + i * 2; const r = 1; const I = 2 + (i % 4); const Vt = emf - I * r; return {
      ctxEn: `non-ideal battery terminal voltage #${i + 1}`, ctxAr: `الجهد الطرفي لبطارية ذات مقاومة داخلية #${i + 1}`,
      bodyEn: `a battery (\\(\\mathcal{E} = ${emf}\\,\\text{V}\\), internal \\(r = 1\\,\\Omega\\)) delivers current \\(I = ${I}\\,\\text{A}\\)`,
      bodyAr: `بطارية قوتها الدافعة \\(${emf}\\,\\text{V}\\) ومقاومتها الداخلية \\(1\\,\\Omega\\) تغذي تياراً \\(${I}\\,\\text{A}\\)`,
      askEn: 'the terminal voltage \\(V_t = \\mathcal{E} - Ir\\) in volts', askAr: 'الجهد الطرفي للبطارية بالفولت',
      val: Vt, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${emf} - ${I})`),
      solEn: `\\(V_t = ${emf} - (${I})(1) = ${Vt}\\,\\text{V}\\).`, solAr: `الجهد الطرفي \\(${Vt}\\,\\text{V}\\).`,
    }; },
    (i) => { const R = 200 + i * 50; const C = 4; const tau = (R * C) / 1000; return {
      ctxEn: `RC circuit time constant #${i + 1}`, ctxAr: `الثابت الزمني لدائرة مقاومة ومكثف #${i + 1}`,
      bodyEn: `a resistor \\(R = ${R}\\,\\Omega\\) charges a capacitor \\(C = 4\\,\\text{mF}\\)`,
      bodyAr: `تشحن مقاومة \\(${R}\\,\\Omega\\) مكثفاً سعته \\(4\\,\\text{mF}\\)`,
      askEn: 'the RC time constant \\(\\tau = RC\\) in seconds', askAr: 'الثابت الزمني بالثانية',
      val: tau, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${R} * 4, 1000)`),
      solEn: `\\(\\tau = (${R})(0.004) = ${tau}\\,\\text{s}\\).`, solAr: `الثابت الزمني \\(${tau}\\,\\text{s}\\).`,
    }; },
    (i) => { const C1 = 6; const C2 = 12; const C3 = 3 + i; const Ceq = 4 + C3; return {
      ctxEn: `series-parallel capacitor network #${i + 1}`, ctxAr: `السعة المكافئة لشبكة مكثفات #${i + 1}`,
      bodyEn: `\\(6\\,\\mu\\text{F}\\) and \\(12\\,\\mu\\text{F}\\) in series are wired in parallel with \\(C_3 = ${C3}\\,\\mu\\text{F}\\)`,
      bodyAr: `مكثفان 6 و12 على التوالي متصلان على التوازي مع مكثف \\(${C3}\\,\\mu\\text{F}\\)`,
      askEn: 'the equivalent capacitance in \\(\\mu\\text{F}\\)', askAr: 'السعة المكافئة بالميكروفاراد',
      val: Ceq, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(4 + ${C3})`),
      solEn: `Series pair gives \\(4\\,\\mu\\text{F}\\); adding parallel \\(${C3}\\) yields \\(${Ceq}\\,\\mu\\text{F}\\).`, solAr: `السعة المكافئة \\(${Ceq}\\).`,
    }; },
    (i) => { const R0 = 10 + i * 2; const Rnew = R0 * 4; return {
      ctxEn: `ohmic wire geometry resistance scaling #${i + 1}`, ctxAr: `تناسب مقاومة السلك مع الطول والمساحة #${i + 1}`,
      bodyEn: `a uniform wire of resistance \\(R_0 = ${R0}\\,\\Omega\\) is replaced by one of the same metal with double length and half cross-sectional area`,
      bodyAr: `يُستبدل سلك مقاومته \\(${R0}\\,\\Omega\\) بآخر ضعف طوله ونصف مساحته من المعدن نفسه`,
      askEn: 'the new wire resistance in ohms', askAr: 'المقاومة الجديدة للسلك بالأوم',
      val: Rnew, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(4 * ${R0})`),
      solEn: `\\(R = \\rho L/A\\) scales by \\(2 / (1/2) = 4\\): \\(4(${R0}) = ${Rnew}\\,\\Omega\\).`, solAr: `المقاومة الجديدة \\(${Rnew}\\).`,
    }; },
    (i) => { const V = 20 + i * 10; const R = 5; const I = V / R; return {
      ctxEn: `Ohm law steady DC branch current #${i + 1}`, ctxAr: `تطبيق قانون أوم في فرع دائرة #${i + 1}`,
      bodyEn: `an ideal \\(${V}\\,\\text{V}\\) source connects across a \\(5\\,\\Omega\\) load resistor`,
      bodyAr: `مصدر جهد \\(${V}\\,\\text{V}\\) متصل عبر مقاومة \\(5\\,\\Omega\\)`,
      askEn: 'the steady circuit current in amperes', askAr: 'شدة التيار الكهربائي بالأمبير',
      val: I, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${V}, 5)`),
      solEn: `\\(I = V/R = ${V}/5 = ${I}\\,\\text{A}\\).`, solAr: `التيار يساوي \\(${I}\\,\\text{A}\\).`,
    }; },
    (i) => { const I = 3 + i; const dt = 10; const Q = I * dt; return {
      ctxEn: `charge flow from steady current #${i + 1}`, ctxAr: `الشحنة المارة من تيار ثابت #${i + 1}`,
      bodyEn: `a steady current of \\(I = ${I}\\,\\text{A}\\) passes an ammeter for \\(10\\,\\text{s}\\)`,
      bodyAr: `يمر تيار ثابت شدته \\(${I}\\,\\text{A}\\) عبر أميتر لمدة 10 ثوانٍ`,
      askEn: 'the total charge transferred in coulombs', askAr: 'الشحنة الكلية المنقولة بالكولوم',
      val: Q, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${I} * 10)`),
      solEn: `\\(Q = I\\Delta t = (${I})(10) = ${Q}\\,\\text{C}\\).`, solAr: `الشحنة الكلية \\(${Q}\\,\\text{C}\\).`,
    }; },
  ],
  'apphys2-u4': [
    (i) => { const q = 2 + (i % 4); const v = 5 + i * 2; const B = 4; const F = q * v * B; return {
      ctxEn: `perpendicular magnetic Lorentz force #${i + 1}`, ctxAr: `قوة لورنتز المغناطيسية العمودية #${i + 1}`,
      bodyEn: `charge \\(q = ${q}\\,\\mu\\text{C}\\) moves at \\(v = ${v}\\,\\text{m/s}\\) perpendicular to \\(B = 4\\,\\text{T}\\)`,
      bodyAr: `شحنة \\(${q}\\,\\mu\\text{C}\\) تتحرك بسرعة \\(${v}\\,\\text{m/s}\\) عمودياً على مجال \\(4\\,\\text{T}\\)`,
      askEn: 'the magnetic force magnitude in micronewtons (\\(\\mu\\text{N}\\))', askAr: 'مقدار القوة المغناطيسية بالميكرونيوتن',
      val: F, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${q} * ${v} * 4)`),
      solEn: `\\(F_B = qvB = (${q})(${v})(4) = ${F}\\,\\mu\\text{N}\\).`, solAr: `القوة المغناطيسية \\(${F}\\).`,
    }; },
    (i) => { const B = 0.5 + (i % 4) * 0.5; const L = 2; const v = 6 + i * 2; const emf = Number((B * L * v).toFixed(1)); return {
      ctxEn: `motional emf on sliding conducting bar #${i + 1}`, ctxAr: `القوة الدافعة الحثية الحركية لقضيب #${i + 1}`,
      bodyEn: `a \\(2\\,\\text{m}\\) rod slides at \\(v = ${v}\\,\\text{m/s}\\) across perpendicular field \\(B = ${B.toFixed(1)}\\,\\text{T}\\)`,
      bodyAr: `ينزلق قضيب طوله \\(2\\,\\text{m}\\) بسرعة \\(${v}\\,\\text{m/s}\\) عبر مجال \\(${B.toFixed(1)}\\,\\text{T}\\)`,
      askEn: 'the induced motional emf \\(\\mathcal{E} = BLv\\) in volts', askAr: 'القوة الدافعة المستحثة بالفولت',
      val: emf, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(B * 10)} * 2 * ${v}, 10)`),
      solEn: `\\(\\mathcal{E} = BLv = (${B.toFixed(1)})(2)(${v}) = ${emf}\\,\\text{V}\\).`, solAr: `القوة الدافعة \\(${emf}\\,\\text{V}\\).`,
    }; },
    (i) => { const I = 3 + i; const L = 2; const B = 5; const F = I * L * B; return {
      ctxEn: `current-carrying wire magnetic force #${i + 1}`, ctxAr: `القوة المغناطيسية على سلك يمر به تيار #${i + 1}`,
      bodyEn: `a straight \\(2\\,\\text{m}\\) wire carrying \\(I = ${I}\\,\\text{A}\\) lies perpendicular to \\(B = 5\\,\\text{T}\\)`,
      bodyAr: `سلك مستقيم طوله \\(2\\,\\text{m}\\) يحمل تيار \\(${I}\\,\\text{A}\\) عمودياً على مجال \\(5\\,\\text{T}\\)`,
      askEn: 'the magnetic force \\(ILB\\) in newtons', askAr: 'القوة المغناطيسية بالنيوتن',
      val: F, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(10 * ${I})`),
      solEn: `\\(F = ILB = (${I})(2)(5) = ${F}\\,\\text{N}\\).`, solAr: `القوة المغناطيسية \\(${F}\\,\\text{N}\\).`,
    }; },
    (i) => { const N = 10 + i * 5; const dPhi = 0.4; const dt = 0.2; const emf = (N * dPhi) / dt; return {
      ctxEn: `Faraday coil flux-change induction #${i + 1}`, ctxAr: `قانون فاراداي للحث الكهرومغناطيسي #${i + 1}`,
      bodyEn: `magnetic flux through a \\(${N}\\)-turn coil changes by \\(\\Delta\\Phi_B = 0.4\\,\\text{Wb}\\) in \\(\\Delta t = 0.2\\,\\text{s}\\)`,
      bodyAr: `يتغير التدفق المغناطيسي عبر ملف من \\(${N}\\) لفة بمقدار \\(0.4\\,\\text{Wb}\\) خلال \\(0.2\\,\\text{s}\\)`,
      askEn: 'the magnitude of induced emf in volts', askAr: 'مقدار القوة الدافعة المستحثة بالفولت',
      val: emf, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2 * ${N})`),
      solEn: `\\(|\\mathcal{E}| = N|\\Delta\\Phi/\\Delta t| = ${N}(0.4/0.2) = ${emf}\\,\\text{V}\\).`, solAr: `القوة الدافعة المستحثة \\(${emf}\\,\\text{V}\\).`,
    }; },
    (i) => { const E = 400 + i * 100; const B = 0.5; const v = E / B; return {
      ctxEn: `crossed-field velocity selector speed #${i + 1}`, ctxAr: `سرعة منتقي السرعات المتعامد #${i + 1}`,
      bodyEn: `an ion passes undeflected through crossed fields \\(E = ${E}\\,\\text{V/m}\\) and \\(B = 0.5\\,\\text{T}\\)`,
      bodyAr: `يمر أيون دون انحراف عبر مجالين متعامدين \\(E = ${E}\\) و\\(B = 0.5\\,\\text{T}\\)`,
      askEn: 'the selected ion speed \\(v = E/B\\) in m/s', askAr: 'سرعة الأيون المنتقاة',
      val: v, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2 * ${E})`),
      solEn: `\\(v = E/B = ${E}/0.5 = ${v}\\,\\text{m/s}\\).`, solAr: `السرعة المنتقاة \\(${v}\\).`,
    }; },
    (i) => { const B = 2 + (i % 4); const A = 0.5 + i * 0.25; const phi = Number((B * A).toFixed(2)); return {
      ctxEn: `normal magnetic flux through loop #${i + 1}`, ctxAr: `التدفق المغناطيسي العمودي عبر حلقة #${i + 1}`,
      bodyEn: `a uniform field \\(B = ${B}\\,\\text{T}\\) passes perpendicularly through a planar loop of area \\(A = ${A.toFixed(2)}\\,\\text{m}^2\\)`,
      bodyAr: `يمر مجال منتظم \\(${B}\\,\\text{T}\\) عمودياً عبر حلقة مساحتها \\(${A.toFixed(2)}\\,\\text{m}^2\\)`,
      askEn: 'the magnetic flux \\(\\Phi_B = BA\\) in webers (Wb)', askAr: 'التدفق المغناطيسي بالويبر',
      val: phi, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${B} * ${Math.round(A * 100)}, 100)`),
      solEn: `\\(\\Phi_B = (${B})(${A.toFixed(2)}) = ${phi}\\,\\text{Wb}\\).`, solAr: `التدفق المغناطيسي \\(${phi}\\).`,
    }; },
    (i) => { const m = 2; const v = 6 + i * 2; const q = 1; const B = 4; const r = Number(((m * v) / (q * B)).toFixed(1)); return {
      ctxEn: `mass spectrometer cyclotron orbit radius #${i + 1}`, ctxAr: `نصف قطر مسار مطياف الكتلة #${i + 1}`,
      bodyEn: `an ion with \\(m/q = 2\\,\\text{kg/C}\\) enters perpendicular field \\(B = 4\\,\\text{T}\\) at \\(v = ${v}\\,\\text{m/s}\\)`,
      bodyAr: `يدخل أيون نسبته \\(m/q = 2\\) مجالاً \\(4\\,\\text{T}\\) بسرعة \\(${v}\\,\\text{m/s}\\)`,
      askEn: 'the circular orbit radius \\(r = mv/(qB)\\) in meters', askAr: 'نصف قطر المسار الدائري بالمتر',
      val: r, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${v}, 2)`),
      solEn: `\\(r = (2)(${v})/4 = ${r}\\,\\text{m}\\).`, solAr: `نصف القطر \\(${r}\\,\\text{m}\\).`,
    }; },
    (i) => { const I = 5 + i * 5; const r = 0.02; const B = (2 * I) / (r * 100); return {
      ctxEn: `long straight wire magnetic field #${i + 1}`, ctxAr: `المجال المغناطيسي لسلك مستقيم طويل #${i + 1}`,
      bodyEn: `a long straight wire carries \\(I = ${I}\\,\\text{A}\\) at radial distance \\(r = 0.02\\,\\text{m}\\) (\\(\\mu_0/(2\\pi) = 2\\times 10^{-7}\\,\\text{T}\\cdot\\text{m/A}\\))`,
      bodyAr: `سلك طويل يحمل تياراً \\(${I}\\,\\text{A}\\) على بعد \\(0.02\\,\\text{m}\\)`,
      askEn: 'the magnetic field magnitude in microtesla (\\(\\mu\\text{T}\\))', askAr: 'شدة المجال المغناطيسي بالميكروتسلا',
      val: 10 * I, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(10 * ${I})`),
      solEn: `\\(B = (2\\times 10^{-7})(${I})/0.02 = ${10 * I}\\,\\mu\\text{T}\\).`, solAr: `شدة المجال \\(${10 * I}\\).`,
    }; },
  ],
  'apphys2-u5': [
    (i) => { const f = 10 + i * 2; const so = 2 * f; const si = 2 * f; return {
      ctxEn: `converging lens 2f symmetric imaging #${i + 1}`, ctxAr: `تكون الصورة عند ضعف البعد البؤري للعدسة #${i + 1}`,
      bodyEn: `an illuminated arrow stands at \\(s_o = ${so}\\,\\text{cm}\\) in front of a converging lens of focal length \\(f = ${f}\\,\\text{cm}\\)`,
      bodyAr: `يوضع جسم على بعد \\(${so}\\,\\text{cm}\\) أمام عدسة مجمعة بعدها البؤري \\(${f}\\,\\text{cm}\\)`,
      askEn: 'the image distance \\(s_i\\) in centimeters', askAr: 'بعد الصورة بالسنتيمتر',
      val: si, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${si})`),
      solEn: `At \\(s_o = 2f\\), \\(1/s_i = 1/f - 1/(2f) = 1/(2f)\\), so \\(s_i = ${si}\\,\\text{cm}\\).`, solAr: `بعد الصورة \\(${si}\\,\\text{cm}\\).`,
    }; },
    (i) => { const f = 12 + i * 2; const so = 1.5 * f; const si = 3 * f; return {
      ctxEn: `thin-lens magnification imaging at 1.5f #${i + 1}`, ctxAr: `معادلة العدسة الرقيقة عند 1.5 ضعف البؤري #${i + 1}`,
      bodyEn: `an object sits at \\(s_o = ${so}\\,\\text{cm}\\) before a converging lens (\\(f = ${f}\\,\\text{cm}\\))`,
      bodyAr: `يوضع جسم على بعد \\(${so}\\,\\text{cm}\\) أمام عدسة مجمعة بعدها البؤري \\(${f}\\,\\text{cm}\\)`,
      askEn: 'the real image distance \\(s_i\\) in cm', askAr: 'بعد الصورة الحقيقية بالسنتيمتر',
      val: si, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(3 * ${f})`),
      solEn: `\\(1/s_i = 1/${f} - 2/(3\\cdot ${f}) = 1/(3\\cdot ${f})\\), giving \\(s_i = ${si}\\,\\text{cm}\\).`, solAr: `بعد الصورة \\(${si}\\,\\text{cm}\\).`,
    }; },
    (i) => { const n1 = 1.5; const sin1 = 0.4 + (i % 3) * 0.1; const n2 = 1.0; const sin2 = Number(((n1 * sin1) / n2).toFixed(2)); return {
      ctxEn: `Snell law glass-to-air refraction #${i + 1}`, ctxAr: `قانون سنل للانكسار من الزجاج للهواء #${i + 1}`,
      bodyEn: `light in glass (\\(n_1 = 1.5\\)) strikes an air boundary (\\(n_2 = 1.0\\)) with \\(\\sin\\theta_1 = ${sin1.toFixed(1)}\\)`,
      bodyAr: `يسقط ضوء من زجاج معامله 1.5 إلى الهواء حيث \\(\\sin\\theta_1 = ${sin1.toFixed(1)}\\)`,
      askEn: 'the refracted angle sine \\(\\sin\\theta_2\\)', askAr: 'جيب زاوية الانكسار',
      val: sin2, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(15 * ${Math.round(sin1 * 10)}, 100)`),
      solEn: `\\(\\sin\\theta_2 = 1.5(${sin1.toFixed(1)}) = ${sin2}\\).`, solAr: `جيب زاوية الانكسار \\(${sin2}\\).`,
    }; },
    (i) => { const R = 16 + i * 4; const f = R / 2; return {
      ctxEn: `spherical concave mirror focal length #${i + 1}`, ctxAr: `البعد البؤري لمرآة كروية مقعرة #${i + 1}`,
      bodyEn: `a concave spherical mirror has radius of curvature \\(R = ${R}\\,\\text{cm}\\)`,
      bodyAr: `مرآة كروية مقعرة نصف قطر تكورها \\(${R}\\,\\text{cm}\\)`,
      askEn: 'the mirror focal length \\(f = R/2\\) in cm', askAr: 'البعد البؤري للمرآة بالسنتيمتر',
      val: f, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${R}, 2)`),
      solEn: `\\(f = R/2 = ${R}/2 = ${f}\\,\\text{cm}\\).`, solAr: `البعد البؤري \\(${f}\\,\\text{cm}\\).`,
    }; },
    (i) => { const nList = [1.2, 1.25, 1.5, 2.0, 2.5, 1.2, 1.25, 1.5, 2.0, 2.5]; const n = nList[i]; const v = Number((300 / n).toFixed(0)); return {
      ctxEn: `light propagation speed inside dielectric medium #${i + 1}`, ctxAr: `سرعة الضوء داخل وسط شفاف #${i + 1}`,
      bodyEn: `light (\\(c = 300\\,\\text{Mm/s}\\)) enters an optical medium of index \\(n = ${n}\\)`,
      bodyAr: `يدخل الضوء وسطاً معامل انكساره \\(n = ${n}\\)`,
      askEn: 'the light speed \\(v = c/n\\) in Mm/s (\\(10^6\\,\\text{m/s}\\))', askAr: 'سرعة الضوء في الوسط',
      val: v, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(30000, ${Math.round(n * 100)})`),
      solEn: `\\(v = 300/${n} = ${v}\\,\\text{Mm/s}\\).`, solAr: `سرعة الضوء \\(${v}\\).`,
    }; },
    (i) => { const ho = 4 + i; const si = 30; const so = 10; const hi = ho * (si / so); return {
      ctxEn: `optical lateral magnification image height #${i + 1}`, ctxAr: `ارتفاع الصورة من التكبير الجانبي #${i + 1}`,
      bodyEn: `an object of height \\(h_o = ${ho}\\,\\text{cm}\\) at \\(s_o = 10\\,\\text{cm}\\) forms a real image at \\(s_i = 30\\,\\text{cm}\\)`,
      bodyAr: `جسم طوله \\(${ho}\\,\\text{cm}\\) على بعد 10 سم يشكّل صورة على بعد 30 سم`,
      askEn: 'the image height magnitude \\(|h_i|\\) in cm', askAr: 'مقدار طول الصورة بالسنتيمتر',
      val: hi, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(3 * ${ho})`),
      solEn: `\\(|M| = 30/10 = 3\\), so \\(|h_i| = 3(${ho}) = ${hi}\\,\\text{cm}\\).`, solAr: `طول الصورة \\(${hi}\\,\\text{cm}\\).`,
    }; },
    (i) => { const n = [1.25, 1.6, 2.0, 2.5, 4.0, 1.25, 1.6, 2.0, 2.5, 4.0][i]; const sinC = Number((1 / n).toFixed(3)); return {
      ctxEn: `total internal reflection critical sine #${i + 1}`, ctxAr: `جيب الزاوية الحرجة للانعكاس الكلي #${i + 1}`,
      bodyEn: `an optical fiber core of refractive index \\(n = ${n}\\) faces air (\\(n_{\\text{air}} = 1\\))`,
      bodyAr: `ليف بصري معامل انكساره \\(n = ${n}\\) محاط بالهواء`,
      askEn: 'the critical-angle sine \\(\\sin\\theta_c = 1/n\\)', askAr: 'جيب الزاوية الحرجة',
      val: sinC, dec: 3, sympy_cert: H.sympyRatCert(`sp.Rational(100, ${Math.round(n * 100)})`),
      solEn: `\\(\\sin\\theta_c = 1/${n} = ${sinC}\\).`, solAr: `جيب الزاوية الحرجة \\(${sinC}\\).`,
    }; },
    (i) => { const f = -(10 + i * 2); const so = Math.abs(f); const si = -so / 2; return {
      ctxEn: `diverging lens virtual image location #${i + 1}`, ctxAr: `موقع الصورة التقديرية لعدسة مفرقة #${i + 1}`,
      bodyEn: `an object stands \\(s_o = ${so}\\,\\text{cm}\\) from a diverging lens of focal length \\(f = ${f}\\,\\text{cm}\\)`,
      bodyAr: `جسم على بعد \\(${so}\\,\\text{cm}\\) من عدسة مفرقة بعدها البؤري \\(${f}\\,\\text{cm}\\)`,
      askEn: 'the signed image distance \\(s_i\\) in cm', askAr: 'بعد الصورة بالإشارة بالسنتيمتر',
      val: si, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(-${so}, 2)`),
      solEn: `\\(1/s_i = -1/${so} - 1/${so} = -2/${so} \\Rightarrow s_i = ${si}\\,\\text{cm}\\).`, solAr: `بعد الصورة \\(${si}\\,\\text{cm}\\).`,
    }; },
  ],
  'apphys2-u6': [
    (i) => { const lam = 400 + i * 25; const L = 2; const d = 0.2; const dy = Number(((lam * L) / (d * 1000)).toFixed(2)); return {
      ctxEn: `Young double-slit fringe spacing #${i + 1}`, ctxAr: `تباعد الأهداب في تجربة شق يونغ #${i + 1}`,
      bodyEn: `laser light (\\(\\lambda = ${lam}\\,\\text{nm}\\)) passes slits \\(d = 0.2\\,\\text{mm}\\) apart onto a screen \\(L = 2\\,\\text{m}\\) away`,
      bodyAr: `يمر ليزر طوله الموجي \\(${lam}\\,\\text{nm}\\) عبر شقين تباعدهما \\(0.2\\,\\text{mm}\\) إلى شاشة تبعد \\(2\\,\\text{m}\\)`,
      askEn: 'the bright-fringe spacing \\(\\Delta y = \\lambda L/d\\) in mm', askAr: 'المسافة بين هدبين مضيئين بالمليمتر',
      val: dy, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${lam}, 100)`),
      solEn: `\\(\\Delta y = (${lam}\\times 10^{-9})(2)/(2\\times 10^{-4}) = ${dy}\\,\\text{mm}\\).`, solAr: `تباعد الأهداب \\(${dy}\\) مليمتر.`,
      figure: i < 6 ? { type: 'table', headers: ['Wavelength (nm)', 'd (mm)', 'L (m)'], rows: [[`${lam}`, '0.2', '2.0']] } : undefined,
    }; },
    (i) => { const v = 340; const f = [100, 170, 200, 340, 400, 500, 680, 850, 1000, 1700][i]; const lam = Number((v / f).toFixed(2)); return {
      ctxEn: `sound wave wavelength calculation #${i + 1}`, ctxAr: `الطول الموجي لموجة صوتية #${i + 1}`,
      bodyEn: `an acoustic wave travels at \\(v = 340\\,\\text{m/s}\\) with frequency \\(f = ${f}\\,\\text{Hz}\\)`,
      bodyAr: `تنتقل موجة صوتية بسرعة \\(340\\,\\text{m/s}\\) وتردد \\(${f}\\,\\text{Hz}\\)`,
      askEn: 'the wavelength \\(\\lambda = v/f\\) in meters', askAr: 'الطول الموجي بالمتر',
      val: lam, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(340, ${f})`),
      solEn: `\\(\\lambda = 340/${f} = ${lam}\\,\\text{m}\\).`, solAr: `الطول الموجي \\(${lam}\\,\\text{m}\\).`,
    }; },
    (i) => { const f1 = 220 + i * 20; const f2 = f1 + 3 + (i % 5); const fb = f2 - f1; return {
      ctxEn: `acoustic beat frequency interference #${i + 1}`, ctxAr: `تردد الضربات الصوتية #${i + 1}`,
      bodyEn: `two tuning forks vibrate simultaneously at \\(${f1}\\,\\text{Hz}\\) and \\(${f2}\\,\\text{Hz}\\)`,
      bodyAr: `تهتز شوكتان رنانتان بتردد \\(${f1}\\,\\text{Hz}\\) و\\(${f2}\\,\\text{Hz}\\)`,
      askEn: 'the heard beat frequency in Hz', askAr: 'تردد الضربات بالهرتز',
      val: fb, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${f2} - ${f1})`),
      solEn: `\\(f_{\\text{beat}} = |${f2} - ${f1}| = ${fb}\\,\\text{Hz}\\).`, solAr: `تردد الضربات \\(${fb}\\) هرتز.`,
    }; },
    (i) => { const L = 2; const n = 1 + (i % 5); const v = 40 + i * 8; const fn = (n * v) / (2 * L); return {
      ctxEn: `fixed-string standing wave harmonic frequency #${i + 1}`, ctxAr: `تردد التوافقية لموجة موقوفة على وتر #${i + 1}`,
      bodyEn: `a \\(2\\,\\text{m}\\) string fixed at both ends has wave speed \\(v = ${v}\\,\\text{m/s}\\) vibrating in harmonic \\(n = ${n}\\)`,
      bodyAr: `وتر طوله \\(2\\,\\text{m}\\) سرعة موجته \\(${v}\\,\\text{m/s}\\) يهتز في التوافقية \\(n = ${n}\\)`,
      askEn: 'the harmonic frequency \\(f_n = nv/(2L)\\) in Hz', askAr: 'تردد التوافقية بالهرتز',
      val: fn, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${n} * ${v}, 4)`),
      solEn: `\\(f_n = ${n}(${v})/4 = ${fn}\\,\\text{Hz}\\).`, solAr: `التردد يساوي \\(${fn}\\) هرتز.`,
    }; },
    (i) => { const I0 = 40 + i * 16; const Iout = I0 / 4; return {
      ctxEn: `Malus law polarizer 60-degree transmission #${i + 1}`, ctxAr: `قانون مالوس للاستقطاب عند 60 درجة #${i + 1}`,
      bodyEn: `polarized light of intensity \\(I_0 = ${I0}\\,\\text{W/m}^2\\) strikes an analyzer rotated \\(60^\\circ\\) (\\(\\cos 60^\\circ = 0.5\\))`,
      bodyAr: `يسقط ضوء مستقطب شدته \\(${I0}\\) على محلل بزاوية 60 درجة`,
      askEn: 'the transmitted intensity \\(I_0\\cos^2 60^\\circ\\) in \\(\\text{W/m}^2\\)', askAr: 'الشدة النافذة للضوء',
      val: Iout, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${I0}, 4)`),
      solEn: `\\(I = ${I0}(0.5)^2 = ${Iout}\\,\\text{W/m}^2\\).`, solAr: `الشدة النافذة \\(${Iout}\\).`,
    }; },
    (i) => { const L = [0.5, 1.0, 2.0, 4.0, 0.5, 1.0, 2.0, 4.0, 0.5, 1.0][i]; const v = 320; const f1 = v / (4 * L); return {
      ctxEn: `closed-one-end organ pipe fundamental #${i + 1}`, ctxAr: `التردد الأساسي لأنبوب مغلق من طرف واحد #${i + 1}`,
      bodyEn: `a tube closed at one end has length \\(L = ${L.toFixed(1)}\\,\\text{m}\\) with sound speed \\(320\\,\\text{m/s}\\)`,
      bodyAr: `أنبوب صوتي مغلق من طرف طوله \\(${L.toFixed(1)}\\,\\text{m}\\) وسرعة الصوت \\(320\\,\\text{m/s}\\)`,
      askEn: 'the fundamental frequency \\(f_1 = v/(4L)\\) in Hz', askAr: 'التردد الأساسي بالهرتز',
      val: f1, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(3200, 4 * ${Math.round(L * 10)})`),
      solEn: `\\(f_1 = 320/(4\\cdot ${L.toFixed(1)}) = ${f1}\\,\\text{Hz}\\).`, solAr: `التردد الأساسي \\(${f1}\\) هرتز.`,
    }; },
    (i) => { const n = 1.5; const lamAir = 600 + i * 30; const lamFilm = lamAir / n; return {
      ctxEn: `thin-film internal wavelength compression #${i + 1}`, ctxAr: `انضغاط الطول الموجي داخل غشاء رقيق #${i + 1}`,
      bodyEn: `monochromatic light of vacuum wavelength \\(\\lambda_0 = ${lamAir}\\,\\text{nm}\\) enters a soap film (\\(n = 1.5\\))`,
      bodyAr: `يدخل ضوء طوله الموجي \\(${lamAir}\\,\\text{nm}\\) غشاء رقيقاً معامل انكساره 1.5`,
      askEn: 'the wavelength inside the film (\\(\\lambda_0/n\\)) in nm', askAr: 'الطول الموجي داخل الغشاء بالنانومتر',
      val: lamFilm, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${lamAir} * 2, 3)`),
      solEn: `\\(\\lambda_{\\text{film}} = ${lamAir}/1.5 = ${lamFilm}\\,\\text{nm}\\).`, solAr: `الطول الموجي داخل الغشاء \\(${lamFilm}\\).`,
    }; },
    (i) => { const f0 = 400 + i * 40; const vs = 68; const v = 340; const fObs = (f0 * v) / (v - vs); return {
      ctxEn: `approaching siren Doppler frequency shift #${i + 1}`, ctxAr: `انزياح دوبلر لمصدر صوتي مقترب #${i + 1}`,
      bodyEn: `an ambulance siren (\\(f_0 = ${f0}\\,\\text{Hz}\\)) approaches a stationary listener at \\(v_s = 68\\,\\text{m/s}\\) (\\(v_{\\text{sound}} = 340\\,\\text{m/s}\\))`,
      bodyAr: `تقترب صافرة ترددها \\(${f0}\\,\\text{Hz}\\) بسرعة \\(68\\,\\text{m/s}\\) نحو مستمع ساكن`,
      askEn: 'the observed frequency \\(f_0 v/(v - v_s)\\) in Hz', askAr: 'التردد المسموع بالهرتز',
      val: fObs, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${f0} * 340, 272)`),
      solEn: `\\(f_{\\text{obs}} = ${f0}(340/272) = ${f0}(5/4) = ${fObs}\\,\\text{Hz}\\).`, solAr: `التردد المسموع \\(${fObs}\\) هرتز.`,
    }; },
  ],
  'apphys2-u7': [
    (i) => { const Ephot = 4.2 + i * 0.4; const phi = 2.0 + (i % 3) * 0.5; const Kmax = Number((Ephot - phi).toFixed(1)); return {
      ctxEn: `photoelectric maximum electron kinetic energy #${i + 1}`, ctxAr: `أقصى طاقة حركية في التأثير الكهروضوئي #${i + 1}`,
      bodyEn: `photons of energy \\(${Ephot.toFixed(1)}\\,\\text{eV}\\) illuminate a metal cathode of work function \\(\\phi = ${phi.toFixed(1)}\\,\\text{eV}\\)`,
      bodyAr: `تسقط فوتونات طاقتها \\(${Ephot.toFixed(1)}\\,\\text{eV}\\) على فلز دالة شغله \\(${phi.toFixed(1)}\\,\\text{eV}\\)`,
      askEn: 'the maximum photoelectron kinetic energy \\(K_{\\max}\\) in eV', askAr: 'أقصى طاقة حركية للإلكترونات بوحدة eV',
      val: Kmax, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(Ephot * 10)} - ${Math.round(phi * 10)}, 10)`),
      solEn: `\\(K_{\\max} = E_{\\text{photon}} - \\phi = ${Ephot.toFixed(1)} - ${phi.toFixed(1)} = ${Kmax}\\,\\text{eV}\\).`, solAr: `أقصى طاقة حركية \\(${Kmax}\\).`,
    }; },
    (i) => { const lamList = [200, 248, 310, 400, 496, 500, 620, 800, 1000, 1240]; const lam = lamList[i]; const E = Number((1240 / lam).toFixed(2)); return {
      ctxEn: `photon energy from wavelength hc/λ #${i + 1}`, ctxAr: `طاقة الفوتون من طوله الموجي #${i + 1}`,
      bodyEn: `a laser emits photons of wavelength \\(\\lambda = ${lam}\\,\\text{nm}\\) (use \\(hc = 1240\\,\\text{eV}\\cdot\\text{nm}\\))`,
      bodyAr: `يبعث ليزر فوتونات طولها الموجي \\(${lam}\\,\\text{nm}\\)`,
      askEn: 'the energy per photon in electron-volts (eV)', askAr: 'طاقة الفوتون الواحد بوحدة eV',
      val: E, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(1240, ${lam})`),
      solEn: `\\(E = 1240/${lam} = ${E}\\,\\text{eV}\\).`, solAr: `طاقة الفوتون \\(${E}\\).`,
    }; },
    (i) => { const N0 = 160 * (i + 1); const k = 1 + (i % 4); const rem = N0 / Math.pow(2, k); return {
      ctxEn: `radioactive isotope half-life decay #${i + 1}`, ctxAr: `الاضمحلال الإشعاعي بعد عدة أعمار نصف #${i + 1}`,
      bodyEn: `a medical isotope starts with \\(N_0 = ${N0}\\) MBq activity and decays for exactly \\(${k}\\) half-lives`,
      bodyAr: `يبدأ نظير مشع بنشاط \\(${N0}\\) ويضمحل خلال \\(${k}\\) عمر نصف`,
      askEn: 'the remaining activity in MBq', askAr: 'النشاط الإشعاعي المتبقي',
      val: rem, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${N0}, 2**${k})`),
      solEn: `\\(N = ${N0}/2^{${k}} = ${rem}\\,\\text{MBq}\\).`, solAr: `النشاط المتبقي \\(${rem}\\).`,
    }; },
    (i) => { const A = 210 + i * 4; const Anew = A - 4; return {
      ctxEn: `alpha decay daughter mass number #${i + 1}`, ctxAr: `العدد الكتلي للنواة الناتجة عن اضمحلال ألفا #${i + 1}`,
      bodyEn: `a heavy radioisotope of mass number \\(A = ${A}\\) undergoes single alpha (\\(^4_2\\text{He}\\)) emission`,
      bodyAr: `تطلق نواة ثقيلة عددها الكتلي \\(${A}\\) جسيم ألفا واحداً`,
      askEn: 'the daughter nucleus mass number', askAr: 'العدد الكتلي للنواة الوليدة',
      val: Anew, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${A} - 4)`),
      solEn: `Alpha decay subtracts 4 nucleons: \\(${A} - 4 = ${Anew}\\).`, solAr: `العدد الكتلي الجديد \\(${Anew}\\).`,
    }; },
    (i) => { const Z = 78 + i * 2; const Znew = Z + 1; return {
      ctxEn: `beta-minus decay atomic number shift #${i + 1}`, ctxAr: `العدد الذري في اضمحلال بيتا السالب #${i + 1}`,
      bodyEn: `an unstable nucleus with atomic number \\(Z = ${Z}\\) undergoes \\(\\beta^-\\) decay (\\(n \\to p + e^- + \\bar{\\nu}_e\\))`,
      bodyAr: `تخضع نواة عددها الذري \\(${Z}\\) لاضمحلال بيتا السالب`,
      askEn: 'the daughter atomic number', askAr: 'العدد الذري للنواة الناتجة',
      val: Znew, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${Z} + 1)`),
      solEn: `Converting a neutron to a proton increases \\(Z\\) by 1 to \\(${Znew}\\).`, solAr: `العدد الذري الجديد \\(${Znew}\\).`,
    }; },
    (i) => { const E2 = -(1.5 + i * 0.2); const E1 = -(5.5 + i * 0.2); const dE = Number((E2 - E1).toFixed(1)); return {
      ctxEn: `atomic emission line transition energy #${i + 1}`, ctxAr: `طاقة فوتون الانبعاث الذري #${i + 1}`,
      bodyEn: `an electron drops from level \\(E_2 = ${E2.toFixed(1)}\\,\\text{eV}\\) down to \\(E_1 = ${E1.toFixed(1)}\\,\\text{eV}\\)`,
      bodyAr: `يهبط إلكترون من مستوى \\(${E2.toFixed(1)}\\,\\text{eV}\\) إلى \\(${E1.toFixed(1)}\\,\\text{eV}\\)`,
      askEn: 'the emitted photon energy in eV', askAr: 'طاقة الفوتون المنبعث بوحدة eV',
      val: dE, dec: 1, sympy_cert: H.sympyRatCert(`sp.Integer(4)`),
      solEn: `\\(\\Delta E = (${E2.toFixed(1)}) - (${E1.toFixed(1)}) = 4.0\\,\\text{eV}\\).`, solAr: `طاقة الفوتون \\(4.0\\) eV.`,
    }; },
    (i) => { const dm = 0.02 * (i + 1); const E = Number((dm * 930).toFixed(1)); return {
      ctxEn: `nuclear binding mass-defect energy #${i + 1}`, ctxAr: `طاقة الربط النووي من نقص الكتلة #${i + 1}`,
      bodyEn: `a nuclear reaction exhibits mass defect \\(\\Delta m = ${dm.toFixed(2)}\\,\\text{u}\\) (use \\(930\\,\\text{MeV/u}\\))`,
      bodyAr: `نقص الكتلة في تفاعل نووي يساوي \\(${dm.toFixed(2)}\\) وحدة كتلة ذرية`,
      askEn: 'the released nuclear energy in MeV', askAr: 'الطاقة النووية المتحررة بوحدة MeV',
      val: E, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(dm * 100)} * 930, 100)`),
      solEn: `\\(E = (${dm.toFixed(2)})(930) = ${E}\\,\\text{MeV}\\).`, solAr: `الطاقة المتحررة \\(${E}\\) MeV.`,
    }; },
    (i) => { const p = [1, 2, 4, 5, 8, 10, 16, 20, 25, 40][i]; const h = 40; const lam = Number((h / p).toFixed(2)); return {
      ctxEn: `de Broglie matter wavelength scaling #${i + 1}`, ctxAr: `تناسب طول موجة دي برولي المادية #${i + 1}`,
      bodyEn: `in scaled lab units where \\(h = 40\\), a particle carries momentum \\(p = ${p}\\)`,
      bodyAr: `في وحدات قياس مخبرية حيث \\(h = 40\\) وزخم الجسيم \\(p = ${p}\\)`,
      askEn: 'the de Broglie wavelength \\(\\lambda = h/p\\)', askAr: 'طول موجة دي برولي',
      val: lam, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(40, ${p})`),
      solEn: `\\(\\lambda = 40/${p} = ${lam}\\).`, solAr: `طول الموجة \\(${lam}\\).`,
    }; },
  ],
  'apphys2-u8': [
    (i) => { const x1 = 2; const x2 = 6; const m = 3 + i; const y1 = m * x1; const y2 = m * x2; return {
      ctxEn: `linearized best-fit slope extraction #${i + 1}`, ctxAr: `استخراج ميل الخط الأفضل مطابقة #${i + 1}`,
      bodyEn: `a linearized AP Physics 2 plot passes cleanly through \\((${x1}, ${y1})\\) and \\((${x2}, ${y2})\\)`,
      bodyAr: `يمر خط مستقيم خطّي عبر النقطتين \\((${x1}, ${y1})\\) و\\((${x2}, ${y2})\\)`,
      askEn: 'the best-fit line slope \\(\\Delta y/\\Delta x\\)', askAr: 'ميل الخط المستقيم',
      val: m, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${y2} - ${y1}, ${x2} - ${x1})`),
      solEn: `\\(\\text{slope} = (${y2}-${y1})/(${x2}-${x1}) = ${m}\\).`, solAr: `الميل يساوي \\(${m}\\).`,
      figure: i < 6 ? { type: 'plot', title: 'Linearized Fit', xLabel: 'X', yLabel: 'Y', xl: [0, 8], yl: [0, 40], fns: [{ expr: `${m}*x`, label: 'Best Fit' }], pts: [{ x: x1, y: y1, label: 'P1' }, { x: x2, y: y2, label: 'P2' }] } : undefined,
    }; },
    (i) => { const exp = 40 + i * 5; const meas = exp + 4; const err = Number(((4 / exp) * 100).toFixed(1)); const eList = [20, 25, 40, 50, 80, 100, 200, 25, 40, 50]; const ev = eList[i]; const dv = 1 + (i % 4); const pe = Number(((dv / ev) * 100).toFixed(2)); return {
      ctxEn: `experimental percent error audit #${i + 1}`, ctxAr: `حساب نسبة الخطأ التجريبي #${i + 1}`,
      bodyEn: `students measure \\(${ev + dv}\\) against an accepted reference value of \\(${ev}\\)`,
      bodyAr: `قاس الطلاب \\(${ev + dv}\\) مقابل قيمة مرجعية مقبولة \\(${ev}\\)`,
      askEn: 'the percent error (%)', askAr: 'النسبة المئوية للخطأ (%)',
      val: pe, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${dv} * 100, ${ev})`),
      solEn: `\\(\\%\\text{err} = (${dv}/${ev})\\times 100\\% = ${pe}\\%\\).`, solAr: `نسبة الخطأ \\(${pe}\\%\\).`,
    }; },
    (i) => { const slope = 4 + i * 2; const d = 2; const C = slope * d; return {
      ctxEn: `capacitor Q-vs-V slope interpretation #${i + 1}`, ctxAr: `تفسير ميل منحنى الشحنة والجهد #${i + 1}`,
      bodyEn: `plotting plate charge \\(Q\\) versus voltage \\(V\\) gives slope \\(${slope}\\,\\mu\\text{F}\\) for each of two identical parallel capacitors`,
      bodyAr: `يعطي ميل منحنى الشحنة والجهد \\(${slope}\\,\\mu\\text{F}\\) لكل مكثف من مكثفين متطابقين على التوازي`,
      askEn: 'the combined parallel capacitance in \\(\\mu\\text{F}\\)', askAr: 'السعة المكافئة على التوازي',
      val: C, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2 * ${slope})`),
      solEn: `Two identical parallel capacitors double capacitance to \\(${C}\\,\\mu\\text{F}\\).`, solAr: `السعة المكافئة \\(${C}\\).`,
    }; },
    (i) => { const slope = 5 + i; const V = 20; const R = Number((V / slope).toFixed(2)); const sList = [1, 2, 4, 5, 8, 10, 20, 2, 4, 5]; const s = sList[i]; const R2 = Number((20 / s).toFixed(2)); return {
      ctxEn: `I-vs-V ohmic plot resistance extraction #${i + 1}`, ctxAr: `استخراج المقاومة من ميل التيار والجهد #${i + 1}`,
      bodyEn: `an ohmic resistor plotted as \\(I\\) (vertical) versus \\(V\\) (horizontal) yields slope \\(${s}/20\\,\\Omega^{-1}\\)`,
      bodyAr: `ميل منحنى التيار مقابل الجهد يساوي \\(${s}/20\\) أوم عكسي`,
      askEn: 'the resistor value \\(R = 1/\\text{slope}\\) in ohms', askAr: 'قيمة المقاومة بالأوم',
      val: R2, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(20, ${s})`),
      solEn: `\\(R = 1/\\text{slope} = 20/${s} = ${R2}\\,\\Omega\\).`, solAr: `قيمة المقاومة \\(${R2}\\).`,
    }; },
    (i) => { const m = 2 + i; const invF = m; const f = Number((100 / invF).toFixed(2)); const yInt = [2, 4, 5, 8, 10, 20, 25, 4, 5, 10][i]; const foc = Number((100 / yInt).toFixed(2)); return {
      ctxEn: `1/si-vs-1/so thin-lens intercept focal length #${i + 1}`, ctxAr: `البعد البؤري من تقاطع منحنى مقلوب المسافات #${i + 1}`,
      bodyEn: `plotting \\(1/s_i\\) vs \\(1/s_o\\) yields y-intercept \\(${yInt}/100\\,\\text{cm}^{-1}\\)`,
      bodyAr: `يعطي رسم مقلوب بعد الصورة مقابل مقلوب بعد الجسم تقاطعاً صاديّاً \\(${yInt}/100\\)`,
      askEn: 'the experimental focal length \\(f\\) in cm', askAr: 'البعد البؤري التجريبي بالسنتيمتر',
      val: foc, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(100, ${yInt})`),
      solEn: `\\(f = 1/b = 100/${yInt} = ${foc}\\,\\text{cm}\\).`, solAr: `البعد البؤري \\(${foc}\\,\\text{cm}\\).`,
    }; },
    (i) => { const x = 2 + (i % 4); const y = 10 + i * 3; const prod = x * y; return {
      ctxEn: `Boyle law P-vs-1/V slope constant #${i + 1}`, ctxAr: `ثابت قانون بويل من منحنى الضغط ومقلوب الحجم #${i + 1}`,
      bodyEn: `an isothermal gas trial records \\(P = ${y}\\,\\text{kPa}\\) at \\(V = ${x}\\,\\text{L}\\)`,
      bodyAr: `سجلت تجربة متساوية الحرارة ضغطاً \\(${y}\\,\\text{kPa}\\) عند حجم \\(${x}\\,\\text{L}\\)`,
      askEn: 'the slope \\(nRT = PV\\) of a linearized \\(P\\)-vs-\\(1/V\\) graph (in \\(\\text{kPa}\\cdot\\text{L}\\))', askAr: 'ميل الخط المستقيم P مقابل 1/V',
      val: prod, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${x} * ${y})`),
      solEn: `\\(\\text{slope} = PV = (${y})(${x}) = ${prod}\\).`, solAr: `الميل يساوي \\(${prod}\\).`,
    }; },
    (i) => { const a = 12 + i * 2; const b = 16 + i * 2; const c = 20 + i * 2; const mean = (a + b + c) / 3; return {
      ctxEn: `replicate trial arithmetic mean #${i + 1}`, ctxAr: `المتوسط الحسابي لثلاث تجارب متكررة #${i + 1}`,
      bodyEn: `three repeated fringe-width trials yield \\(${a}\\,\\text{mm}\\), \\(${b}\\,\\text{mm}\\), and \\(${c}\\,\\text{mm}\\)`,
      bodyAr: `أعطت ثلاث محاولات قياس \\(${a}\\) و\\(${b}\\) و\\(${c}\\) مليمتر`,
      askEn: 'the mean measurement in mm', askAr: 'المتوسط الحسابي بالمليمتر',
      val: mean, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${a} + ${b} + ${c}, 3)`),
      solEn: `Mean \\(= (${a}+${b}+${c})/3 = ${mean}\\,\\text{mm}\\).`, solAr: `المتوسط \\(${mean}\\).`,
    }; },
    (i) => { const slope = 4 + i * 2; const lam = 0.5; const invD = slope / lam; return {
      ctxEn: `double-slit Δy-vs-L slope slit spacing #${i + 1}`, ctxAr: `تباعد الشقين من ميل منحنى الأهداب والطول #${i + 1}`,
      bodyEn: `a linear plot of \\(\\Delta y\\) vs \\(L\\) has slope \\(${slope}\\times 10^{-3}\\) with \\(\\lambda = 0.5\\,\\mu\\text{m}\\)`,
      bodyAr: `ميل منحنى تباعد الأهداب مقابل مسافة الشاشة \\(${slope}\\times 10^{-3}\\) لطول موجي \\(0.5\\,\\mu\\text{m}\\)`,
      askEn: 'the ratio \\(\\text{slope}/\\lambda\\) in \\(\\text{mm}^{-1}\\)', askAr: 'نسبة الميل إلى الطول الموجي',
      val: invD, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2 * ${slope})`),
      solEn: `\\(1/d = ${slope}/0.5 = ${invD}\\,\\text{mm}^{-1}\\).`, solAr: `النسبة تساوي \\(${invD}\\).`,
    }; },
  ],
};

const CONCEPTS = {
  'apphys2-u1': [
    ['Isothermal vs adiabatic PV curve steepness', 'انحدار منحنى العملية الأديباتية مقارنة بمتساوية الحرارة', 'An adiabatic expansion loses internal energy as it performs work, causing temperature and pressure to drop more steeply than along an isotherm', 'تفقد العملية الأديباتية طاقة داخلية أثناء التمدد فينخفض الضغط والحرارة بحدة أكبر من متساوية الحرارة', [['Isothermal curves drop steeper than adiabats on PV diagrams', 'منحنى متساوية الحرارة أشد انحداراً'], ['Adiabatic processes exchange large heat with a bath', 'تتبادل الأديباتية حرارة كبيرة مع الوسط'], ['Internal energy rises during adiabatic expansion', 'تزداد الطاقة الداخلية في التمدد الأديباتي']]],
    ['Maxwell-Boltzmann molecular speed shift with T', 'انزياح توزيع ماكسويل-بولتزمان مع الحرارة', 'Heating an ideal gas broadens the Maxwell-Boltzmann curve and shifts its peak toward higher speeds while keeping total area under the curve constant', 'يسطح التسخين المنحنى ويزيح قمته نحو سرعات أعلى مع بقاء المساحة الكلية ثابتة', [['Heating makes the speed distribution taller and narrower', 'يجعل التسخين التوزيع أطول وأضيق'], ['All molecules at 300 K share one single identical speed', 'تتحرك جميع الجزيئات بالسرعة نفسها'], ['Lighter gas molecules move slower than heavier ones at equal T', 'تتحرك الجزيئات الأخف أبطأ عند الحرارة نفسها']]],
    ['Second law entropy & Carnot impossibility', 'القانون الثاني للإنتروبيا واستحالة محرك 100%', 'Total entropy of an isolated system never decreases, forbidding any cyclic heat engine from converting 100% of absorbed heat into mechanical work', 'لا تنقص الإنتروبيا الكلية لنظام معزول أبداً مما يستحيل معه محرك حراري بكفاءة 100%', [['A reversible Carnot engine achieves 100% efficiency at room temperature', 'يحقق محرك كارنو كفاءة 100% عند حرارة الغرفة'], ['Heat spontaneously flows from cold reservoirs to hot reservoirs', 'تنتقل الحرارة تلقائياً من البارد للساخن'], ['Entropy decreases inside every closed spontaneous mixing process', 'تنقص الإنتروبيا في المزج التلقائي']]],
    ['Isochoric zero-work heat addition', 'انعدام الشغل في العملية متساوية الحجم', 'At constant volume (ΔV = 0), no boundary work occurs (W = 0), so all absorbed heat goes directly into increasing internal energy ΔU = Q', 'عند ثبات الحجم يكون الشغل صفراً وتذهب كل الحرارة الممتصة لزيادة الطاقة الداخلية', [['Isochoric heating does maximum positive expansion work', 'يبذل التسخين ثابت الحجم أقصى شغل'], ['Temperature stays constant during isochoric heating', 'تبقى الحرارة ثابتة عند التسخين ثابت الحجم'], ['Internal energy stays zero in an isochoric process', 'يبقى تغير الطاقة الداخلية صفراً']]],
    ['Thermal equilibrium & kinetic temperature', 'الاتزان الحراري ودرجة الحرارة الحركية', 'Absolute Kelvin temperature measures average translational kinetic energy per molecule independently of molecular mass', 'تقيس درجة الحرارة المطلقة بالكلفن متوسط الطاقة الحركية الانتقالية للجزيء باستقلال عن كتلته', [['Heavier gas molecules have higher average kinetic energy at the same T', 'للجزيئات الأثقل طاقة حركية متوسطة أكبر'], ['Doubling Celsius temperature from 20°C to 40°C doubles molecular KE', 'مضاعفة الدرجة المئوية يضاعف الطاقة الحركية'], ['Thermal conduction stops when both blocks have equal thermal energy', 'يتوقف التوصيل عند تساوي الطاقة الكلية لا الحرارة']]],
    ['Closed cyclic process ΔU = 0', 'انعدام التغير الصافي للطاقة الداخلية في دورة مغلقة', 'Because internal energy U is a state function, ΔU = 0 over any complete thermodynamic cycle, making net work equal net heat absorbed', 'بما أن الطاقة الداخلية دالة حالة فإن تغيرها عبر دورة كاملة صفر ويساوي الشغل الصافي الحرارة الصافية', [['Net internal energy increases steadily after every complete cycle', 'تزداد الطاقة الداخلية بعد كل دورة'], ['Counterclockwise PV cycles produce positive net work output', 'تنتج الدورة عكس عقارب الساعة شغلاً موجباً'], ['Work is a state function independent of the PV path', 'الشغل دالة حالة مستقلة عن المسار']]],
    ['Heat transfer modes: conduction, convection, radiation', 'طرق انتقال الحرارة: التوصيل والحمل والإشعاع', 'Thermal radiation transfers energy via electromagnetic waves through vacuum scaling as T^4, whereas conduction and convection require a material medium', 'ينقل الإشعاع الحراري الطاقة عبر الفراغ بتناسب مع القوة الرابعة للحرارة بينما يتطلب التوصيل والحمل وسطاً مادياً', [['Convection transfers heat efficiently through outer space vacuum', 'ينقل الحمل الحرارة عبر فراغ الفضاء'], ['Black matte surfaces radiate less energy than shiny mirrors', 'تشع الأسطح السوداء أقل من المرايا'], ['Conduction rate rises proportionally with rod length L', 'يزداد التوصيل بزيادة طول القضيب']]],
    ['Sign convention in AP Physics 2 first law', 'اصطلاح الإشارات في القانون الأول بفيزياء AP 2', 'In ΔU = Q + W (where W = -PΔV is work done ON the gas), compression does positive work on the gas while expansion does negative work on the gas', 'في الصيغة ΔU = Q + W يكون الشغل المبذول على الغاز موجباً في الانضغاط وسالباً في التمدد', [['Expanding gas receives positive work W > 0 from the piston', 'يتلقى الغاز شغلاً موجباً عند التمدد'], ['Heat leaving the gas carries a positive sign Q > 0', 'تحمل الحرارة الخارجة إشارة موجبة'], ['Compressing a gas adiabatically lowers its temperature', 'يخفض الانضغاط الأديباتي حرارة الغاز']]],
  ],
  'apphys2-u2': [
    ['Conductors in electrostatic equilibrium', 'الموصلات في حالة الاتزان الكهروستاتيكي', 'Inside a solid or hollow conductor at equilibrium, the electric field is zero, all excess charge resides on the outer surface, and the entire conductor is equipotential', 'ينعدم المجال داخل الموصل في الاتزان وتستقر الشحنة على سطحه الخارجي ويكون متساوي الجهد', [['Excess static charge gathers uniformly at the center of a metal sphere', 'تتجمع الشحنة في مركز الكرة المعدنية'], ['Electric field lines strike a conductor surface tangentially', 'تكون خطوط المجال مماسية لسطح الموصل'], ['Electric potential must equal zero inside every conductor', 'يجب أن يساوي الجهد صفراً داخل الموصل']]],
    ['Equipotential surfaces perpendicular to E-field', 'تعامد سطوح تساوي الجهد مع خطوط المجال الكهربائي', 'Electric field lines always cross equipotential surfaces at 90° and point strictly toward decreasing electric potential; moving along an equipotential does zero electric work', 'تتعامد خطوط المجال مع سطوح تساوي الجهد وتشير نحو الجهد الأقل ولا يُبذل شغل على سطح تساوي الجهد', [['Electric field lines run parallel to equipotential contours', 'توازي خطوط المجال سطوح تساوي الجهد'], ['Electric field points toward higher positive electric potential', 'يشير المجال نحو الجهد الأعلى'], ['Positive charges naturally accelerate from low to high potential', 'تتسارع الشحنة الموجبة نحو الجهد الأعلى']]],
    ['Dielectric insertion: battery connected vs isolated', 'إدخال عازل في مكثف متصل ببطارية مقابل معزول', 'Inserting a dielectric raises C = κC0; with a battery connected V stays fixed so Q and U increase by κ, whereas isolated Q stays fixed so V and U decrease by 1/κ', 'يزيد العازل السعة فيزداد Q وU مع البطارية الثابتة الجهد، بينما يقل V وU في المكثف المعزول ثابت الشحنة', [['Inserting a dielectric into an isolated capacitor increases stored energy', 'يزيد العازل طاقة مكثف معزول'], ['Dielectric slabs decrease capacitance by blocking field lines', 'يقلل العازل السعة الكهربائية'], ['Battery voltage drops by 1/κ when a dielectric is inserted', 'ينخفض جهد البطارية عند إدخال العازل']]],
    ['Charging by induction & grounding sequence', 'الشحن بالحث والتأريض الكهربائي', 'Bringing a charged rod near a neutral metal sphere, grounding it, removing the ground first, then removing the rod leaves a permanent net opposite charge', 'تقريب قضيب مشحون ثم التأريض ثم فصل التأريض قبل إبعاد القضيب يترك شحنة دائمة معاكسة', [['Removing the charged rod before disconnecting ground preserves net charge', 'إبعاد القضيب قبل فصل التأريض يحفظ الشحنة'], ['Charging by induction requires physical contact with the charged rod', 'يتطلب الحث تلامساً مباشراً'], ['Protons flow freely through metal grounding wires', 'تتدفق البروتونات عبر سلك التأريض المعدني']]],
    ['Vector field vs scalar potential superposition', 'التراكب المتجهي للمجال مقابل القياسي للجهد', 'At the midpoint between two equal positive charges, electric fields cancel to zero vectorially while scalar potentials add constructively to 2kQ/r', 'في منتصف المسافة بين شحنتين موجبتين متساويتين يلغى المجالان بينما يُجمع الجهدان القياسيان', [['Zero electric field at a point guarantees zero electric potential there', 'انعدام المجال يضمن انعدام الجهد دائماً'], ['Electric potential is a vector requiring x and y components', 'الجهد الكهربائي كمية متجهة'], ['Two opposite equal charges have zero electric field at their midpoint', 'ينعدم المجال بين شحنتين متساويتين متعاكستين']]],
    ['Negative charge potential energy sign', 'إشارة طاقة الوضع الكهربائية لشحنة سالبة', 'Moving an electron (q < 0) toward higher electric potential V lowers its electric potential energy U = qV and increases its kinetic energy', 'تحريك الإلكترون السالب نحو جهد أعلى يخفض طاقة وضعه ويزيد طاقته الحركية', [['Electrons spontaneously accelerate toward lower electric potential', 'تتسارع الإلكترونات نحو الجهد الأقل'], ['Negative charges always have negative kinetic energy', 'طاقة حركة الشحنة السالبة سالبة'], ['Potential energy depends only on V regardless of test charge sign', 'لا تعتمد طاقة الوضع على إشارة الشحنة']]],
    ['Parallel-plate uniform field independence of separation', 'ثبات المجال المنتظم للوحين المعزولين', 'For an isolated charged parallel-plate capacitor, E = Q/(ε0A) stays constant when plate spacing d increases, causing voltage V = Ed and energy U to rise', 'يبقى المجال ثابتاً في مكثف معزول عند زيادة المسافة بين اللوحين فيرتفع الجهد والطاقة', [['Pulling isolated capacitor plates apart reduces stored energy', 'إبعاد اللوحين المعزولين يقلل الطاقة المخزنة'], ['Electric field doubles when isolated plates are pulled apart', 'يتضاعف المجال عند إبعاد اللوحين المعزولين'], ['Zero external work is required to separate oppositely charged plates', 'لا يلزم شغل لإبعاد لوحين متعاكسي الشحنة']]],
    ['Electrostatic shielding (Faraday cage)', 'الحجب الكهروستاتيكي وقفص فاراداي', 'Free electrons in a closed conducting shell redistribute instantaneously to cancel external static electric fields everywhere inside the hollow cavity', 'يعيد توزيع الإلكترونات الحرة في غلاف موصل إلغاء أي مجال كهربائي خارجي ساكن داخل التجويف', [['Faraday cages amplify external static fields inside the cavity', 'يضخم قفص فاراداي المجال الخارجي'], ['Plastic boxes provide better electrostatic shielding than copper', 'الصناديق البلاستيكية تحجب المجال أفضل من النحاس'], ['Charges inside a hollow cavity feel strong force from external rods', 'تتأثر الشحنات داخل الموصل بقوة من الخارج']]],
  ],
  'apphys2-u3': [
    ['Kirchhoff junction & loop conservation laws', 'قانونا كيرشوف لحفظ الشحنة والطاقة', 'Kirchhoff junction rule (ΣI_in = ΣI_out) expresses conservation of electric charge, while the loop rule (ΣΔV = 0) expresses conservation of energy', 'يعبر قانون الوصلة عن حفظ الشحنة بينما يعبر قانون الحلقة عن حفظ الطاقة', [['Kirchhoff junction rule derives from conservation of momentum', 'يشتق قانون الوصلة من حفظ الزخم'], ['Voltage increases across every resistor along the current direction', 'يرتفع الجهد عبر المقاومات مع اتجاه التيار'], ['Current is consumed and shrinks after passing through a resistor', 'يُستهلك التيار ويقل بعد مروره بمقاومة']]],
    ['RC circuit t = 0 and t -> infinity limits', 'حدود دائرة RC عند لحظة الإغلاق والاستقرار', 'An initially uncharged capacitor acts like a zero-resistance short wire at t = 0 and like an open broken circuit once fully charged at steady state', 'يتصرف المكثف الفارغ كسلك مغلق عند t=0 وكدائرة مفتوحة عند تمام الشحن', [['An uncharged capacitor blocks all current at t = 0', 'يمنع المكثف الفارغ التيار عند اللحظة صفر'], ['A fully charged DC capacitor carries maximum steady current forever', 'يمر تيار أقصى دائم في المكثف المشحون'], ['Time constant τ = RC depends on battery voltage', 'يعتمد الثابت الزمني على جهد البطارية']]],
    ['Adding parallel branches lowers equivalent resistance', 'إضافة فروع توازي يخفض المقاومة المكافئة', 'Wiring another resistor in parallel opens an extra current path, decreasing total Req and increasing total battery current while keeping ideal branch voltages equal', 'إضافة مقاومة على التوازي تفتح مساراً إضافياً فتخفض المقاومة المكافئة وترفع تيار البطارية الكلي', [['Adding a parallel bulb dims all other bulbs powered by an ideal battery', 'إضافة مصباح على التوازي يضعف إضاءة الباقي لبطارية مثالية'], ['Parallel equivalent resistance exceeds the largest individual resistor', 'المقاومة المكافئة للتوازي أكبر من أكبر مقاومة'], ['Current must be identical in unequal parallel resistors', 'يتساوى التيار في مقاومات توازي غير متساوية']]],
    ['Ideal ammeter vs voltmeter connection rules', 'توصيل الأميتر والفولتميتر المثاليين', 'An ideal ammeter has near-zero resistance and wires in series; an ideal voltmeter has near-infinite resistance and wires in parallel', 'للأميتر مقاومة شبه صفرية ويُوصل توالياً وللفولتميتر مقاومة شبه لانهائية ويُوصل توازياً', [['Ammeters connect in parallel across batteries with huge resistance', 'يُوصل الأميتر على التوازي بمقاومة ضخمة'], ['Voltmeters connect in series to measure loop current', 'يُوصل الفولتميتر على التوالي'], ['Connecting an ideal voltmeter in series increases circuit current', 'توصيل الفولتميتر على التوالي يزيد التيار']]],
    ['Series vs parallel bulb brightness comparison', 'مقارنة سطوع المصابيح على التوالي والتوازي', 'In series (same I), larger resistance dissipates more power (P = I²R); in parallel (same V), smaller resistance dissipates more power (P = V²/R)', 'في التوالي تستهلك المقاومة الأكبر قدرة أعلى بينما في التوازي تستهلك المقاومة الأصغر قدرة أعلى', [['Larger resistance always shines brighter in every circuit layout', 'المقاومة الأكبر أكثر سطوعاً دائماً'], ['Removing one parallel bulb turns off all remaining parallel branches', 'فصل مصباح على التوازي يطفئ باقي الفروع'], ['Series resistors split current equally while sharing full battery voltage', 'تقسم مقاومات التوالي التيار بالتساوي']]],
    ['Non-ideal battery internal resistance voltage drop', 'هبوط الجهد الطرفي بسبب المقاومة الداخلية', 'Drawing higher current from a real battery increases internal Ir drop, reducing terminal voltage V_t = ε - Ir below open-circuit emf', 'سحب تيار أكبر يرفع الهبوط الداخلي Ir فيخفض الجهد الطرفي عن القوة الدافعة', [['Terminal voltage rises above emf as load current increases', 'يرتفع الجهد الطرفي فوق القوة الدافعة بزيادة التيار'], ['Internal resistance disappears once a switch closes', 'تختفي المقاومة الداخلية عند غلق المفتاح'], ['Open-circuit terminal voltage is zero for a real battery', 'الجهد الطرفي صفر في الدائرة المفتوحة']]],
    ['Ohmic vs non-ohmic I-V characteristic curves', 'الموصلات الأومية مقابل غير الأومية', 'Ohmic resistors exhibit constant resistance (linear I-V through the origin), whereas hot tungsten filaments and diodes show nonlinear curved I-V graphs', 'تُظهر المقاومات الأومية علاقة خطية ثابتة الميل بينما تنحني علاقة الفتيل الساخن والدايود', [['All electronic components strictly obey constant-R Ohm law', 'تتبع كل المكونات قانون أوم خطياً'], ['Heating a metallic filament decreases its electrical resistivity', 'تسخين سلك معدني يخفض مقاوميته'], ['A horizontal I-V line indicates zero resistance', 'الخط الأفقي يعني مقاومة صفرية']]],
    ['Drift velocity vs electromagnetic signal speed', 'سرعة الانسياق مقابل سرعة الإشارة الكهربائية', 'Electrons drift slowly at millimeters per second while the electric field propagates along the wire near light speed, lighting bulbs almost instantaneously', 'تنساق الإلكترونات ببطء شديد بينما ينتشر المجال الكهربائي قرب سرعة الضوء فيضيء المصباح فوراً', [['Individual electrons race through wires at the speed of light', 'تتحرك الإلكترونات بسرعة الضوء داخل الأسلاك'], ['Electric charge travels only when wires are supercooled', 'تتحرك الشحنة عند التبريد الفائق فقط'], ['Batteries supply all the free electrons originally absent in copper wire', 'توفر البطارية كل الإلكترونات الحرة للسلك']]],
  ],
  'apphys2-u4': [
    ['Zero work done by magnetic force on moving charges', 'انعدام شغل القوة المغناطيسية على الشحنات المتحركة', 'Because F_B = q(v × B) is always perpendicular to velocity v, magnetic fields change direction (curving trajectories into circles) without altering speed or kinetic energy', 'تتعامد القوة المغناطيسية مع السرعة دائماً فتغير اتجاه المسار دون تغيير مقدار السرعة أو الطاقة الحركية', [['Static magnetic fields accelerate protons to higher speeds', 'تزيد المجالات المغناطيسية الساكنة سرعة البروتونات'], ['Stationary charges feel maximum magnetic force in strong B-fields', 'تشعر الشحنة الساكنة بأقصى قوة مغناطيسية'], ['Magnetic force points parallel to the magnetic field lines', 'تشير القوة المغناطيسية بموازاة خطوط المجال']]],
    ['Lenz law induced-current opposition', 'قانون لنز ومقاومة التغير في التدفق المغناطيسي', 'An induced current always creates its own magnetic field opposing the CHANGE in external magnetic flux, conserving energy', 'يولّد التيار المستحث مجالاً مغناطيسياً يعاكس التغير في التدفق المغناطيسي تحقيقاً لحفظ الطاقة', [['Induced currents always oppose the magnetic field itself even when steady', 'يعاكس التيار المستحث المجال نفسه حتى لو كان ثابتاً'], ['Constant huge magnetic flux induces a huge steady current', 'يولّد التدفق الثابت الكبير تياراً مستحثاً كبيراً'], ['Lenz law accelerates falling magnets faster than g inside copper pipes', 'يسارع قانون لنز المغناطيس الساقط داخل أنبوب نحاسي']]],
    ['Parallel current-carrying wire attraction/repulsion', 'تجاذب وتنافر الأسلاك المتوازية الحاملة للتيار', 'Parallel wires carrying currents in the SAME direction attract magnetically, whereas antiparallel currents repel', 'يتجاذب سلكان متوازيان يحملان تيارين في الاتجاه نفسه ويتنافران إذا كانا متعاكسين', [['Same-direction parallel currents repel each other strongly', 'تتنافر التيارات المتوازية في الاتجاه نفسه'], ['Parallel wires exert zero magnetic force unless connected in series', 'لا تؤثر الأسلاك المتوازية بقوة مغناطيسية'], ['Magnetic force on parallel wires depends only on wire mass', 'تعتمد القوة على كتلة السلك فقط']]],
    ['Right-hand rule sign reversal for electrons', 'عكس اتجاه قاعدة اليد اليمنى للإلكترونات السالبة', 'For negatively charged particles (electrons), the magnetic force qv × B points strictly opposite to the right-hand palm direction for positive charges', 'بالنسبة للشحنة السالبة يكون اتجاه القوة المغناطيسية معاكساً تماماً لناتج قاعدة اليد اليمنى للشحنة الموجبة', [['Electrons and protons curve in the exact same circular direction', 'ينحرف الإلكترون والبروتون في الاتجاه نفسه'], ['Magnetic force vanishes when velocity is perpendicular to B', 'تنعدم القوة عند التعامد مع المجال'], ['Negative charges spiral strictly along magnetic field lines regardless of v', 'تتحرك الشحنة السالبة بموازاة المجال دائماً']]],
    ['Magnetic field lines form closed continuous loops', 'انغلاق خطوط المجال المغناطيسي وغياب الأقطاب المفردة', 'Magnetic field lines have no beginning or end (no isolated magnetic monopoles), exiting north poles outside magnets and continuing south-to-north internally', 'تشكّل خطوط المجال المغناطيسي حلقات مغلقة متصلة دون وجود قطب مغناطيسي مفرد', [['Cutting a bar magnet in half isolates a pure north monopole', 'قطع مغناطيس يعزل قطباً شمالياً مفرداً'], ['Magnetic field lines terminate permanently on negative charges', 'تنتهي خطوط المجال المغناطيسي على الشحنات السالبة'], ['Magnetic field is zero inside the interior of a bar magnet', 'ينعدم المجال المغناطيسي داخل قضيب المغناطيس']]],
    ['Solenoid uniform internal magnetic field', 'المجال المغناطيسي المنتظم داخل الملف اللولبي', 'Inside a long ideal solenoid, B = μ0nI is uniform and parallel to the central axis, depending on turns per unit length n and current I', 'يكون المجال داخل ملف لولبي طويل منتظماً وموازياً للمحور ويعتمد على كثافة اللفات والتيار', [['Solenoid internal field drops as 1/r² from the axis', 'يتناقص مجال الملف اللولبي وفق 1/r²'], ['Doubling both total turns N and length L doubles internal B', 'مضاعفة اللفات والطول معاً يضاعف المجال'], ['Solenoid magnetic field points radially outward through the coils', 'يتجه مجال الملف اللولبي شعاعياً للخارج']]],
    ['Motivated magnetic flux change mechanisms', 'طرق تغيير التدفق المغناطيسي لتوليد الحث', 'Faraday emf arises whenever B changes, loop area A changes, or loop orientation angle θ rotates relative to B', 'تنشأ القوة الدافعة الحثية عند تغير شدة المجال أو مساحة الحلقة أو زاوية ميلها', [['Translating a loop uniformly inside an infinite uniform B-field induces emf', 'تحريك حلقة بانتظام داخل مجال منتظم لا نهائي يولد حثاً'], ['Rotating a coil in a uniform B-field produces zero induced emf', 'تدوير ملف في مجال منتظم لا يولد حثاً'], ['A broken open wire loop carries large induced steady current', 'تحمل الحلقة المفتوحة تياراً مستحثاً كبيراً']]],
    ['Ferromagnetic domain alignment', 'اصطفاف النطاقات المغناطيسية في المواد الحديدية', 'Ferromagnets (iron, nickel, cobalt) possess microscopic magnetic domains that align strongly with external fields, amplifying B inside cores', 'تمتلك المواد الفيرومغناطيسية نطاقات مجهرية تصطف مع المجال الخارجي فتضخم شدة المجال', [['Aluminum and copper are strong permanent ferromagnets', 'الألمنيوم والنحاس مواد فيرومغناطيسية قوية'], ['Heating iron above its Curie temperature strengthens permanent magnetism', 'التسخين فوق درجة كوري يقوي المغنطة الدائمة'], ['Paramagnetic materials strongly repel all external magnetic fields', 'تتنافر المواد البارامغناطيسية بقوة مع المجالات']]],
  ],
  'apphys2-u5': [
    ['Real vs virtual image formation by lenses & mirrors', 'الصور الحقيقية مقابل التقديرية في العدسات والمرايا', 'Real images are formed by converging actual light rays (projectable on a screen and inverted for single optics), whereas virtual images come from diverging backward ray extensions (upright)', 'تتكون الصورة الحقيقية بتلاقي الأشعة الفعلية وتُستقبل على شاشة ومقلوبة، بينما التقديرية من امتداداتها ومعتدلة', [['Virtual images can be projected sharply onto a paper screen', 'يمكن استقبال الصورة التقديرية على شاشة ورقية'], ['Single diverging lenses form inverted real images of real objects', 'تكوّن العدسة المفرقة صورة حقيقية مقلوبة'], ['Convex security mirrors form magnified inverted real images', 'تكوّن المرايا المحدبة صوراً حقيقية مكبرة']]],
    ['Covering half of a converging lens', 'تغطية نصف عدسة مجمعة بورقة معتمة', 'Blocking the top half of a converging lens leaves the entire image completely intact at the exact same location, merely cutting image brightness in half', 'تغطية نصف العدسة يُبقي الصورة كاملة في موقعها نفسه لكن تنخفض إضاءتها إلى النصف فقط', [['Blocking the top half of a lens erases the top half of the image', 'إخفاء نصف العدسة يمحو نصف الصورة'], ['Blocking half a lens doubles its focal length', 'تغطية نصف العدسة يضاعف بعدها البؤري'], ['Blocking half a lens converts a real image into a virtual image', 'تحول تغطية نصف العدسة الصورة لتقديرية']]],
    ['Conditions for total internal reflection (TIR)', 'شرطا الانعكاس الكلي الداخلي', 'Total internal reflection occurs ONLY when light travels from higher refractive index to lower index (n1 > n2) at an incidence angle exceeding the critical angle', 'يحدث الانعكاس الكلي الداخلي فقط عند الانتقال من وسط أكبر معامل انكسار لأقل بزاوية سقوط أكبر من الحرجة', [['Total internal reflection happens when light goes from air into glass', 'يحدث الانعكاس الكلي عند الانتقال من الهواء للزجاج'], ['TIR occurs at normal incidence θ1 = 0°', 'يحدث الانعكاس الكلي عند السقوط العمودي'], ['Frequency of light doubles during total internal reflection', 'يتضاعف تردد الضوء في الانعكاس الكلي']]],
    ['Frequency invariance across refraction boundaries', 'ثبات تردد الضوء عند الانكسار بين وسطين', 'Crossing from air into glass leaves light frequency f completely unchanged while decreasing both wave speed v = c/n and wavelength λ = λ0/n', 'يبقى تردد الضوء ثابتاً عند عبور حد الانكسار بينما تقل سرعته وطوله الموجي بنسبة 1/n', [['Refraction into glass lowers photon frequency while keeping wavelength constant', 'يقل التردد ويبقى الطول الموجي ثابتاً عند الانكسار'], ['Light speeds up when entering diamond from air', 'تزداد سرعة الضوء عند دخوله الماس'], ['Bending away from the normal occurs when entering denser glass', 'ينحرف الضوء مبتعداً عن العمود عند دخول الزجاج']]],
    ['Sign conventions for thin lenses & spherical mirrors', 'اصطلاحات الإشارة للعدسات والمرايا الكروية', 'Converging lenses and concave mirrors have positive f; diverging lenses and convex mirrors have negative f; virtual images carry negative si and positive upright M', 'للمجمعة والمقعرة بعد بؤري موجب وللمفرقة والمحدبة سالب، وللصورة التقديرية بعد سالب وتكبير موجب', [['Convex mirrors have positive focal lengths', 'للمرايا المحدبة بعد بؤري موجب'], ['Negative magnification M means the image is upright', 'التكبير السالب يعني صورة معتدلة'], ['Objects placed at s_o < f before a converging lens form real images', 'الجسم داخل البؤرة لعدسة مجمعة يكوّن صورة حقيقية']]],
    ['Dispersion & prism chromatic splitting', 'التشتت اللوني للضوء عبر المنشور', 'Because refractive index n(λ) is slightly higher for shorter-wavelength violet light than red light in glass, violet bends more sharply through a prism', 'معامل انكسار الزجاج للبنفسجي أعلى قليلاً من الأحمر فينحرف البنفسجي بزاوية أكبر', [['Red light bends more strongly than violet light in a glass prism', 'ينحرف الأحمر أشد من البنفسجي في المنشور'], ['Prisms create new colors absent from incident white light', 'يخلق المنشور ألواناً غير موجودة في الضوء الأبيض'], ['Vacuum disperses violet and red light at different speeds', 'يشتت الفراغ الضوء الأحمر والبنفسجي بسرعتين مختلفتين']]],
    ['Plane mirror virtual image symmetry', 'تناظر الصورة التقديرية في المرآة المستوية', 'A flat mirror forms an upright, virtual, equal-sized (M = +1) image located the same distance behind the mirror as the object stands in front', 'تكوّن المرآة المستوية صورة تقديرية معتدلة مساوية للجسم وعلى البعد نفسه خلف المرآة', [['Plane mirror images are real and inverted', 'صور المرآة المستوية حقيقية ومقلوبة'], ['Stepping away from a flat mirror shrinks your minimum needed mirror height', 'الابتعاد يقلل طول المرآة اللازم لرؤية كامل جسمك'], ['Plane mirrors magnify objects when viewed up close', 'تكبّر المرآة المستوية الأجسام القريبة']]],
    ['Magnifying glass operating regime (s_o < f)', 'عمل العدسة المكبرة داخل البعد البؤري', 'Placing an object inside the focal point of a converging lens yields a magnified, upright virtual image on the same side as the object', 'وضع الجسم على مسافة أصغر من البعد البؤري لعدسة مجمعة يعطي صورة تقديرية معتدلة ومكبرة', [['A magnifying glass uses a diverging lens', 'تستخدم العدسة المكبرة عدسة مفرقة'], ['Object at exactly s_o = f produces a sharp image at s_i = f', 'الجسم عند البؤرة يكوّن صورة واضحة عند البؤرة'], ['A magnifying glass projects a magnified image onto a wall', 'تسقط العدسة المكبرة صورة مكبرة على الجدار']]],
  ],
  'apphys2-u6': [
    ['Transverse vs longitudinal waves & polarization', 'الموجات المستعرضة والطولية وظاهرة الاستقطاب', 'Only transverse waves (such as electromagnetic light) can be polarized; longitudinal sound waves oscillate parallel to propagation and cannot be polarized', 'تُستقطب الموجات المستعرضة كالضوء فقط، بينما لا تُستقطب موجات الصوت الطولية', [['Sound waves in air are easily polarized by plastic filters', 'يُستقطب الصوت في الهواء بسهولة'], ['Light waves are longitudinal pressure oscillations in air', 'الضوء موجة طولية ضاغطة'], ['Unpolarized light drops to zero intensity through one ideal polarizer', 'تنعدم شدة الضوء غير المستقطب عبر مستقطب واحد']]],
    ['Double-slit fringe spacing parameter scaling', 'تناسب تباعد أهداب الشق المزدوج مع المعاملات', 'Since Δy ≈ λL/d, switching to longer-wavelength red light or narrowing slit separation d widens fringe spacing, whereas submerging the apparatus in water shrinks λ and Δy', 'زيادة الطول الموجي أو تقليل تباعد الشقين يوسع الأهداب بينما الغمر في الماء يقلص الطول الموجي والتباعد', [['Increasing slit separation d spreads interference fringes farther apart', 'زيادة تباعد الشقين يوسع الأهداب'], ['Submerging a double-slit setup in water widens the interference pattern', 'غمر الشق المزدوج في الماء يوسع الأهداب'], ['Blue light produces wider double-slit fringes than red light', 'الضوء الأزرق يعطي أهداباً أوسع من الأحمر']]],
    ['Thin-film reflection π phase inversion', 'انقلاب الطور بمقدار π عند الانعكاس عن وسط أعلى كثافة', 'A light ray undergoes a λ/2 (180°) phase flip upon reflecting off a boundary to a higher-index medium (n2 > n1), and zero phase shift when n2 < n1', 'ينقلب طور الضوء بمقدار نصف طول موجي عند الانعكاس عن وسط أكبر معامل انكسار ولا ينقلب عند الأقل', [['Light never changes phase upon reflection from glass', 'لا يتغير طور الضوء عند الانعكاس عن الزجاج'], ['A vanishingly thin soap film in air looks maximally bright', 'يبدو غشاء الصابون الرقيق جداً شديد السطوع'], ['Phase inversion occurs when reflecting from water back into diamond', 'ينقلب الطور عند الانعكاس من الماء نحو الماس']]],
    ['Electromagnetic wave spectrum & vacuum speed', 'الطيف الكهرومغناطيسي وثبات سرعته في الفراغ', 'All electromagnetic waves (radio through gamma) travel at identical speed c = 3×10^8 m/s in vacuum, differing only in frequency and wavelength (c = λf)', 'تنتقل جميع الموجات الكهرومغناطيسية في الفراغ بالسرعة نفسها c وتختلف في التردد والطول الموجي فقط', [['Gamma rays travel much faster than radio waves in vacuum', 'تنتقل أشعة غاما أسرع من موجات الراديو في الفراغ'], ['X-rays have longer wavelengths than infrared light', 'لأشعة إكس طول موجي أطول من تحت الحمراء'], ['Electromagnetic waves require air molecules to propagate', 'تحتاج الموجات الكهرومغناطيسية للهواء للانتشار']]],
    ['Single-slit diffraction central maximum width', 'اتساع الهدب المركزي لحيود الشق المفرد', 'Narrowing a single slit spreads the central diffraction maximum wider (a sinθ = mλ), with the central bright peak twice as wide as side maxima', 'تضييق الشق المفرد يوسع الهدب المركزي للحيود ويكون عرضه ضعف عرض الأهداب الجانبية', [['Widening a single slit makes diffraction spreading much broader', 'توسيع الشق المفرد يزيد انفراج الحيود'], ['All diffraction bright fringes have identical widths', 'جميع أهداب الحيود متساوية العرض'], ['Diffraction vanishes completely for light waves', 'لا يحدث حيود للضوء']]],
    ['Standing wave harmonics in open vs closed pipes', 'توافقيات الأنابيب المفتوحة مقابل المغلقة من طرف', 'Pipes open at both ends support ALL integer harmonics (n = 1, 2, 3...), whereas pipes closed at one end support ONLY odd harmonics (n = 1, 3, 5...)', 'تدعم الأنابيب المفتوحة جميع التوافقيات الصحيحة بينما تدعم المغلقة من طرف التوافقيات الفردية فقط', [['Closed-one-end pipes resonate strongly at the 2nd harmonic', 'يرن الأنبوب المغلق عند التوافقية الثانية'], ['A displacement node sits at an open pipe end', 'تقع عقدة إزاحة عند الطرف المفتوح'], ['Increasing string tension decreases standing-wave frequency', 'زيادة شد الوتر تقلل تردد الموجة الموقوفة']]],
    ['Wave speed depends strictly on medium properties', 'اعتماد سرعة الموجة الميكانيكية على خصائص الوسط فقط', 'On a string v = √(T/μ) depends solely on tension and linear mass density; shaking faster raises frequency f and shrinks wavelength λ without altering wave speed', 'تعتمد سرعة الموجة على خصائص الوسط فقط، وهز الوتر أسرع يرفع التردد ويقلص الطول الموجي دون تغيير السرعة', [['Doubling oscillator frequency doubles wave speed along the same string', 'مضاعفة التردد تضاعف سرعة الموجة'], ['Larger wave amplitude makes sound travel faster in air', 'السعة الأكبر تسرّع الصوت في الهواء'], ['Wave pulses permanently bounce off each other instead of superposing', 'ترتد النبضات عن بعضها دون تراكب']]],
    ['Diffraction grating spectral resolution', 'دقة الفصل الطيفي في محزوز الحيود', 'Adding thousands of evenly spaced slits sharpens constructive maxima into bright narrow lines at d sinθ = mλ without moving peak angles', 'تزيد آلاف الشقوق في المحزوز حدة ولمعان الخطوط الطيفية عند الزوايا نفسها دون إزاحتها', [['More slits in a grating blur peaks into wide flat bands', 'تُضعف زيادة الشقوق حدة القمم'], ['Grating peak angles depend on total number of slits N', 'تعتمد زوايا القمم على عدد الشقوق الكلي'], ['Zero-order m = 0 fringe splits white light into a rainbow', 'يفصل الهدب الصفري الضوء الأبيض لقوس قزح']]],
  ],
  'apphys2-u7': [
    ['Photoelectric intensity vs frequency paradox', 'الفرق بين شدة الضوء وتردده في التأثير الكهروضوئي', 'Above threshold frequency f0, raising light intensity increases emitted electron current (more photons/s) without raising K_max, whereas raising frequency raises K_max = hf - φ', 'فوق تردد العتبة تزيد الشدة عدد الإلكترونات دون تغيير أقصى طاقة حركية، بينما يرفع التردد الطاقة الحركية القصوى', [['Brighter red light below threshold eventually ejects electrons if left on long enough', 'الضوء الأحمر الساطع دون العتبة يحرر إلكترونات بالانتظار'], ['Increasing light intensity increases the stopping potential', 'زيادة الشدة ترفع جهد الإيقاف'], ['Photoelectric emission requires classical wave energy accumulation over minutes', 'يتطلب الانبعاث تراكم الطاقة الكلاسيكية لدقائق']]],
    ['Stopping potential & Planck slope on Kmax-vs-f graph', 'جهد الإيقاف وميل ثابت بلانك على منحنى الطاقة والتردد', 'Plotting K_max vs frequency f gives a straight line whose slope is universal Planck constant h for ALL metals and whose y-intercept is -φ', 'ميل منحنى أقصى طاقة حركية مقابل التردد يساوي ثابت بلانك h لجميع الفلزات وتقاطعه الصادي يساوي سالب دالة الشغل', [['Different metals have completely different slopes on a K_max vs f graph', 'تختلف ميول الفلزات على منحنى الطاقة والتردد'], ['The x-intercept equals the work function φ directly in eV', 'التقاطع السيني يساوي دالة الشغل مباشرة'], ['Higher work function shifts the threshold frequency lower', 'دالة الشغل الأكبر تخفض تردد العتبة']]],
    ['Wave-particle duality & electron double-slit diffraction', 'ازدواجية الموجة والجسيم وحيود الإلكترونات', 'Electrons fired one at a time through a double slit still accumulate an interference pattern governed by de Broglie wavelength λ = h/p, confirming matter-wave probability amplitudes', 'تُظهر الإلكترونات المطلقة فرادى عبر شقين نمط تداخل موجي محكوم بطول موجة دي برولي', [['Single electrons cannot produce interference patterns when fired individually', 'لا تُكوّن الإلكترونات المفردة نمط تداخل'], ['Faster electrons have longer de Broglie wavelengths', 'للإلكترونات الأسرع طول موجة دي برولي أطول'], ['Macroscopic baseballs show wide visible diffraction through doorways', 'تُظهر كرات البيسبول حيوداً واضحاً عبر الأبواب']]],
    ['Compton scattering photon momentum & wavelength shift', 'تشتت كومبتون وزخم الفوتون وزيادة الطول الموجي', 'X-ray photons bouncing off free electrons transfer momentum (p = h/λ) and energy to the electron, emerging with strictly longer wavelength λ′ > λ', 'ينقل فوتون أشعة إكس زخماً وطاقة للإلكترون فيخرج بطول موجي أطول مما يثبت السلوك الجسيمي للضوء', [['Compton scattered photons emerge with shorter wavelength and higher energy', 'تخرج فوتونات كومبتون بطول موجي أقصر'], ['Massless photons carry zero linear momentum', 'لا تحمل الفوتونات زخماً خطياً'], ['Classical wave theory fully explains the Compton wavelength shift', 'تفسر النظرية الموجية الكلاسيكية إزاحة كومبتون']]],
    ['Discrete atomic absorption & emission line spectra', 'أطياف الامتصاص والانبعاث الخطية المنفصلة للذرات', 'Quantized atomic energy levels permit absorption or emission only of exact photon energies ΔE = hf, producing unique element-specific spectral fingerprints', 'تسمح مستويات الطاقة المكمّاة بامتصاص وانبعاث فوتونات محددة الطاقة فتنتج بصمة طيفية فريدة لكل عنصر', [['Excited low-pressure hydrogen gas emits a smooth continuous rainbow', 'يبعث غاز الهيدروجين طيفاً متصلاً ناعماً'], ['Electrons can orbit stably at any arbitrary continuous energy in atoms', 'تدور الإلكترونات بأي طاقة مستمرة'], ['Emission lines occur at different wavelengths than absorption lines for the same transition', 'تختلف أطوال الانبعاث عن الامتصاص للانتقال نفسه']]],
    ['Nuclear conservation laws in fission & fusion', 'قوانين الحفظ النووي في الانشطار والاندماج', 'All nuclear reactions conserve total nucleon number A, electric charge Z, and mass-energy (E = Δmc²); both heavy fission and light fusion move nuclei toward iron-56 peak binding energy per nucleon', 'تحفظ التفاعلات النووية العدد الكتلي والشحنة والكتلة-الطاقة، ويقرب كل من الانشطار والاندماج النوى نحو الحديد-56', [['Nuclear fission releases energy by destroying protons and electric charge', 'يفني الانشطار الشحنة الكهربائية'], ['Fusing heavy uranium nuclei releases enormous exothermic energy', 'يدمج اليورانيوم الثقيل لتحرير طاقة هائلة'], ['Mass of products strictly equals rest mass of reactants in exothermic fusion', 'كتلة النواتج تساوي تماماً كتلة المتفاعلات']]],
    ['Stochastic radioactive half-life invariance', 'ثبات عمر النصف العشوائي للاضمحلال الإشعاعي', 'Radioactive decay is an intrinsically quantum probabilistic process whose half-life is unaffected by temperature, pressure, or chemical bonding', 'الاضمحلال الإشعاعي عملية احتمالية كمية لا يتأثر عمر نصفها بالحرارة أو الضغط أو الروابط الكيميائية', [['Heating a radioactive sample halves its nuclear half-life', 'تسخين العينة يقلص عمر النصف'], ['After two half-lives, 100% of radioactive nuclei have decayed', 'بعد عمري نصف يضمحل 100% من النوى'], ['Chemical oxidation stops alpha emission from uranium', 'الأكسدة الكيميائية توقف إشعاع ألفا']]],
    ['Strong nuclear force vs Coulomb repulsion', 'القوة النووية القوية مقابل التنافر الكولومي', 'The short-range attractive strong nuclear force binds neighboring nucleons against long-range proton-proton Coulomb repulsion, requiring excess neutrons in heavy stable nuclei', 'تربط القوة النووية القوية قصيرة المدى النيوكليونات ضد التنافر الكولومي مما يتطلب فائض نيوترونات في النوى الثقيلة', [['Gravitational attraction holds protons together inside atomic nuclei', 'الجاذبية هي التي تمسك البروتونات داخل النواة'], ['The strong nuclear force acts over infinite macroscopic distances', 'تعمل القوة النووية القوية لمسافات لا نهائية'], ['Heavy stable nuclei contain far more protons than neutrons', 'تحتوي النوى الثقيلة المستقرة على بروتونات أكثر من النيوترونات']]],
  ],
  'apphys2-u8': [
    ['Linearizing power-law and inverse experimental models', 'خطية العلاقات الأسية والعكسية في المختبر', 'Transforming curved physics laws (such as P vs 1/V, 1/si vs 1/so, or K_max vs f) onto linear axes enables direct extraction of fundamental constants from the slope and intercept', 'تحويل العلاقات المنحنية لمحاور خطية يتيح استخراج الثوابت الفيزيائية مباشرة من الميل والتقاطع', [['Always calculate slopes using two raw data table points rather than the best-fit line', 'يُحسب الميل دائماً من نقطتي جدول خام لا من خط المطابقة'], ['Force every best-fit line through the origin even when an intercept is nonzero', 'يجب تمرير كل خط مستقيم بنقطة الأصل دائماً'], ['Curved plots cannot be transformed into linear graphs', 'لا يمكن تحويل المنحنيات لعلاقات خطية']]],
    ['Random vs systematic experimental error diagnosis', 'تشخيص الأخطاء العشوائية مقابل المنهجية', 'Random errors scatter data symmetrically and shrink with repeated averaging, whereas systematic errors (zero-offset calibration, stray light) bias all readings consistently in one direction', 'تتشتت الأخطاء العشوائية وتقل بالتكرار بينما تزيح الأخطاء المنهجية جميع القراءات في اتجاه واحد', [['Averaging 100 trials completely removes a broken zero-offset systematic bias', 'تكرار القياس يزيل الخطأ المنهجي تماماً'], ['Systematic errors only increase random scatter without shifting the mean', 'تزيد الأخطاء المنهجية التشتت العشوائي فقط'], ['Percent error requires no accepted reference value', 'لا يحتاج الخطأ المئوي لقيمة مرجعية']]],
    ['Controlling variables in AP experimental design FRQs', 'ضبط المتغيرات في أسئلة التصميم التجريبي', 'Valid AP experimental design holds all confounding variables fixed while sweeping one independent variable across a wide range with explicit instruments and multiple trials', 'يُثبّت التصميم التجريبي الصحيح المتغيرات الدخيلة ويغير متغيراً مستقلاً واحداً بوضوح مع تكرار المحاولات', [['Change three independent variables simultaneously to save lab time', 'غيّر ثلاثة متغيرات معاً لتوفير الوقت'], ['One single trial suffices for high-precision AP lab verification', 'تكفي محاولة واحدة للتحقق الدقيق'], ['Qualitative guesses replace explicit measuring equipment in AP rubrics', 'تغني التخمينات عن تسمية أجهزة القياس']]],
    ['Error-bar overlap & model consistency test', 'تداخل أشرطة الارتياب واختبار توافق النموذج', 'Two experimental values agree within uncertainty when their uncertainty intervals overlap, and a straight line fits data when it passes through error-bar ranges', 'يتفق قياسان تجريبياً عند تداخل نطاقي ارتيابهما، ويلائم الخط المستقيم البيانات عند مروره بأشرطة الخطأ', [['Any slight difference in mean values proves a fundamental law is false', 'أي فرق طفيف يثبت بطلان القانون'], ['Error bars represent human mistakes to be erased from graphs', 'تمثل أشرطة الخطأ أخطاءً يجب حذفها'], ['Smaller error bars indicate worse measurement precision', 'أشرطة الخطأ الأصغر تدل على دقة أسوأ']]],
    ['Slope calculation strictly from points ON the best-fit line', 'حساب الميل حصراً من نقطتين على خط المطابقة الأفضل', 'AP scoring rubrics require computing the best-fit slope from two widely spaced points lying directly on the drawn straight line, never off-line raw table rows', 'يشترط معيار AP حساب الميل من نقطتين متباعدتين تقعان فعلياً على الخط المرسوم', [['Pick two closely adjacent raw data points for highest slope precision', 'اختر نقطتين خام متقاربتين جداً لأعلى دقة'], ['Ignore axis unit prefixes like milli or micro when computing slopes', 'تجاهل البادئات المترية عند حساب الميل'], ['Slope is always dimensionless in physics graphs', 'الميل دائماً بلا وحدات في الفيزياء']]],
    ['Dimensional analysis & unit consistency checks', 'التحليل البُعدي وفحص تجانس الوحدات', 'Checking that derived symbolic expressions reduce to exact SI units (such as Ω·F = s for RC time constant) immediately catches missing factors or inverted ratios', 'فحص تجانس الوحدات الدولية للنتائج الرمزية يكشف فوراً أي خطأ جبري أو نسبة مقلوبة', [['Dimensional agreement alone guarantees every numerical factor like 1/2 is right', 'تطابق الوحدات يضمن صحة الثوابت العددية كالنصف'], ['Different physical units can be freely added in equations', 'يمكن جمع كميات بوحدات مختلفة'], ['Radians change the mass dimension of an equation', 'تغير الراديانات بُعد الكتلة']]],
    ['Limiting-case sanity checks on symbolic answers', 'فحص الحالات الحدية للإجابات الرمزية', 'Testing extreme limits (such as d -> 0, R -> infinity, or θ -> 0°) verifies whether a derived formula reproduces known physical behavior', 'اختبار الحدود القصوى للصيغة المشتقة يؤكد اتساقها مع السلوك الفيزيائي المعروف', [['Limiting cases are useless once numerical values are plugged in', 'الحالات الحدية بلا فائدة'], ['Valid formulas should diverge to infinity at ordinary finite parameters', 'يجب أن تتباعد الصيغة الصحيحة للانهاية'], ['Setting a variable to zero always makes every valid expression equal zero', 'تصفير متغير يجعل كل صيغة تساوي صفراً']]],
    ['Instrument resolution & parallax error minimization', 'دقة الجهاز وتقليل خطأ اختلاف المنظر', 'Reading analog scales and optical benches perpendicularly at eye level eliminates parallax bias, while precision is limited by instrument least-count resolution', 'قراءة التدريجات عمودياً بمستوى العين تزيل خطأ اختلاف المنظر وتحدد أصغر تدريجة دقة الجهاز', [['Viewing a ruler obliquely improves measurement accuracy', 'القراءة المائلة تزيد الدقة'], ['Digital multimeters have zero measurement uncertainty', 'أجهزة القياس الرقمية عديمة الارتياب'], ['Increasing sample size improves a ruler least-count division', 'زيادة المحاولات تصغر تدريج المسطرة']]],
  ],
};

function buildPhys2Frqs(chId) {
  const u = Number(chId.replace('apphys2-u', ''));
  const [sEn, sAr] = SYS[u - 1];
  const P = 100 + u * 20; const dV = 2 + (u % 3); const W = P * dV; const Qadd = W + 300;
  const C = 4 + u * 2; const V = 10; const Qc = C * V; const Uc = 0.5 * C * V * V;
  const emf = 24; const R1 = 6; const R2 = 12; const R3 = 2 + u; const Req = 4 + R3;
  const Iloop = Number((emf / Req).toFixed(2));
  const B = 2; const L = 2; const vBar = 3 + u; const eMot = B * L * vBar; const Rrail = 4; const Iind = eMot / Rrail;
  const f = 10 + u * 2; const so = 2 * f;
  const lam = 400 + u * 50; const dy = Number((lam / 100).toFixed(2));
  const Ephot = 4.0 + u * 0.5; const phi = 2.0; const Kmax = Number((Ephot - phi).toFixed(1));
  const Th = 500; const Tc = 200 + u * 25; const eCarnot = Number((((Th - Tc) / Th) * 100).toFixed(1));

  const labs = [
    ['Thermodynamics PV-Engine Bay', 'مختبر الديناميكا الحرارية'],
    ['Electrostatics & Dielectric Bench', 'منصة الكهرباء الساكنة'],
    ['DC & RC Circuit Lab', 'مختبر الدوائر الكهربائية'],
    ['Electromagnetism & Faraday Rail', 'مختبر الحث والمغناطيسية'],
    ['Geometric Optics Rail', 'منضدة البصريات الهندسية'],
    ['Wave & Laser Interferometer', 'مختبر التداخل والليزر'],
    ['Modern Quantum & Nuclear Suite', 'جناح الفيزياء الحديثة'],
    ['Linearization & Metrology Bench', 'منصة الخطية والقياسات'],
  ];
  const [labEn, labAr] = labs[u - 1];

  const raw = [
    {
      qEn: `Isobaric Gas First-Law FRQ (Unit ${u}, ${sEn}): An ideal gas expands isobarically at \\(P = ${P}\\,\\text{kPa}\\) by \\(\\Delta V = ${dV}\\,\\text{m}^3\\) while absorbing \\(Q = ${Qadd}\\,\\text{kJ}\\) of heat.`,
      qAr: `سؤال مقالي للقانون الأول الحراري (وحدة ${u}، ${sAr}): يتمدد غاز مثالي عند \\(${P}\\,\\text{kPa}\\) بمقدار \\(${dV}\\,\\text{m}^3\\) ويمتص \\(${Qadd}\\,\\text{kJ}\\).`,
      solEn: `(a) \\(|W| = ${W}\\,\\text{kJ}\\). (b) \\(\\Delta U = ${Qadd} - ${W} = 300\\,\\text{kJ}\\). (c) Work done ON gas \\(= -${W}\\,\\text{kJ}\\).`,
      solAr: `(a) \\(${W}\\). (b) 300. (c) \\(-${W}\\).`,
      parts: [
        makeSimplePart('(a)', 'Compute the magnitude of expansion work PΔV in kJ.', 'احسب مقدار شغل التمدد بالكيلوجول.', W, 3, 'numeric', 'Applies PΔV', 'يطبق PΔV', `Obtains ${W} kJ`, `يحصل على ${W}`),
        makeSimplePart('(b)', 'Determine the internal energy change ΔU in kJ.', 'حدد تغير الطاقة الداخلية بالكيلوجول.', 300, 3, 'numeric', 'Applies ΔU = Q - PΔV', 'يطبق القانون الأول', 'Obtains 300 kJ', 'يحصل على 300'),
        makeSimplePart('(c)', 'State the signed work W done ON the gas (in kJ).', 'اذكر الشغل المبذول على الغاز بالإشارة.', -W, 2, 'numeric', 'Applies W_on = -PΔV for expansion', 'يستخدم الإشارة السالبة للتمدد', `Obtains -${W} kJ`, `يحصل على -${W}`),
      ],
    },
    {
      qEn: `Parallel-Plate Capacitor & Dielectric FRQ (Unit ${u}): An air capacitor (\\(C_0 = ${C}\\,\\mu\\text{F}\\)) is charged across \\(V = 10\\,\\text{V}\\), then isolated and filled with dielectric \\(\\kappa = 2\\).`,
      qAr: `سؤال مقالي للمكثف والعازل (وحدة ${u}): مكثف سعته \\(${C}\\,\\mu\\text{F}\\) يُشحن بـ \\(10\\,\\text{V}\\) ثم يُعزل ويُملأ بعازل \\(\\kappa = 2\\).`,
      solEn: `(a) \\(Q = ${Qc}\\,\\mu\\text{C}\\). (b) \\(U_0 = ${Uc}\\,\\mu\\text{J}\\). (c) New voltage \\(V' = 5\\,\\text{V}\\).`,
      solAr: `(a) \\(${Qc}\\). (b) \\(${Uc}\\). (c) 5.`,
      parts: [
        makeSimplePart('(a)', 'Calculate initial stored charge Q in microcoulombs.', 'احسب الشحنة الابتدائية بالميكروكولوم.', Qc, 2, 'numeric', 'Applies Q = CV', 'يطبق Q = CV', `Obtains ${Qc}`, `يحصل على ${Qc}`),
        makeSimplePart('(b)', 'Compute initial electrostatic energy U0 in microjoules.', 'احسب الطاقة المخزنة الابتدائية.', Uc, 3, 'numeric', 'Applies 0.5 CV^2', 'يطبق 0.5CV^2', `Obtains ${Uc}`, `يحصل على ${Uc}`),
        makeSimplePart('(c)', 'Find the new plate voltage (in V) after inserting κ = 2 while isolated.', 'أوجد الجهد الجديد بعد إدخال العازل والمكثف معزول.', 5, 3, 'numeric', 'Applies V_new = V / κ = 10 / 2', 'يقسم الجهد على ثابت العزل', 'Obtains 5 V', 'يحصل على 5'),
      ],
    },
    {
      qEn: `Series-Parallel DC Circuit FRQ (Unit ${u}): A \\(24\\,\\text{V}\\) ideal battery drives \\(R_3 = ${R3}\\,\\Omega\\) in series with a parallel pair of \\(6\\,\\Omega\\) and \\(12\\,\\Omega\\) resistors.`,
      qAr: `سؤال مقالي لدائرة مقاومات مركبة (وحدة ${u}): بطارية \\(24\\,\\text{V}\\) تغذي مقاومة \\(${R3}\\,\\Omega\\) على التوالي مع زوج توازي 6 و12 أوم.`,
      solEn: `(a) Parallel pair = 4 Ω. (b) Total \\(R_{\\text{eq}} = ${Req}\\,\\Omega\\). (c) Main current \\(I = ${Iloop}\\,\\text{A}\\).`,
      solAr: `(a) 4. (b) \\(${Req}\\). (c) \\(${Iloop}\\).`,
      parts: [
        makeSimplePart('(a)', 'Calculate the equivalent resistance of the 6 Ω and 12 Ω parallel pair (in Ω).', 'احسب المقاومة المكافئة لفرع التوازي.', 4, 2, 'numeric', 'Computes (6×12)/(6+12)', 'يحسب مقاومة التوازي', 'Obtains 4 Ω', 'يحصل على 4'),
        makeSimplePart('(b)', 'Determine the total circuit resistance Req in ohms.', 'حدد المقاومة الكلية للدائرة.', Req, 3, 'numeric', 'Adds R3 in series with 4 Ω', 'يجمع مقاومة التوالي', `Obtains ${Req} Ω`, `يحصل على ${Req}`),
        makeSimplePart('(c)', 'Calculate total battery current I in amperes (to 2 decimals).', 'احسب التيار الكلي للبطارية بالأمبير.', Iloop, 3, 'numeric', 'Applies I = V / Req', 'يطبق قانون أوم', `Obtains ${Iloop} A`, `يحصل على ${Iloop}`),
      ],
    },
    {
      qEn: `Faraday Sliding-Bar Rail FRQ (Unit ${u}): A \\(2\\,\\text{m}\\) conducting bar slides at \\(v = ${vBar}\\,\\text{m/s}\\) across \\(B = 2\\,\\text{T}\\) on rails connected to a \\(4\\,\\Omega\\) resistor.`,
      qAr: `سؤال مقالي لقضيب فاراداي الحثي (وحدة ${u}): ينزلق قضيب طوله \\(2\\,\\text{m}\\) بسرعة \\(${vBar}\\,\\text{m/s}\\) عبر مجال \\(2\\,\\text{T}\\) بدائرة مقاومتها \\(4\\,\\Omega\\).`,
      solEn: `(a) \\(\\mathcal{E} = ${eMot}\\,\\text{V}\\). (b) \\(I = ${Iind}\\,\\text{A}\\). (c) Magnetic braking force \\(F = ILB = ${Iind * 4}\\,\\text{N}\\).`,
      solAr: `(a) \\(${eMot}\\). (b) \\(${Iind}\\). (c) \\(${Iind * 4}\\).`,
      parts: [
        makeSimplePart('(a)', 'Compute induced motional emf BLv in volts.', 'احسب القوة الدافعة المستحثة بالفولت.', eMot, 2, 'numeric', 'Applies ε = BLv', 'يطبق BLv', `Obtains ${eMot} V`, `يحصل على ${eMot}`),
        makeSimplePart('(b)', 'Determine induced current I in amperes.', 'حدد التيار المستحث بالأمبير.', Iind, 3, 'numeric', 'Divides emf by 4 Ω', 'يقسم القوة الدافعة على المقاومة', `Obtains ${Iind} A`, `يحصل على ${Iind}`),
        makeSimplePart('(c)', 'Calculate the opposing magnetic braking force ILB in newtons.', 'احسب قوة الكبح المغناطيسية بالنيوتن.', Iind * 4, 3, 'numeric', 'Applies F = ILB', 'يطبق ILB', `Obtains ${Iind * 4} N`, `يحصل على ${Iind * 4}`),
      ],
    },
    {
      qEn: `Converging Lens Optical Bench FRQ (Unit ${u}): An arrow of height \\(6\\,\\text{cm}\\) stands at \\(s_o = ${so}\\,\\text{cm}\\) from a converging lens of focal length \\(f = ${f}\\,\\text{cm}\\).`,
      qAr: `سؤال مقالي للعدسة المجمعة (وحدة ${u}): جسم ارتفاعه \\(6\\,\\text{cm}\\) على بعد \\(${so}\\,\\text{cm}\\) من عدسة مجمعة بعدها البؤري \\(${f}\\,\\text{cm}\\).`,
      solEn: `(a) \\(s_i = ${so}\\,\\text{cm}\\). (b) \\(M = -1\\). (c) Image height magnitude = 6 cm.`,
      solAr: `(a) \\(${so}\\). (b) -1. (c) 6.`,
      parts: [
        makeSimplePart('(a)', 'Calculate the real image distance si in cm.', 'احسب بعد الصورة الحقيقية بالسنتيمتر.', so, 3, 'numeric', 'Applies thin-lens equation at 2f', 'يطبق معادلة العدسة الرقيقة', `Obtains ${so} cm`, `يحصل على ${so}`),
        makeSimplePart('(b)', 'Determine signed lateral magnification M = -si/so.', 'حدد التكبير الجانبي بالإشارة.', -1, 3, 'numeric', 'Computes -si/so', 'يحسب التكبير بالإشارة السالبة', 'Obtains -1', 'يحصل على -1'),
        makeSimplePart('(c)', 'State the image height magnitude in cm.', 'اذكر مقدار طول الصورة بالسنتيمتر.', 6, 2, 'numeric', 'Computes |M| × ho', 'يضرب التكبير في طول الجسم', 'Obtains 6 cm', 'يحصل على 6'),
      ],
    },
    {
      qEn: `Young Double-Slit Laser FRQ (Unit ${u}): Coherent laser light (\\(\\lambda = ${lam}\\,\\text{nm}\\)) passes slits \\(d = 0.2\\,\\text{mm}\\) apart onto a screen \\(L = 2.0\\,\\text{m}\\) away.`,
      qAr: `سؤال مقالي لتجربة شق يونغ (وحدة ${u}): يمر ليزر طوله الموجي \\(${lam}\\,\\text{nm}\\) عبر شقين تباعدهما \\(0.2\\,\\text{mm}\\) نحو شاشة تبعد \\(2.0\\,\\text{m}\\).`,
      solEn: `(a) \\(\\Delta y = ${dy}\\,\\text{mm}\\). (b) Second bright fringe at \\(2\\Delta y = ${Number((2 * dy).toFixed(2))}\\,\\text{mm}\\). (c) First dark fringe at \\(0.5\\Delta y = ${Number((0.5 * dy).toFixed(2))}\\,\\text{mm}\\).`,
      solAr: `(a) \\(${dy}\\). (b) \\(${Number((2 * dy).toFixed(2))}\\). (c) \\(${Number((0.5 * dy).toFixed(2))}\\).`,
      parts: [
        makeSimplePart('(a)', 'Calculate adjacent bright-fringe spacing Δy in mm.', 'احسب تباعد الأهداب المضيئة بالمليمتر.', dy, 3, 'numeric', 'Applies λL/d', 'يطبق λL/d', `Obtains ${dy} mm`, `يحصل على ${dy}`),
        makeSimplePart('(b)', 'Find the position of the m = 2 bright fringe from center (in mm).', 'أوجد موقع الهدب المضيء الثاني بالمليمتر.', Number((2 * dy).toFixed(2)), 3, 'numeric', 'Multiplies Δy by 2', 'يضرب التباعد في 2', `Obtains ${(2 * dy).toFixed(2)} mm`, `يحصل على ${(2 * dy).toFixed(2)}`),
        makeSimplePart('(c)', 'Determine the distance from center to the first dark fringe (in mm).', 'حدد مسافة أول هدب مظلم من المركز.', Number((0.5 * dy).toFixed(2)), 2, 'numeric', 'Uses 0.5 Δy', 'يستخدم نصف تباعد الأهداب', `Obtains ${(0.5 * dy).toFixed(2)} mm`, `يحصل على ${(0.5 * dy).toFixed(2)}`),
      ],
    },
    {
      qEn: `Photoelectric Stopping Potential FRQ (Unit ${u}): Ultraviolet photons of energy \\(${Ephot.toFixed(1)}\\,\\text{eV}\\) strike a cathode with work function \\(\\phi = 2.0\\,\\text{eV}\\).`,
      qAr: `سؤال مقالي للتأثير الكهروضوئي (وحدة ${u}): تسقط فوتونات طاقتها \\(${Ephot.toFixed(1)}\\,\\text{eV}\\) على مهبط دالة شغله \\(2.0\\,\\text{eV}\\).`,
      solEn: `(a) \\(K_{\\max} = ${Kmax}\\,\\text{eV}\\). (b) Stopping potential \\(V_s = ${Kmax}\\,\\text{V}\\). (c) Threshold photon energy = 2.0 eV.`,
      solAr: `(a) \\(${Kmax}\\). (b) \\(${Kmax}\\). (c) 2.0.`,
      parts: [
        makeSimplePart('(a)', 'Compute maximum photoelectron kinetic energy Kmax in eV.', 'احسب أقصى طاقة حركية للإلكترونات.', Kmax, 3, 'numeric', 'Applies hf - φ', 'يطبق معادلة أينشتاين الكهروضوئية', `Obtains ${Kmax} eV`, `يحصل على ${Kmax}`),
        makeSimplePart('(b)', 'State the required stopping potential Vs in volts.', 'اذكر جهد الإيقاف المطلوب بالفولت.', Kmax, 3, 'numeric', 'Uses eVs = Kmax', 'يطبق eVs = Kmax', `Obtains ${Kmax} V`, `يحصل على ${Kmax}`),
        makeSimplePart('(c)', 'Identify the minimum photon energy (in eV) needed to liberate electrons.', 'حدد أدنى طاقة فوتون لتحرير الإلكترونات.', 2.0, 2, 'numeric', 'Equates threshold energy to work function φ', 'يساوي طاقة العتبة بدالة الشغل', 'Obtains 2.0 eV', 'يحصل على 2.0'),
      ],
    },
    {
      qEn: `Carnot Engine Thermodynamics FRQ (Unit ${u}): A reversible engine operates between \\(T_H = 500\\,\\text{K}\\) and \\(T_C = ${Tc}\\,\\text{K}\\), drawing \\(Q_H = 1000\\,\\text{J}\\) per cycle.`,
      qAr: `سؤال مقالي لمحرك كارنو الحراري (وحدة ${u}): يعمل محرك عكسي بين \\(500\\,\\text{K}\\) و\\(${Tc}\\,\\text{K}\\) ممتصاً \\(1000\\,\\text{J}\\) في الدورة.`,
      solEn: `(a) \\(e = ${eCarnot}\\%\\). (b) \\(W = ${Math.round(eCarnot * 10)}\\,\\text{J}\\). (c) \\(Q_C = ${1000 - Math.round(eCarnot * 10)}\\,\\text{J}\\).`,
      solAr: `(a) \\(${eCarnot}\\%\\). (b) \\(${Math.round(eCarnot * 10)}\\). (c) \\(${1000 - Math.round(eCarnot * 10)}\\).`,
      parts: [
        makeSimplePart('(a)', 'Calculate the Carnot efficiency in percent (%).', 'احسب كفاءة كارنو المئوية.', eCarnot, 3, 'numeric', 'Applies (1 - Tc/Th)×100%', 'يطبق قانون كفاءة كارنو', `Obtains ${eCarnot}%`, `يحصل على ${eCarnot}%`),
        makeSimplePart('(b)', 'Compute maximum mechanical work output per cycle in joules.', 'احسب أقصى شغل ميكانيكي للدورة بالجول.', Math.round(eCarnot * 10), 3, 'numeric', 'Multiplies efficiency by 1000 J', 'يضرب الكفاءة في الحرارة الممتصة', `Obtains ${Math.round(eCarnot * 10)} J`, `يحصل على ${Math.round(eCarnot * 10)}`),
        makeSimplePart('(c)', 'Determine the exhaust heat Qc rejected to the cold sink (in J).', 'حدد الحرارة المطرودة للخزان البارد بالجول.', 1000 - Math.round(eCarnot * 10), 2, 'numeric', 'Applies Qc = Qh - W', 'يطبق حفظ الطاقة', `Obtains ${1000 - Math.round(eCarnot * 10)} J`, `يحصل على ${1000 - Math.round(eCarnot * 10)}`),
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
    const chId = `apphys2-u${u}`;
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
        const stem = makeDistinctConceptStem('AP Physics 2', u, ci, v, tEn, tAr, spEn, spAr, angEn, angAr);
        cItems.push({
          subskill: `concept-${ci + 1}`,
          qEn: stem.qEn, qAr: stem.qAr, ansEn, ansAr, dist,
          solEn: `By College Board AP Physics 2 CED principles for ${tEn}: ${ansEn}.`,
          solAr: `وفق منهج فيزياء AP 2 حول ${tAr}: ${ansAr}.`,
        });
      }
    }
    pool.push(...H.buildApUnitPool({ domainMap, chId, mcqQuota: 160, quantFamilies: qFams, conceptItems: cItems, frqSpecs: buildPhys2Frqs(chId) }));
  }
  H.assertCleanApBank('apphys2', pool, 160, 8);
}

main();
