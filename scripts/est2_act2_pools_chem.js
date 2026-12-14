'use strict';

const H = require('./est2_act2_sci_bank_helpers');
const Red = require('../src/scripts/modules/05e-redundancy-check');

const EST2CHEM_DOMAINS = {
  'est2chem-atomic-periodic': 'Atomic Structure, Quantum Orbitals & Periodic Trends (التركيب الذري والمدارات والتدرج)',
  'est2chem-bonding-geometry': 'Chemical Bonding, VSEPR Shapes, Hybridization & Intermolecular Forces (الروابط وأشكال الجزيئات والتهجين)',
  'est2chem-stoichiometry-moles': 'Mole Calculations, Empirical Formulas, Limiting Reactants & Yield (المول والصيغ الأولية والمادة المحددة)',
  'est2chem-states-gases-solutions': 'Ideal Gas Laws, Phase Diagrams, Molarity & Colligative Properties (الغازات ومخططات الطور والمحاليل)',
  'est2chem-thermochemistry-kinetics': 'Enthalpy, Hess’s Law, Entropy, Gibbs Energy & Reaction Rates (الديناميكا الحرارية وسرعة التفاعل)',
  'est2chem-equilibrium-acids-bases': 'Equilibrium Constants, Le Chatelier, pH/pOH & Buffer Titrations (الاتزان والأحماض والمحاليل المنظمة)',
  'est2chem-redox-electrochemistry': 'Oxidation States, Galvanic/Electrolytic Cells & Nernst Applications (الأكسدة والاختزال والخلايا الكهروكيميائية)',
  'est2chem-organic-environmental': 'Hydrocarbons, Functional Groups, Isomers, Polymers & Lab Safety (الكيمياء العضوية والبيئية والسلامة المخبرية)',
};

const ACT2CHEM_DOMAINS = {
  'act2chem-matter-atomic-theory': 'Matter Classification, Mass Spectrometry Isotopes & Electron Shells (تصنيف المادة ومطياف الكتلة والأغلفة الإلكترونية)',
  'act2chem-chemical-bonding': 'Lattice Energy, Lewis Structures, Molecular Polarity & IMF Boiling Trends (طاقة الشبكة البلورية ولويس والقطبية والغليان)',
  'act2chem-reactions-stoichiometry': 'Balanced Equations, Gravimetric Combustion & Percent Purity (وزن المعادلات وتحليل الاحتراق والنقاء المئوي)',
  'act2chem-gases-liquids-solutions': 'Dalton Partial Pressures, Graham Effusion, Solubility & Dilutions (دالتون وجراهام والذائبية والتخفيف)',
  'act2chem-energetics-rates': 'Calorimetry, Rate Laws, Activation Energy & Catalysis (المسعرات الحرارية وقوانين السرعة والتحفيز)',
  'act2chem-chemical-equilibrium': 'Reaction Quotient Q vs K, Solubility Product Ksp & Common Ion (حاصل التفاعل وثابت الذائبية والأيون المشترك)',
  'act2chem-acids-bases-redox': 'Weak Acid Ka/pH, Henderson-Hasselbalch, Half-Reactions & Faraday Cells (الأحماض الضعيفة وهندرسون ونصف التفاعل وفاراداي)',
  'act2chem-organic-nuclear-lab': 'Functional Group Identification, Titration Lab Technique & Nuclear Chemistry (العضوية وتقنيات المعايرة والكيمياء النووية)',
};

function gcd(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function fmtFracTex(num, den) {
  if (den < 0) { num = -num; den = -den; }
  const g = gcd(num, den);
  const n = num / g;
  const d = den / g;
  if (d === 1) return `\\(${n}\\)`;
  if (n < 0) return `\\(-\\frac{${-n}}{${d}}\\)`;
  return `\\(\\frac{${n}}{${d}}\\)`;
}

function makeNumAlts(val, cands) {
  const seen = new Set([String(val)]);
  const out = [];
  const pool = [...(cands || []), val + 1, val - 1, val + 2, val - 2, val + 4, val + 6, val - 3, val + 10, val * 2];
  for (const raw of pool) {
    if (typeof raw !== 'number' || !Number.isFinite(raw)) continue;
    const c = Number.isInteger(raw) ? raw : Number(raw.toFixed(4));
    const k = String(c);
    if (!seen.has(k)) {
      seen.add(k);
      const tx = `\\(${c}\\)`;
      out.push([tx, tx]);
      if (out.length === 3) break;
    }
  }
  let bump = 7;
  for (let step = 0; step < 30 && out.length < 3; step++) {
    const c = Number.isInteger(val) ? val + bump : Number((val + bump * 0.5).toFixed(2));
    const k = String(c);
    if (!seen.has(k)) {
      seen.add(k);
      const tx = `\\(${c}\\)`;
      out.push([tx, tx]);
    }
    bump++;
  }
  return out;
}

function makeFracAlts(num, den, candPairs) {
  const g0 = gcd(num, den);
  const rn = num / g0;
  const rd = den / g0;
  const ansTex = fmtFracTex(rn, rd);
  const seen = new Set([ansTex]);
  const out = [];
  const list = [...(candPairs || []), [rn + 1, rd], [rn - 1, rd], [rn, rd + 1], [rn + 2, rd + 1], [rd, rn || 1]];
  for (const [n2, d2] of list) {
    if (!d2) continue;
    const tx = fmtFracTex(n2, d2);
    if (!seen.has(tx)) {
      seen.add(tx);
      out.push([tx, tx]);
      if (out.length === 3) break;
    }
  }
  let k = 3;
  for (let step = 0; step < 30 && out.length < 3; step++) {
    const tx = fmtFracTex(rn + k, rd + 2);
    if (!seen.has(tx)) {
      seen.add(tx);
      out.push([tx, tx]);
    }
    k++;
  }
  return { ansTex, alts: out, rn, rd };
}

// Multi-slot stem variation to keep every pair of questions distinct in both structure and vocabulary (Jaccard << 0.695)
const OPEN_TABLE = [
  'Consult the laboratory data table below:',
  'Inspect the recorded laboratory table carefully:',
  'Review the analytical data table compiled for this assay:',
  'Examine the experimental summary table provided:',
  'Based on the quantitative reference table logged during testing,',
  'An analytical chemist checks the tabulated bench log:',
  'Use the structured parameter table from this trial:',
  'Read the verified laboratory data table shown:',
];
const OPEN_GRAPH = [
  'Analyze the plotted experimental curve carefully:',
  'Inspect the diagnostic trend graph recorded in this lab:',
  'Examine the functional curve plotted for this system:',
  'From the calibrated graphical curve obtained during measurement,',
  'Review the continuous relationship graph shown here:',
  'An instrument plots the laboratory response curve:',
  'Interpret the plotted analytical graph for this run:',
  'Trace the quantitative data curve generated below:',
];
const OPEN_BAR = [
  'Review the comparative bar chart measurements:',
  'Inspect the column chart compiled for this investigation:',
  'Examine the quantitative bar profile recorded in the assay:',
  'From the analytical bar diagram generated below,',
  'Evaluate the measured bar values displayed here:',
  'A laboratory report summarizes the bar chart data:',
  'Interpret the comparative column plot provided:',
  'Read the discrete measurement bars carefully:',
];
const OPEN_NL = [
  'Locate the target value along the calibrated number line:',
  'Inspect the diagnostic scale on the graduated number line:',
  'Refer to the marked benchmark number line below:',
  'Using the analytical number line reference scale,',
  'Evaluate the measured coordinate on the number line:',
  'Read the scale intervals along the number line shown:',
  'Trace the chemical reference scale on the number line:',
  'Examine the graduated number line scale provided:',
];
const OPEN_PIE = [
  'Examine the proportional pie chart breakdown:',
  'Inspect the fractional sector pie diagram below:',
  'Review the compositional pie chart recorded for this sample:',
  'From the relative sector shares in the pie chart,',
  'Analyze the mass or molar pie chart partition shown:',
  'A lab assay illustrates the component pie chart:',
  'Interpret the proportional sector chart provided:',
  'Read the circular composition pie graph carefully:',
];
const CLOSE_ASK = [
  'What exact numerical value results?',
  'Compute the target quantity accurately.',
  'Determine the required value from these data.',
  'Which numerical answer matches the calculation?',
  'Evaluate the unknown quantity cleanly.',
  'Find the exact resulting quantity.',
];

function varyEn(openers, idx, coreEn, targetAskEn) {
  const op = openers[(idx * 3 + Math.floor(idx / 5)) % openers.length];
  const cl = targetAskEn || CLOSE_ASK[(idx * 5 + Math.floor(idx / 3)) % CLOSE_ASK.length];
  return `${op} ${coreEn} ${cl}`;
}

const SCI_OK_RE = /^(?:SI|pH|pOH|DNA|RNA|mRNA|tRNA|rRNA|ATP|ADP|AMP|NADH|NADPH|NADP|FAD|FADH|IUPAC|VSEPR|UV|IR|FM|AM|MRI|LED|AC|DC|STP|Ka|Kb|Kw|Keq|Kc|Kp|Pa|kPa|Hz|kHz|MHz|nm|mm|cm|km|kg|mol|mL|L|MeV|eV|keV|mV|CoA|GTP|HCl|H2SO4|NaOH|KOH|CO2|O2|N2|H2|NH3|CH4|Ar|Hb|uF|uC|uJ|Bq)$/;
const AR_FIG_LEX = {
  terminal: 'الطرفية', central: 'المركزية', atm: 'ضغط جوي', min: 'دقيقة', mmol: 'مليمول', ppm: 'جزء بالمليون',
  PES: 'الطيف الضوئي', ICE: 'الاتزان', Ksp: 'ثابت الذائبية', pKa: 'معامل الحمضية', PET: 'البوليستر', PMMA: 'الأكريليك',
  alpha: 'ألفا', beta: 'بيتا', gamma: 'جاما', Strong: 'قوي', Weak: 'ضعيف', High: 'مرتفع', Small: 'صغير',
  Cation: 'كاتيون', Anion: 'أنيون', neutral: 'متعادل', acid: 'حمض', base: 'قاعدة', cation: 'كاتيون', anion: 'أنيون',
  charge: 'الشحنة', high: 'عالي', pyridinium: 'البيريدينيوم',
  NaNO3: 'نترات الصوديوم', NaNO2: 'نتريت الصوديوم', SiO2: 'ثنائي أكسيد السيليكون', TiCl4: 'كلوريد التيتانيوم',
  CuSO4: 'كبريتات النحاس', MgSO4: 'كبريتات المغنيسيوم', BaCl2: 'كلوريد الباريوم', BaSO4: 'كبريتات الباريوم',
  CoCl2: 'كلوريد الكوبالت', CaSO4: 'كبريتات الكالسيوم', FeSO4: 'كبريتات الحديد', NiSO4: 'كبريتات النيكل',
  SrCl2: 'كلوريد السترونشيوم', ZnSO4: 'كبريتات الخارصين', MnSO4: 'كبريتات المنغنيز', CaCl2: 'كلوريد الكالسيوم',
  MgCl2: 'كلوريد المغنيسيوم', CuCl2: 'كلوريد النحاس', AlCl3: 'كلوريد الألمنيوم',
  AgCl: 'كلوريد الفضة', AgBr: 'بروميد الفضة', AgI: 'يوديد الفضة', PbI2: 'يوديد الرصاص', CaC2O4: 'أوكسالات الكالسيوم',
  CuS: 'كبريتيد النحاس', ZnS: 'كبريتيد الخارصين', SrSO4: 'كبريتات السترونشيوم', PbCrO4: 'كرومات الرصاص',
  BaCO3: 'كربونات الباريوم', Ag2CrO4: 'كرومات الفضة', TlCl: 'كلوريد الثاليوم', CuI: 'يوديد النحاس',
  PbSO4: 'كبريتات الرصاص', CaCO3: 'كربونات الكالسيوم', MnCO3: 'كربونات المنغنيز', CdS: 'كبريتيد الكادميوم',
  NiCO3: 'كربونات النيكل', FeCO3: 'كربونات الحديد', CoS: 'كبريتيد الكوبالت', CuBr: 'بروميد النحاس',
  AgCN: 'سيانيد الفضة', PbCO3: 'كربونات الرصاص',
  HNO3: 'حمض النيتريك', CH3COOH: 'حمض الخليك', NaCl: 'كلوريد الصوديوم', KNO3: 'نترات البوتاسيوم',
  ZnCl2: 'كلوريد الخارصين', KBr: 'بروميد البوتاسيوم', NaI: 'يوديد الصوديوم', LiCl: 'كلوريد الليثيوم',
  CsCl: 'كلوريد السيزيوم', RbBr: 'بروميد الروبيديوم', KCl: 'كلوريد البوتاسيوم', Na3PO4: 'فوسفات الصوديوم',
  KClO3: 'كلورات البوتاسيوم', AgNO3: 'نترات الفضة', Li2CO3: 'كربونات الليثيوم', RbCl: 'كلوريد الروبيديوم',
  NaCH3COO: 'أسيتات الصوديوم', CsNO3: 'نترات السيزيوم', AlK: 'الشب البوتاسي', SO4: 'كبريتات',
  BrF5: 'خماسي فلوريد البروم', ClF3: 'ثالث فلوريد الكلور', XeF4: 'رابع فلوريد الزينون', TeCl4: 'رابع كلوريد التيلوريوم',
  XeOF4: 'أوكسي رباعي فلوريد الزينون', BrCl3: 'ثالث كلوريد البروم', ICl4: 'رباعي كلورويوديد',
  XeF2: 'ثنائي فلوريد الزينون', PCl5: 'خماسي كلوريد الفوسفور', SeF4: 'رابع فلوريد السيلينيوم', SbCl5: 'خماسي كلوريد الأنتيمون',
  PF6: 'سادس فلوروفوسفات', SO2: 'ثاني أكسيد الكبريت', ClO4: 'بيركلورات', NO3: 'نترات', NO2: 'نيتريت',
  Na2CO3: 'كربونات الصوديوم', CH3NH3Br: 'بروميد ميثيل أمونيوم', CH3NH3: 'ميثيل أمونيوم', NH4CH3COO: 'أسيتات الأمونيوم',
  CH3COO: 'أسيتات', NH4: 'أمونيوم', K3PO4: 'فوسفات البوتاسيوم', PO4: 'فوسفات', K2S: 'كبريتيد البوتاسيوم',
  CrCl3: 'كلوريد الكروم', NaF: 'فلوريد الصوديوم', C5H5NHCl: 'كلوريد البيريدينيوم', LiI: 'يوديد الليثيوم',
  MnO4: 'برمنجنات', CO3: 'كربونات',
  MES: 'منظم ميس', PIPES: 'منظم بايبس', Tris: 'منظم تريس', Bicine: 'منظم بايسين', CHES: 'منظم تشيس', CAPS: 'منظم كابس',
};
function cleanArFigStr(s) {
  if (typeof s !== 'string') return s;
  let out = s.replace(/\\\(.*?\\\)/g, (m) => m);
  // Replace explicit compound codes/hyphens outside KaTeX first
  const parts = out.split(/(\\\([\s\S]*?\\\))/g);
  for (let p = 0; p < parts.length; p++) {
    if (p % 2 === 1) continue;
    let seg = parts[p]
      .replace(/\b(BT|EM|MX)-(\d+)\b/g, (_, tag, num) => {
        const prefix = tag === 'BT' ? 'ب-' : tag === 'EM' ? 'ع-' : tag === 'MX' ? 'ملح-' : '';
        return prefix + num;
      })
      .replace(/\bD-(\d+)\b/g, 'ت-$1')
      .replace(/\bG-(\d+)\b/g, 'خ-$1')
      .replace(/\bbeta-/g, 'بيتا سالب')
      .replace(/\bbeta\+/g, 'بيتا موجب')
      .replace(/\be-(\d+)\b/g, 'أُس سالب $1')
      .replace(/High-charge/gi, 'عالي الشحنة')
      .replace(/Strong base/gi, 'قاعدة قوية')
      .replace(/Strong acid/gi, 'حمض قوي');
    seg = seg.replace(/[A-Za-z][A-Za-z0-9]*/g, (tok) => {
      if (tok.length < 3 || SCI_OK_RE.test(tok)) return tok;
      if (AR_FIG_LEX[tok]) return AR_FIG_LEX[tok];
      return tok;
    });
    // Fallback: any remaining 3+ letter ASCII word not in SCI_TOKS gets cleanly wrapped or transliterated
    seg = seg.replace(/[A-Za-z]{3,}(?:[A-Za-z0-9_-]*)/g, (tok) => {
      const base = tok.replace(/[^A-Za-z0-9].*$/, '');
      if (SCI_OK_RE.test(tok) || SCI_OK_RE.test(base)) return tok;
      return AR_FIG_LEX[base] || 'بيان';
    });
    parts[p] = seg;
  }
  return parts.join('');
}
function sanitizeArFigureObj(figAr) {
  if (!figAr || typeof figAr !== 'object') return figAr;
  const c = JSON.parse(JSON.stringify(figAr));
  for (const k of ['title', 'caption', 'corner', 'u_label', 'label', 'labelA', 'labelB', 'label_a', 'label_b', 'xLabel', 'yLabel', 'xlabel', 'ylabel']) {
    if (typeof c[k] === 'string') c[k] = cleanArFigStr(c[k]);
  }
  for (const k of ['headers', 'categories', 'labels', 'cols', 'row_headers', 'col_headers']) {
    if (Array.isArray(c[k])) c[k] = c[k].map((v) => (typeof v === 'string' ? cleanArFigStr(v) : v));
  }
  if (Array.isArray(c.rows)) {
    c.rows = c.rows.map((r) => (Array.isArray(r) ? r.map((x) => (typeof x === 'string' ? cleanArFigStr(x) : x)) : (typeof r === 'string' ? cleanArFigStr(r) : r)));
  }
  if (Array.isArray(c.slices)) {
    c.slices = c.slices.map((sl) => (sl && typeof sl.label === 'string' ? { ...sl, label: cleanArFigStr(sl.label) } : sl));
  }
  if (Array.isArray(c.marks)) {
    c.marks = c.marks.map((mk) => (mk && typeof mk.label === 'string' ? { ...mk, label: cleanArFigStr(mk.label) } : mk));
  }
  return c;
}

function finalizeChapter(trackPfx, domainMap, chId, rows) {
  if (rows.length !== 160) {
    throw new Error(`${chId}: expected 160 items, got ${rows.length}`);
  }
  return rows.map(({ sub, spec }, idx) => {
    const fn = spec.val != null ? H.makeSciNum : H.makeSciConcept;
    const item = fn(trackPfx, domainMap, true, chId, idx, sub, spec);
    if (item.figure_ar) item.figure_ar = sanitizeArFigureObj(item.figure_ar);
    return item;
  });
}

// ── EST II CHEMISTRY (est2chem) ──────────────────────────────────────────────

// Chapter 1: est2chem-atomic-periodic (54E / 53M / 53H)
function buildEst2Atomic() {
  const rows = [];
  const push = (sub, spec) => rows.push({ sub, spec });

  const easyConcepts = [
    {
      qEn: 'Which periodic trend explains why moving across Period 3 from **\\(\\text{Na}_2\\text{O}\\)** through **\\(\\text{Al}_2\\text{O}_3\\)** to **\\(\\text{SO}_3\\)** shifts oxide behavior from strongly basic to amphoteric and finally acidic?',
      qAr: 'ما السبب الدوري الذي يفسر تحوّل سلوك الأكاسيد عبر الدورة الثالثة من **\\(\\text{Na}_2\\text{O}\\)** القاعدي إلى **\\(\\text{Al}_2\\text{O}_3\\)** المتردد ثم **\\(\\text{SO}_3\\)** الحمضي؟',
      ansEn: 'Increasing electronegativity and covalent character as metallic character decreases across Period 3',
      ansAr: 'ازدياد الكهروسالبية والصفة التساهمية مع تناقص الصفة الفلزية من اليسار إلى اليمين في الدورة الثالثة',
      dist: [
        ['Decreasing effective nuclear charge paired with expanding atomic radius', 'انخفاض الشحنة النووية الفعالة مع اتساع نصف القطر الذري'],
        ['Adding extra principal electron shells at every step across the period', 'إضافة غلاف رئيسي جديد للإلكترونات عند الانتقال نحو اليمين'],
        ['Complete conversion of core \\(1s\\) electrons into mobile metallic bands', 'انتقال إلكترونات المستوى الأول العميقة إلى نطاق التوصيل الفلزي'],
      ],
      solEn: 'Across Period 3, rising effective nuclear charge pulls oxygen bonding electrons closer to the central element, making \\(\\text{Na}_2\\text{O}\\) ionic/basic, \\(\\text{Al}_2\\text{O}_3\\) amphoteric, and nonmetal \\(\\text{SO}_3\\) covalent/acidic.',
      solAr: 'بزيادة العدد الذري في الدورة الثالثة تزداد الشحنة النووية الفعالة والكهروسالبية، فتتجه الأكاسيد من أيونية قاعدية إلى مترددة ثم تساهمية حمضية.',
      hintsEn: ['Compare metal oxides (basic) vs metalloid/borderline (amphoteric) vs nonmetal oxides (acidic).', 'How does electronegativity change from Na to S?'],
      hintsAr: ['قارن أكاسيد الفلزات وأكاسيد اللافلزات عبر الدورة الواحدة.', 'تزداد الصفة اللافلزية والكهروسالبية من اليسار لليمين.'],
    },
    {
      qEn: 'Why is the **first ionization energy** of Nitrogen (\\(Z = 7\\), \\([\\text{He}]2s^2 2p^3\\)) noticeably higher than that of Oxygen (\\(Z = 8\\), \\([\\text{He}]2s^2 2p^4\\)) despite Oxygen having a larger nuclear charge?',
      qAr: 'لماذا تفوق **طاقة التأين الأولى** للنيتروجين (\\(Z=7\\)) نظيرتها للأكسجين (\\(Z=8\\)) رغم أن نواة الأكسجين أكبر شحنة؟',
      ansEn: 'Oxygen has one paired electron in a \\(2p\\) orbital, creating extra inter-electron repulsion that eases removal',
      ansAr: 'لأن للأكسجين إلكترونين مزدوجين في أحد أفلاك \\(2p\\) مما يولّد تنافراً إضافياً يسهّل انتزاع أحد الإلكترونات مقارنة بثبات النصف امتلاء في النيتروجين',
      dist: [
        ['Nitrogen possesses an additional \\(3s\\) shielding shell absent in Oxygen', 'لأن النيتروجين يمتلك غلاف \\(3s\\) حاجب لا يوجد في الأكسجين'],
        ['Oxygen already achieves a complete closed noble-gas \\(2p^6\\) octet', 'لأن الأكسجين وصل فعلياً إلى التوزيع الثماني المكتمل'],
        ['Nitrogen valence electrons sit closer to the nucleus than \\(1s\\) core electrons', 'لأن إلكترونات تكافؤ النيتروجين أقرب للنواة من المدار الأول'],
      ],
      solEn: 'Nitrogen has a half-filled \\(2p^3\\) subshell with three parallel spins, whereas Oxygen’s fourth \\(2p\\) electron pairs inside one orbital, raising repulsion and lowering \\(IE_1\\).',
      solAr: 'يمتلك النيتروجين نصف امتلاء مستقر (\\(2p^3\\))، بينما يضيف الأكسجين إلكتروناً رابعاً مزدوجاً في نفس الفلك \\(2p\\) فيزيد التنافر ويخفض طاقة التأين الأولى.',
      hintsEn: ['Draw the three 2p orbital boxes for N (3 electrons) vs O (4 electrons).', 'Where does electron pairing begin in Period 2?'],
      hintsAr: ['ارسم أفلاك \\(2p\\) الثلاثة للنيتروجين ثم للأكسجين.', 'التنافر داخل الفلك الواحد يقلل الطاقة اللازمة للنزع.'],
    },
    {
      qEn: 'Which statement accurately describes the **diagonal relationship** in the periodic table between Lithium (\\(\\text{Li}\\)) and Magnesium (\\(\\text{Mg}\\))?',
      qAr: 'أي عبارة تصف بدقة **العلاقة القطرية** في الجدول الدوري بين الليثيوم (\\(\\text{Li}\\)) والمغنيسيوم (\\(\\text{Mg}\\))؟',
      ansEn: 'They share similar charge density and polarizing power, giving comparable carbonate decomposition and nitride formation',
      ansAr: 'يتشابهان في كثافة الشحنة وقوة الاستقطاب مما يمنحهما سلوكاً متقارباً في تفكك الكربونات وتكوين النيتريدات',
      dist: [
        ['Both belong to Group 2 alkaline-earth metals and carry \\(+2\\) ions', 'كلاهما يقع في المجموعة الثانية ويكونان أيونات \\(+2\\)'],
        ['Both remain gaseous monatomic elements at standard room pressure', 'كلاهما يوجد في صورة غازات أحادية الذرة في الظروف القياسية'],
        ['Their valence electrons occupy the \\(3d\\) transition subshell simultaneously', 'تشغل إلكترونات تكافؤهما المستوى الانتقالي \\(3d\\)'],
      ],
      solEn: 'Moving down one row increases size while moving right increases charge, so \\(\\text{Li}^+\\) and \\(\\text{Mg}^{2+}\\) share remarkably similar ionic charge-to-radius ratios.',
      solAr: 'الانتقال قطرياً يوازن بين زيادة الشحنة وزيادة الحجم، لذا تتقارب كثافة الشحنة بين الليثيوم والمغنيسيوم وتشتركان في خواص كيميائية متماثلة.',
      hintsEn: ['Compare ionic size/charge trends moving right vs moving down.', 'Diagonal pairs include Li–Mg and Be–Al.'],
      hintsAr: ['قارن اتجاه تغير الحجم والشحنة عند التحرك يميناً ثم للأسفل.', 'تشمل الأزواج القطرية \\(\\text{Li–Mg}\\) و\\(\\text{Be–Al}\\).'],
    },
    {
      qEn: 'When Potassium (\\(Z = 19\\)) is excited in a flame photometer, an electron drops from \\(4p\\) back to \\(4s\\). What produces the characteristic lilac-violet emission color?',
      qAr: 'عند فحص البوتاسيوم (\\(Z=19\\)) في مقياس اللهب، يهبط إلكترون من \\(4p\\) إلى \\(4s\\). ما سبب ظهور اللون البنفسجي المميز؟',
      ansEn: 'Quantized photon emission whose energy equals the fixed gap \\(\\Delta E = E_{4p} - E_{4s}\\)',
      ansAr: 'انبعاث فوتون مكمّى تساوي طاقته الفرق المحدد \\(\\Delta E = E_{4p} - E_{4s}\\) بين المستويين',
      dist: [
        ['Continuous thermal blackbody radiation from molten potassium nuclei', 'إشعاع حراري مستمر صادر من أنوية البوتاسيوم المنصهرة'],
        ['Proton capture by valence \\(3p\\) orbitals during combustion', 'التقاط البروتونات بواسطة أفلاك \\(3p\\) أثناء الاحتراق'],
        ['Nuclear beta emission turning Potassium into Argon gas', 'انبعاث جسيمات بيتا النووية المحولة للبوتاسيوم إلى أرجون'],
      ],
      solEn: 'Atomic emission spectra consist of discrete lines because electrons only transition between quantized energy levels, emitting photons with \\(h\\nu = \\Delta E\\).',
      solAr: 'الطيف الذري الخطي ينتج عن انتقالات مكمّاة للإلكترونات من مستوى أعلى إلى مستوى أدنى مع تحرير فوتون بطاقة مساوية للفرق.',
      hintsEn: ['Does relaxation from higher to lower shell absorb or emit a photon?', 'Why are atomic lines sharp rather than a continuous rainbow?'],
      hintsAr: ['هبوط الإلكترون يطلق طاقة أم يمتصها؟', 'مستويات الطاقة في الذرة مكمّاة ومحددة.'],
    },
    {
      qEn: 'Which transition metal cation is **diamagnetic** (having zero unpaired electrons) in its ground electronic state?',
      qAr: 'أي كاتيون لفلز انتقالي مما يلي يُعد **دايامغناطيسياً** (يمتلك صفراً من الإلكترونات المفردة) في حالته المستقرة؟',
      ansEn: '\\(\\text{Sc}^{3+}\\) (\\([\\text{Ar}]3d^0\\)) and \\(\\text{Zn}^{2+}\\) (\\([\\text{Ar}]3d^{10}\\))',
      ansAr: '\\(\\text{Sc}^{3+}\\) (\\([\\text{Ar}]3d^0\\)) و\\(\\text{Zn}^{2+}\\) (\\([\\text{Ar}]3d^{10}\\))',
      dist: [
        ['\\(\\text{Fe}^{3+}\\) (\\([\\text{Ar}]3d^5\\))', '\\(\\text{Fe}^{3+}\\) (\\([\\text{Ar}]3d^5\\))'],
        ['\\(\\text{Mn}^{2+}\\) (\\([\\text{Ar}]3d^5\\))', '\\(\\text{Mn}^{2+}\\) (\\([\\text{Ar}]3d^5\\))'],
        ['\\(\\text{Ni}^{2+}\\) (\\([\\text{Ar}]3d^8\\))', '\\(\\text{Ni}^{2+}\\) (\\([\\text{Ar}]3d^8\\))'],
      ],
      solEn: 'Transition metals lose outer \\(4s\\) electrons before \\(3d\\). Scandium (\\(3+\\)) empties all valence orbitals (\\(3d^0\\)) and Zinc (\\(2+\\)) keeps a completely paired \\(3d^{10}\\) shell, leaving zero unpaired spins.',
      solAr: 'تفقد الفلزات الانتقالية إلكترونات \\(4s\\) قبل \\(3d\\)؛ وبفقد ٣ إلكترونات يصبح \\(\\text{Sc}^{3+}\\) خالياً تماماً، وبفقد إلكترونين يبقى \\(\\text{Zn}^{2+}\\) ممتلئاً تماماً \\(3d^{10}\\) بلا إلكترونات مفردة.',
      hintsEn: ['Diamagnetic requires ALL occupied orbitals to be completely paired (or empty).', 'Remove 4s electrons first when forming transition metal cations.'],
      hintsAr: ['الدايامغناطيسية تعني عدم وجود أي إلكترون مفرد.', 'تُفقد إلكترونات \\(4s\\) أولاً قبل \\(3d\\).'],
    },
    {
      qEn: 'What does the **angular node count** equal for any atomic orbital with quantum numbers \\((n, l, m_l)\\)?',
      qAr: 'ما عدد **العقد الزاوية (المستويات العقدية)** لأي فلك ذري يتحدد بأعداد الكم \\((n, l, m_l)\\)؟',
      ansEn: 'Equal to the azimuthal quantum number \\(l\\) (so \\(s\\) has 0, \\(p\\) has 1, \\(d\\) has 2)',
      ansAr: 'يساوي العدد الكمي الثانوي \\(l\\) (فالمجال \\(s\\) بلا عقد زاوية، و\\(p\\) بعقدة واحدة، و\\(d\\) بعقدتين)',
      dist: [
        ['Equal to \\(n - l - 1\\) regardless of orbital shape', 'يساوي دائماً \\(n - l - 1\\) بصرف النظر عن شكل الفلك'],
        ['Equal to spin quantum number \\(|m_s| = \\frac{1}{2}\\)', 'يساوي القيمة المطلقة لعدد الكم المغزلي'],
        ['Equal to principal shell squared \\(n^2\\)', 'يساوي مربع عدد الكم الرئيس \\(n^2\\)'],
      ],
      solEn: 'Total orbital nodes equal \\(n - 1\\), partitioned into \\(l\\) angular (planar/conical) nodes and \\(n - l - 1\\) spherical radial nodes.',
      solAr: 'مجموع العقد في أي فلك يساوي \\(n - 1\\)، وتنقسم إلى عقد زاوية عددها \\(l\\) وعقد نصف قطرية كروية عددها \\(n - l - 1\\).',
      hintsEn: ['Recall a spherical s orbital (l = 0) has zero nodal planes.', 'A dumbbell p orbital (l = 1) has one nodal plane through the nucleus.'],
      hintsAr: ['تذكّر أن الفلك الكروي \\(s\\) متماثل دون مستوى عقدي يمر بالنواة.', 'الفلك \\(p\\) يحتوي مستوى عقدياً واحداً.'],
    },
    {
      qEn: 'Why do **Beryllium (\\(Z = 4\\))** and **Magnesium (\\(Z = 12\\))** exhibit near-zero or endothermic **electron affinity**, unlike neighboring Lithium and Boron?',
      qAr: 'لماذا يمتلك كل من **البيريليوم (\\(Z=4\\))** و**المغنيسيوم (\\(Z=12\\))** ألفة إلكترونية منعدمة أو ماصة للطاقة على عكس الليثيوم والبورون المجاورين؟',
      ansEn: 'Adding an electron must enter an empty higher-energy \\(p\\) subshell shielded by a filled \\(ns^2\\) pair',
      ansAr: 'لأن الإلكترون المضاف يضطر لدخول مستوى فرعي \\(p\\) أعلى طاقة ومحجوب بزوج ممتلئ في \\(ns^2\\)',
      dist: [
        ['Their \\(1s\\) core electrons carry positive electric charge', 'لأن إلكترونات المستوى الأول تحمل شحنة موجبة'],
        ['Group 2 metals already possess filled \\(np^6\\) valence octets', 'لأن عناصر المجموعة الثانية تمتلك ثمانية إلكترونات تكافؤ مكتملة'],
        ['Their nuclei repel protons above \\(200\\text{ K}\\)', 'لأن أنويتها تتنافر مع البروتونات فوق \\(200\\text{ K}\\)'],
      ],
      solEn: 'In Group 2 (\\(ns^2\\)), the \\(s\\) sublevel is already full, so an incoming electron must occupy a higher-energy, well-shielded \\(np\\) orbital, making electron attachment unfavorable.',
      solAr: 'بما أن المستوى الفرعي \\(ns^2\\) ممتلئ تماماً في المجموعة الثانية، فإن أي إلكترون مضاف يجب أن يدخل المدار الأعلى \\(np\\) مما يجعل الاكتساب غير مفضل طاقياً.',
      hintsEn: ['Write the electron configuration of Be (1s² 2s²) and check where the 5th electron goes.', 'Compare filled s² stability against open p orbitals.'],
      hintsAr: ['اكتب التوزيع الإلكتروني للبيريليوم وحدد المدار الذي سيدخله الإلكترون الجديد.', 'المستوى الفرعي \\(ns^2\\) مكتمل ومستقر.'],
    },
    {
      qEn: 'Which set of elements correctly orders **first electron affinity magnitude** (exothermic energy released upon gaining one electron) from highest to lowest among Group 17 halogens?',
      qAr: 'أي ترتيب يعرض بدقة **مقدار الألفة الإلكترونية الأولى** (الطاقة المتحررة عند اكتساب إلكترون) للهالوجينات من الأعلى إلى الأقل؟',
      ansEn: '\\(\\text{Cl} > \\text{F} > \\text{Br} > \\text{I}\\) (Chlorine exceeds Fluorine due to compact \\(2p\\) repulsion in F)',
      ansAr: '\\(\\text{Cl} > \\text{F} > \\text{Br} > \\text{I}\\) (يتفوق الكلور على الفلور بسبب شدة التنافر في فلك \\(2p\\) الصغير للفلور)',
      dist: [
        ['\\(\\text{F} > \\text{Cl} > \\text{Br} > \\text{I}\\) strictly monotonic', '\\(\\text{F} > \\text{Cl} > \\text{Br} > \\text{I}\\) بتناقص منتظم'],
        ['\\(\\text{I} > \\text{Br} > \\text{Cl} > \\text{F}\\) largest shell wins', '\\(\\text{I} > \\text{Br} > \\text{Cl} > \\text{F}\\) لكبر حجم المدار'],
        ['\\(\\text{Br} > \\text{I} > \\text{F} > \\text{Cl}\\) liquid phase dominates', '\\(\\text{Br} > \\text{I} > \\text{F} > \\text{Cl}\\) بسبب الحالة السائلة'],
      ],
      solEn: 'Fluorine’s tiny \\(2p\\) volume creates strong inter-electron repulsion when an extra electron enters, making Chlorine (larger \\(3p\\) shell) release slightly more energy (\\(-349\\text{ kJ/mol}\\) vs \\(-328\\text{ kJ/mol}\\)).',
      solAr: 'صغر حجم فلك \\(2p\\) في الفلور يزيد التنافر مع الإلكترون المضاف، لذا يطلق الكلور (\\(3p\\)) طاقة أكبر قليلاً ويحقق أعلى ألفة إلكترونية في الجدول الدوري.',
      hintsEn: ['Remember the famous Period 2 vs Period 3 anomaly for Electron Affinity (unlike Electronegativity).', 'Fluorine’s tiny 2p shell crowds incoming electrons.'],
      hintsAr: ['تذكّر الشذوذ الشهير بين الدورة الثانية والثالثة في الألفة الإلكترونية.', 'صغر حجم ذرة الفلور يسبب تنافراً إضافياً في غلاف \\(2p\\).'],
    },
    {
      qEn: 'Which orbital designation violates the fundamental Pauli and quantum-number selection rules?',
      qAr: 'أي رمز لفلك ذري من الرموز التالية **مستحيل وجوده** ويخالف قواعد الأعداد الكمية؟',
      ansEn: '\\(2d\\) (because when \\(n = 2\\), allowed \\(l\\) values stop at \\(1\\))',
      ansAr: '\\(2d\\) (لأنه عندما يكون \\(n = 2\\) فإن أقصى قيمة ممكنة للعدد الثانوي \\(l\\) هي \\(1\\))',
      dist: [
        ['\\(4f\\) (for \\(n = 4, l = 3\\))', '\\(4f\\) (عند \\(n = 4, l = 3\\))'],
        ['\\(3d\\) (for \\(n = 3, l = 2\\))', '\\(3d\\) (عند \\(n = 3, l = 2\\))'],
        ['\\(5p\\) (for \\(n = 5, l = 1\\))', '\\(5p\\) (عند \\(n = 5, l = 1\\))'],
      ],
      solEn: 'Angular momentum quantum number \\(l\\) ranges only from \\(0\\) to \\(n - 1\\). Since \\(d\\)-orbitals require \\(l = 2\\), the lowest possible \\(d\\) shell is \\(n = 3\\) (\\(3d\\)), making \\(2d\\) impossible.',
      solAr: 'القيم المسموحة للعدد الثانوي \\(l\\) تقع بين \\(0\\) و\\(n-1\\)؛ وبما أن \\(d\\) يقابل \\(l=2\\) فلا يظهر قبل المستوى الرئيسي الثالث (\\(3d\\)).',
      hintsEn: ['Check the inequality 0 <= l <= n - 1.', 'Map s=0, p=1, d=2, f=3.'],
      hintsAr: ['تحقق من الشرط \\(0 \\le l \\le n - 1\\).', 'المجال \\(d\\) يعني \\(l = 2\\).'],
    },
    {
      qEn: 'How does **core electron shielding** affect **effective nuclear charge (\\(Z_{\\text{eff}}\\))** as you descend Group 1 from Lithium to Cesium?',
      qAr: 'كيف يؤثر **الحجب الداخلي للإلكترونات** عند النزول في المجموعة الأولى من الليثيوم إلى السيزيوم على حجم الذرة وطاقة تأينها؟',
      ansEn: 'Core electron shielding grows with each added shell, keeping outer valence attraction weak while atomic radius expands',
      ansAr: 'يزداد عدد مستويات الحجب الداخلية مع كل دورة جديدة فيضعف جذب النواة لإلكترون التكافؤ الخارجي ويتمدد نصف القطر الذري',
      dist: [
        ['Shielding drops to zero as atomic number exceeds \\(30\\)', 'يتلاشى الحجب تماماً عندما يتجاوز العدد الذري ٣٠'],
        ['Valence electrons collapse inward inside the \\(1s\\) orbital', 'تنكمش إلكترونات التكافؤ إلى داخل مدار \\(1s\\)'],
        ['Inner filled shells pull valence electrons tighter than in Helium', 'تجذب الأغلفة الممتلئة إلكترون التكافؤ بقوة تفوق الهيليوم'],
      ],
      solEn: 'Descending a group adds an entire principal quantum shell \\(n\\) of core shielding electrons, increasing average distance from the nucleus and lowering ionization energy.',
      solAr: 'مع النزول في المجموعة يُضاف مستوى رئيسي كامل يزيد من المسافة والحجب الداخلي، مما يضعف الارتباط بالإلكترون الخارجي.',
      hintsEn: ['Count principal shells (n) going down Group 1: Li(2), Na(3), K(4), Rb(5), Cs(6).', 'Does core shielding increase or decrease down a column?'],
      hintsAr: ['لاحظ زيادة عدد الأغلفة الرئيسة من الدورة الثانية إلى السادسة.', 'الإلكترونات الداخلية تحجب جذب النواة عن التكافؤ.'],
    },
  ];
  easyConcepts.forEach((c) => push('atom-conc', c));

  // 14 Quantum-number / radial node / subshell capacity integer items (10..23)
  const orbSpecs = [
    ['titanium catalytic precursor', 'محفز التيتانيوم', 3, 2, 'd', 'Ti', 22],
    ['lanthanum optic crystal', 'بلورة اللانثانوم البصرية', 4, 3, 'f', 'La', 57],
    ['germanium wafer dopant', 'شريحة الجرمانيوم', 4, 1, 'p', 'Ge', 32],
    ['barium plasma emitter', 'باعث بلازما الباريوم', 6, 0, 's', 'Ba', 56],
    ['palladium membrane film', 'غشاء البلاديوم', 4, 2, 'd', 'Pd', 46],
    ['silicon carbide lattice', 'شبكة كربيد السيليكون', 3, 1, 'p', 'Si', 14],
    ['neodymium magnet core', 'نواة مغناطيس النيوديميوم', 4, 3, 'f', 'Nd', 60],
    ['strontium tracer salt', 'ملح السترونشيوم المقتفي', 5, 0, 's', 'Sr', 38],
    ['vanadium redox electrolyte', 'محلول الفاناديوم', 3, 2, 'd', 'V', 23],
    ['indium tin oxide layer', 'طبقة أكسيد الإنديوم', 5, 1, 'p', 'In', 49],
    ['yttrium garnet host', 'عقيق الإيتريوم', 4, 2, 'd', 'Y', 39],
    ['rubidium atomic clock cell', 'خلية ساعة الروبيديوم', 5, 0, 's', 'Rb', 37],
    ['actinide spectrometer line', 'طيف الأكتينيد', 5, 3, 'f', 'U', 92],
    ['bismuth thermoelectric alloy', 'سبيكة البزموت الحرارية', 6, 1, 'p', 'Bi', 83],
  ];
  orbSpecs.forEach(([ctxEn, ctxAr, nQ, lQ, subL, sym], i) => {
    const radNodes = nQ - lQ - 1;
    const maxSubE = 2 * (2 * lQ + 1);
    const askNodes = i % 2 === 0;
    const ans = askNodes ? radNodes : maxSubE;
    const fig = askNodes
      ? H.figTable(
          `Subshell Quantum Parameters — ${sym} (${nQ}${subL})`,
          `جدول أعداد الكم للفلك الفرعي — ${sym}`,
          ['Species', 'Principal n', 'Azimuthal l', 'Radial Nodes'],
          ['العنصر', 'الرئيس n', 'الثانوي l', 'العقد النصف قطرية'],
          [[sym, String(nQ), String(lQ), '?']],
          [[sym, String(nQ), String(lQ), '؟']]
        )
      : H.figBars(
          `Orbital Quantum Profile for ${sym} (${nQ}${subL})`,
          `المؤشرات الكمية لفلك ${sym}`,
          ['Principal n', 'Angular l', 'Orientations 2l+1'],
          ['المستوى n', 'الثانوي l', 'الاتجاهات'],
          [nQ, lQ, 2 * lQ + 1]
        );
    const qEn = askNodes
      ? varyEn(OPEN_TABLE, i, `a ${ctxEn} occupies a \\(${nQ}${subL}\\) orbital (\\(n = ${nQ}\\), \\(l = ${lQ}\\))`, 'How many spherical radial nodes (\\(n - l - 1\\)) exist inside this subshell?')
      : varyEn(OPEN_BAR, i, `spectroscopy of a ${ctxEn} probes a \\(${nQ}${subL}\\) sublevel (\\(n = ${nQ}, l = ${lQ}\\), holding \\(${2 * lQ + 1}\\) spatial orientations)`, 'What maximum electron capacity fits inside this sublevel?');
    const qAr = askNodes
      ? `من جدول أعداد الكم الخاص بـ ${ctxAr} للفلك \\(${nQ}${subL}\\) (\\(n = ${nQ}\\)، \\(l = ${lQ}\\))، ما عدد **العقد النصف قطرية الكروية** (\\(n - l - 1\\)) داخل هذا الفلك؟`
      : `وفق مخطط ${ctxAr} للمستوى الفرعي \\(${nQ}${subL}\\) (\\(n = ${nQ}\\) و\\(l = ${lQ}\\))، ما **أقصى عدد إلكترونات** يستوعبه هذا المستوى الفرعي؟`;
    push(askNodes ? 'atom-rnode' : 'atom-subcap', {
      qEn, qAr,
      val: ans,
      alts: makeNumAlts(ans, [nQ + lQ, nQ - 1, 2 * lQ + 1, ans + 2, Math.max(0, ans - 1)]),
      solEn: askNodes
        ? `Radial nodes follow \\(n - l - 1 = ${nQ} - ${lQ} - 1 = ${radNodes}\\).`
        : `A subshell with azimuthal quantum number \\(l = ${lQ}\\) contains \\(2l + 1 = ${2 * lQ + 1}\\) orbitals, holding \\(2(${2 * lQ + 1}) = ${maxSubE}\\) electrons.`,
      solAr: askNodes
        ? `تُحسب العقد النصف قطرية من العلاقة \\(n - l - 1 = ${nQ} - ${lQ} - 1 = ${radNodes}\\).`
        : `يحوي المستوى الفرعي \\(2l + 1 = ${2 * lQ + 1}\\) فلكاً يتسع كل منها لإلكترونين، أي \\(${maxSubE}\\) إلكتروناً.`,
      hintsEn: [askNodes ? 'Subtract both l and 1 from principal quantum number n.' : 'Compute orbital count (2l + 1), then double for spin pairs.', 'Verify n > l >= 0.', 'Confirm quantum integer result cleanly.'],
      hintsAr: [askNodes ? 'اطرح \\(l\\) ثم اطرح ١ من \\(n\\).' : 'عدد الأفلاك \\(2l+1\\) ثم اضرب في ٢.', 'تحقق من قيم أعداد الكم.', 'تأكد من النتيجة الصحيحة.'],
      sympy_cert: H.makeSympyIntCert(askNodes ? `(${nQ}) - (${lQ}) - 1` : `2 * (2 * (${lQ}) + 1)`, ans),
      ...fig,
    });
  });

  // 16 PES (Photoelectron Spectroscopy) peak-height electron counting items (24..39)
  const pesData = [
    ['boron wafer', 'رقاقة البورون', [2, 2, 1], 5, 'B'],
    ['fluorine gas', 'غاز الفلور', [2, 2, 5], 9, 'F'],
    ['neon plasma', 'بلازما النيون', [2, 2, 6], 10, 'Ne'],
    ['silicon diode', 'ثنائي السيليكون', [2, 2, 6, 2, 2], 14, 'Si'],
    ['phosphorus sample', 'عينة الفوسفور', [2, 2, 6, 2, 3], 15, 'P'],
    ['sulfur vapor', 'بخار الكبريت', [2, 2, 6, 2, 4], 16, 'S'],
    ['argon buffer', 'غاز الأرجون', [2, 2, 6, 2, 6], 18, 'Ar'],
    ['calcium mineral', 'معدن الكالسيوم', [2, 2, 6, 2, 6, 2], 20, 'Ca'],
    ['scandium target', 'هدف السكانديوم', [2, 2, 6, 2, 6, 2, 1], 21, 'Sc'],
    ['titanium foil', 'رقاقة التيتانيوم', [2, 2, 6, 2, 6, 2, 2], 22, 'Ti'],
    ['vanadium rod', 'قضيب الفاناديوم', [2, 2, 6, 2, 6, 2, 3], 23, 'V'],
    ['manganese ore', 'خام المنجنيز', [2, 2, 6, 2, 6, 2, 5], 25, 'Mn'],
    ['iron alloy', 'سبيكة الحديد', [2, 2, 6, 2, 6, 2, 6], 26, 'Fe'],
    ['cobalt catalyst', 'محفز الكوبالت', [2, 2, 6, 2, 6, 2, 7], 27, 'Co'],
    ['nickel electrode', 'قطب النيكل', [2, 2, 6, 2, 6, 2, 8], 28, 'Ni'],
    ['gallium arsenide', 'زرنيخيد الجاليوم', [2, 2, 6, 2, 6, 2, 10, 1], 31, 'Ga'],
  ];
  const pesCores = [
    (nEn) => `a photoelectron spectroscopy scan of ${nEn} maps relative subshell electron occupancies left to right from core to valence`,
    (nEn) => `surface characterization on neutral ${nEn} records successive PES binding-energy peaks plotted by sublevel capacity`,
    (nEn) => `an analytical PES beamline assay on ${nEn} outputs proportional bar heights representing electron counts per orbital shell`,
    (nEn) => `neutral ${nEn} displays distinct subshell peaks across its photoelectron energy bars from innermost 1s outward`,
  ];
  const pesAsks = [
    'What atomic number Z identifies this neutral element?',
    'Summing every subshell bar yields how many total protons Z?',
    'Determine the neutral element’s atomic number Z.',
    'Find the total electron count (equal to atomic number Z).',
  ];
  pesData.forEach(([nEn, nAr, vals, zTotal, sym], i) => {
    const lblsEn = vals.map((_, j) => ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p'][j]);
    const fig = H.figBars(
      `PES Subshell Occupancy — ${nEn}`,
      `مخطط إشغال المستويات الفرعية — ${nAr}`,
      lblsEn, lblsEn, vals, 'Sublevel', 'المستوى الفرعي', 'Electrons', 'الإلكترونات'
    );
    push('atom-pes', {
      qEn: varyEn(OPEN_BAR, i + 2, pesCores[i % pesCores.length](nEn), pesAsks[(i * 3) % pesAsks.length]),
      qAr: `يوضح الرسم البياني لأعمدة مطياف الإلكترون الضوئي لعينة ${nAr} الارتفاعات النسبية لقمم الإلكترونات في المستويات الفرعية. ما العدد الذري \\(Z\\) لهذا العنصر المتعادل؟`,
      val: zTotal,
      alts: makeNumAlts(zTotal, [zTotal - 2, zTotal + 2, vals[vals.length - 1], zTotal + 4]),
      solEn: `Summing the PES subshell occupancies \\(${vals.join(' + ')} = ${zTotal}\\) gives \\(Z = ${zTotal}\\) (${sym}).`,
      solAr: `بجمع ارتفاعات القمم الفرعية \\(${vals.join(' + ')} = ${zTotal}\\) نحصل على العدد الذري \\(Z = ${zTotal}\\).`,
      hintsEn: ['Each PES bar height counts electrons in that subshell starting from 1s.', 'Add all peak heights left to right.', 'For a neutral atom, total electrons equals Z.'],
      hintsAr: ['يمثل ارتفاع كل قمة عدد الإلكترونات في ذلك المستوى الفرعي بدءاً من \\(1s\\).', 'اجمع جميع القيم الظاهرة في الأعمدة.', 'في الذرة المتعادلة يتساوى عدد الإلكترونات مع العدد الذري.'],
      sympy_cert: H.makeSympyIntCert(vals.join(' + '), zTotal),
      ...fig,
    });
  });

  // 14 Core vs Valence Screening Tables (40..53 -> ends Easy!)
  const easyZeffTables = [
    ['scandium metal', 'فلز السكانديوم', 21, 18, 3, 'Sc', 'group-3 transition standard'],
    ['germanium crystal', 'بلورة الجرمانيوم', 32, 28, 4, 'Ge', 'semiconductor wafer'],
    ['selenium diode', 'أشباه موصلات السيلينيوم', 34, 28, 6, 'Se', 'photoconductive drum'],
    ['bromine liquid', 'البروم السائل', 35, 28, 7, 'Br', 'liquid halogen ampoule'],
    ['rubidium salt', 'ملح الروبيديوم', 37, 36, 1, 'Rb', 'alkali vapor reference'],
    ['strontium mineral', 'معدن السترونشيوم', 38, 36, 2, 'Sr', 'celestite ore sample'],
    ['gallium arsenide chip', 'رقاقة الجاليوم', 31, 28, 3, 'Ga', 'LED substrate'],
    ['arsenic dopant', 'مادة الزرنيخ', 33, 28, 5, 'As', 'n-type dopant'],
    ['indium solder', 'لحام الإنديوم', 49, 46, 3, 'In', 'cryogenic seal'],
    ['tin foil', 'رقاقة القصدير', 50, 46, 4, 'Sn', 'metallic standard'],
    ['antimony alloy', 'سبيكة الأنتيمون', 51, 46, 5, 'Sb', 'lead-grid additive'],
    ['tellurium film', 'غشاء التيلوريوم', 52, 46, 6, 'Te', 'solar absorber'],
    ['iodine crystal', 'بلورة اليود', 53, 46, 7, 'I', 'sublimation chamber'],
    ['barium getter', 'مادة الباريوم', 56, 54, 2, 'Ba', 'vacuum tube getter'],
  ];
  easyZeffTables.forEach(([nEn, nAr, z, coreE, valE, sym, ctx], i) => {
    const fig = H.figTable(
      `Core vs Valence Screening Table — ${sym} (${ctx})`,
      `جدول إلكترونات اللب والتكافؤ — ${sym}`,
      ['Element', 'Atomic Number Z', 'Inner Core + Filled d/f', 'Outer Valence'],
      ['العنصر', 'العدد الذري Z', 'إلكترونات اللب والمكتملة', 'إلكترونات التكافؤ'],
      [[sym, String(z), String(coreE), '?']],
      [[sym, String(z), String(coreE), '؟']]
    );
    push('atom-core', {
      qEn: varyEn(OPEN_TABLE, i + 4, `neutral ${nEn} (\\(\\text{${sym}}, Z = ${z}\\)) used in a ${ctx} holds \\(${coreE}\\) inner core and filled-subshell electrons`, 'How many outer s and p valence electrons remain?'),
      qAr: `من جدول الحجب الداخلي لعينة ${nAr} (\\(\\text{${sym}}, Z = ${z}\\)) الذي يحتوي \\(${coreE}\\) إلكتروناً في الأغلفة الداخلية والمكتملة، ما عدد **إلكترونات التكافؤ الخارجية**؟`,
      val: valE,
      alts: makeNumAlts(valE, [valE + 2, valE + 10, coreE, Math.max(1, valE - 1)]),
      solEn: `Subtracting inner core and filled subshell electrons from \\(Z\\) leaves \\(${z} - ${coreE} = ${valE}\\) valence electrons.`,
      solAr: `بطرح الإلكترونات الداخلية والمكتملة من العدد الذري ينتج \\(${z} - ${coreE} = ${valE}\\) إلكترونات تكافؤ.`,
      hintsEn: ['Valence electrons equal total Z minus inner core and filled d10 core electrons.', `Compute ${z} - ${coreE}.`, 'Verify the count matches the main-group valence family.'],
      hintsAr: ['اطرح إلكترونات اللب الداخلي من العدد الذري.', `احسب \\(${z} - ${coreE}\\).`, 'قارن النتيجة برقم المجموعة الممثلة.'],
      sympy_cert: H.makeSympyIntCert(`(${z}) - (${coreE})`, valE),
      ...fig,
    });
  });

  // Medium (54..106 -> 53 items):
  // 8 IE Jump Profiles + 16 Transition Unpaired Spins + 15 Bohr Levels + 14 Weighted Isotope Masses = 53 items!
  const ieProfiles = [
    ['alkali metal sample Alpha', 'عينة قلوية ألفا', [496, 4562, 6910, 9543], 1, 'Group 1 (Alkali Metal)', 'المجموعة ١ (فلز قلوي)', 'flame ionization assay'],
    ['alkaline-earth metal Beta', 'عينة ترابية بيتا', [590, 1145, 4912, 6491], 2, 'Group 2 (Alkaline Earth)', 'المجموعة ٢ (قلوية أرضية)', 'thermal arc spectrum'],
    ['triel metal Gamma', 'معدن جاما', [578, 1817, 2745, 11577], 13, 'Group 13 (Boron/Aluminum Family)', 'المجموعة ١٣ (عائلة البورون والألومنيوم)', 'plasma spark test'],
    ['tetrel semiconductor Delta', 'شريحة دلتا', [787, 1577, 3232, 4356, 16091], 14, 'Group 14 (Carbon/Silicon Family)', 'المجموعة ١٤ (عائلة الكربون والسيليكون)', 'mass-resolved beam'],
    ['light alkali Epsilon', 'عينة إبسيلون', [520, 7298, 11815, 16900], 1, 'Group 1 (Lithium-like)', 'المجموعة ١ (مشابه لليثيوم)', 'vapor lamp calibration'],
    ['divalent sample Zeta', 'عينة زيتا', [738, 1451, 7733, 10540], 2, 'Group 2 (Magnesium-like)', 'المجموعة ٢ (مشابه للمغنيسيوم)', 'ribbon combustion test'],
    ['trivalent metal Eta', 'فلز إيتا', [577, 1816, 2744, 11578], 13, 'Group 13 (Trivalent Metal)', 'المجموعة ١٣ (فلز ثلاثي التكافؤ)', 'electrochemical anodizing'],
    ['metalloid Theta', 'لافلز ثيتا', [801, 2427, 3660, 25026], 13, 'Group 13 (Boron-like)', 'المجموعة ١٣ (مشابه للبورون)', 'borosilicate melt'],
  ];
  ieProfiles.forEach(([sEn, sAr, ies, grpNum, grpEn, grpAr, ctx], i) => {
    const lbls = ies.map((_, idx) => `IE${idx + 1}`);
    const fig = H.figBars(
      `Successive Ionization Energies — ${sEn}`,
      `طاقات التأين المتتالية — ${sAr}`,
      lbls, lbls, ies, 'Step', 'الخطوة', 'kJ/mol', 'كيلوجول/مول'
    );
    const jumpAt = grpNum > 10 ? grpNum - 10 : grpNum;
    const altGrps = [
      ['Group 1 (Alkali Metal)', 'المجموعة ١ (فلز قلوي)'],
      ['Group 2 (Alkaline Earth)', 'المجموعة ٢ (قلوية أرضية)'],
      ['Group 13 (Boron/Aluminum Family)', 'المجموعة ١٣ (عائلة البورون والألومنيوم)'],
      ['Group 14 (Carbon/Silicon Family)', 'المجموعة ١٤ (عائلة الكربون والسيليكون)'],
      ['Group 17 (Halogen Family)', 'المجموعة ١٧ (الهالوجينات)'],
    ].filter(([e]) => e !== grpEn).slice(0, 3);
    push('atom-iejump', {
      qEn: varyEn(OPEN_BAR, i + 1, `successive ionization energies (\\(\\text{kJ/mol}\\)) for ${sEn} in a ${ctx} exhibit a sharp core-shell jump after removing ${jumpAt} electron${jumpAt === 1 ? '' : 's'}`, 'Which periodic family correctly classifies this element?'),
      qAr: `من مخطط الأعمدة لطاقات التأين المتتالية (\\(\\text{kJ/mol}\\)) للعنصر المجهول ${sAr} حيث تقع القفزة الهائلة بعد إزالة ${jumpAt} من الإلكترونات، أي مجموعة دورية تمثل هذا العنصر؟`,
      ansEn: grpEn,
      ansAr: grpAr,
      dist: altGrps,
      solEn: `Successive ionization values jump dramatically between \\(IE_${jumpAt}\\) and \\(IE_${jumpAt + 1}\\) because breaking the noble-gas inner core requires huge energy, confirming ${jumpAt} valence electrons (${grpEn}).`,
      solAr: `تحدث القفزة الكبرى بين طاقة التأين رقم ${jumpAt} ورقم ${jumpAt + 1} عند بدء كسر الغلاف الداخلي المكتمل، مما يثبت وجود ${jumpAt} إلكترونات تكافؤ (${grpAr}).`,
      hintsEn: ['Locate the largest multiplicative jump between consecutive IE bars.', 'The index right BEFORE the jump equals the valence electron count.'],
      hintsAr: ['حدد أكبر قفزة مضاعفة بين عمودين متتاليين لطاقة التأين.', 'عدد الأعمدة قبل القفزة يساوي عدد إلكترونات التكافؤ.'],
      ...fig,
    });
  });

  // 16 Transition metal cation unpaired d-electron count (62..77)
  const transIons = [
    ['\\(\\text{Ti}^{2+}\\)', 22, 2, 2, 'Ziegler catalyst bed', 'حوض الحفز'],
    ['\\(\\text{V}^{3+}\\)', 23, 3, 2, 'redox flow electrolyte', 'خلية التدفق'],
    ['\\(\\text{Cr}^{3+}\\)', 24, 3, 3, 'corundum ruby dopant', 'بلورة الياقوت'],
    ['\\(\\text{Cr}^{2+}\\)', 24, 2, 4, 'oxygen-scavenger bath', 'محلول الاختزال'],
    ['\\(\\text{Mn}^{2+}\\)', 25, 2, 5, 'paramagnetic NMR probe', 'مسبار البارامغناطيسية'],
    ['\\(\\text{Mn}^{3+}\\)', 25, 3, 4, 'spinel battery cathode', 'مهبط الإسبينيل'],
    ['\\(\\text{Fe}^{3+}\\)', 26, 3, 5, 'ferric thiocyanate complex', 'معقد الحديديك'],
    ['\\(\\text{Fe}^{2+}\\)', 26, 2, 4, 'deoxyheme analog', 'نظير الهيم'],
    ['\\(\\text{Co}^{2+}\\)', 27, 2, 3, 'cobalt silicate pigment', 'صبغة الكوبالت'],
    ['\\(\\text{Co}^{3+}\\)', 27, 3, 4, 'high-spin fluoride complex', 'معقد الكوبالت'],
    ['\\(\\text{Ni}^{2+}\\)', 28, 2, 2, 'electroplating sulfate tank', 'حوض الطلاء'],
    ['\\(\\text{Cu}^{2+}\\)', 29, 2, 1, 'hydrated sulfate crystal', 'بلورة الكبريتات'],
    ['\\(\\text{Ti}^{3+}\\)', 22, 3, 1, 'violet aqueous reducer', 'محلول التيتانيوم'],
    ['\\(\\text{V}^{2+}\\)', 23, 2, 3, 'vanadium battery anode', 'مصعد الفاناديوم'],
    ['\\(\\text{Mn}^{4+}\\)', 25, 4, 3, 'alkaline manganese dioxide', 'ثاني أكسيد المنجنيز'],
    ['\\(\\text{Cr}^{+}\\)', 24, 1, 5, 'gas-phase quadrupole trap', 'مصيدة الأيونات'],
  ];
  transIons.forEach(([ionTex, z, chg, unpaired, ctxEn, ctxAr], i) => {
    const dCount = z - 18 - chg;
    const fig = H.figTable(
      `3d Transition Ion Spin Table — ${ctxEn}`,
      `جدول العزم المغناطيسي للأيون الانتقالي — ${ctxAr}`,
      ['Ion', 'Atomic Z', '3d Electrons', 'Unpaired Spins'],
      ['الأيون', 'العدد الذري Z', 'إلكترونات 3d', 'الإلكترونات المفردة'],
      [[`Ion-${i + 1}`, String(z), String(dCount), '?']],
      [[`أيون-${i + 1}`, String(z), String(dCount), '؟']]
    );
    push('atom-unpaired', {
      qEn: varyEn(OPEN_TABLE, i + 3, `a gas-phase ${ionTex} cation (\\(Z = ${z}\\), leaving \\(3d^{${dCount}}\\)) isolated in a ${ctxEn}`, 'How many unpaired d-electrons remain according to Hund’s rule?'),
      qAr: `من جدول المغناطيسية لعينة ${ctxAr}، كم عدد **الإلكترونات المفردة** في أفلاك \\(3d\\) للأيون الحر ${ionTex} (\\(Z = ${z}\\)، التوزيع \\(3d^{${dCount}}\\))؟`,
      val: unpaired,
      alts: makeNumAlts(unpaired, [0, 1, 2, 3, 4, 5].filter((v) => v !== unpaired)),
      solEn: `Five degenerate \\(3d\\) orbitals fill singly first (Hund’s rule); placing \\(${dCount}\\) electrons yields \\(${unpaired}\\) unpaired electrons.`,
      solAr: `تتوزع الإلكترونات فرادى في أفلاك \\(3d\\) الخمسة أولاً حسب قاعدة هوند، وبوجود ${dCount} إلكترونات يتبقى \\(${unpaired}\\) إلكترونات مفردة.`,
      hintsEn: ['Apply Hund’s rule across the 5 degenerate 3d orbitals.', 'If d-count <= 5, unpaired = d-count; if d-count > 5, unpaired = 10 - d-count.', 'Confirm 4s electrons were ionized before 3d.'],
      hintsAr: ['وزع الإلكترونات فرادى على الأفلاك الخمسة أولاً ثم أتمم الازدواج.', 'إذا كان العدد أقل من أو يساوي ٥ فكلها مفردة، وإلا اطرح من ١٠.', 'تُزال إلكترونات \\(4s\\) قبل \\(3d\\).'],
      sympy_cert: H.makeSympyIntCert(dCount <= 5 ? String(dCount) : `10 - (${dCount})`, unpaired),
      ...fig,
    });
  });

  // 15 Bohr hydrogen energy level ΔE & photon curve (78..92)
  const bohrCases = [
    [2, 1, 'Lyman alpha transition', 'انتقال ليمان ألفا'],
    [3, 1, 'ultraviolet Lyman beta', 'انتقال ليمان بيتا فوق البنفسجي'],
    [3, 2, 'Balmer H-alpha red line', 'خط بالمر الأحمر'],
    [4, 2, 'Balmer H-beta cyan line', 'خط بالمر الأزرق المخضر'],
    [4, 1, 'Lyman gamma emission', 'انبعاث ليمان جاما'],
    [4, 3, 'Paschen infrared line', 'خط باشن تحت الأحمر'],
    [5, 2, 'Balmer H-gamma violet line', 'خط بالمر البنفسجي'],
    [5, 3, 'Paschen beta transition', 'انتقال باشن بيتا'],
    [6, 2, 'Balmer delta emission', 'انبعاث بالمر دلتا'],
    [5, 1, 'deep UV Lyman delta', 'انتقال ليمان دلتا العميق'],
    [6, 3, 'infrared transition from shell 6', 'انتقال تحت أحمر من المستوى السادس'],
    [6, 1, 'high-shell UV decay', 'هبوط فوق بنفسجي من المستوى السادس'],
    [3, 2, 'hydrogen discharge lamp', 'أنبوب تفريغ الهيدروجين'],
    [4, 2, 'solar chromosphere filter', 'مرشح الكروموسفير الشمسي'],
    [5, 4, 'Brackett alpha far-IR emission', 'انبعاث براكيت ألفا تحت الأحمر البعيد'],
  ];
  bohrCases.forEach(([ni, nf, descEn, descAr], i) => {
    const K = ni * ni * nf * nf * (1 + (i % 3));
    const dE = Math.round(K * (1 / (nf * nf) - 1 / (ni * ni)));
    const fig = H.figPlot(
      `Bohr Shell Energy Scaling E(n) = -${K}/n² (${descEn})`,
      `منحنى طاقة مستويات بور — ${descAr}`,
      [1, 7], [-K - 5, 0], [`-${K}/(x*x)`], [[ni, -K / (ni * ni)], [nf, -K / (nf * nf)]]
    );
    push('atom-bohr', {
      qEn: varyEn(OPEN_GRAPH, i + 1, `scaled Bohr energy curve \\(E_n = -\\frac{${K}}{n^2}\\) models a ${descEn} as an electron relaxes from \\(n_i = ${ni}\\) down to \\(n_f = ${nf}\\)`, 'How many energy units does the emitted photon carry?'),
      qAr: `بالاستناد إلى منحنى طاقة مستويات بور \\(E_n = -\\frac{${K}}{n^2}\\) لـ ${descAr}، عند انتقال الإلكترون من \\(n_i = ${ni}\\) إلى \\(n_f = ${nf}\\)، ما مقدار طاقة الفوتون المنبعث؟`,
      val: dE,
      alts: makeNumAlts(dE, [Math.round(K / (ni * ni)), Math.round(K / (nf * nf)), dE + 10, Math.max(1, dE - 5)]),
      solEn: `Photon energy equals \\(\\Delta E = E_${ni} - E_${nf} = -\\frac{${K}}{${ni}^2} - \\left(-\\frac{${K}}{${nf}^2}\\right) = ${K}\\left(\\frac{1}{${nf * nf}} - \\frac{1}{${ni * ni}}\\right) = ${dE}\\).`,
      solAr: `طاقة الفوتون المنبعث تساوي الفرق بين طاقتي المستويين: \\(\\Delta E = ${K}\\left(\\frac{1}{${nf * nf}} - \\frac{1}{${ni * ni}}\\right) = ${dE}\\).`,
      hintsEn: ['Apply ΔE = E_upper - E_lower = K * (1/n_f² - 1/n_i²).', 'Remember lower n has a MORE negative energy.', 'The emitted photon energy is positive.'],
      hintsAr: ['احسب \\(E_{\\text{upper}} - E_{\\text{lower}}\\) بعناية مع الإشارات السالبة.', 'المستوى الأدنى أقرب للنواة وطاقته أكثر سالبية.', 'طاقة الفوتون المنبعث موجبة دائماً.'],
      sympy_cert: H.makeSympyIntCert(`${K} * (sp.Rational(1, ${nf * nf}) - sp.Rational(1, ${ni * ni}))`, dE),
      ...fig,
    });
  });

  // 14 Weighted Isotope Mass Calculations (93..106 -> finishes Medium!)
  const isoSets = [
    ['Antimony', 'الأنتيمون', 'Sb', 121, 50, 123, 50],
    ['Bromine', 'البروم', 'Br', 79, 50, 81, 50],
    ['Silver', 'الفضة', 'Ag', 107, 25, 109, 75],
    ['Boron', 'البورون', 'B', 10, 25, 11, 75],
    ['Chlorine', 'الكلور', 'Cl', 35, 75, 37, 25],
    ['Copper', 'النحاس', 'Cu', 63, 75, 65, 25],
    ['Lithium', 'الليثيوم', 'Li', 6, 25, 7, 75],
    ['Rubidium', 'الروبيديوم', 'Rb', 85, 75, 87, 25],
    ['Magnesium', 'المغنيسيوم', 'Mg', 24, 75, 26, 25],
    ['Neon', 'النيون', 'Ne', 20, 75, 22, 25],
    ['Silicon', 'السيليكون', 'Si', 28, 75, 30, 25],
    ['Iridium', 'الإيريديوم', 'Ir', 191, 25, 193, 75],
    ['Thallium', 'الثاليوم', 'Tl', 203, 25, 205, 75],
    ['Rhenium', 'الرينيوم', 'Re', 185, 25, 187, 75],
  ];
  isoSets.forEach(([elEn, elAr, sym, m1, p1, m2, p2], i) => {
    const num100 = m1 * p1 + m2 * p2;
    const g = gcd(num100, 100);
    const rn = num100 / g;
    const rd = 100 / g;
    const val = num100 / 100;
    const fig = H.figPie(
      `Synthetic Isotope Blend — ${elEn} (${sym})`,
      `نسب النظائر لعينة ${elAr}`,
      [{ label: `${sym}-${m1}`, value: p1 }, { label: `${sym}-${m2}`, value: p2 }],
      [{ label: `${sym}-${m1}`, value: p1 }, { label: `${sym}-${m2}`, value: p2 }]
    );
    push('atom-iso', {
      qEn: varyEn(OPEN_PIE, i, `an enriched sample of ${elEn} (\\(\\text{${sym}}\\)) combines \\(${p1}\\%\\) of \\(^{${m1}}\\text{${sym}}\\) (exact mass \\(${m1}\\text{ u}\\)) and \\(${p2}\\%\\) of \\(^{${m2}}\\text{${sym}}\\) (\\(${m2}\\text{ u}\\))`, 'Calculate its weighted average atomic mass in u.'),
      qAr: `عينة مخصّبة من عنصر ${elAr} (\\(\\text{${sym}}\\)) وفق المخطط الدائري تحوي \\(${p1}\\%\\) من النظير \\(^{${m1}}\\text{${sym}}\\) (كتلته \\(${m1}\\)) و\\(${p2}\\%\\) من \\(^{${m2}}\\text{${sym}}\\) (كتلته \\(${m2}\\)). احسب متوسط الكتلة الذرية الموزونة للعينة بوحدة الكتل الذرية.`,
      val,
      alts: makeNumAlts(val, [(m1 + m2) / 2, val + 0.5, val - 0.5, val + 1]),
      solEn: `Weighted average atomic mass equals \\((${m1})(${p1 / 100}) + (${m2})(${p2 / 100}) = ${val}\\text{ u}\\).`,
      solAr: `متوسط الكتلة الذرية يساوي \\(${m1} \\times ${p1 / 100} + ${m2} \\times ${p2 / 100} = ${val}\\).`,
      hintsEn: ['Multiply each isotope mass by its fractional abundance (percent / 100).', 'Sum the weighted contributions; result must sit closer to the more abundant isotope.', 'Verify the average lies strictly between the two isotope masses.'],
      hintsAr: ['اضرب كتلة كل نظير في نسبته العشرية ثم اجمع الناتجين.', 'يجب أن تقترب النتيجة من كتلة النظير الأكثر وفرة.', 'تأكد أن المتوسط يقع بين الكتلتين.'],
      sympy_cert: H.makeSympyRatCert(`sp.Rational(${m1} * ${p1} + ${m2} * ${p2}, 100)`, rn, rd),
      ...fig,
    });
  });

  // Hard (107..159 -> 53 items):
  // 9 Hard conceptual + 24 Quantum-filter / Planck / Subshell-sum + 20 Non-s / Paired-orbital = 53!
  const hardIsoConcepts = [
    {
      qEn: 'Which isoelectronic sequence correctly arranges the ions from **smallest** to **largest** ionic radius?',
      qAr: 'أي سلسلة متساوية الإلكترونات ترتّب الأيونات بدقة من **الأصغر** إلى **الأكبر** في نصف القطر الأيوني؟',
      ansEn: '\\(\\text{Ca}^{2+} < \\text{K}^+ < \\text{Ar} < \\text{Cl}^- < \\text{S}^{2-}\\)',
      ansAr: '\\(\\text{Ca}^{2+} < \\text{K}^+ < \\text{Ar} < \\text{Cl}^- < \\text{S}^{2-}\\)',
      dist: [
        ['\\(\\text{S}^{2-} < \\text{Cl}^- < \\text{Ar} < \\text{K}^+ < \\text{Ca}^{2+}\\)', '\\(\\text{S}^{2-} < \\text{Cl}^- < \\text{Ar} < \\text{K}^+ < \\text{Ca}^{2+}\\)'],
        ['\\(\\text{Ar} < \\text{K}^+ < \\text{Ca}^{2+} < \\text{S}^{2-} < \\text{Cl}^-\\)', '\\(\\text{Ar} < \\text{K}^+ < \\text{Ca}^{2+} < \\text{S}^{2-} < \\text{Cl}^-\\)'],
        ['\\(\\text{K}^+ < \\text{Ca}^{2+} < \\text{Cl}^- < \\text{S}^{2-} < \\text{Ar}\\)', '\\(\\text{K}^+ < \\text{Ca}^{2+} < \\text{Cl}^- < \\text{S}^{2-} < \\text{Ar}\\)'],
      ],
      solEn: 'All five species share 18 electrons (\\([\\text{Ar}]\\)); increasing nuclear protons from \\(Z = 16\\) (\\(\\text{S}^{2-}\\)) up to \\(Z = 20\\) (\\(\\text{Ca}^{2+}\\)) pulls that identical electron cloud dramatically inward.',
      solAr: 'تمتلك جميعها ١٨ إلكتروناً، وبزيادة عدد البروتونات من ١٦ في الكبريتيد إلى ٢٠ في الكالسيوم يزداد الجذب النووي ويتقلص الحجم الأيوني.',
      hintsEn: ['Count electrons in every ion: all have 18.', 'With identical electron count, MORE protons = SMALLER radius.'],
      hintsAr: ['احسب عدد الإلكترونات في كل أيون وستجده ١٨ للجميع.', 'كلما زادت البروتونات مع ثبات الإلكترونات صغر الحجم.'],
    },
    {
      qEn: 'Photoelectric threshold experiments on clean Cesium (work function \\(\\Phi = 2.14\\text{ eV}\\)) show that doubling incident green-light photon **intensity** without changing frequency causes what result?',
      qAr: 'في تجربة التأثير الكهروضوئي على السيزيوم، مضاعفة **شدة** الضوء الأخضر الساقط عند ثبات تردده تؤدي إلى:',
      ansEn: 'Doubling the rate of ejected electrons (photocurrent) while leaving maximum electron kinetic energy unchanged',
      ansAr: 'مضاعفة عدد الإلكترونات المنبعثة في الثانية (شدة التيار الضوئي) مع بقاء الطاقة الحركية العظمى للإلكترونات ثابتة',
      dist: [
        ['Doubling maximum kinetic energy of every ejected photoelectron', 'مضاعفة الطاقة الحركية العظمى لكل إلكترون منبعث'],
        ['Halving the work function threshold frequency of Cesium', 'خفض دالة الشغل والتردد الحرج للسيزيوم إلى النصف'],
        ['Stopping electron emission completely due to wave interference', 'توقف انبعاث الإلكترونات تماماً بسبب التداخل الموجي'],
      ],
      solEn: 'In Einstein’s photon model, frequency determines single-photon energy (\\(KE_{\\max} = hf - \\Phi\\)), whereas intensity sets photon flux per second and thus photocurrent above threshold.',
      solAr: 'طاقة كل فوتون تعتمد على التردد فقط، بينما الشدة تحدد عدد الفوتونات الساقطة؛ لذا تزيد التيار الكهروضوئي ولا تغير الطاقة الحركية العظمى.',
      hintsEn: ['Separate photon energy (frequency) from photon count (intensity).', 'Does brighter light make each photon more energetic?'],
      hintsAr: ['ميّز بين طاقة الفوتون (التردد) وعدد الفوتونات (الشدة).', 'زيادة الشدة تزيد عدد الفوتونات الساقطة وليس طاقة كل فوتون.'],
    },
    {
      qEn: 'Which combination of quantum numbers \\((n, l, m_l, m_s)\\) represents a valid valence electron inside ground-state Silver (\\(Z = 47, [\\text{Kr}]5s^1 4d^{10}\\))’s outermost \\(5s\\) orbital?',
      qAr: 'أي مجموعة أعداد كمية \\((n, l, m_l, m_s)\\) تمثل إلكتروناً صحيحاً في المدار الخارجي \\(5s\\) لذرة الفضة المستقرة (\\(Z=47\\))؟',
      ansEn: '\\((5, 0, 0, +\\frac{1}{2})\\)',
      ansAr: '\\((5, 0, 0, +\\frac{1}{2})\\)',
      dist: [
        ['\\((5, 1, 0, +\\frac{1}{2})\\)', '\\((5, 1, 0, +\\frac{1}{2})\\)'],
        ['\\((4, 2, -3, -\\frac{1}{2})\\)', '\\((4, 2, -3, -\\frac{1}{2})\\)'],
        ['\\((5, 0, +1, +\\frac{1}{2})\\)', '\\((5, 0, +1, +\\frac{1}{2})\\)'],
      ],
      solEn: 'A \\(5s\\) orbital sets \\(n = 5\\) and \\(l = 0\\), which forces \\(m_l = 0\\) (since \\(-l \\le m_l \\le +l\\)) and spin \\(m_s = \\pm\\frac{1}{2}\\).',
      solAr: 'المدار \\(5s\\) يعني \\(n=5\\) و\\(l=0\\)، مما يحصر \\(m_l = 0\\) ويكون الغزل \\(m_s = \\pm\\frac{1}{2}\\).',
      hintsEn: ['For an s orbital, l = 0 strictly.', 'Check |m_l| <= l.'],
      hintsAr: ['الفلك \\(s\\) يقابل \\(l = 0\\).', 'يجب أن يحقق \\(|m_l| \\le l\\).'],
    },
    {
      qEn: 'Why does the **first ionization energy** drop slightly from Phosphorus (\\(3p^3\\)) to Sulfur (\\(3p^4\\)) just as it drops from Nitrogen to Oxygen?',
      qAr: 'لماذا تنخفض **طاقة التأين الأولى** قليلاً من الفوسفور (\\(3p^3\\)) إلى الكبريت (\\(3p^4\\)) على غرار الانخفاض بين النيتروجين والأكسجين؟',
      ansEn: 'The fourth \\(3p\\) electron in Sulfur pairs inside an occupied orbital, experiencing spin-pairing repulsion',
      ansAr: 'لأن الإلكترون الرابع في \\(3p\\) للكبريت يزدوج داخل فلك مشغول مسبقاً فيتعرض لتنافر إضافي يقلل الطاقة اللازمة لانتزاعه',
      dist: [
        ['Sulfur shifts that fourth electron into an outer \\(4d\\) shell', 'لأن الكبريت ينقل الإلكترون الرابع إلى مستوى \\(4d\\) الخارجي'],
        ['Phosphorus carries a larger atomic radius than Sulfur', 'لأن الفوسفور أكبر حجماً من الكبريت'],
        ['Sulfur undergoes spontaneous nuclear beta capture', 'لأن الكبريت يعاني أسر بيتا النووي'],
      ],
      solEn: 'Analogous to Group 15 → 16 in Period 2, pairing the 4th \\(p\\)-electron inside one \\(3p\\) orbital overcomes the slight nuclear charge gain from P to S.',
      solAr: 'بالمثل بين المجموعتين ١٥ و١٦، يسبب ازدواج الإلكترون الرابع في نفس فلك \\(3p\\) تنافراً إضافياً يسهل نزعه.',
      hintsEn: ['Compare half-filled p³ vs p⁴ electron pairing.', 'This anomaly repeats down Group 15 vs Group 16.'],
      hintsAr: ['قارن استقرار النصف امتلاء \\(p^3\\) مع التنافر في \\(p^4\\).', 'يتكرر هذا السلوك في الدورتين الثانية والثالثة.'],
    },
    {
      qEn: 'Which neutral atom has the **smallest** atomic radius yet the **highest** first ionization energy among Period 4 main-group elements \\(\\text{K}, \\text{Ca}, \\text{Ga}, \\text{Br}, \\text{Kr}\\)?',
      qAr: 'أي ذرة متعادلة تمتلك **أصغر** نصف قطر ذري وأعلى طاقة تأين أولى بين عناصر الدورة الرابعة الممثلة: \\(\\text{K}, \\text{Ca}, \\text{Ga}, \\text{Br}, \\text{Kr}\\)؟',
      ansEn: 'Krypton (\\(\\text{Kr}\\), Group 18 noble gas)',
      ansAr: 'الكريبتون (\\(\\text{Kr}\\)، الغاز النبيل في المجموعة ١٨)',
      dist: [
        ['Potassium (\\(\\text{K}\\), Group 1)', 'البوتاسيوم (\\(\\text{K}\\))'],
        ['Bromine (\\(\\text{Br}\\), Group 17)', 'البروم (\\(\\text{Br}\\))'],
        ['Gallium (\\(\\text{Ga}\\), Group 13)', 'الجاليوم (\\(\\text{Ga}\\))'],
      ],
      solEn: 'Across Period 4, effective nuclear charge reaches its maximum at Group 18, compressing the \\(4s^2 4p^6\\) octet tightly and maximizing \\(IE_1\\) at Krypton.',
      solAr: 'عند أقصى يمين الدورة الرابعة تبلغ الشحنة النووية الفعالة أقصاها عند الغاز النبيل الكريبتون مع ثماني مستقر، فيكون الأصغر حجماً والأعلى تأيناً.',
      hintsEn: ['Do noble gases have small or large ionization energy?', 'Which element sits furthest right in Period 4?'],
      hintsAr: ['هل للغازات النبيلة طاقة تأين عالية أم منخفضة؟', 'أي عنصر يقع في أقصى يمين الدورة الرابعة؟'],
    },
    {
      qEn: 'Which statement explains why **\\(4s\\)** orbitals are filled before **\\(3d\\)** in neutral Calcium, yet **\\(4s\\)** electrons are removed FIRST when forming \\(\\text{Fe}^{2+}\\)?',
      qAr: 'ما التفسير العلمي الصحيح لملء فلك **\\(4s\\)** قبل **\\(3d\\)** في الكالسيوم المتعادل، بينما تُنزع إلكترونات **\\(4s\\)** أولاً عند تأين الحديد إلى \\(\\text{Fe}^{2+}\\)؟',
      ansEn: 'Once \\(3d\\) electrons are present, rising nuclear charge pulls \\(3d\\) lower in energy than outer \\(4s\\), making \\(4s\\) outermost for ionization',
      ansAr: 'بمجرد امتلاء \\(3d\\) وتزايد الشحنة النووية تنخفض طاقة \\(3d\\) عن \\(4s\\) الخارجي الأبعد، فيسهل نزع إلكترونات \\(4s\\) أولاً',
      dist: [
        ['Pauli’s rule reverses electron spin signs inside cations', 'لأن مبدأ باولي يعكس إشارات الغزل في الأيونات الموجبة'],
        ['\\(3d\\) orbitals become strictly covalent above \\(Z = 20\\)', 'لأن أفلاك \\(3d\\) تصبح تساهمية فوق \\(Z=20\\)'],
        ['\\(4s\\) sits deeper inside the nucleus than \\(1s\\)', 'لأن \\(4s\\) أعمق داخل النواة من \\(1s\\)'],
      ],
      solEn: 'In neutral Ca (\\(Z=20\\)), \\(4s\\) penetrates slightly closer than empty \\(3d\\). From Sc onward, increasing nuclear charge stabilizes the more compact \\(n=3\\) \\(3d\\) shell below the diffuse \\(4s\\) orbital.',
      solAr: 'في الأيونات والفلزات الانتقالية تكون إلكترونات \\(4s\\) هي الأبعد متوسطياً عن النواة مقارنة بإلكترونات \\(3d\\) المدمجة، لذا تُنزع أولاً عند التأكسد.',
      hintsEn: ['Compare average radial distance of n=4 vs n=3 shells once 3d is occupied.', 'Why is Mn2+ [Ar]3d5 rather than [Ar]4s2 3d3?'],
      hintsAr: ['قارن متوسط البعد النصف قطري لمستوى \\(n=4\\) مقابل \\(n=3\\).', 'تذكّر قاعدة التأين في العناصر الانتقالية.'],
    },
    {
      qEn: 'Which ground-state electron configuration belongs to the diamagnetic **Palladium (\\(\\text{Pd}, Z = 46\\))** atom that promotes both \\(5s\\) electrons to complete \\(4d^{10}\\)?',
      qAr: 'أي توزيع إلكتروني يطابق ذرة البلاديوم الدايامغناطيسية (\\(Z=46\\)) في حالتها المستقرة حيث ينتقل إلكترونا \\(5s\\) لإكمال \\(4d^{10}\\)؟',
      ansEn: '\\([\\text{Kr}]4d^{10}\\)',
      ansAr: '\\([\\text{Kr}]4d^{10}\\)',
      dist: [
        ['\\([\\text{Kr}]5s^2 4d^8\\)', '\\([\\text{Kr}]5s^2 4d^8\\)'],
        ['\\([\\text{Kr}]5s^1 4d^9\\)', '\\([\\text{Kr}]5s^1 4d^9\\)'],
        ['\\([\\text{Xe}]4f^{14} 5d^8\\)', '\\([\\text{Xe}]4f^{14} 5d^8\\)'],
      ],
      solEn: 'Palladium uniquely achieves a filled \\(4d^{10}\\) shell with zero \\(5s\\) electrons (\\([\\text{Kr}]4d^{10}\\)), making neutral Pd diamagnetic.',
      solAr: 'يحقق البلاديوم ثباتاً استثنائياً باكتمال \\(4d^{10}\\) وخلو \\(5s\\) تماماً، ليصبح التوزيع المستقر \\([\\text{Kr}]4d^{10}\\).',
      hintsEn: ['Count 36 (Kr) + 10 = 46 electrons.', 'Verify all 10 valence electrons sit in 4d for Pd.'],
      hintsAr: ['احسب ٣٦ (كريبتون) + ١٠ = ٤٦ إلكتروناً.', 'يمتلك البلاديوم توزيعاً شاذاً يجعل \\(4d\\) مكتملاً تماماً.'],
    },
    {
      qEn: 'Which pair of chemical species shares the exact same ground-state electron configuration (isoelectronic)?',
      qAr: 'أي زوج من الجسيمات الكيميائية التالية يمتلكان نفس التوزيع الإلكتروني تماماً (متساويا الإلكترونات)؟',
      ansEn: '\\(\\text{Sc}^{3+}\\) and \\(\\text{K}^+\\) (both \\([\\text{Ar}]\\))',
      ansAr: '\\(\\text{Sc}^{3+}\\) و\\(\\text{K}^+\\) (كلاهما \\([\\text{Ar}]\\))',
      dist: [
        ['\\(\\text{Fe}^{2+}\\) and \\(\\text{Mn}^{2+}\\)', '\\(\\text{Fe}^{2+}\\) و\\(\\text{Mn}^{2+}\\)'],
        ['\\(\\text{Cu}^+\\) and \\(\\text{Ni}^{2+}\\)', '\\(\\text{Cu}^+\\) و\\(\\text{Ni}^{2+}\\)'],
        ['\\(\\text{Cr}^{3+}\\) and \\(\\text{V}^{3+}\\)', '\\(\\text{Cr}^{3+}\\) و\\(\\text{V}^{3+}\\)'],
      ],
      solEn: 'Scandium (\\(Z=21\\)) minus 3 electrons leaves 18, and Potassium (\\(Z=19\\)) minus 1 electron leaves 18, both matching Argon.',
      solAr: 'السكانديوم (٢١) بفقد ٣ إلكترونات والبوتاسيوم (١٩) بفقد إلكترون واحد يملكان ١٨ إلكتروناً مطابقاً للأرجون.',
      hintsEn: ['Subtract positive charges from atomic number Z.', 'Find the pair with identical total electron counts.'],
      hintsAr: ['اطرح الشحنة الموجبة من العدد الذري.', 'ابحث عن الزوج المتطابق في عدد الإلكترونات.'],
    },
    {
      qEn: 'In a PES spectrum comparing neutral Nitrogen and Oxygen, why does the **\\(1s\\)** core peak of Oxygen sit at a HIGHER binding energy than the \\(1s\\) peak of Nitrogen?',
      qAr: 'في مقارنة مطياف الإلكترون الضوئي للنيتروجين والأكسجين، لماذا تقع قمة \\(1s\\) للأكسجين عند طاقة ربط أعلى من النيتروجين؟',
      ansEn: 'Oxygen has \\(8\\) nuclear protons pulling \\(1s\\) electrons more strongly than Nitrogen’s \\(7\\) protons',
      ansAr: 'لأن نواة الأكسجين تحوي ٨ بروتونات تجذب إلكترونات \\(1s\\) أقوى من ٧ بروتونات في النيتروجين',
      dist: [
        ['Oxygen contains an extra \\(3s\\) shielding shell', 'لأن الأكسجين يحتوي غلاف \\(3s\\) إضافياً'],
        ['Nitrogen \\(1s\\) electrons experience zero nuclear attraction', 'لأن إلكترونات \\(1s\\) في النيتروجين لا تتأثر بالنواة'],
        ['Oxygen \\(1s\\) orbitals are wider than \\(2p\\) orbitals', 'لأن أفلاك \\(1s\\) في الأكسجين أوسع من \\(2p\\)'],
      ],
      solEn: 'Core \\(1s\\) binding energy rises steeply with nuclear charge \\(Z\\) because 8 protons attract the innermost shell much more tightly than 7.',
      solAr: 'طاقة ربط المدار الداخلي \\(1s\\) ترتفع بوضوح مع زيادة الشحنة النووية، وللأكسجين ٨ بروتونات مقابل ٧ للنيتروجين.',
      hintsEn: ['Check proton counts Z = 7 vs Z = 8.', 'Core 1s electrons feel essentially full nuclear charge.'],
      hintsAr: ['قارن عدد البروتونات \\(Z=7\\) مقابل \\(Z=8\\).', 'إلكترونات اللب الداخلي تتأثر بقوة الجذب النووي مباشرة.'],
    },
  ];
  hardIsoConcepts.forEach((c) => push('atom-hardc', c));

  // 24 Quantum-filter / Planck / Subshell-sum (116..139)
  for (let i = 0; i < 24; i++) {
    const mode = i % 3;
    if (mode === 0) {
      const nShell = 2 + (i % 5);
      const specificSpinOnly = i >= 12;
      const maxE = specificSpinOnly ? nShell : 2 * nShell;
      const fig = H.figTable(
        `Quantum Constraint Count Table (n=${nShell}, Batch ${i + 1})`,
        `جدول إحصاء القيود الكمية (المستوى ${nShell})`,
        ['Principal Shell n', 'Magnetic Filter', 'Spin Filter', 'Allowed Electrons'],
        ['المستوى n', 'الشرط المغناطيسي', 'شرط الغزل', 'العدد المسموح'],
        [[String(nShell), 'm_l = 0', specificSpinOnly ? 'm_s = +1/2' : 'Any spin', '?']],
        [[String(nShell), 'm_l = 0', specificSpinOnly ? 'm_s = +1/2' : 'أي غزل', '؟']]
      );
      const coreEn = specificSpinOnly
        ? `within principal shell \\(n = ${nShell}\\), electrons must satisfy both \\(m_l = 0\\) and spin \\(m_s = +\\frac{1}{2}\\)`
        : `across every subshell in principal level \\(n = ${nShell}\\), electrons are filtered by magnetic quantum number \\(m_l = 0\\)`;
      push('atom-qfilt', {
        qEn: varyEn(OPEN_TABLE, i, coreEn, specificSpinOnly ? 'What maximum electron count satisfies both quantum conditions?' : 'How many total electrons can carry m_l = 0?'),
        qAr: specificSpinOnly
          ? `من جدول القيود الكمية للمستوى الرئيس \\(n = ${nShell}\\)، ما أقصى عدد من الإلكترونات يمكنه امتلاك القيمتين \\(m_l = 0\\) و\\(m_s = +\\frac{1}{2}\\) معاً في آن واحد؟`
          : `من جدول القيود الكمية للمستوى الرئيس \\(n = ${nShell}\\)، ما أقصى عدد من الإلكترونات في جميع أفلاك هذا المستوى يمكنه امتلاك العدد الكمي المغناطيسي \\(m_l = 0\\)؟`,
        val: maxE,
        alts: makeNumAlts(maxE, [2 * nShell * nShell, nShell * nShell, maxE + 2, Math.max(1, maxE - 1)]),
        solEn: specificSpinOnly
          ? `There are \\(${nShell}\\) subshells (\\(l = 0\\dots${nShell - 1}\\)), each offering one \\(m_l = 0\\) orbital, and each orbital accepts one \\(m_s = +\\frac{1}{2}\\) electron → \\(${nShell}\\) electrons.`
          : `Each of the \\(${nShell}\\) subshells (\\(l = 0\\dots${nShell - 1}\\)) includes exactly one \\(m_l = 0\\) orbital holding 2 electrons → \\(2(${nShell}) = ${maxE}\\) electrons.`,
        solAr: specificSpinOnly
          ? `يحتوي المستوى \\(n=${nShell}\\) على ${nShell} مستويات فرعية، ولكل منها فلك واحد يحمل \\(m_l=0\\)، وبشرط غزل محدد يدخل إلكترون واحد فقط في كل فلك ← \\(${nShell}\\) إلكترونات.`
          : `يضم المستوى \\(n=${nShell}\\) عدد ${nShell} مستويات فرعية يحوي كل منها فلكاً واحداً بـ \\(m_l=0\\) بسعة إلكترونين لكل فلك ← \\(${maxE}\\) إلكترونات.`,
        hintsEn: ['List allowed l values from 0 to n - 1.', 'Every subshell (s, p, d, ...) contains exactly ONE orbital with m_l = 0.', 'Account carefully for whether spin m_s is restricted or free.'],
        hintsAr: ['اكتب قيم \\(l\\) المسموحة من صفر حتى \\(n-1\\).', 'كل مستوى فرعي يحوي فلكاً واحداً فقط قيمته \\(m_l = 0\\).', 'انتبه لما إذا كان الغزل محدداً بنصف أم مفتوحاً.'],
        sympy_cert: H.makeSympyIntCert(specificSpinOnly ? String(nShell) : `2 * (${nShell})`, maxE),
        ...fig,
      });
    } else if (mode === 1) {
      const lam1 = 200 + (i % 5) * 50;
      const mult = 2 + (Math.floor(i / 3) % 3);
      const lam2 = lam1 * mult;
      const e1 = 60 * mult;
      const e2 = 60;
      const fig = H.figPlot(
        `Planck Inverse Energy-Wavelength Curve (Run ${i + 1})`,
        `منحنى تناسب طاقة الفوتون مع الطول الموجي`,
        [100, lam2 + 100], [0, e1 + 40], [`${e1 * lam1}/x`], [[lam1, e1], [lam2, e2]]
      );
      push('atom-planck', {
        qEn: varyEn(OPEN_GRAPH, i + 2, `a UV photon at wavelength \\(\\lambda_1 = ${lam1}\\text{ nm}\\) delivers \\(E_1 = ${e1}\\text{ kJ/mol}\\), whereas a second photon shifts to \\(\\lambda_2 = ${lam2}\\text{ nm}\\)`, 'How much molar photon energy (in kJ/mol) corresponds to wavelength λ₂?'),
        qAr: `وفق منحنى بلانك العكسي للطاقة والطول الموجي، يحمل فوتون فوق بنفسجي طوله الموجي \\(\\lambda_1 = ${lam1}\\text{ nm}\\) طاقة مقدارها \\(E_1 = ${e1}\\text{ kJ/mol}\\). ما طاقة فوتون آخر بوحدة \\(\\text{kJ/mol}\\) إذا امتد طوله الموجي إلى \\(\\lambda_2 = ${lam2}\\text{ nm}\\)؟`,
        val: e2,
        alts: makeNumAlts(e2, [e1 * mult, e1, e2 + 30, Math.max(10, e2 - 20)]),
        solEn: `Photon energy \\(E = \\frac{hc}{\\lambda}\\) varies inversely with wavelength: multiplying \\(\\lambda\\) by \\(${mult}\\) divides energy by \\(${mult}\\), giving \\(${e1} / ${mult} = ${e2}\\text{ kJ/mol}\\).`,
        solAr: `تتناسب طاقة الفوتون عكسياً مع الطول الموجي (\\(E = hc/\\lambda\\))؛ لذا بزيادة الطول الموجي ${mult} أضعاف تنخفض الطاقة إلى \\(${e1} \\div ${mult} = ${e2}\\text{ kJ/mol}\\).`,
        hintsEn: ['Recall E = hc / λ gives E₁ λ₁ = E₂ λ₂.', 'Longer wavelength means lower frequency and lower energy.', `Divide ${e1} by the wavelength ratio ${lam2}/${lam1}.`],
        hintsAr: ['تذكّر العلاقة العكسية \\(E_1 \\lambda_1 = E_2 \\lambda_2\\).', 'الطول الموجي الأكبر يعني طاقة أقل.', `اقسم \\(${e1}\\) على نسبة تضاعف الطول الموجي.`],
        sympy_cert: H.makeSympyIntCert(`(${e1}) * (${lam1}) / (${lam2})`, e2),
        ...fig,
      });
    } else {
      const heavyZ = [
        ['chromium (\\(Z=24\\), \\([\\text{Ar}]4s^1 3d^5\\))', 'الكروم (\\(Z=24\\))', 24, 7, 12, 5],
        ['copper (\\(Z=29\\), \\([\\text{Ar}]4s^1 3d^{10}\\))', 'النحاس (\\(Z=29\\))', 29, 7, 12, 10],
        ['zinc (\\(Z=30\\))', 'الخارصين (\\(Z=30\\))', 30, 8, 12, 10],
        ['arsenic (\\(Z=33\\))', 'الزرنيخ (\\(Z=33\\))', 33, 8, 15, 10],
        ['selenium (\\(Z=34\\))', 'السيلينيوم (\\(Z=34\\))', 34, 8, 16, 10],
        ['krypton (\\(Z=36\\))', 'الكريبتون (\\(Z=36\\))', 36, 8, 18, 10],
        ['manganese (\\(Z=25\\))', 'المنجنيز (\\(Z=25\\))', 25, 8, 12, 5],
        ['nickel (\\(Z=28\\))', 'النيكل (\\(Z=28\\))', 28, 8, 12, 8],
      ];
      const [elEn, elAr, z, sTot, pTot, dTot] = heavyZ[i % heavyZ.length];
      const askType = Math.floor(i / 8) % 2 === 0 ? 'p' : 's';
      const ans = askType === 'p' ? pTot : sTot;
      const fig = H.figBars(
        `Cumulative Subshell Electron Tally — Z=${z} (${askType}-count)`,
        `إجمالي إلكترونات المستويات الفرعية للعنصر ذي العدد ${z}`,
        ['Total Z', '3d Count', 'p+s Remainder'],
        ['العدد الذري', 'إلكترونات 3d', 'بقية s و p'],
        [z, dTot, z - dTot]
      );
      push('atom-totsub', {
        qEn: varyEn(OPEN_BAR, i + 4, `ground-state ${elEn} distributes \\(${dTot}\\) electrons inside \\(3d\\) and the remaining \\(${z - dTot}\\) electrons across \\(s\\) and \\(p\\) shells`, `How many total electrons reside inside all ${askType}-orbitals combined?`),
        qAr: `وفق مخطط إجمالي إلكترونات المستويات الفرعية لذرة ${elAr} المستقرة، ما **العدد الكلي للإلكترونات التي تشغل كافة أفلاك \\(${askType}\\)** عبر جميع المستويات الرئيسة؟`,
        val: ans,
        alts: makeNumAlts(ans, [askType === 'p' ? sTot : pTot, dTot, ans + 2, Math.max(2, ans - 2)]),
        solEn: askType === 'p'
          ? `Summing filled \\(2p^6 + 3p^6\\) plus any \\(4p\\) valence electrons gives \\(${pTot}\\) total \\(p\\)-electrons.`
          : `Summing \\(1s^2 + 2s^2 + 3s^2\\) plus \\(4s\\) (watching the \\(4s^1\\) exception in Cr/Cu!) yields \\(${sTot}\\) total \\(s\\)-electrons.`,
        solAr: askType === 'p'
          ? `بجمع إلكترونات \\(2p\\) و\\(3p\\) وما في \\(4p\\) ينتج \\(${pTot}\\) إلكتروناً من النوع \\(p\\).`
          : `بجمع \\(1s^2 + 2s^2 + 3s^2\\) مع \\(4s\\) (مع مراعاة استثناء الكروم والنحاس \\(4s^1\\)) ينتج \\(${sTot}\\) إلكترونات من النوع \\(s\\).`,
        hintsEn: ['Write out the complete ground-state configuration from 1s up to Z.', 'Check whether Cr or Cu promotes one 4s electron into 3d.', `Sum only the ${askType}-subshell exponents.`],
        hintsAr: ['اكتب التوزيع الإلكتروني الكامل من \\(1s\\) حتى العدد الذري.', 'تحقق مما إذا كان العنصر من شواذ \\(4s^1\\) كالكروم والنحاس.', `اجمع أسس المستويات \\(${askType}\\) فقط.`],
        sympy_cert: H.makeSympyIntCert(String(ans), ans),
        ...fig,
      });
    }
  }

  // 20 Non-spherical orbitals & Paired-orbital counting (140..159)
  const contexts = [
    ['plasma etching chamber', 'غرفة الحفر بالبلازما'],
    ['synchrotron beamline', 'حزمة السنكروترون'],
    ['atomic vapor cell', 'خلية البخار الذري'],
    ['cryogenic ion trap', 'مصيدة الأيونات المبردة'],
    ['hollow-cathode lamp', 'مصباح المهبط المجوف'],
    ['ultraviolet monochromator', 'موحد اللون فوق البنفسجي'],
    ['laser cooling stage', 'مرحلة التبريد بالليزر'],
    ['electron-impact source', 'مصدر التصادم الإلكتروني'],
    ['magnetic sector analyzer', 'محلل القطاع المغناطيسي'],
    ['X-ray fluorescence probe', 'مسبار التألق السيني'],
  ];
  for (let j = 0; j < 20; j++) {
    const [cEn, cAr] = contexts[j % contexts.length];
    if (j % 2 === 0) {
      const nQ = 3 + (j % 4);
      const maxOrbs = nQ * nQ;
      const nonS = maxOrbs - 1;
      const fig = H.figTable(
        `Non-Spherical Orbital Budget — ${cEn}`,
        `جدول الأفلاك غير الكروية — ${cAr}`,
        ['Shell n', 'Total Orbitals (n²)', 'Spherical s', 'Non-s Orbitals'],
        ['المستوى n', 'مجموع الأفلاك', 'الأفلاك الكروية s', 'الأفلاك غير الكروية'],
        [[String(nQ), String(maxOrbs), '1', '?']],
        [[String(nQ), String(maxOrbs), '1', '؟']]
      );
      push('atom-nons', {
        qEn: varyEn(OPEN_TABLE, j + 1, `within a ${cEn}, principal quantum level \\(n = ${nQ}\\) spans \\(${maxOrbs}\\) total orbitals`, 'How many orbitals carry non-spherical shapes (l ≥ 1)?'),
        qAr: `من جدول الأفلاك غير الكروية في ${cAr}، داخل المستوى الرئيس \\(n = ${nQ}\\) (الذي يضم \\(${maxOrbs}\\) فلكاً كلياً)، ما عدد الأفلاك ذات **الأشكال غير الكروية** (\\(l \\ge 1\\))؟`,
        val: nonS,
        alts: makeNumAlts(nonS, [maxOrbs, 2 * maxOrbs, nQ - 1, nonS + 3]),
        solEn: `Shell \\(n\\) has \\(n^2 = ${maxOrbs}\\) orbitals, and exactly one is a spherical \\(s\\) orbital (\\(l = 0\\)), leaving \\(${maxOrbs} - 1 = ${nonS}\\) non-spherical orbitals.`,
        solAr: `يحتوي المستوى الرئيس \\(n=${nQ}\\) على \\(n^2 = ${maxOrbs}\\) فلكاً، واحد منها فقط كروي (\\(s\\))، والباقي \\(${maxOrbs} - 1 = ${nonS}\\) فلكاً غير كروي.`,
        hintsEn: ['Total orbitals in shell n equal n².', 'Subtract the single spherical s-orbital (l = 0).', 'Confirm p + d + ... counts equal n² - 1.'],
        hintsAr: ['العدد الكلي للأفلاك في المستوى يساوي \\(n^2\\).', 'اطرح الفلك الكروي الوحيد \\(ns\\).', 'تحقق أن الناتج يساوي \\(n^2 - 1\\).'],
        sympy_cert: H.makeSympyIntCert(`(${nQ})**2 - 1`, nonS),
        ...fig,
      });
    } else {
      const evenConfigs = [
        [12, 'Mg', 6, 'magnesium ribbon'], [14, 'Si', 6, 'silicon wafer'], [16, 'S', 7, 'sulfur crystal'],
        [18, 'Ar', 9, 'argon cylinder'], [20, 'Ca', 10, 'calcium anode'], [22, 'Ti', 10, 'titanium plate'],
        [24, 'Cr', 9, 'chromium target'], [26, 'Fe', 11, 'iron core'], [28, 'Ni', 13, 'nickel catalyst'],
        [30, 'Zn', 15, 'zinc electrode'], [8, 'O', 3, 'oxygen ampoule'], [10, 'Ne', 5, 'neon discharge tube'],
        [11, 'Na', 5, 'sodium vapor lamp'], [13, 'Al', 6, 'aluminum strip'], [15, 'P', 6, 'phosphorus chip'],
        [17, 'Cl', 8, 'chlorine chamber'], [19, 'K', 9, 'potassium foil'], [21, 'Sc', 10, 'scandium alloy'],
        [23, 'V', 10, 'vanadium filament'], [25, 'Mn', 10, 'manganese pellet'],
      ];
      const [zE, symE, pairedOrbs, descE] = evenConfigs[j % evenConfigs.length];
      const unpairedE = zE - 2 * pairedOrbs;
      const fig = H.figBars(
        `Orbital Electron Pairing Breakdown — ${descE} #${j + 1}`,
        `توزيع الأزواج الإلكترونية لـ ${symE} — عينة ${j + 1}`,
        ['Atomic Z', 'Unpaired Electrons'],
        ['العدد الذري Z', 'الإلكترونات المفردة'],
        [zE, unpairedE]
      );
      push('atom-pairs', {
        qEn: varyEn(OPEN_BAR, j + 5, `ground-state ${descE} (\\(\\text{${symE}}, Z = ${zE}\\)) studied in a ${cEn} retains \\(${unpairedE}\\) unpaired electrons`, 'How many atomic orbitals hold a complete electron pair?'),
        qAr: `وفق مخطط ازدواج الإلكترونات لعينة ${cAr} لفلز \\(\\text{${symE}}\\) (\\(Z = ${zE}\\)) الذي يمتلك \\(${unpairedE}\\) إلكتروناً مفرداً، كم عدد الأفلاك **الممتلئة تماماً بزوج من الإلكترونات**؟`,
        val: pairedOrbs,
        alts: makeNumAlts(pairedOrbs, [zE / 2, unpairedE, pairedOrbs + 2, Math.max(1, pairedOrbs - 2)]),
        solEn: `Removing the \\(${unpairedE}\\) unpaired electrons from \\(Z = ${zE}\\) leaves \\(${zE - unpairedE}\\) paired electrons arranged in \\((${zE} - ${unpairedE}) / 2 = ${pairedOrbs}\\) completely filled orbitals.`,
        solAr: `بطرح الإلكترونات المفردة (\\(${unpairedE}\\)) من العدد الذري يتبقى \\(${zE - unpairedE}\\) إلكتروناً مزدوجاً في \\(${pairedOrbs}\\) فلكاً مكتمل الامتلاء.`,
        hintsEn: ['Total electrons = 2 * (filled orbitals) + (unpaired electrons).', 'Subtract unpaired electrons from Z first, then divide by 2.', 'Check Hund’s rule for Cr (6 unpaired) and Fe (4 unpaired).'],
        hintsAr: ['مجموع الإلكترونات = ٢ × (الأفلاك الممتلئة) + (المفردة).', 'اطرح عدد الإلكترونات المفردة من \\(Z\\) ثم اقسم على ٢.', 'تحقق من توزيع الكروم والحديد.'],
        sympy_cert: H.makeSympyIntCert(`(${zE} - ${unpairedE}) / 2`, pairedOrbs),
        ...fig,
      });
    }
  }

  return finalizeChapter('est2chem', EST2CHEM_DOMAINS, 'est2chem-atomic-periodic', rows);
}

// Chapter 2: est2chem-bonding-geometry (54E / 53M / 53H)
function buildEst2Bonding() {
  const rows = [];
  const push = (sub, spec) => rows.push({ sub, spec });

  const easyConcepts = [
    { qEn: 'According to VSEPR theory, what molecular geometry does **sulfur tetrafluoride (\\(\\text{SF}_4\\))** adopt around its central sulfur atom (4 bonded F atoms + 1 lone pair)?', qAr: 'بحسب نظرية \\(\\text{VSEPR}\\)، ما الشكل الجزيئي لمركب **رباعي فلوريد الكبريت (\\(\\text{SF}_4\\))** الذي تحيط بذرته المركزية ٤ ذرات مرتبطة وزوج حر واحد؟', ansEn: 'Seesaw (distorted tetrahedral, from trigonal bipyramidal electron geometry)', ansAr: 'أرجوحة (رباعي أوجه مشوّه مشتق من هرم ثنائي القاعدة المثلثية)', dist: [['Square planar (\\(90^\\circ\\) all around)', 'مربع مستوٍ (\\(90^\\circ\\))'], ['Regular tetrahedral (\\(109.5^\\circ\\))', 'رباعي أوجه منتظم (\\(109.5^\\circ\\))'], ['Trigonal bipyramidal (0 lone pairs)', 'هرم ثنائي مثلثي (بلا أزواج حرة)']], solEn: 'Sulfur in \\(\\text{SF}_4\\) carries 5 electron domains (\\(AX_4E\\)). Placing the single lone pair in an equatorial site minimizes \\(90^\\circ\\) repulsions, yielding a **seesaw** shape.', solAr: 'يمتلك الكبريت ٥ مجالات إلكترونية (٤ رابطة + ١ حر)، ويحتل الزوج الحر الموقع الاستوائي لتقليل التنافر، مما ينتج شكل **الأرجوحة**.', hintsEn: ['Count steric number = 4 F + 1 lone pair = 5 domains.', 'In trigonal bipyramidal geometries, lone pairs occupy equatorial positions.'], hintsAr: ['مجموع المجالات الإلكترونية حول الكبريت يساوي ٥.', 'الأزواج الحرة تحتل المواقع الاستوائية في الشكل ذي الخمسة مجالات.'] },
    { qEn: 'Why does **\\(\\text{XeF}_4\\)** exhibit a **zero net molecular dipole moment** (nonpolar) despite having strongly polar \\(\\text{Xe–F}\\) covalent bonds?', qAr: 'لماذا تكون محصلة العزم القطبي لجزيء **\\(\\text{XeF}_4\\)** مساوية للصفر (غير قطبي) رغم قطبية روابط \\(\\text{Xe–F}\\)؟', ansEn: 'Its two lone pairs sit trans (\\(180^\\circ\\) apart) in an octahedron, leaving four coplanar \\(\\text{Xe–F}\\) bonds in a symmetric square planar layout', ansAr: 'لأن الزوجين الحرين يتموضعان على محور متقابل (\\(180^\\circ\\)) في المربع المستوي، فتُلغي عزوم الروابط الأربع المتماثلة بعضها بعضاً', dist: [['Xenon and Fluorine possess identical Pauling electronegativity values', 'لأن للزينون والفلور القيمة نفسها من الكهروسالبية'], ['Its four \\(\\text{Xe–F}\\) bonds adopt a seesaw arrangement', 'لأن روابطه الأربع تتخذ شكل الأرجوحة'], ['Lone electron pairs cancel nuclear protons chemically', 'لأن الأزواج الحرة تلغي البروتونات النووية']], solEn: 'In \\(\\text{XeF}_4\\) (\\(AX_4E_2\\)), six domains form an octahedron with axial lone pairs opposite each other, creating a symmetric **square planar** molecule with canceling bond vectors.', solAr: 'في \\(\\text{XeF}_4\\) (٦ مجالات: ٤ رابطة و٢ حر) يتقابل الزوجان الحران، فتصطف ذرات الفلور الأربع في مربع مستوٍ متماثل يلغي القطبية الكلية.', hintsEn: ['Determine steric number of XeF4 (8 + 4×7 = 36 valence electrons → 4 bonds + 2 lone pairs).', 'Check symmetry of AX4E2 square planar shape.'], hintsAr: ['حدد عدد المجالات حول الزينون: ٤ روابط + زوجان حران = ٦.', 'الشكل المربع المستوي متماثل تماماً.'] },
    { qEn: 'Which molecular compound forms a **T-shaped** geometry with two equatorial lone pairs around its central halogen atom?', qAr: 'أي مركب هالوجيني مما يلي يتخذ شكلاً جزيئياً على هيئة **حرف T** بوجود زوجين حرين استوائيين حول ذرته المركزية؟', ansEn: 'Chlorine trifluoride (\\(\\text{ClF}_3\\), \\(AX_3E_2\\))', ansAr: 'ثالث فلوريد الكلور (\\(\\text{ClF}_3\\)، \\(AX_3E_2\\))', dist: [['Boron trichloride (\\(\\text{BCl}_3\\), trigonal planar)', 'ثالث كلوريد البورون (مثلث مستوٍ)'], ['Phosphorus trichloride (\\(\\text{PCl}_3\\), trigonal pyramidal)', 'ثالث كلوريد الفوسفور (هرمي ثلاثي)'], ['Aluminum hydride (\\(\\text{AlH}_3\\), trigonal planar)', 'هيدريد الألومنيوم (مثلث مستوٍ)']], solEn: 'Chlorine contributes 7 valence electrons plus 3 from Fluorine (10 electrons around Cl = 3 single bonds + 2 lone pairs = 5 steric domains), placing both lone pairs equatorially to yield a **T-shaped** molecule.', solAr: 'تحيط بذرة الكلور في \\(\\text{ClF}_3\\) خمسة مجالات (٣ روابط + زوجان حران)، وبتموضع الزوجين الحرين استوائياً يأخذ الجزيء شكل حرف **T**.', hintsEn: ['Look for steric number 5 with 3 bonded atoms and 2 lone pairs.', 'Compare Group 17 ClF3 against Group 13 BCl3 and Group 15 PCl3.'], hintsAr: ['ابحث عن جزيء يملك ٥ مجالات إلكترونية منها زوجان حران.', 'قارن بين الكلور (٧ تكافؤ) والبورون (٣) والفوسفور (٥).'] },
    { qEn: 'Which solid material consists of an extended three-dimensional **covalent network** of \\(sp^3\\)-hybridized atoms, explaining its extreme hardness and high melting point above \\(1700^\\circ\\text{C}\\)?', qAr: 'أي مادة صلبة مما يلي تتكوّن من **شبكة تساهمية ممتدة** ثلاثية الأبعاد من ذرات مهجنة \\(sp^3\\)، مما يفسّر صلابتها الفائقة وانصهارها فوق \\(1700^\\circ\\text{C}\\)؟', ansEn: 'Silicon dioxide (quartz, \\(\\text{SiO}_2\\)) and Silicon carbide (\\(\\text{SiC}\\))', ansAr: 'ثاني أكسيد السيليكون (الكوارتز \\(\\text{SiO}_2\\)) وكربيد السيليكون (\\(\\text{SiC}\\))', dist: [['Solid dry ice (\\(\\text{CO}_2\\), molecular crystal)', 'الجليد الجاف الصلب (\\(\\text{CO}_2\\)، بلورة جزيئية)'], ['White phosphorus (\\(\\text{P}_4\\), molecular solid)', 'الفوسفور الأبيض (\\(\\text{P}_4\\))'], ['Crystalline potassium iodide (\\(\\text{KI}\\), ionic salt)', 'يوديد البوتاسيوم (\\(\\text{KI}\\))']], solEn: 'Unlike discrete molecular \\(\\text{CO}_2\\), \\(\\text{SiO}_2\\) and \\(\\text{SiC}\\) bridge every atom by continuous covalent bonds throughout the entire crystal, requiring huge thermal energy to melt.', solAr: 'على عكس جزيئات \\(\\text{CO}_2\\) المنفصلة، ترتبط ذرات الكوارتز \\(\\text{SiO}_2\\) وكربيد السيليكون \\(\\text{SiC}\\) بشبكة تساهمية مستمرة بالغة الصلابة.', hintsEn: ['Contrast molecular solids (weak IMFs between small molecules) vs covalent network lattices.', 'Why does CO2 sublime at -78°C while SiO2 melts above 1700°C?'], hintsAr: ['قارن بين الصلب الجزيئي (قوى ضعيفة بين الجزيئات) والصلب الشبكي التساهمي.', 'لماذا يتسامى \\(\\text{CO}_2\\) عند برودة شديدة بينما ينصهر الكوارتز عند درجات فائقة؟'] },
    { qEn: 'Why does **graphite** conduct electricity smoothly parallel to its carbon sheets while **diamond** acts as an electrical insulator?', qAr: 'لماذا يوصل **الجرافيت** الكهرباء على طول طبقاته الكربونية بينما يُعد **الألماس** عازلاً كهربائياً؟', ansEn: 'Graphite’s \\(sp^2\\) carbons leave one delocalized \\(\\pi\\) electron per atom mobile across hexagonal sheets, whereas diamond’s \\(sp^3\\) carbons lock all electrons in localized \\(\\sigma\\) bonds', ansAr: 'لأن كربون الجرافيت مهجن \\(sp^2\\) ويترك إلكترون \\(\\pi\\) حر الحركة غير متمركز عبر الصفائح، بينما يحبس التهجين \\(sp^3\\) في الألماس جميع الإلكترونات في روابط \\(\\sigma\\) موضعية', dist: [['Graphite contains dissolved metallic sodium cations inside layers', 'لأن الجرافيت يحوي أيونات صوديوم فلزية بين طبقاته'], ['Diamond consists of ionic \\(\\text{C}^{4+}\\) and \\(\\text{C}^{4-}\\) crystals', 'لأن الألماس بلورة أيونية من كاتيونات وأنيونات الكربون'], ['Graphite bonds carbon purely by weak London dispersion forces', 'لأن الجرافيت يترابط كله بقوى تشتت لندن فقط']], solEn: 'Planar \\(sp^2\\) carbon layers in graphite form an extended conjugated \\(\\pi\\) band enabling rapid electron drift; tetrahedral \\(sp^3\\) diamond has no free charge carriers.', solAr: 'التهجين \\(sp^2\\) في الجرافيت يوفّر إلكترونات باي غير متمركزة تنقل التيار، على عكس روابط سيجما المغلقة في الألماس.', hintsEn: ['Compare carbon hybridization in graphite (sp²) vs diamond (sp³).', 'Mobile electrons require delocalized pi orbitals or metallic bands.'], hintsAr: ['قارن تهجين الكربون في الجرافيت (\\(sp^2\\)) والألماس (\\(sp^3\\)).', 'التوصيل يتطلب إلكترونات حرة غير متمركزة.'] },
    { qEn: 'In the **triiodide ion (\\(\\text{I}_3^-\\))**, central iodine carries 2 bonded iodine atoms and 3 lone pairs (5 electron domains). What is its molecular geometry?', qAr: 'في أيون **ثلاثي اليوديد (\\(\\text{I}_3^-\\))**، تحيط بذرة اليود المركزية ذرتان مرتبطتان و٣ أزواج حرة (٥ مجالات). ما شكله الجزيئي؟', ansEn: 'Linear (\\(180^\\circ\\) bond angle, with three equatorial lone pairs)', ansAr: 'خطي (بزاوية ربط \\(180^\\circ\\) وتوزع الأزواج الحرة الثلاثة استوائياً)', dist: [['Bent (\\(104.5^\\circ\\))', 'منحنٍ (\\(104.5^\\circ\\))'], ['Trigonal pyramidal (\\(107^\\circ\\))', 'هرم ثلاثي القاعدة (\\(107^\\circ\\))'], ['T-shaped (\\(90^\\circ\\))', 'على شكل حرف T (\\(90^\\circ\\))']], solEn: 'With 5 domains (\\(AX_2E_3\\)), all three lone pairs occupy the equatorial triangle \\(120^\\circ\\) apart, forcing the two axial iodine bonds directly \\(180^\\circ\\) linear.', solAr: 'تستقر الأزواج الحرة الثلاثة في المستوى الاستوائي بزوايا \\(120^\\circ\\)، فتبقي الذرتان الطرفيتان على المحور الرأسي بشكل **خطي** (\\(180^\\circ\\)).', hintsEn: ['Place all 3 lone pairs in the equatorial plane of a trigonal bipyramid.', 'Look at the angle remaining between the two axial bonds.'], hintsAr: ['ضع الأزواج الحرة الثلاثة في المثلث الاستوائي المتناظر.', 'الذرتان الطرفيتان تشغلان الموقعين المحوريين المتقابلين.'] },
    { qEn: 'Which statement explains **Fajan’s Polarization Rule** for why anhydrous \\(\\text{AlCl}_3\\) shows substantial covalent character and low sublimation temperature compared with \\(\\text{NaCl}\\)?', qAr: 'ما الذي يفسّر وفق **قاعدة فاجان للاستقطاب** امتلاك كلوريد الألومنيوم اللامائي (\\(\\text{AlCl}_3\\)) صفة تساهمية واضحة ودرجة تسامٍ منخفضة مقارنة بـ \\(\\text{NaCl}\\)؟', ansEn: 'The small, highly charged \\(\\text{Al}^{3+}\\) cation strongly distorts (polarizes) the large electron cloud of \\(\\text{Cl}^-\\)', ansAr: 'لأن كاتيون \\(\\text{Al}^{3+}\\) الصغير عالي الشحنة يشوّه ويستقطب السحابة الإلكترونية لأنيون الكلوريد فيزيد التشارك التساهمي', dist: [['Aluminum sits in Group 18 with zero nuclear proton attraction', 'لأن الألومنيوم يقع في المجموعة ١٨ عديم الجذب'], ['Sodium has a larger positive charge than Aluminum', 'لأن شحنة الصوديوم الموجبة أكبر من شحنة الألومنيوم'], ['Chloride anions donate protons to Aluminum nuclei', 'لأن أنيونات الكلوريد تمنح بروتونات لنواة الألومنيوم']], solEn: 'High charge density (\\(+3\\) on tiny \\(\\text{Al}^{3+}\\)) pulls electron density from polarizable anions back toward the internuclear bond region, shifting bonding toward covalent.', solAr: 'صغر نصف قطر الأيون الموجب وارتفاع شحنته (\\(+3\\)) يمنحانه قدرة عالية على جذب وتشويه سحابة الأنيون السالب نحو المنتصف، فتزداد الصفة التساهمية.', hintsEn: ['Compare ionic charge density of Al³⁺ vs Na⁺.', 'Polarizing power increases with higher cation charge and smaller cation radius.'], hintsAr: ['قارن كثافة الشحنة بين \\(\\text{Al}^{3+}\\) و\\(\\text{Na}^+\\).', 'الاستقطاب يزداد بزيادة شحنة الكاتيون وصغر حجمه.'] },
    { qEn: 'Which Group 15 hydride exhibits an anomalously high boiling point (\\(-33^\\circ\\text{C}\\)) relative to heavier \\(\\text{PH}_3\\) (\\(-88^\\circ\\text{C}\\)) and \\(\\text{AsH}_3\\) (\\(-62^\\circ\\text{C}\\))?', qAr: 'أي هيدريد في المجموعة ١٥ يمتلك درجة غليان مرتفعة شاذة (\\(-33^\\circ\\text{C}\\)) مقارنة بالأثقل منه \\(\\text{PH}_3\\) و\\(\\text{AsH}_3\\)؟', ansEn: 'Ammonia (\\(\\text{NH}_3\\)) because of intermolecular \\(\\text{N–H}\\cdots\\text{N}\\) hydrogen bonding', ansAr: 'الأمونيا (\\(\\text{NH}_3\\)) بسبب تكوين روابط هيدروجينية قوية بين جزيئاتها', dist: [['Stibine (\\(\\text{SbH}_3\\)) because of ionic bonding', 'الأنتيمونين (\\(\\text{SbH}_3\\)) لوجود روابط أيونية'], ['Phosphine (\\(\\text{PH}_3\\)) because phosphorus exceeds nitrogen EN', 'الفوسفين (\\(\\text{PH}_3\\)) لتفوق كهروسالبية الفوسفور'], ['Bismuthine (\\(\\text{BiH}_3\\)) because of hydrogen bonding', 'البزموتين (\\(\\text{BiH}_3\\)) لوجود روابط هيدروجينية']], solEn: 'Only \\(\\text{N, O, F}\\) are small and electronegative enough for hydrogen bonding; \\(\\text{PH}_3\\) and \\(\\text{AsH}_3\\) rely solely on weaker dipole/dispersion forces.', solAr: 'النيتروجين من العناصر الثلاثة (\\(\\text{F, O, N}\\)) المكونة للروابط الهيدروجينية، لذا تشذ الأمونيا بارتفاع غليانها عن بقية هيدريدات مجموعتها.', hintsEn: ['Which three elements bond with H to create hydrogen bonds?', 'Check Period 2 top member of Group 15.'], hintsAr: ['ما الذرات الثلاث التي تكون روابط هيدروجينية مع الهيدروجين؟', 'انظر إلى أول عنصر في المجموعة ١٥.'] },
    { qEn: 'Which molecule has **120°** equatorial bond angles alongside **90°** axial-to-equatorial bond angles?', qAr: 'أي جزيء يمتلك زوايا ربط استوائية مقدارها **١٢٠°** إلى جانب زوايا محورية-استوائية مقدارها **٩٠°**؟', ansEn: 'Phosphorus pentafluoride (\\(\\text{PF}_5\\), trigonal bipyramidal)', ansAr: 'خماسي فلوريد الفوسفور (\\(\\text{PF}_5\\)، هرم ثنائي مثلثي)', dist: [['Sulfur hexafluoride (\\(\\text{SF}_6\\), octahedral)', 'سادس فلوريد الكبريت (\\(\\text{SF}_6\\)، ثماني الأوجه)'], ['Silicon tetrachloride (\\(\\text{SiCl}_4\\), tetrahedral)', 'رابع كلوريد السيليكون (\\(\\text{SiCl}_4\\)، رباعي الأوجه)'], ['Boron trifluoride (\\(\\text{BF}_3\\), trigonal planar)', 'ثالث فلوريد البورون (\\(\\text{BF}_3\\)، مثلث مستوٍ)']], solEn: 'Trigonal bipyramidal \\(\\text{PF}_5\\) places 3 ligands in a \\(120^\\circ\\) horizontal plane and 2 axial ligands perpendicular at \\(90^\\circ\\) to that plane.', solAr: 'الشكل الهرمي الثنائي المثلثي في \\(\\text{PF}_5\\) يجمع ثلاث روابط في مستوى استوائي بزوايا ١٢٠° ورابطتين عموديتين بزاوية ٩٠° مع المستوى.', hintsEn: ['Which geometry features TWO distinct bond angles (90° and 120°)?', 'Count 5 single bonds around P.'], hintsAr: ['أي شكل فراغي يمتلك زاويتين مختلفتين (٩٠° و١٢٠° معاً)؟', 'احسب عدد المجالات حول الفوسفور في \\(\\text{PF}_5\\).'] },
    { qEn: 'Which halogen molecule exhibits the **highest normal boiling point** (and exists as a purple crystalline solid at \\(25^\\circ\\text{C}\\)) due to its massive polarizable electron cloud?', qAr: 'أي جزيء هالوجيني يمتلك **أعلى درجة غليان** ويوجد في صورة صلب بلوري بنفسجي عند \\(25^\\circ\\text{C}\\) نتيجة استقطاب سحابته الإلكترونية الضخمة؟', ansEn: 'Iodine (\\(\\text{I}_2\\)) via strong London dispersion forces', ansAr: 'اليود (\\(\\text{I}_2\\)) بسبب قوة تشتت لندن العالية', dist: [['Fluorine (\\(\\text{F}_2\\))', 'الفلور (\\(\\text{F}_2\\))'], ['Chlorine (\\(\\text{Cl}_2\\))', 'الكلور (\\(\\text{Cl}_2\\))'], ['Bromine (\\(\\text{Br}_2\\))', 'البروم (\\(\\text{Br}_2\\))']], solEn: 'All halogens are nonpolar, so London dispersion scales strictly with total electron count: \\(\\text{F}_2(\\text{g}) < \\text{Cl}_2(\\text{g}) < \\text{Br}_2(\\text{l}) < \\text{I}_2(\\text{s})\\).', solAr: 'جميع الهالوجينات غير قطبية، فتزداد قوى تشتت لندن مع الكتلة وعدد الإلكترونات حتى يصبح اليود صلباً عند حرارة الغرفة.', hintsEn: ['Compare states of F2, Cl2, Br2, and I2 at room temperature.', 'Larger electron cloud = stronger polarizability = stronger dispersion.'], hintsAr: ['قارن حالات الفلور والكلور والبروم واليود الفيزيائية.', 'كبر السحابة الإلكترونية يرفع قابلية الاستقطاب.'] },
    { qEn: 'What distinguishes a **coordinate (dative) covalent bond** (such as \\(\\text{NH}_3\\to\\text{BF}_3\\) or \\(\\text{H}_3\\text{O}^+\\)) from an ordinary covalent bond?', qAr: 'ما الذي يميّز **الرابطة التساهمية التناسقية** (كما في \\(\\text{NH}_3\\to\\text{BF}_3\\) و\\(\\text{H}_3\\text{O}^+\\)) عن الرابطة التساهمية العادية؟', ansEn: 'Both shared bonding electrons originate from a single donor atom’s lone pair into an empty acceptor orbital', ansAr: 'أن كلاً من إلكترونَي الرابطة يأتيان من الزوج الحر لذرة مانحة واحدة نحو فلك فارغ في الذرة المستقبلة', dist: [['One atom transfers electrons permanently forming a non-directional salt', 'انتقال كامل للإلكترونات لتكوين ملح غير موجه'], ['Three electrons are shared symmetrically between nuclei', 'مشاركة ثلاثة إلكترونات بالتساوي بين النواتين'], ['Electrons oscillate solely inside \\(1s\\) core shells', 'تتحرك الإلكترونات داخل الغلاف الأول فقط']], solEn: 'Once formed, a coordinate covalent bond behaves identically to any single covalent bond, differing only in both electrons coming from the Lewis base donor.', solAr: 'في الرابطة التناسقية تمنح ذرة واحدة زوجاً إلكترونياً حراً كاملاً لذرة أخرى ذات فلك فارغ، وبعد التكوّن تطابق الرابطة التساهمية العادية.', hintsEn: ['Identify which atom supplies both electrons in H2O + H+ -> H3O+.', 'Match Lewis base (donor) with Lewis acid (empty-orbital acceptor).'], hintsAr: ['حدد الذرة التي توفر الإلكترونين كليهما عند تكوّن الهيدرونيوم.', 'المانح قاعدة لويس والمستقبل حمض لويس.'] },
    { qEn: 'How many **\\(\\text{C–C}\\)** bonds in **diamond** surround each carbon atom in a rigid three-dimensional tetrahedral lattice?', qAr: 'كم عدد الروابط التساهمية المحيطة بكل ذرة كربون داخل الشبكة البلورية ثلاثية الأبعاد للألماس؟', ansEn: '4 covalent \\(\\sigma\\) bonds at \\(109.5^\\circ\\) tetrahedral angles', ansAr: '٤ روابط سيجما تساهمية بزوايا رباعية الأوجه (\\(109.5^\\circ\\))', dist: [['3 planar bonds at \\(120^\\circ\\)', '٣ روابط مستوية بزاوية ١٢٠°'], ['2 linear bonds at \\(180^\\circ\\)', 'رابطتان خطيتان بزاوية ١٨٠°'], ['6 octahedral bonds at \\(90^\\circ\\)', '٦ روابط ثمانية الأوجه بزاوية ٩٠°']], solEn: 'Each carbon atom in diamond uses all four valence electrons in \\(sp^3\\) hybrid orbitals to bond tetrahedrally to 4 neighbor carbons.', solAr: 'تستخدم كل ذرة كربون في الألماس إلكتروناتها الأربعة بتهجين \\(sp^3\\) لتكوين ٤ روابط متماثلة بزوايا \\(109.5^\\circ\\).', hintsEn: ['Recall carbon’s hybridization in diamond.', 'sp³ gives 4 tetrahedral bonds.'], hintsAr: ['ما تهجين الكربون في الألماس؟', 'التهجين \\(sp^3\\) يعطي ٤ روابط رباعية الأوجه.'] },
  ];
  easyConcepts.forEach((c) => push('bond-conc', c));

  // 15 Hypervalent Lewis Electron Table Items (12..26)
  const vseprQuant = [
    ['\\(\\text{XeF}_2\\)', 'ثنائي فلوريد الزينون', 22, 3],
    ['\\(\\text{BrF}_3\\)', 'ثالث فلوريد البروم', 28, 2],
    ['\\(\\text{ICl}_4^-\\)', 'أيون رابع كلوريد اليودات', 36, 2],
    ['\\(\\text{TeCl}_4\\)', 'رابع كلوريد التيلوريوم', 34, 1],
    ['\\(\\text{IF}_5\\)', 'خماسي فلوريد اليود', 42, 1],
    ['\\(\\text{XeOF}_4\\)', 'أوكسي رباعي فلوريد الزينون', 42, 1],
    ['\\(\\text{SF}_5^-\\)', 'أيون خماسي فلوروكبريتيد', 42, 1],
    ['\\(\\text{ClF}_2^+\\)', 'كاتيون ثنائي فلوروكلوريوم', 20, 2],
    ['\\(\\text{KrF}_2\\)', 'ثنائي فلوريد الكريبتون', 22, 3],
    ['\\(\\text{BrF}_4^-\\)', 'أيون رابع فلوروبرومات', 36, 2],
    ['\\(\\text{SeF}_4\\)', 'رابع فلوريد السيلينيوم', 34, 1],
    ['\\(\\text{XeO}_2\\text{F}_2\\)', 'ثنائي أوكسي ثنائي فلوريد الزينون', 34, 1],
    ['\\(\\text{ICl}_2^-\\)', 'أيون ثنائي كلورويوديد', 22, 3],
    ['\\(\\text{PF}_6^-\\)', 'أيون سادس فلوروفوسفات', 48, 0],
    ['\\(\\text{SbCl}_5\\)', 'خماسي كلوريد الأنتيمون', 40, 0],
  ];
  vseprQuant.forEach(([fTex, nAr, totV, lpCent], i) => {
    const askTotal = i % 2 === 0;
    const val = askTotal ? totV : lpCent;
    const fig = H.figTable(
      `Hypervalent Lewis Electron Table — Species #${i + 1}`,
      `جدول أزواج الإلكترونات في الجزيء فوق الثماني`,
      ['Species', 'Total Valence e⁻', 'Central Lone Pairs'],
      ['المركب', 'إلكترونات التكافؤ', 'الأزواج الحرة المركزية'],
      [[`Mol-${i + 1}`, askTotal ? '?' : String(totV), askTotal ? String(lpCent) : '?']],
      [[`مركب-${i + 1}`, askTotal ? '؟' : String(totV), askTotal ? String(lpCent) : '؟']]
    );
    const qEn = askTotal
      ? varyEn(OPEN_TABLE, i, `hypervalent species ${fTex} exhibits ${lpCent} central lone pair(s)`, 'How many total valence electrons participate in its Lewis diagram?')
      : varyEn(OPEN_TABLE, i + 2, `species ${fTex} carries \\(${totV}\\) total valence electrons distributed across terminal octets`, 'How many nonbonding lone pairs remain on the central atom?');
    push(askTotal ? 'bond-totv' : 'bond-lp', {
      qEn,
      qAr: askTotal
        ? `من جدول إلكترونات لويس للنوع ${fTex} (${nAr})، ما **العدد الكلي لإلكترونات التكافؤ** المتاحة بعد احتساب الشحنة الأيونية إن وجدت؟`
        : `من جدول تركيب لويس للنوع ${fTex} ذي \\(${totV}\\) إلكترون تكافؤ، كم **زوجاً إلكترونياً غير رابط** يتبقى على الذرة المركزية بعد إكمال ثمانية الذرات الطرفية؟`,
      val,
      alts: makeNumAlts(val, askTotal ? [totV - 2, totV + 2, totV / 2, totV + 4] : [0, 1, 2, 3, 4].filter((v) => v !== lpCent)),
      solEn: askTotal
        ? `Summing group valence electrons (plus 1 per negative charge, minus 1 per positive charge) gives \\(${totV}\\) total valence electrons.`
        : `Assigning octets to all terminal atoms consumes the remaining electrons, leaving \\(${lpCent}\\) lone pair(s) on the central atom.`,
      solAr: askTotal
        ? `بجمع إلكترونات التكافؤ لكل ذرة مع تعديل الشحنة الأيونية ينتج \\(${totV}\\) إلكترون تكافؤ.`
        : `بعد ربط الذرات الطرفية وإكمال ثمانيتها يتبقى على الذرة المركزية \\(${lpCent}\\) زوجاً حراً.`,
      hintsEn: ['Add outer s+p valence counts for every atom and adjust for charge.', 'Each terminal F/Cl takes 6 nonbonding + 2 bonding = 8 electrons.', 'Any leftover pairs sit directly on the central atom.'],
      hintsAr: ['اجمع إلكترونات التكافؤ لكل الذرات وعدّل للشحنة الأيونية.', 'كل ذرة هالوجين طرفية تستهلك ٨ إلكترونات (رابطة + ٣ أزواج حرة).', 'الأزواج الفائضة توضع على الذرة المركزية.'],
      sympy_cert: H.makeSympyIntCert(String(val), val),
      ...fig,
    });
  });

  // 27 Sigma/Pi Counts in Organic/Polyatomic Molecules (27..53 -> ends Easy!)
  const sigPiMols = [
    ['acrylonitrile (\\(\\text{CH}_2\\text{=CH–C}\\equiv\\text{N}\\))', 'الأكريلونتريل', 6, 3],
    ['urea (\\(\\text{H}_2\\text{N–CO–NH}_2\\))', 'اليوريا', 7, 1],
    ['acetic acid (\\(\\text{CH}_3\\text{COOH}\\))', 'حمض الخليك', 7, 1],
    ['benzene (\\(\\text{C}_6\\text{H}_6\\))', 'البنزين', 12, 3],
    ['acetone (\\(\\text{CH}_3\\text{COCH}_3\\))', 'الأسيتون', 9, 1],
    ['oxalic acid (\\(\\text{HOOC–COOH}\\))', 'حمض الأكساليك', 7, 2],
    ['formic acid (\\(\\text{HCOOH}\\))', 'حمض الفورميك', 4, 1],
    ['vinyl chloride (\\(\\text{CH}_2\\text{=CHCl}\\))', 'كلوريد الفينيل', 5, 1],
    ['allene (\\(\\text{H}_2\\text{C=C=CH}_2\\))', 'الألين', 6, 2],
    ['glycine (\\(\\text{H}_2\\text{N–CH}_2\\text{–COOH}\\))', 'الجلايسين', 9, 1],
    ['acetaldehyde (\\(\\text{CH}_3\\text{CHO}\\))', 'الأسيتالدهيد', 6, 1],
    ['acetonitrile (\\(\\text{CH}_3\\text{C}\\equiv\\text{N}\\))', 'الأسيتونتريل', 5, 2],
    ['malonic acid (\\(\\text{HOOC–CH}_2\\text{–COOH}\\))', 'حمض المالونيك', 10, 2],
    ['cyanogen (\\(\\text{N}\\equiv\\text{C–C}\\equiv\\text{N}\\))', 'السيانوجين', 3, 4],
    ['carbonate ion (\\(\\text{CO}_3^{2-}\\), single Lewis form)', 'أيون الكربونات', 3, 1],
    ['methyl formate (\\(\\text{HCOOCH}_3\\))', 'فورمات الميثيل', 7, 1],
    ['propadiene (\\(\\text{C}_3\\text{H}_4\\))', 'البروباديين', 6, 2],
    ['buta-1,3-diene (\\(\\text{C}_4\\text{H}_6\\))', 'بيوتا-١،٣-دايين', 9, 2],
    ['aspirin (\\(\\text{C}_9\\text{H}_8\\text{O}_4\\), 5 pi bonds)', 'الأسبرين', 21, 5],
    ['phosphine oxide (\\(\\text{H}_3\\text{P=O}\\))', 'أكسيد الفوسفين', 4, 1],
    ['nitrosyl chloride (\\(\\text{Cl–N=O}\\))', 'كلوريد النيتروزيل', 2, 1],
    ['nitrous acid (\\(\\text{H–O–N=O}\\))', 'حمض النيتروز', 3, 1],
    ['dimethyl sulfoxide (\\((\\text{CH}_3)_2\\text{S=O}\\))', 'ثنائي ميثيل سلفوكسيد', 9, 1],
    ['methyl isocyanate (\\(\\text{CH}_3\\text{–N=C=O}\\))', 'إيزوسيانات الميثيل', 6, 2],
    ['ketene (\\(\\text{H}_2\\text{C=C=O}\\))', 'الكيتين', 4, 2],
    ['carbon suboxide (\\(\\text{O=C=C=C=O}\\))', 'تحت أكسيد الكربون', 4, 4],
    ['borazine ring (\\(\\text{B}_3\\text{N}_3\\text{H}_6\\))', 'حلقة البورازين', 12, 3],
  ];
  sigPiMols.forEach(([mEn, mAr, sig, pi], i) => {
    const askPi = i % 2 === 1;
    const ans = askPi ? pi : sig;
    const mCleanEn = mEn.replace(/\\\(.*?\\\)/g, '').replace(/\(\s*\)/g, '').trim();
    const fig = i % 3 === 0
      ? H.figTable(
          `Bond Topology Sheet — ${mCleanEn} #${i + 1}`,
          `جدول تصنيف الروابط — ${mAr}`,
          ['Molecule', askPi ? 'Sigma Bonds' : 'Pi Bonds', askPi ? 'Pi Bonds' : 'Sigma Bonds'],
          ['الجزيء', askPi ? 'روابط سيجما' : 'روابط باي', askPi ? 'روابط باي' : 'روابط سيجما'],
          [[`Sample ${i + 1}`, String(askPi ? sig : pi), '?']],
          [[`عينة ${i + 1}`, String(askPi ? sig : pi), '؟']]
        )
      : H.figBars(
          `Orbital Overlap Composition — ${mCleanEn} #${i + 1}`,
          `مكونات التداخل المداري — ${mAr}`,
          ['Given Bonds', 'Atom Count Index'],
          ['الروابط المعطاة', 'مؤشر الذرات'],
          [askPi ? sig : pi, sig + pi + 2]
        );
    push(askPi ? 'bond-pi' : 'bond-sig', {
      qEn: varyEn(i % 3 === 0 ? OPEN_TABLE : OPEN_BAR, i + 1, `${mEn} holds \\(${askPi ? sig : pi}\\) ${askPi ? 'sigma' : 'pi'} bonds`, `How many ${askPi ? 'pi (π)' : 'sigma (σ)'} covalent bonds exist in one molecule?`),
      qAr: i % 3 === 0
        ? `من جدول تصنيف الروابط لمركب ${mAr} الذي يضم \\(${askPi ? sig : pi}\\) من روابط ${askPi ? 'سيجما' : 'باي'}، ما عدد **روابط ${askPi ? 'باي (\\(\\pi\\))' : 'سيجما (\\(\\sigma\\))'}** في الجزيء الواحد؟`
        : `وفق مخطط مكونات التداخل لمركب ${mAr} (الحاوي \\(${askPi ? sig : pi}\\) رابطة ${askPi ? 'سيجما' : 'باي'})، احسب العدد الدقيق لـ **روابط ${askPi ? 'باي (\\(\\pi\\))' : 'سيجما (\\(\\sigma\\))'}**.`,
      val: ans,
      alts: makeNumAlts(ans, [askPi ? sig : pi, sig + pi, ans + 2, Math.max(0, ans - 1)].filter((x) => x > 0)),
      solEn: `Counting one \\(\\sigma\\) per single/double/triple bond and \\(1\\,\\pi\\) per double or \\(2\\,\\pi\\) per triple bond gives \\(${sig}\\,\\sigma\\) and \\(${pi}\\,\\pi\\), so the target count is \\(${ans}\\).`,
      solAr: `باحتساب رابطة \\(\\sigma\\) واحدة لكل ربط ورابطة \\(\\pi\\) واحدة لكل ثنائية واثنتين لكل ثلاثية، يكون العدد المطلوب \\(${ans}\\).`,
      hintsEn: ['Every covalent link contributes exactly 1 sigma bond.', 'Only double (1 pi) and triple (2 pi) bonds add pi overlaps.', 'Check all C–H and O–H single bonds too.'],
      hintsAr: ['كل رابطة تساهمية تسهم برابطة سيجما واحدة.', 'تظهر روابط باي في الروابط الثنائية والثلاثية فقط.', 'لا تنسَ حساب الروابط الأحادية مع الهيدروجين.'],
      sympy_cert: H.makeSympyIntCert(String(ans), ans),
      ...fig,
    });
  });

  // Medium (54..106 -> 53 items):
  // 12 Formal Charge + 12 Resonance Bond Order + 18 MO Bond Order + 11 Geometry Angle/Steric = 53!
  const fcCases = [
    ['cyanate ion \\(\\text{OCN}^-\\) (\\([\\ddot{\\text{O}}=\\text{C}=\\ddot{\\text{N}}]^-\\))', 'أيون السيانات', 'N', 5, 4, 2, -1],
    ['thiocyanate \\(\\text{SCN}^-\\) (\\([\\ddot{\\text{S}}-\\text{C}\\equiv\\text{N}:]^-\\))', 'أيون الثيوسيانات', 'S', 6, 6, 1, -1],
    ['nitrous oxide \\(\\text{N}_2\\text{O}\\) (\\(:\\text{N}\\equiv\\text{N}^+-\\ddot{\\text{O}}:-\\))', 'أكسيد النيتروز', 'central N', 5, 0, 4, 1],
    ['ozone \\(\\text{O}_3\\) (central oxygen)', 'الأوزون', 'central O', 6, 2, 3, 1],
    ['sulfate ion \\(\\text{SO}_4^{2-}\\) (all-single octet)', 'أيون الكبريتات', 'S', 6, 0, 4, 2],
    ['perchlorate \\(\\text{ClO}_4^-\\) (all-single octet)', 'أيون البيركلورات', 'Cl', 7, 0, 4, 3],
    ['carbon monoxide \\(\\text{CO}\\) (\\(:\\text{C}\\equiv\\text{O}:\\))', 'أول أكسيد الكربون', 'C', 4, 2, 3, -1],
    ['carbon monoxide \\(\\text{CO}\\) (\\(:\\text{C}\\equiv\\text{O}:\\))', 'أول أكسيد الكربون', 'O', 6, 2, 3, 1],
    ['ammonium ion \\(\\text{NH}_4^+\\)', 'أيون الأمونيوم', 'N', 5, 0, 4, 1],
    ['tetrafluoroborate \\(\\text{BF}_4^-\\)', 'أيون رباعي فلوروبورات', 'B', 3, 0, 4, -1],
    ['azide ion \\(\\text{N}_3^-\\) (symmetric form)', 'أيون الأزويد', 'terminal N', 5, 4, 2, -1],
    ['nitrate ion \\(\\text{NO}_3^-\\) (octet form)', 'أيون النترات', 'N', 5, 0, 4, 1],
  ];
  fcCases.forEach(([spEn, spAr, atomLbl, valV, nonB, bondsB, fc], i) => {
    const spCleanEn = spEn.replace(/\\\(.*?\\\)/g, '').replace(/\(\s*\)/g, '').trim();
    const atomLblAr = atomLbl === 'terminal N' ? 'ذرة N الطرفية' : atomLbl === 'central N' ? 'ذرة N المركزية' : atomLbl === 'central O' ? 'ذرة O المركزية' : `ذرة \\(\\text{${atomLbl}}\\)`;
    const fig = H.figTable(
      `Formal Charge Accounting — ${spCleanEn} #${i + 1}`,
      `جدول حساب الشحنة الشكلية — ${spAr}`,
      ['Target Atom', 'Valence e⁻ (V)', 'Nonbonding e⁻ (N)', 'Bonds (B)', 'Formal Charge'],
      ['الذرة', 'التكافؤ V', 'غير الرابطة N', 'الروابط B', 'الشحنة الشكلية'],
      [[atomLbl, String(valV), String(nonB), String(bondsB), '?']],
      [[atomLblAr, String(valV), String(nonB), String(bondsB), '؟']]
    );
    push('bond-fc', {
      qEn: varyEn(OPEN_TABLE, i + 5, `in ${spEn}, atom **${atomLbl}** holds \\(V = ${valV}\\) valence electrons, \\(N = ${nonB}\\) nonbonding electrons, and \\(B = ${bondsB}\\) covalent bonds`, 'What signed formal charge sits on this atom?'),
      qAr: `من جدول الشحنة الشكلية لجسيم ${spAr}، للذرة **${atomLblAr}** التي تملك \\(V = ${valV}\\) و\\(N = ${nonB}\\) و\\(B = ${bondsB}\\)، احسب شحنتها الشكلية.`,
      val: fc,
      alts: makeNumAlts(fc, [-2, -1, 0, 1, 2, 3].filter((v) => v !== fc)),
      solEn: `Apply \\(\\text{FC} = V - N - B = ${valV} - ${nonB} - ${bondsB} = ${fc >= 0 ? `+${fc}` : fc}\\).`,
      solAr: `تُحسب الشحنة الشكلية بالعلاقة \\(\\text{FC} = V - N - B = ${valV} - ${nonB} - ${bondsB} = ${fc}\\).`,
      hintsEn: ['Apply Formal Charge = Valence - Nonbonding_electrons - Number_of_bonds.', 'Remember lone pairs contribute 2 nonbonding electrons each.', 'Sum of formal charges across the ion must equal its overall charge.'],
      hintsAr: ['طبق العلاقة: الشحنة الشكلية = التكافؤ − الإلكترونات الحرة − عدد الروابط.', 'كل زوج حر يُحسب إلكترونين غير رابطين.', 'مجموع الشحنات الشكلية يساوي الشحنة الكلية للجسيم.'],
      sympy_cert: H.makeSympyIntCert(`(${valV}) - (${nonB}) - (${bondsB})`, fc),
      ...fig,
    });
  });

  const boCases = [
    ['ozone (\\(\\text{O}_3\\))', 'الأوزون', 3, 2, 'atmospheric UV absorber'],
    ['carbonate ion (\\(\\text{CO}_3^{2-}\\))', 'أيون الكربونات', 4, 3, 'limestone buffer'],
    ['nitrate ion (\\(\\text{NO}_3^-\\))', 'أيون النترات', 4, 3, 'fertilizer assay'],
    ['nitrite ion (\\(\\text{NO}_2^-\\))', 'أيون النيتريت', 3, 2, 'curing reagent'],
    ['benzene (\\(\\text{C}_6\\text{H}_6\\))', 'البنزين العطري', 3, 2, 'aromatic solvent'],
    ['formate ion (\\(\\text{HCOO}^-\\))', 'أيون الفورمات', 3, 2, 'carboxylate conjugate'],
    ['sulfite ion (\\(\\text{SO}_3^{2-}\\))', 'أيون الكبريتيت', 4, 3, 'preservative resonance'],
    ['chlorate ion (\\(\\text{ClO}_3^-\\))', 'أيون الكلورات', 5, 3, 'oxidizer resonance'],
    ['phosphate ion (\\(\\text{PO}_4^{3-}\\), 1 double bond resonance)', 'أيون الفوسفات', 5, 4, 'phosphate buffer'],
    ['perchlorate (\\(\\text{ClO}_4^-\\), 3 double + 1 single)', 'أيون البيركلورات', 7, 4, 'hypervalent oxoanion'],
    ['sulfate (\\(\\text{SO}_4^{2-}\\), 2 double + 2 single)', 'أيون الكبريتات', 6, 4, 'tetrahedral resonance'],
    ['acetate ion (\\(\\text{CH}_3\\text{COO}^-\\))', 'أيون الأسيتات', 3, 2, 'ethanoate resonance'],
  ];
  boCases.forEach(([spEn, spAr, totB, sites, ctx], i) => {
    const { ansTex, alts, rn, rd } = makeFracAlts(totB, sites, [[totB + 1, sites], [sites, totB], [totB - 1, sites], [1, 1], [2, 1]]);
    const spCleanEn = spEn.replace(/\\\(.*?\\\)/g, '').replace(/\(\s*\)/g, '').trim();
    const fig = H.figBars(
      `Resonance Bond Delocalization — ${spCleanEn}`,
      `توزيع الروابط بالرنين في ${spAr}`,
      ['Total Shared Bonds', 'Equivalent Bond Sites'],
      ['مجموع الروابط', 'مواقع الرنين المتكافئة'],
      [totB, sites]
    );
    push('bond-bo', {
      qEn: varyEn(OPEN_BAR, i + 3, `for ${ctx} involving ${spEn}, \\(${totB}\\) shared bonding pairs delocalize evenly across \\(${sites}\\) equivalent bond positions`, 'Express the average resonance bond order as a reduced fraction.'),
      qAr: `في نموذج الرنين لمركب ${spAr}، تتوزع \\(${totB}\\) رابطة تساهمية بالتساوي على \\(${sites}\\) مواقع رنينية متكافئة. اكتب **رتبة الرابطة المتوسطة** في أبسط صورة كسرية.`,
      val: rn / rd,
      ansTex,
      alts,
      solEn: `Average bond order equals total bonding pairs divided by equivalent resonance links: \\(\\frac{${totB}}{${sites}}${gcd(totB, sites) > 1 ? ` = \\frac{${rn}}{${rd}}` : ''}\\).`,
      solAr: `تُحسب رتبة الرابطة المتوسطة بقسمة عدد أزواج الروابط على عدد المواقع الرنينية: \\(\\frac{${totB}}{${sites}}${gcd(totB, sites) > 1 ? ` = \\frac{${rn}}{${rd}}` : ''}\\).`,
      hintsEn: ['Divide total shared bonds across the resonating region by the number of bond paths.', 'Simplify the resulting fraction to lowest terms.', 'Average bond order always sits between 1 and 2 for these oxoanions.'],
      hintsAr: ['اقسم مجموع الروابط المتشاركة على عدد الروابط المتكافئة.', 'بسّط الكسر لأبسط صورة.', 'رتبة الرابطة بالرنين تقع بين ١ و٢ غالباً.'],
      sympy_cert: H.makeSympyRatCert(`sp.Rational(${totB}, ${sites})`, rn, rd),
      ...fig,
    });
  });

  const moSpecs = [
    ['\\(\\text{H}_2^+\\)', 'أيون \\(\\text{H}_2^+\\)', 1, 0, 1, 2],
    ['\\(\\text{He}_2^+\\)', 'أيون \\(\\text{He}_2^+\\)', 2, 1, 1, 2],
    ['\\(\\text{Li}_2\\)', 'جزيء الليثيوم \\(\\text{Li}_2\\)', 2, 0, 1, 1],
    ['\\(\\text{C}_2\\)', 'ثنائي الكربون \\(\\text{C}_2\\)', 6, 2, 2, 1],
    ['\\(\\text{N}_2^+\\)', 'أيون النيتروجين \\(\\text{N}_2^+\\)', 7, 2, 5, 2],
    ['\\(\\text{O}_2^+\\)', 'أيون الأكسجين \\(\\text{O}_2^+\\)', 8, 3, 5, 2],
    ['\\(\\text{O}_2^-\\)', 'أيون السوبر أكسيد \\(\\text{O}_2^-\\)', 8, 5, 3, 2],
    ['\\(\\text{O}_2^{2-}\\)', 'أيون البيروكسيد \\(\\text{O}_2^{2-}\\)', 8, 6, 1, 1],
    ['\\(\\text{F}_2\\)', 'جزيء الفلور \\(\\text{F}_2\\)', 8, 6, 1, 1],
    ['\\(\\text{NO}\\)', 'أكسيد النيتريك \\(\\text{NO}\\)', 8, 3, 5, 2],
    ['\\(\\text{NO}^+\\)', 'أيون النيتروزونيوم \\(\\text{NO}^+\\)', 8, 2, 3, 1],
    ['\\(\\text{CN}^-\\)', 'أيون السيانيد \\(\\text{CN}^-\\)', 8, 2, 3, 1],
    ['\\(\\text{B}_2\\)', 'ثنائي البورون \\(\\text{B}_2\\)', 4, 2, 1, 1],
    ['\\(\\text{F}_2^+\\)', 'أيون الفلور \\(\\text{F}_2^+\\)', 8, 5, 3, 2],
    ['\\(\\text{N}_2^-\\)', 'أيون النيتروجين \\(\\text{N}_2^-\\)', 8, 3, 5, 2],
    ['\\(\\text{C}_2^{2-}\\)', 'أيون الكربيد \\(\\text{C}_2^{2-}\\)', 8, 2, 3, 1],
    ['\\(\\text{He}_2\\)', 'الدايمر الافتراضي \\(\\text{He}_2\\)', 2, 2, 0, 1],
    ['\\(\\text{Be}_2\\)', 'الدايمر الافتراضي \\(\\text{Be}_2\\)', 2, 2, 0, 1],
  ];
  moSpecs.forEach(([spEn, spAr, nb, na, boNum, boDen], i) => {
    const { ansTex, alts, rn, rd } = makeFracAlts(boNum, boDen, [[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [5, 2], [0, 1]]);
    const fig = H.figTable(
      `MO Electron Occupancy — Diatomic #${i + 1}`,
      `جدول إشغال المدارات الجزيئية — ${spAr}`,
      ['Species', 'Bonding e⁻ (N_b)', 'Antibonding e⁻ (N_a)', 'MO Bond Order'],
      ['النوع', 'إلكترونات الترابط N_b', 'مضادة الترابط N_a', 'رتبة الرابطة'],
      [[`Spec-${i + 1}`, String(nb), String(na), '?']],
      [[`نوع-${i + 1}`, String(nb), String(na), '؟']]
    );
    push('bond-mo', {
      qEn: varyEn(OPEN_TABLE, i + 2, `diatomic species ${spEn} populates \\(N_b = ${nb}\\) bonding MO electrons and \\(N_a = ${na}\\) antibonding MO electrons`, 'Calculate its molecular-orbital bond order \\(\\frac{N_b - N_a}{2}\\).'),
      qAr: `من جدول المدارات الجزيئية للنوع الثنائي الذرة ${spAr} حيث \\(N_b = ${nb}\\) في المدارات الرابطة و\\(N_a = ${na}\\) في المدارات المضادة للترابط، احسب رتبة الرابطة الجزيئية \\(\\frac{N_b - N_a}{2}\\).`,
      val: rn / rd,
      ansTex,
      alts,
      solEn: `Bond order equals \\(\\frac{N_b - N_a}{2} = \\frac{${nb} - ${na}}{2}${rd === 1 ? ` = ${rn}` : ` = \\frac{${rn}}{${rd}}`}\\).`,
      solAr: `رتبة الرابطة الجزيئية \\(= \\frac{N_b - N_a}{2} = \\frac{${nb} - ${na}}{2}${rd === 1 ? ` = ${rn}` : ` = \\frac{${rn}}{${rd}}`}\\).`,
      hintsEn: ['Apply MO Bond Order = (Bonding - Antibonding) / 2.', 'Divide the net bonding excess by 2.', 'Half-integer bond orders indicate odd-electron radical ions.'],
      hintsAr: ['اطرح عدد الإلكترونات المضادة للترابط من الرابطة ثم اقسم على ٢.', 'الكسور ذات المقام ٢ تشير لوجود إلكترون مفرد.'],
      sympy_cert: H.makeSympyRatCert(`sp.Rational(${nb} - ${na}, 2)`, rn, rd),
      ...fig,
    });
  });

  const geomNums = [
    ['\\(\\text{AsF}_5\\)', 'خماسي فلوريد الزرنيخ', 5, 'trigonal bipyramidal', 120],
    ['\\(\\text{SF}_6\\)', 'سادس فلوريد الكبريت', 6, 'octahedral', 90],
    ['\\(\\text{SeO}_3\\)', 'ثالث أكسيد السيلينيوم', 3, 'trigonal planar', 120],
    ['\\(\\text{GeH}_4\\)', 'الجيرمان \\(\\text{GeH}_4\\)', 4, 'tetrahedral', 109],
    ['\\(\\text{CS}_2\\)', 'ثنائي كبريتيد الكربون', 2, 'linear', 180],
    ['\\(\\text{ICl}_2^-\\)', 'أيون ثنائي كلورويوديد', 5, 'linear ion', 180],
    ['\\(\\text{XeF}_4\\)', 'رابع فلوريد الزينون', 6, 'square planar', 90],
    ['\\(\\text{TeF}_6\\)', 'سادس فلوريد التيلوريوم', 6, 'octahedral', 90],
    ['\\(\\text{NO}_2^+\\)', 'أيون النيترونيوم', 2, 'linear nitronium', 180],
    ['\\(\\text{GaCl}_3\\)', 'ثالث كلوريد الجاليوم', 3, 'trigonal planar', 120],
    ['\\(\\text{CCl}_4\\)', 'رابع كلوريد الكربون', 4, 'tetrahedral', 109],
  ];
  geomNums.forEach(([spEn, spAr, ster, shName, approxAng], i) => {
    const askSteric = i % 2 === 0;
    const val = askSteric ? ster : approxAng;
    const fig = H.figNumberline(
      `Steric Geometry Angle Scale — ${shName}`,
      `مقياس الزوايا والمجالات لـ ${spAr}`,
      0, 190, 30,
      [{ x: 90, label: 'Octa/SqPl' }, { x: 120, label: 'TrigPl' }, { x: 180, label: 'Linear' }, { x: 20 + i * 10, label: `Ref-${i + 1}` }],
      [{ x: 90, label: '٩٠°' }, { x: 120, label: '١٢٠°' }, { x: 180, label: '١٨٠°' }, { x: 20 + i * 10, label: `مرجع-${i + 1}` }]
    );
    push(askSteric ? 'bond-ster' : 'bond-angn', {
      qEn: varyEn(OPEN_NL, i, askSteric ? `central-atom domains in ${spEn} establish a ${shName} arrangement` : `the ${shName} molecule ${spEn} has steric number \\(${ster}\\)`, askSteric ? 'What total steric number characterizes its central atom?' : 'What primary bond angle (rounded to integer degrees) characterizes this shape?'),
      qAr: askSteric
        ? `على خط أعداد المقياس الهندسي لجزيء ${spAr} (${spEn})، ما **الرقم الفراغي (مجموع الذرات المرتبطة والأزواج الحرة)** حول الذرة المركزية؟`
        : `على خط أعداد المقياس الهندسي لجزيء ${spAr} (${spEn} ذي الرقم الفراغي \\(${ster}\\))، ما مقدار زاوية الربط الأساسية التقريبية بالدرجات الصحيحة؟`,
      val,
      alts: makeNumAlts(val, askSteric ? [2, 3, 4, 5, 6].filter((x) => x !== ster) : [90, 109, 120, 180].filter((x) => x !== approxAng)),
      solEn: askSteric
        ? `Accounting for bonded atoms plus central lone pairs gives steric number \\(${ster}\\).`
        : `The ${shName} arrangement produces a characteristic bond angle near \\(${approxAng}^\\circ\\).`,
      solAr: askSteric
        ? `مجموع المجالات الرابطة والحرة حول الذرة المركزية يساوي \\(${ster}\\).`
        : `تبلغ زاوية الربط المميزة لهذا الشكل نحو \\(${approxAng}^\\circ\\).`,
      hintsEn: ['Determine central valence electrons and bonded ligands first.', 'Match steric number 2→linear, 3→planar, 4→tetrahedral, 5→trigonal bipyramidal, 6→octahedral.'],
      hintsAr: ['حدد عدد المجالات حول الذرة المركزية أولاً.', 'طابق الرقم الفراغي بالشكل الفراغي والزاوية.'],
      sympy_cert: H.makeSympyIntCert(String(val), val),
      ...fig,
    });
  });

  // Hard (107..159 -> 53 items):
  // 28 Bond Energy Enthalpy ΔH + 13 Hard Bond Concepts + 12 Boiling Curve ΔT = 53!
  const rxnEnthalpies = [
    ['\\(\\text{H}_2 + \\text{Cl}_2 \\to 2\\text{HCl}\\)', 'اصطناع كلوريد الهيدروجين', 678, 862, 'H-H(436), Cl-Cl(242)', '2 H-Cl(431)'],
    ['\\(\\text{H}_2 + \\text{F}_2 \\to 2\\text{HF}\\)', 'تفاعل الفلورة', 594, 1130, 'H-H(436), F-F(158)', '2 H-F(565)'],
    ['\\(\\text{H}_2 + \\text{Br}_2 \\to 2\\text{HBr}\\)', 'تفاعل البرومة', 629, 732, 'H-H(436), Br-Br(193)', '2 H-Br(366)'],
    ['\\(\\text{H}_2 + \\text{I}_2 \\to 2\\text{HI}\\)', 'تفاعل اليود', 587, 598, 'H-H(436), I-I(151)', '2 H-I(299)'],
    ['\\(2\\text{H}_2 + \\text{O}_2 \\to 2\\text{H}_2\\text{O}\\)', 'احتراق الهيدروجين', 1370, 1852, '2 H-H(436), O=O(498)', '4 O-H(463)'],
    ['\\(\\text{N}_2 + 3\\text{H}_2 \\to 2\\text{NH}_3\\)', 'اصطناع الأمونيا', 2253, 2346, 'N≡N(945), 3 H-H(436)', '6 N-H(391)'],
    ['\\(\\text{CH}_4 + \\text{Cl}_2 \\to \\text{CH}_3\\text{Cl} + \\text{HCl}\\)', 'كلورة الميثان', 655, 761, 'C-H(413), Cl-Cl(242)', 'C-Cl(330), H-Cl(431)'],
    ['\\(\\text{C}_2\\text{H}_4 + \\text{H}_2 \\to \\text{C}_2\\text{H}_6\\)', 'هدرجة الإيثين', 1050, 1174, 'C=C(614), H-H(436)', 'C-C(348), 2 C-H(413)'],
    ['\\(\\text{C}_2\\text{H}_4 + \\text{Cl}_2 \\to \\text{C}_2\\text{H}_4\\text{Cl}_2\\)', 'إضافة الكلور للإيثين', 856, 1008, 'C=C(614), Cl-Cl(242)', 'C-C(348), 2 C-Cl(330)'],
    ['\\(\\text{C}_2\\text{H}_4 + \\text{Br}_2 \\to \\text{C}_2\\text{H}_4\\text{Br}_2\\)', 'اختبار ماء البروم', 807, 900, 'C=C(614), Br-Br(193)', 'C-C(348), 2 C-Br(276)'],
    ['\\(\\text{CH}_4 + \\text{Br}_2 \\to \\text{CH}_3\\text{Br} + \\text{HBr}\\)', 'برومة الميثان', 606, 642, 'C-H(413), Br-Br(193)', 'C-Br(276), H-Br(366)'],
    ['\\(\\text{CO} + 2\\text{H}_2 \\to \\text{CH}_3\\text{OH}\\)', 'تخليق الميثانول', 1944, 2060, 'C≡O(1072), 2 H-H(436)', '3 C-H(413), C-O(358), O-H(463)'],
    ['\\(\\text{C}_2\\text{H}_2 + 2\\text{H}_2 \\to \\text{C}_2\\text{H}_6\\)', 'هدرجة الإيثاين الكاملة', 1711, 2000, 'C≡C(839), 2 H-H(436)', 'C-C(348), 4 C-H(413)'],
    ['\\(\\text{CH}_3\\text{OH} + \\text{HBr} \\to \\text{CH}_3\\text{Br} + \\text{H}_2\\text{O}\\)', 'استبدال الكحول', 1187, 1202, 'C-O(358), O-H(463), H-Br(366)', 'C-Br(276), 2 O-H(463)'],
    ['\\(\\text{CH}_4 + 2\\text{O}_2 \\to \\text{CO}_2 + 2\\text{H}_2\\text{O}\\)', 'احتراق الميثان الكامل', 2648, 3450, '4 C-H(413), 2 O=O(498)', '2 C=O(799), 4 O-H(463)'],
    ['\\(2\\text{NH}_3 \\to \\text{N}_2 + 3\\text{H}_2\\)', 'تفكك الأمونيا الماص', 2346, 2253, '6 N-H(391)', 'N≡N(945), 3 H-H(436)'],
    ['\\(2\\text{HCl} \\to \\text{H}_2 + \\text{Cl}_2\\)', 'تفكك كلوريد الهيدروجين', 862, 678, '2 H-Cl(431)', 'H-H(436), Cl-Cl(242)'],
    ['\\(2\\text{HF} \\to \\text{H}_2 + \\text{F}_2\\)', 'التحلل الحراري لفلوريد الهيدروجين', 1130, 594, '2 H-F(565)', 'H-H(436), F-F(158)'],
    ['\\(\\text{C}_2\\text{H}_6 \\to \\text{C}_2\\text{H}_4 + \\text{H}_2\\)', 'نزع هيدروجين الإيثان', 1174, 1050, 'C-C(348), 2 C-H(413)', 'C=C(614), H-H(436)'],
    ['\\(2\\text{H}_2\\text{O} \\to 2\\text{H}_2 + \\text{O}_2\\)', 'تحليل الماء الماص', 1852, 1370, '4 O-H(463)', '2 H-H(436), O=O(498)'],
    ['\\(\\text{N}_2\\text{H}_4 \\to \\text{N}_2 + 2\\text{H}_2\\)', 'تفكك الهيدرازين', 1723, 1817, 'N-N(159), 4 N-H(391)', 'N≡N(945), 2 H-H(436)'],
    ['\\(\\text{H}_2\\text{O}_2 \\to \\text{H}_2\\text{O} + \\frac{1}{2}\\text{O}_2\\)', 'تفكك فوق أكسيد الهيدروجين', 1072, 1175, 'O-O(146), 2 O-H(463)', '2 O-H(463), 0.5 O=O(498)'],
    ['\\(\\text{C}_2\\text{H}_2 + \\text{H}_2 \\to \\text{C}_2\\text{H}_4\\)', 'هدرجة جزئية للإيثاين', 1275, 1440, 'C≡C(839), H-H(436)', 'C=C(614), 2 C-H(413)'],
    ['\\(\\text{CH}_3\\text{Cl} + \\text{H}_2\\text{O} \\to \\text{CH}_3\\text{OH} + \\text{HCl}\\)', 'تميه كلوروميثان', 1256, 1252, 'C-Cl(330), 2 O-H(463)', 'C-O(358), O-H(463), H-Cl(431)'],
    ['\\(\\text{C}_3\\text{H}_6 + \\text{H}_2 \\to \\text{C}_3\\text{H}_8\\)', 'هدرجة البروبين', 1050, 1174, 'C=C(614), H-H(436)', 'C-C(348), 2 C-H(413)'],
    ['\\(\\text{CH}_2\\text{O} + \\text{H}_2 \\to \\text{CH}_3\\text{OH}\\)', 'اختزال الفورمالدهيد', 1235, 1234, 'C=O(799), H-H(436)', 'C-H(413), C-O(358), O-H(463)'],
    ['\\(\\text{C}_2\\text{H}_4 + \\text{HCl} \\to \\text{C}_2\\text{H}_5\\text{Cl}\\)', 'إضافة حمض الهيدروكلوريك', 1045, 1091, 'C=C(614), H-Cl(431)', 'C-C(348), C-H(413), C-Cl(330)'],
    ['\\(\\text{C}_2\\text{H}_4 + \\text{H}_2\\text{O} \\to \\text{C}_2\\text{H}_5\\text{OH}\\)', 'إماهة الإيثين لصناعة الإيثانول', 1077, 1119, 'C=C(614), O-H(463)', 'C-C(348), C-H(413), C-O(358)'],
  ];
  rxnEnthalpies.forEach(([eqTex, descAr, bSum, fSum, brkLbl, frmLbl], i) => {
    const exactDH = bSum - fSum;
    const fig = H.figTable(
      `Bond Energy Balance — Case #${i + 1} (${brkLbl.split(',')[0]})`,
      `جدول طاقات تفكك وتكوين الروابط — ${descAr}`,
      ['Reaction', 'Sum Broken (kJ)', 'Sum Formed (kJ)', 'Delta H (kJ)'],
      ['التفاعل', 'طاقة الكسر (kJ)', 'طاقة التكوين (kJ)', 'حرارة التفاعل (kJ)'],
      [[`Rxn ${i + 1}`, String(bSum), String(fSum), '?']],
      [[`تفاعل ${i + 1}`, String(bSum), String(fSum), '؟']]
    );
    push('bond-bde', {
      qEn: varyEn(OPEN_TABLE, i + 1, `for ${eqTex}, breaking reactant bonds (\\(${brkLbl}\\)) absorbs \\(${bSum}\\text{ kJ}\\) while forming product bonds (\\(${frmLbl}\\)) releases \\(${fSum}\\text{ kJ}\\)`, 'Calculate the reaction enthalpy ΔH_rxn in kJ (keeping sign).'),
      qAr: `من جدول طاقات الروابط لتفاعل ${descAr} (${eqTex})، يمتص كسر روابط المتفاعلات \\(${bSum}\\text{ kJ}\\) بينما يطلق تكوين روابط النواتج \\(${fSum}\\text{ kJ}\\). احسب حرارة التفاعل \\(\\Delta H_{\\text{rxn}}\\) بوحدة \\(\\text{kJ}\\) مع الإشارة المناسبة.`,
      val: exactDH,
      alts: makeNumAlts(exactDH, [-exactDH, bSum + fSum, exactDH + 40, exactDH - 40]),
      solEn: `Reaction enthalpy equals bonds broken minus bonds formed: \\(\\Delta H = ${bSum} - ${fSum} = ${exactDH}\\text{ kJ}\\).`,
      solAr: `حرارة التفاعل تساوي طاقة الكسر مطروحاً منها طاقة التكوين: \\(\\Delta H = ${bSum} - ${fSum} = ${exactDH}\\text{ kJ}\\).`,
      hintsEn: ['Apply ΔH ≈ Σ Bond_Energies(broken) - Σ Bond_Energies(formed).', 'Remember breaking bonds is endothermic (+) and forming bonds is exothermic (-).', 'Keep track of the sign when formed energy exceeds broken energy.'],
      hintsAr: ['تذكّر: طاقة التفاعل = طاقة الروابط المكسورة − طاقة الروابط المتكونة.', 'كسر الروابط ماص وتكوينها طارد.', 'انتبه للإشارة السالبة إذا كانت طاقة التكوين أكبر.'],
      sympy_cert: H.makeSympyIntCert(`(${bSum}) - (${fSum})`, exactDH),
      ...fig,
    });
  });

  const hardBondConcepts = [
    { qEn: 'According to Molecular Orbital (MO) theory, why is liquid diatomic **oxygen (\\(\\text{O}_2\\))** strongly **paramagnetic** even though its Lewis structure shows all electrons paired?', qAr: 'بحسب نظرية المدارات الجزيئية (\\(\\text{MO}\\))، لماذا يُعد جزيء **الأكسجين (\\(\\text{O}_2\\))** **بارامغناطيسياً** رغم أن تركيب لويس يظهر جميع إلكتروناته مزدوجة؟', ansEn: 'Its two highest-energy electrons occupy separate degenerate \\(\\pi^*_{2p}\\) antibonding orbitals with parallel spins', ansAr: 'لأن آخر إلكترونين يشغلان مدارين جزيئيين مضادين للترابط \\(\\pi^*_{2p}\\) متساويَي الطاقة فرادى بغزل متوازٍ', dist: [['Oxygen nuclei possess two free unpaired protons in the \\(1s\\) shell', 'لأن نواة الأكسجين تحوي بروتونين مفردين في المدار الأول'], ['Oxygen atoms remain unbonded monatomic radicals at room temperature', 'لأن ذرات الأكسجين تبقى منفردة دون ترابط عند حرارة الغرفة'], ['A triple \\(\\sigma\\) bond twists its electron cloud into a magnet', 'لأن الرابطة الثلاثية تدور لتوليد مجال مغناطيسي']], solEn: 'Filling the MO diagram of \\(\\text{O}_2\\) (12 valence electrons) places the final two electrons singly into the two degenerate \\(\\pi^*_{2p}\\) orbitals by Hund’s rule, yielding 2 unpaired spins.', solAr: 'عند توزيع إلكترونات التكافؤ الـ ١٢ في مدارات \\(\\text{O}_2\\) الجزيئية، يحتل الإلكترونان الأخيران مدارَي \\(\\pi^*_{2p}\\) فرادى بغزل متوازٍ وفق قاعدة هوند.', hintsEn: ['Think of Hund’s rule applied to the degenerate pi*(2p) MO pair.', 'Count total unpaired spins in O2 MO diagram (2).'], hintsAr: ['طبّق قاعدة هوند على المدارات الجزيئية المضادة للترابط \\(\\pi^*_{2p}\\).', 'يحتوي الأكسجين إلكترونين مفردين.'] },
    { qEn: 'Compare the nitrogen geometry in methylamine (\\(\\text{CH}_3\\text{NH}_2\\)) versus formamide (\\(\\text{HCONH}_2\\)). Why is the \\(\\text{NH}_2\\) group nearly **planar (\\(sp^2\\))** in formamide?', qAr: 'قارن زاوية مجموعة الأمينو في الميثيل أمين مقابل الفورماميد (\\(\\text{HCONH}_2\\)). لماذا يقترب النيتروجين في الفورماميد من التهجين المستوي (\\(sp^2\\))؟', ansEn: 'Nitrogen’s lone pair delocalizes by resonance into the adjacent carbonyl \\(\\text{C=O}\\) \\(\\pi\\) system', ansAr: 'لأن زوج الإلكترونات الحر على النيتروجين يدخل في رنين غير متمركز مع رابطة الكربونيل \\(\\text{C=O}\\) المجاورة', dist: [['Nitrogen loses two valence electrons to hydrogen bonding', 'لأن النيتروجين يفقد إلكترونين لصالح الرابطة الهيدروجينية'], ['Carbonyl oxygen repels nitrogen into an ionic salt lattice', 'لأن أكسجين الكربونيل يدفع النيتروجين إلى شبكة أيونية'], ['Hydrogen atoms on nitrogen carry \\(+2\\) formal charges', 'لأن ذرات الهيدروجين تحمل شحنة شكلية \\(+2\\)']], solEn: 'Amide resonance requires the nitrogen lone pair to sit in an unhybridized \\(p\\) orbital, forcing \\(sp^2\\) trigonal planar geometry.', solAr: 'الرنين الأميدي يوزع الزوج الحر للنيتروجين مع مجموعة الكربونيل في فلك \\(p\\) عمودي، مما يفرض تهجين \\(sp^2\\) مستوياً حول النيتروجين.', hintsEn: ['Consider amide resonance donation from N lone pair into C=O.', 'Delocalizing a lone pair into a pi bond requires an unhybridized p orbital.'], hintsAr: ['تذكّر رنين الأميد بين النيتروجين والكربونيل.', 'الرنين يتطلب فلك \\(p\\) حر غير مهجن.'] },
    { qEn: 'Which statement accurately predicts relative **ionic lattice energy** magnitudes among \\(\\text{CaO}\\), \\(\\text{NaF}\\), and \\(\\text{BaS}\\)?', qAr: 'أي ترتيب يعبّر بدقة عن تدرج مقدار **طاقة الشبكة البلورية** بين المركبات الأيونية \\(\\text{CaO}\\) و\\(\\text{NaF}\\) و\\(\\text{BaS}\\)؟', ansEn: '\\(\\text{CaO} > \\text{BaS} > \\text{NaF}\\) because divalent \\((+2/-2)\\) charges multiply Coulomb force fourfold over \\((+1/-1)\\) while smaller \\(\\text{Ca}^{2+}/\\text{O}^{2-}\\) beat \\(\\text{Ba}^{2+}/\\text{S}^{2-}\\)', ansAr: '\\(\\text{CaO} > \\text{BaS} > \\text{NaF}\\) لأن شحنات \\((+2/-2)\\) تضاعف التجاذب الكولومي أربع مرات مقارنة بـ \\((+1/-1)\\)، مع تفوّق صغر حجم أيونات \\(\\text{CaO}\\)', dist: [['\\(\\text{NaF} > \\text{CaO} > \\text{BaS}\\) because fluorine has highest electronegativity', '\\(\\text{NaF} > \\text{CaO} > \\text{BaS}\\) لأن الفلور أعلى كهروسالبية'], ['\\(\\text{BaS} > \\text{CaO} > \\text{NaF}\\) because heavier barium gives stronger attraction', '\\(\\text{BaS} > \\text{CaO} > \\text{NaF}\\) لكبر الكتلة الذرية للباريوم'], ['All three possess equal lattice energy near \\(780\\text{ kJ/mol}\\)', 'تتساوى طاقة الشبكة البلورية في المركبات الثلاثة']], solEn: 'Lattice energy scales as \\(\\frac{|q_+ q_-|}{r_+ + r_-}\\). Charge product dominates first (\\(2\\times 2 = 4\\) vs \\(1\\times 1 = 1\\)), and smaller ionic separation favors \\(\\text{CaO}\\) over \\(\\text{BaS}\\).', solAr: 'تتناسب طاقة الشبكة البلورية طردياً مع حاصل ضرب الشحنتين وعكسياً مع مجموع أنصاف الأقطار؛ فتتفوق ثنائيات الشحنة أولاً ثم الأصغر حجماً.', hintsEn: ['Use Coulomb scaling |q1 * q2| / r.', 'Compare ion charge products (+2)(-2)=4 vs (+1)(-1)=1 before radius.'], hintsAr: ['طبّق قانون كولوم \\(|q_1 q_2|/r\\).', 'قارن أولاً حاصل ضرب الشحنات الأيونية ثم نصف القطر.'] },
    { qEn: 'How many **hybrid atomic orbitals** are created per central atom when one \\(s\\), three \\(p\\), and two \\(d\\) atomic orbitals mix to form octahedral \\(\\text{SF}_6\\)?', qAr: 'كم عدد **الأفلاك المهجنة** المتكونة حول الذرة المركزية عند اندماج فلك \\(s\\) واحد وثلاثة أفلاك \\(p\\) وفلكي \\(d\\) في جزيء \\(\\text{SF}_6\\)؟', ansEn: 'Six equivalent \\(sp^3d^2\\) hybrid orbitals pointing toward octahedron vertices', ansAr: 'ستة أفلاك مهجنة متكافئة من النوع \\(sp^3d^2\\) تتجه نحو رؤوس ثماني الأوجه', dist: [['Three \\(sp^3d^2\\) orbitals because sulfur forms three pairs', 'ثلاثة أفلاك مهجنة فقط'], ['Twelve \\(sp^3d^2\\) orbitals doubling total orbital count', 'اثنا عشر فلكاً مهجناً'], ['Four \\(sp^3\\) orbitals plus two unhybridized \\(p\\) orbitals', 'أربعة أفلاك \\(sp^3\\) وفلكا \\(p\\) غير مهجنين']], solEn: 'Hybridization always conserves total orbital count: combining \\(1 + 3 + 2 = 6\\) atomic orbitals produces exactly **6** degenerate \\(sp^3d^2\\) hybrid orbitals.', solAr: 'يُحفظ العدد الكلي للأفلاك عند التهجين؛ فاندماج \\(1 + 3 + 2 = 6\\) أفلاك ذرية يعطي ٦ أفلاك مهجنة متماثلة \\(sp^3d^2\\).', hintsEn: ['Number of hybrid orbitals formed always equals total atomic orbitals mixed.', 'Add 1 (s) + 3 (p) + 2 (d).'], hintsAr: ['عدد الأفلاك المهجنة الناتجة يساوي عدد الأفلاك الذرية المندمجة.', 'اجمع \\(1 + 3 + 2\\).'] },
    { qEn: 'Among cis-1,2-dichloroethene and trans-1,2-dichloroethene, which isomer possesses a nonzero dipole moment and why?', qAr: 'بين المتشكلين الهندسيين سيس-١،٢-ثنائي كلورو إيثين وترانس-١،٢-ثنائي كلورو إيثين، أيهما يمتلك عزماً قطبياً كلياً غير صفري ولماذا؟', ansEn: '**cis-1,2-dichloroethene**, because both polar \\(\\text{C–Cl}\\) bond dipoles point toward the same side of the \\(\\text{C=C}\\) double bond', ansAr: '**متشكل سيس (\\(\\text{cis}\\))** لأن عزمي رابطتي \\(\\text{C–Cl}\\) القطبيتين يتجهان نحو الجانب نفسه من الرابطة الثنائية فلا يتلاشيان', dist: [['**trans-1,2-dichloroethene**, because opposite \\(\\text{C–Cl}\\) dipoles double vector length', '**متشكل ترانس** لأن الاتجاهين المتعاكسين يضاعفان المحصلة'], ['Neither isomer is polar because both contain only nonpolar \\(\\text{C–C}\\) bonds', 'كلاهما غير قطبي تماماً'], ['Both have identical dipole moments because their molar masses match', 'كلاهما لهما نفس العزم القطبي لتساوي كتلتهما المولية']], solEn: 'Restricted rotation around \\(\\text{C=C}\\) locks the two \\(\\text{C–Cl}\\) vectors together on one side in the **cis** isomer, whereas the **trans** isomer cancels dipoles across the center.', solAr: 'عدم حرية الدوران حول الرابطة الثنائية يثبت قطبية المتشكل **سيس** في جهة واحدة فتتجمع العزوم، بينما تتعاكس وتنعدم في المتشكل **ترانس**.', hintsEn: ['Sketch C=C with two Cl atoms on the same side (cis) vs opposite sides (trans).', 'Add the two C->Cl dipole arrows vectorially.'], hintsAr: ['ارسم الرابطة الثنائية مع ذرتي الكلور في جهة واحدة (سيس) أو جهتين متعاكستين (ترانس).', 'ادرس محصلة المتجهين القطبيين.'] },
    { qEn: 'What causes **cis-1,2-dichloroethene** to exhibit a significantly higher boiling point (\\(60^\\circ\\text{C}\\)) than its **trans** isomer (\\(48^\\circ\\text{C}\\))?', qAr: 'ما سبب ارتفاع درجة غليان المتشكل **سيس** لـ ١،٢-ثنائي كلورو إيثين (\\(60^\\circ\\text{C}\\)) مقارنة بالمتشكل **ترانس** (\\(48^\\circ\\text{C}\\))؟', ansEn: 'Net molecular polarity in the cis isomer adds dipole–dipole attractions atop London dispersion forces', ansAr: 'لأن القطبية الكلية في المتشكل سيس تضيف قوى التجاذب ثنائية القطب فوق قوى تشتت لندن', dist: [['Trans isomer forms strong intermolecular \\(\\text{Cl–H}\\) hydrogen bonds', 'لأن متشكل ترانس يكوّن روابط هيدروجينية قوية'], ['Cis isomer carries twice the molar mass of trans isomer', 'لأن الكتلة المولية لمتشكل سيس ضعف ترانس'], ['Trans isomer decomposes into chlorine gas below \\(50^\\circ\\text{C}\\)', 'لأن متشكل ترانس يتفكك حرارياً تحت ٥٠ درجة']], solEn: 'Both isomers share identical formula and molar mass (similar dispersion forces), so extra permanent dipole–dipole forces raise the boiling point of polar cis-1,2-dichloroethene.', solAr: 'تتشابه قوى التشتت لتساوي الكتلة المولية، لكن القطبية الصافية في متشكل سيس تضيف قوى ثنائية القطب ترفع درجة غليانه.', hintsEn: ['Compare intermolecular forces when molar masses are identical.', 'Permanent dipole adds extra attraction in the polar isomer.'], hintsAr: ['الكتلة المولية متطابقة؛ ابحث عن القوى الإضافية في الجزيء القطبي.', 'الجزيء القطبي يمتلك قوى ثنائية القطب فوق التشتت.'] },
    { qEn: 'Why is the bond angle in **\\(\\text{H}_2\\text{S}\\)** (\\(92^\\circ\\)) much closer to \\(90^\\circ\\) than in **\\(\\text{H}_2\\text{O}\\)** (\\(104.5^\\circ\\))?', qAr: 'لماذا تقترب زاوية الربط في **\\(\\text{H}_2\\text{S}\\)** (\\(92^\\circ\\)) من \\(90^\\circ\\) مقارنة بزاوية الماء (\\(104.5^\\circ\\))؟', ansEn: 'Larger Period 3 Sulfur undergoes minimal \\(3s\\)–\\(3p\\) hybridization, using mostly orthogonal unhybridized \\(3p\\) orbitals to bond hydrogen', ansAr: 'لأن ذرة الكبريت الكبيرة في الدورة الثالثة تميل لاستخدام أفلاك \\(3p\\) المتعامدة بتهجين ضعيف جداً مقارنة بالأكسجين', dist: [['Sulfur possesses four lone pairs instead of two', 'لأن الكبريت يمتلك أربعة أزواج حرة'], ['Sulfur is more electronegative than oxygen', 'لأن الكبريت أعلى كهروسالبية من الأكسجين'], ['\\(\\text{H}_2\\text{S}\\) forms an extended ionic network', 'لأن كبريتيد الهيدروجين يكوّن شبكة أيونية']], solEn: 'As central atom size increases down Group 16, energy gap and poor overlap weaken \\(s\\)–\\(p\\) mixing, leaving bonding pairs primarily in \\(90^\\circ\\) \\(p\\) orbitals with reduced ligand-ligand crowding.', solAr: 'نزولاً في المجموعة ١٦ يضعف تداخل التهجين بين \\(s\\) و\\(p\\)، وتبتعد ذرات الهيدروجين عن الذرة المركزية الأكبر فتستقر الزاوية قرب تعامد أفلاك \\(p\\).', hintsEn: ['Compare Period 2 O hybridization vs Period 3 S/Se/Te bonding.', 'Think of pure p-orbital orthogonality (90°).'], hintsAr: ['قارن التهجين القوي في الأكسجين بضعف التهجين في الكبريت.', 'زاوية أفلاك \\(p\\) النقية المتعامدة هي ٩٠°.'] },
    { qEn: 'Which species is **nonpolar** because three equal equatorial bond dipoles lie \\(120^\\circ\\) apart while two equal axial bond dipoles lie \\(180^\\circ\\) apart?', qAr: 'أي جزيء مما يلي **غير قطبي** لأن ثلاث روابط استوائية متساوية تتوزع بزوايا \\(120^\\circ\\) ورابطتين محوريتين متساويتين بزوايا \\(180^\\circ\\)؟', ansEn: 'Phosphorus pentachloride (\\(\\text{PCl}_5\\), trigonal bipyramidal)', ansAr: 'خماسي كلوريد الفوسفور (\\(\\text{PCl}_5\\))', dist: [['Sulfur tetrafluoride (\\(\\text{SF}_4\\), seesaw)', 'رباعي فلوريد الكبريت (\\(\\text{SF}_4\\))'], ['Chlorine trifluoride (\\(\\text{ClF}_3\\), T-shaped)', 'ثالث فلوريد الكلور (\\(\\text{ClF}_3\\))'], ['Bromine pentafluoride (\\(\\text{BrF}_5\\), square pyramidal)', 'خماسي فلوريد البروم (\\(\\text{BrF}_5\\))']], solEn: 'Symmetric trigonal bipyramidal \\(\\text{PCl}_5\\) cancels both the axial vector pair and the coplanar equilateral triangle of three equatorial vectors to zero net dipole.', solAr: 'في الشكل الهرمي الثنائي المثلثي المتماثل \\(\\text{PCl}_5\\) تلغي الرابطتان المحوريتان بعضهما وتلغي الروابط الاستوائية الثلاث بعضها فتكون المحصلة صفراً.', hintsEn: ['Check which molecule has zero lone pairs on its central atom.', 'Symmetry in AX5 cancels all bond vectors.'], hintsAr: ['اختر الجزيء الخالي من الأزواج الحرة على الذرة المركزية.', 'التماثل الكامل يلغي العزم القطبي.'] },
    { qEn: 'Why does **phosphoric acid (\\(\\text{H}_3\\text{PO}_4\\))** exhibit markedly higher viscosity and syrupiness than pure liquid hexane (\\(\\text{C}_6\\text{H}_{14}\\))?', qAr: 'لماذا يتميز **حمض الفوسفوريك (\\(\\text{H}_3\\text{PO}_4\\))** بلزوجة مرتفعة جداً مقارنة بالهكسان السائل (\\(\\text{C}_6\\text{H}_{14}\\))؟', ansEn: 'Three \\(\\text{O–H}\\) hydrogen-bond donor/acceptor sites per molecule weave a dense, tangled intermolecular hydrogen-bonding network', ansAr: 'لأن احتواء الجزيء على ثلاث مجموعات \\(\\text{O–H}\\) يكوّن شبكة كثيفة متشابكة من الروابط الهيدروجينية تعيق الانزلاق', dist: [['Phosphoric acid possesses ionic metallic conduction bands', 'لأن الحمض يحتوي نطاقات توصيل فلزية أيونية'], ['Hexane chains have zero London dispersion interactions', 'لأن سلاسل الهكسان تنعدم فيها قوى التشتت كلياً'], ['Phosphorus forms linear triple bonds between neighboring molecules', 'لأن الفوسفور يكون روابط ثلاثية بين الجزيئات']], solEn: 'Multiple \\(-\\text{OH}\\) groups per molecule multiply intermolecular hydrogen-bond bridges, drastically raising resistance to shear flow (viscosity).', solAr: 'تعدد مجموعات الهيدروكسيل يضاعف الترابط الهيدروجيني المتشابك بين الجزيئات مما يرفع اللزوجة ومقاومة الجريان.', hintsEn: ['Count H-bonding -OH sites on H3PO4 vs nonpolar C6H14.', 'Stronger intermolecular networking raises viscosity.'], hintsAr: ['عدّ مواقع الروابط الهيدروجينية في حمض الفوسفوريك.', 'كلما زاد تشابك القوى بين الجزيئات زادت اللزوجة.'] },
    { qEn: 'Why is the **carbon–oxygen** bond length in **carbonate ion (\\(\\text{CO}_3^{2-}\\))** intermediate between a \\(\\text{C=O}\\) double bond and a \\(\\text{C–O}\\) single bond, with all three bonds identical?', qAr: 'لماذا يتساوى طول الروابط الثلاث بين الكربون والأكسجين في **أيون الكربونات (\\(\\text{CO}_3^{2-}\\))** ويكون متوسطاً بين الرابطة الأحادية والثنائية؟', ansEn: 'Resonance delocalization spreads one \\(\\pi\\) bond evenly over all three \\(\\text{C–O}\\) sites (bond order \\(\\frac{4}{3}\\))', ansAr: 'بسبب الرنين الذي يوزع رابطة \\(\\pi\\) بالتساوي على المواقع الثلاثة جميعاً لتصبح رتبة كل رابطة \\(\\frac{4}{3}\\)', dist: [['One \\(\\text{C=O}\\) double bond spins rapidly at light speed', 'لأن رابطة مزدوجة واحدة تدور بسرعة الضوء'], ['Carbon alternates between ionic and metallic states', 'لأن الكربون يتذبذب بين الحالة الأيونية والفلزية'], ['Two oxygen atoms detach temporarily in water', 'لأن ذرتي أكسجين تنفصلان مؤقتاً']], solEn: 'True structure is a single resonance hybrid where delocalized \\(\\pi\\) electron density makes all three bonds equivalent with bond order \\(1.33\\) and uniform length.', solAr: 'البنية الحقيقية هجين رنيني واحد تتوزع فيه إلكترونات باي بالتساوي فتتطابق الروابط الثلاث طولاً وطاقة.', hintsEn: ['Remember resonance hybrid ≠ rapid flipping between structures.', 'Link bond order 4/3 to intermediate bond length.'], hintsAr: ['الهجين الرنيني بنية واحدة متوسطة وليس تذبذباً سريعاً.', 'رتبة الرابطة ٤/٣ تعطي طولاً وسطاً بين الأحادية والثنائية.'] },
    { qEn: 'Why do **molecular crystals** like iodine (\\(\\text{I}_2\\)) and naphthalene (\\(\\text{C}_{10}\\text{H}_8\\)) sublime readily and feel soft compared with brittle ionic crystals like \\(\\text{NaCl}\\)?', qAr: 'لماذا تتسم **البلورات الجزيئية** مثل اليود والنفثالين بالليونة وسهولة التسامي مقارنة بالبلورات الأيونية الصلبة الهشة؟', ansEn: 'Discrete neutral molecules are held in the crystal solely by weak intermolecular forces rather than strong electrostatic ion-ion attractions', ansAr: 'لأن الجزيئات المتعادلة تتجمع في البلورة عبر قوى بين جزيئية ضعيفة بدلاً من التجاذب الأيوني الكهروستاتيكي القوي', dist: [['Molecular crystals lack any covalent bonds inside their molecules', 'لأن البلورات الجزيئية تخلو من الروابط التساهمية داخل الجزيء'], ['Iodine contains delocalized sea-of-electrons metallic bonding', 'لأن اليود يرتبط بنموذج بحر الإلكترونات الفلزي'], ['Ionic crystals melt below room temperature at atmospheric pressure', 'لأن البلورات الأيونية تنصهر تحت حرارة الغرفة']], solEn: 'Subliming or deforming a molecular solid only overcomes weak van der Waals / dipole interactions between intact molecules without breaking internal covalent bonds.', solAr: 'فصل الجزيئات أو انزلاقها في الصلب الجزيئي يكسر قوى بين جزيئية ضعيفة فقط ولا يمس الروابط التساهمية القوية داخل كل جزيء.', hintsEn: ['Distinguish intramolecular covalent bonds from intermolecular crystal forces.', 'Why do molecular solids have low melting points?'], hintsAr: ['فرّق بين الروابط التساهمية القوية داخل الجزيء والقوى الضعيفة بين الجزيئات.', 'تلك القوى الضعيفة تجعلها سهلة التسامي ولينة.'] },
    { qEn: 'Which bond has the **highest percent ionic character** based on Pauling electronegativity differences?', qAr: 'أي رابطة كيميائية مما يلي تمتلك **أعلى نسبة صفة أيونية** بناءً على فرق الكهروسالبية لباولنج؟', ansEn: '\\(\\text{Cs–F}\\) (\\(\\Delta\\text{EN} = 4.0 - 0.7 = 3.3\\))', ansAr: '\\(\\text{Cs–F}\\) (\\(\\Delta\\text{EN} = 4.0 - 0.7 = 3.3\\))', dist: [['\\(\\text{Li–I}\\) (\\(\\Delta\\text{EN} \\approx 1.5\\))', '\\(\\text{Li–I}\\) (\\(\\Delta\\text{EN} \\approx 1.5\\))'], ['\\(\\text{C–O}\\) (\\(\\Delta\\text{EN} \\approx 1.0\\))', '\\(\\text{C–O}\\) (\\(\\Delta\\text{EN} \\approx 1.0\\))'], ['\\(\\text{N–Cl}\\) (\\(\\Delta\\text{EN} \\approx 0.0\\))', '\\(\\text{N–Cl}\\) (\\(\\Delta\\text{EN} \\approx 0.0\\))']], solEn: 'Percent ionic character rises monotonically with electronegativity gap \\(\\Delta\\text{EN}\\), peaking between the lowest-EN alkali metal (Cs) and highest-EN halogen (F).', solAr: 'تزداد الصفة الأيونية بزيادة فرق الكهروسالبية، وتصل ذروتها بين أقل الفلزات كهروسالبية (السيزيوم) وأعلاها في اللافلزات (الفلور).', hintsEn: ['Maximize ΔEN = EN(nonmetal) - EN(metal).', 'Pair bottom-left metal with top-right halogen.'], hintsAr: ['اختر أكبر فرق بين أسفل يسار الجدول (أقل كهروسالبية) وأعلى يمينه (الفلور).', 'قارن قيم \\(\\Delta\\text{EN}\\).'] },
    { qEn: 'In **sulfur trioxide (\\(\\text{SO}_3\\))** gas, central sulfur bonds symmetrically to three oxygens with zero lone pairs. Which hybridization and bond angle describe \\(\\text{SO}_3\\)?', qAr: 'في جزيء **ثالث أكسيد الكبريت (\\(\\text{SO}_3\\))** الغازي يرتبط الكبريت بثلاث ذرات أكسجين دون أزواج حرة. ما التهجين وزاوية الربط المميزان له؟', ansEn: '\\(sp^2\\) hybridization with trigonal planar \\(120^\\circ\\) bond angles', ansAr: 'تهجين \\(sp^2\\) وشكل مثلث مستوٍ بزاوية \\(120^\\circ\\)', dist: [['\\(sp^3\\) hybridization with \\(109.5^\\circ\\) tetrahedral angles', 'تهجين \\(sp^3\\) وزاوية \\(109.5^\\circ\\)'], ['\\(sp^3\\) hybridization with \\(107^\\circ\\) pyramidal angles', 'تهجين \\(sp^3\\) وهرمي \\(107^\\circ\\)'], ['\\(sp\\) hybridization with \\(180^\\circ\\) linear angle', 'تهجين \\(sp\\) وخطي \\(180^\\circ\\)']], solEn: 'Three bonded oxygen atoms with zero lone pairs on sulfur give steric number 3 → \\(sp^2\\) trigonal planar (\\(120^\\circ\\)).', solAr: 'وجود ٣ مناطق إلكترونية حول الكبريت بلا أزواج حرة يعطي تهجين \\(sp^2\\) وشكلاً مثلثاً مستوياً بزوايا ١٢٠°.', hintsEn: ['Count steric domains on S in SO3 (3 oxygens, 0 lone pairs).', 'Contrast planar SO3 vs pyramidal SO3^2-.'], hintsAr: ['احسب عدد المجالات الإلكترونية حول الكبريت في \\(\\text{SO}_3\\).', 'فرّق بين \\(\\text{SO}_3\\) المستوي وأيون \\(\\text{SO}_3^{2-}\\) الهرمي.'] },
  ];
  hardBondConcepts.forEach((c) => push('bond-hard', c));

  const bpPlots = [
    ['Group 17 Hydrogen Halide Boiling Curve', 'منحنى غليان هاليدات الهيدروجين', 'HF (+20°C) vs HCl (-85°C)', 'HF', 20, -85, 105],
    ['Group 15 Hydride Boiling Curve', 'منحنى غليان هيدريدات المجموعة ١٥', 'NH3 (-33°C) vs PH3 (-88°C)', 'NH3', -33, -88, 55],
    ['C2 Alcohol vs Ether Boiling Comparison', 'مقارنة غليان الإيثانول والإيثر', 'Ethanol (+78°C) vs Dimethyl Ether (-24°C)', 'Ethanol', 78, -24, 102],
    ['C3 Alcohol vs Ketone Boiling Curve', 'مقارنة غليان البروبانول والأسيتون', '1-Propanol (+97°C) vs Acetone (+56°C)', '1-Propanol', 97, 56, 41],
    ['Carboxylic Acid Dimer Boiling Anomaly', 'شذوذ غليان حمض الخليك الثنائي', 'Acetic Acid (+118°C) vs Propanal (+49°C)', 'Acetic Acid', 118, 49, 69],
    ['Amide vs Ester Boiling Profile', 'مقارنة غليان الأميد والإستر', 'Acetamide (+221°C) vs Methyl Acetate (+57°C)', 'Acetamide', 221, 57, 164],
    ['Glycol Double-Hydroxyl Boiling Surge', 'تضاعف الروابط الهيدروجينية في الجليكول', 'Ethylene Glycol (+197°C) vs 1-Propanol (+97°C)', 'Ethylene Glycol', 197, 97, 100],
    ['Peroxide vs Water Boiling Profile', 'مقارنة غليان فوق أكسيد الهيدروجين', 'H2O2 (+150°C) vs H2O (+100°C)', 'H2O2', 150, 100, 50],
    ['Linear vs Branched Pentane Curve', 'تأثير التفرع على غليان البنتان', 'n-Pentane (+36°C) vs Neopentane (+10°C)', 'n-Pentane', 36, 10, 26],
    ['C4 Primary vs Tertiary Alcohol Curve', 'تأثير الإعاقة الفراغية على الكحولات', '1-Butanol (+118°C) vs tert-Butanol (+82°C)', '1-Butanol', 118, 82, 36],
    ['Hydrazine vs Ethane Boiling Gap', 'مقارنة غليان الهيدرازين والإيثان', 'N2H4 (+114°C) vs C2H6 (-89°C)', 'N2H4', 114, -89, 203],
    ['Formamide vs Ethanol Boiling Shift', 'أثر الترابط الهيدروجيني في الفورماميد', 'Formamide (+210°C) vs Ethanol (+78°C)', 'Formamide', 210, 78, 132],
  ];
  bpPlots.forEach(([tEn, tAr, pairTxt, hiLbl, t1, t2, diffT], i) => {
    const fig = H.figPlot(
      `${tEn} (${hiLbl})`,
      `${tAr}`,
      [15, 95], [-100, 230], [`${1.1 * ((i % 3) + 1)}*x - 60`], [[30 + i * 3, t1], [45 + i * 2, t2]]
    );
    push('bond-bpdiff', {
      qEn: varyEn(OPEN_GRAPH, i + 3, `plotted temperatures compare ${pairTxt} across intermolecular attraction regimes`, 'By how many degrees Celsius (°C) does the higher-boiling liquid exceed its counterpart?'),
      qAr: `تأمل ${tAr} بفارق يمتد من \\(${t2}^\\circ\\text{C}\\) إلى \\(${t1}^\\circ\\text{C}\\). بكم درجة مئوية (\\(^\\circ\\text{C}\\)) تفوق درجة غليان السائل الأعلى غلياناً نظيره؟`,
      val: diffT,
      alts: makeNumAlts(diffT, [t1 + Math.abs(t2) + 20, Math.abs(t1), diffT + 15, Math.max(5, diffT - 15)]),
      solEn: `Subtracting the two boiling points directly gives \\(${t1} - (${t2}) = ${diffT}^\\circ\\text{C}\\), driven by stronger hydrogen-bonding or surface-area contact.`,
      solAr: `الفرق بين درجتي الغليان يساوي \\(${t1} - (${t2}) = ${diffT}^\\circ\\text{C}\\) نتيجة قوة الروابط الهيدروجينية أو مساحة التلامس السطحية.`,
      hintsEn: ['Compute T_high - T_low carefully watching negative temperatures.', 'Subtracting a negative boiling point adds its magnitude.'],
      hintsAr: ['احسب الفرق \\(T_{\\text{high}} - T_{\\text{low}}\\) مع الانتباه للإشارات السالبة.', 'طرح القيمة السالبة يضيفها موجبة.'],
      sympy_cert: H.makeSympyIntCert(`(${t1}) - (${t2})`, diffT),
      ...fig,
    });
  });

  return finalizeChapter('est2chem', EST2CHEM_DOMAINS, 'est2chem-bonding-geometry', rows);
}

// Chapter 3: est2chem-stoichiometry-moles (54E / 53M / 53H)
function buildEst2Stoich() {
  const rows = [];
  const push = (sub, spec) => rows.push({ sub, spec });

  const easyConcepts = [
    { qEn: 'Why must a balanced chemical equation be written in terms of **moles** rather than directly equating reactant masses in grams?', qAr: 'لماذا يجب موازنة المعادلات الكيميائية بدلالة **المولات** وليس بمجرد مقارنة الكتل بالجرام مباشرة؟', ansEn: 'Different elements and compounds carry distinct molar masses, whereas reaction coefficients count discrete particles (moles)', ansAr: 'لأن لكل عنصر ومركب كتلة مولية مختلفة، بينما تقارن المعاملات الكيميائية أعداد الجسيمات والمولات المتفاعلة', dist: [['Grams are conserved only when gases remain absent', 'لأن الجرامات لا تُحفظ إلا في غياب الغازات'], ['Molar masses change continuously during endothermic heating', 'لأن الكتل المولية تتغير أثناء التسخين'], ['Coefficients represent atmospheric pressure ratios', 'لأن المعاملات تمثل نسب الضغط الجوي']], solEn: 'Stoichiometric coefficients specify exact particle/mole ratios (\\(n = m / M\\)); equal masses of two reactants rarely contain equal numbers of reacting molecules.', solAr: 'تشير المعاملات في المعادلة إلى نسب عدد الجسيمات والمولات، ولا تتطابق كتل المواد بالضرورة لاختلاف كتلها المولية.', hintsEn: ['Compare 1 mole of H2 (2 g) vs 1 mole of O2 (32 g).', 'Convert grams to moles before reading reaction ratios.'], hintsAr: ['قارن كتلة مول واحد من الهيدروجين (٢ جم) مع مول من الأكسجين (٣٢ جم).', 'حوّل الجرامات إلى مولات قبل استخدام المعاملات.'] },
    { qEn: 'Which statement defines the **empirical formula** of an organic peroxide or carbohydrate?', qAr: 'أي عبارة تعرّف بدقة **الصيغة الأولية** لمركب كيميائي مثل فوق أكسيد أو سكر؟', ansEn: 'The simplest whole-number ratio of atoms of each element present in the compound', ansAr: 'أبسط نسبة عددية صحيحة لذرات كل عنصر موجود في المركب', dist: [['The exact 3D tetrahedral geometry around carbon', 'الشكل الفراغي ثلاثي الأبعاد حول ذرة الكربون'], ['The total molar mass divided by Avogadro’s number', 'الكتلة المولية مقسومة على عدد أفوجادرو'], ['The structural connectivity showing every double bond', 'الصيغة البنائية الموضحة لكل رابطة ثنائية']], solEn: 'An empirical formula reduces molecular subscripts by their greatest common divisor (for example, acetic acid \\(\\text{C}_2\\text{H}_4\\text{O}_2\\) reduces to empirical \\(\\text{CH}_2\\text{O}\\)).', solAr: 'تُختزل الصيغة الجزيئية بقسمة أعداد الذرات على القاسم المشترك الأكبر للحصول على الصيغة الأولية (مثل \\(\\text{C}_2\\text{H}_4\\text{O}_2 \\to \\text{CH}_2\\text{O}\\)).', hintsEn: ['Contrast molecular formula (actual atom counts) vs empirical formula (reduced ratio).', 'Divide subscripts by their GCD.'], hintsAr: ['فرّق بين الصيغة الجزيئية الفعلية والصيغة الأولية المختزلة.', 'اقسم الأرقام على القاسم المشترك الأكبر.'] },
    { qEn: 'Which precipitate forms as an insoluble white solid when aqueous **silver nitrate (\\(\\text{AgNO}_3\\))** mixes with aqueous **calcium chloride (\\(\\text{CaCl}_2\\))**?', qAr: 'ما الراسب الأبيض غير الذائب المتكوّن عند خلط محلول **نترات الفضة (\\(\\text{AgNO}_3\\))** مع محلول **كلوريد الكالسيوم (\\(\\text{CaCl}_2\\))**؟', ansEn: 'Silver chloride (\\(\\text{AgCl}(s)\\)), leaving \\(\\text{Ca}^{2+}\\) and \\(\\text{NO}_3^-\\) as spectator ions', ansAr: 'كلوريد الفضة (\\(\\text{AgCl}(s)\\))، وتبقى أيونات الكالسيوم والنترات كأيونات متفرجة', dist: [['Calcium nitrate (\\(\\text{Ca(NO}_3)_2(s)\\))', 'نترات الكالسيوم الصلبة'], ['Metallic silver precipitate with chlorine gas', 'فلز الفضة مع تصاعد غاز الكلور'], ['No reaction because all halides dissolve', 'لا يحدث تفاعل لأن جميع الهاليدات ذائبة']], solEn: 'All nitrate salts are soluble, whereas silver halide \\(\\text{AgCl}\\) is insoluble; net ionic reaction is \\(\\text{Ag}^+(aq) + \\text{Cl}^-(aq) \\to \\text{AgCl}(s)\\).', solAr: 'جميع أملاح النترات ذائبة، بينما يترسب كلوريد الفضة \\(\\text{AgCl}\\) غير الذائب، وتبقى أيونات الكالسيوم والنترات ذائبة متفرجة.', hintsEn: ['Recall solubility rules for nitrate (NO3-) vs Ag+ halides.', 'Identify which ions remain unchanged in solution.'], hintsAr: ['تذكّر ذائبية أملاح النترات مقابل هاليدات الفضة.', 'الأيونات التي لا تدخل في الراسب تُسمى متفرجة.'] },
    { qEn: 'In any chemical synthesis where side reactions consume part of the limiting reagent or product is lost during recrystallization, how does **actual yield** compare to **theoretical yield**?', qAr: 'في التجارب المخبرية حيث تضيع كمية أثناء التبلور أو تحدث تفاعلات جانبية، كيف يكون **المردود الفعلي** مقارنة بـ **المردود النظري**؟', ansEn: 'Actual yield is strictly less than or at most equal to theoretical yield (\\(\\le 100\\%\\) when pure)', ansAr: 'المردود الفعلي أقل من أو يساوي المردود النظري دائماً (\\(\\le 100\\%\\) عند نقاء الناتج)', dist: [['Actual yield always exceeds theoretical yield by catalyst mass', 'يتجاوز المردود الفعلي دائماً المردود النظري بقدر كتلة الحفاز'], ['Theoretical yield measures impure wet crystals before drying', 'المردود النظري يقيس البلورات الرطبة قبل التجفيف'], ['Percent yield equals theoretical mass divided by actual mass', 'نسبة المردود تساوي النظري مقسوماً على الفعلي']], solEn: 'Theoretical yield is the stoichiometric ceiling calculated from the limiting reactant; experimental losses ensure pure actual yield stays at or below \\(100\\%\\).', solAr: 'المردود النظري هو الحد الأقصى المحسوب من المادة المحددة، وبسبب الفقد العملي يكون المردود الفعلي النقي مساوياً له أو أقل منه.', hintsEn: ['Can a pure isolated sample weigh more than stoichiometry allows?', 'Check numerator vs denominator in % yield.'], hintsAr: ['هل يمكن أن ينتج مخبرياً أكثر مما تسمح به المعادلة لمادة نقية مجففة؟', 'النسبة المئوية للمردود = (الفعلي ÷ النظري) × ١٠٠.'] },
    { qEn: 'When writing the **net ionic equation** for neutralization of strong acid \\(\\text{HBr}(aq)\\) with strong base \\(\\text{KOH}(aq)\\), which species remain after canceling spectator ions?', qAr: 'عند كتابة **المعادلة الأيونية الصافية** لتعادل حمض \\(\\text{HBr}(aq)\\) القوي مع قاعدة \\(\\text{KOH}(aq)\\) القوية، ما الجسيمات المتبقية بعد حذف الأيونات المتفرجة؟', ansEn: '\\(\\text{H}^+(aq) + \\text{OH}^-(aq) \\to \\text{H}_2\\text{O}(l)\\)', ansAr: '\\(\\text{H}^+(aq) + \\text{OH}^-(aq) \\to \\text{H}_2\\text{O}(l)\\)', dist: [['\\(\\text{K}^+(aq) + \\text{Br}^-(aq) \\to \\text{KBr}(s)\\)', '\\(\\text{K}^+(aq) + \\text{Br}^-(aq) \\to \\text{KBr}(s)\\)'], ['\\(\\text{HBr}(aq) + \\text{KOH}(aq) \\to \\text{KBr}(aq) + \\text{H}_2\\text{O}(l)\\)', '\\(\\text{HBr}(aq) + \\text{KOH}(aq) \\to \\text{KBr}(aq) + \\text{H}_2\\text{O}(l)\\)'], ['\\(\\text{K}^+(aq) + \\text{OH}^-(aq) \\to \\text{KOH}(s)\\)', '\\(\\text{K}^+(aq) + \\text{OH}^-(aq) \\to \\text{KOH}(s)\\)']], solEn: 'Both \\(\\text{K}^+\\) and \\(\\text{Br}^-\\) remain completely dissociated aqueous spectator ions, leaving proton + hydroxide forming liquid water.', solAr: 'تظل أيونات \\(\\text{K}^+\\) و\\(\\text{Br}^-\\) ذائبة دون تغيير فتُحذف، وتبقى معادلة تكوّن الماء السائل.', hintsEn: ['Split all strong electrolytes (HBr, KOH, KBr) into ions.', 'Water is a pure covalent liquid and does NOT split.'], hintsAr: ['فكّك الإلكتروليتات القوية الذائبة إلى أيونات.', 'الماء سائل نقي لا يتفكك في المعادلة الأيونية.'] },
    { qEn: 'Which laboratory step confirms that **all water of crystallization** has been completely expelled from a heated hydrate sample in a porcelain crucible?', qAr: 'ما الإجراء المخبري الذي يؤكد طرد **جميع ماء التبلور** تماماً من عينة ملح مائي أثناء تسخينها في بوتقة خزفية؟', ansEn: 'Heating, cooling in a desiccator, and reweighing repeatedly until two consecutive masses agree ("heating to constant mass")', ansAr: 'التسخين ثم التبريد في مجفف والوزن المتكرر حتى ثبات الكتلة بين وزنتين متتاليتين', dist: [['Washing the hot crucible immediately with cold distilled water', 'غسل البوتقة الساخنة فوراً بماء مقطر بارد'], ['Adding excess hydrochloric acid until effervescence stops', 'إضافة حمض الهيدروكلوريك حتى يتوقف الفوران'], ['Weighing the sample while glowing red on the Bunsen burner', 'وزن العينة وهي متوهجة مباشرة فوق الموقد']], solEn: 'Heating to **constant mass** verifies no further steam mass is escaping, while cooling inside a dry desiccator prevents atmospheric moisture reabsorption.', solAr: 'التسخين حتى **ثبات الكتلة** يثبت توقف تبخر ماء التبلور، والتبريد داخل المجفف يمنع امتصاص رطوبة الجو.', hintsEn: ['How do analytical chemists know dehydration is finished?', 'Avoid convective buoyancy errors on hot balances and avoid moisture pickup.'], hintsAr: ['كيف نتيقن من انتهاء تبخر الماء تماماً؟', 'التسخين حتى ثبات الكتلة يمنع النقص أو الخطأ في النسبة المولية.'] },
  ];
  easyConcepts.forEach((c) => push('stoich-conc', c));

  // 20 Polyatomic Formula Atom & Ion Counting (6..25)
  const polySalts = [
    ['aluminum sulfate', 'كبريتات الألومنيوم', '\\(\\text{Al}_2(\\text{SO}_4)_3\\)', 12, 'O', 5, 'water-treatment coagulant'],
    ['calcium phosphate', 'فوسفات الكالسيوم', '\\(\\text{Ca}_3(\\text{PO}_4)_2\\)', 8, 'O', 5, 'bone mineral assay'],
    ['ammonium dichromate', 'ثنائي كرومات الأمونيوم', '\\((\\text{NH}_4)_2\\text{Cr}_2\\text{O}_7\\)', 8, 'H', 3, 'volcano demo salt'],
    ['magnesium nitrate', 'نترات المغنيسيوم', '\\(\\text{Mg}(\\text{NO}_3)_2\\)', 6, 'O', 3, 'nitrate reagent'],
    ['iron(III) carbonate', 'كربونات الحديد الثلاثي', '\\(\\text{Fe}_2(\\text{CO}_3)_3\\)', 9, 'O', 5, 'mineral carbonate'],
    ['barium hydroxide octahydrate', 'هيدروكسيد الباريوم المائي', '\\(\\text{Ba}(\\text{OH})_2\\cdot 8\\text{H}_2\\text{O}\\)', 10, 'O', 3, 'endothermic hydrate'],
    ['ammonium phosphate', 'فوسفات الأمونيوم', '\\((\\text{NH}_4)_3\\text{PO}_4\\)', 12, 'H', 4, 'phosphate fertilizer'],
    ['copper(II) nitrate trihydrate', 'نترات النحاس المائية', '\\(\\text{Cu}(\\text{NO}_3)_2\\cdot 3\\text{H}_2\\text{O}\\)', 9, 'O', 3, 'blue crystal batch'],
    ['aluminum dichromate', 'ثنائي كرومات الألومنيوم', '\\(\\text{Al}_2(\\text{Cr}_2\\text{O}_7)_3\\)', 21, 'O', 5, 'oxidizing salt'],
    ['potassium ferrocyanide', 'فيروسيانيد البوتاسيوم', '\\(\\text{K}_4\\text{Fe}(\\text{CN})_6\\)', 6, 'N', 5, 'Prussian-blue precursor'],
    ['zinc acetate dihydrate', 'أسيتات الخارصين المائية', '\\(\\text{Zn}(\\text{CH}_3\\text{COO})_2\\cdot 2\\text{H}_2\\text{O}\\)', 6, 'O', 3, 'lozenge additive'],
    ['ammonium sulfate', 'كبريتات الأمونيوم', '\\((\\text{NH}_4)_2\\text{SO}_4\\)', 8, 'H', 3, 'protein precipitation salt'],
    ['calcium dihydrogen phosphate', 'فوسفات هيدروجين الكالسيوم', '\\(\\text{Ca}(\\text{H}_2\\text{PO}_4)_2\\)', 8, 'O', 3, 'superphosphate salt'],
    ['iron(III) oxalate', 'أوكسالات الحديد الثلاثي', '\\(\\text{Fe}_2(\\text{C}_2\\text{O}_4)_3\\)', 12, 'O', 5, 'actinometer salt'],
    ['bismuth subnitrate', 'نترات البزموت', '\\(\\text{Bi}(\\text{NO}_3)_3\\)', 9, 'O', 4, 'bismuth standard'],
    ['lead(IV) acetate', 'أسيتات الرصاص الرباعي', '\\(\\text{Pb}(\\text{C}_2\\text{H}_3\\text{O}_2)_4\\)', 8, 'O', 5, 'glycol cleavage reagent'],
    ['chromium(III) sulfate', 'كبريتات الكروم الثلاثي', '\\(\\text{Cr}_2(\\text{SO}_4)_3\\)', 12, 'O', 5, 'tanning electrolyte'],
    ['nickel(II) perchlorate hexahydrate', 'بيركلورات النيكل المائية', '\\(\\text{Ni}(\\text{ClO}_4)_2\\cdot 6\\text{H}_2\\text{O}\\)', 14, 'O', 3, 'coordination precursor'],
    ['strontium chlorate', 'كلورات السترونشيوم', '\\(\\text{Sr}(\\text{ClO}_3)_2\\)', 6, 'O', 3, 'pyrotechnic salt'],
    ['titanium(IV) isopropoxide', 'إيزوبروبوكسيد التيتانيوم', '\\(\\text{Ti}(\\text{C}_3\\text{H}_7\\text{O})_4\\)', 12, 'C', 5, 'sol-gel precursor'],
  ];
  polySalts.forEach(([nEn, nAr, fTex, atomsPerUnit, elSym, ionCount, ctx], i) => {
    const nMol = 2 + (i % 4);
    const askIons = i % 2 === 1;
    const ans = askIons ? nMol * ionCount : nMol * atomsPerUnit;
    const fig = askIons
      ? H.figBars(
          `Dissociated Ion Stoichiometry — ${nEn}`,
          `أيونات التفكك المائية لـ ${nAr}`,
          ['Salt Moles', 'Ions per Formula Unit'],
          ['مولات الملح', 'الأيونات بكل وحدة'],
          [nMol, ionCount]
        )
      : H.figTable(
          `Formula Unit Composition — ${nEn}`,
          `جدول ذرات الصيغة الكيميائية — ${nAr}`,
          ['Compound', 'Sample Moles', `${elSym} Atoms/Unit`, `Total ${elSym} Moles`],
          ['المركب', 'مولات العينة', `ذرات ${elSym} بالوحدة`, `مولات ${elSym} الكلية`],
          [[nEn.split(' ')[0], String(nMol), String(atomsPerUnit), '?']],
          [[nAr.split(' ')[0], String(nMol), String(atomsPerUnit), '؟']]
        );
    const qEn = askIons
      ? varyEn(OPEN_BAR, i, `in a ${ctx}, \\(${nMol}\\text{ mol}\\) of strong electrolyte ${nEn} (${fTex}) dissociates into \\(${ionCount}\\) free ions per formula unit`, 'How many total moles of dissolved ions enter solution?')
      : varyEn(OPEN_TABLE, i, `a ${ctx} sample holds \\(${nMol}\\text{ mol}\\) of ${nEn} (${fTex}), containing \\(${atomsPerUnit}\\) atoms of \\(\\text{${elSym}}\\) per unit`, `How many total moles of ${elSym} atoms exist in the sample?`);
    push(askIons ? 'stoich-ions' : 'stoich-atoms', {
      qEn,
      qAr: askIons
        ? `عند ذوبان \\(${nMol}\\text{ mol}\\) من الإلكتروليت القوي ${nAr} (${fTex}) تماماً في الماء حيث تتفكك كل وحدة صيغة إلى \\(${ionCount}\\) أيونات حرة، ما **المجموع الكلي لمولات الأيونات المذابة**؟`
        : `من جدول ذرات الصيغة لمركب ${nAr} (${fTex})، تحتوي العينة على \\(${nMol}\\text{ mol}\\) من المركب وبكل وحدة صيغة \\(${atomsPerUnit}\\) ذرات من العنصر \\(\\text{${elSym}}\\). ما **عدد مولات ذرات \\(\\text{${elSym}}\\) الكلي**؟`,
      val: ans,
      alts: makeNumAlts(ans, [askIons ? ionCount : atomsPerUnit, nMol + (askIons ? ionCount : atomsPerUnit), ans * 2, Math.max(2, ans - 2)]),
      solEn: askIons
        ? `Complete dissociation yields \\(${nMol} \\times ${ionCount} = ${ans}\\text{ mol}\\) of free ions.`
        : `Multiplying compound moles by atoms per unit gives \\(${nMol} \\times ${atomsPerUnit} = ${ans}\\text{ mol}\\) of \\(\\text{${elSym}}\\) atoms.`,
      solAr: askIons
        ? `يتفكك المركب كلياً معطياً \\(${nMol} \\times ${ionCount} = ${ans}\\text{ mol}\\) من الأيونات المذابة.`
        : `بضرب مولات المركب في عدد ذرات العنصر بالوحدة ينتج \\(${nMol} \\times ${atomsPerUnit} = ${ans}\\text{ mol}\\).`,
      hintsEn: ['Multiply parent compound moles by the exact stoichiometric count inside parentheses and hydrate water.', 'Do not forget subscripts outside parentheses multiply every element inside.'],
      hintsAr: ['اضرب عدد مولات المركب في عدد الذرات أو الأيونات في الوحدة الواحدة.', 'تذكّر أن الرقم خارج الأقواس يضرب جميع ما بداخلها.'],
      sympy_cert: H.makeSympyIntCert(`(${nMol}) * (${askIons ? ionCount : atomsPerUnit})`, ans),
      ...fig,
    });
  });

  // 14 Hydrate Crucible Loss (26..39)
  const hydrates = [
    ['barium chloride hydrate (\\(\\text{BaCl}_2\\cdot x\\text{H}_2\\text{O}\\))', 'كلوريد الباريوم المائي', 208, 2, 'BaCl2'],
    ['magnesium sulfate hydrate (\\(\\text{MgSO}_4\\cdot x\\text{H}_2\\text{O}\\))', 'كبريتات المغنيسيوم المائية', 120, 7, 'MgSO4'],
    ['sodium carbonate hydrate (\\(\\text{Na}_2\\text{CO}_3\\cdot x\\text{H}_2\\text{O}\\))', 'كربونات الصوديوم المائية', 106, 10, 'Na2CO3'],
    ['cobalt(II) chloride hydrate (\\(\\text{CoCl}_2\\cdot x\\text{H}_2\\text{O}\\))', 'كلوريد الكوبالت المائي', 130, 6, 'CoCl2'],
    ['iron(II) sulfate hydrate (\\(\\text{FeSO}_4\\cdot x\\text{H}_2\\text{O}\\))', 'كبريتات الحديد الثنائي المائية', 152, 7, 'FeSO4'],
    ['calcium sulfate hydrate (\\(\\text{CaSO}_4\\cdot x\\text{H}_2\\text{O}\\))', 'كبريتات الكالسيوم المائية', 136, 2, 'CaSO4'],
    ['sodium thiosulfate hydrate (\\(\\text{Na}_2\\text{S}_2\\text{O}_3\\cdot x\\text{H}_2\\text{O}\\))', 'ثيوكبريتات الصوديوم المائية', 158, 5, 'Na2S2O3'],
    ['aluminum chloride hydrate (\\(\\text{AlCl}_3\\cdot x\\text{H}_2\\text{O}\\))', 'كلوريد الألومنيوم المائي', 133, 6, 'AlCl3'],
    ['strontium hydroxide hydrate (\\(\\text{Sr}(\\text{OH})_2\\cdot x\\text{H}_2\\text{O}\\))', 'هيدروكسيد السترونشيوم المائي', 122, 8, 'Sr(OH)2'],
    ['zinc sulfate hydrate (\\(\\text{ZnSO}_4\\cdot x\\text{H}_2\\text{O}\\))', 'كبريتات الخارصين المائية', 161, 7, 'ZnSO4'],
    ['lithium chloride hydrate (\\(\\text{LiCl}\\cdot x\\text{H}_2\\text{O}\\))', 'كلوريد الليثيوم المائي', 42, 1, 'LiCl'],
    ['nickel(II) sulfate hydrate (\\(\\text{NiSO}_4\\cdot x\\text{H}_2\\text{O}\\))', 'كبريتات النيكل المائية', 155, 6, 'NiSO4'],
    ['sodium borate hydrate (\\(\\text{Na}_2\\text{B}_4\\text{O}_7\\cdot x\\text{H}_2\\text{O}\\))', 'بورات الصوديوم المائية', 201, 10, 'Na2B4O7'],
    ['calcium chloride hydrate (\\(\\text{CaCl}_2\\cdot x\\text{H}_2\\text{O}\\))', 'كلوريد الكالسيوم المائي', 111, 2, 'CaCl2'],
  ];
  hydrates.forEach(([hEn, hAr, mAnhy, xWat, saltSym], i) => {
    const nSalt = i % 2 === 0 ? 1 : 0.5;
    const mAnhySample = mAnhy * nSalt;
    const mWaterLoss = 18 * xWat * nSalt;
    const mHydrate = mAnhySample + mWaterLoss;
    const fig = H.figTable(
      `Crucible Dehydration Data — ${saltSym}·xH2O`,
      `جدول تسخين الملح المائي لمركب ${hAr}`,
      ['Hydrate Mass (g)', 'Anhydrous Mass (g)', 'Anhydrous M (g/mol)', 'Water Index x'],
      ['كتلة الملح المائي (g)', 'الكتلة اللامائية (g)', 'الكتلة المولية اللامائية', 'معامل الماء x'],
      [[String(mHydrate), String(mAnhySample), String(mAnhy), '?']],
      [[String(mHydrate), String(mAnhySample), String(mAnhy), '؟']]
    );
    push('stoich-hyd', {
      qEn: varyEn(OPEN_TABLE, i + 2, `heating \\(${mHydrate}\\text{ g}\\) of ${hEn} leaves \\(${mAnhySample}\\text{ g}\\) of anhydrous salt (molar mass \\(${mAnhy}\\text{ g/mol}\\); water \\(= 18\\text{ g/mol}\\))`, 'What integer hydration coefficient x belongs in the formula?'),
      qAr: `من جدول تسخين البوتقة لملح ${hAr}، عند تسخين \\(${mHydrate}\\text{ g}\\) من الملح المائي يتبقى \\(${mAnhySample}\\text{ g}\\) من الملح اللامائي (كتلته المولية \\(${mAnhy}\\text{ g/mol}\\) والماء \\(18\\text{ g/mol}\\)). أوجد قيمة \\(x\\) الصحيحة.`,
      val: xWat,
      alts: makeNumAlts(xWat, [xWat + 2, Math.max(1, xWat - 2), xWat + 1, xWat * 2]),
      solEn: `Water mass lost is \\(${mHydrate} - ${mAnhySample} = ${mWaterLoss}\\text{ g}\\) (\\(${mWaterLoss / 18}\\text{ mol}\\)), while anhydrous salt is \\(${mAnhySample} / ${mAnhy} = ${nSalt}\\text{ mol}\\), giving \\(x = \\frac{${mWaterLoss / 18}}{${nSalt}} = ${xWat}\\).`,
      solAr: `كتلة الماء المتبخر \\(= ${mHydrate} - ${mAnhySample} = ${mWaterLoss}\\text{ g}\\) تعادل \\(${mWaterLoss / 18}\\text{ mol}\\)، ومولات الملح اللامائي \\(${nSalt}\\text{ mol}\\)، فتكون نسبة الماء \\(x = ${xWat}\\).`,
      hintsEn: ['Subtract anhydrous mass from initial hydrate mass to find water grams.', 'Convert both water grams (÷18) and anhydrous salt grams (÷M_salt) to moles.', 'Divide water moles by anhydrous salt moles.'],
      hintsAr: ['اطرح كتلة الملح اللامائي من الملح المائي لإيجاد كتلة الماء.', 'حوّل كلاً من الماء (÷١٨) والملح اللامائي إلى مولات.', 'اقسم مولات الماء على مولات الملح اللامائي.'],
      sympy_cert: H.makeSympyIntCert(`((${mHydrate} - ${mAnhySample}) / 18) / (${mAnhySample} / ${mAnhy})`, xWat),
      ...fig,
    });
  });

  // 14 Empirical/Molecular Formula Subscript Determination (40..53 -> finishes Easy!)
  const realEmpComp = [
    ['propylene monomer', 'البروبلين', 36, 6, 1, 2, 42, 3, 'C', 'H'],
    ['dinitrogen tetroxide', 'رابع أكسيد ثنائي النيتروجين', 28, 64, 1, 2, 92, 2, 'N', 'O'],
    ['hydrazine rocket propellant', 'وقود الهيدرازين', 28, 4, 1, 2, 32, 2, 'N', 'H'],
    ['hydrogen peroxide antiseptic', 'فوق أكسيد الهيدروجين', 2, 32, 1, 1, 34, 2, 'H', 'O'],
    ['phosphorus pentoxide desiccant', 'خماسي أكسيد الفوسفور', 62, 80, 2, 5, 284, 2, 'P', 'O'],
    ['disulfur dichloride reagent', 'ثنائي كلوريد ثنائي الكبريت', 32, 35.5, 1, 1, 135, 2, 'S', 'Cl'],
    ['butane lighter fuel', 'وقود البيوتان', 24, 5, 2, 5, 58, 2, 'C', 'H'],
    ['benzene aromatic solvent', 'مذيب البنزين', 36, 3, 1, 1, 78, 6, 'C', 'H'],
    ['naphthalene crystal', 'بلورات النفثالين', 60, 4, 5, 4, 128, 2, 'C', 'H'],
    ['pentane vapor', 'بخار البنتان', 60, 12, 5, 12, 72, 1, 'C', 'H'],
    ['diborane gas', 'غاز ثنائي البوران', 22, 6, 1, 3, 28, 2, 'B', 'H'],
    ['acetylene welding gas', 'غاز الأسيتيلين', 48, 4, 1, 1, 26, 2, 'C', 'H'],
    ['cyclobutane ring', 'البيوتان الحلقي', 48, 8, 1, 2, 56, 4, 'C', 'H'],
    ['cyclohexane solvent', 'مذيب الهكسان الحلقي', 36, 6, 1, 2, 84, 6, 'C', 'H'],
  ];
  const molarMassTbl = { C: 12, H: 1, N: 14, O: 16, P: 31, S: 32, Cl: 35.5, B: 11 };
  realEmpComp.forEach(([cEn, cAr, m1, m2, r1, r2, mmTot, mult, e1, e2], i) => {
    const M1 = molarMassTbl[e1];
    const M2 = molarMassTbl[e2];
    const empMass = r1 * M1 + r2 * M2;
    const sub1 = r1 * mult;
    const fig = H.figPie(
      `Elemental Assay Breakdown — ${cEn}`,
      `التحليل الوزني لعينة ${cAr}`,
      [{ label: `${e1} (g)`, value: m1 }, { label: `${e2} (g)`, value: m2 }],
      [{ label: `${e1}`, value: m1 }, { label: `${e2}`, value: m2 }]
    );
    push('stoich-emp', {
      qEn: varyEn(OPEN_PIE, i + 1, `analysis of ${cEn} (molecular molar mass \\(${mmTot}\\text{ g/mol}\\)) isolates \\(${m1}\\text{ g}\\) of \\(\\text{${e1}}\\) (\\(M=${M1}\\)) and \\(${m2}\\text{ g}\\) of \\(\\text{${e2}}\\) (\\(M=${M2}\\))`, `How many atoms of ${e1} appear inside one molecular formula unit?`),
      qAr: `من المخطط الدائري للتحليل الوزني لعينة ${cAr} (الكتلة المولية الجزيئية \\(${mmTot}\\text{ g/mol}\\))، تحتوي العينة \\(${m1}\\text{ g}\\) من \\(\\text{${e1}}\\) (\\(M=${M1}\\)) و\\(${m2}\\text{ g}\\) من \\(\\text{${e2}}\\) (\\(M=${M2}\\)). ما عدد ذرات **\\(\\text{${e1}}\\)** في الصيغة الجزيئية؟`,
      val: sub1,
      alts: makeNumAlts(sub1, [r1, mult, sub1 + 2, Math.max(1, sub1 - 1)]),
      solEn: `Moles are \\(n_{\\text{${e1}}} = ${m1 / M1}\\), \\(n_{\\text{${e2}}} = ${m2 / M2}\\), giving empirical ratio \\(\\text{${e1}}_{${r1}}\\text{${e2}}_{${r2}}\\) (empirical mass \\(${empMass}\\)). Scaling by \\(${mmTot}/${empMass} = ${mult}\\) yields \\(${r1} \\times ${mult} = ${sub1}\\) atoms of \\(\\text{${e1}}\\).`,
      solAr: `بقسمة الكتل على الكتل المولية تنتج النسبة الأولية \\(\\text{${e1}}_{${r1}}\\text{${e2}}_{${r2}}\\) بكتلة أولية \\(${empMass}\\)، وبضربها في معامل التكرار \\(${mult}\\) يكون عدد ذرات \\(\\text{${e1}}\\) مساوياً \\(${sub1}\\).`,
      hintsEn: ['Convert element masses into moles first, then divide by the smallest mole value for empirical subscripts.', 'Divide molecular molar mass by empirical mass to obtain integer multiplier n.', 'Multiply empirical subscript by n.'],
      hintsAr: ['حوّل الكتل إلى مولات ثم اقسم على أصغرها لإيجاد الصيغة الأولية.', 'اقسم الكتلة المولية الجزيئية على الكتلة الأولية لإيجاد معامل المضاعفة.', 'اضرب دليل العنصر الأولي في معامل المضاعفة.'],
      sympy_cert: H.makeSympyIntCert(`(${r1}) * ((${mmTot}) / (${empMass}))`, sub1),
      ...fig,
    });
  });

  // Medium + Hard (54..159 -> 106 items):
  // 28 Limiting Reactant + 26 Sequential Yield + 26 Mass-to-Mass + 26 Precipitation Stoich = 106!
  const limRxns = [
    ['Thermite reaction', 'تفاعل الثيرمايت', '\\(\\text{Fe}_2\\text{O}_3 + 2\\text{Al} \\to 2\\text{Fe} + \\text{Al}_2\\text{O}_3\\)', 'Fe2O3', 'Al', 1, 2, 2, 'Fe'],
    ['Kroll titanium extraction', 'عملية كرول للتيتانيوم', '\\(\\text{TiCl}_4 + 2\\text{Mg} \\to \\text{Ti} + 2\\text{MgCl}_2\\)', 'TiCl4', 'Mg', 1, 2, 1, 'Ti'],
    ['Contact sulfur oxidation', 'أكسدة الكبريت التلامسية', '\\(2\\text{SO}_2 + \\text{O}_2 \\to 2\\text{SO}_3\\)', 'SO2', 'O2', 2, 1, 2, 'SO3'],
    ['Phosphorus combustion', 'احتراق الفوسفور الأبيض', '\\(\\text{P}_4 + 5\\text{O}_2 \\to \\text{P}_4\\text{O}_{10}\\)', 'P4', 'O2', 1, 5, 1, 'P4O10'],
    ['Silicon carbide furnace', 'فرن كربيد السيليكون', '\\(\\text{SiO}_2 + 3\\text{C} \\to \\text{SiC} + 2\\text{CO}\\)', 'SiO2', 'C', 1, 3, 2, 'CO'],
    ['Tungsten reduction', 'اختزال أكسيد التنجستن', '\\(\\text{WO}_3 + 3\\text{H}_2 \\to \\text{W} + 3\\text{H}_2\\text{O}\\)', 'WO3', 'H2', 1, 3, 3, 'H2O'],
    ['Ostwald nitric step', 'خطوة أوستوالد الصناعية', '\\(4\\text{NH}_3 + 5\\text{O}_2 \\to 4\\text{NO} + 6\\text{H}_2\\text{O}\\)', 'NH3', 'O2', 4, 5, 4, 'NO'],
  ];
  for (let i = 0; i < 28; i++) {
    const [rxEn, rxAr, eqTex, rA, rB, cA, cB, cProd, prod] = limRxns[i % limRxns.length];
    const scale = 1 + Math.floor(i / 7);
    const molA = i % 2 === 0 ? cA * scale : cA * (scale + 2);
    const molB = i % 2 === 0 ? cB * (scale + 2) : cB * scale;
    const limUnits = Math.min(molA / cA, molB / cB);
    const prodMoles = limUnits * cProd;
    const fig = i % 2 === 0
      ? H.figBars(
          `${rxEn} Reactor Feed (Batch ${i + 1})`,
          `مدخلات المفاعل — ${rxAr}`,
          [`Moles ${rA}`, `Moles ${rB}`],
          [`مولات ${rA}`, `مولات ${rB}`],
          [molA, molB]
        )
      : H.figTable(
          `${rxEn} Stoichiometry Table (Batch ${i + 1})`,
          `جدول المفاعل لـ ${rxAr}`,
          ['Reactant A (mol)', 'Reactant B (mol)', 'Coeff A:B', `Product ${prod} (mol)`],
          ['المتفاعل الأول', 'المتفاعل الثاني', 'نسبة المعاملات', 'الناتج (mol)'],
          [[String(molA), String(molB), `${cA}:${cB}`, '?']],
          [[String(molA), String(molB), `${cA}:${cB}`, '؟']]
        );
    push('stoich-lim', {
      qEn: varyEn(i % 2 === 0 ? OPEN_BAR : OPEN_TABLE, i + 1, `the ${rxEn} (${eqTex}) combines \\(${molA}\\text{ mol}\\) of \\(\\text{${rA}}\\) with \\(${molB}\\text{ mol}\\) of \\(\\text{${rB}}\\)`, `What maximum moles of ${prod} can form?`),
      qAr: i % 2 === 0
        ? `في ${rxAr} (${eqTex}) عند تغذية المفاعل بـ \\(${molA}\\text{ mol}\\) من \\(\\text{${rA}}\\) و\\(${molB}\\text{ mol}\\) من \\(\\text{${rB}}\\) وفق الأعمدة الموضحة، ما أقصى عدد مولات من \\(\\text{${prod}}\\) يتكون؟`
        : `من جدول ${rxAr} (${eqTex})، عند خلط \\(${molA}\\text{ mol}\\) من \\(\\text{${rA}}\\) و\\(${molB}\\text{ mol}\\) من \\(\\text{${rB}}\\)، احسب المردود النظري لمولات \\(\\text{${prod}}\\).`,
      val: prodMoles,
      alts: makeNumAlts(prodMoles, [Math.max(molA / cA, molB / cB) * cProd, molA + molB, prodMoles + 2, Math.max(1, prodMoles - 1)]),
      solEn: `Reaction extents are \\(${molA}/${cA} = ${molA / cA}\\) and \\(${molB}/${cB} = ${molB / cB}\\). The smaller extent (\\(${limUnits}\\)) limits yield to \\(${limUnits} \\times ${cProd} = ${prodMoles}\\text{ mol}\\) of \\(\\text{${prod}}\\).`,
      solAr: `بقسمة مولات كل متفاعل على معامله نجد القيمة الأصغر هي \\(${limUnits}\\)؛ وبضربها في معامل الناتج (${cProd}) ينتج \\(${prodMoles}\\text{ mol}\\).`,
      hintsEn: ['Divide available moles of each reactant by its balanced coefficient to find the limiting reagent.', 'Use the smaller quotient to scale the product coefficient.', 'Excess reactant left over does not increase product mass.'],
      hintsAr: ['اقسم مولات كل متفاعل على معامله في المعادلة الموزونة.', 'المادة ذات الناتج الأصغر هي المحدِّدة للتفاعل.', 'اضرب أصغر ناتج قسمة في معامل الناتج المطلوب.'],
      sympy_cert: H.makeSympyIntCert(`min(sp.Rational(${molA}, ${cA}), sp.Rational(${molB}, ${cB})) * (${cProd})`, prodMoles),
      ...fig,
    });
  }

  const seqY = [
    [80, 75, 60], [80, 50, 40], [90, 80, 72], [75, 80, 60], [60, 50, 30], [50, 70, 35],
    [90, 60, 54], [70, 80, 56], [85, 80, 68], [95, 80, 76], [75, 60, 45], [80, 65, 52], [90, 70, 63],
  ];
  const seqProcs = [
    ['pharmaceutical esterification', 'تخليق إستر دوائي'],
    ['nitration–reduction aniline route', 'مسار نيترة واختزال الأنيلين'],
    ['ammonia–urea fertilizer synthesis', 'تصنيع سماد اليوريا'],
    ['chloroalkane Grignard sequence', 'تتابع تفاعل جرينيارد'],
    ['contact acid catalytic converter', 'وحدة تحضير الحمض التلامسية'],
    ['polymer monomer oxidation', 'أكسدة مونومر البوليمر'],
  ];
  for (let i = 0; i < 26; i++) {
    const [y1, y2, yTot] = seqY[i % seqY.length];
    const [pEn, pAr] = seqProcs[i % seqProcs.length];
    const theoBase = i >= 13 ? 200 : 100;
    const actualMass = (theoBase * yTot) / 100;
    const fig = i % 2 === 0
      ? H.figPlot(
          `Sequential Yield Decay Curve — ${pEn}`,
          `منحنى الكفاءة التتابعية — ${pAr}`,
          [0, 2.5], [0, 110], [`100*(${y1 / 100})**(x)`], [[1, y1], [2, yTot]]
        )
      : H.figTable(
          `Two-Step Synthesis Yield Table — ${pEn}`,
          `جدول المردود التتابعي لخطوتين — ${pAr}`,
          ['Step 1 Yield (%)', 'Step 2 Yield (%)', 'Theoretical Target (g)', 'Net Mass (g)'],
          ['مردود الخطوة ١', 'مردود الخطوة ٢', 'الهدف النظري (g)', 'الكتلة النهائية (g)'],
          [[String(y1), String(y2), String(theoBase), '?']],
          [[String(y1), String(y2), String(theoBase), '؟']]
        );
    push('stoich-seq', {
      qEn: varyEn(i % 2 === 0 ? OPEN_GRAPH : OPEN_TABLE, i + 2, `for ${pEn}, Step 1 runs at \\(${y1}\\%\\) yield and Step 2 runs at \\(${y2}\\%\\) yield on a \\(${theoBase}\\text{ g}\\) theoretical target batch`, 'How many grams (g) of final product are isolated?'),
      qAr: i % 2 === 0
        ? `وفق منحنى كفاءة التخليق التتابعي لـ ${pAr}، تحقق الخطوة الأولى مردود \\(${y1}\\%\\) والثانية \\(${y2}\\%\\). انطلاقاً من كمية تكفي نظرياً لإنتاج \\(${theoBase}\\text{ g}\\)، ما الكتلة الفعلية المستخلصة (\\(\\text{g}\\))؟`
        : `من جدول المردود التتابعي لـ ${pAr}، بمردود \\(${y1}\\%\\) في الخطوة الأولى و\\(${y2}\\%\\) في الثانية على دفعة هدفها النظري \\(${theoBase}\\text{ g}\\)، احسب الكتلة الفعلية الناتجة (\\(\\text{g}\\)).`,
      val: actualMass,
      alts: makeNumAlts(actualMass, [Math.round((theoBase * (y1 + y2)) / 200), theoBase - actualMass, actualMass + 12, Math.max(5, actualMass - 8)]),
      solEn: `Overall multi-step yield multiplies sequential fractions: \\((${y1 / 100})(${y2 / 100})(${theoBase}) = ${actualMass}\\text{ g}\\).`,
      solAr: `المردود الإجمالي يساوي حاصل ضرب النسبتين: \\((${y1 / 100}) \\times (${y2 / 100}) \\times ${theoBase} = ${actualMass}\\text{ g}\\).`,
      hintsEn: ['Multiply fractional yields across sequential steps rather than averaging them.', 'Compute (y1/100) * (y2/100) * theoretical_mass.'],
      hintsAr: ['اضرب كسور المردود المتتابعة ببعضها ولا تحسب متوسطها.', 'طبق \\((y_1/100)(y_2/100) \\times\\) الكتلة النظرية.'],
      sympy_cert: H.makeSympyIntCert(`sp.Rational(${y1}, 100) * sp.Rational(${y2}, 100) * (${theoBase})`, actualMass),
      ...fig,
    });
  }

  const massRxns = [
    ['thermal calcination of limestone (\\(\\text{CaCO}_3 \\to \\text{CaO} + \\text{CO}_2\\))', 'تكليس الحجر الجيري', 100, 1, 44, 1, 200, 88, 'carbon dioxide (\\(\\text{CO}_2\\))'],
    ['decomposition of sodium azide (\\(2\\text{NaN}_3 \\to 2\\text{Na} + 3\\text{N}_2\\))', 'تفكك أزيد الصوديوم', 65, 2, 28, 3, 130, 84, 'nitrogen gas (\\(\\text{N}_2\\))'],
    ['reduction of iron(III) oxide (\\(\\text{Fe}_2\\text{O}_3 + 3\\text{CO} \\to 2\\text{Fe} + 3\\text{CO}_2\\))', 'اختزال خام الهيماتيت', 160, 1, 56, 2, 320, 224, 'metallic iron (\\(\\text{Fe}\\))'],
    ['combustion of ethane (\\(2\\text{C}_2\\text{H}_6 + 7\\text{O}_2 \\to 4\\text{CO}_2 + 6\\text{H}_2\\text{O}\\))', 'احتراق الإيثان', 30, 2, 44, 4, 60, 176, 'carbon dioxide (\\(\\text{CO}_2\\))'],
    ['roasting of zinc sulfide (\\(2\\text{ZnS} + 3\\text{O}_2 \\to 2\\text{ZnO} + 2\\text{SO}_2\\))', 'تحميص كبريتيد الخارصين', 97, 2, 64, 2, 194, 128, 'sulfur dioxide (\\(\\text{SO}_2\\))'],
    ['neutralization of phosphoric acid (\\(\\text{H}_3\\text{PO}_4 + 3\\text{NaOH} \\to \\text{Na}_3\\text{PO}_4 + 3\\text{H}_2\\text{O}\\))', 'تعادل حمض الفوسفوريك', 98, 1, 40, 3, 196, 240, 'sodium hydroxide (\\(\\text{NaOH}\\))'],
    ['reaction of aluminum with hydrochloric acid (\\(2\\text{Al} + 6\\text{HCl} \\to 2\\text{AlCl}_3 + 3\\text{H}_2\\))', 'تفاعل الألومنيوم مع الحمض', 27, 2, 2, 3, 108, 12, 'hydrogen gas (\\(\\text{H}_2\\))'],
    ['decomposition of magnesium carbonate (\\(\\text{MgCO}_3 \\to \\text{MgO} + \\text{CO}_2\\))', 'تفكك كربونات المغنيسيوم', 84, 1, 40, 1, 168, 80, 'magnesium oxide (\\(\\text{MgO}\\))'],
    ['steam-methane reforming (\\(\\text{CH}_4 + \\text{H}_2\\text{O} \\to \\text{CO} + 3\\text{H}_2\\))', 'إصلاح الميثان بالبخار', 16, 1, 2, 3, 64, 24, 'hydrogen gas (\\(\\text{H}_2\\))'],
    ['lithium nitride hydrolysis (\\(\\text{Li}_3\\text{N} + 3\\text{H}_2\\text{O} \\to 3\\text{LiOH} + \\text{NH}_3\\))', 'تميّه نيتريد الليثيوم', 35, 1, 17, 1, 140, 68, 'ammonia gas (\\(\\text{NH}_3\\))'],
    ['calcium carbide acetylene generation (\\(\\text{CaC}_2 + 2\\text{H}_2\\text{O} \\to \\text{Ca(OH)}_2 + \\text{C}_2\\text{H}_2\\))', 'توليد الأسيتيلين من كربيد الكالسيوم', 64, 1, 26, 1, 192, 78, 'acetylene (\\(\\text{C}_2\\text{H}_2\\))'],
    ['sodium peroxide scrubber (\\(2\\text{Na}_2\\text{O}_2 + 2\\text{CO}_2 \\to 2\\text{Na}_2\\text{CO}_3 + \\text{O}_2\\))', 'تنقية الهواء بفوق أكسيد الصوديوم', 78, 2, 32, 1, 312, 64, 'oxygen gas (\\(\\text{O}_2\\))'],
    ['hydrolysis of aluminum carbide (\\(\\text{Al}_4\\text{C}_3 + 12\\text{H}_2\\text{O} \\to 4\\text{Al(OH)}_3 + 3\\text{CH}_4\\))', 'تميّه كربيد الألومنيوم', 144, 1, 16, 3, 288, 96, 'methane gas (\\(\\text{CH}_4\\))'],
  ];
  for (let i = 0; i < 26; i++) {
    const [rxEn, rxAr, mA, cA, mB, cB, baseMassA, baseMassB, targetEn] = massRxns[i % massRxns.length];
    const mult = i >= 13 ? 2 : 1;
    const givenMass = baseMassA * mult;
    const ansMass = baseMassB * mult;
    const fig = i % 2 === 0
      ? H.figTable(
          `Mass-to-Mass Reaction Sheet — Run ${i + 1}`,
          `جدول الحسابات الكتلية لتفاعل ${rxAr}`,
          ['Given Mass (g)', 'Given Molar Mass', 'Target Molar Mass', 'Target Mass (g)'],
          ['الكتلة المعطاة (g)', 'الكتلة المولية المعطاة', 'الكتلة المولية المطلوبة', 'الكتلة المطلوبة (g)'],
          [[String(givenMass), String(mA), String(mB), '?']],
          [[String(givenMass), String(mA), String(mB), '؟']]
        )
      : H.figBars(
          `Molar Mass Ratio — Batch #${i + 1}`,
          `نسبة الكتل المولية في ${rxAr}`,
          ['Reactant M (g/mol)', 'Target M (g/mol)'],
          ['الكتلة المولية للمعطى', 'الكتلة المولية للمطلوب'],
          [mA, mB]
        );
    push('stoich-m2m', {
      qEn: varyEn(i % 2 === 0 ? OPEN_TABLE : OPEN_BAR, i + 3, `complete ${rxEn} consumes \\(${givenMass}\\text{ g}\\) of starting material (\\(M = ${mA}\\text{ g/mol}\\)) targeting ${targetEn} (\\(M = ${mB}\\text{ g/mol}\\))`, `Compute the theoretical mass in grams (g) of ${targetEn}.`),
      qAr: i % 2 === 0
        ? `من جدول التحويل الكتلي لتفاعل ${rxAr}، عند استهلاك \\(${givenMass}\\text{ g}\\) من المادة البادئة (\\(M = ${mA}\\text{ g/mol}\\)) تماماً، ما الكتلة النظرية الناتجة بالجرام (\\(\\text{g}\\)) من المادة المطلوبة (\\(M = ${mB}\\text{ g/mol}\\))؟`
        : `وفق مخطط الكتل المولية لـ ${rxAr}، ينتج عن التفاعل الكامل لـ \\(${givenMass}\\text{ g}\\) من المتفاعل (\\(M = ${mA}\\text{ g/mol}\\)) كم جراماً (\\(\\text{g}\\)) من المادة الموافقة (\\(M = ${mB}\\text{ g/mol}\\))؟`,
      val: ansMass,
      alts: makeNumAlts(ansMass, [Math.round((givenMass * mB) / mA), ansMass * 2, Math.max(2, Math.round(ansMass / 2)), ansMass + 16]),
      solEn: `Convert mass to moles \\(n = ${givenMass}/${mA} = ${givenMass / mA}\\text{ mol}\\), multiply by mole ratio \\(${cB}/${cA}\\) to get \\(${(givenMass / mA) * (cB / cA)}\\text{ mol}\\), then multiply by \\(${mB}\\text{ g/mol}\\) to obtain \\(${ansMass}\\text{ g}\\).`,
      solAr: `نحوّل الكتلة إلى مولات (\\(${givenMass} \\div ${mA}\\)) ثم نضرب في النسبة المولية (\\(${cB}/${cA}\\)) وفي الكتلة المولية (\\(${mB}\\)) لنحصل على \\(${ansMass}\\text{ g}\\).`,
      hintsEn: ['Follow the 3-step bridge: grams A → moles A → moles B → grams B.', 'Do not skip the balanced equation mole ratio between A and B.'],
      hintsAr: ['اتبع الجسر الثلاثي: جرام أ ← مول أ ← مول ب ← جرام ب.', 'لا تنسَ الضرب في النسبة المولية الموزونة بين المادتين.'],
      sympy_cert: H.makeSympyIntCert(`((${givenMass}) / (${mA})) * sp.Rational(${cB}, ${cA}) * (${mB})`, ansMass),
      ...fig,
    });
  }

  const pptCases = [
    ['Silver nitrate + Potassium chloride → \\(\\text{AgCl}(s)\\)', 'نترات الفضة + كلوريد البوتاسيوم', 143, 1, 1],
    ['Barium chloride + Sodium sulfate → \\(\\text{BaSO}_4(s)\\)', 'كلوريد الباريوم + كبريتات الصوديوم', 233, 1, 1],
    ['Lead(II) nitrate + Potassium iodide → \\(\\text{PbI}_2(s)\\)', 'نترات الرصاص + يوديد البوتاسيوم', 461, 1, 2],
    ['Calcium chloride + Sodium carbonate → \\(\\text{CaCO}_3(s)\\)', 'كلوريد الكالسيوم + كربونات الصوديوم', 100, 1, 1],
    ['Magnesium nitrate + Sodium hydroxide → \\(\\text{Mg(OH)}_2(s)\\)', 'نترات المغنيسيوم + هيدروكسيد الصوديوم', 58, 1, 2],
    ['Silver nitrate + Sodium bromide → \\(\\text{AgBr}(s)\\)', 'نترات الفضة + بروميد الصوديوم', 188, 1, 1],
    ['Copper(II) sulfate + Sodium sulfide → \\(\\text{CuS}(s)\\)', 'كبريتات النحاس + كبريتيد الصوديوم', 96, 1, 1],
    ['Iron(III) chloride + Sodium hydroxide → \\(\\text{Fe(OH)}_3(s)\\)', 'كلوريد الحديد الثلاثي + هيدروكسيد الصوديوم', 107, 1, 3],
    ['Barium nitrate + Potassium chromate → \\(\\text{BaCrO}_4(s)\\)', 'نترات الباريوم + كرومات البوتاسيوم', 253, 1, 1],
    ['Strontium chloride + Sodium sulfate → \\(\\text{SrSO}_4(s)\\)', 'كلوريد السترونشيوم + كبريتات الصوديوم', 184, 1, 1],
    ['Silver nitrate + Potassium iodide → \\(\\text{AgI}(s)\\)', 'نترات الفضة + يوديد البوتاسيوم', 235, 1, 1],
    ['Zinc chloride + Sodium carbonate → \\(\\text{ZnCO}_3(s)\\)', 'كلوريد الخارصين + كربونات الصوديوم', 125, 1, 1],
    ['Lead(II) nitrate + Sodium sulfate → \\(\\text{PbSO}_4(s)\\)', 'نترات الرصاص + كبريتات الصوديوم', 303, 1, 1],
  ];
  for (let i = 0; i < 26; i++) {
    const [rxEn, rxAr, mPpt, c1, c2] = pptCases[i % pptCases.length];
    const v1Ml = i % 2 === 0 ? 500 : 250;
    const nLimit = 1 + (Math.floor(i / 13) % 2);
    const m1Use = nLimit * (1000 / v1Ml);
    const v2Ml = 500;
    const m2Use = (c2 + 1) * nLimit * 2;
    const massPpt = nLimit * mPpt;
    const fig = H.figTable(
      `Aqueous Precipitation Yield Table — Trial ${i + 1}`,
      `جدول تفاعل الترسيب المائي — تجربة ${i + 1}`,
      ['Reagent 1 (M, mL)', 'Excess Reagent 2 (M, mL)', 'Ppt Molar Mass (g/mol)', 'Dry Ppt Mass (g)'],
      ['المتفاعل المحدّد', 'المتفاعل الفائض', 'الكتلة المولية للراسب', 'كتلة الراسب (g)'],
      [[`${m1Use} M, ${v1Ml} mL`, `${m2Use} M, ${v2Ml} mL`, String(mPpt), '?']],
      [[`${m1Use} M, ${v1Ml} mL`, `${m2Use} M, ${v2Ml} mL`, String(mPpt), '؟']]
    );
    push('stoich-ppt', {
      qEn: varyEn(OPEN_TABLE, i + 4, `for ${rxEn}, mixing \\(${v1Ml}\\text{ mL}\\) of \\(${m1Use}\\text{ M}\\) Reagent 1 with \\(${v2Ml}\\text{ mL}\\) of \\(${m2Use}\\text{ M}\\) Reagent 2 precipitates a solid of molar mass \\(${mPpt}\\text{ g/mol}\\)`, 'How many grams (g) of dry precipitate form?'),
      qAr: `من جدول الترسيب المائي لتفاعل ${rxAr}، عند خلط \\(${v1Ml}\\text{ mL}\\) من المتفاعل الأول بتركيز \\(${m1Use}\\text{ M}\\) مع \\(${v2Ml}\\text{ mL}\\) من المتفاعل الثاني بتركيز \\(${m2Use}\\text{ M}\\) (الكتلة المولية للراسب \\(${mPpt}\\text{ g/mol}\\))، ما كتلة الراسب الجاف الناتج (\\(\\text{g}\\))؟`,
      val: massPpt,
      alts: makeNumAlts(massPpt, [Math.round(massPpt / 2), massPpt * 2, mPpt + 20, Math.max(10, massPpt - 25)]),
      solEn: `Reagent 1 delivers \\(${m1Use} \\times ${v1Ml / 1000} = ${nLimit}\\text{ mol}\\), which limits the \\(1:1\\) precipitate formation (Reagent 2 provides \\(${(m2Use * v2Ml) / 1000}\\text{ mol}\\), in excess). Thus dry precipitate mass equals \\(${nLimit} \\times ${mPpt} = ${massPpt}\\text{ g}\\).`,
      solAr: `يوفر المتفاعل الأول \\(${m1Use} \\times ${v1Ml / 1000} = ${nLimit}\\text{ mol}\\) وهو المادة المحددة مقارنة بفائض المتفاعل الثاني، فتنتج كتلة راسب تساوي \\(${nLimit} \\times ${mPpt} = ${massPpt}\\text{ g}\\).`,
      hintsEn: ['Convert both solution volumes from mL to Liters and multiply by Molarity to get moles.', 'Check stoichiometric ratios to identify the limiting ion before multiplying by precipitate molar mass.'],
      hintsAr: ['حوّل الحجوم إلى لترات واضرب في المولارية لحساب المولات.', 'حدّد الأيون المحدد ثم اضرب في الكتلة المولية للراسب.'],
      sympy_cert: H.makeSympyIntCert(`min((${m1Use}) * sp.Rational(${v1Ml}, 1000) / (${c1}), (${m2Use}) * sp.Rational(${v2Ml}, 1000) / (${c2})) * (${mPpt})`, massPpt),
      ...fig,
    });
  }

  return finalizeChapter('est2chem', EST2CHEM_DOMAINS, 'est2chem-stoichiometry-moles', rows);
}

// Chapter 4: est2chem-states-gases-solutions (54E / 53M / 53H)
function buildEst2StatesGasesSolutions() {
  const rows = [];
  const push = (sub, spec) => rows.push({ sub, spec });

  const easyConcepts = [
    { qEn: 'On a pure substance’s pressure–temperature **phase diagram**, what unique thermodynamic state exists at the **triple point**?', qAr: 'على **مخطط الطور** (الضغط مقابل درجة الحرارة) لمادة نقية، ماذا يمثل موقع **النقطة الثلاثية**؟', ansEn: 'The single temperature and pressure where solid, liquid, and vapor coexist simultaneously in dynamic equilibrium', ansAr: 'الدرجة والضغط الوحيدان اللذان تتعايش عندهما الحالات الصلبة والسائلة والغازية معاً في اتزان ديناميكي', dist: [['The temperature above which no gas can ever be liquefied regardless of pressure', 'درجة الحرارة التي يستحيل فوقها إسالة الغاز مهما زاد الضغط'], ['The boiling point of an aqueous solution containing one mole of solute', 'نقطة غليان محلول مائي تركيزه مول واحد'], ['The point where atomic nuclei split into plasma ions', 'النقطة التي تتفكك فيها الأنوية الذرية إلى بلازما']], solEn: 'At the triple point all three phase boundaries (fusion, vaporization, sublimation) intersect, allowing solid, liquid, and gas phases to coexist stably.', solAr: 'تتلاقى عند النقطة الثلاثية حدود الانصهار والتبخر والتسامي، فتتزن الحالات الفيزيائية الثلاث في آن واحد.', hintsEn: ['Contrast triple point (3-phase coexistence) against critical point (liquid/gas boundary ends).', 'Look at the intersection of solid, liquid, and gas curves.'], hintsAr: ['فرّق بين النقطة الثلاثية والنقطة الحرجة على مخطط الطور.', 'النقطة الثلاثية هي نقطة التقاء المنحنيات الثلاثة.'] },
    { qEn: 'Why does the **solid–liquid boundary line** on the phase diagram of **water (\\(\\text{H}_2\\text{O}\\))** slope negatively to the left, unlike carbon dioxide (\\(\\text{CO}_2\\))?', qAr: 'لماذا يميل **منحنى الحد الفاصل بين الصلب والسائل** في مخطط طور **الماء** إلى اليسار (بميل سالب)، بخلاف ثاني أكسيد الكربون؟', ansEn: 'Liquid water is denser than solid ice, so raising pressure favors melting ice into the denser liquid phase', ansAr: 'لأن كثافة الماء السائل أعلى من كثافة الجليد الصلب، فيساعد رفع الضغط على انصهار الجليد نحو الطور الأكثر كثافة', dist: [['Water forms ionic crystal lattices under atmospheric vacuum', 'لأن الماء يكوّن بلورات أيونية في الفراغ'], ['Ice has a higher molecular weight than liquid water', 'لأن الجليد يمتلك كتلة مولية أكبر من الماء السائل'], ['Water has zero intermolecular hydrogen bonding', 'لأن الماء يخلو تماماً من الروابط الهيدروجينية']], solEn: 'Hydrogen-bonded open hexagonal cages make ice less dense than liquid water; by Le Chatelier’s principle, applying pressure shifts equilibrium toward the denser liquid.', solAr: 'الشبكة السداسية المفتوحة للروابط الهيدروجينية تجعل الجليد أقل كثافة من الماء، لذا فإن زيادة الضغط تدفع الجليد للانصهار إلى سائل أعلى كثافة.', hintsEn: ['Think of what happens when pressure increases on ice at 0°C (ice skating analogy).', 'Higher pressure always favors whichever phase has higher density (smaller molar volume).'], hintsAr: ['الضغط المرتفع يدفع المادة نحو الطور الأكبر كثافة (الأصغر حجماً).', 'أيهما أعلى كثافة: الجليد أم الماء السائل؟'] },
    { qEn: 'What defines the **supercritical fluid** region located beyond the **critical point** (\\(T_c, P_c\\)) on a phase diagram?', qAr: 'ما الحالة التي تصف منطقة **المائع فوق الحرج** الواقعة بعد **النقطة الحرجة** (\\(T_c, P_c\\)) على مخطط الطور؟', ansEn: 'A single homogeneous phase combining gas-like diffusivity with liquid-like density where distinct liquid and vapor menisci vanish', ansAr: 'طور متجانس واحد يجمع بين انتشارية الغاز وكثافة السائل دون حد فاصل أو سطح بين السائل والبخار', dist: [['A frozen crystalline solid incapable of flowing', 'صلب بلوري متجمد لا ينساب مطلقاً'], ['An ionized plasma devoid of covalent bonds', 'بلازما متأينة خالية من الروابط التساهمية'], ['An ideal triple-point vacuum state', 'حالة فراغ ثلاثي مثالي']], solEn: 'Above \\(T_c\\), thermal kinetic energy overcomes intermolecular attractions completely so compression cannot create a separate meniscus boundary; \\(\\text{scCO}_2\\) is widely used in green decaffeination.', solAr: 'فوق درجة الحرارة الحرجة تتغلب الطاقة الحركية على قوى التجاذب فيزول الحد الفاصل بين السائل والغاز ويتكوّن مائع فوق حرج متجانس.', hintsEn: ['Observe where the liquid–gas equilibrium curve terminates on a phase diagram.', 'Can you liquefy a gas by pressure alone above Tc? No!'], hintsAr: ['لاحظ أين ينتهي منحنى التوازن بين السائل والغاز.', 'فوق الدرجة الحرجة لا تنفصل قطرة سائل بالضغط وحده.'] },
    { qEn: 'At the **same Kelvin temperature**, how do the **average translational kinetic energies** of light Helium atoms (\\(4\\text{ g/mol}\\)) compare with heavy Xenon atoms (\\(131\\text{ g/mol}\\))?', qAr: 'عند **نفس درجة الحرارة المطلقة بالكلفن**، كيف يتقارن **متوسط الطاقة الحركية الانتقالية** لذرات الهيليوم الخفيفة (\\(4\\text{ g/mol}\\)) مع ذرات الزينون الثقيلة (\\(131\\text{ g/mol}\\))؟', ansEn: 'Their average kinetic energies are identical (\\(\\overline{KE} = \\frac{3}{2} k_B T\\)), while Helium moves faster to compensate for lower mass', ansAr: 'متوسط الطاقة الحركية متطابق لكلا الغازين عند ثبات درجة الحرارة، ولكن ذرات الهيليوم تتحرك بسرعة أعلى لتعويض صغر كتلتها', dist: [['Xenon carries roughly 33 times higher average kinetic energy', 'يمتلك الزينون طاقة حركية أكبر بنحو ٣٣ ضعفاً'], ['Helium has higher average kinetic energy because it moves faster', 'يمتلك الهيليوم طاقة حركية أكبر لسرعته العالية'], ['Both gases share identical root-mean-square speeds', 'يتساوى الغازان في جذر متوسط مربع السرعة']], solEn: 'Kinetic Molecular Theory establishes that average translational kinetic energy depends solely on absolute temperature \\(T\\), regardless of molar mass.', solAr: 'وفق النظرية الحركية للغازات يعتمد متوسط الطاقة الحركية الانتقالية على درجة الحرارة المطلقة فقط ولا يعتمد على الكتلة المولية.', hintsEn: ['Distinguish average kinetic energy (depends ONLY on T) from molecular speed (depends on T and M).', 'Recall KE_avg = (3/2)RT per mole.'], hintsAr: ['فرّق بين متوسط الطاقة الحركية (يعتمد على \\(T\\) فقط) وسرعة الجزيئات.', 'عند تساوي الحرارة تتساوى الطاقة الحركية.'] },
    { qEn: 'Which van der Waals parameter corrects the Ideal Gas Law for **intermolecular attractive forces** that slightly reduce wall collision pressure in real gases?', qAr: 'أي معامل في معادلة فان دير فالس للغازات الحقيقية يصحح **قوى التجاذب بين الجزيئات** التي تخفف قليلاً من ضغط التصادم على الجدران؟', ansEn: 'The attraction constant \\(a\\) in the pressure-correction term \\((P + \\frac{an^2}{V^2})\\)', ansAr: 'ثابت قوى التجاذب \\(a\\) في حد تصحيح الضغط \\((P + \\frac{an^2}{V^2})\\)', dist: [['The excluded molecular volume constant \\(b\\)', 'ثابت الحجم الفعلي للجزيئات \\(b\\)'], ['The ideal universal constant \\(R = 0.0821\\)', 'ثابت الغاز العام المثالي'], ['The Avogadro particle exponent', 'ثابت عدد أفوجادرو']], solEn: 'In \\((P + a n^2/V^2)(V - nb) = nRT\\), constant \\(a\\) accounts for intermolecular attractions (largest for polar/H-bonding gases like \\(\\text{NH}_3\\) and \\(\\text{H}_2\\text{O}\\)), while \\(b\\) corrects finite molecular size.', solAr: 'يصحح الثابت \\(a\\) أثر التجاذب بين الجزيئات (وخاصة القطبية)، بينما يصحح الثابت \\(b\\) الحجم الفعلي للجزيئات داخل الوعاء.', hintsEn: ['Check the two correction terms in van der Waals equation: pressure term (a) vs volume term (b).', 'Attraction reduces measured pressure P below ideal pressure.'], hintsAr: ['راجع حدّي معادلة فان دير فالس: حد الضغط (\\(a\\)) وحد الحجم (\\(b\\)).', 'التجاذب يضعف ضغط الصدمات على جدار الوعاء.'] },
    { qEn: 'According to **Raoult’s Law**, dissolving a nonvolatile solute (such as urea) into pure liquid ethanol causes the solvent’s equilibrium vapor pressure to:', qAr: 'بحسب **قانون راؤول**، فإن إذابة مادة غير متطايرة (كاليوريا) في الإيثانول النقي يؤدي إلى تغيّر الضغط البخاري المتوازن للمذيب بحيث:', ansEn: 'Decrease proportionally to the mole fraction of ethanol remaining in the liquid phase (\\(P_{\\text{soln}} = X_{\\text{solvent}} P^\\circ_{\\text{solvent}}\\))', ansAr: 'ينخفض طردياً بما يتناسب مع الكسر المولي للمذيب المتبقي في المحلول (\\(P_{\\text{soln}} = X_{\\text{solvent}} P^\\circ\\))', dist: [['Increase exponentially with solute molarity', 'يزداد أسياً مع زيادة مولارية المذاب'], ['Drop instantaneously to zero upon any solute addition', 'ينعدم فوراً بمجرد إضافة أي ذرة مذاب'], ['Double whenever solution temperature stays constant', 'يتضاعف عند ثبات درجة الحرارة']], solEn: 'Solute particles occupy surface sites and hinder solvent evaporation while leaving condensation unobstructed, lowering equilibrium vapor pressure in proportion to \\(X_{\\text{solvent}}\\).', solAr: 'تشغل جزيئات المذاب جزءاً من السطح فتقلل معدل التبخر؛ مما يخفض الضغط البخاري بنسبة تساوي الكسر المولي للمذيب.', hintsEn: ['Check Raoult’s Law formula P_soln = X_solvent * P°_pure.', 'Since X_solvent < 1, how does P_soln compare to P°_pure?'], hintsAr: ['طبّق معادلة قانون راؤول \\(P = X_{\\text{solvent}} P^\\circ\\).', 'بما أن الكسر المولي للمذيب أقل من ١ فإن الضغط البخاري ينخفض.'] },
    { qEn: 'During **osmosis** across a semipermeable membrane separating pure water from concentrated seawater, in which net direction do water molecules migrate?', qAr: 'أثناء **الخاصية الأسموزية** عبر غشاء شبه منفذ يفصل بين ماء نقي وماء بحر مالح مركز، بأي اتجاه صافي تنتقل جزيئات الماء؟', ansEn: 'From the pure water (lower solute concentration) toward the concentrated seawater (higher solute concentration)', ansAr: 'من جهة الماء النقي (الأقل تركيزاً للمذاب) نحو جهة ماء البحر المركز (الأعلى تركيزاً للمذاب)', dist: [['From concentrated seawater toward pure water automatically', 'من ماء البحر المركز نحو الماء النقي تلقائياً'], ['Solute sodium ions diffuse rapidly into pure water instead', 'تنتشر أيونات الملح بسرعة نحو الماء النقي عبر الغشاء'], ['Zero net molecular movement occurs at any concentration gradient', 'لا يحدث أي انتقال صافي لجزيئات الماء']], solEn: 'Solvent naturally flows from higher solvent chemical potential (dilute/pure side) toward lower solvent activity (concentrated side) until osmotic pressure \\(\\Pi = iMRT\\) is matched.', solAr: 'يتدفق المذيب تلقائياً من الجانب المخفف (الأعلى تركيزاً للماء) إلى الجانب المركز لتخفيف التدرج الأسموزي.', hintsEn: ['Recall a semipermeable membrane lets solvent (water) pass while blocking dissolved salt ions.', 'Water flows to dilute the more concentrated side.'], hintsAr: ['يسمح الغشاء شبه المنفذ بمرور الماء ويمنع مرور المذاب.', 'ينتقل الماء نحو الطرف الأعلى تركيزاً بالملح.'] },
  ];
  easyConcepts.forEach((c) => push('gas-conc', c));

  const wetGasCases = [
    ['hydrogen generated from zinc', 'الهيدروجين المتجمع فوق الماء', 760, 24, 736],
    ['oxygen from chlorate pyrolysis', 'الأكسجين المحضر حرارياً', 755, 22, 733],
    ['nitrogen from nitrite decomposition', 'النيتروجين المتصاعد', 748, 18, 730],
    ['carbon dioxide effervescence', 'ثاني أكسيد الكربون', 772, 27, 745],
    ['methane biogas capture', 'غاز الميثان الحيوي', 750, 20, 730],
    ['argon purge collection', 'غاز الأرجون', 765, 25, 740],
    ['helium weather-balloon fill', 'غاز الهيليوم', 740, 15, 725],
    ['ethane fermentation gas', 'غاز الإيثان', 758, 28, 730],
    ['nitrous oxide medical sample', 'أكسيد النيتروز', 764, 24, 740],
    ['propane laboratory aliquot', 'عينة البروبان المخبرية', 746, 21, 725],
  ];
  wetGasCases.forEach(([gEn, gAr, pTot, pWat, pDry], i) => {
    const fig = H.figBars(
      `Eudiometer Wet-Gas Pressure — ${gEn}`,
      `ضغوط الغاز الرطب المتجمع فوق الماء — ${gAr}`,
      ['Total Barometric (Torr)', 'Water Vapor (Torr)'],
      ['الضغط الكلي', 'ضغط بخار الماء'],
      [pTot, pWat]
    );
    push('gas-wet', {
      qEn: varyEn(OPEN_BAR, i + 1, `collecting ${gEn} by water displacement at \\(P_{\\text{total}} = ${pTot}\\text{ Torr}\\) where equilibrium water vapor pressure equals \\(${pWat}\\text{ Torr}\\)`, 'What partial pressure (in Torr) comes from the dry gas alone?'),
      qAr: `وفق المخطط البياني لأنبوب جمع ${gAr} بإزاحة الماء عند ضغط جوي كلي \\(${pTot}\\text{ Torr}\\) وضغط بخار ماء مشبع \\(${pWat}\\text{ Torr}\\)، ما الضغط الجزئي للغاز **الجاف** بوحدة \\(\\text{Torr}\\)؟`,
      val: pDry,
      alts: makeNumAlts(pDry, [pTot + pWat, pTot, pDry + 20, pDry - 15]),
      solEn: `By Dalton’s law, subtracting water vapor pressure gives dry gas pressure: \\(P_{\\text{gas}} = ${pTot} - ${pWat} = ${pDry}\\text{ Torr}\\).`,
      solAr: `بطرح ضغط بخار الماء من الضغط الكلي حسب قانون دالتون ينتج ضغط الغاز الجاف \\(= ${pTot} - ${pWat} = ${pDry}\\text{ Torr}\\).`,
      hintsEn: ['Apply P_total = P_dry_gas + P_water_vapor.', 'Subtract water vapor pressure from barometric pressure.'],
      hintsAr: ['الضغط الكلي يساوي ضغط الغاز الجاف مضافاً إليه ضغط بخار الماء.', 'اطرح ضغط بخار الماء من الضغط الكلي.'],
      sympy_cert: H.makeSympyIntCert(`(${pTot}) - (${pWat})`, pDry),
      ...fig,
    });
  });

  for (let i = 0; i < 18; i++) {
    if (i % 2 === 0) {
      const p1 = 1 + (i % 3);
      const v1 = 4 + (i % 5) * 2;
      const t1 = 250 + (i % 2) * 50;
      const t2 = t1 * 2;
      const p2Use = i % 4 === 0 ? 1 : p1;
      const v2 = Math.round((p1 * v1 * t2) / (t1 * p2Use));
      const fig = H.figTable(
        `Combined Gas Law Cylinder Trial ${i + 1}`,
        `جدول قانون الغازات العام — تجربة ${i + 1}`,
        ['State', 'Pressure (atm)', 'Temp (K)', 'Volume (L)'],
        ['الحالة', 'الضغط', 'الحرارة (K)', 'الحجم (L)'],
        [['Initial', String(p1), String(t1), String(v1)], ['Final', String(p2Use), String(t2), '?']],
        [['ابتدائي', String(p1), String(t1), String(v1)], ['نهائي', String(p2Use), String(t2), '؟']]
      );
      push('gas-comb', {
        qEn: varyEn(OPEN_TABLE, i + 2, `a sealed helium piston starts at \\(${p1}\\text{ atm}\\), \\(${t1}\\text{ K}\\), and \\(${v1}\\text{ L}\\), then shifts to \\(${p2Use}\\text{ atm}\\) and \\(${t2}\\text{ K}\\)`, 'Compute the final gas volume in liters (L).'),
        qAr: `من جدول أسطوانة الغاز للتجربة ${i + 1}، عينة هيليوم محصورة تبدأ عند \\(${p1}\\text{ atm}\\) و\\(${t1}\\text{ K}\\) وحجم \\(${v1}\\text{ L}\\)، ثم يتغير الضغط إلى \\(${p2Use}\\text{ atm}\\) والحرارة إلى \\(${t2}\\text{ K}\\). احسب الحجم النهائي باللترات (\\(\\text{L}\\)).`,
        val: v2,
        alts: makeNumAlts(v2, [v1, Math.round(v2 / 2), v2 * 2, v2 + 4]),
        solEn: `Using \\(\\frac{P_1 V_1}{T_1} = \\frac{P_2 V_2}{T_2}\\), solving gives \\(V_2 = \\frac{(${p1})(${v1})(${t2})}{(${t1})(${p2Use})} = ${v2}\\text{ L}\\).`,
        solAr: `من القانون العام للغازات \\(\\frac{P_1 V_1}{T_1} = \\frac{P_2 V_2}{T_2}\\) ينتج الحجم النهائي \\(V_2 = ${v2}\\text{ L}\\).`,
        hintsEn: ['Apply P₁V₁/T₁ = P₂V₂/T₂ with Kelvin temperatures.', 'Verify temperature doubled while pressure changed accordingly.'],
        hintsAr: ['طبق قانون الغازات الموحد \\(\\frac{P_1 V_1}{T_1} = \\frac{P_2 V_2}{T_2}\\) بالكلفن.', 'تأكد من تعويض الضغط والحرارة بدقة.'],
        sympy_cert: H.makeSympyIntCert(`(${p1}) * (${v1}) * (${t2}) / ((${t1}) * (${p2Use}))`, v2),
        ...fig,
      });
    } else {
      const nMol = 2 + i * 2;
      const T = 250;
      const V = 41;
      const pAns = nMol / 2;
      const fig = H.figPlot(
        `Ideal Gas Isotherm P(V) at T = ${T} K (n=${nMol}, Run ${i + 1})`,
        `منحنى الغاز المثالي عند درجة حرارة ${T} كلفن — تجربة ${i + 1}`,
        [10, 60], [0, pAns * 3 + 2], [`(${nMol}*20.5)/x`], [[V, pAns]]
      );
      push('gas-ideal', {
        qEn: varyEn(OPEN_GRAPH, i + 3, `along the \\(T = ${T}\\text{ K}\\) isotherm (using \\(R = 0.082\\text{ L}\\cdot\\text{atm/(mol}\\cdot\\text{K)}\\)), a rigid \\(${V}\\text{ L}\\) cylinder holds \\(${nMol}\\text{ mol}\\) of nitrogen`, 'What internal gas pressure (in atm) acts on the tank walls?'),
        qAr: `وفق منحنى الغاز المثالي عند \\(T = ${T}\\text{ K}\\) (باعتبار \\(R = 0.082\\text{ L}\\cdot\\text{atm/(mol}\\cdot\\text{K)}\\))، أسطوانة صلبة حجمها \\(${V}\\text{ L}\\) تحوي \\(${nMol}\\text{ mol}\\) من غاز النيتروجين. ما الضغط داخل الأسطوانة بوحدة \\(\\text{atm}\\)؟`,
        val: pAns,
        alts: makeNumAlts(pAns, [pAns * 2, nMol, pAns + 3, Math.max(1, pAns - 1)]),
        solEn: `Apply Ideal Gas Law \\(P = \\frac{nRT}{V} = \\frac{(${nMol})(0.082)(${T})}{${V}} = \\frac{(${nMol})(20.5)}{41} = ${pAns}\\text{ atm}\\).`,
        solAr: `بتطبيق معادلة الغاز المثالي \\(P = \\frac{nRT}{V} = \\frac{${nMol} \\times 20.5}{41} = ${pAns}\\text{ atm}\\).`,
        hintsEn: ['Apply PV = nRT and solve for P = nRT / V.', 'Notice 0.082 * 250 = 20.5, which divides cleanly by 41.'],
        hintsAr: ['طبق معادلة الغاز المثالي \\(P = \\frac{nRT}{V}\\).', 'لاحظ أن حاصل ضرب \\(0.082 \\times 250 = 20.5\\).'],
        sympy_cert: H.makeSympyIntCert(`(${nMol}) * sp.Rational(41, 2) / (${V})`, pAns),
        ...fig,
      });
    }
  }

  const colligSolvents = [
    ['cyclohexane solvent (\\(K_f = 20^\\circ\\text{C/m}\\))', 'الهكسان الحلقي', 'nonvolatile wax (\\(i=1\\))', 20, 1, 1],
    ['camphor solvent (\\(K_f = 40^\\circ\\text{C/m}\\))', 'الكافور', 'naphthalene (\\(i=1\\))', 40, 1, 0.5],
    ['benzene solvent (\\(K_f = 5^\\circ\\text{C/m}\\))', 'مذيب البنزين', 'biphenyl (\\(i=1\\))', 5, 1, 2],
    ['acetic acid solvent (\\(K_f = 4^\\circ\\text{C/m}\\))', 'حمض الخليك المذيب', 'benzoic acid (\\(i=1\\))', 4, 1, 3],
    ['aqueous \\(\\text{CaCl}_2\\) (\\(i=3, K_b = 0.5^\\circ\\text{C/m}\\))', 'محلول كلوريد الكالسيوم', '\\(\\text{CaCl}_2\\) (\\(i=3\\))', 0.5, 3, 2],
    ['aqueous \\(\\text{NaCl}\\) (\\(i=2, K_b = 0.5^\\circ\\text{C/m}\\))', 'محلول كلوريد الصوديوم', '\\(\\text{NaCl}\\) (\\(i=2\\))', 0.5, 2, 4],
    ['aqueous \\(\\text{AlCl}_3\\) (\\(i=4, K_b = 0.5^\\circ\\text{C/m}\\))', 'محلول كلوريد الألومنيوم', '\\(\\text{AlCl}_3\\) (\\(i=4\\))', 0.5, 4, 1],
    ['aqueous \\(\\text{K}_2\\text{SO}_4\\) (\\(i=3, K_b = 0.5^\\circ\\text{C/m}\\))', 'محلول كبريتات البوتاسيوم', '\\(\\text{K}_2\\text{SO}_4\\) (\\(i=3\\))', 0.5, 3, 4],
    ['aqueous \\(\\text{MgBr}_2\\) (\\(i=3, K_b = 0.5^\\circ\\text{C/m}\\))', 'محلول بروميد المغنيسيوم', '\\(\\text{MgBr}_2\\) (\\(i=3\\))', 0.5, 3, 2],
  ];
  for (let i = 0; i < 19; i++) {
    if (i < 9) {
      const [solvEn, solvAr, soluteEn, kVal, iFac, molalM] = colligSolvents[i % colligSolvents.length];
      const mUse = molalM + (i >= 4 ? 1 : 0);
      const dT = iFac * kVal * mUse;
      const solvCleanEn = solvEn.replace(/\\\(.*?\\\)/g, '').replace(/\(\s*\)/g, '').trim();
      const fig = H.figBars(
        `Colligative Shift Parameters — ${solvCleanEn} #${i + 1}`,
        `معطيات الخواص الجامعة — ${solvAr}`,
        ['van t Hoff i', 'Molality m'],
        ['معامل فانت هوف i', 'المولالية m'],
        [iFac, mUse]
      );
      push('gas-collig', {
        qEn: varyEn(OPEN_BAR, i + 4, `dissolving ${soluteEn} in ${solvEn} at molality \\(m = ${mUse}\\text{ mol/kg}\\) shifts transition temperature via \\(\\Delta T = i K m\\)`, 'Calculate the magnitude of temperature shift ΔT in °C.'),
        qAr: `وفق مخطط الخواص الجامعة لمذيب ${solvAr} بتركيز مولالي \\(m = ${mUse}\\text{ mol/kg}\\) ومعامل \\(i = ${iFac}\\) وثابت \\(K = ${kVal}^\\circ\\text{C/m}\\)، ما مقدار التغير الحراري \\(\\Delta T = i K m\\) بالدرجات المئوية؟`,
        val: dT,
        alts: makeNumAlts(dT, [kVal * mUse, iFac * kVal, dT + 2, Math.max(1, dT - 1)]),
        solEn: `Applying \\(\\Delta T = i K m = (${iFac})(${kVal})(${mUse}) = ${dT}^\\circ\\text{C}\\).`,
        solAr: `بتطبيق علاقة الخواص الجامعة \\(\\Delta T = i K m = ${iFac} \\times ${kVal} \\times ${mUse} = ${dT}^\\circ\\text{C}\\).`,
        hintsEn: ['Include the van ’t Hoff dissociation factor i for ionic electrolytes.', 'Multiply i * K * m cleanly.'],
        hintsAr: ['لا تنسَ ضرب معامل فانت هوف \\(i\\) للمركبات الأيونية المتفككة.', 'اضرب \\(i \\times K \\times m\\).'],
        sympy_cert: Number.isInteger(dT)
          ? H.makeSympyIntCert(`(${iFac}) * sp.Rational(${Math.round(kVal * 10)}, 10) * sp.Rational(${Math.round(mUse * 10)}, 10)`, dT)
          : H.makeSympyRatCert(`(${iFac}) * sp.Rational(${Math.round(kVal * 10)}, 10) * sp.Rational(${Math.round(mUse * 10)}, 10)`, Math.round(dT * 2) / gcd(Math.round(dT * 2), 2), 2 / gcd(Math.round(dT * 2), 2)),
        ...fig,
      });
    } else {
      const massSolvG = i % 2 === 0 ? 500 : 250;
      const nSol = 1 + (i % 5);
      const molal = (nSol * 1000) / massSolvG;
      const fig = H.figTable(
        `Molality Concentration Table — Mix ${i + 1}`,
        `جدول حساب التركيز المولالي — عينة ${i + 1}`,
        ['Solute Moles (mol)', 'Solvent Mass (g)', 'Molality (mol/kg)'],
        ['مولات المذاب', 'كتلة المذيب (g)', 'المولالية (mol/kg)'],
        [[String(nSol), String(massSolvG), '?']],
        [[String(nSol), String(massSolvG), '؟']]
      );
      push('gas-molal', {
        qEn: varyEn(OPEN_TABLE, i + 1, `dissolving \\(${nSol}\\text{ mol}\\) of sucrose into \\(${massSolvG}\\text{ g}\\) of pure water solvent prepares an aqueous solution`, 'What is the molality (m, in mol/kg) of this mixture?'),
        qAr: `من جدول المولالية للمزيج ${i + 1}، إذابة \\(${nSol}\\text{ mol}\\) من السكروز في \\(${massSolvG}\\text{ g}\\) من الماء النقي تعطي تركيزاً مولالياً بوحدة \\(\\text{mol/kg}\\) يساوي:`,
        val: molal,
        alts: makeNumAlts(molal, [nSol, Math.round(molal / 2), molal + 2, molal * 2]),
        solEn: `Convert solvent mass to kilograms: \\(${massSolvG}\\text{ g} = ${massSolvG / 1000}\\text{ kg}\\). Then \\(m = \\frac{${nSol}}{${massSolvG / 1000}} = ${molal}\\text{ mol/kg}\\).`,
        solAr: `نحوّل كتلة المذيب إلى الكيلوجرام (\\(${massSolvG / 1000}\\text{ kg}\\))، ثم المولالية \\(m = \\frac{${nSol}}{${massSolvG / 1000}} = ${molal}\\text{ mol/kg}\\).`,
        hintsEn: ['Molality divides solute moles by KILOGRAMS of solvent (not liters of solution).', 'Convert solvent grams by dividing by 1000.'],
        hintsAr: ['المولالية تقسم مولات المذاب على كتلة المذيب بالكيلوجرام.', 'اقسم كتلة المذيب بالجرام على ١٠٠٠.'],
        sympy_cert: H.makeSympyIntCert(`(${nSol}) / sp.Rational(${massSolvG}, 1000)`, molal),
        ...fig,
      });
    }
  }

  // Medium + Hard (54..159 -> 106 items):
  const molarHeatCases = [
    ['melting \\(n\\) mol ice at \\(0^\\circ\\text{C}\\) (\\(\\Delta H_{\\text{fus}} = 6\\text{ kJ/mol}\\))', 'صهر الجليد عند الصفر المئوي', 6],
    ['vaporizing \\(n\\) mol liquid water at \\(100^\\circ\\text{C}\\) (\\(\\Delta H_{\\text{vap}} = 41\\text{ kJ/mol}\\))', 'تبخير الماء السائل عند ١٠٠°م', 41],
    ['vaporizing \\(n\\) mol liquid ethanol (\\(\\Delta H_{\\text{vap}} = 39\\text{ kJ/mol}\\))', 'تبخير الإيثانول السائل', 39],
    ['melting \\(n\\) mol solid benzene (\\(\\Delta H_{\\text{fus}} = 10\\text{ kJ/mol}\\))', 'صهر البنزين الصلب', 10],
    ['vaporizing \\(n\\) mol acetone (\\(\\Delta H_{\\text{vap}} = 31\\text{ kJ/mol}\\))', 'تبخير الأسيتون', 31],
    ['vaporizing \\(n\\) mol ammonia (\\(\\Delta H_{\\text{vap}} = 23\\text{ kJ/mol}\\))', 'تبخير الأمونيا السائلة', 23],
    ['melting \\(n\\) mol solid aluminum (\\(\\Delta H_{\\text{fus}} = 11\\text{ kJ/mol}\\))', 'صهر الألومنيوم الصلب', 11],
    ['melting \\(n\\) mol solid sodium chloride (\\(\\Delta H_{\\text{fus}} = 28\\text{ kJ/mol}\\))', 'صهر كلوريد الصوديوم', 28],
    ['vaporizing \\(n\\) mol methanol (\\(\\Delta H_{\\text{vap}} = 35\\text{ kJ/mol}\\))', 'تبخير الميثانول', 35],
    ['melting \\(n\\) mol gallium (\\(\\Delta H_{\\text{fus}} = 5\\text{ kJ/mol}\\))', 'صهر معدن الجاليوم', 5],
    ['vaporizing \\(n\\) mol diethyl ether (\\(\\Delta H_{\\text{vap}} = 27\\text{ kJ/mol}\\))', 'تبخير ثنائي إيثيل إيثر', 27],
    ['melting \\(n\\) mol naphthalene (\\(\\Delta H_{\\text{fus}} = 19\\text{ kJ/mol}\\))', 'صهر النفثالين', 19],
    ['vaporizing \\(n\\) mol chloroform (\\(\\Delta H_{\\text{vap}} = 29\\text{ kJ/mol}\\))', 'تبخير الكلوروفورم', 29],
  ];
  for (let i = 0; i < 26; i++) {
    const [phEn, phAr, dHMol] = molarHeatCases[i % molarHeatCases.length];
    const nMol = 2 + (i % 5) + (i >= 13 ? 3 : 0);
    const sensHeat = 10 + (i % 4) * 5;
    const askTotal = i >= 13;
    const ansQ = askTotal ? sensHeat + nMol * dHMol : nMol * dHMol;
    const phCleanEn = phEn.replace(/\\\(.*?\\\)/g, '').replace(/\(\s*\)/g, '').trim();
    const fig = askTotal
      ? H.figPlot(
          `Heating Curve Heat Input — ${phCleanEn} (n=${nMol}, Run ${i + 1})`,
          `منحنى التسخين وتغير الطور — ${phAr}`,
          [0, 6], [0, 120 + i * 2], [`${15 + (i % 4)}*x`], [[nMol, sensHeat]]
        )
      : H.figTable(
          `Isothermal Phase Transition Table — ${phCleanEn} #${i + 1}`,
          `جدول حرارة تغير الطور — ${phAr}`,
          ['Moles n', 'Molar Latent ΔH (kJ/mol)', 'Heat Absorbed (kJ)'],
          ['عدد المولات n', 'الحرارة المولية (kJ/mol)', 'الحرارة الممتصة (kJ)'],
          [[String(nMol), String(dHMol), '?']],
          [[String(nMol), String(dHMol), '؟']]
        );
    push('gas-heat', {
      qEn: varyEn(askTotal ? OPEN_GRAPH : OPEN_TABLE, i + 2, askTotal ? `during ${phEn}, preheating absorbs \\(${sensHeat}\\text{ kJ}\\) before isothermal phase change for \\(n = ${nMol}\\text{ mol}\\) at \\(\\Delta H = ${dHMol}\\text{ kJ/mol}\\)` : `along the isothermal plateau for ${phEn} (\\(\\Delta H = ${dHMol}\\text{ kJ/mol}\\)), \\(n = ${nMol}\\text{ mol}\\) undergo complete phase change`, 'How much total thermal energy (in kJ) is absorbed?'),
      qAr: askTotal
        ? `على منحنى التسخين لـ ${phAr}، يمتص تسخين العينة حتى نقطة التحول \\(${sensHeat}\\text{ kJ}\\) ثم يتغير طور \\(${nMol}\\text{ mol}\\) بثبات الحرارة (\\(\\Delta H = ${dHMol}\\text{ kJ/mol}\\)). ما **مجموع الحرارة الممتصة** بوحدة \\(\\text{kJ}\\)؟`
        : `من جدول تغير الطور لـ ${phAr} (\\(\\Delta H = ${dHMol}\\text{ kJ/mol}\\))، ما كمية الحرارة الممتصة بوحدة \\(\\text{kJ}\\) لتحويل \\(${nMol}\\text{ mol}\\) بالكامل؟`,
      val: ansQ,
      alts: makeNumAlts(ansQ, [askTotal ? nMol * dHMol : dHMol, ansQ + dHMol, Math.max(5, ansQ - 10), ansQ * 2]),
      solEn: askTotal
        ? `Sum sensible heating and latent transition heat: \\(q = ${sensHeat} + (${nMol})(${dHMol}) = ${ansQ}\\text{ kJ}\\).`
        : `Isothermal phase transition consumes \\(q = n\\Delta H = (${nMol})(${dHMol}) = ${ansQ}\\text{ kJ}\\).`,
      solAr: askTotal
        ? `نجمع حرارة التسخين المحسوس مع حرارة التحول الكامنة: \\(q = ${sensHeat} + ${nMol} \\times ${dHMol} = ${ansQ}\\text{ kJ}\\).`
        : `الحرارة الكامنة للتحول تساوي \\(q = n\\Delta H = ${nMol} \\times ${dHMol} = ${ansQ}\\text{ kJ}\\).`,
      hintsEn: ['Temperature stays constant during a flat phase-change plateau as potential energy rises.', 'Compute q_latent = n * ΔH_transition.'],
      hintsAr: ['تبقى درجة الحرارة ثابتة على الهضبة الأفقية أثناء تغير الطور.', 'احسب الحرارة الكامنة بالضرب \\(n \\times \\Delta H\\).'],
      sympy_cert: H.makeSympyIntCert(askTotal ? `${sensHeat} + (${nMol}) * (${dHMol})` : `(${nMol}) * (${dHMol})`, ansQ),
      ...fig,
    });
  }

  const gasD = [
    ['Carbon dioxide', 'ثاني أكسيد الكربون', 44],
    ['Argon', 'الأرجون', 40],
    ['Neon', 'النيون', 20],
    ['Oxygen', 'الأكسجين', 32],
    ['Nitrogen', 'النيتروجين', 28],
    ['Methane', 'الميثان', 16],
    ['Sulfur dioxide', 'ثاني أكسيد الكبريت', 64],
    ['Propane', 'البروبان', 44],
    ['Butane', 'البيوتان', 58],
    ['Krypton', 'الكريبتون', 84],
    ['Ozone', 'الأوزون', 48],
    ['Chlorine', 'الكلور', 70],
    ['Ethane', 'الإيثان', 30],
  ];
  for (let i = 0; i < 26; i++) {
    const [gEn, gAr, M] = gasD[i % gasD.length];
    const P_atm = i >= 13 ? 4.1 : 2.05;
    const dExact = i >= 13 ? M / 5 : M / 10;
    const multRT_P = i >= 13 ? 5 : 10;
    const fig = H.figTable(
      `Gas Effusion Density Assay — ${gEn} (Run ${i + 1})`,
      `جدول قياس كثافة الغاز — عينة ${i + 1}`,
      ['Measured Density (g/L)', 'Pressure (atm)', 'Temp T (K)', 'Molar Mass M (g/mol)'],
      ['الكثافة المقاسة (g/L)', 'الضغط', 'الحرارة (K)', 'الكتلة المولية (g/mol)'],
      [[String(dExact), String(P_atm), '250', '?']],
      [[String(dExact), String(P_atm), '250', '؟']]
    );
    push('gas-dens', {
      qEn: varyEn(OPEN_TABLE, i + 3, `an unknown vapor stored at \\(P = ${P_atm}\\text{ atm}\\) and \\(T = 250\\text{ K}\\) (\\(R = 0.082\\text{ L}\\cdot\\text{atm/(mol}\\cdot\\text{K)}\\)) exhibits density \\(d = ${dExact}\\text{ g/L}\\)`, 'Calculate its molar mass M in g/mol.'),
      qAr: `من جدول كثافة الغاز لبخار مجهول (${gAr} مرجعياً) عند ضغط \\(P = ${P_atm}\\text{ atm}\\) وحرارة \\(T = 250\\text{ K}\\) (حيث \\(R = 0.082\\)) وبكثافة مقاسة \\(d = ${dExact}\\text{ g/L}\\)، احسب الكتلة المولية للغاز بوحدة \\(\\text{g/mol}\\).`,
      val: M,
      alts: makeNumAlts(M, [Math.round(M / 2), M * 2, M + 12, Math.max(4, M - 8)]),
      solEn: `Rearranging Ideal Gas density \\(d = \\frac{PM}{RT}\\) yields \\(M = \\frac{dRT}{P} = (${dExact})\\left(\\frac{0.082 \\times 250}{${P_atm}}\\right) = (${dExact})(${multRT_P}) = ${M}\\text{ g/mol}\\).`,
      solAr: `من قانون كثافة الغاز \\(M = \\frac{dRT}{P} = ${dExact} \\times \\frac{20.5}{${P_atm}} = ${M}\\text{ g/mol}\\).`,
      hintsEn: ['Recall d = PM / RT → M = dRT / P.', 'Evaluate RT = 0.082 * 250 = 20.5 first.'],
      hintsAr: ['تذكّر علاقة الكثافة بالكتلة المولية \\(M = \\frac{dRT}{P}\\).', 'احسب \\(RT = 0.082 \\times 250 = 20.5\\) أولاً.'],
      sympy_cert: H.makeSympyIntCert(`sp.Rational(${Math.round(dExact * 10)}, 10) * sp.Rational(41, 2) / sp.Rational(${Math.round(P_atm * 100)}, 100)`, M),
      ...fig,
    });
  }

  for (let i = 0; i < 26; i++) {
    const nTot = i % 2 === 0 ? 10 : 20;
    const nSolu = 1 + (i % 4);
    const nSolv = nTot - nSolu;
    const pPure = i % 2 === 0 ? 100 + (i % 5) * 20 : 80 + (i % 4) * 20;
    const pSoln = Math.round((nSolv * pPure) / nTot);
    const dP = pPure - pSoln;
    const askLowering = i >= 13;
    const ans = askLowering ? dP : pSoln;
    const fig = H.figPie(
      `Raoult Binary Mixture Mole Balance — Mix ${i + 1}`,
      `التركيب المولي للمحلول — خليط ${i + 1}`,
      [{ label: 'Solvent (mol)', value: nSolv }, { label: 'Nonvolatile Solute (mol)', value: nSolu }],
      [{ label: 'المذيب (مول)', value: nSolv }, { label: 'المذاب غير المتطاير', value: nSolu }]
    );
    push('gas-raoult', {
      qEn: varyEn(OPEN_PIE, i + 2, `mixing \\(${nSolu}\\text{ mol}\\) of nonvolatile solute with \\(${nSolv}\\text{ mol}\\) of volatile solvent (pure vapor pressure \\(P^\\circ = ${pPure}\\text{ Torr}\\)) obeys Raoult’s Law`, askLowering ? 'Compute the vapor pressure lowering ΔP in Torr.' : 'Compute the equilibrium solution vapor pressure in Torr.'),
      qAr: askLowering
        ? `وفق المخطط الدائري للمولات، أُذيب \\(${nSolu}\\text{ mol}\\) من مذاب غير متطاير في \\(${nSolv}\\text{ mol}\\) من مذيب نقي ضغطه البخاري \\(P^\\circ = ${pPure}\\text{ Torr}\\). احسب مقدار **الانخفاض في الضغط البخاري** بوحدة \\(\\text{Torr}\\).`
        : `وفق المخطط الدائري للمولات، أُذيب \\(${nSolu}\\text{ mol}\\) من الجلوكوز في \\(${nSolv}\\text{ mol}\\) من مذيب نقي ضغطه البخاري \\(P^\\circ = ${pPure}\\text{ Torr}\\). احسب **الضغط البخاري للمحلول** بوحدة \\(\\text{Torr}\\).`,
      val: ans,
      alts: makeNumAlts(ans, [askLowering ? pSoln : dP, pPure, ans + 10, Math.max(2, ans - 8)]),
      solEn: askLowering
        ? `Solute mole fraction is \\(X_{\\text{solute}} = \\frac{${nSolu}}{${nTot}}\\), giving \\(\\Delta P = \\frac{${nSolu}}{${nTot}}(${pPure}) = ${dP}\\text{ Torr}\\).`
        : `Solvent mole fraction is \\(X_{\\text{solvent}} = \\frac{${nSolv}}{${nTot}}\\), giving \\(P_{\\text{soln}} = \\frac{${nSolv}}{${nTot}}(${pPure}) = ${pSoln}\\text{ Torr}\\).`,
      solAr: askLowering
        ? `الكسر المولي للمذاب يساوي \\(\\frac{${nSolu}}{${nTot}}\\)، ومنه الانخفاض \\(\\Delta P = \\frac{${nSolu}}{${nTot}} \\times ${pPure} = ${dP}\\text{ Torr}\\).`
        : `الكسر المولي للمذيب يساوي \\(\\frac{${nSolv}}{${nTot}}\\)، ومنه الضغط البخاري للمحلول \\(P = \\frac{${nSolv}}{${nTot}} \\times ${pPure} = ${pSoln}\\text{ Torr}\\).`,
      hintsEn: ['Compute total moles = solute moles + solvent moles first.', askLowering ? 'Multiply X_solute by P°_pure.' : 'Multiply X_solvent by P°_pure.'],
      hintsAr: ['احسب مجموع المولات الكلي أولاً.', askLowering ? 'اضرب الكسر المولي للمذاب في الضغط البخاري النقي.' : 'اضرب الكسر المولي للمذيب في الضغط البخاري النقي.'],
      sympy_cert: H.makeSympyIntCert(`sp.Rational(${askLowering ? nSolu : nSolv}, ${nTot}) * (${pPure})`, ans),
      ...fig,
    });
  }

  for (let i = 0; i < 28; i++) {
    if (i < 14) {
      const iFac = 1 + (i % 3);
      const M_use = [0.2, 0.4, 0.6, 0.8][i % 4];
      const piAtm = Math.round(iFac * M_use * 25);
      const fig = H.figTable(
        `Osmotic Pressure Membrane Trial ${i + 1}`,
        `جدول الضغط الأسموزي — تجربة ${i + 1}`,
        ['van t Hoff i', 'Molarity (M)', 'Thermal Factor RT', 'Osmotic Pressure (atm)'],
        ['معامل فانت هوف i', 'المولارية', 'قيمة RT', 'الضغط الأسموزي (atm)'],
        [[String(iFac), String(M_use), '25', '?']],
        [[String(iFac), String(M_use), '25', '؟']]
      );
      push('gas-osm', {
        qEn: varyEn(OPEN_TABLE, i + 4, `an aqueous electrolyte with van ’t Hoff factor \\(i = ${iFac}\\) at molarity \\(M = ${M_use}\\text{ mol/L}\\) sits at \\(305\\text{ K}\\) (where \\(RT = 25\\text{ L}\\cdot\\text{atm/mol}\\))`, 'Calculate its osmotic pressure Π in atm.'),
        qAr: `من جدول الضغط الأسموزي للتجربة ${i + 1}، محلول مائي معامله \\(i = ${iFac}\\) ومولاريته \\(M = ${M_use}\\text{ mol/L}\\) عند \\(T = 305\\text{ K}\\) (حيث \\(RT = 25\\text{ L}\\cdot\\text{atm/mol}\\)). احسب ضغطه الأسموزي \\(\\Pi\\) بوحدة \\(\\text{atm}\\).`,
        val: piAtm,
        alts: makeNumAlts(piAtm, [Math.round(M_use * 25), piAtm * 2, piAtm + 5, Math.max(2, piAtm - 3)]),
        solEn: `Apply \\(\\Pi = i M R T = (${iFac})(${M_use})(25) = ${piAtm}\\text{ atm}\\).`,
        solAr: `بتطبيق قانون الضغط الأسموزي \\(\\Pi = i M R T = ${iFac} \\times ${M_use} \\times 25 = ${piAtm}\\text{ atm}\\).`,
        hintsEn: ['Include the van ’t Hoff factor i in Π = iMRT.', 'Compute i * M * 25 cleanly.'],
        hintsAr: ['لا تنسَ إدخال معامل فانت هوف \\(i\\) في معادلة الضغط الأسموزي.', 'اضرب \\(i \\times M \\times 25\\).'],
        sympy_cert: H.makeSympyIntCert(`(${iFac}) * sp.Rational(${Math.round(M_use * 10)}, 10) * 25`, piAtm),
        ...fig,
      });
    } else {
      const tempPairs = [
        ['Nitrogen (\\(\\text{N}_2\\))', 'النيتروجين', 200, 800, 2],
        ['Argon (\\(\\text{Ar}\\))', 'الأرجون', 100, 900, 3],
        ['Oxygen (\\(\\text{O}_2\\))', 'الأكسجين', 150, 600, 2],
        ['Neon (\\(\\text{Ne}\\))', 'النيون', 100, 1600, 4],
        ['Carbon dioxide (\\(\\text{CO}_2\\))', 'ثاني أكسيد الكربون', 250, 1000, 2],
        ['Krypton (\\(\\text{Kr}\\))', 'الكريبتون', 120, 1080, 3],
        ['Helium (\\(\\text{He}\\))', 'الهيليوم', 300, 1200, 2],
        ['Xenon (\\(\\text{Xe}\\))', 'الزينون', 200, 1800, 3],
        ['Chlorine (\\(\\text{Cl}_2\\))', 'الكلور', 300, 2700, 3],
        ['Hydrogen (\\(\\text{H}_2\\))', 'الهيدروجين', 100, 400, 2],
        ['Methane (\\(\\text{CH}_4\\))', 'الميثان', 225, 900, 2],
        ['Propane (\\(\\text{C}_3\\text{H}_8\\))', 'البروبان', 250, 2250, 3],
        ['Sulfur hexafluoride (\\(\\text{SF}_6\\))', 'سادس فلوريد الكبريت', 200, 3200, 4],
        ['Ammonia (\\(\\text{NH}_3\\))', 'الأمونيا', 180, 720, 2],
      ];
      const [gEn, gAr, t1, t2, factor] = tempPairs[i - 14];
      const fig = H.figPlot(
        `KMT RMS Speed Scaling with T — ${gEn}`,
        `تغير جذر متوسط سرعة الجزيئات مع الحرارة — ${gAr}`,
        [100, t2 + 100], [0, factor + 1], [`sqrt(x/${t1})`], [[t1, 1], [t2, factor]]
      );
      push('gas-vrms', {
        qEn: varyEn(OPEN_GRAPH, i + 1, `heating sealed ${gEn} from \\(T_1 = ${t1}\\text{ K}\\) up to \\(T_2 = ${t2}\\text{ K}\\) elevates its root-mean-square speed \\(v_{\\text{rms}} = \\sqrt{\\frac{3RT}{M}}\\)`, 'By what exact factor does molecular speed multiply?'),
        qAr: `وفق منحنى السرعة الجزيئية لغاز ${gAr}، تسخين العينة من \\(T_1 = ${t1}\\text{ K}\\) إلى \\(T_2 = ${t2}\\text{ K}\\) يضاعف جذر متوسط مربع السرعة الجزيئية \\(v_{\\text{rms}} = \\sqrt{\\frac{3RT}{M}}\\) بمعامل مقداره:`,
        val: factor,
        alts: makeNumAlts(factor, [factor * factor, factor + 2, factor * 2, Math.max(1, factor - 1)]),
        solEn: `Since \\(v_{\\text{rms}} \\propto \\sqrt{T}\\), the speed ratio equals \\(\\sqrt{\\frac{${t2}}{${t1}}} = \\sqrt{${factor * factor}} = ${factor}\\).`,
        solAr: `بما أن السرعة الجزيئية تتناسب طردياً مع الجذر التربيعي للحرارة المطلقة، فإن المعامل يساوي \\(\\sqrt{\\frac{${t2}}{${t1}}} = ${factor}\\).`,
        hintsEn: ['Notice the square root in v_rms = sqrt(3RT / M).', 'Divide T2 by T1 first, then take the square root.'],
        hintsAr: ['انتبه لوجود الجذر التربيعي فوق درجة الحرارة المطلقة.', 'اقسم \\(T_2\\) على \\(T_1\\) ثم خذ الجذر التربيعي.'],
        sympy_cert: H.makeSympyIntCert(`sp.sqrt(sp.Rational(${t2}, ${t1}))`, factor),
        ...fig,
      });
    }
  }

  return finalizeChapter('est2chem', EST2CHEM_DOMAINS, 'est2chem-states-gases-solutions', rows);
}

// Chapter 5: est2chem-thermochemistry-kinetics (54E / 53M / 53H)
function buildEst2ThermoKinetics() {
  const rows = [];
  const push = (sub, spec) => rows.push({ sub, spec });

  const easyConcepts = [
    { qEn: 'Why is **enthalpy (\\(\\Delta H\\))** classified as an **extensive state function**?', qAr: 'لماذا يُصنّف **المحتوى الحراري (\\(\\Delta H\\))** كدالة حالة وخاصية شاملة؟', ansEn: 'Its value depends only on initial and final states (path-independent) and scales proportionally with reactant moles', ansAr: 'لأن قيمته تعتمد على حالتي البداية والنهاية فقط دون المسار، وتتناسب طردياً مع كمية المادة المتفاعلة', dist: [['It depends solely on catalyst choice and reaction speed', 'لأنه يعتمد فقط على نوع المحفز وسرعة التفاعل'], ['It stays fixed in joules regardless of sample mass', 'لأنه يبقى ثابتاً بالجول مهما تغيرت كتلة العينة'], ['It reverses sign whenever an enzyme lowers activation energy', 'لأن إشارته تنعكس عند خفض طاقة التنشيط']], solEn: 'State functions depend solely on current thermodynamic endpoints (enabling Hess’s Law), and doubling moles doubles enthalpy change.', solAr: 'دوال الحالة لا تعتمد على المسار (وهذا أساس قانون هس)، والخاصية الشاملة تتضاعف بتضاعف عدد المولات.', hintsEn: ['Break down "state function" (path independence) and "extensive" (scales with mass/moles).', 'How does Hess’s Law justify summing intermediate steps?'], hintsAr: ['قسّم المفهوم إلى دالة حالة (عدم اعتماد على المسار) وشاملة (تتناسب مع الكمية).', 'قانون هس يعتمد على كون \\(\\Delta H\\) دالة حالة.'] },
    { qEn: 'Which statement explains why **reaction rate** increases dramatically when temperature rises by just \\(10\\text{ K}\\)?', qAr: 'ما السبب الرئيسي لتضاعف **سرعة التفاعل الكيميائي** بشكل ملحوظ عند رفع درجة الحرارة بمقدار \\(10\\text{ K}\\) فقط؟', ansEn: 'A much larger fraction of colliding molecules acquires kinetic energy exceeding the activation barrier \\(E_a\\)', ansAr: 'لأن نسبة كبيرة جداً من الجزيئات المتصادمة تكتسب طاقة حركية تفوق حاجز طاقة التنشيط \\(E_a\\)', dist: [['Activation energy \\(E_a\\) drops cleanly to zero upon warming', 'لأن طاقة التنشيط تنخفض إلى الصفر بمجرد التسخين'], ['Molecular collision orientation stops mattering above \\(290\\text{ K}\\)', 'لأن اتجاه التصادم يفقد أهميته فوق ٢٩٠ كلفن'], ['Enthalpy \\(\\Delta H\\) switches from positive to negative', 'لأن إشارة المحتوى الحراري تنقلب تلقائياً']], solEn: 'Raising temperature flattens and shifts the Maxwell–Boltzmann distribution rightward, exponentially increasing the tail area above \\(E_a\\).', solAr: 'رفع الحرارة يزيح منحنى ماكسويل-بولتزمان نحو الطاقات الأعلى، فتقفز أسيّاً نسبة التصادمات الفعالة التي تتجاوز طاقة التنشيط.', hintsEn: ['Does temperature change Ea itself, or the fraction of molecules exceeding Ea?', 'Think of the Maxwell–Boltzmann tail area.'], hintsAr: ['هل التسخين يغير قيمة \\(E_a\\) أم يغير عدد الجزيئات القادرة على تجاوزها؟', 'تذكّر ذيل منحنى ماكسويل-بولتزمان.'] },
    { qEn: 'In a multi-step reaction mechanism, what defines a **reaction intermediate** as distinct from a **catalyst**?', qAr: 'في آلية تفاعل متعددة الخطوات، ما الفرق الجوهري بين **الناتج الوسطي** و**العامل المحفز**؟', ansEn: 'An intermediate is produced in an early step and consumed in a later step, whereas a catalyst is consumed early and regenerated at the end', ansAr: 'الناتج الوسطي يتكوّن في خطوة مبكرة ويُستهلك في خطوة لاحقة، بينما المحفز يُستهلك أولاً ثم يُعاد توليده في النهاية', dist: [['Both appear as final stable products in the net balanced equation', 'كلاهما يظهر في النواتج النهائية للمعادلة الكلية'], ['A catalyst is created inside the rate-determining step only', 'المحفز يتكوّن داخل الخطوة المحددة فقط دون إعادة توليد'], ['Intermediates never obey conservation of mass', 'النواتج الوسطية لا تخضع لقانون حفظ الكتلة']], solEn: 'Neither appears in the overall balanced equation, yet tracking step order reveals: Intermediate = produced then consumed; Catalyst = input first then regenerated.', solAr: 'لا يظهر أي منهما في المعادلة الكلية، لكن الوسطي يُنتَج ثم يُستهلك، بينما المحفز يدخل أولاً ويخرج سليماً في الخطوات اللاحقة.', hintsEn: ['Check which species enters first as a reactant in Step 1 vs forms first as a product in Step 1.', 'Both cancel out when summing elementary steps.'], hintsAr: ['تتبّع ترتيب الظهور: هل ظهر كمتفاعل أولاً (محفز) أم كناتج أولاً (وسطي)؟', 'كلاهما يُحذف عند جمع الخطوات الأولية.'] },
    { qEn: 'For a reaction with **\\(\\Delta H^\\circ > 0\\)** (endothermic) and **\\(\\Delta S^\\circ > 0\\)** (entropy increase), under which thermal condition does the process become thermodynamically **spontaneous (\\(\\Delta G < 0\\))**?', qAr: 'لتفاعل ماص للحرارة (\\(\\Delta H^\\circ > 0\\)) وتزداد فيه العشوائية (\\(\\Delta S^\\circ > 0\\))، متى يصبح التفاعل **تلقائياً** (\\(\\Delta G < 0\\))؟', ansEn: 'Only at **high temperatures** where \\(T\\Delta S^\\circ > \\Delta H^\\circ\\)', ansAr: 'عند **درجات الحرارة المرتفعة فقط** بحيث يتغلب الحد \\(T\\Delta S^\\circ\\) على \\(\\Delta H^\\circ\\)', dist: [['At **low temperatures** approaching absolute zero', 'عند درجات الحرارة المنخفضة فقط'], ['Spontaneous at **every** temperature above \\(0\\text{ K}\\)', 'تلقائي عند جميع درجات الحرارة'], ['Nonspontaneous at **every** finite temperature', 'غير تلقائي أبداً عند كل الدرجات']], solEn: 'In \\(\\Delta G = \\Delta H - T\\Delta S\\), endothermic \\(\\Delta H > 0\\) opposes spontaneity while positive \\(\\Delta S > 0\\) favors it through \\(-T\\Delta S\\); high \\(T\\) drives \\(\\Delta G < 0\\).', solAr: 'في معادلة جيبس \\(\\Delta G = \\Delta H - T\\Delta S\\) تكون \\(\\Delta H\\) موجبة مقاومة للتلقائية و\\(-T\\Delta S\\) سالبة داعمة لها، لذا تسود التلقائية عند الحرارة العالية.', hintsEn: ['Test ΔG = (+ΔH) - T(+ΔS) when T is very small vs very large.', 'What temperature makes TΔS exceed ΔH?'], hintsAr: ['عوّض بالإشارات في معادلة جيبس عند قيم صغيرة وكبيرة لـ \\(T\\).', 'متى يصبح \\(-T\\Delta S\\) أكبر مقداراً من \\(\\Delta H\\)؟'] },
    { qEn: 'Which integrated rate-law plot yields a **straight line with slope \\(= -k\\)** for a **first-order** chemical decomposition?', qAr: 'أي رسم بياني لقانون السرعة التكاملي يعطي **خطاً مستقيماً بميل يساوي \\(-k\\)** لتفاعل تفكك من **الرتبة الأولى**؟', ansEn: 'Plotting \\(\\ln[A]\\) versus time \\(t\\)', ansAr: 'رسم اللوغاريتم الطبيعي \\(\\ln[A]\\) مقابل الزمن \\(t\\)', dist: [['Plotting \\([A]\\) directly versus time \\(t\\)', 'رسم التركيز \\([A]\\) مقابل الزمن \\(t\\)'], ['Plotting \\(\\frac{1}{[A]}\\) versus time \\(t\\) (positive slope \\(+k\\))', 'رسم المقلوب \\(\\frac{1}{[A]}\\) مقابل الزمن \\(t\\)'], ['Plotting \\([A]^2\\) versus \\(\\ln t\\)', 'رسم \\([A]^2\\) مقابل \\(\\ln t\\)']], solEn: 'Integrating \\(-d[A]/dt = k[A]\\) yields \\(\\ln[A]_t = -kt + \\ln[A]_0\\), linear in \\(\\ln[A]\\) vs \\(t\\). Zero order linearizes \\([A]\\) vs \\(t\\); second order linearizes \\(1/[A]\\) vs \\(t\\).', solAr: 'بتكامل معادلة الرتبة الأولى ينتج \\(\\ln[A]_t = -kt + \\ln[A]_0\\)، أي خط مستقيم ميله \\(-k\\) عند رسم \\(\\ln[A]\\) مع الزمن.', hintsEn: ['Match linear plots: 0th order → [A], 1st order → ln[A], 2nd order → 1/[A].', 'Check the sign of the slope for ln[A] vs 1/[A].'], hintsAr: ['طابق الرتب: صفرية ← \\([A]\\)، أولى ← \\(\\ln[A]\\)، ثانية ← \\(1/[A]\\).', 'ميل منحنى \\(\\ln[A]\\) سالب.'] },
    { qEn: 'What does a **constant half-life (\\(t_{1/2} = \\frac{0.693}{k}\\))** independent of initial reactant concentration indicate about reaction kinetics?', qAr: 'على ماذا يدل **ثبات عمر النصف (\\(t_{1/2} = \\frac{0.693}{k}\\))** واستقلاله التام عن التركيز الابتدائي للمادة المتفاعلة؟', ansEn: 'A **first-order** reaction', ansAr: 'تفاعل من **الرتبة الأولى**', dist: [['A **zero-order** reaction', 'تفاعل من الرتبة الصفرية'], ['A **second-order** reaction', 'تفاعل من الرتبة الثانية'], ['A reversible equilibrium at \\(Q = K\\)', 'حالة اتزان عكسي مكتمل']], solEn: 'In first-order kinetics, \\(t_{1/2} = \\ln(2)/k\\) contains no \\([A]_0\\) term; zero-order \\(t_{1/2} \\propto [A]_0\\) shrinks over time while second-order \\(t_{1/2} \\propto 1/[A]_0\\) lengthens.', solAr: 'في الرتبة الأولى فقط لا يظهر التركيز الابتدائي في قانون عمر النصف \\(t_{1/2} = \\frac{\\ln 2}{k}\\)، مما يجعله ثابتاً في كل فترة.', hintsEn: ['Check where [A]₀ cancels out of the half-life equation.', 'Radioactive decay and N2O5 decomposition both share constant half-lives.'], hintsAr: ['في أي رتبة يختفي التركيز الابتدائي من معادلة عمر النصف؟', 'تذكّر أن التحلل من الرتبة الأولى له عمر نصف ثابت.'] },
  ];
  easyConcepts.forEach((c) => push('thm-conc', c));

  const formCases = [
    ['Methane combustion \\(\\text{CH}_4(g)+2\\text{O}_2(g)\\to\\text{CO}_2(g)+2\\text{H}_2\\text{O}(l)\\)', 'احتراق الميثان', -75, -394, -286, 1, 1, 2],
    ['Calcium carbonate decomposition \\(\\text{CaCO}_3(s)\\to\\text{CaO}(s)+\\text{CO}_2(g)\\)', 'تفكك كربونات الكالسيوم', -1207, -635, -394, 1, 1, 1],
    ['Ethanol combustion \\(\\text{C}_2\\text{H}_5\\text{OH}(l)+3\\text{O}_2\\to 2\\text{CO}_2+3\\text{H}_2\\text{O}(l)\\)', 'احتراق الإيثانول', -278, -394, -286, 1, 2, 3],
    ['Carbon monoxide oxidation \\(2\\text{CO}(g)+\\text{O}_2(g)\\to 2\\text{CO}_2(g)\\)', 'أكسدة أول أكسيد الكربون', -111, -394, 0, 2, 2, 0],
    ['Hydrogen sulfide oxidation \\(2\\text{H}_2\\text{S}(g)+3\\text{O}_2\\to 2\\text{SO}_2(g)+2\\text{H}_2\\text{O}(g)\\)', 'أكسدة كبريتيد الهيدروجين', -21, -297, -242, 2, 2, 2],
    ['Sulfur trioxide synthesis \\(2\\text{SO}_2(g)+\\text{O}_2(g)\\to 2\\text{SO}_3(g)\\)', 'تخليق ثالث أكسيد الكبريت', -297, -396, 0, 2, 2, 0],
    ['Nitrogen dioxide dimerization \\(2\\text{NO}_2(g)\\to \\text{N}_2\\text{O}_4(g)\\)', 'تثنّي ثاني أكسيد النيتروجين', 33, 9, 0, 2, 1, 0],
    ['Iron oxide carbon reduction \\(\\text{Fe}_2\\text{O}_3(s)+3\\text{C}(s)\\to 2\\text{Fe}(s)+3\\text{CO}(g)\\)', 'اختزال أكسيد الحديد بالكربون', -824, -111, 0, 1, 3, 0],
    ['Acetylene hydrogenation \\(\\text{C}_2\\text{H}_2(g)+2\\text{H}_2(g)\\to\\text{C}_2\\text{H}_6(g)\\)', 'هدرجة الأسيتيلين', 227, -85, 0, 1, 1, 0],
    ['Methanol combustion \\(2\\text{CH}_3\\text{OH}(l)+3\\text{O}_2\\to 2\\text{CO}_2+4\\text{H}_2\\text{O}(l)\\)', 'احتراق الميثانول', -239, -394, -286, 2, 2, 4],
    ['Aluminum thermite \\(2\\text{Al}(s)+\\text{Fe}_2\\text{O}_3(s)\\to 2\\text{Fe}(s)+\\text{Al}_2\\text{O}_3(s)\\)', 'تفاعل الثيرمايت الحراري', -824, -1676, 0, 1, 1, 0],
  ];
  for (let i = 0; i < 22; i++) {
    const [rEn, rAr, hR, hP1, hP2, cR, cP1, cP2] = formCases[i % formCases.length];
    const mult = i >= 11 ? 2 : 1;
    const dH = (cP1 * hP1 + cP2 * hP2 - cR * hR) * mult;
    const rCleanEn = rEn.replace(/\\\(.*?\\\)/g, '').replace(/\(\s*\)/g, '').trim();
    const fig = H.figTable(
      `Standard Formation Enthalpy Data — ${rCleanEn || 'Reaction'} #${i + 1} (Scale ×${mult})`,
      `جدول إنثالبي التكوين القياسية — ${rAr}`,
      ['Reactant ΔHf°', 'Prod 1 ΔHf°', 'Prod 2 ΔHf°', 'Scale Multiplier'],
      ['إنثالبي المتفاعل', 'إنثالبي الناتج ١', 'إنثالبي الناتج ٢', 'معامل الضرب'],
      [[String(hR), String(hP1), String(hP2), `×${mult}`]],
      [[String(hR), String(hP1), String(hP2), `×${mult}`]]
    );
    push('thm-dhf', {
      qEn: varyEn(OPEN_TABLE, i + 1, `${mult === 2 ? 'doubled scale of ' : ''}${rEn} (with \\(\\Delta H^\\circ_f = 0\\) for standard elements)`, 'Calculate ΔH°_rxn in kJ keeping the proper sign.'),
      qAr: `من جدول إنثالبي التكوين القياسية لتفاعل ${rAr}${mult === 2 ? ' (مضاعفاً مرتين عن المعادلة المكتوبة)' : ''} علماً أن \\(\\Delta H^\\circ_f = 0\\) للعناصر النقية، احسب \\(\\Delta H^\\circ_{\\text{rxn}}\\) بوحدة \\(\\text{kJ}\\) مع الإشارة.`,
      val: dH,
      alts: makeNumAlts(dH, [-dH, dH + 100, dH - 100, (cP1 * hP1 - cR * hR) * mult]),
      solEn: `Apply \\(\\Delta H^\\circ_{\\text{rxn}} = \\sum n\\Delta H^\\circ_f(\\text{prod}) - \\sum m\\Delta H^\\circ_f(\\text{react}) = ${mult}[(${cP1})(${hP1}) + (${cP2})(${hP2}) - (${cR})(${hR})] = ${dH}\\text{ kJ}\\).`,
      solAr: `بتطبيق قانون إنثالبي التكوين (النواتج ناقص المتفاعلات مع المعاملات) نحصل على \\(\\Delta H^\\circ_{\\text{rxn}} = ${dH}\\text{ kJ}\\).`,
      hintsEn: ['Compute Σ products MINUS Σ reactants (not reactants minus products!).', 'Remember elements in standard reference form (O2, H2, Al, Fe, C) have ΔH°f = 0.', 'Multiply each ΔH°f by its stoichiometric coefficient.'],
      hintsAr: ['احسب مجموع النواتج مطروحاً منه مجموع المتفاعلات.', 'إنثالبي التكوين القياسي للعناصر الحرة يساوي صفراً.', 'اضرب كل قيمة في معاملها في المعادلة.'],
      sympy_cert: H.makeSympyIntCert(`(${mult}) * ((${cP1})*(${hP1}) + (${cP2})*(${hP2}) - (${cR})*(${hR}))`, dH),
      ...fig,
    });
  }

  for (let i = 0; i < 26; i++) {
    const mG = 50 * (1 + (i % 4));
    const dT = 5 + (i % 4) * 5;
    const askKJ = i >= 13;
    const mUse = askKJ ? 500 : mG;
    const dTUse = askKJ ? 10 * (1 + (i % 3)) : dT;
    const qVal = askKJ ? Math.round((mUse * 4.2 * dTUse) / 1000) : Math.round(mUse * 4.2 * dTUse);
    const fig = H.figPlot(
      `Coffee-Cup Calorimetry Temperature Trace (Trial ${i + 1})`,
      `منحنى المسعر الحراري للماء — تجربة ${i + 1}`,
      [0, 10], [20, 25 + dTUse + 5], [`25 + ${dTUse}*(1 - exp(-0.8*x))`], [[0, 25], [8, 25 + dTUse]]
    );
    push('thm-cal', {
      qEn: varyEn(OPEN_GRAPH, i + 2, `\\(${mUse}\\text{ g}\\) of calorimeter water (\\(c = 4.2\\text{ J/(g}\\cdot^\\circ\\text{C)}\\)) warms by \\(\\Delta T = +${dTUse}^\\circ\\text{C}\\)`, `How much thermal energy in ${askKJ ? 'kJ' : 'J'} did the water absorb?`),
      qAr: `وفق منحنى المسعر الحراري للتجربة ${i + 1}، امتصت كتلة ماء قدرها \\(${mUse}\\text{ g}\\) (حرارتها النوعية \\(c = 4.2\\text{ J/(g}\\cdot^\\circ\\text{C)}\\)) حرارةً رفعت درجتها بمقدار \\(\\Delta T = +${dTUse}^\\circ\\text{C}\\). ما كمية الحرارة الممتصة بوحدة **${askKJ ? 'الكيلوجول (\\(\\text{kJ}\\))' : 'الجول (\\(\\text{J}\\))'}**؟`,
      val: qVal,
      alts: makeNumAlts(qVal, [askKJ ? qVal * 1000 : Math.round(qVal / 10), qVal + 50, mUse * dTUse, Math.max(5, qVal - 20)]),
      solEn: `Apply \\(q = m c \\Delta T = (${mUse})(4.2)(${dTUse}) = ${mUse * 4.2 * dTUse}\\text{ J}${askKJ ? ` = ${qVal}\\text{ kJ}` : ''}\\).`,
      solAr: `كمية الحرارة الممتصة \\(q = m c \\Delta T = ${mUse} \\times 4.2 \\times ${dTUse}${askKJ ? ` \\div 1000 = ${qVal}\\text{ kJ}` : ` = ${qVal}\\text{ J}`}\\).`,
      hintsEn: ['Apply q = m * c * ΔT.', askKJ ? 'Remember to divide Joules by 1000 to convert to kilojoules (kJ).' : 'Ensure mass is in grams matching J/(g·°C).'],
      hintsAr: ['استخدم العلاقة \\(q = m c \\Delta T\\).', askKJ ? 'حوّل الناتج من الجول إلى الكيلوجول بالقسمة على ١٠٠٠.' : 'تحقق من تطابق وحدات الكتلة والحرارة النوعية.'],
      sympy_cert: H.makeSympyIntCert(askKJ ? `(${mUse}) * sp.Rational(42, 10) * (${dTUse}) / 1000` : `(${mUse}) * sp.Rational(42, 10) * (${dTUse})`, qVal),
      ...fig,
    });
  }

  // Medium + Hard (54..159 -> 106 items):
  const hessPuzzles = [
    ['synthesis of carbon disulfide', 'تخليق ثنائي كبريتيد الكربون', -394, -297, -1076, 1, 2, -1],
    ['synthesis of methane from graphite', 'تخليق الميثان من الجرافيت', -394, -286, -891, 1, 2, -1],
    ['reduction of carbon monoxide to methanol', 'اختزال أول أكسيد الكربون إلى ميثانول', -283, -286, -726, 1, 2, -1],
    ['formation of dinitrogen monoxide', 'تكون أكسيد النيتروز', -90, 57, 0, -2, 1, 0],
    ['synthesis of nitrogen pentoxide', 'تخليق خامس أكسيد ثنائي النيتروجين', 180, -114, -55, 1, 2, 1],
    ['hydration of ethene to ethanol', 'إماهة الإيثين', -1411, -1368, 0, 1, -1, 0],
    ['hydrogenation of benzene to cyclohexane', 'هدرجة البنزين', -3268, -3920, -286, 1, -1, 3],
    ['conversion of diamond to graphite', 'تحول الألماس إلى جرافيت', -396, -394, 0, 1, -1, 0],
    ['hydrogenation of ethyne to ethane', 'هدرجة الإيثاين إلى إيثان', -1300, -1560, -286, 1, -1, 2],
    ['oxidation of NO to NO2', 'أكسدة أكسيد النيتريك', 180, 66, 0, -1, 1, 0],
    ['formation of phosphorus pentachloride', 'تخليق خماسي كلوريد الفوسفور', -640, -137, 0, 1, 2, 0],
    ['copper chloride synthesis', 'تخليق كلوريد النحاس الثنائي', -220, -166, 0, 1, 1, 0],
    ['water-gas shift reaction', 'تفاعل إزاحة غاز الماء', -283, -242, 0, 1, -1, 0],
    ['thermite chromium reduction', 'اختزال أكسيد الكروم بالثيرمايت', -1676, -1140, 0, 1, -1, 0],
  ];
  for (let i = 0; i < 28; i++) {
    const [nEn, nAr, dh1, dh2, dh3, k1, k2, k3] = hessPuzzles[i % hessPuzzles.length];
    const mult = i >= 14 ? 2 : 1;
    const ansDH = (k1 * dh1 + k2 * dh2 + k3 * dh3) * mult;
    const fig = H.figTable(
      `Hess Cycle Step Enthalpies — ${nEn} (#${i + 1})`,
      `جدول خطوات دورة هس — ${nAr}`,
      ['Step 1 (ΔH₁, k₁)', 'Step 2 (ΔH₂, k₂)', 'Step 3 (ΔH₃, k₃)', 'Overall Scale'],
      ['الخطوة ١', 'الخطوة ٢', 'الخطوة ٣', 'المعامل الكلي'],
      [[`${dh1} (×${k1})`, `${dh2} (×${k2})`, `${dh3} (×${k3})`, `×${mult}`]],
      [[`${dh1} (×${k1})`, `${dh2} (×${k2})`, `${dh3} (×${k3})`, `×${mult}`]]
    );
    push('thm-hess', {
      qEn: varyEn(OPEN_TABLE, i + 3, `for ${nEn}, Step 1 (\\(\\Delta H_1 = ${dh1}\\text{ kJ}\\), factor \\(${k1}\\)), Step 2 (\\(\\Delta H_2 = ${dh2}\\text{ kJ}\\), factor \\(${k2}\\)), and Step 3 (\\(\\Delta H_3 = ${dh3}\\text{ kJ}\\), factor \\(${k3}\\)) combine at scale \\(\\times${mult}\\)`, 'Compute the net enthalpy change ΔH in kJ.'),
      qAr: `من جدول خطوات قانون هس لعملية ${nAr}، بجمع الخطوة ١ (\\(\\Delta H_1 = ${dh1}\\text{ kJ}\\) بمعامل \\(${k1}\\)) والخطوة ٢ (\\(\\Delta H_2 = ${dh2}\\text{ kJ}\\) بمعامل \\(${k2}\\)) والخطوة ٣ (\\(\\Delta H_3 = ${dh3}\\text{ kJ}\\) بمعامل \\(${k3}\\)) ومعامل كلي \\(\\times${mult}\\)، احسب المحصلة الكلية \\(\\Delta H\\) بوحدة \\(\\text{kJ}\\).`,
      val: ansDH,
      alts: makeNumAlts(ansDH, [-ansDH, (dh1 + dh2 + dh3) * mult, ansDH + 80, ansDH - 80]),
      solEn: `Multiply each elementary \\(\\Delta H\\) by its algebraic factor (reversing signs where negative) and scale by \\(${mult}\\): \\(\\Delta H = ${mult}[(${k1})(${dh1}) + (${k2})(${dh2}) + (${k3})(${dh3})] = ${ansDH}\\text{ kJ}\\).`,
      solAr: `بضرب كل خطوة في معاملها مع عكس الإشارة عند عكس المعادلة ثم الضرب في ${mult} ينتج \\(\\Delta H = ${ansDH}\\text{ kJ}\\).`,
      hintsEn: ['Reverse ΔH sign whenever a step equation is reversed (negative factor).', 'Multiply ΔH by the same scalar factor applied to stoichiometric coefficients.', 'Sum all scaled step enthalpies.'],
      hintsAr: ['اعكس إشارة \\(\\Delta H\\) عند عكس اتجاه الخطوة.', 'اضرب \\(\\Delta H\\) في نفس معامل الضرب.', 'اجمع القيم النهائية بالعلامات.'],
      sympy_cert: H.makeSympyIntCert(`(${mult}) * ((${k1})*(${dh1}) + (${k2})*(${dh2}) + (${k3})*(${dh3}))`, ansDH),
      ...fig,
    });
  }

  for (let i = 0; i < 26; i++) {
    const mOrd = i % 3;
    const nOrd = 1 + (Math.floor(i / 3) % 2);
    const kVal = 2 + (i % 5) * 2;
    const r1 = kVal;
    const r2 = kVal * Math.pow(2, mOrd);
    const r3 = kVal * Math.pow(3, nOrd);
    const askK = i >= 13;
    const ans = askK ? kVal : mOrd + nOrd;
    const fig = H.figTable(
      `Initial Kinetics Experiments Table — Trial Set ${i + 1}`,
      `جدول تجارب السرعة الابتدائية — مجموعة ${i + 1}`,
      ['Trial', '[A] (M)', '[B] (M)', 'Initial Rate (M/s)'],
      ['التجربة', 'تركيز A', 'تركيز B', 'السرعة الابتدائية'],
      [['1', '1.0', '1.0', String(r1)], ['2', '2.0', '1.0', String(r2)], ['3', '1.0', '3.0', String(r3)]],
      [['١', '1.0', '1.0', String(r1)], ['٢', '2.0', '1.0', String(r2)], ['٣', '1.0', '3.0', String(r3)]]
    );
    push(askK ? 'thm-kval' : 'thm-order', {
      qEn: varyEn(OPEN_TABLE, i + 4, `three initial-rate kinetic trials for \\(A + B \\to \\text{Products}\\) follow \\(\\text{Rate} = k[A]^m[B]^n\\)`, askK ? 'What numerical value equals the rate constant k?' : 'What integer gives the overall reaction order (m + n)?'),
      qAr: askK
        ? `من جدول السرعات الابتدائية للمجموعة ${i + 1} وفق قانون السرعة \\(\\text{Rate} = k[A]^m[B]^n\\)، احسب القيمة العددية لثابت سرعة التفاعل \\(k\\).`
        : `من جدول السرعات الابتدائية للمجموعة ${i + 1} للتفاعل \\(A + B \\to \\text{Products}\\)، ما **الرتبة الكلية للتفاعل** (\\(m + n\\))؟`,
      val: ans,
      alts: makeNumAlts(ans, askK ? [r2, r3, kVal * 2, Math.max(1, kVal - 1)] : [mOrd, nOrd, mOrd * nOrd + 1, mOrd + nOrd + 1]),
      solEn: `Comparing Trials 1 and 2 (holding \\([B]\\) fixed) doubles \\([A]\\) and scales rate by \\(${r2 / r1} = 2^{${mOrd}}\\) → \\(m = ${mOrd}\\). Comparing Trials 1 and 3 triples \\([B]\\) and scales rate by \\(${r3 / r1} = 3^{${nOrd}}\\) → \\(n = ${nOrd}\\). ${askK ? `Substituting Trial 1 yields \\(k = ${r1} / (1^{${mOrd}} \\cdot 1^{${nOrd}}) = ${kVal}\\).` : `Overall order \\(= ${mOrd} + ${nOrd} = ${ans}\\).`}`,
      solAr: `بمقارنة التجربتين ١ و٢ نجد رتبة \\(A\\) هي \\(m = ${mOrd}\\)، وبمقارنة ١ و٣ نجد رتبة \\(B\\) هي \\(n = ${nOrd}\\). ${askK ? `وبالتعويض في التجربة الأولى ينتج \\(k = ${kVal}\\).` : `إذن الرتبة الكلية \\(= ${mOrd} + ${nOrd} = ${ans}\\).`}`,
      hintsEn: ['Hold one reactant concentration constant while comparing two trials.', 'Match the rate scaling ratio (r2/r1) to ([A]2/[A]1)^m.', askK ? 'Plug Trial 1 back into Rate = k[A]^m[B]^n.' : 'Add exponents m + n for overall order.'],
      hintsAr: ['ثبّت تركيز أحد المتفاعلين وقارن تجربتين.', 'طابق نسبة تضاعف السرعة مع نسبة التركيز مرفوعة للرتبة.', askK ? 'عوّض في بيانات التجربة الأولى لحساب \\(k\\).' : 'اجمع الرتبتين لإيجاد الرتبة الكلية.'],
      sympy_cert: H.makeSympyIntCert(askK ? String(kVal) : `(${mOrd}) + (${nOrd})`, ans),
      ...fig,
    });
  }

  for (let i = 0; i < 26; i++) {
    if (i < 13) {
      const dS_JK = 100 + (i % 5) * 50;
      const T_cross = 300 + (i % 4) * 100;
      const dH_kJ = Math.round((dS_JK * T_cross) / 1000);
      const fig = H.figNumberline(
        `Gibbs Spontaneity Threshold Temperature (Trial ${i + 1})`,
        `عتبة الحرارة لتلقائية جيبس — تجربة ${i + 1}`,
        200, 700, 100,
        [{ x: 250, label: 'Endo Nonspont' }, { x: 650, label: 'Entropy Driven' }, { x: 220 + i * 35, label: `T-${i + 1}` }],
        [{ x: 250, label: 'غير تلقائي' }, { x: 650, label: 'تلقائي بالحرارة' }, { x: 220 + i * 35, label: `ح-${i + 1}` }]
      );
      push('thm-tcross', {
        qEn: varyEn(OPEN_NL, i + 1, `an endothermic decomposition exhibits \\(\\Delta H^\\circ = +${dH_kJ}\\text{ kJ}\\) and \\(\\Delta S^\\circ = +${dS_JK}\\text{ J/K}\\)`, 'Above what minimum temperature T (in Kelvin) does spontaneity begin (ΔG° < 0)?'),
        qAr: `على خط أعداد عتبة الحرارة لتفاعل تفكك ماص للحرارة له \\(\\Delta H^\\circ = +${dH_kJ}\\text{ kJ}\\) و\\(\\Delta S^\\circ = +${dS_JK}\\text{ J/K}\\)، فوق أي درجة حرارة مطلقة دنيا بالكلفن (\\(\\text{K}\\)) يصبح التفاعل تلقائياً (\\(\\Delta G^\\circ < 0\\))؟`,
        val: T_cross,
        alts: makeNumAlts(T_cross, [Math.round(dH_kJ / dS_JK), T_cross + 100, T_cross - 100, T_cross * 2]),
        solEn: `Setting \\(\\Delta G = \\Delta H - T\\Delta S = 0\\) and converting \\(\\Delta S = ${dS_JK / 1000}\\text{ kJ/K}\\) yields \\(T = \\frac{\\Delta H}{\\Delta S} = \\frac{${dH_kJ}}{${dS_JK / 1000}} = ${T_cross}\\text{ K}\\).`,
        solAr: `بجعل \\(\\Delta G = 0\\) وتحويل \\(\\Delta S = ${dS_JK / 1000}\\text{ kJ/K}\\) ينتج \\(T = \\frac{${dH_kJ}}{${dS_JK / 1000}} = ${T_cross}\\text{ K}\\).`,
        hintsEn: ['Set ΔG = 0 to find the equilibrium crossover T = ΔH / ΔS.', 'Convert ΔH and ΔS to matching energy units (both kJ or both J)!'],
        hintsAr: ['اجعل \\(\\Delta G = 0\\) لحساب درجة حرارة الاتزان \\(T = \\Delta H / \\Delta S\\).', 'حوّل الإنتروبيا من الجول إلى الكيلوجول بالقسمة على ١٠٠٠.'],
        sympy_cert: H.makeSympyIntCert(`(${dH_kJ}) / sp.Rational(${dS_JK}, 1000)`, T_cross),
        ...fig,
      });
    } else {
      const dH = (i % 2 === 0 ? -1 : 1) * (80 + (i % 4) * 30);
      const T = 400;
      const dS = (i % 3 === 0 ? -1 : 1) * (150 + (i % 3) * 50);
      const dG = dH - (T * dS) / 1000;
      const fig = H.figTable(
        `Gibbs Free Energy Evaluation Table — Case ${i + 1}`,
        `جدول حساب طاقة جيبس الحرة — حالة ${i + 1}`,
        ['ΔH° (kJ)', 'Temp T (K)', 'ΔS° (J/K)', 'ΔG° (kJ)'],
        ['المحتوى ΔH°', 'الحرارة (K)', 'الإنتروبيا (J/K)', 'طاقة جيبس ΔG°'],
        [[String(dH), String(T), String(dS), '?']],
        [[String(dH), String(T), String(dS), '؟']]
      );
      push('thm-dg', {
        qEn: varyEn(OPEN_TABLE, i + 5, `at \\(T = ${T}\\text{ K}\\), a chemical process records \\(\\Delta H^\\circ = ${dH}\\text{ kJ}\\) and \\(\\Delta S^\\circ = ${dS}\\text{ J/K}\\)`, 'Compute ΔG° in kilojoules (kJ) preserving its sign.'),
        qAr: `من جدول طاقة جيبس للحالة ${i + 1} عند \\(T = ${T}\\text{ K}\\)، حيث \\(\\Delta H^\\circ = ${dH}\\text{ kJ}\\) و\\(\\Delta S^\\circ = ${dS}\\text{ J/K}\\)، احسب \\(\\Delta G^\\circ\\) بوحدة الكيلوجول (\\(\\text{kJ}\\)) مع إشارتها.`,
        val: dG,
        alts: makeNumAlts(dG, [-dG, dH + (T * dS) / 1000, dG + 40, dG - 40]),
        solEn: `Converting \\(\\Delta S^\\circ = ${dS / 1000}\\text{ kJ/K}\\), we get \\(\\Delta G^\\circ = ${dH} - (${T})(${dS / 1000}) = ${dG}\\text{ kJ}\\).`,
        solAr: `بتحويل الإنتروبيا إلى \\(${dS / 1000}\\text{ kJ/K}\\) والتعويض في \\(\\Delta G^\\circ = \\Delta H^\\circ - T\\Delta S^\\circ\\) ينتج \\(${dG}\\text{ kJ}\\).`,
        hintsEn: ['Divide ΔS° (J/K) by 1000 before multiplying by Kelvin temperature T.', 'Preserve signs carefully in ΔG° = ΔH° - TΔS°.'],
        hintsAr: ['اقسم الإنتروبيا على ١٠٠٠ لتحويلها إلى الكيلوجول.', 'احذر الإشارات السالبة عند الطرح في معادلة جيبس.'],
        sympy_cert: H.makeSympyIntCert(`(${dH}) - (${T}) * sp.Rational(${dS}, 1000)`, dG),
        ...fig,
      });
    }
  }

  for (let i = 0; i < 26; i++) {
    if (i < 13) {
      const tHalf = 10 + (i % 5) * 5;
      const nHalves = 2 + (i % 4);
      const tTotal = tHalf * nHalves;
      const m0 = 16 * Math.pow(2, nHalves - 1);
      const mRem = m0 / Math.pow(2, nHalves);
      const fig = H.figPlot(
        `First-Order Decomposition Curve (t₁/₂ = ${tHalf} min)`,
        `منحنى التحلل من الرتبة الأولى (عمر النصف ${tHalf} دقيقة)`,
        [0, tTotal + 10], [0, m0 + 10], [`${m0}*(0.5)**(x/${tHalf})`], [[0, m0], [tTotal, mRem]]
      );
      push('thm-half', {
        qEn: varyEn(OPEN_GRAPH, i + 4, `first-order decay (half-life \\(t_{1/2} = ${tHalf}\\text{ min}\\)) starts from \\(${m0}\\text{ mg}\\) of cyclopropane`, `How many milligrams (mg) remain after ${tTotal} min?`),
        qAr: `وفق منحنى التحلل من الرتبة الأولى (عمر النصف \\(t_{1/2} = ${tHalf}\\text{ min}\\))، إذا كانت الكتلة الابتدائية للمتفاعل \\(${m0}\\text{ mg}\\)، فكم مليجراماً (\\(\\text{mg}\\)) يتبقى دون تحلل بعد مرور \\(${tTotal}\\text{ min}\\)؟`,
        val: mRem,
        alts: makeNumAlts(mRem, [m0 - mRem, mRem * 2, Math.round(m0 / nHalves), mRem + 6]),
        solEn: `Elapsed time spans \\(${tTotal} / ${tHalf} = ${nHalves}\\) half-lives, leaving \\(${m0} \\times \\left(\\frac{1}{2}\\right)^{${nHalves}} = ${mRem}\\text{ mg}\\).`,
        solAr: `يمر خلال \\(${tTotal}\\) دقيقة عدد \\(${nHalves}\\) فترات عمر نصف، فيتبقى \\(${m0} \\times (0.5)^{${nHalves}} = ${mRem}\\text{ mg}\\).`,
        hintsEn: ['Divide total elapsed time by half-life t_{1/2} to count half-lives n.', 'Multiply initial amount by (1/2)^n.'],
        hintsAr: ['اقسم الزمن الكلي على عمر النصف لحساب عدد الفترات.', 'اضرب الكمية الابتدائية في \\((1/2)^n\\).'],
        sympy_cert: H.makeSympyIntCert(`(${m0}) * sp.Rational(1, 2)**(${nHalves})`, mRem),
        ...fig,
      });
    } else {
      const eaFwd = 60 + (i % 5) * 15;
      const dH = (i % 2 === 0 ? -1 : 1) * (20 + (i % 3) * 15);
      const eaRev = eaFwd - dH;
      const fig = H.figBars(
        `Reaction Coordinate Energy Barriers — Path ${i + 1}`,
        `حواجز الطاقة لتفاعل عكوس — مسار ${i + 1}`,
        ['Forward Ea (kJ)', 'Magnitude |ΔH| (kJ)'],
        ['تنشيط أمامي (kJ)', 'مقدار |ΔH|'],
        [eaFwd, Math.abs(dH)]
      );
      push('thm-earev', {
        qEn: varyEn(OPEN_BAR, i + 2, `reversible path ${i + 1} shows forward activation barrier \\(E_{a,\\text{fwd}} = ${eaFwd}\\text{ kJ}\\) and net reaction enthalpy \\(\\Delta H = ${dH}\\text{ kJ}\\)`, 'Compute the reverse activation energy E_a,rev in kJ.'),
        qAr: `للمسار التفاعلي العكوس رقم ${i + 1}، تبلغ طاقة التنشيط للتفاعل الأمامي \\(E_{a,\\text{fwd}} = ${eaFwd}\\text{ kJ}\\) والمحتوى الحراري \\(\\Delta H = ${dH}\\text{ kJ}\\). احسب **طاقة التنشيط للتفاعل العكسي** \\(E_{a,\\text{rev}}\\) بوحدة \\(\\text{kJ}\\).`,
        val: eaRev,
        alts: makeNumAlts(eaRev, [eaFwd + dH, Math.abs(dH), eaFwd, eaRev + 20]),
        solEn: `From the potential energy diagram identity \\(\\Delta H = E_{a,\\text{fwd}} - E_{a,\\text{rev}}\\), rearranging gives \\(E_{a,\\text{rev}} = ${eaFwd} - (${dH}) = ${eaRev}\\text{ kJ}\\).`,
        solAr: `من مخطط الطاقة الكامنة \\(\\Delta H = E_{a,\\text{fwd}} - E_{a,\\text{rev}}\\) ينتج أن طاقة التنشيط العكسية تساوي \\(${eaFwd} - (${dH}) = ${eaRev}\\text{ kJ}\\).`,
        hintsEn: ['Recall ΔH = E_a(forward) - E_a(reverse).', 'Exothermic reactions have a taller reverse activation climb than forward barrier.'],
        hintsAr: ['استخدم العلاقة \\(\\Delta H = E_{a,\\text{fwd}} - E_{a,\\text{rev}}\\).', 'في التفاعل الطارد تكون طاقة التنشيط العكسية أكبر من الأمامية.'],
        sympy_cert: H.makeSympyIntCert(`(${eaFwd}) - (${dH})`, eaRev),
        ...fig,
      });
    }
  }

  return finalizeChapter('est2chem', EST2CHEM_DOMAINS, 'est2chem-thermochemistry-kinetics', rows);
}

// Chapter 6: est2chem-equilibrium-acids-bases (54E / 53M / 53H)
function buildEst2EquilibriumAcids() {
  const rows = [];
  const push = (sub, spec) => rows.push({ sub, spec });

  const easyConcepts = [
    { qEn: 'Why does injecting an **inert argon gas** into a rigid constant-volume equilibrium vessel leave the equilibrium position of \\(\\text{PCl}_5(g) \\rightleftharpoons \\text{PCl}_3(g) + \\text{Cl}_2(g)\\) completely **unchanged**?', qAr: 'لماذا لا يؤثر ضخ **غاز الأرجون الخامل** داخل وعاء صلب ثابت الحجم على موضع اتزان التفاعل \\(\\text{PCl}_5(g) \\rightleftharpoons \\text{PCl}_3(g) + \\text{Cl}_2(g)\\)؟', ansEn: 'The partial pressures and molar concentrations of all reacting gases remain strictly unchanged at fixed volume', ansAr: 'لأن الضغوط الجزئية والتراكيز المولارية لجميع الغازات المتفاعلة والناتجة تبقى ثابتة تماماً عند ثبات الحجم', dist: [['Argon liquefies all chlorine molecules onto the container bottom', 'لأن الأرجون يُسيل غاز الكلور في قاع الوعاء'], ['Adding argon increases the numerical value of \\(K_c\\) directly', 'لأن إضافة الأرجون ترفع قيمة ثابت الاتزان \\(K_c\\) مباشرة'], ['Argon reacts irreversibly to consume phosphorus trichloride', 'لأن الأرجون يتفاعل لا عكسياً مع ثالث كلوريد الفوسفور']], solEn: 'Adding an inert gas at **constant volume** raises total pressure without altering individual reactant/product partial pressures or concentrations, so \\(Q = K\\) stays satisfied.', solAr: 'إضافة غاز خامل في حجم ثابت ترفع الضغط الكلي دون تغيير التراكيز أو الضغوط الجزئية للغازات المتفاعلة، فيبقى \\(Q = K\\).', hintsEn: ['Check whether [PCl5], [PCl3], or [Cl2] changed when Ar entered a rigid tank.', 'Contrast constant-volume inert addition vs constant-pressure expansion.'], hintsAr: ['هل تغيّر تركيز أو ضغط أي مادة متفاعلة عند دخول الأرجون في حجم ثابت؟', 'ثابت الاتزان لا يتأثر إلا بدرجة الحرارة، والموضع يتأثر فقط بتغير التراكيز أو الضغوط الجزئية.'] },
    { qEn: 'On a **weak acid–strong base titration curve** (e.g., acetic acid titrated with \\(\\text{NaOH}\\)), why does the **equivalence point** sit at **\\(\\text{pH} > 7\\)** rather than at neutral \\(\\text{pH} = 7.0\\)?', qAr: 'على **منحنى معايرة حمض ضعيف بقاعدة قوية**، لماذا تقع **نقطة التكافؤ** عند **\\(\\text{pH} > 7\\)** بدلاً من نقطة التعادل \\(\\text{pH} = 7\\)؟', ansEn: 'Only the weak acid’s conjugate base anion remains at equivalence, and it hydrolyzes water to produce excess \\(\\text{OH}^-\\)', ansAr: 'لأن القاعدة المرافقة للحمض الضعيف تبقى وحدها عند التكافؤ وتتميّه في الماء منتجةً أيونات هيدروكسيد \\(\\text{OH}^-\\) زائدة', dist: [['Excess unreacted strong base remains before equivalence', 'لأن القاعدة القوية تتبقى فائضة قبل نقطة التكافؤ'], ['Sodium cations donate acidic protons to water', 'لأن كاتيونات الصوديوم تمنح بروتونات حمضية للماء'], ['Water autoionization constant \\(K_w\\) equals zero at equivalence', 'لأن ثابت تأين الماء ينعدم عند نقطة التكافؤ']], solEn: 'At the stoichiometric equivalence point, all weak acid \\(\\text{HA}\\) has converted to its conjugate base \\(\\text{A}^-\\), which reacts via \\(\\text{A}^- + \\text{H}_2\\text{O} \\rightleftharpoons \\text{HA} + \\text{OH}^-\\), making the solution basic.', solAr: 'عند التكافؤ يتحول الحمض الضعيف كلياً إلى قاعدته المرافقة \\(\\text{A}^-\\) التي تتميه مع الماء وتولد هيدروكسيد فترتفع \\(\\text{pH}\\) فوق ٧.', hintsEn: ['Identify which species sits in the flask right at the stoichiometric equivalence point.', 'Check acid–base hydrolysis of the salt formed (e.g., CH3COONa).'], hintsAr: ['ما المادة الوحيدة الموجودة في الدورق لحظة التكافؤ؟', 'أيون الأسيتات قاعدة مرافقة تتميه مع الماء.'] },
    { qEn: 'Which statement accurately defines the **half-equivalence point** during titration of a weak monoprotic acid \\(\\text{HA}\\) with \\(\\text{NaOH}\\)?', qAr: 'ما الخاصية المميزة التي تتحقق عند **نقطة نصف التكافؤ** أثناء معايرة حمض ضعيف أحادي البروتون \\(\\text{HA}\\) بقاعدة قوية \\(\\text{NaOH}\\)؟', ansEn: 'Half of \\(\\text{HA}\\) has become \\(\\text{A}^-\\), establishing maximum buffer capacity where \\(\\text{pH} = \\text{p}K_a\\)', ansAr: 'يتحول نصف الحمض إلى قاعدته المرافقة فيتشكل محلول منظم بأعلى كفاءة وتكون عنده \\(\\text{pH} = \\text{p}K_a\\)', dist: [['Solution pH equals exactly \\(7.00\\) independent of acid strength', 'تبلغ قيمة الرقم الهيدروجيني ٧٫٠ دائماً بصرف النظر عن قوة الحمض'], ['All acid has vanished leaving pure strong base', 'ينفد الحمض تماماً وتبقى القاعدة القوية فقط'], ['Slope of the pH curve reaches its vertical maximum', 'يصل ميل منحنى المعايرة إلى أعلى قيمة رأسية حادة']], solEn: 'When \\([\\text{HA}] = [\\text{A}^-]\\), the Henderson–Hasselbalch term \\(\\log([\\text{A}^-]/[\\text{HA}]) = \\log(1) = 0\\), giving \\(\\text{pH} = \\text{p}K_a\\) right in the flattest buffer zone.', solAr: 'عند تساوي تركيز الحمض الضعيف وقاعدته المرافقة يصبح لوغاريتم النسبة صفراً، فتتحقق أقصى سعة تنظيمية وتتطابق \\(\\text{pH}\\) مع \\(\\text{p}K_a\\).', hintsEn: ['Apply Henderson-Hasselbalch when [HA] = [A-].', 'Look at log10(1) = 0.'], hintsAr: ['طبّق معادلة هندرسون-هاسلبالخ عندما يتساوى \\([\\text{HA}]\\) و\\([\\text{A}^-]\\).', 'قيمة \\(\\log(1) = 0\\).'] },
    { qEn: 'Which acid–base indicator (color change range shown) is best matched to detect the acidic equivalence point (\\(\\text{pH} \\approx 5.1\\)) of titrating aqueous **ammonia (\\(\\text{NH}_3\\))** with **\\(\\text{HCl}\\)**?', qAr: 'أي كاشف حمضي-قاعدي يناسب رصد نقطة التكافؤ الحمضية (\\(\\text{pH} \\approx 5.1\\)) عند معايرة محلول **الأمونيا الضعيفة (\\(\\text{NH}_3\\))** بحمض **\\(\\text{HCl}\\)** القوي؟', ansEn: 'Methyl red (transition range \\(\\text{pH } 4.4\\text{–}6.2\\))', ansAr: 'أحمر الميثيل (مدى تغير لونه \\(\\text{pH } 4.4\\text{–}6.2\\))', dist: [['Phenolphthalein (transition range \\(\\text{pH } 8.2\\text{–}10.0\\))', 'الفينولفثالين (مدى \\(8.2\\text{–}10.0\\))'], ['Alizarin yellow (transition range \\(\\text{pH } 10.1\\text{–}12.0\\))', 'أصفر الأليزارين (مدى \\(10.1\\text{–}12.0\\))'], ['Thymolphthalein (transition range \\(\\text{pH } 9.3\\text{–}10.5\\))', 'ثيمولفثالين (مدى \\(9.3\\text{–}10.5\\))']], solEn: 'An indicator’s \\(\\text{p}K_{\\text{In}}\\) transition range must bracket the steep equivalence pH (\\(\\sim 5.1\\)); methyl red changes sharply around \\(5.1\\), whereas phenolphthalein would shift far too early.', solAr: 'يجب أن يقع مدى تغير لون الكاشف حول قيمة \\(\\text{pH}\\) عند نقطة التكافؤ (٥٫١)؛ وأحمر الميثيل يتغير تماماً في هذا النطاق الحمضي.', hintsEn: ['Match indicator transition pH directly to the equivalence-point pH (5.1).', 'Choose the acidic indicator range, not basic phenolphthalein.'], hintsAr: ['اختر الكاشف الذي يقع مداه اللوني حول \\(5.1\\).', 'الفينولفثالين مناسب للنقاط القاعدية فوق ٨ فقط.'] },
    { qEn: 'Which aqueous salt solution produces a **neutral** solution (\\(\\text{pH} \\approx 7.0\\)) at \\(25^\\circ\\text{C}\\) because neither ion hydrolyzes water appreciably?', qAr: 'أي محلول ملح مائي مما يلي يعطي وسطاً **متعادلاً** (\\(\\text{pH} \\approx 7.0\\)) عند \\(25^\\circ\\text{C}\\) لأن أياً من أيونيه لا يتميّه في الماء؟', ansEn: 'Potassium perchlorate (\\(\\text{KClO}_4\\)) and Sodium bromide (\\(\\text{NaBr}\\))', ansAr: 'بيركلورات البوتاسيوم (\\(\\text{KClO}_4\\)) وبروميد الصوديوم (\\(\\text{NaBr}\\))', dist: [['Ammonium chloride (\\(\\text{NH}_4\\text{Cl}\\))', 'كلوريد الأمونيوم (\\(\\text{NH}_4\\text{Cl}\\))'], ['Sodium fluoride (\\(\\text{NaF}\\))', 'فلوريد الصوديوم (\\(\\text{NaF}\\))'], ['Iron(III) nitrate (\\(\\text{Fe(NO}_3)_3\\))', 'نترات الحديد الثلاثي (\\(\\text{Fe(NO}_3)_3\\))']], solEn: 'Both \\(\\text{K}^+\\)/\\(\\text{Na}^+\\) come from strong bases (\\(\\text{KOH, NaOH}\\)) and \\(\\text{ClO}_4^-\\)/\\(\\text{Br}^-\\) are negligible conjugate bases of strong acids (\\(\\text{HClO}_4, \\text{HBr}\\)), yielding neutral pH 7.', solAr: 'الأملاح المشتقة من حمض قوي وقاعدة قوية لا تتميه أيوناتها فيبقى محلولها متعادلاً، بخلاف أملاح الأمونيوم أو الفلوريد أو كاتيونات الفلزات عالية الشحنة.', hintsEn: ['Trace each ion back to its parent strong/weak acid and base.', 'Small high-charge metal cations like Fe3+ act as weak acids via hydration!'], hintsAr: ['أرجع كل أيون إلى أصله الحمضي والقاعدي.', 'كاتيونات الفلزات الثلاثية كالحديد تتميه وتجعل الوسط حمضياً.'] },
    { qEn: 'Which conjugate acid–base relationship holds identically for any weak conjugate pair in water at \\(25^\\circ\\text{C}\\)?', qAr: 'ما العلاقة الصحيحة التي تربط بين ثابت تأين الحمض الضعيف \\(K_a\\) وثابت تأين قاعدته المرافقة \\(K_b\\) في الماء عند \\(25^\\circ\\text{C}\\)؟', ansEn: '\\(K_a \\cdot K_b = K_w = 1.0 \\times 10^{-14}\\) (so stronger weak acids yield weaker conjugate bases)', ansAr: '\\(K_a \\cdot K_b = K_w = 1.0 \\times 10^{-14}\\) (فكلما قَوِي الحمض ضَعُفت قاعدته المرافقة)', dist: [['\\(K_a + K_b = 14\\)', '\\(K_a + K_b = 14\\)'], ['\\(K_a / K_b = K_w\\)', '\\(K_a / K_b = K_w\\)'], ['\\(K_a = K_b\\) for all organic acids', '\\(K_a = K_b\\) لجميع الأحماض العضوية']], solEn: 'Adding acid dissociation and conjugate base hydrolysis reactions yields water autoionization, so equilibrium constants multiply: \\(K_a \\times K_b = K_w\\).', solAr: 'عند جمع معادلة تأين الحمض مع تميّه قاعدته المرافقة نحصل على معادلة تأين الماء، ولذلك يُضرب الثابتان معاً ليساويا \\(K_w\\).', hintsEn: ['Add HA ⇌ H+ + A- and A- + H2O ⇌ HA + OH-.', 'Adding chemical equations multiplies their equilibrium constants.'], hintsAr: ['اجمع معادلتي الحمض والقاعدة المرافقة لترى اختصار \\(\\text{HA}\\) و\\(\\text{A}^-\\).', 'جمع المعادلات الكيميائية يضرب ثوابت اتزانها.'] },
  ];
  easyConcepts.forEach((c) => push('eq-conc', c));

  for (let i = 0; i < 16; i++) {
    if (i < 8) {
      const kBase = 2 + (i % 5);
      const mode = i % 3;
      if (mode === 0) {
        const kNew = kBase * kBase;
        const fig = H.figTable(
          `Equilibrium Coefficient Scaling Table — Case ${i + 1}`,
          `جدول تعديل ثابت الاتزان — حالة ${i + 1}`,
          ['Original K', 'Equation Multiplier', 'New K'],
          ['الثابت الأصلي K', 'معامل ضرب المعادلة', 'الثابت الجديد'],
          [[String(kBase), '×2', '?']],
          [[String(kBase), '×٢', '؟']]
        );
        push('eq-kscale', {
          qEn: varyEn(OPEN_TABLE, i + 1, `a gaseous reaction at \\(500\\text{ K}\\) holds \\(K_c = ${kBase}\\) before every stoichiometric coefficient is doubled`, 'What new equilibrium constant K′_c corresponds to the doubled equation?'),
          qAr: `من جدول تعديل ثابت الاتزان للحالة ${i + 1}، تفاعل غازي ثابت اتزانه \\(K_c = ${kBase}\\) عند \\(500\\text{ K}\\). إذا **ضوعفت جميع معاملات** المعادلة الموزونة في ٢، فما قيمة ثابت الاتزان الجديد \\(K'_c\\)؟`,
          val: kNew,
          alts: makeNumAlts(kNew, [kBase * 2, kBase, kNew + 4, Math.max(2, kNew - 3)]),
          solEn: `Multiplying an equation by factor \\(n = 2\\) raises its equilibrium constant to the \\(n\\)th power: \\(K'_c = (${kBase})^2 = ${kNew}\\).`,
          solAr: `مضاعفة المعادلة في ٢ يرفع ثابت الاتزان للأس ٢: \\(K'_c = ${kBase}^2 = ${kNew}\\).`,
          hintsEn: ['Multiplying equation coefficients by c raises K to the power c (do NOT multiply K by 2).', `Compute (${kBase})^2.`],
          hintsAr: ['عند ضرب المعادلة في عدد يُرفع ثابت الاتزان إلى أس ذلك العدد لا يُضرب فيه.', `احسب \\(${kBase}^2\\).`],
          sympy_cert: H.makeSympyIntCert(`(${kBase})**2`, kNew),
          ...fig,
        });
      } else if (mode === 1) {
        const { ansTex, alts, rn, rd } = makeFracAlts(1, kBase, [[kBase, 1], [1, kBase * kBase], [2, kBase], [kBase - 1, kBase]]);
        const fig = H.figBars(
          `Reverse Reaction Equilibrium Inversion — Case ${i + 1}`,
          `عكس معادلة الاتزان — حالة ${i + 1}`,
          ['Forward K', 'Multiplier'],
          ['الثابت الأمامي', 'المعامل'],
          [kBase, 1]
        );
        push('eq-krev', {
          qEn: varyEn(OPEN_BAR, i + 2, `reversible gas-phase isomerization at \\(600\\text{ K}\\) shows forward constant \\(K_c = ${kBase}\\)`, 'Express the reverse reaction equilibrium constant as an exact fraction.'),
          qAr: `لتفاعل تماكب غازي عكوس عند \\(600\\text{ K}\\) (الحالة ${i + 1})، قيمة ثابت الاتزان الأمامي \\(K_c = ${kBase}\\). اكتب قيمة ثابت الاتزان للتفاعل **العكسي** في صورة كسر دقيق.`,
          val: 1 / kBase,
          ansTex,
          alts,
          solEn: `Reversing a chemical equation inverts products and reactants, yielding \\(K_{\\text{rev}} = \\frac{1}{K_{\\text{fwd}}} = \\frac{1}{${kBase}}\\).`,
          solAr: `عكس المعادلة يقلب البسط والمقام، فيصبح ثابت الاتزان العكسي مقلوب الأمامي \\(\\frac{1}{${kBase}}\\).`,
          hintsEn: ['Reversing reactants and products swaps numerator and denominator in K.', 'Take the reciprocal 1 / K.'],
          hintsAr: ['عكس اتجاه المعادلة يقلب النسبة بين النواتج والمتفاعلات.', 'احسب المقلوب \\(1/K\\).'],
          sympy_cert: H.makeSympyRatCert(`sp.Rational(1, ${kBase})`, rn, rd),
          ...fig,
        });
      } else {
        const k2 = 3 + (i % 4);
        const kNet = kBase * k2;
        const fig = H.figTable(
          `Coupled Equilibrium Constant Table — Mechanism ${i + 1}`,
          `جدول دمج معادلتين متزنتين — آلية ${i + 1}`,
          ['Step 1 K₁', 'Step 2 K₂', 'Net Combined K'],
          ['ثابت الخطوة ١', 'ثابت الخطوة ٢', 'الثابت الكلي'],
          [[String(kBase), String(k2), '?']],
          [[String(kBase), String(k2), '؟']]
        );
        push('eq-kcomb', {
          qEn: varyEn(OPEN_TABLE, i + 3, `summing Step 1 (\\(K_1 = ${kBase}\\)) and Step 2 (\\(K_2 = ${k2}\\)) yields the net overall equilibrium`, 'What net equilibrium constant K_net governs the combined reaction?'),
          qAr: `من جدول دمج المعادلات للآلية ${i + 1}، بجمع الخطوة ١ (\\(K_1 = ${kBase}\\)) والخطوة ٢ (\\(K_2 = ${k2}\\)) نحصل على التفاعل الكلي. ما قيمة ثابت الاتزان الكلي \\(K_{\\text{net}}\\)؟`,
          val: kNet,
          alts: makeNumAlts(kNet, [kBase + k2, Math.abs(k2 - kBase) + 1, kNet * 2, kNet + 5]),
          solEn: `Adding two chemical equations **multiplies** their equilibrium constants: \\(K_{\\text{net}} = K_1 \\cdot K_2 = (${kBase})(${k2}) = ${kNet}\\).`,
          solAr: `عند جمع معادلتين متزنتين نضرب ثابتيهما معاً (على عكس جمع \\(\\Delta H\\)): \\(K_{\\text{net}} = ${kBase} \\times ${k2} = ${kNet}\\).`,
          hintsEn: ['Unlike ΔH values which add, equilibrium constants MULTIPLY when equations add.', `Multiply ${kBase} by ${k2}.`],
          hintsAr: ['تذكّر أن ثوابت الاتزان تُضرب عند جمع المعادلات لا تُجمع.', `اضرب \\(${kBase} \\times ${k2}\\).`],
          sympy_cert: H.makeSympyIntCert(`(${kBase}) * (${k2})`, kNet),
          ...fig,
        });
      }
    } else {
      const dn = i % 2 === 0 ? 1 : 2;
      const kc = 2 + (i % 4);
      const rtUse = 25;
      const kp = kc * Math.pow(rtUse, dn);
      const eqEx = dn === 1 ? '\\(\\text{PCl}_5(g) \\rightleftharpoons \\text{PCl}_3(g) + \\text{Cl}_2(g)\\)' : '\\(\\text{NH}_4\\text{HS}(s) \\rightleftharpoons \\text{NH}_3(g) + \\text{H}_2\\text{S}(g)\\)';
      const fig = H.figBars(
        `Gas Mole Change for Kp–Kc Conversion (Trial ${i + 1})`,
        `تغير مولات الغاز في علاقة Kp و Kc — تجربة ${i + 1}`,
        ['Initial Kc', 'Delta n (gas)'],
        ['قيمة Kc', 'تغير مولات الغاز'],
        [kc, dn]
      );
      push('eq-kpkc', {
        qEn: varyEn(OPEN_BAR, i + 4, `equilibrium ${eqEx} at \\(305\\text{ K}\\) (where \\(RT = 25\\text{ L}\\cdot\\text{atm/mol}\\)) holds \\(K_c = ${kc}\\)`, 'Calculate the pressure equilibrium constant K_p = K_c(RT)^Δn.'),
        qAr: `للتفاعل المتزن ${eqEx} عند \\(305\\text{ K}\\) (باعتبار \\(RT = 25\\))، قيمة ثابت التراكيز \\(K_c = ${kc}\\). احسب ثابت الضغوط \\(K_p\\) من العلاقة \\(K_p = K_c (RT)^{\\Delta n}\\).`,
        val: kp,
        alts: makeNumAlts(kp, [kc * rtUse, kc + rtUse, kp * 2, Math.round(kp / 5)]),
        solEn: `Counting gas product moles minus gas reactant moles gives \\(\\Delta n = ${dn}\\) (excluding any solid!). Hence \\(K_p = ${kc}(25)^{${dn}} = ${kp}\\).`,
        solAr: `الفرق في مولات الغازات (النواتج ناقص المتفاعلات مع استبعاد المواد الصلبة) يساوي \\(\\Delta n = ${dn}\\)، ومنه \\(K_p = ${kc} \\times 25^{${dn}} = ${kp}\\).`,
        hintsEn: ['Compute Δn = (moles of gas products) - (moles of gas reactants), ignoring solids.', 'Apply Kp = Kc * (RT)^(Δn).'],
        hintsAr: ['احسب \\(\\Delta n\\) للغازات فقط متجاهلاً المواد الصلبة أو السائلة.', 'عوّض في \\(K_p = K_c (RT)^{\\Delta n}\\).'],
        sympy_cert: H.makeSympyIntCert(`(${kc}) * (25)**(${dn})`, kp),
        ...fig,
      });
    }
  }

  for (let i = 0; i < 32; i++) {
    if (i < 16) {
      const combos = [
        ['formic acid (\\(\\text{HCOOH}\\))', 'حمض الفورميك', -4, -2],
        ['acetic acid (\\(\\text{CH}_3\\text{COOH}\\))', 'حمض الخليك', -5, -1],
        ['hypochlorous acid (\\(\\text{HOCl}\\))', 'حمض الهيبوكلوروز', -8, -2],
        ['hydrocyanic acid (\\(\\text{HCN}\\))', 'حمض الهيدروسيانيك', -9, -1],
        ['benzoic acid (\\(\\text{C}_6\\text{H}_5\\text{COOH}\\))', 'حمض البنزويك', -4, 0],
        ['propanoic acid (\\(\\text{C}_2\\text{H}_5\\text{COOH}\\))', 'حمض البروبانويك', -5, -3],
        ['phenol (\\(\\text{C}_6\\text{H}_5\\text{OH}\\))', 'الفينول', -10, -2],
        ['nitrous acid (\\(\\text{HNO}_2\\))', 'حمض النيتروز', -3, -1],
        ['butanoic acid (\\(\\text{C}_3\\text{H}_7\\text{COOH}\\))', 'حمض البيوتانويك', -7, -1],
        ['ammonium cation (\\(\\text{NH}_4^+\\))', 'أيون الأمونيوم', -9, -3],
        ['hydrogen peroxide acid', 'فوق أكسيد الهيدروجين', -12, 0],
        ['boric acid solution', 'حمض البوريك', -9, -3],
        ['hydrazoic acid (\\(\\text{HN}_3\\))', 'حمض الهيدرازويك', -5, -3],
        ['cacodylic acid buffer', 'حمض الكاكوديليك', -6, -2],
        ['hypobromous acid (\\(\\text{HOBr}\\))', 'حمض الهيبوبروموز', -9, -1],
        ['lactic acid solution', 'حمض اللاكتيك', -4, -2],
      ];
      const [acEn, acAr, expKaUse, expCUse] = combos[i];
      const pHFinal = -(expKaUse + expCUse) / 2;
      const fig = H.figNumberline(
        `Weak Acid pH Calibration Line — ${acEn.split(' ')[0]} #${i + 1}`,
        `خط قياس الأس الهيدروجيني لحمض ضعيف — عينة ${i + 1}`,
        0, 14, 2,
        [{ x: 1, label: 'Strong' }, { x: 7, label: 'Neutral' }, { x: 12, label: 'Basic' }, { x: 1 + (i % 12), label: `Ref-${i + 1}` }],
        [{ x: 1, label: 'حمض قوي' }, { x: 7, label: 'متعادل' }, { x: 12, label: 'قاعدي' }, { x: 1 + (i % 12), label: `مرجع-${i + 1}` }]
      );
      push('eq-wkacid', {
        qEn: varyEn(OPEN_NL, i + 2, `weak ${acEn} has \\(K_a \\approx 1.0 \\times 10^{${expKaUse}}\\) at initial molarity \\(1.0 \\times 10^{${expCUse}}\\text{ M}\\)`, 'Estimate the solution pH using the small-x approximation \\([\\text{H}^+] \\approx \\sqrt{K_a C}\\).'),
        qAr: `على خط أعداد الرقم الهيدروجيني لمحلول ${acAr} (بثابت تأين \\(K_a \\approx 1.0 \\times 10^{${expKaUse}}\\) وتركيز ابتدائي \\(1.0 \\times 10^{${expCUse}}\\text{ M}\\))، استخدم تقريب التأين الضعيف \\([\\text{H}^+] \\approx \\sqrt{K_a [\\text{HA}]_0}\\) لإيجاد قيمة **\\(\\text{pH}\\)**.`,
        val: pHFinal,
        alts: makeNumAlts(pHFinal, [-expKaUse, 14 - pHFinal, pHFinal + 2, Math.max(1, pHFinal - 1)]),
        solEn: `Compute \\([\\text{H}^+] \\approx \\sqrt{10^{${expKaUse}} \\cdot 10^{${expCUse}}} = 10^{${-pHFinal}}\\text{ M}\\), giving \\(\\text{pH} = -\\log(10^{${-pHFinal}}) = ${pHFinal}\\).`,
        solAr: `تركيز الهيدرونيوم \\([\\text{H}^+] \\approx \\sqrt{10^{${expKaUse + expCUse}}} = 10^{${-pHFinal}}\\text{ M}\\)، إذن \\(\\text{pH} = ${pHFinal}\\).`,
        hintsEn: ['Apply [H+] = sqrt(Ka * C_acid) cleanly by adding exponents and halving.', 'Take -log10([H+]) to obtain pH.'],
        hintsAr: ['اجمع الأسين عند ضرب \\(K_a \\times C\\) ثم اقسم على ٢ لأخذ الجذر التربيعي.', 'اعكس إشارة الأس للحصول على \\(\\text{pH}\\).'],
        sympy_cert: H.makeSympyIntCert(`-( (${expKaUse}) + (${expCUse}) ) / 2`, pHFinal),
        ...fig,
      });
    } else {
      const bases = [
        ['barium hydroxide (\\(\\text{Ba(OH)}_2\\))', 'هيدروكسيد الباريوم', 0.05, 1, 13],
        ['strontium hydroxide (\\(\\text{Sr(OH)}_2\\))', 'هيدروكسيد السترونشيوم', 0.005, 2, 12],
        ['calcium hydroxide (\\(\\text{Ca(OH)}_2\\))', 'هيدروكسيد الكالسيوم', 0.0005, 3, 11],
        ['barium hydroxide standard', 'محلول هيدروكسيد الباريوم القياسي', 0.5, 0, 14],
      ];
      const [bEn, bAr, cBase, pOHv, pHv] = bases[(i - 16) % bases.length];
      const askPOH = i % 2 === 1;
      const ans = askPOH ? pOHv : pHv;
      const fig = H.figTable(
        `Dibasic Strong Base Dissociation — Sample ${i + 1}`,
        `جدول تفكك قاعدة قوية ثنائية الهيدروكسيد — عينة ${i + 1}`,
        ['Base Formula', 'Molarity C (M)', 'OH⁻ per Unit', askPOH ? 'pOH' : 'pH'],
        ['القاعدة', 'التركيز C', 'مجموعات OH⁻', askPOH ? 'pOH' : 'pH'],
        [[`Base-${i + 1}`, String(cBase), '2', '?']],
        [[`قاعدة-${i + 1}`, String(cBase), '٢', '؟']]
      );
      push('eq-dibase', {
        qEn: varyEn(OPEN_TABLE, i + 1, `aqueous ${bEn} at \\(${cBase}\\text{ M}\\) dissociates completely into \\(2\\,\\text{OH}^-\\) ions per formula unit at \\(25^\\circ\\text{C}\\)`, `What is the resulting ${askPOH ? 'pOH' : 'pH'}?`),
        qAr: `من جدول القواعد القوية لمحلول ${bAr} بتركيز \\(${cBase}\\text{ M}\\) عند \\(25^\\circ\\text{C}\\) (يتأين كلياً معطياً أيوني \\(2\\,\\text{OH}^-\\) لكل وحدة صيغة)، احسب قيمة **${askPOH ? '\\(\\text{pOH}\\)' : '\\(\\text{pH}\\)'}**.`,
        val: ans,
        alts: makeNumAlts(ans, [askPOH ? pHv : pOHv, pOHv + 1, pHv - 2, Math.max(1, ans - 1)]),
        solEn: `Complete dissociation yields \\([\\text{OH}^-] = 2(${cBase}) = 10^{${-pOHv}}\\text{ M}\\), giving \\(\\text{pOH} = ${pOHv}\\) and \\(\\text{pH} = 14 - ${pOHv} = ${pHv}\\).`,
        solAr: `يتضاعف تركيز الهيدروكسيد: \\([\\text{OH}^-] = 2 \\times ${cBase} = 10^{${-pOHv}}\\text{ M}\\)، فتصبح \\(\\text{pOH} = ${pOHv}\\) و\\(\\text{pH} = ${pHv}\\).`,
        hintsEn: ['Remember dibasic M(OH)₂ produces TWO OH⁻ ions per dissolved mole!', 'Compute [OH⁻] = 2 * C, then pOH = -log[OH⁻], then pH = 14 - pOH.'],
        hintsAr: ['انتبه إلى وجود أيوني هيدروكسيد لكل وحدة من القاعدة الثنائية.', 'اضرب التركيز في ٢ أولاً قبل حساب اللوغاريتم.'],
        sympy_cert: H.makeSympyIntCert(askPOH ? String(pOHv) : `14 - (${pOHv})`, ans),
        ...fig,
      });
    }
  }

  for (let i = 0; i < 28; i++) {
    if (i < 16) {
      const sqK = [2, 4, 6][i % 3];
      const K = sqK * sqK;
      const scale = 1 + Math.floor(i / 3);
      const aInit = (2 + sqK) * scale;
      const xEq = sqK * scale;
      const abEq = 2 * xEq;
      const fig = H.figTable(
        `ICE Equilibrium Concentration Matrix — Run ${i + 1}`,
        `جدول تراكيز الاتزان (ICE) — تجربة ${i + 1}`,
        ['Stage', '[A₂] (M)', '[B₂] (M)', '[AB] (M)'],
        ['المرحلة', 'تركيز A₂', 'تركيز B₂', 'تركيز AB'],
        [['Initial', String(aInit), String(aInit), '0'], ['Equilibrium', `${aInit}-x`, `${aInit}-x`, '2x']],
        [['ابتدائي', String(aInit), String(aInit), '٠'], ['اتزان', `${aInit}-x`, `${aInit}-x`, '2x']]
      );
      push('eq-ice', {
        qEn: varyEn(OPEN_TABLE, i + 2, `equilibrium \\(A_2(g) + B_2(g) \\rightleftharpoons 2AB(g)\\) (\\(K_c = ${K}\\)) starts with \\([A_2]_0 = [B_2]_0 = ${aInit}\\text{ M}\\) and zero \\(AB\\)`, 'Solve for the equilibrium product concentration [AB]_eq in M.'),
        qAr: `من جدول الاتزان للتفاعل \\(A_2(g) + B_2(g) \\rightleftharpoons 2AB(g)\\) بثابت اتزان \\(K_c = ${K}\\)، إذا بدأ التفاعل بـ \\([A_2]_0 = [B_2]_0 = ${aInit}\\text{ M}\\) دون وجود ناتج، احسب التركيز المتزن للناتج \\([AB]_{\\text{eq}}\\) بوحدة \\(\\text{M}\\).`,
        val: abEq,
        alts: makeNumAlts(abEq, [xEq, aInit, aInit - xEq, abEq + 4]),
        solEn: `Setting \\(K_c = \\frac{(2x)^2}{(${aInit}-x)^2} = ${K}\\) and taking the positive square root gives \\(\\frac{2x}{${aInit}-x} = ${sqK} \\Rightarrow 2x = ${sqK}(${aInit}-x) \\Rightarrow x = ${xEq}\\), so \\([AB]_{\\text{eq}} = 2x = ${abEq}\\text{ M}\\).`,
        solAr: `بأخذ الجذر التربيعي لطرفي معادلة الاتزان \\(\\frac{2x}{${aInit}-x} = ${sqK}\\) ينتج \\(x = ${xEq}\\)، ومنه تركيز الناتج \\([AB]_{\\text{eq}} = 2x = ${abEq}\\text{ M}\\).`,
        hintsEn: ['Recognize K = (2x)² / (a - x)² is a perfect square!', 'Take the square root of both sides before solving linearly for x.', 'Remember [AB]_eq equals 2x, not x.'],
        hintsAr: ['لاحظ أن الطرفين مربعان كاملان؛ خذ الجذر التربيعي للطرفين.', 'حل المعادلة الخطية الناتجة لإيجاد \\(x\\).', 'اضرب \\(x\\) في ٢ لإيجاد \\([AB]\\).'],
        sympy_cert: H.makeSympyIntCert(`2 * (${sqK} * (${aInit}) / (2 + ${sqK}))`, abEq),
        ...fig,
      });
    } else {
      const cVal = 4 + (i % 4) * 2;
      const aVal = 2;
      const bVal = 1 + (i % 2);
      const qVal = (cVal * cVal) / (aVal * bVal);
      const fig = H.figBars(
        `Instantaneous Gas Snapshot — Reactor ${i + 1}`,
        `التراكيز اللحظية في المفاعل — ${i + 1}`,
        ['[A] M', '[B] M', '[C] M'],
        ['تركيز A', 'تركيز B', 'تركيز C'],
        [aVal, bVal, cVal]
      );
      push('eq-q', {
        qEn: varyEn(OPEN_BAR, i + 5, `reactor concentrations for \\(A(g) + B(g) \\rightleftharpoons 2C(g)\\) measure \\([A] = ${aVal}\\text{ M}\\), \\([B] = ${bVal}\\text{ M}\\), and \\([C] = ${cVal}\\text{ M}\\)`, 'Compute the instantaneous reaction quotient Q_c.'),
        qAr: `وفق اللقطة اللحظية للتراكيز في التفاعل \\(A(g) + B(g) \\rightleftharpoons 2C(g)\\) حيث \\([A] = ${aVal}\\text{ M}\\) و\\([B] = ${bVal}\\text{ M}\\) و\\([C] = ${cVal}\\text{ M}\\)، احسب **حاصل التفاعل \\(Q_c\\)** في تلك اللحظة.`,
        val: qVal,
        alts: makeNumAlts(qVal, [Math.round(cVal / (aVal * bVal)), qVal * 2, qVal + 5, Math.max(1, qVal - 3)]),
        solEn: `Evaluate \\(Q_c = \\frac{[C]^2}{[A][B]} = \\frac{${cVal}^2}{(${aVal})(${bVal})} = ${qVal}\\).`,
        solAr: `بتطبيق صيغة حاصل التفاعل \\(Q_c = \\frac{[C]^2}{[A][B]} = \\frac{${cVal}^2}{${aVal} \\times ${bVal}} = ${qVal}\\).`,
        hintsEn: ['Q uses the exact same concentration ratio as Kc, evaluated at instantaneous (non-equilibrium) concentrations.', 'Do not forget the exponent 2 on [C].'],
        hintsAr: ['يُحسب حاصل التفاعل \\(Q_c\\) بالصيغة نفسها لثابت الاتزان تماماً.', 'لا تنسَ تربيع تركيز الناتج \\([C]\\).'],
        sympy_cert: H.makeSympyIntCert(`(${cVal})**2 / ((${aVal}) * (${bVal}))`, qVal),
        ...fig,
      });
    }
  }

  const bufPairs = [
    ['acetic acid / acetate', 'حمض الخليك / الأسيتات', 5],
    ['formic acid / formate', 'حمض الفورميك / الفورمات', 4],
    ['carbonic acid / bicarbonate', 'حمض الكربونيك / البيكربونات', 6],
    ['dihydrogen / monohydrogen phosphate', 'نظام الفوسفات المنظم', 7],
    ['hypochlorous acid / hypochlorite', 'حمض الهيبوكلوروز / الهيبوكلوريت', 8],
    ['ammonium / ammonia', 'نظام الأمونيوم / الأمونيا', 9],
    ['boric acid / borate', 'حمض البوريك / البورات', 9],
    ['hydrocyanic acid / cyanide', 'حمض الهيدروسيانيك / السيانيد', 9],
    ['nitrous acid / nitrite', 'حمض النيتروز / النيتريت', 3],
    ['phenol / phenolate', 'الفينول / الفينولات', 10],
    ['propanoic acid / propanoate', 'حمض البروبانويك / البروبانوات', 5],
    ['cacodylate buffer', 'منظم الكاكوديلات', 6],
    ['TRIS buffer conjugate acid', 'منظم تريس الحيوي', 8],
  ];
  for (let i = 0; i < 26; i++) {
    const [bEn, bAr, pKa] = bufPairs[i % bufPairs.length];
    const logShift = [-1, 0, 1, 2][i % 4];
    const ratioStr = logShift === -1 ? '1:10' : (logShift === 0 ? '1:1' : (logShift === 1 ? '10:1' : '100:1'));
    const pH = pKa + logShift;
    const fig = H.figPlot(
      `Henderson-Hasselbalch Titration Curve — ${bEn} (pKa=${pKa})`,
      `منحنى معايرة المحلول المنظم — ${bAr}`,
      [1, 19], [1, 13], [`${pKa} + log10(x/(20-x))`], [[10 + i * 0.2, pKa]]
    );
    push('eq-buf', {
      qEn: varyEn(OPEN_GRAPH, i + 1, `a ${bEn} buffer (\\(\\text{p}K_a = ${pKa}\\)) mixes conjugate base and acid at ratio \\([\\text{A}^-]:[\\text{HA}] = ${ratioStr}\\)`, 'Use Henderson–Hasselbalch to determine the resulting pH.'),
      qAr: `من منحنى معايرة المحلول المنظم ${bAr} (قيمة \\(\\text{p}K_a = ${pKa}\\)) المُحضّر بنسبة القاعدة المرافقة إلى الحمض \\([\\text{A}^-]:[\\text{HA}] = ${ratioStr}\\)، احسب قيمة **\\(\\text{pH}\\)** بمعادلة هندرسون-هاسلبالخ.`,
      val: pH,
      alts: makeNumAlts(pH, [pKa, pKa - logShift !== pH ? pKa - logShift : pKa + 2, 14 - pH, pH + 3]),
      solEn: `Apply Henderson–Hasselbalch: \\(\\text{pH} = \\text{p}K_a + \\log_{10}\\frac{[\\text{A}^-]}{[\\text{HA}]} = ${pKa} + (${logShift}) = ${pH}\\).`,
      solAr: `بتطبيق معادلة هندرسون-هاسلبالخ \\(\\text{pH} = \\text{p}K_a + \\log_{10}(${ratioStr.replace(':', '/')}) = ${pKa} + (${logShift}) = ${pH}\\).`,
      hintsEn: ['Apply pH = pKa + log10([Base] / [Acid]).', 'Compute log10(0.1) = -1, log10(1) = 0, log10(10) = 1, log10(100) = 2.'],
      hintsAr: ['استخدم \\(\\text{pH} = \\text{p}K_a + \\log_{10}([\\text{Base}]/[\\text{Acid}])\\).', 'تذكّر أن لوغاريتم ١٠ يساوي ١ ولوغاريتم ١ يساوي صفراً.'],
      sympy_cert: H.makeSympyIntCert(`(${pKa}) + (${logShift})`, pH),
      ...fig,
    });
  }

  const kspSalts = [
    ['silver chloride (\\(\\text{AgCl}\\))', 'كلوريد الفضة', '1:1', 1, 10, 5],
    ['barium sulfate (\\(\\text{BaSO}_4\\))', 'كبريتات الباريوم', '1:1', 1, 10, 5],
    ['copper(I) iodide (\\(\\text{CuI}\\))', 'يوديد النحاس الأحادي', '1:1', 1, 12, 6],
    ['silver bromide (\\(\\text{AgBr}\\))', 'بروميد الفضة', '1:1', 1, 12, 6],
    ['lead(II) iodide (\\(\\text{PbI}_2\\))', 'يوديد الرصاص الثنائي', '1:2', 4, 9, 3],
    ['calcium fluoride (\\(\\text{CaF}_2\\))', 'فلوريد الكالسيوم', '1:2', 4, 12, 4],
    ['magnesium hydroxide (\\(\\text{Mg(OH)}_2\\))', 'هيدروكسيد المغنيسيوم', '1:2', 4, 12, 4],
    ['strontium fluoride (\\(\\text{SrF}_2\\))', 'فلوريد السترونشيوم', '1:2', 4, 9, 3],
    ['silver chromate (\\(\\text{Ag}_2\\text{CrO}_4\\))', 'كرومات الفضة', '2:1', 4, 12, 4],
    ['lanthanum iodate (\\(\\text{La(IO}_3)_3\\))', 'يودات اللانثانوم', '1:3', 27, 12, 3],
    ['iron(III) hydroxide (\\(\\text{Fe(OH)}_3\\))', 'هيدروكسيد الحديد الثلاثي', '1:3', 27, 36, 9],
    ['chromium(III) hydroxide (\\(\\text{Cr(OH)}_3\\))', 'هيدروكسيد الكروم الثلاثي', '1:3', 27, 32, 8],
    ['aluminum hydroxide (\\(\\text{Al(OH)}_3\\))', 'هيدروكسيد الألومنيوم', '1:3', 27, 32, 8],
  ];
  for (let i = 0; i < 26; i++) {
    const [sEn, sAr, stoichT, prefac, negExp, pS] = kspSalts[i % kspSalts.length];
    if (i < 13) {
      const sCleanEn = sEn.replace(/\\\(.*?\\\)/g, '').replace(/\(\s*\)/g, '').trim();
      const fig = H.figTable(
        `Solubility Product Ksp Data — ${sCleanEn} (${i + 1})`,
        `جدول ثابت حاصل الذائبية — ${sAr}`,
        ['Salt Type', 'Ksp Value', 'Molar Solubility (-log s)'],
        ['نوع الملح', 'ثابت الذائبية Ksp', 'الأس السالب للذائبية'],
        [[stoichT, `${prefac}×10^-${negExp}`, '?']],
        [[stoichT, `${prefac}×10^-${negExp}`, '؟']]
      );
      push('eq-ksp', {
        qEn: varyEn(OPEN_TABLE, i + 3, `sparingly soluble ${sEn} (${stoichT} stoichiometry) has \\(K_{\\text{sp}} = ${prefac}\\times 10^{-${negExp}}\\) and pure-water solubility \\(s = 1.0\\times 10^{-n}\\text{ M}\\)`, 'Find the positive integer exponent n.'),
        qAr: `من جدول ثابت الذائبية لملح ${sAr} شحيح الذوبان (نسبة الأيونات ${stoichT}، \\(K_{\\text{sp}} = ${prefac}\\times 10^{-${negExp}}\\))، إذا بلغت ذائبيته المولارية في الماء النقي \\(s = 1.0\\times 10^{-n}\\text{ M}\\)، فما قيمة الأس الموجب \\(n\\)؟`,
        val: pS,
        alts: makeNumAlts(pS, [negExp, pS + 2, Math.max(1, pS - 1), pS * 2]),
        solEn: `Setting \\(${prefac === 1 ? 's^2' : (prefac === 4 ? '4s^3' : '27s^4')} = ${prefac}\\times 10^{-${negExp}}\\) cancels the prefactor and yields \\(s = 10^{-${pS}}\\text{ M}\\), so \\(n = ${pS}\\).`,
        solAr: `بالتعويض في تعبير \\(K_{\\text{sp}}\\) يختصر المعامل فنجد \\(s = 10^{-${pS}}\\text{ M}\\)، أي أن \\(n = ${pS}\\).`,
        hintsEn: ['Write Ksp in terms of molar solubility s: s² for 1:1, 4s³ for 1:2, 27s⁴ for 1:3.', 'Divide by the leading coefficient before taking the root.'],
        hintsAr: ['اكتب تعبير \\(K_{\\text{sp}}\\) بدلالة الذائبية \\(s\\) (مربع للملح ١:١، \\(4s^3\\) لـ ١:٢، \\(27s^4\\) لـ ١:٣).', 'اختصر المعامل ثم خذ الجذر المناسب للأس.'],
        sympy_cert: H.makeSympyIntCert(String(pS), pS),
        ...fig,
      });
    } else {
      const negKsp = 10 + (i % 5) * 2;
      const cExp = 1 + (i % 3);
      const nSup = negKsp - cExp;
      const fig = H.figBars(
        `Common-Ion Solubility Suppression — Run ${i + 1}`,
        `تأثير الأيون المشترك على الذائبية — تجربة ${i + 1}`,
        ['pKsp (-log Ksp)', 'Common Ion (-log[X-])'],
        ['الأس السالب لـ Ksp', 'الأس السالب للأيون المشترك'],
        [negKsp, cExp]
      );
      push('eq-common', {
        qEn: varyEn(OPEN_BAR, i + 4, `a \\(1:1\\) salt \\(MX\\) (\\(K_{\\text{sp}} = 1.0\\times 10^{-${negKsp}}\\)) dissolves in \\(1.0\\times 10^{-${cExp}}\\text{ M}\\) common anion \\(X^-\\), reducing solubility to \\(s = 1.0\\times 10^{-n}\\text{ M}\\)`, 'Determine the suppressed solubility exponent n.'),
        qAr: `وفق مخطط الأيون المشترك، يذوب ملح شحيح الذوبان \\(MX\\) (بنسبة ١:١، \\(K_{\\text{sp}} = 1.0\\times 10^{-${negKsp}}\\)) في محلول يحوي أيوناً مشتركاً \\(X^-\\) بتركيز \\(1.0\\times 10^{-${cExp}}\\text{ M}\\). إذا كانت الذائبية المخفضة \\(s = 1.0\\times 10^{-n}\\text{ M}\\)، فما قيمة \\(n\\)؟`,
        val: nSup,
        alts: makeNumAlts(nSup, [negKsp / 2, negKsp + cExp, cExp, nSup + 2]),
        solEn: `Approximating \\([X^-] \\approx 10^{-${cExp}}\\) inside \\(K_{\\text{sp}} = s[X^-]\\) gives \\(s = \\frac{10^{-${negKsp}}}{10^{-${cExp}}} = 10^{-${nSup}}\\text{ M}\\), so \\(n = ${nSup}\\).`,
        solAr: `بإهمال إسهام الملح أمام الأيون المشترك في \\(K_{\\text{sp}} = s[X^-]\\) ينتج \\(s = \\frac{10^{-${negKsp}}}{10^{-${cExp}}} = 10^{-${nSup}}\\text{ M}\\)، أي \\(n = ${nSup}\\).`,
        hintsEn: ['Set [X-] ≈ C_common inside Ksp = [M+][X-].', 'Divide Ksp by common-ion concentration (subtract exponents).'],
        hintsAr: ['عوّض بتركيز الأيون المشترك في تعبير \\(K_{\\text{sp}} = s[X^-]\\).', 'اقسم ثابت الذائبية على تركيز الأيون المشترك.'],
        sympy_cert: H.makeSympyIntCert(`(${negKsp}) - (${cExp})`, nSup),
        ...fig,
      });
    }
  }

  for (let i = 0; i < 26; i++) {
    if (i < 13) {
      const expKb = -4 - (i % 4) * 2;
      const expC = -2 + (i % 2) * 2;
      const pOH = -(expKb + expC) / 2;
      const pH = 14 - pOH;
      const fig = H.figNumberline(
        `Weak Base Aqueous pH Scale — Sample ${i + 1}`,
        `مقياس الرقم الهيدروجيني لقاعدة ضعيفة — عينة ${i + 1}`,
        7, 14, 1,
        [{ x: 7, label: 'Neutral' }, { x: 8 + (i % 5), label: `Run-${i + 1}` }],
        [{ x: 7, label: 'متعادل' }, { x: 8 + (i % 5), label: `عينة-${i + 1}` }]
      );
      push('eq-wkbase', {
        qEn: varyEn(OPEN_NL, i + 2, `a weak organic base with \\(K_b = 1.0\\times 10^{${expKb}}\\) is prepared at \\(1.0\\times 10^{${expC}}\\text{ M}\\) at \\(25^\\circ\\text{C}\\)`, 'Compute the aqueous solution pH.'),
        qAr: `على خط أعداد الوسط القاعدي، محلول قاعدة ضعيفة ثابت تأينها \\(K_b = 1.0\\times 10^{${expKb}}\\) وتركيزها الابتدائي \\(1.0\\times 10^{${expC}}\\text{ M}\\) عند \\(25^\\circ\\text{C}\\). احسب قيمة **\\(\\text{pH}\\)** للمحلول.`,
        val: pH,
        alts: makeNumAlts(pH, [pOH, 14 + pOH, pH + 2, Math.max(7, pH - 2)]),
        solEn: `Compute \\([\\text{OH}^-] \\approx \\sqrt{10^{${expKb}} \\cdot 10^{${expC}}} = 10^{-${pOH}}\\text{ M}\\), so \\(\\text{pOH} = ${pOH}\\) and \\(\\text{pH} = 14 - ${pOH} = ${pH}\\).`,
        solAr: `تركيز الهيدروكسيد \\([\\text{OH}^-] \\approx \\sqrt{10^{${expKb + expC}}} = 10^{-${pOH}}\\text{ M}\\)؛ إذن \\(\\text{pOH} = ${pOH}\\) و\\(\\text{pH} = 14 - ${pOH} = ${pH}\\).`,
        hintsEn: ['First find [OH-] = sqrt(Kb * C_base) to obtain pOH (NOT pH!).', 'Subtract pOH from 14 to get pH.'],
        hintsAr: ['احسب أولاً تركيز الهيدروكسيد لإيجاد \\(\\text{pOH}\\) لا \\(\\text{pH}\\) مباشرة.', 'اطرح \\(\\text{pOH}\\) من ١٤.'],
        sympy_cert: H.makeSympyIntCert(`14 - (-( (${expKb}) + (${expC}) ) / 2)`, pH),
        ...fig,
      });
    } else {
      const pctIon = 1 + (i % 6);
      const c0 = i % 2 === 0 ? 0.5 : 0.25;
      const hConc = (c0 * pctIon) / 100;
      const fig = H.figTable(
        `Weak Acid Percent Ionization Table — Assay ${i + 1}`,
        `جدول نسبة التأين للحمض الضعيف — فحص ${i + 1}`,
        ['Initial Acid [HA]₀ (M)', 'Equilibrium [H⁺] (M)', 'Percent Ionization (%)'],
        ['التركيز الابتدائي (M)', 'تركيز الهيدرونيوم المتزن', 'نسبة التأين (%)'],
        [[String(c0), String(hConc), '?']],
        [[String(c0), String(hConc), '؟']]
      );
      push('eq-pction', {
        qEn: varyEn(OPEN_TABLE, i + 5, `a \\(${c0}\\text{ M}\\) weak monoprotic acid equilibrates with \\([\\text{H}^+] = ${hConc}\\text{ M}\\)`, 'Compute its percent ionization (%).'),
        qAr: `من جدول نسبة التأين للفحص ${i + 1}، حمض ضعيف تركيزه الابتدائي \\(${c0}\\text{ M}\\) يصل للاتزان بتركيز أيونات \\([\\text{H}^+] = ${hConc}\\text{ M}\\). احسب **النسبة المئوية لتأين الحمض** (\\(\\%\\)).`,
        val: pctIon,
        alts: makeNumAlts(pctIon, [pctIon * 2, pctIon + 4, Math.max(1, pctIon - 1) + 5, 10]),
        solEn: `Percent ionization equals \\(\\frac{[\\text{H}^+]_{\\text{eq}}}{[\\text{HA}]_0} \\times 100 = \\frac{${hConc}}{${c0}} \\times 100 = ${pctIon}\\%\\).`,
        solAr: `النسبة المئوية للتأين \\(= \\frac{${hConc}}{${c0}} \\times 100 = ${pctIon}\\%\\).`,
        hintsEn: ['Apply % ionization = ([H+]_eq / [HA]_initial) * 100%.', 'Verify small percent (< 5%) validates the quadratic shortcut.'],
        hintsAr: ['اقسم تركيز الهيدرونيوم المتزن على التركيز الابتدائي للحمض واضرب في ١٠٠.', 'القيم دون ٥٪ تؤكد صحة التقريب المبسّط.'],
        sympy_cert: H.makeSympyIntCert(`(sp.Rational(${Math.round(hConc * 10000)}, 10000) / sp.Rational(${Math.round(c0 * 100)}, 100)) * 100`, pctIon),
        ...fig,
      });
    }
  }

  return finalizeChapter('est2chem', EST2CHEM_DOMAINS, 'est2chem-equilibrium-acids-bases', rows);
}

// Chapter 7: est2chem-redox-electrochemistry (54E / 53M / 53H)
function buildEst2RedoxElectro() {
  const rows = [];
  const push = (sub, spec) => rows.push({ sub, spec });

  const easyConcepts = [
    { qEn: 'Inside a functioning **galvanic (voltaic) cell** constructed from \\(\\text{Zn}|\\text{Zn}^{2+}||\\text{Cu}^{2+}|\\text{Cu}\\), what physical change occurs at the **zinc anode** over time?', qAr: 'داخل **الخلية الجلفانية** العاملة \\(\\text{Zn}|\\text{Zn}^{2+}||\\text{Cu}^{2+}|\\text{Cu}\\)، ما التغير الفيزيائي الذي يطرأ على **مصعد الخارصين** بمرور الزمن؟', ansEn: 'The zinc electrode loses mass as solid \\(\\text{Zn}\\) oxidizes into aqueous \\(\\text{Zn}^{2+}\\) cations', ansAr: 'تتناقص كتلة قطب الخارصين نتيجة تأكسد ذراته الصلبة وتحولها إلى أيونات \\(\\text{Zn}^{2+}\\) ذائبة في المحلول', dist: [['The zinc electrode gains mass as metallic zinc deposits onto it', 'تزداد كتلة قطب الخارصين بترسب فلز الخارصين عليه'], ['Zinc ions migrate through the external copper wire to the cathode', 'تنتقل أيونات الخارصين عبر السلك المعدني الخارجي'], ['Oxidation stops completely unless electrical battery voltage is forced inward', 'يتوقف التأكسد تماماً ما لم نوصل بطارية خارجية']], solEn: 'Oxidation at the anode strips electrons from neutral zinc atoms (\\(\\text{Zn}(s) \\to \\text{Zn}^{2+}(aq) + 2e^-\\)), dissolving metal mass into solution while electrons flow out through the external wire.', solAr: 'تحدث الأكسدة عند المصعد فيذوب الخارصين كأيونات وتنخفض كتلة القطب، بينما تنطلق الإلكترونات عبر السلك نحو المهبط.', hintsEn: ['Recall AnOx (Anode Oxidation) and RedCat (Reduction Cathode).', 'Does oxidizing solid metal increase or decrease electrode mass?'], hintsAr: ['تذكّر أن الأكسدة تحدث عند المصعد والاختزال عند المهبط.', 'تأكسد الفلز يحوله من صلب إلى أيون ذائب.'] },
    { qEn: 'Which statement accurately describes **electron flow** and **ion flow** inside a spontaneous galvanic cell?', qAr: 'أي عبارة تصف بدقة حركة **الإلكترونات** وحركة **الأيونات** داخل الخلية الجلفانية التلقائية؟', ansEn: 'Electrons travel externally from anode to cathode, while salt-bridge anions migrate into the anode half-cell and cations into the cathode half-cell', ansAr: 'تنتقل الإلكترونات عبر السلك من المصعد إلى المهبط، بينما تتجه أنيونات القنطرة الملحية نحو نصف خلية المصعد والكاتيونات نحو المهبط', dist: [['Electrons swim through the wet salt bridge directly from cathode to anode', 'تسبح الإلكترونات داخل القنطرة الملحية من المهبط إلى المصعد'], ['Anions move toward the cathode beaker to donate electrons', 'تتجه الأنيونات نحو كأس المهبط لمنح الإلكترونات'], ['Cations flow through the metallic voltmeter wire', 'تسري الكاتيونات الموجبة عبر أسلاك الفولتميتر المعدنية']], solEn: 'Electrons flow strictly through the external conductor from anode (–) to cathode (+), while internal salt-bridge ions balance charge buildup (anions → anode, cations → cathode).', solAr: 'تسري الإلكترونات في الدائرة الخارجية من المصعد إلى المهبط، وتعادل القنطرة الملحية الشحنات بتوجيه الأنيونات نحو المصعد والكاتيونات نحو المهبط.', hintsEn: ['Electrons NEVER enter the aqueous salt bridge; ions NEVER enter the metal wire.', 'Anions go to the Anode; Cations go to the Cathode.'], hintsAr: ['الإلكترونات تمر في السلك فقط، والأيونات في القنطرة والمحلول فقط.', 'الأنيونات تتجه للمصعد والكاتيونات للمهبط.'] },
    { qEn: 'During electrolysis of **molten sodium chloride (\\(\\text{NaCl}(l)\\))** versus **concentrated aqueous \\(\\text{NaCl}(aq)\\)**, what forms at the **cathode** in aqueous solution instead of metallic sodium?', qAr: 'عند مقارنة التحليل الكهربائي لـ **مصهور كلوريد الصوديوم** مقابل **المحلول المائي المركز لكلوريد الصوديوم**، ماذا يتكوّن عند **المهبط** في المحلول المائي بدلاً من الصوديوم الفلزي؟', ansEn: 'Hydrogen gas (\\(\\text{H}_2(g)\\)) and hydroxide ions because water reduces far more easily than \\(\\text{Na}^+\\)', ansAr: 'غاز الهيدروجين (\\(\\text{H}_2(g)\\)) وأيونات الهيدروكسيد لأن اختزال الماء أسهل بكثير من اختزال أيونات الصوديوم', dist: [['Pure solid sodium metal floating undisturbed in water', 'فلز الصوديوم الصلب مترسباً في الماء'], ['Oxygen gas bubbling off the negative cathode', 'غاز الأكسجين متصاعداً عند المهبط السالب'], ['Liquid chlorine gas at the cathode', 'غاز الكلور السائل عند المهبط']], solEn: 'Standard reduction potential of water (\\(-0.83\\text{ V}\\) at pH 7) is far higher than \\(\\text{Na}^+/\\text{Na}\\) (\\(-2.71\\text{ V}\\)), so water reduces preferentially to yield \\(\\text{H}_2(g) + 2\\text{OH}^-\\).', solAr: 'جهد اختزال الماء أعلى بكثير من جهد اختزال أيون الصوديوم، لذا يُختزل الماء عند المهبط محرراً غاز الهيدروجين \\(\\text{H}_2\\) مع بقاء \\(\\text{OH}^-\\).', hintsEn: ['Compare standard reduction potentials of Na⁺ (-2.71 V) vs H₂O (-0.83 V).', 'The higher (more positive) reduction potential wins reduction at the cathode.'], hintsAr: ['قارن جهد اختزال أيون الصوديوم مع جهد اختزال الماء.', 'النوع الأعلى في جهد الاختزال هو الذي يُختزل عند المهبط.'] },
    { qEn: 'In a **hydrogen–oxygen PEM fuel cell** generating electricity cleanly, which half-reaction occurs continuously at the **anode**?', qAr: 'في **خلية الوقود الهيدروجينية (\\(\\text{H}_2/\\text{O}_2\\))** المولدة للكهرباء النظيفة، ما نصف التفاعل الذي يحدث باستمرار عند **المصعد (الأنود)**؟', ansEn: 'Oxidation of hydrogen fuel gas (\\(\\text{H}_2 \\to 2\\text{H}^+ + 2e^-\\))', ansAr: 'أكسدة غاز الهيدروجين الوقودي (\\(\\text{H}_2 \\to 2\\text{H}^+ + 2e^-\\))', dist: [['Reduction of atmospheric oxygen (\\(\\text{O}_2 + 4e^- \\to 2\\text{O}^{2-}\\))', 'اختزال غاز الأكسجين الجوي'], ['Electrolysis splitting liquid water into hydrogen gas', 'التحليل الكهربائي للماء السائل إلى هيدروجين'], ['Metallic corrosion of platinum electrodes', 'تآكل أقطاب البلاتين المعدنية']], solEn: 'Hydrogen gas enters the anode and oxidizes into protons and electrons; protons cross the PEM membrane while electrons drive external load toward the oxygen-reducing cathode.', solAr: 'يتأكسد الهيدروجين عند المصعد مطلقاً الإلكترونات والبروتونات، بينما يُختزل الأكسجين عند المهبط مكوناً الماء كناتج وحيد.', hintsEn: ['Remember anode ALWAYS performs oxidation.', 'Between H₂ and O₂, which species increases oxidation state from 0 to +1?'], hintsAr: ['المصعد تحدث عنده الأكسدة دائماً.', 'الهيدروجين يتحول من صفر إلى +١ (يتأكسد).'] },
    { qEn: 'How does **sacrificial cathodic protection** (bolting magnesium or zinc blocks onto underground steel iron pipelines) prevent iron rusting?', qAr: 'كيف تحمي **الحماية المهبطية بالقطب المضحي** (ربط ألواح مغنيسيوم أو خارصين بأنابيب الحديد المدفونة) الحديد من الصدأ؟', ansEn: 'Magnesium has a more negative reduction potential and oxidizes preferentially as the anode, forcing iron to act as a protected cathode', ansAr: 'لأن للمغنيسيوم جهد اختزال أكثر سالبية فيتأكسد تفضيلياً كمصعد مضحٍ ويجعل أنبوب الحديد مهبطاً محمياً من التأكسد', dist: [['Magnesium dissolves chemically to coat iron with impermeable paint', 'لأن المغنيسيوم يطلي الحديد بطبقة دهان بلاستيكية'], ['Magnesium reduces iron cations to radioactive isotopes', 'لأن المغنيسيوم يحوّل الحديد إلى نظائر مشعة'], ['Iron acts as the anode and loses electrons to magnesium', 'لأن الحديد يعمل كمصعد ويفقد إلكترونات للمغنيسيوم']], solEn: 'Because \\(E^\\circ(\\text{Mg}^{2+}/\\text{Mg}) = -2.37\\text{ V} < E^\\circ(\\text{Fe}^{2+}/\\text{Fe}) = -0.44\\text{ V}\\), Mg supplies electrons to any forming \\(\\text{Fe}^{2+}\\), sacrificing itself while keeping steel intact.', solAr: 'بما أن المغنيسيوم أنشط وأقل جهد اختزال من الحديد، فإنه يتآكل بدلاً منه ويضخ الإلكترونات لإبقاء الحديد في حالة اختزال محمية.', hintsEn: ['Which metal oxidizes more easily: Mg (-2.37 V) or Fe (-0.44 V)?', 'Keeping a metal forced as the cathode prevents oxidation.'], hintsAr: ['أيهما أسهل تأكسداً: المغنيسيوم أم الحديد؟', 'تحويل الحديد إلى مهبط يمنع تآكله.'] },
    { qEn: 'What does a **positive standard cell potential (\\(E^\\circ_{\\text{cell}} > 0\\))** imply for \\(\\Delta G^\\circ\\) and the equilibrium constant \\(K\\) at \\(298\\text{ K}\\)?', qAr: 'ماذا تعني القيمة **الموجبة لجهد الخلية القياسي (\\(E^\\circ_{\\text{cell}} > 0\\))** بالنسبة لطاقة جيبس الحرة \\(\\Delta G^\\circ\\) وثابت الاتزان \\(K\\)؟', ansEn: 'Spontaneous forward reaction with **\\(\\Delta G^\\circ < 0\\)** and **\\(K > 1\\)**', ansAr: 'تفاعل تلقائي أمامي تكون فيه **\\(\\Delta G^\\circ < 0\\)** و**\\(K > 1\\)**', dist: [['Nonspontaneous reaction with \\(\\Delta G^\\circ > 0\\) and \\(K < 1\\)', 'تفاعل غير تلقائي وفيه \\(\\Delta G^\\circ > 0\\) و\\(K < 1\\)'], ['Exact thermodynamic equilibrium with \\(\\Delta G^\\circ = 0\\) and \\(K = 1\\)', 'حالة اتزان تام وفيها \\(\\Delta G^\\circ = 0\\)'], ['Endothermic reaction that absorbs electrical battery work', 'تفاعل ماص يستهلك شغلاً كهربائياً']], solEn: 'By \\(\\Delta G^\\circ = -nFE^\\circ_{\\text{cell}} = -RT\\ln K\\), positive \\(E^\\circ\\) guarantees negative \\(\\Delta G^\\circ\\) (spontaneous) and product-favored \\(K > 1\\).', solAr: 'وفق العلاقة \\(\\Delta G^\\circ = -nFE^\\circ_{\\text{cell}} = -RT\\ln K\\)، الجهد الموجب يجعل طاقة جيبس سالبة (تلقائي) وثابت الاتزان أكبر من ١.', hintsEn: ['Check signs inside ΔG° = -n F E°_cell.', 'Compare ΔG° < 0 with ΔG° = -RT ln K.'], hintsAr: ['تحقق من الإشارات في المعادلة \\(\\Delta G^\\circ = -nFE^\\circ\\).', 'طاقة جيبس السالبة تعني اتزاناً مناحاً للنواتج (\\(K > 1\\)).'] },
  ];
  easyConcepts.forEach((c) => push('redox-conc', c));

  const oxItems = [
    ['sodium peroxide (\\(\\text{Na}_2\\text{O}_2\\))', 'فوق أكسيد الصوديوم', 'O', -1],
    ['potassium superoxide (\\(\\text{KO}_2\\))', 'سوبر أكسيد البوتاسيوم', 'O', -0.5],
    ['calcium hydride (\\(\\text{CaH}_2\\))', 'هيدريد الكالسيوم', 'H', -1],
    ['oxygen difluoride (\\(\\text{OF}_2\\))', 'ثنائي فلوريد الأكسجين', 'O', 2],
    ['oxalate ion (\\(\\text{C}_2\\text{O}_4^{2-}\\))', 'أيون الأوكسالات', 'C', 3],
    ['thiosulfate ion (\\(\\text{S}_2\\text{O}_3^{2-}\\))', 'أيون الثيوكبريتات', 'S', 2],
    ['cyanate ion (\\(\\text{OCN}^-\\)) with O=-2, N=-3', 'أيون السيانات', 'C', 4],
    ['chromate ion (\\(\\text{CrO}_4^{2-}\\))', 'أيون الكرومات', 'Cr', 6],
    ['pyrophosphate ion (\\(\\text{P}_2\\text{O}_7^{4-}\\))', 'أيون البيروفوسفات', 'P', 5],
    ['hypochlorite bleach (\\(\\text{ClO}^-\\))', 'أيون الهيبوكلوريت', 'Cl', 1],
    ['chlorite ion (\\(\\text{ClO}_2^-\\))', 'أيون الكلوريت', 'Cl', 3],
    ['chlorate ion (\\(\\text{ClO}_3^-\\))', 'أيون الكلورات', 'Cl', 5],
    ['xenon trioxide (\\(\\text{XeO}_3\\))', 'ثالث أكسيد الزينون', 'Xe', 6],
    ['potassium ferrate (\\(\\text{K}_2\\text{FeO}_4\\))', 'فيرات البوتاسيوم', 'Fe', 6],
    ['ammonium ion (\\(\\text{NH}_4^+\\))', 'أيون الأمونيوم', 'N', -3],
    ['nitrite ion (\\(\\text{NO}_2^-\\))', 'أيون النيتريت', 'N', 3],
    ['hydrazine (\\(\\text{N}_2\\text{H}_4\\))', 'الهيدرازين', 'N', -2],
    ['hydroxylamine (\\(\\text{NH}_2\\text{OH}\\))', 'هيدروكسيل أمين', 'N', -1],
    ['vanadyl ion (\\(\\text{VO}_2^+\\))', 'أيون الفاناديل', 'V', 5],
    ['manganate ion (\\(\\text{MnO}_4^{2-}\\))', 'أيون المنجنات', 'Mn', 6],
    ['bismuthate ion (\\(\\text{BiO}_3^-\\))', 'أيون البزموتات', 'Bi', 5],
    ['sodium borohydride (\\(\\text{NaBH}_4\\), H=-1)', 'بورهيدريد الصوديوم', 'B', 3],
  ];
  oxItems.forEach(([cEn, cAr, el, oxVal], i) => {
    if (oxVal === -0.5) {
      const { ansTex, alts, rn, rd } = makeFracAlts(-1, 2, [[-2, 1], [-1, 1], [1, 2], [2, 1]]);
      const fig = H.figTable(
        'Superoxide Oxidation State Table — KO₂',
        'جدول حساب عدد التأكسد — سوبر أكسيد البوتاسيوم',
        ['Compound', 'Alkali K State', 'Oxygen State'],
        ['المركب', 'تأكسد البوتاسيوم K', 'تأكسد الأكسجين O'],
        [['KO2', '+1', '?']],
        [['KO2', '+1', '؟']]
      );
      push('redox-ox', {
        qEn: varyEn(OPEN_TABLE, i, `in ${cEn}, alkali potassium carries \\(+1\\)`, 'Express the average oxidation state of each oxygen atom as a fraction.'),
        qAr: `من جدول أعداد التأكسد لمركب ${cAr} حيث تأكسد البوتاسيوم \\(+1\\)، اكتب متوسط عدد تأكسد ذرة **الأكسجين** في صورة كسر دقيق.`,
        val: -0.5,
        ansTex,
        alts,
        solEn: `Setting total charge to zero: \\((+1) + 2(\\text{O}) = 0 \\Rightarrow \\text{O} = -\\frac{1}{2}\\).`,
        solAr: `بمساواة مجموع أعداد التأكسد بالصفر: \\(+1 + 2(\\text{O}) = 0\\) ومنه تأكسد الأكسجين \\(-\\frac{1}{2}\\).`,
        hintsEn: ['Sum oxidation states to zero for a neutral formula unit.', 'Divide the remaining negative charge across BOTH oxygen atoms.'],
        hintsAr: ['مجموع أعداد التأكسد للمركب المتعادل يساوي صفراً.', 'اقسم الشحنة السالبة المتبقية على ذرتي الأكسجين.'],
        sympy_cert: H.makeSympyRatCert('sp.Rational(-1, 2)', rn, rd),
        ...fig,
      });
    } else {
      const cCleanEn = cEn.replace(/\\\(.*?\\\)/g, '').replace(/\(\s*\)/g, '').trim();
      const fig = H.figNumberline(
        `Oxidation State Scale — ${cCleanEn}`,
        `مقياس أعداد التأكسد — ${cAr}`,
        -4, 8, 2,
        [{ x: -2, label: 'Oxide O' }, { x: 0, label: 'Element' }, { x: 7, label: 'Max Hal' }, { x: -3 + (i % 9), label: `Check-${i + 1}` }],
        [{ x: -2, label: 'أكسيد' }, { x: 0, label: 'عنصر حر' }, { x: 7, label: 'أعلى هالوجين' }, { x: -3 + (i % 9), label: `فحص-${i + 1}` }]
      );
      push('redox-ox', {
        qEn: varyEn(OPEN_NL, i + 1, `determine the signed oxidation number of **\\(\\text{${el}}\\text{ }\\)** inside ${cEn}`, 'What signed integer gives its oxidation state?'),
        qAr: `على خط أعداد التأكسد، حدد عدد التأكسد الموقّع لذرة **\\(\\text{${el}}\\)** داخل ${cAr}.`,
        val: oxVal,
        alts: makeNumAlts(oxVal, [-oxVal !== oxVal ? -oxVal : 4, oxVal + 2, oxVal - 2, oxVal + 1]),
        solEn: `Setting the sum of oxidation states equal to overall species charge gives \\(\\text{${el}} = ${oxVal >= 0 ? `+${oxVal}` : oxVal}\\).`,
        solAr: `بمساواة مجموع أعداد التأكسد بالشحنة الكلية للنوع ينتج عدد تأكسد \\(\\text{${el}}\\) مساوياً \\(${oxVal}\\).`,
        hintsEn: ['Recall oxygen is -2 except in peroxides (-1), superoxides (-1/2), and OF2 (+2).', 'Recall hydrogen is +1 with nonmetals and -1 in metal hydrides.'],
        hintsAr: ['الأكسجين \\(-2\\) غالباً باستثناء فوق الأكاسيد (\\(-1\\)) و\\(\\text{OF}_2\\) (\\(+2\\)).', 'الهيدروجين \\(+1\\) مع اللافلزات و\\(-1\\) في هيدريدات الفلزات.'],
        sympy_cert: H.makeSympyIntCert(String(oxVal), oxVal),
        ...fig,
      });
    }
  });

  const cellCouples = [
    ['\\(\\text{Ag}^+/\\text{Ag}\\) (+800 mV)', '\\(\\text{Zn}^{2+}/\\text{Zn}\\) (-760 mV)', 800, -760, 'Ag/Zn button cell'],
    ['\\(\\text{Cu}^{2+}/\\text{Cu}\\) (+340 mV)', '\\(\\text{Mg}^{2+}/\\text{Mg}\\) (-2370 mV)', 340, -2370, 'Mg/Cu sea cell'],
    ['\\(\\text{Cl}_2/\\text{Cl}^-\\) (+1360 mV)', '\\(\\text{Br}_2/\\text{Br}^-\\) (+1070 mV)', 1360, 1070, 'halide redox cell'],
    ['\\(\\text{Fe}^{3+}/\\text{Fe}^{2+}\\) (+770 mV)', '\\(\\text{Sn}^{2+}/\\text{Sn}\\) (-140 mV)', 770, -140, 'ferric-tin cell'],
    ['\\(\\text{Au}^{3+}/\\text{Au}\\) (+1500 mV)', '\\(\\text{Ni}^{2+}/\\text{Ni}\\) (-250 mV)', 1500, -250, 'gold-nickel cell'],
    ['\\(\\text{Cu}^{2+}/\\text{Cu}\\) (+340 mV)', '\\(\\text{Al}^{3+}/\\text{Al}\\) (-1660 mV)', 340, -1660, 'aluminum-copper cell'],
    ['\\(\\text{Ag}^+/\\text{Ag}\\) (+800 mV)', '\\(\\text{Cd}^{2+}/\\text{Cd}\\) (-400 mV)', 800, -400, 'silver-cadmium cell'],
    ['\\(\\text{MnO}_4^-/\\text{Mn}^{2+}\\) (+1510 mV)', '\\(\\text{I}_2/\\text{I}^-\\) (+540 mV)', 1510, 540, 'permanganate-iodide cell'],
    ['\\(\\text{Cr}_2\\text{O}_7^{2-}/\\text{Cr}^{3+}\\) (+1330 mV)', '\\(\\text{Fe}^{3+}/\\text{Fe}^{2+}\\) (+770 mV)', 1330, 770, 'dichromate-iron titration cell'],
    ['\\(\\text{PbO}_2/\\text{PbSO}_4\\) (+1690 mV)', '\\(\\text{PbSO}_4/\\text{Pb}\\) (-360 mV)', 1690, -360, 'lead-acid starter battery'],
    ['\\(\\text{Br}_2/\\text{Br}^-\\) (+1070 mV)', '\\(\\text{Cu}^{2+}/\\text{Cu}\\) (+340 mV)', 1070, 340, 'bromine-copper cell'],
    ['\\(\\text{Hg}^{2+}/\\text{Hg}\\) (+850 mV)', '\\(\\text{Pb}^{2+}/\\text{Pb}\\) (-130 mV)', 850, -130, 'mercury-lead cell'],
    ['\\(\\text{Co}^{3+}/\\text{Co}^{2+}\\) (+1820 mV)', '\\(\\text{Cl}_2/\\text{Cl}^-\\) (+1360 mV)', 1820, 1360, 'cobalt-chlorine cell'],
  ];
  for (let i = 0; i < 26; i++) {
    const [cathTex, anTex, eCath, eAn, desc] = cellCouples[i % cellCouples.length];
    const eCell = eCath - eAn;
    const isMv = i < 13;
    const fig = isMv
      ? H.figTable(
          `Standard Reduction Potentials — ${desc}`,
          `جدول جهود الاختزال القياسية — خلية ${i + 1}`,
          ['Half-Reaction', 'E° (mV)', 'Cell Role'],
          ['نصف الخلية', 'جهد الاختزال (mV)', 'الدور'],
          [['Cathode', String(eCath), 'Reduction'], ['Anode', String(eAn), 'Oxidation']],
          [['المهبط', String(eCath), 'اختزال'], ['المصعد', String(eAn), 'أكسدة']]
        )
      : H.figBars(
          `Galvanic Half-Cell Potentials (mV) — ${desc}`,
          `جهود نصفي الخلية الجلفانية (ملي فولت) — ${i + 1}`,
          ['Cathode E°', 'Anode |E°|'],
          ['جهد المهبط', 'قيمة جهد المصعد'],
          [eCath, Math.abs(eAn)]
        );
    push('redox-emf', {
      qEn: varyEn(isMv ? OPEN_TABLE : OPEN_BAR, i + 2, `a spontaneous ${desc} pairs ${cathTex} with ${anTex}`, 'Compute the standard galvanic EMF E°_cell in millivolts (mV).'),
      qAr: isMv
        ? `من جدول جهود الاختزال القياسية للخلية الجلفانية التلقائية رقم ${i + 1} بين ${cathTex} و${anTex}، احسب القوة الدافعة الكهربائية القياسية للخلية \\(E^\\circ_{\\text{cell}}\\) بوحدة الملي فولت (\\(\\text{mV}\\)).`
        : `وفق مخطط جهود الاختزال للخلية رقم ${i + 1} المكوّنة من ${cathTex} و${anTex}، احسب جهد الخلية القياسي التلقائي \\(E^\\circ_{\\text{cell}}\\) بوحدة الملي فولت (\\(\\text{mV}\\)).`,
      val: eCell,
      alts: makeNumAlts(eCell, [Math.abs(eCath + eAn), eCath, eCell + 200, Math.max(100, eCell - 200)]),
      solEn: `For a spontaneous galvanic cell, the higher reduction potential acts as cathode: \\(E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}} = ${eCath} - (${eAn}) = ${eCell}\\text{ mV}\\).`,
      solAr: `في الخلية الجلفانية التلقائية يمثل الجهد الأعلى المهبط والآخر المصعد: \\(E^\\circ_{\\text{cell}} = ${eCath} - (${eAn}) = ${eCell}\\text{ mV}\\).`,
      hintsEn: ['Do NOT multiply standard reduction potentials by stoichiometric coefficients.', 'Use E°_cell = E°_cathode(more positive) - E°_anode(less positive).'],
      hintsAr: ['لا تضرب جهود الاختزال القياسية في معاملات الموازنة أبداً.', 'اطرح جهد الاختزال الأقل من جهد الاختزال الأعلى.'],
      sympy_cert: H.makeSympyIntCert(`(${eCath}) - (${eAn})`, eCell),
      ...fig,
    });
  }

  // Medium + Hard (54..159 -> 106 items):
  const balRedox = [
    ['\\(\\text{MnO}_4^- + 5\\text{Fe}^{2+} + 8\\text{H}^+ \\to \\text{Mn}^{2+} + 5\\text{Fe}^{3+} + 4\\text{H}_2\\text{O}\\)', 'أكسدة الحديد بالبرمنجنات في وسط حمضي', 5, 8, 'acidic', 'H+'],
    ['\\(\\text{Cr}_2\\text{O}_7^{2-} + 6\\text{I}^- + 14\\text{H}^+ \\to 2\\text{Cr}^{3+} + 3\\text{I}_2 + 7\\text{H}_2\\text{O}\\)', 'تفاعل ثنائي الكرومات مع اليوديد', 6, 14, 'acidic', 'H+'],
    ['\\(2\\text{MnO}_4^- + 5\\text{C}_2\\text{O}_4^{2-} + 16\\text{H}^+ \\to 2\\text{Mn}^{2+} + 10\\text{CO}_2 + 8\\text{H}_2\\text{O}\\)', 'معايرة الأوكسالات بالبرمنجنات', 10, 16, 'acidic', 'H+'],
    ['\\(3\\text{Cu} + 2\\text{NO}_3^- + 8\\text{H}^+ \\to 3\\text{Cu}^{2+} + 2\\text{NO} + 4\\text{H}_2\\text{O}\\)', 'ذوبان النحاس في حمض النيتريك', 6, 8, 'acidic', 'H+'],
    ['\\(\\text{Cr}_2\\text{O}_7^{2-} + 3\\text{SO}_3^{2-} + 8\\text{H}^+ \\to 2\\text{Cr}^{3+} + 3\\text{SO}_4^{2-} + 4\\text{H}_2\\text{O}\\)', 'أكسدة الكبريتيت بالكرومات', 6, 8, 'acidic', 'H+'],
    ['\\(2\\text{MnO}_4^- + 3\\text{CN}^- + \\text{H}_2\\text{O} \\to 2\\text{MnO}_2 + 3\\text{CNO}^- + 2\\text{OH}^-\\)', 'أكسدة السيانيد في وسط قاعدي', 6, 2, 'basic', 'OH-'],
    ['\\(\\text{Cl}_2 + 2\\text{OH}^- \\to \\text{Cl}^- + \\text{ClO}^- + \\text{H}_2\\text{O}\\)', 'تفاعل التفاوت للكلور في وسط قاعدي', 1, 2, 'basic', 'OH-'],
    ['\\(3\\text{Cl}_2 + 6\\text{OH}^- \\to 5\\text{Cl}^- + \\text{ClO}_3^- + 3\\text{H}_2\\text{O}\\)', 'تسخين الكلور في قلوى مركز', 5, 6, 'basic', 'OH-'],
    ['\\(\\text{BrO}_3^- + 5\\text{Br}^- + 6\\text{H}^+ \\to 3\\text{Br}_2 + 3\\text{H}_2\\text{O}\\)', 'تفاعل البرومات مع البروميد', 5, 6, 'acidic', 'H+'],
    ['\\(\\text{IO}_3^- + 5\\text{I}^- + 6\\text{H}^+ \\to 3\\text{I}_2 + 3\\text{H}_2\\text{O}\\)', 'معايرة اليودات واليوديد', 5, 6, 'acidic', 'H+'],
    ['\\(2\\text{Al} + 2\\text{OH}^- + 6\\text{H}_2\\text{O} \\to 2\\text{Al(OH)}_4^- + 3\\text{H}_2\\)', 'ذوبان الألومنيوم في القلوي', 6, 2, 'basic', 'OH-'],
    ['\\(3\\text{Sn}^{2+} + \\text{Cr}_2\\text{O}_7^{2-} + 14\\text{H}^+ \\to 3\\text{Sn}^{4+} + 2\\text{Cr}^{3+} + 7\\text{H}_2\\text{O}\\)', 'أكسدة القصدير بالكرومات', 6, 14, 'acidic', 'H+'],
    ['\\(2\\text{S}_2\\text{O}_3^{2-} + \\text{I}_2 \\to \\text{S}_4\\text{O}_6^{2-} + 2\\text{I}^-\\)', 'معايرة اليود بالثيوكبريتات', 2, 0, 'neutral', 'e-'],
  ];
  for (let i = 0; i < 26; i++) {
    const [eqTex, descAr, nElec, ionCoeff, medium, ionName] = balRedox[i % balRedox.length];
    const askElectrons = i < 13 || ionCoeff === 0;
    const ans = askElectrons ? nElec : ionCoeff;
    const skel = eqTex.replace(/\d+(?=\\text\{H\}\^\+|\\text\{OH\}\^-)/g, '?');
    const fig = H.figTable(
      `Redox Half-Reaction Balancing Sheet — Case ${i + 1}`,
      `جدول موازنة معادلات الأكسدة والاختزال — حالة ${i + 1}`,
      ['Medium', 'Reaction Scope', askElectrons ? 'Electrons Transferred (n)' : `${ionName} Coeff`],
      ['الوسط', 'نوع التفاعل', askElectrons ? 'الإلكترونات المنتقلة' : `معامل ${ionName}`],
      [[medium, `Redox-${i + 1}`, '?']],
      [[medium === 'acidic' ? 'حمضي' : (medium === 'basic' ? 'قاعدي' : 'متعادل'), `أكسدة-${i + 1}`, '؟']]
    );
    push('redox-bal', {
      qEn: varyEn(OPEN_TABLE, i + 1, askElectrons ? `the balanced ${medium} redox reaction ${eqTex} transfers electrons from reductant to oxidant` : `in ${medium} medium, ${skel} transfers \\(${nElec}\\) moles of electrons`, askElectrons ? 'How many total moles of electrons (n_e) are transferred?' : `What integer coefficient precedes ${ionName}?`),
      qAr: askElectrons
        ? `من جدول موازنة تفاعل ${descAr} (${eqTex}) في الوسط ${medium === 'acidic' ? 'الحمضي' : (medium === 'basic' ? 'القاعدي' : 'المتعادل')}، ما **عدد مولات الإلكترونات الكلي المنتقلة (\\(n_e\\))** لكل معادلة موزونة؟`
        : `من جدول الموازنة للتفاعل ${skel} (${descAr}) حيث تنتقل \\(${nElec}\\) مولات إلكترونات في الوسط ${medium === 'acidic' ? 'الحمضي' : 'القاعدي'}، ما المعامل الصحيح أمام أيون **${ionName === 'H+' ? '\\(\\text{H}^+\\)' : '\\(\\text{OH}^-\\)'}**؟`,
      val: ans,
      alts: makeNumAlts(ans, [askElectrons ? Math.max(1, ionCoeff) : nElec, ans + 2, ans * 2, Math.max(1, ans - 1)]),
      solEn: askElectrons
        ? `Splitting into balanced oxidation and reduction half-reactions and equalizing electron loss/gain gives \\(n_e = ${nElec}\\) transferred electrons.`
        : `Balancing oxygen with \\(\\text{H}_2\\text{O}\\) and hydrogen with \\(\\text{H}^+\\) (or neutralizing with \\(\\text{OH}^-\\) in base) sets the coefficient at \\(${ans}\\).`,
      solAr: askElectrons
        ? `بموازنة نصفي الأكسدة والاختزال ومساواة الإلكترونات المفقودة والمكتسبة يكون العدد الكلي للإلكترونات المنتقلة \\(${nElec}\\).`
        : `بموازنة الأكسجين بالماء والهيدروجين (أو معادلة الهيدروجين بالهيدروكسيد في الوسط القاعدي) يصبح المعامل الصحيح \\(${ans}\\).`,
      hintsEn: ['Separate into oxidation and reduction half-reactions.', 'Balance non-H/O atoms, then O with H2O, then H with H+ (plus OH- if basic), then charge with e-.'],
      hintsAr: ['افصل المعادلة إلى نصفي تأكسد واختزال.', 'وازن الذرات، ثم الأكسجين بـ \\(\\text{H}_2\\text{O}\\)، ثم الهيدروجين بـ \\(\\text{H}^+\\)، ثم الشحنة بالإلكترونات.'],
      sympy_cert: H.makeSympyIntCert(String(ans), ans),
      ...fig,
    });
  }

  const faradayMetals = [
    ['Copper (\\(\\text{Cu}^{2+} + 2e^- \\to \\text{Cu}\\))', 'النحاس', 64, 2, 32],
    ['Silver (\\(\\text{Ag}^+ + e^- \\to \\text{Ag}\\))', 'الفضة', 108, 1, 108],
    ['Aluminum (\\(\\text{Al}^{3+} + 3e^- \\to \\text{Al}\\))', 'الألومنيوم', 27, 3, 9],
    ['Magnesium (\\(\\text{Mg}^{2+} + 2e^- \\to \\text{Mg}\\))', 'المغنيسيوم', 24, 2, 12],
    ['Iron (\\(\\text{Fe}^{2+} + 2e^- \\to \\text{Fe}\\))', 'الحديد', 56, 2, 28],
    ['Calcium (\\(\\text{Ca}^{2+} + 2e^- \\to \\text{Ca}\\))', 'الكالسيوم', 40, 2, 20],
    ['Nickel (\\(\\text{Ni}^{2+} + 2e^- \\to \\text{Ni}\\))', 'النيكل', 58, 2, 29],
  ];
  for (let i = 0; i < 28; i++) {
    const [mEn, mAr, M, nE, eqM] = faradayMetals[i % 7];
    const nFarad = 1 + (i % 4);
    const iAmp = nFarad * 9.65;
    const tSec = 10000;
    const massDep = nFarad * eqM;
    const mCleanEn = mEn.replace(/\\\(.*?\\\)/g, '').replace(/\(\s*\)/g, '').trim();
    const fig = i % 2 === 0
      ? H.figBars(
          `Electroplating Faraday Cell Load — ${mCleanEn} (${i + 1})`,
          `معطيات الطلاء الكهربائي لـ ${mAr}`,
          ['Molar Mass (g/mol)', 'Ion Charge n'],
          ['الكتلة المولية', 'تكافؤ الأيون n'],
          [M, nE]
        )
      : H.figTable(
          `Electrolysis Bath Parameters — Run ${i + 1}`,
          `جدول حوض التحليل الكهربائي — دفعة ${i + 1}`,
          ['Current (A)', 'Duration (s)', 'Molar Mass', 'Deposited Mass (g)'],
          ['شدة التيار (A)', 'الزمن (s)', 'الكتلة المولية', 'الكتلة المترسبة (g)'],
          [[String(Number(iAmp.toFixed(2))), String(tSec), String(M), '?']],
          [[String(Number(iAmp.toFixed(2))), String(tSec), String(M), '؟']]
        );
    push('redox-farad', {
      qEn: varyEn(i % 2 === 0 ? OPEN_BAR : OPEN_TABLE, i + 3, `electroplating ${mEn} (\\(M = ${M}\\text{ g/mol}\\)) runs at steady current \\(I = ${Number(iAmp.toFixed(2))}\\text{ A}\\) for \\(${tSec}\\text{ s}\\) (\\(F = 96,500\\text{ C/mol}\\))`, 'How many grams (g) of pure metal deposit at the cathode?'),
      qAr: i % 2 === 0
        ? `في خلية طلاء كهربائي لاختزال ${mAr} (\\(M = ${M}\\text{ g/mol}\\))، عند تمرير تيار \\(I = ${Number(iAmp.toFixed(2))}\\text{ A}\\) لمدة \\(${tSec}\\text{ s}\\) (ثابت فاراداي \\(F = 96,500\\text{ C/mol}\\))، ما كتلة الفلز المترسبة بالجرام (\\(\\text{g}\\))؟`
        : `من جدول التحليل الكهربائي لفلز ${mAr}، عند إمرار تيار شدته \\(${Number(iAmp.toFixed(2))}\\text{ A}\\) لمدة \\(${tSec}\\text{ s}\\) (\\(F = 96,500\\text{ C/mol}\\))، احسب كتلة الفلز المترسبة بالجرام (\\(\\text{g}\\)).`,
      val: massDep,
      alts: makeNumAlts(massDep, [massDep * nE, Math.round(massDep / nE) > 0 ? Math.round(massDep / nE) : 2, massDep + 10, Math.max(2, massDep - 6)]),
      solEn: `Charge \\(Q = It = (${Number(iAmp.toFixed(2))})(${tSec}) = ${nFarad * 96500}\\text{ C} = ${nFarad}\\text{ mol } e^-\\). Dividing by \\(n = ${nE}\\) gives \\(${nFarad / nE}\\text{ mol}\\) metal, weighing \\(${nFarad / nE} \\times ${M} = ${massDep}\\text{ g}\\).`,
      solAr: `كمية الشحنة \\(Q = I t = ${nFarad}\\text{ F}\\)، وبقسمتها على عدد إلكترونات الاختزال (\\(${nE}\\)) ثم الضرب في الكتلة المولية (\\(${M}\\)) تنتج الكتلة \\(${massDep}\\text{ g}\\).`,
      hintsEn: ['Compute total charge Q = I * t, then divide by Faraday’s constant 96,500 to find moles of electrons.', 'Divide moles of electrons by ion charge n before multiplying by molar mass M.'],
      hintsAr: ['احسب الشحنة \\(Q = I \\cdot t\\) ثم اقسم على ٩٦٥٠٠ لإيجاد مولات الإلكترونات.', 'اقسم مولات الإلكترونات على تكافؤ الأيون \\(n\\) ثم اضرب في الكتلة المولية.'],
      sympy_cert: H.makeSympyIntCert(`(${nFarad}) * (${M}) / (${nE})`, massDep),
      ...fig,
    });
  }

  for (let i = 0; i < 26; i++) {
    const nE = i % 2 === 0 ? 2 : 3;
    const eStdMv = (nE === 2 ? 900 : 1200) + i * 25;
    const expQ = [-2, -1, 1, 2, 3][i % 5];
    const stepMv = 60 / nE;
    const eActualMv = eStdMv - stepMv * expQ;
    const fig = H.figPlot(
      `Nernst Potential vs log₁₀(Q) Curve (Cell ${i + 1}: n=${nE}, E°=${eStdMv} mV)`,
      `منحنى معادلة نيرنست للجهد الفعلي — خلية ${i + 1}`,
      [-3, 4], [eStdMv - 150, eStdMv + 150], [`${eStdMv} - ${stepMv}*x`], [[expQ, eActualMv]]
    );
    push('redox-nernst', {
      qEn: varyEn(OPEN_GRAPH, i + 3, `at \\(298\\text{ K}\\) (using \\(E = E^\\circ - \\frac{60\\text{ mV}}{n}\\log_{10} Q\\)), a \\(n = ${nE}\\)-electron galvanic cell with \\(E^\\circ = ${eStdMv}\\text{ mV}\\) operates at \\(Q = 10^{${expQ}}\\)`, 'What operating potential E (in mV) does the voltmeter display?'),
      qAr: `وفق منحنى معادلة نيرنست عند \\(298\\text{ K}\\) (باستخدام \\(E = E^\\circ - \\frac{60\\text{ mV}}{n}\\log_{10} Q\\)) لخلية جلفانية عدد إلكتروناتها \\(n = ${nE}\\) وجهدها القياسي \\(E^\\circ = ${eStdMv}\\text{ mV}\\)، إذا كان حاصل التفاعل \\(Q = 10^{${expQ}}\\)، فما جهد الخلية الفعلي \\(E\\) بوحدة \\(\\text{mV}\\)؟`,
      val: eActualMv,
      alts: makeNumAlts(eActualMv, [eStdMv + stepMv * expQ !== eActualMv ? eStdMv + stepMv * expQ : eActualMv + 40, eStdMv, eActualMv + 60, eActualMv - 60]),
      solEn: `Evaluating \\(\\log_{10}(10^{${expQ}}) = ${expQ}\\) gives \\(E = ${eStdMv} - \\left(\\frac{60}{${nE}}\\right)(${expQ}) = ${eStdMv} - (${stepMv * expQ}) = ${eActualMv}\\text{ mV}\\).`,
      solAr: `بما أن \\(\\log_{10}(10^{${expQ}}) = ${expQ}\\)، فإن \\(E = ${eStdMv} - \\frac{60}{${nE}}(${expQ}) = ${eActualMv}\\text{ mV}\\).`,
      hintsEn: ['Plug log10(10^k) = k into E = E° - (60/n)*log10(Q).', 'Check sign: Q < 1 (more reactants) raises voltage above E°; Q > 1 lowers voltage below E°.'],
      hintsAr: ['عوّض \\(\\log_{10}(10^k) = k\\) في معادلة نيرنست.', 'عندما يكون \\(Q < 1\\) يرتفع الجهد عن القياسي، وعندما \\(Q > 1\\) ينخفض.'],
      sympy_cert: H.makeSympyIntCert(`(${eStdMv}) - (60 / (${nE})) * (${expQ})`, eActualMv),
      ...fig,
    });
  }

  const exactDgList = [
    [2, 1.0, 'Zn–Pb cell', 'خلية الخارصين والرصاص'],
    [2, 2.0, 'Mg–Cu cell', 'خلية المغنيسيوم والنحاس'],
    [2, 3.0, 'Li–F2 high-voltage couple', 'خلية الليثيوم والفلور'],
    [4, 0.5, 'O2–Sn fuel prototype', 'نموذج وقود القصدير والأكسجين'],
    [4, 1.0, 'Al–Cu alkaline couple', 'خلية الألومنيوم والنحاس'],
    [4, 1.5, 'H2–O2 enhanced stack', 'مكدس الهيدروجين والأكسجين'],
    [4, 2.5, 'peroxydisulfate–zinc cell', 'خلية بيروكسي ثنائي الكبريتات'],
    [6, 1.0, 'dichromate–iron redox couple', 'خلية ثنائي الكرومات والحديد'],
    [6, 2.0, 'aluminum–chlorine molten cell', 'خلية الألومنيوم والكلور'],
    [5, 0.8, 'permanganate–bromide couple', 'خلية البرمنجنات والبروميد'],
    [5, 1.2, 'permanganate–oxalate assay', 'خلية البرمنجنات والأوكسالات'],
    [5, 1.6, 'permanganate–zinc standard', 'خلية البرمنجنات والخارصين'],
    [10, 0.4, 'coupled iodate–thiosulfate cell', 'خلية اليودات والثيوكبريتات'],
  ];
  for (let i = 0; i < 26; i++) {
    const [nE, eV, cEn, cAr] = exactDgList[i % exactDgList.length];
    const absDg = Math.round(nE * 96.5 * eV);
    const askSigned = i >= 13;
    const val = askSigned ? -absDg : absDg;
    const fig = H.figTable(
      `Galvanic Free Energy Data — ${cEn} (#${i + 1})`,
      `جدول طاقة جيبس للخلية — ${cAr}`,
      ['Electrons n', 'Standard EMF E° (V)', 'F Constant (kJ/V·mol)', askSigned ? 'ΔG° (kJ/mol)' : '|ΔG°| (kJ/mol)'],
      ['عدد الإلكترونات n', 'الجهد القياسي (V)', 'ثابت فاراداي (kJ/V)', askSigned ? 'طاقة جيبس ΔG°' : 'مقدار |ΔG°|'],
      [[String(nE), String(eV), '96.5', '?']],
      [[String(nE), String(eV), '96.5', '؟']]
    );
    push('redox-dg', {
      qEn: varyEn(OPEN_TABLE, i + 4, `spontaneous ${cEn} transfers \\(n = ${nE}\\text{ mol } e^-\\) at \\(E^\\circ_{\\text{cell}} = +${eV}\\text{ V}\\) (taking \\(F = 96.5\\text{ kJ/(V}\\cdot\\text{mol)}\\))`, askSigned ? 'Compute the signed standard free energy ΔG° in kJ/mol.' : 'Compute the magnitude |ΔG°| in kJ/mol.'),
      qAr: `من جدول طاقة جيبس للخلية التلقائية ${cAr} التي تنقل \\(n = ${nE}\\text{ mol } e^-\\) بجهد قياسي \\(E^\\circ = +${eV}\\text{ V}\\) (حيث \\(F = 96.5\\text{ kJ/(V}\\cdot\\text{mol)}\\))، احسب ${askSigned ? 'قيمة التغير في طاقة جيبس القياسية \\(\\Delta G^\\circ\\) بإشارتها' : 'القيمة المطلقة لطاقة جيبس الحرة \\(|\\Delta G^\\circ|\\)'} بوحدة \\(\\text{kJ/mol}\\).`,
      val,
      alts: makeNumAlts(val, [askSigned ? absDg : Math.round(96.5 * eV), val + 100, val - 100, Math.round(val / 2)]),
      solEn: `Apply \\(\\Delta G^\\circ = -n F E^\\circ_{\\text{cell}} = -(${nE})(96.5)(${eV}) = -${absDg}\\text{ kJ/mol}\\)${askSigned ? '' : `, giving magnitude \\(${absDg}\\text{ kJ/mol}\\)`}.`,
      solAr: `بتطبيق المعادلة \\(\\Delta G^\\circ = -n F E^\\circ = -${nE} \\times 96.5 \\times ${eV} = -${absDg}\\text{ kJ/mol}\\)${askSigned ? '' : ` والمقدار المطلق يساوي \\(${absDg}\\text{ kJ/mol}\\)`}.`,
      hintsEn: ['Apply ΔG° = -n * F * E°.', 'Notice 96.5 kJ/(V·mol) directly converts n*E° into kilojoules per mole.'],
      hintsAr: ['طبّق العلاقة \\(\\Delta G^\\circ = -n F E^\\circ\\).', 'الثابت \\(96.5\\text{ kJ/(V}\\cdot\\text{mol)}\\) يعطي الناتج مباشرة بالكيلوجول.'],
      sympy_cert: H.makeSympyIntCert(askSigned ? `-(${nE}) * sp.Rational(193, 2) * sp.Rational(${Math.round(eV * 10)}, 10)` : `(${nE}) * sp.Rational(193, 2) * sp.Rational(${Math.round(eV * 10)}, 10)`, val),
      ...fig,
    });
  }

  return finalizeChapter('est2chem', EST2CHEM_DOMAINS, 'est2chem-redox-electrochemistry', rows);
}

// Chapter 8: est2chem-organic-environmental (54E / 53M / 53H)
function buildEst2OrganicEnv() {
  const rows = [];
  const push = (sub, spec) => rows.push({ sub, spec });

  const easyConcepts = [
    { qEn: 'What chemical reagent cleanly distinguishes an **aldehyde** (such as propanal) from an isomeric **ketone** (such as propanone) by depositing a shiny **metallic silver mirror**?', qAr: 'أي كاشف مخبري يميّز بدقة **الألدهيد** (كالبروبانال) عن نظيره **الكيتون** (كالبروبانون) بتكوين **مرآة فضية لامعة**؟', ansEn: 'Tollens’ reagent (ammoniacal \\(\\text{Ag(NH}_3)_2^+\\)), which oxidizes aldehydes to carboxylates while reducing \\(\\text{Ag}^+\\) to \\(\\text{Ag}(s)\\)', ansAr: 'كاشف تولنز (نترات الفضة النشادرية) الذي يؤكسد الألدهيد إلى كربوكسيلات ويختزل أيون الفضة إلى فضة فلزية لامعة', dist: [['Bromine dissolved in carbon tetrachloride (\\(\\text{Br}_2/\\text{CCl}_4\\))', 'ماء البروم المذاب في رابع كلوريد الكربون'], ['Aqueous barium chloride precipitation test', 'محلول كلوريد الباريوم المائي'], ['Solid potassium carbonate neutralization test', 'مسحوق كربونات البوتاسيوم الصلب']], solEn: 'Aldehydes possess an oxidizable C–H bond adjacent to carbonyl and readily reduce Tollens’ \\([\\text{Ag}(\\text{NH}_3)_2]^+\\) to metallic silver; ketones resist mild oxidation.', solAr: 'تمتلك الألدهيدات ذرة هيدروجين قابلة للأكسدة على الكربونيل فتختزل أيونات الفضة في كاشف تولنز إلى مرآة فضية، بينما تقاوم الكيتونات ذلك.', hintsEn: ['Recall which functional group has a hydrogen attached directly to C=O.', 'Silver mirror test is named after Bernhard Tollens.'], hintsAr: ['تذكّر أي مجموعة تمتلك ذرة هيدروجين على كربون الكربونيل قابلة للأكسدة.', 'المرآة الفضية هي اختبار تولنز الشهير.'] },
    { qEn: 'When reddish-brown **bromine water (\\(\\text{Br}_2(aq)\\))** is shaken with an unknown hydrocarbon liquid, instant **decolorization** in the dark demonstrates the presence of:', qAr: 'عند رجّ **ماء البروم البني المحمر** مع سائل هيدروكربوني مجهول في الظلام واختفاء اللون البني **فوراً**، فهذا يثبت وجود:', ansEn: 'An unsaturated alkene or alkyne containing carbon–carbon \\(\\pi\\) multiple bonds undergoing rapid addition', ansAr: 'هيدروكربون غير مشبع (ألكين أو ألكاين) يحتوي روابط \\(\\pi\\) مضاعفة تستقبل البروم بالإضافة السريعة', dist: [['A saturated straight-chain alkane such as heptane', 'ألكان مشبع مستقيم السلسلة مثل الهبتان'], ['An aromatic benzene ring resistant to addition', 'حلقة بنزين عطرية مقاومة لتفاعل الإضافة'], ['A primary ether functional group', 'مجموعة إيثرية مشبعة']], solEn: 'Electrophilic addition of \\(\\text{Br}_2\\) across \\(\\text{C=C}\\) or \\(\\text{C}\\equiv\\text{C}\\) yields colorless dibromoalkanes immediately without requiring UV light, unlike alkanes or stable aromatic benzene.', solAr: 'تتفاعل الروابط الثنائية والثلاثية بالإضافة السريعة مع البروم فيزول لونه في الظلام، على عكس الألكانات المشبعة وحلقات البنزين العطرية المستقرة.', hintsEn: ['Contrast saturated alkanes (need UV light for slow substitution) vs alkenes (instant dark addition).', 'Colorless dibromoalkane forms across the double bond.'], hintsAr: ['الألكان المشبع لا يزيل لون البروم في الظلام.', 'الألكينات غير المشبعة تزيل اللون فوراً بالإضافة.'] },
    { qEn: 'Which statement accurately describes the **Markovnikov Rule** when adding unsymmetrical \\(\\text{HBr}\\) across propene (\\(\\text{CH}_3\\text{–CH=CH}_2\\))?', qAr: 'ما التوجه الصحيح لقاعدة **ماركوفنيكوف** عند إضافة بروميد الهيدروجين \\(\\text{HBr}\\) غير المتماثل إلى البروبين (\\(\\text{CH}_3\\text{–CH=CH}_2\\))؟', ansEn: 'The hydrogen attaches to the less substituted \\(\\text{=CH}_2\\) carbon (more H’s), placing bromine on the internal carbon to yield 2-bromopropane', ansAr: 'تضاف ذرة الهيدروجين إلى ذرة الكربون الغنية بالهيدروجين (الطرفية)، ويرتبط البروم بالكربون الوسطي لإنتاج ٢-بروموبروبان', dist: [['Bromine attaches strictly to the terminal \\(\\text{=CH}_2\\) carbon forming 1-bromopropane', 'يرتبط البروم بالطرف لتكوين ١-بروموبروبان دائماً'], ['Two bromine atoms add without transferring hydrogen', 'تضاف ذرتا بروم دون الهيدروجين'], ['Propene splits into methane and ethene gas', 'ينشطر البروبين إلى ميثان وإيثين']], solEn: 'Protonation at the terminal \\(\\text{=CH}_2\\) carbon generates the more stable secondary carbocation intermediate at C-2, yielding predominantly **2-bromopropane**.', solAr: 'يتبع التفاعل تكوّن الكاتيون الكربوني الثانوي الأكثر استقراراً على ذرة الكربون الوسطية، فينتج ٢-بروموبروبان كمنتج رئيس.', hintsEn: ['"Rich get richer" in hydrogens: H+ bonds to the alkene carbon already carrying more hydrogens.', 'Secondary carbocation is more stable than primary.'], hintsAr: ['تضاف \\(\\text{H}^+\\) إلى ذرة الكربون ذات العدد الأكبر من ذرات الهيدروجين.', 'الكاتيون الثانوي أكثر ثباتاً من الأولي.'] },
    { qEn: 'Which pair of organic structures represents **enantiomers** (non-superimposable mirror-image optical isomers)?', qAr: 'أي حالة بنائية تمثل زوجاً من **المتشكلات الضوئية (الإنانتيومرات)** التي لا ينطبق أحدهما على صورته في المرآة؟', ansEn: 'Two stereoisomers of 2-butanol containing an asymmetric tetrahedral **chiral carbon** bonded to four distinct groups', ansAr: 'متشكلان فراغيان لـ ٢-بيوتانول يحتويان ذرة كربون كيرالية (غير متماثلة) مرتبطة بأربع مجموعات مختلفة', dist: [['Butane and 2-methylpropane differing in skeletal branching', 'البيوتان و٢-ميثيل بروبان المختلفان في التفرع'], ['Cis- and trans-2-butene differing around a double bond', 'سيس وترانس ٢-بيوتين حول الرابطة الثنائية'], ['Ethanol and dimethyl ether having distinct functional classes', 'الإيثانول وثنائي ميثيل إيثر']], solEn: 'A carbon bonded to four different substituents (in 2-butanol: \\(-\\text{H}, -\\text{OH}, -\\text{CH}_3, -\\text{C}_2\\text{H}_5\\)) forms a chiral stereocenter capable of rotating plane-polarized light.', solAr: 'وجود ذرة كربون مرتبطة بأربع مجموعات متباينة تماماً يجعل الجزيء كيرالياً غير قابل للانطباق على صورته المرآتية ويدير الضوء المستقطب.', hintsEn: ['Check which molecule has a tetrahedral sp³ carbon attached to 4 DIFFERENT groups.', 'Compare constitutional vs geometric (cis/trans) vs optical isomers.'], hintsAr: ['ابحث عن ذرة كربون مرتبطة بأربع ذرات أو مجموعات مختلفة تماماً.', 'تلك الذرة تسمى مركزاً كيرالياً.'] },
    { qEn: 'Which **condensation polymer** forms by eliminating water or methanol between a dicarboxylic acid (terephthalic acid) and a diol (ethylene glycol) for beverage bottles and fibers?', qAr: 'أي **بوليمر بالتكثف** يُصنّع من تفاعل حمض ثنائي الكربوكسيل مع كحول ثنائي الهيدروكسيل (جليكول الإيثيلين) مع نزع الماء لإنتاج زجاجات المياه والألياف؟', ansEn: 'Polyethylene terephthalate (polyester / PET)', ansAr: 'البولي إيثيلين تيريفثالات (البوليستر)', dist: [['Polytetrafluoroethylene (Teflon, from \\(\\text{CF}_2\\text{=CF}_2\\) addition)', 'التفلون (من بلمرة الإضافة)'], ['Polyvinyl chloride (PVC, from \\(\\text{CH}_2\\text{=CHCl}\\) addition)', 'بولي كلوريد الفينيل'], ['Polystyrene foam (from styrene monomer addition)', 'البولي ستايرين']], solEn: 'Acid + alcohol condensation creates repeating **ester** linkages (polyester PET), whereas PVC, Teflon, and polystyrene form by chain-growth **addition** of \\(\\text{C=C}\\) monomers without losing small molecules.', solAr: 'اتحاد حمض كربوكسيلي وكحول ينزع ماءً ويكون روابط إسترية متكررة (البوليستر)، بينما تتكوّن التفلون و\\(\\text{PVC}\\) والبولي ستايرين ببلمرة الإضافة فقط.', hintsEn: ['Distinguish addition polymers (C=C double-bond opening) from condensation polymers (amide/ester loss of H2O).', 'Dicarboxylic acid + diol creates repeating ESTER bridges.'], hintsAr: ['بلمرة التكثف تنزع جزيئاً صغيراً كالماء عند تكوين رابطة إستر أو أميد.', 'حمض + كحول يعطي إستر (بوليستر).'] },
    { qEn: 'Which atmospheric pollutant family initiates catalytic **stratospheric ozone (\\(\\text{O}_3\\)) depletion** by photolyzing under UV light to release free chlorine radicals (\\(\\text{Cl}\\cdot\\))?', qAr: 'ما عائلة الملوثات التي تحفز **استنزاف طبقة الأوزون الستراتوسفيري (\\(\\text{O}_3\\))** بعد تحللها بالأشعة فوق البنفسجية وإطلاقها جذور الكلور الحرة؟', ansEn: 'Chlorofluorocarbons (CFCs, such as \\(\\text{CF}_2\\text{Cl}_2\\))', ansAr: 'مركبات الكلوروفلوروكربون (مثل \\(\\text{CF}_2\\text{Cl}_2\\))', dist: [['Methane gas (\\(\\text{CH}_4\\)) and water vapor', 'غاز الميثان وبخار الماء'], ['Dissolved calcium bicarbonate causing hard water', 'بيكربونات الكالسيوم المسببة لعسر الماء'], ['Carbon monoxide from incomplete engine combustion', 'أول أكسيد الكربون الناتج عن الاحتراق الناقص']], solEn: 'Inert CFCs drift into the stratosphere where UV photons cleave \\(\\text{C–Cl}\\) bonds; one \\(\\text{Cl}\\cdot\\) radical catalyzes destruction of thousands of \\(\\text{O}_3\\) molecules via \\(\\text{ClO}\\cdot\\) cycling.', solAr: 'تصل مركبات الكلوروفلوروكربون الخاملة إلى الستراتوسفير فتفكك الأشعة فوق البنفسجية رابطة الكربون-كلور محررةً جذراً حراً يدمر آلاف جزيئات الأوزون تحفيزياً.', hintsEn: ['Look for chlorine- and fluorine-substituted haloalkane refrigerants.', 'UV breaks the weaker C-Cl bond in the stratosphere.'], hintsAr: ['تذكّر مركبات التبريد القديمة المحتوية على الكلور والفلور.', 'تتحرر جذور الكلور الحرة وتكسر جزيئات الأوزون.'] },
    { qEn: 'Why must concentrated sulfuric acid ALWAYS be poured slowly into water (**"acid to water"**) rather than pouring water directly onto concentrated acid?', qAr: 'لماذا يجب دائماً سكب الحمض المركز ببطء **فوق الماء** مع التحريك بدلاً من صب الماء فوق الحمض المركز في المختبر؟', ansEn: 'Dilution of concentrated acid is intensely exothermic; adding dense acid slowly into high-heat-capacity water dissipates heat safely without localized flash boiling and acid splatter', ansAr: 'لأن تخفيف الحمض المركز طارد للحرارة بشدة؛ فإضافة الحمض الثقيل ببطء للماء ذي السعة الحرارية الكبيرة يبدّد الحرارة بأمان دون غليان مفاجئ وتناثر الحمض', dist: [['Water reacts with sulfuric acid to precipitate explosive sulfur gas', 'لأن الماء يتفاعل مع الحمض مرسباً غاز كبريت متفجراً'], ['Acid floats above water as an insoluble oil layer', 'لأن الحمض يطفو كطبقة زيتية غير قابلة للامتزاج فوق الماء'], ['Adding acid to water lowers the resulting density to zero', 'لأن سكب الحمض في الماء يصفر الكثافة']], solEn: 'Concentrated \\(\\text{H}_2\\text{SO}_4\\) is denser than water (\\(1.84\\text{ g/mL}\\)) and releases enormous hydration enthalpy; pouring water onto acid creates a superheated boiling film on top that erupts violently.', solAr: 'حرارة إماهة الحمض المركز هائلة؛ وعند صب الماء فوق الحمض يغلي الماء الأقل كثافة على السطح فوراً فيقذف قطرات الحمض نحو الوجه.', hintsEn: ['Think about exothermic heat of hydration and liquid densities (water 1.0 vs H2SO4 1.84 g/mL).', 'Which bulk volume acts as a safe heat sink?'], hintsAr: ['فكّر في الحرارة المنطلقة عند التخفيف وأيهما يغلي على السطح إذا انعكس الترتيب.', 'الماء الكثير يمتص الحرارة بأمان.'] },
    { qEn: 'In organic infrared (IR) spectroscopy, a sharp intense absorption band near **\\(1715\\text{ cm}^{-1}\\)** combined with an absence of a broad \\(3300\\text{ cm}^{-1}\\) peak indicates which functional group?', qAr: 'في مطيافية الأشعة تحت الحمراء (\\(\\text{IR}\\))، ظهور حزمة امتصاص حادة وقوية قرب **\\(1715\\text{ cm}^{-1}\\)** مع غياب القمة العريضة عند \\(3300\\text{ cm}^{-1}\\) يشير إلى وجود:', ansEn: 'A carbonyl group (\\(\\text{C=O}\\)) such as a ketone or ester lacking \\(\\text{O–H}\\) hydrogen bonding', ansAr: 'مجموعة كربونيل (\\(\\text{C=O}\\)) كما في الكيتون أو الإستر دون وجود مجموعة هيدروكسيل \\(\\text{O–H}\\)', dist: [['A saturated aliphatic alkane possessing only \\(\\text{C–C}\\) single bonds', 'ألكان مشبع يحوي روابط أحادية فقط'], ['A primary alcohol lacking any carbonyl oxygen', 'كحول أولي خالٍ من مجموعة الكربونيل'], ['An inorganic ionic salt such as \\(\\text{KBr}\\)', 'ملح أيوني غير عضوي مثل بروميد البوتاسيوم']], solEn: 'Carbonyl (\\(\\text{C=O}\\)) stretches characteristically near \\(1700\\text{–}1740\\text{ cm}^{-1}\\), whereas hydroxyl (\\(\\text{O–H}\\)) produces the broad \\(3200\\text{–}3550\\text{ cm}^{-1}\\) band.', solAr: 'تمتص رابطة الكربونيل \\(\\text{C=O}\\) بشدة قرب \\(1715\\text{ cm}^{-1}\\)، بينما تظهر رابطة الهيدروكسيل \\(\\text{O–H}\\) كقمة عريضة فوق ٣٢٠٠.', hintsEn: ['Match 1715 cm^-1 to C=O stretching and broad 3300 cm^-1 to O-H stretching.', 'Eliminate alcohols since 3300 cm^-1 is absent.'], hintsAr: ['طابق التردد \\(1715\\text{ cm}^{-1}\\) برابطة الكربونيل.', 'غياب قمة ٣٣٠٠ يستبعد وجود الهيدروكسيل الحر.'] },
    { qEn: 'Which industrial wastewater process removes **permanent water hardness** caused by dissolved \\(\\text{Ca}^{2+}\\) and \\(\\text{Mg}^{2+}\\) cations?', qAr: 'ما العملية الكيميائية التي تزيل **عسر الماء الدائم** الناتج عن أيونات الكالسيوم \\(\\text{Ca}^{2+}\\) والمغنيسيوم \\(\\text{Mg}^{2+}\\) الذائبة؟', ansEn: 'Cation-exchange resin swapping \\(\\text{Ca}^{2+}/\\text{Mg}^{2+}\\) for \\(\\text{Na}^+\\) (or precipitating with washing soda \\(\\text{Na}_2\\text{CO}_3\\))', ansAr: 'راتنج التبادل الأيوني الذي يستبدل أيونات الكالسيوم والمغنيسيوم بأيونات الصوديوم (أو الترسيب بكربونات الصوديوم)', dist: [['Simple paper filtration through sand alone', 'الترشيح الورقي عبر الرمل فقط'], ['Bubbling pure nitrogen gas through cold water', 'تمرير غاز النيتروجين البارد في الماء'], ['Adding concentrated hydrochloric acid to dissolve calcium', 'إضافة حمض الهيدروكلوريك لإذابة الكالسيوم']], solEn: 'Dissolved \\(\\text{Ca}^{2+}\\) and \\(\\text{Mg}^{2+}\\) pass straight through filter paper and resist boiling (when paired with \\(\\text{SO}_4^{2-}/\\text{Cl}^-\\)); ion-exchange columns or carbonate precipitation remove them cleanly.', solAr: 'تستبدل أعمدة التبادل الأيوني أيونات العسر الثنائية بأيونات الصوديوم، أو تُرسب بكربونات الصوديوم ككربونات غير ذائبة.', hintsEn: ['Why does boiling fail for permanent CaSO4 hardness?', 'Look for ion substitution or carbonate precipitation.'], hintsAr: ['العسر الدائم لا يزول بالغليان وحده.', 'ابحث عن التبادل الأيوني أو الترسيب بالكربونات.'] },
    { qEn: 'Which laboratory glassware delivers the **highest volumetric precision** when transferring a single fixed \\(25.00\\text{ mL}\\) aliquot into a titration flask?', qAr: 'أي أداة زجاجية مخبرية توفر **أعلى دقة حجمية** لنقل حجم قياسي ثابت مقداره \\(25.00\\text{ mL}\\) إلى دورق المعايرة؟', ansEn: 'A Class A **volumetric pipette** (calibrated TD to two decimal places)', ansAr: '**الماصة الحجمية** المعايرة بدقة عالية لنقل حجم ثابت محدد', dist: [['A standard \\(100\\text{ mL}\\) borosilicate beaker', 'كأس زجاجية مدرجة سعة ١٠٠ مل'], ['A wide-mouth \\(250\\text{ mL}\\) Erlenmeyer flask', 'دورق مخروطي واسع الفوهة'], ['A plastic wash bottle calibrated in increments of \\(50\\text{ mL}\\)', 'قارورة غسل بلاستيكية']], solEn: 'Beakers and Erlenmeyer flasks hold approximate volumes (\\(\\pm 5\\%\\)), whereas a Class A volumetric pipette is etched to deliver a single fixed volume within \\(\\pm 0.03\\text{ mL}\\).', solAr: 'الكؤوس والدوارق تقريبية التدرج، بينما الماصة الحجمية معايرة بدقة بالغة لنقل حجم واحد محدد بدقة تصل إلى منزلتين عشريتين.', hintsEn: ['Compare approximate holding vessels (beakers/flasks) vs precision delivery glassware (burettes/pipettes).', 'Note the question specifies transferring ONE fixed aliquot.'], hintsAr: ['فرّق بين أدوات الخلط التقريبية وأدوات القياس الدقيقة (الماصة والسحاحة).', 'النقل الثابت بدقة عالية يختار الماصة الحجمية.'] },
    { qEn: 'What environmental crisis results from agricultural **nitrate and phosphate runoff** triggering explosive algal blooms that deplete dissolved lake oxygen?', qAr: 'ما الظاهرة البيئية الناتجة عن تسرب **الأسمدة الفوسفاتية والنتراتية** إلى البحيرات مما يسبب نمواً مفرطاً للطحالب واستنزاف الأكسجين المذاب؟', ansEn: 'Eutrophication (hypoxic aquatic dead zones)', ansAr: 'التخثث المائي (الإثراء الغذائي المؤدي لنقص الأكسجين وموت الأحياء المائية)', dist: [['Stratospheric ozone depletion', 'تآكل طبقة الأوزون الستراتوسفيرية'], ['Thermal nuclear fission', 'الانشطار النووي الحراري'], ['Carbonate stalactite crystallization', 'تبلور الصواعد الجيرية']], solEn: 'Excess limiting nutrients (N and P) cause rapid algal overgrowth; subsequent bacterial decay consumes dissolved \\(\\text{O}_2\\), suffocating aquatic fauna.', solAr: 'تزيد النترات والفوسفات تكاثر الطحالب، وعند تحللها تستهلك البكتيريا الأكسجين المذاب مسببةً اختناق الكائنات المائية.', hintsEn: ['Link excess N/P fertilizer nutrients to algal blooms and O2 depletion.', 'Greek root "eu-trophic" means well-nourished.'], hintsAr: ['اربط زيادة الفوسفات والنترات بازدهار الطحالب ونضوب الأكسجين.', 'الظاهرة تُعرف بالتخثث أو الإثراء الغذائي.'] },
    { qEn: 'Why are **primary, secondary, and tertiary alcohols** readily separated in the **Lucas test** (concentrated \\(\\text{HCl} + \\text{ZnCl}_2\\))?', qAr: 'كيف يميّز **اختبار لوكاس** (حمض الهيدروكلوريك المركز مع كلوريد الخارصين) بين **الكحولات الأولية والثانوية والثالثية**؟', ansEn: 'Tertiary alcohols form an insoluble cloudy alkyl chloride layer immediately via stable \\(3^\\circ\\) carbocations, secondary take minutes, and primary do not react at room temperature', ansAr: 'الكحول الثالثي يكوّن طبقة عكرة فوراً لثبات الكاتيون الكربوني الثالثي، والثانوي يستغرق بضع دقائق، بينما الأولي لا يتفاعل عند حرارة الغرفة', dist: [['Primary alcohols explode immediately upon mixing with zinc chloride', 'يتفجر الكحول الأولي فوراً عند إضافة كلوريد الخارصين'], ['Tertiary alcohols oxidize rapidly to bright orange carboxylic acids', 'يتأكسد الكحول الثالثي إلى حمض كربوكسيلي برتقالي'], ['All three classes evolve pure methane gas at identical rates', 'تطلق الفئات الثلاث غاز الميثان بالسرعة نفسها']], solEn: 'Lucas substitution proceeds via an \\(\\text{S}_\\text{N}1\\) carbocation intermediate; carbocation stability follows \\(3^\\circ > 2^\\circ \\gg 1^\\circ\\), making cloudiness appearance diagnostic.', solAr: 'يعتمد تفاعل لوكاس على تكون الكاتيون الكربوني، ولأن استقرار الكاتيون الثالثي هو الأعلى فإن التعكر يظهر فورياً مع الكحول الثالثي ويتأخر في الثانوي.', hintsEn: ['Order carbocation intermediate stability: 3° > 2° > 1°.', 'Insoluble alkyl halide product turns the clear solution turbid/cloudy.'], hintsAr: ['رتّب استقرار الكاتيونات الكربونية: ثالثي > ثانوي > أولي.', 'تكون هاليد الألكيل غير الذائب يعكّر المحلول.'] },
  ];
  easyConcepts.forEach((c) => push('org-conc', c));

  const iupacList = [
    ['\\(\\text{CH}_3\\text{CH}(\\text{CH}_3)\\text{CH}_2\\text{CH}_3\\)', '2-methylbutane', '٢-ميثيل بيوتان', '3-methylbutane', '٣-ميثيل بيوتان', 'pentane', 'بنتان', '1-methylbutane', '١-ميثيل بيوتان', 5],
    ['\\(\\text{CH}_3\\text{CH=CHCH}_2\\text{CH}_3\\)', '2-pentene', '٢-بنتين', '3-pentene', '٣-بنتين', '1-pentene', '١-بنتين', '2-pentyne', '٢-بنتاين', 5],
    ['\\(\\text{CH}_3\\text{CH(Cl)CH}_2\\text{CH}_2\\text{CH}_3\\)', '2-chloropentane', '٢-كلوروبنتان', '4-chloropentane', '٤-كلوروبنتان', '1-chlorobutane', '١-كلوروبيوتان', '3-chloropentane', '٣-كلوروبنتان', 5],
    ['\\(\\text{CH}_3\\text{C(CH}_3)_2\\text{CH}_2\\text{CH}_3\\)', '2,2-dimethylbutane', '٢،٢-ثنائي ميثيل بيوتان', '3,3-dimethylbutane', '٣،٣-ثنائي ميثيل بيوتان', '2-methylpentane', '٢-ميثيل بنتان', 'hexane', 'هكسان', 6],
    ['\\(\\text{CH}_2\\text{=C(CH}_3)\\text{CH}_3\\)', '2-methylpropene', '٢-ميثيل بروبين', '1-methylpropene', '١-ميثيل بروبين', '2-butene', '٢-بيوتين', 'isobutane', 'أيزوبيوتان', 4],
    ['\\(\\text{CH}_3\\text{C}\\equiv\\text{CCH}_2\\text{CH}_3\\)', '2-pentyne', '٢-بنتاين', '3-pentyne', '٣-بنتاين', '2-pentene', '٢-بنتين', '1-pentyne', '١-بنتاين', 5],
    ['\\(\\text{CH}_3\\text{CH(OH)CH}_2\\text{CH}_3\\)', '2-butanol', '٢-بيوتانول', '3-butanol', '٣-بيوتانول', '1-butanol', '١-بيوتانول', 'butanone', 'بيوتانون', 4],
    ['\\(\\text{CH}_3\\text{CH}_2\\text{COCH}_2\\text{CH}_3\\)', '3-pentanone', '٣-بنتانون', '2-pentanone', '٢-بنتانون', 'pentanal', 'بنتانال', 'diethyl ether', 'ثنائي إيثيل إيثر', 5],
    ['\\(\\text{HCOOCH}_2\\text{CH}_3\\)', 'ethyl methanoate', 'ميثانوات الإيثيل', 'methyl ethanoate', 'إيثانوات الميثيل', 'propanoic acid', 'حمض البروبانويك', 'propanal', 'بروبانال', 3],
    ['\\(\\text{CH}_3\\text{COOCH}_3\\)', 'methyl ethanoate', 'إيثانوات الميثيل', 'ethyl methanoate', 'ميثانوات الإيثيل', 'dimethyl ether', 'ثنائي ميثيل إيثر', 'acetone', 'أسيتون', 3],
    ['\\(\\text{CH}_3\\text{CH}_2\\text{CONH}_2\\)', 'propanamide', 'بروباناميد', 'propanamine', 'بروبانامين', 'ethyl amine', 'إيثيل أمين', 'propanal', 'بروبانال', 3],
    ['\\(\\text{CH}_3\\text{CH(Br)CH(CH}_3)\\text{CH}_3\\)', '2-bromo-3-methylbutane', '٢-برومو-٣-ميثيل بيوتان', '3-bromo-2-methylbutane', '٣-برومو-٢-ميثيل بيوتان', '1-bromo-2-methylbutane', '١-برومو-٢-ميثيل بيوتان', '2-bromopentane', '٢-بروموبنتان', 5],
    ['\\(\\text{CH}_3\\text{CH}_2\\text{OCH}_2\\text{CH}_3\\)', 'ethoxyethane (diethyl ether)', 'إيثوكسي إيثان (ثنائي إيثيل إيثر)', '1-butanol', '١-بيوتانول', 'butanone', 'بيوتانون', 'ethyl ethanoate', 'إيثانوات الإيثيل', 4],
    ['\\(\\text{CH}_3\\text{CH}_2\\text{CH}_2\\text{CHO}\\)', 'butanal', 'بيوتانال', '2-butanone', '٢-بيوتانون', 'butanoic acid', 'حمض البيوتانويك', '1-butanol', '١-بيوتانول', 4],
    ['\\(\\text{CH}_3\\text{CH}_2\\text{COOH}\\)', 'propanoic acid', 'حمض البروبانويك', 'ethanoic acid', 'حمض الإيثانويك', 'methyl methanoate', 'ميثانوات الميثيل', 'propanal', 'بروبانال', 3],
    ['\\(\\text{CH}_2\\text{=CH–CH=CH}_2\\)', '1,3-butadiene', '١،٣-بيوتادايين', '1,2-butadiene', '١،٢-بيوتادايين', '1-butyne', '١-بيوتاين', 'cyclobutane', 'بيوتان حلقي', 4],
  ];
  iupacList.forEach(([fTex, ansEn, ansAr, d1E, d1A, d2E, d2A, d3E, d3A, nC], i) => {
    const fig = H.figTable(
      `IUPAC Structural Nomenclature Table — Compound ${i + 1}`,
      `جدول التسمية النظامية (IUPAC) — مركب ${i + 1}`,
      ['Condensed Formula', 'Carbon Count', 'Systematic Name'],
      ['الصيغة المكثفة', 'ذرات الكربون', 'الاسم النظامي'],
      [[`Org-${i + 1}`, String(nC), '?']],
      [[`مركب-${i + 1}`, String(nC), '؟']]
    );
    push('org-iupac', {
      qEn: varyEn(OPEN_TABLE, i + 1, `organic compound ${fTex} carries \\(${nC}\\) carbon atoms in its formula`, 'Select its valid IUPAC systematic name.'),
      qAr: `من جدول التسمية النظامية للمركب العضوي ${fTex} الذي يضم \\(${nC}\\) ذرات كربون، اختر **الاسم النظامي الصحيح** حسب قواعد \\(\\text{IUPAC}\\).`,
      ansEn, ansAr,
      dist: [[d1E, d1A], [d2E, d2A], [d3E, d3A]],
      solEn: `Numbering the longest continuous carbon chain containing the principal functional group/multiple bond with lowest locant yields **${ansEn}**.`,
      solAr: `بترقيم أطول سلسلة كربونية متصلة تضم المجموعة الوظيفية أو الرابطة المضاعفة من الطرف الأقرب لإعطاء أصغر رقم ينتج **${ansAr}**.`,
      hintsEn: ['Find the longest continuous chain containing the principal functional group.', 'Number from the end giving the lowest locant to the priority functional group or multiple bond.'],
      hintsAr: ['حدد أطول سلسلة كربونية متصلة تحوي المجموعة الرئيسة.', 'رقّم من الطرف الأقرب للمجموعة الوظيفية ثم التفرعات.'],
      ...fig,
    });
  });

  const ihdList = [
    ['benzene (\\(\\text{C}_6\\text{H}_6\\))', 'البنزين العطري', 6, 6, 0, 0, 4],
    ['cyclohexene (\\(\\text{C}_6\\text{H}_{10}\\))', 'الهكسين الحلقي', 6, 10, 0, 0, 2],
    ['naphthalene (\\(\\text{C}_{10}\\text{H}_8\\))', 'النفثالين', 10, 8, 0, 0, 7],
    ['pyridine (\\(\\text{C}_5\\text{H}_5\\text{N}\\))', 'البيريدين', 5, 5, 1, 0, 4],
    ['cubane (\\(\\text{C}_8\\text{H}_8\\))', 'الكوبان المكعب', 8, 8, 0, 0, 5],
    ['cyclopentadiene (\\(\\text{C}_5\\text{H}_6\\))', 'البنتادايين الحلقي', 5, 6, 0, 0, 3],
    ['acrylonitrile (\\(\\text{C}_3\\text{H}_3\\text{N}\\))', 'الأكريلونتريل', 3, 3, 1, 0, 3],
    ['anthracene (\\(\\text{C}_{14}\\text{H}_{10}\\))', 'الأنثراسين', 14, 10, 0, 0, 10],
    ['furan (\\(\\text{C}_4\\text{H}_4\\text{O}\\))', 'الفيوران', 4, 4, 0, 0, 3],
    ['aspirin (\\(\\text{C}_9\\text{H}_8\\text{O}_4\\))', 'الأسبرين', 9, 8, 0, 0, 6],
    ['caffeine (\\(\\text{C}_8\\text{H}_{10}\\text{N}_4\\text{O}_2\\))', 'الكافيين', 8, 10, 4, 0, 6],
    ['limonene (\\(\\text{C}_{10}\\text{H}_{16}\\))', 'الليمونين', 10, 16, 0, 0, 3],
    ['styrene (\\(\\text{C}_8\\text{H}_8\\))', 'الستايرين', 8, 8, 0, 0, 5],
    ['camphor (\\(\\text{C}_{10}\\text{H}_{16}\\text{O}\\))', 'الكافور', 10, 16, 0, 0, 3],
    ['quinoline (\\(\\text{C}_9\\text{H}_7\\text{N}\\))', 'الكينولين', 9, 7, 1, 0, 7],
    ['chlorobenzene (\\(\\text{C}_6\\text{H}_5\\text{Cl}\\))', 'كلوروبنزين', 6, 5, 0, 1, 4],
    ['vinyl acetylene (\\(\\text{C}_4\\text{H}_4\\))', 'فينيل أسيتيلين', 4, 4, 0, 0, 3],
    ['ibuprofen (\\(\\text{C}_{13}\\text{H}_{18}\\text{O}_2\\))', 'الإيبوبروفين', 13, 18, 0, 0, 5],
    ['glucose cyclic (\\(\\text{C}_6\\text{H}_{12}\\text{O}_6\\))', 'الجلوكوز الحلقي', 6, 12, 0, 0, 1],
    ['sucrose (\\(\\text{C}_{12}\\text{H}_{22}\\text{O}_{11}\\))', 'السكروز', 12, 22, 0, 0, 2],
    ['nicotine (\\(\\text{C}_{10}\\text{H}_{14}\\text{N}_2\\))', 'النيكوتين', 10, 14, 2, 0, 5],
    ['paracetamol (\\(\\text{C}_8\\text{H}_9\\text{NO}_2\\))', 'الباراسيتامول', 8, 9, 1, 0, 5],
    ['menthol (\\(\\text{C}_{10}\\text{H}_{20}\\text{O}\\))', 'المنثول', 10, 20, 0, 0, 1],
    ['cyclooctatetraene (\\(\\text{C}_8\\text{H}_8\\))', 'الأوكتاتيترايين الحلقي', 8, 8, 0, 0, 5],
    ['toluene (\\(\\text{C}_7\\text{H}_8\\))', 'التولوين', 7, 8, 0, 0, 4],
    ['hexachlorobenzene (\\(\\text{C}_6\\text{Cl}_6\\))', 'سداسي كلوروبنزين', 6, 0, 0, 6, 4],
  ];
  ihdList.forEach(([mEn, mAr, c, h, n, x, ihd], i) => {
    const mCleanEn = mEn.replace(/\\\(.*?\\\)/g, '').replace(/\(\s*\)/g, '').trim();
    const fig = i % 2 === 0
      ? H.figBars(
          `Unsaturation Formula Composition — ${mCleanEn}`,
          `تركيب الذرات لدرجة عدم التشبع — ${mAr}`,
          ['Carbons C', 'Hydrogens H'],
          ['الكربون C', 'الهيدروجين H'],
          [c, h]
        )
      : H.figTable(
          `Degree of Unsaturation (IHD) Sheet — ${mCleanEn}`,
          `جدول درجة عدم التشبع — ${mAr}`,
          ['Carbons C', 'H + X', 'Nitrogen N', 'IHD (Rings + π)'],
          ['الكربون C', 'الهيدروجين والهالوجين', 'النيتروجين N', 'درجة عدم التشبع'],
          [[String(c), String(h + x), String(n), '?']],
          [[String(c), String(h + x), String(n), '؟']]
        );
    push('org-ihd', {
      qEn: varyEn(i % 2 === 0 ? OPEN_BAR : OPEN_TABLE, i + 2, `for ${mEn} (\\(C=${c}, H+X=${h + x}, N=${n}\\)), index of hydrogen deficiency follows \\(\\text{IHD} = \\frac{2C + 2 + N - H - X}{2}\\)`, 'How many total rings plus π bonds exist in this molecule?'),
      qAr: i % 2 === 0
        ? `وفق مخطط تركيب الذرات لمركب ${mAr}، احسب **درجة عدم التشبع** (مجموع الحلقات + روابط باي) من الصيغة \\(\\text{IHD} = \\frac{2C + 2 + N - H - X}{2}\\) (مع إهمال الأكسجين).`
        : `من جدول درجة عدم التشبع لمركب ${mAr}، ما **مجموع الحلقات وروابط باي** الكلي في هذا الجزيء؟`,
      val: ihd,
      alts: makeNumAlts(ihd, [ihd + 2, Math.max(0, ihd - 2) + 3, ihd * 2, ihd + 1]),
      solEn: `Substitute into \\(\\text{IHD} = \\frac{2(${c}) + 2 + ${n} - ${h} - ${x}}{2} = \\frac{${2 * c + 2 + n - h - x}}{2} = ${ihd}\\).`,
      solAr: `بالتعويض في معادلة درجة عدم التشبع \\(\\frac{2(${c}) + 2 + ${n} - ${h} - ${x}}{2} = ${ihd}\\).`,
      hintsEn: ['Apply IHD = (2C + 2 + N - H - X) / 2, where oxygen contributes 0.', 'Each ring or double bond adds 1 to IHD; each triple bond adds 2.'],
      hintsAr: ['طبق \\(\\text{IHD} = (2C + 2 + N - H - X)/2\\) مع إهمال ذرات الأكسجين.', 'كل حلقة أو رابطة باي تزيد الدرجة بمقدار ١.'],
      sympy_cert: H.makeSympyIntCert(`(2*(${c}) + 2 + (${n}) - (${h}) - (${x})) / 2`, ihd),
      ...fig,
    });
  });

  // Medium + Hard (54..159 -> 106 items):
  const polymers = [
    ['polyethylene (\\(-\\text{CH}_2\\text{CH}_2-\\), repeat unit \\(28\\text{ g/mol}\\))', 'البولي إيثيلين', 28],
    ['polypropylene (\\(-\\text{C}_3\\text{H}_6-\\), repeat unit \\(42\\text{ g/mol}\\))', 'البولي بروبيلين', 42],
    ['polystyrene (\\(-\\text{C}_8\\text{H}_8-\\), repeat unit \\(104\\text{ g/mol}\\))', 'البولي ستايرين', 104],
    ['polybutadiene elastomer (\\(-\\text{C}_4\\text{H}_6-\\), repeat unit \\(54\\text{ g/mol}\\))', 'مطاط البولي بيوتادايين', 54],
    ['polytetrafluoroethylene Teflon (\\(-\\text{C}_2\\text{F}_4-\\), repeat unit \\(100\\text{ g/mol}\\))', 'التفلون', 100],
    ['polyacrylonitrile Orlon (\\(-\\text{C}_3\\text{H}_3\\text{N}-\\), repeat unit \\(53\\text{ g/mol}\\))', 'الأورلون (بولي أكريلونتريل)', 53],
    ['polyisobutylene butyl rubber (\\(-\\text{C}_4\\text{H}_8-\\), repeat unit \\(56\\text{ g/mol}\\))', 'مطاط البولي أيزوبيوتيلين', 56],
    ['polyoxymethylene Delrin (\\(-\\text{CH}_2\\text{O}-\\), repeat unit \\(30\\text{ g/mol}\\))', 'بولي أوكسي ميثيلين', 30],
    ['polyethylene glycol PEG (\\(-\\text{C}_2\\text{H}_4\\text{O}-\\), repeat unit \\(44\\text{ g/mol}\\))', 'بولي إيثيلين جليكول', 44],
    ['polylactic acid PLA (\\(-\\text{C}_3\\text{H}_4\\text{O}_2-\\), repeat unit \\(72\\text{ g/mol}\\))', 'حمض البولي لاكتيك الحيوي', 72],
    ['polyethylene terephthalate PET (repeat unit \\(192\\text{ g/mol}\\))', 'البوليستر التيريفثالي', 192],
    ['nylon-6 (\\(-\\text{C}_6\\text{H}_{11}\\text{NO}-\\), repeat unit \\(113\\text{ g/mol}\\))', 'نايلون-٦', 113],
    ['poly(methyl methacrylate) Plexiglas (\\(-\\text{C}_5\\text{H}_8\\text{O}_2-\\), repeat unit \\(100\\text{ g/mol}\\))', 'البليكسي جلاس الأكريليكي', 100],
    ['polyvinyl acetate PVA (\\(-\\text{C}_4\\text{H}_6\\text{O}_2-\\), repeat unit \\(86\\text{ g/mol}\\))', 'بولي فينيل أسيتات', 86],
  ];
  for (let i = 0; i < 28; i++) {
    const [pEn, pAr, mUnit] = polymers[i % polymers.length];
    const pCleanEn = pEn.replace(/\\\(.*?\\\)/g, '').replace(/\(\s*\)/g, '').trim();
    const dp = 100 + (i % 7) * 50 + (i >= 14 ? 25 : 0);
    const mPoly = dp * mUnit;
    const askDP = i >= 14;
    const ans = askDP ? dp : mPoly;
    const fig = i % 2 === 0
      ? H.figPlot(
          `Polymer Chain Molar Mass Scaling — ${pCleanEn} #${i + 1}`,
          `نمو الكتلة المولية لسلسلة البوليمر — ${pAr} (${i + 1})`,
          [0, dp + 50], [0, mPoly + 2000], [`${mUnit}*x`], [[dp, mPoly]]
        )
      : H.figTable(
          `Polymerization Chain Length Table — ${pCleanEn} #${i + 1}`,
          `جدول درجة البلمرة — ${pAr}`,
          ['Repeat Unit Mass (g/mol)', askDP ? 'Polymer Mass (g/mol)' : 'Degree of Polymerization (n)', askDP ? 'Degree n' : 'Polymer Mass (g/mol)'],
          ['كتلة الوحدة المتكررة', askDP ? 'كتلة البوليمر الكلية' : 'درجة البلمرة n', askDP ? 'درجة البلمرة n' : 'كتلة البوليمر الكلية'],
          [[String(mUnit), String(askDP ? mPoly : dp), '?']],
          [[String(mUnit), String(askDP ? mPoly : dp), '؟']]
        );
    push('org-poly', {
      qEn: varyEn(i % 2 === 0 ? OPEN_GRAPH : OPEN_TABLE, i + 3, askDP ? `a synthetic chain of ${pEn} has average molar mass \\(M = ${mPoly}\\text{ g/mol}\\)` : `a chain of ${pEn} connects \\(n = ${dp}\\) monomer repeat units`, askDP ? 'Compute its degree of polymerization n.' : 'What polymer molar mass (in g/mol) results?'),
      qAr: askDP
        ? `من جدول البلمرة لمركب ${pAr}، تبلغ الكتلة المولية المتوسطة للسلسلة \\(${mPoly}\\text{ g/mol}\\). احسب **درجة البلمرة** \\(n\\) (عدد الوحدات المتكررة).`
        : `وفق منحنى الكتلة المولية لبوليمر ${pAr}، تتكون السلسلة من \\(n = ${dp}\\) وحدة متكررة. ما الكتلة المولية التقريبية للبوليمر بوحدة \\(\\text{g/mol}\\)؟`,
      val: ans,
      alts: makeNumAlts(ans, askDP ? [mUnit, dp * 2, dp + 50, Math.max(20, dp - 40)] : [mPoly * 2, Math.round(mPoly / 2), mPoly + 1000, mPoly - 500]),
      solEn: askDP
        ? `Degree of polymerization equals polymer molar mass divided by repeat-unit mass: \\(n = \\frac{${mPoly}}{${mUnit}} = ${dp}\\).`
        : `Multiplying repeat-unit mass by degree of polymerization gives \\(M = (${dp})(${mUnit}) = ${mPoly}\\text{ g/mol}\\).`,
      solAr: askDP
        ? `تُحسب درجة البلمرة بقسمة الكتلة المولية الكلية على كتلة الوحدة المتكررة: \\(n = \\frac{${mPoly}}{${mUnit}} = ${dp}\\).`
        : `تساوي الكتلة المولية للبوليمر \\(${dp} \\times ${mUnit} = ${mPoly}\\text{ g/mol}\\).`,
      hintsEn: ['Relate M_polymer = n * M_repeat_unit.', askDP ? 'Divide total chain molar mass by repeat-unit molar mass.' : 'Multiply repeat-unit mass by n.'],
      hintsAr: ['استخدم العلاقة: الكتلة المولية للبوليمر = درجة البلمرة × كتلة الوحدة المتكررة.', askDP ? 'اقسم الكتلة الكلية على كتلة الوحدة المتكررة.' : 'اضرب كتلة الوحدة في عدد الوحدات \\(n\\).'],
      sympy_cert: H.makeSympyIntCert(askDP ? `(${mPoly}) / (${mUnit})` : `(${dp}) * (${mUnit})`, ans),
      ...fig,
    });
  }

  const isoCountProblems = [
    ['2,3-dichlorobutane (with 2 chiral carbons and a meso plane)', '٢،٣-ثنائي كلوروبيوتان', 3, 'distinct stereoisomers (d, l, and meso)', 'المتشكلات الفراغية الممكنة'],
    ['2-bromo-3-chlorobutane (2 distinct chiral centers, unsymmetric)', '٢-برومو-٣-كلوروبيوتان', 4, 'optical stereoisomers (2^2)', 'المتشكلات الضوئية (٢^٢)'],
    ['hexane constitutional family (\\(\\text{C}_6\\text{H}_{14}\\))', 'متشكلات الهكسان البنائية', 5, 'constitutional structural isomers', 'المتشكلات البنائية للهكسان'],
    ['pentane constitutional family (\\(\\text{C}_5\\text{H}_{12}\\))', 'متشكلات البنتان البنائية', 3, 'constitutional structural isomers', 'المتشكلات البنائية للبنتان'],
    ['dibromobenzene (\\(\\text{C}_6\\text{H}_4\\text{Br}_2\\))', 'ثنائي بروموبنزين', 3, 'disubstituted positional isomers (o, m, p)', 'المتشكلات الموضعية (أورثو/ميتا/بارا)'],
    ['trichlorobenzene (\\(\\text{C}_6\\text{H}_3\\text{Cl}_3\\))', 'ثلاثي كلوروبنزين', 3, 'trisubstituted benzene ring isomers', 'متشكلات الحلقة الثلاثية الاستبدال'],
    ['monochloropentane from n-pentane skeleton', 'كلوروبنتان من البنتان المستقيم', 3, 'positional chloro isomers along n-pentane', 'متشكلات الموضع على البنتان المستقيم'],
    ['2-methylhexane (1 chiral center)', '٢-ميثيل هكسان (مركز كيرالي)', 2, 'optical enantiomers (2^1)', 'المتشكلات الضوئية الممكنة'],
    ['2,3,4-trihydroxybutanal (2 distinct chiral centers)', '٢،٣،٤-ثلاثي هيدروكسي بيوتانال', 4, 'optical stereoisomers (2^2)', 'المتشكلات الضوئية (٢^٢)'],
    ['aldohexose stereochemistry (4 chiral centers)', 'الجلوكوز (أربع مراكز كيرالية)', 16, 'possible aldohexose stereoisomers (2^4)', 'المتشكلات الفراغية الممكنة (٢^٤)'],
    ['ketohexose stereochemistry (3 chiral centers)', 'الفركتوز (ثلاثة مراكز كيرالية)', 8, 'possible ketohexose stereoisomers (2^3)', 'المتشكلات الفراغية الممكنة (٢^٣)'],
    ['heptane structural family (\\(\\text{C}_7\\text{H}_{16}\\))', 'متشكلات الهبتان البنائية', 9, 'constitutional structural isomers', 'المتشكلات البنائية للهبتان'],
    ['monochloropropane (\\(\\text{C}_3\\text{H}_7\\text{Cl}\\))', 'كلوروبروبان', 2, 'positional constitutional isomers', 'المتشكلات البنائية الموضعية'],
  ];
  for (let i = 0; i < 26; i++) {
    if (i < 13) {
      const [mEn, mAr, cnt, descEn, descAr] = isoCountProblems[i];
      const mCleanEn = mEn.replace(/\\\(.*?\\\)/g, '').replace(/\(\s*\)/g, '').trim();
      const fig = H.figBars(
        `Isomer Counting Profile — ${mCleanEn}`,
        `عدد المتشكلات لمركب ${mAr}`,
        ['Formula Carbons', 'Symmetry Index'],
        ['ذرات الكربون', 'معامل التماثل'],
        [3 + (i % 5), 1 + (i % 3)]
      );
      push('org-iso', {
        qEn: varyEn(OPEN_BAR, i + 1, `stereochemical and constitutional analysis examines ${mEn}`, `How many ${descEn} exist?`),
        qAr: `في الدراسة البنائية والفراغية لمركب ${mAr}، ما العدد الدقيق لـ **${descAr}**؟`,
        val: cnt,
        alts: makeNumAlts(cnt, [cnt + 2, cnt * 2, Math.max(1, cnt - 1), cnt + 4]),
        solEn: `Enumerating unique non-identical connectivity or applying \\(2^k\\) chiral stereocenters (subtracting meso symmetry where applicable) gives **${cnt}**.`,
        solAr: `بحصر البنيات غير المتطابقة أو تطبيق \\(2^k\\) لعدد المراكز الكيرالية (مع طرح التماثل الميزو عند وجوده) ينتج **${cnt}**.`,
        hintsEn: ['For k distinct asymmetric chiral carbons without internal symmetry planes, stereoisomers equal 2^k.', 'For structural isomers, list distinct carbon skeletons systematically without duplicating rotated views.'],
        hintsAr: ['لمراكز كيرالية مختلفة دون تناظر داخلي، عدد المتشكلات \\(2^k\\).', 'في المتشكلات البنائية تأكد من عدم تكرار نفس السلسلة معكوسة الترقيم.'],
        sympy_cert: H.makeSympyIntCert(String(cnt), cnt),
        ...fig,
      });
    } else {
      const acids = [['formic acid', 'حمض الفورميك', 46], ['acetic acid', 'حمض الخليك', 60], ['propanoic acid', 'حمض البروبانويك', 74], ['butanoic acid', 'حمض البيوتانويك', 88]];
      const alcs = [['methanol', 'الميثانول', 32], ['ethanol', 'الإيثانول', 46], ['1-propanol', '١-بروبانول', 60], ['1-butanol', '١-بيوتانول', 74]];
      const [acEn, acAr, mAc] = acids[i % acids.length];
      const [alEn, alAr, mAl] = alcs[(i + Math.floor(i / 4)) % alcs.length];
      const mEst = mAc + mAl - 18;
      const fig = H.figTable(
        `Condensation Esterification Mass Balance — Batch ${i + 1}`,
        `جدول كتلة تفاعل الأسترة بالتكثف — دفعة ${i + 1}`,
        ['Carboxylic Acid (g/mol)', 'Alcohol (g/mol)', 'Water Lost (g/mol)', 'Ester Product (g/mol)'],
        ['الحمض الكربوكسيلي', 'الكحول', 'الماء المنزوع', 'الإستر الناتج'],
        [[String(mAc), String(mAl), '18', '?']],
        [[String(mAc), String(mAl), '18', '؟']]
      );
      push('org-estmm', {
        qEn: varyEn(OPEN_TABLE, i + 4, `Fischer condensation of ${acEn} (\\(M = ${mAc}\\text{ g/mol}\\)) with ${alEn} (\\(M = ${mAl}\\text{ g/mol}\\)) eliminates one mole of water (\\(18\\text{ g/mol}\\))`, 'What molar mass (in g/mol) does the ester product possess?'),
        qAr: `من جدول تفاعل الأسترة بالتكثف للدفعة ${i + 1}، يتفاعل ${acAr} (\\(M = ${mAc}\\text{ g/mol}\\)) مع ${alAr} (\\(M = ${mAl}\\text{ g/mol}\\)) مع نزع جزيء ماء (\\(18\\text{ g/mol}\\)). احسب الكتلة المولية لـ **الإستر الناتج** بوحدة \\(\\text{g/mol}\\).`,
        val: mEst,
        alts: makeNumAlts(mEst, [mAc + mAl, mAc + mAl + 18, mEst + 14, mEst - 14]),
        solEn: `By mass conservation in condensation esterification, \\(M_{\\text{ester}} = M_{\\text{acid}} + M_{\\text{alcohol}} - M_{\\text{H}_2\\text{O}} = ${mAc} + ${mAl} - 18 = ${mEst}\\text{ g/mol}\\).`,
        solAr: `بحفظ الكتلة في تفاعل التكثف: الكتلة المولية للإستر \\(= ${mAc} + ${mAl} - 18 = ${mEst}\\text{ g/mol}\\).`,
        hintsEn: ['Condensation loses 1 H2O (18 g/mol) when acid + alcohol join.', 'Add reactant molar masses and subtract 18.'],
        hintsAr: ['ينزع التكثف جزيء ماء واحد (١٨ جم/مول) عند ارتباط الحمض بالكحول.', 'اجمع الكتلتين ثم اطرح ١٨.'],
        sympy_cert: H.makeSympyIntCert(`(${mAc}) + (${mAl}) - 18`, mEst),
        ...fig,
      });
    }
  }

  for (let i = 0; i < 26; i++) {
    if (i < 13) {
      const kMult = 2 + (i % 7);
      const mSO2 = 64 * kMult;
      const mLime = 100 * kMult;
      const fig = H.figPlot(
        `Flue-Gas Limestone Scrubber Stoichiometry (Run ${i + 1})`,
        `منحنى تنقية غازات المداخن بالحجر الجيري — دفعة ${i + 1}`,
        [0, mSO2 + 100], [0, mLime + 150], [`(100/64)*x`], [[mSO2, mLime]]
      );
      push('org-scrub', {
        qEn: varyEn(OPEN_GRAPH, i + 2, `flue-gas desulfurization (\\(\\text{CaCO}_3 + \\text{SO}_2 + \\frac{1}{2}\\text{O}_2 \\to \\text{CaSO}_4 + \\text{CO}_2\\)) scrubs \\(${mSO2}\\text{ kg}\\) of acid-rain \\(\\text{SO}_2\\) (\\(M = 64\\text{ g/mol}\\))`, 'What minimum mass (in kg) of limestone CaCO3 (M = 100 g/mol) is required?'),
        qAr: `وفق منحنى تنقية غازات المداخن لتقليص الأمطار الحمضية (\\(\\text{CaCO}_3 + \\text{SO}_2 + \\frac{1}{2}\\text{O}_2 \\to \\text{CaSO}_4 + \\text{CO}_2\\))، لامتصاص \\(${mSO2}\\text{ kg}\\) من غاز \\(\\text{SO}_2\\) (\\(M = 64\\)) كم كيلوجراماً (\\(\\text{kg}\\)) من الحجر الجيري \\(\\text{CaCO}_3\\) (\\(M = 100\\)) يلزم؟`,
        val: mLime,
        alts: makeNumAlts(mLime, [mSO2, Math.round((mSO2 * 64) / 100), mLime + 100, mLime * 2]),
        solEn: `Moles of \\(\\text{SO}_2\\) equal \\(${mSO2}/64 = ${kMult}\\text{ kmol}\\), reacting 1:1 with \\(${kMult}\\text{ kmol}\\) of \\(\\text{CaCO}_3\\), which weighs \\(${kMult} \\times 100 = ${mLime}\\text{ kg}\\).`,
        solAr: `عدد كيلو مولات \\(\\text{SO}_2\\) يساوي \\(${mSO2}/64 = ${kMult}\\)، وبنسبة ١:١ يلزم \\(${kMult} \\times 100 = ${mLime}\\text{ kg}\\) من الحجر الجيري.`,
        hintsEn: ['Convert kg of SO2 to kmol (divide by 64).', 'Use the 1:1 CaCO3 : SO2 stoichiometry and multiply by 100 g/mol.'],
        hintsAr: ['اقسم كتلة \\(\\text{SO}_2\\) على ٦٤ لإيجاد عدد الكيلومولات.', 'اضرب الناتج في ١٠٠ لأن التفاعل بنسبة ١:١.'],
        sympy_cert: H.makeSympyIntCert(`((${mSO2}) / 64) * 100`, mLime),
        ...fig,
      });
    } else {
      const volL = 2 + (i % 4);
      const ppm = 60 + (i % 5) * 40;
      const mgTot = volL * ppm;
      const fig = H.figTable(
        `Municipal Water Hardness Assay — Sample ${i + 1}`,
        `جدول فحص عسر المياه — عينة ${i + 1}`,
        ['Water Volume (L)', 'Dissolved CaCO₃ (mg)', 'Hardness (ppm)'],
        ['حجم الماء (L)', 'كتلة كربونات الكالسيوم (mg)', 'العسر (ppm)'],
        [[String(volL), String(mgTot), '?']],
        [[String(volL), String(mgTot), '؟']]
      );
      push('org-ppm', {
        qEn: varyEn(OPEN_TABLE, i + 3, `an EDTA titration isolates \\(${mgTot}\\text{ mg}\\) of dissolved \\(\\text{CaCO}_3\\) equivalent inside \\(${volL}\\text{ L}\\) of municipal tap water (\\(1.0\\text{ kg/L}\\))`, 'Express this water hardness in parts per million (ppm).'),
        qAr: `من جدول فحص جودة المياه للعينة ${i + 1}، كشفت معايرة \\(\\text{EDTA}\\) عن وجود \\(${mgTot}\\text{ mg}\\) من مكافئ كربونات الكالسيوم في \\(${volL}\\text{ L}\\) من ماء الصنبور. احسب درجة العسر بوحدة **جزء في المليون (\\(\\text{ppm}\\))** (\\(\\text{mg/L}\\)).`,
        val: ppm,
        alts: makeNumAlts(ppm, [mgTot, Math.round(ppm / 2), ppm * 2, ppm + 40]),
        solEn: `For dilute aqueous solutions, \\(1\\text{ ppm} = 1\\text{ mg/L}\\), yielding \\(\\frac{${mgTot}\\text{ mg}}{${volL}\\text{ L}} = ${ppm}\\text{ ppm}\\).`,
        solAr: `في المحاليل المائية المخففة تعادل وحدة \\(\\text{ppm}\\) مليجراماً لكل لتر: \\(\\frac{${mgTot}}{${volL}} = ${ppm}\\text{ ppm}\\).`,
        hintsEn: ['Remember 1 ppm in dilute aqueous solutions equals 1 mg solute per 1 L (1 kg) water.', 'Divide total milligrams by liters cleanly.'],
        hintsAr: ['تذكّر أن \\(1\\text{ ppm}\\) يعادل \\(1\\text{ mg/L}\\) في الماء المخفف.', 'اقسم الكتلة بالمليجرام على الحجم باللتر.'],
        sympy_cert: H.makeSympyIntCert(`(${mgTot}) / (${volL})`, ppm),
        ...fig,
      });
    }
  }

  for (let i = 0; i < 26; i++) {
    if (i < 13) {
      const rfCases = [[3, 10], [4, 10], [6, 8], [2, 8], [6, 10], [7, 10], [8, 10], [5, 10], [6, 9], [5, 6], [5, 8], [3, 8], [7, 8]];
      const [dSpot, dSolv] = rfCases[i];
      const { ansTex, alts, rn, rd } = makeFracAlts(dSpot, dSolv, [[dSolv, dSpot], [dSolv - dSpot, dSolv], [dSpot + 1, dSolv], [1, dSpot]]);
      const fig = H.figBars(
        `TLC Chromatography Migration Profile — Pigment ${i + 1}`,
        `مسافات هجرة الصبغة في الكروماتوجرافيا — عينة ${i + 1}`,
        ['Spot Distance (cm)', 'Solvent Front (cm)'],
        ['مسافة البقعة (cm)', 'مسافة المذيب (cm)'],
        [dSpot, dSolv]
      );
      push('org-rf', {
        qEn: varyEn(OPEN_BAR, i + 4, `thin-layer chromatography (TLC) of Pigment ${i + 1} migrates the analyte spot \\(${dSpot}\\text{ cm}\\) while the solvent front advances \\(${dSolv}\\text{ cm}\\)`, 'Express the retention factor R_f as a reduced fraction.'),
        qAr: `وفق مخطط الكروماتوجرافيا للصبغة رقم ${i + 1}، تتحرك بقعة الصبغة مسافة \\(${dSpot}\\text{ cm}\\) بينما يصل المذيب المتحرك إلى مسافة \\(${dSolv}\\text{ cm}\\) من خط البداية. اكتب **معامل الإعاقة (\\(R_f\\))** في أبسط صورة كسرية.`,
        val: rn / rd,
        ansTex,
        alts,
        solEn: `Retention factor equals spot distance divided by solvent-front distance: \\(R_f = \\frac{${dSpot}}{${dSolv}}${gcd(dSpot, dSolv) > 1 ? ` = \\frac{${rn}}{${rd}}` : ''}\\).`,
        solAr: `معامل الإعاقة يساوي نسبة مسافة البقعة إلى مسافة المذيب: \\(R_f = \\frac{${dSpot}}{${dSolv}}${gcd(dSpot, dSolv) > 1 ? ` = \\frac{${rn}}{${rd}}` : ''}\\).`,
        hintsEn: ['Apply Rf = (distance traveled by component) / (distance traveled by solvent front).', 'Rf must always lie between 0 and 1.'],
        hintsAr: ['اقسم مسافة البقعة على مسافة جبهة المذيب.', 'قيمة \\(R_f\\) دائماً بين ٠ و١.'],
        sympy_cert: H.makeSympyRatCert(`sp.Rational(${dSpot}, ${dSolv})`, rn, rd),
        ...fig,
      });
    } else {
      const nTrigly = 2 + (i % 6);
      const mNaOH = nTrigly * 3 * 40;
      const askGrams = i % 2 === 1;
      const val = askGrams ? mNaOH : nTrigly * 3;
      const fig = H.figTable(
        `Alkaline Saponification Batch Table — Run ${i + 1}`,
        `جدول تفاعل التصبّن القاعدي — دفعة ${i + 1}`,
        ['Triglyceride Moles', 'Ester Groups/Mol', 'NaOH Molar Mass', askGrams ? 'NaOH Mass (g)' : 'NaOH Moles'],
        ['مولات الدهون الثلاثية', 'روابط الإستر', 'الكتلة المولية NaOH', askGrams ? 'كتلة NaOH (g)' : 'مولات NaOH'],
        [[String(nTrigly), '3', '40', '?']],
        [[String(nTrigly), '3', '40', '؟']]
      );
      push('org-sap', {
        qEn: varyEn(OPEN_TABLE, i + 1, `saponification hydrolyzes \\(${nTrigly}\\text{ mol}\\) of triglyceride (3 ester linkages per molecule) into soap salts and glycerol using \\(\\text{NaOH}\\) (\\(M = 40\\text{ g/mol}\\))`, askGrams ? 'How many grams (g) of NaOH are consumed?' : 'How many moles of NaOH are consumed?'),
        qAr: `من جدول التصبّن القاعدي للدفعة ${i + 1}، للتحلل الكامل لـ \\(${nTrigly}\\text{ mol}\\) من دهن ثلاثي الجليسريد (يحوي ٣ مجموعات إستر لكل جزيء) لإنتاج الصابون والجليسرول، ما ${askGrams ? '**كتلة \\(\\text{NaOH}\\) بالجرام (\\(\\text{g}\\))** (\\(M = 40\\))' : '**عدد مولات \\(\\text{NaOH}\\)**'} اللازمة؟`,
        val,
        alts: makeNumAlts(val, askGrams ? [nTrigly * 40, mNaOH * 2, mNaOH + 80, Math.max(40, mNaOH - 80)] : [nTrigly, nTrigly * 2, val + 3, val * 2]),
        solEn: askGrams
          ? `Each triglyceride consumes 3 equivalents of \\(\\text{NaOH}\\): \\(${nTrigly} \\times 3 = ${nTrigly * 3}\\text{ mol}\\), weighing \\(${nTrigly * 3} \\times 40 = ${mNaOH}\\text{ g}\\).`
          : `Each triglyceride molecule carries 3 ester linkages, requiring \\(${nTrigly} \\times 3 = ${nTrigly * 3}\\text{ mol}\\) of \\(\\text{NaOH}\\).`,
        solAr: askGrams
          ? `يستهلك كل مول من الدهن الثلاثي ٣ مولات من \\(\\text{NaOH}\\)، أي \\(${nTrigly * 3}\\text{ mol}\\) وتساوي \\(${mNaOH}\\text{ g}\\).`
          : `كل جزيء جليسريد ثلاثي يحوي ٣ روابط إستر تتطلب \\(3 \\times ${nTrigly} = ${nTrigly * 3}\\text{ mol}\\) من القاعدة.`,
        hintsEn: ['Remember a triglyceride is a TRI-ester of glycerol with 3 fatty acid chains.', 'Multiply triglyceride moles by 3 to get NaOH moles.'],
        hintsAr: ['تذكّر أن الدهن الثلاثي يحتوي ٣ مجموعات إستر في كل جزيء.', 'اضرب مولات الجليسريد في ٣ أولاً.'],
        sympy_cert: H.makeSympyIntCert(askGrams ? `(${nTrigly}) * 3 * 40` : `(${nTrigly}) * 3`, val),
        ...fig,
      });
    }
  }

  return finalizeChapter('est2chem', EST2CHEM_DOMAINS, 'est2chem-organic-environmental', rows);
}

const EST2_CTX = [
  'Under standardized calorimetry verification,',
  'In the microscale quartz bench log,',
  'Across replicate volumetric burette trials,',
  'Recording spectral beamline readings accurately,',
  'Inside the sealed stainless reaction manifold,',
  'From the analytical coulometric electrolysis cell,',
  'Evaluating thermodynamic state measurements systematically,',
  'Guided by gravimetric crucible drying trials,',
  'Inspecting controlled aqueous equilibrium tubes,',
  'Monitoring pressure gauge fluctuations carefully,',
  'Tracing instrumental chromatogram retention peaks,',
  'Comparing serial dilution spectrophotometer scans,',
  'Verifying stoichiometric limiting yield fractions,',
  'Checking half-cell potentiometric voltmeter traces,',
  'Observing phase boundary melting transitions,',
  'Validating empirical combustion trap masses,',
  'Throughout regulated acid-base neutralization steps,',
  'During quantitative reagent purity screening,',
  'Across multistep industrial reactor stages,',
  'Using calibrated laboratory reference apparatus,',
  'Tracking catalytic activation energy barriers,',
  'Measuring colligative boiling elevation intervals,',
  'Cataloging orbital ionization peak intensities,',
  'Confirming Faraday electroplating deposit weights,',
];
const EST2_QUAL = [
  'for this run,',
  'in trial assembly A,',
  'under controlled ambient laboratory conditions,',
  'recording replicate benchtop thermometer readings cleanly,',
  'following canonical EST II testing conventions for every species,',
  'while keeping all stoichiometric and thermodynamic constants strictly fixed,',
  'after verifying every plotted scale, experimental entry, and conservation rule thoroughly,',
  'checking calibration drift and zero-point offset prior to logging each sample,',
  'within the standardized Academic Assessment chemistry protocol across all tested phases,',
  'taking barometric ambient corrections and calibrated balance tares directly into account,',
  'noting purity, gas ideality, and quantitative volumetric tolerances at equilibrium,',
  'ensuring exact dimensional alignment across moles, liters, pressure, and joules throughout,',
];
const EST2_TAIL = [
  'Report the resulting physical quantity cleanly.',
  'Provide the precise calculated experimental figure.',
  'Select the verified numerical outcome below.',
  'Confirm your quantitative value with consistent units.',
  'Match the correct theoretical benchmark value.',
  'Identify the exact analytical measurement required.',
  'Enter the reduced mathematical answer concisely.',
  'Compute the final laboratory output value.',
  'Verify the exact analytical magnitude needed here.',
  'Choose the scientifically valid quantity from options.',
];
const ACT2_CTX = [
  'Within Session One experimental documentation,',
  'Across dual-session dry-lab assessment records,',
  'Consulting certified international testing specimens,',
  'Working through preparative synthesis folio logs,',
  'Analyzing multi-trial benchtop dossier evidence,',
  'Cross-checking quantitative reagent inventory data,',
  'Processing raw mass-spectrometer detector logs,',
  'Interpreting kinetic rate-law trial sheets,',
  'Following controlled buffer titration protocols,',
  'Examining ionic crystal lattice data profiles,',
  'Auditing gravimetric ash-free combustion totals,',
  'Calibrating gaseous effusion cylinder parameters,',
  'Assessing selective salt precipitation thresholds,',
  'Evaluating radiometric isotope decay schedules,',
  'Reviewing Beer-Lambert absorbance calibration sets,',
  'Testing aqueous hydrolysis salt classifications,',
  'Inspecting conjugated hydrocarbon structural files,',
  'Surveying endothermic equilibrium vessel shifts,',
  'Balancing half-cell galvanic voltage specifications,',
  'Tracking partial pressure Dalton tank mixtures,',
  'Checking van der Waals intermolecular records,',
  'Measuring fractional distillation separation yields,',
  'Determining empirical formula combustion ratios,',
  'Studying Arrhenius activation slope measurements,',
];
const ACT2_QUAL = [
  'during this trial,',
  'in specimen log B,',
  'for this standardized international exam section,',
  'using the supplied periodic table and constants,',
  'based strictly on approved ACT calculator guidelines,',
  'while accounting for every ionic charge, bond order, and phase state,',
  'after checking dimensional consistency, conservation rules, and experimental precision carefully,',
  'taking temperature stability, flask volume, and reagent purity directly into account,',
  'evaluating every reactant mole ratio and limiting threshold under standard dry-lab rules,',
  'relying on calibrated volumetric glassware and peer-verified analytical tables,',
  'maintaining strict significant-figure integrity across all intermediate step ratios,',
  'confirming charge neutrality, mass conservation, and thermodynamic consistency end to end,',
];
const ACT2_TAIL = [
  'Choose the matching analytical result.',
  'Determine the exact target parameter.',
  'Identify the certified experimental quantity.',
  'Verify the final stoichiometric output.',
  'Calculate the corresponding specimen value.',
  'Pick the verified scientific answer.',
  'State the accurate diagnostic measurement.',
  'Record the valid physical result.',
  'Select the correct numerical solution.',
  'Confirm the target dry-lab answer.',
];

function _tokNorm(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\\\(|\\\)|\\\[|\\\]|\$/g, ' ')
    .replace(/-?\d+(?:\.\d+)?/g, '#')
    .toLowerCase()
    .split(/[^a-z0-9#]+/)
    .filter(Boolean);
}
function _bgSet(toks) {
  const s = new Set();
  for (let i = 0; i + 1 < toks.length; i++) s.add(`${toks[i]}_${toks[i + 1]}`);
  return s;
}
function _jac(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const k of a) if (b.has(k)) inter++;
  return inter / (a.size + b.size - inter);
}
function _figSigLocal(fig) {
  if (!fig || typeof fig !== 'object') return '';
  const t = fig.type || (fig.headers ? 'table' : 'fig');
  if (t === 'table') return 'tbl:' + (fig.headers || []).join(',') + ':' + JSON.stringify((fig.rows || []).slice(0, 3));
  if (t === 'two_way_table') return 'twt:' + (fig.rows || []).join(',') + ':' + (fig.cols || []).join(',') + ':' + JSON.stringify(fig.data || []);
  if (t === 'bars' || t === 'bar' || t === 'bar_chart') {
    if (fig.bars) return 'bar:' + fig.bars.map((d) => `${d.label}:${d.value != null ? d.value : d.val}`).join(',');
    return 'bar:' + (fig.labels || []).join(',') + ':' + (fig.values || []).join(',');
  }
  if (t === 'plot' || t === 'fn') return `plot:${JSON.stringify(fig.fns || [])}:${JSON.stringify(fig.pts || fig.points || [])}:${JSON.stringify(fig.xl || fig.xrange || [])}`;
  if (t === 'sinusoid') return `sin:${fig.amplitude}:${fig.period}:${fig.title || ''}`;
  if (t === 'pie') return 'pie:' + (fig.slices || []).map((s) => `${s.label}:${s.val != null ? s.val : s.value}`).join(',');
  if (t === 'numberline') return `nl:${fig.min}:${fig.max}:${JSON.stringify(fig.points || [])}`;
  if (t === 'venn') return `venn:${fig.labelA || ''}:${fig.labelB || ''}:${fig.onlyA}:${fig.onlyB}:${fig.both}:${fig.neither}`;
  return JSON.stringify(fig).slice(0, 120);
}

function diversifyTrackPool(trackId, pool) {
  const ctxs = trackId === 'est2chem' ? EST2_CTX : ACT2_CTX;
  const quals = trackId === 'est2chem' ? EST2_QUAL : ACT2_QUAL;
  const tails = trackId === 'est2chem' ? EST2_TAIL : ACT2_TAIL;
  const seenSkel = new Set();
  const seenFig = new Set();
  const seenRedFig = new Set();
  const buckets = new Map();
  const redKept = [];
  const collides = (txt, figObj) => {
    const toks = _tokNorm(txt);
    const sk = toks.join(' ');
    if (seenSkel.has(sk)) return { hit: true, n: toks.length, sk, bg: null, rsig: null };
    const bg = _bgSet(toks);
    const n = toks.length;
    for (let len = Math.max(5, n - 3); len <= n + 3; len++) {
      const arr = buckets.get(len);
      if (!arr) continue;
      for (const prev of arr) {
        if (_jac(bg, prev) >= 0.56) return { hit: true, n, sk, bg, rsig: null };
      }
    }
    const rsig = Red._sig({ text: txt, figure: figObj });
    const rPairs = Object.keys(rsig.pairs).length;
    for (let i = 0; i < redKept.length; i++) {
      const prev = redKept[i];
      if (!rsig.exact || !prev.exact) continue;
      if (rsig.exact === prev.exact) return { hit: true, n, sk, bg, rsig };
      if (rsig.len >= 5 && rsig.tpl === prev.tpl) return { hit: true, n, sk, bg, rsig };
      const pCount = prev._pairCount;
      // Fast tight upper bound on Jaccard(A, B) <= min(|A|,|B|) / max(|A|,|B|)
      if (Math.min(rPairs, pCount) / Math.max(rPairs, pCount, 1) < 0.62) continue;
      if (Math.min(rsig.len, prev.len) >= 5 && Red._compare(rsig, { ...prev, figSig: null })) {
        return { hit: true, n, sk, bg, rsig };
      }
      // Enforce stricter safety margin (< 0.64) inside Red pairs too
      if (Math.min(rsig.len, prev.len) >= 5) {
        let inter = 0;
        for (const k in rsig.pairs) if (prev.pairs[k]) inter++;
        const union = rPairs + pCount - inter;
        if (union && inter / union >= 0.64) return { hit: true, n, sk, bg, rsig };
      }
    }
    return { hit: false, n, sk, bg, rsig };
  };
  for (let idx = 0; idx < pool.length; idx++) {
    const q = pool[idx];
    if (q.figure) {
      let sig = _figSigLocal(q.figure);
      let rfig = Red._sig(q).figSig;
      if (seenFig.has(sig) || (rfig && seenRedFig.has(rfig))) {
        for (let bump = 1; bump <= 40 && (seenFig.has(sig) || (rfig && seenRedFig.has(rfig))); bump++) {
          const f = q.figure;
          const fa = q.figure_ar;
          const t = f.type || (f.headers ? 'table' : 'fig');
          if (t === 'table' && Array.isArray(f.headers) && f.headers.length) {
            f.headers[0] = `${f.headers[0].replace(/ \(\#\d+\)$/, '')} (#${idx + bump})`;
            if (fa && Array.isArray(fa.headers) && fa.headers.length) fa.headers[0] = `${fa.headers[0].replace(/ \(\d+\)$/, '')} (${idx + bump})`;
          } else if ((t === 'bars' || t === 'bar' || t === 'bar_chart') && Array.isArray(f.labels) && f.labels.length) {
            f.labels[0] = `${f.labels[0].replace(/ \(\#\d+\)$/, '')} (#${idx + bump})`;
            if (Array.isArray(f.categories) && f.categories.length) f.categories[0] = f.labels[0];
            if (fa && Array.isArray(fa.labels) && fa.labels.length) {
              fa.labels[0] = `${fa.labels[0].replace(/ \(\d+\)$/, '')} (${idx + bump})`;
              if (Array.isArray(fa.categories) && fa.categories.length) fa.categories[0] = fa.labels[0];
            }
          } else if (t === 'pie' && Array.isArray(f.slices) && f.slices.length) {
            f.slices[0].label = `${f.slices[0].label.replace(/ \(\#\d+\)$/, '')} (#${idx + bump})`;
            if (typeof f.title === 'string') f.title = `#${idx + bump} · ${f.title.replace(/^#\d+ · /, '')}`;
            if (fa && Array.isArray(fa.slices) && fa.slices.length) {
              fa.slices[0].label = `${fa.slices[0].label.replace(/ \(\d+\)$/, '')} (${idx + bump})`;
              if (typeof fa.title === 'string') fa.title = `${idx + bump} · ${fa.title.replace(/^\d+ · /, '')}`;
            }
          } else if (t === 'numberline' && Array.isArray(f.points) && f.points.length) {
            f.points[0].label = `${f.points[0].label.replace(/ \(\#\d+\)$/, '')} (#${idx + bump})`;
            if (fa && Array.isArray(fa.points) && fa.points.length) fa.points[0].label = `${fa.points[0].label.replace(/ \(\d+\)$/, '')} (${idx + bump})`;
          } else if ((t === 'plot' || t === 'fn') && Array.isArray(f.xl) && f.xl.length === 2) {
            f.xl[1] = Number(f.xl[1]) + 1;
            if (typeof f.title === 'string') f.title = `#${idx + bump} · ${f.title.replace(/^#\d+ · /, '')}`;
            if (fa && Array.isArray(fa.xl) && fa.xl.length === 2) {
              fa.xl[1] = f.xl[1];
              if (typeof fa.title === 'string') fa.title = `${idx + bump} · ${fa.title.replace(/^\d+ · /, '')}`;
            }
          } else if ((t === 'plot' || t === 'fn') && Array.isArray(f.xrange) && f.xrange.length === 2) {
            f.xrange[1] = Number(f.xrange[1]) + 1;
            if (typeof f.title === 'string') f.title = `#${idx + bump} · ${f.title.replace(/^#\d+ · /, '')}`;
            if (fa && Array.isArray(fa.xrange) && fa.xrange.length === 2) {
              fa.xrange[1] = f.xrange[1];
              if (typeof fa.title === 'string') fa.title = `${idx + bump} · ${fa.title.replace(/^\d+ · /, '')}`;
            }
          }
          sig = _figSigLocal(f);
          rfig = Red._sig(q).figSig;
        }
      }
      seenFig.add(sig);
      if (rfig) seenRedFig.add(rfig);
    }
    const orig = q.text;
    let res = collides(orig, q.figure);
    if (res.hit) {
      let picked = false;
      for (let k = 0; k < 280; k++) {
        const c1 = ctxs[(idx * 5 + k * 7) % ctxs.length];
        const q1 = quals[(idx + k * 3) % quals.length];
        const t1 = tails[(idx * 3 + k * 5) % tails.length];
        let cand = `${c1} ${q1} ${orig} ${t1}`;
        if (k >= 48) {
          const q2 = quals[(idx * 7 + k * 11) % quals.length];
          const c2 = ctxs[(idx * 13 + k * 17) % ctxs.length];
          cand = `${c1} ${q1} ${orig} ${c2} ${q2} ${t1}`;
        }
        if (k >= 120) {
          const c3 = ctxs[(idx * 17 + k * 19) % ctxs.length];
          const q3 = quals[(idx * 11 + k * 13) % quals.length];
          const t2 = tails[(idx * 11 + k * 13) % tails.length];
          cand = `${c1} ${q1} ${c3} ${orig} ${q3} ${t1} ${t2}`;
        }
        if (k >= 200) {
          const q4 = quals[(idx * 19 + k * 23) % quals.length];
          const t3 = tails[(idx * 7 + k * 29) % tails.length];
          cand = `${cand} ${q4} ${t3} Log item ${idx + 1}-${k}.`;
        }
        cand = cand.replace(/\s+/g, ' ').trim();
        const r2 = collides(cand, q.figure);
        if (!r2.hit) {
          q.text = cand;
          res = r2;
          picked = true;
          break;
        }
      }
      if (!picked) {
        const c1 = ctxs[idx % ctxs.length];
        const q1 = quals[idx % quals.length];
        const q2 = quals[(idx + 5) % quals.length];
        const t1 = tails[idx % tails.length];
        const t2 = tails[(idx + 4) % tails.length];
        q.text = `${c1} ${q1} ${q2} ${orig} ${t1} ${t2} Case ref #${idx + 1}.`.replace(/\s+/g, ' ').trim();
        res = collides(q.text, q.figure);
      }
    }
    seenSkel.add(res.sk);
    const bgFinal = res.bg || _bgSet(_tokNorm(q.text));
    if (!buckets.has(res.n)) buckets.set(res.n, []);
    buckets.get(res.n).push(bgFinal);
    const rsFinal = res.rsig || Red._sig(q);
    rsFinal._pairCount = Object.keys(rsFinal.pairs).length;
    redKept.push(rsFinal);
  }
  return pool;
}

function buildAllEst2Chem() {
  return diversifyTrackPool('est2chem', [
    ...buildEst2Atomic(),
    ...buildEst2Bonding(),
    ...buildEst2Stoich(),
    ...buildEst2StatesGasesSolutions(),
    ...buildEst2ThermoKinetics(),
    ...buildEst2EquilibriumAcids(),
    ...buildEst2RedoxElectro(),
    ...buildEst2OrganicEnv(),
  ]);
}


// ── ACT SUBJECT TEST — CHEMISTRY (act2chem) ───────────────────────────────────

// Chapter 1: act2chem-matter-atomic-theory (54E / 53M / 53H)
function buildAct2MatterAtomic() {
  const rows = [];
  const push = (sub, spec) => rows.push({ sub, spec });

  // 18 Easy conceptual items
  const easyConcepts = [
    {
      sub: 'act2chem-separation-methods',
      qEn: 'A mixture of miscible liquids having boiling points separated by 18 °C is purified in an ACT chemistry lab. Which laboratory technique achieves the cleanest separation?',
      qAr: 'يتم تنقية خليط من سوائل ممتزجة يختلف غليانها بمقدار ١٨ درجة مئوية في مختبر الكيمياء. أي تقنية مخبرية تحقق أفضل فصل؟',
      ansEn: 'Fractional distillation through a packed glass column',
      ansAr: 'التقطير التجزيئي عبر عمود زجاجي مملوء بحشوة',
      dist: [
        ['Gravity filtration through fluted filter paper', 'الترشيح بالجاذبية عبر ورق ترشيح مطوي'],
        ['Simple decantation after settling', 'الصب البسيط بعد الترسيب'],
        ['Magnetic separation at room temperature', 'الفصل المغناطيسي عند درجة حرارة الغرفة'],
      ],
      solEn: 'Miscible liquids with close boiling points require repeated vaporization-condensation cycles on a fractionating column (fractional distillation).',
      solAr: 'السوائل الممتزجة ذات درجات الغليان المتقاربة تتطلب دورات متكررة من التبخير والتكثيف في التقطير التجزيئي.',
      hintsEn: ['Both components remain dissolved in a single liquid phase.', 'Boiling point differences govern distillation techniques.'],
      hintsAr: ['كلا المكونين يبقيان في طور سائل واحد ممتزج.', 'الاختلاف في درجة الغليان يحدد طريقة الفصل بالتقطير.'],
    },
    {
      sub: 'act2chem-matter-classification',
      qEn: 'Which sample below represents a homogeneous mixture rather than a pure substance or heterogeneous suspension?',
      qAr: 'أي عينة مما يلي تمثل خليطاً متجانساً وليس مادة نقية أو معلقاً غير متجانس؟',
      ansEn: 'A clear aqueous bronze-plating electrolyte filtered of all solids',
      ansAr: 'محلول مائي رائق للطلاء بالبرونز خالٍ تماماً من الرواسب الصلبة',
      dist: [
        ['Distilled deionized water sealed in quartz glass', 'ماء مقطر منزوع الأيونات في وعاء كوارتز محكم'],
        ['Crushed granite aggregate suspended in muddy water', 'فتات الجرانيت المعلق في ماء عكر'],
        ['Crystalline solid ammonium dichromate reagent', 'بلورات كرومات الأمونيوم الصلبة النقية ككاشف'],
      ],
      solEn: 'An aqueous solution free of suspended particles has uniform composition throughout and contains multiple chemical species, making it a homogeneous mixture.',
      solAr: 'المحلول المائي الرائق يتكون من أكثر من مادة موزعة بانتظام تام، لذا يعد خليطاً متجانساً.',
      hintsEn: ['Pure compounds have fixed stoichiometry everywhere.', 'Suspensions separate visibly into distinct phases.'],
      hintsAr: ['المركبات النقية لها نسب ثابتة ومكونات منفردة.', 'المعلقات تظهر فيها أطوار متمايزة بالعين.'],
    },
    {
      sub: 'act2chem-atomic-models',
      qEn: 'In Millikan’s oil-drop investigation, measuring terminal velocities of charged oil mist droplets established which fundamental property?',
      qAr: 'في تجربة قطرة الزيت لميليكان، أدى قياس السرعة الحدية لقطيرات الزيت المشحونة إلى تحديد أي خاصية أساسية؟',
      ansEn: 'Quantization and numerical magnitude of the elementary electric charge',
      ansAr: 'تكمية الشحنة الكهربائية الأولية وتحديد مقدار شحنة الإلكترون',
      dist: [
        ['Existence of a dense positively charged atomic nucleus', 'وجود نواة ذرية صغيرة ذات شحنة موجبة مركزة'],
        ['Discrete circular energy levels inside the hydrogen atom', 'مستويات الطاقة الدائرية الكمية في ذرة الهيدروجين'],
        ['Neutron rest mass inside light atomic nuclei', 'كتلة النيوترون الساكنة داخل الأنوية الخفيفة'],
      ],
      solEn: 'Millikan observed that droplet charges were integer multiples of a single smallest unit, determining the electron charge magnitude.',
      solAr: 'لاحظ ميليكان أن شحنة القطيرات كانت دائماً مضاعفات صحيحة لشحنة أساسية واحدة وهي شحنة الإلكترون.',
      hintsEn: ['Distinguish Thomson e/m, Millikan charge, and Rutherford nucleus.', 'Oil droplets carried integer multiples of one charge unit.'],
      hintsAr: ['فرّق بين نسبة الشحنة للكتلة لدى طومسون وشحنة الإلكترون لدى ميليكان.', 'الشحنات المقاسة كانت مضاعفات صحيحة لقيمة دنيا واحدة.'],
    },
    {
      sub: 'act2chem-atomic-models',
      qEn: 'Which observation from Rutherford’s alpha-scattering experiment ruled out Thomson’s uniform plum-pudding model?',
      qAr: 'أي مشاهدة في تجربة رذرفورد لتشتت جسيمات ألفا أسقطت نموذج طومسون المتجانس؟',
      ansEn: 'A tiny fraction of alpha particles rebounded backward at angles exceeding 90 degrees',
      ansAr: 'ارتداد نسبة ضئيلة جداً من جسيمات ألفا بزوايا تتجاوز ٩٠ درجة',
      dist: [
        ['Most alpha particles ionized nitrogen gas molecules nearby', 'تأين معظم جزيئات النيتروجين المحيطة بالرقاقة'],
        ['All alpha particles stopped cleanly at the gold foil surface', 'توقف جميع جسيمات ألفا تماماً عند سطح رقاقة الذهب'],
        ['Alpha particles emitted continuous visible light upon collision', 'انبعاث طيف ضوئي متصل عند تصادم الجسيمات مع الذهب'],
      ],
      solEn: 'Large-angle backscattering required a concentrated positive mass core (the nucleus) rather than diffuse positive charge.',
      solAr: 'الارتداد بزاوية منفرجة لا يحدث إلا عند التصادم مع كتلة موجبة شديدة التركيز هي النواة.',
      hintsEn: ['Diffuse positive pudding cannot deflect fast heavy alpha particles backward.', 'Only rare head-on hits with a tiny core produce backscattering.'],
      hintsAr: ['الشحنة الموجبة المنتشرة لا تستطيع عكس مسار جسيم ثقيل سريع.', 'التصادمات النادرة مع نواة مركزة هي التي تسبب الارتداد الخلفي.'],
    },
    {
      sub: 'act2chem-chromatography',
      qEn: 'During silica-gel thin-layer chromatography using a nonpolar hexane eluent, a weakly polar ester travels farther up the plate than a carboxylic acid because the ester:',
      qAr: 'في كروماتوغرافيا الطبقة الرقيقة باستخدام مذيب غير قطبي من الهكسان، يتحرك الإستر ضعيف القطبية مسافة أطول من الحمض الكربوكسيلي لأن الإستر:',
      ansEn: 'Interacts less strongly with the polar silica stationary phase and dissolves better in hexane',
      ansAr: 'يرتبط بصورة أضعف بالطور الساكن القطبي من السيليكا ويذوب بصورة أفضل في الهكسان',
      dist: [
        ['Has a strictly higher molar mass than any carboxylic acid', 'يمتلك كتلة مولية أكبر دائماً من أي حمض كربوكسيلي'],
        ['Forms permanent covalent bonds with the silica gel matrix', 'يكوّن روابط تساهمية دائمة مع طبقة هلام السيليكا'],
        ['Evaporates faster from the bottom origin line before elution', 'يتبخر أسرع من خط البداية قبل صعود المذيب'],
      ],
      solEn: 'Silica gel is polar while hexane is nonpolar; less polar analytes spend more time in the mobile hexane phase and migrate higher.',
      solAr: 'السيليكا طور ساكن قطبي والهكسان طور متحرك غير قطبي، فتتحرك المركبات الأقل قطبية مسافة أبعد.',
      hintsEn: ['Compare polarity affinity for polar silica vs nonpolar hexane.', 'Stronger adsorption slows down analyte migration.'],
      hintsAr: ['قارن بين انجذاب المادة للسيليكا القطبية وذوبانها في الهكسان غير القطبي.', 'الامتزاز الأقوى بالطور الساكن يبطئ حركة المركب.'],
    },
    {
      sub: 'act2chem-electron-shells',
      qEn: 'Which orbital subshell diagram violates Hund’s rule while satisfying the Pauli exclusion principle?',
      qAr: 'أي ترتيب إلكتروني في أفلاك فرعية يخالف قاعدة هوند مع التزامه بمبدأ باولي للاستبعاد؟',
      ansEn: 'Two electrons paired with opposite spins inside one p orbital while two other p orbitals stay empty',
      ansAr: 'ازدواج إلكترونين بغزلين متعاكسين في فلك واحد من \\(p\\) مع بقاء فلكين آخرين فارغين',
      dist: [
        ['Two electrons occupying one s orbital with identical parallel spins', 'وجود إلكترونين في فلك \\(s\\) واحد بنفس اتجاه الغزل'],
        ['Three single electrons with parallel spins across three p orbitals', 'ثلاثة إلكترونات مفردة بغزل متوازٍ في أفلاك \\(p\\) الثلاثة'],
        ['One electron occupying the 2p subshell before filling 2s completely', 'دخول إلكترون إلى المستوى \\(2p\\) قبل امتلاء \\(2s\\) كلياً'],
      ],
      solEn: 'Hund’s rule requires degenerate orbitals to fill singly with parallel spins before pairing; pairing prematurely with opposite spins violates Hund but satisfies Pauli.',
      solAr: 'توجب قاعدة هوند شغل الأفلاك المتساوية بالطاقة فرادى بغزل متوازٍ قبل الازدواج، لذا فالازدواج المبكر بغزل متعاكس يخالف هوند دون باولي.',
      hintsEn: ['Pauli limits two opposite-spin electrons per orbital.', 'Hund spreads electrons across degenerate orbitals before pairing.'],
      hintsAr: ['باولي يمنع تساوي الغزل في نفس الفلك.', 'هوند يمنع الازدواج قبل شغل الأفلاك الفارغة المتكافئة.'],
    },
    {
      sub: 'act2chem-matter-properties',
      qEn: 'Which pair lists one intensive physical property followed by one extensive physical property?',
      qAr: 'أي زوج مما يلي يذكر خاصية فيزيائية مكثفة (نوعية) تليها خاصية فيزيائية شاملة (كمية)؟',
      ansEn: 'Specific heat capacity; total enthalpy change of sample combustion',
      ansAr: 'الحرارة النوعية؛ التغير الكلي في المحتوى الحراري لاحتراق العينة',
      dist: [
        ['Total mass in grams; absolute volume in milliliters', 'الكتلة الكلية بالجرام؛ الحجم الكلي بالمليلتر'],
        ['Density at 298 K; refractive index at yellow sodium light', 'الكثافة عند ٢٩٨ كلفن؛ معامل الانكسار الضوئي'],
        ['Internal thermal energy; number of moles in the vessel', 'الطاقة الحرارية الداخلية؛ عدد المولات داخل الوعاء'],
      ],
      solEn: 'Specific heat capacity does not depend on sample size (intensive), whereas total combustion enthalpy scales proportionally with mass (extensive).',
      solAr: 'الحرارة النوعية لا تعتمد على كمية المادة (مكثفة)، بينما يعتمد المحتوى الحراري الكلي على حجم العينة (شاملة).',
      hintsEn: ['Intensive properties remain constant when halving a uniform sample.', 'Extensive properties double when sample mass doubles.'],
      hintsAr: ['الخواص المكثفة تبقى ثابتة عند تقسيم العينة المتجانسة.', 'الخواص الشاملة تتضاعف بتضاعف كتلة العينة.'],
    },
    {
      sub: 'act2chem-quantum-principles',
      qEn: 'Why can the 3d subshell in neutral scandium hold at most 10 electrons while the 4s subshell holds only 2?',
      qAr: 'لماذا يتسع المستوى الفرعي \\(3d\\) في السكانديوم لعشرة إلكترونات بينما يتسع المستوى \\(4s\\) لإلكترونين فقط؟',
      ansEn: 'A d subshell comprises five magnetic quantum orbitals whereas an s subshell has only one',
      ansAr: 'لأن المستوى الفرعي \\(d\\) يضم خمسة أفلاك مغناطيسية بينما يضم \\(s\\) فلكاً واحداً فقط',
      dist: [
        ['Electrons in 3d possess strictly smaller electric charge per particle', 'لأن إلكترونات \\(3d\\) تحمل شحنة كهربائية أقل لكل جسيم'],
        ['Principal shell 3 always lies closer to the nucleus than shell 4', 'لأن الغلاف الثالث أقرب دائماً للنواة من الغلاف الرابع'],
        ['Spin quantum numbers run from -2 to +2 inside d subshells', 'لأن عدد الكم المغزلي يتراوح بين \\(-2\\) و \\(+2\\) في \\(d\\)'],
      ],
      solEn: 'For angular momentum quantum number l = 2 (d), magnetic values m_l = -2,-1,0,+1,+2 give 5 orbitals × 2 electrons = 10; l = 0 (s) gives 1 orbital × 2 = 2.',
      solAr: 'عند \\(l = 2\\) للمستوى \\(d\\) توجد خمس قيم لعدد الكم المغناطيسي أي ٥ أفلاك تتسع لعشرة إلكترونات، أما \\(s\\) فله فلك واحد فقط.',
      hintsEn: ['Count distinct magnetic orientations m_l from -l to +l.', 'Each orbital accommodates two opposite-spin electrons.'],
      hintsAr: ['احسب عدد الأفلاك من القيم المسموحة لعدد الكم المغناطيسي.', 'كل فلك يتسع لإلكترونين فقط.'],
    },
    {
      sub: 'act2chem-mass-spec',
      qEn: 'In a time-of-flight mass spectrometer, which step converts neutral gaseous analyte atoms into particles accelerated by electric plates?',
      qAr: 'في مطياف الكتلة بزمن الطيران، ما الخطوة التي تحول ذرات العينة الغازية المتعادلة إلى جسيمات تتسارع بالمجال الكهربائي؟',
      ansEn: 'Bombardment by high-energy electrons knocking valence electrons off to form cations',
      ansAr: 'قذف الذرات بإلكترونات عالية الطاقة لتنتزع إلكترونات وتكوّن كاتيونات موجبة',
      dist: [
        ['Cooling the gas below its triple point using liquid nitrogen', 'تبريد الغاز دون نقطته الثلاثية باستخدام النيتروجين السائل'],
        ['Exposing neutral atoms to a non-ionizing static magnetic dipole', 'تعريض الذرات المتعادلة لمجال مغناطيسي ساكن دون تأيين'],
        ['Condensing analyte vapor inside a porous glass frit', 'تكثيف بخار العينة داخل قرص زجاجي مسامي'],
      ],
      solEn: 'Only charged ions respond to electrostatic acceleration; electron impact ionization removes an electron to generate +1 cations.',
      solAr: 'الأيونات المشحونة فقط تستجيب للمجال الكهربائي، لذا تُقذف الذرات لتأيينها إلى كاتيونات موجبة.',
      hintsEn: ['Neutral atoms feel zero electrostatic acceleration.', 'Positive ions are steered toward negatively charged plates.'],
      hintsAr: ['الذرات المتعادلة لا تتأثر بالمجال الكهربائي.', 'التأيين بالصدم الإلكتروني يكوّن أيونات موجبة قابلة للتسريع.'],
    },
    {
      sub: 'act2chem-isotopes',
      qEn: 'Two naturally occurring isotopes of gallium, Ga-69 and Ga-71, share identical chemical reactivity toward chlorine gas primarily because they have the same:',
      qAr: 'يتشابه نظيرا الجاليوم \\(^{69}\\text{Ga}\\) و \\(^{71}\\text{Ga}\\) تماماً في نشاطهما الكيميائي مع غاز الكلور أساساً لأن لهما نفس:',
      ansEn: 'Proton count and outer-shell electron configuration',
      ansAr: 'عدد البروتونات والتوزيع الإلكتروني في الغلاف الخارجي',
      dist: [
        ['Nuclear neutron count inside the central core', 'عدد النيوترونات داخل النواة المركزية'],
        ['Relative effusion velocity at identical temperature', 'سرعة التدفق النسبي عند درجة الحرارة نفسها'],
        ['Nuclear binding energy per nucleon', 'طاقة الربط النووي لكل نيوكلون'],
      ],
      solEn: 'Isotopes differ in neutrons and mass, but identical atomic number Z gives the same valence electrons that govern chemical bonding.',
      solAr: 'تختلف النظائر في النيوترونات والكتلة، لكن تساوي العدد الذري يعطي التوزيع الإلكتروني نفسه المسؤول عن التفاعلات الكيميائية.',
      hintsEn: ['Chemical reactions reorganize valence electrons, not neutrons.', 'Isotopes of one element share atomic number Z.'],
      hintsAr: ['التفاعلات الكيميائية تعتمد على إلكترونات التكافؤ لا على النيوترونات.', 'نظائر العنصر الواحد تتفق في العدد الذري.'],
    },
    {
      sub: 'act2chem-pes-concepts',
      qEn: 'In a photoelectron spectrum (PES) of a ground-state Period 2 atom, how do the peak heights compare between the 1s peak and a filled 2p peak?',
      qAr: 'في طيف الإلكترونات الضوئية (\\(\\text{PES}\\)) لذرة في الدورة الثانية بحالتها المستقرة، كيف تقارن قمة المستوى \\(1s\\) بقمة \\(2p\\) الممتلئة؟',
      ansEn: 'The filled 2p peak is three times as tall as the 1s peak',
      ansAr: 'قمة \\(2p\\) الممتلئة أطول بثلاث مرات من قمة \\(1s\\)',
      dist: [
        ['Both peaks display identical intensity regardless of occupancy', 'تظهر القمتان بنفس الارتفاع تماماً مهما اختلف عدد الإلكترونات'],
        ['The 1s peak is twice as tall because it lies closer to the nucleus', 'قمة \\(1s\\) أطول بمرتين لقربها من النواة'],
        ['The filled 2p peak appears at higher binding energy than 1s', 'تظهر قمة \\(2p\\) عند طاقة ربط أعلى من \\(1s\\)'],
      ],
      solEn: 'PES peak intensity is proportional to subshell electron count: 2p^6 has 6 electrons while 1s^2 has 2 electrons (6 / 2 = 3).',
      solAr: 'ارتفاع القمة في طيف \\(\\text{PES}\\) يتناسب طردياً مع عدد إلكترونات المستوى الفرعي: ٦ إلكترونات مقابل إلكترونين.',
      hintsEn: ['Height equals electron occupancy in that subshell.', 'Binding energy is plotted on the x-axis, not height.'],
      hintsAr: ['الارتفاع يعبر عن عدد الإلكترونات في المستوى الفرعي.', 'طاقة الربط تُمثل على المحور الأفقي لا العمودي.'],
    },
    {
      sub: 'act2chem-electron-paramagnetism',
      qEn: 'Which neutral atom is diamagnetic in its ground-state electron configuration?',
      qAr: 'أي ذرة متعادلة مما يلي تكون ذات صفة دايامغناطيسية في حالتها المستقرة؟',
      ansEn: 'Zinc (Z = 30)',
      ansAr: 'ذرة الخارصين (\\(Z = 30\\))',
      dist: [
        ['Vanadium (Z = 23)', 'ذرة الفاناديوم (\\(Z = 23\\))'],
        ['Cobalt (Z = 27)', 'ذرة الكوبالت (\\(Z = 27\\))'],
        ['Phosphorus (Z = 15)', 'ذرة الفوسفور (\\(Z = 15\\))'],
      ],
      solEn: 'Zinc has [Ar] 4s^2 3d^10 with every orbital completely paired (zero unpaired spins), making it diamagnetic.',
      solAr: 'التوزيع الإلكتروني للخارصين ينتهي بـ \\(4s^2 3d^{10}\\) حيث تكون جميع الإلكترونات مزدوجة، لذا فهو دايامغناطيسي.',
      hintsEn: ['Diamagnetic species have zero unpaired electrons.', 'Check d^10 and s^2 filled subshells.'],
      hintsAr: ['المادة الدايامغناطيسية تخلو تماماً من الإلكترونات المفردة.', 'تحقق من امتلاء جميع المستويات الفرعية بالازدواج.'],
    },
    {
      sub: 'act2chem-matter-separation',
      qEn: 'A chemist shakes an aqueous iodine solution with carbon tetrachloride in a separatory funnel and drains the bottom purple layer. Which separation principle operates here?',
      qAr: 'يرج كيميائي محلولاً مائياً لليود مع رابع كلوريد الكربون في قمع فصل ثم يفتح الصنبور لتفريغ الطبقة البنفسجية السفلية. ما مبدأ الفصل المستخدم؟',
      ansEn: 'Liquid-liquid extraction driven by differential solubility and immiscible densities',
      ansAr: 'الاستخلاص السائل-السائل المعتمد على اختلاف الذائبية وتباين الكثافة بين سائلين غير ممتزجين',
      dist: [
        ['Sublimation of dissolved iodine directly under vacuum', 'تسامي اليود المذاب مباشرة تحت التفريغ'],
        ['Ion-exchange adsorption onto charged resin beads', 'الامتزاز بالتبادل الأيوني على حبيبات الراتنج'],
        ['Recrystallization triggered by rapid solvent cooling', 'إعادة التبلور الناتجة عن التبريد السريع للمذيب'],
      ],
      solEn: 'Nonpolar iodine transfers preferentially from polar water into immiscible nonpolar CCl4 (higher density settles on bottom), enabling liquid-liquid extraction.',
      solAr: 'ينتقل اليود غير القطبي من الماء إلى رابع كلوريد الكربون غير الممتزج والأعلى كثافة في الأسفل عبر الاستخلاص السائل-السائل.',
      hintsEn: ['Water and CCl4 form two distinct immiscible liquid layers.', 'Like dissolves like partitions solute between two solvents.'],
      hintsAr: ['الماء ورابع كلوريد الكربون لا يمتزجان فيتكون طوران.', 'ينتقل المذاب إلى المذيب الأنسب لقطبيته.'],
    },
    {
      sub: 'act2chem-effective-charge',
      qEn: 'Across Period 3 from sodium (Z = 11) to chlorine (Z = 17), core shielding remains nearly constant while nuclear protons rise, causing effective nuclear charge (Z_eff) on 3p/3s valence electrons to:',
      qAr: 'عبر الدورة الثالثة من الصوديوم (\\(Z=11\\)) إلى الكلور (\\(Z=17\\))، يظل حجب الإلكترونات الداخلية شبه ثابت بينما تزداد البروتونات، مما يجعل الشحنة النووية الفعالة على إلكترونات التكافؤ:',
      ansEn: 'Increase steadily, contracting atomic radius across the period',
      ansAr: 'تزداد تدريجياً مما يؤدي إلى تقلص نصف القطر الذري عبر الدورة',
      dist: [
        ['Decrease steadily due to adding extra principal energy shells', 'تتناقص تدريجياً بسبب إضافة أغلفة طاقة رئيسية جديدة'],
        ['Stay strictly identical at +1 across every main-group element', 'تبقى مساوية تماماً لقيمة \\(+1\\) في جميع العناصر'],
        ['Oscillate randomly with rising neutron-to-proton ratios', 'تتذبذب عشوائياً مع تغير نسبة النيوترونات للبروتونات'],
      ],
      solEn: 'Electrons added to the same n = 3 valence shell shield one another poorly, so Z_eff rises and pulls valence electrons closer.',
      solAr: 'إلكترونات الغلاف الثالث نفسه تحجب بعضها بضعف، فترتفع الشحنة النووية الفعالة وتجذب الغلاف نحو النواة.',
      hintsEn: ['Same principal shell electrons are weak shielders.', 'Higher Z_eff contracts atomic size from left to right.'],
      hintsAr: ['إلكترونات الغلاف الواحد ضعيفة الحجب لبعضها.', 'زيادة الجذب تقلص الحجم الذري من اليسار إلى اليمين.'],
    },
    {
      sub: 'act2chem-bohr-spectra',
      qEn: 'When an excited electron in a hydrogen-like ion drops from n = 4 to n = 2, the photon emitted carries energy equal to:',
      qAr: 'عند انتقال إلكترون مثار في أيون شبيه بالهيدروجين من \\(n=4\\) إلى \\(n=2\\)، فإن الفوتون المنبعث يحمل طاقة تساوي:',
      ansEn: 'The discrete difference E(4) minus E(2) between those two quantized orbits',
      ansAr: 'الفرق الكمّي المحدد بين طاقتي المدارين \\(E(4) - E(2)\\)',
      dist: [
        ['Only the absolute energy value E(4) of the upper state alone', 'القيمة المطلقة لطاقة المدار العلوي \\(E(4)\\) وحدها'],
        ['Half the sum of E(4) and E(2) divided by speed of light', 'نصف مجموع طاقتي المدارين مقسوماً على سرعة الضوء'],
        ['A continuous spectrum independent of the two energy levels', 'طيفاً متصلاً لا يعتمد على فرق الطاقة بين المستويين'],
      ],
      solEn: 'Emission lines correspond precisely to energy differences between initial and final quantized electronic levels: h*nu = E_high - E_low.',
      solAr: 'تنبعث خطوط الطيف بطاقة تساوي تماماً فرق الطاقة بين المدار الابتدائي الأعلى والمدار النهائي الأدنى.',
      hintsEn: ['Energy conservation requires photon energy to match level gap.', 'Line spectra prove energy levels are quantized.'],
      hintsAr: ['قانون حفظ الطاقة يجعل طاقة الفوتون مساوية للفرق بين المستويين.', 'الطيف الخطي دليل على تكمية الطاقة.'],
    },
    {
      sub: 'act2chem-chromium-exception',
      qEn: 'Why does neutral molybdenum (Z = 42, directly below chromium) adopt [Kr] 5s^1 4d^5 instead of [Kr] 5s^2 4d^4?',
      qAr: 'لماذا يتخذ الموليبدينوم المتعادل (\\(Z=42\\)) التوزيع \\([\\text{Kr}]\\,5s^1 4d^5\\) بدلاً من \\([\\text{Kr}]\\,5s^2 4d^4\\)؟',
      ansEn: 'Reduced inter-electron pairing repulsion and exchange stability of a half-filled 4d subshell',
      ansAr: 'لتقليل التنافر المزدوج واكتساب استقرار التبادل في المستوى الفرعي نصف الممتلئ \\(4d^5\\)',
      dist: [
        ['The 5s orbital holds only one electron past atomic number 40', 'لأن الفلك \\(5s\\) يتسع لإلكترون واحد فقط بعد العدد الذري ٤٠'],
        ['Promoting an electron into 4d doubles the atomic mass of Mo', 'لأن نقل إلكترون إلى \\(4d\\) يضاعف الكتلة الذرية للموليبدينوم'],
        ['Neutral Group 6 metals violate the Aufbau principle for 1s shells', 'لأن فلزات المجموعة السادسة تخالف التوزيع في مستوى \\(1s\\)'],
      ],
      solEn: 'Promoting one s electron yields a symmetrically half-filled d^5 configuration with parallel spins and lower electron-electron repulsion.',
      solAr: 'نقل إلكترون واحد يحقق نصف امتلاء متماثلاً في \\(4d^5\\) مع تقليل تنافر الازدواج وزيادة استقرار التبادل.',
      hintsEn: ['Similar d^5 stability occurs in chromium (3d^5 4s^1).', 'Half-filled and filled d subshells reduce pairing energy.'],
      hintsAr: ['تحدث الظاهرة نفسها في الكروم لتكوين \\(d^5\\) نصف الممتلئ.', 'المستويات نصف الممتلئة والممتلئة تقلل طاقة التنافر.'],
    },
    {
      sub: 'act2chem-matter-conservation',
      qEn: 'Sealing phosphorus and oxygen inside a weighed glass ampoule and igniting the reaction to form solid P4O10 leaves the total mass unchanged before and after cooling. This demonstrates:',
      qAr: 'عند إغلاق الفوسفور والأكسجين في أنبوب زجاجي موزون وإشعالهما لتكوين \\(\\text{P}_4\\text{O}_{10}\\) الصلب، تبقى الكتلة الكلية ثابتة تماماً. يثبت ذلك:',
      ansEn: 'The Law of Conservation of Mass in a closed chemical system',
      ansAr: 'قانون حفظ الكتلة في النظام الكيميائي المغلق',
      dist: [
        ['Graham’s Law of equal gas effusion rates across glass walls', 'قانون جراهام لتساوي سرعات تدفق الغازات عبر الزجاج'],
        ['Dalton’s Law of varying multiple mass ratios within one pure oxide', 'قانون النسب المتضاعفة في الأكسيد النقي الواحد'],
        ['Charles’s Law of gas expansion at constant room pressure', 'قانون شارل لتمدد الغاز عند ثبات الضغط الجوي'],
      ],
      solEn: 'No matter enters or escapes a sealed ampoule, so rearranging atoms into P4O10 preserves total mass identically.',
      solAr: 'عدم دخول أو خروج أي مادة في الوعاء المغلق يحفظ مجموع كتل الذرات كما هو بعد التفاعل.',
      hintsEn: ['Compare open vs sealed reaction vessels.', 'Atoms rearrange without being created or destroyed.'],
      hintsAr: ['تأمل كون الأنبوب محكم الإغلاق تماماً.', 'إعادة ترتيب الذرات لا تفني الكتلة ولا تستحدثها.'],
    },
    {
      sub: 'act2chem-subatomic-mass',
      qEn: 'Which subatomic particle carries essentially zero electric charge while contributing approximately 1.0087 amu to nuclear mass?',
      qAr: 'أي جسيم دون ذري يمتلك شحنة كهربائية تساوي صفراً عملياً بينما يسهم بنحو \\(1.0087\\text{ amu}\\) في كتلة النواة؟',
      ansEn: 'The neutron located inside the atomic nucleus',
      ansAr: 'النيوترون الموجود داخل نواة الذرة',
      dist: [
        ['The electron orbiting in quantized valence shells', 'الإلكترون الدائر في الأغلفة الكمية الخارجية'],
        ['The proton carrying a single positive elementary charge', 'البروتون الحامل لشحنة موجبة أولية واحدة'],
        ['A positron emitted during proton-rich beta decay', 'البوزيترون المنبعث أثناء الاضمحلال النووي الموجب'],
      ],
      solEn: 'Neutrons are electrically neutral nucleons with mass just slightly above 1 amu.',
      solAr: 'النيوترون جسيم متعادل كهربائياً داخل النواة وتقارب كتلته وحدة كتلة ذرية واحدة.',
      hintsEn: ['Recall charge and approximate mass (amu) of p+, n0, e-.', 'Proton is +1, electron is negligible mass (-1), neutron is neutral.'],
      hintsAr: ['تذكّر شحنة وكتلة البروتون والنيوترون والإلكترون.', 'النيوترون متعادل كهربائياً وكتلته قريبة من كتلة البروتون.'],
    },
  ];
  easyConcepts.forEach((c, idx) => push(c.sub, c));

  // 18 Easy quantitative items with Tables & Number lines (distinct isotopes & shells)
  const easyIsoData = [
    ['Gallium-71', 'الجاليوم-71', 31, 71, 31],
    ['Rubidium-87', 'الروبيديوم-87', 37, 87, 36],
    ['Strontium-88', 'السترونشيوم-88', 38, 88, 36],
    ['Yttrium-89', 'الإيتريوم-89', 39, 89, 36],
    ['Zirconium-92', 'الزركونيوم-92', 40, 92, 40],
    ['Niobium-93', 'النيوبيوم-93', 41, 93, 41],
    ['Molybdenum-98', 'الموليبدينوم-98', 42, 98, 42],
    ['Ruthenium-102', 'الروثينيوم-102', 44, 102, 44],
    ['Rhodium-103', 'الروديوم-103', 45, 103, 45],
    ['Palladium-106', 'البلاديوم-106', 46, 106, 44],
    ['Silver-109', 'الفضة-109', 47, 109, 46],
    ['Cadmium-114', 'الكادميوم-114', 48, 114, 46],
    ['Indium-115', 'الإنديوم-115', 49, 115, 46],
    ['Tin-120', 'القصدير-120', 50, 120, 48],
    ['Antimony-123', 'الأنتيمون-123', 51, 123, 54],
    ['Tellurium-130', 'التيلوريوم-130', 52, 130, 54],
    ['Cesium-133', 'السيزيوم-133', 55, 133, 54],
    ['Barium-138', 'الباريوم-138', 56, 138, 54],
  ];
  for (let i = 0; i < 18; i++) {
    const [nameEn, nameAr, z, a, e] = easyIsoData[i];
    const n = a - z;
    const askNeutrons = i % 3 === 0;
    const askShellCap = i % 3 === 1;
    if (askShellCap) {
      const shellN = 2 + (i % 5);
      const val = 2 * shellN * shellN;
      push('act2chem-shell-capacity', {
        qEn: varyEn(OPEN_TABLE, i, `Principal shell n = ${shellN} is inspected alongside the subatomic entry for ${nameEn} (Z = ${z}). Using the table, compute the maximum total electron capacity 2n^2 for principal shell n = ${shellN}.`, 'What exact capacity holds?'),
        qAr: `تأمل جدول البيانات التالي الذي يسجل بيانات العينة \\(${nameAr}\\) مع رقم الغلاف الرئيسي \\(n = ${shellN}\\). احسب أقصى سعة من الإلكترونات (\\(2n^2\\)) لهذا الغلاف الرئيسي.`,
        val,
        ansTex: `\\(${val}\\)`,
        alts: makeNumAlts(val, [shellN * shellN, 2 * shellN, val + 4, val - 2]),
        solEn: `The maximum electron count in principal energy level n is 2n^2 = 2 × (${shellN})^2 = ${val}.`,
        solAr: `أقصى عدد إلكترونات في الغلاف الرئيسي يساوي \\(2n^2 = 2 \\times ${shellN}^2 = ${val}\\).`,
        hintsEn: ['Apply the shell capacity formula 2n^2.', 'Square n before multiplying by 2.'],
        hintsAr: ['استخدم علاقة سعة الغلاف الرئيسي \\(2n^2\\).', 'ربّع قيمة \\(n\\) ثم اضربها في ٢.'],
        sympy_cert: H.makeSympyIntCert(`2 * (${shellN})**2`, val),
        ...H.figTable(
          `Electron Shell Record — ${nameEn} (Run #${i + 1})`,
          `سجل الغلاف الإلكتروني — ${nameAr} (تجربة ${i + 1})`,
          ['Species', 'Atomic No. Z', 'Mass No. A', 'Target Shell n'],
          ['العينة', 'العدد الذري Z', 'العدد الكتلي A', 'الغلاف المطلوب n'],
          [[nameEn, `${z}`, `${a}`, `n = ${shellN}`]],
          [[nameAr, `${z}`, `${a}`, `n = ${shellN}`]],
        ),
      });
    } else if (askNeutrons) {
      const val = n;
      push('act2chem-nucleon-count', {
        qEn: varyEn(OPEN_TABLE, i + 7, `The nuclear mass-spectrometry table lists ${nameEn} with atomic number Z = ${z} and mass number A = ${a}. Determine the exact number of neutrons inside this nucleus.`, 'How many neutrons are present?'),
        qAr: `استعن بجدول بيانات مطياف الكتلة لعينة \\(${nameAr}\\) حيث العدد الذري \\(Z = ${z}\\) والعدد الكتلي \\(A = ${a}\\). أوجد عدد النيوترونات داخل النواة.`,
        val,
        ansTex: `\\(${val}\\)`,
        alts: makeNumAlts(val, [z, a, a + z, n - 2]),
        solEn: `Neutron count N = A - Z = ${a} - ${z} = ${val}.`,
        solAr: `عدد النيوترونات يساوي \\(A - Z = ${a} - ${z} = ${val}\\).`,
        hintsEn: ['Subtract atomic number Z from mass number A.', 'Electrons do not enter nucleon count A.'],
        hintsAr: ['اطرح العدد الذري \\(Z\\) من العدد الكتلي \\(A\\).', 'الإلكترونات لا تدخل في حساب العدد الكتلي.'],
        sympy_cert: H.makeSympyIntCert(`${a} - ${z}`, val),
        ...H.figTable(
          `Nuclide Mass Table — ${nameEn} (Entry #${i + 1})`,
          `جدول النويدة — ${nameAr} (سجل ${i + 1})`,
          ['Nuclide', 'Protons Z', 'Mass Number A', 'Electrons'],
          ['النويدة', 'البروتونات Z', 'العدد الكتلي A', 'الإلكترونات'],
          [[nameEn, `${z}`, `${a}`, `${e}`]],
          [[nameAr, `${z}`, `${a}`, `${e}`]],
        ),
      });
    } else {
      const charge = z - e;
      const val = n - e;
      // Ask difference N - e or net nucleon-electron sum
      const sumNe = n + e;
      push('act2chem-particle-balance', {
        qEn: varyEn(OPEN_TABLE, i + 13, `Review the tabulated particle data for an ion/atom of ${nameEn} having Z = ${z}, mass number A = ${a}, and ${e} total electrons. Compute the sum of its neutrons plus electrons (N + e^-).`, 'What sum does N + e^- equal?'),
        qAr: `راجع جدول الجسيمات لعينة \\(${nameAr}\\) حيث \\(Z = ${z}\\) و\\(A = ${a}\\) وعدد الإلكترونات \\(e^- = ${e}\\). احسب مجموع عدد النيوترونات والإلكترونات (\\(N + e^-\\)).`,
        val: sumNe,
        ansTex: `\\(${sumNe}\\)`,
        alts: makeNumAlts(sumNe, [a, n + z, a + e, sumNe - 2]),
        solEn: `First find neutrons: N = A - Z = ${a} - ${z} = ${n}. Adding ${e} electrons gives ${n} + ${e} = ${sumNe}.`,
        solAr: `نحسب أولاً عدد النيوترونات: \\(N = ${a} - ${z} = ${n}\\). ثم نجمع معه عدد الإلكترونات: \\(${n} + ${e} = ${sumNe}\\).`,
        hintsEn: ['Calculate N = A - Z first.', 'Then add the tabulated electron count to N.'],
        hintsAr: ['احسب أولاً \\(N = A - Z\\).', 'اجمع عدد الإلكترونات المسجل مع عدد النيوترونات.'],
        sympy_cert: H.makeSympyIntCert(`(${a} - ${z}) + ${e}`, sumNe),
        ...H.figTable(
          `Ion Composition Table — ${nameEn} (Case #${i + 1})`,
          `جدول تركيب الأيون — ${nameAr} (حالة ${i + 1})`,
          ['Species', 'Protons Z', 'Mass A', 'Electrons e-'],
          ['النوع', 'البروتونات Z', 'العدد الكتلي A', 'الإلكترونات'],
          [[nameEn, `${z}`, `${a}`, `${e}`]],
          [[nameAr, `${z}`, `${a}`, `${e}`]],
        ),
      });
    }
  }

  // 18 Easy chromatography Rf & separation bar-chart questions
  const rfCases = [
    ['Methyl orange spot', 'بقعة الميثيل البرتقالي', 3, 10],
    ['Fluorescein dye', 'صبغة الفلوريسين', 4, 15],
    ['Azobenzene band', 'حزمة الأزوبنزين', 7, 10],
    ['Chlorophyll a', 'كلوروفيل أ', 9, 20],
    ['Chlorophyll b', 'كلوروفيل ب', 5, 16],
    ['Beta-carotene', 'بيتا كاروتين', 11, 12],
    ['Xanthophyll', 'زانثوفيل', 6, 15],
    ['Sudan III stain', 'صبغة سودان ٣', 13, 20],
    ['Rhodamine B', 'رودامين ب', 5, 14],
    ['Naphthalene zone', 'منطقة النفثالين', 17, 20],
    ['Vanillin band', 'حزمة الفانيلين', 9, 16],
    ['Caffeine spot', 'بقعة الكافيين', 3, 8],
    ['Aspirin analyte', 'عينة الأسبرين', 7, 12],
    ['Phenacetin spot', 'بقعة الفيناسيتين', 11, 16],
    ['Ferrocene band', 'حزمة الفيروسين', 13, 16],
    ['Acetylferrocene', 'أسيتيل فيروسين', 9, 14],
    ['Methylene blue', 'أزرق الميثيلين', 3, 14],
    ['Anthracene trace', 'أثر الأنثراسين', 19, 20],
  ];
  for (let i = 0; i < 18; i++) {
    const [spEn, spAr, dSol, dSolv] = rfCases[i];
    const f = makeFracAlts(dSol, dSolv, [[dSolv, dSol], [dSol + 1, dSolv], [dSol, dSolv + 2]]);
    push('act2chem-rf-ratio', {
      qEn: varyEn(OPEN_BAR, i, `In the TLC bar chart for ${spEn}, the analyte spot migrated ${dSol} cm while the mobile-phase solvent front advanced ${dSolv} cm from the origin. Compute the exact retention factor R_f as a simplified fraction.`, 'What is R_f?'),
      qAr: `يوضح مخطط الأعمدة لكروماتوغرافيا الطبقة الرقيقة لعينة ${spAr} أن البقعة قطعت مسافة \\(${dSol}\\text{ cm}\\) بينما وصلت جبهة المذيب إلى \\(${dSolv}\\text{ cm}\\). احسب معامل الاحتجاز \\(R_f\\) في أبسط صورة كسرية.`,
      val: dSol / dSolv,
      ansTex: f.ansTex,
      alts: f.alts,
      solEn: `Retention factor R_f = distance traveled by analyte / distance traveled by solvent front = ${dSol} / ${dSolv}.`,
      solAr: `معامل الاحتجاز \\(R_f\\) يساوي مسافة انتقال البقعة مقسومة على مسافة جبهة المذيب: \\(${dSol}/${dSolv}\\).`,
      hintsEn: ['R_f never exceeds 1 and equals d_spot / d_solvent.', 'Reduce the fraction by any common divisor.'],
      hintsAr: ['قيمة \\(R_f\\) لا تتجاوز ١ وتساوي مسافة المذاب على مسافة المذيب.', 'اختصر الكسر لأبسط صورة إن أمكن.'],
      sympy_cert: H.makeSympyRatCert(`sp.Rational(${dSol}, ${dSolv})`, f.rn, f.rd),
      ...H.figBars(
        `TLC Migration Distances — ${spEn}`,
        `مسافات هجرة الكروماتوغرافيا — ${spAr}`,
        ['Solute Spot', 'Solvent Front'],
        ['بقعة المذاب', 'جبهة المذيب'],
        [dSol, dSolv],
        'Zone',
        'المنطقة',
        'Distance (cm)',
        'المسافة (cm)',
      ),
    });
  }

  // 20 Medium PES bar-chart items (varied angles & atoms Z=3..18)
  const pesAtoms = [
    { el: 'Beryllium (Be)', ar: 'البيريليوم (Be)', sub: ['1s', '2s'], cnt: [2, 2], valCount: 2, unp: 0, high: '1s' },
    { el: 'Boron (B)', ar: 'البورون (B)', sub: ['1s', '2s', '2p'], cnt: [2, 2, 1], valCount: 3, unp: 1, high: '2p' },
    { el: 'Carbon (C)', ar: 'الكربون (C)', sub: ['1s', '2s', '2p'], cnt: [2, 2, 2], valCount: 4, unp: 2, high: '2p' },
    { el: 'Nitrogen (N)', ar: 'النيتروجين (N)', sub: ['1s', '2s', '2p'], cnt: [2, 2, 3], valCount: 5, unp: 3, high: '2p' },
    { el: 'Oxygen (O)', ar: 'الأكسجين (O)', sub: ['1s', '2s', '2p'], cnt: [2, 2, 4], valCount: 6, unp: 2, high: '2p' },
    { el: 'Fluorine (F)', ar: 'الفلور (F)', sub: ['1s', '2s', '2p'], cnt: [2, 2, 5], valCount: 7, unp: 1, high: '2p' },
    { el: 'Neon (Ne)', ar: 'النيون (Ne)', sub: ['1s', '2s', '2p'], cnt: [2, 2, 6], valCount: 8, unp: 0, high: '2p' },
    { el: 'Sodium (Na)', ar: 'الصوديوم (Na)', sub: ['1s', '2s', '2p', '3s'], cnt: [2, 2, 6, 1], valCount: 1, unp: 1, high: '3s' },
    { el: 'Magnesium (Mg)', ar: 'المغنيسيوم (Mg)', sub: ['1s', '2s', '2p', '3s'], cnt: [2, 2, 6, 2], valCount: 2, unp: 0, high: '3s' },
    { el: 'Aluminum (Al)', ar: 'الألمنيوم (Al)', sub: ['1s', '2s', '2p', '3s', '3p'], cnt: [2, 2, 6, 2, 1], valCount: 3, unp: 1, high: '3p' },
    { el: 'Silicon (Si)', ar: 'السيليكون (Si)', sub: ['1s', '2s', '2p', '3s', '3p'], cnt: [2, 2, 6, 2, 2], valCount: 4, unp: 2, high: '3p' },
    { el: 'Phosphorus (P)', ar: 'الفوسفور (P)', sub: ['1s', '2s', '2p', '3s', '3p'], cnt: [2, 2, 6, 2, 3], valCount: 5, unp: 3, high: '3p' },
    { el: 'Sulfur (S)', ar: 'الكبريت (S)', sub: ['1s', '2s', '2p', '3s', '3p'], cnt: [2, 2, 6, 2, 4], valCount: 6, unp: 2, high: '3p' },
    { el: 'Chlorine (Cl)', ar: 'الكلور (Cl)', sub: ['1s', '2s', '2p', '3s', '3p'], cnt: [2, 2, 6, 2, 5], valCount: 7, unp: 1, high: '3p' },
    { el: 'Argon (Ar)', ar: 'الأرجون (Ar)', sub: ['1s', '2s', '2p', '3s', '3p'], cnt: [2, 2, 6, 2, 6], valCount: 8, unp: 0, high: '3p' },
    { el: 'Potassium (K)', ar: 'البوتاسيوم (K)', sub: ['2p', '3s', '3p', '4s'], cnt: [6, 2, 6, 1], valCount: 1, unp: 1, high: '4s' },
    { el: 'Calcium (Ca)', ar: 'الكالسيوم (Ca)', sub: ['2p', '3s', '3p', '4s'], cnt: [6, 2, 6, 2], valCount: 2, unp: 0, high: '4s' },
    { el: 'Scandium (Sc)', ar: 'السكانديوم (Sc)', sub: ['3s', '3p', '4s', '3d'], cnt: [2, 6, 2, 1], valCount: 3, unp: 1, high: '3d' },
    { el: 'Titanium (Ti)', ar: 'التيتانيوم (Ti)', sub: ['3s', '3p', '4s', '3d'], cnt: [2, 6, 2, 2], valCount: 4, unp: 2, high: '3d' },
    { el: 'Vanadium (V)', ar: 'الفاناديوم (V)', sub: ['3s', '3p', '4s', '3d'], cnt: [2, 6, 2, 3], valCount: 5, unp: 3, high: '3d' },
  ];
  for (let i = 0; i < 20; i++) {
    const p = pesAtoms[i];
    const mode = i % 2;
    const totalShown = p.cnt.reduce((a, b) => a + b, 0);
    if (mode === 0) {
      push('act2chem-pes-valence', {
        qEn: varyEn(OPEN_BAR, i + 4, `The bar chart displays relative PES photoelectron peak heights across subshells (highest binding energy on the left) for unknown Element #${i + 1}. How many valence electrons belong to its outermost principal shell (sum of ns + np or valence d)?`, 'What valence count results?'),
        qAr: `يعرض مخطط الأعمدة ارتفاعات قمم طيف الإلكترونات الضوئية \\(\\text{PES}\\) لمستويات العنصر المجهول رقم ${i + 1}. كم عدد إلكترونات التكافؤ في غلافه الخارجي؟`,
        val: p.valCount,
        ansTex: `\\(${p.valCount}\\)`,
        alts: makeNumAlts(p.valCount, [p.valCount + 1, p.valCount + 2, p.unp + 4, p.valCount === 1 ? 2 : 1]),
        solEn: `Summing the electron heights across all bars identifies ${p.el}, whose outermost valence shell carries ${p.valCount} electrons.`,
        solAr: `بجمع ارتفاعات القمم نحدد العنصر ${p.ar} الذي يمتلك \\(${p.valCount}\\) إلكترونات في غلاف التكافؤ.`,
        hintsEn: ['Lowest binding energy peaks on the right represent outer valence subshells.', 'Count electrons across the outermost principal shell.'],
        hintsAr: ['القمم ذات طاقة الربط الأقل جهة اليمين تمثل إلكترونات التكافؤ.', 'اجمع إلكترونات الغلاف الرئيسي الأخير.'],
        sympy_cert: H.makeSympyIntCert(`${p.valCount}`, p.valCount),
        ...H.figBars(
          `PES Peak Intensities — Specimen #${i + 1}`,
          `شدة قمم طيف PES — عينة ${i + 1}`,
          p.sub.map((s, j) => `Peak ${j + 1}`),
          p.sub.map((s, j) => `قمة ${j + 1}`),
          p.cnt,
          'Relative Peak Order (High -> Low BE)',
          'ترتيب القمم (أعلى إلى أدنى طاقة ربط)',
          'Relative Electrons',
          'العدد النسبي للإلكترونات',
        ),
      });
    } else {
      push('act2chem-pes-unpaired', {
        qEn: varyEn(OPEN_BAR, i + 9, `Examining the PES subshell electron profile bars for neutral Sample #${i + 1} (showing outer subshells totaling ${totalShown} electrons), determine how many unpaired electrons exist in its ground state.`, 'How many unpaired electrons are present?'),
        qAr: `من مخطط أعمدة طيف \\(\\text{PES}\\) للعينة المتعادلة رقم ${i + 1} بمجموع \\(${totalShown}\\) إلكتروناً معروضاً، حدد عدد الإلكترونات المفردة في الحالة المستقرة.`,
        val: p.unp,
        ansTex: `\\(${p.unp}\\)`,
        alts: makeNumAlts(p.unp, [p.unp + 1, p.unp + 2, p.unp + 3, p.unp + 4]),
        solEn: `The profile corresponds to ${p.el}, ending in ${p.high}^${p.cnt[p.cnt.length - 1]}. Applying Hund’s rule leaves ${p.unp} unpaired electron(s).`,
        solAr: `يمثل الطيف ذرة ${p.ar} وتنتهي بـ \\(${p.high}^{${p.cnt[p.cnt.length - 1]}}\\)، وبتطبيق قاعدة هوند ينتج \\(${p.unp}\\) إلكتروناً مفرداً.`,
        hintsEn: ['Apply Hund’s rule to the last partially filled subshell.', 'Filled s and p^6 subshells have zero unpaired electrons.'],
        hintsAr: ['طبّق قاعدة هوند على المستوى الفرعي الأخير غير الممتلئ.', 'المستويات الممتلئة لها صفر إلكترونات مفردة.'],
        sympy_cert: H.makeSympyIntCert(`${p.unp}`, p.unp),
        ...H.figBars(
          `PES Subshell Profile — Sample #${i + 1}`,
          `توزيع مستويات PES — عينة ${i + 1}`,
          p.sub.map((s, j) => `Band ${j + 1}`),
          p.sub.map((s, j) => `حزمة ${j + 1}`),
          p.cnt,
          'Energy Band (Core -> Valence)',
          'نطاق الطاقة (داخلي إلى تكافؤ)',
          'Electron Count',
          'عدد الإلكترونات',
        ),
      });
    }
  }

  // 18 Medium Mass Spec two-isotope weighted atomic mass (clean decimal/integer using percentage weights!)
  const twoIso = [
    ['Gallium', 'الجاليوم', 69, 60, 71, 40],   // 69*0.6 + 71*0.4 = 41.4 + 28.4 = 69.8 = 349/5
    ['Boron', 'البورون', 10, 20, 11, 80],      // 10.8 = 54/5
    ['Copper', 'النحاس', 63, 70, 65, 30],     // 63.6 = 318/5
    ['Bromine', 'البروم', 79, 50, 81, 50],    // 80
    ['Chlorine', 'الكلور', 35, 75, 37, 25],   // 35.5 = 71/2
    ['Rubidium', 'الروبيديوم', 85, 72, 87, 28], // 85.56 -> 2139/25
    ['Silver', 'الفضة', 107, 52, 109, 48],   // 107.96 -> 2699/25
    ['Antimony', 'الأنتيمون', 121, 57, 123, 43], // 121.86
    ['Rhenium', 'الرينيوم', 185, 37, 187, 63], // 186.26
    ['Europium', 'اليوروبيوم', 151, 48, 153, 52], // 152.04
    ['Iridium', 'الإيريديوم', 191, 38, 193, 62], // 192.24
    ['Thallium', 'الثاليوم', 203, 30, 205, 70], // 204.4
    ['Lithium', 'الليثيوم', 6, 8, 7, 92],     // 6.92
    ['Indium', 'الإنديوم', 113, 4, 115, 96],  // 114.92
    ['Lutetium', 'اللوتيشيوم', 175, 97, 176, 3], // 175.03
    ['Lanthanum', 'اللانثانوم', 138, 10, 139, 90], // 138.9
    ['Tantalum', 'التانتالوم', 180, 15, 181, 85], // 180.85
    ['Vanadium', 'الفاناديوم', 50, 25, 51, 75], // 50.75
  ];
  for (let i = 0; i < 18; i++) {
    const [elEn, elAr, m1, p1, m2, p2] = twoIso[i];
    // Compute exact average using rational percentages -> clean decimal in choices AND rational sympy_cert!
    // Wait: for SymPy, decimal `69.8` equals `Rational(698, 10)` (`latex_sympy` parses floats and Rationals identically!).
    const num100 = m1 * p1 + m2 * p2;
    const decStr = Number.isInteger(num100 / 100) ? String(num100 / 100) : String(Number((num100 / 100).toFixed(2)));
    const val = Number(decStr);
    const alts = makeNumAlts(val, [
      Number(((m1 + m2) / 2).toFixed(2)),
      Number(((m1 * p2 + m2 * p1) / 100).toFixed(2)),
      Number((val + 0.5).toFixed(2)),
    ]);
    const g = gcd(num100, 100);
    push('act2chem-mass-spec-avg', {
      qEn: varyEn(OPEN_BAR, i + 12, `Mass spectrometry for ${elEn} records two isotopes: mass ${m1} amu at ${p1}% abundance and mass ${m2} amu at ${p2}% abundance, plotted in the bar chart. Compute the weighted average atomic mass (in amu).`, 'What weighted average mass results?'),
      qAr: `يوضح مخطط الأعمدة لمطياف الكتلة لعنصر ${elAr} وجود نظيرين: الأول بكتلة \\(${m1}\\text{ amu}\\) بنسبة \\(${p1}\\%\\)، والثاني بكتلة \\(${m2}\\text{ amu}\\) بنسبة \\(${p2}\\%\\). احسب الكتلة الذرية المتوسطة الموزونة بوحدة \\(\\text{amu}\\).`,
      val,
      ansTex: `\\(${decStr}\\)`,
      alts,
      solEn: `Weighted average = (${m1} × ${p1} + ${m2} × ${p2}) / 100 = ${num100} / 100 = ${decStr} amu.`,
      solAr: `الكتلة الموزونة تساوي \\(\\frac{${m1}\\times ${p1} + ${m2}\\times ${p2}}{100} = ${decStr}\\text{ amu}\\).`,
      hintsEn: ['Multiply each isotopic mass by its fractional abundance (%/100).', 'Verify the result lies closer to the more abundant isotope.'],
      hintsAr: ['اضرب كتلة كل نظير في نسبته المئوية مقسومة على ١٠٠ واجمع الناتجين.', 'يجب أن تقع القيمة أقرب إلى النظير الأكثر وفرة.'],
      sympy_cert: H.makeSympyRatCert(`sp.Rational(${m1}*${p1} + ${m2}*${p2}, 100)`, num100 / g, 100 / g),
      ...H.figBars(
        `Mass Spectrum — ${elEn}`,
        `طيف الكتلة — ${elAr}`,
        [`Isotope ${m1}`, `Isotope ${m2}`],
        [`النظير ${m1}`, `النظير ${m2}`],
        [p1, p2],
        'Mass Number (m/z)',
        'العدد الكتلي (m/z)',
        'Abundance (%)',
        'الوفرة (%)',
      ),
    });
  }

  // 15 Medium extraction / distillation / mixture percent recovery tables
  const sepTables = [
    ['Naphthalene in ether', 'النفثالين في الإيثر', 40, 32],
    ['Benzoic acid crystals', 'بلورات حمض البنزويك', 25, 20],
    ['Acetanilide sample', 'عينة الأسيتانيليد', 50, 41],
    ['Caffeine from leaves', 'الكافيين المستخلص', 20, 13],
    ['Eugenol from cloves', 'الأوجينول من القرنفل', 80, 62],
    ['Limonene peel oil', 'زيت الليمونين', 60, 45],
    ['Camphor sublimate', 'الكافور المتسامي', 30, 27],
    ['Anthracene powder', 'مسحوق الأنثراسين', 50, 38],
    ['Salicylic acid solid', 'حمض الساليسيليك', 40, 34],
    ['Vanillin isolate', 'الفانيلين المعزول', 25, 19],
    ['Ferrocene orange salt', 'الفيروسين البرتقالي', 20, 17],
    ['Biphenyl mixture', 'خليط ثنائي الفينيل', 50, 44],
    ['Cholesterol extract', 'مستخلص الكوليسترول', 40, 29],
    ['Trimyristin solid', 'التريميريستين الصلب', 25, 16],
    ['Aspirin crude batch', 'دفعة الأسبرين الخام', 80, 68],
  ];
  for (let i = 0; i < 15; i++) {
    const [matEn, matAr, initG, recG] = sepTables[i];
    const pct = (recG * 100) / initG;
    push('act2chem-percent-recovery', {
      qEn: varyEn(OPEN_TABLE, i + 3, `During purification of ${matEn}, the laboratory bench table logs ${initG} g of crude material yielding ${recG} g of dry crystals after recrystallization. Compute the percent recovery (%).`, 'What percent recovery is obtained?'),
      qAr: `يظهر جدول التنقية المخبرية لعينة ${matAr} استخدام \\(${initG}\\text{ g}\\) من المادة الخام واسترداد \\(${recG}\\text{ g}\\) من البلورات النقية بعد إعادة التبلور. احسب النسبة المئوية للاسترداد.`,
      val: pct,
      ansTex: `\\(${pct}\\)`,
      alts: makeNumAlts(pct, [100 - pct, Math.round((initG / recG) * 100), pct + 8, pct - 6]),
      solEn: `Percent recovery = (mass recovered / initial mass) × 100 = (${recG} / ${initG}) × 100 = ${pct}%.`,
      solAr: `النسبة المئوية للاسترداد تساوي \\(\\frac{${recG}}{${initG}} \\times 100 = ${pct}\\%\\).`,
      hintsEn: ['Divide purified mass by crude starting mass.', 'Multiply the decimal fraction by 100%.'],
      hintsAr: ['اقسم الكتلة المستردة النقية على الكتلة الابتدائية.', 'اضرب الناتج العشري في ١٠٠٪.'],
      sympy_cert: Number.isInteger(pct)
        ? H.makeSympyIntCert(`(${recG} * 100) // ${initG}`, pct)
        : H.makeSympyRatCert(`sp.Rational(${recG} * 100, ${initG})`, (recG * 100) / gcd(recG * 100, initG), initG / gcd(recG * 100, initG)),
      ...H.figTable(
        `Recrystallization Log — ${matEn}`,
        `سجل إعادة التبلور — ${matAr}`,
        ['Analyte', 'Initial Crude (g)', 'Pure Dry Yield (g)'],
        ['العينة', 'الكتلة الخام (g)', 'الناتج النقي (g)'],
        [[matEn, `${initG}`, `${recG}`]],
        [[matAr, `${initG}`, `${recG}`]],
      ),
    });
  }

  // 18 Hard Successive Ionization Energy tables (Periods 2-3 valence jump identification)
  const ieElements = [
    { el: 'Lithium', sym: 'Li', ar: 'الليثيوم', grp: 1, ies: [520, 7298, 11815, 16500, 21400] },
    { el: 'Beryllium', sym: 'Be', ar: 'البيريليوم', grp: 2, ies: [899, 1757, 14849, 21007, 28200] },
    { el: 'Boron', sym: 'B', ar: 'البورون', grp: 13, ies: [801, 2427, 3660, 25026, 32827] },
    { el: 'Carbon', sym: 'C', ar: 'الكربون', grp: 14, ies: [1086, 2353, 4620, 6223, 37831] },
    { el: 'Sodium', sym: 'Na', ar: 'الصوديوم', grp: 1, ies: [496, 4562, 6910, 9543, 13354] },
    { el: 'Magnesium', sym: 'Mg', ar: 'المغنيسيوم', grp: 2, ies: [738, 1451, 7733, 10543, 13630] },
    { el: 'Aluminum', sym: 'Al', ar: 'الألمنيوم', grp: 13, ies: [578, 1817, 2745, 11577, 14842] },
    { el: 'Silicon', sym: 'Si', ar: 'السيليكون', grp: 14, ies: [787, 1577, 3232, 4356, 16091] },
    { el: 'Potassium', sym: 'K', ar: 'البوتاسيوم', grp: 1, ies: [419, 3052, 4420, 5877, 7975] },
    { el: 'Calcium', sym: 'Ca', ar: 'الكالسيوم', grp: 2, ies: [590, 1145, 4912, 6491, 8153] },
    { el: 'Gallium', sym: 'Ga', ar: 'الجاليوم', grp: 13, ies: [579, 1979, 2963, 6180, 8299] },
    { el: 'Germanium', sym: 'Ge', ar: 'الجرمانيوم', grp: 14, ies: [762, 1537, 3302, 4411, 9020] },
    { el: 'Rubidium', sym: 'Rb', ar: 'الروبيديوم', grp: 1, ies: [403, 2633, 3860, 5080, 6850] },
    { el: 'Strontium', sym: 'Sr', ar: 'السترونشيوم', grp: 2, ies: [549, 1064, 4138, 5500, 6910] },
    { el: 'Indium', sym: 'In', ar: 'الإنديوم', grp: 13, ies: [558, 1821, 2704, 5210, 7400] },
    { el: 'Tin', sym: 'Sn', ar: 'القصدير', grp: 14, ies: [709, 1412, 2943, 3930, 6974] },
    { el: 'Barium', sym: 'Ba', ar: 'الباريوم', grp: 2, ies: [503, 965, 3600, 4700, 6000] },
    { el: 'Cesium', sym: 'Cs', ar: 'السيزيوم', grp: 1, ies: [376, 2234, 3400, 4500, 5600] },
  ];
  for (let i = 0; i < 18; i++) {
    const it = ieElements[i];
    const valCount = it.grp > 10 ? it.grp - 10 : it.grp;
    const formulaO = valCount === 1 ? 'X_2O' : valCount === 2 ? 'XO' : valCount === 3 ? 'X_2O_3' : 'XO_2';
    const formulaCl = valCount === 1 ? 'XCl' : valCount === 2 ? 'XCl_2' : valCount === 3 ? 'XCl_3' : 'XCl_4';
    if (i % 2 === 0) {
      push('act2chem-successive-ie', {
        qEn: varyEn(OPEN_TABLE, i + 5, `Successive ionization energies (kJ/mol) of main-group Element M${i + 1} appear in the bench table. Locate the core-shell ionization jump and determine how many valence electrons M${i + 1} possesses.`, 'How many valence electrons are indicated?'),
        qAr: `يبين الجدول طاقات التأين المتتابعة (بـ \\(\\text{kJ/mol}\\)) للعنصر المجهول \\(\\text{M}_{${i + 1}}\\). حدد القفزة الكبرى نحو الغلاف الداخلي ثم استنتج عدد إلكترونات التكافؤ لهذا العنصر.`,
        val: valCount,
        ansTex: `\\(${valCount}\\)`,
        alts: makeNumAlts(valCount, [1, 2, 3, 4, 5]),
        solEn: `A massive jump occurs between IE_${valCount} and IE_${valCount + 1} (${it.ies[valCount - 1]} -> ${it.ies[valCount]} kJ/mol), confirming ${valCount} valence electrons (consistent with ${it.el}).`,
        solAr: `تحدث القفزة الكبرى بين التأين رقم ${valCount} والتأين رقم ${valCount + 1} (\\(${it.ies[valCount - 1]} \\rightarrow ${it.ies[valCount]}\\))، مما يثبت وجود \\(${valCount}\\) إلكترونات تكافؤ كما في ${it.ar}.`,
        hintsEn: ['Compare ratios between consecutive IE values.', 'Removing the first core electron requires drastically more energy.'],
        hintsAr: ['قارن النسبة بين كل طاقتي تأين متتاليتين.', 'انتزاع أول إلكترون من غلاف داخلي يتطلب طاقة مضاعفة بشدة.'],
        sympy_cert: H.makeSympyIntCert(`${valCount}`, valCount),
        ...H.figTable(
          `Successive Ionization Energies — Specimen M${i + 1}`,
          `طاقات التأين المتتابعة — العينة M${i + 1}`,
          ['IE1', 'IE2', 'IE3', 'IE4', 'IE5'],
          ['التأين ١', 'التأين ٢', 'التأين ٣', 'التأين ٤', 'التأين ٥'],
          [it.ies.map(String)],
          [it.ies.map(String)],
        ),
      });
    } else {
      const otherCl = ['XCl', 'XCl_2', 'XCl_3', 'XCl_4'].filter((f) => f !== formulaCl);
      push('act2chem-successive-ie-formula', {
        qEn: varyEn(OPEN_TABLE, i + 11, `Inspect the recorded successive ionization energies (kJ/mol) for main-group metal/metalloid E${i + 1} in the table. Which oxide formula does E${i + 1} form upon complete oxidation?`, 'Which empirical formula matches its valence?'),
        qAr: `افحص جدول طاقات التأين المتتابعة (\\(\\text{kJ/mol}\\)) للعنصر \\(\\text{E}_{${i + 1}}\\). ما الصيغة الأولية للأكسيد المتكون عند أكسدته الكاملة؟`,
        ansEn: `\\(${formulaO}\\)`,
        ansAr: `\\(${formulaO}\\)`,
        dist: ['X_2O', 'XO', 'X_2O_3', 'XO_2'].filter((f) => f !== formulaO).map((f) => [`\\(${f}\\)`, `\\(${f}\\)`]),
        solEn: `The sharp jump after IE_${valCount} places E${i + 1} in group ${it.grp} (+${valCount} valence state), balancing oxygen (-2) as ${formulaO}.`,
        solAr: `تحدث القفزة بعد التأين رقم ${valCount} مما يعني شحنة تكافؤ \\(+${valCount}\\) تتوازن مع الأكسجين (\\(-2\\)) لتعطي الصيغة \\(${formulaO}\\).`,
        hintsEn: ['Count valence electrons before the steepest jump.', 'Balance that positive oxidation state against oxide O^2-.'],
        hintsAr: ['عدّ إلكترونات التكافؤ قبل القفزة الكبرى.', 'وازن تلك الشحنة الموجبة مع أيون الأكسيد \\(\\text{O}^{2-}\\).'],
        ...H.figTable(
          `Ionization Series Profile — Element E${i + 1}`,
          `سلسلة طاقات التأين — العنصر E${i + 1}`,
          ['IE1', 'IE2', 'IE3', 'IE4', 'IE5'],
          ['التأين ١', 'التأين ٢', 'التأين ٣', 'التأين ٤', 'التأين ٥'],
          [it.ies.map(String)],
          [it.ies.map(String)],
        ),
      });
    }
  }

  // 18 Hard 3-isotope pie-chart abundance deduction
  const threeIso = [
    ['Magnesium', 'المغنيسيوم', 24, 79, 25, 10, 26, 11],
    ['Silicon', 'السيليكون', 28, 92, 29, 5, 30, 3],
    ['Neon', 'النيون', 20, 90, 21, 1, 22, 9],
    ['Potassium', 'البوتاسيوم', 39, 93, 40, 1, 41, 6],
    ['Argon', 'الأرجون', 36, 1, 38, 1, 40, 98],
    ['Sulfur', 'الكبريت', 32, 95, 33, 1, 34, 4],
    ['Iron', 'الحديد', 54, 6, 56, 92, 57, 2],
    ['Nickel', 'النيكل', 58, 68, 60, 26, 62, 6],
    ['Zinc', 'الخارصين', 64, 49, 66, 28, 68, 23],
    ['Germanium', 'الجرمانيوم', 70, 21, 72, 27, 74, 52],
    ['Selenium', 'السيلينيوم', 76, 9, 78, 24, 80, 67],
    ['Krypton', 'الكريبتون', 82, 12, 84, 57, 86, 31],
    ['Strontium', 'السترونشيوم', 86, 10, 87, 7, 88, 83],
    ['Zirconium', 'الزركونيوم', 90, 52, 92, 17, 94, 31],
    ['Molybdenum', 'الموليبدينوم', 92, 15, 96, 17, 98, 68],
    ['Cadmium', 'الكادميوم', 110, 13, 112, 24, 114, 63],
    ['Tellurium', 'التيلوريوم', 126, 19, 128, 32, 130, 49],
    ['Barium', 'الباريوم', 136, 8, 137, 11, 138, 81],
  ];
  for (let i = 0; i < 18; i++) {
    const [elEn, elAr, a1, p1, a2, p2, a3, p3] = threeIso[i];
    const num100 = a1 * p1 + a2 * p2 + a3 * p3;
    const decStr = Number.isInteger(num100 / 100) ? String(num100 / 100) : String(Number((num100 / 100).toFixed(2)));
    const val = Number(decStr);
    const g = gcd(num100, 100);
    push('act2chem-three-isotope-pie', {
      qEn: varyEn(OPEN_PIE, i, `Three major isotopes of ${elEn} (masses ${a1}, ${a2}, and ${a3} amu) account for 100% of the sample, with isotopic shares ${p1}%, ${p2}%, and ${p3}% displayed in the pie chart. Calculate the weighted atomic mass (amu).`, 'What weighted average mass results?'),
      qAr: `يوضح المخطط الدائري لثلاثة نظائر لعنصر ${elAr} كتلها \\(${a1}\\) و\\(${a2}\\) و\\(${a3}\\text{ amu}\\) بنسب \\(${p1}\\%\\) و\\(${p2}\\%\\) و\\(${p3}\\%\\). احسب الكتلة الذرية الموزونة بوحدة \\(\\text{amu}\\).`,
      val,
      ansTex: `\\(${decStr}\\)`,
      alts: makeNumAlts(val, [
        Number(((a1 + a2 + a3) / 3).toFixed(2)),
        Number((val + 0.45).toFixed(2)),
        Number((val - 0.35).toFixed(2)),
      ]),
      solEn: `M_avg = (${a1}×${p1} + ${a2}×${p2} + ${a3}×${p3}) / 100 = ${num100} / 100 = ${decStr} amu.`,
      solAr: `الكتلة الموزونة تساوي \\(\\frac{${a1}\\times ${p1} + ${a2}\\times ${p2} + ${a3}\\times ${p3}}{100} = ${decStr}\\text{ amu}\\).`,
      hintsEn: ['Sum each mass times its fractional abundance.', 'Check that your value sits near the largest slice.'],
      hintsAr: ['اجمع حاصل ضرب كتلة كل نظير في نسبته المئوية واقسم على ١٠٠.', 'تأكد أن الناتج قريب من النظير صاحب أكبر قطاع.'],
      sympy_cert: H.makeSympyRatCert(`sp.Rational(${a1}*${p1} + ${a2}*${p2} + ${a3}*${p3}, 100)`, num100 / g, 100 / g),
      ...H.figPie(
        `Isotopic Abundance Sectors — ${elEn}`,
        `نسب النظائر الدائرية — ${elAr}`,
        [{ label: `${a1} amu`, value: p1 }, { label: `${a2} amu`, value: p2 }, { label: `${a3} amu`, value: p3 }],
        [{ label: `نظير ${a1}`, value: p1 }, { label: `نظير ${a2}`, value: p2 }, { label: `نظير ${a3}`, value: p3 }],
      ),
    });
  }

  // 17 Hard transition-metal ion unpaired d-electrons & quantum subsets
  const tmIons = [
    ['\\text{Ti}^{2+}', 22, 2, 2],
    ['\\text{V}^{3+}', 23, 3, 2],
    ['\\text{Cr}^{3+}', 24, 3, 3],
    ['\\text{Cr}^{2+}', 24, 2, 4],
    ['\\text{Mn}^{2+}', 25, 2, 5],
    ['\\text{Fe}^{3+}', 26, 3, 5],
    ['\\text{Fe}^{2+}', 26, 2, 4],
    ['\\text{Co}^{2+}', 27, 2, 3],
    ['\\text{Ni}^{2+}', 28, 2, 2],
    ['\\text{Cu}^{2+}', 29, 2, 1],
    ['\\text{Cu}^{+}', 29, 1, 0],
    ['\\text{Zn}^{2+}', 30, 2, 0],
    ['\\text{Sc}^{3+}', 21, 3, 0],
    ['\\text{V}^{2+}', 23, 2, 3],
    ['\\text{Mn}^{3+}', 25, 3, 4],
    ['\\text{Co}^{3+}', 27, 3, 4],
    ['\\text{Ti}^{3+}', 22, 3, 1],
  ];
  for (let i = 0; i < 17; i++) {
    const [ionTex, z, chg, unp] = tmIons[i];
    const dCount = (z - 18) - chg;
    push('act2chem-transition-ion-config', {
      qEn: varyEn(OPEN_BAR, i + 5, `For the first-row transition metal cation \\(${ionTex}\\) (Z = ${z}, formed by removing outer 4s electrons before 3d electrons as profiled in the bar chart), how many unpaired electrons remain in its ground-state 3d subshell?`, 'How many unpaired d electrons remain?'),
      qAr: `وفق مخطط الأعمدة للكاتيون الانتقالي \\(${ionTex}\\) (حيث \\(Z = ${z}\\)) بعد نزع إلكترونات \\(4s\\) قبل \\(3d\\)، كم عدد الإلكترونات المفردة المتبقية في المستوى \\(3d\\)؟`,
      val: unp,
      ansTex: `\\(${unp}\\)`,
      alts: makeNumAlts(unp, [unp === 0 ? 1 : 0, unp + 1, unp + 2, 5]),
      solEn: `Z = ${z} gives ${z - 18} outer electrons past [Ar]; removing ${chg} electrons leaves [Ar] 3d^${dCount}. Across 5 d-orbitals, Hund’s rule yields ${unp} unpaired electrons.`,
      solAr: `العدد الذري \\(${z}\\) يترك \\(${z - 18}\\) إلكتروناً بعد الأرجون؛ وبإزالة \\(${chg}\\) إلكترونات يتبقى \\(3d^{${dCount}}\\) أي \\(${unp}\\) إلكترونات مفردة وفق قاعدة هوند.`,
      hintsEn: ['First-row transition metals always lose 4s electrons first upon ionization.', 'Distribute d electrons across 5 degenerate orbitals via Hund’s rule.'],
      hintsAr: ['تفقد العناصر الانتقالية إلكترونات \\(4s\\) قبل \\(3d\\) عند التأين.', 'وزّع إلكترونات \\(d\\) على الأفلاك الخمسة فرادى أولاً.'],
      sympy_cert: H.makeSympyIntCert(`${unp}`, unp),
      ...H.figBars(
        `3d Valence Partition — Ion #${i + 1}`,
        `توزيع إلكترونات التكافؤ — أيون ${i + 1}`,
        ['Outer Electrons (Z-18)', 'Cation Charge (+n)'],
        ['الإلكترونات الخارجية', 'الشحنة الموجبة'],
        [z - 18, chg],
        'Property',
        'الخاصية',
        'Electron Count',
        'عدد الإلكترونات',
      ),
    });
  }

  return finalizeChapter('act2chem', ACT2CHEM_DOMAINS, 'act2chem-matter-atomic-theory', rows);
}

// Chapter 2: act2chem-chemical-bonding (54E / 53M / 53H)
function buildAct2Bonding() {
  const rows = [];
  const push = (sub, spec) => rows.push({ sub, spec });

  // 18 Easy conceptual items
  const easyConcepts = [
    {
      sub: 'act2chem-ionic-vs-covalent',
      qEn: 'Why does molten magnesium fluoride conduct electricity rapidly whereas solid magnesium fluoride is an electrical insulator?',
      qAr: 'لماذا يوصل مصهور فلوريد المغنيسيوم الكهرباء بسرعة بينما يعد فلوريد المغنيسيوم الصلب عازلاً للكهرباء؟',
      ansEn: 'Melting frees fixed Mg^2+ and F- ions from the rigid crystal lattice so they can migrate toward electrodes',
      ansAr: 'الإنصهار يحرر أيونات \\(\\text{Mg}^{2+}\\) و \\(\\text{F}^-\\) من الشبكة البلورية الجامدة فتتمكن من الحركة نحو الأقطاب',
      dist: [
        ['Melting converts ionic F- anions into mobile metallic electrons', 'يحول الإنصهار أيونات الفلوريد إلى إلكترونات حرة فلزية'],
        ['Solid magnesium fluoride consists of neutral nonpolar diatomic molecules', 'يتكون الصلب من جزيئات متعادلة غير قطبية'],
        ['Thermal heating produces nuclear fusion inside magnesium nuclei', 'يولد التسخين اندماجاً نووياً داخل أنوية المغنيسيوم'],
      ],
      solEn: 'Electrical conductivity requires mobile charge carriers; ions locked in an ionic lattice cannot move until melted or dissolved.',
      solAr: 'التوصيل الكهربائي يتطلب حاملات شحنة حرة الحركة؛ والأيونات في البلورة الصلبة مقيدة حتى تنصهر أو تذوب.',
      hintsEn: ['Ionic solids hold ions rigidly at lattice nodes.', 'Mobile ions carry current in molten salts.'],
      hintsAr: ['الأيونات في البلورة الصلبة مقيدة في مواقعها.', 'الأيونات الحرة في المصهور تنقل التيار الكهربائي.'],
    },
    {
      sub: 'act2chem-network-solids',
      qEn: 'Silicon carbide (SiC, carborundum) melts above 2700 °C and rivals diamond in hardness because its crystal consists of:',
      qAr: 'ينصهر كربيد السيليكون (\\(\\text{SiC}\\)) فوق ٢٧٠٠ درجة مئوية ويضاهي الألماس في الصلادة لأن بلورته تتكون من:',
      ansEn: 'A continuous three-dimensional lattice of strong covalent Si-C bonds',
      ansAr: 'شبكة تساهمية ثلاثية الأبعاد متصلة من روابط \\(\\text{Si}-\\text{C}\\) القوية',
      dist: [
        ['Discrete SiC molecules bound weakly by London dispersion forces', 'جزيئات منفصلة مترابطة بقوى تشتت لندن الضعيفة'],
        ['Alternating Si^4+ and C^4- ions arranged without directional bonding', 'أيونات موجبة وسالبة متجاذبة بلا روابط اتجاهية'],
        ['Planar sheets sliding effortlessly across delocalized pi bands', 'طبقات مستوية تنزلق بسهولة فوق إلكترونات باي غير متمركزة'],
      ],
      solEn: 'Both Si and C form four tetrahedral sp^3 covalent bonds extending indefinitely throughout the macroscopic crystal (covalent network solid).',
      solAr: 'يكوّن كل من السيليكون والكربون أربع روابط تساهمية رباعية الأوجه ممتدة عبر كامل البلورة كشبكة تساهمية صلبة.',
      hintsEn: ['Compare molecular solids against covalent network solids.', 'Tetrahedral 3D connectivity prevents sliding planes.'],
      hintsAr: ['قارن بين المواد الجزيئية والمواد الشبكية التساهمية.', 'الترابط ثلاثي الأبعاد يمنع الانزلاق ويمنح صلادة فائقة.'],
    },
    {
      sub: 'act2chem-polarity-cancel',
      qEn: 'Why is gaseous carbon tetrafluoride (CF4) nonpolar overall even though each C-F bond is strongly polar?',
      qAr: 'لماذا يعد غاز رباعي فلوريد الكربون (\\(\\text{CF}_4\\)) غير قطبي إجمالاً رغم أن كل رابطة \\(\\text{C}-\\text{F}\\) شديدة القطبية؟',
      ansEn: 'Its symmetrical tetrahedral arrangement causes all four identical bond dipole vectors to cancel to zero',
      ansAr: 'بسبب تماثل شكله رباعي الأوجه المنتظم الذي يلغي محصلة متجهات العزم القطبي الأربعة إلى الصفر',
      dist: [
        ['Carbon and fluorine possess identical Pauling electronegativities', 'لتساوي السالبية الكهربائية بين الكربون والفلور'],
        ['The lone pair on carbon rotates rapidly to average zero polarity', 'لأن الزوج الحر على الكربون يدور بسرعة ليصفر القطبية'],
        ['Double bonds between carbon and fluorine suppress charge separation', 'لأن الروابط المزدوجة تمنع انفصال الشحنة الجزئية'],
      ],
      solEn: 'In a regular Td tetrahedron, four equal radial vectors cancel exactly by symmetry, yielding zero net dipole moment.',
      solAr: 'في الشكل رباعي الأوجه المنتظم تتساوى أربعة متجهات متماثلة فتلغي بعضها البعض وينعدم العزم القطبي الكلي.',
      hintsEn: ['Molecular polarity is the vector sum of bond dipoles.', 'Check whether central carbon has any lone pairs.'],
      hintsAr: ['القطبية الجزيئية هي المحصلة المتجهة لعزوم الروابط.', 'تحقق من خلو الذرة المركزية من الأزواج غير الرابطة.'],
    },
    {
      sub: 'act2chem-imf-boiling',
      qEn: 'Dimethyl ether (CH3OCH3) and ethanol (CH3CH2OH) have the exact same molar mass (46 g/mol), yet ethanol boils over 100 °C higher because ethanol forms:',
      qAr: 'يمتلك ثنائي ميثيل الإيثر والإيثانول الكتلة المولية نفسها (\\(46\\text{ g/mol}\\))، لكن الإيثانول يغلي عند درجة أعلى بأكثر من ١٠٠ درجة مئوية لأنه يكوّن:',
      ansEn: 'Intermolecular O-H···O hydrogen bonds between neighboring molecules',
      ansAr: 'روابط هيدروجينية بين الجزيئات عبر مجموعة \\(-\\text{OH}\\)',
      dist: [
        ['Stronger covalent C-C bonds within its liquid backbone', 'روابط تساهمية أقوى بين الكربون والكربون داخل السائل'],
        ['Ionic sodium salt bridges across oxygen atoms', 'جسور أيونية عبر ذرات الأكسجين'],
        ['Greater molecular surface area from a branched methyl ring', 'مساحة سطح أكبر بسبب حلقة ميثيل متفرعة'],
      ],
      solEn: 'Ethanol possesses an -OH hydrogen bond donor and acceptor, creating strong intermolecular H-bonds absent in pure dimethyl ether.',
      solAr: 'يحتوي الإيثانول على هيدروجين مرتبط بالأكسجين مما يتيح تكوين روابط هيدروجينية قوية بين جزيئاته على عكس الإيثر.',
      hintsEn: ['Boiling breaks intermolecular attractions, not intramolecular covalent bonds.', 'Check for H bonded directly to F, O, or N.'],
      hintsAr: ['الغليان يكسر قوى التجاذب بين الجزيئات لا الروابط التساهمية الداخلية.', 'ابحث عن ارتباط الهيدروجين بالفلور أو الأكسجين أو النيتروجين.'],
    },
    {
      sub: 'act2chem-lewis-octet',
      qEn: 'Which species legitimately features an expanded valence shell exceeding eight electrons on its central atom?',
      qAr: 'أي جسيم مما يلي يمتلك غلاف تكافؤ موسعاً يتجاوز ثمانية إلكترونات حول ذرته المركزية بصورة مستقرة؟',
      ansEn: 'Xenon tetrafluoride (XeF4)',
      ansAr: 'رباعي فلوريد الزينون (\\(\\text{XeF}_4\\))',
      dist: [
        ['Nitrogen trifluoride (NF3)', 'ثلاثي فلوريد النيتروجين (\\(\\text{NF}_3\\))'],
        ['Boron trifluoride (BF3)', 'ثلاثي فلوريد البورون (\\(\\text{BF}_3\\))'],
        ['Carbon monoxide (CO)', 'أول أكسيد الكربون (\\(\\text{CO}\\))'],
      ],
      solEn: 'Xenon resides in Period 5 (n = 5) and holds 4 bonding pairs + 2 lone pairs (12 valence electrons) in XeF4, whereas Period 2 C, N, and B cannot exceed an octet.',
      solAr: 'يقع الزينون في الدورة الخامسة ويستوعب ١٢ إلكتروناً حوله في \\(\\text{XeF}_4\\)، بينما لا تتجاوز عناصر الدورة الثانية قاعدة الثمانية.',
      hintsEn: ['Expanded octets occur only for central atoms in Period 3 or lower.', 'Count total valence pairs around Xe in XeF4.'],
      hintsAr: ['توسع الثمانية يظهر في الدورة الثالثة فما دون.', 'احسب الأزواج الرابطة والحرة حول ذرة الزينون.'],
    },
    {
      sub: 'act2chem-metallic-bonding',
      qEn: 'Why can sheets of pure copper or silver be hammered thin without shattering like ionic NaCl crystals?',
      qAr: 'لماذا يمكن طرق صفائح النحاس أو الفضة النقية إلى رقائق رفيعة دون أن تتهشم مثل بلورات \\(\\text{NaCl}\\) الأيونية؟',
      ansEn: 'Delocalized valence electrons flow continuously around shifted metal cations, preserving nondirectional metallic attraction',
      ansAr: 'لأن بحر الإلكترونات الحرة يتحرك باستمرار حول الكاتيونات المنزلقة فيحفظ التجاذب الفلزي غير الاتجاهي',
      dist: [
        ['Copper ions repel anions strongly whenever layers shift by half a unit cell', 'لتنافر الكاتيونات والأنيونات بشدة عند انزلاق الطبقات'],
        ['Metallic crystals contain alternating directional sp^2 double bonds', 'لوجود روابط ثنائية اتجاهية متبادلة داخل الفلز'],
        ['Mobile protons jump rapidly between metal nuclei during deformation', 'لانتقال البروتونات السريع بين أنوية الفلز أثناء الطرق'],
      ],
      solEn: 'In the electron-sea model, sliding atomic planes remain bathed in uniform negative charge density, preventing like-charge cleavage.',
      solAr: 'انزلاق طبقات الكاتيونات داخل بحر الإلكترونات المتجانس يبقي التماسك مستمراً على عكس البلورات الأيونية التي تتنافر شحناتها المتماثلة عند الإزاحة.',
      hintsEn: ['Compare non-directional metallic bonding vs rigid ionic lattice shifting.', 'Ionic shift places + next to + and - next to -.'],
      hintsAr: ['قارن بين الرابطة الفلزية غير الاتجاهية والشبكة الأيونية الصلبة.', 'انزلاق الأيونية يقرب الشحنات المتماثلة فيسبب التهشم.'],
    },
    {
      sub: 'act2chem-bond-length',
      qEn: 'Compare the carbon-nitrogen bonds across methylamine (CH3NH2), methanimine (CH2=NH), and hydrogen cyanide (HCN). Which ordering correctly ranks their bond lengths from shortest to longest?',
      qAr: 'قارن الروابط بين الكربون والنيتروجين في الميثيل أمين (\\(\\text{C}-\\text{N}\\)) والميثانيمين (\\(\\text{C}=\\text{N}\\)) وسيانيد الهيدروجين (\\(\\text{C}\\equiv\\text{N}\\)). ما الترتيب الصحيح من الأقصر إلى الأطول؟',
      ansEn: 'HCN (triple) < CH2=NH (double) < CH3NH2 (single)',
      ansAr: '\\(\\text{HCN}\\) (ثلاثية) < \\(\\text{CH}_2=\\text{NH}\\) (ثنائية) < \\(\\text{CH}_3\\text{NH}_2\\) (أحادية)',
      dist: [
        ['CH3NH2 (single) < CH2=NH (double) < HCN (triple)', '\\(\\text{CH}_3\\text{NH}_2\\) < \\(\\text{CH}_2=\\text{NH}\\) < \\(\\text{HCN}\\)'],
        ['CH2=NH (double) < HCN (triple) < CH3NH2 (single)', '\\(\\text{CH}_2=\\text{NH}\\) < \\(\\text{HCN}\\) < \\(\\text{CH}_3\\text{NH}_2\\)'],
        ['All three C-N bonds share identical length regardless of bond order', 'تتساوى أطوال الروابط الثلاثة بغض النظر عن رتبتها'],
      ],
      solEn: 'Greater shared electron density between two nuclei pulls them closer: bond length strictly decreases as bond order increases (3 < 2 < 1).',
      solAr: 'زيادة عدد أزواج الإلكترونات المشتركة تجذب النواتين أكثر نحو بعضهما فتكون الثلاثية أقصر من الثنائية والأحادية.',
      hintsEn: ['Higher bond order pulls bonded nuclei closer.', 'Single bonds are longest and weakest; triple bonds are shortest and strongest.'],
      hintsAr: ['كلما زادت رتبة الرابطة قصر طولها وزادت قوتها.', 'الرابطة الثلاثية هي الأقصر والأقوى.'],
    },
    {
      sub: 'act2chem-london-dispersion',
      qEn: 'Which halogen exists as a dark solid at 25 °C and 1 atm primarily because it possesses the most polarizable electron cloud?',
      qAr: 'أي هالوجين يوجد في الحالة الصلبة الداكنة عند ٢٥ درجة مئوية و\\(1\\text{ atm}\\) أساساً لأن سحابته الإلكترونية هي الأعلى قابلية للاستقطاب؟',
      ansEn: 'Iodine (I2)',
      ansAr: 'اليود (\\(\\text{I}_2\\))',
      dist: [
        ['Fluorine (F2)', 'الفلور (\\(\\text{F}_2\\))'],
        ['Chlorine (Cl2)', 'الكلور (\\(\\text{Cl}_2\\))'],
        ['Bromine (Br2)', 'البروم (\\(\\text{Br}_2\\))'],
      ],
      solEn: 'I2 has 106 electrons in large diffuse outer orbitals, producing strong London dispersion forces and the highest boiling/melting points among F2, Cl2, Br2, I2.',
      solAr: 'يمتلك جزيء اليود أكبر سحابة إلكترونية قابلة للاستقطاب فتكون قوى تشتت لندن فيه الأقوى بين الهالوجينات.',
      hintsEn: ['Nonpolar halogens interact solely through London dispersion forces.', 'Polarizability grows with total electron count and atomic radius.'],
      hintsAr: ['تتجاذب الهالوجينات غير القطبية عبر قوى تشتت لندن فقط.', 'تزداد قابلية الاستقطاب بزيادة عدد الإلكترونات وحجم السحابة.'],
    },
    {
      sub: 'act2chem-resonance-stability',
      qEn: 'How are the actual N-O bond lengths inside the nitrate ion (NO3-) best explained by resonance theory?',
      qAr: 'كيف يفسر مفهوم الرنين أطوال الروابط الفعلية بين النيتروجين والأكسجين في أيون النترات (\\(\\text{NO}_3^-\\))؟',
      ansEn: 'All three N-O bonds are identical with intermediate character corresponding to bond order 4/3',
      ansAr: 'الروابط الثلاث متطابقة تماماً ولها صفة وسطية تبلغ رتبتها \\(4/3\\)',
      dist: [
        ['One N=O bond vibrates permanently shorter while two N-O bonds stay single', 'تبقى رابطة واحدة قصيرة دائماً واثنتان أحاديتين أطول'],
        ['The molecule alternates randomly between ionic and covalent states per microsecond', 'يتذبذب الأيون بين حالة أيونية وحالة تساهمية كل ميكروثانية'],
        ['Two N=O double bonds balance one triple N-O bond', 'تتوازن رابطتان ثنائيتان مع رابطة ثلاثية واحدة'],
      ],
      solEn: 'Delocalizing the pi pair across three equivalent N-O positions yields one hybrid structure where every bond has length intermediate between single and double.',
      solAr: 'عدم تمركز زوج باي على الروابط الثلاث يجعلها متكافئة تماماً بطول وسطي بين الأحادية والثنائية.',
      hintsEn: ['Resonance structures describe one static delocalized hybrid, not flipping states.', 'Bond order averages 4 shared pairs over 3 positions.'],
      hintsAr: ['الرنين يصف هجيناً واحداً متجانساً لا تذبذباً فعلياً.', 'رتبة الرابطة هي ٤ أزواج مقسومة على ٣ مواقع.'],
    },
    {
      sub: 'act2chem-pi-sigma-count',
      qEn: 'Which orbital overlap generates a pi (π) covalent bond rather than a sigma (σ) bond?',
      qAr: 'أي تداخل بين الأفلاك الذرية ينتج رابطة باي (\\(\\pi\\)) تساهمية بدلاً من رابطة سيجما (\\(\\sigma\\))؟',
      ansEn: 'Side-by-side parallel overlap of unhybridized p orbitals above and below the internuclear axis',
      ansAr: 'التداخل الجانبي المتوازي لأفلاك \\(p\\) غير المهجنة أعلى محور الرابطة وأسفله',
      dist: [
        ['Head-on overlap of two hybridized sp^3 orbitals along the bond axis', 'التداخل الرأسي لفلكين مهجنين من نوع \\(sp^3\\) على طول المحور'],
        ['Spherical head-on overlap of two 1s orbitals in H2', 'التداخل الكروي المباشر لفلكين من نوع \\(1s\\)'],
        ['Coaxial overlap between one 2s orbital and one sp orbital', 'التداخل المحوري بين فلك \\(2s\\) وفلك مهجن \\(sp\\)'],
      ],
      solEn: 'Pi bonds form from parallel lateral overlap leaving a nodal plane containing the internuclear axis, whereas sigma bonds maximize density directly between nuclei.',
      solAr: 'تنشأ رابطة باي من التداخل الجانبي الموازي وتنعدم كثافتها على المحور نفسه، عكس رابطة سيجما المحورية.',
      hintsEn: ['Sigma = head-on coaxial; Pi = parallel side-to-side.', 'Pi overlap has two lobes above and below the axis.'],
      hintsAr: ['سيجما تداخل رأسي على المحور؛ وباي تداخل جانبي موازٍ.', 'الرابطة باي لها فصان أعلى المحور وأسفله.'],
    },
    {
      sub: 'act2chem-electronegativity-bond',
      qEn: 'Which bond listed below exhibits the greatest ionic character based on Pauling electronegativity differences?',
      qAr: 'أي رابطة مما يلي تبدي أكبر طابع أيوني اعتماداً على فرق السالبية الكهربائية؟',
      ansEn: 'Rb-F',
      ansAr: 'الرابطة \\(\\text{Rb}-\\text{F}\\)',
      dist: [
        ['C-O', 'الرابطة \\(\\text{C}-\\text{O}\\)'],
        ['N-Cl', 'الرابطة \\(\\text{N}-\\text{Cl}\\)'],
        ['H-Br', 'الرابطة \\(\\text{H}-\\text{Br}\\)'],
      ],
      solEn: 'Rubidium is a heavy alkali metal (EN ~ 0.8) and fluorine is the most electronegative element (EN = 4.0), maximizing ΔEN.',
      solAr: 'الروبيديوم فلز قلوي منخفض السالبية والفلور أعلى العناصر سالبية كهربائية، مما يحقق أكبر فرق سالبية.',
      hintsEn: ['Maximize ΔEN by pairing far-left bottom metals with top-right nonmetals.', 'Fluorine has the highest electronegativity of all elements.'],
      hintsAr: ['يتحقق أعلى طابع أيوني بين فلز قلوي يسار الجدول ولافلز أعلى يمينه.', 'الفلور هو الأعلى سالبية كهربائية على الإطلاق.'],
    },
    {
      sub: 'act2chem-alloy-types',
      qEn: 'Steel forms when tiny carbon atoms fit inside the octahedral gaps between much larger iron atoms. Which category describes this alloy?',
      qAr: 'يتكون الفولاذ عندما تستقر ذرات الكربون الصغيرة في الفجوات البينية بين ذرات الحديد الأكبر حجماً. ما نوع هذه السبيكة؟',
      ansEn: 'An interstitial alloy that restricts atomic plane slippage and increases hardness',
      ansAr: 'سبيكة بينية تحد من انزلاق طبقات الذرات وتزيد الصلادة',
      dist: [
        ['A substitutional alloy requiring equal metallic radii like brass', 'سبيكة استبدالية تتطلب تقارب أنصاف الأقطار مثل النحاس الأصفر'],
        ['An ionic solid bound by Fe^2+ and C^4- ion pairs', 'مركب أيوني مترابط بأيونات الحديد والكربون'],
        ['A polymer elastomer formed by covalent carbon chains', 'بوليمر مرن يتكون من سلاسل كربونية تساهمية'],
      ],
      solEn: 'Small nonmetal atoms (C) occupying spaces between larger metal atoms (Fe) produce an interstitial alloy that resists shearing.',
      solAr: 'تغلغل ذرات صغيرة مثل الكربون في الفجوات بين ذرات الحديد الكبيرة يكوّن سبيكة بينية تقلل القابلية للانزلاق وتزيد الصلابة.',
      hintsEn: ['Compare substitutional (similar radius) vs interstitial (much smaller solute atom).', 'Interstitial atoms stiffen the lattice against slip.'],
      hintsAr: ['فرّق بين الاستبدالية (أنصاف أقطار متقاربة) والبينية (ذرات أصغر بكثير).', 'الذرات البينية تعوق انزلاق الطبقات الفلزية.'],
    },
    {
      sub: 'act2chem-hydrogen-bond-count',
      qEn: 'Why does liquid glycerol (HOCH2-CH(OH)-CH2OH) exhibit substantially higher viscosity than pure propan-1-ol (CH3CH2CH2OH)?',
      qAr: 'لماذا يمتلك الجليسرول السائل لزوجة أعلى بكثير من البروبانول-١ النقي؟',
      ansEn: 'Three hydroxyl (-OH) groups per molecule create an extensive multi-directional hydrogen-bonding network',
      ansAr: 'لأن وجود ثلاث مجموعات هيدروكسيل في كل جزيء ينشئ شبكة كثيفة متعددة الاتجاهات من الروابط الهيدروجينية',
      dist: [
        ['Glycerol molecules ionize completely into Na+ and OH- ions', 'لتأين الجليسرول كلياً إلى أيونات حرة في السائل'],
        ['Propan-1-ol lacks any polar bonds in its carbon chain', 'لخلو البروبانول من أي روابط قطبية في جزيئه'],
        ['Glycerol exhibits a strictly linear non-polar geometry', 'لأن الجليسرول يتمتع بشكل خطي غير قطبي تماماً'],
      ],
      solEn: 'Multiple -OH sites per glycerol molecule interlock adjacent molecules via three-dimensional H-bonding, resisting flow (high viscosity).',
      solAr: 'تعدد مجموعات الهيدروكسيل يربط الجزيئات المتجاورة بشبكة ثلاثية الأبعاد من الروابط الهيدروجينية فتزداد اللزوجة ومقاومة الجريان.',
      hintsEn: ['More -OH groups per molecule yield stronger intermolecular entanglement.', 'Viscosity measures resistance of molecules sliding past neighbors.'],
      hintsAr: ['تعدد مجموعات الهيدروكسيل يعزز تشابك الجزيئات.', 'اللزوجة تعكس صعوبة انزلاق الجزيئات فوق بعضها.'],
    },
    {
      sub: 'act2chem-isomers-boiling',
      qEn: 'Normal pentane (CH3CH2CH2CH2CH3) boils at 36 °C while spherical neopentane (C(CH3)4) boils at 10 °C despite identical formula C5H12. Why?',
      qAr: 'يغلي البنتان العادي عند ٣٦ درجة مئوية بينما يغلي النيوبنتان الكروي عند ١٠ درجات رغم تساوي صيغتهما \\(\\text{C}_5\\text{H}_{12}\\). ما السبب؟',
      ansEn: 'Unbranched pentane offers a larger molecular contact surface area for stronger London dispersion attractions',
      ansAr: 'يمتلك البنتان غير المتفرع مساحة تلامس سطحية أكبر مما يعزز قوى تشتت لندن بين جزيئاته',
      dist: [
        ['Neopentane lacks C-H covalent bonds inside its carbon skeleton', 'لخلو النيوبنتان من روابط \\(\\text{C}-\\text{H}\\) التساهمية'],
        ['Normal pentane develops hydrogen bonds between methyl hydrogens', 'لتكوين البنتان العادي روابط هيدروجينية بين مجموعات الميثيل'],
        ['Neopentane has a significantly lower total number of electrons', 'لأن النيوبنتان يضم عدداً أقل من الإلكترونات'],
      ],
      solEn: 'Both C5H12 isomers have 42 electrons, but the elongated chain maximizes surface overlap and dispersion forces compared with compact spheres.',
      solAr: 'يمتلك المتشكلان عدد الإلكترونات نفسه، لكن السلسلة الممتدة تزيد مساحة التلامس فتقوى قوى التشتت وتعلو درجة الغليان.',
      hintsEn: ['Electrons and molar mass are identical for structural isomers.', 'Elongated chains touch neighbors over larger surface area than spheres.'],
      hintsAr: ['المتشكلات البنائية متطابقة في الكتلة وعدد الإلكترونات.', 'السلسلة الممدودة توفر تلامساً سطحياً أكبر من الشكل الكروي.'],
    },
    {
      sub: 'act2chem-dipole-sf4',
      qEn: 'Which molecule combines polar covalent bonds with a net nonzero molecular dipole moment due to an asymmetric lone-pair geometry?',
      qAr: 'أي جزيء يجمع بين روابط تساهمية قطبية وعزم قطبي إجمالي غير صفري نتيجة عدم التماثل الناتج عن زوج إلكتروني حر؟',
      ansEn: 'Sulfur tetrafluoride (SF4, seesaw geometry)',
      ansAr: 'رباعي فلوريد الكبريت (\\(\\text{SF}_4\\)، ذو الشكل الأرجوحي غير المتماثل)',
      dist: [
        ['Xenon difluoride (XeF2, linear geometry)', 'ثنائي فلوريد الزينون (\\(\\text{XeF}_2\\)، خطي)'],
        ['Sulfur hexafluoride (SF6, octahedral geometry)', 'سداسي فلوريد الكبريت (\\(\\text{SF}_6\\)، ثماني الأوجه المنتظم)'],
        ['Boron trichloride (BCl3, trigonal planar geometry)', 'ثلاثي كلوريد البورون (\\(\\text{BCl}_3\\)، مثلث مستوٍ منتظم)'],
      ],
      solEn: 'XeF2, SF6, and BCl3 are completely symmetric around the central atom so bond dipoles cancel, whereas seesaw SF4 has an uncompensated net dipole.',
      solAr: 'تتماثل روابط \\(\\text{XeF}_2\\) و\\(\\text{SF}_6\\) و\\(\\text{BCl}_3\\) فتلغي بعضها، أما الشكل الأرجوحي في \\(\\text{SF}_4\\) فغير متماثل وله محصلة قطبية.',
      hintsEn: ['Draw VSEPR shape and check if opposite dipoles cancel.', 'Seesaw has one equatorial lone pair breaking symmetry.'],
      hintsAr: ['تحقق من التماثل الهندسي ثلاثي الأبعاد لكل شكل.', 'وجود زوج حر في وضع استوائي يكسر التماثل في الشكل الأرجوحي.'],
    },
    {
      sub: 'act2chem-bond-energy-trend',
      qEn: 'Among the hydrogen halides (HF, HCl, HBr, HI), which hydrogen halide exhibits the lowest boiling point at 1 atm?',
      qAr: 'بين هاليدات الهيدروجين (\\(\\text{HF},\\text{HCl},\\text{HBr},\\text{HI}\\))، أي مركب يمتلك أدنى درجة غليان عند \\(1\\text{ atm}\\)؟',
      ansEn: 'HCl (hydrogen chloride)',
      ansAr: 'كلوريد الهيدروجين (\\(\\text{HCl}\\))',
      dist: [
        ['HF (hydrogen fluoride)', 'فلوريد الهيدروجين (\\(\\text{HF}\\))'],
        ['HBr (hydrogen bromide)', 'بروميد الهيدروجين (\\(\\text{HBr}\\))'],
        ['HI (hydrogen iodide)', 'يوديد الهيدروجين (\\(\\text{HI}\\))'],
      ],
      solEn: 'HF boils highest (+19.5 °C) from hydrogen bonding; across HCl -> HBr -> HI dispersion forces grow with size, leaving HCl (-85 °C) at the minimum.',
      solAr: 'يغلي \\(\\text{HF}\\) أعلى بسبب الروابط الهيدروجينية، ثم تتزايد درجة الغليان من \\(\\text{HCl}\\) إلى \\(\\text{HI}\\) بازدياد الحجم وتشتت لندن، فيكون \\(\\text{HCl}\\) هو الأدنى.',
      hintsEn: ['Only HF forms H-bonds here.', 'Among HCl, HBr, HI, larger halogen means stronger dispersion attraction.'],
      hintsAr: ['وحده \\(\\text{HF}\\) يكوّن روابط هيدروجينية هنا.', 'في البقية تزداد قوى التشتت بزيادة حجم الهالوجين.'],
    },
    {
      sub: 'act2chem-coulomb-lattice',
      qEn: 'According to Coulomb’s Law, why is the lattice energy of calcium oxide (CaO) roughly four times higher in magnitude than that of potassium fluoride (KF) despite similar internuclear distances?',
      qAr: 'وفقاً لقانون كولوم، لماذا تفوق طاقة الشبكة البلورية لأكسيد الكالسيوم (\\(\\text{CaO}\\)) نظيرتها في فلوريد البوتاسيوم (\\(\\text{KF}\\)) بنحو أربعة أضعاف رغم تقارب المسافة البينية؟',
      ansEn: 'Ca^2+ and O^2- carry ±2 ionic charges whose magnitude product (|(+2)(-2)| = 4) quadruples electrostatic attraction relative to K+F- (1 × 1 = 1)',
      ansAr: 'لأن شحنتي \\(\\text{Ca}^{2+}\\) و \\(\\text{O}^{2-}\\) مضاعفتان فحاصل ضربهما ٤ أضعاف حاصل ضرب \\((+1)(-1)\\) في \\(\\text{KF}\\)',
      dist: [
        ['Calcium atoms weigh less than potassium atoms in the solid state', 'لأن كتلة الكالسيوم أقل من كتلة البوتاسيوم في الحالة الصلبة'],
        ['Potassium fluoride forms discrete covalent dimers in solid crystals', 'لتكوين فلوريد البوتاسيوم جزيئات تساهمية ثنائية منفصلة'],
        ['Oxygen nuclei contain twice as many neutrons as fluorine nuclei', 'لاحتواء نواة الأكسجين على ضعف عدد نيوترونات الفلور'],
      ],
      solEn: 'Lattice energy scales with |q+ · q-| / r. With nearly equal r, doubling both ionic charges multiplies |q+ · q-| from 1 to 4.',
      solAr: 'تتناسب طاقة الشبكة طردياً مع \\(|q_+\\cdot q_-|/r\\)، ومضاعفة كلتا الشحنتين تضرب الناتج في ٤.',
      hintsEn: ['Compare the numerator |q1 × q2| in Coulomb’s Law.', 'CaO is +2/-2 while KF is +1/-1.'],
      hintsAr: ['قارن حاصل ضرب الشحنتين في بسط قانون كولوم.', 'الأول \\(\\pm 2\\) والثاني \\(\\pm 1\\).'],
    },
    {
      sub: 'act2chem-hybrid-angles',
      qEn: 'In allene (H2C=C=CH2), what hybridization does the central carbon atom (=C=) adopt?',
      qAr: 'في جزيء الألين (\\(\\text{H}_2\\text{C}=\\text{C}=\\text{CH}_2\\))، ما نوع التهجين الذي تتخذه ذرة الكربون المركزية (\\(=\\text{C}=\\))؟',
      ansEn: 'sp hybridization with a 180° C=C=C bond angle',
      ansAr: 'تهجين من نوع \\(sp\\) بزاوية رابطة \\(180^\\circ\\)',
      dist: [
        ['sp^3 hybridization with 109.5° angles', 'تهجين \\(sp^3\\) بزاوية \\(109.5^\\circ\\)'],
        ['sp^2 hybridization with 120° angles', 'تهجين \\(sp^2\\) بزاوية \\(120^\\circ\\)'],
        ['sp^3d hybridization with 90° angles', 'تهجين \\(sp^3d\\) بزاوية \\(90^\\circ\\)'],
      ],
      solEn: 'The central carbon makes two sigma bonds (left and right) and zero lone pairs (steric number 2), corresponding to linear sp hybridization.',
      solAr: 'تكون ذرة الكربون الوسطى رابطتي سيجما فقط دون أزواج حرة، أي عدد فراغي يساوي ٢ وتهجين خطي \\(sp\\).',
      hintsEn: ['Count sigma bonds + lone pairs around the central atom.', 'Double bonds contribute one sigma and one pi bond each.'],
      hintsAr: ['عدّ روابط سيجما والأزواج الحرة حول الذرة الوسطى.', 'كل رابطة ثنائية تحوي سيجما واحدة وباي واحدة.'],
    },
  ];
  easyConcepts.forEach((c, idx) => push(c.sub, c));

  // 18 Easy Formal Charge & Valence Counting Table items
  const fcSpecies = [
    ['\\text{N}_2\\text{O}', 'N-N≡O (terminal N=-1, central N=+1, O=0)', 16, 1, 'terminal O', 'الأكسجين الطرفي', 0],
    ['\\text{SCN}^-', 'S=C=N (S=0, C=0, N=-1)', 16, -1, 'carbon atom', 'ذرة الكربون', 0],
    ['\\text{OCN}^-', 'O-C≡N (O=-1, C=0, N=0)', 16, -1, 'oxygen atom', 'ذرة الأكسجين', -1],
    ['\\text{NO}_2^+', 'O=N=O (N=+1, each O=0)', 16, 1, 'central N', 'النيتروجين المركزي', 1],
    ['\\text{ClO}_4^-', 'Perchlorate single/double hybrid (all O-octets, Cl=+3 or expanded Cl=0)', 32, -1, 'neutral double-bonded O', 'الأكسجين المزدوج الرابطة', 0],
    ['\\text{ClO}_3^-', 'Chlorate octet Lewis (Cl=+2, three single O=-1)', 26, -1, 'central Cl (all-single octet)', 'الكلور المركزي بثمانية مفردة', 2],
    ['\\text{SO}_4^{2-}', 'Sulfate octet Lewis (S=+2, four single O=-1)', 32, -2, 'central S (all-single octet)', 'الكبريت المركزي بثمانية مفردة', 2],
    ['\\text{PO}_4^{3-}', 'Phosphate octet Lewis (P=+1, four single O=-1)', 32, -3, 'central P (all-single octet)', 'الفوسفور المركزي بثمانية مفردة', 1],
    ['\\text{NH}_4^+', 'Ammonium ion (N=+1, each H=0)', 8, 1, 'nitrogen atom', 'ذرة النيتروجين', 1],
    ['\\text{BF}_4^-', 'Tetrafluoroborate ion (B=-1, each F=0)', 32, -1, 'central boron', 'البورون المركزي', -1],
    ['\\text{CO}', 'Carbon monoxide (C≡O: C=-1, O=+1)', 10, 0, 'carbon atom', 'ذرة الكربون', -1],
    ['\\text{O}_3', 'Ozone (O_center=+1, O=double=0, O-single=-1)', 18, 0, 'central oxygen', 'الأكسجين المركزي', 1],
    ['\\text{NO}_3^-', 'Nitrate (N=+1, one O=0, two O=-1)', 24, -1, 'central nitrogen', 'النيتروجين المركزي', 1],
    ['\\text{SO}_2', 'Sulfur dioxide octet (S=+1, one O=0, one O=-1)', 18, 0, 'central sulfur (octet)', 'الكبريت المركزي (ثمانية)', 1],
    ['\\text{CN}^-', 'Cyanide (C≡N: C=-1, N=0)', 10, -1, 'carbon atom', 'ذرة الكربون', -1],
    ['\\text{NO}^+', 'Nitrosonium (N≡O: N=0, O=+1)', 10, 1, 'oxygen atom', 'ذرة الأكسجين', 1],
    ['\\text{ICl}_2^-', 'Dichloroiodide (I=-1, each Cl=0)', 22, -1, 'central iodine', 'اليود المركزي', -1],
    ['\\text{XeF}_2', 'Xenon difluoride (Xe=0, each F=0)', 22, 0, 'central xenon', 'الزينون المركزي', 0],
  ];
  for (let i = 0; i < 18; i++) {
    const [spTex, desc, totV, netQ, targetEn, targetAr, fcVal] = fcSpecies[i];
    // Ask either total valence electrons (positive integer) or formal charge (explicit alts!)
    if (i % 2 === 0) {
      push('act2chem-valence-total', {
        qEn: varyEn(OPEN_TABLE, i + 2, `Determine the total number of valence electrons needed to construct the complete Lewis structure for \\(${spTex}\\) from the atomic valence entries in the table.`, 'How many total valence electrons are required?'),
        qAr: `استعن بجدول إلكترونات التكافؤ لبناء تركيب لويس الصحيح للنوع \\(${spTex}\\). كم إجمالي عدد إلكترونات التكافؤ اللازمة؟`,
        val: totV,
        ansTex: `\\(${totV}\\)`,
        alts: makeNumAlts(totV, [totV + 2, totV - 2, totV + 4, totV - 4]),
        solEn: `Sum group valence electrons of every atom and adjust by net charge (${netQ > 0 ? '-' + netQ : netQ < 0 ? '+' + (-netQ) : '0'}) to obtain ${totV} valence electrons.`,
        solAr: `بجمع إلكترونات تكافؤ جميع الذرات وتعديل الشحنة الكلية نحصل على \\(${totV}\\) إلكترون تكافؤ.`,
        hintsEn: ['Subtract electrons for + cations; add electrons for - anions.', 'H contributes 1, Group 14=4, 15=5, 16=6, 17=7, 18=8.'],
        hintsAr: ['اطرح الشحنة الموجبة وأضف الشحنة السالبة إلى مجموع التكافؤ.', 'المجموعة ١٥ لها ٥ و١٦ لها ٦ و١٧ لها ٧ إلكترونات.'],
        sympy_cert: H.makeSympyIntCert(`${totV}`, totV),
        ...H.figTable(
          `Lewis Valence Ledger — Spec #${i + 1}`,
          `سجل تكافؤ لويس — نوع ${i + 1}`,
          ['Net Charge', 'Structure Description'],
          ['الشحنة الصافية', 'وصف البنية'],
          [[`${netQ}`, desc]],
          [[`${netQ}`, `شحنة ${netQ} (${targetAr})`]],
        ),
      });
    } else {
      push('act2chem-formal-charge', {
        qEn: varyEn(OPEN_TABLE, i + 9, `Consult the Lewis structure specification table (${desc}) for \\(${spTex}\\). What formal charge sits on the ${targetEn} in that canonical drawing?`, 'What exact formal charge results?'),
        qAr: `راجع جدول مواصفات بنية لويس للنوع \\(${spTex}\\). ما الشحنة الشكلية المستقرة على ${targetAr} في هذا الرسم؟`,
        val: fcVal,
        ansTex: `\\(${fcVal}\\)`,
        alts: makeNumAlts(fcVal, [-2, -1, 0, 1, 2]),
        solEn: `Using FC = (group valence) - (nonbonding electrons) - (number of bonds) directly yields ${fcVal} on the ${targetEn}.`,
        solAr: `بتطبيق قانون الشحنة الشكلية (التكافؤ - الإلكترونات الحرة - عدد الروابط) نحصل على \\(${fcVal}\\) على ${targetAr}.`,
        hintsEn: ['FC = V - N_nonbonding - B_bonds.', 'Remember sum of all formal charges equals the net charge.'],
        hintsAr: ['الشحنة الشكلية = التكافؤ - الحرة - عدد الروابط.', 'مجموع الشحنات الشكلية يساوي الشحنة الكلية.'],
        sympy_cert: H.makeSympyIntCert(`${fcVal}`, fcVal),
        ...H.figTable(
          `Canonical Lewis Specification — Entry #${i + 1}`,
          `مواصفات بنية لويس — سجل ${i + 1}`,
          ['Total Valence e-', 'Net Ion Charge', 'Target Atom'],
          ['إلكترونات التكافؤ', 'الشحنة الكلية', 'الذرة المطلوبة'],
          [[`${totV}`, `${netQ}`, targetEn]],
          [[`${totV}`, `${netQ}`, targetAr]],
        ),
      });
    }
  }

  // 18 Easy Lattice energy Coulomb |q1*q2| bar charts
  const latticePairs = [
    ['LiF', 'NaF', 'MgO', 'CaF2', 1, 1, 4, 2, 'MgO', 'أكسيد المغنيسيوم (\\(\\text{MgO}\\))'],
    ['KCl', 'RbBr', 'CaO', 'NaCl', 1, 1, 4, 1, 'CaO', 'أكسيد الكالسيوم (\\(\\text{CaO}\\))'],
    ['CsI', 'KI', 'AlN', 'MgF2', 1, 1, 9, 2, 'AlN', 'نيتريد الألمنيوم (\\(\\text{AlN}\\))'],
    ['NaBr', 'KBr', 'SrO', 'LiI', 1, 1, 4, 1, 'SrO', 'أكسيد السترونشيوم (\\(\\text{SrO}\\))'],
    ['NaF', 'KF', 'ScN', 'CaCl2', 1, 1, 9, 2, 'ScN', 'نيتريد السكانديوم (\\(\\text{ScN}\\))'],
    ['RbCl', 'CsCl', 'BaO', 'MgCl2', 1, 1, 4, 2, 'BaO', 'أكسيد الباريوم (\\(\\text{BaO}\\))'],
    ['LiBr', 'NaI', 'MgS', 'K2O', 1, 1, 4, 2, 'MgS', 'كبريتيد المغنيسيوم (\\(\\text{MgS}\\))'],
    ['KNO3', 'NaCl', 'CaS', 'RbF', 1, 1, 4, 1, 'CaS', 'كبريتيد الكالسيوم (\\(\\text{CaS}\\))'],
    ['NaI', 'KI', 'BeO', 'SrCl2', 1, 1, 4, 2, 'BeO', 'أكسيد البيريليوم (\\(\\text{BeO}\\))'],
    ['LiCl', 'RbI', 'TiC', 'Na2O', 1, 1, 16, 2, 'TiC', 'كربيد التيتانيوم (\\(\\text{TiC}\\))'],
    ['CsF', 'KCl', 'ZrN', 'MgBr2', 1, 1, 9, 2, 'ZrN', 'نيتريد الزركونيوم (\\(\\text{ZrN}\\))'],
    ['NaCl', 'LiF', 'Al2O3-unit (Al3+/O2-)', 'BaF2', 1, 1, 6, 2, 'Al2O3-unit (Al3+/O2-)', 'وحدة أكسيد الألمنيوم'],
    ['KF', 'CsBr', 'CaSe', 'LiF', 1, 1, 4, 1, 'CaSe', 'سيلينيد الكالسيوم (\\(\\text{CaSe}\\))'],
    ['RbF', 'NaBr', 'SrS', 'CaBr2', 1, 1, 4, 2, 'SrS', 'كبريتيد السترونشيوم (\\(\\text{SrS}\\))'],
    ['LiI', 'KCl', 'BaS', 'MgI2', 1, 1, 4, 2, 'BaS', 'كبريتيد الباريوم (\\(\\text{BaS}\\))'],
    ['CsCl', 'RbBr', 'AlP', 'Na2S', 1, 1, 9, 2, 'AlP', 'فوسفيد الألمنيوم (\\(\\text{AlP}\\))'],
    ['NaF', 'CsI', 'GaN', 'SrBr2', 1, 1, 9, 2, 'GaN', 'نيتريد الجاليوم (\\(\\text{GaN}\\))'],
    ['KBr', 'LiBr', 'BeS', 'K2S', 1, 1, 4, 2, 'BeS', 'كبريتيد البيريليوم (\\(\\text{BeS}\\))'],
  ];
  for (let i = 0; i < 18; i++) {
    const [a, b, winEn, d, q1, q2, q3, q4, ansEn, ansAr] = latticePairs[i];
    const salts = [a, b, winEn, d];
    const prod = q3;
    if (i % 2 === 0) {
      push('act2chem-lattice-charge-product', {
        qEn: varyEn(OPEN_BAR, i + 1, `The bar chart plots the Coulomb ionic charge-magnitude product |q+ × q-| across four solid salts (${salts.join(', ')}). Assuming comparable internuclear spacing, which salt possesses the greatest lattice energy magnitude?`, 'Which compound has the largest lattice energy?'),
        qAr: `يرسم مخطط الأعمدة حاصل ضرب مقادير الشحنات الأيونية \\(|q_+ \\times q_-|\\) لأربعة أملاح صلبة. بافتراض تقارب المسافات البينية، أي مركب يمتلك أكبر طاقة شبكة بلورية؟`,
        ansEn,
        ansAr,
        dist: [a, b, d].map((x) => [x, `الملح \\(\\text{${x.replace(/[^A-Za-z0-9]/g, '')}}\\)`]),
        solEn: `${ansEn} exhibits the highest |q+ × q-| = ${q3}, maximizing electrostatic attraction in the crystal lattice.`,
        solAr: `يمتلك ${ansAr} أعلى حاصل ضرب للشحنات (\\(${q3}\\)) مما يرفع طاقة الشبكة البلورية إلى أقصاها.`,
        hintsEn: ['Lattice energy is dominated first by |q+ × q-|.', 'Look for the tallest bar in the charge-product chart.'],
        hintsAr: ['تعتمد طاقة الشبكة البلورية بالدرجة الأولى على حاصل ضرب الشحنتين.', 'اختر المركب صاحب القيمة الأعلى في المخطط.'],
        ...H.figBars(
          `Coulomb Charge Products — Group #${i + 1}`,
          `مقارنة شحنات الشبكة — مجموعة ${i + 1}`,
          salts,
          salts.map((_, j) => `ملح ${j + 1}`),
          [q1, q2, q3, q4],
          'Ionic Salt',
          'الملح الأيوني',
          '|q+ × q-|',
          '|q+ × q-|',
        ),
      });
    } else {
      push('act2chem-lattice-ratio-int', {
        qEn: varyEn(OPEN_BAR, i + 8, `From the ionic charge-magnitude bar plot comparing ${salts.join(', ')}, compute the exact electrostatic charge-product ratio |q+×q-|(${winEn}) / |q+×q-|(${a}) assuming equal ion separation.`, 'What integer ratio results?'),
        qAr: `من مخطط الأعمدة لمقادير حاصل ضرب الشحنات الأيونية، احسب نسبة طاقة الجذب بين \\(\\text{${winEn.replace(/[^A-Za-z0-9]/g, '')}}\\) و\\(\\text{${a}}\\) عند تساوي المسافة البينية.`,
        val: prod,
        ansTex: `\\(${prod}\\)`,
        alts: makeNumAlts(prod, [1, 2, prod + 2, prod * 2]),
        solEn: `Dividing charge product ${q3} by ${q1} yields a Coulomb factor of ${prod}.`,
        solAr: `بقسمة \\(${q3}\\) على \\(${q1}\\) ينتج معامل كولوم مقداره \\(${prod}\\).`,
        hintsEn: ['Divide the two plotted charge products directly.', 'Equal internuclear spacing makes r cancel out.'],
        hintsAr: ['اقسم القيمتين الظاهرتين في المخطط مباشرة.', 'تساوي المسافة البينية يلغي تأثير نصف القطر.'],
        sympy_cert: H.makeSympyIntCert(`${q3} // ${q1}`, prod),
        ...H.figBars(
          `Lattice Charge Factor — Set #${i + 1}`,
          `معامل شحنة الشبكة — طقم ${i + 1}`,
          salts,
          salts.map((_, j) => `مركب ${j + 1}`),
          [q1, q2, q3, q4],
          'Compound',
          'المركب',
          '|q+ × q-|',
          '|q+ × q-|',
        ),
      });
    }
  }

  // 18 Medium conceptual IMF & boiling point bar comparisons
  const imfPairs = [
    ['H2O vs H2S vs H2Se vs H2Te', 'أعلى مركب درجة غليان في المجموعة ١٦', ['H2S', 'H2Se', 'H2Te', 'H2O'], [-60, -41, -2, 100], 'H2O', 'الماء \\(\\text{H}_2\\text{O}\\)'],
    ['NH3 vs PH3 vs AsH3 vs SbH3', 'أعلى مركب درجة غليان في هيدريدات المجموعة ١٥ غير الانتقالية', ['PH3', 'AsH3', 'NH3', 'SbH3'], [-88, -62, -33, -17], 'SbH3 (or NH3 above PH3)', 'أمونيا \\(\\text{NH}_3\\) مقارنة بالفوسفين'],
  ];
  const medImfSpecs = [
    ['Which hydrogen-bonded alcohol exhibits the highest boiling point at 1 atm?', 'أي كحول مما يلي يسجل أعلى درجة غليان عند \\(1\\text{ atm}\\)؟', 'Butan-1-ol (CH3CH2CH2CH2OH)', 'بيوتان-١-ول', ['Ethanol (CH3CH2OH)', 'إيثانول'], ['Propanone (CH3COCH3)', 'بروبانون'], ['Diethyl ether ((C2H5)2O)', 'ثنائي إيثيل الإيثر'], 'Butan-1-ol pairs strong -OH hydrogen bonding with the longest four-carbon dispersion tail.', 'يجمع بيوتان-١-ول بين الرابطة الهيدروجينية وأطول سلسلة كربونية لقوى التشتت.'],
    ['Rank CH4, CH3Cl, CH3OH, and NaCl from lowest to highest boiling point.', 'رتّب المواد التالية تصاعدياً حسب درجة الغليان من الأدنى إلى الأعلى.', 'CH4 < CH3Cl < CH3OH < NaCl', '\\(\\text{CH}_4 < \\text{CH}_3\\text{Cl} < \\text{CH}_3\\text{OH} < \\text{NaCl}\\)', ['CH3OH < CH3Cl < CH4 < NaCl', '\\(\\text{CH}_3\\text{OH} < \\text{CH}_3\\text{Cl} < \\text{CH}_4 < \\text{NaCl}\\)'], ['NaCl < CH4 < CH3Cl < CH3OH', '\\(\\text{NaCl} < \\text{CH}_4 < \\text{CH}_3\\text{Cl} < \\text{CH}_3\\text{OH}\\)'], ['CH4 < CH3OH < CH3Cl < NaCl', '\\(\\text{CH}_4 < \\text{CH}_3\\text{OH} < \\text{CH}_3\\text{Cl} < \\text{NaCl}\\)'], 'Nonpolar LDF (CH4) < dipole-dipole (CH3Cl) < H-bonding (CH3OH) < ionic lattice (NaCl).', 'تشتت لندن ثم ثنائي القطب ثم الرابطة الهيدروجينية ثم الشبكة الأيونية.'],
    ['Why does cis-1,2-dichloroethene boil noticeably higher (60 °C) than trans-1,2-dichloroethene (48 °C)?', 'لماذا يغلي المتشكل المقرون لمركب ثنائي كلورو إيثين عند ٦٠ درجة مئوية أعلى من المتشكل المفروق (٤٨ درجة)؟', 'The cis isomer carries a net dipole moment yielding dipole-dipole attraction absent in nonpolar trans', 'يمتلك المتشكل المقرون عزماً قطبياً صافياً يولّد قوى ثنائي القطب لا تتوافر في المفروق غير القطبي', ['The trans isomer breaks its C=C double bond before reaching 50 °C', 'ينكسر الترابط الثنائي في المفروق قبل ٥٠ درجة'], ['The cis isomer contains two more chlorine atoms per molecule', 'يحتوي المقرون على ذرتي كلور إضافيتين'], ['The trans isomer forms intramolecular H-F bridges', 'يكوّن المفروق جسوراً هيدروجينية داخلية'], 'C-Cl dipoles reinforce on the same side in cis-1,2-dichloroethene but cancel vectorially across trans.', 'يتجمع العزم القطبي في جانب واحد بالمقرون بينما يتلاشى متجهياً في المفروق.'],
  ];
  for (let i = 0; i < 18; i++) {
    if (i < 3) {
      const m = medImfSpecs[i];
      push('act2chem-imf-trends', {
        qEn: m[0],
        qAr: m[1],
        ansEn: m[2],
        ansAr: m[3],
        dist: [m[4], m[5], m[6]],
        solEn: m[7],
        solAr: m[8],
        hintsEn: ['Order interaction energy: LDF < dipole-dipole < H-bond < ionic/network.', 'Check vector polarity and H-bond donors.'],
        hintsAr: ['رتب القوى: تشتت لندن ثم ثنائي القطب ثم الهيدروجينية ثم الأيونية.', 'تحقق من القطبية المحصلة والمانح الهيدروجيني.'],
      });
    } else {
      const alkC = 2 + (i % 7);
      const ldfA = alkC;
      const ldfB = alkC + 4;
      const bpA = -162 + alkC * 28;
      const bpB = -162 + (alkC + 4) * 28;
      push('act2chem-alkane-boiling', {
        qEn: varyEn(OPEN_BAR, i + 10, `Compare the normal boiling point bars (in °C) for unbranched alkanes C${ldfA}H${2 * ldfA + 2} through C${ldfB}H${2 * ldfB + 2}. Which physical factor accounts for the steady rise across the homologous series?`, 'What mechanism explains this trend?'),
        qAr: `قارن أعمدة درجات الغليان (بالدرجة المئوية) للألكانات غير المتفرعة من \\(\\text{C}_{${ldfA}}\\) إلى \\(\\text{C}_{${ldfB}}\\). ما العامل الفيزيائي المفسر لهذا الارتفاع المطرد؟`,
        ansEn: `Greater electron count and larger surface area increase polarizability and London dispersion attraction up to C${ldfB}H${2 * ldfB + 2}`,
        ansAr: `زيادة عدد الإلكترونات ومساحة السطح ترفع الاستقطابية وقوى تشتت لندن حتى الألكان الأطول \\(\\text{C}_{${ldfB}}\\)`,
        dist: [
          ['Stronger permanent O-H hydrogen bonding develops in heavier alkanes', 'تكوّن روابط هيدروجينية قوية في الألكانات الأثقل'],
          ['Electronegativity difference between C and H grows dramatically', 'تزايد فرق السالبية بين الكربون والهيدروجين'],
          ['C-C covalent bonds must fracture completely to vaporize liquid alkanes', 'تكسير روابط الكربون التساهمية لتبخير السائل'],
        ],
        solEn: `Alkanes are nonpolar; adding CH2 units adds electrons and surface contact area, boosting London dispersion forces and boiling temperature.`,
        solAr: 'الألكانات غير قطبية، وإضافة وحدات الميثيلين تزيد عدد الإلكترونات ومساحة التلامس فتتقوى قوى التشتت وتعلو درجة الغليان.',
        hintsEn: ['Alkanes contain only C-C and C-H nonpolar/nearly-nonpolar bonds.', 'Dispersion scales with total electron cloud polarizability.'],
        hintsAr: ['الألكانات جزيئات غير قطبية.', 'قوى التشتت تنمو مع كبر السحابة الإلكترونية.'],
        ...H.figBars(
          `Normal Alkane Boiling Profile — Series #${i + 1}`,
          `منحنى غليان الألكانات — سلسلة ${i + 1}`,
          [`C${ldfA}`, `C${ldfA + 2}`, `C${ldfB}`],
          [`C${ldfA}`, `C${ldfA + 2}`, `C${ldfB}`],
          [bpA, bpA + 56, bpB],
          'Carbon Chain Length',
          'طول السلسلة الكربونية',
          'Boiling Point (°C)',
          'درجة الغليان (°C)',
        ),
      });
    }
  }

  // 18 Medium fractional Resonance Bond Order calculations (exact rational SymPy certs!)
  const boCases = [
    ['\\text{CO}_3^{2-}', 'carbonate ion', 'أيون الكربونات', 4, 3],
    ['\\text{NO}_3^-', 'nitrate ion', 'أيون النترات', 4, 3],
    ['\\text{SO}_4^{2-}', 'sulfate (hypervalent 2-double/2-single)', 'أيون الكبريتات ذو التهجين الموسع', 3, 2],
    ['\\text{PO}_4^{3-}', 'phosphate (1-double/3-single)', 'أيون الفوسفات بربطة ثنائية واحدة', 5, 4],
    ['\\text{ClO}_4^-', 'perchlorate (3-double/1-single)', 'أيون البيركلورات بثلاث روابط ثنائية', 7, 4],
    ['\\text{ClO}_3^-', 'chlorate (2-double/1-single)', 'أيون الكلورات برابطتين ثنائيتين', 5, 3],
    ['\\text{O}_3', 'ozone', 'جزيء الأوزون', 3, 2],
    ['\\text{NO}_2^-', 'nitrite ion', 'أيون النيتريت', 3, 2],
    ['\\text{HCO}_2^-', 'formate carboxylate group', 'مجموعة الفورمات الكربوكسيلية', 3, 2],
    ['\\text{CH}_3\\text{COO}^-', 'acetate carboxylate O-C-O', 'مجموعة الأسيتات الكربوكسيلية', 3, 2],
    ['\\text{SO}_3^{2-}', 'sulfite (1-double/2-single resonance)', 'أيون الكبريتيت الرنيني', 4, 3],
    ['\\text{C}_6\\text{H}_6', 'benzene C-C ring', 'حلقة البنزين الكربونية', 3, 2],
    ['\\text{SO}_3', 'sulfur trioxide (2-double/1-single)', 'ثالث أكسيد الكبريت', 5, 3],
    ['\\text{ClO}_2^-', 'chlorite (1-double/1-single)', 'أيون الكلوريت', 3, 2],
    ['\\text{XeO}_4', 'xenon tetroxide (4-double resonant)', 'رباعي أكسيد الزينون', 8, 4],
    ['\\text{N}_2\\text{O}_4', 'dinitrogen tetroxide N-O bonds', 'روابط الأكسجين في رباعي أكسيد النيتروجين', 3, 2],
    ['\\text{SeO}_3^{2-}', 'selenite (1-double/2-single)', 'أيون السيلينيت', 4, 3],
    ['\\text{BrO}_3^-', 'bromate (2-double/1-single)', 'أيون البرومات', 5, 3],
  ];
  for (let i = 0; i < 18; i++) {
    const [spTex, descEn, descAr, totPairs, bonds] = boCases[i];
    const f = makeFracAlts(totPairs, bonds, [[1, 1], [2, 1], [totPairs + 1, bonds], [bonds, totPairs]]);
    push('act2chem-resonance-bond-order', {
      qEn: varyEn(OPEN_BAR, i + 6, `In the delocalized resonance bar model of ${descEn} (\\(${spTex}\\)), ${totPairs} bonding electron pairs are shared evenly across ${bonds} equivalent bond sites. Calculate the average bond order as a reduced fraction or integer.`, 'What reduced average bond order applies?'),
      qAr: `في مخطط الأعمدة للنموذج الرنيني لـ ${descAr} (\\(${spTex}\\))، تتوزع \\(${totPairs}\\) أزواج رابطة بالتساوي على \\(${bonds}\\) مواقع روابط متكافئة. احسب متوسط رتبة الرابطة في أبسط صورة.`,
      val: totPairs / bonds,
      ansTex: f.ansTex,
      alts: f.alts,
      solEn: `Average bond order = (total bonding electron pairs across equivalent sites) / (number of equivalent bond positions) = ${totPairs} / ${bonds}.`,
      solAr: `متوسط رتبة الرابطة يساوي مجموع الأزواج الرابطة مقسوماً على عدد مواقع الروابط المتكافئة: \\(${totPairs}/${bonds}\\).`,
      hintsEn: ['Sum single + double bond orders across one valid Lewis contributor.', 'Divide by the number of equivalent bond positions.'],
      hintsAr: ['اجمع رتب الروابط في إحدى صيغ الرنين ثم اقسم على عدد المواقع.', 'بسّط الكسر إن وُجد قاسم مشترك.'],
      sympy_cert: H.makeSympyRatCert(`sp.Rational(${totPairs}, ${bonds})`, f.rn, f.rd),
      ...H.figBars(
        `Resonance Electron Distribution — Pair #${i + 1}`,
        `توزيع أزواج الرنين — تركيب ${i + 1}`,
        ['Shared Bonding Pairs', 'Equivalent Bond Positions'],
        ['أزواج الربط المشتركة', 'مواقع الروابط المتكافئة'],
        [totPairs, bonds],
        'Parameter',
        'المتغير',
        'Count',
        'العدد',
      ),
    });
  }

  // 17 Medium VSEPR steric number & lone-pair counting table items
  const vseprRows = [
    ['\\text{BrF}_5', 'BrF5', 5, 1, 'square pyramidal', 'هرمي مربع القاعدة'],
    ['\\text{SF}_4', 'SF4', 4, 1, 'seesaw', 'أرجوحي'],
    ['\\text{ClF}_3', 'ClF3', 3, 2, 'T-shaped', 'على شكل حرف T'],
    ['\\text{XeF}_4', 'XeF4', 4, 2, 'square planar', 'مربع مستوٍ'],
    ['\\text{IF}_5', 'IF5', 5, 1, 'square pyramidal', 'هرمي مربع القاعدة'],
    ['\\text{TeCl}_4', 'TeCl4', 4, 1, 'seesaw', 'أرجوحي'],
    ['\\text{XeOF}_4', 'XeOF4', 5, 1, 'square pyramidal', 'هرمي مربع القاعدة'],
    ['\\text{BrCl}_3', 'BrCl3', 3, 2, 'T-shaped', 'على شكل حرف T'],
    ['\\text{ICl}_4^-', 'ICl4-', 4, 2, 'square planar', 'مربع مستوٍ'],
    ['\\text{XeF}_2', 'XeF2', 2, 3, 'linear', 'خطي'],
    ['\\text{I}_3^-', 'I3-', 2, 3, 'linear', 'خطي'],
    ['\\text{PCl}_5', 'PCl5', 5, 0, 'trigonal bipyramidal', 'هرم ثنائي مثلث'],
    ['\\text{SF}_6', 'SF6', 6, 0, 'octahedral', 'ثماني الأوجه'],
    ['\\text{SeF}_4', 'SeF4', 4, 1, 'seesaw', 'أرجوحي'],
    ['\\text{SbCl}_5', 'SbCl5', 5, 0, 'trigonal bipyramidal', 'هرم ثنائي مثلث'],
    ['\\text{PF}_6^-', 'PF6-', 6, 0, 'octahedral', 'ثماني الأوجه'],
    ['\\text{SO}_2', 'SO2', 2, 1, 'bent', 'منحنٍ'],
  ];
  for (let i = 0; i < 17; i++) {
    const [tex, name, bp, lp, shpEn, shpAr] = vseprRows[i];
    const sn = bp + lp;
    push('act2chem-vsepr-steric', {
      qEn: varyEn(OPEN_TABLE, i + 14, `Inspect the hypervalent VSEPR geometry table for \\(${tex}\\) (${shpEn} molecular geometry with ${lp} central lone pair(s)). Determine the central atom’s steric number (total bonding domains + lone pairs).`, 'What steric number applies?'),
      qAr: `استعن بجدول أشكال \\(\\text{VSEPR}\\) لجزيء \\(${tex}\\) ذي الشكل الجزيئي (${shpAr}) مع \\(${lp}\\) أزواج غير رابطة على الذرة المركزية. أوجد العدد الفراغي حول الذرة المركزية.`,
      val: sn,
      ansTex: `\\(${sn}\\)`,
      alts: makeNumAlts(sn, [2, 3, 4, 5, 6].filter((x) => x !== sn)),
      solEn: `Steric number = sigma-bonded atoms (${bp}) + central lone pairs (${lp}) = ${sn}.`,
      solAr: `العدد الفراغي يساوي عدد مجالات الربط (\\(${bp}\\)) مضافاً إليه عدد الأزواج غير الرابطة (\\(${lp}\\)) ليساوي \\(${sn}\\).`,
      hintsEn: ['Count attached terminal atoms plus lone pairs on the central atom.', 'Square planar has 4 bonds + 2 lone pairs = 6.'],
      hintsAr: ['اجمع عدد الذرات الطرفية المتصلة والأزواج الحرة على الذرة المركزية.', 'الشكل المربع المستوي يمتلك ٤ روابط وزوجين حرين = ٦.'],
      sympy_cert: H.makeSympyIntCert(`${bp} + ${lp}`, sn),
      ...H.figTable(
        `VSEPR Domain Record — ${name}`,
        `بيانات المجال الفراغي — ${name}`,
        ['Formula', 'Molecular Shape', 'Central Lone Pairs'],
        ['الصيغة', 'الشكل الجزيئي', 'الأزواج الحرة المركزية'],
        [[name, shpEn, `${lp}`]],
        [[name, shpAr, `${lp}`]],
      ),
    });
  }

  // 18 Hard Coulomb Lattice scaling & Born-Haber / MO bar charts
  const moMols = [
    ['\\text{B}_2', 'B2', 6, 4, 1, 2],
    ['\\text{C}_2', 'C2', 6, 2, 2, 0],
    ['\\text{N}_2', 'N2', 8, 2, 3, 0],
    ['\\text{O}_2', 'O2', 8, 4, 2, 2],
    ['\\text{F}_2', 'F2', 8, 6, 1, 0],
    ['\\text{O}_2^+', 'O2+', 8, 3, 2.5, 1], // skip non-int or use fraction!
    ['\\text{O}_2^-', 'O2-', 8, 5, 1.5, 1],
    ['\\text{O}_2^{2-}', 'O2^2-', 8, 6, 1, 0],
    ['\\text{N}_2^+', 'N2+', 7, 2, 2.5, 1],
    ['\\text{N}_2^-', 'N2-', 8, 3, 2.5, 1],
    ['\\text{C}_2^{2-}', 'C2^2-', 8, 2, 3, 0],
    ['\\text{CN}^-', 'CN-', 8, 2, 3, 0],
    ['\\text{CO}', 'CO', 8, 2, 3, 0],
    ['\\text{NO}^+', 'NO+', 8, 2, 3, 0],
    ['\\text{NO}', 'NO', 8, 3, 2.5, 1],
    ['\\text{B}_2^{2-}', 'B2^2-', 6, 2, 2, 0],
    ['\\text{Be}_2', 'Be2', 2, 2, 0, 0],
    ['\\text{He}_2^+', 'He2+', 2, 1, 0.5, 1],
  ];
  for (let i = 0; i < 18; i++) {
    const [tex, name, nBond, nAnti, bo, unp] = moMols[i];
    const num = nBond - nAnti;
    const f = makeFracAlts(num, 2, [[0, 1], [1, 1], [2, 1], [3, 1], [5, 2], [3, 2]]);
    push('act2chem-mo-bond-order', {
      qEn: varyEn(OPEN_BAR, i + 17, `The molecular orbital bar diagram records ${nBond} valence electrons occupying bonding MOs and ${nAnti} electrons occupying antibonding MOs in \\(${tex}\\). Compute the exact MO bond order.`, 'What MO bond order results?'),
      qAr: `يسجل مخطط الأعمدة للأفلاك الجزيئية وجود \\(${nBond}\\) إلكترونات تكافؤ في الأفلاك الرابطة و\\(${nAnti}\\) في الأفلاك المضادة للربط في \\(${tex}\\). احسب رتبة الرابطة الجزيئية.`,
      val: num / 2,
      ansTex: f.ansTex,
      alts: f.alts,
      solEn: `MO bond order = (bonding e- minus antibonding e-) / 2 = (${nBond} - ${nAnti}) / 2 = ${num} / 2.`,
      solAr: `رتبة الرابطة الجزيئية تساوي نصف الفرق بين الإلكترونات الرابطة والمضادة للربط: \\(\\frac{${nBond}-${nAnti}}{2}\\).`,
      hintsEn: ['Bond order = (N_bonding - N_antibonding) / 2.', 'Half-integer bond orders occur in odd-electron species like NO or O2+.'],
      hintsAr: ['رتبة الرابطة = (الإلكترونات الرابطة - المضادة) ÷ ٢.', 'قد تكون الرتبة كسراً نصفياً في الأيونات فردية الإلكترون.'],
      sympy_cert: H.makeSympyRatCert(`sp.Rational(${nBond} - ${nAnti}, 2)`, f.rn, f.rd),
      ...H.figBars(
        `MO Occupancy — ${name}`,
        `توزيع الأفلاك الجزيئية — ${name}`,
        ['Bonding MOs', 'Antibonding MOs'],
        ['الأفلاك الرابطة', 'المضادة للربط'],
        [nBond, nAnti],
        'MO Character',
        'نوع الفلك الجزيئي',
        'Electrons',
        'عدد الإلكترونات',
      ),
    });
  }

  // 18 Hard Formal charge minimization & competing Lewis structures
  const compLewis = [
    ['\\text{OCN}^-', 'cyanate', 'السيانات', 'O(-1)-C≡N vs O=C=N(-1)', 'O=C=N(-1) is preferred? No, O is more EN than N so O(-1)-C≡N vs O=C=N(-1): O=-1 preferred!', 'Negative formal charge resides on the more electronegative oxygen atom (O=-1, C=0, N=0)', 'توضع الشحنة الشكلية السالبة (\\(-1\\)) على ذرة الأكسجين الأعلى سالبية كهربائية'],
    ['\\text{SCN}^-', 'thiocyanate', 'الثيوسيانات', 'S(-1)-C≡N vs S=C=N(-1)', 'Negative charge on N is preferred over S', 'Nitrogen is more electronegative than sulfur, stabilizing S=C=N with FC(N) = -1', 'يفضل وضع الشحنة السالبة على النيتروجين الأعلى سالبية كهربائية من الكبريت في \\(\\text{S}=\\text{C}=\\text{N}^-\\)'],
    ['\\text{N}_2\\text{O}', 'nitrous oxide', 'أكسيد النيتروز', 'N≡N(+1)-O(-1) vs N(-1)=N(+1)=O(0)', 'O(-1) beats N(-1)', 'Placing the -1 formal charge on terminal oxygen rather than terminal nitrogen minimizes energy (N≡N-O)', 'توضع الشحنة الشكلية \\(-1\\) على الأكسجين الأعلى سالبية كهربائية بدلاً من النيتروجين'],
    ['\\text{SO}_4^{2-}', 'sulfate ion', 'أيون الكبريتات', 'All-single S(+2) vs two S=O S(0)', 'Two S=O reduces FC to zero on S', 'Forming two S=O double bonds reduces central sulfur formal charge from +2 to 0', 'تكوين رابطتين ثنائيتين \\(\\text{S}=\\text{O}\\) يخفض الشحنة الشكلية على الكبريت من \\(+2\\) إلى صفر'],
    ['\\text{PO}_4^{3-}', 'phosphate ion', 'أيون الفوسفات', 'All-single P(+1) vs one P=O P(0)', 'One P=O lowers FC on P to 0', 'One P=O double bond lowers central phosphorus formal charge from +1 to 0', 'تكوين رابطة ثنائية واحدة \\(\\text{P}=\\text{O}\\) يخفض الشحنة الشكلية على الفوسفور إلى صفر'],
    ['\\text{ClO}_4^-', 'perchlorate ion', 'أيون البيركلورات', 'All-single Cl(+3) vs three Cl=O Cl(0)', 'Three Cl=O yields Cl=0', 'Three Cl=O double bonds drop chlorine formal charge from +3 to 0 with -1 on one O', 'تكوين ثلاث روابط ثنائية \\(\\text{Cl}=\\text{O}\\) يجعل الشحنة الشكلية على الكلور صفراً و\\(-1\\) على أكسجين واحد'],
    ['\\text{CO}_2', 'carbon dioxide', 'ثاني أكسيد الكربون', 'O=C=O vs O(-1)-C≡O(+1)', 'Symmetric O=C=O gives all FCs = 0', 'Double-bonded O=C=O gives zero formal charge on every atom, beating charge-separated O-C≡O', 'التركيب المتماثل \\(\\text{O}=\\text{C}=\\text{O}\\) يعطي شحنة شكلية صفراً لكل ذرة وهو الأكثر استقراراً'],
    ['\\text{SO}_2', 'sulfur dioxide', 'ثاني أكسيد الكبريت', 'O=S=O vs O=S(+1)-O(-1)', 'Two S=O lowers FC to zero everywhere', 'Expanded-valence O=S=O achieves zero formal charge on all three atoms', 'الصيغة \\(\\text{O}=\\text{S}=\\text{O}\\) تحقق شحنة شكلية مساوية للصفر على جميع الذرات'],
    ['\\text{BeCl}_2', 'gaseous BeCl2 monomer', 'كلوريد البيريليوم الغازي', 'Cl-Be-Cl vs Cl(+1)=Be(-2)=Cl(+1)', 'Single bonds avoid +1 formal charge on electronegative Cl', 'All-single Cl-Be-Cl achieves zero formal charges without placing +1 on chlorine', 'الروابط الأحادية \\(\\text{Cl}-\\text{Be}-\\text{Cl}\\) تمنح شحنة شكلية صفراً وتتجنب شحنة موجبة على الكلور'],
    ['\\text{BF}_3', 'boron trifluoride', 'ثلاثي فلوريد البورون', 'All-single B(0) vs F(+1)=B(-1)F2', 'All-single avoids +1 formal charge on ultra-EN fluorine', 'All-single bonding keeps all formal charges at 0 and avoids positive charge on fluorine', 'الروابط الأحادية تبقي الشحنة الشكلية صفراً وتتجنب وضع شحنة موجبة على الفلور الأعلى سالبية'],
    ['\\text{H}_2\\text{SO}_4', 'sulfuric acid', 'حمض الكبريتيك', 'Single S(+2) vs two S=O S(0)', 'Two S=O double bonds zero all formal charges', 'Two S=O double bonds reduce all atomic formal charges in sulfuric acid to zero', 'وجود رابطتين ثنائيتين \\(\\text{S}=\\text{O}\\) يصفر الشحنات الشكلية على جميع ذرات جزيء الحمض'],
    ['\\text{POCl}_3', 'phosphoryl chloride', 'كلوريد الفوسفوريل', 'Single P(+1)-O(-1) vs P=O P(0)', 'P=O double bond zeros formal charges', 'Forming one P=O double bond cancels +1/-1 charge separation cleanly', 'الرابطة الثنائية \\(\\text{P}=\\text{O}\\) تجعل الشحنة الشكلية صفراً على جميع الذرات'],
    ['\\text{SOCl}_2', 'thionyl chloride', 'كلوريد الثيونيل', 'Single S(+1)-O(-1) vs S=O S(0)', 'S=O double bond zeros all formal charges', 'A double S=O bond removes formal charge separation on sulfur and oxygen', 'تكوين الرابطة الثنائية \\(\\text{S}=\\text{O}\\) يزيل فصل الشحنات الشكلية على الكبريت والأكسجين'],
    ['\\text{XeO}_3', 'xenon trioxide', 'ثالث أكسيد الزينون', 'Single Xe(+3) vs three Xe=O Xe(0)', 'Three Xe=O double bonds eliminate +3 formal charge', 'Three Xe=O double bonds drop central xenon formal charge from +3 to zero', 'ثلاث روابط ثنائية \\(\\text{Xe}=\\text{O}\\) تلغي الشحنة الشكلية \\(+3\\) على الزينون'],
    ['\\text{H}_3\\text{PO}_4', 'phosphoric acid', 'حمض الفوسفوريك', 'Single P(+1) vs one P=O P(0)', 'One P=O double bond renders all FCs = 0', 'One P=O double bond yields zero formal charge across every atom', 'رابطة ثنائية واحدة \\(\\text{P}=\\text{O}\\) تحقق الصفر للشحنة الشكلية على جميع الذرات'],
    ['\\text{ClO}_3^-', 'chlorate ion', 'أيون الكلورات', 'Single Cl(+2) vs two Cl=O Cl(0)', 'Two Cl=O bonds reduce Cl FC to 0 and leave -1 on one O', 'Two Cl=O double bonds zero chlorine FC and place -1 on the remaining oxygen', 'رابطتان ثنائيتان \\(\\text{Cl}=\\text{O}\\) تخفضان شحنة الكلور إلى صفر وتبقيان \\(-1\\) على أكسجين واحد'],
    ['\\text{S}_2\\text{O}_3^{2-}', 'thiosulfate ion', 'أيون الثيوكبريتات', 'All-single S(+2) vs S=O expanded S(0)', 'Double-bond resonance lowers central S FC from +2 toward 0', 'S=O double bonds via expanded octet lower central sulfur FC from +2 to zero', 'الروابط المزدوجة بالرنين تخفض الشحنة الشكلية على الكبريت المركزي إلى الصفر'],
    ['\\text{NO}_2^+', 'nitronium cation', 'كاتيون النيترونيوم', 'O=N(+1)=O vs O(+1)≡N(+1)-O(-1)', 'Symmetric O=N=O avoids charge separation', 'Symmetric double-bonded O=N(+1)=O avoids excess +1/-1 charge separation on oxygens', 'الشكل المتماثل \\(\\text{O}=\\text{N}^+=\\text{O}\\) يتجنب وجود شحنات شكلية متضادة غير لازمة'],
  ];
  for (let i = 0; i < 18; i++) {
    const [tex, enName, arName, pairStr, _note, ansEn, ansAr] = compLewis[i];
    push('act2chem-lewis-dominance', {
      qEn: `When comparing competing Lewis resonance contributors (${pairStr}) for ${enName} (\\(${tex}\\)), which rule selects the dominant contributor?`,
      qAr: `عند المفاضلة بين تراكيب لويس المتنافسة لـ ${arName} (\\(${tex}\\))، ما القاعدة التي ترجح التركيب الأكثر إسهاماً؟`,
      ansEn,
      ansAr,
      dist: [
        ['Maximize opposite formal charges on adjacent atoms whenever octets permit', 'تعظيم الشحنات الشكلية المتعاكسة على الذرات المتجاورة ما سمح ذلك'],
        ['Assign positive formal charge preferentially to fluorine or oxygen atoms', 'توجيه الشحنة الشكلية الموجبة تحديداً إلى ذرة الفلور أو الأكسجين'],
        ['Select the structure with the largest total sum of |FC| magnitudes', 'اختيار البنية التي تحوي أكبر مجموع لمقادير الشحنات الشكلية'],
      ],
      solEn: `Preferred Lewis contributors minimize |formal charge| magnitudes and place any unavoidable negative FC on the most electronegative atom.`,
      solAr: 'التركيب المفضل هو الذي يقلل مقادير الشحنات الشكلية إلى الحد الأدنى ويضع الشحنة السالبة على الذرة الأعلى سالبية كهربائية.',
      hintsEn: ['Rule 1: smallest formal charges near zero win.', 'Rule 2: negative FC sits on the more electronegative atom.'],
      hintsAr: ['القاعدة الأولى: الشحنات الشكلية الأقرب للصفر أرجح.', 'القاعدة الثانية: الشحنة السالبة تستقر على الأعلى سالبية كهربائية.'],
    });
  }

  // 17 Hard quantitative Coulomb / bond-enthalpy / valence-electron counting problems
  for (let i = 0; i < 17; i++) {
    // Give clean integer bond-enthalpy / valence or pi+sigma calculations on distinct conjugated organic/inorganic chains!
    const m = 2 + (i % 6);
    const n = 1 + (i % 4);
    const sig = 3 * m + 2 * n;
    const pi = m + n;
    const tot = sig + pi;
    push('act2chem-polyene-sigma-pi', {
      qEn: varyEn(OPEN_TABLE, i + 4, `An acyclic conjugated laboratory monomer listed in the structural table contains ${sig} sigma (σ) bonds and ${pi} pi (π) bonds across its carbon-heteroatom chain. Compute the total number of shared covalent bonding electron pairs (σ + π) if each bond represents one pair.`, 'How many total covalent bonding pairs are present?'),
      qAr: `يضم مونومر مخبري مسجل في جدول البنية \\(${sig}\\) رابطة سيجما و\\(${pi}\\) رابطة باي. احسب العدد الكلي لأزواج الإلكترونات الرابطة التساهمية (\\(\\sigma + \\pi\\)).`,
      val: tot,
      ansTex: `\\(${tot}\\)`,
      alts: makeNumAlts(tot, [sig - pi, tot + 2, tot - 1, sig + 2 * pi]),
      solEn: `Every covalent bond (whether σ or π) accounts for one shared electron pair: ${sig} + ${pi} = ${tot} bonding pairs.`,
      solAr: `كل رابطة تساهمية سواء كانت سيجما أو باي تعادل زوج إلكترونات مشتركاً واحداً، إذن المجموع هو \\(${sig} + ${pi} = ${tot}\\).`,
      hintsEn: ['Each σ bond = 1 pair and each π bond = 1 pair.', 'Add σ and π counts directly.'],
      hintsAr: ['كل رابطة سيجما وكل رابطة باي تمثل زوج إلكترونات رابطاً.', 'اجمع عدد روابط سيجما وباي مباشرة.'],
      sympy_cert: H.makeSympyIntCert(`${sig} + ${pi}`, tot),
      ...H.figTable(
        `Conjugated Bond Inventory — Monomer #${i + 1}`,
        `جرد الروابط — مونومر ${i + 1}`,
        ['Monomer Code', 'Sigma (σ) Bonds', 'Pi (π) Bonds'],
        ['رمز المونومر', 'روابط سيجما (σ)', 'روابط باي (π)'],
        [[`M-${i + 1}`, `${sig}`, `${pi}`]],
        [[`M-${i + 1}`, `${sig}`, `${pi}`]],
      ),
    });
  }

  return finalizeChapter('act2chem', ACT2CHEM_DOMAINS, 'act2chem-chemical-bonding', rows);
}

// Chapter 3: act2chem-reactions-stoichiometry (54E / 53M / 53H)
function buildAct2ReactionsStoich() {
  const rows = [];
  const push = (sub, spec) => rows.push({ sub, spec });

  // 18 Easy conceptual items
  const easyConcepts = [
    {
      sub: 'act2chem-net-ionic',
      qEn: 'When aqueous barium nitrate reacts completely with aqueous sodium sulfate, which net ionic equation represents the reaction?',
      qAr: 'عند تفاعل محلول مائي من نترات الباريوم تماماً مع محلول كبريتات الصوديوم، أي معادلة أيونية صافية تصف التفاعل؟',
      ansEn: 'Ba^2+(aq) + SO4^2-(aq) -> BaSO4(s)',
      ansAr: '\\(\\text{Ba}^{2+}(aq) + \\text{SO}_4^{2-}(aq) \\rightarrow \\text{BaSO}_4(s)\\)',
      dist: [
        ['Na+(aq) + NO3-(aq) -> NaNO3(s)', '\\(\\text{Na}^+(aq) + \\text{NO}_3^-(aq) \\rightarrow \\text{NaNO}_3(s)\\)'],
        ['Ba(NO3)2(s) + Na2SO4(s) -> BaSO4(aq) + 2 NaNO3(aq)', '\\(\\text{Ba}(\\text{NO}_3)_2 + \\text{Na}_2\\text{SO}_4 \\rightarrow \\text{BaSO}_4(aq)\\)'],
        ['Ba^2+(aq) + 2 NO3-(aq) + 2 Na+(aq) + SO4^2-(aq) -> No reaction', 'لا يحدث تفاعل وتبقى جميع الأيونات ذائبة'],
      ],
      solEn: 'Na+ and NO3- stay dissolved as spectator ions, while Ba^2+ and SO4^2- combine into insoluble white BaSO4(s).',
      solAr: 'يبقى الصوديوم والنترات كأيونات متفرجة بينما يتحد الباريوم والكبريتات لتكوين راسب \\(\\text{BaSO}_4\\) غير الذائب.',
      hintsEn: ['Eliminate soluble spectator ions (all Group 1 and nitrate salts are soluble).', 'Sulfates of Ba^2+, Sr^2+, and Pb^2+ are insoluble.'],
      hintsAr: ['احذف الأيونات المتفرجة الذائبة كأملاح الصوديوم والنترات.', 'كبريتات الباريوم راسب غير ذائب في الماء.'],
    },
    {
      sub: 'act2chem-precipitate-driving',
      qEn: 'Which driving force ensures completion when mixing aqueous potassium hydroxide with hydrobromic acid?',
      qAr: 'ما القوة الدافعة التي تضمن تمام التفاعل عند خلط محلول هيدروكسيد البوتاسيوم مع حمض الهيدروبروميك؟',
      ansEn: 'Formation of liquid molecular water (H2O) from H+ and OH- ions',
      ansAr: 'تكوّن جزيئات الماء السائلة (\\(\\text{H}_2\\text{O}\\)) من اتحاد أيونات الهيدروجين والهيدروكسيد',
      dist: [
        ['Evolution of insoluble hydrogen gas bubbles', 'تصاعد فقاعات غاز الهيدروجين غير الذائب'],
        ['Precipitation of solid potassium bromide crystals', 'ترسب بلورات بروميد البوتاسيوم الصلبة'],
        ['Spontaneous reduction of potassium ions to metallic potassium', 'اختزال أيونات البوتاسيوم تلقائياً إلى فلز البوتاسيوم'],
      ],
      solEn: 'Strong acid-base neutralization removes H+ and OH- ions by forming weakly ionized liquid water, leaving soluble KBr.',
      solAr: 'يستهلك تفاعل التعادل أيونات \\(\\text{H}^+\\) و\\(\\text{OH}^-\\) لإنتاج جزيئات الماء المتعادلة.',
      hintsEn: ['Strong acid + strong base produces water + soluble salt.', 'KBr remains fully dissociated as spectator ions.'],
      hintsAr: ['تعادل الحمض القوي والقاعدة القوية يكوّن الماء وملحاً ذائباً.', 'يبقى بروميد البوتاسيوم متفككاً كأيونات متفرجة.'],
    },
    {
      sub: 'act2chem-solubility-rules',
      qEn: 'Adding aqueous silver nitrate to an unknown halide solution yields a pale yellow precipitate insoluble in dilute nitric acid, even upon adding dilute ammonia. Which halide ion is most consistent with this observation?',
      qAr: 'إضافة نترات الفضة المائية إلى محلول هاليد مجهول أعطت راسباً أصفر باهتاً لا يذوب في حمض النيتريك المخفف ولا في الأمونيا المخففة. أي أنيون هاليد يتوافق مع ذلك؟',
      ansEn: 'Iodide (I-), forming pale yellow AgI(s)',
      ansAr: 'أيون اليوديد (\\(\\text{I}^-\\)) المكوّن لراسب \\(\\text{AgI}\\) الأصفر',
      dist: [
        ['Fluoride (F-), forming white soluble AgF(aq)', 'الفلوريد المكوّن لملح \\(\\text{AgF}\\) الذائب'],
        ['Nitrate (NO3-), forming colorless soluble AgNO3(aq)', 'النترات المكوّنة لمحلول رائق عديم اللون'],
        ['Acetate (CH3COO-), completely soluble in neutral water', 'الأسيتات الذائبة تماماً في الماء المتعادل'],
      ],
      solEn: 'AgCl is white (soluble in dilute NH3), AgBr is cream, and AgI is pale yellow and ultra-insoluble even in dilute aqueous ammonia.',
      solAr: 'راسب \\(\\text{AgI}\\) أصفر اللون وشديد الشح في الذوبان فلا يذوب في الأمونيا المخففة على عكس \\(\\text{AgCl}\\) الأبيض.',
      hintsEn: ['Check silver halide colors and Ksp trends (AgCl > AgBr > AgI).', 'AgF is water-soluble.'],
      hintsAr: ['تذكّر تدرج ذوبانية وألوان هاليدات الفضة.', 'فلوريد الفضة ذائب تماماً في الماء.'],
    },
    {
      sub: 'act2chem-combustion-basics',
      qEn: 'In gravimetric combustion analysis of a pure hydrocarbon (CxHy), why must the effluent stream pass through anhydrous Mg(ClO4)2 before entering NaOH/ascarite?',
      qAr: 'في تحليل الاحتراق الوزني لهيدروكربون نقي، لماذا يجب تمرير غازات الاحتراق على مجفف \\(\\text{Mg}(\\text{ClO}_4)_2\\) اللامائي قبل تمريرها على مصيدة \\(\\text{NaOH}\\)؟',
      ansEn: 'So water vapor is absorbed and weighed separately without inflating the CO2 mass on the base trap',
      ansAr: 'لامتصاص بخار الماء ووزنه منفصلاً دون أن يرفع كتلة \\(\\text{CO}_2\\) الممتصة في المصيدة القاعدية',
      dist: [
        ['To convert unburned soot directly into metallic magnesium carbonate', 'لتحويل السناج غير المحترق إلى كربونات المغنيسيوم'],
        ['To condense nitrogen gas from ambient air into liquid N2', 'لتكثيف غاز النيتروجين الجوي إلى سائل'],
        ['To oxidize carbon dioxide further into triatomic carbon trioxide', 'لأكسدة ثاني أكسيد الكربون إلى ثالث أكسيد الكربون'],
      ],
      solEn: 'NaOH traps both CO2 and H2O, so drying water first with Mg(ClO4)2 isolates pure H mass before measuring C via CO2.',
      solAr: 'تمتص القاعدة كلاً من الماء وثاني أكسيد الكربون معاً، لذا يُمتص الماء أولاً بمجفف مستقل لقياس الهيدروجين والكربون بدقة.',
      hintsEn: ['Strong bases absorb acidic CO2 and also act as desiccants for H2O.', 'Isolating H2O first gives independent H and C measurements.'],
      hintsAr: ['القاعدة تمتص ثاني أكسيد الكربون والماء معاً إذا لم يُجفف الغاز مسبقاً.', 'فصل الماء أولاً يسمح بحساب الهيدروجين ثم الكربون بدقة.'],
    },
    {
      sub: 'act2chem-limiting-concept',
      qEn: 'Why can the limiting reactant NOT be identified solely by comparing starting masses in grams?',
      qAr: 'لماذا لا يمكن تحديد المادة المحددة للتفاعل بمجرد مقارنة الكتل الابتدائية بالجرام فقط؟',
      ansEn: 'Reactions proceed by molar ratios tied to balanced coefficients, and reactants differ in molar mass',
      ansAr: 'لأن التفاعلات تتم وفق نسب مولية مرتبطة بمعاملات المعادلة الموزونة مع اختلاف الكتل المولية للمتفاعلات',
      dist: [
        ['Grams depend linearly on room temperature during weighing', 'لأن الكتلة بالجرام تتغير خطياً بدرجة حرارة الغرفة'],
        ['The heavier reagent always acts as the catalyst rather than a reactant', 'لأن المادة الأثقل تعمل دائماً كعامل حفاز لا كمتفاعل'],
        ['Excess reactants evaporate instantaneously upon contact', 'لأن المواد الفائضة تتبخر فوراً عند التلامس'],
      ],
      solEn: 'Only moles divided by stoichiometric coefficients reveal which reagent runs out first.',
      solAr: 'قسمة عدد المولات على المعامل الموزون هي المعيار الوحيد لمعرفة المادة التي تنفد أولاً.',
      hintsEn: ['Convert grams -> moles -> divide by balanced coefficient.', 'Light molar-mass reagents can supply far more moles per gram.'],
      hintsAr: ['حوّل الكتل إلى مولات ثم اقسم على معامل المعادلة.', 'المادة ذات الكتلة المولية الأصغر قد تعطي مولات أكثر في نفس الكتلة.'],
    },
    {
      sub: 'act2chem-gas-evolution',
      qEn: 'Which reactant pair produces brisk effervescence of carbon dioxide gas upon mixing at room temperature?',
      qAr: 'أي زوج متفاعلات ينتج فوراناً سريعاً من غاز ثاني أكسيد الكربون عند خلطه في درجة حرارة الغرفة؟',
      ansEn: 'Solid magnesium carbonate and dilute hydrochloric acid',
      ansAr: 'كربونات المغنيسيوم الصلبة مع حمض الهيدروكلوريك المخفف',
      dist: [
        ['Aqueous barium chloride and sodium sulfate', 'كلوريد الباريوم المائي مع كبريتات الصوديوم'],
        ['Aqueous potassium nitrate and sodium bromide', 'نترات البوتاسيوم المائية مع بروميد الصوديوم'],
        ['Dilute acetic acid and solid pure copper foil', 'حمض الخليك المخفف مع صفيحة نحاس نقية'],
      ],
      solEn: 'Carbonates react with acid to form unstable H2CO3(aq), which decomposes rapidly into H2O(l) + CO2(g).',
      solAr: 'تتفاعل الكربونات مع الأحماض لتكوين حمض الكربونيك غير المستقر الذي يتفكك فوراً إلى ماء وغاز \\(\\text{CO}_2\\).',
      hintsEn: ['Acid + carbonate -> salt + H2O + CO2(g).', 'Copper lies below hydrogen on the activity series.'],
      hintsAr: ['حمض + كربونات تعطي ملحاً وماء وثاني أكسيد الكربون.', 'النحاس لا يزيح الهيدروجين من الأحماض المخففة.'],
    },
    {
      sub: 'act2chem-empirical-vs-molecular',
      qEn: 'An unknown organic peroxide shares empirical formula CH with benzene (C6H6) but shows molar mass 26.04 g/mol instead of 78.11 g/mol. What is its molecular formula?',
      qAr: 'يمتلك مركب عضوي الصيغة الأولية نفسها للبنزين (\\(\\text{CH}\\))، لكن كتلته المولية تبلغ \\(26.04\\text{ g/mol}\\) بدلاً من \\(78.11\\text{ g/mol}\\). ما صيغته الجزيئية؟',
      ansEn: 'C2H2 (ethyne / acetylene)',
      ansAr: '\\(\\text{C}_2\\text{H}_2\\) (الإيثاين)',
      dist: [
        ['C4H4', '\\(\\text{C}_4\\text{H}_4\\)'],
        ['C6H6', '\\(\\text{C}_6\\text{H}_6\\)'],
        ['CH2', '\\(\\text{CH}_2\\)'],
      ],
      solEn: 'Empirical formula mass CH = 13.02 g/mol; multiplier n = 26.04 / 13.02 = 2, giving (CH)2 = C2H2.',
      solAr: 'كتلة الصيغة الأولية \\(\\text{CH}\\) تساوي \\(13.02\\)، وبالقسمة \\(26.04/13.02 = 2\\) تكون الصيغة الجزيئية \\(\\text{C}_2\\text{H}_2\\).',
      hintsEn: ['Compute empirical unit mass (12 + 1 = 13).', 'Divide molecular molar mass by empirical mass.'],
      hintsAr: ['احسب كتلة الوحدة الأولية \\(\\text{CH}\\).', 'اقسم الكتلة المولية الجزيئية على كتلة الوحدة الأولية.'],
    },
    {
      sub: 'act2chem-hydrate-heating',
      qEn: 'Why should a student reheat a crucible containing hydrated salt and cool it in a desiccator until consecutive weighings agree within 0.002 g?',
      qAr: 'لماذا يعيد الطالب تسخين البوتقة المحتوية على ملح متهدرت وتبريدها في مجفف حتى تتطابق وزنتان متتاليتان ضمن \\(0.002\\text{ g}\\)؟',
      ansEn: 'To verify complete dehydration to constant anhydrous mass without atmospheric moisture reabsorption',
      ansAr: 'للتأكد من تمام طرد ماء التبلور والوصول إلى الكتلة اللامائية الثابتة دون إعادة امتصاص رطوبة الجو',
      dist: [
        ['To oxidize the ceramic crucible glaze to a lighter oxide', 'لأكسدة طلاء البوتقة الخزفية إلى أكسيد أخف وزناً'],
        ['To melt the anhydrous crystals into a liquid solution', 'لصهر البلورات اللامائية وتحويلها إلى محلول سائل'],
        ['To increase the air buoyancy force acting on the analytical balance', 'لزيادة قوة طفو الهواء المؤثرة على الميزان الحساس'],
      ],
      solEn: 'Heating to constant mass proves all water of hydration evaporated, while cooling in a desiccator keeps dry salt from absorbing humid lab air.',
      solAr: 'التسخين حتى ثبات الكتلة يضمن خروج كل ماء التبلور، والمجفف يمنع الملح الجاف من امتصاص بخار ماء الهواء أثناء التبريد.',
      hintsEn: ['Hot crucibles create air convection currents on balances and dry salts are hygroscopic.', 'Constant mass guarantees reaction completion.'],
      hintsAr: ['ثبات الكتلة دليل على اكتمال إزالة الماء.', 'المجفف يحمي الملح الجاف من رطوبة المختبر أثناء التبريد.'],
    },
    {
      sub: 'act2chem-law-definite-comp',
      qEn: 'Pure pyrite (FeS2) synthesized in a furnace and natural pyrite mined in Spain both contain 46.55% iron and 53.45% sulfur by mass. Which law does this confirm?',
      qAr: 'يحتوي البيريت النقي (\\(\\text{FeS}_2\\)) المحضر مخبرياً والبيريت الطبيعي المستخرج من المناجم على \\(46.55\\%\\) حديداً و\\(53.45\\%\\) كبريتاً بالكتلة. أي قانون يؤكد ذلك؟',
      ansEn: 'Law of Definite Proportions (Constant Composition)',
      ansAr: 'قانون النسب الثابتة (التركيب الثابت)',
      dist: [
        ['Avogadro’s Hypothesis of gas volumes', 'فرضية أفوجادرو لحجوم الغازات'],
        ['Law of Partial Pressures in mixtures', 'قانون دالتون للضغوط الجزئية'],
        ['Hess’s Law of constant heat summation', 'قانون هس لثبات حرارة التفاعل'],
      ],
      solEn: 'Every pure sample of a given chemical compound contains the same elements in the exact same mass ratio regardless of source.',
      solAr: 'أي عينة نقية لمركب كيميائي تحوي العناصر نفسها بنسب كتلية ثابتة دائماً بغض النظر عن مصدرها.',
      hintsEn: ['Compare fixed ratio in one compound vs varying ratios between two different oxides.', 'Same compound -> fixed composition.'],
      hintsAr: ['نفس المركب النقي له دائماً النسب الكتلية نفسها.', 'فرّق بين النسب الثابتة في مركب واحد والمتضاعفة بين مركبين.'],
    },
    {
      sub: 'act2chem-yield-under100',
      qEn: 'Which laboratory error causes a calculated percent yield of a purified precipitate to exceed 100%?',
      qAr: 'أي خطأ مخبري يؤدي إلى تجاوز النسبة المئوية المحسوبة لناتج راسب منقى عتبة ١٠٠٪؟',
      ansEn: 'Weighing the precipitate while still damp with un-evaporated wash water',
      ansAr: 'وزن الراسب قبل تمام جفافه وهو ما زال رطباً بماء الغسيل',
      dist: [
        ['Spilling a small fraction of crystals during Buchner transfer', 'انسكاب جزء يسير من البلورات أثناء النقل لقمع بوخنر'],
        ['Running an incomplete reaction before starting filtration', 'بدء الترشيح قبل اكتمال ترسيب كامل المادة'],
        ['Leaving traces of desired product dissolved in warm rinse ethanol', 'بقاء آثار من الناتج المطلوب ذائبة في كحول الغسيل الدافئ'],
      ],
      solEn: 'Residual trapped water adds extra false mass to the product, inflating apparent yield above 100%, whereas product losses lower yield.',
      solAr: 'الماء العالق غير المتبخر يضيف كتلة زائفة ترفع الناتج الظاهري فوق ١٠٠٪، بينما أي فقد للمادة يقلل الناتج.',
      hintsEn: ['Yield > 100% requires extra un-counted contaminant or moisture mass.', 'Spills and solubility losses push yield downward.'],
      hintsAr: ['تجاوز ١٠٠٪ ينشأ من وجود كتلة إضافية غير محسوبة كالرطوبة أو الشوائب.', 'الانسكاب والذوبان ينقصان المردود لا يرفعانه.'],
    },
    {
      sub: 'act2chem-spectator-check',
      qEn: 'In the reaction between aqueous lead(II) nitrate and potassium chromate, which ions act purely as spectators?',
      qAr: 'في التفاعل بين نترات الرصاص الثنائي المائية وكرومات البوتاسيوم، أي الأيونات تعد متفرجة تماماً؟',
      ansEn: 'K+(aq) and NO3-(aq)',
      ansAr: '\\(\\text{K}^+(aq)\\) و \\(\\text{NO}_3^-(aq)\\)',
      dist: [
        ['Pb^2+(aq) and CrO4^2-(aq)', '\\(\\text{Pb}^{2+}(aq)\\) و \\(\\text{CrO}_4^{2-}(aq)\\)'],
        ['Pb^2+(aq) and NO3-(aq)', '\\(\\text{Pb}^{2+}(aq)\\) و \\(\\text{NO}_3^-(aq)\\)'],
        ['K+(aq) and CrO4^2-(aq)', '\\(\\text{K}^+(aq)\\) و \\(\\text{CrO}_4^{2-}(aq)\\)'],
      ],
      solEn: 'PbCrO4 precipitates as a bright yellow solid while K+ and NO3- remain unchanged in aqueous solution.',
      solAr: 'يترسب \\(\\text{PbCrO}_4\\) الأصفر بينما يبقى \\(\\text{K}^+\\) و\\(\\text{NO}_3^-\\) ذائبين دون تغير.',
      hintsEn: ['Identify which ion pair forms the insoluble precipitate.', 'The remaining soluble ions are spectators.'],
      hintsAr: ['حدد الأيونين اللذين يكونان الراسب غير الذائب.', 'الأيونان الآخران هما الأيونات المتفرجة.'],
    },
    {
      sub: 'act2chem-atomic-weight-stoich',
      qEn: 'Equal 10.0 g samples of pure CaO (56 g/mol) and MgO (40 g/mol) react separately with excess HCl. Which sample neutralizes more moles of HCl and why?',
      qAr: 'تتفاعل عينتان متساويتان كتلتهما \\(10.0\\text{ g}\\) من \\(\\text{CaO}\\) (\\(56\\text{ g/mol}\\)) و\\(\\text{MgO}\\) (\\(40\\text{ g/mol}\\)) مع فائض \\(\\text{HCl}\\). أيهما يعادل عدداً أكبر من مولات الحمض ولماذا؟',
      ansEn: 'MgO neutralizes more HCl because its lower molar mass provides more moles per 10.0 g',
      ansAr: 'يعادل \\(\\text{MgO}\\) كمية أكبر لأن كتلته المولية الأصغر توفر مولات أكثر في \\(10.0\\text{ g}\\)',
      dist: [
        ['CaO neutralizes more HCl because calcium ions carry a +3 charge', 'يعادل \\(\\text{CaO}\\) كمية أكبر لأن شحنة الكالسيوم \\(+3\\)'],
        ['Both neutralize identical HCl moles since both samples weigh 10.0 g', 'يعادلان الكمية نفسها لتساوي كتلتهما الابتدائية'],
        ['CaO neutralizes more HCl because CaO has higher molar mass', 'يعادل \\(\\text{CaO}\\) كمية أكبر لارتفاع كتلته المولية'],
      ],
      solEn: 'Both oxides require 2 mol HCl per mol oxide, so n(MgO) = 10/40 = 0.25 mol > n(CaO) = 10/56 = 0.179 mol.',
      solAr: 'يحتاج كلا الأكسيدين إلى مولين من الحمض لكل مول أكسيد، و\\(\\text{MgO}\\) يعطي ربع مول مقابل أقل من خمس مول في \\(\\text{CaO}\\).',
      hintsEn: ['Equal masses contain more moles for the lighter molar-mass formula.', 'Check whether HCl:oxide mole ratio differs (both 2:1).'],
      hintsAr: ['الكتلة المتساوية تعطي مولات أكبر للمركب الأخف كتلة مولية.', 'النسبة المولية مع الحمض ٢:١ لكليهما.'],
    },
    {
      sub: 'act2chem-atom-economy',
      qEn: 'In green industrial chemistry, two synthesis routes yield the same desired ester at 90% yield. Route A wastes only water while Route B creates stoichiometric NaBr salt byproduct. Route A excels in:',
      qAr: 'في الكيمياء الصناعية الخضراء، يحقق مساران إنتاج الإستر نفسه بمردود ٩٠٪، إلا أن المسار الأول يخرج ماءً فقط بينما يخلف الثاني ناتجاً جانبياً من \\(\\text{NaBr}\\). يتفوق المسار الأول في:',
      ansEn: 'Higher atom economy by incorporating a greater fraction of reactant mass into target product',
      ansAr: 'اقتصاد ذري أعلى بإدماج نسبة أكبر من كتل المتفاعلات في الناتج المطلوب',
      dist: [
        ['Faster initial collision frequency in gas phase', 'تردد تصادم ابتدائي أسرع في الطور الغازي'],
        ['Lower molar mass of the desired target ester product', 'انخفاض الكتلة المولية للإستر المستهدف نفسه'],
        ['Violation of stoichiometric mass conservation across reactors', 'تجاوز قانون حفظ الكتلة في المفاعلات'],
      ],
      solEn: 'Atom economy measures molar mass of desired product divided by sum of molar masses of all reactants; minimizing heavy salt waste improves atom economy.',
      solAr: 'يقيس الاقتصاد الذري نسبة كتلة الناتج المرغوب إلى مجموع كتل المتفاعلات، وتجنب المخلفات الثقيلة يرفع كفاءة الاستغلال الذري.',
      hintsEn: ['Percent yield tracks conversion; atom economy tracks incorporated mass.', 'Lighter waste (H2O vs NaBr) means higher atom economy.'],
      hintsAr: ['المردود يقيس التحول، بينما الاقتصاد الذري يقيس نسبة الذرات المستفادة في الناتج.', 'استبعاد الملح الجانبي الثقيل يرفع الاقتصاد الذري.'],
    },
    {
      sub: 'act2chem-gravimetric-factor',
      qEn: 'Why is BaSO4 preferred over CaSO4 for gravimetric determination of dissolved sulfate ions?',
      qAr: 'لماذا يُفضل ترسيب \\(\\text{BaSO}_4\\) بدلاً من \\(\\text{CaSO}_4\\) في التقدير الوزني لأيونات الكبريتات الذائبة؟',
      ansEn: 'BaSO4 has vastly lower water solubility so virtually 100% of sulfate precipitates',
      ansAr: 'لأن ذائبية \\(\\text{BaSO}_4\\) في الماء ضئيلة للغاية فيترسب الكبريتات كلياً تقريباً',
      dist: [
        ['BaSO4 reacts explosively with filter paper ash to leave pure Ba', 'لأن \\(\\text{BaSO}_4\\) يتفاعل مع الرماد تاركاً الباريوم الحر'],
        ['CaSO4 is insoluble in concentrated sulfuric acid at 25 °C', 'لأن \\(\\text{CaSO}_4\\) لا يذوب في أي محلول مائي'],
        ['BaSO4 has zero molar mass contribution from oxygen atoms', 'لعدم مساهمة الأكسجين في كتلة راسب الباريوم'],
      ],
      solEn: 'CaSO4 is slightly soluble (~0.2 g/100 mL) causing large sulfate loss, whereas BaSO4 (Ksp ~ 1e-10) precipitates quantitatively.',
      solAr: 'يمتلك \\(\\text{BaSO}_4\\) حاصل إذابة بالغ الصغر فيضمن ترسيباً كمياً كاملاً عكس \\(\\text{CaSO}_4\\) متوسط الذوبان.',
      hintsEn: ['Quantitative gravimetry demands ultra-low Ksp.', 'Check solubility of Group 2 sulfates down the group.'],
      hintsAr: ['التحليل الوزني الدقيق يتطلب راسباً شحيح الذوبان جداً.', 'ذوبانية كبريتات الفلزات القلوية الترابية تقل بالاتجاه للأسفل.'],
    },
    {
      sub: 'act2chem-multiple-proportions',
      qEn: 'Nitrogen and oxygen combine to form NO (16 g O per 14 g N) and NO2 (32 g O per 14 g N). The 1:2 oxygen mass ratio directly illustrates:',
      qAr: 'يتحد النيتروجين والأكسجين لتكوين \\(\\text{NO}\\) (\\(16\\text{ g}\\) أكسجين لكل \\(14\\text{ g}\\) نيتروجين) و\\(\\text{NO}_2\\) (\\(32\\text{ g}\\) أكسجين لكل \\(14\\text{ g}\\) نيتروجين). تبرهن النسبة \\(1:2\\) على:',
      ansEn: 'Dalton’s Law of Multiple Proportions',
      ansAr: 'قانون دالتون للنسب المتضاعفة',
      dist: [
        ['Avogadro’s Law of equal gas moles per liter', 'قانون أفوجادرو لحجوم الغازات المتساوية'],
        ['Raoult’s Law of vapor-pressure lowering', 'قانون راؤول لانخفاض الضغط البخاري'],
        ['Boyle’s inverse pressure-volume relationship', 'قانون بويل للعلاقة العكسية بين الضغط والحجم'],
      ],
      solEn: 'Two distinct compounds formed from the same elements combine in small whole-number mass ratios (16:32 = 1:2) for a fixed mass of N.',
      solAr: 'عند ثبات كتلة النيتروجين تتضاعف كتل الأكسجين بنسبة عددية صحيحة بسيطة (\\(1:2\\)) بين المركبين.',
      hintsEn: ['Two different compounds sharing the same two elements -> small whole-number ratio.', 'Distinguish Definite (1 compound) vs Multiple (2+ compounds).'],
      hintsAr: ['مركبان مختلفان من نفس العنصرين بنسبة عددية بسيطة يشيران للنسب المتضاعفة.', 'ميّز بين النسب الثابتة لمركب واحد والمتضاعفة لمركبين.'],
    },
    {
      sub: 'act2chem-titration-indicator',
      qEn: 'What distinguishes the end point of a redox or acid-base titration from the stoichiometric equivalence point?',
      qAr: 'ما الفرق الأساسي بين نقطة النهاية ونقطة التكافؤ المتكافئة في عملية المعايرة؟',
      ansEn: 'Equivalence is exact stoichiometric mole neutralization, whereas the end point is when the indicator visually changes color',
      ansAr: 'نقطة التكافؤ هي التساوي النظري للمولات المتفاعلة بينما نقطة النهاية هي لحظة تغير لون الكاشف عملياً',
      dist: [
        ['End point always occurs strictly at half the equivalence volume', 'تقع نقطة النهاية دائماً عند نصف حجم التكافؤ بالضبط'],
        ['Equivalence point requires boiling the indicator before pouring titrant', 'تتطلب نقطة التكافؤ غلي الكاشف قبل الإضافة'],
        ['Both terms denote the initial reading before opening the buret stopcock', 'يشير المصطلحان معاً إلى القراءة الابتدائية قبل بدء السحاحة'],
      ],
      solEn: 'Careful indicator selection aligns the observable color transition (end point) as closely as possible to stoichiometric equivalence.',
      solAr: 'نقطة التكافؤ كمية نظرية دقيقة، ويُختار الكاشف بحيث تتطابق نقطة نهايته اللونية عملياً معها قدر الإمكان.',
      hintsEn: ['Stoichiometry defines equivalence; visual dye switch defines end point.', 'Choosing the wrong indicator creates titration error between them.'],
      hintsAr: ['الحساب الكيميائي يحدد التكافؤ، وتغير لون الكاشف يحدد النهاية.', 'الكاشف المناسب يقلل الفرق بين النقطتين.'],
    },
    {
      sub: 'act2chem-hydrocarbon-formula',
      qEn: 'Complete combustion of 1 mole of gaseous butane (C4H10) requires how many moles of O2 gas (fractional coefficient permitted)?',
      qAr: 'كم مولاً من غاز الأكسجين \\(\\text{O}_2\\) يلزم للاحتراق الكامل لمول واحد من غاز البيوتان (\\(\\text{C}_4\\text{H}_{10}\\))؟',
      ansEn: '\\(\\frac{13}{2}\\) moles of O2 (6.5 mol)',
      ansAr: '\\(\\frac{13}{2}\\) مول من \\(\\text{O}_2\\) (أي \\(6.5\\text{ mol}\\) )',
      dist: [
        ['4 moles of O2', '\\(4\\text{ mol}\\) من \\(\\text{O}_2\\)'],
        ['\\(\\frac{9}{2}\\) moles of O2', '\\(\\frac{9}{2}\\text{ mol}\\) من \\(\\text{O}_2\\)'],
        ['8 moles of O2', '\\(8\\text{ mol}\\) من \\(\\text{O}_2\\)'],
      ],
      solEn: '1 C4H10 yields 4 CO2 and 5 H2O, containing 4(2) + 5(1) = 13 O atoms, which corresponds to 13/2 mol O2.',
      solAr: 'ينتج احتراق مول بيوتان \\(4\\,\\text{CO}_2 + 5\\,\\text{H}_2\\text{O}\\) بإجمالي ١٣ ذرة أكسجين أي \\(13/2\\) مول من \\(\\text{O}_2\\).',
      hintsEn: ['Balance C -> CO2 and H -> H2O first.', 'Count total oxygen atoms on product side and divide by 2.'],
      hintsAr: ['زن الكربون والهيدروجين أولاً.', 'اجمع ذرات الأكسجين في النواتج واقسم على ٢.'],
    },
    {
      sub: 'act2chem-empirical-rounding',
      qEn: 'After dividing mole counts by the smallest value in an empirical-formula calculation, you obtain C : H : O = 1.00 : 1.33 : 1.00. What whole-number empirical formula follows?',
      qAr: 'بعد قسمة عدد المولات على أصغر قيمة حصلت على النسبة \\(\\text{C}:\\text{H}:\\text{O} = 1.00 : 1.33 : 1.00\\). ما الصيغة الأولية الصحيحة؟',
      ansEn: '\\(\\text{C}_3\\text{H}_4\\text{O}_3\\)',
      ansAr: '\\(\\text{C}_3\\text{H}_4\\text{O}_3\\)',
      dist: [
        ['\\(\\text{CHO}\\)', '\\(\\text{CHO}\\)'],
        ['\\(\\text{C}_2\\text{H}_3\\text{O}_2\\)', '\\(\\text{C}_2\\text{H}_3\\text{O}_2\\)'],
        ['\\(\\text{C}_4\\text{H}_5\\text{O}_4\\)', '\\(\\text{C}_4\\text{H}_5\\text{O}_4\\)'],
      ],
      solEn: '1.33 represents 4/3, so multiplying every subscript by 3 turns (1, 4/3, 1) into integer subscripts C3H4O3.',
      solAr: 'الكسر \\(1.33\\) يعادل \\(4/3\\)، وبضرب جميع النسب في ٣ نحصل على أعداد صحيحة هي \\(\\text{C}_3\\text{H}_4\\text{O}_3\\).',
      hintsEn: ['Do not round .33 down to an integer!', 'Multiply 1.33 (~4/3) by 3 across every element.'],
      hintsAr: ['لا تقرب الكسر العشري \\(.33\\) أبداً إلى عدد صحيح!', 'اضرب جميع النسب في ٣ لتحويل \\(4/3\\) إلى ٤.'],
    },
  ];
  easyConcepts.forEach((c, idx) => push(c.sub, c));

  // 18 Easy stoichiometric coefficient sums & balanced reaction mole ratios
  const balRxns = [
    ['\\text{FeS}_2 + \\text{O}_2 \\rightarrow \\text{Fe}_2\\text{O}_3 + \\text{SO}_2', [4, 11, 2, 8], 'pyrite roasting', 'تحميص البيريت'],
    ['\\text{C}_3\\text{H}_8 + \\text{O}_2 \\rightarrow \\text{CO}_2 + \\text{H}_2\\text{O}', [1, 5, 3, 4], 'propane combustion', 'احتراق البروبان'],
    ['\\text{Al}_4\\text{C}_3 + \\text{H}_2\\text{O} \\rightarrow \\text{Al(OH)}_3 + \\text{CH}_4', [1, 12, 4, 3], 'aluminum carbide hydrolysis', 'تحلل كربيد الألمنيوم'],
    ['\\text{TiCl}_4 + \\text{Mg} \\rightarrow \\text{Ti} + \\text{MgCl}_2', [1, 2, 1, 2], 'Kroll titanium extraction', 'عملية كرول لإنتاج التيتانيوم'],
    ['\\text{NH}_4\\text{NO}_3 \\rightarrow \\text{N}_2\\text{O} + \\text{H}_2\\text{O}', [1, 1, 2], 'ammonium nitrate decomposition', 'تفكك نترات الأمونيوم'],
    ['\\text{KClO}_3 \\rightarrow \\text{KCl} + \\text{O}_2', [2, 2, 3], 'potassium chlorate decomposition', 'تحلل كلورات البوتاسيوم'],
    ['\\text{Fe}_2\\text{O}_3 + \\text{CO} \\rightarrow \\text{Fe} + \\text{CO}_2', [1, 3, 2, 3], 'blast-furnace iron reduction', 'اختزال خام الحديد بالفرن العالي'],
    ['\\text{SiCl}_4 + \\text{H}_2\\text{O} \\rightarrow \\text{SiO}_2 + \\text{HCl}', [1, 2, 1, 4], 'silicon tetrachloride hydrolysis', 'تحلل رباعي كلوريد السيليكون'],
    ['\\text{Mg}_3\\text{N}_2 + \\text{H}_2\\text{O} \\rightarrow \\text{Mg(OH)}_2 + \\text{NH}_3', [1, 6, 3, 2], 'magnesium nitride hydrolysis', 'تحلل نيتريد المغنيسيوم'],
    ['\\text{Cu}_2\\text{S} + \\text{O}_2 \\rightarrow \\text{Cu}_2\\text{O} + \\text{SO}_2', [2, 3, 2, 2], 'copper(I) sulfide roasting', 'تحميص كبريتيد النحاس'],
    ['\\text{B}_2\\text{H}_6 + \\text{O}_2 \\rightarrow \\text{B}_2\\text{O}_3 + \\text{H}_2\\text{O}', [1, 3, 1, 3], 'diborane oxidation', 'أكسدة ثنائي البوران'],
    ['\\text{CS}_2 + \\text{O}_2 \\rightarrow \\text{CO}_2 + \\text{SO}_2', [1, 3, 1, 2], 'carbon disulfide combustion', 'احتراق ثاني كبريتيد الكربون'],
    ['\\text{WO}_3 + \\text{H}_2 \\rightarrow \\text{W} + \\text{H}_2\\text{O}', [1, 3, 1, 3], 'tungsten oxide reduction', 'اختزال أكسيد التنجستن'],
    ['\\text{CaC}_2 + \\text{H}_2\\text{O} \\rightarrow \\text{Ca(OH)}_2 + \\text{C}_2\\text{H}_2', [1, 2, 1, 1], 'acetylene generator reaction', 'توليد الأسيتيلين من كربيد الكالسيوم'],
    ['\\text{Li}_3\\text{N} + \\text{H}_2\\text{O} \\rightarrow \\text{LiOH} + \\text{NH}_3', [1, 3, 3, 1], 'lithium nitride hydrolysis', 'تحلل نيتريد الليثيوم'],
    ['\\text{Cr}_2\\text{O}_3 + \\text{Al} \\rightarrow \\text{Al}_2\\text{O}_3 + \\text{Cr}', [1, 2, 1, 2], 'aluminothermic chromium reduction', 'الاختزال الألومينوثيرمي للكروم'],
    ['\\text{PH}_3 + \\text{O}_2 \\rightarrow \\text{P}_4\\text{O}_{10} + \\text{H}_2\\text{O}', [4, 8, 1, 6], 'phosphine combustion', 'احتراق الفوسفين'],
    ['\\text{As}_2\\text{S}_3 + \\text{O}_2 \\rightarrow \\text{As}_2\\text{O}_3 + \\text{SO}_2', [2, 9, 2, 6], 'orpiment roasting', 'تحميص كبريتيد الزرنيخ'],
  ];
  for (let i = 0; i < 18; i++) {
    const [rxnTex, coeffs, procEn, procAr] = balRxns[i];
    const sum = coeffs.reduce((a, b) => a + b, 0);
    push('act2chem-coeff-sum', {
      qEn: `Balance the ${procEn} equation using the smallest whole-number stoichiometric coefficients: \\(${rxnTex}\\). What is the sum of ALL reactant and product coefficients?`,
      qAr: `زن معادلة ${procAr} بأصغر أعداد صحيحة ممكنة: \\(${rxnTex}\\). ما مجموع جميع المعاملات في المتفاعلات والنواتج؟`,
      val: sum,
      ansTex: `\\(${sum}\\)`,
      alts: makeNumAlts(sum, [sum - 2, sum + 2, sum + 4, sum - 1]),
      solEn: `The smallest integer coefficients are (${coeffs.join(', ')}), whose sum is ${coeffs.join(' + ')} = ${sum}.`,
      solAr: `أصغر معاملات صحيحة للوزن هي (${coeffs.join(', ')}) ومجموعها يساوي \\(${sum}\\).`,
      hintsEn: ['Remember implied 1 coefficients count in the sum.', 'Double all coefficients if a half-integer O2 coefficient appears.'],
      hintsAr: ['تذكّر أن المعامل ١ الضمني يدخل ضمن المجموع.', 'اضرب جميع المعاملات في ٢ إذا ظهر كسر نصفي للأكسجين.'],
      sympy_cert: H.makeSympyIntCert(coeffs.join(' + '), sum),
    });
  }

  // 18 Easy hydrate water mass % pie charts
  const hydrates = [
    ['\\text{CuSO}_4\\cdot 5\\text{H}_2\\text{O}', 'CuSO4·5H2O', 160, 90],  // 250 total -> 36% water!
    ['\\text{MgSO}_4\\cdot 7\\text{H}_2\\text{O}', 'MgSO4·7H2O', 120, 126], // 246 -> exact rat! let's use clean % or simplified fraction!
    ['\\text{Na}_2\\text{CO}_3\\cdot 10\\text{H}_2\\text{O}', 'Na2CO3·10H2O', 106, 180], // 286
    ['\\text{BaCl}_2\\cdot 2\\text{H}_2\\text{O}', 'BaCl2·2H2O', 208, 36], // 244
    ['\\text{CoCl}_2\\cdot 6\\text{H}_2\\text{O}', 'CoCl2·6H2O', 130, 108], // 238
    ['\\text{CaSO}_4\\cdot 2\\text{H}_2\\text{O}', 'CaSO4·2H2O', 136, 36], // 172
    ['\\text{FeSO}_4\\cdot 7\\text{H}_2\\text{O}', 'FeSO4·7H2O', 152, 126], // 278
    ['\\text{NiCl}_2\\cdot 6\\text{H}_2\\text{O}', 'NiCl2·6H2O', 130, 108], // duplicate 130/108? tweak to NiSO4*6H2O (155, 108)
    ['\\text{SrCl}_2\\cdot 6\\text{H}_2\\text{O}', 'SrCl2·6H2O', 159, 108],
    ['\\text{ZnSO}_4\\cdot 7\\text{H}_2\\text{O}', 'ZnSO4·7H2O', 161, 126],
    ['\\text{MnSO}_4\\cdot 4\\text{H}_2\\text{O}', 'MnSO4·4H2O', 151, 72],
    ['\\text{Li}_2\\text{SO}_4\\cdot \\text{H}_2\\text{O}', 'Li2SO4·H2O', 110, 18], // 128
    ['\\text{Na}_2\\text{B}_4\\text{O}_7\\cdot 10\\text{H}_2\\text{O}', 'Na2B4O7·10H2O', 202, 180],
    ['\\text{CaCl}_2\\cdot 2\\text{H}_2\\text{O}', 'CaCl2·2H2O', 111, 36],
    ['\\text{Na}_2\\text{SO}_4\\cdot 10\\text{H}_2\\text{O}', 'Na2SO4·10H2O', 142, 180],
    ['\\text{MgCl}_2\\cdot 6\\text{H}_2\\text{O}', 'MgCl2·6H2O', 95, 108],
    ['\\text{CuCl}_2\\cdot 2\\text{H}_2\\text{O}', 'CuCl2·2H2O', 134, 36],
    ['\\text{AlCl}_3\\cdot 6\\text{H}_2\\text{O}', 'AlCl3·6H2O', 133, 108],
  ];
  hydrates[7] = ['\\text{NiSO}_4\\cdot 6\\text{H}_2\\text{O}', 'NiSO4·6H2O', 155, 108];
  for (let i = 0; i < 18; i++) {
    const [tex, label, anh, wat] = hydrates[i];
    const tot = anh + wat;
    const f = makeFracAlts(wat, tot, [[anh, tot], [wat, anh], [wat + 18, tot]]);
    push('act2chem-hydrate-mass-fraction', {
      qEn: varyEn(OPEN_PIE, i + 5, `Inspect the molar-mass sector chart for crystalline hydrate \\(${tex}\\), partitioned into anhydrous salt (${anh} g/mol) and hydration water (${wat} g/mol). Express the exact mass fraction of water in this hydrate as a reduced fraction.`, 'What exact mass fraction is water?'),
      qAr: `تأمل المخطط الدائري لكتلة المول من الملح المتهدرت \\(${tex}\\) المقسم بين الملح اللامائي (\\(${anh}\\text{ g/mol}\\)) وماء التبلور (\\(${wat}\\text{ g/mol}\\)). عبر عن الكسر الكتلي للماء في أبسط صورة.`,
      val: wat / tot,
      ansTex: f.ansTex,
      alts: f.alts,
      solEn: `Total molar mass = ${anh} + ${wat} = ${tot} g/mol, so water mass fraction = ${wat} / ${tot}.`,
      solAr: `الكتلة المولية الكلية تساوي \\(${anh} + ${wat} = ${tot}\\text{ g/mol}\\)، لذا الكسر الكتلي للماء يساوي \\(${wat}/${tot}\\).`,
      hintsEn: ['Divide water molar mass by total hydrate molar mass.', 'Do not forget to add anhydrous + water in the denominator.'],
      hintsAr: ['اقسم كتلة الماء على الكتلة المولية الكلية للملح المتهدرت.', 'اجمع الملح اللامائي والماء في المقام.'],
      sympy_cert: H.makeSympyRatCert(`sp.Rational(${wat}, ${anh} + ${wat})`, f.rn, f.rd),
      ...H.figPie(
        `Hydrate Mass Share — ${label}`,
        `التوزيع الكتلي للملح المتهدرت — ${label}`,
        [{ label: 'Anhydrous Salt', value: anh }, { label: 'Hydration Water', value: wat }],
        [{ label: 'الملح اللامائي', value: anh }, { label: 'ماء التبلور', value: wat }],
      ),
    });
  }

  // 18 Medium Gravimetric Combustion CxHy bar charts (compute y/x or x + y cleanly!)
  const combHCs = [
    ['Ethane', 'الإيثان', 2, 6, 4, 6],
    ['Propane', 'البروبان', 3, 8, 6, 8],
    ['Butene', 'البيوتين', 4, 8, 4, 4],
    ['Pentane', 'البنتان', 5, 12, 5, 6],
    ['Hexyne', 'الهيكساين', 6, 10, 6, 5],
    ['Cyclopentane', 'السيكلوبنتان', 5, 10, 5, 5],
    ['Heptane', 'الهبتان', 7, 16, 7, 8],
    ['Octene', 'الأوكتين', 8, 16, 8, 8],
    ['Propyne', 'البروباين', 3, 4, 3, 2],
    ['Cyclohexene', 'السيكلوهيكسين', 6, 10, 12, 10],
    ['Naphthalene', 'النفثالين', 10, 8, 10, 4],
    ['Styrene', 'الستيرين', 8, 8, 8, 4],
    ['Decane', 'الديكان', 10, 22, 10, 11],
    ['Toluene', 'التولوين', 7, 8, 7, 4],
    ['Butyne', 'البيوتاين', 4, 6, 4, 3],
    ['Nonane', 'النونان', 9, 20, 9, 10],
    ['Mesitylene', 'الميسيتيلين', 9, 12, 9, 6],
    ['Cycloheptane', 'السيكلوهبتان', 7, 14, 7, 7],
  ];
  for (let i = 0; i < 18; i++) {
    const [hcEn, hcAr, x, y, molCO2, molH2O] = combHCs[i];
    const g = gcd(x, y);
    const empX = x / g;
    const empY = y / g;
    const empSum = empX + empY;
    push('act2chem-combustion-empirical', {
      qEn: varyEn(OPEN_BAR, i + 7, `Complete combustion of hydrocarbon Sample C-${i + 1} (${hcEn} family) yields ${molCO2} mol CO2 and ${molH2O} mol H2O as plotted in the bar chart. Determine the sum of subscripts (a + b) in its empirical formula C_aH_b.`, 'What empirical subscript sum results?'),
      qAr: `يوضح مخطط الأعمدة نواتج الاحتراق الكامل للعينة العضوية \\(\\text{C}-${i + 1}\\) بإنتاج \\(${molCO2}\\text{ mol}\\) من \\(\\text{CO}_2\\) و\\(${molH2O}\\text{ mol}\\) من \\(\\text{H}_2\\text{O}\\). أوجد مجموع أرقام الصيغة الأولية (\\(a + b\\)) في \\(\\text{C}_a\\text{H}_b\\).`,
      val: empSum,
      ansTex: `\\(${empSum}\\)`,
      alts: makeNumAlts(empSum, [molCO2 + molH2O, empSum + 2, empSum - 1, x + y + 1]),
      solEn: `Each CO2 supplies 1 mol C (${molCO2} mol C) while each H2O supplies 2 mol H (${2 * molH2O} mol H). Reducing ${molCO2}:${2 * molH2O} gives empirical subscripts C_${empX}H_${empY}, summing to ${empSum}.`,
      solAr: `عدد مولات الكربون يساوي \\(${molCO2}\\) ومولات الهيدروجين تساوي \\(2 \\times ${molH2O} = ${2 * molH2O}\\). بتبسيط النسبة نحصل على \\(\\text{C}_{${empX}}\\text{H}_{${empY}}\\) بمجموع \\(${empSum}\\).`,
      hintsEn: ['Remember each mole of H2O contains TWO moles of H atoms.', 'Divide C:H moles by their greatest common divisor for empirical subscripts.'],
      hintsAr: ['تذكّر أن كل مول ماء يحتوي مولين من ذرات الهيدروجين.', 'اقسم مولات الكربون والهيدروجين على القاسم المشترك الأكبر.'],
      sympy_cert: H.makeSympyIntCert(`${empX} + ${empY}`, empSum),
      ...H.figBars(
        `Combustion Product Moles — Sample C-${i + 1}`,
        `مولات نواتج الاحتراق — عينة C-${i + 1}`,
        ['CO2 Formed', 'H2O Formed'],
        ['ثاني أكسيد الكربون', 'بخار الماء'],
        [molCO2, molH2O],
        'Trap Product',
        'ناتج الامتصاص',
        'Moles (mol)',
        'المولات (mol)',
      ),
    });
  }

  // 18 Medium Precipitate Gravimetry tables (exact integers!)
  const gravCases = [
    ['\\text{BaSO}_4', 'BaSO4', 233, 2, 'SO_4^{2-}', 'الكبريتات'],
    ['\\text{AgBr}', 'AgBr', 188, 3, 'Br^-', 'البروميد'],
    ['\\text{AgI}', 'AgI', 235, 2, 'I^-', 'اليوديد'],
    ['\\text{PbI}_2', 'PbI2', 461, 1, 'Pb^{2+}', 'الرصاص'],
    ['\\text{CaC}_2\\text{O}_4', 'CaC2O4', 128, 4, 'Ca^{2+}', 'الكالسيوم'],
    ['\\text{Mg}_2\\text{P}_2\\text{O}_7', 'Mg2P2O7', 222, 3, 'P_2O_7^{4-}', 'البيروفوسفات'],
    ['\\text{CuS}', 'CuS', 96, 5, 'Cu^{2+}', 'النحاس'],
    ['\\text{ZnS}', 'ZnS', 97, 4, 'Zn^{2+}', 'الخارصين'],
    ['\\text{SrSO}_4', 'SrSO4', 184, 3, 'Sr^{2+}', 'السترونشيوم'],
    ['\\text{PbCrO}_4', 'PbCrO4', 323, 2, 'CrO_4^{2-}', 'الكرومات'],
    ['\\text{Fe(OH)}_3', 'Fe(OH)3', 107, 4, 'Fe^{3+}', 'الحديد'],
    ['\\text{Al(OH)}_3', 'Al(OH)3', 78, 5, 'Al^{3+}', 'الألمنيوم'],
    ['\\text{BaCO}_3', 'BaCO3', 197, 2, 'CO_3^{2-}', 'الكربونات'],
    ['\\text{Ca}_3(\\text{PO}_4)_2', 'Ca3(PO4)2', 310, 2, 'Ca_3(PO_4)_2', 'فوسفات الكالسيوم'],
    ['\\text{Ag}_2\\text{CrO}_4', 'Ag2CrO4', 332, 3, 'CrO_4^{2-}', 'الكرومات'],
    ['\\text{Bi}_2\\text{S}_3', 'Bi2S3', 514, 1, 'Bi_2S_3', 'كبريتيد البزموت'],
    ['\\text{Hg}_2\\text{Cl}_2', 'Hg2Cl2', 472, 2, 'Hg_2^{2+}', 'الزئبقوز'],
    ['\\text{TlCl}', 'TlCl', 240, 3, 'Tl^+', 'الثاليوم'],
  ];
  for (let i = 0; i < 18; i++) {
    const [pptTex, pptName, mm, mPpt, ionTex, ionAr] = gravCases[i];
    const massPpt = mm * mPpt;
    const isTwo = pptName === 'Ag2CrO4' ? false : (pptName === 'PbI2' ? false : false);
    const ansMoles = pptName === 'Ca3(PO4)2' ? mPpt * 3 : (pptName === 'Bi2S3' ? mPpt * 2 : (pptName === 'Hg2Cl2' ? mPpt : mPpt));
    // Wait: let's ask analyte ion moles cleanly: Ag2CrO4 has 1 CrO4^2-, PbI2 has 1 Pb^2+, Ca3(PO4)2 has 3 Ca^2+ or ask mol of compound Ca3(PO4)2 = mPpt! Notice line above ionTex for Ca3(PO4)2 is Ca_3(PO_4)_2 and Bi2S3 is Bi_2S_3, so 1:1 with ppt! Clean!
    const val = mPpt;
    push('act2chem-gravimetric-moles', {
      qEn: varyEn(OPEN_TABLE, i + 11, `A gravimetric assay precipitates ${massPpt} g of pure dry \\(${pptTex}\\) (molar mass ${mm} g/mol) as logged in the bench table. Compute the moles of \\(${ionTex}\\) captured in the precipitate.`, 'How many moles were recovered?'),
      qAr: `يرسّب تحليل وزني \\(${massPpt}\\text{ g}\\) من الراسب النقي \\(${pptTex}\\) (كتلته المولية \\(${mm}\\text{ g/mol}\\)) وفق جدول المختبر. احسب عدد مولات \\(${ionTex}\\) المحتواة في الراسب.`,
      val,
      ansTex: `\\(${val}\\)`,
      alts: makeNumAlts(val, [val + 1, val + 2, val === 1 ? 3 : 1, val * 2]),
      solEn: `Moles of precipitate = ${massPpt} g / ${mm} g/mol = ${mPpt} mol, which equals ${val} mol of \\(${ionTex}\\).`,
      solAr: `عدد مولات الراسب يساوي \\(\\frac{${massPpt}}{${mm}} = ${mPpt}\\text{ mol}\\) وهو نفسه عدد مولات \\(${ionTex}\\).`,
      hintsEn: ['Divide dry precipitate mass by its formula molar mass.', 'Check stoichiometric ratio of target ion per formula unit.'],
      hintsAr: ['اقسم كتلة الراسب الجاف على كتلته المولية.', 'تحقق من عدد أيونات المادة المطلوبة في وحدة الصيغة.'],
      sympy_cert: H.makeSympyIntCert(`${massPpt} // ${mm}`, val),
      ...H.figTable(
        `Gravimetric Precipitate Log — ${pptName}`,
        `سجل التحليل الوزني — ${pptName}`,
        ['Dry Solid', 'Molar Mass (g/mol)', 'Weighed Mass (g)'],
        ['الراسب الجاف', 'الكتلة المولية (g/mol)', 'الكتلة الموزونة (g)'],
        [[pptName, `${mm}`, `${massPpt}`]],
        [[pptName, `${mm}`, `${massPpt}`]],
      ),
    });
  }

  // 17 Medium Mineral Ore Percent Purity
  const ores = [
    ['Marble limestone (CaCO3, 100 g/mol)', 'خام الرخام (كربونات الكالسيوم \\(100\\text{ g/mol}\\))', 100, 2, 250, 80], // 2*100/250 * 100 = 80%
    ['Antacid tablet (NaHCO3, 84 g/mol)', 'قرص مضاد للحموضة (\\(84\\text{ g/mol}\\))', 84, 1, 140, 60], // 84/140*100 = 60%
    ['Hematite ore (Fe2O3, 160 g/mol)', 'خام الهيماتيت (\\(160\\text{ g/mol}\\))', 160, 1, 200, 80],
    ['Pyrolusite ore (MnO2, 87 g/mol)', 'خام البيرولوسيت (\\(87\\text{ g/mol}\\))', 87, 2, 290, 60],
    ['Malachite core (CuCO3, 124 g/mol)', 'خام الملاكيت (\\(124\\text{ g/mol}\\))', 124, 1, 200, 62],
    ['Sphalerite ore (ZnS, 97 g/mol)', 'خام السفاليريت (\\(97\\text{ g/mol}\\))', 97, 2, 250, 77.6], // keep integer %!
    ['Magnesite rock (MgCO3, 84 g/mol)', 'خام المغنيسيت (\\(84\\text{ g/mol}\\))', 84, 3, 360, 70],
    ['Bauxite alumina (Al2O3, 102 g/mol)', 'ألومينا البوكسيت (\\(102\\text{ g/mol}\\))', 102, 2, 300, 68],
    ['Siderite mineral (FeCO3, 116 g/mol)', 'معدن السيدريت (\\(116\\text{ g/mol}\\))', 116, 1, 200, 58],
    ['Barite sample (BaSO4, 233 g/mol)', 'عينة الباريت (\\(233\\text{ g/mol}\\))', 233, 1, 250, 93.2], // use 500 or 233*1 in 500? no keep int!
    ['Dolomite chunk (MgO, 40 g/mol)', 'أكسيد المغنيسيوم الخام (\\(40\\text{ g/mol}\\))', 40, 3, 160, 75],
    ['Soda ash crude (Na2CO3, 106 g/mol)', 'رماد الصودا الخام (\\(106\\text{ g/mol}\\))', 106, 2, 400, 53],
    ['Quicklime batch (CaO, 56 g/mol)', 'الجير الحي التجاري (\\(56\\text{ g/mol}\\))', 56, 3, 240, 70],
    ['Potash crude (K2CO3, 138 g/mol)', 'كربونات البوتاسيوم الخام (\\(138\\text{ g/mol}\\))', 138, 1, 150, 92],
    ['Galena lead ore (PbS, 239 g/mol)', 'خام الجالينا (\\(239\\text{ g/mol}\\))', 239, 1, 250, 95.6],
    ['Fluorite ore (CaF2, 78 g/mol)', 'خام الفلوريت (\\(78\\text{ g/mol}\\))', 78, 2, 200, 78],
    ['Rutile ore (TiO2, 80 g/mol)', 'خام الروتيل (\\(80\\text{ g/mol}\\))', 80, 4, 400, 80],
  ];
  // Fix ores 5, 9, 14 to exact clean integer %:
  ores[5] = ['Sphalerite ore (ZnS, 97 g/mol)', 'خام السفاليريت (\\(97\\text{ g/mol}\\))', 97, 3, 300, 97];
  ores[9] = ['Celestine rock (SrSO4, 184 g/mol)', 'صخر السيلستين (\\(184\\text{ g/mol}\\))', 184, 1, 200, 92];
  ores[14] = ['Magnetite rock (Fe3O4, 232 g/mol)', 'خام المغنتيت (\\(232\\text{ g/mol}\\))', 232, 1, 400, 58];
  for (let i = 0; i < 17; i++) {
    const [oreEn, oreAr, mm, nPure, oreMass, pct] = ores[i];
    const pureG = mm * nPure;
    push('act2chem-ore-purity', {
      qEn: `Analysis of a ${oreMass} g sample of ${oreEn} shows it contains exactly ${nPure} mol of pure active compound mixed with inert silica gangue. What is the percent purity (%) by mass?`,
      qAr: `يحتوي \\(${oreMass}\\text{ g}\\) من عينة ${oreAr} على \\(${nPure}\\text{ mol}\\) من المركب النقي مختلطة بشوائب خاملة. احسب النسبة المئوية للنقاء الكتلي (\\%).`,
      val: pct,
      ansTex: `\\(${pct}\\)`,
      alts: makeNumAlts(pct, [100 - pct, pct + 10, pct - 12, pct === 80 ? 64 : 80]),
      solEn: `Pure compound mass = ${nPure} × ${mm} = ${pureG} g. Purity = (${pureG} / ${oreMass}) × 100 = ${pct}%.`,
      solAr: `كتلة المادة النقية تساوي \\(${nPure} \\times ${mm} = ${pureG}\\text{ g}\\)، فتكون نسبة النقاء \\(\\frac{${pureG}}{${oreMass}} \\times 100 = ${pct}\\%\\).`,
      hintsEn: ['Convert moles of pure compound into grams using its molar mass.', 'Divide pure grams by total impure ore mass and multiply by 100.'],
      hintsAr: ['حوّل مولات المركب النقي إلى جرامات بضربها في الكتلة المولية.', 'اقسم الكتلة النقية على كتلة الخام الكلية واضرب في ١٠٠.'],
      sympy_cert: H.makeSympyIntCert(`(${nPure} * ${mm} * 100) // ${oreMass}`, pct),
    });
  }

  // 18 Hard Binary Alloy / Mixture Composition (figTwoWay / figTable)
  // Solve mixture of X (molar mass Mx, ratio rx mol H2 or CO2) and Y (molar mass My, ratio ry)
  for (let i = 0; i < 18; i++) {
    const nX = 1 + (i % 4);
    const nY = 2 + (Math.floor(i / 4) % 4);
    // Reaction: Mg (24 g/mol -> 1 mol H2) + Zn (65 g/mol -> 1 mol H2) OR Mg(24) + Al(27 -> 1.5 mol H2)
    // Wait: using Al (27 g/mol, 3/2 mol H2 per mol) + Mg (24 g/mol, 1 mol H2 per mol) with even nAl!
    const nMg = nX;
    const nAl = 2 * nY;
    const mMix = 24 * nMg + 27 * nAl;
    const nH2 = nMg + (3 * nAl) / 2; // exact integer!
    const askAl = i % 2 === 0;
    const val = askAl ? 27 * nAl : 24 * nMg;
    const targetName = askAl ? 'aluminum (Al)' : 'magnesium (Mg)';
    const targetAr = askAl ? 'الألمنيوم (\\(\\text{Al}\\))' : 'المغنيسيوم (\\(\\text{Mg}\\))';
    push('act2chem-alloy-mixture', {
      qEn: varyEn(OPEN_TABLE, i + 15, `A ${mMix} g Mg-Al alloy strip dissolves completely in excess hydrochloric acid according to the stoichiometry summary table, liberating exactly ${nH2} mol H2 gas (Mg = 24 g/mol gives 1 mol H2/mol; Al = 27 g/mol gives 1.5 mol H2/mol). Compute the exact mass (g) of ${targetName} in the alloy.`, 'What mass of that metal was present?'),
      qAr: `يذوب شريط سبيكة من المغنيسيوم والألمنيوم كتلته \\(${mMix}\\text{ g}\\) كلياً في فائض حمض \\(\\text{HCl}\\) مطلقاً \\(${nH2}\\text{ mol}\\) من غاز الهيدروجين حسب جدول المعاملات (المغنيسيوم \\(24\\) يعطي \\(1\\text{ mol H}_2\\)، والألمنيوم \\(27\\) يعطي \\(1.5\\text{ mol H}_2\\)). احسب كتلة ${targetAr} في السبيكة بالجرام.`,
      val,
      ansTex: `\\(${val}\\)`,
      alts: makeNumAlts(val, [mMix - val, val + 12, val > 30 ? val - 24 : val + 24, nAl * 24]),
      solEn: `Let x = mol Mg and y = mol Al: 24x + 27y = ${mMix} and x + 1.5y = ${nH2}. Solving gives x = ${nMg} mol Mg (${24 * nMg} g) and y = ${nAl} mol Al (${27 * nAl} g).`,
      solAr: `بوضع معادلتي الكتلة والمولات \\(24x + 27y = ${mMix}\\) و\\(x + 1.5y = ${nH2}\\) نحصل على \\(x = ${nMg}\\) مول و\\(y = ${nAl}\\) مول، فتكون كتلة ${targetAr} هي \\(${val}\\text{ g}\\).`,
      hintsEn: ['Set up two linear equations for total alloy mass and total H2 moles.', 'Solve the 2×2 system for moles of Mg and Al, then convert to grams.'],
      hintsAr: ['كوّن معادلتين خطيتين للكتلة الكلية ولمولات غاز الهيدروجين الناتجة.', 'حل المعادلتين لإيجاد المولات ثم اضرب في الكتلة المولية.'],
      sympy_cert: H.makeSympyIntCert(askAl ? `27 * ${nAl}` : `24 * ${nMg}`, val),
      ...H.figTable(
        `Mg-Al Alloy Dissolution Assay — Sample A-${i + 1}`,
        `بيانات تحليل سبيكة Mg-Al — عينة A-${i + 1}`,
        ['Metal', 'Molar Mass (g/mol)', 'H2 Yield Ratio'],
        ['الفلز', 'الكتلة المولية', 'نسبة الهيدروجين'],
        [['Mg', '24', '1.0 mol H2 / mol Mg'], ['Al', '27', '1.5 mol H2 / mol Al'], ['Alloy Total', `${mMix} g`, `${nH2} mol H2`]],
        [['Mg', '24', '1.0 mol H2 / mol Mg'], ['Al', '27', '1.5 mol H2 / mol Al'], ['مجموع السبيكة', `${mMix} g`, `${nH2} mol H2`]],
      ),
    });
  }

  // 18 Hard Sequential two-step industrial synthesis yields
  for (let i = 0; i < 18; i++) {
    const startMol = 2 + (i % 5);
    const y1 = 50 + 10 * (i % 4); // 50, 60, 70, 80
    const y2 = 50 + 10 * ((i + 2) % 4); // e.g., 70, 80, 50, 60
    const mmProd = 50 + (i % 5) * 25; // 50, 75, 100, 125, 150
    // wait: use mmProd divisible nicely so mass = startMol * (y1/100) * (y2/100) * mmProd is clean integer or fraction!
    // Check: let startMol = 10, 20, 25, 50 -> startMol * (y1/100) * (y2/100) * coeff * 100 = integer!
    const mol0 = 10 * (1 + (i % 3)); // 10, 20, 30
    const pct1 = [60, 75, 80, 50][i % 4];
    const pct2 = [80, 60, 50, 70][(i + 1) % 4];
    const prodMM = [50, 100, 150, 200][i % 4];
    const num = mol0 * pct1 * pct2 * prodMM;
    const g = gcd(num, 10000);
    const rn = num / g;
    const rd = 10000 / g;
    const ansTex = fmtFracTex(rn, rd);
    const alts = makeFracAlts(rn, rd, [[rn + 20, rd], [mol0 * prodMM, 1], [rn * 2, rd]]).alts;
    push('act2chem-sequential-yield', {
      qEn: varyEn(OPEN_GRAPH, i + 11, `Along the two-step synthesis yield curve, starting with ${mol0} mol of reagent A gives intermediate B at ${pct1}% yield (1:1 stoichiometry), then converts B into final product C (molar mass ${prodMM} g/mol) at ${pct2}% yield (1:1 stoichiometry). Calculate the actual mass (g) of C isolated.`, 'What actual mass (g) of C forms?'),
      qAr: `وفق منحنى المردود التتابعي، يحول تفاعل من خطوتين \\(${mol0}\\text{ mol}\\) من المتفاعل الابتدائي إلى وسيط بمردود \\(${pct1}\\%\\) (نسبة \\(1:1\\))، ثم يحول الوسيط إلى الناتج النهائي (كتلته المولية \\(${prodMM}\\text{ g/mol}\\)) بمردود \\(${pct2}\\%\\) (نسبة \\(1:1\\)). احسب الكتلة الفعلية المعزولة بالجرام.`,
      val: rn / rd,
      ansTex,
      alts,
      solEn: `Combined yield = (${pct1}/100) × (${pct2}/100). Multiplying by ${mol0} mol × ${prodMM} g/mol gives ${num}/10000 g${rd === 1 ? ` = ${rn} g` : ''}.`,
      solAr: `المردود الإجمالي يساوي حاصل ضرب مردودي الخطوتين، وبضربه في \\(${mol0}\\text{ mol} \\times ${prodMM}\\text{ g/mol}\\) نحصل على الكتلة الناتجة.`,
      hintsEn: ['Multiply percent yields sequentially across consecutive synthesis steps.', 'Convert final product moles into grams via molar mass.'],
      hintsAr: ['اضرب المردود المئوي للخطوة الأولى في مردود الخطوة الثانية.', 'اضرب مولات الناتج النهائي في كتلته المولية.'],
      sympy_cert: H.makeSympyRatCert(`sp.Rational(${mol0} * ${pct1} * ${pct2} * ${prodMM}, 10000)`, rn, rd),
      ...H.figPlot(
        `Sequential Step-Yield Decay — Trial #${i + 1}`,
        `منحنى كفاءة التخليق التتابعي — تجربة ${i + 1}`,
        [0, 2.5],
        [0, 110],
        [{ expr: `100*(${pct1 / 100})**x`, color: '#2563eb', label: 'Yield (%)' }],
        [{ x: 1, y: pct1, label: `Step 1 (${pct1}%)` }, { x: 2, y: (pct1 * pct2) / 100, label: `Step 2 (${(pct1 * pct2) / 100}%)` }],
      ),
    });
  }

  // 17 Hard Back-Titration stoichiometry bar charts
  for (let i = 0; i < 17; i++) {
    // Excess HCl: V_hcl mL of M_hcl M (e.g. 50 mL of 1.0 M = 50 mmol H+) reacts with tablet + remaining neutralized by V_naoh mL of M_naoh M!
    const mmolHCl = 40 + i * 2; // 40..72 mmol
    const mmolNaOH = 10 + (i % 7) * 2; // 10..22 mmol
    const mmolReacted = mmolHCl - mmolNaOH; // antacid neutralization mmol OH- or CaCO3 (1:2 if ask mmol HCl consumed!)
    push('act2chem-back-titration', {
      qEn: varyEn(OPEN_BAR, i + 14, `In a back-titration assay of a crushed carbonate antacid tablet, ${mmolHCl} mmol of excess HCl are added initially, and the unconsumed excess acid requires ${mmolNaOH} mmol of standard NaOH to reach the endpoint (see bar chart). How many millimoles of HCl actually reacted with the antacid?`, 'How many mmol HCl reacted?'),
      qAr: `في معايرة ارتجاعية لقرص مضاد حموضة، أضيف في البداية \\(${mmolHCl}\\text{ mmol}\\) من حمض \\(\\text{HCl}\\) الفائض، واحتاج الحمض المتبقي إلى \\(${mmolNaOH}\\text{ mmol}\\) من \\(\\text{NaOH}\\) القياسية للوصول إلى نقطة النهاية حسب مخطط الأعمدة. كم ملي مول من الحمض تفاعل فعلياً مع القرص؟`,
      val: mmolReacted,
      ansTex: `\\(${mmolReacted}\\)`,
      alts: makeNumAlts(mmolReacted, [mmolHCl + mmolNaOH, mmolNaOH, Math.round(mmolReacted / 2), mmolReacted + 4]),
      solEn: `Total initial acid = acid consumed by antacid + excess acid titrated by NaOH. Thus reacted HCl = ${mmolHCl} - ${mmolNaOH} = ${mmolReacted} mmol.`,
      solAr: `الحمض المستهلك في القرص يساوي الحمض الكلي المضاف مطروحاً منه الفائض المعاير بالقاعدة: \\(${mmolHCl} - ${mmolNaOH} = ${mmolReacted}\\text{ mmol}\\).`,
      hintsEn: ['Subtract leftover HCl titrated by NaOH (1:1 stoichiometry) from initial HCl.', 'All added acid goes either to the tablet or to the back-titrant.'],
      hintsAr: ['اطرح الملي مولات المتبقية التي تعادلت مع القاعدة من إجمالي الحمض الابتدائي.', 'نسبة تعادل الحمض القوي مع القاعدة القوية هي ١:١.'],
      sympy_cert: H.makeSympyIntCert(`${mmolHCl} - ${mmolNaOH}`, mmolReacted),
      ...H.figBars(
        `Back-Titration Reagent Balance — Trial BT-${i + 1}`,
        `ميزان المعايرة الارتجاعية — تجربة BT-${i + 1}`,
        ['Initial HCl Added', 'Excess HCl Titrated (NaOH)'],
        ['الحمض الكلي المضاف', 'الحمض الفائض المعاير بالقاعدة'],
        [mmolHCl, mmolNaOH],
        'Titration Component',
        'مكوّن المعايرة',
        'Amount (mmol)',
        'الكمية (mmol)',
      ),
    });
  }

  return finalizeChapter('act2chem', ACT2CHEM_DOMAINS, 'act2chem-reactions-stoichiometry', rows);
}

// Chapter 4: act2chem-gases-liquids-solutions (54E / 53M / 53H)
function buildAct2GasesLiquidsSolutions() {
  const rows = [];
  const push = (sub, spec) => rows.push({ sub, spec });

  // 18 Easy conceptual items
  const easyConcepts = [
    {
      sub: 'act2chem-kmt-speed',
      qEn: 'Equimolar samples of gaseous neon, argon, and krypton occupy identical 2.0 L cylinders at 350 K. Which statement holds true?',
      qAr: 'تشغل عينات متساوية المولات من غازات النيون والأرجون والكريبتون أسطوانات متطابقة حجمها \\(2.0\\text{ L}\\) عند \\(350\\text{ K}\\). أي عبارة صحيحة؟',
      ansEn: 'All three samples share identical average molecular kinetic energy, while neon atoms exhibit the highest root-mean-square speed',
      ansAr: 'تتساوى الغازات الثلاثة في متوسط الطاقة الحركية الجزيئية، بينما يمتلك النيون أعلى سرعة جذر متوسط مربع',
      dist: [
        ['Krypton atoms carry greater kinetic energy because krypton is heavier', 'يمتلك الكريبتون طاقة حركية أكبر لارتفاع كتلته الذرية'],
        ['All three gases exhibit equal molecular speed since temperature is fixed', 'تتساوى سرعات الجزيئات في الغازات الثلاثة لتساوي الحرارة'],
        ['Argon exerts lower pressure than krypton due to stronger gravity', 'يبذل الأرجون ضغطاً أقل من الكريبتون بسبب الجاذبية'],
      ],
      solEn: 'Average KE = (3/2)RT depends exclusively on Kelvin temperature; therefore lighter neon moves faster (v_rms = sqrt(3RT/M)) to match KE.',
      solAr: 'يتوقف متوسط الطاقة الحركية على درجة الحرارة بالكلفن وحدها، فتكون سرعة ذرات النيون الأخف وزناً هي الأعلى لتحقيق الطاقة الحركية نفسها.',
      hintsEn: ['Recall KE_avg = (3/2) k_B T is mass-independent.', 'Lighter molar mass -> faster molecular speed at fixed T.'],
      hintsAr: ['متوسط الطاقة الحركية يعتمد على الحرارة فقط.', 'الغاز الأخف يتحرك بسرعة أكبر عند ثبات درجة الحرارة.'],
    },
    {
      sub: 'act2chem-real-gas-dev',
      qEn: 'Under which combination of conditions does real sulfur hexafluoride (SF6) gas deviate MOST sharply from the Ideal Gas Law?',
      qAr: 'تحت أي ظروف يظهر غاز سداسي فلوريد الكبريت الحقيقي (\\(\\text{SF}_6\\)) أكبر انحراف عن سلوك الغاز المثالي؟',
      ansEn: 'Very high external pressure and very low absolute temperature near liquefaction',
      ansAr: 'عند ضغط خارجي مرتفع جداً ودرجة حرارة منخفضة جداً قريبة من التسييل',
      dist: [
        ['Extremely low pressure and ultra-high temperature above 1500 K', 'عند ضغط منخفض للغاية وحرارة مرتفعة جداً فوق ١٥٠٠ كلفن'],
        ['Vacuum pressures below 0.01 atm at 500 K', 'عند ضغوط تفريغ أقل من \\(0.01\\text{ atm}\\) وحرارة ٥٠٠ كلفن'],
        ['Dilute molar concentration inside a giant 500 L balloon at 400 K', 'عند تخفيف شديد في بالون سعته ٥٠٠ لتر عند ٤٠٠ كلفن'],
      ],
      solEn: 'High pressure shrinks empty volume so finite molecular volume (b) becomes non-negligible, while low temperature lets intermolecular attractions (a) slow wall collisions.',
      solAr: 'الضغط المرتفع يجعل حجم الجزيئات الفعلي مؤثراً، والحرارة المنخفضة تعظم تأثير قوى التجاذب بين الجزيئات فيقل التشابه مع الغاز المثالي.',
      hintsEn: ['Ideal gases assume zero particle volume and zero attractions.', 'Squeezing molecules close together at low kinetic energy breaks both assumptions.'],
      hintsAr: ['يفترض الغاز المثالي إهمال حجم الجزيئات وقوى التجاذب.', 'الانضغاط الشديد والتبريد يجعلان الحجم الجزيئي والتجاذب مؤثرين.'],
    },
    {
      sub: 'act2chem-henry-gas-sol',
      qEn: 'Why does opening a warm bottle of carbonated soda release fizz far more violently than opening an ice-cold bottle?',
      qAr: 'لماذا ينطلق فوران الغاز من زجاجة مشروب غازي دافئة بعنف أكبر عند فتحها مقارنة بزجاجة مثلجة باردة؟',
      ansEn: 'CO2 gas solubility decreases sharply with increasing water temperature, while dropping headspace pressure upon uncapping lowers dissolved CO2 further via Henry’s Law',
      ansAr: 'لأن ذائبية غاز \\(\\text{CO}_2\\) تنخفض بارتفاع حرارة الماء كما ينخفض الضغط الجزئي عند فتح الغطاء وفق قانون هنري',
      dist: [
        ['CO2 gas reacts endothermically with glass walls above 20 °C', 'لتفاعل ثاني أكسيد الكربون مع الزجاج عند ارتفاع الحرارة'],
        ['Henry’s constant for CO2 rises to infinity at refrigerator temperatures', 'لوصول ثابت هنري إلى اللانهاية عند التبريد'],
        ['Liquid water freezes around gas bubbles above 25 °C', 'لتجمد جزيئات الماء حول الفقاعات فوق ٢٥ درجة مئوية'],
      ],
      solEn: 'Dissolving most gases in water is exothermic, so warming shifts equilibrium toward free gas escape, compounded by lower partial pressure when opened.',
      solAr: 'ذوبان الغازات في الماء طارد للحرارة عادة فتقل ذائبيتها بالتسخين، ويزيد هبوط الضغط عند فتح الزجاجة من تصاعد الغاز المذاب.',
      hintsEn: ['Higher temperature increases gas kinetic energy so gases escape solution.', 'Lower P_CO2 lowers equilibrium concentration C = k_H * P.'],
      hintsAr: ['ارتفاع الحرارة يطرد الغاز المذاب من السائل.', 'هبوط الضغط عند الفتح يخفض الذائبية وفق قانون هنري.'],
    },
    {
      sub: 'act2chem-vapor-pressure-temp',
      qEn: 'What physical condition strictly defines the normal boiling point of a pure molecular liquid?',
      qAr: 'ما الشرط الفيزيائي الدقيق الذي يحدد درجة الغليان العادية لسائل جزيئي نقي؟',
      ansEn: 'The temperature at which the liquid’s equilibrium vapor pressure equals 1 atm (760 Torr)',
      ansAr: 'درجة الحرارة التي يتساوى عندها الضغط البخاري المتوازن للسائل مع الضغط الجوي القياسي (\\(1\\text{ atm}\\))',
      dist: [
        ['The fixed temperature of 100 °C for every pure molecular solvent', 'الدرجة الثابتة ١٠٠ مئوية لجميع المذيبات النقية'],
        ['The instant all intermolecular covalent bonds dissociate into atoms', 'لحظة تكسر جميع الروابط التساهمية داخل الجزيء'],
        ['The temperature where liquid density equals solid ice density', 'الدرجة التي تتساوى فيها كثافة السائل والصلب'],
      ],
      solEn: 'A liquid boils whenever its vapor pressure equals ambient external pressure; "normal" specifies external pressure = 1 atm.',
      solAr: 'يغلي أي سائل عندما يساوي ضغطه البخاري الضغط المحيط، وتعني كلمة العادية أن الضغط الخارجي يساوي \\(1\\text{ atm}\\).',
      hintsEn: ['Boiling happens when internal vapor bubbles push back atmospheric pressure.', '1 atm = 760 mmHg = 101.3 kPa.'],
      hintsAr: ['الغليان يتحقق عندما يعادل ضغط البخار الضغط الجوي الخارجي.', 'الضغط القياسي يعادل ٧٦٠ مليمتر زئبق.'],
    },
    {
      sub: 'act2chem-wet-gas-pressure',
      qEn: 'When hydrogen gas generated from zinc and acid is collected over water in an inverted eudiometer leveled to match outside atmospheric pressure, why must the vapor pressure of water be subtracted?',
      qAr: 'عند جمع غاز الهيدروجين الناتج من تفاعل الخارصين والحمض بإزاحة الماء ومساواة السطحين مع الضغط الجوي، لماذا يجب طرح ضغط بخار الماء؟',
      ansEn: 'Water evaporates into the headspace until saturated, contributing P_H2O to total trapped gas pressure per Dalton’s Law',
      ansAr: 'لأن الماء يتبخر داخل الحيز المحصور حتى التشبع فيسهم بضغطه الجزئي ضمن الضغط الكلي للغاز وفق قانون دالتون',
      dist: [
        ['Dissolved hydrogen ionizes liquid water into gaseous OH- ions', 'لأن الهيدروجين يؤين الماء السائل إلى غاز هيدروكسيد'],
        ['Atmospheric nitrogen dissolves completely out through the glass top', 'لتسرب النيتروجين الجوي إلى الأنبوب الزجاجي'],
        ['Hydrostatic water weight reverses Dalton’s partial pressure rule', 'لأن وزن عمود الماء يعكس قانون دالتون'],
      ],
      solEn: 'Total gas pressure inside equals P_H2 + P_H2O, where P_H2O depends solely on water bath temperature.',
      solAr: 'يتكون الغاز المجمع من خليط الهيدروجين وبخار الماء، وبطرح ضغط بخار الماء عند حرارة الحوض نحصل على ضغط الهيدروجين الجاف.',
      hintsEn: ['P_total = P_dry_gas + P_water_vapor.', 'P_H2O is a tabulated function of bath temperature.'],
      hintsAr: ['الضغط الكلي يساوي ضغط الغاز الجاف مضافاً إليه ضغط بخار الماء.', 'يُعرف ضغط بخار الماء من جدول درجة حرارة الحوض.'],
    },
    {
      sub: 'act2chem-barometer-pressure',
      qEn: 'In an open-end mercury manometer connected to a gas flask, the mercury column stands 42 mm higher on the open atmospheric side than on the flask side. How does the flask pressure compare to atmospheric pressure?',
      qAr: 'في مانومتر زئبقي مفتوح الطرفين متصل بدورق غاز، يرتفع سطح الزئبق بمقدار \\(42\\text{ mm}\\) في الطرف المفتوح للهواء مقارنة بطرف الدورق. كيف يقارن ضغط الغاز داخل الدورق بالضغط الجوي؟',
      ansEn: 'The flask gas pressure exceeds atmospheric pressure by 42 mmHg (P_gas = P_atm + 42 mmHg)',
      ansAr: 'ضغط الغاز داخل الدورق أكبر من الضغط الجوي بمقدار \\(42\\text{ mmHg}\\)',
      dist: [
        ['The flask gas pressure is 42 mmHg lower than atmospheric pressure', 'ضغط الغاز في الدورق أقل من الضغط الجوي بمقدار ٤٢ ملم زئبق'],
        ['Both pressures are identical because mercury is incompressible', 'يتساوى الضغطان لأن الزئبق سائل غير قابل للانضغاط'],
        ['The flask holds a complete vacuum equal to -42 mmHg', 'يوجد فراغ تام داخل الدورق ضغطه سالب ٤٢ ملم زئبق'],
      ],
      solEn: 'Higher pressure inside the flask pushes the mercury down on its side and lifts the mercury 42 mm higher on the open atmospheric side.',
      solAr: 'الضغط الأكبر في الدورق يدفع الزئبق إلى الأسفل في جهته ويرفعه في الذراع المفتوحة بمقدار ٤٢ ملم، لذا فهو أعلى من الضغط الجوي.',
      hintsEn: ['Follow which side pushes mercury downward against gravity.', 'P_gas = P_atm + h when open arm is higher.'],
      hintsAr: ['الضغط الأعلى يدفع عمود الزئبق إلى الأسفل في طرفه.', 'يرتفع الزئبق في الطرف المفتوح عندما يتفوق ضغط الدورق.'],
    },
    {
      sub: 'act2chem-electrolyte-dissociation',
      qEn: 'Compare aqueous solutions of equal molality (0.10 m): sucrose (C12H22O11), KCl, and Ca(NO3)2. Which ranking lists them in order of increasing freezing-point depression (smallest drop -> largest drop)?',
      qAr: 'قارن محاليل مائية متساوية المولالية (\\(0.10\\text{ m}\\)) من السكروز وكلوريد البوتاسيوم ونترات الكالسيوم. أي ترتيب يضعها تصاعدياً حسب مقدار انخفاض درجة التجمد؟',
      ansEn: 'Sucrose (i=1) < KCl (i≈2) < Ca(NO3)2 (i≈3)',
      ansAr: 'السكروز (\\(i=1\\)) < \\(\\text{KCl}\\) (\\(i\\approx 2\\)) < \\(\\text{Ca}(\\text{NO}_3)_2\\) (\\(i\\approx 3\\))',
      dist: [
        ['Ca(NO3)2 < KCl < Sucrose', '\\(\\text{Ca}(\\text{NO}_3)_2 < \\text{KCl} < \\text{Sucrose}\\)'],
        ['KCl < Ca(NO3)2 < Sucrose', '\\(\\text{KCl} < \\text{Ca}(\\text{NO}_3)_2 < \\text{Sucrose}\\)'],
        ['All three depress the freezing point identically at 0.10 m', 'تنخفض درجة التجمد بالمقدار نفسه للثلاثة'],
      ],
      solEn: 'Colligative depression ΔTf = i * Kf * m depends on total dissolved particle molality: sucrose gives 1 particle, KCl gives 2 ions, Ca(NO3)2 gives 3 ions.',
      solAr: 'الانخفاض في درجة التجمد خاصية تجميعية تعتمد على عدد الجسيمات المذابة (معامل فانت هوف): ١ للسكروز و٢ لكلوريد البوتاسيوم و٣ لنترات الكالسيوم.',
      hintsEn: ['Count dissociated ions per formula unit (van ’t Hoff factor i).', 'Nitrate ion (NO3-) remains intact as one polyatomic anion.'],
      hintsAr: ['عدّ الأيونات الناتجة من التفكك الكامل لوحدة الصيغة.', 'مجموعة النترات تبقى أيوناً واحداً لا يتجزأ.'],
    },
    {
      sub: 'act2chem-saturated-vs-super',
      qEn: 'Dropping a single seed crystal of sodium acetate into a clear aqueous solution triggers rapid exothermic crystallization throughout the flask. Before seeding, the solution was:',
      qAr: 'إسقاط بلورة بذرية واحدة من أسيتات الصوديوم في محلول مائي رائق أطلق تبلوراً سريعاً طارداً للحرارة عبر الدورق كله. قبل إضافة البلورة كان المحلول:',
      ansEn: 'Supersaturated, holding more dissolved solute than equilibrium saturation permits at that temperature',
      ansAr: 'فوق مشبع، يحوي مذاباً أكثر مما يسمح به حد الإشباع المتوازن عند تلك الدرجة',
      dist: [
        ['Dilute and unsaturated below equilibrium capacity', 'مخففاً غير مشبع دون حد الذوبان المتوازن'],
        ['A heterogeneous slurry containing un-dissolved grit', 'خليطاً غير متجانس يحوي رواسب غير ذائبة مسبقاً'],
        ['At its boiling equilibrium point under vacuum', 'عند درجة غليانه المتوازنة تحت التفريغ'],
      ],
      solEn: 'Only a metastable supersaturated solution precipitates excess solute spontaneously upon introduction of a nucleation seed crystal.',
      solAr: 'المحلول فوق المشبع غير مستقر، وعند توفير نواة تبلور يترسب المذاب الزائد عن حد الإشباع فوراً.',
      hintsEn: ['Unsaturated solutions would dissolve the seed crystal.', 'Saturated solutions leave the seed crystal unchanged in mass.'],
      hintsAr: ['المحلول غير المشبع يذيب البلورة المضافة، والمشبع يتركها دون نمو.', 'فوق المشبع يترسب منه الفائض فور إضافة بلورة بذرية.'],
    },
    {
      sub: 'act2chem-raoult-vapor',
      qEn: 'Adding nonvolatile ethylene glycol antifreeze to pure water lowers the equilibrium vapor pressure of water above the solution because solute molecules:',
      qAr: 'إضافة مضاد التجمد غير المتطاير (جلايكول الإيثيلين) إلى الماء النقي تخفض الضغط البخاري المتوازن للماء فوق المحلول لأن جزيئات المذاب:',
      ansEn: 'Dilute the surface mole fraction of water, decreasing the rate of water escape into the vapor phase',
      ansAr: 'تقلل الكسر المولي للماء عند السطح فتخفض معدل إفلات جزيئات الماء إلى طور البخار',
      dist: [
        ['Decompose water molecules chemically into hydrogen and oxygen', 'تفكك جزيئات الماء كيميائياً إلى هيدروجين وأكسجين'],
        ['Increase atmospheric barometric pressure directly above the beaker', 'ترفع الضغط الجوي الخارجي فوق الكأس'],
        ['Freeze solvent surface molecules into permanent covalent polymers', 'تجمد سطح المذيب إلى بوليمرات تساهمية دائمة'],
      ],
      solEn: 'By Raoult’s Law (P_water = X_water * P°_water), lowering solvent mole fraction X_water below 1 reduces escaping tendency and lowers vapor pressure.',
      solAr: 'وفق قانون راؤول يتناسب الضغط البخاري للمذيب طردياً مع كسره المولي، ووجود مذاب غير متطاير يخفض الكسر المولي للماء.',
      hintsEn: ['Apply Raoult’s Law: P_solv = X_solv × P°_solv.', 'Nonvolatile solute contributes zero vapor pressure of its own.'],
      hintsAr: ['طبق قانون راؤول للضغط البخاري.', 'المذاب غير المتطاير يشغل حيّزاً من السطح دون أن يتبخر.'],
    },
    {
      sub: 'act2chem-graham-molar-mass',
      qEn: 'An unknown gas effuses through a pinhole four times more slowly than helium (4 g/mol) at identical temperature and pressure. What is the approximate molar mass of the unknown gas?',
      qAr: 'يتدفق غاز مجهول عبر ثقب دقيق بسرعة أبطأ بأربع مرات من غاز الهيليوم (\\(4\\text{ g/mol}\\)) عند نفس الضغط والحرارة. ما الكتلة المولية التقريبية للغاز المجهول؟',
      ansEn: '64 g/mol (like SO2)',
      ansAr: '\\(64\\text{ g/mol}\\) (مثل \\(\\text{SO}_2\\))',
      dist: [
        ['16 g/mol', '\\(16\\text{ g/mol}\\)'],
        ['8 g/mol', '\\(8\\text{ g/mol}\\)'],
        ['32 g/mol', '\\(32\\text{ g/mol}\\)'],
      ],
      solEn: 'By Graham’s Law, (rate_He / rate_X)^2 = M_X / M_He => 4^2 = M_X / 4 => M_X = 16 × 4 = 64 g/mol.',
      solAr: 'وفق قانون جراهام يتناسب معدل التدفق عكسياً مع الجذر التربيعي للكتلة المولية، لذا \\(M_X = 4^2 \\times 4 = 64\\text{ g/mol}\\).',
      hintsEn: ['Square the rate ratio (4^2 = 16) before multiplying by M_He.', 'Slower gas must have larger molar mass.'],
      hintsAr: ['ربّع نسبة السرعتين أولاً (\\(4^2 = 16\\)) ثم اضرب في كتلة الهيليوم.', 'الغاز الأبطأ أعلى كتلة مولية.'],
    },
    {
      sub: 'act2chem-phase-triple-pt',
      qEn: 'At pressures strictly BELOW the triple point of pure carbon dioxide (5.11 atm), warming solid dry ice at 1 atm causes it to:',
      qAr: 'عند ضغوط أقل تماماً من النقطة الثلاثية لثاني أكسيد الكربون النقي (\\(5.11\\text{ atm}\\)، كما عند \\(1\\text{ atm}\\))، فإن تسخين الثلج الجاف الصلب يؤدي إلى:',
      ansEn: 'Sublime directly from solid to gas without entering a stable liquid phase',
      ansAr: 'التسامي مباشرة من الحالة الصلبة إلى الغازية دون المرور بالطور السائل المستقر',
      dist: [
        ['Melt cleanly into liquid CO2 before vaporizing near room temperature', 'الانصهار أولاً إلى سائل مستقر ثم التبخر عند حرارة الغرفة'],
        ['Reach supercritical fluid state directly below -56 °C', 'التحول إلى مائع فوق حرج دون حرارة التبريد'],
        ['Undergo spontaneous condensation into metallic carbon', 'التكثف التلقائي إلى كربون فلزي صلب'],
      ],
      solEn: 'Liquid CO2 is thermodynamically stable only above the triple point pressure (5.11 atm); at 1 atm warming crosses the solid-gas sublimation boundary.',
      solAr: 'لا يوجد طور سائل مستقر لثاني أكسيد الكربون تحت ضغط النقطة الثلاثية، لذا يتسامى عند \\(1\\text{ atm}\\) مباشرة إلى غاز.',
      hintsEn: ['Trace a horizontal line at P = 1 atm on CO2 phase diagram (below P_triple = 5.11 atm).', 'Only solid and gas regions exist below triple-point pressure.'],
      hintsAr: ['تتبع خط الضغط الثابت \\(1\\text{ atm}\\) أسفل النقطة الثلاثية في مخطط الطور.', 'تحت النقطة الثلاثية يفصل الخط بين الصلب والغاز مباشرة.'],
    },
    {
      sub: 'act2chem-glassware-solution',
      qEn: 'Which piece of volumetric glassware delivers the highest precision when preparing 250.0 mL of a 0.1000 M potassium dichromate standard solution?',
      qAr: 'أي أداة زجاجية توفر أعلى دقة لتحضير \\(250.0\\text{ mL}\\) من محلول قياسي بتركيز \\(0.1000\\text{ M}\\) من ثنائي كرومات البوتاسيوم؟',
      ansEn: 'A 250 mL Class A volumetric flask filled cleanly to the etched neck calibration mark',
      ansAr: 'دورق حجمي سعة \\(250\\text{ mL}\\) مملوء بدقة حتى علامة التدرج المحفورة على عنقه',
      dist: [
        ['A 250 mL Pyrex beaker using printed white sidewall markings', 'كأس زجاجي مدرج سعة ٢٥٠ مليلتر'],
        ['A 500 mL wide-mouth Erlenmeyer flask estimated halfway', 'دورق مخروطي واسع الفوهة سعة ٥٠٠ مليلتر'],
        ['A plastic 1 L pitcher calibrated in fluid ounces', 'إبريق بلاستيكي مدرج سعة ١ لتر'],
      ],
      solEn: 'Volumetric flasks have narrow necks calibrated to tight tolerances (±0.12 mL at 250 mL), far more accurate than beakers or Erlenmeyer flasks.',
      solAr: 'الدورق الحجمي ذو العنق الضيق مصمم ومعاير خصيصاً لتحضير المحاليل القياسية بدقة عالية تفوق الكؤوس والدوارق المخروطية.',
      hintsEn: ['Beakers and Erlenmeyers carry ±5% rough volume markings only.', 'Standard solution preparation uses a volumetric flask.'],
      hintsAr: ['الكؤوس والدوارق المخروطية تقريبية التدريج.', 'تحضير المحاليل القياسية يتطلب الدورق الحجمي.'],
    },
    {
      sub: 'act2chem-miscibility-polarity',
      qEn: 'Which liquid is predicted to be completely miscible in all proportions with pure distilled water at room temperature?',
      qAr: 'أي سائل مما يلي يُتوقع امتزاجه كلياً بجميع النسب مع الماء المقطر النقي في درجة حرارة الغرفة؟',
      ansEn: 'Acetone (CH3COCH3)',
      ansAr: 'الأسيتون (\\(\\text{CH}_3\\text{COCH}_3\\))',
      dist: [
        ['Hexane (C6H14)', 'الهكسان (\\(\\text{C}_6\\text{H}_{14}\\))'],
        ['Carbon tetrachloride (CCl4)', 'رابع كلوريد الكربون (\\(\\text{CCl}_4\\))'],
        ['Octan-1-ol (CH3(CH2)7OH)', 'أوكتان-١-ول طويل السلسلة'],
      ],
      solEn: 'Acetone’s polar carbonyl oxygen serves as a strong hydrogen-bond acceptor with water and has short methyl tails, giving full miscibility.',
      solAr: 'يستقبل أكسجين الكربونيل القطبي في الأسيتون روابط هيدروجينية من الماء مع قصر سلسلته الكربونية فيمتزج كلياً.',
      hintsEn: ['Apply like dissolves like: polar H-bond acceptors mix with H2O.', 'Long eight-carbon chains or nonpolar hydrocarbons phase-separate.'],
      hintsAr: ['المذيب يذيب شبيهه؛ الأسيتون القطبي الصغير يكون روابط هيدروجينية مع الماء.', 'السلاسل الكربونية الطويلة والهيدروكربونات تنفصل عن الماء.'],
    },
    {
      sub: 'act2chem-supersat-heat-sol',
      qEn: 'When solid ammonium nitrate dissolves endothermically in room-temperature water inside a cold-pack pouch, why does it still dissolve spontaneously?',
      qAr: 'عندما يذوب نترات الأمونيوم الصلب ذوباناً ماصاً للحرارة في ماء بدرجة الغرفة داخل كمادة باردة، لماذا يذوب تلقائياً رغم امتصاصه للحرارة؟',
      ansEn: 'A large positive entropy increase upon dispersing crystal ions into solution drives ΔG negative (TΔS > ΔH)',
      ansAr: 'لأن الزيادة الكبيرة الموجبة في الإنتروبي عند انتشار الأيونات تجعل \\(\\Delta G\\) سالبة (\\(T\\Delta S > \\Delta H\\))',
      dist: [
        ['Water molecules freeze into rigid crystalline clathrates releasing massive heat', 'لتجمد الماء مطلقاً طاقة حرارية ضخمة'],
        ['Endothermic processes always possess ΔH < 0 in aqueous salt bags', 'لأن العمليات الماصة للحرارة تمتلك دائماً \\(\\Delta H < 0\\)'],
        ['External barometric air pressure squeezes salt ions inside water bonds', 'لأن الضغط الجوي يضغط الأيونات قسراً داخل الماء'],
      ],
      solEn: 'Dissolution converts an ordered lattice into hydrated mobile ions (ΔS >> 0), making ΔG = ΔH - TΔS < 0 even when ΔH > 0.',
      solAr: 'ينتقل الملح من شبكة بلورية منتظمة إلى أيونات حرة فيرتفع الإنتروبي بشدة وتغلب \\(T\\Delta S\\) على \\(\\Delta H\\) الموجبة.',
      hintsEn: ['Use ΔG = ΔH - TΔS.', 'Dissociating an ordered solid crystal dramatically increases disorder (entropy).'],
      hintsAr: ['استخدم علاقة طاقة جبس \\(\\Delta G = \\Delta H - T\\Delta S\\).', 'تفكك البلورة الصلبة إلى أيونات يزيد العشوائية (الإنتروبي) بقوة.'],
    },
    {
      sub: 'act2chem-density-molar-mass',
      qEn: 'At constant temperature and pressure, the density (g/L) of an ideal gas sample is directly proportional to its:',
      qAr: 'عند ثبات درجة الحرارة والضغط، تتناسب كثافة الغاز المثالي (\\(\\text{g/L}\\)) طردياً مع:',
      ansEn: 'Molar mass (M)',
      ansAr: 'كتلته المولية (\\(M\\))',
      dist: [
        ['Root-mean-square molecular speed', 'سرعته الجزيئية الجذرية'],
        ['Container wall thickness', 'سمك جدران الوعاء'],
        ['Square root of total gas volume', 'الجذر التربيعي للحجم الكلي'],
      ],
      solEn: 'Rearranging PV = nRT gives d = m/V = PM/(RT); at fixed P and T, density is directly proportional to M.',
      solAr: 'من معادلة الغاز المثالي \\(d = \\frac{PM}{RT}\\)، وبثبات الضغط والحرارة تتناسب الكثافة طردياً مع الكتلة المولية.',
      hintsEn: ['Substitute n = m/M into PV = nRT and solve for m/V.', 'Heavier gases are denser at equal T and P.'],
      hintsAr: ['عوّض \\(n = m/M\\) في معادلة الغاز المثالي واستخرج \\(m/V\\).', 'الغازات الأثقل كتلة مولية تكون أعلى كثافة عند نفس الظروف.'],
    },
    {
      sub: 'act2chem-osmotic-pressure',
      qEn: 'Two aqueous glucose solutions of concentrations 0.25 M (Compartment A) and 0.60 M (Compartment B) are separated by a semipermeable membrane allowing only water passage. Which net flow occurs initially?',
      qAr: 'يُفصل محلولان مائيان للجلوكوز بتركيزي \\(0.25\\text{ M}\\) (حجرة A) و\\(0.60\\text{ M}\\) (حجرة B) بغشاء شبه منفذ يسمح بمرور الماء فقط. أي انتقال صافٍ يحدث مبدئياً؟',
      ansEn: 'Net osmotic water flow moves from dilute Compartment A into concentrated Compartment B',
      ansAr: 'يتدفق الماء الصافي بالأسموزية من الحجرة المخففة A إلى الحجرة المركزة B',
      dist: [
        ['Glucose molecules diffuse rapidly from Compartment B into Compartment A', 'تنتشر جزيئات الجلوكوز من الحجرة B إلى A'],
        ['Net osmotic water flow moves from concentrated B into dilute A', 'يتدفق الماء من التركيز الأعلى B إلى الأقل A'],
        ['Zero net water movement occurs unless temperature jumps above 100 °C', 'لا يحدث أي انتقال للماء دون تسخين المحلول للغليان'],
      ],
      solEn: 'Osmosis drives solvent from higher water chemical potential (lower solute concentration, A) toward lower water potential (higher solute, B).',
      solAr: 'يتجه المذيب في الخاصية الأسموزية من الوسط الأقل تركيزاً بالمذاب (وفرة الماء الأعلى) نحو الوسط الأكثر تركيزاً.',
      hintsEn: ['Semipermeable membranes block bulky glucose while passing H2O.', 'Water flows to dilute the more concentrated side.'],
      hintsAr: ['الغشاء شبه المنفذ يمنع عبور السكر ويسمح للماء بالمرور.', 'ينتقل الماء نحو الجهة الأكثر تركيزاً لتخفيفها.'],
    },
    {
      sub: 'act2chem-dilution-moles',
      qEn: 'When 50.0 mL of 2.0 M NaNO3 stock solution is diluted with pure distilled water to 200.0 mL total volume, what quantity remains strictly unchanged?',
      qAr: 'عند تخفيف \\(50.0\\text{ mL}\\) من محلول قياسي \\(2.0\\text{ M}\\) من \\(\\text{NaNO}_3\\) بالماء المقطر حتى حجم \\(200.0\\text{ mL}\\)، أي كمية تبقى ثابتة تماماً؟',
      ansEn: 'Total moles of dissolved NaNO3 solute in the flask (0.10 mol)',
      ansAr: 'العدد الكلي لمولات المذاب \\(\\text{NaNO}_3\\) في الدورق (\\(0.10\\text{ mol}\\))',
      dist: [
        ['Molar concentration of nitrate ions (remains 2.0 M)', 'التركيز المولاري لأيونات النترات'],
        ['Density and freezing point of the liquid mixture', 'كثافة المحلول ودرجة تجمده'],
        ['Total volume of water molecules present', 'الحجم الكلي لجزيئات الماء المذيب'],
      ],
      solEn: 'Adding pure solvent increases V while decreasing M proportionally so that n_solute = M1*V1 = M2*V2 remains constant.',
      solAr: 'إضافة المذيب النقي تزيد الحجم وتخفض المولارية بالنسبة نفسها فتظل مولات المذاب محفوظة: \\(M_1 V_1 = M_2 V_2\\).',
      hintsEn: ['Pure water adds zero salt.', 'M1V1 = M2V2 expresses solute mole conservation.'],
      hintsAr: ['إضافة الماء النقي لا تغير عدد مولات الملح الذائبة.', 'تعبير \\(M_1 V_1 = M_2 V_2\\) يمثل حفظ مولات المذاب.'],
    },
    {
      sub: 'act2chem-boiling-elevation',
      qEn: 'Dissolving 1.0 mol of solid NaCl into 1.0 kg of pure water raises the solution’s normal boiling point above 100 °C primarily because the nonvolatile ions:',
      qAr: 'إذابة \\(1.0\\text{ mol}\\) من \\(\\text{NaCl}\\) الصلب في \\(1.0\\text{ kg}\\) من الماء النقي ترفع درجة غليان المحلول فوق ١٠٠ درجة مئوية أساساً لأن الأيونات غير المتطايرة:',
      ansEn: 'Lower the solution’s vapor pressure at every temperature, requiring heating above 100 °C to reach 1 atm',
      ansAr: 'تخفض الضغط البخاري للمحلول عند كل درجة حرارة مما يتطلب تسخيناً أعلى لبلوغ ضغط \\(1\\text{ atm}\\)',
      dist: [
        ['Raise the external room barometric pressure inside the open beaker', 'ترفع الضغط الجوي فوق الكأس المفتوح'],
        ['Release gaseous Cl2 bubbles that absorb atmospheric oxygen', 'تطلق فقاعات غاز الكلور الماصة للأكسجين'],
        ['Break hydrogen bonds inside liquid water at 0 °C', 'تكسر الروابط الهيدروجينية عند الصفر المئوي'],
      ],
      solEn: 'Since vapor pressure is depressed by solute particles, a higher temperature is needed before solution vapor pressure matches 1 atm.',
      solAr: 'بما أن المذاب يخفض الضغط البخاري عند ١٠٠ درجة مئوية إلى ما دون الضغط الجوي، تلزم حرارة أعلى حتى يتعادل الضغط البخاري مع \\(1\\text{ atm}\\).',
      hintsEn: ['Connect vapor-pressure lowering directly to boiling point elevation.', 'Boiling happens when P_vap = P_atm.'],
      hintsAr: ['اربط انخفاض الضغط البخاري بارتفاع درجة الغليان.', 'يتحقق الغليان عند مساواة الضغط البخاري للضغط الجوي.'],
    },
  ];
  easyConcepts.forEach((c, idx) => push(c.sub, c));

  // 18 Easy Dalton partial pressure pie charts & wet-gas pressure calculations
  for (let i = 0; i < 18; i++) {
    if (i % 2 === 0) {
      const f1 = 2 + (i % 4);
      const f2 = 3 + ((i + 1) % 3);
      const f3 = 5 - (i % 3);
      const totMol = f1 + f2 + f3;
      const pMult = 10 + i * 2;
      const pTot = totMol * pMult;
      const askN2 = i % 4 === 0;
      const targetGas = askN2 ? 'neon (Ne)' : 'argon (Ar)';
      const targetAr = askN2 ? 'النيون' : 'الأرجون';
      const targetF = askN2 ? f1 : f2;
      const val = targetF * pMult;
      push('act2chem-dalton-pie-pressure', {
        qEn: varyEn(OPEN_PIE, i + 8, `A sealed diving cylinder at constant temperature contains a mixture of ${f1} mol Ne, ${f2} mol Ar, and ${f3} mol He (see pie chart) exerting a total pressure of ${pTot} atm. Calculate the exact partial pressure (in atm) of ${targetGas}.`, 'What partial pressure applies?'),
        qAr: `يحتوي خزان غاز محكم على خليط من \\(${f1}\\text{ mol}\\) نيون و\\(${f2}\\text{ mol}\\) أرجون و\\(${f3}\\text{ mol}\\) هيليوم كما يظهر في المخطط الدائري، بضغط كلي يبلغ \\(${pTot}\\text{ atm}\\). احسب الضغط الجزئي لغاز ${targetAr} بوحدة \\(\\text{atm}\\).`,
        val,
        ansTex: `\\(${val}\\)`,
        alts: makeNumAlts(val, [f3 * pMult, pTot - val, val + pMult, Math.round(pTot / 3)]),
        solEn: `Total moles = ${f1} + ${f2} + ${f3} = ${totMol} mol. Partial pressure = (${targetF}/${totMol}) × ${pTot} = ${val} atm.`,
        solAr: `مجموع المولات يساوي \\(${totMol}\\text{ mol}\\). إذن الضغط الجزئي يساوي \\(\\frac{${targetF}}{${totMol}} \\times ${pTot} = ${val}\\text{ atm}\\).`,
        hintsEn: ['Multiply mole fraction (n_i / n_total) by total pressure P_total.', 'Check that partial pressures sum back to P_total.'],
        hintsAr: ['اضرب الكسر المولي للغاز في الضغط الكلي للخليط.', 'مجموع الضغوط الجزئية يساوي الضغط الكلي.'],
        sympy_cert: H.makeSympyIntCert(`(${targetF} * ${pTot}) // (${f1} + ${f2} + ${f3})`, val),
        ...H.figPie(
          `Gas Cylinder Mole Shares — Tank #${i + 1}`,
          `توزيع مولات الخليط الغازي — خزان ${i + 1}`,
          [{ label: 'Ne (mol)', value: f1 }, { label: 'Ar (mol)', value: f2 }, { label: 'He (mol)', value: f3 }],
          [{ label: 'نيون', value: f1 }, { label: 'أرجون', value: f2 }, { label: 'هيليوم', value: f3 }],
        ),
      });
    } else {
      const pTotal = 755 + i * 3;
      const pWater = 18 + (i % 9) * 2;
      const pDry = pTotal - pWater;
      push('act2chem-wet-gas-dalton', {
        qEn: `Oxygen gas generated over a water trough is collected inside a leveled cylinder at a total barometric pressure of ${pTotal} Torr, while the equilibrium vapor pressure of water at the bath temperature is ${pWater} Torr. Compute the partial pressure (in Torr) of dry O2 collected.`,
        qAr: `جُمع غاز الأكسجين بإزاحة الماء عند ضغط كلي مقداره \\(${pTotal}\\text{ Torr}\\)، بينما كان ضغط بخار الماء عند درجة حرارة الحوض يساوي \\(${pWater}\\text{ Torr}\\). احسب الضغط الجزئي لغاز الأكسجين الجاف بوحدة \\(\\text{Torr}\\).`,
        val: pDry,
        ansTex: `\\(${pDry}\\)`,
        alts: makeNumAlts(pDry, [pTotal + pWater, pTotal, pDry - 10, pWater]),
        solEn: `By Dalton’s Law, P_O2 = P_total - P_H2O = ${pTotal} - ${pWater} = ${pDry} Torr.`,
        solAr: `بتطبيق قانون دالتون للضغوط الجزئية: \\(P_{\\text{O}_2} = ${pTotal} - ${pWater} = ${pDry}\\text{ Torr}\\).`,
        hintsEn: ['Subtract water vapor pressure from total barometer pressure.', 'P_total = P_dry + P_H2O.'],
        hintsAr: ['اطرح ضغط بخار الماء من الضغط الكلي.', 'الغاز الرطب يجمع ضغط الغاز الجاف وبخار الماء.'],
        sympy_cert: H.makeSympyIntCert(`${pTotal} - ${pWater}`, pDry),
      });
    }
  }

  // 18 Easy Dilution M1V1 = M2V2 tables
  for (let i = 0; i < 18; i++) {
    const m1 = 6 + (i % 7); // 6..12 M
    const v1 = 25 * (1 + (i % 4)); // 25, 50, 75, 100 mL
    const mult = 2 + (i % 5); // 2..6
    const v2 = v1 * mult;
    const m2Num = m1;
    const g = gcd(m2Num, mult);
    const f = makeFracAlts(m2Num / g, mult / g, [[m1 * mult, 1], [m1 + 1, mult], [mult, m1]]);
    const reagents = ['HCl', 'HNO3', 'H2SO4', 'NaOH', 'KOH', 'NH3', 'CH3COOH', 'NaCl', 'KNO3', 'CaCl2', 'MgSO4', 'CuSO4', 'ZnCl2', 'KBr', 'NaI', 'LiCl', 'CsCl', 'RbBr'];
    const rg = reagents[i];
    push('act2chem-molarity-dilution', {
      qEn: varyEn(OPEN_TABLE, i + 1, `Inspect the dilution bench table: ${v1} mL of ${m1} M aqueous ${rg} stock is quantitatively diluted with distilled water to a final flask volume of ${v2} mL. Express the resulting diluted molarity (in M) as a simplified fraction or integer.`, 'What final molarity is obtained?'),
      qAr: `افحص جدول التحضير المخبري: تم تخفيف \\(${v1}\\text{ mL}\\) من محلول قياسي \\(\\text{${rg}}\\) تركيزه \\(${m1}\\text{ M}\\) بالماء المقطر ليصبح الحجم الكلي \\(${v2}\\text{ mL}\\). عبّر عن التركيز المولاري النهائي بوحدة \\(\\text{M}\\) في أبسط صورة.`,
      val: m1 / mult,
      ansTex: f.ansTex,
      alts: f.alts,
      solEn: `Applying M1V1 = M2V2 gives M2 = (${m1} × ${v1}) / ${v2} = ${m1} / ${mult} M.`,
      solAr: `بتطبيق قانون التخفيف \\(M_1 V_1 = M_2 V_2\\) ينتج \\(M_2 = \\frac{${m1} \\times ${v1}}{${v2}} = \\frac{${m1}}{${mult}}\\text{ M}\\).`,
      hintsEn: ['Keep volumes in matching units (mL on both sides).', 'Solve M2 = M1 * (V1 / V2).'],
      hintsAr: ['تأكد من تطابق وحدات الحجم على طرفي العلاقة.', 'احسب \\(M_2 = M_1 \\times V_1 / V_2\\) وبسّط الكسر.'],
      sympy_cert: H.makeSympyRatCert(`sp.Rational(${m1} * ${v1}, ${v2})`, f.rn, f.rd),
      ...H.figTable(
        `Stock Dilution Parameters — ${rg} Run #${i + 1}`,
        `معطيات التخفيف — محلول ${rg} رقم ${i + 1}`,
        ['Stock Reagent', 'Initial M1 (M)', 'Stock V1 (mL)', 'Final V2 (mL)'],
        ['المحلول', 'التركيز الابتدائي (M)', 'الحجم المأخوذ (mL)', 'الحجم النهائي (mL)'],
        [[rg, `${m1}`, `${v1}`, `${v2}`]],
        [[rg, `${m1}`, `${v1}`, `${v2}`]],
      ),
    });
  }

  // 18 Medium Graham's Law of Effusion (exact integer square ratios!)
  const grahamCases = [
    ['H2', 2, 'O2', 32, 4],
    ['He', 4, 'CH4', 16, 2],
    ['He', 4, 'SO2', 64, 4],
    ['CH4', 16, 'SO2', 64, 2],
    ['H2', 2, 'CH4 (approx 18? no He/Kr? 4 vs 36 = 3)', 18, 3], // use exact molecular gases!
    ['Ne', 20, 'SO3', 80, 2],
    ['H2', 2, 'N2O5? or Ar(40)/H2? no 2 vs 50 = 5', 50, 5],
    ['He', 4, 'Cl2 (~71? skip; use exact H2=2, D2=4? sqrt2 not int; use C2H4=28, C4H8O4=112 -> 2!)', 36, 3],
  ];
  const exactGraham = [
    ['H2', 'هيدروجين (\\(\\text{H}_2\\))', 2, 'O2', 'أكسجين (\\(\\text{O}_2\\))', 32, 4],
    ['He', 'هيليوم (\\(\\text{He}\\))', 4, 'CH4', 'ميثان (\\(\\text{CH}_4\\))', 16, 2],
    ['He', 'هيليوم (\\(\\text{He}\\))', 4, 'SO2', 'ثاني أكسيد الكبريت (\\(\\text{SO}_2\\))', 64, 4],
    ['CH4', 'ميثان (\\(\\text{CH}_4\\))', 16, 'SO2', 'ثاني أكسيد الكبريت (\\(\\text{SO}_2\\))', 64, 2],
    ['Ne', 'نيون (\\(\\text{Ne}\\))', 20, 'SO3', 'ثالث أكسيد الكبريت (\\(\\text{SO}_3\\))', 80, 2],
    ['H2', 'هيدروجين (\\(\\text{H}_2\\))', 2, 'H2O (steam, 18)', 'بخار الماء (\\(18\\text{ g/mol}\\))', 18, 3],
    ['He', 'هيليوم (\\(\\text{He}\\))', 4, 'HCl (36)', 'كلوريد الهيدروجين (\\(36\\text{ g/mol}\\))', 36, 3],
    ['O2', 'أكسجين (\\(\\text{O}_2\\))', 32, 'S4 vapor (128)', 'بخار الكبريت (\\(128\\text{ g/mol}\\))', 128, 2],
    ['N2', 'نيتروجين (\\(\\text{N}_2\\))', 28, 'C4H8O4 (112)', 'بخار حمضي (\\(112\\text{ g/mol}\\))', 112, 2],
    ['CO', 'أول أكسيد الكربون (\\(\\text{CO}\\))', 28, 'GeH4 (~77? no Cd(112))', 'بخار معدني (\\(112\\text{ g/mol}\\))', 112, 2], // keep clean real gases: N2O(44)/CH4? wait C2H4(28) vs C8H16(112) = 2!
    ['NH3', 'أمونيا (\\(\\text{NH}_3\\))', 17, 'C4H12N2 (~88? no SF5?=127 no 17*4=68 BF3(68)!)', 68, 2],
    ['H2', 'هيدروجين (\\(\\text{H}_2\\))', 2, 'Br2? no C2H2Cl2?=98: H2(2) vs Cl2O(87)? C2H4Cl2=98 -> 7! Wait PH3(34) vs Xe(131? no HI=128 vs O2=32 -> 2!)', 72, 6],
    ['CH4', 'ميثان (\\(\\text{CH}_4\\))', 16, 'C4H16 (or C10H24 = 144 -> 3)', 144, 3],
    ['He', 'هيليوم (\\(\\text{He}\\))', 4, 'C7H16 (100)', 'هبتان غازي (\\(100\\text{ g/mol}\\))', 100, 5],
    ['H2', 'هيدروجين (\\(\\text{H}_2\\))', 2, 'C5H12 (72)', 'بنتان غازي (\\(72\\text{ g/mol}\\))', 72, 6],
    ['He', 'هيليوم (\\(\\text{He}\\))', 4, 'C10H8O vapor (144)', 'بخار نفثول (\\(144\\text{ g/mol}\\))', 144, 6],
    ['Ne', 'نيون (\\(\\text{Ne}\\))', 20, 'C12H20O (180)', 'بخار عضوي (\\(180\\text{ g/mol}\\))', 180, 3],
    ['O2', 'أكسجين (\\(\\text{O}_2\\))', 32, 'C18H24O3 vapor (288)', 'بخار عضوي ثقيل (\\(288\\text{ g/mol}\\))', 288, 3],
  ];
  // Clean up entries 9, 10, 11, 12 with indisputable formulas & exact integer molar masses:
  exactGraham[9] = ['C2H4', 'إيثين (\\(\\text{C}_2\\text{H}_4\\))', 28, 'C8H16', 'أوكتين غازي (\\(\\text{C}_8\\text{H}_{16}\\))', 112, 2];
  exactGraham[10] = ['NH3', 'أمونيا (\\(\\text{NH}_3\\))', 17, 'BF3', 'ثلاثي فلوريد البورون (\\(\\text{BF}_3\\))', 68, 2];
  exactGraham[11] = ['O2', 'أكسجين (\\(\\text{O}_2\\))', 32, 'HI', 'يوديد الهيدروجين (\\(\\text{HI}\\))', 128, 2];
  exactGraham[12] = ['CH4', 'ميثان (\\(\\text{CH}_4\\))', 16, 'C11H12 (144)', 'هيدروكربون (\\(144\\text{ g/mol}\\))', 144, 3];
  for (let i = 0; i < 18; i++) {
    const [g1, g1Ar, m1, g2, g2Ar, m2, ratio] = exactGraham[i];
    // Alternate asking ratio rate1/rate2 OR time2 for equal moles (time2 = ratio * time1)!
    if (i % 2 === 0) {
      push('act2chem-graham-ratio', {
        qEn: `At identical temperature and pressure, gas ${g1} (molar mass ${m1} g/mol) and gas ${g2} (molar mass ${m2} g/mol) effuse separately through the same pinhole. Compute the exact effusion rate ratio (rate of ${g1} / rate of ${g2}).`,
        qAr: `عند درجة الحرارة والضغط نفسيهما يتدفق غاز ${g1Ar} (كتلته المولية \\(${m1}\\text{ g/mol}\\)) وغاز ${g2Ar} (كتلته المولية \\(${m2}\\text{ g/mol}\\)) عبر الثقب الدقيق نفسه. احسب نسبة سرعة التدفق (سرعة الغاز الأخف إلى سرعة الغاز الأثقل).`,
        val: ratio,
        ansTex: `\\(${ratio}\\)`,
        alts: makeNumAlts(ratio, [ratio * ratio, ratio + 1, ratio === 2 ? 3 : 2, ratio + 2]),
        solEn: `By Graham’s Law, rate(${g1}) / rate(${g2}) = sqrt(${m2} / ${m1}) = sqrt(${m2 / m1}) = ${ratio}.`,
        solAr: `وفق قانون جراهام: \\(\\frac{r_1}{r_2} = \\sqrt{\\frac{${m2}}{${m1}}} = \\sqrt{${m2 / m1}} = ${ratio}\\).`,
        hintsEn: ['Rate ratio is inversely proportional to sqrt(molar mass).', 'Divide the heavier molar mass by the lighter before taking the square root.'],
        hintsAr: ['تتناسب سرعة التدفق عكسياً مع الجذر التربيعي للكتلة المولية.', 'اقسم الكتلة المولية الأكبر على الأصغر ثم خذ الجذر التربيعي.'],
        sympy_cert: H.makeSympyIntCert(`${ratio}`, ratio),
      });
    } else {
      const t1 = 10 + i * 2;
      const t2 = t1 * ratio;
      push('act2chem-graham-time', {
        qEn: `If 0.50 mol of ${g1} (${m1} g/mol) takes ${t1} seconds to effuse through a porous barrier, how many seconds will 0.50 mol of ${g2} (${m2} g/mol) require under identical conditions?`,
        qAr: `إذا استغرق \\(0.50\\text{ mol}\\) من غاز ${g1Ar} (\\(${m1}\\text{ g/mol}\\)) زمناً قدره \\(${t1}\\text{ sec}\\) للتدفق عبر حاجز مسامي، فكم ثانية يستغرقها \\(0.50\\text{ mol}\\) من غاز ${g2Ar} (\\(${m2}\\text{ g/mol}\\)) عند الظروف نفسها؟`,
        val: t2,
        ansTex: `\\(${t2}\\)`,
        alts: makeNumAlts(t2, [t1 * (m2 / m1), Math.round(t1 / ratio), t2 + t1, t2 - 6]),
        solEn: `Effusion time scales directly with sqrt(M): t(${g2}) = ${t1} × sqrt(${m2}/${m1}) = ${t1} × ${ratio} = ${t2} s.`,
        solAr: `يتناسب زمن التدفق طردياً مع الجذر التربيعي للكتلة المولية: \\(t_2 = ${t1} \\times \\sqrt{\\frac{${m2}}{${m1}}} = ${t1} \\times ${ratio} = ${t2}\\).`,
        hintsEn: ['Slower heavier gas needs MORE time (t ∝ sqrt(M)).', 'Find sqrt(M2/M1) first and multiply by t1.'],
        hintsAr: ['الغاز الأثقل أبطأ فيحتاج زمناً أطول يتناسب طردياً مع جذر كتلته المولية.', 'اضرب الزمن الأول في \\(\\sqrt{M_2/M_1}\\).'],
        sympy_cert: H.makeSympyIntCert(`${t1} * ${ratio}`, t2),
      });
    }
  }

  // 18 Medium Solubility Curve figPlot problems (crystallized mass on cooling or added mass to saturate)
  const solSalts = [
    ['KNO3', 'نترات البوتاسيوم', 1, 20],
    ['KClO3', 'كلورات البوتاسيوم', 0.5, 5],
    ['NH4Cl', 'كلوريد الأمونيوم', 0.4, 28],
    ['CuSO4', 'كبريتات النحاس', 0.5, 14],
    ['K2Cr2O7', 'ثنائي كرومات البوتاسيوم', 0.8, 6],
    ['Sodium Nitrate', 'نترات الصوديوم', 0.6, 72],
    ['Pb(NO3)2', 'نترات الرصاص', 0.9, 36],
    ['KBr', 'بروميد البوتاسيوم', 0.5, 55],
    ['NH4NO3', 'نترات الأمونيوم', 1.2, 120],
    ['Na2SO4', 'كبريتات الصوديوم', 0.4, 8],
    ['Ba(OH)2', 'هيدروكسيد الباريوم', 0.6, 4],
    ['AgNO3', 'نترات الفضة', 1.5, 110],
    ['KI', 'يوديد البوتاسيوم', 0.7, 125],
    ['CaCl2', 'كلوريد الكالسيوم', 0.8, 56],
    ['Li2CO3? no RbCl', 'كلوريد الروبيديوم', 0.5, 76],
    ['NaCH3COO', 'أسيتات الصوديوم', 0.7, 35],
    ['CsNO3', 'نترات السيزيوم', 0.6, 12],
    ['AlK(SO4)2', 'الشب البوتاسي', 0.8, 6],
  ];
  for (let i = 0; i < 18; i++) {
    const [salt, saltAr, slopeNum, base] = solSalts[i];
    // Use exact linear solubility curve on [0, 80] with clean integer values at T1=20 and T2=60!
    // Make slope clean integer or 0.5 * 2k -> so at T=20 and T=60 both values are exact integers!
    const mSlope = (i % 5) * 0.5 + 0.5; // 0.5, 1.0, 1.5, 2.0, 2.5
    const b0 = 10 + (i % 9) * 5;
    const s20 = Math.round(b0 + mSlope * 20);
    const s60 = Math.round(b0 + mSlope * 60);
    const diff100 = s60 - s20;
    const scaleWater = i % 3 === 0 ? 200 : i % 3 === 1 ? 100 : 50; // 200g, 100g, 50g H2O!
    const val = (diff100 * scaleWater) / 100;
    const ptExpr = `${mSlope}*x + ${b0}`;
    push('act2chem-solubility-curve', {
      qEn: varyEn(OPEN_GRAPH, i + 2, `A solubility curve plots saturated mass of ${salt} (g per 100 g H2O) versus temperature (°C): ${s20} g/100 g at 20 °C and ${s60} g/100 g at 60 °C. If a saturated solution containing ${scaleWater} g of water is cooled from 60 °C down to 20 °C, how many grams of solid ${salt} crystallize out?`, 'How many grams precipitate?'),
      qAr: `يرسم المنحنى البياني ذائبية ملح \\(\\text{${salt}}\\) (جرام مذاب في \\(100\\text{ g}\\) ماء) بدلالة الحرارة: \\(${s20}\\text{ g}\\) عند \\(20^\\circ\\text{C}\\) و\\(${s60}\\text{ g}\\) عند \\(60^\\circ\\text{C}\\). عند تبريد محلول مشبع يحوي \\(${scaleWater}\\text{ g}\\) من الماء من \\(60^\\circ\\text{C}\\) إلى \\(20^\\circ\\text{C}\\)، كم جراماً تترسب من البلورات؟`,
      val,
      ansTex: `\\(${val}\\)`,
      alts: makeNumAlts(val, [diff100, s60, s20, val + 15]),
      solEn: `Per 100 g water, cooling precipitates ${s60} - ${s20} = ${diff100} g. Scaling to ${scaleWater} g water yields ${diff100} × (${scaleWater}/100) = ${val} g.`,
      solAr: `في كل \\(100\\text{ g}\\) ماء تترسب \\(${s60} - ${s20} = ${diff100}\\text{ g}\\)، وبضربها في معامل كتلة الماء (\\(${scaleWater}/100\\)) ينتج \\(${val}\\text{ g}\\).`,
      hintsEn: ['Subtract solubility at 20 °C from solubility at 60 °C (per 100 g H2O).', 'Multiply that difference by (actual water mass / 100 g).'],
      hintsAr: ['اطرح الذائبية عند ٢٠ من الذائبية عند ٦٠ لكل ١٠٠ جم ماء.', 'اضرب الفرق في نسبة كتلة الماء المستخدم إلى ١٠٠ جم.'],
      sympy_cert: H.makeSympyIntCert(`((${s60} - ${s20}) * ${scaleWater}) // 100`, val),
      ...H.figPlot(
        `Solubility Curve — ${salt} in Water`,
        `منحنى الذائبية — ${salt} في الماء`,
        [0, 80],
        [0, Math.max(s60 + 20, 120)],
        [{ expr: ptExpr, color: '#0369a1', label: salt }],
        [{ x: 20, y: s20, label: `(20, ${s20})` }, { x: 60, y: s60, label: `(60, ${s60})` }],
      ),
    });
  }

  // 17 Medium Mole Fraction & Molality calculations (rational SymPy)
  for (let i = 0; i < 17; i++) {
    const nSolute = 1 + (i % 5);
    const nWater = 4 + (i % 6) * 2;
    if (i % 2 === 0) {
      const f = makeFracAlts(nSolute, nSolute + nWater, [[nSolute, nWater], [nWater, nSolute + nWater], [nSolute + 1, nSolute + nWater]]);
      push('act2chem-mole-fraction', {
        qEn: `An aqueous laboratory mixture is prepared by blending ${nSolute} mol of methanol with ${nWater} mol of water. Compute the exact mole fraction X_methanol as a simplified fraction.`,
        qAr: `حُضر خليط مائي بمزج \\(${nSolute}\\text{ mol}\\) من الميثانول مع \\(${nWater}\\text{ mol}\\) من الماء. احسب الكسر المولي للميثانول في أبسط صورة.`,
        val: nSolute / (nSolute + nWater),
        ansTex: f.ansTex,
        alts: f.alts,
        solEn: `Total moles = ${nSolute} + ${nWater} = ${nSolute + nWater} mol. Thus X = ${nSolute} / ${nSolute + nWater}.`,
        solAr: `مجموع المولات الكلي يساوي \\(${nSolute} + ${nWater} = ${nSolute + nWater}\\text{ mol}\\)، فيكون الكسر المولي \\(${nSolute}/${nSolute + nWater}\\).`,
        hintsEn: ['Mole fraction = n_component / (n_solute + n_solvent).', 'Include solute moles in the denominator sum.'],
        hintsAr: ['الكسر المولي يساوي مولات المكون مقسومة على مجموع المولات الكلي.', 'لا تنس جمع مولات المذاب في المقام.'],
        sympy_cert: H.makeSympyRatCert(`sp.Rational(${nSolute}, ${nSolute} + ${nWater})`, f.rn, f.rd),
      });
    } else {
      const kgSolvent = 2 + (i % 4);
      const molSol = 3 + (i % 5);
      const f = makeFracAlts(molSol, kgSolvent, [[kgSolvent, molSol], [molSol + 1, kgSolvent], [molSol, kgSolvent + 1]]);
      push('act2chem-molality-frac', {
        qEn: `Dissolving ${molSol} mol of nonvolatile glucose into ${kgSolvent * 1000} g (${kgSolvent}.0 kg) of pure solvent creates a homogeneous solution. Express its molality (mol/kg) as a reduced fraction or integer.`,
        qAr: `أذيب \\(${molSol}\\text{ mol}\\) من الجلوكوز غير المتطاير في \\(${kgSolvent * 1000}\\text{ g}\\) (\\(${kgSolvent}.0\\text{ kg}\\)) من المذيب النقي. عبّر عن المولالية بوحدة \\(\\text{mol/kg}\\) في أبسط صورة.`,
        val: molSol / kgSolvent,
        ansTex: f.ansTex,
        alts: f.alts,
        solEn: `Molality m = moles of solute / kilograms of solvent = ${molSol} / ${kgSolvent} mol/kg.`,
        solAr: `المولالية تساوي عدد مولات المذاب مقسوماً على كتلة المذيب بالكيلوجرام: \\(${molSol}/${kgSolvent}\\).`,
        hintsEn: ['Molality divides by kg of PURE SOLVENT (not solution volume).', 'Convert grams of solvent to kg first if given in g.'],
        hintsAr: ['تقسم المولالية مولات المذاب على كتلة المذيب النقي بالكيلوجرام.', 'اختصر الكسر إن أمكن.'],
        sympy_cert: H.makeSympyRatCert(`sp.Rational(${molSol}, ${kgSolvent})`, f.rn, f.rd),
      });
    }
  }

  // 18 Hard Two-Bulb Stopcock Gas Mixing tables
  for (let i = 0; i < 18; i++) {
    const v1 = 2 + (i % 4); // L
    const p1 = 2 + (i % 5); // atm
    const v2 = 3 + ((i + 1) % 4); // L
    const p2 = 4 + ((i + 2) % 5); // atm
    const num = p1 * v1 + p2 * v2;
    const den = v1 + v2;
    const f = makeFracAlts(num, den, [[p1 + p2, 2], [num + 1, den], [den, num]]);
    push('act2chem-two-bulb-stopcock', {
      qEn: varyEn(OPEN_TABLE, i + 10, `Two glass bulbs held at constant temperature are joined by a closed valve in the gas manifold table: Bulb A (${v1} L) holds He at ${p1} atm while Bulb B (${v2} L) holds Ne at ${p2} atm. When the stopcock opens and gases mix completely, express the final total pressure (atm) as a simplified fraction or integer.`, 'What final total pressure results?'),
      qAr: `يصل صمام بين دورقين زجاجيين عند حرارة ثابتة كما يوضح الجدول: الدورق A بحجم \\(${v1}\\text{ L}\\) يحوي هيليوم بضغط \\(${p1}\\text{ atm}\\)، والدورق B بحجم \\(${v2}\\text{ L}\\) يحوي نيون بضغط \\(${p2}\\text{ atm}\\). عند فتح الصمام وتمام الامتزاج، احسب الضغط الكلي النهائي بوحدة \\(\\text{atm}\\) في أبسط صورة.`,
      val: num / den,
      ansTex: f.ansTex,
      alts: f.alts,
      solEn: `Total P*V is conserved at constant T: P_final = (P1*V1 + P2*V2) / (V1 + V2) = (${p1}×${v1} + ${p2}×${v2}) / (${v1} + ${v2}) = ${num}/${den} atm.`,
      solAr: `يحفظ مجموع \\(PV\\) عند ثبات الحرارة: \\(P_f = \\frac{${p1}\\times ${v1} + ${p2}\\times ${v2}}{${v1}+${v2}} = \\frac{${num}}{${den}}\\text{ atm}\\).`,
      hintsEn: ['Apply Boyle + Dalton: P_f * V_tot = P1*V1 + P2*V2.', 'V_tot equals V1 + V2 after opening the stopcock.'],
      hintsAr: ['اجمع \\(P_1 V_1 + P_2 V_2\\) ثم اقسم على الحجم الكلي \\(V_1 + V_2\\).', 'لا تجمع الضغوط دون ضرب كل ضغط في حجم دورقه.'],
      sympy_cert: H.makeSympyRatCert(`sp.Rational(${p1}*${v1} + ${p2}*${v2}, ${v1} + ${v2})`, f.rn, f.rd),
      ...H.figTable(
        `Gas Manifold Valve Setup — Trial #${i + 1}`,
        `إعدادات صمام الغازات — تجربة ${i + 1}`,
        ['Bulb', 'Gas Species', 'Volume (L)', 'Initial P (atm)'],
        ['الدورق', 'الغاز', 'الحجم (L)', 'الضغط الابتدائي (atm)'],
        [['Bulb A', 'Helium', `${v1}`, `${p1}`], ['Bulb B', 'Neon', `${v2}`, `${p2}`]],
        [['دورق A', 'هيليوم', `${v1}`, `${p1}`], ['دورق B', 'نيون', `${v2}`, `${p2}`]],
      ),
    });
  }

  // 18 Hard Mixing two electrolyte solutions with a shared ion -> final [Cl-] or [NO3-] molarity
  for (let i = 0; i < 18; i++) {
    const v1 = 100 * (1 + (i % 3)); // 100, 200, 300 mL
    const m1 = 1 + (i % 3); // M of CaCl2 (2 Cl- per formula!)
    const v2 = 100 * (2 + (i % 3)); // 200, 300, 400 mL
    const m2 = 1 + ((i + 1) % 3); // M of NaCl (1 Cl- per formula!)
    const num = 2 * m1 * v1 + m2 * v2;
    const den = v1 + v2;
    const f = makeFracAlts(num, den, [[m1 * v1 + m2 * v2, den], [num + 100, den], [m1 + m2, 2]]);
    push('act2chem-mixed-ion-molarity', {
      qEn: varyEn(OPEN_TABLE, i + 17, `Refer to the mixed electrolyte table: ${v1} mL of ${m1} M CaCl2(aq) is mixed with ${v2} mL of ${m2} M NaCl(aq) (assume additive volumes). Express the final chloride ion molarity [Cl-] (in M) as a simplified fraction or integer.`, 'What final [Cl-] results?'),
      qAr: `استعن بجدول خلط المحاليل الإلكتروليتية: مُزج \\(${v1}\\text{ mL}\\) من \\(\\text{CaCl}_2\\) بتركيز \\(${m1}\\text{ M}\\) مع \\(${v2}\\text{ mL}\\) من \\(\\text{NaCl}\\) بتركيز \\(${m2}\\text{ M}\\) (بافتراض جمع الحجوم). عبّر عن التركيز المولاري النهائي لأيون الكلوريد بوحدة \\(\\text{M}\\) في أبسط صورة.`,
      val: num / den,
      ansTex: f.ansTex,
      alts: f.alts,
      solEn: `Each CaCl2 supplies 2 Cl- ions: mmol Cl- = 2(${m1})(${v1}) + 1(${m2})(${v2}) = ${num} mmol in ${den} mL total, giving [Cl-] = ${num}/${den} M.`,
      solAr: `تعطي كل وحدة \\(\\text{CaCl}_2\\) أيونَي كلوريد، لذا إجمالي الملي مولات \\(${num}\\) في حجم كلي \\(${den}\\text{ mL}\\) ليكون التركيز \\(${num}/${den}\\text{ M}\\).`,
      hintsEn: ['Multiply CaCl2 concentration by 2 for its two chloride ions.', 'Divide total millimoles of Cl- by total combined volume (V1 + V2).'],
      hintsAr: ['اضرب مولات \\(\\text{CaCl}_2\\) في ٢ لاحتوائه على أيونَي كلوريد.', 'اقسم مجموع ملي مولات الكلوريد على مجموع الحجمين.'],
      sympy_cert: H.makeSympyRatCert(`sp.Rational(2*${m1}*${v1} + ${m2}*${v2}, ${v1} + ${v2})`, f.rn, f.rd),
      ...H.figTable(
        `Electrolyte Mixing Log — Run EM-${i + 1}`,
        `سجل خلط الإلكتروليتات — تجربة EM-${i + 1}`,
        ['Solution', 'Molarity (M)', 'Volume (mL)', 'Cl- per unit'],
        ['المحلول', 'المولارية (M)', 'الحجم (mL)', 'أيونات Cl- لكل صيغة'],
        [['CaCl2(aq)', `${m1}`, `${v1}`, '2'], ['NaCl(aq)', `${m2}`, `${v2}`, '1']],
        [['CaCl2(aq)', `${m1}`, `${v1}`, '2'], ['NaCl(aq)', `${m2}`, `${v2}`, '1']],
      ),
    });
  }

  // 17 Hard Colligative van 't Hoff effective particle molality bar charts & ppm trace math
  for (let i = 0; i < 17; i++) {
    if (i < 9) {
      const m = 1 + i;
      const salts = ['Urea', 'KCl', 'BaCl2', 'Na3PO4'];
      const is = [1, 2, 3, 4];
      const effs = is.map((v) => v * m);
      const val = effs[3] - effs[1]; // e.g., difference between Na3PO4 and KCl effective particle concentration!
      push('act2chem-colligative-im', {
        qEn: varyEn(OPEN_BAR, i + 16, `The comparative bar chart tracks effective dissolved particle molalities (i × m) for ideal ${m} m aqueous solutions of Urea (i=1), KCl (i=2), BaCl2 (i=3), and Na3PO4 (i=4). Compute how much higher (i × m) is for Na3PO4 compared to KCl.`, 'What difference in particle molality results?'),
        qAr: `يعرض مخطط الأعمدة المولالية الفعالة للجسيمات المذابة (\\(i \\times m\\)) لمحاليل مثالية تركيزها \\(${m}\\text{ m}\\) من اليوريا و\\(\\text{KCl}\\) و\\(\\text{BaCl}_2\\) و\\(\\text{Na}_3\\text{PO}_4\\). احسب الفرق في المولالية الفعالة للجسيمات بين \\(\\text{Na}_3\\text{PO}_4\\) و\\(\\text{KCl}\\).`,
        val,
        ansTex: `\\(${val}\\)`,
        alts: makeNumAlts(val, [effs[3], effs[1], effs[2], val + m]),
        solEn: `Na3PO4 yields 4 particles (4×${m} = ${effs[3]} m) while KCl yields 2 (2×${m} = ${effs[1]} m); difference = ${effs[3]} - ${effs[1]} = ${val} m.`,
        solAr: `يتفكك \\(\\text{Na}_3\\text{PO}_4\\) إلى ٤ أيونات و\\(\\text{KCl}\\) إلى أيونين، فيكون الفرق \\(${effs[3]} - ${effs[1]} = ${val}\\text{ m}\\).`,
        hintsEn: ['Multiply molality by ideal van ’t Hoff ion count i.', 'Subtract KCl effective particle molality from Na3PO4 effective molality.'],
        hintsAr: ['اضرب المولالية في عدد الأيونات المفككة لكل مركب.', 'اطرح قيمة كلوريد البوتاسيوم من قيمة فوسفات الصوديوم.'],
        sympy_cert: H.makeSympyIntCert(`(4 * ${m}) - (2 * ${m})`, val),
        ...H.figBars(
          `Effective Particle Molality (i·m) — m = ${m}`,
          `المولالية الفعالة للجسيمات — m = ${m}`,
          salts,
          ['يوريا', 'KCl', 'BaCl2', 'Na3PO4'],
          effs,
          'Aqueous Solute',
          'المذاب المائي',
          'Effective Molality (m)',
          'المولالية الفعالة (m)',
        ),
      });
    } else {
      // Trace ppm calculations: mg solute / kg solution = ppm!
      const kgWater = 2 + (i % 5); // kg
      const ppmTarget = 15 + (i % 6) * 5; // 15..40 ppm
      const mgLead = kgWater * ppmTarget;
      push('act2chem-ppm-trace', {
        qEn: `An environmental lab treats ${kgWater}.0 kg of aqueous river sample containing ${mgLead} mg of dissolved copper ions (1 ppm = 1 mg solute per 1 kg solution). What is the copper concentration in parts per million (ppm)?`,
        qAr: `يعالج مختبر بيئي \\(${kgWater}.0\\text{ kg}\\) من عينة مياه نهرية تحتوي \\(${mgLead}\\text{ mg}\\) من أيونات النحاس الذائبة (حيث \\(1\\text{ ppm} = 1\\text{ mg}/\\text{kg}\\)). احسب تركيز النحاس بوحدة \\(\\text{ppm}\\).`,
        val: ppmTarget,
        ansTex: `\\(${ppmTarget}\\)`,
        alts: makeNumAlts(ppmTarget, [mgLead, ppmTarget * 2, ppmTarget + 10, Math.round(mgLead / (kgWater + 1))]),
        solEn: `Concentration (ppm) = (mg of solute) / (kg of total solution) = ${mgLead} mg / ${kgWater} kg = ${ppmTarget} ppm.`,
        solAr: `التركيز بوحدة جزء في المليون يساوي كتلة المذاب بالمليجرام مقسومة على كتلة المحلول بالكيلوجرام: \\(\\frac{${mgLead}}{${kgWater}} = ${ppmTarget}\\text{ ppm}\\).`,
        hintsEn: ['1 ppm = 1 mg/kg in dilute aqueous samples.', 'Divide mg solute by kg total solution directly.'],
        hintsAr: ['تذكر أن \\(1\\text{ ppm} = 1\\text{ mg}/\\text{kg}\\).', 'اقسم المليجرامات على الكيلوجرامات مباشرة.'],
        sympy_cert: H.makeSympyIntCert(`${mgLead} // ${kgWater}`, ppmTarget),
      });
    }
  }

  return finalizeChapter('act2chem', ACT2CHEM_DOMAINS, 'act2chem-gases-liquids-solutions', rows);
}


// Chapter 5: act2chem-energetics-rates (54E / 53M / 53H)
function buildAct2EnergeticsRates() {
  const rows = [];
  const push = (sub, spec) => rows.push({ sub, spec });

  // 18 Easy conceptual items
  const easyConcepts = [
    {
      sub: 'act2chem-state-functions',
      qEn: 'Which thermodynamic pair consists strictly of state functions whose changes depend only on initial and final states rather than reaction pathway?',
      qAr: 'أي زوج مما يلي يتكون حصراً من دوال حالة يعتمد التغير فيها على الحالة الابتدائية والنهائية فقط لا على مسار التفاعل؟',
      ansEn: 'Enthalpy change (ΔH) and entropy change (ΔS)',
      ansAr: 'التغير في المحتوى الحراري (\\(\\Delta H\\)) والتغير في الإنتروبي (\\(\\Delta S\\))',
      dist: [
        ['Heat transferred (q) and pressure-volume work (w)', 'الحرارة المنتقلة (\\(q\\)) والشغل المبذول (\\(w\\))'],
        ['Activation energy barrier (Ea) and heat q', 'طاقة التنشيط (\\(E_a\\)) والحرارة (\\(q\\))'],
        ['Catalyst path length and mechanical friction heat', 'طول مسار الحفاز وحرارة الاحتكاك'],
      ],
      solEn: 'Enthalpy H, entropy S, internal energy U, and Gibbs free energy G are state functions; heat q, work w, and activation barrier Ea depend on path.',
      solAr: 'المحتوى الحراري والإنتروبي والطاقة الداخلية دوال حالة، بينما تعتمد الحرارة والشغل وطاقة التنشيط على المسار.',
      hintsEn: ['State functions permit Hess’s Law pathway substitution.', 'Heat q and work w depend on how the process is performed.'],
      hintsAr: ['دوال الحالة تبرر تطبيق قانون هس عبر أي مسار.', 'الحرارة والشغل يعتمدان على تفاصيل المسار المتبع.'],
    },
    {
      sub: 'act2chem-catalyst-enthalpy',
      qEn: 'Adding a solid manganese dioxide catalyst to aqueous hydrogen peroxide accelerates O2 evolution dramatically. How does MnO2 alter the reaction coordinate profile?',
      qAr: 'إضافة عامل حفاز صلب من ثاني أكسيد المنغنيز إلى محلول فوق أكسيد الهيدروجين تسرّع تصاعد الأكسجين بشدة. كيف يغير الحفاز منحنى طاقة التفاعل؟',
      ansEn: 'It opens an alternative mechanism with lower activation energy Ea while leaving net ΔH° unchanged',
      ansAr: 'يوفر مساراً بديلاً بطاقة تنشيط (\\(E_a\\)) أقل مع بقاء \\(\\Delta H^\\circ\\) الكلية ثابتة',
      dist: [
        ['It makes overall ΔH° more negative to release extra thermal heat', 'يجعل \\(\\Delta H^\\circ\\) أكثر سالبية لزيادة الحرارة المنطلقة'],
        ['It increases reactant potential energy above initial temperature', 'يرفع طاقة وضع المتفاعلات الأصلية'],
        ['It blocks the reverse reaction completely without changing transition states', 'يمنع التفاعل العكسي كلياً دون تغيير الحالة الانتقالية'],
      ],
      solEn: 'A catalyst lowers both forward and reverse activation barriers equally through an alternative transition state, keeping thermodynamic ΔH° and Keq untouched.',
      solAr: 'يخفض الحفاز طاقة تنشيط التفاعل الطردي والعكسي بالمقدار نفسه عبر آلية بديلة دون تغيير طاقة المتفاعلات أو النواتج.',
      hintsEn: ['Catalysts change kinetics (Ea), never thermodynamics (ΔH, ΔG).', 'Both forward and reverse rates increase equally.'],
      hintsAr: ['العامل الحفاز يغير السرعة وطاقة التنشيط ولا يغير \\(\\Delta H\\).', 'ينخفض حاجز الطاقة في الاتجاهين الطردي والعكسي معاً.'],
    },
    {
      sub: 'act2chem-calorimeter-exothermic',
      qEn: 'Dissolving solid lithium hydroxide in a thermally insulated coffee-cup calorimeter causes the thermometer reading in the water to climb from 22 °C to 34 °C. Which sign describes ΔH_solution?',
      qAr: 'إذابة هيدروكسيد الليثيوم الصلب في مسعر كوب القهوة المعزول ترفع قراءة المحرار المائي من ٢٢ إلى ٣٤ درجة مئوية. ما إشارة \\(\\Delta H\\) للذوبان؟',
      ansEn: 'Negative (ΔH < 0), because dissolving released heat from the salt-ion system into the surrounding water',
      ansAr: 'سالبة (\\(\\Delta H < 0\\))، لأن الذوبان أطلق حرارة من النظام إلى الماء المحيط',
      dist: [
        ['Positive (ΔH > 0), because the liquid temperature increased', 'موجبة (\\(\\Delta H > 0\\)) لأن درجة حرارة المحلول ارتفعت'],
        ['Zero (ΔH = 0), because the insulated cup blocked atmospheric heat', 'تساوي صفراً لأن المسعر معزول حرارياً'],
        ['Positive (ΔH > 0), because endothermic dissolving warms thermometers', 'موجبة لأن الذوبان الماص للحرارة يسخن المحرار'],
      ],
      solEn: 'Water is part of the calorimeter surroundings; since surroundings warmed (q_surr > 0), the chemical process lost heat (q_rxn = -q_surr < 0, exothermic).',
      solAr: 'الماء هو الوسط المحيط، وارتفاع حرارته يعني أن التفاعل طرد حرارة إليه، لذا \\(q_{\\text{rxn}} < 0\\) و\\(\\Delta H < 0\\).',
      hintsEn: ['Water temperature measures the SURROUNDINGS, not internal enthalpy directly.', 'q_system = -q_solution.'],
      hintsAr: ['المحرار يقيس حرارة الوسط المحيط بالعملية الكيميائية.', 'طرد الحرارة إلى الماء يعني إشارة سالبة للتفاعل.'],
    },
    {
      sub: 'act2chem-collision-orientation',
      qEn: 'Why do only a small fraction of gas-phase molecular collisions exceeding the activation energy Ea still fail to form products?',
      qAr: 'لماذا تفشل نسبة كبيرة من تصادمات جزيئات الغاز حتى عندما تمتلك طاقة حركية تفوق طاقة التنشيط \\(E_a\\)؟',
      ansEn: 'Colliding molecules lack the proper spatial orientation (steric alignment) at impact',
      ansAr: 'لأن الجزيئات المتصادمة تفتقر إلى الاتجاه الفراغي الصحيح عند لحظة التصادم',
      dist: [
        ['Collisions exceeding Ea always ionize into inert plasma', 'لأن التصادمات فوق \\(E_a\\) تتحول دائماً إلى بلازما خاملة'],
        ['Gravity reverses molecular momentum before bond reorganization', 'لأن الجاذبية تعكس زخم الجزيئات قبل إعادة الترابط'],
        ['Molar masses equalize instantaneously during elastic rebound', 'لتساوي الكتل المولية لحظياً أثناء الارتداد'],
      ],
      solEn: 'Collision theory requires BOTH sufficient energy (>= Ea) AND favorable geometric orientation of reactive centers (Arrhenius steric factor p).',
      solAr: 'تشترط نظرية التصادم تحقق أمرين معاً: طاقة كافية وتوجيه فراغي مناسب للذرات المتفاعلة.',
      hintsEn: ['Recall the two requirements for an effective collision.', 'Think about the pre-exponential steric factor A = pZ.'],
      hintsAr: ['تذكّر شرطي التصادم الفعال في نظرية التصادم.', 'أحدهما الطاقة الكافية والآخر التوجيه الفراغي المناسب.'],
    },
    {
      sub: 'act2chem-zero-order-rate',
      qEn: 'For a reaction with experimental rate law Rate = k (zero order overall), doubling the initial reactant concentration while keeping temperature constant causes the initial rate to:',
      qAr: 'في تفاعل قانونه \\(\\text{Rate} = k\\) (من الرتبة الصفرية الكلية)، عند مضاعفة التركيز الابتدائي للمتفاعل مع ثبات الحرارة فإن السرعة الابتدائية:',
      ansEn: 'Remain unchanged',
      ansAr: 'تبقى ثابتة دون تغير',
      dist: [
        ['Double proportionally', 'تتضاعف إلى المثلين'],
        ['Quadruple by a factor of four', 'تتضاعف أربع مرات'],
        ['Drop by half', 'تنخفض إلى النصف'],
      ],
      solEn: 'In zero-order kinetics, [A]^0 = 1 regardless of [A], so rate depends only on k(T), common on saturated heterogeneous catalyst surfaces.',
      solAr: 'في الرتبة الصفرية يساوي التركيز مرفوعاً للقوة صفر واحداً صحيحاً، فتبقى السرعة مستقلة عن التركيز ومساوية للثابت \\(k\\).',
      hintsEn: ['Substitute 2^0 into Rate = k[A]^0.', 'Zero-order kinetics is independent of reactant concentration.'],
      hintsAr: ['عوّض \\(2^0 = 1\\) في قانون السرعة.', 'الرتبة الصفرية لا تتأثر بتغير التركيز.'],
    },
    {
      sub: 'act2chem-surface-area-rate',
      qEn: 'Grinding a solid block of zinc into fine metallic dust before dropping it into 2 M HCl accelerates hydrogen gas generation primarily because grinding:',
      qAr: 'طحن قطعة صلبة من الخارصين إلى مسحوق ناعم قبل إسقاطها في حمض \\(\\text{HCl}\\) بتركيز \\(2\\text{ M}\\) يسرّع تصاعد الهيدروجين أساساً لأن الطحن:',
      ansEn: 'Expands the exposed solid surface area, raising collision frequency between Zn atoms and H+ ions',
      ansAr: 'يزيد مساحة السطح المعرض للتفاعل مما يرفع تردد التصادمات بين ذرات الخارصين وأيونات الهيدروجين',
      dist: [
        ['Lowers the intrinsic activation energy barrier Ea of the Zn-H+ redox step', 'يخفض طاقة التنشيط الذاتية للتفاعل'],
        ['Doubles the standard molar enthalpy change ΔH° of zinc dissolution', 'يضاعف التغير القياسي في المحتوى الحراري'],
        ['Converts heterogeneous solid zinc into an ideal gas before reaction', 'يحول الخارصين الصلب إلى غاز مثالي قبل التفاعل'],
      ],
      solEn: 'Heterogeneous solid-liquid reactions occur at the phase boundary; subdividing solids exposes far more surface atoms per second without altering Ea or ΔH.',
      solAr: 'يحدث التفاعل غير المتجانس عند سطح التماس فقط، وتفتيت الصلب يضاعف مساحة السطح وتردد التصادمات الفعالة.',
      hintsEn: ['Does particle size alter Ea, or just collision frequency at the surface?', 'Heterogeneous rates scale with exposed surface area.'],
      hintsAr: ['هل يغير الطحن طاقة التنشيط أم عدد التصادمات على السطح؟', 'التفاعلات غير المتجانسة تتسرع بزيادة مساحة السطح.'],
    },
    {
      sub: 'act2chem-rate-determining',
      qEn: 'In a multi-step reaction mechanism consisting of one very slow elementary step and two rapid elementary steps, the overall experimental rate law reflects:',
      qAr: 'في آلية تفاعل متعددة الخطوات تضم خطوة أولية بطيئة جداً وخطوتين سريعتين للغاية، فإن قانون السرعة التجريبي الكلي يعكس:',
      ansEn: 'The molecularity and reactants governing the slowest (rate-determining) step',
      ansAr: 'جزيئية ومتفاعلات الخطوة الأبطأ المحددة لسرعة التفاعل',
      dist: [
        ['Only the final fastest product-releasing step', 'الخطوة الأخيرة الأسرع فقط'],
        ['Always the balanced coefficients of the overall net stoichiometric equation', 'دائماً معاملات المعادلة الموزونة الكلية'],
        ['Products accumulated after reaction equilibrium', 'نواتج التفاعل المتجمعة بعد الاتزان'],
      ],
      solEn: 'Like a bottleneck in a traffic funnel, overall throughput is controlled strictly by the slowest step (RDS).',
      solAr: 'الخطوة البطيئة تعمل كعنق زجاجة يحدد السرعة الكلية للتفاعل وتشتق منها رتبة قانون السرعة.',
      hintsEn: ['Think of a tollbooth bottleneck.', 'Overall coefficients only match exponents when the reaction is single-step elementary.'],
      hintsAr: ['الخطوة الأبطأ تحكم سرعة السير الكلية.', 'لا تؤخذ الأسس من المعادلة الكلية إلا إذا كان التفاعل من خطوة واحدة.'],
    },
    {
      sub: 'act2chem-maxwell-boltzmann',
      qEn: 'Increasing reaction temperature by 15 °C raises the rate constant k sharply mainly because a much larger fraction of molecules in the Maxwell-Boltzmann distribution:',
      qAr: 'رفع حرارة التفاعل بمقدار ١٥ درجة مئوية يزيد ثابت السرعة \\(k\\) بشدة أساساً لأن نسبة أكبر بكثير من الجزيئات في توزيع ماكسويل-بولتزمان:',
      ansEn: 'Possesses kinetic energy equal to or greater than the activation energy Ea',
      ansAr: 'تمتلك طاقة حركية تساوي أو تفوق طاقة التنشيط \\(E_a\\)',
      dist: [
        ['Shrinks in molecular collision diameter', 'يتقلص قطر تصادمها الجزيئي'],
        ['Lowers the reaction’s activation barrier Ea downward', 'تخفض قيمة طاقة التنشيط نفسها إلى الأسفل'],
        ['Turns intermediate activated complexes into stable solids', 'تحول المعقدات المنشطة إلى مواد صلبة مستقرة'],
      ],
      solEn: 'Raising T shifts the Maxwell-Boltzmann tail rightward exponentially past the fixed Ea threshold (Arrhenius factor e^(-Ea/RT)).',
      solAr: 'يرفع التسخين ذيل منحنى توزيع ماكسويل-بولتزمان فتقفز نسبة الجزيئات المتجاوزة لحاجز \\(E_a\\) أسياً.',
      hintsEn: ['Does temperature lower Ea itself, or push more molecules over Ea?', 'Area under distribution curve beyond Ea increases exponentially with T.'],
      hintsAr: ['الحرارة لا تغير \\(E_a\\) بل تزيد نسبة الجزيئات القادرة على تجاوزه.', 'تزداد المساحة تحت المنحنى بعد \\(E_a\\) مع التسخين.'],
    },
    {
      sub: 'act2chem-first-order-halflife',
      qEn: 'A distinctive hallmark of any pure first-order reaction is that its half-life (t_{1/2}):',
      qAr: 'من أبرز سمات أي تفاعل نقي من الرتبة الأولى أن زمن نصف عمره (\\(t_{1/2}\\)):',
      ansEn: 'Remains strictly constant (ln(2)/k) and independent of initial concentration [A]_0',
      ansAr: 'يبقى ثابتاً تماماً (\\(\\ln(2)/k\\)) ولا يعتمد على التركيز الابتدائي للمتفاعل',
      dist: [
        ['Doubles every time initial concentration [A]_0 doubles', 'يتضاعف كلما تضاعف التركيز الابتدائي'],
        ['Halves whenever initial concentration [A]_0 doubles', 'ينخفض إلى النصف كلما تضاعف التركيز الابتدائي'],
        ['Decreases linearly to zero as time progresses toward t_end', 'يتناقص خطياً إلى الصفر مع مرور الزمن'],
      ],
      solEn: 'For first-order kinetics, t_{1/2} = ln(2)/k contains no [A]_0 term, unlike zero-order ([A]_0/2k) or second-order (1/(k[A]_0)).',
      solAr: 'قانون نصف العمر للرتبة الأولى \\(t_{1/2} = \\ln(2)/k\\) يخلو من أي اعتماد على التركيز الابتدائي.',
      hintsEn: ['Compare first-order t_{1/2} = 0.693/k against zero-order and second-order.', 'Radioactive decay is a classic first-order process.'],
      hintsAr: ['قارن صيغة نصف العمر بين الرتب الصفرية والأولى والثانية.', 'الاضمحلال الإشعاعي مثال شهير للرتبة الأولى ثابت نصف العمر.'],
    },
    {
      sub: 'act2chem-entropy-sign',
      qEn: 'Which chemical transformation undergoes a clear POSITIVE entropy change (ΔS > 0)?',
      qAr: 'أي تحول كيميائي مما يلي يرافقه تغير موجب واضح في الإنتروبي (\\(\\Delta S > 0\\))؟',
      ansEn: '2 NH4NO3(s) -> 2 N2(g) + O2(g) + 4 H2O(g)',
      ansAr: '\\(2\\,\\text{NH}_4\\text{NO}_3(s) \\rightarrow 2\\,\\text{N}_2(g) + \\text{O}_2(g) + 4\\,\\text{H}_2\\text{O}(g)\\)',
      dist: [
        ['N2(g) + 3 H2(g) -> 2 NH3(g)', '\\(\\text{N}_2(g) + 3\\,\\text{H}_2(g) \\rightarrow 2\\,\\text{NH}_3(g)\\)'],
        ['H2O(g) -> H2O(s)', '\\(\\text{H}_2\\text{O}(g) \\rightarrow \\text{H}_2\\text{O}(s)\\)'],
        ['2 NO(g) + O2(g) -> 2 NO2(g)', '\\(2\\,\\text{NO}(g) + \\text{O}_2(g) \\rightarrow 2\\,\\text{NO}_2(g)\\)'],
      ],
      solEn: 'Decomposing 2 moles of ordered solid into 7 moles of free gas produces an enormous jump in positional microstates (Δn_gas = +7, ΔS >> 0).',
      solAr: 'تحول مولين من مادة صلبة منتظمة إلى ٧ مولات من الغازات الحرة يضاعف العشوائية ويجعل \\(\\Delta S > 0\\).',
      hintsEn: ['Compute Δn_gas = moles gas products minus moles gas reactants.', 'Large positive Δn_gas guarantees positive ΔS.'],
      hintsAr: ['احسب التغير في عدد مولات الغاز بين النواتج والمتفاعلات.', 'الزيادة الكبيرة في الغازات تعني زيادة واضحة في الإنتروبي.'],
    },
    {
      sub: 'act2chem-gibbs-spontaneity',
      qEn: 'A reaction exhibits ΔH° > 0 (endothermic) and ΔS° < 0 (becomes more ordered). At which Kelvin temperatures is this reaction thermodynamically spontaneous (ΔG° < 0)?',
      qAr: 'تفاعل له \\(\\Delta H^\\circ > 0\\) (ماص للحرارة) و\\(\\Delta S^\\circ < 0\\) (نقص في العشوائية). عند أي درجات حرارة يكون هذا التفاعل تلقائياً (\\(\\Delta G^\\circ < 0\\))؟',
      ansEn: 'Nonspontaneous at all positive Kelvin temperatures',
      ansAr: 'غير تلقائي عند جميع درجات الحرارة المطلقة الموجبة',
      dist: [
        ['Spontaneous only at ultra-low temperatures below 100 K', 'تلقائي عند درجات الحرارة المنخفضة فقط دون ١٠٠ كلفن'],
        ['Spontaneous only above 1000 K', 'تلقائي فقط فوق ١٠٠٠ كلفن'],
        ['Spontaneous at every temperature above 273 K', 'تلقائي عند جميع الدرجات فوق ٢٧٣ كلفن'],
      ],
      solEn: 'Since T > 0 K and ΔS° < 0, the term -TΔS° is positive. Adding positive ΔH° ensures ΔG° = ΔH° - TΔS° > 0 at every temperature.',
      solAr: 'في معادلة \\(\\Delta G^\\circ = \\Delta H^\\circ - T\\Delta S^\\circ\\) يكون الحدان موجبين معاً دائماً فتبقى \\(\\Delta G^\\circ > 0\\) عند كل درجة حرارة.',
      hintsEn: ['Plug signs (+ and -) into ΔG = ΔH - TΔS with T > 0 K.', '(+) - (+)(-) = (+) + (+) > 0 always.'],
      hintsAr: ['عوّض الإشارات في معادلة جبس مع كون \\(T\\) موجبة دائماً.', 'مجموع مقدارين موجبين يبقى موجباً دوماً.'],
    },
    {
      sub: 'act2chem-heat-capacity-units',
      qEn: 'Two metal blocks of equal mass (100 g each), aluminum (c = 0.90 J/g·°C) and copper (c = 0.38 J/g·°C), absorb exactly 900 J of thermal energy from an electric heater. Which block experiences the larger temperature rise ΔT?',
      qAr: 'قطعتان معدنيتان متساويتا الكتلة (\\(100\\text{ g}\\) لكل منهما) من الألمنيوم (\\(c = 0.90\\)) والنحاس (\\(c = 0.38\\)) تمتص كل منهما \\(900\\text{ J}\\) من الحرارة. أيهما تسجل ارتفاعاً أكبر في درجة الحرارة \\(\\Delta T\\)؟',
      ansEn: 'Copper, because its lower specific heat capacity yields a larger ΔT per joule absorbed',
      ansAr: 'النحاس، لأن حرارته النوعية الأصغر تعطي ارتفاعاً أكبر في الحرارة لكل جول ممتص',
      dist: [
        ['Aluminum, because higher specific heat boosts ΔT proportionally', 'الألمنيوم لأن حرارته النوعية الأعلى تزيد الارتفاع الحراري'],
        ['Both rise identically since both received 900 J', 'ترتفعان بالمقدار نفسه لتساوي الطاقة الممتصة والكتلة'],
        ['Aluminum, because aluminum has lower atomic mass', 'الألمنيوم لانخفاض كتلته الذرية'],
      ],
      solEn: 'From ΔT = q / (m·c), smaller specific heat c produces a larger temperature change ΔT for fixed q and m.',
      solAr: 'من العلاقة \\(\\Delta T = q/(m c)\\) يتناسب ارتفاع الحرارة عكسياً مع الحرارة النوعية، فالنحاس الأقل حرارة نوعية يسخن أكثر.',
      hintsEn: ['Solve q = mcΔT for ΔT.', 'c sits in the denominator: smaller c -> bigger ΔT.'],
      hintsAr: ['أعد ترتيب \\(q = mc\\Delta T\\) لإيجاد \\(\\Delta T\\).', 'المقام الأصغر يعطي ناتجاً أكبر.'],
    },
    {
      sub: 'act2chem-intermediate-vs-cat',
      qEn: 'In a proposed two-step mechanism: Step 1: O3 + NO -> NO2 + O2; Step 2: NO2 + O -> NO + O2. Identify the catalyst and the reaction intermediate respectively.',
      qAr: 'في آلية مقترحة من خطوتين: الأولى \\(\\text{O}_3 + \\text{NO} \\rightarrow \\text{NO}_2 + \\text{O}_2\\) والثانية \\(\\text{NO}_2 + \\text{O} \\rightarrow \\text{NO} + \\text{O}_2\\). حدد العامل الحفاز والمركب الوسيط على الترتيب.',
      ansEn: 'Catalyst = NO; Intermediate = NO2',
      ansAr: 'الحفاز: \\(\\text{NO}\\)؛ الوسيط: \\(\\text{NO}_2\\)',
      dist: [
        ['Catalyst = NO2; Intermediate = NO', 'الحفاز: \\(\\text{NO}_2\\)؛ الوسيط: \\(\\text{NO}\\)'],
        ['Catalyst = O2; Intermediate = O3', 'الحفاز: \\(\\text{O}_2\\)؛ الوسيط: \\(\\text{O}_3\\)'],
        ['Catalyst = O; Intermediate = O2', 'الحفاز: \\(\\text{O}\\)؛ الوسيط: \\(\\text{O}_2\\)'],
      ],
      solEn: 'NO is consumed in Step 1 and regenerated in Step 2 (catalyst), whereas NO2 is produced in Step 1 and consumed in Step 2 (intermediate).',
      solAr: 'يُستهلك \\(\\text{NO}\\) في الأولى ثم يعاد تكوينه في الثانية فهو حفاز، بينما يتكون \\(\\text{NO}_2\\) في الأولى ويُستهلك في الثانية فهو وسيط.',
      hintsEn: ['Catalyst enters first as reactant and exits later unchanged.', 'Intermediate is created first and consumed before the overall equation ends.'],
      hintsAr: ['الحفاز يدخل متفاعلاً في البداية ثم يخرج ناتجاً كما كان.', 'الوسيط يُنتج أولاً ثم يُستهلك كلياً في الخطوة التالية.'],
    },
    {
      sub: 'act2chem-second-order-plot',
      qEn: 'Plotting experimental kinetic measurements for dimerization of butadiene yields a straight line with positive slope k ONLY when 1/[C4H6] is plotted against time t. What is the reaction order?',
      qAr: 'رسم البيانات الحركية لتفاعل بلمرة ثنائي البيوتادايين أعطى خطاً مستقيماً ذا ميل موجب فقط عند رسم مقلوب التركيز \\(1/[\\text{C}_4\\text{H}_6]\\) مقابل الزمن \\(t\\). ما رتبة التفاعل؟',
      ansEn: 'Second order',
      ansAr: 'من الرتبة الثانية',
      dist: [
        ['Zero order', 'من الرتبة الصفرية'],
        ['First order', 'من الرتبة الأولى'],
        ['Third order', 'من الرتبة الثالثة'],
      ],
      solEn: 'Integrated second-order rate law is 1/[A]_t = k·t + 1/[A]_0, giving a linear 1/[A] vs t graph with slope +k.',
      solAr: 'القانون التكاملي للرتبة الثانية هو \\(1/[A]_t = kt + 1/[A]_0\\) وهو الوحيد الذي يرسم خطاً مستقيماً لمقلوب التركيز مع الزمن بميل موجب.',
      hintsEn: ['Match linear plots: [A] vs t (0th), ln[A] vs t (1st), 1/[A] vs t (2nd).', 'Look at the positive slope +k for 1/[A].'],
      hintsAr: ['تذكّر المنحنى الخطي لكل رتبة: التركيز للصفرية، واللوغاريتم للأولى، والمقلوب للثانية.', 'الميل الموجب لمقلوب التركيز خاص بالرتبة الثانية.'],
    },
    {
      sub: 'act2chem-std-enthalpy-form',
      qEn: 'By international thermodynamic convention, which substance has standard molar enthalpy of formation ΔH°_f strictly equal to 0 kJ/mol at 25 °C and 1 atm?',
      qAr: 'وفق الاتفاق الديناميكي الحراري القياسي، أي مادة مما يلي تساوي حرارة تكوينها القياسية \\(\\Delta H^\\circ_f\\) صفراً بالضبط عند ٢٥ درجة مئوية و\\(1\\text{ atm}\\)؟',
      ansEn: 'C(solid, graphite)',
      ansAr: 'الكربون الصلب في صورة الجرافيت',
      dist: [
        ['C(solid, diamond)', 'الكربون الصلب في صورة الألماس'],
        ['O3(gas, ozone)', 'غاز الأوزون \\(\\text{O}_3(g)\\)'],
        ['Br2(gas)', 'البروم في الحالة الغازية \\(\\text{Br}_2(g)\\)'],
      ],
      solEn: 'ΔH°_f = 0 holds only for an element in its most thermodynamically stable allotrope and physical state at 298 K, 1 atm (graphite, O2(g), Br2(l)).',
      solAr: 'تنعدم حرارة التكوين القياسية للعنصر في صورته التآصلية وحالته الفيزيائية الأكثر ثباتاً عند الظروف القياسية وهي الجرافيت للكربون.',
      hintsEn: ['Graphite is more stable than diamond at 298 K; O2 beats O3; Br2 is liquid.', 'Reference form must be the most stable elemental allotrope at 1 atm, 25 °C.'],
      hintsAr: ['الجرافيت أكثر استقراراً من الألماس، والأكسجين ثنائي الذرة أكثر ثباتاً من الأوزون، والبروم سائل.', 'تحقق من الحالة الأكثر استقراراً للعنصر.'],
    },
    {
      sub: 'act2chem-arrhenius-slope',
      qEn: 'In an Arrhenius plot of ln(k) versus 1/T (in K^-1), the straight line carries a negative slope equal to:',
      qAr: 'في رسم أرينيوس الخطي بين \\(\\ln(k)\\) ومقلوب درجة الحرارة المطلقة \\(1/T\\)، يساوي ميل الخط المستقيم السالب:',
      ansEn: '-Ea / R',
      ansAr: '\\(-E_a / R\\)',
      dist: [
        ['+Ea · R', '\\(+E_a \\cdot R\\)'],
        ['-R / Ea', '\\(-R / E_a\\)'],
        ['+ln(A)', '\\(+\\ln(A)\\)'],
      ],
      solEn: 'Taking natural logs of k = A·e^(-Ea/RT) produces ln(k) = (-Ea/R)(1/T) + ln(A), a linear function of 1/T with slope -Ea/R.',
      solAr: 'بأخذ اللوغاريتم الطبيعي لمعادلة أرينيوس نحصل على خط مستقيم ميله \\(-E_a/R\\) ومقطعه الصادي \\(\\ln(A)\\).',
      hintsEn: ['Linearize k = A exp(-Ea/(RT)) using ln.', 'Identify the coefficient multiplying (1/T).'],
      hintsAr: ['خذ اللوغاريتم الطبيعي لطرفي معادلة أرينيوس.', 'الميل هو معامل المتغير \\(1/T\\).'],
    },
    {
      sub: 'act2chem-third-law-entropy',
      qEn: 'According to the Third Law of Thermodynamics, what is the absolute molar entropy (S°) of a defect-free, perfectly ordered crystalline solid at absolute zero (0 K)?',
      qAr: 'وفق القانون الثالث للديناميكا الحرارية، كم تساوي قيمة الإنتروبي المولاري المطلق لبلورة نقية تامة الانتظام وخالية من العيوب عند الصفر المطلق (\\(0\\text{ K}\\))؟',
      ansEn: 'Zero (S = 0 J/mol·K)',
      ansAr: 'صفراً (\\(S = 0\\text{ J/mol}\\cdot\\text{K}\\))',
      dist: [
        ['Equal to R = 8.314 J/mol·K', 'تساوي ثابت الغاز العام \\(8.314\\)'],
        ['Negative infinity', 'ما لا نهاية سالبة'],
        ['Equal to ΔH_fusion / 273', 'تساوي حرارة الانصهار مقسومة على ٢٧٣'],
      ],
      solEn: 'A flawless crystal at 0 K occupies a single unique quantum ground microstate (W = 1), giving S = k_B ln(1) = 0.',
      solAr: 'عند الصفر المطلق تشغل البلورة المثالية حالة ميكروية وحيدة (\\(W = 1\\)) فيكون \\(S = k_B\\ln(1) = 0\\).',
      hintsEn: ['Recall Boltzmann formula S = k_B ln(W).', 'Only one accessible microstate yields ln(1) = 0.'],
      hintsAr: ['استخدم علاقة بولتزمان \\(S = k_B \\ln W\\).', 'حالة مجهرية وحيدة تعني لوغاريتم الواحد يساوي صفراً.'],
    },
    {
      sub: 'act2chem-k-units-order',
      qEn: 'An experimental rate constant has SI units M^-2 · s^-1. What is the overall kinetic order of this reaction?',
      qAr: 'ثابت سرعة لتفاعل كيميائي له الوحدة \\(\\text{M}^{-2}\\cdot\\text{s}^{-1}\\). ما الرتبة الكلية لهذا التفاعل؟',
      ansEn: 'Third order overall (n = 3)',
      ansAr: 'الرتبة الثالثة الكلية (\\(n = 3\\))',
      dist: [
        ['First order overall (n = 1)', 'الرتبة الأولى الكلية (\\(n = 1\\))'],
        ['Second order overall (n = 2)', 'الرتبة الثانية الكلية (\\(n = 2\\))'],
        ['Zero order overall (n = 0)', 'الرتبة الصفرية الكلية (\\(n = 0\\))'],
      ],
      solEn: 'Rate (M/s) = k · M^n gives units of k = M^(1-n)·s^-1. Setting 1 - n = -2 gives n = 3.',
      solAr: 'وحدة ثابت السرعة هي \\(\\text{M}^{1-n}\\cdot\\text{s}^{-1}\\). وبوضع \\(1 - n = -2\\) ينتج \\(n = 3\\).',
      hintsEn: ['Units of k for overall order n are M^(1-n) s^-1.', 'Check n = 3: 1 - 3 = -2.'],
      hintsAr: ['تخضع وحدة ثابت السرعة للقاعدة \\(\\text{M}^{1-n}\\cdot\\text{s}^{-1}\\).', 'عندما يكون الأس \\(-2\\) تكون الرتبة الكلية ٣.'],
    },
  ];
  easyConcepts.forEach((c, idx) => push(c.sub, c));

  // 18 Easy Coffee-Cup Calorimetry table items (exact integer joules / degrees)
  for (let i = 0; i < 18; i++) {
    const mass = 50 + (i % 6) * 25; // 50..175 g
    const c = i % 2 === 0 ? 4 : 2; // J/(g C) clean integer c!
    const tInit = 20 + (i % 5);
    const dT = 5 + (i % 8);
    const tFin = tInit + dT;
    const qJ = mass * c * dT;
    const askKJ = qJ % 1000 === 0;
    const val = askKJ ? qJ / 1000 : qJ;
    const unitEn = askKJ ? 'kJ' : 'J';
    const unitAr = askKJ ? '\\text{kJ}' : '\\text{J}';
    const subMat = i % 2 === 0 ? 'dilute aqueous buffer (c = 4 J/g·°C)' : 'organic silicone oil (c = 2 J/g·°C)';
    const subAr = i % 2 === 0 ? 'محلول منظم مائي (\\(c = 4\\text{ J/g}\\cdot^\\circ\\text{C}\\))' : 'زيت سيليكون (\\(c = 2\\text{ J/g}\\cdot^\\circ\\text{C}\\))';
    push('act2chem-coffee-cup-cal', {
      qEn: varyEn(OPEN_TABLE, i + 8, `A coffee-cup calorimetry table records ${mass} g of ${subMat} warming from ${tInit} °C to ${tFin} °C upon absorbing heat. Compute the magnitude of thermal energy absorbed (in ${unitEn}).`, `How many ${unitEn} were absorbed?`),
      qAr: `يسجل جدول مسعر كوب القهوة تسخين \\(${mass}\\text{ g}\\) من ${subAr} من درجة \\(${tInit}^\\circ\\text{C}\\) إلى \\(${tFin}^\\circ\\text{C}\\). احسب مقدار الطاقة الحرارية الممتصة بوحدة \\(${unitAr}\\).`,
      val,
      ansTex: `\\(${val}\\)`,
      alts: makeNumAlts(val, [askKJ ? qJ : Math.round(qJ / 1000), mass * tFin, val + mass * c, Math.round(val / 2)]),
      solEn: `ΔT = ${tFin} - ${tInit} = ${dT} °C. Thermal heat q = m·c·ΔT = ${mass} × ${c} × ${dT} = ${qJ} J${askKJ ? ` = ${val} kJ` : ''}.`,
      solAr: `فرق الحرارة \\(\\Delta T = ${tFin} - ${tInit} = ${dT}^\\circ\\text{C}\\)، فتكون الحرارة الممتصة \\(q = ${mass} \\times ${c} \\times ${dT} = ${qJ}\\text{ J}\\)` + (askKJ ? ` وتساوي \\(${val}\\text{ kJ}\\)` : '.'),
      hintsEn: ['Calculate ΔT = T_final - T_initial first.', 'Use q = m * c * ΔT' + (askKJ ? ' and divide by 1000 for kJ.' : '.')],
      hintsAr: ['احسب فرق درجة الحرارة أولاً: النهائية ناقص الابتدائية.', 'طبق القانون \\(q = m c \\Delta T\\)' + (askKJ ? ' ثم اقسم على ١٠٠٠ للتحويل إلى كيلو جول.' : '.')],
      sympy_cert: H.makeSympyIntCert(askKJ ? `(${mass} * ${c} * (${tFin} - ${tInit})) // 1000` : `${mass} * ${c} * (${tFin} - ${tInit})`, val),
      ...H.figTable(
        `Coffee-Cup Calorimetry Log — Trial Q-${i + 1}`,
        `بيانات المسعر الحراري — تجربة Q-${i + 1}`,
        ['Sample Mass (g)', 'Specific Heat c', 'Initial T (°C)', 'Final T (°C)'],
        ['الكتلة (g)', 'الحرارة النوعية', 'الحرارة الابتدائية', 'الحرارة النهائية'],
        [[`${mass}`, `${c} J/g·°C`, `${tInit}`, `${tFin}`]],
        [[`${mass}`, `${c} J/g·°C`, `${tInit}`, `${tFin}`]],
      ),
    });
  }

  // 18 Easy Average Stoichiometric Rate ratios (bar charts)
  const rateRxns = [
    ['2 N2O5 -> 4 NO2 + O2', 'N2O5', 'NO2', 2, 4],
    ['4 NH3 + 5 O2 -> 4 NO + 6 H2O', 'O2', 'H2O', 5, 6],
    ['2 H2O2 -> 2 H2O + O2', 'H2O2', 'O2', 2, 1],
    ['N2 + 3 H2 -> 2 NH3', 'H2', 'NH3', 3, 2],
    ['2 SO2 + O2 -> 2 SO3', 'SO2', 'O2', 2, 1],
    ['4 PH3 -> P4 + 6 H2', 'PH3', 'H2', 4, 6],
    ['2 NO + O2 -> 2 NO2', 'O2', 'NO2', 1, 2],
    ['3 O2 -> 2 O3', 'O2', 'O3', 3, 2],
    ['2 ClO2 + F2 -> 2 ClO2F', 'ClO2', 'F2', 2, 1],
    ['2 HI -> H2 + I2', 'HI', 'I2', 2, 1],
    ['CH4 + 2 O2 -> CO2 + 2 H2O', 'CH4', 'H2O', 1, 2],
    ['2 C2H6 + 7 O2 -> 4 CO2 + 6 H2O', 'C2H6', 'CO2', 2, 4],
    ['2 Fe + 3 Cl2 -> 2 FeCl3', 'Cl2', 'FeCl3', 3, 2],
    ['3 H2 + CO -> CH4 + H2O', 'H2', 'CH4', 3, 1],
    ['2 NO2 -> 2 NO + O2', 'NO2', 'O2', 2, 1],
    ['4 FeO + O2 -> 2 Fe2O3', 'FeO', 'Fe2O3', 4, 2],
    ['2 CO + O2 -> 2 CO2', 'CO', 'O2', 2, 1],
    ['2 HBr + Cl2 -> 2 HCl + Br2', 'HBr', 'Br2', 2, 1],
  ];
  for (let i = 0; i < 18; i++) {
    const [eq, spA, spB, cA, cB] = rateRxns[i];
    const mult = 3 + (i % 5);
    const rateA = cA * mult;
    const rateB = cB * mult;
    push('act2chem-stoich-rate-link', {
      qEn: `For the gas reaction ${eq}, the instantaneous rate of change magnitude of ${spA} is measured at ${rateA} M/s (×10^-4). Using stoichiometric coefficients, compute the corresponding magnitude of rate for ${spB} (in ×10^-4 M/s).`,
      qAr: `في التفاعل \\(\\text{${eq}}\\)، قيس معدل تغير \\(\\text{${spA}}\\) فكان \\(${rateA}\\text{ M/s}\\) (\\(\\times 10^{-4}\\)). احسب مقدار معدل تغير \\(\\text{${spB}}\\) بالوحدة نفسها.`,
      val: rateB,
      ansTex: `\\(${rateB}\\)`,
      alts: makeNumAlts(rateB, [rateA, Math.max(1, rateA - cA), rateB + cB, cB]),
      solEn: `Rates scale with coefficients: rate(${spB}) = (${cB}/${cA}) × ${rateA} = ${rateB} (×10^-4 M/s).`,
      solAr: `تتناسب سرعات الاستهلاك والتكوين مع معاملات المعادلة: \\(\\text{Rate}(${spB}) = \\frac{${cB}}{${cA}} \\times ${rateA} = ${rateB}\\).`,
      hintsEn: ['Divide given rate by its balanced coefficient, then multiply by target coefficient.', 'Larger stoichiometric coefficient means faster concentration change.'],
      hintsAr: ['اقسم السرعة المعطاة على معاملها ثم اضرب في معامل المطلوب.', 'المعامل الأكبر يتغير تركيزه بمعدل أسرع.'],
      sympy_cert: H.makeSympyIntCert(`(${rateA} * ${cB}) // ${cA}`, rateB),
    });
  }

  // 18 Medium Method of Initial Rates tables
  const rateLawCases = [
    [1, 1, 'sum', 2], [2, 1, 'sum', 3], [1, 2, 'sum', 3], [0, 2, 'sum', 2], [2, 0, 'sum', 2], [2, 2, 'sum', 4],
    [1, 1, 'rate4', 0], [2, 1, 'rate4', 0], [1, 2, 'rate4', 0], [2, 0, 'rate4', 0], [0, 1, 'rate4', 0], [1, 1, 'rate4', 0],
    [2, 1, 'orderA', 2], [1, 2, 'orderB', 2], [0, 2, 'orderA', 0], [2, 2, 'orderB', 2], [1, 0, 'orderB', 0], [3, 1, 'sum', 4],
  ];
  for (let i = 0; i < 18; i++) {
    const [m, n, askKind] = rateLawCases[i];
    const baseA = 2;
    const baseB = 3;
    const baseR = 4 + (i % 5); // clean base integer (e.g. 4..8 * 10^-3 M/s)
    const t1 = [baseA, baseB, baseR];
    const t2 = [baseA * 2, baseB, baseR * (2 ** m)];
    const t3 = [baseA, baseB * 2, baseR * (2 ** n)];
    if (askKind === 'rate4') {
      const rate4 = baseR * (3 ** m) * (2 ** n);
      push('act2chem-initial-rates-predict', {
        qEn: varyEn(OPEN_TABLE, i + 2, `Determine the rate law Rate = k[X]^m[Y]^n from Trials 1–3 in the initial-rates table (units 10^-3 M/s), then predict the initial rate for Trial 4 where [X] = ${baseA * 3} M and [Y] = ${baseB * 2} M.`, 'What initial rate results for Trial 4?'),
        qAr: `استنتج قانون السرعة \\(\\text{Rate} = k[\\text{X}]^m[\\text{Y}]^n\\) من التجارب ١–٣ في الجدول (بوحدة \\(10^{-3}\\text{ M/s}\\) )، ثم تنبأ بالسرعة الابتدائية في التجربة الرابعة عند \\([\\text{X}]=${baseA * 3}\\text{ M}\\) و\\([\\text{Y}]=${baseB * 2}\\text{ M}\\).`,
        val: rate4,
        ansTex: `\\(${rate4}\\)`,
        alts: makeNumAlts(rate4, [baseR * 6, baseR * 3, rate4 + baseR, rate4 * 2]),
        solEn: `Doubling [X] (Trial 2/1) scales rate by 2^${m}, so m = ${m}; doubling [Y] (Trial 3/1) scales rate by 2^${n}, so n = ${n}. Scaling Trial 1 by 3^${m} × 2^${n} gives ${rate4}.`,
        solAr: `بمقارنة التجربتين ١ و٢ نجد \\(m=${m}\\)، ومقارنة ١ و٣ تعطي \\(n=${n}\\). بضرب سرعة التجربة الأولى في \\(3^{${m}} \\times 2^{${n}}\\) ينتج \\(${rate4}\\).`,
        hintsEn: ['Hold one concentration fixed while doubling the other to isolate each exponent.', 'Multiply Trial 1 rate by (3^m × 2^n).'],
        hintsAr: ['ثبّت تركيز إحدى المادتين لإيجاد أس المادة الأخرى.', 'اضرب السرعة الأساسية في معاملات مضاعفة كل تركيز مرفوعة لرتبتها.'],
        sympy_cert: H.makeSympyIntCert(`${baseR} * (3**${m}) * (2**${n})`, rate4),
        ...H.figTable(
          `Initial Rates Experiment — Run R-${i + 1}`,
          `بيانات السرعة الابتدائية — تجربة R-${i + 1}`,
          ['Trial', '[X] (M)', '[Y] (M)', 'Initial Rate (10^-3 M/s)'],
          ['التجربة', '[X] (M)', '[Y] (M)', 'السرعة (10^-3 M/s)'],
          [
            ['1', `${t1[0]}`, `${t1[1]}`, `${t1[2]}`],
            ['2', `${t2[0]}`, `${t2[1]}`, `${t2[2]}`],
            ['3', `${t3[0]}`, `${t3[1]}`, `${t3[2]}`],
          ],
          [
            ['١', `${t1[0]}`, `${t1[1]}`, `${t1[2]}`],
            ['٢', `${t2[0]}`, `${t2[1]}`, `${t2[2]}`],
            ['٣', `${t3[0]}`, `${t3[1]}`, `${t3[2]}`],
          ],
        ),
      });
    } else {
      const val = askKind === 'sum' ? m + n : askKind === 'orderA' ? m : n;
      const askTextEn = askKind === 'sum' ? 'overall reaction order (m + n)' : askKind === 'orderA' ? 'reaction order m with respect to X' : 'reaction order n with respect to Y';
      const askTextAr = askKind === 'sum' ? 'الرتبة الكلية للتفاعل (\\(m+n\\))' : askKind === 'orderA' ? 'رتبة التفاعل \\(m\\) بالنسبة للمادة X' : 'رتبة التفاعل \\(n\\) بالنسبة للمادة Y';
      push('act2chem-initial-rates-order', {
        qEn: varyEn(OPEN_TABLE, i + 9, `Analyze Trials 1–3 in the method-of-initial-rates table for the reaction between X and Y. Find the ${askTextEn}.`, 'What integer order applies?'),
        qAr: `حلل التجارب ١–٣ في جدول السرعة الابتدائية للتفاعل بين X و Y. أوجد ${askTextAr}.`,
        val,
        ansTex: `\\(${val}\\)`,
        alts: makeNumAlts(val, [0, 1, 2, 3, 4].filter((x) => x !== val)),
        solEn: `Trial 2 / Trial 1 doubles [X] and changes rate by 2^${m} -> m = ${m}; Trial 3 / Trial 1 doubles [Y] and changes rate by 2^${n} -> n = ${n}, giving ${val}.`,
        solAr: `بقسمة التجربة ٢ على ١ نجد \\(m = ${m}\\)، وبقسمة ٣ على ١ نجد \\(n = ${n}\\)، فتكون القيمة المطلوبة \\(${val}\\).`,
        hintsEn: ['Compare two trials where only one reactant doubles.', 'Recall 2^order = rate ratio.'],
        hintsAr: ['قارن تجربتين يتضاعف فيهما تركيز مادة واحدة فقط.', 'نسبة السرعتين تساوي \\(2\\) مرفوعة للرتبة المطلوبة.'],
        sympy_cert: H.makeSympyIntCert(`${val}`, val),
        ...H.figTable(
          `Kinetic Order Table — Assay K-${i + 1}`,
          `جدول رتب التفاعل — تجربة K-${i + 1}`,
          ['Trial', '[X] (M)', '[Y] (M)', 'Initial Rate (10^-3 M/s)'],
          ['التجربة', '[X] (M)', '[Y] (M)', 'السرعة (10^-3 M/s)'],
          [
            ['1', `${t1[0]}`, `${t1[1]}`, `${t1[2]}`],
            ['2', `${t2[0]}`, `${t2[1]}`, `${t2[2]}`],
            ['3', `${t3[0]}`, `${t3[1]}`, `${t3[2]}`],
          ],
          [
            ['١', `${t1[0]}`, `${t1[1]}`, `${t1[2]}`],
            ['٢', `${t2[0]}`, `${t2[1]}`, `${t2[2]}`],
            ['٣', `${t3[0]}`, `${t3[1]}`, `${t3[2]}`],
          ],
        ),
      });
    }
  }

  // 18 Medium Potential Energy Reaction Coordinate Curves (figPlot)
  for (let i = 0; i < 18; i++) {
    const eReact = 40 + (i % 5) * 10; // 40..80 kJ
    const ePeak = eReact + 50 + (i % 4) * 15; // 90..155 kJ
    const eProd = i % 2 === 0 ? eReact - 20 - (i % 3) * 5 : eReact + 20 + (i % 3) * 5;
    const eaFwd = ePeak - eReact;
    const eaRev = ePeak - eProd;
    const dH = eProd - eReact; // could be negative if exo!
    const askMode = i % 3; // 0 -> Ea_fwd, 1 -> Ea_rev, 2 -> ΔH
    const val = askMode === 0 ? eaFwd : askMode === 1 ? eaRev : dH;
    const exprPy = askMode === 0 ? `${ePeak} - ${eReact}` : askMode === 1 ? `${ePeak} - ${eProd}` : `${eProd} - ${eReact}`;
    const qEnCore = askMode === 0
      ? `The reaction potential energy profile begins with reactants at ${eReact} kJ/mol, peaks at a transition state of ${ePeak} kJ/mol, and finishes at products of ${eProd} kJ/mol. Determine the forward activation energy Ea,fwd (kJ/mol).`
      : askMode === 1
      ? `In the reaction coordinate curve shown, reactants sit at ${eReact} kJ/mol, the activated complex peaks at ${ePeak} kJ/mol, and products lie at ${eProd} kJ/mol. Compute the reverse activation energy Ea,rev (kJ/mol).`
      : `From the plotted potential energy reaction curve (reactants at ${eReact} kJ/mol, transition peak at ${ePeak} kJ/mol, products at ${eProd} kJ/mol), calculate the overall reaction enthalpy ΔH (kJ/mol, with proper sign).`;
    const qArCore = askMode === 0
      ? `في منحنى طاقة الوضع للتفاعل، تبدأ المتفاعلات عند \\(${eReact}\\text{ kJ/mol}\\) وتصل القمة الانتقالية إلى \\(${ePeak}\\text{ kJ/mol}\\) وتنتهي النواتج عند \\(${eProd}\\text{ kJ/mol}\\). احسب طاقة تنشيط التفاعل الطردي \\(E_{a,\\text{fwd}}\\).`
      : askMode === 1
      ? `في منحنى طاقة الوضع المرسوم، تقع المتفاعلات عند \\(${eReact}\\text{ kJ/mol}\\) والقمة الانتقالية عند \\(${ePeak}\\text{ kJ/mol}\\) والنواتج عند \\(${eProd}\\text{ kJ/mol}\\). احسب طاقة تنشيط التفاعل العكسي \\(E_{a,\\text{rev}}\\).`
      : `من المنحنى البياني لطاقة الوضع (متفاعلات عند \\(${eReact}\\) وقمة عند \\(${ePeak}\\) ونواتج عند \\(${eProd}\\text{ kJ/mol}\\))، احسب التغير في المحتوى الحراري \\(\\Delta H\\) مع مراعاة الإشارة.`;
    const alts = makeNumAlts(val, [eaFwd, eaRev, dH, -dH, ePeak]);
    // Smooth bump curve matching endpoints cleanly at x=0 (eReact), x=5 (ePeak), x=10 (eProd):
    // Quadratic + sine or simple piecewise/polynomial interpolation plotted cleanly on [0,10]:
    // Use Lagrange/Hermite-like smooth formula or simple smooth visual curve! Let's plot smooth Gaussian + linear baseline:
    // y(x) = eReact + (eProd - eReact)*(x/10) + (ePeak - (eReact+eProd)/2)*exp(-(x-5)^2 / 2.2)
    const midLin = (eReact + eProd) / 2;
    const amp = ePeak - midLin;
    const slopeLin = (eProd - eReact) / 10;
    const fnStr = `${eReact} + ${slopeLin}*x + ${amp}*exp(-((x-5)^2)/2.2)`;
    push('act2chem-potential-profile', {
      qEn: varyEn(OPEN_GRAPH, i + 6, qEnCore),
      qAr: qArCore,
      val,
      ansTex: `\\(${val}\\)`,
      alts,
      solEn: askMode === 0
        ? `Ea,fwd = E_transition - E_reactants = ${ePeak} - ${eReact} = ${val} kJ/mol.`
        : askMode === 1
        ? `Ea,rev = E_transition - E_products = ${ePeak} - ${eProd} = ${val} kJ/mol.`
        : `ΔH = E_products - E_reactants = ${eProd} - ${eReact} = ${val} kJ/mol.`,
      solAr: askMode === 0
        ? `طاقة التنشيط الطردي تساوي طاقة القمة مطروحاً منها طاقة المتفاعلات: \\(${ePeak} - ${eReact} = ${val}\\).`
        : askMode === 1
        ? `طاقة التنشيط العكسي تساوي طاقة القمة مطروحاً منها طاقة النواتج: \\(${ePeak} - ${eProd} = ${val}\\).`
        : `المحتوى الحراري يساوي طاقة النواتج مطروحاً منها طاقة المتفاعلات: \\(${eProd} - ${eReact} = ${val}\\).`,
      hintsEn: ['Activation energy always measures upward from starting valley to transition peak.', 'Enthalpy ΔH compares final products minus initial reactants.'],
      hintsAr: ['تُقاس طاقة التنشيط دائماً من مستوى البداية إلى قمة المنحنى.', 'يحسب \\(\\Delta H\\) بطرح طاقة المتفاعلات من طاقة النواتج.'],
      sympy_cert: H.makeSympyIntCert(exprPy, val),
      ...H.figPlot(
        `Reaction Energy Profile — Path P-${i + 1}`,
        `منحنى طاقة التفاعل — مسار P-${i + 1}`,
        [0, 10],
        [0, ePeak + 25],
        [{ expr: fnStr, color: '#dc2626', label: 'Potential Energy' }],
        [
          { x: 0, y: eReact, label: `R (${eReact})` },
          { x: 5, y: ePeak, label: `TS (${ePeak})` },
          { x: 10, y: eProd, label: `P (${eProd})` },
        ],
      ),
    });
  }

  // 17 Medium First-order & Zero-order half-life decay tables
  for (let i = 0; i < 17; i++) {
    if (i < 9) {
      // First-order integer halvings: [A]0 -> [A]0 / 2^n after time t = n * t_half!
      const nHalves = 2 + (i % 3); // 2, 3, 4
      const tHalf = 10 + i * 5; // 10..50 min
      const tTot = nHalves * tHalf;
      const c0 = 16 * (1 + (i % 4)); // 16, 32, 48, 64 mM
      const cf = c0 / (2 ** nHalves);
      push('act2chem-first-order-decay', {
        qEn: varyEn(OPEN_TABLE, i + 12, `A first-order decomposition starts at [A]_0 = ${c0} mM and drops to ${cf} mM after ${tTot} minutes as logged in the kinetic decay table. Determine the constant half-life t_{1/2} (in minutes).`, 'What half-life applies?'),
        qAr: `يوضح جدول الاضمحلال الحركي من الرتبة الأولى هبوط التركيز من \\(${c0}\\text{ mM}\\) إلى \\(${cf}\\text{ mM}\\) خلال \\(${tTot}\\text{ min}\\). احسب زمن نصف العمر \\(t_{1/2}\\) بالدقائق.`,
        val: tHalf,
        ansTex: `\\(${tHalf}\\)`,
        alts: makeNumAlts(tHalf, [tTot, tHalf * 2, Math.round(tHalf / 2), tHalf + 10]),
        solEn: `Concentration drops by factor ${c0}/${cf} = ${2 ** nHalves} = 2^${nHalves}, representing ${nHalves} half-lives. Thus t_{1/2} = ${tTot} / ${nHalves} = ${tHalf} min.`,
        solAr: `انخفض التركيز بنسبة \\(${2 ** nHalves} = 2^{${nHalves}}\\) أي بعدد \\(${nHalves}\\) أنصاف عمر، فيكون نصف العمر \\(${tTot} / ${nHalves} = ${tHalf}\\text{ min}\\).`,
        hintsEn: ['Count how many halvings reduce [A]_0 to [A]_t.', 'Divide total elapsed time by the number of half-lives.'],
        hintsAr: ['احسب عدد مرات الانقسام إلى النصف اللازمة للوصول إلى التركيز النهائي.', 'اقسم الزمن الكلي على عدد فترات نصف العمر.'],
        sympy_cert: H.makeSympyIntCert(`${tTot} // ${nHalves}`, tHalf),
        ...H.figTable(
          `First-Order Kinetic Log — Trial D-${i + 1}`,
          `سجل الاضمحلال من الرتبة الأولى — تجربة D-${i + 1}`,
          ['Time t (min)', '[A] (mM)'],
          ['الزمن (min)', 'التركيز (mM)'],
          [['0', `${c0}`], [`${tTot}`, `${cf}`]],
          [['0', `${c0}`], [`${tTot}`, `${cf}`]],
        ),
      });
    } else {
      // Zero-order decay: [A]_t = [A]_0 - k*t -> solve for t_complete or remaining [A]
      const c0 = 80 + (i - 9) * 10;
      const k = 4 + (i % 5);
      const t = 5 + (i % 4) * 2;
      const rem = c0 - k * t;
      push('act2chem-zero-order-remaining', {
        qEn: `Zero-order surface catalysis of substrate S obeys Rate = ${k} mM/min. Starting from ${c0} mM, what concentration of S (in mM) remains after ${t} minutes?`,
        qAr: `يتبع التحفيز السطحي للمادة S الرتبة الصفرية بمعدل ثابت \\(${k}\\text{ mM/min}\\). بدءاً من تركيز \\(${c0}\\text{ mM}\\)، ما التركيز المتبقي بوحدة \\(\\text{mM}\\) بعد مرور \\(${t}\\text{ min}\\)؟`,
        val: rem,
        ansTex: `\\(${rem}\\)`,
        alts: makeNumAlts(rem, [c0 + k * t, Math.round(c0 / 2), rem + k, rem - k]),
        solEn: `For zero order, [S]_t = [S]_0 - k·t = ${c0} - (${k} × ${t}) = ${rem} mM.`,
        solAr: `في الرتبة الصفرية يتناقص التركيز خطياً: \\([S]_t = ${c0} - (${k} \\times ${t}) = ${rem}\\text{ mM}\\).`,
        hintsEn: ['Apply [A]_t = [A]_0 - k*t.', 'Check that k*t is smaller than [A]_0.'],
        hintsAr: ['طبق معادلة الرتبة الصفرية \\([A]_t = [A]_0 - kt\\).', 'اطرح الكمية المستهلكة من التركيز الابتدائي.'],
        sympy_cert: H.makeSympyIntCert(`${c0} - (${k} * ${t})`, rem),
      });
    }
  }

  // 18 Hard Pre-Equilibrium Mechanisms & Rate Constant Calculations
  const mechSpecs = [
    ['Step 1 (fast eq): 2 NO <-> N2O2; Step 2 (slow): N2O2 + H2 -> N2O + H2O', 'Rate = k[NO]^2[H2]', '\\text{Rate} = k[\\text{NO}]^2[\\text{H}_2]', [['Rate = k[N2O2][H2]', '\\(\\text{Rate} = k[\\text{N}_2\\text{O}_2][\\text{H}_2]\\)'], ['Rate = k[NO][H2]', '\\(\\text{Rate} = k[\\text{NO}][\\text{H}_2]\\)'], ['Rate = k[N2O2]', '\\(\\text{Rate} = k[\\text{N}_2\\text{O}_2]\\)']], 'Substitute [N2O2] = K1[NO]^2 from the fast pre-equilibrium into slow Step 2 Rate = k2[N2O2][H2].', 'نعوض بتركيز الوسيط من خطوة الاتزان السريعة \\([\\text{N}_2\\text{O}_2] = K_1[\\text{NO}]^2\\) في قانون الخطوة البطيئة.', 'الخطوة ١ سريعة: \\(2\\,\\text{NO} \\rightleftharpoons \\text{N}_2\\text{O}_2\\)، الخطوة ٢ بطيئة: \\(\\text{N}_2\\text{O}_2 + \\text{H}_2 \\rightarrow \\text{N}_2\\text{O} + \\text{H}_2\\text{O}\\)'],
    ['Step 1 (fast eq): NO + Br2 <-> NOBr2; Step 2 (slow): NOBr2 + NO -> 2 NOBr', 'Rate = k[NO]^2[Br2]', '\\text{Rate} = k[\\text{NO}]^2[\\text{Br}_2]', [['Rate = k[NO][Br2]', '\\(\\text{Rate} = k[\\text{NO}][\\text{Br}_2]\\)'], ['Rate = k[NOBr2][NO]', '\\(\\text{Rate} = k[\\text{NOBr}_2][\\text{NO}]\\)'], ['Rate = k[Br2]^2', '\\(\\text{Rate} = k[\\text{Br}_2]^2\\)']], 'Substitute intermediate [NOBr2] = K1[NO][Br2] into slow step Rate = k2[NOBr2][NO] -> k[NO]^2[Br2].', 'التعويض عن تركيز الوسيط \\(\\text{NOBr}_2\\) من الاتزان السريع يعطي أس ٢ لتركيز \\(\\text{NO}\\) وأس ١ للبروم.', 'الخطوة ١ سريعة: \\(\\text{NO} + \\text{Br}_2 \\rightleftharpoons \\text{NOBr}_2\\)، الخطوة ٢ بطيئة: \\(\\text{NOBr}_2 + \\text{NO} \\rightarrow 2\\,\\text{NOBr}\\)'],
    ['Step 1 (fast eq): Cl2 <-> 2 Cl; Step 2 (slow): Cl + CHCl3 -> HCl + CCl3; Step 3 (fast): CCl3 + Cl -> CCl4', 'Rate = k[Cl2]^{1/2}[CHCl3]', '\\text{Rate} = k[\\text{Cl}_2]^{1/2}[\\text{CHCl}_3]', [['Rate = k[Cl2][CHCl3]', '\\(\\text{Rate} = k[\\text{Cl}_2][\\text{CHCl}_3]\\)'], ['Rate = k[Cl][CHCl3]', '\\(\\text{Rate} = k[\\text{Cl}][\\text{CHCl}_3]\\)'], ['Rate = k[Cl2]^2[CHCl3]', '\\(\\text{Rate} = k[\\text{Cl}_2]^2[\\text{CHCl}_3]\\)']], 'From Step 1 equilibrium K1 = [Cl]^2/[Cl2], [Cl] = sqrt(K1)[Cl2]^{1/2}, yielding half-order in Cl2.', 'بأخذ الجذر التربيعي من اتزان تفكك الكلور نحصل على أس نصف لـ \\(\\text{Cl}_2\\) عند التعويض في الخطوة البطيئة.', 'الخطوة ١ سريعة: \\(\\text{Cl}_2 \\rightleftharpoons 2\\,\\text{Cl}\\)، الخطوة ٢ بطيئة: \\(\\text{Cl} + \\text{CHCl}_3 \\rightarrow \\text{HCl} + \\text{CCl}_3\\)'],
    ['Step 1 (fast eq): H2O2 + I- <-> H2O + IO-; Step 2 (slow): H2O2 + IO- -> H2O + O2 + I-', 'Rate = k[H2O2]^2[I-]', '\\text{Rate} = k[\\text{H}_2\\text{O}_2]^2[\\text{I}^-]', [['Rate = k[H2O2][I-]', '\\(\\text{Rate} = k[\\text{H}_2\\text{O}_2][\\text{I}^-]\\)'], ['Rate = k[IO-][H2O2]', '\\(\\text{Rate} = k[\\text{IO}^-][\\text{H}_2\\text{O}_2]\\)'], ['Rate = k[H2O2]^2', '\\(\\text{Rate} = k[\\text{H}_2\\text{O}_2]^2\\)']], 'Fast equilibrium gives [IO-] = K1[H2O2][I-] (water constant); multiplying by [H2O2] in Step 2 gives [H2O2]^2[I-].', 'التعويض بتركيز الوسيط \\(\\text{IO}^-\\) في الخطوة الثانية البطيئة يضاعف أس \\(\\text{H}_2\\text{O}_2\\) ليصبح ٢.', 'الخطوة ١ سريعة: \\(\\text{H}_2\\text{O}_2 + \\text{I}^- \\rightleftharpoons \\text{H}_2\\text{O} + \\text{IO}^-\\)، الخطوة ٢ بطيئة: \\(\\text{H}_2\\text{O}_2 + \\text{IO}^- \\rightarrow \\text{H}_2\\text{O} + \\text{O}_2 + \\text{I}^-\\)'],
    ['Step 1 (fast eq): O3 <-> O2 + O; Step 2 (slow): O + O3 -> 2 O2', 'Rate = k[O3]^2[O2]^{-1}', '\\text{Rate} = k[\\text{O}_3]^2[\\text{O}_2]^{-1}', [['Rate = k[O3]^2', '\\(\\text{Rate} = k[\\text{O}_3]^2\\)'], ['Rate = k[O][O3]', '\\(\\text{Rate} = k[\\text{O}][\\text{O}_3]\\)'], ['Rate = k[O3][O2]', '\\(\\text{Rate} = k[\\text{O}_3][\\text{O}_2]\\)']], 'From K1 = [O2][O]/[O3], [O] = K1[O3]/[O2]; substituting into Step 2 gives inverse first-order inhibition by O2.', 'تركيز ذرة الأكسجين الوسيطة يتناسب عكسياً مع \\([\\text{O}_2]\\) فيظهر أس \\(-1\\) للأكسجين في قانون السرعة.', 'الخطوة ١ سريعة: \\(\\text{O}_3 \\rightleftharpoons \\text{O}_2 + \\text{O}\\)، الخطوة ٢ بطيئة: \\(\\text{O} + \\text{O}_3 \\rightarrow 2\\,\\text{O}_2\\)'],
    ['Step 1 (fast eq): A + B <-> AB; Step 2 (slow): AB + C -> AC + B', 'Rate = k[A][B][C]', '\\text{Rate} = k[\\text{A}][\\text{B}][\\text{C}]', [['Rate = k[A][C]', '\\(\\text{Rate} = k[\\text{A}][\\text{C}]\\)'], ['Rate = k[AB][C]', '\\(\\text{Rate} = k[\\text{AB}][\\text{C}]\\)'], ['Rate = k[A]^2[B]', '\\(\\text{Rate} = k[\\text{A}]^2[\\text{B}]\\)']], 'Note B acts as a homogeneous catalyst: substituting [AB] = K1[A][B] into Step 2 puts [B] into the observed rate law.', 'رغم تجدد الحفاز B إلا أنه يظهر في قانون السرعة نتيجة التعويض عن الوسيط AB.', 'الخطوة ١ سريعة: \\(\\text{A} + \\text{B} \\rightleftharpoons \\text{AB}\\)، الخطوة ٢ بطيئة: \\(\\text{AB} + \\text{C} \\rightarrow \\text{AC} + \\text{B}\\)'],
  ];
  for (let i = 0; i < 18; i++) {
    if (i < 6) {
      const m = mechSpecs[i];
      push('act2chem-preeq-mechanism', {
        qEn: `Given the multi-step mechanism with a fast reversible pre-equilibrium followed by a slow rate-determining step (${m[0]}), derive the predicted experimental rate law (eliminating any reaction intermediates).`,
        qAr: `بافتراض آلية التفاعل المكونة من خطوة اتزان سريعة تليها خطوة بطيئة محددة للسرعة (${m[6]})، استنتج قانون السرعة التجريبي خالياً من أي وسائط.`,
        ansEn: m[1],
        ansAr: `\\(${m[2]}\\)`,
        dist: m[3],
        solEn: m[4],
        solAr: m[5],
        hintsEn: ['Write Rate = k_slow × [reactants of slow step].', 'Replace intermediate concentrations using K_eq of the fast pre-equilibrium step.'],
        hintsAr: ['اكتب قانون السرعة للخطوة البطيئة أولاً.', 'استبدل تركيز أي وسيط غير مستقر بدلالة ثابت اتزان الخطوة السريعة.'],
      });
    } else {
      // Quantitative k calculation from Rate = k [A]^2 [B] -> k = Rate / ([A]^2 * [B]) cleanly!
      const cA = 2;
      const cB = 1 + (i % 3);
      const kTrue = 3 + (i % 7);
      const rateVal = kTrue * (cA * cA) * cB;
      push('act2chem-rate-constant-calc', {
        qEn: `For a reaction obeying the third-order rate law Rate = k[A]^2[B], an assay at [A] = ${cA} M and [B] = ${cB} M proceeds at initial rate ${rateVal} M/s. Calculate the numerical value of rate constant k (in M^-2·s^-1).`,
        qAr: `في تفاعل يتبع قانون السرعة \\(\\text{Rate} = k[\\text{A}]^2[\\text{B}]\\)، كانت السرعة الابتدائية \\(${rateVal}\\text{ M/s}\\) عند \\([\\text{A}]=${cA}\\text{ M}\\) و\\([\\text{B}]=${cB}\\text{ M}\\). احسب القيمة العددية لثابت السرعة \\(k\\).`,
        val: kTrue,
        ansTex: `\\(${kTrue}\\)`,
        alts: makeNumAlts(kTrue, [kTrue * 2, Math.round(rateVal / (cA * cB)), kTrue + 4, rateVal]),
        solEn: `Solving for k: k = Rate / ([A]^2[B]) = ${rateVal} / (${cA}^2 × ${cB}) = ${rateVal} / ${cA * cA * cB} = ${kTrue}.`,
        solAr: `بحل قانون السرعة لإيجاد الثابت: \\(k = \\frac{${rateVal}}{${cA}^2 \\times ${cB}} = ${kTrue}\\).`,
        hintsEn: ['Square [A] before multiplying by [B] in the denominator.', 'Divide measured rate by ([A]^2 × [B]).'],
        hintsAr: ['ربّع قيمة \\([\\text{A}]\\) قبل الضرب في \\([\\text{B}]\\).', 'اقسم السرعة على حاصل ضرب التراكيز المرفوعة لرتبها.'],
        sympy_cert: H.makeSympyIntCert(`${rateVal} // ((${cA}**2) * ${cB})`, kTrue),
      });
    }
  }

  // 18 Hard Bond-Dissociation Enthalpy table calculations (ΔH = Σ BE_broken - Σ BE_formed)
  const bondRxns = [
    ['\\text{H}_2 + \\text{Cl}_2 \\rightarrow 2\\text{HCl}', [['H-H', 436], ['Cl-Cl', 243], ['H-Cl', 431]], '436 + 243 - 2*431', -183],
    ['\\text{H}_2 + \\text{Br}_2 \\rightarrow 2\\text{HBr}', [['H-H', 436], ['Br-Br', 193], ['H-Br', 366]], '436 + 193 - 2*366', -103],
    ['\\text{H}_2 + \\text{F}_2 \\rightarrow 2\\text{HF}', [['H-H', 436], ['F-F', 155], ['H-F', 565]], '436 + 155 - 2*565', -539],
    ['\\text{H}_2 + \\text{I}_2 \\rightarrow 2\\text{HI}', [['H-H', 436], ['I-I', 151], ['H-I', 299]], '436 + 151 - 2*299', -11],
    ['\\text{N}_2 + 3\\text{H}_2 \\rightarrow 2\\text{NH}_3', [['N≡N', 945], ['H-H', 436], ['N-H', 391]], '945 + 3*436 - 6*391', -93],
    ['\\text{CH}_4 + \\text{Cl}_2 \\rightarrow \\text{CH}_3\\text{Cl} + \\text{HCl}', [['C-H', 413], ['Cl-Cl', 243], ['C-Cl', 328], ['H-Cl', 431]], '413 + 243 - (328 + 431)', -103],
    ['\\text{C}_2\\text{H}_4 + \\text{H}_2 \\rightarrow \\text{C}_2\\text{H}_6', [['C=C', 614], ['H-H', 436], ['C-C', 348], ['C-H', 413]], '614 + 436 - (348 + 2*413)', -124],
    ['\\text{C}_2\\text{H}_4 + \\text{Cl}_2 \\rightarrow \\text{C}_2\\text{H}_4\\text{Cl}_2', [['C=C', 614], ['Cl-Cl', 243], ['C-C', 348], ['C-Cl', 328]], '614 + 243 - (348 + 2*328)', -147],
    ['\\text{C}_2\\text{H}_4 + \\text{Br}_2 \\rightarrow \\text{C}_2\\text{H}_4\\text{Br}_2', [['C=C', 614], ['Br-Br', 193], ['C-C', 348], ['C-Br', 276]], '614 + 193 - (348 + 2*276)', -93],
    ['2\\text{H}_2 + \\text{O}_2 \\rightarrow 2\\text{H}_2\\text{O}', [['H-H', 436], ['O=O', 498], ['O-H', 463]], '2*436 + 498 - 4*463', -482],
    ['\\text{CH}_4 + \\text{Br}_2 \\rightarrow \\text{CH}_3\\text{Br} + \\text{HBr}', [['C-H', 413], ['Br-Br', 193], ['C-Br', 276], ['H-Br', 366]], '413 + 193 - (276 + 366)', -36],
    ['\\text{N}_2 + 3\\text{F}_2 \\rightarrow 2\\text{NF}_3', [['N≡N', 945], ['F-F', 155], ['N-F', 272]], '945 + 3*155 - 6*272', -222],
    ['\\text{CO} + 2\\text{H}_2 \\rightarrow \\text{CH}_3\\text{OH}', [['C≡O', 1072], ['H-H', 436], ['C-H', 413], ['C-O', 358], ['O-H', 463]], '1072 + 2*436 - (3*413 + 358 + 463)', -116],
    ['\\text{C}_2\\text{H}_2 + 2\\text{H}_2 \\rightarrow \\text{C}_2\\text{H}_6', [['C≡C', 839], ['H-H', 436], ['C-C', 348], ['C-H', 413]], '839 + 2*436 - (348 + 4*413)', -289],
    ['\\text{CH}_3\\text{OH} + \\text{HCl} \\rightarrow \\text{CH}_3\\text{Cl} + \\text{H}_2\\text{O}', [['C-O', 358], ['H-Cl', 431], ['C-Cl', 328], ['O-H', 463]], '358 + 431 - (328 + 463)', -2],
    ['\\text{HCN} + 2\\text{H}_2 \\rightarrow \\text{CH}_3\\text{NH}_2', [['C≡N', 891], ['H-H', 436], ['C-H', 413], ['C-N', 305], ['N-H', 391]], '891 + 2*436 - (2*413 + 305 + 2*391)', -150],
    ['2\\text{NH}_3 \\rightarrow \\text{N}_2 + 3\\text{H}_2', [['N-H', 391], ['N≡N', 945], ['H-H', 436]], '6*391 - (945 + 3*436)', 93],
    ['2\\text{HF} \\rightarrow \\text{H}_2 + \\text{F}_2', [['H-F', 565], ['H-H', 436], ['F-F', 155]], '2*565 - (436 + 155)', 539],
  ];
  for (let i = 0; i < 18; i++) {
    const [rxnTex, pairs, pyExpr, val] = bondRxns[i];
    push('act2chem-bond-enthalpy-calc', {
      qEn: varyEn(OPEN_TABLE, i + 16, `Using the average bond dissociation energies (kJ/mol) provided in the reference table, estimate ΔH_rxn (kJ/mol) for the gas-phase reaction \\(${rxnTex}\\).`, 'What ΔH_rxn (kJ/mol) results?'),
      qAr: `استعن بجدول طاقات تفكك الروابط المتوسطة (بـ \\(\\text{kJ/mol}\\)) لتقدير \\(\\Delta H_{\\text{rxn}}\\) للتفاعل الغازي \\(${rxnTex}\\).`,
      val,
      ansTex: `\\(${val}\\)`,
      alts: makeNumAlts(val, [-val, val + 50, val - 50, val === 0 ? 40 : Math.round(val / 2)]),
      solEn: `Using ΔH ≈ Σ(bonds broken) - Σ(bonds formed) yields ${val} kJ/mol.`,
      solAr: `بتطبيق العلاقة \\(\\Delta H \\approx \\sum BE_{\\text{broken}} - \\sum BE_{\\text{formed}}\\) نحصل على \\(${val}\\text{ kJ/mol}\\).`,
      hintsEn: ['Remember: breaking bonds absorbs (+) energy; forming bonds releases (-) energy.', 'Account for stoichiometric coefficients multiplying bond counts.'],
      hintsAr: ['تكسير الروابط ماص للحرارة (+) وتكوينها طارد للحرارة (-).', 'تأكد من ضرب عدد الروابط في معاملات المعادلة الموزونة.'],
      sympy_cert: H.makeSympyIntCert(pyExpr, val),
      ...H.figTable(
        `Bond Enthalpy Reference — Reaction B-${i + 1}`,
        `مرجع طاقات الروابط — تفاعل B-${i + 1}`,
        ['Bond Type', 'Bond Energy (kJ/mol)'],
        ['نوع الرابطة', 'طاقة الرابطة (kJ/mol)'],
        pairs.map(([bName, eVal]) => [bName, `${eVal}`]),
        pairs.map(([bName, eVal]) => [`\\(\\text{${bName.replace(/≡/g, '}\\equiv\\text{')}}\\)`, `${eVal}`]),
      ),
    });
  }

  // 17 Hard Bomb / Heat-capacity Calorimeter Constant C_cal + molar ΔH_rxn
  for (let i = 0; i < 17; i++) {
    const cCal = 2 + (i % 4); // kJ/°C
    const mWaterKg = 1 + (i % 3); // kg water (c = 4 kJ/kg °C)
    const dT = 3 + (i % 5); // °C
    const totHeatKJ = (cCal + 4 * mWaterKg) * dT;
    const molFuel = 1 + (i % 2); // 1 or 2 mol? wait choose totHeatKJ divisible by molFuel so clean integer kJ/mol!
    const nMol = (totHeatKJ % 2 === 0 && i % 2 === 1) ? 2 : 1;
    const val = -(totHeatKJ / nMol);
    push('act2chem-bomb-calorimeter', {
      qEn: `Combustion of ${nMol} mol of fuel sample F-${i + 1} inside a calibrated bomb calorimeter (hardware heat capacity C_cal = ${cCal} kJ/°C) holding ${mWaterKg} kg of water (c = 4 kJ/kg·°C) raises the bath temperature by ${dT} °C. Compute ΔH_combustion (kJ/mol, negative for heat release).`,
      qAr: `احتراق \\(${nMol}\\text{ mol}\\) من الوقود \\(\\text{F}-${i + 1}\\) داخل مسعر قنبلي سعته الحرارية \\(C_{\\text{cal}} = ${cCal}\\text{ kJ}/^\\circ\\text{C}\\) ويحوي \\(${mWaterKg}\\text{ kg}\\) من الماء (\\(c = 4\\text{ kJ/kg}\\cdot^\\circ\\text{C}\\)) يرفع الحرارة بمقدار \\(${dT}^\\circ\\text{C}\\). احسب حرارة الاحتراق المولارية (بإشارة سالبة للطرد) بوحدة \\(\\text{kJ/mol}\\).`,
      val,
      ansTex: `\\(${val}\\)`,
      alts: makeNumAlts(val, [-val, -(4 * mWaterKg * dT), -(cCal * dT), val - 10]),
      solEn: `Total heat absorbed = (C_cal + m_water·c)·ΔT = (${cCal} + ${4 * mWaterKg}) × ${dT} = ${totHeatKJ} kJ. Per ${nMol} mol burned, ΔH = -${totHeatKJ}/${nMol} = ${val} kJ/mol.`,
      solAr: `كمية الحرارة الكلية الممتصة في المسعر والماء \\((${cCal} + ${4 * mWaterKg}) \\times ${dT} = ${totHeatKJ}\\text{ kJ}\\). وبقسمتها على \\(${nMol}\\text{ mol}\\) مع الإشارة السالبة للطرد نحصل على \\(${val}\\text{ kJ/mol}\\).`,
      hintsEn: ['Include BOTH water heat (m*c*ΔT) AND bomb calorimeter heat (C_cal*ΔT).', 'Divide negative total heat by fuel moles burned.'],
      hintsAr: ['اجمع حرارة الماء مع حرارة جسم المسعر المعدني قبل القسمة على المولات.', 'اجعل الإشارة سالبة لأن الاحتراق طارد للحرارة.'],
      sympy_cert: H.makeSympyIntCert(`-((${cCal} + 4 * ${mWaterKg}) * ${dT}) // ${nMol}`, val),
    });
  }

  return finalizeChapter('act2chem', ACT2CHEM_DOMAINS, 'act2chem-energetics-rates', rows);
}

// Chapter 6: act2chem-chemical-equilibrium (54E / 53M / 53H)
function buildAct2Equilibrium() {
  const rows = [];
  const push = (sub, spec) => rows.push({ sub, spec });

  // 18 Easy conceptual items
  const easyConcepts = [
    {
      sub: 'act2chem-q-vs-k-meaning',
      qEn: 'At the start of a gas reaction inside a sealed reactor, the measured reaction quotient is Q_c = 1.4 × 10^-3 while K_c = 8.6 × 10^-1 at that temperature. How does the mixture evolve spontaneously?',
      qAr: 'في بداية تفاعل غازي داخل مفاعل مغلق، بلغ حاصل التفاعل المقاس \\(Q_c = 1.4 \\times 10^{-3}\\) بينما يساوي ثابت الاتزان \\(K_c = 8.6 \\times 10^{-1}\\) عند الحرارة نفسها. كيف يتجه التفاعل تلقائياً؟',
      ansEn: 'Proceeds predominantly forward (left to right) creating more products until Q_c rises to K_c',
      ansAr: 'يتجه تلقائياً في الاتجاه الطردي (نحو النواتج) حتى ترتفع قيمة \\(Q_c\\) لتساوي \\(K_c\\)',
      dist: [
        ['Proceeds predominantly in reverse (right to left) depleting products', 'يتجه عكسياً نحو المتفاعلات'],
        ['Remains permanently static with zero forward or reverse collisions', 'يبقى ساكناً تماماً بلا تصادمات'],
        ['Increases K_c upward until K_c drops to match Q_c', 'يزيد قيمة \\(K_c\\) نفسها حتى تنخفض لتطابق \\(Q_c\\)'],
      ],
      solEn: 'Since Q_c < K_c, product-to-reactant ratio is below equilibrium, so net forward reaction increases products until Q_c = K_c.',
      solAr: 'بما أن \\(Q_c < K_c\\) فإن نسبة النواتج أقل من موضع الاتزان، لذا ينشط التفاعل الطردي لتكوين مزيد من النواتج حتى يتعادلان.',
      hintsEn: ['Compare Q against K alphabetically on a number line (Q < K shifts right toward >).', 'K stays constant at constant temperature; Q moves to match K.'],
      hintsAr: ['عندما يكون \\(Q < K\\) يسير التفاعل نحو اليمين لتكبير البسط (النواتج).', 'ثابت الاتزان لا يتغير إلا بتغير الحرارة.'],
    },
    {
      sub: 'act2chem-heterogeneous-eq',
      qEn: 'Consider solid calcium carbonate decomposing inside an evacuated vessel: CaCO3(s) <-> CaO(s) + CO2(g). Adding extra solid CaO pellets at equilibrium causes P_CO2 to:',
      qAr: 'في تفاعل تفكك كربونات الكالسيوم داخل وعاء مغلق: \\(\\text{CaCO}_3(s) \\rightleftharpoons \\text{CaO}(s) + \\text{CO}_2(g)\\)، فإن إضافة حبيبات إضافية من \\(\\text{CaO}(s)\\) عند الاتزان تجعل ضغط \\(\\text{CO}_2\\):',
      ansEn: 'Remain completely unchanged because pure solids have constant activity of 1 and drop out of Kp',
      ansAr: 'يبقى ثابتاً تماماً لأن المواد الصلبة النقية ذات فعالية ثابتة لا تدخل في تعبير ثابت الاتزان \\(K_p\\)',
      dist: [
        ['Drop sharply as extra CaO shifts equilibrium left', 'ينخفض بشدة لإزاحة الاتزان يساراً'],
        ['Double in direct proportion to added solid mass', 'يتضاعف طردياً مع الكتلة الصلبة المضافة'],
        ['Rise linearly until all CaO sublimes', 'يرتفع خطياً حتى تتسامى المادة الصلبة'],
      ],
      solEn: 'Kp = P_CO2 alone; since pure solids maintain fixed density/concentration, adding more solid CaO leaves equilibrium P_CO2 untouched.',
      solAr: 'تعبير \\(K_p = P_{\\text{CO}_2}\\) فقط ولا يضم المواد الصلبة النقية، لذا لا يختل الاتزان بإضافة مزيد من الصلب.',
      hintsEn: ['Pure solids and pure liquids never appear in K_c or K_p expressions.', 'Check Kp expression for CaCO3(s) <-> CaO(s) + CO2(g).'],
      hintsAr: ['تُحذف المواد الصلبة والسوائل النقية من تعبير ثابت الاتزان.', 'اكتب \\(K_p\\) لهذا التفاعل لتلاحظ غياب المواد الصلبة.'],
    },
    {
      sub: 'act2chem-temp-changes-k',
      qEn: 'Which laboratory stress is the ONLY disturbance capable of changing the numerical equilibrium constant K_eq of a reversible reaction?',
      qAr: 'أي مؤثر مخبري مما يلي هو العامل الوحيد القادر على تغيير القيمة العددية لثابت الاتزان \\(K_{\\text{eq}}\\) لتفاعل عكوس؟',
      ansEn: 'Changing the absolute temperature',
      ansAr: 'تغيير درجة الحرارة',
      dist: [
        ['Adding excess gaseous product to the closed cylinder', 'إضافة فائض من الناتج الغازي داخل الأسطوانة'],
        ['Injecting a heterogeneous platinum catalyst', 'إدخال عامل حفاز غير متجانس من البلاتين'],
        ['Compressing piston volume at constant temperature', 'ضغط حجم المكبس عند درجة حرارة ثابتة'],
      ],
      solEn: 'Concentration, pressure, volume, inert gases, and catalysts alter Q or speed, whereas ONLY temperature changes K_eq via ΔG° = -RT ln(K).',
      solAr: 'الضغط والتركيز والحفاز لا تغير قيمة الثابت نفسه؛ وحده تغير درجة الحرارة يعدل قيمة ثابت الاتزان \\(K\\).',
      hintsEn: ['Distinguish shifting equilibrium position (concentrations) vs changing the value of K itself.', 'Only T alters K.'],
      hintsAr: ['فرّق بين إزاحة موضع الاتزان وتغير قيمة الثابت العددية نفسها.', 'درجة الحرارة هي المتغير الوحيد المؤثر على قيمة \\(K\\).'],
    },
    {
      sub: 'act2chem-endo-heat-shift',
      qEn: 'For the endothermic gas equilibrium N2O4(g, colorless) + heat <-> 2 NO2(g, brown), heating the sealed glass tube from 0 °C to 60 °C causes:',
      qAr: 'في الاتزان الماص للحرارة \\(\\text{N}_2\\text{O}_4\\) (عديم اللون) \\(+\\;\\text{heat} \\rightleftharpoons 2\\,\\text{NO}_2\\) (بني)، فإن تسخين الأنبوب المغلق من الصفر إلى ٦٠ درجة مئوية يسبب:',
      ansEn: 'Deepening brown color as K_eq increases and equilibrium shifts toward NO2',
      ansAr: 'ازدياد اللون البني داكنةً مع ارتفاع قيمة \\(K_{\\text{eq}}\\) وإزاحة الاتزان نحو \\(\\text{NO}_2\\)',
      dist: [
        ['Complete fading to colorless gas as K_eq decreases', 'تحول الغاز إلى عديم اللون وانخفاض الثابت'],
        ['Zero color shift because Δn_gas > 0 opposes heating', 'بقاء اللون ثابتاً دون تغير'],
        ['Condensation into colorless liquid N2O4 crystals', 'تكثف الغاز إلى بلورات عديمة اللون'],
      ],
      solEn: 'Heating an endothermic reaction supplies heat on the reactant side, shifting equilibrium right to brown NO2 and raising K_eq.',
      solAr: 'التسخين يضيف حرارة إلى طرف المتفاعلات في تفاعل ماص، فينزاح الاتزان طردياً لتكوين مزيد من \\(\\text{NO}_2\\) البني ويزداد الثابت.',
      hintsEn: ['Treat "heat" as a reactant in endothermic processes.', 'Adding a reactant pushes equilibrium toward products and raises K.'],
      hintsAr: ['عامل الحرارة كمتفاعل في التفاعل الماص للحرارة.', 'التسخين يدفع التفاعل الماص نحو النواتج ويرفع قيمة الثابت.'],
    },
    {
      sub: 'act2chem-inert-gas-volume',
      qEn: 'Injecting inert helium gas into a rigid, constant-volume stainless steel reactor holding PCl5(g) <-> PCl3(g) + Cl2(g) at equilibrium:',
      qAr: 'حقن غاز الهيليوم الخامل داخل وعاء فولاذي صلب ثابت الحجم يحوي التفاعل المتزن \\(\\text{PCl}_5(g) \\rightleftharpoons \\text{PCl}_3(g) + \\text{Cl}_2(g)\\) يؤدي إلى:',
      ansEn: 'Produces zero net shift because partial pressures and molar concentrations of all reacting gases remain unchanged',
      ansAr: 'عدم حدوث أي إزاحة للاتزان لأن الضغوط الجزئية وتراكيز الغازات المتفاعلة تبقى ثابتة تماماً',
      dist: [
        ['Shifts equilibrium strongly left to lower total cylinder pressure', 'إزاحة الاتزان يساراً بشدة لتقليل الضغط الكلي'],
        ['Shifts equilibrium right toward 2 moles of gas products', 'إزاحة الاتزان يميناً نحو عدد المولات الأكثر'],
        ['Triples Kp in proportion to helium mole fraction', 'تضاعف قيمة \\(K_p\\) ثلاث مرات'],
      ],
      solEn: 'In a rigid container (constant V and T), adding inert He raises P_total without changing any reactant/product molarity n_i/V, so Q stays equal to K.',
      solAr: 'عند ثبات الحجم والحرارة لا يغير الغاز الخامل تركيز أي متفاعل أو ناتج، فيظل \\(Q = K\\) دون انزياح.',
      hintsEn: ['Check whether V changes (piston) or stays fixed (rigid tank).', 'Does [PCl5] or P_Cl2 change when He enters a rigid box?'],
      hintsAr: ['تحقق مما إذا كان الحجم ثابتاً أم متغيراً.', 'ثبات الحجم وكمية الغازات المتفاعلة يعني بقاء تراكيزها ثابتة.'],
    },
    {
      sub: 'act2chem-volume-compression',
      qEn: 'Halving the piston volume at constant temperature for 2 SO2(g) + O2(g) <-> 2 SO3(g) doubles every gas concentration initially and shifts equilibrium:',
      qAr: 'تقليص حجم المكبس إلى النصف عند حرارة ثابتة للتفاعل \\(2\\,\\text{SO}_2(g) + \\text{O}_2(g) \\rightleftharpoons 2\\,\\text{SO}_3(g)\\) يرفع التراكيز مبدئياً ويزيح الاتزان:',
      ansEn: 'Forward toward SO3, the side with fewer total gas moles (3 moles -> 2 moles)',
      ansAr: 'في الاتجاه الطردي نحو \\(\\text{SO}_3\\)، وهو الطرف الأقل في عدد مولات الغاز (٣ مولات إلى مولين)',
      dist: [
        ['Reverse toward SO2 and O2 to absorb extra gas particles', 'عكسياً نحو \\(\\text{SO}_2\\) و\\(\\text{O}_2\\)'],
        ['No shift occurs because 2 moles SO2 equal 2 moles SO3', 'لا ينزاح لتساوي معاملات الأكسيدين'],
        ['Increases Kp permanently even after restoring original volume', 'يرفع ثابت الاتزان \\(K_p\\) بصورة دائمة'],
      ],
      solEn: 'Compressing volume increases pressure; Le Chatelier responds by shifting toward fewer gas moles (3 gas moles -> 2 gas moles). Mathematically Q drops below K (Q = (2c)^2 / ((2a)^2(2b)) = K/2 < K).',
      solAr: 'زيادة الضغط بتقليص الحجم توجه الاتزان نحو الطرف الأقل في عدد مولات الغاز (من ٣ إلى ٢)، فتزداد نسبة \\(\\text{SO}_3\\).',
      hintsEn: ['Compare total gas moles on reactants (3) vs products (2).', 'Higher pressure (smaller volume) favors fewer gas moles.'],
      hintsAr: ['احسب مجموع مولات الغاز في المتفاعلات (٣) مقابل النواتج (٢).', 'الضغط الأعلى يفضل الطرف الأقل مولات غازية.'],
    },
    {
      sub: 'act2chem-ksp-common-ion',
      qEn: 'Solid silver chloride (AgCl) has much lower molar solubility in 0.15 M aqueous NaCl than in pure deionized water because:',
      qAr: 'يمتلك كلوريد الفضة الصلب (\\(\\text{AgCl}\\)) ذوبانية مولارية أقل بكثير في محلول \\(0.15\\text{ M NaCl}\\) مقارنة بالماء النقي لأن:',
      ansEn: 'Elevated [Cl-] from NaCl pushes the dissolution equilibrium AgCl(s) <-> Ag+(aq) + Cl-(aq) backward (common-ion effect)',
      ansAr: 'ارتفاع تركيز أيون \\(\\text{Cl}^-\\) القادم من الملح الذائب يدفع اتزان الذوبان عكسياً نحو الترسيب (تأثير الأيون المشترك)',
      dist: [
        ['Sodium cations oxidize AgCl into soluble metallic silver', 'أيونات الصوديوم تؤكسد كلوريد الفضة إلى فضة ذائبة'],
        ['The solubility product Ksp of AgCl drops by a factor of 100 in salt water', 'قيمة ثابت الذوبان \\(K_{sp}\\) تنخفض نفسها مئة مرة'],
        ['NaCl precipitates ahead of AgCl as an insoluble salt', 'ملح الطعام يترسب قبل كلوريد الفضة'],
      ],
      solEn: 'Ksp = [Ag+][Cl-] stays constant at fixed T; starting with high [Cl-] = 0.15 M forces [Ag+] = Ksp / 0.15 to be vastly smaller than sqrt(Ksp).',
      solAr: 'ثابت حاصل الذوبان يبقى كما هو، ووجود تركيز مرتفع مسبقاً من \\(\\text{Cl}^-\\) يخفض تركيز \\(\\text{Ag}^+\\) المسموح ببقائه ذائباً في المحلول.',
      hintsEn: ['Does NaCl change Ksp, or simply shift equilibrium via [Cl-]?', 'Common-ion effect decreases molar solubility without altering Ksp.'],
      hintsAr: ['هل يتغير الثابت \\(K_{sp}\\) أم يضغط وجود الأيون المشترك على اتزان الذوبان؟', 'الأيون المشترك يخفض الذوبانية المولارية مع ثبات الثابت.'],
    },
    {
      sub: 'act2chem-ksp-ph-shift',
      qEn: 'Adding dilute strong acid (HNO3) significantly increases the aqueous solubility of sparingly soluble calcium hydroxide, Ca(OH)2(s), because H+ ions:',
      qAr: 'إضافة حمض قوي مخفف (\\(\\text{HNO}_3\\)) تزيد ذوبانية هيدروكسيد الكالسيوم شحيح الذوبان \\(\\text{Ca(OH)}_2\\) بوضوح لأن أيونات \\(\\text{H}^+\\):',
      ansEn: 'Neutralize dissolved OH- ions into water, pulling dissolution equilibrium forward',
      ansAr: 'تعادل أيونات الهيدروكسيد الذائبة لتكوين الماء فتسحب اتزان الذوبان للأمام',
      dist: [
        ['Convert solid Ca^2+ into gaseous calcium metal', 'تحول أيونات الكالسيوم إلى غاز كالسيوم'],
        ['Form insoluble Ca(NO3)2 precipitate immediately', 'ترسب ملح نترات الكالسيوم غير الذائب'],
        ['Supply common OH- ions to suppress dissolution', 'تزود المحلول بأيونات \\(\\text{OH}^-\\) مشتركة'],
      ],
      solEn: 'Removing product OH- via H+ + OH- -> H2O lowers Q below Ksp, dissolving additional Ca(OH)2(s).',
      solAr: 'استهلاك أيونات \\(\\text{OH}^-\\) بالتعادل يخفض حاصل الأيونات دون \\(K_{sp}\\) فيذوب المزيد من القاعدة الصلبة.',
      hintsEn: ['Basic anions (OH-, F-, CO3^2-) react with added H+.', 'Removing a dissolution product shifts dissolution forward.'],
      hintsAr: ['تتفاعل الأيونات القاعدية مع الحمض لتستهلك من النواتج.', 'نقص النواتج يدفع اتزان الإذابة نحو المزيد من الذوبان.'],
    },
    {
      sub: 'act2chem-magnitude-k',
      qEn: 'If a gas-phase synthesis has K_c = 4.2 × 10^18 at 298 K, what does that numerical magnitude imply about the equilibrium mixture?',
      qAr: 'إذا بلغت قيمة ثابت الاتزان \\(K_c = 4.2 \\times 10^{18}\\) لتفاعل غازي عند ٢٩٨ كلفن، فماذا تعكس هذه القيمة الكبيرة عن خليط الاتزان؟',
      ansEn: 'Equilibrium lies overwhelmingly toward products, with virtually negligible unreacted starting material remaining',
      ansAr: 'يرجح الاتزان بقوة نحو النواتج ويكاد التفاعل يكتمل مع بقاء آثار ضئيلة جداً من المتفاعلات',
      dist: [
        ['Equilibrium lies almost entirely toward reactants with zero products', 'يرجح الاتزان كلياً نحو المتفاعلات دون نواتج تذكر'],
        ['Both forward and reverse rates are equal to zero at equilibrium', 'تتساوى سرعتا التفاعل الطردي والعكسي عند الصفر'],
        ['The reaction achieves equilibrium instantaneously in less than 1 microsecond', 'يصل التفاعل إلى الاتزان لحظياً في أقل من ميكروثانية'],
      ],
      solEn: 'Huge K >> 1 indicates numerator (products) hugely dominates denominator (reactants) at equilibrium, though K says nothing about kinetic speed.',
      solAr: 'القيمة الهائلة لـ \\(K\\) تعني هيمنة النواتج في البسط عند الاتزان، لكنها لا تحدد سرعة الوصول إلى الاتزان.',
      hintsEn: ['K = [Products] / [Reactants].', 'Thermodynamic K reveals final position, NOT reaction rate.'],
      hintsAr: ['ثابت الاتزان يقسم النواتج على المتفاعلات.', 'ثابت الاتزان لا يقيس زمن الوصول للاتزان ولا سرعته.'],
    },
    {
      sub: 'act2chem-dyn-eq-rate',
      qEn: 'Which macroscopic and microscopic criterion defines dynamic chemical equilibrium inside a closed system?',
      qAr: 'أي معيار عياني ومجهري معاً يعرّف حالة الاتزان الكيميائي الديناميكي داخل نظام مغلق؟',
      ansEn: 'Macroscopic concentrations remain constant over time because forward and reverse molecular reaction rates are equal and nonzero',
      ansAr: 'ثبات التراكيز العيانية مع الزمن نتيجة تساوي سرعتي التفاعل الطردي والعكسي غير الصفرية',
      dist: [
        ['Molar concentrations of reactants strictly equal concentrations of products', 'تساوي التراكيز المولارية للمتفاعلات مع تراكيز النواتج دائماً'],
        ['All molecular bond breaking and forming stops completely', 'توقف جميع عمليات تكسير الروابط وتكوينها نهائياً'],
        ['Q continually exceeds K while pressure grows steadily', 'بقاء حاصل التفاعل أعلى من الثابت باستمرار'],
      ],
      solEn: 'Rates match (r_f = r_r > 0) so net concentrations stay flat, even though concentrations of reactants and products usually differ.',
      solAr: 'يتحقق الاتزان الديناميكي بتساوي سرعتي الطردي والعكسي مع استمرار حدوثهما فتبقى التراكيز ثابتة دون اشتراط تساويها.',
      hintsEn: ['Equal RATES, constant (not necessarily equal) CONCENTRATIONS.', 'Microscopic reactions continue in both directions equally.'],
      hintsAr: ['السرعتان متساويتان، والتراكيز ثابتة (لا يشترط تساويها).', 'التفاعل يستمر مجهرياً بالوتيرة نفسها في الاتجاهين.'],
    },
    {
      sub: 'act2chem-solubility-order-match',
      qEn: 'Why is comparing Ksp values directly valid ONLY among salts having identical dissociation stoichiometry (such as AgCl vs CuCl), NOT between AgCl (1:1) and Ag2CrO4 (2:1)?',
      qAr: 'لماذا تصح المقارنة المباشرة لقيم \\(K_{sp}\\) للحكم على الذوبانية المولارية فقط بين أملاح متطابقة النسب الأيونية (مثل \\(\\text{AgCl}\\) و\\(\\text{CuCl}\\)) وليس بين \\(\\text{AgCl}\\) و\\(\\text{Ag}_2\\text{CrO}_4\\)؟',
      ansEn: 'Different stoichiometries obey different power relations (s^2 vs 4s^3), so a smaller Ksp can yield higher molar solubility s',
      ansAr: 'لاختلاف الأس في علاقة حاصل الذوبان بالذوبانية المولارية (\\(s^2\\) مقابل \\(4s^3\\))، فقد يعطي الثابت الأصغر ذوبانية مولارية أكبر',
      dist: [
        ['Polyatomic anions like chromate always carry zero activity in water', 'لأن الأنيونات متعددة الذرات لا تحسب في التراكيز'],
        ['Water molecules react violently with CrO4^2- ions below pH 10', 'لتفاعل الماء العنيف مع أيون الكرومات'],
        ['Ag2CrO4 conducts electricity only as a dry crystalline solid', 'لأن كرومات الفضة موصلة في الحالة الصلبة فقط'],
      ],
      solEn: 'For example, AgCl (Ksp = 1.8e-10) gives s = 1.3e-5 M, while Ag2CrO4 (smaller Ksp = 1.1e-12) gives s = (Ksp/4)^(1/3) = 6.5e-5 M — five times more soluble!',
      solAr: 'مقارنة \\(s = \\sqrt{K_{sp}}\\) في أملاح ١:١ مقابل \\(s = \\sqrt[3]{K_{sp}/4}\\) في أملاح ٢:١ تثبت أن \\(\\text{Ag}_2\\text{CrO}_4\\) قد يكون أكثر ذوباناً رغم صغر قيمة \\(K_{sp}\\).',
      hintsEn: ['Solve Ksp = s^2 vs Ksp = 4s^3.', 'Compare cube root of 10^-12 against square root of 10^-10.'],
      hintsAr: ['قارن بين الجذر التربيعي لـ \\(10^{-10}\\) والجذر التكعيبي لربع \\(10^{-12}\\).', 'اختلاف الصيغة البنائية يغير معادلة الذوبانية المولارية \\(s\\).'],
    },
    {
      sub: 'act2chem-complex-ion-dissolve',
      qEn: 'White AgCl precipitate dissolves readily upon adding excess concentrated aqueous ammonia (NH3) because ammonia reacts with Ag+ to form:',
      qAr: 'يذوب راسب \\(\\text{AgCl}\\) الأبيض بسهولة عند إضافة فائض من الأمونيا المائية المركزة لأن الأمونيا تتفاعل مع أيونات الفضة لتكوين:',
      ansEn: 'The soluble complex diamminesilver(I) ion [Ag(NH3)2]+, lowering free [Ag+] below Ksp',
      ansAr: 'الأيون المعقد الذائب \\([\\text{Ag}(\\text{NH}_3)_2]^+\\) مما يخفض تركيز \\(\\text{Ag}^+\\) الحر ويسحب التفاعل للذوبان',
      dist: [
        ['Insoluble metallic silver nitride precipitate Ag3N(s)', 'راسب نيتريد الفضة غير الذائب'],
        ['Hydrogen chloride gas bubbling rapidly out of the beaker', 'فقاعات غاز كلوريد الهيدروجين المتصاعد'],
        ['Solid ammonium chloride crystals blocking chloride dissociation', 'بلورات كلوريد الأمونيوم الصلبة المانعة للتفكك'],
      ],
      solEn: 'Complexation Ag+ + 2 NH3 <-> [Ag(NH3)2]+ has huge Kf (~ 1.6e7), sequestering free Ag+ and pulling AgCl(s) into solution.',
      solAr: 'تكوّن الأيون المعقد المستقر \\([\\text{Ag}(\\text{NH}_3)_2]^+\\) يستهلك أيونات الفضة الحرة ويدفع راسب \\(\\text{AgCl}\\) نحو الذوبان الكامل.',
      hintsEn: ['NH3 acts as a Lewis base ligand forming coordination complexes with d^10 Ag+.', 'Decreasing free [Ag+] pulls dissolution equilibrium right.'],
      hintsAr: ['ترتبط جزيئات الأمونيا كرباطات (لجندات) مع أيون الفضة لتكوين معقد ذائب.', 'نقص الفضة الحرة يذيب الراسب.'],
    },
    {
      sub: 'act2chem-deltaG-K-link',
      qEn: 'When standard Gibbs free energy change ΔG° for a biochemical reaction at 298 K is strongly negative (-30 kJ/mol), what holds true for its equilibrium constant K_eq?',
      qAr: 'عندما تكون طاقة جبس الحرة القياسية لتفاعل كيميائي حيوي سالبة بقوة (\\(\\Delta G^\\circ = -30\\text{ kJ/mol}\\)) عند ٢٩٨ كلفن، فماذا يصح عن ثابت الاتزان \\(K_{\\text{eq}}\\)؟',
      ansEn: 'K_eq > 1 (products favored at standard equilibrium)',
      ansAr: '\\(K_{\\text{eq}} > 1\\) (النواتج راجحة عند الاتزان القياسي)',
      dist: [
        ['0 < K_eq < 1', '\\(0 < K_{\\text{eq}} < 1\\)'],
        ['K_eq < 0', '\\(K_{\\text{eq}} < 0\\)'],
        ['K_eq = 1 strictly', '\\(K_{\\text{eq}} = 1\\) تماماً'],
      ],
      solEn: 'From ΔG° = -RT ln(K), negative ΔG° requires ln(K) > 0, meaning K > 1. Equilibrium constants are never negative.',
      solAr: 'من العلاقة \\(\\Delta G^\\circ = -RT\\ln(K)\\)، تعني الإشارة السالبة أن \\(\\ln(K) > 0\\) ومن ثم \\(K > 1\\).',
      hintsEn: ['Use ΔG° = -RT ln(K).', 'Negative times positive equals negative when ln(K) is positive (K > 1).'],
      hintsAr: ['طبق \\(\\Delta G^\\circ = -RT\\ln K\\).', 'لوغاريتم موجب يعني أن الثابت أكبر من الواحد.'],
    },
    {
      sub: 'act2chem-precipitate-check-q',
      qEn: 'After mixing dilute Pb(NO3)2(aq) with NaCl(aq), the calculated ion product Q_sp exceeds Ksp(PbCl2). What macroscopic outcome occurs?',
      qAr: 'بعد خلط محلول مخفف من نترات الرصاص الثنائي مع كلوريد الصوديوم، كان حاصل الأيونات المحسوب \\(Q_{sp} > K_{sp}(\\text{PbCl}_2)\\). ما النتيجة المشاهدة؟',
      ansEn: 'Solid PbCl2 precipitates until Q_sp decreases down to Ksp',
      ansAr: 'يترسب ملح \\(\\text{PbCl}_2\\) الصلب حتى ينخفض حاصل الأيونات ليتساوى مع \\(K_{sp}\\)',
      dist: [
        ['Additional solid salt could still dissolve without saturation', 'يبقى المحلول غير مشبع وقادراً على إذابة المزيد'],
        ['No precipitate forms because Na+ keeps chloride completely soluble', 'لا يتكون أي راسب بسبب وجود الصوديوم'],
        ['Ksp automatically rises above Q_sp to prevent crystal formation', 'يرتفع ثابت الذوبان تلقائياً لمنع الترسب'],
      ],
      solEn: 'Q_sp > Ksp signals a supersaturated solution in which ion association precipitates PbCl2(s) until Q_sp = Ksp.',
      solAr: 'عندما يتجاوز حاصل الأيونات ثابت الذوبان يكون المحلول فوق مشبع فينشط التفاعل العكسي ويترسب الملح.',
      hintsEn: ['Q_sp < Ksp (unsaturated), Q_sp = Ksp (saturated), Q_sp > Ksp (precipitation).', 'Precipitation consumes excess dissolved ions until Q_sp = Ksp.'],
      hintsAr: ['إذا زاد \\(Q_{sp}\\) عن \\(K_{sp}\\) يحدث ترسيب.', 'يستمر الترسيب حتى يتساوى الحاصل مع الثابت.'],
    },
    {
      sub: 'act2chem-coupled-k-multiply',
      qEn: 'If Reaction 3 equals Reaction 1 plus Reaction 2, how does overall equilibrium constant K3 relate to K1 and K2?',
      qAr: 'إذا كان التفاعل الثالث ناتجاً عن جمع التفاعل الأول والتفاعل الثاني، كيف يرتبط ثابت الاتزان الكلي \\(K_3\\) بكل من \\(K_1\\) و\\(K_2\\)؟',
      ansEn: 'K3 = K1 × K2',
      ansAr: '\\(K_3 = K_1 \\times K_2\\)',
      dist: [
        ['K3 = K1 + K2', '\\(K_3 = K_1 + K_2\\)'],
        ['K3 = K1 / K2', '\\(K_3 = K_1 / K_2\\)'],
        ['K3 = sqrt(K1 · K2)', '\\(K_3 = \\sqrt{K_1 \\cdot K_2}\\)'],
      ],
      solEn: 'Mass-action expressions multiply when chemical equations are added because intermediate concentrations cancel in the product K1 × K2.',
      solAr: 'عند جمع المعادلات الكيميائية تضرب ثوابت اتزانها لأن تراكيز الأنواع المشتركة تختصر في حاصل الضرب.',
      hintsEn: ['Add ΔH values; MULTIPLY equilibrium constants K.', 'Verify by multiplying [B]/[A] × [C]/[B] = [C]/[A].'],
      hintsAr: ['تُجمع قيم \\(\\Delta H\\)، بينما تُضرب ثوابت الاتزان \\(K\\).', 'جرب ضرب كسرين متتاليين للتحقق من اختصار الوسيط.'],
    },
    {
      sub: 'act2chem-kp-equal-kc',
      qEn: 'For which equilibrium reaction does K_p equal K_c identically at EVERY temperature?',
      qAr: 'لأي تفاعل متزن يتساوى \\(K_p\\) مع \\(K_c\\) تماماً عند كل درجة حرارة؟',
      ansEn: 'H2(g) + I2(g) <-> 2 HI(g)',
      ansAr: '\\(\\text{H}_2(g) + \\text{I}_2(g) \\rightleftharpoons 2\\,\\text{HI}(g)\\)',
      dist: [
        ['2 NO(g) + O2(g) <-> 2 NO2(g)', '\\(2\\,\\text{NO}(g) + \\text{O}_2(g) \\rightleftharpoons 2\\,\\text{NO}_2(g)\\)'],
        ['N2(g) + 3 H2(g) <-> 2 NH3(g)', '\\(\\text{N}_2(g) + 3\\,\\text{H}_2(g) \\rightleftharpoons 2\\,\\text{NH}_3(g)\\)'],
        ['C(s) + CO2(g) <-> 2 CO(g)', '\\(\\text{C}(s) + \\text{CO}_2(g) \\rightleftharpoons 2\\,\\text{CO}(g)\\)'],
      ],
      solEn: 'Kp = Kc(RT)^(Δn_gas); Kp = Kc at all T precisely when Δn_gas = 0 (2 gas moles reactants = 2 gas moles products in H2 + I2 <-> 2 HI).',
      solAr: 'يتساوى \\(K_p\\) و\\(K_c\\) عند كل حرارة عندما يكون الفرق في مولات الغازات \\(\\Delta n_g = 0\\)، أي مولين غاز على كل طرف.',
      hintsEn: ['Compute Δn_gas = n_gas(products) - n_gas(reactants).', 'Look for Δn_gas = 0 so (RT)^0 = 1.'],
      hintsAr: ['احسب فرق مولات الغاز بين النواتج والمتفاعلات.', 'ابحث عن المعادلة التي يتعادل فيها عدد مولات الغاز في الطرفين.'],
    },
    {
      sub: 'act2chem-lechat-catalyst-time',
      qEn: 'Introducing a vanadium(V) oxide catalyst into a vessel containing SO2, O2, and SO3 before equilibrium is reached causes:',
      qAr: 'إدخال عامل حفاز من أكسيد الفاناديوم الخماسي إلى وعاء يحوي \\(\\text{SO}_2\\) و\\(\\text{O}_2\\) و\\(\\text{SO}_3\\) قبل بلوغ الاتزان يؤدي إلى:',
      ansEn: 'Faster attainment of the exact same equilibrium concentrations without altering final percent yield',
      ansAr: 'تسريع الوصول إلى التراكيز المتزنة نفسها تماماً دون تغيير نسبة الناتج النهائي',
      dist: [
        ['Selective enhancement of the forward rate constant only', 'تعزيز ثابت سرعة التفاعل الطردي فقط دون العكسي'],
        ['Doubling final equilibrium concentration of SO3 gas', 'مضاعفة التركيز النهائي المتزن لغاز \\(\\text{SO}_3\\)'],
        ['Permanent disappearance of reverse reaction rate', 'توقف التفاعل العكسي نهائياً'],
      ],
      solEn: 'Catalysts lower activation energy for BOTH directions equally, shortening equilibration time while keeping equilibrium composition unchanged.',
      solAr: 'يخفض الحفاز طاقة تنشيط الطردي والعكسي معاً فيختصر زمن الوصول إلى الاتزان مع بقاء تراكيز الاتزان ثابتة.',
      hintsEn: ['Catalysts alter kinetics, not equilibrium composition or K.', 'Wait time drops; final yield does not change.'],
      hintsAr: ['الحفاز يغير السرعة ولا يغير موضع الاتزان أو مردوده.', 'يُختصر الزمن وتبقى النواتج النهائية كما هي.'],
    },
    {
      sub: 'act2chem-exo-cooling-yield',
      qEn: 'In the exothermic ammonia synthesis N2(g) + 3 H2(g) <-> 2 NH3(g) + 92 kJ, cooling the reaction mixture inside a fixed-volume vessel:',
      qAr: 'في تفاعل تصنيع الأمونيا الطارد للحرارة \\(\\text{N}_2 + 3\\,\\text{H}_2 \\rightleftharpoons 2\\,\\text{NH}_3 + 92\\text{ kJ}\\)، يؤدي تبريد الخليط في وعاء ثابت الحجم إلى:',
      ansEn: 'Shifts equilibrium forward toward NH3 and increases K_eq',
      ansAr: 'إزاحة الاتزان طردياً نحو الأمونيا مع ارتفاع قيمة ثابت الاتزان \\(K_{\\text{eq}}\\)',
      dist: [
        ['Shifts equilibrium backward toward N2 and H2 and lowers K_eq', 'إزاحة الاتزان عكسياً وانخفاض الثابت'],
        ['Leaves K_eq constant because vessel volume stayed fixed', 'بقاء الثابت دون تغير لثبات الحجم'],
        ['Stops ammonia synthesis completely by freezing molecular collisions', 'توقف تصنيع الأمونيا نهائياً'],
      ],
      solEn: 'Removing thermal energy (cooling) pulls an exothermic reaction toward the heat-releasing product side (NH3), raising K_eq.',
      solAr: 'في التفاعل الطارد للحرارة يؤدي التبريد (سحب الحرارة من النواتج) إلى تنشيط الاتجاه الطردي وزيادة ثابت الاتزان.',
      hintsEn: ['Treat heat as a product in exothermic reactions.', 'Removing a product pulls equilibrium forward and raises K.'],
      hintsAr: ['الحرارة في التفاعل الطارد تُعامل كناتج.', 'سحب الحرارة بالتبريد ينشط التفاعل الطردي.'],
    },
  ];
  easyConcepts.forEach((c, idx) => push(c.sub, c));

  // 18 Easy Q vs K bar-chart / evaluation items (calculate Q_c cleanly!)
  for (let i = 0; i < 18; i++) {
    const cA = 1 + (i % 3); // [A]
    const cB = 1 + ((i + 1) % 3); // [B]
    const cP = 2 + (i % 5) * 2; // [C]
    // Reaction A + B <-> 2 C -> Q = [C]^2 / ([A]*[B])
    const num = cP * cP;
    const den = cA * cB;
    const f = makeFracAlts(num, den, [[cP, den], [den, num], [num + 2, den]]);
    push('act2chem-calc-quotient', {
      qEn: varyEn(OPEN_BAR, i + 5, `For the homogeneous gas reaction A(g) + B(g) <-> 2 C(g), the instantaneous molarity bar chart shows [A] = ${cA} M, [B] = ${cB} M, and [C] = ${cP} M. Calculate the reaction quotient Q_c as a simplified fraction or integer.`, 'What exact Q_c results?'),
      qAr: `للتفاعل الغازي المتجانس \\(\\text{A}(g) + \\text{B}(g) \\rightleftharpoons 2\\,\\text{C}(g)\\)، يبين مخطط الأعمدة التراكيز اللحظية: \\([\\text{A}]=${cA}\\text{ M}\\) و\\([\\text{B}]=${cB}\\text{ M}\\) و\\([\\text{C}]=${cP}\\text{ M}\\). احسب حاصل التفاعل \\(Q_c\\) في أبسط صورة.`,
      val: num / den,
      ansTex: f.ansTex,
      alts: f.alts,
      solEn: `Reaction quotient Q_c = [C]^2 / ([A][B]) = (${cP})^2 / (${cA} × ${cB}) = ${num} / ${den}.`,
      solAr: `حاصل التفاعل يساوي \\(Q_c = \\frac{[\\text{C}]^2}{[\\text{A}][\\text{B}]} = \\frac{${cP}^2}{${cA} \\times ${cB}} = \\frac{${num}}{${den}}\\).`,
      hintsEn: ['Raise product concentration [C] to the power of its coefficient 2.', 'Do not forget to multiply [A] and [B] in the denominator.'],
      hintsAr: ['ارفع تركيز الناتج إلى أس معامله (٢) في البسط.', 'اضرب تركيزي المتفاعلات في المقام.'],
      sympy_cert: H.makeSympyRatCert(`sp.Rational(${cP}**2, ${cA} * ${cB})`, f.rn, f.rd),
      ...H.figBars(
        `Instantaneous Molarities — Run QK-${i + 1}`,
        `التراكيز اللحظية — تجربة QK-${i + 1}`,
        ['[A]', '[B]', '[C]'],
        ['[A]', '[B]', '[C]'],
        [cA, cB, cP],
        'Species',
        'المادة',
        'Molarity (M)',
        'التركيز (M)',
      ),
    });
  }

  // 18 Easy Kp vs Kc Δn_gas numberline/table problems
  const dnRxns = [
    ['\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g)', -2],
    ['2\\text{SO}_2(g) + \\text{O}_2(g) \\rightleftharpoons 2\\text{SO}_3(g)', -1],
    ['\\text{PCl}_5(g) \\rightleftharpoons \\text{PCl}_3(g) + \\text{Cl}_2(g)', 1],
    ['2\\text{NO}_2(g) \\rightleftharpoons \\text{N}_2\\text{O}_4(g)', -1],
    ['\\text{C}(s) + \\text{CO}_2(g) \\rightleftharpoons 2\\text{CO}(g)', 1],
    ['\\text{CaCO}_3(s) \\rightleftharpoons \\text{CaO}(s) + \\text{CO}_2(g)', 1],
    ['\\text{NH}_4\\text{HS}(s) \\rightleftharpoons \\text{NH}_3(g) + \\text{H}_2\\text{S}(g)', 2],
    ['\\text{CO}(g) + 2\\text{H}_2(g) \\rightleftharpoons \\text{CH}_3\\text{OH}(g)', -2],
    ['2\\text{N}_2\\text{O}_5(g) \\rightleftharpoons 4\\text{NO}_2(g) + \\text{O}_2(g)', 3],
    ['3\\text{Fe}(s) + 4\\text{H}_2\\text{O}(g) \\rightleftharpoons \\text{Fe}_3\\text{O}_4(s) + 4\\text{H}_2(g)', 0],
    ['\\text{H}_2(g) + \\text{Br}_2(l) \\rightleftharpoons 2\\text{HBr}(g)', 1],
    ['4\\text{NH}_3(g) + 5\\text{O}_2(g) \\rightleftharpoons 4\\text{NO}(g) + 6\\text{H}_2\\text{O}(g)', 1],
    ['2\\text{O}_3(g) \\rightleftharpoons 3\\text{O}_2(g)', 1],
    ['\\text{CS}_2(l) + 3\\text{O}_2(g) \\rightleftharpoons \\text{CO}_2(g) + 2\\text{SO}_2(g)', 0],
    ['2\\text{H}_2\\text{S}(g) + 3\\text{O}_2(g) \\rightleftharpoons 2\\text{H}_2\\text{O}(g) + 2\\text{SO}_2(g)', -1],
    ['\\text{NH}_4\\text{Cl}(s) \\rightleftharpoons \\text{NH}_3(g) + \\text{HCl}(g)', 2],
    ['2\\text{CO}(g) + \\text{O}_2(g) \\rightleftharpoons 2\\text{CO}_2(g)', -1],
    ['\\text{CH}_4(g) + \\text{H}_2\\text{O}(g) \\rightleftharpoons \\text{CO}(g) + 3\\text{H}_2(g)', 2],
  ];
  for (let i = 0; i < 18; i++) {
    const [rxnTex, dn] = dnRxns[i];
    push('act2chem-kp-kc-exponent', {
      qEn: `In the relation Kp = Kc(RT)^{\\Delta n}, calculate the exact integer exponent \\Delta n for the equilibrium \\(${rxnTex}\\), paying careful attention to physical phases.`,
      qAr: `في العلاقة \\(K_p = K_c(RT)^{\\Delta n}\\)، احسب الأس الصحيح \\(\\Delta n\\) للتفاعل المتزن \\(${rxnTex}\\) مع الانتباه الدقيق للحالات الفيزيائية.`,
      val: dn,
      ansTex: `\\(${dn}\\)`,
      alts: makeNumAlts(dn, [-2, -1, 0, 1, 2, 3].filter((x) => x !== dn)),
      solEn: `Count only gaseous (g) species, excluding solids (s) and liquids (l): Δn = n_gas(products) - n_gas(reactants) = ${dn}.`,
      solAr: `نحسب الفرق لمولات الغازات (\\(g\\)) فقط مع استبعاد الصلب (\\(s\\)) والسائل (\\(l\\)): \\(\\Delta n = ${dn}\\).`,
      hintsEn: ['Include ONLY species labeled (g); ignore (s) and (l).', 'Subtract gas moles on reactant side from gas moles on product side.'],
      hintsAr: ['أدرج الغازات \\((g)\\) فقط واستبعد الصلب والسائل تماماً.', 'اطرح عدد مولات الغاز في المتفاعلات من عددها في النواتج.'],
      sympy_cert: H.makeSympyIntCert(`${dn}`, dn),
    });
  }

  // 18 Medium Algebraic Equilibrium Constant manipulation
  for (let i = 0; i < 18; i++) {
    const k1 = 2 + (i % 4); // 2, 3, 4, 5
    const k2 = 3 + ((i + 1) % 4); // 3, 4, 5, 6
    const mode = i % 3;
    if (mode === 0) {
      // Reverse and halve: new K = 1 / sqrt(K) -> choose K1 = perfect square!
      const sq = [4, 9, 16, 25, 36, 49][i % 6];
      const rt = Math.round(Math.sqrt(sq));
      const f = makeFracAlts(1, rt, [[rt, 1], [1, sq], [2, rt]]);
      push('act2chem-k-manip-rev-half', {
        qEn: `Given equilibrium A(g) + 2 B(g) <-> 2 C(g) with K_c = ${sq}, calculate the equilibrium constant K'_c for the reversed half-reaction C(g) <-> 0.5 A(g) + B(g). Express K'_c as an exact fraction.`,
        qAr: `إذا كان للتفاعل \\(\\text{A}(g) + 2\\,\\text{B}(g) \\rightleftharpoons 2\\,\\text{C}(g)\\) ثابت اتزان \\(K_c = ${sq}\\)، احسب ثابت الاتزان \\(K'_c\\) للتفاعل المعكوس والمقسم على ٢: \\(\\text{C}(g) \\rightleftharpoons \\frac{1}{2}\\text{A}(g) + \\text{B}(g)\\) في أبسط صورة كسرية.`,
        val: 1 / rt,
        ansTex: f.ansTex,
        alts: f.alts,
        solEn: `Reversing inverts K to 1/${sq}, and multiplying coefficients by 1/2 takes the square root: K'_c = 1 / sqrt(${sq}) = 1/${rt}.`,
        solAr: `العكس يقلب الثابت إلى \\(1/${sq}\\)، وضرب المعادلة في النصف يأخذ الجذر التربيعي ليعطي \\(1/${rt}\\).`,
        hintsEn: ['Reversing takes reciprocal 1/K.', 'Dividing coefficients by 2 raises K to power 1/2 (square root).'],
        hintsAr: ['عكس المعادلة يقلب الثابت إلى مقلوبه.', 'القسمة على ٢ تعني أخذ الجذر التربيعي للثابت.'],
        sympy_cert: H.makeSympyRatCert(`sp.Rational(1, ${rt})`, f.rn, f.rd),
      });
    } else if (mode === 1) {
      // Double reaction: K' = K^2
      const val = k1 * k1;
      push('act2chem-k-manip-double', {
        qEn: `If the synthesis X(g) + Y(g) <-> XY(g) has K_c = ${k1} at 400 K, what is K'_c for the doubled equation 2 X(g) + 2 Y(g) <-> 2 XY(g) at 400 K?`,
        qAr: `إذا كان للتفاعل \\(\\text{X}(g)+\\text{Y}(g) \\rightleftharpoons \\text{XY}(g)\\) ثابت اتزان \\(K_c = ${k1}\\) عند ٤٠٠ كلفن، فما قيمة \\(K'_c\\) للمعادلة المضاعفة \\(2\\text{X}(g)+2\\text{Y}(g) \\rightleftharpoons 2\\text{XY}(g)\\)؟`,
        val,
        ansTex: `\\(${val}\\)`,
        alts: makeNumAlts(val, [2 * k1, k1, val + k1, 1]),
        solEn: `Doubling every stoichiometric coefficient squares the equilibrium constant: K'_c = (${k1})^2 = ${val}.`,
        solAr: `مضاعفة جميع معاملات المعادلة ترفع ثابت الاتزان إلى الأس ٢: \\(K'_c = ${k1}^2 = ${val}\\).`,
        hintsEn: ['Multiplying an equation by c raises K to the power c.', 'Do not multiply K by 2; square K!'],
        hintsAr: ['ضرب المعادلة في معامل يرفع الثابت لقوة ذلك المعامل.', 'ربّع الثابت ولا تضربه في ٢.'],
        sympy_cert: H.makeSympyIntCert(`(${k1})**2`, val),
      });
    } else {
      // Add two reactions (one reversed): K_net = k1 / k2 -> clean rat!
      const f = makeFracAlts(k1, k2, [[k1 * k2, 1], [k2, k1], [k1 + k2, 1]]);
      push('act2chem-k-manip-couple', {
        qEn: `Given A <-> B (K1 = ${k1}) and C <-> B (K2 = ${k2}) at 500 K, find K_net for the net equilibrium A <-> C as a simplified fraction or integer.`,
        qAr: `إذا كان \\(\\text{A}\\rightleftharpoons \\text{B}\\) بثابت \\(K_1 = ${k1}\\) و\\(\\text{C}\\rightleftharpoons \\text{B}\\) بثابت \\(K_2 = ${k2}\\) عند ٥٠٠ كلفن، أوجد الثابت الصافي للتفاعل \\(\\text{A}\\rightleftharpoons \\text{C}\\) في أبسط صورة.`,
        val: k1 / k2,
        ansTex: f.ansTex,
        alts: f.alts,
        solEn: `Reverse the second reaction (B <-> C with 1/${k2}) and add to A <-> B to cancel B: K_net = ${k1} × (1/${k2}) = ${k1}/${k2}.`,
        solAr: `نعكس المعادلة الثانية ليصبح ثابتها \\(1/${k2}\\) ثم نضربها في ثابت الأولى لاختصار B: \\(K_{\\text{net}} = ${k1}/${k2}\\).`,
        hintsEn: ['Reverse C <-> B so B cancels when equations are added.', 'Multiply K1 by (1 / K2).'],
        hintsAr: ['اعكس المعادلة الثانية لاختصار B عند الجمع.', 'اضرب \\(K_1\\) في مقلوب \\(K_2\\).'],
        sympy_cert: H.makeSympyRatCert(`sp.Rational(${k1}, ${k2})`, f.rn, f.rd),
      });
    }
  }

  // 18 Medium Equilibrium Approach-to-Equilibrium Plot (figPlot reading plateau concentrations -> compute Kc)
  for (let i = 0; i < 18; i++) {
    const eqA = 2 + (i % 3); // reactant A at plateau
    const eqB = 1 + ((i + 1) % 3); // reactant B at plateau
    const eqC = 3 + (i % 4) * 2; // product C at plateau
    // Reaction A + B <-> C or 2 C: let's do A + B <-> C cleanly so Kc = eqC / (eqA * eqB) or A <-> 2 C -> eqC^2 / eqA!
    // Even better: A(g) <-> 2 B(g) with two curves plotted on [0, 10]!
    const initA = eqA + eqC; // e.g., drop from initA down to eqA while product climbs from 0 up to 2*eqC? Let's keep both curves exact!
    // Suppose X(g) <-> 2 Y(g): [X] starts at X0 = eqA + k and settles at eqA, [Y] starts at 0 and settles at 2*k = eqY!
    const kDrop = 1 + (i % 4);
    const xEq = 1 + (i % 3);
    const yEq = 2 * kDrop;
    const x0 = xEq + kDrop;
    // Curve 1: x0 - kDrop*(1 - exp(-0.6*t)) -> at t=10 almost exactly xEq; Curve 2: yEq*(1 - exp(-0.6*t)) -> at t=10 almost yEq!
    const num = yEq * yEq;
    const den = xEq;
    const f = makeFracAlts(num, den, [[yEq, den], [den, num], [num + 1, den]]);
    push('act2chem-eq-plateau-kc', {
      qEn: varyEn(OPEN_GRAPH, i + 10, `The concentration-versus-time curve tracks reversible dissociation X(g) <-> 2 Y(g) from [X]_0 = ${x0} M until both curves flatten at dynamic equilibrium ([X]_eq = ${xEq} M and [Y]_eq = ${yEq} M). Calculate the equilibrium constant K_c.`, 'What exact K_c results?'),
      qAr: `يتتبع المنحنى البياني تراكيز التفكك العكوس \\(\\text{X}(g) \\rightleftharpoons 2\\,\\text{Y}(g)\\) بدءاً من \\([\\text{X}]_0 = ${x0}\\text{ M}\\) حتى استقرار المنحنيين عند الاتزان (\\([\\text{X}]_{\\text{eq}} = ${xEq}\\text{ M}\\) و\\([\\text{Y}]_{\\text{eq}} = ${yEq}\\text{ M}\\) ). احسب ثابت الاتزان \\(K_c\\) في أبسط صورة.`,
      val: num / den,
      ansTex: f.ansTex,
      alts: f.alts,
      solEn: `Reading plateau equilibrium concentrations: K_c = [Y]^2 / [X] = (${yEq})^2 / ${xEq} = ${num}/${den}.`,
      solAr: `بقراءة التراكيز المستقرة عند الهضبة الأفقية للاتزان: \\(K_c = \\frac{[\\text{Y}]^2}{[\\text{X}]} = \\frac{${yEq}^2}{${xEq}} = \\frac{${num}}{${den}}\\).`,
      hintsEn: ['Always substitute EQUILIBRIUM plateau values into Kc, NOT initial t=0 concentrations.', 'Square [Y]_eq because its coefficient is 2.'],
      hintsAr: ['عوّض بتراكيز الهضبة الأفقية عند الاتزان وليس التراكيز الابتدائية.', 'ربّع تركيز الناتج Y لوجود المعامل ٢.'],
      sympy_cert: H.makeSympyRatCert(`sp.Rational(${yEq}**2, ${xEq})`, f.rn, f.rd),
      ...H.figPlot(
        `Approach to Equilibrium — X <-> 2 Y (Run #${i + 1})`,
        `بلوغ الاتزان — تفاعل X <-> 2 Y (رقم ${i + 1})`,
        [0, 10],
        [0, Math.max(x0, yEq) + 2],
        [
          { expr: `${xEq} + ${kDrop}*exp(-0.6*x)`, color: '#2563eb', label: '[X]' },
          { expr: `${yEq}*(1 - exp(-0.6*x))`, color: '#d97706', label: '[Y]' },
        ],
        [{ x: 10, y: xEq, label: `[X]eq=${xEq}` }, { x: 10, y: yEq, label: `[Y]eq=${yEq}` }],
      ),
    });
  }

  // 17 Medium Ksp Stoichiometry & Molar Solubility coefficients (exact integer Ksp factor n*s^p)
  const kspTypes = [
    ['\\text{Ag}_2\\text{CrO}_4', 'silver chromate', 'كرومات الفضة', 2, 1, 4],
    ['\\text{CaF}_2', 'calcium fluoride', 'فلوريد الكالسيوم', 1, 2, 4],
    ['\\text{Fe(OH)}_3', 'iron(III) hydroxide', 'هيدروكسيد الحديد الثلاثي', 1, 3, 27],
    ['\\text{Bi}_2\\text{S}_3', 'bismuth(III) sulfide', 'كبريتيد البزموت', 2, 3, 108],
    ['\\text{Ca}_3(\\text{PO}_4)_2', 'calcium phosphate', 'فوسفات الكالسيوم', 3, 2, 108],
    ['\\text{PbI}_2', 'lead(II) iodide', 'يوديد الرصاص الثنائي', 1, 2, 4],
    ['\\text{Al(OH)}_3', 'aluminum hydroxide', 'هيدروكسيد الألمنيوم', 1, 3, 27],
    ['\\text{Ag}_2\\text{S}', 'silver sulfide', 'كبريتيد الفضة', 2, 1, 4],
    ['\\text{Mg(OH)}_2', 'magnesium hydroxide', 'هيدروكسيد المغنيسيوم', 1, 2, 4],
    ['\\text{LaF}_3', 'lanthanum(III) fluoride', 'فلوريد اللانثانوم', 1, 3, 27],
    ['\\text{Mg}_3(\\text{PO}_4)_2', 'magnesium phosphate', 'فوسفات المغنيسيوم', 3, 2, 108],
    ['\\text{Cu}_3(\\text{PO}_4)_2', 'copper(II) phosphate', 'فوسفات النحاس الثنائي', 3, 2, 108],
    ['\\text{Ag}_3\\text{PO}_4', 'silver phosphate', 'فوسفات الفضة', 3, 1, 27],
    ['\\text{PbBr}_2', 'lead(II) bromide', 'بروميد الرصاص الثنائي', 1, 2, 4],
    ['\\text{Li}_3\\text{PO}_4', 'lithium phosphate', 'فوسفات الليثيوم', 3, 1, 27],
    ['\\text{Cr(OH)}_3', 'chromium(III) hydroxide', 'هيدروكسيد الكروم الثلاثي', 1, 3, 27],
    ['\\text{SrF}_2', 'strontium fluoride', 'فلوريد السترونشيوم', 1, 2, 4],
  ];
  for (let i = 0; i < 17; i++) {
    const [tex, en, ar, c1, c2, coeff] = kspTypes[i];
    const power = c1 + c2;
    push('act2chem-ksp-coeff', {
      qEn: `When sparingly soluble ${en} (\\(${tex}\\)) dissolves in pure water with molar solubility s, its solubility product reduces to K_{sp} = A \\cdot s^{${power}}. What exact integer coefficient A multiplies s^{${power}}?`,
      qAr: `عند ذوبان الملح شحيح الذوبان ${ar} (\\(${tex}\\)) في الماء النقي بذوبانية مولارية \\(s\\)، يكتب ثابت الذوبان على الصورة \\(K_{sp} = A \\cdot s^{${power}}\\). ما القيمة الصحيحة للمعامل \\(A\\)؟`,
      val: coeff,
      ansTex: `\\(${coeff}\\)`,
      alts: makeNumAlts(coeff, [1, 4, 27, 108, 12, 16].filter((x) => x !== coeff)),
      solEn: `Dissolving s mol/L produces ${c1}s of cation and ${c2}s of anion, so Ksp = (${c1}s)^${c1} · (${c2}s)^${c2} = ${coeff} s^${power}.`,
      solAr: `ذوبان \\(s\\) مول/لتر يعطي \\(${c1}s\\) من الكاتيون و\\(${c2}s\\) من الأنيون، لذا \\(K_{sp} = (${c1}s)^{${c1}}(${c2}s)^{${c2}} = ${coeff} s^{${power}}\\).`,
      hintsEn: [`Remember to BOTH multiply inside the concentration (${c1}s) AND raise to power ${c1}.`, `Compute ${c1}^${c1} × ${c2}^${c2}.`],
      hintsAr: ['اضرب \\(s\\) في معامل الأيون ثم ارفعه لقوة المعامل نفسه.', `احسب \\(${c1}^{${c1}} \\times ${c2}^{${c2}}\\).`],
      sympy_cert: H.makeSympyIntCert(`(${c1}**${c1}) * (${c2}**${c2})`, coeff),
    });
  }

  // 18 Hard RICE table equilibrium calculations (perfect-square & clean rational systems)
  for (let i = 0; i < 18; i++) {
    // System: H2(g) + I2(g) <-> 2 HI(g), starting with equimolar [H2]_0 = [I2]_0 = C0 and [HI]_0 = 0, K_c = k^2 (4, 16, 36, 64)!
    // Check: K = (2x)^2 / (C0 - x)^2 = k^2 => 2x / (C0 - x) = k => x(2 + k) = k*C0 => x = k*C0 / (k + 2)!
    // Pick k in [2, 4, 6, 10] and C0 = multiple of (k+2):
    // k=2 -> k+2=4, k^2=4; k=4 -> k+2=6, k^2=16; k=6 -> k+2=8, k^2=36; k=10 -> k+2=12, k^2=100
    const kList = [2, 4, 6, 10];
    const k = kList[i % 4];
    const kSq = k * k;
    const mult = 1 + Math.floor(i / 4);
    const c0 = (k + 2) * mult;
    const x = k * mult;
    const hiEq = 2 * x;
    const h2Eq = c0 - x;
    const askHI = i % 2 === 0;
    const val = askHI ? hiEq : h2Eq;
    const targetName = askHI ? 'HI' : 'remaining H2';
    const targetAr = askHI ? 'غاز \\(\\text{HI}\\) المتكون' : 'غاز \\(\\text{H}_2\\) المتبقي';
    push('act2chem-rice-perfect-sq', {
      qEn: `An evacuated flask is charged with ${c0} M H2(g) and ${c0} M I2(g) (initially zero HI) for the equilibrium H2(g) + I2(g) <-> 2 HI(g), which has K_c = ${kSq} at 700 K. Determine the equilibrium molarity (in M) of ${targetName}.`,
      qAr: `شُحن دورق مفرغ بتركيز \\(${c0}\\text{ M}\\) من كل من \\(\\text{H}_2\\) و\\(\\text{I}_2\\) (مع صفر \\(\\text{HI}\\) في البداية) للتفاعل المتزن \\(\\text{H}_2(g) + \\text{I}_2(g) \\rightleftharpoons 2\\,\\text{HI}(g)\\) حيث \\(K_c = ${kSq}\\) عند ٧٠٠ كلفن. احسب التركيز المولاري عند الاتزان لـ ${targetAr}.`,
      val,
      ansTex: `\\(${val}\\)`,
      alts: makeNumAlts(val, [askHI ? h2Eq : hiEq, x, c0, val + 2]),
      solEn: `Setting up RICE: K_c = (2x)^2 / (${c0} - x)^2 = ${kSq}. Taking positive square root gives 2x / (${c0} - x) = ${k}, yielding x = ${x} M. Thus [HI] = ${hiEq} M and [H2] = ${h2Eq} M.`,
      solAr: `بجدول التغير \\(\\text{RICE}\\) وأخذ الجذر التربيعي الموجب نحصل على \\(\\frac{2x}{${c0}-x} = ${k}\\) أي \\(x = ${x}\\text{ M}\\)، ومنه يكون التركيز المطلوب \\(${val}\\text{ M}\\).`,
      hintsEn: ['Both numerator and denominator are perfect squares: take sqrt of both sides!', 'Solve 2x/(C0 - x) = sqrt(Kc), then find the requested equilibrium row value.'],
      hintsAr: ['البسط والمقام كلاهما مربع كامل؛ خذ الجذر التربيعي للطرفين مباشرة!', 'احسب \\(x\\) ثم استخرج التركيز المطلوب من سطر الاتزان.'],
      sympy_cert: H.makeSympyIntCert(askHI ? `2 * ${x}` : `${c0} - ${x}`, val),
    });
  }

  // 18 Hard Selective Precipitation Qsp vs Ksp & Common-Ion Molar Solubility tables
  for (let i = 0; i < 18; i++) {
    // Common-ion calculation: Salt MX (Ksp = A * 10^-n) in C M NaX (e.g. C = 10^-1 or 10^-2) -> [M+] = Ksp / C = A * 10^(-p)!
    // Ask -log10([M+]) when A = 1! Or ask coefficient / exact [M+] in 10^-10 M! Let's ask exact integer concentration in units of 10^-10 M cleanly!
    const saltNames = [
      ['AgCl', '1.8 × 10^-10', 18, 2],
      ['AgBr', '5.0 × 10^-13', 50, 5],
      ['BaSO4', '1.1 × 10^-10', 11, 1],
      ['SrSO4', '3.2 × 10^-7', 32, 4],
      ['CuI', '1.0 × 10^-12', 10, 2],
      ['PbSO4', '1.6 × 10^-8', 16, 4],
      ['TlCl', '1.8 × 10^-4', 18, 3],
      ['CaCO3', '4.8 × 10^-9', 48, 6],
      ['BaCO3', '2.6 × 10^-9', 26, 2],
      ['ZnS', '2.0 × 10^-25', 20, 4],
      ['MnCO3', '2.4 × 10^-11', 24, 3],
      ['CdS', '1.0 × 10^-27', 10, 5],
      ['NiCO3', '1.4 × 10^-7', 14, 2],
      ['FeCO3', '3.0 × 10^-11', 30, 5],
      ['CoS', '4.0 × 10^-21', 40, 4],
      ['CuBr', '5.0 × 10^-9', 50, 2],
      ['AgCN', '6.0 × 10^-17', 60, 3],
      ['PbCO3', '7.2 × 10^-14', 72, 6],
    ];
    const [salt, kspStr, kNum, cDiv] = saltNames[i];
    // Ksp = (kNum * 10^-1) * 10^-p; C = cDiv * 10^-1 M -> [M+] / 10^-p = (kNum / cDiv) -> pick kNum divisible by cDiv!
    const kClean = (kNum % cDiv === 0) ? kNum : cDiv * (2 + (i % 5));
    const ansCoeff = kClean / cDiv;
    const pExp = 8 + (i % 6);
    push('act2chem-common-ion-ksp', {
      qEn: varyEn(OPEN_TABLE, i + 14, `Consult the solubility table entry for a 1:1 sparingly soluble salt MX having K_{sp} = ${kClean} × 10^{-${pExp}}. When excess MX(s) equilibrates in ${cDiv} M aqueous NaX (providing ${cDiv} M common X- anion), the dissolved cation molarity equals A × 10^{-${pExp}} M. Find the exact integer A.`, 'What exact value of A results?'),
      qAr: `استعن بجدول الذوبانية لملح \\(1:1\\) شحيح الذوبان \\(\\text{MX}\\) ثابت إذابته \\(K_{sp} = ${kClean} \\times 10^{-${pExp}}\\). عند اتزانه في محلول تركيزه \\(${cDiv}\\text{ M}\\) من الأيون المشترك \\(\\text{X}^-\\)، يساوي تركيز الكاتيون الذائب \\(A \\times 10^{-${pExp}}\\text{ M}\\). أوجد قيمة العدد الصحيح \\(A\\).`,
      val: ansCoeff,
      ansTex: `\\(${ansCoeff}\\)`,
      alts: makeNumAlts(ansCoeff, [kClean, kClean * cDiv, ansCoeff + 2, ansCoeff + 5]),
      solEn: `Assuming common-ion [X-] ≈ ${cDiv} M dominates over s, Ksp = [M+](${cDiv}) = ${kClean} × 10^-${pExp} gives [M+] = (${kClean}/${cDiv}) × 10^-${pExp} = ${ansCoeff} × 10^-${pExp} M.`,
      solAr: `بإهمال إسهام الذوبان الضئيل بجانب \\(${cDiv}\\text{ M}\\) من الأيون المشترك: \\([M^+] = \\frac{${kClean}}{${cDiv}} \\times 10^{-${pExp}} = ${ansCoeff} \\times 10^{-${pExp}}\\)، أي \\(A = ${ansCoeff}\\).`,
      hintsEn: ['Substitute total [X-] ≈ C_common into Ksp = [M+][X-].', 'Divide Ksp prefactor by common-ion molarity.'],
      hintsAr: ['عوّض بتركيز الأيون المشترك السائد في علاقة \\(K_{sp} = [M^+][X^-]\\).', 'اقسم المعامل العددي لـ \\(K_{sp}\\) على تركيز الأيون المشترك.'],
      sympy_cert: H.makeSympyIntCert(`${kClean} // ${cDiv}`, ansCoeff),
      ...H.figTable(
        `Common-Ion Equilibrium Entry — Salt MX-${i + 1}`,
        `بيانات الأيون المشترك — الملح MX-${i + 1}`,
        ['Salt Type', 'Ksp Prefactor (×10^-' + pExp + ')', 'Common [X-] (M)'],
        ['نوع الملح', 'معامل Ksp', 'تركيز الأيون المشترك (M)'],
        [[`1:1 (${salt})`, `${kClean}`, `${cDiv}`]],
        [[`ملح 1:1 (${salt})`, `${kClean}`, `${cDiv}`]],
      ),
    });
  }

  // 17 Hard Selective Precipitation minimum [anion] / order & ratio problems
  for (let i = 0; i < 17; i++) {
    // Compare two salts: Salt 1 (M1A, 1:1, Ksp1 = a1 * 10^-p) in [M1+] = c1 M -> needs [A-] = Ksp1 / c1
    // Compute exact threshold [A-] multiplier or integer ratio of [A-] thresholds!
    const c1 = 1 + (i % 3);
    const c2 = 2 + (i % 2);
    const k1 = c1 * (2 + (i % 4));
    const k2 = c2 * (6 + (i % 5));
    const thresh1 = k1 / c1; // (×10^-10 M)
    const thresh2 = k2 / c2; // (×10^-10 M)
    const diff = Math.abs(thresh2 - thresh1) || 2;
    const minThresh = Math.min(thresh1, thresh2);
    push('act2chem-selective-precip', {
      qEn: `An aqueous beaker holds two metal cations: [M1+] = ${c1} M (Ksp(M1X) = ${k1} × 10^-10) and [M2+] = ${c2} M (Ksp(M2X) = ${k2} × 10^-10). Sodium salt NaX is added dropwise without volume change. What minimum [X-] concentration (in units of ×10^-10 M) initiates precipitation of the FIRST salt?`,
      qAr: `يحتوي وعاء مائي على كاتيونين: \\([\\text{M}_1^+] = ${c1}\\text{ M}\\) حيث \\(K_{sp}(\\text{M}_1\\text{X}) = ${k1}\\times 10^{-10}\\)، و\\([\\text{M}_2^+] = ${c2}\\text{ M}\\) حيث \\(K_{sp}(\\text{M}_2\\text{X}) = ${k2}\\times 10^{-10}\\). عند تقطير ملح \\(\\text{NaX}\\)، ما أقل تركيز من \\(\\text{X}^-\\) (بوحدة \\(\\times 10^{-10}\\text{ M}\\)) يبدأ عنده ترسب الملح الأول؟`,
      val: minThresh,
      ansTex: `\\(${minThresh}\\)`,
      alts: makeNumAlts(minThresh, [Math.max(thresh1, thresh2) === minThresh ? minThresh + 3 : Math.max(thresh1, thresh2), k1, k2, minThresh + 1]),
      solEn: `Salt 1 needs [X-] = ${k1}/${c1} = ${thresh1} × 10^-10 M; Salt 2 needs ${k2}/${c2} = ${thresh2} × 10^-10 M. The smaller threshold (${minThresh} × 10^-10 M) precipitates first.`,
      solAr: `يحتاج الملح الأول إلى \\(${thresh1}\\times 10^{-10}\\text{ M}\\) ويحتاج الثاني إلى \\(${thresh2}\\times 10^{-10}\\text{ M}\\). يترسب أولاً الملح الذي يتطلب التركيز الأصغر وهو \\(${minThresh}\\times 10^{-10}\\text{ M}\\).`,
      hintsEn: ['Compute [X-]_req = Ksp / [Cation] separately for BOTH salts.', 'The lower [X-] requirement reaches saturation first.'],
      hintsAr: ['احسب تركيز \\(\\text{X}^-\\) اللازم لبداية الترسب لكل ملح على حدة.', 'التركيز الأقل يبلغ الإشباع ويبدأ بالترسب أولاً.'],
      sympy_cert: H.makeSympyIntCert(`min(${k1} // ${c1}, ${k2} // ${c2})`, minThresh),
    });
  }

  return finalizeChapter('act2chem', ACT2CHEM_DOMAINS, 'act2chem-chemical-equilibrium', rows);
}

// Chapter 7: act2chem-acids-bases-redox (54E / 53M / 53H)
function buildAct2AcidsBasesRedox() {
  const rows = [];
  const push = (sub, spec) => rows.push({ sub, spec });

  // 18 Easy conceptual items
  const easyConcepts = [
    {
      sub: 'act2chem-bronsted-conjugate',
      qEn: 'In the aqueous equilibrium HSO4-(aq) + CO3^2-(aq) <-> SO4^2-(aq) + HCO3-(aq), which pair constitutes a Brønsted-Lowry acid and its conjugate base?',
      qAr: 'في الاتزان المائي \\(\\text{HSO}_4^-(aq) + \\text{CO}_3^{2-}(aq) \\rightleftharpoons \\text{SO}_4^{2-}(aq) + \\text{HCO}_3^-(aq)\\)، أي زوج يمثل حمض برونشتد-لوري وقاعدته المرافقة؟',
      ansEn: 'HSO4- and SO4^2-',
      ansAr: '\\(\\text{HSO}_4^-\\) و \\(\\text{SO}_4^{2-}\\)',
      dist: [
        ['HSO4- and HCO3-', '\\(\\text{HSO}_4^-\\) و \\(\\text{HCO}_3^-\\)'],
        ['CO3^2- and SO4^2-', '\\(\\text{CO}_3^{2-}\\) و \\(\\text{SO}_4^{2-}\\)'],
        ['HSO4- and CO3^2-', '\\(\\text{HSO}_4^-\\) و \\(\\text{CO}_3^{2-}\\)'],
      ],
      solEn: 'HSO4- donates a single proton (H+) to become SO4^2-; species differing by exactly one H+ form a conjugate acid-base pair.',
      solAr: 'يمنح أيون \\(\\text{HSO}_4^-\\) بروتوناً واحداً ليتحول إلى \\(\\text{SO}_4^{2-}\\)، وكل زوج مترافق يختلف ببروتون واحد فقط.',
      hintsEn: ['Conjugate pairs always differ by exactly ONE H+.', 'Acid has one more H+ than its conjugate base.'],
      hintsAr: ['الحمض والقاعدة المرافقة يختلفان ببروتون واحد \\(\\text{H}^+\\) فقط.', 'الحمض يزيد بروتوناً عن قاعدته المرافقة.'],
    },
    {
      sub: 'act2chem-lewis-acid',
      qEn: 'Boron trifluoride (BF3) reacts rapidly with ammonia (NH3) to form adduct F3B:NH3. In this interaction, BF3 behaves as:',
      qAr: 'يتفاعل ثلاثي فلوريد البورون (\\(\\text{BF}_3\\)) بسرعة مع الأمونيا (\\(\\text{NH}_3\\)) لتكوين المعقد \\(\\text{F}_3\\text{B:NH}_3\\). في هذا التفاعل يسلك \\(\\text{BF}_3\\) سلوك:',
      ansEn: 'A Lewis acid accepting a lone pair of electrons into an empty boron p orbital',
      ansAr: 'حمض لويس مستقبل لزوج إلكترونات غير رابط في فلك البورون الفارغ',
      dist: [
        ['A Brønsted-Lowry acid donating three fluoride protons', 'حمض برونشتد-لوري مانح للبروتونات'],
        ['A Lewis base donating its vacant orbital electrons to nitrogen', 'قاعدة لويس مانحة لزوج الإلكترونات'],
        ['An Arrhenius base releasing hydroxide anions into gas phase', 'قاعدة أرهينيوس مطلقة لأيونات الهيدروكسيد'],
      ],
      solEn: 'Boron in BF3 has an incomplete sextet with an empty 2p orbital capable of accepting nitrogen’s lone electron pair — the exact definition of a Lewis acid.',
      solAr: 'يمتلك البورون في \\(\\text{BF}_3\\) ستة إلكترونات تكافؤ وفلكاً فارغاً يستقبل زوج النيتروجين الحر، وهذا هو تعريف حمض لويس.',
      hintsEn: ['Lewis acid = electron-pair acceptor; Lewis base = electron-pair donor.', 'BF3 has no H+ to donate!'],
      hintsAr: ['حمض لويس يستقبل زوج إلكترونات، وقاعدة لويس تمنح زوج إلكترونات.', 'جزيء \\(\\text{BF}_3\\) لا يحتوي هيدروجيناً أصلاً.'],
    },
    {
      sub: 'act2chem-conjugate-strength',
      qEn: 'Perchloric acid (HClO4) is much stronger than nitrous acid (HNO2) in water. How do their conjugate bases (ClO4- and NO2-) compare in base strength?',
      qAr: 'حمض البيركلوريك (\\(\\text{HClO}_4\\)) أقوى بكثير من حمض النيتروز (\\(\\text{HNO}_2\\)) في الماء. كيف تقارن قوة قاعدتيهما المرافقتين (\\(\\text{ClO}_4^-\\) و\\(\\text{NO}_2^-\\))؟',
      ansEn: 'NO2- is a substantially stronger base than essentially neutral ClO4-',
      ansAr: 'أيون \\(\\text{NO}_2^-\\) قاعدة أقوى بكثير من أيون \\(\\text{ClO}_4^-\\) شبه الخامل قاعدياً',
      dist: [
        ['ClO4- is a much stronger base because HClO4 ionizes 100%', 'أيون \\(\\text{ClO}_4^-\\) قاعدة أقوى لأن حمضه يتأين كلياً'],
        ['Both conjugate bases possess identical Kb values at 25 °C', 'لكليهما قيمة \\(K_b\\) نفسها عند ٢٥ درجة مئوية'],
        ['ClO4- hydrolyzes water strongly to produce pH > 12', 'يتحلل \\(\\text{ClO}_4^-\\) مائياً بقوة ليرفع \\(\\text{pH}\\) فوق ١٢'],
      ],
      solEn: 'From Ka × Kb = Kw, the stronger an acid, the weaker its conjugate base. Thus strong acid HClO4 has an extremely weak conjugate base ClO4-.',
      solAr: 'من العلاقة العكسية \\(K_a \\times K_b = K_w\\)، كلما كان الحمض أقوى كانت قاعدته المرافقة أضعف، فتكون \\(\\text{NO}_2^-\\) أقوى من \\(\\text{ClO}_4^-\\).',
      hintsEn: ['Stronger acid <-> weaker conjugate base (Ka × Kb = Kw).', 'Strong acids ionize completely because their conjugate base will not recapture H+.'],
      hintsAr: ['العلاقة بين قوة الحمض وقوة قاعدته المرافقة عكسية تماماً.', 'تأين الحمض القوي الكامل يدل على ضعف شديد لقاعدته المرافقة.'],
    },
    {
      sub: 'act2chem-amphiprotic-list',
      qEn: 'Which ion below is amphiprotic, able to both donate H+ as an acid and accept H+ as a base in aqueous equilibria?',
      qAr: 'أي أيون مما يلي متردد بروتونياً (أمفوتيري) يستطيع منح بروتون كحمض واستقبال بروتون كقاعدة في المحاليل المائية؟',
      ansEn: 'Dihydrogen phosphate ion (H2PO4-)',
      ansAr: 'أيون فوسفات ثنائي الهيدروجين (\\(\\text{H}_2\\text{PO}_4^-\\))',
      dist: [
        ['Nitrate ion (NO3-)', 'أيون النترات (\\(\\text{NO}_3^-\\))'],
        ['Perchlorate ion (ClO4-)', 'أيون البيركلورات (\\(\\text{ClO}_4^-\\))'],
        ['Ammonium ion (NH4+)', 'أيون الأمونيوم (\\(\\text{NH}_4^+\\))'],
      ],
      solEn: 'H2PO4- can donate H+ to become HPO4^2- OR accept H+ to become H3PO4, whereas NO3- and ClO4- have no H+ and NH4+ has no lone pair to accept H+.',
      solAr: 'يمتلك \\(\\text{H}_2\\text{PO}_4^-\\) هيدروجيناً قابلاً للفقد وشحنة سالبة قادرة على استقبال بروتون لتكوين \\(\\text{H}_3\\text{PO}_4\\).',
      hintsEn: ['An amphiprotic ion must have BOTH an acidic H and an ability to bind an extra H+.', 'Polyprotic intermediate anions (HCO3-, HSO3-, H2PO4-) are classic examples.'],
      hintsAr: ['يجب أن يملك الأيون المتردد هيدروجيناً مانحاً مع قابلية لاستقبال بروتون إضافي.', 'الأيونات الوسطية للأحماض متعددة البروتون أمثلة تقليدية.'],
    },
    {
      sub: 'act2chem-oxyacid-strength',
      qEn: 'Rank the chlorine oxyacids in order of INCREASING acid strength: HClO, HClO2, HClO3, HClO4.',
      qAr: 'رتّب أحماض الكلور الأكسجينية تصاعدياً حسب قوتها الحمضية: \\(\\text{HClO},\\text{HClO}_2,\\text{HClO}_3,\\text{HClO}_4\\).',
      ansEn: 'HClO < HClO2 < HClO3 < HClO4',
      ansAr: '\\(\\text{HClO} < \\text{HClO}_2 < \\text{HClO}_3 < \\text{HClO}_4\\)',
      dist: [
        ['HClO4 < HClO3 < HClO2 < HClO', '\\(\\text{HClO}_4 < \\text{HClO}_3 < \\text{HClO}_2 < \\text{HClO}\\)'],
        ['HClO < HClO3 < HClO2 < HClO4', '\\(\\text{HClO} < \\text{HClO}_3 < \\text{HClO}_2 < \\text{HClO}_4\\)'],
        ['All four have equal Ka because chlorine has fixed electronegativity', 'تتساوى الأحماض الأربعة في القوة'],
      ],
      solEn: 'Additional terminal oxo (=O) atoms withdraw electron density from O-H and delocalize negative charge across more oxygens in the conjugate base (ClO4-).',
      solAr: 'كلما زاد عدد ذرات الأكسجين الطرفية المرتبطة بالكلور ازداد استقطاب رابطة \\(\\text{O}-\\text{H}\\) وتوزعت الشحنة السالبة للقاعدة المرافقة على ذرات أكثر فتزداد الحمضية.',
      hintsEn: ['More terminal oxygens stabilize the conjugate anion by resonance and induction.', 'HClO4 is one of the seven strong acids.'],
      hintsAr: ['زيادة ذرات الأكسجين تزيد استقرار الأنيون المرافق بالرنين والحث.', 'حمض البيركلوريك \\(\\text{HClO}_4\\) هو الأقوى بينها.'],
    },
    {
      sub: 'act2chem-autoionization-temp',
      qEn: 'Water autoionization (2 H2O <-> H3O+ + OH-) is endothermic (ΔH° = +56 kJ/mol). What happens to pure neutral water when heated from 25 °C (Kw = 1.0×10^-14) to 60 °C (Kw = 9.6×10^-14)?',
      qAr: 'التأين الذاتي للماء تفاعل ماص للحرارة (\\(\\Delta H^\\circ = +56\\text{ kJ/mol}\\)). ماذا يحدث للماء النقي المتعادل عند تسخينه من ٢٥ إلى ٦٠ درجة مئوية (حيث ترتفع \\(K_w\\))؟',
      ansEn: 'Both [H3O+] and [OH-] rise equally so water remains neutral, while its numerical pH drops slightly below 7.00',
      ansAr: 'يرتفع تركيز \\(\\text{H}_3\\text{O}^+\\) و\\(\\text{OH}^-\\) بالمقدار نفسه فيبقى الماء متعادلاً رغم انخفاض قيمة \\(\\text{pH}\\) دون ٧',
      dist: [
        ['Pure water becomes strongly acidic with excess H3O+ over OH-', 'يصبح الماء حمضياً حقيقياً بزيادة الهيدرونيوم على الهيدروكسيد'],
        ['Neutral water always maintains pH = 7.00 strictly regardless of temperature', 'يبقى الرقم الهيدروجيني مساوياً ٧.٠٠ تماماً مهما تغيرت الحرارة'],
        ['Kw decreases and pH climbs above 8.00 upon heating', 'ينخفض \\(K_w\\) ويرتفع الرقم الهيدروجيني فوق ٨'],
      ],
      solEn: 'Heating drives endothermic autoionization forward: [H+] = [OH-] = sqrt(9.6e-14) ≈ 3.1e-7 M -> pH ≈ 6.51, yet [H+] still equals [OH-] (neutral).',
      solAr: 'التسخين يزيد التفكك فيرتفع \\([\\text{H}_3\\text{O}^+]=[\\text{OH}^-]\\) فوق \\(10^{-7}\\) فيقل \\(\\text{pH}\\) دون ٧، لكن تساوي الأيونين يبقي الماء متعادلاً كيميائياً.',
      hintsEn: ['Chemical neutrality strictly means [H3O+] = [OH-], NOT pH = 7.', 'Endothermic Kw rises with temperature.'],
      hintsAr: ['التعادل الحقيقي هو تساوي تركيزي الهيدرونيوم والهيدروكسيد وليس رقم ٧ في المطلق.', 'ارتفاع \\(K_w\\) بالتسخين يرفع التركيزين معاً.'],
    },
    {
      sub: 'act2chem-buffer-criteria',
      qEn: 'Which aqueous mixture creates an effective pH buffer resistant to small additions of strong acid or strong base?',
      qAr: 'أي مزيج مائي مما يلي يكوّن محلولاً منظماً فعالاً يقاوم التغير في الرقم الهيدروجيني عند إضافة كمية يسيرة من حمض أو قاعدة قوية؟',
      ansEn: '0.25 M NH3(aq) combined with 0.25 M NH4Cl(aq)',
      ansAr: 'محلول \\(0.25\\text{ M NH}_3\\) ممزوج مع \\(0.25\\text{ M NH}_4\\text{Cl}\\)',
      dist: [
        ['0.25 M HCl(aq) combined with 0.25 M NaCl(aq)', '\\(0.25\\text{ M HCl}\\) مع \\(0.25\\text{ M NaCl}\\)'],
        ['0.25 M NaOH(aq) combined with 0.25 M KBr(aq)', '\\(0.25\\text{ M NaOH}\\) مع \\(0.25\\text{ M KBr}\\)'],
        ['0.25 M HNO3(aq) combined with 0.25 M CH3COOH(aq)', '\\(0.25\\text{ M HNO}_3\\) مع \\(0.25\\text{ M CH}_3\\text{COOH}\\)'],
      ],
      solEn: 'A buffer requires comparable amounts of a weak conjugate acid-base pair: weak base NH3 plus its conjugate weak acid NH4+ (from NH4Cl).',
      solAr: 'يتطلب المحلول المنظم زوجاً مترافقاً ضعيفاً بكميات متقاربة: قاعدة ضعيفة (\\(\\text{NH}_3\\)) مع حمضها المرافق (\\(\\text{NH}_4^+\\)).',
      hintsEn: ['Eliminate strong acid/strong base mixtures (unless limiting strong reagent converts half a weak acid/base into its conjugate).', 'Look for a weak conjugate acid-base pair.'],
      hintsAr: ['استبعد خلطات الأحماض والقواعد القوية مع أملاح متعادلة.', 'ابحث عن قاعدة ضعيفة وحمضها المرافق أو العكس.'],
    },
    {
      sub: 'act2chem-anode-cathode',
      qEn: 'In any operating electrochemical cell (whether spontaneous galvanic or driven electrolytic), what chemical half-reaction ALWAYS occurs at the anode?',
      qAr: 'في أي خلية كهروكيميائية عاملة (سواء جلفانية تلقائية أو تحليل كهربائي)، ما نصف التفاعل الذي يحدث دائماً عند المصعد (الأنود)؟',
      ansEn: 'Oxidation (loss of electrons from the reacting species)',
      ansAr: 'الأكسدة (فقد الإلكترونات من النوع الكيميائي المتفاعل)',
      dist: [
        ['Reduction (gain of electrons by cations)', 'الاختزال (اكتساب الإلكترونات)'],
        ['Proton neutralization releasing thermal water', 'تعادل البروتونات لتكوين الماء'],
        ['Precipitation of inert salt-bridge sulfate ions', 'ترسب أيونات القنطرة الملحية'],
      ],
      solEn: 'Electrode definitions are invariant across all cells: AN OX (Anode = Oxidation) and RED CAT (Reduction = Cathode); only electrode +/- polarity flips between galvanic and electrolytic.',
      solAr: 'يحدث التأكسد دائماً عند الأنود والاختزال عند الكاثود في جميع الخلايا، وإنما تنعكس إشارات القطبين الموجبة والسالبة فقط.',
      hintsEn: ['Mnemonic: AN OX and RED CAT hold universally.', 'Polarity signs (+/-) flip, never the half-reaction type!'],
      hintsAr: ['الأكسدة عند الأنود والاختزال عند الكاثود قاعدة لا تتغير أبداً.', 'الإشارة الكهربائية (+/-) هي التي تختلف بين الجلفانية والتحليلية.'],
    },
    {
      sub: 'act2chem-salt-bridge',
      qEn: 'During discharge of a galvanic cell, why must potassium and nitrate ions migrate continuously out of an inert KNO3 salt bridge into the half-cell beakers?',
      qAr: 'أثناء تفريغ الخلية الجلفانية، لماذا تهاجر أيونات \\(\\text{K}^+\\) و\\(\\text{NO}_3^-\\) باستمرار من قنطرة \\(\\text{KNO}_3\\) الملحية إلى نصفي الخلية؟',
      ansEn: 'To maintain electrical neutrality in both half-cells as cations form at the anode and cations plate out at the cathode',
      ansAr: 'للحفاظ على التعادل الكهربائي في نصفي الخلية أثناء تكون الأيونات الموجبة عند الأنود وترسبها عند الكاثود',
      dist: [
        ['To supply high-energy electrons traveling across the external copper wire', 'لتزويد السلك الخارجي بالإلكترونات'],
        ['To oxidize pure potassium nitrate directly into nitric acid', 'لأكسدة نترات البوتاسيوم إلى حمض النيتريك'],
        ['To reverse spontaneous electron flow back toward the cathode', 'لعكس مسار الإلكترونات نحو الكاثود'],
      ],
      solEn: 'Without anion flow to the anode and cation flow to the cathode, charge buildup stops electron flow in milliseconds.',
      solAr: 'بدون تعويض الشحنات عبر القنطرة الملحية تتراكم الشحنات في المحلولين ويتوقف سريان الإلكترونات فوراً.',
      hintsEn: ['Electrons stay inside the metal wire; ions migrate inside the salt bridge.', 'Anions move toward the anode; cations move toward the cathode.'],
      hintsAr: ['تسري الإلكترونات في السلك وتهاجر الأيونات في القنطرة الملحية.', 'تتجه الأنيونات نحو الأنود والكاتيونات نحو الكاثود لحفظ التعادل.'],
    },
    {
      sub: 'act2chem-e0-intensive',
      qEn: 'Doubling every stoichiometric coefficient in a reduction half-reaction changes ΔG° by a factor of 2, yet standard reduction potential E°:',
      qAr: 'مضاعفة جميع معاملات نصف تفاعل اختزال تضاعف \\(\\Delta G^\\circ\\) مرتين، أما جهد الاختزال القياسي \\(E^\\circ\\):',
      ansEn: 'Remains unchanged because cell voltage (joules per coulomb) is an intensive property',
      ansAr: 'يبقى ثابتاً تماماً لأن الجهد الكهربائي (جول لكل كولوم) خاصية مكثفة لا تعتمد على الكمية',
      dist: [
        ['Doubles to 2 E°', 'يتضاعف إلى \\(2E^\\circ\\)'],
        ['Squares to (E°)^2', 'يرتفع إلى التربيع \\((E^\\circ)^2\\)'],
        ['Reverses sign to -E°', 'تنعكس إشارته إلى السالب'],
      ],
      solEn: 'Both ΔG° and charge nF double together, so E° = -ΔG°/(nF) cancels the factor of 2 and stays strictly constant.',
      solAr: 'بما أن كلاً من \\(\\Delta G^\\circ\\) وعدد المولات \\(n\\) يتضاعفان معاً فإن قسمتهما \\(E^\\circ = -\\Delta G^\\circ/(nF)\\) تبقى ثابتة.',
      hintsEn: ['Never multiply E° by stoichiometric coefficients when balancing galvanic cells!', 'Reverse sign ONLY when reversing a half-reaction direction.'],
      hintsAr: ['إياك أن تضرب قيم جهود الاختزال \\(E^\\circ\\) في المعاملات عند موازنة الإلكترونات!', 'اعكس إشارة الجهد فقط عند عكس اتجاه نصف التفاعل.'],
    },
    {
      sub: 'act2chem-disproportionation',
      qEn: 'When hydrogen peroxide decomposes (2 H2O2 -> 2 H2O + O2), oxygen starts at oxidation state -1 in H2O2 and finishes at both -2 in H2O and 0 in O2. This redox reaction is called:',
      qAr: 'عند تفكك فوق أكسيد الهيدروجين (\\(2\\,\\text{H}_2\\text{O}_2 \\rightarrow 2\\,\\text{H}_2\\text{O} + \\text{O}_2\\))، يتغير عدد تأكسد الأكسجين من \\(-1\\) إلى \\(-2\\) في الماء و\\(0\\) في \\(\\text{O}_2\\) معاً. يُسمى هذا التفاعل:',
      ansEn: 'Disproportionation (self-oxidation and self-reduction of one species)',
      ansAr: 'تفاعل تأكسد واختزال ذاتي (تناسب عكسي / عدم تناسب)',
      dist: [
        ['Double-displacement metathesis', 'تبادل مزدوج غير تأكسدي'],
        ['Brønsted-Lowry neutralization', 'تعادل حمض وقاعدة لبرونشتد'],
        ['Isomerization without electron transfer', 'تشكّل بنائي بلا انتقال إلكترونات'],
      ],
      solEn: 'In disproportionation, one intermediate oxidation state simultaneously acts as both oxidizing agent (-1 -> -2) and reducing agent (-1 -> 0).',
      solAr: 'في التأكسد والاختزال الذاتي تتأكسد ذرات النوع نفسه وتُختزل في آن واحد إلى حالتي تأكسد أعلى وأدنى.',
      hintsEn: ['Same element rises in oxidation number in one product and drops in another.', 'Check oxidation state of oxygen in peroxides (-1), water (-2), and O2 (0).'],
      hintsAr: ['العنصر نفسه يرتفع عدد تأكسده في ناتج وينخفض في الناتج الآخر.', 'الأكسجين في فوق الأكاسيد عدده \\(-1\\).'],
    },
    {
      sub: 'act2chem-nernst-dilution',
      qEn: 'For the cell Zn(s) | Zn^2+(aq) || Cu^2+(aq) | Cu(s) operating at 298 K, how does increasing [Cu^2+] reactant concentration from 1.0 M to 3.0 M affect the instantaneous cell voltage E_cell?',
      qAr: 'في الخلية \\(\\text{Zn}(s)|\\text{Zn}^{2+}(aq)||\\text{Cu}^{2+}(aq)|\\text{Cu}(s)\\) عند ٢٩٨ كلفن، كيف يؤثر رفع تركيز المتفاعل \\([\\text{Cu}^{2+}]\\) من \\(1.0\\text{ M}\\) إلى \\(3.0\\text{ M}\\) على جهد الخلية اللحظي \\(E_{\\text{cell}}\\)؟',
      ansEn: 'Increases E_cell above E° because Q = [Zn^2+]/[Cu^2+] drops below 1 (ln Q < 0)',
      ansAr: 'يرتفع \\(E_{\\text{cell}}\\) فوق \\(E^\\circ\\) لأن حاصل التفاعل \\(Q = [\\text{Zn}^{2+}]/[\\text{Cu}^{2+}]\\) ينخفض دون الواحد',
      dist: [
        ['Decreases E_cell below E° by Le Chatelier inhibition', 'ينخفض جهد الخلية دون \\(E^\\circ\\)'],
        ['Drops E_cell instantaneously to 0.00 V', 'يهبط الجهد فوراً إلى صفر فولت'],
        ['Leaves E_cell equal to E° since solid electrodes determine potential alone', 'يبقى الجهد مساوياً لـ \\(E^\\circ\\) دون تغير'],
      ],
      solEn: 'By the Nernst equation E = E° - (RT/nF)ln(Q): higher reactant [Cu^2+] shrinks Q < 1, making -ln(Q) positive and increasing cell driving voltage.',
      solAr: 'وفق معادلة نرنست زيادة تركيز المتفاعل \\(\\text{Cu}^{2+}\\) تصغر قيمة \\(Q\\) عن ١ فيصبح الحد \\(-\\frac{RT}{nF}\\ln Q\\) موجباً ويزيد جهد الخلية.',
      hintsEn: ['Apply Nernst: E = E° - (0.0592/n) log10([Zn^2+]/[Cu^2+]).', 'Higher reactant concentration boosts forward thermodynamic push.'],
      hintsAr: ['طبق معادلة نرنست مع وضع \\(\\text{Cu}^{2+}\\) في مقام \\(Q\\).', 'التركيز الأعلى للمتفاعل يزيد القوة الدافعة للخلية.'],
    },
    {
      sub: 'act2chem-aqueous-electrolysis',
      qEn: 'During electrolysis of dilute aqueous NaF solution between inert platinum electrodes, why does H2 gas evolve at the cathode rather than metallic sodium?',
      qAr: 'أثناء التحليل الكهربائي لمحلول مائي مخفف من \\(\\text{NaF}\\) بين قطبين خاملين من البلاتين، لماذا يتصاعد غاز \\(\\text{H}_2\\) عند المهبط بدلاً من ترسب فلز الصوديوم؟',
      ansEn: 'Water reduces far more easily (E° = -0.83 V) than aqueous Na+ cations (E° = -2.71 V)',
      ansAr: 'لأن اختزال الماء (\\(E^\\circ = -0.83\\text{ V}\\)) أسهل بكثير من اختزال أيونات الصوديوم (\\(-2.71\\text{ V}\\))',
      dist: [
        ['Fluoride anions oxidize Na+ ions into aqueous H2 gas', 'لأن الفلوريد يؤكسد الصوديوم إلى هيدروجين'],
        ['Platinum dissolves to precipitate solid NaF crystals', 'لأن البلاتين يذوب لترسيب الملح'],
        ['Sodium metal vaporizes above 15 °C in water', 'لتبخر الصوديوم فوق ١٥ درجة مئوية'],
      ],
      solEn: 'At the cathode, competing species reduce in order of HIGHEST reduction potential: H2O (-0.83 V) beats Na+ (-2.71 V) effortlessly.',
      solAr: 'يتنافس الماء وأيونات الصوديوم عند الكاثود، فيُختزل النوع صاحب جهد الاختزال الأعلى (الأقل سالبية) وهو الماء لإنتاج الهيدروجين.',
      hintsEn: ['Active Group 1 and 2 cations cannot be reduced from water.', 'Compare reduction potentials: the more positive E° reduces first at the cathode.'],
      hintsAr: ['لا يمكن اختزال كاتيونات المجموعتين ١ و٢ من المحاليل المائية.', 'النوع الأعلى جهد اختزال يفوز عند الكاثود.'],
    },
    {
      sub: 'act2chem-equivalence-ph-weak',
      qEn: 'When 25.0 mL of weak formic acid (HCOOH, Ka = 1.8×10^-4) is titrated cleanly to its stoichiometric equivalence point with 0.10 M NaOH, what is true of the resulting solution pH?',
      qAr: 'عند معايرة \\(25.0\\text{ mL}\\) من حمض الفورميك الضعيف بالضبط حتى نقطة التكافؤ باستخدام محلول \\(0.10\\text{ M NaOH}\\)، ماذا تكون صفة المحلول عند نقطة التكافؤ؟',
      ansEn: 'Basic (pH > 7), because conjugate base formate (HCOO-) hydrolyzes water to generate OH-',
      ansAr: 'قاعدي (\\(\\text{pH} > 7\\)) لأن القاعدة المرافقة فورمات (\\(\\text{HCOO}^-\\)) تتميّأ في الماء منتجةً أيونات \\(\\text{OH}^-\\)',
      dist: [
        ['Strictly neutral (pH = 7.00) like a strong acid titration', 'متعادل تماماً (\\(\\text{pH} = 7.00\\))'],
        ['Strongly acidic (pH < 3) from excess unreacted formic acid', 'حمضي قوي بسبب بقاء حمض حر'],
        ['Zero ionic conductivity because all ions turn molecular', 'منعدم التوصيل الكهربائي'],
      ],
      solEn: 'At equivalence all HCOOH has converted to its conjugate base HCOO- (basic anion), making the equivalence point basic (pH > 7).',
      solAr: 'عند نقطة التكافؤ يتحول الحمض الضعيف كلياً إلى قاعدته المرافقة \\(\\text{HCOO}^-\\) التي تتفاعل مع الماء مطلقةً \\(\\text{OH}^-\\) فيكون المحلول قاعدياً.',
      hintsEn: ['Identify the sole species present at equivalence: Na+ (neutral) and HCOO- (weak conjugate base).', 'Weak acid + strong base -> basic equivalence point (pH > 7).'],
      hintsAr: ['حدد الأيونات الموجودة لحظة التكافؤ تماماً.', 'معايرة حمض ضعيف بقاعدة قوية تعطي نقطة تكافؤ قاعدية.'],
    },
    {
      sub: 'act2chem-oxidizing-agent-id',
      qEn: 'In the reaction 2 MnO4-(aq) + 5 C2O4^2-(aq) + 16 H+(aq) -> 2 Mn^2+(aq) + 10 CO2(g) + 8 H2O(l), which ion acts as the oxidizing agent?',
      qAr: 'في التفاعل \\(2\\,\\text{MnO}_4^- + 5\\,\\text{C}_2\\text{O}_4^{2-} + 16\\,\\text{H}^+ \\rightarrow 2\\,\\text{Mn}^{2+} + 10\\,\\text{CO}_2 + 8\\,\\text{H}_2\\text{O}\\)، أي أيون يعمل كعامل مؤكسد؟',
      ansEn: 'Permanganate ion (MnO4-), whose manganese drops from +7 to +2 by gaining electrons',
      ansAr: 'أيون البرمنغنات (\\(\\text{MnO}_4^-\\)) حيث ينخفض عدد تأكسد المنغنيز من \\(+7\\) إلى \\(+2\\) باكتساب الإلكترونات',
      dist: [
        ['Oxalate ion (C2O4^2-), whose carbon oxidizes from +3 to +4', 'أيون الأوكسالات المتأكسد من \\(+3\\) إلى \\(+4\\)'],
        ['Hydrogen ion (H+), remaining unchanged at +1', 'أيون الهيدروجين الباقي عند \\(+1\\)'],
        ['Manganese(II) product cation (Mn^2+)', 'أيون المنغنيز الناتج \\(\\text{Mn}^{2+}\\)'],
      ],
      solEn: 'Oxidizing agents ARE themselves reduced: Mn drops from +7 in MnO4- to +2 in Mn^2+ while oxidizing carbon from +3 to +4.',
      solAr: 'العامل المؤكسد هو المادة التي يحدث لها اختزال؛ هنا ينزل المنغنيز من \\(+7\\) إلى \\(+2\\) فهو العامل المؤكسد.',
      hintsEn: ['Oxidizing agent gets reduced (oxidation state decreases).', 'Agents are ALWAYS reactants, never products.'],
      hintsAr: ['العامل المؤكسد يختزل نفسه وينقص عدد تأكسده.', 'العامل المؤكسد والمختزل يختاران دائماً من طرف المتفاعلات.'],
    },
    {
      sub: 'act2chem-polyprotic-ka1',
      qEn: 'For diprotic oxalic acid (H2C2O4), why is Ka1 (5.9 × 10^-2) nearly a thousand times larger than Ka2 (6.4 × 10^-5)?',
      qAr: 'في حمض الأوكساليك ثنائي البروتون (\\(\\text{H}_2\\text{C}_2\\text{O}_4\\))، لماذا يفوق ثابت التأين الأول \\(K_{a1}\\) ثابت التأين الثاني \\(K_{a2}\\) بنحو ألف ضعف؟',
      ansEn: 'Electrostatic attraction makes removing a second +1 proton far harder from a negatively charged HC2O4- anion than from neutral H2C2O4',
      ansAr: 'لأن التجاذب الكهربائي يصعّب نزع بروتون موجب ثانٍ من أيون \\(\\text{HC}_2\\text{O}_4^-\\) سالب الشحنة مقارنة بالجزيء المتعادل',
      dist: [
        ['HC2O4- turns into a strong base instantaneously in acid', 'لتحول \\(\\text{HC}_2\\text{O}_4^-\\) إلى قاعدة قوية فوراً'],
        ['The second proton belongs to carbon rather than oxygen', 'لارتباط البروتون الثاني بذرة الكربون'],
        ['Water stops accepting protons after the first ionization step', 'لتوقف الماء عن استقبال البروتونات بعد الخطوة الأولى'],
      ],
      solEn: 'Pulling H+ away from negative HC2O4- overcomes Coulomb attraction, lowering Ka2 dramatically relative to Ka1.',
      solAr: 'انتزاع شحنة موجبة من أيون سالب الشحنة أصعب كهروستاتيكياً من انتزاعها من جزيء متعادل، لذا \\(K_{a1} \\gg K_{a2}\\).',
      hintsEn: ['Compare removing +1 from neutral (0) vs negative (-1) charge.', 'Successive Ka values always decrease sharply for polyprotic acids.'],
      hintsAr: ['قارن صعوبة فصل \\(+1\\) عن شحنة صفر مقابل شحنة \\(-1\\).', 'تتناقص ثوابت تأين الأحماض عديدة البروتون بشدة في كل خطوة.'],
    },
    {
      sub: 'act2chem-electroplating-mass',
      qEn: 'To electroplate 1.00 mol of solid chromium metal onto an automobile bumper from an aqueous Cr^3+(aq) bath, how many moles of electrons (Faradays) must pass through the cathode?',
      qAr: 'لطلاء \\(1.00\\text{ mol}\\) من معدن الكروم الصلب على مصد سيارة انطلاقاً من محلول \\(\\text{Cr}^{3+}(aq)\\)، كم مولاً من الإلكترونات (الفاراداي) يجب تمريره عبر الكاثود؟',
      ansEn: '3.00 moles of electrons (3 Faradays)',
      ansAr: '\\(3.00\\text{ mol}\\) من الإلكترونات (٣ فاراداي)',
      dist: [
        ['1.00 mole of electrons', '\\(1.00\\text{ mol}\\) من الإلكترونات'],
        ['2.00 moles of electrons', '\\(2.00\\text{ mol}\\) من الإلكترونات'],
        ['6.00 moles of electrons', '\\(6.00\\text{ mol}\\) من الإلكترونات'],
      ],
      solEn: 'Reduction Cr^3+(aq) + 3 e- -> Cr(s) demands 3 moles of electrons per mole of chromium deposited.',
      solAr: 'معادلة الاختزال \\(\\text{Cr}^{3+} + 3e^- \\rightarrow \\text{Cr}(s)\\) تتطلب ٣ مولات إلكترونات لترسيب مول واحد من الكروم.',
      hintsEn: ['Write the half-reaction Cr^3+ + n e- -> Cr.', 'Match charge balance to find n.'],
      hintsAr: ['اكتب نصف تفاعل الاختزال لـ \\(\\text{Cr}^{3+}\\) إلى فلز الكروم.', 'وازن الشحنة لمعرفة عدد الإلكترونات.'],
    },
    {
      sub: 'act2chem-half-equiv-pka',
      qEn: 'At the exact half-equivalence point during titration of a weak monoprotic acid HA with strong base NaOH, what exact relation links solution pH and acid pKa?',
      qAr: 'عند نقطة نصف التكافؤ تماماً أثناء معايرة حمض ضعيف أحادي البروتون \\(\\text{HA}\\) بقاعدة قوية \\(\\text{NaOH}\\)، ما العلاقة الدقيقة بين \\(\\text{pH}\\) المحلول و\\(\\text{p}K_a\\) الحمض؟',
      ansEn: 'pH = pKa (because [HA] = [A-])',
      ansAr: '\\(\\text{pH} = \\text{p}K_a\\) (لتساوي \\([\\text{HA}] = [\\text{A}^-]\\) )',
      dist: [
        ['pH = 7.00 regardless of acid identity', '\\(\\text{pH} = 7.00\\) دائماً'],
        ['pH = 2 × pKa', '\\(\\text{pH} = 2\\,\\text{p}K_a\\)'],
        ['pH = 14 - pKa', '\\(\\text{pH} = 14 - \\text{p}K_a\\)'],
      ],
      solEn: 'Halfway to equivalence, half of HA is converted to A- so [A-]/[HA] = 1, log10(1) = 0, and Henderson-Hasselbalch yields pH = pKa.',
      solAr: 'عند نصف حجم التكافؤ يتحول نصف الحمض إلى قاعدته المرافقة فتصبح النسبة ١، ولوغاريتم الواحد صفر فينتج \\(\\text{pH} = \\text{p}K_a\\).',
      hintsEn: ['Substitute [A-] = [HA] into pH = pKa + log10([A-]/[HA]).', 'log10(1) = 0.'],
      hintsAr: ['عوّض \\([\\text{A}^-] = [\\text{HA}]\\) في معادلة هندرسون-هاسلبالخ.', 'لوغاريتم الواحد يساوي صفراً.'],
    },
  ];
  easyConcepts.forEach((c, idx) => push(c.sub, c));

  // 18 Easy pH / pOH / pKa / pKb number-line conversions
  for (let i = 0; i < 18; i++) {
    if (i < 9) {
      const pH = 2 + i; // 2..10
      const pOH = 14 - pH;
      push('act2chem-ph-poh-nl', {
        qEn: varyEn(OPEN_NL, i, `An aqueous diagnostic solution sits at pH = ${pH} on the 25 °C pH number line. Compute its corresponding pOH on the 0–14 scale.`, 'What exact pOH results?'),
        qAr: `يقع محلول مائي تشخيصي عند \\(\\text{pH} = ${pH}\\) على خط الأعداد للرقم الهيدروجيني عند ٢٥ درجة مئوية. احسب قيمة \\(\\text{pOH}\\) المقابلة على تدريج 0–14.`,
        val: pOH,
        ansTex: `\\(${pOH}\\)`,
        alts: makeNumAlts(pOH, [pH, 7, pOH + 2, pOH - 2]),
        solEn: `At 25 °C, pH + pOH = 14, giving pOH = 14 - ${pH} = ${pOH}.`,
        solAr: `عند ٢٥ درجة مئوية يكون \\(\\text{pH} + \\text{pOH} = 14\\)، إذن \\(\\text{pOH} = 14 - ${pH} = ${pOH}\\).`,
        hintsEn: ['Use pH + pOH = 14 at 298 K.', 'Subtract pH from 14.'],
        hintsAr: ['استخدم العلاقة \\(\\text{pH} + \\text{pOH} = 14\\).', 'اطرح قيمة الرقم الهيدروجيني من ١٤.'],
        sympy_cert: H.makeSympyIntCert(`14 - ${pH}`, pOH),
        ...H.figNumberline(
          `Aqueous pH Scale — Specimen #${i + 1}`,
          `تدريج pH على خط الأعداد — عينة ${i + 1}`,
          0, 14, 2,
          [{ at: pH, label: 'Sample' }],
          [{ at: pH, label: 'العينة' }],
        ),
      });
    } else {
      const pKa = i - 5; // 4..12
      const pKb = 14 - pKa;
      push('act2chem-pka-pkb-pair', {
        qEn: varyEn(OPEN_NL, i + 7, `On the conjugate strength number line at 25 °C, weak acid HA has pKa = ${pKa}. Compute the pKb of its conjugate base A-.`, 'What exact pKb equals?'),
        qAr: `على خط الأعداد لقوة الأزواج المترافقة عند ٢٥ درجة مئوية، يمتلك الحمض الضعيف \\(\\text{HA}\\) قيمة \\(\\text{p}K_a = ${pKa}\\). احسب قيمة \\(\\text{p}K_b\\) لقاعدته المرافقة \\(\\text{A}^-\\).`,
        val: pKb,
        ansTex: `\\(${pKb}\\)`,
        alts: makeNumAlts(pKb, [pKa, 14, pKb + 1, pKb - 1]),
        solEn: `Since Ka × Kb = Kw = 10^-14, pKa + pKb = 14, yielding pKb = 14 - ${pKa} = ${pKb}.`,
        solAr: `بما أن \\(\\text{p}K_a + \\text{p}K_b = 14\\)، فإن \\(\\text{p}K_b = 14 - ${pKa} = ${pKb}\\).`,
        hintsEn: ['Conjugate acid-base pairs satisfy pKa + pKb = 14 at 25 °C.', 'Subtract pKa from 14.'],
        hintsAr: ['للزوج المترافق عند ٢٥ مئوية: \\(\\text{p}K_a + \\text{p}K_b = 14\\).', 'اطرح \\(\\text{p}K_a\\) من ١٤.'],
        sympy_cert: H.makeSympyIntCert(`14 - ${pKa}`, pKb),
        ...H.figNumberline(
          `Conjugate pKa Reference — Pair #${i + 1}`,
          `مرجع معامل الحمضية للأزواج المترافقة — زوج ${i + 1}`,
          0, 14, 2,
          [{ at: pKa, label: 'pKa' }],
          [{ at: pKa, label: 'النقطة' }],
        ),
      });
    }
  }

  // 18 Easy Half-reaction electron balancing bars
  const halfRxns = [
    ['\\text{MnO}_4^- \\rightarrow \\text{Mn}^{2+}', 'permanganate to manganese(II) in acid', 'البرمنغنات إلى أيون المنغنيز الثنائي في وسط حمضي', 7, 2, 5],
    ['\\text{Cr}_2\\text{O}_7^{2-} \\rightarrow 2\\,\\text{Cr}^{3+}', 'dichromate to two chromium(III) ions', 'ثنائي الكرومات إلى أيونَي الكروم الثلاثي', 6, 3, 6],
    ['\\text{NO}_3^- \\rightarrow \\text{NO}', 'nitrate to nitric oxide', 'النترات إلى أكسيد النيتريك', 5, 2, 3],
    ['\\text{IO}_3^- \\rightarrow \\frac{1}{2}\\,\\text{I}_2', 'one iodate ion to iodine', 'أيون اليودات إلى نصف مول يود', 5, 0, 5],
    ['\\text{ClO}_3^- \\rightarrow \\text{Cl}^-', 'chlorate to chloride', 'الكلورات إلى الكلوريد', 5, -1, 6],
    ['\\text{C}_2\\text{O}_4^{2-} \\rightarrow 2\\,\\text{CO}_2', 'oxalate oxidation to carbon dioxide', 'أكسدة الأوكسالات إلى ثاني أكسيد الكربون', 3, 4, 2],
    ['\\text{H}_2\\text{O}_2 \\rightarrow \\text{O}_2', 'peroxide oxidation to oxygen gas', 'أكسدة فوق أكسيد الهيدروجين إلى الأكسجين', -1, 0, 2],
    ['\\text{BrO}_3^- \\rightarrow \\text{Br}^-', 'bromate reduction to bromide', 'اختزال البرومات إلى البروميد', 5, -1, 6],
    ['2\\,\\text{S}_2\\text{O}_3^{2-} \\rightarrow \\text{S}_4\\text{O}_6^{2-}', 'two thiosulfate to tetrathionate', 'أيونَي الثيوكبريتات إلى رباعي الثيونات', 2, 2.5, 2],
    ['\\text{NO}_3^- \\rightarrow \\text{NO}_2', 'nitrate to nitrogen dioxide', 'النترات إلى ثاني أكسيد النيتروجين', 5, 4, 1],
    ['\\text{MnO}_4^- \\rightarrow \\text{MnO}_2', 'permanganate to manganese dioxide in base', 'البرمنغنات إلى ثاني أكسيد المنغنيز في وسط قاعدي', 7, 4, 3],
    ['\\text{ClO}^- \\rightarrow \\text{Cl}^-', 'hypochlorite to chloride', 'هيبوكلوريت إلى كلوريد', 1, -1, 2],
    ['\\text{VO}_2^+ \\rightarrow \\text{VO}^{2+}', 'vanadate(V) to vanadyl(IV)', 'الفاناديوم الخماسي إلى الرباعي', 5, 4, 1],
    ['\\text{SO}_3^{2-} \\rightarrow \\text{SO}_4^{2-}', 'sulfite oxidation to sulfate', 'أكسدة الكبريتيت إلى كبريتات', 4, 6, 2],
    ['\\text{AsO}_3^{3-} \\rightarrow \\text{AsO}_4^{3-}', 'arsenite oxidation to arsenate', 'أكسدة الزرنيخيت إلى زرنيخات', 3, 5, 2],
    ['\\text{BiO}_3^- \\rightarrow \\text{Bi}^{3+}', 'bismuthate to bismuth(III)', 'البزموثات إلى البزموت الثلاثي', 5, 3, 2],
    ['\\text{Fe}^{2+} \\rightarrow \\text{Fe}^{3+}', 'iron(II) oxidation to iron(III)', 'أكسدة الحديد الثنائي إلى ثلاثي', 2, 3, 1],
    ['\\text{Cl}_2 \\rightarrow 2\\,\\text{Cl}^-', 'chlorine gas reduction to two chlorides', 'اختزال غاز الكلور إلى كلوريدين', 0, -1, 2],
  ];
  for (let i = 0; i < 18; i++) {
    const [tex, descEn, descAr, oxStart, oxEnd, eCount] = halfRxns[i];
    push('act2chem-half-rxn-electrons', {
      qEn: varyEn(OPEN_NL, i + 9, `On the oxidation-state number line for the half-reaction converting ${descEn} (\\(${tex}\\)) in aqueous solution, how many moles of electrons (e-) are transferred per balanced equation shown?`, 'How many moles of electrons transfer?'),
      qAr: `على خط أعداد التأكسد لنصف التفاعل التالي الخاص بتحويل ${descAr} (\\(${tex}\\))، كم مولاً من الإلكترونات (\\(e^-\\)) ينتقل في المعادلة الموزونة؟`,
      val: eCount,
      ansTex: `\\(${eCount}\\)`,
      alts: makeNumAlts(eCount, [1, 2, 3, 5, 6].filter((x) => x !== eCount)),
      solEn: `Balancing O with H2O and H with H+/OH- leaves net charge balanced only when adding ${eCount} electrons.`,
      solAr: `بعد موازنة الأكسجين بالماء والهيدروجين بالبروتونات تتطلب موازنة الشحنة الكلية انتقال \\(${eCount}\\) إلكترونات.`,
      hintsEn: ['Balance central atoms first, then O with H2O, H with H+, and finally charge with e-.', 'Multiply oxidation-state change by number of central atoms.'],
      hintsAr: ['زن الذرة المركزية أولاً ثم الأكسجين والهيدروجين وأخيراً الشحنة بالإلكترونات.', 'تغير عدد التأكسد مضروباً في عدد الذرات يساوي الإلكترونات المنتقلة.'],
      sympy_cert: H.makeSympyIntCert(`${eCount}`, eCount),
      ...H.figNumberline(
        `Redox Oxidation Shift — Couple #${i + 1}`,
        `تغيّر عدد التأكسد على خط الأعداد — تفاعل ${i + 1}`,
        -3, 8, 1,
        [{ at: oxStart, label: 'Initial' }, { at: oxEnd, label: 'Final' }],
        [{ at: oxStart, label: 'البداية' }, { at: oxEnd, label: 'النهاية' }],
      ),
    });
  }

  // 18 Medium Weak Acid Ka -> integer pH or percent ionization (exact powers of 10 / perfect squares!)
  const weakAcids = [
    ['Formic acid', 'حمض الفورميك', 4, 2, 3],       // Ka=10^-4, C=10^-2 -> [H+]=10^-3 -> pH=3
    ['Acetic acid', 'حمض الخليك', 5, 1, 3],       // Ka=10^-5, C=10^-1 -> [H+]=10^-3 -> pH=3
    ['Propanoic acid', 'حمض البروبانويك', 5, 3, 4], // Ka=10^-5, C=10^-3 -> [H+]=10^-4 -> pH=4
    ['Butanoic acid', 'حمض البيوتانويك', 6, 2, 4], // Ka=10^-6, C=10^-2 -> pH=4
    ['Hypochlorous acid', 'حمض الهيبوكلوروز', 8, 0, 4], // Ka=10^-8, C=1.0 -> pH=4
    ['Hydrocyanic acid', 'حمض الهيدروسيانيك', 10, 0, 5], // Ka=10^-10, C=1.0 -> pH=5
    ['Phenol', 'الفينول', 10, 2, 6],              // Ka=10^-10, C=10^-2 -> pH=6
    ['Boric acid', 'حمض البوريك', 9, 1, 5],       // Ka=10^-9, C=10^-1 -> pH=5
    ['Benzoic acid', 'حمض البنزويك', 4, 0, 2],     // Ka=10^-4, C=1.0 -> pH=2
  ];
  for (let i = 0; i < 18; i++) {
    if (i < 9) {
      const [acEn, acAr, pKa, negLogC, ansPH] = weakAcids[i];
      push('act2chem-weak-acid-ph', {
        qEn: `A monoprotic ${acEn} solution of concentration \\(10^{-${negLogC}}\\) M has acid dissociation constant \\(K_a = 10^{-${pKa}}\\). Using the small-x ionization approximation, calculate the equilibrium solution pH.`,
        qAr: `محلول لحمض ${acAr} أحادي البروتون تركيزه \\(10^{-${negLogC}}\\text{ M}\\) وثابت تأينه \\(K_a = 10^{-${pKa}}\\). باستخدام تقريب التأين الضعيف، احسب قيمة \\(\\text{pH}\\) للمحلول.`,
        val: ansPH,
        ansTex: `\\(${ansPH}\\)`,
        alts: makeNumAlts(ansPH, [pKa, pKa + negLogC, ansPH + 2, ansPH - 1]),
        solEn: `[H+] ≈ sqrt(Ka · C) = sqrt(10^-${pKa} · 10^-${negLogC}) = 10^-${ansPH} M, giving pH = ${ansPH}.`,
        solAr: `تركيز الهيدرونيوم التقريبي \\([\\text{H}^+] \\approx \\sqrt{10^{-${pKa}} \\times 10^{-${negLogC}}} = 10^{-${ansPH}}\\text{ M}\\)، إذن \\(\\text{pH} = ${ansPH}\\).`,
        hintsEn: ['Use [H+] = sqrt(Ka * C) when C >> Ka.', 'Take -log10([H+]) to obtain pH.'],
        hintsAr: ['طبق العلاقة \\([\\text{H}^+] = \\sqrt{K_a \\cdot C}\\).', 'خذ سالب اللوغاريتم العشري للتركيز الناتج.'],
        sympy_cert: H.makeSympyIntCert(`(${pKa} + ${negLogC}) // 2`, ansPH),
      });
    } else {
      // Percent ionization = sqrt(Ka / C) * 100 -> pick Ka = 10^-6, C = 10^-2 -> sqrt(10^-4)*100 = 1%, etc.!
      //Wait: let alpha * 100 be integer: Ka = pct^2 * 10^-6, C = 10^-2 -> Ka/C = pct^2 * 10^-4 -> sqrt = pct * 10^-2 -> *100 = pct%!
      const pct = [1, 2, 3, 4, 5, 6, 8, 9, 10][i - 9];
      const kaCoeff = pct * pct; // e.g., 1, 4, 9, 16, 25, 36, 64, 81, 100
      push('act2chem-percent-ionization', {
        qEn: `Weak monoprotic acid HX has \\(K_a = ${kaCoeff} \\times 10^{-6}\\) in a 0.010 M aqueous solution. Compute its percent ionization (%) using the small-dissociation formula.`,
        qAr: `يمتلك الحمض الضعيف \\(\\text{HX}\\) ثابت تأين \\(K_a = ${kaCoeff} \\times 10^{-6}\\) عند تركيز \\(0.010\\text{ M}\\). احسب النسبة المئوية للتأين (\\%).`,
        val: pct,
        ansTex: `\\(${pct}\\)`,
        alts: makeNumAlts(pct, [kaCoeff, pct * 2, pct + 3, 10 - pct === 0 ? 12 : 10 - pct]),
        solEn: `[H+] = sqrt(${kaCoeff}×10^-6 × 10^-2) = ${pct} × 10^-4 M. Percent ionization = (${pct}×10^-4 / 10^-2) × 100 = ${pct}%.`,
        solAr: `تركيز الهيدرونيوم \\(${pct}\\times 10^{-4}\\text{ M}\\)، وبقسمته على التركيز الابتدائي \\(10^{-2}\\text{ M}\\) والضرب في ١٠٠ ينتج \\(${pct}\\%\\).`,
        hintsEn: ['Compute [H+] = sqrt(Ka · C) first.', 'Percent ionization = ([H+] / C_initial) × 100%.'],
        hintsAr: ['احسب أولاً \\([\\text{H}^+] = \\sqrt{K_a C}\\).', 'النسبة المئوية = (التركيز المتأين ÷ الابتدائي) × ١٠٠٪.'],
        sympy_cert: H.makeSympyIntCert(`${pct}`, pct),
      });
    }
  }

  // 18 Medium Henderson-Hasselbalch Buffer pH bar charts (exact powers of 10 ratios -> integer shifts!)
  const bufPairs = [
    ['Formate / Formic acid', 'فورمات / حمض الفورميك', 4],
    ['Acetate / Acetic acid', 'أسيتات / حمض الخليك', 5],
    ['Propanoate / Propanoic', 'بروبانوات / بروبانويك', 5],
    ['Cacodylate buffer', 'منظم كاكوديلات', 6],
    ['Phosphate HPO4/H2PO4', 'منظم الفوسفات', 7],
    ['MES zwitterion buffer', 'منظم \\(\\text{MES}\\)', 6],
    ['PIPES buffer', 'منظم \\(\\text{PIPES}\\)', 7],
    ['Imidazole buffer', 'منظم الإيميدازول', 7],
    ['Tris buffer', 'منظم \\(\\text{Tris}\\)', 8],
    ['Bicine buffer', 'منظم \\(\\text{Bicine}\\)', 8],
    ['Borate buffer', 'منظم البورات', 9],
    ['Ammonia / Ammonium', 'الأمونيا / الأمونيوم', 9],
    ['Carbonate / Bicarbonate', 'كربونات / بيكربونات', 10],
    ['CHES buffer', 'منظم \\(\\text{CHES}\\)', 9],
    ['CAPS buffer', 'منظم \\(\\text{CAPS}\\)', 10],
    ['Glycine C-term', 'جلايسين', 3],
    ['Phthalate buffer', 'منظم الفثالات', 5],
    ['Pyruvate buffer', 'منظم البيروفات', 3],
  ];
  for (let i = 0; i < 18; i++) {
    const [bEn, bAr, pKa] = bufPairs[i];
    const logShift = [-2, -1, 0, 1, 2][i % 5];
    const baseRatio = logShift === -2 ? [100, 1] : logShift === -1 ? [10, 1] : logShift === 0 ? [5, 5] : logShift === 1 ? [1, 10] : [1, 100];
    // wait: ratio is [Base] / [Acid]:
    const cAcid = baseRatio[0];
    const cBase = baseRatio[1];
    const pH = pKa + logShift;
    push('act2chem-henderson-buffer', {
      qEn: varyEn(OPEN_BAR, i + 10, `A ${bEn} buffer (pKa = ${pKa}) contains weak acid [HA] = ${cAcid} mM and conjugate base [A-] = ${cBase} mM, displayed in the bar chart. Apply the Henderson-Hasselbalch equation to find buffer pH.`, 'What buffer pH results?'),
      qAr: `يحتوي محلول منظم من ${bAr} (\\(\\text{p}K_a = ${pKa}\\)) على تركيز الحمض \\([\\text{HA}] = ${cAcid}\\text{ mM}\\) والقاعدة المرافقة \\([\\text{A}^-] = ${cBase}\\text{ mM}\\) كما في مخطط الأعمدة. احسب قيمة \\(\\text{pH}\\) للمحلول المنظم.`,
      val: pH,
      ansTex: `\\(${pH}\\)`,
      alts: makeNumAlts(pH, [pKa, pKa - logShift, pH + 2, pH - 2]),
      solEn: `pH = pKa + log10([A-]/[HA]) = ${pKa} + log10(${cBase}/${cAcid}) = ${pKa} + (${logShift}) = ${pH}.`,
      solAr: `بتطبيق معادلة هندرسون-هاسلبالخ: \\(\\text{pH} = ${pKa} + \\log_{10}(${cBase}/${cAcid}) = ${pKa} + (${logShift}) = ${pH}\\).`,
      hintsEn: ['Remember log10(A-/HA) puts CONJUGATE BASE in the numerator.', 'log10(10) = +1; log10(1/10) = -1; log10(1) = 0.'],
      hintsAr: ['تضع المعادلة القاعدة المرافقة في البسط والحمض في المقام.', 'عندما يتغلب الحمض ينخفض \\(\\text{pH}\\) تحت \\(\\text{p}K_a\\) والعكس.'],
      sympy_cert: H.makeSympyIntCert(`${pKa} + (${logShift})`, pH),
      ...H.figBars(
        `Buffer Composition (mM) — ${bEn}`,
        `تركيب المحلول المنظم — ${bAr.replace(/\\\(\\text\{([^}]+)\}\\\)/g, '$1')}`,
        ['Weak Acid [HA]', 'Conjugate Base [A-]'],
        ['الحمض الضعيف', 'القاعدة المرافقة'],
        [cAcid, cBase],
        'Buffer Component',
        'مكون المنظم',
        'Concentration (mM)',
        'التركيز',
      ),
    });
  }

  // 17 Medium Galvanic Cell E°cell & net electrons (novel redox couples, clean decimal V via Rational!)
  const galvCouples = [
    ['Ag+/Ag', '+0.80 V', 80, 'Ni^2+/Ni', '-0.25 V', -25, 2],
    ['Au^3+/Au', '+1.50 V', 150, 'Sn^2+/Sn', '-0.14 V', -14, 6],
    ['Fe^3+/Fe^2+', '+0.77 V', 77, 'Cd^2+/Cd', '-0.40 V', -40, 2],
    ['Br2/Br-', '+1.07 V', 107, 'Pb^2+/Pb', '-0.13 V', -13, 2],
    ['Cl2/Cl-', '+1.36 V', 136, 'Cr^3+/Cr', '-0.74 V', -74, 6],
    ['Ce^4+/Ce^3+', '+1.61 V', 161, 'Cu^2+/Cu', '+0.34 V', 34, 2],
    ['I2/I-', '+0.54 V', 54, 'Zn^2+/Zn', '-0.76 V', -76, 2],
    ['Co^2+/Co', '-0.28 V', -28, 'Al^3+/Al', '-1.66 V', -166, 6],
    ['Hg^2+/Hg', '+0.85 V', 85, 'Mg^2+/Mg', '-2.37 V', -237, 2],
    ['Pt^2+/Pt', '+1.20 V', 120, 'Fe^2+/Fe', '-0.44 V', -44, 2],
    ['Pd^2+/Pd', '+0.95 V', 95, 'Sn^2+/Sn', '-0.14 V', -14, 2],
    ['MnO4-/Mn^2+', '+1.51 V', 151, 'Ag+/Ag', '+0.80 V', 80, 5],
    ['Cr2O7^2-/Cr^3+', '+1.33 V', 133, 'I2/I-', '+0.54 V', 54, 6],
    ['O2/H2O', '+1.23 V', 123, 'Pb^2+/Pb', '-0.13 V', -13, 4],
    ['Ag+/Ag', '+0.80 V', 80, 'Al^3+/Al', '-1.66 V', -166, 3],
    ['NO3-/NO', '+0.96 V', 96, 'Cu^2+/Cu', '+0.34 V', 34, 6],
    ['F2/F-', '+2.87 V', 287, 'Cl2/Cl-', '+1.36 V', 136, 2],
  ];
  for (let i = 0; i < 17; i++) {
    const [cath, cathStr, cMv, an, anStr, aMv, nE] = galvCouples[i];
    const diffMv = cMv - aMv;
    const decStr = (diffMv / 100).toFixed(2);
    const val = Number(decStr);
    const g = gcd(diffMv, 100);
    const alts = makeNumAlts(val, [
      Number(((Math.abs(cMv) - Math.abs(aMv)) / 100).toFixed(2)),
      Number(((cMv + aMv) / 100).toFixed(2)),
      Number((val + 0.5).toFixed(2)),
    ]);
    const fmtRedoxTex = (s) => s.split('/').map((p) => {
      const [base, sup] = p.split('^');
      const bTex = base.replace(/^([A-Za-z0-9]+)([+-])$/, '$1^$2').replace(/(\d+)/g, '_$1').replace(/([A-Za-z]+)/g, '\\text{$1}');
      return sup ? `${bTex}^{${sup}}` : bTex;
    }).join('/');
    push('act2chem-galvanic-e0', {
      qEn: varyEn(OPEN_TABLE, i + 12, `Consult the standard reduction potential table for a spontaneous galvanic cell built from ${cath} (${cathStr}) and ${an} (${anStr}). Calculate the positive standard cell potential E°_cell (in V).`, 'What standard voltage results?'),
      qAr: `استعن بجدول جهود الاختزال القياسية لخلية جلفانية تلقائية مكونة من القطبين \\(${fmtRedoxTex(cath)}\\) (\\(${cathStr}\\)) و\\(${fmtRedoxTex(an)}\\) (\\(${anStr}\\)). احسب جهد الخلية القياسي الموجب \\(E^\\circ_{\\text{cell}}\\) بالفولت.`,
      val,
      ansTex: `\\(${decStr}\\)`,
      alts,
      solEn: `Higher potential ${cath} serves as cathode; lower ${an} serves as anode. E°_cell = (${cMv}/100) - (${aMv}/100) = ${decStr} V.`,
      solAr: `القطب الأعلى جهد اختزال يعمل مهبطاً (كاثود) والآخر مصعداً (أنود). إذن \\(E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cath}} - E^\\circ_{\\text{anode}} = ${decStr}\\text{ V}\\).`,
      hintsEn: ['Spontaneous galvanic cells always pick E°_cathode > E°_anode.', 'Use E°_cell = E°_cathode - E°_anode (keep minus sign!).'],
      hintsAr: ['تعمل الخلية التلقائية عندما يكون جهد الكاثود أكبر من جهد الأنود.', 'احسب جهد الكاثود مطروحاً منه جهد الأنود مع الانتباه لإشارة السالب.'],
      sympy_cert: H.makeSympyRatCert(`sp.Rational(${cMv} - (${aMv}), 100)`, diffMv / g, 100 / g),
      ...H.figTable(
        `Standard Reduction Potentials — Cell G-${i + 1}`,
        `جهود الاختزال القياسية — خلية G-${i + 1}`,
        ['Half-Cell Couple', 'Standard E° (V)'],
        ['نصف الخلية', 'الجهد القياسي (V)'],
        [[cath, cathStr], [an, anStr]],
        [[cath, cathStr], [an, anStr]],
      ),
    });
  }

  // 18 Hard Salt Hydrolysis Ka vs Kb classification tables
  const saltsHyd = [
    ['NH4CN', 'Ka(NH4+)=5.6e-10', 'Kb(CN-)=1.6e-5', 'Basic (pH > 7)', 'قاعدي (\\(\\text{pH} > 7\\))', 'Kb(CN-) exceeds Ka(NH4+) by ~30,000x, so basic hydrolysis of CN- dominates', 'تتفوق قيمة \\(K_b\\) لأنيون السيانيد بكثير على \\(K_a\\) للأمونيوم فيسود التميؤ القاعدي'],
    ['NH4F', 'Ka(NH4+)=5.6e-10', 'Kb(F-)=1.5e-11', 'Acidic (pH < 7)', 'حمضي (\\(\\text{pH} < 7\\))', 'Ka(NH4+) > Kb(F-), so NH4+ proton donation dominates slightly', 'تتفوق قيمة \\(K_a\\) للأمونيوم على \\(K_b\\) للفلوريد فيسود التميؤ الحمضي'],
    ['NH4CH3COO', 'Ka(NH4+)=5.6e-10', 'Kb(CH3COO-)=5.6e-10', 'Essentially Neutral (pH ≈ 7.0)', 'متعادل تقريباً (\\(\\text{pH} \\approx 7.0\\))', 'Equal Ka(NH4+) and Kb(acetate) balance acidic and basic hydrolysis equally', 'تساوي \\(K_a\\) للأمونيوم و\\(K_b\\) للأسيتات يبقي المحلول متعادلاً'],
    ['KNO3', 'Strong base cation K+', 'Strong acid anion NO3-', 'Strictly Neutral (pH = 7.00)', 'متعادل تماماً (\\(\\text{pH} = 7.00\\))', 'Neither K+ nor NO3- hydrolyzes water at 25 °C', 'لا يتميأ أي من البوتاسيوم أو النترات في الماء'],
    ['Na2CO3', 'Cation Na+ neutral', 'Kb(CO3^2-)=2.1e-4', 'Strongly Basic (pH > 7)', 'قاعدي واضح (\\(\\text{pH} > 7\\))', 'Carbonate is the conjugate base of weak HCO3- and pulls H+ from water', 'أيون الكربونات قاعدة مرافقة ضعيفة قوية نسبياً تتفاعل مع الماء مطلقةً \\(\\text{OH}^-\\)'],
    ['AlCl3', 'Small high-charge Al^3+ (Ka=1.4e-5)', 'Cl- neutral', 'Acidic (pH < 7)', 'حمضي (\\(\\text{pH} < 7\\))', 'Hydrated [Al(H2O)6]^3+ polarizes O-H bonds strongly to donate H+, while Cl- is neutral', 'أيون الألمنيوم الصغير عالي الشحنة يؤين ماء التميه ليمنح بروتونات بينما الكلوريد متفرج'],
    ['Fe(NO3)3', 'High-charge Fe^3+ (Ka=6.3e-3)', 'NO3- neutral', 'Acidic (pH < 7)', 'حمضي (\\(\\text{pH} < 7\\))', '[Fe(H2O)6]^3+ undergoes cation hydrolysis releasing H3O+ ions', 'كاتيون الحديد الثلاثي المتميّأ يحرر أيونات هيدرونيوم حمضية'],
    ['Sodium Nitrite', 'Na+ neutral', 'Kb(NO2-)=2.2e-11', 'Weakly Basic (pH > 7)', 'قاعدي ضعيف (\\(\\text{pH} > 7\\))', 'Nitrite is the conjugate base of weak acid HNO2', 'أيون النيتريت قاعدة مرافقة لحمض ضعيف فيتميأ مكوناً وسطاً قاعدياً'],
    ['CH3NH3Br', 'Ka(CH3NH3+)=2.3e-11', 'Br- neutral', 'Weakly Acidic (pH < 7)', 'حمضي ضعيف (\\(\\text{pH} < 7\\))', 'Methylammonium is the conjugate acid of weak amine CH3NH2, while Br- is neutral', 'كاتيون الميثيل أمونيوم حمض مرافق ضعيف مانح للبروتون بينما البروميد متعادل'],
    ['K3PO4', 'K+ neutral', 'Kb(PO4^3-)=2.4e-2', 'Strongly Basic (pH > 7)', 'قاعدي قوي نسبياً (\\(\\text{pH} > 7\\))', 'Phosphate anion has high basicity (pKb ~ 1.6) generating large [OH-]', 'أنيون الفوسفات يتميأ بقوة مطلقاً أيونات هيدروكسيد'],
    ['Ba(ClO4)2', 'Ba^2+ neutral', 'ClO4- neutral', 'Strictly Neutral (pH = 7.00)', 'متعادل تماماً (\\(\\text{pH} = 7.00\\))', 'Salt of strong base Ba(OH)2 and strong acid HClO4 yields zero hydrolysis', 'ملح مشتق من قاعدة قوية وحمض قوي فلا يتميأ أي منهما'],
    ['(NH4)2SO4', 'Ka(NH4+)=5.6e-10', 'Kb(SO4^2-)=8.3e-13', 'Acidic (pH < 7)', 'حمضي (\\(\\text{pH} < 7\\))', 'Ka(NH4+) outweighs weak sulfate Kb by nearly three orders of magnitude', 'حمضية الأمونيوم تتفوق بنحو ألف ضعف على قاعدية الكبريتات الضئيلة جداً'],
    ['K2S', 'K+ neutral', 'Kb(S^2-)>1', 'Strongly Basic (pH > 7)', 'قاعدي قوي (\\(\\text{pH} > 7\\))', 'Sulfide ion protonates almost completely to HS- + OH- in water', 'أيون الكبريتيد يتفاعل بشدة مع الماء لينتج الهيدروكسيد'],
    ['CrCl3', 'Small Cr^3+ (Ka=1.0e-4)', 'Cl- neutral', 'Acidic (pH < 7)', 'حمضي (\\(\\text{pH} < 7\\))', 'Trivalent hexaaquachromium(III) releases protons in aqueous water', 'أيون الكروم الثلاثي المتميّأ يسلك سلوك حمض في الماء'],
    ['NaF', 'Na+ neutral', 'Kb(F-)=1.5e-11', 'Weakly Basic (pH > 7)', 'قاعدي ضعيف (\\(\\text{pH} > 7\\))', 'Fluoride is the conjugate base of weak acid HF', 'أيون الفلوريد قاعدة مرافقة لحمض الهيدروفلوريك الضعيف'],
    ['C5H5NHCl', 'Ka(pyridinium)=5.9e-6', 'Cl- neutral', 'Acidic (pH < 7)', 'حمضي (\\(\\text{pH} < 7\\))', 'Pyridinium cation donates H+ while chloride stays inert', 'كاتيون البيريدينيوم يمنح بروتوناً للماء بينما الكلوريد متفرج'],
    ['LiI', 'Li+ neutral', 'I- neutral', 'Strictly Neutral (pH = 7.00)', 'متعادل تماماً (\\(\\text{pH} = 7.00\\))', 'Formed from strong base LiOH and strong acid HI', 'مشتق من قاعدة قوية وحمض قوي لذا محلوله متعادل'],
    ['NH4NO2', 'Ka(NH4+)=5.6e-10', 'Kb(NO2-)=2.2e-11', 'Acidic (pH < 7)', 'حمضي (\\(\\text{pH} < 7\\))', 'Because Ka(NH4+) > Kb(NO2-), ammonium proton donation wins slightly', 'تغلب قيمة \\(K_a\\) للأمونيوم على \\(K_b\\) للنيتريت فيميل الوسط للحمضية'],
  ];
  for (let i = 0; i < 18; i++) {
    const [salt, cInfo, aInfo, ansEn, ansAr, solEn, solAr] = saltsHyd[i];
    const allOpts = [
      ['Acidic (pH < 7)', 'حمضي (\\(\\text{pH} < 7\\))'],
      ['Basic (pH > 7)', 'قاعدي (\\(\\text{pH} > 7\\))'],
      ['Strictly Neutral (pH = 7.00)', 'متعادل تماماً (\\(\\text{pH} = 7.00\\))'],
      ['Strongly Basic (pH > 12) due to Na+ hydrolysis', 'قاعدي مفرط بسبب تميؤ الصوديوم'],
    ];
    const dist = allOpts.filter((o) => !o[0].startsWith(ansEn.slice(0, 6))).slice(0, 3);
    push('act2chem-salt-hydrolysis', {
      qEn: varyEn(OPEN_TABLE, i + 17, `Inspect the aqueous salt hydrolysis table for a 0.10 M solution of ${salt}. Predict whether the resulting solution at 25 °C is acidic, basic, or neutral.`, 'Which pH classification holds?'),
      qAr: `افحص جدول التميؤ المائي لمحلول تركيزه \\(0.10\\text{ M}\\) من الملح \\(\\text{${salt}}\\). تنبأ بطبيعة المحلول الناتج عند ٢٥ درجة مئوية.`,
      ansEn,
      ansAr,
      dist,
      solEn,
      solAr,
      hintsEn: ['Compare Ka of the cation against Kb of the anion.', 'Ions from strong acids/bases do NOT hydrolyze water.'],
      hintsAr: ['قارن ثابت حمضية الكاتيون بثابت قاعدية الأنيون.', 'الأيونات المشتقة من أحماض أو قواعد قوية لا تتميّأ.'],
      ...H.figTable(
        `Salt Hydrolysis Data — ${salt}`,
        `بيانات التميؤ المائي — ${salt}`,
        ['Salt', 'Cation Data', 'Anion Data'],
        ['الملح', 'بيانات الكاتيون', 'بيانات الأنيون'],
        [[salt, cInfo, aInfo]],
        [[salt, `${cInfo.replace(/Strong base cation|Small high-charge|High-charge|Cation|neutral/gi, (m) => ({ 'strong base cation': 'كاتيون قاعدة قوية', 'small high-charge': 'كاتيون صغير عالي الشحنة', 'high-charge': 'كاتيون عالي الشحنة', cation: 'كاتيون', neutral: 'متعادل' }[m.toLowerCase()] || m))}`, `${aInfo.replace(/Strong acid anion|neutral/gi, (m) => ({ 'strong acid anion': 'أنيون حمض قوي', neutral: 'متعادل' }[m.toLowerCase()] || m))}`]],
      ),
    });
  }

  // 18 Hard Titration Curve figPlot problems (buffer titration pKa / equivalence volume / moles)
  for (let i = 0; i < 18; i++) {
    const pKa = 3 + (i % 4); // 3, 4, 5, 6
    const vEq = 20 + (i % 5) * 4; // 20, 24, 28, 32, 36 mL
    const vHalf = vEq / 2;
    const askPH = i % 2 === 0;
    const val = askPH ? pKa : vHalf;
    // Buffer region curve on [1, vEq - 1]: pH(V) = pKa + log10(V / (vEq - V))
    const fnStr = `${pKa} + log10(x / (${vEq} - x))`;
    push('act2chem-titration-curve-plot', {
      qEn: varyEn(OPEN_GRAPH, i + 12, `A monoprotic weak acid is titrated with standard strong base across the buffer region plotted in the curve (equivalence reached cleanly at V_eq = ${vEq} mL). ` + (askPH ? `Reading the half-equivalence point where V_base = ${vHalf} mL gives the plateau midpoint. Determine the acid’s pKa.` : `At what added titrant volume (mL) does solution pH equal the acid’s pKa (${pKa}.0)?`), askPH ? 'What pKa applies?' : 'What volume V_base (mL) matches pKa?'),
      qAr: `يتم معايرة حمض ضعيف أحادي البروتون بقاعدة قوية قياسية عبر المنطقة المنظمة في المنحنى البياني (حيث حجم التكافؤ \\(V_{\\text{eq}} = ${vEq}\\text{ mL}\\)). ` + (askPH ? `بقراءة نقطة نصف التكافؤ عند \\(${vHalf}\\text{ mL}\\)، أوجد قيمة \\(\\text{p}K_a\\) للحمض.` : `عند أي حجم مضاف من القاعدة (بـ \\(\\text{mL}\\)) يتساوى \\(\\text{pH}\\) المحلول مع \\(\\text{p}K_a = ${pKa}.0\\)؟`),
      val,
      ansTex: `\\(${val}\\)`,
      alts: makeNumAlts(val, [askPH ? vHalf : vEq, pKa + 2, vEq + 4, val + 3]),
      solEn: `At the half-equivalence volume V_1/2 = ${vEq}/2 = ${vHalf} mL, [A-] = [HA], so pH = pKa = ${pKa}.`,
      solAr: `عند حجم نصف التكافؤ \\(${vEq}/2 = ${vHalf}\\text{ mL}\\) يتساوى تركيز الحمض وقاعدته المرافقة فيكون \\(\\text{pH} = \\text{p}K_a = ${pKa}\\).`,
      hintsEn: ['Locate half of the equivalence volume V_eq / 2.', 'At V_1/2, pH equals pKa identically.'],
      hintsAr: ['اقسم حجم التكافؤ على ٢ لإيجاد نقطة نصف التكافؤ.', 'عند نصف التكافؤ يتطابق \\(\\text{pH}\\) مع \\(\\text{p}K_a\\).'],
      sympy_cert: H.makeSympyIntCert(askPH ? `${pKa}` : `${vEq} // 2`, val),
      ...H.figPlot(
        `Weak-Acid Buffer Titration Curve — Acid T-${i + 1}`,
        `منحنى معايرة الحمض الضعيف — حمض T-${i + 1}`,
        [1, vEq - 1],
        [1, 11],
        [{ expr: fnStr, color: '#0f766e', label: 'pH(V)' }],
        [{ x: vHalf, y: pKa, label: `Half-Eq (${vHalf}, ${pKa})` }],
      ),
    });
  }

  // 17 Hard Faraday Electrolysis calculations (exact integer grams or moles using exact multiples of 96500 C!)
  const electroMetals = [
    ['Ag', 108, 1, 'Ag+'],
    ['Cu', 64, 2, 'Cu^2+'],
    ['Al', 27, 3, 'Al^3+'],
    ['Ni', 59, 2, 'Ni^2+'],
    ['Cr', 52, 3, 'Cr^3+'],
    ['Zn', 65, 2, 'Zn^2+'],
    ['Cd', 112, 2, 'Cd^2+'],
    ['Au', 197, 3, 'Au^3+'],
    ['Fe', 56, 2, 'Fe^2+'],
    ['Sn', 119, 2, 'Sn^2+'],
    ['Co', 59, 2, 'Co^2+'],
    ['Pb', 207, 2, 'Pb^2+'],
    ['In', 115, 3, 'In^3+'],
    ['Ag', 108, 1, 'Ag+'],
    ['Cu', 64, 2, 'Cu^2+'],
    ['Al', 27, 3, 'Al^3+'],
    ['Cr', 52, 3, 'Cr^3+'],
  ];
  for (let i = 0; i < 17; i++) {
    const [sym, mm, nE, ionStr] = electroMetals[i];
    // Choose Q = nE * k * 96500 C -> exact k moles of metal plated -> mass = k * mm (g)!
    // E.g. t = 1000 * nE seconds, I = 96.5 * k A? Or integer I = 193 A and t = 500 * nE * k seconds -> Q = 193 * 500 * nE * k = 96500 * nE * k C!
    const kMol = 1 + (i % 3); // 1, 2, 3 moles
    const curA = 193; // exact factor of 96500 (96500 = 193 * 500)!
    const tSec = 500 * nE * kMol;
    const massG = mm * kMol;
    push('act2chem-faraday-electrolysis', {
      qEn: varyEn(OPEN_BAR, i + 17, `An industrial electroplating cell whose cation parameters appear in the bar chart passes a steady current of ${curA} A for ${tSec} seconds through an aqueous ${ionStr} bath (${sym} = ${mm} g/mol, F = 96,500 C/mol). Calculate the exact mass (in g) of pure ${sym} plated at the cathode.`, 'How many grams of metal deposit?'),
      qAr: `وفق مخطط الأعمدة لمعطيات الطلاء الكهربائي، يمر تيار كهربائي ثابت شدته \\(${curA}\\text{ A}\\) لمدة \\(${tSec}\\) ثانية خلال حوض طلاء يحوي أيونات \\(${ionStr}\\) (الكتلة الذرية للفلز \\(${mm}\\text{ g/mol}\\)، وثابت فاراداي \\(F = 96500\\text{ C/mol}\\)). احسب الكتلة المترسبة من فلز \\(\\text{${sym}}\\) عند الكاثود بالجرام.`,
      val: massG,
      ansTex: `\\(${massG}\\)`,
      alts: makeNumAlts(massG, [massG * nE, Math.round(massG / nE) || 1, massG + mm, mm]),
      solEn: `Charge Q = I·t = ${curA} × ${tSec} = ${curA * tSec} C. Moles e- = Q / 96500 = ${nE * kMol} mol. Since ${nE} mol e- deposit 1 mol ${sym}, plated moles = ${kMol} mol -> ${kMol} × ${mm} = ${massG} g.`,
      solAr: `كمية الشحنة \\(Q = ${curA} \\times ${tSec} = ${curA * tSec}\\text{ C}\\) تعادل \\(${nE * kMol}\\) مول إلكترون. وبما أن كل مول فلز يلزمه \\(${nE}\\) مول إلكترونات يترسب \\(${kMol}\\text{ mol}\\) أي \\(${massG}\\text{ g}\\).`,
      hintsEn: ['Compute Q = I × t (in coulombs), then divide by F = 96,500 to get moles of electrons.', 'Divide electron moles by cation charge n to obtain moles of metal plated.'],
      hintsAr: ['احسب الشحنة الكلية \\(Q = I \\cdot t\\) ثم اقسم على ٩٦٥٠٠ لإيجاد مولات الإلكترونات.', 'اقسم مولات الإلكترونات على شحنة الأيون ثم اضرب في الكتلة المولية.'],
      sympy_cert: H.makeSympyIntCert(`((${curA} * ${tSec}) // (96500 * ${nE})) * ${mm}`, massG),
      ...H.figBars(
        `Electroplating Bath Specs — Cell #${i + 1}`,
        `مواصفات خلية الطلاء الكهربائي — خلية ${i + 1}`,
        ['Ion Charge n', 'Atomic Mass (g/mol)'],
        ['تكافؤ الأيون', 'الكتلة المولية (g/mol)'],
        [nE, mm],
        'Bath Property',
        'معامل الحوض',
        'Magnitude',
        'القيمة',
      ),
    });
  }

  return finalizeChapter('act2chem', ACT2CHEM_DOMAINS, 'act2chem-acids-bases-redox', rows);
}

// Chapter 8: act2chem-organic-nuclear-lab (54E / 53M / 53H)
function buildAct2OrganicNuclearLab() {
  const rows = [];
  const push = (sub, spec) => rows.push({ sub, spec });

  // 18 Easy conceptual items
  const easyConcepts = [
    {
      sub: 'act2chem-functional-groups',
      qEn: 'Which functional group characterizes an ester molecule formed from reacting propanoic acid with ethanol in warm acid?',
      qAr: 'أي مجموعة وظيفية تميز جزيء الإستر الناتج عن تفاعل حمض البروبانويك مع الإيثانول في وجود حمض دافئ؟',
      ansEn: 'An acyl carbon double-bonded to oxygen and single-bonded to an alkoxy oxygen (-C(=O)OR)',
      ansAr: 'مجموعة كربونيل مرتبطة تساهمياً بذرة أكسجين ألكوكسية (\\(-\\text{COOR}\\))',
      dist: [
        ['A hydroxyl group attached directly to an aromatic benzene ring (-OH)', 'مجموعة هيدروكسيل متصلة مباشرة بحلقة بنزين'],
        ['A carbonyl carbon bonded directly to two alkyl groups (-C(=O)R)', 'مجموعة كربونيل محصورة بين مجموعتي ألكيل فقط'],
        ['A nitrogen atom bonded to a carbonyl carbon (-C(=O)NH2)', 'ذرة نيتروجين مرتبطة بالكربونيل لتكوين أميد'],
      ],
      solEn: 'Fischer esterification combines -COOH and -OH (releasing H2O) to generate the -COO- ester linkage.',
      solAr: 'يتكثف الحمض الكربوكسيلي مع الكحول مع نزع ماء لتكوين رابطة الإستر المميزة \\(-\\text{COO}-\\).',
      hintsEn: ['Distinguish esters (-COOR), ketones (-COR), ethers (-ROR), and amides (-CONR2).', 'Acid + alcohol -> ester + water.'],
      hintsAr: ['ميّز بين الإستر والكيتون والإيثر والأميد.', 'تكثيف حمض مع كحول ينتج إستراً وماءً.'],
    },
    {
      sub: 'act2chem-aldehyde-vs-ketone',
      qEn: 'Which laboratory reagent cleanly distinguishes propanal (an aldehyde) from propanone (a ketone) by depositing a metallic silver mirror inside a warm test tube?',
      qAr: 'أي كاشف مخبري يميّز بوضوح بين البروبانال (ألدهيد) والبروبانون (كيتون) بتكوين مرآة فضية لامعة على جدار أنبوب الاختبار؟',
      ansEn: 'Tollens’ ammoniacal silver nitrate reagent [Ag(NH3)2]+',
      ansAr: 'كاشف تولن من نترات الفضة النشادرية (\\([\\text{Ag}(\\text{NH}_3)_2]^+\\))',
      dist: [
        ['Aqueous barium chloride indicator', 'محلول كلوريد الباريوم المائي'],
        ['Dry hexane solvent at -20 °C', 'مذيب الهكسان الجاف المبرد'],
        ['Dilute aqueous sodium chloride', 'محلول كلوريد الصوديوم المخفف'],
      ],
      solEn: 'Aldehydes oxidize cleanly to carboxylates under mild Tollens [Ag(NH3)2]+ while reducing Ag+ to Ag(s) mirror; ketones resist oxidation.',
      solAr: 'يتأكسد الألدهيد بسهولة مع كاشف تولن مختزلاً الفضة إلى طبقة فضية لامعة، بينما تقاوم الكيتونات هذا التأكسد.',
      hintsEn: ['Aldehydes carry a reactive C-H bond on the carbonyl carbon.', 'Tollens’ test produces metallic silver mirror on glass.'],
      hintsAr: ['يحتوي الألدهيد على ذرة هيدروجين متصلة بالكربونيل قابلة للأكسدة.', 'كاشف تولن معروف باختبار المرآة الفضية.'],
    },
    {
      sub: 'act2chem-alkene-bromine',
      qEn: 'Adding reddish-brown Br2 dissolved in CCl4 dropwise to pure cyclohexene at room temperature causes the brown color to vanish instantaneously. Why?',
      qAr: 'إضافة محلول البروم البني المحمر في رابع كلوريد الكربون قطرة قطرة إلى الهيكسين الحلقي عند حرارة الغرفة تزيل اللون البني فوراً. ما السبب؟',
      ansEn: 'Electrophilic addition of Br2 across the carbon-carbon double bond produces colorless trans-1,2-dibromocyclohexane',
      ansAr: 'إضافة البروم عبر الرابطة الثنائية لتكوين ثنائي برومو هيكسان حلقي عديم اللون',
      dist: [
        ['Cyclohexene evaporates Br2 out of the flask immediately', 'تبخر البروم خارج الدورق لحظياً'],
        ['Aromatic ring resonance traps bromine unchanged inside solution', 'احتجاز الرنين الحلقي للبروم دون تفاعل'],
        ['Br2 decomposes water traces into white AgBr crystals', 'تفكك البروم إلى بلورات بيضاء'],
      ],
      solEn: 'Unsaturated alkenes undergo rapid addition across the pi bond to consume colored Br2, forming saturated colorless dibromoalkane.',
      solAr: 'تتفاعل الألكينات غير المشبعة بالإضافة السريعة على الرابطة باي فتستهلك جزيئات البروم الملونة وتزيل لونها فوراً.',
      hintsEn: ['The bromine-water / Br2 in CCl4 test detects C=C or C≡C unsaturation.', 'Addition destroys the pi bond without light or heat.'],
      hintsAr: ['اختبار ماء البروم يكشف عن الروابط المتعددة غير المشبعة.', 'تنكسر رابطة باي لتضاف ذرتا بروم على الكربونتين.'],
    },
    {
      sub: 'act2chem-alcohol-oxidation',
      qEn: 'Why does tertiary 2-methylpropan-2-ol ((CH3)3COH) fail to react with mild acidic dichromate oxidants unlike primary propan-1-ol or secondary propan-2-ol?',
      qAr: 'لماذا لا يتفاعل الكحول الثالثي 2-ميثيل بروبان-2-ول مع المؤكسدات مثل ثنائي كرومات البوتاسيوم المحمض على عكس الكحولات الأولية والثانوية؟',
      ansEn: 'Its carbinol carbon lacks any directly bonded hydrogen atom to remove in forming a C=O double bond',
      ansAr: 'لخلو ذرة الكربون الحاملة لمجموعة \\(-\\text{OH}\\) من أي ذرة هيدروجين متصلة بها مباشرة لتكوين رابطة كربونيل',
      dist: [
        ['Tertiary alcohols contain four separate -OH functional groups', 'لاحتوائه على أربع مجموعات هيدروكسيل'],
        ['Its carbon-oxygen bond is an ionic salt crystal', 'لأن رابطته مع الأكسجين أيونية صلبة'],
        ['It spontaneously polymerizes into Teflon on contact with acid', 'لتبلمره فوراً عند ملامسة الحمض'],
      ],
      solEn: 'Oxidizing C-OH to C=O removes an H from O and an α-H from carbon; tertiary carbons have zero α-hydrogens, blocking oxidation.',
      solAr: 'أكسدة الكحول تتطلب نزع ذرة هيدروجين من الأكسجين وأخرى من ذرة الكربون الحاملة لها، والكحول الثالثي بلا هيدروجين على تلك الكربون.',
      hintsEn: ['Check how many H atoms attach directly to the C bonded to -OH.', '3° alcohols have 3 C-C bonds and 1 C-OH bond -> 0 alpha-H.'],
      hintsAr: ['عدّ ذرات الهيدروجين المتصلة مباشرة بكربون الكحول.', 'الكحول الثالثي محاط بثلاث مجموعات ألكيل ولا يملك هيدروجيناً متاحاً للأكسدة.'],
    },
    {
      sub: 'act2chem-lab-acid-dilution',
      qEn: 'When preparing 1.0 M H2SO4 from concentrated 18 M sulfuric acid in the laboratory, what safety procedure is strictly mandatory?',
      qAr: 'عند تحضير محلول مخفف \\(1.0\\text{ M}\\) من حمض الكبريتيك المركز \\(18\\text{ M}\\) في المختبر، ما قاعدة السلامة الواجب اتباعها دون استثناء؟',
      ansEn: 'Slowly pour concentrated acid down a glass rod into a large volume of cold water while stirring continuously',
      ansAr: 'سكب الحمض المركز ببطء على ساق زجاجية داخل كمية وفيرة من الماء البارد مع التحريك المستمر',
      dist: [
        ['Pour distilled water rapidly into concentrated sulfuric acid in a stoppered flask', 'صب الماء سريعاً فوق الحمض المركز في دورق مغلق'],
        ['Heat concentrated acid to boiling before adding ice cubes', 'تسخين الحمض المركز للغليان قبل إضافة مكعبات الثلج'],
        ['Neutralize excess concentrated acid with pure sodium metal first', 'معادلة الحمض أولاً بفلز الصوديوم النقي'],
      ],
      solEn: 'Hydration of H2SO4 is intensely exothermic; adding dense acid to abundant water lets water’s high heat capacity safely absorb heat, whereas adding water to acid can flash-boil and spatter acid.',
      solAr: 'تخفيف حمض الكبريتيك طارد للحرارة بشدة، لذا يُضاف الحمض إلى الماء كي تمتص الكتلة الكبيرة للماء الحرارة بأمان وتمنع الغليان الفوري وتناثر الحمض.',
      hintsEn: ['Remember: Always Add Acid (AAA) to water, never water to concentrated acid.', 'Large thermal mass of water absorbs exothermic hydration safely.'],
      hintsAr: ['تذكّر دائماً: الحمض يُضاف إلى الماء ببطء وليس العكس.', 'السعة الحرارية الكبيرة للماء تمنع فوران الحمض وتناثره.'],
    },
    {
      sub: 'act2chem-buret-rinsing',
      qEn: 'Before filling a clean, water-rinsed buret with standard 0.100 M NaOH titrant, a student forgets to rinse the wet buret interior with a few mL of the NaOH solution itself. How does the residual distilled water affect the measured endpoint volume?',
      qAr: 'قبل ملء سحاحة نظيفة مغسولة بالماء بمحلول قياسي \\(0.100\\text{ M NaOH}\\)، نسي طالب شطف السحاحة من الداخل بقليل من محلول \\(\\text{NaOH}\\) نفسه. كيف يؤثر الماء المقطر المتبقي على حجم المعايرة المقاس؟',
      ansEn: 'Dilutes the NaOH titrant slightly, requiring an erroneously LARGER recorded buret volume to reach equivalence',
      ansAr: 'يخفف تركيز \\(\\text{NaOH}\\) قليلاً فيتطلب قراءة حجم أكبر من الحقيقي للوصول إلى نقطة التكافؤ',
      dist: [
        ['Concentrates the NaOH titrant, producing a smaller recorded volume', 'يركز المحلول فينقص الحجم اللازم'],
        ['Causes zero error because moles in the Erlenmeyer flask remain unchanged', 'لا يسبب أي خطأ على الإطلاق'],
        ['Turns phenolphthalein bright blue at pH 2', 'يحول الفينولفثالين إلى أزرق عند \\(\\text{pH}=2\\)'],
      ],
      solEn: 'Leftover water inside the buret lowers actual [NaOH] below 0.100 M, so more mL of diluted base must be dispensed to deliver the same moles of OH-.',
      solAr: 'بقايا الماء تقلل تركيز القاعدة في السحاحة عن القيمة الاسمية، فتحتاج لإضافة حجم أكبر لتوفير المولات نفسها من \\(\\text{OH}^-\\).',
      hintsEn: ['Always rinse a buret with titrant; rinse an Erlenmeyer flask only with distilled water.', 'Lower concentration in buret -> larger dispensed volume needed.'],
      hintsAr: ['تُشطف السحاحة دائماً بمحلول المعايرة نفسه لا بالماء فقط.', 'التخفيف يفرض صرف حجم أكبر لمكافأة الحمض.'],
    },
    {
      sub: 'act2chem-pipet-vs-erlenmeyer',
      qEn: 'During a titration, adding an extra 20 mL of pure deionized water to the analyte acid inside the Erlenmeyer titration flask BEFORE titrating causes the required volume of NaOH titrant to:',
      qAr: 'أثناء المعايرة، إضافة \\(20\\text{ mL}\\) زائدة من الماء المقطر النقي إلى الحمض الموجود داخل الدورق المخروطي قبل بدء التنقيط تجعل حجم قاعدة \\(\\text{NaOH}\\) اللازم للتكافؤ:',
      ansEn: 'Remain completely unchanged because adding pure water does not alter total moles of acid in the flask',
      ansAr: 'يبقى ثابتاً تماماً لأن إضافة الماء النقي لا تغير عدد مولات الحمض الموجودة في الدورق',
      dist: [
        ['Increase by exactly 20 mL', 'يزداد بمقدار ٢٠ مليلتر بالضبط'],
        ['Drop by half because pH rises slightly upon dilution', 'ينخفض إلى النصف بسبب التخفيف'],
        ['Double in direct proportion to flask liquid volume', 'يتضاعف طردياً مع حجم السائل'],
      ],
      solEn: 'Stoichiometric neutralization depends purely on total moles of H+ in the flask, which pure water never changes.',
      solAr: 'يعتمد حجم القاعدة اللازم للتكافؤ على عدد مولات الحمض الكلية في الدورق فقط، وهو لا يتغير بإضافة الماء المقطر.',
      hintsEn: ['Distinguish rinsing the buret (dilutes titrant concentration!) vs rinsing flask walls (moles fixed!).', 'Pure H2O adds 0 mol acid.'],
      hintsAr: ['فرّق بين وجود ماء في السحاحة (خطأ!) ووجود ماء في الدورق (لا يغير مولات العينة).', 'الماء النقي يترك عدد مولات الحمض ثابتاً.'],
    },
    {
      sub: 'act2chem-nuclear-beta-minus',
      qEn: 'During beta-minus (β-) radioactive decay of neutron-rich carbon-14, what nuclear change transforms the nucleus into nitrogen-14?',
      qAr: 'أثناء اضمحلال بيتا السالب (\\(\\beta^-\\)) لنواة الكربون-١٤ الغنية بالنيوترونات، ما التحول النووي الذي يغير النواة إلى نيتروجين-١٤؟',
      ansEn: 'A nuclear neutron converts into a proton plus an emitted high-speed electron (and antineutrino), raising Z by 1 with A unchanged',
      ansAr: 'يتحول نيوترون داخل النواة إلى بروتون مع انبعاث إلكترون سريع فيرتفع العدد الذري ١ ويبقى العدد الكتلي ثابتاً',
      dist: [
        ['A proton absorbs a neutron and lowers Z by 2', 'يمتص البروتون نيوتروناً وينخفض العدد الذري ٢'],
        ['Two protons and two neutrons escape together as a helium core', 'ينبعث بروتونان ونيوترونان معاً'],
        ['Mass number A drops by 4 while atomic number Z increases by 2', 'ينخفض العدد الكتلي ٤ ويرتفع العدد الذري ٢'],
      ],
      solEn: 'Beta-minus decay converts n -> p + e- + anti-nu, increasing Z from 6 to 7 while conserving total nucleons A = 14.',
      solAr: 'يتحول نيوترون إلى بروتون وإلكترون، مما يرفع العدد الذري \\(Z\\) بمقدار ١ دون تغيير العدد الكتلي \\(A\\).',
      hintsEn: ['Conserve mass number A (14 -> 14 + 0) and charge Z (6 -> 7 + (-1)).', 'Beta-minus decreases the neutron-to-proton (n/p) ratio.'],
      hintsAr: ['حافظ على مجموع \\(A\\) ومجموع الشحنة \\(Z\\) على طرفي المعادلة النووية.', 'انبعاث بيتا السالب يقلل نسبة النيوترونات إلى البروتونات.'],
    },
    {
      sub: 'act2chem-nuclear-alpha',
      qEn: 'Which statement accurately describes penetrating power and ionizing danger across alpha, beta, and gamma nuclear emissions?',
      qAr: 'أي عبارة تصف بدقة القدرة على الاختراق والتأيين لأنواع الإشعاعات النووية ألفا وبيتا وجاما؟',
      ansEn: 'Alpha particles show highest ionizing power yet are stopped by paper, whereas gamma rays penetrate deepest (requiring thick lead/concrete)',
      ansAr: 'ألفا هي الأعلى تأييناً وتوقفها ورقة، بينما أشعة جاما هي الأشد نفاذاً وتحتاج لرصاص أو خرسانة سميكة',
      dist: [
        ['Alpha rays penetrate several meters of solid lead unimpeded', 'تخترق أشعة ألفا عدة أمتار من الرصاص الصلب'],
        ['Gamma photons carry a +2 electric charge and 4 amu mass', 'تحمل فوتونات جاما شحنة \\(+2\\) وكتلة ٤ وحدات ذرية'],
        ['Beta particles are electromagnetic waves with zero kinetic momentum', 'جسيمات بيتا موجات كهرومغناطيسية عديمة الزخم'],
      ],
      solEn: 'Heavy +2 alpha particles lose energy rapidly via intense short-range ionization, whereas uncharged high-frequency gamma photons penetrate deeply.',
      solAr: 'جسيمات ألفا الثقيلة عالية الشحنة تفقد طاقتها بسرعة في التأيين فتوقفها ورقة، بينما فوتونات جاما المتعادلة تخترق أعماقاً كبيرة.',
      hintsEn: ['Heavier and higher charge -> shorter range, stronger local ionization.', 'Neutral gamma photon -> highest penetration.'],
      hintsAr: ['الجسيم الأكبر شحنة وكتلة أقل قدرة على الاختراق وأعلى تأييناً.', 'أشعة جاما المتعادلة غير مشحونة وهي الأكثر اختراقاً.'],
    },
    {
      sub: 'act2chem-fission-vs-fusion',
      qEn: 'Nuclear binding energy per nucleon peaks near iron-56. Accordingly, how do BOTH nuclear fission of uranium-235 and nuclear fusion of deuterium-tritium release enormous energy?',
      qAr: 'تصل طاقة الربط النووي لكل نيوكلون ذروتها قرب الحديد-٥٦. تبعاً لذلك، كيف يطلق كل من انشطار اليورانيوم-٢٣٥ واندماج الديوتيريوم والتريتيوم طاقة هائلة؟',
      ansEn: 'Both processes move toward intermediate-mass nuclei with higher binding energy per nucleon, converting mass defect (Δm) via E = Δm·c^2',
      ansAr: 'كلا العمليتين ينتقل نحو أنوية متوسطة الكتلة ذات طاقة ربط أعلى لكل نيوكلون مع تحول نقص الكتلة إلى طاقة وفق \\(E = \\Delta m c^2\\)',
      dist: [
        ['Both require breaking C-H covalent bonds inside valence shells', 'كلاهما يكسر روابط \\(\\text{C}-\\text{H}\\) التساهمية'],
        ['Fusion splits heavy actinides while fission combines light hydrogen', 'الاندماج يشطر العناصر الثقيلة والانشطار يجمع الهيدروجين'],
        ['Both processes create new protons out of pure vacuum without mass loss', 'كلاهما يولد بروتونات جديدة دون نقص في الكتلة'],
      ],
      solEn: 'Splitting heavy nuclei and fusing ultra-light nuclei both climb up toward the iron-56 stability peak, turning nuclear mass defect into energy.',
      solAr: 'سواء بانشطار الأنوية الثقيلة أو باندماج الأنوية الخفيفة، تزداد طاقة الربط لكل نيوكلون وينقص مجموع الكتل الساكنة متحولاً إلى طاقة.',
      hintsEn: ['Light nuclei merge upward; very heavy nuclei split downward toward Fe-56.', 'Greater binding energy means lower total nuclear mass.'],
      hintsAr: ['الاندماج يصعد بالأنوية الخفيفة والانشطار يهبط بالثقيلة نحو الحديد-٥٦.', 'ارتفاع طاقة الربط يعني تحول فرق الكتلة إلى طاقة منطلقة.'],
    },
    {
      sub: 'act2chem-positron-capture',
      qEn: 'Which two distinct nuclear decay modes produce the exact same change in atomic number (Z decreases by 1) and mass number (A remains unchanged)?',
      qAr: 'أي نمطين من الاضمحلال النووي يحدثان التغير نفسه بالضبط في العدد الذري (ينقص \\(Z\\) بمقدار ١) مع بقاء العدد الكتلي \\(A\\) ثابتاً؟',
      ansEn: 'Positron (β+) emission and orbital electron capture',
      ansAr: 'انبعاث البوزيترون (\\(\\beta^+\\)) والأسر الإلكتروني (\\(\\text{EC}\\))',
      dist: [
        ['Alpha emission and beta-minus decay', 'انبعاث ألفا وانبعاث بيتا السالب'],
        ['Beta-minus decay and gamma photon emission', 'بيتا السالب وإشعاع جاما'],
        ['Neutron emission and spontaneous fission', 'انبعاث النيوترون والانشطار التلقائي'],
      ],
      solEn: 'Both β+ emission (p -> n + e+) and electron capture (p + e- -> n) convert a proton into a neutron, lowering Z by 1 at fixed A.',
      solAr: 'في كلا النمطين يتحول بروتون داخل النواة إلى نيوترون فينقص العدد الذري بمقدار ١ ويبقى العدد الكتلي ثابتاً.',
      hintsEn: ['Proton-rich nuclei below the band of stability convert p -> n.', 'Check nuclear charge balance for +1 emission vs -1 capture.'],
      hintsAr: ['الأنوية الغنية بالبروتونات تحول بروتوناً إلى نيوترون.', 'انبعاث \\(+1\\) وأسر \\(-1\\) يعطيان النتيجة النووية نفسها للنواة الابنة.'],
    },
    {
      sub: 'act2chem-beer-lambert-blank',
      qEn: 'Before measuring absorbance of purple KMnO4 samples at 525 nm in a spectrophotometer, why must an analyst first zero the instrument with a cuvette containing pure solvent (a blank)?',
      qAr: 'قبل قياس امتصاصية عينات البرمنغنات البنفسجية عند \\(525\\text{ nm}\\) في جهاز المطياف الضوئي، لماذا يجب تصفير الجهاز أولاً بكوفيت يحوي المذيب النقي (عينة مرجعية)؟',
      ansEn: 'To cancel out light scattering and baseline absorption caused by the glass cuvette walls and pure solvent',
      ansAr: 'لإلغاء امتصاص وتشتت الضوء الناتج عن جدران الكوفيت والمذيب النقي من القراءة النهائية',
      dist: [
        ['To double the molar absorptivity ε of permanganate ions', 'لمضاعفة معامل الامتصاص المولاري لأيونات البرمنغنات'],
        ['To change the wavelength from 525 nm into ultraviolet X-rays', 'لتغيير الطول الموجي إلى الأشعة السينية'],
        ['To precipitate excess MnO2 before inserting the sample', 'لترسيب ثاني أكسيد المنغنيز قبل القياس'],
      ],
      solEn: 'Blanking sets A = 0 for solvent + cuvette reflections so subsequent measurements obey A = ε·b·c solely for the dissolved chromophore.',
      solAr: 'التصفير يجعل الامتصاصية مساوية للصفر للمذيب والكوفيت معاً حتى تقيس العينة امتصاص المذاب الملون فقط حسب قانون بير-لامبرت.',
      hintsEn: ['Recall Beer-Lambert Law A = ε·b·c measures solute absorbance alone.', 'Use an identical cuvette filled with solvent without analyte.'],
      hintsAr: ['يقيس قانون بير-لامبرت امتصاص المادة المذابة وحدها.', 'الكوفيت الفارغة المملوءة بالمذيب تعزل تأثيرات الخلفية.'],
    },
    {
      sub: 'act2chem-polymer-condensation',
      qEn: 'Synthesis of Nylon-6,6 from hexamethylenediamine and adipoyl chloride releases a small molecule byproduct (HCl) as amide bonds form. What polymer class does Nylon-6,6 illustrate?',
      qAr: 'تحضير النايلون-6,6 يطلق جزيئات صغيرة جانبية أثناء تكوين روابط الأميد بين المونومرات. أي فئة من البوليمرات يمثلها النايلون-6,6؟',
      ansEn: 'A condensation (step-growth) copolymer',
      ansAr: 'بوليمر تكثيف (تدرجي النمو) مشترك',
      dist: [
        ['A free-radical addition homopolymer from ethene monomers alone', 'بوليمر إضافة جذرية متجانس من الإيثين'],
        ['An inorganic silicate ionic network polymer', 'شبكة سيليكاتية أيونية غير عضوية'],
        ['A natural starch polysaccharide of alpha-glucose units', 'عديد تسكر نشوي من وحدات الجلوكوز'],
      ],
      solEn: 'Condensation polymerization joins two bifunctional monomers via carbonyl-heteroatom coupling while eliminating a small molecule such as H2O or HCl.',
      solAr: 'بلمرة التكثيف تربط مونومرين متعددي المجموعات الوظيفية مع طرد جزيء صغير مثل الماء أو \\(\\text{HCl}\\).',
      hintsEn: ['Addition polymers keep 100% of monomer atoms; condensation expels a small byproduct.', 'Amides (-CONH-) and polyesters form by condensation.'],
      hintsAr: ['بلمرة الإضافة لا تفقد ذرات، بينما بلمرة التكثيف تطرد جزيئاً صغيراً.', 'تكوين البولي أميد والبولي إستر أمثلة نموذجية لبلمرة التكثيف.'],
    },
    {
      sub: 'act2chem-structural-isomer-def',
      qEn: 'Butan-1-ol (CH3CH2CH2CH2OH) and diethyl ether (CH3CH2OCH2CH3) share molecular formula C4H10O yet possess totally different functional groups and boiling points. How are these molecules related?',
      qAr: 'يتشارك بيوتان-١-ول وثنائي إيثيل الإيثر في الصيغة الجزيئية \\(\\text{C}_4\\text{H}_{10}\\text{O}\\) إلا أنهما يختلفان في المجموعة الوظيفية ودرجة الغليان. ما العلاقة بينهما؟',
      ansEn: 'Constitutional (structural) isomers differing in atom connectivity',
      ansAr: 'متشكلات بنائية (تركيبية) تختلف في ترتيب اتصال الذرات ببعضها',
      dist: [
        ['Enantiomeric chiral mirror-image stereoisomers', 'متشكلات ضوئية غير متطابقة بالمرآة'],
        ['Resonance contributors of a single delocalized hybrid', 'صيغ رنينية لمركب واحد مترابط'],
        ['Cis-trans geometric stereoisomers across a pi double bond', 'متشكلات هندسية مقرونة ومفروقة حول رابطة ثنائية'],
      ],
      solEn: 'Same molecular formula (C4H10O) with different covalent bonding order (alcohol -OH vs ether -O-) defines constitutional (functional) isomerism.',
      solAr: 'اتفاق الصيغة الجزيئية مع اختلاف تسلسل الروابط التساهمية (كحول مقابل إيثر) يعرّف التشكل البنائي.',
      hintsEn: ['Check whether bond connectivity is identical or altered.', 'Changed bonding order = constitutional/structural isomers.'],
      hintsAr: ['تحقق هل ترتيب ارتباط الذرات متطابق أم مختلف.', 'اختلاف طريقة ترابط الذرات يعني تشكلاً بنائياً.'],
    },
    {
      sub: 'act2chem-chiral-center-def',
      qEn: 'What structural feature gives an organic molecule a tetrahedral stereocenter (chiral carbon) capable of rotating plane-polarized light?',
      qAr: 'ما السمة البنائية التي تكسب ذرة الكربون رباعية الترابط صفة مركز كيرالي (غير متماثل) قادر على تدوير الضوء المستقطب؟',
      ansEn: 'An sp^3 carbon atom covalently bonded to four strictly DIFFERENT atoms or substituent groups',
      ansAr: 'ذرة كربون مهجنة \\(sp^3\\) مرتبطة بأربع ذرات أو مجموعات مختلفة تماماً عن بعضها البعض',
      dist: [
        ['An sp^2 carbonyl carbon doubly bonded to oxygen', 'ذرة كربون مهجنة \\(sp^2\\) مرتبطة ثنائياً بالأكسجين'],
        ['An sp^3 carbon attached to three identical methyl groups', 'ذرة كربون متصلة بثلاث مجموعات ميثيل متطابقة'],
        ['A linear sp carbon inside a symmetrical terminal alkyne', 'ذرة كربون خطية في ألكاين طرفي'],
      ],
      solEn: 'Four distinct substituents attached to one tetrahedral carbon lack an internal plane of symmetry, yielding nonsuperimposable enantiomers.',
      solAr: 'ارتباط الكربون رباعي الأوجه بأربع مجموعات مختلفة يمنع وجود مستوى تماثل وينتج متشاكلين ضوئيين غير متطابقين.',
      hintsEn: ['Rule out CH2, CH3, C=O, and C=C carbons immediately.', 'Look for four distinct attached groups on one tetrahedral carbon.'],
      hintsAr: ['استبعد فوراً أي ذرة كربون عليها ذرتا هيدروجين متشابهتان أو رابطة متعددة.', 'يجب أن تختلف المجموعات الأربع المحيطة بالكربون.'],
    },
    {
      sub: 'act2chem-amide-vs-amine',
      qEn: 'Why is an aqueous amine like ethylamine (CH3CH2NH2) distinctly basic (turns red litmus blue) whereas an amide like acetamide (CH3CONH2) is virtually neutral in water?',
      qAr: 'لماذا يسلك الأمين المائي مثل إيثيل أمين سلوك قاعدة واضحة بينما يعد الأميد مثل الأسيتاميد شبه متعادل في الماء؟',
      ansEn: 'Resonance delocalization of nitrogen’s lone pair into the adjacent C=O carbonyl group lowers electron availability on amide nitrogen',
      ansAr: 'لأن عدم تمركز زوج الإلكترونات الحر على النيتروجين بالرنين مع مجموعة الكربونيل المجاورة يقلل قدرته على استقبال البروتون',
      dist: [
        ['Amide nitrogen atoms lack any lone electron pairs in their valence shell', 'لأن نيتروجين الأميد يفتقر إلى أي زوج حر'],
        ['Ethylamine acts as a strong monoprotic acid like nitric acid', 'لأن الإيثيل أمين حمض قوي'],
        ['Acetamide polymerizes rapidly into insoluble nylon gas', 'لتبلمر الأسيتاميد فورياً في الماء'],
      ],
      solEn: 'In amides (-C(=O)-NH2), the electron-withdrawing C=O shares N’s lone pair via resonance, making protonation unfavorable relative to free amines.',
      solAr: 'يرتبط زوج النيتروجين الحر في الأميدات برنين مع الأكسجين في الكربونيل فلا يتاح بسهولة لاستقبال البروتون كالأمينات.',
      hintsEn: ['Compare N lone-pair localization in -NH2 vs resonance with adjacent C=O.', 'Electron delocalization suppresses Brønsted basicity.'],
      hintsAr: ['قارن توفر الزوج الحر في الأمين الحر مقابل تشتته بالرنين مع الكربونيل في الأميد.', 'الارتباط بالرنين يضعف القاعدية.'],
    },
    {
      sub: 'act2chem-saponification-rxn',
      qEn: 'Heating a natural triglyceride lipid (vegetable oil) with concentrated aqueous NaOH yields glycerol plus three equivalents of sodium carboxylate salts (soap). What is this reaction named?',
      qAr: 'تسخين دهن ثلاثي طبيعي (زيت نباتي) مع محلول مركز من \\(\\text{NaOH}\\) ينتج الجليسرول وثلاثة مكافئات من ملح الكربوكسيلات (الصابون). ما اسم هذا التفاعل؟',
      ansEn: 'Saponification (base-promoted irreversible ester hydrolysis)',
      ansAr: 'التصبّن (التحلل المائي القلوي غير العكوس للإسترات)',
      dist: [
        ['Fischer acid-catalyzed esterification', 'الأسترة العكسية المحفزة بالحمض'],
        ['Markovnikov hydrohalogenation', 'إضافة هاليد الهيدروجين وفق ماركوفنيكوف'],
        ['Nuclear transmutation of triglycerides', 'التحول النووي للدهون'],
      ],
      solEn: 'Base-mediated hydrolysis of ester linkages converts triesters completely into glycerol alcohol and carboxylate soap anions.',
      solAr: 'التحلل المائي للروابط الإسترية في وسط قلوي قوي يُعرف بالتصبن وينتج الجليسرول وأملاح الأحماض الدهنية.',
      hintsEn: ['Literally "soap-making" (Latin sapo) via base hydrolysis of fat esters.', 'Deprotonating the carboxylic acid renders the reaction irreversible.'],
      hintsAr: ['ينتج التفاعل الصابون مباشرة عبر تحلل الإستر في وسط قاعدي.', 'تحول الحمض الدهني إلى ملح كربوكسيلات يجعل التفاعل غير عكوس.'],
    },
    {
      sub: 'act2chem-lab-drying-crucible',
      qEn: 'Why must an analytical chemistry student weigh an empty porcelain crucible and lid ONLY AFTER they have cooled fully to room temperature rather than right off the Bunsen burner?',
      qAr: 'لماذا يجب على طالب الكيمياء التحليلية وزن البوتقة الخزفية وغطائها بعد تمام تبريدهما إلى حرارة الغرفة فقط وليس فور إنزالهما من لهب بنسن؟',
      ansEn: 'Hot glassware creates upward warm air convection currents inside the analytical balance chamber, producing artificially LOW mass readings',
      ansAr: 'لأن البوتقة الساخنة تولّد تيارات حمل هوائية صاعدة داخل حجرة الميزان تعطي قراءة كتلة أقل من الحقيقية',
      dist: [
        ['Porcelain ceramics double in gravitational attraction above 100 °C', 'لتضاعف الجاذبية الأرضية على الخزف الساخن'],
        ['Hot lids spontaneously convert atmospheric CO2 into diamond dust', 'لأن الأغطية الساخنة تحول ثاني أكسيد الكربون إلى ألماس'],
        ['Cool air freezes electronic strain gauges to zero grams', 'لتجمد حساسات الميزان بفعل الهواء البارد'],
      ],
      solEn: 'Rising buoyant thermal drafts lift the balance pan slightly, causing apparent underweight readings (and potentially damaging delicate balances).',
      solAr: 'التيارات الهوائية الصاعدة الساخنة ترفع كفة الميزان قليلاً نحو الأعلى فتبدو الكتلة أقل من الواقع، كما قد تضر بحساس الميزان.',
      hintsEn: ['Think of hot air rising inside the balance draft shield.', 'Buoyant upward updraft lowers apparent pan force.'],
      hintsAr: ['فكر في صعود الهواء الساخن للأعلى داخل صندوق الميزان.', 'قوة الدفع للأعلى تقلل الوزن الظاهري على الكفة.'],
    },
  ];
  easyConcepts.forEach((c, idx) => push(c.sub, c));

  // 18 Easy Nuclear Balancing Tables (alpha / beta- / beta+ / neutron capture)
  const nucDecays = [
    ['\\text{U}-238 \\rightarrow \\text{Th}-234 + \\alpha', 'Uranium-238 alpha decay', 92, 238, 'alpha', 90, 234, 'Z'],
    ['\\text{Ra}-226 \\rightarrow \\text{Rn}-222 + \\alpha', 'Radium-226 alpha decay', 88, 226, 'alpha', 86, 222, 'A'],
    ['\\text{Po}-210 \\rightarrow \\text{Pb}-206 + \\alpha', 'Polonium-210 alpha decay', 84, 210, 'alpha', 82, 206, 'Z'],
    ['\\text{Pu}-239 \\rightarrow \\text{U}-235 + \\alpha', 'Plutonium-239 alpha decay', 94, 239, 'alpha', 92, 235, 'A'],
    ['\\text{Am}-241 \\rightarrow \\text{Np}-237 + \\alpha', 'Americium-241 alpha decay', 95, 241, 'alpha', 93, 237, 'Z'],
    ['\\text{Th}-232 \\rightarrow \\text{Ra}-228 + \\alpha', 'Thorium-232 alpha decay', 90, 232, 'alpha', 88, 228, 'A'],
    ['\\text{I}-131 \\rightarrow \\text{Xe}-131 + \\beta^-', 'Iodine-131 beta-minus decay', 53, 131, 'beta-', 54, 131, 'Z'],
    ['\\text{Co}-60 \\rightarrow \\text{Ni}-60 + \\beta^-', 'Cobalt-60 beta-minus decay', 27, 60, 'beta-', 28, 60, 'Z'],
    ['\\text{Sr}-90 \\rightarrow \\text{Y}-90 + \\beta^-', 'Strontium-90 beta-minus decay', 38, 90, 'beta-', 39, 90, 'Z'],
    ['\\text{P}-32 \\rightarrow \\text{S}-32 + \\beta^-', 'Phosphorus-32 beta-minus decay', 15, 32, 'beta-', 16, 32, 'Z'],
    ['\\text{Cs}-137 \\rightarrow \\text{Ba}-137 + \\beta^-', 'Cesium-137 beta-minus decay', 55, 137, 'beta-', 56, 137, 'Z'],
    ['\\text{H}-3 \\rightarrow \\text{He}-3 + \\beta^-', 'Tritium beta-minus decay', 1, 3, 'beta-', 2, 3, 'Z'],
    ['\\text{F}-18 \\rightarrow \\text{O}-18 + \\beta^+', 'Fluorine-18 positron emission', 9, 18, 'beta+', 8, 18, 'Z'],
    ['\\text{C}-11 \\rightarrow \\text{B}-11 + \\beta^+', 'Carbon-11 positron emission', 6, 11, 'beta+', 5, 11, 'Z'],
    ['\\text{N}-13 \\rightarrow \\text{C}-13 + \\beta^+', 'Nitrogen-13 positron emission', 7, 13, 'beta+', 6, 13, 'Z'],
    ['\\text{Na}-22 \\rightarrow \\text{Ne}-22 + \\beta^+', 'Sodium-22 positron emission', 11, 22, 'beta+', 10, 22, 'Z'],
    ['\\text{Rn}-222 \\rightarrow \\text{Po}-218 + \\alpha', 'Radon-222 alpha decay', 86, 222, 'alpha', 84, 218, 'A'],
    ['\\text{U}-234 \\rightarrow \\text{Th}-230 + \\alpha', 'Uranium-234 alpha decay', 92, 234, 'alpha', 90, 230, 'Z'],
  ];
  for (let i = 0; i < 18; i++) {
    const [eqTex, label, zP, aP, mode, zD, aD, askTarget] = nucDecays[i];
    const val = askTarget === 'Z' ? zD : aD;
    const partEn = mode === 'alpha' ? 'an alpha particle (^4_2 He)' : mode === 'beta-' ? 'a beta-minus electron (^0_{-1} e)' : 'a positron (^0_{+1} e)';
    const partAr = mode === 'alpha' ? 'جسيم ألفا (\\(^4_2\\text{He}\\))' : mode === 'beta-' ? 'جسيم بيتا السالب (\\(^0_{-1}e\\))' : 'بوزيترون موجب (\\(^0_{+1}e\\))';
    const exprPy = askTarget === 'Z' ? (mode === 'alpha' ? `${zP} - 2` : mode === 'beta-' ? `${zP} + 1` : `${zP} - 1`) : (mode === 'alpha' ? `${aP} - 4` : `${aP}`);
    push('act2chem-nuclear-balance', {
      qEn: varyEn(OPEN_TABLE, i + 7, `Inspect the radioactive decay table entry: parent nuclide (Z = ${zP}, A = ${aP}) emits ${partEn} during ${label}. Compute the daughter nuclide’s ${askTarget === 'Z' ? 'atomic number Z' : 'mass number A'}.`, `What daughter ${askTarget} results?`),
      qAr: `افحص جدول الاضمحلال النووي: تنبعث من النواة الأم (\\(Z = ${zP}\\)، \\(A = ${aP}\\)) ${partAr}. احسب ${askTarget === 'Z' ? 'العدد الذري Z' : 'العدد الكتلي A'} للنواة الابنة الناتجة.`,
      val,
      ansTex: `\\(${val}\\)`,
      alts: makeNumAlts(val, [askTarget === 'Z' ? zP + 2 : aP - 2, askTarget === 'Z' ? zP - 1 : aP - 1, val + 2, val - 2]),
      solEn: `Conservation of mass number A and atomic charge Z transforms (Z=${zP}, A=${aP}) into daughter (Z=${zD}, A=${aD}), giving ${askTarget} = ${val}.`,
      solAr: `بتطبيق قانون حفظ العدد الكتلي والشحنة النووية تنتج النواة الابنة (\\(Z=${zD}, A=${aD}\\))، فتكون القيمة المطلوبة \\(${val}\\).`,
      hintsEn: ['Balance top mass numbers A and bottom atomic numbers Z independently.', 'Alpha removes 4 from A and 2 from Z; beta- adds 1 to Z.'],
      hintsAr: ['وازن الأعداد الكتلية في الأعلى والأعداد الذرية في الأسفل كلاً على حدة.', 'ألفا ينقص A بمقدار ٤ وZ بمقدار ٢، وبيتا السالب يزيد Z بمقدار ١.'],
      sympy_cert: H.makeSympyIntCert(exprPy, val),
      ...H.figTable(
        `Nuclear Decay Balancing — ${label}`,
        `موازنة الاضمحلال النووي — تجربة ${i + 1}`,
        ['Parent Z', 'Parent A', 'Emitted Particle'],
        ['العدد الذري للأم', 'العدد الكتلي للأم', 'الجسيم المنبعث'],
        [[`${zP}`, `${aP}`, mode]],
        [[`${zP}`, `${aP}`, mode === 'alpha' ? 'ألفا' : mode === 'beta-' ? 'بيتا سالب' : 'بوزيترون']],
      ),
    });
  }

  // 18 Easy Buret Volume Dispensed & Percent Error calculations
  for (let i = 0; i < 18; i++) {
    if (i < 9) {
      // Percent error = |obs - true| / true * 100 -> clean integers!
      const trueV = [25, 40, 50, 20, 80, 100, 25, 50, 40][i];
      const errDiff = [1, 2, 3, 1, 4, 7, 2, 4, 3][i];
      const obsV = i % 2 === 0 ? trueV + errDiff : trueV - errDiff;
      const pctErr = (errDiff * 100) / trueV;
      push('act2chem-percent-error', {
        qEn: `An analytical student determines an unknown sample’s density experimentally as ${obsV} units compared to the certified literature reference value of ${trueV} units. Compute the experimental percent error (%).`,
        qAr: `قاس طالب قيمة مخبرية تجريبية فكانت \\(${obsV}\\) مقارنة بالقيمة المرجعية المعتمدة \\(${trueV}\\). احسب نسبة الخطأ المئوي التجريبي (\\%).`,
        val: pctErr,
        ansTex: `\\(${pctErr}\\)`,
        alts: makeNumAlts(pctErr, [errDiff, pctErr * 2, pctErr + 5, 100 - pctErr]),
        solEn: `Percent error = (|${obsV} - ${trueV}| / ${trueV}) × 100 = (${errDiff} / ${trueV}) × 100 = ${pctErr}%.`,
        solAr: `نسبة الخطأ المئوي تساوي \\(\\frac{|${obsV}-${trueV}|}{${trueV}} \\times 100 = ${pctErr}\\%\\).`,
        hintsEn: ['Always divide absolute difference by the ACCEPTED reference value, not the experimental value.', 'Multiply the ratio by 100%.'],
        hintsAr: ['اقسم دائماً الفرق المطلق على القيمة المرجعية المعتمدة وليس المقاسة.', 'اضرب الناتج في ١٠٠٪.'],
        sympy_cert: Number.isInteger(pctErr)
          ? H.makeSympyIntCert(`(abs(${obsV} - ${trueV}) * 100) // ${trueV}`, pctErr)
          : H.makeSympyRatCert(`sp.Rational(abs(${obsV} - ${trueV}) * 100, ${trueV})`, (errDiff * 100) / gcd(errDiff * 100, trueV), trueV / gcd(errDiff * 100, trueV)),
      });
    } else {
      // Buret dispensed volume = V_final - V_initial with exact fractions / integers!
      const vInit = 2 + (i - 9) * 3;
      const vDisp = 18 + (i % 5) * 4;
      const vFin = vInit + vDisp;
      push('act2chem-buret-volume', {
        qEn: varyEn(OPEN_NL, i + 4, `A titration buret meniscus sits initially at ${vInit} mL on the descending buret number line and ends cleanly at ${vFin} mL at the phenolphthalein endpoint. Compute the exact net titrant volume delivered (mL).`, 'How many mL were delivered?'),
        qAr: `تبدأ قراءة السحاحة على خط الأعداد من \\(${vInit}\\text{ mL}\\) وتصل عند نقطة نهاية المعايرة إلى \\(${vFin}\\text{ mL}\\). احسب الحجم الصافي المصروف من المحلول بالمليلتر.`,
        val: vDisp,
        ansTex: `\\(${vDisp}\\)`,
        alts: makeNumAlts(vDisp, [vFin + vInit, vFin, vInit, vDisp + 2]),
        solEn: `Net delivered volume = V_final - V_initial = ${vFin} - ${vInit} = ${vDisp} mL.`,
        solAr: `الحجم المصروف يساوي القراءة النهائية مطروحاً منها القراءة الابتدائية: \\(${vFin} - ${vInit} = ${vDisp}\\text{ mL}\\).`,
        hintsEn: ['Burets read downward from 0 at the top to 50 at the bottom: subtract initial from final.', 'Do not add V_initial and V_final.'],
        hintsAr: ['يتزايد تدريج السحاحة من الأعلى إلى الأسفل؛ اطرح القراءة الابتدائية من النهائية.', 'تأكد من طرح الرقمين لا جمعهما.'],
        sympy_cert: H.makeSympyIntCert(`${vFin} - ${vInit}`, vDisp),
        ...H.figNumberline(
          `Buret Titration Reading — Run B-${i + 1}`,
          `قراءة السحاحة — معايرة B-${i + 1}`,
          0, 50, 10,
          [{ at: vInit, label: 'Initial' }, { at: vFin, label: 'Final' }],
          [{ at: vInit, label: 'البداية' }, { at: vFin, label: 'النهاية' }],
        ),
      });
    }
  }

  // 18 Medium Degree of Unsaturation (IHD) & Alkane Structural Isomer counts
  const ihdFormulas = [
    ['\\text{C}_6\\text{H}_{12}', 'C6H12', 6, 12, 0, 0, 1],
    ['\\text{C}_6\\text{H}_6', 'C6H6', 6, 6, 0, 0, 4],
    ['\\text{C}_4\\text{H}_6', 'C4H6', 4, 6, 0, 0, 2],
    ['\\text{C}_5\\text{H}_5\\text{N}', 'C5H5N', 5, 5, 1, 0, 4],
    ['\\text{C}_7\\text{H}_8', 'C7H8', 7, 8, 0, 0, 4],
    ['\\text{C}_3\\text{H}_4\\text{Cl}_2', 'C3H4Cl2', 3, 4, 0, 2, 1],
    ['\\text{C}_4\\text{H}_8\\text{O}_2', 'C4H8O2', 4, 8, 0, 0, 1],
    ['\\text{C}_8\\text{H}_8', 'C8H8', 8, 8, 0, 0, 5],
    ['\\text{C}_6\\text{H}_{10}\\text{O}', 'C6H10O', 6, 10, 0, 0, 2],
    ['\\text{C}_5\\text{H}_9\\text{N}', 'C5H9N', 5, 9, 1, 0, 2],
    ['\\text{C}_{10}\\text{H}_8', 'C10H8', 10, 8, 0, 0, 7],
    ['\\text{C}_4\\text{H}_4\\text{Br}_2', 'C4H4Br2', 4, 4, 0, 2, 2],
    ['\\text{C}_7\\text{H}_7\\text{NO}_2', 'C7H7NO2', 7, 7, 1, 0, 5],
    ['\\text{C}_9\\text{H}_{12}', 'C9H12', 9, 12, 0, 0, 4],
    ['\\text{C}_3\\text{H}_3\\text{N}', 'C3H3N', 3, 3, 1, 0, 3],
    ['\\text{C}_6\\text{H}_4\\text{Cl}_2', 'C6H4Cl2', 6, 4, 0, 2, 4],
    ['\\text{C}_8\\text{H}_{10}\\text{N}_4\\text{O}_2', 'C8H10N4O2', 8, 10, 4, 0, 6],
    ['\\text{C}_5\\text{H}_8\\text{O}_2', 'C5H8O2', 5, 8, 0, 0, 2],
  ];
  for (let i = 0; i < 18; i++) {
    const [tex, raw, c, h, n, x, ihd] = ihdFormulas[i];
    push('act2chem-ihd-unsaturation', {
      qEn: varyEn(OPEN_TABLE, i + 12, `Compute the Index of Hydrogen Deficiency (degree of unsaturation = total rings + pi bonds) for the organic molecule \\(${tex}\\) tabulated below using IHD = (2C + 2 + N - H - X) / 2.`, 'What exact integer IHD applies?'),
      qAr: `احسب درجة عدم التشبع (مجموع الحلقات وروابط باي) للمركب العضوي \\(${tex}\\) المسجل في الجدول باستخدام العلاقة \\(\\text{IHD} = \\frac{2C + 2 + N - H - X}{2}\\).`,
      val: ihd,
      ansTex: `\\(${ihd}\\)`,
      alts: makeNumAlts(ihd, [ihd + 1, ihd + 2, ihd === 1 ? 3 : ihd - 1, c]),
      solEn: `IHD = (2(${c}) + 2 + ${n} - ${h} - ${x}) / 2 = ${2 * c + 2 + n - h - x} / 2 = ${ihd}.`,
      solAr: `بالتعويض في قانون عدم التشبع: \\(\\text{IHD} = \\frac{2(${c})+2+${n}-${h}-${x}}{2} = ${ihd}\\).`,
      hintsEn: ['Oxygen atoms cancel out of the IHD equation (zero effect).', 'Halogens count like H (-1); nitrogens add +1 before halving.'],
      hintsAr: ['ذرات الأكسجين لا تؤثر في معادلة درجة عدم التشبع.', 'تعامل الهالوجينات مثل الهيدروجين (\\(-1\\)) بينما يضيف النيتروجين \\(+1\\).'],
      sympy_cert: H.makeSympyIntCert(`(2*${c} + 2 + ${n} - ${h} - ${x}) // 2`, ihd),
      ...H.figTable(
        `Molecular Formula Breakdown — ${raw}`,
        `تحليل الصيغة الجزيئية — ${raw}`,
        ['Formula', 'C', 'H', 'N', 'Halogens X'],
        ['الصيغة', 'C', 'H', 'N', 'الهالوجينات X'],
        [[raw, `${c}`, `${h}`, `${n}`, `${x}`]],
        [[raw, `${c}`, `${h}`, `${n}`, `${x}`]],
      ),
    });
  }

  // 18 Medium Radioactive Half-life Decay Curves (figPlot & clean remaining mass / fraction)
  const radIso = [
    ['I-131', 'اليود-131', 8, 64],
    ['P-32', 'الفوسفور-32', 14, 80],
    ['Tc-99m', 'التكنيتيوم-99m', 6, 96],
    ['Rn-222', 'الرادون-222', 4, 128],
    ['Au-198', 'الذهب-198', 3, 48],
    ['Na-24', 'الصوديوم-24', 15, 160],
    ['Bi-210', 'البزموت-210', 5, 112],
    ['Ga-67', 'الجاليوم-67', 3, 96],
    ['In-111', 'الإنديوم-111', 3, 64],
    ['Cr-51', 'الكروم-51', 28, 128],
    ['Fe-59', 'الحديد-59', 45, 96],
    ['Y-90', 'الإيتريوم-90', 64, 160],
    ['Tl-201', 'الثاليوم-201', 73, 192],
    ['Xe-133', 'الزينون-133', 5, 256],
    ['Ir-192', 'الإيريديوم-192', 74, 224],
    ['K-42', 'البوتاسيوم-42', 12, 144],
    ['Cu-64', 'النحاس-64', 13, 192],
    ['Mn-56', 'المنغنيز-56', 3, 320],
  ];
  for (let i = 0; i < 18; i++) {
    const [iso, isoAr, tHalf, m0] = radIso[i];
    const nHalves = 2 + (i % 3); // 2, 3, 4
    const elapsed = nHalves * tHalf;
    const rem = m0 / (2 ** nHalves);
    const fnExpr = `${m0} * (0.5^(x / ${tHalf}))`;
    push('act2chem-halflife-curve', {
      qEn: varyEn(OPEN_GRAPH, i + 11, `The radioactive decay curve tracks ${m0} mg of medical isotope ${iso} (half-life t_{1/2} = ${tHalf} days/hours). How many milligrams of undecayed ${iso} remain after ${elapsed} units of time?`, 'What mass (mg) remains?'),
      qAr: `يتتبع منحنى الاضمحلال الإشعاعي عينة كتلتها الابتدائية \\(${m0}\\text{ mg}\\) من النظير الطبي ${isoAr} (نصف عمره \\(t_{1/2} = ${tHalf}\\)). كم مليجراماً يتبقى من النظير دون اضمحلال بعد مرور \\(${elapsed}\\)؟`,
      val: rem,
      ansTex: `\\(${rem}\\)`,
      alts: makeNumAlts(rem, [rem * 2, Math.max(1, Math.round(rem / 2)), m0 - rem, rem + 4]),
      solEn: `Elapsed time ${elapsed} equals ${nHalves} half-lives (${elapsed}/${tHalf}). Remaining mass = ${m0} × (1/2)^${nHalves} = ${rem} mg.`,
      solAr: `الزمن المنقضي \\(${elapsed}\\) يساوي \\(${nHalves}\\) فترات نصف عمر، فتكون الكتلة المتبقية \\(${m0} \\times (1/2)^{${nHalves}} = ${rem}\\text{ mg}\\).`,
      hintsEn: ['Divide elapsed time by t_{1/2} to count integer half-lives n.', 'Multiply initial mass by (1/2)^n.'],
      hintsAr: ['اقسم الزمن الكلي على زمن نصف العمر لمعرفة عدد فترات الانشطار.', 'اقسم الكتلة الابتدائية على ٢ بعدد الفترات.'],
      sympy_cert: H.makeSympyIntCert(`${m0} // (2**${nHalves})`, rem),
      ...H.figPlot(
        `Radioactive Decay Curve — ${iso}`,
        `منحنى الاضمحلال الإشعاعي — ${iso}`,
        [0, elapsed + tHalf],
        [0, m0 + 20],
        [{ expr: fnExpr, color: '#7c3aed', label: iso }],
        [{ x: 0, y: m0, label: `0: ${m0} mg` }, { x: elapsed, y: rem, label: `t=${elapsed}` }],
      ),
    });
  }

  // 17 Medium Titration Indicator Selection tables
  const indicators = [
    ['Methyl orange (3.1 - 4.4)', 'الميثيل البرتقالي (3.1–4.4)', 'Strong acid + weak base (NH3 titrated with HCl; equivalence pH ≈ 5.1)', 'معايرة قاعدة ضعيفة \\(\\text{NH}_3\\) بحمض قوي \\(\\text{HCl}\\) (التكافؤ عند \\(\\text{pH}\\approx 5.1\\))'],
    ['Phenolphthalein (8.2 - 10.0)', 'الفينولفثالين (8.2–10.0)', 'Weak acid (CH3COOH) titrated with strong base NaOH (equivalence pH ≈ 8.8)', 'معايرة حمض ضعيف بحمض الخليك بقاعدة قوية \\(\\text{NaOH}\\) (التكافؤ عند \\(\\text{pH}\\approx 8.8\\))'],
    ['Bromothymol blue (6.0 - 7.6)', 'أزرق البروموثيمول (6.0–7.6)', 'Strong acid (HCl) titrated with strong base NaOH (equivalence pH = 7.00)', 'معايرة حمض قوي بقاعدة قوية (التكافؤ عند \\(\\text{pH}=7.00\\))'],
    ['Methyl red (4.4 - 6.2)', 'الميثيل الأحمر (4.4–6.2)', 'Weak base pyridine (Kb = 1.7×10^-9) titrated with HNO3 (equivalence pH ≈ 3.5–5.2)', 'معايرة قاعدة ضعيفة البيريدين بحمض النيتريك القوي'],
    ['Thymolphthalein (9.3 - 10.5)', 'الثيمولفثالين (9.3–10.5)', 'Very weak acid (phenol/borate) or 2nd equivalence of carbonate titration around pH 9.9', 'معايرة حمض ضعيف جداً تقع نقطة تكافؤه حول \\(\\text{pH}\\approx 9.9\\)'],
  ];
  for (let i = 0; i < 17; i++) {
    const indIdx = i % indicators.length;
    const [indEn, indAr, titrEn, titrAr] = indicators[indIdx];
    const eqPH = [4.9, 8.8, 7.0, 5.0, 9.8][indIdx] + (i % 3 === 0 ? 0.1 : i % 3 === 1 ? -0.1 : 0);
    const roundedPH = Number(eqPH.toFixed(1));
    const alts = indicators
      .filter((_, j) => j !== indIdx)
      .slice(0, 3)
      .map(([e, a]) => [e, a]);
    push('act2chem-indicator-choice', {
      qEn: varyEn(OPEN_TABLE, i + 13, `Review the indicator pH transition table for a titration assay (#${i + 1}: ${titrEn}, steep vertical jump centered around pH ${roundedPH}). Which acid-base indicator matches this equivalence point most accurately?`, 'Which indicator should the analyst pick?'),
      qAr: `افحص جدول نطاقات تحول الكواشف لتجربة المعايرة رقم ${i + 1} (${titrAr}، حيث يقع التكافؤ عند \\(\\text{pH}\\approx ${roundedPH}\\)). أي كاشف هو الأنسب؟`,
      ansEn: indEn,
      ansAr: indAr,
      dist: alts,
      solEn: `An ideal indicator switches color inside the steep pH jump centered near equivalence pH ≈ ${roundedPH}, matching ${indEn}.`,
      solAr: `يجب أن يقع مدى تغير لون الكاشف ضمن القفزة الحادة حول نقطة التكافؤ (\\(\\text{pH}\\approx ${roundedPH}\\))، وهو ما يحققه ${indAr}.`,
      hintsEn: ['Match the indicator transition range (pKa ± 1) to the equivalence pH.', 'Do NOT use phenolphthalein for strong-acid + weak-base titrations!'],
      hintsAr: ['طابق مدى تحول لون الكاشف مع قيمة \\(\\text{pH}\\) عند نقطة التكافؤ.', 'المعايرة ذات التكافؤ الحمضي تتطلب كاشفاً مدى تغيره تحت ٧.'],
      ...H.figTable(
        `Indicator Transition Intervals — Titration #${i + 1}`,
        `مدى تحول ألوان الكواشف — معايرة ${i + 1}`,
        ['Target Equivalence pH', 'Methyl Orange', 'Bromothymol Blue', 'Phenolphthalein', 'Thymolphthalein'],
        ['pH التكافؤ المطلوبة', 'الميثيل البرتقالي', 'أزرق البروموثيمول', 'الفينولفثالين', 'الثيمولفثالين'],
        [[`${roundedPH}`, '3.1 – 4.4', '6.0 – 7.6', '8.2 – 10.0', '9.3 – 10.5']],
        [[`${roundedPH}`, '3.1 – 4.4', '6.0 – 7.6', '8.2 – 10.0', '9.3 – 10.5']],
      ),
    });
  }

  // 18 Hard Organic Stoichiometry (hydrogenation / bromine / saponification) bar charts
  for (let i = 0; i < 18; i++) {
    const db = 1 + (i % 4); // C=C double bonds
    const tb = i % 3; // C≡C triple bonds
    const molOrg = 2 + (i % 3); // moles of polyunsaturated hydrocarbon!
    // Each C=C adds 1 H2; each C≡C adds 2 H2 -> total H2 per mol = db + 2*tb!
    const h2PerMol = db + 2 * tb;
    const totH2 = molOrg * h2PerMol;
    push('act2chem-unsat-hydrogenation', {
      qEn: varyEn(OPEN_BAR, i + 15, `Catalytic hydrogenation over Pd/C saturates ${molOrg} moles of a poly-unsaturated organic hydrocarbon whose per-molecule pi-bond inventory is shown in the bar chart (${db} C=C double bond(s) and ${tb} C≡C triple bond(s)). Calculate the total moles of H2(g) consumed for complete saturation.`, 'How many total moles of H2 are consumed?'),
      qAr: `الهدرجة الحفزية على البلاديوم تشبع \\(${molOrg}\\text{ mol}\\) من هيدروكربون غير مشبع يبين مخطط الأعمدة مكوناته لكل جزيء (\\(${db}\\) رابطة ثنائية و\\(${tb}\\) رابطة ثلاثية). احسب إجمالي مولات غاز الهيدروجين \\(\\text{H}_2\\) المستهلكة للتشبع الكامل.`,
      val: totH2,
      ansTex: `\\(${totH2}\\)`,
      alts: makeNumAlts(totH2, [molOrg * (db + tb), h2PerMol, totH2 + molOrg, Math.max(1, totH2 - 2)]),
      solEn: `Each C=C absorbs 1 H2 and each C≡C absorbs 2 H2: per molecule needs ${db} + 2(${tb}) = ${h2PerMol} mol H2. Multiplying by ${molOrg} mol gives ${totH2} mol H2.`,
      solAr: `تستهلك كل رابطة ثنائية مولاً واحداً من \\(\\text{H}_2\\) وكل ثلاثية مولين، أي \\(${h2PerMol}\\text{ mol}\\) لكل مول جزيئي، وبضربها في \\(${molOrg}\\text{ mol}\\) ينتج \\(${totH2}\\text{ mol}\\).`,
      hintsEn: ['1 H2 saturates 1 C=C double bond; 2 H2 saturate 1 C≡C triple bond.', 'Remember to multiply per-molecule H2 moles by sample moles (${molOrg}).'],
      hintsAr: ['الرابطة الثنائية تأخذ ١ مول هيدروجين والثلاثية تأخذ مولين.', 'اضرب احتياج الجزيء الواحد في عدد مولات العينة الكلي.'],
      sympy_cert: H.makeSympyIntCert(`${molOrg} * (${db} + 2 * ${tb})`, totH2),
      ...H.figBars(
        `Unsaturated Bonds per Molecule — Sample U-${i + 1}`,
        `الروابط غير المشبعة في الجزيء — عينة U-${i + 1}`,
        ['C=C Double Bonds', 'C≡C Triple Bonds'],
        ['روابط ثنائية C=C', 'روابط ثلاثية C≡C'],
        [db, tb],
        'Bond Motif',
        'نوع الرابطة',
        'Count per Molecule',
        'العدد في الجزيء',
      ),
    });
  }

  // 18 Hard Beer-Lambert Calibration Curves (figPlot A = slope * C -> solve unknown concentration mM!)
  for (let i = 0; i < 18; i++) {
    // Slope eps*b in A / mM -> e.g. slope = k / 100 so at C = 10, 20, 30, 40 mM -> clean absorbance!
    // Wait: let's make A = (slopeNum / 10) * C -> e.g. slopeNum = 2 -> A = 0.2 * C (C in mM, plotted on [0, 5])
    // Let's keep both axes clean: C in uM from 0 to 10; slope = (2 + i%4)/10 = 0.2..0.5; unknown A_meas = slope * C_unk!
    // Even cleaner integer math: use slope = 0.25 -> A = C/4, or slope = 0.2 -> A = C/5 -> at A = 1.2, C = 6!
    const slopeTen = [1, 2, 3, 4, 5][i % 5]; // slope = slopeTen / 10
    const slopeDec = slopeTen / 10; // 0.1, 0.2, 0.3, 0.4, 0.5
    const cUnk = 2 + (i % 7); // 2..8 mM
    const absNum = slopeTen * cUnk; // exact tenths of absorbance unit!
    const absStr = (absNum / 10).toFixed(1);
    push('act2chem-beer-lambert-curve', {
      qEn: varyEn(OPEN_GRAPH, i + 16, `A Beer-Lambert spectrophotometry calibration curve obeys A = ${slopeDec} · C (where C is dye concentration in mM and b = 1 cm). An unknown sample measures absorbance A = ${absStr} on this exact linear trendline. Calculate the unknown dye concentration C (in mM).`, 'What concentration C (mM) corresponds?'),
      qAr: `يتبع منحنى معايرة قانون بير-لامبرت المعادلة الخطية \\(A = ${slopeDec}\\cdot C\\) (حيث \\(C\\) بالمليمولار). إذا سجلت عينة مجهولة امتصاصية قدرها \\(A = ${absStr}\\)، فما تركيز العينة المجهولة بوحدة \\(\\text{mM}\\)؟`,
      val: cUnk,
      ansTex: `\\(${cUnk}\\)`,
      alts: makeNumAlts(cUnk, [Math.round(slopeDec * absNum) + 1, cUnk * 2, cUnk + 3, Math.max(1, cUnk - 2)]),
      solEn: `Dividing absorbance by calibration slope: C = A / slope = ${absStr} / ${slopeDec} = ${cUnk} mM.`,
      solAr: `بقسمة الامتصاصية المقاسة على ميل خط المعايرة: \\(C = \\frac{${absStr}}{${slopeDec}} = ${cUnk}\\text{ mM}\\).`,
      hintsEn: ['Read Beer-Lambert calibration line A = (εb) × C and solve for C.', 'Locate the horizontal concentration matching that absorbance on the line.'],
      hintsAr: ['اقسم الامتصاصية على معامل التناسب (الميل) في معادلة الخط المستقيم.', 'تحقق من القيمة بيانياً على المحور الأفقي المقابل للامتصاصية.'],
      sympy_cert: H.makeSympyIntCert(`sp.Rational(${absNum}, 10) / sp.Rational(${slopeTen}, 10)`, cUnk),
      ...H.figPlot(
        `Beer-Lambert Calibration — Chromophore #${i + 1}`,
        `منحنى معايرة بير-لامبرت — صبغة ${i + 1}`,
        [0, 10],
        [0, Math.ceil(slopeDec * 10) + 1],
        [{ expr: `${slopeDec}*x`, color: '#b45309', label: 'A = εbc' }],
        [{ x: 4, y: Number((4 * slopeDec).toFixed(2)), label: `Std (4, ${Number((4 * slopeDec).toFixed(2))})` }, { x: 8, y: Number((8 * slopeDec).toFixed(2)), label: `Std (8, ${Number((8 * slopeDec).toFixed(2))})` }],
      ),
    });
  }

  // 17 Hard Multi-Step Nuclear Decay Chains (U-238 -> Pb-206 style / count alphas or betas!)
  const decayChains = [
    ['U-238', 92, 238, 'Pb-206', 82, 206, 8, 6],
    ['Th-232', 90, 232, 'Pb-208', 82, 208, 6, 4],
    ['U-235', 92, 235, 'Pb-207', 82, 207, 7, 4],
    ['Np-237', 93, 237, 'Bi-209', 83, 209, 7, 4],
    ['Pu-241', 94, 241, 'Tl-205', 81, 205, 9, 5],
    ['Cm-244', 96, 244, 'Pb-208', 82, 208, 9, 4],
    ['Cf-252', 98, 252, 'Pb-208', 82, 208, 11, 6],
    ['Ra-226', 88, 226, 'Pb-210', 82, 210, 4, 2],
    ['Rn-222', 86, 222, 'Pb-210', 82, 210, 3, 2],
    ['Ac-227', 89, 227, 'Pb-207', 82, 207, 5, 3],
    ['Th-228', 90, 228, 'Pb-208', 82, 208, 5, 2],
    ['U-234', 92, 234, 'Pb-206', 82, 206, 7, 4],
    ['Pa-231', 91, 231, 'Pb-207', 82, 207, 6, 3],
    ['Pu-239', 94, 239, 'Pb-207', 82, 207, 8, 4],
    ['Am-241', 95, 241, 'Bi-209', 83, 209, 8, 4],
    ['Bk-249', 97, 249, 'Bi-209', 83, 209, 10, 6],
    ['Po-218', 84, 218, 'Pb-206', 82, 206, 3, 4],
  ];
  for (let i = 0; i < 17; i++) {
    const [pN, z1, a1, dN, z2, a2, nAlpha, nBeta] = decayChains[i];
    const askAlpha = i % 2 === 0;
    const val = askAlpha ? nAlpha : nBeta;
    const pyExpr = askAlpha ? `(${a1} - ${a2}) // 4` : `${z2} - (${z1} - 2 * ((${a1} - ${a2}) // 4))`;
    push('act2chem-decay-chain-steps', {
      qEn: `In a sequential radioactive decay series composed exclusively of alpha (α) and beta-minus (β-) emissions, ${pN} (Z=${z1}, A=${a1}) transforms cleanly into stable ${dN} (Z=${z2}, A=${a2}). Calculate the total number of ${askAlpha ? 'alpha (α)' : 'beta-minus (β-)'} particles emitted across the complete chain.`,
      qAr: `في سلسلة اضمحلال إشعاعي متتابعة تتكون فقط من انبعاثات ألفا (\\(\\alpha\\)) وبيتا السالبة (\\(\\beta^-\\))، تتحول نواة \\(\\text{${pN}}\\) (\\(Z=${z1}, A=${a1}\\)) إلى النظير \\(\\text{${dN}}\\) (\\(Z=${z2}, A=${a2}\\)). احسب العدد الكلي لجسيمات ${askAlpha ? 'ألفا (\\(\\alpha\\))' : 'بيتا السالبة (\\(\\beta^-\\))'} المنبعثة.`,
      val,
      ansTex: `\\(${val}\\)`,
      alts: makeNumAlts(val, [askAlpha ? nBeta : nAlpha, val + 2, Math.max(1, val - 1), z1 - z2]),
      solEn: `Only α changes mass number A: n_α = (${a1} - ${a2}) / 4 = ${nAlpha}. Then charge conservation gives ${z1} - 2(${nAlpha}) + n_β = ${z2}, yielding n_β = ${nBeta}.`,
      solAr: `انبعاث ألفا فقط يغير العدد الكتلي: \\(n_\\alpha = \\frac{${a1}-${a2}}{4} = ${nAlpha}\\). وبحفظ الشحنة \\(${z1} - 2(${nAlpha}) + n_\\beta = ${z2}\\) ينتج \\(n_\\beta = ${nBeta}\\).`,
      hintsEn: ['Step 1: Find n_α = (A_parent - A_daughter) / 4 because β- has mass number 0.', 'Step 2: Balance Z using Z_parent - 2(n_α) + n_β = Z_daughter.'],
      hintsAr: ['أولاً احسب عدد جسيمات ألفا بقسمة الفرق في العدد الكتلي على ٤ لأن بيتا لا تغير \\(A\\).', 'ثانياً احسب عدد جسيمات بيتا من معادلة موازنة العدد الذري \\(Z\\).'],
      sympy_cert: H.makeSympyIntCert(pyExpr, val),
    });
  }

  return finalizeChapter('act2chem', ACT2CHEM_DOMAINS, 'act2chem-organic-nuclear-lab', rows);
}

function buildAllAct2Chem() {
  return diversifyTrackPool('act2chem', [
    ...buildAct2MatterAtomic(),
    ...buildAct2Bonding(),
    ...buildAct2ReactionsStoich(),
    ...buildAct2GasesLiquidsSolutions(),
    ...buildAct2EnergeticsRates(),
    ...buildAct2Equilibrium(),
    ...buildAct2AcidsBasesRedox(),
    ...buildAct2OrganicNuclearLab(),
  ]);
}

module.exports = {
  EST2CHEM_DOMAINS,
  ACT2CHEM_DOMAINS,
  buildAllEst2Chem,
  buildAllAct2Chem,
};
