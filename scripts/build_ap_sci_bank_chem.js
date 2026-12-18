#!/usr/bin/env node
'use strict';

/**
 * Generates Zero-Redundancy College Board AP Chemistry Question Bank:
 *   bank-data/apchem.json (9 units × [144 MCQ + 8 Multi-Part Structured FRQ] = 1,368 items)
 */

const { H, buildQuantFamily, buildUnitFrqs, makeSimplePart, makeDistinctFrqStem, makeDistinctConceptStem } = require('./ap_sci_bank_core');

const { domainMap } = H.loadDomainMap('apchem');

// 9 distinct chemical contexts per family so every variant has unique substance/apparatus + unique skeleton
const CHEM_SPECIES = [
  ['potassium chloride', 'كلوريد البوتاسيوم', 'KCl'],
  ['sodium bromide', 'بروميد الصوديوم', 'NaBr'],
  ['calcium nitrate', 'نترات الكالسيوم', 'Ca(NO3)2'],
  ['magnesium sulfate', 'كبريتات المغنيسيوم', 'MgSO4'],
  ['lithium fluoride', 'فلوريد الليثيوم', 'LiF'],
  ['barium iodide', 'يوديد الباريوم', 'BaI2'],
  ['strontium oxide', 'أكسيد السترونشيوم', 'SrO'],
  ['ammonium acetate', 'أسيتات الأمونيوم', 'NH4CH3COO'],
  ['cesium perchlorate', 'بيركلورات السيزيوم', 'CsClO4'],
];

const GAS_SPECIES = [
  ['argon gas', 'غاز الأرغون', 'Ar'],
  ['neon gas', 'غاز النيون', 'Ne'],
  ['nitrogen gas', 'غاز النيتروجين', 'N2'],
  ['oxygen gas', 'غاز الأكسجين', 'O2'],
  ['helium gas', 'غاز الهيليوم', 'He'],
  ['methane gas', 'غاز الميثان', 'CH4'],
  ['carbon dioxide', 'ثاني أكسيد الكربون', 'CO2'],
  ['sulfur hexafluoride', 'سادس فلوريد الكبريت', 'SF6'],
  ['krypton gas', 'غاز الكريبتون', 'Kr'],
];

const ACID_SPECIES = [
  ['formic acid', 'حمض الفورميك', 'HCOOH'],
  ['acetic acid', 'حمض الأسيتيك', 'CH3COOH'],
  ['benzoic acid', 'حمض البنزويك', 'C6H5COOH'],
  ['hydrofluoric acid', 'حمض الهيدروفلوريك', 'HF'],
  ['nitrous acid', 'حمض النيتروز', 'HNO2'],
  ['hypochlorous acid', 'حمض الهيبوكلوروز', '\(\text{HClO}\)'],
  ['propanoic acid', 'حمض البروبانويك', 'C2H5COOH'],
  ['lactic acid', 'حمض اللاكتيك', 'HC3H5O3'],
  ['cyanic acid', 'حمض السيانيك', 'HOCN'],
];

const METAL_SPECIES = [
  ['copper', 'النحاس', 'Cu'],
  ['silver', 'الفضة', 'Ag'],
  ['zinc', 'الزنك', 'Zn'],
  ['nickel', 'النيكل', 'Ni'],
  ['chromium', 'الكروم', 'Cr'],
  ['cobalt', 'الكوبالت', 'Co'],
  ['iron', 'الحديد', 'Fe'],
  ['tin', 'القصدير', 'Sn'],
  ['lead', 'الرصاص', 'Pb'],
];

const QUANT_TEMPLATES = {
  'apchem-u1': [
    // 1. Moles from mass & molar mass
    (i) => {
      const [spEn, spAr] = CHEM_SPECIES[i]; const mm = 40 + i * 10; const mol = 2 + i; const mass = mm * mol;
      return {
        ctxEn: `gravimetric mole determination of ${spEn}`, ctxAr: `تحديد مولات ${spAr}`,
        bodyEn: `a pure ${spEn} sample has mass \\(${mass}\\,\\text{g}\\) and molar mass \\(${mm}\\,\\text{g/mol}\\)`,
        bodyAr: `عينة نقية من ${spAr} كتلتها \\(${mass}\\,\\text{g}\\) وكتلتها المولية \\(${mm}\\,\\text{g/mol}\\)`,
        askEn: `the amount of ${spEn} in moles`, askAr: `عدد مولات ${spAr}`,
        val: mol, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${mass}, ${mm})`),
        solEn: `Dividing sample mass by molar mass gives \\(n = ${mass}/${mm} = ${mol}\\,\\text{mol}\\).`,
        solAr: `بقسمة الكتلة على الكتلة المولية ينتج \\(${mol}\\,\\text{mol}\\).`,
      };
    },
    // 2. Isotope average atomic mass
    (i) => {
      const m1 = 20 + i * 4; const m2 = m1 + 2; const p1 = 25 + (i % 3) * 25; const p2 = 100 - p1;
      const avg = (m1 * p1 + m2 * p2) / 100;
      return {
        ctxEn: `mass-spectrometry isotope weighting for element X-${m1}`, ctxAr: `مطياف الكتلة لنظائر العنصر X-${m1}`,
        bodyEn: `isotopes of mass \\(${m1}\\,\\text{amu}\\) (${p1}%) and \\(${m2}\\,\\text{amu}\\) (${p2}%) dominate the spectrum`,
        bodyAr: `نظيران كتلتهما \\(${m1}\\,\\text{amu}\\) بنسبة ${p1}% و\\(${m2}\\,\\text{amu}\\) بنسبة ${p2}%`,
        askEn: 'the average atomic mass in amu', askAr: 'متوسط الكتلة الذرية بوحدة \(\text{amu}\)',
        val: avg, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${m1 * p1 + m2 * p2}, 100)`),
        solEn: `Weighted mean \\(= ${m1}(${p1 / 100}) + ${m2}(${p2 / 100}) = ${avg.toFixed(1)}\\,\\text{amu}\\).`,
        solAr: `المتوسط الموزون يساوي \\(${avg.toFixed(1)}\\,\\text{amu}\\).`,
        figure: i < 4 ? { type: 'table', headers: ['Isotope Mass (amu)', 'Abundance (%)'], rows: [[`${m1}`, `${p1}%`], [`${m2}`, `${p2}%`]] } : undefined,
      };
    },
    // 3. Beer-Lambert law A = eps * b * c
    (i) => {
      const [spEn, spAr] = METAL_SPECIES[i]; const eps = 100 + i * 50; const c = 2 + i; // in mM -> c*1e-3 M, b=1cm
      const A = (eps * c) / 1000;
      return {
        ctxEn: `UV-Vis spectrophotometry of aqueous ${spEn}(II) ions`, ctxAr: `قياس الامتصاص الضوئي لأيونات ${spAr}`,
        bodyEn: `molar absorptivity is \\(\\varepsilon = ${eps}\\,\\text{M}^{-1}\\text{cm}^{-1}\\), path length \\(b = 1.0\\,\\text{cm}\\), and concentration \\(c = ${(c / 1000).toFixed(3)}\\,\\text{M}\\)`,
        bodyAr: `معامل الامتصاص المولي \\(${eps}\\,\\text{M}^{-1}\\text{cm}^{-1}\\) وطول المسار \\(1.0\\,\\text{cm}\\) والتركيز \\(${(c / 1000).toFixed(3)}\\,\\text{M}\\)`,
        askEn: 'the Beer-Lambert absorbance \\(A\\)', askAr: 'الامتصاصية وفق قانون بير-لامبرت',
        val: A, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${eps * c}, 1000)`),
        solEn: `Beer-Lambert gives \\(A = \\varepsilon b c = (${eps})(1.0)(${(c / 1000).toFixed(3)}) = ${A.toFixed(2)}\\).`,
        solAr: `بتطبيق قانون بير-لامبرت \\(A = ${A.toFixed(2)}\\).`,
        figure: i < 4 ? { type: 'plot', title: `Beer-Lambert Calibration (${spEn}, ε=${eps})`, xl: [0, 0.012], yl: [0, 3], fns: [{ expr: `${eps}*x`, color: '#2563eb' }], pts: [[c / 1000, A]] } : undefined,
      };
    },
    // 4. Valence electron count from PES subshell heights
    (i) => {
      const els = [['Li', 3, 1], ['Be', 4, 2], ['B', 5, 3], ['C', 6, 4], ['N', 7, 5], ['O', 8, 6], ['F', 9, 7], ['Na', 11, 1], ['Mg', 12, 2]];
      const [sym, z, valE] = els[i];
      return {
        ctxEn: `photoelectron spectroscopy (PES) peak integration of neutral ${sym}`, ctxAr: `مطيافية الإلكترون الضوئي لذرة ${sym}`,
        bodyEn: `total photoelectron peak area equals \\(${z}\\) electrons with \\(${z - valE}\\) core electrons in high-binding-energy shells`,
        bodyAr: `مجموع مساحة قمم PES يساوي \\(${z}\\) إلكتروناً منها \\(${z - valE}\\) إلكتروناً داخلياً`,
        askEn: `the number of valence electrons in ${sym}`, askAr: `عدد إلكترونات التكافؤ في ${sym}`,
        val: valE, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${z} - ${z - valE})`),
        solEn: `Subtracting core electrons from atomic number \\(Z = ${z}\\) yields \\(${valE}\\) valence electrons.`,
        solAr: `بطرح الإلكترونات الداخلية من العدد الذري ينتج \\(${valE}\\) إلكترونات تكافؤ.`,
      };
    },
    // 5. Percent composition by mass
    (i) => {
      const mEl = 12 * (i + 1); const mTot = mEl * 2 + 24; // clean ratio
      const mEl2 = 20 * (i + 1); const mTot2 = 100 * (i + 1); const pct = 20 + i * 5;
      const tot = 200; const part = pct * 2;
      return {
        ctxEn: `elemental purity assay of binary compound #${i + 1}`, ctxAr: `تحليل النقاء العنصري للمركب الثنائي #${i + 1}`,
        bodyEn: `a \\(${tot}\\,\\text{g}\\) pure compound contains exactly \\(${part}\\,\\text{g}\\) of the target metal`,
        bodyAr: `عينة نقية كتلتها \\(${tot}\\,\\text{g}\\) تحتوي على \\(${part}\\,\\text{g}\\) من الفلز المستهدف`,
        askEn: 'the mass percentage of that metal (%)', askAr: 'النسبة المئوية الكتلية للفلز (%)',
        val: pct, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${part * 100}, ${tot})`),
        solEn: `Mass percent \\(= (${part}/${tot})\\times 100\\% = ${pct}\\%\\).`,
        solAr: `النسبة الكتلية تساوي \\(${pct}\\%\\).`,
      };
    },
    // 6. Empirical formula integer mole ratio
    (i) => {
      const mult = i + 2; const nA = 0.5 * (i + 1); const nB = nA * mult;
      return {
        ctxEn: `combustion empirical-formula ratio analysis #${i + 1}`, ctxAr: `تحديد الصيغة الأولية بالاحتراق #${i + 1}`,
        bodyEn: `elemental analysis yields \\(${nA.toFixed(1)}\\,\\text{mol}\\) of element A and \\(${nB.toFixed(1)}\\,\\text{mol}\\) of element B`,
        bodyAr: `التحليل العنصري يعطي \\(${nA.toFixed(1)}\\,\\text{mol}\\) من العنصر A و\\(${nB.toFixed(1)}\\,\\text{mol}\\) من العنصر B`,
        askEn: 'the integer subscript of element B in \\(\\text{AB}_x\\)', askAr: 'المعامل الصحيح للعنصر B في الصيغة الأولية',
        val: mult, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(nB * 10)}, ${Math.round(nA * 10)})`),
        solEn: `Dividing both mole counts by \\(${nA.toFixed(1)}\\) yields \\(x = ${nB.toFixed(1)}/${nA.toFixed(1)} = ${mult}\\).`,
        solAr: `بقسمة عدد المولات على الأصغر ينتج \\(x = ${mult}\\).`,
      };
    },
    // 7. Photon energy E = h*nu (scaled in 10^-19 J)
    (i) => {
      const nu = 3 + i; // x 10^14 Hz -> E = 6.6 * nu x 10^-20 -> use integer h=6.6 -> E in 10^-20 J
      const E = 6.6 * nu;
      return {
        ctxEn: `atomic emission spectroscopy line #${i + 1}`, ctxAr: `طيف الانبعاث الذري للخط #${i + 1}`,
        bodyEn: `an emitted photon has frequency \\(\\nu = ${nu}\\times 10^{14}\\,\\text{Hz}\\) (take \\(h = 6.6\\times 10^{-34}\\,\\text{J}\\cdot\\text{s}\\))`,
        bodyAr: `فوتون منبعث تردده \\(${nu}\\times 10^{14}\\,\\text{Hz}\\) (باعتبار \\(h = 6.6\\times 10^{-34}\\))`,
        askEn: 'the photon energy in units of \\(10^{-20}\\,\\text{J}\\)', askAr: 'طاقة الفوتون بوحدة \\(10^{-20}\\,\\text{J}\\)',
        val: E, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(66, 10) * ${nu}`),
        solEn: `\\(E = h\\nu = (6.6\\times 10^{-34})(${nu}\\times 10^{14}) = ${E.toFixed(1)}\\times 10^{-20}\\,\\text{J}\\).`,
        solAr: `\\(E = h\\nu = ${E.toFixed(1)}\\times 10^{-20}\\,\\text{J}\\).`,
      };
    },
    // 8. Effective nuclear charge Zeff = Z - S
    (i) => {
      const Z = 11 + i; const S = 10; const zeff = Z - S;
      return {
        ctxEn: `Slater core-shielding estimate for period-3 atom (Z=${Z})`, ctxAr: `تقدير الشحنة النووية الفعالة لذرة الدورة الثالثة (Z=${Z})`,
        bodyEn: `an atom has atomic number \\(Z = ${Z}\\) and core-electron shielding \\(S = ${S}\\)`,
        bodyAr: `ذرة عددها الذري \\(Z = ${Z}\\) وحجب إلكتروناتها الداخلية \\(S = ${S}\\)`,
        askEn: 'the core-approximated effective nuclear charge \\(Z_{\\text{eff}}\\)', askAr: 'الشحنة النووية الفعالة التقريبية',
        val: zeff, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${Z} - ${S})`),
        solEn: `\\(Z_{\\text{eff}} \\approx Z - S = ${Z} - ${S} = ${zeff}\\).`,
        solAr: `\\(Z_{\\text{eff}} = ${Z} - ${S} = ${zeff}\\).`,
      };
    },
  ],
  'apchem-u2': [
    // 1. Coulomb lattice energy scaling q1*q2 / r
    (i) => {
      const q1 = (i % 3) + 1; const q2 = ((i + 1) % 3) + 1; const base = 600 + i * 100;
      const ans = base * q1 * q2;
      return {
        ctxEn: `ionic lattice Coulomb scaling of crystal #${i + 1}`, ctxAr: `مقياس طاقة الشبكة الأيونية للبلورة #${i + 1}`,
        bodyEn: `an ionic solid with cation charge \\(+${q1}\\) and anion charge \\(-${q2}\\) has the same interionic radius as a \\(+1/-1\\) reference salt of lattice energy \\(${base}\\,\\text{kJ/mol}\\)`,
        bodyAr: `ملح أيوني شحنة كاتيونه \\(+${q1}\\) وأنيونه \\(-${q2}\\) له نفس المسافة الأيونية لمرجع طاقته \\(${base}\\,\\text{kJ/mol}\\)`,
        askEn: 'the predicted lattice energy in kJ/mol', askAr: 'طاقة الشبكة المتوقعة بوحدة \(\text{kJ/mol}\)',
        val: ans, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${base} * ${q1} * ${q2})`),
        solEn: `By Coulomb's law \\(U \\propto |q_1 q_2|/r\\), scaling gives \\(${base}\\times ${q1}\\times ${q2} = ${ans}\\,\\text{kJ/mol}\\).`,
        solAr: `وفق كولوم تتضاعف طاقة الشبكة لتصبح \\(${ans}\\,\\text{kJ/mol}\\).`,
      };
    },
    // 2. Formal charge FC = V - N - B
    (i) => {
      const V = 4 + (i % 4); const B = 1 + (i % 3); const N = 2 * ((i + 1) % 3); const fc = V - N - B;
      return {
        ctxEn: `Lewis resonance optimization on molecular ion #${i + 1}`, ctxAr: `تحسين بنية لويس للأيون الجزيئي #${i + 1}`,
        bodyEn: `a central atom with \\(${V}\\) valence electrons possesses \\(${N}\\) nonbonding electrons and \\(${B}\\) covalent bonds`,
        bodyAr: `ذرة مركزية لها \\(${V}\\) إلكترونات تكافؤ و\\(${N}\\) إلكترونات غير رابطة و\\(${B}\\) روابط تساهمية`,
        askEn: 'the formal charge on that atom', askAr: 'الشحنة الرسمية على هذه الذرة',
        val: fc, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${V} - ${N} - ${B})`),
        solEn: `\\(\\text{FC} = V - N - B = ${V} - ${N} - ${B} = ${fc}\\).`,
        solAr: `الشحنة الرسمية \\(${V} - ${N} - ${B} = ${fc}\\).`,
      };
    },
    // 3. Bond enthalpy ΔH_rxn = broken - formed
    (i) => {
      const brk = 800 + i * 75; const frm = 950 + i * 60; const dH = brk - frm;
      return {
        ctxEn: `gas-phase bond-enthalpy calorimetry #${i + 1}`, ctxAr: `حساب المحتوى الحراري من طاقات الروابط #${i + 1}`,
        bodyEn: `total energy required to break reactant bonds is \\(${brk}\\,\\text{kJ/mol}\\) while energy released forming product bonds is \\(${frm}\\,\\text{kJ/mol}\\)`,
        bodyAr: `طاقة كسر روابط المتفاعلات \\(${brk}\\,\\text{kJ/mol}\\) وطاقة تكوين روابط النواتج \\(${frm}\\,\\text{kJ/mol}\\)`,
        askEn: 'the estimated reaction enthalpy \\(\\Delta H_{\\text{rxn}}\\) in kJ/mol', askAr: 'المحتوى الحراري المقدر للتفاعل بوحدة \(\text{kJ/mol}\)',
        val: dH, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${brk} - ${frm})`),
        solEn: `\\(\\Delta H = \\sum D_{\\text{broken}} - \\sum D_{\\text{formed}} = ${brk} - ${frm} = ${dH}\\,\\text{kJ/mol}\\).`,
        solAr: `\\(\\Delta H = ${brk} - ${frm} = ${dH}\\,\\text{kJ/mol}\\).`,
      };
    },
    // 4. Average resonance bond order
    (i) => {
      const bonds = [4, 5, 3, 7, 5, 8, 7, 9, 11][i]; const sites = [3, 4, 2, 4, 2, 5, 5, 4, 5][i];
      const bo = Number((bonds / sites).toFixed(2));
      const cleanCases = [[3, 2, 1.5], [5, 4, 1.25], [7, 4, 1.75], [5, 2, 2.5], [6, 4, 1.5], [9, 4, 2.25], [8, 5, 1.6], [7, 5, 1.4], [11, 5, 2.2]];
      const [tb, ns, val] = cleanCases[i];
      return {
        ctxEn: `resonance delocalization study on oxyanion #${i + 1}`, ctxAr: `دراسة الرنين للأيون الأكسجيني #${i + 1}`,
        bodyEn: `\\(${tb}\\) shared bonding pairs are delocalized equally across \\(${ns}\\) equivalent X–O bond positions`,
        bodyAr: `تتوزع \\(${tb}\\) أزواج رابطة بالتساوي على \\(${ns}\\) مواقع روابط متكافئة`,
        askEn: 'the average X–O bond order', askAr: 'متوسط رتبة الرابطة',
        val, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${tb}, ${ns})`),
        solEn: `Average bond order \\(= ${tb}/${ns} = ${val}\\).`,
        solAr: `متوسط رتبة الرابطة \\(= ${tb}/${ns} = ${val}\\).`,
      };
    },
    // 5. Sigma and pi bond counting in hydrocarbons
    (i) => {
      const s = 4 + i * 2; const d = 1 + (i % 3); const tr = i % 2;
      const totSig = s + d + tr; const totPi = d + 2 * tr;
      return {
        ctxEn: `orbital overlap inventory of unsaturated organic molecule #${i + 1}`, ctxAr: `إحصاء روابط سيغما وباي للمركب العضوي #${i + 1}`,
        bodyEn: `a hydrocarbon skeleton contains \\(${s}\\) single bonds, \\(${d}\\) double bonds, and \\(${tr}\\) triple bonds`,
        bodyAr: `هيكل هيدروكربوني يحتوي على \\(${s}\\) روابط أحادية و\\(${d}\\) ثنائية و\\(${tr}\\) ثلاثية`,
        askEn: 'the total count of \\(\\sigma\\) bonds in the molecule', askAr: 'العدد الكلي لروابط سيغما',
        val: totSig, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${s} + ${d} + ${tr})`),
        solEn: `Every single, double, and triple bond contains exactly one \\(\\sigma\\) bond: \\(${s}+${d}+${tr} = ${totSig}\\).`,
        solAr: `كل رابطة تساهمية تحتوي رابطة سيغما واحدة فالمجموع \\(${totSig}\\).`,
      };
    },
    // 6. Pi bond counting
    (i) => {
      const d = 1 + i; const tr = (i % 3) + 1; const totPi = d + 2 * tr;
      return {
        ctxEn: `conjugated \\(\\pi\\)-system analysis #${i + 1}`, ctxAr: `تحليل نظام روابط باي المترافق #${i + 1}`,
        bodyEn: `an organic dye exhibits \\(${d}\\) carbon-carbon double bonds and \\(${tr}\\) triple bonds`,
        bodyAr: `صبغة عضوية تحتوي على \\(${d}\\) روابط مزدوجة و\\(${tr}\\) روابط ثلاثية`,
        askEn: 'the total number of \\(\\pi\\) bonds', askAr: 'العدد الكلي لروابط باي',
        val: totPi, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${d} + 2*${tr})`),
        solEn: `Each double bond adds 1 \\(\\pi\\) bond and each triple bond adds 2: \\(${d} + 2(${tr}) = ${totPi}\\).`,
        solAr: `عدد روابط باي \\(= ${d} + 2(${tr}) = ${totPi}\\).`,
      };
    },
    // 7. Electronegativity difference ΔEN
    (i) => {
      const en1 = 2.0 + (i % 5) * 0.4; const en2 = 0.8 + (i % 3) * 0.2;
      const diff = Number((en1 - en2).toFixed(1));
      return {
        ctxEn: `bond polarity classification pair #${i + 1}`, ctxAr: `تصنيف قطبية الرابطة للزوج #${i + 1}`,
        bodyEn: `bonded atoms X and Y have Pauling electronegativities \\(${en1.toFixed(1)}\\) and \\(${en2.toFixed(1)}\\)`,
        bodyAr: `ذرتان سالبيتهما الكهربائية \\(${en1.toFixed(1)}\\) و\\(${en2.toFixed(1)}\\)`,
        askEn: 'the electronegativity difference \\(\\Delta\\text{EN}\\)', askAr: 'فرق السالبية الكهربائية',
        val: diff, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(en1 * 10)} - ${Math.round(en2 * 10)}, 10)`),
        solEn: `\\(\\Delta\\text{EN} = |${en1.toFixed(1)} - ${en2.toFixed(1)}| = ${diff.toFixed(1)}\\).`,
        solAr: `فرق السالبية الكهربائية يساوي \\(${diff.toFixed(1)}\\).`,
      };
    },
    // 8. Total valence electrons in polyatomic ion
    (i) => {
      const cases = [['\\text{CO}_3^{2-}', 24], ['\\text{NO}_3^{-}', 24], ['\\text{SO}_4^{2-}', 32], ['\\text{PO}_4^{3-}', 32], ['\\text{ClO}_3^{-}', 26], ['\\text{SO}_3^{2-}', 26], ['\\text{NH}_4^{+}', 8], ['\\text{NO}_2^{-}', 18], ['\\text{ClO}_4^{-}', 32]];
      const [ion, tot] = cases[i];
      const charge = ion.includes('3-') ? -3 : ion.includes('2-') ? -2 : ion.includes('-') ? -1 : 1;
      const base = tot + charge;
      return {
        ctxEn: `Lewis electron tally for polyatomic ion \\(${ion}\\)`, ctxAr: `عدّ إلكترونات التكافؤ للأيون \\(${ion}\\)`,
        bodyEn: `neutral constituent atoms of \\(${ion}\\) supply \\(${base}\\) valence electrons and the net ion charge is \\(${charge > 0 ? '+' + charge : charge}\\)`,
        bodyAr: `الذرات المتعادلة في الأيون توفر \\(${base}\\) إلكترون تكافؤ والشحنة الصافية \\(${charge}\\)`,
        askEn: 'the total valence electron count for the Lewis structure', askAr: 'مجموع إلكترونات التكافؤ في بنية لويس',
        val: tot, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${base} - (${charge}))`),
        solEn: `Adjusting for ionic charge gives \\(${base} - (${charge}) = ${tot}\\) valence electrons.`,
        solAr: `بتعديل الشحنة الأيونية ينتج \\(${tot}\\) إلكتروناً.`,
      };
    },
  ],
  'apchem-u3': [
    // 1. Ideal Gas Law P = nRT/V (use R=0.08 -> clean exact numbers! wait: AP uses R=0.082, let's use P1V1/T1=P2V2/T2 for exact rational!)
    (i) => {
      const [gEn, gAr] = GAS_SPECIES[i]; const P1 = 2 + (i % 4); const V1 = 6 + i * 2; const V2 = 2 + (i % 3);
      const P2 = Number(((P1 * V1) / V2).toFixed(2));
      const cleanV1 = V2 * (2 + (i % 4)); const cleanP2 = (P1 * cleanV1) / V2;
      return {
        ctxEn: `isothermal Boyle compression of ${gEn}`, ctxAr: `انضغاط بويل متساوي الحرارة لـ ${gAr}`,
        bodyEn: `${gEn} at \\(${P1}\\,\\text{atm}\\) and \\(${cleanV1}\\,\\text{L}\\) is compressed isothermally to \\(${V2}\\,\\text{L}\\)`,
        bodyAr: `${gAr} عند ضغط \\(${P1}\\,\\text{atm}\\) وحجم \\(${cleanV1}\\,\\text{L}\\) يُضغط بثبات الحرارة إلى \\(${V2}\\,\\text{L}\\)`,
        askEn: 'the final pressure in atm', askAr: 'الضغط النهائي بوحدة \(\text{atm}\)',
        val: cleanP2, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${P1 * cleanV1}, ${V2})`),
        solEn: `Boyle's law gives \\(P_2 = P_1 V_1 / V_2 = (${P1})(${cleanV1})/${V2} = ${cleanP2}\\,\\text{atm}\\).`,
        solAr: `بقانون بويل \\(P_2 = ${cleanP2}\\,\\text{atm}\\).`,
        figure: i < 4 ? { type: 'plot', title: `Isothermal Boyle Curve (${gEn})`, xl: [1, 16], yl: [0, 25], fns: [{ expr: `${P1 * cleanV1}/x`, color: '#0284c7' }], pts: [[cleanV1, P1], [V2, cleanP2]] } : undefined,
      };
    },
    // 2. Dalton partial pressure P_i = X_i * P_tot
    (i) => {
      const [gEn, gAr] = GAS_SPECIES[i]; const n1 = 1 + (i % 4); const n2 = 4 - (i % 3); const totN = n1 + n2;
      const Ptot = totN * (2 + (i % 3)); const Pi = (n1 * Ptot) / totN;
      return {
        ctxEn: `Dalton partial-pressure manifold containing ${gEn}`, ctxAr: `خليط غازات دالتون المحتوي على ${gAr}`,
        bodyEn: `a rigid tank holds \\(${n1}\\,\\text{mol}\\) of ${gEn} and \\(${n2}\\,\\text{mol}\\) of inert diluent at total pressure \\(${Ptot}\\,\\text{atm}\\)`,
        bodyAr: `خزان صلب يحوي \\(${n1}\\,\\text{mol}\\) من ${gAr} و\\(${n2}\\,\\text{mol}\\) غاز خامل بضغط كلي \\(${Ptot}\\,\\text{atm}\\)`,
        askEn: `the partial pressure of ${gEn} in atm`, askAr: `الضغط الجزئي لـ ${gAr} بوحدة \(\text{atm}\)`,
        val: Pi, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${n1 * Ptot}, ${totN})`),
        solEn: `Mole fraction \\(X = ${n1}/${totN}\\), so \\(P_i = (${n1}/${totN})(${Ptot}) = ${Pi}\\,\\text{atm}\\).`,
        solAr: `الضغط الجزئي يساوي الكسر المولي ضرب الضغط الكلي \\(= ${Pi}\\,\\text{atm}\\).`,
      };
    },
    // 3. Dilution M1V1 = M2V2
    (i) => {
      const [spEn, spAr] = CHEM_SPECIES[i]; const M2 = 0.5 * (1 + (i % 4)); const V1 = 25 * (1 + (i % 3));
      const factor = 2 + (i % 4); const M1 = M2 * factor; const V2 = V1 * factor;
      return {
        ctxEn: `volumetric dilution of aqueous ${spEn}`, ctxAr: `تخفيف محلول ${spAr} المائي`,
        bodyEn: `\\(${V1}\\,\\text{mL}\\) of \\(${M1.toFixed(1)}\\,\\text{M}\\) stock ${spEn} is diluted to \\(${M2.toFixed(1)}\\,\\text{M}\\)`,
        bodyAr: `تخفيف \\(${V1}\\,\\text{mL}\\) من محلول ${spAr} تركيزه \\(${M1.toFixed(1)}\\,\\text{M}\\) إلى \\(${M2.toFixed(1)}\\,\\text{M}\\)`,
        askEn: 'the final solution volume in mL', askAr: 'الحجم النهائي للمحلول بالمليلتر',
        val: V2, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(M1 * 10) * V1}, ${Math.round(M2 * 10)})`),
        solEn: `\\(V_2 = M_1 V_1 / M_2 = (${M1.toFixed(1)})(${V1})/${M2.toFixed(1)} = ${V2}\\,\\text{mL}\\).`,
        solAr: `الحجم النهائي \\(V_2 = ${V2}\\,\\text{mL}\\).`,
      };
    },
    // 4. Graham effusion ratio sqrt(M2/M1)
    (i) => {
      const pairs = [[4, 16, 2], [4, 36, 3], [4, 64, 4], [2, 32, 4], [2, 18, 3], [2, 8, 2], [4, 100, 5], [16, 64, 2], [9, 81, 3]];
      const [m1, m2, ratio] = pairs[i];
      return {
        ctxEn: `Graham effusion pinhole rate comparison #${i + 1}`, ctxAr: `مقارنة معدل تدفق غراهام #${i + 1}`,
        bodyEn: `gas A (\\(M_A = ${m1}\\,\\text{g/mol}\\)) and gas B (\\(M_B = ${m2}\\,\\text{g/mol}\\)) effuse through identical pinholes at the same temperature`,
        bodyAr: `غاز A كتلته المولية \\(${m1}\\) وغاز B كتلته المولية \\(${m2}\\) يتدفقان عند نفس الحرارة`,
        askEn: 'the effusion rate ratio \\(r_A / r_B\\)', askAr: 'نسبة معدل تدفق الغاز A إلى الغاز B',
        val: ratio, dec: 0, sympy_cert: H.sympyRatCert(`sp.sqrt(sp.Rational(${m2}, ${m1}))`),
        solEn: `Graham's law gives \\(r_A/r_B = \\sqrt{M_B/M_A} = \\sqrt{${m2}/${m1}} = ${ratio}\\).`,
        solAr: `بقانون غراهام النسبة \\(\\sqrt{${m2}/${m1}} = ${ratio}\\).`,
      };
    },
    // 5. Chromatography Rf value
    (i) => {
      const sf = 10; const spot = 2 + i * 0.8; const rf = Number((spot / sf).toFixed(2));
      return {
        ctxEn: `paper chromatography polarity assay #${i + 1}`, ctxAr: `تحليل الكروماتوغرافيا الورقية #${i + 1}`,
        bodyEn: `the solvent front travels \\(${sf}.0\\,\\text{cm}\\) while pigment component #${i + 1} migrates \\(${spot.toFixed(1)}\\,\\text{cm}\\) from the baseline`,
        bodyAr: `تقطع جبهة المذيب \\(${sf}.0\\,\\text{cm}\\) بينما تتحرك الصبغة \\(${spot.toFixed(1)}\\,\\text{cm}\\)`,
        askEn: 'the retention factor \\(R_f\\)', askAr: 'معامل الإعاقة \\(R_f\\)',
        val: rf, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(spot * 10)}, ${sf * 10})`),
        solEn: `\\(R_f = d_{\\text{solute}}/d_{\\text{solvent}} = ${spot.toFixed(1)}/${sf}.0 = ${rf.toFixed(2)}\\).`,
        solAr: `\\(R_f = ${rf.toFixed(2)}\\).`,
      };
    },
    // 6. Total ion molarity upon dissolution of strong electrolyte
    (i) => {
      const salts = [['NaCl', 2], ['CaCl2', 3], ['AlCl3', 4], ['Mg(NO3)2', 3], ['K2SO4', 3], ['Na3PO4', 4], ['Al2(SO4)3', 5], ['LiBr', 2], ['Ba(OH)2', 3]];
      const [form, nIons] = salts[i]; const M = 0.2 * (1 + (i % 4)); const tot = Number((M * nIons).toFixed(2));
      return {
        ctxEn: `complete dissociation of aqueous \\(\\text{${form}}\\)`, ctxAr: `التفكك التام للملح \\(\\text{${form}}\\)`,
        bodyEn: `\\(${M.toFixed(1)}\\,\\text{M}\\) aqueous \\(\\text{${form}}\\) dissociates 100% into \\(${nIons}\\) ions per formula unit`,
        bodyAr: `محلول \\(\\text{${form}}\\) بتركيز \\(${M.toFixed(1)}\\,\\text{M}\\) يتفكك كلياً إلى \\(${nIons}\\) أيونات`,
        askEn: 'the total molarity of dissolved ions in M', askAr: 'التركيز المولي الكلي للأيونات الذائبة',
        val: tot, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(M * 10)} * ${nIons}, 10)`),
        solEn: `Total ion concentration \\(= ${nIons} \\times ${M.toFixed(1)} = ${tot.toFixed(1)}\\,\\text{M}\\).`,
        solAr: `التركيز الكلي للأيونات \\(= ${tot.toFixed(1)}\\,\\text{M}\\).`,
      };
    },
    // 7. Charles's Law V2 = V1 * T2 / T1
    (i) => {
      const [gEn, gAr] = GAS_SPECIES[i]; const T1 = 300; const T2 = 300 + (i + 1) * 60; const V1 = 5 + i;
      const V2 = Number(((V1 * T2) / T1).toFixed(1));
      return {
        ctxEn: `isobaric Charles expansion of ${gEn}`, ctxAr: `تمدد شارل ثابت الضغط لـ ${gAr}`,
        bodyEn: `\\(${V1}.0\\,\\text{L}\\) of ${gEn} at \\(${T1}\\,\\text{K}\\) is heated at constant pressure to \\(${T2}\\,\\text{K}\\)`,
        bodyAr: `عينة ${gAr} حجمها \\(${V1}.0\\,\\text{L}\\) عند \\(${T1}\\,\\text{K}\\) تُسخن بثبات الضغط إلى \\(${T2}\\,\\text{K}\\)`,
        askEn: 'the expanded volume in L', askAr: 'الحجم بعد التمدد باللتر',
        val: V2, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${V1 * T2}, ${T1})`),
        solEn: `Charles's law gives \\(V_2 = ${V1}(${T2}/${T1}) = ${V2.toFixed(1)}\\,\\text{L}\\).`,
        solAr: `بقانون شارل \\(V_2 = ${V2.toFixed(1)}\\,\\text{L}\\).`,
      };
    },
    // 8. Average kinetic energy ratio KE2/KE1 = T2/T1
    (i) => {
      const T1 = 200; const mult = 1.5 + i * 0.5; const T2 = Math.round(T1 * mult);
      return {
        ctxEn: `kinetic molecular theory temperature scaling #${i + 1}`, ctxAr: `النظرية الحركية للغازات #${i + 1}`,
        bodyEn: `an ideal gas sample is heated from \\(${T1}\\,\\text{K}\\) to \\(${T2}\\,\\text{K}\\)`,
        bodyAr: `تُسخن عينة غاز مثالي من \\(${T1}\\,\\text{K}\\) إلى \\(${T2}\\,\\text{K}\\)`,
        askEn: 'the ratio of final to initial average molecular kinetic energy \\(\\text{KE}_2/\\text{KE}_1\\)', askAr: 'نسبة متوسط الطاقة الحركية النهائية إلى الابتدائية',
        val: mult, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${T2}, ${T1})`),
        solEn: `Since \\(\\overline{\\text{KE}} = \\frac{3}{2}k_B T\\), the ratio equals \\(T_2/T_1 = ${T2}/${T1} = ${mult.toFixed(1)}\\).`,
        solAr: `النسبة تساوي \\(T_2/T_1 = ${mult.toFixed(1)}\\).`,
      };
    },
  ],
  'apchem-u4': [
    // 1. Limiting reactant product moles (2A + B -> 2C)
    (i) => {
      const nA = 4 + i * 2; const nB = 3 + i; const prod = Math.min(nA, 2 * nB);
      return {
        ctxEn: `limiting-reactant synthesis \\(2\\text{A} + \\text{B} \\to 2\\text{C}\\) trial #${i + 1}`, ctxAr: `تفاعل المادة المحددة #${i + 1}`,
        bodyEn: `\\(${nA}\\,\\text{mol}\\) of A reacts with \\(${nB}\\,\\text{mol}\\) of B according to \\(2\\text{A} + \\text{B} \\to 2\\text{C}\\)`,
        bodyAr: `يتفاعل \\(${nA}\\,\\text{mol}\\) من A مع \\(${nB}\\,\\text{mol}\\) من B وفق \\(2\\text{A} + \\text{B} \\to 2\\text{C}\\)`,
        askEn: 'the maximum theoretical yield of C in moles', askAr: 'أقصى ناتج نظري من C بالمول',
        val: prod, dec: 0, sympy_cert: H.sympyRatCert(`min(sp.Integer(${nA}), sp.Integer(${2 * nB}))`),
        solEn: `A can form \\(${nA}\\,\\text{mol}\\) C while B can form \\(${2 * nB}\\,\\text{mol}\\) C; the smaller value \\(${prod}\\,\\text{mol}\\) is the theoretical yield.`,
        solAr: `المادة المحددة تعطي الناتج الأصغر وهو \\(${prod}\\,\\text{mol}\\).`,
      };
    },
    // 2. Percent yield
    (i) => {
      const theo = 20 + i * 5; const pct = 60 + (i % 4) * 10; const act = (theo * pct) / 100;
      return {
        ctxEn: `precipitate synthesis efficiency audit #${i + 1}`, ctxAr: `حساب المردود المئوي للترسيب #${i + 1}`,
        bodyEn: `theoretical yield is \\(${theo}\\,\\text{g}\\) and isolated dried product mass is \\(${act}\\,\\text{g}\\)`,
        bodyAr: `الناتج النظري \\(${theo}\\,\\text{g}\\) والكتلة الفعلية المجففة \\(${act}\\,\\text{g}\\)`,
        askEn: 'the percent yield (%)', askAr: 'النسبة المئوية للمردود (%)',
        val: pct, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${act * 100}, ${theo})`),
        solEn: `Percent yield \\(= (${act}/${theo})\\times 100\\% = ${pct}\\%\\).`,
        solAr: `المردود المئوي يساوي \\(${pct}\\%\\).`,
      };
    },
    // 3. Monoprotic acid-base titration molarity M_a = M_b V_b / V_a
    (i) => {
      const [acEn, acAr] = ACID_SPECIES[i]; const Va = 20; const Vb = 10 + i * 5; const Mb = 0.2;
      const Ma = Number(((Mb * Vb) / Va).toFixed(2));
      return {
        ctxEn: `phenolphthalein equivalence titration of ${acEn}`, ctxAr: `معايرة ${acAr} حتى نقطة التكافؤ`,
        bodyEn: `\\(${Va}\\,\\text{mL}\\) of monoprotic ${acEn} reaches equivalence upon adding \\(${Vb}\\,\\text{mL}\\) of \\(${Mb.toFixed(1)}\\,\\text{M}\\) NaOH`,
        bodyAr: `يصل \\(${Va}\\,\\text{mL}\\) من ${acAr} أحادي البروتون للتكافؤ بإضافة \\(${Vb}\\,\\text{mL}\\) من NaOH تركيزه \\(${Mb.toFixed(1)}\\,\\text{M}\\)`,
        askEn: `the molarity of ${acEn} in M`, askAr: `تركيز ${acAr} المولي`,
        val: Ma, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(Mb * 10) * Vb}, ${Va * 10})`),
        solEn: `At 1:1 equivalence, \\(M_a = M_b V_b / V_a = (0.2)(${Vb})/${Va} = ${Ma.toFixed(2)}\\,\\text{M}\\).`,
        solAr: `عند التكافؤ 1:1 ينتج \\(M_a = ${Ma.toFixed(2)}\\,\\text{M}\\).`,
        figure: i < 4 ? { type: 'table', headers: ['Analyte Vol (mL)', 'Titrant NaOH (M)', 'Equiv Vol (mL)'], rows: [[`${Va}`, `${Mb.toFixed(1)}`, `${Vb}`]] } : undefined,
      };
    },
    // 4. Oxidation state of central transition/main element
    (i) => {
      const oxList = [['\\text{MnO}_4^{-}', 'Mn', 4, -1, 7], ['\\text{Cr}_2\\text{O}_7^{2-}', 'Cr', 7, -2, 6], ['\\text{SO}_4^{2-}', 'S', 4, -2, 6], ['\\text{NO}_3^{-}', 'N', 3, -1, 5], ['\\text{ClO}_4^{-}', 'Cl', 4, -1, 7], ['\\text{ClO}_3^{-}', 'Cl', 3, -1, 5], ['\\text{SO}_3^{2-}', 'S', 3, -2, 4], ['\\text{NO}_2^{-}', 'N', 2, -1, 3], ['\\text{IO}_3^{-}', 'I', 3, -1, 5]];
      const [ion, el, nO, chg, ox] = oxList[i]; const mult = el === 'Cr' ? 2 : 1;
      return {
        ctxEn: `redox oxidation-number assignment in \\(${ion}\\)`, ctxAr: `تحديد عدد التأكسد في الأيون \\(${ion}\\)`,
        bodyEn: `in \\(${ion}\\) each oxygen has oxidation state \\(-2\\) and the net ionic charge is \\(${chg}\\)`,
        bodyAr: `في الأيون \\(${ion}\\) عدد تأكسد الأكسجين \\(-2\\) والشحنة الصافية \\(${chg}\\)`,
        askEn: `the oxidation state of ${el}`, askAr: `عدد تأكسد العنصر ${el}`,
        val: ox, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${chg} + 2*${nO}, ${mult})`),
        solEn: `Solving \\(${mult}x + ${nO}(-2) = ${chg}\\) yields \\(x = +${ox}\\).`,
        solAr: `بحل المعادلة ينتج عدد التأكسد \\(+${ox}\\).`,
      };
    },
    // 5. Electrons transferred in balanced half-reaction
    (i) => {
      const m = 2 + (i % 3); const dOx = 2 + (i % 4); const eTot = m * dOx;
      return {
        ctxEn: `half-reaction electron balance #${i + 1}`, ctxAr: `موازنة إلكترونات نصف التفاعل #${i + 1}`,
        bodyEn: `a redox half-reaction reduces \\(${m}\\) metal ions whose oxidation state drops by \\(${dOx}\\) units each`,
        bodyAr: `نصف تفاعل اختزال يخفض عدد تأكسد \\(${m}\\) أيونات بمقدار \\(${dOx}\\) لكل أيون`,
        askEn: 'the number of electrons transferred in the balanced half-reaction', askAr: 'عدد الإلكترونات المنتقلة في نصف التفاعل الموزون',
        val: eTot, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${m} * ${dOx})`),
        solEn: `Total electrons \\(= ${m} \\times ${dOx} = ${eTot}\\).`,
        solAr: `مجموع الإلكترونات \\(${m} \\times ${dOx} = ${eTot}\\).`,
      };
    },
    // 6. Diprotic acid neutralization volume
    (i) => {
      const Va = 25; const Ma = 0.1 * (1 + (i % 4)); const Mb = 0.2;
      const Vb = Number(((2 * Ma * Va) / Mb).toFixed(1));
      return {
        ctxEn: `diprotic \\(\\text{H}_2\\text{SO}_4\\) complete neutralization #${i + 1}`, ctxAr: `معايرة حمض ثنائي البروتون #${i + 1}`,
        bodyEn: `\\(${Va}\\,\\text{mL}\\) of \\(${Ma.toFixed(1)}\\,\\text{M}\\) diprotic \\(\\text{H}_2\\text{SO}_4\\) is completely neutralized by \\(${Mb.toFixed(1)}\\,\\text{M}\\) NaOH`,
        bodyAr: `معايرة \\(${Va}\\,\\text{mL}\\) من \\(\\text{H}_2\\text{SO}_4\\) تركيزه \\(${Ma.toFixed(1)}\\,\\text{M}\\) بواسطة \\(${Mb.toFixed(1)}\\,\\text{M}\\) NaOH`,
        askEn: 'the required NaOH volume in mL', askAr: 'حجم NaOH اللازم بالمليلتر',
        val: Vb, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(2 * ${Math.round(Ma * 10)} * ${Va}, ${Math.round(Mb * 10)})`),
        solEn: `With 2 mol OH⁻ per mol \\(\\text{H}_2\\text{SO}_4\\), \\(V_b = 2(${Ma.toFixed(1)})(${Va})/${Mb.toFixed(1)} = ${Vb.toFixed(1)}\\,\\text{mL}\\).`,
        solAr: `الحجم اللازم يساوي \\(${Vb.toFixed(1)}\\,\\text{mL}\\).`,
      };
    },
    // 7. Hydrate water count x in Salt·xH2O
    (i) => {
      const x = 2 + (i % 6); const nSalt = 0.25 * (1 + (i % 3)); const nH2O = nSalt * x;
      return {
        ctxEn: `crucible dehydration of hydrated salt #${i + 1}`, ctxAr: `تسخين ملح متميه لتحديد ماء التبلور #${i + 1}`,
        bodyEn: `heating drives off \\(${nH2O.toFixed(2)}\\,\\text{mol}\\) of \\(\\text{H}_2\\text{O}\\) leaving \\(${nSalt.toFixed(2)}\\,\\text{mol}\\) of anhydrous salt`,
        bodyAr: `يؤدي التسخين لفقدان \\(${nH2O.toFixed(2)}\\,\\text{mol}\\) ماء ويبقى \\(${nSalt.toFixed(2)}\\,\\text{mol}\\) ملح لا مائي`,
        askEn: 'the hydrate integer \\(x\\) in \\(\\text{Salt}\\cdot x\\text{H}_2\\text{O}\\)', askAr: 'عدد جزيئات ماء التبلور \\(x\\)',
        val: x, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(nH2O * 100)}, ${Math.round(nSalt * 100)})`),
        solEn: `\\(x = n_{\\text{H}_2\\text{O}}/n_{\\text{salt}} = ${nH2O.toFixed(2)}/${nSalt.toFixed(2)} = ${x}\\).`,
        solAr: `\\(x = ${x}\\).`,
      };
    },
    // 8. Remaining excess reactant moles
    (i) => {
      const nA = 10 + i * 2; const nB = 3 + (i % 4); const rem = nA - 2 * nB;
      return {
        ctxEn: `excess-reagent tracking in \\(2\\text{A} + \\text{B} \\to \\text{D}\\) #${i + 1}`, ctxAr: `تتبع المادة الفائضة #${i + 1}`,
        bodyEn: `initially \\(${nA}\\,\\text{mol}\\) of A and \\(${nB}\\,\\text{mol}\\) of B react completely via \\(2\\text{A} + \\text{B} \\to \\text{D}\\)`,
        bodyAr: `يتفاعل \\(${nA}\\,\\text{mol}\\) من A مع \\(${nB}\\,\\text{mol}\\) من B وفق \\(2\\text{A} + \\text{B} \\to \\text{D}\\)`,
        askEn: 'the unreacted excess moles of A remaining', askAr: 'عدد مولات A الفائضة المتبقية',
        val: rem, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${nA} - 2*${nB})`),
        solEn: `Consuming all \\(${nB}\\,\\text{mol}\\) B uses \\(${2 * nB}\\,\\text{mol}\\) A, leaving \\(${nA} - ${2 * nB} = ${rem}\\,\\text{mol}\\).`,
        solAr: `يتبقى \\(${rem}\\,\\text{mol}\\) من A.`,
      };
    },
  ],
  'apchem-u5': [
    // 1. Reaction rate factor when [A] scales (Rate = k[A]^2[B])
    (i) => {
      const fA = 2 + (i % 3); const fB = 1 + (i % 4); const mult = fA * fA * fB;
      return {
        ctxEn: `initial-rate law scaling for \\(\\text{Rate} = k[\\text{A}]^2[\\text{B}]\\) #${i + 1}`, ctxAr: `قانون سرعة التفاعل #${i + 1}`,
        bodyEn: `for \\(\\text{Rate} = k[\\text{A}]^2[\\text{B}]\\), concentration \\([\\text{A}]\\) is multiplied by \\(${fA}\\) and \\([\\text{B}]\\) is multiplied by \\(${fB}\\)`,
        bodyAr: `في القانون \\(\\text{Rate} = k[\\text{A}]^2[\\text{B}]\\) يُضرب \\([\\text{A}]\\) في \\(${fA}\\) و\\([\\text{B}]\\) في \\(${fB}\\)`,
        askEn: 'the factor by which the reaction rate increases', askAr: 'معامل تضاعف سرعة التفاعل',
        val: mult, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${fA}**2 * ${fB})`),
        solEn: `Rate scales by \\(${fA}^2 \\times ${fB} = ${mult}\\).`,
        solAr: `تتضاعف السرعة بمعامل \\(${mult}\\).`,
      };
    },
    // 2. First-order half-life decay after n half-lives
    (i) => {
      const nHalf = 1 + (i % 4); const c0 = 80 * (1 + (i % 3)); const cF = c0 / Math.pow(2, nHalf);
      const tHalf = 5 + i * 2; const t = tHalf * nHalf;
      return {
        ctxEn: `first-order radioactive/chemical decay #${i + 1}`, ctxAr: `اضمحلال من الرتبة الأولى #${i + 1}`,
        bodyEn: `a first-order reactant with half-life \\(t_{1/2} = ${tHalf}\\,\\text{min}\\) starts at \\(${c0}\\,\\text{mM}\\) and decays for \\(${t}\\,\\text{min}\\)`,
        bodyAr: `متفاعل من الرتبة الأولى نصف عمره \\(${tHalf}\\,\\text{min}\\) يبدأ بـ \\(${c0}\\,\\text{mM}\\) لمدة \\(${t}\\,\\text{min}\\)`,
        askEn: 'the remaining reactant concentration in mM', askAr: 'التركيز المتبقي بوحدة mM',
        val: cF, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${c0}, 2**${nHalf})`),
        solEn: `Elapsed time is \\(${nHalf}\\) half-lives, leaving \\(${c0}/2^{${nHalf}} = ${cF}\\,\\text{mM}\\).`,
        solAr: `بعد \\(${nHalf}\\) فترات نصف عمر يتبقى \\(${cF}\\,\\text{mM}\\).`,
        figure: i < 4 ? { type: 'plot', title: `1st-Order Decay (t_1/2 = ${tHalf} min)`, xl: [0, t * 1.2], yl: [0, c0 * 1.1], fns: [{ expr: `${c0}*exp(-0.693*x/${tHalf})`, color: '#dc2626' }], pts: [[t, cF]] } : undefined,
      };
    },
    // 3. Stoichiometric rate relation 2N2O5 -> 4NO2 + O2
    (i) => {
      const rO2 = 0.02 * (i + 1); const rNO2 = Number((4 * rO2).toFixed(2));
      return {
        ctxEn: `stoichiometric rate coupling in \\(2\\text{N}_2\\text{O}_5 \\to 4\\text{NO}_2 + \\text{O}_2\\) #${i + 1}`, ctxAr: `ربط سرعات التفاعل التكافؤي #${i + 1}`,
        bodyEn: `\\(\\text{O}_2\\) forms at \\(${rO2.toFixed(2)}\\,\\text{M/s}\\) during decomposition \\(2\\text{N}_2\\text{O}_5 \\to 4\\text{NO}_2 + \\text{O}_2\\)`,
        bodyAr: `يتكون \\(\\text{O}_2\\) بمعدل \\(${rO2.toFixed(2)}\\,\\text{M/s}\\) في التفاعل \\(2\\text{N}_2\\text{O}_5 \\to 4\\text{NO}_2 + \\text{O}_2\\)`,
        askEn: 'the rate of formation of \\(\\text{NO}_2\\) in M/s', askAr: 'معدل تكوّن \\(\\text{NO}_2\\) بوحدة M/s',
        val: rNO2, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(4 * ${Math.round(rO2 * 100)}, 100)`),
        solEn: `\\(\\Delta[\\text{NO}_2]/\\Delta t = 4(\\Delta[\\text{O}_2]/\\Delta t) = 4(${rO2.toFixed(2)}) = ${rNO2.toFixed(2)}\\,\\text{M/s}\\).`,
        solAr: `معدل تكوّن \\(\\text{NO}_2\\) أربعة أضعاف الأكسجين \\(= ${rNO2.toFixed(2)}\\,\\text{M/s}\\).`,
      };
    },
    // 4. Overall reaction order from initial rate law
    (i) => {
      const a = i % 3; const b = 1 + (i % 3); const tot = a + b;
      return {
        ctxEn: `overall kinetic order determination #${i + 1}`, ctxAr: `تحديد الرتبة الكلية للتفاعل #${i + 1}`,
        bodyEn: `initial-rate data fit the law \\(\\text{Rate} = k[\\text{X}]^{${a}}[\\text{Y}]^{${b}}\\)`,
        bodyAr: `توافق بيانات السرعة الابتدائية القانون \\(\\text{Rate} = k[\\text{X}]^{${a}}[\\text{Y}]^{${b}}\\)`,
        askEn: 'the overall reaction order', askAr: 'الرتبة الكلية للتفاعل',
        val: tot, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${a} + ${b})`),
        solEn: `Overall order equals the sum of exponents: \\(${a} + ${b} = ${tot}\\).`,
        solAr: `الرتبة الكلية هي مجموع الأسس \\(${a} + ${b} = ${tot}\\).`,
      };
    },
    // 5. Zeroth-order concentration [A]t = [A]0 - kt
    (i) => {
      const c0 = 2.0 + i * 0.4; const k = 0.05 * (1 + (i % 3)); const t = 10;
      const ct = Number((c0 - k * t).toFixed(2));
      return {
        ctxEn: `zeroth-order surface-catalyzed decomposition #${i + 1}`, ctxAr: `تفاعل من الرتبة الصفرية على سطح حفاز #${i + 1}`,
        bodyEn: `a zeroth-order reaction with \\(k = ${k.toFixed(2)}\\,\\text{M/s}\\) begins at \\([\\text{A}]_0 = ${c0.toFixed(1)}\\,\\text{M}\\) and proceeds for \\(${t}\\,\\text{s}\\)`,
        bodyAr: `تفاعل من الرتبة الصفرية ثابته \\(${k.toFixed(2)}\\,\\text{M/s}\\) يبدأ من \\(${c0.toFixed(1)}\\,\\text{M}\\) لمدة \\(${t}\\,\\text{s}\\)`,
        askEn: 'the remaining concentration \\([\\text{A}]_t\\) in M', askAr: 'التركيز المتبقي بوحدة M',
        val: ct, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(c0 * 100)} - ${Math.round(k * 100)} * ${t}, 100)`),
        solEn: `\\([\\text{A}]_t = ${c0.toFixed(1)} - (${k.toFixed(2)})(${t}) = ${ct.toFixed(2)}\\,\\text{M}\\).`,
        solAr: `\\([\\text{A}]_t = ${ct.toFixed(2)}\\,\\text{M}\\).`,
      };
    },
    // 6. Second-order integrated rate law 1/[A]t = 1/[A]0 + kt
    (i) => {
      const inv0 = 2 + (i % 3); const k = 0.5 * (1 + (i % 4)); const t = 4;
      const invT = inv0 + k * t;
      return {
        ctxEn: `second-order dimerization kinetics #${i + 1}`, ctxAr: `حركية التفاعل من الرتبة الثانية #${i + 1}`,
        bodyEn: `for a second-order reaction with \\(k = ${k.toFixed(1)}\\,\\text{M}^{-1}\\text{s}^{-1}\\) and initial \\(1/[\\text{A}]_0 = ${inv0}\\,\\text{M}^{-1}\\), elapsed time is \\(${t}\\,\\text{s}\\)`,
        bodyAr: `تفاعل من الرتبة الثانية فيه \\(k = ${k.toFixed(1)}\\) و\\(1/[\\text{A}]_0 = ${inv0}\\) لمدة \\(${t}\\,\\text{s}\\)`,
        askEn: 'the reciprocal concentration \\(1/[\\text{A}]_t\\) in \\(\\text{M}^{-1}\\)', askAr: 'مقلوب التركيز \\(1/[\\text{A}]_t\\)',
        val: invT, dec: 1, sympy_cert: H.sympyRatCert(`sp.Integer(${inv0}) + sp.Rational(${Math.round(k * 10)} * ${t}, 10)`),
        solEn: `\\(1/[\\text{A}]_t = ${inv0} + (${k.toFixed(1)})(${t}) = ${invT.toFixed(1)}\\,\\text{M}^{-1}\\).`,
        solAr: `\\(1/[\\text{A}]_t = ${invT.toFixed(1)}\\,\\text{M}^{-1}\\).`,
      };
    },
    // 7. Reverse activation energy Ea_rev = Ea_fwd - ΔH
    (i) => {
      const eaF = 55 + i * 10; const dH = -(20 + i * 5); const eaR = eaF - dH;
      return {
        ctxEn: `reaction energy profile barrier analysis #${i + 1}`, ctxAr: `تحليل حاجز طاقة التنشيط #${i + 1}`,
        bodyEn: `an exothermic reaction has forward activation energy \\(E_{a,\\text{fwd}} = ${eaF}\\,\\text{kJ/mol}\\) and \\(\\Delta H = ${dH}\\,\\text{kJ/mol}\\)`,
        bodyAr: `تفاعل طارد للحرارة طاقة تنشيطه الأمامية \\(${eaF}\\,\\text{kJ/mol}\\) و\\(\\Delta H = ${dH}\\,\\text{kJ/mol}\\)`,
        askEn: 'the reverse activation energy \\(E_{a,\\text{rev}}\\) in kJ/mol', askAr: 'طاقة التنشيط للتفاعل العكسي بوحدة \(\text{kJ/mol}\)',
        val: eaR, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${eaF} - (${dH}))`),
        solEn: `\\(E_{a,\\text{rev}} = E_{a,\\text{fwd}} - \\Delta H = ${eaF} - (${dH}) = ${eaR}\\,\\text{kJ/mol}\\).`,
        solAr: `طاقة التنشيط العكسية تساوي \\(${eaR}\\,\\text{kJ/mol}\\).`,
      };
    },
    // 8. Rate constant k from Rate = k[A][B]
    (i) => {
      const cA = 0.2; const cB = 0.5; const k = 2 + i * 2; const rate = Number((k * cA * cB).toFixed(2));
      return {
        ctxEn: `bimolecular rate-constant calibration #${i + 1}`, ctxAr: `معايرة ثابت سرعة التفاعل #${i + 1}`,
        bodyEn: `with \\(\\text{Rate} = k[\\text{A}][\\text{B}]\\), measurements give \\([\\text{A}] = 0.20\\,\\text{M}\\), \\([\\text{B}] = 0.50\\,\\text{M}\\), and \\(\\text{Rate} = ${rate.toFixed(2)}\\,\\text{M/s}\\)`,
        bodyAr: `في القانون \\(\\text{Rate} = k[\\text{A}][\\text{B}]\\) كانت \\([\\text{A}]=0.20\\) و\\([\\text{B}]=0.50\\) والسرعة \\(${rate.toFixed(2)}\\,\\text{M/s}\\)`,
        askEn: 'the numerical value of rate constant \\(k\\) (in \\(\\text{M}^{-1}\\text{s}^{-1}\\))', askAr: 'قيمة ثابت السرعة k',
        val: k, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(rate * 100)}, 10)`),
        solEn: `\\(k = ${rate.toFixed(2)} / (0.20 \\times 0.50) = ${k}\\,\\text{M}^{-1}\\text{s}^{-1}\\).`,
        solAr: `ثابت السرعة \\(k = ${k}\\).`,
        figure: i < 4 ? { type: 'table', headers: ['[A] (M)', '[B] (M)', 'Initial Rate (M/s)'], rows: [['0.20', '0.50', `${rate.toFixed(2)}`], ['0.40', '0.50', `${(rate * 2).toFixed(2)}`]] } : undefined,
      };
    },
  ],
  'apchem-u6': [
    // 1. Coffee-cup calorimetry q = mcΔT
    (i) => {
      const m = 50 + i * 25; const dT = 4 + (i % 5) * 2; const q = m * 4.2 * dT;
      return {
        ctxEn: `coffee-cup aqueous calorimetry trial #${i + 1}`, ctxAr: `تجربة المسعر الحراري المائي #${i + 1}`,
        bodyEn: `\\(${m}\\,\\text{g}\\) of aqueous solution (\\(c = 4.2\\,\\text{J/g}\\cdot\\text{K}\\)) warms by \\(\\Delta T = +${dT}\\,\\text{K}\\)`,
        bodyAr: `يسخن \\(${m}\\,\\text{g}\\) من محلول مائي حرارته النوعية \\(4.2\\,\\text{J/g}\\cdot\\text{K}\\) بمقدار \\(+${dT}\\,\\text{K}\\)`,
        askEn: 'the heat absorbed by the solution in joules', askAr: 'الحرارة الممتصة بواسطة المحلول بالجول',
        val: q, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${m} * 42 * ${dT}, 10)`),
        solEn: `\\(q = mc\\Delta T = (${m})(4.2)(${dT}) = ${q}\\,\\text{J}\\).`,
        solAr: `\\(q = mc\\Delta T = ${q}\\,\\text{J}\\).`,
      };
    },
    // 2. Molar enthalpy ΔH = -q / n
    (i) => {
      const qkJ = 12 + i * 6; const n = 0.25 * (1 + (i % 3)); const dH = -(qkJ / n);
      return {
        ctxEn: `molar enthalpy of dissolution #${i + 1}`, ctxAr: `حرارة الذوبان المولية #${i + 1}`,
        bodyEn: `dissolving \\(${n.toFixed(2)}\\,\\text{mol}\\) of salt releases \\(${qkJ}\\,\\text{kJ}\\) into the calorimeter water`,
        bodyAr: `ذوبان \\(${n.toFixed(2)}\\,\\text{mol}\\) ملح يطلق \\(${qkJ}\\,\\text{kJ}\\) إلى ماء المسعر`,
        askEn: 'the molar enthalpy \\(\\Delta H_{\\text{soln}}\\) in kJ/mol', askAr: 'المحتوى الحراري المولي للذوبان بوحدة \(\text{kJ/mol}\)',
        val: dH, dec: 0, sympy_cert: H.sympyRatCert(`-sp.Rational(${qkJ * 100}, ${Math.round(n * 100)})`),
        solEn: `Exothermic sign gives \\(\\Delta H = -${qkJ}/${n.toFixed(2)} = ${dH}\\,\\text{kJ/mol}\\).`,
        solAr: `بما أن التفاعل طارد للحرارة فالقيمة \\(${dH}\\,\\text{kJ/mol}\\).`,
      };
    },
    // 3. Hess's law cycle sum
    (i) => {
      const h1 = -(120 + i * 25); const h2 = -(60 + i * 15); const tot = h1 + 2 * h2;
      return {
        ctxEn: `Hess's Law two-step thermochemical cycle #${i + 1}`, ctxAr: `دورة قانون هس ذات الخطوتين #${i + 1}`,
        bodyEn: `step 1 has \\(\\Delta H_1 = ${h1}\\,\\text{kJ}\\) and step 2 has \\(\\Delta H_2 = ${h2}\\,\\text{kJ}\\); the target reaction equals Step 1 + 2(Step 2)`,
        bodyAr: `للخطوة الأولى \\(\\Delta H_1 = ${h1}\\,\\text{kJ}\\) وللثانية \\(${h2}\\,\\text{kJ}\\) والتفاعل الهدف يساوي الأولى + ضعف الثانية`,
        askEn: 'the net reaction enthalpy \\(\\Delta H_{\\text{net}}\\) in kJ', askAr: 'المحتوى الحراري الكلي للتفاعل بـ kJ',
        val: tot, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${h1} + 2*${h2})`),
        solEn: `By Hess's Law, \\(\\Delta H_{\\text{net}} = ${h1} + 2(${h2}) = ${tot}\\,\\text{kJ}\\).`,
        solAr: `وفق قانون هس \\(\\Delta H = ${tot}\\,\\text{kJ}\\).`,
      };
    },
    // 4. Standard enthalpy of formation Σprod - Σreact
    (i) => {
      const prod = -(400 + i * 40); const react = -(150 + i * 20); const dH = prod - react;
      return {
        ctxEn: `standard enthalpy of formation calculation #${i + 1}`, ctxAr: `حساب حرارة التفاعل من حرارة التكوين #${i + 1}`,
        bodyEn: `\\(\\sum \\Delta H_f^\\circ(\\text{products}) = ${prod}\\,\\text{kJ/mol}\\) and \\(\\sum \\Delta H_f^\\circ(\\text{reactants}) = ${react}\\,\\text{kJ/mol}\\)`,
        bodyAr: `مجموع حرارات تكوين النواتج \\(${prod}\\,\\text{kJ/mol}\\) والمتفاعلات \\(${react}\\,\\text{kJ/mol}\\)`,
        askEn: 'the standard reaction enthalpy \\(\\Delta H_{\\text{rxn}}^\\circ\\) in kJ/mol', askAr: 'حرارة التفاعل القياسية بوحدة \(\text{kJ/mol}\)',
        val: dH, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${prod} - (${react}))`),
        solEn: `\\(\\Delta H_{\\text{rxn}}^\\circ = (${prod}) - (${react}) = ${dH}\\,\\text{kJ/mol}\\).`,
        solAr: `\\(\\Delta H^\\circ = ${dH}\\,\\text{kJ/mol}\\).`,
      };
    },
    // 5. Phase-change latent heat q = n * ΔH_vap
    (i) => {
      const n = 2 + i; const dvap = 30 + (i % 4) * 5; const q = n * dvap;
      return {
        ctxEn: `boiling plateau vaporization calorimetry #${i + 1}`, ctxAr: `حرارة التبخر عند ثبات الدرجة #${i + 1}`,
        bodyEn: `\\(${n}\\,\\text{mol}\\) of a liquid with \\(\\Delta H_{\\text{vap}} = ${dvap}\\,\\text{kJ/mol}\\) vaporizes isothermally at its normal boiling point`,
        bodyAr: `يتبخر \\(${n}\\,\\text{mol}\\) من سائل حرارة تبخره \\(${dvap}\\,\\text{kJ/mol}\\) عند درجة غليانه`,
        askEn: 'the heat required for vaporization in kJ', askAr: 'الحرارة اللازمة للتبخر بـ kJ',
        val: q, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${n} * ${dvap})`),
        solEn: `\\(q = n\\Delta H_{\\text{vap}} = (${n})(${dvap}) = ${q}\\,\\text{kJ}\\).`,
        solAr: `\\(q = ${q}\\,\\text{kJ}\\).`,
      };
    },
    // 6. Specific heat metal identification c = q / (m ΔT)
    (i) => {
      const [mEn, mAr] = METAL_SPECIES[i]; const m = 20 + i * 5; const dT = 20; const cVal = 0.2 + (i % 5) * 0.1;
      const q = Math.round(m * cVal * dT);
      return {
        ctxEn: `specific heat capacity assay of ${mEn}`, ctxAr: `قياس الحرارة النوعية لفلز ${mAr}`,
        bodyEn: `a \\(${m}\\,\\text{g}\\) block of ${mEn} absorbs \\(${q}\\,\\text{J}\\) and warms by \\(${dT}\\,\\text{K}\\)`,
        bodyAr: `كتلة \\(${m}\\,\\text{g}\\) من ${mAr} تمتص \\(${q}\\,\\text{J}\\) فترتفع حرارتها \\(${dT}\\,\\text{K}\\)`,
        askEn: `the specific heat capacity of ${mEn} in \\(\\text{J/(g}\\cdot\\text{K)}\\)`, askAr: `الحرارة النوعية لـ ${mAr}`,
        val: cVal, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${q}, ${m * dT})`),
        solEn: `\\(c = q/(m\\Delta T) = ${q}/(${m}\\times ${dT}) = ${cVal.toFixed(1)}\\,\\text{J/(g}\\cdot\\text{K)}\\).`,
        solAr: `الحرارة النوعية \\(${cVal.toFixed(1)}\\,\\text{J/(g}\\cdot\\text{K)}\\).`,
        figure: i < 4 ? { type: 'table', headers: ['Metal', 'Mass (g)', 'q (J)', 'ΔT (K)'], rows: [[mEn, `${m}`, `${q}`, `${dT}`]] } : undefined,
      };
    },
    // 7. Enthalpy of solution = ΔH_lattice + ΔH_hyd
    (i) => {
      const [spEn, spAr] = CHEM_SPECIES[i]; const lat = 700 + i * 40; const hyd = -(720 + i * 35); const solH = lat + hyd;
      return {
        ctxEn: `Born-Haber dissolution cycle of ${spEn}`, ctxAr: `دورة ذوبان ${spAr}`,
        bodyEn: `breaking the ${spEn} lattice costs \\(+${lat}\\,\\text{kJ/mol}\\) while ion hydration releases \\(${hyd}\\,\\text{kJ/mol}\\)`,
        bodyAr: `كسر شبكة ${spAr} يتطلب \\(+${lat}\\,\\text{kJ/mol}\\) وإماهة الأيونات تطلق \\(${hyd}\\,\\text{kJ/mol}\\)`,
        askEn: 'the enthalpy of solution \\(\\Delta H_{\\text{soln}}\\) in kJ/mol', askAr: 'المحتوى الحراري للذوبان بوحدة \(\text{kJ/mol}\)',
        val: solH, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${lat} + (${hyd}))`),
        solEn: `\\(\\Delta H_{\\text{soln}} = ${lat} + (${hyd}) = ${solH}\\,\\text{kJ/mol}\\).`,
        solAr: `\\(\\Delta H_{\\text{soln}} = ${solH}\\,\\text{kJ/mol}\\).`,
      };
    },
    // 8. Thermal equilibrium of equal-mass water mixing
    (i) => {
      const T1 = 20 + i * 2; const T2 = 60 + i * 4; const Tf = (T1 + T2) / 2;
      return {
        ctxEn: `isolated water-mixing calorimetry #${i + 1}`, ctxAr: `اتزان حراري لخليط ماء معزول #${i + 1}`,
        bodyEn: `equal masses of liquid water at \\(${T1}^\\circ\\text{C}\\) and \\(${T2}^\\circ\\text{C}\\) are mixed in an ideal insulated vessel`,
        bodyAr: `يُمزج مقداران متساويان من الماء عند \\(${T1}^\\circ\\text{C}\\) و\\(${T2}^\\circ\\text{C}\\) في وعاء معزول`,
        askEn: 'the final equilibrium temperature in °C', askAr: 'درجة حرارة الاتزان النهائية بالدرجة المئوية',
        val: Tf, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${T1} + ${T2}, 2)`),
        solEn: `With equal heat capacities, \\(T_f = (${T1} + ${T2})/2 = ${Tf}^\\circ\\text{C}\\).`,
        solAr: `درجة الاتزان هي المتوسط الحسابي \\(${Tf}^\\circ\\text{C}\\).`,
      };
    },
  ],
  'apchem-u7': [
    // 1. Kc from equilibrium concentrations A + B <-> 2C
    (i) => {
      const cA = 0.5; const cB = 0.5; const cC = 1 + (i % 5); const Kc = (cC * cC) / (cA * cB);
      return {
        ctxEn: `gas-phase equilibrium \\(\\text{A} + \\text{B} \\rightleftharpoons 2\\text{C}\\) #${i + 1}`, ctxAr: `اتزان غازي #${i + 1}`,
        bodyEn: `at equilibrium for \\(\\text{A} + \\text{B} \\rightleftharpoons 2\\text{C}\\), \\([\\text{A}] = 0.5\\,\\text{M}\\), \\([\\text{B}] = 0.5\\,\\text{M}\\), and \\([\\text{C}] = ${cC}.0\\,\\text{M}\\)`,
        bodyAr: `عند الاتزان كانت \\([\\text{A}]=0.5\\,\\text{M}\\) و\\([\\text{B}]=0.5\\,\\text{M}\\) و\\([\\text{C}]=${cC}.0\\,\\text{M}\\)`,
        askEn: 'the equilibrium constant \\(K_c\\)', askAr: 'ثابت الاتزان \\(K_c\\)',
        val: Kc, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${cC * cC} * 4, 1)`),
        solEn: `\\(K_c = [\\text{C}]^2 / ([\\text{A}][\\text{B}]) = ${cC}^2 / (0.25) = ${Kc}\\).`,
        solAr: `\\(K_c = ${Kc}\\).`,
      };
    },
    // 2. Reaction quotient Q
    (i) => {
      const pA = 2; const pB = 1 + (i % 4); const pC = 4 + i * 2; const Q = pC / (pA * pB);
      const cleanPC = pA * pB * (2 + (i % 5)); const cleanQ = cleanPC / (pA * pB);
      return {
        ctxEn: `reaction-quotient snapshot for \\(\\text{A}(g) + \\text{B}(g) \\rightleftharpoons \\text{C}(g)\\) #${i + 1}`, ctxAr: `حاصل التفاعل اللحظي #${i + 1}`,
        bodyEn: `partial pressures are \\(P_A = ${pA}\\,\\text{atm}\\), \\(P_B = ${pB}\\,\\text{atm}\\), and \\(P_C = ${cleanPC}\\,\\text{atm}\\)`,
        bodyAr: `الضغوط الجزئية \\(P_A=${pA}\\,\\text{atm}\\) و\\(P_B=${pB}\\,\\text{atm}\\) و\\(P_C=${cleanPC}\\,\\text{atm}\\)`,
        askEn: 'the reaction quotient \\(Q_p\\)', askAr: 'حاصل التفاعل \\(Q_p\\)',
        val: cleanQ, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${cleanPC}, ${pA * pB})`),
        solEn: `\\(Q_p = P_C / (P_A P_B) = ${cleanPC}/(${pA}\\times ${pB}) = ${cleanQ}\\).`,
        solAr: `\\(Q_p = ${cleanQ}\\).`,
      };
    },
    // 3. Manipulating K (scaling by 2 and adding K1 * K2)
    (i) => {
      const k1 = 2 + (i % 4); const k2 = 3 + (i % 5); const kNet = k1 * k1 * k2;
      return {
        ctxEn: `coupled equilibrium constant combination #${i + 1}`, ctxAr: `دمج ثوابت الاتزان لتفاعلين #${i + 1}`,
        bodyEn: `reaction 1 (\\(K_1 = ${k1}\\)) is doubled and added to reaction 2 (\\(K_2 = ${k2}\\))`,
        bodyAr: `يُضاعف التفاعل الأول (\\(K_1=${k1}\\)) ويُجمع مع الثاني (\\(K_2=${k2}\\))`,
        askEn: 'the overall equilibrium constant \\(K_{\\text{net}}\\)', askAr: 'ثابت الاتزان الكلي',
        val: kNet, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${k1}**2 * ${k2})`),
        solEn: `Doubling squares \\(K_1\\) and adding multiplies constants: \\(K_{\\text{net}} = ${k1}^2 \\times ${k2} = ${kNet}\\).`,
        solAr: `\\(K_{\\text{net}} = ${k1}^2 \\times ${k2} = ${kNet}\\).`,
      };
    },
    // 4. Ksp from molar solubility s (MX -> M+ + X-)
    (i) => {
      const s = 2 + i; // x 10^-4 M -> Ksp = s^2 x 10^-8
      const coeff = s * s;
      return {
        ctxEn: `sparingly soluble 1:1 salt \\(\\text{MX}\\) saturation #${i + 1}`, ctxAr: `ذوبانية ملح شحيح الذوبان 1:1 #${i + 1}`,
        bodyEn: `a 1:1 salt MX has molar solubility \\(s = ${s}\\times 10^{-4}\\,\\text{M}\\) in pure water`,
        bodyAr: `ملح MX بنسبة 1:1 ذوبانيته المولية \\(${s}\\times 10^{-4}\\,\\text{M}\\) في الماء النقي`,
        askEn: 'the value of \\(K_{sp}\\) in units of \\(10^{-8}\\)', askAr: 'قيمة \\(K_{sp}\\) بوحدة \\(10^{-8}\\)',
        val: coeff, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${s}**2)`),
        solEn: `\\(K_{sp} = s^2 = (${s}\\times 10^{-4})^2 = ${coeff}\\times 10^{-8}\\).`,
        solAr: `\\(K_{sp} = s^2 = ${coeff}\\times 10^{-8}\\).`,
      };
    },
    // 5. Ksp of MX2 salt (Ksp = 4s^3)
    (i) => {
      const s = 1 + (i % 5); const coeff = 4 * s * s * s;
      return {
        ctxEn: `1:2 ionic solid \\(\\text{MX}_2\\) solubility equilibrium #${i + 1}`, ctxAr: `اتزان ذوبان ملح \\(\\text{MX}_2\\) #${i + 1}`,
        bodyEn: `sparingly soluble \\(\\text{MX}_2\\) dissolves to molar solubility \\(s = ${s}\\times 10^{-3}\\,\\text{M}\\)`,
        bodyAr: `ملح \\(\\text{MX}_2\\) ذوبانيته المولية \\(${s}\\times 10^{-3}\\,\\text{M}\\)`,
        askEn: 'the value of \\(K_{sp}\\) in units of \\(10^{-9}\\)', askAr: 'قيمة \\(K_{sp}\\) بوحدة \\(10^{-9}\\)',
        val: coeff, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(4 * ${s}**3)`),
        solEn: `\\(K_{sp} = [\\text{M}^{2+}][\\text{X}^-]^2 = s(2s)^2 = 4s^3 = 4(${s})^3\\times 10^{-9} = ${coeff}\\times 10^{-9}\\).`,
        solAr: `\\(K_{sp} = 4s^3 = ${coeff}\\times 10^{-9}\\).`,
      };
    },
    // 6. Common-ion solubility s = Ksp / [X-]
    (i) => {
      const kCoeff = 12 + i * 6; const cX = 0.2; const sCoeff = kCoeff / cX; // x 10^-10 -> wait keep clean integer
      const kC = 6 * (i + 1); const cCommon = 0.2; const res = Math.round(kC / cCommon); // in 10^-10 M
      return {
        ctxEn: `common-ion suppression of AgX in \\(0.20\\,\\text{M}\\) \(\text{NaX}\) #${i + 1}`, ctxAr: `أثر الأيون المشترك على الذوبانية #${i + 1}`,
        bodyEn: `salt MX with \\(K_{sp} = ${kC}\\times 10^{-10}\\) dissolves in \\(0.20\\,\\text{M}\\) aqueous NaX`,
        bodyAr: `يذوب ملح MX ثابته \\(K_{sp} = ${kC}\\times 10^{-10}\\) في \\(0.20\\,\\text{M}\\) من \(\text{NaX}\)`,
        askEn: 'the equilibrium molar solubility \\(s\\) in units of \\(10^{-10}\\,\\text{M}\\)', askAr: 'الذوبانية المولية بوحدة \\(10^{-10}\\,\\text{M}\\)',
        val: res, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${kC} * 10, 2)`),
        solEn: `\\(s \\approx K_{sp}/[\\text{X}^-] = (${kC}\\times 10^{-10})/0.20 = ${res}\\times 10^{-10}\\,\\text{M}\\).`,
        solAr: `الذوبانية \\(= ${res}\\times 10^{-10}\\,\\text{M}\\).`,
      };
    },
    // 7. ICE table equilibrium product from initial reactant
    (i) => {
      const init = 2.0 + i * 0.5; const x = 0.4 + (i % 4) * 0.2; const prod = Number((2 * x).toFixed(1));
      return {
        ctxEn: `ICE-table tracking of \\(\\text{N}_2\\text{O}_4 \\rightleftharpoons 2\\text{NO}_2\\) #${i + 1}`, ctxAr: `جدول \(\text{ICE}\) لتفكك \\(\\text{N}_2\\text{O}_4\\) #${i + 1}`,
        bodyEn: `starting with \\(${init.toFixed(1)}\\,\\text{M}\\) \\(\\text{N}_2\\text{O}_4\\) and zero \\(\\text{NO}_2\\), equilibrium leaves \\(${(init - x).toFixed(1)}\\,\\text{M}\\) \\(\\text{N}_2\\text{O}_4\\)`,
        bodyAr: `بدءاً من \\(${init.toFixed(1)}\\,\\text{M}\\) من \\(\\text{N}_2\\text{O}_4\\) يتبقى عند الاتزان \\(${(init - x).toFixed(1)}\\,\\text{M}\\)`,
        askEn: 'the equilibrium concentration of \\(\\text{NO}_2\\) in M', askAr: 'تركيز \\(\\text{NO}_2\\) عند الاتزان بوحدة M',
        val: prod, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(2 * (${Math.round(init * 10)} - ${Math.round((init - x) * 10)}), 10)`),
        solEn: `Change \\(x = ${init.toFixed(1)} - ${(init - x).toFixed(1)} = ${x.toFixed(1)}\\,\\text{M}\\), so \\([\\text{NO}_2] = 2x = ${prod.toFixed(1)}\\,\\text{M}\\).`,
        solAr: `تركيز \\(\\text{NO}_2\\) يساوي \\(2x = ${prod.toFixed(1)}\\,\\text{M}\\).`,
        figure: i < 4 ? { type: 'table', headers: ['Species', 'Initial (M)', 'Equilibrium (M)'], rows: [['N2O4', `${init.toFixed(1)}`, `${(init - x).toFixed(1)}`], ['NO2', '0.0', '2x']] } : undefined,
      };
    },
    // 8. Reversed equilibrium constant 1/K
    (i) => {
      const invK = [0.25, 0.2, 0.1, 0.5, 0.05, 0.04, 0.02, 0.4, 0.8][i];
      const Krev = Number((1 / invK).toFixed(2));
      const cleanPairs = [[0.25, 4], [0.2, 5], [0.1, 10], [0.5, 2], [0.05, 20], [0.04, 25], [0.02, 50], [0.125, 8], [0.01, 100]];
      const [kf, kr] = cleanPairs[i];
      return {
        ctxEn: `reverse-direction equilibrium inversion #${i + 1}`, ctxAr: `عكس اتجاه معادلة الاتزان #${i + 1}`,
        bodyEn: `a forward equilibrium has constant \\(K_{\\text{fwd}} = ${kf}\\) at 298 K`,
        bodyAr: `ثابت الاتزان للتفاعل الأمامي يساوي \\(${kf}\\) عند 298 K`,
        askEn: 'the equilibrium constant \\(K_{\\text{rev}}\\) for the reversed equation', askAr: 'ثابت الاتزان للتفاعل المعكوس',
        val: kr, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(1000, ${Math.round(kf * 1000)})`),
        solEn: `Reversing an equilibrium inverts its constant: \\(K_{\\text{rev}} = 1/${kf} = ${kr}\\).`,
        solAr: `عكس المعادلة يقلب الثابت ليصبح \\(${kr}\\).`,
      };
    },
  ],
  'apchem-u8': [
    // 1. Strong acid pH from 10^-n M
    (i) => {
      const pH = 1 + (i % 5); const pOH = 14 - pH;
      return {
        ctxEn: `strong-acid aqueous pH calibration #${i + 1}`, ctxAr: `معايرة pH لحمض قوي #${i + 1}`,
        bodyEn: `an aqueous HCl solution at 25°C has hydronium concentration \\([\\text{H}_3\\text{O}^+] = 1.0\\times 10^{-${pH}}\\,\\text{M}\\)`,
        bodyAr: `محلول HCl عند 25°C تركيز أيون الهيدرونيوم فيه \\(1.0\\times 10^{-${pH}}\\,\\text{M}\\)`,
        askEn: 'the solution pOH at 25°C', askAr: 'قيمة pOH للمحلول عند 25°C',
        val: pOH, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(14 - ${pH})`),
        solEn: `\\(\\text{pH} = ${pH}\\), so \\(\\text{pOH} = 14 - ${pH} = ${pOH}\\).`,
        solAr: `\\(\\text{pOH} = 14 - ${pH} = ${pOH}\\).`,
      };
    },
    // 2. Weak acid [H+] = sqrt(Ka * C)
    (i) => {
      const [acEn, acAr] = ACID_SPECIES[i]; const rt = 2 + i; const kaCoeff = rt * rt; // Ka = kaCoeff * 10^-6, C = 0.01 M -> [H+] = rt * 10^-4 M
      return {
        ctxEn: `weak-acid ionization equilibrium of ${acEn}`, ctxAr: `اتزان تأين ${acAr} الضعيف`,
        bodyEn: `\\(0.010\\,\\text{M}\\) ${acEn} has \\(K_a = ${kaCoeff}\\times 10^{-6}\\) (small-x valid)`,
        bodyAr: `محلول ${acAr} تركيزه \\(0.010\\,\\text{M}\\) وثابته \\(K_a = ${kaCoeff}\\times 10^{-6}\\)`,
        askEn: 'the equilibrium \\([\\text{H}_3\\text{O}^+]\\) in units of \\(10^{-4}\\,\\text{M}\\)', askAr: 'تركيز الهيدرونيوم بوحدة \\(10^{-4}\\,\\text{M}\\)',
        val: rt, dec: 0, sympy_cert: H.sympyRatCert(`sp.sqrt(sp.Integer(${kaCoeff}))`),
        solEn: `\\([\\text{H}_3\\text{O}^+] = \\sqrt{K_a C} = \\sqrt{(${kaCoeff}\\times 10^{-6})(10^{-2})} = ${rt}\\times 10^{-4}\\,\\text{M}\\).`,
        solAr: `\\([\\text{H}_3\\text{O}^+] = ${rt}\\times 10^{-4}\\,\\text{M}\\).`,
      };
    },
    // 3. Henderson-Hasselbalch buffer pH (ratio 1:1, 10:1, 1:10)
    (i) => {
      const [acEn, acAr] = ACID_SPECIES[i]; const pKa = 3.5 + (i % 5) * 0.5;
      const shift = [-1, 0, 1][i % 3]; const ratio = shift === 1 ? 10 : shift === 0 ? 1 : 0.1;
      const pH = Number((pKa + shift).toFixed(1));
      return {
        ctxEn: `Henderson-Hasselbalch ${acEn} buffer formulation`, ctxAr: `محلول منظم لحمض ${acAr}`,
        bodyEn: `a ${acEn} buffer (\\(\\text{p}K_a = ${pKa.toFixed(1)}\\)) has conjugate ratio \\([\\text{A}^-]/[\\text{HA}] = ${ratio}\\)`,
        bodyAr: `محلول منظم لـ ${acAr} له \\(\\text{p}K_a = ${pKa.toFixed(1)}\\) ونسبة \\([\\text{A}^-]/[\\text{HA}] = ${ratio}\\)`,
        askEn: 'the buffer pH', askAr: 'الرقم الهيدروجيني للمحلول المنظم',
        val: pH, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(pKa * 10)}, 10) + sp.Integer(${shift})`),
        solEn: `\\(\\text{pH} = \\text{p}K_a + \\log(${ratio}) = ${pKa.toFixed(1)} + (${shift}) = ${pH.toFixed(1)}\\).`,
        solAr: `بتطبيق هندرسون-هاسلبالخ \\(\\text{pH} = ${pH.toFixed(1)}\\).`,
        figure: i < 4 ? { type: 'plot', title: `Buffer Titration Curve (${acEn}, pKa=${pKa.toFixed(1)})`, xl: [0.05, 0.95], yl: [pKa - 2, pKa + 2], fns: [{ expr: `${pKa} + ln(x/(1-x))/2.303`, color: '#7c3aed' }], pts: [[0.5, pKa]] } : undefined,
      };
    },
    // 4. Conjugate pair pKb = 14 - pKa
    (i) => {
      const [acEn, acAr] = ACID_SPECIES[i]; const pKa = 2.8 + i * 0.6; const pKb = Number((14 - pKa).toFixed(1));
      return {
        ctxEn: `conjugate base strength of deprotonated ${acEn}`, ctxAr: `قوة القاعدة المرافقة لحمض ${acAr}`,
        bodyEn: `at 25°C, ${acEn} exhibits \\(\\text{p}K_a = ${pKa.toFixed(1)}\\)`,
        bodyAr: `عند 25°C تبلغ قيمة \\(\\text{p}K_a\\) لـ ${acAr} مقدار \\(${pKa.toFixed(1)}\\)`,
        askEn: 'the \\(\\text{p}K_b\\) of its conjugate base', askAr: 'قيمة \\(\\text{p}K_b\\) للقاعدة المرافقة',
        val: pKb, dec: 1, sympy_cert: H.sympyRatCert(`sp.Integer(14) - sp.Rational(${Math.round(pKa * 10)}, 10)`),
        solEn: `At 25°C, \\(\\text{p}K_a + \\text{p}K_b = 14.0 \\Rightarrow \\text{p}K_b = ${pKb.toFixed(1)}\\).`,
        solAr: `\\(\\text{p}K_b = 14.0 - ${pKa.toFixed(1)} = ${pKb.toFixed(1)}\\).`,
      };
    },
    // 5. Percent ionization of weak acid
    (i) => {
      const C = 0.2; const pct = 1 + i; const h = Number(((pct / 100) * C).toFixed(4));
      return {
        ctxEn: `weak-acid percent ionization check #${i + 1}`, ctxAr: `نسبة تأين حمض ضعيف #${i + 1}`,
        bodyEn: `a \\(0.20\\,\\text{M}\\) weak acid produces \\([\\text{H}_3\\text{O}^+] = ${h}\\,\\text{M}\\) at equilibrium`,
        bodyAr: `حمض ضعيف تركيزه \\(0.20\\,\\text{M}\\) ينتج \\([\\text{H}_3\\text{O}^+] = ${h}\\,\\text{M}\\)`,
        askEn: 'the percent ionization (%)', askAr: 'النسبة المئوية للتأين (%)',
        val: pct, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(h * 10000)} * 100, ${Math.round(C * 10000)})`),
        solEn: `Percent ionization \\(= (${h}/0.20)\\times 100\\% = ${pct}\\%\\).`,
        solAr: `النسبة المئوية للتأين \\(${pct}\\%\\).`,
      };
    },
    // 6. Half-equivalence titration volume
    (i) => {
      const Veq = 16 + i * 4; const Vhalf = Veq / 2;
      return {
        ctxEn: `weak-acid titration half-equivalence point #${i + 1}`, ctxAr: `نقطة نصف التكافؤ في المعايرة #${i + 1}`,
        bodyEn: `a weak monoprotic acid reaches equivalence after adding \\(${Veq}\\,\\text{mL}\\) of standard NaOH`,
        bodyAr: `يصل حمض ضعيف لنقطة التكافؤ بعد إضافة \\(${Veq}\\,\\text{mL}\\) من NaOH`,
        askEn: 'the titrant volume (in mL) where \\(\\text{pH} = \\text{p}K_a\\)', askAr: 'حجم المعاير بالمليلتر حيث تتساوى pH مع \(\text{p}K_a\)',
        val: Vhalf, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${Veq}, 2)`),
        solEn: `Half-equivalence occurs at \\(V_{\\text{eq}}/2 = ${Veq}/2 = ${Vhalf}\\,\\text{mL}\\), where \\([\\text{HA}]=[\\text{A}^-]\\).`,
        solAr: `تقع نقطة نصف التكافؤ عند \\(${Vhalf}\\,\\text{mL}\\).`,
      };
    },
    // 7. Neutral water pH at elevated T where pKw is given
    (i) => {
      const pKw = 12.4 + i * 0.2; const pH = Number((pKw / 2).toFixed(1));
      return {
        ctxEn: `autoionization of pure water at elevated temperature #${i + 1}`, ctxAr: `التأين الذاتي للماء النقي عند حرارة مرتفعة #${i + 1}`,
        bodyEn: `at an elevated temperature, pure neutral water has \\(\\text{p}K_w = ${pKw.toFixed(1)}\\)`,
        bodyAr: `عند درجة حرارة مرتفعة تساوي \\(\\text{p}K_w\\) للماء النقي \\(${pKw.toFixed(1)}\\)`,
        askEn: 'the neutral pH of pure water at this temperature', askAr: 'الرقم الهيدروجيني المتعادل للماء النقي',
        val: pH, dec: 1, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(pKw * 10)}, 20)`),
        solEn: `Neutrality requires \\([\\text{H}^+]=[\\text{OH}^-] \\Rightarrow \\text{pH} = \\text{p}K_w/2 = ${pH.toFixed(1)}\\).`,
        solAr: `الماء النقي متعادل دوماً عند \\(\\text{pH} = \\text{p}K_w/2 = ${pH.toFixed(1)}\\).`,
      };
    },
    // 8. Strong diprotic base Ba(OH)2 hydroxide molarity
    (i) => {
      const M = 0.05 * (i + 1); const oh = Number((2 * M).toFixed(2));
      return {
        ctxEn: `strong base \\(\\text{Ba(OH)}_2\\) dissociation assay #${i + 1}`, ctxAr: `تفكك القاعدة القوية \\(\\text{Ba(OH)}_2\\) #${i + 1}`,
        bodyEn: `an aqueous solution is \\(${M.toFixed(2)}\\,\\text{M}\\) in strong diprotic base \\(\\text{Ba(OH)}_2\\)`,
        bodyAr: `محلول مائي من القاعدة القوية \\(\\text{Ba(OH)}_2\\) تركيزه \\(${M.toFixed(2)}\\,\\text{M}\\)`,
        askEn: 'the hydroxide molarity \\([\\text{OH}^-]\\) in M', askAr: 'تركيز أيونات الهيدروكسيد بوحدة M',
        val: oh, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(2 * ${Math.round(M * 100)}, 100)`),
        solEn: `Each mole of \\(\\text{Ba(OH)}_2\\) releases 2 mol \\(\\text{OH}^-\\): \\(${oh.toFixed(2)}\\,\\text{M}\\).`,
        solAr: `تركيز الهيدروكسيد ضعف تركيز القاعدة \\(= ${oh.toFixed(2)}\\,\\text{M}\\).`,
      };
    },
  ],
  'apchem-u9': [
    // 1. Gibbs Free Energy ΔG = ΔH - TΔS (T=300K, ΔS in J/K)
    (i) => {
      const dH = -(40 + i * 15); const dS = -(40 + i * 10); const T = 300;
      const dG = dH - (T * dS) / 1000;
      return {
        ctxEn: `Gibbs free-energy spontaneity evaluation #${i + 1}`, ctxAr: `تقييم طاقة غيبس الحرة #${i + 1}`,
        bodyEn: `at \\(T = 300\\,\\text{K}\\), a process has \\(\\Delta H^\\circ = ${dH}\\,\\text{kJ/mol}\\) and \\(\\Delta S^\\circ = ${dS}\\,\\text{J/(mol}\\cdot\\text{K)}\\)`,
        bodyAr: `عند \\(300\\,\\text{K}\\) كان \\(\\Delta H^\\circ = ${dH}\\,\\text{kJ/mol}\\) و\\(\\Delta S^\\circ = ${dS}\\,\\text{J/(mol}\\cdot\\text{K)}\\)`,
        askEn: 'the standard free-energy change \\(\\Delta G^\\circ\\) in kJ/mol', askAr: 'التغير القياسي لطاقة غيبس الحرة بوحدة \(\text{kJ/mol}\)',
        val: dG, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${dH}) - sp.Rational(${T * dS}, 1000)`),
        solEn: `Converting \\(\\Delta S^\\circ\\) to kJ/K gives \\(\\Delta G^\\circ = ${dH} - 300(${(dS / 1000).toFixed(2)}) = ${dG}\\,\\text{kJ/mol}\\).`,
        solAr: `بتحويل الإنتروبيا إلى kJ/K ينتج \\(\\Delta G^\\circ = ${dG}\\,\\text{kJ/mol}\\).`,
      };
    },
    // 2. Spontaneity crossover temperature T = ΔH / ΔS
    (i) => {
      const dS = 50 + (i % 4) * 25; const T = 300 + i * 50; const dH = (T * dS) / 1000;
      return {
        ctxEn: `thermodynamic crossover temperature analysis #${i + 1}`, ctxAr: `درجة حرارة تحول التلقائية #${i + 1}`,
        bodyEn: `an endothermic, entropy-increasing process has \\(\\Delta H^\\circ = +${dH.toFixed(1)}\\,\\text{kJ/mol}\\) and \\(\\Delta S^\\circ = +${dS}\\,\\text{J/(mol}\\cdot\\text{K)}\\)`,
        bodyAr: `عملية ماصة للحرارة تزيد الإنتروبيا فيها \\(\\Delta H^\\circ = +${dH.toFixed(1)}\\,\\text{kJ/mol}\\) و\\(\\Delta S^\\circ = +${dS}\\,\\text{J/K}\\)`,
        askEn: 'the crossover temperature \\(T\\) (in K) where \\(\\Delta G^\\circ = 0\\)', askAr: 'درجة الحرارة بالكلفن حيث تنعدم طاقة غيبس',
        val: T, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(dH * 1000)}, ${dS})`),
        solEn: `Setting \\(\\Delta G^\\circ = 0\\) gives \\(T = \\Delta H^\\circ / \\Delta S^\\circ = ${Math.round(dH * 1000)}/${dS} = ${T}\\,\\text{K}\\).`,
        solAr: `\\(T = \\Delta H^\\circ/\\Delta S^\\circ = ${T}\\,\\text{K}\\).`,
      };
    },
    // 3. Galvanic cell potential E°cell = E°cat - E°an
    (i) => {
      const [mEn, mAr] = METAL_SPECIES[i]; const eCat = 0.80 + (i % 3) * 0.15; const eAn = -(0.25 + (i % 4) * 0.15);
      const eCell = Number((eCat - eAn).toFixed(2));
      return {
        ctxEn: `standard galvanic cell with ${mEn} electrode`, ctxAr: `خلية غلفانية قياسية بقطب ${mAr}`,
        bodyEn: `the cathode half-cell has \\(E^\\circ_{\\text{red}} = +${eCat.toFixed(2)}\\,\\text{V}\\) and the ${mEn} anode half-cell has \\(E^\\circ_{\\text{red}} = ${eAn.toFixed(2)}\\,\\text{V}\\)`,
        bodyAr: `جهد اختزال المهبط \\(+${eCat.toFixed(2)}\\,\\text{V}\\) والمصعد (${mAr}) \\(${eAn.toFixed(2)}\\,\\text{V}\\)`,
        askEn: 'the standard galvanic cell potential \\(E^\\circ_{\\text{cell}}\\) in volts', askAr: 'جهد الخلية القياسي بالفولت',
        val: eCell, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(eCat * 100)} - (${Math.round(eAn * 100)}), 100)`),
        solEn: `\\(E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cat}} - E^\\circ_{\\text{an}} = ${eCat.toFixed(2)} - (${eAn.toFixed(2)}) = ${eCell.toFixed(2)}\\,\\text{V}\\).`,
        solAr: `جهد الخلية القياسي \\(${eCell.toFixed(2)}\\,\\text{V}\\).`,
        figure: i < 4 ? { type: 'table', headers: ['Half-Cell', 'Role', 'E°_red (V)'], rows: [['Cathode', 'Reduction', `+${eCat.toFixed(2)}`], [`${mEn} Anode`, 'Oxidation', `${eAn.toFixed(2)}`]] } : undefined,
      };
    },
    // 4. ΔG° = -nFE° (use F = 96.5 kC/mol for clean exact AP arithmetic)
    (i) => {
      const n = (i % 3) + 1; const E = 0.4 + (i % 4) * 0.2; const dG = Number((-n * 96.5 * E).toFixed(1));
      return {
        ctxEn: `electrochemical free-energy conversion #${i + 1}`, ctxAr: `حساب طاقة غيبس من جهد الخلية #${i + 1}`,
        bodyEn: `a galvanic cell transferring \\(n = ${n}\\) moles of electrons delivers \\(E^\\circ = +${E.toFixed(1)}\\,\\text{V}\\) (use \\(F = 96.5\\,\\text{kC/mol}\\))`,
        bodyAr: `خلية غلفانية تنقل \\(n = ${n}\\) مول إلكترونات بجهد \\(+${E.toFixed(1)}\\,\\text{V}\\) (اعتبر \\(F = 96.5\\,\\text{kC/mol}\\))`,
        askEn: 'the standard free energy \\(\\Delta G^\\circ\\) in kJ/mol', askAr: 'طاقة غيبس القياسية بوحدة \(\text{kJ/mol}\)',
        val: dG, dec: 1, sympy_cert: H.sympyRatCert(`-sp.Rational(${n} * 965 * ${Math.round(E * 10)}, 100)`),
        solEn: `\\(\\Delta G^\\circ = -nFE^\\circ = -(${n})(96.5)(${E.toFixed(1)}) = ${dG.toFixed(1)}\\,\\text{kJ/mol}\\).`,
        solAr: `\\(\\Delta G^\\circ = ${dG.toFixed(1)}\\,\\text{kJ/mol}\\).`,
      };
    },
    // 5. Faraday electrolysis moles of metal plated n = I*t / (z*F) (use clean multiples of F=96500 C)
    (i) => {
      const [mEn, mAr] = METAL_SPECIES[i]; const z = (i % 2) + 1; const mult = 1 + (i % 4);
      const Q = mult * z * 96500; const I = 96.5; const t = Math.round(Q / I);
      return {
        ctxEn: `Faraday electroplating of ${mEn} from \\(\\text{M}^{${z}+}\\)`, ctxAr: `الطلاء الكهربائي لفلز ${mAr}`,
        bodyEn: `electrolysis passes \\(I = 96.5\\,\\text{A}\\) for \\(${t}\\,\\text{s}\\) through aqueous ${mEn} ions (\\(z = ${z}\\), \\(F = 96{,}500\\,\\text{C/mol}\\))`,
        bodyAr: `يمر تيار \\(96.5\\,\\text{A}\\) لمدة \\(${t}\\,\\text{s}\\) لاختزال أيونات ${mAr} (\\(z = ${z}\\))`,
        askEn: `the moles of solid ${mEn} deposited at the cathode`, askAr: `عدد مولات ${mAr} المترسبة على المهبط`,
        val: mult, dec: 0, sympy_cert: H.sympyRatCert(`sp.Rational(965 * ${t}, 10 * ${z} * 96500)`),
        solEn: `\\(n = It/(zF) = (96.5)(${t})/(${z}\\times 96500) = ${mult}\\,\\text{mol}\\).`,
        solAr: `عدد المولات المترسبة \\(${mult}\\,\\text{mol}\\).`,
      };
    },
    // 6. Standard reaction entropy ΔS° = ΣS°prod - ΣS°react
    (i) => {
      const sProd = 280 + i * 20; const sReact = 190 + i * 10; const dS = sProd - sReact;
      return {
        ctxEn: `standard absolute entropy balance #${i + 1}`, ctxAr: `حساب التغير القياسي للإنتروبيا #${i + 1}`,
        bodyEn: `tabulated absolute entropies give \\(\\sum S^\\circ(\\text{products}) = ${sProd}\\,\\text{J/K}\\) and \\(\\sum S^\\circ(\\text{reactants}) = ${sReact}\\,\\text{J/K}\\)`,
        bodyAr: `مجموع الإنتروبيا المطلقة للنواتج \\(${sProd}\\,\\text{J/K}\\) وللمتفاعلات \\(${sReact}\\,\\text{J/K}\\)`,
        askEn: 'the standard entropy change \\(\\Delta S^\\circ\\) in J/K', askAr: 'التغير القياسي للإنتروبيا بـ J/K',
        val: dS, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${sProd} - ${sReact})`),
        solEn: `\\(\\Delta S^\\circ = ${sProd} - ${sReact} = +${dS}\\,\\text{J/K}\\).`,
        solAr: `\\(\\Delta S^\\circ = +${dS}\\,\\text{J/K}\\).`,
      };
    },
    // 7. Nernst equation at 298 K (E = E° - (0.06/n) log Q)
    (i) => {
      const e0 = 1.10 + (i % 3) * 0.10; const n = 2; const logQ = [-2, -1, 1, 2, 3, -3, 2, -2, 1][i];
      const E = Number((e0 - (0.06 / n) * logQ).toFixed(2));
      return {
        ctxEn: `Nernst non-standard potential audit #${i + 1}`, ctxAr: `تطبيق معادلة نرنست غير القياسية #${i + 1}`,
        bodyEn: `a 2-electron galvanic cell with \\(E^\\circ = ${e0.toFixed(2)}\\,\\text{V}\\) operates at 298 K with \\(Q = 10^{${logQ}}\\) (use \\(0.060\\,\\text{V}\\) for \\(2.303RT/F\\))`,
        bodyAr: `خلية غلفانية تنقل إلكترونين جهدها القياسي \\(${e0.toFixed(2)}\\,\\text{V}\\) عند \\(Q = 10^{${logQ}}\\)`,
        askEn: 'the non-standard cell potential \\(E\\) in volts', askAr: 'جهد الخلية غير القياسي بالفولت',
        val: E, dec: 2, sympy_cert: H.sympyRatCert(`sp.Rational(${Math.round(e0 * 100)}, 100) - sp.Rational(6 * (${logQ}), 100 * ${n})`),
        solEn: `\\(E = ${e0.toFixed(2)} - (0.060/2)(${logQ}) = ${E.toFixed(2)}\\,\\text{V}\\).`,
        solAr: `بمعادلة نرنست \\(E = ${E.toFixed(2)}\\,\\text{V}\\).`,
        figure: i < 4 ? { type: 'plot', title: `Nernst Voltage E vs log Q (E°=${e0.toFixed(2)}V)`, xl: [-3, 3], yl: [0.9, 1.4], fns: [{ expr: `${e0} - 0.03*x`, color: '#059669' }], pts: [[logQ, E]] } : undefined,
      };
    },
    // 8. Coupled reactions ΔG°_net = ΔG°_1 + ΔG°_2
    (i) => {
      const g1 = 18 + i * 4; const g2 = -(35 + i * 5); const gNet = g1 + g2;
      return {
        ctxEn: `thermodynamic reaction coupling #${i + 1}`, ctxAr: `اقتران التفاعلات الثرموديناميكي #${i + 1}`,
        bodyEn: `an endergonic step (\\(\\Delta G_1^\\circ = +${g1}\\,\\text{kJ/mol}\\)) is coupled to an exergonic step (\\(\\Delta G_2^\\circ = ${g2}\\,\\text{kJ/mol}\\))`,
        bodyAr: `تفاعل ماص للطاقة الحرة (\\(+${g1}\\,\\text{kJ/mol}\\)) يقترن بتفاعل طارد (\\(${g2}\\,\\text{kJ/mol}\\))`,
        askEn: 'the coupled overall \\(\\Delta G_{\\text{net}}^\\circ\\) in kJ/mol', askAr: 'طاقة غيبس الحرة الكلية للتفاعلين المقترنين',
        val: gNet, dec: 0, sympy_cert: H.sympyRatCert(`sp.Integer(${g1} + (${g2}))`),
        solEn: `Adding free energies gives \\(\\Delta G_{\\text{net}}^\\circ = ${g1} + (${g2}) = ${gNet}\\,\\text{kJ/mol}\\) (thermodynamically favored).`,
        solAr: `المجموع \\(${gNet}\\,\\text{kJ/mol}\\) فيصبح التفاعل تلقائياً.`,
      };
    },
  ],
};

// 8 distinct AP conceptual/experimental MCQ families × 9 variants = 72 conceptual MCQs per unit (72 quant + 72 concept = 144 MCQ/unit!)
const CONCEPT_TOPICS = {
  'apchem-u1': [
    ['Coulomb ionization trend across Period 2', 'اتجاه طاقة التأين عبر الدورة الثانية', 'Effective nuclear charge increases across the period while shell number stays constant', 'تزداد الشحنة النووية الفعالة مع ثبات مستوى الطاقة', [['Shielding triples across the period', 'يتضاعف الحجب ثلاث مرات'], ['Principal quantum number n increases', 'يزداد عدد الكم الرئيسي'], ['Electron-electron attraction grows', 'يزداد تجاذب الإلكترونات']]],
    ['Photoelectron spectroscopy (PES) peak height', 'ارتفاع قمم مطيافية \(\text{PES}\)', 'Peak height is directly proportional to the number of electrons occupying that subshell', 'يتناسب ارتفاع القمة طردياً مع عدد إلكترونات المستوى الفرعي', [['Peak height measures atomic mass', 'يقيس الارتفاع الكتلة الذرية'], ['Higher peaks mean lower nuclear charge', 'القمة الأعلى تعني شحنة نووية أقل'], ['Peak height equals orbital radius', 'ارتفاع القمة يساوي نصف القطر']]],
    ['Successive ionization energy massive jump', 'القفزة الهائلة في طاقات التأين المتتالية', 'Removing an inner core electron requires far more energy due to smaller radius and higher Zeff', 'نزع إلكترون داخلي يتطلب طاقة هائلة لقربه من النواة', [['Valence electrons are heavier than core electrons', 'إلكترونات التكافؤ أثقل'], ['Nuclear mass increases after ionization', 'تزداد كتلة النواة'], ['The atom becomes paramagnetic', 'تصبح الذرة بارامغناطيسية']]],
    ['Beer-Lambert cuvette error analysis', 'تحليل أخطاء كيوفيت بير-لامبرت', 'Fingerprints on the cuvette scatter light, artificially increasing measured absorbance and calculated concentration', 'بصمات الأصابع تشتت الضوء فترفع الامتصاصية والتركيز المحسوب خطأً', [['Residual water increases calculated concentration', 'بقايا الماء ترفع التركيز'], ['Shorter path length increases absorbance', 'قصر المسار يرفع الامتصاصية'], ['Absorbance is independent of wavelength', 'لا تعتمد الامتصاصية على الطول الموجي']]],
    ['Isoelectronic ionic radius ordering', 'ترتيب أنصاف أقطار الأيونات متساوية الإلكترونات', 'Among isoelectronic ions, the species with the largest nuclear charge Z pulls the electron cloud tightest', 'الأيون ذو العدد الذري الأكبر يجذب السحابة الإلكترونية بقوة أكبر فيصغر نصف قطره', [['More protons expand the valence shell', 'زيادة البروتونات توسع المدار'], ['All isoelectronic ions share the same radius', 'تتساوى جميعها في نصف القطر'], ['Anions are always smaller than cations', 'الأنيونات أصغر دائماً من الكاتيونات']]],
    ['Oxygen vs Nitrogen first ionization anomaly', 'شذوذ طاقة التأين بين الأكسجين والنيتروجين', 'Pairing two electrons in one 2p orbital of oxygen increases electron-electron repulsion, lowering IE1', 'ازدواج إلكترونين في فلك 2p للأكسجين يزيد التنافر فيخفض طاقة التأين الأولى', [['Oxygen has fewer protons than nitrogen', 'الأكسجين بروتوناته أقل'], ['Oxygen fills the 3s subshell first', 'الأكسجين يملأ 3s أولاً'], ['Nitrogen has a larger atomic radius', 'النيتروجين أكبر حجماً']]],
    ['Mass spectrometry isotopic abundance', 'الوفرة النظيرية في مطياف الكتلة', 'Isotopes of the same element differ in neutron count and mass-to-charge ratio but share chemical properties', 'تختلف النظائر في عدد النيوترونات ونسبة الكتلة للشحنة وتتطابق كيميائياً', [['Isotopes have different proton counts', 'تختلف النظائر في البروتونات'], ['Average atomic mass must equal an integer', 'متوسط الكتلة الذرية عدد صحيح'], ['Heavier isotopes deflect more sharply', 'النظائر الأثقل تنحرف أكثر']]],
    ['Avogadro mole particle counting', 'عدّ الجسيمات بعدد أفوغادرو', 'One mole of any pure substance always contains 6.022×10²³ representative particles regardless of molar mass', 'المول الواحد من أي مادة نقية يحتوي دائماً على عدد أفوغادرو من الجسيمات', [['One mole of every gas has mass 1 g', 'كتلة مول أي غاز 1 غرام'], ['Heavier molecules have fewer particles per mole', 'الجزيئات الأثقل جزيئاتها أقل بالمول'], ['Molar mass equals density at STP', 'الكتلة المولية تساوي الكثافة']]],
  ],
  'apchem-u2': [
    ['Ionic solid brittleness & conductivity', 'هشاشة وتوصيل المواد الأيونية', 'Ionic solids conduct only when molten or aqueous because lattice ions become mobile; shearing aligns like charges causing cleavage', 'توصل المواد الأيونية مصهورة أو مذابة لحرية حركة الأيونات وتنكسر عند الإزاحة لتنافر الشحنات المتماثلة', [['Ionic solids contain delocalized sea of electrons', 'تحتوي بحراً من الإلكترونات الحرة'], ['Cations slide past anions without repulsion', 'تنزلق الأيونات دون تنافر'], ['Solid NaCl conducts better than molten NaCl', 'الملح الصلب يوصل أفضل من المصهور']]],
    ['Substitutional vs interstitial alloys', 'السبائك الاستبدالية مقابل الخلالية', 'Interstitial alloys insert much smaller atoms (like C in Fe) into lattice holes, reducing malleability and increasing rigidity', 'السبائك الخلالية تُدخل ذرات صغيرة في الفجوات فتزيد الصلابة وتقلل القابلية للطرق', [['Interstitial atoms must be larger than host atoms', 'يجب أن تكون الذرات المضافة أكبر'], ['Alloys lose all electrical conductivity', 'تفقد السبائك التوصيل الكهربائي'], ['Substitutional alloys require ionic bonding', 'تتطلب روابط أيونية']]],
    ['VSEPR lone-pair compression of bond angles', 'ضغط الأزواج الحرة لزوايا الروابط', 'Nonbonding lone pairs occupy more angular volume than bonding pairs, compressing H–O–H (104.5°) below 109.5°', 'تشغل الأزواج غير الرابطة حيزاً أكبر فتضغط زاوية الرابطة لأقل من 109.5°', [['Lone pairs attract bonding pairs closer', 'تجذب الأزواج الحرة الروابط'], ['Oxygen uses sp hybridization in water', 'الأكسجين تهجينه sp في الماء'], ['Double bonds occupy less space than single bonds', 'الرابطة المزدوجة حيزها أصغر']]],
    ['Resonance equivalence of bond lengths', 'تكافؤ أطوال الروابط في الرنين', 'Delocalized electrons make all resonance-equivalent bonds identical in length and intermediate in order', 'الإلكترونات غير المتمركزة تجعل جميع الروابط المتكافئة متساوية الطول والرتبة', [['The molecule rapidly flips between single and double bonds', 'يتبدل الجزيء سريعاً بين أحادية وثنائية'], ['One bond stays permanently shorter', 'تبقى رابطة واحدة أقصر دائماً'], ['Resonance destroys sigma bonds', 'الرنين يكسر روابط سيغما']]],
    ['Formal charge criteria for best Lewis structure', 'معيار الشحنة الرسمية لبنية لويس المثلى', 'Preferred Lewis structures minimize nonzero formal charges and place any negative formal charge on the most electronegative atom', 'تُفضل البنية ذات الشحنات الرسمية الأقرب للصفر مع وضع السالبة على الذرة الأعلى سالبية', [['Maximize formal charge magnitudes', 'تعظيم الشحنات الرسمية'], ['Place positive formal charge on fluorine', 'وضع شحنة موجبة على الفلور'], ['Always break the octet rule for period-2 atoms', 'كسر قاعدة الثمانيات لعناصر الدورة الثانية']]],
    ['Covalent network solids (diamond & SiO2)', 'الجوامد التساهمية الشبكية', 'Extreme melting points arise because melting requires breaking strong directional covalent bonds throughout the 3D network', 'ارتفاع درجة الانصهار ناتج عن ضرورة كسر روابط تساهمية قوية ممتدة في الشبكة', [['Strong London dispersion forces hold diamond together', 'قوى تشتت لندن تربط الألماس'], ['Network solids dissolve rapidly in water', 'تذوب سريعاً في الماء'], ['Diamond contains free delocalized ions', 'الألماس يحتوي أيونات حرة']]],
    ['Molecular polarity from symmetry cancellation', 'انعدام القطبية بتماثل الجزيء', 'Symmetric geometries like CO2, BF3, and CCl4 have polar bonds whose vector dipoles cancel to zero net dipole', 'التماثل الهندسي يلغي محصلة عزوم ثنائيات القطب رغم قطبية الروابط الفردية', [['Polar bonds always produce a polar molecule', 'الروابط القطبية تنتج دائماً جزيئاً قطبياً'], ['Lone pairs never affect molecular polarity', 'لا تؤثر الأزواج الحرة على القطبية'], ['CCl4 has a stronger dipole than \(\text{CHCl}_3\)', 'CCl4 أكثر قطبية من \(\text{CHCl}_3\)']]],
    ['Potential energy well of covalent bond length', 'بئر طاقة الوضع لطول الرابطة التساهمية', 'Equilibrium bond length sits at the potential energy minimum where attractive nucleus-electron forces balance nuclear/electron repulsion', 'يقع طول الرابطة المتزن عند أدنى طاقة وضع حيث يتعادل التجاذب والتنافر', [['Bond energy is zero at the potential minimum', 'طاقة الرابطة صفر عند الأدنى'], ['Shorter internuclear distance always lowers energy', 'تقريب النواتين يخفض الطاقة دائماً'], ['Repulsion disappears at zero separation', 'يتلاشى التنافر عند المسافة الصفرية']]],
  ],
  'apchem-u3': [
    ['Hydrogen bonding vs London dispersion', 'الروابط الهيدروجينية مقابل تشتت لندن', 'Molecules with H covalently bonded to N, O, or F form strong intermolecular H-bonds, raising boiling points anomalously', 'الجزيئات التي تحتوي H مرتبطة بـ N أو O أو F تكون روابط هيدروجينية ترفع درجة غليانها', [['H-bonds are stronger than covalent O–H bonds', 'الرابطة الهيدروجينية أقوى من التساهمية'], ['CH4 forms strong hydrogen bonds', 'الميثان يكوّن روابط هيدروجينية'], ['Boiling breaks intramolecular covalent bonds', 'الغليان يكسر الروابط التساهمية داخل الجزيء']]],
    ['Polarizability and London dispersion strength', 'الاستقطابية وقوة تشتت لندن', 'Larger electron clouds (more electrons / greater molar mass) are more polarizable, creating stronger London dispersion forces', 'السحابة الإلكترونية الأكبر أكثر قابلية للاستقطاب مما يقوّي قوى تشتت لندن', [['Only nonpolar molecules exhibit London dispersion', 'الجزيئات غير القطبية فقط لها قوى لندن'], ['Smaller atoms have stronger dispersion forces', 'الذرات الأصغر قواها أقوى'], ['Dispersion forces require permanent dipoles', 'تتطلب ثنائيات قطب دائمة']]],
    ['Vapor pressure vs intermolecular forces', 'ضغط البخار مقابل القوى بين الجزيئية', 'Stronger intermolecular attractions hinder escape into the gas phase, producing lower equilibrium vapor pressure at fixed T', 'القوى بين الجزيئية الأقوى تعيق التبخر فتخفض ضغط البخار المتزن', [['Stronger IMFs increase vapor pressure', 'القوى الأقوى ترفع ضغط البخار'], ['Vapor pressure depends on container volume', 'يعتمد ضغط البخار على حجم الوعاء'], ['Boiling occurs when vapor pressure equals zero', 'يحدث الغليان عند انعدام ضغط البخار']]],
    ['Maxwell-Boltzmann molecular speed distribution', 'توزيع ماكسويل-بولتزمان للسرعات', 'Raising temperature or lowering molar mass broadens the speed curve and shifts its peak toward higher molecular speeds', 'رفع الحرارة أو خفض الكتلة المولية يوسّع المنحنى ويزيح القمة نحو سرعات أعلى', [['Higher temperature narrows and sharpens the curve', 'رفع الحرارة يضيق المنحنى'], ['Heavier gases move faster at the same T', 'الغازات الأثقل أسرع عند نفس الحرارة'], ['All molecules at T share identical speed', 'جميع الجزيئات لها نفس السرعة']]],
    ['Real gas deviations from \(PV = nRT\)', 'انحراف الغازات الحقيقية عن القانون المثالي', 'Real gases deviate most at high pressure and low temperature where finite molecular volume and intermolecular attractions matter', 'تنحرف الغازات الحقيقية أكثر عند الضغط العالي والحرارة المنخفضة بسبب حجم الجزيئات والتجاذب', [['Ideal behavior improves at very high pressure', 'يتحسن السلوك المثالي بالضغط العالي'], ['Intermolecular attractions always raise PV/nRT above 1', 'التجاذب يرفع PV/nRT دائماً فوق 1'], ['Finite molecular volume lowers pressure', 'حجم الجزيئات يخفض الضغط']]],
    ['Electromagnetic radiation transitions', 'انتقالات الطيف الكهرومغناطيسي', 'Microwaves excite molecular rotation, infrared excites bond vibration, and UV-visible excites valence electronic transitions', 'الميكروويف يثير الدوران والأشعة تحت الحمراء الاهتزاز وفوق البنفسجية الانتقالات الإلكترونية', [['Infrared photons ionize core electrons', 'الأشعة تحت الحمراء تؤين الإلكترونات الداخلية'], ['Microwaves break covalent sigma bonds', 'الميكروويف يكسر روابط سيغما'], ['UV photons have lower energy than radio waves', 'فوق البنفسجية طاقتها أقل من الراديو']]],
    ['Like-dissolves-like chromatography & solubility', 'المثل يذيب المثل والكروماتوغرافيا', 'In normal-phase polar stationary chromatography with a nonpolar mobile solvent, less polar solutes migrate farther (higher Rf)', 'مع طور ثابت قطبي ومذيب غير قطبي تتحرك المواد الأقل قطبية مسافة أبعد بقيمة Rf أعلى', [['Polar solutes travel farthest in hexane on silica', 'تتحرك القطبية أبعد في الهكسان على السيليكا'], ['Water dissolves octane readily via H-bonding', 'يذوب الأوكتان بسهولة في الماء'], ['Distillation separates solely by polarity', 'التقطير يفصل بالقطبية فقط']]],
    ['Ion-dipole hydration shells', 'أغلفة الإماهة الأيونية ثنائية القطب', 'In aqueous NaCl, water oxygen (δ−) orients toward Na⁺ cations while water hydrogens (δ+) orient toward Cl⁻ anions', 'في المحلول المائي يتجه أكسجين الماء السالب نحو Na⁺ والهيدروجين الموجب نحو Cl⁻', [['Water hydrogens face Na⁺ cations', 'يتجه الهيدروجين نحو الصوديوم الموجب'], ['Water forms covalent bonds with Cl⁻', 'يكوّن الماء روابط تساهمية مع الكلوريد'], ['Hydration breaks O–H bonds in water', 'تكسر الإماهة روابط O–H']]],
  ],
  'apchem-u4': [
    ['Net ionic equation spectator removal', 'حذف الأيونات المتفرجة في المعادلة الأيونية الصافية', 'Spectator ions remain aqueous and unchanged on both sides; weak acids and precipitates stay written as intact formulas', 'تُحذف الأيونات المتفرجة المتطابقة وتُكتب الأحماض الضعيفة والرواسب بصيغتها الكاملة', [['Split insoluble \(\text{AgCl}\)(s) into Ag⁺ and Cl⁻', 'تفكيك راسب \(\text{AgCl}\) إلى أيونات'], ['Split weak acid HF completely into ions', 'تفكيك الحمض الضعيف HF كلياً'], ['Omit charges from net ionic equations', 'حذف الشحنات من المعادلة']]],
    ['Physical vs chemical change evidence', 'التمييز بين التغير الفيزيائي والكيميائي', 'Chemical changes break and form intramolecular bonds yielding new substances; phase changes alter only intermolecular attractions', 'التغير الكيميائي يكسر ويكوّن روابط داخلية منتجاً مواد جديدة بينما الفيزيائي يغير القوى بين الجزيئية فقط', [['Boiling water breaks O–H covalent bonds', 'غليان الماء يكسر روابط O–H'], ['Dissolving sugar creates new covalent molecules', 'ذوبان السكر يصنع جزيئات جديدة'], ['Condensation is an oxidation reaction', 'التكاثف تفاعل أكسدة']]],
    ['Particulate diagram conservation of atoms', 'حفظ الذرات في الرسوم الجسيمية', 'A valid particulate representation conserves atom counts of every element and shows leftover excess reactant molecules explicitly', 'يحفظ الرسم الجسيمي الصحيح عدد ذرات كل عنصر ويعرض جزيئات المادة الفائضة بوضوح', [['Excess reactant molecules vanish at completion', 'تختفي جزيئات المادة الفائضة'], ['Total molecule count must remain constant', 'يجب ثبات عدد الجزيئات الكلي'], ['Limiting reactant appears in products', 'تبقى المادة المحددة في النواتج']]],
    ['Redox oxidizing vs reducing agent', 'العامل المؤكسد مقابل العامل المختزل', 'The species oxidized loses electrons and acts as the reducing agent; the species reduced gains electrons and acts as the oxidizing agent', 'المادة المؤكسَدة تفقد إلكترونات وتعمل كعامل مختزل، والمختزَلة تكتسب وتعمل كعامل مؤكسد', [['The oxidizing agent loses electrons', 'العامل المؤكسد يفقد إلكترونات'], ['Reduction increases oxidation number', 'الاختزال يرفع عدد التأكسد'], ['Acid-base proton transfer is always redox', 'انتقال البروتون دائماً أكسدة واختزال']]],
    ['Brønsted-Lowry conjugate acid-base pairs', 'أزواج برونستد-لوري المترافقة', 'A conjugate acid-base pair differs by exactly one proton (H⁺): donating H⁺ converts an acid into its conjugate base', 'يختلف الزوج المترافق ببروتون واحد فقط H⁺ حيث يمنح الحمض بروتوناً ليصبح قاعدة مرافقة', [['H2SO4 and SO4²⁻ form a conjugate pair', 'H2SO4 وSO4²⁻ زوج مترافق'], ['Adding an electron forms a conjugate acid', 'إضافة إلكترون تنتج حمضاً مرافقاً'], ['Water cannot act as a Brønsted acid', 'لا يعمل الماء كحمض برونستد']]],
    ['Gravimetric filtration error diagnosis', 'تشخيص أخطاء التحليل الوزني بالترسيب', 'Incomplete drying leaves residual water on the precipitate, inflating the measured solid mass and apparent analyte percentage', 'عدم التجفيف الكامل يبقي ماءً في الراسب فيضخم الكتلة المقاسة ونسبة المادة المحللة', [['Spilling precipitate increases calculated mass', 'انسكاب الراسب يرفع الكتلة'], ['Washing with cold distilled water adds analyte', 'الغسل بالماء المقطر يضيف مادة'], ['Too little precipitating reagent inflates yield', 'نقص المرسب يرفع المردود']]],
    ['Titration endpoint vs equivalence point', 'نقطة النهاية مقابل نقطة التكافؤ', 'Equivalence is the exact stoichiometric mole match; endpoint is where the indicator changes color, ideally chosen close to equivalence', 'التكافؤ هو التطابق المولي الدقيق بينما النهاية هي تغير لون الكاشف قرب التكافؤ', [['Endpoint and equivalence are always identical', 'النهاية والتكافؤ متطابقان دائماً'], ['Rinsing a buret with water raises titrant molarity', 'شطف السحاحة بالماء يرفع تركيز المعاير'], ['Air bubbles in the buret tip lower apparent volume', 'فقاعات الهواء تقلل الحجم المقروء']]],
    ['Precipitation solubility rules (SNAP)', 'قواعد ذوبانية الرواسب القياسية', 'All sodium (Na⁺), potassium (K⁺), ammonium (NH4⁺), and nitrate (NO3⁻) salts are universally soluble in water on the AP exam', 'جميع أملاح الصوديوم والبوتاسيوم والأمونيوم والنترات ذائبة دائماً في الماء', [['\(\text{AgCl}\) and \(\text{PbI}_2\) are completely water-soluble', '\(\text{AgCl}\) و\(\text{PbI}_2\) ذائبان تماماً'], ['All nitrate salts form white precipitates', 'النترات تكوّن رواسب بيضاء'], ['BaSO4 dissolves readily in neutral water', 'كبريتات الباريوم تذوب بسهولة']]],
  ],
  'apchem-u5': [
    ['Integrated rate-law linear plot identification', 'تحديد رتبة التفاعل من الرسم الخطي', 'Linear [A] vs t indicates 0th order, linear ln[A] vs t indicates 1st order, and linear 1/[A] vs t indicates 2nd order', 'الخط المستقيم لـ [A] رتبة صفرية، وln[A] أولى، و1/[A] ثانية', [['Linear 1/[A] vs t proves first-order kinetics', 'خطية 1/[A] تعني رتبة أولى'], ['First-order plots have positive slope +k', 'ميل ln[A] موجب'], ['Half-life is constant for second-order reactions', 'نصف العمر ثابت للرتبة الثانية']]],
    ['Collision theory orientation & energy', 'نظرية التصادم والطاقة والتوجيه', 'Effective collisions require BOTH kinetic energy >= Ea AND proper steric orientation; raising T increases collision frequency and energy fraction', 'التصادم الفعال يتطلب طاقة كافية وتوجيهاً مناسباً، ورفع الحرارة يرفع نسبة الجزيئات المتجاوزة لـ Ea', [['Every collision with E >= Ea forms products', 'كل تصادم بطاقة كافية ينتج نواتج'], ['Raising T lowers activation energy Ea', 'رفع الحرارة يخفض طاقة التنشيط'], ['Concentration changes activation energy', 'التركيز يغير طاقة التنشيط']]],
    ['Catalyst mechanism & thermodynamics', 'آلية الحفاز والثرموديناميكا', 'A catalyst provides an alternative pathway with lower activation energy Ea without altering overall \(\Delta H\) or equilibrium constant K', 'يوفر الحفاز مساراً بديلاً بطاقة تنشيط أقل دون تغيير \(\Delta H\) أو ثابت الاتزان K', [['A catalyst makes an endothermic reaction exothermic', 'الحفاز يغير إشارة \(\Delta H\)'], ['A catalyst increases equilibrium product yield', 'الحفاز يزيد ناتج الاتزان'], ['Catalysts are permanently consumed', 'يُستهلك الحفاز نهائياً']]],
    ['Intermediate vs catalyst in elementary steps', 'التمييز بين الوسيط والحفاز في الآلية', 'An intermediate is produced in an earlier step and consumed later; a catalyst is consumed first and regenerated in a later step', 'الوسيط يتكون ثم يُستهلك، بينما الحفاز يُستهلك أولاً ثم يُعاد تكوينه', [['Both intermediates and catalysts appear in the net equation', 'كلاهما يظهر في المعادلة الكلية'], ['Intermediates are present before the reaction begins', 'الوسيط موجود قبل بدء التفاعل'], ['Catalysts never appear in the rate law', 'لا يظهر الحفاز أبداً في قانون السرعة']]],
    ['Rate-determining slow step & pre-equilibrium', 'الخطوة البطيئة المحددة للسرعة والاتزان السريع', 'The overall rate law matches the slow elementary step molecularity, substituting any reactive intermediate using a fast reversible pre-equilibrium', 'يطابق قانون السرعة الخطوة البطيئة مع التعويض عن أي وسيط من الاتزان السريع السابق', [['Rate law exponents always equal overall balanced coefficients', 'أسس قانون السرعة تساوي معاملات المعادلة الكلية دائماً'], ['Fast steps after the slow step alter the rate law', 'الخطوات السريعة اللاحقة تغير قانون السرعة'], ['Termolecular elementary steps are most common', 'الخطوات ثلاثية الجزيئية هي الأكثر شيوعاً']]],
    ['First-order constant half-life signature', 'ثبات نصف العمر للرتبة الأولى', 'For a first-order process, t1/2 = ln(2)/k is strictly independent of initial reactant concentration', 'في تفاعلات الرتبة الأولى لا يعتمد نصف العمر أبداً على التركيز الابتدائي', [['Doubling [A]0 doubles a first-order half-life', 'مضاعفة التركيز تضاعف نصف عمر الرتبة الأولى'], ['Second-order half-life is independent of [A]0', 'نصف عمر الرتبة الثانية ثابت'], ['Zeroth-order half-life decreases when [A]0 rises', 'ينخفض نصف عمر الصفرية بزيادة التركيز']]],
    ['Rate constant k units diagnostic', 'تحديد الرتبة من وحدات ثابت السرعة k', 'For overall order n, rate constant k carries units M^(1−n)·s⁻¹ (so s⁻¹ = 1st order, M⁻¹s⁻¹ = 2nd order)', 'وحدة ثابت السرعة للرتبة n هي M^(1-n) s⁻¹ مما يحدد الرتبة مباشرة', [['All rate constants have units M/s', 'جميع ثوابت السرعة وحدتها M/s'], ['k has units s⁻¹ for second-order reactions', 'وحدة الرتبة الثانية s⁻¹'], ['Changing concentration changes rate constant k', 'تغيير التركيز يغير قيمة k']]],
    ['Surface area in heterogeneous kinetics', 'مساحة السطح في الحركية غير المتجانسة', 'Crushing a solid reactant increases exposed surface area, raising effective collision frequency and reaction rate without changing k or Ea', 'سحق المادة الصلبة يزيد مساحة السطح المعرضة للتصادم فيسرّع التفاعل دون تغيير Ea', [['Crushing a solid lowers activation energy Ea', 'السحق يخفض طاقة التنشيط'], ['Solid surface area shifts equilibrium position', 'تغير مساحة السطح موضع الاتزان'], ['Powdered solids have higher molar enthalpy', 'المسحوق محتواه الحراري أعلى']]],
  ],
  'apchem-u6': [
    ['System vs surroundings heat sign convention', 'اتفاقية إشارة الحرارة للنظام والمحيط', 'When calorimeter water warms (+q_surr), the chemical reaction released heat (q_rxn = −q_surr < 0, exothermic)', 'عندما يسخن ماء المسعر يكون التفاعل قد أطلق حرارة (طارد، \(\Delta H\) سالب)', [['Warming water proves an endothermic reaction', 'سخونة الماء تثبت تفاعلاً ماصاً'], ['Endothermic reactions have negative \(\Delta H\)', 'التفاعلات الماصة لها \(\Delta H\) سالب'], ['Heat flows spontaneously from cold to hot', 'تتدفق الحرارة تلقائياً من البارد للساخن']]],
    ['Heating curve phase-change plateaus', 'ثبات الحرارة على منحنى التسخين أثناء تحول الطور', 'During melting or boiling, added thermal energy overcomes intermolecular attractions (increasing potential energy) while average KE and temperature remain constant', 'أثناء الانصهار أو الغليان ترفع الحرارة طاقة الوضع بالتغلب على القوى بين الجزيئية وتبقى درجة الحرارة ثابتة', [['Average kinetic energy rises during boiling', 'تزداد الطاقة الحركية المتوسطة أثناء الغليان'], ['\(\Delta H\)_fus is always larger than \(\Delta H\)_vap', 'حرارة الانصهار أكبر من التبخر'], ['Temperature drops while vaporizing', 'تنخفض الحرارة أثناء التبخر']]],
    ['Bond breaking vs bond forming energetics', 'طاقة كسر الروابط مقابل تكوينها', 'Breaking chemical bonds ALWAYS requires energy input (+), while forming bonds ALWAYS releases energy (−)', 'كسر الروابط ماص للطاقة دائماً وتكوينها طارد للطاقة دائماً', [['Breaking ATP bonds releases energy directly', 'كسر الرابطة يطلق طاقة مباشرة'], ['Forming covalent bonds absorbs heat', 'تكوين الروابط يمتص حرارة'], ['Exothermic reactions have weaker product bonds', 'النواتج روابطها أضعف في الطارد']]],
    ['Hess\'s Law state-function invariance', 'استقلال قانون هس عن المسار', 'Because enthalpy H is a state function, \(\Delta H\) depends solely on initial and final states regardless of intermediate pathway', 'المحتوى الحراري دالة حالة تعتمد على البداية والنهاية فقط بغض النظر عن المسار', [['Enthalpy depends on reaction mechanism speed', 'يعتمد المحتوى الحراري على سرعة الآلية'], ['Reversing a reaction leaves \(\Delta H\) sign unchanged', 'عكس التفاعل لا يغير إشارة \(\Delta H\)'], ['Adding a catalyst alters \(\Delta H\)_rxn', 'الحفاز يغير \(\Delta H\) للتفاعل']]],
    ['Standard enthalpy of formation zero reference', 'المرجع الصفري لحرارة التكوين القياسية', 'Elements in their most stable standard allotrope at 1 atm and 298 K (e.g., O2(g), C(graphite), Br2(l)) have \(\Delta H\)f° = 0', 'العناصر في حالتها القياسية الأكثر استقراراً لها حرارة تكوين قياسية تساوي صفراً', [['All diatomic gases have \(\Delta H\)f° = +100 kJ/mol', 'للغازات ثنائية الذرة قيمة موجبة'], ['O3(g) and O2(g) both have \(\Delta H\)f° = 0', 'للأوزون حرارة تكوين صفر'], ['H2O(l) has \(\Delta H\)f° = 0', 'للماء حرارة تكوين صفر']]],
    ['Heat loss error in open-cup calorimetry', 'أثر فقدان الحرارة في المسعر المفتوح', 'Heat escaping from an uninsulated calorimeter lowers observed ΔT, making the calculated |\(\Delta H\)| magnitude too small', 'تسرب الحرارة للخارج يخفض ΔT المقاسة فيقلل مقدار |\(\Delta H\)| المحسوب', [['Heat loss makes measured ΔT artificially high', 'تسرب الحرارة يرفع ΔT'], ['Using less water lowers |ΔT| for the same q', 'تقليل الماء يخفض ΔT'], ['Stirring converts enthalpy into mass', 'التحريك يحول المحتوى لكتلة']]],
    ['Specific heat comparison during equal heating', 'مقارنة الحرارة النوعية عند تسخين متساوٍ', 'For equal masses absorbing equal heat q, the substance with the smaller specific heat c exhibits the larger temperature rise ΔT', 'عند تساوي الكتلة والحرارة ترتفع درجة حرارة المادة ذات الحرارة النوعية الأقل بمقدار أكبر', [['Higher specific heat causes larger ΔT', 'الحرارة النوعية الأعلى تعطي تغيراً أكبر'], ['Metals warm less than water per joule', 'المعادن تسخن أقل من الماء'], ['Specific heat is an extensive property', 'الحرارة النوعية خاصية شاملة']]],
    ['Endothermic dissolution & hydration balance', 'الذوبان الماص وموازنة الإماهة والشبكة', 'Dissolution is endothermic when lattice energy + solvent separation exceeds exothermic ion-dipole hydration energy', 'يكون الذوبان ماصاً للحرارة عندما تفوق طاقة كسر الشبكة طاقة إماهة الأيونات', [['Endothermic salts never dissolve in water', 'الأملاح الماصة لا تذوب أبداً'], ['Hydration of gaseous ions is endothermic', 'إماهة الأيونات الغازية ماصة'], ['Breaking ionic lattices releases heat', 'كسر الشبكة الأيونية يطلق حرارة']]],
  ],
  'apchem-u7': [
    ['Dynamic equilibrium macroscopic vs microscopic', 'الاتزان الديناميكي: المجهري مقابل العياني', 'At dynamic equilibrium, forward and reverse reaction rates are equal so concentrations stay constant, not necessarily equal', 'عند الاتزان الديناميكي تتساوى سرعتا التفاعل الأمامي والعكسي فتثبت التراكيز دون أن تتساوى بالضرورة', [['Forward and reverse reactions halt completely', 'يتوقف التفاعلان تماماً'], ['Reactant and product concentrations must be equal', 'تتساوى تراكيز المتفاعلات والنواتج'], ['K = 1 at every equilibrium', 'يساوي K واحداً دائماً']]],
    ['Q vs K shift prediction', 'التنبؤ باتجاه الإزاحة من Q وK', 'When Q < K the system proceeds forward toward products; when Q > K it shifts reverse toward reactants until Q = K', 'عندما Q < K يتجه التفاعل للأمام وعندما Q > K يتجه للخلف حتى يتساوى Q مع K', [['Q > K drives the system forward', 'Q > K يدفع التفاعل للأمام'], ['Adding reactant immediately increases K', 'إضافة متفاعل ترفع قيمة K'], ['Q equals zero at equilibrium', 'Q يساوي صفراً عند الاتزان']]],
    ['Le Châtelier temperature effect on K', 'أثر درجة الحرارة على ثابت الاتزان K', 'Temperature is the ONLY stress that changes K: heating increases K for endothermic reactions and decreases K for exothermic reactions', 'درجة الحرارة هي المؤثر الوحيد الذي يغير K؛ فالتسخين يرفع K للماص ويخفضه للطارد', [['Increasing pressure increases Kc', 'رفع الضغط يرفع Kc'], ['Adding a catalyst increases K', 'الحفاز يرفع K'], ['Heating always increases K for all reactions', 'التسخين يرفع K دائماً']]],
    ['Heterogeneous equilibrium pure solids & liquids', 'الاتزان غير المتجانس واستبعاد الصلب والسائل النقي', 'Pure solids and pure liquids have constant activity (1) and are omitted from Q and K expressions', 'المواد الصلبة والسوائل النقية نشاطها ثابت (1) ولا تدخل في تعبير Q وK', [['Adding extra solid \(\text{CaCO}_3\) shifts equilibrium right', 'إضافة مزيد من \(\text{CaCO}_3\) الصلب تزيح الاتزان'], ['Pure water concentration appears in dilute Kc', 'يدخل الماء النقي في تعبير Kc'], ['Solids appear in the denominator of \(K_{\text{sp}}\)', 'يدخل الصلب في مقام \(K_{\text{sp}}\)']]],
    ['Pressure/volume compression in gas equilibria', 'أثر ضغط وتقليص حجم خليط غازي متزن', 'Decreasing container volume raises partial pressures, shifting equilibrium toward the side with fewer moles of gas', 'تقليص الحجم يرفع الضغوط الجزئية فيزيح الاتزان نحو الطرف ذي العدد الأقل من مولات الغاز', [['Adding inert argon at constant volume shifts equilibrium', 'إضافة غاز خامل بثبات الحجم تزيح الاتزان'], ['Compression always favors products', 'الانضغاط يفضل النواتج دائماً'], ['Volume changes alter Kp value', 'تغيير الحجم يغير Kp']]],
    ['pH-dependent solubility of basic-anion salts', 'تأثير pH على ذوبانية أملاح الأنيونات القاعدية', 'Lowering pH (adding strong acid) increases solubility of salts containing basic anions (CO3²⁻, F⁻, OH⁻) by protonating the anion and lowering \(Q_{\text{sp}}\)', 'خفض pH يزيد ذوبانية أملاح الأنيونات القاعدية عبر برتنة الأنيون وخفض \(Q_{\text{sp}}\)', [['Acid increases solubility of \(\text{AgCl}\) dramatically', 'الحمض يرفع ذوبانية \(\text{AgCl}\) بشدة'], ['Basic solution increases \(\text{CaCO}_3\) solubility', 'الوسط القاعدي يزيد ذوبانية \(\text{CaCO}_3\)'], ['pH changes the value of \(K_{\text{sp}}\) at constant T', 'يغير pH قيمة \(K_{\text{sp}}\)']]],
    ['Common-ion suppression mechanism', 'آلية خفض الذوبانية بالأيون المشترك', 'Adding a soluble salt sharing an ion makes \(Q_{\text{sp}}\) > \(K_{\text{sp}}\) initially, driving precipitation and sharply lowering molar solubility without changing \(K_{\text{sp}}\)', 'إضافة أيون مشترك تجعل \(Q_{\text{sp}}\) > \(K_{\text{sp}}\) فتخفض الذوبانية المولية دون تغيير \(K_{\text{sp}}\)', [['A common ion decreases the value of \(K_{\text{sp}}\)', 'الأيون المشترك يخفض \(K_{\text{sp}}\)'], ['A common ion increases molar solubility', 'الأيون المشترك يزيد الذوبانية'], ['Spectator ions suppress solubility', 'الأيونات المتفرجة تخفض الذوبانية']]],
    ['\(K_{\text{sp}}\) comparison across different stoichiometries', 'مقارنة الذوبانية باختلاف النسب التكافؤية', 'You can rank solubility directly from \(K_{\text{sp}}\) ONLY when salts have the same ion ratio (e.g., both 1:1); otherwise compute molar solubility s', 'لا تُقارن الذوبانية مباشرة من \(K_{\text{sp}}\) إلا عند تطابق النسبة الأيونية وإلا وجب حساب s', [['Larger \(K_{\text{sp}}\) always means higher molar solubility', '\(K_{\text{sp}}\) الأكبر يعني دائماً ذوبانية أعلى'], ['1:1 and 1:2 salts always share s = √\(K_{\text{sp}}\)', 'تتشابه صيغة s لكل الأملاح'], ['\(K_{\text{sp}}\) has units of mol/L', 'وحدة \(K_{\text{sp}}\) هي مول/لتر']]],
  ],
  'apchem-u8': [
    ['Buffer resistance mechanism', 'آلية مقاومة المحلول المنظم لتغير pH', 'A weak acid HA neutralizes added OH⁻ while its conjugate base A⁻ neutralizes added H3O⁺, keeping [A⁻]/[HA] nearly constant', 'يعادل الحمض الضعيف HA القاعدة المضافة وتعادل القاعدة المرافقة A⁻ الحمض المضاف فيثبت pH', [['Buffers consist of a strong acid and its salt', 'يتكون المنظم من حمض قوي وملحه'], ['Diluting a buffer 2× halves its pH', 'تخفيف المنظم يخفض pH للنصف'], ['Buffers work best 3 units away from \(\text{p}K_a\)', 'يعمل المنظم بأفضل كفاءة بعيداً عن \(\text{p}K_a\)']]],
    ['Weak acid vs strong acid equivalence pH', 'pH نقطة التكافؤ لحمض ضعيف مقابل قوي', 'Titrating a weak acid with strong base yields equivalence pH > 7 because the conjugate base A⁻ hydrolyzes water to produce OH⁻', 'معايرة حمض ضعيف بقاعدة قوية تعطي pH > 7 عند التكافؤ لتميّه القاعدة المرافقة منتجة OH⁻', [['Every neutralization reaches equivalence at pH 7', 'كل معايرة تكافؤها عند pH=7'], ['Weak acids require more base than strong acids of equal moles', 'الحمض الضعيف يحتاج قاعدة أكثر'], ['Conjugate base of a weak acid is neutral', 'القاعدة المرافقة متعادلة']]],
    ['Molecular structure & oxyacid strength', 'البنية الجزيئية وقوة الأحماض الأكسجينية', 'More electronegative central atoms and more terminal oxygens inductively pull electron density away from O–H, stabilizing the conjugate base and strengthening the acid', 'زيادة ذرات الأكسجين الطرفية والسالبية تجذب الإلكترونات من رابطة O–H فتقوّي الحمض', [['More oxygens weaken an oxyacid', 'زيادة الأكسجين تضعف الحمض'], ['\(\text{HClO}\) is stronger than \(\text{HClO}\)4', '\(\text{HClO}\) أقوى من \(\text{HClO}\)4'], ['HF is stronger than HI due to bond strength', 'HF أقوى من HI']]],
    ['Binary hydrohalic acid trend (HF < HCl < HBr < HI)', 'تدرج قوة أحماض الهاليدات الثنائية', 'Down Group 17, longer and weaker H–X bonds break far more readily, making HI much stronger than HF', 'بنزول المجموعة 17 تضعف وتطول رابطة H–X فيصبح HI أقوى بكثير من HF', [['Higher H–F bond polarity makes HF the strongest acid', 'قطبية HF تجعله الأقوى'], ['Smaller anion F⁻ is more stable than I⁻', 'أيون الفلوريد أكثر استقراراً'], ['All binary acids are weak in water', 'جميع الأحماض الثنائية ضعيفة']]],
    ['Dominant species from pH vs \(\text{p}K_a\)', 'تحديد النوع السائد بمقارنة pH مع \(\text{p}K_a\)', 'When pH < \(\text{p}K_a\) the protonated acid [HA] dominates; when pH > \(\text{p}K_a\) the deprotonated conjugate base [A⁻] dominates', 'عندما pH < \(\text{p}K_a\) يسود الحمض HA وعندما pH > \(\text{p}K_a\) تسود القاعدة المرافقة A⁻', [['At pH > \(\text{p}K_a\), [HA] exceeds [A⁻]', 'عند pH > \(\text{p}K_a\) يسود HA'], ['At pH = \(\text{p}K_a\), [HA] is zero', 'عند التساوي ينعدم HA'], ['Indicator color changes solely at pH 7', 'يتغير لون الكاشف عند 7 فقط']]],
    ['Salt hydrolysis acidity prediction', 'تنبؤ حموضة محاليل الأملاح بالتميّه', 'Ammonium chloride (NH4Cl) is acidic because NH4⁺ donates H⁺ while Cl⁻ is negligible; sodium acetate is basic because CH3COO⁻ accepts H⁺', 'كلوريد الأمونيوم حمضي لتميّه NH4⁺ بينما أسيتات الصوديوم قاعدي لتميّه الأسيتات', [['All ionic salts form pH 7 solutions', 'جميع الأملاح متعادلة'], ['Na⁺ hydrolyzes strongly to give acidic water', 'أيون الصوديوم حمضي'], ['Strong acid + strong base yields acidic salt', 'حمض قوي مع قاعدة قوية ينتج ملحاً حمضياً']]],
    ['Buffer capacity vs buffer pH', 'سعة المحلول المنظم مقابل قيمة pH', 'Increasing [HA] and [A⁻] proportionally keeps pH identical (same ratio) while increasing buffer capacity against added acid or base', 'مضاعفة تركيزي HA وA⁻ معاً تثبّت pH وتزيد سعة المنظم لمقاومة الإضافات', [['Higher buffer concentrations raise pH', 'زيادة التركيزين معاً ترفع pH'], ['Buffer capacity depends only on \(\text{p}K_a\)', 'تعتمد السعة على \(\text{p}K_a\) فقط'], ['Best capacity occurs when [A⁻]/[HA] = 100', 'أفضل سعة عند نسبة 100']]],
    ['Indicator selection for AP titrations', 'اختيار الكاشف المناسب للمعايرة', 'Choose an acid-base indicator whose \(\text{p}K_a\) lies within ±1 pH unit of the steep equivalence-point pH', 'يُختار الكاشف بحيث تقع قيمة \(\text{p}K_a\) الخاصة به ضمن ±1 من pH نقطة التكافؤ', [['Phenolphthalein (\(\text{p}K_a\) ~9) is ideal for weak base + strong acid', 'الفينولفثالين مثالي لقاعدة ضعيفة مع حمض قوي'], ['Indicators must have \(\text{p}K_a\) = 7 always', 'يجب أن تكون \(\text{p}K_a\) = 7 دائماً'], ['Adding 20 mL of indicator improves accuracy', 'إضافة كمية كبيرة من الكاشف تحسن الدقة']]],
  ],
  'apchem-u9': [
    ['Entropy ΔS° sign from phases and gas moles', 'توقع إشارة الإنتروبيا من الأطوار ومولات الغاز', 'Entropy increases (ΔS > 0) during melting, vaporization, dissolution of solids, or reactions that produce a net increase in moles of gas', 'تزداد الإنتروبيا عند الانصهار والتبخر والذوبان أو زيادة عدد مولات الغاز', [['Condensing steam increases entropy', 'تكاثف البخار يزيد الإنتروبيا'], ['Decreasing gas moles yields ΔS > 0', 'نقص مولات الغاز يزيد الإنتروبيا'], ['Pure crystals at 0 K have maximum entropy', 'للبورات عند الصفر المطلق إنتروبيا عظمى']]],
    ['Four-quadrant \(\Delta H\)/ΔS spontaneity matrix', 'مصفوفة التلقائية لإشارات \(\Delta H\) وΔS', '\(\Delta H\) < 0 and ΔS > 0 is favored at all T; \(\Delta H\) > 0 and ΔS > 0 is favored only at high T; \(\Delta H\) < 0 and ΔS < 0 is favored only at low T', 'السالب مع الموجب تلقائي دائماً، والموجب مع الموجب عند حرارة عالية، والسالب مع السالب عند منخفضة', [['\(\Delta H\) > 0 and ΔS < 0 becomes spontaneous at high T', 'الموجب مع السالب تلقائي بحرارة عالية'], ['Exothermic reactions are always spontaneous', 'الطارد تلقائي دائماً'], ['Endothermic reactions can never be spontaneous', 'الماص لا يكون تلقائياً أبداً']]],
    ['Thermodynamic favorability vs kinetic control', 'التفضيل الثرموديناميكي مقابل التحكم الحركي', 'A reaction with \(\Delta G^\circ\) < 0 can proceed imperceptibly slowly if its activation energy Ea is very large (kinetic control)', 'قد يكون التفاعل مفضلاً ثرموديناميكياً (\(\Delta G^\circ\) < 0) لكنه بطيء جداً بسبب ارتفاع طاقة التنشيط (تحكم حركي)', [['Negative \(\Delta G^\circ\) guarantees an instantaneous reaction', 'سلبية \(\Delta G^\circ\) تضمن سرعة فورية'], ['High activation energy makes \(\Delta G^\circ\) positive', 'طاقة التنشيط العالية تجعل \(\Delta G^\circ\) موجبة'], ['Diamond turns instantly into graphite at 25°C', 'يتحول الألماس فوراً إلى غرافيت']]],
    ['Link between \(\Delta G^\circ\), K, and \(E^\circ_{\text{cell}}\)', 'العلاقة بين \(\Delta G^\circ\) وK وجهد الخلية E°', 'Thermodynamically favored processes have \(\Delta G^\circ\) < 0, K > 1, and \(E^\circ_{\text{cell}}\) > 0 simultaneously', 'العمليات المفضلة ثرموديناميكياً تحقق معاً \(\Delta G^\circ\) < 0 وK > 1 و\(E^\circ_{\text{cell}}\) > 0', [['K > 1 corresponds to \(\Delta G^\circ\) > 0', 'K > 1 تعني \(\Delta G^\circ\) موجبة'], ['\(E^\circ_{\text{cell}}\) > 0 implies K < 1', 'جهد الخلية الموجب يعني K < 1'], ['At K = 1, \(\Delta G^\circ\) = -RT', 'عند K=1 تساوي \(\Delta G^\circ\) مقدار -RT']]],
    ['Intensive nature of standard reduction potential E°', 'خاصية الجهد القياسي المركزة (عدم الضرب)', 'Standard reduction potential E° is an intensive property (J/C): multiplying a half-reaction by 2 NEVER doubles E°', 'جهد الاختزال القياسي خاصية مركزة؛ فضرب نصف التفاعل بمعامل لا يغير قيمة E° أبداً', [['Doubling half-reaction coefficients doubles E°', 'مضاعفة المعاملات تضاعف E°'], ['Reversing a half-reaction keeps E° sign unchanged', 'عكس التفاعل لا يغير إشارة E°'], ['E° depends on electrode surface area', 'يعتمد E° على مساحة القطب']]],
    ['Galvanic cell electron & salt-bridge ion flow', 'اتجاه الإلكترونات وأيونات الجسر الملحي', 'Electrons flow externally from anode (oxidation, loses mass) to cathode (reduction, gains mass); salt-bridge anions migrate to the anode', 'تتدفق الإلكترونات من المصعد إلى المهبط وتهاجر أنيونات الجسر الملحي نحو المصعد لمعادلة الشحنة', [['Electrons travel through the salt bridge', 'تسري الإلكترونات عبر الجسر الملحي'], ['Cations migrate toward the anode', 'تهاجر الكاتيونات نحو المصعد'], ['Oxidation occurs at the cathode', 'تحدث الأكسدة عند المهبط']]],
    ['Nernst qualitative voltage shift with Q', 'أثر تغير حاصل التفاعل Q على جهد الخلية', 'Increasing reactant concentration or decreasing product concentration lowers Q, increasing cell voltage E above E°', 'زيادة تراكيز المتفاعلات أو خفض النواتج يقلل Q فيرفع جهد الخلية فوق E°', [['Increasing product ion concentration raises E', 'زيادة النواتج ترفع جهد الخلية'], ['Adding more solid electrode mass increases E', 'زيادة كتلة القطب الصلب ترفع الجهد'], ['At equilibrium E equals E°', 'عند الاتزان يساوي E جهد E°']]],
    ['Electrolytic vs galvanic cell thermodynamics', 'مقارنة الخلية الإلكتروليتية بالغلفانية', 'An electrolytic cell uses an external power supply to drive a nonspontaneous redox reaction (\(\Delta G^\circ\) > 0, \(E^\circ_{\text{cell}}\) < 0), while oxidation still occurs at the anode', 'تستخدم الخلية الإلكتروليتية مصدراً خارجياً لدفع تفاعل غير تلقائي مع بقاء الأكسدة عند المصعد', [['Reduction occurs at the anode in electrolytic cells', 'يحدث الاختزال عند المصعد في الإلكتروليتية'], ['Electrolytic cells have positive \(E^\circ_{\text{cell}}\)', 'جهد الخلية الإلكتروليتية موجب'], ['Galvanic cells require an external battery', 'تحتاج الغلفانية لبطارية خارجية']]],
  ],
};

// 9 distinct conceptual AP lab angles so each concept topic expands to 9 completely unique-skeleton, low-Jaccard MCQs
const CONCEPT_ANGLES = [
  ['AP experimental justification', 'تبرير تجريبي', 'Which mechanistic claim best explains this observation?', 'أي تفسير آلي يشرح هذه الملاحظة بدقة؟'],
  ['particulate-level reasoning', 'تفسير على المستوى الجسيمي', 'What submicroscopic explanation accounts for this trend?', 'ما التفسير المجهري لهذا الاتجاه؟'],
  ['laboratory error diagnostics', 'تشخيص الأخطاء المخبرية', 'Which conclusion is rigorously supported by College Board principles?', 'أي استنتاج تدعمه مبادئ الكيمياء المتقدمة؟'],
  ['comparative data analysis', 'تحليل البيانات المقارنة', 'Which statement accurately predicts the experimental outcome?', 'أي عبارة تتنبأ بنتيجة التجربة بدقة؟'],
  ['thermodynamic & structural critique', 'نقد بنيوي وثرموديناميكي', 'Which chemical rationale correctly resolves the discrepancy?', 'أي تعليل كيميائي يفسر الظاهرة بشكل صحيح؟'],
  ['free-response claim evaluation', 'تقييم ادعاء مقالي', 'Which student claim would earn full AP scoring credit?', 'أي ادعاء طلابي يستحق الدرجة الكاملة؟'],
  ['spectroscopic & analytical review', 'مراجعة تحليلية وطيفية', 'Which interpretation aligns with the quantitative evidence?', 'أي تفسير يتوافق مع الدليل الكمي؟'],
  ['equilibrium & kinetic synthesis', 'توليف حركي واتزاني', 'Which underlying principle governs the observed shift?', 'أي مبدأ أساسي يحكم هذا السلوك؟'],
  ['molecular modeling verification', 'التحقق بالنمذجة الجزيئية', 'Which theoretical statement is unconditionally valid here?', 'أي عبارة نظرية صحيحة تماماً هنا؟'],
];

function buildApChemFrqs(chId) {
  const u = Number(chId.replace('apchem-u', ''));
  const [spEn, spAr] = CHEM_SPECIES[u - 1];
  const [gEn, gAr] = GAS_SPECIES[u - 1];
  const [acEn, acAr] = ACID_SPECIES[u - 1];
  const [mEn, mAr] = METAL_SPECIES[u - 1];

  const mMass = 40 + u * 8;
  const gSample = mMass * (u + 1);
  const mols = u + 1;
  const volL = 0.5;
  const molarity = mols / volL;

  const p1 = 2 + (u % 3);
  const v1 = 6 + u * 2;
  const v2 = 3;
  const p2 = Number(((p1 * v1) / v2).toFixed(2));

  const va = 25;
  const vb = 15 + u * 5;
  const mb = 0.2;
  const ma = Number(((mb * vb) / va).toFixed(2));
  const vhalf = vb / 2;

  const eaF = 50 + u * 8;
  const dHrxn = -(18 + u * 4);
  const eaR = eaF - dHrxn;

  const massW = 100;
  const dT = 4 + u;
  const qJ = Math.round(massW * 4.2 * dT);
  const nBurn = 0.1;
  const dHmol = Number((-qJ / (nBurn * 1000)).toFixed(2));

  const cInit = 2.0 + u * 0.2;
  const xEq = 0.4;
  const cRem = Number((cInit - xEq).toFixed(1));
  const cProd = Number((2 * xEq).toFixed(1));
  const kcVal = Number(((cProd * cProd) / cRem).toFixed(2));

  const pKa = Number((3.6 + u * 0.2).toFixed(1));
  const pKb = Number((14 - pKa).toFixed(1));
  const pHbuf = Number((pKa + 1.0).toFixed(1));

  const eCat = Number((0.80 + (u % 3) * 0.12).toFixed(2));
  const eAn = Number((-(0.30 + (u % 4) * 0.10)).toFixed(2));
  const eCell = Number((eCat - eAn).toFixed(2));
  const dGcell = Number((-2 * 96.5 * eCell).toFixed(1));

  const frqs = [
    {
      qEn: `Gravimetric & Molarity FRQ (Unit ${u} · ${spEn}): A laboratory chemist weighs \\(${gSample}\\,\\text{g}\\) of pure anhydrous ${spEn} (molar mass \\(${mMass}\\,\\text{g/mol}\\)) and dissolves it completely into water to prepare \\(0.50\\,\\text{L}\\) of standard solution.`,
      qAr: `سؤال مقالي وزني ومولاري (وحدة ${u} · ${spAr}): يزن كيميائي \\(${gSample}\\,\\text{g}\\) من ${spAr} النقي (كتلته المولية \\(${mMass}\\,\\text{g/mol}\\)) ويذيبه في الماء لتحضير \\(0.50\\,\\text{L}\\).`,
      solEn: `(a) \\(n = ${gSample}/${mMass} = ${mols}\\,\\text{mol}\\). (b) \\(M = ${mols}/0.50 = ${molarity}\\,\\text{M}\\). (c) Diluting to \\(2.0\\,\\text{L}\\) quarters concentration to \\(${(molarity / 4).toFixed(2)}\\,\\text{M}\\).`,
      solAr: `(a) \\(${mols}\\,\\text{mol}\\). (b) \\(${molarity}\\,\\text{M}\\). (c) \\(${(molarity / 4).toFixed(2)}\\,\\text{M}\\).`,
      parts: [
        makeSimplePart('(a)', `Compute the moles of ${spEn} dissolved.`, `احسب مولات ${spAr} المذابة.`, mols, 2, 'numeric', 'Divides mass by molar mass', 'يقسم الكتلة على الكتلة المولية', `Obtains ${mols} mol`, `يحصل على ${mols} مول`),
        makeSimplePart('(b)', `Determine the molarity of the \\(0.50\\,\\text{L}\\) stock solution.`, `احسب التركيز المولي للمحلول.`, molarity, 3, 'numeric', 'Applies M = n/V in liters', 'يطبق M=n/V باللتر', `Obtains ${molarity} M`, `يحصل على ${molarity} M`),
        makeSimplePart('(c)', `Calculate the new molarity after diluting the entire solution to \\(2.0\\,\\text{L}\\).`, `احسب التركيز بعد التخفيف إلى 2.0 L.`, Number((molarity / 4).toFixed(2)), 3, 'numeric', 'Applies M1V1 = M2V2', 'يطبق M1V1=M2V2', `Obtains ${(molarity / 4).toFixed(2)} M`, `يحصل على ${(molarity / 4).toFixed(2)} M`),
      ],
    },
    {
      qEn: `Gas Compression & Kinetic Energy FRQ (Unit ${u} · ${gEn}): A sealed piston cylinder holds ${gEn} at initial pressure \\(${p1}\\,\\text{atm}\\) and volume \\(${v1}\\,\\text{L}\\) at \\(300\\,\\text{K}\\), then compresses isothermally to \\(${v2}\\,\\text{L}\\).`,
      qAr: `سؤال مقالي لضغط الغاز والطاقة الحركية (وحدة ${u} · ${gAr}): أسطوانة تحوي ${gAr} عند \\(${p1}\\,\\text{atm}\\) و\\(${v1}\\,\\text{L}\\) عند \\(300\\,\\text{K}\\) وتُضغط بثبات الحرارة إلى \\(${v2}\\,\\text{L}\\).`,
      solEn: `(a) \\(P_2 = (${p1})(${v1})/${v2} = ${p2}\\,\\text{atm}\\). (b) \\(\\Delta\\overline{\\text{KE}} = 0\\) since temperature stays \\(300\\,\\text{K}\\). (c) Heating to \\(600\\,\\text{K}\\) doubles pressure to \\(${(p2 * 2).toFixed(2)}\\,\\text{atm}\\).`,
      solAr: `(a) \\(${p2}\\,\\text{atm}\\). (b) صفر لثبات الحرارة. (c) \\(${(p2 * 2).toFixed(2)}\\,\\text{atm}\\).`,
      parts: [
        makeSimplePart('(a)', `Calculate the final isothermal pressure in atm.`, `احسب الضغط النهائي بوحدة \(\text{atm}\).`, p2, 3, 'numeric', 'Applies Boyle\'s law P1V1 = P2V2', 'يطبق قانون بويل', `Obtains ${p2} atm`, `يحصل على ${p2} atm`),
        makeSimplePart('(b)', `State the percentage change in average molecular kinetic energy during isothermal compression.`, `اذكر نسبة التغير في متوسط الطاقة الحركية الجزيئية.`, 0, 2, 'numeric', 'Recognizes KE depends only on Kelvin T', 'يدرك اعتماد الطاقة الحركية على الحرارة فقط', 'Reports 0% change', 'يسجل تغيراً صفرياً'),
        makeSimplePart('(c)', `If the compressed gas is subsequently heated at constant volume from \\(300\\,\\text{K}\\) to \\(600\\,\\text{K}\\), find the resulting pressure in atm.`, `عند التسخين بثبات الحجم من 300 K إلى 600 K أوجد الضغط الجديد.`, Number((p2 * 2).toFixed(2)), 3, 'numeric', 'Applies Gay-Lussac P/T = const', 'يطبق قانون غاي-لوساك', `Doubles pressure to ${(p2 * 2).toFixed(2)} atm`, `يضاعف الضغط إلى ${(p2 * 2).toFixed(2)} atm`),
      ],
    },
    {
      qEn: `Acid-Base Titration Curve FRQ (Unit ${u} · ${acEn}): Students titrate \\(${va}\\,\\text{mL}\\) of monoprotic weak ${acEn} with \\(${mb.toFixed(1)}\\,\\text{M}\\) NaOH and observe the steep equivalence point at \\(${vb}\\,\\text{mL}\\).`,
      qAr: `سؤال مقالي لمنحنى المعايرة (وحدة ${u} · ${acAr}): يعاير الطلاب \\(${va}\\,\\text{mL}\\) من ${acAr} الضعيف بـ \\(${mb.toFixed(1)}\\,\\text{M}\\) NaOH فتقع نقطة التكافؤ عند \\(${vb}\\,\\text{mL}\\).`,
      solEn: `(a) \\(M_a = (0.2)(${vb})/${va} = ${ma}\\,\\text{M}\\). (b) Half-equivalence volume \\(= ${vb}/2 = ${vhalf}\\,\\text{mL}\\). (c) Equivalence pH > 7 due to conjugate base hydrolysis.`,
      solAr: `(a) \\(${ma}\\,\\text{M}\\). (b) \\(${vhalf}\\,\\text{mL}\\). (c) pH > 7 لتميّه القاعدة المرافقة.`,
      parts: [
        makeSimplePart('(a)', `Calculate the initial molarity of ${acEn}.`, `احسب التركيز الابتدائي لـ ${acAr}.`, ma, 3, 'numeric', 'Equates moles acid = moles NaOH', 'يساوي مولات الحمض والقاعدة', `Obtains ${ma} M`, `يحصل على ${ma} M`),
        makeSimplePart('(b)', `Find the NaOH volume (in mL) at the half-equivalence buffer midpoint.`, `أوجد حجم NaOH عند نقطة نصف التكافؤ.`, vhalf, 2, 'numeric', 'Identifies V_half = V_eq / 2', 'يحدد نصف حجم التكافؤ', `Obtains ${vhalf} mL`, `يحصل على ${vhalf} mL`),
        makeSimplePart('(c)', `Compute the moles of NaOH delivered at equivalence in millimoles (mmol).`, `احسب مولات NaOH المضافة عند التكافؤ بوحدة \(\text{mmol}\).`, Number((mb * vb).toFixed(2)), 3, 'numeric', 'Multiplies M_b × V_b (mL)', 'يضرب التركيز في الحجم بالمليلتر', `Obtains ${(mb * vb).toFixed(2)} mmol`, `يحصل على ${(mb * vb).toFixed(2)} mmol`),
      ],
    },
    {
      qEn: `Reaction Energy Profile & Kinetics FRQ (Unit ${u}): An elementary exothermic transformation exhibits forward activation barrier \\(E_{a,\\text{fwd}} = ${eaF}\\,\\text{kJ/mol}\\) and overall enthalpy \\(\\Delta H = ${dHrxn}\\,\\text{kJ/mol}\\).`,
      qAr: `سؤال مقالي لطاقة التنشيط والحركية (وحدة ${u}): تفاعل أولي طارد للحرارة طاقة تنشيطه الأمامية \\(${eaF}\\,\\text{kJ/mol}\\) و\\(\\Delta H = ${dHrxn}\\,\\text{kJ/mol}\\).`,
      solEn: `(a) \\(E_{a,\\text{rev}} = ${eaF} - (${dHrxn}) = ${eaR}\\,\\text{kJ/mol}\\). (b) Lowering Ea by 15 gives \\(${eaF - 15}\\,\\text{kJ/mol}\\). (c) Catalyst leaves \\(\\Delta H = ${dHrxn}\\,\\text{kJ/mol}\\) unchanged.`,
      solAr: `(a) \\(${eaR}\\,\\text{kJ/mol}\\). (b) \\(${eaF - 15}\\,\\text{kJ/mol}\\). (c) يبقى \\(${dHrxn}\\,\\text{kJ/mol}\\).`,
      parts: [
        makeSimplePart('(a)', `Determine the reverse activation energy \\(E_{a,\\text{rev}}\\) in kJ/mol.`, `أوجد طاقة التنشيط العكسية بوحدة \\(\\text{kJ/mol}\\).`, eaR, 3, 'numeric', 'Uses Ea_rev = Ea_fwd - ΔH', 'يستخدم علاقة طاقة التنشيط العكسية', `Obtains ${eaR} kJ/mol`, `يحصل على ${eaR}`),
        makeSimplePart('(b)', `A heterogeneous catalyst lowers the forward barrier by \\(15\\,\\text{kJ/mol}\\); find the new catalyzed \\(E_{a,\\text{fwd}}\\).`, `يخفض حفاز الحاجز الأمامي بمقدار \\(15\\,\\text{kJ/mol}\\)؛ أوجد الحاجز الجديد.`, eaF - 15, 2, 'numeric', 'Subtracts 15 kJ/mol from Ea_fwd', 'يطرح \\(15\\,\\text{kJ/mol}\\)', `Obtains ${eaF - 15} kJ/mol`, `يحصل على ${eaF - 15}`),
        makeSimplePart('(c)', `State the value of \\(\\Delta H\\) (in kJ/mol) in the presence of the catalyst.`, `اذكر قيمة \\(\\Delta H\\) بوجود الحفاز.`, dHrxn, 3, 'numeric', 'Recognizes catalyst does not change ΔH', 'يدرك عدم تغير \\(\\Delta H\\) بالحفاز', `Reports ${dHrxn} kJ/mol`, `يسجل ${dHrxn}`),
      ],
    },
    {
      qEn: `Coffee-Cup Calorimetry & Molar Enthalpy FRQ (Unit ${u}): Reacting \\(0.10\\,\\text{mol}\\) of reagent inside an insulated cup containing \\(100\\,\\text{g}\\) of water (\\(c = 4.2\\,\\text{J/g}\\cdot\\text{K}\\)) raises solution temperature by \\(+${dT}\\,\\text{K}\\).`,
      qAr: `سؤال مقالي للمسعر الحراري (وحدة ${u}): تفاعل \\(0.10\\,\\text{mol}\\) في مسعر يحتوي \\(100\\,\\text{g}\\) ماء يرفع الحرارة بمقدار \\(+${dT}\\,\\text{K}\\).`,
      solEn: `(a) \\(q_{\\text{soln}} = (100)(4.2)(${dT}) = ${qJ}\\,\\text{J}\\). (b) \\(\\Delta H = -${qJ}/(0.10\\times 1000) = ${dHmol}\\,\\text{kJ/mol}\\). (c) Doubling moles in same water doubles \\(\\Delta T = ${2 * dT}\\,\\text{K}\\).`,
      solAr: `(a) \\(${qJ}\\,\\text{J}\\). (b) \\(${dHmol}\\,\\text{kJ/mol}\\). (c) \\(${2 * dT}\\,\\text{K}\\).`,
      parts: [
        makeSimplePart('(a)', `Calculate the thermal energy absorbed by the calorimeter water in joules.`, `احسب الحرارة الممتصة بواسطة الماء بالجول.`, qJ, 2, 'numeric', 'Applies q = mcΔT', 'يطبق \\(q = mc\\Delta T\\)', `Obtains ${qJ} J`, `يحصل على ${qJ} J`),
        makeSimplePart('(b)', `Compute the molar enthalpy of reaction \\(\\Delta H_{\\text{rxn}}\\) in kJ/mol including correct sign.`, `احسب المحتوى الحراري المولي بوحدة \\(\\text{kJ/mol}\\) مع الإشارة الصحيحة.`, dHmol, 3, 'numeric', 'Uses ΔH = -q_soln / n with kJ conversion', 'يستخدم الإشارة السالبة والتحويل إلى \\(\\text{kJ}\\)', `Obtains ${dHmol} kJ/mol`, `يحصل على ${dHmol}`),
        makeSimplePart('(c)', `Predict the temperature rise \\(\\Delta T\\) (in K) if \\(0.20\\,\\text{mol}\\) reacts in the same \\(100\\,\\text{g}\\) of water.`, `تنبأ بارتفاع الحرارة عند تفاعل \\(0.20\\,\\text{mol}\\) في نفس الكتلة من الماء.`, 2 * dT, 3, 'numeric', 'Scales heat linearly with moles', 'يناسب الحرارة خطياً مع المولات', `Predicts ${2 * dT} K`, `يتوقع ${2 * dT} K`),
      ],
    },
    {
      qEn: `ICE-Table Gas Equilibrium FRQ (Unit ${u}): A rigid flask initially contains \\(${cInit.toFixed(1)}\\,\\text{M}\\) reactant \\(\\text{A}_2(g)\\) and zero \\(\\text{A}(g)\\). At equilibrium for \\(\\text{A}_2(g) \\rightleftharpoons 2\\text{A}(g)\\), \\([\\text{A}_2] = ${cRem.toFixed(1)}\\,\\text{M}\\).`,
      qAr: `سؤال مقالي لجدول \\(\\text{ICE}\\) والاتزان الغازي (وحدة ${u}): وعاء صلب يحوي ابتدائياً \\(${cInit.toFixed(1)}\\,\\text{M}\\) من \\(\\text{A}_2\\) وعند الاتزان يتبقى \\(${cRem.toFixed(1)}\\,\\text{M}\\).`,
      solEn: `(a) \\(x = ${cInit.toFixed(1)} - ${cRem.toFixed(1)} = 0.4\\,\\text{M}\\). (b) \\([\\text{A}] = 2x = ${cProd.toFixed(1)}\\,\\text{M}\\). (c) \\(K_c = (${cProd.toFixed(1)})^2/${cRem.toFixed(1)} = ${kcVal}\\).`,
      solAr: `(a) \\(x = 0.4\\,\\text{M}\\). (b) \\(${cProd.toFixed(1)}\\,\\text{M}\\). (c) \\(K_c = ${kcVal}\\).`,
      parts: [
        makeSimplePart('(a)', `Determine the reaction progress change \\(x\\) in M.`, `حدد مقدار التغير \\(x\\) بوحدة M.`, 0.4, 2, 'numeric', 'Computes initial minus equilibrium [A2]', 'يطرح التركيز المتزن من الابتدائي', 'Obtains 0.4 M', 'يحصل على 0.4 M'),
        makeSimplePart('(b)', `Find the equilibrium concentration \\([\\text{A}]\\) in M.`, `أوجد تركيز الناتج A عند الاتزان.`, cProd, 2, 'numeric', 'Applies 1:2 stoichiometry [A] = 2x', 'يطبق النسبة 1:2', `Obtains ${cProd} M`, `يحصل على ${cProd} M`),
        makeSimplePart('(c)', `Evaluate the equilibrium constant \\(K_c = [\\text{A}]^2/[\\text{A}_2]\\).`, `احسب ثابت الاتزان \\(K_c\\).`, kcVal, 4, 'numeric', 'Writes mass-action expression [A]^2/[A2]', 'يكتب تعبير قانون فعل الكتلة', `Computes Kc = ${kcVal}`, `يحسب ${kcVal}`),
      ],
    },
    {
      qEn: `Buffer Design & Conjugate Base FRQ (Unit ${u} · ${acEn}): Biochemists prepare an aqueous ${acEn} buffer with \\(\\text{p}K_a = ${pKa.toFixed(1)}\\) at 25°C and adjust the conjugate-base-to-acid ratio \\([\\text{A}^-]/[\\text{HA}] = 10\\).`,
      qAr: `سؤال مقالي لتصميم محلول منظم (وحدة ${u} · ${acAr}): يُحضّر محلول منظم من ${acAr} له \\(\\text{p}K_a = ${pKa.toFixed(1)}\\) عند 25°C بنسبة \\([\\text{A}^-]/[\\text{HA}] = 10\\).`,
      solEn: `(a) \\(\\text{p}K_b = 14.0 - ${pKa.toFixed(1)} = ${pKb.toFixed(1)}\\). (b) \\(\\text{pH} = ${pKa.toFixed(1)} + \\log(10) = ${pHbuf.toFixed(1)}\\). (c) Equal concentrations give \\(\\text{pH} = ${pKa.toFixed(1)}\\).`,
      solAr: `(a) \\(${pKb.toFixed(1)}\\). (b) \\(${pHbuf.toFixed(1)}\\). (c) \\(${pKa.toFixed(1)}\\).`,
      parts: [
        makeSimplePart('(a)', `Calculate \\(\\text{p}K_b\\) for the conjugate base at 25°C.`, `احسب \\(\\text{p}K_b\\) للقاعدة المرافقة عند 25°C.`, pKb, 2, 'numeric', 'Applies pKa + pKb = 14.0', 'يطبق \\(\\text{p}K_a + \\text{p}K_b = 14\\)', `Obtains ${pKb.toFixed(1)}`, `يحصل على ${pKb.toFixed(1)}`),
        makeSimplePart('(b)', `Compute the buffer pH using the Henderson-Hasselbalch equation.`, `احسب pH المحلول المنظم بمعادلة هندرسون-هاسلبالخ.`, pHbuf, 3, 'numeric', 'Substitutes log(10) = 1 into pKa + log([A-]/[HA])', 'يعوض \\(\\log(10)=1\\) في المعادلة', `Obtains pH = ${pHbuf.toFixed(1)}`, `يحصل على ${pHbuf.toFixed(1)}`),
        makeSimplePart('(c)', `State the target pH of an equimolar (1:1) maximum-capacity buffer made from ${acEn}.`, `اذكر pH للمحلول المنظم متساوي التركيز (1:1).`, pKa, 3, 'numeric', 'Recognizes log(1) = 0 -> pH = pKa', 'يدرك أن \\(\\text{pH} = \\text{p}K_a\\) عند 1:1', `Reports ${pKa.toFixed(1)}`, `يسجل ${pKa.toFixed(1)}`),
      ],
    },
    {
      qEn: `Galvanic Cell & Thermodynamics FRQ (Unit ${u} · ${mEn}): A two-electron voltaic cell couples a cathode (\\(E^\\circ_{\\text{red}} = +${eCat.toFixed(2)}\\,\\text{V}\\)) with a ${mEn} anode (\\(E^\\circ_{\\text{red}} = ${eAn.toFixed(2)}\\,\\text{V}\\)) at 298 K (\\(F = 96.5\\,\\text{kC/mol}\\)).`,
      qAr: `سؤال مقالي للخلية الغلفانية والثرموديناميكا (وحدة ${u} · ${mAr}): خلية غلفانية ثنائية الإلكترون تجمع مهبطاً بجهد \\(+${eCat.toFixed(2)}\\,\\text{V}\\) ومصعد ${mAr} بجهد \\(${eAn.toFixed(2)}\\,\\text{V}\\).`,
      solEn: `(a) \\(E^\\circ_{\\text{cell}} = ${eCat.toFixed(2)} - (${eAn.toFixed(2)}) = ${eCell.toFixed(2)}\\,\\text{V}\\). (b) \\(\\Delta G^\\circ = -2(96.5)(${eCell.toFixed(2)}) = ${dGcell}\\,\\text{kJ/mol}\\). (c) At \\(Q = 100\\), \\(E = ${eCell.toFixed(2)} - 0.06 = ${(eCell - 0.06).toFixed(2)}\\,\\text{V}\\).`,
      solAr: `(a) \\(${eCell.toFixed(2)}\\,\\text{V}\\). (b) \\(${dGcell}\\,\\text{kJ/mol}\\). (c) \\(${(eCell - 0.06).toFixed(2)}\\,\\text{V}\\).`,
      parts: [
        makeSimplePart('(a)', `Compute the standard galvanic cell potential \\(E^\\circ_{\\text{cell}}\\) in volts.`, `احسب الجهد القياسي للخلية بالفولت.`, eCell, 2, 'numeric', 'Computes E°cat - E°an', 'يحسب فرق جهد الاختزال', `Obtains ${eCell.toFixed(2)} V`, `يحصل على ${eCell.toFixed(2)} V`),
        makeSimplePart('(b)', `Calculate \\(\\Delta G^\\circ = -nFE^\\circ\\) in kJ/mol for \\(n = 2\\).`, `احسب طاقة غيبس القياسية بوحدة \\(\\text{kJ/mol}\\).`, dGcell, 3, 'numeric', 'Substitutes n=2, F=96.5 kC/mol', 'يعوض \\(n=2\\) و\\(F=96.5\\)', `Obtains ${dGcell} kJ/mol`, `يحصل على ${dGcell}`),
        makeSimplePart('(c)', `Evaluate cell voltage \\(E\\) at \\(Q = 100\\) using \\(E = E^\\circ - (0.060/n)\\log Q\\).`, `احسب الجهد غير القياسي عند \\(Q=100\\) بمعادلة نرنست.`, Number((eCell - 0.06).toFixed(2)), 3, 'numeric', 'Evaluates (0.060/2)*log(100) = 0.06 V', 'يحسب حد نرنست \\(0.06\\,\\text{V}\\)', `Obtains ${(eCell - 0.06).toFixed(2)} V`, `يحصل على ${(eCell - 0.06).toFixed(2)} V`),
      ],
    },
  ];
  const labTags = [
    ['PES & Spectroscopy Bay', 'مختبر مطيافية \\(\\text{PES}\\)'],
    ['Bonding & Lattice Bench', 'مختبر الروابط والشبكة'],
    ['Gas & IMF Chamber', 'غرفة الغازات والقوى'],
    ['Stoichiometry & Titration Hood', 'مختبر المعايرة'],
    ['Kinetics Rate Reactor', 'مفاعل الحركية الكيميائية'],
    ['Calorimetry Thermal Suite', 'جناح المسعر الحراري'],
    ['Equilibrium & \(K_{\text{sp}}\) Manifold', 'مختبر الاتزان والذوبانية'],
    ['Acid-Base Buffer Station', 'محطة المحاليل المنظمة'],
    ['Electrochemistry Voltaic Bench', 'منصة الكيمياء الكهربائية'],
  ];
  const [labEn, labAr] = labTags[u - 1];
  const decorated = frqs.map((f, fi) => ({
    ...f,
    ...makeDistinctFrqStem(u, fi, labEn, labAr, `${domainMap[chId]} task ${fi + 1}`, `مهمة ${fi + 1} في الوحدة ${u}`, f.qEn, f.qAr),
  }));
  return buildUnitFrqs(chId, domainMap[chId], decorated);
}

function main() {
  const pool = [];
  for (let u = 1; u <= 9; u++) {
    const chId = `apchem-u${u}`;
    const qFams = QUANT_TEMPLATES[chId].map((fn, fi) =>
      buildQuantFamily(`quant-${fi + 1}`, 9, (i) => ({ ...fn(i), actorShift: fi, styleShift: u + fi }))
    );
    const cItems = [];
    const cList = CONCEPT_TOPICS[chId];
    for (let ci = 0; ci < cList.length; ci++) {
      const [tEn, tAr, ansEn, ansAr, dist] = cList[ci];
      for (let v = 0; v < 9; v++) {
        const [angEn, angAr] = CONCEPT_ANGLES[(v + ci) % CONCEPT_ANGLES.length];
        const [spEn, spAr] = CHEM_SPECIES[(u * 2 + ci * 3 + v) % CHEM_SPECIES.length];
        const stem = makeDistinctConceptStem('AP Chemistry', u, ci, v, tEn, tAr, spEn, spAr, angEn, angAr);
        cItems.push({
          subskill: `concept-${ci + 1}`,
          qEn: stem.qEn,
          qAr: stem.qAr,
          ansEn,
          ansAr,
          dist,
          solEn: `By College Board AP Chemistry CED principles for ${tEn}: ${ansEn}.`,
          solAr: `وفق منهج كيمياء AP حول ${tAr}: ${ansAr}.`,
          hintsEn: [
            `Focus on the core College Board CED concept of ${tEn}.`,
            'Eliminate choices that confuse intermolecular forces with covalent bonds or swap system/surroundings signs.',
            'Confirm causal direction using Coulombic, thermodynamic, or particulate reasoning.',
          ],
          hintsAr: [
            `ركّز على المبدأ الأساسي حول ${tAr}.`,
            'استبعد الاختيارات التي تخلط بين القوى بين الجزيئية والروابط التساهمية أو تقلب الإشارات.',
            'تحقق من الاتجاه السببي على المستوى الجسيمي.',
          ],
        });
      }
    }
    const unitPool = H.buildApUnitPool({
      domainMap,
      chId,
      mcqQuota: 144,
      quantFamilies: qFams,
      conceptItems: cItems,
      frqSpecs: buildApChemFrqs(chId),
    });
    pool.push(...unitPool);
  }

  H.assertCleanApBank('apchem', pool, 144, 8);
}

main();
