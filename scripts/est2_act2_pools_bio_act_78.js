'use strict';

const H = require('./est2_act2_sci_bank_helpers');
const { ACT2BIO_DOMAINS } = require('./est2_act2_curr_bio');
const {
  mkNum, mkCon, arrChoices, buildCatalogItem, assembleChapter160,
} = require('./est2_act2_pools_bio');

const R = String.raw;
const pl = (s) => s.trim().split('\n').map((l) => l.trim().split('|'));

const Q_EN = [
  (g, a) => `In a biology assay where ${g}, compute ${a}.`,
  (g, a) => `Examine the measurement table where ${g}; find ${a} to complete the table.`,
  (g, a) => `Field sampling indicates ${g}. What is ${a}?`,
  (g, a) => `Inspect the bar chart comparing inputs where ${g}. Calculate ${a}.`,
  (g, a) => `Controlled trials record ${g}; determine ${a}.`,
  (g, a) => `From the response curve on the graph where ${g}, evaluate ${a}.`,
  (g, a) => `Lab measurements confirm ${g}. How large is ${a}?`,
  (g, a) => `Suppose ${g}; find the exact value of ${a}.`,
];
const Q_AR = [
  (g, a) => `في فحص مخبري حيث ${g}، احسب ${a}.`,
  (g, a) => `راجع جدول القياسات حيث ${g}؛ أوجد ${a} لإكمال الجدول.`,
  (g, a) => `تشير العينات الميدانية إلى أن ${g}. ما قيمة ${a}؟`,
  (g, a) => `افحص مخطط الأعمدة للمعطيات حيث ${g}. احسب ${a}.`,
  (g, a) => `سُجل في التجربة المضبوطة أن ${g}؛ حدد ${a}.`,
  (g, a) => `من منحنى الرسم البياني حيث ${g}، احسب ${a}.`,
  (g, a) => `تؤكد القياسات المخبرية أن ${g}. كم يبلغ ${a}؟`,
  (g, a) => `بفرض أن ${g}، أوجد القيمة الدقيقة لـ ${a}.`,
];

function mkFig(f) {
  if (!f) return {};
  const [t, ...a] = f;
  if (t === 't') return H.figTable(a[0], a[1], a[2], a[3], a[4], a[5]);
  if (t === '2') return H.figTwoWay(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9]);
  if (t === 'b') return H.figBars(a[0], a[1], a[2], a[3], a[4]);
  if (t === 'p') return H.figPlot(a[0], a[1], a[2], a[3], a[4], a[5]);
  if (t === 'i') return H.figPie(a[0], a[1], a[2], a[3]);
  if (t === 'v') return H.figVenn(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], 0);
  if (t === 'n') return H.figNumberline(a[0], a[1], a[2], a[3], a[4], a[5], a[6]);
  return {};
}

function mkQ(sub, fn, raw) {
  return pl(raw).map((row, i) => {
    const s = row.map((v, k) => (k < 2 ? v : Number(v)));
    const r = fn(s, i);
    const fig = i === 1 ? H.figTable(r.tE, r.tA, r.cE, r.cA, r.rE, r.rA)
      : i === 3 ? H.figBars(r.bE, r.bA, r.lE, r.lA, r.bv)
        : i === 5 ? H.figPlot(r.pE, r.pA, r.xl, r.yl, r.fns, r.pts) : {};
    return {
      sub, qEn: Q_EN[i](r.gE, r.aE), qAr: Q_AR[i](r.gA, r.aA),
      val: r.v, alts: arrChoices(r.alts), solEn: r.sE, solAr: r.sA,
      hintsEn: r.hE, hintsAr: r.hA, sympy_cert: H.makeSympyIntCert(r.py, r.v), ...fig,
    };
  });
}

function mkB(raw, D, TH, pfx, figs = {}) {
  return pl(raw).map((c, i) => {
    const [qE, qA, aE, aA, ds, wE, wA, hE, hA, ti] = c;
    const dist = ds.split(',').map((x) => {
      const idx = Number(x);
      if (!D[idx] || D[idx][0] === aE || D[idx][1] === aA) throw new Error(`Bad dist ${idx} ${pfx}-b${i + 1}`);
      return D[idx];
    });
    const th = TH[Number(ti)];
    return {
      sub: `${pfx}-b${i + 1}`, qEn: qE, qAr: qA, ansEn: aE, ansAr: aA, dist,
      solEn: `${aE}. ${wE}`, solAr: `${aA}؛ ${wA}`,
      hintsEn: [hE, th[0], th[2]], hintsAr: [hA, th[1], th[3]],
      ...mkFig(figs[i]),
    };
  });
}

function mkC(raw, D, CAT, CMP, PRT, pfx, off, tp) {
  return pl(raw).map((c, i) => {
    const [eE, eA, rE, rA, cE, cA, ds] = c;
    const [d1, d2, d3, ci, cmi, pi] = ds.split(',').map(Number);
    const dist = [d1, d2, d3].map((idx) => {
      if (!D[idx] || D[idx][0] === rE || D[idx][1] === rA) throw new Error(`Bad cat ${idx} ${pfx}-${tp}${i + 1}`);
      return D[idx];
    });
    const v1 = 22 + ((i + off) % 17), v2 = 12 + (((i + off) * 3) % 9), v3 = 4 + (((i + off) * 2) % 6);
    return [
      `${pfx}-${tp}${i + 1}`, eE, eA, rE, rA, cE, cA,
      dist[0][0], dist[0][1], dist[1][0], dist[1][1], dist[2][0], dist[2][1],
      CAT[ci][0], CAT[ci][1], v1, v2, v3,
      CMP[cmi][0], CMP[cmi][1], PRT[pi][0], PRT[pi][1],
    ];
  });
}

function buildAct2BioCh7() {
  const CAT = pl(R`
Stomatal Control|ضبط الثغور
Life Cycles|تبادل الأجيال
Auxin Tropisms|انتحاء الأكسين
Plant Hormones|الهرمونات النباتية
Pollination|التلقيح والبذور
Woody Growth|النمو الوعائي
Light Spectra|طيف الكلوروفيل`);
  const CMP = pl(R`
Lower Epidermis|البشرة السفلية
Moss Tissue|نسيج الحزاز
Fern Sporangia|حوافظ السرخس
Coleoptile Tip|قمة البادرة
Ripening Fruit|الثمرة الناضجة
Flower Ovule|بويضة الزهرة
Vascular Cambium|الكامبيوم الوعائي
Leaf Mesophyll|نسيج الورقة`);
  const PRT = pl(R`
Upper Cuticle|الأدمة العليا
Sporophyte|الطور البوغي
Gibberellin|الجبرلين
Abscisic Acid|حمض الأبسيسيك
Phloem Tube|أنبوب اللحاء
Wind Pollen|لقاح هوائي
Carotenoid|الكاروتين
Cork Bark|القلف الفليني`);
  const D = pl(R`
Pumps water out by root mitosis|يطرد الماء بانقسام الجذر
Absorbs green 550 nm light maximally|يمتص الأخضر ٥٥٠ نانومتر بقوة
Makes haploid spores inside ovaries|ينتج أبواغاً داخل المبيض
Forms gametes directly via meiosis|يكون الأمشاج بالانقسام المنصف
Thickens waxy cuticle on stems only|يغلظ الأدمة على الساق فقط
Acidifies soil nitrate outside roots|يحمّض النترات خارج الجذر
Opens stomata wide during drought|يفتح الثغور عند الجفاف الشديد
Pumps sucrose via dead xylem tracheids|يضخ السكروز في الخشب الميت
Halts wind pollen release completely|يوقف إطلاق اللقاح الهوائي
Turns chloroplasts into fungal chitin|يحول البلاستيدة إلى كايتين
Triggers sprouting during winter frost|يحفز الإنبات أثناء الصقيع
Forms triploid petals after rainfall|يبني بتلات ثلاثية بالمطر
Blocks phloem companion proton pumps|يزيل مضخات البروتون باللحاء
Reflects blue and red wavelengths fully|يعكس الأزرق والأحمر كلياً
Needs liquid water for pine pollination|يشترط الماء للقاح الصنوبر
Stops ethylene synthesis in ripe fruit|يمنع الإيثيلين بالثمر الناضج
Adds secondary xylem toward outer bark|يبني الخشب نحو القلف الخارجي
Replaces cellulose walls with keratin|يستبدل السليلوز بالكيراتين
Bends illuminated shoots toward darkness|يحني الساق نحو الجانب المظلم
Splits water inside phloem sieve plates|يشطر الماء بالصفائح الغربالية`);
  const TH = pl(R`
Check guard-cell K+ influx and turgor pressure.|تتبع دخول البوتاسيوم وضغط الامتلاء بالخلية الحارسة.|Verify leaf surface and vapor gradient direction.|تحقق من سطح الورقة وتدرج بخار الماء.
Remember: sporophyte (2n) makes spores (1n) by meiosis.|البوغي الثنائي ينتج أبواغاً بالانقسام المنصف.|Gametophytes (1n) always make gametes by mitosis.|المشيجي الأحادي ينتج الأمشاج بالانقسام المتساوي.
Separate tip light perception from lower bending zone.|فرق بين القمة المستقبلة للضوء ومنطقة الانحناء.|Auxin acidifies walls so expansins loosen cellulose.|يحمض الأكسين الجدار فتنشط الإكسبانسينات لتليين السليلوز.
Compare volatile ethylene with drought ABA signaling.|قارن غاز الإيثيلين بإشارات حمض الأبسيسيك للجفاف.|Check hormone ratios in ripening fruit and lateral buds.|راجع نسب الهرمونات في الثمار والبراعم الجانبية.
Trace double fertilization (2n zygote and 3n endosperm).|تتبع الإخصاب المزدوج لتكوين اللاقحة والإندوسبيرم.|Match pollen structure to wind or insect vectors.|طابق بنية اللقاح مع ناقل التلقيح المناسب.
Distinguish inward xylem from outward phloem rings.|ميز الخشب الداخلي عن اللحاء الخارجي.|Link vessel width to spring rainfall versus drought.|اربط اتساع الأوعية بوفرة أمطار الربيع مقابل الجفاف.`);

  const qEasy = [
    ...mkQ('stomata-count', ([e, a, d, ar]) => {
      const v = d * ar;
      return {
        gE: `${e} lower epidermis averages \\(${d}\\) stomata/\\(\\text{mm}^2\\) over \\(${ar}\\text{ mm}^2\\)`,
        gA: `متوسط ثغور البشرة السفلية في ${a} يساوي \\(${d}\\) في \\(\\text{mm}^2\\) على مساحة \\(${ar}\\text{ mm}^2\\)`,
        aE: 'total stomatal pore count', aA: 'العدد الكلي للثغور', v, alts: [d + ar, v >> 1, v + d, v * 2],
        sE: `Multiply stomatal density by leaf area: \\(${d}\\times${ar}=${v}\\text{ stomata}\\).`,
        sA: `بضرب كثافة الثغور في مساحة الورقة: \\(${d}\\times${ar}=${v}\\) ثغراً.`,
        hE: ['Multiply stomata per mm² by leaf area.', `Compute ${d} × ${ar}.`, 'Check that mm² units cancel cleanly.'],
        hA: ['اضرب عدد الثغور في المليمتر المربع بالمساحة.', `احسب ${d} × ${ar}.`, 'تُختصر وحدة المساحة ليبقى العدد.'],
        py: `(${d})*(${ar})`,
        tE: `Stomata Density (${e})`, tA: `جدول الثغور (${a})`, cE: ['Leaf', '/mm2', 'mm2', 'Total'], cA: ['الورقة', 'الكثافة', 'المساحة', 'المجموع'], rE: [[e, `${d}`, `${ar}`, '?']], rA: [[a, `${d}`, `${ar}`, '؟']],
        bE: `Stomata Inputs (${e})`, bA: `معطيات الثغور (${a})`, lE: ['Density (/mm2)', 'Area (mm2)'], lA: ['الكثافة', 'المساحة'], bv: [d, ar],
        pE: `Stomatal Count (${e})`, pA: `منحنى الثغور (${a})`, xl: [0, ar + 4], yl: [0, v + 300], fns: [`${d}*x`], pts: [[ar - 4, d * (ar - 4)]],
      };
    }, R`
sunflower|دوار الشمس|120|15
maple|القيقب|180|12
oak|البلوط|240|10
pea|البازلاء|150|14
bean|الفاصولياء|210|11
tomato|الطماطم|160|16
geranium|الجيرانيوم|140|20
coleus|الكوليوس|190|15`),
    ...mkQ('spore-meiosis', ([e, a, n]) => {
      const v = 4 * n;
      return {
        gE: `${e} sporangia hold \\(${n}\\) diploid sporocytes (\\(2n\\)) completing meiosis`,
        gA: `حافظة ${a} تحوي \\(${n}\\) خلية أمية بوغية (\\(2n\\)) تكمل الانقسام المنصف`,
        aE: 'haploid spores produced', aA: 'عدد الأبواغ الأحادية الناتجة', v, alts: [n, 2 * n, 8 * n, v + 12],
        sE: `Each diploid \\(2n\\) sporocyte yields \\(4\\) haploid meiospores: \\(4\\times${n}=${v}\\).`,
        sA: `تنتج كل خلية أمية ثنائية أربعة أبواغ أحادية بالمنصف: \\(4\\times${n}=${v}\\).`,
        hE: ['Meiosis produces 4 haploid spores per 2n cell.', `Multiply ${n} by 4.`, 'Avoid mitotic factor of 2.'],
        hA: ['الانقسام المنصف يعطي ٤ أبواغ للخلية.', `اضرب ${n} في ٤.`, 'تجنب معامل ٢ الخاص بالانقسام المتساوي.'],
        py: `4*(${n})`,
        tE: `Sporangia Assay (${e})`, tA: `جدول الحافظة (${a})`, cE: ['Species', '2n Cells', '1n Spores'], cA: ['النوع', 'خلايا أمية', 'الأبواغ'], rE: [[e, `${n}`, '?']], rA: [[a, `${n}`, '؟']],
        bE: `Sporocyte Count (${e})`, bA: `الخلايا الأمية (${a})`, lE: ['2n Cells', 'Spores/Cell'], lA: ['الخلايا الثنائية', 'أبواغ/خلية'], bv: [n, 4],
        pE: `Meiotic Output (${e})`, pA: `منحنى الأبواغ (${a})`, xl: [0, n + 10], yl: [0, v + 40], fns: ['4*x'], pts: [[n - 10, 4 * (n - 10)]],
      };
    }, R`
bracken fern|السرخس|32
sphagnum moss|الحزاز|45
horsetail|ذيل الحصان|28
maidenhair|كزبرة البئر|64
polytrichum|البوليتريكوم|55
clubmoss|رجل الذئب|36
boston fern|سرخس بوسطن|75
liverwort|حشيشة الكبد|42`),
  ];

  const qMed = [
    ...mkQ('potometer-rate', ([e, a, ml, ar, h]) => {
      const v = Math.round((1000 * ml) / (ar * h));
      return {
        gE: `${e} shoot (\\(${ar}\\text{ cm}^2\\) leaf area) loses \\(${ml}\\text{ mL}\\) over \\(${h}\\text{ hr}\\)`,
        gA: `غصن ${a} مساحته الورقية \\(${ar}\\text{ cm}^2\\) يفقد \\(${ml}\\text{ mL}\\) خلال \\(${h}\\) ساعات`,
        aE: 'transpiration rate in \\(\\mu\\text{L}/(\\text{cm}^2\\cdot\\text{hr})\\)', aA: 'معدل النتح بوحدة ميكرولتر لكل سم مربع بالساعة', v,
        alts: [v * 2, v >> 1, v + 15, Math.round((100 * ml) / ar)],
        sE: `Convert \\(${ml}\\text{ mL}=${1000 * ml}\\,\\mu\\text{L}\\) and divide by \\(${ar}\\times${h}=${ar * h}\\): \\(${v}\\).`,
        sA: `نحول للميكرولتر (\\(${1000 * ml}\\)) ثم نقسم على \\(${ar}\\times${h}=${ar * h}\\) فينتج \\(${v}\\).`,
        hE: ['Convert mL to μL by multiplying by 1000.', `Divide ${1000 * ml} by (${ar} × ${h}).`, 'Keep hours in denominator.'],
        hA: ['حوّل المليلتر إلى ميكرولتر بالضرب في ١٠٠٠.', `اقسم ${1000 * ml} على (${ar} × ${h}).`, 'أبق الساعات في المقام.'],
        py: `sp.Rational(${1000 * ml},${ar * h})`,
        tE: `Potometer Table (${e})`, tA: `جدول البوتومتر (${a})`, cE: ['Shoot', 'mL', 'cm2', 'hr'], cA: ['العينة', 'مل', 'سم2', 'ساعة'], rE: [[e, `${ml}`, `${ar}`, `${h}`]], rA: [[a, `${ml}`, `${ar}`, `${h}`]],
        bE: `Potometer Inputs (${e})`, bA: `مدخلات البوتومتر (${a})`, lE: ['Area cm2', 'Loss mL', 'Hours'], lA: ['المساحة', 'الفقد', 'الساعات'], bv: [ar, ml, h],
        pE: `Transpiration Rate (${e})`, pA: `منحنى النتح (${a})`, xl: [10, ar + 15], yl: [0, v * 3], fns: [`${Math.round((1000 * ml) / h)}/x`], pts: [[ar + 10, Math.round((1000 * ml) / (h * (ar + 10)))]],
      };
    }, R`
hibiscus|الكركديه|6|50|4
privet|الحناء|9|60|3
celery|الكرفس|8|40|5
rose|الورد|12|80|3
mint|النعناع|7|35|4
olive|الزيتون|6|75|4
sunflower|دوار الشمس|15|60|5
willow|الصفصاف|10|50|2`),
    ...mkQ('seed-efficiency', ([e, a, ov, sd]) => {
      const v = Math.round((100 * sd) / ov);
      return {
        gE: `${e} carpel holds \\(${ov}\\) ovules and forms \\(${sd}\\) mature seeds`,
        gA: `ثمرة ${a} تحوي \\(${ov}\\) بويضة وتُنتج \\(${sd}\\) بذرة ناضجة`,
        aE: 'fertilization efficiency percentage', aA: 'النسبة المئوية لكفاءة الإخصاب البذري', v, alts: [100 - v, Math.min(99, v + 10), Math.max(10, v - 15), sd],
        sE: `Divide viable seeds by total ovules and multiply by 100: \\((${sd}/${ov})\\times 100=${v}\\%\\).`,
        sA: `بقسمة البذور الناضجة على إجمالي البويضات والضرب في مئة: \\((${sd}\\div${ov})\\times 100=${v}\\%\\).`,
        hE: ['Divide mature seeds by total ovules.', `Compute (${sd}/${ov}) × 100.`, 'Express answer as a percentage value.'],
        hA: ['اقسم البذور الناضجة على إجمالي البويضات.', `اضرب (${sd}/${ov}) في ١٠٠.`, 'سجل النسبة المئوية الصحيحة.'],
        py: `sp.Rational(100*${sd},${ov})`,
        tE: `Seed Yield (${e})`, tA: `جدول البذور (${a})`, cE: ['Plant', 'Ovules', 'Seeds'], cA: ['النبات', 'البويضات', 'البذور'], rE: [[e, `${ov}`, `${sd}`]], rA: [[a, `${ov}`, `${sd}`]],
        bE: `Ovule vs Seed (${e})`, bA: `البويضات والبذور (${a})`, lE: ['Ovules', 'Seeds'], lA: ['البويضات', 'البذور'], bv: [ov, sd],
        pE: `Seed Set (${e})`, pA: `منحنى الإخصاب (${a})`, xl: [1, ov + 4], yl: [0, 100], fns: [`100*x/${ov}`], pts: [[ov >> 1, 50]],
      };
    }, R`
pea|البازلاء|20|17
apple|التفاح|10|7
lily|الزنبق|40|34
squash|الكوسا|50|38
mustard|الخردل|25|21
bean|الفاصولياء|20|13
poppy|الخشخاش|50|44
lupine|الترمس|25|18`),
  ];

  const qHard = [
    ...mkQ('endosperm-3n', ([e, a, tn]) => {
      const v = (3 * tn) / 2;
      return {
        gE: `diploid ${e} leaves carry \\(2n=${tn}\\) chromosomes prior to double fertilization`,
        gA: `أوراق ${a} الثنائية تحوي \\(2n=${tn}\\) كروموسوماً قبل الإخصاب المزدوج`,
        aE: 'chromosomes in a triploid \\(3n\\) endosperm nucleus', aA: 'عدد الكروموسومات في نواة الإندوسبيرم الثلاثية', v, alts: [tn, tn >> 1, 2 * tn, v + 6],
        sE: `Haploid \\(n=${tn >> 1}\\), so fusing one sperm with two polar nuclei gives \\(3n=3(${tn >> 1})=${v}\\).`,
        sA: `بما أن المجموعة الأحادية \\(n=${tn >> 1}\\)، فإن الإندوسبيرم الثلاثي يحوي \\(3(${tn >> 1})=${v}\\) كروموسوماً.`,
        hE: ['Halve diploid 2n to find haploid n.', 'Endosperm forms as triploid 3n.', `Multiply ${tn >> 1} by 3.`],
        hA: ['اقسم 2n على ٢ لإيجاد n الأحادي.', 'الإندوسبيرم ثلاثي الصيغة الصبغية (3n).', `اضرب ${tn >> 1} في ٣.`],
        py: `3*sp.Rational(${tn},2)`,
        tE: `Ploidy Assay (${e})`, tA: `جدول الصيغة (${a})`, cE: ['Crop', '2n', '3n'], cA: ['المحصول', 'ثنائي', 'إندوسبيرم'], rE: [[e, `${tn}`, '?']], rA: [[a, `${tn}`, '؟']],
        bE: `Somatic 2n (${e})`, bA: `الصبغيات (${a})`, lE: ['Leaf 2n', 'Zygote 2n'], lA: ['الورقة 2n', 'اللاقحة 2n'], bv: [tn, tn],
        pE: `Endosperm Scaling (${e})`, pA: `منحنى الإندوسبيرم (${a})`, xl: [4, tn + 4], yl: [0, v + 12], fns: ['1.5*x'], pts: [[tn - 4, (3 * (tn - 4)) / 2]],
      };
    }, R`
maize|الذرة|20
wheat|القمح|42
pea|البازلاء|14
rice|الأرز|24
barley|الشعير|18
tomato|الطماطم|28
potato|البطاطس|48
onion|البصل|16`),
    ...mkQ('wind-surge-pct', ([e, a, r1, r2]) => {
      const v = Math.round(((r2 - r1) * 100) / r1);
      return {
        gE: `fan airflow raises ${e} transpiration from \\(${r1}\\) to \\(${r2}\\text{ mL/hr}\\)`,
        gA: `المروحة ترفع نتح ${a} من \\(${r1}\\) إلى \\(${r2}\\) مل/ساعة`,
        aE: 'percent increase in transpiration rate', aA: 'النسبة المئوية للزيادة في معدل النتح', v, alts: [Math.round((r2 * 100) / r1), r2 - r1, v + 25, Math.max(20, v - 30)],
        sE: `Divide the increase by the still-air baseline: \\(\\frac{${r2}-${r1}}{${r1}}\\times 100=${v}\\%\\).`,
        sA: `بقسمة مقدار الزيادة على المعدل الساكن الأصلي: \\(\\frac{${r2}-${r1}}{${r1}}\\times 100=${v}\\%\\).`,
        hE: ['Subtract still rate r1 from fan rate r2.', 'Divide change by initial r1 and multiply by 100.', 'Do not divide by the final fan rate.'],
        hA: ['اطرح المعدل الساكن من معدل المروحة.', 'اقسم الفرق على المعدل الابتدائي ثم اضرب في ١٠٠.', 'لا تقسم على المعدل النهائي.'],
        py: `100*sp.Rational(${r2 - r1},${r1})`,
        tE: `Airflow Table (${e})`, tA: `جدول الهواء (${a})`, cE: ['Plant', 'Still', 'Fan'], cA: ['النبات', 'ساكن', 'مروحة'], rE: [[e, `${r1}`, `${r2}`]], rA: [[a, `${r1}`, `${r2}`]],
        bE: `Airflow Rates (${e})`, bA: `معدلات النتح (${a})`, lE: ['Still', 'Fan'], lA: ['ساكن', 'مروحة'], bv: [r1, r2],
        pE: `Surge Curve (${e})`, pA: `منحنى الزيادة (${a})`, xl: [r1, r2 + 2], yl: [0, v + 40], fns: [`100*(x-${r1})/${r1}`], pts: [[r1 + 2, Math.round(200 / r1)]],
      };
    }, R`
oak|البلوط|5|11
bean|الفاصولياء|4|9
tomato|الطماطم|5|12
coleus|الكوليوس|6|15
geranium|الجيرانيوم|5|13
privet|الحناء|4|11
sunflower|دوار الشمس|5|14
cotton|القطن|5|16`),
  ];

  const bEasy = mkB(R`
Why do mosses require liquid water films for sexual reproduction?|لماذا تحتاج الحزازيات إلى الماء لإتمام التكاثر الجنسي؟|Flagellated sperm must swim to archegonia|تسبح الأمشاج الذكرية بالسياط نحو البويضة|3,14,15|Mosses lack pollen tubes and rely on surface water films.|تفتقر لأنابيب اللقاح فتسبح أمشاجها في الماء.|Check moss sperm motility.|راجع وسيلة حركة الأمشاج.|1
Why does the bar chart show fan airflow maximizing potometer transpiration?|لماذا يظهر مخطط الأعمدة أن المروحة تحقق أعلى نتح؟|Wind clears saturated boundary vapor around stomata|يزيل الهواء طبقة البخار المشبعة حول الثغور|0,6,12|Removing humid air steepens the diffusion gradient outward.|تشتيت البخار يسرّع انتشار الماء للخارج.|Think about leaf boundary air.|فكر بطبقة البخار الملاصقة.|0
Which vascular plant group forms dominant sporophytes and sori without seeds?|أي مجموعة وعائية يسودها البوغي وتكوّن بثرات بوغية دون بذور؟|Pteridophytes (ferns)|السرخسيات|2,8,17|Ferns have xylem/phloem and reproduce by haploid spores.|السرخسيات وعائية لا بذرية تتكاثر بالأبواغ.|Match vascular + seedless traits.|طابق الوعائية مع غياب البذور.|1
From the table, which reproductive trait is exclusive to angiosperms?|من الجدول، ما الصفة التكاثرية الحصرية لمغطاة البذور؟|Double fertilization making 3n endosperm inside ovaries|الإخصاب المزدوج وإندوسبيرم ثلاثي داخل مبيض|3,11,15|Only flowering plants enclose ovules within ripened fruits.|تنفرد الزهريات بالثمار والإندوسبيرم الثلاثي.|Check the fruit enclosure column.|انظر عمود تغليف البذور بالثمرة.|4
Why do green leaves absorb red and blue light while reflecting 550 nm green?|لماذا تمتص الأوراق الأحمر والأزرق وتعكس الضوء الأخضر ٥٥٠ نانومتر؟|Chlorophylls peak in blue/red and minimally absorb 550 nm|يمتص الكلوروفيل الأزرق والأحمر ويعكس الأخضر|1,13,18|Low green absorption leaves green wavelengths reflected to our eyes.|تقل قدرة الامتصاص عند ٥٥٠ نانومتر فينعكس الأخضر.|Recall chlorophyll absorption spectrum.|تذكر طيف امتصاص الكلوروفيل.|5
On the ethylene number line, which three changes form the triple response?|على خط الأعداد للإيثيلين، ما التغيرات الثلاثة في الاستجابة الثلاثية؟|Slower stem elongation, thicker stem, and horizontal bending|تبطؤ الاستطالة وزيادة السماكة والانحناء الأفقي|6,15,18|Mechanical obstacles trigger ethylene so shoots bend around rocks.|تدفع البادرة أفقياً حول صخور التربة.|Recall obstacle seedling growth.|تذكر استجابة البادرة للعوائق.|3
How do guard cells actively open stomatal pores at dawn?|كيف تفتح الخلايا الحارسة الثغور بنشاط عند الفجر؟|K+ influx lowers solute potential so water swells guard cells|دخول البوتاسيوم يجذب الماء ويرفع ضغط الامتلاء|0,6,12|Turgid bowed guard cells pull the stomatal pore open.|انتفاخ الخليتين يباعد بينهما ويفتح الثغر.|Link K+ uptake to turgor pressure.|اربط البوتاسيوم بضغط الامتلاء.|0
Why must plant gametophytes produce gametes by mitosis rather than meiosis?|لماذا ينتج الطور المشيجي الأمشاج بالانقسام المتساوي لا المنصف؟|Gametophytes are already 1n haploid|لأنه أحادي الصيغة الصبغية أصلاً|2,3,15|Meiosis occurs strictly in diploid 2n sporocytes to yield spores.|المنصف يقتصر على الطور البوغي الثنائي.|Check starting ploidy of gametophytes.|راجع صيغة المشيجي.|1
In the Venn diagram, what feature sits inside the moss-fern shared overlap?|في مخطط فن، ما الصفة المشتركة بين الحزازيات والسرخسيات؟|Swimming flagellated sperm needing surface water|اعتماد الأمشاج الذكرية على الماء للسباحة|8,14,17|Neither mosses nor ferns evolved dry pollen tubes.|يفتقر كلاهما لأنبوب اللقاح الجاف.|Check fertilization without pollen.|تذكر غياب حبوب اللقاح.|1
What gaseous hormone from ripe bananas speeds ripening of green tomatoes?|ما الهرمون الغازي المنبعث من الموز الناضج والمسرع لنضج الطماطم؟|Ethylene gas driving autocatalytic fruit ripening|غاز الإيثيلين المحفز للنضج الذاتي المتسارع|4,15,16|Volatile ethylene diffuses inside sealed bags to soften fruit.|ينتشر الغاز في الكيس مسرعاً تليين الثمار.|Identify the gaseous plant hormone.|حدد الهرمون النباتي الغازي الوحيد.|3`, D, TH, 'b7', {
    1: ['b', 'Potometer Loss (mL/hr)', 'النتح بالبوتومتر', ['Mist', 'Still', 'Lamp', 'Fan'], ['رطب', 'ساكن', 'ضوء', 'مروحة'], [1, 6, 11, 16]],
    3: ['t', 'Plant Division Table', 'جدول النباتات', ['Group', 'Vascular', 'Seeds', 'Fruit'], ['المجموعة', 'وعائي', 'بذور', 'ثمرة'], [['Moss', 'No', 'No', 'No'], ['Pine', 'Yes', 'Yes', 'No'], ['Angiosperm', 'Yes', 'Yes', '?']], [['حزاز', 'لا', 'لا', 'لا'], ['صنوبر', 'نعم', 'نعم', 'لا'], ['زهرية', 'نعم', 'نعم', '؟']]],
    5: ['n', 'Ethylene Response Line', 'خط استجابة الإيثيلين', 0, 10, 2, [{ x: 2, label: 'Normal' }, { x: 8, label: 'Triple' }], [{ x: 2, label: 'طبيعي' }, { x: 8, label: 'ثلاثي' }]],
    8: ['v', 'Moss vs Fern Traits', 'الحزاز والسرخس', 'Moss', 'حزاز', 'Fern', 'سرخس', 3, 4, 3],
  });

  const bMed = mkB(R`
Why does waxing only upper leaf surfaces barely lower dicot transpiration?|لماذا لا يقلل شمع السطح العلوي للورقة معدل النتح كثيراً؟|Dicot stomata cluster on the shaded lower epidermis|تتركز الثغور بالبشرة السفلية المظللة للأوراق|0,4,12|Upper cuticles already hold very few stomatal pores.|الأدمة العليا شحيحة الثغور أصلاً.|Compare upper vs lower surfaces.|قارن سطحي الورقة.|0
From the two-way table, why do capped coleoptile tips grow straight in side light?|من الجدول الثنائي، لماذا تنمو القمة المغطاة باستقامة عند الإضاءة الجانبية؟|Tip perceives blue light; opaque cap prevents IAA gradient|القمة تستشعر الضوء؛ وحجبها يمنع تدرج الأكسين|5,18,19|Symmetrical auxin below keeps both flanks growing evenly.|تساوي الأكسين بالأسفل يبقي النمو مستقيماً.|Separate tip light sensor from shaft.|فرق بين القمة والساق.|2
Why does placing left-side IAA agar bend a dark decapitated shoot right?|لماذا يحني مكعب \(\text{IAA}\) الأيسر ساقاً مقطوع القمة يميناً بالظلام؟|Left flank cells absorb IAA and elongate faster|تستطيل الخلايا اليسرى أسرع من اليمنى|3,18,19|Went showed asymmetric auxin curves shoots without light.|تمدد اليسار الأسرع يميل الساق لليمين.|Compare left vs right elongation.|قارن استطالة الجانبين.|2
On the absorbance graph, why do chlorophyll peaks sit near 440 and 660 nm?|من منحنى الامتصاص بالرسم البياني، لماذا القمتان عند ٤٤٠ و٦٦٠ نانومتر؟|Chlorophyll electrons excite strongly at blue and red light|تهيج إلكترونات الكلوروفيل بالأزرق والأحمر|1,13,19|Green 550 nm wavelengths pass largely unabsorbed.|الأخضر عند ٥٥٠ ينعكس غالباً ولا يمتص.|Read dual absorption maxima.|اقرأ قمتي المنحنى.|5
How does auxin loosen cell walls under the acid-growth hypothesis?|كيف يرخي الأكسين الجدار الخلوي وفق فرضية النمو الحمضي؟|H+ pumps acidify walls activating expansin proteins|مضخات البروتون تحمض الجدار فتنشط الإكسبانسين|5,17,18|Expansins unzip cellulose cross-links so turgor stretches cells.|تفك الإكسبانسينات روابط السيليلوز للتمدد.|Link wall pH drop to expansins.|اربط الحموضة بالإكسبانسين.|2
From the tree-ring table, what climate produces wide pale earlywood bands?|من جدول حلقات الأشجار، ما المناخ المكون للحلقات العريضة الفاتحة؟|Wet spring seasons build wide earlywood xylem vessels|أمطار الربيع تبني أوعية خشبية واسعة|16,17,12|Dry summers form dense narrow latewood rings.|الجفاف يترك حلقات صيفية ضيقة كثيفة.|Link vessel diameter to moisture.|اربط الرطوبة بقطر الوعاء.|5
How does abscisic acid (ABA) protect wilted leaves during soil drought?|كيف يحمي حمض الأبسيسيك (\(\text{ABA}\)) الأوراق الذابلة وقت الجفاف؟|ABA triggers K+ efflux to close stomata rapidly|يدفع البوتاسيوم للخارج فتغلق الثغور سريعاً|0,6,10|Closing pores preserves remaining leaf hydration.|إغلاق الثغور يحفظ ماء الورقة المتبقي.|Recall ABA guard-cell ion flux.|تذكر أثر الهرمون بالأيونات.|3
How do companion cells load sucrose into sieve tubes against gradients?|كيف تحمل الخلايا المرافقة السكروز للحاء عكس تدرج التركيز؟|H+-ATPase builds proton gradient driving H+/sucrose symport|مضخة البروتون تقود النقل المشترك للسكروز|7,12,19|Secondary active cotransport couples proton return to sugar entry.|عودة البروتونات تدخل السكر عكس تدرجه.|Distinguish H+ pump from symporter.|تذكر النقل المشترك الثانوي.|0
From the pie chart, how do C4 grasses minimize midday photorespiration?|من المخطط الدائري، كيف تقلل أعشاب \(\text{C}_4\) التنفس الضوئي نهاراً؟|Mesophyll PEP carboxylase feeds CO2 to bundle sheaths|تثبت الكربون بالوسطي وتركزه بغمد الحزمة|1,13,19|High bundle-sheath CO2 saturates RuBisCO against O2 binding.|التركيز العالي يمنع ارتباط الأكسجين.|Note spatial cell separation.|تذكر الفصل المكاني للخلايا.|5`, D, TH, 'b7', {
    1: ['2', 'Coleoptile Bioassay Table', 'جدول البادرة', 'Tip', 'القمة', ['Uncapped', 'Opaque Cap'], ['مكشوفة', 'مغطاة'], ['Light', 'Dark'], ['ضوء', 'ظلام'], [['Bends', 'Straight'], ['Straight', 'Straight']], [['تنحني', 'مستقيمة'], ['مستقيمة', 'مستقيمة']]],
    3: ['p', 'Chlorophyll Absorbance Curve', 'منحنى الكلوروفيل', [400, 700], [0, 1], ['0.8*exp(-((x-440)/25)**2)+0.7*exp(-((x-660)/20)**2)'], [[550, 0.02]]],
    5: ['t', 'Tree Ring Table', 'جدول الحلقات', ['Season', 'Water', 'Ring'], ['الموسم', 'الماء', 'الحلقة'], [['Spring', 'High', 'Wide'], ['Drought', 'Low', '?']], [['ربيع', 'وافر', 'واسعة'], ['جفاف', 'شحيح', '؟']]],
    8: ['i', 'C4 Fixation Share (%)', 'توزيع تثبيت C4', [{ label: 'Bundle 62%', value: 62 }, { label: 'Mesophyll 28%', value: 28 }, { label: 'Loss 10%', value: 10 }], [{ label: 'كالفن 62%', value: 62 }, { label: 'وسطي 28%', value: 28 }, { label: 'فاقد 10%', value: 10 }]],
  });

  const bHard = mkB(R`
Why does mica below the SHADED tip flank block phototropic bending?|لماذا تمنع صفيحة الميكا أسفل الجانب المظلل الانحناء الضوئي؟|Blocks downward flow of lateralized shaded-side auxin|تمنع هبوط الأكسين المتجمع بالجانب المظلل|5,18,19|Auxin cannot reach lower shaded elongation cells.|ينقطع وصول الأكسين لخلايا الاستطالة.|Track shaded auxin downward.|تتبع هبوط الأكسين المظلل.|2
From the photoperiod table, how does a midnight red flash block short-day blooms?|من جدول الفترة الضوئية، كيف تمنع ومضة حمراء إزهار النهار القصير؟|Converts Pr to Pfr, interrupting continuous night|تحول الفيتوكروم فينقطع الظلام المتصل|10,11,15|Short-day plants actually measure unbroken night duration.|تتطلب هذه النباتات ليلاً متصلاً بلا انقطاع.|Check critical night length.|تذكر طول الليل المتصل.|4
Why does S1 pollen fail on an S1S2 self-incompatible apple pistil?|لماذا يفشل لقاح \(\text{S}_1\) على ميسم تفاح \(\text{S}_1\text{S}_2\)؟|Matching S-alleles arrest pollen-tube growth in style|تطابق الأليل يوقف نمو أنبوب اللقاح بالقلم|8,14,15|Biochemical rejection enforces genetic outcrossing.|يفرض التلقيح الخلطي لتعزيز التنوع.|Compare pollen vs pistil S-alleles.|قارن أليل اللقاح والميسم.|4
On the auxin dose graph, why do high IAA doses slow roots yet grow shoots?|من منحنى الأكسين بالرسم البياني، لماذا يثبط التركيز العالي الجذر ويطيل الساق؟|Roots have lower auxin optima so bottom cells slow|عتبة الجذر المثلى أقل فتتباطأ الخلايا السفلية|16,18,19|Faster top-side elongation bends horizontal roots down.|استطالة الأعلى الأسرع تحني الجذر للأسفل.|Compare root vs shoot optima.|قارن قمة الجذر بالساق.|2
How do CAM desert succulents fix CO2 without daytime water loss?|كيف تثبت عصاريات \(\text{CAM}\) الكربون دون فقد الماء نهاراً؟|Store nocturnal malate and shut pores by day|تخزن المالات ليلاً وتغلق الثغور نهاراً|0,1,6|Temporal separation saves desert leaf moisture.|الفصل الزمني يحفظ رطوبة الصحراء.|Check night vs day stomatal timing.|ركز على توقيت فتح الثغر.|5
From the bar chart, why does pruning a terminal bud make shrubs bushy?|من مخطط الأعمدة، لماذا يكثف قص البرعم القمي التفرع الجانبي؟|Lower IAA/cytokinin ratio releases axillary buds|انخفاض الأكسين يحرر البراعم الجانبية للنمو|10,15,16|Root cytokinins promote lateral shoot outgrowth.|ينشط السيتوكينين الأفرع الجانبية.|Check apical auxin vs cytokinin.|تحقق من نسبة الهرمونين.|3
Why do angiosperms outcompete gymnosperms in wet tropical canopies?|لماذا تتفوق مغطاة البذور في الغابات الرطبة مقارنة بالصنوبريات؟|Wide xylem vessels and animal pollination vectors|أوعية الخشب الواسعة والتلقيح الحيواني الدقيق|7,8,14|Vessels conduct water faster than narrow tracheids.|الأوعية أسرع والملقحات أدق من الريح.|Compare vessels and pollination.|قارن الأوعية والملقحات.|4
In the two-way table, why does far-red after red restore short-day flowering?|من الجدول الثنائي، لماذا يعيد بعيد-الأحمر بعد الأحمر الإزهار؟|Phytochrome switch depends strictly on the final flash|يتبع انعكاس الفيتوكروم آخر موجة ضوئية مستقبلة|13,14,15|Far-red converts active Pfr back to inactive Pr.|يعيد بعيد الأحمر الفيتوكروم لوضعه الخامل.|Check final flash wavelength.|راقب آخر ومضة ضوئية.|4
Why do germinating barley embryos secrete GA to aleurone cells?|لماذا يرسل جنين الشعير هرمون الجبرلين لطبقة الأليرون؟|GA induces amylase to hydrolyze endosperm starch|يحفز الجبرلين الأميليز لهضم نشا الإندوسبيرم|10,11,15|Hydrolyzed sugars fuel embryo growth before leaves open.|السكريات تغذي الجنين قبل فتح الأوراق.|Link GA to amylase enzyme.|اربط الجبرلين بالأميليز.|3`, D, TH, 'b7', {
    1: ['t', 'Photoperiod Table', 'جدول الإزهار', ['Night', 'Darkness', 'Blooms'], ['الليل', 'الظلام', 'الإزهار'], [['Unbroken', '14h', 'Yes'], ['Red Flash', 'Broken', '?']], [['متصل', '١٤س', 'نعم'], ['ومضة حمراء', 'منقطع', '؟']]],
    3: ['p', 'Auxin Dose Curve', 'منحنى الأكسين', [0, 10], [-2, 5], ['4*exp(-((x-7)/2)**2)-2*exp(-((x-2)/1.5)**2)'], [[2, -1], [7, 4]]],
    5: ['b', 'Axillary Growth (%)', 'تفرع البراعم', ['Intact', 'Pruned', '+IAA'], ['سليمة', 'مقصوصة', '+أكسين'], [8, 86, 12]],
    7: ['2', 'Phytochrome Table', 'جدول الفيتوكروم', 'Regime', 'النظام', ['Red Only', 'Red+FR'], ['أحمر', 'أحمر+بعيد'], ['14h Dark', 'Short'], ['١٤س ظلام', 'قصير'], [['No', 'No'], ['Blooms', 'No']], [['لا', 'لا'], ['يزهر', 'لا']]],
  });

  const cEasy = mkC(R`
Guard Cells|الخلايا الحارسة|Open and close stomata via turgor|تفتح وتغلق الثغور بتغير الامتلاء|Paired cells flanking epidermal pores|خليتان تحيطان بفتحة الثغر|0,6,12,0,0,0
Waxy Cuticle|الأدمة الشمعية|Cuts non-stomatal surface water loss|تقلل تبخر الماء من سطح الورقة|Hydrophobic lipid epidermal coat|طبقة دهنية خارجية تغطي البشرة|0,7,13,0,0,1
Sporophyte Phase|الطور البوغي|Makes 1n spores via meiosis|ينتج أبواغاً أحادية بالانقسام المنصف|Diploid multicellular plant stage|طور ثنائي الصيغة الصبغية|3,14,15,1,2,1
Gametophyte Phase|الطور المشيجي|Makes 1n gametes via mitosis|ينتج الأمشاج بالانقسام المتساوي|Dominant photosynthetic moss stage|الطور الأخضر السائد في الحزازيات|2,3,17,1,1,1
Moss Rhizoids|أشباه الجذور|Anchor nonvascular mosses on damp bark|تثبت الحزازيات على السطوح الرطبة|Fine filaments lacking true xylem|خيوط تثبيت دقيقة بلا خشب|7,8,16,1,1,0
Fern Sorus|البثرة السرخسية|Clusters sporangia beneath fern fronds|تجمع الحوافظ البوغية أسفل الورقة|Brown spore dots under fronds|نقاط بوغية بنية أسفل السرخس|3,11,15,1,2,1
Pollen Cone|المخروط الذكري|Sheds wind-borne conifer pollen|يطلق لقاح الصنوبر الهوائي|Small papery male cones|مخاريط ذرية تذري لقاحاً مجنحاً|14,15,19,4,5,5
Ovulate Cone|المخروط الأنثوي|Bears exposed ovules making naked seeds|يحمل بويضات عارية دون ثمرة|Woody scales lacking ovary wall|حراشف خشبية بلا غلاف ثمري|3,11,18,4,5,5
Potometer Tube|جهاز البوتومتر|Tracks plant water uptake transpiration|يقيس معدل امتصاص الماء والنتح|Graduated capillary meniscus tube|أنبوب مدرج يقيس تدفق الماء|0,6,12,0,0,4
Boundary Layer|طبقة البخار|Slows leaf evaporation until wind clears it|تبطئ النتح حتى يزيلها الهواء|Humid air shell hugging leaf|غلاف رطب ساكن يلامس الورقة|0,4,12,0,0,0
Phototropin|مستقبل الضوء الأزرق|Detects unilateral blue light at apex|يرصد الضوء الأزرق بقمة البادرة|Tip blue-light phototropism sensor|مستقبل يوجه الانتحاء الضوئي|13,18,19,2,3,2
Auxin IAA|هرمون الأكسين (\(\text{IAA}\))|Elongates shaded stem flanks asymmetrically|يطيل خلايا الجانب المظلل بالساق|Apical hormone moving basipetally|هرمون القمم المحفز للاستطالة|10,15,19,2,3,2
Ethylene Gas|غاز الإيثيلين|Drives fruit ripening and leaf drop|يسرع نضج الثمار وتساقط الأوراق|Only gaseous plant hormone|الهرمون النباتي الغازي الوحيد|6,10,16,3,4,3
Gibberellin|هرمون الجبرلين|Breaks seed dormancy and bolts stems|يكسر كمون البذور ويطيل السلاميات|Sprouting and internode hormone|منشط الإنبات وتمدد السيقان|6,15,16,3,4,2
Cytokinin|هرمون السيتوكينين|Promotes mitosis and delays aging|ينشط الانقسام ويؤخر شيخوخة الورق|Root signal opposing apical IAA|هرمون جذري يعارض الأكسين|10,16,18,2,3,2
Abscisic Acid|حمض الأبسيسيك (\(\text{ABA}\))|Closes stomata under drought stress|يغلق الثغور وقت الجفاف ويحفظ الكمون|Dehydration stress hormone signal|هرمون الإجهاد المائي والكمون|0,10,15,3,4,3
Anther Sac|متك السداة|Produces haploid pollen by meiosis|ينتج حبوب اللقاح بالانقسام المنصف|Terminal stamen pollen sac|طرف السداة المنتج للقاح|3,11,15,4,5,5
Pistil Stigma|ميسم الكربلة|Captures compatible pollen grains|يلتقط حبوب اللقاح المتوافقة|Sticky apex of female carpel|قمة لزجة تستقبل حبوب اللقاح|8,14,19,4,5,5
Endosperm 3n|الإندوسبيرم الثلاثي|Nourishes developing seed embryos|يغذي الجنين داخل بذور الزهريات|Nutritive triploid seed tissue|نسيج غذائي ثلاثي الصيغة|3,11,15,4,5,4
Pericarp Fruit|الثمرة الناضجة|Protects seeds and aids dispersal|تحمي البذور وتساعد على انتشارها|Swollen mature ovary wall|جدار المبيض الناضج حول البذور|14,15,17,4,5,5
Xylem Vessel|وعاء الخشب|Conducts water and ions upward|ينقل الماء والأملاح صعوداً|Perforated dead lignified pipe|أنبوب خشبي ميت مثقوب|7,16,12,5,6,4
Companion Cell|الخلية المرافقة|Loads sucrose actively into sieve tubes|تحمل السكروز بنشاط نحو اللحاء|Nucleated partner of sieve tubes|خلية حية تغذي اللحاء|0,7,12,5,6,4
Vascular Cambium|الكامبيوم الوعائي|Builds secondary xylem and phloem rings|يبني حلقات الخشب واللحاء الثانويين|Lateral woody growth meristem|نسيج مولد يزيد سمك الساق|16,17,12,5,6,7
Chlorophyll A|كلوروفيل أ|Absorbs 430 and 662 nm light peaks|يمتص الأزرق والأحمر للبناء الضوئي|Primary green reaction pigment|الصبغة الأساسية بمركز التفاعل|1,13,19,6,7,6
Carotenoids|الكاروتينات|Capture blue light and guard plastids|تمتص الأزرق وتحمي البلاستيدة|Yellow-orange accessory pigment|صبغة صفراء مساعدة|1,13,12,6,7,6
Hydrotropism|الانتحاء المائي|Steers roots toward wet soil pockets|يوجه الجذور نحو مناطق الرطوبة|Moisture-driven root curvature|انحناء الجذر تجاه الماء|5,14,18,2,3,2
Gravitropism|الانتحاء الأرضي|Bends horizontal roots down via starch|يحني الجذر للأسفل بحبيبات النشا|Amyloplast gravity guidance|استجابة الجذر للجاذبية|18,19,12,2,3,2
Thigmotropism|الانتحاء اللمسي|Coils tendrils around solid supports|يلف المحاليق حول الدعامات الصلبة|Contact-driven cell coiling|التفاف ناتج عن الملامسة|6,15,18,2,3,2`, D, CAT, CMP, PRT, 'a2b-ch7', 1, 'e');

  const cMed = mkC(R`
K+ Efflux Closure|خروج البوتاسيوم الثغري|Drops guard turgor to shut pores|يخفض الامتلاء فتغلق الثغور|Triggered by afternoon drought ABA|يستجيب لإشارة الجفاف السريعة|0,4,12,0,0,3
Cohesion Tension|التماسك والشد|Lifts water column via evaporation|يرفع عمود الماء بالتبخر|Continuous H-bonded xylem column|عمود ماء متصل بالخشب|0,7,12,0,0,4
Root Guttation|الإدماع الجذري|Exudes drops at leaf margins nightly|يدفع قطرات الماء من الحواف ليلاً|Driven by nocturnal root pressure|ينشأ عن ضغط الجذر الليلي|4,7,12,0,0,0
Archegonium|الأرشيجونة الأنثوية|Shields single 1n egg in mosses/ferns|تحمي بويضة أحادية بالحزاز والسرخس|Flask-shaped female organ|عضو تأنيث قاروري الشكل|3,11,15,1,1,1
Antheridium|الأنثريديا الذكرية|Makes swimming sperm by mitosis|تنتج أمشاجاً سابحة بالمتساوي|Male gametangium needing rain|تركيب ذكري يعتمد على المطر|2,3,14,1,1,0
Fern Prothallus|المشيجي القلبي|Free-living bisexual fern stage|يحمل الأعضاء الجنسية باستقلال|Heart-shaped 1n gametophyte|مشيجي قلبي صغير|3,14,15,1,2,1
Heterospory|التبوغ المتباين|Separates micro- and megaspores|يفصل أبواغ اللقاح والبويضة|Seed-plant evolutionary trait|سمة تطورية بالبذريات|2,3,14,1,5,5
Tip Excision|إزالة القمة النامية|Halts bending unless IAA replaces it|يوقف الانتحاء إلا بإضافة أكسين|Removes light sensor and IAA source|يزيل المستقبل ومصدر الأكسين|5,18,19,2,3,2
Gelatin Barrier|حاجز الجيلاتين|Transmits water-soluble IAA downward|يمرر الأكسين الذائب للأسفل|Permeable chemical signal test|وسط منفذ للإشارة الكيميائية|1,18,19,2,3,2
Mica Barrier|صفيحة الميكا|Blocks chemical IAA across tips|تمنع مرور الأكسين الكيميائي|Impermeable mineral barrier|حاجز صلب غير منفذ للسوائل|1,5,18,2,3,2
Expansin Enzyme|بروتين الإكسبانسين|Unzips cellulose cross-links at low pH|يفك روابط السليلوز بالحموضة|Acid-activated wall protein|بروتين ينشط بتحميض الجدار|5,17,18,2,3,0
Triple Hook|خطاف البادرة|Shields shoot tip past soil stones|يحمي القمة النامية حول الصخور|Ethylene obstacle growth bend|انحناء أفقي غليظ بالإيثيلين|6,15,18,3,4,3
Abscission Zone|منطقة التساقط|Severs leaves as ethylene exceeds IAA|تفصل الورقة عند انخفاض الأكسين|Pectin breakdown at petiole base|تحلل البكتين بقاعدة الورقة|6,15,16,3,4,7
Aleurone Amylase|أميليز الأليرون|Digests seed starch on GA cue|يهضم نشا البذرة بإشارة الجبرلين|Fuels embryo germination growth|يمد الجنين بالسكر للإنبات|10,11,12,3,4,2
Bee Pollination|التلقيح الحشري|Uses nectar guides and sticky pollen|يجذب الحشرات بالرحيق واللقاح اللزج|Showy petals guiding pollinators|بتلات زاهية توجه النحل|8,14,15,4,5,5
Wind Pollination|التلقيح الهوائي|Sheds dry pollen to feathery stigmas|يطلق لقاحاً خفيفاً لمياسم ريشية|Lacks showy petals to save energy|تخلو من البتلات والرحيق|8,11,15,4,5,5
Pollen Tube Cell|خلية أنبوب اللقاح|Grows down style toward micropyle|تمتد عبر القلم نحو النقير|Delivers two sperm to ovule|تنقل النواتين للبويضة|3,11,15,4,5,5
Polar Nuclei|النواتان القطبيتان|Fuse with sperm for 3n endosperm|تندمجان لتكوين إندوسبيرم ثلاثي|Central embryo-sac nuclei pair|نواتا الكيس الجنيني الوسطى|2,3,15,4,5,4
Spring Earlywood|خشب الربيع المبكر|Builds wide vessels in wet spring|يكون أوعية واسعة في الربيع الرطب|Pale wide annual growth ring|نطاق فاتح عريض بحلقة النمو|16,17,12,5,6,7
Summer Latewood|خشب الصيف الكثيف|Forms narrow thick cells in drought|يبني خلايا ضيقة سميكة وقت الجفاف|Dark dense end-season ring|شريط داكن ضيق بنهاية السنة|16,17,12,5,6,7
Sapwood Xylem|الخشب العصاري|Conducts water around heartwood core|ينقل العصارة بالحلقات الخارجية|Active outer xylem trunk rings|حلقات خشبية نشطة النقل|7,16,12,5,6,4
Cork Cambium|الكامبيوم الفليني|Builds waterproof suberin bark|يبني قلفاً فلينياً عازلاً|Protective outer lateral meristem|نسيج مولد للقلف الواقي|16,17,12,5,6,7
Action Spectrum|طيف الفعل الضوئي|Matches O2 output to blue/red peaks|يطابق الأكسجين مع الأزرق والأحمر|Engelmann bacterial oxygen assay|قياس البكتيريا لمناطق الأكسجين|1,13,19,6,7,6
Chlorophyll B|كلوروفيل ب|Funnels 470 nm energy to chl a|ينقل طاقة الأزرق لكلوروفيل أ|Accessory green plastid pigment|صبغة خضراء مساعدة بالبلاستيدة|1,13,19,6,7,6
Casparian Strip|شريط كاسبار|Forces mineral ions across membranes|يفرض عبور الأملاح للأغشية الحية|Waxy root endodermal suberin belt|حزام شمعي عازل بالجذر|0,7,12,5,6,4
Mycorrhizae|الفطريات الجذرية|Boosts root phosphate and water uptake|تزيد امتصاص الفوسفات والماء|Symbiotic root fungal hyphae|خيوط فطرية متكافلة بالجذر|7,9,12,5,6,4
Root Nodules|العقد الجذرية|Fixes N2 gas inside legume roots|تثبت النيتروجين بجذور البقول|Houses Rhizobium nitrogenase|تحوي بكتيريا مثبتة للنيتروجين|5,7,13,5,6,4
Bark Girdling|تحليق الساق|Starves roots by severing outer phloem|يجوع الجذور بقطع اللحاء الخارجي|Ring cut halting sugar flow|قطع يوقف نزول السكروز|7,12,15,5,6,4`, D, CAT, CMP, PRT, 'a2b-ch7', 31, 'm');

  const cHard = mkC(R`
Phytochrome Red|الفيتوكروم بالأحمر|Shifts Pr to Pfr at 660 nm|ينشط بامتصاص ٦٦٠ نانومتر|Photoreversible red light switch|مفتاح ضوئي عكوس بالأحمر|10,11,15,4,5,2
Far-Red Reset|عكس بعيد الأحمر|Reverts Pfr back to Pr at 730 nm|يعيده خاملاً عند ٧٣٠ نانومتر|Erases prior red night flash|يلغي أثر الومضة الحمراء السابقة|11,13,15,4,5,2
Critical Night|طول الليل الحرج|Controls flowering via unbroken dark|ينظم الإزهار بالظلام المتصل|Tested by brief night flashes|يقاس بانقطاع الليل بومضة|10,13,15,4,5,2
Apical Dominance|السيادة القمية|Suppresses side buds below shoot apex|يثبط البراعم أسفل القمة السليمة|Ends upon terminal bud pruning|تزول عند قص البرعم الطرفي|10,15,16,2,3,2
Polar PIN Flow|النقل القطبي للأكسين|Moves IAA strictly baseward in stems|ينقل الأكسين للأسفل باتجاه واحد|Basal membrane efflux carriers|نواقل قاعدية تحفظ الاتجاه|7,18,19,2,3,2
S-Allele Block|عدم التوافق الذاتي|Arrests self-pollen tubes in style|يوقف اللقاح الذاتي بالقلم|Enforces genetic outcrossing|يفرض التلقيح الخلطي بين الأزهار|8,14,15,4,5,5
CAM Acid Store|مسار \(\text{CAM}\) الليلي|Stores nocturnal malate; shuts day pores|يخزن المالات ليلاً ويغلق نهاراً|Desert temporal carbon split|فصل زمني في الصبار الصحراوي|0,1,12,6,7,6
C4 Kranz Sheath|غمد الحزمة \(\text{C}_4\)|Concentrates CO2 around RuBisCO|يركز الكربون حول الإنزيم بالداخل|Spatial O2-blocking Kranz anatomy|فصل مكاني يمنع التنفس الضوئي|1,13,19,6,7,6
Pressure Flow|تدفق الضغط باللحاء|Drives phloem sap source to sink|يدفع العصارة من المصدر للمصب|Osmotic sucrose loading push|التحميل السكري يجذب الماء|7,12,15,5,6,4
Pit Torus Valve|صمام نقر الخشب|Isolates air embolisms in tracheids|يعزل الفقاعات الهوائية بالخشب|Guards tension water column|يحمي عمود الماء من الانقطاع|0,7,12,0,6,4
Shade Avoidance|تجنب الظل|Stretches stems under far-red shade|يطيل الساق تحت ظل الجيران|Low red/far-red canopy signal|استجابة لانخفاض الضوء الأحمر|11,13,19,2,3,2
Climacteric Burst|ذروة تنفس الثمر|Spikes ethylene and O2 use at ripening|يرفع الإيثيلين والتنفس بالنضج|Autocatalytic banana ripening|طفرة تنفسية بالموز والتفاح|6,15,16,3,4,3
Cryptochrome|الكريبتوكروم الأزرق|Entrains daily circadian leaf clock|يضبط الساعة اليومية للأوراق|Blue-light circadian clock sensor|مستقبل يضبط إيقاع ٢٤ ساعة|0,13,19,6,7,6
Jasmonate Cue|إشارة الجاسمونيت|Triggers protease inhibitors on bites|ينشط مثبطات الهضم بعد القضم|Phloem-mobile caterpillar defense|إشارة جرح تحمي الأوراق|7,12,16,3,4,4
Salicylate SAR|المقاومة الجهازية|Primes healthy leaves vs infection|يهيئ الأوراق البعيدة ضد العدوى|Volatile methyl salicylate cue|إشارة مناعة شاملة بالورق|6,10,15,3,4,3
ABA Vivipary|الإنبات المبكر للأم|Sprouts seeds on cobs missing ABA|ينبت البذور لغياب الأبسيسيك|Lost seed dormancy brake|تعطل الكمون فوق النبات|10,15,16,3,4,3
Vernalization|الارتباع الشتوي|Needs winter cold before flowering|يشترط برودة شتوية للإزهار|Silences floral repressor via cold|يزيل مثبط الإزهار بالبرد|10,11,16,3,4,2
Apomixis Seed|التكاثر اللاإخصابي|Forms diploid seeds without sperm|يكون بذوراً ثنائية بلا إخصاب|Clonal seeds in citrus/dandelion|استنساخ بذري في الحمضيات|3,11,15,4,5,5
Sink Reversal|انقلاب المصدر والمصب|Switches spring tubers to sugar sources|يحول الدرنات ربيعاً لمصدر سكر|Seasonal phloem flow reversal|تبدل اتجاه عصارة اللحاء|7,12,15,5,6,4
Aerenchyma|تهوية الجذور|Channels O2 into flooded rice roots|يمرر الأكسجين للجذور المغمورة|Ethylene air tunnels in rice|قنوات هوائية تحفز بالإيثيلين|6,15,12,3,4,3
Xylem Tension|ضغط الشد السالب|Maintains negative hydrostatic pull|يحفظ الشد السالب لماء الخشب|Measured by Scholander bomb|يقاس بغرفة ضغط الغصن|0,7,12,0,0,4
Sporopollenin|غلاف اللقاح المقاوم|Shields dry pollen in air travel|يحمي اللقاح من الجفاف بالهواء|Tough polymer freeing seed plants|غلاف متين يستغني عن الماء|8,14,15,1,5,5
Seed Integument|أغلفة البويضة|Hardens into protective seed coat|تتصلب لتشكيل قشرة بذرة واقية|Maternal 2n ovule envelope|نسيج أموي يغلف البويضة|3,11,15,4,5,5
Strigolactone|هرمون الستريجولاكتون|Curbs branching and lures fungi|يكبح التفرع ويجذب فطر الجذور|Root carotenoid branch brake|هرمون جذري منظم للتفرع|10,16,18,2,3,2
Pneumatophores|جذور التنفس|Absorbs air O2 above tidal mud|تمتص الأكسجين فوق الطين المدي|Mangrove vertical breathing roots|جذور عمودية في المانغروف|0,7,12,5,6,7
Endodermal Gate|بوابة البشرة الداخلية|Blocks toxic metals entering stele|تمنع تسرب السموم للأسطوانة|Suberin ion-selection wall|حاجز يفرض العبور الحي|0,7,12,5,6,4
De-etiolation|التخضر الضوئي|Unfurls leaves and greens shoots|يفتح الأوراق ويبني الكلوروفيل|Light switch on emerging shoots|تحول البادرة الصفراء لخضراء|1,13,18,6,7,6
Endosperm Timing|توقيت الإندوسبيرم|Delays storage until egg fusion|يدخر غذاء البذرة بعد الإخصاب|Prevents wasted unfertilized reserves|يمنع هدر الغذاء بلا تلقيح|3,11,15,4,5,5`, D, CAT, CMP, PRT, 'a2b-ch7', 61, 'h');

  return assembleChapter160(ACT2BIO_DOMAINS, 'act2bio-botany-reproduction', {
    qEasy, qMed, qHard, bEasy, bMed, bHard, cEasy, cMed, cHard,
  }, 7);
}

function buildAct2BioCh8() {
  const CAT = pl(R`
Population Dynamics|ديناميكا الجماعات
Element Cycles|الدورات الكيميائية
Trophic Energy|طاقة السلاسل
Community Ecology|تفاعلات المجتمع
Succession & Islands|التعاقب والجزر
Animal Behavior|السلوك الحيواني
Conditioning|التعلم الشرطي`);
  const CMP = pl(R`
Meadow Quadrat|مربع المرج
Freshwater Lake|البحيرة العذبة
Estuary Web|شبكة المصب
Intertidal Rock|الصخر المدي
Glacial Till|ركام الجليد
Choice Chamber|حجرة الاختيار
Savanna Colony|مستعمرة السافانا
Forest Canopy|مظلة الغابة`);
  const PRT = pl(R`
J-Curve|النمو الأسي
N2 Fixation|تثبيت النيتروجين
Autotroph|المنتج الأولي
Commensalism|التعايش
Secondary Path|التعاقب الثانوي
Taxis Motion|التوجيه الحركي
Operant Trial|التعلم الإجرائي
Keystone Species|النوع المفتاحي`);
  const D = pl(R`
Releases atmospheric phosphorus gas clouds|يطلق غازات الفوسفور في الغلاف الجوي
Boosts dissolved oxygen when dead algae sink|يرفع الأكسجين الذائب عند موت الطحالب
Passes 90% of chemical energy up each step|يمرر ٩٠٪ من الطاقة للمستوى الأعلى
Eliminates carrying capacity K completely|يلغي القدرة الاستيعابية للموطن نهائياً
Keeps identical niches across competing species|يحفظ الموطن البيئي نفسه للمتنافسين
Steers woodlice visually toward dark stones|يوجه قمل الخشب بصرياً نحو الصخور
Reverses filial imprinting every spring season|يعكس الطبع السلوكي تلقائياً كل ربيع
Cuts biodiversity when apex wolves return|يقلل التنوع الحيوي عند عودة الذئاب
Turns soil nitrate straight into rock phosphate|يحول النترات مباشرة إلى فوسفات صخري
Halts bacterial respiration during algae blooms|يوقف تنفس البكتيريا وقت الإثراء الغذائي
Gains most energy chasing tiny distant prey|يعظم الطاقة بمطاردة طرائد صغيرة بعيدة
Blocks mutualism inside legume root nodules|يمنع التكافل في عقد البقوليات الجذرية
Gives monoculture fields Simpson D=1|يعطي المحصول الأحادي مؤشر سيمبسون ١
Starts primary succession on rich deep soil|يبدأ التعاقب الأولي فوق تربة عميقة
Dilutes lipid-soluble toxins up food webs|يخفف السموم الدهنية صعوداً بالسلسلة
Erases innate reflexes after one exposure|يمحو السلوك الفطري تماماً بعد تجربة واحدة
Favors K-strategists laying 10,000 unguarded eggs|يفضل كائنات السعة بآلاف البيوض بلا رعاية
Prevents ocean acidification as CO2 rises|يمنع تحمض المحيطات عند ارتفاع الغاز
Signals hive bees solely via ultrasonic clicks|يوجه النحل بأمواج فوق صوتية فقط
Stops fungi from recycling dead organic carbon|يعزل الفطريات عن تدوير الكربون الميت`);
  const TH = pl(R`
Check density, carrying capacity K, and growth rate r.|راجع الكثافة والقدرة الاستيعابية ومعدل النمو.|Verify area, sample, and time units cleanly.|تحقق من وحدات المساحة والعينة والزمن.
Identify whether the cycle includes a gas phase.|تحقق هل للدورة طور غازي جوي أم لا.|Separate fixation, nitrification, and denitrification.|ميز التثبيت عن النترجة ونزع النيتروجين.
Remember 10% energy rises while toxins biomagnify upward.|١٠٪ من الطاقة تصعد بينما تتراكم السموم صعوداً.|Link algal decay to bacterial oxygen depletion.|اربط تحلل الطحالب باستهلاك البكتيريا للأكسجين.
Check (+/-) fitness outcomes and niche overlap.|راجع أثر العلاقة وتداخل المواطن البيئية.|Trace top-down trophic cascades down food webs.|تتبع الشلال الغذائي من المفترس الأعلى لأسفل.
Bare rock is primary succession; intact soil is secondary.|الصخر العاري أولي والتربة السليمة ثانوي.|Link island area and distance to species balance.|اربط حجم الجزيرة وقربها بتوازن الأنواع.
Taxis steers toward cues; kinesis changes random speed.|التوجيه محدد الاتجاه والنشاط العشوائي سرعة فقط.|Distinguish innate, learned, and kin-selected acts.|فرق بين الفطري والمكتسب وانتخاب القرابة.`);

  const qEasy = [
    ...mkQ('quadrat-sampling', ([e, a, m, at, aq]) => {
      const v = Math.round(m * (at / aq));
      return {
        gE: `\\(${aq}\\text{ m}^2\\) quadrats average \\(${m}\\) ${e} across a \\(${at}\\text{ m}^2\\) meadow`,
        gA: `متوسط ${a} في مربعات مساحة كل منها \\(${aq}\\text{ m}^2\\) يساوي \\(${m}\\) في مرج مساحته \\(${at}\\text{ m}^2\\)`,
        aE: 'estimated population total', aA: 'التقدير الكلي لحجم الجماعة', v, alts: [m * at, v >> 1, v + 500, m * aq],
        sE: `Multiply quadrat mean by total-to-quadrat area ratio: \\(${m}\\times(${at}/${aq})=${v}\\).`,
        sA: `بضرب متوسط المربع في نسبة المساحة الكلية: \\(${m}\\times(${at}\\div${aq})=${v}\\).`,
        hE: ['Divide total area by quadrat area.', `Multiply ${m} by ${at / aq}.`, 'Keep m² units uniform.'],
        hA: ['اقسم المساحة الكلية على مساحة المربع.', `اضرب ${m} في ${at / aq}.`, 'حافظ على تناسق وحدات المساحة.'],
        py: `(${m})*sp.Rational(${at},${aq})`,
        tE: `Quadrat Survey (${e})`, tA: `جدول المسح المربعي (${a})`, cE: ['Taxon', 'Mean', 'Total m2', 'Quad m2'], cA: ['النوع', 'المتوسط', 'الكلية', 'المربع'], rE: [[e, `${m}`, `${at}`, `${aq}`]], rA: [[a, `${m}`, `${at}`, `${aq}`]],
        bE: `Quadrat Inputs (${e})`, bA: `معطيات المربع (${a})`, lE: ['Mean/Quad', 'Quad m2'], lA: ['المتوسط', 'المربع'], bv: [m, aq],
        pE: `Population Scaling (${e})`, pA: `منحنى الجماعة (${a})`, xl: [0, at + 200], yl: [0, v + 400], fns: [`${m}*x/${aq}`], pts: [[at - 400, Math.round(m * ((at - 400) / aq))]],
      };
    }, R`
sagebrush|الميرمية|6|2000|2
barnacles|البرنقيل|14|1500|3
clovers|النفل|8|2500|4
corals|المرجان|5|1800|2
grasses|الحشائش|9|2400|3
limpets|البطليموس|12|1200|4
daisies|الأقحوان|7|3000|5
urchins|القنافذ|11|1600|2`),
    ...mkQ('rule-of-70', ([e, a, r10]) => {
      const rs = r10 % 10 === 0 ? `${r10 / 10}` : (r10 / 10).toFixed(1), v = Math.round(700 / r10);
      return {
        gE: `${e} population expands exponentially at \\(${rs}\\%\\) annually`,
        gA: `جماعة ${a} تنمو أسياً بمعدل \\(${rs}\\%\\) سنوياً`,
        aE: 'doubling time in years (Rule of 70)', aA: 'زمن التضاعف بالسنوات وفق قاعدة السبعين', v, alts: [v * 2, Math.max(2, v - 3), v + 5, Number(rs) * 10],
        sE: `Apply Rule of 70 directly to percentage rate: \\(70/${rs}=${v}\\text{ years}\\).`,
        sA: `بتطبيق قاعدة السبعين مباشرة على النسبة المئوية: \\(70\\div${rs}=${v}\\) سنة.`,
        hE: ['Use Rule of 70: 70 / r(%).', `Divide 70 by ${rs}.`, 'Keep r as a percentage number.'],
        hA: ['استخدم قاعدة السبعين: ٧٠ ÷ النسبة.', `اقسم ٧٠ على ${rs}.`, 'لا تحول النسبة المئوية إلى كسر.'],
        py: `70/sp.Rational(${r10},10)`,
        tE: `Doubling Table (${e})`, tA: `جدول التضاعف (${a})`, cE: ['Species', 'Rate %', 'Years'], cA: ['النوع', 'النمو ٪', 'السنوات'], rE: [[e, rs, '?']], rA: [[a, rs, '؟']],
        bE: `Growth Rate (${e})`, bA: `معدل النمو (${a})`, lE: ['Rule Base', 'Rate %'], lA: ['الثابت', 'النسبة ٪'], bv: [70, Number(rs)],
        pE: `Doubling Curve (${e})`, pA: `منحنى التضاعف (${a})`, xl: [1, 16], yl: [0, 75], fns: ['70/x'], pts: [[2, 35], [10, 7]],
      };
    }, R`
zebra mussel|محار الحمار|70
kudzu vine|الكودزو|50
cane toad|ضفدع القصب|100
field rabbit|الأرانب|140
hyacinth|ياسنت الماء|35
starling|الزرزور|25
gypsy moth|عثة الغجر|20
fire ant|نمل النار|10`),
  ];

  const qMed = [
    ...mkQ('mark-recapture', ([e, a, m, c, r]) => {
      const v = Math.round((m * c) / r);
      return {
        gE: `ecologists tag \\(${m}\\) ${e} and recapture \\(${r}\\) tagged in \\(${c}\\) caught`,
        gA: `وُسم \\(${m}\\) من ${a} ثم اصطيدت عينة ثانية من \\(${c}\\) منها \\(${r}\\) موسومة`,
        aE: 'Lincoln-Petersen population estimate', aA: 'التقدير الكلي للجماعة بمعادلة لينكولن', v, alts: [m + c - r, v >> 1, v + m, Math.round((m * r) / c)],
        sE: `Lincoln-Petersen index equals \\(\\frac{${m}\\times${c}}{${r}}=${v}\\).`,
        sA: `التقدير الكلي بمعادلة لينكولن يساوي \\(\\frac{${m}\\times${c}}{${r}}=${v}\\) فرداً.`,
        hE: ['Use N = (M × C) / R.', `Compute ${m} × ${c} ÷ ${r}.`, 'Do not add sample counts.'],
        hA: ['استخدم (الموسوم × المصاد) ÷ المعاد.', `احسب ${m} × ${c} ÷ ${r}.`, 'تجنب جمع العينات.'],
        py: `sp.Rational(${m}*${c},${r})`,
        tE: `Capture Table (${e})`, tA: `جدول الوسم (${a})`, cE: ['Taxon', 'M', 'C', 'R'], cA: ['النوع', 'موسوم', 'ثانية', 'مشترك'], rE: [[e, `${m}`, `${c}`, `${r}`]], rA: [[a, `${m}`, `${c}`, `${r}`]],
        bE: `Capture Samples (${e})`, bA: `العينات (${a})`, lE: ['Marked M', 'Second C', 'Tagged R'], lA: ['موسوم', 'العينة', 'مشترك'], bv: [m, c, r],
        pE: `Lincoln Curve (${e})`, pA: `منحنى لينكولن (${a})`, xl: [5, r + 15], yl: [0, v + 200], fns: [`${m * c}/x`], pts: [[r + 5, Math.round((m * c) / (r + 5))]],
      };
    }, R`
turtles|السلاحف|40|50|10
trout|السلمون|60|45|15
voles|الفئران|80|60|16
frogs|الضفادع|50|48|12
monarchs|الملكي|90|50|18
iguanas|الإغوانا|45|40|9
crabs|السلطعون|70|54|14
larks|القبرة|55|48|12`),
    ...mkQ('npp-budget', ([e, a, gpp, resp]) => {
      const v = gpp - resp;
      return {
        gE: `${e} fixes \\(\\text{GPP}=${gpp}\\) while plants respire \\(R=${resp}\\text{ kcal}/(\\text{m}^2\\cdot\\text{yr})\\)`,
        gA: `يثبت ${a} إنتاجاً أولياً إجمالياً \\(${gpp}\\) وتتنفس نباتاته \\(${resp}\\) كيلو كالوري/م².سنة`,
        aE: 'net primary productivity (\\(\\text{NPP}\\))', aA: 'الإنتاجية الأولية الصافية', v, alts: [gpp + resp, resp, v + 500, Math.max(100, v - 400)],
        sE: `Subtract autotrophic respiration from gross fixation: \\(\\text{NPP}=${gpp}-${resp}=${v}\\).`,
        sA: `بطرح التنفس النباتي من الإنتاج الإجمالي: \\(${gpp}-${resp}=${v}\\).`,
        hE: ['Apply NPP = GPP − R.', `Subtract ${resp} from ${gpp}.`, 'Do not add GPP and R.'],
        hA: ['الإنتاج الصافي = الإجمالي − التنفس.', `اطرح ${resp} من ${gpp}.`, 'لا تجمع القيمتين.'],
        py: `(${gpp})-(${resp})`,
        tE: `Carbon Budget (${e})`, tA: `جدول الإنتاجية (${a})`, cE: ['Biome', 'GPP', 'R', 'NPP'], cA: ['النظام', 'الإجمالي', 'التنفس', 'الصافي'], rE: [[e, `${gpp}`, `${resp}`, '?']], rA: [[a, `${gpp}`, `${resp}`, '؟']],
        bE: `GPP vs R (${e})`, bA: `الإنتاج والتنفس (${a})`, lE: ['Gross GPP', 'Plant Resp R'], lA: ['الإجمالي', 'التنفس'], bv: [gpp, resp],
        pE: `NPP Shift (${e})`, pA: `منحنى الصافي (${a})`, xl: [0, resp + 400], yl: [0, gpp], fns: [`${gpp}-x`], pts: [[resp - 200, gpp - resp + 200]],
      };
    }, R`
rainforest|الغابة الاستوائية|9200|5400
salt marsh|المستنقع الملحي|8600|4900
temperate forest|الغابة المعتدلة|5800|3100
prairie|البراري|3400|1600
taiga|التايغا|2900|1500
kelp bed|غابة الكيلب|7400|3800
tundra|التندرا|1400|780
desert scrub|أدغال الصحراء|950|520`),
  ];

  const qHard = [
    ...mkQ('logistic-dndt', ([e, a, r10, n, k]) => {
      const rs = (r10 / 10).toFixed(1), v = Math.round(((r10 / 10) * n * (k - n)) / k);
      return {
        gE: `${e} with \\(r_{\\max}=${rs}\\) and \\(K=${k}\\) numbers \\(N=${n}\\)`,
        gA: `جماعة ${a} معدلها الأقصى \\(${rs}\\) وسعتها \\(${k}\\) وعددها الحالي \\(${n}\\)`,
        aE: 'logistic growth rate \\(dN/dt\\)', aA: 'معدل النمو اللوجستي اللحظي', v, alts: [Math.round((r10 / 10) * n), v + 20, Math.max(5, v >> 1), Math.round(((r10 / 10) * k) / 4)],
        sE: `Apply logistic equation \\(r_{\\max}N\\frac{K-N}{K}=${rs}(${n})\\frac{${k - n}}{${k}}=${v}\\).`,
        sA: `بتطبيق المعادلة اللوجستية ينتج المعدل اللحظي \\(${rs}\\times${n}\\times(${k - n}/${k})=${v}\\).`,
        hE: ['Multiply r_max × N by (K − N)/K.', `Compute (${k} − ${n}) ÷ ${k} first.`, 'Do not use exponential rN alone.'],
        hA: ['اضرب المعدل والعدد في كسر السعة المتبقية.', `احسب (${k} − ${n}) ÷ ${k} أولاً.`, 'طبق عامل التقييد اللوجستي.'],
        py: `sp.Rational(${r10},10)*(${n})*(${k - n})/(${k})`,
        tE: `Logistic State (${e})`, tA: `جدول اللوجستي (${a})`, cE: ['Taxon', 'r_max', 'N', 'K'], cA: ['النوع', 'المعدل', 'العدد', 'السعة'], rE: [[e, rs, `${n}`, `${k}`]], rA: [[a, rs, `${n}`, `${k}`]],
        bE: `Capacity Input (${e})`, bA: `السعة (${a})`, lE: ['Current N', 'Cap K'], lA: ['العدد', 'السعة'], bv: [n, k],
        pE: `Logistic Curve (${e})`, pA: `منحنى اللوجستي (${a})`, xl: [0, k], yl: [0, Math.round(((r10 / 10) * k) / 3.5)], fns: [`${rs}*x*(${k}-x)/${k}`], pts: [[k >> 1, Math.round(((r10 / 10) * k) / 4)]],
      };
    }, R`
seals|الفقمات|5|200|1000
deer|الأيائل|4|300|1000
yeast|الخميرة|6|400|1200
elk|الأيل|5|600|1500
sheep|الخراف|8|250|1000
beavers|القنادس|4|500|2000
paramecia|البراميسيوم|5|800|2000
wolves|الذئاب|5|300|1500`),
    ...mkQ('biomagnification', ([e, a, c0, mult, st]) => {
      const v = c0 * Math.pow(mult, st);
      return {
        gE: `toxin starts at \\(${c0}\\text{ ppb}\\) and multiplies \\(${mult}\\times\\) over \\(${st}\\) trophic jumps to ${e}`,
        gA: `يبدأ سم عند \\(${c0}\\) جزءاً بالمليار ويتضاعف \\(${mult}\\) مرات عبر \\(${st}\\) انتقالات نحو ${a}`,
        aE: 'apex concentration in \\(\\text{ppb}\\)', aA: 'تركيز السم في المفترس الأعلى', v, alts: [c0 * mult * st, c0 * Math.pow(mult, st - 1), v + c0 * 50, Math.round(v / mult)],
        sE: `Trophic magnification compounds exponentially: \\(${c0}\\times${mult}^${st}=${v}\\text{ ppb}\\).`,
        sA: `يتضاعف تركيز السموم أسياً عبر السلسلة الغذائية: \\(${c0}\\times${mult}^${st}=${v}\\).`,
        hE: [`Multiply ${c0} by ${mult}^${st}.`, 'Compound exponentially per jump.', 'Persistent toxins concentrate upward.'],
        hA: [`اضرب ${c0} في ${mult} أس ${st}.`, 'الزيادة أسية لا خطية.', 'السموم الدهنية تتركز في القمة.'],
        py: `(${c0})*((${mult})**(${st}))`,
        tE: `Toxin Chain (${e})`, tA: `جدول التراكم (${a})`, cE: ['Apex', 'Base ppb', 'Mult', 'Steps'], cA: ['المفترس', 'الأساس', 'المعامل', 'الخطوات'], rE: [[e, `${c0}`, `${mult}x`, `${st}`]], rA: [[a, `${c0}`, `${mult}x`, `${st}`]],
        bE: `Toxin Factors (${e})`, bA: `المعاملات (${a})`, lE: ['Base ppb', 'Mult', 'Steps'], lA: ['الأساس', 'المعامل', 'الخطوات'], bv: [c0, mult, st],
        pE: `Toxin Curve (${e})`, pA: `منحنى التراكم (${a})`, xl: [0, st + 1], yl: [0, v + c0 * mult], fns: [`${c0}*(${mult}**x)`], pts: [[1, c0 * mult], [2, c0 * mult * mult]],
      };
    }, R`
osprey|العقاب|2|10|3
eagle|النسر|3|10|3
orca|الأوركا|4|5|3
tuna|التونة|5|6|3
heron|البلشون|3|8|3
trout|السلمون|2|9|3
falcon|الشاهين|5|10|3
porpoise|الدلفين|4|7|3`),
  ];

  const bEasy = mkB(R`
Which biogeochemical cycle lacks an atmospheric gas phase and enters via rocks?|أي دورة تفتقر إلى طور غازي جوي وتدخل عبر تجوية الصخور؟|Phosphorus cycle weathering phosphate rocks|دورة الفوسفور الرسوبية عبر تجوية الصخور|0,8,19|Phosphates cycle locally between rocks, soil, and water.|يتحرك الفوسفات بين الصخر والتربة والماء بلا غاز.|Name the mineral cycle missing gas.|تذكر الدورة الخالية من الطور الغازي.|1
Why does the bar chart show ospreys holding 2,500× more DDT than plankton?|لماذا يظهر مخطط الأعمدة تضاعف المبيد ٢٥٠٠ مرة في العقاب؟|Lipid-soluble toxins resist decay and biomagnify upward|السموم الدهنية تقاوم التحلل وتتراكم صعوداً|2,14,17|Fat-stored persistent chemicals concentrate up food chains.|تختزن في الدهون وتتركز عبر المستويات الغذائية.|Contrast biomagnification vs energy loss.|فرق بين التضخم الحيوي وفقد الطاقة.|2
Which soil bacteria convert atmospheric N2 gas into usable ammonium?|ما البكتيريا المحولة لغاز النيتروجين الجوي إلى أمونيوم قابل للامتصاص؟|Nitrogen-fixing Rhizobium and cyanobacteria|بكتيريا العقد الجذرية والبكتيريا الخضراء المزرقة|8,11,19|Nitrogenase enzymes split N2 inside legume root nodules.|يثبت الإنزيم الغاز داخل العقد الجذرية للبقوليات.|Recall legume root nodule symbionts.|تذكر بكتيريا العقد الجذرية.|1
From the table, what defines secondary succession after a forest wildfire?|من الجدول، ما الذي يميز التعاقب الثانوي بعد حريق الغابة؟|Intact soil and seed banks speed recovery|بقاء التربة وبنك البذور يسرع التعافي|13,14,9|Burned forests keep fertile soil unlike bare lava rock.|تحتفظ الغابة المحترقة بتربتها الخصبة.|Check the soil presence column.|انظر خانة وجود التربة.|4
Why are energy pyramids upright while ocean biomass pyramids can invert?|لماذا يستقيم هرم الطاقة دائماً وقد ينقلب هرم الكتلة بالبحر؟|Only 10% energy ascends while algae divide rapidly|يصعد ١٠٪ طاقة بينما تتكاثر العوالق بسرعة فائقة|2,14,19|Fast phytoplankton turnover supports larger zooplankton mass.|انقسام العوالق السريع يعول كتلة مستهلكات أكبر.|Compare turnover rate vs thermodynamics.|قارن التكاثر بقوانين الطاقة.|2
On the survivorship number line, which group follows Type I survival?|على خط الأعداد للبقاء، من يتبع نمط البقاء الأول؟|Large mammals with high parental care and old-age death|الثدييات الكبيرة ذات الرعاية العالية والوفيات المتأخرة|16,17,19|Low juvenile mortality produces convex Type I curves.|انخفاض وفيات الصغار يميز النوع الأول.|Match parental care to mortality age.|اربط الرعاية بعمر الوفاة.|0
How does Batesian mimicry protect harmless hoverflies resembling wasps?|كيف يحمي التنكر الباتسي الذباب المسالم المشابه للدبابير؟|Predators avoid stinging wasp look-alikes|تتجنب المفترسات كل شكل يشبه الدبور السام|4,15,16|Harmless mimics gain survival by copying toxic warning signals.|تقلد المسالمات ألوان التحذير السامة فتنجو.|Compare harmless mimic vs toxic model.|قارن المقلد المسالم بالسام.|3
How does taxis differ from kinesis in invertebrate behavior?|بم يختلف التوجيه الحركي عن النشاط العشوائي في اللافقاريات؟|Taxis steers toward cues; kinesis alters random speed only|التوجيه محدد الاتجاه والنشاط العشوائي يغير السرعة فقط|5,15,18|Moth flight to light is taxis; sowbug slowing is kinesis.|طيران العث توجيه وتباطؤ قمل الخشب عشوائي.|Check presence of steering.|تحقق من وجود اتجاه محدد.|5
In the Venn diagram, what feature sits inside the mutualism-only circle?|في مخطط فن، ما السمة الحصرية لتقايض المنفعة دون التطفل؟|Both interacting partners gain fitness (+/+)|يستفيد كلا النوعين المتفاعلين (+/+)|4,11,16|Mutualism benefits both whereas parasitism drains hosts.|في التقايض يربح الطرفان بعكس التطفل.|Compare fitness signs.|قارن إشارات النفع والضرر.|3
Why do newborn ducklings follow the first moving object seen after hatching?|لماذا تتبع فراخ البط أول جسم متحرك تراه عند الفقس؟|Imprinting bonds young during an early critical window|الطبع السلوكي يكوّن ارتباطاً في فترة حرجة مبكرة|6,15,18|Lorenz showed imprinting blends innate timing with learning.|الطبع يمزج توقيتاً فطرياً وتعلماً سريعاً.|Recall Lorenz duckling studies.|تذكر تجارب لورنز.|5`, D, TH, 'b8', {
    1: ['b', 'DDT Trophic Chain', 'التضخم الحيوي', ['Plankton', 'Minnow', 'Smelt', 'Osprey'], ['عوالق', 'سميكات', 'سمك', 'عقاب'], [1, 20, 200, 2500]],
    3: ['t', 'Succession Table', 'جدول التعاقب', ['Type', 'Surface', 'Soil', 'Pace'], ['النوع', 'السطح', 'التربة', 'السرعة'], [['Primary', 'Lava', 'No', 'Slow'], ['Secondary', 'Burned', 'Yes', '?']], [['أولي', 'صخر', 'لا', 'بطيء'], ['ثانوي', 'حريق', 'نعم', '؟']]],
    5: ['n', 'Survivorship Age Scale', 'خط أعمار البقاء', 0, 100, 20, [{ x: 10, label: 'Type III' }, { x: 85, label: 'Type I' }], [{ x: 10, label: 'الثالث' }, { x: 85, label: 'الأول' }]],
    8: ['v', 'Mutualism vs Parasitism', 'التقايض والتطفل', 'Mutualism', 'تقايض', 'Parasitism', 'تطفل', 3, 3, 2],
  });

  const bMed = mkB(R`
Why does phosphate fertilizer runoff cause nocturnal lake fish kills?|لماذا يسبب جرف الفوسفات نفوق الأسماك ليلاً في البحيرات؟|Decaying algae fuel oxygen-depleting bacteria|الطحالب الميتة تغذي بكتيريا مستنزفة للأكسجين|1,9,19|Bacterial BOD crashes dissolved O2 levels overnight.|انفجار المحللات يستهلك الأكسجين فتختنق الأسماك.|Link algal decay to hypoxia.|اربط التحلل بنقص الأكسجين.|2
From the two-way table, classify woodlice slowing in damp corners without steering.|من الجدول الثنائي، صنّف تباطؤ قمل الخشب بالرطوبة دون توجيه.|Orthokinesis gathers animals via random speed shifts|الحركة العشوائية البطيئة تجمعها بالرطوبة|5,15,18|Undirected slowing lengthens time spent in damp zones.|التباطؤ العشوائي يطيل البقاء بالرطب.|Check whether turns are steered.|هل الحركة موجهة أم عشوائية؟|5
Why did reintroducing wolves in Yellowstone revive streamside willows?|لماذا أعادت الذئاب في يلوستون أشجار الصفصاف النهرية؟|Wolves curbed elk browsing in a top-down trophic cascade|حدّت الذئاب من رعي الأيائل بشلال غذائي علوي|7,14,19|Fewer elk let riparian willows and beavers rebound.|ضبط الأيائل أنعش النباتات النهرية والأنواع التابعة.|Trace top-down trophic cascade.|تتبع الشلال من القمة للأسفل.|3
On the logistic growth graph, where does dN/dt reach its peak?|على منحنى النمو اللوجستي بالرسم البياني، أين تبلغ السرعة ذروتها؟|At half carrying capacity (N = K/2)|عند نصف القدرة الاستيعابية (K/2)|3,16,17|N = K/2 pairs abundant breeders with unused capacity.|يتوازن المتكاثرون مع وفرة الموارد المتاحة.|Locate sigmoid inflection point.|ابحث عن نقطة الانعطاف.|0
How did Connell demonstrate fundamental vs realized niches in barnacles?|كيف أثبتت تجربة البرنقيل الفرق بين الموطن الأساسي والفعلي؟|Removing Balanus let Chthamalus expand down wet rocks|إزالة المهيمن سمحت للآخر بالتمدد لأسفل|4,11,17|Competition had excluded Chthamalus from lower zones.|التنافس قيد الانتشار الفعلي دون التحمل.|Compare exclusion vs tolerance.|قارن التنافس بالتحمل.|3
From the diversity table, why do 5 equal species outscore a 90%-pine forest?|من جدول التنوع، لماذا تفوق ٥ أنواع متساوية غابة ٩٠٪ صنوبر؟|Simpson index weighs species richness and evenness|يدمج مؤشر سيمبسون الثراء والتكافؤ معاً|12,13,17|Heavy dominance pushes sum(p^2) near 1, lowering D.|الهيمنة ترفع مربع السائد وتخفض المؤشر.|Check evenness in 1 − Σp².|تحقق من أثر التكافؤ.|3
What role does anaerobic denitrification perform in waterlogged mud?|ما دور نزع النيتروجين اللاهوائي في الطين الغدق؟|Reduces soil nitrate back into atmospheric N2 gas|تختزل النترات لتعيدها غاز نيتروجين للجو|8,11,19|Denitrifying microbes return fixed nitrogen to air.|تعيد البكتيريا النيتروجين للهواء.|Recall N2 gas return step.|تذكر عودة الغاز للجو.|1
Why do male sticklebacks attack red-bellied blocks yet ignore silver decoys?|لماذا يهاجم ذكر أبو شوكة مجسماً أحمر البطن ويتجاهل نماذج فضية؟|Red belly acts as a sign stimulus for a fixed action pattern|البطن الأحمر مثير إشاري لنمط فعل فطري ثابت|6,15,18|Sign stimuli trigger innate behavioral sequences automatically.|تستجيب الأنماط الثابتة لإشارة محددة آلياً.|Link red cue to FAP.|اربط الإشارة الحمراء بالفعل الثابت.|5
From the pie chart, why do large nearshore islands hold the most species?|من المخطط الدائري، لماذا تأوي الجزر الكبيرة القريبة أكثر الأنواع؟|Proximity lifts immigration and large size cuts extinction|القرب يرفع الهجرة والحجم الكبير يخفض الانقراض|13,17,19|Island equilibrium peaks on big near islands.|توازن الجزيرة يعظم عند الكبر والقرب.|Balance immigration vs extinction.|وازن الهجرة والانقراض.|4`, D, TH, 'b8', {
    1: ['2', 'Chamber Table', 'جدول الرطوبة', 'Side', 'الجانب', ['Dry', 'Humid'], ['جاف', 'رطب'], ['Speed', 'Time'], ['السرعة', 'البقاء'], [['Fast', 'Low'], ['Slow', 'High']], [['سريعة', 'قليل'], ['بطيئة', 'طويل']]],
    3: ['p', 'Logistic Curve N(t)', 'منحنى اللوجستي', [0, 10], [0, 110], ['100/(1+9*exp(-0.8*x))'], [[2.75, 50]]],
    5: ['t', 'Diversity Table', 'جدول التنوع', ['Stand', 'Species', 'Top', 'D'], ['الغابة', 'الأنواع', 'الأعلى', 'المؤشر'], [['Pine', '5', '90%', '0.19'], ['Oak', '5', '20%', '?']], [['صنوبر', '٥', '٩٠٪', '٠.١٩'], ['بلوط', '٥', '٢٠٪', '؟']]],
    8: ['i', 'Island Richness (%)', 'عوامل الجزر', [{ label: 'Immigration 48%', value: 48 }, { label: 'Area 38%', value: 38 }, { label: 'Drift 14%', value: 14 }], [{ label: 'هجرة 48%', value: 48 }, { label: 'مساحة 38%', value: 38 }, { label: 'أخرى 14%', value: 14 }]],
  });

  const bHard = mkB(R`
Why do Belding ground squirrels give risky alarm calls mainly near female kin?|لماذا تطلق سناجب الأرض صيحات الخطر غالباً قرب قريباتها؟|Kin selection favors altruism when rB > C boosts inclusive fitness|انتخاب القرابة يفضل الإيثار متى فاق نفع الأقارب الكلفة|16,17,19|Saving relatives propagates shared alleles to next generations.|حماية القريبات تحفظ الجينات المشتركة.|Apply Hamilton rule rB > C.|طبق قاعدة هاميلتون.|5
From the foraging table, why do crows drop whelks from 5 m instead of 15 m?|من جدول الصيد، لماذا تسقط الغربان المحار من ٥ م لا ١٥ م؟|Five meters maximizes net calories gained per flight|ارتفاع ٥ أمتار يعظم صافي الطاقة للطيران|10,17,19|Optimal foraging balances flight calories against meat gain.|توازن بين طاقة الصعود وسعرات اللحم.|Compare flight work vs gain.|قارن الطيران بالربح.|5
How do five spruce warbler species coexist stably in the same tree?|كيف تتعايش خمسة أنواع من طيور الدخلة على شجرة واحدة؟|Resource partitioning splits foraging heights and branch zones|تقسيم الموارد يفصل ارتفاعات ومناطق التغذية|4,11,17|Distinct feeding microhabitats prevent competitive exclusion.|النطاقات الدقيقة تمنع الإقصاء التنافسي.|Recall MacArthur warbler split.|تذكر تقسيم الموارد الشجري.|3
On the ocean acidification graph, how does rising CO2 harm coral reefs?|من منحنى الحموضة بالرسم البياني، كيف يضر تصاعد الغاز بالشعاب المرجانية؟|Carbonic acid lowers carbonate ions needed for CaCO3 shells|حمض الكربونيك يقلل أيونات الكربونات لهياكل المرجان|8,17,18|Excess H+ binds carbonate ions, slowing calcification.|تستهلك البروتونات الكربونات فيضعف التكلس.|Trace CO2 to lower CO3^2-.|تتبع نقص الكربونات.|1
Why did removing Pisaster sea stars halve rocky intertidal diversity?|لماذا خفضت إزالة نجم البحر تنوع الصخور المدية للنصف؟|Keystone removal let dominant mussels monopolize rock space|غياب المفترس المفتاحي سمح باحتكار بلح البحر|4,7,17|Mussels crowded out 15 competing invertebrate species.|غياب المفترس أطلق منافساً وحيداً أقصى البقية.|Link keystone predation to mussels.|اربط المفترس بالاحتكار.|3
In the bar chart, why do honeybees angle a waggle run 40° right of vertical?|في مخطط الأعمدة، لماذا توجه النحلة رقصة الاهتزاز ٤٠ درجة يمين الرأسي؟|Angle to gravity maps food direction 40° right of sun|تشير الزاوية لاتجاه الغذاء ٤٠ درجة يمين الشمس|17,18,19|Upward comb vertical encodes the sun azimuth outside.|العمود الرأسي يرمز لموقع الشمس بالخارج.|Recall waggle dance angle code.|تذكر شفرة الزاوية.|5
Why do two toxic Mullerian butterfly species share bright warning colors?|لماذا تتشابه فراشتان سامتان في ألوان التحذير الزاهية؟|Shared warning patterns speed predator learning|توحد الألوان يسرّع تعلم المفترسات تجنبها|4,15,17|Both toxic models gain protection and split casualties.|التشابه يقلل خسائر كل نوع أمام الطيور.|Compare two toxic species.|قارن نوعين سامين.|3
From the two-way table, contrast a snail ignoring waves vs dog salivating to bell.|من الجدول الثنائي، فرق بين تجاهل الحلزون للأمواج ولعاب الكلب للجرس.|Snail shows habituation; dog shows classical conditioning|الحلزون يبدي تعوداً والكلب شرطاً كلاسيكياً|6,15,18|Habituation drops benign cues; Pavlov pairs two stimuli.|التعود يسقط آمناً والشرط يربط مثيرين.|Compare single vs paired cues.|قارن مثيراً بمثيرين.|5
How do nitrogen-fixing alders facilitate spruce forests on bare glacial till?|كيف تسهّل أشجار النغت غابات التنوب على الركام الجليدي العاري؟|Root nodules enrich sterile gravel with organic nitrogen|تغني العقد الجذرية الحصى بالنيتروجين العضوي|8,13,19|Facilitation improves barren soil for successor trees.|التسهيل يهيئ التربة للأنواع اللاحقة.|Link facilitation to nitrogen.|اربط التسهيل بالنيتروجين.|4`, D, TH, 'b8', {
    1: ['t', 'Foraging Table', 'جدول الصيد', ['Height', 'Drops', 'Flight', 'Gain'], ['الارتفاع', 'السقطات', 'الطيران', 'الربح'], [['2 m', '18', '36 m', 'Low'], ['5 m', '4', '20 m', '?'], ['15 m', '2', '30 m', 'Less']], [['٢ م', '١٨', '٣٦ م', 'منخفض'], ['٥ م', '٤', '٢٠ م', '؟'], ['١٥ م', '٢', '٣٠ م', 'أقل']]],
    3: ['p', 'Ocean pH Curve', 'منحنى الحموضة', [280, 600], [7.6, 8.3], ['8.25-0.0012*(x-280)'], [[280, 8.25], [420, 8.08]]],
    5: ['b', 'Waggle vs Distance', 'الرقصة والمسافة', ['200 m', '600 m', '1200 m'], ['٢٠٠ م', '٦٠٠ م', '١٢٠٠ م'], [0.5, 1.4, 2.8]],
    7: ['2', 'Learning Table', 'جدول التعلم', 'Cue', 'المثير', ['Tap', 'Bell+Meat'], ['طرق', 'جرس+طعام'], ['Trend', 'Class'], ['الاتجاه', 'النوع'], [['Drops', 'Habituation'], ['Bell', '?']], [['يتناقص', 'تعود'], ['الجرس', '؟']]],
  });

  const cEasy = mkC(R`
Carrying Capacity|القدرة الاستيعابية|Caps logistic size at resource limits|تحدد السقف الأقصى للجماعة بالموارد|Upper birth-death plateau|تساوي المواليد والوفيات عند القمة|3,16,17,0,0,0
J-Curve Growth|النمو الأسي|Speeds growth under unlimited resources|يسارع النمو عند وفرة الموارد|Unrestrained per-capita rate|نمو متسارع بلا قيود كثافة|3,16,17,0,0,0
Density Limit|العامل المعتمد على الكثافة|Curbs growth via disease and crowding|يبطئ النمو بالمرض والتزاحم|Strengthens as crowding rises|يشتد تأثيره مع الازدحام|3,13,16,0,0,0
Abiotic Disaster|العامل المستقل عن الكثافة|Strikes populations at any density|يضرب الجماعة بأي كثافة|Frost, flood, or wildfire|صقيع وفيضان وحريق|3,11,17,0,0,0
r-Strategists|كائنات استراتيجية \(\text{r}\)|Produce many offspring with minimal care|تنتج ذرية وفيرة برعاية دنيا|Fast unstable habitat breeders|نضج سريع ببيئات متقلبة|16,17,19,0,0,0
K-Strategists|كائنات استراتيجية \(\text{K}\)|Invest heavy care in few competitors|ترعى صغاراً قلائل بتنافسية عالية|Late saturated K breeders|تكاثر متأخر قرب حدود السعة|16,17,18,0,0,0
Type I Survival|نمط البقاء الأول|Concentrates mortality in late old age|يحصر الوفيات بالشيخوخة المتأخرة|High mammal youth survival|بقاء مرتفع لصغار الثدييات|16,17,18,0,0,0
Type III Survival|نمط البقاء الثالث|Suffers massive early juvenile deaths|يعاني وفيات هائلة بالصغر|Oyster larvae mass strategy|يرقات المحار الكثيرة|16,17,19,0,0,0
Quadrat Survey|المسح المربعي|Estimates sessile counts in habitats|يقدر الكائنات الثابتة بالمساحات|Frame counts of fixed plants|عد النباتات بإطارات قياسية|3,13,17,0,0,0
Mark-Recapture|الوسم وإعادة الالتقاط|Estimates mobile animal population|يقدر أعداد الحيوانات المتحركة|Two-sample tag ratio|وسم أفراد ثم عينة ثانية|3,12,17,0,0,0
Phosphorus Cycle|دورة الفوسفور|Cycles mineral P without a gas phase|توفر الفوسفات بلا طور غازي|Sedimentary rock weathering|دورة رسوبية بالصخور|0,8,17,1,1,1
Nitrifiers|بكتيريا النترجة|Oxidize soil ammonia into plant nitrate|تؤكسد الأمونيا لنترات النبات|Aerobic soil bacteria|تحول هوائي لنترات|0,8,19,1,1,1
Denitrifiers|نازعات النيتروجين|Return soil nitrate to N2 air gas|تعيد النترات لغاز نيتروجين بالجو|Anaerobic mud microbes|بكتيريا لاهوائية بالطين|8,11,19,1,1,1
Carbon Sink|مخزن الكربون|Sequesters carbon in woods and seas|يختزن الكربون بالغابات والبحر|Long-term fossil and rock stores|مخزون طويل يختل بالاحتراق|17,19,18,1,1,2
Ten Percent Rule|قاعدة العشرة بالمئة|Transfers ~10% energy per trophic link|يمرر ١٠٪ طاقة لكل مستوى أعلى|Limits chains to 4 or 5 links|يقيد السلاسل بأربع حلقات|2,14,19,2,2,2
Decomposers|المحللات الرمية|Recycle dead matter to mineral ions|تعيد الميت لأملاح معدنية|Fungi and bacteria closing loops|فطريات تغلق دورة المادة|9,19,17,2,2,2
Mutualism|التكافل التقايضي|Benefits survival of both partners|يحقق منفعة متبادلة لكلا الطرفين|Lichens and root mycorrhizae|الأشنات وفطريات الجذور|4,11,16,3,7,3
Commensalism|التعايش الجانبي|Helps one partner leaving host neutral|يفيد طرفاً دون ضرر للعائل|Barnacles riding whale skin|البرنقيل على جلد الحيتان|4,11,16,3,3,3
Parasitism|التطفل الحيوي|Gains nutrients at host fitness cost|يتغذى على حساب لياقة العائل|Ticks and gut tapeworms|القراد والديدان الشريطية|4,11,16,3,7,3
Niche Exclusion|الإقصاء التنافسي|Ousts weaker rival in identical niche|يقصي الأضعف عند تطابق الموطن|Gause Paramecium mixed test|خلط نوعي البراميسيوم معاً|4,12,17,3,7,7
Niche Splitting|تقسيم الموارد|Lets rivals coexist in distinct zones|يمكن التعايش باختلاف المواضع|Warblers across tree heights|توزع الطيور بالشجرة|4,13,17,3,7,7
Keystone Role|المفترس المفتاحي|Sustains diversity despite low biomass|يحفظ التنوع رغم قلة كتلته|Otters guarding kelp beds|قضاعة البحر حامية الكيلب|4,7,17,3,3,7
Primary Path|التعاقب الأولي|Builds new soil on bare lava rock|يبني تربة فوق الصخر العاري|Starts with pioneer lichens|يبدأ بالأشنات على الصخر|13,19,17,4,4,4
Secondary Path|التعاقب الثانوي|Restores life rapidly atop intact soil|يعيد الغطاء فوق تربة سليمة|Follows forest fires with soil|يعقب الحرائق محتفظاً بالتربة|13,19,17,4,4,4
Fixed Action|نمط الفعل الثابت|Runs innate sequence fully on sign cue|ينفذ سلوكاً فطرياً كاملاً فور المثير|Goose rolling displaced egg back|دحرجة الإوزة للبيضة للعش|6,15,18,5,6,5
Habituation|التعود السلوكي|Ignores repeated harmless stimuli|يتجاهل المثيرات الآمنة المكررة|Saves energy from false alarms|يوفر الطاقة بتجاهل المألوف|6,15,18,6,6,6
Imprinting|الطبع المبكر|Bonds young in early critical window|يثبت الارتباط بفترة حرجة مبكرة|Goslings following early guides|تبعية الفراخ بعد الفقس|6,15,18,5,6,5
Pheromones|الفيرمونات الكيميائية|Signals trails, alarm, or mates|تنسق الأثر والإنذار والتزاوج|Chemical species cues|إشارات كيميائية بين النوع|6,18,19,5,6,5`, D, CAT, CMP, PRT, 'a2b-ch8', 1, 'e');

  const cMed = mkC(R`
Logistic Peak K/2|ذروة اللوجستي|Maximizes new recruits at K/2|يعظم المواليد عند منتصف السعة|Sigmoid growth inflection point|نقطة انعطاف المنحنى السيني|3,16,17,0,0,0
Allee Threshold|أثر ألي|Depresses breeding in sparse groups|يخفض التكاثر بالجماعات الصغيرة|Missed mates below threshold|فقدان التزاوج بالتشتت|3,16,17,0,0,0
Age Pyramid|الهرم العمري|Forecasts growth from young base|يتنبأ بالنمو من قاعدة الصغار|Reproductive age distribution|توزيع الأعمار التكاثرية|16,17,18,0,0,0
Eutrophication|الإثراء الغذائي|Crashes O2 via dead algal decay|يستنزف الأكسجين بتحلل الطحالب|Fertilizer runoff spikes BOD|جرف الأسمدة يفجر المحللات|1,9,19,1,1,1
Ammonification|تكوين الأمونيوم|Releases NH4+ from decaying proteins|يحرر الأمونيوم من البروتين الميت|Fungal and bacterial decay|تحلل رمي يعيد النيتروجين|8,19,17,1,1,1
Net Productivity|الإنتاجية الصافية|Biomass energy left for herbivores|الكتلة المتاحة لآكلات الأعشاب|GPP minus autotroph respiration|الإجمالي مطروحاً منه التنفس|2,14,19,2,2,2
Secondary Flux|المستهلك الثاني|Captures ~1% of producer energy|ينال ١٪ فقط من طاقة المنتجين|Follows two 90% losses|تسبقه خسارتان حراريتان|2,14,19,2,2,2
Lipid Toxins|التراكم الدهني|Concentrates mercury up food webs|يركز الزئبق صعوداً بالسلسلة|Adipose storage resists exit|تخزين دهني صعب الطرح|2,14,17,2,2,7
Fundamental Niche|الموطن الأساسي|Spans full range without rivals|كامل المدى المحتمل بلا منافس|Broader than realized zone|أوسع من الحيز الفعلي|4,11,17,3,3,7
Realized Niche|الموطن الفعلي|Shrinks range under competition|الحيز المتاح تحت المنافسة|Upper rocks left to Chthamalus|الشريط العلوي للبرنقيل|4,11,17,3,3,7
Batesian Mimic|التنكر الباتسي|Harmless mimics copy toxic signals|المسالم يقلد ألوان السام|Works when mimics stay scarce|ينجح عند قلة المقلدات|4,15,17,3,7,3
Mullerian Mimic|تنكر مولر|Unites toxic species under one pattern|يوحد السامين بألوان متشابهة|Speeds bird avoidance learning|يسرّع تعلم الطيور للتجنب|4,15,17,3,7,3
Aposematic Hue|ألوان التحذير|Signals venom to deter predators|تعلن السمية لردع المفترس|Bright poison-frog colors|ألوان الضفادع السامة|4,15,17,3,7,3
Camouflage|التخفي التمويهي|Blends body into bark or sand|يدمج الجسم بالبيئة المحيطة|Stick insects on dry twigs|حشرة العصا على الغصن|4,15,17,3,7,3
Trophic Cascade|الشلال الغذائي|Carnivores revive streamside plants|ينعش النبات بكبح آكل العشب|Wolves restoring river willows|الذئاب تعيد صفصاف الأنهار|7,14,17,3,2,7
Bottom-Up Push|التحكم القاعدي|Minerals boost whole food web|يرفع السلسلة بزيادة المغذيات|Fertilizer lifts all tiers|الأملاح تزيد كل المستويات|2,7,19,2,1,2
Pioneer Lichens|الأشنات الرائدة|Weather bare rock into topsoil|تفتت الصخر لبناء أول تربة|Acid-secreting rock pioneers|رائدات متكافلة فوق الحمم|13,19,17,4,4,4
Climax Canopy|مجتمع الذروة|Stable shade-tolerant forest balance|توازن شجري مستقر بالظل|Late hardwood canopy stage|غابات متأخرة متحملة للظل|13,19,17,4,4,4
Island Area|مساحة الجزيرة|Lowers extinction on big islands|تخفض الانقراض بالجزر الكبرى|Supports larger stable biotas|تأوي جماعات أكبر عدداً|17,18,19,4,3,4
Island Distance|بعد الجزيرة|Lifts colonization near mainland|ترفع الهجرة قرب القارة|Nearshore islands fill faster|القريبة تستقبل مهاجرين أسرع|17,18,19,4,3,4
Pavlov Pairing|الشرط الكلاسيكي|Pairs neutral cue to innate reflex|يربط مثيراً محايداً باستجابة فطرية|Bell triggers conditioned saliva|الجرس يثير اللعاب|6,15,18,6,6,6
Operant Learning|التعلم الإجرائي|Shapes voluntary acts via reward|يعدل السلوك بالثواب أو العقاب|Trial-and-error avoidance|تجنب النيص بالتجربة|6,15,18,6,6,6
Landmark Map|المعالم المكانية|Guides wasps home via pine cones|يرشد الدبابير بمعالم بصرية|Visual map around nest hole|خريطة بصرية لمحيط العش|6,15,18,6,6,6
Insight Solving|التعلم بالاستبصار|Solves novel obstacles first try|يحل مشكلات جديدة ذهنياً فوراً|Crows bending wire hooks|ثني الغراب للأسلاك|6,15,18,6,6,6
Phototaxis|التوجيه الضوئي|Steers organisms straight to light|يوجه الكائنات مباشرة للضوء|Directional beam orientation|حركة موجهة للضوء|5,15,18,5,5,5
Orthokinesis|الحركة العشوائية|Slows random crawling in damp air|تبطئ الزحف بالرطوبة بلا توجيه|Traps sowbugs passively|تجمع قمل الخشب بالتباطؤ|5,15,18,5,5,5
Optimal Hunt|البحث الأمثل|Maximizes net calories per effort|يعظم صافي السعرات للجهد|Balances prey gain vs time|يوازن السعرات بالكلفة|10,17,19,5,6,6
Waggle Dance|رقصة النحل|Encodes food distance and sun angle|تشفر مسافة الرحيق وزاويته|Comb angle maps solar bearing|زاوية الرقصة توازي الشمس|15,18,19,5,6,5`, D, CAT, CMP, PRT, 'a2b-ch8', 31, 'm');

  const cHard = mkC(R`
Hamilton Rule|قاعدة هاميلتون|Favors kin aid when rB > C|يفضل إيثار الأقارب إذا فاق النفع|Inclusive fitness via kin|حفظ الجينات بالأقارب|16,17,18,5,6,5
Reciprocal Aid|الإيثار التبادلي|Trades non-kin help expecting return|يتبادل المساعدة بين غير الأقارب|Bats sharing blood meals|تقاسم الخفافيش للدم|16,17,18,5,6,5
Simpson D Index|مؤشر سيمبسون|Drops D near 0 under dominance|يخفض التنوع عند هيمنة نوع واحد|Weighs richness and evenness|يدمج الثراء والتكافؤ معاً|12,13,17,3,7,7
Shannon Index H|مؤشر شانون|Weights log species proportions|يقيس التنوع لوغاريتمياً بالنسب|Sensitive to rare taxa|يتأثر بظهور الأنواع النادرة|12,13,17,3,7,7
Ocean Acidifying|تحمض المحيط|Lowers carbonate via carbonic acid|يستنزف الكربونات بالحموضة|Slows coral CaCO3 building|يضعف بناء هياكل المرجان|8,17,18,1,1,2
Inverted Biomass|الكتلة المقلوب|Sustains grazers via fast algae|يعول مستهلكات بسرعة العوالق|Rapid phytoplankton turnover|تكاثر يومي فائق للعوالق|2,14,19,2,2,2
Facilitation|التسهيل بالتعاقب|Improves harsh soil for successors|يغني التربة القاحلة لللاحقين|Alder nodules add organic N|عقد النغت تضيف نيتروجيناً|8,13,19,4,4,4
Inhibition Path|التثبيط بالتعاقب|Delays newcomers until residents die|يؤخر المستوطنين حتى موت القائمين|Allelopathic weed blocks|أعشاب تعيق نمو الشتلات|4,13,17,4,4,4
Tolerance Path|التحمل بالتعاقب|Late trees grow despite early cover|تنمو أشجار الظل تدريجياً|Independent of early pioneers|لا تعتمد على تمهيد الرواد|13,19,17,4,4,4
Trait Divergence|انزياح الصفات|Splits beak sizes on shared islands|يباعد المناقير بالجزر المشتركة|Cuts competition in sympatry|يقلل التنافس عند التعايش|4,11,17,3,7,7
Mid Disturbance|الاضطراب المتوسط|Peaks richness between extremes|يرفع التنوع بمنع الاحتكار|Moderate storms open gaps|العواصف تفتح فرصاً|4,13,17,4,3,4
Lynx-Hare Lag|تذبذب المفترس|Delays predator booms after prey|يؤخر قمة المفترس عن الفريسة|Coupled 10-year fur cycles|دورات الأرنب والوشق العشرية|3,7,17,0,7,7
Semelparity|التكاثر الوحيد|Spends lifetime reserves in one brood|ينفق كامل الطاقة في نسل وحيد|Salmon and agave strategy|استراتيجية السلمون والأغاف|16,17,18,0,0,0
Iteroparity|التكاثر المتكرر|Spreads broods over many seasons|ينتج نسلاً على مواسم عديدة|Oaks and sea turtles|الأشجار والسلاحف المعمرة|16,17,18,0,0,0
Redfield Ratio|نسبة ريدفيلد|Balances sea C:N:P at 106:16:1|توازن نسب المحيط الكيميائية|Finds limiting ocean ion|تكشف المغذي المحدد بالبحر|0,8,19,1,1,1
Lake Turnover|تقليب البحيرات|Mixes surface O2 to deep water|يخلط الأكسجين السطحي للأعماق|Spring and fall density shift|تبدل حراري يحمي الأعماق|1,9,19,1,1,1
Anammox Cycle|أكسدة الأمونيوم|Combines NH4+ and NO2- to N2 gas|تدمج الأمونيوم والنيتريت لنيتروجين|Deep-sea N2 return pathway|مسار بحري يعيد الغاز للجو|8,11,19,1,1,1
Assimilation Eff|كفاءة التمثيل|Fraction of food absorbed in gut|نسبة الغذاء الممتص بالأمعاء|Higher in carnivores|أعلى في آكلات اللحوم|2,14,19,2,2,2
Production Eff|كفاءة الإنتاج|Net calories stored as tissue|نسبة الممتص المحول لأنسجة|Insects beat warm endotherms|الحشرات تفوق ثابتة الحرارة|2,14,19,2,2,2
Endoparasites|الطفيليات الداخلية|Resists gut acid and host immunity|تقاوم العصارة الهاضمة والمناعة|Hooks and protective cuticle|خطاطيف وأغلفة واقية|4,11,16,3,7,3
Apparent Rivalry|التنافس الظاهري|Hurts prey via shared predator|يضر فريستين بمفترس مشترك|Subsidized predator load|المفترس يضغط الفريسة|4,7,17,3,7,7
Circadian Clock|الساعة البيولوجية|Runs endogenous 24-hr rhythms|تحفظ إيقاعاً داخلياً لـ ٢٤ ساعة|Persists in constant darkness|تستمر حتى بالظلام التام|6,15,18,5,6,5
Solar Compass|الملاحة الشمسية|Compensates flight for sun arc|تعدل الطيران مع حركة الشمس|Links clock to sun azimuth|تربط الساعة بزاوية الشمس|5,15,18,5,6,5
Magnetic Sense|الحاسة المغناطيسية|Guides birds via Earth field|ترشد الطيور بمجال الأرض|Works under cloudy night skies|تعمل تحت الغيوم ليلاً|5,15,18,5,6,5
Polygyny System|تعدد الزوجات|Skews mating via male display|يميز الذكور بالعرض والنفوذ|Common when females care alone|يشيع عند انفراد الإناث بالرعاية|16,17,18,5,6,5
Cross-Fostering|التبني المتبادل|Separates genes from parenting|يفصل الغريزة عن التعلم الأبوي|Switches pups between mothers|تبادل الصغار بين الأمهات|6,15,18,6,6,6
Eco Footprint|البصمة البيئية|Measures land/water per demand|تقيس الأرض والماء للاستهلاك|Flags biocapacity overshoot|تنبه لتجاوز التجديد|3,17,19,0,1,2
Bio Corridors|الممرات البيئية|Links patches to save gene flow|تصل الجيوب لتدفق الجينات|Bridges cut local extinctions|تمنع انقراض الجيوب|17,18,19,4,3,4`, D, CAT, CMP, PRT, 'a2b-ch8', 61, 'h');

  return assembleChapter160(ACT2BIO_DOMAINS, 'act2bio-ecosystems-populations', {
    qEasy, qMed, qHard, bEasy, bMed, bHard, cEasy, cMed, cHard,
  }, 8);
}

module.exports = { buildAct2BioCh7, buildAct2BioCh8 };
