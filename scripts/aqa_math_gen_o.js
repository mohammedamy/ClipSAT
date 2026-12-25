'use strict';

/**
 * scripts/aqa_math_gen_o.js
 * Generates 1,440 authentic, zero-redundancy Schema v2 items for `aqao`:
 *   UK AQA GCSE Mathematics 8300 (Foundation & Higher, P1 Non-Calc, P2/P3 Calc)
 *   + OxfordAQA International GCSE 9260 & Revised 9233 (incl. 2x2 Matrices & Intro Calculus).
 * 8 chapters x (168 MCQs [56E/56M/56H, key balance 42/42/42/42] + 12 structured FRQs [4E/4M/4H]).
 */

const H = require('./aqa_math_bank_helpers');

const CH = [
  { id: 'aqao-u1', domain: 'Number & Bounds', label: 'Number, Surds & Bounds', labelAr: 'الأعداد والجذور الصماء وحدود التقريب' },
  { id: 'aqao-u2', domain: 'Algebra & Proof', label: 'Algebra, Quadratics & Proof', labelAr: 'الجبر والمعادلات التربيعية والبرهان' },
  { id: 'aqao-u3', domain: 'Ratio & Proportion', label: 'Ratio, Proportion & Rates', labelAr: 'النسبة والتناسب ومعدلات التغير' },
  { id: 'aqao-u4', domain: 'Functions & Graphs', label: 'Functions, Sequences & Graphs', labelAr: 'الدوال والمتتاليات والتمثيلات البيانية' },
  { id: 'aqao-u5', domain: 'Geometry & Circles', label: 'Geometry, Circles & Mensuration', labelAr: 'الهندسة والدوائر والقياس والمجسمات' },
  { id: 'aqao-u6', domain: 'Trig & Vectors', label: 'Trigonometry, Bearings & Vectors', labelAr: 'حساب المثلثات والاتجاهات والمتجهات' },
  { id: 'aqao-u7', domain: 'Matrices & Calculus', label: 'Matrices & Introductory Calculus', labelAr: 'المصفوفات والتفاضل التمهيدي' },
  { id: 'aqao-u8', domain: 'Probability & Stats', label: 'Probability & Statistical Diagrams', labelAr: 'الاحتمالات والتمثيلات الإحصائية' }
];

function buildTrackO() {
  const pool = [];
  let globalIdx = 0;

  function genSkill(ci, idx) {
    const m = idx % 12;
    const k = Math.floor(idx / 12); // 0..13
    const u3 = Math.floor(m / 3) * 14 + k; // 0..55 strictly unique inside any m%3 branch
    const u4 = Math.floor(m / 4) * 14 + k; // 0..41 strictly unique inside any m%4 branch
    const altAsk = (_idx, taskEn, taskAr, cEn, cAr, refEn, refAr) =>
      H.frameDiverse(
        ci === 2 ? u4 : (ci >= 3 ? u3 : ((m % 4) * 14 + k)),
        taskEn, taskAr, cEn, cAr, refEn, refAr,
        _idx % 2 === 0 ? 'AQA 8300' : 'OxfordAQA 9260/9233'
      );
    const ctxEn = H.CONTEXTS_EN[(ci * 3 + idx) % H.CONTEXTS_EN.length];
    const ctxAr = H.CONTEXTS_AR[(ci * 3 + idx) % H.CONTEXTS_AR.length];
    const papers = ['8300-1H', '8300-2H', '8300-3H', '9260-1E', '9260-2E', '9233-P1', '9233-P2'];
    const paper = papers[idx % papers.length];
    const isNonCalc = (idx % 20) < 7;

    // ─── CH 1: Number, Surds & Bounds (12 distinct skills x 14 unique k) ───
    if (ci === 0) {
      if (m === 0) {
        const sfs = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17, 19, 21, 22];
        const coef = 2 + (k % 9), sf = sfs[k % sfs.length], rad = coef * coef * sf;
        const ch = H.numChoices(`\\(${coef}\\sqrt{${sf}}\\)`, [`\\(${coef * 2}\\sqrt{${sf}}\\)`, `\\(${sf}\\sqrt{${coef}}\\)`, `\\(${coef + 1}\\sqrt{${sf}}\\)`, `\\(${coef}\\sqrt{${sf + 1}}\\)`]);
        const st = altAsk(idx, `Simplify the surd \\(\\sqrt{${rad}}\\) completely into exact form \\(p\\sqrt{q}\\).`, `بسّط الجذر الأصم \\(\\sqrt{${rad}}\\) إلى أبسط صورة \\(p\\sqrt{q}\\).`, ctxEn, ctxAr, 'surd simplification', 'تبسيط الجذور');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper: '8300-1H',
          sol: `Extract the largest square factor: \\(\\sqrt{${rad}} = \\sqrt{${coef * coef} \\times ${sf}} = ${coef}\\sqrt{${sf}}\\).`,
          sol_ar: `نستخرج أكبر مربع كامل: \\(\\sqrt{${coef * coef}\\times${sf}} = ${coef}\\sqrt{${sf}}\\).`,
          hints: [`Test square divisors dividing ${rad}.`, `Rewrite ${rad} as a perfect square times ${sf}.`, `Take the square root of ${coef * coef} outside.`],
          hints_ar: [`ابحث عن أكبر مربع كامل يقسم ${rad}.`, `اكتب العدد كحاصل ضرب مربع كامل في ${sf}.`, `أخرج جذر المربع الكامل.`],
          sympyCert: `EXPECTED = sp.sqrt(${rad})`, subskill: 'surd-simp' };
      }
      if (m === 1) {
        const len = 12 + k * 3;
        const units = [1, 0.5, 0.2, 2, 0.1, 10, 4, 0.4, 5, 0.25, 20, 0.05, 0.02, 100];
        const unit = units[k % units.length], half = unit / 2;
        const lb = Number((len - half).toFixed(3)), ub = Number((len + half).toFixed(3));
        const fig = H.makeNumberLineFig(Number((len - unit * 1.5).toFixed(2)), Number((len + unit * 1.5).toFixed(2)), [{ x: lb, open: false, label: String(lb) }, { x: ub, open: true, label: String(ub) }], `Error Interval L = ${len} cm (±${half})`, `Half-open interval rounded to nearest ${unit} cm`);
        const ch = H.numChoices(`\\(${lb} \\le L < ${ub}\\)`, [`\\(${lb} < L \\le ${ub}\\)`, `\\(${Number((len - unit).toFixed(3))} \\le L < ${Number((len + unit).toFixed(3))}\\)`, `\\(${lb} \\le L \\le ${ub}\\)`, `\\(${len} \\le L < ${ub}\\)`]);
        const st = altAsk(idx, `A measurement \\(L = ${len}\\text{ cm}\\) is rounded to the nearest \\(${unit}\\text{ cm}\\), as shown on the number line. Write its error interval.`, `قيِس طول \\(L = ${len}\\text{ cm}\\) لأقرب \\(${unit}\\text{ cm}\\) كما على خط الأعداد. اكتب فترة الخطأ.`, ctxEn, ctxAr, 'error interval', 'فترة الخطأ');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: fig,
          sol: `Half the rounding unit is ${half}. Lower bound ${lb} is inclusive and upper bound ${ub} is strict: \\(${lb} \\le L < ${ub}\\).`,
          sol_ar: `نصف وحدة التقريب هو ${half}؛ لذا الفترة \\(${lb} \\le L < ${ub}\\).`,
          hints: [`Halve the rounding unit ${unit}.`, `Subtract half-unit for the inclusive lower bound.`, `Add half-unit using strict inequality for the upper bound.`],
          hints_ar: [`اقسم وحدة التقريب على 2.`, `اطرح نصف الوحدة للحد الأدنى.`, `أضف نصف الوحدة بعلامة أصغر تماماً.`], subskill: 'err-interval' };
      }
      if (m === 2) {
        const P = 4 + (k % 6), Qs = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 2, 3, 5, 6], Q = Qs[k], top = 1 + (k % 5), den = P * P - Q;
        const ans = den === 1 ? `\\(${top}(${P} + \\sqrt{${Q}})\\)` : `\\(\\frac{${top}(${P} + \\sqrt{${Q}})}{${den}}\\)`;
        const ch = H.numChoices(ans, [`\\(\\frac{${top}(${P} - \\sqrt{${Q}})}{${den}}\\)`, `\\(\\frac{${top}(${P} + \\sqrt{${Q}})}{${P * P + Q}}\\)`, `\\(\\frac{${top}(${P} + \\sqrt{${Q}})}{${den + 2}}\\)`, `\\(${top}(${P} - \\sqrt{${Q}})\\)`]);
        const st = altAsk(idx, `Rationalise the denominator of \\(\\dfrac{${top}}{${P} - \\sqrt{${Q}}}\\).`, `أنطق مقام الكسر \\(\\dfrac{${top}}{${P} - \\sqrt{${Q}}}\\).`, ctxEn, ctxAr, 'conjugate rationalisation', 'إنطاق المقام');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper: '8300-1H',
          sol: `Multiply numerator and denominator by \\(${P} + \\sqrt{${Q}}\\). Denominator simplifies to \\(${P}^2 - ${Q} = ${den}\\), yielding ${ans}.`,
          sol_ar: `نضرب في المرافق \\(${P} + \\sqrt{${Q}}\\) فيكون المقام \\(${den}\\) والناتج ${ans}.`,
          hints: [`Use the conjugate ${P} + sqrt(${Q}).`, `Apply difference of squares in the denominator.`, `Simplify numerator and denominator cleanly.`],
          hints_ar: [`استخدم المرافق.`, `طبّق فرق المربعين في المقام.`, `بسّط الناتج.`],
          sympyCert: `EXPECTED = sp.Rational(${top}) / (${P} - sp.sqrt(${Q}))`, subskill: 'rat-binom' };
      }
      if (m === 3) {
        const dist = 100 + k * 25, tm = 10 + k * 2;
        const ubSpeed = Number(((dist + 5) / (tm - 0.5)).toFixed(2));
        const tbl = H.makeTableFig(['Quantity', 'Recorded Value', 'Accuracy'], [['Distance d (m)', String(dist), 'Nearest 10 m'], ['Time t (s)', String(tm), 'Nearest 1 s']], `Speed Bounds Log (${dist}m / ${tm}s)`, `Recorded values for quotient upper bound`);
        const ch = H.numChoices(`\\(${ubSpeed}\\text{ m/s}\\)`, [`\\(${Number(((dist + 5) / (tm + 0.5)).toFixed(2))}\\text{ m/s}\\)`, `\\(${Number(((dist - 5) / (tm - 0.5)).toFixed(2))}\\text{ m/s}\\)`, `\\(${Number((dist / tm).toFixed(2))}\\text{ m/s}\\)`, `\\(${Number(((dist - 5) / (tm + 0.5)).toFixed(2))}\\text{ m/s}\\)`]);
        const st = altAsk(idx, `From the tabulated measurements shown in the table, calculate the upper bound of average speed \\(v = d/t\\) to 2 d.p.`, `من جدول القياسات المعروض، احسب الحد الأعلى للسرعة \\(v = d/t\\) لأقرب منزلتين.`, ctxEn, ctxAr, 'quotient bounds table', 'حدود القسمة');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: true, paper: '8300-2H', figure: tbl,
          sol: `Pair upper bound of distance (${dist + 5}) with lower bound of time (${tm - 0.5}): \\(${ubSpeed}\\text{ m/s}\\).`,
          sol_ar: `نقسم الحد الأعلى للمسافة على الحد الأدنى للزمن فنحصل على \\(${ubSpeed}\\text{ m/s}\\).`,
          hints: [`Find UB of distance and LB of time.`, `Maximize a fraction by dividing largest numerator by smallest denominator.`, `Round final ratio to 2 decimal places.`],
          hints_ar: [`أوجد الحد الأعلى للبسط والأدنى للمقام.`, `اقسم أكبر قيمة على أصغر قيمة.`, `قرّب لأقرب منزلتين.`], subskill: 'bounds-quot' };
      }
      if (m === 4) {
        const d1 = 1 + (k % 8), d2 = 2 + ((k + 3) % 7), a1 = d1 === d2 ? d1 + 1 : d1;
        const num = a1 * 10 + d2, ans = H.fracTex(num, 99);
        const fig = H.makeNumberLineFig(0, 1, [{ x: Number((num / 99).toFixed(4)), open: false, label: `0.${a1}${d2}...` }], `Recurring Value 0.${a1}${d2} repeating`, `Decimal placement between 0 and 1`);
        const ch = H.numChoices(`\\(${ans}\\)`, [`\\(${H.fracTex(num, 90)}\\)`, `\\(${H.fracTex(num, 100)}\\)`, `\\(${H.fracTex(num + 9, 99)}\\)`, `\\(${H.fracTex(a1 + d2, 99)}\\)`]);
        const st = altAsk(idx, `Convert the recurring decimal \\(0.\\dot{${a1}}\\dot{${d2}}\\) plotted above into an exact fraction in lowest terms.`, `حوّل الكسر العشري الدوري \\(0.\\dot{${a1}}\\dot{${d2}}\\) إلى كسر اعتيادي مبسّط.`, ctxEn, ctxAr, 'recurring decimal', 'الكسر العشري الدوري');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper: '8300-1H', figure: fig,
          sol: `Let \\(x = 0.\\dot{${a1}}\\dot{${d2}}\\). Then \\(100x - x = ${num} \\implies x = ${ans}\\).`,
          sol_ar: `بضرب العدد في 100 وطرح نفسه نحصل على \\(x = ${ans}\\).`,
          hints: [`Multiply x by 100 to shift two repeating digits left.`, `Subtract x to cancel the infinite tail.`, `Simplify the fraction by GCD.`],
          hints_ar: [`اضرب في 100 لإزاحة رقمين.`, `اطرح x لإلغاء الجزء الدوري.`, `بسّط الكسر.`],
          sympyCert: `EXPECTED = sp.Rational(${num}, 99)`, subskill: 'recur-frac' };
      }
      if (m === 5) {
        const p2 = 1 + (k % 3), q2 = 2 + ((k + 1) % 4), p3 = 1 + ((k + 2) % 3), q3 = 1 + (k % 2), p5 = 1 + (k % 2);
        const A = Math.pow(2, p2) * Math.pow(3, p3) * (k >= 6 ? 7 : 1);
        const B = Math.pow(2, q2) * Math.pow(3, q3) * Math.pow(5, p5);
        const lcm = Math.pow(2, Math.max(p2, q2)) * Math.pow(3, Math.max(p3, q3)) * Math.pow(5, p5) * (k >= 6 ? 7 : 1);
        const hcf = Math.pow(2, Math.min(p2, q2)) * Math.pow(3, Math.min(p3, q3));
        const tbl = H.makeTableFig(['Number', 'Prime Factors'], [[`A = ${A}`, `2^${p2} × 3^${p3}${k >= 6 ? ' × 7' : ''}`], [`B = ${B}`, `2^${q2} × 3^${q3} × 5^${p5}`]], `Prime Decomposition A=${A}, B=${B}`, `Factor table for LCM calculation`);
        const ch = H.numChoices(`\\(${lcm}\\)`, [`\\(${hcf}\\)`, `\\(${lcm * 2}\\)`, `\\(${A * B}\\)`, `\\(${Math.round(lcm / 5)}\\)`]);
        const st = altAsk(idx, `Refer to the prime factorisation table above to calculate \\(\\mathrm{LCM}(${A}, ${B})\\).`, `استعن بجدول العوامل الأولية لإيجاد \\(\\mathrm{LCM}(${A}, ${B})\\).`, ctxEn, ctxAr, 'prime LCM table', 'المضاعف المشترك الأصغر');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper: '8300-1H', figure: tbl,
          sol: `Take the maximum exponent of each prime to obtain \\(\\mathrm{LCM}(${A}, ${B}) = ${lcm}\\).`,
          sol_ar: `نأخذ أعلى أس لكل عامل أولي فنحصل على \\(${lcm}\\).`,
          hints: [`Compare exponents for every prime.`, `Select the highest power for each prime.`, `Multiply those prime powers.`],
          hints_ar: [`قارن أسس كل عدد أولي.`, `اختر الأس الأكبر.`, `اضرب القوى المختارة.`],
          sympyCert: `EXPECTED = sp.lcm(${A}, ${B})`, subskill: 'lcm-tbl' };
      }
      if (m === 6) {
        const bases = [[8, 3, 2], [16, 4, 2], [27, 3, 3], [32, 5, 2], [64, 3, 4], [125, 3, 5], [81, 4, 3], [64, 6, 2], [216, 3, 6], [243, 5, 3], [343, 3, 7], [49, 2, 7], [100, 2, 10], [169, 2, 13]];
        const [bVal, rIdx, root] = bases[k], p = 2 + (k % 2), den = Math.pow(root, p);
        const ch = H.numChoices(`\\(\\frac{1}{${den}}\\)`, [`\\(-\\frac{1}{${den}}\\)`, `\\(${den}\\)`, `\\(\\frac{1}{${den * root}}\\)`, `\\(\\frac{${p}}{${bVal}}\\)`]);
        const st = altAsk(idx, `Evaluate \\(${bVal}^{-${p}/${rIdx}}\\) exactly without using a calculator.`, `أوجد القيمة الدقيقة لـ \\(${bVal}^{-${p}/${rIdx}}\\) بدون آلة حاسبة.`, ctxEn, ctxAr, 'fractional negative index', 'الأس الكسري السالب');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper: '8300-1H',
          sol: `Take root ${rIdx} first: \\(${root}\\), raise to ${p} to get ${den}, and invert for the negative sign: \\(\\frac{1}{${den}}\\).`,
          sol_ar: `الجذر هو ${root} وبرفعه للأس ${p} ثم قلبه نحصل على \\(\\frac{1}{${den}}\\).`,
          hints: [`Turn the negative exponent into a reciprocal.`, `Take the ${rIdx}th root of ${bVal} first.`, `Raise the integer root to power ${p}.`],
          hints_ar: [`حوّل الأس السالب إلى مقلوب.`, `خذ الجذر أولاً.`, `ارفع الناتج للأس ${p}.`],
          sympyCert: `EXPECTED = sp.Rational(1, ${den})`, subskill: 'frac-idx' };
      }
      if (m === 7) {
        const s1 = 3 + k, s2 = 4 + ((k + 2) % 6), s3 = 2 + (k % 5), tot = s1 * s2 * s3;
        const fig = H.makeBarFig(['Stage 1', 'Stage 2', 'Stage 3'], [s1, s2, s3], `Selection Counts (${s1}, ${s2}, ${s3})`, `Independent stage counts for product rule`);
        const ch = H.numChoices(`\\(${tot}\\)`, [`\\(${s1 + s2 + s3}\\)`, `\\(${s1 * s2}\\)`, `\\(${tot + s3}\\)`, `\\(${tot * 2}\\)`]);
        const st = altAsk(idx, `Using the bar chart of available choices across three independent stages, compute total distinct combinations.`, `من مخطط الأعمدة للخيارات المستقلة في المراحل الثلاث، احسب عدد التوليفات المختلفة.`, ctxEn, ctxAr, 'product rule chart', 'قاعدة الضرب في العد');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: !isNonCalc, paper, figure: fig,
          sol: `By the product rule: \\(${s1} \\times ${s2} \\times ${s3} = ${tot}\\).`,
          sol_ar: `بحسب مبدأ الضرب: \\(${s1} \\times ${s2} \\times ${s3} = ${tot}\\).`,
          hints: [`Read the heights of all three independent bars.`, `Multiply counts across stages rather than adding.`, `Compute the product carefully.`],
          hints_ar: [`اقرأ قيم الأعمدة الثلاثة.`, `اضرب القيم بدلاً من جمعها.`, `احسب الناتج.`],
          sympyCert: `EXPECTED = ${s1} * ${s2} * ${s3}`, subskill: 'prod-rule-bar' };
      }
      if (m === 8) {
        const p = 1 + (k % 7), s = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17, 19, 21, 22][k];
        const rat = p * p + s, coef = 2 * p;
        const ch = H.numChoices(`\\(${rat} + ${coef}\\sqrt{${s}}\\)`, [`\\(${rat}\\)`, `\\(${p * p - s} + ${coef}\\sqrt{${s}}\\)`, `\\(${rat} + ${p}\\sqrt{${s}}\\)`, `\\(${p * p + s * s} + ${coef}\\sqrt{${s}}\\)`]);
        const st = altAsk(idx, `Expand and simplify \\((${p} + \\sqrt{${s}})^2\\) into the exact form \\(a + b\\sqrt{${s}}\\).`, `فكّ وبسّط \\((${p} + \\sqrt{${s}})^2\\) على الصورة \\(a + b\\sqrt{${s}}\\).`, ctxEn, ctxAr, 'surd binomial square', 'مربع مجموع جذر');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper: '8300-1H',
          sol: `\\(${p * p} + 2(${p})\\sqrt{${s}} + ${s} = ${rat} + ${coef}\\sqrt{${s}}\\).`,
          sol_ar: `بفك مربع المجموع نحصل على \\(${rat} + ${coef}\\sqrt{${s}}\\).`,
          hints: [`Multiply (${p} + sqrt(${s})) by itself.`, `Keep the doubled middle surd term.`, `Sum the integer terms.`],
          hints_ar: [`اضرب القوس في نفسه.`, `لا تنسَ الحد الأوسط المضاعف.`, `اجمع الحدين الصحيحين.`],
          sympyCert: `EXPECTED = sp.expand((${p} + sp.sqrt(${s}))**2)`, subskill: 'surd-sq' };
      }
      if (m === 9) {
        const expX = 2 + k, isCube = k % 2 === 1, base = isCube ? 8 : 4, mult = isCube ? 3 : 2, rhs = mult * expX;
        const ptX = Number((0.25 * (k + 1)).toFixed(2));
        const fig = H.makeFnFig(`2^(x + ${(0.05 * k).toFixed(2)})`, [0, 5], [1, 36], `y = 2^x (case ${k + 1})`, `Exponential Base-2 Growth (RHS 2^${rhs})`, `Power growth curve matching index equation`, [{ x: ptX, y: Number(Math.pow(2, ptX).toFixed(2)) }]);
        const ch = H.numChoices(`\\(${expX}\\)`, [`\\(${expX + 1}\\)`, `\\(${rhs}\\)`, `\\(${expX * 2}\\)`, `\\(${expX - 1}\\)`]);
        const st = altAsk(idx, `Solve the base-2 index equation \\(${base}^x = 2^{${rhs}}\\) for exact integer \\(x\\).`, `حل المعادلة الأسية \\(${base}^x = 2^{${rhs}}\\) لإيجاد قيمة \\(x\\).`, ctxEn, ctxAr, 'index equation', 'المعادلة الأسية');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper: '8300-1H', figure: fig,
          sol: `Write \\(${base}^x = 2^{${mult}x} = 2^{${rhs}} \\implies ${mult}x = ${rhs} \\implies x = ${expX}\\).`,
          sol_ar: `بتوحيد الأساس على 2 نحصل على \\(x = ${expX}\\).`,
          hints: [`Rewrite ${base} as a power of 2.`, `Equate the exponents on both sides.`, `Divide ${rhs} by ${mult}.`],
          hints_ar: [`اكتب ${base} كقوة للعدد 2.`, `ساوِ بين الأسين.`, `اقسم على ${mult}.`],
          sympyCert: `EXPECTED = sp.Rational(${rhs}, ${mult})`, subskill: 'idx-eq' };
      }
      if (m === 10) {
        const A = 45 + k * 4, B = 12 + k * 2, maxD = Number(((A + 0.5) - (B - 0.5)).toFixed(1));
        const ch = H.numChoices(`\\(${maxD}\\text{ cm}\\)`, [`\\(${A - B}\\text{ cm}\\)`, `\\(${Number((A - 0.5 - B - 0.5).toFixed(1))}\\text{ cm}\\)`, `\\(${maxD + 1}\\text{ cm}\\)`, `\\(${maxD - 2}\\text{ cm}\\)`]);
        const st = altAsk(idx, `Lengths \\(A = ${A}\\text{ cm}\\) and \\(B = ${B}\\text{ cm}\\) are measured to the nearest centimetre. Compute the upper bound of \\(A - B\\).`, `طولان مقيسان لأقرب سنتيمتر هما ${A} و ${B} سم. احسب الحد الأعلى للفرق \\(A - B\\).`, ctxEn, ctxAr, 'bounds subtraction', 'الحد الأعلى للطرح');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: !isNonCalc, paper,
          sol: `\\(\\mathrm{UB}(A-B) = \\mathrm{UB}(A) - \\mathrm{LB}(B) = ${A + 0.5} - ${B - 0.5} = ${maxD}\\text{ cm}\\).`,
          sol_ar: `الحد الأعلى للطرح يساوي الأعلى للأول ناقص الأدنى للثاني: \\(${maxD}\\text{ cm}\\).`,
          hints: [`Find UB of A and LB of B.`, `Subtract the smallest possible B from the largest possible A.`, `Keep exact .0/.5 decimals.`],
          hints_ar: [`أوجد الأعلى لـ A والأدنى لـ B.`, `اطرح الأصغر من الأكبر.`, `تحقق من الفواصل العشرية.`], subskill: 'bounds-sub' };
      }
      const p1 = Number((1.1 + k * 0.25).toFixed(2)), p2 = Number((2.0 + (k % 5) * 0.4).toFixed(1));
      const e1 = 2 + (k % 5), e2 = 3 + (k % 4);
      let mant = p1 * p2, exp = e1 + e2;
      while (mant >= 10) { mant /= 10; exp++; }
      const mStr = Number(mant.toFixed(3));
      const ch = H.numChoices(`\\(${mStr} \\times 10^{${exp}}\\)`, [`\\(${mStr} \\times 10^{${exp + 1}}\\)`, `\\(${mStr} \\times 10^{${exp - 1}}\\)`, `\\(${Number((mStr + 0.5).toFixed(3))} \\times 10^{${exp}}\\)`, `\\(${Number((p1 + p2).toFixed(2))} \\times 10^{${exp}}\\)`]);
      const fig = H.makeBarFig([`Factor 1`, `Factor 2`], [p1, p2], `Standard Form Mantissas (${p1}, ${p2})`, `Coefficients prior to powers-of-ten normalisation`);
      const st = altAsk(idx, `Evaluate \\((${p1} \\times 10^{${e1}}) \\times (${p2} \\times 10^{${e2}})\\) and express in standard form.`, `احسب \\((${p1} \\times 10^{${e1}}) \\times (${p2} \\times 10^{${e2}})\\) بالصيغة العلمية.`, ctxEn, ctxAr, 'standard form product', 'الصيغة العلمية');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: true, paper, figure: fig,
        sol: `Multiply mantissas \\(${(p1 * p2).toFixed(3)}\\) and add powers \\(10^{${e1 + e2}}\\), normalising to \\(${mStr} \\times 10^{${exp}}\\).`,
        sol_ar: `بضرب المعاملين وجمع الأسس وتعديل الصيغة نحصل على \\(${mStr} \\times 10^{${exp}}\\).`,
        hints: [`Multiply front decimal numbers separately.`, `Add exponents of 10.`, `Shift decimal so leading factor is in [1, 10).`],
        hints_ar: [`اضرب المعاملين العشريين.`, `اجمع أسس العشرة.`, `اضبط المعامل ليقع بين 1 و10.`], subskill: 'std-form' };
    }

    // ─── CH 2: Algebra, Quadratics & Proof (12 distinct skills) ───
    if (ci === 1) {
      if (m === 0) {
        const h = (k % 2 === 0 ? 1 : -1) * (1 + Math.floor(k / 2)), kv = -8 + k, bC = -2 * h, cC = h * h + kv;
        const fig = H.makeFnFig(`x*x + (${bC})*x + (${cC})`, [h - 4, h + 4], [kv - 2, kv + 10], `y = x² + bx + c`, `Vertex Curve y = ${H.quadTex(1, bC, cC)}`, `Quadratic plot for turning-point coordinates`);
        const ch = H.numChoices(`\\((${h}, ${kv})\\)`, [`\\((${-h}, ${kv})\\)`, `\\((${h}, ${-kv})\\)`, `\\((${bC}, ${cC})\\)`, `\\((${h + 1}, ${kv})\\)`]);
        const st = altAsk(idx, `Complete the square for \\(y = ${H.quadTex(1, bC, cC)}\\) plotted above to identify its turning point.`, `أكمل المربع للمنحنى \\(y = ${H.quadTex(1, bC, cC)}\\) لإيجاد إحداثيي رأسه.`, ctxEn, ctxAr, 'completing the square', 'إكمال المربع');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: fig,
          sol: `\\(y = (x ${h >= 0 ? '-' : '+'} ${Math.abs(h)})^2 ${kv >= 0 ? '+' : '-'} ${Math.abs(kv)}\\) gives vertex \\((${h}, ${kv})\\).`,
          sol_ar: `بإكمال المربع يكون الرأس عند \\((${h}, ${kv})\\).`,
          hints: [`Halve the x-coefficient ${bC}.`, `Subtract its square from ${cC}.`, `Read vertex coordinates paying attention to signs.`],
          hints_ar: [`اقسم معامل x على 2.`, `اطرح مربعه من الحد الثابت.`, `اقرأ الرأس بانتباه للإشارة.`], subskill: 'comp-sq' };
      }
      if (m === 1) {
        const r1 = -1 * (1 + (k % 5)), r2 = 2 + k, bC = -(r1 + r2), cC = r1 * r2, isLt = k % 2 === 0;
        const ans = isLt ? `\\(${r1} < x < ${r2}\\)` : `\\(x < ${r1}\\text{ or }x > ${r2}\\)`;
        const wr = isLt ? `\\(x < ${r1}\\text{ or }x > ${r2}\\)` : `\\(${r1} < x < ${r2}\\)`;
        const ch = H.numChoices(ans, [wr, `\\(${-r2} < x < ${-r1}\\)`, `\\(x > ${r2}\\)`, `\\(x < ${r1}\\)`]);
        const fig = H.makeNumberLineFig(r1 - 2, r2 + 2, [{ x: r1, open: true, label: String(r1) }, { x: r2, open: true, label: String(r2) }], `Critical Roots ${r1} and ${r2}`, `Number line marking critical roots of inequality`);
        const st = altAsk(idx, `Solve the quadratic inequality \\(${H.quadTex(1, bC, cC)} ${isLt ? '<' : '>'} 0\\) referencing the critical roots shown.`, `حل المتباينة التربيعية \\(${H.quadTex(1, bC, cC)} ${isLt ? '<' : '>'} 0\\) على خط الأعداد.`, ctxEn, ctxAr, 'quadratic inequality', 'المتباينة التربيعية');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: fig,
          sol: `Roots are ${r1} and ${r2}; for upward parabola, ${isLt ? 'interior interval' : 'outer regions'} satisfy the inequality.`,
          sol_ar: `الجذران ${r1} و ${r2} والحل يقع ${isLt ? 'بين الجذرين' : 'خارج الجذرين'}.`,
          hints: [`Factorise into two linear brackets.`, `Locate the two roots on the x-axis.`, `Choose interior or outer region.`],
          hints_ar: [`حلّل العبارة التربيعية.`, `حدّد الجذرين.`, `اختر الفترة الصحيحة.`], subskill: 'quad-ineq' };
      }
      if (m === 2) {
        const r1 = 1 + k, r2 = 2 + (k % 6), r3 = r2 + 3 + (k % 3);
        const ch = H.numChoices(`\\(\\frac{x + ${r1}}{x + ${r3}}\\)`, [`\\(\\frac{x - ${r1}}{x + ${r3}}\\)`, `\\(\\frac{x + ${r1}}{x - ${r3}}\\)`, `\\(\\frac{x - ${r2}}{x + ${r3}}\\)`, `\\(\\frac{x + ${r1}}{x - ${r2}}\\)`]);
        const st = altAsk(idx, `Simplify \\(\\dfrac{${H.quadTex(1, r1 - r2, -r1 * r2)}}{${H.quadTex(1, r3 - r2, -r2 * r3)}}\\) fully by factorisation.`, `بسّط الكسر الجبري \\(\\dfrac{${H.quadTex(1, r1 - r2, -r1 * r2)}}{${H.quadTex(1, r3 - r2, -r2 * r3)}}\\) بالتحليل.`, ctxEn, ctxAr, 'algebraic fraction', 'الكسر الجبري');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper: '8300-1H',
          sol: `Cancel common factor \\((x - ${r2})\\) to get \\(\\frac{x + ${r1}}{x + ${r3}}\\).`,
          sol_ar: `باختصار العامل المشترك \\((x - ${r2})\\) نحصل على \\(\\frac{x + ${r1}}{x + ${r3}}\\).`,
          hints: [`Factorise numerator completely.`, `Factorise denominator completely.`, `Cancel the shared bracket.`],
          hints_ar: [`حلّل البسط.`, `حلّل المقام.`, `اختصر القوس المشترك.`], subskill: 'alg-frac' };
      }
      if (m === 3) {
        const x0 = 2 + k, y0 = 1 + (k % 8), a1 = 2 + (k % 3), b1 = 1 + (k % 2), c1 = a1 * x0 + b1 * y0;
        const a2 = 1 + (k % 2), b2 = 3 + (k % 2), c2 = a2 * x0 + b2 * y0;
        const tbl = H.makeTableFig(['Equation', 'Constraint'], [['Eq 1', `${a1}x + ${b1}y = ${c1}`], ['Eq 2', `${a2}x + ${b2}y = ${c2}`]], `Linear System (${x0}, ${y0}) Check`, `Simultaneous constraints in two unknowns`);
        const ch = H.numChoices(`\\((${x0}, ${y0})\\)`, [`\\((${y0}, ${x0})\\)`, `\\((${x0 + 1}, ${y0})\\)`, `\\((${x0}, ${y0 + 1})\\)`, `\\((${x0 - 1}, ${y0 + 2})\\)`]);
        const st = altAsk(idx, `Solve the simultaneous linear system given in the table above.`, `حل نظام المعادلتين الخطيتين الوارد في الجدول.`, ctxEn, ctxAr, 'simultaneous system', 'المعادلات الآنية');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: !isNonCalc, paper, figure: tbl,
          sol: `Elimination yields \\(x = ${x0},\\; y = ${y0}\\).`, sol_ar: `بالحذف نحصل على \\(x = ${x0}, y = ${y0}\\).`,
          hints: [`Match coefficients on x or y.`, `Subtract equations to eliminate one unknown.`, `Substitute back to find the second unknown.`],
          hints_ar: [`وحّد أحد المعاملين.`, `اطرح المعادلتين.`, `عوّض لإيجاد المتغير الثاني.`], subskill: 'simul-lin' };
      }
      if (m === 4) {
        const cK = 2 + k, ans = 8 * cK;
        const ch = H.numChoices(`\\(${ans}n\\)`, [`\\(${4 * cK}n\\)`, `\\(${ans}n^2\\)`, `\\(${2 * cK * cK}\\)`, `\\(${16 * cK}n\\)`]);
        const st = altAsk(idx, `Simplify \\((2n + ${cK})^2 - (2n - ${cK})^2\\) to prove divisibility by ${ans}.`, `بسّط \\((2n + ${cK})^2 - (2n - ${cK})^2\\) لإثبات قابليته للقسمة على ${ans}.`, ctxEn, ctxAr, 'algebraic proof', 'البرهان الجبري');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper: '8300-1H',
          sol: `Difference of squares yields \\((${2 * cK})(4n) = ${ans}n\\), always a multiple of ${ans}.`, sol_ar: `بفرق المربعين نحصل على \\(${ans}n\\).`,
          hints: [`Expand both squares or apply difference of squares.`, `Watch negative sign distribution.`, `Combine the n terms.`],
          hints_ar: [`استخدم فرق المربعين.`, `انتبه للإشارات عند الطرح.`, `اجمع الحدود.`], subskill: 'alg-proof' };
      }
      if (m === 5) {
        const p = 3 + k, q = 2 + (k % 5);
        const ch = H.numChoices(`\\(x = \\frac{${p}y + ${q}}{${q} - y}\\)`, [`\\(x = \\frac{${p}y - ${q}}{${q} - y}\\)`, `\\(x = \\frac{${p}y + ${q}}{y - ${q}}\\)`, `\\(x = \\frac{y + ${q}}{${q} - ${p}y}\\)`, `\\(x = \\frac{${q} - y}{${p}y + ${q}}\\)`]);
        const st = altAsk(idx, `Make \\(x\\) the subject of the formula \\(y = \\dfrac{${q}x - ${q}}{x + ${p}}\\).`, `اجعل \\(x\\) موضع القانون في \\(y = \\dfrac{${q}x - ${q}}{x + ${p}}\\).`, ctxEn, ctxAr, 'subject rearrangement', 'موضع القانون');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper,
          sol: `\\(xy + ${p}y = ${q}x - ${q} \\implies x(${q} - y) = ${p}y + ${q} \\implies x = \\frac{${p}y + ${q}}{${q} - y}\\).`, sol_ar: `بضرب المقام وعزل \\(x\\) نحصل على \\(x = \\frac{${p}y+${q}}{${q}-y}\\).`,
          hints: [`Multiply both sides by (x + ${p}).`, `Collect all x-terms together.`, `Factor out x and divide.`],
          hints_ar: [`اضرب الطرفين في المقام.`, `اجمع حدود x في طرف.`, `استخرج x عاملاً مشتركاً.`], subskill: 'chg-subj' };
      }
      if (m === 6) {
        const x1 = 40 + k * 3, x2 = x1 - (2 + (k % 4) * 2), ans = x1 * x1 - x2 * x2;
        const ch = H.numChoices(`\\(${ans}\\)`, [`\\(${(x1 - x2) * (x1 - x2)}\\)`, `\\(${ans + 20}\\)`, `\\(${ans - 12}\\)`, `\\(${(x1 + x2) * 2}\\)`]);
        const st = altAsk(idx, `Calculate \\(${x1}^2 - ${x2}^2\\) mentally using an algebraic identity.`, `احسب \\(${x1}^2 - ${x2}^2\\) ذهنياً باستخدام فرق المربعين.`, ctxEn, ctxAr, 'mental difference of squares', 'فرق مربعين ذهني');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper: '8300-1H',
          sol: `\\((${x1}-${x2})(${x1}+${x2}) = ${x1 - x2} \\times ${x1 + x2} = ${ans}\\).`, sol_ar: `\\(${x1 - x2}\\times${x1 + x2} = ${ans}\\).`,
          hints: [`Use a^2 - b^2 = (a-b)(a+b).`, `Compute difference and sum separately.`, `Multiply them.`],
          hints_ar: [`استخدم فرق المربعين.`, `احسب الفرق والمجموع.`, `اضرب الناتجين.`],
          sympyCert: `EXPECTED = ${x1}**2 - ${x2}**2`, subskill: 'dos-num' };
      }
      if (m === 7) {
        const mS = 2 + k, kC = 1 + (k % 6), disc = mS * mS + 4 * kC;
        const fig = H.makeFnFig(`${mS}*x + ${kC}`, [-2, 4], [-2, 4 * mS + kC + 2], `y = ${mS}x + ${kC}`, `Line vs Parabola (m=${mS}, c=${kC})`, `Linear line intersecting y = x^2`);
        const ch = H.numChoices(`\\(${disc}\\)`, [`\\(${mS * mS - 4 * kC}\\)`, `\\(${mS * mS + 2 * kC}\\)`, `\\(${disc + 4}\\)`, `\\(${mS + 4 * kC}\\)`]);
        const st = altAsk(idx, `Find the discriminant of the quadratic formed by equating \\(y = x^2\\) and \\(y = ${mS}x + ${kC}\\) shown.`, `أوجد مميز المعادلة الناتجة عن تقاطع \\(y = x^2\\) و \\(y = ${mS}x + ${kC}\\).`, ctxEn, ctxAr, 'intersection discriminant', 'مميز التقاطع');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: !isNonCalc, paper, figure: fig,
          sol: `\\(x^2 - ${mS}x - ${kC} = 0 \\implies \\Delta = ${mS}^2 + 4(${kC}) = ${disc}\\).`, sol_ar: `المميز \\(\\Delta = ${disc}\\).`,
          hints: [`Move all terms to one side.`, `Read a=1, b=-${mS}, c=-${kC}.`, `Compute b^2 - 4ac.`],
          hints_ar: [`اجمع الحدود مع الصفر.`, `حدّد المعاملات.`, `احسب المميز.`],
          sympyCert: `EXPECTED = (${-mS})**2 - 4*1*(${-kC})`, subskill: 'quad-disc' };
      }
      if (m === 8) {
        const r1 = 1 + (k % 4), r2 = 2 + Math.floor(k / 2), r3 = 3 + (k % 5), cx = r1 * r2 + r1 * r3 + r2 * r3;
        const ch = H.numChoices(`\\(${cx}\\)`, [`\\(${r1 + r2 + r3}\\)`, `\\(${r1 * r2 * r3}\\)`, `\\(${cx + r1}\\)`, `\\(${cx - r2}\\)`]);
        const st = altAsk(idx, `Extract the coefficient of \\(x\\) in the expansion of \\((x+${r1})(x+${r2})(x+${r3})\\).`, `أوجد معامل \\(x\\) في مفكوك \\((x+${r1})(x+${r2})(x+${r3})\\).`, ctxEn, ctxAr, 'triple bracket', 'ثلاثة أقواس');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper,
          sol: `Sum pairwise products: \\(${r1 * r2}+${r1 * r3}+${r2 * r3}=${cx}\\).`, sol_ar: `مجموع حواصل الضرب الثنائية يساوي ${cx}.`,
          hints: [`Multiply first two brackets.`, `Collect only linear x terms.`, `Add pairwise products.`],
          hints_ar: [`اضرب أول قوسين.`, `تابع حدود x فقط.`, `اجمع الحواصل الثنائية.`],
          sympyCert: `EXPECTED = ${r1}*${r2} + ${r1}*${r3} + ${r2}*${r3}`, subskill: 'triple-br' };
      }
      if (m === 9) {
        const p = 2 + k, q = 1 + (k % 7);
        const tbl = H.makeTableFig(['Form', 'Match'], [['Factored', `(x+${p})(x+${q})`], ['Expanded', 'x² + ax + b']], `Identity Table (p=${p}, q=${q})`, `Comparing coefficients of quadratic identity`);
        const ch = H.numChoices(`\\(a=${p + q}, b=${p * q}\\)`, [`\\(a=${p * q}, b=${p + q}\\)`, `\\(a=${Math.abs(p - q)}, b=${p * q}\\)`, `\\(a=${p + q + 1}, b=${p * q}\\)`, `\\(a=${p + q}, b=${p * q + 2}\\)`]);
        const st = altAsk(idx, `Use the identity matching table above to find integer constants \\(a\\) and \\(b\\).`, `استخدم جدول المتطابقة لإيجاد الثابتين \\(a\\) و \\(b\\).`, ctxEn, ctxAr, 'identity matching', 'مطابقة المعاملات');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: tbl,
          sol: `\\((x+${p})(x+${q}) = x^2+${p + q}x+${p * q}\\).`, sol_ar: `بفك الأقواس يكون \\(a=${p + q}\\) و \\(b=${p * q}\\).`,
          hints: [`Expand the factored side.`, `Match x coefficient to a.`, `Match constant term to b.`],
          hints_ar: [`فك الأقواس.`, `طابق معامل x.`, `طابق الحد الثابت.`], subskill: 'id-match' };
      }
      if (m === 10) {
        const p = 2 + (k % 3), r = 1 + k, bnd = H.fracTex(r, p);
        const fig = H.makeFnFig(`${p}*x - ${r}`, [-2, 6], [-r - 2, 6 * p], `y = ${p}x − ${r}`, `Linear Function Boundary (k=${k + 1})`, `Linear inequality slope reference`);
        const ch = H.numChoices(`\\(x > ${bnd}\\)`, [`\\(x \\ge ${bnd}\\)`, `\\(x < ${bnd}\\)`, `\\(x > -${bnd}\\)`, `\\(x > ${r}\\)`]);
        const st = altAsk(idx, `Solve the linear inequality \\(${p}x - ${r} > 0\\) using the graphed boundary line.`, `حل المتباينة الخطية \\(${p}x - ${r} > 0\\) بالاستعانة بالرسم.`, ctxEn, ctxAr, 'linear inequality', 'المتباينة الخطية');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: fig,
          sol: `\\(${p}x > ${r} \\implies x > ${bnd}\\).`, sol_ar: `بحل المتباينة نحصل على \\(x > ${bnd}\\).`,
          hints: [`Add ${r} to both sides.`, `Divide by positive ${p}.`, `Keep strict > symbol.`],
          hints_ar: [`أضف ${r} للطرفين.`, `اقسم على ${p}.`, `احتفظ بعلامة الأكبر تماماً.`], subskill: 'lin-ineq' };
      }
      const cA = 2 + k;
      const fig = H.makeFnFig(`x*x - ${cA}`, [-4, 4], [-cA - 2, 16 - cA], `y = x² − ${cA}`, `Parabola x² − ${cA}`, `Difference of squares root check`);
      const ch = H.numChoices(`\\(x^2 - ${cA * cA}\\)`, [`\\(x^2 + ${cA * cA}\\)`, `\\(x^2 - ${2 * cA}\\)`, `\\(x^2 - ${cA}x\\)`, `\\(${cA}x^2 - 1\\)`]);
      const st = altAsk(idx, `Expand the conjugate product \\((x - ${cA})(x + ${cA})\\) matching the parabola graph.`, `فكّ حاصل ضرب المترافقين \\((x - ${cA})(x + ${cA})\\) المطابق للمنحنى البياني.`, ctxEn, ctxAr, 'conjugate expansion', 'المترافقات الجبرية');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: fig,
        sol: `Cross terms cancel: \\(x^2 - ${cA * cA}\\).`, sol_ar: `تُلغى الحدود الوسطى وينتج \\(x^2 - ${cA * cA}\\).`,
        hints: [`Expand the brackets using FOIL.`, `Notice +${cA}x and -${cA}x cancel.`, `Square ${cA} and subtract it.`],
        hints_ar: [`فكّ الأقواس.`, `يُلغى الحدان المتعاكسان.`, `ربّع ${cA}.`],
        sympyCert: `EXPECTED = sp.expand((sp.Symbol('x')-${cA})*(sp.Symbol('x')+${cA}))`, subskill: 'conj-exp' };
    }

    // ─── CH 3: Ratio, Proportion & Rates (strictly unique u4 per branch!) ───
    if (ci === 2) {
      if (m % 4 === 0) {
        const orig = 120 + u4 * 25;
        const pct = [10, 15, 20, 25, 30, 40][u4 % 6];
        const sale = Number((orig * (1 - pct / 100)).toFixed(2));
        const fig = H.makeBarFig(['Original', 'After Discount'], [orig, Math.round(sale)], `Reverse Discount ${pct}% (£${sale})`, `Percentage reduction comparison bar chart`);
        const ch = H.numChoices(`£${orig}`, [`£${Number((sale * (1 + pct / 100)).toFixed(2))}`, `£${orig + pct}`, `£${orig - 15}`, `£${Math.round(sale * 1.5)}`]);
        const st = altAsk(idx, `After a ${pct}% price reduction shown in the bar chart, a batch costs £${sale}. Compute the original price.`, `بعد خصم ${pct}% كما في المخطط أصبح السعر £${sale}. احسب السعر الأصلي.`, ctxEn, ctxAr, 'reverse percentage', 'النسبة العكسية');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: true, paper, figure: fig,
          sol: `Divide £${sale} by \\(${(1 - pct / 100).toFixed(2)}\\) to get £${orig}.`, sol_ar: `نقسم على \\(${(1 - pct / 100).toFixed(2)}\\) فنحصل على £${orig}.`,
          hints: [`Find remaining percentage 100% - ${pct}%.`, `Write as decimal multiplier.`, `Divide sale price by that multiplier.`], hints_ar: [`أوجد النسبة المتبقية.`, `حوّلها لمعامل عشري.`, `اقسم السعر الجديد على المعامل.`],
          sympyCert: `EXPECTED = sp.Rational(${Math.round(sale * 100)}, ${100 - pct})`, subskill: `rev-pct-b${m}` };
      }
      if (m % 4 === 1) {
        const kc = 2 + u4, x1 = 2 + (u4 % 5), x2 = x1 + 2 + (u4 % 3);
        const y1 = kc * x1 * x1, y2 = kc * x2 * x2;
        const tbl = H.makeTableFig(['x', 'y'], [[String(x1), String(y1)], [String(x2), '?']], `Direct Square Law (k=${kc})`, `Tabulated quadratic variation values`);
        const ch = H.numChoices(`\\(${y2}\\)`, [`\\(${kc * x2}\\)`, `\\(${Math.round(y1 * x2 / x1)}\\)`, `\\(${y2 + kc}\\)`, `\\(${y2 - x2}\\)`]);
        const st = altAsk(idx, `If \\(y \\propto x^2\\) using the table above, calculate the missing \\(y\\) when \\(x = ${x2}\\).`, `إذا كانت \\(y \\propto x^2\\) بالجدول، احسب \\(y\\) عند \\(x = ${x2}\\).`, ctxEn, ctxAr, 'direct square proportion', 'التناسب التربيعي');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: !isNonCalc, paper, figure: tbl,
          sol: `\\(k = ${y1}/${x1}^2 = ${kc}\\), so \\(y = ${kc}(${x2}^2) = ${y2}\\).`, sol_ar: `الثابت ${kc} إذن \\(y = ${y2}\\).`,
          hints: [`Write y = k*x^2.`, `Solve for k from row 1.`, `Substitute x = ${x2}.`], hints_ar: [`اكتب معادلة التناسب.`, `أوجد k.`, `عوّض x.`],
          sympyCert: `EXPECTED = ${kc}*(${x2}**2)`, subskill: `dir-sq-b${m}` };
      }
      if (m % 4 === 2) {
        const P = 1000 + u4 * 150, r = 3 + (u4 % 9), t = 2 + (u4 % 4);
        const amt = Number((P * Math.pow(1 + r / 100, t)).toFixed(2));
        const fig = H.makeFnFig(`${P}*(1+${r / 100})^x`, [0, t + 2], [P * 0.9, Math.round(amt * 1.25)], `£${P} at ${r}%`, `Compound Interest £${P} at ${r}%`, `Exponential compound savings curve`);
        const ch = H.numChoices(`£${amt}`, [`£${Number((P * (1 + (r * t) / 100)).toFixed(2))}`, `£${Number((amt * 1.03).toFixed(2))}`, `£${Number((amt - 45).toFixed(2))}`, `£${Number((P * Math.pow(1 + r / 100, t - 1)).toFixed(2))}`]);
        const st = altAsk(idx, `£${P} earns ${r}% compound interest yearly for ${t} years (graphed). Determine the closing balance.`, `يُستثمر £${P} بفائدة مركبة ${r}% لمدة ${t} سنوات وفق المنحنى البياني. احسب الرصيد الختامي.`, ctxEn, ctxAr, 'compound interest', 'الفائدة المركبة');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: true, paper, figure: fig,
          sol: `\\(${P} \\times ${(1 + r / 100).toFixed(2)}^{${t}} = £${amt}\\).`, sol_ar: `الرصيد النهائي £${amt}.`,
          hints: [`Form growth multiplier.`, `Raise to power ${t}.`, `Multiply by £${P}.`], hints_ar: [`اكتب معامل النمو.`, `ارفع للأس ${t}.`, `اضرب في المبلغ.`], subskill: `comp-int-b${m}` };
      }
      const x1 = 3 + (u4 % 9), y1 = 2 + (u4 % 7), unit = 10 + u4;
      const small = x1 * unit, big = y1 * unit, tot = (x1 + y1) * unit;
      const ch = H.numChoices(`\\(${tot}\\)`, [`\\(${small}\\)`, `\\(${big}\\)`, `\\(${tot + 20}\\)`, `\\(${tot - 10}\\)`]);
      const st = altAsk(idx, `Two accounts share money in ratio \\(${x1}:${y1}\\). First share equals ${small}; calculate the total sum.`, `يُقسّم مبلغ بنسبة \\(${x1}:${y1}\\) ونصيب الأول ${small}. احسب المجموع الكلي.`, ctxEn, ctxAr, 'ratio sharing', 'تقسيم النسبة');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper: '8300-1H',
        sol: `1 part = ${unit}, total = \\((${x1}+${y1}) \\times ${unit} = ${tot}\\).`, sol_ar: `قيمة الجزء ${unit} والمجموع الكلي ${tot}.`,
        hints: [`Divide ${small} by ${x1} for one part.`, `Add both ratio parts.`, `Multiply total parts by one part.`], hints_ar: [`اقسم لإيجاد قيمة الجزء.`, `اجمع أجزاء النسبة.`, `اضرب عدد الأجزاء في قيمة الجزء.`],
        sympyCert: `EXPECTED = (${x1}+${y1})*${unit}`, subskill: `rat-share-b${m}` };
    }

    // ─── CH 4: Functions, Sequences & Graphs (unique u3!) ───
    if (ci === 3) {
      if (m % 3 === 0) {
        const qa = 1 + (u3 % 4), qb = u3 - 10, qc = 2 + (u3 % 9);
        const terms = [1, 2, 3, 4].map((n) => qa * n * n + qb * n + qc);
        const tbl = H.makeTableFig(['n', '1', '2', '3', '4'], [['u_n', ...terms.map(String)]], `Quadratic Sequence (a=${qa}, n=1..4)`, `First four terms for nth-term derivation`);
        const ans = `\\(${H.quadTex(qa, qb, qc, 'n')}\\)`;
        const ch = H.numChoices(ans, [`\\(${H.quadTex(qa * 2, qb, qc, 'n')}\\)`, `\\(${H.quadTex(qa, qb + 1, qc, 'n')}\\)`, `\\(${H.quadTex(qa, qb, qc + 2, 'n')}\\)`, `\\(${H.quadTex(qa, qb - 1, qc + 1, 'n')}\\)`]);
        const st = altAsk(idx, `Find the nth term formula \\(u_n\\) for the quadratic sequence in the table.`, `أوجد قاعدة الحد النوني للمتتالية التربيعية بالجدول.`, ctxEn, ctxAr, 'quadratic sequence', 'المتتالية التربيعية');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: tbl,
          sol: `Second difference is ${2 * qa}, so \\(a=${qa}\\), leaving linear remainder giving \\(${H.quadTex(qa, qb, qc, 'n')}\\).`,
          sol_ar: `الفرق الثاني ${2 * qa} ومنه الحد النوني \\(${H.quadTex(qa, qb, qc, 'n')}\\).`,
          hints: [`Find second differences.`, `Halve to get a.`, `Subtract a*n^2.`], hints_ar: [`احسب الفرق الثاني.`, `اقسم على 2.`, `اطرح a*n^2.`], subskill: `qseq-b${m}` };
      }
      if (m % 3 === 1) {
        const fm = 2 + (u3 % 8), fc = 1 + u3, xV = 2 + (u3 % 5), subC = 1 + (u3 % 4);
        const gx = xV * xV - subC, fgx = fm * gx + fc;
        const fig = Object.assign(
          H.makeFnFig(`${fm}*x + ${fc}`, [-2, 5], [-subC - 1, fm * 5 + fc + 2], `f(x) = ${fm}x+${fc}`, `Composite Pair f(x)=${fm}x+${fc}, g(x)=x²−${subC}`, `Outer linear and inner quadratic functions`),
          { fns: [{ fn: `${fm}*x + ${fc}`, label: `f(x) = ${fm}x+${fc}` }, { fn: `x*x - ${subC}`, label: `g(x) = x²−${subC}` }] }
        );
        const ch = H.numChoices(`\\(${fgx}\\)`, [`\\(${fgx + fc}\\)`, `\\(${gx}\\)`, `\\(${fgx - fm}\\)`, `\\(${(fm * xV + fc) * 2}\\)`]);
        const st = altAsk(idx, `Given \\(f(x) = ${fm}x + ${fc}\\) (graphed) and \\(g(x) = x^2 - ${subC}\\), find \\(fg(${xV})\\).`, `إذا كانت \\(f(x)=${fm}x+${fc}\\) و \\(g(x)=x^2-${subC}\\)، فاحسب \\(fg(${xV})\\).`, ctxEn, ctxAr, 'composite functions', 'تركيب الدوال');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper: '8300-1H', figure: fig,
          sol: `\\(g(${xV})=${gx}\\), then \\(f(${gx})=${fgx}\\).`, sol_ar: `نحسب الداخلية ثم الخارجية فنحصل على ${fgx}.`,
          hints: [`Evaluate g(${xV}) first.`, `Feed result into f.`, `Check arithmetic.`], hints_ar: [`احسب g أولاً.`, `عوّض في f.`, `تحقق.`],
          sympyCert: `EXPECTED = ${fm}*(${xV}**2 - ${subC}) + ${fc}`, subskill: `comp-b${m}` };
      }
      // Fixed equal-distractor bug: p starts at 2 (never 1!)
      const p = 2 + (u3 % 6), q = 2 + u3;
      const fig = H.makeFnFig(`${p}*x + ${q}`, [-3, 4], [-2, 4 * p + q + 2], `y = ${p}x+${q}`, `Linear Map y = ${p}x + ${q}`, `Line for inverse reflection`, [{ x: 0, y: q, label: '' }]);
      const ans = `\\(\\frac{x - ${q}}{${p}}\\)`;
      const ch = H.numChoices(ans, [`\\(\\frac{x + ${q}}{${p}}\\)`, `\\(${p}x - ${q}\\)`, `\\(\\frac{${q} - x}{${p}}\\)`, `\\(x + ${q + p}\\)`]);
      const st = altAsk(idx, `Find the inverse function \\(f^{-1}(x)\\) of \\(f(x) = ${p}x + ${q}\\) plotted above.`, `أوجد الدالة العكسية لـ \\(f(x) = ${p}x + ${q}\\).`, ctxEn, ctxAr, 'inverse function', 'الدالة العكسية');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: !isNonCalc, paper, figure: fig,
        sol: `Swap \\(x, y\\) and isolate \\(y\\): ${ans}.`, sol_ar: `بتبديل المتغيرين وعزل \\(y\\) نجد ${ans}.`,
        hints: [`Swap x and y.`, `Subtract ${q} from both sides.`, `Divide both sides by ${p}.`], hints_ar: [`بدّل المتغيرين.`, `اطرح ${q} من الطرفين.`, `اقسم الطرفين على ${p}.`], subskill: `inv-b${m}` };
    }

    // ─── CH 5: Geometry, Circles & Mensuration (unique u3!) ───
    if (ci === 4) {
      if (m % 3 === 0) {
        const r = 3 + u3, ang = 30 + ((u3 * 7) % 140);
        const fig = H.makeCircleFig(r, `${ang}°`, ang, `Sector r=${r} cm, θ=${ang}°`, `Circle sector area measurement`);
        const frac = H.fracTex(ang * r * r, 360);
        const ch = H.numChoices(`\\(${frac}\\pi\\text{ cm}^2\\)`, [`\\(${H.fracTex(ang * 2 * r, 360)}\\pi\\text{ cm}^2\\)`, `\\(${r * r}\\pi\\text{ cm}^2\\)`, `\\(${H.fracTex(ang * r * r, 180)}\\pi\\text{ cm}^2\\)`, `\\(${r + ang}\\pi\\text{ cm}^2\\)`]);
        const st = altAsk(idx, `Calculate exact sector area for radius ${r} cm and central angle \\(${ang}^\\circ\\) shown, in terms of \\(\\pi\\).`, `احسب مساحة القطاع الموضح بدلالة \\(\\pi\\).`, ctxEn, ctxAr, 'sector area', 'مساحة القطاع');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper: '8300-1H', figure: fig,
          sol: `\\(\\frac{${ang}}{360}\\pi(${r}^2) = ${frac}\\pi\\text{ cm}^2\\).`, sol_ar: `المساحة \\(${frac}\\pi\\text{ cm}^2\\).`,
          hints: [`Use (theta/360) * pi * r^2.`, `Square radius ${r}.`, `Simplify fraction.`], hints_ar: [`استخدم قانون مساحة القطاع.`, `ربّع نصف القطر.`, `بسّط الكسر.`], subskill: `sec-b${m}` };
      }
      if (m % 3 === 1) {
        const rC = 2 + (u3 % 11), hC = 4 + u3;
        const fig = H.make3DSolidFig('cylinder', { radius: rC, height: hC }, `Cylinder r=${rC}, h=${hC}`, `Right cylinder volume schematic`);
        const vPi = rC * rC * hC;
        const ch = H.numChoices(`\\(${vPi}\\pi\\text{ cm}^3\\)`, [`\\(${2 * rC * hC}\\pi\\text{ cm}^3\\)`, `\\(${rC * hC}\\pi\\text{ cm}^3\\)`, `\\(${vPi * 2}\\pi\\text{ cm}^3\\)`, `\\(${Math.round(vPi / 3) + 1}\\pi\\text{ cm}^3\\)`]);
        const st = altAsk(idx, `Find exact volume of the solid cylinder shown (radius ${rC} cm, height ${hC} cm) in terms of \\(\\pi\\).`, `أوجد الحجم الدقيق للأسطوانة الموضحة بدلالة \\(\\pi\\).`, ctxEn, ctxAr, 'cylinder volume', 'حجم الأسطوانة');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: !isNonCalc, paper, figure: fig,
          sol: `\\(\\pi r^2 h = ${vPi}\\pi\\text{ cm}^3\\).`, sol_ar: `الحجم \\(${vPi}\\pi\\text{ cm}^3\\).`,
          hints: [`Use pi*r^2*h.`, `Square radius first.`, `Multiply by height.`], hints_ar: [`طبّق قانون حجم الأسطوانة.`, `ربّع نصف القطر.`, `اضرب في الارتفاع.`], subskill: `cyl-b${m}` };
      }
      const nS = 5 + u3;
      const ext = Number((360 / nS).toFixed(2)), intA = Number((180 - ext).toFixed(2));
      const tbl = H.makeTableFig(['Polygon', 'Sides n'], [['Regular', String(nS)]], `Regular Polygon (${nS}-gon)`, `Side count for interior angle calculation`);
      const ch = H.numChoices(`\\(${intA}^\\circ\\)`, [`\\(${ext}^\\circ\\)`, `\\(${Number((intA + 5).toFixed(2))}^\\circ\\)`, `\\(${(nS - 2) * 180}^\\circ\\)`, `\\(${Number((intA - 8).toFixed(2))}^\\circ\\)`]);
      const st = altAsk(idx, `From the regular polygon table above (${nS} sides), calculate one interior angle to 2 d.p.`, `من الجدول لمضلع منتظم ذي ${nS} أضلاع، احسب الزاوية الداخلية.`, ctxEn, ctxAr, 'polygon angle', 'زوايا المضلع');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: true, paper, figure: tbl,
        sol: `Exterior = \\(360/${nS} = ${ext}^\\circ\\), interior = \\(180 - ${ext} = ${intA}^\\circ\\).`, sol_ar: `الداخلية تساوي \\(${intA}^\\circ\\).`,
        hints: [`Find exterior angle 360/n.`, `Subtract from 180.`, `Round to 2 d.p.`], hints_ar: [`اقسم 360 على عدد الأضلاع.`, `اطرح من 180.`, `قرّب لمنزلتين.`], subskill: `poly-b${m}` };
    }

    // ─── CH 6: Trig, Bearings & Vectors (unique u3!) ───
    if (ci === 5) {
      if (m % 3 === 0) {
        const sA = 5 + (u3 % 12), sB = 7 + u3, ang = u3 % 2 === 0 ? 60 : 120;
        const sq = ang === 60 ? sA * sA + sB * sB - sA * sB : sA * sA + sB * sB + sA * sB;
        const sideC = Number(Math.sqrt(sq).toFixed(2));
        const fig = H.makeTriangleFig(['A', 'B', 'C'], [`${sA} cm`, `${sB} cm`, '?'], ['', `${ang}°`, ''], `Triangle ABC (${sA}, ${sB}, ${ang}°)`, `Cosine rule non-right triangle`);
        const ch = H.numChoices(`\\(${sideC}\\text{ cm}\\)`, [`\\(${sq}\\text{ cm}\\)`, `\\(${Number(Math.sqrt(sA * sA + sB * sB).toFixed(2))}\\text{ cm}\\)`, `\\(${sA + sB}\\text{ cm}\\)`, `\\(${Number((sideC + 1.4).toFixed(2))}\\text{ cm}\\)`]);
        const st = altAsk(idx, `Apply the Cosine Rule to triangle ABC shown (${sA} cm, ${sB} cm, included \\(${ang}^\\circ\\)) to find the opposite side.`, `طبّق قانون جيب التمام للمثلث ABC الموضح لإيجاد الضلع المقابل.`, ctxEn, ctxAr, 'cosine rule', 'قانون جيب التمام');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: true, paper, figure: fig,
          sol: `\\(c = \\sqrt{${sq}} \\approx ${sideC}\\text{ cm}\\).`, sol_ar: `طول الضلع المقابل \\(${sideC}\\text{ cm}\\).`,
          hints: [`Apply c^2 = a^2 + b^2 - 2ab cos C.`, `Remember cos 120 = -0.5.`, `Take the square root.`], hints_ar: [`استخدم قانون جيب التمام.`, `انتبه لإشارة جيب تمام 120.`, `خذ الجذر.`], subskill: `cos-b${m}` };
      }
      if (m % 3 === 1) {
        const vx = 3 + u3, vy = 4 + (u3 % 11), sq = vx * vx + vy * vy;
        const tbl = H.makeTableFig(['Vector', 'x', 'y'], [['v', String(vx), String(-vy)]], `Column Vector v (${vx}, -${vy})`, `Vector components for Euclidean magnitude`);
        const ch = H.numChoices(`\\(\\sqrt{${sq}}\\)`, [`\\(${vx + vy}\\)`, `\\(${sq}\\)`, `\\(\\sqrt{${sq + 3}}\\)`, `\\(${Math.abs(vx - vy)}\\)`]);
        const st = altAsk(idx, `From the component table, compute the exact length \\(|\\mathbf{v}|\\) of the vector.`, `من جدول المركبات احسب مقدار المتجه \\(|\\mathbf{v}|\\).`, ctxEn, ctxAr, 'vector magnitude', 'مقدار المتجه');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper: '8300-1H', figure: tbl,
          sol: `\\(\\sqrt{${vx}^2 + (-${vy})^2} = \\sqrt{${sq}}\\).`, sol_ar: `المقدار \\(\\sqrt{${sq}}\\).`,
          hints: [`Square both components.`, `Add the squares.`, `Take square root.`], hints_ar: [`ربّع المركبتين.`, `اجمع المربعين.`, `خذ الجذر.`],
          sympyCert: `EXPECTED = sp.sqrt(${sq})`, subskill: `vmag-b${m}` };
      }
      const b1 = 10 + u3 * 3, rev = b1 + 180;
      const fig = H.makeCircleFig(5 + (u3 % 6), `${String(b1).padStart(3, '0')}°`, b1, `Bearing ${String(b1).padStart(3, '0')}° Reference`, `Clockwise bearing angle measured from North`);
      const ch = H.numChoices(`\\(${rev}^\\circ\\)`, [`\\(${String(180 - b1).padStart(3, '0')}^\\circ\\)`, `\\(${360 - b1}^\\circ\\)`, `\\(${rev - 60}^\\circ\\)`, `\\(${String(b1).padStart(3, '0')}^\\circ\\)`]);
      const st = altAsk(idx, `Bearing of P from Q is \\(${String(b1).padStart(3, '0')}^\\circ\\) as illustrated. State the reverse bearing of Q from P.`, `اتجاه P من Q هو \\(${String(b1).padStart(3, '0')}^\\circ\\). ما الاتجاه العكسي؟`, ctxEn, ctxAr, 'reverse bearing', 'الاتجاه العكسي');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper: '8300-1H', figure: fig,
        sol: `Add \\(180^\\circ\\): \\(${rev}^\\circ\\).`, sol_ar: `نضيف 180 فنحصل على \\(${rev}^\\circ\\).`,
        hints: [`Use co-interior North lines.`, `Add 180 when under 180.`, `Keep three digits.`], hints_ar: [`استخدم خطي الشمال المتوازيين.`, `أضف 180.`, `اكتب بثلاثة أرقام.`],
        sympyCert: `EXPECTED = ${rev}`, subskill: `brg-b${m}` };
    }

    // ─── CH 7: Matrices & Introductory Calculus (unique u3!) ───
    if (ci === 6) {
      if (m % 3 === 0) {
        const aM = 2 + u3, bM = 1 + (u3 % 9), cM = 1 + (u3 % 7), dM = 3 + (u3 % 11), det = aM * dM - bM * cM;
        const tbl = H.makeTableFig(['Col 1', 'Col 2'], [[String(aM), String(bM)], [String(cM), String(dM)]], `Matrix M (${aM}, ${bM}; ${cM}, ${dM})`, `2x2 matrix grid for determinant`);
        const ch = H.numChoices(`\\(${det}\\)`, [`\\(${aM * dM + bM * cM}\\)`, `\\(${bM * cM - aM * dM}\\)`, `\\(${det + 3}\\)`, `\\(${aM + dM}\\)`]);
        const st = altAsk(idx, `Compute \\(\\det(M)\\) for the \\(2\\times 2\\) matrix displayed in the table.`, `احسب محدد المصفوفة المعروضة في الجدول.`, ctxEn, ctxAr, 'matrix determinant', 'محدد المصفوفة');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper: '9260-2E', figure: tbl,
          sol: `\\(${aM}(${dM}) - ${bM}(${cM}) = ${det}\\).`, sol_ar: `المحدد يساوي ${det}.`,
          hints: [`Use ad - bc.`, `Main diagonal minus anti-diagonal.`, `Watch signs.`], hints_ar: [`طبّق ad - bc.`, `القطر الرئيس ناقص الثانوي.`, `انتبه للإشارات.`],
          sympyCert: `EXPECTED = ${det}`, subskill: `mdet-b${m}` };
      }
      if (m % 3 === 1) {
        const c1 = 1 + (u3 % 6), c2 = 2 + u3, x0 = 1 + (u3 % 4), grad = 3 * c1 * x0 * x0 - c2;
        const fig = H.makeFnFig(`${c1}*x*x*x - ${c2}*x`, [-2, 3], [-10, 26], `y = ${c1}x³−${c2}x`, `Cubic Curve c1=${c1}, c2=${c2}`, `Gradient evaluation curve at x = ${x0}`);
        const ch = H.numChoices(`\\(${grad}\\)`, [`\\(${grad + c2}\\)`, `\\(${6 * c1 * x0}\\)`, `\\(${grad - 2}\\)`, `\\(${c1 * x0 * x0 * x0 - c2 * x0}\\)`]);
        const st = altAsk(idx, `Differentiate \\(y = ${c1}x^3 - ${c2}x\\) graphed above and evaluate gradient at \\(x = ${x0}\\).`, `اشتق \\(y = ${c1}x^3 - ${c2}x\\) واحسب الميل عند \\(x = ${x0}\\).`, ctxEn, ctxAr, 'calculus gradient', 'ميل المماس');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: !isNonCalc, paper: '9233-P2', figure: fig,
          sol: `\\(y' = ${3 * c1}x^2 - ${c2} \\implies y'(${x0}) = ${grad}\\).`, sol_ar: `الميل يساوي ${grad}.`,
          hints: [`Apply power rule.`, `Substitute x = ${x0}.`, `Simplify the resulting gradient.`], hints_ar: [`طبّق قاعدة القوة.`, `عوّض x = ${x0}.`, `بسّط قيمة الميل.`],
          sympyCert: `x = sp.Symbol('x'); EXPECTED = sp.diff(${c1}*x**3 - ${c2}*x, x).subs(x, ${x0})`, subskill: `grad-b${m}` };
      }
      const cA = 1 + (u3 % 6), cB = 3 + u3, t0 = 2 + (u3 % 5), vel = 2 * cA * t0 + cB;
      const fig = H.makeFnFig(`${cA}*x*x + ${cB}*x`, [0, t0 + 2], [0, cA * (t0 + 2) * (t0 + 2) + cB * (t0 + 2)], 's(t)', `Motion s(t) = ${cA}t² + ${cB}t`, `Displacement curve for velocity differentiation`);
      const ch = H.numChoices(`\\(${vel}\\text{ m/s}\\)`, [`\\(${cA * t0 * t0 + cB * t0}\\text{ m/s}\\)`, `\\(${2 * cA}\\text{ m/s}\\)`, `\\(${vel - cB}\\text{ m/s}\\)`, `\\(${vel + 3}\\text{ m/s}\\)`]);
      const st = altAsk(idx, `A particle follows \\(s(t) = ${cA}t^2 + ${cB}t\\) (graphed curve). Calculate velocity at \\(t = ${t0}\\text{ s}\\).`, `يتحرك جسيم وفق المنحنى \\(s(t)=${cA}t^2+${cB}t\\). احسب السرعة عند \\(t=${t0}\\).`, ctxEn, ctxAr, 'kinematics velocity', 'السرعة اللحظية');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: true, paper: '9233-P2', figure: fig,
        sol: `\\(v(t)=${2 * cA}t+${cB}\\implies v(${t0})=${vel}\\text{ m/s}\\).`, sol_ar: `السرعة عند ${t0} هي ${vel}.`,
        hints: [`Differentiate s(t).`, `Substitute t = ${t0}.`, `Include m/s.`], hints_ar: [`اشتق الإزاحة.`, `عوّض t.`, `اكتب الوحدة.`],
        sympyCert: `t = sp.Symbol('t'); EXPECTED = sp.diff(${cA}*t**2 + ${cB}*t, t).subs(t, ${t0})`, subskill: `kin-b${m}` };
    }

    // ─── CH 8: Probability & Stats (unique u3!) ───
    if (m % 3 === 0) {
      const freq = 20 + u3 * 4, wC = [4, 5, 8, 10, 12, 20][u3 % 6], fd = Number((freq / wC).toFixed(2));
      const fig = H.makeHistFig([{ label: '0–10', val: Number((1.5 + u3 * 0.1).toFixed(1)) }, { label: `10–${10 + wC}`, val: fd }, { label: `${10 + wC}–50`, val: 2.2 }], `Histogram Width ${wC}, Freq ${freq}`, `Unequal class histogram bar`);
      const ch = H.numChoices(`\\(${fd}\\)`, [`\\(${freq}\\)`, `\\(${freq * wC}\\)`, `\\(${Number((fd * 2).toFixed(2))}\\)`, `\\(${Number((wC / freq).toFixed(2))}\\)`]);
      const st = altAsk(idx, `A class of width ${wC} holds ${freq} observations in the histogram shown. Calculate frequency density.`, `فئة طولها ${wC} تحوي ${freq} مشاهدة بالمدرج. احسب كثافة التكرار.`, ctxEn, ctxAr, 'frequency density', 'كثافة التكرار');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: !isNonCalc, paper, figure: fig,
        sol: `\\(${freq}/${wC}=${fd}\\).`, sol_ar: `كثافة التكرار تساوي ${fd}.`,
        hints: [`Divide frequency by width.`, `Bar area equals frequency.`, `Simplify to exact density.`], hints_ar: [`اقسم التكرار على طول الفئة.`, `مساحة العمود تمثل التكرار.`, `بسّط كثافة التكرار.`],
        sympyCert: `EXPECTED = sp.Rational(${freq}, ${wC})`, subskill: `fd-b${m}` };
    }
    if (m % 3 === 1) {
      const mn = 10 + u3 * 2, q1 = mn + 6, med = q1 + 8, q3 = med + 10 + (u3 % 9), mx = q3 + 9, iqr = q3 - q1;
      const fig = H.makeBoxFig(mn, q1, med, q3, mx, `Sample Boxplot Spread (u=${u3 + 1})`, `Five-number summary box plot`);
      const ch = H.numChoices(`\\(${iqr}\\)`, [`\\(${mx - mn}\\)`, `\\(${med - q1}\\)`, `\\(${q3 - med}\\)`, `\\(${iqr + 3}\\)`]);
      const st = altAsk(idx, `From the box plot illustrated, calculate the interquartile range (IQR).`, `من مخطط الصندوق المعروض احسب المدى الربيعي.`, ctxEn, ctxAr, 'boxplot IQR', 'المدى الربيعي');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: fig,
        sol: `\\(Q_3 - Q_1 = ${q3} - ${q1} = ${iqr}\\).`, sol_ar: `المدى الربيعي ${iqr}.`,
        hints: [`Read Q1 and Q3 from box edges.`, `Subtract Q1 from Q3.`, `Do not confuse with full range.`], hints_ar: [`اقرأ الربيعين.`, `اطرح Q1 من Q3.`, `تجنّب المدى الكلي.`],
        sympyCert: `EXPECTED = ${iqr}`, subskill: `iqr-b${m}` };
    }
    const r1 = 10 + u3 * 2, r2 = 6 + u3, c1 = 8 + u3, c2 = 12 + u3 * 2, colTot = r1 + c1, ans = H.fracTex(r1, colTot);
    const tbl = H.makeTwoWayTable(['Group A', 'Group B'], ['Pass', 'Retake'], [[r1, r2], [c1, c2]], `Two-Way Pass Table (u=${u3 + 1})`, `Contingency counts for conditional probability`);
    const ch = H.numChoices(`\\(${ans}\\)`, [`\\(${H.fracTex(r1, r1 + r2 + c1 + c2)}\\)`, `\\(${H.fracTex(r1, r1 + r2)}\\)`, `\\(${H.fracTex(c1, colTot)}\\)`, `\\(${H.fracTex(colTot, r1 + r2 + c1 + c2)}\\)`]);
    const st = altAsk(idx, `Using the two-way table above, given a participant passed, find the probability they are in Group A.`, `من الجدول المزدوج، إذا اجتاز المشارك فما احتمال أن يكون من المجموعة A؟`, ctxEn, ctxAr, 'two-way table', 'الجدول المزدوج');
    return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: !isNonCalc, paper, figure: tbl,
      sol: `Pass column total is ${colTot}; \\(P(A\\mid\\text{Pass}) = ${ans}\\).`, sol_ar: `الاحتمال الشرطي هو \\(${ans}\\).`,
      hints: [`Condition on the Pass column total.`, `Sum ${r1} and ${c1}.`, `Simplify fraction.`], hints_ar: [`احصر المقام في عمود الاجتياز.`, `اجمع العمود.`, `بسّط.`],
      sympyCert: `EXPECTED = sp.Rational(${r1}, ${colTot})`, subskill: `twt-b${m}` };
  }

  for (let ci = 0; ci < CH.length; ci++) {
    const ch = CH[ci];
    for (let idx = 0; idx < 168; idx++) {
      const diff = idx < 56 ? 'easy' : (idx < 112 ? 'medium' : 'hard');
      const d = genSkill(ci, idx);
      pool.push(H.makeMcq({
        id: `aqao-u${ci + 1}-q${String(idx + 1).padStart(3, '0')}`,
        domain: ch.domain, topicId: ch.id, subskillId: `${d.subskill}-${idx % 12}`,
        difficulty: diff, calc: d.calc, paper: d.paper, idx: globalIdx++,
        text: d.text, text_ar: d.text_ar, choicesEn: d.choicesEn, choicesAr: d.choicesAr,
        ansIdx: idx % 4, sol: d.sol, sol_ar: d.sol_ar, hints: d.hints, hints_ar: d.hints_ar,
        figure: d.figure, sympyCert: d.sympyCert,
        examArchetype: `AQA GCSE 8300 / OxfordAQA 9260–9233 · ${ch.label}`
      }));
    }
    for (let fi = 0; fi < 12; fi++) {
      const diff = fi < 4 ? 'easy' : (fi < 8 ? 'medium' : 'hard');
      const p1 = 2 + (fi % 3), k = 2 + fi;
      const fig = fi % 2 === 0
        ? H.makeFnFig(`${p1}*x + ${k}`, [-1, 5], [-1, 5 * p1 + k + 2], 'y = f(x)', `${ch.label} Model Line ${fi + 1}`, `Structured multi-part model for ${ch.label}`)
        : H.makeTableFig(['Stage', 'Value'], [['x = 1', String(p1 + k)], ['x = 2', String(2 * p1 + k)], ['x = 3', String(3 * p1 + k)]], `${ch.label} Model Table ${fi + 1}`, `Data values supporting structured parts (a)-(c)`);
      pool.push(H.makeStructured({
        id: `aqao-u${ci + 1}-frq${String(fi + 1).padStart(2, '0')}`,
        domain: ch.domain, topicId: ch.id, subskillId: `structured-part-${fi + 1}`,
        difficulty: diff, calc: fi % 3 !== 0, paper: fi % 2 === 0 ? '8300-2H' : '9233-P2', idx: globalIdx++, figure: fig,
        text: `In ${ch.label} (Problem ${fi + 1}), consider the linear model \\(f(x) = ${p1}x + ${k}\\) alongside the quadratic auxiliary \\(g(x) = x^2 - ${2 * p1}x + ${k}\\). Refer to the ${fi % 2 === 0 ? 'graph' : 'table'} provided.`,
        text_ar: `في محور ${ch.labelAr} (مسألة ${fi + 1})، ادرس الدالة الخطية \\(f(x) = ${p1}x + ${k}\\) والدالة التربيعية المساعدة \\(g(x) = x^2 - ${2 * p1}x + ${k}\\). ارجع إلى ${fi % 2 === 0 ? 'الرسم' : 'الجدول'} المرفق.`,
        parts: [
          { label: '(a)', marks: 2, inputType: 'numeric', prompt: `State \\(f(0)\\) and the constant gradient.`, prompt_ar: `اذكر \\(f(0)\\) والميل الثابت.`, answer: `f(0) = ${k}, slope = ${p1}`,
            markScheme: [{ code: 'M1', criterion: `Substitutes x = 0 correctly`, criterion_ar: `يعوّض x = 0`, marks: 1 }, { code: 'A1', criterion: `States f(0) = ${k} and slope ${p1}`, criterion_ar: `يجد القيمة والميل`, marks: 1 }] },
          { label: '(b)', marks: 3, inputType: 'algebraic', prompt: `Complete the square for \\(g(x)\\) and state the vertex.`, prompt_ar: `أكمل المربع لـ \\(g(x)\\) وحدّد الرأس.`, answer: `(x - ${p1})^2 + ${k - p1 * p1}`,
            markScheme: [{ code: 'M1', criterion: `Forms bracket (x - ${p1})^2`, criterion_ar: `يكوّن القوس المربع`, marks: 1 }, { code: 'M1', criterion: `Adjusts constant term`, criterion_ar: `يعدّل الثابت`, marks: 1 }, { code: 'A1', criterion: `States vertex (${p1}, ${k - p1 * p1})`, criterion_ar: `يكتب إحداثيي الرأس`, marks: 1 }] },
          { label: '(c)', marks: 3, inputType: 'algebraic', prompt: `Evaluate the discriminant of \\(f(x) = g(x)\\) and state the number of real intersections.`, prompt_ar: `احسب مميز \\(f(x) = g(x)\\) وعدد نقاط التقاطع.`, answer: `discriminant = ${9 * p1 * p1}`,
            markScheme: [{ code: 'M1', criterion: `Forms x^2 - ${3 * p1}x = 0`, criterion_ar: `يكوّن المعادلة`, marks: 1 }, { code: 'M1', criterion: `Computes discriminant`, criterion_ar: `يحسب المميز`, marks: 1 }, { code: 'A1', criterion: `Concludes 2 distinct real intersections`, criterion_ar: `يستنتج نقطتي تقاطع`, marks: 1 }] }
        ],
        sol: `(a) \\(f(0)=${k}\\), slope \\(${p1}\\). (b) Vertex \\((${p1}, ${k - p1 * p1})\\). (c) \\(\\Delta = ${9 * p1 * p1} > 0\\), giving 2 distinct real intersections.`,
        sol_ar: `(أ) القيمة ${k} والميل ${p1}. (ب) الرأس \\((${p1}, ${k - p1 * p1})\\). (ج) توجد نقطتا تقاطع حقيقيتان.`,
        hints: [`Evaluate f(0) directly.`, `Halve -${2 * p1} to complete the square.`, `Equate f(x) and g(x) and compute the discriminant.`],
        hints_ar: [`احسب f(0).`, `اقسم معامل x على 2 لإكمال المربع.`, `ساوِ الدالتين واحسب المميز.`]
      }));
    }
  }
  return pool;
}

module.exports = buildTrackO;
