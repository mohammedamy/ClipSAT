#!/usr/bin/env node
'use strict';

/**
 * Generates bilingual Interactive Practice (IX) data files for all 6 EST 2 & ACT 2
 * Science tracks (Physics, Chemistry, Biology) — 80 activities per track (10 per chapter:
 * 5 distinct bank `qc` drills, 1 `num` constant check, 1 `tf` screening drill, 1 `mt` pairing,
 * 1 `cat` concept sort, and 1 `ord` 4-step problem-solving sequence).
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

function qc(ti, tiAr, q, qAr, o, oAr, a, ex, exAr) {
  return { t: 'qc', ti, ti_ar: tiAr, q, q_ar: qAr, o, o_ar: oAr, a, ex, ex_ar: exAr };
}

function tf(ti, tiAr, q, qAr, items, itemsAr, ex, exAr) {
  return { t: 'tf', ti, ti_ar: tiAr, q, q_ar: qAr, items, items_ar: itemsAr, ex, ex_ar: exAr };
}

function mt(ti, tiAr, q, qAr, p, pAr, ex, exAr) {
  return { t: 'mt', ti, ti_ar: tiAr, q, q_ar: qAr, p, p_ar: pAr, ex, ex_ar: exAr };
}

function cat(ti, tiAr, q, qAr, categories, categoriesAr, items, itemsAr, ex, exAr) {
  return { t: 'cat', ti, ti_ar: tiAr, q, q_ar: qAr, categories, categories_ar: categoriesAr, items, items_ar: itemsAr, ex, ex_ar: exAr };
}

function ord(ti, tiAr, q, qAr, items, itemsAr, ex, exAr) {
  return { t: 'ord', ti, ti_ar: tiAr, q, q_ar: qAr, items, items_ar: itemsAr, ex, ex_ar: exAr };
}

function num(ti, tiAr, q, qAr, a, tol, ex, exAr) {
  return { t: 'num', ti, ti_ar: tiAr, q, q_ar: qAr, a, tol, ex, ex_ar: exAr };
}

const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();

const PHYS_DRILLS = {
  tf: [
    ['At the peak of a vertical projectile throw, acceleration remains 9.8 m/s² downward.', true, 'عند أقصى ارتفاع لمقذوف رأسي يظل التسارع مساوياً لـ ٩٫٨ م/ث² نحو الأسفل.', true],
    ['Work done by uniform centripetal force over circular motion is zero.', true, 'الشغل المبذول بواسطة القوة المركزية في المسار الدائري المنتظم يساوي صفراً.', true],
    ['Total mechanical energy increases during inelastic collisions.', false, 'تزداد الطاقة الميكانيكية الكلية أثناء التصادمات غير المرنة.', false],
    ['Resistors wired in parallel share the exact same terminal voltage.', true, 'تشترك المقاومات الموصولة على التوازي في نفس فرق الجهد الكهربائي.', true],
  ],
  mt: [
    ['Slope of v-t Graph', 'Instantaneous Acceleration', 'ميل منحنى السرعة-الزمن', 'التسارع اللحظي'],
    ['Area under F-t Curve', 'Net Linear Impulse', 'المساحة تحت منحنى القوة-الزمن', 'الدفع الخطي الكلي'],
    ['Gauss / Faraday Law', 'Induced EMF vs Flux Change', 'قانون فاراداي', 'القوة الدافعة المستحثة'],
    ['De Broglie Wavelength', 'Matter Wave λ = h/p', 'طول موجة دي برولي', 'الموجة المادية المصاحبة للجسيم'],
  ],
  cat: [
    ['Vector Quantities', 'Scalar Quantities'],
    ['كميات متجهة', 'كميات قياسية'],
    [['Linear Momentum (p)', 0], ['Torque (τ)', 0], ['Electric Potential (V)', 1], ['Entropy (S)', 1]],
    [['الزخم الخطي', 0], ['عزم الدوران', 0], ['الجهد الكهربائي', 1], ['الإنتروبيا', 1]],
  ],
  ord: [
    ['Convert non-SI units (cm, ms, mA, km/h) cleanly into meters, seconds, kilograms, and amperes', 'حوّل جميع الوحدات غير القياسية إلى وحدات النظام الدولي (متر، ثانية، كجم، أمبير)'],
    ['Sketch a clean free-body diagram or circuit loop and fix positive coordinate sign conventions', 'ارسم مخطط الجسم الحر أو مسار الدائرة وحدد الإشارات الموجبة للمحاور'],
    ['Apply conservation laws (momentum, energy, charge, Kirchhoff) before symbolic isolation', 'طبّق قوانين الحفظ المناسبة أو قوانين كيرشوف واعزل المطلوب رمزياً قبل التعويض'],
    ['Verify final numerical magnitude, significant scale, and SI unit equivalence', 'تحقق من معقولية القيمة العددية والوحدة الفيزيائية النهائية قبل اعتماد الخيار'],
  ],
};

const CHEM_DRILLS = {
  tf: [
    ['Pure solids and pure liquid solvents are omitted from equilibrium Keq expressions.', true, 'تُحذف المواد الصلبة والسائلة النقية من تعبير ثابت الاتزان الكيميائي.', true],
    ['Adding a catalyst lowers activation energy without shifting equilibrium constant Keq.', true, 'يخفض العامل المحفز طاقة التنشيط دون تغيير قيمة ثابت الاتزان النهائية.', true],
    ['Reduction always takes place at the anode inside galvanic voltaic cells.', false, 'يحدث الاختزال دائماً عند المصعد في الخلايا الجلفانية.', false],
    ['Real gases approach ideal behavior best at high temperature and low pressure.', true, 'تقترب الغازات الحقيقية من السلوك المثالي عند الحرارة المرتفعة والضغط المنخفض.', true],
  ],
  mt: [
    ['Pauli Exclusion', 'Opposite Spins in Same Orbital', 'مبدأ باولي للاستبعاد', 'غزلان متعاكسان في الفلك الواحد'],
    ['sp3 Hybridization', '109.5° Tetrahedral Geometry', 'تهجين sp3', 'شكل رباعي الأوجه ١٠٩٫٥°'],
    ['Le Chatelier Shift', 'Counteracts Imposed Stress', 'مبدأ لوشاتيليه', 'إزاحة لمقاومة المؤثر الخارجي'],
    ['Nernst Equation', 'Non-Standard Cell Voltage', 'معادلة نيرنست', 'جهد الخلية في الظروف غير القياسية'],
  ],
  cat: [
    ['Anode / Oxidation Half', 'Cathode / Reduction Half'],
    ['المصعد / تفاعل الأكسدة', 'المهبط / تفاعل الاختزال'],
    [['Electron release to wire', 0], ['Oxidation number rises', 0], ['Cations deposit onto electrode', 1], ['Electron gain at interface', 1]],
    [['انطلاق الإلكترونات نحو الدائرة', 0], ['ارتفاع عدد التأكسد', 0], ['ترسب الفلز على القطب', 1], ['اكتساب الإلكترونات بالاختزال', 1]],
  ],
  ord: [
    ['Verify stoichiometric coefficients and phase labels (s, l, g, aq) across the equation', 'تحقق من موازنة المعادلة الكيميائية وحالات المواد (صلب، سائل، غاز، محلول)'],
    ['Convert given grams, STP gas liters, or molarity volumes accurately into moles', 'حوّل الكتل أو حجوم الغازات أو التراكيز المولارية بدقة إلى عدد المولات'],
    ['Identify the limiting reactant or reaction quotient Q relative to K or Ka', 'حدد المادة المحددة للتفاعل أو قارن حاصل التفاعل Q مع ثابت الاتزان'],
    ['Convert moles back to target concentration, pH, enthalpy, or percent yield with units', 'احسب القيمة النهائية المطلوبة (مولارية، pH، إنثالبي، أو نسبة مئوية)'],
  ],
};

const BIO_DRILLS = {
  tf: [
    ['Chloroplast oxidative fixation (Calvin cycle) occurs inside the stroma outside thylakoids.', true, 'تحدث حلقة كالفن لتثبيت الكربون داخل لحمة البلاستيدة الخضراء.', true],
    ['Okazaki fragments form continuously on the leading DNA replication strand.', false, 'تتكون قطع أوكازاكي على الشريط القائد أثناء تضاعف الـ DNA.', false],
    ['High partial CO2 pressure (Bohr shift) promotes hemoglobin O2 unloading in active muscle.', true, 'يشجع ارتفاع ضغط ثاني أكسيد الكربون تحرير الأكسجين من الهيموغلوبين في العضلات النشطة.', true],
    ['Natural selection acts directly on phenotypes while populations evolve allele frequencies.', true, 'يعمل الانتخاب الطبيعي على الطرز الشكلية بينما يتطور التركيب الجيني للجماعة.', true],
  ],
  mt: [
    ['Rough ER & Golgi', 'Secretory Glycoprotein Processing', 'الشبكة الخشنة وجولجي', 'تعديل وتغليف البروتينات الإفرازية'],
    ['RuBisCO Enzyme', 'CO2 Carbon Fixation in Stroma', 'إنزيم روبيسكو', 'تثبيت ثاني أكسيد الكربون في كالفن'],
    ['Loop of Henle', 'Renal Medullary Osmotic Gradient', 'التواء هنلي', 'بناء التدرج الأسموزي الكلوي'],
    ['Hardy-Weinberg q²', 'Homozygous Recessive Frequency', 'تردد q² في هاردي واينبرغ', 'نسبة الطراز المتنحي النقي بالجماعة'],
  ],
  cat: [
    ['Catabolic / Passive Process', 'Anabolic / Active ATP Process'],
    ['هدم / نقل سلبي دون ATP', 'بناء / نقل نشط يستهلك ATP'],
    [['Aerobic Glycolysis & Krebs', 0], ['Aquaporin Water Osmosis', 0], ['Calvin Sugar Synthesis', 1], ['Na+/K+ Axonal Pumping', 1]],
    [['التحلل السكري وحلقة كريبس', 0], ['أسموزية الماء عبر الأكوابورين', 0], ['بناء السكر في حلقة كالفن', 1], ['مضخة الصوديوم والبوتاسيوم العصبية', 1]],
  ],
  ord: [
    ['Locate the biological scale involved: molecular complex, organelle, organ system, or biome', 'حدد المستوى الحيوي للسؤال: جزيئي أو عضية أو جهاز عضوي أو نظام بيئي'],
    ['Isolate experimental variables, controls, or genetic pedigree inheritance signatures', 'استخرج المتغير التجريبي والمجموعة الضابطة أو نمط الوراثة في السجل'],
    ['Trace conservation direction (3′→5′ vs 5′→3′, osmosis Ψ, trophic 10% transfer, action potential)', 'تتبع الاتجاه الصحيح (٥′←٣′، جهد الماء، تدفق الطاقة ١٠٪، أو سيال العصب)'],
    ['Eliminate reversed organelle, hormone, or taxonomic distractors before confirming', 'استبعد الخيارات المعكوسة للعضيات أو الهرمونات قبل تثبيت الإجابة النهائية'],
  ],
};

const TRACK_CONFIGS = {
  est2phys: {
    label: 'EST II Physics',
    labelAr: 'EST II فيزياء',
    drills: PHYS_DRILLS,
    nums: {
      'est2phys-mechanics-kinematics': ['Standard magnitude of Earth free-fall acceleration g (m/s^2)', 'مقدار تسارع الجاذبية الأرضية القياسي (م/ث²)', 9.8, 0.2],
      'est2phys-dynamics-gravitation': ['Centripetal acceleration (m/s^2) at v = 6 m/s on circle r = 4 m', 'التسارع المركزي لجسم يتحرك بسرعة ٦ م/ث في دائرة نصف قطرها ٤ م', 9, 0.1],
      'est2phys-energy-momentum': ['Kinetic energy (J) of a 2 kg cart moving at 5 m/s', 'الطاقة الحركية (جول) لعربة كتلتها ٢ كجم وسرعتها ٥ م/ث', 25, 0.1],
      'est2phys-waves-optics': ['Refractive index n of a medium where light speed is 2.0e8 m/s (c = 3.0e8)', 'معامل انكسار وسط تبلغ فيه سرعة الضوء ٢٫٠×١٠⁸ م/ث', 1.5, 0.05],
      'est2phys-electricity-circuits': ['Equivalent resistance (ohms) of 6-ohm and 12-ohm resistors in parallel', 'المقاومة المكافئة (أوم) لمقاومتين ٦ أوم و١٢ أوم على التوازي', 4, 0.05],
      'est2phys-magnetism-induction': ['Magnetic force (N) on 2 C charge at 5 m/s perpendicular to 0.4 T', 'القوة المغناطيسية (نيوتن) على شحنة ٢ كولوم بسرعة ٥ م/ث عمودياً على مجال ٠٫٤ تسلا', 4, 0.05],
      'est2phys-thermal-fluids': ['Absolute Kelvin temperature equivalent to 27 degrees Celsius', 'درجة الحرارة المطلقة بالكلفن المكافئة لـ ٢٧ درجة مئوية', 300, 0.5],
      'est2phys-modern-nuclear': ['Mass number reduction of a parent nucleus after emitting 1 Alpha particle', 'نقصان العدد الكتلي للنواة عند انبعاث جسيم ألفا واحد', 4, 0.01],
    },
  },
  act2phys: {
    label: 'ACT II Physics',
    labelAr: 'ACT II فيزياء',
    drills: PHYS_DRILLS,
    nums: {
      'act2phys-kinematics-vectors': ['Resultant magnitude of orthogonal 6 m/s and 8 m/s velocity components', 'محصلة مركبتي سرعة متعامدتين مقدارهما ٦ و٨ م/ث', 10, 0.1],
      'act2phys-forces-rotational': ['Torque (N·m) of a 20 N tangential force applied at radius 0.25 m', 'عزم الدوران (نيوتن.متر) لقوة مماسية ٢٠ نيوتن عند ذراع ٠٫٢٥ م', 5, 0.05],
      'act2phys-work-energy-oscillations': ['Elastic energy (J) stored when k = 200 N/m spring compresses 0.2 m', 'طاقة الوضع المرونية (جول) عند انضغاط نابض ثابته ٢٠٠ بمقدار ٠٫٢ م', 4, 0.05],
      'act2phys-waves-sound-light': ['Wave speed (m/s) for frequency 50 Hz and wavelength 0.6 m', 'سرعة موجة (م/ث) ترددها ٥٠ هرتز وطولها الموجي ٠٫٦ م', 30, 0.1],
      'act2phys-electrostatics-dc': ['Electrical power (W) dissipated across a 4-ohm resistor carrying 3 A', 'القدرة الكهربائية (واط) المستهلكة في مقاومة ٤ أوم يمر بها تيار ٣ أمبير', 36, 0.1],
      'act2phys-electromagnetism': ['Transformer secondary voltage (V) with 120 V primary and 1:2 turn ratio', 'جهد الملف الثانوي (فولت) لمحول رافع بنسبة لفات ١:٢ وابتدائي ١٢٠ فولت', 240, 0.5],
      'act2phys-thermodynamics-matter': ['Percent efficiency (%) of Carnot engine operating between 600 K and 300 K', 'الكفاءة الحرارية القصوى (%) لآلة كارنو تعمل بين ٦٠٠ كلفن و٣٠٠ كلفن', 50, 0.1],
      'act2phys-quantum-atomic': ['Fraction remaining after 2 half-lives as a decimal (e.g. 0.25)', 'الكسر المتبقي من مادة مشعة بعد عمرَي نصف (اكتبه كسرًا عشريًا)', 0.25, 0.01],
    },
  },
  est2chem: {
    label: 'EST II Chemistry',
    labelAr: 'EST II كيمياء',
    drills: CHEM_DRILLS,
    nums: {
      'est2chem-atomic-periodic': ['Maximum electrons accommodated across a complete d-subshell', 'أقصى عدد إلكترونات يتسع له المستوى الفرعي d', 10, 0.01],
      'est2chem-bonding-geometry': ['Total valence electrons inside a neutral carbon dioxide (CO2) molecule', 'مجموع إلكترونات التكافؤ في جزيء ثاني أكسيد الكربون CO2', 16, 0.01],
      'est2chem-stoichiometry-moles': ['Moles of NH3 formed cleanly from 3 mol H2 with excess N2', 'عدد مولات الأمونيا NH3 الناتجة من ٣ مول هيدروجين مع وفرة نيتروجين', 2, 0.01],
      'est2chem-states-gases-solutions': ['Molarity (M) when 0.5 mol NaCl dissolves in 250 mL aqueous solution', 'المولارية (M) عند إذابة ٠٫٥ مول ملح في ٢٥٠ مل محلول مائي', 2, 0.05],
      'est2chem-thermochemistry-kinetics': ['Overall reaction order for experimental rate law Rate = k[A]^2[B]', 'الرتبة الكلية للتفاعل لقانون السرعة Rate = k[A]²[B]', 3, 0.01],
      'est2chem-equilibrium-acids-bases': ['Solution pH for 0.001 M strong monoprotic HCl acid at 25°C', 'قيمة الرقم الهيدروجيني pH لمحلول حمض قوي HCl بتركيز ٠٫٠٠١ مولار', 3, 0.05],
      'est2chem-redox-electrochemistry': ['Oxidation number of Chromium inside dichromate Cr2O7^{2-}', 'عدد تأكسد الكروم في أيون ثنائي الكرومات Cr2O7²⁻', 6, 0.01],
      'est2chem-organic-environmental': ['Hydrogen atoms in straight-chain acyclic pentane (C5)', 'عدد ذرات الهيدروجين في جزيء البنتان الأليفاتي غير الحلقي', 12, 0.01],
    },
  },
  act2chem: {
    label: 'ACT II Chemistry',
    labelAr: 'ACT II كيمياء',
    drills: CHEM_DRILLS,
    nums: {
      'act2chem-matter-atomic-theory': ['Neutron count inside a Carbon-14 isotope nucleus (Z = 6)', 'عدد النيوترونات في نواة نظير الكربون-١٤ (العدد الذري ٦)', 8, 0.01],
      'act2chem-chemical-bonding': ['Sigma bonds present in a single ethene (C2H4) molecule', 'عدد روابط سيجما في جزيء الإيثين C2H4', 5, 0.01],
      'act2chem-reactions-stoichiometry': ['Molar mass (g/mol) of calcium carbonate CaCO3 (Ca=40, C=12, O=16)', 'الكتلة المولية (جم/مول) لكربونات الكالسيوم CaCO3', 100, 0.5],
      'act2chem-gases-liquids-solutions': ['Final gas volume (L) when 4.0 L at 3 atm expands isothermally to 1 atm', 'الحجم النهائي (لتر) لغاز حجمه ٤ لتر عند ضغط ٣ جو بعد تمدده لضغط ١ جو ثابت الحرارة', 12, 0.1],
      'act2chem-energetics-rates': ['Standard reaction ΔH (kJ) if products sit 45 kJ below reactants', 'حرارة التفاعل القياسية ΔH (كيلوجول) إذا انخفضت النواتج ٤٥ كيلوجول عن المتفاعلات', -45, 0.5],
      'act2chem-chemical-equilibrium': ['Value of K_c = [C]^2/[A] at equilibrium if [C]=2 M and [A]=1 M', 'قيمة ثابت الاتزان K = [C]²/[A] عندما يكون [C]=2 و[A]=1', 4, 0.05],
      'act2chem-acids-bases-redox': ['Equilibrium pOH at 25°C for a buffer solution calibrated to pH = 4.5', 'قيمة pOH عند ٢٥°م لمحلول منظم رقمه الهيدروجيني pH = 4.5', 9.5, 0.05],
      'act2chem-organic-nuclear-lab': ['Total valence carbon atoms inside one benzene (C6H6) aromatic ring', 'عدد ذرات الكربون في حلقة البنزين العطرية الواحدة', 6, 0.01],
    },
  },
  est2bio: {
    label: 'EST II Biology',
    labelAr: 'EST II أحياء',
    drills: BIO_DRILLS,
    nums: {
      'est2bio-cell-biochemistry': ['Phospholipid leaflet count forming one biological plasma bilayer membrane', 'عدد طبقات الدهون المفسفرة في الغشاء البلازمي الواحد', 2, 0.01],
      'est2bio-energetics-enzymes': ['Net ATP yield from substrate glycolysis per glucose molecule (no mitochondria)', 'صافي جزيئات ATP من التحلل السكري لجزيء جلوكوز واحد', 2, 0.01],
      'est2bio-cell-division-genetics': ['Human somatic chromosome diploid count (2n)', 'العدد الكلي للكروموسومات في الخلية الجسمية للإنسان (2n)', 46, 0.01],
      'est2bio-molecular-genetics-biotech': ['Nucleotides forming one mRNA genetic codon triplet', 'عدد النيوكليوتيدات المكونة لكودون واحد في جزيء mRNA', 3, 0.01],
      'est2bio-evolution-diversity': ['Hardy-Weinberg allele frequency p if recessive allele frequency q = 0.3', 'تردد الأليل السائد p إذا كان تردد الأليل المتنحي q = 0.3', 0.7, 0.01],
      'est2bio-human-physiology': ['Total muscular chambers inside a healthy adult mammalian heart', 'عدد حجرات القلب في الإنسان والثدييات البالغة', 4, 0.01],
      'est2bio-plant-form-function': ['Chromosome ploidy multiple n of flowering-plant triploid endosperm (3n -> 3)', 'عدد المجموعات الكروموسومية في نسيج الإندوسبيرم (اكتب الرقم فقط)', 3, 0.01],
      'est2bio-ecology-behavior': ['Standard percent (%) of energy retained across one ecological trophic step', 'النسبة المئوية التقريبية للطاقة المنتقلة للمستوى الغذائي التالي (%)', 10, 0.1],
    },
  },
  act2bio: {
    label: 'ACT II Biology',
    labelAr: 'ACT II أحياء',
    drills: BIO_DRILLS,
    nums: {
      'act2bio-biochemistry-cells': ['Hydroxyl-releasing condensation steps joining 4 monosaccharides linearly', 'عدد جزيئات الماء المنزوعة عند ربط ٤ سكريات أحادية خطياً', 3, 0.01],
      'act2bio-cellular-respiration-photo': ['Citric acid cycle turns completed per oxidized glucose (2 pyruvates)', 'عدد دورات كريبس لكل جزيء جلوكوز واحد يدخل التنفس الهوائي', 2, 0.01],
      'act2bio-mendelian-inheritance': ['Classic dihybrid AaBb × AaBb phenotypic denominator (9:3:3:1 out of ___)', 'المقام الكلي لنسب التهجين الثنائي المندلي (٩:٣:٣:١ من ___)', 16, 0.01],
      'act2bio-gene-expression-dna': ['DNA thymine (%) content if adenine makes up 28% (Chargaff rule)', 'نسبة الثايمين (%) في DNA إذا كانت نسبة الأدينين ٢٨٪', 28, 0.05],
      'act2bio-natural-selection-taxonomy': ['Broad cellular domains in Woese modern 3-domain classification', 'عدد فوق الممالك (Domains) في التصنيف الحديث للكائنات الحية', 3, 0.01],
      'act2bio-organ-systems-homeostasis': ['Percent (%) of human blood volume typically composed of plasma vs cellular elements', 'النسبة التقريبية لبلازما الدم السائلة من الحجم الكلي للدم (%)', 55, 1],
      'act2bio-botany-reproduction': ['Haploid sperm nuclei delivered inside each mature angiosperm pollen tube', 'عدد الأنوية الذكرية المنقولة في أنبوب اللقاح لإتمام الإخصاب المزدوج', 2, 0.01],
      'act2bio-ecosystems-populations': ['Kcal reaching tertiary carnivores if producers hold 10,000 kcal (10% rule)', 'كمية الطاقة (كيلو كالوري) الواصلة للمستهلك الثالث إذا امتلك المنتج ١٠٬٠٠٠', 10, 0.1],
    },
  },
};

function buildIxTrack(trackId) {
  const cfg = TRACK_CONFIGS[trackId];
  const metaPath = path.join(ROOT, 'content', trackId, '_meta.json');
  const bankPath = path.join(ROOT, 'bank-data', `${trackId}.json`);
  if (!fs.existsSync(metaPath) || !fs.existsSync(bankPath)) return null;

  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  const bank = JSON.parse(fs.readFileSync(bankPath, 'utf8'));
  const pool = bank.pool || [];
  const DATA = {};

  meta.chapterOrder.forEach((chId, chIdx) => {
    const chItems = pool.filter((q) => {
      if (q.topic_id !== chId) return false;
      if (q.type === 'qc' || !Array.isArray(q.choices) || !Array.isArray(q.choices_ar)) return false;
      if (q.choices.length < 2 || q.choices.length !== q.choices_ar.length) return false;
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length) return false;
      if (new Set(q.choices.map(norm)).size !== q.choices.length) return false;
      if (new Set(q.choices_ar.map(norm)).size !== q.choices_ar.length) return false;
      return true;
    });

    const list = [];
    const step = Math.max(1, Math.floor(chItems.length / 5));
    for (let k = 0; k < 5 && k * step < chItems.length; k++) {
      const q = chItems[k * step];
      list.push(qc(
        `Ch.${chIdx + 1} ${cfg.label} Drill ${k + 1}`,
        `تدريب ${cfg.labelAr} ${k + 1} (ف${chIdx + 1})`,
        q.text, q.text_ar || q.text,
        q.choices, q.choices_ar || q.choices,
        q.answer,
        q.sol || '', q.sol_ar || q.sol || ''
      ));
    }

    const [numTitleEn, numTitleAr, numAns, numTol] = cfg.nums[chId];
    list.push(num(
      `Numeric Constant Check (${chId})`,
      `تحقق رقمي سريع (${chId})`,
      numTitleEn, numTitleAr, numAns, numTol,
      `Exact numerical constant = ${numAns}.`, `القيمة العددية الدقيقة = ${numAns}.`
    ));

    list.push(tf(
      `True / False Concept Screen (${chId})`,
      `صح أم خطأ: فحص المفاهيم العلمية`,
      `Classify each ${cfg.label} scientific statement as True or False:`,
      `صنّف كل عبارة في ${cfg.labelAr} إلى صائبة أم خاطئة:`,
      cfg.drills.tf.map(([s, a]) => ({ s, a })),
      cfg.drills.tf.map(([, , s, a]) => ({ s, a })),
      'Carefully screening directions, exceptions, and units eliminates classic exam traps.',
      'التمييز الدقيق للاتجاهات والاستثناءات يمنع المصائد المتكررة في الاختبار.'
    ));

    list.push(mt(
      `Match Concept & Mechanism (${chId})`,
      `طابق المفهوم بالقاعدة أو الدلالة`,
      'Pair each scientific law or structure with its matching hallmark:',
      'طابق كل مصطلح علمي بدلالته أو قانونه الصحيح:',
      cfg.drills.mt.map(([l, r]) => ({ l, r })),
      cfg.drills.mt.map(([, , l, r]) => ({ l, r })),
      'One-to-one conceptual pairing builds rapid recall under timed pressure.',
      'الربط المباشر بين المفهوم ودلالته يرفع سرعة الحل في الاختبار الموقّت.'
    ));

    list.push(cat(
      `Categorize Pairs vs. Opposites (${chId})`,
      `صنّف المفاهيم العلمية في مجموعتين`,
      'Sort each scientific property into the correct category:',
      'صنّف كل خاصية علمية ضمن مجموعتها المناسبة:',
      cfg.drills.cat[0], cfg.drills.cat[1],
      cfg.drills.cat[2].map(([s, c]) => ({ s, cat: c })),
      cfg.drills.cat[3].map(([s, c]) => ({ s, cat: c })),
      'Structured contrast clarifies boundary conditions and sign rules.',
      'التصنيف المنهجي يفصل الحدود الفاصلة بين المفاهيم المتقابلة بوضوح.'
    ));

    list.push(ord(
      `Order 4-Step Problem Solving Workflow (${chId})`,
      `رتّب خطوات الحل المنهجي الأربع`,
      'Arrange the 4 scientific problem-solving steps in proper order:',
      'رتّب خطوات الحل والتثبت العلمي من البداية حتى التحقق:',
      cfg.drills.ord.map(([en]) => en),
      cfg.drills.ord.map(([, ar]) => ar),
      'Stepwise verification prevents unit conversion and sign errors.',
      'التدرج المنتظم في الخطوات يحمي من أخطاء الوحدات والإشارات.'
    ));

    DATA[chId] = list;
  });

  const src = `/* Interactive Practice data for /${trackId}/ - 80 bilingual ${cfg.label} activities across all 8 chapters. */\n`
    + `(window.__ixData = window.__ixData || []).push(function (D) {\n`
    + `${Object.entries(DATA).map(([ch, list]) => `D[${JSON.stringify(ch)}] = ${JSON.stringify(list, null, 2)};`).join('\n\n')}\n`
    + `});\n`;
  const ixPath = path.join(ROOT, 'src', 'scripts', 'ix-data', `${trackId}.js`);
  fs.writeFileSync(ixPath, src, 'utf8');
  return Object.values(DATA).reduce((acc, l) => acc + l.length, 0);
}

const args = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const targets = args.length ? args : Object.keys(TRACK_CONFIGS);
for (const tid of targets) {
  if (!TRACK_CONFIGS[tid]) {
    console.warn(`Unknown science track: ${tid}`);
    continue;
  }
  const count = buildIxTrack(tid);
  if (count == null) {
    console.log(`⏭️  ${tid}: waiting for content/_meta.json and bank-data/${tid}.json`);
  } else {
    console.log(`✅ ${tid}: wrote ${count} IX activities (src/scripts/ix-data/${tid}.js)`);
  }
}
