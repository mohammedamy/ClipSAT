'use strict';

const H = require('./pgat_bank_helpers');

const DOMAINS = {
  geo: 'Geometry & Spatial Shapes Reasoning',
  logic: 'Logical & Analytical Deduction',
  seq: 'Sequences & Matrix Patterns',
  data: 'Data Interpretation, Statistics & Probability',
};

const SCENES = [
  ['architectural blueprint', 'مخطط معماري'],
  ['structural engineering plate', 'لوحة هندسية إنشائية'],
  ['optics laboratory fixture', 'تجهيزة مختبر بصريات'],
  ['industrial packaging tray', 'قالب تغليف صناعي'],
  ['geometric tolerance gauge', 'أداة معايرة هندسية'],
  ['CAD spatial layout', 'تصميم مكاني حاسوبي'],
  ['robotics workspace grid', 'شبكة عمل الروبوتات'],
  ['aerospace panel diagram', 'مخطط لوح هندسي'],
  ['campus pavilion plan', 'مخطط جناح جامعي'],
  ['precision tile template', 'قالب بلاط قياسي'],
  ['survey triangulation map', 'خريطة مساحية مثلثية'],
  ['packaging net die-cut', 'شبكة قص هندسية'],
  ['satellite dish frame', 'إطار هوائي دائري'],
  ['wind-tunnel cross section', 'مقطع نفق هوائي'],
  ['ceramic mosaic unit', 'وحدة فسيفساء هندسية'],
  ['laser-cut metal sheet', 'صفيحة معدنية مقصوصة'],
];

const LEAD_EN = ['Compute', 'Determine', 'Find', 'Evaluate', 'Calculate', 'Identify', 'Obtain', 'Establish'];
const LEAD_AR = ['احسب', 'حدّد', 'أوجد', 'قدّر', 'استخرج', 'بيّن', 'استنتج', 'تعرّف على'];

function makeQcItem(opts) {
  const ansIdx = opts.ansIdx;
  const solsEn = [
    `${opts.reasonEn} Therefore Quantity A is strictly greater than Quantity B.`,
    `${opts.reasonEn} Therefore Quantity B is strictly greater than Quantity A.`,
    `${opts.reasonEn} Thus both quantities are identically equal.`,
    `${opts.reasonEn} Because valid cases swap the ordering, insufficient information is given.`,
  ];
  const solsAr = [
    `${opts.reasonAr} الطريقة السريعة: بمقارنة المقدارين تكون القيمة الأولى أكبر.`,
    `${opts.reasonAr} الطريقة السريعة: بمقارنة المقدارين تكون القيمة الثانية أكبر.`,
    `${opts.reasonAr} تكتيك الحل السريع: تتساوى القيمتان تماماً.`,
    `${opts.reasonAr} تكتيك الحل السريع: بتغيير التعويض تتغير النتيجة فالمعطيات غير كافية.`,
  ];
  return H.buildItem({
    id: opts.id, topic_id: opts.topic_id, subskill_id: opts.subskill_id,
    domain: opts.domain, difficulty: opts.difficulty, idx: opts.idx,
    text: `${opts.stemEn} Compare Quantity A and Quantity B.`,
    text_ar: `${opts.stemAr} قارن بين القيمتين.`,
    choices: H.QC_CHOICES_EN.slice(), choices_ar: H.QC_CHOICES_AR.slice(),
    answer: ansIdx, sol: solsEn[ansIdx], sol_ar: solsAr[ansIdx],
    hints: opts.hints, hints_ar: opts.hints_ar, figure: opts.figure,
    qc_col_a: opts.colA, qc_col_b: opts.colB, qc_col_a_ar: opts.colAAr, qc_col_b_ar: opts.colBAr,
    fixedChoices: true,
  });
}

function diffForIdx(i) {
  return i < 54 ? 'easy' : (i < 108 ? 'medium' : 'hard');
}

/* ── CHAPTER 4: pgat-geometry-spatial (160 items: 40 QC + 120 Geometry/Spatial, >=116 SVGs) ── */
function genCh4() {
  const topic_id = 'pgat-geometry-spatial';
  const domain = DOMAINS.geo;
  const items = [];
  for (let i = 0; i < 160; i++) {
    const diff = diffForIdx(i);
    const id = `pgat-geo-${String(i + 1).padStart(4, '0')}`;
    const sc = SCENES[i % SCENES.length];
    const leadEn = LEAD_EN[i % LEAD_EN.length];
    const leadAr = LEAD_AR[i % LEAD_AR.length];

    if (i < 40) {
      const k = i % 4;
      if (k === 0) {
        const s = 4 + (i % 7) * 2;
        const r = s / 2;
        const bench = r * r * 4;
        const cmp = (i % 3 === 0) ? `${r * r}(4 - \\pi)` : (i % 3 === 1 ? `${r * r}\\pi` : `${Math.round(r * r * 0.5)}`);
        const ansIdx = i % 3 === 0 ? 2 : (i % 3 === 1 ? 1 : 0);
        items.push(makeQcItem({
          id, topic_id, subskill_id: 'shaded-circle-qc', domain, difficulty: diff, idx: i,
          stemEn: `For the ${sc[0]} containing a square of side ${s} with a tangent inscribed circle:`,
          stemAr: `في ${sc[1]} لمربع ضلعه ${s} وبداخله دائرة مرسومة تمس أضلاعه:`,
          colA: `Shaded area outside circle inside square`,
          colB: `\\(${cmp}\\)`,
          colAAr: `المساحة المظللة بين المربع والدائرة`,
          colBAr: `\\(${cmp}\\)`,
          ansIdx,
          reasonEn: `Square area ${s * s} minus circle area ${r * r}π = ${r * r}(4 - π) ≈ ${(r * r * 0.858).toFixed(1)}, while ${r * r}π ≈ ${(r * r * 3.14).toFixed(1)}.`,
          reasonAr: `مساحة المربع ${s * s} ناقص الدائرة ${r * r}π = ${r * r}(4 - π).`,
          figure: { type: 'circle', r, centerLabel: 'O', radiusLabel: `r=${r}`, caption: `Inscribed Circle r=${r} in Square ${s}` },
          hints: ['Relate diameter of inscribed circle directly to square side.', 'Compute square area minus πr².', 'Recall π ≈ 3.14 when comparing numeric bounds.'],
          hints_ar: ['طول ضلع المربع يطابق قطر الدائرة.', 'اطرح مساحة الدائرة من مساحة المربع.', 'استخدم باي ≈ ٣٫١٤ للمقارنة.'],
        }));
      } else if (k === 1) {
        const n = 4 + (i % 5);
        const edgeCubes = 12 * (n - 2);
        const coreCubes = Math.pow(n - 2, 3);
        const ansIdx = edgeCubes > coreCubes ? 0 : (edgeCubes < coreCubes ? 1 : 2);
        items.push(makeQcItem({
          id, topic_id, subskill_id: 'cube-slice-qc', domain, difficulty: diff, idx: i,
          stemEn: `A painted \\(${n}\\times ${n}\\times ${n}\\) ${sc[0]} block is sliced into unit cubes (#${i + 1}):`,
          stemAr: `مكعب ${sc[1]} مطلي أبعاده \\(${n}\\times ${n}\\times ${n}\\) قُطّع لمكعبات وحدة:`,
          colA: `Cubes painted on exactly 2 faces`,
          colB: `Cubes with 0 painted faces`,
          colAAr: `المكعبات المطلية على وجهين فقط`,
          colBAr: `المكعبات غير المطلية نهائياً`,
          ansIdx,
          reasonEn: `2-face edge cubes = 12(${n}-2) = ${edgeCubes}; 0-face core cubes = (${n}-2)³ = ${coreCubes}.`,
          reasonAr: `المكعبات ذات الوجهين 12(${n}-2)=${edgeCubes}، والداخلية (${n}-2)³=${coreCubes}.`,
          figure: { type: 'solid', shape: 'prism', w: n, d: n, h: n, caption: `Sliced ${n}x${n}x${n} Painted Cube` },
          hints: ['Count 2-face painted cubes along the 12 edges excluding corners.', 'Count unpainted cubes inside the (n-2)³ core.', 'Compare 12(n-2) against (n-2)³.'],
          hints_ar: ['مكعبات الوجهين تقع على الأحرف الـ ١٢: 12(n-2).', 'المكعبات غير المطلية تشكل القلب الداخلي (n-2)³.', 'قارن القيمتين بدقة.'],
        }));
      } else if (k === 2) {
        const ang = 48 + (i % 7) * 5;
        const sup = 180 - ang;
        const cmp = i % 2 === 0 ? sup : sup + 8;
        items.push(makeQcItem({
          id, topic_id, subskill_id: 'transversal-qc', domain, difficulty: diff, idx: i,
          stemEn: `From the parallel lines and transversal in ${sc[0]} showing co-interior angles \\(${ang}^\\circ\\) and \\(x^\\circ\\):`,
          stemAr: `في رسم التوازي لـ${sc[1]} للزاويتين المتحالفتين ${ang}° و x°:`,
          colA: `Angle \\(x\\) in degrees`,
          colB: `\\(${cmp}^\\circ\\)`,
          colAAr: `قياس الزاوية \\(x\\)`,
          colBAr: `\\(${cmp}^\\circ\\)`,
          ansIdx: i % 2 === 0 ? 2 : 1,
          reasonEn: `Co-interior angles sum to 180°, so x = 180 - ${ang} = ${sup}°. Compare with ${cmp}°.`,
          reasonAr: `الزاويتان المتحالفتان متكاملتان لمجموع ١٨٠°، فنجد x = ${sup}°.`,
          figure: { type: 'transversal', angle: ang, labels: { '2': `${ang}°`, '5': 'x' }, lineLabels: ['l1', 'l2'], caption: `Parallel Strip (${ang}°)` },
          hints: ['Identify co-interior same-side angles between parallel lines.', 'Recall co-interior angles sum to 180°.', 'Subtract the given acute angle from 180°.'],
          hints_ar: ['الزاويتان الداخليتان في جهة واحدة بين متوازيين متحالفتان.', 'مجموع المتحالفتين يساوي ١٨٠°.', 'اطرح الزاوية المعطاة من ١٨٠°.'],
        }));
      } else {
        const leg1 = 3 * (1 + (i % 4)), leg2 = 4 * (1 + (i % 4)), hyp = 5 * (1 + (i % 4));
        items.push(makeQcItem({
          id, topic_id, subskill_id: 'pythag-qc', domain, difficulty: diff, idx: i,
          stemEn: `From the right triangle above in ${sc[0]} with legs ${leg1} and ${leg2}:`,
          stemAr: `في المثلث القائم أعلاه بضلعي قائمة ${leg1} و${leg2} (${sc[1]}):`,
          colA: `Hypotenuse length`,
          colB: `\\(${hyp + (i % 8 === 3 ? 0 : 2)}\\)`,
          colAAr: `طول الوتر`,
          colBAr: `\\(${hyp + (i % 8 === 3 ? 0 : 2)}\\)`,
          ansIdx: i % 8 === 3 ? 2 : 1,
          reasonEn: `By 3-4-5 multiple, hypotenuse = √(${leg1}² + ${leg2}²) = ${hyp}. Compare vs ${hyp + (i % 8 === 3 ? 0 : 2)}.`,
          reasonAr: `بثلاثية فيثاغورس ٣-٤-٥ طول الوتر يساوي ${hyp}.`,
          figure: { type: 'triangle', verts: ['C', 'B', 'A'], rightAngle: 'C', coords: [[0, 0], [leg2, 0], [0, leg1]], sides: ['?', String(leg1), String(leg2)], caption: `Right Triangle (${leg1}, ${leg2})` },
          hints: ['Recognize scaled 3-4-5 Pythagorean triple.', 'Hypotenuse length equals √(a² + b²).', 'Compare calculated hypotenuse against Column B.'],
          hints_ar: ['استخدم ثلاثية فيثاغورس المضاعفة ٣-٤-٥.', 'احسب الجذر التربيعي لمجموع مربعي الضلعين.', 'قارن الوتر بالقيمة الثانية.'],
        }));
      }
      continue;
    }

    // 120 Spatial & Geometry MCQs (6 families: 20 each)
    const fam = i % 6;
    let text, text_ar, ansVal, valStr, cert = null, solEn, solAr, figure = null, subskill = 'geometry';

    if (fam === 0) {
      subskill = 'cube-net-opposite';
      // 4 net shapes!
      const stripType = i % 4;
      const num1 = 1 + (i % 3);
      const ansFace = num1 + 2;
      ansVal = ansFace;
      text = `On an unfolded ${sc[0]} cube net with straight strip squares [1, 2, 3, 4] and side flaps 5 and 6 (${stripType === 0 ? 'flanking 2' : stripType === 1 ? 'flanking 3' : stripType === 2 ? 'staggered Z-wing' : 'T-cross'}), which face lies strictly OPPOSITE face ${num1} when folded?`;
      text_ar = `في شبكة مكعب منبسطة لـ${sc[1]} تضم الصف المستقيم [١، ٢، ٣، ٤] مع الجناحين ٥ و٦، أي وجه يقع تماماً مقابل الوجه ${num1} بعد الطي؟`;
      solEn = `Along any linear 4-square cube-net strip [1, 2, 3, 4], alternating squares separated by 1 step fold directly opposite: Face ${num1} opposes Face ${ansFace}.`;
      solAr = `في أي صف مستقيم من ٤ مربعات يتقابل كل مربع مع الذي يليه بمقدار خطوتين؛ الطريقة السريعة: الوجه ${num1} يقابل الوجه ${ansFace}.`;
      cert = `EXPECTED = ${num1} + 2`;
      if (i % 3 === 0) {
        figure = {
          type: 'table', caption: `Cube Net Layout Reference #${i + 1}`,
          headers: ['Pos 1', 'Pos 2', 'Pos 3', 'Pos 4'],
          rows: [['Wing 5 (top)', '—', '—', '—'], ['1', '2', '3', '4'], ['—', 'Wing 6 (bot)', '—', '—']],
        };
      } else {
        figure = {
          type: 'solid', shape: 'prism', w: 3 + (i % 3), d: 3 + (i % 3), h: 3 + (i % 3), caption: `Folded Cube Orientation #${i + 1}`,
        };
      }
    } else if (fam === 1) {
      subskill = 'painted-cube-2face';
      const n = 3 + (i % 8);
      ansVal = (i % 2 === 0) ? 12 * (n - 2) : Math.pow(n - 2, 3);
      const askZero = i % 2 === 1;
      text = askZero
        ? `A solid \\(${n}\\times ${n}\\times ${n}\\) ${sc[0]} cube painted on all exterior faces is cut into unit cubes. ${leadEn} how many unit cubes receive ZERO paint.`
        : `All exterior surfaces of a \\(${n}\\times ${n}\\times ${n}\\) ${sc[0]} cube are coated before slicing into unit cubes. ${leadEn} how many unit cubes have paint on EXACTLY 2 faces.`;
      text_ar = askZero
        ? `مكعب ${sc[1]} صلب أبعاده \\(${n}\\times ${n}\\times ${n}\\) طُليت جميع أوجهه الستة ثم قُطع لمكعبات وحدة. ${leadAr} عدد المكعبات غير المطلية إطلاقاً.`
        : `طُليت الأوجه الخارجية لمكعب ${sc[1]} أبعاده \\(${n}\\times ${n}\\times ${n}\\) ثم قُطع لمكعبات وحدة. ${leadAr} عدد المكعبات ذات الوجهين المطليين فقط.`;
      solEn = askZero
        ? `Removing the outer layer leaves an interior \\((${n}-2)^3 = ${n - 2}^3 = ${ansVal}\\) unpainted cubes.`
        : `2-face painted cubes sit on the 12 cube edges away from the 8 corners: 12 × (${n} - 2) = ${ansVal}.`;
      solAr = askZero
        ? `القلب الداخلي غير المطلي هو \\((${n}-2)^3 = ${ansVal}\\) مكعباً (الطريقة السريعة: اطرح ٢ وكعّب).`
        : `مكعبات الوجهين تقع على الأحرف الـ ١٢: الطريقة السريعة 12×(${n}-2) = ${ansVal} مكعباً.`;
      cert = askZero ? `EXPECTED = (${n} - 2)**3` : `EXPECTED = 12 * (${n} - 2)`;
      figure = { type: 'solid', shape: 'prism', w: n, d: n, h: n, caption: `Painted ${n}x${n}x${n} Cube Grid` };
    } else if (fam === 2) {
      subskill = 'inscribed-rectangle';
      const mult = 1 + (i % 6);
      const r = 5 * mult;
      const wSide = 6 * mult, hSide = 8 * mult;
      ansVal = wSide * hSide;
      text = `A rectangle inscribed inside the circle shown above (${sc[0]}) has radius \\(${r}\\) cm and shorter side \\(${wSide}\\) cm. ${leadEn} the rectangle area (in \\(\\text{cm}^2\\)).`;
      text_ar = `في الدائرة أعلاه لـ${sc[1]} بنصف قطر ${r} سم، رُسم مستطيل بداخلها طول أحد أضلاعه ${wSide} سم. ${leadAr} مساحة المستطيل (سم²).`;
      solEn = `Rectangle diagonal equals diameter \\(2(${r}) = ${2 * r}\\). With 6-8-10 multiple (${wSide}-${hSide}-${2 * r}), other side = ${hSide}, so Area = ${wSide} × ${hSide} = ${ansVal}.`;
      solAr = `قطر المستطيل يساوي القطر ${2 * r}؛ تكتيك الحل السريع (ثلاثية ٦-٨-١٠): الضلع الآخر ${hSide} والمساحة ${ansVal}.`;
      cert = `EXPECTED = ${wSide} * ${hSide}`;
      figure = { type: 'circle', r, centerLabel: 'O', radiusLabel: `r=${r}`, caption: `Circle r=${r} Containing Rectangle` };
    } else if (fam === 3) {
      subskill = 'regular-polygon-angle';
      const sidesArr = [5, 6, 8, 9, 10, 12, 15, 18, 20];
      const sides = sidesArr[i % sidesArr.length];
      ansVal = Math.round(180 - 360 / sides);
      text = `From the regular \\(${sides}\\)-gon schematic in ${sc[0]}, ${leadEn.toLowerCase()} the degree measure of each single interior angle.`;
      text_ar = `في المضلع المنتظم ذي ${sides} ضلعاً ضمن ${sc[1]}، ${leadAr} قياس كل زاوية داخلية بالدرجات.`;
      solEn = `Compute exterior angle = 360° / ${sides} = ${360 / sides}°. Interior angle = 180° - ${360 / sides}° = ${ansVal}°.`;
      solAr = `الطريقة السريعة: الزاوية الخارجية 360 ÷ ${sides} = ${360 / sides}°، والداخلية 180 − ${360 / sides} = ${ansVal}°.`;
      cert = `EXPECTED = 180 - sp.Integer(360) / ${sides}`;
      figure = { type: 'polygon', sides: Math.min(sides, 10), caption: `Regular Polygon (${sides} Sides)` };
    } else if (fam === 4) {
      subskill = 'cylinder-prism-vol';
      const w = 3 + (i % 5), d = 4 + (i % 4), h = 2 + (i % 6);
      const askSa = i % 2 === 1;
      ansVal = askSa ? 2 * (w * d + w * h + d * h) : w * d * h;
      text = askSa
        ? `A solid ${sc[0]} rectangular block shown above measures ${w} by ${d} by ${h} cm. ${leadEn} its total exterior surface area (\\(\\text{cm}^2\\)).`
        : `Using the ${sc[0]} container diagram above of width ${w}, depth ${d}, and height ${h} cm, ${leadEn.toLowerCase()} its internal volume (\\(\\text{cm}^3\\)).`;
      text_ar = askSa
        ? `في مجسم ${sc[1]} أعلاه أبعاده ${w} و${d} و${h} سم، ${leadAr} مساحة السطح الخارجية الكلية (سم²).`
        : `من شكل المجسم أعلاه في ${sc[1]} بأبعاد ${w} × ${d} × ${h} سم، ${leadAr} الحجم الكلي (سم³).`;
      solEn = askSa
        ? `Surface area adds all six rectangular faces cleanly: 2(${w}·${d} + ${w}·${h} + ${d}·${h}) = 2(${w * d + w * h + d * h}) = ${ansVal} cm².`
        : `Rectangular prism volume multiplies all three orthogonal dimensions: ${w} × ${d} × ${h} = ${ansVal} cm³.`;
      solAr = askSa
        ? `مساحة السطح الكلية = 2(${w * d}+${w * h}+${d * h}) = ${ansVal}.`
        : `الطريقة السريعة للحجم: ${w} × ${d} × ${h} = ${ansVal}.`;
      cert = askSa ? `EXPECTED = 2*(${w}*${d} + ${w}*${h} + ${d}*${h})` : `EXPECTED = ${w}*${d}*${h}`;
      figure = { type: 'solid', shape: 'prism', w, d, h, caption: `Solid Block ${w}x${d}x${h}` };
    } else {
      subskill = 'm-angle-transversal';
      const topA = 25 + (i % 6) * 5;
      const botA = 32 + ((i + 3) % 7) * 4;
      ansVal = topA + botA;
      text = `Parallel lines in a ${sc[0]} diagram carry a zig-zag bend opening rightward with acute ray angles ${topA}° (top) and ${botA}° (bottom). ${leadEn} the interior bend angle (degrees).`;
      text_ar = `في رسم التوازي المرفق ضمن ${sc[1]}، يصنع خط منكسر زاويتين حادتين ${topA}° مع المستقيم العلوي و${botA}° مع المستقيم السفلي. ${leadAr} قياس زاوية الانكسار الوسطى.`;
      solEn = `Draw a parallel helper through the vertex: alternate interior angles split it cleanly into ${topA}° + ${botA}° = ${ansVal}°.`;
      solAr = `تكتيك الحل السريع (قاعدة حرف M): نجمع الزاويتين ${topA} + ${botA} = ${ansVal}°.`;
      cert = `EXPECTED = ${topA} + ${botA}`;
      figure = { type: 'transversal', angle: topA, labels: { '2': `${topA}°`, '5': `${180 - botA}°` }, lineLabels: ['L1', 'L2'], caption: `Parallel Strip Angles (${topA}° / ${botA}°)` };
    }

    valStr = `\\(${ansVal}\\)`;
    const dist = H.makeNumericDistractors(ansVal, [2, -2, 4, -4, 6, 8, 12]);
    const rot = H.rotateChoices(valStr, valStr, dist, i % 4);
    items.push(H.buildItem({
      id, topic_id, subskill_id: subskill, domain, difficulty: diff, idx: i,
      text, text_ar, choices: rot.choices, choices_ar: rot.choices_ar, answer: rot.answer,
      sol: solEn, sol_ar: solAr,
      hints: [
        'Decompose 2D/3D composites into standard rectangles, circles, triangles, or cube layers.',
        'Watch carefully whether the question asks for perimeter/surface area or area/volume.',
        'Recall painted-cube formulas along edges 12(n-2) and interior (n-2)³.',
      ],
      hints_ar: [
        'فكّك الأشكال المركبة إلى مستطيلات أو دوائر أو مثلثات أو طبقات مكعب.',
        'تحقق هل المطلوب المحيط/السطح أم المساحة/الحجم.',
        'استحضر قوانين طلاء المكعب للأحرف 12(n-2) وللداخل (n-2)³.',
      ],
      figure, sympy_cert: cert,
    }));
  }
  return items;
}

/* ── CHAPTER 5: pgat-logic-deduction (160 items: Categorical Syllogisms, Contrapositives, Venn, Ordering) ── */
function genCh5() {
  const topic_id = 'pgat-logic-deduction';
  const domain = DOMAINS.logic;
  const items = [];

  const ROLE_SETS = [
    ['data analysts', 'Bayesian coders', 'fellowship awardees', 'محللو البيانات', 'مبرمجو بايز', 'الحاصلون على المنحة'],
    ['graduate interns', 'statistics mentors', 'peer reviewers', 'متدربو الدراسات العليا', 'مرشدو الإحصاء', 'المحكمون العلميون'],
    ['lab supervisors', 'ethics certified staff', 'panel chairs', 'مشرفو المختبرات', 'المعتمدون أخلاقياً', 'رؤساء اللجان'],
    ['robotics engineers', 'control specialists', 'patent authors', 'مهندسو الروبوتات', 'خبراء التحكم', 'مؤلفو البراءات'],
    ['quantitative economists', 'econometrics fellows', 'policy advisors', 'خبراء الاقتصاد الكمي', 'زملاء القياس الاقتصادي', 'مستشارو السياسات'],
    ['medical researchers', 'biostatisticians', 'clinical leads', 'باحثو الطب', 'خبراء الإحصاء الحيوي', 'قادة التجارب السريرية'],
    ['AI fellows', 'optimization theorists', 'conference speakers', 'زملاء الذكاء الاصطناعي', 'منظرو الأمثلة', 'متحدثو المؤتمرات'],
    ['scholarship candidates', 'honors graduates', 'doctoral scholars', 'مرشحو الابتعاث', 'خريجو الامتياز', 'باحثو الدكتوراه'],
  ];

  const COND_PAIRS = [
    ['model converges', 'simulation logs pass', 'يتقارب النموذج', 'ينجح سجل المحاكاة'],
    ['sensor calibrates', 'data streams stabilize', 'تُعاير الحساسات', 'تستقر تدفقات البيانات'],
    ['applicant clears interview', 'stipend contract issues', 'يجتاز المرشح المقابلة', 'يصدر عقد المنحة'],
    ['audit completes on time', 'funding tranche releases', 'تكتمل المراجعة في موعدها', 'تُصرف دفعة التمويل'],
    ['thesis passes defense', 'degree confers automatically', 'تُجاز الرسالة العلمية', 'تُمنح الدرجة الأكاديمية'],
    ['matrix has full rank', 'unique inverse exists', 'تملك المصفوفة رتبة كاملة', 'يوجد نظير ضربي وحيد'],
    ['sample stays random', 'bias stays negligible', 'تبقى العينة عشوائية', 'ينعدم التحيز المنهجي'],
    ['server switches backup', 'uptime reaches 100%', 'يتحول الخادم للاحتياط', 'تكتمل الجاهزية ١٠٠٪'],
  ];

  for (let i = 0; i < 160; i++) {
    const diff = diffForIdx(i);
    const id = `pgat-logic-${String(i + 1).padStart(4, '0')}`;
    const sc = SCENES[i % SCENES.length];
    const rs = ROLE_SETS[i % ROLE_SETS.length];
    const cp = COND_PAIRS[i % COND_PAIRS.length];
    const leadEn = LEAD_EN[i % LEAD_EN.length];
    const leadAr = LEAD_AR[i % LEAD_AR.length];
    const fam = i % 5;

    let text, text_ar, corEn, corAr, dist, solEn, solAr, figure = null, cert = null, subskill = 'syllogism';

    if (fam === 0) {
      subskill = 'categorical-syllogism';
      const [A, B, C, Aar, Bar, Car] = rs;
      const mode = i % 2 === 0;
      if (mode) {
        text = `In a ${sc[0]} study (#${i + 1}): All ${A} are ${B}. Some ${C} are ${A}. What MUST be true?`;
        text_ar = `في دراسة ${sc[1]} (#${i + 1}): جميع ${Aar} هم ${Bar}. وبعض ${Car} هم ${Aar}. ما النتيجة الصحيحة يقيناً؟`;
        corEn = `Some ${C} are ${B}`;
        corAr = `بعض ${Car} هم ${Bar}`;
        dist = [
          [`All ${C} are ${B}`, `جميع ${Car} هم ${Bar}`],
          [`All ${B} are ${A}`, `جميع ${Bar} هم ${Aar}`],
          [`No ${C} is ${B}`, `لا أحد من ${Car} هو ${Bar}`],
        ];
        solEn = `Because ${A} sit inside ${B}, any ${C} overlapping ${A} must also lie inside ${B}: hence Some ${C} are ${B}.`;
        solAr = `الطريقة السريعة (دوائر أويلر): دائرة ${Aar} محتواة داخل ${Bar}، فتقاطعها مع ${Car} يقع حتماً داخل ${Bar}.`;
      } else {
        text = `Logical rule in ${sc[0]} (#${i + 1}): All ${A} are ${B}, and no ${B} is ${C}. Which conclusion follows with certainty?`;
        text_ar = `مقدمتان في ${sc[1]} (#${i + 1}): جميع ${Aar} هم ${Bar}، ولا أحد من ${Bar} هو ${Car}. ما الاستنتاج المؤكد؟`;
        corEn = `No ${A} is ${C}`;
        corAr = `لا أحد من ${Aar} هو ${Car}`;
        dist = [
          [`All ${B} are ${A}`, `كل ${Bar} هم ${Aar}`],
          [`Some ${C} are ${A}`, `بعض ${Car} هم ${Aar}`],
          [`All ${C} are ${B}`, `جميع ${Car} هم ${Bar}`],
        ];
        solEn = `${A} lies wholly inside ${B}, which is completely disjoint from ${C}. Thus No ${A} is ${C}.`;
        solAr = `تكتيك الحل السريع: إذا كان أ داخل ب وب منفصلة عن ج، فـ أ منفصلة عن ج يقيناً.`;
      }
      if (i % 10 === 0) {
        figure = { type: 'venn', sets: [{ label: B, only: 35 }, { label: C, only: 25 }], intersection: mode ? 10 : 0, outside: 30, caption: `Syllogism Euler Circles #${i + 1}` };
      }
    } else if (fam === 1) {
      subskill = 'contrapositive';
      const [P, Q, Par, Qar] = cp;
      text = `Assume in a ${sc[0]} rule (#${i + 1}): "If ${P}, then ${Q}." Which statement is logically EQUIVALENT?`;
      text_ar = `في نظام ${sc[1]} (#${i + 1}): "إذا تحقق أن ${Par}، فإن ${Qar}." أي عبارة تكافئها منطقياً؟`;
      corEn = `If not (${Q}), then not (${P}).`;
      corAr = `إذا لم يتحقق (${Qar})، فإنه لم يتحقق (${Par}).`;
      dist = [
        [`If ${Q}, then ${P}.`, `إذا تحقق (${Qar})، فإن (${Par}).`],
        [`If not (${P}), then not (${Q}).`, `إذا لم يتحقق (${Par})، فإنه لم يتحقق (${Qar}).`],
        [`Only if ${P} fails does ${Q} hold.`, `يتحقق (${Qar}) فقط عند فشل (${Par}).`],
      ];
      solEn = `An implication P -> Q shares its truth table exclusively with its contrapositive (not-Q -> not-P).`;
      solAr = `الطريقة السريعة: التكافؤ الوحيد للعبارة الشرطية هو المعكوس الإيجابي (نفي النتيجة يستلزم نفي الشرط).`;
      if (i % 10 === 1) {
        figure = {
          type: 'table', caption: `Conditional Contrapositive Truth Check #${i + 1}`,
          headers: ['P', 'Q', 'P -> Q', '~Q -> ~P'],
          rows: [['T', 'T', 'T', 'T'], ['T', 'F', 'F', 'F'], ['F', 'T', 'T', 'T'], ['F', 'F', 'T', 'T']],
        };
      }
    } else if (fam === 2) {
      subskill = 'venn-inclusion';
      const tot = 100 + (i % 5) * 10;
      const onlyA = 25 + (i % 6) * 2;
      const both = 12 + (i % 4) * 3;
      const onlyB = 22 + (i % 5) * 2;
      const union = onlyA + both + onlyB;
      const neither = tot - union;
      const askNeither = i % 2 === 0;
      const ansVal = askNeither ? neither : both;
      const nA = onlyA + both, nB = onlyB + both;
      text = askNeither
        ? `From the Venn cohort diagram shown above covering ${tot} ${rs[0]} (#${i + 1}), ${nA} pass Quant, ${nB} pass Logic, and ${both} pass both. How many pass NEITHER?`
        : `In the ${sc[0]} Venn group of ${tot} fellows above (#${i + 1}), ${nA} master A, ${nB} master B, and ${neither} master neither. How many master BOTH?`;
      text_ar = askNeither
        ? `من شكل فن أعلاه لـ ${tot} من ${rs[3]} (#${i + 1})، يجتاز ${nA} الكمي و${nB} المنطق و${both} كليهما. كم متقدماً لا يجتاز أياً منهما؟`
        : `من بيانات شكل فن أعلاه لـ ${tot} مشاركاً في ${sc[1]} (#${i + 1})، يتقن ${nA} المهارة أ و${nB} المهارة ب بينما ${neither} لا يتقنان أياً منهما. كم يتقن الاثنتين معاً؟`;
      solEn = `Inclusion-exclusion: |A U B| = ${nA} + ${nB} - both = ${union}. Neither = ${tot} - ${union} = ${neither}.`;
      solAr = `الطريقة السريعة: الاتحاد = أ + ب − التقاطع = ${union}، والباقي خارج الدائرتين = ${neither}.`;
      cert = askNeither ? `EXPECTED = ${tot} - (${nA} + ${nB} - ${both})` : `EXPECTED = ${nA} + ${nB} - (${tot} - ${neither})`;
      figure = {
        type: 'venn',
        sets: [{ label: 'Quant', only: onlyA }, { label: 'Logic', only: onlyB }],
        intersection: askNeither ? both : '?',
        outside: askNeither ? '?' : neither,
        caption: `Inclusion-Exclusion Cohort (N=${tot})`,
      };
      const valStr = `\\(${ansVal}\\)`;
      const d = H.makeNumericDistractors(ansVal, [2, -2, 4, -4, 6, 8]);
      const rot = H.rotateChoices(valStr, valStr, d, i % 4);
      items.push(H.buildItem({
        id, topic_id, subskill_id: subskill, domain, difficulty: diff, idx: i,
        text, text_ar, choices: rot.choices, choices_ar: rot.choices_ar, answer: rot.answer,
        sol: solEn, sol_ar: solAr,
        hints: ['Use |A U B| = |A| + |B| - |A ∩ B|.', 'Subtract the union from total sample N to get Neither.', 'Check that Only A + Both + Only B + Neither = N.'],
        hints_ar: ['استخدم قانون الاتحاد = أ + ب − التقاطع.', 'اطرح الاتحاد من المجموع الكلي لإيجاد من خارج الدائرتين.', 'تأكد أن مجموع المناطق الأربع يساوي الكل.'],
        figure, sympy_cert: cert,
      }));
      continue;
    } else if (fam === 3) {
      subskill = 'quantifier-negation';
      const [A, , , Aar] = rs;
      const claim = `All ${A} inside the ${sc[0]} submitted clean proofs (#${i + 1}).`;
      text = `What is the exact logical NEGATION of: "${claim}"?`;
      text_ar = `ما النفي المنطقي الدقيق للعبارة: "جميع ${Aar} في ${sc[1]} سلموا براهين صحيحة (#${i + 1})"؟`;
      corEn = `At least one member of ${A} did NOT submit a clean proof.`;
      corAr = `واحد على الأقل من ${Aar} لم يسلم برهاناً صحيحاً.`;
      dist = [
        [`No member of ${A} submitted a clean proof.`, `لم يسلم أي فرد من ${Aar} برهاناً صحيحاً.`],
        [`Exactly half of ${A} submitted clean proofs.`, `نصف ${Aar} فقط سلموا براهين صحيحة.`],
        [`Only outside members submitted clean proofs.`, `الأفراد الخارجيون فقط سلموا براهين صحيحة.`],
      ];
      solEn = `Negating a universal quantifier "All X hold" produces an existential counterexample: "At least one X does not hold".`;
      solAr = `الطريقة السريعة: نفي عبارة (كل) هو (يوجد واحد على الأقل لا يحقق)، وليس (لا أحد يحقق).`;
      if (i % 10 === 3) {
        figure = {
          type: 'table', caption: `Quantifier Negation Table #${i + 1}`,
          headers: ['Original Claim', 'Exact Negation'],
          rows: [['All X satisfy P', 'Exists X with ~P'], ['No X satisfies P', 'Exists X with P']],
        };
      }
    } else {
      subskill = 'strict-ordering-chain';
      // 5 ranked candidates: P1 > P2 > P3 > P4 > P5 -> varied prompts!
      const names = ['Tariq', 'Layla', 'Nasser', 'Reem', 'Faisal'];
      const namesAr = ['طارق', 'ليلى', 'ناصر', 'ريم', 'فيصل'];
      const shift = i % 5;
      const rotN = [0, 1, 2, 3, 4].map((x) => names[(x + shift) % 5]);
      const rotAr = [0, 1, 2, 3, 4].map((x) => namesAr[(x + shift) % 5]);
      const [R1, R2, R3, R4, R5] = rotN;
      const [A1, A2, A3, A4, A5] = rotAr;
      const askRank = i % 2 === 0 ? 1 : 3; // ask 2nd highest or 4th (2nd lowest)
      corEn = askRank === 1 ? R2 : R4;
      corAr = askRank === 1 ? A2 : A4;
      const others = askRank === 1 ? [[R1, A1], [R3, A3], [R5, A5]] : [[R1, A1], [R2, A2], [R5, A5]];
      dist = others;
      text = `Five finalists at the ${sc[0]} rank strictly without ties (#${i + 1}): ${R1} scored higher than ${R2}; ${R2} outscored ${R3}; ${R4} outscored ${R5}; ${R3} outscored ${R4}. Who finished ${askRank === 1 ? 'SECOND highest' : 'FOURTH (second lowest)'}?`;
      text_ar = `خمسة متنافسين في ${sc[1]} بلا تعادل (#${i + 1}): ${A1} أعلى من ${A2}، و${A2} أعلى من ${A3}، و${A4} أعلى من ${A5}، و${A3} أعلى من ${A4}. من حلّ في ${askRank === 1 ? 'المركز الثاني' : 'المركز الرابع'}؟`;
      solEn = `Chain strict links: ${R1} > ${R2} > ${R3} > ${R4} > ${R5}. Position ${askRank + 1} is cleanly ${corEn}.`;
      solAr = `بدمج المتباينات ينتج التسلسل الوحيد: ${A1} > ${A2} > ${A3} > ${A4} > ${A5}؛ تكتيك الحل السريع: المركز المطلوب هو ${corAr}.`;
      if (i % 10 === 4) {
        figure = {
          type: 'bars', title: `Finalist Ordering Score Index #${i + 1}`,
          xLabel: 'Rank Order', yLabel: 'Index',
          labels: [R1, R2, R3, R4, R5], values: [96, 89, 82, 75, 68],
        };
      }
    }

    const rot = H.rotateChoices(corEn, corAr, dist, i % 4);
    items.push(H.buildItem({
      id, topic_id, subskill_id: subskill, domain, difficulty: diff, idx: i,
      text, text_ar, choices: rot.choices, choices_ar: rot.choices_ar, answer: rot.answer,
      sol: solEn, sol_ar: solAr,
      hints: [
        'Translate conditional and quantifier statements into Venn circles or arrow chains.',
        'Eliminate options that assume the logical converse or over-generalize \"some\" to \"all\".',
        'Verify your selected deduction remains true across every valid counterexample diagram.',
      ],
      hints_ar: [
        'مثّل المقدمات المنطقية بدوائر أويلر أو سلسلة متباينات واضحة.',
        'استبعد الخيارات التي تخلط بين الشرط وعكسه أو تعمّم البَعْضية.',
        'تحقق من ثبات النتيجة في كل رسم متوافق مع المقدمات.',
      ],
      figure, sympy_cert: cert,
    }));
  }
  return items;
}

/* ── CHAPTER 6: pgat-sequences-patterns (160 items: 40 QC + 120 Sequences/Matrices) ── */
function genCh6() {
  const topic_id = 'pgat-sequences-patterns';
  const domain = DOMAINS.seq;
  const items = [];
  for (let i = 0; i < 160; i++) {
    const diff = diffForIdx(i);
    const id = `pgat-seq-${String(i + 1).padStart(4, '0')}`;
    const sc = SCENES[i % SCENES.length];
    const leadEn = LEAD_EN[(i + 1) % LEAD_EN.length];
    const leadAr = LEAD_AR[(i + 1) % LEAD_AR.length];

    if (i < 40) {
      const nCount = 10 + (i % 6) * 2;
      const a1 = 2 + (i % 4), d = 3 + (i % 3);
      const an = a1 + (nCount - 1) * d;
      const gaussSum = (nCount * (a1 + an)) / 2;
      const bench = i % 3 === 0 ? gaussSum : (i % 3 === 1 ? gaussSum + 10 : gaussSum - 10);
      const ansIdx = gaussSum > bench ? 0 : (gaussSum < bench ? 1 : 2);
      items.push(makeQcItem({
        id, topic_id, subskill_id: 'gauss-sum-qc', domain, difficulty: diff, idx: i,
        stemEn: `For the ${nCount}-term arithmetic progression in ${sc[0]} starting at \\(${a1}\\) with constant difference \\(${d}\\) (#${i + 1}):`,
        stemAr: `لمتتابعة حسابية في ${sc[1]} من ${nCount} حداً حدها الأول ${a1} وأساسها ${d} (#${i + 1}):`,
        colA: `Sum of all ${nCount} terms`,
        colB: `\\(${bench}\\)`,
        colAAr: `مجموع الحدود الـ ${nCount}`,
        colBAr: `\\(${bench}\\)`,
        ansIdx,
        reasonEn: `Last term = ${a1} + ${nCount - 1}(${d}) = ${an}. Gauss sum = ${nCount} × (${a1}+${an})/2 = ${gaussSum} vs ${bench}.`,
        reasonAr: `الحد الأخير = ${an}، ومجموع غاوس يساوي ${gaussSum} مقارنة بالعدد ${bench}.`,
        hints: ['Find last term using a_n = a_1 + (n-1)d.', 'Multiply term count by the average of first and last terms.', 'Compare exact sum against Column B.'],
        hints_ar: ['احسب الحد الأخير بالقاعدة a_1 + (n-1)d.', 'اضرب عدد الحدود في متوسط الأول والأخير.', 'قارن المجموع بالقيمة الثانية.'],
      }));
      continue;
    }

    const fam = i % 5;
    let text, text_ar, ansVal, valStr, cert, solEn, solAr, figure = null, subskill = 'sequence';

    if (fam === 0) {
      subskill = 'second-difference';
      const a1 = 2 + (i % 5), d1 = 3 + (i % 4), step2 = 2 + (i % 3);
      const t = [a1];
      for (let k = 1; k < 6; k++) t.push(t[k - 1] + d1 + (k - 1) * step2);
      ansVal = t[5];
      text = `Discover the second-order difference growth in the ${sc[0]} log \\(${t.slice(0, 5).join(', ')}, ?\\) and ${leadEn.toLowerCase()} the 6th term.`;
      text_ar = `اكتشف نمط الفروق المتزايدة في سلسلة ${sc[1]}: \\(${t.slice(0, 5).join(', ')}, ?\\) ثم ${leadAr} الحد السادس.`;
      solEn = `First jumps increase consistently by +${step2}: next jump is ${d1 + 4 * step2}, giving ${t[4]} + ${d1 + 4 * step2} = ${ansVal}.`;
      solAr = `تزيد الفروق الأولى بمقدار ثابت +${step2}؛ الطريقة السريعة: القفزة التالية ${d1 + 4 * step2} ليصبح الحد السادس ${ansVal}.`;
      cert = `EXPECTED = ${t[4]} + (${d1} + 4*${step2})`;
      if (i % 10 === 0) {
        figure = {
          type: 'bars', title: `Second-Difference Terms (#${i + 1})`,
          xLabel: 'Index', yLabel: 'Value', labels: ['n=1', 'n=2', 'n=3', 'n=4', 'n=5'], values: t.slice(0, 5),
        };
      }
    } else if (fam === 1) {
      subskill = 'alternating-thread';
      const o1 = 3 + (i % 5), oStep = 3 + (i % 4);
      const e1 = 40 + (i % 4) * 5, eStep = 3 + (i % 3);
      const seq = [o1, e1, o1 + oStep, e1 - eStep, o1 + 2 * oStep, e1 - 2 * eStep];
      ansVal = o1 + 3 * oStep;
      text = `Split odd and even positions in the alternating ${sc[0]} sequence \\(${seq.join(', ')}, ?\\) to find the 7th term.`;
      text_ar = `افصل المواقع الفردية عن الزوجية في المتتابعة المتناوبة (${sc[1]}): \\(${seq.join(', ')}, ?\\) وأوجد الحد السابع.`;
      solEn = `Odd-indexed terms advance strictly by +${oStep}: ${o1} -> ${o1 + oStep} -> ${o1 + 2 * oStep} -> ${ansVal}.`;
      solAr = `الحدود الفردية تزداد بانتظام بمقدار +${oStep}؛ تكتيك الحل السريع: ${o1 + 2 * oStep} + ${oStep} = ${ansVal}.`;
      cert = `EXPECTED = ${o1} + 3*${oStep}`;
    } else if (fam === 2) {
      subskill = 'matrix-grid';
      const r1c1 = 2 + (i % 5), r1c2 = 3 + (i % 4);
      const r2c1 = 4 + (i % 3), r2c2 = 5 + (i % 5);
      const r3c1 = 6 + (i % 4), r3c2 = 7 + (i % 3);
      const m = 2 + (i % 2);
      const calc = (c1, c2) => m * c1 + c2;
      ansVal = calc(r3c1, r3c2);
      text = `In the 3×3 pattern matrix table shown above for ${sc[0]}, every row follows one rule linking columns 1 and 2 to column 3. ${leadEn} the missing entry in Row 3.`;
      text_ar = `في مصفوفة النمط ٣×٣ أعلاه (${sc[1]})، يتبع كل صف قاعدة ثابتة تربط العمودين الأول والثاني بالعمود الثالث. ${leadAr} العدد المجهول في الصف الثالث.`;
      solEn = `Rule across rows 1 and 2 is ${m}·(Col 1) + Col 2 = Col 3. In Row 3: ${m}(${r3c1}) + ${r3c2} = ${ansVal}.`;
      solAr = `القاعدة المشتركة هي ${m}×(العمود الأول) + العمود الثاني = الثالث؛ الطريقة السريعة: ${m}(${r3c1}) + ${r3c2} = ${ansVal}.`;
      cert = `EXPECTED = ${m}*${r3c1} + ${r3c2}`;
      figure = {
        type: 'table', caption: `3x3 Matrix Rule Pattern #${i + 1}`,
        headers: ['Col 1', 'Col 2', 'Col 3'],
        rows: [
          [String(r1c1), String(r1c2), String(calc(r1c1, r1c2))],
          [String(r2c1), String(r2c2), String(calc(r2c1, r2c2))],
          [String(r3c1), String(r3c2), '?'],
        ],
      };
    } else if (fam === 3) {
      subskill = 'linear-recurrence';
      const mult = 2 + (i % 2), add = 1 + (i % 4);
      let cur = 1 + (i % 3);
      const arr = [cur];
      for (let k = 1; k < 4; k++) { cur = mult * cur + add; arr.push(cur); }
      ansVal = mult * arr[3] + add;
      text = `A recursive ${sc[0]} rule starts at ${arr[0]} and advances via \\(a_{n+1} = ${mult}a_n + ${add}\\) (${arr.join(', ')}, ?). ${leadEn} the 5th term.`;
      text_ar = `تبدأ متتابعة ${sc[1]} بالحد ${arr[0]} وتتبع القاعدة \\(a_{n+1} = ${mult}a_n + ${add}\\) (${arr.join(', ')}, ?). ${leadAr} الحد الخامس.`;
      solEn = `Apply rule to 4th term ${arr[3]}: ${mult}(${arr[3]}) + ${add} = ${ansVal}.`;
      solAr = `تكتيك الحل السريع: ${mult}(${arr[3]}) + ${add} = ${ansVal}.`;
      cert = `EXPECTED = ${mult}*${arr[3]} + ${add}`;
      if (i % 10 === 3) {
        figure = {
          type: 'table', caption: `Recursive Term Progression (#${i + 1})`,
          headers: ['Index n', 'Observed Term'],
          rows: [['1', String(arr[0])], ['2', String(arr[1])], ['3', String(arr[2])], ['4', String(arr[3])]],
        };
      }
    } else {
      subskill = 'gauss-consecutive';
      const a1 = 10 + (i % 8) * 2;
      const nCount = 12 + (i % 5) * 2; // even count so n/2 is exact!
      const step = 1 + (i % 2);
      const an = a1 + (nCount - 1) * step;
      ansVal = (nCount / 2) * (a1 + an);
      text = `Using the series endpoints table above from ${sc[0]}, ${leadEn.toLowerCase()} the exact sum of the ${nCount} terms from \\(${a1}\\) to \\(${an}\\) stepping by \\(${step}\\).`;
      text_ar = `من جدول حدود المتتابعة الحسابية أعلاه (${sc[1]})، ${leadAr} المجموع الدقيق لـ ${nCount} حداً بدءاً من ${a1} حتى ${an} بخطوة ${step}.`;
      solEn = `Average of first and last = (${a1} + ${an})/2; multiply by ${nCount} terms: (${nCount}/2)(${a1 + an}) = ${ansVal}.`;
      solAr = `قانون غاوس السريع: (${nCount} ÷ 2) × (${a1} + ${an}) = ${ansVal}.`;
      cert = `EXPECTED = (${nCount} * (${a1} + ${an})) / 2`;
      if (i % 10 === 4) {
        figure = {
          type: 'table', caption: `Arithmetic Series Endpoints #${i + 1}`,
          headers: ['First Term', 'Last Term', 'Count n'],
          rows: [[String(a1), String(an), String(nCount)]],
        };
      }
    }

    valStr = `\\(${ansVal}\\)`;
    const dist = H.makeNumericDistractors(ansVal, [3, -3, 5, -5, 8, -8, 12]);
    const rot = H.rotateChoices(valStr, valStr, dist, i % 4);
    items.push(H.buildItem({
      id, topic_id, subskill_id: subskill, domain, difficulty: diff, idx: i,
      text, text_ar, choices: rot.choices, choices_ar: rot.choices_ar, answer: rot.answer,
      sol: solEn, sol_ar: solAr,
      hints: [
        'Inspect first differences Δ between consecutive neighbors before jumping to products.',
        'Check odd vs even term positions separately whenever oscillations occur.',
        'For 3×3 grids, test simple linear relations across rows or columns.',
      ],
      hints_ar: [
        'احسب الفروق الأولى بين الحدود المتجاورة أولاً.',
        'افحص المواقع الفردية عن الزوجية عند وجود تذبذب.',
        'في مصفوفات ٣×٣ اختبر العلاقة الخطية بين الأعمدة أو الصفوف.',
      ],
      figure, sympy_cert: cert,
    }));
  }
  return items;
}

/* ── CHAPTER 7: pgat-data-probability (160 items: >= 92 Tables (>55%), Charts, Stats, Perm/Comb/Prob) ── */
function genCh7() {
  const topic_id = 'pgat-data-probability';
  const domain = DOMAINS.data;
  const items = [];
  for (let i = 0; i < 160; i++) {
    const diff = diffForIdx(i);
    const id = `pgat-data-${String(i + 1).padStart(4, '0')}`;
    const sc = SCENES[i % SCENES.length];
    const leadEn = LEAD_EN[(i + 4) % LEAD_EN.length];
    const leadAr = LEAD_AR[(i + 4) % LEAD_AR.length];

    if (i < 40) {
      const m1 = 70 + (i % 5) * 2, m2 = m1 + 10;
      const n1 = 30, n2 = 20;
      const wMean = (n1 * m1 + n2 * m2) / (n1 + n2); // m1 + 4
      const mid = (m1 + m2) / 2; // m1 + 5
      items.push(makeQcItem({
        id, topic_id, subskill_id: 'weighted-mean-qc', domain, difficulty: diff, idx: i,
        stemEn: `From the cohort data table shown above in ${sc[0]}: Section A has ${n1} fellows averaging ${m1}, and Section B has ${n2} fellows averaging ${m2}.`,
        stemAr: `من جدول البيانات المرفق في ${sc[1]}: شعبة أ بها ${n1} بمتوسط ${m1} وشعبة ب بها ${n2} بمتوسط ${m2}.`,
        colA: `Combined weighted mean`,
        colB: `\\(${i % 3 === 0 ? wMean : mid}\\)`,
        colAAr: `المتوسط الحسابي المرجح للجميع`,
        colBAr: `\\(${i % 3 === 0 ? wMean : mid}\\)`,
        ansIdx: i % 3 === 0 ? 2 : 1,
        reasonEn: `Weighted mean = (${n1}(${m1}) + ${n2}(${m2})) / 50 = ${wMean}, pulled closer to larger Section A than midpoint ${mid}.`,
        reasonAr: `ينجذب المتوسط المرجح نحو الشعبة الأكبر عدداً ليصبح ${wMean} مقارنة بالوسط السطحي ${mid}.`,
        figure: {
          type: 'table', caption: `Weighted Cohort Table #${i + 1}`,
          headers: ['Cohort', 'Size', 'Mean'],
          rows: [['Section A', String(n1), String(m1)], ['Section B', String(n2), String(m2)]],
        },
        hints: ['Multiply each mean by its cohort size (weight 3:2).', 'Weighted mean pulls closer to the larger cohort.', 'Compare weighted mean against Column B.'],
        hints_ar: ['استخدم الأوزان النسبية 3:2 للشعبتين.', 'المتوسط المرجح ينحاز للشعبة الأكبر عدداً.', 'قارن القيمة المحسوبة بالعمود الثاني.'],
      }));
      continue;
    }

    // 120 items (6 families: ~80+ coupled tables + 40 SVG charts!)
    const fam = i % 6;
    let text, text_ar, ansVal, valStr, cert, solEn, solAr, figure = null, subskill = 'data-table', isFrac = false;
    let fracNum = 1, fracDen = 2;

    if (fam === 0) {
      subskill = 'two-way-cond';
      isFrac = true;
      const a1 = 12 + (i % 5) * 3, a2 = 18 + (i % 4) * 3;
      const b1 = 14 + (i % 3) * 2, b2 = 16 + (i % 4) * 2;
      const rowTot = a1 + a2;
      fracNum = a1; fracDen = rowTot;
      text = `From the two-way preference table shown above in ${sc[0]}, if one Group A candidate is selected at random, ${leadEn.toLowerCase()} the conditional fraction choosing Option X.`;
      text_ar = `من الجدول الثنائي المرفق أعلاه (${sc[1]})، إذا اختير مرشح من المجموعة أ عشوائياً، فما الكسر الممثل لاختيار الفئة X؟`;
      solEn = `Group A row totals ${a1} + ${a2} = ${rowTot}, with ${a1} choosing X -> fraction = ${a1}/${rowTot}.`;
      solAr = `مجموع صف المجموعة أ = ${rowTot} ومنهم ${a1} في الفئة X؛ الطريقة السريعة: نقسم ${a1} على مجموع الصف ${rowTot}.`;
      cert = `EXPECTED = sp.Rational(${a1}, ${rowTot})`;
      figure = {
        type: 'two_way_table', corner: 'Group', rows: ['Group A', 'Group B'], cols: ['Option X', 'Option Y'],
        data: [[String(a1), String(a2)], [String(b1), String(b2)]], caption: `Contingency Breakdown #${i + 1}`,
      };
    } else if (fam === 1) {
      subskill = 'weighted-cohort-table';
      const wA = 30, wB = 20;
      const mA = 68 + (i % 5) * 2, gap = 5 * (2 + (i % 4)); // 10, 15, 20, 25 -> 2/5 * gap is clean int!
      const mB = mA + gap;
      ansVal = mA + (2 * gap) / 5;
      text = `Based on the summary scores table above from ${sc[0]}, Cohort A (${wA} trainees) averages ${mA} and Cohort B (${wB} trainees) averages ${mB}. ${leadEn} the exact combined mean across all 50 trainees.`;
      text_ar = `من بيانات الجدول أعلاه (${sc[1]})، متوسط الشعبة أ (${wA} متدرباً) هو ${mA} ومتوسط ب (${wB} متدرباً) هو ${mB}. ${leadAr} المتوسط الكلي لجميع الـ ٥٠ متدرباً.`;
      solEn = `Weights ratio 30:20 = 3:2 over difference ${gap}: combined mean = ${mA} + (2/5)(${gap}) = ${ansVal}.`;
      solAr = `تكتيك الحل السريع: نسبة العددين 3:2؛ نضيف خمسي الفرق إلى ${mA} ليصبح المتوسط ${ansVal}.`;
      cert = `EXPECTED = (${wA}*${mA} + ${wB}*${mB}) / (${wA} + ${wB})`;
      figure = {
        type: 'table', caption: `Cohort Combined Mean Data #${i + 1}`,
        headers: ['Cohort', 'Trainees', 'Mean Score'],
        rows: [['Cohort A', String(wA), String(mA)], ['Cohort B', String(wB), String(mB)]],
      };
    } else if (fam === 2) {
      subskill = 'median-table';
      const base = 10 + (i % 7) * 5;
      const vals = [base, base + 2, base + 5, base + 8, base + 20];
      ansVal = vals[2];
      text = `Inspect the recorded observations table above for 5 ${sc[0]} trials and ${leadEn.toLowerCase()} the median value.`;
      text_ar = `من جدول القيم المسجلة أعلاه لـ ٥ قياسات في ${sc[1]}، ${leadAr} قيمة الوسيط الحسابي.`;
      solEn = `Ordered values are [${vals.join(', ')}]; the middle 3rd entry is ${ansVal}.`;
      solAr = `القيم مرتبة من الأصغر للأكبر في الجدول، والوسيط (المركز الثالث) يساوي ${ansVal}.`;
      cert = `EXPECTED = ${ansVal}`;
      figure = {
        type: 'table', caption: `Five-Trial Observation Table #${i + 1}`,
        headers: ['Trial', 'Reading'],
        rows: vals.map((v, k) => [`#${k + 1}`, String(v)]),
      };
    } else if (fam === 3) {
      subskill = 'pie-sector-deg';
      const pct = 10 + (i % 8) * 5;
      ansVal = Math.round(pct * 3.6);
      text = `In the circular budget chart above representing a ${sc[0]} split, Operations takes ${pct}%. ${leadEn} the central angle (in degrees) of that sector.`;
      text_ar = `في القطاع الدائري المرفق أعلاه (${sc[1]})، تبلغ حصة التشغيل ${pct}٪. ${leadAr} قياس الزاوية المركزية المقابلة (بالدرجات).`;
      solEn = `Since 100% spans 360° (1% = 3.6°), multiply ${pct} × 3.6 = ${ansVal}°.`;
      solAr = `الطريقة السريعة: نضرب النسبة في ٣٫٦° لكل نقطة مئوية: ${pct} × 3.6 = ${ansVal}°.`;
      cert = `EXPECTED = sp.Rational(${pct}, 100) * 360`;
      figure = {
        type: 'pie', title: `Budget Breakdown (${pct}% Share) #${i + 1}`,
        slices: [{ label: `Ops ${pct}%`, value: pct }, { label: `Rest ${100 - pct}%`, value: 100 - pct }],
      };
    } else if (fam === 4) {
      subskill = 'counting-perm-comb';
      const n = 5 + (i % 4); // 5..8
      const usePerm = i % 2 === 0;
      ansVal = usePerm ? n * (n - 1) : (n * (n - 1)) / 2;
      text = usePerm
        ? `From the candidate roster table above listing ${n} faculty members (${sc[0]}), in how many ordered ways can a Chair and Vice-Chair be chosen?`
        : `Using the roster table above of ${n} faculty fellows (${sc[0]}), how many distinct unordered 2-person review pairs exist?`;
      text_ar = usePerm
        ? `من جدول المرشحين أعلاه الذي يضم ${n} أعضاء (${sc[1]})، بكم طريقة مرتبة يمكن اختيار رئيس ونائب؟`
        : `من قائمة الجدول أعلاه التي تضم ${n} باحثين (${sc[1]})، بكم طريقة غير مرتبة يمكن اختيار لجنة من شخصين؟`;
      solEn = usePerm
        ? `Ordered distinct titles use P(${n},2) = ${n} × ${n - 1} = ${ansVal}.`
        : `Unordered committees use C(${n},2) = ${n}(${n - 1})/2 = ${ansVal}.`;
      solAr = usePerm
        ? `لأن المنصبين متمايزان نستخدم التباديل ${n} × ${n - 1} = ${ansVal}.`
        : `الطريقة السريعة للتوافيق (لجنة متكافئة): (${n} × ${n - 1}) ÷ 2 = ${ansVal}.`;
      cert = usePerm ? `EXPECTED = ${n} * (${n} - 1)` : `EXPECTED = sp.binomial(${n}, 2)`;
      figure = {
        type: 'table', caption: `Committee Eligibility Roster (N=${n}) #${i + 1}`,
        headers: ['Pool Size', 'Selection Size', 'Order Rule'],
        rows: [[String(n), '2', usePerm ? 'Chair + Vice (Ordered)' : 'Equal Pair (Unordered)']],
      };
    } else {
      subskill = 'histogram-boxplot-chart';
      if (i % 12 === 5) {
        const b1 = 6 + (i % 5), b2 = 10 + (i % 6), b3 = 8 + (i % 4);
        ansVal = b1 + b2;
        text = `Using the histogram distribution shown above from ${sc[0]}, how many participants recorded scores strictly below 80?`;
        text_ar = `من المدرج التكراري المرفق أعلاه (${sc[1]})، كم مشاركاً سجّل درجة أقل من ٨٠؟`;
        solEn = `Sum the first two histogram bins below 80: ${b1} + ${b2} = ${ansVal}.`;
        solAr = `نجمع تكرار الفئتين الأقل من ٨٠: ${b1} + ${b2} = ${ansVal}.`;
        cert = `EXPECTED = ${b1} + ${b2}`;
        figure = {
          type: 'histogram', xLabel: 'Score Band', yLabel: 'Count',
          bins: [{ label: '40-60', count: b1 }, { label: '60-80', count: b2 }, { label: '80-100', count: b3 }],
        };
      } else {
        const q1 = 64 + (i % 4), q3 = 82 + (i % 6);
        ansVal = q3 - q1;
        text = `From the score summary boxplot shown above for the ${sc[0]}, ${leadEn.toLowerCase()} the interquartile range (IQR = Q₃ - Q₁).`;
        text_ar = `من مخطط الصندوق أعلاه لدرجات ${sc[1]}، ${leadAr} المدى الربيعي (الربيع الثالث − الأول).`;
        solEn = `Read Q₁ = ${q1} and Q₃ = ${q3} from the box boundaries: IQR = ${q3} - ${q1} = ${ansVal}.`;
        solAr = `الربيع الثالث ${q3} ناقص الربيع الأول ${q1} يساوي ${ansVal} (تكتيك الحل السريع: طول الصندوق الأوسط).`;
        cert = `EXPECTED = ${q3} - ${q1}`;
        figure = {
          type: 'boxplot', boxes: [{ label: 'Cohort', min: 52, q1, med: Math.round((q1 + q3) / 2), q3, max: 96 }],
          range: [45, 100], caption: `Box Spread Q1=${q1}, Q3=${q3}`,
        };
      }
    }

    let choicesOut;
    if (isFrac) {
      const f = H.makeFracDistractors(fracNum, fracDen, [[fracNum + 2, fracDen], [fracNum, fracDen + 3], [fracDen - fracNum, fracDen]]);
      choicesOut = H.rotateChoices(f.cor, f.cor, f.distractors, i % 4);
    } else {
      valStr = `\\(${ansVal}\\)`;
      const dist = H.makeNumericDistractors(ansVal, [2, -2, 4, -4, 5, 8, 10]);
      choicesOut = H.rotateChoices(valStr, valStr, dist, i % 4);
    }
    items.push(H.buildItem({
      id, topic_id, subskill_id: subskill, domain, difficulty: diff, idx: i,
      text, text_ar, choices: choicesOut.choices, choices_ar: choicesOut.choices_ar, answer: choicesOut.answer,
      sol: solEn, sol_ar: solAr,
      hints: [
        'Locate the exact conditioning row or data slice requested in the table or figure.',
        'Check weights or order rules (Permutation vs Combination) before multiplying.',
        'Simplify ratios and fractions to lowest terms before comparing options.',
      ],
      hints_ar: [
        'حدد الصف أو القطاع المطلوب بدقة من الجدول أو الرسم المرفق.',
        'تحقق من الأوزان أو اشتراط الترتيب قبل تطبيق القانون.',
        'اختصر الكسر لأبسط صورة أو تأكد من الوحدات المطلوبة.',
      ],
      figure, sympy_cert: cert,
    }));
  }
  return items;
}

module.exports = { genCh4, genCh5, genCh6, genCh7 };
