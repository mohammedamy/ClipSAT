'use strict';

const {
  H, roundNice, makeExactCert, makeUniqueAlts,
  finalizeAct2Chapter, getActOpener, ACT_ASKS, ACT_ASKS_AR, tbl, pushConcepts,
} = require('./est2_act2_phys_act_helpers');

const T = (cE, cA, hE, hA, rE, rA) => tbl(cE, cA, hE, hA, [rE], [rA || rE]);
const { figBars: B, figPlot: G, figTriangle: Tr, figCircle: Cr, figNumberline: Nl, figPie: P } = H;

const ACTORS_CH1 = [
  ['an air-track glider', 'منزلقة هوائية', 'on a frictionless rail', 'على سكة ملساء'],
  ['a ticker-tape cart', 'عربة شريط موقّت', 'on a tilted track', 'على مسار مائل'],
  ['a steel launch marble', 'كرة فولاذية', 'from an elevated chute', 'من مجرى مرتفع'],
  ['an ultrasonic probe', 'مجس فوق صوتي', 'across a lab floor', 'عبر أرضية المختبر'],
  ['a surveyor rover', 'مركبة مسح', 'over a flat courtyard', 'فوق ساحة مستوية'],
  ['an electric ferry', 'قارب كهربائي', 'across a steady flume', 'عبر قناة منتظمة'],
  ['a pneumatic dart', 'قذيفة هوائية', 'inside a ballistics hall', 'داخل بهو المقذوفات'],
  ['an optical trolley', 'عربة ضوئية', 'between laser gates', 'بين بوابتين ليزريتين'],
  ['a maglev shuttle', 'مكوك مغناطيسي', 'on a linear bench', 'على منضدة خطية'],
  ['a servo sled', 'زلاجة سيرفو', 'over an air bearing', 'فوق مسار هوائي'],
  ['a telemetry drone', 'طائرة قياس', 'above an open runway', 'فوق مدرج مفتوح'],
  ['a strobe puck', 'قرص ومضي', 'on a glass bench', 'على لوح أملس'],
  ['a ballistic pellet', 'خرطوشة اختبار', 'from a raised deck', 'من منصة مرتفعة'],
  ['a robotic carrier', 'ناقلة روبوتية', 'along a steel beam', 'على عارضة فولاذية'],
  ['a spring launcher', 'قاذف نابضي', 'across a smooth tile', 'على بلاط أملس'],
  ['a radar test pod', 'وحدة رادار', 'along a straight lane', 'في ممر مستقيم'],
];

const ACTORS_CH2 = [
  ['a flywheel rig', 'دولاب موازنة', 'on smooth bearings', 'على محامل ملساء'],
  ['a pulley air cart', 'عربة وبكرة', 'on a level bench', 'على طاولة أفقية'],
  ['a torque wrench rig', 'منصة مفتاح عزم', 'at a force gauge', 'بمستشعر قوة'],
  ['a lab turntable', 'قرص دوار', 'on a vertical spindle', 'حول محور رأسي'],
  ['a friction ramp cart', 'عربة منحدر', 'on a rough slope', 'على سطح خشن'],
  ['a vertical loop sled', 'زلاجة حلقية', 'with a normal sensor', 'بحساس عمودي'],
  ['an orbital probe', 'مسبار مداري', 'around a model planet', 'حول جرم محاكي'],
  ['a dual-pier beam', 'عارضة بدعامتين', 'over digital scales', 'فوق ميزانين'],
  ['a gyro wheel', 'عجلة جيروسكوب', 'on a balanced axle', 'على محور متزن'],
  ['a clutch rotor', 'دوار قابض', 'on a frictionless shaft', 'على عمود أملس'],
  ['a rolling cylinder', 'أسطوانة تدحرج', 'down an incline', 'على منحدر'],
  ['a swing arm', 'ذراع دوران', 'inside a test cage', 'داخل قفص اختبار'],
  ['a balance plank', 'لوح اتزان', 'across two piers', 'على دعامتين'],
  ['a brass pulley', 'بكرة نحاسية', 'carrying a cord', 'تحمل خيطاً'],
  ['a stunt coaster car', 'عربة مسار', 'along a vertical arc', 'في قوس رأسي'],
  ['a planetoid satellite', 'قمر صناعي', 'in circular orbit', 'في مدار دائري'],
];

const FR_E = ['logs show', 'sensors find', 'measurements reveal', 'trial data verify'];
const FR_A = ['تُظهر السجلات أن', 'ترصد المجسات أن', 'تثبت القياسات أن', 'تبيّن التجربة أن'];
const GR_E = ['tracing the curve where', 'reading the plotted graph where'];
const K_TBG = ['table', 'graph', 'bars', 'none', 'none', 'none', 'none', 'none'];

function runFamilies(out, actors, families) {
  families.forEach((fam, fi) => {
    for (let k = 0; k < 8; k++) {
      const [aE, aA, cE, cA] = actors[(fi * 7 + k * 3) % 16];
      const fk = fam.kinds[k];
      const opK = fk === 'table' ? 0 : fk === 'graph' ? 1 : fk === 'none' ? [3, 4, 5, 6, 7][(fi * 3 + k) % 5] : 2;
      const op = getActOpener(opK, fk, aE, aA, cE, cA);
      const d = fam.gen(k, fk);
      const fm = (fi + k) % 4, askK = (fi * 3 + k * 5) % 8, aSel = (Math.floor(k / 4) + (k % 2)) % 2;
      const midE = (fk === 'graph' ? GR_E[k % 2] : FR_E[fm]) + ' ' + d.e[k % 4];
      const midA = `${FR_A[fm]} ${d.a[k % 4]}`;
      out.push({
        sub: fam.sub,
        spec: {
          difficulty: fam.diff,
          qEn: `${op.en} ${midE}. ${ACT_ASKS[askK](fam.askE[aSel], fam.uE)}`,
          qAr: `${op.ar} ${midA}. ${ACT_ASKS_AR[askK](fam.askA[aSel], fam.uA)}`,
          val: d.val, alts: makeUniqueAlts(d.val, d.cands),
          solEn: d.solE, solAr: d.solA,
          hintsEn: [d.h0, d.h2, 'Verify SI units and signs.'],
          hintsAr: [d.h1, 'تحقق من الوحدات الدولية والإشارات.', 'راجع الحساب بالآلة المعتمدة.'],
          sympy_cert: makeExactCert(d.py, d.val), ...(d.fig || {}),
        },
      });
    }
  });
}

const C = (rows) => rows.map(([d, qE, qA, aE, aA, d1E, d1A, d2E, d2A, d3E, d3A, sE, sA, h0, h1, h2]) =>
  [d, qE, qA, aE, aA, [[d1E, d1A], [d2E, d2A], [d3E, d3A]], sE, sA, [h0, h1, h2 || 'Check definitions and units.']]);

function buildAct2Ch1() {
  const out = [];
  const fams = [
    {
      diff: 'easy', sub: 'kin-ticker', kinds: ['table', 'bars', 'numberline', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{m/s}^2\\)', uA: '\\(\\text{m/s}^2\\)', askE: ['the constant acceleration', 'the strobe acceleration'], askA: ['التسارع الثابت', 'التسارع من الشريط'],
      gen(k, fk) {
        const d1 = 4 + k * 2, T_ = k % 2 === 0 ? 0.2 : 0.5, a = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 1.2, 0.8][k], d2 = roundNice(d1 + a * T_ * T_ * 100);
        const fig = fk === 'table' ? T(`Ticker #${k}`, `شريط ${k}`, ['d1(cm)', 'd2(cm)', 'T(s)'], ['فترة١', 'فترة٢', 'زمن'], [String(d1), String(d2), String(T_)])
          : fk === 'bars' ? B(`Dots #${k}`, `نقاط ${k}`, ['d1', 'd2'], ['أولى', 'ثانية'], [d1, d2])
          : fk === 'numberline' ? Nl(`Ticks #${k}`, `مواضع ${k}`, 0, d1 + d2 + 4, 5, [{ x: 0, label: '0' }, { x: d1, label: `${d1}` }, { x: d1 + d2, label: `${d1 + d2}` }], [{ x: 0, label: '٠' }, { x: d1, label: `${d1}` }, { x: d1 + d2, label: `${d1 + d2}` }]) : {};
        return {
          val: a, cands: [roundNice((d2 - d1) / T_), a * 2, a * 10, a + 0.5], fig,
          e: [`\\(${T_}\\text{ s}\\) ticks span \\(${d1}\\text{ cm}\\) then \\(${d2}\\text{ cm}\\)`, `strobe intervals of \\(${T_}\\text{ s}\\) cover \\(${d1}\\text{ cm}\\) and \\(${d2}\\text{ cm}\\)`, `dots printed every \\(${T_}\\text{ s}\\) step \\(${d1}\\text{ cm}\\) to \\(${d2}\\text{ cm}\\)`, `adjacent \\(${T_}\\text{ s}\\) gaps measure \\(${d1}\\text{ cm}\\) then \\(${d2}\\text{ cm}\\)`],
          a: [`فترتا \\(${T_}\\text{ s}\\) بطولي \\(${d1}\\text{ cm}\\) ثم \\(${d2}\\text{ cm}\\)`, `نقاط كل \\(${T_}\\text{ s}\\) تقطع \\(${d1}\\text{ cm}\\) و\\(${d2}\\text{ cm}\\)`, `إزاحتا \\(${T_}\\text{ s}\\) تبلغان \\(${d1}\\text{ cm}\\) ثم \\(${d2}\\text{ cm}\\)`, `فجوتان زمن كل منهما \\(${T_}\\text{ s}\\) بمسافتي \\(${d1}\\text{ cm}\\) و\\(${d2}\\text{ cm}\\)`],
          solE: `\\(a=\\frac{${roundNice(d2 / 100)}-${roundNice(d1 / 100)}}{${T_}^2}=${a}\\text{ m/s}^2\\).`, solA: `بالتحويل للمتر \\(a=${a}\\text{ m/s}^2\\).`,
          h0: 'Convert cm to m first.', h1: 'حوّل السنتيمتر إلى متر.', h2: 'Divide Δ(Δx) by T^2.',
          py: `(sp.Rational(${Math.round(d2 * 10)},1000) - sp.Rational(${Math.round(d1 * 10)},1000)) / sp.Rational(${Math.round(T_ * 10)},10)**2`,
        };
      },
    },
    {
      diff: 'easy', sub: 'kin-photogate', kinds: K_TBG,
      uE: '\\(\\text{m/s}^2\\)', uA: '\\(\\text{m/s}^2\\)', askE: ['the average acceleration', 'the uniform acceleration'], askA: ['التسارع المتوسط', 'التسارع المنتظم'],
      gen(k, fk) {
        const v1 = roundNice(0.6 + k * 0.3), a = roundNice(0.4 + (k % 4) * 0.4 + (k >= 4 ? 0.2 : 0)), dt = [1.5, 2.0, 2.5, 1.5, 2.0, 2.5, 2.0, 1.5][k], v2 = roundNice(v1 + a * dt);
        const fig = fk === 'table' ? T(`Gates #${k}`, `البوابتان ${k}`, ['v1', 'v2', 'dt'], ['سرعة١', 'سرعة٢', 'زمن'], [String(v1), String(v2), String(dt)])
          : fk === 'graph' ? G(`Speed #${k}`, `السرعة ${k}`, [0, dt + 0.5], [0, v2 + 1], [`${v1}+${a}*x`], [[0, v1], [dt, v2]])
          : fk === 'bars' ? B(`Gates #${k}`, `سرعتان ${k}`, ['v1', 'v2', 'dt'], ['أولى', 'ثانية', 'زمن'], [v1, v2, dt]) : {};
        return {
          val: a, cands: [roundNice((v2 - v1) * dt), roundNice((v2 + v1) / dt), a + 0.5, a + 1], fig,
          e: [`Gate A reads \\(${v1}\\text{ m/s}\\) and B reads \\(${v2}\\text{ m/s}\\) after \\(${dt}\\text{ s}\\)`, `speed climbs from \\(${v1}\\text{ m/s}\\) to \\(${v2}\\text{ m/s}\\) in \\(${dt}\\text{ s}\\)`, `velocity rises steadily from \\(${v1}\\text{ m/s}\\) to \\(${v2}\\text{ m/s}\\) over \\(${dt}\\text{ s}\\)`, `during \\(${dt}\\text{ s}\\), speed increases from \\(${v1}\\text{ m/s}\\) to \\(${v2}\\text{ m/s}\\)`],
          a: [`البوابة الأولى \\(${v1}\\text{ m/s}\\) والثانية \\(${v2}\\text{ m/s}\\) بعد \\(${dt}\\text{ s}\\)`, `ترتفع السرعة من \\(${v1}\\text{ m/s}\\) إلى \\(${v2}\\text{ m/s}\\) في \\(${dt}\\text{ s}\\)`, `تزيد السرعة بانتظام من \\(${v1}\\text{ m/s}\\) إلى \\(${v2}\\text{ m/s}\\) خلال \\(${dt}\\text{ s}\\)`, `خلال \\(${dt}\\text{ s}\\) تتغير السرعة من \\(${v1}\\text{ m/s}\\) إلى \\(${v2}\\text{ m/s}\\)`],
          solE: `\\(a=\\frac{${v2}-${v1}}{${dt}}=${a}\\text{ m/s}^2\\).`, solA: `التسارع \\(${a}\\text{ m/s}^2\\).`,
          h0: 'Subtract v1 from v2.', h1: 'اطرح السرعة الأولى من الثانية.', h2: 'Divide Δv by Δt.',
          py: `(sp.Rational(${Math.round(v2 * 100)},100) - sp.Rational(${Math.round(v1 * 100)},100)) / sp.Rational(${Math.round(dt * 10)},10)`,
        };
      },
    },
    {
      diff: 'easy', sub: 'kin-at-area', kinds: ['table', 'bars', 'pie', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{m/s}\\)', uA: '\\(\\text{m/s}\\)', askE: ['the final velocity', 'the terminal speed'], askA: ['السرعة النهائية', 'السرعة الختامية'],
      gen(k, fk) {
        const v0 = 2 + k, a1 = 2 + (k % 3), t1 = 3 + (k % 2), a2 = -(1 + (k % 2) * 0.5), t2 = 2, vf = roundNice(v0 + a1 * t1 + a2 * t2);
        const fig = fk === 'table' ? T(`Stages #${k}`, `المراحل ${k}`, ['v0', 'a1,t1', 'a2,t2'], ['أولية', 'مرحلة١', 'مرحلة٢'], [String(v0), `${a1},${t1}`, `${a2},${t2}`])
          : fk === 'bars' ? B(`Stages #${k}`, `البيانات ${k}`, ['v0', 'a1', 't1', 't2'], ['أولية', 'تسارع١', 'زمن١', 'زمن٢'], [v0, a1, t1, t2])
          : fk === 'pie' ? P(`Time #${k}`, `توزيع الزمن ${k}`, [{ label: `Boost ${t1}s`, value: t1 }, { label: `Brake ${t2}s`, value: t2 }], [{ label: `تسارع ${t1} ث`, value: t1 }, { label: `تباطؤ ${t2} ث`, value: t2 }]) : {};
        return {
          val: vf, cands: [roundNice(a1 * t1 + a2 * t2), roundNice(v0 + a1 * t1 - a2 * t2), vf + 4, vf - 2], fig,
          e: [`from \\(${v0}\\text{ m/s}\\), \\(a_1=${a1}\\text{ m/s}^2\\) for \\(${t1}\\text{ s}\\) then \\(${a2}\\text{ m/s}^2\\) for \\(${t2}\\text{ s}\\)`, `initial \\(${v0}\\text{ m/s}\\) accelerates at \\(${a1}\\text{ m/s}^2\\) over \\(${t1}\\text{ s}\\) and brakes at \\(${a2}\\text{ m/s}^2\\) for \\(${t2}\\text{ s}\\)`, `starting \\(${v0}\\text{ m/s}\\), two stages apply \\(${a1}\\text{ m/s}^2\\) (\\(${t1}\\text{ s}\\)) and \\(${a2}\\text{ m/s}^2\\) (\\(${t2}\\text{ s}\\))`, `\\(v_0=${v0}\\text{ m/s}\\) changes by \\(${a1}\\text{ m/s}^2\\) during \\(${t1}\\text{ s}\\) followed by \\(${a2}\\text{ m/s}^2\\) for \\(${t2}\\text{ s}\\)`],
          a: [`من \\(${v0}\\text{ m/s}\\) بتسارع \\(${a1}\\text{ m/s}^2\\) لـ \\(${t1}\\text{ s}\\) ثم \\(${a2}\\text{ m/s}^2\\) لـ \\(${t2}\\text{ s}\\)`, `السرعة الأولية \\(${v0}\\text{ m/s}\\) تتسارع بـ \\(${a1}\\text{ m/s}^2\\) في \\(${t1}\\text{ s}\\) وتتباطأ بـ \\(${a2}\\text{ m/s}^2\\) في \\(${t2}\\text{ s}\\)`, `بدءاً من \\(${v0}\\text{ m/s}\\) يؤثر \\(${a1}\\text{ m/s}^2\\) (\\(${t1}\\text{ s}\\)) ثم \\(${a2}\\text{ m/s}^2\\) (\\(${t2}\\text{ s}\\))`, `تتغير \\(${v0}\\text{ m/s}\\) بمعدل \\(${a1}\\text{ m/s}^2\\) لـ \\(${t1}\\text{ s}\\) ثم \\(${a2}\\text{ m/s}^2\\) لـ \\(${t2}\\text{ s}\\)`],
          solE: `\\(v_f=${v0}+(${a1})(${t1})+(${a2})(${t2})=${vf}\\text{ m/s}\\).`, solA: `السرعة النهائية \\(${vf}\\text{ m/s}\\).`,
          h0: 'Compute a1*t1 and a2*t2 with signs.', h1: 'احسب التغير في كل مرحلة بإشارته.', h2: 'Add net Δv to v0.',
          py: `${v0} + (${a1})*(${t1}) + sp.Rational(${Math.round(a2 * 10)},10)*(${t2})`,
        };
      },
    },
    {
      diff: 'easy', sub: 'kin-vec-comp', kinds: ['table', 'triangle', 'triangle', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{m/s}\\)', uA: '\\(\\text{m/s}\\)', askE: ['the resolved component', 'that orthogonal component'], askA: ['المركبة المطلوبة', 'المركبة المتعامدة'],
      gen(k, fk) {
        const v = 12 + k * 4, isC = k % 2 === 0, ang = isC ? 60 : 30, res = v / 2, axE = isC ? 'horizontal' : 'vertical', axA = isC ? 'الأفقية' : 'الرأسية';
        const fig = fk === 'table' ? T(`Vector #${k}`, `متجه ${k}`, ['Speed', 'Angle', 'Axis'], ['السرعة', 'الزاوية', 'المحور'], [String(v), `${ang}°`, axE], [String(v), `${ang}°`, axA])
          : fk === 'triangle' ? Tr(`Vector Tri #${k}`, `مثلث ${k}`, [[0, 0], [4, 0], [4, 3]], [isC ? '?' : 'adj', isC ? 'opp' : '?', `${v} m/s`], [`${ang}°`, '90°', ''], 1) : {};
        return {
          val: res, cands: [v, roundNice(v * 0.866, 2), res + 4, Math.max(2, res - 3)], fig,
          e: [`firing at \\(${v}\\text{ m/s}\\) at \\(${ang}^\\circ\\), isolating ${axE} leg`, `speed \\(${v}\\text{ m/s}\\) tilted \\(${ang}^\\circ\\) above floor along ${axE} axis`, `launched at \\(${v}\\text{ m/s}\\) and \\(${ang}^\\circ\\) elevation for its ${axE} share`, `vector \\(${v}\\text{ m/s}\\) angled \\(${ang}^\\circ\\) resolves onto its ${axE} axis`],
          a: [`ينطلق بسرعة \\(${v}\\text{ m/s}\\) بزاوية \\(${ang}^\\circ\\) نحو المركبة ${axA}`, `سرعة \\(${v}\\text{ m/s}\\) تميل \\(${ang}^\\circ\\) لاستخراج المركبة ${axA}`, `إطلاق \\(${v}\\text{ m/s}\\) بزاوية \\(${ang}^\\circ\\) والمطلوب المركبة ${axA}`, `متجه \\(${v}\\text{ m/s}\\) بزاوية \\(${ang}^\\circ\\) يتحلل للمركبة ${axA}`],
          solE: `\\(${isC ? `${v}\\cos 60^\\circ` : `${v}\\sin 30^\\circ`}=${res}\\text{ m/s}\\).`, solA: `المركبة \\(${res}\\text{ m/s}\\).`,
          h0: isC ? 'Use cos(60°) for horizontal.' : 'Use sin(30°) for vertical.',
          h1: isC ? 'جيب تمام ٦٠° للأفقية.' : 'جيب ٣٠° للرأسية.', h2: 'Both equal 0.5.',
          py: `(${v}) * ${isC ? 'sp.cos(sp.pi/3)' : 'sp.sin(sp.pi/6)'}`,
        };
      },
    },
    {
      diff: 'easy', sub: 'kin-err-pct', kinds: K_TBG,
      uE: '\\%', uA: '\\%', askE: ['the percent experimental error', 'the percentage discrepancy'], askA: ['نسبة الخطأ المئوية', 'النسبة المئوية للانحراف'],
      gen(k, fk) {
        const pct = [2, 4, 5, 6, 8, 10, 12, 15][k], sl = roundNice(4.9 * (1 + (k % 2 === 0 ? -1 : 1) * pct / 100), 6), gE = roundNice(2 * sl, 6);
        const fig = fk === 'table' ? T(`Drop Fit #${k}`, `الميل ${k}`, ['Slope', 'Accepted g'], ['الميل', 'المرجعية'], [String(sl), '9.80'])
          : fk === 'graph' ? G(`h vs t^2 #${k}`, `السقوط ${k}`, [0, 2.2], [0, 13], [`${sl}*x`], [[1, sl], [2, gE]])
          : fk === 'bars' ? B(`Gravity Fit #${k}`, `المقارنة ${k}`, ['2*Slope', 'Accepted'], ['تجريبي', 'مرجعي'], [gE, 9.8]) : {};
        return {
          val: pct, cands: [pct * 2, pct + 3, Math.max(1, pct - 2), roundNice(pct * 0.5, 1)], fig,
          e: [`\\(h\\text{-}t^2\\) slope measures \\(${sl}\\text{ m/s}^2\\) vs accepted \\(g=9.80\\text{ m/s}^2\\)`, `best-fit slope of \\(h\\) vs \\(t^2\\) is \\(${sl}\\text{ m/s}^2\\) against \\(9.80\\text{ m/s}^2\\)`, `regression slope \\(m=${sl}\\text{ m/s}^2\\) compares to standard \\(9.80\\text{ m/s}^2\\)`, `experimental slope \\(${sl}\\text{ m/s}^2\\) differs from accepted \\(9.80\\text{ m/s}^2\\)`],
          a: [`ميل الارتفاع ومربع الزمن \\(${sl}\\text{ m/s}^2\\) مقابل \\(9.80\\text{ m/s}^2\\)`, `الميل الموفق \\(${sl}\\text{ m/s}^2\\) مقارنة بالمرجعية \\(9.80\\text{ m/s}^2\\)`, `الميل \\(${sl}\\text{ m/s}^2\\) والجاذبية المعتمدة \\(9.80\\text{ m/s}^2\\)`, `الميل المقاس \\(${sl}\\text{ m/s}^2\\) مقابل القياسي \\(9.80\\text{ m/s}^2\\)`],
          solE: `\\(g_{\\text{exp}}=${gE}\\); error \\(=\\frac{|${gE}-9.80|}{9.80}\\times 100\\%=${pct}\\%\\).`, solA: `نسبة الخطأ \\(${pct}\\%\\).`,
          h0: 'Double slope to recover g_exp.', h1: 'اضرب الميل في ٢ لاستخراج الجاذبية.', h2: 'Divide |g_exp - 9.80| by 9.80 × 100.',
          py: `sp.Abs(2*sp.Rational(${Math.round(sl * 1000)},1000) - sp.Rational(98,10)) / sp.Rational(98,10) * 100`,
        };
      },
    },
    {
      diff: 'medium', sub: 'kin-drop-lin', kinds: K_TBG,
      uE: '\\(\\text{m/s}^2\\)', uA: '\\(\\text{m/s}^2\\)', askE: ['the experimental gravity g', 'the free-fall acceleration'], askA: ['تسارع الجاذبية التجريبي', 'تسارع السقوط المقاس'],
      gen(k, fk) {
        const g = [9.8, 9.6, 10.0, 9.2, 10.4, 8.8, 9.4, 10.2][k], t1 = 1, t2 = k % 2 === 0 ? 2 : 3, h1 = roundNice(0.5 * g * t1 * t1), h2 = roundNice(0.5 * g * t2 * t2);
        const fig = fk === 'table' ? T(`Drops #${k}`, `السقوط ${k}`, ['t(s)', 'h(m)'], ['زمن', 'ارتفاع'], [String(t2), String(h2)])
          : fk === 'graph' ? G(`h vs t^2 #${k}`, `السقوط ${k}`, [0, t2 * t2 + 1], [0, h2 + 4], [`${roundNice(g / 2, 2)}*x`], [[t1 * t1, h1], [t2 * t2, h2]])
          : fk === 'bars' ? B(`Drops #${k}`, `ارتفاعات ${k}`, [`t=${t1}s`, `t=${t2}s`], [`${t1} ث`, `${t2} ث`], [h1, h2]) : {};
        return {
          val: g, cands: [roundNice(g / 2, 2), roundNice((h2 - h1) / (t2 - t1), 2), roundNice(g + 1.2, 2), roundNice(g - 1.4, 2)], fig,
          e: [`free fall from rest drops \\(${h1}\\text{ m}\\) at \\(${t1}\\text{ s}\\) and \\(${h2}\\text{ m}\\) at \\(${t2}\\text{ s}\\)`, `chamber drops from rest hit \\(${h1}\\text{ m}\\) in \\(${t1}\\text{ s}\\) then \\(${h2}\\text{ m}\\) in \\(${t2}\\text{ s}\\)`, `released from rest, distance hits \\(${h1}\\text{ m}\\) at \\(${t1}\\text{ s}\\) and \\(${h2}\\text{ m}\\) by \\(${t2}\\text{ s}\\)`, `vacuum drops from rest log \\(${h1}\\text{ m}\\) (\\(${t1}\\text{ s}\\)) and \\(${h2}\\text{ m}\\) (\\(${t2}\\text{ s}\\))`],
          a: [`سقوط من السكون يقطع \\(${h1}\\text{ m}\\) عند \\(${t1}\\text{ s}\\) و\\(${h2}\\text{ m}\\) عند \\(${t2}\\text{ s}\\)`, `هبوط من السكون يبلغ \\(${h1}\\text{ m}\\) في \\(${t1}\\text{ s}\\) ثم \\(${h2}\\text{ m}\\) في \\(${t2}\\text{ s}\\)`, `مسافتا السقوط من السكون \\(${h1}\\text{ m}\\) (\\(${t1}\\text{ s}\\)) و\\(${h2}\\text{ m}\\) (\\(${t2}\\text{ s}\\))`, `يرتفع الهبوط من السكون \\(${h1}\\text{ m}\\) عند \\(${t1}\\text{ s}\\) و\\(${h2}\\text{ m}\\) عند \\(${t2}\\text{ s}\\)`],
          solE: `\\(g=2\\frac{${h2}-${h1}}{${t2}^2-${t1}^2}=${g}\\text{ m/s}^2\\).`, solA: `نضرب الميل في ٢ فينتج \\(${g}\\text{ m/s}^2\\).`,
          h0: 'Find slope Δh / Δ(t^2).', h1: 'اقسم فرق الارتفاع على فرق مربعي الزمن.', h2: 'Double the slope.',
          py: `2*(sp.Rational(${Math.round(h2 * 10)},10) - sp.Rational(${Math.round(h1 * 10)},10)) / ((${t2})**2 - (${t1})**2)`,
        };
      },
    },
    {
      diff: 'medium', sub: 'kin-surveyor', kinds: ['table', 'triangle', 'bars', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{m}\\)', uA: '\\(\\text{m}\\)', askE: ['the net displacement magnitude', 'the straight distance from start'], askA: ['مقدار الإزاحة المحصلة', 'البعد المستقيم عن البداية'],
      gen(k, fk) {
        const [dx, dy, R] = [[30, 40, 50], [50, 120, 130], [60, 80, 100], [80, 150, 170], [90, 120, 150], [70, 240, 250], [120, 160, 200], [210, 280, 350]][k], dW = 20 + k * 5, dE = dx + dW;
        const fig = fk === 'table' ? T(`Legs #${k}`, `مسارات ${k}`, ['East', 'North', 'West'], ['شرق', 'شمال', 'غرب'], [String(dE), String(dy), String(dW)])
          : fk === 'triangle' ? Tr(`Net #${k}`, `مثلث ${k}`, [[0, 0], [dx, 0], [dx, dy]], [`${dx}m`, `${dy}m`, '?'], ['', '90°', ''], 1)
          : fk === 'bars' ? B(`Legs #${k}`, `المسافات ${k}`, ['East', 'North', 'West'], ['شرق', 'شمال', 'غرب'], [dE, dy, dW]) : {};
        return {
          val: R, cands: [dE + dy + dW, dx + dy, R + 20, Math.max(10, R - 20)], fig,
          e: [`paths go \\(${dE}\\text{ m}\\) east, \\(${dy}\\text{ m}\\) north, then \\(${dW}\\text{ m}\\) west`, `three legs run \\(${dE}\\text{ m}\\) east, \\(${dy}\\text{ m}\\) north, and \\(${dW}\\text{ m}\\) west`, `segments track \\(${dE}\\text{ m}\\) due east, \\(${dy}\\text{ m}\\) north, then \\(${dW}\\text{ m}\\) due west`, `travel covers \\(${dE}\\text{ m}\\) east, \\(${dy}\\text{ m}\\) north, and \\(${dW}\\text{ m}\\) back west`],
          a: [`يتجه \\(${dE}\\text{ m}\\) شرقاً ثم \\(${dy}\\text{ m}\\) شمالاً ثم \\(${dW}\\text{ m}\\) غرباً`, `ثلاث مراحل: \\(${dE}\\text{ m}\\) شرقاً و\\(${dy}\\text{ m}\\) شمالاً و\\(${dW}\\text{ m}\\) غرباً`, `يتقدم \\(${dE}\\text{ m}\\) شرقاً فـ \\(${dy}\\text{ m}\\) شمالاً ويعود \\(${dW}\\text{ m}\\) غرباً`, `يقطع \\(${dE}\\text{ m}\\) شرقاً و\\(${dy}\\text{ m}\\) شمالاً ثم \\(${dW}\\text{ m}\\) غرباً`],
          solE: `\\(R=\\sqrt{(${dE}-${dW})^2+${dy}^2}=${R}\\text{ m}\\).`, solA: `بفيثاغورس على صافي الشرق والشمال تنتج \\(${R}\\text{ m}\\).`,
          h0: 'Subtract west from east leg.', h1: 'اطرح الإزاحة الغربية من الشرقية.', h2: 'Apply Pythagoras.',
          py: `sp.sqrt(((${dE}) - (${dW}))**2 + (${dy})**2)`,
        };
      },
    },
    {
      diff: 'medium', sub: 'kin-vt-trap', kinds: ['table', 'graph', 'graph', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{m}\\)', uA: '\\(\\text{m}\\)', askE: ['the net displacement traveled', 'the forward distance'], askA: ['الإزاحة الكلية المقطوعة', 'المسافة الأمامية'],
      gen(k, fk) {
        const t1 = k % 3, dt = 4 + (k % 3) * 2, t2 = t1 + dt, v1 = 2 + k, a = 1 + (k % 3), va = v1 + a * t1, vb = v1 + a * t2, dx = 0.5 * (va + vb) * dt;
        const fig = fk === 'table' ? T(`Ramp #${k}`, `السرعة ${k}`, ['t1', 't2', 'v(t)'], ['بداية', 'نهاية', 'دالة'], [String(t1), String(t2), `${v1}+${a}t`])
          : fk === 'graph' ? G(`Speed #${k}`, `السرعة ${k}`, [0, t2 + 1], [0, vb + 3], [`${v1}+${a}*x`], [[t1, va], [t2, vb]]) : {};
        return {
          val: dx, cands: [va * dt, vb * dt, dx + dt * 2, Math.max(4, dx - dt * 2)], fig,
          e: [`velocity obeys \\(v(t)=${v1}+${a}t\\) between \\(t=${t1}\\text{ s}\\) and \\(t=${t2}\\text{ s}\\)`, `linear speed follows \\(v(t)=${v1}+${a}t\\) over \\(${t1}\\text{ s} \\le t \\le ${t2}\\text{ s}\\)`, `speed grows as \\(v(t)=${v1}+${a}t\\) from \\(${t1}\\text{ s}\\) to \\(${t2}\\text{ s}\\)`, `motion follows \\(v(t)=${v1}+${a}t\\text{ m/s}\\) across \\(t=${t1}\\text{ to }${t2}\\text{ s}\\)`],
          a: [`السرعة \\(v(t)=${v1}+${a}t\\) بين \\(${t1}\\text{ s}\\) و\\(${t2}\\text{ s}\\)`, `تتبع السرعة \\(${v1}+${a}t\\) خلال \\(${t1}\\text{ s} \\le t \\le ${t2}\\text{ s}\\)`, `تتزايد وفق \\(v(t)=${v1}+${a}t\\) من \\(${t1}\\text{ s}\\) إلى \\(${t2}\\text{ s}\\)`, `علاقة السرعة \\(${v1}+${a}t\\) عبر الفترة \\(${t1}\\) إلى \\(${t2}\\text{ s}\\)`],
          solE: `\\(\\Delta x=\\frac{${va}+${vb}}{2}(${dt})=${dx}\\text{ m}\\).`, solA: `مساحة شبه المنحرف \\(${dx}\\text{ m}\\).`,
          h0: 'Evaluate v at t1 and t2.', h1: 'احسب السرعة عند طرفي الفترة.', h2: 'Average speed × elapsed time.',
          py: `sp.Rational(1,2) * ((${v1} + ${a}*${t1}) + (${v1} + ${a}*${t2})) * (${t2} - ${t1})`,
        };
      },
    },
    {
      diff: 'medium', sub: 'kin-bench-impact', kinds: ['table', 'triangle', 'bars', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{m/s}\\)', uA: '\\(\\text{m/s}\\)', askE: ['the floor impact speed', 'the landing speed magnitude'], askA: ['سرعة الاصطدام بالأرض', 'مقدار السرعة عند الهبوط'],
      gen(k, fk) {
        const [vx, h, v] = [[2.1, 0.4, 3.5], [4.5, 0.4, 5.3], [4.2, 1.6, 7.0], [8.4, 0.625, 9.1], [12.0, 0.625, 12.5], [2.4, 2.5, 7.4], [9.6, 0.4, 10.0], [10.5, 1.6, 11.9]][k];
        const fig = fk === 'table' ? T(`Launch #${k}`, `القذف ${k}`, ['vx', 'h(m)', 'g'], ['أفقية', 'ارتفاع', 'جاذبية'], [String(vx), String(h), '9.8'])
          : fk === 'triangle' ? Tr(`Impact #${k}`, `الاصطدام ${k}`, [[0, 0], [4, 0], [4, 3]], [`vx=${vx}`, 'vy=sqrt(2gh)', '?'], ['', '90°', ''], 1)
          : fk === 'bars' ? B(`Launch #${k}`, `الإطلاق ${k}`, ['vx', 'h'], ['السرعة', 'الارتفاع'], [vx, h]) : {};
        return {
          val: v, cands: [roundNice(vx + h, 2), roundNice(Math.sqrt(2 * 9.8 * h), 2), roundNice(v + 2.5, 2), roundNice(Math.max(1, v - 1.5), 2)], fig,
          e: [`rolling horizontally at \\(${vx}\\text{ m/s}\\) off \\(${h}\\text{ m}\\) height (\\(g=9.8\\text{ m/s}^2\\))`, `projected flat at \\(${vx}\\text{ m/s}\\) from \\(${h}\\text{ m}\\) bench (\\(g=9.8\\text{ m/s}^2\\))`, `exiting level edge at \\(${vx}\\text{ m/s}\\) from \\(${h}\\text{ m}\\) up (\\(g=9.8\\text{ m/s}^2\\))`, `purely horizontal launch \\(v_x=${vx}\\text{ m/s}\\) from \\(${h}\\text{ m}\\) (\\(g=9.8\\text{ m/s}^2\\))`],
          a: [`ينطلق أفقياً بـ \\(${vx}\\text{ m/s}\\) من ارتفاع \\(${h}\\text{ m}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `قذف أفقي بسرعة \\(${vx}\\text{ m/s}\\) من منصة \\(${h}\\text{ m}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `يغادر الحافة أفقياً بـ \\(${vx}\\text{ m/s}\\) من علو \\(${h}\\text{ m}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `سرعة أفقية \\(${vx}\\text{ m/s}\\) من ارتفاع \\(${h}\\text{ m}\\) (\\(g=9.8\\text{ m/s}^2\\))`],
          solE: `\\(v=\\sqrt{${vx}^2+2(9.8)(${h})}=${v}\\text{ m/s}\\).`, solA: `السرعة المحصلة \\(${v}\\text{ m/s}\\).`,
          h0: 'Compute v_y^2 = 2gh.', h1: 'احسب مربع المركبة الرأسية \\(2gh\\).', h2: 'Take sqrt(vx^2 + vy^2).',
          py: `sp.sqrt(sp.Rational(${Math.round(vx * 10)},10)**2 + 2*sp.Rational(98,10)*sp.Rational(${Math.round(h * 1000)},1000))`,
        };
      },
    },
    {
      diff: 'medium', sub: 'kin-river-cross', kinds: ['table', 'triangle', 'triangle', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{m/s}\\)', uA: '\\(\\text{m/s}\\)', askE: ['the resultant shore speed', 'the ground-frame speed'], askA: ['السرعة المحصلة للشاطئ', 'السرعة بالنسبة للضفة'],
      gen(k, fk) {
        const [vb, vr, vn] = [[1.5, 2.0, 2.5], [2.4, 3.2, 4.0], [2.5, 6.0, 6.5], [3.6, 4.8, 6.0], [1.6, 3.0, 3.4], [2.8, 4.5, 5.3], [4.0, 7.5, 8.5], [4.5, 6.0, 7.5]][k];
        const fig = fk === 'table' ? T(`Flume #${k}`, `القناة ${k}`, ['vb', 'vr'], ['القارب', 'التيار'], [String(vb), String(vr)])
          : fk === 'triangle' ? Tr(`River #${k}`, `النهر ${k}`, [[0, 0], [vb * 10, 0], [vb * 10, vr * 10]], [`vb=${vb}`, `vr=${vr}`, '?'], ['', '90°', ''], 1) : {};
        return {
          val: vn, cands: [roundNice(vb + vr, 2), roundNice(Math.abs(vb - vr) || 1, 2), roundNice(vn + 1.5, 2), roundNice(vn + 3, 2)], fig,
          e: [`aimed straight across at \\(${vb}\\text{ m/s}\\) across \\(${vr}\\text{ m/s}\\) flow`, `heading perpendicular to bank at \\(${vb}\\text{ m/s}\\) in \\(${vr}\\text{ m/s}\\) current`, `propelling cross-stream at \\(${vb}\\text{ m/s}\\) inside \\(${vr}\\text{ m/s}\\) drift`, `steered orthogonally at \\(${vb}\\text{ m/s}\\) with sideways current \\(${vr}\\text{ m/s}\\)`],
          a: [`يتجه عمودياً بـ \\(${vb}\\text{ m/s}\\) وسط تيار \\(${vr}\\text{ m/s}\\)`, `يمخر الماء متعامداً بـ \\(${vb}\\text{ m/s}\\) والتيار \\(${vr}\\text{ m/s}\\)`, `ينطلق عبر العرض بـ \\(${vb}\\text{ m/s}\\) في تيار \\(${vr}\\text{ m/s}\\)`, `توجيه عمودي بسرعة \\(${vb}\\text{ m/s}\\) مع انجراف \\(${vr}\\text{ m/s}\\)`],
          solE: `\\(v=\\sqrt{${vb}^2+${vr}^2}=${vn}\\text{ m/s}\\).`, solA: `المحصلة \\(${vn}\\text{ m/s}\\).`,
          h0: 'Boat and current vectors are perpendicular.', h1: 'السرعتان متعامدتان.', h2: 'Apply sqrt(vb^2 + vr^2).',
          py: `sp.sqrt(sp.Rational(${Math.round(vb * 10)},10)**2 + sp.Rational(${Math.round(vr * 10)},10)**2)`,
        };
      },
    },
    {
      diff: 'hard', sub: 'kin-river-upstream', kinds: ['table', 'triangle', 'numberline', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{s}\\)', uA: 'ثوانٍ', askE: ['the straight crossing time', 'the zero-drift transit time'], askA: ['زمن العبور العمودي', 'مدة العبور المباشر'],
      gen(k, fk) {
        const [va, vr, vb] = [[4, 3, 5], [12, 5, 13], [8, 6, 10], [15, 8, 17], [12, 9, 15], [24, 7, 25], [16, 12, 20], [20, 15, 25]][k], t = 8 + k * 2, W = va * t;
        const fig = fk === 'table' ? T(`Crossing #${k}`, `عبور ${k}`, ['W(m)', 'vb', 'vr'], ['العرض', 'القارب', 'التيار'], [String(W), String(vb), String(vr)])
          : fk === 'triangle' ? Tr(`Upstream #${k}`, `عكس التيار ${k}`, [[0, 0], [va * 5, 0], [va * 5, vr * 5]], ['?', `vr=${vr}`, `vb=${vb}`], ['', '90°', ''], 1)
          : fk === 'numberline' ? Nl(`Width #${k}`, `العرض ${k}`, 0, W, Math.round(W / 4), [{ x: 0, label: '0' }, { x: W, label: `${W}m` }], [{ x: 0, label: '٠' }, { x: W, label: `${W} م` }]) : {};
        return {
          val: t, cands: [roundNice(W / vb, 2), roundNice(W / (vb + vr), 2), roundNice(W / (vb - vr), 2), t + 4], fig,
          e: [`angled upstream at \\(${vb}\\text{ m/s}\\) to cancel \\(${vr}\\text{ m/s}\\) drift across \\(${W}\\text{ m}\\)`, `steering into \\(${vr}\\text{ m/s}\\) flow at \\(${vb}\\text{ m/s}\\) straight over \\(${W}\\text{ m}\\)`, `cruising upstream at \\(${vb}\\text{ m/s}\\) against \\(${vr}\\text{ m/s}\\) across width \\(${W}\\text{ m}\\)`, `aimed upstream at \\(${vb}\\text{ m/s}\\) canceling \\(${vr}\\text{ m/s}\\) current across \\(${W}\\text{ m}\\)`],
          a: [`يتجه عكس تيار \\(${vr}\\text{ m/s}\\) بسرعة \\(${vb}\\text{ m/s}\\) ليقطع \\(${W}\\text{ m}\\) عمودياً`, `يلغي انجراف \\(${vr}\\text{ m/s}\\) بسرعة \\(${vb}\\text{ m/s}\\) عبر عرض \\(${W}\\text{ m}\\)`, `يميل ضد تيار \\(${vr}\\text{ m/s}\\) بسرعة \\(${vb}\\text{ m/s}\\) قاطعاً \\(${W}\\text{ m}\\)`, `يعاكس تيار \\(${vr}\\text{ m/s}\\) بسرعة \\(${vb}\\text{ m/s}\\) لاجتياز \\(${W}\\text{ m}\\) دون انجراف`],
          solE: `\\(v_{\\perp}=\\sqrt{${vb}^2-${vr}^2}=${va}\\text{ m/s}\\); \\(t=${t}\\text{ s}\\).`, solA: `المركبة العرضية \\(${va}\\text{ m/s}\\) والزمن \\(${t}\\text{ s}\\).`,
          h0: 'vb is the hypotenuse.', h1: 'سرعة القارب هي الوتر.', h2: 'Divide W by sqrt(vb^2 - vr^2).',
          py: `(${W}) / sp.sqrt((${vb})**2 - (${vr})**2)`,
        };
      },
    },
    {
      diff: 'hard', sub: 'kin-overtake', kinds: K_TBG,
      uE: '\\(\\text{s}\\)', uA: 'ثوانٍ', askE: ['the exact catch-up time', 'the intercept time'], askA: ['زمن اللحاق الدقيق', 'زمن التقاطع'],
      gen(k, fk) {
        const T_ = [6, 8, 10, 12, 8, 10, 14, 12][k], a = [2, 2, 2, 2, 4, 4, 2, 4][k], vc = [4, 5, 7, 8, 9, 11, 9, 13][k], d0 = 0.5 * a * T_ * T_ - vc * T_;
        const fig = fk === 'table' ? T(`Pursuit #${k}`, `المطاردة ${k}`, ['vc', 'd0', 'a'], ['المتقدم', 'الفجوة', 'التسارع'], [String(vc), String(d0), String(a)])
          : fk === 'graph' ? G(`Pursuit #${k}`, `الموقع ${k}`, [0, T_ + 2], [0, d0 + vc * (T_ + 2) + 10], [`${d0}+${vc}*x`, `${0.5 * a}*x*x`], [[0, d0], [0, 0]])
          : fk === 'bars' ? B(`Pursuit #${k}`, `معطيات ${k}`, ['vc', 'd0', 'a'], ['سرعة', 'فارق', 'تسارع'], [vc, d0, a]) : {};
        return {
          val: T_, cands: [roundNice(vc / a, 1), roundNice(2 * vc / a, 1), T_ + 3, Math.max(2, T_ - 2)], fig,
          e: [`lead moves steadily at \\(${vc}\\text{ m/s}\\) with \\(${d0}\\text{ m}\\) gap as chaser starts from rest at \\(${a}\\text{ m/s}^2\\)`, `cruising \\(${d0}\\text{ m}\\) ahead at \\(${vc}\\text{ m/s}\\), lead is chased from rest at \\(${a}\\text{ m/s}^2\\)`, `starting \\(${d0}\\text{ m}\\) behind steady \\(${vc}\\text{ m/s}\\) craft, pursuer accelerates from rest at \\(${a}\\text{ m/s}^2\\)`, `ahead by \\(${d0}\\text{ m}\\) at \\(${vc}\\text{ m/s}\\), lead is overtaken from rest at \\(${a}\\text{ m/s}^2\\)`],
          a: [`يتقدم بـ \\(${vc}\\text{ m/s}\\) وفارق \\(${d0}\\text{ m}\\) بينما ينطلق الملاحق من السكون بـ \\(${a}\\text{ m/s}^2\\)`, `يسبق بـ \\(${d0}\\text{ m}\\) بسرعة \\(${vc}\\text{ m/s}\\) فيلاحقه الآخر من السكون بـ \\(${a}\\text{ m/s}^2\\)`, `ينطلق من السكون بـ \\(${a}\\text{ m/s}^2\\) خلف هدف يسبق بـ \\(${d0}\\text{ m}\\) بسرعة \\(${vc}\\text{ m/s}\\)`, `فارق أمامي \\(${d0}\\text{ m}\\) بسرعة \\(${vc}\\text{ m/s}\\) ومطاردة من السكون بتسارع \\(${a}\\text{ m/s}^2\\)`],
          solE: `Solving \\(0.5(${a})t^2=${d0}+${vc}t\\) gives \\(t=${T_}\\text{ s}\\).`, solA: `بمساواة الموضعين ينتج \\(${T_}\\text{ s}\\).`,
          h0: 'Set 0.5 a t^2 = d0 + vc t.', h1: 'ساوِ موضع الملاحق بالمتقدم.', h2: 'Pick positive quadratic root.',
          py: `((${vc}) + sp.sqrt((${vc})**2 + 2*(${a})*(${d0}))) / (${a})`,
        };
      },
    },
    {
      diff: 'hard', sub: 'kin-proj-elev', kinds: K_TBG,
      uE: '\\(\\text{s}\\)', uA: 'ثوانٍ', askE: ['the total flight time', 'the landing elapsed time'], askA: ['زمن التحليق الكلي', 'زمن الوصول للأرض'],
      gen(k, fk) {
        const tf = [2, 3, 4, 5, 2, 3, 4, 5][k], v0 = [8, 12, 16, 20, 10, 14, 18, 16][k], v0y = v0 / 2, h0 = roundNice(4.9 * tf * tf - v0y * tf);
        const fig = fk === 'table' ? T(`Launch #${k}`, `إطلاق ${k}`, ['h0', 'v0', 'Angle'], ['ارتفاع', 'سرعة', 'زاوية'], [String(h0), String(v0), '30°'])
          : fk === 'graph' ? G(`Flight #${k}`, `الارتفاع ${k}`, [0, tf + 0.5], [0, h0 + 15], [`${h0}+${v0y}*x-4.9*x*x`], [[0, h0]])
          : fk === 'bars' ? B(`Launch #${k}`, `الإطلاق ${k}`, ['h0', 'v0', 'v0y'], ['ارتفاع', 'سرعة', 'رأسية'], [h0, v0, v0y]) : {};
        return {
          val: tf, cands: [roundNice(2 * v0y / 9.8, 2), roundNice(Math.sqrt(2 * h0 / 9.8), 2), tf + 1.5, Math.max(1, tf - 1)], fig,
          e: [`fired at \\(${v0}\\text{ m/s}\\) pitched \\(30^\\circ\\) up from \\(${h0}\\text{ m}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `launching at \\(30^\\circ\\) with \\(${v0}\\text{ m/s}\\) off \\(${h0}\\text{ m}\\) deck (\\(g=9.8\\text{ m/s}^2\\))`, `from \\(${h0}\\text{ m}\\) height, shot leaves at \\(${v0}\\text{ m/s}\\) and \\(30^\\circ\\) above level (\\(g=9.8\\text{ m/s}^2\\))`, `clearing a \\(${h0}\\text{ m}\\) platform at \\(${v0}\\text{ m/s}\\) angled \\(30^\\circ\\) (\\(g=9.8\\text{ m/s}^2\\))`],
          a: [`يُطلق بـ \\(${v0}\\text{ m/s}\\) وزاوية \\(30^\\circ\\) للأعلى من \\(${h0}\\text{ m}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `قذف بزاوية \\(30^\\circ\\) وسرعة \\(${v0}\\text{ m/s}\\) من منصة \\(${h0}\\text{ m}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `من ارتفاع \\(${h0}\\text{ m}\\) ينطلق بـ \\(${v0}\\text{ m/s}\\) وزاوية \\(30^\\circ\\) (\\(g=9.8\\text{ m/s}^2\\))`, `ينطلق من علو \\(${h0}\\text{ m}\\) بسرعة \\(${v0}\\text{ m/s}\\) مائلاً \\(30^\\circ\\) (\\(g=9.8\\text{ m/s}^2\\))`],
          solE: `\\(${h0}+${v0y}t-4.9t^2=0\\Rightarrow t=${tf}\\text{ s}\\).`, solA: `بحل معادلة الارتفاع ينتج \\(${tf}\\text{ s}\\).`,
          h0: 'Compute v0y = v0 sin 30°.', h1: 'احسب المركبة الرأسية الابتدائية.', h2: 'Solve h0 + v0y*t - 4.9*t^2 = 0.',
          py: `((${v0})*sp.sin(sp.pi/6) + sp.sqrt(((${v0})*sp.sin(sp.pi/6))**2 + 2*sp.Rational(98,10)*sp.Rational(${Math.round(h0 * 10)},10))) / sp.Rational(98,10)`,
        };
      },
    },
    {
      diff: 'hard', sub: 'kin-two-vec-angle', kinds: ['table', 'bars', 'numberline', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{m}\\)', uA: '\\(\\text{m}\\)', askE: ['the resultant magnitude', 'the combined vector length'], askA: ['مقدار المحصلة', 'طول المتجه المحصل'],
      gen(k, fk) {
        const [A, B_, R] = [[3, 5, 7], [7, 8, 13], [5, 16, 19], [6, 10, 14], [9, 15, 21], [14, 16, 26], [11, 24, 31], [13, 35, 43]][k];
        const fig = fk === 'table' ? T(`Vectors #${k}`, `متجهان ${k}`, ['A', 'B', 'Angle'], ['أول', 'ثانٍ', 'زاوية'], [String(A), String(B_), '60°'])
          : fk === 'bars' ? B(`Vectors #${k}`, `المتجهان ${k}`, ['A', 'B'], ['أ', 'ب'], [A, B_])
          : fk === 'numberline' ? Nl(`Scale #${k}`, `مقياس ${k}`, 0, A + B_ + 4, 5, [{ x: A, label: `A=${A}` }, { x: B_, label: `B=${B_}` }], [{ x: A, label: `أ=${A}` }, { x: B_, label: `ب=${B_}` }]) : {};
        return {
          val: R, cands: [A + B_, Math.abs(B_ - A), R + 2, Math.max(2, R - 2)], fig,
          e: [`combining \\(${A}\\text{ m}\\) and \\(${B_}\\text{ m}\\) separated by \\(60^\\circ\\)`, `two steps \\(${A}\\text{ m}\\) and \\(${B_}\\text{ m}\\) meet at \\(60^\\circ\\)`, `displacements \\(${A}\\text{ m}\\) and \\(${B_}\\text{ m}\\) act \\(60^\\circ\\) apart`, `adding vectors \\(${A}\\text{ m}\\) and \\(${B_}\\text{ m}\\) with \\(60^\\circ\\) between them`],
          a: [`جمع إزاحتين \\(${A}\\text{ m}\\) و\\(${B_}\\text{ m}\\) بزاوية \\(60^\\circ\\)`, `متجهان \\(${A}\\text{ m}\\) و\\(${B_}\\text{ m}\\) بينهما \\(60^\\circ\\)`, `إزاحتان \\(${A}\\text{ m}\\) و\\(${B_}\\text{ m}\\) تفصلهما \\(60^\\circ\\)`, `تركيب \\(${A}\\text{ m}\\) و\\(${B_}\\text{ m}\\) بزاوية حادة \\(60^\\circ\\)`],
          solE: `\\(R=\\sqrt{${A}^2+${B_}^2+2(${A})(${B_})\\cos 60^\\circ}=${R}\\text{ m}\\).`, solA: `بقانون جيب التمام ينتج \\(${R}\\text{ m}\\).`,
          h0: 'Use R^2 = A^2 + B^2 + 2AB cos θ.', h1: 'استخدم قانون جيب التمام.', h2: 'cos(60°) = 0.5.',
          py: `sp.sqrt((${A})**2 + (${B_})**2 + 2*(${A})*(${B_})*sp.cos(sp.pi/3))`,
        };
      },
    },
    {
      diff: 'hard', sub: 'kin-parab-traj', kinds: ['table', 'graph', 'graph', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{m}\\)', uA: '\\(\\text{m}\\)', askE: ['the horizontal landing range', 'the return distance R'], askA: ['المدى الأفقي الكلي', 'إحداثي السقوط'],
      gen(k, fk) {
        const m = [0.8, 1.0, 1.2, 1.4, 1.5, 1.6, 1.8, 2.0][k], c = [0.02, 0.04, 0.025, 0.05, 0.03, 0.05, 0.03, 0.025][k], R = roundNice(m / c), hP = roundNice(m * m / (4 * c), 2);
        const fig = fk === 'table' ? T(`Path #${k}`, `المسار ${k}`, ['x', 'y', 'Rule'], ['موقع', 'ارتفاع', 'معادلة'], ['0', '0', `y=${m}x-${c}x^2`])
          : fk === 'graph' ? G(`Path #${k}`, `المسار ${k}`, [0, R + 5], [0, hP + 3], [`${m}*x-${c}*x*x`], [[0, 0], [R / 2, hP]]) : {};
        return {
          val: R, cands: [roundNice(R / 2, 1), R * 2, hP, R + 8], fig,
          e: [`trajectory obeys \\(y(x)=${m}x-${c}x^2\\) back to \\(y=0\\)`, `parabolic elevation follows \\(y=${m}x-${c}x^2\\) over level ground`, `height fits \\(y=${m}x-${c}x^2\\) until landing at \\(y=0\\)`, `flight elevation equation reads \\(y(x)=${m}x-${c}x^2\\)`],
          a: [`المسار \\(y(x)=${m}x-${c}x^2\\) حتى العودة إلى \\(y=0\\)`, `معادلة الارتفاع فوق السطح هي \\(y=${m}x-${c}x^2\\)`, `يرتبط الارتفاع عبر \\(y=${m}x-${c}x^2\\) حتى السقوط`, `تصف الدالة \\(y(x)=${m}x-${c}x^2\\) المسار فوق الأرض`],
          solE: `\\(x(${m}-${c}x)=0\\Rightarrow x=${R}\\text{ m}\\).`, solA: `بوضع الارتفاع صفراً ينتج \\(${R}\\text{ m}\\).`,
          h0: 'Set y(x) = 0.', h1: 'اجعل الارتفاع صفراً عند السقوط.', h2: 'Solve m - c x = 0.',
          py: `sp.Rational(${Math.round(m * 10)},10) / sp.Rational(${Math.round(c * 1000)},1000)`,
        };
      },
    },
  ];
  runFamilies(out, ACTORS_CH1, fams);

  const concepts = C([
    ['easy', 'What does widening ticker-tape dot spacing at equal intervals indicate?', 'على ماذا يدل اتساع فجوات الشريط الموقّت؟', 'Positive acceleration', 'تسارع موجب', 'Constant speed', 'سرعة ثابتة', 'Zero motion', 'سكون', 'Braking', 'تباطؤ', 'Wider gaps per tick show rising speed.', 'اتساع المسافات يعني تزايد السرعة.', 'Compare Δx per tick.', 'قارن المسافة في كل فترة.', 'Wider = faster.'],
    ['easy', 'What does the slope of a linearized h-vs-t² free-fall fit equal?', 'ماذا يمثل ميل العلاقة الخطية بين الارتفاع ومربع الزمن؟', 'Half of gravity (g/2)', 'نصف تسارع الجاذبية', 'Twice g (2g)', 'ضعف الجاذبية', 'Initial speed', 'السرعة الأولية', 'Momentum', 'الزخم', 'From h = ½gt², slope of h vs t² is ½g.', 'الميل يساوي نصف تسارع الجاذبية.', 'Inspect h = (½g)t².', 'قارن المعادلة بصيغة المستقيم.', 'Slope = ½g.'],
    ['easy', 'When moving in −x while speeding up, what are the signs of v and a?', 'عند التحرك نحو السالب مع زيادة السرعة، ما إشارتا v وa؟', 'Both negative', 'كلاهما سالب', 'Negative v, positive a', 'سرعة سالبة وتسارع موجب', 'Positive v, negative a', 'سرعة موجبة وتسارع سالب', 'Zero a', 'التسارع صفر', 'Speeding up requires matching v and a signs.', 'تتطابق إشارتا السرعة والتسارع عند التسريع.', 'Same sign = faster.', 'تطابق الإشارتين يزيد السرعة.', 'Both along −x.'],
    ['easy', 'What does signed area under an acceleration-time trace represent?', 'ماذا تمثل المساحة الموقّعة تحت علاقة التسارع والزمن؟', 'Change in velocity (Δv)', 'التغير في السرعة', 'Total distance', 'المسافة الكلية', 'Position', 'الموقع', 'Force', 'القوة', 'Multiplying a (m/s²) by t (s) gives Δv.', 'ضرب التسارع في الزمن يعطي تغير السرعة.', 'Check (m/s²)×s.', 'تحقق من وحدة الضرب.', 'Area = Δv.'],
    ['easy', 'For a marble rolling horizontally off a bench, what sets drop time?', 'في القذف الأفقي من حافة طاولة، ما المحدد لزمن السقوط؟', 'Bench height H (and g)', 'الارتفاع والجاذبية فقط', 'Roll speed', 'السرعة الأفقية', 'Marble mass', 'الكتلة', 'Floor range', 'المدى الأفقي', 'With v₀y=0, t=√(2H/g) depends only on H and g.', 'ينعدم v₀y فيتحدد الزمن بالارتفاع فقط.', 'Decouple y from x.', 'افصل الرأسي عن الأفقي.', 't = sqrt(2H/g).'],
    ['easy', 'How is percent experimental error calculated?', 'كيف تُحسب نسبة الخطأ التجريبي المئوية؟', '|Measured−Accepted|/Accepted × 100%', 'الفرق المطلق على المرجعية × ١٠٠٪', 'Divide by Measured', 'القسمة على المقاسة', 'Average of both', 'متوسط القيمتين', 'Accepted/Measured', 'المرجعية على المقاسة', 'Percent error normalizes deviation by accepted value.', 'يُنسب الفرق دائماً للقيمة المرجعية.', 'Accepted in denominator.', 'المرجعية في المقام.', 'Normalize by accepted.'],
    ['easy', 'If velocity stays at v = 0 over an interval, what is the object doing?', 'إذا ثبتت السرعة عند الصفر، فما حالة الجسم؟', 'Stationary at rest', 'ساكن بلا حركة', 'Constant speed', 'سرعة ثابتة', 'Accelerating', 'يتسارع', 'Reversing', 'يعكس حركته', 'Zero velocity throughout means zero motion.', 'انعدام السرعة يعني السكون.', 'Read v=0.', 'اقرأ السرعة مباشرة.', 'v=0 means rest.'],
    ['easy', 'Which pair contains one scalar and one vector quantity?', 'أي زوج يضم كمية قياسية وكمية متجهة؟', 'Distance and displacement', 'المسافة والإزاحة', 'Speed and time', 'السرعة القياسية والزمن', 'Velocity and acceleration', 'السرعة المتجهة والتسارع', 'Mass and heat', 'الكتلة والحرارة', 'Distance lacks direction; displacement is directed.', 'المسافة قياسية والإزاحة متجهة.', 'Check direction.', 'ابحث عن متجهة وقياسية.', 'Scalar vs vector.'],
    ['easy', 'At the apex of an angled projectile trajectory, which velocity vanishes?', 'عند أقصى ارتفاع لمقذوف مائل، أي مركبة تنعدم؟', 'Vertical v_y only', 'المركبة الرأسية فقط', 'Horizontal v_x only', 'الأفقية فقط', 'Both v_x and v_y', 'المركبتان معاً', 'Neither vanishes', 'لا تنعدم أي منهما', 'Gravity stops v_y at apex while v_x stays fixed.', 'تنعدم الرأسية وتثبت الأفقية.', 'a_x = 0 always.', 'الحركة الأفقية ثابتة.', 'Only v_y = 0.'],
    ['easy', 'For a boat aiming perpendicular across a river, what sets crossing time?', 'لقارب يتجه عمودياً على ضفتي نهر، ما المحدد لزمن العبور؟', 'Boat speed v_boat only', 'سرعة القارب فقط', 'River current v_r', 'سرعة التيار', 'Sum v_b + v_r', 'مجموعهما', 'Difference v_b − v_r', 'الفرق بينهما', 'Current parallels banks, leaving t = W/v_b.', 'التيار موازٍ للضفاف فلا يغير زمن العبور.', 'Resolve cross-river.', 'ادرس المحور العمودي.', 'Drift does not alter time.'],
    ['easy', 'What happens to strobe dot spacing when an object slows down?', 'ماذا يحدث لتباعد نقاط الشريط الموقّت عند التباطؤ؟', 'Spacing shrinks steadily', 'تتناقص المسافات تدريجياً', 'Spacing widens', 'تتسع', 'Stays equal', 'تبقى متساوية', 'Jumps backward', 'ترتد للخلف', 'Slower speed covers less distance per tick.', 'انخفاض السرعة يقلص المسافة كل فترة.', 'Less distance per tick.', 'سرعة أقل = مسافة أقصر.', 'Narrowing = slowing.'],
    ['easy', 'How do two equal vectors oriented 180° apart combine?', 'كيف تتركب إزاحتان متساويتان ومتعاكستان بزاوية ١٨٠°؟', 'Cancel to zero', 'تنعدم المحصلة', 'Double magnitude', 'تتضاعف', '√2 times one', 'جذر ٢', 'Perpendicular net', 'محصلة عمودية', 'Equal opposite vectors sum to zero.', 'المتجهان المتساويان المتعاكسان محصلتهما صفر.', 'Add +A and −A.', 'اجمع متعاكسين.', 'Sum = 0.'],
    ['easy', 'On a position-time relation, how is instantaneous velocity found?', 'في علاقة الموقع والزمن، كيف تُستخرج السرعة اللحظية؟', 'Slope of the tangent line', 'ميل المماس', 'Enclosed area', 'المساحة المحصورة', 'y-intercept', 'التقاطع الرأسي', 'Endpoint value', 'قيمة النهاية', 'Instantaneous velocity is dx/dt, the tangent slope.', 'السرعة اللحظية هي ميل المماس.', 'Units Δx/Δt.', 'وحدة الميل م/ث.', 'Tangent slope = v.'],
    ['easy', 'Which launch angle maximizes level horizontal range without air drag?', 'أي زاوية تعطي أقصى مدى أفقي على أرض مستوية؟', '45°', '٤٥°', '15°', '١٥°', '30°', '٣٠°', '75°', '٧٥°', 'R = v₀² sin(2θ)/g peaks at sin(90°) = 1.', 'يبلغ المدى أقصاه عند ٤٥°.', 'Maximize sin(2θ).', 'متى يبلغ الجيب ١؟', '2θ = 90° → 45°.'],
    ['medium', 'Doubling horizontal speed off a fixed bench changes drop time and reach how?', 'مضاعفة السرعة الأفقية من حافة طاولة ثابتة تغير الزمن والمدى كيف؟', 'Time unchanged; reach doubles', 'يثبت الزمن ويتضاعف المدى', 'Both double', 'يتضاعفان', 'Time halves', 'يقل الزمن للنصف', 'Reach quadruples', 'يتضاعف ٤ مرات', 't=√(2H/g) stays fixed while x=v_x t doubles.', 'زمن السقوط يعتمد على الارتفاع فقط.', 'Check t vs x=vx t.', 'هل يتأثر الزمن بالسرعة؟', 'Only x doubles.'],
    ['medium', 'Why can a cart accelerate when instantaneous velocity crosses zero?', 'لماذا يمتلك جسم تسارعاً لحظة عبور سرعته بالصفر؟', 'Rate dv/dt stays nonzero at reversal', 'معدل تغير السرعة غير صفري عند الانعكاس', 'Mass vanishes', 'تختفي الكتلة', 'Position jumps', 'يقفز الموقع', 'a is zero too', 'التسارع صفر', 'At turnaround, v crosses zero with nonzero slope.', 'انعدام السرعة لحظياً لا يلغي تغيرها.', 'Check dv/dt at v=0.', 'تفحص التغير عند الصفر.', 'Turnaround has a≠0.'],
    ['medium', 'How does a perpendicular crosswind alter ground speed at fixed airspeed?', 'كيف تؤثر رياح جانبية متعامدة على السرعة الأرضية؟', 'Ground speed exceeds airspeed', 'أكبر من السرعة الهوائية', 'Drops below airspeed', 'أقل من الهوائية', 'Equals airspeed', 'مساوية لها', 'North speed rises', 'تزيد الشمالية', 'Orthogonal wind builds a larger hypotenuse.', 'المتجهان المتعامدان يعطيان وتراً أكبر.', 'Hypotenuse > leg.', 'الوتر أكبر دائماً.', 'Raises total speed.'],
    ['medium', 'Why do 20° and 70° launches share range yet reach unequal peak heights?', 'لماذا تتساوى ٢٠° و٧٠° في المدى وتختلفان في أقصى ارتفاع؟', 'sin(2θ) matches; v₀ sin θ is larger at 70°', 'لتساوي جيب ضعف الزاوية وكبر المركبة الرأسية عند ٧٠°', 'Gravity drops', 'تقل الجاذبية', 'Horizontal speeds match', 'تتساوى الأفقية', 'Air times match', 'يتساوى الزمن', 'Steeper angle climbs higher and stays up longer.', 'الزاوية الأكبر تطير أعلى وأطول.', 'Compare sin(40°) vs sin(140°).', 'قارن جيب الضعف والزاوية.', 'Steeper = higher apex.'],
    ['medium', 'What happens to vertical separation between two balls dropped 1 s apart?', 'ماذا يحدث للمسافة بين كرتين تُفلتان بفارق ثانية أثناء السقوط؟', 'Widens linearly with time', 'تتسع باطراد مع الزمن', 'Stays constant', 'تثبت', 'Shrinks', 'تتقلص', 'Vanishes at 2 s', 'تنعدم', 'First ball stays faster by g(1 s), widening the gap.', 'فارق السرعة الثابت يوسع المسافة باستمرار.', 'Compare gt vs g(t−1).', 'قارن سرعتيهما لحظياً.', 'Gap widens!'],
    ['medium', 'A car drives 20 m/s for half the TIME and 30 m/s for the rest. Average speed?', 'سيارة تسير ٢٠ م/ث نصف الزمن الكلي و٣٠ م/ث نصفه الآخر. المتوسط؟', '25 m/s', '٢٥ م/ث', '24 m/s', '٢٤ م/ث', '26 m/s', '٢٦ م/ث', '50 m/s', '٥٠ م/ث', 'Equal durations average arithmetically: (20+30)/2.', 'تساوي الأزمنة يطبق المتوسط الحسابي.', 'Equal time = arithmetic mean.', 'النصفان في الزمن.', '(20+30)/2 = 25.'],
    ['medium', 'A cyclist rides 12 km/h for half the DISTANCE and 24 km/h for the second half. Why is average under 18?', 'دراج يقطع نصف المسافة بـ ١٢ كم/س ونصفها بـ ٢٤ كم/س. لماذا يقل المتوسط عن ١٨؟', 'More time spent at slower 12 km/h (harmonic mean 16)', 'السرعة الأبطأ تستغرق زمناً أطول فالمتوسط ١٦', 'Energy wasted', 'تُهدر طاقة', 'Signs subtract', 'تتعاكس الإشارات', 'Equals 18', 'يساوي ١٨', 'Harmonic mean 2(12)(24)/36 = 16 km/h.', 'السرعة الأبطأ تستهلك ضعف الزمن.', 'Compare t1=d/12 vs t2=d/24.', 'قارن زمن كل نصف.', 'Slower pace dominates time.'],
    ['medium', 'Velocity drops linearly from +12 to −6 m/s in 6 s. Compare distance and displacement.', 'تتناقص السرعة خطياً من +١٢ إلى −٦ م/ث. قارن المسافة بالإزاحة.', 'Distance exceeds |displacement| due to reversal', 'المسافة أكبر لانعكاس الحركة', 'Both identical', 'متساويتان', 'Displacement larger', 'الإزاحة أكبر', 'Both zero', 'كلاهما صفر', 'Backward travel subtracts from Δx but adds to distance.', 'الارتداد يُطرح من الإزاحة ويُجمع للمسافة.', 'Locate v = 0.', 'حدد نقطة الانعكاس.', 'Reversal → distance > |Δx|.'],
    ['medium', 'How does braking distance scale if initial speed triples at fixed deceleration?', 'كيف تتغير مسافة التوقف عند تضاعف السرعة ٣ مرات بثبات التباطؤ؟', 'Increases 9×', 'تزداد ٩ مرات', 'Triples (3×)', '٣ مرات', 'Increases √3×', 'جذر ٣', 'Increases 6×', '٦ مرات', 'From d = v₀²/(2|a|), tripling v₀ gives 3² = 9×.', 'تتناسب مع مربع السرعة الابتدائية.', 'Check v0² in d=v0²/(2a).', 'تأمل مربع السرعة.', '3² = 9.'],
    ['medium', 'Why does a runner rounding a circular bend at constant 8 m/s still accelerate?', 'لماذا يتسارع عداء يدور في منعطف دائري بسرعة قياسية ثابتة ٨ م/ث؟', 'Velocity direction rotates inward continuously', 'لتغير اتجاه السرعة باستمرار نحو المركز', 'Speed fluctuates', 'تتذبذب السرعة', 'Radius shrinks', 'ينكمش القطر', 'Zero acceleration', 'التسارع صفر', 'Changing direction creates centripetal acceleration.', 'تغير الاتجاه يولّد تسارعاً مركزياً.', 'Velocity includes direction.', 'السرعة المتجهة تشمل الاتجاه.', 'Turning requires a_c.'],
    ['medium', 'What distinguishes varying acceleration from constant-acceleration motion?', 'ما الفارق بين حركة بتسارع متغير وأخرى بتسارع ثابت؟', 'Constant a gives linear v(t); varying a curves v(t)', 'ثبات التسارع يجعل v(t) خطياً وتغيره يقوّسها', 'Both flat v(t)', 'كلاهما أفقي', 'Constant a makes x(t) linear', 'الموقع خطي', 'Varying a makes Δv=0', 'التغير صفر', 'Slope of v(t) is a(t); changing slope curves v(t).', 'ميل السرعة هو التسارع وتغيره يقوسها.', 'Link a(t) to slope of v(t).', 'اربط التسارع بميل السرعة.', 'Varying slope = curve.'],
    ['medium', 'Which force pair CANNOT yield a 10 N resultant at any angle?', 'أي زوج قوى يستحيل أن ينتج محصلة ١٠ نيوتن؟', '3 N and 5 N', '٣ و٥ نيوتن', '6 N and 6 N', '٦ و٦ نيوتن', '8 N and 12 N', '٨ و١٢ نيوتن', '15 N and 7 N', '١٥ و٧ نيوتن', 'Maximum sum is 3 + 5 = 8 N < 10 N.', 'أقصى محصلة ٣+٥=٨ وهي دون ١٠.', 'Check |A−B| ≤ R ≤ A+B.', 'اختبر الحدين الأدنى والأقصى.', 'Max 3+5 = 8.'],
    ['medium', 'Equal vectors A (30° N of E) and B (30° S of E) are added. Resultant direction?', 'متجهان متساويان ٣٠° شمال الشرق و٣٠° جنوب الشرق. اتجاه المحصلة؟', 'Due east (zero y-component)', 'شرقاً تماماً', 'Due north', 'شمالاً', '60° N of E', '٦٠° شمال الشرق', 'Zero vector', 'المتجه الصفري', 'Opposite y-components cancel; x-components add.', 'تتلغى الرأسيتان وتبقى الشرقية.', 'Check y-components.', 'قارن المركبتين الصاديتين.', 'Symmetric y cancels.'],
    ['hard', 'Why does aiming perpendicular across a river ALWAYS beat angling upstream for shortest time?', 'لماذا يختصر التوجيه العمودي زمن العبور مقارنة بالتوجيه عكس التيار؟', 'Uses 100% of boat speed across W instead of v_b cos θ', 'يوظف كامل السرعة لقطع العرض', 'Current pushes faster', 'التيار يسرّعه', 'Water is denser', 'الماء أعرض', 'Times are equal', 'الزمن متساوٍ', 'Only cross-channel speed sets crossing duration.', 'المركبة العرضية وحدها تقطع العرض.', 'Compare v_b vs v_b cos θ.', 'قارن المركبة العرضية.', 'Full speed = min time.'],
    ['hard', 'With air drag on a projectile, how does landing impact angle compare to launch angle?', 'بوجود مقاومة الهواء، كيف تقارن زاوية السقوط بزاوية الإطلاق؟', 'Landing angle is steeper', 'زاوية الهبوط أشد انحداراً', 'Shallower', 'أقل ميلاً', 'Equal', 'متساويتان', 'Flat 0°', 'يسقط أفقياً', 'Drag continually erodes horizontal speed v_x.', 'المقاومة تقلص المركبة الأفقية.', 'Track drag on v_x.', 'راقب أثر المقاومة أفقياً.', 'Asymmetric steeper drop.'],
    ['hard', 'Cart 1 moves steadily at 12 m/s while Cart 2 starts beside it from rest at 3 m/s². When is gap widest?', 'عربة ثابتة ١٢ م/ث وأخرى من السكون بـ ٣ م/ث². متى تبلغ الفجوة أقصاها؟', 'At t = 4 s (matching speed)', 'عند ٤ ثوانٍ لحظة تساوي السرعتين', 'At t = 8 s', 'عند ٨ ثوانٍ', 'At t = 2 s', 'عند ثانيتين', 'Grows forever', 'تتسع بلا حد', 'Gap peaks when relative speed 12 − 3t = 0.', 'تبلغ الذروة عند تساوي السرعتين.', 'Set v1 − v2 = 0.', 'ساوِ السرعتين.', '3t = 12 → 4 s.'],
    ['hard', 'What condition MUST hold for three nonzero vectors with A + B + C = 0?', 'ما الشرط اللازم لثلاثة متجهات غير صفرية محصلتها صفر؟', 'Coplanar and triangle inequality', 'مستوية وتحقق متباينة المثلث', 'Equal length', 'تساوي الأطوال', 'Two perpendicular', 'تعامد اثنين', 'Same direction', 'اتجاه واحد', 'Closed tip-to-tail vectors form a planar triangle.', 'المتجهات المغلقة تكوّن مثلثاً مستوياً.', 'Closed triangle.', 'مثلث مغلق.', 'Triangle inequality.'],
    ['hard', 'A consistent +0.05 s stopwatch start delay on every drop affects measured g how?', 'تأخير بدء المؤقت +0.05 ثانية في كل سقوط يغيّر g المقاسة كيف؟', 'Overestimates g (shorter recorded t)', 'يضخم قيمة g المقاسة', 'Underestimates g', 'يقللها', 'Cancels out', 'يلتغي', 'Negative g', 'يصبح سالباً', 'Smaller t in denominator of g = 2h/t² inflates g.', 'نقصان الزمن في المقام يرفع ناتج g.', 'Check g = 2h/t².', 'تأمل المقام.', 'Smaller t → larger g.'],
    ['hard', 'Elevator accelerates down at 2.0 m/s² as coin is tossed up inside. Effective g relative to floor?', 'مصعد يتسارع لأسفل بـ ٢ م/ث² وأُلقيت عملة للأعلى. التسارع النسبي للأرضية؟', '7.8 m/s² downward', '٧٫٨ م/ث² لأسفل', '11.8 m/s² down', '١١٫٨ لأسفل', '9.8 m/s²', '٩٫٨ ثابت', '2.0 m/s² up', '٢ للأعلى', 'a_rel = −9.8 − (−2.0) = −7.8 m/s².', 'نطرح تسارع المصعد من الجاذبية.', 'a_coin − a_floor.', 'طبق التسارع النسبي.', '−9.8+2.0 = −7.8.'],
    ['hard', 'Two stones launch at v₀ from height H at +30° and −30°. Compare ground impact speeds.', 'حجران أُطلقا بسرعة v₀ من ارتفاع H بزاويتي +٣٠° و−٣٠°. قارن سرعتي الوصول للأرض.', 'Identical speed (at different times)', 'نفس السرعة رغم اختلاف الزمن', '−30° hits faster', 'السفلي أسرع', '+30° hits faster', 'العلوي أسرع', 'Double speed', 'ضعف السرعة', 'Both share (±v₀ sin 30°)² + 2gH at ground.', 'مربع المركبة الرأسية متطابق.', 'Compare (±v0 sin 30°)².', 'قارن مربع الرأسية.', 'Same speed on ground.'],
    ['hard', 'Positive acceleration shrinks steadily toward zero. How does speed behave?', 'يتناقص التسارع الموجب نحو الصفر. ماذا يحدث للسرعة؟', 'Still increases at slower rate until leveling', 'تزداد بوتيرة أبطأ حتى تثبت', 'Slows down', 'تتباطأ', 'Reverses', 'تنعكس', 'Constant from start', 'تثبت فوراً', 'Any positive a > 0 still adds positive Δv.', 'بقاء التسارع موجباً يعني استمرار الزيادة.', 'Decreasing +a vs −a.', 'فرّق عن السالب.', 'a>0 raises v.'],
    ['hard', 'What guarantees a projectile clears a wall of height H_w at distance D?', 'ما الشرط لضمان عبور مقذوف فوق جدار ارتفاعه H_w على بُعد D؟', 'y(t) at t = D/(v₀ cos θ) exceeds H_w', 'تجاوز الارتفاع عند زمن بلوغ D ارتفاع الجدار', 'Peak H_max > H_w only', 'أقصى ارتفاع فقط', 'Range R > D only', 'المدى فقط', 'Angle > 45°', 'زاوية > ٤٥°', 'Height must exceed H_w specifically at x = D.', 'نفحص الارتفاع تماماً عند موضع الجدار.', 'Plug t=D/v_x in y(t).', 'عوض زمن D في الارتفاع.', 'y(D) > H_w.'],
    ['hard', 'Position obeys x(t) = 4t² − 16t + 12. When does motion momentarily reverse?', 'موضع جسم \\(x(t)=4t^2-16t+12\\). متى ينعكس اتجاهه؟', 'At t = 2.0 s (dx/dt = 0)', 'عند ٢٫٠ ث حيث تنعدم السرعة', 'At t = 1.0 s', 'عند ١٫٠ ث', 'At t = 3.0 s', 'عند ٣٫٠ ث', 'At t = 4.0 s', 'عند ٤٫٠ ث', 'Reversal occurs at vertex dx/dt = 8t − 16 = 0.', 'ينعكس عند انعدام المشتقة الزمنية.', 'Solve dx/dt = 0.', 'حل انعدام السرعة.', '8t−16=0 → 2s.'],
    ['hard', 'How does a purely horizontal headwind alter vertical apex height of an ideal projectile?', 'كيف تؤثر رياح أفقية بحتة على أقصى ارتفاع لمقذوف مثالي؟', 'Leaves vertical apex height unchanged', 'لا تغير أقصى ارتفاع أبداً', 'Cuts in half', 'تخفضه للنصف', 'Raises apex', 'ترفع الارتفاع', 'Cancels gravity', 'تلغي الجاذبية', 'Horizontal force cannot alter v₀y or −g.', 'المحوران مستقلان تماماً.', 'Decouple x from y.', 'افصل الأفقي عن الرأسي.', 'y unchanged.'],
    ['hard', 'Vectors A and B satisfy |A + B| = |A − B|. Angle between them?', 'متجهان يحققان |A+B| = |A−B|. الزاوية بينهما؟', '90° (perpendicular)', '٩٠° (متعامدان)', '0°', '٠°', '60°', '٦٠°', '180°', '١٨٠°', 'Squaring yields 4AB cos θ = 0 → θ = 90°.', 'بتربيع الطرفين \\(\\cos\\theta=0\\).', 'Square both sides.', 'ربّع الطرفين وبسّط.', 'cos θ = 0 → 90°.'],
    ['hard', 'Why does photogate L/Δt improve as instantaneous speed when flag L shrinks?', 'لماذا تقترب L/Δt من السرعة اللحظية كلما صغر عرض اللوح L؟', 'Smaller L narrows Δt toward dx/dt limit', 'صغر العرض يقلص الزمن نحو المشتقة اللحظية', 'Removes air drag', 'يزيل المقاومة', 'Speeds light', 'يسرّع الضوء', 'Stops gravity', 'يوقف الجاذبية', 'As Δt → 0, average speed approaches instantaneous.', 'كلما قصر الفاصل اقتربت المتوسطة من اللحظية.', 'Link Δt to dx/dt.', 'اربط قصر الزمن باللحظية.', 'Δt → 0 gives dx/dt.'],
  ]);
  pushConcepts(out, concepts, ['Kinematics & Motion', 'الحركة والسرعة', 'Vectors & Projectiles', 'المتجهات والمقذوفات'], 'A1');
  return finalizeAct2Chapter('act2phys-kinematics-vectors', out);
}

function buildAct2Ch2() {
  const out = [];
  const fams = [
    {
      diff: 'easy', sub: 'rot-ang-kin', kinds: K_TBG,
      uE: '\\(\\text{rad}\\)', uA: 'راديان', askE: ['the total angular displacement', 'the angle swept through'], askA: ['الإزاحة الزاوية الكلية', 'الزاوية المقطوعة'],
      gen(k, fk) {
        const w0 = [0, 2, 0, 4, 2, 0, 3, 5][k], al = [4, 3, 6, 2, 5, 8, 4, 6][k], t = [5, 4, 3, 6, 4, 5, 5, 4][k], dth = roundNice(w0 * t + 0.5 * al * t * t);
        const fig = fk === 'table' ? T(`Angular #${k}`, `الدوران ${k}`, ['w0', 'alpha', 't'], ['ابتدائية', 'تسارع', 'زمن'], [String(w0), String(al), String(t)])
          : fk === 'graph' ? G(`Spin #${k}`, `السرعة ${k}`, [0, t + 1], [0, w0 + al * t + 3], [`${w0}+${al}*x`], [[0, w0], [t, w0 + al * t]])
          : fk === 'bars' ? B(`Spin #${k}`, `الدوران ${k}`, ['w0', 'alpha', 't'], ['ابتدائية', 'تسارع', 'زمن'], [w0, al, t]) : {};
        return {
          val: dth, cands: [w0 + al * t, al * t * t, dth + 10, Math.max(4, dth - 8)], fig,
          e: [`spinning from \\(${w0}\\text{ rad/s}\\) at \\(${al}\\text{ rad/s}^2\\) for \\(${t}\\text{ s}\\)`, `angular acceleration \\(${al}\\text{ rad/s}^2\\) over \\(${t}\\text{ s}\\) from \\(${w0}\\text{ rad/s}\\)`, `spin climbs at \\(${al}\\text{ rad/s}^2\\) during \\(${t}\\text{ s}\\) starting at \\(${w0}\\text{ rad/s}\\)`, `constant \\(\\alpha=${al}\\text{ rad/s}^2\\) acts for \\(${t}\\text{ s}\\) from \\(${w0}\\text{ rad/s}\\)`],
          a: [`يدور من \\(${w0}\\text{ rad/s}\\) بتسارع \\(${al}\\text{ rad/s}^2\\) لـ \\(${t}\\text{ s}\\)`, `تسارع زاوي \\(${al}\\text{ rad/s}^2\\) خلال \\(${t}\\text{ s}\\) من \\(${w0}\\text{ rad/s}\\)`, `تزداد السرعة الزاوية بمعدل \\(${al}\\text{ rad/s}^2\\) لـ \\(${t}\\text{ s}\\) بدءاً بـ \\(${w0}\\text{ rad/s}\\)`, `عبر \\(${t}\\text{ s}\\) بتسارع \\(${al}\\text{ rad/s}^2\\) وسرعة بدئية \\(${w0}\\text{ rad/s}\\)`],
          solE: `\\(\\Delta\\theta=${w0}(${t})+0.5(${al})(${t}^2)=${dth}\\text{ rad}\\).`, solA: `الإزاحة الزاوية \\(${dth}\\) راديان.`,
          h0: 'Use Δθ = ω0 t + ½ α t².', h1: 'استخدم معادلة الإزاحة الزاوية.', h2: 'Square t before ½ α.',
          py: `(${w0})*(${t}) + sp.Rational(1,2)*(${al})*(${t})**2`,
        };
      },
    },
    {
      diff: 'easy', sub: 'rot-torque-ang', kinds: ['table', 'triangle', 'bars', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{N}\\cdot\\text{m}\\)', uA: '\\(\\text{N}\\cdot\\text{m}\\)', askE: ['the applied torque', 'the turning torque'], askA: ['عزم الدوران', 'العزم المؤثر'],
      gen(k, fk) {
        const r = roundNice(0.4 + k * 0.1), Fv = 20 + k * 5, s30 = k % 2 === 0, ang = s30 ? 30 : 90, tau = roundNice(r * Fv * (s30 ? 0.5 : 1));
        const fig = fk === 'table' ? T(`Torque #${k}`, `العزم ${k}`, ['r(m)', 'F(N)', 'Angle'], ['ذراع', 'قوة', 'زاوية'], [String(r), String(Fv), `${ang}°`])
          : fk === 'triangle' ? Tr(`Lever #${k}`, `مثلث العزم ${k}`, [[0, 0], [4, 0], [4, 3]], [`r=${r}`, 'perp', `F=${Fv}`], [`${ang}°`, '90°', ''], 1)
          : fk === 'bars' ? B(`Torque #${k}`, `العزم ${k}`, ['r', 'F'], ['الذراع', 'القوة'], [r, Fv]) : {};
        return {
          val: tau, cands: [roundNice(r * Fv, 2), roundNice(Fv / r, 2), roundNice(tau * 2, 2), roundNice(tau + 3, 2)], fig,
          e: [`\\(${Fv}\\text{ N}\\) pulls at \\(${r}\\text{ m}\\) angled \\(${ang}^\\circ\\) to the arm`, `applying \\(${Fv}\\text{ N}\\) at \\(${ang}^\\circ\\) along lever \\(${r}\\text{ m}\\)`, `force \\(${Fv}\\text{ N}\\) acts at radial arm \\(${r}\\text{ m}\\) and angle \\(${ang}^\\circ\\)`, `operator exerts \\(${Fv}\\text{ N}\\) at \\(${ang}^\\circ\\) from \\(${r}\\text{ m}\\) away`],
          a: [`قوة \\(${Fv}\\text{ N}\\) على ذراع \\(${r}\\text{ m}\\) بزاوية \\(${ang}^\\circ\\)`, `تُبذل \\(${Fv}\\text{ N}\\) بزاوية \\(${ang}^\\circ\\) على بُعد \\(${r}\\text{ m}\\)`, `تؤثر \\(${Fv}\\text{ N}\\) عند مسافة \\(${r}\\text{ m}\\) مائلة \\(${ang}^\\circ\\)`, `شد \\(${Fv}\\text{ N}\\) بزاوية \\(${ang}^\\circ\\) على طول \\(${r}\\text{ m}\\)`],
          solE: `\\(\\tau=(${r})(${Fv})\\sin(${ang}^\\circ)=${tau}\\text{ N}\\cdot\\text{m}\\).`, solA: `العزم \\(${tau}\\text{ N}\\cdot\\text{m}\\).`,
          h0: 'Multiply r, F, and sin θ.', h1: 'اضرب الذراع في القوة في جيب الزاوية.', h2: s30 ? 'sin(30°) = 0.5.' : 'sin(90°) = 1.',
          py: `sp.Rational(${Math.round(r * 10)},10)*(${Fv})*${s30 ? 'sp.sin(sp.pi/6)' : '1'}`,
        };
      },
    },
    {
      diff: 'easy', sub: 'rot-inertia-pm', kinds: ['table', 'numberline', 'numberline', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{kg}\\cdot\\text{m}^2\\)', uA: '\\(\\text{kg}\\cdot\\text{m}^2\\)', askE: ['the total rotational inertia', 'the system moment of inertia'], askA: ['عزم القصور الذاتي الكلي', 'القصور الدوراني للنظام'],
      gen(k, fk) {
        const m1 = roundNice(2 + k * 0.5), r1 = roundNice(1 + (k % 2) * 0.5), m2 = roundNice(1.5 + k * 0.5), r2 = roundNice(2 - (k % 2) * 0.5), I = roundNice(m1 * r1 * r1 + m2 * r2 * r2);
        const fig = fk === 'table' ? T(`Masses #${k}`, `كتل ${k}`, ['m1,r1', 'm2,r2'], ['كتلة١', 'كتلة٢'], [`${m1},${r1}`, `${m2},${r2}`])
          : fk === 'numberline' ? Nl(`Axis #${k}`, `محور ${k}`, -3, 3, 1, [{ x: -r1, label: `${m1}kg` }, { x: 0, label: 'Pivot' }, { x: r2, label: `${m2}kg` }], [{ x: -r1, label: `${m1} كغ` }, { x: 0, label: 'محور' }, { x: r2, label: `${m2} كغ` }]) : {};
        return {
          val: I, cands: [roundNice(m1 * r1 + m2 * r2, 2), roundNice((m1 + m2) * (r1 + r2), 2), roundNice(I + 3, 2), roundNice(Math.max(1, I - 2), 2)], fig,
          e: [`light rod holds \\(${m1}\\text{ kg}\\) at \\(${r1}\\text{ m}\\) left and \\(${m2}\\text{ kg}\\) at \\(${r2}\\text{ m}\\) right`, `point masses \\(${m1}\\text{ kg}\\) at \\(${r1}\\text{ m}\\) and \\(${m2}\\text{ kg}\\) at \\(${r2}\\text{ m}\\) spin about center`, `axle supports \\(${m1}\\text{ kg}\\) at radius \\(${r1}\\text{ m}\\) opposite \\(${m2}\\text{ kg}\\) at \\(${r2}\\text{ m}\\)`, `two weights \\(${m1}\\text{ kg}\\) and \\(${m2}\\text{ kg}\\) sit at \\(${r1}\\text{ m}\\) and \\(${r2}\\text{ m}\\) from hinge`],
          a: [`قضيب يحمل \\(${m1}\\text{ kg}\\) عند \\(${r1}\\text{ m}\\) يساراً و\\(${m2}\\text{ kg}\\) عند \\(${r2}\\text{ m}\\) يميناً`, `كتلتان \\(${m1}\\text{ kg}\\) عند \\(${r1}\\text{ m}\\) و\\(${m2}\\text{ kg}\\) عند \\(${r2}\\text{ m}\\) حول محور`, `يدور \\(${m1}\\text{ kg}\\) على بُعد \\(${r1}\\text{ m}\\) مقابل \\(${m2}\\text{ kg}\\) على بُعد \\(${r2}\\text{ m}\\)`, `وزنان \\(${m1}\\text{ kg}\\) و\\(${m2}\\text{ kg}\\) عند نصفي قطرين \\(${r1}\\text{ m}\\) و\\(${r2}\\text{ m}\\)`],
          solE: `\\(I=${m1}(${r1})^2+${m2}(${r2})^2=${I}\\text{ kg}\\cdot\\text{m}^2\\).`, solA: `مجموع \\(mr^2\\) يساوي \\(${I}\\text{ kg}\\cdot\\text{m}^2\\).`,
          h0: 'Square each radius first.', h1: 'ربّع البعد قبل الضرب في الكتلة.', h2: 'Sum m1 r1^2 + m2 r2^2.',
          py: `sp.Rational(${Math.round(m1 * 10)},10)*sp.Rational(${Math.round(r1 * 10)},10)**2 + sp.Rational(${Math.round(m2 * 10)},10)*sp.Rational(${Math.round(r2 * 10)},10)**2`,
        };
      },
    },
    {
      diff: 'easy', sub: 'rot-com-rod', kinds: ['table', 'numberline', 'bars', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{m}\\)', uA: '\\(\\text{m}\\)', askE: ['the center-of-mass coordinate', 'the balance-point position'], askA: ['إحداثي مركز الكتلة', 'موقع نقطة الاتزان'],
      gen(k, fk) {
        const m1 = [3, 4, 2, 6, 3, 5, 4, 7][k], m2 = [7, 6, 8, 4, 5, 5, 16, 13][k], x1 = [0, 0.5, 0, 1.0, 0, 0.5, 0, 1.0][k], x2 = [2.0, 2.5, 3.0, 3.5, 4.0, 3.5, 5.0, 5.0][k], xcm = roundNice((m1 * x1 + m2 * x2) / (m1 + m2));
        const fig = fk === 'table' ? T(`CM #${k}`, `مركز الكتلة ${k}`, ['m1,x1', 'm2,x2'], ['كتلة١', 'كتلة٢'], [`${m1},${x1}`, `${m2},${x2}`])
          : fk === 'numberline' ? Nl(`Coords #${k}`, `المواضع ${k}`, 0, x2 + 1, 1, [{ x: x1, label: `${m1}kg` }, { x: x2, label: `${m2}kg` }], [{ x: x1, label: `${m1} كغ` }, { x: x2, label: `${m2} كغ` }])
          : fk === 'bars' ? B(`Weights #${k}`, `الكتل ${k}`, ['m1', 'm2'], ['أولى', 'ثانية'], [m1, m2]) : {};
        return {
          val: xcm, cands: [roundNice((x1 + x2) / 2, 2), roundNice((m1 * x2 + m2 * x1) / (m1 + m2), 2), roundNice(xcm + 0.5, 2), roundNice(Math.max(0.2, xcm - 0.4), 2)], fig,
          e: [`massless bar carries \\(${m1}\\text{ kg}\\) at \\(${x1}\\text{ m}\\) and \\(${m2}\\text{ kg}\\) at \\(${x2}\\text{ m}\\)`, `blocks \\(${m1}\\text{ kg}\\) and \\(${m2}\\text{ kg}\\) sit at positions \\(${x1}\\text{ m}\\) and \\(${x2}\\text{ m}\\)`, `placing \\(${m1}\\text{ kg}\\) at \\(${x1}\\text{ m}\\) alongside \\(${m2}\\text{ kg}\\) at \\(${x2}\\text{ m}\\)`, `weights \\(${m1}\\text{ kg}\\) and \\(${m2}\\text{ kg}\\) rest along beam at \\(${x1}\\text{ m}\\) and \\(${x2}\\text{ m}\\)`],
          a: [`قضيب خفيف يحمل \\(${m1}\\text{ kg}\\) عند \\(${x1}\\text{ m}\\) و\\(${m2}\\text{ kg}\\) عند \\(${x2}\\text{ m}\\)`, `تستقر \\(${m1}\\text{ kg}\\) و\\(${m2}\\text{ kg}\\) عند \\(${x1}\\text{ m}\\) و\\(${x2}\\text{ m}\\)`, `كتلتان \\(${m1}\\text{ kg}\\) عند \\(${x1}\\text{ m}\\) و\\(${m2}\\text{ kg}\\) عند \\(${x2}\\text{ m}\\)`, `تتوضع \\(${m1}\\text{ kg}\\) في \\(${x1}\\text{ m}\\) و\\(${m2}\\text{ kg}\\) في \\(${x2}\\text{ m}\\)`],
          solE: `\\(x_{\\text{cm}}=\\frac{(${m1})(${x1})+(${m2})(${x2})}{${m1}+${m2}}=${xcm}\\text{ m}\\).`, solA: `المتوسط المرجح \\(${xcm}\\text{ m}\\).`,
          h0: 'Compute m1*x1 + m2*x2.', h1: 'اضرب كل كتلة في موضعها واجمع.', h2: 'Divide by m1 + m2.',
          py: `((${m1})*sp.Rational(${Math.round(x1 * 10)},10) + (${m2})*sp.Rational(${Math.round(x2 * 10)},10)) / ((${m1}) + (${m2}))`,
        };
      },
    },
    {
      diff: 'easy', sub: 'rot-planet-g', kinds: ['table', 'bars', 'circle', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{m/s}^2\\)', uA: '\\(\\text{m/s}^2\\)', askE: ['the surface gravity g', 'the planet surface acceleration'], askA: ['تسارع الجاذبية السطحي', 'شدة الجاذبية على السطح'],
      gen(k, fk) {
        const [Mr, Rr] = [[0.5, 0.5], [2, 2], [4, 2], [1.5, 0.5], [3, 2], [0.8, 0.4], [1.8, 1.5], [0.6, 0.5]][k], gp = roundNice(9.8 * Mr / (Rr * Rr));
        const fig = fk === 'table' ? T(`Planet #${k}`, `الكوكب ${k}`, ['M/M_E', 'R/R_E', 'g_E'], ['كتلة', 'قطر', 'أرض'], [String(Mr), String(Rr), '9.8'])
          : fk === 'bars' ? B(`Ratios #${k}`, `نسب ${k}`, ['M Ratio', 'R Ratio'], ['كتلة', 'قطر'], [Mr, Rr])
          : fk === 'circle' ? Cr(`Planet #${k}`, `الجرم ${k}`, 10, 90, `M=${Mr}M_E`, `R=${Rr}R_E`) : {};
        return {
          val: gp, cands: [roundNice(9.8 * Mr / Rr, 2), roundNice(9.8 * Rr * Rr / Mr, 2), roundNice(gp * 2, 2), roundNice(gp + 4, 2)], fig,
          e: [`exoplanet has mass \\(${Mr}M_E\\) and radius \\(${Rr}R_E\\) (\\(g_E=9.8\\text{ m/s}^2\\))`, `world packs \\(${Mr}\\) Earth masses within \\(${Rr}\\) Earth radii (\\(g_E=9.8\\text{ m/s}^2\\))`, `mass ratio \\(${Mr}\\) and radius ratio \\(${Rr}\\) relative to Earth (\\(g_E=9.8\\text{ m/s}^2\\))`, `spherical planet with \\(M=${Mr}M_E\\) and \\(R=${Rr}R_E\\) (\\(g_E=9.8\\text{ m/s}^2\\))`],
          a: [`كوكب كتلته \\(${Mr}M_E\\) ونصف قطره \\(${Rr}R_E\\) (\\(g_E=9.8\\text{ m/s}^2\\))`, `جرم كتلته \\(${Mr}\\) كتلة الأرض ونصف قطره \\(${Rr}\\) نصف قطرها (\\(g_E=9.8\\text{ m/s}^2\\))`, `نسبة كتلته \\(${Mr}\\) ونصف قطره \\(${Rr}\\) مقارنة بالأرض (\\(g_E=9.8\\text{ m/s}^2\\))`, `كوكب كروي \\(M=${Mr}M_E\\) و\\(R=${Rr}R_E\\) (\\(g_E=9.8\\text{ m/s}^2\\))`],
          solE: `\\(g=9.8\\frac{${Mr}}{(${Rr})^2}=${gp}\\text{ m/s}^2\\).`, solA: `الجاذبية السطحية \\(${gp}\\text{ m/s}^2\\).`,
          h0: 'g scales as M / R^2.', h1: 'تتناسب الجاذبية مع الكتلة على مربع القطر.', h2: 'Multiply 9.8 by M_r / R_r^2.',
          py: `sp.Rational(98,10) * sp.Rational(${Math.round(Mr * 100)},100) / sp.Rational(${Math.round(Rr * 100)},100)**2`,
        };
      },
    },
    {
      diff: 'medium', sub: 'rot-disk-alpha', kinds: ['table', 'circle', 'bars', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{rad/s}^2\\)', uA: '\\(\\text{rad/s}^2\\)', askE: ['the angular acceleration', 'the rotational acceleration α'], askA: ['التسارع الزاوي', 'مقدار التسارع الدوراني'],
      gen(k, fk) {
        const [sE, sA, cN, cD] = [['solid disk', 'قرص مصمت', 1, 2], ['thin hoop', 'حلقة رقيقة', 1, 1], ['solid sphere', 'كرة مصمتة', 2, 5]][k % 3];
        const M = [8, 6, 10, 5, 12, 4, 10, 8][k], R = [0.5, 0.5, 0.4, 0.5, 0.5, 0.5, 0.5, 0.4][k], al = [12, 8, 15, 6, 10, 14, 9, 12.5][k], Fv = roundNice(al * (cN / cD) * M * R);
        const fig = fk === 'table' ? T(`Rotor #${k}`, `الدوار ${k}`, ['Shape', 'M,R', 'F(N)'], ['الشكل', 'كتلة وقطر', 'قوة'], [sE, `${M},${R}`, String(Fv)], [sA, `${M},${R}`, String(Fv)])
          : fk === 'circle' ? Cr(`Rotor #${k}`, `الدوار ${k}`, R * 20, 90, `F=${Fv} N`, `R=${R} m`)
          : fk === 'bars' ? B(`Rotor #${k}`, `معطيات ${k}`, ['M', 'F'], ['كتلة', 'قوة'], [M, Fv]) : {};
        return {
          val: al, cands: [roundNice(Fv / (M * R), 2), roundNice(al * 0.5, 2), roundNice(al * 2, 2), roundNice(al + 3, 2)], fig,
          e: [`tangential \\(${Fv}\\text{ N}\\) pulls rim of ${sE} (\\(I=\\frac{${cN}}{${cD}}MR^2\\), \\(M=${M}\\text{ kg}\\), \\(R=${R}\\text{ m}\\))`, `pulling at \\(${Fv}\\text{ N}\\) on edge of ${sE} (\\(M=${M}\\text{ kg},R=${R}\\text{ m},I=\\frac{${cN}}{${cD}}MR^2\\))`, `rim force \\(${Fv}\\text{ N}\\) spins ${sE} of \\(${M}\\text{ kg}\\) and \\(${R}\\text{ m}\\) (\\(I=\\frac{${cN}}{${cD}}MR^2\\))`, `a ${sE} (\\(I=\\frac{${cN}}{${cD}}MR^2\\), \\(M=${M}\\text{ kg}\\), \\(R=${R}\\text{ m}\\)) feels \\(${Fv}\\text{ N}\\) tangentially`],
          a: [`قوة مماسية \\(${Fv}\\text{ N}\\) على حافة ${sA} (\\(I=\\frac{${cN}}{${cD}}MR^2\\)، \\(M=${M}\\text{ kg}\\), \\(R=${R}\\text{ m}\\))`, `سحب \\(${Fv}\\text{ N}\\) على ${sA} كتلته \\(${M}\\text{ kg}\\) ونصف قطره \\(${R}\\text{ m}\\) (\\(I=\\frac{${cN}}{${cD}}MR^2\\))`, `قوة حافة \\(${Fv}\\text{ N}\\) تدير ${sA} (\\(M=${M}\\text{ kg},R=${R}\\text{ m},I=\\frac{${cN}}{${cD}}MR^2\\))`, `يتأثر ${sA} (\\(I=\\frac{${cN}}{${cD}}MR^2\\), \\(M=${M}\\text{ kg}\\), \\(R=${R}\\text{ m}\\)) بقوة \\(${Fv}\\text{ N}\\)`],
          solE: `\\(\\alpha=\\frac{FR}{(${cN}/${cD})MR^2}=${al}\\text{ rad/s}^2\\).`, solA: `التسارع الزاوي \\(${al}\\text{ rad/s}^2\\).`,
          h0: 'Compute τ = F R and inertia I.', h1: 'احسب العزم وعزم القصور الذاتي.', h2: 'Divide τ by I.',
          py: `(sp.Rational(${Math.round(Fv * 10)},10)*sp.Rational(${Math.round(R * 10)},10)) / (sp.Rational(${cN},${cD})*(${M})*sp.Rational(${Math.round(R * 10)},10)**2)`,
        };
      },
    },
    {
      diff: 'medium', sub: 'rot-ang-mom', kinds: ['table', 'pie', 'bars', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{rad/s}\\)', uA: '\\(\\text{rad/s}\\)', askE: ['the final shared angular speed', 'the coupled spin rate'], askA: ['السرعة الزاوية النهائية', 'معدل الدوران المشترك'],
      gen(k, fk) {
        const [I1, dI, w1] = [[6, 3, 12], [8, 4, 15], [10, 5, 18], [12, 8, 25], [5, 5, 14], [9, 6, 10], [4, 6, 35], [14, 7, 27]][k], wf = roundNice((I1 * w1) / (I1 + dI));
        const fig = fk === 'table' ? T(`Turntable #${k}`, `القرص ${k}`, ['I1', 'dI', 'w1'], ['قصور١', 'مضاف', 'سرعة'], [String(I1), String(dI), String(w1)])
          : fk === 'pie' ? P(`Inertia #${k}`, `القصور ${k}`, [{ label: `Disk ${I1}`, value: I1 }, { label: `Ring ${dI}`, value: dI }], [{ label: `قرص ${I1}`, value: I1 }, { label: `حلقة ${dI}`, value: dI }])
          : fk === 'bars' ? B(`Turntable #${k}`, `القرص ${k}`, ['I1', 'dI', 'w1'], ['قرص', 'حلقة', 'سرعة'], [I1, dI, w1]) : {};
        return {
          val: wf, cands: [roundNice((I1 * w1) / dI, 2), roundNice(w1 * 0.5, 2), wf + 4, Math.max(1, wf - 3)], fig,
          e: [`spinning at \\(${w1}\\text{ rad/s}\\) with \\(I_1=${I1}\\text{ kg}\\cdot\\text{m}^2\\), a resting \\(${dI}\\text{ kg}\\cdot\\text{m}^2\\) ring drops on`, `stationary \\(${dI}\\text{ kg}\\cdot\\text{m}^2\\) collar lands on \\(${I1}\\text{ kg}\\cdot\\text{m}^2\\) platter at \\(${w1}\\text{ rad/s}\\)`, `dropping resting \\(${dI}\\text{ kg}\\cdot\\text{m}^2\\) hoop onto \\(${I1}\\text{ kg}\\cdot\\text{m}^2\\) rotor spinning at \\(${w1}\\text{ rad/s}\\)`, `inertia \\(${I1}\\text{ kg}\\cdot\\text{m}^2\\) at \\(${w1}\\text{ rad/s}\\) gains \\(${dI}\\text{ kg}\\cdot\\text{m}^2\\) from a dropped ring`],
          a: [`يدور بـ \\(${w1}\\text{ rad/s}\\) وقصور \\(${I1}\\text{ kg}\\cdot\\text{m}^2\\) فتسقط عليه حلقة ساكنة \\(${dI}\\text{ kg}\\cdot\\text{m}^2\\)`, `تلتحم حلقة ساكنة \\(${dI}\\text{ kg}\\cdot\\text{m}^2\\) بقرص قصوره \\(${I1}\\text{ kg}\\cdot\\text{m}^2\\) وسرعته \\(${w1}\\text{ rad/s}\\)`, `يسقط طوق ساكن \\(${dI}\\text{ kg}\\cdot\\text{m}^2\\) على دوار \\(${I1}\\text{ kg}\\cdot\\text{m}^2\\) يدور بـ \\(${w1}\\text{ rad/s}\\)`, `يزداد القصور \\(${I1}\\text{ kg}\\cdot\\text{m}^2\\) عند \\(${w1}\\text{ rad/s}\\) بمقدار \\(${dI}\\text{ kg}\\cdot\\text{m}^2\\) بعد سقوط حلقة`],
          solE: `\\(\\omega_f=\\frac{${I1}(${w1})}{${I1}+${dI}}=${wf}\\text{ rad/s}\\).`, solA: `بحفظ الزخم الزاوي تنتج \\(${wf}\\text{ rad/s}\\).`,
          h0: 'Conserve angular momentum L = I ω.', h1: 'الزخم الزاوي الكلي محفوظ.', h2: 'Divide I1*w1 by I1 + dI.',
          py: `sp.Rational((${I1})*(${w1}), (${I1}) + (${dI}))`,
        };
      },
    },
    {
      diff: 'medium', sub: 'rot-airtrack', kinds: ['table', 'bars', 'pie', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{N}\\)', uA: 'نيوتن', askE: ['the connecting cord tension', 'the pulling tension force'], askA: ['قوة الشد في الخيط', 'مقدار الشد في الحبل'],
      gen(k, fk) {
        const [m1, m2] = [[4, 1], [7, 3], [6, 4], [5, 2], [9, 5], [11, 3], [8, 2], [3, 2]][k], T_ = roundNice((m1 * m2 * 9.8) / (m1 + m2));
        const fig = fk === 'table' ? T(`Air-Track #${k}`, `العربة ${k}`, ['m1', 'm2', 'g'], ['عربة', 'ثقل', 'جاذبية'], [String(m1), String(m2), '9.8'])
          : fk === 'bars' ? B(`Masses #${k}`, `الكتلتان ${k}`, ['m1', 'm2'], ['عربة', 'ثقل'], [m1, m2])
          : fk === 'pie' ? P(`Mass Split #${k}`, `الكتلة ${k}`, [{ label: `m1 ${m1}kg`, value: m1 }, { label: `m2 ${m2}kg`, value: m2 }], [{ label: `عربة ${m1} كغ`, value: m1 }, { label: `ثقل ${m2} كغ`, value: m2 }]) : {};
        return {
          val: T_, cands: [roundNice(m2 * 9.8, 2), roundNice((m2 * 9.8) / (m1 + m2), 2), roundNice(T_ + 4.9, 2), roundNice(Math.max(1, T_ - 3), 2)], fig,
          e: [`smooth \\(${m1}\\text{ kg}\\) glider is pulled by hanging \\(${m2}\\text{ kg}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `suspended \\(${m2}\\text{ kg}\\) accelerates frictionless \\(${m1}\\text{ kg}\\) cart (\\(g=9.8\\text{ m/s}^2\\))`, `coupled over pulley, level \\(${m1}\\text{ kg}\\) sled accelerates with falling \\(${m2}\\text{ kg}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `hanging \\(${m2}\\text{ kg}\\) weight tows horizontal \\(${m1}\\text{ kg}\\) glider smoothly (\\(g=9.8\\text{ m/s}^2\\))`],
          a: [`عربة ملساء \\(${m1}\\text{ kg}\\) يسحبها ثقل معلق \\(${m2}\\text{ kg}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `ثقل معلق \\(${m2}\\text{ kg}\\) يسرّع عربة أفقية \\(${m1}\\text{ kg}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `منزلقة أفقية \\(${m1}\\text{ kg}\\) مربوطة بثقل هابط \\(${m2}\\text{ kg}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `يجر ثقل \\(${m2}\\text{ kg}\\) عربة ملساء \\(${m1}\\text{ kg}\\) أفقياً (\\(g=9.8\\text{ m/s}^2\\))`],
          solE: `\\(T=m_1\\frac{m_2 g}{m_1+m_2}=${T_}\\text{ N}\\).`, solA: `الشد يساوي \\(${T_}\\) نيوتن.`,
          h0: 'Find system a = m2*g / (m1 + m2).', h1: 'احسب التسارع المشترك أولاً.', h2: 'Apply T = m1 * a.',
          py: `(${m1})*(${m2})*sp.Rational(98,10) / ((${m1}) + (${m2}))`,
        };
      },
    },
    {
      diff: 'medium', sub: 'rot-ramp-fric', kinds: ['table', 'triangle', 'bars', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{m/s}^2\\)', uA: '\\(\\text{m/s}^2\\)', askE: ['the downslope sliding acceleration', 'the net ramp acceleration'], askA: ['التسارع الهابط على المنحدر', 'تسارع الانزلاق الصافي'],
      gen(k, fk) {
        const mu = [0.25, 0.50, 0.30, 0.40, 0.15, 0.20, 0.35, 0.45][k], sc = [1, 2, 1.5, 2.5, 1, 2, 3, 1.5][k], H_ = 3 * sc, B_ = 4 * sc, L_ = 5 * sc, a = roundNice(9.8 * (0.6 - 0.8 * mu));
        const fig = fk === 'table' ? T(`Ramp #${k}`, `المنحدر ${k}`, ['H', 'Base', 'mu_k'], ['ارتفاع', 'قاعدة', 'احتكاك'], [String(H_), String(B_), String(mu)])
          : fk === 'triangle' ? Tr(`Ramp #${k}`, `مثلث ${k}`, [[0, 0], [B_, 0], [B_, H_]], [`${B_}m`, `${H_}m`, `${L_}m`], ['', '90°', ''], 1)
          : fk === 'bars' ? B(`Ramp #${k}`, `أبعاد ${k}`, ['Base', 'Height', 'Slope'], ['قاعدة', 'ارتفاع', 'وتر'], [B_, H_, L_]) : {};
        return {
          val: a, cands: [roundNice(9.8 * 0.6, 2), roundNice(9.8 * 0.8 * mu, 2), roundNice(a + 1.5, 2), roundNice(Math.max(0.5, a - 1), 2)], fig,
          e: [`sliding down 3-4-5 slope (\\(${H_}\\text{ m}\\) high, \\(${B_}\\text{ m}\\) base, \\(${L_}\\text{ m}\\) long) with \\(\\mu_k=${mu}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `descending ramp rising \\(${H_}\\text{ m}\\) over \\(${B_}\\text{ m}\\) (hypotenuse \\(${L_}\\text{ m}\\)) with \\(\\mu_k=${mu}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `moving down \\(${L_}\\text{ m}\\) plane of height \\(${H_}\\text{ m}\\) and base \\(${B_}\\text{ m}\\) where \\(\\mu_k=${mu}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `block slides down incline (\\(${H_}\\text{ m}\\) rise, \\(${B_}\\text{ m}\\) run, \\(${L_}\\text{ m}\\) slope) with \\(\\mu_k=${mu}\\) (\\(g=9.8\\text{ m/s}^2\\))`],
          a: [`ينزلق على منحدر (ارتفاع \\(${H_}\\text{ m}\\)، قاعدة \\(${B_}\\text{ m}\\)، طول \\(${L_}\\text{ m}\\)) بمعامل \\(\\mu_k=${mu}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `يهبط سطحاً يرتفع \\(${H_}\\text{ m}\\) فوق \\(${B_}\\text{ m}\\) ووتره \\(${L_}\\text{ m}\\) بمعامل \\(${mu}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `يتحرك أسفل مستوى \\(${L_}\\text{ m}\\) ارتفاعه \\(${H_}\\text{ m}\\) وقاعدته \\(${B_}\\text{ m}\\) باحتكاك \\(${mu}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `انزلاق هابط على منحدر قائم (\\(${H_}\\text{ m}\\)، \\(${B_}\\text{ m}\\)، \\(${L_}\\text{ m}\\)) بمعامل \\(${mu}\\) (\\(g=9.8\\text{ m/s}^2\\))`],
          solE: `\\(a=9.8(0.6-0.8\\times${mu})=${a}\\text{ m/s}^2\\).`, solA: `التسارع الصافي \\(${a}\\text{ m/s}^2\\).`,
          h0: 'Use sin θ = 3/5 and cos θ = 4/5.', h1: 'استخدم جيب 0.6 وجيب تمام 0.8.', h2: 'Compute g (sin θ - μ_k cos θ).',
          py: `sp.Rational(98,10)*(sp.Rational(3,5) - sp.Rational(${Math.round(mu * 100)},100)*sp.Rational(4,5))`,
        };
      },
    },
    {
      diff: 'medium', sub: 'rot-loop-bottom', kinds: ['table', 'circle', 'circle', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{N}\\)', uA: 'نيوتن', askE: ['the upward normal force at bottom', 'the bottom support force'], askA: ['القوة العمودية في القاع', 'رد الفعل عند أدنى نقطة'],
      gen(k, fk) {
        const m = [50, 60, 40, 75, 55, 45, 80, 65][k], r = [10, 8, 12, 9, 10, 16, 15, 12][k], v = [14, 12, 12, 15, 12, 16, 15, 18][k], fn = roundNice(m * (9.8 + (v * v) / r));
        const fig = fk === 'table' ? T(`Loop Dip #${k}`, `القاع ${k}`, ['m(kg)', 'r(m)', 'v'], ['كتلة', 'قطر', 'سرعة'], [String(m), String(r), String(v)])
          : fk === 'circle' ? Cr(`Dip #${k}`, `قاع ${k}`, r, 90, `v=${v} m/s`, `r=${r} m`) : {};
        return {
          val: fn, cands: [roundNice(m * ((v * v) / r - 9.8), 1), roundNice(m * (v * v) / r, 1), roundNice(m * 9.8, 1), roundNice(fn + 200, 1)], fig,
          e: [`\\(${m}\\text{ kg}\\) unit passes bottom of \\(${r}\\text{ m}\\) loop at \\(${v}\\text{ m/s}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `crossing lowest arc of radius \\(${r}\\text{ m}\\) at \\(${v}\\text{ m/s}\\) with mass \\(${m}\\text{ kg}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `at bottom trough of \\(${r}\\text{ m}\\) vertical circle, \\(${m}\\text{ kg}\\) moves at \\(${v}\\text{ m/s}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `carrying \\(${m}\\text{ kg}\\) at \\(${v}\\text{ m/s}\\) through lowest point of \\(${r}\\text{ m}\\) loop (\\(g=9.8\\text{ m/s}^2\\))`],
          a: [`تعبر \\(${m}\\text{ kg}\\) قاع حلقة \\(${r}\\text{ m}\\) بسرعة \\(${v}\\text{ m/s}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `تجتاز أدنى نقطة بقوس \\(${r}\\text{ m}\\) بـ \\(${v}\\text{ m/s}\\) وبكتلة \\(${m}\\text{ kg}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `عند قاع دائرة رأسية \\(${r}\\text{ m}\\) تتحرك \\(${m}\\text{ kg}\\) بسرعة \\(${v}\\text{ m/s}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `تمر كتلة \\(${m}\\text{ kg}\\) بسرعة \\(${v}\\text{ m/s}\\) في أدنى موضع لحلقة \\(${r}\\text{ m}\\) (\\(g=9.8\\text{ m/s}^2\\))`],
          solE: `\\(F_N=${m}(9.8+\\frac{${v}^2}{${r}})=${fn}\\text{ N}\\).`, solA: `القوة العمودية \\(${fn}\\) نيوتن.`,
          h0: 'Bottom F_N = weight + centripetal.', h1: 'القوة العمودية تساوي الوزن + المركزية.', h2: 'Compute m(g + v²/r).',
          py: `(${m})*(sp.Rational(98,10) + sp.Rational((${v})**2, ${r}))`,
        };
      },
    },
    {
      diff: 'hard', sub: 'rot-ke-loss', kinds: ['table', 'pie', 'bars', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{J}\\)', uA: 'جول', askE: ['the rotational energy dissipated', 'the kinetic energy lost to heat'], askA: ['الطاقة الدورانية المفقودة', 'الفاقد الحراري للالتحام'],
      gen(k, fk) {
        const [I1, I2, w1] = [[6, 3, 12], [8, 4, 15], [10, 5, 12], [12, 8, 15], [5, 5, 14], [9, 6, 10], [4, 6, 15], [14, 7, 12]][k];
        const wf = (I1 * w1) / (I1 + I2), dK = roundNice(0.5 * I1 * w1 * w1 - 0.5 * (I1 + I2) * wf * wf);
        const fig = fk === 'table' ? T(`Coupling #${k}`, `الالتحام ${k}`, ['I1', 'I2', 'w1'], ['قصور١', 'قصور٢', 'سرعة'], [String(I1), String(I2), String(w1)])
          : fk === 'pie' ? P(`Inertias #${k}`, `القصور ${k}`, [{ label: `Rotor ${I1}`, value: I1 }, { label: `Clutch ${I2}`, value: I2 }], [{ label: `دوار ${I1}`, value: I1 }, { label: `قابض ${I2}`, value: I2 }])
          : fk === 'bars' ? B(`Coupling #${k}`, `الالتحام ${k}`, ['I1', 'I2', 'w1'], ['قصور١', 'قصور٢', 'سرعة'], [I1, I2, w1]) : {};
        return {
          val: dK, cands: [roundNice(0.5 * I1 * w1 * w1, 1), roundNice(0.5 * (I1 + I2) * wf * wf, 1), dK + 40, Math.max(10, dK - 40)], fig,
          e: [`rotor \\(I_1=${I1}\\text{ kg}\\cdot\\text{m}^2\\) at \\(${w1}\\text{ rad/s}\\) catches resting \\(I_2=${I2}\\text{ kg}\\cdot\\text{m}^2\\) disk`, `dropping stationary \\(${I2}\\text{ kg}\\cdot\\text{m}^2\\) ring onto \\(${I1}\\text{ kg}\\cdot\\text{m}^2\\) flywheel at \\(${w1}\\text{ rad/s}\\)`, `spinning \\(${I1}\\text{ kg}\\cdot\\text{m}^2\\) platter at \\(${w1}\\text{ rad/s}\\) locks onto resting \\(${I2}\\text{ kg}\\cdot\\text{m}^2\\) clutch`, `stationary \\(${I2}\\text{ kg}\\cdot\\text{m}^2\\) wheel couples onto \\(${I1}\\text{ kg}\\cdot\\text{m}^2\\) spinner initially at \\(${w1}\\text{ rad/s}\\)`],
          a: [`يلتحم قرص ساكن \\(${I2}\\text{ kg}\\cdot\\text{m}^2\\) بدوار \\(${I1}\\text{ kg}\\cdot\\text{m}^2\\) يدور بـ \\(${w1}\\text{ rad/s}\\)`, `تسقط حلقة ساكنة \\(${I2}\\text{ kg}\\cdot\\text{m}^2\\) على دولاب \\(${I1}\\text{ kg}\\cdot\\text{m}^2\\) سرعته \\(${w1}\\text{ rad/s}\\)`, `يتعشق قابض ساكن \\(${I2}\\text{ kg}\\cdot\\text{m}^2\\) بقرص \\(${I1}\\text{ kg}\\cdot\\text{m}^2\\) عند \\(${w1}\\text{ rad/s}\\)`, `تتصل عجلة ساكنة \\(${I2}\\text{ kg}\\cdot\\text{m}^2\\) بدوار \\(${I1}\\text{ kg}\\cdot\\text{m}^2\\) سرعته الأولية \\(${w1}\\text{ rad/s}\\)`],
          solE: `\\(\\omega_f=${wf}\\); \\(\\Delta K=0.5(${I1})(${w1}^2)-0.5(${I1}+${I2})(${wf}^2)=${dK}\\text{ J}\\).`, solA: `الطاقة المبددة \\(${dK}\\) جول.`,
          h0: 'Find wf via L conservation.', h1: 'احسب السرعة النهائية من حفظ الزخم الزاوي.', h2: 'Subtract final K from initial K.',
          py: `sp.Rational(1,2)*(${I1})*(${w1})**2 - sp.Rational(1,2)*((${I1})+(${I2}))*sp.Rational((${I1})*(${w1}), (${I1})+(${I2}))**2`,
        };
      },
    },
    {
      diff: 'hard', sub: 'rot-loop-crest', kinds: ['table', 'circle', 'circle', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{m/s}\\)', uA: '\\(\\text{m/s}\\)', askE: ['the minimum crest speed', 'the critical top speed'], askA: ['أدنى سرعة عند القمة', 'السرعة الحرجة في الأعلى'],
      gen(k, fk) {
        const [r, vmin] = [[3.2, 5.6], [5.0, 7.0], [7.2, 8.4], [12.8, 11.2], [16.2, 12.6], [20.0, 14.0], [45.0, 21.0], [80.0, 28.0]][k];
        const fig = fk === 'table' ? T(`Crest #${k}`, `القمة ${k}`, ['r(m)', 'g', 'F_N'], ['قطر', 'جاذبية', 'عمودية'], [String(r), '9.8', '0'])
          : fk === 'circle' ? Cr(`Crest #${k}`, `القمة ${k}`, r, 90, 'F_N=0', `r=${r} m`) : {};
        return {
          val: vmin, cands: [roundNice(vmin * 2, 1), roundNice(Math.sqrt(2) * vmin, 1), roundNice(9.8 * r, 1), roundNice(vmin + 2.4, 1)], fig,
          e: [`passing inverted crest of \\(${r}\\text{ m}\\) vertical loop (\\(g=9.8\\text{ m/s}^2\\))`, `barely keeping contact at top of \\(${r}\\text{ m}\\) circle (\\(g=9.8\\text{ m/s}^2\\))`, `gliding upside down past apex of \\(${r}\\text{ m}\\) loop (\\(g=9.8\\text{ m/s}^2\\))`, `clearing highest point of \\(${r}\\text{ m}\\) vertical circle without falling (\\(g=9.8\\text{ m/s}^2\\))`],
          a: [`يعبر قمة حلقة رأسية \\(${r}\\text{ m}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `يحافظ على التلامس عند قمة دائرة \\(${r}\\text{ m}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `يمر مقلوباً بذروة حلقة \\(${r}\\text{ m}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `يجتاز أعلى نقطة في دائرة عمودية \\(${r}\\text{ m}\\) دون انفصال (\\(g=9.8\\text{ m/s}^2\\))`],
          solE: `At \\(F_N=0\\), \\(v_{\\min}=\\sqrt{9.8(${r})}=${vmin}\\text{ m/s}\\).`, solA: `أدنى سرعة \\(${vmin}\\text{ m/s}\\).`,
          h0: 'Normal force vanishes at threshold.', h1: 'تنعدم القوة العمودية عند أدنى سرعة.', h2: 'Set mg = mv²/r.',
          py: `sp.sqrt(sp.Rational(98,10)*sp.Rational(${Math.round(r * 10)},10))`,
        };
      },
    },
    {
      diff: 'hard', sub: 'rot-roll-race', kinds: ['table', 'triangle', 'bars', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{m/s}\\)', uA: '\\(\\text{m/s}\\)', askE: ['the bottom linear speed', 'the base translational speed'], askA: ['السرعة الخطية عند الأسفل', 'السرعة عند القاعدة'],
      gen(k, fk) {
        const [sE, sA, cN, cD, h, v] = [['solid sphere', 'كرة مصمتة', 2, 5, 2.24, 5.6], ['solid cylinder', 'أسطوانة مصمتة', 1, 2, 3.75, 7.0], ['thin hoop', 'حلقة رقيقة', 1, 1, 7.2, 8.4], ['solid sphere', 'كرة مصمتة', 2, 5, 8.96, 11.2], ['solid disk', 'قرص مصمت', 1, 2, 15.0, 14.0], ['thin hoop', 'حلقة رقيقة', 1, 1, 16.2, 12.6], ['solid sphere', 'كرة مصمتة', 2, 5, 0.56, 2.8], ['solid cylinder', 'أسطوانة مصمتة', 1, 2, 21.6, 16.8]][k];
        const fig = fk === 'table' ? T(`Roll #${k}`, `تدحرج ${k}`, ['Body', 'c', 'h(m)'], ['الجسم', 'معامل', 'ارتفاع'], [sE, `${cN}/${cD}`, String(h)], [sA, `${cN}/${cD}`, String(h)])
          : fk === 'triangle' ? Tr(`Ramp #${k}`, `منحدر ${k}`, [[0, 0], [8, 0], [8, 5]], ['Base', `h=${h}m`, 'Slope'], ['', '90°', ''], 1)
          : fk === 'bars' ? B(`Roll #${k}`, `تدحرج ${k}`, ['h', 'c'], ['ارتفاع', 'معامل'], [h, roundNice(cN / cD, 2)]) : {};
        return {
          val: v, cands: [roundNice(Math.sqrt(2 * 9.8 * h), 2), roundNice(v * 0.5, 2), roundNice(v + 2.2, 2), roundNice(Math.max(1, v - 1.4), 2)], fig,
          e: [`a ${sE} (\\(I=\\frac{${cN}}{${cD}}MR^2\\)) rolls without slip from rest down \\(${h}\\text{ m}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `descending \\(${h}\\text{ m}\\) without slipping from rest, a ${sE} has \\(I=\\frac{${cN}}{${cD}}MR^2\\) (\\(g=9.8\\text{ m/s}^2\\))`, `released from rest at height \\(${h}\\text{ m}\\), a ${sE} (\\(I=\\frac{${cN}}{${cD}}MR^2\\)) rolls purely (\\(g=9.8\\text{ m/s}^2\\))`, `rolling smoothly from rest down vertical drop \\(${h}\\text{ m}\\), a ${sE} obeys \\(I=\\frac{${cN}}{${cD}}MR^2\\) (\\(g=9.8\\text{ m/s}^2\\))`],
          a: [`تتدحرج ${sA} (\\(I=\\frac{${cN}}{${cD}}MR^2\\)) من السكون من ارتفاع \\(${h}\\text{ m}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `تهبط ${sA} (\\(I=\\frac{${cN}}{${cD}}MR^2\\)) من السكون \\(${h}\\text{ m}\\) دون انزلاق (\\(g=9.8\\text{ m/s}^2\\))`, `ينطلق من السكون عند \\(${h}\\text{ m}\\) جسم (${sA}) بعزم \\(\\frac{${cN}}{${cD}}MR^2\\) (\\(g=9.8\\text{ m/s}^2\\))`, `يتدحرج من السكون مسافة رأسية \\(${h}\\text{ m}\\) جسم ${sA} (\\(I=\\frac{${cN}}{${cD}}MR^2\\)، \\(g=9.8\\text{ m/s}^2\\))`],
          solE: `\\(v=\\sqrt{\\frac{2(9.8)(${h})}{1+${cN}/${cD}}}=${v}\\text{ m/s}\\).`, solA: `السرعة الخطية \\(${v}\\text{ m/s}\\).`,
          h0: 'Equate mgh to ½mv² + ½Iω².', h1: 'ساوِ طاقة الوضع بمجموع الطاقتين.', h2: 'Substitute ω = v/R.',
          py: `sp.sqrt(2*sp.Rational(98,10)*sp.Rational(${Math.round(h * 100)},100) / (1 + sp.Rational(${cN},${cD})))`,
        };
      },
    },
    {
      diff: 'hard', sub: 'rot-static-beam', kinds: ['table', 'numberline', 'bars', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{N}\\)', uA: 'نيوتن', askE: ['the upward force at Pier B', 'the right-end scale reading'], askA: ['رد الفعل عند الدعامة ب', 'قراءة الميزان الأيمن'],
      gen(k, fk) {
        const L = [4, 5, 8, 10, 4, 5, 8, 10][k], mb = [20, 30, 40, 50, 24, 40, 32, 60][k], mL = [30, 40, 60, 80, 36, 50, 48, 70][k], x = [3, 4, 6, 7, 3, 3, 5, 8][k];
        const FB = roundNice(((mb * (L / 2) + mL * x) * 9.8) / L);
        const fig = fk === 'table' ? T(`Beam #${k}`, `عارضة ${k}`, ['L', 'Beam', 'Load'], ['طول', 'عارضة', 'حمل'], [String(L), String(mb), `${mL} at ${x}m`], [String(L), String(mb), `${mL} عند ${x}م`])
          : fk === 'numberline' ? Nl(`Beam #${k}`, `العارضة ${k}`, 0, L, 1, [{ x: 0, label: 'A' }, { x: L / 2, label: 'CM' }, { x, label: 'Load' }, { x: L, label: 'B' }], [{ x: 0, label: 'أ' }, { x: L / 2, label: 'مركز' }, { x, label: 'حمل' }, { x: L, label: 'ب' }])
          : fk === 'bars' ? B(`Beam #${k}`, `الكتل ${k}`, ['Beam', 'Load'], ['عارضة', 'حمل'], [mb, mL]) : {};
        return {
          val: FB, cands: [roundNice((mb + mL) * 9.8 * 0.5, 1), roundNice((mb + mL) * 9.8 - FB, 1), roundNice(FB + 49, 1), roundNice(Math.max(10, FB - 49), 1)], fig,
          e: [`uniform \\(${mb}\\text{ kg}\\) beam (\\(L=${L}\\text{ m}\\)) spans A to B with \\(${mL}\\text{ kg}\\) at \\(x=${x}\\text{ m}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `on end piers \\(${L}\\text{ m}\\) apart, \\(${mb}\\text{ kg}\\) plank holds \\(${mL}\\text{ kg}\\) at \\(${x}\\text{ m}\\) from A (\\(g=9.8\\text{ m/s}^2\\))`, `uniform \\(${mb}\\text{ kg}\\) girder of length \\(${L}\\text{ m}\\) supports \\(${mL}\\text{ kg}\\) positioned \\(${x}\\text{ m}\\) from A (\\(g=9.8\\text{ m/s}^2\\))`, `\\(${mb}\\text{ kg}\\) bridge spanning \\(${L}\\text{ m}\\) between A and B carries \\(${mL}\\text{ kg}\\) at \\(${x}\\text{ m}\\) from A (\\(g=9.8\\text{ m/s}^2\\))`],
          a: [`عارضة منتظمة \\(${mb}\\text{ kg}\\) طولها \\(${L}\\text{ m}\\) تحمل \\(${mL}\\text{ kg}\\) عند \\(${x}\\text{ m}\\) من أ (\\(g=9.8\\text{ m/s}^2\\))`, `لوح \\(${mb}\\text{ kg}\\) يمتد \\(${L}\\text{ m}\\) بين دعامتين وعليه \\(${mL}\\text{ kg}\\) على بُعد \\(${x}\\text{ m}\\) (\\(g=9.8\\text{ m/s}^2\\))`, `جسر منتظم \\(${mb}\\text{ kg}\\) بطول \\(${L}\\text{ m}\\) يحمل \\(${mL}\\text{ kg}\\) عند \\(${x}\\text{ m}\\) من اليسار (\\(g=9.8\\text{ m/s}^2\\))`, `عارضة \\(${mb}\\text{ kg}\\) بطول \\(${L}\\text{ m}\\) تسند \\(${mL}\\text{ kg}\\) على مسافة \\(${x}\\text{ m}\\) من أ (\\(g=9.8\\text{ m/s}^2\\))`],
          solE: `\\(F_B=\\frac{[${mb}(${L / 2})+${mL}(${x})](9.8)}{${L}}=${FB}\\text{ N}\\).`, solA: `رد الفعل \\(${FB}\\) نيوتن.`,
          h0: 'Take torques around Pier A.', h1: 'اختر الدعامة اليسرى محوراً للعزوم.', h2: 'Balance weights at L/2 and x.',
          py: `((${mb})*sp.Rational(${L},2) + (${mL})*(${x}))*sp.Rational(98,10) / (${L})`,
        };
      },
    },
    {
      diff: 'hard', sub: 'rot-orbit-vel', kinds: ['table', 'circle', 'bars', 'none', 'none', 'none', 'none', 'none'],
      uE: '\\(\\text{km/s}\\)', uA: '\\(\\text{km/s}\\)', askE: ['the new orbital speed', 'the scaled orbital velocity'], askA: ['السرعة المدارية الجديدة', 'السرعة المدارية الناتجة'],
      gen(k, fk) {
        const [v1, mN, mD, rN, rD] = [[12, 4, 1, 1, 1], [18, 1, 1, 4, 1], [10, 9, 1, 1, 1], [24, 1, 1, 9, 1], [14, 9, 1, 4, 1], [15, 4, 1, 9, 1], [8, 25, 1, 4, 1], [16, 1, 4, 1, 16]][k];
        const mS = mD === 1 ? `${mN}` : `${mN}/${mD}`, rS = rD === 1 ? `${rN}` : `${rN}/${rD}`, v2 = roundNice(v1 * Math.sqrt((mN / mD) / (rN / rD)));
        const fig = fk === 'table' ? T(`Orbit #${k}`, `المدار ${k}`, ['v1', 'M Factor', 'r Factor'], ['مرجعية', 'كتلة', 'قطر'], [String(v1), mS, rS])
          : fk === 'circle' ? Cr(`Orbit #${k}`, `المدار ${k}`, 10, 120, `v1=${v1}`, `r=${rS}r1`)
          : fk === 'bars' ? B(`Orbit #${k}`, `النسب ${k}`, ['M', 'r'], ['كتلة', 'قطر'], [roundNice(mN / mD, 3), roundNice(rN / rD, 3)]) : {};
        return {
          val: v2, cands: [roundNice(v1 * (mN / mD) / (rN / rD), 2), roundNice(v1 * Math.sqrt((rN / rD) / (mN / mD)), 2), v2 + 5, Math.max(2, v2 - 4)], fig,
          e: [`baseline orbit circles \\(M\\) at \\(r\\) at \\(${v1}\\text{ km/s}\\); probe orbits \\(${mS}M\\) at \\(${rS}r\\)`, `scaling from \\(${v1}\\text{ km/s}\\) at \\((M,r)\\) to central mass \\(${mS}M\\) and radius \\(${rS}r\\)`, `given \\(${v1}\\text{ km/s}\\) around \\((M,r)\\), target system has \\(${mS}M\\) and radius \\(${rS}r\\)`, `compared to \\(${v1}\\text{ km/s}\\) at \\((M,r)\\), second satellite circles \\(${mS}M\\) at \\(${rS}r\\)`],
          a: [`مدار مرجعي حول \\(M\\) عند \\(r\\) بـ \\(${v1}\\text{ km/s}\\) وآخر حول \\(${mS}M\\) عند \\(${rS}r\\)`, `انطلاقاً من \\(${v1}\\text{ km/s}\\) عند \\((M,r)\\)، يدور حول \\(${mS}M\\) بنصف قطر \\(${rS}r\\)`, `بمقارنة \\(${v1}\\text{ km/s}\\) عند \\((M,r)\\)، الكتلة الجديدة \\(${mS}M\\) والقطر \\(${rS}r\\)`, `مقارنة بسرعة \\(${v1}\\text{ km/s}\\) حول \\((M,r)\\)، المدار الجديد حول \\(${mS}M\\) عند \\(${rS}r\\)`],
          solE: `\\(v_2=${v1}\\sqrt{\\frac{${mS}}{${rS}}}=${v2}\\text{ km/s}\\).`, solA: `السرعة المدارية \\(${v2}\\text{ km/s}\\).`,
          h0: 'Equate GMm/r² to mv²/r.', h1: 'ساوِ الجذب العام بالقوة المركزية.', h2: 'v scales as sqrt(M/r).',
          py: `(${v1}) * sp.sqrt(sp.Rational(${mN},${mD}) / sp.Rational(${rN},${rD}))`,
        };
      },
    },
  ];
  runFamilies(out, ACTORS_CH2, fams);

  const concepts = C([
    ['easy', 'Which rolls down an incline FIRST from rest without slipping: solid sphere, disk, or thin hoop?', 'أي جسم يصل أسفل منحدر أولاً دون انزلاق: كرة أم قرص أم حلقة؟', 'Solid sphere (lowest factor 2/5)', 'الكرة المصمتة لصغر معامل قصورها', 'Thin hoop', 'الحلقة الرقيقة', 'Solid disk', 'القرص المصمت', 'All tie', 'تصل معاً', 'Lowest c in I=cMR² leaves more KE for translation.', 'المعامل الأصغر يستهلك طاقة دورانية أقل.', 'Compare 2/5, 1/2, 1.', 'قارن معاملات القصور.', 'Lower c = faster.'],
    ['easy', 'What happens to a spinning skater’s angular speed when pulling arms inward?', 'ماذا يحدث للسرعة الزاوية لمتزلج عندما يضم ذراعيه؟', 'Increases as I drops', 'تزداد لنقصان القصور', 'Decreases', 'تقل', 'Stays fixed', 'تثبت', 'Momentum doubles', 'يتضاعف الزخم', 'Conserved L=Iω raises ω when I falls.', 'حفظ الزخم يرفع السرعة عند نقص القصور.', 'Link arms to lower I.', 'ضم الذراعين يقلل القصور.', 'L = Iω constant.'],
    ['easy', 'At what angle between lever arm r and force F does torque peak?', 'عند أي زاوية بين الذراع والقوة يبلغ العزم أقصاه؟', '90° (perpendicular)', '٩٠° (عمودية)', '0°', '٠°', '30°', '٣٠°', '45°', '٤٥°', 'τ = rF sin θ peaks at sin 90° = 1.', 'يبلغ الجيب أقصاه عند الزاوية القائمة.', 'Maximize sin θ.', 'متى يبلغ الجيب ١؟', 'sin 90° = 1.'],
    ['easy', 'What force provides centripetal pull for a satellite in circular orbit?', 'ما القوة المسببة للجذب المركزي لقمر صناعي في مداره؟', 'Gravity toward Earth center', 'الجاذبية نحو مركز الأرض', 'Centrifugal push', 'قوة طاردة', 'Air drag', 'مقاومة الهواء', 'Magnetism', 'مغناطيسية', 'Gravity supplies the inward radial acceleration.', 'الجاذبية هي القوة الحقيقية نحو المركز.', 'Identify inward pull.', 'ما القوة الجاذبة للمركز؟', 'Gravity acts inward.'],
    ['easy', 'In an elevator accelerating up at 3 m/s², how does apparent weight compare to mg?', 'في مصعد يتسارع صعوداً بـ ٣ م/ث²، كيف يقارن الوزن الظاهري بالحقيقي؟', 'Exceeds mg: F_N = m(g+a)', 'أكبر من الوزن الحقيقي', 'Less than mg', 'أقل منه', 'Zero', 'صفر', 'Equal to mg', 'مساوٍ تماماً', 'Upward F_N−mg = ma > 0 requires F_N > mg.', 'التسارع للأعلى يتطلب قوة عمودية أكبر.', 'Write F_N − mg = ma.', 'اكتب معادلة الصعود.', 'Upward a raises F_N.'],
    ['easy', 'Which SI unit measures rotational inertia I?', 'ما الوحدة الدولية لعزم القصور الذاتي؟', 'kg·m²', 'كغ·م² (\\(\\text{kg}\\cdot\\text{m}^2\\))', 'N·m', 'نيوتن·متر', 'kg·m/s', 'كغ·م/ث', 'rad/s²', 'راديان/ث²', 'Summing mr² yields mass × distance².', 'مجموع الكتلة في مربع البعد وحدته \\(\\text{kg}\\cdot\\text{m}^2\\).', 'Inspect I = Σmr².', 'تأمل وحدات \\(mr^2\\).', 'kg × m².'],
    ['easy', 'When a block rests stationary on a ramp, what balances mg sin θ?', 'عند سكون صندوق على منحدر، ما الذي يعادل مركبة وزنه الموازية؟', 'Upslope static friction', 'الاحتكاك السكوني للأعلى', 'Normal force', 'العمودية', 'Kinetic friction', 'احتكاك حركي', 'Tension', 'الشد', 'Along-ramp equilibrium balances mg sin θ with static friction.', 'الاتزان الموازي يعادلها بالاحتكاك السكوني.', 'Resolve along ramp.', 'حلل بموازاة السطح.', 'Static opposes slip.'],
    ['easy', 'Doubling mass around a circular curve at fixed v and r changes centripetal force how?', 'مضاعفة الكتلة في المنعطف نفسه بالسرعة والقطر نفسهما تغير القوة المركزية كيف؟', 'Doubles (2×)', 'تتضاعف مرتين', 'Quadruples (4×)', 'أربع مرات', 'Unchanged', 'تثبت', 'Halves', 'تنقص للنصف', 'F_c = mv²/r is linear in mass m.', 'تتناسب القوة المركزية طردياً مع الكتلة.', 'Check m exponent.', 'تحقق من أس الكتلة.', 'Linear in m.'],
    ['easy', 'What two conditions must vanish for complete static equilibrium?', 'ما الشرطان اللازمان للاتزان السكوني الكامل؟', 'Net force = 0 and net torque = 0', 'انعدام القوى والعزوم معاً', 'Force = 0 only', 'القوى فقط', 'Torque = 0 only', 'العزوم فقط', 'Equal mass and length', 'تساوي الكتلة والطول', 'Zero force stops translation; zero torque stops rotation.', 'انعدام القوى يمنع الانتقال والعزوم يمنع الدوران.', 'Cover both motions.', 'تذكّر الانتقال والدوران.', 'ΣF=0 and Στ=0.'],
    ['easy', 'If distance r between two masses triples, how does gravity change?', 'إذا تضاعفت المسافة بين كتلتين ٣ مرات، كيف تتغير الجاذبية؟', 'Drops to 1/9', 'تقل إلى تُسع (١/٩)', 'Drops to 1/3', 'للثلث', 'Increases 9×', '٩ مرات', 'Drops to 1/6', 'للسدس', 'Inverse-square gravity F ∝ 1/r² gives 1/9.', 'تتناسب عكسياً مع مربع المسافة.', 'Apply 1/r².', 'طبق التربيع العكسي.', '1/3² = 1/9.'],
    ['easy', 'Why does breakaway static pull exceed kinetic sliding force?', 'لماذا تفوق قوة بدء الانزلاق قوة السحب الحركية المستمرة؟', 'Static μ_s exceeds kinetic μ_k', 'معامل السكوني أكبر من الحركي', 'Mass drops', 'تقل الكتلة', 'Gravity weakens', 'تضعف الجاذبية', 'Normal vanishes', 'تنعدم العمودية', 'Breaking static interlocks takes more force than sliding.', 'كسر التلاحم السكوني يتطلب قوة أكبر.', 'Compare μ_s vs μ_k.', 'قارن المعاملين.', 'Static peak > kinetic.'],
    ['easy', 'Where lies the center of mass of a uniform hollow hoop?', 'أين يقع مركز الكتلة لحلقة منتظمة مجوفة؟', 'At the empty center', 'في المركز الهندسي الفارغ', 'On outer rim', 'على الحافة', 'One-third up', 'عند الثلث', 'No center', 'لا يوجد مركز', 'Symmetry places CM at the hollow geometric center.', 'التماثل يضع المركز في المنتصف الفارغ.', 'Average opposite points.', 'اجمع النقاط المتقابلة.', 'CM at empty center.'],
    ['easy', 'Why does a longer wrench handle ease loosening a tight bolt?', 'لماذا يسهل مقبض مفتاح الربط الأطول فك الصامولة؟', 'Longer r increases torque τ = rF', 'زيادة الذراع تضاعف العزم', 'Doubles weight', 'يضاعف الوزن', 'Cuts friction', 'يقلل الاحتكاك', 'Adds momentum', 'يضيف زخماً', 'Greater moment arm multiplies turning torque.', 'زيادة الذراع تضاعف الأثر الدوراني.', 'Inspect r in τ=rF.', 'انظر لعلاقة العزم بالذراع.', 'Larger r → larger τ.'],
    ['easy', 'In uniform circular motion, which way does net force point?', 'في الحركة الدائرية المنتظمة، ما اتجاه القوة المحصلة؟', 'Radially inward', 'نحو مركز الدائرة', 'Tangentially forward', 'مماسياً', 'Radially outward', 'نحو الخارج', 'Zero force', 'صفر', 'Net force aligns with inward centripetal acceleration.', 'تتجه القوة المحصلة مع التسارع المركزي.', 'Align F with a_c.', 'يتطابق اتجاههما.', 'Center-seeking force.'],
    ['medium', 'Why does mass cancel when finding critical ramp angle θ_c?', 'لماذا تختصر الكتلة عند حساب زاوية الانزلاق الحرجة؟', 'Both mg sin θ and μ_s mg cos θ scale with m', 'لتناسب مركبة الوزن والاحتكاك طردياً مع الكتلة', 'Friction is zero', 'ينعدم الاحتكاك', 'Gravity perpendicular', 'الجاذبية عمودية', 'Normal equals mg', 'تساوي الوزن', 'Canceling m gives μ_s = tan θ_c independent of mass.', 'اختصار الكتلة يبقي ظل الزاوية فقط.', 'Equate mg sin=μ_s mg cos.', 'ساوِ المركبة بالاحتكاك.', 'mg cancels.'],
    ['medium', 'Why is string tension T less than hanging weight m₂g on a smooth air-track?', 'لماذا يقل شد الخيط عن وزن الثقل المعلق في عربة هوائية؟', 'm₂ accelerates down, needing m₂g − T > 0', 'لتسارع الثقل للأسفل فيغلب وزنه الشد', 'Pulley takes half', 'تمتص البكرة النصف', 'Air stops cart', 'الهواء يوقفها', 'T equals m₂g', 'يساوي الوزن', 'Equal forces would prevent downward acceleration.', 'تساوي الشد والوزن يمنع التسارع للأسفل.', 'Apply F=m2 a to weight.', 'طبق نيوتن الثاني على الثقل.', 'm2 g > T.'],
    ['medium', 'When a stationary ring drops on a spinning disk, where does lost KE go?', 'عند سقوط حلقة ساكنة على قرص دوار، أين تذهب الطاقة الحركية المفقودة؟', 'Heat and sound from internal friction', 'تتبدد حرارةً وصوتاً بالاحتكاك الداخلي', 'Potential energy', 'طاقة وضع', 'Destroyed with L', 'فُنيت مع الزخم', 'Air pressure', 'ضغط الهواء', 'Internal friction conserves L while dissipating KE.', 'الاحتكاك الداخلي يحفظ الزخم ويبدد الطاقة.', 'Inelastic coupling.', 'التحام غير مرن.', 'Friction makes heat.'],
    ['medium', 'Doubling a flywheel’s ω at fixed I changes rotational KE how?', 'مضاعفة السرعة الزاوية لدولاب بثبات قصوره تغير طاقته الحركية كيف؟', 'Quadruples (4×)', 'تتضاعف أربع مرات', 'Doubles (2×)', 'مرتين', 'Increases 8×', 'ثماني مرات', 'Unchanged', 'تبقى ثابتة', 'Rotational KE = ½Iω² scales with ω².', 'طاقة الدوران تتناسب مع مربع السرعة.', 'Check ½Iω² for 2ω.', 'عوّض بمضاعفة السرعة.', '2² = 4.'],
    ['medium', 'Shifting masses toward rod tips under constant torque affects α how?', 'نقل الكتل نحو طرفي قضيب تحت العزم نفسه يغير التسارع الزاوي كيف؟', 'I rises (∝ r²), so α = τ/I drops', 'يزداد القصور فينخفض التسارع الزاوي', 'I drops, α rises', 'يقل القصور', 'α stays fixed', 'يثبت التسارع', 'Torque triples', 'يتضاعف العزم', 'Larger radius increases I = Σmr², lowering α.', 'إبعاد الكتلة يضخم القصور فيقل التسارع.', 'Track I=Σmr² and τ/I.', 'راقب القصور ثم \\(\\tau/I\\).', 'Larger I → smaller α.'],
    ['medium', 'Planet B orbits at 4× Planet A’s radius around the same star. Compare orbital speeds.', 'يدور الكوكب ب على بُعد ٤ أمثال نصف قطر أ. قارن سرعتيهما.', 'Planet B has half (1/2) speed', 'سرعة ب نصف سرعة أ', 'Twice speed', 'ضعف السرعة', 'One-fourth speed', 'ربع السرعة', 'Same speed', 'نفس السرعة', 'From v = √(GM/r), 4× radius gives 1/√4 = ½ speed.', 'السرعة المدارية عكسية مع جذر القطر.', 'Plug 4r in sqrt(GM/r).', 'عوض ٤ تحت الجذر.', '1/sqrt(4) = 1/2.'],
    ['medium', 'How does a car round a banked curve safely on frictionless ice at design speed?', 'كيف تعبر سيارة منعطفاً مائلاً بأمان على جليد أملس عند السرعة التصميمية؟', 'Horizontal component of tilted normal force pulls inward', 'المركبة الأفقية للقوة العمودية توفر الجذب المركزي', 'Ice boosts grip', 'يزيد التماسك', 'Weight pulls inward', 'الوزن للمركز', 'Removes gravity', 'يلغي الجاذبية', 'Tilted normal force gives F_N sin θ = mv²/r.', 'إمالة الطريق توجه العمودية نحو المركز.', 'Resolve tilted F_N.', 'حلل القوة المائلة.', 'F_N sin θ = mv²/r.'],
    ['medium', 'If Earth shrank to half radius at fixed mass, how would gravity on the Moon change?', 'لو انكمشت الأرض لنصف قطرها بثبات كتلتها، كيف يتغير جذبها للقمر؟', 'Remains completely unchanged', 'تبقى ثابتة تماماً', 'Quadruples (4×)', 'أربع مرات', 'Doubles (2×)', 'مرتين', 'Drops to 1/4', 'تقل للربع', 'Outside a sphere, gravity depends on M and center distance r.', 'خارج الكرة تتجمع الكتلة في المركز.', 'Check M and Moon r.', 'هل تغيرت الكتلة أو البعد؟', 'External field unchanged.'],
    ['medium', 'In static equilibrium, why can ANY reference pivot be used for torques?', 'في الاتزان السكوني، لماذا يصح اختيار أي محور عند جمع العزوم؟', 'Since ΣF=0, shifting pivot adds Δr×ΣF = 0', 'انعدام القوى يثبت مجموع العزوم عند الصفر لكل النقاط', 'Only CM works', 'المركز فقط', 'Forces vanish', 'القوى تنعدم', 'Pins only', 'المفاصل فقط', 'Zero net force makes torque independent of origin.', 'انعدام القوة المحصلة يثبت العزم الكلي.', 'Link shift to ΣF=0.', 'اربط النقل بانعدام القوى.', 'Pick unknown line!'],
    ['medium', 'Why does a low wide sports car resist rollover better than a tall narrow van?', 'لماذا تقاوم السيارة العريضة المنخفضة الانقلاب أفضل من شاحنة ضيقة عالية؟', 'Lower CM and wider wheelbase raise stabilizing torque', 'انخفاض المركز وعرض القاعدة يعززان عزم الثبات', 'Zero a_c', 'بلا تسارع مركزي', 'Cuts normal force', 'تقلل العمودية', 'Less mass', 'أقل كتلة', 'Low CM and wide base keep net line inside wheels.', 'انخفاض المركز وعرض القاعدة يحفظان الاتزان.', 'Compare h vs width.', 'قارن الارتفاع بالقاعدة.', 'Low h + wide base.'],
    ['medium', 'In a conical pendulum circling horizontally, what balances weight mg?', 'في البندول المخروطي الأفقي، ما الذي يعادل الوزن رأسياً؟', 'Upward vertical tension T cos θ', 'المركبة الرأسية الصاعدة للشد', 'Upward a_c', 'تسارع مركزي', 'Horizontal T sin θ', 'المركبة الأفقية', 'Buoyancy', 'طفو الهواء', 'Vertical balance sets T cos θ = mg.', 'المركبة الرأسية للشد تعادل الوزن.', 'Resolve tension along y.', 'حلل الشد رأسياً.', 'T cos θ = mg.'],
    ['medium', 'How does kinetic friction change if a wood block sits on a face with double area?', 'كيف يتغير الاحتكاك الحركي عند قلب قالب على وجه مساحته مضاعفة؟', 'Practically unchanged (F_N equals weight)', 'يبقى ثابتاً لثبات القوة العمودية', 'Doubles', 'يتضاعف', 'Halves', 'يقل للنصف', 'Triples', 'يزيد ٣ مرات', 'f_k = μ_k F_N does not depend on apparent area.', 'الاحتكاك يعتمد على العمودية لا المساحة.', 'Recall f_k = μ_k F_N.', 'تذكر قانون الاحتكاك.', 'Area cancels.'],
    ['medium', 'A thin hoop and solid cylinder of equal M roll at equal speed v. Which has more KE?', 'حلقة رقيقة وأسطوانة مصمتة متساويتا الكتلة بالسرعة نفسها. أيهما أكبر طاقة؟', 'Thin hoop (Mv² vs ¾ Mv²)', 'الحلقة الرقيقة لكبر طاقتها الدورانية', 'Solid cylinder', 'الأسطوانة المصمتة', 'Both ½Mv²', 'نصف Mv²', 'Cylinder double', 'الأسطوانة ضعف', 'Total ½Mv²(1+c) is larger for c=1 at fixed v.', 'تزيد الطاقة الكلية بزيادة معامل القصور.', 'Compare ½Mv²(1+c).', 'قارن الطاقتين عند تساوي v.', 'Larger c → larger K.'],
    ['hard', 'At the instant an elevator cable snaps in free fall, what does a floor scale read?', 'لحظة انقطاع حبل مصعد وسقوطه حراً، ما قراءة الميزان تحت الراكب؟', 'Zero (0 N — both fall at g)', 'صفر نيوتن لتساوي التسارعين', 'Full mg', 'الوزن الحقيقي', 'Double 2mg', 'ضعف الوزن', 'Negative −mg', 'قيمة سالبة', 'From mg − F_N = mg, contact normal force vanishes.', 'انعدام التضغط في السقوط الحر يعطي صفراً.', 'Plug a = −g in F_N.', 'عوض g في معادلة العمودية.', 'Free fall → F_N = 0.'],
    ['hard', 'Why do Space Station astronauts float despite 89% Earth gravity at 400 km?', 'لماذا يطفو رواد الفضاء رغم بقاء ٨٩٪ من جاذبية الأرض في مدارهم؟', 'Station and crew fall freely together with zero normal force', 'لسقوطهما الحر المداري المشترك بانعدام قوة التلامس', 'Gravity vanishes', 'تنعدم الجاذبية', 'Centrifugal cancels mass', 'تلغي الكتلة', 'Air lifts them', 'يرفعهم الهواء', 'Orbit is continuous free fall curving around Earth.', 'الجاذبية تدير المحطة والرائد معاً بالتسارع نفسه.', 'Zero g vs zero F_N.', 'انعدام التلامس لا الجاذبية.', 'Orbit = free fall.'],
    ['hard', 'A ladder leans on a smooth wall and rough floor. What stops base slip outward?', 'سلم يستند على جدار أملس وأرضية خشنة. ما الذي يمنع انزلاق قاعدته؟', 'Static friction from floor toward wall', 'الاحتكاك السكوني للأرضية نحو الجدار', 'Gravity down', 'الجاذبية', 'Smooth wall friction', 'احتكاك الجدار', 'Floor normal up', 'العمودية للأعلى', 'Horizontal balance ΣF_x=0 pairs outward wall push with inward floor friction.', 'دفع الجدار للخارج يعادله احتكاك الأرضية للداخل.', 'Check ΣF_x = 0.', 'احصر القوى الأفقية.', 'N_wall balances f_s.'],
    ['hard', 'On a vertical Ferris wheel at steady ω, where is upward seat push SMALLEST?', 'في عجلة دوارة رأسية ثابتة السرعة، أين يكون ضغط المقعد للأعلى أقل؟', 'At the top crest (mg − mv²/r)', 'عند أعلى نقطة في القمة', 'Bottom trough', 'في القاع', 'Mid-height side', 'في المنتصف', 'Equal to mg', 'مساوٍ للوزن', 'At top, downward net force mg − F_N provides centripetal pull.', 'في القمة يخفض التسارع المركزي رد فعل المقعد.', 'Compare top vs bottom F_N.', 'قارن القمة والقاع.', 'Smallest at top.'],
    ['hard', 'Why does a fast-spinning wheel resist tilting down when held at one axle end?', 'لماذا تقاوم عجلة سريعة الدوران السقوط عند حملها من طرف محورها؟', 'Torque redirects large L⃗ horizontally (precession)', 'عزم الوزن يدير الزخم الزاوي أفقياً بترنح', 'Removes mass', 'يلغي الكتلة', 'Lifts upward', 'يرفعها للأعلى', 'Locks bearings', 'تغلق المحامل', 'Perpendicular torque τ = dL⃗/dt turns L⃗ sideways.', 'العزم العمودي يغير اتجاه الزخم الزاوي أفقياً.', 'Apply τ = ΔL⃗/Δt.', 'تذكّر اتجاه تغير الزخم.', 'Precession sideways.'],
    ['hard', 'Why does an elliptical comet speed up near perihelion under Kepler’s 2nd Law?', 'لماذا تتسارع المذنبات قرب الحضيض وفق قانون كبلر الثاني؟', 'Central gravity exerts zero torque, conserving L = mvr_⊥', 'انعدام عزم الجاذبية يحفظ الزخم الزاوي فترتفع السرعة بصغر البعد', 'Solar wind push', 'الرياح الشمسية', 'Mass shrinks', 'تقل الكتلة', 'Gravity flips', 'تنعكس الجاذبية', 'Zero central torque keeps L fixed, raising v as r drops.', 'مرور الجذب بمركز الشمس يحفظ الزخم الزاوي.', 'Link central force to L.', 'اربط مركزية القوة بالزخم.', 'Smaller r → higher v.'],
    ['hard', 'Solid cylinder and hollow pipe of equal M and R roll up ramps at v₀. Which climbs higher?', 'أسطوانة مصمتة وأنبوب مفرغ متساويا الكتلة والقطر يصعدان بـ v₀. أيهما أعلى؟', 'Hollow pipe (larger I stores more initial KE)', 'الأنبوب المفرغ لاختزانه طاقة دورانية أكبر', 'Solid cylinder', 'الأسطوانة', 'Same height', 'الارتفاع نفسه', 'Cylinder double', 'الأسطوانة ضعف', 'Larger ½Mv₀²(1+c) for pipe (c=1) converts to greater height.', 'طاقة الأنبوب الابتدائية أكبر فتبلغ ارتفاعاً أعلى.', 'Compare ½Mv0²(1+c).', 'قارن الطاقة الابتدائية.', 'Larger K climbs higher.'],
    ['hard', 'In a two-block stack (m atop M on smooth bench), pulling M caps max a before slip at what?', 'كتلة m فوق M على سطح أملس. ما أقصى تسارع عند سحب M قبل انزلاق العلوية؟', 'Maximum static friction μ_s g', 'أقصى احتكاك سكوني \\(\\mu_s g\\)', 'Weight of M', 'وزن السفلية', 'Bench friction', 'احتكاك السطح', 'Ratio M/m', 'نسبة الكتلتين', 'Static friction alone accelerates m: a_max = μ_s mg/m = μ_s g.', 'الاحتكاك السكوني هو المحرك الوحيد للعلوية.', 'Isolate top block m.', 'اعزل الكتلة العلوية.', 'a_max = μ_s g.'],
    ['hard', 'Doubling a planet’s density at fixed radius R alters surface gravity g how?', 'مضاعفة كثافة كوكب بثبات نصف قطره تغير الجاذبية السطحية كيف؟', 'Doubles (2×) as mass M doubles', 'تتضاعف مرتين لتضاعف الكتلة', 'Unchanged', 'تبقى ثابتة', 'Quadruples (4×)', 'أربع مرات', 'Increases 8×', 'ثماني مرات', 'Fixed R with 2× density doubles M and g = GM/R².', 'ثبات الحجم مع مضاعفة الكثافة يضاعف الكتلة.', 'Express M via ρ and R.', 'اربط الكتلة بالكثافة.', 'g ∝ ρR → doubles.'],
    ['hard', 'Shifting a satellite from orbit radius r to 9r scales period T how?', 'انتقال قمر صناعي من نصف قطر r إلى ٩r يغير زمنه الدوري كيف؟', 'Increases 27× (T ∝ r^(3/2))', 'يزداد ٢٧ مرة', 'Increases 9×', '٩ مرات', 'Increases 3×', '٣ مرات', 'Increases 81×', '٨١ مرة', 'Kepler’s 3rd Law T² ∝ r³ gives 9^(3/2) = 27.', 'مكعب ٩ يساوي ٧٢٩ وجذره ٢٧.', 'Compute 9^(3/2).', 'احسب ٩ للأس ٣/٢.', '(√9)³ = 27.'],
    ['hard', 'Two coaxial pulleys (I₁ and I₂) bonded together experience torque τ. Find α.', 'بكرتان متحدتا المحور ملتصقتان بعزمي قصور \\(I_1\\) و\\(I_2\\) تحت عزم \\(\\tau\\). ما التسارع الزاوي؟', 'α = τ / (I₁ + I₂)', 'العزم على مجموع القصورين', 'τ / I₁', 'على الأول فقط', 'τ(I₁ + I₂)', 'ضرب في المجموع', 'τ / √(I₁ I₂)', 'على الجذر', 'Inertias about shared axis add scalarly: I_tot = I₁ + I₂.', 'تُجمع عزوم القصور حول المحور المشترك.', 'Add inertias directly.', 'اجمع القصورين حول المحور.', 'I_net = I1 + I2.'],
    ['hard', 'Why does a heavy flywheel stabilize engine speed against torque spikes?', 'لماذا يثبت الدولاب الثقيل سرعة المحرك أمام نبضات العزم؟', 'Large I minimizes Δω = (τ_net Δt)/I', 'كبر القصور يقلل تغير السرعة الزاوية', 'Removes gravity', 'يلغي الجاذبية', 'Forces ω=0', 'يجعلها صفراً', 'Generates charge', 'يولد شحنات', 'Large rotational inertia resists sudden Δω pulses.', 'القصور الدوراني الكبير يقاوم التغير المفاجئ.', 'Inspect Δω = (τΔt)/I.', 'تأمل القصور في المقام.', 'Large I suppresses Δω.'],
    ['hard', 'Where on spinning Earth does a scale read slightly below GMm/R² on level ground?', 'أين على الأرض الدوارة يقرأ الميزان أقل قليلاً من الجذب الحقيقي؟', 'At the Equator (spin takes mω²R)', 'عند خط الاستواء لاقتطاع قوة مركزية', 'North Pole', 'القطب الشمالي', '45° latitude', 'خط ٤٥°', 'Raises at Equator', 'يزيد عند الاستواء', 'Max spin radius R at Equator slightly lowers F_N = mg − mω²R.', 'كبر نصف قطر الدوران اليومي عند الاستواء يخفض القراءة.', 'Compare r at Pole vs Equator.', 'قارن البعد عن المحور.', 'Equator lowers F_N.'],
  ]);
  pushConcepts(out, concepts, ['Forces & Friction', 'القوى والاحتكاك', 'Torque & Orbits', 'العزم والمدارات'], 'A2');
  return finalizeAct2Chapter('act2phys-forces-rotational', out);
}

module.exports = { buildAct2Ch1, buildAct2Ch2 };
