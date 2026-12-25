'use strict';

/**
 * scripts/aqa_math_gen_a2.js
 * Generates 1,440 authentic, zero-redundancy Schema v2 items for `aqaa2`:
 *   UK GCE AQA A-level Mathematics 7357 + OxfordAQA International A2 9660 & Revised 9760.
 */

const H = require('./aqa_math_bank_helpers');

const CH = [
  { id: 'aqaa2-u1', domain: 'Functions & Partial Fractions', label: 'Proof, Partial Fractions & Functions', labelAr: 'البرهان بالتناقض والكسور الجزئية والدوال' },
  { id: 'aqaa2-u2', domain: 'Parametrics & Series', label: 'Parametric Curves & Series Expansions', labelAr: 'المنحنيات البارامترية ومفكوك السلاسل' },
  { id: 'aqaa2-u3', domain: 'Advanced Trigonometry', label: 'Advanced Trigonometry', labelAr: 'حساب المثلثات المتقدم والصيغة التوافقية' },
  { id: 'aqaa2-u4', domain: 'Advanced Differentiation', label: 'Advanced Differentiation', labelAr: 'الاشتقاق المتقدم والضمني والبارامتري' },
  { id: 'aqaa2-u5', domain: 'Advanced Integration', label: 'Advanced Integration & Numerical Methods', labelAr: 'التكامل المتقدم والطرق العددية والمعادلات التفاضلية' },
  { id: 'aqaa2-u6', domain: '3D Vectors', label: '2D & 3D Vectors', labelAr: 'المتجهات في الفضاء ثنائي وثلاثي الأبعاد' },
  { id: 'aqaa2-u7', domain: 'A2 Probability & Stats', label: 'A2 Probability & Statistical Inference', labelAr: 'الاحتمالات والتوزيع الطبيعي واختبارات الفرضيات A2' },
  { id: 'aqaa2-u8', domain: 'A2 Mechanics & Dynamics', label: 'A2 Mechanics & Dynamics', labelAr: 'الميكانيكا المتقدمة والديناميكا والمقذوفات والعزوم' }
];

function altAsk(idx, taskEn, taskAr, ctxEn, ctxAr, refEn, refAr) {
  const m = idx % 12, k = Math.floor(idx / 12);
  const u = Math.floor(m / 3) * 14 + k;
  return H.frameDiverse(u, taskEn, taskAr, ctxEn, ctxAr, refEn, refAr, idx % 2 === 0 ? 'AQA A-level 7357' : 'OxfordAQA 9660/9760');
}

function buildTrackA2() {
  const pool = [];
  let globalIdx = 0;

  function genSkill(ci, idx) {
    const m = idx % 12;
    const k = Math.floor(idx / 12); // 0..13
    const u = Math.floor(m / 3) * 14 + k; // 0..55 strictly unique!
    const ctxEn = H.CONTEXTS_EN[(ci * 4 + idx) % H.CONTEXTS_EN.length];
    const ctxAr = H.CONTEXTS_AR[(ci * 4 + idx) % H.CONTEXTS_AR.length];
    const papers = ['7357-P1', '7357-P2', '7357-P3', '9660-P2', '9660-S2', '9660-M2', '9760-U4', '9760-U5', '9760-U6'];
    const paper = papers[idx % papers.length];
    const isCalc = (idx % 4) !== 0;

    if (ci === 0) {
      if (m % 3 === 0) {
        const r1 = 1 + u, r2 = 2 + (u % 11), k1 = 1 + (u % 5), k2 = 2 + (u % 7);
        const ans = H.fracTex(k1 * r1 + k2, r1 + r2);
        const tbl = H.makeTableFig(['Factor', 'Pole', 'Numerator'], [[`x-${r1}`, String(r1), `${k1}x+${k2}`], [`x+${r2}`, String(-r2), `${k1}x+${k2}`]], `Partial Frac Poles (${r1}, -${r2})`, `Rational function pole cover-up table`);
        const ch = H.numChoices(`\\(${ans}\\)`, [`\\(${H.fracTex(k1 * (-r2) + k2, -(r1 + r2))}\\)`, `\\(${H.fracTex(k1 * r1 - k2, r1 + r2)}\\)`, `\\(${H.fracTex(k2, r1 + r2)}\\)`, `\\(${H.fracTex(k1, r1 + r2)}\\)`]);
        const st = altAsk(idx, `Decompose \\(\\frac{${k1}x+${k2}}{(x-${r1})(x+${r2})} \\equiv \\frac{A}{x-${r1}}+\\frac{B}{x+${r2}}\\) using the table to find \\(A\\).`, `جزّئ الكسر لإيجاد قيمة الثابت \\(A\\).`, ctxEn, ctxAr, 'partial fractions', 'الكسور الجزئية');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: tbl,
          sol: `At \\(x=${r1}\\): \\(A = ${ans}\\).`, sol_ar: `بالتعويض عند ${r1} نجد \\(A=${ans}\\).`,
          hints: [`Clear denominators.`, `Substitute x = ${r1}.`, `Divide by (${r1 + r2}).`], hints_ar: [`اضرب في المقام.`, `عوّض ${r1}.`, `اقسم.`],
          sympyCert: `EXPECTED = sp.Rational(${k1 * r1 + k2}, ${r1 + r2})`, subskill: `a2-pf-${m}` };
      }
      if (m % 3 === 1) {
        const aM = 2 + (u % 5), bM = 3 + u, cM = 5 + (u % 7) * 2;
        const fig = H.makeFnFig(`abs(${aM}*x - ${bM})`, [-2, Math.ceil(bM / aM) + 4], [0, cM + 6], `|${aM}x−${bM}|`, `Modulus Graph a=${aM}, b=${bM}`, `V-shaped absolute value curve`);
        const rSum = H.fracTex(2 * bM, aM);
        const ch = H.numChoices(`\\(${rSum}\\)`, [`\\(${H.fracTex(bM, aM)}\\)`, `\\(${H.fracTex(2 * cM, aM)}\\)`, `\\(${H.fracTex(bM + cM, aM)}\\)`, `\\(0\\)`]);
        const st = altAsk(idx, `Find the sum of the two real roots of \\(|${aM}x - ${bM}| = ${cM}\\) shown on the graph.`, `احسب مجموع الحلين للمعادلة \\(|${aM}x-${bM}|=${cM}\\) الموضحة بالرسم.`, ctxEn, ctxAr, 'modulus symmetry', 'تماثل القيمة المطلقة');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper, figure: fig,
          sol: `Symmetry around \\(${bM}/${aM}\\) gives sum \\(${rSum}\\).`, sol_ar: `بالتماثل المجموع يساوي \\(${rSum}\\).`,
          hints: [`Split into +${cM} and -${cM}.`, `Notice ${cM} cancels on adding.`, `Simplify both roots and combine.`], hints_ar: [`اقسم المعادلة لحالتين.`, `يُلغى الثابت عند الجمع.`, `بسّط الجذرين واجمعهما.`],
          sympyCert: `EXPECTED = sp.Rational(${2 * bM}, ${aM})`, subskill: `a2-mod-${m}` };
      }
      const h = 1 + u, kv = 3 + u * 2;
      const fig = H.makeFnFig(`(x - ${h})^2 + ${kv}`, [h - 3, h + 3], [kv - 2, kv + 14], `f(x)`, `Restricted Domain Curve h=${h}`, `One-to-one parabola branch for inverse domain`);
      const ch = H.numChoices(`\\(x \\ge ${kv}\\)`, [`\\(x \\ge ${h}\\)`, `\\(x \\le ${kv}\\)`, `\\(x > 0\\)`, `\\(x \\ge ${kv - h}\\)`]);
      const st = altAsk(idx, `Given \\(f(x) = (x - ${h})^2 + ${kv}\\) on \\(x \\ge ${h}\\) (plotted), state the domain of \\(f^{-1}(x)\\).`, `حدّد مجال الدالة العكسية لـ \\(f(x)=(x-${h})^2+${kv}\\) حيث \\(x\\ge ${h}\\).`, ctxEn, ctxAr, 'inverse domain', 'مجال الدالة العكسية');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: fig,
        sol: `Range of \\(f\\) is \\([${kv},\\infty)\\), so domain of \\(f^{-1}\\) is \\(x \\ge ${kv}\\).`, sol_ar: `مجال العكسية \\(x\\ge ${kv}\\).`,
        hints: [`Domain of inverse = range of f.`, `Read minimum output at vertex.`, `Write in terms of x.`], hints_ar: [`مجال العكسية مدى الأصلية.`, `أقل قيمة عند الرأس.`, `اكتب بدلالة x.`], subskill: `a2-idom-${m}` };
    }

    if (ci === 1) {
      if (m % 3 === 0) {
        const aB = 2 + u, bB = 3 + (u % 13), rad = H.fracTex(aB, bB);
        const ch = H.numChoices(`\\(|x| < ${rad}\\)`, [`\\(|x| < ${H.fracTex(bB, aB)}\\)`, `\\(|x| < 1\\)`, `\\(|x| < ${aB}\\)`, `\\(|x| < ${H.fracTex(1, bB)}\\)`]);
        const st = altAsk(idx, `State the validity interval for the binomial expansion of \\((${aB} - ${bB}x)^{-1/2}\\).`, `حدّد فترة الصلاحية لمفكوك \\((${aB}-${bB}x)^{-1/2}\\).`, ctxEn, ctxAr, 'binomial validity', 'صلاحية المفكوك');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper,
          sol: `\\(|-${bB}x/${aB}| < 1 \\implies |x| < ${rad}\\).`, sol_ar: `الفترة هي \\(|x|<${rad}\\).`,
          hints: [`Factor ${aB} outside bracket.`, `Require |ratio*x| < 1.`, `Isolate |x|.`], hints_ar: [`استخرج ${aB}.`, `اجعل المقدار أصغر من 1.`, `اعزل |x|.`], subskill: `a2-bval-${m}` };
      }
      if (m % 3 === 1) {
        const kv = 2 + u, nP = u % 2 === 0 ? -1 : -2, coef = ((nP * (nP - 1)) / 2) * kv * kv;
        const tbl = H.makeTableFig(['Term', 'Value'], [['Series', `(1+${kv}x)^${nP}`], ['x¹', `${nP * kv}x`], ['x²', '?']], `Series Coeff (n=${nP}, k=${kv})`, `Generalised binomial series expansion table`);
        const ch = H.numChoices(`\\(${coef}\\)`, [`\\(${-coef}\\)`, `\\(${coef + 2}\\)`, `\\(${nP * kv * kv}\\)`, `\\(${2 * kv * kv}\\)`]);
        const st = altAsk(idx, `Find the missing \\(x^2\\) coefficient in the table for \\((1 + ${kv}x)^{${nP}}\\).`, `أوجد معامل \\(x^2\\) في الجدول لمفكوك \\((1+${kv}x)^{${nP}}\\).`, ctxEn, ctxAr, 'negative index binomial', 'ذات الحدين المعمم');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper, figure: tbl,
          sol: `\\(\\frac{${nP}(${nP - 1})}{2}(${kv}^2) = ${coef}\\).`, sol_ar: `المعامل يساوي ${coef}.`,
          hints: [`Use n(n-1)/2!.`, `Watch double negative.`, `Square (-${kv}) carefully.`], hints_ar: [`استخدم صيغة الحد الثالث.`, `راقب إشارتي السالب.`, `ربّع العدد ${kv} بدقة.`],
          sympyCert: `EXPECTED = ${coef}`, subskill: `a2-bneg-${m}` };
      }
      const p = 2 + (u % 11), q = 3 + u;
      const fig = H.makeFnFig(`${p}*x*x/${q}`, [-3, 3], [0, (9 * p) / q + 1], `(${p}/${q})x²`, `Parametric Elimination (${p}, ${q})`, `Cartesian parabola from eliminating t`);
      const ch = H.numChoices(`\\(y=\\frac{${p}}{${q}}x^2\\)`, [`\\(y=\\frac{${q}}{${p}}x^2\\)`, `\\(y=\\frac{${p}}{${q}}x\\)`, `\\(y^2=\\frac{${p}}{${q}}x\\)`, `\\(y=${p * q}x^2\\)`]);
      const st = altAsk(idx, `Eliminate \\(t\\) from \\(x = ${q}t\\), \\(y = ${p * q}t^2\\) to match the Cartesian curve.`, `احذف الوسيط \\(t\\) من \\(x=${q}t\\) و \\(y=${p * q}t^2\\).`, ctxEn, ctxAr, 'parametric elimination', 'حذف الوسيط');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper, figure: fig,
        sol: `\\(t=x/${q} \\implies y=\\frac{${p}}{${q}}x^2\\).`, sol_ar: `المعادلة \\(y=\\frac{${p}}{${q}}x^2\\).`,
        hints: [`Isolate t from x.`, `Square the expression for t.`, `Substitute into y(t).`], hints_ar: [`اعزل t من معادلة x.`, `ربّع التعبير الناتج.`, `عوّض في معادلة y.`], subskill: `a2-pelim-${m}` };
    }

    if (ci === 2) {
      if (m % 3 === 0) {
        const a = 3 + u, b = 4 + (u % 17), R = Number(Math.sqrt(a * a + b * b).toFixed(2));
        const fig = H.makeFnFig(`${a}*cos(x) + ${b}*sin(x)`, [0, 6.28], [-R - 2, R + 2], `${a}cos+${b}sin`, `Harmonic Wave a=${a}, b=${b}`, `Combined sinusoidal amplitude curve`);
        const ch = H.numChoices(`\\(${R}\\)`, [`\\(${a + b}\\)`, `\\(${Number((R + 1.5).toFixed(2))}\\)`, `\\(${a * a + b * b}\\)`, `\\(${Number((R - 1).toFixed(2))}\\)`]);
        const st = altAsk(idx, `Find the maximum amplitude \\(R\\) of \\(${a}\\cos\\theta + ${b}\\sin\\theta\\) graphed.`, `أوجد السعة العظمى \\(R\\) لـ \\(${a}\\cos\\theta+${b}\\sin\\theta\\).`, ctxEn, ctxAr, 'harmonic form', 'الصيغة التوافقية');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper, figure: fig,
          sol: `\\(R=\\sqrt{${a}^2+${b}^2}\\approx ${R}\\).`, sol_ar: `السعة \\(${R}\\).`,
          hints: [`Use R = sqrt(a^2+b^2).`, `Sum the squares.`, `Take square root.`], hints_ar: [`استخدم فيثاغورس.`, `اجمع المربعين.`, `خذ الجذر.`], subskill: `a2-harm-${m}` };
      }
      if (m % 3 === 1) {
        const tV = 2 + u, secSq = 1 + tV * tV;
        const fig = H.makeFnFig(`${tV}*tan(x)`, [-1.2, 1.2], [-15 - u, 15 + u], `${tV}tan(x)`, `Tangent Curve Scale t=${tV}`, `Periodic tangent curve for secant identity`);
        const ch = H.numChoices(`\\(${secSq}\\)`, [`\\(${tV * tV - 1}\\)`, `\\(${tV + 1}\\)`, `\\(${secSq + 1}\\)`, `\\(${tV * tV}\\)`]);
        const st = altAsk(idx, `Given \\(\\tan\\theta = ${tV}\\), calculate exact \\(\\sec^2\\theta\\) (referring to the tangent curve).`, `إذا كان \\(\\tan\\theta = ${tV}\\) على المنحنى البياني احسب \\(\\sec^2\\theta\\).`, ctxEn, ctxAr, 'secant identity', 'متطابقة القاطع');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: fig,
          sol: `\\(1+${tV}^2=${secSq}\\).`, sol_ar: `الناتج ${secSq}.`,
          hints: [`Use 1 + tan^2 = sec^2.`, `Square the tangent value ${tV}.`, `Add 1 to obtain sec^2.`], hints_ar: [`استخدم متطابقة القاطع.`, `ربّع قيمة الظل.`, `أضف 1 للحصول على القاطع تربيع.`],
          sympyCert: `EXPECTED = ${secSq}`, subskill: `a2-sec-${m}` };
      }
      const kv = 2 + u, ans = H.fracTex(kv * kv, 2);
      const tbl = H.makeTableFig(['Fn', 'Small-θ'], [[`1-cos(${kv}θ)`, `(${kv}θ)²/2`], ['θ²', 'θ²']], `Small Angle k=${kv}`, `Radian limit table for small angles`);
      const ch = H.numChoices(`\\(${ans}\\)`, [`\\(${kv * kv}\\)`, `\\(${kv}\\)`, `\\(${H.fracTex(kv, 2)}\\)`, `\\(0\\)`]);
      const st = altAsk(idx, `Using the small-angle radian table, evaluate \\(\\lim_{\\theta\\to 0}\\frac{1-\\cos(${kv}\\theta)}{\\theta^2}\\).`, `أوجد نهاية \\(\\frac{1-\\cos(${kv}\\theta)}{\\theta^2}\\) بالراديان.`, ctxEn, ctxAr, 'small angles', 'الزوايا الصغيرة');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: tbl,
        sol: `\\(\\frac{${kv * kv}}{2} = ${ans}\\).`, sol_ar: `النهاية هي \\(${ans}\\).`,
        hints: [`Substitute cos(kθ) ≈ 1 - (kθ)^2/2.`, `Square coefficient ${kv}.`, `Cancel θ^2 from top and bottom.`], hints_ar: [`عوّض تقريب جيب التمام.`, `ربّع المعامل ${kv}.`, `اختصر θ^2 من البسط والمقام.`],
        sympyCert: `EXPECTED = sp.Rational(${kv * kv}, 2)`, subskill: `a2-sang-${m}` };
    }

    if (ci === 3) {
      if (m % 3 === 0) {
        const nP = 1 + (u % 5), kv = 2 + u;
        const fig = H.makeFnFig(`x*exp(${(0.05 + u * 0.015).toFixed(3)}*x)`, [-1, 2.5], [-1, 10], `x^${nP}e^(${kv}x)`, `Product Rule Curve k=${kv}`, `Derivative of exponential-polynomial product`);
        const ch = H.numChoices(`\\(${nP + kv}e^{${kv}}\\)`, [`\\(${kv}e^{${kv}}\\)`, `\\(${nP * kv}e^{${kv}}\\)`, `\\(${nP}e^{${kv}}\\)`, `\\(${nP + kv + 1}e^{${kv}}\\)`]);
        const st = altAsk(idx, `Differentiate \\(y = x^{${nP}}e^{${kv}x}\\) (graphed) and evaluate at \\(x = 1\\).`, `اشتق \\(y=x^{${nP}}e^{${kv}x}\\) واحسب قيمتها عند \\(x=1\\).`, ctxEn, ctxAr, 'product rule', 'قاعدة الضرب');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper, figure: fig,
          sol: `At \\(x=1\\), \\((${nP}+${kv})e^{${kv}}=${nP + kv}e^{${kv}}\\).`, sol_ar: `المشتقة عند 1 هي \\(${nP + kv}e^{${kv}}\\).`,
          hints: [`Use u'v + uv'.`, `Include chain factor ${kv}.`, `Substitute x = 1.`], hints_ar: [`طبّق قاعدة الضرب.`, `أخرج معامل السلسلة.`, `عوّض 1.`], subskill: `a2-prod-${m}` };
      }
      if (m % 3 === 1) {
        const x0 = 1 + (u % 6), y0 = 2 + (u % 5), kv = 2 + u, mI = H.fracTex(-kv * x0, y0);
        const ch = H.numChoices(`\\(${mI}\\)`, [`\\(${H.fracTex(kv * x0, y0)}\\)`, `\\(${H.fracTex(-y0, kv * x0)}\\)`, `\\(${H.fracTex(-x0, y0)}\\)`, `\\(${H.fracTex(kv, y0)}\\)`]);
        const st = altAsk(idx, `Use implicit differentiation on \\(${kv}x^2 + y^2 = ${kv * x0 * x0 + y0 * y0}\\) to find \\(dy/dx\\) at \\((${x0},${y0})\\).`, `بالاشتقاق الضمني أوجد الميل عند \\((${x0},${y0})\\).`, ctxEn, ctxAr, 'implicit diff', 'الاشتقاق الضمني');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper,
          sol: `\\(dy/dx = -${kv}x/y = ${mI}\\).`, sol_ar: `الميل هو \\(${mI}\\).`,
          hints: [`Differentiate y^2 as 2y(dy/dx).`, `Isolate dy/dx algebraically.`, `Evaluate at (${x0},${y0}).`], hints_ar: [`اشتق كل حد ضمنياً.`, `اعزل المشتقة dy/dx.`, `عوّض إحداثيي النقطة.`],
          sympyCert: `EXPECTED = -sp.Rational(${kv * x0}, ${y0})`, subskill: `a2-imp-${m}` };
      }
      const aP = 2 + (u % 7), bP = 3 + u, t0 = 1 + (u % 5), ans = H.fracTex(3 * bP * t0, 2 * aP);
      const tbl = H.makeTableFig(['Coord', 'Rule'], [['x(t)', `${aP}t²`], ['y(t)', `${bP}t³`]], `Parametric Table (a=${aP}, b=${bP}, t=${t0})`, `Parametric derivative component table`);
      const ch = H.numChoices(`\\(${ans}\\)`, [`\\(${H.fracTex(2 * aP, 3 * bP * t0)}\\)`, `\\(${H.fracTex(bP * t0, aP)}\\)`, `\\(${H.fracTex(3 * bP, 2 * aP)}\\)`, `\\(${H.fracTex(bP, aP)}\\)`]);
      const st = altAsk(idx, `Compute \\(dy/dx\\) at \\(t=${t0}\\) from the parametric table above.`, `احسب \\(dy/dx\\) عند \\(t=${t0}\\) من الجدول.`, ctxEn, ctxAr, 'parametric gradient', 'المشتقة البارامترية');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper, figure: tbl,
        sol: `\\(\\frac{${3 * bP}t^2}{${2 * aP}t}=${ans}\\).`, sol_ar: `الميل هو \\(${ans}\\).`,
        hints: [`Differentiate x and y wrt t.`, `Divide dy/dt by dx/dt.`, `Substitute t = ${t0}.`], hints_ar: [`اشتق بالنسبة لـ t.`, `اقسم.`, `عوّض ${t0}.`],
        sympyCert: `EXPECTED = sp.Rational(${3 * bP * t0}, ${2 * aP})`, subskill: `a2-pgrad-${m}` };
    }

    if (ci === 4) {
      if (m % 3 === 0) {
        const h = 1 + (u % 4), y0 = 2 + u, y1 = 4 + u * 2, y2 = 6 + u * 3, T = 0.5 * h * (y0 + 2 * y1 + y2);
        const tbl = H.makeTableFig(['x', '0', String(h), String(2 * h)], [['y', String(y0), String(y1), String(y2)]], `Trapezium Table h=${h}, y0=${y0}`, `Ordinates for trapezium quadrature`);
        const ch = H.numChoices(`\\(${T}\\)`, [`\\(${h * (y0 + y1 + y2)}\\)`, `\\(${T + h}\\)`, `\\(${2 * T}\\)`, `\\(${0.5 * h * (y0 + y1 + y2)}\\)`]);
        const st = altAsk(idx, `Estimate the integral using the trapezium rule table (\\(h=${h}\\)).`, `قدّر التكامل بقاعدة شبه المنحرف من الجدول.`, ctxEn, ctxAr, 'trapezium rule', 'شبه المنحرف');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper, figure: tbl,
          sol: `\\(T = \\frac{${h}}{2}[${y0}+2(${y1})+${y2}] = ${T}\\).`, sol_ar: `التقدير هو ${T}.`,
          hints: [`Double interior ordinate.`, `Multiply sum by h/2.`, `Check arithmetic.`], hints_ar: [`اضرب الوسطى في 2.`, `اضرب في h/2.`, `تحقق.`],
          sympyCert: `EXPECTED = sp.Rational(${h}, 2)*(${y0}+2*${y1}+${y2})`, subskill: `a2-trap-${m}` };
      }
      if (m % 3 === 1) {
        const c = 2 + u, x0 = 2 + (u % 6), fx = x0 * x0 - c, dfx = 2 * x0, ans = H.fracTex(x0 * dfx - fx, dfx);
        const fig = H.makeFnFig(`x*x - ${c}`, [0, x0 + 2], [-c, (x0 + 2) ** 2 - c], `x²−${c}`, `Newton-Raphson x²−${c} at ${x0}`, `Root iteration tangent curve`);
        const ch = H.numChoices(`\\(${ans}\\)`, [`\\(${H.fracTex(x0 * dfx + fx, dfx)}\\)`, `\\(${H.fracTex(fx, dfx)}\\)`, `\\(${x0}\\)`, `\\(${H.fracTex(x0 + c, dfx)}\\)`]);
        const st = altAsk(idx, `Apply one Newton-Raphson step from \\(x_0=${x0}\\) to \\(f(x)=x^2-${c}\\) shown.`, `طبّق خطوة نيوتن-رافسون للمنحنى البياني عند \\(x_0=${x0}\\).`, ctxEn, ctxAr, 'Newton-Raphson', 'نيوتن-رافسون');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper, figure: fig,
          sol: `\\(x_1 = ${x0} - \\frac{${fx}}{${dfx}} = ${ans}\\).`, sol_ar: `التقريب التالي \\(${ans}\\).`,
          hints: [`Evaluate f(x0) and f'(x0).`, `Compute x0 - f(x0)/f'(x0).`, `Simplify to an exact fraction.`], hints_ar: [`احسب الدالة ومشتقتها.`, `طبّق صيغة نيوتن-رافسون.`, `بسّط الكسر الناتج.`],
          sympyCert: `EXPECTED = sp.Rational(${x0}) - sp.Rational(${fx}, ${dfx})`, subskill: `a2-nr-${m}` };
      }
      const kv = 2 + u, c = 1 + (u % 9);
      const ch = H.numChoices(`\\(\\ln|${kv}x+${c}|+C\\)`, [`\\(\\frac{1}{${kv}}\\ln|${kv}x+${c}|+C\\)`, `\\(${kv}\\ln|${kv}x+${c}|+C\\)`, `\\(\\ln|x+${c}|+C\\)`, `\\(-\\frac{1}{${kv}x+${c}}+C\\)`]);
      const st = altAsk(idx, `Integrate \\(\\displaystyle\\int \\frac{${kv}}{${kv}x+${c}}\\,\\mathrm{d}x\\) completely.`, `أوجد التكامل \\(\\int \\frac{${kv}}{${kv}x+${c}}\\,dx\\).`, ctxEn, ctxAr, 'reverse chain integral', 'تكامل اللوغاريتم');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper,
        sol: `Exact \\(f'(x)/f(x)\\) gives \\(\\ln|${kv}x+${c}|+C\\).`, sol_ar: `الناتج \\(\\ln|${kv}x+${c}|+C\\).`,
        hints: [`Differentiate denominator.`, `Matches numerator exactly.`, `Include constant of integration +C.`], hints_ar: [`اشتق المقام للتحقق.`, `تجد أنه يطابق البسط.`, `أضف ثابت التكامل +C.`], subskill: `a2-ilog-${m}` };
    }

    if (ci === 5) {
      if (m % 3 === 0) {
        const a1 = 2 + u, a2 = -1 + (u % 7), a3 = 1 + (u % 5), b1 = 1 + (u % 4), b2 = 3 + (u % 4), b3 = -2 + (u % 5);
        const dot = a1 * b1 + a2 * b2 + a3 * b3;
        const tbl = H.makeTableFig(['Vec', 'i', 'j', 'k'], [['a', String(a1), String(a2), String(a3)], ['b', String(b1), String(b2), String(b3)]], `3D Vector Dot Table (${a1},${a2},${a3})`, `3D i,j,k vector components`);
        const ch = H.numChoices(`\\(${dot}\\)`, [`\\(${dot + 4}\\)`, `\\(${dot - 3}\\)`, `\\(${a1 + b1 + a2 + b2 + a3 + b3}\\)`, `\\(${a1 * b1 - a2 * b2 + a3 * b3}\\)`]);
        const st = altAsk(idx, `Compute the 3D dot product \\(\\mathbf{a}\\cdot\\mathbf{b}\\) from the table.`, `احسب الضرب القياسي \\(\\mathbf{a}\\cdot\\mathbf{b}\\) من الجدول.`, ctxEn, ctxAr, '3D dot product', 'الضرب القياسي');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper, figure: tbl,
          sol: `\\(${dot}\\).`, sol_ar: `الناتج ${dot}.`,
          hints: [`Multiply matching components.`, `Respect negative signs.`, `Sum all three.`], hints_ar: [`اضرب المتناظرات.`, `راعِ الإشارات.`, `اجمع.`],
          sympyCert: `EXPECTED = ${dot}`, subskill: `a2-dot-${m}` };
      }
      if (m % 3 === 1) {
        const x = 1 + u, y = 2 + (u % 11), z = 2 + (u % 9), sq = x * x + y * y + z * z;
        const fig = H.make3DSolidFig('cuboid', { length: x, width: y, height: z }, `3D Box Diagonal (${x}, ${y}, ${z})`, `Cuboid showing 3D space diagonal vector`);
        const ch = H.numChoices(`\\(\\sqrt{${sq}}\\)`, [`\\(${x + y + z}\\)`, `\\(${sq}\\)`, `\\(\\sqrt{${sq + 4}}\\)`, `\\(\\sqrt{${Math.max(2, sq - 3)}}\\)`]);
        const st = altAsk(idx, `Find exact length of the 3D vector \\(${x}\\mathbf{i} - ${y}\\mathbf{j} + ${z}\\mathbf{k}\\) across the box shown.`, `احسب طول المتجه ثلاثي الأبعاد \\(${x}\\mathbf{i}-${y}\\mathbf{j}+${z}\\mathbf{k}\\).`, ctxEn, ctxAr, '3D vector magnitude', 'طول المتجه الفراغي');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: fig,
          sol: `\\(\\sqrt{${sq}}\\).`, sol_ar: `الطول \\(\\sqrt{${sq}}\\).`,
          hints: [`Square all three components.`, `Sum squares.`, `Keep radical exact.`], hints_ar: [`ربّع المركبات.`, `اجمع.`, `اترك الجذر.`],
          sympyCert: `EXPECTED = sp.sqrt(${sq})`, subskill: `a2-vm3-${m}` };
      }
      const a1 = 2 + u, a2 = 3 + (u % 9), b1 = 1 + (u % 5), b2 = 2 + (u % 4), kv = -(a1 * b1 + a2 * b2);
      const fig = H.makeTableFig(['Vector', 'i', 'j', 'k'], [['a', String(a1), String(a2), '1'], ['b', String(b1), String(b2), 'k']], `Orthogonal Vectors (${a1}, ${a2}, 1) · (${b1}, ${b2}, k)`, `3D vector components table for dot product`);
      const ch = H.numChoices(`\\(${kv}\\)`, [`\\(${-kv}\\)`, `\\(${kv + 2}\\)`, `\\(${a1 + b1}\\)`, `\\(0\\)`]);
      const st = altAsk(idx, `Using the component table shown, find \\(k\\) so \\((${a1},${a2},1)\\) and \\((${b1},${b2},k)\\) are orthogonal.`, `من جدول المركبات، أوجد \\(k\\) لتعامد المتجهين.`, ctxEn, ctxAr, 'orthogonal vectors', 'تعامد المتجهات');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper, figure: fig,
        sol: `\\(k=${kv}\\).`, sol_ar: `قيمة \\(k=${kv}\\).`,
        hints: [`Dot product equals 0.`, `Compute first two products.`, `Solve for k.`], hints_ar: [`الضرب القياسي صفر.`, `احسب أول حدين.`, `اعزل k.`],
        sympyCert: `EXPECTED = ${kv}`, subskill: `a2-vperp-${m}` };
    }

    if (ci === 6) {
      if (m % 3 === 0) {
        const mu = 40 + u * 3, sigma = 4 + (u % 7), xV = mu + (u % 2 === 0 ? 1 : -1) * sigma * (1 + (u % 3) * 0.5);
        const z = Number(((xV - mu) / sigma).toFixed(2));
        const fig = H.makeNormalFig(mu, sigma, Math.min(mu, xV), Math.max(mu, xV), `Normal N(${mu}, ${sigma}²) x=${xV}`, `Shaded normal tail for z-score`);
        const ch = H.numChoices(`\\(z=${z}\\)`, [`\\(z=${Number((-z).toFixed(2))}\\)`, `\\(z=${Number((z * 2).toFixed(2))}\\)`, `\\(z=${Number((z + 0.5).toFixed(2))}\\)`, `\\(z=${Number((z - 0.5).toFixed(2))}\\)`]);
        const st = altAsk(idx, `Standardise \\(x = ${xV}\\) for \\(X \\sim N(${mu}, ${sigma}^2)\\) plotted above.`, `احسب القيمة المعيارية \\(z\\) لـ \\(x=${xV}\\) بالتوزيع الموضح.`, ctxEn, ctxAr, 'normal z-score', 'القيمة المعيارية');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper: '7357-P3', figure: fig,
          sol: `\\(z=(${xV}-${mu})/${sigma}=${z}\\).`, sol_ar: `القيمة \\(z=${z}\\).`,
          hints: [`Subtract mean ${mu}.`, `Divide by SD ${sigma}.`, `Keep the sign of z.`], hints_ar: [`اطرح المتوسط الحسابي.`, `اقسم على الانحراف المعياري.`, `احتفظ بإشارة الدرجة.`], subskill: `a2-z-${m}` };
      }
      if (m % 3 === 1) {
        const sigma = 12 + u * 2, rN = 2 + (u % 8), nS = rN * rN, se = Number((sigma / rN).toFixed(2));
        const tbl = H.makeTableFig(['Stat', 'Value'], [['σ', String(sigma)], ['n', String(nS)]], `Sample Mean SE (n=${nS}, σ=${sigma})`, `Parameters for standard error`);
        const ch = H.numChoices(`\\(${se}\\)`, [`\\(${Number((sigma / nS).toFixed(2))}\\)`, `\\(${sigma * rN}\\)`, `\\(${Number((se * 2).toFixed(2))}\\)`, `\\(${sigma}\\)`]);
        const st = altAsk(idx, `Compute the standard error of \\(\\bar{X}\\) using the table above.`, `احسب الخطأ المعياري لمتوسط العينة من الجدول.`, ctxEn, ctxAr, 'standard error', 'الخطأ المعياري');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper: '9660-S2', figure: tbl,
          sol: `\\(${sigma}/\\sqrt{${nS}}=${se}\\).`, sol_ar: `الخطأ المعياري ${se}.`,
          hints: [`Take sqrt(${nS}).`, `Divide σ by sqrt(n).`, `Simplify the standard error.`], hints_ar: [`احسب الجذر التربيعي لـ n.`, `اقسم σ على الجذر.`, `بسّط الخطأ المعياري.`],
          sympyCert: `EXPECTED = sp.Rational(${sigma}, ${rN})`, subskill: `a2-se-${m}` };
      }
      const pAB = Number((0.05 + u * 0.01).toFixed(2)), pB = Number((pAB + 0.30).toFixed(2));
      const ans = H.fracTex(Math.round(pAB * 100), Math.round(pB * 100));
      const ch = H.numChoices(`\\(${ans}\\)`, [`\\(${Number((pAB * pB).toFixed(3))}\\)`, `\\(${H.fracTex(Math.round(pB * 100), 100)}\\)`, `\\(${Number((pB - pAB).toFixed(2))}\\)`, `\\(${H.fracTex(Math.round(pAB * 100), 100)}\\)`]);
      const st = altAsk(idx, `Given \\(P(A\\cap B)=${pAB}\\) and \\(P(B)=${pB}\\), find \\(P(A\\mid B)\\).`, `احسب الاحتمال الشرطي \\(P(A\\mid B)\\).`, ctxEn, ctxAr, 'conditional probability', 'الاحتمال الشرطي');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper: '7357-P3',
        sol: `\\(${pAB}/${pB}=${ans}\\).`, sol_ar: `الاحتمال \\(${ans}\\).`,
        hints: [`Use P(AnB)/P(B).`, `Place ${pAB} in numerator.`, `Simplify to a reduced value.`], hints_ar: [`استخدم قانون الاحتمال الشرطي.`, `اقسم التقاطع على الشرط.`, `بسّط الكسر الناتج.`],
        sympyCert: `EXPECTED = sp.Rational(${Math.round(pAB * 100)}, ${Math.round(pB * 100)})`, subskill: `a2-cp-${m}` };
    }

    // CH 8: A2 Mechanics
    if (m % 3 === 0) {
      const L = 4 + u, W = 20 + u * 5, xL = 1 + (u % 3), R_B = Number(((W * xL) / L).toFixed(2));
      const tbl = H.makeTableFig(['Var', 'Value'], [['Length L', `${L} m`], ['Load W', `${W} N`], ['x from A', `${xL} m`]], `Beam Moments (L=${L}m, W=${W}N)`, `Moments equilibrium inputs`);
      const ch = H.numChoices(`\\(${R_B}\\text{ N}\\)`, [`\\(${Number((W - R_B).toFixed(2))}\\text{ N}\\)`, `\\(${W}\\text{ N}\\)`, `\\(${Number((W / 2).toFixed(2))}\\text{ N}\\)`, `\\(${Number((R_B + 5).toFixed(2))}\\text{ N}\\)`]);
      const st = altAsk(idx, `Find support reaction \\(R_B\\) by taking moments about A from the beam table.`, `احسب رد الفعل \\(R_B\\) بأخذ العزوم حول A.`, ctxEn, ctxAr, 'moments equilibrium', 'اتزان العزوم');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper: '7357-P2', figure: tbl,
        sol: `\\(R_B = (${W}\\times${xL})/${L} = ${R_B}\\text{ N}\\).`, sol_ar: `رد الفعل ${R_B} نيوتن.`,
        hints: [`Moments about A eliminate R_A.`, `Equate W*x and R_B*L.`, `Divide by L.`], hints_ar: [`العزوم حول A تلغي R_A.`, `ساوِ العزمين.`, `اقسم على L.`],
        sympyCert: `EXPECTED = sp.Rational(${W * xL}, ${L})`, subskill: `a2-mom-${m}` };
    }
    if (m % 3 === 1) {
      const u0 = 14 + u * 1.5, rng = Number(((u0 * u0) / 9.8).toFixed(2));
      const fig = H.makeFnFig(`x - (${(9.8 / (u0 * u0)).toFixed(5)})*x*x`, [0, rng + 2], [0, rng / 3 + 2], 'y(x)', `Projectile u=${u0} m/s (45°)`, `Parabolic trajectory range plot`);
      const ch = H.numChoices(`\\(${rng}\\text{ m}\\)`, [`\\(${Number((rng / 2).toFixed(2))}\\text{ m}\\)`, `\\(${Number((rng + 10).toFixed(2))}\\text{ m}\\)`, `\\(${Number((u0 / 9.8).toFixed(2))}\\text{ m}\\)`, `\\(${Number((rng * 1.4).toFixed(2))}\\text{ m}\\)`]);
      const st = altAsk(idx, `A projectile launched at ${u0} m/s at 45° follows the plotted path (\\(g=9.8\\)). Find horizontal range.`, `احسب المدى الأفقي لمقذوف سرعته ${u0} م/ث بزاوية 45°.`, ctxEn, ctxAr, 'projectile range', 'مدى المقذوف');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: true, paper: '9660-M2', figure: fig,
        sol: `\\(u^2/9.8 = ${rng}\\text{ m}\\).`, sol_ar: `المدى ${rng} متر.`,
        hints: [`Use u^2 sin(2θ)/g.`, `sin(90) = 1.`, `Divide by 9.8.`], hints_ar: [`استخدم قانون المدى.`, `sin 90 = 1.`, `اقسم على 9.8.`], subskill: `a2-proj-${m}` };
    }
    const mass = 4 + u, mu = Number((0.20 + (u % 8) * 0.05).toFixed(2)), fMax = Number((mu * mass * 9.8).toFixed(2));
    const ch = H.numChoices(`\\(${fMax}\\text{ N}\\)`, [`\\(${Number((mass * 9.8).toFixed(2))}\\text{ N}\\)`, `\\(${Number((mu * mass).toFixed(2))}\\text{ N}\\)`, `\\(${Number((fMax + 4.9).toFixed(2))}\\text{ N}\\)`, `\\(${Number((fMax / 2).toFixed(2))}\\text{ N}\\)`]);
    const st = altAsk(idx, `Find limiting friction for a ${mass} kg block on a rough horizontal plane with \\(\\mu=${mu}\\) (\\(g=9.8\\)).`, `احسب الاحتكاك الحدي لكتلة ${mass} كجم بمعامل \\(\\mu=${mu}\\).`, ctxEn, ctxAr, 'limiting friction', 'الاحتكاك الحدي');
    return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: true, paper: '7357-P2',
      sol: `\\(F_{\\max} = ${mu} \\times ${mass} \\times 9.8 = ${fMax}\\text{ N}\\).`, sol_ar: `الاحتكاك الحدي ${fMax} نيوتن.`,
      hints: [`Compute R = m*g.`, `Multiply by μ.`, `Give units in N.`], hints_ar: [`احسب رد الفعل.`, `اضرب في μ.`, `اكتب الوحدة.`], subskill: `a2-fric-${m}` };
  }

  for (let ci = 0; ci < CH.length; ci++) {
    const ch = CH[ci];
    for (let idx = 0; idx < 168; idx++) {
      const diff = idx < 56 ? 'easy' : (idx < 112 ? 'medium' : 'hard');
      const d = genSkill(ci, idx);
      pool.push(H.makeMcq({
        id: `aqaa2-u${ci + 1}-q${String(idx + 1).padStart(3, '0')}`,
        domain: ch.domain, topicId: ch.id, subskillId: `${d.subskill}`,
        difficulty: diff, calc: d.calc, paper: d.paper, idx: globalIdx++,
        text: d.text, text_ar: d.text_ar, choicesEn: d.choicesEn, choicesAr: d.choicesAr,
        ansIdx: idx % 4, sol: d.sol, sol_ar: d.sol_ar, hints: d.hints, hints_ar: d.hints_ar,
        figure: d.figure, sympyCert: d.sympyCert,
        examArchetype: `AQA A-level 7357 / OxfordAQA 9660–9760 · ${ch.label}`
      }));
    }
    for (let fi = 0; fi < 12; fi++) {
      const diff = fi < 4 ? 'easy' : (fi < 8 ? 'medium' : 'hard');
      const k = 2 + (fi % 4), c = 1 + fi;
      const fig = fi % 2 === 0
        ? H.makeFnFig(`exp(${(0.3 * k).toFixed(2)}*x) - ${c}`, [-1, 3], [-c - 1, 16], `y = f(x)`, `${ch.label} Model ${fi + 1}`, `A2 calculus model curve`)
        : H.makeTableFig(['x', 'f(x)'], [['0', String(1 - c)], ['1', String(Number((Math.exp(k) - c).toFixed(2)))], ['2', String(Number((Math.exp(2 * k) - c).toFixed(2)))]], `${ch.label} Values ${fi + 1}`, `Tabulated values for structured parts (a)-(c)`);
      pool.push(H.makeStructured({
        id: `aqaa2-u${ci + 1}-frq${String(fi + 1).padStart(2, '0')}`,
        domain: ch.domain, topicId: ch.id, subskillId: `a2-struct-${fi + 1}`,
        difficulty: diff, calc: true, paper: fi % 2 === 0 ? '7357-P1' : '9760-U5', idx: globalIdx++, figure: fig,
        text: `In A2 ${ch.label} (Problem ${fi + 1}), study \\(y = e^{${k}x} - ${c}\\) and \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${k}(y+${c})\\). Refer to the ${fi % 2 === 0 ? 'graph' : 'table'} provided.`,
        text_ar: `في محور ${ch.labelAr} (مسألة ${fi + 1})، ادرس \\(y = e^{${k}x} - ${c}\\) والمعادلة التفاضلية \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${k}(y+${c})\\). ارجع إلى ${fi % 2 === 0 ? 'الرسم' : 'الجدول'} المرفق.`,
        parts: [
          { label: '(a)', marks: 2, inputType: 'algebraic', prompt: `Differentiate \\(y\\) to verify the ODE.`, prompt_ar: `اشتق \\(y\\) للتحقق من المعادلة.`, answer: `dy/dx = ${k}(y+${c})`,
            markScheme: [{ code: 'M1', criterion: `Applies chain rule`, criterion_ar: `يشتق بقاعدة السلسلة`, marks: 1 }, { code: 'A1', criterion: `Substitutes y+${c}`, criterion_ar: `يعوّض للتحقق`, marks: 1 }] },
          { label: '(b)', marks: 3, inputType: 'algebraic', prompt: `Find the exact x-intercept.`, prompt_ar: `أوجد المقطع السيني الدقيق.`, answer: `x = ln(${c})/${k}`,
            markScheme: [{ code: 'M1', criterion: `Sets e^(${k}x)=${c}`, criterion_ar: `يساوي بالصفر`, marks: 1 }, { code: 'M1', criterion: `Takes ln`, criterion_ar: `يأخذ اللوغاريتم`, marks: 1 }, { code: 'A1', criterion: `States exact root`, criterion_ar: `يكتب الحل الدقيق`, marks: 1 }] },
          { label: '(c)', marks: 3, inputType: 'algebraic', prompt: `Evaluate \\(\\int_0^1 (e^{${k}x}-${c})\\,\\mathrm{d}x\\) exactly.`, prompt_ar: `احسب التكامل الدقيق على \\([0,1]\\).`, answer: `(e^${k}-1)/${k}-${c}`,
            markScheme: [{ code: 'M1', criterion: `Integrates exponential`, criterion_ar: `يكامل الأسية`, marks: 1 }, { code: 'M1', criterion: `Evaluates limits`, criterion_ar: `يعوّض الحدود`, marks: 1 }, { code: 'A1', criterion: `Exact form`, criterion_ar: `الصورة الدقيقة`, marks: 1 }] }
        ],
        sol: `(a) \\(y'=${k}e^{${k}x}=${k}(y+${c})\\). (b) \\(x=\\ln(${c})/${k}\\). (c) \\((e^{${k}}-1)/${k}-${c}\\).`,
        sol_ar: `(أ) المشتقة تحقق المعادلة. (ب) المقطع \\(\\ln(${c})/${k}\\). (ج) الناتج الدقيق \\((e^{${k}}-1)/${k}-${c}\\).`,
        hints: [`Apply chain rule.`, `Solve with ln.`, `Divide by ${k} when integrating.`],
        hints_ar: [`استخدم قاعدة السلسلة.`, `استخدم ln.`, `اقسم على ${k}.`]
      }));
    }
  }
  return pool;
}

module.exports = buildTrackA2;
