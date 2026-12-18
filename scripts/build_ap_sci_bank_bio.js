'use strict';

/**
 * Zero-Redundancy Schema v2 Bank Generator for AP Biology (`apbio`).
 * 8 College Board CED Units × (160 MCQ + 8 Multi-Part FRQ) = 1,344 items.
 */

const { H, buildQuantFamily, buildUnitFrqs, makeSimplePart, makeDistinctFrqStem, makeDistinctConceptStem } = require('./ap_sci_bank_core');
const { domainMap } = H.loadDomainMap('apbio');

const ORG = [
  ['Arabidopsis thaliana', 'نبات رشاد أذن الفأر'], ['Drosophila melanogaster', 'ذبابة الفاكهة'],
  ['Escherichia coli', 'بكتيريا الإشريكية القولونية'], ['Saccharomyces cerevisiae', 'خميرة الخبز'],
  ['Caenorhabditis elegans', 'الدودة الخيطية'], ['Danio rerio', 'سمكة الزرد'],
  ['Mus musculus', 'الفأر المخبري'], ['Chlamydomonas reinhardtii', 'طحلب الكلاميدوموناس'],
  ['Pisum sativum', 'نبات البازلاء'], ['Daphnia magna', 'برغوث الماء'],
  ['Paramecium caudatum', 'البراميسيوم'], ['Elodea canadensis', 'نبات الإيلوديا المائي'],
];

const ANGLES = [
  ['experimental control analysis', 'تحليل الضابط التجريبي'],
  ['molecular mechanism critique', 'نقد الآلية الجزيئية'],
  ['cellular pathway prediction', 'تنبؤ المسار الخلوي'],
  ['genetic perturbation audit', 'تدقيق الطفرات الوراثية'],
  ['evolutionary fitness evaluation', 'تقييم اللياقة التطورية'],
  ['ecological telemetry synthesis', 'توليف القياسات البيئية'],
  ['biochemical assay review', 'مراجعة الفحص الكيميائي الحيوي'],
  ['signaling cascade diagnostics', 'تشخيص شلال الإشارة'],
  ['regulatory network logic', 'منطق الشبكة التنظيمية'],
  ['homeostatic feedback modeling', 'نمذجة التغذية الراجعة'],
];

const Q = {
  'apbio-u1': [
    (i) => { const n = 10 + i * 5; const w = n - 1; return {
      ctxEn: `polypeptide dehydration synthesis #${i + 1}`, ctxAr: `تخليق ببتيد بالتكثيف #${i + 1}`,
      bodyEn: `ribosomal condensation joins \\(${n}\\) amino acid monomers into one linear polypeptide chain`,
      bodyAr: `يربط التكثيف الريبوسومي \\(${n}\\) حمضاً أمينياً في سلسلة ببتيدية خطية واحدة`,
      askEn: 'the number of water molecules released', askAr: 'عدد جزيئات الماء المنطلقة',
      val: w, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${n} - 1)`),
      solEn: `Each peptide bond releases 1 water: \\(${n} - 1 = ${w}\\).`, solAr: `عدد جزيئات الماء \\(${n} - 1 = ${w}\\).`,
    }; },
    (i) => { const a = 16 + i * 2; const g = 50 - a; return {
      ctxEn: `Chargaff base-pair audit #${i + 1}`, ctxAr: `تدقيق قاعدة تشارغاف #${i + 1}`,
      bodyEn: `double-stranded DNA from ${ORG[i][0]} contains \\(${a}\\%\\) adenine nucleotides`,
      bodyAr: `يحتوي DNA مزدوج الشريط من ${ORG[i][1]} على \\(${a}\\%\\) أدينين`,
      askEn: 'the percentage of guanine nucleotides', askAr: 'النسبة المئوية للغوانين',
      val: g, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(50 - ${a})`),
      solEn: `Since \\(A=T=${a}\\%\\), \\(G=C=(100-2(${a}))/2 = ${g}\\%\\).`, solAr: `نسبة الغوانين تساوي \\(${g}\\%\\).`,
      figure: i < 4 ? { type: 'table', headers: ['Base', 'Percent (%)'], rows: [['A', `${a}`], ['T', `${a}`], ['G', '?']] } : undefined,
    }; },
    (i) => { const p1 = 4 + (i % 4); const d = 1 + (i % 3); const p2 = p1 + d; const f = Math.pow(10, d); return {
      ctxEn: `cytoplasmic pH fold-change #${i + 1}`, ctxAr: `تغير تركيز أيون الهيدروجين #${i + 1}`,
      bodyEn: `a buffer shifts from \\(\\text{pH} = ${p2}\\) down to \\(\\text{pH} = ${p1}\\)`,
      bodyAr: `ينخفض الرقم الهيدروجيني للمحلول من \\(${p2}\\) إلى \\(${p1}\\)`,
      askEn: 'the factor by which \\([\\text{H}^+]\\) increases', askAr: 'معامل تضاعف تركيز الهيدروجين',
      val: f, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(10**${d})`),
      solEn: `A decrease of \\(${d}\\) pH units multiplies \\([\\text{H}^+]\\) by \\(10^{${d}} = ${f}\\).`, solAr: `يتضاعف التركيز بمقدار \\(${f}\\).`,
    }; },
    (i) => { const m = 100 + i * 25; const dT = 4 + (i % 5); const q = m * 4.2 * dT; return {
      ctxEn: `water specific-heat buffering #${i + 1}`, ctxAr: `السعة الحرارية للماء الحيوي #${i + 1}`,
      bodyEn: `\\(${m}\\,\\text{g}\\) of aquatic habitat water (\\(c = 4.2\\,\\text{J/g}\\cdot\\text{K}\\)) warms by \\(${dT}\\,\\text{K}\\)`,
      bodyAr: `ترتفع حرارة \\(${m}\\,\\text{g}\\) من الماء بمقدار \\(${dT}\\,\\text{K}\\)`,
      askEn: 'the thermal energy absorbed in joules', askAr: 'الطاقة الحرارية الممتصة بالجول',
      val: q, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${m} * 42 * ${dT}, 10)`),
      solEn: `\\(q = mc\\Delta T = (${m})(4.2)(${dT}) = ${q}\\,\\text{J}\\).`, solAr: `الطاقة الممتصة \\(${q}\\,\\text{J}\\).`,
    }; },
    (i) => { const n = 6 + i * 2; const h = 2 * n; return {
      ctxEn: `monosaccharide stoichiometry #${i + 1}`, ctxAr: `صيغة السكر الأحادي #${i + 1}`,
      bodyEn: `a linear carbohydrate monomer follows \\((\\text{CH}_2\\text{O})_n\\) with \\(${n}\\) carbon atoms`,
      bodyAr: `سكر أحادي يتبع الصيغة \\((\\text{CH}_2\\text{O})_n\\) ويحوي \\(${n}\\) ذرة كربون`,
      askEn: 'the number of hydrogen atoms', askAr: 'عدد ذرات الهيدروجين',
      val: h, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2 * ${n})`),
      solEn: `\\(H = 2n = 2(${n}) = ${h}\\).`, solAr: `عدد ذرات الهيدروجين \\(${h}\\).`,
    }; },
    (i) => { const k = 4 + i * 2; const bonds = k - 1; return {
      ctxEn: `starch glycosidic linkage count #${i + 1}`, ctxAr: `روابط غليكوسيدية في النشا #${i + 1}`,
      bodyEn: `an unbranched amylose oligomer contains \\(${k}\\) glucose residues`,
      bodyAr: `سلسلة أميلوز غير متفرعة تضم \\(${k}\\) وحدة جلوكوز`,
      askEn: 'the number of water molecules needed for complete hydrolysis', askAr: 'جزيئات الماء اللازمة للتحلل المائي الكامل',
      val: bonds, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${k} - 1)`),
      solEn: `Breaking \\(${k}-1 = ${bonds}\\) glycosidic bonds consumes \\(${bonds}\\) water molecules.`, solAr: `يلزم \\(${bonds}\\) جزيء ماء.`,
    }; },
    (i) => { const bp = 20 + i * 5; const cg = 8 + i * 2; const at = bp - cg; const hb = 3 * cg + 2 * at; return {
      ctxEn: `DNA helix hydrogen-bond count #${i + 1}`, ctxAr: `الروابط الهيدروجينية في DNA #${i + 1}`,
      bodyEn: `a DNA segment of \\(${bp}\\) base pairs contains \\(${cg}\\) G–C pairs and \\(${at}\\) A–T pairs`,
      bodyAr: `قطعة DNA طولها \\(${bp}\\) زوج قواعد تحوي \\(${cg}\\) زوج G–C و\\(${at}\\) زوج A–T`,
      askEn: 'the total hydrogen bonds stabilizing the duplex', askAr: 'مجموع الروابط الهيدروجينية',
      val: hb, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(3*${cg} + 2*${at})`),
      solEn: `\\(3(${cg}) + 2(${at}) = ${hb}\\) hydrogen bonds.`, solAr: `مجموع الروابط \\(${hb}\\).`,
    }; },
    (i) => { const chains = 2 + (i % 4); const aa = 50 + i * 10; const bonds = chains * (aa - 1); return {
      ctxEn: `quaternary protein peptide bonds #${i + 1}`, ctxAr: `الروابط الببتيدية في البروتين الرباعي #${i + 1}`,
      bodyEn: `a multimeric enzyme consists of \\(${chains}\\) identical subunits, each \\(${aa}\\) amino acids long`,
      bodyAr: `إنزيم متعدد الوحدات يتكون من \\(${chains}\\) سلسلة، كل منها \\(${aa}\\) حمضاً أمينياً`,
      askEn: 'the total peptide bonds in the holoenzyme', askAr: 'مجموع الروابط الببتيدية',
      val: bonds, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${chains} * (${aa} - 1))`),
      solEn: `\\(${chains}(${aa} - 1) = ${bonds}\\).`, solAr: `المجموع يساوي \\(${bonds}\\).`,
    }; },
  ],
  'apbio-u2': [
    (i) => { const sList = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15]; const s = sList[i]; const ratio = Number((6 / s).toFixed(2)); return {
      ctxEn: `cuboidal cell SA:V scaling #${i + 1}`, ctxAr: `نسبة مساحة السطح إلى الحجم #${i + 1}`,
      bodyEn: `a cuboidal epithelial cell has edge length \\(s = ${s}\\,\\mu\\text{m}\\)`,
      bodyAr: `خلية مكعبة طول ضلعها \\(${s}\\,\\mu\\text{m}\\)`,
      askEn: 'the surface-area-to-volume ratio (\\(\\mu\\text{m}^{-1}\\))', askAr: 'نسبة السطح إلى الحجم',
      val: ratio, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(6, ${s})`),
      solEn: `\\(\\text{SA}/V = 6s^2/s^3 = 6/${s} = ${ratio}\\).`, solAr: `النسبة تساوي \\(6/${s} = ${ratio}\\).`,
      figure: i < 4 ? { type: 'plot', title: 'SA:V vs Edge Length', xLabel: 's (um)', yLabel: 'SA/V', xl: [1, 10], yl: [0, 7], fns: [{ expr: '6/x', label: '6/s' }], pts: [{ x: s, y: ratio, label: `s=${s}` }] } : undefined,
    }; },
    (i) => { const C = (i + 1) * 0.2; const ion = (i % 2) + 1; const T = 300; const psiS = Number((-ion * C * 0.083 * T).toFixed(2)); return {
      ctxEn: `osmometer solute potential #${i + 1}`, ctxAr: `جهد المذاب التناضحي #${i + 1}`,
      bodyEn: `an aqueous solution has \\(i = ${ion}\\), \\(C = ${C.toFixed(1)}\\,\\text{M}\\), \\(R = 0.083\\,\\text{L}\\cdot\\text{bar/mol}\\cdot\\text{K}\\), and \\(T = ${T}\\,\\text{K}\\)`,
      bodyAr: `محلول مائي له \\(i = ${ion}\\) و\\(C = ${C.toFixed(1)}\\,\\text{M}\\) عند \\(300\\,\\text{K}\\)`,
      askEn: 'the solute potential \\(\\Psi_s\\) in bars', askAr: 'جهد المذاب بالبار',
      val: psiS, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(-${ion} * ${Math.round(C * 10)} * 83 * ${T}, 10000)`),
      solEn: `\\(\\Psi_s = -iCRT = -(${ion})(${C.toFixed(1)})(0.083)(300) = ${psiS}\\,\\text{bar}\\).`, solAr: `جهد المذاب \\(${psiS}\\,\\text{bar}\\).`,
    }; },
    (i) => { const psiS = -(4 + i * 0.8); const psiP = 1.5 + (i % 4) * 0.5; const psi = Number((psiS + psiP).toFixed(1)); return {
      ctxEn: `plant parenchyma water potential #${i + 1}`, ctxAr: `الجهد المائي لخلية نباتية #${i + 1}`,
      bodyEn: `a turgid leaf cell has solute potential \\(\\Psi_s = ${psiS.toFixed(1)}\\,\\text{bar}\\) and pressure potential \\(\\Psi_p = +${psiP.toFixed(1)}\\,\\text{bar}\\)`,
      bodyAr: `خلية نباتية منتفخة جهد مذابها \\(${psiS.toFixed(1)}\\) وجهد ضغطها \\(+${psiP.toFixed(1)}\\) بار`,
      askEn: 'the total water potential \\(\\Psi\\) in bars', askAr: 'الجهد المائي الكلي بالبار',
      val: psi, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(psiS * 10)} + ${Math.round(psiP * 10)}, 10)`),
      solEn: `\\(\\Psi = \\Psi_s + \\Psi_p = ${psiS.toFixed(1)} + ${psiP.toFixed(1)} = ${psi.toFixed(1)}\\,\\text{bar}\\).`, solAr: `الجهد المائي الكلي \\(${psi.toFixed(1)}\\) بار.`,
    }; },
    (i) => { const m0 = 20 + (i % 2) * 5; const dm = 1 + i; const m1 = m0 + dm; const pct = Number(((dm / m0) * 100).toFixed(0)); return {
      ctxEn: `potato-core dialysis percent mass change #${i + 1}`, ctxAr: `نسبة تغير كتلة نسيج البطاطس #${i + 1}`,
      bodyEn: `a potato core changes from initial mass \\(${m0}\\,\\text{g}\\) to final mass \\(${m1}\\,\\text{g}\\) in hypotonic solution`,
      bodyAr: `تتغير كتلة أسطوانة بطاطس من \\(${m0}\\,\\text{g}\\) إلى \\(${m1}\\,\\text{g}\\)`,
      askEn: 'the percent mass gain (%)', askAr: 'النسبة المئوية لزيادة الكتلة (%)',
      val: pct, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational((${m1} - ${m0}) * 100, ${m0})`),
      solEn: `\\(\\%\\Delta m = ((${m1}-${m0})/${m0})\\times 100 = ${pct}\\%\\).`, solAr: `نسبة الزيادة \\(${pct}\\%\\).`,
    }; },
    (i) => { const rList = [1, 2, 3, 4, 5, 6, 10, 12, 15, 20]; const r = rList[i]; const ratio = Number((3 / r).toFixed(2)); return {
      ctxEn: `spherical coccus SA:V calculation #${i + 1}`, ctxAr: `نسبة السطح إلى الحجم لبكتيريا كروية #${i + 1}`,
      bodyEn: `a spherical bacterium has radius \\(r = ${r}\\,\\mu\\text{m}\\)`,
      bodyAr: `بكتيريا كروية نصف قطرها \\(${r}\\,\\mu\\text{m}\\)`,
      askEn: 'the SA:V ratio (\\(3/r\\)) in \\(\\mu\\text{m}^{-1}\\)', askAr: 'نسبة المساحة إلى الحجم',
      val: ratio, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(3, ${r})`),
      solEn: `For a sphere, \\(4\\pi r^2 / (\\tfrac{4}{3}\\pi r^3) = 3/r = 3/${r} = ${ratio}\\).`, solAr: `النسبة تساوي \\(${ratio}\\).`,
    }; },
    (i) => { const cycles = 4 + i * 3; const na = 3 * cycles; return {
      ctxEn: `Na+/K+ ATPase active transport #${i + 1}`, ctxAr: `مضخة الصوديوم والبوتاسيوم #${i + 1}`,
      bodyEn: `the plasma-membrane \\(\\text{Na}^+/\\text{K}^+\\) pump hydrolyzes \\(${cycles}\\) ATP molecules`,
      bodyAr: `تحلل مضخة الصوديوم والبوتاسيوم \\(${cycles}\\) جزيء ATP`,
      askEn: 'the total \\(\\text{Na}^+\\) ions exported out of the cell', askAr: 'عدد أيونات الصوديوم المضخوخة للخارج',
      val: na, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(3 * ${cycles})`),
      solEn: `Each ATP exports 3 \\(\\text{Na}^+\\): \\(3(${cycles}) = ${na}\\).`, solAr: `يُضخ \\(${na}\\) أيون صوديوم.`,
    }; },
    (i) => { const dC = 2 + i; const A = 4 + (i % 3); const flux = dC * A * 5; return {
      ctxEn: `Fick diffusion flux across membrane #${i + 1}`, ctxAr: `تدفق الانتشار عبر الغشاء #${i + 1}`,
      bodyEn: `diffusion rate scales as \\(J = 5 A \\Delta C\\) with area \\(A = ${A}\\,\\text{cm}^2\\) and gradient \\(\\Delta C = ${dC}\\,\\text{mM}\\)`,
      bodyAr: `يتبع التدفق \\(J = 5 A \\Delta C\\) لمساحة \\(${A}\\) وتدرج \\(${dC}\\)`,
      askEn: 'the net diffusion flux \\(J\\)', askAr: 'صافي تدفق الانتشار',
      val: flux, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(5 * ${A} * ${dC})`),
      solEn: `\\(J = 5(${A})(${dC}) = ${flux}\\).`, solAr: `التدفق يساوي \\(${flux}\\).`,
    }; },
    (i) => { const dPsi = 2 + i * 0.5; const psiOut = -1.5; const psiCell = Number((psiOut - dPsi).toFixed(1)); return {
      ctxEn: `equilibrium turgor pressure potential #${i + 1}`, ctxAr: `ضغط الامتلاء عند الاتزان التناضحي #${i + 1}`,
      bodyEn: `a plant cell with \\(\\Psi_s = ${psiCell.toFixed(1)}\\,\\text{bar}\\) equilibrates in an open beaker of \\(\\Psi = ${psiOut}\\,\\text{bar}\\)`,
      bodyAr: `تتزن خلية نباتية جهد مذابها \\(${psiCell.toFixed(1)}\\) في كأس جهده \\(${psiOut}\\) بار`,
      askEn: 'the equilibrium pressure potential \\(\\Psi_p\\) in bars', askAr: 'جهد الضغط عند الاتزان بالبار',
      val: dPsi, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(psiOut * 10)} - ${Math.round(psiCell * 10)}, 10)`),
      solEn: `At equilibrium \\(\\Psi_p = \\Psi_{\\text{out}} - \\Psi_s = ${psiOut} - (${psiCell.toFixed(1)}) = +${dPsi.toFixed(1)}\\,\\text{bar}\\).`, solAr: `جهد الضغط \\(+${dPsi.toFixed(1)}\\) بار.`,
    }; },
  ],
  'apbio-u3': [
    (i) => { const g = 2 + i; const atp = g * 32; return {
      ctxEn: `aerobic respiration ATP yield #${i + 1}`, ctxAr: `حصيلة ATP للتنفس الهوائي #${i + 1}`,
      bodyEn: `complete aerobic oxidation yields \\(32\\,\\text{ATP}\\) per glucose for \\(${g}\\) moles of glucose`,
      bodyAr: `تنتج الأكسدة الهوائية الكاملة \\(32\\,\\text{ATP}\\) لكل جزيء جلوكوز من أصل \\(${g}\\) مول`,
      askEn: 'the total moles of ATP synthesized', askAr: 'مجموع مولات ATP المنتجة',
      val: atp, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${g} * 32)`),
      solEn: `\\(${g} \\times 32 = ${atp}\\,\\text{mol ATP}\\).`, solAr: `المجموع \\(${atp}\\) مول ATP.`,
    }; },
    (i) => { const g = 3 + i * 2; const atp = g * 2; return {
      ctxEn: `anaerobic fermentation net ATP #${i + 1}`, ctxAr: `صافي ATP للتخمر اللاهوائي #${i + 1}`,
      bodyEn: `yeast cells ferment \\(${g}\\) glucose molecules via glycolysis and ethanol fermentation`,
      bodyAr: `تخمر خلايا الخميرة \\(${g}\\) جزيء جلوكوز لا هوائياً`,
      askEn: 'the net ATP molecules produced', askAr: 'صافي جزيئات ATP المنتجة',
      val: atp, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${g} * 2)`),
      solEn: `Fermentation yields 2 net ATP/glucose: \\(2(${g}) = ${atp}\\).`, solAr: `صافي ATP يساوي \\(${atp}\\).`,
    }; },
    (i) => { const co2 = 6 * (i + 1); const atp = 3 * co2; return {
      ctxEn: `Calvin cycle ATP demand #${i + 1}`, ctxAr: `استهلاك ATP في حلقة كالفن #${i + 1}`,
      bodyEn: `chloroplasts fix \\(${co2}\\) molecules of \\(\\text{CO}_2\\) into carbohydrate via the Calvin cycle (3 ATP per \\(\\text{CO}_2\\))`,
      bodyAr: `تثبت البلاستيدات \\(${co2}\\) جزيء CO2 في حلقة كالفن بمعدل 3 ATP لكل جزيء`,
      askEn: 'the ATP molecules consumed', askAr: 'عدد جزيئات ATP المستهلكة',
      val: atp, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(3 * ${co2})`),
      solEn: `\\(3 \\times ${co2} = ${atp}\\) ATP.`, solAr: `يُستهلك \\(${atp}\\) جزيء ATP.`,
      figure: i < 4 ? { type: 'table', headers: ['CO2 Fixed', 'ATP Used', 'NADPH Used'], rows: [[`${co2}`, '?', `${2 * co2}`]] } : undefined,
    }; },
    (i) => { const vmax = 40 + i * 10; const km = 5; const s = 5; const v = vmax / 2; return {
      ctxEn: `Michaelis-Menten half-maximal velocity #${i + 1}`, ctxAr: `حركية الإنزيم عند نصف السرعة القصوى #${i + 1}`,
      bodyEn: `an enzyme exhibits \\(V_{\\max} = ${vmax}\\,\\mu\\text{M/s}\\) and \\(K_m = ${km}\\,\\text{mM}\\) at substrate \\([S] = ${s}\\,\\text{mM}\\)`,
      bodyAr: `إنزيم سرعته القصوى \\(${vmax}\\) و\\(K_m = ${km}\\) عند تركيز ركيزة \\(${s}\\)`,
      askEn: 'the initial reaction velocity \\(v_0\\) in \\(\\mu\\text{M/s}\\)', askAr: 'السرعة الابتدائية للتفاعل',
      val: v, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${vmax} * ${s}, ${km} + ${s})`),
      solEn: `At \\([S] = K_m\\), \\(v_0 = V_{\\max}/2 = ${v}\\,\\mu\\text{M/s}\\).`, solAr: `السرعة الابتدائية \\(${v}\\).`,
    }; },
    (i) => { const t1 = 10; const t2 = 30; const p1 = 12 + i * 3; const p2 = p1 + (4 + i) * 20; const rate = (p2 - p1) / (t2 - t1); return {
      ctxEn: `catalase oxygen evolution rate #${i + 1}`, ctxAr: `معدل إنتاج الأكسجين بإنزيم الكاتالاز #${i + 1}`,
      bodyEn: `product rises linearly from \\(${p1}\\,\\text{mL}\\) at \\(t = ${t1}\\,\\text{s}\\) to \\(${p2}\\,\\text{mL}\\) at \\(t = ${t2}\\,\\text{s}\\)`,
      bodyAr: `يرتفع حجم الأكسجين من \\(${p1}\\,\\text{mL}\\) عند \\(10\\,\\text{s}\\) إلى \\(${p2}\\,\\text{mL}\\) عند \\(30\\,\\text{s}\\)`,
      askEn: 'the enzyme reaction rate in mL/s', askAr: 'معدل التفاعل الإنزيمي',
      val: rate, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${p2} - ${p1}, ${t2} - ${t1})`),
      solEn: `\\(\\text{Rate} = (${p2}-${p1})/(${t2}-${t1}) = ${rate}\\,\\text{mL/s}\\).`, solAr: `المعدل يساوي \\(${rate}\\).`,
    }; },
    (i) => { const r1 = 4 + i; const q10 = 2; const r2 = r1 * q10; return {
      ctxEn: `ectotherm Q10 metabolic scaling #${i + 1}`, ctxAr: `معامل Q10 للأيض الحراري #${i + 1}`,
      bodyEn: `respiration rate is \\(${r1}\\,\\text{mL O}_2/\\text{h}\\) at \\(15^\\circ\\text{C}\\) with \\(Q_{10} = 2\\)`,
      bodyAr: `معدل التنفس \\(${r1}\\) عند \\(15^\\circ\\text{C}\\) ومعامل \\(Q_{10}=2\\)`,
      askEn: 'the predicted respiration rate at \\(25^\\circ\\text{C}\\)', askAr: 'معدل التنفس المتوقع عند 25 درجة',
      val: r2, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${r1} * 2)`),
      solEn: `A \\(10^\\circ\\text{C}\\) rise doubles rate: \\(2(${r1}) = ${r2}\\).`, solAr: `يتضاعف المعدل إلى \\(${r2}\\).`,
    }; },
    (i) => { const nadh = 4 + i * 2; const atp = Number((nadh * 2.5).toFixed(1)); return {
      ctxEn: `oxidative phosphorylation NADH yield #${i + 1}`, ctxAr: `الفسفرة التأكسدية لـ NADH #${i + 1}`,
      bodyEn: `mitochondrial chemiosmosis oxidizes \\(${nadh}\\) NADH molecules at \\(2.5\\,\\text{ATP/NADH}\\)`,
      bodyAr: `تؤكسد الميتوكوندريا \\(${nadh}\\) جزيء NADH بمعدل \\(2.5\\,\\text{ATP}\\) لكل جزيء`,
      askEn: 'the ATP molecules generated', askAr: 'عدد جزيئات ATP الناتجة',
      val: atp, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${nadh} * 5, 2)`),
      solEn: `\\(${nadh} \\times 2.5 = ${atp}\\,\\text{ATP}\\).`, solAr: `تنتج \\(${atp}\\) جزيء ATP.`,
    }; },
    (i) => { const o2 = 2 + i; const h2o = 2 * o2; return {
      ctxEn: `photosystem II photolysis stoichiometry #${i + 1}`, ctxAr: `التحلل الضوئي للماء في النظام الضوئي الثاني #${i + 1}`,
      bodyEn: `light reactions evolve \\(${o2}\\) moles of \\(\\text{O}_2\\) gas from water splitting`,
      bodyAr: `تُطلق التفاعلات الضوئية \\(${o2}\\) مول من O2 بتحلل الماء`,
      askEn: 'the moles of \\(\\text{H}_2\\text{O}\\) oxidized', askAr: 'مولات الماء المؤكسدة',
      val: h2o, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2 * ${o2})`),
      solEn: `\\(2\\text{H}_2\\text{O} \\to \\text{O}_2 + 4\\text{H}^+ + 4e^-\\) requires \\(2(${o2}) = ${h2o}\\) mol \\(\\text{H}_2\\text{O}\\).`, solAr: `يتأكسد \\(${h2o}\\) مول ماء.`,
    }; },
  ],
  'apbio-u4': [
    (i) => { const g = 5 + (i % 4); const steps = 2 + (i % 3); const amp = Math.pow(g, steps); return {
      ctxEn: `kinase phosphorylation cascade gain #${i + 1}`, ctxAr: `تضخيم شلال الفسفرة الإنزيمية #${i + 1}`,
      bodyEn: `a signaling cascade has \\(${steps}\\) sequential steps, each activating \\(${g}\\) downstream enzymes`,
      bodyAr: `شلال إشارة مكون من \\(${steps}\\) خطوة تنشط كل منها \\(${g}\\) إنزيمات`,
      askEn: 'the net signal amplification factor', askAr: 'معامل التضخيم الكلي للإشارة',
      val: amp, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${g}**${steps})`),
      solEn: `Amplification \\(= ${g}^{${steps}} = ${amp}\\).`, solAr: `التضخيم يساوي \\(${amp}\\).`,
    }; },
    (i) => { const n = 3 + (i % 6); const cells = Math.pow(2, n); return {
      ctxEn: `exponential mitotic division count #${i + 1}`, ctxAr: `التضاعف الأسي بالانقسام المتساوي #${i + 1}`,
      bodyEn: `a single somatic stem cell completes \\(${n}\\) synchronized mitotic cell cycles`,
      bodyAr: `تُكمل خلية جذعية واحدة \\(${n}\\) دورات انقسام متساوٍ متزامنة`,
      askEn: 'the total genetically identical daughter cells present', askAr: 'العدد الكلي للخلايا البنوية',
      val: cells, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2**${n})`),
      solEn: `\\(N = 2^{${n}} = ${cells}\\).`, solAr: `عدد الخلايا \\(${cells}\\).`,
    }; },
    (i) => { const twoN = 12 + i * 4; const chrm = twoN * 2; return {
      ctxEn: `G2 sister chromatid inventory #${i + 1}`, ctxAr: `جرد الكروماتيدات الشقيقة في G2 #${i + 1}`,
      bodyEn: `a diploid organism (\\(2n = ${twoN}\\)) completes S-phase DNA replication before mitosis`,
      bodyAr: `كائن ثنائي المجموعة الكروموسومية \\(2n = ${twoN}\\) يكمل طور التضاعف S`,
      askEn: 'the number of sister chromatids present in \\(G_2\\)', askAr: 'عدد الكروماتيدات الشقيقة في G2',
      val: chrm, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2 * ${twoN})`),
      solEn: `After S phase, each of the \\(${twoN}\\) chromosomes has 2 chromatids: \\(${chrm}\\).`, solAr: `عدد الكروماتيدات \\(${chrm}\\).`,
    }; },
    (i) => { const tot = 200; const mit = 14 + i * 4; const pct = Number(((mit / tot) * 100).toFixed(1)); return {
      ctxEn: `onion root-tip mitotic index #${i + 1}`, ctxAr: `معامل الانقسام في قمة جذر البصل #${i + 1}`,
      bodyEn: `microscopy counts \\(${mit}\\) dividing cells out of \\(${tot}\\) total meristem cells`,
      bodyAr: `يُحصى \\(${mit}\\) خلية منقسمة من بين \\(${tot}\\) خلية نامية`,
      askEn: 'the mitotic index (%)', askAr: 'معامل الانقسام المئوي (%)',
      val: pct, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${mit} * 100, ${tot})`),
      solEn: `\\((${mit}/${tot}) \\times 100\\% = ${pct}\\%\\).`, solAr: `معامل الانقسام \\(${pct}\\%\\).`,
      figure: i < 4 ? { type: 'table', headers: ['Stage', 'Cell Count'], rows: [['Interphase', `${tot - mit}`], ['Mitosis (M)', `${mit}`]] } : undefined,
    }; },
    (i) => { const hrs = 24; const frac = 10 + i * 5; const tM = Number(((hrs * frac) / 100).toFixed(1)); return {
      ctxEn: `cell-cycle phase duration estimate #${i + 1}`, ctxAr: `تقدير زمن طور الانقسام #${i + 1}`,
      bodyEn: `a 24-hour cell cycle spends \\(${frac}\\%\\) of observed cells in M phase`,
      bodyAr: `تستغرق دورة الخلية 24 ساعة وتقع \\(${frac}\\%\\) من الخلايا في الطور M`,
      askEn: 'the estimated duration of M phase in hours', askAr: 'المدة المقدرة للطور M بالساعات',
      val: tM, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${hrs} * ${frac}, 100)`),
      solEn: `\\(24 \\times ${frac}/100 = ${tM}\\,\\text{h}\\).`, solAr: `المدة تساوي \\(${tM}\\) ساعة.`,
    }; },
    (i) => { const pg = 4 + i * 2; const g2 = pg * 2; return {
      ctxEn: `flow-cytometry DNA mass tracking #${i + 1}`, ctxAr: `قياس كتلة DNA بالتدفق الخلوي #${i + 1}`,
      bodyEn: `a somatic cell in \\(G_1\\) contains \\(${pg}\\,\\text{pg}\\) of nuclear DNA`,
      bodyAr: `تحتوي خلية جسمية في \\(G_1\\) على \\(${pg}\\,\\text{pg}\\) من DNA`,
      askEn: 'the DNA mass (in pg) in a \\(G_2\\) cell prior to cytokinesis', askAr: 'كتلة DNA في طور G2',
      val: g2, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2 * ${pg})`),
      solEn: `DNA doubles during S phase to \\(2(${pg}) = ${g2}\\,\\text{pg}\\).`, solAr: `تتضاعف الكتلة إلى \\(${g2}\\,\\text{pg}\\).`,
    }; },
    (i) => { const lig = 5 + i * 2; const camp = lig * 40; return {
      ctxEn: `GPCR second-messenger cAMP burst #${i + 1}`, ctxAr: `إنتاج cAMP عبر مستقبل GPCR #${i + 1}`,
      bodyEn: `\\(${lig}\\) activated adenylyl cyclase complexes each convert 40 ATP into cAMP per second`,
      bodyAr: `تحوّل \\(${lig}\\) إنزيمات أدينيليل سيكليز نشطة 40 جزيء ATP إلى cAMP في الثانية`,
      askEn: 'the cAMP molecules generated per second', askAr: 'جزيئات cAMP المنتجة في الثانية',
      val: camp, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${lig} * 40)`),
      solEn: `\\(${lig} \\times 40 = ${camp}\\) cAMP/s.`, solAr: `ينتج \\(${camp}\\) جزيء في الثانية.`,
    }; },
    (i) => { const kd = 2 + i; const half = kd; return {
      ctxEn: `ligand-receptor half-saturation #${i + 1}`, ctxAr: `نصف إشباع المستقبل الخلوي #${i + 1}`,
      bodyEn: `a hormone receptor binds ligand with dissociation constant \\(K_d = ${kd}\\,\\text{nM}\\)`,
      bodyAr: `يرتبط مستقبل هرموني بالربيطة بثابت تفكك \\(K_d = ${kd}\\,\\text{nM}\\)`,
      askEn: 'the ligand concentration (in nM) occupying exactly 50% of receptors', askAr: 'تركيز الربيطة اللازم لإشغال 50% من المستقبلات',
      val: half, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${kd})`),
      solEn: `By definition, fractional occupancy equals 0.50 when \\([L] = K_d = ${kd}\\,\\text{nM}\\).`, solAr: `يتحقق نصف الإشباع عند \\(${kd}\\,\\text{nM}\\).`,
    }; },
  ],
  'apbio-u5': [
    (i) => { const n = 3 + (i % 6); const combos = Math.pow(2, n); return {
      ctxEn: `independent assortment gamete diversity #${i + 1}`, ctxAr: `تنوع الأمشاج بالتوزيع المستقل #${i + 1}`,
      bodyEn: `an organism has haploid chromosome number \\(n = ${n}\\) with no crossing over`,
      bodyAr: `كائن حي عدده الأحادي \\(n = ${n}\\) دون عبور وراثي`,
      askEn: 'the number of distinct chromosomal gamete combinations (\\(2^n\\))', askAr: 'عدد التوليفات الكروموسومية الممكنة',
      val: combos, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2**${n})`),
      solEn: `Independent assortment gives \\(2^{${n}} = ${combos}\\) combinations.`, solAr: `عدد التوليفات \\(${combos}\\).`,
    }; },
    (i) => { const tot = 400; const rec = 12 + i * 8; const rf = Number(((rec / tot) * 100).toFixed(1)); return {
      ctxEn: `two-point testcross map distance #${i + 1}`, ctxAr: `المسافة الخريطية من التزاوج الاختباري #${i + 1}`,
      bodyEn: `a testcross yields \\(${rec}\\) recombinant offspring out of \\(${tot}\\) total progeny`,
      bodyAr: `أنتج تزاوج اختباري \\(${rec}\\) فرداً جديد التراكيب من أصل \\(${tot}\\)`,
      askEn: 'the linkage map distance in centimorgans (cM)', askAr: 'المسافة الخريطية بوحدة سنتي مورغان',
      val: rf, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${rec} * 100, ${tot})`),
      solEn: `\\(\\text{RF} = (${rec}/${tot}) \\times 100 = ${rf}\\,\\text{cM}\\).`, solAr: `المسافة الخريطية \\(${rf}\\).`,
      figure: i < 4 ? { type: 'table', headers: ['Phenotype Class', 'Offspring'], rows: [['Parental', `${tot - rec}`], ['Recombinant', `${rec}`]] } : undefined,
    }; },
    (i) => { const E = 100; const d = 10 + i * 2; const chi = Number(((2 * d * d) / E).toFixed(2)); return {
      ctxEn: `1:1 testcross chi-square goodness-of-fit #${i + 1}`, ctxAr: `اختبار مربع كاي للتزاوج الاختباري #${i + 1}`,
      bodyEn: `a 1:1 cross of 200 offspring yields \\(${E + d}\\) dominant and \\(${E - d}\\) recessive (expected 100 each)`,
      bodyAr: `تزاوج متوقع 1:1 من 200 فرد أعطى \\(${E + d}\\) سائد و\\(${E - d}\\) متنحي`,
      askEn: 'the chi-square statistic \\(\\chi^2\\)', askAr: 'قيمة إحصائية مربع كاي',
      val: chi, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(2 * ${d}**2, ${E})`),
      solEn: `\\(\\chi^2 = ${d}^2/100 + (-${d})^2/100 = ${chi}\\).`, solAr: `قيمة مربع كاي \\(${chi}\\).`,
    }; },
    (i) => { const n = 160 + i * 40; const dom = (3 * n) / 4; return {
      ctxEn: `monohybrid heterozygous cross expectation #${i + 1}`, ctxAr: `التوقع المظهري للتزاوج أحادي الهجين #${i + 1}`,
      bodyEn: `crossing \\(Aa \\times Aa\\) produces \\(${n}\\) viable ${ORG[i][0]} progeny`,
      bodyAr: `تزاوج \\(Aa \\times Aa\\) أنتج \\(${n}\\) فرداً`,
      askEn: 'the expected number of dominant-phenotype offspring', askAr: 'العدد المتوقع للأفراد ذوي الطراز السائد',
      val: dom, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(3 * ${n}, 4)`),
      solEn: `\\(\\tfrac{3}{4}(${n}) = ${dom}\\).`, solAr: `العدد المتوقع \\(${dom}\\).`,
    }; },
    (i) => { const n = 320 + i * 160; const dRec = n / 16; return {
      ctxEn: `dihybrid double-recessive expectation #${i + 1}`, ctxAr: `توقع المتنحي المزدوج في التزاوج الثنائي #${i + 1}`,
      bodyEn: `an unlinked dihybrid cross \\(AaBb \\times AaBb\\) yields \\(${n}\\) total progeny`,
      bodyAr: `تزاوج ثنائي هجين غير مرتبط \\(AaBb \\times AaBb\\) أنتج \\(${n}\\) فرداً`,
      askEn: 'the expected number of \\(aabb\\) offspring', askAr: 'العدد المتوقع لطراز aabb',
      val: dRec, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${n}, 16)`),
      solEn: `\\(\\tfrac{1}{16}(${n}) = ${dRec}\\).`, solAr: `العدد المتوقع \\(${dRec}\\).`,
    }; },
    (i) => { const twoN = 14 + i * 4; const gam = twoN / 2; return {
      ctxEn: `meiosis II haploid chromosome count #${i + 1}`, ctxAr: `عدد الكروموسومات في الأمشاج #${i + 1}`,
      bodyEn: `a diploid germline cell with \\(2n = ${twoN}\\) completes normal meiosis I and II`,
      bodyAr: `خلية جرثومية ثنائية المجموعة \\(2n = ${twoN}\\) تكمل الانقسام المنصف`,
      askEn: 'the number of chromosomes in each mature gamete', askAr: 'عدد الكروموسومات في كل مشيج',
      val: gam, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${twoN}, 2)`),
      solEn: `Meiosis halves ploidy to \\(n = ${twoN}/2 = ${gam}\\).`, solAr: `العدد الأحادي \\(${gam}\\).`,
    }; },
    (i) => { const classes = 2 + (i % 5); const df = classes - 1; return {
      ctxEn: `chi-square degrees of freedom #${i + 1}`, ctxAr: `درجات الحرية في اختبار مربع كاي #${i + 1}`,
      bodyEn: `a genetic hypothesis tests \\(${classes}\\) distinct phenotypic categories`,
      bodyAr: `فرضية وراثية تختبر \\(${classes}\\) فئات مظهرية مميزة`,
      askEn: 'the degrees of freedom (df) for the chi-square table', askAr: 'عدد درجات الحرية',
      val: df, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${classes} - 1)`),
      solEn: `\\(\\text{df} = k - 1 = ${classes} - 1 = ${df}\\).`, solAr: `درجات الحرية \\(${df}\\).`,
    }; },
    (i) => { const n = 80 + i * 20; const sons = n / 2; return {
      ctxEn: `X-linked recessive carrier-mother cross #${i + 1}`, ctxAr: `توارث صفة متنحية مرتبطة بالكروموسوم X #${i + 1}`,
      bodyEn: `a carrier female (\\(X^A X^a\\)) and unaffected male (\\(X^A Y\\)) model \\(${n}\\) male offspring`,
      bodyAr: `تزاوج أنثى حاملة للصفة وذكر سليم لتوقع \\(${n}\\) من الذكور`,
      askEn: 'the expected number of affected male offspring', askAr: 'العدد المتوقع للذكور المصابين',
      val: sons, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${n}, 2)`),
      solEn: `50% of sons inherit \\(X^a\\): \\(${n}/2 = ${sons}\\).`, solAr: `العدد المتوقع \\(${sons}\\).`,
    }; },
  ],
  'apbio-u6': [
    (i) => { const aa = 80 + i * 15; const nt = 3 * (aa + 1); return {
      ctxEn: `mRNA coding-region length #${i + 1}`, ctxAr: `طول المنطقة المشفرة في mRNA #${i + 1}`,
      bodyEn: `a mature eukaryotic mRNA encodes a \\(${aa}\\)-amino-acid polypeptide plus one stop codon`,
      bodyAr: `يشفر mRNA ناضج سلسلة من \\(${aa}\\) حمضاً أمينياً إضافة إلى كودون إيقاف واحد`,
      askEn: 'the minimum coding nucleotides in the open reading frame', askAr: 'الحد الأدنى لعدد النيوكليوتيدات المشفرة',
      val: nt, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(3 * (${aa} + 1))`),
      solEn: `\\(3(${aa} + 1) = ${nt}\\) nucleotides.`, solAr: `عدد النيوكليوتيدات \\(${nt}\\).`,
    }; },
    (i) => { const cyc = 4 + (i % 6); const copies = Math.pow(2, cyc); return {
      ctxEn: `PCR exponential DNA amplification #${i + 1}`, ctxAr: `تضخيم DNA بتفاعل البوليميراز المتسلسل #${i + 1}`,
      bodyEn: `a single target DNA duplex undergoes \\(${cyc}\\) complete PCR amplification cycles`,
      bodyAr: `تخضع نسخة DNA واحدة لـ \\(${cyc}\\) دورات تضخيم متكاملة`,
      askEn: 'the theoretical number of DNA copies produced', askAr: 'العدد النظري لنسخ DNA الناتجة',
      val: copies, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2**${cyc})`),
      solEn: `PCR doubles copies each cycle: \\(2^{${cyc}} = ${copies}\\).`, solAr: `عدد النسخ \\(${copies}\\).`,
      figure: i < 4 ? { type: 'plot', title: 'PCR Amplification', xLabel: 'Cycle', yLabel: 'Copies', xl: [0, 8], yl: [0, 300], fns: [{ expr: '2^x', label: '2^n' }], pts: [{ x: cyc, y: copies, label: `n=${cyc}` }] } : undefined,
    }; },
    (i) => { const cuts = 2 + (i % 5); const frags = cuts + 1; return {
      ctxEn: `linear DNA restriction-digest gel bands #${i + 1}`, ctxAr: `شظايا القطع الإنزيمي لـ DNA خطي #${i + 1}`,
      bodyEn: `a linear DNA molecule possesses \\(${cuts}\\) distinct EcoRI recognition sites`,
      bodyAr: `يحتوي جزيء DNA خطي على \\(${cuts}\\) مواقع تعرف متمايزة لإنزيم القطع`,
      askEn: 'the number of restriction fragments visible on an agarose gel', askAr: 'عدد الشظايا الظاهرة على الهلام',
      val: frags, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${cuts} + 1)`),
      solEn: `Cutting a linear strand \\(${cuts}\\) times produces \\(${cuts} + 1 = ${frags}\\) fragments.`, solAr: `ينتج \\(${frags}\\) شظايا.`,
    }; },
    (i) => { const pre = 1800 + i * 200; const intr = 400 + i * 50; const mat = pre - intr; return {
      ctxEn: `pre-mRNA intron splicing length #${i + 1}`, ctxAr: `طول mRNA الناضج بعد التضفير #${i + 1}`,
      bodyEn: `a primary transcript of \\(${pre}\\) nucleotides has \\(${intr}\\) nucleotides of introns excised`,
      bodyAr: `نسخة أولية طولها \\(${pre}\\) نيوكليوتيد يُزال منها \\(${intr}\\) نيوكليوتيد من الإنترونات`,
      askEn: 'the spliced exon length in nucleotides', askAr: 'طول الإكسونات المتصلة بالنيوكليوتيدات',
      val: mat, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${pre} - ${intr})`),
      solEn: `\\(${pre} - ${intr} = ${mat}\\) nt.`, solAr: `الطول الناضج \\(${mat}\\).`,
    }; },
    (i) => { const cuts = 3 + (i % 5); return {
      ctxEn: `circular plasmid restriction fragments #${i + 1}`, ctxAr: `شظايا البلازميد الحلقي #${i + 1}`,
      bodyEn: `a closed circular bacterial plasmid contains \\(${cuts}\\) unique BamHI cut sites`,
      bodyAr: `يحتوي بلازميد بكتيري حلقي على \\(${cuts}\\) مواقع قطع فريدة`,
      askEn: 'the number of linear fragments generated upon complete digestion', askAr: 'عدد الشظايا الناتجة عن الهضم الكامل',
      val: cuts, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${cuts})`),
      solEn: `A circular molecule cut \\(${cuts}\\) times yields exactly \\(${cuts}\\) fragments.`, solAr: `ينتج \\(${cuts}\\) شظايا.`,
    }; },
    (i) => { const col = 120 + i * 30; const ug = 0.2; const eff = col / ug; return {
      ctxEn: `bacterial transformation efficiency #${i + 1}`, ctxAr: `كفاءة التحول البكتيري #${i + 1}`,
      bodyEn: `plating all cells transformed with \\(${ug}\\,\\mu\\text{g}\\) of plasmid DNA yields \\(${col}\\) ampicillin-resistant colonies`,
      bodyAr: `زراعة خلايا محولة بـ \\(${ug}\\,\\mu\\text{g}\\) من البلازميد تعطي \\(${col}\\) مستعمرة مقاومة`,
      askEn: 'the transformation efficiency in transformants per \\(\\mu\\text{g}\\)', askAr: 'كفاءة التحول لكل ميكروغرام',
      val: eff, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${col} * 10, 2)`),
      solEn: `\\(${col} / 0.2 = ${eff}\\) transformants/\\(\\mu\\text{g}\\).`, solAr: `الكفاءة تساوي \\(${eff}\\).`,
    }; },
    (i) => { const cod = 45 + i * 12; const aa = cod - 1; return {
      ctxEn: `polypeptide length from codon count #${i + 1}`, ctxAr: `طول السلسلة الببتيدية من الكودونات #${i + 1}`,
      bodyEn: `an open reading frame spans \\(${cod}\\) contiguous triplets including the terminal stop codon`,
      bodyAr: `إطار قراءة مفتوح يشمل \\(${cod}\\) ثلاثية متتالية ضمنها كودون الإيقاف`,
      askEn: 'the number of amino acids incorporated into the nascent protein', askAr: 'عدد الأحماض الأمينية في البروتين',
      val: aa, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${cod} - 1)`),
      solEn: `The stop codon specifies no amino acid, leaving \\(${cod} - 1 = ${aa}\\).`, solAr: `عدد الأحماض \\(${aa}\\).`,
    }; },
    (i) => { const n = 3 + (i % 4); const iso = Math.pow(2, n); return {
      ctxEn: `alternative splicing isoform count #${i + 1}`, ctxAr: `عدد النظائر البروتينية بالتضفير البديل #${i + 1}`,
      bodyEn: `a pre-mRNA contains \\(${n}\\) independently optional cassette exons (each either included or skipped)`,
      bodyAr: `يحتوي النسخ الأولي على \\(${n}\\) إكسونات اختيارية مستقلة`,
      askEn: 'the maximum distinct mRNA splice isoforms possible', askAr: 'أقصى عدد من نظائر mRNA الممكنة',
      val: iso, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(2**${n})`),
      solEn: `\\(2^{${n}} = ${iso}\\) distinct isoforms.`, solAr: `أقصى عدد هو \\(${iso}\\).`,
    }; },
  ],
  'apbio-u7': [
    (i) => { const q = Number((0.1 + i * 0.05).toFixed(2)); const p = Number((1 - q).toFixed(2)); const het = Number((2 * p * q).toFixed(4)); return {
      ctxEn: `Hardy-Weinberg heterozygote frequency #${i + 1}`, ctxAr: `تكرار الهجين في هاردي-واينبرغ #${i + 1}`,
      bodyEn: `a population in Hardy-Weinberg equilibrium has recessive allele frequency \\(q = ${q.toFixed(2)}\\)`,
      bodyAr: `جماعة في اتزان هاردي-واينبرغ تكرار أليلها المتنحي \\(q = ${q.toFixed(2)}\\)`,
      askEn: 'the heterozygote carrier frequency \\(2pq\\)', askAr: 'تكرار الأفراد الهجينة 2pq',
      val: het, dec: 4, sympy_cert: H.sympyRatCert(`sp.Rational(2 * ${Math.round(p * 100)} * ${Math.round(q * 100)}, 10000)`),
      solEn: `\\(p = 1 - ${q.toFixed(2)} = ${p.toFixed(2)}\\), so \\(2pq = 2(${p.toFixed(2)})(${q.toFixed(2)}) = ${het}\\).`, solAr: `تكرار الهجين \\(${het}\\).`,
      figure: i < 4 ? { type: 'plot', title: 'Hardy-Weinberg 2pq', xLabel: 'q', yLabel: '2pq', xl: [0, 1], yl: [0, 0.6], fns: [{ expr: '2*x*(1-x)', label: '2pq' }], pts: [{ x: q, y: het, label: `q=${q}` }] } : undefined,
    }; },
    (i) => { const q2List = [0.01, 0.04, 0.09, 0.16, 0.25, 0.36, 0.49, 0.64, 0.81, 0.04]; const q2 = q2List[i]; const q = Math.sqrt(q2); const p = Number((1 - q).toFixed(2)); return {
      ctxEn: `dominant allele frequency from recessive phenotype #${i + 1}`, ctxAr: `تكرار الأليل السائد من الطراز المتنحي #${i + 1}`,
      bodyEn: `in an equilibrium ${ORG[i][0]} population, \\(${Math.round(q2 * 100)}\\%\\) exhibit the recessive phenotype (\\(q^2 = ${q2}\\))`,
      bodyAr: `في جماعة متزنة يظهر \\(${Math.round(q2 * 100)}\\%\\) الطراز المتنحي`,
      askEn: 'the dominant allele frequency \\(p\\)', askAr: 'تكرار الأليل السائد p',
      val: p, dec: 2, sympy_cert: H.sympyRatCert(`1 - sp.sqrt(sp.Rational(${Math.round(q2 * 100)}, 100))`),
      solEn: `\\(q = \\sqrt{${q2}} = ${q.toFixed(1)}\\), hence \\(p = 1 - q = ${p.toFixed(2)}\\).`, solAr: `تكرار الأليل السائد \\(${p.toFixed(2)}\\).`,
    }; },
    (i) => { const AA = 30 + i * 5; const Aa = 40; const aa = 100 - AA - Aa; const p = Number(((2 * AA + Aa) / 200).toFixed(3)); return {
      ctxEn: `direct allele counting in diploid sample #${i + 1}`, ctxAr: `العد المباشر للأليلات في عينة #${i + 1}`,
      bodyEn: `a sample of 100 diploid individuals contains \\(${AA}\\) \\(AA\\), \\(${Aa}\\) \\(Aa\\), and \\(${aa}\\) \\(aa\\)`,
      bodyAr: `عينة من 100 فرد تحوي \\(${AA}\\) من AA و\\(${Aa}\\) من Aa و\\(${aa}\\) من aa`,
      askEn: 'the exact frequency of allele \\(A\\)', askAr: 'تكرار الأليل A',
      val: p, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(2*${AA} + ${Aa}, 200)`),
      solEn: `\\(p = (2(${AA}) + ${Aa}) / 200 = ${p}\\).`, solAr: `تكرار الأليل \\(${p}\\).`,
    }; },
    (i) => { const wMax = 80; const w = 20 + i * 6; const rel = Number((w / wMax).toFixed(3)); return {
      ctxEn: `relative evolutionary fitness calculation #${i + 1}`, ctxAr: `حساب اللياقة التطورية النسبية #${i + 1}`,
      bodyEn: `genotype \\(aa\\) averages \\(${w}\\) surviving offspring compared to \\(${wMax}\\) for the fittest genotype`,
      bodyAr: `ينتج الطراز aa متوسط \\(${w}\\) نسلاً حياً مقابل \\(${wMax}\\) للأكثر لياقة`,
      askEn: 'the relative fitness \\(w\\) of genotype \\(aa\\)', askAr: 'اللياقة النسبية للطراز aa',
      val: rel, dec: 3, sympy_cert: H.sympyRatCert(`sp.Rational(${w}, ${wMax})`),
      solEn: `\\(w = ${w}/${wMax} = ${rel}\\).`, solAr: `اللياقة النسبية \\(${rel}\\).`,
    }; },
    (i) => { const d = 6 + i * 3; const r = 3; const mya = d / (2 * r); return {
      ctxEn: `molecular clock divergence dating #${i + 1}`, ctxAr: `تأريخ التباعد بالساعة الجزيئية #${i + 1}`,
      bodyEn: `two sister lineages differ by \\(${d}\\) neutral substitutions at a clock rate of \\(3\\) substitutions per million years per lineage`,
      bodyAr: `يختلف خطان تطوريان بـ \\(${d}\\) استبدالاً محايداً بمعدل 3 استبدالات لكل مليون سنة لكل خط`,
      askEn: 'the time since their common ancestor in million years (Ma)', askAr: 'الزمن منذ السلف المشترك بالمليون سنة',
      val: mya, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${d}, 6)`),
      solEn: `Total divergence rate is \\(2(3)=6\\)/Ma, so \\(t = ${d}/6 = ${mya}\\,\\text{Ma}\\).`, solAr: `الزمن يساوي \\(${mya}\\) مليون سنة.`,
    }; },
    (i) => { const N = 1000; const q = 0.2 + (i % 5) * 0.1; const carriers = Math.round(2 * q * (1 - q) * N); return {
      ctxEn: `expected carrier count in Hardy-Weinberg #${i + 1}`, ctxAr: `عدد حاملي الأليل المتنحي #${i + 1}`,
      bodyEn: `in a Hardy-Weinberg population of \\(N = ${N}\\) individuals with \\(q = ${q.toFixed(1)}\\)`,
      bodyAr: `في جماعة متزنة عددها \\(${N}\\) وتكرار الأليل المتنحي \\(q = ${q.toFixed(1)}\\)`,
      askEn: 'the expected number of heterozygous carriers', askAr: 'العدد المتوقع للأفراد الهجينة',
      val: carriers, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(2 * ${Math.round(q * 10)} * ${Math.round((1 - q) * 10)} * ${N}, 100)`),
      solEn: `\\(2pqN = 2(${(1 - q).toFixed(1)})(${q.toFixed(1)})(${N}) = ${carriers}\\).`, solAr: `العدد المتوقع \\(${carriers}\\).`,
    }; },
    (i) => { const hl = 5730; const k = 1 + (i % 4); const age = hl * k; return {
      ctxEn: `radiocarbon fossil age estimation #${i + 1}`, ctxAr: `تأريخ الأحافير بالكربون المشع #${i + 1}`,
      bodyEn: `a fossil retains \\(1/${Math.pow(2, k)}\\) of its initial \\(^{14}\\text{C}\\) (half-life \\(5730\\,\\text{yr}\\))`,
      bodyAr: `تحتفظ أحفورة بنسبة \\(1/${Math.pow(2, k)}\\) من الكربون-14 الابتدائي`,
      askEn: 'the estimated fossil age in years', askAr: 'العمر المقدر للأحفورة بالسنوات',
      val: age, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${hl} * ${k})`),
      solEn: `\\(${k}\\) half-lives elapsed: \\(${k} \\times 5730 = ${age}\\,\\text{yr}\\).`, solAr: `عمر الأحفورة \\(${age}\\) سنة.`,
    }; },
    (i) => { const n = 4 + i; const clades = n - 1; return {
      ctxEn: `rooted phylogenetic tree internal nodes #${i + 1}`, ctxAr: `العقد الداخلية في الشجرة التطورية #${i + 1}`,
      bodyEn: `a fully resolved bifurcating rooted cladogram displays \\(${n}\\) terminal taxa`,
      bodyAr: `شجرة تطورية ثنائية التفرع متجذرة تضم \\(${n}\\) أصنوفة طرفية`,
      askEn: 'the number of internal branching nodes representing common ancestors', askAr: 'عدد العقد الداخلية الممثلة للأسلاف المشتركة',
      val: clades, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${n} - 1)`),
      solEn: `A binary rooted tree with \\(${n}\\) leaves has \\(${n} - 1 = ${clades}\\) internal nodes.`, solAr: `عدد العقد الداخلية \\(${clades}\\).`,
    }; },
  ],
  'apbio-u8': [
    (i) => { const r = Number((0.2 + (i % 4) * 0.1).toFixed(1)); const K = 1000; const N = 200 + i * 50; const dN = Number((r * N * (K - N) / K).toFixed(2)); return {
      ctxEn: `logistic population growth rate #${i + 1}`, ctxAr: `معدل النمو اللوجستي للجماعة #${i + 1}`,
      bodyEn: `a population with \\(r_{\\max} = ${r.toFixed(1)}\\,\\text{yr}^{-1}\\) and carrying capacity \\(K = ${K}\\) currently stands at \\(N = ${N}\\)`,
      bodyAr: `جماعة حيوية \\(r_{\\max} = ${r.toFixed(1)}\\) وسعتها الاستيعابية \\(K = ${K}\\) وحجمها الحالي \\(N = ${N}\\)`,
      askEn: 'the instantaneous growth rate \\(dN/dt\\) in individuals/yr', askAr: 'معدل النمو اللحظي dN/dt',
      val: dN, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(r * 10)} * ${N} * (${K} - ${N}), 10 * ${K})`),
      solEn: `\\(dN/dt = r_{\\max}N(K-N)/K = (${r.toFixed(1)})(${N})(${K - N})/${K} = ${dN}\\).`, solAr: `معدل النمو يساوي \\(${dN}\\).`,
      figure: i < 4 ? { type: 'plot', title: 'Logistic Growth Rate', xLabel: 'N', yLabel: 'dN/dt', xl: [0, 1000], yl: [0, 150], fns: [{ expr: `${r}*x*(1-x/1000)`, label: 'dN/dt' }], pts: [{ x: N, y: dN, label: `N=${N}` }] } : undefined,
    }; },
    (i) => { const gpp = 1200 + i * 150; const resp = 450 + i * 50; const npp = gpp - resp; return {
      ctxEn: `ecosystem net primary productivity #${i + 1}`, ctxAr: `الإنتاجية الأولية الصافية للنظام البيئي #${i + 1}`,
      bodyEn: `a forest canopy records \\(\\text{GPP} = ${gpp}\\,\\text{kcal/m}^2\\cdot\\text{yr}\\) and autotroph respiration \\(R = ${resp}\\,\\text{kcal/m}^2\\cdot\\text{yr}\\)`,
      bodyAr: `سجل نظام غابي إنتاجية إجمالية \\(${gpp}\\) وتنفساً ذاتياً \\(${resp}\\)`,
      askEn: 'the net primary productivity (NPP) in \\(\\text{kcal/m}^2\\cdot\\text{yr}\\)', askAr: 'الإنتاجية الأولية الصافية',
      val: npp, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${gpp} - ${resp})`),
      solEn: `\\(\\text{NPP} = \\text{GPP} - R = ${gpp} - ${resp} = ${npp}\\).`, solAr: `الإنتاجية الصافية \\(${npp}\\).`,
    }; },
    (i) => { const prod = 10000 * (i + 1); const sec = prod / 100; return {
      ctxEn: `10% ecological trophic energy pyramid #${i + 1}`, ctxAr: `هرم انتقال الطاقة الغذائي #${i + 1}`,
      bodyEn: `primary producers capture \\(${prod}\\,\\text{kJ}\\) of chemical energy with 10% transfer per trophic step`,
      bodyAr: `تخزن المنتجات الأولية \\(${prod}\\,\\text{kJ}\\) مع انتقال 10% في كل مستوى غذائي`,
      askEn: 'the energy available to secondary consumers (in kJ)', askAr: 'الطاقة المتاحة للمستهلكات الثانوية',
      val: sec, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${prod}, 100)`),
      solEn: `Two trophic transfers: \\(${prod} \\times 0.1^2 = ${sec}\\,\\text{kJ}\\).`, solAr: `الطاقة المتاحة \\(${sec}\\,\\text{kJ}\\).`,
    }; },
    (i) => { const n1 = 40 + i * 2; const n2 = 60 - i * 2; const sdi = Number((1 - ((n1 / 100) ** 2 + (n2 / 100) ** 2)).toFixed(4)); return {
      ctxEn: `Simpson diversity index assay #${i + 1}`, ctxAr: `مؤشر سيمبسون للتنوع الحيوي #${i + 1}`,
      bodyEn: `a two-species meadow quadrat of 100 individuals contains \\(${n1}\\) of species A and \\(${n2}\\) of species B`,
      bodyAr: `عينة من 100 فرد تحوي \\(${n1}\\) من النوع A و\\(${n2}\\) من النوع B`,
      askEn: 'the Simpson Diversity Index \\(1 - \\sum (n/N)^2\\)', askAr: 'قيمة مؤشر سيمبسون للتنوع',
      val: sdi, dec: 4, sympy_cert: H.sympyRatCert(`1 - sp.Rational(${n1}**2 + ${n2}**2, 10000)`),
      solEn: `\\(D = 1 - ((${n1}/100)^2 + (${n2}/100)^2) = ${sdi}\\).`, solAr: `مؤشر سيمبسون \\(${sdi}\\).`,
    }; },
    (i) => { const B = 60 + i * 8; const D = 20 + i * 3; const N = 1000; const r = Number(((B - D) / N).toFixed(3)); return {
      ctxEn: `per-capita population growth rate #${i + 1}`, ctxAr: `معدل النمو الفردي للجماعة #${i + 1}`,
      bodyEn: `a population of \\(N = ${N}\\) records \\(B = ${B}\\) births and \\(D = ${D}\\) deaths in one year`,
      bodyAr: `سجلت جماعة من \\(${N}\\) فرداً \\(${B}\\) ولادة و\\(${D}\\) وفاة خلال عام`,
      askEn: 'the per-capita growth rate \\(r = (B - D)/N\\)', askAr: 'معدل النمو الفردي r',
      val: r, dec: 3, sympy_cert: H.sympyRatCert(`sp.Rational(${B} - ${D}, ${N})`),
      solEn: `\\(r = (${B} - ${D}) / ${N} = ${r}\\).`, solAr: `معدل النمو الفردي \\(${r}\\).`,
    }; },
    (i) => { const M = 40 + i * 5; const C = 50; const R = 10; const N = (M * C) / R; return {
      ctxEn: `Lincoln-Petersen mark-recapture estimate #${i + 1}`, ctxAr: `تقدير حجم الجماعة بالوسم وإعادة الإمساك #${i + 1}`,
      bodyEn: `ecologists mark \\(M = ${M}\\) beetles, later capture \\(C = ${C}\\), and find \\(R = ${R}\\) marked`,
      bodyAr: `يوسم العلماء \\(${M}\\) خنفساء ثم يمسكون \\(${C}\\) منها \\(${R}\\) موسومة`,
      askEn: 'the estimated total population size \\(N\\)', askAr: 'الحجم المقدر للجماعة الحيوية',
      val: N, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${M} * ${C}, ${R})`),
      solEn: `\\(N = MC/R = (${M})(${C})/${R} = ${N}\\).`, solAr: `الحجم المقدر \\(${N}\\).`,
    }; },
    (i) => { const K = 400 + i * 100; const nMax = K / 2; return {
      ctxEn: `maximum sustainable yield population size #${i + 1}`, ctxAr: `حجم الجماعة عند أقصى معدل نمو #${i + 1}`,
      bodyEn: `a fishery follows logistic growth with carrying capacity \\(K = ${K}\\) fish`,
      bodyAr: `مصيدة أسماك تتبع النمو اللوجستي بسعة استيعابية \\(K = ${K}\\)`,
      askEn: 'the population size \\(N\\) maximizing \\(dN/dt\\)', askAr: 'حجم الجماعة الذي يعظّم معدل النمو',
      val: nMax, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${K}, 2)`),
      solEn: `Logistic \\(dN/dt\\) peaks at \\(N = K/2 = ${nMax}\\).`, solAr: `يبلغ النمو ذروته عند \\(${nMax}\\).`,
    }; },
    (i) => { const assim = 120 + i * 20; const resp = 90 + i * 10; const prod = assim - resp; return {
      ctxEn: `secondary consumer net production #${i + 1}`, ctxAr: `الإنتاج الصافي للمستهلك الثانوي #${i + 1}`,
      bodyEn: `an herbivore assimilates \\(${assim}\\,\\text{J}\\) of food and expends \\(${resp}\\,\\text{J}\\) in cellular respiration`,
      bodyAr: `يستوعب آكل أعشاب \\(${assim}\\,\\text{J}\\) ويستهلك \\(${resp}\\,\\text{J}\\) في التنفس`,
      askEn: 'the net secondary production allocated to new biomass (in J)', askAr: 'الإنتاج الصافي للكتلة الحيوية الجديدة',
      val: prod, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${assim} - ${resp})`),
      solEn: `\\(\\text{Production} = ${assim} - ${resp} = ${prod}\\,\\text{J}\\).`, solAr: `الإنتاج الصافي \\(${prod}\\,\\text{J}\\).`,
    }; },
  ],
};

const CONCEPTS = {
  'apbio-u1': [
    ['Hydrogen bonding & water cohesion', 'الروابط الهيدروجينية وتماسك الماء', 'Polarity of O–H bonds enables intermolecular hydrogen bonding that drives cohesion, adhesion, high specific heat, and ice flotation', 'قطبية الروابط تسمح بروابط هيدروجينية تسبب التماسك والسعة الحرارية العالية وطفو الجليد', [['Covalent bonds break when water evaporates', 'تنكسر الروابط التساهمية عند التبخر'], ['Nonpolar attractions make ice denser than liquid water', 'الجليد أكثر كثافة من الماء السائل'], ['Water lacks dipoles at physiological pH', 'يفقد الماء قطبيته عند الرقم الفسيولوجي']]],
    ['Protein tertiary structure & R-group folding', 'البنية الثالثية للبروتين وطي المجموعات الجانبية', 'Hydrophobic R-groups fold inward away from cytosol while ionic, hydrogen, and disulfide bonds stabilize the 3D active site', 'تطوى المجموعات الكارهة للماء للداخل وتثبت الروابط الأيونية والهيدروجينية وثنائية الكبريتيد البنية ثلاثية الأبعاد', [['Peptide bonds alone dictate tertiary folding', 'الروابط الببتيدية وحدها تحدد الطي الثالثي'], ['Hydrophilic side chains bury inside the nonpolar core', 'تدفن السلاسل المحبة للماء في اللب غير القطبي'], ['Primary sequence changes never alter tertiary shape', 'تغير التسلسل الأولي لا يؤثر على الشكل']]],
    ['Antiparallel DNA strand directionality', 'التوازي المتعاكس لشريطي DNA', 'DNA strands run antiparallel (5′-to-3′ opposite 3′-to-5′) with purines pairing strictly with pyrimidines to keep helix width constant', 'يمتد الشريطان بتعاكس مع اقتران البيورين بالبيريميدين للحفاظ على قطر اللولب', [['Both strands run 5′-to-3′ in the same direction', 'يمتد الشريطان في الاتجاه نفسه'], ['Purines pair with purines across the helix', 'يقترن البيورين مع البيورين'], ['Phosphodiester bonds join complementary nitrogenous bases', 'تربط الروابط الفوسفاتية القواعد المتقابلة']]],
    ['Phospholipid amphipathic bilayer assembly', 'تجمع طبقة الفوسفوليبيدات المزدوجة', 'Hydrophilic phosphate heads face aqueous extracellular and cytosolic phases while hydrophobic fatty-acid tails shield inward', 'تواجه الرؤوس المحبة للماء الوسط المائي وتختبئ الذيول الكارهة للماء في الداخل', [['Fatty acid tails face outward toward water', 'تواجه الذيول الدهنية الماء للخارج'], ['Phosphate heads are nonpolar and hydrophobic', 'رؤوس الفوسفات غير قطبية كارهة للماء'], ['Covalent cross-links lock phospholipids rigidly in place', 'تربط روابط تساهمية الفوسفوليبيدات بصلابة']]],
    ['Unsaturated cis-fatty acids & fluidity', 'الأحماض الدهنية غير المشبعة وسيولة الغشاء', 'Cis double bonds introduce kinks in hydrocarbon tails that prevent tight packing and preserve fluidity at low temperatures', 'تحدث الروابط المزدوجة انثناءات تمنع التراص وتبقي الغشاء سائلاً في البرد', [['Double bonds straighten tails to increase melting point', 'تزيد الروابط المزدوجة التراص'], ['Saturated tails increase fluidity in freezing water', 'تزيد الذيول المشبعة السيولة في البرد'], ['Cholesterol completely halts all membrane fluidity', 'يوقف الكوليسترول سيولة الغشاء تماماً']]],
    ['Nucleic acid vs protein elemental tags', 'التمييز العنصري بين الأحماض النووية والبروتينات', 'Phosphorus resides in nucleic acid sugar-phosphate backbones whereas sulfur characterizes cysteine/methionine in proteins', 'يميز الفوسفور الأحماض النووية بينما يميز الكبريت البروتينات', [['DNA contains abundant sulfur in its backbone', 'يحتوي DNA على كبريت وفير'], ['Proteins contain phosphorus in every peptide bond', 'تحوي البروتينات فوسفوراً في كل رابطة ببتيدية'], ['Carbohydrates contain high nitrogen and phosphorus', 'تحوي الكربوهيدرات نيتروجيناً وفوسفوراً']]],
    ['Cellulose vs starch glycosidic geometry', 'الاختلاف البنيوي بين السليلوز والنشا', 'Beta-1,4 linkages in cellulose flip alternating glucose units into rigid H-bonded fibrils indigestible by human amylase', 'روابط بيتا في السليلوز تصنع أليافاً صلبة لا تهضمها إنزيمات الإنسان', [['Starch and cellulose have identical alpha-1,4 bonds', 'للنشا والسليلوز الروابط نفسها'], ['Humans hydrolyze cellulose faster than glycogen', 'يهضم الإنسان السليلوز أسرع من الغليكوجين'], ['Cellulose is a branched animal storage polymer', 'السليلوز بوليمر تخزيني حيواني متفرع']]],
    ['Denaturation & loss of biological function', 'تمسخ البروتين وفقدان وظيفته', 'Extreme pH or heat disrupts noncovalent secondary/tertiary interactions, unfolding the active site without breaking peptide bonds', 'تفكك الحرارة أو pH المتطرف الروابط غير التساهمية فيفقد الموقع النشط شكله دون كسر الروابط الببتيدية', [['Mild heat breaks every covalent peptide bond immediately', 'تكسر الحرارة كل الروابط الببتيدية فوراً'], ['Denatured enzymes always accelerate catalysis', 'تسرّع الإنزيمات المتمسخة التفاعل'], ['Primary amino acid sequence is scrambled by pH shifts', 'يتغير ترتيب الأحماض الأمينية بتغير pH']]],
  ],
  'apbio-u2': [
    ['Endomembrane protein secretion pathway', 'مسار إفراز البروتينات في الغشاء الداخلي', 'Secretory proteins synthesize on rough ER ribosomes, fold in the ER lumen, modify in Golgi cisternae, and exit via exocytotic vesicles', 'تُصنع البروتينات الإفرازية على الشبكة الخشنة وتُعدل في غولجي وتُفرز بالحويصلات', [['Smooth ER synthesizes secretory polypeptides directly', 'تصنع الشبكة الملساء البروتينات الإفرازية'], ['Lysosomes ship finished proteins directly to the nucleus', 'ترسل الليسوسومات البروتينات للنواة'], ['Golgi bodies translate mRNA into amino acids', 'يترجم جهاز غولجي mRNA إلى بروتينات']]],
    ['Endosymbiotic origin of mitochondria & chloroplasts', 'نظرية التعايش الداخلي للميتوكوندريا والبلاستيدات', 'Double membranes, circular prokaryotic DNA, 70S ribosomes, and binary fission confirm bacterial endosymbiotic ancestry', 'الأغشية المزدوجة وDNA الحلقي وريبوسومات 70S تثبت الأصل البكتيري المتعايش', [['Mitochondria lack ribosomes and DNA entirely', 'تفتقر الميتوكوندريا إلى DNA والريبوسومات'], ['Chloroplasts have single membranes derived from lysosomes', 'للبلاستيدات غشاء مفرد من الليسوسومات'], ['Eukaryotic nuclei originated from engulfed viruses', 'نشأت النواة من فيروسات مبتلعة']]],
    ['Selective permeability & facilitated diffusion', 'النفاذية الاختيارية والانتشار الميسر', 'Small nonpolar molecules cross the lipid bilayer directly, whereas ions and polar solutes require specific channel or carrier proteins down their gradient', 'تعبر الجزيئات غير القطبية مباشرة بينما تحتاج الأيونات قنوات بروتينية مع التدرج', [['Charged ions diffuse freely through hydrophobic tails', 'تعبر الأيونات المشحونة اللب الكاره للماء بسهولة'], ['Facilitated diffusion consumes ATP directly', 'يستهلك الانتشار الميسر ATP مباشرة'], ['Aquaporins pump water against its water-potential gradient', 'تضخ الأكوابورينات الماء عكس تدرجه']]],
    ['Tonicity & osmotic response in plant vs animal cells', 'الأسموزية في الخلايا النباتية والحيوانية', 'In hypotonic solution, animal cells lyse whereas walled plant cells become turgid; in hypertonic solution, plant cells plasmolyze', 'في الوسط منخفض التركيز تنفجر الخلية الحيوانية وتمتلئ النباتية، وفي عالي التركيز تنكمش النباتية', [['Plant cells burst rapidly in pure distilled water', 'تنفجر الخلايا النباتية في الماء المقطر'], ['Water moves from lower water potential to higher water potential', 'يتحرك الماء من الجهد الأقل إلى الأعلى'], ['Hypertonic environments cause animal cells to swell and lyse', 'يسبب الوسط عالي التركيز انفجار الخلية الحيوانية']]],
    ['Compartmentalization & lysosomal pH isolation', 'التقسيم الخلوي وعزل بيئة الليسوسوم', 'Internal membranes partition incompatible metabolic pathways, isolating acidic hydrolytic enzymes inside lysosomes from neutral cytosol', 'تفصل الأغشية الداخلية المسارات الأيضية وتعزل الإنزيمات الحمضية داخل الليسوسومات', [['Prokaryotes contain extensive membrane-bound lysosomes', 'تحوي بدائيات النوى ليسوسومات غشائية'], ['Lysosomal enzymes function best at strongly basic pH 10', 'تعمل إنزيمات الليسوسوم أفضل عند pH 10'], ['Internal membranes shrink total metabolic surface area', 'تقلل الأغشية الداخلية مساحة التفاعل']]],
    ['Surface-area-to-volume exchange constraint', 'قيد نسبة السطح إلى الحجم في تبادل المواد', 'Smaller cells and microvilli/cristae folds maximize SA:V ratio, accelerating nutrient uptake and waste diffusion', 'تعظم الخلايا الصغيرة والانثناءات نسبة السطح للحجم فتسرع التبادل', [['Larger spherical cells have higher SA:V ratios', 'للخلايا الأكبر نسبة سطح إلى حجم أعلى'], ['Flattening a cell reduces its surface area per volume', 'تسطيح الخلية يقلل نسبة السطح للحجم'], ['Diffusion speed increases with longer intracellular distance', 'تزداد سرعة الانتشار بزيادة المسافة']]],
    ['Active transport & proton-pump cotransport', 'النقل النشط والنقل المشترك بمضخة البروتون', 'ATP-driven proton pumps establish an electrochemical gradient that powers secondary cotransport of sucrose or ions uphill', 'تبني مضخات البروتون تدرجاً كهروكيميائياً يشغّل النقل المشترك عكس التدرج', [['Cotransport operates without any ATP expenditure anywhere', 'يعمل النقل المشترك دون استهلاك ATP مطلقاً'], ['Active transport always moves solutes down their gradient', 'ينقل النقل النشط المذاب مع تدرجه'], ['Electrochemical gradients depend solely on temperature', 'يعتمد التدرج الكهروكيميائي على الحرارة فقط']]],
    ['Contractile vacuole osmoregulation in protists', 'الفجوة المنقبضة والتنظيم الأسموزي', 'Freshwater protists live in hypotonic water and expend ATP to pump excess osmotic water out via contractile vacuoles', 'تضخ الطلائعيات في المياه العذبة الماء الزائد للخارج باستخدام الفجوة المنقبضة وATP', [['Contractile vacuoles pump salt inward in saltwater', 'تضخ الفجوة المنقبضة الملح للداخل'], ['Water exits freshwater protists spontaneously by osmosis', 'يخرج الماء تلقائياً من طلائعيات المياه العذبة'], ['Contractile vacuole pulsing speeds up in hypertonic brine', 'يتسارع نبض الفجوة في الماء شديد الملوحة']]],
  ],
  'apbio-u3': [
    ['Enzyme activation energy & ΔG invariance', 'طاقة التنشيط وثبات طاقة غيبس للإنزيم', 'Enzymes stabilize the transition state to lower activation energy without altering overall ΔG or reaction equilibrium', 'تخفض الإنزيمات طاقة التنشيط بتثبيت الحالة الانتقالية دون تغيير ΔG أو الاتزان', [['Enzymes make endergonic reactions spontaneous by lowering ΔG', 'تحول الإنزيمات التفاعلات غير التلقائية لتلقائية'], ['Enzymes are permanently consumed during catalysis', 'تُستهلك الإنزيمات نهائياً أثناء التفاعل'], ['Enzymes raise activation energy to speed reactions', 'ترفع الإنزيمات طاقة التنشيط']]],
    ['Competitive vs noncompetitive enzyme inhibition', 'التثبيط التنافسي مقابل غير التنافسي', 'Competitive inhibitors bind the active site and are overcome by high substrate, whereas noncompetitive inhibitors bind allosterically and lower Vmax', 'يرتبط المثبط التنافسي بالموقع النشط ويُتغلب عليه بزيادة الركيزة بينما يخفض غير التنافسي السرعة القصوى', [['Adding excess substrate fully reverses noncompetitive inhibition', 'تعكس زيادة الركيزة التثبيط غير التنافسي'], ['Competitive inhibitors permanently destroy Vmax', 'يدمر المثبط التنافسي السرعة القصوى'], ['Allosteric regulators bind exclusively inside the active site', 'ترتبط المنظمات الألوستيرية بالموقع النشط فقط']]],
    ['Mitochondrial proton gradient & chemiosmosis', 'تدرج البروتون والأسموزية الكيميائية', 'Electron transport pumps H+ into the intermembrane space, creating a proton-motive force that drives ATP synthase as H+ flows back to the matrix', 'يضخ نقل الإلكترون البروتونات للفراغ بين الغشائي فيشغل تدفقها العائد إنزيم بناء ATP', [['H+ is pumped out of the intermembrane space into the matrix', 'تُضخ البروتونات نحو الحشوة'], ['Oxygen directly phosphorylates ADP without ATP synthase', 'يفسفر الأكسجين ADP مباشرة'], ['Uncoupling inner membrane permeability boosts ATP synthesis', 'زيادة نفاذية الغشاء الداخلي للبروتون ترفع إنتاج ATP']]],
    ['Photosynthetic light reactions vs Calvin cycle coupling', 'اقتران التفاعلات الضوئية وحلقة كالفن', 'Thylakoid light reactions generate ATP and NADPH (releasing O2 from water) that power CO2 carbon fixation into G3P in the stroma', 'تنتج التفاعلات الضوئية ATP وNADPH في الثايلاكويد لتشغيل تثبيت CO2 في اللحمة', [['Calvin cycle releases O2 gas by splitting CO2', 'تطلق حلقة كالفن الأكسجين بتفكيك CO2'], ['Light reactions fix CO2 directly inside the cytosol', 'تثبت التفاعلات الضوئية CO2 في السيتوسول'], ['Chloroplasts produce NADH instead of NADPH', 'تنتج البلاستيدات NADH بدلاً من NADPH']]],
    ['Fermentation role in regenerating NAD+', 'دور التخمر في تجديد NAD+', 'Fermentation reduces pyruvate or acetaldehyde to oxidize NADH back to NAD+, allowing glycolysis to continue producing 2 ATP without oxygen', 'يؤكسد التخمر NADH إلى NAD+ لاستمرار التحلل السكري وإنتاج 2 ATP دون أكسجين', [['Fermentation generates 32 ATP inside the mitochondria', 'ينتج التخمر 32 ATP في الميتوكوندريا'], ['Fermentation directly synthesizes additional ATP in its final step', 'يصنع التخمر ATP في خطوته الأخيرة'], ['Fermentation requires O2 as the terminal electron acceptor', 'يتطلب التخمر الأكسجين كمستقبل أخير']]],
    ['ATP energetic coupling to endergonic work', 'اقتران تحلل ATP بالعمليات الماصة للطاقة', 'Exergonic ATP hydrolysis transfers a phosphate group to phosphorylate substrates, making coupled cellular work overall exergonic', 'ينقل تحلل ATP الطارد للطاقة مجموعة فوسفات لجعل التفاعل المقترن تلقائياً', [['ATP stores energy exclusively inside its adenine ring', 'يخزن ATP الطاقة في حلقة الأدينين'], ['ATP hydrolysis is strongly endergonic under cellular conditions', 'تحلل ATP ماص للطاقة بشدة'], ['Cells stockpile massive kilogram reserves of ATP', 'تخزن الخلايا كميات ضخمة من ATP']]],
    ['Action spectrum & chlorophyll pigment absorption', 'طيف الامتصاص وطيف الفعالية للكلوروفيل', 'Chlorophylls a and b absorb blue-violet and red wavelengths strongly while reflecting green light, matching the O2 evolution action spectrum', 'يمتص الكلوروفيل الضوء الأزرق والأحمر ويعكس الأخضر بما يطابق طيف الفعالية', [['Green light drives the highest rate of photosynthesis', 'يحقق الضوء الأخضر أعلى معدل بناء ضوئي'], ['Accessory carotenoids block all light absorption', 'تمنع الكاروتينويدات امتصاص الضوء'], ['Chlorophyll absorbs primarily infrared wavelengths', 'يمتص الكلوروفيل الأشعة تحت الحمراء أساساً']]],
    ['Feedback inhibition in metabolic pathways', 'التثبيط الراجع في المسارات الأيضية', 'The final product of a biosynthetic pathway binds allosterically to an early enzyme, preventing wasteful overproduction', 'يرتبط الناتج النهائي ألوستيرياً بإنزيم مبكر في المسار لمنع الإفراط في الإنتاج', [['End products irreversibly denature all cellular ribosomes', 'يمسخ الناتج النهائي كل الريبوسومات'], ['Feedback inhibition accelerates substrate consumption indefinitely', 'يسرع التثبيط الراجع استهلاك الركيزة'], ['Positive feedback maintains steady metabolite concentrations', 'يحافظ التنظيم الموجب على ثبات التراكيز']]],
  ],
  'apbio-u4': [
    ['Signal transduction specificity & receptor location', 'خصوصية نقل الإشارة وموقع المستقبل', 'Hydrophilic ligands bind plasma-membrane receptors to trigger second-messenger cascades, whereas nonpolar steroid hormones bind intracellular receptors', 'ترتبط الربيطات المحبة للماء بمستقبلات غشائية بينما تعبر الهرمونات الستيرويدية لمستقبلات داخلية', [['Steroid hormones cannot cross the phospholipid bilayer', 'لا تعبر الستيرويدات طبقة الدهون'], ['Every cell responds identically to the same circulating hormone', 'تستجيب كل الخلايا بشكل متطابق للهرمون نفسه'], ['Peptide hormones bind directly to chromosomal DNA', 'ترتبط الهرمونات الببتيدية بالـ DNA مباشرة']]],
    ['Negative vs positive physiological feedback loops', 'التغذية الراجعة السالبة مقابل الموجبة', 'Negative feedback (insulin/glucagon blood glucose) restores a set point, whereas positive feedback (oxytocin labor, fruit ripening) amplifies a response to completion', 'تعيد التغذية السالبة المتغير لنقطة الضبط بينما تضخم الموجبة الاستجابة حتى تكتمل', [['Blood glucose regulation is a positive feedback loop', 'تنظيم سكر الدم تغذية راجعة موجبة'], ['Positive feedback dampens oscillations around homeostasis', 'تخمد التغذية الموجبة التذبذبات'], ['Negative feedback pushes body temperature away from set point', 'تدفع التغذية السالبة الحرارة بعيداً عن نقطة الضبط']]],
    ['Cyclin-CDK regulation of cell-cycle checkpoints', 'تنظيم نقاط فحص دورة الخلية بالسايكلين وCDK', 'Cyclin concentrations rise and fall across the cycle, activating constant-level CDKs to phosphorylate targets governing G1/S and G2/M transitions', 'يتغير تركيز السايكلين دورياً لتنشيط CDK الثابت وتمرير نقاط الفحص', [['CDK concentration fluctuates while cyclin stays constant', 'يتغير CDK بينما يبقى السايكلين ثابتاً'], ['G1 checkpoint triggers only after cytokinesis finishes', 'تعمل نقطة G1 بعد انقسام السيتوبلازم'], ['Mitosis proceeds normally when MPF activity is zero', 'يستمر الانقسام عند انعدام نشاط MPF']]],
    ['Proto-oncogenes vs tumor suppressor mutations', 'الطلائع المسرطنة مقابل كابحات الأورام', 'Gain-of-function mutations in proto-oncogenes act dominantly like a stuck accelerator, whereas loss-of-function mutations in tumor suppressors (p53) disable braking', 'تعمل طفرات تفعيل الجينات المسرطنة كدواسة عالقة بينما تعطل طفرات كابحات الأورام المكابح', [['Tumor suppressors promote uncontrolled cell division when active', 'تحفز كابحات الأورام الانقسام العشوائي'], ['Loss of p53 function prevents cancer progression', 'فقدان p53 يمنع تطور السرطان'], ['Oncogenes trigger apoptosis whenever DNA is damaged', 'تحفز الجينات المسرطنة الموت المبرمج']]],
    ['Local paracrine vs long-distance endocrine signaling', 'الإشارة الموضعية مقابل الصماء بعيدة المدى', 'Paracrine and synaptic signals diffuse across short distances to neighboring target cells, whereas endocrine hormones travel via the bloodstream', 'تنتشر الإشارات الموضعية لمسافات قصيرة بينما تنتقل الهرمونات الصماء عبر مجرى الدم', [['Endocrine hormones cross only synaptic clefts', 'تعبر الهرمونات الصماء الشق التشابكي فقط'], ['Juxtacrine signaling requires bloodstream circulation', 'تتطلب الإشارة المباشرة الدورة الدموية'], ['Gap junctions transmit hormones between distant organs', 'تنقل الوصلات الفجوية الهرمونات بين أعضاء متباعدة']]],
    ['Phosphatase termination of signaling cascades', 'إيقاف شلال الإشارة بإنزيمات الفوسفاتاز', 'Protein phosphatases strip phosphate groups from activated kinases, resetting the signaling pathway once ligand dissociates', 'تزيل إنزيمات الفوسفاتاز مجموعات الفوسفات لإطفاء الشلال وإعادة ضبط الخلية', [['Kinases permanently lock pathways in the ON state', 'تقفل الكينازات المسار للأبد'], ['Phosphatases add ATP phosphate groups to activate kinases', 'تضيف الفوسفاتاز الفوسفات لتنشيط الكينازات'], ['Signal termination requires destroying the entire cell', 'يتطلب إنهاء الإشارة تدمير الخلية']]],
    ['Mitotic spindle checkpoint & anaphase separation', 'نقطة فحص المغزل وانفصال الكروماتيدات', 'The M checkpoint verifies kinetochore microtubule attachment on every chromosome before separase cleaves cohesin to begin anaphase', 'تتحقق نقطة M من ارتباط الأنيبيبات بكل حيز حركي قبل شطر الكوهيسين في الطور الانفصالي', [['Sister chromatids separate during prophase', 'تنفصل الكروماتيدات في الطور التمهيدي'], ['DNA replicates again between metaphase and anaphase', 'يتضاعف DNA بين الاستوائي والانفصالي'], ['Cytokinesis occurs identically via cleavage furrow in plants', 'تنقسم الخلية النباتية بأخدود انقسام']]],
    ['Apoptosis & developmental morphogenesis', 'الموت الخلوي المبرمج والتشكل الجنيني', 'Controlled caspase-mediated apoptosis removes interdigital webbing and damaged cells without provoking inflammatory lysis', 'يزيل الموت المبرمج المضبوط الخلايا التالفة والأغشية الجنينية دون التهاب', [['Apoptosis causes violent cell rupture and tissue necrosis', 'يسبب الموت المبرمج انفجار الخلية والنخر'], ['Apoptosis never occurs during normal embryonic development', 'لا يحدث الموت المبرمج في التطور الطبيعي'], ['Caspases stimulate rapid mitotic proliferation', 'تحفز الكاسبيزات الانقسام السريع']]],
  ],
  'apbio-u5': [
    ['Meiosis I crossing over & genetic variation', 'العبور الوراثي في المنصف الأول والتنوع', 'Synapsis and crossing over between nonsister chromatids in prophase I plus independent assortment in metaphase I generate vast recombinant variation', 'يولد العبور في التمهيدي الأول والتوزيع المستقل في الاستوائي الأول تنوعاً وراثياً واسعاً', [['Crossing over occurs between identical sister chromatids', 'يحدث العبور بين الكروماتيدات الشقيقة المتطابقة'], ['Homologous chromosomes separate during meiosis II', 'تنفصل الكروموسومات المتماثلة في المنصف الثاني'], ['Meiosis produces two genetically identical diploid cells', 'ينتج المنصف خليتين ثنائيتين متطابقتين']]],
    ['Nondisjunction & aneuploidy outcomes', 'عدم الانفصال واختلال الصيغة الكروموسومية', 'Failure of homologous pairs (meiosis I) or sister chromatids (meiosis II) to separate yields gametes with n+1 or n-1 chromosomes', 'يؤدي فشل الانفصال في المنصف الأول أو الثاني إلى أمشاج زائدة أو ناقصة الكروموسومات', [['Nondisjunction in meiosis II affects all four gametes', 'يؤثر عدم الانفصال في المنصف الثاني على كل الأمشاج'], ['Trisomy arises from normal mitotic cytokinesis', 'ينشأ التثلث الصبغي من انقسام متساوٍ طبيعي'], ['Nondisjunction only alters mitochondrial DNA', 'يغير عدم الانفصال DNA الميتوكوندريا فقط']]],
    ['Linked genes & deviation from 9:3:3:1', 'الجينات المرتبطة والانحراف عن 9:3:3:1', 'Genes close on the same chromosome assort together, producing excess parental phenotypes and fewer recombinants than Mendel predicts', 'تميل الجينات القريبة على الكروموسوم نفسه للانتقال معاً فينتج فائض من الطرز الأبوية', [['Linked genes always yield 50% recombinant progeny', 'تعطي الجينات المرتبطة 50% تراكيب جديدة'], ['Recombination frequency can exceed 80% for two loci', 'تتجاوز نسبة العبور 80% بين موقعين'], ['Linked genes sit on nonhomologous chromosomes', 'تقع الجينات المرتبطة على كروموسومات مختلفة']]],
    ['Extranuclear maternal inheritance', 'الوراثة غير النووية الأمومية', 'Mitochondrial and chloroplast genes are transmitted exclusively through the egg cytoplasm, so affected mothers pass traits to all offspring', 'تُورّث جينات الميتوكوندريا والبلاستيدات عبر سيتوبلازم البويضة من الأم لجميع الأبناء', [['Fathers transmit mitochondrial mutations to all sons', 'ينقل الأب طفرات الميتوكوندريا لأبنائه'], ['Chloroplast genes segregate in strict Mendelian 3:1 ratios', 'تنعزل جينات البلاستيدات بنسبة 3:1'], ['Mitochondrial traits skip generations like recessive alleles', 'تتخطى صفات الميتوكوندريا الأجيال']]],
    ['Phenotypic plasticity & environmental influence', 'اللدونة المظهرية وتأثير البيئة', 'Identical genotypes can express distinct phenotypes (hydrangea flower color with soil pH, Himalayan rabbit fur with temperature) under different environments', 'قد يُظهر الطراز الجيني الواحد طرزاً مظهرية مختلفة تبعاً للبيئة', [['Environment permanently rewrites nuclear DNA sequence', 'تعيد البيئة كتابة تسلسل DNA النووي'], ['Phenotype depends solely on genotype with zero environmental role', 'يعتمد الطراز المظهري على الجينات فقط'], ['Plastic traits violate central dogma transcription rules', 'تخالف الصفات اللدنة العقيدة المركزية']]],
    ['Chi-square null hypothesis rejection rule', 'قاعدة رفض الفرضية الصفرية في مربع كاي', 'If calculated chi-square exceeds the critical value at p = 0.05, reject the null hypothesis that deviations occurred by random chance alone', 'إذا تجاوزت قيمة مربع كاي القيمة الحرجة تُرفض الفرضية الصفرية', [['A larger chi-square value confirms closer fit to expected ratios', 'كلما كبرت قيمة مربع كاي دلّت على تطابق أفضل'], ['Null hypothesis is rejected whenever chi-square is below critical value', 'تُرفض الفرضية الصفرية عندما تكون القيمة أقل من الحرجة'], ['Chi-square tests require percentages rather than raw counts', 'يستخدم مربع كاي النسب المئوية لا الأعداد الخام']]],
    ['Epistasis vs polygenic inheritance', 'التفوق الجيني مقابل الوراثة متعددة الجينات', 'Epistasis occurs when one gene masks expression of another locus, whereas polygenic traits display continuous quantitative variation across many additive loci', 'يخفي جين تعبير آخر في التفوق الجيني بينما تنتج الوراثة متعددة الجينات تدرجاً مستمراً', [['Epistasis always produces a smooth bell-shaped continuum', 'يعطي التفوق الجيني توزيعاً متصلاً دائماً'], ['Human height is governed by a single Mendelian allele pair', 'يتحكم زوج أليلات واحد في طول الإنسان'], ['Codominance masks the recessive allele completely', 'تخفي السيادة المشتركة أحد الأليلين تماماً']]],
    ['Pedigree deduction of autosomal vs X-linked traits', 'استنتاج نمط التوارث من شجرة النسب', 'Unaffected parents having an affected daughter prove autosomal recessive inheritance; affected fathers passing to all daughters and no sons indicate X-linked dominant', 'إنجاب أبوين سليمين لبنت مصابة يثبت الصفة الجسدية المتنحية وانتقالها من الأب لكل البنات فقط يدل على X السائدة', [['Affected fathers pass X-linked traits directly to their sons', 'ينقل الأب صفات X لأبنائه الذكور'], ['Two affected parents can never have an unaffected child', 'لا ينجب أبوان مصابان طفلاً سليماً أبداً'], ['Autosomal recessive traits appear in every single generation', 'تظهر الصفات المتنحية في كل جيل بالضرورة']]],
  ],
  'apbio-u6': [
    ['Semiconservative DNA replication & lagging strand', 'التضاعف شبه المحافظ والسلسلة المتأخرة', 'DNA polymerase III extends only 5′-to-3′, synthesizing the leading strand continuously and the lagging strand as RNA-primed Okazaki fragments sealed by ligase', 'يبني بوليميراز DNA في الاتجاه 5′-3′ فقط فتُبنى المتأخرة كشظايا أوكازاكي يربطها الليغاز', [['DNA polymerase synthesizes the lagging strand 3′-to-5′', 'يبني البوليميراز السلسلة المتأخرة من 3′ إلى 5′'], ['Helicase joins Okazaki fragments covalently', 'يربط الهيليكاز شظايا أوكازاكي'], ['DNA polymerase initiates synthesis without an RNA primer', 'يبدأ بوليميراز DNA دون بادئ RNA']]],
    ['Eukaryotic pre-mRNA processing modifications', 'معالجة mRNA الأولي في حقيقيات النوى', 'Addition of a 5′ GTP cap, 3′ poly-A tail, and spliceosome intron removal protect mRNA from degradation and enable nuclear export', 'تحمي القبعة 5′ وذيل poly-A وإزالة الإنترونات mRNA وتسمح بخروجه للترجمة', [['Prokaryotic mRNA undergoes extensive spliceosome intron removal', 'تُزال الإنترونات بكثرة في بدائيات النوى'], ['Exons are discarded while introns are translated into protein', 'تُحذف الإكسونات وتُترجم الإنترونات'], ['Translation begins inside the nucleus before transcription ends', 'تبدأ الترجمة داخل النواة في حقيقيات النوى']]],
    ['Prokaryotic lac operon dual control', 'التنظيم المزدوج لأوبيرون اللاكتوز', 'Allolactose inactivates the lac repressor (inducible control) while low glucose raises cAMP-CAP to maximally activate transcription', 'يعطل الألولاكتوز الكابح بينما يرفع انخفاض الجلوكوز معقد cAMP-CAP لتنشيط النسخ بقوة', [['High glucose maximizes lac operon transcription via CAP', 'يزيد ارتفاع الجلوكوز نسخ أوبيرون اللاكتوز'], ['Lactose binds the operator DNA directly to block RNA polymerase', 'يرتبط اللاكتوز بالمشغل لإيقاف النسخ'], ['The trp operon is inducible whereas lac is repressible', 'أوبيرون التربتوفان محفَّز واللاكتوز مثبَّط']]],
    ['Epigenetic histone acetylation & DNA methylation', 'التنظيم فوق الجيني وأستلة الهستونات', 'Histone acetylation loosens euchromatin to increase transcription, whereas heavy DNA cytosine methylation compacts heterochromatin and silences genes', 'تفكك أستلة الهستونات الكروماتين لتنشيط النسخ بينما تكثف الميثلة الكروماتين وتكتم الجينات', [['Histone acetylation permanently mutates DNA bases', 'تسبب أستلة الهستونات طفرات في القواعد'], ['DNA methylation opens promoter regions for RNA polymerase', 'تفتح ميثلة DNA المحفز للنسخ'], ['Differentiated cell types possess completely different DNA genomes', 'تمتلك الخلايا المتمايزة جينومات مختلفة تماماً']]],
    ['Point mutations: silent, missense, nonsense & frameshift', 'الطفرات النقطية وإزاحة الإطار', 'Insertions or deletions not divisible by 3 shift the downstream reading frame, typically creating premature stop codons and nonfunctional proteins', 'تزيح الإضافات أو الحذوفات غير المضاعفة لـ 3 إطار القراءة فتنتج بروتيناً مبتوراً', [['Silent mutations alter every downstream amino acid', 'تغير الطفرة الصامتة كل الأحماض اللاحقة'], ['Single-base substitutions always cause frameshifts', 'تسبب استبدالات القاعدة الواحدة إزاحة إطار دائماً'], ['Nonsense mutations elongate the polypeptide indefinitely', 'تطيل الطفرة الهرائية السلسلة للأبد']]],
    ['Retrovirus reverse transcriptase & central dogma', 'النسخ العكسي في الفيروسات القهقرية', 'Retroviruses like HIV use reverse transcriptase to copy their RNA genome into proviral DNA that integrates into the host chromosome', 'تحول الفيروسات القهقرية جينومها RNA إلى DNA يندمج في كروموسوم العائل', [['Retroviruses translate DNA directly into lipids without RNA', 'تترجم الفيروسات القهقرية DNA إلى دهون'], ['Reverse transcriptase proofreads with zero mutation rate', 'يصحح الناسخ العكسي الأخطاء بلا طفرات'], ['Bacteriophages lack nucleic acid genomes', 'تفتقر العاثيات إلى أحماض نووية']]],
    ['Gel electrophoresis & DNA migration direction', 'الرحلان الكهربائي واتجاه هجرة DNA', 'Negatively charged DNA phosphate backbones migrate toward the positive anode, with smaller fragments moving faster through agarose pores', 'تهاجر شظايا DNA السالبة نحو المصعد الموجب وتتحرك الأصغر أسرع عبر مسام الهلام', [['Larger DNA fragments migrate faster to the bottom of the gel', 'تتحرك الشظايا الأكبر أسرع'], ['DNA migrates toward the negative cathode because bases are positive', 'يهاجر DNA نحو المهبط السالب'], ['Gel electrophoresis separates DNA solely by adenine percentage', 'يفصل الرحلان الشظايا حسب نسبة الأدينين']]],
    ['CRISPR-Cas9 & bacterial plasmid cloning', 'تقنية كريسبر واستنساخ البلازميد البكتيري', 'Recombinant plasmids carrying an antibiotic resistance marker and intron-free cDNA allow bacteria to express eukaryotic proteins selectively', 'تتيح البلازميدات المؤتلفة الحاملة لمقاومة المضاد وcDNA للبكتيريا التعبير عن بروتينات حقيقيات النوى', [['Bacteria readily splice eukaryotic introns from genomic DNA', 'تضفر البكتيريا إنترونات حقيقيات النوى بسهولة'], ['Restriction enzymes seal DNA nicks using ATP', 'تغلق إنزيمات القطع الفجوات باستخدام ATP'], ['Antibiotic resistance genes kill transformed bacteria', 'تقتل جينات المقاومة البكتيريا المتحولة']]],
  ],
  'apbio-u7': [
    ['Five Hardy-Weinberg non-evolving conditions', 'شروط اتزان هاردي-واينبرغ الخمسة', 'Constant allele frequencies require large population size, random mating, no mutation, no gene flow, and no natural selection', 'يتطلب ثبات تكرار الأليلات جماعة كبيرة وتزاوجاً عشوائياً وانعدام الطفرات والهجرة والانتخاب', [['Small isolated populations best satisfy Hardy-Weinberg equilibrium', 'تحقق الجماعات الصغيرة الاتزان بأفضل صورة'], ['Natural selection maintains constant allele frequencies forever', 'يحافظ الانتخاب الطبيعي على ثبات الأليلات'], ['Assortative mating keeps genotype proportions at p²:2pq:q²', 'يحافظ التزاوج الانتقائي على النسب المتزنة']]],
    ['Genetic drift: bottleneck & founder effects', 'الانجراف الوراثي وعنق الزجاجة والمؤسس', 'Random sampling events in small populations reduce genetic variation and fix alleles unpredictably regardless of adaptive value', 'يقلص الانجراف الوراثي التنوع في الجماعات الصغيرة عشوائياً بغض النظر عن التكيف', [['Genetic drift consistently increases adaptive fitness', 'يزيد الانجراف اللياقة التكيفية دائماً'], ['Bottleneck events expand rare allele diversity', 'توسع ظاهرة عنق الزجاجة التنوع الأليلي'], ['Genetic drift operates most powerfully in massive populations', 'يقوى الانجراف في الجماعات الضخمة']]],
    ['Directional, stabilizing & disruptive selection', 'الانتخاب الاتجاهي والمثبت والممزق', 'Stabilizing selection favors intermediate phenotypes, directional shifts the mean toward one extreme, and disruptive favors both extremes', 'يفضل المثبت الوسط ويحرف الاتجاهي المتوسط ويفضل الممزق الطرفين', [['Stabilizing selection splits one population into two extremes', 'يفصل المثبت الجماعة لطرفين'], ['Natural selection acts directly on individual mutations during life', 'يخلق الانتخاب طفرات موجهة خلال حياة الفرد'], ['Directional selection eliminates all extreme phenotypes', 'يزيل الاتجاهي جميع الصفات الطرفية']]],
    ['Allopatric vs sympatric speciation mechanisms', 'التنوع النوعي المتباين مقابل المتماثل', 'Allopatric speciation begins with geographic isolation, whereas sympatric speciation arises without geographic barriers via polyploidy or habitat differentiation', 'يبدأ المتباين بعزل جغرافي بينما يحدث المتماثل دون حاجز جغرافي كالتضاعف الصبغي', [['Sympatric speciation requires continental drift barriers', 'يتطلب المتماثل حواجز قارية'], ['Postzygotic barriers prevent gametes from ever meeting', 'تمنع الحواجز ما بعد اللاقحة التقاء الأمشاج'], ['Geographic separation immediately guarantees hybrid sterility', 'يضمن العزل الجغرافي العقم الفوري']]],
    ['Homologous vs analogous structures & convergence', 'التراكيب المتماثلة مقابل المتشابهة وظيفياً', 'Homologous structures reflect shared common ancestry despite divergent function, whereas analogous traits evolve independently via convergent selection', 'تدل المتماثلة على سلف مشترك بينما تنشأ المتشابهة وظيفياً بالتطور المتقارب', [['Bird wings and insect wings are homologous via a winged ancestor', 'أجنحة الطيور والحشرات متماثلة الأصل'], ['Analogous traits prove close phylogenetic sisterhood', 'تثبت التراكيب المتشابهة قرابة تطورية وثيقة'], ['Vestigial organs disprove common descent', 'تدحض الأعضاء الأثرية السلف المشترك']]],
    ['Maximum parsimony & molecular cladistics', 'مبدأ الإيجاز الأقصى وتصنيف الأشجار', 'Phylogenetic trees favor the branching topology requiring the fewest evolutionary changes, with shared derived traits (synapomorphies) defining monophyletic clades', 'تفضل الأشجار التطورية التفرع بأقل تغيرات تطورية مع تحديد الفروع بالصفات المشتقة المشتركة', [['Shared ancestral traits define exclusive sister clades', 'تحدد الصفات السلفية الفروع الشقيقة حصراً'], ['Rotating branches around a node changes evolutionary relationships', 'تدوير الفروع حول عقدة يغير العلاقات'], ['Outgroups are the most recently derived species inside the ingroup', 'المجموعة الخارجية هي الأحدث تطوراً']]],
    ['Antibiotic resistance via pre-existing variation', 'مقاومة المضادات الحيوية بالانتخاب الطبيعي', 'Antibiotics select for bacteria that already carried random resistance mutations before exposure rather than inducing targeted resistance', 'ينتخب المضاد البكتيريا الحاملة مسبقاً لطفرات مقاومة عشوائية ولا يستحثها', [['Antibiotics intentionally mutate bacterial DNA to confer resistance', 'تسبب المضادات طفرات مقاومة موجهة'], ['Individual bacteria adapt physiologically and pass acquired traits', 'تورّث البكتيريا صفات مكتسبة دون طفرة'], ['Resistance alleles disappear immediately once antibiotics are given', 'تختفي أليلات المقاومة فور إعطاء المضاد']]],
    ['Origin of life: RNA World & Miller-Urey', 'نشأة الحياة وعالم RNA وتجربة ميلر-يوري', 'Abiotic synthesis formed organic monomers in early reducing atmospheres, and catalytic ribozymes support an RNA World preceding DNA-protein life', 'تكونت مونومرات عضوية لا حيوياً وتدعم الريبوزيمات فرضية عالم RNA قبل DNA', [['Early Earth atmosphere was rich in free oxygen gas', 'كان غلاف الأرض المبكر غنياً بالأكسجين الحر'], ['RNA cannot both store genetic information and catalyze reactions', 'لا يستطيع RNA التخزين والتحفيز معاً'], ['Eukaryotes evolved billions of years before prokaryotes', 'تطورت حقيقيات النوى قبل بدائيات النوى']]],
  ],
  'apbio-u8': [
    ['Density-dependent vs density-independent regulation', 'العوامل المعتمدة على الكثافة وغير المعتمدة عليها', 'Competition, predation, and disease intensify as N approaches K, whereas abiotic storms or freezes act independently of population density', 'تشتد المنافسة والمرض والافتراس بزيادة الكثافة بينما تعمل الكوارث الطبيعية باستقلال عنها', [['Hurricanes regulate populations in a density-dependent manner', 'الأعاصير عوامل معتمدة على الكثافة'], ['Resource competition intensifies only when N approaches zero', 'تشتد المنافسة عندما يقترب العدد من الصفر'], ['Exponential growth continues indefinitely in closed ecosystems', 'يستمر النمو الأسي للأبد في الأنظمة المغلقة']]],
    ['Keystone species & trophic cascade collapse', 'الأنواع المفتاحية وانهيار الشلال الغذائي', 'Removing a low-biomass keystone predator unleashes prey explosions that overgraze producers and slash overall community biodiversity', 'إزالة مفترس مفتاحي تفجر أعداد الفرائس فتدمر المنتجات وتخفض التنوع الحيوي بشدة', [['Keystone species are always the most abundant primary producers', 'الأنواع المفتاحية هي دائماً الأكثر وفرة'], ['Removing top predators always raises ecosystem species richness', 'إزالة المفترسات العليا تزيد التنوع دائماً'], ['Trophic cascades affect only a single isolated trophic level', 'يؤثر الشلال الغذائي على مستوى واحد فقط']]],
    ['Interspecific interactions & competitive exclusion', 'التفاعلات بين الأنواع ومبدأ الإقصاء التنافسي', 'Two species competing for the exact same limiting niche cannot coexist stably, driving competitive exclusion or resource partitioning', 'لا يتعايش نوعان في النمط البيئي نفسه فيحدث الإقصاء أو تقاسم الموارد', [['Mutualism harms one partner while benefiting the other', 'تضر التقابضية أحد الشريكين'], ['Resource partitioning increases direct niche overlap', 'يزيد تقاسم الموارد التداخل المباشر'], ['Parasitism always kills the host instantaneously', 'يقتل التطفل العائل فوراً دائماً']]],
    ['Invasive species & enemy-release expansion', 'الأنواع الغازية وغياب المفترسات الطبيعية', 'Introduced species lacking coevolved predators and pathogens outcompete native taxa and simplify food webs', 'تتفوق الأنواع الغازية لغياب مفترساتها الطبيعية فتفكك الشبكات الغذائية', [['Invasive species always elevate native biodiversity long-term', 'ترفع الأنواع الغازية التنوع المحلي دائماً'], ['Invasive taxa experience heavier predation than native species', 'تتعرض الأنواع الغازية لافتراس أشد'], ['High-diversity ecosystems collapse faster than monocultures', 'تنهار الأنظمة المتنوعة أسرع من الأحادية']]],
    ['Endotherm vs ectotherm metabolic scaling', 'الأيض في ذوات الدم الحار مقابل البارد', 'Endotherms maintain high constant internal temperature via metabolic heat (high energy cost per gram), whereas ectotherms rely on external thermal sources', 'تثبت ذوات الدم الحار حرارتها أيضياً بتكلفة طاقة عالية بينما تعتمد الباردة على البيئة', [['Ectotherms consume more food per gram than mammals', 'تستهلك الزواحف غذاءً أكثر للغرام من الثدييات'], ['Smaller endotherms have lower mass-specific metabolic rates', 'للمتغيرات الأصغر معدل أيض نوعي أقل'], ['Endotherms halt cellular respiration in cold weather', 'توقف ذوات الدم الحار التنفس في البرد']]],
    ['Primary vs secondary ecological succession', 'التعاقب البيئي الأولي مقابل الثانوي', 'Primary succession colonizes bare rock without soil via lichens/mosses, whereas secondary succession recovers faster from intact soil and seed banks', 'يبدأ الأولي على صخر عارٍ دون تربة بينما يستعيد الثانوي الغطاء أسرع لوجود التربة', [['Secondary succession begins on freshly cooled volcanic lava', 'يبدأ الثانوي على حمم بركانية بلا تربة'], ['Pioneer species are large shade-tolerant climax trees', 'الأنواع الرائدة أشجار ذروة ضخمة'], ['Primary succession reaches climax faster than secondary', 'الأولي أسرع من الثانوي']]],
    ['Biogeochemical carbon & nitrogen cycles', 'الدورات الجيوكيميائية للكربون والنيتروجين', 'Nitrogen-fixing bacteria convert atmospheric N2 into bioavailable ammonia while burning fossil fuels elevates atmospheric CO2 and ocean acidification', 'تحول بكتيريا التثبيت N2 لأمونيا ويرفع حرق الوقود CO2 وحموضة المحيطات', [['Animals directly absorb atmospheric N2 through lungs', 'تمتص الحيوانات N2 الجوي مباشرة'], ['Denitrifying bacteria convert nitrates into liquid fossil fuels', 'تحول بكتيريا نزع النترتة النترات لوقود أحفوري'], ['Energy recycles endlessly through ecosystems just like matter', 'يعاد تدوير الطاقة كالمادة تماماً']]],
    ['Animal communication, altruism & kin selection', 'التواصل الحيواني والإيثار وانتخاب القرابة', 'Warning calls, pheromones, and honeybee waggle dances raise inclusive fitness when altruistic benefits weighted by relatedness exceed personal cost (rB > C)', 'ترفع الإشارات والإيثار اللياقة الشاملة عندما يتفوق نفع الأقارب على التكلفة', [['Altruistic behaviors can never evolve under natural selection', 'لا يتطور الإيثار بالانتخاب الطبيعي أبداً'], ['Taxis is a random nondirectional movement speed change', 'التوجه حركة عشوائية غير موجهة'], ['Kinesis directs organisms straight toward a light source', 'الحركة العشوائية توجه الكائن بدقة نحو الضوء']]],
  ],
};

function buildBioFrqs(chId) {
  const u = Number(chId.replace('apbio-u', ''));
  const [oEn, oAr] = ORG[u - 1];
  const psiS = -(3.0 + u * 0.5);
  const psiP = 1.0 + (u % 3) * 0.5;
  const psiNet = Number((psiS + psiP).toFixed(1));
  const qVal = Number((0.1 + u * 0.05).toFixed(2));
  const pVal = Number((1 - qVal).toFixed(2));
  const het = Number((2 * pVal * qVal).toFixed(4));
  const K = 800 + u * 100;
  const N = K / 2;
  const rMax = 0.4;
  const dNdt = Number((rMax * N * (K - N) / K).toFixed(1));
  const obs1 = 110 + u * 4;
  const obs2 = 200 - obs1;
  const chi2 = Number((((obs1 - 100) ** 2 + (obs2 - 100) ** 2) / 100).toFixed(2));
  const rec = 24 + u * 4;
  const rf = Number(((rec / 400) * 100).toFixed(1));
  const gpp = 1500 + u * 100;
  const resp = 600 + u * 50;
  const npp = gpp - resp;
  const nAA = 90 + u * 10;
  const ntLen = 3 * (nAA + 1);
  const s1 = 4 + (u % 4);
  const sav = Number((6 / s1).toFixed(2));

  const labs = [
    ['Biomolecule Assay Bay', 'مختبر الجزيئات الحيوية'],
    ['Osmometry & Membrane Suite', 'جناح الأغشية والأسموزية'],
    ['Bioenergetics Respirometer Lab', 'مختبر الطاقة والتنفس'],
    ['Signal & Cell-Cycle Core', 'مركز الإشارة ودورة الخلية'],
    ['Mendelian Genetics Greenhouse', 'دفيئة الوراثة المندلية'],
    ['Molecular Cloning & PCR Bay', 'مختبر الاستنساخ وPCR'],
    ['Population Evolution Station', 'محطة تطور الجماعات'],
    ['Ecosystem Telemetry Field Site', 'موقع قياسات النظام البيئي'],
  ];
  const [labEn, labAr] = labs[u - 1];

  const raw = [
    {
      qEn: `Water Potential & Osmotic Equilibrium (Unit ${u}, ${oEn}): Root parenchyma cells have \\(\\Psi_s = ${psiS.toFixed(1)}\\,\\text{bar}\\) and \\(\\Psi_p = +${psiP.toFixed(1)}\\,\\text{bar}\\) when placed in pure distilled water (\\(\\Psi = 0\\,\\text{bar}\\)).`,
      qAr: `الجهد المائي والاتزان التناضحي (وحدة ${u}، ${oAr}): خلايا نباتية جهد مذابها \\(${psiS.toFixed(1)}\\) وجهد ضغطها \\(+${psiP.toFixed(1)}\\) بار توضع في ماء مقطر.`,
      solEn: `(a) \\(\\Psi = ${psiS.toFixed(1)} + ${psiP.toFixed(1)} = ${psiNet}\\,\\text{bar}\\). (b) Equilibrium turgor \\(\\Psi_p = ${Math.abs(psiS).toFixed(1)}\\,\\text{bar}\\). (c) Water enters cell by osmosis.`,
      solAr: `(a) \\(${psiNet}\\) بار. (b) \\(${Math.abs(psiS).toFixed(1)}\\) بار. (c) يدخل الماء للخلية.`,
      parts: [
        makeSimplePart('(a)', 'Calculate initial cell water potential in bars.', 'احسب الجهد المائي الابتدائي للخلية.', psiNet, 3, 'numeric', 'Applies Ψ = Ψs + Ψp', 'يطبق Ψ = Ψs + Ψp', `Obtains ${psiNet} bar`, `يحصل على ${psiNet}`),
        makeSimplePart('(b)', 'Find equilibrium turgor pressure potential Ψp in pure water.', 'أوجد جهد الضغط عند الاتزان في الماء النقي.', Number(Math.abs(psiS).toFixed(1)), 3, 'numeric', 'Sets Ψ = 0 -> Ψp = -Ψs', 'يضع الجهد الكلي صفراً', `Obtains ${Math.abs(psiS).toFixed(1)} bar`, `يحصل على ${Math.abs(psiS).toFixed(1)}`),
        makeSimplePart('(c)', 'Calculate the net increase in Ψp (in bars) from initial state to equilibrium.', 'احسب مقدار الزيادة في جهد الضغط.', Number((Math.abs(psiS) - psiP).toFixed(1)), 2, 'numeric', 'Subtracts initial Ψp from final Ψp', 'يطرح الضغط الابتدائي من النهائي', `Obtains ${(Math.abs(psiS) - psiP).toFixed(1)} bar`, `يحصل على ${(Math.abs(psiS) - psiP).toFixed(1)}`),
      ],
    },
    {
      qEn: `Hardy-Weinberg Population Audit (Unit ${u}, ${oEn}): A large randomly mating population of 1,000 organisms has recessive allele frequency \\(q = ${qVal.toFixed(2)}\\).`,
      qAr: `تدقيق هاردي-واينبرغ (وحدة ${u}، ${oAr}): جماعة متزنة من 1000 فرد تكرار أليلها المتنحي \\(q = ${qVal.toFixed(2)}\\).`,
      solEn: `(a) \\(p = ${pVal.toFixed(2)}\\). (b) \\(2pq = ${het}\\). (c) Carriers \\(= ${Math.round(het * 1000)}\\).`,
      solAr: `(a) \\(${pVal.toFixed(2)}\\). (b) \\(${het}\\). (c) \\(${Math.round(het * 1000)}\\).`,
      parts: [
        makeSimplePart('(a)', 'Determine dominant allele frequency p.', 'حدد تكرار الأليل السائد p.', pVal, 2, 'numeric', 'Uses p + q = 1', 'يطبق p+q=1', `Obtains ${pVal}`, `يحصل على ${pVal}`),
        makeSimplePart('(b)', 'Compute heterozygous genotype frequency 2pq.', 'احسب تكرار الطراز الهجين 2pq.', het, 3, 'numeric', 'Evaluates 2pq', 'يحسب 2pq', `Obtains ${het}`, `يحصل على ${het}`),
        makeSimplePart('(c)', 'Predict expected carrier individuals out of 1,000.', 'تنبأ بعدد الأفراد الهجينة من 1000.', Math.round(het * 1000), 3, 'numeric', 'Multiplies 2pq by 1000', 'يضرب 2pq في 1000', `Obtains ${Math.round(het * 1000)}`, `يحصل على ${Math.round(het * 1000)}`),
      ],
    },
    {
      qEn: `Logistic Population Dynamics (Unit ${u}, ${oEn}): An isolated habitat supports carrying capacity \\(K = ${K}\\) with intrinsic growth rate \\(r_{\\max} = ${rMax}\\,\\text{yr}^{-1}\\).`,
      qAr: `ديناميكا النمو اللوجستي (وحدة ${u}، ${oAr}): موئل سعته الاستيعابية \\(K = ${K}\\) ومعدل نموه الأقصى \\(0.4\\).`,
      solEn: `(a) Peak at \\(N = K/2 = ${N}\\). (b) \\(dN/dt = ${dNdt}\\). (c) At \\(N = K\\), \\(dN/dt = 0\\).`,
      solAr: `(a) \\(${N}\\). (b) \\(${dNdt}\\). (c) صفر.`,
      parts: [
        makeSimplePart('(a)', 'State the population size N yielding maximum growth rate.', 'اذكر حجم الجماعة عند أقصى معدل نمو.', N, 2, 'numeric', 'Identifies N = K/2', 'يحدد نصف السعة الاستيعابية', `Obtains ${N}`, `يحصل على ${N}`),
        makeSimplePart('(b)', 'Calculate maximum instantaneous growth rate dN/dt.', 'احسب أقصى معدل نمو لحظي.', dNdt, 4, 'numeric', 'Substitutes N=K/2 into rN(K-N)/K', 'يعوض في معادلة النمو اللوجستي', `Obtains ${dNdt}`, `يحصل على ${dNdt}`),
        makeSimplePart('(c)', 'State dN/dt when population reaches N = K.', 'اذكر معدل النمو عند بلوغ السعة الاستيعابية.', 0, 2, 'numeric', 'Recognizes (K-K)/K = 0', 'يدرك انعدام النمو عند K', 'Reports 0', 'يسجل صفراً'),
      ],
    },
    {
      qEn: `Chi-Square Mendelian Testcross (Unit ${u}, ${oEn}): A 1:1 testcross of 200 offspring produces \\(${obs1}\\) dominant and \\(${obs2}\\) recessive individuals.`,
      qAr: `اختبار مربع كاي لتزاوج اختباري (وحدة ${u}، ${oAr}): أعطى 200 فرد \\(${obs1}\\) سائداً و\\(${obs2}\\) متنحياً.`,
      solEn: `(a) Expected = 100 each. (b) \\(\\chi^2 = ${chi2}\\). (c) \\(\\text{df} = 1\\).`,
      solAr: `(a) 100 لكل فئة. (b) \\(${chi2}\\). (c) 1.`,
      parts: [
        makeSimplePart('(a)', 'State the expected count for each phenotypic class under a 1:1 ratio.', 'اذكر العدد المتوقع لكل فئة.', 100, 2, 'numeric', 'Splits 200 equally into 100 and 100', 'يقسم 200 بالتساوي', 'Obtains 100', 'يحصل على 100'),
        makeSimplePart('(b)', 'Compute the chi-square test statistic.', 'احسب إحصائية مربع كاي.', chi2, 4, 'numeric', 'Sums (O-E)^2/E over both classes', 'يجمع مربعات الفروق الموزونة', `Obtains ${chi2}`, `يحصل على ${chi2}`),
        makeSimplePart('(c)', 'Determine the degrees of freedom (df) for this test.', 'حدد درجات الحرية للاختبار.', 1, 2, 'numeric', 'Applies df = k - 1 = 2 - 1', 'يطبق k-1', 'Obtains 1', 'يحصل على 1'),
      ],
    },
    {
      qEn: `Chromosomal Linkage Mapping (Unit ${u}, ${oEn}): Crossing a dihybrid heterozygote with a homozygous recessive tester yields \\(${rec}\\) recombinants among 400 total progeny.`,
      qAr: `رسم خريطة الارتباط الكروموسومي (وحدة ${u}، ${oAr}): نتج \\(${rec}\\) فرداً جديد التراكيب من أصل 400 فرد.`,
      solEn: `(a) Parental count \\(= ${400 - rec}\\). (b) Map distance \\(= ${rf}\\,\\text{cM}\\). (c) Unlinked expectation = 200 recombinants.`,
      solAr: `(a) \\(${400 - rec}\\). (b) \\(${rf}\\). (c) 200.`,
      parts: [
        makeSimplePart('(a)', 'Calculate the number of parental-type offspring.', 'احسب عدد الأفراد ذات الطراز الأبوي.', 400 - rec, 2, 'numeric', 'Subtracts recombinants from 400', 'يطرح التراكيب الجديدة من 400', `Obtains ${400 - rec}`, `يحصل على ${400 - rec}`),
        makeSimplePart('(b)', 'Compute recombination map distance in centimorgans (cM).', 'احسب المسافة الخريطية بوحدة سنتي مورغان.', rf, 4, 'numeric', 'Computes (recombinants / 400) × 100', 'يحسب نسبة التراكيب الجديدة', `Obtains ${rf} cM`, `يحصل على ${rf}`),
        makeSimplePart('(c)', 'State how many recombinants (out of 400) would appear if genes assorted independently.', 'اذكر عدد التراكيب الجديدة لو كان التوزيع مستقلاً.', 200, 2, 'numeric', 'Identifies 50% of 400 = 200', 'يحدد 50% من 400', 'Obtains 200', 'يحصل على 200'),
      ],
    },
    {
      qEn: `Ecosystem Energy Flow & Productivity (Unit ${u}): Primary producers record \\(\\text{GPP} = ${gpp}\\,\\text{kcal/m}^2\\cdot\\text{yr}\\) and respiration \\(R = ${resp}\\,\\text{kcal/m}^2\\cdot\\text{yr}\\).`,
      qAr: `تدفق الطاقة والإنتاجية البيئية (وحدة ${u}): سجلت المنتجات إجمالي إنتاجية \\(${gpp}\\) وتنفساً \\(${resp}\\).`,
      solEn: `(a) \\(\\text{NPP} = ${npp}\\). (b) Primary consumers get \\(${Number((npp * 0.1).toFixed(1))}\\). (c) Secondary consumers get \\(${Number((npp * 0.01).toFixed(2))}\\).`,
      solAr: `(a) \\(${npp}\\). (b) \\(${Number((npp * 0.1).toFixed(1))}\\). (c) \\(${Number((npp * 0.01).toFixed(2))}\\).`,
      parts: [
        makeSimplePart('(a)', 'Calculate net primary productivity (NPP).', 'احسب الإنتاجية الأولية الصافية.', npp, 3, 'numeric', 'Uses NPP = GPP - R', 'يطبق NPP = GPP - R', `Obtains ${npp}`, `يحصل على ${npp}`),
        makeSimplePart('(b)', 'Estimate energy transferred to primary consumers at 10% efficiency.', 'قدّر الطاقة المنتقلة للمستهلكات الأولية.', Number((npp * 0.1).toFixed(1)), 3, 'numeric', 'Applies 10% trophic rule', 'يطبق قاعدة 10%', `Obtains ${(npp * 0.1).toFixed(1)}`, `يحصل على ${(npp * 0.1).toFixed(1)}`),
        makeSimplePart('(c)', 'Estimate energy reaching secondary consumers at 10% per step.', 'قدّر الطاقة الواصلة للمستهلكات الثانوية.', Number((npp * 0.01).toFixed(2)), 2, 'numeric', 'Applies 1% transfer across two steps', 'يطبق 1% لمرحلتين', `Obtains ${(npp * 0.01).toFixed(2)}`, `يحصل على ${(npp * 0.01).toFixed(2)}`),
      ],
    },
    {
      qEn: `Gene Expression & Translation Coding Audit (Unit ${u}, ${oEn}): A eukaryotic gene encodes a \\(${nAA}\\)-amino-acid enzyme plus one terminal stop codon.`,
      qAr: `تدقيق التعبير الجيني والترجمة (وحدة ${u}، ${oAr}): يشفر جين إنزيماً من \\(${nAA}\\) حمضاً أمينياً وكودون إيقاف.`,
      solEn: `(a) \\(${ntLen}\\) coding nucleotides. (b) \\(${nAA - 1}\\) peptide bonds. (c) \\(${nAA - 1}\\) water molecules released.`,
      solAr: `(a) \\(${ntLen}\\). (b) \\(${nAA - 1}\\). (c) \\(${nAA - 1}\\).`,
      parts: [
        makeSimplePart('(a)', 'Compute minimum coding mRNA length in nucleotides (including stop codon).', 'احسب الحد الأدنى لعدد النيوكليوتيدات المشفرة.', ntLen, 3, 'numeric', 'Multiplies (nAA + 1) by 3', 'يضرب عدد الكودونات في 3', `Obtains ${ntLen}`, `يحصل على ${ntLen}`),
        makeSimplePart('(b)', 'Determine the number of peptide bonds formed during translation.', 'حدد عدد الروابط الببتيدية المتكونة.', nAA - 1, 3, 'numeric', 'Applies nAA - 1', 'يطبق عدد الأحماض ناقص 1', `Obtains ${nAA - 1}`, `يحصل على ${nAA - 1}`),
        makeSimplePart('(c)', 'State the number of water molecules released by dehydration synthesis.', 'اذكر عدد جزيئات الماء المنطلقة.', nAA - 1, 2, 'numeric', 'Equates water released to peptide bonds', 'يساوي الماء بالروابط الببتيدية', `Obtains ${nAA - 1}`, `يحصل على ${nAA - 1}`),
      ],
    },
    {
      qEn: `Cellular Geometry & Exchange Efficiency (Unit ${u}, ${oEn}): A cuboidal absorptive cell has edge length \\(s = ${s1}\\,\\mu\\text{m}\\).`,
      qAr: `هندسة الخلية وكفاءة التبادل (وحدة ${u}، ${oAr}): خلية امتصاص مكعبة طول ضلعها \\(${s1}\\,\\mu\\text{m}\\).`,
      solEn: `(a) Surface area \\(= 6(${s1})^2 = ${6 * s1 * s1}\\). (b) Volume \\(= ${s1 ** 3}\\). (c) SA:V \\(= ${sav}\\).`,
      solAr: `(a) \\(${6 * s1 * s1}\\). (b) \\(${s1 ** 3}\\). (c) \\(${sav}\\).`,
      parts: [
        makeSimplePart('(a)', 'Calculate total surface area in square micrometers.', 'احسب مساحة السطح الكلية.', 6 * s1 * s1, 2, 'numeric', 'Computes 6s^2', 'يحسب 6s^2', `Obtains ${6 * s1 * s1}`, `يحصل على ${6 * s1 * s1}`),
        makeSimplePart('(b)', 'Calculate cell volume in cubic micrometers.', 'احسب حجم الخلية.', s1 ** 3, 2, 'numeric', 'Computes s^3', 'يحسب s^3', `Obtains ${s1 ** 3}`, `يحصل على ${s1 ** 3}`),
        makeSimplePart('(c)', 'Compute the SA:V ratio (to 2 decimals).', 'احسب نسبة السطح إلى الحجم.', sav, 4, 'numeric', 'Divides SA by V = 6/s', 'يقسم السطح على الحجم', `Obtains ${sav}`, `يحصل على ${sav}`),
      ],
    },
  ];

  return buildUnitFrqs(chId, domainMap[chId], raw.map((f, fi) => ({
    ...f,
    ...makeDistinctFrqStem(u, fi, labEn, labAr, `${domainMap[chId]} FRQ ${fi + 1}`, `مهمة ${fi + 1} في الوحدة ${u}`, f.qEn, f.qAr),
  })));
}

function main() {
  const pool = [];
  for (let u = 1; u <= 8; u++) {
    const chId = `apbio-u${u}`;
    const qFams = Q[chId].map((fn, fi) =>
      buildQuantFamily(`quant-${fi + 1}`, 10, (i) => ({ ...fn(i), actorShift: fi, styleShift: u + fi }))
    );
    const cItems = [];
    const cList = CONCEPTS[chId];
    for (let ci = 0; ci < cList.length; ci++) {
      const [tEn, tAr, ansEn, ansAr, dist] = cList[ci];
      for (let v = 0; v < 10; v++) {
        const [angEn, angAr] = ANGLES[(v + ci) % ANGLES.length];
        const [spEn, spAr] = ORG[(u * 2 + ci * 3 + v) % ORG.length];
        const stem = makeDistinctConceptStem('AP Biology', u, ci, v, tEn, tAr, spEn, spAr, angEn, angAr);
        cItems.push({
          subskill: `concept-${ci + 1}`,
          qEn: stem.qEn, qAr: stem.qAr, ansEn, ansAr, dist,
          solEn: `By College Board AP Biology CED principles for ${tEn}: ${ansEn}.`,
          solAr: `وفق منهج أحياء AP حول ${tAr}: ${ansAr}.`,
        });
      }
    }
    pool.push(...H.buildApUnitPool({ domainMap, chId, mcqQuota: 160, quantFamilies: qFams, conceptItems: cItems, frqSpecs: buildBioFrqs(chId) }));
  }
  H.assertCleanApBank('apbio', pool, 160, 8);
}

main();
