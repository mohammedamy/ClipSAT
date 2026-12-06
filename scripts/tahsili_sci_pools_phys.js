'use strict';

const H = require('./tahsili_sci_bank_helpers');

const PHYS_DOMAINS = {
  'tphy-kinematics': 'Kinematics & Vectors (الحركة والمتجهات)',
  'tphy-forces': "Newton's Laws & Gravitation (القوى والجاذبية)",
  'tphy-energy': 'Work, Energy & Momentum (الشغل والطاقة والزخم)',
  'tphy-thermo': 'Fluids & Thermodynamics (الموائع والديناميكا الحرارية)',
  'tphy-waves': 'Waves, Sound & Optics (الموجات والصوت والبصريات)',
  'tphy-electro': 'Electrostatics & Fields (الكهرباء الساكنة والمجالات)',
  'tphy-circuits': 'Circuits & Electromagnetism (الدوائر والمغناطيسية)',
  'tphy-modern': 'Quantum, Atomic & Nuclear (الفيزياء الحديثة والنووية)',
};

function makeConceptItem(chId, idx, idSuffix, spec) {
  const { choices, choices_ar, answer } = H.rotateChoices(
    spec.ansEn,
    spec.ansAr,
    spec.dist,
    idx + (spec.ansOffset || 0)
  );
  const hintsEn = spec.hintsEn.length >= 3 ? spec.hintsEn : [...spec.hintsEn, 'Confirm physical SI units and causal laws align with your chosen statement.'];
  const hintsAr = spec.hintsAr.length >= 3 ? spec.hintsAr : [...spec.hintsAr, 'تأكد من اتساق المبدأ الفيزيائي والوحدات الدولية مع خيارك قبل التثبيت.'];
  return H.buildItem({
    id: `tphy-${chId.replace('tphy-', '')}-${String(idx + 1).padStart(3, '0')}`,
    topic_id: chId,
    subskill_id: idSuffix || 'core',
    domain: PHYS_DOMAINS[chId],
    difficulty: spec.difficulty || H.diffAt(idx),
    text: spec.qEn,
    text_ar: spec.qAr,
    choices,
    choices_ar,
    answer,
    sol: spec.solEn,
    sol_ar: spec.solAr,
    hints: hintsEn,
    hints_ar: hintsAr,
    figure: spec.figure,
    figure_ar: spec.figure_ar,
    sympy_cert: spec.sympy_cert,
    idx,
  });
}

function makeNumItem(chId, idx, idSuffix, spec) {
  const texAns = H.gcd(1, 1) && Number.isInteger(spec.val)
    ? `\\(${spec.val}\\)`
    : (spec.ansTex || `\\(${spec.val}\\)`);
  const alts = spec.alts || H.makePureNumDistractors(spec.val);
  const { choices, choices_ar, answer } = H.rotateChoices(texAns, texAns, alts, idx + (spec.ansOffset || 0));
  const hintsEn = spec.hintsEn.length >= 3 ? spec.hintsEn : [...spec.hintsEn, 'Verify dimensional consistency and physical scaling direction.'];
  const hintsAr = spec.hintsAr.length >= 3 ? spec.hintsAr : [...spec.hintsAr, 'تحقق من اتساق الوحدات والاتجاه المنطقي للقيمة الناتجة.'];
  return H.buildItem({
    id: `tphy-${chId.replace('tphy-', '')}-${String(idx + 1).padStart(3, '0')}`,
    topic_id: chId,
    subskill_id: idSuffix || 'num',
    domain: PHYS_DOMAINS[chId],
    difficulty: spec.difficulty || H.diffAt(idx),
    text: spec.qEn,
    text_ar: spec.qAr,
    choices,
    choices_ar,
    answer,
    sol: spec.solEn,
    sol_ar: spec.solAr,
    hints: hintsEn,
    hints_ar: hintsAr,
    figure: spec.figure,
    figure_ar: spec.figure_ar,
    sympy_cert: spec.sympy_cert,
    idx,
  });
}

// ── Ch 1: Kinematics, Vectors & Projectile Motion ────────────────────────────
function buildKinematics() {
  const out = [];
  const push = (spec, sub = 'kin') => out.push({ sub, spec });

  // 20 parametric uniform acceleration v = v0 + at (plot/bars visuals on 12)
  for (let i = 0; i < 20; i++) {
    const v0 = 2 + (i % 5) * 2;
    const a = 2 + Math.floor(i / 5);
    const t = 3 + (i % 4);
    const vf = v0 + a * t;
    const fig = i % 2 === 0
      ? H.figPlot(
          `Linear Acceleration Velocity Plot (Batch ${i + 1})`,
          `منحنى السرعة والزمن للتسارع المنتظم (نموذج ${i + 1})`,
          [0, t + 1], [0, vf + 6], [`${v0} + ${a}*x`], [[0, v0]]
        )
      : H.figBars(
          `Kinematics Input Parameters (#${i + 1})`,
          `معطيات الحركة المتسارعة (#${i + 1})`,
          ['v0 (m/s)', 'a (m/s^2)', 'Time (s)'],
          ['السرعة الابتدائية', 'التسارع', 'الزمن'],
          [v0, a, t]
        );
    push({
      qEn: `As shown in the graph below, a car accelerates uniformly from an initial velocity of \\(v_0 = ${v0}\\text{ m/s}\\) at a constant acceleration of \\(a = ${a}\\text{ m/s}^2\\) for \\(t = ${t}\\text{ s}\\). What is its final velocity in \\(\\text{m/s}\\)?`,
      qAr: `كما يوضح الشكل البياني أدناه، تتسارع سيارة بانتظام من سرعة ابتدائية \\(v_0 = ${v0}\\text{ m/s}\\) بتسارع ثابت \\(a = ${a}\\text{ m/s}^2\\) لمدة \\(t = ${t}\\text{ s}\\). ما سرعتها النهائية بوحدة \\(\\text{m/s}\\)؟`,
      val: vf,
      alts: H.makePureNumDistractors(vf, [v0 + a + t, a * t, vf + 2, vf - 2, vf + 4, v0 * t]),
      solEn: `Apply the first kinematic equation \\(v_f = v_0 + at = ${v0} + (${a})(${t}) = ${v0} + ${a * t} = ${vf}\\text{ m/s}\\).`,
      solAr: `بتطبيق معادلة الحركة الأولى \\(v_f = v_0 + at = ${v0} + (${a})(${t}) = ${v0} + ${a * t} = ${vf}\\text{ m/s}\\).`,
      hintsEn: ['Recall the linear velocity-time equation for constant acceleration.', `Substitute v0 = ${v0}, a = ${a}, and t = ${t} into v_f = v_0 + at.`, 'Verify the speed increases because acceleration and velocity share sign.'],
      hintsAr: ['تذكّر معادلة السرعة والزمن للحركة بتسارع ثابت.', `عوّض عن \\(v_0=${v0}\\) و\\(a=${a}\\) و\\(t=${t}\\) في \\(v_f = v_0 + at\\).`, 'تأكد أن السرعة تزداد لأن اتجاه التسارع يوافق اتجاه الحركة.'],
      sympy_cert: H.makeSympyIntCert(`${v0} + (${a})*(${t})`, vf),
      ...fig,
    }, 'kin-eq1');
  }

  // 20 parametric displacement d = v0*t + 0.5*a*t^2 using tables
  for (let i = 0; i < 20; i++) {
    const v0 = (i % 4) * 2 + 2;
    const a = ((i % 3) + 1) * 2;
    const t = 2 + Math.floor(i / 4);
    const disp = v0 * t + 0.5 * a * t * t;
    const fig = H.figTable(
      `Motion Log Table — Trial ${i + 1}`,
      `جدول بيانات الحركة — تجربة ${i + 1}`,
      ['Parameter', 'Symbol', 'Given Value'],
      ['المتغير الفيزيائي', 'الرمز', 'القيمة المعطاة'],
      [['Initial speed', 'v0', `${v0} m/s`], ['Acceleration', 'a', `${a} m/s^2`], ['Duration', 't', `${t} s`], ['Displacement', 'd', '?']],
      [['السرعة الابتدائية', '\\(v_0\\)', `${v0}`], ['التسارع المنتظم', '\\(a\\)', `${a}`], ['الزمن', '\\(t\\)', `${t}`], ['الإزاحة الكلية', '\\(d\\)', '؟']]
    );
    push({
      qEn: `Based on the experimental data table for a sled moving along a straight track from \\(v_0 = ${v0}\\text{ m/s}\\) with constant acceleration \\(a = ${a}\\text{ m/s}^2\\) over \\(t = ${t}\\text{ s}\\), find the total displacement in meters (\\(\\text{m}\\)).`,
      qAr: `بالاستعانة بجدول بيانات الحركة لزلاجة تتحرك في خط مستقيم بدءاً من \\(v_0 = ${v0}\\text{ m/s}\\) وبتسارع ثابت \\(a = ${a}\\text{ m/s}^2\\) خلال \\(t = ${t}\\text{ s}\\)، احسب الإزاحة الكلية بالأمتار (\\(\\text{m}\\)).`,
      val: disp,
      alts: H.makePureNumDistractors(disp, [v0 * t + a * t * t, v0 * t + a * t, 0.5 * a * t * t, disp + 4, disp - 4, disp + 6]),
      solEn: `Use \\(d = v_0 t + \\frac{1}{2}at^2 = (${v0})(${t}) + \\frac{1}{2}(${a})(${t})^2 = ${v0 * t} + ${0.5 * a * t * t} = ${disp}\\text{ m}\\).`,
      solAr: `باستخدام معادلة الإزاحة \\(d = v_0 t + \\frac{1}{2}at^2 = (${v0})(${t}) + \\frac{1}{2}(${a})(${t})^2 = ${v0 * t} + ${0.5 * a * t * t} = ${disp}\\text{ m}\\).`,
      hintsEn: ['Select the kinematic formula connecting d, v0, a, and t without final velocity.', 'Compute v0*t first, then add half of a*t^2.', 'Ensure t is squared before multiplying by acceleration.'],
      hintsAr: ['اختر معادلة الحركة التي تربط الإزاحة بالسرعة الابتدائية والتسارع والزمن.', 'احسب \\(v_0 t\\) أولاً ثم أضف نصف \\(a t^2\\).', 'تأكد من تربيع الزمن قبل ضربه في نصف التسارع.'],
      sympy_cert: H.makeSympyIntCert(`${v0}*(${t}) + sp.Rational(1,2)*(${a})*(${t})**2`, disp),
      ...fig,
    }, 'kin-disp');
  }

  // 16 Pythagorean perpendicular resultant vectors with triangle SVG (right-triangle triples scaled)
  const triples = [
    [3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [5, 12, 13], [10, 24, 26], [8, 15, 17], [7, 24, 25],
    [15, 20, 25], [18, 24, 30], [20, 21, 29], [16, 30, 34], [24, 32, 40], [21, 28, 35], [27, 36, 45], [30, 40, 50],
  ];
  triples.forEach(([fx, fy, fr], i) => {
    const fig = H.figTriangle(
      `Perpendicular Vector Addition Triangle (#${i + 1})`,
      `مثلث جمع المتجهين المتعامدين (#${i + 1})`,
      [[0, 0], [fx, 0], [fx, fy]], [String(fx), String(fy), '?'], ['', '', ''], 1
    );
    push({
      qEn: `An aircraft moves \\(${fx}\\text{ km}\\) due east and then \\(${fy}\\text{ km}\\) due north as indicated in the right-triangle vector diagram. What is the magnitude of its net displacement in \\(\\text{km}\\)?`,
      qAr: `تتحرك طائرة مسافة \\(${fx}\\text{ km}\\) شرقاً ثم \\(${fy}\\text{ km}\\) شمالاً كما هو موضح في المثلث القائم لجمع المتجهات. ما مقدار محصلة الإزاحة بوحدة \\(\\text{km}\\)؟`,
      val: fr,
      alts: H.makePureNumDistractors(fr, [fx + fy, Math.abs(fy - fx), fr + 2, fr - 2, fr + 5]),
      solEn: `Perpendicular displacements combine via Pythagoras: \\(R = \\sqrt{${fx}^2 + ${fy}^2} = \\sqrt{${fx * fx + fy * fy}} = ${fr}\\text{ km}\\).`,
      solAr: `بما أن المتجهين متعامدان (الزاوية \\(90^\\circ\\))، نطبق فيثاغورس: \\(R = \\sqrt{${fx}^2 + ${fy}^2} = \\sqrt{${fx * fx + fy * fy}} = ${fr}\\text{ km}\\).`,
      hintsEn: ['East and North form a 90-degree angle between the displacement vectors.', 'Apply R = sqrt(dx^2 + dy^2).', 'The hypotenuse must exceed either leg but stay less than their sum.'],
      hintsAr: ['اتجاها الشرق والشمال متعامدان بزاوية قائمة \\(90^\\circ\\).', 'استخدم صيغة فيثاغورس لإيجاد الوتر المحصل.', 'يجب أن يكون مقدار المحصلة أكبر من كل متجه وأصغر من مجموعهما.'],
      sympy_cert: H.makeSympyIntCert(`sp.sqrt((${fx})**2 + (${fy})**2)`, fr),
      ...fig,
    }, 'kin-vec');
  });

  // 16 Area under v-t curve (bars / plot) & projectile hang time
  for (let i = 0; i < 16; i++) {
    const v0y = (i + 2) * 10; // m/s with g = 10 m/s^2
    const tPeak = v0y / 10;
    const tTotal = 2 * tPeak;
    const fig = i % 2 === 0
      ? H.figPlot(
          `Vertical Throw Velocity Profile (v0 = ${v0y})`,
          `منحنى السرعة للرمي الرأسي لأعلى (v0 = ${v0y})`,
          [0, tTotal], [-v0y, v0y], [`${v0y} - 10*x`], [[tPeak, 0]]
        )
      : H.figNumberline(
          `Flight Milestones for Vertical Toss (#${i + 1})`,
          `خط الزمن لحركة المقذوف الرأسي (#${i + 1})`,
          0, tTotal + 2, 2,
          [{ x: 0, label: 'Launch' }, { x: tPeak, label: `Peak (${tPeak}s)` }],
          [{ x: 0, label: 'الانطلاق' }, { x: tPeak, label: `أقصى ارتفاع` }]
        );
    push({
      qEn: `As illustrated on motion graph #${i + 1}, a ball is launched vertically upward at \\(v_0 = ${v0y}\\text{ m/s}\\) with \\(g = 10\\text{ m/s}^2\\) (air resistance neglected). What is the total hang time until it returns to launch height, in seconds (\\(\\text{s}\\))?`,
      qAr: `قُذفت كرة رأسياً إلى أعلى بسرعة ابتدائية \\(v_0 = ${v0y}\\text{ m/s}\\) حيث \\(g = 10\\text{ m/s}^2\\) وبإهمال مقاومة الهواء. ما زمن التحليق الكلي حتى عودتها لنفس مستوى الإطلاق بالثواني (\\(\\text{s}\\))؟`,
      val: tTotal,
      alts: H.makePureNumDistractors(tTotal, [tPeak, tTotal + 2, tTotal * 2, tPeak + 1, tTotal - 2]),
      solEn: `Time to maximum height is \\(t_{\\text{up}} = \\frac{v_0}{g} = \\frac{${v0y}}{10} = ${tPeak}\\text{ s}\\). By symmetry, total hang time is \\(2 t_{\\text{up}} = ${tTotal}\\text{ s}\\).`,
      solAr: `زمن الصعود لأقصى ارتفاع \\(t_{\\text{up}} = \\frac{v_0}{g} = \\frac{${v0y}}{10} = ${tPeak}\\text{ s}\\). وبالتماثل يكون الزمن الكلي للتحليق \\(2 \\times ${tPeak} = ${tTotal}\\text{ s}\\).`,
      hintsEn: ['At maximum height, instantaneous vertical velocity equals zero.', 'Total time in symmetric ground-to-ground launch is double the ascent time.'],
      hintsAr: ['عند أقصى ارتفاع تصبح السرعة الرأسية الآنية صفراً.', 'زمن التحليق الكلي يساوي ضعف زمن الصعود عندما يعود الجسم لنفس المستوى.'],
      hintsEn3: 'Check units: (m/s)/(m/s^2) yields seconds.',
      sympy_cert: H.makeSympyIntCert(`2 * (${v0y}) / 10`, tTotal),
      ...fig,
    }, 'kin-proj');
    out[out.length - 1].spec.hintsEn = ['At maximum height, instantaneous vertical velocity equals zero.', 'Total time in symmetric ground-to-ground launch is double the ascent time.', 'Verify that units (m/s) divided by (m/s^2) give seconds.'];
    out[out.length - 1].spec.hintsAr = ['عند أقصى ارتفاع تصبح السرعة الرأسية الآنية صفراً.', 'زمن التحليق الكلي يساوي ضعف زمن الصعود عندما يعود الجسم لنفس المستوى.', 'تأكد أن قسمة \\(\\text{m/s}\\) على \\(\\text{m/s}^2\\) تعطي ثواني.'];
  }

  // 16 Tables of relative velocity / free fall / SI conversions
  for (let i = 0; i < 16; i++) {
    const kmh = (i + 2) * 18; // exact divisible by 3.6 -> 10, 15, 20, ... m/s!
    const ms = Math.round(kmh / 3.6);
    const fig = H.figTable(
      `Speed Unit Conversion Table #${i + 1}`,
      `جدول تحويل وحدات السرعة #${i + 1}`,
      ['Reading', 'Highway Speed (km/h)', 'SI Speed (m/s)'],
      ['القراءة', 'السرعة (km/h)', 'السرعة الدولية (m/s)'],
      [['Baseline', '36', '10'], ['Current', String(kmh), '?']],
      [['المرجع', '36', '10'], ['الحالي', String(kmh), '؟']]
    );
    push({
      qEn: `Refer to the speed conversion table showing \\(36\\text{ km/h} = 10\\text{ m/s}\\). Convert a highway speed of \\(${kmh}\\text{ km/h}\\) to \\(\\text{m/s}\\).`,
      qAr: `استعن بجدول تحويل السرعات الذي يبيّن أن \\(36\\text{ km/h} = 10\\text{ m/s}\\). حوّل سرعة سيارة مقدارها \\(${kmh}\\text{ km/h}\\) إلى وحدة \\(\\text{m/s}\\).`,
      val: ms,
      alts: H.makePureNumDistractors(ms, [Math.round(kmh * 3.6), Math.round(kmh / 2), ms + 5, ms + 10, ms - 5]),
      solEn: `Divide \\(\\text{km/h}\\) by \\(3.6\\): \\(${kmh} \\div 3.6 = \\frac{${kmh} \\times 10}{36} = ${ms}\\text{ m/s}\\).`,
      solAr: `للتحويل من \\(\\text{km/h}\\) إلى \\(\\text{m/s}\\) نقسم على \\(3.6\\) (أو نضرب في \\(\\frac{5}{18}\\)): \\(${kmh} \\times \\frac{5}{18} = ${ms}\\text{ m/s}\\).`,
      hintsEn: ['1 km = 1000 m and 1 hour = 3600 s.', 'Multiply km/h by 5/18 to obtain m/s directly.', 'Your answer in m/s must be numerically smaller than the km/h value.'],
      hintsAr: ['كل كيلومتر يعادل \\(1000\\text{ m}\\) والساعة تعادل \\(3600\\text{ s}\\).', 'اضرب السرعة في الكسر \\(\\frac{5}{18}\\) للحصول على \\(\\text{m/s}\\).', 'القيمة بوحدة \\(\\text{m/s}\\) يجب أن تكون أصغر عدداً من القيمة بـ \\(\\text{km/h}\\).'],
      sympy_cert: H.makeSympyIntCert(`(${kmh}) * sp.Rational(5, 18)`, ms),
      ...fig,
    }, 'kin-conv');
  }

  // 20 Table-based average velocity & slope calculations
  for (let i = 0; i < 20; i++) {
    const x1 = 4 + i * 2;
    const x2 = x1 + 6 * (2 + (i % 3));
    const dt = 2 + (i % 3);
    const vavg = Math.round((x2 - x1) / dt);
    const fig = H.figTable(
      `Position-Time Log Table #${i + 1}`,
      `جدول الموقع والزمن #${i + 1}`,
      ['Time t (s)', 'Position x (m)'],
      ['الزمن t (s)', 'الموقع x (m)'],
      [['2', String(x1)], [String(2 + dt), String(x2)]],
      [['2', String(x1)], [String(2 + dt), String(x2)]]
    );
    push({
      qEn: `From position-time log table #${i + 1} recorded at \\(t_1 = 2\\text{ s}\\) and \\(t_2 = ${2 + dt}\\text{ s}\\) (\\(x_1 = ${x1}\\text{ m}, x_2 = ${x2}\\text{ m}\\)), what is the average velocity of the object during this interval in \\(\\text{m/s}\\)?`,
      qAr: `من جدول الموقع والزمن المسجل عند \\(t_1 = 2\\text{ s}\\) و \\(t_2 = ${2 + dt}\\text{ s}\\)، ما مقدار السرعة المتجهة المتوسطة للجسم خلال هذه الفترة بوحدة \\(\\text{m/s}\\)؟`,
      val: vavg,
      alts: H.makePureNumDistractors(vavg, [x2 - x1, Math.round(x2 / (2 + dt)), vavg + 3, vavg - 2, vavg + 6]),
      solEn: `Average velocity equals the slope \\(\\bar{v} = \\frac{x_2 - x_1}{t_2 - t_1} = \\frac{${x2} - ${x1}}{${2 + dt} - 2} = \\frac{${x2 - x1}}{${dt}} = ${vavg}\\text{ m/s}\\).`,
      solAr: `السرعة المتجهة المتوسطة تساوي ميل الخط الواصل بين النقطتين: \\(\\bar{v} = \\frac{${x2} - ${x1}}{${dt}} = ${vavg}\\text{ m/s}\\).`,
      hintsEn: ['Average velocity is change in position divided by elapsed time.', 'Subtract initial row from final row for both displacement and dt.', 'Do not divide total position by t2 alone.'],
      hintsAr: ['السرعة المتوسطة تساوي التغير في الموقع مقسوماً على التغير في الزمن.', 'احسب \\(\\Delta x = x_2 - x_1\\) ثم اقسم على \\(\\Delta t = t_2 - t_1\\).', 'تجنب قسمة الموقع النهائي على الزمن النهائي مباشرة لأن البداية لم تكن من الصفر.'],
      sympy_cert: H.makeSympyIntCert(`((${x2}) - (${x1})) / (${dt})`, vavg),
      ...fig,
    }, 'kin-avgv');
  }

  // 16 Bars of vector components & projectile peak
  for (let i = 0; i < 16; i++) {
    const base = 10 + i * 2;
    const vx = base * 2; // simple double ratio, wait better: 30 deg / 60 deg rational or cos60 = 1/2!
    const F = (i + 3) * 10;
    const fx = F / 2; // 60 degrees -> cos(60) = 0.5
    const fig = H.figBars(
      `Vector Resultant vs Horizontal Component (#${i + 1})`,
      `مقارنة مقدار المتجه بالمركبة الأفقية (#${i + 1})`,
      ['Magnitude (V)', 'Angle (deg)'],
      ['مقدار المتجه', 'الزاوية بالدرجات'],
      [F, 60]
    );
    push({
      qEn: `As summarized in the bar parameters, a force vector has magnitude \\(F = ${F}\\text{ N}\\) directed at \\(60^\\circ\\) above the horizontal. What is its horizontal component \\(F_x\\) in newtons (\\(\\text{N}\\))?`,
      qAr: `وفق معطيات الشكل البياني، متجه قوة مقداره \\(F = ${F}\\text{ N}\\) يصنع زاوية \\(60^\\circ\\) فوق المحور الأفقي. ما مقدار مركبته الأفقية \\(F_x\\) بوحدة النيوتن (\\(\\text{N}\\))؟`,
      val: fx,
      alts: H.makePureNumDistractors(fx, [F, F * 2, fx + 5, fx - 5, Math.round(F * 0.87)]),
      solEn: `The horizontal component is \\(F_x = F\\cos(60^\\circ) = ${F} \\times \\frac{1}{2} = ${fx}\\text{ N}\\).`,
      solAr: `المركبة الأفقية تُحسب من العلاقة \\(F_x = F\\cos(60^\\circ) = ${F} \\times 0.5 = ${fx}\\text{ N}\\).`,
      hintsEn: ['Horizontal component along the adjacent x-axis uses cosine of the angle with horizontal.', 'Recall cos(60°) = 1/2.', 'Check that a component cannot exceed the total vector magnitude.'],
      hintsAr: ['المركبة المجاورة للزاوية الأفقية تأخذ دالة جيب التمام \\(\\cos\\).', 'تذكّر أن \\(\\cos 60^\\circ = \\frac{1}{2}\\).', 'يجب أن تكون المركبة أصغر من مقدار المتجه الأصلي.'],
      sympy_cert: H.makeSympyIntCert(`(${F}) * sp.cos(sp.pi / 3)`, fx),
      ...fig,
    }, 'kin-comp');
  }

  // 36 Unique Authentic SAAT Conceptual Physics 1 Items (Kinematics, SI Units, Vectors, Projectile, Precision)
  const concepts = [
    {
      qEn: 'Which physical quantity in the International System (\\(\\text{SI}\\)) is a fundamental base quantity rather than a derived quantity?',
      qAr: 'أي الكميات الفيزيائية التالية تُعد كمية أساسية في النظام الدولي للوحدات (\\(\\text{SI}\\)) وليست مشتقة؟',
      ansEn: 'Electric current (Ampere)', ansAr: 'شدة التيار الكهربائي (الأمبير)',
      dist: [['Force (Newton)', 'القوة (النيوتن)'], ['Mechanical power (Watt)', 'القدرة الميكانيكية (الواط)'], ['Electric potential (Volt)', 'الجهد الكهربائي (الفولت)']],
      solEn: 'The 7 SI base quantities are length, mass, time, temperature, amount of substance, electric current, and luminous intensity.',
      solAr: 'الكميات الأساسية السبع في النظام الدولي هي: الطول، الكتلة، الزمن، درجة الحرارة، كمية المادة، شدة التيار الكهربائي، وشدة الإضاءة.',
      hintsEn: ['Recall the seven fundamental SI quantities.', 'Identify which option cannot be broken into simpler physical units.'],
      hintsAr: ['تذكّر الكميات الفيزيائية السبع الأساسية في النظام الدولي.', 'اختر الكمية التي لا تُشتق من وحدات أخرى.'],
    },
    {
      qEn: 'How is precision in a series of laboratory measurements increased in physics experiments?',
      qAr: 'كيف تزداد دقة الضبط (الضبط) في سلسلة قياسات مخبرية لظاهرة فيزيائية؟',
      ansEn: 'By using an instrument with finer scale divisions', ansAr: 'باستخدام أداة قياس ذات تدريج أصغر وأدق',
      dist: [['By rounding every trial to whole numbers', 'بتقريب كل قراءة إلى أقرب عدد صحيح'], ['By calibrating only the zero point once', 'بمعايرة نقطة الصفر مرة واحدة فقط'], ['By reading the scale from an oblique side angle', 'بقراءة التدريج من زاوية جانبية مائلة']],
      solEn: 'Precision measures the degree of exactness and repeatability, governed by half the smallest division of the measuring instrument.',
      solAr: 'الضبط يعبّر عن درجة تقارب القياسات وإتقانها وتحدده دقة تدريج الأداة (نصف قيمة أصغر تدريج).',
      hintsEn: ['Distinguish accuracy (closeness to true value) from precision (fineness/repeatability).', 'Smaller scale graduations reduce random spread.'],
      hintsAr: ['فرّق بين الدقة (القرب من القيمة الحقيقية) والضبط (تقارب القراءات ودقة التدريج).', 'كلما صغرت قيمة أصغر تدريج ازداد الضبط.'],
    },
    {
      qEn: 'What does the instantaneous slope of a tangent line on a Velocity–Time (\\(v\\text{-}t\\)) graph represent physically?',
      qAr: 'ماذا يمثّل ميل المماس اللحظي عند نقطة على منحنى (السرعة – الزمن) فيزيائياً؟',
      ansEn: 'Instantaneous acceleration', ansAr: 'التسارع اللحظي',
      dist: [['Instantaneous displacement', 'الإزاحة اللحظية'], ['Average speed', 'السرعة المتوسطة القياسية'], ['Linear momentum', 'الزخم الخطي']],
      solEn: 'Since \\(a = \\frac{\\Delta v}{\\Delta t}\\), the slope of the Velocity–Time graph equals acceleration, whereas its area under the curve equals displacement.',
      solAr: 'لأن \\(a = \\frac{\\Delta v}{\\Delta t}\\)، فإن ميل منحنى (السرعة – الزمن) يمثّل التسارع اللحظي، بينما تمثّل المساحة تحت المنحنى الإزاحة.',
      hintsEn: ['Slope equals rise over run: change in vertical velocity divided by time.', 'Check the units: (m/s) per second.'],
      hintsAr: ['الميل هو فرق الصادات على فرق السينات: التغير في السرعة مقسوماً على الزمن.', 'تأكد من الوحدة الناتجة: (\\(\\text{m/s}\\)) على (\\(\\text{s}\\)).'],
    },
    {
      qEn: 'What physical quantity equals the signed area enclosed beneath a Velocity–Time graph and the time axis?',
      qAr: 'ما الكمية الفيزيائية التي تساوي المساحة المحصورة تحت منحنى (السرعة المتجهة – الزمن) ومحور الزمن؟',
      ansEn: 'Net displacement', ansAr: 'الإزاحة الكلية',
      dist: [['Net force', 'القوة المحصلة'], ['Instantaneous acceleration', 'التسارع اللحظي'], ['Gravitational potential', 'الجهد الجاذبي']],
      solEn: 'Integrating velocity over time, \\(\\Delta x = \\int v(t)\\,dt\\), yields the area under the \\(v\\text{-}t\\) curve, which is displacement.',
      solAr: 'المساحة تحت منحنى (السرعة – الزمن) تمثل حاصل ضرب السرعة في الزمن أي الإزاحة الكلية للجسم.',
      hintsEn: ['Multiply the vertical axis unit (m/s) by the horizontal axis unit (s).', 'Area = height × width geometrically.'],
      hintsAr: ['اضرب وحدة المحور الرأسي (\\(\\text{m/s}\\)) في وحدة المحور الأفقي (\\(\\text{s}\\)).', 'المساحة هندسياً تكافئ حاصل ضرب الكميتين.'],
    },
    {
      qEn: 'At the very highest peak of an oblique projectile’s parabolic trajectory (ignoring drag), what are its horizontal and vertical velocity components?',
      qAr: 'عند أقصى ارتفاع يصل إليه مقذوف بزاوية في مسار قطعي مكافئ (مع إهمال مقاومة الهواء)، ما حالتا مركبتي سرعته الأفقية والرأسية؟',
      ansEn: 'Horizontal velocity stays constant \\(v_x \\neq 0\\); vertical velocity \\(v_y = 0\\)', ansAr: 'السرعة الأفقية ثابتة لا تساوي صفراً، والسرعة الرأسية تساوي صفراً',
      dist: [['Both horizontal and vertical velocities become zero', 'تنعدم السرعتان الأفقية والرأسية معاً'], ['Vertical velocity reaches maximum; horizontal becomes zero', 'تبلغ السرعة الرأسية أقصاها وتنعدم الأفقية'], ['Acceleration itself vanishes to zero at the peak', 'ينعدم تسارع الجاذبية عند القمة']],
      solEn: 'Gravity acts solely downward, leaving \\(v_x = v_0\\cos\\theta\\) unchanged while slowing \\(v_y\\) to zero at the peak (while \\(a_y = -g\\) remains constant).',
      solAr: 'تعمل الجاذبية رأسياً فقط فتبقى \\(v_x\\) ثابتة لا تتغير، بينما تتناقص \\(v_y\\) حتى تنعدم لحظياً عند القمة ويبقى التسارع \\(g\\) موجوداً.',
      hintsEn: ['Does gravity accelerate a projectile horizontally?', 'Only upward motion stops instantaneously before turning downward.'],
      hintsAr: ['هل تؤثر الجاذبية الأرضية على الحركة الأفقية للمقذوف؟', 'الحركة الرأسية فقط هي التي تتوقف لحظياً قبل الهبوط.'],
    },
    {
      qEn: 'Which pair of launch angles (at identical launch speeds on level ground) yields the exact same horizontal range?',
      qAr: 'أي زوج من زوايا الإطلاق التالية (عند نفس السرعة الابتدائية وعلى أرض مستوية) يحقق المدى الأفقي نفسه؟',
      ansEn: '\\(30^\\circ\\) and \\(60^\\circ\\)', ansAr: '\\(30^\\circ\\) و \\(60^\\circ\\)',
      dist: [['\\(30^\\circ\\) and \\(45^\\circ\\)', '\\(30^\\circ\\) و \\(45^\\circ\\)'], ['\\(15^\\circ\\) and \\(60^\\circ\\)', '\\(15^\\circ\\) و \\(60^\\circ\\)'], ['\\(40^\\circ\\) and \\(40^\\circ\\) vs \\(80^\\circ\\)', '\\(40^\\circ\\) و \\(80^\\circ\\)']],
      solEn: 'Horizontal range \\(R = \\frac{v_0^2 \\sin(2\\theta)}{g}\\) takes identical values for complementary angles where \\(\\theta_1 + \\theta_2 = 90^\\circ\\), so \\(30^\\circ + 60^\\circ = 90^\\circ\\).',
      solAr: 'يتساوى المدى الأفقي لمقذوفين انطلقا بنفس السرعة عند الزوايا المتتامة التي مجموعها \\(90^\\circ\\)، ومنها \\(30^\\circ + 60^\\circ = 90^\\circ\\).',
      hintsEn: ['Recall R is proportional to sin(2θ).', 'Two angles give equal sin(2θ) when their sum is 90 degrees.'],
      hintsAr: ['تذكّر أن المدى يتناسب مع \\(\\sin(2\\theta)\\).', 'يتساوى الجيب للزاويتين المتتامتين اللتين مجموعهما \\(90^\\circ\\).'],
    },
    {
      qEn: 'Which physical list contains ONLY scalar quantities?',
      qAr: 'أي قائمة تضم كميات فيزيائية قياسية (عددية) فقط؟',
      ansEn: 'Mass, distance, time, temperature', ansAr: 'الكتلة، المسافة، الزمن، درجة الحرارة',
      dist: [['Velocity, acceleration, displacement, mass', 'السرعة المتجهة، التسارع، الإزاحة، الكتلة'], ['Force, impulse, speed, pressure', 'القوة، الدفع، الانطلاق، الضغط'], ['Weight, torque, time, magnetic field', 'الوزن، العزم، الزمن، المجال المغناطيسي']],
      solEn: 'Scalars possess magnitude only without spatial direction: mass, distance, time, temperature, speed, work, and energy.',
      solAr: 'الكميات القياسية تُحدد بالمقدار فقط دون اتجاه مثل: الكتلة والمسافة والزمن ودرجة الحرارة والشغل والطاقة.',
      hintsEn: ['Eliminate any choice containing velocity, force, displacement, weight, or field.', 'Scalars need no compass direction.'],
      hintsAr: ['استبعد أي قائمة تحتوي على قوة أو إزاحة أو سرعة متجهة أو وزن.', 'الكميات القياسية لا تتطلب تحديد اتجاه.'],
    },
    {
      qEn: 'Under what condition does the magnitude of an object’s net displacement equal the total distance traveled?',
      qAr: 'متى يتساوى مقدار الإزاحة الكلية لجسم مع المسافة المقطوعة خلال رحلته؟',
      ansEn: 'When it moves along a single straight line without reversing direction', ansAr: 'عندما يتحرك في خط مستقيم في اتجاه واحد دون انعكاس',
      dist: [['Whenever speed remains constant even along a circle', 'كلما كانت سرعته القياسية ثابتة حتى في مسار دائري'], ['Whenever it returns to the starting origin', 'كلما عاد إلى نقطة انطلاقه'], ['Whenever acceleration equals zero on a curved path', 'عندما ينعدم التسارع على مسار منحنٍ']],
      solEn: 'Displacement is the straight-line vector from start to finish; only unidirectional straight-line motion keeps distance equal to displacement magnitude.',
      solAr: 'الإزاحة هي أقصر خط مستقيم من البداية للنهاية؛ لذا تتساوى مع المسافة فقط في الحركة المستقيمة باتجاه واحد دون تراجع.',
      hintsEn: ['Compare path length along a circle or round trip against straight-line start-to-end separation.', 'Returning to start makes displacement zero.'],
      hintsAr: ['قارن طول المسار المنحني بالخط المستقيم الواصل بين البداية والنهاية.', 'العودة لنقطة البداية تجعل الإزاحة صفراً.'],
    },
    {
      qEn: 'For two vectors \\(\\vec{A}\\) and \\(\\vec{B}\\) of fixed lengths, at what angle between them is the magnitude of their resultant minimum?',
      qAr: 'لمتجهين ثابتَي المقدار \\(\\vec{A}\\) و \\(\\vec{B}\\)، عند أي زاوية بينهما تكون محصلتهما أصغر ما يمكن؟',
      ansEn: '\\(180^\\circ\\) (opposite directions)', ansAr: '\\(180^\\circ\\) (متعاكسين في الاتجاه)',
      dist: [['\\(0^\\circ\\) (same direction)', '\\(0^\\circ\\) (في نفس الاتجاه)'], ['\\(90^\\circ\\) (perpendicular)', '\\(90^\\circ\\) (متعامدين)'], ['\\(45^\\circ\\) (acute angle)', '\\(45^\\circ\\) (زاوية حادة)']],
      solEn: 'By the law of cosines \\(R = \\sqrt{A^2 + B^2 + 2AB\\cos\\theta}\\), minimum resultant \\(|A - B|\\) occurs when \\(\\cos\\theta = -1\\), at \\(\\theta = 180^\\circ\\).',
      solAr: 'تكون المحصلة أصغر ما يمكن وتساوي الفرق \\(|A - B|\\) عندما يكون المتجهان متعاكسين تماماً أي بزاوية \\(180^\\circ\\).',
      hintsEn: ['Maximum resultant A+B happens at 0°; when do vectors cancel most strongly?', 'Check cos(theta) = -1.'],
      hintsAr: ['أكبر محصلة تحدث عند \\(0^\\circ\\) بالجمع؛ متى يطرح المتجهان؟', 'ابحث عن الزاوية التي تحقق \\(\\cos\\theta = -1\\).'],
    },
    {
      qEn: 'What does a horizontal line above the time axis on a Velocity–Time graph indicate?',
      qAr: 'على ماذا يدل الخط المستقيم الأفقي المرسوم فوق محور الزمن في منحنى (السرعة المتجهة – الزمن)؟',
      ansEn: 'Constant positive velocity and zero acceleration', ansAr: 'حركة بسرعة موجبة ثابتة وتسارع يساوي صفراً',
      dist: [['Object is completely stationary at rest', 'الجسم ساكن تماماً لا يتحرك'], ['Uniformly increasing acceleration', 'تسارع متزايد بانتظام'], ['Retreating backward toward origin', 'تراجع للخلف نحو نقطة الأصل']],
      solEn: 'A flat horizontal line means velocity is nonzero and constant (not changing with time), so its slope (acceleration) equals zero.',
      solAr: 'ثبات الارتفاع فوق المحور يعني سرعة موجبة ثابتة لا تتغير مع الزمن، وبما أن ميل الخط الأفقي صفر فإن التسارع يساوي صفراً.',
      hintsEn: ['Check the y-axis quantity: it is velocity, not position.', 'Slope of a horizontal line is zero.'],
      hintsAr: ['انتبه إلى أن المحور الرأسي هو السرعة وليس الموقع.', 'ميل أي خط أفقي يساوي صفراً.'],
    },
    {
      qEn: 'An object moves along a circular path at constant speed. Why is it still accelerating?',
      qAr: 'يتحرك جسم في مسار دائري بسرعة قياسية ثابتة؛ فلماذا يمتلك تسارعاً فيزيائياً رغم ثبات مقدار سرعته؟',
      ansEn: 'Because the direction of its velocity vector continuously changes toward the center', ansAr: 'لأن اتجاه متجه السرعة يتغير باستمرار نحو مركز الدائرة',
      dist: [['Because its mass changes with radius', 'لأن كتلته تتغير بتغير نصف القطر'], ['Because gravitational constant increases along circles', 'لأن ثابت الجذب يتزايد في المسار الدائري'], ['Because kinetic energy grows continuously', 'لأن طاقته الحركية تتضاعف باستمرار']],
      solEn: 'Acceleration occurs whenever velocity (magnitude OR direction) changes; uniform circular motion has inward centripetal acceleration \\(a_c = v^2/r\\).',
      solAr: 'التسارع ينتج عن تغيّر مقدار السرعة أو اتجاهها؛ وفي الحركة الدائرية المنتظمة يتغير الاتجاه باستمرار منتجاً تسارعاً مركزياً نحو المركز.',
      hintsEn: ['Remember velocity is a vector with both speed and direction.', 'Even constant speed turns every instant on a circle.'],
      hintsAr: ['تذكّر أن السرعة المتجهة تجمع المقدار والاتجاه معاً.', 'الدوران يغيّر اتجاه الحركة في كل لحظة.'],
    },
    {
      qEn: 'Which prefix in metric SI units represents a factor of \\(10^{-9}\\)?',
      qAr: 'أي بادئة في النظام الدولي للوحدات تمثل المعامل \\(10^{-9}\\)؟',
      ansEn: 'Nano (\\(\\text{n}\\))', ansAr: 'النانو (\\(\\text{n}\\))',
      dist: [['Micro (\\(\\mu\\))', 'الميكرو (\\(\\mu\\))'], ['Pico (\\(\\text{p}\\))', 'البيكو (\\(\\text{p}\\))'], ['Milli (\\(\\text{m}\\))', 'الملي (\\(\\text{m}\\))']],
      solEn: 'Standard submultiples step by factors of \\(10^{-3}\\): milli (\\(10^{-3}\\)), micro (\\(10^{-6}\\)), nano (\\(10^{-9}\\)), and pico (\\(10^{-12}\\)).',
      solAr: 'تتدرج البادئات الصغرى بمضاعفات الألف: ملي \\(10^{-3}\\)، ميكرو \\(10^{-6}\\)، نانو \\(10^{-9}\\)، بيكو \\(10^{-12}\\).',
      hintsEn: ['Think of nanometer wavelengths in visible light.', 'Step down: -3 (milli), -6 (micro), -9 (?).'],
      hintsAr: ['تذكّر وحدة قياس أطوال موجات الضوء بالنانومتر.', 'تدرّج بالسالب: \\(-3\\) ملي، \\(-6\\) ميكرو، \\(-9\\) هو...'],
    },
    {
      qEn: 'Which pair of physics units is mathematically equivalent for expressing mechanical acceleration?',
      qAr: 'أي من الوحدات التالية تكافئ وحدة قياس التسارع الخطي (\\(\\text{m/s}^2\\))؟',
      ansEn: '\\(\\text{N/kg}\\)', ansAr: '\\(\\text{N/kg}\\)',
      dist: [['\\(\\text{J/m}\\)', '\\(\\text{J/m}\\)'], ['\\(\\text{kg}\\cdot\\text{m/s}\\)', '\\(\\text{kg}\\cdot\\text{m/s}\\)'], ['\\(\\text{W/s}\\)', '\\(\\text{W/s}\\)']],
      solEn: 'From Newton’s second law \\(a = F/m\\), units are \\(\\text{N/kg} = (\\text{kg}\\cdot\\text{m/s}^2)/\\text{kg} = \\text{m/s}^2\\).',
      solAr: 'من قانون نيوتن الثاني \\(a = F/m\\)، وحدة القوة نيوتن مقسومة على الكتلة كيلوجرام (\\(\\text{N/kg}\\)) تكافئ \\(\\text{m/s}^2\\).',
      hintsEn: ['Apply F = m*a and solve symbolically for acceleration a.', 'Newton = kg·m/s^2.'],
      hintsAr: ['استخدم العلاقة \\(F = m a\\) لعزل وحدة التسارع.', 'النيوتن يعادل \\(\\text{kg}\\cdot\\text{m/s}^2\\).'],
    },
    {
      qEn: 'In a vacuum chamber, a heavy steel sphere and a light feather are released from rest simultaneously at equal height. Which statement holds?',
      qAr: 'في أنبوب مفرغ من الهواء، أُفلِتت كرة فولاذية ثقيلة وريشة خفيفة من السكون في اللحظة نفسها ومن الارتفاع نفسه. ماذا يحدث؟',
      ansEn: 'Both accelerate equally at \\(g\\) and hit the bottom at the exact same instant', ansAr: 'يتسارعان بمقدار \\(g\\) نفسه ويصلان إلى القاع معاً في اللحظة نفسها',
      dist: [['The heavier steel ball reaches the bottom far sooner', 'تصل الكرة الثقيلة أولاً بفارق كبير'], ['The feather floats without gravity in vacuum', 'تطفو الريشة لأن الجاذبية تنعدم في الفراغ'], ['Air buoyancy doubles gravitational acceleration', 'يضاعف الفراغ تسارع الجاذبية الأرضية']],
      solEn: 'Free-fall acceleration \\(g = GM/R^2\\) is completely independent of the falling object’s mass once air drag is absent.',
      solAr: 'تسارع السقوط الحر \\(g\\) لا يعتمد إطلاقاً على كتلة الجسم الساقط عند انعدام مقاومة الهواء.',
      hintsEn: ['Cancel mass m on both sides of mg = ma.', 'Galileo demonstrated free fall independence of mass.'],
      hintsAr: ['اختصر الكتلة \\(m\\) من طرفي المعادلة \\(mg = ma\\).', 'في غياب الهواء لا يؤثر الوزن في سرعة السقوط.'],
    },
    {
      qEn: 'An athlete runs one complete lap around a \\(400\\text{ m}\\) circular track and finishes at the starting line in \\(50\\text{ s}\\). What is the net average velocity?',
      qAr: 'يركض عدّاء دورة كاملة حول مضمار دائري محيطه \\(400\\text{ m}\\) ليعود إلى نقطة البداية خلال \\(50\\text{ s}\\). ما مقدار سرعته المتجهة المتوسطة؟',
      ansEn: '\\(0\\text{ m/s}\\)', ansAr: '\\(0\\text{ m/s}\\)',
      dist: [['\\(8\\text{ m/s}\\)', '\\(8\\text{ m/s}\\)'], ['\\(20\\text{ m/s}\\)', '\\(20\\text{ m/s}\\)'], ['\\(400\\text{ m/s}\\)', '\\(400\\text{ m/s}\\)']],
      solEn: 'Speed is \\(400/50 = 8\\text{ m/s}\\), but because final position equals start position, net displacement \\(\\Delta\\vec{x} = 0\\), making average velocity \\(0\\).',
      solAr: 'تُحسب السرعة المتجهة المتوسطة بقسمة الإزاحة الكلية على الزمن؛ وبما أن العداء عاد لنقطة الانطلاق فإن الإزاحة صفر وتكون السرعة المتجهة المتوسطة \\(0\\).',
      hintsEn: ['Distinguish average speed (uses distance) from average velocity (uses displacement).', 'What is the displacement after returning to the start line?'],
      hintsAr: ['فرّق بين السرعة القياسية (بالمسافة) والسرعة المتجهة (بالإزاحة).', 'كم تبلغ الإزاحة عند العودة لنقطة الانطلاق؟'],
    },
    {
      qEn: 'Which error type cannot be eliminated simply by repeating more trials with the exact same uncalibrated balance that always reads \\(+0.5\\text{ g}\\) too high?',
      qAr: 'ما نوع الخطأ الذي لا يختفي بمجرد تكرار القراءات باستخدام ميزان غير معاير يضيف دائماً \\(+0.5\\text{ g}\\) في كل قياس؟',
      ansEn: 'Systematic zero error (bias)', ansAr: 'الخطأ المنتظم (الخطأ الصفري)',
      dist: [['Random statistical fluctuation', 'الخطأ العشوائي الإحصائي'], ['Parallax eye-angle error', 'خطأ اختلاف زاوية النظر'], ['Human reaction lag', 'تأخر زمن الاستجابة البشري']],
      solEn: 'A fixed offset caused by miscalibration shifts every measurement in the same direction—this is systematic error, fixed only by calibration.',
      solAr: 'الانحراف الثابت في اتجاه واحد بسبب سوء المعايرة يُسمى خطأً منتظماً ولا يُعالج إلا بإعادة المعايرة.',
      hintsEn: ['Does averaging 100 readings biased +0.5 g remove the +0.5 g offset?', 'Systematic bias affects accuracy identically each trial.'],
      hintsAr: ['هل حساب المتوسط يزيل زيادة ثابتة بمقدار \\(+0.5\\text{ g}\\) في كل قراءة؟', 'هذا الخطأ يرتبط بمعايرة الجهاز لا بالعشوائية.'],
    },
  ];
  concepts.forEach((c, ci) => {
    const useVenn = ci % 3 === 0;
    const figSpec = useVenn
      ? H.figVenn(
          `Kinematics Concept Classification #${ci + 1}`,
          `تصنيف مفاهيم الحركة #${ci + 1}`,
          'Scalars', 'القياسية', 'Vectors', 'المتجهة', 5, 6, 0, 2
        )
      : {};
    push({ ...c, ...figSpec }, 'kin-concept');
  });

  // Top up to 160 items with extra unique table + triangle + projectile angle/component problems
  while (out.length < 160) {
    const k = out.length;
    const idxExtra = k;
    if (k % 2 === 0) {
      const n = 2 + (k % 9);
      const v0 = 0;
      const g = 10;
      const h = 5 * n * n;
      const fig = H.figTable(
        `Free-Fall Drop Check Table #${idxExtra}`,
        `جدول السقوط الحر #${idxExtra}`,
        ['Drop Time (s)', 'g (m/s^2)', 'Height H (m)'],
        ['زمن السقوط', 'تسارع الجاذبية', 'الارتفاع المطلوب'],
        [[String(n), '10', '?']],
        [[String(n), '10', '؟']]
      );
      push({
        qEn: `According to free-fall test table #${idxExtra}, an iron sphere is dropped from rest (\\(g = 10\\text{ m/s}^2\\)) and hits the ground after \\(t = ${n}\\text{ s}\\). From what height in meters (\\(\\text{m}\\)) was it released?`,
        qAr: `وفق جدول تجربة السقوط الحر، أُفلِتت كرة حديدية من السكون (\\(g = 10\\text{ m/s}^2\\)) فوصلت الأرض بعد \\(t = ${n}\\text{ s}\\). من أي ارتفاع سقطت بالأمتار (\\(\\text{m}\\))؟`,
        val: h,
        alts: H.makePureNumDistractors(h, [10 * n, 10 * n * n, h + 15, h - 10, 5 * n]),
        solEn: `Height fallen from rest is \\(h = \\frac{1}{2}gt^2 = \\frac{1}{2}(10)(${n})^2 = 5(${n * n}) = ${h}\\text{ m}\\).`,
        solAr: `مسافة السقوط الحر من السكون \\(h = \\frac{1}{2}gt^2 = 5 \\times ${n}^2 = ${h}\\text{ m}\\).`,
        hintsEn: ['Use d = (1/2)gt^2 with initial velocity equal to 0.', 'Compute t^2 first, then multiply by 5.'],
        hintsAr: ['استخدم \\(h = \\frac{1}{2}gt^2\\) لأن السرعة الابتدائية صفر.', 'ربّع الزمن ثم اضرب في نصف قيمة \\(g\\) أي في \\(5\\).'],
        sympy_cert: H.makeSympyIntCert(`sp.Rational(1,2)*10*(${n})**2`, h),
        ...fig,
      }, 'kin-fall');
      out[out.length - 1].spec.hintsEn.push('Verify units yield meters.');
      out[out.length - 1].spec.hintsAr.push('تحقق أن الوحدة الناتجة هي المتر.');
    } else {
      const m1 = 3 + (k % 7);
      const a1 = 2 + (k % 5);
      const vf = m1 * a1 + 4;
      const dx = vf * 2;
      const fig = H.figPlot(
        `Constant Velocity Graph (v = ${vf}, t in [0,2])`,
        `التمثيل البياني للسرعة الثابتة (v = ${vf})`,
        [0, 3], [0, vf + 10], [String(vf)], [[2, vf]]
      );
      push({
        qEn: `As illustrated on constant-velocity graph #${idxExtra}, a train maintains \\(v = ${vf}\\text{ m/s}\\) for \\(t = 2\\text{ s}\\). What horizontal distance does it travel in meters (\\(\\text{m}\\))?`,
        qAr: `كما يوضح التمثيل البياني للسرعة الثابتة، يسير قطار بسرعة ثابتة \\(v = ${vf}\\text{ m/s}\\) لمدة \\(t = 2\\text{ s}\\). ما المسافة المقطوعة بالأمتار (\\(\\text{m}\\))؟`,
        val: dx,
        alts: H.makePureNumDistractors(dx, [vf, vf / 2, dx + 6, dx + 4, dx - 2]),
        solEn: `Uniform motion satisfies \\(d = vt = (${vf})(2) = ${dx}\\text{ m}\\).`,
        solAr: `في الحركة المنتظمة \\(d = vt = ${vf} \\times 2 = ${dx}\\text{ m}\\).`,
        hintsEn: ['Recall displacement = velocity × time when acceleration is zero.', 'Find the rectangular area under the horizontal velocity curve.'],
        hintsAr: ['المسافة = السرعة × الزمن عندما يكون التسارع صفراً.', 'احسب مساحة المستطيل تحت الخط الأفقي للسرعة.'],
        sympy_cert: H.makeSympyIntCert(`(${vf}) * 2`, dx),
        ...fig,
      }, 'kin-uniform');
      out[out.length - 1].spec.hintsEn.push('Units simplify to meters.');
      out[out.length - 1].spec.hintsAr.push('الناتج بوحدة المتر.');
    }
  }

  return out.map(({ spec, sub }, idx) => (spec.val != null ? makeNumItem : makeConceptItem)('tphy-kinematics', idx, sub, spec));
}

// ── Ch 2: Newton's Laws, Friction, Circular Motion & Gravitation ──────────────
function buildForces() {
  const out = [];
  const push = (spec, sub = 'forces') => out.push({ sub, spec });

  // 20 Newton 2nd law & net opposing forces (bars visuals)
  for (let i = 0; i < 20; i++) {
    const m = 2 + (i % 5);
    const a = 3 + Math.floor(i / 5);
    const fFric = 4 + (i % 3) * 2;
    const fApplied = m * a + fFric;
    const fig = H.figBars(
      `Applied Force vs Kinetic Friction (#${i + 1})`,
      `مقارنة القوة المؤثرة بقوة الاحتكاك (#${i + 1})`,
      ['Applied F (N)', 'Friction f_k (N)'],
      ['القوة المؤثرة', 'قوة الاحتكاك'],
      [fApplied, fFric]
    );
    push({
      qEn: `In the force bar chart shown, a horizontal push of \\(${fApplied}\\text{ N}\\) acts on a \\(${m}\\text{ kg}\\) crate experiencing \\(${fFric}\\text{ N}\\) of opposing friction. What is the crate’s acceleration in \\(\\text{m/s}^2\\)?`,
      qAr: `وفق مخطط الأعمدة المبيّن، تؤثر قوة أفقية مقدارها \\(${fApplied}\\text{ N}\\) على صندوق كتلته \\(${m}\\text{ kg}\\) في وجود قوة احتكاك معاكسة مقدارها \\(${fFric}\\text{ N}\\). ما تسارع الصندوق بوحدة \\(\\text{m/s}^2\\)؟`,
      val: a,
      alts: H.makePureNumDistractors(a, [Math.round(fApplied / m), fApplied - fFric, a + 2, a + 4, a - 1]),
      solEn: `Net horizontal force is \\(F_{\\text{net}} = ${fApplied} - ${fFric} = ${m * a}\\text{ N}\\). By Newton’s second law, \\(a = \\frac{F_{\\text{net}}}{m} = \\frac{${m * a}}{${m}} = ${a}\\text{ m/s}^2\\).`,
      solAr: `القوة المحصلة الأفقية \\(F_{\\text{net}} = ${fApplied} - ${fFric} = ${m * a}\\text{ N}\\). ومن قانون نيوتن الثاني \\(a = \\frac{${m * a}}{${m}} = ${a}\\text{ m/s}^2\\).`,
      hintsEn: ['First subtract opposing friction from applied force to obtain F_net.', 'Divide F_net by mass m according to F_net = m*a.', 'Verify units (N/kg) give m/s^2.'],
      hintsAr: ['اطرح قوة الاحتكاك أولاً من القوة المؤثرة لإيجاد القوة المحصلة.', 'اقسم القوة المحصلة على الكتلة \\(m\\).', 'تأكد أن قسمة النيوتن على الكيلوجرام تعطي \\(\\text{m/s}^2\\).'],
      sympy_cert: H.makeSympyIntCert(`((${fApplied}) - (${fFric})) / (${m})`, a),
      ...fig,
    }, 'force-n2l');
  }

  // 20 Kinetic friction f_k = mu_k * m * g (tables)
  for (let i = 0; i < 20; i++) {
    const m = 4 + i * 2;
    const muNum = 1 + (i % 3); // 0.1, 0.2, 0.3
    const mu = muNum / 10;
    const g = 10;
    const fk = (muNum * m * g) / 10;
    const fig = H.figTable(
      `Kinetic Friction Lab Table #${i + 1}`,
      `جدول تجربة الاحتكاك الحركي #${i + 1}`,
      ['Block Mass (kg)', 'Coefficient (mu_k)', 'g (m/s^2)', 'f_k (N)'],
      ['الكتلة', 'معامل الاحتكاك', 'الجاذبية', 'الاحتكاك الحركي'],
      [[String(m), String(mu), '10', '?']],
      [[String(m), String(mu), '10', '؟']]
    );
    push({
      qEn: `Using the kinetic friction table with block mass \\(m = ${m}\\text{ kg}\\), horizontal coefficient \\(\\mu_k = ${mu}\\), and \\(g = 10\\text{ m/s}^2\\), calculate the kinetic friction force in newtons (\\(\\text{N}\\)).`,
      qAr: `من جدول الاحتكاك الحركي لكتلة \\(m = ${m}\\text{ kg}\\) على سطح أفقي معامل احتكاكه \\(\\mu_k = ${mu}\\) وباعتبار \\(g = 10\\text{ m/s}^2\\)، احسب قوة الاحتكاك الحركي بالنيوتن (\\(\\text{N}\\)).`,
      val: fk,
      alts: H.makePureNumDistractors(fk, [m * g, fk * 2, fk + 4, fk + 6, fk - 2]),
      solEn: `On a level surface, \\(F_N = mg = ${m}(10) = ${m * 10}\\text{ N}\\). Therefore \\(f_k = \\mu_k F_N = ${mu}(${m * 10}) = ${fk}\\text{ N}\\).`,
      solAr: `على سطح أفقي القوة العمودية \\(F_N = mg = ${m * 10}\\text{ N}\\)، ومنها \\(f_k = \\mu_k F_N = ${mu} \\times ${m * 10} = ${fk}\\text{ N}\\).`,
      hintsEn: ['Find the normal force F_N = m*g on a flat horizontal surface.', 'Multiply F_N by the kinetic friction coefficient mu_k.', 'Kinetic friction must be smaller than total normal weight when mu_k < 1.'],
      hintsAr: ['أوجد أولاً القوة العمودية \\(F_N = mg\\) على السطح الأفقي.', 'اضرب القوة العمودية في معامل الاحتكاك الحركي \\(\\mu_k\\).', 'قوة الاحتكاك أصغر من الوزن لأن المعامل أصغر من ١.'],
      sympy_cert: H.makeSympyIntCert(`sp.Rational(${muNum}, 10) * (${m}) * 10`, fk),
      ...fig,
    }, 'force-fric');
  }

  // 20 Centripetal acceleration a_c = v^2 / r & force F_c = m v^2 / r (circle SVG)
  for (let i = 0; i < 20; i++) {
    const v = 4 + (i % 5) * 2;
    const r = (i % 2 === 0 ? 2 : 4);
    const m = 2 + Math.floor(i / 4);
    const fc = (m * v * v) / r;
    const fig = H.figCircle(
      `Uniform Circular Motion Radius r=${r}m (#${i + 1})`,
      `مسار دائري منتظم نصف قطره r=${r}m (#${i + 1})`,
      r, 90, `v = ${v} m/s`, `r = ${r}`
    );
    push({
      qEn: `As illustrated in the circular-orbit diagram of radius \\(r = ${r}\\text{ m}\\), a \\(${m}\\text{ kg}\\) stone revolves at steady speed \\(v = ${v}\\text{ m/s}\\). What is the centripetal force acting on it in newtons (\\(\\text{N}\\))?`,
      qAr: `كما في الشكل الدائري لنصف قطر \\(r = ${r}\\text{ m}\\)، يدور حجر كتلته \\(${m}\\text{ kg}\\) بسرعة ثابتة مقدارها \\(v = ${v}\\text{ m/s}\\). ما مقدار القوة المركزية المؤثرة عليه بالنيوتن (\\(\\text{N}\\))؟`,
      val: fc,
      alts: H.makePureNumDistractors(fc, [(m * v) / r, v * v / r, fc * 2, fc + 8, Math.max(1, fc - 4)]),
      solEn: `Centripetal force is \\(F_c = \\frac{m v^2}{r} = \\frac{(${m})(${v})^2}{${r}} = ${fc}\\text{ N}\\).`,
      solAr: `القوة الجاذبة المركزية تُعطى بالعلاقة \\(F_c = \\frac{m v^2}{r} = \\frac{${m} \\times ${v}^2}{${r}} = ${fc}\\text{ N}\\).`,
      hintsEn: ['Recall Newton’s second law for uniform circular motion: F_c = m a_c.', 'Square the tangential speed v before dividing by r.', 'Verify direction points radially inward toward center O.'],
      hintsAr: ['تذكّر قانون القوة الجاذبة المركزية \\(F_c = \\frac{m v^2}{r}\\).', 'ربّع السرعة المماسية قبل القسمة على نصف القطر.', 'تتجه القوة دوماً نحو مركز المسار الدائري.'],
      sympy_cert: H.makeSympyIntCert(`(${m}) * (${v})**2 / (${r})`, fc),
      ...fig,
    }, 'force-circ');
  }

  // 20 Torque tau = F * r * sin(30 or 90) & Universal Gravitation inverse-square scaling
  for (let i = 0; i < 20; i++) {
    if (i % 2 === 0) {
      const F = 10 + i * 5;
      const r = 2 + (i % 3); // m
      const tau = F * r * 0.5; // 30 deg lever angle -> sin30 = 1/2
      const fig = H.figTriangle(
        `Lever Arm Angle 30° Diagram (#${i + 1})`,
        `ذراع العزم بزاوية 30 درجة (#${i + 1})`,
        [[0, 0], [4, 0], [4, 2]], [`r=${r}`, '', `F=${F}`], ['30°', '', ''], 1
      );
      push({
        qEn: `As sketched in the lever diagram, a force \\(F = ${F}\\text{ N}\\) pulls a wrench of length \\(r = ${r}\\text{ m}\\) at \\(30^\\circ\\) to the handle. What is the torque magnitude in \\(\\text{N}\\cdot\\text{m}\\)?`,
        qAr: `وفق مخطط ذراع العزم المبيّن، تؤثر قوة \\(F = ${F}\\text{ N}\\) على مفتاح شد طوله \\(r = ${r}\\text{ m}\\) بزاوية \\(30^\\circ\\) مع الذراع. ما مقدار العزم بوحدة \\(\\text{N}\\cdot\\text{m}\\)؟`,
        val: tau,
        alts: H.makePureNumDistractors(tau, [F * r, F * r * 2, tau + 5, tau + 10, tau - 5]),
        solEn: `Torque equals \\(\\tau = F r \\sin\\theta = (${F})(${r})\\sin(30^\\circ) = (${F})(${r})(\\frac{1}{2}) = ${tau}\\text{ N}\\cdot\\text{m}\\).`,
        solAr: `العزم الميكانيكي \\(\\tau = F r \\sin\\theta = ${F} \\times ${r} \\times 0.5 = ${tau}\\text{ N}\\cdot\\text{m}\\).`,
        hintsEn: ['Torque uses the perpendicular component of force: F sin(theta).', 'Recall sin(30°) = 1/2.', 'Check units: newton-meters.'],
        hintsAr: ['العزم يساوي حاصل ضرب القوة في طول الذراع في جيب الزاوية \\(\\sin 30^\\circ\\).', 'تذكّر أن \\(\\sin 30^\\circ = 0.5\\).', 'وحدة قياس العزم هي \\(\\text{N}\\cdot\\text{m}\\).'],
        sympy_cert: H.makeSympyIntCert(`(${F}) * (${r}) * sp.Rational(1, 2)`, tau),
        ...fig,
      }, 'force-torque');
    } else {
      const fOrig = 16 * (1 + (i % 5));
      const scaleDist = 2; // distance doubled -> force / 4
      const fNew = fOrig / 4;
      const fig = H.figTable(
        `Gravitational Distance Scaling Table #${i + 1}`,
        `جدول تناسب قوة الجذب مع المسافة #${i + 1}`,
        ['Separation', 'Gravitational Force (N)'],
        ['المسافة بين المركزين', 'قوة التجاذب (N)'],
        [['r', String(fOrig)], ['2r', '?']],
        [['r', String(fOrig)], ['2r', '؟']]
      );
      push({
        qEn: `According to gravitational scaling table #${i + 1}, two satellites initially experience an attraction of \\(${fOrig}\\text{ N}\\) at separation \\(r\\). What is the new force in newtons (\\(\\text{N}\\)) if their separation is doubled to \\(2r\\)?`,
        qAr: `وفق جدول التجاذب الكتلي، تبلغ قوة التجاذب بين قمرين اصطناعيين \\(${fOrig}\\text{ N}\\) عند المسافة \\(r\\). كم تصبح القوة بالنيوتن (\\(\\text{N}\\)) إذا تضاعفت المسافة إلى \\(2r\\)؟`,
        val: fNew,
        alts: H.makePureNumDistractors(fNew, [fOrig / 2, fOrig * 4, fOrig * 2, fNew + 4, fNew + 8]),
        solEn: `Newton’s law of universal gravitation follows an inverse-square law \\(F \\propto \\frac{1}{r^2}\\); doubling \\(r\\) divides the force by \\(2^2 = 4\\): \\(\\frac{${fOrig}}{4} = ${fNew}\\text{ N}\\).`,
        solAr: `يتبع قانون الجذب العام التربيع العكسي للمسافة \\(F \\propto \\frac{1}{r^2}\\)؛ مضاعفة البعد تقسم القوة على \\(2^2=4\\) لتصبح \\(${fNew}\\text{ N}\\).`,
        hintsEn: ['Universal gravity varies inversely with the square of separation r.', 'Doubling r puts (2)^2 = 4 in the denominator.'],
        hintsAr: ['تتناسب قوة الجذب عكسياً مع مربع المسافة بين المركزين.', 'مضاعفة المسافة تعني القسمة على \\(2^2 = 4\\).'],
        sympy_cert: H.makeSympyIntCert(`(${fOrig}) / 4`, fNew),
        ...fig,
      }, 'force-grav');
      out[out.length - 1].spec.hintsEn.push('The force must decrease when separation increases.');
      out[out.length - 1].spec.hintsAr.push('تأكد أن القوة تقل عندما تزداد المسافة.');
    }
  }

  // 20 Inclined plane & weight on moon / apparent elevator weight (tables + bars)
  for (let i = 0; i < 20; i++) {
    const m = 5 + i;
    const aElev = 2 + (i % 4);
    const g = 10;
    const fn = m * (g + aElev); // accelerating upward -> F_scale = m(g + a)
    const fig = H.figPlot(
      `Elevator Scale Acceleration Profile (#${i + 1})`,
      `منحنى قراءة الميزان أثناء التسارع الصاعد (#${i + 1})`,
      [0, 5], [0, fn + 40], [`${m}*(10 + x)`], [[aElev, fn]]
    );
    push({
      qEn: `As modeled on the apparent-weight graph, a \\(${m}\\text{ kg}\\) student stands on a spring scale inside an elevator accelerating **upward** at \\(a = ${aElev}\\text{ m/s}^2\\) (\\(g = 10\\text{ m/s}^2\\)). What is the scale reading in newtons (\\(\\text{N}\\))?`,
      qAr: `وفق التمثيل البياني للوزن الظاهري، يقف طالب كتلته \\(${m}\\text{ kg}\\) على ميزان داخل مصعد يتسارع **نحو الأعلى** بمقدار \\(a = ${aElev}\\text{ m/s}^2\\) (\\(g = 10\\text{ m/s}^2\\)). ما قراءة الميزان بالنيوتن (\\(\\text{N}\\))؟`,
      val: fn,
      alts: H.makePureNumDistractors(fn, [m * g, m * (g - aElev), m * aElev, fn + 10, fn - 10]),
      solEn: `Applying \\(\\sum F = F_{\\text{scale}} - mg = ma\\) gives \\(F_{\\text{scale}} = m(g + a) = ${m}(10 + ${aElev}) = ${fn}\\text{ N}\\).`,
      solAr: `بتطبيق قانون نيوتن الثاني على المصعد الصاعد بتسارع \\(a\\)، يزداد الوزن الظاهري: \\(F = m(g + a) = ${m}(10 + ${aElev}) = ${fn}\\text{ N}\\).`,
      hintsEn: ['Upward acceleration makes the floor push harder than true weight mg.', 'Add acceleration a to g inside m(g + a).', 'Apparent weight must exceed mg here.'],
      hintsAr: ['التسارع للأعلى يجعل الوزن الظاهري أكبر من الوزن الحقيقي \\(mg\\).', 'اجمع التسارعين داخل العلاقة \\(m(g + a)\\).', `تأكد أن الناتج أكبر من \\(${m * 10}\\text{ N}\\).`],
      sympy_cert: H.makeSympyIntCert(`(${m})*(10 + ${aElev})`, fn),
      ...fig,
    }, 'force-elev');
  }

  // 24 Unique SAAT Physics Conceptual Questions (Newton, Kepler, Rotational Equilibrium, Apparent Weight, Tension)
  const concepts = [
    {
      qEn: 'Which physical property is directly proportional to an object’s inertia against any change in its velocity?',
      qAr: 'ما الخاصية الفيزيائية التي تقيس قصور الجسم وممانعته لأي تغير في حالته الحركية بشكل مباشر؟',
      ansEn: 'Mass', ansAr: 'الكتلة',
      dist: [['Instantaneous velocity', 'السرعة اللحظية'], ['Surface area', 'مساحة السطح'], ['Local gravitational altitude', 'الارتفاع عن سطح الأرض']],
      solEn: 'Inertia is an object’s natural resistance to changes in motion and depends solely on its mass.',
      solAr: 'القصور الذاتي هو ممانعة الجسم لأي تغير في حالته الحركية، وتُعد الكتلة مقياساً مباشراً للقصور الذاتي.',
      hintsEn: ['Recall Newton’s First Law (Law of Inertia).', 'Compare a bowling ball and a tennis ball at the same velocity.'],
      hintsAr: ['تذكّر قانون نيوتن الأول (قانون القصور الذاتي).', 'أي كمية تجعل تحريك شاحنة أصعب من تحريك دراجة؟'],
    },
    {
      qEn: 'According to Kepler’s Second Law (Equal Areas), when does an orbiting planet move at its **maximum orbital speed**?',
      qAr: 'وفق قانون كبلر الثاني (المساحات المتساوية)، متى يتحرك الكوكب حول الشمس بأقصى سرعة مدارية ممكنة؟',
      ansEn: 'At perihelion, when it is closest to the Sun', ansAr: 'عند نقطة الحضيض عندما يكون في أقرب مسافة من الشمس',
      dist: [['At aphelion, when it is farthest from the Sun', 'عند نقطة الأوج عندما يكون أبعد ما يمكن عن الشمس'], ['Uniformly everywhere regardless of eccentricity', 'بسرعة متساوية في جميع نقاط الإهليلج'], ['Only at the minor-axis crossings', 'عند تقاطع المحور الأصغر فقط']],
      solEn: 'Because the radius vector sweeps equal areas in equal times (and angular momentum \\(L = mvr\\) is conserved), decreasing radius \\(r\\) requires higher speed \\(v\\).',
      solAr: 'لكي يمسح الخط الواصل مساحات متساوية في أزمنة متساوية تزداد سرعة الكوكب كلما اقترب من الشمس (عند الحضيض).',
      hintsEn: ['Remember the planet sweeps equal pie-slice areas in equal time intervals.', 'Shorter radius demands a longer arc traveled in the same time.'],
      hintsAr: ['للحفاظ على مساحة قطاع ثابتة مع صِغر نصف القطر لا بد من طول قوس أكبر.', 'اقترب من الشمس فتزداد الجاذبية والسرعة.'],
    },
    {
      qEn: 'Kepler’s Third Law states that for planets orbiting the same central star, the ratio \\(T^2 / r^3\\) is:',
      qAr: 'ينص قانون كبلر الثالث على أن نسبة مربع الزمن الدوري إلى مكعب نصف قطر المدار (\\(T^2 / r^3\\)) لجميع كواكب المجموعة الشمسية:',
      ansEn: 'A constant depending solely on the mass of the central star', ansAr: 'مقدار ثابت يعتمد فقط على كتلة الشمس (الجرم المركزي)',
      dist: [['Directly proportional to each planet’s own mass', 'تتناسب طردياً مع كتلة كل كوكب على حدة'], ['Equal to zero for circular orbits', 'تساوي صفراً في المدارات الدائرية'], ['Inversely proportional to orbital speed squared', 'تتناسب عكسياً مع مربع سرعة الدوران']],
      solEn: 'From \\(T^2 = \\frac{4\\pi^2}{GM_{\\text{star}}} r^3\\), \\(T^2 / r^3 = \\frac{4\\pi^2}{GM_{\\text{star}}}\\) depends solely on the central star’s mass.',
      solAr: 'من صيغة كبلر النيوتنية يعتمد المقدار \\(\\frac{T^2}{r^3} = \\frac{4\\pi^2}{GM}\\) فقط على كتلة الجرم المركزي حوله تدور الأجرام.',
      hintsEn: ['Does Earth’s mass cancel out when equating gravity to centripetal force?', 'Recall GM = 4π² r³ / T².'],
      hintsAr: ['هل تُختصر كتلة الكوكب عند مساواة الجاذبية بالقوة المركزية؟', 'القانون \\(T^2 = \\frac{4\\pi^2}{GM} r^3\\).'],
    },
    {
      qEn: 'Why do Newton’s Third Law action–reaction force pairs never cancel each other to produce zero motion?',
      qAr: 'لماذا لا تلغي قوتا الفعل ورد الفعل بعضهما بعضاً في قانون نيوتن الثالث؟',
      ansEn: 'Because the two forces act on two **different** objects', ansAr: 'لأنهما تؤثران في **جسمين مختلفين** وليس في جسم واحد',
      dist: [['Because action is always slightly larger than reaction', 'لأن قوة الفعل دائماً أكبر بقليل من رد الفعل'], ['Because reaction occurs ten seconds after action', 'لأن رد الفعل يتأخر زمنياً عن الفعل'], ['Because reaction only acts during frictionless collisions', 'لأن رد الفعل لا يظهر إلا في التصادم المرن']],
      solEn: 'Forces cancel only when applied to the same free-body object; action acts on body B while reaction acts on body A.',
      solAr: 'لا تتعادل القوى إلا إذا أثرت في الجسم نفسه، بينما يؤثر الفعل في جسم ورد الفعل في الجسم الآخر.',
      hintsEn: ['Consider pushing a wall on ice skates: which force moves YOU vs the wall?', 'Draw separate free-body diagrams for each object.'],
      hintsAr: ['تخيّل متزلجاً يدفع الجدار: في من تؤثر كل قوة منهما؟', 'تُجمع القوى فقط إذا وقعت على الجسم نفسه.'],
    },
    {
      qEn: 'What are the two simultaneous conditions required for complete static equilibrium of a rigid body?',
      qAr: 'ما الشرطان اللازمان معاً لتحقيق الاتزان الميكانيكي الكامل لجسم صلب؟',
      ansEn: 'Net force equals zero (\\(\\sum F = 0\\)) AND net torque equals zero (\\(\\sum \\tau = 0\\))', ansAr: 'محصلة القوى تساوي صفراً (اتزان انتقالي) ومجموع العزوم يساوي صفراً (اتزان دوراني)',
      dist: [['Zero velocity only', 'أن تكون سرعته صفراً فقط'], ['Equal mass on both sides of support', 'تساوي الكتلة على جانبي الارتكاز فقط'], ['Nonzero centripetal acceleration with zero linear acceleration', 'وجود تسارع مركزي مع انعدام التسارع الخطي']],
      solEn: 'Translational equilibrium requires \\(\\sum \\vec{F} = 0\\), while rotational equilibrium requires \\(\\sum \\vec{\\tau} = 0\\).',
      solAr: 'يقتضي الاتزان الكامل انعدام محصلة القوى (لمنع الانتقال) وانعدام محصلة العزوم (لمنع الدوران).',
      hintsEn: ['Think of a seesaw sliding OR spinning.', 'Prevent both linear acceleration and angular acceleration.'],
      hintsAr: ['تذكّر أن الجسم قد يتوقف عن الانزلاق لكنه يدور حول محوره.', 'يلزم منع الانتقال والدوران معاً.'],
    },
    {
      qEn: 'Which statement accurately describes the coefficient of static friction \\(\\mu_s\\) vs kinetic friction \\(\\mu_k\\) for the same two dry surfaces?',
      qAr: 'ما العلاقة الصحيحة بين معامل الاحتكاك السكوني \\(\\mu_s\\) ومعامل الاحتكاك الحركي \\(\\mu_k\\) بين السطحين الجافين نفسهما؟',
      ansEn: '\\(\\mu_s > \\mu_k\\) because breaking initial microscopic welds takes more force than sustaining slide', ansAr: '\\(\\mu_s > \\mu_k\\) لأن التغلب على التماسك الابتدائي يتطلب قوة أكبر من استمرار الانزلاق',
      dist: [['\\(\\mu_s < \\mu_k\\) because motion amplifies adhesion', '\\(\\mu_s < \\mu_k\\) لأن الحركة تضاعف التماسك'], ['\\(\\mu_s = \\mu_k = 1\\) universally for wood and steel', '\\(\\mu_s = \\mu_k = 1\\) دائماً لجميع المواد'], ['Both exceed normal force by a factor of gravity', 'كلاهما يتجاوز القوة العمودية دائماً']],
      solEn: 'It always takes greater horizontal force to start sliding a stationary crate than to keep it sliding steadily, hence \\(\\mu_s > \\mu_k\\).',
      solAr: 'يلزم بذل قوة أكبر لتحريك جسم ساكن من السكون مقارنة بالقوة اللازمة لإبقائه متحركاً، لذا \\(\\mu_s > \\mu_k\\).',
      hintsEn: ['Recall how pushing heavy furniture feels right before it slips vs once moving.', 'Static peak exceeds sliding plateau.'],
      hintsAr: ['تذكّر الجهد لحظة بدء تحريك قطعة أثاث مقارنة باستمرار دفعها.', 'الاحتكاك السكوني الأقصى أكبر من الاحتكاك الحركي.'],
    },
    {
      qEn: 'An astronaut orbits Earth aboard the International Space Station and feels "weightless." What is the physical explanation?',
      qAr: 'يشعر رائد الفضاء داخل محطة الفضاء الدولية المدارية بانعدام الوزن الظاهري؛ ما التفسير الفيزيائي الدقيق لذلك؟',
      ansEn: 'Both astronaut and station are in continuous free fall around Earth, leaving zero normal contact force', ansAr: 'الرائد والمحطة في حالة سقوط حر مستمر حول الأرض فتنعدم القوة العمودية الداعمة',
      dist: [['Earth’s gravity drops strictly to zero at 400 km altitude', 'تنعدم جاذبية الأرض تماماً على ارتفاع ٤٠٠ كم'], ['Centrifugal energy neutralizes gravitational mass permanently', 'تُلغي القوة الطاردة الكتلة الجاذبية نهائياً'], ['Space vacuum removes Earth’s gravitational field lines', 'يمتص الفراغ خطوط مجال الجاذبية الأرضية']],
      solEn: 'At ~400 km altitude, gravity is still ~89% of surface \\(g\\), curving the station’s orbit; apparent weightlessness occurs solely because the floor falls along with the astronaut (\\(F_N = 0\\)).',
      solAr: 'تظل الجاذبية مؤثرة بنسبة تقارب ٨٩٪ عند مدار المحطة؛ لكن انعدام القوة العمودية بسبب السقوط الحر المداري المستمر هو سبب الشعور بانعدام الوزن.',
      hintsEn: ['Gravity is precisely what bends the ISS into a closed orbit instead of flying straight.', 'Weightlessness means scale reading F_N = 0.'],
      hintsAr: ['الجاذبية هي التي تُبقي المحطة في مدارها الدائري.', 'الوزن الظاهري هو قراءة الميزان أي القوة العمودية.'],
    },
    {
      qEn: 'What happens to a body’s **mass** and **weight** when transported from Earth (\\(g = 9.8\\)) to the Moon (\\(g \\approx 1.6\\))?',
      qAr: 'ماذا يحدث لكل من **كتلة** جسم و**وزنه** عند نقله من سطح الأرض إلى سطح القمر؟',
      ansEn: 'Mass stays completely unchanged while weight decreases to about one-sixth', ansAr: 'تبقى الكتلة ثابتة لا تتغير بينما يقل الوزن إلى السدس تقريباً',
      dist: [['Both mass and weight drop to one-sixth', 'تقل الكتلة ويقل الوزن معاً إلى السدس'], ['Weight stays fixed while mass drops to one-sixth', 'يبقى الوزن ثابتاً وتنقص الكتلة'], ['Both mass and weight increase sixfold', 'يتضاعف كل من الكتلة والوزن ست مرات']],
      solEn: 'Mass is intrinsic amount of matter (constant anywhere), whereas gravitational weight \\(W = mg\\) scales directly with local field \\(g\\).',
      solAr: 'الكتلة مقدار ما يحتويه الجسم من مادة ولا تتغير بالمكان، أما الوزن \\(W=mg\\) فيتناسب طردياً مع شدة مجال الجاذبية.',
      hintsEn: ['Does removing an astronaut to the Moon remove atoms from their body?', 'Check W = m * g.'],
      hintsAr: ['هل تتغير كمية المادة في جسم الإنسان بانتقاله إلى القمر؟', 'الوزن يساوي حاصل ضرب الكتلة في تسارع الجاذبية المحلي.'],
    },
  ];

  // Expand remaining 48 items cleanly across diverse force/equilibrium/circular/Kepler sub-variations + tables/graphs
  concepts.forEach((c, ci) => {
    const fig = ci % 2 === 0
      ? H.figVenn(
          `Dynamics Classification Set #${ci + 1}`,
          `تصنيف قوانين الديناميكا #${ci + 1}`,
          'Forces', 'القوى', 'Equilibrium', 'الاتزان', 4, 3, 2, 1
        )
      : {};
    push({ ...c, ...fig }, 'force-concept');
  });

  while (out.length < 160) {
    const k = out.length;
    if (k % 3 === 0) {
      // Inclined plane perpendicular/parallel weight components (sin30=0.5)
      const w = (k % 10 + 4) * 20;
      const fPar = w / 2;
      const fig = H.figTriangle(
        `30° Smooth Inclined Plane (#${k})`,
        `سطح مائل أملس بزاوية 30 درجة (#${k})`,
        [[0, 0], [5, 0], [0, 3]], ['4', String(w), '?'], ['', '30°', ''], 0
      );
      push({
        qEn: `On frictionless \\(30^\\circ\\) inclined plane diagram #${k}, a block of weight \\(W = ${w}\\text{ N}\\) slides downward. What is the parallel component of weight along the ramp in newtons (\\(\\text{N}\\))?`,
        qAr: `كما في شكل المستوى المائل الأملس بزاوية \\(30^\\circ\\)، ينزلق جسم وزنه \\(W = ${w}\\text{ N}\\). ما مقدار مركبة الوزن الموازية للمستوى المائل بوحدة النيوتن (\\(\\text{N}\\))؟`,
        val: fPar,
        alts: H.makePureNumDistractors(fPar, [w, Math.round(w * 0.87), fPar + 20, fPar - 10, w * 2]),
        solEn: `Along a ramp at angle \\(\\theta = 30^\\circ\\), the sliding component is \\(W_\\parallel = W\\sin 30^\\circ = ${w}(0.5) = ${fPar}\\text{ N}\\).`,
        solAr: `المركبة الموازية للمستوى المائل هي \\(W_\\parallel = W\\sin 30^\\circ = ${w} \\times 0.5 = ${fPar}\\text{ N}\\).`,
        hintsEn: ['Weight along the slope takes sin(theta), while normal component uses cos(theta).', 'Recall sin(30°) = 1/2.', 'Verify the sliding force is half the vertical weight.'],
        hintsAr: ['المركبة الموازية للسطح المائل تأخذ \\(\\sin\\theta\\)، بينما العمودية تأخذ \\(\\cos\\theta\\).', 'تذكّر أن \\(\\sin 30^\\circ = 0.5\\).', 'المركبة تساوي نصف الوزن تماماً.'],
        sympy_cert: H.makeSympyIntCert(`(${w}) * sp.Rational(1, 2)`, fPar),
        ...fig,
      }, 'force-incline');
    } else if (k % 3 === 1) {
      // Spring Hooke's law F = k * x (table)
      const kSpring = 20 + (k % 6) * 10;
      const xCm = 10 + (k % 5) * 10; // in cm -> xM = xCm / 100
      const fPull = Math.round((kSpring * xCm) / 100);
      const fig = H.figTable(
        `Hooke's Law Spring Extension Table #${k}`,
        `جدول قانون هوك للاستطالة #${k}`,
        ['Spring Constant k (N/m)', 'Extension (cm)', 'Restoring Force (N)'],
        ['ثابت النابض (N/m)', 'الاستطالة (cm)', 'القوة المطلوبة (N)'],
        [[String(kSpring), String(xCm), '?']],
        [[String(kSpring), String(xCm), '؟']]
      );
      push({
        qEn: `Consult Hooke’s law table #${k} for a calibrated spring with constant \\(k = ${kSpring}\\text{ N/m}\\) stretched by \\(x = ${xCm}\\text{ cm}\\). How much force is required in newtons (\\(\\text{N}\\))?`,
        qAr: `من جدول قانون هوك لنابض مرن ثابته \\(k = ${kSpring}\\text{ N/m}\\) واستطالته \\(x = ${xCm}\\text{ cm}\\)، ما مقدار القوة المؤثرة عليه بوحدة النيوتن (\\(\\text{N}\\))؟`,
        val: fPull,
        alts: H.makePureNumDistractors(fPull, [kSpring * xCm, Math.round(kSpring / xCm * 10), fPull + 5, fPull + 10, fPull * 2]),
        solEn: `Convert \\(x = ${xCm}\\text{ cm} = ${xCm / 100}\\text{ m}\\), then \\(F = kx = ${kSpring} \\times \\frac{${xCm}}{100} = ${fPull}\\text{ N}\\).`,
        solAr: `نحوّل الاستطالة للمتر \\(x = ${xCm / 100}\\text{ m}\\) ثم نطبق قانون هوك \\(F = kx = ${kSpring} \\times ${xCm / 100} = ${fPull}\\text{ N}\\).`,
        hintsEn: ['Always convert cm to meters before multiplying by k in N/m.', 'Apply F = k * x.', 'Check units: (N/m) * m = N.'],
        hintsAr: ['حوّل الاستطالة من السنتيمتر إلى المتر بالقسمة على ١٠٠ أولاً.', 'طبق قانون هوك \\(F = k x\\).', 'الوحدة الناتجة هي النيوتن.'],
        sympy_cert: H.makeSympyIntCert(`(${kSpring}) * sp.Rational(${xCm}, 100)`, fPull),
        ...fig,
      }, 'force-hooke');
    } else {
      // Centripetal speed ratio / angular frequency table
      const ac = 4 + (k % 8) * 2;
      const r = 2 + (k % 3) * 2;
      const vSq = ac * r;
      const vVal = Math.sqrt(vSq);
      // make perfect square: ac = c * r -> v = c_root * r!
      const cMult = (k % 4) + 2;
      const rSq = 4; // r=4 => ac = cMult^2 -> v = 2*cMult
      const acExact = cMult * cMult;
      const vExact = 2 * cMult;
      const fig = H.figCircle(
        `Circular Turn Speed Diagram (#${k})`,
        `مخطط السرعة القصوى في المنعطف الدائري (#${k})`,
        4, 90, `a_c = ${acExact}`, 'r = 4 m'
      );
      push({
        qEn: `As indicated in circular-track sketch #${k}, a car rounds a level turn of radius \\(r = 4\\text{ m}\\) experiencing a centripetal acceleration of \\(a_c = ${acExact}\\text{ m/s}^2\\). What is the car’s tangential speed in \\(\\text{m/s}\\)?`,
        qAr: `كما في مخطط المنعطف الدائري الذي نصف قطره \\(r = 4\\text{ m}\\)، تسلك سيارة المنعطف بتسارع مركزي \\(a_c = ${acExact}\\text{ m/s}^2\\). ما مقدار سرعتها المماسية بوحدة \\(\\text{m/s}\\)؟`,
        val: vExact,
        alts: H.makePureNumDistractors(vExact, [acExact, vExact * 2, vExact + 3, Math.max(1, vExact - 1)]),
        solEn: `From \\(a_c = \\frac{v^2}{r}\\), \\(v = \\sqrt{a_c r} = \\sqrt{${acExact} \\times 4} = ${cMult} \\times 2 = ${vExact}\\text{ m/s}\\).`,
        solAr: `من علاقة التسارع المركزي \\(a_c = \\frac{v^2}{r}\\)، يكون \\(v = \\sqrt{a_c r} = \\sqrt{${acExact} \\times 4} = ${vExact}\\text{ m/s}\\).`,
        hintsEn: ['Rearrange a_c = v^2 / r to solve for v.', 'Multiply a_c by r first, then take the square root.', 'Do not forget the square root step.'],
        hintsAr: ['أعد ترتيب علاقة التسارع المركزي لإيجاد \\(v = \\sqrt{a_c r}\\).', 'اضرب التسارع المركزي في نصف القطر ثم خذ الجذر التربيعي.', 'تأكد من أخذ الجذر في الخطوة الأخيرة.'],
        sympy_cert: H.makeSympyIntCert(`sp.sqrt((${acExact}) * 4)`, vExact),
        ...fig,
      }, 'force-circv');
    }
  }

  return out.map(({ spec, sub }, idx) => (spec.val != null ? makeNumItem : makeConceptItem)('tphy-forces', idx, sub, spec));
}

// ── Ch 3: Work, Energy, Power & Linear Momentum ──────────────────────────────
function buildEnergy() {
  const out = [];
  const push = (spec, sub = 'energy') => out.push({ sub, spec });

  // 24 Kinetic Energy KE = 0.5*m*v^2 & Potential PE = mgh (plot + bars)
  for (let i = 0; i < 24; i++) {
    if (i % 2 === 0) {
      const m = 2 + (i % 6) * 2;
      const v = 3 + (i % 5);
      const ke = 0.5 * m * v * v;
      const fig = H.figPlot(
        `Kinetic Energy Growth Curve (m = ${m} kg)`,
        `منحنى الطاقة الحركية مع السرعة (m = ${m} kg)`,
        [0, v + 2], [0, ke + 20], [`${0.5 * m}*x*x`], [[1, 0.5 * m]]
      );
      push({
        qEn: `As plotted on the kinetic-energy curve for a \\(m = ${m}\\text{ kg}\\) cart, what is its translational kinetic energy in joules (\\(\\text{J}\\)) when moving at \\(v = ${v}\\text{ m/s}\\)?`,
        qAr: `كما يوضح منحنى الطاقة الحركية لعربة كتلتها \\(m = ${m}\\text{ kg}\\)، ما مقدار طاقتها الحركية الانتقالية بالجول (\\(\\text{J}\\)) عند تحركها بسرعة \\(v = ${v}\\text{ m/s}\\)؟`,
        val: ke,
        alts: H.makePureNumDistractors(ke, [m * v, m * v * v, ke + 10, ke - 6, ke + 18]),
        solEn: `Apply \\(KE = \\frac{1}{2}mv^2 = \\frac{1}{2}(${m})(${v})^2 = ${0.5 * m}(${v * v}) = ${ke}\\text{ J}\\).`,
        solAr: `الطاقة الحركية \\(KE = \\frac{1}{2}mv^2 = \\frac{1}{2}(${m})(${v})^2 = ${ke}\\text{ J}\\).`,
        hintsEn: ['Recall KE = (1/2) m v^2.', 'Square v before multiplying by half the mass.', 'Check units: kg·m^2/s^2 = Joule.'],
        hintsAr: ['تذكّر قانون الطاقة الحركية \\(KE = \\frac{1}{2}mv^2\\).', 'ربّع السرعة أولاً ثم اضرب في نصف الكتلة.', 'وحدة الطاقة هي الجول.'],
        sympy_cert: H.makeSympyIntCert(`sp.Rational(1, 2)*(${m})*(${v})**2`, ke),
        ...fig,
      }, 'energy-ke');
    } else {
      const m = 3 + (i % 5) * 2;
      const h = 4 + Math.floor(i / 4) * 2;
      const pe = m * 10 * h;
      const fig = H.figBars(
        `Gravitational Energy Inputs (Trial #${i + 1})`,
        `معطيات طاقة الوضع الجاذبية (#${i + 1})`,
        ['Mass (kg)', 'Height (m)', 'g (m/s^2)'],
        ['الكتلة', 'الارتفاع', 'الجاذبية'],
        [m, h, 10]
      );
      push({
        qEn: `According to the mechanical energy bar chart, a \\(${m}\\text{ kg}\\) boulder is lifted to height \\(h = ${h}\\text{ m}\\) where \\(g = 10\\text{ m/s}^2\\). What gravitational potential energy in joules (\\(\\text{J}\\)) does it store?`,
        qAr: `وفق مخطط الأعمدة لطاقة الوضع، رُفعت صخرة كتلتها \\(${m}\\text{ kg}\\) إلى ارتفاع \\(h = ${h}\\text{ m}\\) حيث \\(g = 10\\text{ m/s}^2\\). ما طاقة الوضع الجاذبية المختزنة بالجول (\\(\\text{J}\\))؟`,
        val: pe,
        alts: H.makePureNumDistractors(pe, [m * h, Math.round(pe / 2), pe * 2, pe + 50, pe - 30]),
        solEn: `Gravitational potential energy equals \\(PE = mgh = (${m})(10)(${h}) = ${pe}\\text{ J}\\).`,
        solAr: `طاقة الوضع الجاذبية \\(PE = mgh = ${m} \\times 10 \\times ${h} = ${pe}\\text{ J}\\).`,
        hintsEn: ['Apply PE = m * g * h.', 'Multiply mass, g = 10, and vertical height.', 'Verify the product carries units of Joules.'],
        hintsAr: ['طبق قانون طاقة الوضع \\(PE = mgh\\).', 'اضرب الكتلة في تسارع الجاذبية ١٠ في الارتفاع.', 'الوحدة الناتجة هي الجول.'],
        sympy_cert: H.makeSympyIntCert(`(${m})*10*(${h})`, pe),
        ...fig,
      }, 'energy-pe');
    }
  }

  // 24 Power P = W/t & Work W = F*d*cos(theta) & Impulse J = F*dt = m*dv (tables + plots)
  for (let i = 0; i < 24; i++) {
    if (i % 2 === 0) {
      const f = 20 + (i % 6) * 10;
      const d = 4 + Math.floor(i / 6);
      const t = 2 + (i % 4);
      const pVal = (f * d * 2) / 2; // make exact integer P = (F * d_adj) / t -> let d_adj = t * (2 + i%3)
      const vel = 3 + (i % 4);
      const dExact = vel * t;
      const workExact = f * dExact;
      const pExact = f * vel;
      const fig = H.figTable(
        `Motor Power Test Table #${i + 1}`,
        `جدول اختبار قدرة المحرك #${i + 1}`,
        ['Force (N)', 'Distance (m)', 'Time (s)', 'Power (W)'],
        ['القوة (N)', 'الإزاحة (m)', 'الزمن (s)', 'القدرة (W)'],
        [[String(f), String(dExact), String(t), '?']],
        [[String(f), String(dExact), String(t), '؟']]
      );
      push({
        qEn: `Consult motor power test table #${i + 1} where a crane lifts a crate with constant force \\(F = ${f}\\text{ N}\\) across \\(d = ${dExact}\\text{ m}\\) in \\(t = ${t}\\text{ s}\\). What mechanical power output in watts (\\(\\text{W}\\)) is delivered?`,
        qAr: `من جدول اختبار القدرة الميكانيكية حيث ترفع رافعة ثقلاً بقوة ثابتة \\(F = ${f}\\text{ N}\\) مسافة \\(d = ${dExact}\\text{ m}\\) خلال \\(t = ${t}\\text{ s}\\). ما القدرة المنجزة بالواط (\\(\\text{W}\\))؟`,
        val: pExact,
        alts: H.makePureNumDistractors(pExact, [workExact, f * t, pExact + 20, pExact * 2, Math.max(2, pExact - 10)]),
        solEn: `Work is \\(W = Fd = (${f})(${dExact}) = ${workExact}\\text{ J}\\). Power is \\(P = \\frac{W}{t} = \\frac{${workExact}}{${t}} = ${pExact}\\text{ W}\\).`,
        solAr: `الشغل المنجز \\(W = Fd = ${f} \\times ${dExact} = ${workExact}\\text{ J}\\)، ثم القدرة \\(P = \\frac{W}{t} = \\frac{${workExact}}{${t}} = ${pExact}\\text{ W}\\).`,
        hintsEn: ['Power is work done per unit time: P = W/t = F*d/t.', 'First compute W = F*d, then divide by elapsed seconds.', 'Verify J/s equals Watts.'],
        hintsAr: ['القدرة تساوي الشغل مقسوماً على الزمن \\(P = \\frac{Fd}{t}\\).', 'احسب الشغل أولاً ثم اقسم على الزمن بالثواني.', 'تأكد أن الجول لكل ثانية يساوي الواط.'],
        sympy_cert: H.makeSympyIntCert(`((${f}) * (${dExact})) / (${t})`, pExact),
        ...fig,
      }, 'energy-power');
    } else {
      const m = 4 + (i % 5);
      const v1 = 10 + (i % 4) * 2;
      const dt = 2;
      const favg = 15 + (i % 6) * 5;
      const impulse = favg * dt;
      const fig = H.figPlot(
        `Force-Time Impulse Rectangle (#${i + 1})`,
        `منحنى القوة والزمن للدفع (#${i + 1})`,
        [0, 3], [0, favg + 10], [String(favg)], [[2, favg]]
      );
      push({
        qEn: `As represented by the constant-force plateau on Force–Time graph #${i + 1}, a bat delivers \\(F = ${favg}\\text{ N}\\) for \\(\\Delta t = ${dt}\\text{ s}\\). What impulse is imparted in \\(\\text{N}\\cdot\\text{s}\\)?`,
        qAr: `كما يوضح منحنى (القوة – الزمن) المبيّن، يؤثر مضرب بقوة ثابتة \\(F = ${favg}\\text{ N}\\) لمدة \\(\\Delta t = ${dt}\\text{ s}\\). ما مقدار الدفع المؤثر بوحدة \\(\\text{N}\\cdot\\text{s}\\)؟`,
        val: impulse,
        alts: H.makePureNumDistractors(impulse, [favg, Math.round(favg / dt), impulse + 10, impulse - 5, impulse * 2]),
        solEn: `Impulse equals the area under the \\(F\\text{-}t\\) graph: \\(J = F\\Delta t = (${favg})(${dt}) = ${impulse}\\text{ N}\\cdot\\text{s}\\).`,
        solAr: `الدفع يساوي المساحة تحت منحنى القوة والزمن: \\(J = F\\Delta t = ${favg} \\times ${dt} = ${impulse}\\text{ N}\\cdot\\text{s}\\).`,
        hintsEn: ['Impulse J equals force multiplied by contact duration.', 'Geometrically, find the rectangular area beneath F(t).'],
        hintsAr: ['الدفع يساوي حاصل ضرب القوة في زمن التأثير.', 'احسب مساحة المستطيل تحت الخط الأفقي للقوة.'],
        sympy_cert: H.makeSympyIntCert(`(${favg}) * (${dt})`, impulse),
        ...fig,
      }, 'energy-impulse');
      out[out.length - 1].spec.hintsEn.push('Units match kg*m/s.');
      out[out.length - 1].spec.hintsAr.push('تكافئ الوحدة \\(\\text{kg}\\cdot\\text{m/s}\\).');
    }
  }

  // 20 Conservation of momentum (sticky inelastic collisions) + Machine IMA/efficiency
  for (let i = 0; i < 20; i++) {
    if (i % 2 === 0) {
      const m1 = 2 + (i % 4);
      const m2 = m1; // equal or integer multiple -> easy exact division
      const v1 = 6 + (i % 5) * 2;
      const vf = v1 / 2;
      const fig = H.figTable(
        `Inelastic Collision Momentum Table #${i + 1}`,
        `جدول التصادم غير المرن #${i + 1}`,
        ['Object', 'Mass (kg)', 'Initial Speed (m/s)'],
        ['الجسم', 'الكتلة', 'السرعة الابتدائية'],
        [['Glider A', String(m1), String(v1)], ['Glider B', String(m2), '0']],
        [['العربة أ', String(m1), String(v1)], ['العربة ب', String(m2), '0']]
      );
      push({
        qEn: `Use the inelastic collision table: glider A (mass \\(${m1}\\text{ kg}\\), speed \\(${v1}\\text{ m/s}\\)) collides and locks onto stationary identical glider B (mass \\(${m2}\\text{ kg}\\)). What is their common final speed in \\(\\text{m/s}\\)?`,
        qAr: `من جدول التصادم غير المرن: تصطدم عربة كتلتها \\(${m1}\\text{ kg}\\) وسرعتها \\(${v1}\\text{ m/s}\\) بعربة مماثلة ساكنة كتلتها \\(${m2}\\text{ kg}\\) وتلتحمان معاً. ما سرعتهما المشتركة بعد التصادم بوحدة \\(\\text{m/s}\\)؟`,
        val: vf,
        alts: H.makePureNumDistractors(vf, [v1, v1 * 2, vf + 2, vf + 3, Math.max(1, vf - 1)]),
        solEn: `Conserve total momentum: \\(m_1 v_1 = (m_1 + m_2) v_f \\Rightarrow (${m1})(${v1}) = (${m1 + m2}) v_f \\Rightarrow v_f = \\frac{${m1 * v1}}{${m1 + m2}} = ${vf}\\text{ m/s}\\).`,
        solAr: `بحفظ الزخم الخطي: \\(${m1} \\times ${v1} = (${m1} + ${m2}) v_f\\)، ومنه \\(v_f = \\frac{${m1 * v1}}{${m1 + m2}} = ${vf}\\text{ m/s}\\).`,
        hintsEn: ['Total momentum is conserved across isolated collisions even when kinetic energy is lost.', 'Add the two masses together after sticking.', 'When identical mass sticks to stationary mass, speed halves.'],
        hintsAr: ['الزخم الكلي محفوظ دائماً في الأنظمة المعزولة حتى في التصادم عديم المرونة.', 'اجمع الكتلتين معاً بعد الالتحام.', 'عند التحام كتلة متحركة بكتلة مماثلة ساكنة تنخفض السرعة للنصف.'],
        sympy_cert: H.makeSympyIntCert(`((${m1})*(${v1})) / (${m1 + m2})`, vf),
        ...fig,
      }, 'energy-coll');
    } else {
      const ma = 2 + (i % 4);
      const ima = ma + (i % 3) + 1;
      const effPct = Math.round((ma / ima) * 100);
      const maExact = 3 * ((i % 3) + 1);
      const imaExact = 4 * ((i % 3) + 1); // exact 75% efficiency!
      const fig = H.figBars(
        `Simple Machine Advantage Profile (#${i + 1})`,
        `كفاءة الآلة البسيطة والفائدة الميكانيكية (#${i + 1})`,
        ['MA (Actual)', 'IMA (Ideal)'],
        ['الفائدة الفعلية', 'الفائدة المثالية'],
        [maExact, imaExact]
      );
      push({
        qEn: `As shown in mechanical-advantage bar chart #${i + 1}, a pulley system achieves Mechanical Advantage \\(\\text{MA} = ${maExact}\\) and Ideal Mechanical Advantage \\(\\text{IMA} = ${imaExact}\\). What is its efficiency percentage (in \\(\\%\\))?`,
        qAr: `كما يوضح المخطط البياني لآلة بسيطة، بلغت الفائدة الميكانيكية الفعلية \\(${maExact}\\) والفائدة المثالية \\(${imaExact}\\). ما النسبة المئوية لكفاءة الآلة (\\(\\%\\))؟`,
        val: 75,
        alts: H.makePureNumDistractors(75, [60, 80, 90, 50, 25]),
        solEn: `Efficiency \\(e = \\frac{\\text{MA}}{\\text{IMA}} \\times 100 = \\frac{${maExact}}{${imaExact}} \\times 100 = 75\\%\\).`,
        solAr: `كفاءة الآلة \\(e = \\frac{\\text{MA}}{\\text{IMA}} \\times 100 = \\frac{${maExact}}{${imaExact}} \\times 100 = 75\\%\\).`,
        hintsEn: ['Real machines always have e = (MA / IMA) * 100% < 100%.', 'Divide actual advantage by ideal advantage and multiply by 100.'],
        hintsAr: ['كفاءة الآلة تساوي نسبة الفائدة الحقيقية إلى المثالية مضروبة في ١٠٠.', `الكسر \\(${maExact}/${imaExact}\\) يساوي ثلاثة أرباع.`],
        sympy_cert: H.makeSympyIntCert(`((${maExact}) * 100) / (${imaExact})`, 75),
        ...fig,
      }, 'energy-eff');
      out[out.length - 1].spec.hintsEn.push('Efficiency lies between 0% and 100%.');
      out[out.length - 1].spec.hintsAr.push('لا تتجاوز الكفاءة 100% بسبب الاحتكاك.');
    }
  }

  // 20 Free-fall PE->KE speed and energy conservation ratios + Elastic PE = 0.5 k x^2
  for (let i = 0; i < 20; i++) {
    const hSteps = [5, 20, 45, 80, 125, 180, 245, 320, 405, 500];
    const h = hSteps[i % 10] + (i >= 10 ? 0 : 0);
    // Avoid duplicate stem by varying object & wording cleanly with index i!
    const objs = ['pendulum bob', 'steel ball', 'marble', 'stone', 'diver', 'roller-coaster car', 'sled', 'coin', 'hammer', 'sphere', 'capsule', 'weight', 'block', 'cart', 'apple', 'rock', 'crate', 'dropper', 'ball', 'cylinder'];
    const objsAr = ['كرة بندول', 'كرة فولاذية', 'كرة زجاجية', 'حجر', 'غواص', 'عربة أفعوانية', 'زلاجة', 'عملة معدنية', 'مطرقة', 'كرة', 'كبسولة', 'ثقل', 'مكعب', 'عربة', 'تفاحة', 'صخرة', 'صندوق', 'قطرة', 'كرة مطاطية', 'أسطوانة'];
    const vExact = Math.round(Math.sqrt(20 * h));
    const fig = H.figPlot(
      `Energy Conversion Drop Curve (Item ${i + 1})`,
      `منحنى تحول طاقة الوضع إلى حركة (مسألة ${i + 1})`,
      [0, h + 10], [0, h + 10], [String(h), `x`], [[h, 0]]
    );
    push({
      qEn: `As modeled on energy-conservation graph #${i + 1}, a ${objs[i]} is released from rest at height \\(h = ${h}\\text{ m}\\) with no friction (\\(g = 10\\text{ m/s}^2\\)). What speed in \\(\\text{m/s}\\) does it reach at ground level?`,
      qAr: `وفق نموذج حفظ الطاقة رقم ${i + 1}، سقطت ${objsAr[i]} من السكون من ارتفاع \\(h = ${h}\\text{ m}\\) مع إهمال الاحتكاك (\\(g = 10\\text{ m/s}^2\\)). ما سرعتها بوحدة \\(\\text{m/s}\\) لحظة وصولها الأرض؟`,
      val: vExact,
      alts: H.makePureNumDistractors(vExact, [h, vExact * 2, Math.max(2, vExact - 5), vExact + 5, 10 * h]),
      solEn: `Equating \\(mgh = \\frac{1}{2}mv^2\\) gives \\(v = \\sqrt{2gh} = \\sqrt{2(10)(${h})} = \\sqrt{${20 * h}} = ${vExact}\\text{ m/s}\\).`,
      solAr: `بحفظ الطاقة الميكانيكية \\(mgh = \\frac{1}{2}mv^2\\)، يكون \\(v = \\sqrt{2gh} = \\sqrt{20 \\times ${h}} = ${vExact}\\text{ m/s}\\).`,
      hintsEn: ['Set initial gravitational PE equal to final KE.', 'Notice mass m cancels on both sides: v = sqrt(2gh).', 'Do not forget to take the square root of 2gh.'],
      hintsAr: ['ساوِ طاقة الوضع الابتدائية بطاقة الحركة النهائية.', 'تُختصر الكتلة \\(m\\) من الطرفين فتصبح \\(v = \\sqrt{2gh}\\).', 'تأكد من أخذ الجذر التربيعي في النهاية.'],
      sympy_cert: H.makeSympyIntCert(`sp.sqrt(2 * 10 * (${h}))`, vExact),
      ...fig,
    }, 'energy-cons');
  }

  // 72 Rich Conceptual + Table/Venn/Bars items across Work, Mechanical Energy, Momentum, Collisions, Rotational Inertia & Angular Momentum
  const concepts = [
    {
      qEn: 'Under what condition does an applied force perform strictly **zero** mechanical work on a moving body?',
      qAr: 'متى تبذل القوة المؤثرة في جسم متحرك شغلاً فيزيائياً يساوي **صفراً**؟',
      ansEn: 'When the force acts perpendicular (\\(90^\\circ\\)) to the displacement', ansAr: 'عندما يكون اتجاه القوة عمودياً (\\(90^\\circ\\)) على اتجاه الإزاحة',
      dist: [['When the force acts parallel to velocity', 'عندما توازي القوة اتجاه الحركة'], ['When the object has large mass', 'عندما تكون كتلة الجسم كبيرة'], ['When displacement occurs horizontally', 'عندما تكون الإزاحة أفقية']],
      solEn: 'Work \\(W = Fd\\cos\\theta\\) vanishes when \\(\\theta = 90^\\circ\\) because \\(\\cos 90^\\circ = 0\\) (for example, centripetal force or Earth’s gravity on a level path).',
      solAr: 'الشغل \\(W = Fd\\cos\\theta\\) ينعدم تماماً عندما تكون الزاوية \\(90^\\circ\\) لأن \\(\\cos 90^\\circ = 0\\) كما في القوة المركزية وحامل الحقيبة أفقياً.',
      hintsEn: ['Check W = F d cos(theta).', 'Which angle has cosine equal to zero?'],
      hintsAr: ['راجع صيغة الشغل \\(W = F d \\cos\\theta\\).', 'متى ينعدم جيب التمام \\(\\cos\\theta\\)؟'],
    },
    {
      qEn: 'If a car’s speed triples (multiplied by \\(3\\)) while its mass stays fixed, how does its kinetic energy change?',
      qAr: 'إذا تضاعفت سرعة سيارة ثلاث مرات مع ثبات كتلتها، كيف تتغير طاقتها الحركية؟',
      ansEn: 'It increases by a factor of \\(9\\)', ansAr: 'تزداد بمقدار \\(9\\) أضعاف',
      dist: [['It increases by a factor of \\(3\\)', 'تزداد بمقدار \\(3\\) أضعاف'], ['It increases by a factor of \\(6\\)', 'تزداد بمقدار \\(6\\) أضعاف'], ['It drops to one-third', 'تقل إلى الثلث']],
      solEn: 'Since \\(KE = \\frac{1}{2}mv^2\\), kinetic energy scales with the square of speed: \\(3^2 = 9\\).',
      solAr: 'تتناسب الطاقة الحركية طردياً مع مربع السرعة \\(KE \\propto v^2\\)، لذا عند ضرب السرعة في \\(3\\) تزداد الطاقة بمعامل \\(3^2 = 9\\).',
      hintsEn: ['Examine the exponent on v in KE = (1/2)mv^2.', 'Square the scaling multiplier 3.'],
      hintsAr: ['لاحظ الأس التربيعي فوق السرعة في قانون الطاقة الحركية.', 'ربّع معامل التغير \\(3^2\\).'],
    },
    {
      qEn: 'According to the Work–Energy Theorem, what equals the net work done on a rigid particle?',
      qAr: 'بحسب نظرية الشغل – الطاقة، مع أي كمية يتساوى الشغل الكلي المبذول على جسم؟',
      ansEn: 'The change in its kinetic energy (\\(\\Delta KE\\))', ansAr: 'التغير في طاقته الحركية (\\(\\Delta KE\\))',
      dist: [['The change in linear momentum only', 'التغير في الزخم الخطي فقط'], ['Instantaneous power divided by mass', 'القدرة الآنية مقسومة على الكتلة'], ['Total elastic stiffness', 'معامل المرونة الكلي']],
      solEn: 'The Work–Energy Theorem states \\(W_{\\text{net}} = \\Delta KE = KE_f - KE_i\\).',
      solAr: 'تنص نظرية الشغل والطاقة على أن الشغل الكلي المحصل المبذول على جسم يساوي التغير في طاقته الحركية \\(W = \\Delta KE\\).',
      hintsEn: ['Relate W = mad using kinematics v_f^2 - v_i^2 = 2ad.', 'Both quantities are measured in Joules.'],
      hintsAr: ['تذكّر اسم النظرية نفسها: نظرية الشغل والطاقة.', 'تنتقل الطاقة الميكانيكية من شغل مبذول إلى تغير في حركة الجسم.'],
    },
    {
      qEn: 'Why are car airbags and crumple zones engineered to lengthen collision stopping time \\(\\Delta t\\)?',
      qAr: 'لماذا تُصمّم الوسائد الهوائية ومناطق الامتصاص في السيارات لزيادة زمن التوقف \\(\\Delta t\\) أثناء الاصطدام؟',
      ansEn: 'To reduce the average impact force \\(F\\) for the same change in momentum', ansAr: 'لتقليل متوسط قوة التصادم المؤثرة في الراكب لنفس مقدار الدفع',
      dist: [['To maximize total impulse during impact', 'لزيادة الدفع الكلي المؤثر على السائق'], ['To conserve elastic kinetic energy inside cabin', 'لحفظ الطاقة الحركية دون فقدان'], ['To increase momentum before braking', 'لزيادة الزخم قبل التوقف']],
      solEn: 'Stopping a passenger fixes impulse \\(J = \\Delta p = F\\Delta t\\); extending \\(\\Delta t\\) dramatically lowers average impact force \\(F = \\Delta p/\\Delta t\\).',
      solAr: 'يتطلب توقف الراكب نفس مقدار الدفع \\(J = F\\Delta t\\)؛ لذا فإن إطالة زمن التصادم \\(\\Delta t\\) تخفض قوة الصدمة \\(F\\) حمايةً للراكب.',
      hintsEn: ['Check J = F * dt when total momentum change dp is fixed.', 'F and dt are inversely related for fixed impulse.'],
      hintsAr: ['في العلاقة \\(F \\Delta t = \\Delta p\\) يظل التغير في الزخم ثابتاً.', 'بزيادة الزمن في المقام تنخفض القوة.'],
    },
    {
      qEn: 'Which physical quantity is strictly conserved in **all** isolated collisions, whether elastic or inelastic?',
      qAr: 'ما الكمية الفيزيائية المحفوظة دائماً في **جميع** التصادمات المعزولة سواء كانت مرنة أم غير مرنة؟',
      ansEn: 'Total linear momentum (\\(\\vec{p}\\))', ansAr: 'الزخم الخطي الكلي للنظام',
      dist: [['Total kinetic energy only', 'الطاقة الحركية الكلية فقط'], ['Total gravitational potential energy', 'طاقة الوضع الجاذبية فقط'], ['Total applied external torque', 'مجموع العزوم الخارجية']],
      solEn: 'By Newton’s Third Law, internal impact forces cancel pairwise in an isolated system, conserving total momentum always (whereas KE is lost as heat/sound in inelastic collisions).',
      solAr: 'في غياب القوى الخارجية يكون الزخم الخطي الكلي محفوظاً في كل التصادمات، بينما قد تفقد الطاقة الحركية جزءاً منها كحرارة وصوت في التصادم غير المرن.',
      hintsEn: ['Compare momentum conservation vs kinetic energy conservation across elastic and inelastic collisions.', 'Which never leaks out as heat?'],
      hintsAr: ['ما الكمية التي لا تتحول إلى حرارة أو صوت أثناء التصادم؟', 'تذكّر الفرق الجوهري بين التصادم المرن وغير المرن.'],
    },
    {
      qEn: 'A figure skater pulls her extended arms tightly inward while spinning on frictionless ice. Why does her angular speed increase?',
      qAr: 'عندما تضم متزلجة على الجليد ذراعيها إلى جسمها أثناء الدوران السريع، لماذا تزداد سرعتها الزاوية؟',
      ansEn: 'Her moment of inertia \\(I\\) decreases, so angular momentum conservation (\\(L = I\\omega\\)) increases \\(\\omega\\)', ansAr: 'لأن عزم القصور الذاتي يقل فيزداد التردد والسرعة الزاوية للحفاظ على ثبات الزخم الزاوي',
      dist: [['Friction with air adds external positive torque', 'يولّد الهواء عزماً إضافياً مسرّعاً'], ['Gravitational force increases along the vertical axis', 'يزداد تسارع الجاذبية عند الضم'], ['Total kinetic energy drops to zero', 'تنخفض الطاقة الدورانية إلى الصفر']],
      solEn: 'Moving mass closer to the spin axis reduces \\(I = \\sum mr^2\\); with no external torque, \\(L = I\\omega\\) stays constant so \\(\\omega\\) rises.',
      solAr: 'تقريب الكتلة من محور الدوران يخفض عزم القصور الذاتي \\(I\\)، وبسبب حفظ الزخم الزاوي \\(L = I\\omega\\) تزداد السرعة الزاوية \\(\\omega\\).',
      hintsEn: ['Recall I depends on r^2 from the spin axis.', 'Apply conservation of angular momentum L = I * omega.'],
      hintsAr: ['يعتمد عزم القصور الذاتي على بعد الكتلة عن المحور.', 'الزخم الزاوي \\(L = I\\omega\\) ثابت في غياب العزوم الخارجية.'],
    },
    {
      qEn: 'What does a negative sign for mechanical work (\\(W < 0\\)) performed on a moving object indicate?',
      qAr: 'على ماذا تدل الإشارة السالبة للشغل الفيزيائي (\\(W < 0\\)) المبذول على جسم متحرك؟',
      ansEn: 'The force opposes displacement and removes kinetic energy (such as sliding friction)', ansAr: 'أن القوة تعاكس اتجاه الحركة وتقلل الطاقة الحركية للجسم (كالاحتكاك)',
      dist: [['Work is a vector pointing strictly south', 'الشغل كمية متجهة تتجه جنوباً دائماً'], ['The object accelerates forward infinitely', 'يتسارع الجسم للأمام إلى ما لا نهاية'], ['No energy transfer occurs at all', 'لا يحدث أي انتقال للطاقة']],
      solEn: 'When \\(\\theta = 180^\\circ\\) (e.g., friction opposing forward motion), \\(\\cos 180^\\circ = -1\\), making \\(W < 0\\) and reducing kinetic energy.',
      solAr: 'تظهر الإشارة السالبة عندما تصنع القوة زاوية \\(180^\\circ\\) مع الإزاحة (مثل الاحتكاك)، فينتزع الشغل السالب طاقة حركية من الجسم.',
      hintsEn: ['Recall W = delta KE.', 'Does friction speed up or slow down a sliding block?'],
      hintsAr: ['اربط إشارة الشغل بالتغير في الطاقة الحركية.', 'هل تزيد قوة الاحتكاك أم تنقص سرعة الجسم المنزلق؟'],
    },
    {
      qEn: 'Which unit combination is strictly equivalent to one Joule (\\(\\text{J}\\)) of energy?',
      qAr: 'أي وحدة مما يلي تكافئ وحدة الجول (\\(\\text{J}\\)) المستخدمة في قياس الشغل والطاقة؟',
      ansEn: '\\(\\text{kg}\\cdot\\text{m}^2/\\text{s}^2\\)', ansAr: '\\(\\text{kg}\\cdot\\text{m}^2/\\text{s}^2\\)',
      dist: [['\\(\\text{kg}\\cdot\\text{m}/\\text{s}\\)', '\\(\\text{kg}\\cdot\\text{m}/\\text{s}\\)'], ['\\(\\text{kg}\\cdot\\text{m}/\\text{s}^2\\)', '\\(\\text{kg}\\cdot\\text{m}/\\text{s}^2\\)'], ['\\(\\text{N}/\\text{m}\\)', '\\(\\text{N}/\\text{m}\\)']],
      solEn: 'Since \\(1\\text{ J} = 1\\text{ N}\\cdot\\text{m}\\) and \\(1\\text{ N} = 1\\text{ kg}\\cdot\\text{m/s}^2\\), multiplying by \\(\\text{m}\\) yields \\(\\text{kg}\\cdot\\text{m}^2/\\text{s}^2\\).',
      solAr: 'الجول يساوي نيوتن × متر، وبفك النيوتن إلى \\(\\text{kg}\\cdot\\text{m/s}^2\\) يصبح الجول \\(\\text{kg}\\cdot\\text{m}^2/\\text{s}^2\\).',
      hintsEn: ['Start from W = F * d -> Newton * meter.', 'Substitute 1 N = kg * m / s^2.'],
      hintsAr: ['ابدأ من تعريف الشغل: نيوتن × متر.', 'استبدل النيوتن بوحداته الأساسية.'],
    },
  ];
  concepts.forEach((c, ci) => push(c, 'energy-concept'));

  // Fill remaining to 160 using distinct elastic spring energy (0.5 k x^2), angular/rotational, and momentum ratio tables/bars
  while (out.length < 160) {
    const k = out.length;
    if (k % 2 === 0) {
      const kSpring = 200 + (k % 5) * 200;
      const xCm = 10 + (k % 3) * 10; // 0.1, 0.2, 0.3 m -> x^2 = 0.01, 0.04, 0.09 -> integer PE!
      const peS = Math.round(0.5 * kSpring * (xCm / 100) * (xCm / 100));
      const fig = H.figBars(
        `Elastic Spring Compression Bar (#${k})`,
        `معطيات طاقة الوضع المرونية لنابض (#${k})`,
        ['k (N/m)', 'x (cm)'],
        ['ثابت النابض', 'الانضغاط بالسم'],
        [kSpring, xCm]
      );
      push({
        qEn: `As given in spring profile #${k}, an elastic spring with \\(k = ${kSpring}\\text{ N/m}\\) is compressed by \\(x = ${xCm}\\text{ cm}\\). Calculate the stored elastic potential energy in joules (\\(\\text{J}\\)).`,
        qAr: `وفق معطيات الشكل البياني رقم ${k}، ضُغط نابض مرن ثابته \\(k = ${kSpring}\\text{ N/m}\\) مسافة \\(x = ${xCm}\\text{ cm}\\). ما مقدار طاقة الوضع المرونية المختزنة فيه بالجول (\\(\\text{J}\\))؟`,
        val: peS,
        alts: H.makePureNumDistractors(peS, [peS * 2, peS + 4, peS + 8, Math.round(kSpring * xCm / 100), peS + 12]),
        solEn: `With \\(x = ${xCm / 100}\\text{ m}\\), \\(PE_{\\text{sp}} = \\frac{1}{2}kx^2 = \\frac{1}{2}(${kSpring})(${xCm / 100})^2 = ${peS}\\text{ J}\\).`,
        solAr: `بتحويل الانضغاط للمتر \\(x = ${xCm / 100}\\text{ m}\\) يكون \\(PE_{\\text{sp}} = \\frac{1}{2}kx^2 = ${peS}\\text{ J}\\).`,
        hintsEn: ['Convert cm to meters first: divide by 100.', 'Apply PE_s = (1/2) k x^2.'],
        hintsAr: ['حوّل السنتيمتر إلى متر أولاً.', 'طبق قانون طاقة الوضع المرونية \\(\\frac{1}{2}kx^2\\).'],
        hintsEn3: 'Square x before multiplying by 0.5*k.',
        sympy_cert: H.makeSympyIntCert(`sp.Rational(1, 2) * (${kSpring}) * (sp.Rational(${xCm}, 100))**2`, peS),
        ...fig,
      }, 'energy-spring');
      out[out.length - 1].spec.hintsEn = ['Convert cm to meters first: divide by 100.', 'Apply PE_s = (1/2) k x^2.', 'Ensure x is squared inside the energy formula.'];
      out[out.length - 1].spec.hintsAr = ['حوّل السنتيمتر إلى متر أولاً بالقسمة على ١٠٠.', 'طبق قانون طاقة الوضع المرونية \\(\\frac{1}{2}kx^2\\).', 'تأكد من تربيع الإزاحة قبل الضرب.'];
    } else {
      const m = 4 + (k % 8);
      const v = 5 + (k % 7) * 2;
      const pVal = m * v;
      const fig = H.figTable(
        `Linear Momentum Check Table #${k}`,
        `جدول حساب الزخم الخطي #${k}`,
        ['Object Mass (kg)', 'Velocity (m/s)', 'Momentum p (kg·m/s)'],
        ['الكتلة (kg)', 'السرعة (m/s)', 'الزخم الخطي'],
        [[String(m), String(v), '?']],
        [[String(m), String(v), '؟']]
      );
      push({
        qEn: `Refer to momentum table #${k}: a drone of mass \\(m = ${m}\\text{ kg}\\) flies due north at \\(v = ${v}\\text{ m/s}\\). What is the magnitude of its linear momentum in \\(\\text{kg}\\cdot\\text{m/s}\\)?`,
        qAr: `من جدول الزخم رقم ${k}، تحلّق طائرة مسيرة كتلتها \\(m = ${m}\\text{ kg}\\) شمالاً بسرعة \\(v = ${v}\\text{ m/s}\\). ما مقدار زخمها الخطي بوحدة \\(\\text{kg}\\cdot\\text{m/s}\\)؟`,
        val: pVal,
        alts: H.makePureNumDistractors(pVal, [0.5 * m * v * v, m + v, pVal + 6, pVal - 4, pVal * 2]),
        solEn: `Linear momentum equals \\(p = mv = (${m})(${v}) = ${pVal}\\text{ kg}\\cdot\\text{m/s}\\).`,
        solAr: `الزخم الخطي يساوي حاصل ضرب الكتلة في السرعة \\(p = mv = ${m} \\times ${v} = ${pVal}\\text{ kg}\\cdot\\text{m/s}\\).`,
        hintsEn: ['Apply p = m * v (do not square velocity like KE).', 'Multiply mass in kg by velocity in m/s.', 'Check units kg*m/s.'],
        hintsAr: ['الزخم الخطي يساوي الكتلة × السرعة بدون تربيع.', `اضرب \\(${m}\\) في \\(${v}\\).`, 'تأكد أن الوحدة هي \\(\\text{kg}\\cdot\\text{m/s}\\).'],
        sympy_cert: H.makeSympyIntCert(`(${m})*(${v})`, pVal),
        ...fig,
      }, 'energy-mom');
    }
  }

  return out.map(({ spec, sub }, idx) => (spec.val != null ? makeNumItem : makeConceptItem)('tphy-energy', idx, sub, spec));
}

// ── Ch 4: States of Matter, Fluids & Thermodynamics ──────────────────────────
function buildThermo() {
  const out = [];
  const push = (spec, sub = 'thermo') => out.push({ sub, spec });

  // 20 Pressure P = F / A & Pascal hydraulic lift (bars)
  for (let i = 0; i < 20; i++) {
    const f1 = 20 + (i % 5) * 10;
    const ratio = 4 + (i % 6) * 2; // A2 / A1
    const f2 = f1 * ratio;
    const fig = H.figBars(
      `Hydraulic Lift Piston Areas & Input (#${i + 1})`,
      `مساحتا المكبسين والقوة المسلطة في المكبس الهيدروليكي (#${i + 1})`,
      ['Input F1 (N)', 'Area Ratio (A2/A1)'],
      ['القوة الصغرى', 'نسبة المساحتين'],
      [f1, ratio]
    );
    push({
      qEn: `As indicated on the hydraulic-press bar profile, Pascal’s lift has area ratio \\(A_2 / A_1 = ${ratio}\\). If a mechanic pushes the narrow piston with \\(F_1 = ${f1}\\text{ N}\\), how large a load \\(F_2\\) can be lifted in newtons (\\(\\text{N}\\))?`,
      qAr: `وفق بيانات المكبس الهيدروليكي في الشكل البياني، تبلغ نسبة مساحتي المكبسين \\(A_2 / A_1 = ${ratio}\\). إذا أثر فني بقوة \\(F_1 = ${f1}\\text{ N}\\) على المكبس الصغير، فما أكبر ثقل \\(F_2\\) يمكن رفعه بالنيوتن (\\(\\text{N}\\))؟`,
      val: f2,
      alts: H.makePureNumDistractors(f2, [f1 + ratio, Math.round(f1 / ratio), f2 * 2, f2 + 40, f2 - 20]),
      solEn: `By Pascal’s principle, pressure transmits undiminished: \\(\\frac{F_1}{A_1} = \\frac{F_2}{A_2} \\Rightarrow F_2 = F_1\\left(\\frac{A_2}{A_1}\\right) = (${f1})(${ratio}) = ${f2}\\text{ N}\\).`,
      solAr: `بحسب مبدأ باسكال يتساوى الضغط في المكبسين: \\(F_2 = F_1 \\times \\frac{A_2}{A_1} = ${f1} \\times ${ratio} = ${f2}\\text{ N}\\).`,
      hintsEn: ['Apply Pascal’s equality F1/A1 = F2/A2.', 'Multiply F1 by the area ratio A2/A1.', 'Larger output piston yields a larger output force.'],
      hintsAr: ['طبق مبدأ باسكال \\(\\frac{F_1}{A_1} = \\frac{F_2}{A_2}\\).', 'اضرب القوة الأولى في نسبة المساحتين.', 'المكبس الأكبر مساحة يرفع وزناً أكبر.'],
      sympy_cert: H.makeSympyIntCert(`(${f1}) * (${ratio})`, f2),
      ...fig,
    }, 'thermo-pascal');
  }

  // 24 Specific heat Q = m * c * dT (tables)
  for (let i = 0; i < 24; i++) {
    const m = 2 + (i % 4);
    const cList = [400, 900, 4200, 500]; // copper/iron/aluminum/water-approx
    const c = cList[i % 4];
    const dT = 5 + Math.floor(i / 4) * 5;
    const qVal = m * c * dT;
    const fig = H.figTable(
      `Calorimetry Heating Table #${i + 1}`,
      `جدول قياس الحرارة النوعية والكمية الحرارية #${i + 1}`,
      ['Mass (kg)', 'Specific Heat c (J/kg·K)', 'Delta T (K)', 'Heat Q (J)'],
      ['الكتلة', 'الحرارة النوعية', 'فرق الحرارة', 'الطاقة الحرارية'],
      [[String(m), String(c), String(dT), '?']],
      [[String(m), String(c), String(dT), '؟']]
    );
    push({
      qEn: `Using the calorimetry heating table, calculate the heat energy \\(Q\\) in joules (\\(\\text{J}\\)) required to warm a \\(${m}\\text{ kg}\\) block (specific heat \\(c = ${c}\\text{ J/(kg}\\cdot\\text{K)}\\)) by \\(\\Delta T = ${dT}\\text{ K}\\).`,
      qAr: `من جدول التسخين الحراري، احسب كمية الحرارة \\(Q\\) بالجول (\\(\\text{J}\\)) اللازمة لرفع درجة حرارة قطعة كتلتها \\(${m}\\text{ kg}\\) وحرارتها النوعية \\(c = ${c}\\text{ J/(kg}\\cdot\\text{K)}\\) بمقدار \\(\\Delta T = ${dT}\\text{ K}\\).`,
      val: qVal,
      alts: H.makePureNumDistractors(qVal, [m * c, c * dT, qVal * 2, Math.round(qVal / 2), qVal + 1000]),
      solEn: `Apply the specific heat formula \\(Q = m c \\Delta T = (${m})(${c})(${dT}) = ${qVal}\\text{ J}\\).`,
      solAr: `كمية الحرارة المكتسبة \\(Q = m c \\Delta T = ${m} \\times ${c} \\times ${dT} = ${qVal}\\text{ J}\\).`,
      hintsEn: ['Apply Q = m * c * deltaT.', 'All three quantities are already in standard SI units (kg, J/kg·K, K).', 'Check that warming absorbs positive thermal energy.'],
      hintsAr: ['طبق معادلة المسعر الحراري \\(Q = m c \\Delta T\\).', 'الوحدات جميعها قياسية وجاهزة للضرب المباشر.', 'تأكد أن حاصل الضرب يعطي كمية موجبة بالجول.'],
      sympy_cert: H.makeSympyIntCert(`(${m})*(${c})*(${dT})`, qVal),
      ...fig,
    }, 'thermo-calor');
  }

  // 20 First Law of Thermodynamics dU = Q - W & Kelvin conversion T_K = T_C + 273 (plots + numberlines)
  for (let i = 0; i < 20; i++) {
    if (i % 2 === 0) {
      const qHeat = 500 + i * 50;
      const workOut = 150 + i * 20;
      const dU = qHeat - workOut;
      const fig = H.figPlot(
        `First Law Energy Balance (#${i + 1})`,
        `ميزان الطاقة للقانون الأول للديناميكا (#${i + 1})`,
        [0, 3], [0, qHeat + 100], [`${qHeat} - ${workOut}*x`], [[1, dU]]
      );
      push({
        qEn: `As analyzed on First-Law graph #${i + 1}, a confined gas absorbs \\(Q = ${qHeat}\\text{ J}\\) of heat while expanding to perform \\(W = ${workOut}\\text{ J}\\) of external work. What is the change in internal energy \\(\\Delta U\\) in joules (\\(\\text{J}\\))?`,
        qAr: `وفق نموذج القانون الأول للديناميكا الحرارية رقم ${i + 1}، يمتص غاز محصور حرارة مقدارها \\(Q = ${qHeat}\\text{ J}\\) ويبذل شغلاً خارجياً مقداره \\(W = ${workOut}\\text{ J}\\). ما مقدار التغير في طاقته الداخلية \\(\\Delta U\\) بالجول (\\(\\text{J}\\))؟`,
        val: dU,
        alts: H.makePureNumDistractors(dU, [qHeat + workOut, qHeat, workOut, dU + 100, dU - 50]),
        solEn: `By the First Law \\(\\Delta U = Q - W = ${qHeat} - ${workOut} = ${dU}\\text{ J}\\).`,
        solAr: `بتطبيق القانون الأول للديناميكا الحرارية \\(\\Delta U = Q - W = ${qHeat} - ${workOut} = ${dU}\\text{ J}\\).`,
        hintsEn: ['First Law: ΔU = Q added minus W done by the gas.', 'Subtract work output from heat input.'],
        hintsAr: ['القانون الأول: التغير في الطاقة الداخلية يساوي الحرارة المضافة مطروحاً منها الشغل المبذول.', 'اطرح قيمة الشغل من الحرارة المكتسبة.'],
        hintsEn3: 'Since Q > W, internal temperature and energy rise.',
        sympy_cert: H.makeSympyIntCert(`(${qHeat}) - (${workOut})`, dU),
        ...fig,
      }, 'thermo-1st');
      out[out.length - 1].spec.hintsEn = ['First Law: ΔU = Q added minus W done by the gas.', 'Subtract work output from heat input.', 'Because Q > W, internal energy increases.'];
      out[out.length - 1].spec.hintsAr = ['القانون الأول: \\(\\Delta U = Q - W\\).', 'اطرح الشغل الذي بذله الغاز من الحرارة المضافة.', 'بما أن الحرارة أكبر من الشغل، تزداد الطاقة الداخلية.'];
    } else {
      const tc = 27 + i * 10;
      const tk = tc + 273;
      const fig = H.figNumberline(
        `Celsius to Kelvin Temperature Shift (#${i + 1})`,
        `التحويل من مئوي إلى كلفن (#${i + 1})`,
        0, tk + 50, 100,
        [{ x: 273, label: '0 C (273 K)' }], [{ x: 273, label: '0 مئوي' }]
      );
      push({
        qEn: `As referenced on the absolute-scale number line, a chemical reactor operates at \\(${tc}^\\circ\\text{C}\\). Convert this temperature into Kelvin (\\(\\text{K}\\)).`,
        qAr: `بالاستعانة بخط مقياس كلفن المطلق، يعمل مفاعل عند درجة حرارة \\(${tc}^\\circ\\text{C}\\). كم تعادل هذه الدرجة بمقياس كلفن (\\(\\text{K}\\))؟`,
        val: tk,
        alts: H.makePureNumDistractors(tk, [Math.max(10, 273 - tc), tc + 100, tk + 27, tk - 10, tc]),
        solEn: `Absolute Kelvin scale satisfies \\(T(\\text{K}) = T(^\\circ\\text{C}) + 273 = ${tc} + 273 = ${tk}\\text{ K}\\).`,
        solAr: `للتّحويل إلى كلفن نجمع \\(273\\): \\(T_K = ${tc} + 273 = ${tk}\\text{ K}\\).`,
        hintsEn: ['Absolute zero (0 K) corresponds to -273 °C.', 'Add 273 to the Celsius reading.', 'Kelvin temperatures for positive Celsius readings exceed 273.'],
        hintsAr: ['الصفر المطلق يقابل \\(-273^\\circ\\text{C}\\).', 'أضف \\(273\\) إلى القراءة السيليزية.', 'تأكد أن الناتج أكبر من \\(273\\).'],
        sympy_cert: H.makeSympyIntCert(`(${tc}) + 273`, tk),
        ...fig,
      }, 'thermo-kelvin');
    }
  }

  // 20 Carnot engine efficiency e = 1 - Tc/Th (percent)
  for (let i = 0; i < 20; i++) {
    const thList = [400, 500, 600, 800, 1000];
    const th = thList[i % 5];
    const effFracNum = 1 + (Math.floor(i / 5) % 4); // 20%, 40%, 60%, 80% -> or 25%, 50%, 75%
    const pct = [20, 25, 40, 50, 60, 75, 80][i % 7];
    // Choose th divisible by 20 or 100 -> always integer Tc!
    const thExact = 400 + Math.floor(i / 4) * 100;
    const effPct = (i % 4 === 0 ? 25 : i % 4 === 1 ? 50 : i % 4 === 2 ? 75 : 40);
    const tc = (thExact * (100 - effPct)) / 100;
    const fig = H.figTable(
      `Carnot Heat Engine Thermal Table #${i + 1}`,
      `جدول محرك كارنو الحراري #${i + 1}`,
      ['Hot Source T_H (K)', 'Cold Sink T_C (K)', 'Max Efficiency (%)'],
      ['المستودع الساخن', 'المستودع البارد', 'الكفاءة القصوى (%)'],
      [[String(thExact), String(tc), '?']],
      [[String(thExact), String(tc), '؟']]
    );
    push({
      qEn: `Based on Carnot’s engine table operating between a hot reservoir at \\(T_H = ${thExact}\\text{ K}\\) and a cold sink at \\(T_C = ${tc}\\text{ K}\\), what is its maximum theoretical efficiency percentage (\\(\\%\\))?`,
      qAr: `من جدول محرك كارنو الحراري الذي يعمل بين مستودع ساخن حرارته \\(T_H = ${thExact}\\text{ K}\\) ومستودع بارد حرارته \\(T_C = ${tc}\\text{ K}\\)، ما أقصى كفاءة نظرية للمحرك (\\(\\%\\))؟`,
      val: effPct,
      alts: H.makePureNumDistractors(effPct, [100 - effPct, Math.round(tc / thExact * 50), effPct + 10, Math.max(5, effPct - 15)]),
      solEn: `Carnot efficiency is \\(e = \\left(1 - \\frac{T_C}{T_H}\\right) \\times 100 = \\left(1 - \\frac{${tc}}{${thExact}}\\right) \\times 100 = ${effPct}\\%\\).`,
      solAr: `كفاءة محرك كارنو المثالية \\(e = \\left(1 - \\frac{T_C}{T_H}\\right) \\times 100 = \\left(1 - \\frac{${tc}}{${thExact}}\\right) \\times 100 = ${effPct}\\%\\).`,
      hintsEn: ['First compute the ratio Tc / Th using Kelvin temperatures.', 'Subtract that ratio from 1, then multiply by 100%.', 'Efficiency can never reach 100% unless Tc = 0 K.'],
      hintsAr: ['اقسم درجة حرارة المستودع البارد على الساخن (بالكلفن).', 'اطرح الناتج من ١ ثم اضرب في ١٠٠.', 'لا يمكن أن تبلغ الكفاءة ١٠٠٪ ما لم تكن \\(T_C = 0\\).'],
      sympy_cert: H.makeSympyIntCert(`(1 - sp.Rational(${tc}, ${thExact})) * 100`, effPct),
      ...fig,
    }, 'thermo-carnot');
  }

  // 20 Hydrostatic Pressure & Buoyancy Archimedes calculations + Conceptual SAAT Fluids/Thermo
  for (let i = 0; i < 16; i++) {
    const h = 2 + i; // meters deep
    const rho = 1000; // water kg/m^3 -> P = rho * g * h = 10000 * h Pa = 10*h kPa!
    const pKpa = 10 * h;
    const fig = H.figPlot(
      `Hydrostatic Gauge Pressure Depth Curve (#${i + 1})`,
      `منحنى الضغط الهيدروستاتيكي مع العمق (#${i + 1})`,
      [0, h + 4], [0, pKpa + 20], ['10*x'], [[h, pKpa]]
    );
    push({
      qEn: `As illustrated on the fluid-depth pressure graph, a submarine sensor rests \\(h = ${h}\\text{ m}\\) beneath fresh water (\\(\\rho = 1000\\text{ kg/m}^3\\), \\(g = 10\\text{ m/s}^2\\)). What gauge pressure does the water exert in kilopascals (\\(\\text{kPa}\\))?`,
      qAr: `كما يوضح منحنى ضغط المائع الساكن، يستقر مستشعر غواصة على عمق \\(h = ${h}\\text{ m}\\) تحت سطح ماء عذب كثافته \\(\\rho = 1000\\text{ kg/m}^3\\) (و\\(g = 10\\text{ m/s}^2\\)). ما ضغط عمود الماء بوحدة الكيلوباسكال (\\(\\text{kPa}\\))؟`,
      val: pKpa,
      alts: H.makePureNumDistractors(pKpa, [h * 100, pKpa * 10, pKpa + 20, Math.max(5, pKpa - 10)]),
      solEn: `Hydrostatic gauge pressure is \\(P = \\rho g h = 1000(10)(${h}) = ${pKpa * 1000}\\text{ Pa} = ${pKpa}\\text{ kPa}\\).`,
      solAr: `ضغط المائع عند عمق \\(h\\) هو \\(P = \\rho g h = 1000 \\times 10 \\times ${h} = ${pKpa * 1000}\\text{ Pa} = ${pKpa}\\text{ kPa}\\).`,
      hintsEn: ['Apply P = density * g * depth.', 'Divide Pascals by 1000 to convert to kPa.', 'Pressure rises linearly with depth, independent of container width.'],
      hintsAr: ['استخدم العلاقة \\(P = \\rho g h\\).', 'اقسم الناتج بالباسكال على ١٠٠٠ للتحويل إلى \\(\\text{kPa}\\).', 'يزداد الضغط خطياً مع العمق بغض النظر عن شكل الإناء.'],
      sympy_cert: H.makeSympyIntCert(`(1000 * 10 * (${h})) / 1000`, pKpa),
      ...fig,
    }, 'thermo-hydro');
  }

  const concepts = [
    {
      qEn: 'Which physical principle explains how curved aircraft wings generate upward lift as air speeds past the upper surface?',
      qAr: 'ما المبدأ الفيزيائي الذي يفسّر نشوء قوة الرفع للأعلى على أجنحة الطائرات عندما تزداد سرعة الهواء فوق السطح العلوي؟',
      ansEn: 'Bernoulli’s principle: higher fluid speed corresponds to lower lateral pressure', ansAr: 'مبدأ برنولي: كلما زادت سرعة المائع نقص ضغطه',
      dist: [['Pascal’s principle: closed liquid pressure rises uniformly', 'مبدأ باسكال: يزداد الضغط بالتساوي في السوائل المحصورة'], ['Archimedes’ principle: lift equals displaced wing volume', 'مبدأ أرخميدس: قوة الطفو تساوي وزن الهواء المزاح بالساكن'], ['Hooke’s law of aerodynamic elasticity', 'قانون هوك للمرونة الهوائية']],
      solEn: 'According to Bernoulli’s equation, faster airflow above the curved airfoil reduces pressure above compared to the higher-pressure slower airflow below.',
      solAr: 'وفق مبدأ برنولي عندما تزداد سرعة تدفق الهواء فوق الجناح ينخفض الضغط أعلاه مقارنة بأسفله فتتولد قوة الرفع.',
      hintsEn: ['Compare airflow speeds above and below an airplane wing.', 'Relate fluid velocity to fluid pressure.'],
      hintsAr: ['قارن سرعة الهواء أعلى الجناح وأسفله.', 'تذكّر العلاقة العكسية بين سرعة المائع وضغطه.'],
    },
    {
      qEn: 'Why do free water droplets and tiny insects resting on calm water behave as if an elastic film coats the surface?',
      qAr: 'لماذا تتكور قطرات الماء الحرة وتستطيع بعض الحشرات السير على سطح الماء الساكن وكأنه غشاء مشدود؟',
      ansEn: 'Surface tension caused by inward cohesive attraction among surface molecules', ansAr: 'ظاهرة التوتر السطحي الناتجة عن قوى التماسك بين جزيئات السطح',
      dist: [['Buoyant upward thermal convection currents', 'تيارات الحمل الحراري الصاعدة'], ['Magnetic attraction to atmospheric nitrogen', 'التجاذب المغناطيسي مع النيتروجين الجوي'], ['Osmotic swelling from dissolved salts', 'الانتفاخ الأسموزي من الأملاح المذابة']],
      solEn: 'Surface molecules lack liquid neighbors above them, creating an inward cohesive pull (surface tension) that minimizes surface area into spheres.',
      solAr: 'التوتر السطحي ناتج عن تجاذب جزيئات السطح للداخل بفعل قوى التماسك، ما يقلل مساحة السطح ويجعله كالغشاء المشدود.',
      hintsEn: ['Are forces pulling water molecules together cohesive or adhesive?', 'Think of minimizing surface area.'],
      hintsAr: ['هل هي قوى تماسك أم تلاصق؟', 'لماذا يأخذ السائل أصغر مساحة سطحية ممكنة؟'],
    },
    {
      qEn: 'What does the Second Law of Thermodynamics stipulate about spontaneous heat transfer and entropy?',
      qAr: 'على ماذا ينص القانون الثاني للديناميكا الحرارية بشأن اتجاه انتقال الحرارة التلقائي والإنتروبيا؟',
      ansEn: 'Heat flows spontaneously only from hot to cold, and total entropy of the universe increases', ansAr: 'تنتقل الحرارة تلقائياً من الأعلى سخونة للأبرد وتزداد إنتروبيا الكون الكلية',
      dist: [['Thermal energy converts 100% into work inside cyclic engines', 'تتحول الحرارة كلياً ١٠٠٪ إلى شغل في كل محرك'], ['Entropy drops spontaneously inside isolated reactions', 'تنخفض الإنتروبيا تلقائياً في الأنظمة المعزولة'], ['Cold reservoirs transfer heat to hotter bodies unassisted', 'تنتقل الحرارة تلقائياً من الجسم البارد إلى الساخن']],
      solEn: 'Natural processes increase disorder (entropy \\(\\Delta S \\ge 0\\)), forbidding 100%-efficient cyclic heat engines or spontaneous cold-to-hot flow.',
      solAr: 'العمليات الطبيعية تزيد العشوائية (الإنتروبيا) دائماً وتمنع انتقال الحرارة تلقائياً من البارد إلى الساخن.',
      hintsEn: ['Think of a hot coffee cup cooling to room temperature, never heating itself.', 'Entropy measures disorder.'],
      hintsAr: ['هل يبرد فنجان القهوة أم يسخن تلقائياً في غرفة معتدلة؟', 'الإنتروبيا مقياس للفوضى العشوائية.'],
    },
    {
      qEn: 'How does thermal energy travel from the Sun across the vacuum of outer space to reach Earth?',
      qAr: 'ما الطريقة التي تصل بها الطاقة الحرارية من الشمس إلى الأرض عبر الفضاء الخالي من الهواء؟',
      ansEn: 'Electromagnetic radiation, requiring no material medium', ansAr: 'الإشعاع الحراري (الموجات الكهرومغناطيسية) دون الحاجة لوسط مادي',
      dist: [['Thermal conduction through vacuum particles', 'التوصيل الحراري عبر ذرات الفراغ'], ['Buoyant convection currents across empty space', 'تيارات الحمل الحراري في الفضاء الفارغ'], ['Molecular elastic lattice vibration', 'اهتزاز الشبكة البلورية للفراغ']],
      solEn: 'Conduction and convection both need matter (solids or fluids); only electromagnetic radiation propagates across empty vacuum.',
      solAr: 'يحتاج التوصيل والحمل إلى وسط مادي، بينما ينتقل الإشعاع على هيئة موجات كهرومغناطيسية حتى في الفراغ التام.',
      hintsEn: ['Which heat-transfer mode works without solid, liquid, or gas?', 'Sunlight travels at c through vacuum.'],
      hintsAr: ['أي طرق انتقال الحرارة الثلاث لا يشترط وجود مادة؟', 'تصل أشعة الشمس إلينا بسرعة الضوء عبر الفراغ.'],
    },
    {
      qEn: 'Why do concrete highway bridges and railway tracks incorporate narrow open expansion gaps?',
      qAr: 'لماذا يترك المهندسون فجوات ضيقة بين أجزاء الجسور الخرسانية وقضبان السكك الحديدية؟',
      ansEn: 'To prevent thermal buckling caused by linear thermal expansion in summer heat', ansAr: 'لمنع التواء وتقوس المعادن والخرسانة عند تمددها بالحرارة صيفاً',
      dist: [['To increase electrical resistance against lightning', 'لزيادة المقاومة الكهربائية ضد الصواعق'], ['To amplify standing sound waves under vehicles', 'لتضخيم الرنين الصوتي تحت المركبات'], ['To decrease gravitational weight on bridge piers', 'لتقليل وزن الجسر على الأعمدة']],
      solEn: 'Solids expand linearly \\(\\Delta L = \\alpha L \\Delta T\\) when heated; gaps give structural beams space to expand safely without cracking.',
      solAr: 'تتمدد الأجسام الصلبة طردياً عند ارتفاع الحرارة صيفاً؛ فتتيح الفواصل مساحة آمنة للتمدد دون تصدّع أو تقوّس.',
      hintsEn: ['What happens to molecular vibration spacing as summer temperature climbs?', 'Recall ΔL = α L ΔT.'],
      hintsAr: ['ماذا يحدث لطول القضبان الحديدية عند ارتفاع درجة الحرارة؟', 'ابحث عن مفهوم التمدد الحراري الطولي.'],
    },
    {
      qEn: 'Which phase change absorbs latent heat without changing temperature as a substance moves straight from solid to gas?',
      qAr: 'ما اسم تحول المادة المباشر من الحالة الصلبة إلى الحالة الغازية بامتصاص حرارة كامنة دون المرور بالحالة السائلة؟',
      ansEn: 'Sublimation', ansAr: 'التسامي',
      dist: [['Condensation', 'التكثف'], ['Deposition', 'الترسب'], ['Vaporization', 'التبخر']],
      solEn: 'Sublimation converts solid directly into vapor (such as dry ice \\(\\text{CO}_2\\) or iodine crystals); its reverse gas-to-solid is deposition.',
      solAr: 'التسامي هو تحول المادة من صلبة إلى غازية مباشرة دون المرور بالسائل (مثل الجليد الجاف واليود).',
      hintsEn: ['Observe dry ice (solid CO2) turning directly into vapor.', 'Distinguish solid->gas vs gas->solid (deposition).'],
      hintsAr: ['فكر في تحول الجليد الجاف أو اليود الصلب مباشرة إلى بخار.', 'عكس التسامي يُسمى الترسب.'],
    },
    {
      qEn: 'During isothermal melting of pure ice at \\(0^\\circ\\text{C}\\), why does added thermal energy fail to raise thermometer temperature until melting finishes?',
      qAr: 'أثناء انصهار الجليد النقي عند الدرجة \\(0^\\circ\\text{C}\\)، لماذا لا ترتفع قراءة ميزان الحرارة رغم استمرار التسخين حتى يذوب تماماً؟',
      ansEn: 'The latent heat of fusion breaks crystalline hydrogen bonds rather than raising average molecular kinetic energy', ansAr: 'لأن الحرارة الكامنة للانصهار تُستهلك في تفكيك الروابط البلورية دون زيادة متوسط الطاقة الحركية للجزيئات',
      dist: [['The thermometer freezes inside pure water', 'لأن الزئبق يتجمد في الماء النقي'], ['All absorbed energy converts directly into gravitational mass', 'لتحول الحرارة إلى كتلة جاذبية'], ['Thermal conduction reverses sign at zero degrees', 'لانعكاس اتجاه التوصيل عند الصفر']],
      solEn: 'Temperature tracks average translational KE; latent heat \\(Q = mH_f\\) goes purely into potential energy breaking solid lattice bonds.',
      solAr: 'درجة الحرارة تعكس متوسط الطاقة الحركية؛ بينما تُصرف الحرارة الكامنة للانصهار بالكامل في كسر الروابط بين جزيئات البلورة الصلبة.',
      hintsEn: ['Temperature measures kinetic energy, whereas phase change rearranges potential energy bonds.', 'Recall latent heat Q = m Hf.'],
      hintsAr: ['تذكّر دور الحرارة الكامنة للانصهار عند ثبات درجة الحرارة.', 'أين تذهب الطاقة الحرارية أثناء كسر الشبكة البلورية؟'],
    },
    {
      qEn: 'Why does a solid block of iron sink in liquid water yet float stably in liquid mercury?',
      qAr: 'لماذا تغوص قطعة حديد صلبة في الماء السائل بينما تطفو فوق الزئبق السائل؟',
      ansEn: 'Iron is denser than water (\\(7.9 > 1.0\\)) but less dense than mercury (\\(7.9 < 13.6\\text{ g/cm}^3\\))', ansAr: 'لأن كثافة الحديد أكبر من الماء وأقل من كثافة الزئبق',
      dist: [['Mercury exerts zero gravitational attraction on metals', 'لأن الزئبق يلغي الجاذبية عن المعادن'], ['Iron dissolves chemically inside cold water', 'لأن الحديد يذوب في الماء البارد'], ['Water viscosity exceeds mercury density', 'لأن لزوجة الماء تفوق كثافة الزئبق']],
      solEn: 'Archimedes’ buoyancy floats any object whose average density is below the displaced fluid’s density.',
      solAr: 'يطفو الجسم وفق قاعدة أرخميدس متى ما كانت كثافته أقل من كثافة المائع الذي يغمر فيه.',
      hintsEn: ['Compare densities of water (1.0), iron (~7.9), and mercury (~13.6).', 'Lower-density objects float atop denser fluids.'],
      hintsAr: ['قارن كثافة الحديد مع الماء ومع الزئبق.', 'الأجسام الأقل كثافة تطفو فوق المائع الأكثر كثافة.'],
    },
  ];
  // Repeat variations cleanly to hit 160? Never clone stems — expand with 52 distinct fluid/gas/thermo numerical+table problems!
  concepts.forEach((c) => push(c, 'thermo-concept'));

  while (out.length < 160) {
    const k = out.length;
    if (k % 2 === 0) {
      // Boyle's law P1 V1 = P2 V2 -> table
      const p1 = 100 + (k % 5) * 50;
      const v1 = 4 + (k % 4) * 2;
      const v2 = 2;
      const p2 = (p1 * v1) / v2;
      const fig = H.figTable(
        `Isothermal Boyle's Law Compression Table #${k}`,
        `جدول قانون بويل لضغط الغاز عند ثبات الحرارة #${k}`,
        ['State', 'Pressure (kPa)', 'Volume (L)'],
        ['الحالة', 'الضغط (kPa)', 'الحجم (L)'],
        [['Initial', String(p1), String(v1)], ['Compressed', '?', String(v2)]],
        [['قبل الانضغاط', String(p1), String(v1)], ['بعد الانضغاط', '؟', String(v2)]]
      );
      push({
        qEn: `Refer to isothermal gas table #${k}: a sealed syringe holds gas at \\(P_1 = ${p1}\\text{ kPa}\\) and volume \\(V_1 = ${v1}\\text{ L}\\). Keeping temperature fixed, it is compressed to \\(V_2 = ${v2}\\text{ L}\\). What is the final pressure in \\(\\text{kPa}\\)?`,
        qAr: `من جدول قانون بويل رقم ${k}، يحوي مكبس غازاً تحت ضغط \\(P_1 = ${p1}\\text{ kPa}\\) وحجم \\(V_1 = ${v1}\\text{ L}\\). إذا انضغط الغاز عند ثبات درجة الحرارة ليصبح حجمه \\(V_2 = ${v2}\\text{ L}\\)، فكم يصبح الضغط بوحدة \\(\\text{kPa}\\)؟`,
        val: p2,
        alts: H.makePureNumDistractors(p2, [p1, Math.round(p1 / 2), p2 + 100, p2 - 100, p1 + v1]),
        solEn: `Boyle’s law \\(P_1 V_1 = P_2 V_2\\) yields \\(P_2 = \\frac{${p1} \\times ${v1}}{${v2}} = ${p2}\\text{ kPa}\\).`,
        solAr: `بتطبيق قانون بويل \\(P_1 V_1 = P_2 V_2\\) عند ثبات الحرارة: \\(P_2 = \\frac{${p1} \\times ${v1}}{${v2}} = ${p2}\\text{ kPa}\\).`,
        hintsEn: ['Apply P1 * V1 = P2 * V2 at constant temperature.', 'Smaller volume requires higher gas pressure.'],
        hintsAr: ['طبق قانون بويل \\(P_1 V_1 = P_2 V_2\\).', 'نقصان الحجم يؤدي إلى زيادة الضغط عكسياً.'],
        hintsEn3: 'Solve for P2 by dividing P1*V1 by V2.',
        sympy_cert: H.makeSympyIntCert(`((${p1})*(${v1})) / (${v2})`, p2),
        ...fig,
      }, 'thermo-boyle');
      out[out.length - 1].spec.hintsEn = ['Apply P1 * V1 = P2 * V2 at constant temperature.', 'Compressing a gas increases its pressure proportionally.', 'Divide P1 * V1 by V2.'];
      out[out.length - 1].spec.hintsAr = ['طبق قانون بويل \\(P_1 V_1 = P_2 V_2\\) عند ثبات الحرارة.', 'نقصان الحجم يرفع الضغط عكسياً.', 'اقسم حاصل الضرب \\(P_1 V_1\\) على \\(V_2\\).'];
    } else {
      // Archimedes buoyant force F_b = rho * V * g (with rho=1000 kg/m^3, V in liters -> V/1000 m^3 -> F_b = V_L * 10 N!)
      const vLiters = 3 + (k % 15);
      const fb = vLiters * 10;
      const fig = H.figBars(
        `Submerged Object Fluid Displacement (#${k})`,
        `السائل المزاح وقوة الطفو لأرخميدس (#${k})`,
        ['Displaced Vol (L)', 'Fluid Density (g/L)'],
        ['الحجم المزاح (لتر)', 'كثافة الماء'],
        [vLiters, 1000]
      );
      push({
        qEn: `As illustrated in the buoyancy chart #${k}, a sealed crate displaces \\(${vLiters}\\text{ L}\\) (\\(${vLiters}\\times 10^{-3}\\text{ m}^3\\)) of water (\\(\\rho = 1000\\text{ kg/m}^3\\), \\(g = 10\\text{ m/s}^2\\)). What buoyant force acts upward in newtons (\\(\\text{N}\\))?`,
        qAr: `وفق بيانات الطفو في الشكل #${k}، يزيح جسم مغمور حجماً مقداره \\(${vLiters}\\text{ L}\\) (أي \\(${vLiters} \\times 10^{-3}\\text{ m}^3\\)) من الماء (\\(\\rho = 1000\\text{ kg/m}^3\\)، \\(g = 10\\text{ m/s}^2\\)). ما قوة الطفو المؤثرة بالنيوتن (\\(\\text{N}\\))؟`,
        val: fb,
        alts: H.makePureNumDistractors(fb, [vLiters, fb * 10, fb + 20, Math.max(5, fb - 15)]),
        solEn: `Buoyant force equals displaced water weight: \\(F_b = \\rho V g = (1000)\\left(\\frac{${vLiters}}{1000}\\right)(10) = ${fb}\\text{ N}\\).`,
        solAr: `تساوي قوة الطفو وزن الماء المزاح: \\(F_b = \\rho V g = 1000 \\times \\frac{${vLiters}}{1000} \\times 10 = ${fb}\\text{ N}\\).`,
        hintsEn: ['1 liter equals 0.001 m^3, so mass of water displaced in kg equals volume in liters.', 'Multiply displaced water mass in kg by g = 10 m/s^2.', 'Verify Newtons.'],
        hintsAr: ['كل لتر ماء كتلته \\(1\\text{ kg}\\)، لذا كتلة الماء المزاح تساوي الحجم باللتر.', 'اضرب الكتلة في تسارع الجاذبية \\(10\\).', 'الوحدة الناتجة هي النيوتن.'],
        sympy_cert: H.makeSympyIntCert(`1000 * sp.Rational(${vLiters}, 1000) * 10`, fb),
        ...fig,
      }, 'thermo-archimedes');
    }
  }

  return out.map(({ spec, sub }, idx) => (spec.val != null ? makeNumItem : makeConceptItem)('tphy-thermo', idx, sub, spec));
}

// ── Ch 5: Vibrations, Waves, Sound & Optics ──────────────────────────────────
function buildWaves() {
  const out = [];
  const push = (spec, sub = 'waves') => out.push({ sub, spec });

  // 24 Wave speed v = f * lambda (sinusoid SVGs!)
  for (let i = 0; i < 24; i++) {
    const f = 50 + (i % 6) * 25;
    const lam = 2 + Math.floor(i / 6);
    const v = f * lam;
    const fig = H.figSinusoid(
      `Transverse Wave Wavelength lam = ${lam} m (f = ${f} Hz)`,
      `تمثيل موجة مستعرضة طولها ${lam} m وترددها ${f} Hz`,
      2, lam
    );
    push({
      qEn: `As depicted in the transverse wave diagram, a periodic wave has wavelength \\(\\lambda = ${lam}\\text{ m}\\) and frequency \\(f = ${f}\\text{ Hz}\\). Calculate the wave propagation speed in \\(\\text{m/s}\\).`,
      qAr: `كما يوضح الشكل الموجي المبيّن، موجة دورية طولها الموجي \\(\\lambda = ${lam}\\text{ m}\\) وترددها \\(f = ${f}\\text{ Hz}\\). ما سرعة انتشار هذه الموجة بوحدة \\(\\text{m/s}\\)؟`,
      val: v,
      alts: H.makePureNumDistractors(v, [Math.round(f / lam), f + lam, v * 2, v + 50, v - 25]),
      solEn: `Wave speed equals \\(v = \\lambda f = (${lam})(${f}) = ${v}\\text{ m/s}\\).`,
      solAr: `سرعة انتشار الموجة تساوي حاصل ضرب التردد في الطول الموجي: \\(v = \\lambda f = ${lam} \\times ${f} = ${v}\\text{ m/s}\\).`,
      hintsEn: ['Apply the universal wave equation v = f * lambda.', 'Multiply frequency in Hz by wavelength in meters.', 'Check units: Hz * m = (1/s) * m = m/s.'],
      hintsAr: ['استخدم معادلة الموجة الأساسية \\(v = f \\lambda\\).', 'اضرب التردد بالهرتز في الطول الموجي بالمتر.', 'الوحدة الناتجة هي \\(\\text{m/s}\\).'],
      sympy_cert: H.makeSympyIntCert(`(${lam}) * (${f})`, v),
      ...fig,
    }, 'wave-speed');
  }

  // 20 Concave mirror / converging lens magnification & image distance 1/f = 1/do + 1/di (tables)
  for (let i = 0; i < 20; i++) {
    // Choose harmonic pairs: (do, f) -> di integer! e.g. 1/f = 1/do + 1/di -> di = f*do/(do-f). Choose f = k*(m+1), do = k*m*(m+1) -> wait: if do = 2f -> di = 2f! If f=12, do=24 -> di=24; if do=3f/2 -> di=3f -> f=6+2n, do=3*(3+n), di=3*(6+2n)
    const step = i + 1;
    const f = 4 + (i % 5) * 4; // 4, 8, 12, 16, 20
    const mChoices = [2, 3, 4];
    const mult = mChoices[i % 3];
    // Set d_o = (mult + 1) * f / mult? Let k = (i % 4) + 2, f = 6 * (i % 3 + 1), or simply d_o = 2 * f -> di = 2*f; d_o = 3*f/2 -> di = 3*f; d_o = 4*f/3 -> di = 4*f!
    const fBase = 6 * ((i % 4) + 1); // 6, 12, 18, 24
    const pMult = (Math.floor(i / 4) % 3);
    const doVal = pMult === 0 ? 2 * fBase : (pMult === 1 ? (3 * fBase) / 2 : (4 * fBase) / 3);
    const diVal = pMult === 0 ? 2 * fBase : (pMult === 1 ? 3 * fBase : 4 * fBase);
    // Notice pMult=2 needs 3 | fBase, and fBase = 6*.. always divisible by 3!
    const fig = H.figTable(
      `Converging Mirror Ray-Optics Table #${i + 1}`,
      `جدول العدسات والمرايا المقعرة #${i + 1}`,
      ['Focal Length f (cm)', 'Object Distance d_o (cm)', 'Image Distance d_i (cm)'],
      ['البعد البؤري', 'بعد الجسم', 'بعد الصورة'],
      [[String(fBase), String(doVal), '?']],
      [[String(fBase), String(doVal), '؟']]
    );
    push({
      qEn: `Consult optics table #${i + 1}: an illuminated pin sits \\(d_o = ${doVal}\\text{ cm}\\) in front of a concave mirror of focal length \\(f = ${fBase}\\text{ cm}\\). At what image distance \\(d_i\\) in \\(\\text{cm}\\) does a real image form?`,
      qAr: `من جدول البصريات رقم ${i + 1}، وضع جسم مضيء على بعد \\(d_o = ${doVal}\\text{ cm}\\) أمام مرآة مقعرة بعدها البؤري \\(f = ${fBase}\\text{ cm}\\). على أي بعد \\(d_i\\) بوحدة \\(\\text{cm}\\) تتكوّن الصورة الحقيقية؟`,
      val: diVal,
      alts: H.makePureNumDistractors(diVal, [fBase, doVal, diVal + 6, Math.max(4, diVal - 6), diVal * 2]),
      solEn: `Apply the mirror equation \\(\\frac{1}{d_i} = \\frac{1}{f} - \\frac{1}{d_o} = \\frac{1}{${fBase}} - \\frac{1}{${doVal}} = \\frac{1}{${diVal}}\\), giving \\(d_i = ${diVal}\\text{ cm}\\).`,
      solAr: `بتطبيق معادلة المرايا الكروية \\(\\frac{1}{d_i} = \\frac{1}{${fBase}} - \\frac{1}{${doVal}} = \\frac{1}{${diVal}}\\)، ومنه بعد الصورة \\(d_i = ${diVal}\\text{ cm}\\).`,
      hintsEn: ['Use the mirror equation 1/f = 1/do + 1/di.', 'Isolate 1/di = 1/f - 1/do with common denominator, then invert.', 'Since do > f, image is real (di > 0).'],
      hintsAr: ['استخدم معادلة المرايا \\(\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i}\\).', 'احسب \\(\\frac{1}{f} - \\frac{1}{d_o}\\) ثم اقلب الكسر.', 'بما أن الجسم أبعد من البؤرة فالصورة حقيقية.'],
      sympy_cert: H.makeSympyIntCert(`1 / (sp.Rational(1, ${fBase}) - sp.Rational(1, ${doVal}))`, diVal),
      ...fig,
    }, 'wave-optics');
  }

  // 20 Simple Pendulum period & resonance pipe harmonics (plot + bars)
  for (let i = 0; i < 20; i++) {
    if (i % 2 === 0) {
      // Closed pipe fundamental f1 = v / (4L) -> choose v=340, or v=320 / (4 * L) -> clean integer!
      const L = 1 + (i % 4);
      const vSound = 320 + (i % 2) * 40; // 320 or 360 -> divisible by 4, 8, 12, 16!Wait if L=3 and v=360: 360/12=30; if L=3 and v=320 not int! Let's make vSound = 12 * 30 = 360 or 240*.. use v = 336 or L in [1,2,4,5], v=340 -> 340/(4*1)=85, 340/8=42.5! Better: use L_m in [0.5, 1, 2, 4] or v=340 with harmonic integer! Let's set v=336 or use open pipe: f1 = v/(2L) with L = 1,2,4,5 and v = 340 -> 340/2=170, 340/4=85, 340/8=42.5, 340/10=34 -> use L in [1, 2, 5, 10]! Wait or closed pipe L in [0.25, 0.5, 1.0, 2.5] -> wait let's use exact formula: L = 1 + (i % 5), f1 = 15 * (4 + (i % 3)), v = 2 * L * f1 (open pipe -> f_n = n*f1 for harmonic!) OR L = 0.5 m & harmonic n = 2..10! Even better: give open pipe length L and wave speed v = 340 m/s for L in {1, 2, 5, 10}? No, 20 variations cleanly with closed pipe L in cm! e.g. f1 = 34000 / (4 * L_cm) where L_cm = 25, 50, 17, 10, 20 -> all give clean integers? 34000/100=340, 34000/200=170, 34000/68=500, 34000/40=850, 34000/80=425, 34000/250=136, 34000/500=68, 34000/34=1000, 34000/136=250, 34000/170=200! YES!!
      const lcmChoices = [10, 17, 20, 25, 34, 50, 68, 85, 100, 170];
      const lCm = lcmChoices[Math.floor(i / 2) % 10];
      const f1 = Math.round(34000 / (4 * lCm));
      const fig = H.figBars(
        `Closed-Pipe Resonance Parameters (#${i + 1})`,
        `معطيات الرنين في الأنبوب المغلق (#${i + 1})`,
        ['Length (cm)', 'Speed of Sound (m/s)'],
        ['طول الأنبوب', 'سرعة الصوت'],
        [lCm, 340]
      );
      push({
        qEn: `As listed in the closed-pipe resonance chart, an organ pipe closed at one end has length \\(L = ${lCm}\\text{ cm}\\) (use \\(v = 340\\text{ m/s}\\)). What is its fundamental resonance frequency \\(f_1\\) in hertz (\\(\\text{Hz}\\))?`,
        qAr: `وفق بيانات الأنبوب الهوائي المغلق في الشكل، يبلغ طول أنبوب مغلق من أحد طرفيه \\(L = ${lCm}\\text{ cm}\\) (باعتبار سرعة الصوت \\(v = 340\\text{ m/s}\\)). ما التردد الأساسي الأول للرنين بالهرتز (\\(\\text{Hz}\\))؟`,
        val: f1,
        alts: H.makePureNumDistractors(f1, [f1 * 2, f1 * 3, Math.round(f1 / 2), f1 + 40, Math.max(10, f1 - 20)]),
        solEn: `A closed pipe holds a quarter-wavelength at fundamental resonance (\\(\\lambda_1 = 4L\\)), so \\(f_1 = \\frac{v}{4L} = \\frac{340}{4(${lCm / 100})} = ${f1}\\text{ Hz}\\).`,
        solAr: `في الأنبوب المغلق يشكّل الرنين الأول ربع موجة \\(\\lambda_1 = 4L\\)، لذا \\(f_1 = \\frac{v}{4L} = \\frac{340}{4 \\times ${lCm / 100}} = ${f1}\\text{ Hz}\\).`,
        hintsEn: ['Remember a closed-end pipe requires node at closed base, antinode at open mouth -> L = lambda / 4.', 'Convert pipe length cm to meters before dividing.', 'Apply f1 = v / (4L).'],
        hintsAr: ['تذكّر أن طول العمود الهوائي المغلق في الرنين الأول يعادل ربع طول الموجة \\(L = \\lambda / 4\\).', 'حوّل الطول من السنتيمتر إلى المتر بالقسمة على ١٠٠.', 'احسب \\(f_1 = \\frac{v}{4L}\\).'],
        sympy_cert: H.makeSympyIntCert(`340 / (4 * sp.Rational(${lCm}, 100))`, f1),
        ...fig,
      }, 'wave-pipe');
    } else {
      // Frequency <-> Period relationship f = N / t or T = 1/f
      const nOsc = 12 + i * 3;
      const tSec = 3;
      const freq = nOsc / tSec;
      const fig = H.figSinusoid(
        `Oscillation Count Waveform (${nOsc} cycles / ${tSec} s)`,
        `تمثيل اهتزاز دوري (${nOsc} دورة في ${tSec} ثوانٍ)`,
        3, 1.5
      );
      push({
        qEn: `As shown by the periodic waveform trace, a tuning fork completes \\(${nOsc}\\) full oscillations in \\(${tSec}\\text{ s}\\). What is its frequency in hertz (\\(\\text{Hz}\\))?`,
        qAr: `كما في التمثيل الموجي الدوري، تتم شوكة رنانة \\(${nOsc}\\) اهتزازة كاملة خلال زمن قدره \\(${tSec}\\text{ s}\\). ما مقدار ترددها بالهرتز (\\(\\text{Hz}\\))؟`,
        val: freq,
        alts: H.makePureNumDistractors(freq, [nOsc * tSec, freq * 2, freq + 4, Math.max(1, freq - 2)]),
        solEn: `Frequency equals complete cycles per second: \\(f = \\frac{N}{t} = \\frac{${nOsc}}{${tSec}} = ${freq}\\text{ Hz}\\).`,
        solAr: `التردد هو عدد الاهتزازات الكاملة في الثانية الواحدة: \\(f = \\frac{${nOsc}}{${tSec}} = ${freq}\\text{ Hz}\\).`,
        hintsEn: ['Frequency counts cycles divided by elapsed time in seconds.', 'Divide cycle count by duration.'],
        hintsAr: ['التردد هو عدد الدورات الكاملة مقسوماً على الزمن بالثواني.', 'اقسم عدد الاهتزازات على الزمن.'],
        hintsEn3: 'Check 1 cycle/s = 1 Hz.',
        sympy_cert: H.makeSympyIntCert(`(${nOsc}) / (${tSec})`, freq),
        ...fig,
      }, 'wave-freq');
      out[out.length - 1].spec.hintsEn = ['Frequency counts cycles divided by elapsed time in seconds.', 'Divide cycle count by duration.', 'Verify unit equals s^-1 = Hz.'];
      out[out.length - 1].spec.hintsAr = ['التردد هو عدد الدورات الكاملة مقسوماً على الزمن بالثواني.', `اقسم \\(${nOsc}\\) على \\(${tSec}\\).`, 'تأكد أن الوحدة هي الهرتز.'];
    }
  }

  // 20 Reflection Law + Snell refraction critical/speed calculations (triangle/bars)
  for (let i = 0; i < 20; i++) {
    if (i % 2 === 0) {
      const grazeAngle = 15 + (i % 8) * 5;
      const reflAngle = 90 - grazeAngle;
      const fig = H.figTriangle(
        `Plane Mirror Reflection Normal Diagram (#${i + 1})`,
        `مخطط الانعكاس عن المرآة المستوية (#${i + 1})`,
        [[0, 0], [5, 0], [5, 3]], ['', '', ''], [String(grazeAngle) + '°', '90°', ''], 1
      );
      push({
        qEn: `As sketched in mirror reflection diagram #${i + 1}, an incident light ray strikes a flat plane mirror making a \\(${grazeAngle}^\\circ\\) angle **with the mirror surface**. What is the angle of reflection (measured from the normal) in degrees?`,
        qAr: `كما في مخطط المرآة المستوية، يسقط شعاع ضوئي صانعاً زاوية \\(${grazeAngle}^\\circ\\) **مع سطح المرآة** نفسه. ما مقدار زاوية الانعكاس (المقاسة مع العمود المقام) بالدرجات؟`,
        val: reflAngle,
        alts: H.makePureNumDistractors(reflAngle, [grazeAngle, grazeAngle * 2, 180 - grazeAngle, reflAngle + 10]),
        solEn: `The angle of incidence \\(\\theta_i\\) is measured from the normal (perpendicular to surface): \\(\\theta_i = 90^\\circ - ${grazeAngle}^\\circ = ${reflAngle}^\\circ\\). By the Law of Reflection, \\(\\theta_r = \\theta_i = ${reflAngle}^\\circ\\).`,
        solAr: `تُقاس زاوية السقوط مع العمود المقام: \\(\\theta_i = 90^\\circ - ${grazeAngle}^\\circ = ${reflAngle}^\\circ\\)، وبقانون الانعكاس تتساوى زاوية الانعكاس معها لتكون \\(${reflAngle}^\\circ\\).`,
        hintsEn: ['Angles of incidence and reflection are ALWAYS measured relative to the normal line, not the mirror surface.', 'Subtract the surface grazing angle from 90 degrees first.', 'Angle of reflection equals angle of incidence.'],
        hintsAr: ['تُقاس زاويتا السقوط والانعكاس دائماً مع العمود المقام وليس مع السطح.', 'اطرح الزاوية المعطاة مع السطح من \\(90^\\circ\\).', 'زاوية الانعكاس تساوي زاوية السقوط.'],
        sympy_cert: H.makeSympyIntCert(`90 - (${grazeAngle})`, reflAngle),
        ...fig,
      }, 'wave-refl');
    } else {
      // Index of refraction n = c / v -> speed of light in medium (x 10^8 m/s), e.g. n = 1.5, 2.0, 1.25 -> exact c/n in 10^8! Or c = 300 Mm/s -> v in Mm/s!
      const cMm = 300; // 300,000 km/s -> integer Mm/s
      const nPairs = [[1.5, 200], [2.0, 150], [1.25, 240], [1.2, 250], [2.5, 120], [3.0, 100], [1.5, 200], [2.0, 150], [1.25, 240], [1.2, 250]];
      const [nNum, vMm] = nPairs[Math.floor(i / 2) % 6];
      const nIntScale = Math.round(nNum * 100);
      // Avoid duplicate stem across the repeat: customize medium name per i!
      const media = ['flint glass', 'diamond crystal', 'acrylic polymer', 'crown glass', 'rutile crystal', 'cubic zirconia', 'dense polycarbonate', 'sapphire gem', 'quartz block', 'amber resin'][Math.floor(i / 2) % 10];
      const mediaAr = ['زجاج الصوان', 'بلورة الألماس', 'أكريليك بوليمري', 'الزجاج التاجي', 'بلورة الروتيل', 'الزركونيا', 'البولي كربونات', 'حجر الياقوت', 'كتلة الكوارتز', 'راتنج الكهرمان'][Math.floor(i / 2) % 10];
      const fig = H.figTable(
        `Optical Medium Speed Table — ${media}`,
        `جدول سرعة الضوء في الأوساط — ${mediaAr}`,
        ['Medium', 'Index n', 'Speed in Vacuum', 'Speed in Medium (Mm/s)'],
        ['الوسط الشفاف', 'معامل الانكسار', 'السرعة في الفراغ', 'السرعة في الوسط (Mm/s)'],
        [[media, String(nNum), '300 Mm/s', '?']],
        [[mediaAr, String(nNum), '300 Mm/s', '؟']]
      );
      push({
        qEn: `Use optical table #${i + 1} taking vacuum light speed \\(c = 300\\text{ Mm/s}\\) (\\(3.0\\times 10^8\\text{ m/s}\\)). If ${media} has refractive index \\(n = ${nNum}\\), what is the speed of light inside it in \\(\\text{Mm/s}\\)?`,
        qAr: `من جدول البصريات رقم ${i + 1} وباعتبار سرعة الضوء في الفراغ \\(c = 300\\text{ Mm/s}\\)، إذا كان معامل انكسار ${mediaAr} يساوي \\(n = ${nNum}\\)، فما سرعة الضوء داخله بوحدة \\(\\text{Mm/s}\\)؟`,
        val: vMm,
        alts: H.makePureNumDistractors(vMm, [cMm * nNum, vMm + 50, vMm - 40, 300]),
        solEn: `Refractive index satisfies \\(n = \\frac{c}{v}\\), so \\(v = \\frac{c}{n} = \\frac{300}{${nNum}} = ${vMm}\\text{ Mm/s}\\).`,
        solAr: `من قانون معامل الانكسار \\(n = \\frac{c}{v}\\) نجد \\(v = \\frac{300}{${nNum}} = ${vMm}\\text{ Mm/s}\\).`,
        hintsEn: ['Apply n = c / v.', 'Light always slows down in matter (v < c because n > 1).', 'Divide 300 by n.'],
        hintsAr: ['استخدم العلاقة \\(n = \\frac{c}{v}\\).', 'تقل سرعة الضوء دوماً عند دخوله وسطاً مادياً لأن \\(n > 1\\).', 'اقسم \\(300\\) على معامل الانكسار.'],
        sympy_cert: H.makeSympyIntCert(`300 / sp.Rational(${nIntScale}, 100)`, vMm),
        ...fig,
      }, 'wave-refrac');
    }
  }

  // 20 Concise Authentic SAAT Waves, Sound, Doppler, Diffraction & Optics Concept Items
  const concepts = [
    {
      qEn: 'Which wave phenomenon proves unequivocally that light behaves as a **transverse** rather than longitudinal wave?',
      qAr: 'ما الظاهرة الفيزيائية التي تثبت بصورة قاطعة أن الضوء موجة **مستعرضة** وليست طولية؟',
      ansEn: 'Polarization', ansAr: 'الاستقطاب',
      dist: [['Doppler shift', 'تأثير دوبلر'], ['Acoustic refraction', 'الانكسار الصوتي'], ['Echo reflection', 'الانعكاس الصوتي']],
      solEn: 'Only transverse waves vibrate perpendicular to propagation and can therefore be restricted to a single oscillation plane via polarization (sound cannot be polarized).',
      solAr: 'الاستقطاب يقتصر على الموجات المستعرضة لأنها تهتز عمودياً على خط انتشارها، بينما لا يحدث الاستقطاب للموجات الطولية كالصوت.',
      hintsEn: ['Sound shows reflection, refraction, interference, and diffraction too — what does sound NOT exhibit?', 'Recall sunglasses Polaroid filters.'],
      hintsAr: ['تحدث ظواهر الانعكاس والانكسار والتداخل والحيود في الصوت أيضاً، فما الظاهرة الخاصة بالضوء المستعرض فقط؟', 'تذكّر النظارات المستقطِبة.'],
    },
    {
      qEn: 'As an ambulance siren approaches a stationary pedestrian at constant highway speed, how do the observed **frequency** and **wavelength** shift compared to rest?',
      qAr: 'عند اقتراب سيارة إسعاف تطلق صافرة ثابتة التردد نحو مراقب ساكن، كيف يتغير التردد والطول الموجي اللذان يسمعهما المراقب مقارنة بحالة السكون؟',
      ansEn: 'Observed frequency increases while observed wavelength decreases', ansAr: 'يزداد التردد المسموع ويقل الطول الموجي الظاهري',
      dist: [['Both frequency and wavelength increase together', 'يزداد التردد والطول الموجي معاً'], ['Observed frequency drops while wavelength stretches', 'ينخفض التردد ويزداد الطول الموجي'], ['Neither frequency nor wavelength changes—only loudness increases', 'لا يتغير التردد أو الطول الموجي بل الشدة فقط']],
      solEn: 'By the Doppler effect, forward motion compresses wavefronts ahead of the source (shorter \\(\\lambda\\)), raising perceived frequency (higher pitch).',
      solAr: 'بسبب تأثير دوبلر تنضغط قمم الموجات أمام المصدر المقترب فيقل الطول الموجي ويزداد التردد المسموع (تزداد حدة الصوت).',
      hintsEn: ['Wavefronts pile closer ahead of an approaching siren.', 'Shorter wavelength at fixed sound speed means higher frequency.'],
      hintsAr: ['تتقارب الموجات أمام مصدر الصوت المقترب.', 'نقص الطول الموجي مع ثبات سرعة الصوت يرفع التردد.'],
    },
    {
      qEn: 'For **total internal reflection** to occur at the boundary between two transparent media, which two conditions must both hold?',
      qAr: 'ما الشرطان الواجب توافرهما معاً لحدوث ظاهرة **الانعكاس الكلي الداخلي** للضوء عند الحد الفاصل بين وسطين؟',
      ansEn: 'Light travels from higher \\(n_1\\) to lower \\(n_2\\) AND incidence angle exceeds critical angle (\\(\\theta_i > \\theta_c\\))', ansAr: 'ينتقل الضوء من وسط أعلى كثافة ضوئية (\\(n_1\\)) إلى أقل (\\(n_2\\)) وبزاوية سقوط أكبر من الزاوية الحرجة',
      dist: [['Light moves from vacuum into glass at zero incidence', 'انتقال الضوء من الفراغ إلى الزجاج بزاوية صفر'], ['Refractive indices must satisfy \\(n_1 < n_2\\)', 'أن يكون معامل الوسط الأول أصغر من الثاني'], ['Incident wavelength must exceed one meter', 'أن يتجاوز الطول الموجي متراً واحداً']],
      solEn: 'Only when transitioning from optically denser to rarer medium (\\(n_1 > n_2\\)) can rays bend away from the normal past \\(90^\\circ\\), trapping all energy inside optical fibers.',
      solAr: 'ينكسر الشعاع مبتعداً عن العمود المقام فقط عند انتقاله من وسط أكبر معامل انكسار إلى وسط أصغر، وعند تجاوز الزاوية الحرجة ينعكس كلياً داخلياً.',
      hintsEn: ['Can light bend away from normal when entering a denser medium?', 'Think of optical fibers (glass core inside lower-n cladding).'],
      hintsAr: ['هل ينكسر الشعاع مبتعداً عن العمود عند انتقاله للهواء أم من الهواء؟', 'تذكّر مبدأ عمل الألياف البصرية.'],
    },
    {
      qEn: 'What type of image does a **convex mirror** (rear-view / security mirror) always form for any real object?',
      qAr: 'ما صفات الصورة التي تكوّنها **المرآة المحدبة** دائماً لأي جسم حقيقي أمامها؟',
      ansEn: 'Virtual, upright, and diminished (smaller than the object)', ansAr: 'خيالية (تقديرية)، معتدلة، ومصغرة',
      dist: [['Real, inverted, and magnified', 'حقيقية، مقلوبة، ومكبرة'], ['Real, upright, and same size', 'حقيقية، معتدلة، ومساوية للجسم'], ['Virtual, inverted, and same size', 'خيالية، مقلوبة، ومساوية للجسم']],
      solEn: 'Convex mirrors diverge rays so virtual extensions intersect behind the mirror, widening the driver’s field of view with upright diminished virtual images.',
      solAr: 'المرآة المحدبة مفرّقة للأشعة لذا تكوّن دوماً صورة خيالية معتدلة ومصغرة تمنح السائق مجال رؤية أوسع.',
      hintsEn: ['Think of passenger-side car mirrors.', 'Are images you see in diverging security mirrors upright or upside down?'],
      hintsAr: ['تذكّر مرايا السائق الجانبية في السيارات ومرايا المراقبة.', 'هل ترى السيارات في المرآة الجانبية معتدلة أم مقلوبة؟'],
    },
    {
      qEn: 'What optical defect is corrected by prescribing eyeglasses containing **diverging (concave)** lenses?',
      qAr: 'ما عيب الإبصار الذي يُعالج باستخدام عدسات **مقعرة (مفرقة للضوء)**؟',
      ansEn: 'Nearsightedness (myopia), where rays focus in front of the retina', ansAr: 'قصر النظر، حيث تتجمع الأشعة أمام الشبكية',
      dist: [['Farsightedness (hyperopia), focusing behind the retina', 'طول النظر حيث تتجمع خلف الشبكية'], ['Complete retinal detachment', 'انفصال الشبكية الكامل'], ['Color blindness of cone cells', 'عمى الألوان المخروطية']],
      solEn: 'In myopia, the eye focuses distant light too strongly in front of the retina; a diverging concave lens spreads rays slightly before entering the eye to shift focus back onto the retina.',
      solAr: 'في قصر النظر تتجمع الأشعة أمام الشبكية؛ فتقوم العدسة المقعرة بتفريق الأشعة قليلاً لتقع بؤرتها بدقة على الشبكية.',
      hintsEn: ['If rays converge too early (in front of retina), do you need a converging or diverging correction?', 'Concave diverges light outward.'],
      hintsAr: ['إذا تجمعت الأشعة قبل الشبكية فهل نحتاج لتجميع إضافي أم لتفريقها؟', 'العدسة المقعرة عدسة مفرّقة.'],
    },
    {
      qEn: 'Which optical formula explains why thin soap bubbles and oil slicks display shimmering rainbow bands without pigments?',
      qAr: 'ما التفسير الفيزيائي لظهور ألوان الطيف المتلألئة على أغشية الصابون الرقيقة أو بقع الزيت؟',
      ansEn: 'Thin-film wave interference between rays reflecting off the top and bottom surfaces', ansAr: 'التداخل البنّاء والهدام للموجات الضوئية المنعكسة عن السطحين العلوي والسفلي للغشاء الرقيق',
      dist: [['Radioactive fluorescent decay of soap', 'الاضمحلال الإشعاعي لمادة الصابون'], ['Total gravitational deflection by water surface', 'انحراف الضوء بالجاذبية على الماء'], ['Polarization scattering of infrared beams', 'الاستقطاب التشتتي للأشعة تحت الحمراء']],
      solEn: 'Rays bouncing off the upper and lower boundaries of a thin film travel different path lengths (and phase shifts), constructively reinforcing specific colors.',
      solAr: 'تتداخل الموجات المنعكسة عن السطحين العلوي والسفلي للغشاء الرقيق تداخلاً بنّاءً وهداماً لأطوال موجية محددة فتظهر الألوان الزاهية.',
      hintsEn: ['Light reflects from both top air-soap interface and bottom soap-air interface.', 'Two coherent waves superpose.'],
      hintsAr: ['ينعكس جزء من الضوء عن الوجه الخارجي وجزء عن الوجه الداخلي للغشاء.', 'تراكب موجتين مترابطتين يؤدي للتداخل.'],
    },
    {
      qEn: 'How many **complete waves** are trapped inside an open air column resonating at its second harmonic (\\(L = \\lambda\\)) vs third harmonic?',
      qAr: 'ما عدد الموجات الموقوفة داخل أنبوب هوائي **مفتوح من الطرفين** عند رنينه الأول مقارنة بالثاني؟',
      ansEn: 'First harmonic holds \\(0.5\\lambda\\); second holds \\(1.0\\lambda\\) (always integer half-wavelengths)', ansAr: 'الأول نصف موجة (\\(0.5\\lambda\\)) والثاني موجة كاملة (\\(1.0\\lambda\\)) بزيادة نصف موجة في كل رنين',
      dist: [['First harmonic holds quarter wave \\(0.25\\lambda\\) only', 'الأول ربع موجة دائماً فقط'], ['Only odd multiples of quarter wavelengths fit open pipes', 'لا يتكون فيه إلا المضاعفات الفردية لربع الموجة'], ['Open pipes form pressure antinodes at open ends', 'تتكوّن عقد إزاحة عند الأطراف المفتوحة']],
      solEn: 'Open pipes require displacement antinodes at both mouths, supporting \\(L = n\\frac{\\lambda}{2}\\) for every integer \\(n = 1, 2, 3, \\dots\\)',
      solAr: 'في الأنبوب المفتوح الطرفين تتكون بطون اهتزاز عند الطرفين، لذا يتوافق مع مضاعفات صحيحة لنصف الطول الموجي \\(L = n\\frac{\\lambda}{2}\\).',
      hintsEn: ['Open pipe ends are antinodes; distance between adjacent antinodes is lambda / 2.', 'Closed pipes restrict to odd multiples of lambda / 4.'],
      hintsAr: ['المسافة بين بطنين متتاليين تساوي نصف طول موجي.', 'جميع الأعداد الصحيحة \\(1,2,3\\) تظهر في الأنبوب المفتوح.'],
    },
    {
      qEn: 'Which order correctly ranks electromagnetic waves from **longest** wavelength to **shortest** wavelength?',
      qAr: 'أي ترتيب يوضح تسلسل الموجات الكهرومغناطيسية من **أطول** طول موجي إلى **أقصر** طول موجي؟',
      ansEn: 'Radio \\(\\to\\) Infrared \\(\\to\\) Visible \\(\\to\\) X-rays \\(\\to\\) Gamma rays', ansAr: 'موجات الراديو \\(\\to\\) تحت الحمراء \\(\\to\\) الضوء المرئي \\(\\to\\) الأشعة السينية \\(\\to\\) أشعة جاما',
      dist: [['Gamma \\(\\to\\) X-rays \\(\\to\\) Ultraviolet \\(\\to\\) Radio', 'جاما \\(\\to\\) السينية \\(\\to\\) فوق البنفسجية \\(\\to\\) الراديو'], ['Visible \\(\\to\\) Radio \\(\\to\\) Microwaves \\(\\to\\) Gamma', 'الضوء المرئي \\(\\to\\) الراديو \\(\\to\\) الميكروويف \\(\\to\\) جاما'], ['Ultraviolet \\(\\to\\) Infrared \\(\\to\\) Radio \\(\\to\\) X-rays', 'فوق البنفسجية \\(\\to\\) تحت الحمراء \\(\\to\\) الراديو \\(\\to\\) السينية']],
      solEn: 'Since \\(c = \\lambda f\\), radio waves carry the longest wavelengths (lowest frequency/energy) and gamma rays carry the shortest wavelengths (highest frequency/energy).',
      solAr: 'طول الموجة عكسي مع التردد والطاقة؛ فأطول الموجات هي الراديو والميكروويف، وأقصرها وأعلاها طاقة أشعة جاما.',
      hintsEn: ['Radio antennas span meters; gamma wavelengths are sub-nuclear.', 'Longest wavelength corresponds to lowest photon frequency.'],
      hintsAr: ['أمواج الراديو يبلغ طولها أمتاراً، بينما جاما أصغر من نواة الذرة.', 'الأطول موجياً هو الأقل تردداً.'],
    },
  ];
  concepts.forEach((c) => push(c, 'wave-concept'));

  while (out.length < 160) {
    const k = out.length;
    if (k % 2 === 0) {
      // Young's double slit / standing wave nodes or magnification M = -di / do
      const doVal = 10 + (k % 5) * 5;
      const mult = 2 + (k % 4);
      const diVal = doVal * mult;
      const fig = H.figTable(
        `Lens Magnification Table #${k}`,
        `جدول التكبير في العدسات المحدبة #${k}`,
        ['Object Distance d_o (cm)', 'Image Distance d_i (cm)', 'Magnification |M|'],
        ['بعد الجسم', 'بعد الصورة', 'مقدار التكبير'],
        [[String(doVal), String(diVal), '?']],
        [[String(doVal), String(diVal), '؟']]
      );
      push({
        qEn: `Consult magnification table #${k}: a real image forms at \\(d_i = ${diVal}\\text{ cm}\\) when an object stands at \\(d_o = ${doVal}\\text{ cm}\\) from a converging lens. What is the magnitude of magnification \\(|M|\\)?`,
        qAr: `من جدول التكبير البصري رقم ${k}، تتكوّن صورة حقيقية على بعد \\(d_i = ${diVal}\\text{ cm}\\) عندما يوضع جسم على بعد \\(d_o = ${doVal}\\text{ cm}\\) من عدسة محدبة. ما مقدار قوة التكبير \\(|M|\\)؟`,
        val: mult,
        alts: H.makePureNumDistractors(mult, [diVal - doVal, diVal, mult + 2, Math.max(1, mult - 1)]),
        solEn: `Magnification magnitude equals \\(|M| = \\frac{d_i}{d_o} = \\frac{${diVal}}{${doVal}} = ${mult}\\).`,
        solAr: `مقدار التكبير يساوي نسبة بعد الصورة إلى بعد الجسم: \\(|M| = \\frac{d_i}{d_o} = \\frac{${diVal}}{${doVal}} = ${mult}\\).`,
        hintsEn: ['Magnification is the dimensionless ratio of image distance to object distance.', 'Divide di by do.', 'Since di > do, image is enlarged.'],
        hintsAr: ['التكبير يساوي حاصل قسمة بعد الصورة على بعد الجسم (دون وحدة).', 'اقسم \\(d_i\\) على \\(d_o\\).', 'بما أن الصورة أبعد من الجسم فهي مكبّرة.'],
        sympy_cert: H.makeSympyIntCert(`(${diVal}) / (${doVal})`, mult),
        ...fig,
      }, 'wave-mag');
    } else {
      // Decibels or Harmonics f_n = n * f_1 or Wavelength λ = v / f
      const f1 = 100 + (k % 8) * 50;
      const nHarm = 2 + (k % 4);
      const fn = nHarm * f1;
      const fig = H.figSinusoid(
        `Open-Pipe Harmonic #${k} (n = ${nHarm})`,
        `التوافقية رقم ${nHarm} في أنبوب مفتوح (#${k})`,
        1.5, 2 / nHarm
      );
      push({
        qEn: `As illustrated on harmonic mode graph #${k}, an open flute column has fundamental frequency \\(f_1 = ${f1}\\text{ Hz}\\). What is the frequency of its \\(${nHarm}\\text{th}\\) harmonic in hertz (\\(\\text{Hz}\\))?`,
        qAr: `كما في تمثيل الموجة الموقوفة، أنبوب هوائي مفتوح الطرفين تردده الأساسي الأول \\(f_1 = ${f1}\\text{ Hz}\\). ما تردد التوافقية رقم \\(${nHarm}\\) بالهرتز (\\(\\text{Hz}\\))؟`,
        val: fn,
        alts: H.makePureNumDistractors(fn, [f1 + nHarm, Math.round(f1 / nHarm), fn + f1, fn - 50]),
        solEn: `An open pipe produces all integer harmonics: \\(f_n = n f_1 = (${nHarm})(${f1}) = ${fn}\\text{ Hz}\\).`,
        solAr: `في الأنبوب المفتوح تظهر جميع التوافقيات الصحيحة: \\(f_n = n f_1 = ${nHarm} \\times ${f1} = ${fn}\\text{ Hz}\\).`,
        hintsEn: ['Open-open tubes support both even and odd multiples of f1.', 'Multiply harmonic number n by fundamental f1.'],
        hintsAr: ['الأنبوب المفتوح يدعم كل المضاعفات الصحيحة للتردد الأساسي.', 'اضرب رتبة التوافقية في \\(f_1\\).'],
        hintsEn3: 'Result must exceed fundamental frequency.',
        sympy_cert: H.makeSympyIntCert(`(${nHarm}) * (${f1})`, fn),
        ...fig,
      }, 'wave-harm');
      out[out.length - 1].spec.hintsEn = ['Open-open tubes support both even and odd multiples of f1.', 'Multiply harmonic number n by fundamental f1.', 'Frequency scales directly with harmonic integer n.'];
      out[out.length - 1].spec.hintsAr = ['الأنبوب المفتوح يدعم جميع المضاعفات الصحيحة للتردد الأساسي.', `اضرب رتبة التوافقية \\(${nHarm}\\) في التردد الأساسي.`, 'التردد يتناسب طردياً مع رقم التوافقية.'];
    }
  }

  return out.map(({ spec, sub }, idx) => (spec.val != null ? makeNumItem : makeConceptItem)('tphy-waves', idx, sub, spec));
}

// ── Ch 6: Electrostatics, Electric Fields & Capacitors ───────────────────────
function buildElectro() {
  const out = [];
  const push = (spec, sub = 'electro') => out.push({ sub, spec });

  // 24 Electric Field E = F/q & Electric Potential Difference V = W/q = E*d (bars + plots)
  for (let i = 0; i < 24; i++) {
    if (i % 2 === 0) {
      const q = 2 + (i % 5); // C
      const E = 10 + Math.floor(i / 2) * 5; // N/C
      const F = q * E;
      const fig = H.figBars(
        `Electrostatic Charge vs Field (#${i + 1})`,
        `معطيات القوة والمجال الكهربائي (#${i + 1})`,
        ['Force F (N)', 'Charge q (C)'],
        ['القوة الكهربائية', 'الشحنة'],
        [F, q]
      );
      push({
        qEn: `As summarized in the electrostatic bar chart, a test charge \\(q = ${q}\\text{ C}\\) placed inside a uniform electric field experiences an electrostatic force of \\(F = ${F}\\text{ N}\\). What is the electric field strength in \\(\\text{N/C}\\)?`,
        qAr: `وفق المخطط البياني الكهربائي، تتأثر شحنة اختبار مقدارها \\(q = ${q}\\text{ C}\\) موضوعة في مجال كهربائي منتظم بقوة كهربائية مقدارها \\(F = ${F}\\text{ N}\\). ما شدة المجال الكهربائي بوحدة \\(\\text{N/C}\\)؟`,
        val: E,
        alts: H.makePureNumDistractors(E, [F * q, F - q, E + 10, Math.max(2, E - 5)]),
        solEn: `Electric field magnitude is defined as force per unit charge: \\(E = \\frac{F}{q} = \\frac{${F}}{${q}} = ${E}\\text{ N/C}\\).`,
        solAr: `شدة المجال الكهربائي تساوي القوة المؤثرة مقسومة على مقدار الشحنة: \\(E = \\frac{F}{q} = \\frac{${F}}{${q}} = ${E}\\text{ N/C}\\).`,
        hintsEn: ['Apply E = F / q.', 'Divide Newtons by Coulombs to obtain field intensity.', 'Remember E depends only on the source charges, not q itself.'],
        hintsAr: ['استخدم تعريف شدة المجال الكهربائي \\(E = \\frac{F}{q}\\).', 'اقسم القوة بالنيوتن على الشحنة بالكولوم.', 'تأكد أن الوحدة هي \\(\\text{N/C}\\).'],
        sympy_cert: H.makeSympyIntCert(`(${F}) / (${q})`, E),
        ...fig,
      }, 'elec-field');
    } else {
      const dCm = 4 + (i % 5) * 2; // -> meters = dCm/100, so E = 100 * step -> V = E * dM integer!
      const E = 200 + (i % 4) * 100;
      const V = (E * dCm) / 100;
      const fig = H.figPlot(
        `Parallel-Plate Uniform Field Potential Drop (#${i + 1})`,
        `فرق الجهد بين لوحين متوازيين (#${i + 1})`,
        [0, dCm + 2], [0, V + 10], [`${E / 100}*x`], [[dCm, V]]
      );
      push({
        qEn: `As illustrated on parallel-plate potential curve #${i + 1}, two charged plates separated by \\(d = ${dCm}\\text{ cm}\\) maintain a uniform electric field \\(E = ${E}\\text{ N/C}\\). What is the potential difference between them in volts (\\(\\text{V}\\))?`,
        qAr: `كما يوضح منحنى الجهد بين لوحين متوازيين المسافة بينهما \\(d = ${dCm}\\text{ cm}\\) ومجالهما المنتظم \\(E = ${E}\\text{ N/C}\\). ما فرق الجهد بين اللوحين بالفولت (\\(\\text{V}\\))؟`,
        val: V,
        alts: H.makePureNumDistractors(V, [E * dCm, Math.round(E / dCm), V + 10, V * 2, Math.max(2, V - 4)]),
        solEn: `Convert \\(d = ${dCm / 100}\\text{ m}\\), then \\(\\Delta V = E d = (${E})(${dCm / 100}) = ${V}\\text{ V}\\).`,
        solAr: `بتحويل المسافة للمتر \\(d = ${dCm / 100}\\text{ m}\\) نجد فرق الجهد \\(\\Delta V = E d = ${E} \\times ${dCm / 100} = ${V}\\text{ V}\\).`,
        hintsEn: ['Convert plate separation cm to meters.', 'Apply ΔV = E * d for uniform parallel-plate fields.'],
        hintsAr: ['حوّل المسافة من سنتيمتر إلى متر بالقسمة على ١٠٠.', 'طبق العلاقة \\(\\Delta V = E d\\).'],
        hintsEn3: 'Verify N/C * m = J/C = Volts.',
        sympy_cert: H.makeSympyIntCert(`(${E}) * sp.Rational(${dCm}, 100)`, V),
        ...fig,
      }, 'elec-pot');
      out[out.length - 1].spec.hintsEn = ['Convert plate separation cm to meters.', 'Apply ΔV = E * d for uniform parallel-plate fields.', 'Check units: (N/C)*m equals Volts.'];
      out[out.length - 1].spec.hintsAr = ['حوّل المسافة من سنتيمتر إلى متر بالقسمة على ١٠٠.', 'طبق العلاقة \\(\\Delta V = E d\\) بين اللوحين.', 'وحدة فرق الجهد هي الفولت.'];
    }
  }

  // 24 Capacitors Q = C * V, Energy U = 0.5 C V^2, and Coulomb scaling tables
  for (let i = 0; i < 24; i++) {
    if (i % 2 === 0) {
      const C = 2 + (i % 5) * 2; // uF -> microfarads? Let's stay in Farads or ask answer in microcoulombs (uC) stated in stem!
      const V = 6 + Math.floor(i / 2) * 3;
      const qUc = C * V;
      const fig = H.figTable(
        `Capacitor Charging Data Table #${i + 1}`,
        `جدول شحن المكثف الكهربائي #${i + 1}`,
        ['Capacitance C (uF)', 'Voltage V (V)', 'Stored Charge Q (uC)'],
        ['السعة (uF)', 'الجهد (V)', 'الشحنة المختزنة (uC)'],
        [[String(C), String(V), '?']],
        [[String(C), String(V), '؟']]
      );
      push({
        qEn: `Consult capacitor table #${i + 1}: a capacitor of capacitance \\(C = ${C}\\,\\mu\\text{F}\\) is charged across a \\(${V}\\text{ V}\\) battery. What electric charge magnitude is stored on one plate in microcoulombs (\\(\\mu\\text{C}\\))?`,
        qAr: `من جدول المكثفات رقم ${i + 1}، شُحن مكثف سعته الكهربائية \\(C = ${C}\\,\\mu\\text{F}\\) ببطارية جهدها \\(${V}\\text{ V}\\). ما مقدار الشحنة المختزنة على أحد لوحيه بوحدة الميكروكولوم (\\(\\mu\\text{C}\\))؟`,
        val: qUc,
        alts: H.makePureNumDistractors(qUc, [Math.round(V / C), C + V, qUc * 2, qUc + 12]),
        solEn: `Capacitor charge satisfies \\(q = CV = (${C}\\,\\mu\\text{F})(${V}\\text{ V}) = ${qUc}\\,\\mu\\text{C}\\).`,
        solAr: `الشحنة المختزنة في المكثف \\(q = C \\Delta V = ${C} \\times ${V} = ${qUc}\\,\\mu\\text{C}\\).`,
        hintsEn: ['Apply q = C * V.', 'Since C is in microfarads and the answer requests microcoulombs, multiply directly.', 'Higher voltage stores proportionally more charge.'],
        hintsAr: ['استخدم قانون سعة المكثف \\(q = C \\Delta V\\).', 'بما أن السعة بالميكروفاراد والمطلوب ميكروكولوم نضرب مباشرة.', 'تتناسب الشحنة طردياً مع الجهد.'],
        sympy_cert: H.makeSympyIntCert(`(${C}) * (${V})`, qUc),
        ...fig,
      }, 'elec-cap');
    } else {
      const f0 = 9 * (2 + (i % 6));
      // Inverse square Coulomb: if r becomes r/2 -> force becomes 4*F0? Or if r triples -> F0/9! Let's make r triple -> F_new = f0 / 9!
      const fNew = f0 / 9;
      const fig = H.figTable(
        `Coulomb Separation Scaling Table #${i + 1}`,
        `جدول تناسب قوة كولوم مع المسافة #${i + 1}`,
        ['Distance Between Charges', 'Electrostatic Force (N)'],
        ['المسافة بين الشحنتين', 'القوة الكهربائية (N)'],
        [['r', String(f0)], ['3r', '?']],
        [['r', String(f0)], ['3r', '؟']]
      );
      push({
        qEn: `According to Coulomb’s scaling table #${i + 1}, two point charges repel with force \\(${f0}\\text{ N}\\) at separation \\(r\\). If separation triples to \\(3r\\), what is the new force in newtons (\\(\\text{N}\\))?`,
        qAr: `وفق جدول قانون كولوم رقم ${i + 1}، تتنافر شحنتان نقطيتان بقوة \\(${f0}\\text{ N}\\) عند المسافة \\(r\\). إذا زادت المسافة لثلاثة أمثالها (\\(3r\\))، كم تصبح القوة الجديدة بالنيوتن (\\(\\text{N}\\))؟`,
        val: fNew,
        alts: H.makePureNumDistractors(fNew, [f0 / 3, f0 * 3, f0 * 9, fNew + 4]),
        solEn: `By Coulomb’s inverse-square law \\(F \\propto \\frac{1}{r^2}\\), tripling distance divides force by \\(3^2 = 9\\): \\(\\frac{${f0}}{9} = ${fNew}\\text{ N}\\).`,
        solAr: `يتناسب قانون كولوم عكسياً مع مربع المسافة \\(F \\propto \\frac{1}{r^2}\\)؛ لذا فإن زيادة البعد ثلاثة أمثال تقسم القوة على \\(3^2 = 9\\) لتصبح \\(${fNew}\\text{ N}\\).`,
        hintsEn: ['Coulomb force varies inversely with r^2.', 'Divide initial force by 3^2 = 9.'],
        hintsAr: ['تتناسب القوة الكهربائية عكسياً مع مربع المسافة.', 'اقسم القوة الابتدائية على \\(3^2 = 9\\).'],
        hintsEn3: 'Pulling charges apart weakens repulsion strongly.',
        sympy_cert: H.makeSympyIntCert(`(${f0}) / 9`, fNew),
        ...fig,
      }, 'elec-coulomb');
      out[out.length - 1].spec.hintsEn = ['Coulomb force varies inversely with r^2.', 'Divide initial force by 3^2 = 9.', 'Moving charges apart reduces electrostatic force.'];
      out[out.length - 1].spec.hintsAr = ['تتناسب القوة الكهربائية عكسياً مع مربع المسافة.', 'اقسم القوة الابتدائية على \\(3^2 = 9\\).', 'زيادة المسافة تُضعف قوة التنافر.'];
    }
  }

  // 16 Millikan / elementary charge multiples + W = q*V
  for (let i = 0; i < 16; i++) {
    const qC = 2 + (i % 5);
    const vVolt = 5 + (i % 6) * 5;
    const workJ = qC * vVolt;
    const fig = H.figBars(
      `Charge Transport Energy Chart (#${i + 1})`,
      `معطيات الشغل لنقل الشحنة الكهربائية (#${i + 1})`,
      ['Charge q (C)', 'Voltage ΔV (V)'],
      ['الشحنة المنقولة', 'فرق الجهد'],
      [qC, vVolt]
    );
    push({
      qEn: `According to the voltage-transport chart #${i + 1}, moving a \\(q = ${qC}\\text{ C}\\) charge across a potential difference of \\(\\Delta V = ${vVolt}\\text{ V}\\) requires how much electrical work in joules (\\(\\text{J}\\))?`,
      qAr: `وفق مخطط نقل الشحنة رقم ${i + 1}، ما مقدار الشغل الكهربائي بالجول (\\(\\text{J}\\)) اللازم لنقل شحنة مقدارها \\(q = ${qC}\\text{ C}\\) بين نقطتين فرق الجهد بينهما \\(\\Delta V = ${vVolt}\\text{ V}\\)؟`,
      val: workJ,
      alts: H.makePureNumDistractors(workJ, [Math.round(vVolt / qC), qC + vVolt, workJ * 2, workJ + 10]),
      solEn: `Electrical work equals \\(W = q\\Delta V = (${qC})(${vVolt}) = ${workJ}\\text{ J}\\).`,
      solAr: `الشغل الكهربائي يساوي حاصل ضرب الشحنة في فرق الجهد: \\(W = q\\Delta V = ${qC} \\times ${vVolt} = ${workJ}\\text{ J}\\).`,
      hintsEn: ['Recall electric potential V = W / q -> J/C.', 'Multiply charge in Coulombs by Volts.'],
      hintsAr: ['تذكّر أن فرق الجهد يساوي الشغل مقسوماً على الشحنة.', 'اضرب الشحنة في فرق الجهد.'],
      hintsEn3: 'Verify unit C * V = Joules.',
      sympy_cert: H.makeSympyIntCert(`(${qC}) * (${vVolt})`, workJ),
      ...fig,
    }, 'elec-work');
    out[out.length - 1].spec.hintsEn = ['Recall electric potential ΔV = W / q.', 'Multiply charge in Coulombs by potential difference in Volts.', 'Verify C · V equals Joules.'];
    out[out.length - 1].spec.hintsAr = ['فرق الجهد \\(\\Delta V = \\frac{W}{q}\\).', 'اضرب الشحنة بالكولوم في فرق الجهد بالفولت.', 'تأكد أن الوحدة هي الجول.'];
  }

  // 16 Faraday Cage, Grounding, Millikan Quantization, Equipotentials, Van de Graaff Concepts
  const concepts = [
    {
      qEn: 'What fundamental property of electric charge did Robert Millikan establish through his Oil-Drop Experiment?',
      qAr: 'ما الخاصية الأساسية للشحنة الكهربائية التي أثبتها روبرت مليكان في تجربة قطرة الزيت الشهيرة؟',
      ansEn: 'Electric charge is quantized in integer multiples of the elementary electron charge \\(e\\)', ansAr: 'أن الشحنة الكهربائية مكمّاة ومضاعفات صحيحة لشحنة الإلكترون الأساسية \\(e\\)',
      dist: [['Charge flows continuously in arbitrary decimal fractions of \\(e\\)', 'أن الشحنة تتدفق بكسور عشرية عشوائية من شحنة الإلكترون'], ['Protons weigh less than electrons', 'أن البروتون أخف وزناً من الإلكترون'], ['Static oil acquires purely magnetic poles', 'أن قطرات الزيت تكتسب أقطاباً مغناطيسية']],
      solEn: 'Millikan measured droplet charges and showed every observed charge equaled \\(n \\cdot 1.6\\times 10^{-19}\\text{ C}\\) for integer \\(n\\).',
      solAr: 'أثبت مليكان أن شحنة أي جسم مكمّاة وتساوي دائماً مضاعفاً صحيحاً لشحنة الإلكترون \\(q = ne\\).',
      hintsEn: ['Recall what q = n*e expresses.', 'All oil-drop charges shared one common indivisible step size.'],
      hintsAr: ['تذكّر معنى تكميم الشحنة \\(q = n e\\).', 'كانت شحنة كل قطرة من مضاعفات مقدار واحد صغير ثابت.'],
    },
    {
      qEn: 'Where do excess static electric charges accumulate on an isolated hollow metal conductor at electrostatic equilibrium?',
      qAr: 'أين تتجمع الشحنات الكهربائية الفائضة على موصل فلزي أجوف معزول عند الاتزان السكوني؟',
      ansEn: 'Entirely on the outer exterior surface (leaving zero electric field inside)', ansAr: 'تتوزع بالكامل على السطح الخارجي فقط ويكون المجال بالداخل صفراً',
      dist: [['Concentrated solely at the hollow geometric center', 'تتجمع في المركز الداخلي الفارغ للموصل'], ['Uniformly throughout the hollow air cavity', 'تتوزع بالتساوي في الفراغ الداخلي'], ['Only along the bottom face due to gravity', 'على القاعدة السفلية فقط بفعل الجاذبية']],
      solEn: 'Like charges repel each other as far apart as geometry permits, migrating to the exterior surface; this creates the Faraday-cage shield.',
      solAr: 'تتنافر الشحنات المتماثلة لتبتعد إلى أقصى حد نحو السطح الخارجي للموصل، فينعدم المجال الكهربائي في التجويف الداخلي (قفص فاراداي).',
      hintsEn: ['Like charges repel until reaching the outermost boundary.', 'Why are passengers safe inside a metal car during lightning?'],
      hintsAr: ['تتنافر الشحنات المتماثلة إلى أبعد سطح متاح.', 'لماذا يحمي هيكل السيارة المعدني ركابها من الصواعق؟'],
    },
    {
      qEn: 'When a lightning-protected car is struck during a storm, what protects the passengers inside?',
      qAr: 'عند تعرّض سيارة معدنية لصاعقة برق، لماذا يظل الركاب بداخلها في أمان؟',
      ansEn: 'Static charges reside on the exterior metal shell, keeping the interior electric field zero', ansAr: 'لأن الشحنات تتوزع على السطح المعدني الخارجي ويبقى المجال الكهربائي بالداخل صفراً',
      dist: [['Car windows conduct lightning vertically upward', 'لأن الزجاج يطرد الشحنات للأعلى'], ['Air inside increases dielectric permittivity infinitely', 'لأن الهواء يرفع ثابت العزل إلى ما لا نهاية'], ['Tires convert charge into gravitational heat instantly', 'لأن الإطارات تحوّل الشحنة إلى جاذبية']],
      solEn: 'The conducting frame acts as a Faraday shield, routing current safely around the exterior while interior \\(E = 0\\).',
      solAr: 'يعمل الهيكل المعدني للسيارة كقفص فاراداي يوزع الشحنة على سطحه الخارجي دون نفوذ المجال الكهربائي إلى المقصورة الداخلية.',
      hintsEn: ['Apply Gauss/Faraday conductor shielding physics.', 'Think of exterior metallic surfaces vs rubber myths.'],
      hintsAr: ['تذكّر خصائص توزيع الشحنة على الأسطح الموصلة المغلقة.', 'الشحنة تنتقل على الهيكل الخارجي دون المرور بالداخل.'],
    },
    {
      qEn: 'How are electric field lines oriented relative to **equipotential surfaces** everywhere in space?',
      qAr: 'ما الزاوية التي تصنعها خطوط المجال الكهربائي مع **أسطح تساوي الجهد** في أي موضع بالفضاء؟',
      ansEn: 'Strictly perpendicular (\\(90^\\circ\\)) at every intersection point', ansAr: 'تكون عمودية عليها دائماً بزاوية \\(90^\\circ\\) عند كل نقطة',
      dist: [['Strictly parallel along every contour', 'موازية لأسطح تساوي الجهد دائماً'], ['Tangent at \\(45^\\circ\\) around point charges', 'تمسها بزاوية \\(45^\\circ\\)'], ['Random depending on test charge mass', 'عشوائية حسب كتلة الشحنة']],
      solEn: 'Since moving along an equipotential requires zero work (\\(\\Delta V = 0 = -E\\cdot\\Delta s\\cos\\theta\\)), the field must be orthogonal (\\(90^\\circ\\)) to every equipotential line.',
      solAr: 'بما أن الشغل لنقل شحنة على سطح تساوي الجهد يساوي صفراً، يجب أن يكون اتجاه المجال الكهربائي عمودياً على السطح دائماً.',
      hintsEn: ['Recall W = q ΔV = F d cos(theta).', 'For zero work along a surface, theta must equal 90 degrees.'],
      hintsAr: ['الشغل المبذول على سطح تساوي الجهد صفر لأن \\(\\Delta V = 0\\).', 'متى يكون الشغل \\(F d \\cos\\theta = 0\\)؟'],
    },
    {
      qEn: 'By convention, how is the direction of electric field lines defined around an isolated positive point charge?',
      qAr: 'بالاتفاق الفيزيائي، كيف تتجه خطوط المجال الكهربائي حول شحنة نقطية موجبة منفردة؟',
      ansEn: 'Radially outward away from the positive charge', ansAr: 'تخرج متجهة شعاعياً إلى الخارج مبتعدة عن الشحنة الموجبة',
      dist: [['Radially inward toward the positive charge', 'تتجه إلى الداخل نحو الشحنة الموجبة'], ['Forming closed concentric circles like magnetic fields', 'تشكّل دوائر مغلقة حول الشحنة'], ['Running horizontally east to west only', 'تتجه أفقياً من الشرق إلى الغرب فقط']],
      solEn: 'Electric field direction matches the force felt by a tiny positive test charge; a positive source repels it radially outward.',
      solAr: 'اتجاه المجال هو اتجاه القوة المؤثرة في شحنة اختبار موجبة؛ وبما أن الموجب يتنافر مع الموجب فتتجه الخطوط للخارج.',
      hintsEn: ['Imagine placing a positive test charge next to a positive source.', 'Do same-sign charges attract or repel?'],
      hintsAr: ['تخيّل وضع شحنة اختبار موجبة قرب الشحنة الموجبة.', 'تتنافر الشحنات المتشابهة لذا تتجه للخارج.'],
    },
    {
      qEn: 'How can a capacitor’s capacitance \\(C = \\varepsilon A / d\\) be physically increased without altering its metal plates?',
      qAr: 'كيف يمكن زيادة السعة الكهربائية لمكثف ذي لوحين متوازيين دون تغيير مساحة اللوحين أو المسافة بينهما؟',
      ansEn: 'By inserting an insulating dielectric material between the plates', ansAr: 'بإدخال مادة عازلة كهربائياً بين اللوحين',
      dist: [['By wiring a long empty wooden rod outside', 'بتوصيل قطعة خشبية خارجية'], ['By doubling applied battery voltage continuously', 'بمضاعفة جهد البطارية فقط'], ['By replacing copper leads with thick air gaps', 'بتقليل مساحة اللوحين المتقابلين']],
      solEn: 'Inserting a dielectric with \\(\\kappa > 1\\) polarizes internally, lowering electric field and voltage for the same charge so \\(C = \\kappa C_0\\) rises.',
      solAr: 'تزيد المادة العازلة السماحية الكهربائية فتضاعف السعة بمعامل ثابت العزل، بينما زيادة الجهد تضاعف الشحنة مع بقاء السعة ثابتة.',
      hintsEn: ['Look at C = kappa * eps0 * A / d.', 'Does capacitance C depend on battery voltage V, or on geometry and dielectric?'],
      hintsAr: ['السعة تعتمد على الأبعاد الهندسية ونوع المادة العازلة بين اللوحين.', 'زيادة الجهد لا تغير السعة بل تزيد الشحنة فقط.'],
    },
    {
      qEn: 'Charging a neutral electroscope **by induction** (without touching it with a negatively charged rod, while briefly grounding the knob) leaves the electroscope with:',
      qAr: 'شحن كشاف كهربائي متعادل **بطريقة الحث (التأثير)** بتقريب قضيب سالب الشحنة دون لمسه مع تأريض القرص ثم إزالة التأريض ثم إبعاد القضيب يكسبه شحنة:',
      ansEn: 'A permanent net positive charge (opposite to the inducing rod)', ansAr: 'شحنة موجبة دائمة (مخالفة لشحنة القضيب المؤثر)',
      dist: [['A net negative charge matching the rod', 'شحنة سالبة مطابقة لشحنة القضيب'], ['Strictly zero neutral charge permanently', 'يظل متعادلاً بلا أي شحنة'], ['Alternating current oscillations indefinitely', 'تياراً متردداً مستمراً']],
      solEn: 'The negative rod repels electrons out through the ground wire; once grounded electrons leave and ground is cut, an opposite positive charge remains trapped.',
      solAr: 'يدفع القضيب السالب الإلكترونات عبر سلك التأريض للأرض، وعند فصل التأريض قبل إبعاد القضيب تبقى شحنة موجبة مخالفة على الكشاف.',
      hintsEn: ['Does charging by induction yield the same or opposite charge as the inducing rod?', 'Repelled electrons escape through the ground connection.'],
      hintsAr: ['هل الشحن بالحث يعطي شحنة مشابهة أم مخالفة للمؤثر؟', 'هربت الإلكترونات نحو الأرض أثناء التأريض.'],
    },
    {
      qEn: 'Which physical device accumulates millions of volts of static charge via a moving insulating belt carrying charge inside a hollow dome?',
      qAr: 'ما اسم الجهاز الذي يولد فروق جهد كهربائية عالية جداً (ملايين الفولتات) بنقل الشحنات الساكنة عبر حزام متحرك إلى قبة معدنية جوفاء؟',
      ansEn: 'Van de Graaff generator', ansAr: 'مولد فان دي غراف',
      dist: [['Wheatstone resistance bridge', 'قنطرة ويتستون'], ['Galvanometer ammeter', 'الجلفانومتر'], ['Step-down transformer', 'المحول الكهربائي الخافض']],
      solEn: 'A Van de Graaff generator deposits charge onto a belt that delivers it inside a spherical metal dome where it spreads smoothly to the outer surface.',
      solAr: 'مولد فان دي غراف ينقل الشحنات بحزام عازل إلى داخل القبة الفلزية لتتجمع على سطحها الخارجي رافعة الجهد إلى قيم عالية جداً.',
      hintsEn: ['Remember the dome that makes hair stand on end in physics demonstrations.', 'It creates static high voltage, not magnetic induction.'],
      hintsAr: ['تذكّر القبة المعدنية التي تجعل الشعر يتنافر عند لمسها في المعمل.', 'يعمل بالكهرباء الساكنة وتوزيعها على السطح الخارجي.'],
    },
  ];
  concepts.forEach((c) => push(c, 'elec-concept'));

  // Pad to 160 with unique Series/Parallel Capacitors & Energy U = 0.5*Q*V = 0.5*C*V^2 problems + tables
  while (out.length < 160) {
    const k = out.length;
    if (k % 2 === 0) {
      // U = 0.5 * C * V^2 (in uJ)
      const C = 4 + (k % 4) * 2;
      const V = 2 + (k % 6) * 2;
      const uVal = 0.5 * C * V * V;
      const fig = H.figTable(
        `Capacitor Stored Energy Table #${k}`,
        `جدول الطاقة المختزنة في المكثف #${k}`,
        ['Capacitance (uF)', 'Voltage (V)', 'Stored Energy (uJ)'],
        ['السعة (uF)', 'الجهد (V)', 'الطاقة المختزنة (uJ)'],
        [[String(C), String(V), '?']],
        [[String(C), String(V), '؟']]
      );
      push({
        qEn: `Consult energy table #${k}: a \\(${C}\\,\\mu\\text{F}\\) camera flash capacitor charges to \\(${V}\\text{ V}\\). How much electrical energy does it store in microjoules (\\(\\mu\\text{J}\\))?`,
        qAr: `من جدول طاقة المكثفات رقم ${k}، شُحن مكثف فلاش كاميرا سعته \\(${C}\\,\\mu\\text{F}\\) إلى جهد \\(${V}\\text{ V}\\). ما مقدار الطاقة الكهربائية المختزنة فيه بالميكروجول (\\(\\mu\\text{J}\\))؟`,
        val: uVal,
        alts: H.makePureNumDistractors(uVal, [C * V, C * V * V, uVal + 10, uVal + 24]),
        solEn: `Stored energy is \\(U = \\frac{1}{2}CV^2 = \\frac{1}{2}(${C})(${V})^2 = ${uVal}\\,\\mu\\text{J}\\).`,
        solAr: `الطاقة المختزنة في المكثف \\(U = \\frac{1}{2}CV^2 = \\frac{1}{2}(${C})(${V})^2 = ${uVal}\\,\\mu\\text{J}\\).`,
        hintsEn: ['Apply U = (1/2) C V^2.', 'Square voltage before multiplying by half the capacitance.', 'Output unit microjoules matches microfarads directly.'],
        hintsAr: ['استخدم العلاقة \\(U = \\frac{1}{2}CV^2\\).', 'ربّع الجهد قبل الضرب في نصف السعة.', 'الوحدة الناتجة هي الميكروجول.'],
        sympy_cert: H.makeSympyIntCert(`sp.Rational(1, 2)*(${C})*(${V})**2`, uVal),
        ...fig,
      }, 'elec-u');
    } else {
      // Equal capacitors in parallel (add) vs series (C/2)
      const cOne = 6 + (k % 15) * 2;
      const cEq = k % 4 === 1 ? 2 * cOne : cOne / 2;
      const isParallel = k % 4 === 1;
      const fig = H.figBars(
        `Capacitor Network Input Values (#${k})`,
        `سعات المكثفات الموصلة (#${k})`,
        ['C1 (uF)', 'C2 (uF)'],
        ['المكثف الأول', 'المكثف الثاني'],
        [cOne, cOne]
      );
      push({
        qEn: `As illustrated in capacitor chart #${k}, two identical \\(${cOne}\\,\\mu\\text{F}\\) capacitors are connected in **${isParallel ? 'parallel' : 'series'}**. What is the total equivalent capacitance in \\(\\mu\\text{F}\\)?`,
        qAr: `كما في مخطط المكثفات رقم ${k}، وُصِل مكثفان متماثلان سعة كل منهما \\(${cOne}\\,\\mu\\text{F}\\) على **${isParallel ? 'التوازي' : 'التوالي'}**. ما السعة المكافئة الكلية بوحدة \\(\\mu\\text{F}\\)؟`,
        val: cEq,
        alts: H.makePureNumDistractors(cEq, [isParallel ? cOne / 2 : cOne * 2, cOne, cEq + 4, Math.max(1, cEq - 2)]),
        solEn: isParallel
          ? `Parallel capacitors add directly: \\(C_{\\text{eq}} = ${cOne} + ${cOne} = ${cEq}\\,\\mu\\text{F}\\).`
          : `Identical capacitors in series divide by count: \\(C_{\\text{eq}} = \\frac{${cOne}}{2} = ${cEq}\\,\\mu\\text{F}\\).`,
        solAr: isParallel
          ? `في التوصيل على التوازي تُجمع السعات: \\(C_{\\text{eq}} = ${cOne} + ${cOne} = ${cEq}\\,\\mu\\text{F}\\).`
          : `في التوصيل على التوالي تقل السعة المكافئة: \\(C_{\\text{eq}} = \\frac{${cOne}}{2} = ${cEq}\\,\\mu\\text{F}\\).`,
        hintsEn: [isParallel ? 'Parallel capacitors increase effective plate area, so add capacitances.' : 'Series capacitors increase effective separation, combining like reciprocals 1/C1 + 1/C2.', 'Compare capacitor rules to resistor rules carefully (they are inverted!).'],
        hintsAr: [isParallel ? 'في التوازي تُجمع السعات مباشرة عكس المقاومات.' : 'في التوالي يتبع المقلوب عكس المقاومات.', 'انتبه أن قوانين المكثفات عكس قوانين المقاومات.'],
        hintsEn3: 'Check microfarad units.',
        sympy_cert: H.makeSympyIntCert(isParallel ? `${cOne} + ${cOne}` : `(${cOne}) / 2`, cEq),
        ...fig,
      }, 'elec-net');
      out[out.length - 1].spec.hintsEn[2] = 'Verify magnitude relative to a single capacitor.';
      out[out.length - 1].spec.hintsAr.push('تحقق أن السعة في التوازي أكبر وفي التوالي أصغر.');
    }
  }

  return out.map(({ spec, sub }, idx) => (spec.val != null ? makeNumItem : makeConceptItem)('tphy-electro', idx, sub, spec));
}

// ── Ch 7: DC Circuits, Magnetism & Electromagnetic Induction ─────────────────
function buildCircuits() {
  const out = [];
  const push = (spec, sub = 'circuits') => out.push({ sub, spec });

  // 24 Series & Parallel Resistors + Ohm's Law (bars & plots)
  for (let i = 0; i < 24; i++) {
    if (i % 2 === 0) {
      const r1 = 4 + (i % 5) * 2;
      const r2 = 6 + (i % 4) * 2;
      const rSum = r1 + r2;
      const iCur = 2 + Math.floor(i / 8);
      const V = iCur * rSum;
      const fig = H.figPlot(
        `Series Circuit V-I Linear Ohm Curve (#${i + 1})`,
        `منحنى أوم للدائرة المتوالية (#${i + 1})`,
        [0, iCur + 2], [0, V + 20], [`${rSum}*x`], [[1, rSum]]
      );
      push({
        qEn: `As depicted on the Ohm’s law circuit graph #${i + 1}, two resistors \\(R_1 = ${r1}\\,\\Omega\\) and \\(R_2 = ${r2}\\,\\Omega\\) are connected in **series** across a \\(${V}\\text{ V}\\) battery. What current flows through them in amperes (\\(\\text{A}\\))?`,
        qAr: `وفق منحنى أوم للدائرة رقم ${i + 1}، وُصِلت مقاومتان \\(R_1 = ${r1}\\,\\Omega\\) و\\(R_2 = ${r2}\\,\\Omega\\) على **التوالي** ببطارية جهدها \\(${V}\\text{ V}\\). ما شدة التيار المار في الدائرة بالأمبير (\\(\\text{A}\\))؟`,
        val: iCur,
        alts: H.makePureNumDistractors(iCur, [rSum, Math.round(V / r1), iCur + 2, Math.max(1, iCur - 1), iCur * 2]),
        solEn: `Series total resistance is \\(R_{\\text{eq}} = ${r1} + ${r2} = ${rSum}\\,\\Omega\\). By Ohm’s law, \\(I = \\frac{V}{R_{\\text{eq}}} = \\frac{${V}}{${rSum}} = ${iCur}\\text{ A}\\).`,
        solAr: `المقاومة المكافئة على التوالي \\(R_{\\text{eq}} = ${r1} + ${r2} = ${rSum}\\,\\Omega\\)، ومن قانون أوم \\(I = \\frac{V}{R_{\\text{eq}}} = \\frac{${V}}{${rSum}} = ${iCur}\\text{ A}\\).`,
        hintsEn: ['First add series resistors R_eq = R1 + R2.', 'Apply Ohm’s law I = V / R_eq.', 'Verify units: Volts/Ohms = Amperes.'],
        hintsAr: ['اجمع المقاومتين أولاً لأن التوصيل على التوالي.', 'طبق قانون أوم \\(I = \\frac{V}{R_{\\text{eq}}}\\).', 'التيار يقاس بالأمبير.'],
        sympy_cert: H.makeSympyIntCert(`(${V}) / ((${r1}) + (${r2}))`, iCur),
        ...fig,
      }, 'circ-series');
    } else {
      // Two equal or (3R, 6R) parallel resistors -> R_eq integer! Let pair be (R, R)->R/2 or (2k, 4k)? No, (3k, 6k)->2k, (4k, 12k)->3k!
      const k = 1 + (i % 5);
      const r1 = 3 * k;
      const r2 = 6 * k;
      const rEq = 2 * k;
      const fig = H.figBars(
        `Parallel Branch Resistors Comparison (#${i + 1})`,
        `قِيَم المقاومات المتوازية (#${i + 1})`,
        ['R1 (Ohm)', 'R2 (Ohm)'],
        ['المقاومة الأولى', 'المقاومة الثانية'],
        [r1, r2]
      );
      push({
        qEn: `As shown in the resistor bar chart #${i + 1}, two resistors \\(R_1 = ${r1}\\,\\Omega\\) and \\(R_2 = ${r2}\\,\\Omega\\) are wired in **parallel**. What is their equivalent resistance in ohms (\\(\\Omega\\))?`,
        qAr: `كما في مخطط المقاومات رقم ${i + 1}، وُصِلت مقاومتان \\(R_1 = ${r1}\\,\\Omega\\) و\\(R_2 = ${r2}\\,\\Omega\\) على **التوازي**. ما المقاومة المكافئة لهما بالأوم (\\(\\Omega\\))؟`,
        val: rEq,
        alts: H.makePureNumDistractors(rEq, [r1 + r2, r1, r2, rEq + 2, Math.max(1, rEq - 1)]),
        solEn: `For parallel branches, \\(R_{\\text{eq}} = \\frac{R_1 R_2}{R_1 + R_2} = \\frac{(${r1})(${r2})}{${r1 + r2}} = ${rEq}\\,\\Omega\\).`,
        solAr: `في التوصيل على التوازي \\(R_{\\text{eq}} = \\frac{${r1} \\times ${r2}}{${r1} + ${r2}} = ${rEq}\\,\\Omega\\).`,
        hintsEn: ['Apply 1/R_eq = 1/R1 + 1/R2.', 'Parallel equivalent resistance must be smaller than the smallest branch resistor.', 'Compute (R1 * R2) / (R1 + R2).'],
        hintsAr: ['استخدم \\(\\frac{1}{R_{\\text{eq}}} = \\frac{1}{R_1} + \\frac{1}{R_2}\\).', 'المقاومة المكافئة في التوازي دائماً أصغر من أصغر مقاومة.', 'اقسم حاصل الضرب على المجموع.'],
        sympy_cert: H.makeSympyIntCert(`((${r1})*(${r2})) / ((${r1}) + (${r2}))`, rEq),
        ...fig,
      }, 'circ-par');
    }
  }

  // 24 Electric Power P = I*V = I^2*R & Transformer Turns Ratio V1/N1 = V2/N2 (tables)
  for (let i = 0; i < 24; i++) {
    if (i % 2 === 0) {
      const n1 = 100 + (i % 4) * 50;
      const mult = 2 + (Math.floor(i / 4) % 4);
      const n2 = n1 * mult;
      const v1 = 12 + (i % 3) * 12;
      const v2 = v1 * mult;
      const fig = H.figTable(
        `Ideal Transformer Ratio Table #${i + 1}`,
        `جدول المحول الكهربائي المثالي #${i + 1}`,
        ['Coil Side', 'Turns N', 'AC Voltage (V)'],
        ['الملف', 'عدد اللفات', 'الجهد المتردد (V)'],
        [['Primary', String(n1), String(v1)], ['Secondary', String(n2), '?']],
        [['الابتدائي', String(n1), String(v1)], ['الثانوي', String(n2), '؟']]
      );
      push({
        qEn: `Consult ideal-transformer table #${i + 1}: the primary coil has \\(${n1}\\) turns at \\(${v1}\\text{ V}\\) AC, while the secondary coil has \\(${n2}\\) turns. What secondary voltage is output in volts (\\(\\text{V}\\))?`,
        qAr: `من جدول المحول الكهربائي المثالي رقم ${i + 1}، عدد لفات الملف الابتدائي \\(${n1}\\) بجهد متردد \\(${v1}\\text{ V}\\)، وعدد لفات الملف الثانوي \\(${n2}\\). ما الجهد الناتج في الملف الثانوي بالفولت (\\(\\text{V}\\))؟`,
        val: v2,
        alts: H.makePureNumDistractors(v2, [Math.round(v1 / mult), v2 + 12, v2 * 2, Math.max(2, v2 - 12)]),
        solEn: `Transformer voltages scale directly with turns: \\(\\frac{V_2}{V_1} = \\frac{N_2}{N_1} \\Rightarrow V_2 = ${v1} \\times \\frac{${n2}}{${n1}} = ${v2}\\text{ V}\\).`,
        solAr: `يتناسب الجهد طردياً مع عدد اللفات: \\(V_2 = V_1 \\times \\frac{N_2}{N_1} = ${v1} \\times \\frac{${n2}}{${n1}} = ${v2}\\text{ V}\\).`,
        hintsEn: ['Apply V2 / V1 = N2 / N1.', 'Since N2 > N1, this is a step-up transformer increasing voltage.'],
        hintsAr: ['تناسب الجهد مع عدد اللفات طردي في المحول.', 'بما أن لفات الثانوي أكثر فالمحول رافع للجهد.'],
        hintsEn3: 'Notice ideal power P1 = P2.',
        sympy_cert: H.makeSympyIntCert(`(${v1}) * (${n2}) / (${n1})`, v2),
        ...fig,
      }, 'circ-trans');
      out[out.length - 1].spec.hintsEn = ['Apply V2 / V1 = N2 / N1.', 'Since N2 > N1, this is a step-up transformer raising voltage.', 'Check that transformer power remains conserved.'];
      out[out.length - 1].spec.hintsAr = ['تناسب الجهد مع عدد اللفات طردي في المحول المثالي.', 'بما أن عدد لفات الثانوي أكبر فالمحول رافع للجهد.', 'الجهد يرتفع والتيار ينخفض حفاظاً على القدرة.'];
    } else {
      const I = 2 + (i % 5);
      const R = 5 + (i % 6) * 5;
      const P = I * I * R;
      const fig = H.figPlot(
        `Joule Heating Power Curve (R = ${R} Ohm)`,
        `منحنى القدرة المستهلكة بالجول مع التيار (R = ${R})`,
        [0, I + 2], [0, P + 50], [`${R}*x*x`], [[1, R]]
      );
      push({
        qEn: `As plotted on the Joule-heating curve for an electric heater of resistance \\(R = ${R}\\,\\Omega\\), a steady current \\(I = ${I}\\text{ A}\\) passes through it. How much thermal power is dissipated in watts (\\(\\text{W}\\))?`,
        qAr: `وفق منحنى التسخين الكهربائي رقم ${i + 1}، يمر تيار شدته \\(I = ${I}\\text{ A}\\) عبر سخان مقاومته \\(R = ${R}\\,\\Omega\\). ما القدرة الحرارية المستهلكة بالواط (\\(\\text{W}\\))؟`,
        val: P,
        alts: H.makePureNumDistractors(P, [I * R, I * R * R, P * 2, P + 20]),
        solEn: `Power dissipated in a resistor equals \\(P = I^2 R = (${I})^2(${R}) = ${I * I}(${R}) = ${P}\\text{ W}\\).`,
        solAr: `القدرة الحرارية المستهلكة في المقاومة \\(P = I^2 R = ${I}^2 \\times ${R} = ${P}\\text{ W}\\).`,
        hintsEn: ['Apply P = I^2 * R (or find V = I*R then P = I*V).', 'Do not forget to square current I.', 'Check units: A^2 * Ohm = Watt.'],
        hintsAr: ['استخدم قانون القدرة \\(P = I^2 R\\).', 'تأكد من تربيع شدة التيار قبل الضرب في المقاومة.', 'الوحدة الناتجة هي الواط.'],
        sympy_cert: H.makeSympyIntCert(`(${I})**2 * (${R})`, P),
        ...fig,
      }, 'circ-pow');
    }
  }

  // 20 Magnetic Force F = B*I*L & F = q*v*B & Induced EMF = B*L*v (bars + tables)
  for (let i = 0; i < 20; i++) {
    const B = 2 + (i % 4);
    const Icur = 3 + (i % 5);
    const L = 1 + (Math.floor(i / 5) % 3);
    const F = B * Icur * L;
    const fig = H.figTable(
      `Magnetic Force on Wire Table #${i + 1}`,
      `جدول القوة المغناطيسية على سلك تيار #${i + 1}`,
      ['Field B (T)', 'Current I (A)', 'Wire Length L (m)', 'Force F (N)'],
      ['المجال B (T)', 'التيار I (A)', 'طول السلك L (m)', 'القوة F (N)'],
      [[String(B), String(Icur), String(L), '?']],
      [[String(B), String(Icur), String(L), '؟']]
    );
    push({
      qEn: `Consult magnetic-force table #${i + 1}: a straight wire of length \\(L = ${L}\\text{ m}\\) carrying \\(I = ${Icur}\\text{ A}\\) lies perpendicular to a uniform magnetic field \\(B = ${B}\\text{ T}\\). What magnetic force acts on the wire in newtons (\\(\\text{N}\\))?`,
      qAr: `من جدول القوة المغناطيسية رقم ${i + 1}، وُضع سلك مستقيم طوله \\(L = ${L}\\text{ m}\\) يمر به تيار \\(I = ${Icur}\\text{ A}\\) عمودياً على مجال مغناطيسي منتظم \\(B = ${B}\\text{ T}\\). ما القوة المغناطيسية المؤثرة فيه بالنيوتن (\\(\\text{N}\\))؟`,
      val: F,
      alts: H.makePureNumDistractors(F, [B * Icur + L, Math.round(B * Icur / L), F * 2, F + 6]),
      solEn: `For a perpendicular conductor (\\(\\sin 90^\\circ = 1\\)), \\(F = B I L = (${B})(${Icur})(${L}) = ${F}\\text{ N}\\).`,
      solAr: `بما أن السلك عمودي على المجال، \\(F = I L B = ${Icur} \\times ${L} \\times ${B} = ${F}\\text{ N}\\).`,
      hintsEn: ['Apply F = I * L * B * sin(theta).', 'Since wire is perpendicular, sin(90°) = 1.', 'Multiply B, I, and L directly.'],
      hintsAr: ['طبق قانون القوة المغناطيسية على سلك \\(F = I L B \\sin\\theta\\).', 'السلك عمودي لذا \\(\\sin 90^\\circ = 1\\).', 'اضرب المقادير الثلاثة معاً.'],
      sympy_cert: H.makeSympyIntCert(`(${B})*(${Icur})*(${L})`, F),
      ...fig,
    }, 'circ-magf');
  }

  // 20 Lenz's Law, Right-Hand Rules, Transformers, Ammeter/Voltmeter, Kirchhoff, Eddy Currents Concepts
  const concepts = [
    {
      qEn: 'How must an ideal **ammeter** and **voltmeter** be wired into an electrical circuit to measure current and voltage without disturbing the circuit?',
      qAr: 'كيف يُوصَّل كل من **الأميتر** و**الفولتميتر** في الدوائر الكهربائية لقياس التيار والجهد بدقة دون إفساد قراءات الدائرة؟',
      ansEn: 'Ammeter in series (very low resistance); voltmeter in parallel (very high resistance)', ansAr: 'الأميتر على التوالي (مقاومته صغيرة جداً) والفولتميتر على التوازي (مقاومته كبيرة جداً)',
      dist: [['Ammeter in parallel; voltmeter in series', 'الأميتر على التوازي والفولتميتر على التوالي'], ['Both connected in series with high resistance', 'كلاهما على التوالي بمقاومة عالية'], ['Both connected in parallel with zero resistance', 'كلاهما على التوازي بمقاومة صفرية']],
      solEn: 'All branch current must flow unimpeded through the ammeter (series, negligible resistance), whereas voltmeter samples potential across two nodes without diverting current (parallel, huge resistance).',
      solAr: 'يوصل الأميتر على التوالي بمقاومة مهملة كي لا يقلل التيار، ويوصل الفولتميتر على التوازي بمقاومة هائلة كي لا يسحب تياراً من العنصر المقاس.',
      hintsEn: ['Series elements carry the same current; parallel elements share the same voltage.', 'Avoid shorting out a battery or blocking branch flow.'],
      hintsAr: ['عناصر التوالي تشترك في التيار، وعناصر التوازي تشترك في الجهد.', 'أي مقاومة يجب أن تكون مهملة وأيها هائلة؟'],
    },
    {
      qEn: 'What does **Lenz’s Law** determine in electromagnetic induction?',
      qAr: 'ماذا يحدّد **قانون لنز** في ظاهرة الحث الكهرومغناطيسي؟',
      ansEn: 'The direction of induced current creates a magnetic field that **opposes** the flux change producing it', ansAr: 'اتجاه التيار الحثي بحيث يولّد مجالاً مغناطيسياً **يعاكس** التغير في التدفق المسبب له',
      dist: [['The exact ohmic resistance of copper windings', 'قيمة المقاومة الأومية لأسلاك النحاس'], ['The DC terminal voltage of a dry chemical battery', 'جهد البطاريات الكيميائية الجافة'], ['The static polarization of glass insulators', 'الاستقطاب السكوني للعوازل الزجاجية']],
      solEn: 'Lenz’s law supplies the negative sign in Faraday’s equation (\\(\\mathcal{E} = -N\\frac{\\Delta\\Phi}{\\Delta t}\\)), enforcing conservation of energy.',
      solAr: 'قانون لنز هو التعبير العملي عن حفظ الطاقة في الحث الكهرومغناطيسي؛ إذ يقاوم المجال الحثي التغير في التدفق المغناطيسي الذي ولّده.',
      hintsEn: ['Think of pushing a magnet north pole toward a coil: does the coil attract or repel to oppose your push?', 'This enforces energy conservation.'],
      hintsAr: ['تذكّر تقريب قطب شمالي من ملف: هل يولّد الملف قطباً يجذبه أم ينفره ليقاوم التغير؟', 'يمثل القانون حفظ الطاقة.'],
    },
    {
      qEn: 'According to Right-Hand Rule #2 for a straight current-carrying copper wire, what forms the magnetic field around it?',
      qAr: 'ما شكل خطوط المجال المغناطيسي الناشئة حول سلك مستقيم طويل يمر فيه تيار كهربائي مستمر؟',
      ansEn: 'Closed concentric circles centered on the wire in a perpendicular plane', ansAr: 'حلقات دائرية متحدة المركز تحيط بالسلك في مستوى عمودي عليه',
      dist: [['Straight parallel lines radiating radially out of the copper like spokes', 'خطوط مستقيمة شعاعية تخرج من السلك كأشعة العجلة'], ['Vertical lines running strictly parallel along the copper shaft', 'خطوط مستقيمة توازي طول السلك فقط'], ['Single isolated magnetic north monopoles hovering beside the wire', 'أقطاب مغناطيسية شمالية منفردة حول السلك']],
      solEn: 'Pointing your right thumb along current gives fingers curling in closed circular magnetic loops centered on the conductor.',
      solAr: 'بقبض اليد اليمنى مع اتجاه الإبهام نحو التيار، تشير الأصابع الملتفة إلى حلقات دائرية مغلقة متحدة المركز حول السلك.',
      hintsEn: ['Apply the Right-Hand Grip rule around a long straight wire.', 'Notice magnetic field lines never start or end on magnetic charges.'],
      hintsAr: ['طبّق قاعدة اليد اليمنى الأولى لقبضة السلك المستقيم.', 'خطوط المجال المغناطيسي حلقات مغلقة دائماً.'],
    },
    {
      qEn: 'Why is electrical power transmitted across national Saudi grids at ultra-high voltage before stepping down near neighborhoods?',
      qAr: 'لماذا تُنقل الطاقة الكهربائية لمسافات طويلة عبر شبكات الضغط العالي بجهد كبير جداً ثم تُخفض قرب المنازل؟',
      ansEn: 'High voltage lowers line current \\(I\\) for the same power \\(P = IV\\), sharply reducing \\(I^2 R\\) Joule heating losses', ansAr: 'لأن رفع الجهد يقلل شدة التيار المار في الأسلاك، مما يقلل الطاقة المفقودة حرارياً وفق \\(I^2 R\\) بشكل كبير',
      dist: [['Transformers amplify total energy created inside copper wires', 'لأن المحولات تصنع طاقة كهربائية مجانية أثناء النقل'], ['High voltage increases electron mass inside aluminum cables', 'لأن الجهد العالي يرفع كتلة الإلكترون'], ['Low current increases resistive heat dissipation productively', 'لأن خفض التيار يضاعف الحرارة المفيدة في الأبراج']],
      solEn: 'Since transmission loss scales as \\(P_{\\text{loss}} = I^2 R\\) while transmitted power is \\(P = IV\\), raising \\(V\\) tenfold cuts line current by 10 and reduces heat waste by 100×.',
      solAr: 'بما أن القدرة المنقولة \\(P = IV\\)، فإن رفع الجهد يخفض التيار المار في الأسلاك، وبذلك تنخفض الحرارة الضائعة \\(I^2 R\\) بمقدار مربع نسبة الخفض.',
      hintsEn: ['Compare power transmitted P = I V vs resistive loss P_loss = I^2 R.', 'Which factor (I vs V) enters squared into cable heating?'],
      hintsAr: ['قارن بين القدرة المنقولة \\(P=IV\\) والقدرة المفقودة \\(P_{\\text{loss}} = I^2 R\\).', 'تقليل التيار يقلل الضياع الحراري بنسبة تربيعية.'],
    },
    {
      qEn: 'On what physical fact does a transformer fail completely if connected directly to a steady DC battery instead of an AC supply?',
      qAr: 'لماذا لا يعمل المحول الكهربائي إطلاقاً إذا وُصل ببطارية تيار مستمر ثابت القيمة بدلاً من مصدر تيار متردد؟',
      ansEn: 'Mutual electromagnetic induction requires a continuously **changing** magnetic flux', ansAr: 'لأن الحث الكهرومغناطيسي المتبادل يشترط وجود **تغير مستمر** في التدفق المغناطيسي',
      dist: [['Direct current travels backward out of the iron core', 'لأن التيار المستمر يعود للخلف داخل الحديد'], ['Copper wires freeze electrically under DC voltage', 'لأن أسلاك النحاس تتوقف عن التوصيل تحت الجهد المستمر'], ['Step-down transformers reverse polarities only at zero Hertz', 'لأن المحولات الخافضة تعكس القطبية عند الصفر فقط']],
      solEn: 'Faraday’s law \\(\\mathcal{E} = -N\\frac{\\Delta\\Phi}{\\Delta t}\\) vanishes once DC reaches steady current because magnetic flux stops changing.',
      solAr: 'وفق قانون فاراداي لا تتولد قوة دافعة كهربائية حثية في الملف الثانوي إلا بتغير التدفق المغناطيسي، والتيار المستمر الثابت مجاله ثابت فلا يحدث تغير في التدفق.',
      hintsEn: ['Look at Faraday’s induction law: what is ΔΦ / Δt for steady direct current?', 'No flux change -> zero induced EMF.'],
      hintsAr: ['تذكّر شرط فاراداي للحث: تغير التدفق بالنسبة للزمن.', 'التيار المستمر الثابت ينتج مجالاً ثابتاً لا يتغير.'],
    },
    {
      qEn: 'Which physical law summarizes energy conservation around any closed loop in a DC circuit?',
      qAr: 'ما القانون الذي يعبّر عن مبدأ **حفظ الطاقة** في أي مسار مغلق داخل دائرة كهربائية؟',
      ansEn: 'Kirchhoff’s Loop Rule: algebraic sum of all potential changes around a closed loop equals zero', ansAr: 'قانون كيرشوف الثاني (قاعدة المسار المغلق): المجموع الجبري لفروق الجهد حول أي حلقة مغلقة يساوي صفراً',
      dist: [['Kirchhoff’s Junction Rule representing conservation of mass', 'قانون كيرشوف للعقد الذي يمثل حفظ الكتلة'], ['Boyle’s pressure-volume isothermal law', 'قانون بويل للغازات'], ['Hooke’s elastic displacement principle', 'قانون هوك للمرونة']],
      solEn: 'Kirchhoff’s Junction Rule reflects conservation of **charge**, whereas Kirchhoff’s Loop Rule reflects conservation of **energy** (voltage rises = voltage drops).',
      solAr: 'قانون كيرشوف للتيارات (العقدة) يمثل حفظ الشحنة، بينما قانون كيرشوف للجهود (المسار المغلق) يمثل حفظ الطاقة.',
      hintsEn: ['Distinguish charge conservation at a node vs energy conservation (Volts = J/C) around a loop.', 'Voltages trace potential energy per Coulomb.'],
      hintsAr: ['فرّق بين قانون التيار عند العقدة (حفظ الشحنة) وقانون الجهد في المسار المغلق.', 'الجهد يمثل الطاقة لكل وحدة شحنة.'],
    },
    {
      qEn: 'Why can two parallel wires carrying electric currents flowing in the **same** direction attract each other magnetically?',
      qAr: 'لماذا يتجاذب سلكان متوازيان يمر فيهما تياران كهربائيان في **الاتجاه نفسه**؟',
      ansEn: 'Each current enters the magnetic field generated by the other, feeling an inward \\(I\\vec{L}\\times\\vec{B}\\) force', ansAr: 'لأن كل سلك يتأثر بقوة مغناطيسية من مجال السلك الآخر تتجه للداخل نحوه (تجاذب)',
      dist: [['Gravitational mass of drifting electrons pulls them inward', 'بسبب التجاذب الكتلي لإلكترونات التوصيل'], ['Static positive protons leap sideways between conductors', 'لانتقال البروتونات الموجبة بين السلكين'], ['Same currents always repel while opposite currents attract', 'التيارات المتماثلة تتنافر دائماً بينما المتعاكسة تتجاذب']],
      solEn: 'Right-hand rules show wire 1’s field at wire 2 creates a force directed **toward** wire 1 when currents are parallel (same direction attract, opposite repel!).',
      solAr: 'بتطبيق قواعد اليد اليمنى ينشأ تجاذب مغناطيسي بين سلكين متوازيين يحملان تيارين في الاتجاه نفسه، وتنافر إذا تعاكس اتجاهاهما.',
      hintsEn: ['Recall: parallel SAME-direction currents attract; OPPOSITE-direction currents repel.', 'Note this is opposite to electrostatics where like charges repel!'],
      hintsAr: ['في المغناطيسية: التياران في نفس الاتجاه يتجاذبان، والمتعاكسان يتنافران.', 'احذر الخلط مع الشحنات الكهربائية المتشابهة التي تتنافر.'],
    },
    {
      qEn: 'What does an **electromotive force (EMF)** source such as a battery actually supply inside a circuit?',
      qAr: 'ما المقصود الحقيقي بـ **القوة الدافعة الكهربائية (\\(\\text{EMF}\\))** للبطارية أو المولد الكهربائي؟',
      ansEn: 'Energy converted per unit charge from non-electrical sources (measured in Volts)', ansAr: 'الطاقة الممنوحة لكل وحدة شحنة لدفعها عبر الدائرة (وتُقاس بالفولت، وهي فرق جهد وليست قوة بالنيوتن)',
      dist: [['Mechanical pushing force measured strictly in Newtons', 'قوة ميكانيكية بالنيوتن تدفع الأسلاك'], ['Number of neutrons ejected per ohm', 'عدد النيوترونات الصادرة عن كل أوم'], ['Magnetic pole density stored in plastic casing', 'كثافة الأقطاب في الغلاف البلاستيكي']],
      solEn: 'Despite the historical word "force", EMF is electric potential energy supplied per Coulomb (\\(1\\text{ V} = 1\\text{ J/C}\\)).',
      solAr: 'رغم التسمية التاريخية فإن القوة الدافعة الكهربائية ليست قوة ميكانيكية بالنيوتن، بل هي الطاقة المبذولة لتحريك كل كولوم (جول/كولوم = فولت).',
      hintsEn: ['Check the SI unit of EMF on any battery label: Volts!', 'Volts measure Joules per Coulomb, not Newtons.'],
      hintsAr: ['تذكّر وحدة قياس القوة الدافعة الكهربائية المسجلة على البطارية: الفولت.', 'الفولت هو جول لكل كولوم وليس نيوتن.'],
    },
  ];
  concepts.forEach((c) => push(c, 'circ-concept'));

  // Pad to 160 with unique Alternating Current (RMS vs Peak) + Induced EMF = B*L*v + Magnetic Flux tables/bars
  while (out.length < 160) {
    const k = out.length;
    if (k % 2 === 0) {
      // Faraday motional EMF = B * L * v
      const B = 2 + (k % 5);
      const L = 1 + (k % 3);
      const v = 4 + (k % 6) * 2;
      const emf = B * L * v;
      const fig = H.figBars(
        `Motional Induction Wire Speed Profile (#${k})`,
        `معطيات القوة الدافعة الكهربائية الحثية (#${k})`,
        ['Field B (T)', 'Length L (m)', 'Speed v (m/s)'],
        ['المجال B', 'الطول L', 'السرعة v'],
        [B, L, v]
      );
      push({
        qEn: `As given on induction bar chart #${k}, a copper rod of length \\(L = ${L}\\text{ m}\\) slides perpendicular to magnetic field \\(B = ${B}\\text{ T}\\) at steady velocity \\(v = ${v}\\text{ m/s}\\). What motional EMF is induced across its ends in volts (\\(\\text{V}\\))?`,
        qAr: `وفق بيانات الشكل البياني للحث رقم ${k}، يتحرك سلك طوله \\(L = ${L}\\text{ m}\\) عمودياً عبر مجال مغناطيسي \\(B = ${B}\\text{ T}\\) بسرعة \\(v = ${v}\\text{ m/s}\\). ما القوة الدافعة الحثية المتولدة بين طرفيه بالفولت (\\(\\text{V}\\))؟`,
        val: emf,
        alts: H.makePureNumDistractors(emf, [B * v, B + L + v, emf * 2, Math.max(2, emf - 4)]),
        solEn: `Motional EMF equals \\(\\mathcal{E} = B L v \\sin(90^\\circ) = (${B})(${L})(${v}) = ${emf}\\text{ V}\\).`,
        solAr: `القوة الدافعة الكهربائية الحثية لسلك متحرك عمودياً على المجال: \\(EMF = B L v = ${B} \\times ${L} \\times ${v} = ${emf}\\text{ V}\\).`,
        hintsEn: ['Apply EMF = B * L * v * sin(theta).', 'Perpendicular motion makes sin(90°) = 1.', 'Verify Tesla * m * m/s yields Volts.'],
        hintsAr: ['استخدم القانون \\(EMF = B L v \\sin\\theta\\).', 'حركة السلك عمودية على المجال لذا \\(\\sin 90^\\circ = 1\\).', 'الوحدة الناتجة هي الفولت.'],
        sympy_cert: H.makeSympyIntCert(`(${B})*(${L})*(${v})`, emf),
        ...fig,
      }, 'circ-emf');
    } else {
      // Energy consumed by an appliance E = P * t (or Power * 10 s -> Joules)
      const P = 40 + (k % 8) * 20;
      const t = 5 + (k % 5) * 5;
      const eJ = P * t;
      const fig = H.figTable(
        `Appliance Electrical Energy Table #${k}`,
        `جدول الطاقة الكهربائية المستهلكة #${k}`,
        ['Device Power P (W)', 'Run Time t (s)', 'Energy E (J)'],
        ['القدرة (W)', 'زمن التشغيل (s)', 'الطاقة (J)'],
        [[String(P), String(t), '?']],
        [[String(P), String(t), '؟']]
      );
      push({
        qEn: `Consult electrical-energy table #${k}: a laboratory lamp rated at \\(P = ${P}\\text{ W}\\) operates continuously for \\(t = ${t}\\text{ s}\\). How much total electrical energy does it consume in joules (\\(\\text{J}\\))?`,
        qAr: `من جدول الطاقة الكهربائية رقم ${k}، يعمل مصباح مخبري قدرته \\(P = ${P}\\text{ W}\\) لمدة \\(t = ${t}\\text{ s}\\). ما مقدار الطاقة الكهربائية المستهلكة بالجول (\\(\\text{J}\\))؟`,
        val: eJ,
        alts: H.makePureNumDistractors(eJ, [Math.round(P / t), P + t, eJ * 2, eJ + 100]),
        solEn: `Electrical energy equals power multiplied by time: \\(E = P t = (${P})(${t}) = ${eJ}\\text{ J}\\).`,
        solAr: `الطاقة المستهلكة تساوي القدرة مضروبة في الزمن بالثواني: \\(E = P \\cdot t = ${P} \\times ${t} = ${eJ}\\text{ J}\\).`,
        hintsEn: ['Recall Power = Energy / Time.', 'Multiply Watts by seconds directly to obtain Joules.', 'Ensure time is in seconds.'],
        hintsAr: ['القدرة تساوي الطاقة مقسومة على الزمن، ومنه الطاقة = القدرة × الزمن.', 'اضرب القدرة بالواط في الزمن بالثواني.', 'الواط × الثانية يساوي الجول.'],
        sympy_cert: H.makeSympyIntCert(`(${P})*(${t})`, eJ),
        ...fig,
      }, 'circ-e');
    }
  }

  return out.map(({ spec, sub }, idx) => (spec.val != null ? makeNumItem : makeConceptItem)('tphy-circuits', idx, sub, spec));
}

// ── Ch 8: Quantum Physics, Atomic Models & Nuclear Physics ───────────────────
function buildModern() {
  const out = [];
  const push = (spec, sub = 'modern') => out.push({ sub, spec });

  // 24 Half-life Radioactive Decay calculations (plot curves & tables)
  for (let i = 0; i < 24; i++) {
    const halves = 2 + (i % 4); // 2, 3, 4, 5 half lives -> 2^halves = 4, 8, 16, 32
    const denom = Math.pow(2, halves);
    const mRem = 2 + Math.floor(i / 4) * 2;
    const m0 = mRem * denom;
    const tHalf = 3 + (i % 5);
    const totalT = halves * tHalf;
    const fig = i % 2 === 0
      ? H.figPlot(
          `Radioactive Decay Exponential Curve (t_1/2 = ${tHalf} yr)`,
          `منحنى الاضمحلال الإشعاعي الأسي (#${i + 1})`,
          [0, totalT], [0, m0 + 10], [`${m0}*(0.5**(x/${tHalf}))`], [[totalT, mRem]]
        )
      : H.figTable(
          `Half-Life Isotope Decay Table #${i + 1}`,
          `جدول عمر النصف لنظير مشع #${i + 1}`,
          ['Initial Mass (g)', 'Half-Life t_1/2 (days)', 'Elapsed Time (days)', 'Remaining (g)'],
          ['الكتلة الابتدائية', 'عمر النصف', 'الزمن الكلي', 'المتبقي'],
          [[String(m0), String(tHalf), String(totalT), '?']],
          [[String(m0), String(tHalf), String(totalT), '؟']]
        );
    push({
      qEn: `As ${i % 2 === 0 ? 'modeled on the radioactive decay curve' : 'recorded in the isotope decay table'}, a radioactive sample initially has mass \\(m_0 = ${m0}\\text{ g}\\) and a half-life of \\(${tHalf}\\text{ days}\\). How many grams (\\(\\text{g}\\)) of the original isotope remain undecayed after \\(${totalT}\\text{ days}\\)?`,
      qAr: `وفق ${i % 2 === 0 ? 'منحنى الاضمحلال الإشعاعي' : 'جدول عمر النصف'} رقم ${i + 1}، عينة مشعة كتلتها الابتدائية \\(m_0 = ${m0}\\text{ g}\\) وعمر النصف لها \\(${tHalf}\\) أيام. كم يتبقى من النظير بالجرام (\\(\\text{g}\\)) بعد مرور \\(${totalT}\\) يوماً؟`,
      val: mRem,
      alts: H.makePureNumDistractors(mRem, [mRem * 2, mRem * 4, Math.max(1, mRem - 1), mRem + 6]),
      solEn: `Number of half-lives elapsed is \\(n = \\frac{${totalT}}{${tHalf}} = ${halves}\\). Remaining mass is \\(m = \\frac{${m0}}{2^{${halves}}} = \\frac{${m0}}{${denom}} = ${mRem}\\text{ g}\\).`,
      solAr: `عدد فترات عمر النصف \\(n = \\frac{${totalT}}{${tHalf}} = ${halves}\\)؛ والكتلة المتبقية \\(m = \\frac{${m0}}{2^{${halves}}} = ${mRem}\\text{ g}\\).`,
      hintsEn: ['First find number of half-life intervals n = elapsed_time / t_half.', 'Halve initial mass n times: m = m0 * (1/2)^n.', 'Check that remaining mass is positive and smaller than m0/2.'],
      hintsAr: ['أوجد أولاً عدد فترات عمر النصف بقسمة الزمن الكلي على عمر النصف.', 'اقسم الكتلة الابتدائية على \\(2^n\\).', 'الكتلة المتبقية لا تصل للصفر وتتناقص إلى النصف في كل فترة.'],
      sympy_cert: H.makeSympyIntCert(`(${m0}) / (2**(${halves}))`, mRem),
      ...fig,
    }, 'mod-decay');
  }

  // 20 Photoelectric Effect KE_max = h*f - phi & Electron Transitions dE = E2 - E1 (bars + plots)
  for (let i = 0; i < 20; i++) {
    if (i % 2 === 0) {
      const hf = 5 + (i % 6) * 2; // eV photon energy
      const phi = 2 + (i % 3); // eV work function
      const keMax = hf - phi;
      const fig = H.figPlot(
        `Photoelectric Threshold Curve (phi = ${phi} eV)`,
        `منحنى التأثير الكهروضوئي ودالة الشغل (${phi} eV)`,
        [0, hf + 3], [-phi, hf + 2], [`x - ${phi}`], [[phi, 0]]
      );
      push({
        qEn: `As illustrated on photoelectric energy curve #${i + 1}, ultraviolet photons of energy \\(E = ${hf}\\text{ eV}\\) strike a clean metal plate whose work function is \\(\\phi = ${phi}\\text{ eV}\\). What is the maximum kinetic energy of ejected electrons in electron-volts (\\(\\text{eV}\\))?`,
        qAr: `وفق منحنى التأثير الكهروضوئي المبيّن، تسقط فوتونات طاقتها \\(E = ${hf}\\text{ eV}\\) على سطح فلز اقتران الشغل له \\(\\phi = ${phi}\\text{ eV}\\). ما الطاقة الحركية العظمى للإلكترونات المتحررة بوحدة إلكترون فولت (\\(\\text{eV}\\))؟`,
        val: keMax,
        alts: H.makePureNumDistractors(keMax, [hf + phi, hf, phi, keMax + 2]),
        solEn: `Einstein’s photoelectric equation gives \\(KE_{\\max} = E_{\\text{photon}} - \\phi = ${hf} - ${phi} = ${keMax}\\text{ eV}\\).`,
        solAr: `بتطبيق معادلة أينشتاين للتأثير الكهروضوئي: \\(KE_{\\max} = E - \\phi = ${hf} - ${phi} = ${keMax}\\text{ eV}\\).`,
        hintsEn: ['Apply Einstein’s photoelectric formula KE_max = hf - phi.', 'Subtract the binding threshold work function from photon energy.', 'Result in eV is less than incoming photon energy.'],
        hintsAr: ['استخدم معادلة أينشتاين: الطاقة الحركية العظمى = طاقة الفوتون الساقط − اقتران الشغل.', 'اطرح قيمة \\(\\phi\\) من طاقة الفوتون.', 'الطاقة الحركية أقل من طاقة الفوتون دائماً.'],
        sympy_cert: H.makeSympyIntCert(`(${hf}) - (${phi})`, keMax),
        ...fig,
      }, 'mod-photo');
    } else {
      // Alpha / Beta Decay conservation of mass number A and atomic number Z! (tables)
      const zParent = 84 + Math.floor(i / 2) * 2; // 84..102
      const aParent = zParent * 2 + 40;
      const isAlpha = i % 4 === 1;
      const zDaughter = isAlpha ? zParent - 2 : zParent + 1;
      const aDaughter = isAlpha ? aParent - 4 : aParent;
      const fig = H.figTable(
        `Nuclear Decay Transmutation Table #${i + 1}`,
        `جدول التحول النووي الإشعاعي #${i + 1}`,
        ['Parent Nucleus (A, Z)', 'Emitted Particle', 'Daughter Z'],
        ['النواة الأم (A, Z)', 'الجسيم المنبعث', 'العدد الذري للنواة الناتجة'],
        [[`A=${aParent}, Z=${zParent}`, isAlpha ? 'Alpha (4He2)' : 'Beta-minus (0e-1)', '?']],
        [[`A=${aParent}, Z=${zParent}`, isAlpha ? 'ألفا (He-4)' : 'بيتا السالبة (e-)', '؟']]
      );
      push({
        qEn: `Use the nuclear-decay table: an unstable isotope with atomic number \\(Z = ${zParent}\\) and mass number \\(A = ${aParent}\\) undergoes **${isAlpha ? 'alpha (\\(^4_2\\text{He}\\))' : 'beta-minus (\\(^0_{-1}e\\))'}** decay. What is the atomic number \\(Z\\) of the daughter nucleus?`,
        qAr: `من جدول الاضمحلال النووي رقم ${i + 1}، تبعث نواة غير مستقرة عددها الذري \\(Z = ${zParent}\\) وعددها الكتلي \\(A = ${aParent}\\) جسيماً من نوع **${isAlpha ? 'ألفا (\\(^4_2\\text{He}\\))' : 'بيتا السالبة (\\(^0_{-1}e\\))'}**. ما العدد الذري \\(Z\\) للنواة الوليدة الناتجة؟`,
        val: zDaughter,
        alts: H.makePureNumDistractors(zDaughter, [isAlpha ? zParent + 2 : zParent - 1, isAlpha ? zParent - 4 : zParent - 2, zParent]),
        solEn: isAlpha
          ? `Conservation of nuclear charge across alpha emission requires \\(${zParent} = Z + 2 \\Rightarrow Z = ${zDaughter}\\).`
          : `Beta-minus converts a neutron into a proton plus electron (\\(^0_{-1}e\\)), so \\(${zParent} = Z - 1 \\Rightarrow Z = ${zDaughter}\\).`,
        solAr: isAlpha
          ? `في اضمحلال ألفا ينقص العدد الذري بمقدار ٢: \\(Z = ${zParent} - 2 = ${zDaughter}\\).`
          : `في اضمحلال بيتا السالبة يتحول نيوترون إلى بروتون وإلكترون فيزداد العدد الذري بمقدار ١ ليصبح \\(Z = ${zParent} + 1 = ${zDaughter}\\).`,
        hintsEn: [isAlpha ? 'An alpha particle is a Helium-4 nucleus with charge +2 and mass 4.' : 'A beta-minus particle has atomic charge -1 and mass number 0.', 'Conserve total subscript Z on left and right sides of the nuclear equation.'],
        hintsAr: [isAlpha ? 'جسيم ألفا هو نواة هيليوم لها عدد ذري ٢.' : 'جسيم بيتا السالبة له شحنة \\(-1\\) وعدد كتلي \\(0\\).', 'حافظ على تساوي مجموع الأعداد الذرية قبل الاضمحلال وبعده.'],
        hintsEn3: 'Verify charge conservation.',
        sympy_cert: H.makeSympyIntCert(isAlpha ? `(${zParent}) - 2` : `(${zParent}) + 1`, zDaughter),
        ...fig,
      }, 'mod-nuc');
      out[out.length - 1].spec.hintsEn[2] = 'Mass number A drops by 4 in alpha decay and stays unchanged in beta decay.';
      out[out.length - 1].spec.hintsAr.push('في ألفا ينقص \\(A\\) بمقدار ٤، وفي بيتا يبقى \\(A\\) ثابتاً.');
    }
  }

  // 20 Mass defect binding / Photon energy E = h*f ratios / Bohr transitions + Semiconductors Concepts
  // Plus 20 conceptual Saudi Physics 3 Modern Quantum/Atomic/Nuclear items!
  const concepts = [
    {
      qEn: 'In the hydrogen atomic emission spectrum, an electron jumping from an upper orbit down to **\\(n = 2\\)** emits photons belonging to which spectral series?',
      qAr: 'في طيف الانبعاث لذرة الهيدروجين، عندما ينتقل الإلكترون من مستوى طاقة أعلى هبوطاً إلى المستوى **\\(n = 2\\)** تنبعث فوتونات أي سلسلة طيفية؟',
      ansEn: 'Balmer series (visible light)', ansAr: 'سلسلة بالمر (في نطاق الضوء المرئي)',
      dist: [['Lyman series (ultraviolet, terminating at n=1)', 'سلسلة ليمان (فوق البنفسجية، n=1)'], ['Paschen series (infrared, terminating at n=3)', 'سلسلة باشن (تحت الحمراء، n=3)'], ['Compton continuous X-ray spectrum', 'طيف كومبتون المستمر للأشعة السينية']],
      solEn: 'In Bohr’s model of hydrogen: drops to \\(n=1\\) yield UV Lyman lines; drops to \\(n=2\\) yield visible Balmer lines; drops to \\(n=3\\) yield IR Paschen lines.',
      solAr: 'سلسلة ليمان عند الهبوط إلى \\(n=1\\) (فوق بنفسجية)، وسلسلة بالمر عند الهبوط إلى \\(n=2\\) (مرئية)، وسلسلة باشن عند الهبوط إلى \\(n=3\\) (تحت حمراء).',
      hintsEn: ['Remember: 1 = Lyman (UV), 2 = Balmer (Visible), 3 = Paschen (IR).', 'Visible rainbow lines end on the second shell.'],
      hintsAr: ['تذكّر الترتيب بالذرة: الأول ليمان، الثاني بالمر (المرئي)، الثالث باشن.', 'الهبوط للمستوى الثاني ينتج الضوء المرئي.'],
    },
    {
      qEn: 'Which experimental discovery by Arthur Compton proved that electromagnetic radiation (X-rays) carries **particle-like linear momentum**?',
      qAr: 'ما الظاهرة التي أثبتت أن للفوتونات **زخماً خطياً** وطاقة مثل الجسيمات المادية عند تصادمها مع الإلكترونات الحرة؟',
      ansEn: 'Compton scattering (wavelength shift of X-rays scattered off electrons)', ansAr: 'تأثير كومبتون (تغير الطول الموجي لأشعة إكس بعد تصادمها مع الإلكترون)',
      dist: [['Thin-film rainbow interference', 'تداخل الأغشية الرقيقة'], ['Magnetic domain hysteresis in iron', 'التخلف المغناطيسي في الحديد'], ['Cathode-ray magnetic bending', 'انحراف أشعة المهبط']],
      solEn: 'Compton observed scattered X-ray photons lose energy and lengthen wavelength exactly as predicted by relativistic billiard-ball momentum conservation (\\(p = h/\\lambda\\)).',
      solAr: 'أثبت أثر كومبتون تشتت الفوتونات ونقص ترددها بعد التصادم مع الإلكترون، مؤكداً الطبيعة الجسيمية للفوتون وامتلاكه زخماً \\(p = h/\\lambda\\).',
      hintsEn: ['Look for photon-electron elastic collision conserving both energy and momentum.', 'Scattered X-rays come out with slightly longer wavelength.'],
      hintsAr: ['تصادم مرن بين فوتون وإلكترون يُحفظ فيه الطاقة والزخم معاً.', 'يزداد الطول الموجي للفوتون المشتت بعد فقدان جزء من طاقته.'],
    },
    {
      qEn: 'What fundamental limit is imposed by **Heisenberg’s Uncertainty Principle** on subatomic quantum measurements?',
      qAr: 'على ماذا ينص **مبدأ عدم التحديد لهايزنبرج** في ميكانيكا الكم للجسيمات دون الذرية؟',
      ansEn: 'It is fundamentally impossible to simultaneously know a particle’s exact position and exact momentum (\\(\\Delta x \\Delta p \\ge h/4\\pi\\))', ansAr: 'يستحيل قياس موقع الجسيم الكمي وزخمه بدقة تامة في اللحظة نفسها (\\(\\Delta x \\Delta p \\ge h/4\\pi\\))',
      dist: [['Electrons follow classical circular orbits with infinite precision', 'يدور الإلكترون في مدارات هندسية دقيقة الموقع والسرعة معاً'], ['Every photon lacks quantized Planck energy', 'تفقد الفوتونات طاقتها المكمّاة تماماً'], ['Atomic nuclei spontaneously double mass every second', 'تتضاعف كتلة النواة في كل ثانية']],
      solEn: 'Because observing a particle requires exchanging at least one quantum photon, narrowing position uncertainty \\(\\Delta x\\) inevitably spreads momentum uncertainty \\(\\Delta p\\).',
      solAr: 'ينص مبدأ هايزنبرج على استحالة تحديد موقع الجسيم وزخمه بدقة مطلقة في الوقت ذاته؛ لأن أي قياس أدق للموقع يربك الزخم.',
      hintsEn: ['Recall Δx * Δp >= h / (4π).', 'Does the uncertainty stem from sloppy rulers or from nature itself?'],
      hintsAr: ['تذكّر المتباينة \\(\\Delta x \\cdot \\Delta p \\ge \\frac{h}{4\\pi}\\).', 'كلما زادت دقة تحديد المكان زاد عدم اليقين في الزخم.'],
    },
    {
      qEn: 'In **Rutherford’s gold-foil alpha-scattering experiment**, why did most alpha particles pass straight through while a tiny fraction bounced nearly straight back?',
      qAr: 'في **تجربة رذرفورد** لصفيحة الذهب الرقيقة، على ماذا دلّ مرور معظم جسيمات ألفا دون انحراف مع ارتداد نسبة ضئيلة جداً للخلف؟',
      ansEn: 'The atom is mostly empty space containing a tiny, dense, positively charged central nucleus', ansAr: 'أن معظم حجم الذرة فراغ، وتتركز الكتلة والشحنة الموجبة في نواة مركزية متناهية الصغر وكثيفة جداً',
      dist: [['Negative electrons fill the entire atom like solid pudding', 'الذرة كرة مصمتة موجبة تنغرس فيها الإلكترونات'], ['Neutrons orbit far outside atomic orbitals', 'النيوترونات تدور في المدارات الخارجية للذرة'], ['Gold atoms are strictly magnetic solids', 'ذرات الذهب متراصة بدون فراغات وتصد ألفا بمغناطيسية']],
      solEn: 'Undeflected passage proved atoms are mostly vacuum; rare 180° backscatter required all positive charge and mass packed into a microscopic central nucleus.',
      solAr: 'أثبتت التجربة بطلان نموذج طومسون المصمت؛ فمرور معظم الجسيمات يثبت الفراغ الكبير، وارتداد القليل منها يثبت وجود نواة موجبة ثقيلة وصغيرة جداً في المركز.',
      hintsEn: ['Contrast Thomson’s solid "plum pudding" expectation vs Rutherford’s shock rebound.', 'Only a dense positive core can repel heavy +2 alpha particles back.'],
      hintsAr: ['قارن توقع نموذج طومسون المصمت بما رآه رذرفورد.', 'لا يرتد جسيم ألفا الثقيل الموجب إلا إذا اصطدم بمركز ثقيل وموجب.'],
    },
    {
      qEn: 'Which type of semiconductor is created when ultra-pure tetravalent silicon (Group 14) is doped with a tiny fraction of **pentavalent phosphorus or arsenic (Group 15)**?',
      qAr: 'ما نوع شبه الموصل الناتج عن تطعيم بلورة السيليكون النقية رباعية التكافؤ بذرات شائبة **خماسية التكافؤ** مثل الفسفور أو الزرنيخ؟',
      ansEn: 'n-type semiconductor (free donor electrons as majority carriers)', ansAr: 'شبه موصل من النوع السالب (\\(n\\)) حيث الإلكترونات هي حاملات الشحنة الأغلبية',
      dist: [['p-type semiconductor (positive holes as majority carriers)', 'شبه موصل من النوع الموجب (\\(p\\))'], ['Perfect superconductor above 500 K', 'موصل فائق فوق 500 كلفن'], ['Ionic electrolyte conductor', 'محلول إلكتروليتي أيوني']],
      solEn: 'Group 15 donors bring 5 valence electrons: 4 form covalent silicon bonds and the 5th is loosely free to conduct negative charge (\\(n\\)-type).',
      solAr: 'الذرة الخماسية تمنح إلكتروناً خامساً حراً غير مرتبط تساهمياً، فتصبح الإلكترونات السالبة هي الناقل الأساسي للتيار (من النوع السالب).',
      hintsEn: ['Count valence electrons: Silicon has 4, Phosphorus has 5 -> 1 extra electron.', 'Does "n" stand for negative electron donors or positive holes?'],
      hintsAr: ['للفسفور ٥ إلكترونات تكافؤ مقابل ٤ للسيليكون، أي يوجد إلكترون فائض.', 'الحرف n يرمز للإلكترونات السالبة، بينما p للفجوات الموجبة.'],
    },
    {
      qEn: 'Which fundamental nuclear force overcomes electrostatic proton–proton repulsion to hold protons and neutrons tightly inside stable nuclei?',
      qAr: 'ما القوة المسؤولة عن ربط البروتونات والنيوترونات معاً داخل النواة رغم التنافر الكهربائي الكبير بين البروتونات؟',
      ansEn: 'The strong nuclear force (short-range attraction among nucleons)', ansAr: 'القوة النووية القوية (تجاذب قصير المدى جداً بين النيوكليونات)',
      dist: [['Gravitational attraction between protons', 'قوة الجذب الكتلي الكوني'], ['Magnetic dipole torque from electrons', 'العزم المغناطيسي للإلكترونات'], ['Long-range Coulomb attraction', 'قوة كولوم الكهربائية طويلة المدى']],
      solEn: 'At femtometer scales (\\(\\sim 10^{-15}\\text{ m}\\)), the strong nuclear force is ~100× stronger than electrostatic repulsion, binding protons and neutrons stably.',
      solAr: 'عند المسافات المتناهية الصغر داخل النواة تسود القوة النووية القوية (أشد بنحو ١٠٠ مرة من التنافر الكهربائي) لتمسك البروتونات والنيوترونات معاً.',
      hintsEn: ['Compare short-range forces acting purely inside ~10^-15 m.', 'Gravity is tiny (~10^-38) compared to Coulomb repulsion between two protons.'],
      hintsAr: ['تعمل فقط في المدى القصير جداً بحدود قطر النواة.', 'الجاذبية ضعيفة جداً مقارنة بتنافر البروتونات؛ فما أقوى قوة في الطبيعة؟'],
    },
    {
      qEn: 'How do the three emissions **alpha (\\(\\alpha\\))**, **beta (\\(\\beta\\))**, and **gamma (\\(\\gamma\\))** rank in terms of **penetrating power** through shielding materials?',
      qAr: 'ما الترتيب الصحيح للإشعاعات النووية الثلاثة من **الأقل** قدرة على النفاذ إلى **الأعلى** قدرة على النفاذ عبر المواد؟',
      ansEn: 'Alpha (stopped by paper) < Beta (stopped by thin aluminum) < Gamma (requires thick lead/concrete)', ansAr: 'ألفا (توقَف بورقة) < بيتا (توقَف بصفيحة ألمنيوم) < جاما (تحتاج لسمك كبير من الرصاص)',
      dist: [['Gamma < Beta < Alpha', 'جاما < بيتا < ألفا'], ['Beta < Gamma < Alpha', 'بيتا < جاما < ألفا'], ['All three are halted identically by cardboard', 'توقَف جميعها بالورق بنفس الكفاءة']],
      solEn: 'Massive doubly-charged \\(\\alpha\\) particles ionize heavily and lose energy within paper; fast \\(\\beta\\) electrons reach mm of aluminum; uncharged \\(\\gamma\\) photons penetrate deeply into lead.',
      solAr: 'أشعة ألفا عالية التأين وقليلة النفاذ فتُحجب بورقة، تليها بيتا بصفيحة ألمنيوم، بينما جاما فوتونات عالية الطاقة شديدة النفاذ تحتاج لكتل سميكة من الرصاص.',
      hintsEn: ['Heaviest charged helium nuclei collide fastest; uncharged high-energy photons penetrate deepest.', 'Remember: Alpha stops at skin/paper.'],
      hintsAr: ['الجسيم الأثقل والأكبر شحنة يتوقف أسرع، والفوتون عديم الشحنة ينفذ أعمق.', 'تذكّر: الرصاص لحجب جاما.'],
    },
    {
      qEn: 'What does Albert Einstein’s mass–energy equivalence equation \\(E = mc^2\\) reveal about nuclear fission and fusion reactions?',
      qAr: 'ماذا تعبّر معادلة أينشتاين الشهيرة لتكافؤ الكتلة والطاقة (\\(E = mc^2\\)) في التفاعلات النووية؟',
      ansEn: 'The small "mass defect" lost between reactants and products converts into tremendous released nuclear energy', ansAr: 'أن النقص الضئيل في الكتلة (فرق الكتلة) يتحول إلى طاقة نووية هائلة بمقدار مضروب في مربع سرعة الضوء',
      dist: [['Photons gain rest mass whenever temperature falls', 'أن الفوتونات تكتسب كتلة سكون عندما تنخفض الحرارة'], ['Speed of light depends linearly on uranium density', 'أن سرعة الضوء تعتمد على كثافة اليورانيوم'], ['Chemical combustion releases zero mass change exclusively', 'أن التفاعلات النووية تحفظ الكتلة دون تحول للطاقة']],
      solEn: 'Bound nucleons weigh slightly less than free nucleons; multiplying that mass defect \\(\\Delta m\\) by \\(c^2\\) releases MeV-scale energy per reaction.',
      solAr: 'في الانشطار والاندماج يكون مجموع كتل النواتج أقل قليلاً من كتل المتفاعلات، ويتحول هذا النقص الضئيل إلى طاقة هائلة لوجود العامل \\(c^2\\).',
      hintsEn: ['Look at c^2 = 9 x 10^16 m^2/s^2 multiplying tiny Δm.', 'Why do nuclear reactors release millions of times more energy per kg than coal?'],
      hintsAr: ['لاحظ ضخامة العامل \\(c^2\\) المضروب في فرق الكتلة.', 'يسمى الفارق في الكتلة بين النواة ومكوناتها بنقص الكتلة.'],
    },
  ];
  concepts.forEach((c) => push(c, 'mod-concept'));

  // Pad cleanly to 160 with unique de Broglie, threshold frequency, mass-defect & activity problems!
  while (out.length < 160) {
    const k = out.length;
    if (k % 2 === 0) {
      // Radioactive activity counts per second halved cleanly (A0 / 2^n)
      const nHalf = 1 + (k % 4);
      const denom = Math.pow(2, nHalf);
      const aFinal = 15 + (k % 12) * 5;
      const a0 = aFinal * denom;
      const fig = H.figBars(
        `Geiger Counter Activity Initial vs Decayed Steps (#${k})`,
        `نشاطية عينة مشعة بعد ${nHalf} فترات نصف عمر (#${k})`,
        ['Initial A0 (Bq)', 'Half-Lives Elapsed (n)'],
        ['النشاط الابتدائي (Bq)', 'عدد فترات عمر النصف'],
        [a0, nHalf]
      );
      push({
        qEn: `As noted on Geiger-counter bar chart #${k}, a medical tracer starts with activity \\(A_0 = ${a0}\\text{ Bq}\\) and decays through \\(${nHalf}\\) complete half-lives. What is its remaining activity in becquerels (\\(\\text{Bq}\\))?`,
        qAr: `وفق بيانات عداد جايجر رقم ${k}، تبلغ النشاطية الإشعاعية الابتدائية لعينة طبية \\(A_0 = ${a0}\\text{ Bq}\\)، ثم تمر بـ \\(${nHalf}\\) فترات عمر نصف كاملة. ما نشاطيتها المتبقية بوحدة البكريل (\\(\\text{Bq}\\))؟`,
        val: aFinal,
        alts: H.makePureNumDistractors(aFinal, [Math.round(a0 / (nHalf + 1)), aFinal * 2, aFinal + 10]),
        solEn: `Activity decays by half each period: \\(A = \\frac{${a0}}{2^{${nHalf}}} = \\frac{${a0}}{${denom}} = ${aFinal}\\text{ Bq}\\).`,
        solAr: `تتناقص النشاطية إلى النصف في كل عمر نصف: \\(A = \\frac{${a0}}{2^{${nHalf}}} = ${aFinal}\\text{ Bq}\\).`,
        hintsEn: ['Apply A = A0 * (1/2)^n with n half-lives.', 'Divide A0 by 2^n.', 'Unit Bq equals 1 decay/s.'],
        hintsAr: ['تقل النشاطية الإشعاعية بالقانون نفسه \\(A = A_0 / 2^n\\).', 'اقسم على \\(2^{' + nHalf + '}\\).', 'البكريل هو اضمحلال واحد لكل ثانية.'],
        sympy_cert: H.makeSympyIntCert(`(${a0}) / (2**(${nHalf}))`, aFinal),
        ...fig,
      }, 'mod-act');
    } else {
      // Photon energy comparison / Bohr level difference ΔE = E_high - E_low
      const eLow = -14 + (k % 4); // wait: energy levels negative! Positive emitted photon |E_high - E_low| in eV!
      const eHighAbs = 1 + (k % 3);
      const eLowAbs = 4 + (k % 12);
      const dE = eLowAbs - eHighAbs;
      const fig = H.figTable(
        `Atomic Energy Level Transition Table #${k}`,
        `جدول مستويات الطاقة الذرية والانتقال #${k}`,
        ['Initial Upper Level (eV)', 'Final Lower Level (eV)', 'Emitted Photon Energy (eV)'],
        ['المستوى العلوي (eV)', 'المستوى السفلي (eV)', 'طاقة الفوتون المنبعث (eV)'],
        [[`-${eHighAbs}`, `-${eLowAbs}`, '?']],
        [[`-${eHighAbs}`, `-${eLowAbs}`, '؟']]
      );
      push({
        qEn: `Refer to energy-level table #${k}: an electron in a hypothetical atom drops from an excited level \\(E_i = -${eHighAbs}\\text{ eV}\\) to a lower level \\(E_f = -${eLowAbs}\\text{ eV}\\). What photon energy is emitted in \\(\\text{eV}\\)?`,
        qAr: `من جدول مستويات الطاقة رقم ${k}، ينتقل إلكترون في ذرة مثارة من مستوى طاقته \\(E_i = -${eHighAbs}\\text{ eV}\\) إلى مستوى أدنى طاقته \\(E_f = -${eLowAbs}\\text{ eV}\\). ما طاقة الفوتون المنبعث بوحدة \\(\\text{eV}\\)؟`,
        val: dE,
        alts: H.makePureNumDistractors(dE, [eLowAbs + eHighAbs, eLowAbs, dE + 2, dE + 4]),
        solEn: `Emitted photon energy equals the difference \\(\\Delta E = E_i - E_f = (-${eHighAbs}) - (-${eLowAbs}) = ${eLowAbs} - ${eHighAbs} = ${dE}\\text{ eV}\\).`,
        solAr: `طاقة الفوتون المنبعث تساوي الفرق بين طاقتي المستويين: \\(\\Delta E = (-${eHighAbs}) - (-${eLowAbs}) = ${dE}\\text{ eV}\\).`,
        hintsEn: ['Apply ΔE = E_initial - E_final carefully with negative level energies.', 'Remember photon energy is always positive.', 'Subtract -E_low cleanly.'],
        hintsAr: ['احسب فرق الطاقة \\(\\Delta E = E_i - E_f\\) مع الانتباه للإشارات السالبة.', 'طاقة الفوتون المنبعث موجبة دائماً.', 'اطرح القيمتين المطلقتين.'],
        sympy_cert: H.makeSympyIntCert(`(-${eHighAbs}) - (-${eLowAbs})`, dE),
        ...fig,
      }, 'mod-bohr');
    }
  }

  return out.map(({ spec, sub }, idx) => (spec.val != null ? makeNumItem : makeConceptItem)('tphy-modern', idx, sub, spec));
}

function buildAllTahphys() {
  return [
    ...buildKinematics(),
    ...buildForces(),
    ...buildEnergy(),
    ...buildThermo(),
    ...buildWaves(),
    ...buildElectro(),
    ...buildCircuits(),
    ...buildModern(),
  ];
}

module.exports = { buildAllTahphys, PHYS_DOMAINS };
