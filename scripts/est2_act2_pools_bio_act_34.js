'use strict';

const H = require('./est2_act2_sci_bank_helpers');
const { mkNum, mkCon, arrChoices, buildCatalogItem, assembleChapter160 } = require('./est2_act2_pools_bio');
const { ACT2BIO_DOMAINS } = require('./est2_act2_curr_bio');

const ft = (ce, ca, he, ha, re, ra) => H.figTable(ce, ca, he, ha, re, ra);
const fb = (te, ta, le, la, v) => H.figBars(te, ta, le, la, v);
const fp = (te, ta, se, sa) => H.figPie(te, ta, se, sa);
const fv = (ce, ca, ae, aa, be, ba, oa, ob, bth) => H.figVenn(ce, ca, ae, aa, be, ba, oa, ob, bth, 0);
const fnl = (te, ta, mn, mx, st, pe, pa) => H.figNumberline(te, ta, mn, mx, st, pe, pa);
const ftw = (ce, ca, ke, ka, re, ra, cle, cla, de, da) => H.figTwoWay(ce, ca, ke, ka, re, ra, cle, cla, de, da);
const fpl = (te, ta, xl, yl, fns, pts) => H.figPlot(te, ta, xl, yl, fns, pts);

const QT_E = [
  (o, c, g, a) => `In the ${o} ${c} table (${g}), find ${a}.`,
  (o, c, g, a) => `From the ${c} table for ${o} with ${g}, compute ${a}.`,
  (o, c, g, a) => `Review the ${o} ${c} table showing ${g}; determine ${a}.`,
];
const QT_A = [
  (o, c, g, a) => `في جدول ${c} لعينة ${o} (${g})، أوجد ${a}.`,
  (o, c, g, a) => `من جدول ${c} في ${o} حيث ${g}، احسب ${a}.`,
  (o, c, g, a) => `راجع جدول ${o} لـ ${c} عند ${g}؛ حدد ${a}.`,
];
const QB_E = [
  (o, c, g, a) => `In the ${o} ${c} bar chart (${g}), compute ${a}.`,
  (o, c, g, a) => `Inspect the ${c} bar chart for ${o} with ${g}; find ${a}.`,
  (o, c, g, a) => `Using the ${o} bar chart on ${c} (${g}), determine ${a}.`,
];
const QB_A = [
  (o, c, g, a) => `في مخطط الأعمدة لعينة ${o} (${g})، احسب ${a}.`,
  (o, c, g, a) => `انظر مخطط الأعمدة لـ ${c} في ${o} عند ${g}؛ أوجد ${a}.`,
  (o, c, g, a) => `من مخطط الأعمدة لعينة ${o} (${g})، حدد ${a}.`,
];
const QN_E = [
  (o, c, g, a) => `In a ${o} ${c} assay with ${g}, find ${a}.`,
  (o, c, g, a) => `Testing ${o} for ${c} yields ${g}; calculate ${a}.`,
  (o, c, g, a) => `Given ${g} in ${o} ${c}, evaluate ${a}.`,
  (o, c, g, a) => `When ${o} shows ${g} in ${c}, determine ${a}.`,
  (o, c, g, a) => `Scoring ${o} in ${c} gives ${g}; predict ${a}.`,
  (o, c, g, a) => `During ${c} of ${o} (${g}), compute ${a}.`,
  (o, c, g, a) => `Suppose ${o} in ${c} has ${g}; solve for ${a}.`,
  (o, c, g, a) => `A ${o} ${c} trial logs ${g}; identify ${a}.`,
];
const QN_A = [
  (o, c, g, a) => `في فحص ${c} لعينة ${o} مع ${g}، أوجد ${a}.`,
  (o, c, g, a) => `اختبار ${o} في ${c} أعطى ${g}؛ احسب ${a}.`,
  (o, c, g, a) => `بمعطى ${g} في ${c} لعينة ${o}، حدد ${a}.`,
  (o, c, g, a) => `عندما تبدي ${o} في ${c} معطى ${g}، جد ${a}.`,
  (o, c, g, a) => `سجلت عينة ${o} في ${c} أن ${g}؛ تنبأ بـ ${a}.`,
  (o, c, g, a) => `خلال ${c} لعينة ${o} (${g})، احسب ${a}.`,
  (o, c, g, a) => `افترض أن ${o} في ${c} يحوي ${g}؛ ما ${a}؟`,
  (o, c, g, a) => `رصدت تجربة ${c} على ${o} أن ${g}؛ حدد ${a}.`,
];

function qBatch({ sub, bIdx, orgs, ctxE, ctxA, specs, gE, gA, aE, aA, calc }) {
  let nf = 0;
  return specs.map((s, i) => {
    const [oE, oA] = orgs[i];
    const r = calc(s, i, oE, oA);
    const alts = Array.isArray(r.alts) && typeof r.alts[0] === 'number'
      ? H.makePureNumDistractors(r.val, r.alts) : r.alts;
    const sympy_cert = r.rat ? H.makeSympyRatCert(r.py, r.rat[0], r.rat[1]) : H.makeSympyIntCert(r.py, r.val);
    let qEn, qAr;
    if (i === 1) { qEn = QT_E[bIdx % 3](oE, ctxE, gE(s), aE); qAr = QT_A[bIdx % 3](oA, ctxA, gA(s), aA); }
    else if (i === 3) { qEn = QB_E[bIdx % 3](oE, ctxE, gE(s), aE); qAr = QB_A[bIdx % 3](oA, ctxA, gA(s), aA); }
    else { const k = (bIdx * 3 + nf++) % 8; qEn = QN_E[k](oE, ctxE, gE(s), aE); qAr = QN_A[k](oA, ctxA, gA(s), aA); }
    return {
      sub, qEn, qAr, val: r.val, ...(r.ansTex ? { ansTex: r.ansTex } : {}), alts: arrChoices(alts),
      solEn: r.sE, solAr: r.sA,
      hintsEn: [r.h1E, r.h2E, 'Verify ratios, denominators, and units before selecting.'],
      hintsAr: [r.h1A, r.h2A, 'تحقق من النسب والمقامات والوحدات قبل الاختيار.'],
      sympy_cert, ...(r.fig || {}),
    };
  });
}

function buildCatRows(pfx, cats, dPool, raw) {
  const rows = raw.trim().split('\n').map((l) => l.trim().split('|'));
  return rows.map((p, idx) => {
    const [id, eE, eA, rE, rA, cE, cA, ds, ci, pi] = p;
    const [catE, catA, compE, compA] = cats[Number(ci)];
    const pt = rows[Number(pi)];
    const [d1, d2, d3] = ds.split(',').map((n) => dPool[Number(n)]);
    return [
      `${pfx}-${id}`, eE, eA, rE, rA, cE, cA,
      d1[0], d1[1], d2[0], d2[1], d3[0], d3[1],
      catE, catA, 22 + ((idx * 3) % 21), 12 + ((idx * 5) % 9), 4 + ((idx * 7) % 6),
      compE, compA, pt[1], pt[2],
    ];
  });
}

function buildBespRows(pfx, dPool, hMap, rows) {
  return rows.map(([sub, hk, qEn, qAr, ansEn, ansAr, dList, whyE, whyA, fig]) => {
    const [h1E, h1A] = hMap[hk];
    return {
      sub: `${pfx}-${sub}`, qEn, qAr, ansEn, ansAr,
      dist: dList.map((d) => (typeof d === 'number' ? dPool[d] : d)),
      solEn: `${ansEn} — ${whyE}`, solAr: `${ansAr} — ${whyA}`,
      hintsEn: [h1E, whyE, 'Eliminate mechanisms incompatible with experimental controls.'],
      hintsAr: [h1A, whyA, 'استبعد الآليات المخالفة للضوابط التجريبية.'],
      ...(fig || {}),
    };
  });
}

function buildAct2BioCh3() {
  const pfx = 'a2b-ch3';
  const dPool = [
    ['Independent assortment 9:3:3:1', 'التوزيع المستقل ٩:٣:٣:١'],
    ['Incomplete dominance 1:2:1', 'السيادة الوسطية ١:٢:١'],
    ['Meiosis II chromatid failure', 'فشل الشقيقين بالثاني'],
    ['Crossing over swaps arms', 'العبور يبادل الكروماتيدات'],
    ['Autosomal dominant pattern', 'السائدة الجسمية المستمرة'],
    ['X-recessive mom-to-son', 'متنحية \\(X\\) من الأم للابن'],
    ['Lethal allele gives 2:1', 'المميت يعطي ٢:١'],
    ['Balanced translocation swap', 'الانتقال المتبادل الصبغي'],
    ['Low chi-square keeps null', 'انخفاض مربع كاي يبقي الصفرية'],
    ['df equals classes minus 1', 'درجات الحرية الفئات-١'],
    ['Polygenic continuous curve', 'تدرج الجينات المتعددة'],
    ['Maternal egg mitochondria', 'ميتوكندريا البويضة فقط'],
    ['Carrier hides recessive', 'الحامل يخفي المتنحي'],
    ['Test cross with recessive', 'تهجين اختباري بمتنحٍ'],
    ['Recessive epistasis 9:3:4', 'التفوق المتنحي ٩:٣:٤'],
    ['Complementary genes 9:7', 'التكامل الجيني ٩:٧'],
    ['Triploid 3n pairing failure', 'فشل اقتران الثلاثي'],
    ['Single chromosome shift', 'تغير صبغي مفرد'],
    ['Linked genes stay together', 'ترافق الجينات المرتبطة'],
    ['Barr body silences X', 'جسم بار يعطل \\(X\\)'],
    ['Imprinting by parent origin', 'بصمة الأصل الوالدي'],
    ['Environment mimics trait', 'محاكاة بيئية بلا طفرة'],
  ];
  const cats = [
    ['Mendelian Crosses', 'التهجين المندلي', 'Punnett Crosses', 'الانعزال'],
    ['Meiosis & Ploidy', 'الانقسام والصيغة', 'Gametogenesis', 'الأمشاج'],
    ['Epistasis & Linkage', 'التفوق والارتباط', 'Multilocus', 'تعدد المواقع'],
    ['Chromosomal Shifts', 'الاختلالات الصبغية', 'Cytogenetics', 'الوراثة الخلوية'],
    ['Statistical Genetics', 'الوراثة الإحصائية', 'Pedigrees', 'سجلات النسب'],
  ];
  const hMap = {
    m: ['Contrast homolog split (I) vs sister split (II).', 'فرّق بين انفصال المتماثلات والشقيقين.'],
    a: ['Check dominance, blending, or lethality.', 'تحقق من السيادة التامة أو الوسطية أو المميت.'],
    s: ['Trace X vs Y transmission across sexes.', 'تتبع انتقال \\(X\\) و \\(Y\\) بين الجنسين.'],
    e: ['Merge epistatic ratios out of 16.', 'ادمج خانات التفوق من ١٦ احتمالاً.'],
    t: ['Compare chi-square with 3.84 critical cutoff.', 'قارن مربع كاي بالحد الحرج ٣.٨٤.'],
    c: ['Check nondisjunction stage or imprinting.', 'تتبع مرحلة عدم الانفصال أو البصمة.'],
  };
  const orgs = [['pea', 'البسلة'], ['snapdragon', 'أنف العجل'], ['fly', 'الذبابة'], ['maize', 'الذرة'], ['mouse', 'الفأر'], ['barley', 'الشعير'], ['tomato', 'الطماطم'], ['wheat', 'القمح']];

  const qEasy1 = qBatch({
    sub: `${pfx}-gametes`, bIdx: 0, orgs, ctxE: 'gamete assortment', ctxA: 'تشكيل الأمشاج',
    specs: [['Aabbcc', 1, 3], ['AaBbCC', 2, 3], ['AaBbCc', 3, 3], ['AaBbCcDdEE', 4, 5], ['AaBbCcDdEe', 5, 5], ['AaBbCcDdEeFf', 6, 6], ['AaBbCcDdEeFfGg', 7, 7], ['AaBbCcDdEeFfGgHh', 8, 8]],
    gE: (s) => `\\(\\text{${s[0]}}\\) with \\(${s[1]}\\) het pairs`, gA: (s) => `\\(\\text{${s[0]}}\\) بـ \\(${s[1]}\\) هجينة`,
    aE: 'unique gametes', aA: 'الأمشاج الفريدة',
    calc: (s, i, oE, oA) => {
      const v = Math.pow(2, s[1]);
      return {
        val: v, py: `2**${s[1]}`, alts: [v * 2, s[1] * 2, v + 4, Math.pow(2, s[2])],
        sE: `Heterozygous pairs \\(k=${s[1]}\\) yield \\(2^{${s[1]}}=${v}\\) unique gametes.`,
        sA: `الأزواج الهجينة \\(${s[1]}\\) تعطي \\(${v}\\) نوعاً من الأمشاج.`,
        h1E: 'Count heterozygous loci only.', h2E: `Evaluate 2^${s[1]}.`,
        h1A: 'عدّ المواقع الهجينة فقط.', h2A: `احسب ٢ أس ${s[1]}.`,
        fig: i === 1 ? ft(`Gametes (${oE})`, `أمشاج (${oA})`, ['Loci', 'Het', 'Gametes'], ['مواقع', 'هجين', 'أمشاج'], [[String(s[2]), String(s[1]), '?']], [[String(s[2]), String(s[1]), '؟']])
          : i === 3 ? fb(`Loci (${oE})`, `المواقع (${oA})`, ['Het', 'Hom'], ['هجين', 'متماثل'], [s[1], Math.max(1, s[2] - s[1])]) : {},
      };
    },
  });

  const qEasy2 = qBatch({
    sub: `${pfx}-cross-count`, bIdx: 1, orgs, ctxE: 'progeny ratios', ctxA: 'نسب النسل',
    specs: [['9:7', 9, 16, 160], ['9:3:4', 4, 16, 320], ['12:3:1', 12, 16, 240], ['1:2:1', 2, 4, 180], ['1:1:1:1', 1, 4, 480], ['2:1', 2, 3, 150], ['9:7', 7, 16, 480], ['9:3:4', 3, 16, 640]],
    gE: (s) => `\\(${s[0]}\\) ratio in \\(${s[3]}\\) young (share \\(${s[1]}/${s[2]}\\))`,
    gA: (s) => `نسبة \\(${s[0]}\\) من \\(${s[3]}\\) بحصة \\(${s[1]}/${s[2]}\\)`,
    aE: 'expected progeny', aA: 'العدد المتوقع',
    calc: (s, i, oE, oA) => {
      const v = (s[1] * s[3]) / s[2];
      return {
        val: v, py: `(${s[1]} * ${s[3]}) / ${s[2]}`, alts: [v + 30, Math.round(v / 2), s[3] - v, v + 60],
        sE: `Expected count = \\(${s[3]} \\times \\frac{${s[1]}}{${s[2]}} = ${v}\\).`,
        sA: `العدد المتوقع يساوي \\(${s[3]} \\times \\frac{${s[1]}}{${s[2]}} = ${v}\\).`,
        h1E: `Divide ${s[3]} by ${s[2]}.`, h2E: `Multiply by ${s[1]}.`,
        h1A: `اقسم ${s[3]} على ${s[2]}.`, h2A: `اضرب في ${s[1]}.`,
        fig: i === 1 ? ft(`Cross (${oE})`, `تزاوج (${oA})`, ['Ratio', 'N', 'Share', 'Exp'], ['نسبة', 'كل', 'حصة', 'متوقع'], [[s[0], String(s[3]), `${s[1]}/${s[2]}`, '?']], [[s[0], String(s[3]), `${s[1]}/${s[2]}`, '؟']])
          : i === 3 ? fb(`Ratio (${oE})`, `النسبة (${oA})`, ['Target', 'Total'], ['الفئة', 'الكل'], [s[1], s[2]]) : {},
      };
    },
  });

  const qMed1 = qBatch({
    sub: `${pfx}-recomb`, bIdx: 2, orgs, ctxE: 'linkage mapping', ctxA: 'خريطة الارتباط',
    specs: [[440, 420, 72, 68], [365, 355, 42, 38], [210, 200, 46, 44], [410, 400, 96, 94], [235, 225, 22, 18], [180, 175, 74, 71], [390, 390, 110, 110], [264, 264, 38, 34]],
    gE: (s) => `parentals \\(${s[0]},${s[1]}\\) and recombinants \\(${s[2]},${s[3]}\\)`,
    gA: (s) => `أبويان \\(${s[0]},${s[1]}\\) وعبور \\(${s[2]},${s[3]}\\)`,
    aE: 'map distance (cM)', aA: 'المسافة بالسنتيمورغان',
    calc: (s, i, oE, oA) => {
      const rec = s[2] + s[3], tot = s[0] + s[1] + rec, v = (rec * 100) / tot;
      return {
        val: v, py: `((${s[2]} + ${s[3]}) * 100) / (${s[0]} + ${s[1]} + ${s[2]} + ${s[3]})`,
        alts: [v * 2, v + 6, Math.max(2, v - 5), 100 - v],
        sE: `Map distance = \\(\\frac{${rec}}{${tot}}\\times 100 = ${v}\\) cM.`,
        sA: `المسافة الخريطية تساوي \\(\\frac{${rec}}{${tot}}\\times 100 = ${v}\\) سنتيمورغان.`,
        h1E: 'Recombinants divided by total × 100.', h2E: `${rec} / ${tot}.`,
        h1A: 'العبور مقسوماً على الإجمالي × ١٠٠.', h2A: `${rec} من ${tot}.`,
        fig: i === 1 ? ft(`Linkage (${oE})`, `ارتباط (${oA})`, ['P1', 'P2', 'R1', 'R2', 'cM'], ['أب١', 'أب٢', 'ع١', 'ع٢', 'بعد'], [[String(s[0]), String(s[1]), String(s[2]), String(s[3]), '?']], [[String(s[0]), String(s[1]), String(s[2]), String(s[3]), '؟']])
          : i === 3 ? fb(`Classes (${oE})`, `الفئات (${oA})`, ['P1', 'P2', 'R1', 'R2'], ['أب١', 'أب٢', 'ع١', 'ع٢'], [s[0], s[1], s[2], s[3]]) : {},
      };
    },
  });

  const qMed2 = qBatch({
    sub: `${pfx}-ploidy`, bIdx: 3, orgs, ctxE: 'chromosomal ploidy', ctxA: 'الصيغة الصبغية',
    specs: [[11, 3, 0, '3n'], [7, 4, 0, '4n'], [7, 6, 0, '6n'], [23, 2, 1, '2n+1'], [23, 2, -1, '2n-1'], [13, 3, 0, '3n'], [12, 4, 0, '4n'], [10, 3, 0, '3n']],
    gE: (s) => `haploid \\(n=${s[0]}\\) in state \\(${s[3]}\\)`, gA: (s) => `أحادي \\(n=${s[0]}\\) بحالة \\(${s[3]}\\)`,
    aE: 'chromosome total', aA: 'إجمالي الصبغيات',
    calc: (s, i, oE, oA) => {
      const v = s[1] * s[0] + s[2];
      return {
        val: v, py: `${s[1]} * ${s[0]} + (${s[2]})`, alts: [v + 2, Math.max(4, v - 2), s[0] * 2, v + s[0]],
        sE: `Plugging \\(n=${s[0]}\\) into \\(${s[3]}\\) yields \\(${v}\\) chromosomes.`,
        sA: `بتعويض \\(n=${s[0]}\\) في \\(${s[3]}\\) ينتج \\(${v}\\) صبغياً.`,
        h1E: 'Multiply n by ploidy and add offset.', h2E: `${s[1]}(${s[0]})+(${s[2]}).`,
        h1A: 'اضرب الأحادي بالمضاعفة ثم عدّل.', h2A: `${s[1]}×${s[0]}+(${s[2]}).`,
        fig: i === 1 ? ft(`Ploidy (${oE})`, `الصيغة (${oA})`, ['n', 'State', 'Total'], ['أحادي', 'صيغة', 'كل'], [[String(s[0]), s[3], '?']], [[String(s[0]), s[3], '؟']])
          : i === 3 ? fb(`Base (${oE})`, `الأساس (${oA})`, ['n', '2n'], ['أحادي', 'ثنائي'], [s[0], 2 * s[0]]) : {},
      };
    },
  });

  const qHard1 = qBatch({
    sub: `${pfx}-chi-square`, bIdx: 4, orgs, ctxE: 'chi-square fit', ctxA: 'مربع كاي',
    specs: [[54, 10, 48, 16, 3], [42, 6, 36, 12, 4], [195, 45, 180, 60, 5], [165, 35, 150, 50, 6], [162, 30, 144, 48, 9], [105, 15, 90, 30, 10], [90, 10, 75, 25, 12], [75, 5, 60, 20, 15]],
    gE: (s) => `observed \\(${s[0]},${s[1]}\\) vs expected \\(${s[2]},${s[3]}\\)`,
    gA: (s) => `مشاهد \\(${s[0]},${s[1]}\\) مقابل متوقع \\(${s[2]},${s[3]}\\)`,
    aE: 'chi-square statistic', aA: 'قيمة مربع كاي',
    calc: (s, i, oE, oA) => ({
      val: s[4], py: `((${s[0]} - ${s[2]})**2)/(${s[2]}) + ((${s[1]} - ${s[3]})**2)/(${s[3]})`,
      alts: [s[4] + 2, Math.max(1, s[4] - 2), s[4] * 2, Math.abs(s[0] - s[2])],
      sE: `Chi-square = \\(\\frac{(${s[0]}-${s[2]})^2}{${s[2]}} + \\frac{(${s[1]}-${s[3]})^2}{${s[3]}} = ${s[4]}\\).`,
      sA: `قيمة مربع كاي المحسوبة تساوي \\(${s[4]}\\).`,
      h1E: 'Sum (O-E)^2/E over both classes.', h2E: `Deviation = ${Math.abs(s[0] - s[2])}.`,
      h1A: 'اجمع مربع الفرق على المتوقع.', h2A: `الفرق ${Math.abs(s[0] - s[2])}.`,
      fig: i === 1 ? ft(`Chi-Square (${oE})`, `مربع كاي (${oA})`, ['Class', 'Obs', 'Exp'], ['فئة', 'مشاهد', 'متوقع'], [['Dom', String(s[0]), String(s[2])], ['Rec', String(s[1]), String(s[3])]], [['سائد', String(s[0]), String(s[2])], ['متنحٍ', String(s[1]), String(s[3])]])
        : i === 3 ? fb(`Observed (${oE})`, `المشاهد (${oA})`, ['Dom', 'Rec'], ['سائد', 'متنحٍ'], [s[0], s[1]]) : {},
    }),
  });

  const qHard2 = qBatch({
    sub: `${pfx}-prob-frac`, bIdx: 5, orgs, ctxE: 'pedigree probability', ctxA: 'احتمال النسب',
    specs: [
      ['AaBb \\times AaBb', 'aaBB', 1, 16, 'sp.Rational(1,4)*sp.Rational(1,4)', ['1/4', '1/8', '3/16']],
      ['AaBb \\times Aabb', 'Aabb', 1, 4, 'sp.Rational(1,2)*sp.Rational(1,2)', ['1/8', '1/2', '3/8']],
      ['AaBbCc \\times AaBbCc', 'AABBcc', 1, 64, 'sp.Rational(1,4)*sp.Rational(1,4)*sp.Rational(1,4)', ['1/16', '1/32', '3/64']],
      ['AaBbCc \\times AaBbCc', 'AaBbCc', 1, 8, 'sp.Rational(1,2)*sp.Rational(1,2)*sp.Rational(1,2)', ['1/4', '1/16', '1/64']],
      ['healthy sib \\times Aa', 'aa child', 1, 6, 'sp.Rational(2,3)*sp.Rational(1,4)', ['1/4', '1/8', '1/3']],
      ['two healthy sibs', 'aa child', 1, 9, 'sp.Rational(2,3)*sp.Rational(2,3)*sp.Rational(1,4)', ['1/4', '1/16', '4/9']],
      ['AaBb \\times Aabb', 'A\\_B\\_', 3, 8, 'sp.Rational(3,4)*sp.Rational(1,2)', ['9/16', '1/4', '3/16']],
      ['AaBbCc \\times AaBbcc', 'A\\_bbCc', 3, 32, 'sp.Rational(3,4)*sp.Rational(1,4)*sp.Rational(1,2)', ['1/16', '3/16', '1/8']],
    ],
    gE: (s) => `\\(${s[0]}\\) yielding \\(${s[1]}\\)`, gA: (s) => `\\(${s[0]}\\) لهدف \\(${s[1]}\\)`,
    aE: 'exact probability', aA: 'الاحتمال الكسري',
    calc: (s, i, oE, oA) => ({
      val: s[2] / s[3], ansTex: `\\(\\frac{${s[2]}}{${s[3]}}\\)`, rat: [s[2], s[3]], py: s[4],
      alts: s[5].map((f) => { const [a, b] = f.split('/'); const t = `\\(\\frac{${a}}{${b}}\\)`; return [t, t]; }),
      sE: `Product of locus probabilities gives \\(\\frac{${s[2]}}{${s[3]}}\\).`,
      sA: `بضرب الاحتمالات المستقلة ينتج الكسر \\(\\frac{${s[2]}}{${s[3]}}\\).`,
      h1E: 'Multiply each locus; healthy sib carrier = 2/3.', h2E: `Denominator = ${s[3]}.`,
      h1A: 'اضرب كل موقع؛ الأخ السليم يحمل بنسبة ٢/٣.', h2A: `المقام ${s[3]}.`,
      fig: i === 1 ? ft(`Odds (${oE})`, `احتمال (${oA})`, ['Cross', 'Target', 'Odds'], ['تزاوج', 'هدف', 'كسر'], [[s[0].replace(/\\times/g, 'x'), s[1].replace(/\\_/g, '_'), '?']], [[oA, 'هدف', '؟']])
        : i === 3 ? fb(`Loci (${oE})`, `مواقع (${oA})`, ['Loci', 'Denom'], ['مواقع', 'مقام'], [3, s[3]]) : {},
    }),
  });

  const bEasy = buildBespRows(pfx, dPool, hMap, [
    ['synapsis', 'm', 'When do homologs synapse into tetrads and cross over?', 'متى تقترن المتماثلات برباعيات ويحدث العبور؟', 'Prophase I', 'التمهيدي الأول', [['Metaphase II', 'الاستوائي الثاني'], ['Anaphase I', 'الانفصالي الأول'], ['Telophase II', 'النهائي الثاني']], 'Synapsis occurs in Prophase I.', 'يقع الاقتران بالتمهيدي الأول.'],
    ['codom-pie', 'a', 'In the ABO pie chart, why does \\(I^A I^B\\) show both A and B?', 'بالمخطط الدائري، لمَ يظهر \\(I^A I^B\\) الضدين معاً؟', 'Codominance', 'السيادة المشتركة', [1, 13, 2], 'Both alleles express surface enzymes equally.', 'يعبر كلا الأليلين معاً بالتساوي.', fp('ABO Share (%)', 'فصائل الدم (%)', [{ label: 'A (35%)', value: 35 }, { label: 'O (45%)', value: 45 }, { label: 'AB (20%)', value: 20 }], [{ label: 'A (35%)', value: 35 }, { label: 'O (45%)', value: 45 }, { label: 'AB (20%)', value: 20 }])],
    ['test-tbl', 'a', 'In the test-cross table, tall × \\(tt\\) gives 48 tall and 52 dwarf. Deduce parent.', 'بجدول الاختباري، طويل × \\(tt\\) أعطى ٤٨ و٥٢. ما طراز الطويل؟', 'Heterozygous Tt', 'هجين \\(Tt\\)', [['Homozygous TT', 'نقي سائد'], ['Homozygous tt', 'نقي متنحٍ'], ['Triploid TTt', 'ثلاثي الصيغة']], 'A 1:1 split confirms heterozygosity.', 'نسبة ١:١ تثبت الهجانة.', ft('Test Cross Table', 'جدول الاختباري', ['Tall', 'Dwarf', 'Parent'], ['طويل', 'قصير', 'الأب'], [['48', '52', '?']], [['48', '52', '؟']])],
    ['x-mom', 's', 'A colorblind man marries a normal homozygote. What share of sons are colorblind?', 'رجل مصاب بعمى الألوان تزوج سليمة نقية. ما نسبة إصابة الأبناء الذكور؟', '0% (sons get paternal Y)', 'صفر٪ لوراثة \\(Y\\) من الأب', [['50%', '٥٠٪'], ['100%', '١٠٠٪'], ['25%', '٢٥٪']], 'Fathers transmit Y, never X, to sons.', 'الأب يمرر \\(Y\\) فقط للذكور.'],
    ['venn-m', 'm', 'In the Venn comparison, which event belongs only in Meiosis I?', 'بمخطط فن، أي حدث يختص بالمنصف الأول؟', 'Homologous pair separation', 'انفصال المتماثلات', [2, ['S-phase replication', 'تضاعف \\(\\text{DNA}\\)'], ['Cytokinesis', 'انقسام السيتوبلازم']], 'Anaphase I halves ploidy via homolog split.', 'ينصف المنصف الأول الصيغة.', fv('Mitosis vs Meiosis I', 'المتساوي والمنصف الأول', 'Mitosis', 'متساوٍ', 'Meiosis I', 'منصف أول', 2, 3, 4)],
    ['hemi', 's', 'Why do X-linked recessive disorders strike males more than females?', 'لمَ تصيب الصفات المتنحية على \\(X\\) الذكور أكثر؟', 'Males carry one X without backup', 'الذكر يحمل \\(X\\) واحداً فقط', [4, 19, 11], 'Single recessive allele expresses in XY.', 'أليل متنحٍ واحد يكفي بالذكر.'],
    ['inc-bar', 'a', 'In the snapdragon bar chart (25 red, 50 pink, 25 white), find parents.', 'بمخطط الأعمدة لأنف العجل (٢٥، ٥٠، ٢٥)، ما الأبوان؟', 'Pink heterozygotes (RW × RW)', 'نباتان ورديان هجينان', [['Red RR × White WW', 'أحمر × أبيض نقي'], ['Pink × White', 'وردي × أبيض'], ['Red × Pink', 'أحمر × وردي']], '1:2:1 marks incomplete dominance.', 'نسبة ١:٢:١ للسيادة الوسطية.', fb('Snapdragon F2', 'أزهار الجيل الثاني', ['Red', 'Pink', 'White'], ['أحمر', 'وردي', 'أبيض'], [25, 50, 25])],
    ['aut-rec', 'a', 'Healthy parents have a cystic fibrosis girl. Name the mode.', 'أبوان سليمان أنجبا بنتاً بالتليف الكيسي. ما النمط؟', 'Autosomal recessive', 'جسمية متنحية', [4, 5, 11], 'Affected girl rules out X-recessive.', 'إصابة أنثى تحسم التنحي الجسمي.'],
    ['sry', 's', 'An XY embryo lacks SRY via translocation. What phenotype forms?', 'جنين \\(XY\\) فقد \\(\\text{SRY}\\) بانتقال. ما مظهره؟', 'Female despite XY karyotype', 'أنثوي رغم \\(XY\\)', [['Fertile male', 'ذكر خصب'], ['Down syndrome', 'متلازمة داون'], ['Klinefelter', 'كلاينفلتر']], 'SRY drives testis development.', 'غياب \\(\\text{SRY}\\) يبقي المبيض.'],
    ['nl-rf', 'e', 'On the map number line, A-B is 12 cM and A-C is 44 cM. Which assorts freer?', 'بخط الأعداد، \\(A-B\\) ١٢ و \\(A-C\\) ٤٤. أيهما أكثر حرية؟', 'Pair A-C (farther apart)', 'الزوج \\(A-C\\) لتباعده', [18, 0, 1], 'Greater distance raises crossovers.', 'التباعد يزيد العبور.', fnl('Map Distance (cM)', 'المسافة الخريطية', 0, 50, 10, [{ x: 12, label: 'A-B' }, { x: 44, label: 'A-C' }], [{ x: 12, label: 'قريب' }, { x: 44, label: 'بعيد' }])],
  ]);

  const bMed = buildBespRows(pfx, dPool, hMap, [
    ['tw-fly', 's', 'In the two-way fly table, white mom × red dad gives red girls, white boys. Locate gene.', 'بجدول الذبابة الثنائي، أم بيضاء × أب أحمر أعطى إناثاً حمراء وذكوراً بيضاء. أين الجين؟', 'On the X chromosome', 'مرتبط بـ \\(X\\)', [0, 11, ['On the Y chromosome', 'على \\(Y\\)']], 'Mother-to-son criss-cross proves X-linkage.', 'التوارث المتصالب يثبت \\(X\\).', ftw('Drosophila Table', 'جدول الذبابة الثنائي', 'Offspring', 'النسل', ['Girls', 'Boys'], ['إناث', 'ذكور'], ['Red', 'White'], ['أحمر', 'أبيض'], [['100%', '0%'], ['0%', '100%']], [['١٠٠٪', '٠٪'], ['٠٪', '١٠٠٪']])],
    ['chi-pl', 't', 'On the chi-square graph, cutoff is 3.84 and observed is 5.4. Decide.', 'بمنحنى مربع كاي في الرسم البياني، الحد ٣.٨٤ والمحسوب ٥.٤. ما القرار؟', 'Reject Mendelian null model', 'رفض الفرضية الصفرية', [8, 9, ['Confirm 3:1 fit', 'تأكيد ٣:١']], '5.4 > 3.84 flags non-chance force.', 'تجاوز الحرج يثبت انحرافاً دالاً.', fpl('Chi-Square Graph', 'منحنى مربع كاي', [55, 95], [0, 20], ['((x-75)**2)/75 + ((x-75)**2)/25'], [[75, 0], [85, 5.33]])],
    ['pleio', 'a', 'Why does one beta-globin mutation cause anemia, spleen damage, and stroke?', 'لمَ تسبب طفرة واحدة فقر الدم وتلف الطحال والجلطات؟', 'Pleiotropy (one gene, many traits)', 'تعدد الأثر الجيني', [15, 10, 14], 'One altered protein impairs multiple organs.', 'جين واحد يضر بعدة أجهزة.'],
    ['epi-tbl', 'e', 'In the coat table, B=black, b=brown, ee blocks pigment. Predict BbEe self.', 'بجدول الفراء، \\(B\\) أسود و \\(b\\) بني و \\(ee\\) يحجب اللون. ما نسبة الهجينين؟', '9 black : 3 brown : 4 yellow', '٩ أسود : ٣ بني : ٤ أصفر', [0, 15, ['12:3:1 dominant epistasis', '١٢:٣:١ تفوق سائد']], 'Both bb ee and B_ ee merge to yellow.', 'تجتمع خانات \\(ee\\) في ٤ من ١٦.', ft('Coat Epistasis Table', 'جدول التفوق', ['Genotype', 'Coat', 'Share'], ['طراز', 'لون', 'حصة'], [['B_E_', 'Black', '9/16'], ['bbE_', 'Brown', '3/16'], ['__ee', 'Yellow', '?']], [['سائد', 'أسود', '9/16'], ['متنحي١', 'بني', '3/16'], ['متنحي٢', 'أصفر', '؟']])],
    ['barr', 's', 'Why are mottled tortoiseshell cats almost always female?', 'لمَ تكاد قطط الصدفة المرقطة تكون إناثاً دائماً؟', 'Random X-inactivation mosaicism', 'التعطيل العشوائي لـ \\(X\\)', [11, 21, ['Y-linked orange', 'أليل على \\(Y\\)']], 'Patches silence opposite X chromosomes.', 'الرقع تكوّن فسيفساء خلوية.'],
    ['manx', 'a', 'Crossing tailless Manx cats gives 2:1 viable kittens. Why?', 'تزاوج قطط مانكس يعطي ٢:١ حية. لماذا؟', 'Homozygous dominant embryos die', 'موت المتماثل السائد جنينياً', [1, 14, 10], 'Lethal class drops from 1:2:1.', 'اختفاء الربع المميت يترك ٢:١.'],
    ['mito', 's', 'Affected mom passes trait to 100% of kids; dad to 0%. Locate gene.', 'أم مصابة تورث صفة للجميع ولا ينقلها الأب. أين الجين؟', 'Mitochondrial egg DNA', 'دنا الميتوكندريا الأمومي', [5, 4, 20], 'Eggs alone supply zygote mitochondria.', 'البويضة تمنح الميتوكندريا وحدها.'],
    ['trip-b', 'c', 'In the ploidy bar chart, 2n and 4n set seeds while 3n fails. Why?', 'بمخطط الأعمدة، ٢ن و٤ن خصبان بعكس ٣ن العقيم. لماذا؟', 'Odd 3n fails Meiosis I pairing', 'عجز الثلاثي بالمنصف الأول', [2, 13, 10], 'Uneven split yields sterile gametes.', 'التوزيع المختل يعقم الأمشاج.', fb('Melon Fertility (%)', 'خصوبة البطيخ (%)', ['2n', '3n', '4n'], ['ثنائي', 'ثلاثي', 'رباعي'], [95, 2, 88])],
    ['penetr', 'a', 'Identical dominant alleles give six fingers in one carrier and five in another. Name this.', 'أليل سائد متطابق يعطي ست أصابع عند شخص وخمساً عند آخر. سمِّ الظاهرة.', 'Incomplete penetrance', 'النفاذية غير المكتملة', [['Codominance', 'سيادة مشتركة'], ['Pleiotropy', 'تعدد الأثر'], ['Polyploidy', 'تضاعف صبغي']], 'Penetrance measures fraction expressing trait.', 'ليست كل الحوامل مظهرة للصفة.'],
  ]);

  const bHard = buildBespRows(pfx, dPool, hMap, [
    ['kl-pat', 'c', 'A colorblind mother and normal father conceive an \\(X^C X^c Y\\) Klinefelter son. Identify error stage.', 'أم مصابة بعمى الألوان وأب سليم أنجبا ابناً \\(X^C X^c Y\\). أين وقع الخطأ؟', 'Paternal Meiosis I', 'المنصف الأول للأب', [['Maternal Meiosis II', 'الثاني للأم'], ['Paternal Meiosis II', 'الثاني للأب'], ['Maternal Meiosis I', 'الأول للأم']], 'Paternal X^C Y sperm requires Meiosis I failure.', 'اجتماع \\(X^C\\) و \\(Y\\) من الأب يثبت الأول.'],
    ['kl-mat', 'c', 'A heterozygous carrier mother and affected father have an \\(X^a X^a Y\\) son. Where did nondisjunction fail?', 'أم حاملة وأب مصاب أنجبا ابناً \\(X^a X^a Y\\). أين فشل الانفصال؟', 'Maternal Meiosis II', 'المنصف الثاني للأم', [['Maternal Meiosis I', 'الأول للأم'], ['Paternal Meiosis I', 'الأول للأب'], ['Paternal Meiosis II', 'الثاني للأب']], 'Duplicate maternal X^a copies mark Meiosis II.', 'تكرار الأليل نفسه يثبت المنصف الثاني.'],
    ['imp-tw', 'c', 'In the two-way imprinting table, paternal 15q loss causes Prader-Willi vs Angelman from mom. Why?', 'بجدول البصمة الثنائي، حذف ١٥ الأبوي يعطي برادر-ويلي والأمومي أنجلمان. لماذا؟', 'Parent-specific epigenetic silencing', 'إسكات مثيلة حسب الوالد', [11, 20, 7], 'Only one parent allele remains active.', 'تعمل نسخة واحدة فقط حسب الوالد.', ftw('Imprinting Table', 'جدول البصمة الثنائي', 'Loss', 'حذف', ['Paternal', 'Maternal'], ['أبوي', 'أمومي'], ['Syndrome', 'State'], ['متلازمة', 'حالة'], [['Prader-Willi', 'Mom Off'], ['Angelman', 'Dad Off']], [['برادر-ويلي', 'أم معطل'], ['أنجلمان', 'أب معطل']])],
    ['inv-lp', 'c', 'Why do paracentric inversion heterozygotes lose fertility after crossovers?', 'لمَ تقل خصوبة الانقلاب جانب السنترومير عند العبور؟', 'Forms dicentric and acentric fragments', 'تكوين قطع ثنائية وعديمة السنترومير', [7, 16, 18], 'Broken bridges delete essential genes.', 'تنكسر الجسور وتضيع الجينات.'],
    ['dco-3', 'e', 'In a three-point cross, the rarest 4/1000 progeny flip only the middle allele. Why?', 'بتهجين ثلاثي، تعكس أندر فئة الأليل الأوسط فقط. لماذا؟', 'Double crossovers between flankers', 'عبور مزدوج بين الطرفين', [18, 19, 14], 'Two crossovers swap the middle locus.', 'عبوران يبدلان الوسط فقط.'],
    ['int-tb', 't', 'In the interference table, expected DCO is 20 and observed is 8. Find interference.', 'بجدول التداخل، المتوقع ٢٠ والمشاهد ٨. احسب التداخل.', '0.60 (60% suppression)', '٠.٦٠ (تثبيط ٦٠٪)', [['0.40', '٠.٤٠'], ['1.40', '١.٤٠'], ['2.50', '٢.٥٠']], 'I = 1 - (8/20) = 0.60.', 'التداخل يساوي ١ ناقص ٠.٤٠.', ft('Interference Table', 'جدول التداخل', ['Exp', 'Obs', 'Interf'], ['متوقع', 'مشاهد', 'تداخل'], [['20', '8', '?']], [['20', '8', '؟']])],
    ['mat-ef', 'a', 'In snails, dextral D dominates d, yet Dd young of dd mom coil sinistrally. Why?', 'بالقواقع يسود \\(D\\)، لكن \\(Dd\\) من أم \\(dd\\) يلتف يسارياً. لماذا؟', 'Maternal effect via egg proteins', 'تأثير أمومي عبر بروتينات البويضة', [11, 20, 5], 'Mother mRNA directs early cleavage.', 'بروتينات الأم توجه الانقسام الأول.'],
    ['xist-p', 'c', 'On the Xist graph, coating an X drops expression to zero. How does Xist act?', 'بمنحنى \\(\\text{Xist}\\) في الرسم البياني، يهبط النسخ لصفر. كيف يعمل؟', 'Condenses X into a Barr body', 'يكثف الصبغي كجسم بار', [3, 6, 7], 'Recruits methylases to lock heterochromatin.', 'يكثف الكروماتين لإسكاته.', fpl('Xist Curve Graph', 'منحنى جسم بار', [0, 10], [0, 100], ['100*exp(-0.5*x)'], [[0, 100], [4, 13.5]])],
    ['rob-21', 'c', 'How can a healthy 45-chromosome 14;21 carrier parent have a Down child?', 'كيف ينجب أب سليم بـ ٤٥ صبغياً طفلاً بمتلازمة داون؟', 'Fused 14/21 and free 21 co-segregate', 'ينتقل الملتحم والحر ٢١ بمشيج واحد', [2, 16, 17], 'Fertilization creates three 21 copies.', 'يجمع الإخصاب ثلاث نسخ للصبغي ٢١.'],
  ]);

  const cEasy = buildCatRows(pfx, cats, dPool, `
e01|Segregation Law|قانون الانعزال|Separates allele pairs into gametes|يفصل الأليلات لأمشاج|Drives 3:1 split|نسبة ٣:١|1,13,18|0|1
e02|Independent Assort|التوزيع المستقل|Segregates unlinked loci randomly|يوزع الجينات عشوائياً|Separate chromosomes|صبغيات منفصلة|18,19,2|0|0
e03|Dominant Allele|الأليل السائد|Expresses in heterozygote and homozygote|يظهر بالهجين والنقي|Masks recessive|يخفي المتنحي|1,13,6|0|3
e04|Recessive Allele|الأليل المتنحي|Expresses only when homozygous|يظهر بالتماثل فقط|Hidden in carriers|مخبأ بالحامل|4,12,6|0|2
e05|Homozygous|المتماثل|Holds two identical alleles|يحمل أليلين متطابقين|One gamete type|نوع مشيجي واحد|5,13,1|0|5
e06|Heterozygous|الهجين|Holds one dominant and recessive|يحمل سائداً ومتنحياً|Carries hidden trait|ينقل المتنحي|4,17,2|0|4
e07|Test Cross|الاختباري|Pairs unknown with recessive|يزاوج بمتنحٍ نقي|1:1 if het|١:١ للهجين|0,6,14|0|7
e08|Monohybrid|التهجين الأحادي|Tracks one locus at 3:1|يتتبع صفة ٣:١|Single locus cross|صفة واحدة|14,15,6|0|8
e09|Dihybrid|التهجين الثنائي|Tracks two loci at 9:3:3:1|صفتان ٩:٣:٣:١|Sixteen boxes|١٦ احتمالاً|1,14,15|0|7
e10|Incomplete Dom|السيادة الوسطية|Blends heterozygotes into 1:2:1|مظهر وسطي ١:٢:١|Matches genotype ratio|تطابق النسب|0,6,14|0|10
e11|Codominance|السيادة المشتركة|Expresses both alleles equally|يظهر الأليلين معاً|AB blood type|فصيلة AB|1,6,14|0|9
e12|Multiple Alleles|الأليلات المتعددة|Provides 3+ population variants|ثلاثة بدائل أو أكثر|ABO system|فصائل الدم|1,10,15|0|10
e13|Homolog Pairs|الأزواج المتماثلة|Match loci from both parents|مواقع متناظرة أبوية|Pair in I|تقترن بالأول|2,17,7|1|13
e14|Sister Chromatids|الشقيقات|Join identical DNA at centromere|نسختان بسنترومير|Split in II|تنفصل بالثاني|3,17,7|1|12
e15|Diploid Cell|الخلية الثنائية|Carries two sets 2n|مجموعتان صبغيتان|Mitosis preserves|يحفظها المتساوي|16,17,2|1|15
e16|Haploid Gamete|المشيج الأحادي|Carries single set n|مجموعة مفردة|Meiosis yields|ينتج بالمنصف|17,16,2|1|14
e17|Synapsis Tetrad|الاقتران الرباعي|Aligns four chromatids closely|يرتب أربعة كروماتيدات|Enables crossovers|يهيئ للعبور|2,7,17|1|17
e18|Crossing Over|العبور الوراثي|Swaps non-sister chromatid DNA|يبادل قطعاً غير شقيقة|Makes recombinants|تراكيب جديدة|2,7,17|1|16
e19|Chiasmata|نقاط التصالب|Mark physical crossover sites|مواقع العبور|Hold tetrads|تثبت الرباعيات|2,7,17|1|17
e20|Metaphase I|الاستوائي الأول|Aligns homologs at equator|يصطف الأزواج بالوسط|Random orientation|توجيه عشوائي|2,3,17|1|20
e21|Anaphase I|الانفصالي الأول|Separates homologs to poles|يفصل المتماثلات|Halves 2n to n|ينصف الصيغة|2,3,17|1|19
e22|Anaphase II|الانفصالي الثاني|Separates sister chromatids|يفصل الشقيقين|Cleaves centromeres|يشطر السنترومير|3,17,19|1|20
e23|Autosomal Rec|المتنحية الجسمية|Skips generations equally|تتخطى الأجيال|Cystic fibrosis|التليف الكيسي|4,5,11|4|23
e24|Autosomal Dom|السائدة الجسمية|Appears every affected generation|بكل جيل مصاب|No silent carriers|بلا حاملين|5,12,11|4|22
e25|X-Recessive|المتنحية الجنسية|Passes mom-to-son mainly|من الأم للابن|No dad-son|لا تمر للابن|4,11,0|4|25
e26|Hemizygous Male|الذكر أحادي X|Expresses single X allele|يعبر عن أليل وحيد|One X and Y|صبغي مفرد|4,19,12|4|24
e27|Karyotype|الطراز الكروموسومي|Orders metaphase chromosomes|يرتب الصبغيات|Detects trisomy|يكشف التثلث|3,18,0|3|27
e28|SRY Switch|مفتاح التحديد الذكري|Triggers testis development|يحفز الخصية|On short Y|على الذكرية|19,5,11|3|26
`);

  const cMed = buildCatRows(pfx, cats, dPool, `
m01|Recessive Epistasis|التفوق المتنحي|Masks B when aa|يحجب الثاني بالتنحي|9:3:4 ratio|٩:٣:٤|0,15,6|2|1
m02|Dominant Epistasis|التفوق السائد|Blocks second with dominant|يوقف بسائد|12:3:1 squash|١٢:٣:١|14,15,0|2|0
m03|Complementary Genes|التكامل الجيني|Needs both dominant loci|يتطلب سائداً بالموقعين|9:7 petals|٩:٧|14,0,6|2|0
m04|Pleiotropy|تعدد الأثر|One gene alters many traits|جين لعدة صفات|Sickle-cell|فقر المنجلي|10,15,14|2|4
m05|Polygenic Trait|الوراثة الكمية|Sums additive loci smoothly|تجمع جينات متراكمة|2n+1 classes|تدرج متصل|0,14,15|2|3
m06|Lethal Allele|الأليل المميت|Kills homozygote leaving 2:1|يهلك المتماثل ٢:١|Manx cats|قطط مانكس|1,14,0|0|10
m07|Expressivity|تفاوت التعبير|Varies trait severity|تباين الشدة|Same genotype|طراز واحد|1,10,14|0|7
m08|Penetrance|النفاذية الناقصة|Leaves carriers unaffected|حامل بلا أعراض|Carrier fraction|نسبة الظهور|10,1,6|0|6
m09|Linked Coupling|الارتباط الجيني|Co-inherits >50% together|فوق ٥٠٪ معاً|Breaks 1:1:1:1|يكسر الحر|0,13,17|2|9
m10|Recombinant|الفئة العابرة|Forms via crossing over|تنشأ بالعبور|Rarer than parental|أقل من الأبوي|0,13,1|2|8
m11|Centimorgan|السنتيمورغان|Equals 1% crossover rate|١٪ تردد عبور|Map unit|وحدة خريطة|9,0,17|2|11
m12|50% Limit|سقف الخمسين|Caps observed recombination|يسقف العبور ٥٠٪|Mimics free assort|يحاكي الحر|18,0,10|2|10
m13|Reciprocal Cross|التزاوج العكسي|Swaps parental trait sexes|يبدل الجنسين|Tests X-link|يكشف \\(X\\)|11,0,4|4|14
m14|Barr Body|جسم بار|Silences one female X|يعطل صبغياً أنثوياً|Dosage balance|موازنة الجرعة|5,17,20|3|13
m15|X-Dominant|السائدة الجنسية|Father passes to all girls|من الأب للبنات|Zero to sons|صفر للذكور|5,11,4|4|15
m16|Y-Holandric|الهولاندرية|Father passes to all sons|من الأب للذكور|No females|بلا إناث|5,19,11|4|14
m17|Mitochondrial|الميتوكندريا|Mother passes to all kids|من الأم للجميع|Egg cytoplasm|سيتوبلازم البويضة|5,4,0|4|17
m18|2/3 Carrier Odds|احتمال الثلثين|Healthy sib carrier risk|احتمال الحامل ثلثين|Excludes aa|يستبعد المصاب|9,13,4|4|16
m19|Autopolyploidy|التضاعف الذاتي|Doubles own species sets|يضاعف النوع|Cytokinesis fail|فشل السيتوبلازم|17,7,2|1|19
m20|Allopolyploidy|التضاعف الهجين|Doubles hybrid sets fertile|يضاعف الهجين|Bread wheat|قمح الخبز|16,17,7|1|18
m21|Triploid 3n|عقم الثلاثي|Fails odd homolog pairing|يعجز عن القسمة|Seedless melons|بلا بذور|17,7,18|1|18
m22|Trisomy 21|تثلث ٢١|Extra 21 via nondisjunction|نسخة ٢١ ثالثة|Down syndrome|متلازمة داون|7,16,17|3|22
m23|Turner 45,X|أحادية تيرنر|45 chromosomes lacking X|٤٥ بنقص جنسي|Viable monosomy|الأحادية الحية|20,7,16|3|23
m24|Klinefelter XXY|كلاينفلتر|47,XXY male with Barr|ذكر بـ ٤٧ صبغياً|One Barr body|جسم بار واحد|21,7,16|3|22
m25|Null Retention|قبول الصفرية|Accepts chance when low|يقبل الصدفة|Fits Mendel|يطابق مندل|9,18,19|4|25
m26|Null Rejection|رفض الصفرية|Flags linkage above cutoff|يكشف ارتباطاً|p < 0.05|انحراف دال|8,9,18|4|24
m27|Degrees Freedom|درجات الحرية|Phenotype classes minus 1|الفئات ناقص ١|Independent of N|لا يتبع العدد|8,0,19|4|25
m28|Binomial Odds|ذي الحدين|Weights unordered birth orders|يزن ترتيب الولادات|Pascal weights|معاملات التوافيق|9,8,13|4|26
`);

  const cHard = buildCatRows(pfx, cats, dPool, `
h01|Meiosis I Error|عدم الانفصال الأول|100% aneuploid gametes|أمشاج مختلة كلها|Zero normal|صفر سليم|2,7,16|3|1
h02|Meiosis II Error|عدم الانفصال الثاني|50% normal 50% aneuploid|نصفها سليم|Sister duplicate|تكرار الأليل|7,16,17|3|0
h03|Reciprocal Swap|الانتقال المتبادل|Exchanges nonhomolog arms cleanly|يبادل بلا فقد|Unbalanced gametes|أمشاج مختلة|2,17,19|3|3
h04|Robertsonian|الالتحام الروبرتسوني|Fuses two acrocentrics to 45|يدمج ذراعين لـ ٤٥|Down carrier|حامل عائلي|21,2,16|3|2
h05|Philadelphia 9;22|صبغي فيلادلفيا|Fuses BCR-ABL leukemia kinase|يدمج جينين للوكيميا|Somatic translocation|انتقال جسدي|17,21,2|3|2
h06|Cri-du-Chat|حذف ٥ بي|Deletes 5p arm tip|يحذف طرف الخامس|Segmental loss|فقدان مقطعي|7,16,2|3|6
h07|Paracentric Inv|انقلاب جانب السنترومير|Flips one-arm forming bridges|يعكس ذراعاً واحداً|Acentric loss|قطع بلا سنترومير|7,17,19|3|7
h08|Pericentric Inv|انقلاب حول السنترومير|Flips across centromere|يشمل السنترومير|Changes arm ratio|يغير الطولين|7,16,2|3|6
h09|Gene Duplication|تضاعف الجينات|Creates paralogs to diverge|نسخ لوظائف جديدة|Globin family|الجلوبين|21,7,2|3|8
h10|Imprinting|البصمة الوراثية|Silences allele by parent|يسكت حسب الوالد|Gamete methyl|مثيلة الأمشاج|19,5,11|4|10
h11|Prader-Willi|برادر-ويلي|Loses active paternal 15q|يفقد الأبوي الفعال|Mom copy silent|الأمومي صامت|5,11,7|4|11
h12|Angelman|أنجلمان|Loses active maternal UBE3A|يفقد الأمومي الفعال|Dad copy silent|الأبوي صامت|5,11,7|4|10
h13|Uniparental Disomy|أحادية الوالدين|Both homologs from one parent|المتماثلان من أب|Unmasks imprinting|يكشف البصمة|2,7,19|3|9
h14|Lyonization|فسيفساء ليونيزيشن|Random X silencing patches|تعطيل عشوائي مرقع|Calico cats|قطط الكاليكو|5,11,20|3|14
h15|Xist RNA|رنا التعطيل|Coats Barr body in cis|يغلف الصبغي موضعياً|Heterochromatin|تكثيف صامت|7,2,11|3|13
h16|Three-Point Map|الخريطة الثلاثية|Orders loci via DCOs|يرتب بأندر فئة|Finds middle|يحدد الوسط|0,13,1|2|16
h17|Double Crossover|العبور المزدوج|Flips middle gene only|يبدل الوسط فقط|Rarest class|أندر فئة|0,19,1|2|15
h18|Interference|تداخل العبور|Suppresses nearby second crossover|يثبط العبور القريب|1 minus coincidence|١-التطابق|19,0,8|2|18
h19|Coincidence|معامل التطابق|Observed DCO over expected|المشاهد على المتوقع|Below 1 inhibits|أقل من ١|9,8,1|2|17
h20|Cis-Trans Phase|طور سيس وترانس|Coupling vs repulsion linkage|الاقتران مقابل التنافر|Parental ratio|وفرة الأبويين|0,13,14|2|15
h21|Maternal Effect|التأثير الأمومي|Sets axes via egg mRNA|محور برنا البويضة|Mom genotype|طراز الأم|11,19,4|4|20
h22|Plastid Spots|تبرقش البلاستيدات|Ovule plastids pass spots|عبر البويضة فقط|Ignores pollen|يهمل اللقاح|5,4,1|4|20
h23|Anticipation|الاستباق الثلاثي|Expands repeats across generations|تمدد التكرارات|Earlier onset|ظهور أبكر|1,14,15|3|23
h24|Phenocopy|المحاكاة البيئية|Non-genetic environmental mimic|محاكاة بلا طفرة|Not inherited|لا يورث|20,1,14|0|24
h25|Norm of Reaction|نطاق الاستجابة|Phenotype spread across environments|تنوع المظهر بيئياً|Hydrangea pH|لون الكوبية|1,14,20|0|23
h26|Heritability|التوريثية الواسعة|Genetic share of variance|حصة التباين الوراثي|Population metric|مقياس جماعي|19,9,1|4|26
h27|Linkage Diseq|عدم توازن الارتباط|Non-random haplotype blocks|ترابط الأليلات|Decays slowly|يتناقص ببطء|0,13,8|2|25
h28|LOD Score|مقياس لود|Log10 odds favoring linkage|لوغاريتم أرجحية الارتباط|Threshold >= 3|عتبة ٣|8,9,13|4|25
`);

  return assembleChapter160(ACT2BIO_DOMAINS, 'act2bio-mendelian-inheritance', {
    qEasy: [...qEasy1, ...qEasy2], qMed: [...qMed1, ...qMed2], qHard: [...qHard1, ...qHard2],
    bEasy, bMed, bHard, cEasy, cMed, cHard,
  }, 3);
}

function buildAct2BioCh4() {
  const pfx = 'a2b-ch4';
  const dPool = [
    ['A=T 2 bonds; G-C 3 bonds', 'الأدينين ثنائي والجوانين ثلاثي'],
    ['Pol extends 5-to-3 only', 'البوليميريز ٥ إلى ٣ فقط'],
    ['Helicase unzips H-bonds', 'الهيليكاز يفك الشوكة'],
    ['Ligase seals Okazaki nicks', 'الليجاز يلحم أوكازاكي'],
    ['Spliceosome cuts introns', 'التضفير يزيل الإنترونات'],
    ['Prokaryotes couple synthesis', 'البدائيات تقرن النسخ والترجمة'],
    ['Lac repressor blocks Pol', 'الكابح يسد المحفز'],
    ['Tryptophan locks trp repressor', 'التريبتوفان ينشط الكابح'],
    ['Acetylation loosens chromatin', 'الأسيتلة تفكك الكروماتين'],
    ['CpG methylation silences', 'مثيلة القواعد تسكت'],
    ['Intron-free cDNA fits bacteria', 'النسخة العكسية تناسب البكتيريا'],
    ['Phosphate pulls to anode', 'الفوسفات يجذب للمصعد'],
    ['Small bands run farther', 'القطع الأصغر أسرع'],
    ['Arabinose activates GFP', 'الأرابينوز يفعل التوهج'],
    ['Ampicillin kills non-plasmid', 'الأمبيسيلين يقتل غير المحولة'],
    ['gRNA guides Cas9 cut', 'الرنا المرشد يوجه القطع'],
    ['Taq resists 95°C heat', 'إنزيم التحمل يقاوم الحرارة'],
    ['ddNTP stops elongation', 'النيوكليوتيد الموقف ينهي'],
    ['siRNA slices target mRNA', 'التداخل يشطر الرسول'],
    ['Nonsense creates early stop', 'طفرة التوقف المبكر'],
    ['Frameshift scrambles codons', 'الإزاحة تربك القراءة'],
    ['Wobble pairs 3rd base', 'التذبذب يمرن الثالثة'],
    ['Alternative splicing mixes exons', 'التضفير البديل ينوع'],
  ];
  const cats = [
    ['DNA Replication', 'التضاعف الوراثي', 'Fork', 'الشوكة'],
    ['Transcription & RNA', 'النسخ والرنا', 'Nucleus', 'النواة'],
    ['Translation & Mutants', 'الترجمة والطفرات', 'Ribosome', 'الريبوزوم'],
    ['Gene Regulation', 'تنظيم الجينات', 'Operons', 'الأوبيرونات'],
    ['Biotech Assays', 'التقانة الحيوية', 'Lab Assay', 'المختبر'],
  ];
  const hMap = {
    r: ['Check 5-to-3 polarity and primers.', 'تذكر البناء ٥ إلى ٣ والبادئات.'],
    n: ['Track splicing before nuclear export.', 'تتبع النضج النووي قبل التصدير.'],
    o: ['Track inducer vs corepressor binding.', 'تحقق من المحفز والمعاون.'],
    e: ['Link acetylation/methylation to chromatin.', 'اربط الأسيتلة والمثيلة بالكروماتين.'],
    g: ['Smaller negative bands travel farther.', 'القطع الأصغر تهاجر أبعد.'],
    b: ['Match enzyme, donor, or agar marker.', 'طابق الإنزيم أو القالب أو الانتقاء.'],
  };
  const samples = [['phage', 'لاقم'], ['lacO', 'مشغل'], ['CRISPR', 'كريسبر'], ['TATA', 'تاتا'], ['insulin', 'أنسولين'], ['exon', 'إكسون'], ['telomere', 'تيلومير'], ['viral', 'فيروس']];

  const qEasy1 = qBatch({
    sub: `${pfx}-hbonds`, bIdx: 6, orgs: samples, ctxE: 'duplex bonds', ctxA: 'روابط اللولب',
    specs: [[20, 8], [24, 6], [30, 11], [18, 12], [25, 10], [40, 15], [36, 14], [50, 22]],
    gE: (s) => `\\(${s[0]}\\) bp with \\(${s[1]}\\) Adenines`, gA: (s) => `\\(${s[0]}\\) زوجاً بـ \\(${s[1]}\\) أدينين`,
    aE: 'total H-bonds', aA: 'الروابط الهيدروجينية',
    calc: (s, i, oE, oA) => {
      const gc = s[0] - s[1], v = 2 * s[1] + 3 * gc;
      return {
        val: v, py: `2 * ${s[1]} + 3 * (${s[0]} - ${s[1]})`, alts: [2 * s[0], 3 * s[0], v + 4, Math.max(10, v - 6)],
        sE: `\\(${s[1]}\\times 2 + ${gc}\\times 3 = ${v}\\) hydrogen bonds.`,
        sA: `\\(${s[1]}\\times 2 + ${gc}\\times 3 = ${v}\\) رابطة هيدروجينية.`,
        h1E: 'A=T has 2; G-C has 3.', h2E: `2(${s[1]})+3(${gc}).`,
        h1A: 'الأدينين اثنتان والجوانين ثلاث.', h2A: `٢(${s[1]})+٣(${gc}).`,
        fig: i === 1 ? ft(`H-Bonds (${oE})`, `روابط (${oA})`, ['bp', 'A=T', 'Bonds'], ['طول', 'أدينين', 'روابط'], [[String(s[0]), String(s[1]), '?']], [[String(s[0]), String(s[1]), '؟']])
          : i === 3 ? fb(`Pairs (${oE})`, `الأزواج (${oA})`, ['A=T', 'G-C'], ['ثنائي', 'ثلاثي'], [s[1], gc]) : {},
      };
    },
  });

  const qEasy2 = qBatch({
    sub: `${pfx}-codon-len`, bIdx: 7, orgs: samples, ctxE: 'RNA splicing', ctxA: 'التضفير',
    specs: [[1200, 759], [900, 507], [1800, 618], [2400, 957], [3000, 1500], [2100, 1053], [1500, 447], [2700, 942]],
    gE: (s) => `\\(${s[0]}\\) nt losing \\(${s[1]}\\) introns plus stop`, gA: (s) => `\\(${s[0]}\\) قاعدة تفقد \\(${s[1]}\\) إنتروناً وإيقافاً`,
    aE: 'amino acids', aA: 'الأحماض الأمينية',
    calc: (s, i, oE, oA) => {
      const c = s[0] - s[1] - 3, v = c / 3;
      return {
        val: v, py: `(${s[0]} - ${s[1]} - 3) / 3`, alts: [v + 1, Math.round((s[0] - 3) / 3), Math.round(s[1] / 3), v + 25],
        sE: `Coding length = \\(${c}\\) nt, giving \\(${v}\\) amino acids.`,
        sA: `يتبقى \\(${c}\\) قاعدة فتعطي \\(${v}\\) حمضاً أمينياً.`,
        h1E: 'Subtract introns and 3 stop bases.', h2E: `${c} / 3.`,
        h1A: 'اطرح الإنترونات وثلاث للإيقاف.', h2A: `${c} ÷ ٣.`,
        fig: i === 1 ? ft(`Splicing (${oE})`, `تضفير (${oA})`, ['Pre', 'Intron', 'AA'], ['أولي', 'إنترون', 'أحماض'], [[String(s[0]), String(s[1]), '?']], [[String(s[0]), String(s[1]), '؟']])
          : i === 3 ? fb(`RNA (${oE})`, `الرنا (${oA})`, ['Exons', 'Introns'], ['إكسون', 'إنترون'], [s[0] - s[1], s[1]]) : {},
      };
    },
  });

  const qMed1 = qBatch({
    sub: `${pfx}-pcr-amp`, bIdx: 8, orgs: samples, ctxE: 'PCR doubling', ctxA: 'مضاعفة البلمرة',
    specs: [[1, 6], [2, 5], [3, 4], [1, 8], [5, 4], [4, 6], [2, 7], [3, 6]],
    gE: (s) => `\\(${s[0]}\\) copies over \\(${s[1]}\\) cycles`, gA: (s) => `\\(${s[0]}\\) نسخ عبر \\(${s[1]}\\) دورات`,
    aE: 'final copies', aA: 'النسخ النهائية',
    calc: (s, i, oE, oA) => {
      const v = s[0] * Math.pow(2, s[1]);
      return {
        val: v, py: `${s[0]} * 2**${s[1]}`, alts: [v * 2, Math.max(2, Math.round(v / 2)), s[0] * s[1] * 2, v + 16],
        sE: `Exponential doubling: \\(${s[0]} \\times 2^{${s[1]}} = ${v}\\).`,
        sA: `المضاعفة الأسية تنتج \\(${v}\\) نسخة.`,
        h1E: 'Copies double each PCR cycle.', h2E: `${s[0]} × 2^${s[1]}.`,
        h1A: 'تتضاعف النسخ بكل دورة.', h2A: `${s[0]} × ٢^${s[1]}.`,
        fig: i === 1 ? ft(`PCR (${oE})`, `بلمرة (${oA})`, ['N0', 'Cyc', 'Out'], ['بدء', 'دورات', 'ناتج'], [[String(s[0]), String(s[1]), '?']], [[String(s[0]), String(s[1]), '؟']])
          : i === 3 ? fb(`PCR (${oE})`, `بلمرة (${oA})`, ['Start', 'Cycles'], ['بدء', 'دورات'], [s[0], s[1]]) : {},
      };
    },
  });

  const qMed2 = qBatch({
    sub: `${pfx}-digest-bp`, bIdx: 9, orgs: samples, ctxE: 'plasmid digest', ctxA: 'هضم البلازميد',
    specs: [[8400, 3200, 2900], [9600, 4100, 3600], [7200, 2800, 2600], [12000, 5200, 4300], [15000, 6400, 5100], [10800, 4700, 3900], [6800, 2400, 2100], [14200, 5800, 4900]],
    gE: (s) => `\\(${s[0]}\\) bp ring cut into \\(${s[1]}, ${s[2]}\\) bp and a 3rd band`,
    gA: (s) => `حلقة \\(${s[0]}\\) منقطعة لـ \\(${s[1]}, ${s[2]}\\) وثالثة`,
    aE: 'third band (bp)', aA: 'الحزمة الثالثة',
    calc: (s, i, oE, oA) => {
      const v = s[0] - (s[1] + s[2]);
      return {
        val: v, py: `${s[0]} - (${s[1]} + ${s[2]})`, alts: [v + 400, Math.max(300, v - 500), s[1] + s[2], v * 2],
        sE: `Missing band = \\(${s[0]} - (${s[1]}+${s[2]}) = ${v}\\) bp.`,
        sA: `طول الحزمة الثالثة يساوي \\(${v}\\) زوجاً قاعدياً.`,
        h1E: 'Fragments sum to total bp.', h2E: `${s[0]} - ${s[1] + s[2]}.`,
        h1A: 'المجموع يساوي طول البلازميد.', h2A: `${s[0]} - ${s[1] + s[2]}.`,
        fig: i === 1 ? ft(`Digest (${oE})`, `قطع (${oA})`, ['All', 'B1', 'B2', 'B3'], ['كل', 'ق١', 'ق٢', 'ق٣'], [[String(s[0]), String(s[1]), String(s[2]), '?']], [[String(s[0]), String(s[1]), String(s[2]), '؟']])
          : i === 3 ? fb(`Bands (${oE})`, `حزم (${oA})`, ['B1', 'B2'], ['ق١', 'ق٢'], [s[1], s[2]]) : {},
      };
    },
  });

  const qHard1 = qBatch({
    sub: `${pfx}-transform-eff`, bIdx: 10, orgs: samples, ctxE: 'transformation', ctxA: 'التحول البكتيري',
    specs: [[40, 1, 10, 5, 100], [60, 1, 10, 1, 20], [45, 2, 10, 1, 10], [80, 1, 5, 1, 25], [35, 1, 10, 1, 10], [55, 2, 10, 5, 100], [30, 1, 5, 2, 100], [50, 1, 10, 2, 100]],
    gE: (s) => `\\(${s[0]}\\) colonies from \\(${s[1]}/${s[2]}\\) of \\(${s[3]}/${s[4]}\\,\\mu\\text{g}\\) DNA`,
    gA: (s) => `\\(${s[0]}\\) مستعمرة من \\(${s[1]}/${s[2]}\\) لـ \\(${s[3]}/${s[4]}\\) ميكروغرام`,
    aE: 'colonies per ug', aA: 'الكفاءة لكل ميكروغرام',
    calc: (s, i, oE, oA) => {
      const v = (s[0] * (s[2] / s[1]) * s[4]) / s[3];
      return {
        val: v, py: `(${s[0]} / sp.Rational(${s[1]}, ${s[2]})) / sp.Rational(${s[3]}, ${s[4]})`,
        alts: [Math.round(v / 10), v * 2, s[0] * 100, v + 2000],
        sE: `Full-tube colonies = \\(${(s[0] * s[2]) / s[1]}\\); divide by DNA = \\(${v}\\).`,
        sA: `إجمالي الأنبوبة \\(${(s[0] * s[2]) / s[1]}\\) مقسوماً على الكتلة = \\(${v}\\).`,
        h1E: 'Scale colonies to full tube first.', h2E: `Tube = ${(s[0] * s[2]) / s[1]}.`,
        h1A: 'اضرب بمقلوب الكسر المنشور أولاً.', h2A: `الإجمالي ${(s[0] * s[2]) / s[1]}.`,
        fig: i === 1 ? ft(`Transform (${oE})`, `تحول (${oA})`, ['Col', 'Frac', 'ug', 'Eff'], ['مستعمرة', 'كسر', 'كتلة', 'كفاءة'], [[String(s[0]), `${s[1]}/${s[2]}`, `${s[3]}/${s[4]}`, '?']], [[String(s[0]), `${s[1]}/${s[2]}`, `${s[3]}/${s[4]}`, '؟']])
          : i === 3 ? fb(`Colonies (${oE})`, `المستعمرات (${oA})`, ['Colonies', 'Scale'], ['مستعمرات', 'معامل'], [s[0], Math.round(s[2] / s[1])]) : {},
      };
    },
  });

  const qHard2 = qBatch({
    sub: `${pfx}-serial-cfu`, bIdx: 11, orgs: samples, ctxE: 'serial dilution', ctxA: 'التخفيف',
    specs: [[65, 1, 10, 4], [42, 1, 10, 3], [84, 2, 10, 4], [38, 1, 10, 5], [72, 2, 10, 3], [51, 1, 10, 4], [96, 2, 10, 4], [54, 1, 10, 3]],
    gE: (s) => `\\(${s[1]}/${s[2]}\\) mL of \\(10^{-${s[3]}}\\) giving \\(${s[0]}\\) colonies`,
    gA: (s) => `\\(${s[1]}/${s[2]}\\) مل بتخفيف \\(10^{-${s[3]}}\\) أعطت \\(${s[0]}\\) مستعمرة`,
    aE: 'CFU/mL', aA: 'التركيز لكل مل',
    calc: (s, i, oE, oA) => {
      const v = (s[0] * s[2] * Math.pow(10, s[3])) / s[1];
      return {
        val: v, py: `(${s[0]} * sp.Integer(10)**${s[3]}) / sp.Rational(${s[1]}, ${s[2]})`,
        alts: [Math.round(v / 10), v * 10, s[0] * Math.pow(10, s[3]), v + 100000],
        sE: `Titer = \\(${s[0]} / (${s[1]}/${s[2]} \\times 10^{-${s[3]}}) = ${v}\\) CFU/mL.`,
        sA: `التركيز الأصلي يساوي \\(${v}\\) خلية لكل مل.`,
        h1E: 'Divide by plated mL and dilution.', h2E: `Scale by 10^${s[3]}.`,
        h1A: 'اقسم على الحجم ومعامل التخفيف.', h2A: `اضرب في ١٠^${s[3]}.`,
        fig: i === 1 ? ft(`Titer (${oE})`, `تركيز (${oA})`, ['Col', 'mL', 'Dil', 'CFU'], ['مستعمرة', 'مل', 'تخفيف', 'تركيز'], [[String(s[0]), `${s[1]}/${s[2]}`, `10^-${s[3]}`, '?']], [[String(s[0]), `${s[1]}/${s[2]}`, `10^-${s[3]}`, '؟']])
          : i === 3 ? fb(`Dilution (${oE})`, `التخفيف (${oA})`, ['Colonies', 'Exp'], ['مستعمرات', 'أس'], [s[0], s[3]]) : {},
      };
    },
  });

  const bEasy = buildBespRows(pfx, dPool, hMap, [
    ['antiparallel', 'r', 'Why are Okazaki fragments needed on the lagging strand?', 'لمَ تتكون قطع أوكازاكي على الشريط المتأخر؟', 'Pol builds 5-to-3 only', 'يبني البوليميريز ٥ إلى ٣ فقط', [0, 3, 4], 'Fork opens opposite synthesis polarity.', 'انفتاح الشوكة يعاكس اتجاه البناء.'],
    ['gel-bars', 'g', 'In the gel bar chart, which band migrates farthest to 38 mm?', 'بمخطط الأعمدة للهلام، أي حزمة تصل ٣٨ ملم؟', 'Smallest 0.5 kb band', 'القطعة الأصغر ٠.٥ كيلو', [11, ['Largest 10 kb band', 'الأكبر ١٠ كيلو'], ['Neutral lipids', 'الدهون']], 'Tiny pieces weave faster through pores.', 'الصغيرة أسرع بالمسام.', fb('Gel Distance (mm)', 'الهجرة (ملم)', ['10 kb', '4 kb', '0.5 kb'], ['١٠ كيلو', '٤ كيلو', '٠.٥ كيلو'], [8, 16, 38])],
    ['pglo-tbl', 'b', 'In the pGLO table, Amp colonies stay white without Arabinose. Why?', 'بجدول التحول، تبقى مستعمرات المضاد بيضاء بلا أرابينوز. لماذا؟', 'Arabinose activates PBAD GFP', 'الأرابينوز يفعل جين التوهج', [14, 15, 6], 'Resistance is always on; glow needs sugar.', 'المقاومة دائمة والتوهج بالسكر.', ft('pGLO Table', 'جدول التحول', ['Medium', 'Growth', 'Glow'], ['وسط', 'نمو', 'توهج'], [['LB+Amp', 'White', 'No'], ['LB+Amp+Ara', 'Green', 'Yes']], [['مضاد', 'أبيض', 'لا'], ['مضاد+سكر', 'أخضر', 'نعم']])],
    ['charg-pie', 'r', 'In the viral DNA pie chart (22% C), find Adenine percentage.', 'بالمخطط الدائري (٢٢٪ سايتوزين)، ما نسبة الأدينين؟', '28% Adenine', '٢٨٪ أدينين', [['22%', '٢٢٪'], ['44%', '٤٤٪'], ['56%', '٥٦٪']], 'In dsDNA A+C = 50%, leaving 28%.', 'مجموع الأدينين والسايتوزين ٥٠٪.', fp('DNA Bases (%)', 'القواعد (%)', [{ label: 'C (22%)', value: 22 }, { label: 'G (22%)', value: 22 }, { label: 'A+T (56%)', value: 56 }], [{ label: 'سايتوزين (22%)', value: 22 }, { label: 'جوانين (22%)', value: 22 }, { label: 'أدينين+ثايمين (56%)', value: 56 }])],
    ['meselson', 'r', 'Heavy N15 bacteria replicate once in N14. What band appears?', 'تضاعفت بكتيريا ثقيلة مرة بوسط خفيف. أي حزمة تظهر؟', 'One hybrid N15/N14 band', 'حزمة هجينة وسطية واحدة', [['Two heavy/light bands', 'حزمتان منفصلتان'], ['Pure heavy only', 'ثقيلة فقط'], ['Pure light only', 'خفيفة فقط']], 'Semi-conservative keeps one old strand.', 'يحفظ شريطاً قديماً مع جديد.'],
    ['venn-pe', 'n', 'In the Venn comparison, which belongs only in Eukaryotes?', 'بمخطط فن، أي خطوة تختص بالحقيقيات؟', 'Intron splicing and 5-prime cap', 'حذف الإنترون وإضافة القبعة', [5, ['RNA Pol synthesis', 'نسخ البوليميريز'], ['Ribosome translation', 'ترجمة الريبوسوم']], 'Only eukaryotes process pre-mRNA in nuclei.', 'تعالج الحقيقيات الرسول بالنواة.', fv('Pro vs Eukaryote', 'بدائيات وحقيقيات', 'Prokaryote', 'بدائيات', 'Eukaryote', 'حقيقيات', 2, 4, 5)],
    ['mrna-seq', 'n', 'Template 3-prime TACGGCATT 5-prime transcribes into what mRNA?', 'قالب \\(3\\prime\\text{-TACGGCATT-}5\\prime\\) ينسخ أي \\(\\text{mRNA}\\)؟', '5-prime AUGCCGUAA 3-prime', '٥ إلى ٣ \\(\\text{AUGCCGUAA}\\)', [['5-prime ATGCCGTAA 3-prime', 'بالثايمين'], ['3-prime AUGCCGUAA 5-prime', 'معكوس الاتجاه'], ['5-prime UACGGCAUU 3-prime', 'غير متكامل']], 'RNA substitutes U for T 5-to-3.', 'يدمج اليوراسيل ويمتد ٥ إلى ٣.'],
    ['lac-glc', 'o', 'Why is lac transcription weak when glucose and lactose coexist?', 'لمَ يضعف نسخ اللاكتوز مع وجود الجلوكوز؟', 'Glucose lowers cAMP disabling CAP', 'يخفض الجلوكوز \\(\\text{cAMP}\\) ويعطل المنشط', [6, 7, 15], 'High glucose disables CAP positive boost.', 'الجلوكوز يوقف التنشيط الإيجابي.'],
    ['nl-tm', 'r', 'On the Tm number line, X melts at 74°C and Y at 89°C. Which is GC-rich?', 'بخط الأعداد، تذوب س عند ٧٤ و ص عند ٨٩. أيهما أغنى بـ \\(\\text{G-C}\\)؟', 'Sample Y (more triple H-bonds)', 'العينة ص لكثرة الروابط الثلاثية', [['Sample X (A-T rich)', 'العينة س الغنية بالثنائي'], ['Equal GC% in both', 'نسبة متساوية'], ['Neither uses H-bonds', 'كلاهما بلا روابط']], 'Three H-bonds raise melting temperature.', 'الروابط الثلاثية ترفع الانصهار.', fnl('Melting Tm (°C)', 'الانصهار', 65, 95, 5, [{ x: 74, label: 'X' }, { x: 89, label: 'Y' }], [{ x: 74, label: 'س' }, { x: 89, label: 'ص' }])],
    ['cdna', 'b', 'Why clone human insulin via cDNA in bacteria instead of genomic DNA?', 'لمَ نزرع \\(\\text{cDNA}\\) للأنسولين بالبكتيريا بدل الجين الخام؟', 'Bacteria lack intron spliceosomes', 'تفتقر البكتيريا لأجسام حذف الإنترون', [16, 17, 1], 'cDNA copies mature spliced mRNA cleanly.', 'النسخة العكسية تخلو من الإنترون.'],
  ]);

  const bMed = buildBespRows(pfx, dPool, hMap, [
    ['tw-op', 'o', 'In the two-way lac table, operator mutants stay ON without lactose. Why?', 'بجدول اللاكتوز الثنائي، طفرة المشغل تعمل بلا سكر. لماذا؟', 'Mutant operator blocks repressor', 'تلف المشغل يمنع الكابح', [7, 13, 14], 'RNA Pol transcribes constitutively.', 'يعمل النسخ باستمرار بلا كابح.', ftw('Lac Table', 'جدول اللاكتوز الثنائي', 'Strain', 'سلالة', ['WT', 'lacO^c'], ['طبيعي', 'طفرة'], ['No Lac', 'Lac'], ['بلا', 'مع'], [['Off', 'On'], ['On', 'On']], [['متوقف', 'نشط'], ['نشط', 'نشط']])],
    ['gel-pl', 'g', 'On the gel standard graph, how is an unknown band sized?', 'بمنحنى الهلام في الرسم البياني، كيف يُحدد طول حزمة؟', 'Interpolate kb from ladder curve', 'إسقاط المسافة على منحنى السلم', [12, 16, 17], 'Distance scales linearly with log10(kb).', 'المسافة تتبع لوغاريتم الطول.', fpl('Gel Ladder Graph', 'منحنى الهلام', [0.5, 12], [0, 45], ['32-20*log10(x)'], [[0.5, 38], [2, 26], [8, 14]])],
    ['lac-sup', 'o', 'A super-repressor cannot bind allolactose. Predict lac state in lactose.', 'كابح فائق لا يربط الألولاكتوز. ما حالة الأوبيرون باللاكتوز؟', 'Locked permanently OFF', 'مقفل دائماً غير قابل للتحفيز', [['Constitutively ON', 'نشط دائماً'], ['Glucose activated', 'ينشط بالجلوكوز'], ['Cleaved by RISC', 'يُقطع بالتداخل']], 'Repressor stays clamped onto operator.', 'يبقى الكابح ملتصقاً بالمشغل.'],
    ['hdac', 'e', 'How does HDAC deacetylation repress a nearby human gene?', 'كيف يثبط نزع الأسيتيل نسخ جين مجاور؟', 'Restores positive histone DNA grip', 'يعيد شحنة الهستون فيتكثف اللولب', [8, 4, 19], 'Tight heterochromatin hides promoter.', 'تكثف الكروماتين يحجب المحفز.'],
    ['sang-tb', 'b', 'In the Sanger table, shortest bands end at ddA then ddC. How read?', 'بجدول سانغر، أقصر الحزم عند \\(\\text{ddA}\\) ثم \\(\\text{ddC}\\). كيف يُقرأ؟', 'Shortest fastest band upward 5-to-3', 'من أصغر حزمة صعوداً ٥ إلى ٣', [12, 16, 1], 'Smallest pieces run fastest to bottom.', 'الأصغر تسبق نحو الأسفل.', ft('Sanger Table', 'جدول سانغر', ['Band', 'ddNTP', 'Base'], ['حزمة', 'موقف', 'قاعدة'], [['Shortest', 'ddATP', 'A'], ['Next', 'ddCTP', '?']], [['الأقصر', 'موقف أ', 'A'], ['التالي', 'موقف ج', '؟']])],
    ['enhanc', 'e', 'How does an enhancer 30 kb upstream activate a eukaryotic promoter?', 'كيف ينشط معزز بعيد ٣٠ كيلو قاعدة المحفز الحقيقي؟', 'DNA bending loops enhancer to promoter', 'ثني اللولب لوصل المعزز بالمحفز', [5, 18, 22], 'Looping brings activators to Pol II.', 'الحلقة تقرب المنشطات للبدء.'],
    ['sirna-b', 'e', 'In the RNAi bar chart, siRNA drops mRNA 92 to 7 with steady DNA. Name it.', 'بمخطط الأعمدة، خفض \\(\\text{siRNA}\\) الرسول من ٩٢ إلى ٧ بثبات الجين. سمّه.', 'RISC-mediated mRNA slicing', 'تقطيع الرسول بمعقد \\(\\text{RISC}\\)', [9, 19, 20], 'Silences transcripts post-transcriptionally.', 'إسكات بعد النسخ بلا طفرة.', fb('RNAi Assay', 'تأثير التداخل', ['DNA', 'Ctrl mRNA', 'siRNA'], ['جين', 'ضابط', 'مثبط'], [90, 92, 7])],
    ['trp-op', 'o', 'What happens in the trp operon when tryptophan rises?', 'ماذا يحدث لأوبيرون التربتوفان عند وفرته؟', 'Tryptophan activates repressor halting Pol', 'ينشط التربتوفان الكابح لإغلاق النسخ', [6, 13, 14], 'Corepressor feedback stops synthesis.', 'الكبح الراجع يوقف البناء.'],
    ['wobble', 'n', 'Mutating GGU to GGC still encodes Glycine. Explain why.', 'تبديل \\(\\text{GGU}\\) إلى \\(\\text{GGC}\\) بقي جلايسين. لماذا؟', 'Code redundancy and 3rd-base wobble', 'ترادف الشيفرة وتذبذب الثالثة', [19, 20, 4], 'Silent swap leaves polypeptide unchanged.', 'الطفرة الصامتة تحفظ البروتين.'],
  ]);

  const bHard = buildBespRows(pfx, dPool, hMap, [
    ['mero', 'o', 'Partial diploid \\(I^+ O^c Z^- / I^- O^+ Z^+\\) expresses Z how?', 'ثنائي الصيغة \\(I^+ O^c Z^- / I^- O^+ Z^+\\) ينظم \\(Z\\) كيف؟', 'Inducible (ON with lactose only)', 'قابل للتحفيز باللاكتوز فقط', [6, 13, ['Constitutively ON', 'نشط باستمرار']], 'Diffusible I+ controls cis O+ Z+.', 'الكابح المنتشر ينظم النسخة السليمة.'],
    ['telo', 'r', 'Why do linear chromosomes shorten slightly without telomerase?', 'لمَ تقصر الصبغيات الخطية دون تيلوميراز؟', 'Primer removal leaves gap without 3-prime OH', 'نزع البادئ يترك فجوة بلا طرف ٣', [2, 3, 21], 'Polymerase needs upstream 3-prime OH.', 'يعجز البوليميريز عن ملء النهاية.'],
    ['trp-at', 'o', 'How does trp attenuation sense low tryptophan rapidly?', 'كيف يكشف توهين التربتوفان نقصه سريعاً؟', 'Ribosome stalls forming 2-3 antiterminator', 'تعثر الريبوزوم يكون حلقة منع الإيقاف', [6, 7, 19], 'Coupled translation tunes hairpin fold.', 'الترجمة الفورية تضبط الإيقاف.'],
    ['tw-map', 'g', 'In the two-way digest table, 10 kb gives EcoRI (6,4), BamHI (7,3), both (4,3,3). Place sites.', 'بجدول الهضم الثنائي، ١٠ كيلو أعطى (٦،٤) و(٧،٣) ومعاً (٤،٣،٣). أين المواقع؟', 'At 3 kb and 6 kb from one end', 'عند ٣ و ٦ كيلو من أحد الطرفين', [['At 4 and 5 kb', 'عند ٤ و ٥'], ['At 2 and 8 kb', 'عند ٢ و ٨'], ['Single site at 5 kb', 'موقع عند ٥']], 'EcoRI 6 kb split into 3+3; 4 stayed.', 'انشطرت الـ ٦ إلى ٣ و ٣.', ftw('Double-Digest Table', 'جدول الهضم الثنائي', 'Enzyme', 'إنزيم', ['EcoRI', 'BamHI', 'Both'], ['أول', 'ثانٍ', 'معاً'], ['Bands', 'Cnt'], ['أطوال', 'عدد'], [['6,4', '2'], ['7,3', '2'], ['4,3,3', '3']], [['٦،٤', '٢'], ['٧،٣', '٢'], ['٤،٣،٣', '٣']])],
    ['cpg', 'e', 'How do identical twins diverge in adult cancer risk despite matching DNA?', 'كيف يتباين خطر السرطان بين توأمين متطابقين؟', 'Divergent CpG methylation and histone marks', 'تباين مثيلة \\(\\text{CpG}\\) والهستون', [19, 20, 1], 'Epigenetic changes shift gene activity.', 'التغير فوق الجيني يبدل التعبير.'],
    ['hdr', 'b', 'Supplying donor DNA with Cas9 fixes a mutation via which pathway?', 'إضافة قالب \\(\\text{DNA}\\) مع \\(\\text{Cas9}\\) تصلح بأي مسار؟', 'Homology-directed repair (HDR)', 'الإصلاح الموجه بالتناظر', [['NHEJ knockout', 'الربط العشوائي'], ['Intron splicing', 'تضفير الإنترون'], ['Ames reversion', 'ارتداد أميس']], 'HDR copies donor template accurately.', 'ينسخ القالب المصلح بدقة.'],
    ['iso-tb', 'n', 'In the splicing table, 4 optional exons give 16 isoforms. What does this resolve?', 'بجدول التضفير، ٤ إكسونات تعطي ١٦ بروتيناً. ما تفسير ذلك؟', 'One gene yields multiple tissue proteins', 'الجين الواحد ينتج بروتينات عدة', [10, 4, 15], 'Alternative splicing expands proteome.', 'التضفير البديل يضاعف البروتينات.', ft('Isoform Table', 'جدول التضفير', ['Exons', 'Isoforms'], ['إكسونات', 'بروتينات'], [['2', '4'], ['4', '16']], [['٢', '٤'], ['٤', '١٦']])],
    ['qpcr-p', 'b', 'On the qPCR graph, sample A hits threshold at cycle 16 vs 22 for B. Compare templates.', 'بمنحنى \\(\\text{qPCR}\\) في الرسم البياني، عبرت أ عند ١٦ وب عند ٢٢. قارن البداية.', 'Sample A had 64-fold more template', 'بدأت أ بأربع وستين ضعف ب', [16, 17, ['B had 6-fold more', 'ب بستة أضعاف']], '6 fewer cycles = 2^6 = 64× higher.', 'ست دورات أبكر تساوي ٢^٦.', fpl('RT-qPCR Curve Graph', 'منحنى عتبة البلمرة', [0, 28], [0, 100], ['100/(1+exp(-0.6*(x-16)))', '100/(1+exp(-0.6*(x-22)))'], [[16, 50], [22, 50]])],
    ['prf-ex', 'r', 'What happens if DNA Pol III loses 3-to-5 exonuclease proofreading?', 'ماذا يحدث إذا فقد بوليميريز \\(\\text{DNA}\\) التصحيح ٣ إلى ٥؟', 'Mutation rate spikes from mismatches', 'تقفز الطفرات لبقاء الأخطاء', [2, 3, 19], '3-to-5 exonuclease removes mispaired bases.', 'يزيل النشاط العكسي الأخطاء فوراً.'],
  ]);

  const cEasy = buildCatRows(pfx, cats, dPool, `
e01|Antiparallel|اللولب المتعاكس|Orients strands 5-to-3 vs 3-to-5|اتجاهان متعاكسان|Base-pair fit|تكامل القواعد|1,2,4|0|1
e02|Phosphodiester|الفوسفوداي إستر|Links 3-prime sugar to 5-prime P|تربط السكر بالفوسفات|Covalent rail|عمود تساهمي|0,2,11|0|0
e03|Chargaff Rule|قاعدة تشارجاف|Equates A=T and G-C shares|تساوي الأزواج القاعدية|Constant width|ثبات القطر|1,2,3|0|0
e04|Semi-Conserv|شبه المحافظ|Keeps one old strand per duplex|يحفظ شريطاً قديماً|Meselson proof|تجربة الكثافة|1,2,4|0|4
e05|Helicase|الهيليكاز|Unzips H-bonds at fork|يفك روابط الشوكة|Uses ATP|يستهلك طاقة|1,3,4|0|11
e06|Primase|البرايميز|Lays RNA primer 3-prime OH|يبني بادئ رنا|Starts synthesis|يبدأ البناء|2,3,4|0|6
e07|DNA Pol III|بوليميريز ٣|Extends 5-to-3 and proofreads|يمدد ويصحح|Main replicase|الإنزيم الرئيس|2,3,4|0|7
e08|DNA Pol I|بوليميريز ١|Swaps RNA primers for DNA|يستبدل البادئ بدنا|Leaves nick|يترك شقاً|2,4,6|0|8
e09|DNA Ligase|الليجاز|Seals Okazaki backbone nicks|يلحم أوكازاكي|Completes lagging|يتم المتأخر|1,2,4|0|10
e10|Leading|الشريط القائد|Synthesizes smoothly toward fork|ينمو متصلاً للشوكة|One primer|بادئ واحد|2,3,4|0|10
e11|Okazaki|قطع أوكازاكي|Build lagging strand backward|تبني المتأخر متقطعاً|Many primers|بادئات عدة|1,2,4|0|9
e12|Topoisomerase|التوبوأيزوميريز|Relieves fork supercoil tension|يزيل توتر الالتفاف|Cuts and rejoins|يقطع ويلحم|1,3,6|0|4
e13|Promoter|المحفز|Recruits RNA Pol to start|يجذب البوليميريز للبدء|TATA box|تسلسل البدء|1,2,6|1|13
e14|Template|الشريط القالب|3-to-5 blueprint for mRNA|قالب ٣ إلى ٥|Antisense copy|مكمل للمشفر|1,2,3|1|12
e15|5-Prime Cap|قبعة الخامس|Protects mRNA and binds ribosome|تحمي وتربط الريبوسوم|Nuclear cap|تضاف بالنواة|5,1,2|1|15
e16|Poly-A Tail|ذيل الأدينين|Guards 3-prime end from decay|يحمي الطرف الثالث|Aids export|يسهل التصدير|5,1,3|1|14
e17|Spliceosome|جسيم التضفير|Removes introns joining exons|يزيل الإنترون|snRNP complex|رنا نووي|5,1,2|1|13
e18|Triplet Codon|الكودون الثلاثي|Codes one amino per 3 bases|يشفر كل ثلاث|Universal key|شيفرة شاملة|4,5,1|2|18
e19|Anticodon|مضاد الكودون|Pairs antiparallel with mRNA|يتكامل مع الكودون|Delivers amino|يوصل الحمض|4,5,2|2|17
e20|Start AUG|كودون البدء|Inserts initial Methionine|يدرج الميثيونين|Sets frame|يضبط الإطار|4,19,20|2|20
e21|Release Factor|عامل الإطلاق|Cleaves peptide at stop|يحرر عند الإيقاف|Ends translation|ينهي الترجمة|4,20,21|2|19
e22|Ribozyme|رايبوزيم الببتيد|Builds peptide bond via rRNA|يبني الرابطة بالرنا|RNA catalysis|حفز رنوي|4,19,20|2|18
e23|Silent|الطفرة الصامتة|Preserves amino via wobble|تحفظ الحمض|3rd base swap|القاعدة الثالثة|19,20,18|2|23
e24|Missense|الطفرة المغلوطة|Replaces one amino acid|تستبدل حمضاً|Sickle swap|تبدل المنجلي|19,20,21|2|24
e25|Nonsense|غير المعبرة|Introduces premature stop|توقفاً مبكراً|Truncates chain|تقصر السلسلة|20,21,18|2|25
e26|Frameshift|طفرة الإزاحة|Shifts downstream codon reading|تزيح القراءة|Non-3 indel|إضافة أو حذف|19,21,18|2|22
e27|Restriction|إنزيم القطع|Cleaves palindromic DNA sites|يقطع بتناظر|Sticky ends|نهايات لزجة|11,12,16|4|27
e28|Anode Pull|الهجرة للمصعد|Moves negative DNA to positive|تجذب للموجب|Sorts by bp|تفصل بالطول|16,17,10|4|26
`);

  const cMed = buildCatRows(pfx, cats, dPool, `
m01|Allolactose|الألولاكتوز|Inactivates lac repressor ON|يعطل الكابح|Inducible switch|مفتاح تحفيز|7,8,9|3|1
m02|Lac Repressor|كابح اللاكتوز|Blocks operator without lactose|يسد المشغل|lacI gene|جين منظم|7,8,10|3|0
m03|CAP-cAMP|منشط الجلوكوز|Boosts lac when glucose drops|يرفع النسخ|Positive boost|تنشيط إيجابي|6,7,9|3|1
m04|Trp Corepress|معاون التربتوفان|Locks trp repressor when rich|يثبت الكابح|Feedback off|تثبيط راجع|6,8,9|3|0
m05|Acetylation|أسيتلة الهستون|Loosens euchromatin for Pol|تفكك الكروماتين|Neutralizes charge|تعادل الشحنة|9,6,4|3|5
m06|HDAC|نزع الأسيتيل|Compacts heterochromatin silencing|تكثف الكروماتين|Counteracts HAT|تعاكس الأسيتلة|8,4,6|3|4
m07|Methylation|مثيلة القواعد|Silences promoters across mitosis|تسكت المحفزات|Epigenetic tag|وسم فوق جيني|8,4,6|3|5
m08|Enhancer|المعزز البعيد|Loops DNA to activate start|يثني اللولب|Binds activators|يربط المنشطات|6,7,9|3|8
m09|General TFs|عوامل النسخ|Anchor RNA Pol II at TATA|تثبت البوليميريز|Basal start|بدء النسخ|6,7,18|1|7
m10|Alt Splicing|التضفير البديل|Mixes exons for varied proteins|ينوع الإكسونات|Expands proteome|يوسع البروتيوم|4,18,19|1|9
m11|Polysome|عديد الريبوزومات|Translates mRNA with many ribosomes|يترجم بعدة رايبوسومات|High yield|إنتاج سريع|4,20,21|2|11
m12|Wobble|التذبذب|Flexible 3rd codon pairing|مرونة الثالثة|Fewer tRNAs|يقلل النواقل|19,20,4|2|10
m13|Synthetase|شاحن الناقل|Charges tRNA with cognate amino|يشحن الناقل|Uses ATP|يستهلك طاقة|20,21,4|2|11
m14|Ubiquitin|اليوبيكويتين|Marks proteins for proteasome|يوسم للهدم|Cyclin control|ينظم الدورة|4,8,9|2|12
m15|Ampicillin|انتقاء الأمبيسيلين|Kills cells lacking plasmid|يقتل غير المحولة|Isolates colonies|يعزل المحولة|13,10,16|4|15
m16|Arabinose|مفتاح الأرابينوز|Induces PBAD GFP glow|يفعل التوهج|Sugar switch|تحفيز سكري|14,10,16|4|14
m17|Heat-Shock|الصدمة الحرارية|Admits plasmids at 42°C|تدخل البلازميد|Competent cells|خلايا مؤهلة|13,14,16|4|14
m18|Rev Transc|النسخ العكسي|Builds intron-free cDNA|يبني عكسي|Bacterial cloning|للاستنساخ|4,16,17|4|18
m19|Taq Pol|إنزيم التحمل|Survives 95°C PCR heat|يقاوم الحرارة|Hot-spring enzyme|بكتيريا حارة|15,17,1|4|19
m20|PCR Cycles|دورات البلمرة|Doubles target DNA each round|يضاعف كل دورة|Exponential|نمو أسي|17,15,10|4|18
m21|Sticky Lig|ربط النهايات|Joins complementary overhangs|يربط اللزجة|Chimeric DNA|بلازميد هجين|16,17,12|4|21
m22|Gel Ladder|سلم الأطوال|Calibrates log10 bp distance|يعاير بالمسافة|Sizes bands|يقدر الأحجام|16,17,11|4|20
m23|CRISPR|تحرير كريسبر|Cuts DNA via guide RNA|يشق بالمرشد|Gene editing|تعديل جيني|16,17,18|4|23
m24|Sanger|تسلسل سانغر|Terminates chains at ddNTP|يوقف بالناقص|Reads bases|يكشف التسلسل|16,15,12|4|22
m25|Telomerase|التيلوميراز|Extends ends via RNA template|يمدد الأطراف|Stem active|بالجذعية|2,3,1|0|26
m26|Meselson|تدريج الكثافة|Separates N15 and N14 bands|يفصل الثقيل والهجين|Semi-conservative|شبه محافظ|1,2,3|0|26
m27|Proofread|التصحيح العكسي|Excises 3-prime mismatches fast|يزيل الأخطاء|Cuts errors|يخفض الطفرات|2,3,19|0|27
m28|Mismatch|إصلاح التطابق|Fixes unmethylated new strand|يصلح الشريط الجديد|Guards genome|يقي الجينوم|1,3,19|0|26
`);

  const cHard = buildCatRows(pfx, cats, dPool, `
h01|Operator Mut|طفرة المشغل|Blocks repressor keeping cis ON|نسخ دائم موضعي|Cis-dominant|تأثير موضعي|7,8,9|3|1
h02|Super-Repress|الكابح الفائق|Ignores inducer keeping OFF|يقفل الأوبيرون|Trans-dominant|سائد مثبط|6,8,9|3|0
h03|Merodiploid|التحكم العابر|Diffusible repressor regulates both|ينتشر للنسختين|Trans factor|عامل منتشر|7,9,10|3|3
h04|Cis Operator|المشغل الموضعي|Controls adjacent DNA only|ينظم المتصل فقط|Non-diffusible|موقع ثابت|6,7,9|3|2
h05|Trp Atten|توهين التربتوفان|Stops early via 3-4 hairpin|ينهي مبكراً|Ribosome sensor|حساس الترجمة|6,8,9|3|4
h06|Mediator|معقد الوسيط|Relays enhancer loop to Pol|يربط المعزز|Initiation hub|محور البدء|5,9,4|3|7
h07|SWI-SNF|معدل النيوكليوسوم|Slides histones via ATP|يزيح الهستون|Opens TATA|يكشف المحفز|9,6,4|3|5
h08|Insulator|العنصر العازل|Blocks cross-domain enhancers|يمنع التداخل|Loop border|حدود النطاق|8,9,4|3|5
h09|RISC siRNA|معقد الإسكات|Slices matching mRNA|يشطر الرسول|Post-transcriptional|بعد النسخ|9,4,22|1|9
h10|miRNA|الرنا الميكروي|Stalls translation at UTR|يوقف الترجمة|Tunes level|يضبط المستوى|18,4,22|1|8
h11|Dicer|إنزيم دايسر|Cuts dsRNA into 21-nt guides|يقطع المزدوج|Feeds RISC|يزود الإسكات|4,9,22|1|8
h12|IRE Switch|مفتاح الفيريتين|Blocks ferritin in low iron|يوقف الفيريتين|UTR control|تحكم بالطرف|4,18,22|2|12
h13|Shine-Dalg|شاين دالجارنو|Aligns prokaryotic 16S rRNA|يثبت البدائيات|Upstream AUG|قبل البدء|4,19,20|2|13
h14|Kozak|فحص كوزاك|Scans cap to AUG|يمسح للبدء|40S subunit|الوحدة الصغيرة|4,19,20|2|12
h15|SRP Dock|جسيم التعرف|Docks ribosome on Rough ER|يلحم بالخشنة|Secretory tags|للإفراز|19,20,22|2|13
h16|Blue-White|الفرز الأزرق|Disrupts lacZ making white|يعطل الإنزيم|X-gal screen|أطباق الفرز|13,14,16|4|16
h17|Southern|لطخة ساذرن|Probes gel-blotted DNA bands|تهجن الدنا|Detects deletions|تكشف الحذف|12,16,17|4|17
h18|Northern|لطخة نورذن|Measures mRNA size/level|تقيس الرسول|Assays expression|تقدر النسخ|12,16,17|4|16
h19|RT-qPCR|البلمرة الكمي|Quantifies RNA via Ct|يقيس بالعتبة|Lower Ct more|عتبة أدنى|16,15,17|4|19
h20|RNA-Seq|تسلسل الرنا|Sequences cellular cDNA|يقرأ الرسول|Tracks isoforms|يرصد الأشكال|16,17,11|4|18
h21|Bisulfite|تسلسل المثيلة|Maps methylated vs unmethylated C|يميز المثيلة|Epigenetic map|خريطة فوقية|8,16,17|4|21
h22|ChIP-Seq|خريطة الكروماتين|Precipitates protein-bound DNA|يرسب بالبروتين|TF peaks|مواقع العوامل|8,9,16|4|20
h23|STR|بصمة التكرارات|Amplifies variable short repeats|يضاعف التكرارات|Forensic ID|بصمة جنائية|12,15,17|4|23
h24|RFLP|أطوال القطع|Detects SNPs changing cuts|يكشف الطفرات|Sickle test|فحص المنجلي|16,12,17|4|22
h25|Ti Vector|ناقل النبات|Inserts T-DNA into plants|يدمج بالنبات|Transgenic crops|محاصيل معدلة|13,14,16|4|24
h26|NHEJ|الربط العشوائي|Rejoins Cas9 creating indels|يلحم بإزاحة|Gene knockout|تعطيل الجين|16,17,1|4|26
h27|HDR|الإصلاح التناظري|Copies donor DNA accurately|ينسخ القالب|Precise edit|تعديل دقيق|16,17,1|4|25
h28|Ames|اختبار أميس|Measures bacterial reversion mutagens|يرصد الارتداد|Mutagen screen|فحص المطفرات|13,14,1|4|24
`);

  return assembleChapter160(ACT2BIO_DOMAINS, 'act2bio-gene-expression-dna', {
    qEasy: [...qEasy1, ...qEasy2], qMed: [...qMed1, ...qMed2], qHard: [...qHard1, ...qHard2],
    bEasy, bMed, bHard, cEasy, cMed, cHard,
  }, 4);
}

module.exports = { buildAct2BioCh3, buildAct2BioCh4 };
