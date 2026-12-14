'use strict';

const H = require('./est2_act2_sci_bank_helpers');
const { mkNum, mkCon, arrChoices, buildCatalogItem, assembleChapter160 } = require('./est2_act2_pools_bio');
const { ACT2BIO_DOMAINS } = require('./est2_act2_curr_bio');
const { buildQuant8 } = require('./est2_act2_bio_shared');

const P = (s) => s.trim().split('\n').map((l) => l.split('|'));

const Q_EN = [
  (s, b, t) => `During an assay of ${s}, ${b}. Calculate ${t}.`,
  (s, b, t) => `Consult the recorded table for ${s} where ${b}; what value gives ${t}?`,
  (s, b, t) => `Electronic probes monitor ${s} as ${b}; determine ${t}.`,
  (s, b, t) => `Inspect the bar chart for ${s} showing ${b}. Compute ${t}.`,
  (s, b, t) => `A student tests ${s} and observes ${b}. Find ${t}.`,
  (s, b, t) => `Analyze the curve in the graph for ${s} as ${b}; evaluate ${t}.`,
  (s, b, t) => `In a timed trial on ${s}, logs verify ${b}. Identify ${t}.`,
  (s, b, t) => `Bench measurements on ${s} confirm ${b}. Which value equals ${t}?`,
];

const Q_AR = [
  (s, b, t) => `خلال فحص ${s}، ${b}. احسب ${t}.`,
  (s, b, t) => `انظر جدول القياسات لعينة ${s} حيث ${b}؛ ما قيمة ${t}؟`,
  (s, b, t) => `ترصد المجسات ${s} عند ${b}؛ حدد ${t}.`,
  (s, b, t) => `افحص مخطط الأعمدة لعينة ${s} إذ ${b}. استخرج ${t}.`,
  (s, b, t) => `اختبر طالب ${s} ولاحظ ${b}. أوجد ${t}.`,
  (s, b, t) => `حلل منحنى الرسم البياني لعينة ${s} عند ${b}؛ قيّم ${t}.`,
  (s, b, t) => `في تجربة على ${s} تثبت السجلات ${b}. عيّن ${t}.`,
  (s, b, t) => `تؤكد قياسات ${s} أن ${b}. أي عدد يساوي ${t}؟`,
];

function mkQ(sub, rawSpecs, bE, bA, tE, tA, hE, hA, calcFn, figFn) {
  const specs = P(rawSpecs).map((r) => r.map((x, idx) => (idx < 2 ? x : Number(x))));
  return buildQuant8({
    specs,
    qEn8: Q_EN.map((fn) => (s) => fn(s[0], bE(s), tE)),
    qAr8: Q_AR.map((fn) => (s) => fn(s[1], bA(s), tA)),
    calcFn: (s) => {
      const [val, pyExpr, alts, solEn, solAr, h0E, h0A] = calcFn(s);
      return { val, pyExpr, alts: arrChoices(alts), solEn, solAr, hintsEn: [h0E, hE[0], hE[1]], hintsAr: [h0A, hA[0], hA[1]] };
    },
    figFn: (s, i) => {
      if (i !== 1 && i !== 3 && i !== 5) return {};
      const [tE2, tA2, hE2, hA2, rE2, rA2, bE2, bA2, bV2, xl, yl, fns, pts] = figFn(s);
      if (i === 1) return H.figTable(tE2, tA2, hE2, hA2, [rE2], [rA2]);
      if (i === 3) return H.figBars(tE2, tA2, bE2, bA2, bV2);
      return H.figPlot(tE2, tA2, xl, yl, fns, pts);
    },
    sub,
  });
}

function mkFig(f) {
  if (!f) return {};
  const [t, ...a] = f;
  if (t === 't') return H.figTable(...a);
  if (t === 'w') return H.figTwoWay(...a);
  if (t === 'b') return H.figBars(...a);
  if (t === 'p') return H.figPie(...a);
  if (t === 'n') return H.figNumberline(...a);
  if (t === 'v') return H.figVenn(...a);
  if (t === 'g') return H.figPlot(...a);
  return {};
}

function mkBesp(prefix, rawRows, dp, sh, figs) {
  return P(rawRows).map((r, i) => {
    const tIdx = Number(r[6]);
    const [d0, d1, d2] = r[7].split(',').map(Number);
    return {
      sub: `${prefix}-b${i + 1}`,
      qEn: r[0], qAr: r[1], ansEn: r[2], ansAr: r[3],
      dist: [dp[d0], dp[d1], dp[d2]],
      solEn: `${r[2]} — ${r[4]}.`,
      solAr: `${r[3]}؛ ${r[5]}.`,
      hintsEn: [r[4], sh[tIdx][0], sh[tIdx][2]],
      hintsAr: [r[5], sh[tIdx][1], sh[tIdx][3]],
      ...mkFig(figs && figs[i]),
    };
  });
}

function mkCat(prefix, tier, rawRows, cats, cmps, dists) {
  const rows = P(rawRows);
  return rows.map((r, i) => {
    const p = rows[i ^ 1];
    const [d0, d1, d2] = r[8].split(',').map(Number);
    return [
      `${prefix}-${tier}${i + 1}`, r[0], r[1], r[2], r[3], r[4], r[5],
      dists[d0][0], dists[d0][1], dists[d1][0], dists[d1][1], dists[d2][0], dists[d2][1],
      cats[Number(r[6])][0], cats[Number(r[6])][1], 24 + ((i * 5) % 21), 13 + ((i * 3) % 7), 4 + (i % 5),
      cmps[Number(r[7])][0], cmps[Number(r[7])][1], p[0], p[1],
    ];
  });
}

function buildAct2BioCh1() {
  const q1 = mkQ('ph-fold', `
gastric juice|عصارة معدية|5|2
lemon juice|عصير ليمون|6|3
lysosome|ليسوسوم|7|5
pond water|ماء بركة|7|4
rain mist|ماء مطر|6|4
vinegar|محلول خل|8|5
tomato sap|عصارة طماطم|8|4
saliva|لعاب|7|6`,
    (s)=>`acidity drops from \\(\\text{pH }${s[2]}\\) to \\(\\text{pH }${s[3]}\\)`,
    (s)=>`الحموضة هبطت من \\(${s[2]}\\) إلى \\(${s[3]}\\)`,
    '\\([\\text{H}^+]\\) fold gain', 'تضاعف أيونات الهيدروجين',
    ['Subtract final pH from initial pH.','Raise 10 to ΔpH.'],['اطرح النهائي من الابتدائي.','ارفع ١٠ لقوة الفرق.'],
    (s)=>{const d=s[2]-s[3],v=Math.pow(10,d);return[v,`10**(${s[2]}-${s[3]})`,[d*10,v*10,Math.max(2,Math.round(v/10)),v+100],`Each unit raises proton concentration tenfold: \\(10^{${d}}=${v}\\).`,`كل وحدة تزيد التركيز عشراً: \\(10^{${d}}=${v}\\).`,'Logarithmic base-10 pH scale.','المقياس اللوغاريتمي العشري.'];},
    (s)=>[`pH Shift (${s[0]})`,`تغير الحموضة (${s[1]})`,['Sample','pH1','pH2','Fold'],['عينة','أول','ثان','تضاعف'],[s[0],`${s[2]}`,`${s[3]}`,'?'],[s[1],`${s[2]}`,`${s[3]}`,'؟'],['Start','End'],['أول','ثان'],[s[2],s[3]],[0,4],[0,1200],['10^x'],[[1,10],[2,100]]]
  );

  const q2 = mkQ('lipid-tails', `
adipocyte|خلية دهنية|4|5
myelin|مايلين|2|9
liver drop|قطيرة كبد|6|4
axon wall|غشاء محور|3|8
oil seed|بذرة زيت|8|3
heart lipid|دهن قلبي|5|7
algal sac|كيس طحلب|7|5
skin film|غشاء جلد|9|4`,
    (s)=>`mix holds \\(${s[2]}\\) triglycerides and \\(${s[3]}\\) phospholipids`,
    (s)=>`المزيج يحوي \\(${s[2]}\\) ثلاثية و\\(${s[3]}\\) مفسفرة`,
    'total fatty-acid tails', 'مجموع الذيول الدهنية',
    ['Phospholipids hold 2 acyl tails.','Multiply and sum both lipids.'],['المفسفرة تحوي ذيلين.','اضرب واجمع النوعين.'],
    (s)=>{const v=3*s[2]+2*s[3];return[v,`3*(${s[2]})+2*(${s[3]})`,[2*s[2]+3*s[3],s[2]+s[3],v+4,Math.max(2,v-3)],`Total acyl chains equal \\(3(${s[2]})+2(${s[3]})=${v}\\) tails.`,`مجموع الذيول \\(3(${s[2]})+2(${s[3]})=${v}\\).`,'Triglycerides hold 3 acyl chains.','الدهن الثلاثي يحوي ٣ ذيول.'];},
    (s)=>[`Lipid Tails (${s[0]})`,`ذيول الدهون (${s[1]})`,['Sample','Trig','Phos','Tails'],['عينة','ثلاثية','مفسفرة','ذيول'],[s[0],`${s[2]}`,`${s[3]}`,'?'],[s[1],`${s[2]}`,`${s[3]}`,'؟'],['Trig','Phos'],['ثلاثية','مفسفرة'],[s[2],s[3]],[1,8],[0,40],[`3*x+${2*s[3]}`],[[1,3+2*s[3]],[2,6+2*s[3]]]]
  );

  const q3 = mkQ('dialysis-pct', `
0.4 M sucrose|سكروز خفيف|20|23
0.5 M maltose|مالتوز متوسط|25|30
0.6 M glucose|جلوكوز مركز|40|50
0.8 M lactose|لاكتوز مركز|50|59
0.7 M sucrose|سكروز مركز|20|27
0.3 M fructose|فركتوز خفيف|25|28
0.9 M mannitol|مانيتول مركز|10|14
1.0 M sorbitol|سوربيتول مشبع|50|66`,
    (s)=>`bag swells from \\(${s[2]}\\text{ g}\\) to \\(${s[3]}\\text{ g}\\) in water`,
    (s)=>`انتفخ الكيس من \\(${s[2]}\\) جم إلى \\(${s[3]}\\) جم بالماء`,
    'percent mass gain (\\(\\%\\))', 'نسبة الزيادة بالكتلة (\\(\\%\\))',
    ['Divide gain by initial mass.','Multiply ratio by 100.'],['اقسم الزيادة على الأولى.','اضرب النسبة في مئة.'],
    (s)=>{const v=Math.round(((s[3]-s[2])*100)/s[2]);return[v,`sp.Rational(((${s[3]})-(${s[2]}))*100,${s[2]})`,[s[3]-s[2],Math.round(((s[3]-s[2])*100)/s[3]),v+5,Math.max(2,v-4)],`Percent mass gain equals \\(\\frac{${s[3]}-${s[2]}}{${s[2]}}\\times 100=${v}\\%\\).`,`نسبة الزيادة \\(\\frac{${s[3]}-${s[2]}}{${s[2]}}\\times 100=${v}\\%\\).`,'Subtract start from final mass.','اطرح الأولى من الثانية.'];},
    (s)=>[`Dialysis Mass (${s[0]})`,`كتلة الديلزة (${s[1]})`,['Solute','Start','End','Gain'],['مذاب','أول','نهائي','زيادة'],[s[0],`${s[2]}`,`${s[3]}`,'?'],[s[1],`${s[2]}`,`${s[3]}`,'؟'],['Start','End'],['أول','نهائي'],[s[2],s[3]],[s[2],s[3]+5],[0,35],[`100*(x-${s[2]})/${s[2]}`],[[s[2],0],[s[2]+5,Math.round(500/s[2])]]]
  );

  const q4 = mkQ('osmolarity', `
NaCl bath|حوض صوديوم|2|150|100
CaCl2 bath|حوض كالسيوم|3|120|140
KCl buffer|محلول بوتاسيوم|2|180|90
MgCl2 mix|مزيج مغنيسيوم|3|110|120
saline mix|ملح وسكر|2|200|150
marine mix|ماء بحري|3|100|80
cell wash|غسول خلوي|2|140|120
cytosol sim|محاكي سيتوسول|3|90|130`,
    (s)=>`salt (\\(i=${s[2]}\\)) at \\(${s[3]}\\text{ mM}\\) joins \\(${s[4]}\\text{ mM}\\) glucose`,
    (s)=>`ملح تأينه \\(${s[2]}\\) بتركيز \\(${s[3]}\\) يمتزج مع \\(${s[4]}\\) جلوكوز`,
    'total osmolarity (\\(\\text{mOsm/L}\\))', 'الأسمولارية الكلية',
    ['Glucose stays intact (i = 1).','Sum salt and sugar terms.'],['الجلوكوز لا يتأين بعامل ١.','اجمع الملح والسكر.'],
    (s)=>{const v=s[2]*s[3]+s[4];return[v,`(${s[2]})*(${s[3]})+(${s[4]})`,[s[3]+s[4],s[2]*(s[3]+s[4]),v+50,Math.max(20,v-40)],`Osmolarity totals \\(${s[2]}(${s[3]})+${s[4]}=${v}\\text{ mOsm/L}\\).`,`الأسمولارية الكلية \\(${s[2]}(${s[3]})+${s[4]}=${v}\\).`,'Multiply salt by van t Hoff i.','اضرب الملح في عامل التأين.'];},
    (s)=>[`Osmolarity (${s[0]})`,`الأسمولارية (${s[1]})`,['Bath','Salt','Sugar','Total'],['حوض','ملح','سكر','مجموع'],[s[0],`${s[3]}(${s[2]})`,`${s[4]}`,'?'],[s[1],`${s[3]}(${s[2]})`,`${s[4]}`,'؟'],['Salt','Sugar'],['ملح','سكر'],[s[3],s[4]],[20,140],[0,500],[`${s[2]}*x+${s[4]}`],[[50,s[2]*50+s[4]]]]
  );

  const q5 = mkQ('mix-osm', `
root mix|مزيج جذر|20|200|30|450
leaf mix|مزيج ورقة|10|300|40|500
elodea mix|مزيج إيلوديا|30|100|20|350
yeast mix|مزيج خميرة|40|150|10|450
algal mix|مزيج طحلب|25|240|25|480
cell mix|مزيج خلايا|30|200|70|400
stem mix|مزيج ساق|15|180|45|500
blood mix|مزيج دم|40|300|60|550`,
    (s)=>`\\(${s[2]}\\text{ mL}\\) at \\(${s[3]}\\text{ mOsm/L}\\) joins \\(${s[4]}\\text{ mL}\\) at \\(${s[5]}\\text{ mOsm/L}\\)`,
    (s)=>`امتزج \\(${s[2]}\\) مل بتركيز \\(${s[3]}\\) مع \\(${s[4]}\\) مل بتركيز \\(${s[5]}\\)`,
    'mixture osmolarity (\\(\\text{mOsm/L}\\))', 'أسمولارية المزيج',
    ['Sum total milliosmoles from both baths.','Divide by total volume.'],['اجمع كمية المذاب بالمحلولين.','اقسم على الحجم الكلي.'],
    (s)=>{const v=Math.round((s[2]*s[3]+s[4]*s[5])/(s[2]+s[4]));return[v,`sp.Rational((${s[2]})*(${s[3]})+(${s[4]})*(${s[5]}),(${s[2]})+(${s[4]}))`,[Math.round((s[3]+s[5])/2),s[3]+s[5],v+30,Math.max(20,v-35)],`Weighted mean gives \\(\\frac{${s[2]}(${s[3]})+${s[4]}(${s[5]})}{${s[2]}+${s[4]}}=${v}\\text{ mOsm/L}\\).`,`المتوسط الموزون \\(\\frac{${s[2]}(${s[3]})+${s[4]}(${s[5]})}{${s[2]}+${s[4]}}=${v}\\).`,'Multiply volume by concentration.','اضرب الحجم في التركيز.'];},
    (s)=>[`Mixture (${s[0]})`,`خلط (${s[1]})`,['V1','C1','V2','C2','Mix'],['ح١','ت١','ح٢','ت٢','مزيج'],[`${s[2]}`,`${s[3]}`,`${s[4]}`,`${s[5]}`,'?'],[`${s[2]}`,`${s[3]}`,`${s[4]}`,`${s[5]}`,'؟'],['C1','C2'],['أول','ثان'],[s[3],s[5]],[100,500],[150,450],[`(${s[2]}*${s[3]}+${s[4]}*x)/(${s[2]}+${s[4]})`],[[100,Math.round((s[2]*s[3]+s[4]*100)/(s[2]+s[4]))]]]
  );

  const q6 = mkQ('serial-dil', `
bacteria|بكتيريا|6400|2|3
yeast|خميرة|9000|3|2
dye|صبغة|45000|10|2
sucrose|سكروز|3200|2|4
vesicles|حويصلات|12500|5|2
phage|عاثية|4800|4|2
algae|طحالب|16200|3|3
buffer|منظم|12800|2|5`,
    (s)=>`\\(${s[2]}\\,\\mu\\text{M}\\) undergoes \\(${s[4]}\\) sequential \\(1:${s[3]}\\) dilutions`,
    (s)=>`تركيز \\(${s[2]}\\) يخفف \\(${s[4]}\\) مرات بنسبة \\(1:${s[3]}\\)`,
    'final concentration (\\(\\mu\\text{M}\\))', 'التركيز النهائي',
    ['Divide stock by total factor.','Dilutions compound exponentially.'],['اقسم الأصل على المعامل الكلي.','التخفيف يتضاعف أسياً.'],
    (s)=>{const d=Math.pow(s[3],s[4]),v=Math.round(s[2]/d);return[v,`sp.Rational(${s[2]},(${s[3]})**(${s[4]}))`,[Math.round(s[2]/(s[3]*s[4])),Math.round(s[2]/s[3]),v*s[3],v+150],`Factor \\(${s[3]}^{${s[4]}}=${d}\\); final equals \\(${s[2]}/${d}=${v}\\,\\mu\\text{M}\\).`,`معامل التخفيف \\(${s[3]}^{${s[4]}}=${d}\\)؛ الناتج \\(${v}\\).`,'Raise ratio to step count.','ارفع النسبة لقوة الخطوات.'];},
    (s)=>[`Dilution (${s[0]})`,`تخفيف (${s[1]})`,['Stock','Ratio','Steps','Final'],['أصل','نسبة','خطوات','نهائي'],[`${s[2]}`,`1:${s[3]}`,`${s[4]}`,'?'],[`${s[2]}`,`1:${s[3]}`,`${s[4]}`,'؟'],['Stock/100','Factor'],['أصل÷١٠٠','معامل'],[Math.round(s[2]/100),Math.pow(s[3],s[4])],[1,20],[0,s[2]],[`${s[2]}/x`],[[2,Math.round(s[2]/2)],[4,Math.round(s[2]/4)]]]
  );

  const BD1 = P(`
Nonpolar tails face outward|تتجه الذيول الكارهة للخارج
Ice packs denser than water|الجليد أعلى كثافة من السائل
Peptides snap under mild heat|تنكسر الببتيدات بالدفء اللطيف
Diffusion carries whole proteins|الانتشار يمرر البروتينات الكبيرة
Starch crosses dialysis pores|يعبر النشا مسام الديلزة بحرية
Saturated tails raise cold fluidity|السلاسل المشبعة ترفع السيولة بالبرد
Ribosomes spin before heavy nuclei|تترسب الرايبوسومات قبل الأنوية
Animals build cellulose walls|يبني الحيوان جدراناً سليلوزية
Buffer drops cytosol to pH 2|يدفع المنظم الحموضة إلى ٢
Tight junctions pass heart waves|الوصلات المحكمة تنقل كهرباء القلب`);

  const SH1 = [
    ['Check H-bonding and pH log steps.', 'راجع الروابط الهيدروجينية ومقياس الحموضة.', 'Compare cohesion vs wax polarity.', 'قارن التماسك بقطبية السطح.'],
    ['Check polymer bonds and lipid kinks.', 'افحص روابط البوليمر وانثناء الدهون.', 'Separate primary order from 3D fold.', 'ميّز التسلسل عن الطي الثلاثي.'],
    ['Order organelles by spin density.', 'رتب العضيات حسب كثافة الترسيب.', 'Contrast 70S bacteria vs 80S cytosol.', 'قارن البدائيات بالحقيقيات.'],
    ['Calculate osmolarity i*M and gradients.', 'احسب الأسمولارية وتدرج النقل.', 'Locate 0% isotonic mass intercept.', 'حدد نقطة التعادل الأسموزي.'],
  ];

  const bEasy1 = mkBesp('a2b-ch1', `
Why do drops bead on waxy leaves?|لماذا تتكور القطرات على الأوراق الشمعية؟|H-bonds pull polar water inward|الروابط الهيدروجينية تشد الماء للداخل|Cohesion beats wax adhesion|التماسك أقوى من تلاصق الشمع|0|0,1,3
How does bicarbonate resist acid?|كيف يقاوم البيكربونات حموضة الدم؟|Binds H+ forming carbonic acid|يربط البروتونات مكوناً حمض الكربونيك|Buffer absorbs excess protons|التوازن العكسي يمتص البروتونات|0|8,9,1
In the dialysis table, inside turns blue with iodine while outside stays amber. Why?|في جدول الديلزة، يزرق الداخل باليود ويبقى الخارج عنبرياً. ما السبب؟|Small iodine entered; starch stayed|دخل اليود الصغير وحُجز النشا الكبير|Pores pass iodine yet hold starch|المسام تمرر اليود وتحجز النشا|3|4,3,7
In the pH bar chart, which fluid holds 100x more H+ than pH 7?|في مخطط الأعمدة، أي سائل يحوي بروتونات أكثر بمئة مرة من ٧؟|Coffee at pH 5 (two units down)|القهوة عند ٥ (أقل بوحدتين)|Two pH units equal 10^2 fold gain|فارق وحدتين يساوي مئة ضعف|0|8,1,9
Why do phospholipids form bilayers?|لماذا تنتظم الدهون المفسفرة بطبقتين بالماء؟|Polar heads face water; tails hide|الرؤوس تواجه الماء والذيول تختبئ بالداخل|Amphipathic shape shields tails|العزل يحمي الذيول الكارهة للماء|1|0,5,3
Which bond links amino acids?|أي رابطة تصل الأحماض الأمينية بالسلسلة؟|Peptide bonds via dehydration|روابط ببتيدية بتفاعل التكثيف|Monomers link releasing H2O|تترابط المونومرات مع تحرير الماء|1|2,4,7
Why do animal cells lack cellulose?|لماذا تخلو خلايا الحيوان من جدر السيليلوز؟|Animals use flexible collagen matrix|يعتمد الحيوان على الكولاجين المرن|Cellulose walls belong to plants|جدار السيليلوز خاص بالنبات والطحالب|2|7,6,3
Which scope resolves 2-nm ribosomes?|أي مجهر يميز الرايبوسومات بدقة نانومترية؟|Transmission electron microscope|المجهر الإلكتروني النافذ|Short electron waves yield detail|قصر موجة الإلكترون يكشف التفاصيل|2|6,7,9
On the potato curve in the graph, where is cell molarity?|في منحنى البطاطس بالرسم البياني، أين يقع تركيز الخلية؟|At 0% mass-change intercept (0.5 M)|عند تقاطع الصفر الأسموزي (٠.٥ مولار)|Zero net flux marks isotonic balance|توقف التغير يثبت التعادل الأسموزي|3|4,8,3
Why does sweating cool hot skin?|لماذا يبرّد التعرق الجلد في الحر؟|Vaporization breaks H-bonds using heat|التبخر يمتص الحرارة لكسر الروابط|Hottest water escapes as vapor|تتحرر الجزيئات الأسخن كبخار|0|1,8,5`,
    BD1, SH1, {
      2: ['t', 'Dialysis Iodine Table', 'جدول اختبار اليود', ['Zone', 'Color'], ['الموضع', 'اللون'], [['Inside (Starch)', 'Blue-Black'], ['Outside (Iodine)', 'Amber']], [['داخل الكيس', 'أزرق داكن'], ['الخارج', 'عنبري']]],
      3: ['b', 'Fluid pH Bars', 'حموضة السوائل', ['Coffee pH 5', 'Water pH 7', 'Blood pH 7.4'], ['قهوة ٥', 'ماء ٧', 'دم ٧.٤'], [5, 7, 7.4]],
      8: ['g', 'Potato Osmosis Curve', 'منحنى أسموزية البطاطس', [0, 1], [-15, 15], ['15-30*x'], [[0, 15], [0.5, 0], [1, -15]]],
    }
  );

  const bMed1 = mkBesp('a2b-ch1', `
Which organelle pellets first at 1,000 g?|أي عضية تترسب أولاً بالطرد المنخفض؟|Dense cell nuclei carrying chromatin|الأنوية الكثيفة الحاملة للكروموسومات|Largest structures spin down first|الأكبر كثافة يترسب بأدنى سرعة|2|6,7,9
Why is lysosome lumen held at pH 4.8?|لماذا يحافظ الليسوسوم على حموضة ٤.٨؟|Acid hydrolases deactivate if leaked|تخمد إنزيماته إن تسربت للسيتوسول المتعادل|Neutral cytosol prevents self-digestion|تعادل السيتوسول يمنع الهضم الذاتي|2|8,6,2
Why do cis-unsaturated tails boost fluidity?|لماذا ترفع الذيول غير المشبعة السيولة بالبرد؟|Double-bond kinks prevent tight packing|الانثناءات تمنع تراص الذيول وتجمدها|Spacing keeps bilayers fluid cold|التباعد يحفظ مرونة الغشاء بالبرد|1|5,0,3
In the Venn diagram, what fits Prokaryote-only?|في مخطط فن، ما يخص بدائيات النوى فقط؟|Circular nucleoid DNA with 70S ribosomes|مادة وراثية حلقية مع رايبوسومات ٧٠|Lacks nuclear envelope and 80S|تخلو من الغلاف النووي وتختلف رايبوسوماتها|2|7,6,9
Why does 0.3 M NaCl shrink 0.5 M cells?|لماذا ينكمش نسيج ٠.٥ مولار في ملح ٠.٣ مولار؟|NaCl gives 0.6 osmol/L, hypertonic|تأين الملح يعطي ٠.٦ فيسحب الماء للخارج|Ion dissociation doubles osmotic pull|تفكك الملح يضاعف السحب الأسموزي|3|4,3,8
Which junction couples cardiac waves?|أي وصلة تمرر كهرباء عضلة القلب؟|Gap junctions via connexon pores|الوصلات الفجوية بقنواتها الأيونية|Ions flow between adjacent cells|تمر الأيونات مباشرة بين الخلايا|2|9,7,3
How does mutating serine to valine hurt enzymes?|كيف يعطل تبديل السيرين بالفالين نشاط الإنزيم؟|Disrupts polar H-bonds in active site|يكسر الروابط الهيدروجينية بالموقع النشط|Nonpolar R-group blocks substrate fit|فقد القطبية يفسد ارتباط الركيزة|1|2,3,5
In the two-way bath table, why do RBCs burst while onion holds?|في جدول الحمام الثنائي، لماذا تنفجر كريات الدم وتصمد خلايا البصل؟|Cellulose walls build opposing turgor|جدار السليلوز يولد ضغط امتلاء معاكساً|Wall pressure stops excess influx|الضغط الجداري يوازن دخول الماء|3|7,4,3
Why do 70S drugs spare human cytosol?|لماذا تسلم رايبوسومات الإنسان من مضادات البكتيريا؟|Human cytosol uses larger 80S ribosomes|يستخدم الإنسان رايبوسومات ٨٠ المختلفة|Selective binding spares host protein|الاختلاف التركيبي يحمي بناء البروتين|2|6,7,8`,
    BD1, SH1, {
      3: ['v', 'Prokaryote vs Eukaryote', 'البدائيات مقابل الحقيقيات', 'Prokaryote', 'بدائية', 'Eukaryote', 'حقيقية', 3, 5, 4, 0],
      7: ['w', 'Pure Water Bath Table', 'جدول الاستجابة بالماء', 'Cell', 'الخلية', ['RBC', 'Onion'], ['دم', 'بصل'], ['Saline', 'Water'], ['ملحي', 'ماء'], [['Intact', 'Bursts'], ['Flaccid', 'Turgid']], [['سليمة', 'تنفجر'], ['رخوة', 'ممتلئة']]],
    }
  );

  const bHard1 = mkBesp('a2b-ch1', `
In the two-way pump table, blocking Na+/K+ stops glucose symport. Why?|في جدول المضخة الثنائي، تعطيل مضخة الصوديوم يوقف دخول الجلوكوز. لماذا؟|Collapses inward Na+ gradient|ينهار تدرج الصوديوم المشغل للناقل المرافق|Secondary symport needs Na+ gradient|النقل الثانوي يعتمد على منحدر الصوديوم|3|9,3,8
Why does cholesterol buffer 0 C and 45 C?|لماذا يثبت الكوليسترول الغشاء في البرد والحر؟|Buffers fluidity bidirectionally|ينظم السيولة ثنائياً في البرد والحر|Blocks cold pack and heat drift|يمنع التصلب بالبرد والتميع بالحر|1|5,0,2
Why does facilitated transport reach Vmax?|لماذا يبلغ النقل الميسر حداً أقصى لا يتجاوزه؟|Finite carrier sites become saturated|تتشبع البروتينات الناقلة المحدودة العدد|All carriers operate at capacity|امتلاء المواقع يقيد سرعة العبور|3|3,4,9
Deleting signal peptide traps insulin where?|حذف الببتيد الإشاري يحبس الأنسولين أين بالخلية؟|Free in cytosol without ER docking|طليقاً بالسيتوسول دون التحام بالشبكة|Ribosome never docks onto Rough ER|غياب الإشارة يمنع دخول مسار الإفراز|2|6,7,8
How do chaperonins prevent protein clumping?|كيف تمنع الشابيرونينات تكتل البروتينات الحديثة؟|Provide sheltered folding barrels|توفر حجرة معزولة تحمي الأجزاء الكارهة|Chamber guides proper 3D fold|البيئة الواقية تضمن الطي الثلاثي السليم|1|2,5,6
Why do cows digest cellulose unlike humans?|لماذا تهضم الأبقار السليلوز بعكس الإنسان؟|Rumen microbes supply cellulase|بكتيريا الكرش تفرز إنزيم السيليوليز|Human amylase cleaves starch only|إنزيمات الإنسان تهضم النشا فقط|1|4,2,7
Why does missing M6P cause I-cell waste?|لماذا يسبب غياب وسم الليسوسوم تراكم الفضلات؟|Hydrolases secrete outside cell|تتسرب الإنزيمات الهاضمة للخارج دون هضم|Untagged enzymes exit via secretion|غياب الوسم يخرج الإنزيمات من الخلية|2|8,9,6
How do arctic fish stay fluid at 0 C?|كيف تحفظ أسماك القطب مرونة أغشيتها عند الصفر؟|Enrich short polyunsaturated chains|تزيد الأحماض غير المشبعة والقصيرة بالدهون|Double bonds lower freezing point|كثرة الروابط المزدوجة تمنع التصلب|1|5,0,1
Why do aquaporins block H3O+ protons?|لماذا تمرر الأكوابورينات الماء وتمنع الهيدرونيوم؟|Positive pore residues repel ions|الشحنات الموجبة بالقناة تطرد الأيونات الموجبة|Protects membrane proton gradients|تحفظ تدرج الحموضة والجهد عبر الغشاء|3|8,9,4`,
    BD1, SH1, {
      0: ['w', 'Glucose Symport Table', 'جدول النقل المرافق', 'ATPase', 'المضخة', ['Active', 'Blocked'], ['نشطة', 'معطلة'], ['Na+', 'Glucose'], ['صوديوم', 'جلوكوز'], [['High', 'Active'], ['Zero', 'Halted']], [['قوي', 'نشط'], ['منهار', 'متوقف']]],
    }
  );

  const CAT1 = P('Water Chemistry|كيمياء الماء\nMacromolecules|الجزيئات الكبيرة\nCell Structure|بنية الخلية\nMembrane Transport|النقل الغشائي\nLab Assays|الفحوص المخبرية');
  const CMP1 = P('Cytosol|السيتوسول\nBilayer|الغشاء\nEndomembrane|الشبكة الداخلية\nPlant Cell|الخلية النباتية\nBacteria|البكتيريا\nLab Assay|المختبر');
  const CD1 = P(`
Cuts cellulose walls in mitosis|يقطع السيليلوز عند الانقسام
Builds ATP on cristae rotors|ينتج الطاقة بأعراف الميتوكندريا
Replicates viral RNA in Golgi|يضاعف الفيروسات في جولجي
Stores starch in potato tubers|يخزن النشا في الدرنات
Pumps water via ATP aquaporins|يضخ الماء باستهلاك الطاقة
Fixes carbon inside leaf stroma|يثبت الكربون داخل اللحمة
Builds chitin in animal epidermis|يبني الكايتين بجلد الحيوان
Turns triglycerides to amino acids|يحول الدهون لأحماض أمينية
Breaks peptides inside dry seeds|يكسر الببتيد بالبذور الجافة
Blocks oxygen crossing alveoli|يمنع عبور الأكسجين بالرئة`);

  const cEasy1 = mkCat('a2b-ch1', 'e', `
Cohesion|تماسك الماء|Pulls xylem sap upward|يرفع ماء الخشب للأعلى|water H-bonds link|روابطه هيدروجينية|0|3|0,4,9
Adhesion|تلاصق الماء|Clings water to polar walls|يثبت الماء بجدران الخشب|polar wall attraction|ينجذب للسليلوز القطبي|0|3|1,6,8
Surface Tension|التوتر السطحي|Supports pond insects|يحمل الحشرات على الماء|surface H-bonds resist|روابطه السطحية متماسكة|0|0|2,5,7
Specific Heat|الحرارة النوعية|Buffers cell temperature|يثبت حرارة الخلية والماء|H-bonds absorb heat|روابطه تمتص الحرارة|0|0|3,7,9
Ice Buoyancy|طفو الجليد|Insulates lakes below ice|يعزل الحياة تحت الجليد|open crystal density|كثافته تنخفض بالتبلور|0|0|1,4,8
Water Solvent|المذيب العام|Dissolves polar solutes|يذيب الأملاح والسكريات|hydration shells form|يحيط بالأيونات بأغلفة|0|0|5,6,9
Hydrophobic Fold|التنافر الدهني|Drives bilayer assembly|يدفع تجمع الطبقات الدهنية|water excludes tails|الماء يطرد الذيول الدهنية|0|1|0,3,7
Blood Buffer|منظم البيكربونات|Stabilizes blood pH 7.4|يثبت حموضة الدم عند ٧.٤|weak acid-base pair|يستقبل البروتونات عكسياً|0|0|2,8,9
Glucose Fuel|وقود الجلوكوز|Fuels cytosolic glycolysis|يمد السيتوسول بطاقة سريعة|hexose enters fast|يدخل التحلل السكري سريعاً|1|0|1,5,7
Glycogen|الجلايكوجين|Stores liver glucose|يخزن الجلوكوز بالكبد|branched alpha chains|سلاسله المتفرعة سريعة التحرر|1|0|3,6,8
Amylose|نشا الأميلوز|Stores plant plastid starch|يخزن سكر النبات بالبلاستيدات|stains blue with iodine|يتلون بالأزرق مع اليود|1|3|0,4,9
Cellulose|السيليلوز|Builds rigid plant walls|يبني جدران الخلايا النباتية|beta chains pack tight|سلاسل بيتا متراصة بصلابة|1|3|2,7,8
Chitin|الكايتين|Builds fungal walls|يبني جدر الفطريات والحشرات|amino-sugar polymer|سكر نيتروجيني يقاوم التحلل|1|5|1,5,9
Triglyceride|الدهن الثلاثي|Stores dense fat energy|يخزن طاقة وعزلاً حرارياً|three fatty tails|يحوي ثلاثة ذيول دهنية|1|0|0,6,8
Phospholipid|الدهن المفسفر|Forms selective bilayers|يكون أغشية مزدوجة انتقائية|polar head two tails|رأس قطبي وذيلان دهنيان|1|1|3,5,7
Steroid Ring|الحلقة الستيرويدية|Builds cholesterol hormones|يكون الكوليسترول والهرمونات|four fused rings|يحوي أربع حلقات ملتحمة|1|1|2,8,9
Peptide Chain|السلسلة الببتيدية|Encodes primary sequence|تحفظ التسلسل الأولي للبروتين|covalent peptide links|روابطه الببتيدية تصل الأحماض|1|0|4,7,8
Alpha Helix|اللولب ألفا|Coils peptide backbone|يلف السلسلة بروابط هيدروجينية|regular H-bonding|روابطه منتظمة بالعمود الفقري|1|0|0,6,9
Nucleolus|النوية|Assembles ribosomal units|تجمع وحدات الرايبوسوم بالنواة|transcribes rRNA|تنسخ الحمض الرايبوسومي بكثافة|2|2|1,5,7
Nuclear Envelope|الغلاف النووي|Separates transcription|يفصل النسخ عن السيتوسول|double pored envelope|غشاء مزدوج مثقب ببوابات|2|2|3,7,9
Rough ER|الشبكة الخشنة|Translates secretory cargo|تترجم البروتينات المفرزة|bound ribosomes|مرصعة بالرايبوسومات خارجياً|2|2|0,4,8
Smooth ER|الشبكة الملساء|Synthesizes lipids detoxifies|تصنع الدهون وتزيل السموم|lacks ribosomes|خالية من الرايبوسوم بالكبد|2|2|2,6,9
Golgi Stack|أكياس جولجي|Sorts and ships vesicles|تفرز وتغلف الحويصلات|cis-trans polarity|تدرجها القطبي يشحن الحويصلات|2|2|1,8,7
Lysosome|الليسوسوم|Digests cell waste by acid|يهضم العضيات بالحمض|acid hydrolases|إنزيماته الهاضمة وسطها حمضي|2|2|3,5,9
Peroxisome|البيروكسيسوم|Detoxifies H2O2 via catalase|يفكك الماء الأكسجيني بالكاتاليز|oxidizes fatty chains|يؤكسد الدهون وينقي السموم|2|0|0,7,8
Central Vacuole|الفجوة المركزية|Maintains plant turgor|تحفظ ضغط الامتلاء النباتي|tonoplast presses wall|تضغط على الجدار الخلوي|2|3|4,6,7
Contractile Vacuole|الفجوة المنقبضة|Expels freshwater excess|تطرد الماء الزائد بالطلائعيات|rhythmic pulsing|نبضها يمنع انفجار الخلية|2|0|1,8,9
Cholesterol|الكوليسترول|Buffers bilayer fluidity|ينظم سيولة الغشاء مع الحرارة|sits between tails|ينغرس بين ذيول الدهون|1|1|2,5,8`, CAT1, CMP1, CD1);

  const cMed1 = mkCat('a2b-ch1', 'm', `
Nucleoid|النوويد|Houses circular bacterial DNA|يحوي الكروموسوم الحلقي البكتيري|naked cytosolic DNA|جينومه بدائي بلا غلاف|2|4|0,5,9
Murein Wall|الببتيدوجلايكان|Shields bacteria from lysis|يحمي البكتيريا من الانفجار|penicillin target|البنسلين يثبط بناء الشبكة|2|4|2,7,8
Flagellum Motor|السوط البكتيري|Rotates via proton motors|يدور بمحرك تدفق البروتونات|rotary protein shaft|محوره دوار للحركة|2|4|1,6,7
Cilia Axoneme|الهدب الحقيقي|Beats mucus via 9+2 tubules|يحرك المخاط بأنيبيبات ٩ زائد ٢|dynein bends doublets|الداينين يثني الأنيبيبات|2|0|3,8,9
Mitotic Spindle|المغزل الدقيق|Separates chromosomes|يفصل الكروموسومات بالانقسام|centrosome tubulin|ينطلق من الجسم المركزي|2|0|0,4,8
Actin Ring|حلقة الأكتين|Pinches cleavage furrow|يخصر السيتوبلازم بالحيوان|myosin contraction|خيوطه تنقبض بالميوسين|2|0|2,5,9
Keratin Cable|خيوط الكيراتين|Resists skin shear stress|تقاوم شد الجلد الميكانيكي|intermediate filament|أليافها متوسطة ثابتة البنية|2|0|1,7,8
Dialysis Bag|كيس الديلزة|Retains starch passing water|يحجز النشا ويمرر الماء|selective pores|مسامه تفصل بالحجم|4|5|3,6,7
Isotonic Bath|المحلول المتعادل|Gives zero net volume shift|يبقي الحجم ثابتاً بلا تغير|equal osmolarity|تساوي الأسمولارية يوقف الصافي|3|5|0,8,9
Plasmolysis|البلزمة|Shrinks membrane off wall|يسحب الغشاء عن الجدار النباتي|hypertonic water loss|فقد الماء يسقط الامتلاء|3|3|1,4,8
Hemolysis|التحلل الأسموزي|Bursts wall-less RBCs|يفجر كريات الدم بالماء النقي|hypotonic water rush|اندفاع الماء يمزق الغشاء|3|0|2,5,7
Aquaporin|الأكوابورين|Speeds passive water flow|يعجّل عبور الماء الأسموزي|kidney water pore|قناته مائية تغزر بالكلية|3|1|0,7,9
Simple Diffusion|الانتشار البسيط|Moves nonpolar gases downhill|ينقل الغازات مع التدرج|no channels needed|يعبر الدهون دون قنوات|3|1|3,6,8
Carrier Uniport|الناقل الميسر|Transports glucose until Vmax|ينقل الجلوكوز سلبياً للتشبع|saturates without ATP|يتشبع عند امتلاء المواقع|3|1|1,4,9
Sodium Pump|مضخة الصوديوم|Exports 3 Na+ per 2 K+|تخرج ٣ صوديوم وتدخل ٢ بوتاسيوم|maintains polarity|تحفظ فرق الجهد الغشائي|3|1|2,8,7
Proton Symport|الناقل المشترك|Imports sucrose via H+ flow|يدخل السكروز بعودة البروتونات|secondary active load|نقله ثانوي نشط باللحاء|3|3|0,5,9
Clathrin Pit|الحفرة المغلفة|Imports LDL via receptors|يدخل الكوليسترول بمستقبلات نوعية|coated receptor pit|بلعمة موجهة بالمستقبل|3|1|3,7,8
Phagosome|البلعمة الصلبة|Engulfs whole bacteria|يبتلع الميكروبات كاملة للداخل|actin pseudopods|أقدامه الكاذبة تطوق الميكروب|3|0|1,6,9
Pinocytosis|الشرب الخلوي|Gulps extracellular fluid|يدخل السائل الخارجي عشوائياً|bulk fluid uptake|إدخاله سائل غير انتقائي|3|0|2,4,7
Exocytosis|الإخراج الخلوي|Exports via vesicle fusion|يفرز الحويصلات باندماج الغشاء|expands surface area|تندمج الحويصلة بالغشاء البلازمي|3|2|0,8,9
Tight Junction|الوصلة المحكمة|Seals epithelium against leaks|تمنع تسرب السوائل بين الخلايا|zipped gut barrier|حاجزها المحكم يبطن الأمعاء|2|1|3,5,8
Desmosome|الديسموزوم|Anchors against mechanical tear|يثبت الخلايا ضد الشد الميكانيكي|keratin spot welds|نقاط لحامه بالكيراتين|2|1|1,7,9
Plasmodesmata|الروابط البلازمية|Links plant cytoplasm|تصل سيتوبلازم النبات عبر الجدر|passes ions and sugar|قنواته تمرر السكر والإشارات|2|3|2,6,7
Biuret Test|كاشف بيوريت|Stains peptide bonds violet|يلوّن الروابط الببتيدية بالبنفسجي|copper binds peptides|النحاس يكشف السلاسل البروتينية|4|5|0,4,8
Benedict Test|اختبار بندكت|Detects reducing sugars hot|يكشف السكريات المختزلة بالتسخين|brick red precipitate|يتحول للأحمر الطوبي مع الجلوكوز|4|5|3,7,9
Sudan Stain|صبغة سودان|Dyes triglycerides bright red|تصبغ الدهون الثلاثية بالأحمر|hydrophobic oil dye|صبغته تذوب بالقطيرات الدهنية|4|5|1,5,8
Centrifuge Spin|الطرد التفاضلي|Pellets nuclei before smaller|يرسّب الأنوية قبل العضيات الأصغر|separates by density|السرعة المتدرجة تفصل بالكثافة|4|5|2,6,7
Phase Scope|تباين الطور|Images live unstained cells|يصور الخلايا الحية دون صبغ|refractive contrast|يحول فروق الانكسار لتباين|4|5|0,8,9`, CAT1, CMP1, CD1);

  const cHard1 = mkCat('a2b-ch1', 'h', `
van t Hoff i|عامل التأين|Doubles NaCl osmolarity|يضاعف قوة الملح أسموزياً|salt splits into ions|تفكك الملح يضاعف الجسيمات|3|5|0,5,9
Turgor Balance|توازن الامتلاء|Stops inflow at equilibrium|يوقف دخول الماء بتساوي الضغطين|water potential hits zero|مجموع الجهدين يبلغ صفراً|3|3|2,7,8
Solute Pull|جهد المذاب|Lowers water potential|يزيد سالبية الجهد بالمذاب|solutes bind free water|المذاب يخفض طاقة الماء الحرة|3|3|1,4,7
Lipid Rafts|الطوافات الدهنية|Clusters signaling kinases|تجمع مستقبلات الإشارة بالغشاء|cholesterol patches|الكوليسترول يرص الدهون المشبعة|2|1|3,6,9
Flippase Guard|عدم التماثل|Keeps sugars strictly external|يحفظ السكريات على السطح الخارجي|stops random flipping|يمنع انقلاب الدهون عشوائياً|2|1|0,8,7
Homeoviscous Shift|التكيف اللزوجي|Enriches cis bonds in cold|يزيد الروابط المزدوجة بالبرد|keeps bilayers fluid|يحفظ مرونة أغشية القطب|1|1|2,5,8
Trans Packing|تراص المتحولة|Stiffens bilayers like saturated|يصلب الغشاء كالدهون المشبعة|straight chains pack|السلاسل المستقيمة تتراص بإحكام|1|1|1,7,9
SRP Arrest|توقف الإشارة|Docks ribosomes onto Rough ER|يلحم الرايبوسوم بالشبكة الخشنة|reads hydrophobic tag|يتعرف وسم التوجيه الطرفي|2|2|3,4,7
KDEL Tag|إشارة الاسترجاع|Returns ER chaperones|يعيد بروتينات الشبكة من جولجي|keeps tools in ER|يحفظ إنزيمات الطي بالشبكة|2|2|0,6,8
M6P Tag|وسم الليسوسوم|Routes hydrolases to lysosomes|يوجه الإنزيمات لليسوسوم|missing tag leaks out|غيابه يسرّب الإنزيمات للدم|2|2|2,8,9
Proteasome|البروتيزوم|Degrades ubiquitin proteins|يفكك البروتينات باليوبيكويتين|recycles cyclins|ينظم الدورة بتدمير السايكلين|2|0|1,5,7
Autophagy|الالتهام الذاتي|Recycles worn mitochondria|يعيد تدوير الميتوكندريا الهرمة|fuses with lysosome|حويصلته تندمج بالليسوسوم|2|2|3,7,8
Chaperonin|الشابيرونين|Shields folding peptides|يحمي السلاسل من التكتل|isolated folding cage|حجرته تعزل الطي السليم|1|0|0,4,9
Renaturation|استعادة الطي|Sequence encodes 3D fold|يثبت احتواء التسلسل للطي|returns post urea wash|يعود النشاط بزوال اليوريا|1|5|2,6,7
Disulfide Link|الجسر الكبريتي|Locks tertiary folds|يثبت الطي الثلاثي تساهمياً|links cysteine residues|يربط وحدات السيستئين المتباعدة|1|0|1,8,9
Quaternary Shift|التعاون الرباعي|Coordinates O2 binding|ينسق ربط الأكسجين بين السلاسل|four globin subunits|أربع وحدات تتعاون بالارتباط|1|0|3,5,8
Kinesin|الكينيسين|Walks cargo toward plus edge|ينقل الحويصلات للطرف الموجب|microtubule rail walk|يسير على الأنيبيبات للخارج|2|0|0,7,9
Dynein|الداينين|Pulls cargo to centrosome|يسحب الحويصلات للجسم المركزي|bends cilia doublets|يحني أيضاً الأهداب المتحركة|2|0|2,4,8
Lamin Mesh|شبكة اللامين|Supports inner nuclear wall|تدعم الغلاف النووي داخلياً|nuclear intermediate fiber|خيوطه تحفظ قوام النواة|2|2|1,6,7
Nuclear Pore|الثقب النووي|Gates mRNA nuclear export|ينظم خروج الرسول للسيتوسول|octagonal envelope gate|سلته الثمانية تعبر النواة|2|2|3,8,9
Primary Cilium|الهدب الحسي|Senses kidney fluid flow|يستشعر التدفق بأنابيب الكلية|solitary 9+0 antenna|هوائيه مفرد بلا زوج مركزي|2|0|0,5,8
Glyoxysome|الجليوكسيسوم|Turns seed oil to sucrose|يحول دهون البذور لسكروز|fuels early germination|يغذي البادرة قبل الاخضرار|2|3|2,7,9
Valinomycin|الفالينومايسين|Collapses voltage via K+ leak|يبدد الجهد بتهريب البوتاسيوم|lipid ring carrier|حامله الدهني يتجاوز البوابات|3|1|1,4,7
Ouabain Drug|سم الأوابين|Halts Na+/K+ and symport|يوقف المضخة والنقل المرافق|blocks outer K+ site|يسد موقع البوتاسيوم خارجياً|3|1|3,6,8
FRAP Assay|استعادة الفلورة|Measures lipid diffusion rate|يقيس سرعة انتشار الدهون|laser spot recovers|البقعة تستعيد إضاءتها حية|4|5|0,8,9
Freeze-Fracture|التجميد والكسر|Exposes integral proteins|يشطر الغشاء كاشفاً البروتينات|splits lipid midplane|يفصل المنتصف الكاره للماء|4|1|2,5,7
Endosome Hub|الإندوسوم|Frees receptors for reuse|يفصل المستقبلات لإعادتها للغشاء|mild acid uncoupling|حموضته تفك ارتباط الأجسام|2|2|1,7,8
SNARE Zipper|معقد الالتحام|Fuses vesicles onto membrane|يدمج الحويصلات بالغشاء|coiled exocytosis helices|تنفذ الإخراج الخلوي المنظم|2|2|3,4,9`, CAT1, CMP1, CD1);

  return assembleChapter160(ACT2BIO_DOMAINS, 'act2bio-biochemistry-cells', {
    qEasy: [...q1, ...q2], qMed: [...q3, ...q4], qHard: [...q5, ...q6],
    bEasy: bEasy1, bMed: bMed1, bHard: bHard1,
    cEasy: cEasy1, cMed: cMed1, cHard: cHard1,
  }, 1);
}

function buildAct2BioCh2() {
  const q1 = mkQ('calvin-atp', `
spinach|سبانخ|2
wheat|قمح|3
elodea|إيلوديا|4
maize|ذرة|5
algae|طحلب|6
oak leaf|ورقة بلوط|7
pea disc|قرص بازلاء|8
moss|حزاز|10`,
    (s)=>`Calvin cycle exports \\(${s[2]}\\) net \\(\\text{G3P}\\) at \\(9\\text{ ATP}\\) per \\(\\text{G3P}\\)`,
    (s)=>`تنتج حلقة كالفن \\(${s[2]}\\) سكر \\(\\text{G3P}\\) بتكلفة \\(9\\text{ ATP}\\) لكل جزيء`,
    'total \\(\\text{ATP}\\) consumed', 'إجمالي \\(\\text{ATP}\\) المستهلك',
    ['Multiply G3P count by 9.','Avoid confusing NADPH with ATP.'],['اضرب السكريات في ٩.','لا تخلط الطاقة بالنواقل.'],
    (s)=>{const v=9*s[2];return[v,`9*(${s[2]})`,[6*s[2],3*s[2],15*s[2],v+9],`Calvin cycle spends \\(9\\times ${s[2]}=${v}\\text{ ATP}\\) total.`,`حلقة كالفن تستهلك \\(9\\times ${s[2]}=${v}\\text{ ATP}\\).`,'Recall 9 ATP per net G3P.','الجزيء الواحد يكلف ٩ طاقة.'];},
    (s)=>[`Calvin ATP (${s[0]})`,`طاقة كالفن (${s[1]})`,['Tissue','G3P','ATP/G3P','Total'],['نسيج','سكر','طاقة','مجموع'],[s[0],`${s[2]}`,'9','?'],[s[1],`${s[2]}`,'9','؟'],['G3P','CO2'],['السكر','الكربون'],[s[2],3*s[2]],[1,10],[0,95],['9*x'],[[1,9],[2,18]]]
  );

  const q2 = mkQ('krebs-carriers', `
yeast|خميرة|3
myocyte|عضلة|4
neuron|عصبون|5
liver|كبد|6
root|جذر|7
heart|قلب|8
kidney|كلية|9
muscle|ليف عضلي|12`,
    (s)=>`\\(${s[2]}\\) glucose units yield \\(6\\text{ NADH}+2\\text{ FADH}_2\\) each in Krebs`,
    (s)=>`\\(${s[2]}\\) جلوكوز تعطي \\(6\\text{ NADH}\\) و\\(2\\text{ FADH}_2\\) لكل جزيء بكريبس`,
    'total reduced Krebs carriers', 'مجموع النواقل المختزلة بكريبس',
    ['Multiply 8 carriers by glucose count.','One glucose drives 2 Krebs turns.'],['اضرب ٨ في الجلوكوز.','الجلوكوز يشغل دورتين.'],
    (s)=>{const v=8*s[2];return[v,`8*(${s[2]})`,[6*s[2],4*s[2],2*s[2],v+8],`Krebs yields \\(8\\times ${s[2]}=${v}\\) reduced coenzymes.`,`حلقة كريبس تنتج \\(8\\times ${s[2]}=${v}\\) ناقلاً مختزلاً.`,'Sum 6 NADH + 2 FADH2 per glucose.','اجمع ٦ و٢ لكل جلوكوز.'];},
    (s)=>[`Krebs Carriers (${s[0]})`,`نواقل كريبس (${s[1]})`,['Cell','Gluc','Per Gluc','Total'],['خلية','جلوكوز','نواقل','مجموع'],[s[0],`${s[2]}`,'8','?'],[s[1],`${s[2]}`,'8','؟'],['Glucose','Acetyl'],['جلوكوز','أسيتيل'],[s[2],2*s[2]],[1,10],[0,85],['8*x'],[[1,8],[2,16]]]
  );

  const q3 = mkQ('mm-vel', `
catalase|كاتاليز|80|4|4
amylase|أميلاز|100|5|15
lactase|لاكتاز|90|6|12
invertase|إنفيرتيز|120|3|9
urease|يورياز|60|2|6
pepsin|بيبسين|150|10|20
lipase|ليبيز|140|6|8
trypsin|تربسين|160|5|15`,
    (s)=>`\\(V_{\\max}=${s[2]}\\), \\(K_m=${s[3]}\\text{ mM}\\), and \\([S]=${s[4]}\\text{ mM}\\)`,
    (s)=>`القصوى \\(${s[2]}\\) والثابت \\(${s[3]}\\) والركيزة \\(${s[4]}\\) ملليمولار`,
    'initial velocity (\\(\\mu\\text{mol/min}\\))', 'السرعة الابتدائية',
    ['Compute [S] / (Km + [S]).','Multiply fraction by Vmax.'],['اقسم الركيزة على مجموعها مع الثابت.','اضرب في السرعة القصوى.'],
    (s)=>{const v=Math.round((s[2]*s[4])/(s[3]+s[4]));return[v,`sp.Rational((${s[2]})*(${s[4]}),(${s[3]})+(${s[4]}))`,[Math.round(s[2]/2),Math.round((s[2]*s[4])/s[3]),v+15,Math.max(5,v-15)],`Velocity equals \\(\\frac{${s[2]}\\times ${s[4]}}{${s[3]}+${s[4]}}=${v}\\,\\mu\\text{mol/min}\\).`,`السرعة الابتدائية \\(\\frac{${s[2]}\\times ${s[4]}}{${s[3]}+${s[4]}}=${v}\\).`,'Apply V = Vmax*[S]/(Km+[S]).','طبق معادلة ميكايليس.'];},
    (s)=>[`Kinetics (${s[0]})`,`حركية (${s[1]})`,['Enzyme','Vmax','Km','[S]','V0'],['إنزيم','قصوى','ثابت','ركيزة','سرعة'],[s[0],`${s[2]}`,`${s[3]}`,`${s[4]}`,'?'],[s[1],`${s[2]}`,`${s[3]}`,`${s[4]}`,'؟'],['Km','[S]'],['ثابت','ركيزة'],[s[3],s[4]],[0,25],[0,160],[`${s[2]}*x/(x+${s[3]})`],[[s[3],Math.round(s[2]/2)]]]
  );

  const q4 = mkQ('resp-rate', `
mung beans|ماش|420|60|12
peas|بازلاء|540|60|12
wheat|قمح|430|80|14
lentils|عدس|620|120|10
barley|شعير|470|50|12
corn|ذرة|800|80|16
beans|فاصوليا|1050|150|15
oats|شوفان|380|60|16`,
    (s)=>`\\(\\text{KOH}\\) tube drops \\(${s[2]}\\,\\mu\\text{L}\\) in \\(${s[4]}\\text{ min}\\) while bead control drifts \\(${s[3]}\\,\\mu\\text{L}\\)`,
    (s)=>`تراجعت القراءة \\(${s[2]}\\) في \\(${s[4]}\\) دقيقة وانحرف الخرز \\(${s[3]}\\) ميكرولتر`,
    'corrected \\(\\text{O}_2\\) rate (\\(\\mu\\text{L/min}\\))', 'معدل الأكسجين المصحح',
    ['Divide corrected drop by minutes.','KOH absorbs respired CO2.'],['اقسم الصافي على الدقائق.','القلوي يمتص ثاني أكسيد الكربون.'],
    (s)=>{const v=Math.round((s[2]-s[3])/s[4]);return[v,`sp.Rational((${s[2]})-(${s[3]}),${s[4]})`,[Math.round(s[2]/s[4]),Math.round((s[2]+s[3])/s[4]),v+10,Math.max(2,v-8)],`Corrected O2 rate equals \\((${s[2]}-${s[3]})/${s[4]}=${v}\\,\\mu\\text{L/min}\\).`,`المعدل المصحح \\((${s[2]}-${s[3]})/${s[4]}=${v}\\).`,'Subtract bead control drift first.','اطرح انحراف الخرز أولاً.'];},
    (s)=>[`Respirometer (${s[0]})`,`تنفس (${s[1]})`,['Seed','Drop','Drift','Min','Rate'],['بذور','قراءة','ضابط','دقائق','معدل'],[s[0],`${s[2]}`,`${s[3]}`,`${s[4]}`,'?'],[s[1],`${s[2]}`,`${s[3]}`,`${s[4]}`,'؟'],['Tube','Beads'],['بذور','خرز'],[s[2],s[3]],[4,24],[0,120],[`(${s[2]}-${s[3]})/x`],[[8,Math.round((s[2]-s[3])/8)]]]
  );

  const q5 = mkQ('q10-rate', `
invertase|إنفيرتيز|12|2|10|30
peas|بازلاء|15|2|5|25
oxidase|أوكسيديز|8|2|10|40
catalase|كاتاليز|10|3|15|35
lipase|ليبيز|6|3|10|30
sucrase|سكراز|25|2|12|32
kinase|كيناز|18|2|15|35
Taq|تاك الحراري|5|3|20|50`,
    (s)=>`rate is \\(${s[2]}\\,\\mu\\text{mol/min}\\) at \\(${s[4]}^{\\circ}\\text{C}\\) with \\(Q_{10}=${s[3]}\\) heated to \\(${s[5]}^{\\circ}\\text{C}\\)`,
    (s)=>`السرعة \\(${s[2]}\\) عند \\(${s[4]}\\) مئوية ومعامل \\(Q_{10}=${s[3]}\\) عند تسخينها لـ \\(${s[5]}\\) مئوية`,
    'new reaction rate', 'السرعة الجديدة',
    ['Raise Q10 to 10°C step count.','Multiply baseline rate by Q10^k.'],['ارفع المعامل لقوة العشرات.','اضرب السرعة الأولى بالناتج.'],
    (s)=>{const k=Math.round((s[5]-s[4])/10),v=s[2]*Math.pow(s[3],k);return[v,`(${s[2]})*(${s[3]})**(((${s[5]})-(${s[4]}))//10)`,[s[2]*s[3],s[2]*k,v+12,Math.max(4,v-12)],`Heating spans \\(${k}\\) intervals: \\(${s[2]}\\times ${s[3]}^{${k}}=${v}\\).`,`الرفع يشمل \\(${k}\\) فترات: \\(${s[2]}\\times ${s[3]}^{${k}}=${v}\\).`,'Count 10°C intervals between temps.','احسب عدد العشرات بين الحرارتين.'];},
    (s)=>[`Q10 Rate (${s[0]})`,`معامل الحرارة (${s[1]})`,['Rxn','R1','Q10','T1->T2','R2'],['تفاعل','سرعة','معامل','حرارة','جديدة'],[s[0],`${s[2]}`,`${s[3]}`,`${s[4]}->${s[5]}`,'?'],[s[1],`${s[2]}`,`${s[3]}`,`${s[4]}->${s[5]}`,'؟'],['T1','T2'],['أولى','ثانية'],[s[4],s[5]],[s[4],s[5]+5],[0,130],[`${s[2]}*(${s[3]}**((x-${s[4]})/10))`],[[s[4],s[2]],[s[4]+10,s[2]*s[3]]]]
  );

  const q6 = mkQ('etc-protons', `
heart|قلب|6|2
liver|كبد|8|4
brain|دماغ|10|2
wing|جناح|12|4
kidney|كلية|9|3
root|جذر|7|5
adipose|دهن بني|15|3
yeast|خميرة|11|5`,
    (s)=>`\\(${s[2]}\\text{ NADH}\\) (10 \\(\\text{H}^+\\) each) and \\(${s[3]}\\text{ FADH}_2\\) (6 \\(\\text{H}^+\\) each) oxidize`,
    (s)=>`تؤكسد \\(${s[2]}\\text{ NADH}\\) بضخ \\(10\\text{ H}^+\\) و\\(${s[3]}\\text{ FADH}_2\\) بضخ \\(6\\text{ H}^+\\)`,
    'total protons pumped', 'إجمالي البروتونات المضخوخة',
    ['FADH2 bypasses I pumping 6 H+.','Sum both proton totals.'],['الناقل الثاني يضخ ٦ فقط.','اجمع ناتج الضرب للنوعين.'],
    (s)=>{const v=10*s[2]+6*s[3];return[v,`10*(${s[2]})+6*(${s[3]})`,[6*s[2]+10*s[3],10*(s[2]+s[3]),6*(s[2]+s[3]),v+16],`Total protons pumped equal \\(10(${s[2]})+6(${s[3]})=${v}\\).`,`مجموع البروتونات \\(10(${s[2]})+6(${s[3]})=${v}\\).`,'Each NADH pumps 10 protons.','الناقل الأول يضخ ١٠ بروتونات.'];},
    (s)=>[`Proton Pump (${s[0]})`,`ضخ البروتون (${s[1]})`,['Site','NADH','FADH2','H+'],['موقع','أول','ثان','مجموع'],[s[0],`${s[2]}`,`${s[3]}`,'?'],[s[1],`${s[2]}`,`${s[3]}`,'؟'],['NADH','FADH2'],['ناقل ١٠','ناقل ٦'],[s[2],s[3]],[1,10],[0,140],[`10*x+${6*s[3]}`],[[1,10+6*s[3]],[2,20+6*s[3]]]]
  );

  const BD2 = P(`
Raises Gibbs energy of products|يرفع الطاقة الحرة للنواتج
Competitive binds allosteric site|يرتبط التنافسي بالموقع التفؤلي
High substrate frees noncompetitive|الركيزة العالية تلغي غير التنافسي
Pepsin peaks inside gut pH 8|ينشط البيبسين عند قلوية ٨
Glycolysis runs inside cristae|يحدث التحلل داخل الأعراف فقط
Oxygen donates electrons in PSII|الأكسجين يتبرع بالإلكترون في الثاني
Boiling doubles DCPIP bleaching|غلي البلاستيدات يضاعف اختزال الكاشف
Chlorophyll absorbs green maximally|يمتص الكلوروفيل الأخضر بأعلى كفاءة
Fermentation nets 38 ATP anaerobic|التخمر ينتج ٣٨ طاقة دون أكسجين
KOH emits CO2 in respirometers|القلوي يطلق غاز الكربون بالجهاز`);

  const SH2 = [
    ['Check activation barrier vs ΔG and Km.', 'قارن حاجز التنشيط بالطاقة الحرة والثابت.', 'Separate competitive vs allosteric lock.', 'ميّز التثبيط التنافسي عن غير التنافسي.'],
    ['Track glycolysis, Krebs, and NAD+ cycling.', 'تتبع التحلل السكري وتجديد النواقل.', 'Verify KOH trap and bead control.', 'تحقق من مصيدة الغاز وضابط الخرز.'],
    ['Locate Complexes I-IV and H+ gradient.', 'حدد المعقدات الأربعة وتدرج البروتون.', 'Separate synthase plug from uncoupling.', 'فرّق بين سد الإنزيم وتفكيك الاقتران.'],
    ['Follow H2O photolysis, PSII/I, and Calvin.', 'تتبع شطر الماء والنظامين وكالفن.', 'Contrast C4 spatial vs CAM nocturnal.', 'قارن التكيف المكاني والزماني.'],
  ];

  const bEasy2 = mkBesp('a2b-ch2', `
In the activation graph, what does an enzyme lower?|في منحنى التنشيط بالرسم البياني، ما الذي يخفضه الإنزيم؟|Transition-state activation barrier|طاقة التنشيط للحالة الانتقالية فقط|Net ΔG stays unchanged|الطاقة الحرة الكلية تبقى ثابتة|0|0,2,4
Why does pepsin peak near pH 2?|لماذا يبلغ البيبسين ذروته عند حموضة ٢؟|Gastric acid keeps active fold|حموضة المعدة تحفظ انطواء الموقع النشط|Alkaline pH unfolds protease|الوسط القاعدي يمسخ إنزيم المعدة|0|3,1,7
Why ferment glucose without O2?|لماذا تخمر الخميرة الجلوكوز بلا أكسجين؟|Regenerates cytosolic NAD+|تجدد النواقل المؤكسدة لاستمرار التحلل|Glycolysis stalls without NAD+|تتوقف المرحلة دون استعادة النواقل|1|8,4,9
Why do boiled peas use zero O2?|لماذا يتوقف الأكسجين في البازلاء المغلية؟|Boiling denatures respiratory enzymes|الغلي يمسخ إنزيمات التنفس الخلوي|Heat destroys catalytic folds|الحرارة تتلف البنية الثلاثية وتوقف الأيض|1|9,7,3
Why do leaves look green in sun?|لماذا تبدو الأوراق خضراء تحت الشمس؟|Chlorophyll reflects green light|يعكس الكلوروفيل الأخضر ويمتص الأحمر والأزرق|Reflected green reaches eyes|الضوء المنعكس غير الممتص تراه العين|3|7,5,6
What splits making photosynthetic O2?|من أي جزيء يتحرر الأكسجين الضوئي؟|Water photolysis inside PSII|الشطر الضوئي للماء بالنظام الثاني|18O water labels O2 directly|النظير الثقيل أثبت أن الماء مصدره|3|5,6,9
In the ATP pie chart, what makes ~88%?|في المخطط الدائري للطاقة، أي مرحلة تولد ٨٨٪؟|Chemiosmotic oxidative phosphorylation|الفسفرة التأكسدية الأسموزية على الأعراف|Proton gradient drives ATP rotor|تدرج البروتون يدير توربين بناء الطاقة|2|4,8,1
Why place KOH in respirometers?|لماذا توضع حبيبات القلوي بجهاز التنفس؟|Traps CO2 as solid carbonate|تمتص ثاني أكسيد الكربون كملح صلب|Drop measures pure O2 uptake|تعزل التغير ليقيس الأكسجين وحده|1|9,4,8
What accepts electrons at Complex IV?|ما المستقبل النهائي للإلكترون بالمعقد الرابع؟|Molecular O2 reducing to water|الأكسجين الجزيئي مكوناً جزيء الماء|Keeps chain flowing smoothly|يسحب الإلكترون ليمنع انسداد السلسلة|2|5,8,4
Why fails substrate vs noncompetitive?|لماذا لا يلغي السكر المثبط غير التنافسي؟|Allosteric bind distorts active site|الارتباط التفؤلي يشوه الموقع النشط|Substrate cannot displace blocker|الركيزة لا تطرد مثبطاً بموقع مختلف|0|1,2,0`,
    BD2, SH2, {
      0: ['g', 'Activation Energy Curve', 'منحنى طاقة التنشيط', [0, 6], [0, 10], ['8*exp(-((x-3)^2)/1.5)+2', '4*exp(-((x-3)^2)/1.5)+2'], [[3, 10], [3, 6]]],
      6: ['p', 'Aerobic ATP Share (%)', 'توزيع إنتاج الطاقة', [{ label: 'Oxidative 88%', value: 88 }, { label: 'Glycolysis 6%', value: 6 }, { label: 'Krebs 6%', value: 6 }], [{ label: 'فسفرة تأكسدية ٨٨٪', value: 88 }, { label: 'تحلل ٦٪', value: 6 }, { label: 'كريبس ٦٪', value: 6 }]],
    }
  );

  const bMed2 = mkBesp('a2b-ch2', `
In the Hill two-way table, why does dark stay blue?|في جدول هيل الثنائي، لماذا تبقى أنبوبة الظلام زرقاء؟|No photons excite PSII for DCPIP|غياب الضوء يمنع إثارة الكلوروفيل واختزال الكاشف|Dark halts electron flow|تتوقف التفاعلات الضوئية بالظلام|3|6,7,5
Why does competitive block keep Vmax?|لماذا يحفظ المثبط التنافسي السرعة القصوى؟|High substrate outcompetes blocker|الركيزة العالية تزيح المثبط عن الموقع|Peak rate stays equal high [S]|يرتفع الثابت وتبقى القمة ثابتة|0|2,1,0
Why did Engelmann bacteria skip green?|لماذا تجنبت بكتيريا إنجلمان الشريط الأخضر؟|Low green uptake gave little O2|قلة امتصاص الأخضر قللت تحرر الأكسجين|Cluster at red and blue peaks|تتجمع البكتيريا عند الأزرق والأحمر|3|7,5,6
How does ATP feedback-inhibit PFK?|كيف يثبط ارتفاع الطاقة إنزيم التحكم بالتحلل؟|Binds PFK allosteric site slowing|يرتبط بموقع تفؤلي ليبطئ استهلاك الجلوكوز|Conserves sugar when ATP peaks|يحفظ السكر عند وفرة الطاقة الخلوية|1|2,4,8
In the poison table, why does DNP drop ATP yet spike O2?|في جدول السموم، لماذا يسقط المفكك الطاقة ويرفع الأكسجين؟|Leaks H+ releasing energy as heat|يهرب البروتونات محولاً التدرج إلى حرارة|Unopposed ETC consumes O2 fast|تتسارع السلسلة لغياب المقاومة البروتونية|2|4,9,8
Why does PSI cyclic flow help Calvin?|لماذا يدعم النقل الحلقي بالنظام الأول كالفن؟|Makes extra ATP without NADPH|يولد طاقة إضافية بدون نواقل لموازنة ٩ إلى ٦|Meets Calvin higher ATP ratio|يسد فارق احتياج الطاقة الأعلى بكالفن|3|6,7,5
What unites C4 and CAM plants?|ما السمة المشتركة بين رباعي الكربون والكام؟|PEP carboxylase avoids O2 waste|تثبيت مبدئي يتجنب الأكسجين للحد من الهدر|CO2 pumps shield RuBisCO|تركيز الكربون يحمي الإنزيم|3|5,6,7
Why do dark leaves emit CO2 gas?|لماذا تطلق الأوراق الخضراء ثاني أكسيد الكربون بالظلام؟|Respiration runs as light stops|يستمر التنفس الخلوي بتوقف البناء الضوئي|Mitochondria emit CO2 always|الميتوكندريا تطلق الغاز ليلاً ونهاراً|1|9,8,5
How differs substrate phosphorylation?|بمَ تختلف الفسفرة المباشرة عن الأسموزية؟|Direct transfer without H+ gradient|نقل فوسفات مباشر بلا تدرج بروتوني|Runs in glycolysis uncoupled|تحدث بالتحلل وكريبس دون السلسلة|2|4,8,2`,
    BD2, SH2, {
      0: ['w', 'Hill DCPIP Table', 'جدول اختبار هيل', 'Tube', 'الأنبوبة', ['Light', 'Dark'], ['ضوء', 'ظلام'], ['Split', 'Color'], ['شطر', 'لون'], [['Active', 'Clear'], ['Zero', 'Blue']], [['نشط', 'شفاف'], ['صفر', 'أزرق']]],
      4: ['t', 'ETC Poison Table', 'جدول مثبطات التنفس', ['Drug', 'ATP', 'O2', 'Heat'], ['مادة', 'طاقة', 'أكسجين', 'حرارة'], [['Cyanide', 'Drops', 'Zero', 'Low'], ['DNP', 'Drops', 'High', 'High']], [['سيانيد', 'يهبط', 'صفر', 'منخفض'], ['مفكك', 'يهبط', 'يرتفع', 'مرتفعة']]],
    }
  );

  const bHard2 = mkBesp('a2b-ch2', `
In the bypass table, succinate rescues Drug X. Target?|في جدول التجاوز، أعاد السكسينات الطاقة بعد العقار. أين يعمل؟|Complex I bypassed via Complex II|المعقد الأول الذي يُتجاوز عبر المعقد الثاني|FADH2 enters Complex II downstream|دخول الإلكترون بالثاني يثبت سلامة البقية|2|4,8,9
Why does oligomycin stop ATP and O2?|لماذا يوقف الأوليجومايسين الطاقة والأكسجين معاً؟|Plugged synthase causes H+ backup|انسداد القناة يرفع التدرج فيوقف المضخات|High ΔpH freezes electron chain|تراكم البروتونات يجمد السلسلة التنفسية|2|4,8,5
Why do red and blue peak in plants?|لماذا يبلغ البناء الضوئي ذروته بالأحمر والأزرق؟|Chlorophyll absorbs blue and red|يمتص الكلوروفيل الأحمر والأزرق بأعلى كفاءة|Peak capture speeds photolysis|شدة الامتصاص تسرع شطر الماء وتثبيت السكر|3|7,5,6
Why does RuBisCO waste ATP in heat?|لماذا يهدر إنزيم التثبيت الطاقة في الحر الجاف؟|Closed stomata trap competing O2|إغلاق الثغور يحبس الأكسجين ويقلل الكربون|O2 binding triggers photorespiration|ارتباط الأكسجين يستهلك الطاقة بلا سكر|3|5,7,6
How does DCMU allow cyclic ATP?|كيف يوقف مبيد الأعشاب الأكسجين مع بقاء الطاقة الحلقية؟|Blocks PSII leaving PSI intact|يسد مستقبل الثاني ويبقي الأول سليماً|Electrons cycle around PSI pump|تستمر دورة الإلكترون حول النظام الأول|3|6,7,9
Why do infant brown fat cells use UCP1?|لماذا تحوي خلايا الدهن البني بروتين الثيرموجينين؟|Uncouples H+ generating body heat|يفكك البروتونات لتوليد حرارة تدفئ الجسم|Natural leak warms bloodstream|قناة طبيعية تحول التدرج إلى دفء|2|8,4,2
In the two-way fermentation table, why do muscles emit no CO2?|في جدول التخمر الثنائي، لماذا لا تطلق العضلات غازاً؟|Pyruvate reduces straight to lactate|يُختزل البيروفيت للاكتات ثلاثي بلا نزع كربون|Yeast cleaves CO2 forming ethanol|الخميرة تنزع كربوناً لصنع الإيثانول|1|8,9,4
Why does stroma pH rise activate Calvin?|لماذا ينشط ارتفاع قلوية اللحمة حلقة كالفن؟|H+ pumping activates RuBisCO|سحب البروتونات يرفع قلوية اللحمة المنشطة للإنزيم|Links carbon fixation to light|يربط التثبيت بتوفر الطاقة الضوئية نهاراً|3|6,5,7
Why does O2 cut yeast sugar use?|لماذا يقلل الأكسجين استهلاك الخميرة للسكر؟|Aerobic ETC nets 18x ATP inhibiting PFK|التنفس الهوائي ينتج ١٨ ضعفاً فيثبط التحلل|High ATP slows anaerobic glycolysis|وفرة الطاقة تبطئ استهلاك الجلوكوز|1|8,4,2`,
    BD2, SH2, {
      0: ['t', 'ETC Bypass Table', 'جدول تجاوز المثبطات', ['Substrate', 'With Drug X'], ['الركيزة', 'مع العقار'], [['Pyruvate (NADH)', 'Blocked'], ['Succinate (II)', 'Restored']], [['ناقل أول', 'متوقف'], ['سكسينات (ثاني)', 'يعمل']]],
      6: ['w', 'Fermentation Table', 'جدول مساري التخمر', 'Pathway', 'المسار', ['Muscle', 'Yeast'], ['عضلي', 'خميري'], ['CO2?', 'Product'], ['غاز؟', 'الناتج'], [['None', 'Lactate 3C'], ['2 CO2', 'Ethanol 2C']], [['لا', 'لاكتات ٣ك'], ['غازان', 'إيثانول ٢ك']]],
    }
  );

  const CAT2 = P('Enzyme Kinetics|حركية الإنزيمات\nGlycolysis & Krebs|التحلل وكريبس\nOxidative ETC|الفسفرة التأكسدية\nLight Reactions|التفاعلات الضوئية\nCalvin & C4/CAM|كالفن والتكيف');
  const CMP2 = P('Active Site|الموقع النشط\nCytosol|السيتوسول\nMitochondria|الميتوكندريا\nThylakoid|الثايلاكويد\nStroma|اللحمة\nRespirometer|جهاز التنفس');
  const CD2 = P(`
Synthesizes cellulose in cytosol|يبني السيليلوز بالسيتوسول
Splits water inside lysosomes|يشطر الماء بالليسوسوم
Raises reaction activation barrier|يرفع حاجز التنشيط
Exports sodium via chloride pores|يضخ الصوديوم بقنوات الكلور
Converts ethanol into glycogen|يحول الإيثانول لجلايكوجين
Destroys NAD+ inside red blood|يدمر النواقل بالدم
Freezes stroma halting Calvin cycle|يجمد اللحمة موقفاً كالفن
Binds ribosomes onto nuclear pores|يربط الرايبوسوم بثقب النواة
Releases O2 by splitting glucose|يحرر الأكسجين بشطر الجلوكوز
Pumps protons outward across walls|يضخ البروتونات عبر الجدار`);

  const cEasy2 = mkCat('a2b-ch2', 'e', `
Active Site|الموقع النشط|Binds substrate for catalysis|يربط الركيزة النوعية للتحفيز|3D pocket fits substrate|جيبه يطابق الركيزة|0|0|0,2,9
Induced Fit|التلاؤم المستحث|Tightens pocket around substrate|يكيف الجيب حول الركيزة|flexible shape stabilizes|مرونته تثبت الانتقال|0|0|1,4,8
Activation Barrier|طاقة التنشيط|Lowered keeping ΔG fixed|يخفضها الإنزيم مع ثبات الطاقة الحرة|speeds equilibrium rate|تسرّع بلوغ الاتزان|0|0|2,6,7
Metal Cofactor|المرافق المعدني|Stabilizes charges via ions|يثبت الشحنات بأيونات معدنية|zinc or magnesium aids|أيوناته تدعم التحفيز|0|0|3,5,9
Coenzyme|المرافق العضوي|Shuttles electrons transiently|ينقل الإلكترونات مؤقتاً بالتفاعل|vitamin-derived helper|مشتقه الفيتاميني مساعد|0|0|0,7,8
Thermal Optimum|الحرارة المثلى|Peaks rate before unfolding|تزيد التصادمات قبل التلف الحراري|precedes heat breakdown|ذروته تسبق المسخ|0|0|1,3,9
Heat Denaturation|المسخ الحراري|Unfolds pocket breaking H-bonds|يفكك الموقع النشط بكسر الروابط|excess heat destroys fold|الحرارة تتلف الطي|0|0|2,6,8
Competitive Block|المثبط التنافسي|Competes at active site|ينافس الركيزة على الموقع النشط|overcome by substrate|يزيحه رفع الركيزة|0|0|0,4,7
Allosteric Block|المثبط غير التنافسي|Distorts active site afar|يشوه الموقع النشط من موقع بعيد|lowers Vmax permanently|يخفض القصوى دائماً|0|0|1,5,9
Feedback Switch|التثبيط الراجع|Slows start when product peaks|يبطئ المسار عند تراكم الناتج|allosteric waste guard|صمامه يمنع الهدر|0|1|3,7,8
Glycolysis|التحلل السكري|Splits glucose to two pyruvates|يشطر الجلوكوز لجزيئي بيروفيت|anaerobic cytosol path|مساره سيتوسولي بلا أكسجين|1|1|2,6,9
Pyruvate Link|أكسدة البيروفيت|Forms acetyl-CoA releasing CO2|يكون الأسيتيل مطلقاً غاز الكربون|bridges cytosol to matrix|يربط السيتوسول بالحشوة|1|2|0,5,8
Krebs Matrix|حلقة كريبس|Harvests NADH and FADH2|تحصد نواقل الإلكترون المختزلة|oxidizes acetyl carbons|تؤكسد الأسيتيل بالحشوة|1|2|1,3,7
NADH Carrier|الناقل الأول|Delivers electrons to I|ينقل الإلكترون للمعقد الأول|maximal proton pumping|يقود أقصى ضخ للبروتون|2|2|4,7,9
FADH2 Carrier|المرافق الثاني|Enters ETC at Complex II|يدخل السلسلة عبر المعقد الثاني|pumps fewer protons|يضخ بروتونات أقل|2|2|0,5,8
Cytochrome C|السيتوكروم|Shuttles electrons toward IV|ينقل الإلكترون نحو المعقد الرابع|inner membrane shuttle|ناقل غشائي داخلي|2|2|2,6,7
Terminal O2|المستقبل الأكسجيني|Accepts final electrons for H2O|يستقبل الإلكترونات مكوناً الماء|keeps chain flowing|يحفظ تدفق السلسلة|2|2|1,7,9
ATP Synthase|إنزيم بناء الطاقة|Spins via H+ flow making ATP|يدور بعودة البروتونات لبناء الطاقة|chemiosmotic rotor|توربينه أسموزي دوار|2|2|3,4,8
Lactic Ferment|التخمر اللبني|Recycles NAD+ in muscle|يجدد النواقل بالعضلات المجهدة|reduces pyruvate to lactate|يختزل البيروفيت للاكتات|1|1|0,6,9
Alcohol Ferment|التخمر الكحولي|Releases CO2 and ethanol|يطلق الغاز والإيثانول بالخميرة|raises bread anaerobically|مساره يرفع العجين|1|1|2,5,7
Chlorophyll A|كلوروفيل أ|Drives primary photochemistry|يقود التفاعل الضوئي الرئيس|absorbs red and blue|يمتص الأحمر والأزرق|3|3|1,7,8
Carotenoids|الكاروتينويدات|Broaden blue capture shield|تمتص الأزرق وتحمي الكلوروفيل|photoprotective pigments|أصباغه تحمي من الضرر|3|3|3,4,9
Water Photolysis|شطر الماء|Splits H2O releasing O2|يشطر الماء محرراً الأكسجين|replenishes PSII center|يعوض إلكترون الثاني|3|3|0,6,8
Photosystem II|النظام الثاني|Excites electrons at 680 nm|يثير إلكترون الماء عند ٦٨٠|starts linear flow|يبدأ النقل الضوئي|3|3|2,5,7
Photosystem I|النظام الأول|Boosts electrons forming NADPH|يرفع الإلكترون لتكوين النواقل|absorbs peak at 700 nm|يمتص عند ٧٠٠ نانومتر|3|3|1,7,9
RuBisCO|إنزيم التثبيت|Fixes CO2 onto 5C RuBP|يثبت الكربون على سكر خماسي|stromal carboxylase|أكثر إنزيمات اللحمة وفرة|4|4|0,4,8
G3P Triose|السكر الثلاثي|Exports 3C sugar for glucose|يُصدّر لبناء الجلوكوز والنشا|Calvin reduced output|ناتج حلقة كالفن المباشر|4|4|3,6,7
RuBP Renewal|تجديد المستقبل|Spends ATP rebuilding RuBP|يستهلك الطاقة لبناء السكر الخماسي|keeps cycle turning|يضمن استمرار الدورة|4|4|2,5,9`, CAT2, CMP2, CD2);

  const cMed2 = mkCat('a2b-ch2', 'm', `
Affinity Km|ثابت الألفة|Marks [S] at half Vmax|يحدد الركيزة عند نصف القصوى|lower Km means tight bind|قيمته الأصغر تعني ألفة أعلى|0|0|0,4,9
Ceiling Vmax|السرعة القصوى|Plateaus at full saturation|تثبت عند تشبع كل الإنزيمات|rises with added enzyme|ترتفع بزيادة الإنزيم|0|0|2,6,8
PFK Switch|إنزيم التحكم|Paces glycolysis via ATP|ينظم التحلل وفق مستوى الطاقة|inhibited by citrate|يثبطه السترات وفائض الطاقة|1|1|1,5,7
Hexokinase|إنزيم الاحتجاز|Phosphorylates entering glucose|يفسفر الجلوكوز ليحبسه بالخلية|first priming ATP step|يستهلك أول طاقة تحضيراً|1|1|3,7,9
Substrate Phos|الفسفرة المباشرة|Transfers phosphate onto ADP|تنقل الفوسفات مباشرة من ركيزة|needs no H+ gradient|تعمل دون تدرج بروتوني|1|1|0,6,8
Chemiosmosis|الأسموزية الكيميائية|Links H+ gradient to synthase|تربط تدرج البروتون ببناء الطاقة|needs closed cristae|تتطلب سلامة الغشاء الداخلي|2|2|2,4,7
Proton Lumen|خزان البروتونات|Stores acidic H+ gradient|يخزن تدرجاً حمضياً بين الغشاءين|fuels synthase return|يدفع عودة البروتونات للتوربين|2|2|1,7,9
KOH Trap|مصيدة القلوي|Absorbs respired CO2 in lab|تمتص غاز الكربون بجهاز التنفس|solid carbonate salt|تحول الغاز لملح كربونات صلب|1|5|3,5,8
Bead Control|ضابط الخرز|Corrects temp pressure drift|يصحح انحراف الحرارة والضغط|inert glass artifact check|خرزه يعزل الأخطاء الفيزيائية|1|5|0,6,7
Dry Seed|البذرة الجافة|Respires minimally until wet|تتنفس ببطء شديد قبل التشرب|dehydrated enzymes idle|الجفاف يبقي الإنزيمات خاملة|1|5|2,7,9
Imbibed Seed|البذرة المنبتة|Spikes O2 digesting starch|ترفع استهلاك الأكسجين للإنبات|water activates amylase|التشرب ينشط الإنزيمات والنمو|1|5|1,4,8
DCPIP Dye|كاشف هيل|Bleaches receiving electrons|يفقد لونه باستقبال إلكترون الضوء|lower absorbance tracks rate|انخفاض الامتصاص يثبت السرعة|3|3|3,6,7
Engelmann Test|تجربة إنجلمان|Maps bacterial O2 bands|ترصد البكتيريا عند أطياف الأكسجين|blue and red peaks|تتجمع حول الأزرق والأحمر|3|3|0,5,9
Plastoquinone|البلاستوكينون|Pumps protons into lumen|يضخ البروتونات لتجويف الثايلاكويد|builds light gradient|يبني تدرج الطاقة الضوئية|3|3|2,7,8
Cyclic Flow|النقل الحلقي|Makes ATP without NADPH|ينتج الطاقة بلا أكسجين أو نواقل|cycles PSI electrons|يدير إلكترون الأول بالمضخة|3|3|1,4,7
3-PGA Acid|ثلاثي الفوسفات|First stable 3C Calvin acid|أول مركب ثلاثي مستقر بكالفن|splits 6C adduct|ينتج بانشطار المركب السداسي|4|4|3,6,9
Calvin Reduction|اختزال كالفن|Converts 3-PGA into G3P|يختزل الحمض لسكر ثلاثي بالطاقة|uses ATP and NADPH|يستهلك طاقة ونواقل الضوء|4|4|0,5,8
Photorespiration|التنفس الضوئي|Wastes ATP binding O2|يهدر الطاقة بارتباط الإنزيم بالأكسجين|hot closed stomata|يحدث بإغلاق الثغور بالحرارة|4|4|2,7,9
PEP Carboxylase|إنزيم رباعي الكربون|Captures CO2 ignoring O2|يلتقط الكربون متجاهلاً الأكسجين|efficient in heat|يثبت الكربون بكفاءة بالحرارة|4|4|1,4,8
Bundle Sheath|غمد الحزمة|Concentrates CO2 spatially|يركز الكربون مكانياً حول الإنزيم|separates mesophyll fix|يفصل التثبيت بين خليتين|4|4|3,6,7
CAM Stomata|ثغور الكام|Opens night storing malate|تفتح ليلاً لتخزين الحمض العضوي|temporal gas intake|تفصل الامتصاص زمانياً|4|4|0,5,9
Facultative Yeast|اللاهوائي الاختياري|Switches ETC and fermentation|يبدل بين الهوائي والتخمر|thrives with or without O2|يعيش بالأكسجين وبدونه|1|1|2,7,8
Obligate Anaerobe|اللاهوائي الإجباري|Killed by O2 lacking catalase|يموت بالأكسجين لغياب الكاتاليز|relies on fermentation|يعتمد حصراً على التخمر|1|1|1,4,9
Pasteur Shift|تأثير باستير|Cuts glucose use with O2|يخفض استهلاك السكر بالأكسجين|aerobic ATP slows PFK|وفرة الطاقة تبطئ التحلل|1|1|3,6,7
Cori Cycle|دورة كوري|Recycles lactate in liver|تعيد تدوير اللاكتات بالكبد|restores sprint glucose|تصنع الجلوكوز بعد الجهد|1|1|0,5,8
Thermal Q10|معامل الحرارة|Scales rate per 10 C rise|يضاعف السرعة لكل عشر درجات|below denaturation heat|ينطبق قبل تفكك البروتين|0|5|2,7,9
Taq Enzyme|إنزيم تاك|Resists boiling heat cleanly|يقاوم التفكك في الحرارة العالية|ionic bonds lock fold|روابطه الإضافية تحفظ الثبات|0|5|1,4,8
Compensation Pt|التعادل الضوئي|Matches O2 output and uptake|يساوي الأكسجين المنتج والمستهلك|zero net gas flux|ينعدم صافي التبادل الغازي|3|5|3,6,9`, CAT2, CMP2, CD2);

  const cHard2 = mkCat('a2b-ch2', 'h', `
Rotenone|الروتينون|Halts I bypassed via II|يسد المعقد الأول ويتجاوزه الثاني|succinate restores ATP|السكسينات تستعيد جزء الطاقة|2|2|0,4,9
Antimycin|الأنتيمايسين|Blocks flow at Complex III|يسد انتقال الإلكترون بالثالث|halts both paths upstream|يعطل مساري الناقلين معاً|2|2|2,6,8
Cyanide|السيانيد|Binds IV stopping O2 use|يسد المعقد الرابع موقفاً الأكسجين|collapses proton pumps|يوقف السلسلة ويهدم الطاقة|2|2|1,5,7
Oligomycin|الأوليجومايسين|Plugs synthase stalling ETC|يسد الإنزيم فيوقف الطاقة والأكسجين|proton backpressure stalls|تراكم البروتونات يجمد السلسلة|2|2|3,7,9
DNP Uncoupler|مفكك الاقتران|Leaks H+ making excess heat|يهرب البروتونات مولداً حرارة زائدة|drops ATP spiking O2|يسقط الطاقة ويرفع الأكسجين|2|2|0,6,8
Thermogenin|الثيرموجينين|Generates brown fat heat|يولد حرارة طبيعية بالدهن البني|physiological proton leak|مسربه الطبيعي يدفئ الدم|2|2|2,4,7
DCMU Herbicide|مبيد الأعشاب|Blocks PSII keeping PSI|يسد النظام الثاني ويبقي الأول|stops O2 release|يمنع تحرر الأكسجين ضوئياً|3|3|1,7,9
Paraquat|قاطع النظام الأول|Steals PSI electrons|يخطف إلكترون الأول مكوناً جذوراً|starves Calvin of NADPH|يحرم كالفن من النواقل|3|3|3,5,8
18O Tracing|النظير الثقيل|Proves O2 from split H2O|يثبت أن الأكسجين من شطر الماء|CO2 oxygen enters sugar|أكسجين الغاز يدخل السكر|3|5|0,6,7
Malate Shuttle|مكوك المالات|Preserves cytosolic NADH|يحفظ مردود نواقل السيتوسول كاملاً|enters cristae as NADH|يدخل الأعراف بناقل الأول|2|2|2,7,9
Glycerol Shuttle|مكوك الجليسرول|Passes electrons onto FAD|ينقل إلكترون السيتوسول إلى معقد ثانٍ|nets 2 fewer ATP|ينقص صافي الطاقة بجزيئين|2|2|1,4,8
Stroma pH Shift|قلوية اللحمة|Activates RuBisCO in light|ينشط إنزيم التثبيت نهاراً بالضوء|proton pump raises pH|ضخ البروتون يرفع القلوية|4|4|3,6,7
Thioredoxin|الثايوريدوكسين|Reduces disulfides in light|ينشط كالفن باختزال الجسور الكبريتية|stops synthesis at night|يوقف البناء ليلاً لمنع الهدر|4|4|0,5,9
Acidic Lumen|حموضة الثايلاكويد|Reaches pH 5 driving ATP|يبلغ حموضة ٥ لتشغيل بناء الطاقة|light H+ gradient|تدرجه البروتوني الضوئي قوي|3|3|2,7,8
Ferredoxin|الفيريدوكسين|Transfers PSI electrons to NADP+|ينقل إلكترون الأول لمستقبل اللحمة|builds stromal NADPH|يكون النواقل المختزلة باللحمة|3|3|1,4,7
Antenna Resonance|رنين الهوائي|Funnels photons to P680|يمرر طاقة الفوتون نحو مركز التفاعل|energy without electrons|ينقل طاقة دون إلكترون|3|3|3,6,9
Fluorescence|فلورة الكلوروفيل|Glows red when ETC blocks|يطلق وهجاً أحمر عند انسداد النقل|stressed photochemistry|مؤشره يكشف تعطل الضوء|3|5|0,5,8
Kranz Anatomy|تشريح كرانز|Traps CO2 in bundle sheath|يحكم حزم الورقة لحبس الكربون|guards C4 RuBisCO|يمنع التنفس الضوئي بالحرارة|4|4|2,7,8
Glycolate Salvage|استرداد الجلايكولات|Recovers 75% lost carbon|يستعيد ثلاثة أرباع الكربون بثلاث عضيات|mitigates oxygenase waste|يخفف هدر التنفس الضوئي|4|4|1,4,9
Suicide Toxin|التثبيط الانتحاري|Covalently disables active site|يرتبط تساهمياً معطلاً الإنزيم|penicillin aspirin mode|آلية البنسلين والأسبرين|0|0|3,6,7
Transition Analog|نظير الانتقالية|Binds tighter than substrate|يرتبط أقوى من الركيزة الطبيعية|mimics peak geometry|يحاكي هندسة الحالة الانتقالية|0|0|0,5,8
Allosteric R-T|التحول التآزري|Flips subunits sigmoidally|يقلب الإنزيمات متعددة الوحدات تآزرياً|S-shaped velocity|ينتج منحنى سيني متدرج|0|0|2,7,9
Lineweaver Plot|مقلوب لاينويفر|Linearizes kinetics intercepts|يحوّل المنحنى لخط يكشف الثوابت|shows uncompetitive parallel|يكشف أنواع المثبطات بدقة|0|5|1,4,7
Pyruvate Complex|معقد البيروفيت|Links glycolysis to Krebs|يربط التحلل بكريبس منتجاً نواقل|blocked by acetyl-CoA|يثبطه ارتفاع الأسيتيل والطاقة|1|2|3,6,8
Succinate II|معقد السكسينات|Feeds FADH2 directly to Q|يغذي السلسلة مباشرة دون الأول|shared Krebs ETC enzyme|إنزيم مشترك بكريبس والسلسلة|2|2|0,5,9
Arsenate Leak|سمية الزرنيخات|Uncouples glycolysis ATP|يفكك الفسفرة المباشرة بالتحلل|drops net ATP to zero|يجعل صافي طاقة التحلل صفراً|1|1|2,7,8
Iodoacetate|اليودوأسيتات|Blocks GAPDH cysteine thiol|يسد إنزيم التحلل عند السيستئين|halts glycolytic NADH|يوقف إنتاج نواقل التحلل|1|1|1,4,7
Warburg Shift|تحول واربورغ|Favors glycolysis for growth|يفضل التحلل السريع لتوفير البناء|feeds tumor carbons|يمد الانقسام السريع بالكربون|1|1|3,6,9`, CAT2, CMP2, CD2);

  return assembleChapter160(ACT2BIO_DOMAINS, 'act2bio-cellular-respiration-photo', {
    qEasy: [...q1, ...q2], qMed: [...q3, ...q4], qHard: [...q5, ...q6],
    bEasy: bEasy2, bMed: bMed2, bHard: bHard2,
    cEasy: cEasy2, cMed: cMed2, cHard: cHard2,
  }, 2);
}

module.exports = { buildAct2BioCh1, buildAct2BioCh2 };
