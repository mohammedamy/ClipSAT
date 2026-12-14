'use strict';

const H = require('./est2_act2_sci_bank_helpers');
const { mkNum, mkCon, arrChoices, buildCatalogItem, assembleChapter160 } = require('./est2_act2_pools_bio');
const { ACT2BIO_DOMAINS } = require('./est2_act2_curr_bio');
const { buildQuant8 } = require('./est2_act2_bio_shared');

const QE = [
  (c, a) => `In a trial with ${c}, find ${a}.`,
  (c, a) => `Lab logs show ${c}; compute ${a}.`,
  (c, a) => `Field sampling tracks ${c}. Calculate ${a}.`,
  (c, a) => `Under controlled ${c}, what equals ${a}?`,
  (c, a) => `An assay measures ${c}. Determine ${a}.`,
  (c, a) => `During a run with ${c}, evaluate ${a}.`,
  (c, a) => `Biologists track ${c}. What is ${a}?`,
  (c, a) => `Given a cohort showing ${c}, find ${a}.`,
  (c, a) => `Readings from ${c} yield what ${a}?`,
  (c, a) => `For ${c}, solve for ${a}.`,
];
const QA = [
  (c, a) => `في تجربة تشمل ${c}، أوجد ${a}.`,
  (c, a) => `رصد المختبر ${c}؛ احسب ${a}.`,
  (c, a) => `سجل المسح ${c}. احسب ${a}.`,
  (c, a) => `تحت ظروف ${c}، كم يبلغ ${a}؟`,
  (c, a) => `يقيس الاختبار ${c}. حدد ${a}.`,
  (c, a) => `في تجربة تضم ${c}، قيّم ${a}.`,
  (c, a) => `يتابع العلماء ${c}. ما قيمة ${a}؟`,
  (c, a) => `لعينة تُظهر ${c}، أوجد ${a}.`,
  (c, a) => `تشير قراءات ${c} إلى أي قيمة لـ ${a}؟`,
  (c, a) => `لدراسة ${c}، استخرج ${a}.`,
];

function mkQ(g) {
  const [sub, off, specs, fnData, ctxE, ctxA, askE, askA, solE, solA, hE, hA, thE, thA, blE, blA, ftE, ftA] = g;
  const qEn8 = [], qAr8 = [];
  for (let i = 0; i < 8; i++) {
    qEn8.push((s) => i === 1 ? `In the summary table for ${ctxE(s)}, find ${askE}.`
      : i === 3 ? `In the bar chart for ${ctxE(s)}, compute ${askE}.`
      : i === 5 ? `On the graph curve for ${ctxE(s)}, determine ${askE}.`
      : QE[(i + off) % 10](ctxE(s), askE));
    qAr8.push((s) => i === 1 ? `في الجدول الملخص لحالة ${ctxA(s)}، أوجد ${askA}.`
      : i === 3 ? `في مخطط الأعمدة لحالة ${ctxA(s)}، احسب ${askA}.`
      : i === 5 ? `في منحنى الرسم البياني لحالة ${ctxA(s)}، حدد ${askA}.`
      : QA[(i + off) % 10](ctxA(s), askA));
  }
  return buildQuant8({
    sub, specs, qEn8, qAr8,
    calcFn: (s) => {
      const [val, py, alts] = fnData(s);
      return {
        val, pyExpr: py, alts: arrChoices(alts),
        solEn: solE(s, val), solAr: solA(s, val),
        hintsEn: [...hE(s), 'Verify formula ratios and biological units.'],
        hintsAr: [...hA(s), 'تحقق من النسب والوحدات قبل الاختيار.'],
      };
    },
    figFn: (s, i) => {
      const d = fnData(s);
      if (i === 1) return H.figTable(`${ftE} (${s[0]})`, `${ftA} (${s[1]})`, thE, thA, [d[3]], [d[4]]);
      if (i === 3) return H.figBars(`${ftE} (${s[0]})`, `${ftA} (${s[1]})`, blE, blA, d[5]);
      if (i === 5) return H.figPlot(`${ftE} (${s[0]})`, `${ftA} (${s[1]})`, d[6], d[7], [d[8]], [d[9]]);
      return {};
    },
  });
}

function mkFig(f) {
  if (!f) return {};
  const k = f[0];
  if (k === 't') return H.figTable(f[1], f[2], f[3], f[4], f[5], f[6]);
  if (k === 'w') return H.figTwoWay(f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8], f[9], f[10]);
  if (k === 'b') return H.figBars(f[1], f[2], f[3], f[4], f[5]);
  if (k === 'p') return H.figPlot(f[1], f[2], f[3], f[4], f[5], f[6]);
  if (k === 'o') return H.figPie(f[1], f[2], f[3], f[4]);
  if (k === 'v') return H.figVenn(f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8], f[9], f[10]);
  if (k === 'n') return H.figNumberline(f[1], f[2], f[3], f[4], f[5], f[6], f[7]);
  return {};
}

const FOE = { t: ['From the table, ', 'In the table, '], w: ['In the two-way table, ', 'From the two-way table, '], b: ['In the bar chart, ', 'From the bar chart, '], p: ['On the graph curve, ', 'On the plotted graph, '], o: ['From the pie chart, ', 'In the pie chart, '], v: ['On the Venn diagram, ', 'In the Venn diagram, '], n: ['On the number line, ', 'Along the number line, '] };
const FOA = { t: ['من الجدول، ', 'في الجدول، '], w: ['في الجدول الثنائي، ', 'من الجدول الثنائي، '], b: ['في مخطط الأعمدة، ', 'من مخطط الأعمدة، '], p: ['في منحنى الرسم البياني، ', 'على الرسم البياني، '], o: ['من المخطط الدائري، ', 'في المخطط الدائري، '], v: ['في مخطط فن، ', 'من مخطط فن، '], n: ['على خط الأعداد، ', 'في خط الأعداد، '] };

function expandCat(recs, pfx, cats, comps, xD, xP) {
  const roles = recs.map((r) => [r[3], r[4]]);
  const ents = recs.map((r) => [r[1], r[2]]);
  const gd = (i) => (i < roles.length ? roles[i] : xD[i - roles.length]);
  const gp = (i) => (i < ents.length ? ents[i] : xP[i - ents.length]);
  return recs.map((r, i) => {
    const [d1, d2, d3] = r[7].map(gd);
    const [catE, catA] = cats[r[8]], [compE, compA] = comps[r[9]], [partE, partA] = gp(r[10]);
    return [`${pfx}${r[0]}`, r[1], r[2], r[3], r[4], r[5], r[6], d1[0], d1[1], d2[0], d2[1], d3[0], d3[1], catE, catA, 22 + ((i * 7) % 23), 12 + ((i * 5) % 8), 4 + ((i * 3) % 5), compE, compA, partE, partA];
  });
}

function makeBesp(rows, R, catE, catA, dHE, dHA) {
  return rows.map(([sub, qE, qA, aE, aA, dI, wE, wA, f], idx) => {
    const k = f ? f[0] : '';
    return {
      sub,
      qEn: k ? `${FOE[k][idx % 2]}${qE}` : qE,
      qAr: k ? `${FOA[k][idx % 2]}${qA}` : qA,
      ansEn: aE, ansAr: aA, dist: dI.map((i) => R[i]),
      solEn: `${aE} — ${wE}`, solAr: `${aA} — ${wA}`,
      hintsEn: [wE, `Compare roles in ${catE}.`, dHE],
      hintsAr: [wA, `قارن الخيارات في ${catA}.`, dHA],
      ...mkFig(f),
    };
  });
}

function buildAct2BioCh5() {
  const chId = 'act2bio-natural-selection-taxonomy';

  const qEasy = [
    ...mkQ(['ne-pop', 0,
      [['oryx', 'المها', 15, 60], ['condor', 'الكندور', 10, 90], ['panda', 'الباندا', 20, 80], ['leopard', 'النمر', 30, 70], ['rhino', 'الكركدن', 25, 75], ['otter', 'القضاعة', 30, 60], ['tiger', 'الببر', 40, 60], ['wolf', 'الذئب', 15, 45]],
      (s) => { const v = Math.round((4 * s[2] * s[3]) / (s[2] + s[3])); return [v, `(4*${s[2]}*${s[3]})/(${s[2]}+${s[3]})`, [s[2] + s[3], Math.round((s[2] * s[3]) / (s[2] + s[3])), v + 12, Math.max(8, v - 10)], [s[0], `${s[2]}`, `${s[3]}`, '?'], [s[1], `${s[2]}`, `${s[3]}`, '؟'], [s[2], s[3]], [10, 90], [0, 110], `4*${s[2]}*x/(${s[2]}+x)`, [s[3], v]]; },
      (s) => `${s[2]} males and ${s[3]} females in ${s[0]}`, (s) => `${s[2]} ذكراً و${s[3]} أنثى في ${s[1]}`,
      'effective size \\(N_e\\)', 'الحجم الفعال \\(N_e\\)',
      (s, v) => `Effective population size: \\(N_e=\\frac{4(${s[2]})(${s[3]})}{${s[2] + s[3]}}=${v}\\).`,
      (s, v) => `الحجم الفعال للجماعة يساوي \\(\\frac{4\\times ${s[2]}\\times ${s[3]}}{${s[2] + s[3]}}=${v}\\).`,
      (s) => ['Apply 4 N_m N_f / (N_m + N_f).', `Divide by ${s[2] + s[3]}.`], (s) => ['طبق قانون الحجم الفعال.', `اقسم على ${s[2] + s[3]}.`],
      ['Case', 'M', 'F', 'N_e'], ['النوع', 'ذكور', 'إناث', 'الفعال'], ['Males', 'Females'], ['ذكور', 'إناث'], 'Breeding', 'جدول التكاثر']),
    ...mkQ(['fission-gen', 2,
      [['E. coli', 'الإشريكية', 5, 4], ['Vibrio', 'الكوليرا', 3, 5], ['Bacillus', 'العصوية', 10, 6], ['Staph', 'العنقودية', 4, 7], ['Pseudomonas', 'الزائفة', 8, 5], ['Strep', 'السبحية', 6, 6], ['Salmonella', 'السالمونيلا', 12, 4], ['Lactobacillus', 'اللبنية', 7, 5]],
      (s) => { const v = s[2] * Math.pow(2, s[3]); return [v, `${s[2]}*(2**${s[3]})`, [s[2] * s[3] * 2, v / 2, v * 2, v + s[2] * 10], [s[0], `${s[2]}`, `${s[3]}`, '?'], [s[1], `${s[2]}`, `${s[3]}`, '؟'], [s[2], s[3]], [0, s[3] + 1], [0, s[2] * Math.pow(2, s[3] + 1)], `${s[2]}*pow(2,x)`, [s[3], v]]; },
      (s) => `${s[2]} ${s[0]} cells dividing ${s[3]} cycles`, (s) => `${s[2]} خلايا ${s[1]} تتضاعف ${s[3]} دورات`,
      'final clonal cell count', 'العدد النهائي للخلايا',
      (s, v) => `Binary fission doubles each cycle: \\(${s[2]}\\times 2^{${s[3]}}=${v}\\) cells.`,
      (s, v) => `يتضاعف العدد أسياً في كل دورة: \\(${s[2]}\\times 2^{${s[3]}}=${v}\\) خلية.`,
      (s) => ['Use exponential N_0 × 2^g.', `Evaluate ${s[2]} × 2^${s[3]}.`], (s) => ['استخدم التضاعف الأسي.', `اضرب ${s[2]} في ٢ أس ${s[3]}.`],
      ['Strain', 'Init', 'Div', 'Final'], ['السلالة', 'بداية', 'دورات', 'ناتج'], ['Init', 'Cycles'], ['بداية', 'دورات'], 'Fission', 'الانشطار']),
  ];

  const qMed = [
    ...mkQ(['hw-deficit', 4,
      [['moths', 'العث', 5, 200, 70], ['clover', 'النفل', 4, 500, 185], ['owls', 'البوم', 2, 400, 92], ['newts', 'السلمندر', 3, 500, 145], ['mice', 'الفئران', 6, 300, 108], ['fish', 'الأسماك', 5, 600, 210], ['beetles', 'الخنافس', 4, 250, 88], ['frogs', 'الضفادع', 7, 500, 160]],
      (s) => { const e = Math.round((2 * s[2] * (10 - s[2]) * s[3]) / 100), v = e - s[4]; return [v, `2*sp.Rational(${s[2]},10)*sp.Rational(${10 - s[2]},10)*${s[3]}-${s[4]}`, [e, s[4], v + 20, Math.max(4, v - 12)], [s[0], `${s[3]}`, `0.${s[2]}`, `${s[4]}`, '?'], [s[1], `${s[3]}`, `0.${s[2]}`, `${s[4]}`, '؟'], [e, s[4]], [0, 1], [0, Math.round(s[3] * 0.6)], `2*x*(1-x)*${s[3]}`, [s[2] / 10, e]]; },
      (s) => `${s[3]} ${s[0]} with \\(p=0.${s[2]}\\) and \\(${s[4]}\\) observed heterozygotes`, (s) => `${s[3]} من ${s[1]} بتردد \\(p=0.${s[2]}\\) و${s[4]} هجيناً مشاهداً`,
      'heterozygote deficit', 'نقص الهجناء عن التوازن',
      (s, v) => `Expected \\(2pqN=${v + s[4]}\\); deficit = \\(${v + s[4]}-${s[4]}=${v}\\).`,
      (s, v) => `المتوقع \\(${v + s[4]}\\) والنقص يساوي \\(${v + s[4]}-${s[4]}=${v}\\).`,
      (s) => ['Compute expected 2pqN.', `Subtract ${s[4]} from 2pqN.`], (s) => ['احسب \\(2pqN\\) المتوقع.', `اطرح ${s[4]} من المتوقع.`],
      ['Group', 'N', 'p', 'Obs', 'Def'], ['عينة', 'عدد', 'تردد', 'مشاهد', 'نقص'], ['Exp', 'Obs'], ['متوقع', 'مشاهد'], 'Hardy-Weinberg', 'هاردي واينبرغ']),
    ...mkQ(['phage-titer', 6,
      [['T4', 'تي ٤', 82, 1, 5], ['lambda', 'لامدا', 64, 2, 5], ['MS2', 'القولون', 45, 5, 6], ['T7', 'تي ٧', 36, 1, 5], ['D29', 'المتفطرات', 52, 2, 6], ['S-PM2', 'الزرقاء', 75, 5, 6], ['PhiX', 'فاي', 48, 2, 5], ['coliphage Mu', 'عاثية مو', 90, 5, 5]],
      (s) => { const v = Math.round((s[2] * Math.pow(10, s[4] - 5)) / s[3]); return [v, `sp.Integer(${s[2]})/(sp.Rational(${s[3]},10)*sp.Integer(10)**(-${s[4]})*sp.Integer(10)**6)`, [s[2], v * 10, Math.max(4, Math.round(v / 2)), v + 15], [s[0], `0.${s[3]}`, `10^-${s[4]}`, `${s[2]}`, '?'], [s[1], `0.${s[3]}`, `10^-${s[4]}`, `${s[2]}`, '؟'], [s[2], s[4]], [0, 1], [0, s[2] * 3], `${Math.round((s[2] * 10) / s[3])}*x`, [s[3] / 10, s[2]]]; },
      (s) => `\\(0.${s[3]}\\text{ mL}\\) of \\(10^{-${s[4]}}\\) ${s[0]} giving \\(${s[2]}\\) plaques`, (s) => `\\(0.${s[3]}\\text{ mL}\\) من تخفيف \\(10^{-${s[4]}}\\) لعاثية ${s[1]} أعطت \\(${s[2]}\\) لويحة`,
      'titer in \\(\\times 10^6\\text{ PFU/mL}\\)', 'التركيز بالملايين (\\(\\times 10^6\\text{ PFU/mL}\\))',
      (s, v) => `Viral plaque titer: \\(\\frac{${s[2]}}{0.${s[3]}\\times 10^{-${s[4]}}}=${v}\\times 10^6\\text{ PFU/mL}\\).`,
      (s, v) => `تركيز الفيروسات يساوي \\(${v}\\times 10^6\\) وحدة مكونة للويحة/مل.`,
      () => ['Titer = plaques / (mL × dilution).', 'Convert answer to millions.'], () => ['اقسم اللويحات على الحجم والتخفيف.', 'عبر عن الناتج بالملايين.'],
      ['Phage', 'mL', 'Dil', 'Plq', 'Titer'], ['عاثية', 'حجم', 'تخفيف', 'لويحات', 'تركيز'], ['Plaques', 'Exp'], ['لويحات', 'أس'], 'Plaque Titer', 'اللويحات']),
  ];

  const qHard = [
    ...mkQ(['mol-clock', 1,
      [['globin', 'الجلوبين', 3, 12], ['cytochrome', 'السيتوكروم', 4, 15], ['rRNA ITS', 'الفاصل', 5, 9], ['D-loop', 'الميتوكندريا', 2, 25], ['albumin', 'الألبومين', 6, 11], ['opsin', 'الأوبسين', 7, 8], ['vitellogenin', 'الفيتيلوجينين', 5, 14], ['fibrin', 'الفايبرين', 3, 18]],
      (s) => { const v = 2 * s[2] * s[3]; return [v, `2*${s[2]}*${s[3]}`, [s[2] * s[3], v + 24, Math.max(6, v - 18), 4 * s[2] * s[3]], [s[0], `${s[2]}`, `${s[3]}`, '?'], [s[1], `${s[2]}`, `${s[3]}`, '؟'], [s[2], s[3]], [0, s[3] + 4], [0, 2 * s[2] * (s[3] + 4)], `2*${s[2]}*x`, [s[3], v]]; },
      (s) => `two sister taxa split \\(${s[3]}\\text{ Myr}\\) at \\(${s[2]}\\) changes/Myr each in ${s[0]}`, (s) => `سلالتين تباعدتا منذ \\(${s[3]}\\) مليون سنة بمعدل \\(${s[2]}\\) لكل فرع في ${s[1]}`,
      'total pairwise differences', 'مجموع الفوارق الوراثية',
      (s, v) => `Both sister branches accumulate changes: \\(2\\times ${s[2]}\\times ${s[3]}=${v}\\).`,
      (s, v) => `تتراكم الطفرات على كلا الفرعين معاً: \\(2\\times ${s[2]}\\times ${s[3]}=${v}\\).`,
      () => ['Multiply rate × time × 2.', 'Sum divergence along both lineages.'], () => ['اضرب المعدل في الزمن في سلالتين.', 'اجمع تباعد الفرعين.'],
      ['Locus', 'Rate', 'Myr', 'Diff'], ['موقع', 'معدل', 'زمن', 'فوارق'], ['Rate', 'Myr'], ['معدل', 'زمن'], 'Molecular Clock', 'الساعة الجزيئية']),
    ...mkQ(['rel-fit', 3,
      [['mice', 'الفئران', 35, 50], ['stickleback', 'أبو شوكة', 34, 40], ['finches', 'العصافير', 60, 80], ['anoles', 'السحالي', 19, 25], ['guppies', 'الجوبي', 13, 20], ['bugs', 'البق', 44, 50], ['snails', 'القواقع', 32, 50], ['mustard', 'الخردل', 18, 25]],
      (s) => { const v = Math.round((100 * s[2]) / s[3]); return [v, `sp.Rational(${s[2]},${s[3]})*100`, [s[2], s[3], Math.min(99, v + 12), Math.max(15, v - 14)], [s[0], `${s[2]}`, `${s[3]}`, '?'], [s[1], `${s[2]}`, `${s[3]}`, '؟'], [s[2], s[3]], [0, s[3] + 5], [0, 110], `100*x/${s[3]}`, [s[2], v]]; },
      (s) => `${s[0]} averaging \\(${s[2]}\\) offspring vs \\(${s[3]}\\) max`, (s) => `${s[1]} بنسل \\(${s[2]}\\) مقابل \\(${s[3]}\\) للأعلى خصوبة`,
      'percent relative fitness (0–100)', 'اللياقة النسبية المئوية (٠–١٠٠)',
      (s, v) => `Relative fitness ratio: \\(\\frac{${s[2]}}{${s[3]}}\\times 100=${v}\\).`,
      (s, v) => `اللياقة النسبية المئوية تساوي \\(\\frac{${s[2]}}{${s[3]}}\\times 100=${v}\\).`,
      (s) => ['Divide target by max × 100.', `Compute (${s[2]}/${s[3]}) × 100.`], (s) => ['اقسم النسل على الأعلى واضرب بمئة.', `احسب (${s[2]}÷${s[3]})×100.`],
      ['Taxon', 'Focal', 'Max', 'Fit'], ['نوع', 'نسل', 'أعلى', 'لياقة'], ['Focal', 'Max'], ['مستهدف', 'أعلى'], 'Fitness', 'اللياقة']),
  ];

  const CAT5 = [['Speciation', 'الانتواع'], ['Population Genetics', 'وراثة الجماعات'], ['Cladistics', 'التصنيف التفرعي'], ['Virology', 'الفيروسات'], ['Bacteria', 'البكتيريا'], ['Evolution Evidence', 'أدلة التطور']];
  const COMP5 = [['Gene Pool', 'التجمع الجيني'], ['Cladogram', 'الشجرة التفرعية'], ['Viral Capsid', 'المحفظة'], ['Bacterial Cell', 'البكتيريا'], ['Fossil Strata', 'الأحافير'], ['Molecular Locus', 'الموقع الجزيئي']];
  const X5P = [['Barrier', 'الحاجز'], ['Neutral Locus', 'الموقع المحايد']];
  const X5D = [['Random neutral fixation', 'تثبيت عشوائي غير تكيفي'], ['Zero evolutionary change', 'انعدام التغير التطوري']];

  const rawC5 = [
    ['e1', 'Allopatric Speciation', 'انتواع تبايني', 'Barrier splits gene pool', 'حاجز يقسم التجمع الجيني', 'Canyon isolates herd', 'وادي يعزل القطيع', [1, 2, 3], 0, 0, 1],
    ['e2', 'Sympatric Speciation', 'انتواع متوطن', 'Polyploidy isolates local species', 'تضاعف يعزل نوعاً محلياً', 'Zero geographic barrier', 'انعدام الحاجز الجغرافي', [0, 2, 4], 0, 0, 0],
    ['e3', 'Behavioral Isolation', 'عزل سلوكي', 'Courtship cues block mating', 'المغازلة تمنع التزاوج', 'Firefly flashes match', 'وميض اليراعات مميز', [4, 5, 6], 0, 0, 3],
    ['e4', 'Temporal Isolation', 'عزل زمني', 'Offset seasons block mating', 'تباعد المواسم يمنع التلاقي', 'Spring vs autumn bloom', 'إزهار ربيعي مقابل خريفي', [2, 5, 6], 0, 0, 2],
    ['e5', 'Mechanical Isolation', 'عزل ميكانيكي', 'Mismatched anatomy blocks sperm', 'تباين الأعضاء يمنع التلقيح', 'Pollinator bill shape fits', 'أزهار تناسب ملقحاتها', [2, 3, 6], 0, 0, 5],
    ['e6', 'Gametic Isolation', 'عزل مشيجي', 'Egg rejects foreign sperm', 'البويضة ترفض حيامن غيرها', 'Surface receptors match', 'بروتينات السطح نوعية', [3, 4, 7], 0, 0, 4],
    ['e7', 'Hybrid Sterility', 'عقم الهجين', 'Viable hybrids fail meiosis', 'هجناء أحياء بلا أمشاج', 'Odd chromosomes fail pairing', 'العدد الفردي يعرقل المنصف', [0, 5, 7], 0, 0, 7],
    ['e8', 'Hybrid Breakdown', 'تدهور الهجين', 'F2 hybrids turn weak', 'انهيار الجيل الهجين الثاني', 'Incompatible F2 alleles', 'اختلال الجينات بالجيل الثاني', [6, 1, 5], 0, 0, 6],
    ['e9', 'Directional Selection', 'انتخاب موجه', 'Shifts mean toward extreme', 'يزيح الصفة نحو طرف', 'Drugs boost resistance', 'المضادات ترفع المقاومة', [9, 10, 11], 1, 0, 9],
    ['e10', 'Stabilizing Selection', 'انتخاب مستقر', 'Favors mean culling extremes', 'يفضل المتوسط ويستبعد الطرفين', 'Birth weight stays intermediate', 'تقارب وزن الولادة وسطياً', [8, 10, 12], 1, 0, 10],
    ['e11', 'Disruptive Selection', 'انتخاب مشتت', 'Favors both extremes cleanly', 'يفضل الطرفين دون الوسط', 'Seed sizes split beaks', 'تباين البذور يشطر المناقير', [8, 9, 13], 1, 0, 9],
    ['e12', 'Sexual Selection', 'انتخاب جنسي', 'Mate choice grows ornaments', 'اختيار الشريك ينمي الزينة', 'Peacock tail signals vigor', 'ذيل الطاووس يجذب الإناث', [8, 9, 10], 1, 0, 8],
    ['e13', 'Bottleneck Effect', 'عنق الزجاجة', 'Crash drops random alleles', 'كارثة تقلص وتفقد أليلات', 'Cheetahs lost variation', 'انحسار الفهود التاريخي', [8, 13, 14], 1, 0, 13],
    ['e14', 'Founder Effect', 'تأثير المؤسس', 'Colonists skew allele ratios', 'مهاجرون يغيرون الأليلات', 'Islanders hold rare genes', 'المستوطنون يحملون أليلات نادرة', [12, 14, 10], 1, 0, 12],
    ['e15', 'Gene Flow', 'تدفق جيني', 'Migration merges gene pools', 'الهجرة توحد التجمعات الجينية', 'Wind pollen links valleys', 'الرياح تنقل اللقاح', [12, 13, 8], 1, 0, 12],
    ['e16', 'Synapomorphy', 'صفة مشتقة', 'Derived homology unites clade', 'سمة مشتقة تجمع فرعاً', 'Hair and milk unite mammals', 'الشعر والحليب للثدييات', [16, 17, 18], 2, 1, 16],
    ['e17', 'Outgroup Taxon', 'مجموعة خارجية', 'Basal taxon polarizes traits', 'سلالة قاعدية تحدد الأصل', 'Lancelet anchors chordates', 'السهيم مرجع الحبليات', [15, 17, 19], 2, 1, 15],
    ['e18', 'Monophyletic Clade', 'فرع أحادي', 'Ancestor plus all descendants', 'سلف مشترك وكل ذريته', 'Archosaurs unite birds crocs', 'الطيور والتماسيح معاً', [15, 18, 19], 2, 1, 18],
    ['e19', 'Paraphyletic Group', 'شبه عرقية', 'Ancestor omits some descendants', 'تضم السلف وتستثني ذرية', 'Reptilia excludes birds', 'الزواحف دون الطيور', [15, 17, 19], 2, 1, 17],
    ['e20', 'Polyphyletic Group', 'متعددة الأسلاف', 'Groups unrelated convergent taxa', 'تجمع متباعدين بالتقارب', 'Bats and birds grouped', 'الخفافيش والطيور معاً', [16, 17, 18], 2, 1, 17],
    ['e21', 'Lytic Phage', 'دورة تحللية', 'Builds virions lysing host', 'تبني الفيروسات وتفجر البكتيريا', 'Rapid viral burst kills', 'تدمير فوري للعائل', [21, 22, 23], 3, 2, 21],
    ['e22', 'Lysogenic Prophage', 'دورة اندماجية', 'Integrates viral DNA silently', 'تدمج جينومها بالبكتيريا سلمياً', 'Copies with host division', 'تنسخ مع انقسام العائل', [20, 22, 23], 3, 2, 20],
    ['e23', 'Reverse Transcriptase', 'نسخ عكسي', 'Copies RNA into DNA provirus', 'ينسخ \\(\\text{RNA}\\) إلى \\(\\text{DNA}\\)', 'Mutates retroviral HIV rapidly', 'كثرة الأخطاء تسرّع الطفرات', [20, 21, 23], 3, 2, 21],
    ['e24', 'Viral Envelope', 'غلاف فيروسي', 'Host lipid coat with spikes', 'غشاء دهني يحمل أشواكاً', 'Detergents strip lipid coat', 'المذيبات تفكك الغلاف', [20, 21, 22], 3, 2, 22],
    ['e25', 'Transformation', 'تحول بكتيري', 'Imports free DNA from media', 'تمتص قطع \\(\\text{DNA}\\) حرة', 'Rough cells turn virulent', 'تحول السلالة لضارة', [25, 26, 27], 4, 3, 25],
    ['e26', 'Transduction', 'تنبيغ فيروسي', 'Phage moves donor DNA', 'عاثية تنقل جينات بكتيريا', 'Capsid packages host gene', 'تعبئة عرضية لجين العائل', [24, 26, 27], 4, 3, 24],
    ['e27', 'Conjugation', 'اقتران بلازمي', 'Pilus bridge transfers plasmid', 'جسر ينقل البلازميد', 'Spreads drug resistance fast', 'ينشر المقاومة أفقياً', [24, 25, 27], 4, 3, 25],
    ['e28', 'Homologous Limbs', 'تماثل تشريحي', 'Shared bone plan diverges', 'خطة عظمية متوارثة تتنوع', 'Arm, flipper, bat wing', 'ذراع وزعنفة وجناح', [19, 18, 25], 5, 4, 19],
    ['m1', 'Adaptive Radiation', 'تشعب تكيفي', 'Ancestor fills open niches', 'سلف يتنوع بمواطن شاغرة', 'Honeycreepers diversified', 'تنوع مناقير طيور الجزر', [0, 1, 29], 0, 0, 0],
    ['m2', 'Ring Species', 'نوع حلقي', 'Neighbors breed, ends isolate', 'تزاوج متسلسل وعزل للأطراف', 'Salamanders ring valley', 'سلمندر يلتف حول وادٍ', [0, 1, 28], 0, 0, 1],
    ['m3', 'Reinforcement', 'تعزيز العزل', 'Selection sharpens barriers', 'يقوي الحواجز ضد الهجناء', 'Sympatric plumage diverges', 'تمايز ألوان المتداخلين', [6, 7, 29], 0, 0, 7],
    ['m4', 'Hybrid Fusion', 'اندماج التهجين', 'Weak barriers merge pools', 'انهيار الحواجز يدمج النوعين', 'Murky water hides colors', 'تعكر المياه يطمس اللون', [30, 6, 7], 0, 0, 30],
    ['m5', 'Frequency Selection', 'انتخاب ترددي', 'Rare morph gains fitness', 'تفوق الطراز النادر', 'Left vs right cichlids cycle', 'تبادل أفواه الأسماك', [8, 9, 10], 1, 0, 10],
    ['m6', 'Heterozygote Edge', 'ميزة الهجين', 'Heterozygote beats homozygotes', 'يتفوق الهجين على النقيين', 'Sickle carriers resist malaria', 'الهجين يقاوم الملاريا', [32, 8, 12], 1, 0, 32],
    ['m7', 'Inbreeding Decline', 'تدهور التزاوج', 'Exposes lethal recessives', 'يكشف الأمراض الوراثية المتنحية', 'Small herds lose survival', 'ضعف نسل القطعان الصغيرة', [12, 13, 33], 1, 0, 14],
    ['m8', 'Neutral Drift', 'انجراف محايد', 'Random drift shifts neutral DNA', 'تغير عشوائي للأليلات المحايدة', 'Strongest in tiny herds', 'يشتد بالجماعات الصغيرة', [8, 9, 34], 1, 0, 13],
    ['m9', 'Maximum Parsimony', 'اقتصاد تطوري', 'Picks tree with fewest steps', 'شجرة بأقل خطوات تطورية', 'Minimizes repeated gains', 'يتجنب التطور المكرر', [15, 16, 37], 2, 1, 17],
    ['m10', 'Maximum Likelihood', 'احتمال أعظم', 'Scores trees via DNA models', 'نماذج احتمالية لتغير القواعد', 'Weights mutation rates', 'يوازن سرعات الطفرات', [36, 15, 18], 2, 1, 36],
    ['m11', 'Clock Calibration', 'معايرة الساعة', 'Maps mutations to fossils', 'يحول الطفرات لأزمنة تباعد', 'Anchored by fossil strata', 'ترتكز على الأحافير', [36, 37, 16], 2, 5, 36],
    ['m12', 'Orthologous Genes', 'جينات متباعدة', 'Homologs split by speciation', 'جينات فصلها الانتواع وحده', 'Human vs mouse globin', 'جلوبين الإنسان والفأر', [40, 15, 17], 2, 5, 40],
    ['m13', 'Paralogous Genes', 'جينات متضاعفة', 'Duplicates inside one genome', 'تضاعفت داخل الجينوم نفسه', 'Alpha-beta globin family', 'عائلة الجلوبين المتعددة', [39, 15, 18], 2, 5, 39],
    ['m14', 'Horizontal Transfer', 'نقل أفقي', 'Swaps genes across taxa', 'ينقل جينات بين متباعدين', 'Microbes swapped pathways', 'تبادلت الميكروبات جيناتها', [39, 40, 24], 4, 3, 26],
    ['m15', 'Phage Injection', 'حقن العاثية', 'Injects DNA leaving coat out', 'تحقن الحمض وتترك المحفظة', 'Hershey-Chase tracked 32P', 'تتبع هيرشي الفوسفور فقط', [20, 21, 43], 3, 2, 20],
    ['m16', 'Prion Amyloid', 'أميلويد البريون', 'Misfolded protein templates fold', 'بروتين مطوي يعدي السليم', 'Resists heat and nucleases', 'يقاوم الغليان وتفكيك الجينات', [22, 42, 44], 3, 2, 44],
    ['m17', 'Plant Viroid', 'فيرويد نباتي', 'Naked circular RNA pathogen', 'جزيء \\(\\text{RNA}\\) حلقي عارٍ', 'Cleaved cleanly by RNase', 'يتحلل بإنزيم \\(\\text{RNase}\\)', [43, 22, 23], 3, 2, 43],
    ['m18', 'Transposon', 'جينات قافزة', 'Mobile DNA hops chromosomes', 'قطع تقفز بين الكروموسومات', 'Found in speckled maize', 'اكتُشفت في الذرة الملونة', [24, 25, 26], 4, 3, 24],
    ['m19', 'Endospore', 'بوغ داخلي', 'Dormant coat survives boiling', 'طور كامن يقاوم الغليان', 'Revives on moisture return', 'ينبت عند عودة الرطوبة', [24, 25, 26], 4, 3, 26],
    ['m20', 'Gram-Positive', 'موجبة الجرام', 'Thick wall traps violet dye', 'جدار سميك يحجز الصبغة', 'Susceptible to penicillin', 'تستجيب للبنسلين بسهولة', [48, 24, 46], 4, 3, 48],
    ['m21', 'Gram-Negative', 'سالبة الجرام', 'Outer LPS blocks antibiotics', 'غشاء خارجي يصد المضادات', 'Contains lipid A endotoxin', 'يحوي سماً داخلياً التهابياً', [47, 25, 46], 4, 3, 47],
    ['m22', 'R-Plasmid', 'بلازميد مقاومة', 'Plasmid encodes drug cleavage', 'حلقة تحمل مقاومة المضادات', 'Spreads via conjugation', 'ينتقل سريعاً بالاقتران', [45, 47, 48], 4, 3, 26],
    ['m23', 'Vestigial Pelvis', 'حوض ضامر', 'Reduced ancestral remnant', 'عظم أثري ضامر من سلف', 'Whale pelvic relic bone', 'شاهد على أسلاف الحيتان', [27, 51, 52], 5, 4, 27],
    ['m24', 'Island Endemism', 'توطن جزري', 'Islands match nearby mainland', 'أنواع الجزر تشبه القارة القريبة', 'Finches match South America', 'عصافير الجزر تقارب القارة', [50, 52, 27], 5, 4, 52],
    ['m25', 'Tiktaalik', 'تيكتاليك', 'Links fish and tetrapods', 'أحفورة بين السمك ورباعيات الأطراف', 'Gills plus wrist bones', 'خياشيم وعظام رسغ معاً', [50, 51, 53], 5, 4, 50],
    ['m26', 'Carbon-14', 'كربون مشع', '5730-yr decay dates organics', 'يؤرخ البقايا العضوية الحديثة', 'Accurate under 50000 yrs', 'دقيق دون خمسين ألف سنة', [52, 54, 55], 5, 4, 54],
    ['m27', 'Uranium-Lead', 'يورانيوم رصاص', 'Dates ancient igneous strata', 'يؤرخ الصخور النارية القديمة', 'Billion-year half-life', 'عمر نصف بمليارات السنين', [53, 55, 52], 5, 4, 53],
    ['m28', 'Pharyngeal Pouches', 'جيوب بلعومية', 'Embryo arches form jaws/gills', 'أقواس جنينية لفكوك أو خياشيم', 'Conserved chordate embryo', 'سمة جنينية محفوظة بالحبليات', [50, 51, 27], 5, 4, 27],
    ['h1', 'Allopolyploidy', 'تضاعف هجين', 'Hybrid doubles restoring meiosis', 'هجين يضاعف فيستعيد خصوبته', 'Formed hexaploid bread wheat', 'كوّن قمح الخبز السداسي', [28, 29, 6], 0, 0, 1],
    ['h2', 'Autopolyploidy', 'تضاعف ذاتي', 'Self-doubling blocks diploid cross', 'تضاعف ذاتي يعزل عن الآباء', 'Triploid crosses yield sterile', 'التهجين العكسي عقيم', [56, 28, 29], 0, 0, 56],
    ['h3', 'Punctuated Tempo', 'توازن متقطع', 'Stasis broken by speciation', 'ثبات طويل تقطعه قفزات سريعة', 'Abrupt fossil stratum shifts', 'تحولات مفاجئة بالأحافير', [59, 28, 30], 0, 0, 59],
    ['h4', 'Phyletic Gradualism', 'تدرج بطيء', 'Steady tiny shifts accumulate', 'تراكم مستمر لتغيرات طفيفة', 'Graded fossil intermediates', 'سلسلة متصلة من الوسائط', [58, 28, 29], 0, 0, 58],
    ['h5', 'Balancing Selection', 'انتخاب متوازن', 'Maintains multiple alleles stably', 'يحفظ عدة أليلات بثبات', 'Prevents allele fixation', 'يمنع اختفاء البديل', [8, 9, 34], 1, 0, 8],
    ['h6', 'Purifying Selection', 'انتخاب منقٍ', 'Cleans harmful enzyme mutations', 'يزيل الطفرات الضارة باستمرار', 'Keeps Ka below Ks', 'يخفض الطفرات المغيرة للبروتين', [60, 62, 35], 1, 5, 62],
    ['h7', 'Selective Sweep', 'انتخاب كاسح', 'Fixes allele pulling neighbors', 'يثبت طفرة ساحباً جيرانها', 'Drops nearby diversity', 'يقلص التنوع حول الجين', [61, 60, 34], 1, 5, 61],
    ['h8', 'Ka/Ks Ratio', 'نسبة الطفرات', 'Compares amino vs silent rates', 'يقارن تغير الأحماض بالصامت', 'Ratio near 1 means neutral', 'الواحد يعني التطور المحايد', [61, 62, 38], 2, 5, 61],
    ['h9', 'Homoplasy Loss', 'تشابه معاكس', 'Independent loss mimics homology', 'فقدان مستقل يبدو كتماثل', 'Snakes lost limbs separately', 'فقدان الأطراف مستقلاً', [15, 16, 36], 2, 1, 15],
    ['h10', 'Long-Branch Error', 'تجاذب الفروع', 'Clusters fast-mutating taxa', 'يجمع سريعي التطفير خطأً', 'Fixed by likelihood models', 'تعالجه نماذج الاحتمال', [36, 37, 64], 2, 1, 37],
    ['h11', 'Lineage Sorting', 'فرز غير مكتمل', 'Old alleles cause gene discord', 'تعدد أليلات السلف يخالف الشجرة', 'Seen in rapid primate splits', 'يظهر بتفرع الرئيسيات السريع', [65, 39, 40], 2, 1, 39],
    ['h12', 'Antigenic Shift', 'إزاحة مستضدية', 'RNA swap sparks pandemics', 'تبادل قطع \\(\\text{RNA}\\) يولد جائحة', 'Avian and human flu mix', 'اختلاط سلالات الطيور والبشر', [68, 20, 21], 3, 2, 68],
    ['h13', 'Antigenic Drift', 'انجراف مستضدي', 'Point mutations shift spikes', 'طفرات نقطية تغير الغلاف', 'Forces annual flu vaccines', 'يستدعي تحديث اللقاح سنوياً', [67, 20, 21], 3, 2, 67],
    ['h14', 'Proviral Latency', 'كمون فيروسي', 'Hides silently inside T DNA', 'يندمج صامتاً بنواة التائية', 'Evades drugs during rest', 'يختبئ عن الأدوية بالسكون', [20, 67, 68], 3, 2, 20],
    ['h15', 'CRISPR Immunity', 'مناعة كريسبر', 'Spacers guide Cas9 cleavage', 'فواصل توجه قطع الفيروس', 'Bacterial adaptive phage shield', 'دفاع تكيفي بكتيري ضد العاثيات', [24, 25, 26], 4, 3, 25],
    ['h16', 'Hfr Transfer', 'نقل عالي التردد', 'F-factor pulls host chromosome', 'يسحب جينات الكروموسوم بالترتيب', 'Timing maps locus order', 'التوقيت يرسم الخريطة الجينية', [24, 25, 49], 4, 3, 26],
    ['h17', 'Quorum Sensing', 'استشعار النصاب', 'Signals trigger dense biofilms', 'إشارات كثافة تنسق الأغشية', 'Vibrio glows when crowded', 'تضيء البكتيريا عند التكدس', [71, 24, 45], 4, 3, 45],
    ['h18', 'Archaea Lipids', 'دهون العتائق', 'Ether lipids survive hot vents', 'أغشية الإيثر تصمد بالغليان', 'Separates Archaea from Bacteria', 'يميز العتائق عن البكتيريا', [47, 48, 72], 4, 3, 47],
    ['h19', 'Pseudogene Clock', 'ساعة كاذبة', 'Dead genes tick neutrally', 'جينات معطلة تتطفّر بانتظام', 'Frees from purifying constraint', 'تتفادى الانتخاب المنقي', [61, 62, 63], 5, 5, 61],
    ['h20', 'Hox Genes', 'جينات هوكس', 'Switches pattern body axes', 'مفاتيح تحدد محور الرأس والذيل', 'Conserved across animal phyla', 'محفوظة الترتيب بالحيوانات', [74, 55, 27], 5, 5, 55],
    ['h21', 'Allometric Shift', 'نمو نسبي', 'Timing tweaks remodel skulls', 'تعديل السرعة يبدل الجمجمة', 'Retains juvenile skull ratio', 'يحفظ نسب الجمجمة الجنينية', [75, 55, 27], 5, 4, 75],
    ['h22', 'Endosymbiosis', 'تكافل داخلي', 'Organelle DNA from bacteria', 'حمض حلقي من أصل بكتيري', 'Double membranes and 70S', 'غشاء مزدوج ورايبوسوم بدائي', [47, 48, 73], 5, 3, 73],
    ['h23', 'Replica Proof', 'دليل التطبع', 'Spots prove prior random mutation', 'تطابق المواقع يثبت أسبقية الطفرة', 'Refutes induced resistance', 'يدحض الطفرة الموجهة', [12, 13, 49], 4, 3, 49],
    ['h24', 'Mate Reinforcement', 'تقوية التمييز', 'Sharpens mate choice in overlap', 'يزيد دقة التزاوج بالتداخل', 'Sympatric calls diverge fast', 'تتمايز الأصوات أسرع', [28, 30, 31], 0, 0, 31],
    ['h25', 'Hitchhiking', 'ركوب جيني', 'Neighbors sweep with good allele', 'تثبت جيران الجين النافع', 'Shrinks nearby diversity', 'يخفض التنوع المجاور', [62, 60, 35], 1, 5, 62],
    ['h26', 'Bacteriocins', 'بكتيريوسينات', 'Toxins kill rivals sparing kin', 'سموم تقتل المنافسين فقط', 'Plasmid biofilm toxins', 'سموم بلازميدية بالمستعمرات', [72, 70, 49], 4, 3, 72],
    ['h27', '16S rRNA Tree', 'شجرة الريبوسوم', 'Ribosomal gene resolves domains', 'تسلسل يحدد النطاقات الثلاثة', 'Resists lateral transfer', 'يقاوم النقل الجيني الأفقي', [74, 37, 65], 2, 5, 73],
    ['h28', 'Miller-Urey', 'تخليق لاحيوي', 'Sparks make prebiotic amino acids', 'شرارة تصنع أحماضاً أمينية', 'Tests abiotic origin', 'يختبر نشأة الجزيئات', [84, 85, 74], 5, 5, 84],
  ];

  const cat5 = expandCat(rawC5, 'a2b-ch5-', CAT5, COMP5, X5D, X5P);
  const R5 = rawC5.map((r) => [r[3], r[4]]);

  const bEasy = makeBesp([
    ['besp-parsimony', 'which chordate tree satisfies maximum parsimony?', 'أي شجرة للحبليات تحقق الاقتصاد التطوري الأعظم؟',
      'Tree needing fewest total derived state changes', 'الشجرة الأقل عدداً في التحولات المشتقة', [19, 10, 12],
      'Minimizes repeated homoplasy steps.', 'يقلل التحولات المكررة.',
      ['t', 'Chordate Matrix', 'جدول الصفات', ['Taxon', 'Vert', 'Jaws', 'Lungs'], ['مجموعة', 'فقرات', 'فكوك', 'رئتان'], [['Lancelet', '0', '0', '0'], ['Bass', '1', '1', '0'], ['Frog', '1', '1', '1']], [['سهيم', '٠', '٠', '٠'], ['قاروص', '١', '١', '٠'], ['ضفدع', '١', '١', '١']]]],
    ['besp-convergent', 'why are cactus and euphorbia spines excluded from shared clades?', 'لماذا تستبعد أشواك الصبار والفربيون من الفرع المشترك؟',
      'Analogous convergence lacking shared ancestor', 'تشابه تكيفي متقارب دون سلف مشترك', [15, 17, 27],
      'Clades rely on inherited homologies.', 'التصنيف يعتمد على التماثل الموروث.',
      ['v', 'Cactus vs Euphorbia', 'الصبار والفربيون', 'Cactus', 'صبار', 'Euphorbia', 'فربيون', 4, 4, 2, 0]],
    ['besp-node-spin', 'Rotating Frog and Lizard around their common node swaps labels. How does kinship change?', 'تدوير الضفدع والسحلية حول عقدتهما المشتركة يبدل الترتيب. كيف تتغير القرابة؟',
      'Kinship stays identical because node branching defines ancestry', 'تبقى القرابة ثابتة لأن عقد التفرع تحدد السلف', [17, 18, 19],
      'Tip order carries zero meaning.', 'الترتيب الأفقي لا يغير القرابة.'],
    ['besp-punctuated', 'long fossil stasis breaks abruptly into rapid shifts. Name the model.', 'ثبات أحفوري طويل تقطعه قفزات سريعة. ما النموذج؟',
      'Punctuated equilibrium with rapid speciation bursts', 'التوازن المتقطع عبر قفزات انتواع سريعة', [59, 0, 12],
      'Brief bursts interrupt long plateaus.', 'قفزات سريعة تقطع الثبات.',
      ['p', 'Fossil Stasis', 'التوازن المتقطع', [0, 10], [0, 100], ['15+75/(1+exp(-4*(x-5)))'], [[2, 15], [5, 52], [8, 90]]]],
    ['besp-gram-shield', 'why does Gram-negative Pseudomonas survive ampicillin better than Gram-positive Staph?', 'لماذا تصمد سالبة الجرام أمام البنسلين أفضل من موجبة الجرام؟',
      'Outer LPS layer blocks antibiotic entry to wall', 'الغشاء الخارجي يصد المضاد عن الجدار', [47, 24, 26],
      'Extra bilayer shields thin peptidoglycan.', 'الغلاف الخارجي يحمي الجدار الرقيق.',
      ['b', 'Ampicillin (%)', 'البقاء (٪)', ['Gram+', 'Gram-'], ['موجبة', 'سالبة'], [8, 86]]],
    ['besp-replica-plate', 'resistant spots match untreated master coordinates. What is proved?', 'تطابق مواقع المقاومة الطبق الأصلي الخالي من المضاد. ماذا يثبت؟',
      'Random mutations pre-existed before drug selection', 'الطفرات العشوائية سبقت التعرض للمضاد', [24, 25, 26],
      'Drugs select existing mutants.', 'المضاد ينتقي طفرات موجودة سلفاً.',
      ['w', 'Replica Plating', 'جدول التطبع', 'Plate', 'الطبق', ['Master', 'Replica'], ['أصلي', 'مطبع'], ['Spot A', 'Spot B'], ['أ', 'ب'], [['Present', 'Present'], ['Resist', 'Resist']], [['موجود', 'موجود'], ['مقاوم', 'مقاوم']]]],
    ['besp-endospore', 'Why does Clostridium survive boiling at 100°C while vegetative bacteria die?', 'لماذا تصمد بكتيريا التسمم عند الغليان ١٠٠ مئوية بينما تموت الخلايا العادية؟',
      'Dormant multi-layered endospore protects dehydrated DNA', 'بوغ داخلي جاف محصن يحمي المادة الوراثية', [20, 24, 26],
      'Endospores resist heat and drought.', 'الأبواغ الداخلية تقاوم الحرارة والجفاف.'],
    ['besp-viral-pie', 'which infectious agent lacks DNA/RNA and spreads via protein misfolding?', 'أي عامل معدٍ يخلو من \\(\\text{DNA}\\) و\\(\\text{RNA}\\) وينتشر بطي البروتين خطأً؟',
      'Infectious prion protein aggregate', 'البريون البروتيني المطوي خطأً بلا جينات', [44, 22, 20],
      'Prions template protein misfolding.', 'البريونات تعدي بطي البروتين خطأً.',
      ['o', 'Agents (%)', 'العوامل (٪)', [{ label: 'Virus (45%)', value: 45 }, { label: 'Phage (30%)', value: 30 }, { label: 'Prion (15%)', value: 15 }, { label: 'Viroid (10%)', value: 10 }], [{ label: 'فيروس (45%)', value: 45 }, { label: 'عاثية (30%)', value: 30 }, { label: 'بريون (15%)', value: 15 }, { label: 'فيرويد (10%)', value: 10 }]]],
    ['besp-polyploidy', 'How can sympatric grasses in one valley isolate reproductively in one generation?', 'كيف ينعزل عشبان في الوادي نفسه تكاثرياً خلال جيل واحد؟',
      'Nondisjunction creates fertile tetraploid plants', 'تضاعف صبغي ينتج نباتات رباعية خصبة فوراً', [0, 3, 12],
      'Triploid backcrosses fail meiosis.', 'الهجين الثلاثي عقيم فيعزل الرباعي.'],
    ['besp-viroid', 'A plant pathogen resists proteases yet collapses under RNase. Identify it.', 'ممرض نباتي يقاوم تفكيك البروتين ويتحلل بإنزيم تفكيك الحمض الريبي. ما هو؟',
      'Viroid made of naked circular RNA', 'فيرويد يتكون من \\(\\text{RNA}\\) حلقي عارٍ', [43, 22, 21],
      'Viroids lack protein capsids completely.', 'الفيرويدات أحماض ريبية بلا غلاف.'],
  ], R5, 'Evolution', 'التطور', 'Verify ancestry and microbial data.', 'تحقق من السلف والأدلة الميكروبية.');

  const bMed = makeBesp([
    ['besp-heterozygote', 'why does selection keep the harmful sickle allele in malaria zones?', 'لماذا يحفظ الانتخاب أليل التمنجل في مناطق الملاريا؟',
      'Heterozygote advantage shields carriers from severe malaria', 'تفوق الهجين يحمي الحاملين من الملاريا', [8, 9, 12],
      'Balancing selection maximizes heterozygote survival.', 'الانتخاب المتوازن يمنح الهجين أعلى بقاء.',
      ['p', 'Malaria Fitness', 'ميزة الهجين', [0, 1], [0, 100], ['90-160*(x-0.5)*(x-0.5)'], [[0.2, 75], [0.5, 90], [0.8, 75]]]],
    ['besp-founder-drift', 'Twenty island colonists fix a neutral allele in five generations. What drove this?', 'ثبت عشرون مهاجراً أليلاً محايداً في جزيرة خلال خمسة أجيال. ما السبب؟',
      'Founder-effect drift from small colonist sample', 'انجراف بتأثير المؤسس لصغر العينة المهاجرة', [0, 1, 14],
      'Small cohorts magnify random sampling drift.', 'العينة الصغيرة تضخم الانجراف العشوائي.'],
    ['besp-prezygotic', 'Species A breeds in March and Species B in June locally. Name the barrier.', 'يتزاوج أ في مارس وب في يونيو بالموطن نفسه. ما الحاجز؟',
      'Prezygotic temporal isolation separating breeding seasons', 'عزل زمني قبل الإخصاب لتباعد المواسم', [2, 4, 6],
      'Seasonal mismatch blocks mating encounter.', 'اختلاف الموسم يمنع التلاقي التزاوجي.',
      ['t', 'Frog Breeding', 'جدول الضفادع', ['Species', 'Pond', 'Peak'], ['نوع', 'بركة', 'ذروة'], [['Rana A', 'North', 'March'], ['Rana B', 'North', 'June']], [['أ', 'شمال', 'مارس'], ['ب', 'شمال', 'يونيو']]]],
    ['besp-hybrid-sterile', 'A donkey (62) and horse (64) yield a mule (63). Why is the mule sterile?', 'تزاوج حمار (٦٢) وفرس (٦٤) ينتج بغلاً (٦٣) عقيماً. لماذا يعقم؟',
      'Odd chromosome count blocks homologous pairing in Meiosis I', 'العدد الفردي يعطل اقتران الكروموسومات بالمنصف', [2, 3, 7],
      'Unpaired chromosomes fail balanced gametes.', 'تعذر الازدواج يمنع تكوين أمشاج متزنة.'],
    ['besp-endosymbiont', 'which trio shared by mitochondria and bacteria proves endosymbiosis?', 'أي ثلاثية بين الميتوكندريا والبكتيريا تثبت التكافل الداخلي؟',
      'Circular DNA, 70S ribosomes, and binary fission', 'حمض حلقي ورايبوسومات \\(70\\text{S}\\) وانشطار ثنائي', [20, 21, 27],
      'Bacterial traits confirm ancient engulfment.', 'السمات البدائية تثبت الابتلاع التكافلي.',
      ['v', 'Organelle vs Bacterium', 'الميتوكندريا والبكتيريا', 'Mitochondria', 'ميتوكندريا', 'Bacteria', 'بكتيريا', 2, 3, 4, 0]],
    ['besp-hgt-bars', 'DNase halts R-strain transformation while protease fails. Why?', 'أوقف إنزيم الحمض النووي التحول بينما فشل إنزيم البروتين. لماذا؟',
      'Transformation imports free DNA cleaved by DNase', 'التحول يمتص حمضاً نووياً حراً فككه الإنزيم', [25, 26, 47],
      'Naked DNA transfers bacterial virulence.', 'المادة الوراثية الحرة هي المحولة.',
      ['b', 'Transformation', 'التحول البكتيري', ['Extract', '+Prot', '+DNase'], ['مستخلص', 'إنزيم بروتين', 'إنزيم نووي'], [78, 74, 0]]],
    ['besp-lysogenic', 'UV flips integrated lambda prophage into host lysis. Name the shift.', 'حولت الأشعة الفاج المدمج إلى تحلل فوري. ما التحول؟',
      'Prophage excision shifting lysogeny to lytic burst', 'تحرر الفاج من الاندماجية إلى التحللية', [24, 25, 26],
      'Stress excises prophage DNA to build virions.', 'الإجهاد يحرر الجينوم الفيروسي للتضاعف.',
      ['w', 'Phage Lambda', 'جدول عاثية لامدا', 'Stress', 'ظرف', ['Rich', 'UV'], ['غذاء', 'إشعاع'], ['Genome', 'Lysis'], ['جينوم', 'تحلل'], [['Integrated', '0%'], ['Excised', '100%']], [['مدمج', 'صفر٪'], ['متحرر', '١٠٠٪']]]],
    ['besp-retrovirus', 'How does AZT block HIV replication inside infected helper T cells?', 'كيف يثبط \\(\\text{AZT}\\) تضاعف \\(\\text{HIV}\\) داخل التائية المساعدة؟',
      'Reverse transcriptase inserts AZT terminating viral DNA synthesis', 'يدمجه النسخ العكسي موقفاً استطالة النسخة الفيروسية', [20, 21, 23],
      'Missing 3′-OH halts chain elongation.', 'غياب الهيدروكسيل يوقف بناء السلسلة.'],
    ['besp-vestigial', 'Why do whales retain detached pelvic bones inside muscle without hind legs?', 'لماذا تحتفظ الحيتان بعظام حوض ضامرة رغم غياب الأرجل الخلفية؟',
      'Vestigial structures inherited from four-limbed land ancestors', 'تراكيب أثرية متوارثة من أسلاف رباعية الأطراف', [19, 17, 15],
      'Vestigial bones record evolutionary descent.', 'الأعضاء الأثرية توثق السلف المشترك.'],
  ], R5, 'Evolutionary Genetics', 'الوراثة التطورية', 'Link molecular data to mechanism.', 'اربط الأدلة الجزيئية بالآلية.');

  const bHard = makeBesp([
    ['besp-pseudogene-clock', 'why do non-coding pseudogenes tick steadier than active exons?', 'لماذا تعطي الجينات الكاذبة ساعة جزيئية أدق من الإكسونات؟',
      'Lack of function frees pseudogenes from purifying selection', 'انعدام الوظيفة يحررها من الانتخاب المنقي', [62, 63, 75],
      'Neutral mutations fix steadily over time.', 'التراكم المحايد ينتظم مع الزمن.',
      ['p', 'Molecular Clock', 'الساعة الجزيئية', [0, 50], [0, 120], ['2*x'], [[15, 30], [30, 60], [45, 90]]]],
    ['besp-paraphyletic', 'how do cladists classify traditional Reptilia omitting birds?', 'كيف يصنف التفرع الزواحف التقليدية المستثنية للطيور؟',
      'Paraphyletic group omitting one descendant lineage', 'مجموعة شبه عرقية تستبعد سلالة من السلف', [17, 19, 15],
      'Monophyletic clades include all descendants.', 'الفرع الأحادي يشمل السلف وكل أحفاده.',
      ['v', 'Archosaur Clade', 'تصنيف الأركوصورات', 'Reptilia', 'زواحف تقليدية', 'Clade+Birds', 'فرع بالطيور', 3, 1, 5, 0]],
    ['besp-selection-mode', '4 mm and 14 mm finches thrive while 9 mm starve. Name the mode.', 'تنجو عصافير ٤ و١٤ ملم وتضعف ٩ ملم. ما نمط الانتخاب؟',
      'Disruptive selection favoring both phenotypic extremes', 'انتخاب مشتت يفضل الطرفين المتطرفين معاً', [8, 9, 11],
      'Bimodal peaks split traits toward divergence.', 'القمتان تشطران الجماعة تطورياً.',
      ['n', 'Beak Width (mm)', 'عرض المنقار', 2, 16, 2, [{ x: 4, label: 'High' }, { x: 9, label: 'Low' }, { x: 14, label: 'High' }], [{ x: 4, label: 'عال' }, { x: 9, label: 'ضعيف' }, { x: 14, label: 'عال' }]]],
    ['besp-archaea', 'Vent microbes carry ether lipids and histones without peptidoglycan. Name their domain.', 'ميكروبات الينابيع تملك دهون إيثر وهستونات بلا ببتيدوجلايكان. ما نطاقها؟',
      'Domain Archaea pairing prokaryotic cells with eukaryotic transcription', 'نطاق العتائق الجامع لبدائية الخلية والنسخ الحقيقي', [47, 48, 24],
      'Ether lipids and rRNA split Archaea cleanly.', 'الدهون الإيثرية تفصل العتائق.'],
    ['besp-hfr-map', 'Hfr markers enter at 6, 14, and 25 min. What do entry times map?', 'تدخل الجينات بالاقتران عند ٦ و١٤ و٢٥ دقيقة. ماذا تحدد؟',
      'Linear gene order along circular bacterial DNA', 'الترتيب الخطي والمسافات على كروموسوم البكتيريا', [24, 25, 45],
      'Timed shearing orders loci from origin.', 'التمزيق الموقوت يرتب المواقع بالدقائق.',
      ['t', 'Hfr Mapping', 'جدول الاقتران', ['Locus', 'Min', 'Share'], ['موقع', 'دقائق', 'نسبة'], [['thr+', '6', '42%'], ['lac+', '14', '26%'], ['gal+', '25', '11%']], [['أ', '٦', '٤٢٪'], ['ب', '١٤', '٢٦٪'], ['ج', '٢٥', '١١٪']]]],
    ['besp-antigenic-shift', 'point mutations cause epidemics while segment swaps cause pandemics. Distinguish them.', 'الطفرات النقطية تسبب أوبئة وتبادل القطع جائحة. ما الفرق؟',
      'Antigenic drift (point mutations) vs antigenic shift (reassortment)', 'انجراف مستضدي تدريجي مقابل إزاحة بتبادل القطع', [20, 21, 69],
      'Reassortment creates novel spikes bypassing immunity.', 'تبادل القطع ينتج مستضداً جديداً.',
      ['w', 'Influenza Table', 'جدول الإنفلونزا', 'Mode', 'آلية', ['Point', 'Swap'], ['نقطية', 'تبادل'], ['Hosts', 'Impact'], ['عوائل', 'أثر'], [['One', 'Seasonal'], ['Two', 'Pandemic']], [['واحد', 'موسمي'], ['اثنان', 'جائحة']]]],
    ['besp-species-concept', 'Why does the Biological Species Concept fail for fossil trilobites or asexual clones?', 'لماذا يعجز مفهوم النوع البيولوجي في الأحافير المنقرضة والكائنات اللاجنسية؟',
      'Requires interbreeding tests impossible for fossils or clones', 'يشترط اختبار التزاوج المتعذر في الأحافير واللاجنسية', [0, 1, 15],
      'Morphological or phylogenetic criteria apply instead.', 'تُستخدم المعايير المظهرية والتفرعية.'],
    ['besp-hw-bars', 'recessive aa doubled after a random landslide wiped half the ridge. Which rule broke?', 'تضاعفت المتنحية بعد انهيار صخري عشوائي. أي شرط انكسر؟',
      'Large population size via random bottleneck drift', 'شرط الحجم الكبير بسبب انجراف عنق الزجاجة', [8, 9, 14],
      'Non-selective crashes shift alleles by chance.', 'الكوارث العشوائية تغير الترددات بالصدفة.',
      ['b', 'Flower aa (%)', 'تردد المتنحية (٪)', ['Pre', 'Post'], ['قبل', 'بعد'], [9, 18]]],
    ['besp-mic-assay', 'Why does large vancomycin yield 0 mm inhibition on Gram-negative E. coli disks?', 'لماذا يعطي الفانكومايسين صفراً في اختبار الأقراص ضد الإشريكية سالبة الجرام؟',
      'Bulky vancomycin cannot cross Gram-negative outer porins', 'الفانكومايسين يعجز عن عبور مسام الغشاء الخارجي', [47, 24, 26],
      'Outer membrane exclusion confers intrinsic resistance.', 'الحاجز الخارجي يمنع نفاذ المضادات الكبيرة.'],
  ], R5, 'Cladistics & Microbes', 'التصنيف والميكروبات', 'Apply cladistic and molecular rules.', 'طبق قواعد التصنيف والوراثة.');

  return assembleChapter160(ACT2BIO_DOMAINS, chId, {
    qEasy, qMed, qHard, bEasy, bMed, bHard,
    cEasy: cat5.slice(0, 28), cMed: cat5.slice(28, 56), cHard: cat5.slice(56, 84),
  }, 5);
}

function buildAct2BioCh6() {
  const chId = 'act2bio-organ-systems-homeostasis';

  const qEasy = [
    ...mkQ(['map-bp', 1,
      [['athlete', 'رياضي', 120, 72], ['sprinter', 'عداء', 150, 84], ['patient', 'مريض', 117, 75], ['hypertensive', 'مرتفع الضغط', 141, 90], ['orthostatic', 'هبوط', 99, 60], ['hiker', 'متسلق', 126, 78], ['sleeper', 'نائم', 108, 66], ['climber', 'مرتفعات', 135, 81]],
      (s) => { const v = s[3] + Math.round((s[2] - s[3]) / 3); return [v, `${s[3]}+sp.Rational(${s[2]}-${s[3]},3)`, [Math.round((s[2] + s[3]) / 2), s[2] - s[3], v + 11, Math.max(40, v - 9)], [s[0], `${s[2]}`, `${s[3]}`, '?'], [s[1], `${s[2]}`, `${s[3]}`, '؟'], [s[2], s[3]], [90, 165], [60, 120], `${s[3]}+(x-${s[3]})/3`, [s[2], v]]; },
      (s) => `${s[0]} with \\(\\text{SBP}=${s[2]}\\) and \\(\\text{DBP}=${s[3]}\\text{ mmHg}\\)`, (s) => `${s[1]} بانقباضي \\(${s[2]}\\) وانبساطي \\(${s[3]}\\text{ mmHg}\\)`,
      'mean arterial pressure (\\(\\text{mmHg}\\))', 'متوسط الضغط (\\(\\text{mmHg}\\))',
      (s, v) => `Mean arterial pressure: \\(\\text{MAP}=${s[3]}+\\frac{${s[2]}-${s[3]}}{3}=${v}\\text{ mmHg}\\).`,
      (s, v) => `متوسط الضغط الشرياني يساوي \\(${s[3]}+\\frac{${s[2]}-${s[3]}}{3}=${v}\\text{ mmHg}\\).`,
      (s) => ['Use DBP + (SBP - DBP) / 3.', `Divide ${s[2] - s[3]} by 3.`], (s) => ['أضف ثلث فرق الضغطين للانبساطي.', `اقسم ${s[2] - s[3]} على ٣.`],
      ['Case', 'SBP', 'DBP', 'MAP'], ['حالة', 'انقباض', 'انبساط', 'متوسط'], ['SBP', 'DBP'], ['انقباضي', 'انبساطي'], 'Blood Pressure', 'ضغط الدم']),
    ...mkQ(['vital-cap', 3,
      [['swimmer', 'سباح', 500, 3000, 1100, 1200], ['cyclist', 'دراج', 600, 3100, 1200, 1300], ['adult', 'بالغ', 450, 2600, 1000, 1150], ['guide', 'مرشد', 550, 3200, 1150, 1250], ['singer', 'منشدة', 420, 2200, 880, 1100], ['rower', 'مجدف', 650, 3300, 1250, 1400], ['runner', 'عداء', 480, 2500, 920, 1050], ['diver', 'غواص', 520, 2800, 1080, 1180]],
      (s) => { const v = s[2] + s[3] + s[4]; return [v, `${s[2]}+${s[3]}+${s[4]}`, [v + s[5], s[3] + s[4], v - s[2], v + 350], [s[0], `${s[2]}`, `${s[3]}`, `${s[4]}`, `${s[5]}`, '?'], [s[1], `${s[2]}`, `${s[3]}`, `${s[4]}`, `${s[5]}`, '؟'], [s[2], s[3], s[4], s[5]], [0, 3], [0, 5600], `${s[2]}+${s[3]}*(x/3)+${s[4]}*(x/3)`, [3, v]]; },
      (s) => `${s[0]} with \\(\\text{TV}=${s[2]}\\), \\(\\text{IRV}=${s[3]}\\), \\(\\text{ERV}=${s[4]}\\), \\(\\text{RV}=${s[5]}\\text{ mL}\\)`, (s) => `${s[1]} بمدي \\(${s[2]}\\)، شهيق \\(${s[3]}\\)، زفير \\(${s[4]}\\)، متبقٍ \\(${s[5]}\\) مل`,
      'vital capacity in \\(\\text{mL}\\)', 'السعة الحيوية بالملليلتر',
      (s, v) => `Vital capacity omits RV: \\(${s[2]}+${s[3]}+${s[4]}=${v}\\text{ mL}\\).`,
      (s, v) => `السعة الحيوية تستبعد المتبقي: \\(${s[2]}+${s[3]}+${s[4]}=${v}\\) مل.`,
      () => ['Sum TV + IRV + ERV.', 'Exclude Residual Volume.'], () => ['اجمع المدي واحتياطي الشهيق والزفير.', 'استبعد الحجم المتبقي.'],
      ['Case', 'TV', 'IRV', 'ERV', 'RV', 'VC'], ['حالة', 'مدي', 'شهيق', 'زفير', 'متبقي', 'حيوية'], ['TV', 'IRV', 'ERV', 'RV'], ['مدي', 'شهيق', 'زفير', 'متبقي'], 'Spirometry', 'قياس التنفس']),
  ];

  const qMed = [
    ...mkQ(['renal-gfr', 5,
      [['healthy kidney', 'كلية سليمة', 30, 2, 5], ['hydrated subject', 'متطوع مرتوٍ', 24, 3, 6], ['salt control', 'ضابط ملحي', 35, 2, 7], ['dehydrated case', 'جفاف خفيف', 45, 1, 5], ['clinic rest', 'راحة سريرية', 27, 2, 5], ['alkaline urine', 'بول قلوي', 22, 3, 6], ['post-meal', 'بعد الوجبة', 32, 2, 5], ['baseline', 'فحص قياسي', 28, 2, 7]],
      (s) => { const v = Math.round((s[2] * s[3] * 10) / s[4]); return [v, `sp.Integer(${s[2]})*sp.Integer(${s[3]})/sp.Rational(${s[4]},10)`, [s[2] * s[3], Math.round(v / 2), v + 25, Math.max(12, v - 18)], [s[0], `${s[2]}`, `${s[3]}`, `0.${s[4]}`, '?'], [s[1], `${s[2]}`, `${s[3]}`, `0.${s[4]}`, '؟'], [s[2], s[3]], [0, 4], [0, Math.round((s[2] * 40) / s[4])], `${s[2]}*x/0.${s[4]}`, [s[3], v]]; },
      (s) => `${s[0]} with \\(U=${s[2]}\\), \\(V=${s[3]}\\), \\(P=0.${s[4]}\\)`, (s) => `${s[1]} بتركيز \\(U=${s[2]}\\) وتدفق \\(V=${s[3]}\\) وبلازما \\(P=0.${s[4]}\\)`,
      '\\(\\text{GFR}\\) in \\(\\text{mL/min}\\)', 'الترشيح الكبيبي (\\(\\text{mL/min}\\))',
      (s, v) => `Glomerular filtration rate: \\(\\frac{${s[2]}\\times ${s[3]}}{0.${s[4]}}=${v}\\text{ mL/min}\\).`,
      (s, v) => `معدل الترشيح الكبيبي يساوي \\(\\frac{${s[2]}\\times ${s[3]}}{0.${s[4]}}=${v}\\text{ mL/min}\\).`,
      (s) => ['Use GFR = (U × V) / P.', `Divide by 0.${s[4]}.`], (s) => ['اضرب البول بالتدفق واقسم على البلازما.', `اقسم على 0.${s[4]}.`],
      ['Case', 'U', 'V', 'P', 'GFR'], ['عينة', 'بول', 'تدفق', 'بلازما', 'ترشيح'], ['Urine U', 'Flow V'], ['البول', 'التدفق'], 'Renal Clearance', 'التصفية الكلوية']),
    ...mkQ(['nerve-delay', 7,
      [['sciatic', 'الوركي', 16, 80], ['tibial', 'الظنبوبي', 12, 60], ['ulnar', 'الزندي', 9, 75], ['median', 'المتوسط', 8, 50], ['femoral', 'الفخذي', 10, 100], ['peroneal', 'الشظوي', 18, 90], ['radial', 'الكعبري', 14, 70], ['dorsal', 'الظهري', 24, 120]],
      (s) => { const v = Math.round((s[2] * 100) / s[3]); return [v, `sp.Rational(${s[2]},10)/sp.Integer(${s[3]})*1000`, [v * 10, Math.max(2, Math.round(v / 2)), v + 14, s[3]], [s[0], `${(s[2] / 10).toFixed(1)}`, `${s[3]}`, '?'], [s[1], `${(s[2] / 10).toFixed(1)}`, `${s[3]}`, '؟'], [s[2], s[3]], [0, 3], [0, Math.round(3000 / s[3])], `1000*x/${s[3]}`, [s[2] / 10, v]]; },
      (s) => `a ${s[0]} axon of \\(${(s[2] / 10).toFixed(1)}\\text{ m}\\) at \\(${s[3]}\\text{ m/s}\\)`, (s) => `محور ${s[1]} طوله \\(${(s[2] / 10).toFixed(1)}\\text{ m}\\) بسرعة \\(${s[3]}\\text{ m/s}\\)`,
      'delay in \\(\\text{ms}\\)', 'الزمن بالميلي ثانية',
      (s, v) => `Conduction delay: \\(t=\\frac{${(s[2] / 10).toFixed(1)}}{${s[3]}}\\times 1000=${v}\\text{ ms}\\).`,
      (s, v) => `زمن التوصيل العصبي يساوي \\(\\frac{${(s[2] / 10).toFixed(1)}}{${s[3]}}\\times 1000=${v}\\text{ ms}\\).`,
      () => ['Time = distance / speed.', 'Convert seconds to ms (× 1000).'], () => ['اقسم المسافة على السرعة.', 'اضرب في ألف للميلي ثانية.'],
      ['Nerve', 'm', 'm/s', 'ms'], ['عصب', 'طول', 'سرعة', 'زمن'], ['Len dm', 'Speed'], ['طول', 'سرعة'], 'Nerve Speed', 'سرعة التوصيل']),
  ];

  const qHard = [
    ...mkQ(['clonal-exp', 2,
      [['memory B', 'بائية ذاكرة', 2, 72, 12], ['CD4 helper', 'تائية مساعدة', 3, 60, 12], ['CD8 killer', 'تائية قاتلة', 5, 48, 12], ['germinal B', 'بائية مركزية', 4, 60, 10], ['follicular T', 'تائية جريبية', 6, 48, 12], ['plasma B', 'بلازمية', 3, 80, 16], ['effector T', 'تائية فعالة', 5, 45, 9], ['mucosal B', 'بائية مخاطية', 4, 56, 8]],
      (s) => { const g = Math.round(s[3] / s[4]), v = s[2] * Math.pow(2, g); return [v, `sp.Integer(${s[2]})*sp.Integer(2)**sp.Rational(${s[3]},${s[4]})`, [s[2] * g * 2, Math.round(v / 2), v * 2, v + 24], [s[0], `${s[2]}`, `${s[4]}`, `${s[3]}`, '?'], [s[1], `${s[2]}`, `${s[4]}`, `${s[3]}`, '؟'], [s[2], s[4], s[3]], [0, g + 1], [0, s[2] * Math.pow(2, g + 1)], `${s[2]}*pow(2,x)`, [g, v]]; },
      (s) => `${s[2]} ${s[0]} cells doubling every \\(${s[4]}\\text{ h}\\) for \\(${s[3]}\\text{ h}\\)`, (s) => `${s[2]} خلايا ${s[1]} تتضاعف كل \\(${s[4]}\\) ساعات لمدة \\(${s[3]}\\) ساعة`,
      'final clonal count', 'مجموع الخلايا الناتجة',
      (s, v) => `Clonal selection across \\(${Math.round(s[3] / s[4])}\\) cycles yields \\(${s[2]}\\times 2^{${Math.round(s[3] / s[4])}}=${v}\\) cells.`,
      (s, v) => `التوسع النسيلي خلال ${Math.round(s[3] / s[4])} دورات ينتج \\(${v}\\) خلية.`,
      (s) => [`Divisions = ${s[3]} ÷ ${s[4]}.`, `Multiply ${s[2]} by 2^divisions.`], (s) => [`اقسم ${s[3]} على ${s[4]}.`, 'اضرب البداية في قوة ٢.'],
      ['Clone', 'Init', 'Step', 'Hrs', 'Tot'], ['نسيلة', 'بداية', 'دورة', 'مدة', 'مجموع'], ['Init', 'Step', 'Hrs'], ['بداية', 'دورة', 'مدة'], 'Clonal Expansion', 'التوسع النسيلي']),
    ...mkQ(['cardiac-out', 4,
      [['adult', 'بالغ', 70, 120, 50], ['marathoner', 'عداء', 50, 145, 45], ['jogger', 'مهرول', 110, 130, 40], ['post-meal', 'بعد الوجبة', 75, 115, 45], ['sprinter', 'عداء سريع', 120, 135, 35], ['walker', 'ماشٍ', 90, 125, 45], ['elder', 'مسن', 65, 110, 50], ['swimmer', 'سباح', 80, 140, 50]],
      (s) => { const v = s[2] * (s[3] - s[4]); return [v, `${s[2]}*(${s[3]}-${s[4]})`, [s[2] * s[3], s[2] * s[4], v + 800, Math.max(500, v - 900)], [s[0], `${s[2]}`, `${s[3]}`, `${s[4]}`, '?'], [s[1], `${s[2]}`, `${s[3]}`, `${s[4]}`, '؟'], [s[2], s[3], s[4]], [40, 140], [0, 15000], `${s[3] - s[4]}*x`, [s[2], v]]; },
      (s) => `${s[0]} with \\(\\text{HR}=${s[2]}\\), \\(\\text{EDV}=${s[3]}\\), \\(\\text{ESV}=${s[4]}\\text{ mL}\\)`, (s) => `${s[1]} بنبض \\(${s[2]}\\)، امتلاء \\(${s[3]}\\)، متبقٍ \\(${s[4]}\\) مل`,
      'cardiac output in \\(\\text{mL/min}\\)', 'النتاج القلبي (\\(\\text{mL/min}\\))',
      (s, v) => `Stroke volume \\(${s[3] - s[4]}\\text{ mL}\\), so \\(\\text{CO}=${s[2]}\\times ${s[3] - s[4]}=${v}\\text{ mL/min}\\).`,
      (s, v) => `حجم الضربة ${s[3] - s[4]} مل؛ والنتاج القلبي يساوي \\(${v}\\text{ mL/min}\\).`,
      () => ['Compute SV = EDV - ESV.', 'Multiply SV by heart rate.'], () => ['اطرح المتبقي من الامتلاء.', 'اضرب حجم الضربة في النبض.'],
      ['Case', 'HR', 'EDV', 'ESV', 'CO'], ['حالة', 'نبض', 'امتلاء', 'متبقي', 'نتاج'], ['HR', 'EDV', 'ESV'], ['نبض', 'امتلاء', 'متبقي'], 'Cardiac Output', 'النتاج القلبي']),
  ];

  const CAT6 = [['Homeostasis', 'الاتزان الداخلي'], ['Neurobiology', 'الأعصاب'], ['Renal Physiology', 'الكلية'], ['Cardiorespiratory', 'القلب والتنفس'], ['Immunology', 'المناعة'], ['Digestion & Muscle', 'الهضم والعضلات']];
  const COMP6 = [['Endocrine Axis', 'المحور الصماوي'], ['Neuronal Axon', 'المحور العصبي'], ['Renal Nephron', 'النفرون الكلوي'], ['Vascular Bed', 'السرير الوعائي'], ['Lymphoid Organ', 'العضو اللمفاوي'], ['Sarcomere & Gut', 'اللييف والهضم']];
  const X6P = [['Effector Organ', 'العضو المستجيب'], ['Target Receptor', 'المستقبل الهدف']];
  const X6D = [['Passive osmosis without enzymes', 'انتشار أسموزي دون إنزيم'], ['Static equilibrium halts ATP', 'اتزان سكوني يوقف الطاقة']];

  const rawC6 = [
    ['e1', 'Insulin', 'الأنسولين', 'Lowers blood glucose via uptake', 'يخفض سكر الدم بدخول الخلايا', 'Beta cells release post-meal', 'خلايا بيتا تفرزه بعد الوجبة', [1, 2, 3], 0, 0, 1],
    ['e2', 'Glucagon', 'الجلوكاجون', 'Raises glucose via glycogenolysis', 'يرفع السكر بتفكيك الجلايكوجين', 'Alpha cells fire in fast', 'خلايا ألفا تفرزه بالصيام', [0, 2, 3], 0, 0, 0],
    ['e3', 'Parathyroid Hormone', 'الجار درقية', 'Raises blood calcium from bone', 'يرفع كالسيوم الدم من العظم', 'Activates vitamin D uptake', 'ينشط فيتامين د للامتصاص', [0, 1, 3], 0, 0, 3],
    ['e4', 'Calcitonin', 'الكالسيتونين', 'Lowers blood calcium in bone', 'يخفض كالسيوم الدم بالعظم', 'Opposes parathyroid hormone', 'يعاكس هرمون الجار درقية', [0, 1, 2], 0, 0, 2],
    ['e5', 'Epinephrine', 'الأدرينالين', 'Boosts heart rate and glucose', 'يرفع النبض ويحرر الجلوكوز', 'Adrenal medulla stress hormone', 'تفرزه الكظرية عند الطوارئ', [0, 1, 5], 0, 0, 5],
    ['e6', 'Thyroxine', 'الثيروكسين', 'Elevates basal metabolic rate', 'يرفع معدل الأيض الأساسي', 'Iodine hormone governed by TSH', 'يحوي اليود وتنظمه النخامية', [2, 3, 4], 0, 0, 4],
    ['e7', 'Resting Potential', 'جهد الراحة', 'Keeps -70 mV via Na+/K+ pump', 'يحفظ -٧٠ بمضخة الصوديوم', 'Polarized baseline state', 'حالة الاستقطاب الممهدة', [7, 8, 9], 1, 1, 7],
    ['e8', 'Depolarization', 'إزالة الاستقطاب', 'Na+ channels fire +30 mV spike', 'قنوات الصوديوم تطلق الذروة', 'Opens at -55 mV threshold', 'تبدأ عند عتبة -٥٥ ملي فولت', [6, 8, 9], 1, 1, 8],
    ['e9', 'Repolarization', 'إعادة الاستقطاب', 'K+ outflow restores negativity', 'خروج البوتاسيوم يستعيد السالبية', 'Follows Na+ gate closure', 'يعقب إغلاق الصوديوم', [6, 7, 9], 1, 1, 7],
    ['e10', 'Saltatory Conduction', 'توصيل قفزي', 'Myelin leaps spikes across nodes', 'المايلين يقفز السيال بين العقد', 'Speeds axons up to 120 m/s', 'يسرع الانتقال حتى ١٢٠ م/ث', [6, 7, 8], 1, 1, 8],
    ['e11', 'Glomerular Filtration', 'ترشيح كبيبي', 'Filters plasma blocking blood cells', 'يرشح الذوائب حاجزاً الخلايا', 'Driven by capillary pressure', 'يدفعه الضغط الكبيبي', [11, 12, 13], 2, 2, 11],
    ['e12', 'Proximal Tubule', 'أنبوبة قريبة', 'Reclaims 100% filtered glucose', 'تستعيد كامل الجلوكوز والأحماض', 'Coupled to Na+ cotransport', 'مقترن بالنقل النشط للصوديوم', [10, 12, 13], 2, 2, 10],
    ['e13', 'Henle Loop', 'التواء هنلي', 'Builds medullary salt gradient', 'يبني تدرجاً ملحياً لتركيز البول', 'Countercurrent multiplier loop', 'مضاعف التيار المعاكس', [10, 11, 13], 2, 2, 11],
    ['e14', 'Vasopressin', 'فازوبريسين', 'Opens duct aquaporin-2 water pores', 'يفتح قنوات الماء بالجامعة', 'Secreted during dehydration', 'يُفرز عند الجفاف', [10, 11, 12], 2, 2, 12],
    ['e15', 'SA Pacemaker', 'عقدة جيبية', 'Initiates rhythmic heart impulses', 'تولد نبضات القلب ذاتياً', 'Tuned by autonomic nerves', 'تعدلها الأعصاب اللاإرادية', [15, 16, 17], 3, 3, 15],
    ['e16', 'AV Node Delay', 'عقدة بطينية', 'Pauses wave to fill ventricles', 'تؤخر الإشارة ليمتلئ البطينان', 'Relays to Purkinje fibers', 'توصل لألياف بركنجي', [14, 16, 17], 3, 3, 14],
    ['e17', 'Alveolar Exchange', 'تبادل سنخي', 'Diffuses O2 and CO2 passively', 'يبادل الغازات بتدرج الضغط', 'Thin wall needs surfactant', 'غشاء رقيق يدعمه الفاعل', [14, 15, 17], 3, 3, 17],
    ['e18', 'Bohr Shift', 'تأثير بور', 'Acid pH unloads extra O2', 'الحموضة تحرر أكسجيناً للعضلات', 'Driven by CO2 and lactate', 'يحفزه تراكم الحموضة والغاز', [14, 15, 16], 3, 3, 16],
    ['e19', 'Plasma B-Cells', 'خلايا بلازمية', 'Secrete antibodies neutralizing toxins', 'تفرز أجساماً مضادة للميكروبات', 'Expand after antigen fit', 'تتضاعف بالانتقاء النسيلي', [19, 20, 21], 4, 4, 19],
    ['e20', 'Helper T-Cell', 'تائية مساعدة', 'Cytokines activate B and CD8', 'تنشط البائية والقاتلة التائية', 'Targeted by HIV via CD4', 'يستهدفها فيروس نقص المناعة', [18, 20, 21], 4, 4, 18],
    ['e21', 'Cytotoxic T-Cell', 'تائية قاتلة', 'Kills infected cells via apoptosis', 'تدمر المصابة بالموت المبرمج', 'Reads peptides on MHC-I', 'تتعرف على التوافق الأول', [18, 19, 21], 4, 4, 19],
    ['e22', 'Macrophage', 'بلعمية كبيرة', 'Engulfs microbes presents MHC-II', 'تبتلع وتعرض التوافق الثاني', 'Links innate and adaptive', 'تربط الفطري بالتكيفي', [18, 19, 20], 4, 4, 20],
    ['e23', 'Pepsinogen', 'ببسينوجين', 'Activates in HCl cleaving protein', 'يتنشط بالحمض لهضم البروتين', 'Zymogen shields stomach', 'يُفرز خاملاً لحماية المعدة', [23, 24, 25], 5, 5, 23],
    ['e24', 'Bile Salts', 'أملاح الصفراء', 'Emulsifies fat droplets for lipase', 'تستحلب الدهون لعمل الليبيز', 'Stored in gallbladder', 'تصنع بالكبد وتخزن بالمرارة', [22, 24, 25], 5, 5, 22],
    ['e25', 'Villi Lacteals', 'أوعية لبنية', 'Absorbs chylomicrons into lymph', 'تمتص الدهون نحو اللمف', 'Lines core of villi', 'تمتد داخل خملات الأمعاء', [22, 23, 25], 5, 5, 23],
    ['e26', 'Sarcomere Slide', 'انزلاق عضلي', 'Slides actin-myosin via ATP', 'تنزلق الخيوط بطاقة \\(\\text{ATP}\\)', 'Shortens H-zone leaving A fixed', 'يقصر الشريط المضيء فقط', [26, 27, 24], 5, 5, 26],
    ['e27', 'Sarcoplasmic Reticulum', 'شبكة ساركوبلازمية', 'Releases Ca2+ on T-tubule cue', 'تحرر الكالسيوم عند التنبيه', 'Re-pumps Ca2+ via SERCA', 'تعيد ضخ الكالسيوم للانبساط', [25, 27, 22], 5, 5, 25],
    ['e28', 'Osteoclasts', 'هادمات العظم', 'Dissolves bone releasing blood Ca2+', 'تذيب العظم محررة الكالسيوم', 'Driven by parathyroid hormone', 'تنشط بالجار درقية', [25, 26, 3], 5, 5, 3],
    ['m1', 'Aldosterone', 'الألدوستيرون', 'Reclaims Na+ wasting K+ raising BP', 'يمتص الصوديوم ويطرح البوتاسيوم', 'Target of angiotensin II', 'تفرزه الكظرية بأمر الأنجيوتنسين', [13, 29, 30], 0, 2, 13],
    ['m2', 'Atrial Natriuretic', 'الببتيد الأذيني', 'Lowers volume blocking renin', 'يخفض الحجم مثبطاً الرينين', 'Released by stretched atria', 'يُفرز عند تمدد الأذينين', [28, 13, 30], 0, 3, 28],
    ['m3', 'Renin Axis', 'محور الرينين', 'Constricts vessels triggering aldosterone', 'يضيق الشرايين وينشط الألدوستيرون', 'Cleaves plasma angiotensinogen', 'ينشط مولد الأنجيوتنسين', [28, 29, 31], 0, 2, 29],
    ['m4', 'Hypophyseal Portal', 'أوردة نخامية', 'Sends hypothalamic signals to pituitary', 'تنقل الإشارات للنخامية الأمامية', 'Dual capillary beds avoid dilution', 'شبكتان تمنعان التخفيف', [32, 28, 29], 0, 0, 32],
    ['m5', 'Posterior Pituitary', 'نخامية خلفية', 'Secretes oxytocin and ADH from axons', 'تفرز الأوكسيتوسين والفازوبريسين عصبياً', 'Axon terminals store hormones', 'نهايات محورية تخزن الهرمونات', [31, 28, 30], 0, 0, 31],
    ['m6', 'Steroid Receptor', 'مستقبل ستيرويد', 'Binds nuclear transcription factors', 'ترتبط بمستقبلات داخلية للنسخ', 'Lipid hormones cross membranes', 'تعبر الغشاء الدهني مباشرة', [34, 31, 32], 0, 0, 34],
    ['m7', 'Peptide Messenger', 'رسول الببتيد', 'Activates surface GPCR cAMP cascade', 'تفعل مستقبلات السطح والإنزيمات', 'Stays outside cell membrane', 'هرمونات لا تعبر الغشاء', [33, 31, 32], 0, 0, 33],
    ['m8', 'Synaptic Ca2+ Gate', 'بوابة الكالسيوم', 'Fuses SNARE vesicles releasing transmitter', 'تفتح لدفع التحام الحويصلات', 'Blocked by botulinum toxin', 'يتعطل بسموم قطع الالتحام', [7, 8, 36], 1, 1, 36],
    ['m9', 'Refractory Period', 'فترة الجموح', 'Blocks backward spikes via Na+ lock', 'تمنع ارتداد السيال لإغلاق الصوديوم', 'Caps maximum firing rate', 'تحدد أقصى تواتر للإطلاق', [35, 37, 8], 1, 1, 37],
    ['m10', 'Inhibitory IPSP', 'جهد تثبيطي', 'Opens Cl- channels hyperpolarizing cell', 'يفتح قنوات الكلور مزيداً السالبية', 'Triggered by GABA receptors', 'ينشطه الناقل المثبط غابا', [35, 36, 7], 1, 1, 35],
    ['m11', 'Autonomic Balance', 'توازن لاإرادي', 'Balances stress fight with rest-digest', 'يوازن الاستنفار بالهدوء والهضم', 'Vagus nerve slows pacemaker', 'العصب الحائر يبطئ النبض', [35, 36, 37], 1, 1, 4],
    ['m12', 'Rods vs Cones', 'العصي والمخاريط', 'Splits dim night vision from color', 'تفصل حساسية الظلام عن الألوان', 'Fovea packs cones densely', 'تتركز المخاريط في النقرة', [38, 36, 40], 1, 1, 40],
    ['m13', 'Organ of Corti', 'عضو كورتي', 'Codes pitch along basilar membrane', 'يرمز التردد على الغشاء القاعدي', 'Stiff base senses high pitch', 'القاعدة الصلبة للذبذبات العالية', [39, 38, 10], 1, 1, 39],
    ['m14', 'Vasa Recta', 'أوعية مستقيمة', 'Nourishes medulla keeping salt gradient', 'تغذي النخاع دون جرف تدرجه', 'Countercurrent loop beside Henle', 'عروة موازية للتواء هنلي', [10, 11, 12], 2, 2, 12],
    ['m15', 'Lymphatic Return', 'استرجاع اللمف', 'Drains tissue fluid via lymph nodes', 'تجمع السائل البيني عبر العقد', 'One-way valves block edema', 'صمامات تمنع التورم', [14, 15, 43], 3, 4, 43],
    ['m16', 'Arteriole Resistance', 'مقاومة الشريينات', 'Drops pressure before capillaries', 'تخفض الضغط للشعيرات بتضييق القطر', 'Smooth muscle adjusts radius', 'عضلات ملساء تضبط التدفق', [42, 14, 15], 3, 3, 42],
    ['m17', 'Starling Forces', 'قوى ستارلنغ', 'Balances hydrostatic push vs oncotic pull', 'توازن الضغط الهيدروستاتيكي والأسموزي', 'Low albumin causes edema', 'نقص الألبومين يسبب التورم', [42, 43, 14], 3, 3, 42],
    ['m18', 'Fetal Hemoglobin', 'هيموغلوبين جنيني', 'Extracts O2 across placenta tightly', 'يسحب الأكسجين عبر المشيمة بقوة', 'Lacks 2,3-BPG inhibition', 'تتجاوز سلاسله مثبط البالغين', [17, 46, 47], 3, 3, 17],
    ['m19', 'Bicarbonate Transport', 'نقل البيكربونات', 'Converts CO2 to plasma bicarbonate', 'يحول \\(\\text{CO}_2\\) لبيكربونات ذائبة', 'Driven by carbonic anhydrase', 'يحفزه الأنهيدريز الكربوني', [45, 17, 47], 3, 3, 17],
    ['m20', 'Medulla Chemosensor', 'مستقبل النخاع', 'Boosts breathing on low CSF pH', 'يرفع التنفس لانخفاض حموضة السائل', 'Tracks CO2 above minor O2', 'يتابع ثاني أكسيد الكربون', [45, 46, 16], 3, 3, 46],
    ['m21', 'MHC Class I', 'توافق نسيجي أول', 'Displays viral peptides on nucleated cells', 'يعرض ببتيدات داخلية على المنواة', 'Flags hosts for CD8 lysis', 'يشير للمصابة فتُقتل', [49, 50, 51], 4, 4, 49],
    ['m22', 'MHC Class II', 'توافق نسيجي ثانٍ', 'Displays engulfed antigens on APCs', 'يعرض المبتلعات على العارضة', 'Activates naive CD4 helpers', 'ينشط التائية المساعدة البكر', [48, 50, 51], 4, 4, 48],
    ['m23', 'IgG Antibody', 'أجسام مضادة ج', 'Crosses placenta and leads memory', 'تعبر المشيمة وتسود الذاكرة', 'Opsonizes microbes cleanly', 'تطلي الميكروبات وتنشط المتمم', [48, 49, 51], 4, 4, 51],
    ['m24', 'IgE Allergy', 'أجسام مضادة هـ', 'Triggers mast-cell histamine release', 'تحفز إطلاق الهستامين بالتحسس', 'Tightens airways in asthma', 'تضيق الشعب في نوبات الربو', [48, 49, 50], 4, 4, 50],
    ['m25', 'Secretory IgA', 'أجسام مضادة أ', 'Guards tears, milk, and mucosa', 'تحمي الدموع والحليب والأمعاء', 'Dimeric form resists digestion', 'بنيتها الثنائية تقاوم الهضم', [50, 51, 49], 4, 4, 50],
    ['m26', 'Complement MAC', 'معقد المتمم', 'Punches osmotic pores in bacteria', 'يثقب جدر البكتيريا مفجراً إياها', 'Triggered by antibody coat', 'يتفعل بتسلسل بروتيني مناعي', [48, 49, 50], 4, 4, 21],
    ['m27', 'Enterokinase', 'إنتروكينيز', 'Activates trypsinogen in duodenum', 'ينشط التربسينوجين بالاثني عشر', 'Stops pancreas self-digestion', 'يمنع هضم البنكرياس لنفسه', [22, 23, 55], 5, 5, 22],
    ['m28', 'Motor Unit', 'وحدة حركية', 'Recruits fibers grading muscle force', 'يجند أليافاً لزيادة القوة', 'All fibers fire synchronously', 'تنقبض ألياف العصبون معاً', [25, 26, 27], 5, 5, 25],
    ['h1', 'V(D)J Recombination', 'دمج جيني مناعي', 'Shuffles DNA building receptor diversity', 'يعيد دمج الجينات لتنوع المستقبلات', 'Occurs prior to infection', 'يحدث قبل مواجهة المستضد', [57, 58, 59], 4, 4, 57],
    ['h2', 'Clonal Deletion', 'حذف النسائل', 'Culls self-reactive cells in thymus', 'يتلف المهاجمة للذات بالزعترية', 'Builds central self-tolerance', 'يحمي من المناعة الذاتية', [56, 58, 59], 4, 4, 56],
    ['h3', 'Active vs Passive', 'نشطة وسلبية', 'Contrasts vaccine memory vs serum', 'تفرق بين الذاكرة والأمصال المؤقتة', 'Antivenom protects immediately', 'المصل يحمي فوراً دون ذاكرة', [56, 57, 59], 4, 4, 57],
    ['h4', 'Somatic Hypermutation', 'تطفير جسدي', 'Refines antibody fit in nodes', 'يرفع ألفة الأجسام المضادة بالعقد', 'Selects tightest B clones', 'ينتقي النسائل الأعلى التصاقاً', [56, 57, 58], 4, 4, 56],
    ['h5', 'Tubuloglomerular Loop', 'تغذية كبيبية', 'Macula densa stabilizes GFR flow', 'البقعة الكثيفة تضبط الترشيح تلقائياً', 'Constricts afferent arteriole', 'تضيق الوارد عند ارتفاع الملح', [10, 13, 30], 2, 2, 10],
    ['h6', 'Urea Recycling', 'تدوير اليوريا', 'Boosts deep medullary osmolarity', 'يرفع ملوحة النخاع لحفظ الماء', 'Cycles passively with ducts', 'يدور بين القناة وهنلي', [12, 13, 41], 2, 2, 12],
    ['h7', 'Creatinine Proxy', 'مؤشر الكرياتينين', 'Estimates GFR from muscle waste', 'يقدّر الترشيح من ناتج عضلي', 'Rising plasma flags failure', 'ارتفاعه بالدم ينذر بضعف الكلية', [10, 12, 60], 2, 2, 60],
    ['h8', 'Renal pH Buffer', 'تنظيم الحموضة', 'Excretes H+ and makes bicarbonate', 'يطرح الهيدروجين ويجدد البيكربونات', 'Compensates acid shifts', 'يعوض اضطرابات التنفس بدقة', [46, 47, 60], 2, 2, 46],
    ['h9', 'Acetylcholinesterase', 'مفكك الأسيتيل كولين', 'Clears synaptic ACh for relaxation', 'يفكك الناقل لإرخاء العضلة', 'Inhibition causes spastic tetanus', 'تثبيطه يسبب تشنجاً قاتلاً', [35, 65, 66], 1, 1, 35],
    ['h10', 'Long-Term Potentiation', 'تعزيز مشبكي', 'Strengthens memory synapses via Ca2+', 'يقوي مشابك الذاكرة بالكالسيوم', 'Inserts extra AMPA channels', 'يزيد مستقبلات الاستثارة', [64, 66, 36], 1, 1, 64],
    ['h11', 'Dark Current', 'تيار الظلام', 'Light hyperpolarizes rods halting release', 'الضوء يفرط استقطاب العصي', 'Closes cGMP sodium pores', 'يغلق قنوات الصوديوم بالضوء', [39, 64, 65], 1, 1, 39],
    ['h12', 'Autonomic Ganglia', 'عقد لاإرادية', 'Relays preganglionic ACh to organs', 'يوصل الألياف الكولينية للنهائية', 'Adrenal acts as modified ganglion', 'لب الكظرية عقدة ودية', [38, 64, 65], 1, 1, 38],
    ['h13', 'Primary Hypothyroidism', 'قصور درقية أولي', 'Low T4 lifts inhibition raising TSH', 'نقص الثيروكسين يرفع محفز النخامية', 'Often follows iodine shortage', 'ينجم عن نقص اليود', [69, 70, 31], 0, 0, 69],
    ['h14', 'Secondary Failure', 'قصور نخامي', 'Lowers TSH and T4 together', 'يخفض المحفز والثيروكسين معاً', 'Contrasts high TSH of primary', 'يتميز بهبوط المحفز النخامي', [68, 70, 31], 0, 0, 68],
    ['h15', 'Graves Disease', 'فرط غريفز', 'Autoantibodies stimulate thyroid', 'أجسام تحفز الدرقية وتكبح النخامية', 'High T4 with suppressed TSH', 'ارتفاع الثيروكسين وهبوط المحفز', [68, 69, 33], 0, 0, 68],
    ['h16', 'Cortisol Axis', 'محور الكورتيزول', 'Raises glucose while muting inflammation', 'يرفع الجلوكوز ويكبح الالتهاب', 'Driven by CRH and ACTH', 'ينظمه المحور الوطائي النخامي', [4, 28, 72], 0, 0, 4],
    ['h17', 'Leptin Satiety', 'إشارة اللبتين', 'Adipose signal inhibits brain hunger', 'هرمون الدهون يثبط الجوع', 'Resistance drives obesity', 'مقاومته تسبب السمنة', [71, 0, 1], 0, 0, 0],
    ['h18', 'Frank-Starling Law', 'فرانك ستارلنغ', 'Venous stretch boosts ejection force', 'تمدد البطين يقوي دفع الدم', 'Balances right and left heart', 'يوازن ضخ نصفي القلب', [14, 15, 43], 3, 3, 14],
    ['h19', 'Baroreceptor Reflex', 'منعكس الضغط', 'Defends MAP via carotid stretch', 'يحفظ الضغط بمستقبلات الشد', 'Fires faster at high pressure', 'تزداد إشاراته بارتفاع الضغط', [43, 73, 29], 3, 3, 73],
    ['h20', 'Pores of Kohn', 'مسام كوهن', 'Shares air across adjacent alveoli', 'توفر تهوية جانبية بين الأسناخ', 'Prevents alveolar collapse', 'تمنع انخماص الأسناخ', [16, 46, 47], 3, 3, 16],
    ['h21', 'Haldane Effect', 'تأثير هالدين', 'High lung O2 promotes CO2 release', 'الأكسجين الرئوي يسرّع تحرير الغاز', 'Complements Bohr shift', 'يكمّل تأثير بور بالرئة', [17, 46, 47], 3, 3, 17],
    ['h22', 'Rigor Mortis', 'تيبس عضلي', 'ATP lack locks myosin onto actin', 'غياب \\(\\text{ATP}\\) يبقي الميوسين ملتصقاً', 'Proves ATP detaches bridges', 'يثبت دور الطاقة في الفك', [25, 26, 55], 5, 5, 25],
    ['h23', 'Slow vs Fast Fibers', 'ألياف عضلية', 'Contrasts endurance vs sprint fibers', 'تفرق بين التحمل والسرعة اللاهوائية', 'Red fibers pack myoglobin', 'الألياف الحمراء غنية بالميوغلوبين', [25, 77, 55], 5, 5, 77],
    ['h24', 'Chylomicrons', 'دقائق كيلوسية', 'Packages lipids for lacteals', 'تغلف الدهون نحو الأوعية اللبنية', 'Bypasses hepatic portal vein', 'تتجاوز الوريد البابي مبدئياً', [23, 24, 54], 5, 5, 24],
    ['h25', 'Secretin Buffer', 'سيكريتين', 'Releases bicarbonate for chyme', 'يحفز البيكربونات لمعادلة الحموضة', 'Protects intestinal enzymes', 'يحمي إنزيمات الأمعاء', [22, 54, 79], 5, 5, 81],
    ['h26', 'CCK Signal', 'كوليسيستوكينين', 'Contracts gallbladder releasing zymogens', 'يقبض المرارة ويفرز الإنزيمات', 'Triggered by fatty chyme', 'يتحفز بوصول الدهون', [80, 23, 54], 5, 5, 80],
    ['h27', 'Thymic Selection', 'انتقاء زعترية', 'Keeps T clones sensing self-MHC', 'يبقي التائية المتعرفة على الذات بلطف', 'Precedes self-attacker deletion', 'يسبق حذف الخلايا المهاجمة', [56, 57, 59], 4, 4, 57],
    ['h28', 'Erythropoietin', 'إريثروبويتين', 'Kidney boosts red blood cells', 'هرمون كلوي يزيد كريات الدم', 'Triggered by altitude hypoxia', 'يتحفز بنقص الأكسجين', [84, 85, 47], 2, 2, 47],
  ];

  const cat6 = expandCat(rawC6, 'a2b-ch6-', CAT6, COMP6, X6D, X6P);
  const R6 = rawC6.map((r) => [r[3], r[4]]);

  const bEasy = makeBesp([
    ['besp-neg-feedback', 'insulin drops blood glucose back to 90 and halts. Name this loop.', 'يعيد الأنسولين السكر إلى ٩٠ ثم يتوقف. ما الآلية؟',
      'Negative feedback reversing drift to set point', 'تغذية سالبة تعكس الانحراف نحو نقطة الضبط', [1, 4, 13],
      'Homeostasis counters swings cleanly.', 'الاتزان يعكس التغير لحفظ الثبات.',
      ['p', 'Glucose Homeostasis', 'اتزان الجلوكوز', [0, 6], [70, 170], ['90+65*exp(-0.7*x)'], [[0, 155], [2, 106], [5, 92]]]],
    ['besp-pos-feedback', 'oxytocin escalates uterine stretch until birth. Why is this not negative?', 'يصعد الأوكسيتوسين الانقباضات حتى الولادة. لماذا لا يعد سالباً؟',
      'Positive feedback amplifies drive until birth ends stimulus', 'تغذية موجبة تصعد الشد حتى ينتهي بالولادة', [0, 3, 2],
      'Positive loops accelerate to completion.', 'الحلقة الموجبة تتسارع حتى الحسم.',
      ['b', 'Oxytocin Surge', 'الأوكسيتوسين', ['Early', 'Active', 'Birth'], ['بداية', 'نشطة', 'ولادة'], [18, 48, 92]]],
    ['besp-resting-mv', 'resting potential stays at -70 mV. Which pump sustains it?', 'يستقر جهد الراحة عند -٧٠ ملي فولت. أي مضخة تحفظه؟',
      'Na+/K+ ATPase exporting 3 Na+ per 2 K+ imported', 'مضخة الصوديوم والبوتاسيوم تخرج ٣ صوديوم وتدخل ٢ بوتاسيوم', [7, 8, 9],
      'Active pumping plus K+ leak preserves polarity.', 'الضخ النشط يحفظ التدرج الكهربائي.',
      ['n', 'Axon Voltage (mV)', 'جهد الغشاء', -90, 40, 20, [{ x: -70, label: 'Rest' }, { x: -55, label: 'Thresh' }, { x: 30, label: 'Peak' }], [{ x: -70, label: 'راحة' }, { x: -55, label: 'عتبة' }, { x: 30, label: 'ذروة' }]]],
    ['besp-depolarize', 'When hillock crosses -55 mV threshold, what immediate event drives the +30 mV spike?', 'عند تجاوز هضبة المحور عتبة -٥٥، ما الحدث المولد للقمة؟',
      'Voltage-gated Na+ channels snap open for rapid influx', 'انفتاح قنوات الصوديوم الفولتية لاندفاع الصوديوم', [8, 6, 9],
      'Sodium rush flips membrane polarity.', 'اندفاع الصوديوم يعكس القطبية سريعاً.'],
    ['besp-saltatory', 'Why does myelin loss in multiple sclerosis slow motor nerve conduction?', 'لماذا يبطئ تآكل المايلين توصيل السيال العصبي الحركي؟',
      'Lost insulation blocks saltatory jumps between nodes', 'فقد العزل يعطل القفز السريع بين عقد رانفييه', [6, 7, 8],
      'Exposed stretches leak charge and fire slowly.', 'الأجزاء المكشوفة توصل ببطء متصل.'],
    ['besp-bowman', 'glucose matches plasma while albumin is 0 in Bowman capsule. Why?', 'يتساوى الجلوكوز وينعدم الألبومين بمحفظة بومان. ما السبب؟',
      'Glomerular filter sieves solutes blocking proteins', 'الترشيح الكبيبي يمرر الذوائب ويحجز البروتينات', [11, 12, 13],
      'Podocyte slits exclude macromolecules by size.', 'الثقوب الكبيبية تمنع الجزيئات الضخمة.',
      ['t', 'Bowman Filtrate', 'جدول الترشيح', ['Solute', 'Plasma', 'Bowman'], ['مادة', 'بلازما', 'بومان'], [['Glucose', '90', '90'], ['Albumin', '4.2', '0']], [['جلوكوز', '٩٠', '٩٠'], ['ألبومين', '٤.٢', 'صفر']]]],
    ['besp-henle', 'water exits descending limb while ascending limb pumps salt. What forms?', 'يخرج الماء نزولاً ويُضخ الملح صعوداً. ماذا ينتج؟',
      'Countercurrent multiplier concentrating medullary gradient', 'مضاعف التيار المعاكس لتركيز النخاع والبول', [10, 11, 13],
      'Medullary salt pulls water from ducts.', 'التدرج الملحي يسحب الماء لاحقاً.',
      ['w', 'Henle Loop', 'جدول هنلي', 'Limb', 'ذراع', ['Descend', 'Ascend'], ['نازل', 'صاعد'], ['Water', 'NaCl'], ['ماء', 'ملح'], [['High', 'Zero'], ['Zero', 'Active']], [['عالٍ', 'صفر'], ['صفر', 'نشط بالطاقة']]]],
    ['besp-bohr-shift', 'acidic muscle blood (pH 7.2) shifts oxygen saturation rightward. What follows?', 'تخفض الحموضة المنحنى يميناً في العضلة. ما الأثر؟',
      'Bohr shift lowers affinity unloading O2 to muscles', 'تأثير بور يخفض الألفة محرراً أكسجيناً للعضلات', [14, 15, 16],
      'Acid signals active tissues needing oxygen.', 'الحموضة توجه الأكسجين للنسيج النشط.',
      ['p', 'Bohr Shift', 'تأثير بور', [0, 100], [0, 105], ['100*x*x/(x*x+676)'], [[26, 50], [40, 70], [80, 90]]]],
    ['besp-surfactant', 'Why do newborns lacking pulmonary surfactant suffer alveolar collapse?', 'لماذا تنخمص حويصلات الخدج عند نقص الفاعل بالسطح؟',
      'High alveolar water surface tension pulls sacs shut', 'ارتفاع التوتر السطحي للماء يشد الحويصلات للانغلاق', [14, 15, 17],
      'Surfactant breaks cohesive water tension.', 'المادة تخفض التوتر السطحي للأسناخ.'],
    ['besp-innate-adapt', 'which dual hallmark belongs strictly to adaptive lymphocytes?', 'أي سمتين تختصان بالمناعة التكيفية وحدها؟',
      'Antigen-specific receptors and durable memory', 'مستقبلات نوعية للمستضد وذاكرة مناعية ممتدة', [20, 21, 53],
      'Adaptive clones remember pathogens for years.', 'تحتفظ اللمفاوية بذاكرة طويلة.',
      ['v', 'Innate vs Adaptive', 'الفطرية والتكيفية', 'Innate', 'فطرية', 'Adaptive', 'تكيفية', 4, 3, 2, 0]],
  ], R6, 'Homeostasis', 'الاتزان', 'Link feedback to physiology.', 'اربط التغذية الراجعة بالاستجابة.');

  const bMed = makeBesp([
    ['besp-memory-igg', 'Day-28 booster triggers tenfold IgG in 48 h. What drives this speed?', 'تقفز \\(\\text{IgG}\\) سريعاً عند التعرض الثاني. ما سبب السرعة؟',
      'Memory B and helper T cells expand into plasma clones', 'خلايا الذاكرة تتحول سريعاً لخلايا بلازمية', [20, 21, 53],
      'Memory pools bypass naive priming delay.', 'وجود نسائل الذاكرة يختصر الزمن.',
      ['p', 'Secondary IgG', 'الاستجابة الثانوية', [0, 35], [0, 100], ['12+78/(1+exp(-1.5*(x-28)))'], [[5, 12], [28, 51], [32, 90]]]],
    ['besp-cd4-hub', 'Why does HIV loss of CD4+ helpers disable both antibodies and killer T lysis?', 'لماذا يوقف فقدان \\(\\text{CD4}^+\\) الأجسام المضادة والقاتلة معاً؟',
      'Helper T cytokines co-activate both B and CD8 clones', 'سيتوكينات المساعدة تنشط البائية والقاتلة معاً', [21, 51, 53],
      'CD4 helpers sit at the center of immunity.', 'التائية المساعدة محور المناعة المكتسبة.'],
    ['besp-cd8-bars', 'CD8 T cells lyse viral targets sparing healthy cells. What weapon acts?', 'تدمر القاتلة المصابة دون السليمة. بأي بروتينات تنفذ القتل؟',
      'Perforin pores and granzymes driving apoptosis', 'البيرفورين والجرانزيم لتحفيز الموت المبرمج', [18, 51, 52],
      'Apoptosis destroys viral factories cleanly.', 'الموت المبرمج يدمر الخلية المصابة.',
      ['b', 'CD8 Lysis (%)', 'القتل الموجه (٪)', ['Healthy', 'Infected'], ['سليمة', 'مصابة'], [2, 89]]],
    ['besp-mhc-twoway', 'APCs present MHC Class II exclusively. Which T cell binds Class II?', 'تعرض العارضة الصنف الثاني. أي خلية تائية ترتبط به؟',
      'CD4 Helper T cells inspecting engulfed antigens', 'التائية المساعدة \\(\\text{CD4}^+\\) لفحص المبتلعات', [20, 51, 52],
      'MHC-II engages CD4 helpers.', 'الصنف الثاني يرتبط بالتائية المساعدة.',
      ['w', 'MHC Class', 'جدول التوافق', 'Class', 'صنف', ['MHC I', 'MHC II'], ['أول', 'ثانٍ'], ['Host', 'T-Cell'], ['عارض', 'تائية'], [['All', 'CD8'], ['APCs', '?']], [['منواة', 'قاتلة'], ['عارضة', '؟']]]],
    ['besp-ig-table', 'identify the early pentamer and the class crossing the placenta.', 'حدد الفئة الخماسية المبكرة والفئة العابرة للمشيمة.',
      'IgM pentamer acute responder and IgG placental monomer', 'الخماسي \\(\\text{IgM}\\) والعابر للمشيمة \\(\\text{IgG}\\)', [21, 51, 53],
      'IgM marks acute infection; IgG shields fetus.', 'الخماسي مبكر والمشيمي يحمي الجنين.',
      ['t', 'Antibody Classes', 'جدول الأجسام المضادة', ['Class', 'Form', 'Role'], ['فئة', 'بنية', 'دور'], [['IgM', 'Pentamer', 'Acute'], ['IgG', 'Monomer', 'Placenta'], ['IgA', 'Dimer', 'Mucosa']], [['فئة م', 'خماسي', 'مبكر'], ['فئة ج', 'أحادي', 'مشيمة'], ['فئة أ', 'ثنائي', 'مخاطي']]]],
    ['besp-hypothyroid', 'Iodine shortage blocks T3/T4 synthesis. How do TSH and metabolism change?', 'نقص اليود يمنع الثيروكسين. كيف يتأثر \\(\\text{TSH}\\) والأيض؟',
      'TSH climbs via lost feedback as metabolism drops', 'يرتفع \\(\\text{TSH}\\) لزوال الكبح ويهبط الأيض', [0, 1, 2],
      'Low T4 lifts pituitary inhibition.', 'نقص الثيروكسين يحرر النخامية للإفراز.'],
    ['besp-pituitary-tumor', 'Tests show BOTH high T4 and high TSH together. Where is the lesion?', 'أظهرت الفحوص ارتفاع الثيروكسين و\\(\\text{TSH}\\) معاً. أين الخلل؟',
      'TSH-secreting pituitary tumor ignoring T4 inhibition', 'ورم نخامي مفرز لـ \\(\\text{TSH}\\) يتجاهل التثبيط', [68, 69, 32],
      'Healthy high T4 suppresses pituitary TSH.', 'الثيروكسين المرتفع يكبح النخامية السليمة.'],
    ['besp-diabetes-venn', 'what hallmark appears in both Type 1 and Type 2 diabetes?', 'ما السمة المشتركة بين السكري الأول والثاني؟',
      'Hyperglycemia and glucosuria from absent insulin or resistance', 'ارتفاع سكر الدم وبيلة سكرية لفقد الأنسولين أو المقاومة', [1, 2, 3],
      'Both impair cellular glucose uptake.', 'كلاهما يعطل دخول الجلوكوز للخلايا.',
      ['v', 'Type 1 vs Type 2', 'السكري ١ و٢', 'Type 1', 'النوع ١', 'Type 2', 'النوع ٢', 2, 2, 4, 0]],
    ['besp-adh-aqp2', 'During dehydration, how does ADH save water inside collecting ducts?', 'أثناء الجفاف، كيف يحفظ \\(\\text{ADH}\\) الماء داخل القناة الجامعة؟',
      'Inserts aquaporin-2 water pores for passive reclaim', 'يغرس قنوات الأكوابورين-٢ لعودة الماء أسموزياً', [10, 11, 12],
      'Water follows medullary salt gradient.', 'يتدفق الماء نحو النخاع المالح.'],
  ], R6, 'Immunology & Endocrinology', 'المناعة والغدد', 'Link immune specificity and endocrine loops.', 'اربط المناعة النوعية وحلقات الغدد.');

  const bHard = makeBesp([
    ['besp-medulla-co2', 'hyperventilating lifts blood pH to 7.56. Why does blackout risk rise?', 'يرفع فرط التهوية القلوية إلى ٧.٥٦. لماذا يزداد خطر الإغماء؟',
      'Medulla senses low CO2 delaying breath urge until O2 drops', 'النخاع يرصد نقص \\(\\text{CO}_2\\) مؤخراً الشهيق', [16, 17, 45],
      'Central drive tracks CO2 acidity over O2.', 'مراكز التنفس تتبع حموضة ثاني أكسيد الكربون.',
      ['n', 'Arterial pH Drive', 'مقياس الحموضة والتنفس', 7.1, 7.6, 0.1, [{ x: 7.2, label: 'High' }, { x: 7.4, label: 'Norm' }, { x: 7.56, label: 'Muted' }], [{ x: 7.2, label: 'قوي' }, { x: 7.4, label: 'طبيعي' }, { x: 7.56, label: 'مثبط' }]]],
    ['besp-baroreceptor', 'Sudden standing drops carotid pressure briefly. How does the reflex restore MAP?', 'الوقوف المفاجئ يخفض الضغط السباتي. كيف يستعيد المنعكس الضغط؟',
      'Reduced baroreceptor firing boosts sympathetic heart tone', 'تراجع إشارات الضغط ينشط الودي رافعاً النبض', [14, 15, 29],
      'Fewer carotid signals disinhibit sympathetic output.', 'نقص الكبح يطلق التحفيز الودي.'],
    ['besp-nmj-curare', 'curare blocks twitch while ACh release stays normal. What failed?', 'يمنع الكورار الانقباض مع بقاء إفراز الناقل طبيعياً. ما الخطوة المعطلة؟',
      'Postsynaptic ACh binding and sarcolemma depolarization', 'ارتباط الأسيتيل كولين وإزالة استقطاب الليف', [6, 8, 35],
      'Blocked receptors prevent muscle action potential.', 'سد المستقبلات يمنع جهد الفعل العضلي.',
      ['w', 'Curare NMJ', 'جدول الكورار', 'State', 'حالة', ['Control', 'Curare'], ['ضابط', 'كورار'], ['ACh', 'Twitch'], ['ناقل', 'انقباض'], [['Normal', 'Contract'], ['Normal', 'Paralyzed']], [['طبيعي', 'منقبض'], ['طبيعي', 'مشلول']]]],
    ['besp-summation', 'A soma receives two subthreshold EPSPs and one Cl- IPSP together. What governs firing?', 'يستقبل عصبون نبضتين استثاريتين ونبضة تثبيطية للكلور. ما الذي يحكم الإطلاق؟',
      'Spatial and temporal summation at axon hillock hitting -55 mV', 'الجمع المكاني والزماني عند هضبة المحور نحو عتبة -٥٥', [6, 8, 36],
      'Trigger-zone net voltage decides spike firing.', 'صافي الجهد عند الهضبة يقرر الإطلاق.'],
    ['besp-botulinum-table', 'botulinum cuts SNARE proteins despite normal Ca2+ entry. Why does paralysis follow?', 'يقطع البوتولينوم بروتين الالتحام رغم دخول الكالسيوم. ما سبب الشلل؟',
      'Vesicle fusion and ACh exocytosis fail despite Ca2+ influx', 'تعطل التحام الحويصلات وإفراز الناقل رغم الكالسيوم', [6, 8, 36],
      'SNAREs fuse vesicles with terminal membrane.', 'بروتينات الالتحام ضرورية لإفراز الناقل.',
      ['t', 'Toxin Assay', 'جدول البوتولينوم', ['Trial', 'Ca2+', 'SNARE', 'ACh'], ['تجربة', 'كالسيوم', 'التحام', 'ناقل'], [['Ctrl', 'Norm', 'Intact', '100%'], ['Toxin', 'Norm', 'Cut', '0%']], [['طبيعي', 'طبيعي', 'سليم', '١٠٠٪'], ['مسمم', 'طبيعي', 'مقطوع', 'صفر٪']]]],
    ['besp-aldosterone-bars', 'excess aldosterone raises BP while wasting serum K+. Why?', 'يرفع فرط الألدوستيرون الضغط ويخفض بوتاسيوم الدم. لماذا؟',
      'Drives distal Na+ retention while secreting K+ in urine', 'يزيد امتصاص الصوديوم مقابل طرح البوتاسيوم بالبول', [10, 11, 13],
      'Principal cells exchange Na+ for secreted K+.', 'الأنبوبة البعيدة تستعيد الصوديوم وتطرح البوتاسيوم.',
      ['b', 'Aldosterone (%)', 'تأثير الألدوستيرون (٪)', ['Na+ Kept', 'K+ Lost'], ['احتباس الصوديوم', 'طرح البوتاسيوم'], [92, 88]]],
    ['besp-arteriole-drop', 'pressure plunges steeply across systemic arterioles. Why is this vital?', 'يهبط الضغط بشدة عبر الشريينات. ما أهمية ذلك؟',
      'Arteriolar resistance shields fragile capillaries and slows flow', 'مقاومة الشريينات تحمي الشعيرات الرقيقة وتبطئ الجريان', [14, 15, 29],
      'Single-cell capillaries burst under high surges.', 'الشعيرات الرقيقة تنفجر دون خفض الضغط.',
      ['p', 'Vascular Pressure', 'انحدار الضغط', [0, 6], [0, 110], ['95-80/(1+exp(-2.5*(x-3)))'], [[1, 95], [3, 55], [5, 15]]]],
    ['besp-vdj-recomb', 'How do ~20,000 genes generate billions of B-cell receptors before infection?', 'كيف تنتج ٢٠ ألف جينة مليارات المستقبلات المناعية قبل أي عدوى؟',
      'Somatic V(D)J DNA segment recombination during maturation', 'إعادة التركيب الجسدي لمقاطع الجينات أثناء النضج', [57, 58, 59],
      'Lymphocytes splice V, D, J segments uniquely.', 'تقص وتدمج مقاطع الجينات لبناء مستقبلات فريدة.'],
    ['besp-rh-pie', 'why do anti-Rh antibodies cross placenta while anti-A/B IgM cannot?', 'لماذا تعبر أضداد الريزيسي المشيمة بعكس أضداد فصائل الدم \\(\\text{IgM}\\)؟',
      'Anti-Rh IgG monomers cross unlike bulky IgM pentamers', 'أضداد \\(\\text{IgG}\\) الأحادية تعبر بعكس \\(\\text{IgM}\\) الخماسية', [50, 51, 53],
      'Molecular class governs transplacental transfer.', 'البنية الأحادية تسمح بعبور المشيمة.',
      ['o', 'Placental Transfer (%)', 'العبور بالمشيمة (٪)', [{ label: 'IgG (96%)', value: 96 }, { label: 'IgM (0%)', value: 0 }, { label: 'Trace (4%)', value: 4 }], [{ label: 'جسم ج (96%)', value: 96 }, { label: 'جسم م (0%)', value: 0 }, { label: 'شظايا (4%)', value: 4 }]]],
  ], R6, 'Integrative Systems', 'تكامل الأجهزة', 'Analyze neural, renal, and immune integration.', 'حلل تكامل الأعصاب والكلية والمناعة.');

  return assembleChapter160(ACT2BIO_DOMAINS, chId, {
    qEasy, qMed, qHard, bEasy, bMed, bHard,
    cEasy: cat6.slice(0, 28), cMed: cat6.slice(28, 56), cHard: cat6.slice(56, 84),
  }, 6);
}

module.exports = { buildAct2BioCh5, buildAct2BioCh6 };
