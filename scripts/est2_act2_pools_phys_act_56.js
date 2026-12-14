'use strict';

const {
  H, roundNice, makeExactCert, makeUniqueAlts, finalizeAct2Chapter,
  getActOpener, ACT_ASKS, ACT_ASKS_AR, tbl, pushConcepts,
} = require('./est2_act2_phys_act_helpers');

const ACT5 = [
  ['a sliding voltage probe', 'مجس جهد منزلق', 'along an insulated rail', 'على سكة معزولة'],
  ['a charged sensor bead', 'حساس كروي مشحون', 'across a shielded bench', 'فوق منضدة محجوبة'],
  ['a mobile contact wiper', 'مؤشر تماس متحرك', 'over a wire bridge', 'فوق جسر سلكي'],
  ['a traveling field probe', 'مسبار مجال متنقل', 'inside a plate rig', 'داخل منصة لوحين'],
  ['a drifting ion carrier', 'ناقل أيونات متحرك', 'through an electric duct', 'عبر قناة كهربائية'],
  ['a rolling shunt slider', 'منزلق تفريع دوار', 'along a resistive track', 'على مسار مقاوم'],
  ['a movable capacitor probe', 'مجس مكثف متحرك', 'between dual terminals', 'بين طرفين معدنيين'],
  ['a guided charge shuttle', 'مكوك شحنة موجه', 'across a DC busbar', 'عبر ناقل مستمر'],
  ['a gliding brass rider', 'منزلق نحاسي متحرك', 'along a meter slide', 'على مسطرة قياس'],
  ['a suspended test pith', 'جسم اختبار معلق', 'inside an acrylic cell', 'داخل خلية عازلة'],
  ['a motorized tap carriage', 'حامل تلامس آلي', 'over a Nichrome strip', 'فوق شريط مقاوم'],
  ['a micro-electrode tip', 'قطب قياس دقيق', 'between copper plates', 'بين لوحين نحاسيين'],
  ['a drifting charge pulse', 'ناقل شحنة متحرك', 'along a guarded guide', 'على موجه محمي'],
  ['a traveling bridge tap', 'مؤشر قنطرة متنقل', 'across a decade box', 'فوق صندوق مقاومات'],
  ['a sliding dielectric vane', 'لوح عازل منزلق', 'inside a parallel gap', 'داخل فجوة لوحين'],
];

const ACT6 = [
  ['a sliding copper rod', 'قضيب نحاسي منزلق', 'along parallel rails', 'على سكتين متوازيتين'],
  ['a Hall sensor sled', 'زلاج استشعار مغناطيسي', 'through a pole gap', 'عبر فجوة قطبية'],
  ['a traveling ion beam', 'شعاع أيونات متحرك', 'inside a vacuum tube', 'داخل أنبوب مفرغ'],
  ['a mobile wire loop', 'ملف سلكي متحرك', 'across a magnet frame', 'عبر إطار مغناطيسي'],
  ['a rotating test rotor', 'دوار اختبار متحرك', 'between stator poles', 'بين قطبي مغناطيس'],
  ['a guided magnet shuttle', 'حامل مغناطيس موجه', 'inside a copper pipe', 'داخل أنبوب نحاسي'],
  ['a drifting proton packet', 'ناقل بروتونات متحرك', 'across a filter tunnel', 'عبر نفق ترشيح'],
  ['a balance-arm conductor', 'موصل ذراع الميزان', 'above a coil cradle', 'فوق حامل ملفات'],
  ['a gliding aluminum bar', 'قضيب ألومنيوم منزلق', 'across brass tracks', 'فوق سكة نحاسية'],
  ['a pivoted torque coil', 'ملف عزم محوري', 'between Helmholtz rings', 'بين حلقتي مجال'],
  ['a scanning flux probe', 'مجس تدفق متحرك', 'inside a solenoid bore', 'داخل جوف لولبي'],
  ['an accelerated alpha stream', 'حزمة جسيمات متحركة', 'across a spectrometer', 'عبر حجرة مطياف'],
  ['a moving armature spoke', 'ذراع عضو متحرك', 'through an air-core gap', 'عبر فجوة هوائية'],
  ['a sliding shunt bar', 'قضيب تفريع منزلق', 'along a DC rail rig', 'على سكة تيار مستمر'],
  ['a drifting electron jet', 'شعاع إلكتروني متحرك', 'between flat pole shoes', 'بين قطبين مسطحين'],
];

const CON_E = [
  (a, b) => `${a}, and ${b}`, (a, b) => `${a}; specifically, ${b}`,
  (a, b) => `${a}, while ${b}`, (a, b) => `${a}; additionally, ${b}`,
  (a, b) => `${b}, whereas ${a}`, (a, b) => `${b}; meanwhile, ${a}`,
  (a, b) => `${b}, while concurrently ${a}`, (a, b) => `${b}; under these settings, ${a}`,
];
const CON_A = [
  (a, b) => `${a}، حيث ${b}`, (a, b) => `${a}؛ وبالتحديد، ${b}`,
  (a, b) => `${a}، بينما ${b}`, (a, b) => `${a}؛ إضافةً إلى ذلك، ${b}`,
  (a, b) => `${b}، في حين ${a}`, (a, b) => `${b}؛ وفي الآن ذاته، ${a}`,
  (a, b) => `${b}، بينما في المقابل ${a}`, (a, b) => `${b}؛ وضمن هذا الضبط، ${a}`,
];
const H3E = ['Verify SI units carefully before selecting.', 'Check exponent powers and sign conventions.', 'Confirm physical formula scaling and units.'];
const H3A = ['تحقق من الوحدات الدولية بدقة.', 'راجع قوى العشرة والأسس والإشارات.', 'تأكد من تناسب القانون الفيزيائي.'];
const SOLA = ['بالتطبيق المباشر:', 'بالتعويض العددي:', 'من العلاقة الفيزيائية:'];
const LBL = {
  q1: 'ش١', q2: 'ش٢', r: 'ب', q: 'ش', Vi: 'ج١', Vf: 'ج٢', V: 'ج', d: 'ف',
  R1: 'م١', R2: 'م٢', R3: 'م٣', C: 'س', C1: 'س١', C2: 'س٢', Lr: 'نسبة الطول', dr: 'نسبة القطر',
  V1: 'ج١', V2: 'ج٢', I0: 'ت٠', I1: 'ت١', I2: 'ت٢', I: 'ت', L: 'ح', B: 'م', v: 'ع',
  th: 'ز', A: 'مس', Vp: 'ج١', Np: 'ل١', Ns: 'ل٢', B0: 'م٠', c: 'س', N: 'ل', dt: 'ز',
  m26: 'ك', v5: 'ع', dI: 'تغير ت', m1: 'ك١', m2: 'ك٢', R: 'م', w: 'سرعة', Eff: 'كفاءة', RL: 'حمل',
};
const R = (x, s = 100) => `sp.Rational(${Math.round(x * s)},${s})`;
const I = (x) => `sp.Integer(${x})`;

function mkFig(fk, k, tE, tA, fg) {
  const [lE, vals, fn, xl, yl, pts, ex] = fg;
  const lA = lE.map((l) => LBL[l] || l);
  if (fk === 'table') return tbl(`${tE} (${k})`, `${tA} (${k})`, ['Param', 'Val'], ['المعامل', 'القيمة'], lE.map((l, i) => [l, `${vals[i]}`]), lA.map((l, i) => [l, `${vals[i]}`]));
  if (fk === 'graph') return H.figPlot(`${tE} (${k})`, `${tA} (${k})`, xl, yl, [fn], pts);
  if (fk === 'bars') return H.figBars(`${tE} #${k}`, `${tA} (${k})`, lE, lA, vals);
  if (fk === 'pie') return H.figPie(`${tE} #${k}`, `${tA} (${k})`, ex[0], ex[1]);
  if (fk === 'numberline') return H.figNumberline(`${tE} #${k}`, `${tA} (${k})`, 0, ex[0], ex[1], ex[2], ex[3]);
  if (fk === 'circle') return H.figCircle(`${tE} #${k}`, `${tA} (${k})`, 10, 180, ex[0], ex[1]);
  return {};
}

function runFams(out, actors, fams) {
  fams.forEach(([sub, diff, tE, tA, uE, wE, wA, kindFn, gen], fi) => {
    for (let k = 0; k < 8; k++) {
      const [vR, py, alts, aE, aA, bE, bA, eqE, eqA, h0E, h1E, h0A, h1A, fg] = gen(k);
      const val = roundNice(vR, 6);
      const fk = kindFn ? kindFn(k) : (k === 0 ? 'table' : (k === 1 ? 'graph' : (k === 2 ? 'bars' : 'none')));
      const [acE, acA, cE, cA] = actors[(k * 2 + fi) % actors.length];
      const op = getActOpener(k, fk, acE, acA, cE, cA);
      const wi = (k ^ (k >> 1) ^ (k >> 2)) & 1;
      const gE = fk === 'graph' ? 'the curve shows: ' : '';
      const gA = fk === 'graph' ? 'يوضح المنحنى: ' : '';
      out.push({
        sub,
        spec: {
          difficulty: diff,
          qEn: `${op.en} ${gE}${CON_E[k](aE[k % 2], bE[(k >> 1) % 2])}. ${ACT_ASKS[k](wE[wi], uE)}`,
          qAr: `${op.ar} ${gA}${CON_A[k](aA[k % 2], bA[(k >> 1) % 2])}. ${ACT_ASKS_AR[k](wA[wi], uE)}`,
          val, alts: makeUniqueAlts(val, alts),
          solEn: eqE, solAr: `${SOLA[fi % 3]} ${eqA}`,
          hintsEn: [h0E, h1E, H3E[fi % 3]], hintsAr: [h0A, h1A, H3A[fi % 3]],
          sympy_cert: makeExactCert(py, val),
          ...mkFig(fk, k, tE, tA, fg),
        },
      });
    }
  });
}

function packConcepts(out, rows, venn, tag) {
  const arr = rows.map((r, i) => [i < 14 ? 'easy' : (i < 27 ? 'medium' : 'hard'), ...r]);
  pushConcepts(out, arr, venn, tag);
}

function buildAct2Ch5() {
  const out = [];
  const fams = [
    ['coul-force', 'easy', 'Coulomb Force', 'قوة كولوم', '\\(\\text{mN}\\)', ['the electric force', 'Coulomb repulsion'], ['القوة الكهربائية', 'قوة التنافر'], null, (k) => {
      const q1 = 2 + k, q2 = 4 + (k % 3) * 2, r = [0.5, 1, 1.5, 2, 0.5, 1, 1.5, 3][k], v = roundNice((9 * q1 * q2) / (r * r));
      return [v, `9*(${q1})*(${q2})/(${R(r, 10)}**2)`, [v * r, v / 2, (9 * q1 * q2) / r, v + 12],
        [`charges \\(${q1}\\,\\mu\\text{C}\\) and \\(${q2}\\,\\mu\\text{C}\\) sit fixed`, `\\(${q1}\\,\\mu\\text{C}\\) repels \\(${q2}\\,\\mu\\text{C}\\)`],
        [`تثبت \\(${q1}\\,\\mu\\text{C}\\) و\\(${q2}\\,\\mu\\text{C}\\)`, `تتنافر \\(${q1}\\,\\mu\\text{C}\\) مع \\(${q2}\\,\\mu\\text{C}\\)`],
        [`gap \\(r=${r}\\text{ m}\\) (\\(k_e=9\\times 10^9\\))`, `distance equals \\(${r}\\text{ m}\\) with Coulomb constant \\(9\\times 10^9\\)`],
        [`البعد \\(${r}\\text{ m}\\) (\\(k_e=9\\times 10^9\\))`, `المسافة \\(${r}\\text{ m}\\) بثابت \\(9\\times 10^9\\)`],
        `Apply Coulomb’s law: \\(F=\\frac{k_e q_1 q_2}{r^2}=\\frac{9(${q1})(${q2})}{${r}^2}=${v}\\text{ mN}\\).`,
        `\\(F=\\frac{9(${q1})(${q2})}{${r}^2}=${v}\\text{ mN}\\).`,
        'Use F = k q1 q2 / r^2.', 'Convert uC to C (10^-6) and multiply result by 1000 for mN.', 'طبق قانون كولوم \\(F=k_e q_1 q_2/r^2\\).', 'حوّل الميكروكولوم واضرب في ألف للملي نيوتن.',
        [['q1', 'q2', 'r'], [q1, q2, r], `${9 * q1 * q2}/(x*x)`, [0.4, r + 1.6], [0, Math.min(400, 36 * q1 * q2)], [[1.2, roundNice((9 * q1 * q2) / 1.44, 2)]]]];
    }],
    ['equipot-work', 'easy', 'Equipotential Work', 'شغل الجهد', '\\(\\text{mJ}\\)', ['the field work', 'the energy change'], ['الشغل الكهربائي', 'التغير في الطاقة'], null, (k) => {
      const q = 2 + k * 0.5, v1 = 40 + k * 10, v2 = -10 - (k % 3) * 10, v = roundNice(q * (v1 - v2));
      return [v, `${R(q, 10)}*(${v1}-(${v2}))`, [roundNice(q * (v1 + v2)), roundNice(v / 2), v + 25, roundNice(v * 1.5)],
        [`\\(${q}\\text{ mC}\\) crosses equipotentials`, `charge \\(${q}\\text{ mC}\\) shifts nodes`],
        [`تنتقل \\(${q}\\text{ mC}\\) بين سطحين`, `تتحرك \\(${q}\\text{ mC}\\) بين نقطتين`],
        [`potential drops \\(${v1}\\to ${v2}\\text{ V}\\)`, `voltage shifts from \\(${v1}\\text{ V}\\) down to \\(${v2}\\text{ V}\\)`],
        [`ينخفض الجهد \\(${v1}\\to ${v2}\\text{ V}\\)`, `يتغير من \\(${v1}\\text{ V}\\) نحو \\(${v2}\\text{ V}\\)`],
        `Electric field work equals \\(W = q(V_i - V_f) = (${q})(${v1} - (${v2})) = ${v}\\text{ mJ}\\).`,
        `\\(W=(${q})(${v1}-(${v2}))=${v}\\text{ mJ}\\).`,
        'Compute ΔV = Vi − Vf carefully with signs.', 'Multiply charge in mC directly by V to obtain mJ.', 'احسب فرق الجهد بإشارته الكاملة.', 'اضرب الملي كولوم بالفولت للحصول على ملي جول.',
        [['q', 'Vi', 'Vf'], [q, v1, Math.abs(v2)], `${v1 - v2}*x`, [0, q + 2], [0, (q + 2) * (v1 - v2)], [[1, v1 - v2]]]];
    }],
    ['plate-field', 'easy', 'Plate Field', 'مجال اللوحين', '\\(\\text{kV/m}\\)', ['the electric field', 'plate field strength'], ['المجال المنتظم', 'شدة المجال'], null, (k) => {
      const v = 25 + k * 10, d = 2 + (k % 4) * 2, dv = v * d;
      return [v, `${I(dv)}/${I(d)}`, [dv * d, v * 2, v / 2, v + 15],
        [`parallel plates hold \\(${dv}\\text{ V}\\)`, `bias \\(${dv}\\text{ V}\\) feeds flat plates`],
        [`لوحان بجهد \\(${dv}\\text{ V}\\)`, `يُطبق \\(${dv}\\text{ V}\\) على لوحين`],
        [`air gap is \\(${d}\\text{ mm}\\)`, `plate spacing measures \\(${d}\\text{ mm}\\)`],
        [`البعد \\(${d}\\text{ mm}\\)`, `التباعد يساوي \\(${d}\\text{ mm}\\)`],
        `Uniform field between parallel plates is \\(E = \\frac{\\Delta V}{d} = \\frac{${dv}\\text{ V}}{${d}\\text{ mm}} = ${v}\\text{ kV/m}\\).`,
        `\\(E=\\Delta V/d=${dv}/${d}=${v}\\text{ kV/m}\\).`,
        'Use E = ΔV / d for parallel plates.', 'Note that 1 V / 1 mm equals 1 kV/m directly.', 'طبق \\(E=\\Delta V/d\\).', 'فولت لكل مم يعادل كيلوفولت لكل متر.',
        [['V', 'd'], [dv, d], `${v}*x`, [0, d + 2], [0, dv + 40], [[d, dv]]]];
    }],
    ['series-res', 'easy', 'Series Loop', 'مقاومات التوالي', '\\(\\text{A}\\)', ['the series current', 'loop current drawn'], ['تيار التوالي', 'شدة التيار'], null, (k) => {
      const r1 = 4 + (k % 4), r2 = 6 + (k % 3) * 2, r3 = (k < 4 ? 20 : 25) - r1 - r2, rt = r1 + r2 + r3, v = 1.5 + k * 0.5, emf = roundNice(v * rt);
      return [v, `${R(emf, 10)}/(${r1}+${r2}+${r3})`, [roundNice(emf / r1), roundNice(emf / r2), v + 1, Math.max(0.5, v - 1)],
        [`series \\(${r1}, ${r2}, ${r3}\\,\\Omega\\) form one loop`, `resistors \\(${r1}, ${r2}, ${r3}\\,\\Omega\\) connect end-to-end`],
        [`تُوصل \\(${r1}, ${r2}, ${r3}\\,\\Omega\\) توالياً`, `تشكل \\(${r1}, ${r2}, ${r3}\\,\\Omega\\) مساراً واحداً`],
        [`ideal \\(${emf}\\text{ V}\\) cell drives it`, `supply fixes \\(${emf}\\text{ V}\\) across string`],
        [`ببطارية \\(${emf}\\text{ V}\\)`, `جهد المصدر \\(${emf}\\text{ V}\\)`],
        `Sum series resistances \\(R_{\\text{eq}} = ${r1}+${r2}+${r3} = ${rt}\\,\\Omega\\); current \\(I = ${emf}/${rt} = ${v}\\text{ A}\\).`,
        `\\(R_{\\text{eq}}=${rt}\\,\\Omega\\), \\(I=${emf}/${rt}=${v}\\text{ A}\\).`,
        'Sum all three series resistances.', 'Apply Ohm’s law I = V / R_eq.', 'اجمع المقاومات الثلاث على التوالي.', 'اقسم الجهد على المقاومة المكافئة.',
        [['R1', 'R2', 'R3', 'V'], [r1, r2, r3, emf], `x/${rt}`, [0, emf + 10], [0, v + 2], [[rt, 1]]]];
    }],
    ['cap-charge', 'easy', 'Capacitor Charge', 'شحنة المكثف', '\\(\\mu\\text{C}\\)', ['the stored charge', 'plate charge held'], ['الشحنة المختزنة', 'شحنة اللوح'], null, (k) => {
      const c = 12 + k * 6, vs = 15 + (k % 4) * 5, v = c * vs;
      return [v, `${I(c)}*(${vs})`, [roundNice(c / vs, 2), roundNice(0.5 * c * vs), v + 60, Math.max(20, v - 60)],
        [`\\(${c}\\,\\mu\\text{F}\\) capacitor finishes charging`, `capacitance equals \\(${c}\\,\\mu\\text{F}\\) at equilibrium`],
        [`مكثف \\(${c}\\,\\mu\\text{F}\\) يكتمل شحنه`, `سعة المكثف \\(${c}\\,\\mu\\text{F}\\)`],
        [`plate voltage settles at \\(${vs}\\text{ V}\\)`, `steady bias reaches \\(${vs}\\text{ V}\\)`],
        [`يستقر جهده عند \\(${vs}\\text{ V}\\)`, `فرق الجهد \\(${vs}\\text{ V}\\)`],
        `Stored charge equals \\(Q = C V = (${c})(${vs}) = ${v}\\,\\mu\\text{C}\\).`,
        `\\(Q=CV=(${c})(${vs})=${v}\\,\\mu\\text{C}\\).`,
        'Recall Q = C V.', 'Multiply μF directly by V to obtain μC.', 'طبق \\(Q=CV\\).', 'ميكروفاراد في فولت يعطي ميكروكولوم.',
        [['C', 'V'], [c, vs], `${c}*x`, [0, vs + 5], [0, (vs + 5) * c], [[5, 5 * c]]]];
    }],
    ['null-point', 'medium', 'Null Field', 'نقطة التعادل', '\\(\\text{m}\\)', ['the zero-field x-position', 'null-field coordinate'], ['موضع انعدام المجال', 'إحداثي التعادل'],
      (k) => (k === 0 ? 'table' : (k === 1 ? 'graph' : (k === 2 ? 'bars' : (k === 4 ? 'numberline' : 'none')))), (k) => {
      const pairs = [[2, 1], [3, 1], [4, 1], [3, 2], [5, 1], [4, 3], [5, 3], [2, 3]];
      const [n, m] = pairs[k], q0 = k % 2 === 0 ? 1 : 4, q1 = n * n * q0, q2 = m * m * q0, mult = 1 + (k % 3) * 0.5, d = roundNice((n + m) * mult), v = roundNice(n * mult);
      return [v, `${R(d, 10)}*sp.sqrt(${q1})/(sp.sqrt(${q1})+sp.sqrt(${q2}))`, [roundNice(d - v), roundNice(d / 2), roundNice((d * q1) / (q1 + q2)), v + 0.5],
        [`\\(+${q1}\\,\\mu\\text{C}\\) sits at \\(x=0\\)`, `positive \\(+${q1}\\,\\mu\\text{C}\\) anchors origin`],
        [`\\(+${q1}\\,\\mu\\text{C}\\) عند الصفر`, `تستقر \\(+${q1}\\,\\mu\\text{C}\\) عند الأصل`],
        [`like \\(+${q2}\\,\\mu\\text{C}\\) rests at \\(x=${d}\\text{ m}\\)`, `second charge \\(+${q2}\\,\\mu\\text{C}\\) sits at \\(${d}\\text{ m}\\)`],
        [`ومماثلة \\(+${q2}\\,\\mu\\text{C}\\) عند \\(${d}\\text{ m}\\)`, `الثانية \\(+${q2}\\,\\mu\\text{C}\\) عند \\(${d}\\text{ m}\\)`],
        `Between like charges, \\(\\frac{\\sqrt{${q1}}}{x}=\\frac{\\sqrt{${q2}}}{${d}-x}\\Rightarrow \\frac{${n}}{x}=\\frac{${m}}{${d}-x}\\Rightarrow x=${v}\\text{ m}\\).`,
        `\\(\\frac{${n}}{x}=\\frac{${m}}{${d}-x}\\Rightarrow x=${v}\\text{ m}\\).`,
        'Take √q1/x = √q2/(d − x).', 'The null point sits between like charges near the smaller charge.', 'خذ الجذر التربيعي لطرفي تساوي المجالين.', 'تقع النقطة بين المتشابهتين قرب الأصغر.',
        [['q1', 'q2', 'd'], [q1, q2, d], `${q1}/(x*x)-${q2}/((${d}-x)*(${d}-x))`, [0.5, d - 0.5], [-40, 40], [[0.5, roundNice(q1 / 0.25 - q2 / Math.pow(d - 0.5, 2), 1)]],
          [d, Math.max(1, Math.round(d / 5)), [{ x: 0, label: `+${q1}` }, { x: d, label: `+${q2}` }], [{ x: 0, label: `+${q1}` }, { x: d, label: `+${q2}` }]]]];
    }],
    ['wheatstone', 'medium', 'Wheatstone Bridge', 'قنطرة ويتستون', '\\(\\Omega\\)', ['balancing resistor R4', 'fourth bridge arm'], ['المقاومة المجهولة', 'مقاومة الذراع الرابعة'], null, (k) => {
      const r1 = 10 + (k % 4) * 5, mult = 2 + (k % 3), r3 = r1 * mult, r2 = 12 + k * 3, v = r2 * mult;
      return [v, `${I(r2)}*(${r3})/(${r1})`, [roundNice((r1 * r2) / r3), roundNice((r1 * r3) / r2), v + 6, Math.max(4, v - 6)],
        [`bridge nulls with \\(${r1}\\,\\Omega, ${r2}\\,\\Omega\\)`, `galvanometer balances using arms \\(${r1}\\,\\Omega\\) and \\(${r2}\\,\\Omega\\)`],
        [`تتزن القنطرة عند \\(${r1}\\,\\Omega\\) و\\(${r2}\\,\\Omega\\)`, `يتصفر الوسط بذراعي \\(${r1}\\,\\Omega\\) و\\(${r2}\\,\\Omega\\)`],
        [`third arm equals \\(R_3=${r3}\\,\\Omega\\)`, `opposing known resistor reads \\(${r3}\\,\\Omega\\)`],
        [`الذراع الثالثة \\(${r3}\\,\\Omega\\)`, `المقاومة الثالثة تساوي \\(${r3}\\,\\Omega\\)`],
        `Wheatstone balance \\(\\frac{R_1}{R_2}=\\frac{R_3}{R_4}\\) yields \\(R_4=\\frac{(${r2})(${r3})}{${r1}}=${v}\\,\\Omega\\).`,
        `\\(R_4=\\frac{(${r2})(${r3})}{${r1}}=${v}\\,\\Omega\\).`,
        'Use balanced bridge ratio R1/R2 = R3/R4.', 'Solve for unknown R4 = R2 R3 / R1.', 'طبق شرط اتزان القنطرة.', 'احسب \\(R_2 R_3/R_1\\).',
        [['R1', 'R2', 'R3'], [r1, r2, r3], `(${r2}/${r1})*x`, [0, r3 + 10], [0, v + 15], [[r1, r2]]]];
    }],
    ['wire-scale', 'medium', 'Wire Scaling', 'أبعاد السلك', '\\(\\Omega\\)', ['scaled wire resistance', 'second conductor resistance'], ['مقاومة السلك الجديد', 'المقاومة الثانية'], null, (k) => {
      const pairs = [[2, 2], [3, 2], [6, 2], [5, 2], [8, 4], [12, 4], [18, 3], [10, 2]];
      const [lr, dr] = pairs[k], r1 = 8 + k * 4, v = roundNice((r1 * lr) / (dr * dr));
      return [v, `${I(r1)}*(${lr})/(${dr}**2)`, [roundNice((r1 * lr) / dr), roundNice(r1 * lr * dr), v + 4, Math.max(1, v - 3)],
        [`baseline wire measures \\(${r1}\\,\\Omega\\)`, `reference strand holds \\(R_1=${r1}\\,\\Omega\\)`],
        [`سلك مرجعي مقاومته \\(${r1}\\,\\Omega\\)`, `موصل قياسي يساوي \\(${r1}\\,\\Omega\\)`],
        [`same alloy is \\(${lr}\\times\\) longer, \\(${dr}\\times\\) wider diameter`, `second sample has \\(${lr}\\times\\) length and \\(${dr}\\times\\) diameter`],
        [`الثاني بطول \\(${lr}\\) أمثال وقطر \\(${dr}\\) أمثال`, `سلك آخر له \\(${lr}\\) ضعف طول و\\(${dr}\\) ضعف قطر`],
        `Area scales as diameter squared: \\(R_2=${r1}\\cdot\\frac{${lr}}{${dr}^2}=${v}\\,\\Omega\\).`,
        `\\(R_2=${r1}\\cdot\\frac{${lr}}{${dr}^2}=${v}\\,\\Omega\\).`,
        'Use R = ρ L / A.', 'Cross-sectional area scales as diameter squared.', 'المقاومة عكسية مع مربع القطر.', 'ربّع نسبة القطر في المقام.',
        [['R1', 'Lr', 'dr'], [r1, lr, dr], `${r1 / (dr * dr)}*x`, [0, lr + 1], [0, Math.max(v, r1) * 1.5], [[1, roundNice(r1 / (dr * dr), 2)]]]];
    }],
    ['parallel-req', 'medium', 'Parallel Network', 'فروع التوازي', '\\(\\Omega\\)', ['equivalent resistance', 'combined branch resistance'], ['المقاومة المكافئة', 'المقاومة الكلية'], null, (k) => {
      const sets = [[6, 12, 12, 3], [8, 12, 24, 4], [10, 15, 30, 5], [12, 20, 30, 6], [20, 40, 40, 10], [16, 24, 48, 8], [20, 30, 60, 10], [18, 36, 36, 9]];
      const [r1, r2, r3, v] = sets[k];
      return [v, `1/(sp.Rational(1,${r1})+sp.Rational(1,${r2})+sp.Rational(1,${r3}))`, [r1 + r2 + r3, roundNice((r1 + r2) / 2), v * 2, v + 2],
        [`\\(${r1}, ${r2}, ${r3}\\,\\Omega\\) wire in parallel`, `three branches \\(${r1}, ${r2}, ${r3}\\,\\Omega\\) share nodes`],
        [`تُوصل \\(${r1}, ${r2}, ${r3}\\,\\Omega\\) توازيًا`, `تشترك فروع \\(${r1}, ${r2}, ${r3}\\,\\Omega\\) بنقطتين`],
        [`all share identical voltage`, `no extra series element sits in line`],
        [`تعمل تحت الجهد نفسه`, `دون مقاومة توالٍ إضافية`],
        `Sum parallel reciprocals: \\(\\frac{1}{R_{\\text{eq}}}=\\frac{1}{${r1}}+\\frac{1}{${r2}}+\\frac{1}{${r3}}=\\frac{1}{${v}}\\Rightarrow R_{\\text{eq}}=${v}\\,\\Omega\\).`,
        `\\(\\frac{1}{R_{\\text{eq}}}=\\frac{1}{${r1}}+\\frac{1}{${r2}}+\\frac{1}{${r3}}\\Rightarrow R_{\\text{eq}}=${v}\\,\\Omega\\).`,
        'Sum reciprocals 1/R1 + 1/R2 + 1/R3.', 'Invert the combined fraction.', 'اجمع مقلوبات المقاومات الثلاث.', 'اقلب الكسر الناتج.',
        [['R1', 'R2', 'R3'], [r1, r2, r3], `x/${v}`, [0, 30], [0, roundNice(30 / v, 1)], [[v * 2, 2]]]];
    }],
    ['vi-conductance', 'medium', 'Battery Load', 'جهد البطارية', '\\(\\Omega\\)', ['internal resistance', 'battery internal resistance'], ['المقاومة الداخلية', 'مقاومة البطارية'], null, (k) => {
      const emf = 12 + (k % 4) * 6, v = [0.4, 0.5, 0.6, 0.8, 1.0, 1.2, 1.5, 2.0][k], i1 = 1 + (k % 2), i2 = i1 + 2 + (k % 3), v1 = roundNice(emf - v * i1), v2 = roundNice(emf - v * i2);
      return [v, `(${R(v1, 10)}-${R(v2, 10)})/(${i2}-${i1})`, [roundNice(v1 / i1), roundNice(v2 / i2), v + 0.5, roundNice(v * 2)],
        [`terminal reads \\(${v1}\\text{ V}\\) at \\(${i1}\\text{ A}\\)`, `at load \\(${i1}\\text{ A}\\), output equals \\(${v1}\\text{ V}\\)`],
        [`الجهد الطرفي \\(${v1}\\text{ V}\\) عند \\(${i1}\\text{ A}\\)`, `يسجل \\(${v1}\\text{ V}\\) عند تيار \\(${i1}\\text{ A}\\)`],
        [`raising current to \\(${i2}\\text{ A}\\) drops output to \\(${v2}\\text{ V}\\)`, `at \\(${i2}\\text{ A}\\), voltage falls linearly to \\(${v2}\\text{ V}\\)`],
        [`عند \\(${i2}\\text{ A}\\) يهبط إلى \\(${v2}\\text{ V}\\)`, `يرتفع التيار إلى \\(${i2}\\text{ A}\\) فيصبح \\(${v2}\\text{ V}\\)`],
        `From \\(V_t = \\mathcal{E} - I r\\), internal resistance is \\(r = \\frac{${v1}-${v2}}{${i2}-${i1}} = ${v}\\,\\Omega\\).`,
        `\\(r=\\frac{${v1}-${v2}}{${i2}-${i1}}=${v}\\,\\Omega\\).`,
        'Use linear terminal relation Vt = EMF − I r.', 'Compute r = (V1 − V2) / (I2 − I1).', 'طبق \\(V_t=\\mathcal{E}-Ir\\).', 'احسب الميل \\(\\Delta V/\\Delta I\\).',
        [['V1', 'V2'], [v1, v2], `${emf}-${v}*x`, [0, i2 + 2], [0, emf + 2], [[i1, v1], [i2, v2]]]];
    }],
    ['rc-tau', 'hard', 'RC Transient', 'ثابت الزمن', '\\(\\text{ms}\\)', ['the RC time constant', 'charging time constant'], ['ثابت الزمن RC', 'الثابت الزمني'], null, (k) => {
      const rK = [2, 3, 4, 5, 6, 8, 10, 12][k], i0 = 2 + (k % 3), vBat = rK * i0, c = 25 + k * 15, v = rK * c;
      return [v, `(${I(vBat)}/${R(i0, 1000)})*${R(c, 1000000)}*1000`, [roundNice(v * 2), roundNice(v / 2), rK * i0 * c, v + 50],
        [`\\(${vBat}\\text{ V}\\) cell charges empty \\(${c}\\,\\mu\\text{F}\\) capacitor`, `uncharged \\(${c}\\,\\mu\\text{F}\\) unit connects to \\(${vBat}\\text{ V}\\)`],
        [`بطارية \\(${vBat}\\text{ V}\\) تشحن \\(${c}\\,\\mu\\text{F}\\) فارغاً`, `مكثف فارغ \\(${c}\\,\\mu\\text{F}\\) يتصل بـ \\(${vBat}\\text{ V}\\)`],
        [`initial surge at \\(t=0\\) is \\(${i0}\\text{ mA}\\)`, `closing current reads \\(${i0}\\text{ mA}\\)`],
        [`تيار البداية \\(${i0}\\text{ mA}\\)`, `تيار الغلق \\(${i0}\\text{ mA}\\)`],
        `At \\(t=0\\), uncharged capacitor acts as short wire: \\(R = V/I_0 = ${rK}\\text{ k}\\Omega\\), so \\(\\tau = R C = ${v}\\text{ ms}\\).`,
        `\\(R=V/I_0=${rK}\\text{ k}\\Omega\\) وثابت الزمن \\(\\tau=RC=${v}\\text{ ms}\\).`,
        'At t=0 empty C acts as a short wire so R = V / I0.', 'Multiply R in kΩ by C in μF to get ms.', 'عند البدء المقاومة \\(V/I_0\\).', 'كيلوأوم × ميكروفاراد يعطي ملي ثانية.',
        [['V', 'I0', 'C'], [vBat, i0, c], `${i0}*exp(-x/${v})`, [0, v * 2], [0, i0 + 1], [[0, i0]]]];
    }],
    ['cap-share', 'hard', 'Charge Sharing', 'توزيع الشحنة', '\\(\\text{V}\\)', ['shared equilibrium voltage', 'common final voltage'], ['الجهد المشترك النهائي', 'الجهد بعد التوصيل'],
      (k) => (k === 0 ? 'table' : (k === 1 ? 'graph' : (k === 2 ? 'pie' : 'none'))), (k) => {
      const c1 = [4, 6, 8, 10, 4, 6, 8, 12][k], c2 = [4, 4, 2, 10, 6, 4, 12, 8][k], v1 = 40 + k * 5, v2 = 10 + (k % 3) * 5, v = roundNice((c1 * v1 + c2 * v2) / (c1 + c2));
      return [v, `(${I(c1)}*(${v1})+${I(c2)}*(${v2}))/(${c1}+${c2})`, [roundNice((v1 + v2) / 2), roundNice((c1 * v1) / (c1 + c2)), v + 5, Math.max(2, v - 5)],
        [`isolated \\(${c1}\\,\\mu\\text{F}\\) holds \\(${v1}\\text{ V}\\)`, `charged \\(${c1}\\,\\mu\\text{F}\\) starts at \\(${v1}\\text{ V}\\)`],
        [`مكثف \\(${c1}\\,\\mu\\text{F}\\) معزول جهده \\(${v1}\\text{ V}\\)`, `شُحن \\(${c1}\\,\\mu\\text{F}\\) إلى \\(${v1}\\text{ V}\\) وفُصل`],
        [`it wires parallel (+ to +) with \\(${c2}\\,\\mu\\text{F}\\) at \\(${v2}\\text{ V}\\)`, `same-polarity link joins \\(${c2}\\,\\mu\\text{F}\\) at \\(${v2}\\text{ V}\\)`],
        [`يُوصل توازيًا مع \\(${c2}\\,\\mu\\text{F}\\) جهده \\(${v2}\\text{ V}\\)`, `يرتبط بنفس القطبية مع \\(${c2}\\,\\mu\\text{F}\\) عند \\(${v2}\\text{ V}\\)`],
        `Conserve total charge \\(Q_{\\text{tot}}=${c1 * v1 + c2 * v2}\\,\\mu\\text{C}\\) over \\(${c1 + c2}\\,\\mu\\text{F}\\): \\(V_f=${v}\\text{ V}\\).`,
        `\\(V_f=\\frac{${c1}(${v1})+${c2}(${v2})}{${c1 + c2}}=${v}\\text{ V}\\).`,
        'Conserve Qtot = C1 V1 + C2 V2.', 'Divide Qtot by parallel capacitance C1 + C2.', 'اجمع الشحنتين المحفوظتين.', 'اقسم الشحنة الكلية على مجموع السعتين.',
        [['C1', 'V1', 'C2', 'V2'], [c1, v1, c2, v2], `${c1 + c2}*x`, [0, v1 + 5], [0, (c1 + c2) * (v1 + 5)], [[10, 10 * (c1 + c2)]],
          [[{ label: `Q1: ${c1 * v1}`, value: c1 * v1 }, { label: `Q2: ${c2 * v2}`, value: c2 * v2 }], [{ label: `ش١: ${c1 * v1}`, value: c1 * v1 }, { label: `ش٢: ${c2 * v2}`, value: c2 * v2 }]]]];
    }],
    ['series-bulb-pwr', 'hard', 'Bulb Power', 'قدرة المصباح', '\\(\\text{W}\\)', ['power dissipated in R1', 'wattage burned by R1'], ['قدرة المصباح الأول', 'القدرة في R1'],
      (k) => (k === 0 ? 'table' : (k === 1 ? 'graph' : (k === 2 ? 'pie' : 'none'))), (k) => {
      const r1 = 4 + k * 2, r2 = [6, 4, 2, 10, 8, 6, 4, 2][k], i = 1.5 + (k % 4) * 0.5, vs = roundNice(i * (r1 + r2)), v = roundNice(i * i * r1);
      return [v, `((${I(vs)}/(${r1}+${r2}))**2)*(${r1})`, [roundNice((vs * vs) / r1), roundNice(i * i * r2), roundNice(vs * i), v + 12],
        [`bulbs \\(R_1=${r1}\\,\\Omega\\) and \\(R_2=${r2}\\,\\Omega\\) run in series`, `lamps \\(${r1}\\,\\Omega\\) and \\(${r2}\\,\\Omega\\) share one path`],
        [`مصباحان \\(${r1}\\,\\Omega\\) و\\(${r2}\\,\\Omega\\) توالياً`, `يتصل \\(${r1}\\,\\Omega\\) توالياً مع \\(${r2}\\,\\Omega\\)`],
        [`ideal \\(${vs}\\text{ V}\\) source drives them`, `supply fixes \\(${vs}\\text{ V}\\) across both`],
        [`تغذيهما بطارية \\(${vs}\\text{ V}\\)`, `جهد المصدر \\(${vs}\\text{ V}\\)`],
        `Series current \\(I = ${vs}/${r1 + r2} = ${i}\\text{ A}\\); bulb R1 power \\(P_1 = I^2 R_1 = (${i})^2(${r1}) = ${v}\\text{ W}\\).`,
        `\\(I=${i}\\text{ A}\\) وقدرة المصباح الأول \\(P_1=(${i})^2(${r1})=${v}\\text{ W}\\).`,
        'Find series current I = V / (R1 + R2).', 'Compute P1 = I^2 R1 (not V^2 / R1).', 'احسب تيار التوالي أولاً.', 'طبق \\(P_1=I^2 R_1\\).',
        [['V', 'R1', 'R2'], [vs, r1, r2], `${r1}*x*x`, [0, i + 1.5], [0, (i + 1.5) * (i + 1.5) * r1], [[1, r1]],
          [[{ label: `V1: ${roundNice(i * r1)}V`, value: roundNice(i * r1) }, { label: `V2: ${roundNice(i * r2)}V`, value: roundNice(i * r2) }], [{ label: `ج١: ${roundNice(i * r1)}`, value: roundNice(i * r1) }, { label: `ج٢: ${roundNice(i * r2)}`, value: roundNice(i * r2) }]]]];
    }],
    ['cap-energy', 'hard', 'Series Energy', 'طاقة المكثفين', '\\(\\mu\\text{J}\\)', ['total energy stored', 'capacitor bank energy'], ['الطاقة المختزنة', 'طاقة المكثفين'], null, (k) => {
      const pairs = [[6, 3, 2], [12, 4, 3], [10, 15, 6], [12, 6, 4], [20, 5, 4], [15, 10, 6], [24, 8, 6], [30, 15, 10]];
      const [c1, c2, ceq] = pairs[k], vs = 10 + (k % 4) * 5, v = roundNice(0.5 * ceq * vs * vs);
      return [v, `sp.Rational(1,2)*(${I(c1)}*(${c2})/(${c1}+${c2}))*(${vs}**2)`, [roundNice(ceq * vs * vs), roundNice(0.5 * (c1 + c2) * vs * vs), v + 100, Math.max(25, v - 100)],
        [`\\(${c1}\\,\\mu\\text{F}\\) and \\(${c2}\\,\\mu\\text{F}\\) wire in series`, `series pair \\(${c1}\\,\\mu\\text{F}, ${c2}\\,\\mu\\text{F}\\) forms one leg`],
        [`مكثفان \\(${c1}\\,\\mu\\text{F}\\) و\\(${c2}\\,\\mu\\text{F}\\) توالياً`, `يرتبط \\(${c1}\\,\\mu\\text{F}\\) مع \\(${c2}\\,\\mu\\text{F}\\) توالياً`],
        [`both charge fully across \\(${vs}\\text{ V}\\)`, `steady \\(${vs}\\text{ V}\\) battery energizes chain`],
        [`يُشحنان عبر \\(${vs}\\text{ V}\\)`, `جهد البطارية \\(${vs}\\text{ V}\\)`],
        `Series \\(C_{\\text{eq}} = \\frac{${c1}\\cdot${c2}}{${c1 + c2}} = ${ceq}\\,\\mu\\text{F}\\); energy \\(U = \\frac{1}{2} C_{\\text{eq}} V^2 = 0.5(${ceq})(${vs})^2 = ${v}\\,\\mu\\text{J}\\).`,
        `\\(C_{\\text{eq}}=${ceq}\\,\\mu\\text{F}\\) والطاقة \\(U=0.5(${ceq})(${vs})^2=${v}\\,\\mu\\text{J}\\).`,
        'Find series C_eq = C1 C2 / (C1 + C2).', 'Use U = 0.5 C_eq V^2.', 'احسب السعة المكافئة توالياً.', 'استخدم \\(U=0.5 C_{\\text{eq}} V^2\\).',
        [['C1', 'C2', 'V'], [c1, c2, vs], `${0.5 * ceq}*x*x`, [0, vs + 5], [0, 0.5 * ceq * (vs + 5) * (vs + 5)], [[4, 8 * ceq]]]];
    }],
    ['mixed-dc-i', 'hard', 'Mixed DC', 'شبكة مختلطة', '\\(\\text{A}\\)', ['current in branch R2', 'R2 branch current'], ['تيار الفرع الثاني', 'شدة التيار في R2'], null, (k) => {
      const cs = [[6, 6, 12, 3, 2], [2, 12, 24, 4.5, 3], [4, 10, 15, 2.5, 1.5], [2.5, 12, 20, 4, 2.5], [5, 15, 30, 3, 2], [8, 20, 30, 2.5, 1.5], [14, 8, 24, 2, 1.5], [8, 16, 48, 3, 2.25]];
      const [r1, r2, r3, itot, v] = cs[k], rp = (r2 * r3) / (r2 + r3), rt = r1 + rp, vs = roundNice(itot * rt);
      return [v, `(${R(vs, 10)}/(${R(r1, 10)}+1/(sp.Rational(1,${r2})+sp.Rational(1,${r3}))))*${I(r3)}/(${r2}+${r3})`,
        [itot, roundNice(itot - v), roundNice(vs / (r1 + r2)), v + 1],
        [`series \\(${r1}\\,\\Omega\\) feeds parallel \\(${r2}\\,\\Omega, ${r3}\\,\\Omega\\)`, `\\(${r1}\\,\\Omega\\) joins parallel pair \\(${r2}\\,\\Omega\\) and \\(${r3}\\,\\Omega\\)`],
        [`\\(${r1}\\,\\Omega\\) توالياً مع توازي \\(${r2}\\,\\Omega\\) و\\(${r3}\\,\\Omega\\)`, `تتصل \\(${r1}\\,\\Omega\\) بفرعي \\(${r2}\\,\\Omega\\) و\\(${r3}\\,\\Omega\\)`],
        [`ideal \\(${vs}\\text{ V}\\) cell drives network`, `supply maintains \\(${vs}\\text{ V}\\) total`],
        [`تغذيها بطارية \\(${vs}\\text{ V}\\)`, `المصدر المثالي \\(${vs}\\text{ V}\\)`],
        `Parallel \\(R_p=${rp}\\,\\Omega\\), total \\(R_{\\text{tot}}=${rt}\\,\\Omega\\), \\(I_{\\text{tot}}=${itot}\\text{ A}\\); branch \\(I_2=${itot}\\frac{${r3}}{${r2 + r3}}=${v}\\text{ A}\\).`,
        `\\(R_p=${rp}\\,\\Omega\\) والتيار الكلي \\(${itot}\\text{ A}\\) وتيار الفرع \\(I_2=${v}\\text{ A}\\).`,
        'Find Rp = R2||R3 then total current I_tot.', 'Get parallel voltage Vp = I_tot Rp then I2 = Vp / R2.', 'احسب مكافئ التوازي ثم التيار الكلي.', 'اقسم جهد التوازي على المقاومة الثانية.',
        [['V', 'R1', 'R2', 'R3'], [vs, r1, r2, r3], `x/${rt}`, [0, vs + 10], [0, itot + 2], [[rt, 1]]]];
    }],
  ];
  runFams(out, ACT5, fams);

  const c5 = [
    ['How does scalar potential addition differ from electric field vector addition?', 'كيف يختلف جمع الجهد الكهربائي عن جمع متجهات المجال الكهربائي؟', 'Potential adds algebraically with sign; fields add as directional vectors', 'يُجمع الجهد جبرياً بإشارته بينما يُجمع المجال جمعاً اتجاهياً', [['Both add strictly as positive scalars', 'كلاهما يُجمع كمقادير موجبة'], ['Potential is a vector and field is scalar', 'الجهد متجه والمجال قياسي'], ['Sign cancels identically in both', 'لا تؤثر الإشارة فيهما']], 'Scalar V = Σ kq/r sums signed values, while E⃗ sums component vectors.', 'الجهد كمية قياسية تُجمع بإشارتها أما المجال فكمية متجهة.', ['Check whether potential carries direction.', 'هل للجهد الكهربائي اتجاه؟', 'Vectors combine by components.']],
    ['Between unequal positive charges +9Q and +Q, where is net electric field zero?', 'أين ينعدم المجال الكهربائي بين شحنتين موجبتين غير متساويتين +9Q و+Q؟', 'Between them, closer to the smaller +Q charge', 'بينهما وأقرب إلى الشحنة الأصغر +Q', [['At the exact midpoint', 'في المنتصف تماماً'], ['Outside the pair beyond +9Q', 'خارجهما بجهة +9Q'], ['Outside the pair beyond +Q', 'خارجهما بجهة +Q']], 'Opposing fields inside balance closer to weaker +Q.', 'تتعادل المجالات المتعاكسة بينهما قرب الشحنة الأضعف.', ['Compare field directions inside vs outside.', 'قارن اتجاهي المجال بين الشحنتين وخارجهما.', 'Smaller Q needs smaller r.']],
    ['Where can net E = 0 sit for opposite charges +9Q and −Q?', 'أين يمكن أن ينعدم المجال الكهربائي لشحنتين مختلفتين +9Q و−Q؟', 'Outside the pair near the smaller-magnitude −Q charge', 'خارجهما وبجوار الشحنة الأصغر مقداراً −Q', [['Between the charges near −Q', 'بين الشحنتين قرب −Q'], ['Outside the pair beyond +9Q', 'خارجهما بجهة +9Q'], ['Nowhere on the axis', 'لا ينعدم أبداً']], 'Fields add between opposite charges and oppose outside near −Q.', 'يتحد المجالان بينهما ويتعاكسان خارجهما قرب الأصغر مقداراً.', ['Draw arrows inside vs outside.', 'تتبع السهمين بالداخل والخارج.', 'Balance occurs near smaller |Q|.']],
    ['How much work does an electric field do along one equipotential surface?', 'ما مقدار شغل المجال الكهربائي على مسار فوق سطح تساوي جهد واحد؟', 'Zero Joules regardless of path shape', 'صفراً مهما كان شكل المسار', [['Work proportional to arc length', 'يتناسب مع طول المسار'], ['Work depending on speed squared', 'يعتمد على مربع السرعة'], ['Always positive work', 'موجب دائماً']], 'Constant potential along the surface gives ΔV = 0 and W = qΔV = 0.', 'ثبات الجهد يجعل فرق الجهد صفراً فينعدم الشغل.', ['Use W = q ΔV.', 'استخدم علاقة الشغل بفرق الجهد.', 'Same V gives ΔV = 0.']],
    ['At t = 0 when a DC switch closes onto an empty capacitor, it acts like:', 'لحظة غلق مفتاح دائرة مستمرة على مكثف فارغ، يسلك المكثف مثل:', 'A short wire with ΔV_C = 0', 'سلك موصل بفرق جهد صفر لحظياً', [['An open break blocking current', 'مفتاح مفتوح يمنع التيار'], ['A battery opposing with full EMF', 'بطارية معاكسة كاملة'], ['A superconducting inductor', 'ملف يمنع التغير']], 'Initial Q = 0 forces V_C = Q/C = 0 just like an ideal wire.', 'الشحنة الابتدائية صفر فيكون الجهد صفراً كالسلك.', ['Check V_C = Q/C at Q = 0.', 'ما جهد المكثف عندما تكون شحنته صفراً؟', 'Zero drop acts like a wire.']],
    ['At steady DC state, a fully charged capacitor branch acts like:', 'عند الاستقرار في التيار المستمر، يسلك فرع المكثف ممتلئ الشحن مثل:', 'An open break carrying zero branch current', 'فرع مفتوح ينعدم فيه تياره', [['A zero-resistance short wire', 'سلك مقصور مهمل المقاومة'], ['A peak current path', 'مسار بأعلى تيار'], ['A polarity inverter', 'عاكس للقطبية']], 'Once capacitor voltage matches node V, charge flow stops (I_C = 0).', 'تساوي الجهد مع الفرع يوقف تدفق الشحنة تماماً.', ['Check current when ΔQ/Δt = 0.', 'ماذا يحدث للتيار عند ثبات الشحنة؟', 'DC current stops at full charge.']],
    ['Zero center galvanometer current in a Wheatstone bridge requires:', 'انعدام تيار الجلفانومتر الأوسط في قنطرة ويتستون يتطلب:', 'Matching resistance ratios R1/R2 = R3/R4', 'تساوي النسب R1/R2 = R3/R4', [['All four resistors identical', 'تساوي المقاومات الأربع'], ['R1 + R2 = R3 + R4', 'تساوي المجموعين'], ['Battery under 1 V', 'جهد دون فولت']], 'Equal ratios place both center bridge nodes at the same electric potential.', 'تساوي النسب يساوي جهد نقطتي المنتصف.', ['Zero center I needs zero center ΔV.', 'انعدام التيار يعني تساوي الجهدين.', 'Check voltage divider ratios.']],
    ['To measure a resistor without disturbing it, connect meters as:', 'لقياس مقاومة دون التأثير في الدائرة يُوصل الأميتر والفولتميتر:', 'Ammeter in series (low R); voltmeter in parallel (high R)', 'الأميتر توالي بمقاومة مهملة والفولتميتر توازي بمقاومة عالية', [['Both wired in parallel', 'كلاهما على التوازي'], ['Ammeter parallel and voltmeter series', 'الأميتر توازي والفولتميتر توالي'], ['Both wired in series', 'كلاهما على التوالي']], 'Low-R series ammeter avoids voltage drop; high-R parallel voltmeter avoids stealing I.', 'الأميتر على التوالي لا يخفض الجهد والفولتميتر على التوازي لا يسحب تياراً.', ['Minimize meter disturbance on circuit.', 'امنع تغير التيار والجهد عند القياس.', 'Series passes I; parallel senses V.']],
    ['A 10 Ω and 30 Ω bulb connect in series across a battery. Which shines brighter?', 'مصباحان 10 Ω و30 Ω موصولان توالياً ببطارية؛ أيهما أشد سطوعاً؟', 'The 30 Ω bulb via larger P = I^2 R', 'المصباح 30 Ω لأن قدرته I^2 R أكبر', [['The 10 Ω bulb via V^2/R', 'المصباح 10 Ω'], ['Both shine identically', 'يتساويان في السطوع'], ['Neither glows in series', 'لا يضيئان']], 'Shared series current I puts larger power P = I^2 R into the larger resistance.', 'تساوي التيار يرفع القدرة مع المقاومة الأكبر.', ['Identify shared variable in series.', 'ما الكمية المتساوية على التوالي؟', 'Same I implies comparing I^2 R.']],
    ['Three parallel bulbs run on an ideal battery; one burns out. Remaining two:', 'احترق أحد ثلاثة مصابيح على التوازي ببطارية مثالية؛ المصباحان الباقيان:', 'Keep identical brightness at fixed branch V', 'يبقيان بالسطوع نفسه لثبات الجهد', [['Grow noticeably brighter', 'يزداد سطوعهما'], ['Dim by one-third', 'يخفتان للثلث'], ['Extinguish immediately', 'ينطفئان معاً']], 'Ideal battery holds node voltage V and branch current I = V/R fixed.', 'الجهد المشترك على الفروع السليمة يظل ثابتاً.', ['Check branch voltage on an ideal battery.', 'هل تغير جهد التوازي على الفرعين؟', 'Fixed V keeps power constant.']],
    ['How does a hot tungsten filament I-V ratio differ from an ohmic resistor?', 'كيف يختلف سلوك فتيل تنجستن ساخن في نسبة I-V عن مقاومة أومية؟', 'Ratio I/V drops as heating increases filament resistance', 'تزداد مقاومته بالحرارة فتنخفض نسبة I/V', [['I/V climbs steeply upward', 'يرتفع الميل بشدة'], ['Both stay strictly constant', 'يبقى ثابتاً تماماً'], ['Zero current below 100 V', 'ينعدم تحت 100 فولت']], 'Thermal lattice agitation scatters electrons, raising R and lowering 1/R.', 'التسخين يرفع تصادمات الإلكترونات فتزيد المقاومة.', ['Recall I/V equals 1/R.', 'تذكر علاقة النسبة بمقلوب المقاومة.', 'Hotter metal means larger R.']],
    ['On a battery Vt vs I line, the y-intercept and slope magnitude give:', 'المقطع الرأسي ومقدار الميل في العلاقة الخطية للجهد الطرفي Vt مقابل I يمثلان:', 'EMF intercept and internal resistance r', 'القوة الدافعة عند المحور والمقاومة الداخلية r', [['Internal r intercept and EMF slope', 'المقطع r والميل الجهد'], ['Short-circuit current', 'تيار القصر'], ['Always zero slope', 'الميل صفر دائماً']], 'Vt = EMF − r I sets y-intercept at EMF and slope magnitude at r.', 'من معادلة الخط المستقيم يتحدد المقداران بوضوح.', ['Match Vt = EMF − r I to y = b + m x.', 'طابق العلاقة بمعادلة الخط المستقيم.', 'Set I = 0 for intercept.']],
    ['Filling a fixed-gap capacitor with dielectric κ > 1 changes capacitance to:', 'إدخال عازل ثابت عزله κ > 1 بين لوحي مكثف ثابت يغير السعة إلى:', 'κ C0 (capacitance increases)', 'κ C0 فتزداد السعة', [['C0 / κ', 'تقل إلى C0/κ'], ['Unchanged C0', 'تبقى ثابتة'], ['Zero capacitance', 'تنعدم السعة']], 'Polarized dielectric weakens internal E, multiplying capacitance by κ.', 'يقلل العازل المجال الداخلي فتتضاعف السعة بمقدار κ.', ['Check C = κ ε0 A / d.', 'راجع صيغة السعة بوجود العازل.', 'κ > 1 always boosts C.']],
    ['Doubling copper wire length while halving radius scales resistance by:', 'مضاعفة طول سلك نحاسي وتنصيف نصف قطره يغير مقاومته بمقدار:', 'Eight times (×8)', 'ثماني مرات (×8)', [['Two times (×2)', 'مرتين فقط'], ['Four times (×4)', 'أربع مرات'], ['Unchanged', 'تبقى ثابتة']], 'R = ρL/(πr^2) yields 2/(0.5)^2 = 8×.', 'الطول ×2 ونقص مساحة المقطع للربع يعطي 8 أضعاف.', ['Scale area A = π r^2 when r halves.', 'احسب تغير المساحة عند تنصيف نصف القطر.', 'Factor equals 2 / 0.25.']],
    ['Why is net electric field NEVER zero strictly between opposite charges +q1 and −q2?', 'لماذا يستحيل انعدام المجال الكهربائي بين شحنتين مختلفتين +q1 و−q2؟', 'Both field vectors point the same way between them', 'يتجه المجالان في الاتجاه نفسه تماماً بالداخل', [['Potential is negative there', 'الجهد سالب دائماً'], ['Charges attract each other', 'تتجاذبان دائماً'], ['Field lines end at infinity', 'الخطوط تصل للانهاية']], 'Away from + and toward − reinforce along the interior segment.', 'يخرج المجال من الموجب ويتجه للسالب فيتحدان.', ['Draw both E vectors inside.', 'ارسم السهمين بالداخل.', 'Same-direction nonzero vectors add.']],
    ['Compare V = 0 vs E = 0 near unequal opposite charges +3Q and −Q:', 'قارن موضع انعدام الجهد V=0 والمجال E=0 قرب الشحنتين +3Q و−Q:', 'V = 0 sits between them; E = 0 sits outside near −Q', 'ينعدم الجهد بينهما بينما ينعدم المجال خارجهما قرب −Q', [['Exact same location', 'النقطة نفسها'], ['E = 0 inside; V = 0 outside', 'المجال بالداخل والجهد بالخارج'], ['Neither hits zero', 'لا ينعدمان']], 'Scalar potential signs cancel inside while directional field vectors cancel outside.', 'الجهد قياسي ينعدم بالداخل والمجال متجه ينعدم بالخارج.', ['Separate scalar V from vector E.', 'ميز الجمع القياسي والمتجه.', 'Signs cancel inside for V.']],
    ['On a 5 V equipotential contour map, electric field E is strongest where:', 'في خريطة سطوح تساوي جهد بفارق 5 V، يشتد المجال الكهربائي حيث:', 'Contours pack closest together', 'تتقارب خطوط تساوي الجهد بشدة', [['Lines sit widest apart', 'تتباعد الخطوط'], ['Only along the 0 V line', 'على الصفر فقط'], ['Lines intersect', 'تتقاطع الخطوط']], 'E ≈ |ΔV/Δx| grows largest where spacing Δx is smallest.', 'تقارب السطوح لفرق جهد ثابت يعني مجالاً أشد.', ['Use E = −ΔV / Δx.', 'اربط المجال بتدرج الجهد المكاني.', 'Smaller Δx gives stronger E.']],
    ['During RC charging from zero, capacitor voltage at t = τ reaches:', 'أثناء شحن مكثف من الصفر، يبلغ الجهد عند t = τ:', '63.2% of battery V0', '63.2٪ من جهد البطارية', [['50% of V0', '50٪ بالضبط'], ['36.8% of V0', '36.8٪ فقط'], ['99% of V0', '99٪ تقريباً']], 'VC(τ) = V0 (1 − e^−1) ≈ 0.632 V0.', 'يتبع الشحن دالة أسية تصل 63.2٪ بعد ثابت واحد.', ['Evaluate 1 − e^(−1).', 'احسب \\(1-e^{-1}\\).', 'e^(−1) is roughly 0.368.']],
    ['What fraction of initial RC charge remains after two time constants 2τ?', 'ما نسبة الشحنة المتبقية عند تفريغ مكثف بعد زمن 2τ؟', 'About 13.5% (e^−2)', 'نحو 13.5٪ (e^−2)', [['36.8% remains', 'تبقى 36.8٪'], ['25% remains', 'تبقى 25٪'], ['Zero remains', 'تنعدم كلياً']], 'Q(2τ) = Q0 e^(−2) ≈ 0.368^2 ≈ 0.135.', 'ينخفض العامل الأسي مرتين إلى 13.5٪.', ['Multiply 0.368 × 0.368.', 'ربّع عامل الثابت الواحد.', 'e^(−2) is roughly 0.135.']],
    ['Adding another parallel resistor to a circuit always makes equivalent R_eq:', 'إضافة مقاومة جديدة على التوازي في أي دائرة تجعل المقاومة المكافئة:', 'Smaller than the smallest single branch', 'أصغر من أصغر مقاومة منفردة', [['Slightly larger', 'أكبر قليلاً'], ['Equal to branch average', 'تساوي المتوسط'], ['Unchanged', 'ثابتة']], 'Extra path raises conductance 1/R_eq > 1/R_min.', 'المسار الإضافي يخفض المقاومة الكلية دوماً.', ['Check 1/R_eq = Σ 1/R_i.', 'راجع جمع المقلوبات.', 'More parallel paths lower R_eq.']],
    ['On a real battery (r > 0) with 2 parallel lamps, adding a 3rd lamp makes first two:', 'بطارية حقيقية (r>0) تغذي مصباحين توازيًا؛ إضافة ثالث تجعل الأولين:', 'Dim slightly due to larger I r drop', 'يخفتان قليلاً لزيادة الهبوط الداخلي Ir', [['Shine brighter', 'يزداد سطوعهما'], ['Stay invariant', 'يثبتان تماماً'], ['Burn out', 'ينطفئان فوراً']], 'Higher total current lowers terminal voltage Vt = EMF − I r.', 'زيادة التيار الكلي تخفض الجهد الطرفي.', ['Apply Vt = EMF − I r.', 'طبق معادلة الجهد الطرفي.', 'Internal r drops Vt under higher load.']],
    ['A DISCONNECTED charged capacitor is filled with κ = 3. Voltage and energy:', 'فُصل مكثف مشحون ثم أُدخل عازل κ=3؛ الجهد والطاقة المختزنة:', 'Both drop to 1/3 while Q stays constant', 'ينخفضان للثلث مع ثبات الشحنة', [['Both triple', 'يتضاعفان ٣ مرات'], ['Q triples while V stays fixed', 'تزيد الشحنة ويثبت الجهد'], ['Both stay unchanged', 'يبقيان ثابتين']], 'Fixed Q and 3C divide V = Q/C and U = Q^2/(2C) by 3.', 'ثبات الشحنة ومضاعفة السعة يخفضان الجهد والطاقة للثلث.', ['Fix Q then triple C.', 'ثبّت الشحنة وتتبع تضاعف السعة.', 'Disconnected traps charge Q.']],
    ['Keep capacitor CONNECTED to battery while inserting κ = 3. Charge Q and U:', 'بقي المكثف متصلاً بالبطارية عند إدخال عازل κ=3؛ الشحنة والطاقة:', 'Both triple while voltage V stays locked', 'تتضاعفان ٣ مرات بثبات الجهد', [['Both drop to 1/3', 'تقلان للثلث'], ['Q stays fixed while U triples', 'تثبت الشحنة وتزيد الطاقة'], ['Both stay invariant', 'لا تتغيران']], 'Locked V and 3C multiply Q = CV and U = 0.5CV^2 by 3.', 'ثبات الجهد ومضاعفة السعة يضاعف الشحنة والطاقة ٣ مرات.', ['Fix V then triple C.', 'ثبّت الجهد وتتبع زيادة السعة.', 'Connected battery holds V fixed.']],
    ['Sharing charge between an equal charged and empty capacitor loses half energy as:', 'عند توزيع الشحنة بين مكثفين متماثلين، تفقد نصف الطاقة على شكل:', 'Joule heat and radiation in connecting wires', 'حرارة جول وإشعاع في الأسلاك', [['Destroyed electric charge', 'فناء شحنة'], ['Lower capacitance', 'نقص السعة'], ['Static mass gain', 'زيادة كتلة']], 'Q is conserved over 2C, halving U; wire resistance heats up.', 'تُحفظ الشحنة وتتحول الطاقة المفقودة لحرارة.', ['Compare Q^2/2C vs Q^2/4C.', 'قارن الطاقة الكلية قبل التوصيل وبعده.', 'Wires dissipate heat while equalizing V.']],
    ['Two capacitors 2 μF and 8 μF sit in SERIES across 50 V. Which holds true?', 'مكثفان 2 μF و8 μF على التوالي بجهد 50 V؛ أي عبارة صحيحة؟', 'Both store equal charge Q (while 2 μF holds 40 V)', 'يختزنان الشحنة نفسها (وجهد الأصغر 40 V)', [['8 μF holds 4× more charge', 'شحنة 8 أكبر ٤ مرات'], ['Both hold 25 V drops', '25 فولت لكل منهما'], ['Total Q equals Q1 + Q2', 'المجموع Q1+Q2']], 'Series plates trap equal Q; smaller C takes larger voltage.', 'تتساوى الشحنة ويتوزع الجهد عكسياً مع السعة.', ['Check isolated inner plates.', 'تأمل اللوحين المعزولين بينهما.', 'Series implies equal Q.']],
    ['Now wire 2 μF and 8 μF in PARALLEL across 50 V. Compare voltage and charge:', 'وُصل المكثفان 2 μF و8 μF على التوازي بجهد 50 V؛ قارن الجهد والشحنة:', 'Equal 50 V on each; 8 μF stores 4× charge of 2 μF', 'يتساوى الجهد 50 V وشحنة 8 أكبر 4 مرات', [['Equal charge on both', 'تتساوى الشحنتان'], ['2 μF holds 4× charge', 'شحنة 2 أكبر'], ['8 μF drops 10 V', 'جهد 8 يساوي 10 V']], 'Parallel nodes share 50 V so Q = CV scales directly with C.', 'التوازي يثبت الجهد فتتناسب الشحنة طردياً مع السعة.', ['Parallel means equal V; check Q = CV.', 'قارن الشحنة بالعلاقة \\(Q=CV\\).', 'Ratio 8 / 2 equals 4.']],
    ['In a voltage divider (R1 top, R2 bottom, R1 ≫ R2), to roughly double V_out across R2:', 'في مقسم جهد حيث R1 ≫ R2، لمضاعفة جهد الخرج عبر R2 تقريباً:', 'Double R2 while keeping R1 ≫ R2', 'ضاعف R2 مع بقاء R1 ≫ R2', [['Double R1 instead', 'ضاعف R1'], ['Halve both resistors', 'نصفهما معاً'], ['Wire ammeter across R2', 'أميتر توازي']], 'V_out ≈ V_in R2/R1 scales linearly with R2 when R1 ≫ R2.', 'يتناسب الخرج طردياً مع R2 عندما تكون R1 أكبر بكثير.', ['Inspect V_in R2 / (R1 + R2).', 'افحص صيغة مقسم الجهد.', 'Small R2 drives numerator.']],
    ['Unbalanced bridge nodes sit at A=6 V and B=4 V. Closing center sends electrons:', 'عقدتا قنطرة غير متزنة جهدهما A=6 V وB=4 V؛ عند الغلق تتجه الإلكترونات:', 'From lower-V node B (4 V) toward higher-V node A (6 V)', 'من B الأدنى جهداً (4 V) نحو A الأعلى جهداً (6 V)', [['From A to B', 'من A إلى B'], ['Zero flow anywhere', 'لا يتدفق تيار'], ['Oscillating back and forth', 'تتذبذب ذهاباً وإياباً']], 'Negative electrons drift toward higher electric potential.', 'تتجه الإلكترونات السالبة نحو الجهد الأعلى.', ['Distinguish electron flow from conventional current.', 'ميز حركة الإلكترونات عن التيار الاصطلاحي.', 'Electrons move low V to high V.']],
    ['Battery V feeds R1 in series with (R2 || C). Steady voltage across C equals:', 'بطارية V تغذي R1 توالياً مع توازي R2 والمكثف C؛ الجهد المستقر على C:', 'Divider drop V R2 / (R1 + R2)', 'جهد المقسم V R2 / (R1 + R2)', [['Full battery V', 'كامل جهد البطارية'], ['Zero volts', 'صفر فولت'], ['V/2 always', 'نصف الجهد دائماً']], 'Zero steady C current leaves R1 and R2 dividing V.', 'ينعدم تيار المكثف فيأخذ جهد المقاومة الموازية R2.', ['Set I_C = 0 at steady state.', 'أهمل تيار المكثف المستقر.', 'Parallel R2 shares V_C.']],
    ['In that circuit (R1 series with R2 || C), opening battery switch discharges C via:', 'في الدائرة السابقة، عند فتح مفتاح البطارية يتفرغ المكثف عبر:', 'R2 alone (open switch isolates R1)', 'R2 وحدها لأن فرع البطارية مفتوح', [['R1 + R2 in series', 'R1 + R2 توالياً'], ['R1 || R2 in parallel', 'R1 وR2 توازيًا'], ['R1 alone', 'R1 فقط']], 'Open battery path removes R1 from closed C–R2 loop.', 'يُعزل فرع المصدر فيبقى المسار المغلق عبر R2 فقط.', ['Trace remaining closed discharge loop.', 'تتبع الحلقة المغلقة المتبقية.', 'Open branch carries zero current.']],
    ['Why does a hollow metal Faraday cage shield interior electronics from static E?', 'لماذا يحمي قفص فاراداي المعدني الداخل من المجالات الساكنة الخارجية؟', 'Outer electrons shift on wall to cancel interior E', 'تنتقل الإلكترونات الخارجية لتلغي المجال تماماً بالداخل', [['Metal absorbs charges forever', 'يمتص الشحنات نهائياً'], ['Interior air blocks fields', 'الهواء يمنع المجال'], ['Gravity deflects field lines', 'الجاذبية تحرف الخطوط']], 'Free charges move until interior electric field equals zero.', 'إعادة التوزيع السطحي تجعل المجال بالداخل صفراً.', ['Free charges move until E_in = 0.', 'تتحرك الشحنة الحرة حتى ينعدم المجال.', 'Cavity forms an equipotential.']],
    ['Why do lightning rods end in sharp pointed tips rather than wide spheres?', 'لماذا تنتهي مانعات الصواعق برؤوس مدببة لا بكرات عريضة؟', 'Small tip radius intensifies E to bleed charge safely', 'نصف القطر الصغير يركز المجال لتأيين الهواء بأمان', [['Points hold larger capacitance', 'سعتها أكبر'], ['Spheres melt easily', 'تنصهر الكرات'], ['Tips repel lightning bolts', 'تطرد الصواعق']], 'At fixed V, E = V/r peaks at sharp curvature radii.', 'يرتفع المجال السطحي عند الرؤوس الحادة لتفريغ الشحنات.', ['Compare surface E = V/r.', 'قارن المجال السطحي عند نصف قطر صغير.', 'High tip E ionizes air gently.']],
    ['A lamp lights instantly at switch-on despite ~1 mm/s drift speed because:', 'يضيء المصباح لحظياً رغم بطء انجراف الإلكترونات (~1 mm/s) لأن:', 'The electric field wave propagates near light speed', 'موجة المجال الكهربائي تنتشر بسرعة تقارب الضوء', [['First electrons sprint at c', 'تندفع الإلكترونات بـ c'], ['Air carries photons outside', 'الهواء ينقل الضوء'], ['Copper warms instantly', 'يسخن النحاس أولاً']], 'Electrons throughout the whole wire react almost simultaneously.', 'الإلكترونات تملأ السلك أصلاً وتتحرك معاً فور وصول الإشارة.', ['Separate field signal speed from drift speed.', 'فرق بين سرعة الموجة وسرعة الانجراف.', 'Think of a water-filled hose.']],
    ['A real battery (internal r) delivers max power to variable load R_L when:', 'تصل أقصى قدرة من بطارية (مقاومتها الداخلية r) لحمل متغير R_L عندما:', 'Load R_L matches internal resistance r', 'تتساوى مقاومة الحمل والداخلية (R_L = r)', [['R_L = 0 (shorted)', 'R_L = 0'], ['R_L → ∞ (open)', 'R_L → ∞'], ['R_L = 2r always', 'R_L = 2r']], 'Maximizing E^2 R_L / (R_L + r)^2 peaks at R_L = r.', 'تبلغ دالة القدرة ذروتها عند التساوي R_L = r.', ['Check P_L = 0 at R_L=0 and ∞.', 'تنعدم القدرة عند الطرفين.', 'Peak sits at R_L = r.']],
    ['Heating from 20°C to 80°C affects pure platinum vs an NTC thermistor by:', 'التسخين من 20 إلى 80 درجة يؤثر في البلاتين النقي ومقاوم \\(\\text{NTC}\\) بـ:', 'Raising platinum R while lowering NTC R', 'رفع مقاومة البلاتين وخفض المقاوم الحراري', [['Raising both resistances', 'رفعهما معاً'], ['Lowering both resistances', 'خفضهما معاً'], ['Lowering platinum and raising NTC', 'عكس ذلك']], 'Lattice scattering raises metal R; freed carriers lower NTC R.', 'التصادم يرفع المعدن وتحرر الحاملات يخفض شبه الموصل.', ['Contrast scattering vs carrier growth.', 'قارن تغير عدد الحاملات الحرة.', 'Metal R↑; NTC R↓.']],
    ['Moving +q across parallel plates along staircase vs diagonal paths gives:', 'نقل شحنة +q بين لوحين بمسار متدرج أو مائل يعطي:', 'Identical electrostatic work (conservative field)', 'شغلاً كهربائياً متطابقاً لأن المجال محافظ', [['More work on longer staircase', 'أكبر بالمتدرج'], ['Zero total work', 'صفر إجمالاً'], ['More work on diagonal', 'أكبر بالمائل']], 'W = q ΔV depends strictly on endpoints, not path geometry.', 'الشغل يعتمد على نقطتي البداية والنهاية فقط.', ['Is electrostatic force conservative?', 'هل القوة الكهربائية محافظة؟', 'Path geometry cancels out.']],
    ['A +5 μC sphere sits inside an uncharged hollow shell. Inner/outer charges:', 'كرة +5 μC داخل قشرة معدنية متعادلة؛ الشحنة الداخلية والخارجية للقشرة:', '−5 μC inner and +5 μC outer', '−5 μC داخلياً و+5 μC خارجياً', [['+5 μC inner and −5 μC outer', '+5 داخلي و−5 خارجي'], ['0 inner and +5 μC outer', 'صفر داخلي و+5 خارجي'], ['−2.5 μC inner and +2.5 μC outer', '−2.5 و+2.5']], 'Gauss inside metal wall forces Q_enc = 0, pulling −5 μC inside.', 'ينعدم المجال داخل الجدار فتنجذب −5 μC للسطح الداخلي.', ['Draw Gaussian surface inside shell wall.', 'طبق سطح جاوس داخل الجدار.', 'Total enclosed charge is zero.']],
    ['Inserting an uncharged copper slab (d/2) inside gap d changes C0 to:', 'إدخال لوح نحاسي متعادل سمكه d/2 داخل فجوة d يغير السعة إلى:', '2 C0 (effective air gap halves)', '2 C0 لانخفاض الفجوة للنصف', [['0.5 C0', 'نصف السعة 0.5 C0'], ['Zero capacitance', 'تنعدم السعة'], ['Unchanged C0', 'تبقى ثابتة']], 'Zero E inside metal leaves air gap d/2, doubling capacitance.', 'ينعدم المجال بالنحاس فتصبح الفجوة الفعالة d/2.', ['Subtract conductor thickness from gap d.', 'اطرح سمك النحاس من التباعد.', 'Half gap doubles capacitance.']],
    ['Three equal series bulbs A, B, C run on an ideal cell. Shorting C makes A:', 'ثلاثة مصابيح توالي A وB وC ببطارية مثالية؛ قصر C بسلك يجعل المصباح A:', 'Glow brighter as total R drops 3R → 2R', 'يتوهج أكثر لانخفاض المقاومة 3R إلى 2R', [['Dim noticeably', 'يخفت بوضوح'], ['Stay unchanged', 'يثبت سطوعه'], ['Extinguish completely', 'ينطفئ تماماً']], 'Lower R_eq raises series current 1.5× and A power 2.25×.', 'نقصان المقاومة الكلية يرفع التيار المار بالمصباح A.', ['Compare R_eq before vs after shorting C.', 'قارن المقاومة قبل القصر وبعده.', 'Higher series I boosts P_A.']],
    ['One voltmeter reading Vt vs I reads +0.4 V high everywhere. Exact value:', 'فولتميتر يعطي زيادة ثابتة +0.4 V في قياس Vt مقابل I؛ المقدار الدقيق:', 'Internal resistance r (line slope magnitude)', 'المقاومة الداخلية r (مقدار الميل)', [['EMF intercept only', 'المقطع الرأسي فقط'], ['Both EMF and r exact', 'كلاهما دقيق'], ['Both invert sign', 'تنعكس الإشارتان']], 'Constant vertical offset shifts intercept without altering ΔV/ΔI = −r.', 'الإزاحة الثابتة لا تغير ميل المستقيم أبداً.', ['Check offset effect on ΔV/ΔI.', 'تأمل أثر الإزاحة الثابتة على الميل.', 'Differences ΔV cancel +0.4 V.']],
  ];
  packConcepts(out, c5, ['Electrostatics', 'الكهرباء الساكنة', 'DC Circuits', 'الدوائر المستمرة'], 'A5');
  return finalizeAct2Chapter('act2phys-electrostatics-dc', out);
}

function buildAct2Ch6() {
  const out = [];
  const fams = [
    ['wire-force', 'easy', 'Wire Force', 'قوة السلك', '\\(\\text{N}\\)', ['the magnetic force', 'Lorentz force magnitude'], ['القوة المغناطيسية', 'مقدار القوة على السلك'], null, (k) => {
      const i = 4 + k * 2, l = 0.5 + (k % 4) * 0.25, b = 0.4 + (k % 2) * 0.4, th = k % 3 === 0 ? 30 : 90, v = roundNice(i * l * b * (th === 30 ? 0.5 : 1));
      return [v, `${I(i)}*${R(l)}*${R(b, 10)}*(${th === 30 ? 'sp.Rational(1,2)' : '1'})`, [roundNice(i * l * b), roundNice(v * 2), roundNice(v / 2), v + 1.5],
        [`wire \\(${l}\\text{ m}\\) carries \\(${i}\\text{ A}\\)`, `\\(${l}\\text{ m}\\) bar conducts \\(${i}\\text{ A}\\)`],
        [`سلك \\(${l}\\text{ m}\\) يحمل \\(${i}\\text{ A}\\)`, `موصل \\(${l}\\text{ m}\\) بتيار \\(${i}\\text{ A}\\)`],
        [`\\(B=${b}\\text{ T}\\) crosses at \\(${th}^\\circ\\)`, `field \\(${b}\\text{ T}\\) meets current at \\(${th}^\\circ\\)`],
        [`بزاوية \\(${th}^\\circ\\) في \\(${b}\\text{ T}\\)`, `يخترقه \\(${b}\\text{ T}\\) بزاوية \\(${th}^\\circ\\)`],
        `Apply \\(F = I L B \\sin\\theta = (${i})(${l})(${b})\\sin(${th}^\\circ) = ${v}\\text{ N}\\).`,
        `\\(F=ILB\\sin\\theta=(${i})(${l})(${b})\\sin(${th}^\\circ)=${v}\\text{ N}\\).`,
        'Use F = I L B sin θ.', 'Recall sin 30° = 0.5 and sin 90° = 1.', 'استخدم \\(F=ILB\\sin\\theta\\).', 'عوض عن \\(\\sin 30^\\circ\\) أو \\(\\sin 90^\\circ\\).',
        [['I', 'L', 'B'], [i, l, b], `${l * b * (th === 30 ? 0.5 : 1)}*x`, [0, i + 4], [0, (i + 4) * l * b], [[2, roundNice(2 * l * b * (th === 30 ? 0.5 : 1), 2)]]]];
    }],
    ['mag-flux', 'easy', 'Magnetic Flux', 'التدفق المغناطيسي', '\\(\\text{mWb}\\)', ['the magnetic flux', 'loop flux linkage'], ['التدفق المغناطيسي', 'التدفق عبر الحلقة'], null, (k) => {
      const b = 0.4 + k * 0.1, aCm = 20 + (k % 4) * 10, th = k % 2 === 0 ? 0 : 60, v = roundNice(b * aCm * 0.1 * (th === 0 ? 1 : 0.5));
      return [v, `${R(b, 10)}*sp.Rational(${aCm},10000)*(${th === 0 ? '1' : 'sp.Rational(1,2)'})*1000`, [roundNice(b * aCm), roundNice(v * 2), roundNice(v / 2), v + 2],
        [`coil area \\(${aCm}\\text{ cm}^2\\) sits in \\(${b}\\text{ T}\\)`, `\\(${b}\\text{ T}\\) field threads \\(${aCm}\\text{ cm}^2\\) loop`],
        [`ملف مساحته \\(${aCm}\\text{ cm}^2\\) في \\(${b}\\text{ T}\\)`, `مجال \\(${b}\\text{ T}\\) يعبر \\(${aCm}\\text{ cm}^2\\)`],
        [`normal tilts \\(${th}^\\circ\\) from \\(\\vec{B}\\)`, `area normal makes \\(${th}^\\circ\\) angle`],
        [`يميل الناظم بـ \\(${th}^\\circ\\) عن المجال`, `زاوية العمودي \\(${th}^\\circ\\)`],
        `Convert \\(A=${aCm}\\times 10^{-4}\\text{ m}^2\\); flux \\(\\Phi=BA\\cos\\theta=${v}\\text{ mWb}\\).`,
        `\\(\\Phi=BA\\cos\\theta=(${b})(${aCm}\\times 10^{-4})\\cos(${th}^\\circ)=${v}\\text{ mWb}\\).`,
        'Convert cm^2 to m^2 (×10^-4).', 'Use Φ = B A cos θ and multiply by 1000 for mWb.', 'حوّل المساحة للمتر المربع.', 'اضرب في ألف للملي ويبر.',
        [['B', 'A', 'th'], [b, aCm, th], `${aCm * 0.1 * (th === 0 ? 1 : 0.5)}*x`, [0, b + 0.4], [0, (b + 0.4) * aCm * 0.1], [[0.2, roundNice(0.2 * aCm * 0.1 * (th === 0 ? 1 : 0.5), 2)]]]];
    }],
    ['motional-emf', 'easy', 'Motional EMF', 'الحث الحركي', '\\(\\text{V}\\)', ['the motional EMF', 'rod end-to-end voltage'], ['القوة الدافعة الحركية', 'الجهد المتولد'], null, (k) => {
      const b = 0.25 + (k % 4) * 0.25, l = 0.4 + (k % 3) * 0.2, sp = 6 + k * 2, v = roundNice(b * l * sp);
      return [v, `${R(b)}*${R(l, 10)}*(${sp})`, [roundNice((b * sp) / l), roundNice(v * 2), roundNice(v / 2), v + 1.5],
        [`\\(${l}\\text{ m}\\) rod glides at \\(${sp}\\text{ m/s}\\)`, `conductor \\(${l}\\text{ m}\\) moves at \\(${sp}\\text{ m/s}\\)`],
        [`قضيب \\(${l}\\text{ m}\\) ينزلق بـ \\(${sp}\\text{ m/s}\\)`, `موصل \\(${l}\\text{ m}\\) يتحرك بـ \\(${sp}\\text{ m/s}\\)`],
        [`motion crosses perpendicular \\(${b}\\text{ T}\\)`, `path cuts \\(${b}\\text{ T}\\) at right angles`],
        [`عمودياً على مجال \\(${b}\\text{ T}\\)`, `يقطع مجال \\(${b}\\text{ T}\\) بتعامد`],
        `Motional EMF is \\(\\mathcal{E} = B L v = (${b})(${l})(${sp}) = ${v}\\text{ V}\\).`,
        `\\(\\mathcal{E}=BLv=(${b})(${l})(${sp})=${v}\\text{ V}\\).`,
        'Use E = B L v.', 'Multiply orthogonal SI values.', 'استخدم \\(\\mathcal{E}=BLv\\).', 'اضرب القيم الثلاث مباشرة.',
        [['B', 'L', 'v'], [b, l, sp], `${b * l}*x`, [0, sp + 4], [0, (sp + 4) * b * l], [[2, roundNice(2 * b * l, 2)]]]];
    }],
    ['xfmr-volt', 'easy', 'Transformer Voltage', 'جهد المحول', '\\(\\text{V}\\)', ['the secondary voltage', 'output coil voltage'], ['جهد الملف الثانوي', 'الجهد الناتج'], null, (k) => {
      const rats = [1.5, 2, 2.5, 3, 0.5, 0.25, 0.75, 4], vp = 120 + (k % 4) * 40, np = 200 + (k % 4) * 40, ns = np * rats[k], v = roundNice((vp * ns) / np);
      return [v, `${I(vp)}*(${ns})/(${np})`, [roundNice((vp * np) / ns), vp + ns - np, v + 30, Math.max(15, v - 30)],
        [`ideal transformer has \\(${np}\\) primary, \\(${ns}\\) secondary turns`, `windings carry \\(N_p=${np}\\), \\(N_s=${ns}\\) turns`],
        [`محول مثالي لفاته \\(${np}\\) و\\(${ns}\\)`, `يتكون من \\(${np}\\) ابتدائية و\\(${ns}\\) ثانوية`],
        [`primary receives \\(${vp}\\text{ V}\\) AC`, `AC input equals \\(${vp}\\text{ V}\\)`],
        [`جهد الابتدائي \\(${vp}\\text{ V}\\)`, `مصدر متردد \\(${vp}\\text{ V}\\)`],
        `Ideal transformer ratio: \\(V_s = V_p \\frac{N_s}{N_p} = ${vp}\\cdot\\frac{${ns}}{${np}} = ${v}\\text{ V}\\).`,
        `\\(V_s=${vp}\\cdot\\frac{${ns}}{${np}}=${v}\\text{ V}\\).`,
        'Use Vs / Vp = Ns / Np.', 'Multiply Vp by turns ratio Ns / Np.', 'طبق نسبة اللفات والجهود.', 'اضرب جهد الابتدائي بنسبة اللفات.',
        [['Vp', 'Np', 'Ns'], [vp, np, ns], `${vp}*x`, [0, 4.5], [0, vp * 4.5], [[1, vp]]]];
    }],
    ['em-wave-eb', 'easy', 'EM Wave', 'الموجة الكهرومغناطيسية', '\\(\\text{V/m}\\)', ['electric amplitude E0', 'peak electric field'], ['سعة المجال الكهربائي', 'ذروة المجال الكهربائي'], null, (k) => {
      const b0 = 20 + k * 15, v = roundNice(0.3 * b0);
      return [v, `300000000*sp.Rational(${b0},1000000000)`, [b0 * 3, roundNice(b0 / 3), v + 5, Math.max(1, v - 3)],
        [`vacuum EM wave moves at \\(c=3\\times 10^8\\text{ m/s}\\)`, `light travels in space at \\(3\\times 10^8\\text{ m/s}\\)`],
        [`موجة فراغ بسرعة \\(3\\times 10^8\\text{ m/s}\\)`, `شعاع يعبر الفراغ بـ \\(3\\times 10^8\\text{ m/s}\\)`],
        [`magnetic amplitude is \\(${b0}\\text{ nT}\\)`, `sensors log peak \\(B_0=${b0}\\text{ nT}\\)`],
        [`ذروتها المغناطيسية \\(${b0}\\text{ nT}\\)`, `السعة المغناطيسية \\(${b0}\\text{ nT}\\)`],
        `EM wave relation: \\(E_0 = c B_0 = (3\\times 10^8)(${b0}\\times 10^{-9}) = ${v}\\text{ V/m}\\).`,
        `\\(E_0=cB_0=(3\\times 10^8)(${b0}\\times 10^{-9})=${v}\\text{ V/m}\\).`,
        'Use E0 = c B0.', 'Convert 1 nT = 10^-9 T.', 'استخدم \\(E_0=cB_0\\).', 'حوّل النانوتسلا إلى تسلا.',
        [['B0', 'c'], [b0, 30], `0.3*x`, [0, b0 + 20], [0, (b0 + 20) * 0.3], [[10, 3]]]];
    }],
    ['faraday-ramp', 'medium', 'Faraday Ramp', 'حث فاراداي', '\\(\\text{V}\\)', ['induced EMF magnitude', 'coil induced voltage'], ['القوة الدافعة الحثية', 'الجهد المستحث'], null, (k) => {
      const n = 50 + k * 25, aCm = 40 + (k % 4) * 20, b1 = 0.2, b2 = roundNice(0.6 + (k % 4) * 0.2), dt = 20 + (k % 2) * 20, v = roundNice((n * (aCm / 10000) * (b2 - b1)) / (dt / 1000));
      return [v, `${I(n)}*sp.Rational(${aCm},10000)*(${R(b2, 10)}-${R(b1, 10)})/sp.Rational(${dt},1000)`, [roundNice(v / n), roundNice(v * 2), roundNice(v / 2), v + 3],
        [`\\(${n}\\)-turn coil spans \\(${aCm}\\text{ cm}^2\\) perpendicularly`, `\\(${n}\\) loops of \\(${aCm}\\text{ cm}^2\\) face B`],
        [`ملف \\(${n}\\) لفة مساحته \\(${aCm}\\text{ cm}^2\\)`, `حلقات عددها \\(${n}\\) ومساحتها \\(${aCm}\\text{ cm}^2\\)`],
        [`B ramps \\(${b1}\\to ${b2}\\text{ T}\\) in \\(${dt}\\text{ ms}\\)`, `field climbs \\(${b1}\\) to \\(${b2}\\text{ T}\\) over \\(${dt}\\text{ ms}\\)`],
        [`يتغير B \\(${b1}\\to ${b2}\\text{ T}\\) في \\(${dt}\\text{ ms}\\)`, `يرتفع المجال \\(${b1}\\) إلى \\(${b2}\\text{ T}\\) خلال \\(${dt}\\text{ ms}\\)`],
        `Faraday’s law: \\(|\\mathcal{E}| = N A \\frac{|\\Delta B|}{\\Delta t} = (${n})(${aCm}\\times 10^{-4})\\frac{${roundNice(b2 - b1)}}{${dt}\\times 10^{-3}} = ${v}\\text{ V}\\).`,
        `\\(|\\mathcal{E}|=NA\\frac{|\\Delta B|}{\\Delta t}=${v}\\text{ V}\\).`,
        'Convert cm^2 (×10^-4) and ms (×10^-3).', 'Multiply N A ΔB / Δt.', 'حوّل المساحة والزمن للوحدات الدولية.', 'طبق قانون فاراداي للحث.',
        [['N', 'A', 'dt'], [n, aCm, dt], `${b1}+${roundNice((b2 - b1) / dt, 4)}*x`, [0, dt], [0, b2 + 0.2], [[0, b1], [dt, b2]]]];
    }],
    ['curr-balance', 'medium', 'Current Balance', 'ميزان التيار', '\\(\\text{g}\\)', ['counterbalanced mass', 'balancing pan mass'], ['الكتلة الموازنة', 'كتلة الاتزان'], null, (k) => {
      const l = 0.2 + (k % 4) * 0.1, i = 2 + k * 0.5, b = 0.5 + (k % 2) * 0.3, v = roundNice(100 * i * l * b);
      return [v, `(${R(i, 10)}*${R(l, 10)}*${R(b, 10)}/10)*1000`, [roundNice(v / 10), roundNice(v * 2), roundNice(v / 2), v + 15],
        [`\\(${l}\\text{ m}\\) balance wire carries \\(${i}\\text{ A}\\)`, `horizontal \\(${l}\\text{ m}\\) bar conducts \\(${i}\\text{ A}\\)`],
        [`سلك \\(${l}\\text{ m}\\) يحمل \\(${i}\\text{ A}\\)`, `قضيب أفقي \\(${l}\\text{ m}\\) بتيار \\(${i}\\text{ A}\\)`],
        [`\\(${b}\\text{ T}\\) field balances weight (\\(g=10\\text{ m/s}^2\\))`, `magnetic force in \\(${b}\\text{ T}\\) matches weight (\\(g=10\\))`],
        [`يتزن في \\(${b}\\text{ T}\\) (\\(g=10\\text{ m/s}^2\\))`, `تعادل قوة \\(${b}\\text{ T}\\) الوزن (\\(g=10\\))`],
        `Equate weight and magnetic force: \\(m g = I L B \\Rightarrow m = \\frac{(${i})(${l})(${b})}{10}\\text{ kg} = ${v}\\text{ g}\\).`,
        `\\(mg=ILB\\Rightarrow m=${v}\\text{ g}\\).`,
        'Equate mg = I L B.', 'Convert kg to g (×1000).', 'ساوِ الوزن بالقوة المغناطيسية.', 'حوّل الكيلوجرام إلى جرام.',
        [['I', 'L', 'B'], [i, l, b], `${roundNice(l * b, 3)}*x`, [0, i + 2], [0, (i + 2) * l * b], [[1, roundNice(l * b, 3)]]]];
    }],
    ['motor-torque', 'medium', 'Motor Torque', 'عزم المحرك', '\\(\\text{N}\\cdot\\text{m}\\)', ['the magnetic torque', 'armature turning torque'], ['العزم المغناطيسي', 'عزم الدوران'], null, (k) => {
      const n = 40 + k * 10, i = 2.5 + (k % 4) * 0.5, a = 0.02 + (k % 2) * 0.02, b = 0.4 + (k % 3) * 0.2, phi = k % 2 === 0 ? 30 : 90, v = roundNice(n * i * a * b * (phi === 30 ? 0.5 : 1));
      return [v, `${I(n)}*${R(i, 10)}*${R(a)}*${R(b, 10)}*(${phi === 30 ? 'sp.Rational(1,2)' : '1'})`, [roundNice(n * i * a * b), roundNice(v * 2), roundNice(v / 2), v + 1.2],
        [`\\(${n}\\)-turn coil (\\(${a}\\text{ m}^2\\)) carries \\(${i}\\text{ A}\\)`, `armature with \\(${n}\\) loops, \\(${a}\\text{ m}^2\\) conducts \\(${i}\\text{ A}\\)`],
        [`ملف \\(${n}\\) لفة و\\(${a}\\text{ m}^2\\) يمر به \\(${i}\\text{ A}\\)`, `عضو دوار \\(${n}\\) لفة ومساحته \\(${a}\\text{ m}^2\\) بتيار \\(${i}\\text{ A}\\)`],
        [`normal tilts \\(${phi}^\\circ\\) to \\(${b}\\text{ T}\\)`, `area normal makes \\(${phi}^\\circ\\) with \\(${b}\\text{ T}\\)`],
        [`يميل الناظم بـ \\(${phi}^\\circ\\) عن \\(${b}\\text{ T}\\)`, `زاوية العمودي مع \\(${b}\\text{ T}\\) هي \\(${phi}^\\circ\\)`],
        `Motor torque equals \\(\\tau = N I A B \\sin\\phi = (${n})(${i})(${a})(${b})\\sin(${phi}^\\circ) = ${v}\\text{ N}\\cdot\\text{m}\\).`,
        `\\(\\tau=NIAB\\sin\\phi=${v}\\text{ N}\\cdot\\text{m}\\).`,
        'Apply τ = N I A B sin φ.', 'Use sin 30° = 0.5 or sin 90° = 1.', 'استخدم \\(\\tau=NIAB\\sin\\phi\\).', 'عوض عن \\(\\sin 30^\\circ\\) أو \\(\\sin 90^\\circ\\).',
        [['N', 'I', 'B'], [n, i, b], `${roundNice(n * a * b * (phi === 30 ? 0.5 : 1), 4)}*x`, [0, i + 2], [0, (i + 2) * n * a * b], [[1, roundNice(n * a * b * (phi === 30 ? 0.5 : 1), 3)]]]];
    }],
    ['spec-radius', 'medium', 'Ion Radius', 'نصف قطر الأيون', '\\(\\text{cm}\\)', ['the circular radius', 'ion deflection radius'], ['نصف قطر المسار', 'نصف قطر الانحراف'],
      (k) => (k === 0 ? 'table' : (k === 1 ? 'graph' : (k === 2 ? 'bars' : (k === 3 ? 'circle' : 'none')))), (k) => {
      const m26 = [3.2, 4.8, 6.4, 8.0, 3.2, 4.8, 6.4, 9.6][k], b = [0.2, 0.4, 0.5, 0.8, 0.25, 0.5, 0.4, 0.6][k], v5 = 2 + (k % 4), v = roundNice((m26 * v5) / (1.6 * b));
      return [v, `(${R(m26, 10)}*10**(-26)*(${v5}*10**5)/(sp.Rational(16,10)*10**(-19)*${R(b)}))*100`, [roundNice(v * 2), roundNice(v / 2), roundNice(v * b), v + 5],
        [`\\(+e\\) ion (\\(1.6\\times 10^{-19}\\text{ C}\\), \\(${m26}\\times 10^{-26}\\text{ kg}\\)) moves at \\(${v5}\\times 10^5\\text{ m/s}\\)`, `mass \\(${m26}\\times 10^{-26}\\text{ kg}\\) (charge \\(+e\\)) enters at \\(${v5}\\times 10^5\\text{ m/s}\\)`],
        [`أيون \\(1.6\\times 10^{-19}\\text{ C}\\) وكتلته \\(${m26}\\times 10^{-26}\\text{ kg}\\) بسرعة \\(${v5}\\times 10^5\\text{ m/s}\\)`, `أيون أحادي الشحنة \\(${m26}\\times 10^{-26}\\text{ kg}\\) ينطلق بـ \\(${v5}\\times 10^5\\text{ m/s}\\)`],
        [`perpendicular field holds at \\(${b}\\text{ T}\\)`, `chamber applies \\(${b}\\text{ T}\\) normal flux`],
        [`عمودياً على مجال \\(${b}\\text{ T}\\)`, `داخل مجال منتظم \\(${b}\\text{ T}\\)`],
        `Cyclotron radius \\(r = \\frac{m v}{q B} = \\frac{(${m26}\\times 10^{-26})(${v5}\\times 10^5)}{(1.6\\times 10^{-19})(${b})} = ${roundNice(v / 100)}\\text{ m} = ${v}\\text{ cm}\\).`,
        `\\(r=\\frac{mv}{qB}=${roundNice(v / 100)}\\text{ m}=${v}\\text{ cm}\\).`,
        'Use r = m v / (q B).', 'Convert meters to centimeters (×100).', 'استخدم \\(r=mv/(qB)\\).', 'حوّل الناتج من متر إلى سنتيمتر.',
        [['m26', 'v5', 'B'], [m26, v5, b], `${roundNice(m26 / (1.6 * b), 4)}*x`, [0, v5 + 2], [0, ((v5 + 2) * m26) / (1.6 * b)], [[1, roundNice(m26 / (1.6 * b), 2)]], [`B=${b}T`, 'r=?']]];
    }],
    ['rl-back-emf', 'medium', 'Inductor EMF', 'الحث الذاتي', '\\(\\text{V}\\)', ['self-induced back EMF', 'back EMF across L'], ['القوة العكسية الذاتية', 'جهد الحث الذاتي'], null, (k) => {
      const l = 40 + k * 10, i1 = 1 + (k % 3), i2 = 7 + k, dt = [20, 25, 40, 50, 20, 25, 40, 50][k], v = roundNice((l * (i2 - i1)) / dt);
      return [v, `sp.Rational(${l},1000)*(${i2}-${i1})/sp.Rational(${dt},1000)`, [roundNice((l * i2) / dt), roundNice(v * 2), roundNice(v / 2), v + 4],
        [`inductor \\(${l}\\text{ mH}\\) ramps \\(${i1}\\to ${i2}\\text{ A}\\)`, `coil \\(${l}\\text{ mH}\\) boosts current \\(${i1}\\) to \\(${i2}\\text{ A}\\)`],
        [`ملف \\(${l}\\text{ mH}\\) يرفع تياره \\(${i1}\\to ${i2}\\text{ A}\\)`, `يتغير تيار \\(${l}\\text{ mH}\\) من \\(${i1}\\) إلى \\(${i2}\\text{ A}\\)`],
        [`ramp completes in \\(${dt}\\text{ ms}\\)`, `transition spans \\(${dt}\\text{ ms}\\)`],
        [`خلال زمن \\(${dt}\\text{ ms}\\)`, `في فترة \\(${dt}\\text{ ms}\\)`],
        `Self-induced EMF: \\(|\\mathcal{E}_L| = L \\frac{|\\Delta I|}{\\Delta t} = (${l}\\text{ mH})\\frac{${i2 - i1}\\text{ A}}{${dt}\\text{ ms}} = ${v}\\text{ V}\\).`,
        `\\(|\\mathcal{E}_L|=(${l})\\frac{${i2 - i1}}{${dt}}=${v}\\text{ V}\\).`,
        'Use |E_L| = L |ΔI / Δt|.', 'mH / ms cancels 10^-3.', 'طبق \\(L|\\Delta I/\\Delta t|\\).', 'يلغي الملي هنري الملي ثانية.',
        [['L', 'dI', 'dt'], [l, i2 - i1, dt], `${i1}+${roundNice((i2 - i1) / dt, 4)}*x`, [0, dt], [0, i2 + 2], [[0, i1], [dt, i2]]]];
    }],
    ['spec-gap', 'hard', 'Isotope Gap', 'فصل النظائر', '\\(\\text{cm}\\)', ['impact separation', 'gap between isotope hits'], ['المسافة بين الأثرين', 'تباعد بقعتي الاصطدام'], null, (k) => {
      const m1 = 16 + k * 2, dm = [0.8, 1.6, 1.6, 3.2, 1.6, 2.4, 3.2, 1.6][k], m2 = roundNice(m1 + dm), v5 = 2 + (k % 3), b = [0.25, 0.4, 0.5, 0.8, 0.25, 0.4, 0.5, 0.8][k], v = roundNice((2 * dm * v5) / (1.6 * b));
      return [v, `2*((${R(m2, 10)}-${R(m1, 10)})*10**(-26)*(${v5}*10**5)/(sp.Rational(16,10)*10**(-19)*${R(b)}))*100`, [roundNice(v / 2), roundNice(v * 2), v + 4, Math.max(1, v - 2)],
        [`\\(+e\\) isotopes (\\(1.6\\times 10^{-19}\\text{ C}\\)) weigh \\(${m1}\\) and \\(${m2}\\times 10^{-26}\\text{ kg}\\)`, `beam mixes \\(+e\\) ions of \\(${m1}\\) and \\(${m2}\\times 10^{-26}\\text{ kg}\\)`],
        [`نظيران (\\(1.6\\times 10^{-19}\\text{ C}\\)) كتلتاهما \\(${m1}\\) و\\(${m2}\\times 10^{-26}\\text{ kg}\\)`, `أيونان بشحنة \\(+e\\) بكتلتين \\(${m1}\\) و\\(${m2}\\times 10^{-26}\\text{ kg}\\)`],
        [`both sweep 180° at \\(${v5}\\times 10^5\\text{ m/s}\\) in \\(${b}\\text{ T}\\)`, `each traces a half-circle at \\(${v5}\\times 10^5\\text{ m/s}\\) across \\(${b}\\text{ T}\\)`],
        [`يدخلان بـ \\(${v5}\\times 10^5\\text{ m/s}\\) في \\(${b}\\text{ T}\\) لنصف دورة`, `يرسمان نصف دائرة بـ \\(${v5}\\times 10^5\\text{ m/s}\\) داخل \\(${b}\\text{ T}\\)`],
        `Collector gap equals diameter difference \\(\\Delta d = 2(r_2 - r_1) = \\frac{2\\Delta m v}{q B} = ${v}\\text{ cm}\\).`,
        `\\(\\Delta d=\\frac{2\\Delta m v}{qB}=${v}\\text{ cm}\\).`,
        'Impact gap equals diameter difference 2(r2 − r1).', 'Include factor of 2 for diameter.', 'المسافة تساوي فرق القطرين 2Δr.', 'لا تنسَ الضرب في ٢.',
        [['m1', 'm2', 'v5'], [m1, m2, v5], `${roundNice((2 * dm) / (1.6 * b), 4)}*x`, [0, v5 + 2], [0, ((v5 + 2) * 2 * dm) / (1.6 * b)], [[1, roundNice((2 * dm) / (1.6 * b), 2)]]]];
    }],
    ['rail-power', 'hard', 'Rail Power', 'قدرة السكة', '\\(\\text{W}\\)', ['power dissipated in R', 'electrical heating rate'], ['القدرة المتبددة', 'القدرة المستهلكة'], null, (k) => {
      const l = 0.4 + (k % 4) * 0.2, b = 0.5 + (k % 2) * 0.5, sp = 4 + k, r = [2, 4, 5, 8, 4, 5, 8, 10][k], emf = roundNice(b * l * sp), v = roundNice((emf * emf) / r);
      return [v, `((${R(b, 10)}*${R(l, 10)}*(${sp}))**2)/(${r})`, [roundNice(emf / r), roundNice(v * 2), roundNice(v / 2), v + 6],
        [`\\(${l}\\text{ m}\\) rod glides on rails closed by \\(${r}\\,\\Omega\\)`, `moving bar of \\(${l}\\text{ m}\\) bridges tracks with \\(${r}\\,\\Omega\\)`],
        [`قضيب \\(${l}\\text{ m}\\) ينزلق على سكتين بمقاومة \\(${r}\\,\\Omega\\)`, `موصل \\(${l}\\text{ m}\\) يتحرك على سكة مغلقة بـ \\(${r}\\,\\Omega\\)`],
        [`steady pull holds \\(${sp}\\text{ m/s}\\) in \\(${b}\\text{ T}\\)`, `constant \\(${sp}\\text{ m/s}\\) crosses \\(${b}\\text{ T}\\)`],
        [`بسرعة \\(${sp}\\text{ m/s}\\) في مجال \\(${b}\\text{ T}\\)`, `عمودياً على \\(${b}\\text{ T}\\) بسرعة \\(${sp}\\text{ m/s}\\)`],
        `Induced EMF \\(\\mathcal{E} = B L v = ${emf}\\text{ V}\\); dissipated power \\(P = \\mathcal{E}^2 / R = ${v}\\text{ W}\\).`,
        `\\(\\mathcal{E}=${emf}\\text{ V}\\) والقدرة \\(P=\\mathcal{E}^2/R=${v}\\text{ W}\\).`,
        'Compute motional EMF E = B L v first.', 'Square EMF then divide by R.', 'احسب القوة الدافعة الحركية أولاً.', 'ربّع الجهد واقسم على المقاومة.',
        [['B', 'v', 'R'], [b, sp, r], `${roundNice((b * l * b * l) / r, 5)}*x*x`, [0, sp + 2], [0, ((b * l * (sp + 2)) ** 2) / r], [[1, roundNice((b * l * b * l) / r, 4)]]]];
    }],
    ['gen-peak', 'hard', 'AC Generator', 'ذروة المولد', '\\(\\text{V}\\)', ['peak generator EMF', 'maximum output voltage'], ['ذروة القوة الدافعة', 'الجهد الأعظم'], null, (k) => {
      const n = 80 + k * 20, aCm = 50 + (k % 4) * 25, b = 0.2 + (k % 3) * 0.1, w = 40 + (k % 4) * 20, v = roundNice(n * b * (aCm / 10000) * w);
      return [v, `${I(n)}*${R(b, 10)}*sp.Rational(${aCm},10000)*(${w})`, [roundNice(v / 2), roundNice(v * 2), roundNice(v * 1.5), v + 5],
        [`\\(${n}\\)-turn coil of \\(${aCm}\\text{ cm}^2\\) spins steadily`, `armature packs \\(${n}\\) loops of \\(${aCm}\\text{ cm}^2\\)`],
        [`ملف \\(${n}\\) لفة مساحته \\(${aCm}\\text{ cm}^2\\) يدور بانتظام`, `عضو دوار \\(${n}\\) لفة ومساحته \\(${aCm}\\text{ cm}^2\\)`],
        [`angular speed is \\(${w}\\text{ rad/s}\\) in \\(${b}\\text{ T}\\)`, `rotates at \\(${w}\\text{ rad/s}\\) across \\(${b}\\text{ T}\\)`],
        [`بسرعة زاوية \\(${w}\\text{ rad/s}\\) في \\(${b}\\text{ T}\\)`, `يدور بمعدل \\(${w}\\text{ rad/s}\\) داخل \\(${b}\\text{ T}\\)`],
        `Peak generator voltage equals \\(\\mathcal{E}_{\\max} = N B A \\omega = (${n})(${b})(${aCm}\\times 10^{-4})(${w}) = ${v}\\text{ V}\\).`,
        `\\(\\mathcal{E}_{\\max}=NBA\\omega=${v}\\text{ V}\\).`,
        'Convert cm^2 to m^2 (×10^-4).', 'Use E_max = N B A ω.', 'حوّل المساحة للمتر المربع.', 'طبق \\(NBA\\omega\\).',
        [['N', 'A', 'w'], [n, aCm, w], `${roundNice(n * b * (aCm / 10000), 5)}*x`, [0, w + 20], [0, (w + 20) * n * b * (aCm / 10000)], [[10, roundNice(10 * n * b * (aCm / 10000), 3)]]]];
    }],
    ['xfmr-eff', 'hard', 'Transformer Load', 'كفاءة المحول', '\\(\\text{A}\\)', ['primary coil current', 'input current drawn'], ['شدة تيار الابتدائي', 'التيار الابتدائي'],
      (k) => (k === 0 ? 'table' : (k === 1 ? 'graph' : (k === 2 ? 'pie' : 'none'))), (k) => {
      const vp = k < 4 ? 200 : 250, vs = [40, 80, 120, 160, 60, 120, 150, 240][k], np = 500, ns = (np * vs) / vp;
      const rl = [8, 16, 15, 20, 12, 24, 30, 40][k], etaPct = k < 4 ? 80 : 75, v = roundNice((vs * vs) / ((etaPct / 100) * vp * rl));
      return [v, `((${I(vp)}*(${ns})/(${np}))**2)/(sp.Rational(${etaPct},100)*(${vp})*(${rl}))`, [roundNice((vs * vs) / (vp * rl)), roundNice(vs / rl), roundNice(v * 2), v + 1.5],
        [`${etaPct}%-efficient transformer (\\(${np}\\):\\(${ns}\\)) takes \\(${vp}\\text{ V}\\)`, `transformer at ${etaPct}% efficiency uses \\(${np}, ${ns}\\) turns from \\(${vp}\\text{ V}\\)`],
        [`محول كفاءته ${etaPct}٪ (\\(${np}\\):\\(${ns}\\)) جهده \\(${vp}\\text{ V}\\)`, `كفاءة محول ${etaPct}٪ بلفات \\(${np}\\) و\\(${ns}\\) من \\(${vp}\\text{ V}\\)`],
        [`secondary feeds load \\(${rl}\\,\\Omega\\)`, `output resistor \\(${rl}\\,\\Omega\\) draws steady power`],
        [`يغذي حمل \\(${rl}\\,\\Omega\\)`, `مقاومة الحمل \\(${rl}\\,\\Omega\\)`],
        `Secondary \\(V_s=${vs}\\text{ V}\\), power \\(P_s=V_s^2/R_L=${roundNice((vs * vs) / rl)}\\text{ W}\\), primary \\(I_p=\\frac{P_s}{\\eta V_p}=${v}\\text{ A}\\).`,
        `\\(V_s=${vs}\\text{ V}\\) وقدرة الثانوي \\(${roundNice((vs * vs) / rl)}\\text{ W}\\)، فيكون \\(I_p=\\frac{P_s}{\\eta V_p}=${v}\\text{ A}\\).`,
        'Find Vs = Vp (Ns / Np) then Ps = Vs^2 / RL.', 'Divide Ps by (η Vp) to obtain primary current Ip.', 'أوجد جهد وقدرة الثانوي أولاً.', 'اقسم القدرة على الكفاءة والجهد الابتدائي.',
        [['Eff', 'Ns', 'Vp', 'RL'], [etaPct, ns, vp, rl], `x/(${(etaPct / 100) * vp})`, [0, (vs * vs) / rl + 100], [0, v + 2], [[(etaPct / 100) * vp, 1]],
          [[{ label: `Out ${etaPct}%`, value: etaPct }, { label: `Loss ${100 - etaPct}%`, value: 100 - etaPct }], [{ label: `نافع ${etaPct}٪`, value: etaPct }, { label: `فقد ${100 - etaPct}٪`, value: 100 - etaPct }]]]];
    }],
    ['two-wire-b', 'hard', 'Two-Wire Field', 'مجال السلكين', '\\(\\mu\\text{T}\\)', ['net midpoint field', 'resultant magnetic field'], ['محصلة المجال بالمنتصف', 'شدة المجال المحصل'], null, (k) => {
      const dCm = [10, 20, 40, 50, 16, 20, 40, 80][k], rM = dCm / 200, i1 = 6 + k * 2, i2 = 2 + (k % 3) * 2, same = k % 2 === 0;
      const iNet = same ? i1 - i2 : i1 + i2, v = roundNice((0.2 * iNet) / rM), dE = same ? 'the same direction' : 'opposite directions', dA = same ? 'الاتجاه نفسه' : 'اتجاهين متعاكسين';
      return [v, `2*10**(-7)*(${same ? `${i1}-${i2}` : `${i1}+${i2}`})/${R(rM)}*1000000`, [roundNice((0.2 * (same ? i1 + i2 : i1 - i2)) / rM), roundNice(v / 2), roundNice(v * 2), v + 10],
        [`wires \\(${dCm}\\text{ cm}\\) apart carry \\(${i1}\\text{ A}\\) and \\(${i2}\\text{ A}\\)`, `conductors spaced \\(${dCm}\\text{ cm}\\) hold \\(${i1}\\text{ A}\\) and \\(${i2}\\text{ A}\\)`],
        [`سلكان بينهما \\(${dCm}\\text{ cm}\\) بتياري \\(${i1}\\text{ A}\\) و\\(${i2}\\text{ A}\\)`, `بعد السلكين \\(${dCm}\\text{ cm}\\) بتيارين \\(${i1}\\text{ A}\\) و\\(${i2}\\text{ A}\\)`],
        [`currents flow in ${dE} (\\(\\mu_0=4\\pi\\times 10^{-7}\\))`, `both flows travel along ${dE}`],
        [`التياران في ${dA} (\\(\\mu_0=4\\pi\\times 10^{-7}\\))`, `يسريان في ${dA}`],
        `Midpoint \\(r=${rM}\\text{ m}\\); fields ${same ? 'subtract' : 'add'} so \\(B = \\frac{0.2(${iNet})}{${rM}} = ${v}\\,\\mu\\text{T}\\).`,
        `\\(r=${rM}\\text{ m}\\) والمحصلة \\(B=\\frac{0.2(${iNet})}{${rM}}=${v}\\,\\mu\\text{T}\\).`,
        'Use midpoint r = d/2 in meters.', 'Same-direction fields oppose in middle; opposite-direction fields add.', 'استخدم نصف المسافة بالمتر للمنتصف.', 'نفس الاتجاه يطرح والمتعاكس يجمع.',
        [['I1', 'I2', 'd'], [i1, i2, dCm], `${roundNice(0.2 / rM, 4)}*x`, [0, i1 + i2 + 4], [0, ((i1 + i2 + 4) * 0.2) / rM], [[2, roundNice(0.4 / rM, 2)]]]];
    }],
  ];
  runFams(out, ACT6, fams);

  const c6 = [
    ['When does a uniform magnetic field exert zero force on a moving charge?', 'متى تنعدم القوة المغناطيسية على شحنة متحركة داخل مجال منتظم؟', 'When velocity is parallel or antiparallel to B', 'عندما توازي السرعة خطوط المجال أو تعاكسها', [['When moving at 90° to B', 'عند التعامد مع المجال'], ['Whenever charge is negative', 'إذا كانت الشحنة سالبة'], ['When speed exceeds 100 m/s', 'عند سرعة عالية']], 'F = q v B sin θ vanishes when θ = 0° or 180°.', 'ينعدم جيب الزاوية عند التوازي فتنعدم القوة تماماً.', ['Check sin θ in qvB sin θ.', 'انظر لزاوية السرعة والمجال.', 'Parallel velocity gives sin θ = 0.']],
    ['Why does a steady magnetic field never change a free particle’s speed?', 'لماذا لا يغير المجال المغناطيسي الثابت سرعة جسيم مشحون حر؟', 'Force acts perpendicular to v, doing zero work', 'لأن القوة تتعامد مع السرعة فلا تبذل شغلاً', [['It acts only on neutral neutrons', 'يؤثر في النيوترونات فقط'], ['Magnetic force stops charge', 'يوقف الشحنة فوراً'], ['Charge loses mass in B', 'تنقص الكتلة']], 'F⃗ ⊥ v⃗ yields zero work and constant kinetic energy.', 'التعامد يجعل الشغل صفراً فتبقى الطاقة الحركية ثابتة.', ['Check angle between force and velocity.', 'ما الزاوية بين القوة والسرعة؟', 'Zero work keeps speed constant.']],
    ['A proton flies North into a downward B field. Initial deflection:', 'ينطلق بروتون شمالاً داخل مجال متجه للأسفل؛ ينحرف لحظياً نحو:', 'West', 'الغرب', [['East', 'الشرق'], ['Straight upward', 'عمودياً للأعلى'], ['South', 'الجنوب']], 'Right-hand rule North × Down points West for +q.', 'بقاعدة اليد اليمنى يشير الناتج نحو الغرب.', ['Apply v⃗ × B⃗ right-hand rule.', 'طبق قاعدة اليد اليمنى.', 'Use North × Down direction.']],
    ['Two parallel wires carry DC in the SAME direction. How do they interact?', 'سلكان متوازيان يحملان تيارين مستمرين في الاتجاه نفسه؛ ماذا يحدث بينهما؟', 'They attract each other', 'يتجاذبان بقوة مغناطيسية متبادلة', [['They repel strongly', 'يتنافران بقوة'], ['Zero mutual force', 'تنعدم القوة'], ['They twist 90°', 'يتعامدان فوراً']], 'Same-direction parallel currents produce attractive force.', 'التيارات المتماثلة في الاتجاه تتجاذب.', ['Compare same-direction vs opposite currents.', 'قارن التجاذب والتنافر بين الأسلاك.', 'Same direction attracts.']],
    ['To maximize magnetic flux through a flat loop, orient its plane:', 'للحصول على أقصى تدفق مغناطيسي عبر حلقة مسطحة، يوضع مستواها:', 'Perpendicular to B (normal parallel to B)', 'عمودياً على المجال (والناظم موازٍ للمجال)', [['Parallel to B', 'موازياً للمجال'], ['Tilted at 45°', 'مائلاً بزاوية ٤٥°'], ['Outside the poles', 'خارج الأقطاب']], 'Φ = B A cos θ peaks when area normal aligns with B.', 'التعامد مع السطح يعطي أكبر اختراق للخطوط.', ['Distinguish loop plane from normal vector.', 'ميز بين مستوى الحلقة والعمودي عليها.', 'θ = 0° maximizes cos θ.']],
    ['Which conservation law backs Lenz’s law in electromagnetic induction?', 'أي قانون حفظ يدعم قاعدة لنز في الحث الكهرومغناطيسي؟', 'Conservation of energy', 'قانون حفظ الطاقة', [['Conservation of mass', 'حفظ الكتلة'], ['Conservation of charge only', 'حفظ الشحنة فقط'], ['Hooke’s elastic law', 'قانون هوك']], 'Induced flux opposes change so free energy cannot appear.', 'مقاومة التغير تمنع تولد طاقة من العدم.', ['What if induced flux aided ΔΦ?', 'ماذا لو عزز الحث التغير؟', 'Opposition demands external work.']],
    ['Why does a magnet fall slowly inside a thick vertical copper pipe?', 'لماذا يسقط مغناطيس ببطء شديد داخل أنبوب نحاسي رأسي؟', 'Eddy currents in copper produce opposing braking', 'تنشأ تيارات دوامية في النحاس تولد مجالاً مقاوماً يبطئه', [['Copper is ferromagnetic like iron', 'النحاس مغناطيسي كالحديد'], ['Air pressure traps the magnet', 'ضغط الهواء يمنعه'], ['Static charges repel poles', 'شحنات ساكنة تدفعه']], 'Changing flux induces circular eddy currents opposing downward fall.', 'حركة المغناطيس تولد تيارات دوامية تكبح سقوطه.', ['Recall eddy current braking.', 'تذكر التيارات الدوامية في الموصلات.', 'Lenz opposes falling motion.']],
    ['Why cannot an ordinary iron-core transformer step up steady DC battery voltage?', 'لماذا لا يرفع المحول العادي جهد بطارية تيار مستمر ثابت؟', 'Steady DC gives constant flux (ΔΦ/Δt = 0)', 'التيار الثابت يعطي تدفقاً ثابتاً لا يتغير فينعدم الحث', [['Iron core melts under DC', 'ينصهر الحديد'], ['Electrons move too slowly', 'الإلكترونات بطيئة'], ['Secondary blocks negative ions', 'الثانوي يمنع الأيونات']], 'Faraday induction requires time-varying flux dΦ/dt ≠ 0.', 'الحث يتطلب تغيراً مستمراً في التدفق المغناطيسي.', ['Check Faraday law at constant Φ.', 'ما قيمة الحث عند ثبات التدفق؟', 'Transformers require AC.']],
    ['An ideal step-up transformer triples voltage. Secondary current:', 'محول مثالي يرفع الجهد ثلاثة أضعاف؛ التيار الثانوي مقارنة بالابتدائي:', 'Drops to one-third (Vp Ip = Vs Is)', 'ينخفض إلى الثلث لثبات القدرة', [['Triples as well', 'يتضاعف ٣ مرات'], ['Stays equal to primary', 'يبقى متساوياً'], ['Increases nine-fold', 'يتضاعف ٩ مرات']], 'Conservation Vp Ip = Vs Is scales current inversely with voltage.', 'ثبات القدرة يجعل التيار عكسياً مع الجهد.', ['Apply Vp Ip = Vs Is.', 'استخدم تساوي القدرتين.', '3× V gives 1/3× I.']],
    ['How do E⃗, B⃗, and propagation direction orient in an EM wave?', 'كيف تتجه E⃗ وB⃗ واتجاه الانتشار في موجة كهرومغناطيسية؟', 'All three mutually perpendicular (90°)', 'جميعها متعامدة مثنى مثنى بزاوية 90°', [['Parallel along propagation', 'متوازية مع الانتشار'], ['E parallel to B', 'المجالان متوازيان'], ['Only B oscillates', 'المغناطيسي فقط يتذبذب']], 'EM waves are transverse: E⃗ ⊥ B⃗ ⊥ c⃗.', 'الموجة المستعرضة تتعامد مجالاتها مع اتجاه الانتشار.', ['Check transverse wave geometry.', 'تذكر التعامد الثلاثي للموجة.', 'E⃗ × B⃗ aligns with c⃗.']],
    ['How does vacuum speed of blue light compare with long radio waves?', 'كيف تقارن سرعة الضوء الأزرق بموجات الراديو في الفراغ؟', 'Identical speed c = 3.0 × 10^8 m/s', 'متساويتان تماماً بسرعة الضوء في الفراغ', [['Blue light moves faster', 'الأزرق أسرع'], ['Radio moves faster', 'الراديو أسرع'], ['Depends on intensity', 'تعتمد على الشدة']], 'All EM waves share universal vacuum speed c.', 'جميع الموجات الكهرومغناطيسية بنفس السرعة بالفراغ.', ['Does vacuum c depend on frequency?', 'هل يتغير c بتغير التردد؟', 'Free space has single speed c.']],
    ['What role does a split-ring commutator perform inside a DC motor?', 'ما وظيفة المبادل المعدني داخل محرك التيار المستمر؟', 'Reverses coil current each half-turn for steady spin', 'يعكس التيار كل نصف دورة لاستمرار الدوران باتجاه واحد', [['Converts motor output to AC', 'يحول الخرج لمتردد'], ['Cancels stator magnetic field', 'يلغي مجال المغناطيس'], ['Lowers battery resistance', 'يخفض المقاومة']], 'Flipping current every 180° prevents torque reversal.', 'لولاه لتأرجح الملف بدل إكمال الدوران.', ['Check torque after passing vertical.', 'ماذا يحدث للعزم بعد نصف دورة؟', 'Current flip keeps one-way spin.']],
    ['Which change doubles magnetic field inside a long solenoid at fixed I?', 'ما الذي يضاعف شدة المجال داخل ملف لولبي طويل بثبات التيار؟', 'Doubling turn density n = N / L', 'مضاعفة عدد اللفات لكل وحدة طول', [['Doubling L with total N fixed', 'مضاعفة الطول بثبات N'], ['Doubling wire thickness', 'مضاعفة سمك السلك'], ['Halving I while doubling L', 'تنصيف I ومضاعفة L']], 'B = μ0 (N/L) I depends on turn density n = N/L.', 'المجال طردي مع كثافة اللفات \\(n=N/L\\).', ['Recall B = μ0 n I.', 'تذكر قانون الملف اللولبي.', 'Ratio N/L determines B.']],
    ['Why does a compass North pole point toward Earth’s geographic North?', 'لماذا يشير القطب الشمالي للبوصلة نحو القطب الشمالي الجغرافي؟', 'Geographic North sits near Earth’s magnetic SOUTH pole', 'لأن الشمال الجغرافي يجاور قطباً مغناطيسياً جنوبياً', [['Like magnetic poles attract', 'الأقطاب المتماثلة تتجاذب'], ['Positive charge sits there', 'توجد شحنة موجبة'], ['Solar wind aligns needles', 'الرياح الشمسية توجهها']], 'Opposite poles attract: compass N seeks magnetic S.', 'الأقطاب المختلفة تتجاذب دائماً.', ['Remember opposite poles attract.', 'الأقطاب المختلفة تتجاذب.', 'Compass N seeks magnetic S.']],
    ['Carbon-12 and 14 (+e) enter a spectrometer at equal speed. Wider arc:', 'أيونات كربون 12 و14 تدخل المطياف بالسرعة نفسها؛ الأوسع مساراً:', 'Carbon-14 via larger radius r = m v / (q B)', 'كربون 14 لأن نصف قطره أكبر طردياً مع الكتلة', [['Carbon-12 curves wider', 'كربون 12 أوسع'], ['Identical circular paths', 'مساراهما متطابقان'], ['Carbon-14 stops at slit', 'يتوقف عند المدخل']], 'Greater mass gives larger inertia and larger radius r ∝ m.', 'الكتلة الأكبر تنحرف بنصف قطر أكبر.', ['Inspect r = m v / (q B).', 'افحص اعتماد نصف القطر على الكتلة.', 'Heavier mass curves wider.']],
    ['How does non-relativistic cyclotron period T depend on ion speed v?', 'كيف يعتمد الزمن الدوري لدوران أيون في مجال مغناطيسي على سرعته v؟', 'Period T = 2πm/(qB) is independent of speed', 'الزمن الدوري ثابت لا يعتمد على السرعة', [['Doubles when speed doubles', 'يتضاعف مع السرعة'], ['Halves when speed doubles', 'يقل للنصف'], ['Scales as 1/v^2', 'عكسي مع مربع السرعة']], 'Larger circumference 2πr cancels faster v in T = 2πr/v.', 'زيادة المحيط تعوض زيادة السرعة فيثبت الزمن.', ['Substitute r = mv/(qB) into 2πr/v.', 'عوض نصف القطر في قانون الزمن الدوري.', 'v cancels cleanly.']],
    ['Which ions pass straight through a velocity selector (qE = qvB)?', 'أي جسيمات تمر باستقامة عبر منتقي السرعة (\\(qE=qvB\\))؟', 'All charged ions with v = E / B regardless of m or q', 'كل المشحونة بسرعة v = E/B مهما كانت كتلتها وشحنتها', [['Only protons of one mass', 'البروتونات وحدها'], ['Any positive ion at any v', 'الموجبة بأي سرعة'], ['Only neutral atoms', 'الذرات المتعادلة فقط']], 'Charge q cancels from qE = qvB, leaving strictly speed v = E/B.', 'تُختصر الشحنة فتنتقي السرعة وحدها.', ['Cancel q from qE = qvB.', 'اختصر الشحنة من المعادلة.', 'Speed v = E/B alone selects.']],
    ['Doubling an AC generator’s spin frequency f changes peak EMF and f to:', 'مضاعفة تردد دوران مولد متردد تغير الذروة والتردد إلى:', 'Both peak EMF and output frequency double', 'يتضاعف الجهد الأعظم والتردد معاً', [['EMF doubles; f stays fixed', 'يزيد الجهد فقط'], ['f doubles; EMF stays fixed', 'يزيد التردد فقط'], ['EMF quadruples; f doubles', 'الجهد ٤ مرات']], 'ω = 2πf doubles, doubling both f and peak EMF NBAω.', 'تتضاعف \\(\\omega\\) فيتضاعف الجهد والتردد.', ['Check E_max = N B A (2π f).', 'انظر لاعتماد الذروة على التردد.', 'Faster spin boosts both.']],
    ['Flipping ONLY DC current in a horizontal balance makes magnetic force:', 'عكس التيار وحده في ميزان التيار يجعل القوة المغناطيسية:', 'Reverse vertical direction', 'تعكس اتجاهها رأسياً عكس السابق', [['Drop to zero', 'تنعدم للصفر'], ['Keep the same direction', 'تثبت بالاتجاه نفسه'], ['Double in magnitude', 'تتضاعف مرتين']], 'Cross product F⃗ = I L⃗ × B⃗ flips sign when I⃗ reverses.', 'عكس التيار يقلب إشارة الضرب الاتجاهي.', ['Test right-hand rule before and after flip.', 'طبق اليد اليمنى قبل العكس وبعده.', 'One vector flip reverses F.']],
    ['At t = 0 when a switch closes on an RL loop, an ideal inductor acts like:', 'لحظة غلق مفتاح دائرة RL عند t=0، يسلك الملف المثالي مثل:', 'An open break (zero I via back EMF)', 'قاطع مفتوح يمنع التيار لحظياً بقوة عكسية', [['A zero-resistance short wire', 'سلك متصل مهمل المقاومة'], ['A fully charged capacitor', 'مكثف مشحون'], ['A pure resistor', 'مقاومة أومية']], 'Back EMF −L dI/dt opposes abrupt jump so I(0) = 0.', 'تمنع القوة العكسية قفز التيار لحظياً عند الغلق.', ['Contrast t=0 inductor vs capacitor.', 'قارن سلوك الملف والمكثف عند البدء.', 'I cannot jump instantly in L.']],
    ['After long steady DC operation, a zero-R ideal inductor acts like:', 'بعد استقرار التيار المستمر، يسلك ملف مثالي مهمل المقاومة مثل:', 'A zero-resistance wire (dI/dt = 0)', 'سلك توصيل بلا قوة عكسية لاستقرار التيار', [['An open break blocking DC', 'قاطع مفتوح'], ['A voltage doubler', 'مضاعف جهد'], ['A half-wave rectifier', 'مقوم تيار']], 'Steady current makes L dI/dt = 0 so back EMF vanishes.', 'ثبات التيار يلغي الحث الذاتي تماماً.', ['Evaluate L dI/dt at steady current.', 'احسب الحث عند ثبات التيار.', 'Constant I gives zero back EMF.']],
    ['Why does raising resistance R shorten an RL time constant τ = L / R?', 'لماذا يقل الثابت الزمني RL (τ = L/R) عند زيادة المقاومة R؟', 'Lower target V/R and faster I^2 R damping', 'لصغر تيار الاستقرار V/R وسرعة تبدد الطاقة', [['Higher R raises inductance L', 'ترفع الحث الذاتي'], ['High R blocks energy completely', 'تمنع الطاقة'], ['Current grows to infinity', 'يتجه للانهاية']], 'Smaller final target V/R is reached sooner.', 'يصل التيار لهدفه الأصغر في زمن أقصر.', ['Contrast τ = RC vs L / R.', 'قارن الثابت بينهما.', 'Smaller target takes less time.']],
    ['As magnetic field B(t) varies across a coil, induced EMF peaks when:', 'عند تغير المجال B(t) مع الزمن عبر ملف، تبلغ القوة الحثية ذروتها عندما:', 'Instantaneous slope |dB/dt| is steepest', 'يكون معدل التغير |dB/dt| أشد ما يمكن', [['B(t) hits a flat maximum', 'عند القمة المسطحة لـ B'], ['B(t) crosses zero flatly', 'عند الصفر بلا ميل'], ['Total area under B is max', 'أكبر مساحة تحته']], 'Faraday |E| = N A |dB/dt| tracks rate of change, not B.', 'تتبع القوة معدل التغير لا مقدار المجال نفسه.', ['Relate |E| = N A |ΔB/Δt|.', 'اربط الحث بمعدل تغير المجال.', 'Flat peak has dB/dt = 0.']],
    ['A motionless square coil rests in steady 12 T. Induced current:', 'ملف مربع ساكن في مجال ثابت شدته 12 T؛ التيار الحثي المتولد:', 'Zero amperes (ΔΦ/Δt = 0)', 'صفر أمبير لانعدام تغير التدفق', [['Large current from 12 T', 'تيار كبير'], ['Proportional to 12^2', 'طردي مع مربع 12'], ['60 Hz AC current', 'متردد 60 هرتز']], 'Constant flux induces zero EMF regardless of B magnitude.', 'ثبات التدفق يمنع الحث مهما كبر المجال.', ['Check whether ΔΦ ≠ 0.', 'هل تغير التدفق المغناطيسي؟', 'Static 12 T gives ΔΦ = 0.']],
    ['Why does a DC motor draw largest current right at startup?', 'لماذا يسحب المحرك المستمر أكبر تيار لحظة بدء التشغيل؟', 'Zero speed gives zero opposing back EMF', 'انعدام السرعة يعني انعدام القوة الدافعة العكسية', [['Zero friction at rest', 'ينعدم الاحتكاك'], ['Magnet weakens at speed', 'يضعف المغناطيس'], ['Commutator shorts at rest', 'يقصر المبادل']], 'I = (V − E_back)/R peaks when back EMF E_back = 0.', 'نمو القوة العكسية مع الدوران يخفض التيار لاحقاً.', ['Check I = (V − E_back) / R.', 'راجع معادلة تيار المحرك.', 'Zero speed gives zero E_back.']],
    ['Doubling inductor current 2 A → 4 A changes stored energy by:', 'مضاعفة تيار ملف حث من 2 A إلى 4 A تضاعف الطاقة المخزنة:', 'Quadruples (×4) via U = 0.5 L I^2', 'أربع مرات (×4) وفق 0.5 L I^2', [['Doubles (×2)', 'مرتين فقط'], ['Stays constant', 'تثبت تماماً'], ['Increases eight-fold (×8)', 'ثماني مرات']], 'U = 0.5 L I^2 scales quadratically with current.', 'الطاقة تتناسب طردياً مع مربع التيار.', ['Use U = 0.5 L I^2.', 'استخدم طاقة الملف.', '2^2 equals 4.']],
    ['Vertical rod moves East in B pointing INTO page. Positive tip:', 'قضيب رأسي ينزلق شرقاً بمجال لداخل الصفحة؛ الطرف الموجب هو:', 'Top tip', 'الطرف العلوي', [['Bottom tip', 'الطرف السفلي'], ['Both tips', 'كلاهما موجب'], ['Neither tip', 'لا يستقطب']], 'q(v⃗ East × B⃗ Into) pushes + charges upward.', 'قاعدة اليد اليمنى تدفع الشحنة الموجبة للأعلى.', ['Apply v⃗ × B⃗ (East × Into).', 'طبق اليد اليمنى.', 'Upward magnetic force charges top +.']],
    ['Parallel wires carry 2 A and 10 A oppositely. Mutual force magnitudes:', 'سلكان متوازيان بتياري 2 A و10 A متعاكسين؛ القوة المتبادلة:', 'Equal and opposite repulsion (F1 = F2)', 'متساويتان مقداراً ومتعاكستان تنافراً', [['10 A feels 5× force', '10 A أقوى ٥ مرات'], ['2 A feels 5× force', '2 A أقوى ٥ مرات'], ['Only 10 A feels force', '10 A فقط يتأثر']], 'Newton’s 3rd law and I1 I2 symmetry enforce F1 = F2.', 'الفعل ورد الفعل متساويان مقداراً تماماً.', ['Apply Newton’s 3rd law.', 'تذكر الفعل ورد الفعل.', 'I1 I2 symmetry gives F1 = F2.']],
    ['A copper loop moves wholly inside a huge uniform B field. Induced I:', 'إطار نحاسي يتحرك كلياً داخل مجال منتظم لا نهائي؛ التيار الحثي:', 'Zero because enclosed flux stays fixed', 'صفر لثبات التدفق المحصور تماماً', [['Constant DC', 'تيار مستمر'], ['Alternating AC', 'تيار متردد'], ['Double on leading edge', 'مضاعف بالأمام']], 'Opposing edge EMFs cancel around the closed loop (ΔΦ = 0).', 'تتعادل القوتان الدافعتان في الضلعين المتقابلين.', ['Does Φ change inside uniform B?', 'هل يتغير التدفق الكلي بالداخل؟', 'ΔΦ = 0 gives zero I.']],
    ['Pulling a loop out of a B edge at constant v turns mechanical work into:', 'سحب حلقة خارج مجال بسرعة ثابتة يحول الشغل الميكانيكي إلى:', 'Joule heating I^2 R inside the loop', 'حرارة جول I^2 R في أسلاك الحلقة', [['Gravitational potential energy', 'طاقة وضع'], ['Vanishes inside magnet', 'يتلاشى بالمغناطيس'], ['Static charge only', 'شحنة ساكنة فقط']], 'Lenz braking balances pull so F v = I^2 R.', 'تتحول القدرة المسحوبة لحرارة في المقاومة.', ['Apply energy conservation.', 'طبق حفظ الطاقة أثناء السحب.', 'Work turns into I^2 R heat.']],
    ['Ideal transformer has 120 V primary and open secondary. Connecting a lamp:', 'محول مثالي ابتدائيه 120 V وثانويه مفتوح؛ عند توصيل مصباح بالثانوي:', 'Raises primary current sharply to supply lamp', 'يرفع تيار الابتدائي ليزود المصباح بالقدرة', [['Doubles secondary voltage', 'يضاعف جهد الثانوي'], ['Drops primary current to 0', 'يخفض الابتدائي للصفر'], ['Raises AC frequency', 'يرفع التردد']], 'Loaded Ps forces primary current Ip = Ps / Vp upward.', 'الحمل يسحب قدرة تُسحب فوراً من الابتدائي.', ['Compare open Ps=0 vs loaded.', 'قارن القدرة قبل التوصيل وبعده.', 'Pp = Ps raises Ip.']],
    ['Ideal transformer feeds fixed R_L. Doubling Ns (fixed Vp, RL) scales Ip:', 'محول مثالي يغذي حملاً ثابتاً؛ مضاعفة Ns بثبات Vp وRL تغير Ip:', 'Quadruples (×4) since Ps = Vs^2 / RL', 'أربع مرات (×4) لأن القدرة طردية مع مربع الجهد', [['Doubles (×2)', 'مرتين فقط'], ['Halves (×0.5)', 'يقل للنصف'], ['Stays unchanged', 'يبقى ثابتاً']], '2× Vs on fixed RL raises power 4×, so Ip quadruples.', 'مضاعفة الجهد ترفع القدرة ٤ مرات فيتضاعف Ip.', ['Express Ip via Vs^2 / (Vp RL).', 'اربط Ip بمربع جهد الثانوي.', '2^2 equals 4× power.']],
    ['An electron enters uniform B at 35° oblique angle. Trajectory shape:', 'يدخل إلكترون مجالاً منتظماً بزاوية 35° مائلة؛ شكل مساره:', 'Circular helix spiraling along B⃗', 'مسار لولبي يدور ويتقدم مع خطوط المجال', [['Flat closed circle', 'دائرة مسطحة'], ['Straight line', 'خط مستقيم'], ['Flat parabola', 'قطع مكافئ']], 'v_perp circles while v_parallel drifts along B⃗.', 'المركبة العمودية تدور والموازية تتقدم للأمام.', ['Split v into parallel and perp parts.', 'حلل السرعة لمركبتين موازية وعمودية.', 'Circle plus drift forms a helix.']],
    ['Coaxial cable carries I in core and return I in sheath. Exterior B is:', 'كابل محوري يحمل تياراً I ذهاباً بالقلب وإياباً بالغلاف؛ المجال بالخارج:', 'Zero everywhere outside (I_enc = 0)', 'صفر في كل مكان خارجه لانعدام التيار المحصور', [['Proportional to 2I', 'طردي مع 2I'], ['Same as single wire', 'كالسلك المفرد'], ['Oscillating vertically', 'متذبذب رأسياً']], 'Ampère loop enclosing I − I = 0 gives B = 0 outside.', 'محصلة التيارين المتعاكسين داخل الحلقة الخارجية صفر.', ['Apply Ampère’s law outside sheath.', 'طبق قانون أمبير خارج الكابل.', 'I − I equals zero.']],
    ['Why use thin insulated steel laminations in transformer cores?', 'لماذا تُصنع قلوب المحولات من شرائح فولاذية رقيقة معزولة؟', 'Suppresses eddy currents and I^2 R core heat', 'لتقليص التيارات الدوامية وتقليل الفقد الحراري', [['Removes all magnetic flux', 'تلغي التدفق كلياً'], ['Solid iron cannot magnetize', 'المصمت لا يتمغنط'], ['Raises turns ratio', 'تزيد عدد اللفات']], 'Insulation confines eddy loops to tiny high-R paths.', 'العزل يكسر المسارات الدوامية الواسعة فيخفض الحرارة.', ['Compare eddy loop size in solid vs layered.', 'قارن حجم التيارات الدوامية بين الحالتين.', 'Smaller loops cut heat loss.']],
    ['How does induced E from changing B differ from static E?', 'كيف يختلف المجال الكهربائي المستحث عن المجال الساكن؟', 'Induced E forms closed loops with nonzero work', 'المستحث يشكل حلقات مغلقة بشغل مغلق غير صفري', [['Zero closed-loop work', 'شغله المغلق صفر'], ['Exists only in copper', 'يوجد بالنحاس فقط'], ['Static E forms loops', 'الساكن حلقات']], 'Faraday ∮ E·dl = −dΦ/dt ≠ 0 makes induced E non-conservative.', 'دورانه في مسار مغلق لا يساوي الصفر.', ['Compare ∮ E·dl = 0 vs −dΦ/dt.', 'قارن التكامل المغلق للمجالين.', 'Non-conservative means nonzero loop EMF.']],
    ['A current loop rests with plane PERPENDICULAR to uniform B. Torque:', 'ملف يحمل تياراً مستواه عمودي على مجال منتظم B؛ العزم المؤثر:', 'Zero torque (normal ∥ B, sin 0° = 0)', 'صفر لأن العمودي موازٍ للمجال والزاوية صفر', [['Maximum torque N I A B', 'أقصى عزم ممكن'], ['Half maximum torque', 'نصف العزم'], ['Steady spin torque', 'عزم دوران دائم']], 'Forces pull radially in the loop plane with zero lever arm.', 'تنعدم أذرع العزم عندما يتعامد المستوى مع المجال.', ['Check normal angle φ vs B⃗.', 'حدد زاوية العمودي مع المجال.', 'Plane ⊥ B gives φ = 0°.']],
    ['Flipping BOTH battery polarity and magnet poles in DC motor makes spin:', 'عكس قطبية البطارية وأقطاب المغناطيس معاً في محرك مستمر يجعل الدوران:', 'Continue in the exact same direction', 'يستمر في الاتجاه نفسه تماماً', [['Reverse immediately', 'ينعكس فوراً'], ['Stop at zero torque', 'يتوقف عن الدوران'], ['Double speed', 'يتضاعف فوراً']], 'In I⃗ × B⃗, (−1)×(−1) = +1 preserves torque direction.', 'عكس المتجهين معاً يلغي أثر العكس تماماً.', ['Apply (−I⃗) × (−B⃗) = +I⃗ × B⃗.', 'تأمل عكس المتجهين معاً بالضرب الاتجاهي.', 'Double flip keeps original spin.']],
    ['A magnet plunges identically into copper and 10× higher-R nichrome rings:', 'يدخل مغناطيس بالسرعة نفسها في حلقة نحاس ثم نيكروم مقاومتها 10 أمثال:', 'Same induced EMF; 10× smaller I in nichrome', 'القوة الدافعة متساوية وتيار النيكروم أقل 10 مرات', [['Both drop 10×', 'تقلان معاً ١٠ مرات'], ['Nichrome has 10× EMF', 'قوة النيكروم أكبر'], ['Zero EMF in nichrome', 'تنعدم بالنيكروم']], 'E = −dΦ/dt ignores R; then I = E/R scales inversely.', 'الحث يتبع تغير التدفق والتيار ينقسم على المقاومة.', ['Separate E = −dΦ/dt from I = E/R.', 'افصل حساب القوة الدافعة عن التيار.', 'Same ΔΦ/Δt gives same EMF.']],
    ['In velocity selector + spectrometer at fixed B, doubling selector E makes r:', 'في منتقي سرعة يليه مطياف بثبات B، مضاعفة E تجعل نصف القطر r:', 'Double radius (2 r) as v = E / B doubles', 'ضعف نصف القطر (2r) لتضاعف السرعة', [['Half radius (r / 2)', 'نصف نصف القطر'], ['Four-fold (4 r)', 'أربعة أضعاف'], ['Unchanged r', 'يبقى ثابتاً']], 'Doubling E doubles v = E/B and r = m v / (q B).', 'تتضاعف السرعة المنتقاة فيتضاعف نصف القطر.', ['Combine v = E/B with r = m v / (q B).', 'ادمج معادلتي المنتقي والمطياف.', 'r scales with v and E.']],
  ];
  packConcepts(out, c6, ['Magnetic Forces', 'القوى المغناطيسية', 'EM Induction', 'الحث الكهرومغناطيسي'], 'A6');
  return finalizeAct2Chapter('act2phys-electromagnetism', out);
}

module.exports = { buildAct2Ch5, buildAct2Ch6 };
