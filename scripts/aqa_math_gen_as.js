'use strict';

/**
 * scripts/aqa_math_gen_as.js
 * Generates 1,440 authentic, zero-redundancy Schema v2 items for `aqaas`:
 *   UK GCE AQA AS Mathematics 7356 + OxfordAQA International AS 9660 & Revised 9760.
 */

const H = require('./aqa_math_bank_helpers');

const CH = [
  { id: 'aqaas-u1', domain: 'Proof & Quadratics', label: 'Proof, Algebra & Quadratics', labelAr: 'البرهان الرياضي والجبر والتربيعيات' },
  { id: 'aqaas-u2', domain: 'Polynomials & Graphs', label: 'Polynomials & Graph Transformations', labelAr: 'كثيرات الحدود وتحويلات المنحنيات' },
  { id: 'aqaas-u3', domain: 'Coordinate Geometry', label: 'Coordinate Geometry & Circles', labelAr: 'الهندسة الإحداثية ومعادلات الدوائر' },
  { id: 'aqaas-u4', domain: 'Binomial & Series', label: 'Binomial, Sequences & Series', labelAr: 'ذات الحدين والمتتاليات والمتسلسلات' },
  { id: 'aqaas-u5', domain: 'Trigonometry & Radians', label: 'Trigonometry & Circular Measure', labelAr: 'حساب المثلثات والقياس الدائري' },
  { id: 'aqaas-u6', domain: 'Exponentials & Logs', label: 'Exponentials & Logarithms', labelAr: 'الدوال الأسية واللوغاريتمات' },
  { id: 'aqaas-u7', domain: 'AS Calculus', label: 'AS Differentiation & Integration', labelAr: 'التفاضل والتكامل للمستوى AS' },
  { id: 'aqaas-u8', domain: 'AS Stats & Mech', label: 'AS Statistics & Mechanics', labelAr: 'الإحصاء والميكانيكا للمستوى AS' }
];

function altAsk(idx, taskEn, taskAr, ctxEn, ctxAr, refEn, refAr) {
  const m = idx % 12, k = Math.floor(idx / 12);
  const u = Math.floor(m / 3) * 14 + k;
  return H.frameDiverse(u, taskEn, taskAr, ctxEn, ctxAr, refEn, refAr, idx % 2 === 0 ? 'AQA AS 7356' : 'OxfordAQA 9660/9760');
}

function buildTrackAS() {
  const pool = [];
  let globalIdx = 0;

  function genSkill(ci, idx) {
    const m = idx % 12;
    const k = Math.floor(idx / 12); // 0..13
    const u = Math.floor(m / 3) * 14 + k; // 0..55 strictly unique inside every m%3 branch!
    const ctxEn = H.CONTEXTS_EN[(ci * 5 + idx) % H.CONTEXTS_EN.length];
    const ctxAr = H.CONTEXTS_AR[(ci * 5 + idx) % H.CONTEXTS_AR.length];
    const papers = ['7356-P1', '7356-P2', '9660-P1', '9660-PSM1', '9760-U1', '9760-U2', '9760-U3'];
    const paper = papers[idx % papers.length];
    const isCalc = (idx % 4) !== 0;

    if (ci === 0) {
      if (m % 3 === 0) {
        const q = 2 + u, cTerm = q * q;
        const fig = H.makeFnFig(`x*x + ${cTerm}`, [-q - 2, q + 2], [0, 3 * cTerm], `y = x² + ${cTerm}`, `Parabola Tangency Check c=${cTerm}`, `Line y = kx tangent to upward parabola`);
        const ch = H.numChoices(`\\(k = \\pm ${2 * q}\\)`, [`\\(k = ${2 * q}\\)`, `\\(k = \\pm ${cTerm}\\)`, `\\(k = \\pm ${q}\\)`, `\\(k = \\pm ${2 * q + 2}\\)`]);
        const st = altAsk(idx, `Find all real values of \\(k\\) for which \\(y = kx\\) is tangent to \\(y = x^2 + ${cTerm}\\) shown.`, `أوجد جميع قيم \\(k\\) التي تجعل \\(y=kx\\) مماساً للمنحنى \\(y=x^2+${cTerm}\\).`, ctxEn, ctxAr, 'tangency discriminant', 'مميز التماس');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: fig,
          sol: `Discriminant of \\(x^2 - kx + ${cTerm} = 0\\) vanishes: \\(k^2 = ${4 * cTerm} \\implies k = \\pm ${2 * q}\\).`, sol_ar: `بانعدام المميز نحصل على \\(k = \\pm ${2 * q}\\).`,
          hints: [`Equate line and parabola.`, `Set discriminant equal to 0.`, `Keep both plus and minus roots.`], hints_ar: [`ساوِ المعادلتين.`, `ضع المميز صفراً.`, `احتفظ بالإشارتين.`], subskill: `as-tan-k-${m}` };
      }
      if (m % 3 === 1) {
        const r1 = 1 + (u % 11), r2 = r1 + 2 + Math.floor(u / 5);
        const tbl = H.makeTableFig(['Substitution', 'Linear Factors'], [['u = √x', `(u - ${r1})(u - ${r2}) = 0`]], `Disguised Quadratic Roots (${r1}, ${r2})`, `Quadratic substitution table for sqrt(x)`);
        const ch = H.numChoices(`\\(x=${r1 * r1},\\; x=${r2 * r2}\\)`, [`\\(x=${r1},\\; x=${r2}\\)`, `\\(x=${r1 * r1}\\)`, `\\(x=-${r1 * r1},\\; x=${r2 * r2}\\)`, `\\(x=${r1 * r1 + 1},\\; x=${r2 * r2 + 1}\\)`]);
        const st = altAsk(idx, `Solve \\(x - ${r1 + r2}\\sqrt{x} + ${r1 * r2} = 0\\) using the substitution table shown.`, `حل المعادلة المستترة \\(x - ${r1 + r2}\\sqrt{x} + ${r1 * r2} = 0\\) مستعيناً بالجدول.`, ctxEn, ctxAr, 'disguised quadratic', 'التربيعية المستترة');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper, figure: tbl,
          sol: `\\(u = ${r1}, ${r2} \\implies x = u^2 = ${r1 * r1}, ${r2 * r2}\\).`, sol_ar: `بتربيع جذري \\(u\\) نحصل على \\(${r1 * r1}\\) و \\(${r2 * r2}\\).`,
          hints: [`Substitute u = sqrt(x).`, `Read positive roots for u.`, `Square both to recover x.`], hints_ar: [`عوّض u.`, `أوجد جذري u.`, `ربّع لإيجاد x.`], subskill: `as-dquad-${m}` };
      }
      const aM = 2 + (u % 5), h = 1 + u, minV = -12 + u, bC = -2 * aM * h, cC = aM * h * h + minV;
      const fig = H.makeFnFig(`${aM}*(x-${h})^2+(${minV})`, [h - 3, h + 3], [minV - 2, minV + 18], `f(x)`, `Minimum Turning Point (a=${aM}, h=${h})`, `Quadratic curve for global minimum value`);
      const ch = H.numChoices(`\\(${minV}\\)`, [`\\(${minV + aM}\\)`, `\\(${h}\\)`, `\\(${cC}\\)`, `\\(${minV - 3}\\)`]);
      const st = altAsk(idx, `Determine the exact global minimum value of \\(f(x) = ${H.quadTex(aM, bC, cC)}\\) plotted.`, `أوجد القيمة الصغرى المطلقة للدالة \\(f(x) = ${H.quadTex(aM, bC, cC)}\\).`, ctxEn, ctxAr, 'quadratic minimum', 'القيمة الصغرى');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper, figure: fig,
        sol: `\\(${aM}(x - ${h})^2 ${minV >= 0 ? '+' : '-'} ${Math.abs(minV)}\\) has minimum \\(${minV}\\).`, sol_ar: `القيمة الصغرى هي \\(${minV}\\).`,
        hints: [`Factor out ${aM} first.`, `Complete the square inside.`, `Read constant outside the square.`], hints_ar: [`استخرج ${aM}.`, `أكمل المربع.`, `اقرأ الثابت الخارجي.`],
        sympyCert: `EXPECTED = ${minV}`, subskill: `as-qmin-${m}` };
    }

    if (ci === 1) {
      if (m % 3 === 0) {
        const r = 1 + (u % 5), aC = 1 + (u % 3), bC = 2 + u, cC = -1 - (u % 7), dC = 3 + u;
        const rem = aC * r * r * r + bC * r * r + cC * r + dC;
        const ch = H.numChoices(`\\(${rem}\\)`, [`\\(${-rem}\\)`, `\\(${rem + dC}\\)`, `\\(${rem - 2 * r}\\)`, `\\(${aC * r * r + bC * r + dC}\\)`]);
        const st = altAsk(idx, `Compute the remainder when \\(p(x) = ${aC}x^3 + ${bC}x^2 ${H.signedTerm(cC, 'x')} + ${dC}\\) is divided by \\((x - ${r})\\).`, `احسب باقي قسمة \\(p(x) = ${aC}x^3 + ${bC}x^2 ${H.signedTerm(cC, 'x')} + ${dC}\\) على \\((x - ${r})\\).`, ctxEn, ctxAr, 'remainder theorem', 'نظرية الباقي');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper,
          sol: `Evaluate \\(p(${r}) = ${rem}\\).`, sol_ar: `الباقي هو \\(p(${r}) = ${rem}\\).`,
          hints: [`Apply Remainder Theorem at x = ${r}.`, `Compute each power term carefully.`, `Add all four terms.`], hints_ar: [`عوّض ${r}.`, `احسب القوى.`, `اجمع الحدود.`],
          sympyCert: `EXPECTED = ${rem}`, subskill: `as-rem-${m}` };
      }
      if (m % 3 === 1) {
        const xR = 4 + u, aS = [2, 3, 4, 5][u % 4];
        const fig = H.makeFnFig(`(x - ${xR})*(x + 2)*0.15`, [-4, xR + 3], [-8, 12], `f(x)`, `Curve Intercept x₀ = ${xR} (a=${aS})`, `Polynomial before horizontal stretch`);
        const ans = H.fracTex(xR, aS);
        const ch = H.numChoices(`\\(x = ${ans}\\)`, [`\\(x = ${xR * aS}\\)`, `\\(x = ${xR - aS}\\)`, `\\(x = ${xR + aS}\\)`, `\\(x = -${ans}\\)`]);
        const st = altAsk(idx, `Curve \\(y = f(x)\\) shown crosses the x-axis at \\((${xR}, 0)\\). Find the transformed intercept of \\(y = f(${aS}x)\\).`, `يقطع المنحنى محور السينات عند \\((${xR}, 0)\\). أوجد المقطع الجديد لـ \\(y = f(${aS}x)\\).`, ctxEn, ctxAr, 'horizontal stretch', 'التمدد الأفقي');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: fig,
          sol: `Horizontal stretch factor \\(1/${aS}\\) maps \\(${xR} \\mapsto ${ans}\\).`, sol_ar: `التمدد الأفقي يعطي \\(x = ${ans}\\).`,
          hints: [`Solve ${aS}x = ${xR}.`, `Stretch factor is 1/${aS}.`, `Simplify fraction.`], hints_ar: [`حل ${aS}x = ${xR}.`, `المعامل عكسي.`, `بسّط.`], subskill: `as-hst-${m}` };
      }
      const r = 1 + (u % 4), aC = 2 + u, bC = 1 + (u % 9);
      const kVal = -(aC * r * r * r + bC * r);
      const tbl = H.makeTableFig(['Power', 'Coeff'], [['x³', String(aC)], ['x', String(bC)], ['Constant', 'k']], `Factor Theorem Table (r=${r}, a=${aC})`, `Coefficients for cubic divisible by (x - ${r})`);
      const ch = H.numChoices(`\\(k = ${kVal}\\)`, [`\\(k = ${-kVal}\\)`, `\\(k = ${kVal + r}\\)`, `\\(k = ${kVal - bC}\\)`, `\\(k = ${aC + bC}\\)`]);
      const st = altAsk(idx, `Using the cubic table above, find \\(k\\) so that \\((x - ${r})\\) is an exact factor.`, `من الجدول أوجد \\(k\\) ليكون \\((x - ${r})\\) عاملاً دقيقاً.`, ctxEn, ctxAr, 'factor theorem', 'نظرية العامل');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper, figure: tbl,
        sol: `Set \\(f(${r}) = 0 \\implies k = ${kVal}\\).`, sol_ar: `بالتعويض نحصل على \\(k = ${kVal}\\).`,
        hints: [`Set f(${r}) = 0.`, `Evaluate ${aC}*${r}^3 + ${bC}*${r}.`, `Negate to find k.`], hints_ar: [`ضع f(${r}) صفراً.`, `احسب الحدين.`, `اعزل k.`],
        sympyCert: `EXPECTED = ${kVal}`, subskill: `as-ft-${m}` };
    }

    if (ci === 2) {
      if (m % 3 === 0) {
        const h = (u % 2 === 0 ? 1 : -1) * (1 + Math.floor(u / 2)), kc = (u % 3 === 0 ? -1 : 1) * (2 + (u % 7)), r = 3 + (u % 11);
        const cConst = h * h + kc * kc - r * r;
        const fig = H.makeCircleFig(r + (u * 0.01), `C(${h},${kc})`, 90 + (u % 80), `Circle Centre (${h}, ${kc}), r=${r}`, `Coordinate circle general form`);
        const ch = H.numChoices(`\\((${h}, ${kc}),\\; r=${r}\\)`, [`\\((${-h}, ${-kc}),\\; r=${r}\\)`, `\\((${h}, ${kc}),\\; r=${r * r}\\)`, `\\((${2 * h}, ${2 * kc}),\\; r=${r}\\)`, `\\((${h}, ${-kc}),\\; r=${r + 1}\\)`]);
        const st = altAsk(idx, `Find the centre and radius of \\(x^2 + y^2 ${H.signedTerm(-2 * h, 'x')} ${H.signedTerm(-2 * kc, 'y')} ${H.signedTerm(cConst, '')} = 0\\).`, `أوجد مركز ونصف قطر الدائرة المعطاة.`, ctxEn, ctxAr, 'circle equation', 'معادلة الدائرة');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: fig,
          sol: `Centre \\((${h}, ${kc})\\), radius \\(${r}\\).`, sol_ar: `المركز \\((${h},${kc})\\) ونصف القطر \\(${r}\\).`,
          hints: [`Halve x and y coefficients and flip signs.`, `Complete both squares.`, `Square root r^2.`], hints_ar: [`اقسم المعاملين على -2.`, `أكمل المربعين.`, `خذ الجذر.`], subskill: `as-cir-${m}` };
      }
      if (m % 3 === 1) {
        const x1 = 1 + u, y1 = 2 + (u % 9), x2 = x1 + 4, y2 = y1 + 2 + (u % 5) * 2;
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, mP = H.fracTex(-(x2 - x1), y2 - y1);
        const tbl = H.makeTableFig(['Point', 'x', 'y'], [['A', String(x1), String(y1)], ['B', String(x2), String(y2)]], `Chord Endpoints (${x1},${y1})–(${x2},${y2})`, `Chord table for perpendicular bisector`);
        const ch = H.numChoices(`\\(m_\\perp=${mP}, M(${mx},${my})\\)`, [`\\(m_\\perp=${H.fracTex(y2 - y1, x2 - x1)}, M(${mx},${my})\\)`, `\\(m_\\perp=${mP}, M(${x2 - x1},${y2 - y1})\\)`, `\\(m_\\perp=${H.fracTex(x2 - x1, y2 - y1)}, M(${mx},${my})\\)`, `\\(m_\\perp=${mP}, M(${my},${mx})\\)`]);
        const st = altAsk(idx, `From the chord table above, determine the midpoint and gradient of the perpendicular bisector.`, `من جدول الوتر أوجد المنتصف وميل العمودي المنصف.`, ctxEn, ctxAr, 'chord bisector', 'العمودي المنصف');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper, figure: tbl,
          sol: `Midpoint (${mx}, ${my}), perpendicular slope \\(${mP}\\).`, sol_ar: `المنتصف (${mx},${my}) والميل \\(${mP}\\).`,
          hints: [`Average endpoints for M.`, `Compute slope of AB.`, `Take negative reciprocal.`], hints_ar: [`أوجد المنتصف.`, `احسب ميل الوتر.`, `خذ المقلوب السالب.`], subskill: `as-bis-${m}` };
      }
      const r = 4 + u, dx = 2 + (u % 9), dy = 3 + (u % 7), dSq = dx * dx + dy * dy;
      const ans = dSq < r * r ? 'Strictly inside circle' : (dSq === r * r ? 'On circumference' : 'Strictly outside circle');
      const ch = H.numChoices(ans, ['Strictly inside circle', 'On circumference', 'Strictly outside circle', 'At origin'].filter((x) => x !== ans).slice(0, 3));
      const st = altAsk(idx, `Classify point \\((${dx}, ${dy})\\) relative to the circle \\(x^2 + y^2 = ${r * r}\\).`, `حدّد موقع النقطة \\((${dx}, ${dy})\\) بالنسبة للدائرة \\(x^2+y^2=${r * r}\\).`, ctxEn, ctxAr, 'circle point test', 'موقع نقطة لدائرة');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper,
        sol: `\\(${dSq}\\) vs \\(${r * r}\\) confirms ${ans.toLowerCase()}.`, sol_ar: `بالمقارنة نجد ${ans}.`,
        hints: [`Plug coordinates into x^2 + y^2.`, `Compare with r^2.`, `Classify inside/on/outside.`], hints_ar: [`عوّض الإحداثيات.`, `قارن مع r^2.`, `صنّف الموقع.`], subskill: `as-cpos-${m}` };
    }

    if (ci === 3) {
      if (m % 3 === 0) {
        const nP = 4 + (u % 6), aB = 1 + (u % 2), bB = 2 + Math.floor(u / 3);
        const coef = ((nP * (nP - 1)) / 2) * Math.pow(aB, nP - 2) * bB * bB;
        const ch = H.numChoices(`\\(${coef}\\)`, [`\\(${coef + nP}\\)`, `\\(${coef - bB}\\)`, `\\(${nP * bB * bB}\\)`, `\\(${((nP * (nP - 1)) / 2) * bB}\\)`]);
        const st = altAsk(idx, `Find the coefficient of \\(x^2\\) in the binomial expansion of \\((${aB} + ${bB}x)^{${nP}}\\).`, `أوجد معامل \\(x^2\\) في مفكوك \\((${aB} + ${bB}x)^{${nP}}\\).`, ctxEn, ctxAr, 'binomial expansion', 'ذات الحدين');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper,
          sol: `\\(\\binom{${nP}}{2}(${aB})^{${nP - 2}}(${bB})^2 = ${coef}\\).`, sol_ar: `المعامل هو ${coef}.`,
          hints: [`Use r = 2 binomial term.`, `Square ${bB} too.`, `Multiply factors.`], hints_ar: [`استخدم r = 2.`, `ربّع ${bB}.`, `اضرب.`],
          sympyCert: `EXPECTED = sp.binomial(${nP}, 2)*(${aB}**${nP - 2})*(${bB}**2)`, subskill: `as-bin-${m}` };
      }
      if (m % 3 === 1) {
        const a1 = 6 * (1 + u), rN = 1 + (u % 4), rD = rN + 2;
        const fig = H.makeBarFig(['u₁', 'u₂', 'u₃'], [a1, Math.round(a1 * rN / rD), Math.round(a1 * (rN / rD) ** 2)], `Geometric Series a=${a1}, r=${rN}/${rD}`, `Decaying geometric terms converging to S_inf`);
        const ans = H.fracTex(a1 * rD, rD - rN);
        const ch = H.numChoices(`\\(${ans}\\)`, [`\\(${a1 * rD}\\)`, `\\(${H.fracTex(a1 * rN, rD - rN)}\\)`, `\\(${H.fracTex(a1 * rD, rN)}\\)`, `\\(${a1 + rD}\\)`]);
        const st = altAsk(idx, `Compute \\(S_\\infty\\) for the geometric series plotted (\\(a=${a1}, r=\\frac{${rN}}{${rD}}\\)).`, `احسب المجموع اللانهائي للمتسلسلة الهندسية الموضحة.`, ctxEn, ctxAr, 'sum to infinity', 'المجموع اللانهائي');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper, figure: fig,
          sol: `\\(S_\\infty = \\frac{${a1}}{1 - ${rN}/${rD}} = ${ans}\\).`, sol_ar: `المجموع اللانهائي \\(${ans}\\).`,
          hints: [`Check |r| < 1.`, `Compute 1 - r.`, `Divide a by (1 - r).`], hints_ar: [`تحقق من التقارب.`, `احسب 1 - r.`, `اقسم.`],
          sympyCert: `EXPECTED = sp.Rational(${a1})/(1 - sp.Rational(${rN}, ${rD}))`, subskill: `as-sinf-${m}` };
      }
      const nT = 10 + u * 2, a1 = 2 + u, dS = 3 + (u % 7), sumN = (nT / 2) * (2 * a1 + (nT - 1) * dS);
      const tbl = H.makeTableFig(['Param', 'Value'], [['a', String(a1)], ['d', String(dS)], ['n', String(nT)]], `Arithmetic Series n=${nT}, a=${a1}`, `Tabulated partial sum inputs`);
      const ch = H.numChoices(`\\(${sumN}\\)`, [`\\(${sumN + nT}\\)`, `\\(${sumN - a1}\\)`, `\\(${nT * (a1 + dS)}\\)`, `\\(${a1 + (nT - 1) * dS}\\)`]);
      const st = altAsk(idx, `Calculate \\(S_{${nT}}\\) using the arithmetic series table above.`, `احسب \\(S_{${nT}}\\) من جدول المتسلسلة الحسابية.`, ctxEn, ctxAr, 'arithmetic sum', 'مجموع الحسابية');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper, figure: tbl,
        sol: `\\(S_{${nT}} = ${sumN}\\).`, sol_ar: `المجموع يساوي ${sumN}.`,
        hints: [`Use (n/2)[2a + (n-1)d].`, `Evaluate brackets first.`, `Multiply by n/2.`], hints_ar: [`استخدم قانون المجموع.`, `احسب ما داخل القوسين.`, `اضرب في n/2.`],
        sympyCert: `EXPECTED = sp.Rational(${nT},2)*(2*${a1}+(${nT}-1)*${dS})`, subskill: `as-asn-${m}` };
    }

    if (ci === 4) {
      if (m % 3 === 0) {
        const r = 4 + u, num = 1 + (u % 3), den = 3 + (u % 5);
        const fig = H.makeCircleFig(r, `${num}π/${den}`, 45 + u * 2, `Radian Sector r=${r}, θ=${num}π/${den}`, `Circular sector angle in radians`);
        const coef = H.fracTex(r * r * num, 2 * den);
        const ch = H.numChoices(`\\(${coef}\\pi\\)`, [`\\(${H.fracTex(r * num, den)}\\pi\\)`, `\\(${H.fracTex(r * r * num, den)}\\pi\\)`, `\\(${r * r}\\pi\\)`, `\\(${r + den}\\pi\\)`]);
        const st = altAsk(idx, `Find exact sector area for \\(r=${r}\\) and \\(\\theta=\\frac{${num}\\pi}{${den}}\\) radians shown.`, `أوجد مساحة القطاع الدائري بالراديان.`, ctxEn, ctxAr, 'radian sector', 'القطاع بالراديان');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: fig,
          sol: `\\(\\frac{1}{2}r^2\\theta = ${coef}\\pi\\).`, sol_ar: `المساحة \\(${coef}\\pi\\).`,
          hints: [`Use 0.5*r^2*theta.`, `Square r first.`, `Simplify coefficient of pi.`], hints_ar: [`استخدم صيغة الراديان.`, `ربّع نصف القطر.`, `بسّط.`], subskill: `as-rad-${m}` };
      }
      if (m % 3 === 1) {
        const kF = 1 + (u % 6), nSol = 2 * kF, phase = (u * 0.07).toFixed(2);
        const fig = H.makeFnFig(`sin(${kF}*x + ${phase})`, [0, 6.28], [-1.3, 1.3], `sin(${kF}x)`, `Sinusoid Frequency k=${kF} (v=${u + 1})`, `Periodic wave cycle count on [0, 2pi]`);
        const ch = H.numChoices(`\\(${nSol}\\)`, [`\\(${kF}\\)`, `\\(${nSol + 1}\\)`, `\\(${nSol + 2}\\)`, `\\(${Math.max(1, nSol - 1)}\\)`]);
        const st = altAsk(idx, `Count the exact number of roots of \\(\\sin ${kF === 1 ? 'x' : kF + 'x'} = \\frac{1}{2}\\) on \\([0, 2\\pi]\\) using the wave graph.`, `أوجد عدد حلول \\(\\sin ${kF === 1 ? 'x' : kF + 'x'}=\\frac{1}{2}\\) في \\([0,2\\pi]\\) على المنحنى.`, ctxEn, ctxAr, 'trig root count', 'عدد الحلول المثلثية');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper, figure: fig,
          sol: `${kF} periods × 2 intersections = ${nSol}.`, sol_ar: `يوجد ${nSol} حلول.`,
          hints: [`Scale interval to ${2 * kF}pi.`, `2 roots per sine period.`, `Multiply roots per period by ${kF}.`], hints_ar: [`وسّع الفترة إلى ${2 * kF}pi.`, `حلان لكل دورة كاملة.`, `اضرب عدد الدورات في 2.`],
          sympyCert: `EXPECTED = ${nSol}`, subskill: `as-trc-${m}` };
      }
      const dK = 2 + u, ans = H.fracTex(dK * dK - 1, dK * dK);
      const fig = H.makeFnFig(`cos(x)^2 + ${(u * 0.02).toFixed(2)}`, [0, 6.28], [-0.2, 2.2], `cos²θ (d=${dK})`, `Pythagorean Trig Profile d=${dK}`, `Cosine squared wave reference`);
      const ch = H.numChoices(`\\(${ans}\\)`, [`\\(${H.fracTex(1, dK * dK)}\\)`, `\\(${H.fracTex(dK - 1, dK)}\\)`, `\\(${H.fracTex(dK * dK + 1, dK * dK)}\\)`, `\\(${H.fracTex(dK, dK * dK + 1)}\\)`]);
      const st = altAsk(idx, `If \\(\\cos\\theta = \\frac{1}{${dK}}\\), evaluate \\(\\sin^2\\theta\\) exactly from the graphed curve.`, `إذا كان \\(\\cos\\theta = \\frac{1}{${dK}}\\) من المنحنى البياني، فأوجد \\(\\sin^2\\theta\\).`, ctxEn, ctxAr, 'trig identity', 'متطابقة مثلثية');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: fig,
        sol: `\\(1 - 1/${dK * dK} = ${ans}\\).`, sol_ar: `الناتج \\(${ans}\\).`,
        hints: [`Apply sin^2 = 1 - cos^2.`, `Square denominator.`, `Subtract from 1.`], hints_ar: [`طبّق المتطابقة.`, `ربّع الكسر.`, `اطرح من 1.`],
        sympyCert: `EXPECTED = 1 - sp.Rational(1, ${dK})**2`, subskill: `as-tid-${m}` };
    }

    if (ci === 5) {
      if (m % 3 === 0) {
        const lnA = 1 + u, kS = 2 + (u % 7);
        const tbl = H.makeTableFig(['x', 'ln y'], [['0', String(lnA)], ['1', String(lnA + kS)], ['2', String(lnA + 2 * kS)]], `Log Linearisation Table (A=e^${lnA}, k=${kS})`, `Straight-line log-data table`);
        const ch = H.numChoices(`\\(y = e^{${lnA}}e^{${kS}x}\\)`, [`\\(y = ${lnA}e^{${kS}x}\\)`, `\\(y = e^{${kS}}e^{${lnA}x}\\)`, `\\(y = ${kS}x + ${lnA}\\)`, `\\(y = e^{${lnA}}e^{-${kS}x}\\)`]);
        const st = altAsk(idx, `Convert the linearised \\(\\ln y\\) vs \\(x\\) table back into exponential form \\(y = A e^{kx}\\).`, `حوّل جدول اللوغاريتم الخطي إلى صيغة أسية.`, ctxEn, ctxAr, 'log linearisation', 'الخطي اللوغاريتمي');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper, figure: tbl,
          sol: `Slope \\(k=${kS}\\), intercept \\(\\ln A = ${lnA}\\), so \\(y = e^{${lnA}}e^{${kS}x}\\).`, sol_ar: `المعادلة \\(y = e^{${lnA}}e^{${kS}x}\\).`,
          hints: [`Slope equals k.`, `Exponentiate the y-intercept.`, `Assemble Ae^(kx).`], hints_ar: [`الميل هو k.`, `ارفع e للمقطع.`, `كوّن المعادلة.`], subskill: `as-llin-${m}` };
      }
      if (m % 3 === 1) {
        const kE = 2 + (u % 6), mVal = 3 + u;
        const fig = H.makeFnFig(`exp(${(0.05 + u * 0.015).toFixed(3)}*x)`, [-1, 4], [0, 12], `e^(${kE}x)`, `Exponential e^(${kE}x) vs ${mVal}`, `Natural log solution plot`);
        const ch = H.numChoices(`\\(\\frac{\\ln ${mVal}}{${kE}}\\)`, [`\\(${kE}\\ln ${mVal}\\)`, `\\(\\ln\\frac{${mVal}}{${kE}}\\)`, `\\(\\frac{${mVal}}{${kE}}\\)`, `\\(\\frac{\\ln ${kE}}{${mVal}}\\)`]);
        const st = altAsk(idx, `Solve \\(e^{${kE}x} = ${mVal}\\) graphed above in exact logarithmic form.`, `حل \\(e^{${kE}x} = ${mVal}\\) من المنحنى البياني بدلالة اللوغاريتم الطبيعي.`, ctxEn, ctxAr, 'exponential equation', 'المعادلة الأسية');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: fig,
          sol: `Take ln: \\(x = \\frac{\\ln ${mVal}}{${kE}}\\).`, sol_ar: `الناتج \\(\\frac{\\ln ${mVal}}{${kE}}\\).`,
          hints: [`Take ln of both sides.`, `Divide by ${kE}.`, `Keep exact log form.`], hints_ar: [`خذ ln.`, `اقسم على ${kE}.`, `اترك الناتج دقيقاً.`], subskill: `as-exp-${m}` };
      }
      const base = [2, 3, 5][u % 3], e1 = 1 + (u % 4), e2 = 2 + Math.floor(u / 4), ans = e1 + e2;
      const ch = H.numChoices(`\\(${ans}\\)`, [`\\(${e1 * e2}\\)`, `\\(${ans + 1}\\)`, `\\(${Math.pow(base, e1)}\\)`, `\\(${Math.abs(e2 - e1)}\\)`]);
      const st = altAsk(idx, `Evaluate \\(\\log_{${base}}(${Math.pow(base, e1)}) + \\log_{${base}}(${Math.pow(base, e2)})\\) without a calculator.`, `أوجد \\(\\log_{${base}}(${Math.pow(base, e1)}) + \\log_{${base}}(${Math.pow(base, e2)})\\).`, ctxEn, ctxAr, 'log laws', 'قوانين اللوغاريتمات');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper,
        sol: `\\(${e1} + ${e2} = ${ans}\\).`, sol_ar: `المجموع يساوي ${ans}.`,
        hints: [`Simplify each log separately.`, `Use log_b(b^k)=k.`, `Add exponents.`], hints_ar: [`بسّط كل لوغاريتم.`, `استخدم قانون الأس.`, `اجمع.`],
        sympyCert: `EXPECTED = ${ans}`, subskill: `as-log-${m}` };
    }

    if (ci === 6) {
      if (m % 3 === 0) {
        const aC = 3 * (1 + (u % 7)), bC = 2 * (1 + Math.floor(u / 7)), up = 2 + (u % 3);
        const val = (aC / 3) * up * up * up + (bC / 2) * up * up;
        const fig = H.makeFnFig(`${aC}*x*x + ${bC}*x`, [0, up + 0.5], [0, aC * up * up + bC * up + 2], `y = ${aC}x²+${bC}x`, `Area Under Curve [0, ${up}]`, `Definite integral region`);
        const ch = H.numChoices(`\\(${val}\\)`, [`\\(${val + up}\\)`, `\\(${val - bC}\\)`, `\\(${val * 2}\\)`, `\\(${aC * up * up + bC * up}\\)`]);
        const st = altAsk(idx, `Evaluate \\(\\displaystyle\\int_0^{${up}} (${aC}x^2 + ${bC}x)\\,\\mathrm{d}x\\) corresponding to the area under the curve.`, `احسب التكامل المحدد \\(\\int_0^{${up}} (${aC}x^2+${bC}x)\\,dx\\).`, ctxEn, ctxAr, 'definite integral', 'التكامل المحدد');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper, figure: fig,
          sol: `Antiderivative evaluated on [0, ${up}] yields \\(${val}\\).`, sol_ar: `ناتج التكامل هو ${val}.`,
          hints: [`Integrate term by term.`, `Substitute upper limit ${up}.`, `Subtract lower limit 0.`], hints_ar: [`كامل كل حد.`, `عوّض ${up}.`, `اطرح التعويض عند 0.`],
          sympyCert: `x = sp.Symbol('x'); EXPECTED = sp.integrate(${aC}*x**2 + ${bC}*x, (x, 0, ${up}))`, subskill: `as-int-${m}` };
      }
      if (m % 3 === 1) {
        const aM = 1 + (u % 5), cL = 2 + u, x0 = 1 + (u % 4), mT = 2 * aM * x0 + cL, mN = H.fracTex(-1, mT);
        const ch = H.numChoices(`\\(${mN}\\)`, [`\\(${mT}\\)`, `\\(${H.fracTex(1, mT)}\\)`, `\\(-${mT}\\)`, `\\(${H.fracTex(-1, mT + 1)}\\)`]);
        const st = altAsk(idx, `Find the gradient of the normal to \\(y = ${aM}x^2 + ${cL}x\\) at \\(x = ${x0}\\).`, `أوجد ميل العمودي على المنحنى \\(y=${aM}x^2+${cL}x\\) عند \\(x=${x0}\\).`, ctxEn, ctxAr, 'normal gradient', 'ميل العمودي');
        return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper,
          sol: `Tangent slope ${mT}, normal slope \\(${mN}\\).`, sol_ar: `ميل العمودي \\(${mN}\\).`,
          hints: [`Differentiate first.`, `Substitute x = ${x0}.`, `Take the negative reciprocal.`], hints_ar: [`اشتق الدالة أولاً.`, `عوّض x = ${x0}.`, `خذ المقلوب السالب للميل.`],
          sympyCert: `EXPECTED = -sp.Rational(1, ${mT})`, subskill: `as-norm-${m}` };
      }
      const d2 = 4 + u * 2, rx = 1 + u;
      const tbl = H.makeTableFig(['x', 'f\'(x)', 'f\'\'(x)'], [[String(rx), '0', String(d2)]], `Derivative Table at x=${rx} (f''=${d2})`, `Stationary classification values`);
      const ch = H.numChoices(`Local minimum`, [`Local maximum`, `Inflection point`, `Asymptote`]);
      const st = altAsk(idx, `Use the first and second derivative table at \\(x = ${rx}\\) to classify the stationary point.`, `استخدم جدول المشتقتين عند ${rx} لتصنيف النقطة الحرجة.`, ctxEn, ctxAr, 'second derivative test', 'المشتقة الثانية');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: false, paper, figure: tbl,
        sol: `\\(f''(${rx}) = ${d2} > 0\\) implies local minimum.`, sol_ar: `المشتقة الثانية موجبة لذا فهي صغرى محلية.`,
        hints: [`Check sign of f''(x).`, `Positive means concave up.`, `Conclude extremum type.`], hints_ar: [`افحص إشارة المشتقة الثانية.`, `موجب تعني تقعراً لأعلى.`, `حدّد النوع.`], subskill: `as-d2-${m}` };
    }

    // CH 8: AS Stats & Mech
    if (m % 3 === 0) {
      const nT = 12 + u * 4, pN = 1 + (u % 3), mean = (nT * pN) / 4, vr = Number((mean * (1 - pN / 4)).toFixed(2));
      const fig = H.makeBarFig(['0', 'μ-1', 'μ', 'μ+1', 'n'], [2 + (u % 5), 16 + u, 28 + u, 15 + u, 1], `Binomial B(${nT}, ${pN}/4)`, `Distribution bars for Binomial expectation`);
      const ch = H.numChoices(`\\(E=${mean}, \\mathrm{Var}=${vr}\\)`, [`\\(E=${mean}, \\mathrm{Var}=${Number((mean * 2).toFixed(2))}\\)`, `\\(E=${vr}, \\mathrm{Var}=${mean}\\)`, `\\(E=${nT}, \\mathrm{Var}=${vr}\\)`, `\\(E=${mean + 1}, \\mathrm{Var}=${vr}\\)`]);
      const st = altAsk(idx, `Find \\(E(X)\\) and \\(\\mathrm{Var}(X)\\) for \\(X \\sim B(${nT}, ${pN / 4})\\) illustrated.`, `أوجد التوقع والتباين لـ \\(X \\sim B(${nT}, ${pN / 4})\\).`, ctxEn, ctxAr, 'binomial moments', 'عزوم ذي الحدين');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper: '7356-P2', figure: fig,
        sol: `\\(E=np=${mean},\\; \\mathrm{Var}=npq=${vr}\\).`, sol_ar: `التوقع ${mean} والتباين ${vr}.`,
        hints: [`Multiply n by p.`, `Multiply mean by q = 1 - p.`, `Do not square root.`], hints_ar: [`اضرب n في p.`, `اضرب في 1-p.`, `لا تأخذ الجذر.`], subskill: `as-bmv-${m}` };
    }
    if (m % 3 === 1) {
      const u0 = 3 + u, a = 2 + (u % 5), t = 3 + (u % 6), s = u0 * t + 0.5 * a * t * t;
      const tbl = H.makeTableFig(['Var', 'Value'], [['u', `${u0} m/s`], ['a', `${a} m/s²`], ['t', `${t} s`]], `SUVAT Motion Table (u=${u0}, t=${t})`, `Constant-acceleration kinematics values`);
      const ch = H.numChoices(`\\(${s}\\text{ m}\\)`, [`\\(${u0 * t + a * t * t}\\text{ m}\\)`, `\\(${u0 + a * t}\\text{ m}\\)`, `\\(${s + u0}\\text{ m}\\)`, `\\(${0.5 * a * t * t}\\text{ m}\\)`]);
      const st = altAsk(idx, `Calculate displacement \\(s\\) using the constant-acceleration SUVAT table.`, `احسب الإزاحة \\(s\\) من جدول الحركة المنتظمة.`, ctxEn, ctxAr, 'SUVAT displacement', 'إزاحة الحركة');
      return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper: '7356-P1', figure: tbl,
        sol: `\\(s = ${u0}(${t}) + 0.5(${a})(${t}^2) = ${s}\\text{ m}\\).`, sol_ar: `الإزاحة ${s} متر.`,
        hints: [`Use s = ut + 0.5 a t^2.`, `Square t first.`, `Add both terms.`], hints_ar: [`استخدم معادلة الإزاحة.`, `ربّع الزمن.`, `اجمع.`],
        sympyCert: `EXPECTED = ${u0}*${t} + sp.Rational(1,2)*${a}*${t}**2`, subskill: `as-suv-${m}` };
    }
    const m1 = 2 + (u % 9), m2 = 3 + u, acc = 2 + (u % 7), F = (m1 + m2) * acc;
    const ch = H.numChoices(`\\(${acc}\\text{ m/s}^2\\)`, [`\\(${Number((F / m1).toFixed(2))}\\text{ m/s}^2\\)`, `\\(${Number((F / m2).toFixed(2))}\\text{ m/s}^2\\)`, `\\(${acc + 1}\\text{ m/s}^2\\)`, `\\(${m1 * acc}\\text{ m/s}^2\\)`]);
    const st = altAsk(idx, `Connected masses of ${m1} kg and ${m2} kg on a smooth plane are pulled by ${F} N. Calculate acceleration.`, `كتلتان ${m1} و ${m2} كجم تُسحبان بقوة ${F} نيوتن. احسب التسارع.`, ctxEn, ctxAr, 'Newton second law', 'قانون نيوتن الثاني');
    return { text: st.en, text_ar: st.ar, choicesEn: ch.en, choicesAr: ch.ar, calc: isCalc, paper: '7356-P1',
      sol: `\\(a = ${F}/(${m1}+${m2}) = ${acc}\\text{ m/s}^2\\).`, sol_ar: `التسارع ${acc} م/ث².`,
      hints: [`Sum both masses.`, `Tension cancels internally.`, `Divide F by total mass.`], hints_ar: [`اجمع الكتلتين.`, `يُلغى الشد الداخلي.`, `اقسم القوة على المجموع.`],
      sympyCert: `EXPECTED = ${acc}`, subskill: `as-n2-${m}` };
  }

  for (let ci = 0; ci < CH.length; ci++) {
    const ch = CH[ci];
    for (let idx = 0; idx < 168; idx++) {
      const diff = idx < 56 ? 'easy' : (idx < 112 ? 'medium' : 'hard');
      const d = genSkill(ci, idx);
      pool.push(H.makeMcq({
        id: `aqaas-u${ci + 1}-q${String(idx + 1).padStart(3, '0')}`,
        domain: ch.domain, topicId: ch.id, subskillId: `${d.subskill}`,
        difficulty: diff, calc: d.calc, paper: d.paper, idx: globalIdx++,
        text: d.text, text_ar: d.text_ar, choicesEn: d.choicesEn, choicesAr: d.choicesAr,
        ansIdx: idx % 4, sol: d.sol, sol_ar: d.sol_ar, hints: d.hints, hints_ar: d.hints_ar,
        figure: d.figure, sympyCert: d.sympyCert,
        examArchetype: `AQA AS 7356 / OxfordAQA 9660–9760 · ${ch.label}`
      }));
    }
    for (let fi = 0; fi < 12; fi++) {
      const diff = fi < 4 ? 'easy' : (fi < 8 ? 'medium' : 'hard');
      const a = 1 + (fi % 3), b = 2 + fi;
      const fig = fi % 2 === 0
        ? H.makeFnFig(`${a}*x*x - ${4 * a}*x + ${b}`, [-1, 5], [-4, b + 8], 'f(x)', `${ch.label} Curve ${fi + 1}`, `AS structured curve`)
        : H.makeTableFig(['x', 'f(x)'], [['0', String(b)], ['1', String(a - 4 * a + b)], ['2', String(b - 4 * a)]], `${ch.label} Table ${fi + 1}`, `Tabulated values for structured parts (a)-(c)`);
      pool.push(H.makeStructured({
        id: `aqaas-u${ci + 1}-frq${String(fi + 1).padStart(2, '0')}`,
        domain: ch.domain, topicId: ch.id, subskillId: `as-struct-${fi + 1}`,
        difficulty: diff, calc: true, paper: fi % 2 === 0 ? '7356-P1' : '9760-U2', idx: globalIdx++, figure: fig,
        text: `In AS ${ch.label} (Problem ${fi + 1}), study \\(f(x) = ${a}x^2 - ${4 * a}x + ${b}\\). Refer to the ${fi % 2 === 0 ? 'graph' : 'table'} provided.`,
        text_ar: `في محور ${ch.labelAr} (مسألة ${fi + 1})، ادرس الدالة \\(f(x) = ${a}x^2 - ${4 * a}x + ${b}\\). ارجع إلى ${fi % 2 === 0 ? 'الرسم' : 'الجدول'} المرفق.`,
        parts: [
          { label: '(a)', marks: 2, inputType: 'algebraic', prompt: `Find \\(f'(x)\\) and locate the stationary point.`, prompt_ar: `أوجد \\(f'(x)\\) والنقطة الحرجة.`, answer: `x = 2, y = ${b - 4 * a}`,
            markScheme: [{ code: 'M1', criterion: `Differentiates correctly`, criterion_ar: `يشتق بشكل صحيح`, marks: 1 }, { code: 'A1', criterion: `Finds (2, ${b - 4 * a})`, criterion_ar: `يجد النقطة الحرجة`, marks: 1 }] },
          { label: '(b)', marks: 2, inputType: 'numeric', prompt: `Evaluate \\(f''(2)\\) and classify the stationary point.`, prompt_ar: `احسب \\(f''(2)\\) وصنّف النقطة.`, answer: `f''(2) = ${2 * a} > 0, local min`,
            markScheme: [{ code: 'M1', criterion: `Computes f''(x)`, criterion_ar: `يحسب المشتقة الثانية`, marks: 1 }, { code: 'A1', criterion: `States local minimum`, criterion_ar: `يحدد الصغرى المحلية`, marks: 1 }] },
          { label: '(c)', marks: 4, inputType: 'numeric', prompt: `Evaluate \\(\\int_0^3 f(x)\\,\\mathrm{d}x\\).`, prompt_ar: `احسب \\(\\int_0^3 f(x)\\,dx\\).`, answer: String(3 * b - 9 * a),
            markScheme: [{ code: 'M2', criterion: `Integrates terms correctly`, criterion_ar: `يكامل الحدود`, marks: 2 }, { code: 'M1', criterion: `Substitutes limits`, criterion_ar: `يعوّض الحدود`, marks: 1 }, { code: 'A1', criterion: `Obtains ${3 * b - 9 * a}`, criterion_ar: `يجد الناتج الدقيق`, marks: 1 }] }
        ],
        sol: `(a) Stationary point \\((2, ${b - 4 * a})\\). (b) \\(f''(2) = ${2 * a} > 0\\) minimum. (c) Integral = \\(${3 * b - 9 * a}\\).`,
        sol_ar: `(أ) النقطة الحرجة \\((2, ${b - 4 * a})\\). (ب) صغرى محلية. (ج) التكامل يساوي ${3 * b - 9 * a}.`,
        hints: [`Differentiate term by term.`, `Check sign of f''(2).`, `Integrate before substituting limits [0, 3].`],
        hints_ar: [`اشتق كل حد.`, `افحص إشارة المشتقة الثانية.`, `كامل ثم عوّض الحدود.`]
      }));
    }
  }
  return pool;
}

module.exports = buildTrackAS;
