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
  (s, g, a) => `Consult the field table for ${s}: ${g}. Find ${a}`,
  (s, g, a) => `Surveys of ${s} record ${g}; calculate ${a}`,
  (s, g, a) => `Look at the bar chart for ${s} where ${g}. Determine ${a}`,
  (s, g, a) => `Field sampling in ${s} shows ${g}. Evaluate ${a}`,
  (s, g, a) => `The trend curve on the graph for ${s} plots ${g}. Solve for ${a}`,
  (s, g, a) => `Transect logs in ${s} confirm ${g}; obtain ${a}`,
  (s, g, a) => `Given ${g} across ${s}, report ${a}`,
];
const QF_A = [
  (s, g, a) => `في ${s}، ${g}. احسب ${a}`,
  (s, g, a) => `راجع الجدول البيئي لعينة ${s}: ${g}. أوجد ${a}`,
  (s, g, a) => `يسجل رصد ${s} أن ${g}؛ احسب ${a}`,
  (s, g, a) => `انظر مخطط الأعمدة لعينة ${s} حيث ${g}. حدد ${a}`,
  (s, g, a) => `أثناء مسح ${s}، ${g}. قدّر ${a}`,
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
    hintsEn: [h1E, `Review ${C[ci][0].toLowerCase()} rules.`, 'Rule out opposite processes.'],
    hintsAr: [h1A, `راجع مبادئ ${C[ci][1]}.`, 'استبعد العمليات المعاكسة.'],
    ...(fig || {}),
  }));
}

function buildEst2BioCh8() {
  const C8 = [
    ['Population Ecology', 'نمو الجماعات'], ['Community Ecology', 'العلاقات الحيوية'],
    ['Trophic Energetics', 'الأهرامات الغذائية'], ['Biogeochemical Cycles', 'الدورات الحيوية'],
    ['Terrestrial Biomes', 'المناطق الحيوية'], ['Animal Ethology', 'سلوك الحيوان'],
  ];
  const M8 = [
    ['Logistic Growth Curve', 'منحنى النمو اللوجستي'], ['Rocky Intertidal Niche', 'الحيز الصخري المدّي'],
    ['Trophic Biomass Pyramid', 'الهرم الغذائي'], ['Root Nitrogen Soil', 'تربة الجذور'],
    ['Coastal Estuary Biome', 'بيئة المصب الساحلي'], ['Boreal Taiga Forest', 'غابة التايجا'],
    ['Tropical Rain Canopy', 'المظلة الاستوائية'], ['Innate Reflex Circuit', 'السلوك الفطري'],
    ['Conditioning Behavior Lab', 'التعلم الشرطي'], ['Kin Colony Nest', 'مستعمرة القرابة'],
    ['Successional Old Field', 'الحقل المتعاقب'], ['Arid Desert Biome', 'البيئة الصحراوية'],
  ];
  const D8 = [
    ['Grows forever past K', 'ينمو للأبد فوق السعة'], ['Peaks growth rate at K', 'تبلغ الذروة عند السعة'],
    ['Keeps constant age death', 'يبقي النفوق ثابتاً بكل الأعمار'], ['Depends solely on winter frost', 'يعتمد على الصقيع وحده'],
    ['Doubles lifespan in crowding', 'يضاعف العمر بالازدحام'], ['Coexists in identical niches', 'يتعايش بحيزين متطابقين'],
    ['Raises diversity if keystone dies', 'يزيد التنوع بغياب المفتاحي'], ['Boosts host fitness as parasite', 'يرفع صلاحية العائل بالتطفل'],
    ['Warns via cryptic camouflage', 'يحذر بالتمويه اللوني الخفي'], ['Halts rock soil formation', 'يوقف تكوّن التربة الصخرية'],
    ['Transfers 90% energy upward', 'ينقل ٩٠٪ للأعلى'], ['Recycles energy endlessly', 'يدور الطاقة بلا فقد'],
    ['Equals GPP plus respiration', 'يساوي الكلية زائد التنفس'], ['Dilutes toxins in apex predators', 'يخفف السموم بالقمي'],
    ['Removes mineral decomposers', 'يزيل المحللات من التربة'], ['Turns nitrate to gas for roots', 'يحول النترات لغاز للجذر'],
    ['Fixes N2 without bacteria', 'يثبت النيتروجين بلا بكتيريا'], ['Releases P mainly as gas', 'يطلق الفوسفور كغاز جوي'],
    ['Raises lake O2 during decay', 'يرفع أكسجين الماء بالتعفن'], ['Stores most C in ozone', 'يخزن الكربون بالأوزون'],
    ['Keeps deep humus in tropics', 'يحفظ دبالاً عميقاً بالاستوائي'], ['Lacks permafrost in tundra', 'يخلو من التربة المتجمدة'],
    ['Grows palms in taiga winter', 'ينمو النخيل شتاءً بالتايجا'], ['Stops savanna fire cycles', 'يمنع حرائق السافانا'],
    ['Keeps estuary salt constant', 'يبقي ملوحة المصب ثابتة'], ['Needs trial-and-error at birth', 'يتطلب تدريباً بالولادة'],
    ['Reverses imprinting in adults', 'يعكس التطبع بالبلوغ'], ['Links lever press to bell only', 'يربط الرافعة بجرس سلبي'],
    ['Lowers inclusive kin fitness', 'يخفض الصلاحية بدعم الأقارب'], ['Halts FAP if egg shifts', 'يوقف النمط الثابت بإبعاد البيضة'],
  ];

  const qE1 = mkQ('npp', [
    ['kelp forest', 'غابة عشب بحري', 2400, 950], ['coral reef', 'شعاب مرجانية', 3200, 1400],
    ['alpine meadow', 'مرج جبلي', 900, 350], ['boreal bog', 'مستنقع شمالي', 1100, 480],
    ['oak woodlot', 'غابة بلوط', 1800, 720], ['desert scrub', 'شجيرات صحراوية', 420, 190],
    ['salt marsh', 'سبخة ساحلية', 2800, 1150], ['tallgrass prairie', 'مرج عشبي', 1500, 620],
  ], (s, i) => {
    const [e, a, gpp, resp] = s, val = gpp - resp;
    const gM = [`gross productivity \\(${gpp}\\) and plant respiration \\(${resp}\\text{ g C/m}^2\\text{/yr}\\)`, `carbon fixed \\(${gpp}\\) loses \\(${resp}\\text{ g C/m}^2\\text{/yr}\\) to respiration`, `annual \\(\\text{GPP}=${gpp}\\) pairs with \\(R=${resp}\\text{ g C/m}^2\\text{/yr}\\)`, `autotrophs fix \\(${gpp}\\) and respire \\(${resp}\\text{ g C/m}^2\\text{/yr}\\)`];
    const aM = ['net primary productivity.', 'herbivore-available NPP.', 'annual NPP.', 'net carbon gain.'];
    return {
      gE: gM[i % 4], gA: `الإنتاجية الكلية \\(${gpp}\\) والتنفس \\(${resp}\\)`, aE: aM[(i + (i >> 2)) % 4], aA: 'الإنتاجية الأولية الصافية.',
      val, pyExpr: `${gpp}-${resp}`, alts: [gpp + resp, resp, val + 250, Math.max(40, val - 200)],
      solEn: `\\(\\text{NPP}=${gpp}-${resp}=${val}\\).`, solAr: `\\(${gpp}-${resp}=${val}\\).`,
      hintsEn: ['Apply NPP = GPP - R.', `Compute ${gpp} - ${resp}.`, 'Subtract plant respiration.'],
      hintsAr: ['طبق معادلة الإنتاجية الصافية.', `اطرح ${resp} من ${gpp}.`, 'التنفس يطرح من الكلية.'],
      fig: i === 1 ? () => ft(`Carbon (${e})`, `إنتاجية (${a})`, ['GPP', 'Resp', 'NPP'], ['الكلية', 'التنفس', 'الصافية'], [[`${gpp}`, `${resp}`, '?']], [[`${gpp}`, `${resp}`, '؟']])
        : i === 3 ? () => fb(`Budget (${e})`, `إنتاج (${a})`, ['GPP', 'Plant R'], ['الكلية', 'التنفس'], [gpp, resp])
        : i === 5 ? () => fp(`NPP (${e})`, `منحنى (${a})`, [0, 500], [0, 600], [`${gpp}-x`], [[100, gpp - 100], [300, gpp - 300]]) : undefined,
    };
  });

  const qE2 = mkQ('trophic-10', [
    ['estuary web', 'شبكة مصب', 80000, 3], ['grassland', 'مرج عشبي', 60000, 2],
    ['lake pyramid', 'هرم بحيرة', 90000, 3], ['reef chain', 'سلسلة مرجانية', 45000, 2],
    ['kelp bed', 'عشب بحري', 70000, 3], ['savanna web', 'سافانا', 35000, 2],
    ['marsh pyramid', 'هرم سبخة', 50000, 3], ['tundra web', 'شبكة تندرا', 25000, 2],
  ], (s, i) => {
    const [e, a, prod, st] = s, val = prod / (10 ** st);
    const tE = st === 3 ? 'tertiary consumers' : 'secondary consumers', tA = st === 3 ? 'المستهلك الثالث' : 'المستهلك الثاني';
    const gM = [`producers hold \\(${prod}\\text{ kcal}\\) over \\(${st}\\) steps (10% transfer)`, `plant energy \\(${prod}\\text{ kcal}\\) passes \\(${st}\\) trophic jumps at 10%`, `base \\(${prod}\\text{ kcal}\\) climbs \\(${st}\\) trophic levels (10% each)`, `autotrophs store \\(${prod}\\text{ kcal}\\) across \\(${st}\\) 10%-efficient steps`];
    const aM = [`kcal at ${tE}.`, `energy in ${tE} (kcal).`, `available kcal for ${tE}.`, `biomass energy at ${tE}.`];
    return {
      gE: gM[i % 4], gA: `المنتجات \\(${prod}\\) سعرة عبر \\(${st}\\) انتقالات بنسبة ١٠٪`, aE: aM[(i + (i >> 2)) % 4], aA: `السعرات عند ${tA}.`,
      val, pyExpr: `${prod}//(10**${st})`, alts: [prod / 10, val * 10, val + 50, Math.max(5, Math.round(val / 2))],
      solEn: `\\(${prod}/10^{${st}}=${val}\\text{ kcal}\\).`, solAr: `\\(${prod}/10^{${st}}=${val}\\) سعرة.`,
      hintsEn: ['Each jump keeps 10%.', `Divide by ${10 ** st}.`, '90% dissipates as heat.'],
      hintsAr: ['يبقى عُشر الطاقة بكل انتقال.', `اقسم على ${10 ** st}.`, '٩٠٪ يضيع كحرارة.'],
      fig: i === 1 ? () => ft(`Pyramid (${e})`, `هرم (${a})`, ['Base', 'Steps', 'Out'], ['قاعدة', 'مراحل', 'واصل'], [[`${prod}`, `${st}`, '?']], [[`${prod}`, `${st}`, '؟']])
        : i === 3 ? () => fb(`Trophic (${e})`, `هرم (${a})`, ['Producers', 'Primary'], ['منتجات', 'أولي'], [prod, prod / 10])
        : i === 5 ? () => fp(`Decay (${e})`, `تناقص (${a})`, [0, 3], [0, prod], [`${prod}/(10**x)`], [[0, prod], [1, prod / 10]]) : undefined,
    };
  });

  const qM1 = mkQ('lincoln', [
    ['tortoises', 'سلاحف', 45, 60, 9], ['pond trout', 'أسماك بركة', 40, 75, 10],
    ['voles', 'فئران حقلية', 50, 64, 8], ['snappers', 'أسماك شعاب', 60, 80, 12],
    ['sand crabs', 'سرطانات رملية', 36, 70, 14], ['salamanders', 'سلمندرات', 48, 55, 12],
    ['marsh frogs', 'ضفادع', 54, 50, 9], ['pine beetles', 'خنافس صنوبر', 75, 48, 15],
  ], (s, i) => {
    const [e, a, m, c, r] = s, val = (m * c) / r;
    const gM = [`\\(${m}\\) tagged mix before \\(${c}\\) sampled show \\(${r}\\) marked`, `mark \\(${m}\\) animals, then catch \\(${c}\\) with \\(${r}\\) banded`, `tagging \\(${m}\\) yields \\(${r}\\) recaptures inside \\(${c}\\) caught`, `census \\(M=${m}\\), \\(C=${c}\\), recaptured \\(R=${r}\\)`];
    const aM = ['estimated population N.', 'Lincoln-Petersen N.', 'total wildlife count.', 'census estimate N.'];
    return {
      gE: gM[i % 4], gA: `وُسم \\(${m}\\) ثم اصطيد \\(${c}\\) منها \\(${r}\\) موسومة`, aE: aM[(i + (i >> 2)) % 4], aA: 'الحجم المقدر للجماعة.',
      val, pyExpr: `(${m}*${c})//${r}`, alts: [m + c, Math.round((m * r) / c) + 50, val + 60, Math.max(20, val - 45)],
      solEn: `\\((${m}\\times${c})/${r}=${val}\\).`, solAr: `\\((${m}\\times${c})\\div${r}=${val}\\).`,
      hintsEn: ['Apply N = (M × C) / R.', `Multiply ${m} × ${c} then divide by ${r}.`, 'Assume random mixing.'],
      hintsAr: ['طبق معادلة لينكولن-بيترسن.', `اضرب ثم اقسم على ${r}.`, 'يفترض الاختلاط العشوائي.'],
      fig: i === 1 ? () => ft(`Census (${e})`, `تقدير (${a})`, ['M', 'C', 'R', 'N'], ['موسوم', 'عينة', 'معاد', 'العدد'], [[`${m}`, `${c}`, `${r}`, '?']], [[`${m}`, `${c}`, `${r}`, '؟']])
        : i === 3 ? () => fb(`Capture (${e})`, `إحصاء (${a})`, ['Marked', 'Sample', 'Recap'], ['موسوم', 'عينة', 'معاد'], [m, c, r])
        : i === 5 ? () => fp(`Lincoln (${e})`, `منحنى (${a})`, [5, 25], [50, 800], [`(${m}*${c})/x`], [[10, (m * c) / 10], [20, (m * c) / 20]]) : undefined,
    };
  });

  const qM2 = mkQ('demography', [
    ['wolf pack', 'قطيع ذئاب', 120, 38, 19, 11, 7], ['elk herd', 'قطيع إلك', 340, 85, 52, 24, 17],
    ['seal rookery', 'مستعمرة فقمات', 500, 140, 95, 30, 45], ['heron flock', 'سرب طيور', 260, 72, 44, 18, 26],
    ['bison band', 'قطيع بيسون', 180, 45, 21, 14, 8], ['fox cluster', 'جماعة ثعالب', 210, 64, 39, 15, 10],
    ['gull flock', 'سرب نوارس', 420, 110, 75, 25, 30], ['deer herd', 'قطيع غزلان', 650, 190, 120, 40, 60],
  ], (s, i) => {
    const [e, a, n0, b, d, im, em] = s, val = n0 + b - d + im - em;
    const gM = [`initial \\(${n0}\\) gains \\(${b}\\) births, \\(${im}\\) immigrants; loses \\(${d}\\) deaths, \\(${em}\\) emigrants`, `size \\(${n0}\\) sees \\(${b}\\) births, \\(${d}\\) deaths, \\(${im}\\) entering, \\(${em}\\) leaving`, `\\(N_0=${n0}\\) adds \\(${b}+${im}\\) minus \\(${d}+${em}\\)`, `census \\(${n0}\\) logs \\(B=${b}\\), \\(D=${d}\\), \\(I=${im}\\), \\(E=${em}\\)`];
    const aM = ['final population.', 'new cohort count.', 'year-end size.', 'resulting census total.'];
    return {
      gE: gM[i % 4], gA: `الأصل \\(${n0}\\) مع \\(${b}\\) ولادات و\\(${d}\\) وفيات و\\(${im}\\) وافدين و\\(${em}\\) مهاجرين`, aE: aM[(i + (i >> 2)) % 4], aA: 'الحجم النهائي للجماعة.',
      val, pyExpr: `${n0}+${b}-${d}+${im}-${em}`, alts: [n0 + b - d, n0 + b + im, val + 25, Math.max(30, val - 20)],
      solEn: `\\(${n0}+(${b}-${d})+(${im}-${em})=${val}\\).`, solAr: `\\(${n0}+${b}-${d}+${im}-${em}=${val}\\).`,
      hintsEn: ['Apply N0 + B - D + I - E.', 'Add inflows; subtract outflows.', 'Check signs carefully.'],
      hintsAr: ['أضف المواليد والوافدين واطرح الباقي.', 'احسب الصافي وأضفه.', 'تحقق من الإشارات.'],
      fig: i === 1 ? () => ft(`Flux (${e})`, `تغير (${a})`, ['N0', 'B+I', 'D+E', 'N1'], ['أصل', 'دخول', 'خروج', 'نهائي'], [[`${n0}`, `${b + im}`, `${d + em}`, '?']], [[`${n0}`, `${b + im}`, `${d + em}`, '؟']])
        : i === 3 ? () => fb(`Flux (${e})`, `تغير (${a})`, ['Births', 'Deaths', 'Immig', 'Emig'], ['ولادة', 'وفاة', 'وافد', 'مهاجر'], [b, d, im, em])
        : i === 5 ? () => fp(`Trend (${e})`, `منحنى (${a})`, [0, 3], [n0 - 40, val + 120], [`${n0}+${b - d + im - em}*x`], [[0, n0], [2, n0 + 2 * (b - d + im - em)]]) : undefined,
    };
  });

  const qH1 = mkQ('logistic', [
    ['deer reserve', 'محمية غزلان', 2, 200, 800], ['trout pond', 'بركة سلمون', 5, 100, 500],
    ['seal island', 'جزيرة فقمات', 4, 300, 1200], ['hare meadow', 'مرج أرانب', 3, 200, 600],
    ['yeast flask', 'دورق خميرة', 5, 400, 1000], ['beetle bin', 'مزرعة خنافس', 2, 500, 1000],
    ['heron marsh', 'مستنقع طيور', 4, 150, 600], ['ibex cliff', 'جبل وعول', 5, 160, 800],
  ], (s, i) => {
    const [e, a, rN, n, k] = s, val = (rN * n * (k - n)) / (10 * k), rS = `0.${rN}`;
    const gM = [`\\(K=${k}\\), \\(r=${rS}/\\text{yr}\\), and \\(N=${n}\\)`, `\\(N=${n}\\) grows at \\(r=${rS}/\\text{yr}\\) under limit \\(K=${k}\\)`, `logistic parameters \\(r=${rS}\\), \\(N=${n}\\), \\(K=${k}\\)`, `population \\(N=${n}\\) slows against \\(K=${k}\\) at \\(r=${rS}\\)`];
    const aM = ['growth rate dN/dt.', 'yearly addition (/yr).', 'logistic velocity dN/dt.', 'annual increase.'];
    return {
      gE: gM[i % 4], gA: `السعة \\(K=${k}\\) والمعدل \\(r=${rS}\\) والحجم \\(N=${n}\\)`, aE: aM[(i + (i >> 2)) % 4], aA: 'سرعة النمو اللوجستي.',
      val, pyExpr: `sp.Rational(${rN},10)*${n}*(1-sp.Rational(${n},${k}))`, alts: [(rN * n) / 10, (rN * k) / 40, val + 12, Math.max(2, val - 8)],
      solEn: `\\((${rS})(${n})(1-\\frac{${n}}{${k}})=${val}\\).`, solAr: `\\((${rS})(${n})(1-\\frac{${n}}{${k}})=${val}\\).`,
      hintsEn: ['Apply dN/dt = rN(1 - N/K).', `Compute (1 - ${n}/${k}).`, `Multiply by ${rS} × ${n}.`],
      hintsAr: ['طبق معادلة النمو اللوجستي.', `احسب (1 - ${n}/${k}).`, 'اضرب في r×N.'],
      fig: i === 1 ? () => ft(`Logistic (${e})`, `لوجستي (${a})`, ['r', 'N', 'K', 'dN/dt'], ['معدل', 'حجم', 'سعة', 'سرعة'], [[rS, `${n}`, `${k}`, '?']], [[rS, `${n}`, `${k}`, '؟']])
        : i === 3 ? () => fb(`Capacity (${e})`, `سعة (${a})`, ['N', 'Capacity K'], ['الحجم', 'السعة'], [n, k])
        : i === 5 ? () => fp(`Logistic (${e})`, `منحنى (${a})`, [0, k], [0, Math.round((rN * k) / 30) + 10], [`0.${rN}*x*(1-x/${k})`], [[k / 2, (rN * k) / 40]]) : undefined,
    };
  });

  const qH2 = mkQ('sec-prod', [
    ['caterpillar', 'يرقة فراشة', 200, 100, 67], ['field mouse', 'فأر حقل', 500, 220, 250],
    ['grasshopper', 'جندب عشب', 160, 80, 56], ['songbird chick', 'فرخ طائر', 400, 150, 210],
    ['trout fry', 'سمكة صغيرة', 300, 90, 150], ['desert lizard', 'سحلية صحراوية', 240, 100, 110],
    ['rabbit', 'أرنب عشبي', 800, 360, 380], ['froglet', 'ضفدع صغير', 180, 60, 95],
  ], (s, i) => {
    const [e, a, ing, fec, rsp] = s, val = ing - fec - rsp;
    const gM = [`ingested \\(${ing}\\text{ J}\\) yields \\(${fec}\\text{ J}\\) feces and \\(${rsp}\\text{ J}\\) respiration`, `eating \\(${ing}\\text{ J}\\) loses \\(${fec}\\text{ J}\\) waste and \\(${rsp}\\text{ J}\\) respiration`, `intake \\(${ing}\\text{ J}\\) loses \\(${fec}\\text{ J}\\) feces and \\(${rsp}\\text{ J}\\) heat`, `budget logs \\(${ing}\\text{ J}\\) eaten, \\(${fec}\\text{ J}\\) feces, \\(${rsp}\\text{ J}\\) respired`];
    const aM = ['net growth (J).', 'secondary production (J).', 'new biomass energy (J).', 'assimilated growth in joules.'];
    return {
      gE: gM[i % 4], gA: `يتناول \\(${ing}\\text{ J}\\) ويفقد \\(${fec}\\text{ J}\\) فضلات و\\(${rsp}\\text{ J}\\) تنفساً`, aE: aM[(i + (i >> 2)) % 4], aA: 'النمو الصافي بالجول.',
      val, pyExpr: `${ing}-${fec}-${rsp}`, alts: [ing - fec, ing - rsp, val + 25, Math.max(5, val - 15)],
      solEn: `\\(${ing}-${fec}-${rsp}=${val}\\text{ J}\\).`, solAr: `\\(${ing}-${fec}-${rsp}=${val}\\text{ J}\\).`,
      hintsEn: ['Production = Ingested - Feces - Resp.', `Subtract ${fec} and ${rsp}.`, 'Only un-respired food grows tissue.'],
      hintsAr: ['الإنتاج الثانوي = المتناول - الفضلات - التنفس.', `اطرح ${fec} و${rsp}.`, 'الباقي فقط يبني نسيجاً.'],
      fig: i === 1 ? () => ft(`Budget (${e})`, `طاقة (${a})`, ['Eat', 'Feces', 'Resp', 'Growth'], ['متناول', 'فضلات', 'تنفس', 'نمو'], [[`${ing}`, `${fec}`, `${rsp}`, '?']], [[`${ing}`, `${fec}`, `${rsp}`, '؟']])
        : i === 3 ? () => fb(`Losses (${e})`, `فاقد (${a})`, ['Eat', 'Feces', 'Resp'], ['متناول', 'فضلات', 'تنفس'], [ing, fec, rsp])
        : i === 5 ? () => fp(`Growth (${e})`, `منحنى (${a})`, [0, ing], [0, ing], [`x-${fec + rsp}`], [[ing, val]]) : undefined,
    };
  });

  const bEasy = mkB([
    ['b-surv-p', 0, 'On the survivorship graph, which curve fits humans with high parental care?', 'في منحنى البقاء بالرسم البياني، أي نوع يمثل الإنسان بالرعاية العالية؟', 'Type I convex curve', 'النوع الأول المحدب (نفوق متأخر)', [2, 1, 4], 'juveniles survive until old age', 'بقاء الشباب حتى الشيخوخة', 'Look at upper flat curve.', 'انظر المنحنى العلوي.', fp('Survivorship Curves', 'منحنيات البقاء', [0, 100], [0, 1000], ['1000*(1-(x/100)**4)', '1000*exp(-0.05*x)'], [[20, 998], [80, 590]])],
    ['b-gause', 1, 'By Gause principle, what happens when two species share an identical niche?', 'وفق مبدأ غاوس، ماذا يحدث لنوعين يتطابق حيزهما البيئي المحدود؟', 'Stronger competitor excludes weaker unless resources partition', 'يقصي الأقوى الأضعف ما لم يتقاسما الموارد', [5, 6, 9], 'identical limiting niches cannot coexist', 'الحيزان المتطابقان لا يتعايشان دائماً', 'Recall Paramecium exclusion.', 'تذكر الإقصاء التنافسي.'],
    ['b-pyr-b', 2, 'In the trophic bar chart, why does biomass drop sharply up the pyramid?', 'في مخطط الأعمدة الغذائي، لماذا تتناقص الكتلة الحيوية صعوداً؟', 'Roughly 90% of energy dissipates as heat per step', 'يفقد نحو ٩٠٪ من الطاقة كحرارة بكل مستوى', [10, 11, 14], 'only 10% builds higher consumer tissue', '١٠٪ فقط تنتقل للمستوى التالي', 'Compare producer vs predator bars.', 'قارن المنتجات بالمفترس.', fb('Trophic Energy (kcal)', 'هرم الطاقة', ['Producers', 'Primary', 'Secondary'], ['منتجات', 'أولي', 'ثانوي'], [10000, 1000, 100])],
    ['b-rhiz', 3, 'How do Rhizobium root nodules and legume hosts interact?', 'ما العلاقة بين بكتيريا العقد الجذرية والبقوليات؟', 'Mutualism (+/+): N2 fixation traded for plant sugars', 'تقايض (+/+): تثبيت النيتروجين مقابل السكر', [7, 15, 16], 'both symbionts gain limiting nutrients', 'كلاهما يستفيد غذائياً', 'Check net benefit to both.', 'تأكد من نفع الطرفين.'],
    ['b-taig', 4, 'Which largest land biome features acidic soil, cold winters, and conifers?', 'أي أكبر منطقة برية تسودها الصنوبريات والشتاء القارس؟', 'Taiga (boreal forest)', 'التايجا (الغابة الشمالية)', [20, 21, 22], 'needle leaves resist winter freeze and drought', 'الأوراق الإبرية تقاوم الصقيع', 'Match conifers + northern belt.', 'اربط المخروطيات بالشمال.'],
    ['b-fap', 5, 'A goose rolls any round object near her nest unstoppably. Name this behavior.', 'تدحرج الإوزة أي جسم كروي قرب عشها حتى النهاية. ما هذا السلوك؟', 'Innate Fixed Action Pattern', 'نمط أداء ثابت فطري', [25, 26, 27], 'unlearned sequence triggered by sign stimulus', 'سلوك غريزي لا يتوقف قبل إتمامه', 'Distinguish innate vs learned.', 'فرّق عن التعلم.'],
    ['b-impr', 5, 'Ducklings follow the first moving object after hatching. Identify this.', 'يتبع الفراخ أول جسم متحرك بعد الفقس. ما هذا السلوك؟', 'Imprinting during a sensitive critical period', 'التطبع المبكر خلال فترة حساسة', [25, 26, 28], 'Lorenz irreversible early parental bond', 'ارتباط مبكر غير عكسي', 'Recall Lorenz critical window.', 'تذكر تجربة لورينز.'],
    ['b-venn-r', 0, 'In the Venn diagram, which traits lie inside the K-selected circle?', 'في مخطط فن، أي صفات تقع حصرياً في دائرة K؟', 'Few large young, heavy care, late maturity near K', 'نسل قليل كبير ورعاية عالية قرب السعة', [0, 2, 4], 'K-strategists thrive in stable crowded habitats', 'تناسب البيئات المستقرة المزدحمة', 'Contrast mouse vs elephant.', 'قارن الفأر بالفيل.', fv('r-Selected vs K-Selected', 'مقارنة استراتيجيتي النمو', 'r-Selected', 'تكثير سريع', 'K-Selected', 'رعاية وسعة', 4, 4, 2)],
    ['b-keyst', 1, 'Why does losing sea otters collapse kelp-forest biodiversity?', 'لماذا يدمر غياب ثعالب البحر غابات العشب والتنوع البحري؟', 'Otters act as keystone predators curbing sea urchins', 'الثعالب نوع مفتاحي يضبط قنافذ البحر', [6, 7, 9], 'keystone loss unleashes destructive herbivores', 'غياب المفتاحي يطلق العواشب', 'Recall keystone trophic cascades.', 'تذكر النوع المفتاحي.'],
    ['b-dd-nl', 0, 'On the density number line, why do epidemics spike at 120/ha?', 'على خط الأعداد للكثافة، لماذا تشتد الأوبئة عند ١٢٠ فرد/هكتار؟', 'Disease is a density-dependent factor boosted by crowding', 'المرض عامل معتمد على الكثافة يتضاعف بالازدحام', [3, 4, 24], 'crowding speeds contact transmission', 'الازدحام يسرّع العدوى', 'Contrast biotic vs abiotic weather.', 'فرّق عن الصقيع.', fnl('Density (/ha)', 'الكثافة السكانية', 0, 140, 20, [{ x: 10, label: 'Sparse' }, { x: 50, label: 'Mid' }, { x: 120, label: 'Dense' }], [{ x: 10, label: 'قليل' }, { x: 50, label: 'متوسط' }, { x: 120, label: 'مزدحم' }])],
  ], C8, D8);

  const bMed = mkB([
    ['b-nich-2w', 1, 'In the two-way barnacle table, why does Balanus restrict Chthamalus upward?', 'في جدول البرنقيل الثنائي، لماذا يحصر التنافس النوع الآخر بالصخر العلوي؟', 'Competition shrinks fundamental niche to narrower realized niche', 'التنافس يضيق الحيز الأساسي إلى حيز فعلي أصغر', [5, 6, 9], 'removing Balanus restores wider fundamental zone', 'إزالة المنافس تكشف الحيز الأساسي', 'Contrast fundamental vs realized.', 'فرّق الأساسي عن الفعلي.', ftw('Barnacle Zonation', 'توزع البرنقيل', 'Zone', 'منطقة', ['Present', 'Removed'], ['بوجوده', 'بعد إزالته'], ['Upper', 'Lower'], ['علوي', 'سفلي'], [['Chthamalus', 'Balanus'], ['Chthamalus', 'Chthamalus']], [['علوي', 'منافس'], ['علوي', 'يتمدد']])],
    ['b-denit', 3, 'Why do waterlogged anaerobic soils lose nitrate fertilizer to air?', 'لماذا تفقد التربة الغارقة اللاهوائية النترات للهواء؟', 'Denitrifying anaerobes reduce NO3- into N2 gas', 'بكتيريا إزالة النترتة تحول النترات لغاز نيتروجين', [15, 16, 17], 'bacteria respire nitrate under oxygen lack', 'تتنفس على النترات بغياب الأكسجين', 'Trace NO3- → N2 loss.', 'تذكر مسار فقد النيتروجين.'],
    ['b-eutro', 3, 'How does excess nitrate runoff cause summer fish kills in lakes?', 'كيف يسبب تسرب الأسمدة النيتروجينية نفوق الأسماك بالبحيرات؟', 'Algal bloom decay consumes dissolved O2 causing hypoxia', 'تعفن الطحالب يستهلك الأكسجين المذاب مخنقاً الأسماك', [18, 17, 19], 'aerobic decomposers strip water of O2', 'المحللات تستنزف الأكسجين', 'Link algal decay to O2 crash.', 'اربط التعفن باستنزاف الأكسجين.'],
    ['b-trop-s', 4, 'Why are cleared tropical rainforest soils surprisingly nutrient-poor?', 'لماذا تفتقر تربة الغابات الاستوائية للمغذيات بعد القطع؟', 'Rapid decay, tree uptake, and rain leaching strip topsoil', 'سرعة التحلل والامتصاص وغسل الأمطار تفقر التربة', [20, 21, 24], 'nutrients reside inside living trees not humus', 'المغذيات في الأشجار الحية لا التربة', 'Contrast prairie humus vs tropics.', 'قارن المروج بالاستوائية.'],
    ['b-mimic', 1, 'How does Batesian mimicry differ from Mullerian warning mimicry?', 'كيف يختلف تقليد بيتس عن تقليد مولر الدفاعي؟', 'Batesian has one harmless mimic; Mullerian pairs two toxic species', 'بيتس يقلد فيه مسالم ساماً ومولر يتشابه سامان فعلاً', [8, 5, 7], 'both leverage predator avoidance of bright colors', 'كلاهما يعتمد على ردع المفترس', 'Check if BOTH models are toxic.', 'هل كلا النوعين سامان؟'],
    ['b-succ-t', 1, 'In the succession table, why is primary succession far slower than secondary?', 'في جدول التعاقب، لماذا يكون الأولي أبطأ بكثير من الثانوي؟', 'Primary starts on bare rock lacking soil until lichens form it', 'الأولي يبدأ على صخر بلا تربة بعكس الثانوي', [9, 6, 14], 'soil building limits early colonization speed', 'بناء التربة يستغرق قروناً', 'Compare initial soil column.', 'قارن وجود التربة.', ft('Succession Table', 'جدول التعاقب', ['Type', 'Soil', 'Pioneer'], ['النوع', 'التربة', 'الرائد'], [['Primary', 'None', 'Lichens'], ['Secondary', 'Intact', '?']], [['أولي', 'غائبة', 'أشنات'], ['ثانوي', 'موجودة', '؟']])],
    ['b-oper', 5, 'A rat presses a lever repeatedly for food pellets. Identify this learning.', 'يضغط فأر رافعة للحصول على طعام. ما نوع هذا التعلم؟', 'Operant conditioning via positive reinforcement', 'التعلم الإجرائي بالتعزيز الإيجابي', [25, 26, 27], 'Skinner reward shapes voluntary behavior', 'المكافأة تزيد تكرار الفعل الإرادي', 'Contrast Skinner vs Pavlov.', 'فرّق بين سكينر وبافلوف.'],
    ['b-ddt-pi', 2, 'In the DDT pie chart, why do apex ospreys carry 1000× more toxin than algae?', 'في المخطط الدائري للسموم، لماذا تتركز في العقاب ١٠٠٠ ضعف الطحالب؟', 'Lipophilic toxins resist breakdown and magnify up food chains', 'السموم الدهنية تقاوم التحلل وتتضاعف صعوداً بالهرم', [13, 10, 11], 'top carnivores consume vast prey biomass', 'المفترس القمي يجمع سموم الفرائس', 'Check apex share slice.', 'لاحظ قطاع المفترس القمي.', fpi('DDT Burden (%)', 'توزع السموم', [{ label: 'Osprey (72%)', value: 72 }, { label: 'Fish (22%)', value: 22 }, { label: 'Algae (6%)', value: 6 }], [{ label: 'عقبان (72%)', value: 72 }, { label: 'أسماك (22%)', value: 22 }, { label: 'طحالب (6%)', value: 6 }])],
    ['b-tund', 4, 'Why are tall trees absent from arctic tundra despite summer sun?', 'لماذا تغيب الأشجار عن التندرا رغم شمس الصيف المستمرة؟', 'Frozen permafrost blocks deep roots and summer is brief', 'التربة المتجمدة تمنع الجذور مع قصر الصيف', [21, 20, 22], 'only shallow mosses and dwarf shrubs survive', 'يقتصر الغطاء على الطحالب والشجيرات', 'Recall permafrost root barrier.', 'تذكر حاجز التربة المتجمدة.'],
  ], C8, D8);

  const bHard = mkB([
    ['b-log-k2', 0, 'On the logistic rate graph, where does dN/dt reach its maximum peak?', 'على منحنى سرعة النمو بالرسم البياني، أين تبلغ السرعة ذروتها؟', 'Half carrying capacity (N = K/2)', 'نصف القدرة الاستيعابية (K/2)', [0, 1, 4], 'parabola peaks at K/2 yielding rK/4', 'القمة عند منتصف السعة تماماً', 'Find parabola peak vs K.', 'انظر الذروة مقابل K.', fp('Logistic Peak dN/dt', 'ذروة النمو اللوجستي', [0, 100], [0, 12], ['0.4*x*(1-x/100)'], [[50, 10]])],
    ['b-kin', 5, 'When does Hamilton’s rule favor a squirrel’s risky alarm call for sisters?', 'متى يؤيد قانون هاملتون إطلاق نداء خطر لحماية الأخوات؟', 'When relatedness times benefit exceeds caller cost (rB > C)', 'عندما يفوق ناتج القرابة في المنفعة تكلفة المضحّي', [28, 25, 29], 'increases copies of shared alleles in kin', 'يعزز انتقال الأليلات المشتركة', 'Apply rB > C inequality.', 'طبق متباينة هاملتون.'],
    ['b-phos', 3, 'Why does the phosphorus cycle recover far slower locally than C or N?', 'لماذا تتعافى دورة الفوسفور أبطأ محلياً من الكربون والنيتروجين؟', 'Lacks atmospheric gas phase and relies on slow rock weathering', 'تخلو من طور غازي جوي وتعتمد على تجوية الصخور', [17, 15, 16], 'eroded P sinks into ocean sediments for eons', 'المفقود للبحر يترسب دهوراً', 'Check presence of gas phase.', 'هل للفوسفور غاز جوي؟'],
    ['b-inv', 1, 'Why do introduced exotic species explode in new continents?', 'لماذا تنفجر أعداد الأنواع الغازية في القارات الجديدة؟', 'Escape co-evolved natural predators and parasites', 'تتحرر من مفترساتها وطفيلياتها الطبيعية المتخصصة', [5, 6, 9], 'enemy-release hypothesis removes biotic brakes', 'غياب الأعداء يطلق نموها', 'Check missing native predators.', 'تذكر غياب المفترسات.'],
    ['b-eff-t', 2, 'In the efficiency table, why do caterpillars convert 18% to meat vs 2% in birds?', 'في جدول الكفاءة، لماذا تحول اليرقات ١٨٪ لنمو مقابل ٢٪ بالطيور؟', 'Endotherm birds spend most calories maintaining body heat', 'الطيور ثابتة الحرارة تحرق معظم طاقتها للتدفئة', [10, 11, 13], 'ectotherms devote far more assimilated energy to biomass', 'متغيرات الحرارة توفر طاقة التدفئة', 'Compare endotherm heat cost.', 'قارن كلفة حرارة الجسم.', ft('Efficiency Table', 'جدول كفاءة الإنتاج', ['Animal', 'Thermy', 'Growth %'], ['الكائن', 'الحرارة', 'النمو'], [['Caterpillar', 'Ecto', '18%'], ['Bird', 'Endo', '?']], [['يرقة', 'متغيرة', '18%'], ['طائر', 'ثابتة', '؟']])],
    ['b-isl', 4, 'By island biogeography, which island holds peak equilibrium richness?', 'وفق جغرافية الجزر، أي جزيرة تحوي أعلى تنوع متزن؟', 'Large island located close to mainland source', 'الجزيرة الكبيرة القريبة من اليابسة القارية', [20, 21, 24], 'high immigration rate plus low extinction rate', 'هجرة مرتفعة وانقراض منخفض', 'Combine size and distance.', 'اجمع القرب والكبر.'],
    ['b-alle', 0, 'Why can sparse colonies collapse toward extinction below a threshold?', 'لماذا تنهار الجماعات المبعثرة نحو الانقراض دون حد أدنى؟', 'Allee effect impairs mate finding and cooperative defense', 'تأثير ألي يعطل إيجاد الأزواج والدفاع الجماعي', [0, 1, 4], 'growth rate turns negative at ultra-low density', 'النمو يصبح سالباً عند الندرة', 'Think mate-finding at low N.', 'تذكر صعوبة التزاوج بالندرة.'],
    ['b-casc', 2, 'Wolves return, curbing elk so riverside trees recover. Name this dynamic.', 'عودة الذئاب ضبطت الإلك فأنتعشت أشجار النهر. ما هذه الظاهرة؟', 'Top-down trophic cascade across ecosystem levels', 'شلال غذائي تنازلي عبر المستويات البيئية', [10, 13, 14], 'carnivores release producers by suppressing herbivores', 'المفترس يحمي النبات بكبح العواشب', 'Trace predator → herbivore → plant.', 'تتبع السلسلة من الأعلى.'],
    ['b-pavl', 5, 'A dog salivates at a bell repeatedly paired with meat. Name this learning.', 'يسيل لعاب كلب لسماع جرس اقترن بالطعام. ما هذا التعلم؟', 'Classical conditioning linking neutral cue to reflex', 'الإشراط الكلاسيكي لربط مثير محايد بمنعكس فطري', [25, 26, 29], 'Pavlov stimulus pairing shifts reflex trigger', 'الاقتران ينقل الاستثارة للجرس', 'Contrast Pavlov bell vs Skinner lever.', 'فرّق عن الإجرائي.'],
  ], C8, D8);

  const cE = [
    ['Exponential J-Growth', 'النمو الأسي للجماعة', 'Accelerates unbounded when resources stay unlimited', 'يتسارع كمنحنى J عند وفرة الموارد', 'constant per-capita r yields J-curve', 'سرعة ثابتة للفرد دون كبح', 1, 2, 4, 0, 0, 1],
    ['Carrying Capacity K', 'القدرة الاستيعابية', 'Sets max sustainable population size in habitat', 'تحدد أقصى حجم جماعة مستدام بيئياً', 'births equal deaths at S-plateau', 'تتساوى الولادات والوفيات بالاستقرار', 0, 2, 3, 0, 0, 0],
    ['Type I Survivorship', 'منحنى البقاء الأول', 'Shows high juvenile survival and old-age death', 'يُظهر بقاءً عالياً للصغار ونفوقاً متأخراً', 'typical of humans and elephants', 'يميز الإنسان والثدييات الكبيرة', 2, 3, 4, 0, 0, 3],
    ['Type III Survivorship', 'منحنى البقاء الثالث', 'Produces vast offspring with steep early loss', 'ينتج ذرية هائلة مع نفوق مبكر حاد', 'exhibited by oysters and sea turtles', 'يظهر في المحار والسلاحف البحرية', 0, 1, 2, 0, 0, 2],
    ['Primary Producer', 'المنتجات الأولية', 'Fixes solar energy into organic carbon biomass', 'تثبت الطاقة الضوئية في كتلة عضوية', 'autotrophic base of food webs', 'القاعدة ذاتية التغذية لكل شبكة', 11, 13, 14, 2, 2, 5],
    ['Decomposer Fungi', 'المحللات الفطرية', 'Recycles dead tissue back to soil minerals', 'تفكك الأنسجة الميتة لأملاح التربة', 'releases ammonium and phosphate ions', 'تحرر الأمونيا والفوسفات للنبات', 10, 11, 13, 2, 3, 4],
    ['Symbiotic Mutualism', 'التقايض التكافلي', 'Benefits both interacting partners (+/+)', 'يحقق منفعة متبادلة لكلا الشريكين', 'seen in pollinators and mycorrhizae', 'يظهر في الملقحات والفطريات الجذرية', 5, 7, 9, 1, 1, 7],
    ['Obligate Parasitism', 'التطفل الإجباري', 'Harms living host while extracting nutrients (-/+)', 'يضر العائل الحي ويستنزف غذاءه', 'exemplified by tapeworms and malaria', 'مثاله الديدان الشريطية والملاريا', 5, 6, 8, 1, 1, 6],
    ['Commensalism Pair', 'التعايش البيئي', 'Aids one partner (+/0) leaving host neutral', 'يفيد نوعاً دون نفع أو ضرر للعائل', 'barnacles riding whales or epiphytes', 'كالبرنقيل على الحيتان والهوائيات', 5, 6, 7, 1, 1, 6],
    ['Rhizobium Fixation', 'بكتيريا الرايزوبيوم', 'Converts N2 gas into ammonia in legume nodules', 'تحول النيتروجين الجوي إلى أمونيا بالعقد', 'nitrogenase inside root nodules', 'تنشط داخل عقد جذور البقوليات', 15, 16, 17, 3, 3, 10],
    ['Nitrifying Bacteria', 'بكتيريا النترتة', 'Oxidizes ammonium into plant-usable nitrate', 'تؤكسد الأمونيا إلى نترات قابلة للامتصاص', 'aerobic two-step soil oxidation', 'تعمل بالتربة الهوائية على خطوتين', 15, 16, 18, 3, 3, 9],
    ['Denitrifying Anaerobe', 'إزالة النترتة', 'Reduces soil nitrate into escaping N2 gas', 'تختزل نترات التربة لغاز متصاعد للهواء', 'thrives in waterlogged anaerobic mud', 'تنشط بالتربة الغارقة اللاهوائية', 16, 17, 19, 3, 3, 10],
    ['Tropical Rainforest', 'الغابة الاستوائية', 'Supports peak land biodiversity under heavy rain', 'تحوي أعلى تنوع بري بأمطار مستمرة', 'tall canopy over leached thin soil', 'مظلة كثيفة فوق تربة فقيرة مغسولة', 21, 22, 24, 4, 6, 13],
    ['Arctic Tundra', 'التندرا القطبية', 'Harbors frozen permafrost, mosses, and caribou', 'تمتاز بتربة متجمدة وطحالب ورنة', 'treeless plains with brief summer thaw', 'سهول قطبية بلا أشجار بصيف قصير', 20, 22, 23, 4, 5, 12],
    ['Boreal Taiga', 'غابة التايجا', 'Dominated by cold-adapted needle conifers', 'تسودها الصنوبريات الإبرية المقاومة للبرد', 'largest terrestrial biome by area', 'أكبر منطقة برية على الأرض', 20, 21, 23, 4, 5, 13],
    ['Subtropical Desert', 'الصحراء المدارية', 'Selects CAM succulents and nocturnal savers', 'تنتقي العصارية والحيوانات الليلية', 'under 30 cm annual precipitation', 'أمطارها السنوية دون ٣٠ سم', 20, 21, 22, 4, 11, 16],
    ['Temperate Grassland', 'المروج المعتدلة', 'Builds deep fertile humus kept by fire/grazing', 'تبني تربة دبالية خصبة بالحرائق والرعي', 'prairie grasses lacking dense trees', 'أعشاب سهوب دون غابات كثيفة', 20, 21, 24, 4, 10, 15],
    ['Coastal Estuary', 'بيئة المصب الساحلي', 'Mixes fresh river flow with salty ocean tides', 'يمزج النهر العذب بمد المحيط المالح', 'productive nursery for young fish', 'حضانة خصبة للأسماك الصغيرة', 21, 22, 24, 4, 4, 18],
    ['Coral Reef Biome', 'الشعاب المرجانية', 'Builds carbonate hotspots in warm clear seas', 'تبني موائل كلسية بالمياه الدافئة الصافية', 'mutualism with photosynthetic algae', 'تكافل المرجان والطحالب السوطية', 20, 21, 23, 4, 4, 17],
    ['Innate Behavior', 'السلوك الفطري', 'Runs survival action cleanly on first attempt', 'ينفذ السلوك الصحيح من أول محاولة', 'hardwired genetically without learning', 'مبرمج وراثياً دون تدريب مسبق', 25, 26, 28, 5, 7, 20],
    ['Habituation Learning', 'سلوك التعود', 'Ignores harmless repeated cues to save energy', 'يتجاهل المثيرات المتكررة غير الضارة', 'filters out constant false alarms', 'يمنع استنزاف الجهد بتنبيهات كاذبة', 25, 26, 29, 5, 8, 19],
    ['Lorenz Imprinting', 'التطبع المبكر', 'Forms irreversible parent bond in critical window', 'يرتبط بالوالد نهائياً في فترة حرجة', 'early juvenile attachment window', 'ارتباط مبكر غير عكسي بالفراخ', 25, 27, 28, 5, 7, 20],
    ['Spatial Learning', 'التعلم المكاني', 'Maps landmarks around nests and burrows', 'يرسم خريطة معالم حول العش والجحر', 'Tinbergen wasp pinecone ring test', 'تجربة الدبور وحلقة المخاريط', 25, 26, 29, 5, 8, 21],
    ['Classical Conditioning', 'الإشراط الكلاسيكي', 'Pairs neutral cue with innate reflex response', 'يربط مثيراً محايداً باستجابة فطرية', 'Pavlov stimulus-association training', 'تعلم ترابطي بين مثيرين متتاليين', 25, 26, 28, 5, 8, 24],
    ['Operant Conditioning', 'الإشراط الإجرائي', 'Modifies voluntary behavior via reward/penalty', 'يعدّل السلوك الإرادي بالمكافأة والعقاب', 'Skinner trial-and-error reinforcement', 'التعلم بالمحاولة والخطأ والتعزيز', 26, 27, 29, 5, 8, 23],
    ['Pheromone Signal', 'إشارة الفيرومونات', 'Transmits chemical mating or alarm messages', 'ينقل رسائل التزاوج أو الخطر كيميائياً', 'species-specific chemical scent cue', 'مركب كيميائي نوعي للتواصل', 25, 26, 29, 5, 9, 26],
    ['Honeybee Waggle Dance', 'رقصة النحل', 'Encodes food distance and sun angle for hive', 'تشفّر مسافة الغذاء وزاوية الشمس للخلية', 'von Frisch symbolic bee language', 'تواصل رمزي بين نحلات الخلية', 25, 27, 28, 5, 9, 25],
    ['Keystone Predator', 'المفترس المفتاحي', 'Maintains community diversity despite scarcity', 'يحفظ التنوع البيئي رغم قلة عدده', 'loss collapses competitive balance', 'غيابه يفجر اختلال الشبكة', 5, 6, 9, 1, 2, 7],
  ];

  const cM = [
    ['Logistic S-Curve', 'النمو اللوجستي', 'Slows growth as N nears carrying capacity K', 'يبطئ النمو كلما اقترب من السعة', 'peaks dN/dt at midpoint K/2', 'ذروة السرعة عند منتصف السعة', 0, 1, 4, 0, 0, 0],
    ['Density-Dependent', 'المعتمد على الكثافة', 'Raises death rate as crowding intensifies', 'يرفع نسبة النفوق بزيادة الازدحام', 'disease, predation, and scarcity', 'يشمل الأوبئة والتنافس والافتراس', 1, 3, 4, 0, 0, 30],
    ['Density-Independent', 'المستقل عن الكثافة', 'Kills fixed fraction regardless of population size', 'يصيب نسبة ثابتة بصرف النظر عن الكثافة', 'freezes, floods, and wildfires', 'كالصقيع والفيضانات والحرائق', 0, 1, 4, 0, 0, 29],
    ['r-Selected Strategy', 'استراتيجية r السريعة', 'Maximizes fast reproduction in unstable niches', 'تعظم الإنجاب السريع ببيئات متقلبة', 'many tiny young without care', 'ذرية وفيرة بلا رعاية أبوية', 1, 2, 4, 0, 0, 32],
    ['K-Selected Strategy', 'استراتيجية K المستقرة', 'Invests heavy care in few competitive young', 'تستثمر رعاية طويلة في صغار قلائل', 'favored in crowded stable habitats', 'تتفوق في البيئات المستقرة المزدحمة', 0, 2, 3, 0, 0, 31],
    ['Resource Partitioning', 'تقاسم الموارد', 'Splits microhabitats so similar rivals coexist', 'يقسّم المواطن الدقيقة ليتعايش المنافسون', 'MacArthur spruce warbler zones', 'توزع طيور الدخلة على الشجرة', 5, 6, 9, 1, 1, 34],
    ['Character Displacement', 'تباعد الصفات', 'Diverges anatomy where competitors overlap', 'يباعِد الصفات عند التقاء المنافسين', 'finch beak shift on shared islands', 'تباين مناقير العصافير بالجزر', 5, 6, 8, 1, 1, 33],
    ['Fundamental Niche', 'الحيز الأساسي', 'Covers full tolerable habitat without rivals', 'يمثل كامل المدى المحتمل دون منافسين', 'broad theoretical tolerance range', 'المدى النظري الأوسع للنوع', 5, 6, 9, 1, 1, 36],
    ['Realized Niche', 'الحيز الفعلي', 'Restricts species under biotic competition', 'يحصر النوع بالحيز المشغول بالتنافس', 'narrowed subset of fundamental zone', 'الجزء الفعلي المحدود بالمنافسين', 5, 7, 8, 1, 1, 35],
    ['Batesian Mimicry', 'تقليد بيتس', 'Harmless mimic copies bright toxic species', 'مسالم يقلد ألوان نوع سام حقيقي', 'fails if mimics outnumber models', 'يضعف إذا كثر المقلدون عن الأصل', 7, 8, 9, 1, 6, 38],
    ['Mullerian Mimicry', 'تقليد مولر', 'Two toxic species share warning coloration', 'نوعان سامان يتشاركان لون التحذير', 'speeds predator avoidance learning', 'يسرّع تعلم المفترسات تجنب كليهما', 5, 7, 8, 1, 6, 37],
    ['Aposematic Warning', 'التلوين التحذيري', 'Advertises toxin or sting via bright colors', 'يعلن السمية بألوان فاقعة رادعة', 'contrasts with cryptic camouflage', 'يقابل التمويه اللوني الخفي', 5, 8, 9, 1, 6, 39],
    ['Cryptic Camouflage', 'التمويه التخفي', 'Blends body coloration into background bark', 'يدمج اللون والشكل بالخلفية البيئية', 'hides palatable prey from hunters', 'يخفي الفريسة عن أعين المفترس', 5, 6, 7, 1, 1, 39],
    ['Primary Succession', 'التعاقب الأولي', 'Starts on bare lifeless rock with zero soil', 'يبدأ على صخر جرداء بلا تربة', 'pioneered by lichens on fresh lava', 'تبدأه الأشنات على الحمم والصخر', 5, 6, 9, 1, 10, 42],
    ['Secondary Succession', 'التعاقب الثانوي', 'Rebuilds forest rapidly atop intact soil', 'يجدد الغابة فوق التربة الباقية', 'follows wildfires or old farms', 'يعقب الحرائق والحقول المهجورة', 6, 8, 9, 1, 10, 41],
    ['Lake Eutrophication', 'الإثراء الغذائي', 'Crashes lake O2 via fertilizer algal decay', 'يستنزف الأكسجين بتعفن الطحالب', 'driven by N and P runoff', 'ينتج عن تسرب الأسمدة للمياه', 17, 18, 19, 3, 4, 44],
    ['Biomagnification', 'التراكم الحيوي', 'Concentrates persistent toxins up food chains', 'يضاعف السموم غير المتحللة صعوداً', 'hits apex birds hardest', 'يبلغ ذروته في المفترس القمي', 10, 11, 13, 2, 2, 43],
    ['Lincoln-Petersen Index', 'معادلة لينكولن-بيترسن', 'Estimates N from marked recapture ratio', 'تقدّر العدد بنسبة المعاد إمساكه', 'assumes closed mixed population', 'تفترض ثبات الجماعة واختلاطها', 0, 1, 4, 0, 0, 28],
    ['Primary Productivity Balance', 'الفرق بين \\(\\text{GPP}\\) و\\(\\text{NPP}\\)', 'Subtracts autotroph respiration from GPP', 'يطرح تنفس النبات من الإنتاج الكلي', 'leaves energy for herbivores', 'يحدد الطاقة المتاحة للعواشب', 10, 11, 12, 2, 2, 46],
    ['Secondary Production', 'الإنتاج الثانوي', 'Converts assimilated food minus respiration', 'يحول الغذاء الممتص بعد التنفس لنسيج', 'higher in ectotherms than birds', 'أعلى كفاءة بمتغيرات الحرارة', 10, 11, 14, 2, 2, 45],
    ['Mycorrhizae Symbiosis', 'فطريات الجذور', 'Boosts root water/P uptake for plant sugar', 'توسع امتصاص الفوسفور والماء مقابل السكر', 'mutualism in >85% of plants', 'تكافل يدعم معظم النباتات البرية', 6, 7, 9, 1, 3, 9],
    ['Ocean Upwelling', 'التيارات الصاعدة', 'Lifts cold nutrient water to surface algae', 'ترفع المغذيات العميقة نحو السطح', 'fuels rich coastal fisheries', 'تغذي مصائد الأسماك الساحلية', 17, 18, 19, 3, 4, 17],
    ['Rain Shadow Effect', 'ظل المطر', 'Dries air on leeward mountain slopes', 'يكوّن صحارى جافة خلف الجبال', 'moisture rains out windward side', 'يفرغ المطر صعوداً ويهبط جافاً', 20, 21, 24, 4, 11, 15],
    ['Tropical Savanna', 'السافانا المدارية', 'Balances scattered trees and grass via fire', 'توازن الأشجار والأعشاب بالحرائق', 'seasonal rains and large herds', 'أمطار فصلية وقطعان عاشبة', 20, 21, 23, 4, 11, 16],
    ['Fixed Action Pattern', 'نمط الأداء الثابت', 'Completes innate motor act once triggered', 'يكمل حركة فطرية دون توقف', 'released by simple sign stimulus', 'يبدأ بمثير إشاري بسيط', 25, 26, 29, 5, 7, 20],
    ['Kin Selection', 'انتخاب القرابة', 'Favors altruism aiding shared kin alleles', 'يعزز الإيثار الداعم لأليلات الأقارب', 'governed by Hamilton rB > C', 'يحكمه قانون هاملتون الرياضي', 25, 26, 28, 5, 9, 54],
    ['Inclusive Fitness', 'الصلاحية الشاملة', 'Sums direct young plus kin survival aid', 'تجمع النسل المباشر ودعم الأقارب', 'explains sterile worker bees', 'تفسر شغالات النحل العقيمة', 25, 27, 28, 5, 9, 53],
    ['Reciprocal Altruism', 'الإيثار التبادلي', 'Trades help among non-kin expecting return', 'يتبادل المساعدة بين غير الأقارب', 'seen in vampire bat sharing', 'يظهر بتقاسم دم الخفافيش', 25, 26, 28, 5, 9, 53],
  ];

  const cH = [
    ['Allee Threshold', 'تأثير ألي', 'Collapses sparse colonies missing mates', 'يفشل الجماعات المبعثرة لندرة الأزواج', 'negative growth near zero density', 'نمو سالب عند الكثافة المتدنية', 0, 1, 4, 0, 0, 28],
    ['Predator-Prey Cycle', 'دورة المفترس والفريسة', 'Drives lagged lynx-hare oscillations', 'تولّد تذبذباً متأخراً للوشق والأرنب', 'predator peaks trail prey peaks', 'ذروة المفترس تتبع ذروة الفريسة', 0, 2, 4, 0, 0, 30],
    ['Top-Down Cascade', 'الشلال التنازلي', 'Releases plants when predators curb grazers', 'ينعش النبات بكبح المفترس للعواشب', 'wolves restore riverside willows', 'الذئاب تعيد نمو صفصاف النهر', 10, 11, 14, 2, 2, 27],
    ['Bottom-Up Control', 'التحكم التصاعدي', 'Limits food webs by basal nutrient supply', 'يحدد الشبكة بتوفر المغذيات بالقاعدة', 'plankton enrichment lifts all tiers', 'إثراء العوالق يرفع كل المستويات', 10, 12, 13, 2, 2, 58],
    ['Island Biogeography', 'جغرافية الجزر', 'Balances arrival and extinction by size/gap', 'توازن الهجرة والانقراض بالحجم والبعد', 'large near islands maximize richness', 'الكبيرة القريبة أعلى تنوعاً', 20, 22, 24, 4, 4, 61],
    ['Habitat Edge Effect', 'تأثير الحافة', 'Shrinks core habitat and lifts border parasitism', 'يقلص قلب الغابة ويرفع التطفل بالحدود', 'fragmentation harms interior specialists', 'التجزئة تضر أنواع العمق المحمي', 5, 6, 9, 1, 6, 60],
    ['Facilitation Path', 'التعاقب التسهيلي', 'Pioneers enrich harsh soil for successors', 'تهيئ الرواد التربة لمن يليها', 'alder nitrogen fixers aid spruce', 'المثبتات تخصب التربة للأشجار', 5, 6, 9, 1, 10, 41],
    ['Inhibition Path', 'التعاقب التثبيطي', 'Early settlers block rivals until cleared', 'تكبح الرواد المنافسين حتى تزول', 'allelopathic toxins deter saplings', 'مواد كيميائية تمنع البادرات', 5, 7, 8, 1, 10, 62],
    ['Wildlife Corridor', 'الممر الحيوي', 'Links isolated reserves restoring gene flow', 'يربط المحميات لاستعادة التدفق الجيني', 'prevents drift and inbreeding loss', 'يمنع التدهور الوراثي بالعزلة', 5, 6, 9, 1, 10, 61],
    ['Phosphorus Cycle', 'دورة الفوسفور', 'Cycles slowly via rock weathering with no gas', 'تدور بتجوية الصخور بلا طور غازي', 'often limits freshwater algae growth', 'تحد إنتاجية المياه العذبة', 15, 16, 17, 3, 3, 43],
    ['Ocean Carbon Sink', 'بالوعة المحيط', 'Absorbs CO2 forming acid and bicarbonate', 'يمتص الغاز مكوناً حمضاً وبيكربونات', 'acidification threatens coral shells', 'يهدد تكلس الشعاب المرجانية', 17, 18, 19, 3, 4, 18],
    ['Acid Rain Leaching', 'الأمطار الحمضية', 'Strips Ca2+ and mobilizes toxic aluminum', 'تجرف الكالسيوم وتذيب الألومنيوم السام', 'driven by industrial SO2 and NOx', 'تنتج عن أكاسيد الكبريت والنيتروجين', 15, 17, 18, 3, 5, 65],
    ['Ectotherm Growth', 'كفاءة متغيرات الحرارة', 'Directs larger share of food into biomass', 'توجه حصة أكبر من الغذاء للنمو', 'insects skip costly internal heating', 'الحشرات توفر طاقة التدفئة', 10, 11, 12, 2, 2, 47],
    ['Ecosystem NEP', 'صافي النظام البيئي', 'Subtracts plant AND consumer/fungal R from \\(\\text{GPP}\\)', 'يطرح تنفس النبات والمستهلكات من \\(\\text{GPP}\\)', 'shows net biome carbon sink/source', 'يحدد هل النظام بالوعة كربون', 10, 11, 14, 2, 2, 46],
    ['Optimal Foraging', 'البحث الأمثل للغذاء', 'Maximizes net energy per foraging effort', 'يعظم صافي الطاقة مقارنة بالجهد والخطر', 'crows select ideal whelk drop height', 'اختيار الارتفاع الأمثل لكسر الصدفة', 25, 26, 29, 5, 7, 71],
    ['Game Theory ESS', 'الاستراتيجية المستقرة', 'Resists invasion once adopted by majority', 'تثبت دون غزو إذا تبناها الأغلب', 'Hawk-Dove balance of risk vs reward', 'توازن مكاسب الهجوم والتراجع', 25, 26, 29, 5, 7, 70],
    ['Resource Polygyny', 'تعدد الزوجات', 'Occurs where males guard clumped resources', 'يسود حين يحرس الذكر موارد مركزة', 'elevates male reproductive variance', 'تفاوت كبير في نجاح الذكور', 25, 26, 28, 5, 9, 73],
    ['Biparental Monogamy', 'الأحادية التزاوجية', 'Favored when helpless chicks need two feeders', 'تسود حين تحتاج الفراخ رعاية الأبوين', 'equalizes parental fitness investment', 'تساوي جهد التربية بين الجنسين', 25, 27, 29, 5, 9, 72],
    ['Circadian Clock', 'الإيقاع اليومي', 'Synchronizes sleep/foraging internally ~24 h', 'ينسق النشاط والنوم بساعة داخلية', 'entrained by light via SCN', 'يضبطه الضوء وتستمر دورته بالظلام', 25, 26, 27, 5, 7, 20],
    ['Solar Migration Compass', 'البوصلة الشمسية', 'Adjusts flight bearing for daily sun arc', 'تعدل زاوية الطيران مع حركة الشمس', 'guides monarch and bird migrations', 'توجه المونارك والطيور المهاجرة', 25, 26, 28, 5, 7, 74],
    ['Insight Cognition', 'الاستبصار العقلي', 'Solves novel puzzles without trial-and-error', 'يحل ألغازاً جديدة فوراً دون تجربة', 'chimps stack boxes for high fruit', 'تكديس الشمبانزي للصناديق للغذاء', 25, 26, 29, 5, 8, 24],
    ['Hamilton Kin Rule', 'قانون هاملتون', 'Selects altruism whenever rB exceeds cost C', 'يرجح الإيثار عندما تفوق القرابة التكلفة', 'predicts sibling-biased alarm calls', 'يفسر نداء التحذير قرب الأخوات', 25, 26, 29, 5, 9, 53],
    ['Haplodiploidy Altruism', 'وراثة النحل الاجتماعية', 'Makes bee sisters share 75% of alleles', 'يجعل شغالات النحل تتشارك ٧٥٪ من الجينات', 'drives sterile worker caste evolution', 'يفسر تطور الشغالات العقيمات', 25, 28, 29, 5, 9, 77],
    ['Permafrost Methane', 'ميثان الجليد الذائب', 'Amplifies warming via anaerobic peat CH4', 'يضاعف الاحترار بإطلاق الميثان بالذوبان', 'positive climate warming feedback', 'تغذية موجبة لارتفاع الحرارة', 15, 17, 19, 3, 5, 13],
    ['Biome Climatograph', 'المخطط المناخي', 'Plots rainfall vs temperature across biomes', 'يربط الهطول بالحرارة للمناطق الحيوية', 'overlaps reveal fire or soil effects', 'تداخلاته تكشف أثر الحريق والتربة', 20, 21, 24, 4, 6, 14],
    ['Abyssal Chemosynthesis', 'المنطقة المظلمة العميقة', 'Relies on marine snow or H2S bacteria', 'تعتمد على الثلج البحري أو الكبريت', 'zero light below 200 m depth', 'ينعدم الضوء تحت عمق ٢٠٠ متر', 10, 12, 14, 2, 4, 4],
    ['Seasonal Lake Turnover', 'انقلاب البحيرات', 'Mixes surface O2 down and deep nutrients up', 'يمزج أكسجين السطح بمغذيات القاع', 'driven by 4°C spring/fall density peak', 'تحدث عند كثافة الماء العظمى', 17, 18, 19, 3, 4, 43],
    ['Extinction Vortex', 'دوامة الانقراض', 'Spirals tiny colonies down via inbreeding', 'تُنهي الجماعات الصغيرة بتزاوج الأقارب', 'genetic drift erodes adaptive vigor', 'تضعف التنوع التكيفي حتى الفناء', 0, 1, 4, 0, 0, 56],
  ];

  const [cEasy, cMed, cHard] = expCat('e2b-ch8-', [cE, cM, cH], C8, M8, D8);
  return assembleChapter160(EST2BIO_DOMAINS, 'est2bio-ecology-behavior', {
    qEasy: [...qE1, ...qE2], qMed: [...qM1, ...qM2], qHard: [...qH1, ...qH2],
    bEasy, bMed, bHard, cEasy, cMed, cHard,
  }, 8);
}

module.exports = { buildEst2BioCh8 };
