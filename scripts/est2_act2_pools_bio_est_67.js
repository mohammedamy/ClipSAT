'use strict';

const { mkNum, mkCon, arrChoices, buildCatalogItem, assembleChapter160 } = require('./est2_act2_pools_bio');
const { EST2BIO_DOMAINS } = require('./est2_act2_curr_bio');
const H = require('./est2_act2_sci_bank_helpers');
const { buildQuant8 } = require('./est2_act2_bio_shared');

void mkNum; void mkCon; void buildCatalogItem;

const ft = (ce, ca, he, ha, re, ra) => H.figTable(ce, ca, he, ha, re, ra);
const fb = (te, ta, le, la, v) => H.figBars(te, ta, le, la, v);
const fp = (te, ta, xl, yl, fn, pt) => H.figPlot(te, ta, xl, yl, fn, pt);
const fpi = (te, ta, se, sa) => H.figPie(te, ta, se, sa);
const fnl = (te, ta, mn, mx, st, pe, pa) => H.figNumberline(te, ta, mn, mx, st, pe, pa);
const fv = (ce, ca, ae, aa, be, ba, oa, ob, b) => H.figVenn(ce, ca, ae, aa, be, ba, oa, ob, b, 0);
const ftw = (ce, ca, ke, ka, re, ra, cle, cla, de, da) => H.figTwoWay(ce, ca, ke, ka, re, ra, cle, cla, de, da);

const QF_E = [
  (s, g, a) => `In ${s}, ${g}. Compute ${a}`,
  (s, g, a) => `Consult the lab table for ${s}: ${g}. Find ${a}`,
  (s, g, a) => `Monitoring ${s} records ${g}; calculate ${a}`,
  (s, g, a) => `Look at the bar chart for ${s} where ${g}. Determine ${a}`,
  (s, g, a) => `During trials on ${s}, ${g}. Evaluate ${a}`,
  (s, g, a) => `The curve on the graph for ${s} shows ${g}. Solve for ${a}`,
  (s, g, a) => `Assays of ${s} confirm ${g}; obtain ${a}`,
  (s, g, a) => `Given ${g} within ${s}, report ${a}`,
];
const QF_A = [
  (s, g, a) => `في ${s}، ${g}. احسب ${a}`,
  (s, g, a) => `راجع جدول المختبر لعينة ${s}: ${g}. أوجد ${a}`,
  (s, g, a) => `يسجل فحص ${s} أن ${g}؛ احسب ${a}`,
  (s, g, a) => `انظر مخطط الأعمدة لعينة ${s} حيث ${g}. حدد ${a}`,
  (s, g, a) => `أثناء اختبار ${s}، ${g}. قدّر ${a}`,
  (s, g, a) => `يوضح المنحنى في الرسم البياني لعينة ${s} أن ${g}. أوجد ${a}`,
  (s, g, a) => `تؤكد قياسات ${s} أن ${g}؛ استنتج ${a}`,
  (s, g, a) => `إذا كان ${g} في ${s}، فاحسب ${a}`,
];

function mkQ(sub, specs, fn) {
  return buildQuant8({
    sub, specs,
    qEn8: specs.map((_, i) => (s) => QF_E[i](s[0], fn(s, i).gE, fn(s, i).aE)),
    qAr8: specs.map((_, i) => (s) => QF_A[i](s[1], fn(s, i).gA, fn(s, i).aA)),
    calcFn: (s, i) => { const r = fn(s, i); return { ...r, alts: arrChoices(r.alts) }; },
    figFn: (s, i, r) => (r.fig ? r.fig(s, i, r) : {}),
  });
}

function expCat(pfx, tiers, C, M, D) {
  const all = [...tiers[0], ...tiers[1], ...tiers[2]];
  const mapT = (rows, c, off) => rows.map((r, i) => {
    const idx = off + i, p = all[r[11]];
    return [
      `${pfx}${c}${i + 1}`, r[0], r[1], r[2], r[3], r[4], r[5],
      D[r[6]][0], D[r[6]][1], D[r[7]][0], D[r[7]][1], D[r[8]][0], D[r[8]][1],
      C[r[9]][0], C[r[9]][1], 21 + ((idx * 7) % 23), 11 + ((idx * 5) % 9), 4 + (idx % 5),
      M[r[10]][0], M[r[10]][1], p[0], p[1],
    ];
  });
  return [mapT(tiers[0], 'e', 0), mapT(tiers[1], 'm', tiers[0].length), mapT(tiers[2], 'h', tiers[0].length + tiers[1].length)];
}

function mkB(rows, C, D) {
  return rows.map(([sub, ci, qEn, qAr, ansEn, ansAr, d, whyEn, whyAr, h1E, h1A, fig]) => ({
    sub, qEn, qAr, ansEn, ansAr,
    dist: d.map((x) => (Array.isArray(x) ? x : D[x])),
    solEn: `${ansEn} — ${whyEn}.`,
    solAr: `${ansAr}؛ ${whyAr}.`,
    hintsEn: [h1E, `Review ${C[ci][0].toLowerCase()} regulation.`, 'Eliminate unrelated organ actions.'],
    hintsAr: [h1A, `راجع تنظيم ${C[ci][1]}.`, 'استبعد وظائف الأجهزة الأخرى.'],
    ...(fig || {}),
  }));
}

function buildEst2BioCh6() {
  const C6 = [
    ['Nervous Control', 'الجهاز العصبي'], ['Endocrine Signaling', 'الغدد الصماء'],
    ['Cardiovascular Flow', 'الجهاز الدوري'], ['Respiratory Exchange', 'الجهاز التنفسي'],
    ['Renal Osmoregulation', 'الجهاز الكلوي'], ['Adaptive Immunity', 'جهاز المناعة'],
  ];
  const M6 = [
    ['Myelinated Axon', 'المحور العصبي'], ['Chemical Synapse', 'المشبك الكيميائي'], ['Brainstem Cortex', 'الدماغ والقشرة'],
    ['Hormone Target Cell', 'الخلية الهدف'], ['Pancreatic Islets', 'جزر لانجرهانز'], ['Cardiac Chambers', 'حجرات القلب'],
    ['Systemic Capillaries', 'الشعيرات الدموية'], ['Pulmonary Alveoli', 'الحويصلات الرئوية'], ['Erythrocyte Plasma', 'الدم والبلازما'],
    ['Renal Glomerulus', 'الكبة الكلوية'], ['Renal Collecting Duct', 'القناة الجامعة'], ['Innate Phagocytes', 'المناعة الفطرية'],
    ['Lymphoid Follicle', 'النسيج اللمفي'], ['Bone Marrow Thymus', 'النخاع والزعترية'],
  ];
  const D6 = [
    ['Blocks Na+ entry', 'يمنع دخول الصوديوم'], ['Digests myelin', 'يهضم المايلين'],
    ['Slides skeletal actin', 'يحرك أكتين العضلة'], ['Turns CSF to urine', 'يحول السائل لبول'],
    ['Halts Ca2+ influx', 'يعطل دخول الكالسيوم'], ['Phosphorylates histones', 'يفسفر الهستونات'],
    ['Deposits Ca2+ in bone', 'يرسب الكالسيوم بالعظم'], ['Breaks liver glycogen', 'يحلل جلايكوجين الكبد'],
    ['Constricts bronchioles', 'يضيق القصيبات'], ['Contracts uterus', 'ينقبض الرحم به'],
    ['Pumps into aorta', 'يضخ نحو الأبهر'], ['Closes valves in systole', 'يغلق الصمام بالانقباض'],
    ['Dissolves fibrin clots', 'يفكك خثرات الفايبرين'], ['Stores bile in spleen', 'يخزن الصفراء بالطحال'],
    ['Equalizes BP everywhere', 'يساوي الضغط تماماً'], ['Binds CO2 on heme', 'يربط الغاز بالحديد'],
    ['Raises lung tension', 'يرفع التوتر السنخي'], ['Relaxes to inhale', 'يرخي للشهيق'],
    ['Filters albumin out', 'يرشح الألبومين'], ['Shifts Hb left', 'يزيح المنحنى يساراً'],
    ['Secretes albumin to urine', 'يفرز الألبومين للبول'], ['Removes aquaporins', 'يزيل قنوات الماء'],
    ['Pumps urea to Bowman', 'يضخ اليوريا للمحفظة'], ['Absorbs water ascending', 'يمتص الماء بالصاعدة'],
    ['Excretes all glucose', 'يطرح كل الجلوكوز'], ['Lyses self RBCs', 'يحلل الدم السليم'],
    ['Makes antibodies solo', 'ينتج أجساماً بلا تنشيط'], ['Presents foreign on MHC I', 'يعرض الخارجي على الأول'],
    ['Stops phagocytosis', 'يوقف البلعمة'], ['Uses perforin in B cells', 'يستخدم البيرفورين بالبائية'],
  ];

  const qE1 = mkQ('co', [
    ['a resting adult', 'بالغ مستريح', 70, 72], ['a marathoner', 'عداء ماراثون', 50, 110],
    ['a sleeping teen', 'مراهق نائم', 60, 65], ['a swimmer', 'سباح مسبح', 55, 100],
    ['a road cyclist', 'دراج طرق', 48, 115], ['a brisk walker', 'ماشٍ سريع', 95, 80],
    ['a yoga athlete', 'ممارس يوجا', 58, 85], ['a climber', 'متسلق درج', 120, 90],
  ], (s, i) => {
    const [e, a, hr, sv] = s, val = hr * sv;
    const gM = [
      `heart rate \\(${hr}\\text{ bpm}\\) and stroke volume \\(${sv}\\text{ mL}\\)`,
      `beat rate is \\(${hr}\\text{ bpm}\\) with \\(${sv}\\text{ mL}\\) ejected per beat`,
      `ventricle pumps \\(${sv}\\text{ mL/beat}\\) at \\(${hr}\\text{ beats/min}\\)`,
      `pulse stands at \\(${hr}\\text{ bpm}\\) while stroke output is \\(${sv}\\text{ mL}\\)`,
    ];
    const aM = ['cardiac output in mL/min.', 'minute blood flow (mL/min).', 'total mL pumped per minute.', 'systemic cardiac output (mL/min).'];
    return {
      gE: gM[i % 4], gA: `النبض \\(${hr}\\) نبضة/د وحجم الضربة \\(${sv}\\text{ mL}\\)`,
      aE: aM[(i + (i >> 2)) % 4], aA: 'الناتج القلبي (مليلتر/د).',
      val, pyExpr: `${hr}*${sv}`, alts: [hr + sv, val + 300, Math.max(50, val - 400), Math.round(val / 2)],
      solEn: `\\(\\text{CO}=${hr}\\times${sv}=${val}\\text{ mL/min}\\).`,
      solAr: `الناتج القلبي \\(${hr}\\times${sv}=${val}\\text{ mL}\\).`,
      hintsEn: ['Apply CO = HR × SV.', `Multiply ${hr} × ${sv}.`, 'Keep mL/min.'],
      hintsAr: ['طبق معادلة الناتج القلبي.', `اضرب ${hr} في ${sv}.`, 'الوحدة مليلتر/د.'],
      fig: i === 1 ? () => ft(`Heart (${e})`, `قلب (${a})`, ['HR', 'SV', 'CO'], ['النبض', 'الضربة', 'الناتج'], [[`${hr}`, `${sv}`, '?']], [[`${hr}`, `${sv}`, '؟']])
        : i === 3 ? () => fb(`Heart (${e})`, `قلب (${a})`, ['HR', 'SV'], ['النبض', 'الضربة'], [hr, sv])
        : i === 5 ? () => fp(`CO Curve (${e})`, `منحنى الناتج (${a})`, [40, 140], [2000, 14000], [`${sv}*x`], [[40, 40 * sv], [130, 130 * sv]]) : undefined,
    };
  });

  const qE2 = mkQ('va', [
    ['a resting student', 'طالب مستريح', 500, 150, 12], ['a jogger', 'عداء خفيف', 650, 150, 18],
    ['a pool swimmer', 'سباح مسبح', 750, 150, 16], ['a hiker', 'متسلق جبل', 600, 150, 20],
    ['a shallow breather', 'مريض سطحي', 300, 150, 24], ['a meditator', 'متأمل عميق', 850, 150, 8],
    ['a sprint cyclist', 'دراج سرعة', 700, 150, 22], ['a runner', 'عداء مضمار', 900, 150, 26],
  ], (s, i) => {
    const [e, a, tv, vd, rr] = s, val = (tv - vd) * rr;
    const gM = [
      `\\(${rr}\\text{ breaths/min}\\) with \\(${tv}\\text{ mL}\\) tidal and \\(${vd}\\text{ mL}\\) dead space`,
      `tidal air \\(${tv}\\text{ mL}\\), dead space \\(${vd}\\text{ mL}\\), at \\(${rr}/\\text{min}\\)`,
      `each of \\(${rr}\\) breaths/min draws \\(${tv}\\text{ mL}\\) minus \\(${vd}\\text{ mL}\\) dead air`,
      `respiratory rate \\(${rr}/\\text{min}\\) pairs \\(${tv}\\text{ mL}\\) intake with \\(${vd}\\text{ mL}\\) dead volume`,
    ];
    const aM = ['fresh alveolar airflow per minute (mL).', 'alveolar ventilation (mL/min).', 'minute gas-exchange volume (mL).', 'net alveolar air delivery (mL/min).'];
    return {
      gE: gM[i % 4], gA: `الحجم المدي \\(${tv}\\text{ mL}\\) والحيز الميت \\(${vd}\\text{ mL}\\) بمعدل \\(${rr}\\) نفساً/د`,
      aE: aM[(i + (i >> 2)) % 4], aA: 'التهوية السنخية (مليلتر/د).',
      val, pyExpr: `(${tv}-${vd})*${rr}`, alts: [tv * rr, (tv + vd) * rr, val + 600, Math.max(100, val - 500)],
      solEn: `\\((${tv}-${vd})\\times${rr}=${val}\\text{ mL/min}\\).`,
      solAr: `\\((${tv}-${vd})\\times${rr}=${val}\\text{ mL}\\).`,
      hintsEn: ['Subtract dead space first.', `Multiply by ${rr}.`, 'Units in mL/min.'],
      hintsAr: ['اطرح الحيز الميت أولاً.', `اضرب في ${rr}.`, 'الوحدة مليلتر/د.'],
      fig: i === 1 ? () => ft(`Lungs (${e})`, `رئة (${a})`, ['TV', 'VD', 'RR', 'VA'], ['مدي', 'ميت', 'معدل', 'سنخي'], [[`${tv}`, `${vd}`, `${rr}`, '?']], [[`${tv}`, `${vd}`, `${rr}`, '؟']])
        : i === 3 ? () => fb(`Air Volumes (${e})`, `أحجام هواء (${a})`, ['Tidal', 'Dead Space'], ['مدي', 'ميت'], [tv, vd])
        : i === 5 ? () => fp(`Vent Curve (${e})`, `منحنى تهوية (${a})`, [5, 30], [1000, 22000], [`${tv - vd}*x`], [[5, (tv - vd) * 5], [25, (tv - vd) * 25]]) : undefined,
    };
  });

  const qM1 = mkQ('nfp', [
    ['muscle bed', 'سرير عضلي', 36, 2, 24, 3], ['glomerulus', 'كبة كلوية', 55, 15, 28, 0],
    ['skin capillary', 'شعيرة جلدية', 32, 1, 22, 4], ['gut villus', 'خملة معوية', 34, 3, 25, 4],
    ['coronary bed', 'وعاء تاجي', 38, 2, 24, 2], ['brain arteriole', 'شرين دماغي', 35, 4, 23, 1],
    ['splenic sinus', 'جيب طحالي', 40, 2, 26, 3], ['liver bed', 'سرير كبدي', 30, 2, 22, 4],
  ], (s, i) => {
    const [e, a, pc, pif, pic, piif] = s, val = (pc - pif) - (pic - piif);
    const gM = [
      `\\(P_c=${pc}\\), \\(P_{if}=${pif}\\), \\(\\pi_c=${pic}\\), \\(\\pi_{if}=${piif}\\text{ mmHg}\\)`,
      `hydrostatic \\(${pc}\\) vs \\(${pif}\\text{ mmHg}\\) and oncotic \\(${pic}\\) vs \\(${piif}\\text{ mmHg}\\)`,
      `blood pressure pushes \\(${pc}\\text{ mmHg}\\) (tissue \\(${pif}\\)) against oncotic \\(${pic}\\) vs \\(${piif}\\text{ mmHg}\\)`,
      `capillary \\(P_c=${pc}\\), interstitial \\(P_{if}=${pif}\\), albumin \\(\\pi_c=${pic}\\), tissue \\(\\pi_{if}=${piif}\\text{ mmHg}\\)`,
    ];
    const aM = ['outward filtration pressure (mmHg).', 'net Starling pressure (mmHg).', 'effective NFP in mmHg.', 'resultant capillary filtration force (mmHg).'];
    return {
      gE: gM[i % 4], gA: `\\(P_c=${pc}\\) و\\(P_{if}=${pif}\\) و\\(\\pi_c=${pic}\\) و\\(\\pi_{if}=${piif}\\) ملم زئبق`,
      aE: aM[(i + (i >> 2)) % 4], aA: 'ضغط الترشيح الصافي (ملم زئبق).',
      val, pyExpr: `(${pc}-${pif})-(${pic}-${piif})`, alts: [pc - pic, pc + piif, val + 6, Math.max(1, val - 4)],
      solEn: `\\((${pc}-${pif})-(${pic}-${piif})=${val}\\text{ mmHg}\\).`,
      solAr: `\\((${pc}-${pif})-(${pic}-${piif})=${val}\\) ملم زئبق.`,
      hintsEn: ['Apply NFP = (Pc - Pif) - (πc - πif).', 'Hydrostatic pushes out; oncotic pulls in.', 'Check signs carefully.'],
      hintsAr: ['طبق معادلة ستارلنغ.', 'الأسموزي يسحب للداخل.', 'احسب الفرق بدقة.'],
      fig: i === 1 ? () => ft(`Starling (${e})`, `ستارلنغ (${a})`, ['Pc', 'Pif', 'πc', 'πif', 'NFP'], ['ضغط', 'محيط', 'أسموزي', 'ثانوي', 'صافي'], [[`${pc}`, `${pif}`, `${pic}`, `${piif}`, '?']], [[`${pc}`, `${pif}`, `${pic}`, `${piif}`, '؟']])
        : i === 3 ? () => fb(`Pressures (${e})`, `ضغوط (${a})`, ['Pc', 'pi_c'], ['هيدروستاتي', 'أسموزي'], [pc, pic])
        : i === 5 ? () => fp(`NFP Curve (${e})`, `منحنى ترشيح (${a})`, [20, 60], [-10, 40], [`x-${pif + pic - piif}`], [[25, 25 - (pif + pic - piif)], [50, 50 - (pif + pic - piif)]]) : undefined,
    };
  });

  const qM2 = mkQ('renal-vol', [
    ['hydrated donor', 'متبرع مرتوٍ', 125, 5, 10], ['desert runner', 'عداء صحراوي', 120, 1, 20],
    ['clinic patient', 'مريض مستريح', 110, 2, 15], ['morning subject', 'متطوع صباحاً', 130, 4, 12],
    ['marathoner', 'متسابق ماراثون', 100, 1, 30], ['saline trial', 'تجربة محلول', 140, 6, 10],
    ['hiker', 'متنزه عصراً', 115, 3, 20], ['control adult', 'بالغ ضابط', 124, 4, 15],
  ], (s, i) => {
    const [e, a, gfr, ur, mins] = s, val = (gfr - ur) * mins;
    const gM = [
      `\\(${mins}\\text{ min}\\) of \\(${gfr}\\text{ mL/min}\\) filtration and \\(${ur}\\text{ mL/min}\\) urine`,
      `filtration rate \\(${gfr}\\text{ mL/min}\\) and urine flow \\(${ur}\\text{ mL/min}\\) for \\(${mins}\\text{ min}\\)`,
      `nephrons filter \\(${gfr}\\text{ mL/min}\\) while excreting \\(${ur}\\text{ mL/min}\\) over \\(${mins}\\text{ min}\\)`,
      `glomerular output \\(${gfr}\\text{ mL/min}\\) leaves \\(${ur}\\text{ mL/min}\\) urine during \\(${mins}\\text{ min}\\)`,
    ];
    const aM = ['fluid returned to blood (mL).', 'total filtrate reabsorbed (mL).', 'net milliliters recovered by tubules.', 'reabsorbed volume in mL.'];
    return {
      gE: gM[i % 4], gA: `ترشيح \\(${gfr}\\text{ mL}\\) وبول \\(${ur}\\text{ mL}\\) بالدقيقة لمدة \\(${mins}\\) دقيقة`,
      aE: aM[(i + (i >> 2)) % 4], aA: 'حجم السائل المعاد امتصاصه (مليلتر).',
      val, pyExpr: `(${gfr}-${ur})*${mins}`, alts: [gfr * mins, ur * mins, val + 120, Math.max(20, val - 150)],
      solEn: `\\((${gfr}-${ur})\\times${mins}=${val}\\text{ mL}\\).`,
      solAr: `\\((${gfr}-${ur})\\times${mins}=${val}\\text{ mL}\\).`,
      hintsEn: ['Reabsorbed rate = GFR - Urine.', `Multiply by ${mins} min.`, 'Keep mL.'],
      hintsAr: ['معدل الامتصاص = الترشيح - البول.', `اضرب في ${mins} دقيقة.`, 'الوحدة مليلتر.'],
      fig: i === 1 ? () => ft(`Renal (${e})`, `كلية (${a})`, ['GFR', 'Urine', 'Min', 'Reabs'], ['ترشيح', 'بول', 'زمن', 'امتصاص'], [[`${gfr}`, `${ur}`, `${mins}`, '?']], [[`${gfr}`, `${ur}`, `${mins}`, '؟']])
        : i === 3 ? () => fb(`Renal (${e})`, `كلية (${a})`, ['GFR', 'Urine'], ['ترشيح', 'بول'], [gfr, ur])
        : i === 5 ? () => fp(`Reabs (${e})`, `منحنى امتصاص (${a})`, [0, 35], [0, 4500], [`${gfr - ur}*x`], [[5, (gfr - ur) * 5], [25, (gfr - ur) * 25]]) : undefined,
    };
  });

  const qH1 = mkQ('axon-ms', [
    ['sciatic path', 'عصب وركي', 720, 80, 2, 1], ['vagus arc', 'عصب حائر', 480, 60, 3, 2],
    ['radial arc', 'قوس كعبري', 540, 90, 2, 2], ['tibial tract', 'مسار ظنبوبي', 840, 70, 3, 1],
    ['optic chain', 'سلسلة بصرية', 300, 50, 4, 2], ['brachial path', 'ليف عضدي', 600, 100, 3, 2],
    ['femoral arc', 'مسار فخذي', 640, 80, 2, 3], ['spinal relay', 'مسار شوكي', 450, 50, 3, 2],
  ], (s, i) => {
    const [e, a, len, spd, syn, dly] = s, cond = len / spd, val = cond + syn * dly;
    const gM = [
      `speed \\(${spd}\\text{ mm/ms}\\) across \\(${len}\\text{ mm}\\) plus \\(${syn}\\) synapses of \\(${dly}\\text{ ms}\\) delay`,
      `a \\(${len}\\text{ mm}\\) fiber conducts at \\(${spd}\\text{ mm/ms}\\) past \\(${syn}\\) synapses (\\(${dly}\\text{ ms}\\) each)`,
      `impulses cross \\(${len}\\text{ mm}\\) at \\(${spd}\\text{ mm/ms}\\) and pause \\(${dly}\\text{ ms}\\) at \\(${syn}\\) junctions`,
      `myelinated travel of \\(${len}\\text{ mm}\\) at \\(${spd}\\text{ mm/ms}\\) meets \\(${syn}\\) synaptic clefts (\\(${dly}\\text{ ms}\\) each)`,
    ];
    const aM = ['arrival duration (ms).', 'total transit time (ms).', 'overall relay delay in milliseconds.', 'net impulse travel time (ms).'];
    return {
      gE: gM[i % 4], gA: `محور طوله \\(${len}\\text{ mm}\\) بسرعة \\(${spd}\\text{ mm/ms}\\) مع \\(${syn}\\) مشابك (تأخير \\(${dly}\\) مللي ثانية)`,
      aE: aM[(i + (i >> 2)) % 4], aA: 'الزمن الكلي بالمللي ثانية.',
      val, pyExpr: `(${len}//${spd})+${syn}*${dly}`, alts: [cond, cond + dly, val + 4, Math.max(2, val - 3)],
      solEn: `\\(${len}/${spd}+${syn}\\times${dly}=${val}\\text{ ms}\\).`,
      solAr: `\\(${len}\\div${spd}+${syn}\\times${dly}=${val}\\) مللي ثانية.`,
      hintsEn: ['Time = distance/speed + synaptic delay.', `Compute ${cond} + ${syn * dly}.`, 'Units stay ms.'],
      hintsAr: ['اقسم الطول على السرعة ثم أضف التأخير.', `احسب ${cond}+${syn * dly}.`, 'الوحدة مللي ثانية.'],
      fig: i === 1 ? () => ft(`Relay (${e})`, `توصيل (${a})`, ['Len', 'Spd', 'Syn', 'Time'], ['طول', 'سرعة', 'مشابك', 'زمن'], [[`${len}`, `${spd}`, `${syn}×${dly}`, '?']], [[`${len}`, `${spd}`, `${syn}×${dly}`, '؟']])
        : i === 3 ? () => fb(`Axon (${e})`, `محور (${a})`, ['Axon ms', 'Syn ms'], ['محور', 'مشابك'], [cond, syn * dly])
        : i === 5 ? () => fp(`Latency (${e})`, `منحنى تأخير (${a})`, [0, 1000], [0, 30], [`x/${spd}+${syn * dly}`], [[200, 200 / spd + syn * dly], [800, 800 / spd + syn * dly]]) : undefined,
    };
  });

  const qH2 = mkQ('o2-unload', [
    ['resting adult', 'بالغ مستريح', 5, 200, 150], ['light jogger', 'جري خفيف', 10, 200, 120],
    ['rower', 'رياضي تجديف', 15, 200, 90], ['swimmer', 'سباح سريع', 12, 200, 110],
    ['sprinter', 'عداء مرتفعات', 20, 200, 80], ['walker', 'ماشٍ نشيط', 8, 200, 140],
    ['cyclist', 'دراج مضمار', 18, 200, 70], ['skier', 'متزلج تحمل', 16, 200, 100],
  ], (s, i) => {
    const [e, a, co, ca, cv] = s, val = co * (ca - cv);
    const gM = [
      `cardiac output \\(${co}\\text{ L/min}\\), arterial \\(\\text{O}_2\\) \\(${ca}\\text{ mL/L}\\), venous \\(${cv}\\text{ mL/L}\\)`,
      `pumping \\(${co}\\text{ L/min}\\) drops blood \\(\\text{O}_2\\) from \\(${ca}\\) to \\(${cv}\\text{ mL/L}\\)`,
      `flow \\(${co}\\text{ L/min}\\) enters capillary beds at \\(${ca}\\text{ mL/L}\\) and exits at \\(${cv}\\text{ mL/L}\\)`,
      `each liter unloads \\(${ca}-${cv}\\text{ mL}\\,\\text{O}_2\\) at cardiac output \\(${co}\\text{ L/min}\\)`,
    ];
    const aM = ['tissue oxygen uptake (mL/min).', 'oxygen unloaded per minute (mL).', 'net O2 delivered each minute (mL).', 'minute tissue O2 consumption (mL/min).'];
    return {
      gE: gM[i % 4], gA: `الناتج القلبي \\(${co}\\text{ L}\\) والأكسجين الشرياني \\(${ca}\\) والوريدي \\(${cv}\\text{ mL/L}\\)`,
      aE: aM[(i + (i >> 2)) % 4], aA: 'استهلاك الأنسجة للأكسجين (مليلتر/د).',
      val, pyExpr: `${co}*(${ca}-${cv})`, alts: [co * ca, co * cv, val + 150, Math.max(50, val - 100)],
      solEn: `\\(${co}\\times(${ca}-${cv})=${val}\\text{ mL/min}\\).`,
      solAr: `\\(${co}\\times(${ca}-${cv})=${val}\\text{ mL}\\).`,
      hintsEn: ['Apply Fick: CO × (CaO2 - CvO2).', `Multiply ${co} by ${ca - cv}.`, 'Subtract venous from arterial.'],
      hintsAr: ['طبق مبدأ فيك بطرح الوريدي.', `اضرب ${co} في فرق التركيز.`, 'الوريدي هو المتبقي.'],
      fig: i === 1 ? () => ft(`O2 Flow (${e})`, `أكسجين (${a})`, ['CO', 'Ca', 'Cv', 'O2'], ['ناتج', 'شرياني', 'وريدي', 'مستهلك'], [[`${co}`, `${ca}`, `${cv}`, '?']], [[`${co}`, `${ca}`, `${cv}`, '؟']])
        : i === 3 ? () => fb(`Blood O2 (${e})`, `أكسجين دم (${a})`, ['Arterial', 'Venous'], ['شرياني', 'وريدي'], [ca, cv])
        : i === 5 ? () => fp(`O2 Uptake (${e})`, `منحنى استهلاك (${a})`, [4, 22], [100, 2800], [`${ca - cv}*x`], [[5, 5 * (ca - cv)], [18, 18 * (ca - cv)]]) : undefined,
    };
  });

  const bEasy = mkB([
    ['b-vagus', 2, 'Cutting the vagus nerve elevates resting heart rate by:', 'رفع قطع العصب الحائر نبض الراحة سببه:', 'Removing parasympathetic ACh braking on SA node', 'زوال كبح نظير الودي للعقدة الجيبية', [10, 11, 14], 'vagal ACh slows SA pacemaker firing', 'الحائر يبطئ العقدة بأستيل كولين', 'Check SA autonomic tone.', 'تذكر العصب المبطئ.'],
    ['b-ap-nl', 0, 'On the voltage number line, which channels open at -55 mV threshold?', 'على خط الأعداد لجهد العصبون، أي قنوات تفتح عند عتبة -55؟', 'Voltage-gated Na+ channels causing depolarization', 'قنوات الصوديوم الفولتية المزيلة للاستقطاب', [1, 2, 4], '-55 mV opens Na+ gates driving +35 mV spike', 'العتبة تفتح الصوديوم للداخل سريعاً', 'Look at -55 mV marker.', 'تذكر عتبة الصوديوم.', fnl('Neuron Voltage (mV)', 'جهد العصبون', -90, 50, 20, [{ x: -70, label: 'Rest' }, { x: -55, label: 'Thresh' }, { x: 35, label: 'Peak' }], [{ x: -70, label: 'راحة' }, { x: -55, label: 'عتبة' }, { x: 35, label: 'ذروة' }])],
    ['b-hrm-venn', 1, 'In the Venn diagram, which trait belongs strictly to Steroid hormones?', 'في مخطط فن، أي خاصية تخص الهرمونات الستيرويدية وحدها؟', 'Cross bilayer to bind intracellular DNA receptors', 'تعبر الغشاء لترتبط بمستقبلات داخلية للنسخ', [5, 8, 9], 'lipid steroids enter cells and alter transcription', 'الستيرويدات الدهنية تعبر وتنظم الجينات', 'Contrast lipid vs peptide solubility.', 'قارن الذوبان في الدهون.', fv('Peptide vs Steroid', 'ببتيدي وستيرويدي', 'Peptide', 'ببتيدي', 'Steroid', 'ستيرويدي', 3, 3, 2)],
    ['b-co2-pie', 3, 'Refer to the CO2 pie chart: how is ~70% of blood CO2 transported?', 'وفق المخطط الدائري للدم، كيف يُنقل نحو ٧٠٪ من ثاني أكسيد الكربون؟', 'Dissolved plasma bicarbonate ions (HCO3-)', 'أيونات البيكربونات الذائبة بالبلازما', [15, 16, 18], 'carbonic anhydrase forms H+ + plasma HCO3-', 'الأنهيدريز يحول الغاز لبيكربونات', 'Check the 70% slice.', 'انظر قطاع 70%.', fpi('Venous CO2 Forms (%)', 'نقل CO2 الوريدي', [{ label: 'HCO3- (70%)', value: 70 }, { label: 'Hb-CO2 (23%)', value: 23 }, { label: 'Dissolved (7%)', value: 7 }], [{ label: 'بيكربونات (70%)', value: 70 }, { label: 'هيموغلوبين (23%)', value: 23 }, { label: 'ذائب (7%)', value: 7 }])],
    ['b-panc', 1, 'Which pancreatic cells release insulin after a sugary meal?', 'أي خلايا بنكرياسية تفرز الأنسولين بعد وجبة سكرية؟', 'Beta cells of pancreatic islets', 'خلايا بيتا بجزر لانجرهانز', [7, 6, 9], 'beta cells secrete insulin; alpha secrete glucagon', 'بيتا للأنسولين وألفا للجلوكاجون', 'Distinguish alpha vs beta cells.', 'فرّق بين ألفا وبيتا.'],
    ['b-valve', 2, 'Which valve blocks aortic backflow into the left ventricle during diastole?', 'أي صمام يمنع ارتداد دم الأبهر للبطين الأيسر بالانبساط؟', 'Aortic semilunar valve', 'الصمام الهلالي الأبهري', [10, 11, 14], 'semilunar valves guard arterial exits', 'الهلالية تحرس مخارج الشرايين', 'Distinguish AV vs arterial exit valves.', 'ميّز الصمامات الهلالية.'],
    ['b-diaph', 3, 'How does diaphragm contraction pull atmospheric air into the lungs?', 'كيف يسحب انقباض الحجاب الحاجز الهواء إلى الرئتين؟', 'Raises thoracic volume, dropping alveolar pressure below air', 'يزيد حجم الصدر فينخفض الضغط السنخي دون الجوي', [18, 16, 17], 'Boyle law draws air down pressure gradient', 'تمدد الصدر يخفض الضغط فيندفع الهواء', 'Apply Boyle pressure-volume law.', 'تذكر قانون بويل.'],
    ['b-bowm', 4, 'Why do healthy Bowman capsules exclude red cells and plasma albumin?', 'لماذا تمنع محفظة بومان السليمة مرور الكريات والألبومين؟', 'Capillary fenestrations and podocyte slits block large colloids', 'ثقوب الشعيرات وشقوق القدمية تمنع الجزيئات الكبيرة', [20, 22, 24], 'glomerular filter screens by molecular size and charge', 'المرشح الكبيبي انتقائي بالحجم والشحنة', 'Filtration is passive and size-gated.', 'تذكر نفاذية المرشح.'],
    ['b-imm-bar', 5, 'In the antibody bar chart, why does secondary exposure peak higher and faster?', 'في مخطط الأعمدة المناعي، لماذا تبلغ الاستجابة الثانوية ذروة أسرع وأعلى؟', 'Memory B and T cells drive rapid clonal expansion', 'خلايا الذاكرة تنقسم سريعاً لإنتاج أجسام مضادة غزيرة', [26, 27, 29], 'memory clones bypass slow naive activation', 'الذاكرة تتعرف على المستضد فوراً', 'Compare primary vs secondary bars.', 'قارن العمودين بالمخطط.', fb('Primary vs Secondary IgG', 'الأجسام الأولية والثانوية', ['Primary', 'Secondary'], ['أولية', 'ثانوية'], [12, 95])],
    ['b-myel', 0, 'How does Schwann myelin accelerate axon impulse conduction?', 'كيف يسرّع غمد شوان المايليني توصيل السيال بالمحور؟', 'Forces spikes to jump across exposed Nodes of Ranvier', 'يجبر السيال على القفز بين عقد رانفييه المكشوفة', [0, 1, 4], 'saltatory jumping skips insulated internodes', 'التوصيل القفزي يختصر زمن التوصيل', 'Recall saltatory node jumping.', 'تذكر القفز عبر العقد.'],
  ], C6, D6);

  const bMed = mkB([
    ['b-bohr-pl', 3, 'On the hemoglobin graph, how do muscle lactic acid and CO2 shift the curve?', 'على منحنى الهيموغلوبين في الرسم البياني، كيف تزيح حموضة العضلة و\\(\\text{CO}_2\\) المنحنى؟', 'Shifts right (Bohr effect), unloading more O2 to muscle', 'يزيحه لليمين (تأثير بور) لتحرير أكسجين أكثر', [15, 16, 19], 'low pH reduces Hb affinity where demand peaks', 'الحموضة تسهل تفريغ الأكسجين بالأنسجة', 'Active muscle needs easier unloading.', 'لاحظ تفريغ الأكسجين بالعضلة.', fp('Hb-O2 Bohr Curve', 'منحنى تشبع الهيموغلوبين', [0, 100], [0, 105], ['100*(x**2.7)/((x**2.7)+(26**2.7))', '100*(x**2.7)/((x**2.7)+(36**2.7))'], [[26, 50], [36, 50]])],
    ['b-mhc-tbl', 5, 'Consult the immunity table: which T cell destroys viral peptides on MHC Class I?', 'راجع جدول المناعة: أي خلية تدمر الخلايا العارضة للفيروس على الصنف الأول \\(\\text{MHC I}\\)؟', 'CD8+ cytotoxic T cell releasing perforin', 'التائية القاتلة المطلقة للبيرفورين', [26, 28, 29], 'nucleated cells display internal viral antigens on MHC I', 'الصنف الأول يستدعي التائية القاتلة', 'Contrast MHC I vs MHC II.', 'ميّز الصنف الأول عن الثاني.', ft('MHC Display Table', 'جدول التوافق النسيجي', ['Class', 'Cells', 'Target'], ['الصنف', 'الخلايا', 'المستجيب'], [['MHC I', 'Nucleated', '?'], ['MHC II', 'APC', 'CD4 Helper']], [['صنف ١', 'منواة', '؟'], ['صنف ٢', 'مقدمة', 'مساعدة']])],
    ['b-adh', 4, 'How does pituitary ADH concentrate urine during dehydration?', 'كيف يركز هرمون \\(\\text{ADH}\\) البول أثناء الجفاف؟', 'Inserts aquaporin-2 pores in collecting ducts', 'يدرج قنوات الأكوابورين بالقناة الجامعة', [21, 23, 24], 'water exits into hyperosmotic renal medulla', 'تسمح القنوات بخروج الماء للب الكلية', 'ADH alters duct water permeability.', 'يستهدف القناة الجامعة.'],
    ['b-pth', 1, 'How do PTH and calcitonin act oppositely on low blood Ca2+?', 'كيف يتعاكس الجار درقي والكالسيتونين عند هبوط كالسيوم الدم؟', 'PTH stimulates osteoclast bone release and renal Ca2+ recovery', 'الجار درقي يحرر الكالسيوم من العظم ويعيد امتصاصه كلوياً', [6, 7, 9], 'PTH elevates blood Ca2+ while calcitonin lowers it', 'الجار درقي يرفع الكالسيوم والكالسيتونين يخفضه', 'PTH puts calcium into blood.', 'الجار درقي يرفع كالسيوم الدم.'],
    ['b-ref', 0, 'Why do axon action potentials propagate in one direction only?', 'لماذا يسير جهد الفعل باتجاه واحد فقط على المحور؟', 'Trailing Na+ inactivation gates enter absolute refractory state', 'بوابات الصوديوم الخلفية تدخل فترة جموح مطلقة', [1, 2, 4], 'inactivated Na+ gates block backward re-excitation', 'فترة الجموح تمنع ارتداد السيال للخلف', 'Check trailing gate state.', 'تذكر فترة الجموح.'],
    ['b-syn', 0, 'What triggers neurotransmitter release when a spike reaches the axon bulb?', 'ما الذي يطلق النواقل العصبية فور وصول السيال لنهاية المحور؟', 'Voltage-gated Ca2+ entry triggers vesicle exocytosis', 'دخول الكالسيوم الفولتي يدمج الحويصلات للإفراز', [0, 1, 3], 'Ca2+ docks synaptic SNARE vesicles onto membrane', 'الكالسيوم يحفز التحام الحويصلات بالغشاء', 'Identify triggering synaptic ion.', 'أي أيون يحفز الإفراز؟'],
    ['b-loop', 4, 'Why does the ascending Loop of Henle pump NaCl out while blocking water?', 'لماذا تضخ العروة الصاعدة الملح للخارج دون تمرير الماء؟', 'Builds hyperosmotic medulla to draw water from collecting ducts', 'تبني تدرجاً ملحياً يسحب الماء من القناة الجامعة', [21, 22, 24], 'water-tight salt pumping creates countercurrent gradient', 'ضخ الملح دون الماء يمركز لب الكلية', 'Ascending = salt pump, water-tight.', 'الصاعدة تضخ الملح ولا تمرر الماء.'],
    ['b-aldo', 1, 'How does adrenal aldosterone restore low extracellular fluid volume?', 'كيف يستعيد الألدوستيرون الكظري حجم السوائل المنخفض؟', 'Boosts distal Na+ reabsorption so water follows osmotically', 'يزيد امتصاص الصوديوم بالأنبوبة البعيدة فيتبعه الماء', [6, 8, 9], 'osmotic water recovery expands plasma volume', 'عودة الصوديوم تسحب الماء وتزيد الدم', 'Aldosterone targets distal Na+ pumps.', 'ينظم أملاح الصوديوم بالكلية.'],
    ['b-pass-2w', 5, 'In the two-way immunity table, how does maternal IgG differ from vaccination?', 'في جدول المناعة الثنائي، بمَ تختلف الأجسام المشيمية عن اللقاح؟', 'Confers instant short-term passive defense with zero memory cells', 'تمنح حماية سلبية فورية مؤقتة دون خلايا ذاكرة', [25, 27, 29], 'transferred antibodies decay without clonal memory', 'الأجسام الجاهزة تزول بلا ذاكرة مناعية', 'Compare memory cell column.', 'قارن عمود الذاكرة.', ftw('Immunity Table', 'جدول المناعة', 'Type', 'النوع', ['Vaccine', 'Maternal IgG'], ['لقاح', 'أجسام مشيمية'], ['Onset', 'Memory'], ['البدء', 'الذاكرة'], [['Slow', 'Yes'], ['Fast', 'No']], [['بطيئة', 'نعم'], ['فورية', 'لا']])],
  ], C6, D6);

  const bHard = mkB([
    ['b-ttx', 0, 'Tetrodotoxin plugs voltage Na+ pores. What fails immediately in axons?', 'يسد التترودوتوكسين قنوات الصوديوم الفولتية. ما الذي يتعطل فوراً؟', 'Depolarization upstroke toward +35 mV', 'صعود إزالة الاستقطاب نحو +35 ملي فولت', [2, 3, 4], 'blocked Na+ entry silences action spike rise', 'منع الصوديوم يوقف قمة جهد الفعل', 'Which ion makes the rising spike?', 'أي أيون يرفع الجهد؟'],
    ['b-edem', 2, 'According to the capillary table, why does low liver albumin cause edema?', 'وفق جدول الشعيرات، لماذا يسبب نقص ألبومين الكبد تورم الأنسجة؟', 'Lower plasma oncotic pull leaves excess fluid in tissues', 'نقص الضغط الأسموزي يبقي السائل محبوساً بالأنسجة', [10, 11, 14], 'hydrostatic filtration exceeds weakened venous return', 'ضعف السحب الأسموزي يراكم السوائل', 'Albumin supplies oncotic pressure πc.', 'الألبومين يولد الضغط الأسموزي.', ft('Albumin Edema Table', 'جدول نقص الألبومين', ['State', 'πc', 'Fluid'], ['الحالة', 'الأسموزي', 'السائل'], [['Normal', '25', 'Clear'], ['Low Alb', '12', '?']], [['سليم', '25', 'متزن'], ['نقص', '12', '؟']])],
    ['b-diab-i', 4, 'Loss of hypothalamic ADH causes diabetes insipidus. Predict urine and blood.', 'فقد \\(\\text{ADH}\\) يسبب السكري الكاذب. ما التغير في البول والدم؟', 'Copious dilute urine with rising plasma Na+ osmolarity', 'بول غزير مخفف مع ارتفاع أسمولارية الدم', [20, 22, 24], 'water-tight collecting ducts waste free water', 'غياب القنوات يمنع استرجاع الماء', 'Without aquaporins water escapes.', 'غياب الأكوابورين يطرح الماء.'],
    ['b-co', 3, 'Why is trace carbon monoxide fatal even with normal arterial PO2?', 'لماذا يقتل أول أكسيد الكربون رغم طبيعية ضغط الأكسجين الشرياني؟', 'Binds heme 240× tighter than O2 and blocks unloading', 'يرتبط بالهيم أقوى ٢٤٠ مرة ويمنع تحرير الأكسجين', [16, 17, 18], 'CO occupies heme and shifts remaining sites left', 'احتلال الهيم يعطل توصيل الأكسجين للخلايا', 'CO competes for iron heme.', 'ينافس الأكسجين على الحديد.'],
    ['b-furo', 4, 'Furosemide blocks ascending Loop Na+/K+/2Cl- transport. How does urine change?', 'يثبط فيوروسيميد مضخة الملح بالعروة الصاعدة. كيف يتغير البول؟', 'Volume rises sharply as medullary osmotic gradient drops', 'يزداد حجم البول بشدة لهبوط تدرج اللب الكلوي', [20, 22, 24], 'dilute medulla loses water draw across ducts', 'ضعف التدرج يقلل امتصاص الماء', 'Ascending pump builds medulla salt.', 'الصاعدة تبني تدرج اللب.'],
    ['b-hiv', 5, 'Why does HIV loss of CD4+ T cells collapse both humoral and killer immunity?', 'لماذا ينهي تدمير \\(\\text{CD4}^+\\) المناعتين الخلطية والخلوية معاً؟', 'Helper T cytokines co-activate B cells and CD8+ killers', 'سيتوكينات المساعدة ضرورية لتنشيط البائية والقاتلة معاً', [25, 27, 29], 'CD4+ helper T orchestrates both adaptive arms', 'التائية المساعدة تنسق فرعي المناعة', 'Recall Helper T dual activation.', 'المساعدة تنشط البائية والقاتلة.'],
    ['b-baro-b', 2, 'In the baroreceptor bar chart, how do carotid sensors counter high BP?', 'في مخطط الأعمدة لمستقبلات الضغط، كيف تعادل ارتفاع ضغط الدم؟', 'Boost vagal parasympathetic tone slowing heart and dilating vessels', 'ترفع إشارات الحائر لإبطاء النبض وتوسيع الأوعية', [10, 11, 14], 'negative feedback reduces cardiac output and resistance', 'التغذية الراجعة السالبة تخفض الضغط', 'Compare high BP bar firing.', 'تذكر التغذية الراجعة السالبة.', fb('Baroreceptor Firing', 'نشاط مستقبلات الضغط', ['Low BP', 'Normal', 'High BP'], ['منخفض', 'طبيعي', 'مرتفع'], [15, 45, 92])],
    ['b-botox', 0, 'Botulinum toxin cuts presynaptic SNARE proteins. What paralysis follows?', 'يقطع البوتولينوم بروتينات \\(\\text{SNARE}\\) قبل المشبكية. ما الشلل الناتج؟', 'Flaccid paralysis as ACh vesicles fail to fuse and release', 'شلل ارتخائي لعجز حويصلات الأستيل كولين عن الإفراز', [1, 2, 3], 'missing ACh leaves skeletal fibers relaxed', 'غياب الناقل يبقي العضلة مرتخية', 'SNAREs execute vesicle fusion.', 'تدمج الحويصلات بالغشاء.'],
    ['b-ipsp-p', 0, 'On the IPSP graph, Cl- entry drops membrane from -70 to -82 mV. Why does firing fall?', 'في منحنى الرسم البياني، خفض الكلور للجهد إلى -82 ملي فولت يثبط الإطلاق لماذا؟', 'Hyperpolarization moves membrane farther below -55 mV threshold', 'فرط الاستقطاب يبعد الغشاء عن عتبة -55 ملي فولت', [0, 1, 2], 'larger excitatory input is needed to hit threshold', 'يلزم تنبيه أقوى لبلوغ العتبة', 'Compare -82 mV vs -55 mV.', 'قارن المسافة عن العتبة.', fp('IPSP Hyperpolarization', 'منحنى فرط الاستقطاب', [0, 8], [-85, -50], ['-70-12*exp(-0.4*(x-2)**2)'], [[2, -82], [6, -70]])],
  ], C6, D6);

  const cE = [
    ['Sinoatrial SA Node', 'العقدة الجيبية الأذينية', 'Starts rhythmic heartbeat as pacemaker', 'تبدأ نبض القلب كمنظم أولي', 'spontaneous Na+ drift hits threshold', 'انجراف صوديوم تلقائي للعتبة', 10, 11, 14, 2, 5, 1],
    ['Atrioventricular AV Node', 'العقدة الأذينية البطينية', 'Delays impulse before ventricular systole', 'تؤخر السيال قبل انقباض البطين', 'slow bridge at atrial septum', 'جسر بطيء بالحاجز الأذيني', 10, 12, 13, 2, 5, 0],
    ['Purkinje Fibers', 'ألياف بركنجي القلبية', 'Spreads depolarization up ventricular walls', 'تنشر السيال عبر جدار البطين', 'coordinates bottom-up ejection', 'توحد ضخ البطين للأعلى', 11, 13, 14, 2, 5, 3],
    ['Left Ventricle Wall', 'البطين الأيسر', 'Pumps oxygenated blood into aorta', 'يضخ الدم المؤكسج للأبهر', 'thickest muscular heart chamber', 'أسمك حجرة عضلية بالقلب', 10, 12, 13, 2, 5, 2],
    ['Pulmonary Alveoli', 'الحويصلات الهوائية', 'Exchanges O2 and CO2 across thin moist sacs', 'تتبادل الأكسجين والغاز عبر سطح رقيق', 'surrounded by dense lung capillaries', 'محاطة بشعيرات رئوية كثيفة', 16, 17, 18, 3, 7, 5],
    ['Thoracic Diaphragm', 'الحجاب الحاجز', 'Contracts downward to draw air inward', 'ينقبض للأسفل لسحب الهواء', 'skeletal dome driven by phrenic nerve', 'قبة عضلية ينظمها العصب الحجابي', 15, 16, 19, 3, 7, 4],
    ['Erythrocyte Hemoglobin', 'هيموغلوبين الدم', 'Carries four O2 cooperatively in RBCs', 'ينقل أربعة أكسجين تعاونياً بالدم', 'iron-heme tetrameric protein', 'بروتين رباعي بالحديد والهيم', 15, 16, 17, 3, 8, 7],
    ['Muscle Myoglobin', 'ميوغلوبين العضلات', 'Stores reserve O2 inside muscle fibers', 'يخزن الأكسجين داخل العضلات', 'monomer with steep O2 affinity', 'وحدة مفردة بألفة أعلى للأكسجين', 15, 18, 19, 3, 8, 6],
    ['Bowman Capsule', 'محفظة بومان', 'Collects protein-free glomerular filtrate', 'تجمع الراشح الخالي من البروتين', 'cupped entrance of nephron tubule', 'مدخل النيفرون المحيط بالكبة', 20, 22, 24, 4, 9, 9],
    ['Proximal Tubule', 'الأنبوبة القريبة', 'Reabsorbs all glucose and amino acids', 'تستعيد كل الجلوكوز والأحماض الأمينية', 'microvilli dense active transport site', 'غنية بالخملات والنقل النشط', 20, 21, 22, 4, 9, 8],
    ['Loop of Henle', 'التواء هنلي', 'Builds medullary gradient to concentrate urine', 'يبني تدرج اللب لتركيز البول', 'hairpin countercurrent exchanger', 'شعبة هابطة للماء وصاعدة للملح', 20, 22, 24, 4, 10, 11],
    ['Collecting Duct', 'القناة الجامعة', 'Final urine concentration under hormone control', 'الضبط النهائي للبول بتحكم هرموني', 'inserts aquaporins during thirst', 'تدرج قنوات الماء عند العطش', 20, 22, 24, 4, 10, 10],
    ['Neural Dendrite', 'الزائدة الشجيرية', 'Receives graded inputs from synapses', 'تستقبل الإشارات المتدرجة من المشابك', 'branched soma receptive extensions', 'تفرعات مدخلة على جسم الخلية', 0, 1, 3, 0, 1, 14],
    ['Myelin Sheath', 'الغمد المايليني', 'Insulates axons to speed saltatory spikes', 'يعزل المحور لتسريع القفز العصبي', 'lipid wrap formed by Schwann cells', 'طبقات دهنية عازلة من شوان', 0, 3, 4, 0, 0, 12],
    ['Axon Hillock', 'هضبة المحور', 'Integrates potentials to fire action spikes', 'تجمع الجهود لإطلاق جهد الفعل', 'dense voltage-gated Na+ cluster', 'تجمع كثيف لقنوات الصوديوم', 1, 2, 3, 0, 0, 13],
    ['Synaptic Acetylcholine', 'أستيل كولين المشبك', 'Triggers skeletal fiber contraction at synapse', 'يحفز انقباض العضلة عند المشبك', 'hydrolyzed rapidly by esterase', 'يتفكك سريعاً بإنزيم خاص', 1, 3, 4, 0, 1, 16],
    ['Pancreatic Insulin', 'هرمون الأنسولين', 'Lowers blood glucose via cell uptake', 'يخفض سكر الدم بإدخاله للخلايا', 'released by beta islet cells', 'تفرزه خلايا بيتا بعد الوجبة', 5, 7, 9, 1, 4, 17],
    ['Pancreatic Glucagon', 'هرمون الجلوكاجون', 'Raises blood glucose via liver glycogenolysis', 'يرفع سكر الدم بتحلل جلايكوجين الكبد', 'released by alpha islet cells', 'تفرزه خلايا ألفا أثناء الصيام', 5, 6, 9, 1, 4, 16],
    ['Adrenal Epinephrine', 'هرمون الأدرينالين', 'Elevates heart rate and dilates airways', 'يرفع النبض ويوسع القصيبات للطوارئ', 'adrenal medulla stress catecholamine', 'هرمون الطوارئ من نخاع الكظرية', 5, 6, 9, 1, 3, 19],
    ['Thyroid Thyroxine', 'هرمون الثيروكسين', 'Elevates basal metabolic rate and O2 use', 'يرفع الأيض الأساسي واستهلاك الأكسجين', 'iodinated thyroid follicular hormone', 'هرمون درقي يودي منظم للأيض', 6, 8, 9, 1, 3, 18],
    ['Pituitary Vasopressin', 'الهرمون المانع للإدرار \\(\\text{ADH}\\)', 'Conserves water in renal collecting ducts', 'يحفظ الماء في القناة الجامعة', 'posterior pituitary osmotic signal', 'إشارة النخامية الخلفية عند الجفاف', 6, 7, 9, 1, 10, 21],
    ['Adrenal Aldosterone', 'هرمون الألدوستيرون', 'Conserves Na+ and plasma volume distally', 'يحفظ الصوديوم وحجم الدم بالأنابيب', 'adrenal cortex mineral steroid', 'ستيرويد قشري منظم للأملاح', 6, 7, 8, 1, 10, 20],
    ['Tissue Macrophage', 'البلعمية الكبيرة', 'Engulfs microbes and displays MHC II', 'تبتلع الميكروب وتعرضه على الثاني', 'tissue phagocyte from monocytes', 'أكولة طويلة العمر بالأنسجة', 25, 26, 29, 5, 11, 23],
    ['Blood Neutrophil', 'الخلية المتعادلة', 'First phagocyte swarming bacterial wounds', 'أول خلية تهرع لموقع البكتيريا', 'abundant granular white blood cell', 'أكثر الكريات البيضاء الحبيبية عدداً', 25, 26, 27, 5, 11, 22],
    ['Helper T Cell', 'التائية المساعدة', 'Activates B and killer T via cytokines', 'تنشط البائية والقاتلة بالسيتوكينات', 'CD4 receptor binds MHC Class II', 'تحمل مستقبل التوافق الثاني', 25, 28, 29, 5, 12, 26],
    ['B Lymphocyte', 'الخلية البائية', 'Forms plasma cells secreting antibodies', 'تتمايز لبلازمية مفرزة للأجسام', 'matures in marrow with Ig receptor', 'تنضج بنخاع العظم بمستقبل نوعي', 25, 27, 29, 5, 12, 24],
    ['Cytotoxic T Cell', 'التائية القاتلة', 'Lyses infected host cells via perforin', 'تدمر المصابة بالفيروس بالبيرفورين', 'CD8 receptor scans MHC Class I', 'تفحص الصنف الأول على المنواة', 25, 26, 28, 5, 12, 24],
    ['Memory B Cell', 'البائية الذاكرة', 'Drives rapid antibody burst on reinfection', 'تسرّع إنتاج الأجسام عند عودة العدوى', 'persists decades after immunization', 'تبقى سنوات طويلة بعد اللقاح', 25, 27, 29, 5, 12, 25],
  ];

  const cM = [
    ['Nodes of Ranvier', 'عقد رانفييه', 'Regenerates action spikes between myelin wraps', 'تجدد جهد الفعل بين أغلفة المايلين', 'unmyelinated Na+ channel gaps', 'فجوات غنية بقنوات الصوديوم', 1, 2, 3, 0, 0, 29],
    ['Axonal Depolarization', 'إزالة الاستقطاب', 'Drives potential to +35 mV via Na+ entry', 'ترفع الجهد نحو +35 بدخول الصوديوم', 'opens once stimulus hits -55 mV', 'تبدأ فور بلوغ عتبة الاستثارة', 1, 3, 4, 0, 0, 30],
    ['Axonal Repolarization', 'إعادة الاستقطاب', 'Restores negative charge via K+ efflux', 'تستعيد السالبية بخروج البوتاسيوم', 'follows Na+ channel closure at peak', 'تعقب إغلاق الصوديوم عند القمة', 0, 2, 4, 0, 0, 29],
    ['Membrane Hyperpolarization', 'فرط الاستقطاب', 'Dips below -70 mV via slow K+ closure', 'تهبط دون -70 لبطء إغلاق البوتاسيوم', 'transient post-spike undershoot', 'هبوط مؤقت يلي نهاية السيال', 0, 2, 3, 0, 0, 30],
    ['Refractory Period', 'فترة الجموح', 'Forces one-way axonal impulse travel', 'تفرض سير السيال باتجاه واحد فقط', 'inactivation gates block re-firing', 'بوابات التعطيل تمنع الارتداد', 1, 2, 3, 0, 0, 28],
    ['Synaptic Ca2+ Influx', 'كالسيوم المشبك', 'Triggers vesicle exocytosis into cleft', 'يحفز تحرر النواقل للشق المشبكي', 'enters through terminal voltage gates', 'يدخل نهاية المحور بقنوات فولتية', 0, 1, 3, 0, 1, 34],
    ['Inhibitory GABA Gate', 'مستقبل جابا', 'Hyperpolarizes neurons by opening Cl- pores', 'يثبط العصبون بفتح قنوات الكلور', 'major brain inhibitory synapse', 'أهم ناقل مثبط بالدماغ', 0, 1, 2, 0, 1, 15],
    ['Parasympathetic Vagus', 'العصب الحائر', 'Slows heart and stimulates gut via ACh', 'يبطئ القلب وينشط الهضم بالأستيل كولين', 'main parasympathetic cranial nerve', 'عصب نظير الودي القحفي الرئيس', 1, 2, 4, 0, 2, 36],
    ['Sympathetic Trunk', 'الجهاز الودي', 'Accelerates heartbeat and mobilizes glucose', 'يسرّع النبض ويحرر الجلوكوز للطوارئ', 'releases norepinephrine onto organs', 'يفرز النورأدرينالين وقت الإجهاد', 0, 2, 3, 0, 2, 35],
    ['Thyroid Calcitonin', 'هرمون الكالسيتونين', 'Lowers blood Ca2+ into bone matrix', 'يخفض كالسيوم الدم نحو العظم', 'thyroid response to hypercalcemia', 'يفرز بالدرقية عند فرط الكالسيوم', 7, 8, 9, 1, 3, 38],
    ['Parathyroid Hormone', 'الهرمون الجار درقي', 'Raises blood Ca2+ from bone and kidneys', 'يرفع كالسيوم الدم من العظم والكلية', 'antagonist of thyroid calcitonin', 'يعاكس عمل الكالسيتونين تماماً', 6, 8, 9, 1, 3, 37],
    ['Adrenal Cortisol', 'هرمون الكورتيزول', 'Sustains blood glucose and tempers immunity', 'يحفظ السكر بالصيام ويكبح الالتهاب', 'adrenal cortex stress glucocorticoid', 'ستيرويد قشري يفرز بالإجهاد', 6, 8, 9, 1, 3, 21],
    ['Renal Erythropoietin', 'الإريثروبويتين الكلوي', 'Stimulates marrow RBC synthesis in hypoxia', 'يحفز نخاع العظم لتصنيع الكريات', 'renal hormone triggered by low O2', 'هرمون كلوي ينطلق عند نقص الأكسجين', 6, 8, 9, 1, 13, 39],
    ['Atrial Natriuretic ANP', 'الببتيد الأذيني', 'Lowers blood volume by inhibiting renin', 'يخفض الضغط بتثبيط الرينين والألدوستيرون', 'released by stretched heart atria', 'يفرزه الأذين عند تمدد الضغط', 6, 7, 9, 1, 5, 21],
    ['Tricuspid Heart Valve', 'ثلاثي الشرفات', 'Stops right ventricular blood backflow', 'يمنع ارتداد الدم للأذين الأيمن', 'right AV valve anchored by cords', 'صمام أيمن مثبّت بأوتار قلبية', 10, 12, 13, 2, 5, 43],
    ['Bicuspid Mitral Valve', 'الصمام التاجي', 'Stops left ventricular blood backflow', 'يمنع ارتداد الدم للأذين الأيسر', 'two-cusp left oxygenated AV gate', 'صمام ثنائي بالجانب الأيسر', 10, 12, 13, 2, 5, 42],
    ['Arterial Baroreceptor', 'مستقبل الضغط الشرياني', 'Detects arterial stretch to regulate BP', 'يرصد تمدد الشريان لضبط الضغط', 'carotid and aortic pressure sensor', 'مجس بالجيب السباتي وقوس الأبهر', 10, 11, 13, 2, 5, 49],
    ['Plasma Albumin Pull', 'ضغط الألبومين', 'Draws interstitial water back into veins', 'يسحب السائل العائد لداخل الشعيرات', 'liver-made plasma colloid osmotic agent', 'بروتين الكبد الحافظ لأسموزية الدم', 10, 11, 12, 2, 6, 20],
    ['Erythrocyte Chloride Shift', 'إزاحة الكلوريد', 'Balances HCO3- export across RBC walls', 'يعادل خروج البيكربونات من الكرية', 'preserves RBC electrical neutrality', 'يحفظ التوازن الأيوني بالدم', 15, 16, 17, 3, 8, 47],
    ['Carbonic Anhydrase', 'الأنهيدريز الكربوني', 'Rapidly converts CO2 and H2O to H2CO3', 'يسرّع اتحاد الغاز بالماء لحمض الكربونيك', 'fast erythrocyte gas-buffering enzyme', 'إنزيم سريع داخل كريات الدم', 15, 16, 18, 3, 8, 46],
    ['Alveolar Surfactant', 'عامل الفاعلية السطحي', 'Lowers alveolar surface tension against collapse', 'يخفض التوتر السطحي لمنع انخماص الرئة', 'lipoprotein from Type II lung cells', 'مادة دهنية بروتينية بالحويصلات', 15, 17, 19, 3, 7, 4],
    ['Medulla CO2 Sensor', 'مركز التنفس بالبصلة', 'Accelerates breathing when CO2 lowers CSF pH', 'يسرّع التنفس عند تحمّض السائل الدماغي', 'hypercapnic brainstem pH detector', 'يستجيب لحموضة السائل الدماغي', 15, 16, 18, 3, 2, 35],
    ['Glomerular Podocytes', 'الخلايا القدمية', 'Filters plasma without leaking proteins', 'ترشح السوائل مع حجب البروتينات', 'wrapping foot processes on glomerulus', 'تغلف شعيرات الكبة الكلوية', 21, 22, 24, 4, 9, 8],
    ['Juxtaglomerular Renin', 'إنزيم الرينين', 'Initiates RAAS cascade when BP falls', 'يبدأ شلال رفع الضغط عند هبوطه', 'released by juxtaglomerular kidney cells', 'تفرزه خلايا الكبة الكلوية', 20, 23, 24, 4, 9, 52],
    ['Vascular Angiotensin II', 'أنجيوتنسين الثاني', 'Constricts arterioles and spurs aldosterone', 'يضيق الشرايين ويحفز الألدوستيرون', 'potent blood-pressure raising peptide', 'ببتيد رافع لضغط الدم الشرياني', 20, 22, 24, 4, 5, 51],
    ['Complement Attack Pore', 'المتممات البروتينية', 'Punches lytic pores in bacterial walls', 'تثقب جدران البكتيريا لتفجيرها', 'plasma defense cascade activated by IgG', 'شلال بروتيني مناعي بالبلازما', 26, 27, 29, 5, 11, 54],
    ['Antiviral Interferon', 'الإنترفيرون المضاد', 'Alerts neighbors to block viral synthesis', 'ينبه الجوار لوقف تصنيع الفيروس', 'antiviral cytokine from infected cells', 'إشارة حماية مضادة للفيروسات', 25, 26, 29, 5, 11, 53],
    ['Antibody Plasma Cell', 'الخلية البلازمية', 'Mass-secretes soluble IgG antibodies', 'تفرز آلاف الأجسام المضادة بالثانية', 'activated effector B-cell state', 'الشكل النشط المفرز من البائية', 25, 27, 29, 5, 12, 25],
  ];

  const cH = [
    ['Axonal Na+/K+ Pump', 'مضخة الصوديوم والبوتاسيوم', 'Holds -70 mV rest via 3:2 active pumping', 'تحفظ جهد الراحة بضخ ٣ مقابل ٢', 'consumes ATP against ion gradients', 'تستهلك الطاقة عكس التدرج الأيوني', 1, 2, 4, 0, 0, 57],
    ['Saltatory Node Jump', 'التوصيل القفزي', 'Leaps spikes across myelinated internodes', 'يقفز بالسيال عبر العقد المايلينية', 'cuts ion leak and ATP cost sharply', 'يقلل استهلاك الطاقة ويسرّع النقل', 0, 2, 3, 0, 0, 28],
    ['Puffer Tetrodotoxin', 'التترودوتوكسين', 'Blocks voltage Na+ gates halting spikes', 'يسد قنوات الصوديوم فيوقف السيال', 'abolishes depolarization phase entirely', 'يعطل موجة إزالة الاستقطاب كلياً', 1, 2, 4, 0, 0, 59],
    ['Botulinum Toxin Block', 'البوتولينوم', 'Cleaves SNARE blocking ACh exocytosis', 'يقطع بروتين الالتحام فيمنع الأستيل كولين', 'causes flaccid skeletal muscle paralysis', 'يسبب شللاً ارتخائياً بالعضلات', 0, 2, 3, 0, 1, 60],
    ['Curare Receptor Block', 'سم الكورار', 'Competes with ACh at muscle receptors', 'ينافس الأستيل كولين على مستقبل العضلة', 'prevents postsynaptic endplate firing', 'يمنع استثارة الصفيحة الحركية', 0, 1, 3, 0, 1, 59],
    ['Peptide cAMP Cascade', 'الرسول الحلقي', 'Amplifies peptide hormone signals inside cell', 'يضخّم إشارة الهرمون الببتيدي داخلياً', 'G-protein activates adenylyl cyclase', 'ينشطه بروتين غشائي عبر المحلقة', 5, 7, 8, 1, 3, 62],
    ['Nuclear Steroid Receptor', 'المستقبل النووي', 'Binds DNA enhancers as hormone dimer', 'يربط معقد الهرمون بجينات النسخ', 'drives slower sustained gene changes', 'ينظم التعبير الجيني بتأثير ممتد', 6, 8, 9, 1, 3, 61],
    ['Endocrine Negative Feedback', 'التغذية الراجعة السالبة', 'Suppresses pituitary release when target peaks', 'تكبح الغدة المحفزة عند ارتفاع الهرمون', 'stabilizes thyroxine and cortisol levels', 'تحفظ استقرار الثيروكسين والكورتيزول', 5, 6, 8, 1, 3, 64],
    ['Diabetes Insipidus Loss', 'السكري الكاذب', 'Excretes dilute urine from missing hormone', 'يطرح بولاً مخففاً لنقص هرمون \\(\\text{ADH}\\)', 'ducts fail to insert water channels', 'تعجز القناة عن امتصاص الماء', 20, 22, 24, 1, 10, 74],
    ['Addison Adrenal Deficit', 'قصور الكظرية', 'Causes Na+ loss and low BP from cortex lack', 'يفقد الصوديوم ويخفض الضغط بنقص القشرة', 'low aldosterone and cortisol output', 'عجز في الألدوستيرون والكورتيزول', 6, 7, 9, 1, 3, 66],
    ['Graves Autoantibody', 'أجسام جريفز', 'Mimics TSH driving excess thyroxine output', 'تحاكي المنبه الدرقي فتفرط الثيروكسين', 'autoantibodies override feedback brake', 'تتجاوز كبح التغذية الراجعة', 6, 7, 8, 1, 3, 63],
    ['Hemoglobin Bohr Shift', 'انزياح بور', 'Unloads extra O2 in acidic active muscles', 'يزيد تفريغ الأكسجين بالعضلة الحامضية', 'high CO2 lowers Hb oxygen affinity', 'الحموضة تخفض ألفة الهيموغلوبين', 16, 17, 18, 3, 8, 68],
    ['Fetal Placental Hb', 'هيموغلوبين الجنين', 'Pulls O2 across placenta via higher affinity', 'يسحب الأكسجين من الأم بألفة أعلى', 'saturation curve sits left of adult Hb', 'منحناه منزاح يسار هيموغلوبين البالغ', 15, 17, 19, 3, 8, 67],
    ['Pulmonary Haldane Effect', 'تأثير هالدين', 'Lung O2 binding speeds CO2 unloading', 'ارتباط الأكسجين بالرئة يطرد الغاز للخارج', 'oxy-Hb releases H+ and carbamino CO2', 'يحرر البروتونات وثاني أكسيد الكربون', 15, 16, 17, 3, 7, 67],
    ['Pleural Pneumothorax', 'استرواح الصدر', 'Collapses lung when pleural vacuum breaks', 'يُخمص الرئة عند دخول الهواء للحيز الجنبي', 'air entry breaks chest-wall cohesion', 'دخول الهواء يفك ارتباط الرئة بالصدر', 15, 17, 19, 3, 7, 48],
    ['Carbon Monoxide Poisoning', 'التسمم بأول أكسيد الكربون', 'Blocks O2 binding and prevents heme release', 'يحتل الهيم ويمنع تحرر باقي الأكسجين', 'binds iron 240× tighter than O2', 'ألفة ارتباطه تفوق الأكسجين ٢٤٠ مرة', 16, 17, 19, 3, 8, 6],
    ['Medullary Vasa Recta', 'الأوعية المستقيمة', 'Preserves medullary salt via slow blood loop', 'تحفظ ملوحة اللب بتدفق دموي متعاكس بطيء', 'recovers water without washing salt out', 'تسترد الماء دون جرف الأملاح', 20, 21, 24, 4, 10, 73],
    ['Ascending Salt Pump', 'ضخ الملح الصاعد', 'Exports NaCl from water-tight ascending limb', 'يضخ الملح من الشعبة غير النافذة للماء', 'powers renal countercurrent multiplier', 'يشغّل مضاعفة التركيز الكلوية', 21, 22, 23, 4, 10, 72],
    ['Renal Aquaporin-2', 'الأكوابورين الثاني', 'Fuses onto duct wall on hormone arrival', 'يلتحم بجدار القناة الجامعة باستجابة هرمونية', 'completes antidiuretic water recovery', 'ينفذ استرجاع الماء السريع', 21, 22, 24, 4, 10, 64],
    ['Diabetic Glucosuria', 'البيلة السكرية', 'Spills glucose to urine past carrier Tmax', 'يسرّب السكر للبول لتشبع النواقل', 'hallmark of uncontrolled hyperglycemia', 'مؤشر لارتفاع سكر الدم الشديد', 20, 22, 23, 4, 9, 9],
    ['Hypoalbumin Edema', 'وذمة نقص الألبومين', 'Traps tissue fluid as blood oncotic pull drops', 'تحبس السوائل بالأنسجة لهبوط الضغط الأسموزي', 'results from severe hepatic protein loss', 'تنتج عن نقص تصنيع الألبومين بالكبد', 10, 12, 13, 2, 6, 45],
    ['Self MHC Class I', 'التوافق الأول', 'Displays internal viral antigens to CD8 cells', 'يعرض الفيروس الداخلي للتائية القاتلة', 'found on every nucleated human cell', 'موجود على جميع الخلايا المنواة', 25, 26, 29, 5, 12, 78],
    ['APC MHC Class II', 'التوافق الثاني', 'Displays engulfed antigens to CD4 helpers', 'يعرض الميكروب المبتلع للتائية المساعدة', 'exclusive to dendritic, macrophage, B cells', 'يقتصر على الخلايا المقدمة للمستضد', 25, 27, 29, 5, 12, 77],
    ['Lymphocyte Clonal Selection', 'الانتقاء النسيلي', 'Multiplies only antigen-matching lymphocytes', 'يكثر فقط الخلايا المطابقة للمستضد', 'generates effector and memory clones', 'يبني سلالة مقاتلة وأخرى ذاكرة', 25, 27, 28, 5, 12, 55],
    ['Active Vaccine Immunity', 'المناعة النشطة', 'Builds endogenous memory via infection/vaccine', 'تنتج خلايا ذاكرة ذاتية بالعدوى أو اللقاح', 'yields durable lifelong recall', 'تمنح حماية طويلة الأمد', 25, 27, 28, 5, 12, 81],
    ['Passive Maternal Immunity', 'المناعة السلبية', 'Gives ready antibodies without host memory', 'تعطي أجساماً جاهزة بلا ذاكرة مناعية', 'placental IgG or antivenom injection', 'أجسام المشيمة أو أمصال السموم', 25, 26, 28, 5, 8, 80],
    ['Mast Cell Histamine', 'هستامين الصارية', 'Dilates capillaries raising local permeability', 'يوسع الشعيرات ويرفع نفاذيتها بالالتهاب', 'causes tissue redness and leukocyte entry', 'يسبب الاحمرار وتدفق الكريات', 25, 27, 29, 5, 11, 83],
    ['Anaphylactic Mast IgE', 'أجسام الحساسية \\(\\text{IgE}\\)', 'Triggers rapid mast-cell histamine release', 'يحفز إطلاقاً عنيفاً للهستامين من الصارية', 'drives systemic allergic airway squeeze', 'قد يسبب ضيق القصيبات وهبوط الضغط', 25, 26, 28, 5, 11, 82],
  ];

  const [cEasy, cMed, cHard] = expCat('e2b-ch6-', [cE, cM, cH], C6, M6, D6);
  return assembleChapter160(EST2BIO_DOMAINS, 'est2bio-human-physiology', {
    qEasy: [...qE1, ...qE2], qMed: [...qM1, ...qM2], qHard: [...qH1, ...qH2],
    bEasy, bMed, bHard, cEasy, cMed, cHard,
  }, 6);
}

function buildEst2BioCh7() {
  const C7 = [
    ['Botanical Tissues', 'أنسجة النبات'], ['Xylem Water Ascent', 'نقل الخشب'],
    ['Phloem Translocation', 'نقل اللحاء'], ['Phytohormone Control', 'الهرمونات النباتية'],
    ['Tropisms & Photoperiod', 'الانتحاء والضوء'], ['Floral Reproduction', 'التكاثر الزهري'],
  ];
  const M7 = [
    ['Apical Meristem', 'القمة النامية'], ['Stem Vascular Bundle', 'الحزمة الوعائية'],
    ['Root Endodermis', 'البشرة الداخلية'], ['Spongy Mesophyll', 'النسيج الوسطي'],
    ['Stomatal Guard Cell', 'الخلية الحارسة'], ['Xylem Vessel Element', 'وعاء الخشب'],
    ['Phloem Sieve Tube', 'الأنبوبة الغربالية'], ['Coleoptile Apex', 'غمد الساق'],
    ['Leaf Phytochrome', 'الفيتوكروم'], ['Anther Microsporangia', 'المتك'],
    ['Ovule Embryo Sac', 'الكيس الجنيني'], ['Maturing Plant Seed', 'البذرة'],
  ];
  const D7 = [
    ['Moves sucrose downward only', 'ينقل السكروز للأسفل فقط'], ['Pumps K+ in dead vessels', 'يضخ البوتاسيوم بأوعية ميتة'],
    ['Stores 3n inside anthers', 'يخزن الإندوسبيرم بالمتك'], ['Builds chitin cell walls', 'يبني جدران الكايتين'],
    ['Fixes N2 inside stomata', 'يثبت النيتروجين بالثغور'], ['Reverses xylem at noon', 'يعكس الخشب ظهراً'],
    ['Spends ATP in dead tracheids', 'يستهلك الطاقة بالقصيبات'], ['Blocks symplastic water', 'يمنع الماء السيتوبلازمي'],
    ['Expels root water by guttation', 'يطرد الماء بالإدماع'], ['Breaks H-bonds in leaf veins', 'يكسر التماسك بالأوردة'],
    ['Kills sieve cells at maturity', 'يميت الأنابيب الغربالية'], ['Exports K+ to open stomata', 'يخرج البوتاسيوم لفتح الثغر'],
    ['Moves sugar sink-to-source', 'ينقل السكر من المصب للمصدر'], ['Seals phloem with suberin', 'يسد اللحاء بالسيوبرين'],
    ['Lacks companion mitochondria', 'يخلو من الميتوكندريا المرافقة'], ['Hastens rapid leaf drop', 'يعجل تساقط الأوراق'],
    ['Blocks seed alpha-amylase', 'يثبط أميليز الإنبات'], ['Keeps lateral buds asleep', 'يبقي البراعم ساكنة'],
    ['Opens stomata in drought', 'يفتح الثغور بالجفاف'], ['Melts pectin in dormancy', 'يذيب البكتين بالسكون'],
    ['Elongates lit flank faster', 'يطيل الجانب المضاء أسرع'], ['Measures day length only', 'يقيس النهار وحده'],
    ['Turns Pfr to Pr via red light', 'يحول الصبغة بالأحمر'], ['Stops root gravitropism', 'يوقف انتحاء الجذر'],
    ['Curls without turgor shift', 'يلف الورقة بلا امتلاء'], ['Forms 1n haploid zygotes', 'يكوّن لاقحة أحادية'],
    ['Fuses both sperm with egg', 'يدمج النطفتين بالبيضة'], ['Builds 3n coat from petals', 'يبني الغلاف من البتلات'],
    ['Uses swimming flagellated sperm', 'يستخدم نطفاً بأسواط'], ['Halts meiosis in ovules', 'يوقف الانقسام بالبويضة'],
  ];

  const qE1 = mkQ('ploidy', [
    ['garden pea', 'البازلاء', 14], ['sweet corn', 'الذرة', 20],
    ['rice crop', 'الأرز', 24], ['diploid wheat', 'قمح ثنائي', 14],
    ['tomato', 'الطماطم', 24], ['broad bean', 'الفول', 12],
    ['onion', 'البصل', 16], ['sunflower', 'عباد الشمس', 34],
  ], (s, i) => {
    const [e, a, dip] = s, hap = dip / 2, endo = 3 * hap, val = dip + endo;
    const gM = [
      `diploid leaf count is \\(2n=${dip}\\)`,
      `a petal cell holds \\(${dip}\\) chromosomes`,
      `somatic root cells carry \\(${dip}\\) chromosomes (\\(2n\\))`,
      `sporophyte tissue contains \\(${dip}\\) paired chromosomes`,
    ];
    const aM = ['combined chromosomes of embryo and triploid endosperm.', 'sum of chromosomes in 1 embryo and 1 endosperm cell.', 'total chromosomes across 1 zygote and 1 endosperm cell.', 'summed chromosome count of 2n embryo plus 3n endosperm.'];
    return {
      gE: gM[i % 4], gA: `تحوي خلية البتلة ثنائية المجموعة \\(${dip}\\) كروموسوماً`,
      aE: aM[(i + (i >> 2)) % 4], aA: 'مجموع صبغيات خلية الجنين وخلية الإندوسبيرم.',
      val, pyExpr: `${dip}+3*(${dip}//2)`, alts: [endo, dip * 2, hap * 4, val + 6],
      solEn: `\\(n=${hap}\\), so \\(2n+3n=${dip}+${endo}=${val}\\).`,
      solAr: `الأحادي \\(${hap}\\)، فالجنين \\(${dip}\\) والإندوسبيرم \\(${endo}\\) والمجموع \\(${val}\\).`,
      hintsEn: ['Find n = 2n / 2.', 'Embryo is 2n; endosperm is 3n.', `Add ${dip} + ${endo}.`],
      hintsAr: ['أوجد العدد الأحادي n.', 'الجنين 2n والإندوسبيرم 3n.', `اجمع ${dip} و${endo}.`],
      fig: i === 1 ? () => ft(`Ploidy (${e})`, `صبغيات (${a})`, ['2n', 'n', '2n+3n'], ['ثنائي', 'أحادي', 'المجموع'], [[`${dip}`, `${hap}`, '?']], [[`${dip}`, `${hap}`, '؟']])
        : i === 3 ? () => fb(`Ploidy (${e})`, `صبغيات (${a})`, ['Pollen n', 'Embryo 2n', 'Endosperm 3n'], ['لقاح', 'جنين', 'إندوسبيرم'], [hap, dip, endo])
        : i === 5 ? () => fp(`Ploidy (${e})`, `منحنى صبغي (${a})`, [1, 4], [0, endo + 12], [`${hap}*x`], [[1, hap], [2, dip]]) : undefined,
    };
  });

  const qE2 = mkQ('stomata', [
    ['oak leaf', 'ورقة بلوط', 45, 25, 100], ['lily leaf', 'ورقة زنبق', 36, 20, 100],
    ['maple leaf', 'ورقة قيقب', 60, 50, 100], ['bean leaf', 'ورقة فاصولياء', 52, 25, 100],
    ['corn leaf', 'ورقة ذرة', 42, 30, 100], ['olive leaf', 'ورقة زيتون', 80, 40, 100],
    ['tomato leaf', 'ورقة طماطم', 48, 25, 100], ['willow leaf', 'ورقة صفصاف', 75, 50, 100],
  ], (s, i) => {
    const [e, a, cnt, numA, denA] = s, val = (cnt * denA) / numA, ar = `0.${numA}`;
    const gM = [
      `\\(${cnt}\\) stomata appear inside \\(${ar}\\text{ mm}^2\\) epidermis`,
      `a \\(${ar}\\text{ mm}^2\\) field shows \\(${cnt}\\) stomata`,
      `peel area \\(${ar}\\text{ mm}^2\\) contains \\(${cnt}\\) stomatal pores`,
      `epidermal grid of \\(${ar}\\text{ mm}^2\\) counts \\(${cnt}\\) guard-cell pairs`,
    ];
    const aM = ['stomata count per mm squared.', 'stomatal density per square millimeter.', 'pore density (stomata/mm^2).', 'number of stomata per 1 mm^2.'];
    return {
      gE: gM[i % 4], gA: `تحوي مساحة \\(${ar}\\text{ mm}^2\\) عدد \\(${cnt}\\) ثغراً`,
      aE: aM[(i + (i >> 2)) % 4], aA: 'كثافة الثغور في المليمتر المربع.',
      val, pyExpr: `(${cnt}*${denA})//${numA}`, alts: [cnt * 2, cnt * 3, val + 30, Math.max(10, val - 25)],
      solEn: `\\(${cnt}/${ar}=${val}\\text{ stomata/mm}^2\\).`,
      solAr: `\\(${cnt}\\div${ar}=${val}\\) ثغراً/مم².`,
      hintsEn: ['Density = count / area.', `Compute ${cnt} ÷ ${ar}.`, 'Units per mm².'],
      hintsAr: ['الكثافة = العدد ÷ المساحة.', `احسب ${cnt} ÷ ${ar}.`, 'الوحدة ثغر/مم².'],
      fig: i === 1 ? () => ft(`Stomata (${e})`, `ثغور (${a})`, ['Count', 'Area', 'Density'], ['العدد', 'المساحة', 'الكثافة'], [[`${cnt}`, ar, '?']], [[`${cnt}`, ar, '؟']])
        : i === 3 ? () => fb(`Stomata (${e})`, `ثغور (${a})`, ['Count', 'Area x100'], ['العدد', 'المساحة×١٠٠'], [cnt, numA])
        : i === 5 ? () => fp(`Density (${e})`, `منحنى ثغور (${a})`, [0.1, 1.0], [0, val + 40], [`${val}*x`], [[0.2, val * 0.2], [0.8, val * 0.8]]) : undefined,
    };
  });

  const qM1 = mkQ('transp', [
    ['coleus shoot', 'نبات سجاد', 12, 50, 4], ['sunflower', 'عباد شمس', 10, 60, 5],
    ['tomato plant', 'شتلة طماطم', 15, 40, 6], ['hibiscus', 'فرع كركديه', 8, 55, 5],
    ['bean shoot', 'بادرة فاصولياء', 14, 30, 4], ['apple twig', 'شتلة تفاح', 20, 45, 3],
    ['geranium', 'جيرانيوم', 16, 25, 6], ['citrus', 'عقلة حمضيات', 18, 35, 4],
  ], (s, i) => {
    const [e, a, lv, ar, rt] = s, val = lv * ar * rt;
    const gM = [
      `transpiration is \\(${rt}\\text{ mg/cm}^2\\text{/hr}\\) across \\(${lv}\\) leaves (\\(${ar}\\text{ cm}^2\\) each)`,
      `\\(${lv}\\) leaves of \\(${ar}\\text{ cm}^2\\) lose \\(${rt}\\text{ mg/cm}^2\\text{/hr}\\)`,
      `foliage holds \\(${lv}\\) leaves averaging \\(${ar}\\text{ cm}^2\\) evaporating \\(${rt}\\text{ mg/cm}^2\\text{/hr}\\)`,
      `each of \\(${lv}\\) leaves spans \\(${ar}\\text{ cm}^2\\) at vapor flux \\(${rt}\\text{ mg/cm}^2\\text{/hr}\\)`,
    ];
    const aM = ['total mg transpired per hour.', 'hourly water loss (mg).', 'whole-shoot evaporation rate (mg/hr).', 'milligrams of water lost each hour.'];
    return {
      gE: gM[i % 4], gA: `يحمل \\(${lv}\\) ورقة مساحة كل منها \\(${ar}\\text{ cm}^2\\) بمعدل نتح \\(${rt}\\text{ mg/cm}^2\\) بالساعة`,
      aE: aM[(i + (i >> 2)) % 4], aA: 'كمية الماء المفقودة بالساعة بالمليجرام.',
      val, pyExpr: `${lv}*${ar}*${rt}`, alts: [lv * ar, ar * rt, val + 200, Math.max(50, val - 250)],
      solEn: `\\(${lv}\\times${ar}\\times${rt}=${val}\\text{ mg/hr}\\).`,
      solAr: `\\(${lv}\\times${ar}\\times${rt}=${val}\\) مليجرام.`,
      hintsEn: ['Find total leaf area first.', `Multiply ${lv} × ${ar} × ${rt}.`, 'Units in mg/hr.'],
      hintsAr: ['احسب المساحة الكلية أولاً.', `اضرب ${lv} × ${ar} × ${rt}.`, 'الوحدة مليجرام/س.'],
      fig: i === 1 ? () => ft(`Potometer (${e})`, `نتح (${a})`, ['Leaves', 'Area', 'Rate', 'Loss'], ['أوراق', 'مساحة', 'معدل', 'فاقد'], [[`${lv}`, `${ar}`, `${rt}`, '?']], [[`${lv}`, `${ar}`, `${rt}`, '؟']])
        : i === 3 ? () => fb(`Foliage (${e})`, `أوراق (${a})`, ['Leaves', 'Area'], ['أوراق', 'مساحة'], [lv, ar])
        : i === 5 ? () => fp(`Loss (${e})`, `منحنى نتح (${a})`, [1, 8], [0, lv * ar * 8], [`${lv * ar}*x`], [[1, lv * ar], [6, lv * ar * 6]]) : undefined,
    };
  });

  const qM2 = mkQ('poiseuille', [
    ['oak vessel', 'وعاء بلوط', 5, 2], ['maple vessel', 'وعاء قيقب', 8, 2],
    ['willow vessel', 'وعاء صفصاف', 12, 2], ['ash vessel', 'وعاء دردار', 15, 2],
    ['vine vessel', 'وعاء كرمة', 20, 2], ['poplar vessel', 'وعاء حور', 3, 3],
    ['walnut vessel', 'وعاء جوز', 4, 3], ['birch vessel', 'وعاء بتولا', 10, 2],
  ], (s, i) => {
    const [e, a, q0, m] = s, val = q0 * (m ** 4);
    const gM = [
      `xylem radius scales \\(${m}\\times\\) from baseline \\(${q0}\\text{ mL/min}\\) flow`,
      `base flow \\(${q0}\\text{ mL/min}\\) undergoes a \\(${m}\\times\\) radius increase at constant pressure`,
      `wider vessels expand radius \\(${m}\\)-fold over reference \\(${q0}\\text{ mL/min}\\) conduits`,
      `at equal pressure gradient, radius multiplies \\(${m}\\times\\) above initial \\(${q0}\\text{ mL/min}\\)`,
    ];
    const aM = ['resulting conductance in mL/min.', 'new xylem flow rate (mL/min).', 'upgraded laminar flow (mL/min).', 'predicted sap transport rate in mL/min.'];
    return {
      gE: gM[i % 4], gA: `التدفق الأساسي \\(${q0}\\text{ mL}\\) وتضاعف نصف القطر \\(${m}\\) مرات عند ضغط ثابت`,
      aE: aM[(i + (i >> 2)) % 4], aA: 'معدل التدفق الجديد (مليلتر/د).',
      val, pyExpr: `${q0}*(${m}**4)`, alts: [q0 * m, q0 * m * m, val + 16, Math.max(4, val - 12)],
      solEn: `Poiseuille \\(Q\\propto r^4\\Rightarrow ${q0}\\times${m}^4=${val}\\text{ mL/min}\\).`,
      solAr: `التدفق يتناسب مع \\(r^4\\) فينتج \\(${q0}\\times${m}^4=${val}\\text{ mL}\\).`,
      hintsEn: ['Apply Q ∝ r⁴.', `Compute ${m}⁴ first.`, `Multiply by ${q0}.`],
      hintsAr: ['تناسب القوة الرابعة لنصف القطر.', `احسب ${m} أس ٤.`, `اضرب في ${q0}.`],
      fig: i === 1 ? () => ft(`Xylem (${e})`, `خشب (${a})`, ['Q0', 'Scale', 'New Q'], ['أساسي', 'مضاعف', 'جديد'], [[`${q0}`, `×${m}`, '?']], [[`${q0}`, `×${m}`, '؟']])
        : i === 3 ? () => fb(`Vessel (${e})`, `وعاء (${a})`, ['Init Q0', 'Mult'], ['تدفق', 'نسبة'], [q0, m])
        : i === 5 ? () => fp(`Poiseuille (${e})`, `منحنى بوازوي (${a})`, [1, 3.2], [0, q0 * 90], [`${q0}*(x**4)`], [[1, q0], [2, q0 * 16]]) : undefined,
    };
  });

  const qH1 = mkQ('phloem', [
    ['potato stolon', 'مداد بطاطس', 4, 150, 3], ['beet root', 'جذر شمندر', 6, 180, 2],
    ['peach fruit', 'ثمرة خوخ', 5, 160, 4], ['squash vine', 'ساق قرع', 8, 120, 3],
    ['bean pod', 'قرن فاصولياء', 3, 200, 5], ['corn ear', 'كوز ذرة', 7, 140, 4],
    ['grape cluster', 'عنقد عنب', 5, 190, 2], ['carrot root', 'جذر جزر', 4, 175, 4],
  ], (s, i) => {
    const [e, a, fl, cc, hr] = s, val = fl * cc * hr;
    const gM = [
      `\\(${hr}\\text{ hr}\\) of \\(${fl}\\text{ mL/hr}\\) phloem flow carrying \\(${cc}\\text{ mg/mL}\\) sugar`,
      `sap moves \\(${fl}\\text{ mL/hr}\\) at \\(${cc}\\text{ mg/mL}\\) sucrose for \\(${hr}\\text{ hr}\\)`,
      `sieve tubes deliver \\(${fl}\\text{ mL/hr}\\) of \\(${cc}\\text{ mg/mL}\\) sap across \\(${hr}\\text{ hr}\\)`,
      `concentration \\(${cc}\\text{ mg/mL}\\) flows at \\(${fl}\\text{ mL/hr}\\) for \\(${hr}\\text{ hr}\\)`,
    ];
    const aM = ['milligrams of sucrose translocated.', 'total sucrose delivered (mg).', 'cumulative sugar mass (mg).', 'sink sucrose import in milligrams.'];
    return {
      gE: gM[i % 4], gA: `تدفق اللحاء \\(${fl}\\text{ mL}\\) بالساعة بتركيز \\(${cc}\\text{ mg/mL}\\) لمدة \\(${hr}\\) ساعات`,
      aE: aM[(i + (i >> 2)) % 4], aA: 'كتلة السكروز المنقولة بالمليجرام.',
      val, pyExpr: `${fl}*${cc}*${hr}`, alts: [fl * cc, cc * hr, val + 150, Math.max(100, val - 200)],
      solEn: `\\(${fl}\\times${cc}\\times${hr}=${val}\\text{ mg}\\).`,
      solAr: `\\(${fl}\\times${cc}\\times${hr}=${val}\\) مليجرام.`,
      hintsEn: ['Find total sap mL.', 'Multiply volume by mg/mL.', `Compute ${fl} × ${cc} × ${hr}.`],
      hintsAr: ['احسب الحجم الكلي للعصارة.', 'اضرب الحجم في التركيز.', `احسب ${fl}×${cc}×${hr}.`],
      fig: i === 1 ? () => ft(`Phloem (${e})`, `لحاء (${a})`, ['mL/h', 'mg/mL', 'Hrs', 'Mass'], ['تدفق', 'تركيز', 'زمن', 'كتلة'], [[`${fl}`, `${cc}`, `${hr}`, '?']], [[`${fl}`, `${cc}`, `${hr}`, '؟']])
        : i === 3 ? () => fb(`Phloem (${e})`, `لحاء (${a})`, ['Conc', 'Vol mL'], ['تركيز', 'حجم'], [cc, fl * hr])
        : i === 5 ? () => fp(`Sucrose (${e})`, `منحنى سكروز (${a})`, [0, 6], [0, fl * cc * 6], [`${fl * cc}*x`], [[1, fl * cc], [4, fl * cc * 4]]) : undefined,
    };
  });

  const qH2 = mkQ('root-area', [
    ['radish root', 'جذر فجل', 200, 120, 15], ['wheat root', 'جذر قمح', 350, 140, 12],
    ['corn root', 'جذر ذرة', 400, 150, 18], ['oat root', 'جذر شوفان', 250, 110, 20],
    ['barley tip', 'طرف شعير', 300, 130, 16], ['pea zone', 'منطقة بازلاء', 450, 125, 14],
    ['clover root', 'جذر برسيم', 180, 160, 10], ['mustard root', 'جذر خردل', 240, 150, 22],
  ], (s, i) => {
    const [e, a, bs, hr, ar] = s, val = bs + hr * ar;
    const gM = [
      `base epidermis \\(${bs}\\,\\mu\\text{m}^2\\) plus \\(${hr}\\) hairs adding \\(${ar}\\,\\mu\\text{m}^2\\) each`,
      `\\(${hr}\\) root hairs of \\(${ar}\\,\\mu\\text{m}^2\\) sprout on \\(${bs}\\,\\mu\\text{m}^2\\) epidermis`,
      `epidermal patch \\(${bs}\\,\\mu\\text{m}^2\\) gains \\(${hr}\\) tubular hairs of \\(${ar}\\,\\mu\\text{m}^2\\)`,
      `root surface combines \\(${bs}\\,\\mu\\text{m}^2\\) base with \\(${hr}\\times${ar}\\,\\mu\\text{m}^2\\) hairs`,
    ];
    const aM = ['total absorptive area (um^2).', 'combined root area in um^2.', 'overall uptake surface (um^2).', 'total square micrometers of root epidermis.'];
    return {
      gE: gM[i % 4], gA: `الأساس \\(${bs}\\,\\mu\\text{m}^2\\) مع \\(${hr}\\) شعيرة تضيف \\(${ar}\\,\\mu\\text{m}^2\\) لكل منها`,
      aE: aM[(i + (i >> 2)) % 4], aA: 'مساحة الامتصاص الكلية بالميكرومتر المربع.',
      val, pyExpr: `${bs}+${hr}*${ar}`, alts: [hr * ar, bs + hr, val + 180, Math.max(50, val - 150)],
      solEn: `\\(${bs}+${hr}\\times${ar}=${val}\\,\\mu\\text{m}^2\\).`,
      solAr: `\\(${bs}+${hr}\\times${ar}=${val}\\,\\mu\\text{m}^2\\).`,
      hintsEn: ['Multiply hairs by hair area.', `Add base ${bs}.`, 'Keep units in μm².'],
      hintsAr: ['اضرب عدد الشعيرات بمساحتها.', `أضف الأساس ${bs}.`, 'الوحدة ميكرومتر مربع.'],
      fig: i === 1 ? () => ft(`Root (${e})`, `جذر (${a})`, ['Base', 'Hairs', 'Area', 'Total'], ['أساس', 'شعيرات', 'مساحة', 'مجموع'], [[`${bs}`, `${hr}`, `${ar}`, '?']], [[`${bs}`, `${hr}`, `${ar}`, '؟']])
        : i === 3 ? () => fb(`Root (${e})`, `جذر (${a})`, ['Base Area', 'Hairs'], ['أساس', 'شعيرات'], [bs, hr])
        : i === 5 ? () => fp(`Area (${e})`, `منحنى جذر (${a})`, [0, 200], [0, bs + 200 * ar], [`${bs}+${ar}*x`], [[50, bs + 50 * ar], [150, bs + 150 * ar]]) : undefined,
    };
  });

  const bEasy = mkB([
    ['b-casp', 1, 'How does the root Casparian strip prevent apoplastic mineral bypass?', 'كيف يمنع شريط كاسبار تسرب الأملاح عبر المسار الجداري؟', 'Forces solutes across living selective plasma membranes', 'يجبر الأملاح على عبور الغشاء البلازمي الانتقائي', [5, 7, 9], 'waxy suberin blocks walls so membranes screen ions', 'الشمع يسد الجدر لترشيح الأيونات غشائياً', 'Recall apoplast vs symplast barrier.', 'تذكر الحاجز الجداري.'],
    ['b-scl', 0, 'Which tissue gives dead lignified support in pear grit and hemp fibers?', 'أي نسيج ميت مغلظ باللجنين يدعم الألياف والثمار الصلبة؟', 'Sclerenchyma fibers and sclereids', 'النسيج الإسكلرنشيمي وأليافه', [0, 2, 4], 'thick lignified secondary walls persist after cell death', 'تبقى الجدر الملجننة الصلبة بعد موت الخلية', 'Contrast living collenchyma vs dead tissue.', 'فرّق عن الكولنشيمي الحي.'],
    ['b-tr-bar', 1, 'In the transpiration bar chart, why does dry wind triple water loss?', 'في مخطط الأعمدة للنتح، لماذا يضاعف الهواء الجاف المتحرك فقد الماء؟', 'Sweeps moist boundary layer steepening vapor gradient', 'يزيل الطبقة الرطبة ويزيد انحدار بخار الماء', [5, 6, 9], 'moving dry air accelerates stomatal diffusion', 'الهواء الجاف يسرع التبخر من الثغور', 'Compare humid vs dry wind bars.', 'قارن عمود الرطوبة والرياح.', fb('Transpiration Rate', 'معدل النتح', ['Humid', 'Control', 'Dry+Wind'], ['رطب', 'معتدل', 'جاف+رياح'], [2, 6, 15])],
    ['b-dfert', 5, 'What do both pollen sperm cells fuse with in double fertilization?', 'مع ماذا تندمج النطفتان الذكريتان في الإخصاب المزدوج؟', 'One with egg (2n zygote); one with 2 polar nuclei (3n)', 'إحداهما مع البيضة (2n) والأخرى مع القطبيتين (3n)', [25, 26, 27], 'coordinates diploid embryo with triploid endosperm', 'ينتج الجنين الثنائي والغذاء الثلاثي معاً', 'Count haploid nuclei in each union.', 'احسب مجموعات الكروموسومات.'],
    ['b-gird', 2, 'Why does girdling a trunk ring of bark starve roots before leaves?', 'لماذا يميت تقشير حلقة من اللحاء الجذور قبل اصفرار الأوراق؟', 'Severs outer phloem sugar flow while inner xylem lifts water', 'يقطع نقل السكر باللحاء مع استمرار الخشب برفع الماء', [6, 12, 13], 'bark contains phloem whereas woody xylem sits deeper', 'اللحاء خارجي والخشب بالعمق', 'Locate phloem inside bark.', 'حدد موقع اللحاء بالساق.'],
    ['b-darw', 3, 'In Darwin’s coleoptile test, foil-capping the tip blocked bending. Why?', 'في تجربة داروين، منع تغطية القمة بمعتم انحناء الساق. لماذا؟', 'The shoot tip detects light and sends a mobile signal down', 'القمة تستشعر الضوء وترسل إشارة نمو للأسفل', [15, 20, 24], 'auxin produced at apex migrates to shaded lower flank', 'الأكسين يتجه للجانب المظلل أسفل القمة', 'Separate sensor tip from bending zone.', 'ميّز موقع الاستشعار عن الاستطالة.'],
    ['b-st-k', 4, 'How does K+ import into guard cells open the central stomatal pore?', 'كيف يفتح دخول البوتاسيوم للخلايا الحارسة فتحة الثغر؟', 'Lowers Ψs drawing water osmotically to swell walls apart', 'يخفض الجهد المائي فيندفع الماء وتتقوس الجدران', [11, 13, 14], 'turgor expansion bows radial walls open', 'الامتلاء يقوّس الجدران للخارج', 'Link K+ uptake to osmotic swelling.', 'اربط البوتاسيوم بالامتلاء.'],
    ['b-venn-m', 0, 'In the Venn diagram, which traits lie solely in the Dicot circle?', 'في مخطط فن، أي سمات تقع حصرياً في دائرة ذوات الفلقتين؟', 'Two cotyledons, netted veins, ring bundles, taproot', 'فلقتان وتعرق شبكي وحزم حلقية وجذر وتدي', [1, 3, 4], 'dicots form ring bundles with cambium', 'ذوات الفلقتين ترتب حزمها في حلقة', 'Exclude parallel veins and scattered bundles.', 'استبعد الحزم المبعثرة.', fv('Monocot vs Dicot', 'فلقة وفلقتان', 'Monocot', 'فلقة', 'Dicot', 'فلقتان', 4, 4, 3)],
    ['b-aba', 3, 'Which hormone surges in drought to trigger K+ loss and close stomata?', 'أي هرمون يرتفع بالجفاف ليخرج البوتاسيوم ويغلق الثغور؟', 'Abscisic acid (ABA)', 'حمض الأبسيسيك \\(\\text{ABA}\\)', [15, 16, 17], 'drought ABA drops guard turgor to conserve water', 'يغلق الثغور لحفظ الماء ويفعل السكون', 'Match drought to closure signal.', 'اربط الجفاف بإغلاق الثغور.'],
    ['b-ethy', 3, 'Why does one ripe banana inside a closed bag ripen nearby green fruit?', 'لماذا تنضج موزة ناضجة في كيس مغلق الفاكهة الخضراء بجوارها؟', 'Emits gaseous ethylene hormone driving autocatalytic ripening', 'تطلق غاز الإيثيلين الهرموني المحفز للنضج', [16, 17, 18], 'ethylene is the sole volatile gaseous hormone', 'الإيثيلين هو الهرمون النباتي الغازي', 'Recall the gaseous ripening hormone.', 'تذكر الهرمون الغازي.'],
  ], C7, D7);

  const bMed = mkB([
    ['b-phot', 4, 'How does directional blue light bend a grass coleoptile toward light?', 'كيف يثني الضوء الأزرق الجانبي غمد الساق نحو الضوء؟', 'Auxin shifts to shaded side acidifying walls for faster growth', 'ينتقل الأكسين للظل محمضاً الجدر فتستطيل أسرع', [16, 20, 23], 'proton pumps activate expansins on dark flank', 'تمدد الجانب المظلل يميل الساق للضوء', 'Shaded side grows longer.', 'الجانب المظلل يستطيل أكثر.'],
    ['b-night', 4, 'In the photoperiod table, how does a 1-min midnight red flash affect short-day plants?', 'في جدول التأقت الضوئي، ما أثر ومضة حمراء لدقيقة بمنتصف الليل على نبات نهار قصير؟', 'Inhibits blooming because Pfr interrupts critical darkness', 'يمنع الإزهار لكسر الظلام المتصل الحرج', [21, 22, 24], 'short-day plants measure uninterrupted dark period', 'تقيس طول الليل غير المنقطع', 'Red 660 nm resets dark clock.', 'الأحمر يكسر الظلام المتصل.', ft('Photoperiod Table', 'جدول التأقت الضوئي', ['Darkness', 'Flash', 'Bloom'], ['الظلام', 'الوميض', 'الإزهار'], [['14h', 'None', 'Yes'], ['14h', 'Red', '?']], [['١٤س', 'لا', 'نعم'], ['١٤س', 'أحمر', '؟']])],
    ['b-phl-pie', 2, 'Refer to the phloem pie chart: what drives sucrose loading in companion cells?', 'وفق المخطط الدائري للحاء، ما الذي يدفع تحميل السكروز بالخلايا المرافقة؟', 'H+-sucrose symport powered by ATPase proton pumps', 'النقل المشترك بالبروتون المدفوع بمضخات الطاقة', [10, 12, 14], 'active proton gradient pulls sugar into sieve sap', 'تدرج البروتون يدخل السكروز نشطاً', 'Check the 85% sucrose wedge.', 'لاحظ قطاع السكروز 85%.', fpi('Phloem Solutes (%)', 'مكونات اللحاء', [{ label: 'Sucrose (85%)', value: 85 }, { label: 'Amino (10%)', value: 10 }, { label: 'Ions (5%)', value: 5 }], [{ label: 'سكروز (85%)', value: 85 }, { label: 'أحماض (10%)', value: 10 }, { label: 'أيونات (5%)', value: 5 }])],
    ['b-ga', 3, 'Which hormone triggers alpha-amylase starch digestion in germinating barley?', 'أي هرمون يحفز هضم النشا بإنزيم الأميليز أثناء إنبات الشعير؟', 'Gibberellins (GA)', 'الجبرلينات', [15, 17, 18], 'embryo GA activates aleurone hydrolytic enzymes', 'يحفز الإنزيمات الهاضمة لغلاف البذرة', 'Contrast GA vs ABA dormancy.', 'فرّق عن الأبسيسيك.'],
    ['b-prune', 3, 'Why does pinching off an apical shoot bud stimulate bushy side branches?', 'لماذا ينشط تقليم البرعم القمي تفرع البراعم الجانبية؟', 'Removes inhibitory auxin so root cytokinins release axillary buds', 'يزيل الأكسين المثبط فتطلق السيتوكينينات البراعم الجانبية', [15, 17, 18], 'higher cytokinin-to-auxin ratio triggers lateral growth', 'ارتفاع نسبة السيتوكينين يحفز التفرع', 'Balance auxin vs cytokinin.', 'وازن الأكسين والسيتوكينين.'],
    ['b-cohes', 1, 'What keeps 100-m redwood water columns unbroken under negative tension?', 'ما الذي يحفظ عمود الماء متصلاً بارتفاع ١٠٠ متر تحت شد سالب؟', 'H-bond cohesion among water molecules and xylem adhesion', 'التماسك الهيدروجيني للماء والتلاصق بجدر الخشب', [5, 6, 9], 'transpiration pull relies on unbroken H-bonded chains', 'التماسك والتلاصق يحفظان استمرار العمود', 'Link H-bonds to narrow xylem.', 'تذكر التماسك والتلاصق.'],
    ['b-gutt', 1, 'Why do strawberry leaf tips drip guttation water at cool humid dawn?', 'لماذا تقطر حواف أوراق الفراولة ماءً بالإدماع عند فجر رطب؟', 'Active root mineral pumping builds positive root pressure', 'ضخ الأملاح بالجذر يولّد ضغطاً جذرياً موجباً يدفع الماء', [6, 7, 9], 'nocturnal osmosis pushes xylem sap out hydathodes', 'الضغط الجذري الموجب يدفع الماء ليلاً', 'Contrast root pressure vs tension.', 'فرّق عن شد النتح النهاري.'],
    ['b-coll', 0, 'Which living ground tissue bends flexibly inside young growing stems?', 'أي نسيج حي ينثني بمرونة لدعم السيقان النامية؟', 'Collenchyma tissue', 'النسيج الكولنشيمي', [0, 2, 3], 'uneven pectin-cellulose primary walls stretch with growth', 'جدره الحية تتمدد مع نمو الساق', 'Living flexible vs dead sclerenchyma.', 'حي مرن بعكس الإسكلرنشيمي.'],
    ['b-wind-2w', 5, 'In the two-way pollination table, how do wind-pollinated flowers differ?', 'في جدول التلقيح الثنائي، بماذا تختلف الأزهار الملقّحة بالرياح؟', 'Lack petals and nectar while shedding clouds of dry light pollen', 'تخلو من البتلات والرحيق وتطلق لقاحاً جافاً خفيفاً غزيراً', [25, 27, 29], 'wind pollination replaces visual lures with pollen volume', 'التلقيح الهوائي يستغني عن الألوان بوفرة اللقاح', 'Compare petal and pollen columns.', 'قارن البتلات واللقاح.', ftw('Pollination Table', 'جدول التلقيح', 'Agent', 'الناقل', ['Wind', 'Insect'], ['رياح', 'حشرة'], ['Nectar', 'Pollen'], ['رحيق', 'لقاح'], [['None', 'Dry light'], ['Rich', 'Sticky']], [['لا', 'خفيف'], ['غني', 'لزج']])],
  ], C7, D7);

  const bHard = mkB([
    ['b-r-fr', 4, 'A short-day plant in 14-hr dark gets Red then Far-Red flashes. Does it flower?', 'نبات نهار قصير بظلام ١٤ ساعة تعرّض لأحمر ثم أحمر بعيد. هل يزهر؟', 'Yes, final Far-Red reverts Pfr to Pr restoring dark signal', 'نعم لأن الأحمر البعيد الأخير يعيد الفيتوكروم لحالته القاعدية', [20, 21, 22], 'only the final light flash determines Pr/Pfr state', 'الوميض الأخير وحده يحدد استقرار الصبغة', 'Check the LAST flash in sequence.', 'تتبّع آخر وميض.'],
    ['b-psi-nl', 1, 'On the Ψ number line (soil -100, root -250, leaf -650 kPa), why does water rise?', 'على خط الأعداد للجهد المائي (تربة -100، جذر -250، ورقة -650)، لماذا يصعد الماء؟', 'Water diffuses passively toward more negative Ψ in dry air', 'ينساب الماء سلبياً نحو الجهد الأكثر سالبية باتجاه الهواء الجاف', [5, 6, 9], 'continuous Ψ gradient drives passive xylem ascent', 'الانحدار التدريجي يقود الصعود بلا طاقة', 'Flows high Ψ to more negative Ψ.', 'من الأعلى للأدنى سالبية.', fnl('Plant Water Potential (kPa)', 'الجهد المائي النباتي', -800, 0, 200, [{ x: -100, label: 'Soil' }, { x: -250, label: 'Root' }, { x: -650, label: 'Leaf' }], [{ x: -100, label: 'تربة' }, { x: -250, label: 'جذر' }, { x: -650, label: 'ورقة' }])],
    ['b-cavit', 1, 'Why do wide angiosperm vessels cavitate more after winter freeze-thaw?', 'لماذا تتكهف أوعية الخشب الواسعة أكثر بعد التجمد والذوبان شتاءً؟', 'Dissolved air bubbles expand under tension, breaking water column', 'تتمدد فقاعات الهواء تحت الشد فتقطع عمود الماء', [5, 6, 9], 'embolism interrupts cohesion inside wide vessels', 'الفقاعة الهوائية تفصل تماسك العمود', 'Connect freeze bubbles to vessel width.', 'اربط الفقاعات باتساع الوعاء.'],
    ['b-pin', 3, 'How do basal PIN efflux carriers enforce downward polar auxin flow?', 'كيف تفرض نواقل \\(\\text{PIN}\\) القاعدية تدفق الأكسين للأسفل فقط؟', 'Allow anionic IAA- exit solely at the basal cell pole', 'تسمح بخروج أيونات الأكسين من القاعدة السفلية للخلية فقط', [15, 16, 19], 'chemiosmotic acid trapping locks directional flow', 'المصيدة الحمضية والنواقل القاعدية توجهانه للأسفل', 'Check basal membrane exit polarity.', 'لاحظ تموضع الناقل بالقاعدة.'],
    ['b-mega', 5, 'Which haploid ovule cell divides mitotically 3 times to form the embryo sac?', 'أي خلية أحادية بالبويضة تنقسم ٣ مرات متساوية لتكوين الكيس الجنيني؟', 'Surviving functional megaspore', 'البوغ الكبير الوظيفي المتبقي', [25, 28, 29], 'three mitoses produce 8 nuclei inside 7 embryo-sac cells', 'تنتج ٨ أنوية في سبع خلايا بالكيس', 'Distinguish microspore vs megaspore.', 'فرّق بين البوغ الصغير والكبير.'],
    ['b-stat', 4, 'Removing root-cap amyloplast statoliths disrupts which tropism?', 'حذف حبيبات النشا (الستاتوليث) من قلنسوة الجذر يعطل أي انتحاء؟', 'Positive downward root gravitropism', 'الانتحاء الأرضي الموجب للجذر نحو الأسفل', [20, 21, 22], 'settling starch grains trigger downward auxin asymmetry', 'ترسب الحبيبات يعيد توزيع الأكسين للانحناء', 'Amyloplasts act as gravity sensors.', 'الحبيبات مجسات للجاذبية.'],
    ['b-s-gene', 5, 'In the self-incompatibility table, why is S1 pollen blocked on an S1S2 stigma?', 'في جدول عدم التوافق الذاتي، لماذا يتوقف لقاح \\(S_1\\) على ميسم \\(S_1S_2\\)؟', 'Prevents selfing and inbreeding depression by forcing outcrossing', 'يمنع التلقيح الذاتي وتدهور السلالة ويفرض الخلطي', [25, 26, 28], 'style RNases arrest matching self-pollen tubes', 'يضمن التنوع الوراثي بالتهجين الخلطي', 'Match S1 pollen to S1 stigma.', 'تذكر رفض الأليل المطابق.', ft('S-Allele Table', 'جدول عدم التوافق', ['Pollen', 'Stigma', 'Growth'], ['اللقاح', 'الميسم', 'النمو'], [['S1', 'S1S2', 'Stop'], ['S3', 'S1S2', '?']], [['S1', 'S1S2', 'يتوقف'], ['S3', 'S1S2', '؟']])],
    ['b-phl-gr', 2, 'In the phloem graph, why does higher source sucrose speed sap flow?', 'في منحنى اللحاء بالرسم البياني، لماذا يسرّع زيادة السكروز بالمصدر تدفق العصارة؟', 'Lowers Ψs pulling xylem water in and raising turgor pressure', 'يخفض الجهد المائي فيسحب ماء الخشب ويرفع ضغط الدفع', [10, 12, 13], 'Munch pressure flow drives sap toward low-pressure sinks', 'الضغط الأسموزي يدفع العصارة للمصب', 'Link source solute to ΔΨp push.', 'اربط السكروز بارتفاع الضغط.', fp('Phloem Velocity Curve', 'منحنى سرعة اللحاء', [0, 10], [0, 35], ['3.2*x'], [[2, 6.4], [8, 25.6]])],
    ['b-cam', 4, 'Why do desert CAM plants open stomata strictly at night for malate storage?', 'لماذا تفتح النباتات الصحراوية \\(\\text{CAM}\\) ثغورها ليلاً فقط لتخزين الماليت؟', 'Slashes daytime water loss while supplying CO2 when stomata shut', 'يقلل فقد الماء نهاراً مع توفير الغاز لحلقة كالفن نهاراً', [16, 18, 19], 'temporal separation avoids hot midday transpiration', 'الفصل الزمني يحفظ الماء من حر الصحراء', 'Think nocturnal CO2 fixation.', 'تذكر التثبيت الليلي للغاز.'],
  ], C7, D7);

  const cE = [
    ['Leaf Parenchyma', 'الخلية البرنشيمية', 'Performs photosynthesis, storage, and wound repair', 'تنفذ البناء الضوئي والتخزين والترميم', 'thin primary wall with central vacuole', 'جدار أولي رقيق وفجوة كبيرة', 1, 2, 3, 0, 3, 1],
    ['Stem Collenchyma', 'النسيج الكولنشيمي', 'Supports growing stems and petioles flexibly', 'يدعم السيقان النامية بمرونة حية', 'living cells with thick pectin corners', 'خلايا حية بزوايا بكتينية سميكة', 2, 3, 4, 0, 1, 2],
    ['Lignified Sclerenchyma', 'النسيج الإسكلرنشيمي', 'Provides rigid armor via dead lignified walls', 'يمنح صلابة قصوى بجدر ملجننة ميتة', 'secondary walls fortified with lignin', 'جدر ثانوية مقواة باللجنين', 0, 1, 4, 0, 1, 0],
    ['Apical Meristem', 'القمة المولدة', 'Drives vertical primary elongation of shoots/roots', 'تقود الاستطالة الأولية للسيقان والجذور', 'undifferentiated dividing tip dome', 'خلايا غير متمايزة نشطة الانقسام', 1, 3, 4, 0, 0, 4],
    ['Lateral Cambium', 'الكامبيوم الجانبي', 'Generates secondary woody girth in dicots', 'يولّد النمو السمكي الخشبي بالفلقتين', 'cylindrical vascular and cork meristems', 'حلقات مولدة للخشب واللحاء الثانويين', 0, 2, 3, 0, 1, 3],
    ['Leaf Cuticle', 'الكيوتيكل الشمعي', 'Limits water evaporation across outer epidermis', 'يحد تبخر الماء عبر البشرة الخارجية', 'hydrophobic waxy cutin surface film', 'طبقة شمعية كارهة للماء', 5, 7, 9, 0, 3, 11],
    ['Root Hair Zone', 'الشعيرة الجذرية', 'Expands root surface vastly for ion/water uptake', 'تضاعف سطح الجذر لامتصاص الماء والأملاح', 'tubular outgrowth of root epidermis', 'امتداد أنبوبي لبشرة الجذر', 6, 8, 9, 0, 2, 5],
    ['Xylem Tracheid', 'قصيبة الخشب', 'Lifts water through tapered dead lignified pits', 'تنقل الماء عبر نقر قصيبات ميتة', 'spindle-shaped conduit in all vasculars', 'أنبوب مغزلي بكل الوعائيات', 0, 6, 9, 1, 5, 8],
    ['Xylem Vessel', 'وعاء الخشب', 'Moves bulk water rapidly via open end-plates', 'ينقل الماء بغزارة عبر صفائح مفتوحة', 'wide stacked tubes in angiosperms', 'أنابيب عريضة مفتوحة بالزهريات', 0, 6, 9, 1, 5, 7],
    ['Sieve-Tube Element', 'الأنبوبة الغربالية', 'Translocates phloem sucrose sap via porous plates', 'تنقل عصارة السكروز عبر صفائح مثقبة', 'living conduit lacking nucleus and vacuole', 'خلية حية بلا نواة تنقل الغذاء', 11, 13, 14, 2, 6, 10],
    ['Companion Cell', 'الخلية المرافقة', 'Loads sucrose and supports adjacent sieve tube', 'تحمل السكروز وتدعم الأنبوبة الغربالية', 'nucleated sister linked by plasmodesmata', 'خلية بنواة متصلة بالأنبوبة الغربالية', 11, 12, 13, 2, 6, 9],
    ['Guard Cell Pair', 'الخلايا الحارسة', 'Opens/closes stomatal pore via osmotic K+ shifts', 'تتحكم بفتح الثغر بتغير البوتاسيوم والامتلاء', 'kidney-shaped chloroplast epidermal pair', 'خلية كلويّة خضراء تحيط بالثغر', 11, 13, 14, 1, 4, 12],
    ['Stomatal Pore', 'فتحة الثغر', 'Balances CO2 entry against transpirational water loss', 'توازن دخول الغاز مقابل فقد الماء بالنتح', 'adjustable epidermal gas-exchange opening', 'فتحة غازية منظمة ببشرة الورقة', 6, 8, 9, 1, 4, 11],
    ['Bark Lenticel Pore', 'العديسة الخشبية', 'Permits O2 diffusion through woody cork bark', 'تسمح بعبور الأكسجين عبر القلف الخشبي', 'spongy raised opening in periderm', 'فتحة إسفنجية تخترق الفلين', 5, 7, 9, 1, 1, 12],
    ['Auxin IAA Hormone', 'هرمون الأكسين', 'Drives phototropism, apical dominance, and rooting', 'يقود الانتحاء والسيادة القمية والتجذير', 'made in shoot tips and moves basipetally', 'يصنع بالقمة وينزل للأسفل', 15, 16, 19, 3, 0, 16],
    ['Gibberellin GA', 'هرمون الجبرلين', 'Breaks seed dormancy and bolts stems rapidly', 'يكسر السكون ويطيل السلاميات بسرعة', 'triggers embryo amylase synthesis', 'ينشط هضم النشا بالإنبات', 15, 17, 19, 3, 11, 17],
    ['Root Cytokinin', 'هرمون السيتوكينين', 'Stimulates mitosis and delays leaf senescence', 'يحفز الانقسام ويؤخر اصفرار الأوراق', 'root-made hormone rising in xylem', 'يصنع بالجذر ويصعد بالخشب', 16, 17, 19, 3, 0, 14],
    ['Abscisic Acid ABA', 'حمض الأبسيسيك', 'Enforces seed dormancy and closes drought stomata', 'يفرض السكون ويغلق الثغور بالجفاف', 'antagonizes gibberellin during winter', 'يعاكس الجبرلين وقت الجفاف', 16, 18, 19, 3, 4, 15],
    ['Ripening Ethylene', 'غاز الإيثيلين', 'Ripens fruit and triggers autumn leaf abscission', 'ينضج الثمار ويسقط الأوراق خريفاً', 'volatile two-carbon gaseous signal', 'هرمون غازي ينشط تليين الثمار', 16, 17, 18, 3, 3, 16],
    ['Shoot Phototropism', 'الانتحاء الضوئي', 'Bends growing stems toward directional blue light', 'يثني السيقان النامية نحو الضوء الأزرق', 'auxin shifts onto shaded coleoptile side', 'هجرة الأكسين للجانب المظلل', 20, 21, 24, 4, 7, 20],
    ['Root Gravitropism', 'الانتحاء الأرضي', 'Steers roots downward and shoots upward', 'يوجه الجذر للأسفل والساق للأعلى', 'sensed by dense root-cap statoliths', 'تستشعره حبيبات النشا بالقلنسوة', 20, 23, 24, 4, 2, 19],
    ['Tendril Thigmotropism', 'الانتحاء اللمسي', 'Coils climbing tendrils around physical supports', 'يلف محاليق المتسلقات حول الدعامات', 'differential growth on solid contact', 'نمو تفاضلي بالملامسة الميكانيكية', 20, 22, 23, 4, 0, 19],
    ['Sepal Calyx', 'كأس السبلات', 'Shields unopened floral buds before bloom', 'يحمي البرعم الزهري قبل تفتحه', 'outermost green protective whorl', 'المحيط الخارجي الأخضر بالزهرة', 25, 26, 29, 5, 9, 23],
    ['Petal Corolla', 'تاج البتلات', 'Attracts pollinators via color and nectar guides', 'يجذب الملقحات بألوانه وعلامات الرحيق', 'showy sterile floral whorl', 'المحيط الزهري الملون الجاذب', 25, 27, 29, 5, 9, 22],
    ['Stamen Anther', 'متك السداة', 'Produces haploid microspores forming pollen', 'ينتج الأبواغ الصغيرة لحبوب اللقاح', 'male sporangium atop filament', 'العضو الذكري المنتج للقاح', 26, 27, 29, 5, 9, 25],
    ['Carpel Pistil', 'الكربلة الأنثوية', 'Houses ovules inside ovary maturing to fruit', 'تحوي البويضات داخل مبيض ينضج لثمرة', 'stigma, style, and basal ovary', 'تضم الميسم والقلم والمبيض', 25, 27, 28, 5, 10, 24],
    ['Carpel Stigma', 'سطح الميسم', 'Captures pollen and initiates tube hydration', 'يلتقط اللقاح ويحفز إنبات الأنبوبة', 'receptive sticky or feathery carpel tip', 'طرف الكربلة المستقبل للقاح', 25, 26, 28, 5, 10, 24],
    ['Triploid Endosperm', 'نسيج الإندوسبيرم', 'Nourishes developing embryo inside seed', 'يغذي الجنين النامي داخل البذرة', 'triploid 3n storage tissue', 'نسيج ثلاثي الصبغيات مغذٍ', 25, 26, 29, 5, 10, 25],
  ];

  const cM = [
    ['Vascular Cambium', 'الكامبيوم الوعائي', 'Adds inner secondary wood and outer phloem', 'يضيف خشباً داخلياً ولحاءً خارجياً', 'thickens dicot woody trunks annually', 'يزيد سمك الساق الخشبي سنوياً', 1, 2, 4, 0, 1, 29],
    ['Cork Cambium', 'الكامبيوم الفليني', 'Replaces epidermis with waterproof bark', 'يستبدل البشرة بقلف فليني عازل', 'produces suberized outer periderm', 'يبني القشرة الواقية الخارجية', 0, 2, 3, 0, 1, 28],
    ['Monocot Stem', 'ساق ذات الفلقة', 'Scatters closed bundles without cambium', 'تتبعثر حزمه دون كامبيوم وعائي', 'typical of palms, grasses, and corn', 'سمة النخيل والذرة والنجيليات', 0, 1, 4, 0, 1, 31],
    ['Dicot Stem Ring', 'ساق ذات الفلقتين', 'Arranges bundles in a ring framing pith', 'ترتب حزمه في حلقة حول النخاع', 'separates cortex via cambium cylinder', 'تفصل القشرة باسطوانة الكامبيوم', 0, 2, 3, 0, 1, 30],
    ['Casparian Strip', 'شريط كاسبار', 'Blocks apoplast forcing membrane ion control', 'يسد الجدر لفرض الرقابة الغشائية', 'waxy suberin belt in endodermis', 'حزام شمعي بالبشرة الداخلية', 5, 7, 9, 1, 2, 57],
    ['Root Pressure', 'الضغط الجذري', 'Pushes sap up at night causing guttation', 'يدفع العصارة ليلاً مسبباً الإدماع', 'active root stele mineral loading', 'ينتج عن ضخ الأملاح بالاسطوانة', 6, 8, 9, 1, 2, 34],
    ['Cohesion-Tension Pull', 'التماسك والشد', 'Pulls water columns up tall trees via transpiration', 'يسحب عمود الماء لقمة الشجرة بالنتح', 'powered by solar leaf evaporation', 'تغذيه طاقة الشمس بالتبخر', 5, 7, 8, 1, 5, 33],
    ['Mesophyll Evaporation', 'تبخر النسيج الوسطي', 'Creates negative meniscus tension driving xylem', 'يولّد شد السطح السالب الساحب للماء', 'occurs across wet spongy cell walls', 'يحدث عبر جدر الخلايا الرطبة', 5, 6, 9, 1, 3, 34],
    ['Source-Sink Flow', 'تدفق المصدر للمصب', 'Pushes phloem sap from leaves to sinks', 'يحرك العصارة من الورقة نحو المصب', 'reverses when tubers sprout in spring', 'ينعكس ربيعاً عند إنبات الدرنات', 11, 12, 14, 2, 6, 6],
    ['K+ Stomatal Gate', 'بوابات البوتاسيوم', 'Swells guard cells osmotically to open pore', 'تنفخ الخلية الحارسة لفتح الثغر', 'paired with chloride and malate uptake', 'تقترن بدخول الكلور والماليت', 11, 13, 14, 1, 4, 38],
    ['Proton Dawn Pump', 'مضخة الفجر', 'Hyperpolarizes guard cells via ATP for K+ entry', 'تستقطب الحارسة بالطاقة لإدخال البوتاسيوم', 'triggered by blue dawn photoreceptors', 'تنشط بمستقبلات الضوء الأزرق', 11, 12, 13, 1, 4, 37],
    ['Wall Expansin Enzyme', 'إنزيم الإكسبانسين', 'Loosens acidic walls for auxin elongation', 'يرخي الجدر الحمضية للتمدد بالأكسين', 'active below wall pH 4.5', 'ينشط عند تحمّض الجدار الخلوي', 15, 16, 17, 3, 7, 42],
    ['Apical Dominance', 'السيادة القمية', 'Suppresses side buds via downward apical auxin', 'تكبح البراعم الجانبية بأكسين القمة', 'lifted immediately by tip pruning', 'تزول فور تقليم القمة النامية', 15, 16, 19, 3, 0, 39],
    ['Triple Response', 'الاستجابة الثلاثية', 'Slows height, thickens stem, bends horizontally', 'تقصر وتغلظ الساق وتحنيها أفقياً', 'ethylene survival around soil stones', 'تساعد البادرة على تجاوز الحجارة', 16, 17, 19, 3, 0, 44],
    ['Rosette Stem Bolting', 'استطالة الساق', 'Elongates rosette stems rapidly under GA', 'تطيل السلاميات سريعاً بتحفيز الجبرلين', 'rescues dwarf plants before flowering', 'تعالج التقزم وتدفع الإزهار', 15, 17, 18, 3, 0, 43],
    ['Seed Alpha-Amylase', 'أميليز البذور', 'Breaks endosperm starch into maltose sugar', 'يحلل نشا البذرة إلى سكر مالتوز', 'induced in aleurone by gibberellin', 'يحفزه الجبرلين بطبقة الأليرون', 15, 16, 19, 3, 11, 45],
    ['Climacteric Fruit Surge', 'قفزة النضج', 'Amplifies respiration and ethylene in ripening', 'تضاعف التنفس والإيثيلين لنضج الثمرة', 'positive feedback in apples and bananas', 'تغذية موجبة بالتفاح والموز', 16, 17, 19, 3, 11, 46],
    ['Petiole Abscission Zone', 'منطقة الانفصال', 'Cleaves petiole layer to shed autumn leaves', 'تفكك الصفيحة الوسطى لإسقاط الأوراق', 'triggered as auxin drops and ethylene rises', 'تنشط بهبوط الأكسين وارتفاع الإيثيلين', 16, 17, 18, 3, 1, 41],
    ['Phytochrome Pr Form', 'الفيتوكروم القاعدي', 'Absorbs 660 nm red light switching to Pfr', 'يمتص الأحمر ليتحول للصورة النشطة', 'accumulates during uninterrupted night', 'يتراكم تدريجياً أثناء الليل', 20, 21, 24, 4, 8, 47],
    ['Phytochrome Pfr Form', 'الفيتوكروم النشط', 'Triggers flowering clock and photomorphogenesis', 'ينشط التشكّل الضوئي وساعة الليل', 'absorbs 730 nm far-red returning to Pr', 'يمتص الأحمر البعيد ليعود للقاعدي', 20, 21, 22, 4, 8, 46],
    ['Short-Day Plant', 'نبات النهار القصير', 'Blooms when unbroken dark exceeds threshold', 'يزهر عند تجاوز الظلام المتصل للعتبة', 'blocked by midnight red light flash', 'يثبطه وميض أحمر منتصف الليل', 20, 22, 24, 4, 8, 49],
    ['Long-Day Plant', 'نبات النهار الطويل', 'Blooms when unbroken night stays short', 'يزهر عندما يقصر الليل دون العتبة', 'induced early by midnight red flash', 'يحفزه كسر الظلام بومضة حمراء', 20, 22, 23, 4, 8, 48],
    ['Day-Neutral Plant', 'نبات محايد ضوئياً', 'Flowers at maturity regardless of night length', 'يزهر باكتمال نموه دون تأثر بالليل', 'seen in tomatoes and dandelions', 'يظهر في الطماطم والهندباء', 20, 21, 22, 4, 8, 48],
    ['Microspore Meiosis', 'انقسام اللقاح', 'Produces four haploid pollen precursor cells', 'يكوّن أربعة أبواغ صغيرة بالمتك', 'meiosis inside anther pollen sacs', 'انقسام منصف داخل أكياس المتك', 25, 28, 29, 5, 9, 52],
    ['Megaspore Mitosis', 'انقسام البويضة', 'Builds 8-nucleate embryo sac via 3 mitoses', 'يبني الكيس الجنيني بثلاثة انقسامات', 'single surviving haploid ovule cell', 'الخلية الأحادية الباقية بالبويضة', 25, 26, 29, 5, 10, 51],
    ['Generative Pollen Cell', 'النواة المولدة', 'Divides mitotically into twin sperm cells', 'تنقسم متساوياً لنطفتين ذكريتين', 'travels down growing pollen tube', 'تسير داخل أنبوبة اللقاح النامية', 25, 27, 29, 5, 9, 54],
    ['Pollen Tube Guide', 'أنبوبة اللقاح', 'Grows down style toward ovule micropyle', 'تمتد عبر القلم نحو نقير البويضة', 'guided by synergid chemical cues', 'تتبع إشارات كيميائية بالبويضة', 25, 26, 28, 5, 10, 53],
    ['Double Fertilization', 'الإخصاب المزدوج', 'Forms 2n embryo plus 3n endosperm together', 'يكوّن الجنين الثنائي والإندوسبيرم الثلاثي', 'defining trait of flowering angiosperms', 'السمة المميزة لمغطاة البذور', 25, 26, 27, 5, 10, 27],
  ];

  const cH = [
    ['Sclereid Stone Cell', 'الخلية الحجرية', 'Hardens seed coats via branched thick walls', 'تقسّي أغلفة البذور بجدر متفرعة سميكة', 'isodiametric dead lignified stone cell', 'خلية صخرية ميتة صلبة', 1, 2, 3, 0, 11, 2],
    ['Vessel Perforation Plate', 'صفيحة الوعاء', 'Minimizes resistance in stacked xylem vessels', 'تقلل المقاومة بين أوعية الخشب', 'open end-wall absent in tracheids', 'فتحة طرفية تغيب في القصيبات', 0, 5, 9, 1, 5, 7],
    ['Bordered Pit Valve', 'النقرة المحددة', 'Seals embolism gas inside damaged tracheids', 'تعزل فقاعات الهواء داخل القصيبة المصابة', 'torus acts as pressure safety valve', 'تعمل كصمام أمان ضد التكهف', 5, 7, 9, 1, 5, 58],
    ['Xylem Cavitation', 'التكهف الوعائي', 'Breaks tension column via vapor/air embolism', 'يقطع عمود الماء بتشكل فقاعة غاز', 'induced by freeze-thaw or acute drought', 'ينجم عن التجمد أو الجفاف الشديد', 5, 6, 8, 1, 5, 57],
    ['Poiseuille Flux Law', 'قانون بوازوي', 'Multiplies conductance 16× per doubled radius', 'يضاعف التدفق ١٦ مرة بتضاعف القطر', 'explains wide angiosperm vessel speed', 'يفسر سرعة الأوعية الواسعة', 5, 6, 9, 1, 5, 7],
    ['Apoplast Wall Route', 'المسار الجداري', 'Moves water quickly through cellulose walls', 'يمرر الماء عبر جدر السيليلوز والمسافات', 'halted at endodermis Casparian strip', 'يوقفه شريط كاسبار بالبشرة الداخلية', 5, 7, 9, 1, 2, 62],
    ['Symplast Cytosol Route', 'المسار السيتوبلازمي', 'Routes water cell-to-cell via plasmodesmata', 'ينقل الماء عبر الروابط البلازمية الحية', 'continuous cytosolic tissue continuum', 'مسار سيتوبلازمي متصل بين الخلايا', 6, 7, 9, 1, 2, 61],
    ['Root Epidermal Aquaporin', 'أكوابورين الجذر', 'Speeds membrane water entry at peak sun', 'يسرّع دخول الماء غشائياً وقت الذروة', 'gates shut during flooded root hypoxia', 'ينغلق عند غرق التربة ونقص الأكسجين', 5, 6, 9, 1, 2, 60],
    ['Munch Pressure Flow', 'نموذج التدفق بالضغط', 'Drives phloem sap from high-turgor source', 'يدفع عصارة اللحاء من المصدر عالي الامتلاء', 'pairs active loading with passive osmosis', 'يربط التحميل النشط بالأسموزية', 10, 12, 13, 2, 6, 65],
    ['Sucrose H+ Symport', 'الناقل المشترك للسكروز', 'Imports sugar into companion cells via H+ flow', 'يدخل السكروز للخلية المرافقة مع البروتون', 'coupled to H+-ATPase proton gradient', 'يعتمد على مضخات البروتون النشطة', 10, 12, 13, 2, 6, 64],
    ['Sieve Callose Plug', 'سدادات الكالوز', 'Seals injured sieve plates stopping sap loss', 'تسد الصفائح المصابة لمنع نزف العصارة', 'triggered rapidly by insect phloem piercing', 'تنطلق سريعاً عند وخز الحشرات', 10, 11, 12, 2, 6, 63],
    ['Guard Radial Micelles', 'الألياف الشعاعية', 'Bows turgid guard cells outward to open pore', 'تجبر الحارسة الممتلئة على التقوس للخارج', 'inelastic radial cellulose wall hoops', 'حلقات سيليلوز شعاعية غير مرنة', 11, 13, 14, 1, 4, 38],
    ['Circadian Stomatal Clock', 'الساعة اليومية', 'Anticipates dawn stomatal opening internally', 'تهيئ فتح الثغور فجراً بساعة داخلية', 'cycles autonomously in constant dim light', 'تستمر دوريتها في الظروف الثابتة', 11, 12, 13, 4, 4, 67],
    ['Stem Acid Growth', 'نمو التحمّض', 'Loosens wall cross-links via auxin-pumped H+', 'يفكك روابط الجدار بتحفيز البروتونات بالأكسين', 'drives rapid turgor cell elongation', 'يتيح التمدد الطولي بضغط الامتلاء', 16, 18, 19, 3, 7, 70],
    ['Basal PIN Efflux', 'نواقل الأكسين القاعدية \\(\\text{PIN}\\)', 'Directs IAA downward via basal membrane carriers', 'توجه الأكسين للأسفل باقتصارها على القاعدة', 'reorients rapidly during root bending', 'تتبدل سريعاً عند ميلان الجذر', 15, 16, 17, 3, 0, 69],
    ['Cytokinin-Auxin Ratio', 'نسبة الهرمونين', 'Steers callus into roots or shoots in culture', 'تحدد تمايز الزراعة لجذور أو سيقان', 'classic Skoog-Miller morphogenesis balance', 'قاعدة التوازن الهرموني في الزراعة', 15, 16, 19, 3, 0, 16],
    ['Drought ABA Cascade', 'شلال الأبسيسيك', 'Opens guard K+ efflux to drop turgor rapidly', 'يفتح خروج البوتاسيوم لإرخاء الثغر سريعاً', 'prevents wilting via cytosolic Ca2+ wave', 'يمنع الذبول بموجة كالسيوم', 11, 15, 18, 3, 4, 17],
    ['Night-Break Reversal', 'كسر الظلام', 'Final flash in R/FR sequence sets flowering', 'آخر وميض بالتسلسل يحدد استجابة الإزهار', 'confirms reversible phytochrome switching', 'يثبت عكوسية تحول الصبغة', 20, 21, 24, 4, 8, 49],
    ['Florigen FT Protein', 'بروتين الفلوريجين', 'Travels from leaves via phloem to shoot apex', 'ينتقل عبر اللحاء من الورقة لقمة الساق', 'switches vegetative bud into flower meristem', 'يحول البرعم الخضري لزهري', 20, 22, 23, 4, 6, 73],
    ['Winter Vernalization', 'الارتباع البارد', 'Requires prolonged winter chill before bloom', 'يتطلب برودة شتوية ممتدة لبدء الإزهار', 'epigenetically silences floral repressors', 'يزيل كبح جينات الإزهار بالبرد', 20, 22, 23, 4, 0, 74],
    ['Root Statolith', 'حبيبات الستاتوليث', 'Sediments starch grains to steer root auxin', 'يرسّب حبيبات النشا لتوجيه الأكسين بالجذر', 'inhibits lower root flank elongation', 'يثبط استطالة الأسفل فينحني لأسفل', 20, 21, 22, 4, 2, 20],
    ['Nastic Leaflet Fold', 'الحركة اللمسية', 'Folds Mimosa leaves via sudden K+ water drop', 'يطوي أوراق المستحية بطرد البوتاسيوم والماء', 'directionless rapid turgor collapse', 'حركة ارتخاء غير متجهة باللمس', 20, 21, 22, 4, 4, 21],
    ['Salicylic Acid SAR', 'حمض الساليسيليك', 'Activates systemic resistance across leaves', 'ينشط المقاومة الجهازية بباقي الأوراق', 'alerts distant shoots after pathogen hit', 'ينذر الفروع السليمة بعد الإصابة', 15, 16, 18, 3, 3, 78],
    ['Jasmonate Herbivore Signal', 'إشارة الجاسمونيت', 'Induces protease inhibitors against herbivores', 'يحفز مثبطات الهضم ضد آكلات العشب', 'airborne methyl ester warns neighboring plants', 'إشارة طيارة تنذر النباتات المجاورة', 15, 16, 17, 3, 3, 77],
    ['S-Allele Rejection', 'رفض الأليل الذاتي', 'Arrests identical S-allele pollen on stigma', 'يوقف لقاح الأليل المماثل على الميسم', 'enforces outcrossing genetic diversity', 'يفرض التلقيح الخلطي المتنوع', 25, 26, 28, 5, 10, 52],
    ['Reduced Gametophyte', 'الطور المشيجي', 'Reduced to pollen and embryo sac in flowers', 'مختزل في حبة اللقاح والكيس الجنيني', 'nourished by dominant 2n sporophyte', 'يعتمد على الطور البوغي السائد', 25, 26, 29, 5, 10, 27],
    ['Seedless Parthenocarpy', 'الإثمار البكري', 'Forms seedless fruit without ovule fertilization', 'يكوّن ثمرة بلا بذور دون إخصاب', 'induced by spraying auxin or GA', 'يحفز برش الأكسين أو الجبرلين', 25, 26, 28, 5, 11, 25],
    ['Mangrove Vivipary', 'الإنبات الحي', 'Sprouts seed on parent tree in saline tides', 'تنبت البذرة على الأم في بيئة المد', 'buoyant mangrove seedling adaptation', 'تكيف لنباتات الشورى الساحلية', 25, 26, 27, 5, 11, 79],
  ];

  const [cEasy, cMed, cHard] = expCat('e2b-ch7-', [cE, cM, cH], C7, M7, D7);
  return assembleChapter160(EST2BIO_DOMAINS, 'est2bio-plant-form-function', {
    qEasy: [...qE1, ...qE2], qMed: [...qM1, ...qM2], qHard: [...qH1, ...qH2],
    bEasy, bMed, bHard, cEasy, cMed, cHard,
  }, 7);
}

module.exports = { buildEst2BioCh6, buildEst2BioCh7 };
