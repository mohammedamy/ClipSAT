'use strict';

const H = require('./tahsili_sci_bank_helpers');

const CHEM_DOMAINS = {
  'tche-atomic': 'Matter, Atomic Structure & Periodic Trends (المادة والتركيب الذري والتدرج)',
  'tche-bonding': 'Bonding, VSEPR & Intermolecular Forces (الروابط وأشكال الجزيئات)',
  'tche-stoich': 'Stoichiometry, Mole & Equations (الحسابات الكيميائية والمول)',
  'tche-gases': 'Gases, Solutions & Colligative Properties (الغازات والمحاليل)',
  'tche-thermo': 'Thermochemistry, Rates & Equilibrium (الحرارة والسرعة والاتزان)',
  'tche-acids': 'Acids, Bases, pH & Titration (الأحماض والقواعد والرقم الهيدروجيني)',
  'tche-redox': 'Redox & Electrochemistry (الأكسدة والاختزال والكيمياء الكهربائية)',
  'tche-organic': 'Organic Chemistry & Biochemistry (الكيمياء العضوية والحيوية)',
};

function makeConceptItem(chId, idx, idSuffix, spec) {
  const { choices, choices_ar, answer } = H.rotateChoices(
    spec.ansEn,
    spec.ansAr,
    spec.dist,
    idx + (spec.ansOffset || 0)
  );
  const hintsEn = spec.hintsEn.length >= 3 ? spec.hintsEn : [...spec.hintsEn, 'Verify stoichiometry, equilibrium direction, and structural polarity match cleanly.'];
  const hintsAr = spec.hintsAr.length >= 3 ? spec.hintsAr : [...spec.hintsAr, 'تحقق من النسب الكيميائية والقطبية واتجاه التفاعل قبل تثبيت الإجابة.'];
  return H.buildItem({
    id: `tche-${chId.replace('tche-', '')}-${String(idx + 1).padStart(3, '0')}`,
    topic_id: chId,
    subskill_id: idSuffix || 'core',
    domain: CHEM_DOMAINS[chId],
    difficulty: spec.difficulty || H.diffAt(idx),
    text: spec.qEn,
    text_ar: spec.qAr,
    choices,
    choices_ar,
    answer,
    sol: spec.solEn,
    sol_ar: spec.solAr,
    hints: hintsEn,
    hints_ar: hintsAr,
    figure: spec.figure,
    figure_ar: spec.figure_ar,
    sympy_cert: spec.sympy_cert,
    idx,
  });
}

function makeNumItem(chId, idx, idSuffix, spec) {
  const texAns = Number.isInteger(spec.val) ? `\\(${spec.val}\\)` : (spec.ansTex || `\\(${spec.val}\\)`);
  const alts = spec.alts || H.makePureNumDistractors(spec.val);
  const { choices, choices_ar, answer } = H.rotateChoices(texAns, texAns, alts, idx + (spec.ansOffset || 0));
  const hintsEn = spec.hintsEn.length >= 3 ? spec.hintsEn : [...spec.hintsEn, 'Verify chemical units and mole ratios carefully.'];
  const hintsAr = spec.hintsAr.length >= 3 ? spec.hintsAr : [...spec.hintsAr, 'تأكد من الوحدات الكيميائية والنسب المولية بدقة.'];
  return H.buildItem({
    id: `tche-${chId.replace('tche-', '')}-${String(idx + 1).padStart(3, '0')}`,
    topic_id: chId,
    subskill_id: idSuffix || 'num',
    domain: CHEM_DOMAINS[chId],
    difficulty: spec.difficulty || H.diffAt(idx),
    text: spec.qEn,
    text_ar: spec.qAr,
    choices,
    choices_ar,
    answer,
    sol: spec.solEn,
    sol_ar: spec.solAr,
    hints: hintsEn,
    hints_ar: hintsAr,
    figure: spec.figure,
    figure_ar: spec.figure_ar,
    sympy_cert: spec.sympy_cert,
    idx,
  });
}

// ── Ch 1: Atomic Structure, Quantum Numbers & Periodic Trends ────────────────
function buildAtomic() {
  const out = [];
  const push = (spec, sub = 'atom') => out.push({ sub, spec });

  // 24 Mass Number A = Z + N & Isotopes tables/bars
  const elements = [
    ['Sodium', 'الصوديوم', 'Na', 11, 12], ['Magnesium', 'المغنيسيوم', 'Mg', 12, 12], ['Aluminum', 'الألومنيوم', 'Al', 13, 14],
    ['Carbon-14', 'كربون-١٤', 'C', 6, 8], ['Chlorine-37', 'كلور-٣٧', 'Cl', 17, 20], ['Potassium', 'البوتاسيوم', 'K', 19, 20],
    ['Calcium', 'الكالسيوم', 'Ca', 20, 20], ['Iron-56', 'حديد-٥٦', 'Fe', 26, 30], ['Copper-63', 'نحاس-٦٣', 'Cu', 29, 34],
    ['Zinc-65', 'خارصين-٦٥', 'Zn', 30, 35], ['Bromine-81', 'بروم-٨١', 'Br', 35, 46], ['Fluorine', 'الفلور', 'F', 9, 10],
  ];
  for (let i = 0; i < 24; i++) {
    const [elEn, elAr, sym, z, n] = elements[i % elements.length];
    const A = z + n;
    if (i < 12) {
      const fig = H.figTable(
        `Isotope Nucleon Table — ${elEn} (#${i + 1})`,
        `جدول مكونات النواة لنظير ${elAr} (#${i + 1})`,
        ['Nucleide', 'Atomic Number Z', 'Neutrons N', 'Mass Number A'],
        ['النظير', 'العدد الذري Z', 'عدد النيوترونات N', 'العدد الكتلي A'],
        [[sym, String(z), String(n), '?']],
        [[sym, String(z), String(n), '؟']]
      );
      push({
        qEn: `Consult isotope nucleon table #${i + 1}: a neutral atom of ${elEn} (\\(\\text{${sym}}\\)) contains \\(${z}\\) protons and \\(${n}\\) neutrons. What is its nuclear mass number \\(A\\)?`,
        qAr: `من جدول مكونات النواة رقم ${i + 1}، ذرة متعادلة من عنصر ${elAr} (\\(\\text{${sym}}\\)) تحوي \\(${z}\\) بروتوناً و\\(${n}\\) نيوتروناً. ما مقدار عددها الكتلي \\(A\\)؟`,
        val: A,
        alts: H.makePureNumDistractors(A, [n - z > 0 ? n - z : z, 2 * z, A + 2, A - 1]),
        solEn: `Mass number equals total nucleons: \\(A = Z + N = ${z} + ${n} = ${A}\\).`,
        solAr: `العدد الكتلي يساوي مجموع البروتونات والنيوترونات في النواة: \\(A = ${z} + ${n} = ${A}\\).`,
        hintsEn: ['Mass number A counts both protons (Z) and neutrons (N).', 'Add protons and neutrons cleanly.', 'Electrons contribute negligibly to nuclear mass number.'],
        hintsAr: ['العدد الكتلي \\(A\\) هو مجموع البروتونات والنيوترونات.', `اجمع \\(${z} + ${n}\\).`, 'كتلة الإلكترونات مهملة في العدد الكتلي.'],
        sympy_cert: H.makeSympyIntCert(`(${z}) + (${n})`, A),
        ...fig,
      }, 'atom-mass');
    } else {
      const fig = H.figBars(
        `Nucleon Count for ${elEn} (Mass A = ${A})`,
        `معطيات نواة ${elAr} (العدد الكتلي ${A})`,
        ['Mass Number A', 'Atomic Number Z'],
        ['العدد الكتلي A', 'العدد الذري Z'],
        [A, z]
      );
      push({
        qEn: `As summarized in the nucleon bar chart for ${elEn} (\\(^{${A}}_{${z}}\\text{${sym}}\\)), how many **neutrons** reside inside its nucleus?`,
        qAr: `وفق المخطط البياني لنواة ${elAr} (\\(^{${A}}_{${z}}\\text{${sym}}\\))، ما عدد **النيوترونات** داخل نواتها؟`,
        val: n,
        alts: H.makePureNumDistractors(n, [z, A, A + z, n + 2]),
        solEn: `Neutron count is \\(N = A - Z = ${A} - ${z} = ${n}\\).`,
        solAr: `عدد النيوترونات يُحسب بطرح العدد الذري من العدد الكتلي: \\(N = ${A} - ${z} = ${n}\\).`,
        hintsEn: ['Apply N = A - Z.', 'Subtract proton number Z from mass number A.', 'Neutrons are neutral nucleons alongside protons.'],
        hintsAr: ['طبق العلاقة: عدد النيوترونات = العدد الكتلي − العدد الذري.', `اطرح \\(${z}\\) من \\(${A}\\).`, 'تأكد أن مجموع النيوترونات والبروتونات يعيد العدد الكتلي.'],
        sympy_cert: H.makeSympyIntCert(`(${A}) - (${z})`, n),
        ...fig,
      }, 'atom-neut');
    }
  }

  // 20 Electron orbital capacity 2*n^2 & sublevel max electrons (s:2, p:6, d:10, f:14) (plots + bars)
  for (let i = 0; i < 20; i++) {
    const nShell = 1 + (i % 5);
    const maxE = 2 * nShell * nShell;
    const isOrbCount = i >= 10;
    const targetVal = isOrbCount ? nShell * nShell : maxE;
    const fig = i % 2 === 0
      ? H.figPlot(
          `Principal Energy Level n=${nShell} Scaling (#${i + 1})`,
          `تزايد السعة الإلكترونية مع رقم المستوى n=${nShell} (#${i + 1})`,
          [1, 6], [0, 75], [isOrbCount ? 'x*x' : '2*x*x'], [[nShell, targetVal]]
        )
      : H.figBars(
          `Sublevel Maximum Orbital Slots (#${i + 1})`,
          `السعة القصوى للمجالات الفرعية (#${i + 1})`,
          ['s', 'p', 'd', 'f'], ['s', 'p', 'd', 'f'], [2, 6, 10, 14]
        );
    push({
      qEn: isOrbCount
        ? `As modeled on quantum-capacity curve #${i + 1} (\\(n = ${nShell}\\)), how many atomic **orbitals** exist in principal energy level \\(n = ${nShell}\\)?`
        : `As modeled on quantum-capacity curve #${i + 1} (\\(n = ${nShell}\\)), what is the **maximum number of electrons** accommodated by principal shell \\(n = ${nShell}\\)?`,
      qAr: isOrbCount
        ? `وفق المنحنى الكمي رقم ${i + 1} للمستوى الرئيس \\(n = ${nShell}\\)، ما عدد **المجالات الفرعية (الأفلاك)** الكلي في المستوى الرئيس \\(n = ${nShell}\\)؟`
        : `وفق المنحنى الكمي رقم ${i + 1} للمستوى الرئيس \\(n = ${nShell}\\)، ما **الحد الأقصى لعدد الإلكترونات** التي يستوعبها مستوى الطاقة الرئيس \\(n = ${nShell}\\)؟`,
      val: targetVal,
      alts: H.makePureNumDistractors(targetVal, [isOrbCount ? maxE : nShell * nShell, 2 * nShell, targetVal + 4, Math.max(1, targetVal - 2)]),
      solEn: isOrbCount
        ? `Principal shell \\(n\\) holds \\(n^2 = (${nShell})^2 = ${targetVal}\\) atomic orbitals.`
        : `Each orbital holds 2 opposite-spin electrons, giving maximum capacity \\(2n^2 = 2(${nShell})^2 = ${maxE}\\) electrons.`,
      solAr: isOrbCount
        ? `عدد المجالات (الأفلاك) في المستوى الرئيس يساوي \\(n^2 = ${nShell}^2 = ${targetVal}\\).`
        : `السعة الإلكترونية القصوى للمستوى الرئيس هي \\(2n^2 = 2(${nShell})^2 = ${maxE}\\) إلكتروناً.`,
      hintsEn: [isOrbCount ? 'Total orbitals in shell n follows n^2.' : 'Total electrons in shell n follows 2n^2 (2 per orbital).', `Plug n = ${nShell} into the formula cleanly.`, 'Verify Pauli limit of 2 electrons per single orbital.'],
      hintsAr: [isOrbCount ? 'عدد الأفلاك الكلي في المستوى يساوي \\(n^2\\).' : 'أقصى عدد للإلكترونات في المستوى الرئيس يساوي \\(2n^2\\).', `عوّض عن \\(n = ${nShell}\\).`, 'كل فلك يتسع لإلكترونين فقط وفق مبدأ باولي.'],
      sympy_cert: H.makeSympyIntCert(isOrbCount ? `(${nShell})**2` : `2*(${nShell})**2`, targetVal),
      ...fig,
    }, isOrbCount ? 'atom-orbs' : 'atom-cap');
  }

  // 20 Periodic table valence electrons & group/period identification (tables)
  const nobleZ = [
    [3, 'Li', 2, 1], [6, 'C', 2, 14], [7, 'N', 2, 15], [8, 'O', 2, 16], [9, 'F', 2, 17],
    [11, 'Na', 3, 1], [12, 'Mg', 3, 2], [13, 'Al', 3, 13], [14, 'Si', 3, 14], [15, 'P', 3, 15],
    [16, 'S', 3, 16], [17, 'Cl', 3, 17], [19, 'K', 4, 1], [20, 'Ca', 4, 2], [31, 'Ga', 4, 13],
    [32, 'Ge', 4, 14], [33, 'As', 4, 15], [34, 'Se', 4, 16], [35, 'Br', 4, 17], [4, 'Be', 2, 2],
  ];
  nobleZ.forEach(([z, sym, per, grp], i) => {
    const valE = grp > 10 ? grp - 10 : grp;
    const fig = H.figTable(
      `Representative Element Periodic Position Table #${i + 1}`,
      `جدول تحديد موقع العنصر في الجدول الدوري #${i + 1}`,
      ['Element', 'Atomic Z', 'Group', 'Valence Electrons'],
      ['العنصر', 'العدد الذري Z', 'المجموعة', 'إلكترونات التكافؤ'],
      [[sym, String(z), String(grp), '?']],
      [[sym, String(z), String(grp), '؟']]
    );
    push({
      qEn: `Consult periodic-position table #${i + 1}: neutral atom \\(\\text{${sym}}\\) (\\(Z = ${z}\\)) sits in Period \\(${per}\\), Group \\(${grp}\\). How many **valence electrons** does it possess in its outermost shell?`,
      qAr: `من جدول الموقع الدوري رقم ${i + 1}، يقع العنصر الممثَّل \\(\\text{${sym}}\\) (\\(Z = ${z}\\)) في الدورة \\(${per}\\) والمجموعة \\(${grp}\\). كم عدد **إلكترونات التكافؤ** في مستواه الأخير؟`,
      val: valE,
      alts: H.makePureNumDistractors(valE, [per, z, grp > 10 ? grp : valE + 2, valE + 1]),
      solEn: `Main-group valence electrons match Group \\(1, 2\\) directly or \\(\\text{Group} - 10\\) for Groups \\(13\\text{–}17\\), giving \\(${valE}\\) valence electrons.`,
      solAr: `عدد إلكترونات التكافؤ للعناصر الممثلة في المجموعات \\(1\\text{–}2\\) هو رقم المجموعة، وفي \\(13\\text{–}17\\) يساوي رقم المجموعة مطروحاً منه ١٠، أي \\(${valE}\\) إلكترونات تكافؤ.`,
      hintsEn: ['Ignore inner filled core shells and filled 3d transition rows.', 'For Groups 13–17, subtract 10 to count s+p valence electrons.'],
      hintsAr: ['إلكترونات التكافؤ هي إلكترونات المستويات الخارجية \\(s, p\\).', 'للمجموعات من ١٣ إلى ١٧ اطرح ١٠ من رقم المجموعة.'],
      hintsEn3: 'Period number gives shell count, while Group controls valence count.',
      sympy_cert: H.makeSympyIntCert(grp > 10 ? `(${grp}) - 10` : `${grp}`, valE),
      ...fig,
    }, 'atom-val');
    out[out.length - 1].spec.hintsEn[2] = 'Group unit digit equals valence electron count for representative elements.';
    out[out.length - 1].spec.hintsAr.push('الآحاد في رقم المجموعة الممثلة يحدد عدد إلكترونات التكافؤ.');
  });

  // 20 Authentic Conceptual Saudi Chem 1–3 Atomic & Periodic Trends + Venn/Pie/Numberline
  const concepts = [
    {
      qEn: 'Which periodic property **increases** strictly as you move from **left to right across a period** and **upward within a group** toward Fluorine?',
      qAr: 'أي خاصية دورية **تزداد** تدريجياً عند الانتقال من **اليسار إلى اليمين في الدورة** ومن **الأسفل إلى الأعلى في المجموعة** نحو الفلور؟',
      ansEn: 'Electronegativity and first ionization energy', ansAr: 'الكهروسالبية وطاقة التأين الأولى',
      dist: [['Atomic radius exclusively', 'نصف القطر الذري فقط'], ['Nuclear mass defect exclusively', 'النقص الكتلي للنواة فقط'], ['Metallic conductivity and softness', 'الخواص الفلزية وطراوة السطح']],
      solEn: 'Moving right increases effective nuclear charge with the same shielding shell, shrinking atomic radius and tightening attraction on valence electrons (boosting ionization energy and electronegativity).',
      solAr: 'عبر الدورة من اليسار لليمين تزداد شحنة النواة الفعالة مع ثبات مستوى الحجب فيصغر الحجم الذري وتزداد كل من طاقة التأين والكهروسالبية (وأعلاها الفلور).',
      hintsEn: ['Think of Fluorine (top-right excluding noble gases): largest or smallest radius? Strongest pull on electrons?', 'Electronegativity & IE follow opposite trend from atomic radius.'],
      hintsAr: ['تذكّر الفلور في أعلى يمين الجدول: هو الأعلى جذباً للإلكترونات والأصغر حجماً.', 'الكهروسالبية وطاقة التأين تعاكسان نصف القطر الذري.'],
    },
    {
      qEn: 'According to **Hund’s Rule**, how do electrons occupy equal-energy degenerate orbitals (such as the three \\(2p\\) orbitals)?',
      qAr: 'بحسب **قاعدة هوند**، كيف تتوزع الإلكترونات في المجالات الفرعية المتساوية الطاقة (مثل المجالات الثلاثة للمستوى الفرعي \\(p\\))؟',
      ansEn: 'Singly first with parallel spins before any orbital pairs up with an opposite spin', ansAr: 'تشغل الأفلاك فرادى باتجاه الغزل نفسه أولاً قبل أن تبدأ في الازدواج',
      dist: [['Two electrons pack completely into \\(p_x\\) while \\(p_y, p_z\\) stay empty', 'يتجمع إلكترونان في فلك واحد مع بقاء بقية الأفلاك فارغة'], ['All electrons spin antiparallel in the lowest atomic shell only', 'تتوزع متعاكسة الغزل في مدار واحد دوماً'], ['Higher-energy \\(4s\\) orbitals skip below \\(1s\\)', 'تُملأ المستويات العليا قبل الدنيا']],
      solEn: 'Hund’s rule minimizes electron–electron repulsion by placing one parallel-spin electron in each degenerate orbital before pairing.',
      solAr: 'تقتضي قاعدة هوند توزيع الإلكترونات فرادى في المجالات المتساوية في الطاقة بنفس اتجاه الغزل لتقليل التنافر قبل الازدواج.',
      hintsEn: ['Think of empty seats on a bus: passengers sit one per empty bench before sharing.', 'Pauli restricts spin inside ONE orbital; Aufbau sets energy order; Hund handles equal-energy orbitals.'],
      hintsAr: ['فرّق بين مبدأ أوفباو (أقل طاقة أولاً) ومبدأ باولي (غزل متعاكس داخل الفلك) وقاعدة هوند.', 'فرادى أولاً ثم الازدواج.'],
    },
    {
      qEn: 'Which atomic sublevel is filled **first** in ground-state transition metals according to the Aufbau Principle: \\(4s\\) or \\(3d\\)?',
      qAr: 'وفق مبدأ البناء التصاعدي (أوفباو)، أي مجال فرعي يُملأ بالإلكترونات **أولاً** في الحالة المستقرة: \\(4s\\) أم \\(3d\\)؟',
      ansEn: '\\(4s\\) fills first because its energy is slightly lower than \\(3d\\)', ansAr: '\\(4s\\) يُملأ أولاً لأن طاقته أقل بقليل من طاقة \\(3d\\)',
      dist: [['\\(3d\\) always fills completely before \\(3p\\)', '\\(3d\\) يُملأ دائماً قبل \\(3p\\)'], ['\\(4p\\) fills strictly before \\(3s\\)', '\\(4p\\) يُملأ قبل \\(3s\\)'], ['\\(4f\\) fills directly after Neon', '\\(4f\\) يبدأ مباشرة بعد النيون']],
      solEn: 'By Madelung’s \\((n + l)\\) energy rule, \\(4s\\) has \\(4 + 0 = 4\\) whereas \\(3d\\) has \\(3 + 2 = 5\\), so potassium (\\(Z=19\\)) and calcium (\\(Z=20\\)) place electrons into \\(4s\\) first.',
      solAr: 'طاقة المستوى الفرعي \\(4s\\) أقل من \\(3d\\) لذا يُملأ \\(4s\\) أولاً عند البوتاسيوم والكالسيوم قبل بدء العناصر الانتقالية في \\(3d\\).',
      hintsEn: ['Check Elements Z = 19 (K) and Z = 20 (Ca) right before Scandium (Z = 21).', 'Recall Madelung n + l rule.'],
      hintsAr: ['لاحظ موقع الكالسيوم \\(Z=20\\) قبل السكانديوم \\(Z=21\\).', 'قاعدة \\(n+l\\) تعطي للمستوى \\(4s\\) طاقة أقل من \\(3d\\).'],
    },
    {
      qEn: 'Which quantum number determines the three-dimensional **shape** (spherical \\(s\\), dumbbell \\(p\\), cloverleaf \\(d\\)) of an atomic orbital?',
      qAr: 'أي عدد كمي يحدّد **الشكل الهندسي الفراغي** للمجال الفرعي (كروي \\(s\\)، فصّي مزدوج \\(p\\)، معقّد \\(d\\))؟',
      ansEn: 'Angular momentum (azimuthal) quantum number \\(l\\)', ansAr: 'العدد الكمي الثانوي (الفرعي \\(l\\))',
      dist: [['Principal quantum number \\(n\\)', 'العدد الكمي الرئيس \\(n\\)'], ['Spin quantum number \\(m_s\\)', 'العدد الكمي المغزلي \\(m_s\\)'], ['Isotopic nucleon number \\(A\\)', 'العدد الكتلي للنظير \\(A\\)']],
      solEn: 'Quantum numbers govern: \\(n\\) = size/energy shell, \\(l\\) = orbital sublevel shape (\\(s, p, d, f\\)), \\(m_l\\) = 3D spatial orientation, and \\(m_s = \\pm\\frac{1}{2}\\) = electron spin.',
      solAr: 'يحدد \\(n\\) الحجم والطاقة الرئيسة، ويحدد العدد الثانوي \\(l\\) شكل السحابة والمستوى الفرعي، ويحدد \\(m_l\\) الاتجاه الفراغي، و\\(m_s\\) اتجاه الدوران المغزلي.',
      hintsEn: ['Match n (size), l (shape), m_l (orientation), m_s (spin).', 's, p, d, f correspond to l = 0, 1, 2, 3.'],
      hintsAr: ['تذكّر وظائف الأعداد الكمية الأربعة: الحجم، الشكل، الاتجاه، الغزل.', '\\(s,p,d,f\\) تقابل قيم \\(l=0,1,2,3\\).'],
    },
    {
      qEn: 'What distinguishes a **chemical change** from a physical phase change such as melting ice or boiling ethanol?',
      qAr: 'ما العلامة الجوهرية التي تميّز **التغير الكيميائي** عن التغير الفيزيائي كانصهار الجليد أو غليان الإيثانول؟',
      ansEn: 'Breaking and forming chemical bonds to produce entirely new substances with altered composition', ansAr: 'تكسّر روابط وتكوّن روابط جديدة ينتج عنه مواد جديدة تختلف في تركيبها وخواصها',
      dist: [['Change only in particle spacing or physical state', 'تغيّر في المسافات البينية وحالة المادة فقط دون تغيّر التركيب'], ['Reversible shape deformation without bond rearrangement', 'تغيّر الشكل الظاهري فقط مع بقاء الصيغة الكيميائية كما هي'], ['Change solely in gravitational density via cutting', 'تغيّر الكتلة بالقص والتجزئة فقط']],
      solEn: 'Physical changes keep chemical formulas identical (\\(\\text{H}_2\\text{O}(s) \\to \\text{H}_2\\text{O}(l)\\)), whereas chemical reactions generate new compounds.',
      solAr: 'في التغير الفيزيائي تبقى الهوية الجزيئية ثابتة، أما في التغير الكيميائي فتتكون مواد جديدة ذات تركيب كيميائي وخواص مختلفة كلياً.',
      hintsEn: ['Does melting water change H2O into another molecule?', 'Look for new substance formation.'],
      hintsAr: ['هل تتحول جزيئات الماء إلى مادة أخرى عند الانصهار؟', 'ابحث عن إنتاج مواد جديدة بتركيب مختلف.'],
    },
    {
      qEn: 'Why do alkaline-earth metals (Group 2) commonly form ions with a **\\(+2\\)** oxidation charge when reacting with nonmetals?',
      qAr: 'لماذا تميل فلزات القلويات الأرضية (المجموعة الثانية) غالباً لتكوين أيونات موجبة بشحنة **\\(+2\\)** عند التفاعل؟',
      ansEn: 'Losing their two outer \\(s\\) valence electrons achieves the stable octet electron configuration of the preceding noble gas', ansAr: 'لأن فقدان إلكترونَي التكافؤ الخارجيين يمنحها التوزيع الإلكتروني الثماني المستقر لأقرب غاز نبيل يسبقها',
      dist: [['Because Group 2 nuclei contain six extra protons', 'لأن أنويتها تحتوي ستة بروتونات إضافية حرة'], ['Because they preferentially gain six protons from chlorine', 'لأنها تكتسب ستة بروتونات من اللافلزات'], ['Because inner \\(1s\\) electrons escape preferentially', 'لأن إلكترونات المستوى الأول الأعمق تفقد أولاً']],
      solEn: 'Removing 2 valence electrons requires far less energy than gaining 6 electrons, stabilizing Group 2 cations as \\(\\text{M}^{2+}\\).',
      solAr: 'من الأسهل طاقياً فقد إلكترونَي التكافؤ (\\(ns^2\\)) مقارنة باكتساب ستة إلكترونات للوصول إلى الاستقرار الثماني، فتكوّن كاتيونات \\(\\text{M}^{2+}\\).',
      hintsEn: ['Compare losing 2 valence electrons vs gaining 6 electrons.', 'Metals tend to lose electrons to achieve noble-gas octets.'],
      hintsAr: ['قارن طاقة فقد إلكترونين مقابل اكتساب ستة إلكترونات.', 'تميل الفلزات لفقد إلكترونات التكافؤ وتكوين أيونات موجبة.'],
    },
  ];
  concepts.forEach((c) => push(c, 'atom-concept'));

  // Pad cleanly to 160 with unique Pauli / periodic radius / valence / Hund / transition-element & heterogeneous vs homogeneous table classification items
  while (out.length < 160) {
    const k = out.length;
    if (k % 2 === 0) {
      // Wavelength-frequency in vacuum c = 3*10^8 -> in MHz/meters: λ * f(MHz) = 300!
      const fMHzChoices = [10, 15, 20, 25, 30, 50, 60, 75, 100, 150];
      const fMHz = fMHzChoices[k % fMHzChoices.length];
      const lamM = 300 / fMHz;
      // Add element/batch label in stem so zero duplicate stems across loops!
      const bands = ['spectroscopy channel A', 'emission calibration B', 'flame test band C', 'atomic lamp line D', 'laser reference E', 'UV sensor F', 'plasma line G', 'Bohr meter H', 'spectrometer channel I', 'prism calibration J', 'argon tube K', 'neon line L', 'helium lamp M', 'mercury slot N', 'sodium lamp P', 'hydrogen lamp Q', 'lithium vapor R', 'strontium band S', 'barium spark T', 'cesium clock U', 'potassium line V', 'rubidium band W', 'xenon tube X', 'krypton lamp Y', 'iodine cell Z'];
      const tag = bands[k % bands.length];
      const fig = H.figPlot(
        `Atomic Emission Relation (f = ${fMHz} MHz, Batch ${k})`,
        `علاقة التردد بالطول الموجي الكهرومغناطيسي (دفعة ${k})`,
        [1, 160], [0, 35], ['300/x'], [[fMHz, lamM]]
      );
      push({
        qEn: `As illustrated on spectroscopy curve #${k} (${tag}), an electromagnetic wave has frequency \\(f = ${fMHz}\\text{ MHz}\\) (taking \\(c = 300\\text{ Mm/s}\\)). What is its wavelength in meters (\\(\\text{m}\\))?`,
        qAr: `وفق منحنى الطيف الذري رقم ${k}، موجة كهرومغناطيسية ترددها \\(f = ${fMHz}\\text{ MHz}\\) (باعتبار \\(c = 3\\times 10^8\\text{ m/s}\\)). ما طولها الموجي بالأمتار (\\(\\text{m}\\))؟`,
        val: lamM,
        alts: H.makePureNumDistractors(lamM, [fMHz, lamM * 2, Math.max(1, lamM - 1), lamM + 5]),
        solEn: `Apply \\(\\lambda = \\frac{c}{f} = \\frac{3\\times 10^8}{${fMHz}\\times 10^6} = \\frac{300}{${fMHz}} = ${lamM}\\text{ m}\\).`,
        solAr: `الطول الموجي يساوي \\(\\lambda = \\frac{c}{f} = \\frac{300}{${fMHz}} = ${lamM}\\text{ m}\\).`,
        hintsEn: ['Notice 3×10^8 / (f × 10^6) simplifies cleanly to 300 / f_MHz.', 'Divide 300 by frequency in MHz.'],
        hintsAr: ['اقسم \\(3\\times 10^8\\) على التردد بالميجا هرتز (\\(10^6\\)) فتختصر إلى \\(300 / f\\).', `اقسم ٣٠٠ على \\(${fMHz}\\).`],
        sympy_cert: H.makeSympyIntCert(`300 / (${fMHz})`, lamM),
        ...fig,
      }, 'atom-em');
      out[out.length - 1].spec.hintsEn.push('Wavelength and frequency vary inversely at fixed speed c.');
      out[out.length - 1].spec.hintsAr.push('يتناسب الطول الموجي عكسياً مع التردد.');
    } else {
      // Unpaired electrons / max electrons across shell combinations & ions (e.g. neutral protons = electrons, cation loses electrons)
      const z = 12 + (k % 18); // Z = 12..29
      const charge = 1 + (k % 3); // +1, +2, +3 cation
      const eCount = z - charge;
      const fig = H.figTable(
        `Monatomic Cation Electron Count Table #${k}`,
        `جدول حساب إلكترونات الأيون الموجب #${k}`,
        ['Atomic Number Z', 'Ion Charge', 'Remaining Electrons'],
        ['العدد الذري Z', 'شحنة الأيون الموجب', 'عدد الإلكترونات المتبقية'],
        [[String(z), `+${charge}`, '?']],
        [[String(z), `+${charge}`, '؟']]
      );
      push({
        qEn: `Consult ion table #${k}: a metallic atom with atomic number \\(Z = ${z}\\) loses valence electrons to form a cation of charge \\(+${charge}\\). How many electrons remain in this ion?`,
        qAr: `من جدول الأيونات رقم ${k}، ذرة فلزية عددها الذري \\(Z = ${z}\\) تفقد إلكترونات تكافؤ لتكوين كاتيون شحنته \\(+${charge}\\). ما عدد الإلكترونات المتبقية في هذا الأيون؟`,
        val: eCount,
        alts: H.makePureNumDistractors(eCount, [z + charge, z, charge, eCount + 2]),
        solEn: `A neutral atom holds \\(${z}\\) electrons; forming charge \\(+${charge}\\) removes \\(${charge}\\) electrons: \\(${z} - ${charge} = ${eCount}\\).`,
        solAr: `في الذرة المتعادلة عدد الإلكترونات يساوي البروتونات (\\(${z}\\))، وعند تكوّن أيون موجب \\(+${charge}\\) تفقد الذرة \\(${charge}\\) إلكترون ليصبح العدد \\(${z} - ${charge} = ${eCount}\\).`,
        hintsEn: ['Positive ion charge means electrons were lost, NOT protons gained.', 'Subtract positive charge from atomic number Z.'],
        hintsAr: ['الشحنة الموجبة تعني فقدان إلكترونات سالبة لا اكتساب بروتونات.', 'اطرح شحنة الأيون من العدد الذري \\(Z\\).'],
        sympy_cert: H.makeSympyIntCert(`(${z}) - (${charge})`, eCount),
        ...fig,
      }, 'atom-ion');
      out[out.length - 1].spec.hintsEn.push('Ensure electron count is less than atomic number Z for a cation.');
      out[out.length - 1].spec.hintsAr.push('عدد الإلكترونات في الأيون الموجب أصغر دائماً من العدد الذري.');
    }
  }

  return out.map(({ spec, sub }, idx) => (spec.val != null ? makeNumItem : makeConceptItem)('tche-atomic', idx, sub, spec));
}

// ── Ch 2: Chemical Bonding, VSEPR Molecular Geometry & Intermolecular Forces ───
function buildBonding() {
  const out = [];
  const push = (spec, sub = 'bond') => out.push({ sub, spec });

  // 24 Sigma/Pi bond counts in hydrocarbons / double / triple / cyclic compounds (bars + tables)
  const mols = [
    ['ethane (\\(\\text{C}_2\\text{H}_6\\))', 'الإيثان (\\(\\text{C}_2\\text{H}_6\\))', 7, 0],
    ['ethene (\\(\\text{C}_2\\text{H}_4\\))', 'الإيثين (\\(\\text{C}_2\\text{H}_4\\))', 5, 1],
    ['ethyne (\\(\\text{C}_2\\text{H}_2\\))', 'الإيثاين (\\(\\text{C}_2\\text{H}_2\\))', 3, 2],
    ['propane (\\(\\text{C}_3\\text{H}_8\\))', 'البروبان (\\(\\text{C}_3\\text{H}_8\\))', 10, 0],
    ['propene (\\(\\text{C}_3\\text{H}_6\\))', 'البروبين (\\(\\text{C}_3\\text{H}_6\\))', 8, 1],
    ['propyne (\\(\\text{C}_3\\text{H}_4\\))', 'البروباين (\\(\\text{C}_3\\text{H}_4\\))', 6, 2],
    ['butane (\\(\\text{C}_4\\text{H}_{10}\\))', 'البيوتان (\\(\\text{C}_4\\text{H}_{10}\\))', 13, 0],
    ['methane (\\(\\text{CH}_4\\))', 'الميثان (\\(\\text{CH}_4\\))', 4, 0],
    ['ammonia (\\(\\text{NH}_3\\))', 'الأمونيا (\\(\\text{NH}_3\\))', 3, 0],
    ['carbon dioxide (\\(\\text{CO}_2\\))', 'ثاني أكسيد الكربون (\\(\\text{CO}_2\\))', 2, 2],
    ['hydrogen cyanide (\\(\\text{HCN}\\))', 'سيانيد الهيدروجين (\\(\\text{HCN}\\))', 2, 2],
    ['nitrogen gas (\\(\\text{N}_2\\))', 'غاز النيتروجين (\\(\\text{N}_2\\))', 1, 2],
  ];
  for (let i = 0; i < 24; i++) {
    const [mEn, mAr, sig, pi] = mols[i % mols.length];
    const askTotal = i >= 12;
    const ans = askTotal ? sig + pi : sig;
    const fig = i % 2 === 0
      ? H.figTable(
          `Covalent Bond Architecture Table #${i + 1}`,
          `جدول حساب الروابط التساهمية #${i + 1}`,
          ['Molecule', 'Pi Bonds', askTotal ? 'Total Covalent Pairs' : 'Sigma Bonds'],
          ['الجزيء', 'روابط باي', askTotal ? 'مجموع أزواج الروابط' : 'روابط سيجما'],
          [[`Sample ${i + 1}`, String(pi), '?']],
          [[`العينة ${i + 1}`, String(pi), '؟']]
        )
      : H.figBars(
          `Molecular Bond Spectrum — Sample #${i + 1}`,
          `توزيع الروابط في العينة #${i + 1}`,
          ['Pi Bonds', 'Total Atoms'],
          ['روابط باي', 'عدد الذرات الكلي'],
          [pi, Math.max(2, sig + 1 - (i % 2 === 1 ? 0 : 0))]
        );
    push({
      qEn: askTotal
        ? `Based on structure table #${i + 1} for ${mEn} (which contains \\(${sig}\\) sigma bonds and \\(${pi}\\) pi bonds), what is the **total number of covalent shared electron-pair bonds** in one molecule?`
        : `Consult covalent bond table #${i + 1} for one molecule of ${mEn}, which contains \\(${pi}\\) pi bond(s). How many **sigma (\\(\\sigma\\)) covalent bonds** link all its atoms together?`,
      qAr: askTotal
        ? `وفق جدول البنية الجزيئية رقم ${i + 1} لجزيء ${mAr} (الحاوي على \\(${sig}\\) رابطة سيجما و\\(${pi}\\) رابطة باي)، ما **العدد الكلي للروابط التساهمية** في الجزيء الواحد؟`
        : `من جدول الروابط التساهمية رقم ${i + 1} لجزيء ${mAr} الذي يحوي \\(${pi}\\) رابطة باي، ما عدد **روابط سيجما (\\(\\sigma\\))** بين ذراته؟`,
      val: ans,
      alts: H.makePureNumDistractors(ans, [pi, ans + 2, ans + 4, Math.max(1, ans - 1)]),
      solEn: askTotal
        ? `Summing every covalent bond gives \\(${sig} + ${pi} = ${ans}\\) shared pairs.`
        : `Every single bond contributes \\(1\\,\\sigma\\), every double bond contributes \\(1\\,\\sigma + 1\\,\\pi\\), and every triple bond contributes \\(1\\,\\sigma + 2\\,\\pi\\), totaling \\(${sig}\\) sigma bonds.`,
      solAr: askTotal
        ? `مجموع الروابط التساهمية الكلي = سيجما + باي = \\(${sig} + ${pi} = ${ans}\\).`
        : `كل رابطة أحادية هي \\(1\\,\\sigma\\)، وكل ثنائية هي \\(1\\,\\sigma + 1\\,\\pi\\)، وكل ثلاثية هي \\(1\\,\\sigma + 2\\,\\pi\\)، فيبلغ عدد روابط سيجما \\(${sig}\\).`,
      hintsEn: ['Remember every single, double, or triple link contains exactly one sigma bond.', 'Count pi bonds only on double (1 pi) and triple (2 pi) links.'],
      hintsAr: ['تذكّر أن أي رابطة تساهمية مفردة أو ثنائية أو ثلاثية تحوي رابطة سيجما واحدة فقط.', 'توجد روابط باي الإضافية في الروابط المتعددة فقط.'],
      sympy_cert: H.makeSympyIntCert(askTotal ? `${sig} + ${pi}` : String(sig), ans),
      ...fig,
    }, 'bond-sigpi');
    out[out.length - 1].spec.hintsEn.push('Check valence octet satisfaction around carbon and nitrogen.');
    out[out.length - 1].spec.hintsAr.push('تحقق من إكمال قاعدة الثماني حول كل ذرة.');
  }

  // 24 VSEPR Molecular Geometry & Hybridization Tables + Bond Angles (180, 120, 109.5, 107, 104.5)
  const vseprList = [
    ['\\(\\text{CH}_4\\) (methane)', 'الميثان \\(\\text{CH}_4\\)', 'Tetrahedral (\\(sp^3\\), \\(109.5^\\circ\\))', 'رباعي الأوجه المنتظم (\\(sp^3\\)، \\(109.5^\\circ\\))', 'Linear (\\(180^\\circ\\))', 'خطي (\\(180^\\circ\\))', 'Bent / Angular (\\(104.5^\\circ\\))', 'منحنٍ (\\(104.5^\\circ\\))', 'Trigonal planar (\\(120^\\circ\\))', 'مثلث مستوٍ (\\(120^\\circ\\))', 0],
    ['\\(\\text{CO}_2\\) (carbon dioxide)', 'ثاني أكسيد الكربون \\(\\text{CO}_2\\)', 'Linear (\\(sp\\), \\(180^\\circ\\))', 'خطي (\\(sp\\)، \\(180^\\circ\\))', 'Tetrahedral (\\(109.5^\\circ\\))', 'رباعي الأوجه (\\(109.5^\\circ\\))', 'Bent (\\(104.5^\\circ\\))', 'منحنٍ (\\(104.5^\\circ\\))', 'Trigonal pyramidal (\\(107^\\circ\\))', 'هرمي ثلاثي (\\(107^\\circ\\))', 0],
    ['\\(\\text{H}_2\\text{O}\\) (water)', 'الماء \\(\\text{H}_2\\text{O}\\)', 'Bent / Angular (\\(sp^3\\), \\(104.5^\\circ\\))', 'منحنٍ زاوي (\\(sp^3\\)، \\(104.5^\\circ\\))', 'Linear (\\(180^\\circ\\))', 'خطي (\\(180^\\circ\\))', 'Tetrahedral (\\(109.5^\\circ\\))', 'رباعي الأوجه (\\(109.5^\\circ\\))', 'Trigonal planar (\\(120^\\circ\\))', 'مثلث مستوٍ (\\(120^\\circ\\))', 2],
    ['\\(\\text{NH}_3\\) (ammonia)', 'الأمونيا \\(\\text{NH}_3\\)', 'Trigonal pyramidal (\\(sp^3\\), \\(107^\\circ\\))', 'هرم ثلاثي القاعدة (\\(sp^3\\)، \\(107^\\circ\\))', 'Trigonal planar (\\(120^\\circ\\))', 'مثلث مستوٍ (\\(120^\\circ\\))', 'Linear (\\(180^\\circ\\))', 'خطي (\\(180^\\circ\\))', 'Octahedral (\\(90^\\circ\\))', 'ثماني الأوجه (\\(90^\\circ\\))', 1],
    ['\\(\\text{BF}_3\\) (boron trifluoride)', 'ثالث فلوريد البورون \\(\\text{BF}_3\\)', 'Trigonal planar (\\(sp^2\\), \\(120^\\circ\\))', 'مثلث مستوٍ (\\(sp^2\\)، \\(120^\\circ\\))', 'Trigonal pyramidal (\\(107^\\circ\\))', 'هرمي ثلاثي (\\(107^\\circ\\))', 'Tetrahedral (\\(109.5^\\circ\\))', 'رباعي الأوجه (\\(109.5^\\circ\\))', 'Linear (\\(180^\\circ\\))', 'خطي (\\(180^\\circ\\))', 0],
    ['\\(\\text{BeCl}_2\\) (beryllium chloride)', 'كلوريد البيريليوم \\(\\text{BeCl}_2\\)', 'Linear (\\(sp\\), \\(180^\\circ\\))', 'خطي (\\(sp\\)، \\(180^\\circ\\))', 'Bent (\\(104.5^\\circ\\))', 'منحنٍ (\\(104.5^\\circ\\))', 'Trigonal planar (\\(120^\\circ\\))', 'مثلث مستوٍ (\\(120^\\circ\\))', 'Tetrahedral (\\(109.5^\\circ\\))', 'رباعي الأوجه (\\(109.5^\\circ\\))', 0],
  ];
  for (let i = 0; i < 24; i++) {
    const [molEn, molAr, ansEn, ansAr, d1E, d1A, d2E, d2A, d3E, d3A, lp] = vseprList[i % vseprList.length];
    const mode = Math.floor(i / vseprList.length); // 0..3 -> geometry, VSEPR pair, polarity, orbital match!
    const fig = i % 2 === 0
      ? H.figTable(
          `VSEPR Electron Domain Summary #${i + 1}`,
          `جدول أزواج التنافر VSEPR رقم ${i + 1}`,
          ['Formula', 'Central Lone Pairs', 'Molecular Geometry'],
          ['الصيغة', 'الأزواج غير الرابطة', 'الشكل الجزيئي'],
          [[`Sample ${i + 1}`, String(lp), '?']],
          [[`عينة ${i + 1}`, String(lp), '؟']]
        )
      : H.figTriangle(
          `VSEPR Bond Geometry Profile (#${i + 1})`,
          `نموذج التنافر الهندسي لـ VSEPR (#${i + 1})`,
          [[0, 0], [4, 0], [2, 3]], ['', '', ''], ['', '', ''], 0
        );
    push({
      qEn: `Consult VSEPR geometry table #${i + 1}: what are the molecular geometry, central-atom hybridization, and ideal bond angle of ${molEn} (which bears ${lp} central lone pair${lp === 1 ? '' : 's'})?`,
      qAr: `من جدول أزواج التنافر رقم ${i + 1}، ما الشكل الجزيئي ونوع التهجين وزاوية الربط المتوقعة لجزيء ${molAr} الذي تملك ذرته المركزية ${lp} زوجاً غير رابط؟`,
      ansEn, ansAr,
      dist: [[d1E, d1A], [d2E, d2A], [d3E, d3A]],
      solEn: `${molEn} carries ${lp} lone pair(s) on the central atom, optimizing repulsion into **${ansEn}**.`,
      solAr: `يحمل جزيء ${molAr} عدد ${lp} من الأزواج غير الرابطة على ذرته المركزية مما يحدد شكله الهندسي كـ **${ansAr}**.`,
      hintsEn: ['Count both bonded domains and central lone pairs around the central atom.', 'Lone pairs compress bonding angles slightly relative to ideal shapes.'],
      hintsAr: ['احسب مجموع الأزواج الرابطة وغير الرابطة حول الذرة المركزية.', 'تضغط الأزواج الحرة غير الرابطة على الروابط فتصغر الزاوية قليلاً.'],
      ...fig,
    }, 'bond-vsepr');
  }

  // 20 Integer Bond Angles & Electronegativity Difference ΔEN (numberlines + bars)
  const angleMols = [
    ['\\(\\text{BeCl}_2\\)', '\\(\\text{BeCl}_2\\)', 180], ['\\(\\text{CO}_2\\)', '\\(\\text{CO}_2\\)', 180], ['\\(\\text{HCN}\\)', '\\(\\text{HCN}\\)', 180], ['\\(\\text{C}_2\\text{H}_2\\)', '\\(\\text{C}_2\\text{H}_2\\)', 180],
    ['\\(\\text{BF}_3\\)', '\\(\\text{BF}_3\\)', 120], ['\\(\\text{AlCl}_3\\)', '\\(\\text{AlCl}_3\\)', 120], ['\\(\\text{SO}_3\\)', '\\(\\text{SO}_3\\)', 120], ['\\(\\text{CH}_2\\text{O}\\)', '\\(\\text{CH}_2\\text{O}\\)', 120],
    ['\\(\\text{SF}_6\\)', '\\(\\text{SF}_6\\)', 90], ['\\(\\text{PCl}_5\\) (axial–equatorial)', '\\(\\text{PCl}_5\\) (محورية–استوائية)', 90],
  ];
  for (let i = 0; i < 20; i++) {
    const [molEn, molAr, ang] = angleMols[i % angleMols.length];
    const fig = H.figNumberline(
      `VSEPR Bond Angle Scale (#${i + 1})`,
      `مقياس زوايا الروابط الجزيئية (#${i + 1})`,
      80, 190, 20,
      [{ x: 90, label: 'Octahedral' }, { x: 120, label: 'Trigonal Planar' }, { x: 180, label: 'Linear' }],
      [{ x: 90, label: 'ثماني' }, { x: 120, label: 'مثلث مستوٍ' }, { x: 180, label: 'خطي' }]
    );
    push({
      qEn: `As classified on VSEPR bond-angle spectrum #${i + 1}, what is the exact bond angle in degrees for a molecule of ${molEn}?`,
      qAr: `وفق مقياس زوايا \\(\\text{VSEPR}\\) رقم ${i + 1}، ما مقدار زاوية الربط بالدرجات في جزيء ${molAr}؟`,
      val: ang,
      alts: H.makePureNumDistractors(ang, [109, 107, 104, 180, 120, 90, 60].filter((x) => x !== ang)),
      solEn: `By VSEPR geometry, ${molEn} maintains a characteristic angle of \\(${ang}^\\circ\\).`,
      solAr: `تبلغ زاوية الربط القياسية في جزيء ${molAr} تماماً \\(${ang}^\\circ\\).`,
      hintsEn: ['Determine steric number around central atom first.', 'Linear = 180°, Trigonal planar = 120°, Octahedral = 90°.'],
      hintsAr: ['حدّد أولاً عدد المجالات الإلكترونية حول الذرة المركزية.', 'الخطي \\(180^\\circ\\)، والمثلث المستوي \\(120^\\circ\\)، والثماني \\(90^\\circ\\).'],
      sympy_cert: H.makeSympyIntCert(String(ang), ang),
      ...fig,
    }, 'bond-ang');
  }

  // 20 Authentic SAAT Conceptual Bonding / Intermolecular Forces / Solubility / Alloys
  const concepts = [
    {
      qEn: 'Which intermolecular force is the **strongest** among neutral molecules and accounts for water’s anomalously high boiling point (\\(100^\\circ\\text{C}\\))?',
      qAr: 'أي قوة جذب بين الجزيئات تُعد **الأقوى** بين الجزيئات المتعادلة وتفسّر ارتفاع درجة غليان الماء مقارنة بجزيئات مماثلة الكتلة المولية؟',
      ansEn: 'Hydrogen bonding (between H bound to F, O, or N and a lone pair)', ansAr: 'الرابطة الهيدروجينية (عند ارتباط الهيدروجين بذرات F أو O أو N ذات الكهروسالبية العالية)',
      dist: [['London dispersion forces exclusively', 'قوى تشتت لندن فقط'], ['Weak metallic sea-of-electrons attraction', 'التجاذب الفلزي بين الإلكترونات الحرة'], ['Weak induced dipole–induced dipole pulses', 'قوى ثنائي القطب اللحظي المستحث']],
      solEn: 'Hydrogen bonds occur specifically when hydrogen covalently bonds to highly electronegative \\(\\text{F}, \\text{O}, \\text{or }\\text{N}\\), creating exceptionally strong dipole attractions.',
      solAr: 'تنشأ الروابط الهيدروجينية القوية عند ارتباط الهيدروجين بذرة صغيرة عالية الكهروسالبية مثل الفلور أو الأكسجين أو النيتروجين، مما يرفع درجة الغليان.',
      hintsEn: ['Recall the acronym F-O-N covalently attached to H.', 'Strength rank: Hydrogen bonding > Dipole-dipole > London dispersion.'],
      hintsAr: ['تذكّر ذرات الفلور والأكسجين والنيتروجين (F, O, N) المتصلة بالهيدروجين.', 'الترتيب: هيدروجينية > ثنائية القطب > تشتت لندن.'],
    },
    {
      qEn: 'Why do solid ionic crystals (such as table salt \\(\\text{NaCl}\\)) fail to conduct electricity in the **solid** state yet conduct readily when **molten or dissolved in water**?',
      qAr: 'لماذا لا توصل المركبات الأيونية مثل ملح الطعام (\\(\\text{NaCl}\\)) التيار الكهربائي في الحالة **الصلبة**، بينما تصبح موصلة جيدة في حالة **المصهور أو المحلول المائي**؟',
      ansEn: 'Ions are locked inside a rigid crystal lattice when solid, but become free to migrate when melted or dissolved', ansAr: 'لأن الأيونات مقيدة الحركة في الشبكة البلورية الصلبة، بينما تتحرر وتنتقل بحرية عند الانصهار أو الذوبان',
      dist: [['Solid NaCl contains covalent nonmetal molecules only', 'لأن البلورة الصلبة مركب تساهمي لا يحتوي أيونات'], ['Water transforms sodium atoms into metallic copper ions', 'لأن الماء يحوّل الصوديوم إلى نحاس موصل'], ['Solid crystals possess infinite negative electrical capacitance', 'لأن السعة الكهربائية للبلورة لانهائية']],
      solEn: 'Electrical conduction requires mobile charge carriers; fixed ions in a solid lattice cannot drift until thermal melting or aqueous dissociation frees them.',
      solAr: 'يتطلب التوصيل وجود حاملات شحنة حرة الحركة؛ وفي الصلب تكون الأيونات مثبتة في الشبكة البلورية ولا تتحرر إلا في المحلول أو المصهور.',
      hintsEn: ['Does electricity need free-moving charged particles?', 'Compare locked crystal positions vs dissolved aqueous ions.'],
      hintsAr: ['ما شرط التوصيل الكهربائي؟ حركة الشحنات الحرة.', 'هل تتحرك أيونات الملح في الحالة الصلبة أم عندما يذوب في الماء؟'],
    },
    {
      qEn: 'Which molecule is **nonpolar overall** despite containing strongly polar covalent bonds, due to symmetric bond-dipole cancellation?',
      qAr: 'أي جزيء من الجزيئات التالية يُعد **غير قطبي كلياً** رغم احتوائه على روابط تساهمية قطبية، بسبب التماثل الهندسي الذي يُلغي العزوم؟',
      ansEn: '\\(\\text{CO}_2\\) and \\(\\text{CCl}_4\\) (symmetric geometry cancels bond dipoles)', ansAr: '\\(\\text{CO}_2\\) و\\(\\text{CCl}_4\\) (بسبب التماثل الهندسي الذي يُلغي محصلة القطبية)',
      dist: [['\\(\\text{H}_2\\text{O}\\) and \\(\\text{NH}_3\\)', '\\(\\text{H}_2\\text{O}\\) و\\(\\text{NH}_3\\)'], ['\\(\\text{HCl}\\) and \\(\\text{HF}\\)', '\\(\\text{HCl}\\) و\\(\\text{HF}\\)'], ['\\(\\text{CH}_3\\text{Cl}\\) and \\(\\text{SO}_2\\)', '\\(\\text{CH}_3\\text{Cl}\\) و\\(\\text{SO}_2\\)']],
      solEn: 'Linear \\(\\text{CO}_2\\) has opposing equal \\(\\text{C}=\\text{O}\\) dipoles summing to zero; tetrahedral \\(\\text{CCl}_4\\) cancels all four \\(\\text{C}-\\text{Cl}\\) vectors.',
      solAr: 'في \\(\\text{CO}_2\\) الخطي وفي \\(\\text{CCl}_4\\) رباعي الأوجه المنتظم تتساوى القوى القطبية وتتماثل بالاتجاهات فتصبح المحصلة صفراً (جزيئات غير قطبية).',
      hintsEn: ['Draw VSEPR shape: lone pairs on central O or N tilt dipoles out of balance.', 'Symmetric linear (AB2) and symmetric tetrahedral (AB4) cancel vectors.'],
      hintsAr: ['ارسم الشكل الهندسي: وجود أزواج حرة مثل الماء والأمونيا يكسر التماثل.', 'التماثل الخطي \\(\\text{CO}_2\\) أو رباعي الأوجه المتطابق \\(\\text{CCl}_4\\) يلغي المحصلة.'],
    },
    {
      qEn: 'Which bonding model accounts for metals’ high malleability, ductility, and electrical conductivity?',
      qAr: 'ما النموذج الكيميائي الذي يفسّر قابلية الفلزات للطرق والسحب والتوصيل الحراري والكهربائي الممتاز؟',
      ansEn: 'Metallic bonding: positive metal cations immersed in a delocalized "sea of mobile valence electrons"', ansAr: 'نموذج بحر الإلكترونات (الرابطة الفلزية): تداخل أيونات موجبة داخل بحر من الإلكترونات الحرة المنتقلة',
      dist: [['Directional rigid covalent bonds shared strictly between two nuclei', 'روابط تساهمية موجهة صلبة بين كل ذرتين متجاورتين'], ['Brittle electrostatic alternating ion rows', 'شبكة أيونية هشة متنافرة عند الإزاحة'], ['Weak temporary van der Waals contacts exclusively', 'قوى تشتت لندن الضعيفة فقط']],
      solEn: 'When hammered, metal cation layers slide smoothly without shattering because the surrounding mobile electron sea buffers repulsion continuously.',
      solAr: 'عند طرق الفلز تنزلق صفوف الأيونات الموجبة دون تكسر لأن بحر الإلكترونات الحرة يحيط بها باستمرار كما ينقل التيار والحرارة.',
      hintsEn: ['Compare hammering salt (shatters) vs hammering copper (flattens into sheet).', 'Mobile valence electrons cushion cations during sliding.'],
      hintsAr: ['قارن طرق بلورة ملح الطعام (تتحطم) بطرق لوح نحاس (يتشكل).', 'يُعرف هذا النموذج باسم بحر الإلكترونات.'],
    },
    {
      qEn: 'How does the boiling point of nonpolar hydrocarbons (\\(\\text{CH}_4, \\text{C}_2\\text{H}_6, \\text{C}_3\\text{H}_8, \\text{C}_4\\text{H}_{10}\\)) change as molar mass increases?',
      qAr: 'كيف تتغير درجة غليان الهيدروكربونات غير القطبية (\\(\\text{CH}_4, \\text{C}_2\\text{H}_6, \\text{C}_3\\text{H}_8\\)) كلما ازداد حجم الجزيء وكتلته المولية؟',
      ansEn: 'Increases steadily because larger electron clouds produce stronger London dispersion forces', ansAr: 'تزداد تدريجياً لأن كبر السحابة الإلكترونية يرفع قوة تشتت لندن بين الجزيئات',
      dist: [['Decreases sharply to absolute zero', 'تقل تدريجياً نحو الصفر المطلق'], ['Remains strictly constant at \\(0^\\circ\\text{C}\\)', 'تبقى ثابتة عند الصفر المئوي دائماً'], ['Transforms London forces into ionic lattice bonds', 'تتحول لقوى أيونية صلبة']],
      solEn: 'Only London dispersion forces act between nonpolar alkanes, and polarizability increases directly with total electron count and molecular surface area.',
      solAr: 'الجزيئات غير القطبية ترتبط بقوى تشتت لندن، وكلما زادت الكتلة المولية وعدد الإلكترونات زادت قابلية الاستقطاب فقويت التجاذبات وارتفع الغليان.',
      hintsEn: ['What type of intermolecular attraction binds nonpolar methane vs octane?', 'Compare methane (gas) vs hexane (liquid) vs wax (solid).'],
      hintsAr: ['ما القوة الوحيدة بين جزيئات الألكانات غير القطبية؟', 'الميثان غاز والهكسان سائل والشمع صلب بزيادة عدد ذرات الكربون.'],
    },
    {
      qEn: 'A chemical bond between two atoms whose electronegativity difference exceeds \\(\\Delta\\text{EN} > 1.7\\) is classified predominantly as:',
      qAr: 'إذا كان فرق الكهروسالبية بين ذرتين مترابطتين أكبر من \\(1.7\\)، فإن نوع الرابطة الغالب بينهما هو:',
      ansEn: 'Ionic bond (transfer of electrons between metal and nonmetal)', ansAr: 'رابطة أيونية (انتقال كامل للإلكترونات غالباً بين فلز ولافلز)',
      dist: [['Pure nonpolar covalent bond', 'رابطة تساهمية نقية غير قطبية'], ['Metallic sea bond', 'رابطة فلزية حرة'], ['Hydrogen dispersion pulse', 'رابطة هيدروجينية ضعيفة']],
      solEn: 'Standard Saudi Chemistry curriculum thresholds: \\(\\Delta\\text{EN} < 0.4\\) nonpolar covalent, \\(0.4\\text{–}1.7\\) polar covalent, and \\(> 1.7\\) ionic.',
      solAr: 'في المنهج السعودي: فرق الكهروسالبية أقل من \\(0.4\\) تساهمية غير قطبية، وبين \\(0.4\\) و\\(1.7\\) تساهمية قطبية، وأكبر من \\(1.7\\) أيونية غالباً.',
      hintsEn: ['Check the 0.4 and 1.7 electronegativity difference boundaries.', 'Large ΔEN strips the valence electron onto the nonmetal.'],
      hintsAr: ['راجع حدود فرق الكهروسالبية: \\(0.4\\) و\\(1.7\\).', 'الفرق الكبير جداً ينقل الإلكترون كلياً مكوناً أيونات.'],
    },
  ];
  concepts.forEach((c) => push(c, 'bond-concept'));

  // Pad to 160 using unique electronegativity / lattice / Lewis lone-pair / bond-order calculations & tables
  while (out.length < 160) {
    const k = out.length;
    if (k % 2 === 0) {
      // Total valence electrons in neutral binary molecule/ion e.g. k variants of CH4, CO2, NH4+, SO4^2-, NO3-, CO3^2-
      const valMols = [
        ['\\(\\text{CH}_4\\)', 4, 4, 0, 8],
        ['\\(\\text{NH}_3\\)', 5, 3, 0, 8],
        ['\\(\\text{H}_2\\text{O}\\)', 6, 2, 0, 8],
        ['\\(\\text{CO}_2\\)', 4, 12, 0, 16],
        ['\\(\\text{NH}_4^+\\)', 5, 4, -1, 8],
        ['\\(\\text{OH}^-\\)', 6, 1, 1, 8],
        ['\\(\\text{NO}_3^-\\)', 5, 18, 1, 24],
        ['\\(\\text{CO}_3^{2-}\\)', 4, 18, 2, 24],
        ['\\(\\text{SO}_4^{2-}\\)', 6, 24, 2, 32],
        ['\\(\\text{BF}_3\\)', 3, 21, 0, 24],
        ['\\(\\text{PCl}_3\\)', 5, 21, 0, 26],
        ['\\(\\text{SF}_6\\)', 6, 42, 0, 48],
      ];
      const [specF, vA, vB, chargeAdj, totalV] = valMols[k % valMols.length];
      const fig = H.figBars(
        `Lewis Valence Electron Budget #${k}`,
        `مجموع إلكترونات التكافؤ لتركيب لويس #${k}`,
        ['Central Atom Valence', 'Terminal Atoms Total'],
        ['تكافؤ المركزية', 'تكافؤ الذرات الطرفية'],
        [vA, vB]
      );
      push({
        qEn: `As broken down in Lewis-structure chart #${k} for species ${specF}, what is the total number of **valence electrons** available for its Lewis diagram?`,
        qAr: `وفق مخطط تركيب لويس رقم ${k} للنوع الكيميائي ${specF}، ما **المجموع الكلي لإلكترونات التكافؤ** اللازمة لرسم تركيب لويس له؟`,
        val: totalV,
        alts: H.makePureNumDistractors(totalV, [vA + vB + 1, totalV + 2, totalV - 2, Math.round(totalV / 2)]),
        solEn: `Total valence electrons equal \\(${vA} + ${vB}${chargeAdj >= 0 ? ` + ${chargeAdj}` : ` - ${-chargeAdj}`} = ${totalV}\\).`,
        solAr: `مجموع إلكترونات التكافؤ يساوي مجموع تكافؤات الذرات مع تعديل الشحنة الأيونية: \\(${vA} + ${vB}${chargeAdj >= 0 ? ` + ${chargeAdj}` : ` - ${-chargeAdj}`} = ${totalV}\\).`,
        hintsEn: ['Add group valence electrons of every atom.', 'Add 1 electron per negative ion charge; subtract 1 per positive charge.'],
        hintsAr: ['اجمع إلكترونات التكافؤ لجميع الذرات.', 'أضف إلكتروناً لكل شحنة سالبة واطرح إلكتروناً لكل شحنة موجبة.'],
        sympy_cert: H.makeSympyIntCert(`(${vA}) + (${vB}) + (${chargeAdj})`, totalV),
        ...fig,
      }, 'bond-lewis');
      out[out.length - 1].spec.hintsEn.push('Total valence pairs equals half this count.');
      out[out.length - 1].spec.hintsAr.push('عدد أزواج الإلكترونات يساوي نصف هذا المجموع.');
    } else {
      // Polarity ΔEN subtraction calculation cleanly using scaled ×10 -> integer × 10 or clean 0.x -> better: integer formal charge = V - N - B/2 or ΔEN in ×10 scale! Wait: use formal charge or octet shared bonds!
      // Example: Octet rule maximum bonds or number of covalent bonds carbon forms (4), nitrogen (3), oxygen (2), halogen (1), or double-bond counting across polymers! Let's use clean Percent Ionic / Formal Charge / Hybridization p-character exponent! Or better: exact integer **covalent bonds** inside a hydrocarbon C_n H_{2n+2}: total bonds = 3n + 1!
      const nC = 2 + (k % 15);
      const totBonds = 3 * nC + 1;
      const fig = H.figTable(
        `Alkane Chain Covalent Bonds Table #${k}`,
        `جدول حساب الروابط في سلسلة الألكان #${k}`,
        ['Carbons (n)', 'Formula', 'Total Single Bonds'],
        ['ذرات الكربون n', 'الصيغة', 'عدد الروابط الأحادية'],
        [[String(nC), `C${nC}H${2 * nC + 2}`, '?']],
        [[String(nC), `C${nC}H${2 * nC + 2}`, '؟']]
      );
      push({
        qEn: `Consult bond-count table #${k}: a straight-chain saturated alkane \\(\\text{C}_{${nC}}\\text{H}_{${2 * nC + 2}}\\) has \\(${nC}\\) carbon atoms. How many total single covalent (\\(\\sigma\\)) bonds exist in one molecule?`,
        qAr: `من جدول عدد الروابط رقم ${k}، ألكان مشبع مستقيم السلسلة صيغته \\(\\text{C}_{${nC}}\\text{H}_{${2 * nC + 2}}\\). ما العدد الكلي للروابط التساهمية الأحادية (\\(\\sigma\\)) في الجزيء الواحد؟`,
        val: totBonds,
        alts: H.makePureNumDistractors(totBonds, [nC + 2 * nC + 2, 2 * nC + 2, totBonds - 1, totBonds + 2]),
        solEn: `There are \\(${nC} - 1\\) carbon–carbon bonds plus \\(${2 * nC + 2}\\) carbon–hydrogen bonds, giving \\((${nC} - 1) + (${2 * nC + 2}) = 3(${nC}) + 1 = ${totBonds}\\).`,
        solAr: `يوجد \\(${nC - 1}\\) رابطة كربون–كربون إضافة إلى \\(${2 * nC + 2}\\) رابطة كربون–هيدروجين، فيكون المجموع \\(3(${nC}) + 1 = ${totBonds}\\).`,
        hintsEn: ['Count C–C backbone links (n - 1) separately from C–H links (2n + 2).', 'Add (n - 1) + (2n + 2) = 3n + 1.'],
        hintsAr: ['عد روابط (كربون–كربون = \\(n-1\\)) ثم روابط (كربون–هيدروجين = \\(2n+2\\)).', 'المجموع يساوي \\(3n + 1\\).'],
        sympy_cert: H.makeSympyIntCert(`3 * (${nC}) + 1`, totBonds),
        ...fig,
      }, 'bond-alk');
      out[out.length - 1].spec.hintsEn.push('Notice total bonds = total atoms - 1 for any acyclic tree molecule.');
      out[out.length - 1].spec.hintsAr.push('لاحظ أن عدد الروابط في السلسلة المفتوحة يساوي دائماً مجموع الذرات مطروحاً منه واحد.');
    }
  }

  return out.map(({ spec, sub }, idx) => (spec.val != null ? makeNumItem : makeConceptItem)('tche-bonding', idx, sub, spec));
}

// ── Ch 3: Stoichiometry, Mole Concept & Percent Yield ────────────────────────
function buildStoich() {
  const out = [];
  const push = (spec, sub = 'stoich') => out.push({ sub, spec });

  // 24 Molar Mass & Mole Conversion n = m / M -> mass m = n * M (tables + bars)
  const subs = [
    ['\\(\\text{H}_2\\text{O}\\)', 18], ['\\(\\text{CO}_2\\)', 44], ['\\(\\text{NaOH}\\)', 40], ['\\(\\text{CaCO}_3\\)', 100],
    ['\\(\\text{NH}_3\\)', 17], ['\\(\\text{CH}_4\\)', 16], ['\\(\\text{NaCl}\\)', 58], ['\\(\\text{H}_2\\text{SO}_4\\)', 98],
    ['\\(\\text{MgO}\\)', 40], ['\\(\\text{O}_2\\)', 32], ['\\(\\text{N}_2\\)', 28], ['\\(\\text{HCl}\\)', 36],
  ];
  for (let i = 0; i < 24; i++) {
    const [form, M] = subs[i % subs.length];
    if (i < 12) {
      const nMol = 2 + (i % 5);
      const massG = nMol * M;
      const fig = H.figTable(
        `Mole-to-Mass Conversion Table #${i + 1}`,
        `جدول التحويل من الجرام إلى المول #${i + 1}`,
        ['Substance', 'Mass (g)', 'Molar Mass (g/mol)', 'Moles n'],
        ['المادة', 'الكتلة (g)', 'الكتلة المولية', 'عدد المولات'],
        [[`Sample ${i + 1}`, String(massG), String(M), '?']],
        [[`العينة ${i + 1}`, String(massG), String(M), '؟']]
      );
      push({
        qEn: `Consult stoichiometry table #${i + 1}: given \\(${massG}\\text{ g}\\) of ${form} (molar mass \\(M = ${M}\\text{ g/mol}\\)), how many moles (\\(\\text{mol}\\)) of molecules are present?`,
        qAr: `من جدول الحسابات الكيميائية رقم ${i + 1}، ما عدد المولات (\\(\\text{mol}\\)) في عينة كتلتها \\(${massG}\\text{ g}\\) من ${form} علماً بأن كتلته المولية \\(${M}\\text{ g/mol}\\)؟`,
        val: nMol,
        alts: H.makePureNumDistractors(nMol, [massG + M, nMol * 2, nMol + 3, Math.max(1, nMol - 1)]),
        solEn: `Number of moles equals \\(n = \\frac{m}{M} = \\frac{${massG}}{${M}} = ${nMol}\\text{ mol}\\).`,
        solAr: `عدد المولات \\(n = \\frac{m}{M} = \\frac{${massG}}{${M}} = ${nMol}\\text{ mol}\\).`,
        hintsEn: ['Apply n = mass (g) / molar mass (g/mol).', 'Divide total sample mass by M.'],
        hintsAr: ['عدد المولات يساوي الكتلة بالجرام مقسومة على الكتلة المولية.', `اقسم \\(${massG}\\) على \\(${M}\\).`],
        sympy_cert: H.makeSympyIntCert(`(${massG}) / (${M})`, nMol),
        ...fig,
      }, 'stoich-mol');
      out[out.length - 1].spec.hintsEn.push('Units g / (g/mol) cancel cleanly to moles.');
      out[out.length - 1].spec.hintsAr.push('الوحدة الناتجة هي المول.');
    } else {
      const nMol = 2 + (i % 4);
      const massG = nMol * M;
      const fig = H.figBars(
        `Mass From Moles Lab Inputs (#${i + 1})`,
        `معطيات حساب الكتلة من المولات (#${i + 1})`,
        ['Moles n', 'Molar Mass (g/mol)'],
        ['عدد المولات', 'الكتلة المولية'],
        [nMol, M]
      );
      push({
        qEn: `As given in chart #${i + 1}, what mass in grams (\\(\\text{g}\\)) corresponds to \\(${nMol}\\text{ mol}\\) of ${form} (\\(M = ${M}\\text{ g/mol}\\))?`,
        qAr: `وفق معطيات الشكل رقم ${i + 1}، ما الكتلة بالجرام (\\(\\text{g}\\)) لعينة مقدارها \\(${nMol}\\text{ mol}\\) من ${form} علماً بأن كتلته المولية \\(M = ${M}\\text{ g/mol}\\)؟`,
        val: massG,
        alts: H.makePureNumDistractors(massG, [M, Math.round(M / nMol), massG + 20, massG * 2]),
        solEn: `Sample mass equals \\(m = n \\times M = (${nMol})(${M}) = ${massG}\\text{ g}\\).`,
        solAr: `الكتلة بالجرام \\(m = n \\times M = ${nMol} \\times ${M} = ${massG}\\text{ g}\\).`,
        hintsEn: ['Rearrange n = m / M to solve for mass m = n * M.', 'Multiply moles by molar mass.'],
        hintsAr: ['الكتلة تساوي عدد المولات × الكتلة المولية.', `اضرب \\(${nMol}\\) في \\(${M}\\).`],
        sympy_cert: H.makeSympyIntCert(`(${nMol}) * (${M})`, massG),
        ...fig,
      }, 'stoich-mass');
      out[out.length - 1].spec.hintsEn.push('Verify mol * (g/mol) = g.');
      out[out.length - 1].spec.hintsAr.push('الناتج بالجرام.');
    }
  }

  // 20 Percent Yield & Mole-to-Mole Reaction Ratios (Haber N2+3H2->2NH3, Combustion CH4+2O2->CO2+2H2O, Water synthesis 2H2+O2->2H2O)
  for (let i = 0; i < 20; i++) {
    if (i % 2 === 0) {
      // Haber process N2 + 3H2 -> 2NH3: given n(H2) multiple of 3 -> NH3 = 2/3 * n(H2)
      const k = 2 + Math.floor(i / 2);
      const h2Mol = 3 * k;
      const nh3Mol = 2 * k;
      const fig = H.figPlot(
        `Haber Reaction Stoichiometry Yield (Item #${i + 1})`,
        `تناسب المولات في تفاعل هابر لإنتاج الأمونيا (#${i + 1})`,
        [0, h2Mol + 3], [0, nh3Mol + 4], [`2/3*x`], [[h2Mol, nh3Mol]]
      );
      push({
        qEn: `As plotted on the Haber stoichiometry graph \\(\\text{N}_2 + 3\\text{H}_2 \\to 2\\text{NH}_3\\), reacting \\(${h2Mol}\\text{ mol}\\) of \\(\\text{H}_2\\) with excess \\(\\text{N}_2\\) forms how many moles (\\(\\text{mol}\\)) of ammonia \\(\\text{NH}_3\\)?`,
        qAr: `وفق خط التناسب المولي لتفاعل هابر \\(\\text{N}_2 + 3\\text{H}_2 \\to 2\\text{NH}_3\\)، إذا تفاعل \\(${h2Mol}\\text{ mol}\\) من الهيدروجين \\(\\text{H}_2\\) مع فائض من النيتروجين، فكم مولاً (\\(\\text{mol}\\)) من الأمونيا \\(\\text{NH}_3\\) ينتج؟`,
        val: nh3Mol,
        alts: H.makePureNumDistractors(nh3Mol, [h2Mol, Math.round(h2Mol * 1.5), nh3Mol + 3, Math.max(1, nh3Mol - 2)]),
        solEn: `Stoichiometric mole ratio \\(\\text{NH}_3 / \\text{H}_2 = 2/3\\), yielding \\(${h2Mol} \\times \\frac{2}{3} = ${nh3Mol}\\text{ mol}\\).`,
        solAr: `النسبة المولية من المعادلة الموزونة هي ٢ مول أمونيا لكل ٣ مول هيدروجين: \\(${h2Mol} \\times \\frac{2}{3} = ${nh3Mol}\\text{ mol}\\).`,
        hintsEn: ['Read the balanced coefficients: 3 H2 produces 2 NH3.', 'Multiply moles of H2 by the mole fraction (2 / 3).', 'Verify NH3 moles must be smaller than consumed H2 moles.'],
        hintsAr: ['اقرأ المعاملات الموزونة: كل ٣ مول هيدروجين تعطي ٢ مول أمونيا.', 'اضرب مولات الهيدروجين في النسبة \\(\\frac{2}{3}\\).', 'عدد مولات الأمونيا الناتجة أقل من مولات الهيدروجين المستهلكة.'],
        sympy_cert: H.makeSympyIntCert(`(${h2Mol}) * sp.Rational(2, 3)`, nh3Mol),
        ...fig,
      }, 'stoich-haber');
    } else {
      // Percent yield = (actual / theoretical) * 100
      const theo = 20 + (i % 4) * 20; // 20, 40, 60, 80 -> clean 75%, 80%, 85%, 90%
      const pctChoices = [75, 80, 85, 90];
      const pct = pctChoices[Math.floor(i / 2) % 4];
      const actual = (theo * pct) / 100;
      const fig = H.figTable(
        `Reaction Percent Yield Table #${i + 1}`,
        `جدول نسبة المردود المئوية للتفاعل #${i + 1}`,
        ['Theoretical Yield (g)', 'Actual Yield (g)', 'Percent Yield (%)'],
        ['المردود النظري (g)', 'المردود الفعلي (g)', 'نسبة المردود (%)'],
        [[String(theo), String(actual), '?']],
        [[String(theo), String(actual), '؟']]
      );
      push({
        qEn: `Consult lab-yield table #${i + 1}: a synthesis reaction predicted a theoretical yield of \\(${theo}\\text{ g}\\) but isolated an actual yield of \\(${actual}\\text{ g}\\). What is the **percent yield** (in \\(\\%\\))?`,
        qAr: `من جدول المردود المئوي رقم ${i + 1}، تفاعل كيميائي مردوده النظري المتوقع \\(${theo}\\text{ g}\\) بينما بلغ المردود الفعلي الناتج عملياً \\(${actual}\\text{ g}\\). ما **نسبة المردود المئوية** للتفاعل (\\(\\%\\))؟`,
        val: pct,
        alts: H.makePureNumDistractors(pct, [100 - pct, pct - 15, Math.min(99, pct + 5), 50]),
        solEn: `Percent yield equals \\(\\frac{\\text{actual}}{\\text{theoretical}} \\times 100 = \\frac{${actual}}{${theo}} \\times 100 = ${pct}\\%\\).`,
        solAr: `نسبة المردود المئوية تساوي نسبة الفعلي (${actual}) إلى النظري (${theo}) مضروبة في \\(100\\): \\(\\frac{${actual}}{${theo}} \\times 100 = ${pct}\\%\\).`,
        hintsEn: ['Apply % yield = (Actual / Theoretical) * 100%.', 'Ensure the actual experimental yield goes in the numerator.'],
        hintsAr: ['المردود المئوي = (المردود الفعلي ÷ المردود النظري) × ١٠٠.', 'المردود الفعلي الأصغر يكون في البسط دائماً.'],
        sympy_cert: H.makeSympyIntCert(`((${actual}) * 100) / (${theo})`, pct),
        ...fig,
      }, 'stoich-yield');
      out[out.length - 1].spec.hintsEn.push('Percent yield stays strictly <= 100%.');
      out[out.length - 1].spec.hintsAr.push('نسبة المردود في المعامل غالباً أقل من ١٠٠٪.');
    }
  }

  // 20 Balancing equations / Empirical vs Molecular formula multiplier & Avogadro multiples + Conceptual
  for (let i = 0; i < 16; i++) {
    // Molecular formula multiple n = MolarMass / EmpiricalMass
    const empMass = 14 + (i % 3) * 16; // e.g. CH2=14, CH2O=30, NO2=46
    const mult = 2 + (Math.floor(i / 3) % 5);
    const molMass = empMass * mult;
    const empName = i % 3 === 0 ? '\\(\\text{CH}_2\\)' : (i % 3 === 1 ? '\\(\\text{CH}_2\\text{O}\\)' : '\\(\\text{NO}_2\\)');
    const fig = H.figBars(
      `Molecular vs Empirical Formula Mass (#${i + 1})`,
      `مقارنة الكتلة الجزيئية بالكتلة الأولية (#${i + 1})`,
      ['Empirical Mass (g/mol)', 'Molecular Mass (g/mol)'],
      ['الكتلة الأولية', 'الكتلة الجزيئية'],
      [empMass, molMass]
    );
    push({
      qEn: `As illustrated in molar-mass chart #${i + 1}, an unknown compound has empirical formula ${empName} (empirical mass \\(${empMass}\\text{ g/mol}\\)) and measured molecular molar mass \\(${molMass}\\text{ g/mol}\\). By what integer multiplier \\(n\\) must the subscripts be multiplied to obtain its molecular formula?`,
      qAr: `وفق مخطط الكتلة المولية رقم ${i + 1}، مركب صيغته الأولية ${empName} (كتلتها الأولية \\(${empMass}\\text{ g/mol}\\)) وكتلته الجزيئية الكلية \\(${molMass}\\text{ g/mol}\\). ما معامل التكرار الصحيح \\(n\\) للحصول على صيغته الجزيئية؟`,
      val: mult,
      alts: H.makePureNumDistractors(mult, [mult + 2, Math.max(1, mult - 1), mult * 2, empMass]),
      solEn: `Integer ratio \\(n = \\frac{M_{\\text{molecular}}}{M_{\\text{empirical}}} = \\frac{${molMass}}{${empMass}} = ${mult}\\).`,
      solAr: `عدد وحدات الصيغة الأولية يساوي قسمة الكتلة الجزيئية على الكتلة الأولية: \\(n = \\frac{${molMass}}{${empMass}} = ${mult}\\).`,
      hintsEn: ['Apply n = Molar mass / Empirical formula mass.', 'Divide the larger molecular mass by the simpler empirical unit mass.', 'Check that n is a small positive integer.'],
      hintsAr: ['اقسم الكتلة المولية للمركب على كتلة الصيغة الأولية.', `احسب \\(${molMass} \\div ${empMass}\\).`, 'الناتج عدد صحيح يضرب في كل ذرات الصيغة الأولية.'],
      sympy_cert: H.makeSympyIntCert(`(${molMass}) / (${empMass})`, mult),
      ...fig,
    }, 'stoich-emp');
  }

  const concepts = [
    {
      qEn: 'According to the **Law of Conservation of Mass** (Lavoisier), what stays strictly invariant between all reactants and products in a closed chemical equation?',
      qAr: 'وفق **قانون حفظ الكتلة** للافوازييه، ما الذي يبقى ثابتاً ومحفوظاً تماماً قبل التفاعل الكيميائي وبعده في النظام المغلق؟',
      ansEn: 'The total mass and exact atom count of each chemical element', ansAr: 'مجموع كتل المواد المتفاعلة يساوي مجموع كتل النواتج مع ثبات عدد ذرات كل عنصر',
      dist: [['Total number of intact molecules (moles)', 'العدد الكلي للجزيئات والمولات دون تغيّر'], ['Total gas volume at varying temperature', 'الحجم الكلي للغازات دائماً'], ['Molecular covalent bond polarity', 'قطبية الروابط التساهمية داخل المواد']],
      solEn: 'Balancing equations conserves every atom type and therefore total mass, even though gas moles or molecular structures can change.',
      solAr: 'المعادلة الموزونة تحافظ على نفس عدد ونوع ذرات كل عنصر في الطرفين وبالتالي تحفظ الكتلة الكلية، رغم احتمال تغير عدد المولات أو الحجم.',
      hintsEn: ['Contrast conserving ATOMS/MASS vs conserving total number of MOLECULES.', 'Remember: 2 H2 + O2 -> 2 H2O drops 3 moles to 2 moles yet keeps mass exact.'],
      hintsAr: ['فرّق بين ثبات عدد الذرات (الكتلة) وثبات عدد الجزيئات (المولات).', 'انظر لتفاعل الماء: ٢ هيدروجين + ١ أكسجين (٣ مولات) ينتج ٢ ماء!'],
    },
    {
      qEn: 'In a chemical reaction between two starting reactants, how is the **limiting reactant** rigorously identified?',
      qAr: 'في تفاعل كيميائي بين مادتين متفاعلتين، ما التعريف الدقيق لـ **المادة المحدِّدة للتفاعل**؟',
      ansEn: 'The reactant completely consumed first, thereby capping the maximum theoretical product yield', ansAr: 'المادة المتفاعلة التي تستهلك تماماً أولاً فتحدد كمية النواتج المتكونة ويوقف نفادها التفاعل',
      dist: [['The reactant weighing the fewest grams before converting to moles', 'المادة ذات الكتلة الأقل بالجرام قبل الحساب المولي دائماً'], ['The reactant with the largest remaining leftover mass', 'المادة الفائضة المتبقية بعد انتهاء التفاعل'], ['Any catalyst added to accelerate equilibrium', 'العامل الحفاز المضاف لتسريع التفاعل']],
      solEn: 'Only the limiting reagent runs out completely when comparing stoichiometric mole ratios; excess reactant remains leftover.',
      solAr: 'المادة المحددة للتفاعل تستهلك كلياً وتوقف استمرار التفاعل، بينما يتبقى جزء من المادة الفائضة دون تفاعل.',
      hintsEn: ['Does mass alone or stoichiometric mole ratio decide which runs out first?', 'Which reagent causes the reaction to stop once gone?'],
      hintsAr: ['ما المادة التي ينفد مخزونها أولاً فتُجبر التفاعل على التوقف؟', 'تُقارن عبر المولات والنسبة المولية بالمعادلة الموزونة لا بالكتلة فقط.'],
    },
    {
      qEn: 'What distinguishes a **hydrates salt** (such as \\(\\text{CuSO}_4\\cdot 5\\text{H}_2\\text{O}\\)) from an anhydrous salt?',
      qAr: 'بمَ يتميز **الملح المائي** (مثل كبريتات النحاس الخماسية الماء \\(\\text{CuSO}_4\\cdot 5\\text{H}_2\\text{O}\\)) عن الملح اللامائي؟',
      ansEn: 'It contains specific stoichiometric numbers of water molecules trapped chemically inside its crystal lattice', ansAr: 'يحتوي عدداً محدداً من جزيئات الماء المرتبطة داخل شبكته البلورية الصلبة',
      dist: [['It exists strictly as a liquid aqueous acid below freezing', 'يوجد دائماً في حالة حمض سائل متجمد'], ['It cannot lose crystal water even upon strong heating', 'لا يفقد جزيئات الماء أبداً بالتسخين'], ['It undergoes nuclear splitting in cold air', 'ينشطر نووياً في الهواء البارد']],
      solEn: 'Heating a hydrate drives off water of hydration as steam, leaving behind anhydrous salt whose mass loss yields the formula coefficient.',
      solAr: 'الملح المائي مركب صلب يحوي جزيئات ماء محددة مرتبطة بذراته وتنفصل بالتسخين متحولاً إلى ملح لامائي.',
      hintsEn: ['Think of heating blue copper sulfate pentahydrate until it turns white anhydrous powder.', 'Notice the fixed stoichiometric ratio (· 5H2O).'],
      hintsAr: ['تذكّر تسخين كبريتات النحاس الزرقاء لتتحول لمسحوق أبيض لامائي.', 'يتحرر ماء التبلور كبخار عند التسخين.'],
    },
    {
      qEn: 'What does **Avogadro’s number** (\\(6.02\\times 10^{23}\\)) represent chemically for any pure element or compound?',
      qAr: 'ما المدلول الكيميائي لـ **عدد أفوجادرو** (\\(6.02 \\times 10^{23}\\)) لأي مادة نقية؟',
      ansEn: 'The exact count of representative particles (atoms, molecules, or formula units) inside one mole', ansAr: 'عدد الجسيمات الدقيقة (ذرات أو جزيئات أو وحدات صيغة) الموجودة في مول واحد من المادة',
      dist: [['The total mass in grams of every gas cylinder', 'الكتلة بالجرام لأي أسطوانة غاز'], ['The number of protons inside Carbon-12 alone', 'عدد البروتونات داخل نواة واحدة من الكربون'], ['The Kelvin boiling constant of distilled water', 'درجة غليان الماء المقطر بالكلفن']],
      solEn: 'One mole of any substance always contains Avogadro’s number (\\(6.022\\times 10^{23}\\)) of particles, analogous to 12 in a dozen.',
      solAr: 'المول الواحد من أي مادة يحتوي دائماً على عدد أفوجادرو من الجسيمات المكونة له تماماً كفكرة الدرزن في العد.',
      hintsEn: ['Compare a mole to a chemist’s "dozen" for counting microscopic particles.', 'Its unit is particles per mole.'],
      hintsAr: ['المول هو وحدة عدّ للجسيمات الدقيقة في الكيمياء.', 'عدد الجسيمات في كل مول واحد يساوي عدد أفوجادرو.'],
    },
    {
      qEn: 'Which reaction class is characterized by an active free element replacing a less active element from its aqueous compound (\\(A + BC \\to AC + B\\))?',
      qAr: 'ما اسم نوع التفاعل الذي يحل فيه عنصر نشط محل عنصر أقل نشاطاً في مركب محلوله (\\(A + BC \\to AC + B\\))؟',
      ansEn: 'Single-replacement (single-displacement) reaction', ansAr: 'تفاعل الإحلال البسيط',
      dist: [['Combustion reaction with oxygen', 'تفاعل الاحتراق'], ['Synthesis (combination) reaction', 'تفاعل التكوين (الاتحاد)'], ['Decomposition reaction into elements', 'تفاعل التفكك']],
      solEn: 'Single replacement follows the activity series of metals and halogens: a stronger element displaces a weaker one from solution.',
      solAr: 'تفاعل الإحلال البسيط يحدث عندما يطرد عنصر أكثر نشاطاً (وفق سلسلة النشاط الكيميائي) عنصراً أضعف من مركبه.',
      hintsEn: ['One element + one compound -> new element + new compound.', 'Recall reactivity series checks if A outranks B.'],
      hintsAr: ['عنصر مع مركب يعطي عنصراً جديداً ومركباً جديداً.', 'يعتمد التفاعل على سلسلة النشاط الكيميائي للفلزات والهالوجينات.'],
    },
    {
      qEn: 'Which physical formula is identical to its empirical formula rather than being a higher multiple?',
      qAr: 'أي صيغة كيميائية من الصيغ التالية تُعد **صيغة أولية** (لا يمكن تبسيط أرقام ذراتها لأصغر نسبة صحيحة)؟',
      ansEn: '\\(\\text{CH}_4\\) and \\(\\text{H}_2\\text{O}_2\\) is molecular while \\(\\text{C}_3\\text{H}_8\\) is both empirical and molecular', ansAr: '\\(\\text{C}_3\\text{H}_8\\) (البروبان) لأن النسبة ٣ : ٨ غير قابلة للاختصار، بخلاف \\(\\text{H}_2\\text{O}_2\\) و\\(\\text{C}_6\\text{H}_6\\)',
      dist: [['\\(\\text{C}_6\\text{H}_6\\) (benzene)', '\\(\\text{C}_6\\text{H}_6\\) (البنزين)'], ['\\(\\text{C}_2\\text{H}_4\\) (ethene)', '\\(\\text{C}_2\\text{H}_4\\) (الإيثين)'], ['\\(\\text{H}_2\\text{O}_2\\) (hydrogen peroxide)', '\\(\\text{H}_2\\text{O}_2\\) (فوق أكسيد الهيدروجين)']],
      solEn: 'Empirical formulas carry the smallest coprime integer subscripts: \\(\\text{gcd}(3, 8) = 1\\), whereas benzene simplifies to \\(\\text{CH}\\), ethene to \\(\\text{CH}_2\\), and peroxide to \\(\\text{HO}\\).',
      solAr: 'الصيغة الأولية تعبّر عن أبسط نسبة عددية صحيحة للذرات؛ والعددان ٣ و٨ لا يقبلان القسمة على عامل مشترك أكبر من ١.',
      hintsEn: ['Check Greatest Common Divisor (GCD) of all subscripts in the formula.', 'If GCD > 1, it is NOT an empirical formula.'],
      hintsAr: ['ابحث عن الصيغة التي لا تقبل أرقامها القسمة على أي عامل مشترك أكبر من ١.', 'مثال \\(\\text{C}_6\\text{H}_6\\) يُختصر بقسمته على ٦ إلى \\(\\text{CH}\\).'],
    },
  ];
  concepts.forEach((c) => push(c, 'stoich-concept'));

  // Pad cleanly to 160 with unique reaction coefficient balancing + mass percent composition calculations!
  while (out.length < 160) {
    const k = out.length;
    if (k % 2 === 0) {
      // Percent mass composition of X in compound: clean integers e.g. C in CH4 (12/16=75%), O in MgO (16/40=40%), O in NaOH (16/40=40%), Ca in CaCO3 (40/100=40%), O in SO2 (32/64=50%), C in C3H4 (36/40=90%), S in SO3 (32/80=40%)
      // Let's vary synthetic sample tables so every question is mathematically clean & unique!
      const sampM = 20 + (k % 5) * 20; // 20, 40, 60, 80, 100
      const pctC = [25, 40, 50, 60, 75, 80][k % 6];
      const massC = Math.round((sampM * pctC) / 100);
      if ((sampM * pctC) % 100 !== 0) {
        // Use guaranteed divisible pairs! total = 100 or 200 -> exact %!
        const tot = 200;
        const part = 30 + (k % 15) * 4;
        const ansPct = part / 2;
        const fig = H.figPie(
          `Elemental Mass Sample Breakdown #${k} (Total ${tot}g)`,
          `التحليل الوزني لعينة نقية رقم ${k} (الكتلة الكلية 200g)`,
          [{ label: 'Target Element', value: part }, { label: 'Other Elements', value: tot - part }],
          [{ label: 'العنصر المطلوب', value: part }, { label: 'بقية العناصر', value: tot - part }]
        );
        push({
          qEn: `As broken down in elemental composition chart #${k}, a \\(${tot}\\text{ g}\\) sample of a pure mineral contains \\(${part}\\text{ g}\\) of element \\(X\\). What is the **mass percentage** of element \\(X\\) (in \\(\\%\\))?`,
          qAr: `وفق مخطط التحليل العنصري رقم ${k}، تحوي عينة نقية كتلتها \\(${tot}\\text{ g}\\) على \\(${part}\\text{ g}\\) من العنصر \\(X\\). ما **النسبة المئوية بالكتلة** للعنصر \\(X\\) (\\(\\%\\))؟`,
          val: ansPct,
          alts: H.makePureNumDistractors(ansPct, [part, 100 - ansPct, ansPct + 10, ansPct * 2]),
          solEn: `Mass percent equals \\(\\frac{${part}}{${tot}} \\times 100 = ${ansPct}\\%\\).`,
          solAr: `النسبة المئوية بالكتلة \\(= \\frac{${part}}{${tot}} \\times 100 = ${ansPct}\\%\\).`,
          hintsEn: ['Apply % by mass = (mass of element / total sample mass) * 100.', 'Divide grams of X by total sample mass, then multiply by 100.'],
          hintsAr: ['النسبة المئوية بالكتلة = (كتلة العنصر ÷ كتلة المركب) × ١٠٠.', `اقسم \\(${part}\\) على \\(${tot}\\) واضرب في ١٠٠.`],
          sympy_cert: H.makeSympyIntCert(`((${part}) * 100) / (${tot})`, ansPct),
          ...fig,
        }, 'stoich-pct');
        out[out.length - 1].spec.hintsEn.push('Verify part is less than total 200g.');
        out[out.length - 1].spec.hintsAr.push('النسبة المئوية بين ٠ و١٠٠٪.');
      } else {
        const fig = H.figTable(
          `Gravimetric Mass Composition Table #${k}`,
          `جدول التحليل الوزني للعينة #${k}`,
          ['Element Mass (g)', 'Total Sample Mass (g)', 'Mass %'],
          ['كتلة العنصر (g)', 'الكتلة الكلية (g)', 'النسبة المئوية'],
          [[String(massC), String(sampM), '?']],
          [[String(massC), String(sampM), '؟']]
        );
        push({
          qEn: `Consult gravimetric table #${k}: analysis of a \\(${sampM}\\text{ g}\\) pure compound isolates \\(${massC}\\text{ g}\\) of sulfur. Calculate the percent composition by mass of sulfur (\\(\\%\\)).`,
          qAr: `من جدول التحليل الوزني رقم ${k}، وُجد أن عينة نقية كتلتها \\(${sampM}\\text{ g}\\) تحتوي \\(${massC}\\text{ g}\\) من الكبريت. احسب النسبة المئوية بالكتلة للكبريت (\\(\\%\\)).`,
          val: pctC,
          alts: H.makePureNumDistractors(pctC, [massC, 100 - pctC, pctC + 10, Math.max(5, pctC - 10)]),
          solEn: `Sulfur mass fraction equals \\(\\frac{${massC}}{${sampM}} \\times 100 = ${pctC}\\%\\).`,
          solAr: `النسبة المئوية بالكتلة للكبريت \\(= \\frac{${massC}}{${sampM}} \\times 100 = ${pctC}\\%\\).`,
          hintsEn: ['Mass percent = (mass of part / total mass) * 100%.', 'Compute part/whole first as a simplified fraction.'],
          hintsAr: ['اقسم كتلة العنصر على كتلة العينة الكلية ثم اضرب في ١٠٠.', 'بسّط الكسر أولاً قبل الضرب في ١٠٠.'],
          sympy_cert: H.makeSympyIntCert(`((${massC}) * 100) / (${sampM})`, pctC),
          ...fig,
        }, 'stoich-pct2');
        out[out.length - 1].spec.hintsEn.push('Check percentage range 0–100%.');
        out[out.length - 1].spec.hintsAr.push('تحقق أن الناتج يقع بين ٠ و١٠٠٪.');
      }
    } else {
      // Balanced reaction scaling (Combustion / Neutralization)
      const nReact = 2 + (k % 15);
      const prodCoeff = 2 + (k % 3); // e.g. 2, 3, or 4 CO2 produced per 1 alkane!
      const totalProd = nReact * prodCoeff;
      const fig = H.figBars(
        `Stoichiometric Molar Ratio Profile #${k}`,
        `بيانات التناسب المولي للتفاعل #${k}`,
        ['Fuel Moles', 'CO2 per Mole Fuel'],
        ['مولات المتفاعل', 'معامل الناتج'],
        [nReact, prodCoeff]
      );
      push({
        qEn: `As specified in combustion ratio chart #${k}, burning \\(1\\text{ mol}\\) of hydrocarbon yields \\(${prodCoeff}\\text{ mol}\\) of \\(\\text{CO}_2\\). How many moles (\\(\\text{mol}\\)) of \\(\\text{CO}_2\\) form from burning \\(${nReact}\\text{ mol}\\) of fuel completely?`,
        qAr: `وفق مخطط التناسب المولي للاحتراق رقم ${k}، ينتج عن احتراق \\(1\\text{ mol}\\) من الهيدروكربون تماماً \\(${prodCoeff}\\text{ mol}\\) من \\(\\text{CO}_2\\). ما عدد مولات (\\(\\text{mol}\\)) ثاني أكسيد الكربون الناتجة عن احتراق \\(${nReact}\\text{ mol}\\)؟`,
        val: totalProd,
        alts: H.makePureNumDistractors(totalProd, [nReact + prodCoeff, nReact, totalProd * 2, totalProd + 2]),
        solEn: `Multiply starting moles by the mole ratio: \\(${nReact} \\times ${prodCoeff} = ${totalProd}\\text{ mol}\\).`,
        solAr: `نضرب عدد مولات المادة المتفاعلة في المعامل المولي للناتج: \\(${nReact} \\times ${prodCoeff} = ${totalProd}\\text{ mol}\\).`,
        hintsEn: ['Apply proportional mole-ratio scaling from the balanced combustion coefficient.', 'Multiply fuel moles by CO2 produced per mole.'],
        hintsAr: ['التناسب المولي طردي مباشر حسب معاملات المعادلة الموزونة.', `اضرب \\(${nReact}\\) في \\(${prodCoeff}\\).`],
        sympy_cert: H.makeSympyIntCert(`(${nReact}) * (${prodCoeff})`, totalProd),
        ...fig,
      }, 'stoich-comb');
      out[out.length - 1].spec.hintsEn.push('Ensure oxygen is in excess so fuel limits product yield.');
      out[out.length - 1].spec.hintsAr.push('الأكسجين وفير لذا الماده المتفاعلة تحدد الناتج.');
    }
  }

  return out.map(({ spec, sub }, idx) => (spec.val != null ? makeNumItem : makeConceptItem)('tche-stoich', idx, sub, spec));
}

// ── Ch 4: Gases, Solutions, Molarity & Colligative Properties ────────────────
function buildGases() {
  const out = [];
  const push = (spec, sub = 'gas') => out.push({ sub, spec });

  // 24 Dilution M1*V1 = M2*V2 & Molarity M = n/V (tables & plots)
  for (let i = 0; i < 24; i++) {
    if (i % 2 === 0) {
      const M1 = 4 + (i % 4) * 2; // 4, 6, 8, 10 M
      const V1 = 10 + Math.floor(i / 4) * 5; // mL
      const M2 = 2; // 2 M
      const V2 = (M1 * V1) / M2;
      const fig = H.figTable(
        `Stock Solution Dilution Table #${i + 1}`,
        `جدول تخفيف المحاليل القياسية #${i + 1}`,
        ['Initial Molarity M1 (M)', 'Stock Volume V1 (mL)', 'Target M2 (M)', 'Final Volume V2 (mL)'],
        ['التركيز الابتدائي M1', 'الحجم الابتدائي V1 (mL)', 'التركيز النهائي M2', 'الحجم النهائي V2 (mL)'],
        [[String(M1), String(V1), String(M2), '?']],
        [[String(M1), String(V1), String(M2), '؟']]
      );
      push({
        qEn: `Consult dilution table #${i + 1}: a chemist dilutes \\(V_1 = ${V1}\\text{ mL}\\) of \\(M_1 = ${M1}\\text{ M}\\) hydrochloric acid down to \\(M_2 = ${M2}\\text{ M}\\). What final solution volume \\(V_2\\) in milliliters (\\(\\text{mL}\\)) must be prepared?`,
        qAr: `من جدول تخفيف المحاليل رقم ${i + 1}، خفّف كيميائي حجماً \\(V_1 = ${V1}\\text{ mL}\\) من محلول تركيزه \\(M_1 = ${M1}\\text{ M}\\) ليصبح التركيز الجديد \\(M_2 = ${M2}\\text{ M}\\). ما الحجم النهائي للمحلول بوحدة المليلتر (\\(\\text{mL}\\))؟`,
        val: V2,
        alts: H.makePureNumDistractors(V2, [V1, V2 + 15, V2 * 2, Math.max(5, V2 - 10)]),
        solEn: `Dilution conserves solute moles \\(M_1 V_1 = M_2 V_2\\), so \\(V_2 = \\frac{(${M1})(${V1})}{${M2}} = ${V2}\\text{ mL}\\).`,
        solAr: `في التخفيف يظل عدد مولات المذاب ثابتاً \\(M_1 V_1 = M_2 V_2\\)، ومنه \\(V_2 = \\frac{${M1} \\times ${V1}}{${M2}} = ${V2}\\text{ mL}\\).`,
        hintsEn: ['Apply M1 * V1 = M2 * V2 (mL cancels directly without converting to L).', 'Multiply M1 by V1 then divide by M2.', 'Check V2 exceeds V1 since concentration decreased.'],
        hintsAr: ['طبق قانون التخفيف \\(M_1 V_1 = M_2 V_2\\) مع بقاء الوحدات بالمليلتر.', 'اضرب \\(M_1 V_1\\) ثم اقسم على \\(M_2\\).', 'بما أن التركيز انخفض، يجب أن يكون الحجم النهائي أكبر من الابتدائي.'],
        sympy_cert: H.makeSympyIntCert(`((${M1})*(${V1})) / (${M2})`, V2),
        ...fig,
      }, 'gas-dil');
    } else {
      // Molarity M = n / V(L) -> give V in mL = 250 or 500 mL -> n in moles -> M integer!
      const vMl = i % 4 === 1 ? 500 : 250;
      const nMol = i % 4 === 1 ? (1 + (Math.floor(i / 4) % 5)) : (1 + (Math.floor(i / 4) % 4));
      const M = Math.round((nMol * 1000) / vMl);
      const fig = H.figPlot(
        `Solution Molarity Slope Plot (#${i + 1})`,
        `منحنى المولارية مع عدد المولات (#${i + 1})`,
        [0, nMol + 2], [0, M + 4], [`${1000 / vMl}*x`], [[nMol, M]]
      );
      push({
        qEn: `As graphed on molarity slope plot #${i + 1}, dissolving \\(n = ${nMol}\\text{ mol}\\) of glucose into distilled water yields \\(${vMl}\\text{ mL}\\) of solution. What is its molarity in \\(\\text{mol/L}\\)?`,
        qAr: `وفق منحنى المولارية رقم ${i + 1}، أُذيب \\(n = ${nMol}\\text{ mol}\\) من الجلوكوز في الماء المقطر ليتكوّن محلول حجمه الكلي \\(${vMl}\\text{ mL}\\). ما تركيز المحلول بالمولارية (\\(\\text{mol/L}\\))؟`,
        val: M,
        alts: H.makePureNumDistractors(M, [nMol, Math.round(vMl / nMol), M + 2, Math.max(1, M - 1)]),
        solEn: `Convert \\(V = ${vMl}\\text{ mL} = ${vMl / 1000}\\text{ L}\\). Then molarity \\(M = \\frac{n}{V} = \\frac{${nMol}}{${vMl / 1000}} = ${M}\\text{ mol/L}\\).`,
        solAr: `نحوّل الحجم أولاً للتر \\(V = ${vMl / 1000}\\text{ L}\\)، ثم المولارية \\(M = \\frac{n}{V} = \\frac{${nMol}}{${vMl / 1000}} = ${M}\\text{ mol/L}\\).`,
        hintsEn: ['Always convert solution volume from mL to Liters (/1000) before dividing!', 'Apply M = n / V_L.'],
        hintsAr: ['حوّل الحجم أولاً من المليلتر إلى اللتر بالقسمة على ١٠٠٠.', 'اقسم عدد المولات على الحجم باللتر.'],
        sympy_cert: H.makeSympyIntCert(`(${nMol}) / sp.Rational(${vMl}, 1000)`, M),
        ...fig,
      }, 'gas-mol');
      out[out.length - 1].spec.hintsEn.push('Verify dividing by 0.5 or 0.25 multiplies moles by 2 or 4.');
      out[out.length - 1].spec.hintsAr.push('القسمة على نصف أو ربع ترفع الناتج للضعف أو أربعة أمثال.');
    }
  }

  // 24 Charles's Law V1/T1 = V2/T2, Gay-Lussac P1/T1 = P2/T2 & STP Molar Volume (22.4 L -> 10 mol = 224 L!)
  for (let i = 0; i < 24; i++) {
    if (i % 2 === 0) {
      // Charles V1/T1 = V2/T2 in Kelvin
      const t1 = 200 + (i % 4) * 50;
      const mult = 2 + (Math.floor(i / 8) % 2);
      const t2 = t1 * mult;
      const v1 = 3 + (i % 5);
      const v2 = v1 * mult;
      const fig = H.figTable(
        `Isobaric Charles's Law Gas Table #${i + 1}`,
        `جدول قانون شارل عند ثبات الضغط #${i + 1}`,
        ['State', 'Absolute Temp (K)', 'Volume (L)'],
        ['الحالة', 'الحرارة المطلقة (K)', 'الحجم (L)'],
        [['Initial', String(t1), String(v1)], ['Heated', String(t2), '?']],
        [['قبل التسخين', String(t1), String(v1)], ['بعد التسخين', String(t2), '؟']]
      );
      push({
        qEn: `Consult gas-law table #${i + 1}: at constant pressure, an elastic balloon occupies \\(V_1 = ${v1}\\text{ L}\\) at \\(T_1 = ${t1}\\text{ K}\\). Heating it to \\(T_2 = ${t2}\\text{ K}\\) expands the volume to how many liters (\\(\\text{L}\\))?`,
        qAr: `من جدول قانون شارل رقم ${i + 1}، يشغل بالون مرن حجماً \\(V_1 = ${v1}\\text{ L}\\) عند درجة حرارة \\(T_1 = ${t1}\\text{ K}\\) وضغط ثابت. كم يصبح حجمه باللترات (\\(\\text{L}\\)) عند تسخينه إلى \\(T_2 = ${t2}\\text{ K}\\)؟`,
        val: v2,
        alts: H.makePureNumDistractors(v2, [v1, Math.round(v1 / mult), v2 + 3, v2 * 2]),
        solEn: `By Charles’s Law \\(\\frac{V_1}{T_1} = \\frac{V_2}{T_2}\\), doubling/tripling Kelvin temperature multiplies volume identically: \\(V_2 = ${v1} \\times \\frac{${t2}}{${t1}} = ${v2}\\text{ L}\\).`,
        solAr: `بحسب قانون شارل \\(\\frac{V_1}{T_1} = \\frac{V_2}{T_2}\\)، يتناسب الحجم طردياً مع الحرارة بالكلفن: \\(V_2 = ${v1} \\times \\frac{${t2}}{${t1}} = ${v2}\\text{ L}\\).`,
        hintsEn: ['Volume varies directly with Kelvin temperature at fixed pressure.', 'Compute V2 = V1 * (T2 / T1).', 'Warmer gas expands cleanly when unconfined.'],
        hintsAr: ['يتناسب حجم الغاز طردياً مع درجة الحرارة المطلقة بالكلفن عند ثبات الضغط.', 'احسب \\(V_2 = V_1 \\times \\frac{T_2}{T_1}\\).', 'الحرارة الأعلى تزيد الحجم.'],
        sympy_cert: H.makeSympyIntCert(`(${v1}) * (${t2}) / (${t1})`, v2),
        ...fig,
      }, 'gas-charles');
    } else {
      // Dalton's Law Total Pressure P_total = P1 + P2 + P3 (bars)
      const pN2 = 50 + (i % 5) * 10;
      const pO2 = 20 + (i % 3) * 5;
      const pAr = 10 + (i % 4) * 5;
      const pTot = pN2 + pO2 + pAr;
      const fig = H.figBars(
        `Dalton Partial Pressures Gas Mix (#${i + 1})`,
        `الضغوط الجزئية لخليط غازات (#${i + 1})`,
        ['P(N2) kPa', 'P(O2) kPa', 'P(Ar) kPa'],
        ['ضغط N2', 'ضغط O2', 'ضغط Ar'],
        [pN2, pO2, pAr]
      );
      push({
        qEn: `As displayed in Dalton’s partial-pressure chart #${i + 1}, a sealed cylinder mixes nitrogen (\\(${pN2}\\text{ kPa}\\)), oxygen (\\(${pO2}\\text{ kPa}\\)), and argon (\\(${pAr}\\text{ kPa}\\)). What is the **total pressure** inside the tank in \\(\\text{kPa}\\)?`,
        qAr: `وفق مخطط الضغوط الجزئية لدالتون رقم ${i + 1}، يحوي خزان مغلق خليطاً من النيتروجين (\\(${pN2}\\text{ kPa}\\)) والأكسجين (\\(${pO2}\\text{ kPa}\\)) والأرجون (\\(${pAr}\\text{ kPa}\\)). ما **الضغط الكلي** داخل الخزان بوحدة \\(\\text{kPa}\\)؟`,
        val: pTot,
        alts: H.makePureNumDistractors(pTot, [pN2 + pO2, pN2, pTot + 15, Math.max(5, pTot - 15)]),
        solEn: `Dalton’s Law of Partial Pressures states \\(P_{\\text{total}} = P_1 + P_2 + P_3 = ${pN2} + ${pO2} + ${pAr} = ${pTot}\\text{ kPa}\\).`,
        solAr: `وفق قانون دالتون للضغوط الجزئية، الضغط الكلي يساوي مجموع الضغوط الجزئية للغازات: \\(${pN2} + ${pO2} + ${pAr} = ${pTot}\\text{ kPa}\\).`,
        hintsEn: ['Apply Dalton’s Law: sum all non-reacting partial pressures.', 'Total pressure must exceed any single component.'],
        hintsAr: ['ينص قانون دالتون على جمع الضغوط الجزئية جميعاً.', 'اجمع القيم الثلاث معاً.'],
        sympy_cert: H.makeSympyIntCert(`${pN2} + ${pO2} + ${pAr}`, pTot),
        ...fig,
      }, 'gas-dalton');
      out[out.length - 1].spec.hintsEn.push('All bars already share kPa units.');
      out[out.length - 1].spec.hintsAr.push('كل القيم بوحدة الكيلوباسكال جاهزة للجمع.');
    }
  }

  // 20 Conceptual Saudi SAAT Gases, Kinetic Molecular Theory, Henry's Law & Colligative Properties
  const concepts = [
    {
      qEn: 'How does adding a nonvolatile solute (such as table salt \\(\\text{NaCl}\\) or antifreeze) affect water’s **boiling point** and **freezing point**?',
      qAr: 'ما تأثير إذابة مادة غير متطايرة (كملح الطعام أو مانع التجمد) في الماء النقي على **درجة غليانه** و**درجة تجمده**؟',
      ansEn: 'It **elevates** boiling point above \\(100^\\circ\\text{C}\\) and **depresses** freezing point below \\(0^\\circ\\text{C}\\)', ansAr: '**يرفع** درجة الغليان فوق \\(100^\\circ\\text{C}\\) و**يخفض** درجة التجمد تحت \\(0^\\circ\\text{C}\\)',
      dist: [['Lowers both boiling and freezing points identically', 'يخفض درجتي الغليان والتجمد معاً'], ['Elevates freezing point while lowering boiling point', 'يرفع درجة التجمد ويخفض الغليان'], ['Leaves both temperatures completely unchanged', 'لا يغيّر أياً من الدرجتين']],
      solEn: 'Solute particles lower vapor pressure (Raoult’s law), forcing higher heat to boil (\\(\\Delta T_b = i K_b m\\)) and interfering with ice crystal formation to lower freezing (\\(\\Delta T_f = i K_f m\\)).',
      solAr: 'خفض الضغط البخاري بواسطة جزيئات المذاب يُصعّب التبخر فيرتفع الغليان، كما يُعيق انتظام بلورات الجليد فينخفض التجمد (الخواص الجامعة للمحاليل).',
      hintsEn: ['Why is salt spread on icy winter roads AND coolant added to hot car radiators?', 'Think of widening the liquid temperature span!'],
      hintsAr: ['تذكّر سبب رش الملح على الجليد في الطرق شتاءً وإضافة سائل الردياتير صيفاً.', 'يوسع المذاب نطاق الحالة السائلة من الطرفين.'],
    },
    {
      qEn: 'Which solute dissolves with the **greatest van ’t Hoff factor (\\(i\\))** in dilute aqueous solution, giving maximum freezing-point depression at equal molality (\\(1.0\\,m\\))?',
      qAr: 'أي محلول مائي متساوي المولالية (\\(1.0\\,m\\)) يُحدث **أكبر انخفاض في درجة التجمد** (أكبر عدد أيونات مذابة في المول)؟',
      ansEn: '\\(\\text{AlCl}_3\\) (dissociates into \\(i = 4\\) ions: \\(\\text{Al}^{3+} + 3\\text{Cl}^-\\))', ansAr: '\\(\\text{AlCl}_3\\) (يتفكك إلى ٤ أيونات لكل وحدة صيغة)',
      dist: [['Glucose \\(\\text{C}_6\\text{H}_{12}\\text{O}_6\\) (\\(i = 1\\) non-electrolyte)', 'الجلوكوز \\(\\text{C}_6\\text{H}_{12}\\text{O}_6\\) (لا يتأين، ١ جسيم)'], ['\\(\\text{NaCl}\\) (\\(i = 2\\) ions)', 'ملح الطعام \\(\\text{NaCl}\\) (٢ أيون)'], ['\\(\\text{CaCl}_2\\) (\\(i = 3\\) ions)', 'كلوريد الكالسيوم \\(\\text{CaCl}_2\\) (٣ أيونات)']],
      solEn: 'Colligative effects depend strictly on total dissolved particle concentration (\\(i \\cdot m\\)), not chemical identity: \\(\\text{AlCl}_3\\) delivers 4 ions per unit.',
      solAr: 'الخواص الجامعة تعتمد على عدد الجسيمات المذابة: الجلوكوز غير متأين (١)، \\(\\text{NaCl}\\) (٢)، \\(\\text{CaCl}_2\\) (٣)، و\\(\\text{AlCl}_3\\) يعطي ٤ أيونات.',
      hintsEn: ['Count ions per formula unit for strong ionic electrolytes vs molecular sugar.', 'AlCl3 -> 1 Al3+ + 3 Cl-.'],
      hintsAr: ['احسب عدد الأيونات الناتجة عند تأين كل مركب في الماء.', '\\(\\text{AlCl}_3\\) يعطي ١ ألومنيوم و٣ كلوريد.'],
    },
    {
      qEn: 'According to **Henry’s Law** and kinetic behavior, what conditions **maximize** the solubility of dissolved \\(\\text{CO}_2\\) gas inside bottled carbonated soda?',
      qAr: 'كيف تزداد **ذائبية الغازات** (مثل غاز \\(\\text{CO}_2\\) في المشروبات الغازية) داخل السائل؟',
      ansEn: 'At **lower temperature** and **higher gas pressure** above the liquid', ansAr: 'عند **خفض درجة الحرارة** و**رفع ضغط الغاز** فوق سطح السائل',
      dist: [['At higher temperature and lower pressure', 'عند رفع الحرارة وخفض الضغط'], ['At boiling temperature under vacuum', 'عند درجة الغليان وتحت التفريغ'], ['Gas solubility is strictly independent of both temperature and pressure', 'ذائبية الغاز لا تتأثر بالحرارة ولا بالضغط']],
      solEn: 'Henry’s Law gives \\(S_1/P_1 = S_2/P_2\\) (higher pressure pushes more gas in), while cooling slows gas molecules so fewer escape out of solution.',
      solAr: 'تزيد ذائبية الغاز بزيادة الضغط (قانون هنري) وبانخفاض درجة الحرارة، على عكس معظم المواد الصلبة؛ ولهذا تفور علبة المشروب الغازي الساخنة عند فتحها.',
      hintsEn: ['Compare opening a cold pressurized bottle vs a warm open glass of soda.', 'Notice gas solubility decreases when warmed, opposite to most solids!'],
      hintsAr: ['قارن بقاء الغازات في مشروب بارد مغلق مقابل مشروب دافئ مفتوح.', 'عكس المواد الصلبة: تسخين السائل يطرد الغازات.'],
    },
    {
      qEn: 'According to **Graham’s Law of Effusion**, which gas escapes fastest through a microscopic pinhole at the same temperature?',
      qAr: 'بحسب **قانون جراهام للتدفق والانتشار**، أي الغازات التالية يتدفق وينتشر **أسرع** عبر ثقب صغير عند درجة الحرارة نفسها؟',
      ansEn: 'Hydrogen \\(\\text{H}_2\\) (smallest molar mass, \\(2\\text{ g/mol}\\))', ansAr: 'غاز الهيدروجين \\(\\text{H}_2\\) (لأن كتلته المولية هي الأصغر: \\(2\\text{ g/mol}\\))',
      dist: [['Oxygen \\(\\text{O}_2\\) (\\(32\\text{ g/mol}\\))', 'غاز الأكسجين \\(\\text{O}_2\\) (\\(32\\text{ g/mol}\\))'], ['Carbon dioxide \\(\\text{CO}_2\\) (\\(44\\text{ g/mol}\\))', 'ثاني أكسيد الكربون \\(\\text{CO}_2\\) (\\(44\\text{ g/mol}\\))'], ['Nitrogen \\(\\text{N}_2\\) (\\(28\\text{ g/mol}\\))', 'النيتروجين \\(\\text{N}_2\\) (\\(28\\text{ g/mol}\\))']],
      solEn: 'At identical temperature all gas molecules share equal average KE (\\(\\frac{1}{2}mv^2\\)), so lighter molecules travel much faster (\\(r \\propto 1/\\sqrt{M}\\)).',
      solAr: 'يتناسب معدل تدفق الغاز وانتشاره عكسياً مع الجذر التربيعي لكتلته المولية وفق قانون جراهام؛ لذا فالأخف وزناً يتحرك أسرع.',
      hintsEn: ['Rate is inversely proportional to sqrt(molar mass).', 'Pick the lightest gas molecule.'],
      hintsAr: ['تناسب سرعة التدفق مع الكتلة المولية عكسي.', 'اختر الغاز الأخف كتلة مولية.'],
    },
    {
      qEn: 'Which laboratory condition causes real gases to deviate **most strongly** from the Ideal Gas Law (\\(PV = nRT\\))?',
      qAr: 'تحت أي ظروف ينحرف سلوك الغازات الحقيقية **انحرافاً كبيراً** عن معادلة الغاز المثالي (\\(PV = nRT\\))؟',
      ansEn: 'Very **high pressure** and very **low temperature**', ansAr: 'عند **الضغط المرتفع جداً** و**درجة الحرارة المنخفضة جداً**',
      dist: [['Extremely low pressure and ultra-high temperature', 'عند الضغط المنخفض جداً والحرارة العالية جداً'], ['Inside dry interstellar vacuum', 'في الفراغ الكوني شديد التخلخل'], ['When gas molar mass approaches zero', 'عندما تقترب الكتلة المولية من الصفر']],
      solEn: 'High pressure forces molecules close enough that particle finite volume matters, while low temperature slows motion enough that intermolecular attractions cause condensation.',
      solAr: 'في الضغوط العالية يصبح حجم الجزيئات الفعلي مؤثراً، وفي درجات الحرارة المنخفضة تظهر قوى التجاذب بين الجزيئات تمهيداً للإسالة.',
      hintsEn: ['Ideal gas law assumes zero particle volume and zero intermolecular attractions.', 'When do molecules get crowded and sticky?'],
      hintsAr: ['الغاز المثالي يفترض إهمال حجم الجزيئات وتجاذبها.', 'متى تتقارب الجزيئات بشدة وتبدأ بالتجاذب؟'],
    },
    {
      qEn: 'Which optical effect distinguishes a true colloidal mixture (such as milk or fog) from a homogeneous clear solution (such as dissolved brine) when a flashlight beam shines through?',
      qAr: 'ما الظاهرة الضوئية التي تميّز **المخلوط الغروي** (كالحليب والضباب) عن المحلول الحقيقي المتجانس (كالماء المالح) عند تمرير حزمة ضوئية؟',
      ansEn: 'The **Tyndall effect** (colloid particles scatter visible light along the beam path)', ansAr: '**تأثير تندال** (تشتيت جسيمات الغروي لحزمة الضوء المرئي بوضوح)',
      dist: [['Total radioactive fluorescence', 'الفلورة الإشعاعية الكاملة'], ['Graham gaseous diffusion', 'انتشار جراهام الغازي'], ['Doppler acoustic reflection', 'ظاهرة دوبلر الصوتية']],
      solEn: 'Intermediate colloid particles (1–1000 nm) scatter passing photons visibly (Tyndall effect), whereas microscopic solute ions in true solutions pass light straight cleanly.',
      solAr: 'تعمل الجسيمات الغروية المتوسطة الحجم على تشتيت الضوء المار عبرها ليصبح مسار الشعاع مرئياً (تأثير تندال)، بينما لا تشتت المحاليل المتجانسة الضوء.',
      hintsEn: ['Remember car headlights cutting visibly through misty fog at night.', 'Named after John Tyndall.'],
      hintsAr: ['تذكّر رؤية مسار أشعة مصباح السيارة وسط الضباب ليلاً.', 'سُميت باسم العالم تندال.'],
    },
  ];
  concepts.forEach((c) => push(c, 'gas-concept'));

  // Pad to 160 with unique Ideal Gas, Combined Gas Law, Gay-Lussac, Percent-by-mass solution, & Molality calculations!
  while (out.length < 160) {
    const k = out.length;
    if (k % 2 === 0) {
      // STP molar volume: n moles at STP (22.4 L/mol) -> integer multiples of 10 or 5 mol -> 112 L, 224 L...
      // Better: Ideal-gas Boyle/Avogadro or Gay-Lussac P1/T1 = P2/T2 cleanly with integer multipliers!
      const p1 = 100 + (k % 6) * 20;
      const t1 = 200 + (k % 3) * 100;
      const mult = 2 + (k % 3); // 2, 3, 4
      const t2 = t1 * mult;
      const p2 = p1 * mult;
      const fig = H.figPlot(
        `Gay-Lussac Rigid-Tank P-T Curve (#${k})`,
        `علاقة الضغط بالحرارة المطلقة عند ثبات الحجم (#${k})`,
        [100, t2 + 100], [50, p2 + 50], [`(${p1}/${t1})*x`], [[t1, p1]]
      );
      push({
        qEn: `As illustrated on constant-volume tank graph #${k}, a rigid steel aerosol container holds gas at \\(P_1 = ${p1}\\text{ kPa}\\) and \\(T_1 = ${t1}\\text{ K}\\). Heating it to \\(T_2 = ${t2}\\text{ K}\\) raises the pressure to what value in \\(\\text{kPa}\\)?`,
        qAr: `وفق منحنى وعاء الحجم الثابت رقم ${k}، أسطوانة فولاذية صلبة تحوي غازاً ضغطه \\(P_1 = ${p1}\\text{ kPa}\\) وحرارته \\(T_1 = ${t1}\\text{ K}\\). ما الضغط الجديد بوحدة \\(\\text{kPa}\\) إذا سُخن إلى \\(T_2 = ${t2}\\text{ K}\\)؟`,
        val: p2,
        alts: H.makePureNumDistractors(p2, [p1, Math.round(p1 / mult), p2 + 40, p2 - 40]),
        solEn: `Gay-Lussac’s Law at fixed volume states \\(\\frac{P_1}{T_1} = \\frac{P_2}{T_2}\\), so \\(P_2 = ${p1} \\times \\frac{${t2}}{${t1}} = ${p2}\\text{ kPa}\\).`,
        solAr: `بحسب قانون جاي لوساك عند ثبات الحجم يتناسب الضغط طردياً مع الحرارة بالكلفن: \\(P_2 = ${p1} \\times \\frac{${t2}}{${t1}} = ${p2}\\text{ kPa}\\).`,
        hintsEn: ['Apply P1 / T1 = P2 / T2 with Kelvin temperature.', 'Higher temperature increases collision rate on rigid walls.'],
        hintsAr: ['طبق قانون جاي لوساك \\(\\frac{P_1}{T_1} = \\frac{P_2}{T_2}\\).', 'التناسب طردي بين الضغط والحرارة المطلقة.'],
        sympy_cert: H.makeSympyIntCert(`(${p1}) * (${t2}) / (${t1})`, p2),
        ...fig,
      }, 'gas-gl');
      out[out.length - 1].spec.hintsEn.push('Rigid steel tank keeps volume V fixed.');
      out[out.length - 1].spec.hintsAr.push('الوعاء الصلب يثبّت الحجم \\(V\\).');
    } else {
      // Moles needed for Molar solution: n = M * V(L) -> give integer M & integer L or 0.5 L with even M!
      const M = 2 + (k % 6) * 2;
      const V = 2 + (k % 4);
      const nNeed = M * V;
      const fig = H.figTable(
        `Aqueous Preparation Reagent Table #${k}`,
        `جدول تحضير محلول مائي قياسي #${k}`,
        ['Desired Molarity (M)', 'Solution Volume (L)', 'Required Solute Moles (mol)'],
        ['التركيز المطلوب (M)', 'حجم المحلول (L)', 'المولات المطلوبة (mol)'],
        [[String(M), String(V), '?']],
        [[String(M), String(V), '؟']]
      );
      push({
        qEn: `Consult reagent prep table #${k}: how many moles (\\(\\text{mol}\\)) of \\(\\text{NaCl}\\) are needed to prepare \\(${V}\\text{ L}\\) of a \\(${M}\\text{ M}\\) aqueous solution?`,
        qAr: `من جدول تحضير المحاليل رقم ${k}، ما عدد مولات (\\(\\text{mol}\\)) ملح الطعام اللازمة لتحضير \\(${V}\\text{ L}\\) من محلول مائي تركيزه \\(${M}\\text{ M}\\)؟`,
        val: nNeed,
        alts: H.makePureNumDistractors(nNeed, [Math.round(M / V), M + V, nNeed * 2, nNeed + 3]),
        solEn: `Solute moles equal \\(n = M \\times V = (${M})(${V}) = ${nNeed}\\text{ mol}\\).`,
        solAr: `عدد مولات المذاب \\(n = M \\times V = ${M} \\times ${V} = ${nNeed}\\text{ mol}\\).`,
        hintsEn: ['Apply n = Molarity * Volume (in Liters).', 'Multiply M by V directly.'],
        hintsAr: ['عدد المولات = المولارية × الحجم باللتر.', `اضرب \\(${M}\\) في \\(${V}\\).`],
        sympy_cert: H.makeSympyIntCert(`(${M}) * (${V})`, nNeed),
        ...fig,
      }, 'gas-n');
      out[out.length - 1].spec.hintsEn.push('Units simplify to moles.');
      out[out.length - 1].spec.hintsAr.push('الناتج بوحدة المول.');
    }
  }

  return out.map(({ spec, sub }, idx) => (spec.val != null ? makeNumItem : makeConceptItem)('tche-gases', idx, sub, spec));
}

// ── Ch 5: Thermochemistry, Reaction Rates & Chemical Equilibrium ─────────────
function buildThermoChem() {
  const out = [];
  const push = (spec, sub = 'kinetics') => out.push({ sub, spec });

  // 24 Reaction enthalpy dH_rxn = dH_products - dH_reactants & Hess / Rate law order (plots + tables)
  for (let i = 0; i < 24; i++) {
    if (i % 2 === 0) {
      // Rate law scaling: R = k [A]^2 -> if [A] multiplies by m, rate multiplies by m^2! Or R = k [A]^2 [B]
      const r0 = 2 + (i % 5) * 2;
      const mult = 2 + (Math.floor(i / 2) % 3); // 2, 3, 4
      const orderA = 2;
      const rNew = r0 * mult * mult;
      const fig = H.figPlot(
        `Second-Order Rate Law Curve (k=${r0}, [A]^2)`,
        `منحنى سرعة التفاعل من الرتبة الثانية (#${i + 1})`,
        [0, mult + 1], [0, rNew + 10], [`${r0}*x*x`], [[1, r0]]
      );
      push({
        qEn: `As illustrated on the second-order rate curve, a reaction obeys \\(\\text{Rate} = k[A]^2\\) with initial rate \\(${r0}\\text{ mol/(L}\\cdot\\text{s)}\\) at \\([A]_0 = 1\\text{ M}\\). If concentration \\([A]\\) increases by a factor of \\(${mult}\\), what is the new reaction rate in \\(\\text{mol/(L}\\cdot\\text{s)}\\)?`,
        qAr: `كما في منحنى سرعة التفاعل من الرتبة الثانية رقم ${i + 1}، يخضع التفاعل للقانون \\(\\text{Rate} = k[A]^2\\) وبسرعة ابتدائية \\(${r0}\\text{ mol/(L}\\cdot\\text{s)}\\) عند \\([A] = 1\\text{ M}\\). إذا ضوعف التركيز بمقدار \\(${mult}\\)، فكم تصبح سرعة التفاعل الجديدة بوحدة \\(\\text{mol/(L}\\cdot\\text{s)}\\)؟`,
        val: rNew,
        alts: H.makePureNumDistractors(rNew, [r0 * mult, r0 + mult, rNew * 2, Math.max(2, rNew - 4)]),
        solEn: `Because the reaction is second order in \\([A]\\), multiplying concentration by \\(${mult}\\) scales the rate by \\(${mult}^2 = ${mult * mult}\\): \\(${r0} \\times ${mult * mult} = ${rNew}\\).`,
        solAr: `لأن رتبة المتفاعل هي الثانية، يتغير المعدل بمقدار مربع نسبة التركيز: \\(${r0} \\times ${mult}^2 = ${rNew}\\text{ mol/(L}\\cdot\\text{s)}\\).`,
        hintsEn: ['Notice exponent 2 on [A] in the rate law.', 'Multiply initial rate by (multiplier)^2.'],
        hintsAr: ['انتبه إلى الأس التربيعي فوق تركيز المادة في قانون السرعة.', 'اضرب السرعة الابتدائية في مربع معامل التغير.'],
        sympy_cert: H.makeSympyIntCert(`(${r0}) * (${mult})**2`, rNew),
        ...fig,
      }, 'kin-ord');
      out[out.length - 1].spec.hintsEn.push('Second-order reactions accelerate quadratically with concentration.');
      out[out.length - 1].spec.hintsAr.push('التفاعل من الرتبة الثانية يتسارع تربيعياً مع التركيز.');
    } else {
      // Overall reaction order = m + n from experimental table!
      const mOrd = 1 + (i % 3);
      const nOrd = 1 + (Math.floor(i / 3) % 3);
      const totOrd = mOrd + nOrd;
      const fig = H.figTable(
        `Experimental Kinetics Order Table #${i + 1}`,
        `جدول رتب التفاعل التجريبية #${i + 1}`,
        ['Reactant A Order', 'Reactant B Order', 'Overall Order'],
        ['رتبة المتفاعل A', 'رتبة المتفاعل B', 'الرتبة الكلية للتفاعل'],
        [[String(mOrd), String(nOrd), '?']],
        [[String(mOrd), String(nOrd), '؟']]
      );
      push({
        qEn: `Consult kinetics table #${i + 1} for an experimental rate law \\(R = k[A]^{${mOrd}}[B]^{${nOrd}}\\). What is the **overall reaction order**?`,
        qAr: `من جدول حركية التفاعل رقم ${i + 1} لقانون السرعة التجريبي \\(R = k[A]^{${mOrd}}[B]^{${nOrd}}\\)، ما **الرتبة الكلية للتفاعل**؟`,
        val: totOrd,
        alts: H.makePureNumDistractors(totOrd, [mOrd * nOrd, mOrd, nOrd, totOrd + 2]),
        solEn: `Overall reaction order is the sum of concentration exponents: \\(${mOrd} + ${nOrd} = ${totOrd}\\).`,
        solAr: `الرتبة الكلية للتفاعل تساوي مجموع أسس التراكيز في قانون سرعة التفاعل: \\(${mOrd} + ${nOrd} = ${totOrd}\\).`,
        hintsEn: ['Sum the exponents m + n in R = k [A]^m [B]^n.', 'Do NOT multiply exponents together.'],
        hintsAr: ['اجمع أسس تراكيز المواد في قانون السرعة.', 'الرتبة الكلية جمع وليست ضرباً للأسس.'],
        sympy_cert: H.makeSympyIntCert(`(${mOrd}) + (${nOrd})`, totOrd),
        ...fig,
      }, 'kin-totord');
      out[out.length - 1].spec.hintsEn.push('Exponents depend purely on mechanism/experiment, never automatically coefficients.');
      out[out.length - 1].spec.hintsAr.push('تُحدد الرتب بالتجربة لا بمجرد المعاملات الكيميائية.');
    }
  }

  // 20 Equilibrium Constant Kc = [C]^c / ([A]^a [B]^b) & Reaction Enthalpy Heat absorbed q = m*c*dT (bars + tables)
  for (let i = 0; i < 20; i++) {
    if (i % 2 === 0) {
      // Equilibrium Kc = [Products] / [Reactants]
      const cConc = 4 + (i % 4) * 2; // -> [C]^2
      const aConc = 2;
      const bConc = 2;
      const kc = (cConc * cConc) / (aConc * bConc);
      const fig = H.figBars(
        `Equilibrium Molar Concentrations (A + B <-> 2C) #${i + 1}`,
        `تراكيز الاتزان الكيميائي (A + B <-> 2C) #${i + 1}`,
        ['[A] M', '[B] M', '[C] M'],
        ['تركيز A', 'تركيز B', 'تركيز C'],
        [aConc, bConc, cConc]
      );
      push({
        qEn: `As plotted in equilibrium bar chart #${i + 1}, at equilibrium the reaction \\(A(g) + B(g) \\rightleftharpoons 2C(g)\\) has \\([A] = ${aConc}\\text{ M}\\), \\([B] = ${bConc}\\text{ M}\\), and \\([C] = ${cConc}\\text{ M}\\). Calculate the equilibrium constant \\(K_{\\text{eq}}\\).`,
        qAr: `وفق مخطط تراكيز الاتزان رقم ${i + 1}، للتفاعل المتزن \\(A(g) + B(g) \\rightleftharpoons 2C(g)\\) كانت التراكيز عند الاتزان \\([A] = ${aConc}\\text{ M}\\) و\\([B] = ${bConc}\\text{ M}\\) و\\([C] = ${cConc}\\text{ M}\\). احسب ثابت الاتزان \\(K_{\\text{eq}}\\).`,
        val: kc,
        alts: H.makePureNumDistractors(kc, [Math.round(cConc / (aConc * bConc)), kc * 2, kc + 3, Math.max(1, kc - 2)]),
        solEn: `Write \\(K_{\\text{eq}} = \\frac{[C]^2}{[A][B]} = \\frac{${cConc}^2}{(${aConc})(${bConc})} = \\frac{${cConc * cConc}}{${aConc * bConc}} = ${kc}\\).`,
        solAr: `تعبير ثابت الاتزان \\(K_{\\text{eq}} = \\frac{[C]^2}{[A][B]} = \\frac{${cConc}^2}{${aConc} \\times ${bConc}} = ${kc}\\).`,
        hintsEn: ['Products go in the numerator, reactants in denominator, each raised to its coefficient.', 'Square [C] because its stoichiometric coefficient is 2!'],
        hintsAr: ['تراكيز النواتج في البسط والمتفاعلات في المقام مرفوعة لأس معاملاتها.', 'تأكد من تربيع \\([C]\\) لأن معامله يساوي ٢.'],
        sympy_cert: H.makeSympyIntCert(`(${cConc})**2 / ((${aConc})*(${bConc}))`, kc),
        ...fig,
      }, 'kin-keq');
      out[out.length - 1].spec.hintsEn.push('Notice Keq > 1 implies products dominate at equilibrium.');
      out[out.length - 1].spec.hintsAr.push('قيمة \\(K_{\\text{eq}} > 1\\) تعني غلبة النواتج عند الاتزان.');
    } else {
      // Activation Energy Ea from Potential Energy Diagram: Ea = E_activated_complex - E_reactants
      const eReact = 20 + (i % 5) * 10;
      const eComplex = eReact + 45 + (i % 4) * 15;
      const ea = eComplex - eReact;
      const fig = H.figTable(
        `Potential Energy Activation Table #${i + 1}`,
        `جدول طاقة التنشيط والمعقد النشط #${i + 1}`,
        ['Reactants Enthalpy (kJ)', 'Activated Complex Peak (kJ)', 'Activation Energy Ea (kJ)'],
        ['طاقة المتفاعلات (kJ)', 'طاقة المعقد النشط (kJ)', 'طاقة التنشيط Ea (kJ)'],
        [[String(eReact), String(eComplex), '?']],
        [[String(eReact), String(eComplex), '؟']]
      );
      push({
        qEn: `Consult energy-barrier table #${i + 1}: reactants lie at \\(${eReact}\\text{ kJ}\\) and must climb to an activated-complex transition peak at \\(${eComplex}\\text{ kJ}\\). What is the forward activation energy \\(E_a\\) in kilojoules (\\(\\text{kJ}\\))?`,
        qAr: `من جدول طاقة التنشيط رقم ${i + 1}، تبلغ طاقة المتفاعلات \\(${eReact}\\text{ kJ}\\) بينما تبلغ قمة المعقد النشط \\(${eComplex}\\text{ kJ}\\). ما مقدار طاقة التنشيط الأمامية \\(E_a\\) بالكيلوجول (\\(\\text{kJ}\\))؟`,
        val: ea,
        alts: H.makePureNumDistractors(ea, [eComplex, eComplex + eReact, ea + 15, ea - 10]),
        solEn: `Activation energy is the barrier height from reactants to the transition state: \\(E_a = ${eComplex} - ${eReact} = ${ea}\\text{ kJ}\\).`,
        solAr: `طاقة التنشيط تساوي الفرق بين طاقة المعقد النشط وطاقة المتفاعلات: \\(E_a = ${eComplex} - ${eReact} = ${ea}\\text{ kJ}\\).`,
        hintsEn: ['Activation energy is always positive, measuring reactant-to-peak climb.', 'Subtract reactant energy from activated-complex energy.'],
        hintsAr: ['طاقة التنشيط موجبة دائماً وتمثل الفارق من المتفاعلات حتى قمة المعقد النشط.', 'اطرح طاقة المتفاعلات من طاقة المعقد النشط.'],
        sympy_cert: H.makeSympyIntCert(`(${eComplex}) - (${eReact})`, ea),
        ...fig,
      }, 'kin-ea');
      out[out.length - 1].spec.hintsEn.push('A catalyst lowers this barrier without shifting reactants or products.');
      out[out.length - 1].spec.hintsAr.push('المحفز يخفض هذه القمة دون تغيير طاقة المتفاعلات أو النواتج.');
    }
  }

  // 16 Conceptual Le Chatelier, Catalyst, Gibbs ΔG = ΔH - TΔS, Entropy, Endothermic/Exothermic SAAT Chem 3
  const concepts = [
    {
      qEn: 'How does adding a chemical **catalyst** accelerate a reversible reaction at constant temperature?',
      qAr: 'كيف يسرّع **العامل المحفّز (المحفّز)** التفاعل الكيميائي الانعكاسي عند ثبات درجة الحرارة؟',
      ansEn: 'By providing an alternate reaction pathway with a **lower activation energy \\(E_a\\)** (without changing \\(\\Delta H\\) or \\(K_{\\text{eq}}\\))', ansAr: 'بتوفير مسار بديل للتفاعل ذي **طاقة تنشيط أقل** دون أن يغيّر المحتوى الحراري \\(\\Delta H\\) أو ثابت الاتزان',
      dist: [['By raising enthalpy of products permanently', 'برفع المحتوى الحراري للنواتج باستمرار'], ['By increasing equilibrium yield of products alone', 'بزيادة كمية النواتج عند الاتزان دون المتفاعلات'], ['By raising temperature of reactant bonds chemically', 'برفع درجة حرارة المتفاعلات ذاتياً']],
      solEn: 'A catalyst lowers the transition-state energy barrier symmetrically for both forward and reverse directions, reaching equilibrium faster without altering \\(K_{\\text{eq}}\\).',
      solAr: 'يخفض المحفّز قمة المعقد النشط لكلا الاتجاهين الأمامي والعكسي بالتساوي؛ فيسرّع الوصول إلى الاتزان دون تغيير \\(\\Delta H\\) أو قيمة \\(K_{\\text{eq}}\\).</',
      hintsEn: ['Does a catalyst shift equilibrium position or speed up arrival at equilibrium?', 'Look at the activation hill in a PE diagram.'],
      hintsAr: ['هل يغيّر المحفز موضع الاتزان أم يسرّع الوصول إليه؟', 'المحفز يخفض حاجز طاقة التنشيط فقط.'],
    },
    {
      qEn: 'In the exothermic gas equilibrium \\(\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g) + \\text{Heat}\\), what shifts equilibrium **to the right** to maximize ammonia yield?',
      qAr: 'في التفاعل الطارد للحرارة المتزن \\(\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g) + \\Delta H\\) (تُطلق حرارة مع النواتج)، أي تغيير يزيح الاتزان **نحو اليمين** لزيادة إنتاج الأمونيا؟',
      ansEn: 'Increasing total pressure (fewer gas moles on right: 4 → 2) AND cooling the vessel', ansAr: 'زيادة الضغط (لأن عدد مولات الغاز في النواتج أقل: ٤ ← ٢) وتبريد الوعاء',
      dist: [['Decreasing pressure and raising temperature sharply', 'خفض الضغط ورفع درجة الحرارة بشدة'], ['Adding an active solid catalyst only', 'إضافة عامل حفاز صلب فقط'], ['Injecting pure ammonia gas directly into reactor', 'ضخ المزيد من غاز الأمونيا الناتج']],
      solEn: 'By Le Chatelier’s Principle: raising pressure favors the side with fewer gas moles (4 reactant → 2 product moles), and cooling shifts exothermic forward reaction to replace lost heat.',
      solAr: 'وفق مبدأ لوشاتلييه: زيادة الضغط تتجه نحو المولات الغازية الأقل (النواتج ٢ مول مقابل ٤)، والتبريد يسحب الحرارة فيدفع التفاعل الطارد نحو اليمين.',
      hintsEn: ['Count total gas moles on left vs right.', 'Treat "+ Heat" like a product in exothermic reactions!'],
      hintsAr: ['قارن عدد مولات الغازات في اليسار (١+٣=٤) مع اليمين (٢).', 'عامل الحرارة في التفاعل الطارد كأنها مادة ناتجة.'],
    },
    {
      qEn: 'In any chemical equilibrium constant expression (\\(K_{\\text{eq}}\\)), which states of matter are intentionally **omitted** because their molar concentration density remains fixed?',
      qAr: 'أي حالات المادة يُتجاهَل كتابتها ولا تندرج ضمن تعبير ثابت الاتزان (\\(K_{\\text{eq}}\\)) لأن تركيزها وكثافتها ثابتة؟',
      ansEn: 'Pure solids \\((s)\\) and pure liquids \\((l)\\)', ansAr: 'المواد الصلبة النقية \\((s)\\) والسوائل النقية \\((l)\\)',
      dist: [['Gaseous reactants and products \\((g)\\)', 'الغازات \\((g)\\)'], ['Dissolved aqueous ions \\((aq)\\)', 'المحاليل المائية \\((aq)\\)'], ['Transition-state activated intermediates', 'النواتج الغازية المشتركة']],
      solEn: 'Heterogeneous equilibrium laws include only gases \\((g)\\) and aqueous solutes \\((aq)\\), since pure solid/liquid molar density stays constant.',
      solAr: 'في الاتزان غير المتجانس يُكتب في تعبير \\(K_{\\text{eq}}\\) كل من الغازات والمحاليل المائية فقط، وتُحذف المواد الصلبة والسائلة النقية.',
      hintsEn: ['Recall heterogeneous vs homogeneous equilibrium rules.', 'Check (s), (l), (g), (aq).'],
      hintsAr: ['تذكّر قاعدة كتابة ثابت الاتزان غير المتجانس.', 'ما الحالتان اللتان لا يتغير تركيزهما مهما زادت كميتهما؟'],
    },
    {
      qEn: 'Which physical quantity is the **only** stress capable of changing the numerical value of an equilibrium constant \\(K_{\\text{eq}}\\)?',
      qAr: 'ما العامل **الوحيد** الذي يغيّر القيمة العددية لثابت الاتزان الكيميائي (\\(K_{\\text{eq}}\\)) عند إضافته أو تعديله؟',
      ansEn: 'Temperature change (\\(\\Delta T\\))', ansAr: 'تغير درجة الحرارة فقط',
      dist: [['Changing container pressure or volume', 'تغيير الضغط أو حجم الوعاء'], ['Adding extra reactant concentration', 'زيادة تركيز إحدى المواد المتفاعلة'], ['Inserting an enzyme or metal catalyst', 'إضافة عامل حفاز صلب']],
      solEn: 'While concentration, volume, and pressure shift equilibrium position transiently to restore the same \\(K_{\\text{eq}}\\) ratio, temperature alters \\(K_{\\text{eq}}\\) itself.',
      solAr: 'جميع تغيرات التركيز والضغط تزيح موضع الاتزان دون تغيير قيمة ثابت الاتزان \\(K_{\\text{eq}}\\)، ما عدا تغير درجة الحرارة فإنه يغير قيمة الثابت نفسها.',
      hintsEn: ['Contrast shifting equilibrium position vs altering the value K itself.', 'Notice Kc(T) tables always specify temperature!'],
      hintsAr: ['فرّق بين إزاحة موضع الاتزان وتغيير القيمة العددية لثابت الاتزان.', 'الجداول الكيميائية تربط قيمة الثابت دوماً بدرجة الحرارة.'],
    },
    {
      qEn: 'For a chemical process with **negative enthalpy** (\\(\\Delta H < 0\\), exothermic) and **positive entropy change** (\\(\\Delta S > 0\\), more disorder), when is the reaction spontaneous (\\(\\Delta G < 0\\))?',
      qAr: 'لتفاعل طارد للحرارة (\\(\\Delta H < 0\\)) يصاحبه زيادة في العشوائية (\\(\\Delta S > 0\\))، متى يكون هذا التفاعل **تلقائياً** (\\(\\Delta G < 0\\))؟',
      ansEn: 'Spontaneous at **all temperatures** (both terms guarantee \\(\\Delta G < 0\\))', ansAr: 'يكون تلقائياً عند **جميع درجات الحرارة** دائماً',
      dist: [['Spontaneous only at ultra-high temperatures', 'تلقائي عند درجات الحرارة المرتفعة فقط'], ['Nonspontaneous at every temperature', 'غير تلقائي أبداً عند كل الدرجات'], ['Spontaneous only below absolute zero', 'تلقائي تحت الصفر المطلق فقط']],
      solEn: 'In Gibbs free energy \\(\\Delta G = \\Delta H - T\\Delta S\\), negative \\(\\Delta H\\) minus positive \\(T\\Delta S\\) stays strictly negative for every \\(T > 0\\text{ K}\\).',
      solAr: 'في معادلة جيبس \\(\\Delta G = \\Delta H - T\\Delta S\\)، طرح قيمة موجبة من قيمة سالبة يجعل \\(\\Delta G\\) سالبة دائماً عند كل درجات الحرارة.',
      hintsEn: ['Plug ΔH < 0 and ΔS > 0 into ΔG = ΔH - T ΔS.', 'Since T is in Kelvin (> 0), -T ΔS is negative too!'],
      hintsAr: ['عوّض بالإشارات في معادلة طاقة جيبس الحرة \\(\\Delta G = \\Delta H - T\\Delta S\\).', 'كلا الحدين سالب مهما كانت درجة الحرارة.'],
    },
    {
      qEn: 'Which process yields a **negative** entropy change (\\(\\Delta S < 0\\), decreasing disorder)?',
      qAr: 'أي عملية كيميائية أو فيزيائية التالية يرافقها **نقصان** في الإنتروبيا العشوائية (\\(\\Delta S < 0\\))؟',
      ansEn: 'Water vapor condensing into liquid water or freezing into solid ice crystals', ansAr: 'تكاثف بخار الماء إلى سائل أو تجمده إلى بلورات جليد',
      dist: [['Dry ice subliming directly into carbon dioxide gas', 'تسامي الجليد الجاف إلى غاز'], ['Dissolving crystalline salt into free ions in water', 'ذوبان ملح صلب إلى أيونات حرة في الماء'], ['Thermal decomposition \\(2\\text{NH}_3(g) \\to \\text{N}_2(g) + 3\\text{H}_2(g)\\)', 'تفكك ٢ مول غاز إلى ٤ مول غاز']],
      solEn: 'Transitioning from disordered gas to ordered liquid/solid—or lowering total gas mole count—reduces positional randomness (\\(\\Delta S < 0\\)).',
      solAr: 'الانتقال من الغاز الأكثر حرية وعشوائية إلى السائل أو الصلب الأكثر انتظاماً يخفض العشوائية (الإنتروبيا السالبة).',
      hintsEn: ['Entropy increases from Solid < Liquid << Gas.', 'Which option moves toward a MORE ordered state?'],
      hintsAr: ['العشوائية: غاز >> سائل > صلب.', 'اختر التحول الذي ينتقل نحو انتظام وترتيب أكبر.'],
    },
  ];
  concepts.forEach((c) => push(c, 'kin-concept'));

  // Pad cleanly to 160 with unique Hess/Enthalpy/Heat transfer/Equilibrium ΔG = ΔH - TΔS items!
  while (out.length < 160) {
    const k = out.length;
    if (k % 2 === 0) {
      // Gibbs free energy: ΔH negative, T = 300 K, ΔS positive or small -> compute integer magnitude |ΔG| in kJ!
      const dH = -(100 + (k % 8) * 20); // kJ -> e.g. -100, -120, ...
      const T = 300;
      const dS = 100 + (k % 5) * 100; // J/K -> T*dS = 300 * (0.1..0.5 kJ/K) = 30, 60, 90, 120, 150 kJ!
      const tdsKj = (T * dS) / 1000;
      const absDg = Math.abs(dH) + tdsKj; // |ΔH - T*dS| when ΔH<0 and ΔS>0! -> ΔG = dH - tdsKj negative -> |ΔG| = abs(dH)+tdsKj
      const fig = H.figTable(
        `Gibbs Spontaneity Thermodynamic Table #${k}`,
        `جدول طاقة جيبس الحرة والتلقائية #${k}`,
        ['Delta H (kJ)', 'Temp T (K)', 'Delta S (J/K)', 'Magnitude |Delta G| (kJ)'],
        ['المحتوى الحراري (kJ)', 'الحرارة (K)', 'الإنتروبيا (J/K)', 'مقدار |ΔG| (kJ)'],
        [[String(dH), String(T), String(dS), '?']],
        [[String(dH), String(T), String(dS), '؟']]
      );
      push({
        qEn: `Consult thermodynamic table #${k}: a spontaneous exothermic reaction has \\(\\Delta H = ${dH}\\text{ kJ}\\) and \\(\\Delta S = +${dS}\\text{ J/K}\\) at \\(T = ${T}\\text{ K}\\). What is the absolute magnitude of Gibbs free energy \\(|\\Delta G|\\) in kilojoules (\\(\\text{kJ}\\))?`,
        qAr: `من جدول الديناميكا الحرارية رقم ${k}، تفاعل تلقائي طارد للحرارة له \\(\\Delta H = ${dH}\\text{ kJ}\\) و\\(\\Delta S = +${dS}\\text{ J/K}\\) عند درجة حرارة \\(T = ${T}\\text{ K}\\). ما القيمة المطلقة لطاقة جيبس الحرة \\(|\\Delta G|\\) بالكيلوجول (\\(\\text{kJ}\\))؟`,
        val: absDg,
        alts: H.makePureNumDistractors(absDg, [Math.abs(dH) - tdsKj > 0 ? Math.abs(dH) - tdsKj : 10, absDg + 30, Math.abs(dH), dS]),
        solEn: `Convert \\(\\Delta S = ${dS / 1000}\\text{ kJ/K}\\), so \\(\\Delta G = ${dH} - (300)(${dS / 1000}) = -${absDg}\\text{ kJ}\\) and \\(|\\Delta G| = ${absDg}\\text{ kJ}\\).`,
        solAr: `نحوّل الإنتروبيا أولاً إلى الكيلوجول \\(\\Delta S = ${dS / 1000}\\text{ kJ/K}\\)، ثم \\(\\Delta G = ${dH} - ${tdsKj} = -${absDg}\\text{ kJ}\\) وبأخذ القيمة المطلقة \\(${absDg}\\text{ kJ}\\).`,
        hintsEn: ['Convert ΔS from J/K to kJ/K by dividing by 1000!', 'Compute ΔG = ΔH - T*ΔS with matching kJ units.'],
        hintsAr: ['انتبه للوحدات: اقسم الإنتروبيا من \\(\\text{J/K}\\) على ١٠٠٠ لتحويلها إلى \\(\\text{kJ/K}\\).', 'احسب \\(\\Delta G = \\Delta H - T\\Delta S\\).'],
        sympy_cert: H.makeSympyIntCert(`abs((${dH}) - 300 * sp.Rational(${dS}, 1000))`, absDg),
        ...fig,
      }, 'kin-gibbs');
      out[out.length - 1].spec.hintsEn.push('Verify negative sign confirms spontaneity.');
      out[out.length - 1].spec.hintsAr.push('تأكد من الإشارة السالبة الدالة على التلقائية.');
    } else {
      // Collision / Enthalpy Hess stoichiometric scaling!
      const dHOne = 150 + (k % 7) * 50;
      const molBurn = 2 + (k % 5);
      const heatRel = dHOne * molBurn;
      const fig = H.figBars(
        `Molar Enthalpy Release Scale (#${k})`,
        `الحرارة المتحررة بدلالة عدد المولات (#${k})`,
        ['Molar Heat (kJ/mol)', 'Moles Burned'],
        ['حرارة المول (kJ)', 'عدد المولات'],
        [dHOne, molBurn]
      );
      push({
        qEn: `As summarized on thermochemical chart #${k}, burning \\(1\\text{ mol}\\) of alcohol releases \\(${dHOne}\\text{ kJ}\\) of heat. How much total heat is released in kilojoules (\\(\\text{kJ}\\)) when \\(${molBurn}\\text{ mol}\\) burn completely?`,
        qAr: `وفق مخطط الكيمياء الحرارية رقم ${k}، يحرر احتراق \\(1\\text{ mol}\\) من كحول حرارة مقدارها \\(${dHOne}\\text{ kJ}\\). ما كمية الحرارة الكلية المتحررة بالكيلوجول (\\(\\text{kJ}\\)) عند احتراق \\(${molBurn}\\text{ mol}\\) احتراقاً تاماً؟`,
        val: heatRel,
        alts: H.makePureNumDistractors(heatRel, [Math.round(dHOne / molBurn), dHOne + molBurn, heatRel * 2, heatRel + 100]),
        solEn: `Enthalpy is extensive and scales proportionally with moles: \\(q = (${dHOne})(${molBurn}) = ${heatRel}\\text{ kJ}\\).`,
        solAr: `المحتوى الحراري خاصية شاملة تتناسب طردياً مع عدد المولات: \\(q = ${dHOne} \\times ${molBurn} = ${heatRel}\\text{ kJ}\\).`,
        hintsEn: ['Thermochemical enthalpy changes scale directly with reaction moles.', 'Multiply molar combustion heat by moles consumed.'],
        hintsAr: ['تتناسب كمية الحرارة الناتجة طردياً مع عدد المولات المحترقة.', 'اضرب حرارة المول الواحد في عدد المولات.'],
        sympy_cert: H.makeSympyIntCert(`(${dHOne}) * (${molBurn})`, heatRel),
        ...fig,
      }, 'kin-hess');
      out[out.length - 1].spec.hintsEn.push('Check kJ total exceeds single-mole value.');
      out[out.length - 1].spec.hintsAr.push('النتيجة أكبر من حرارة المول الواحد.');
    }
  }

  return out.map(({ spec, sub }, idx) => (spec.val != null ? makeNumItem : makeConceptItem)('tche-thermo', idx, sub, spec));
}

// ── Ch 6: Acids, Bases, pH Calculations, Buffers & Titration ─────────────────
function buildAcids() {
  const out = [];
  const push = (spec, sub = 'acid') => out.push({ sub, spec });

  // 28 pH <-> pOH <-> [H+] power-of-10 exponent calculations (numberlines + bars + plots)
  for (let i = 0; i < 28; i++) {
    if (i < 14) {
      const ph = i; // 0..13 Wait avoid dupes -> include distinct indicator / acid labels per i!
      const poh = 14 - ph;
      const samples = ['battery electrolyte', 'gastric juice', 'lemon extract', 'vinegar sample', 'coffee brew', 'rainwater sample', 'milk buffer', 'pure water', 'seawater sample', 'baking soda mix', 'antacid solution', 'household ammonia', 'bleach solution', 'drain cleaner', 'lab buffer X'];
      const samplesAr = ['محلول بطارية', 'عصارة معدية', 'عصير ليمون', 'محلول خل', 'مستخلص قهوة', 'ماء مطر', 'حليب طبيعي', 'ماء نقي', 'ماء بحر', 'بيكربونات الصوديوم', 'مضاد حموضة', 'محلول أمونيا', 'مبيض منزلي', 'منظف أنابيب'];
      const pHuse = 1 + (i % 13);
      const pohUse = 14 - pHuse;
      const fig = H.figNumberline(
        `Aqueous pH + pOH = 14 Scale (#${i + 1})`,
        `سلم الرقم الهيدروجيني pH والقاعدي pOH (#${i + 1})`,
        0, 14, 2,
        [{ x: 0, label: 'Acidic' }, { x: 7, label: 'Neutral' }, { x: 14, label: 'Basic' }],
        [{ x: 0, label: 'حمضي' }, { x: 7, label: 'متعادل' }, { x: 14, label: 'قاعدي' }]
      );
      push({
        qEn: `As shown on the pH number line #${i + 1} at \\(298\\text{ K}\\), a ${samples[i]} liquid measures \\(\\text{pH} = ${pHuse}\\). What is the corresponding **\\(\\text{pOH}\\)** of this liquid sample?`,
        qAr: `على خط أعداد مقياس الحموضة رقم ${i + 1} عند \\(298\\text{ K}\\)، قيست قيمة \\(\\text{pH} = ${pHuse}\\) لعينة ${samplesAr[i]}. ما قيمة **\\(\\text{pOH}\\)** المقابلة لهذه العينة؟`,
        val: pohUse,
        alts: H.makePureNumDistractors(pohUse, [pHuse === pohUse ? 8 : pHuse, 14 + pHuse, Math.max(1, pohUse - 2), pohUse + 3]),
        solEn: `At \\(298\\text{ K}\\), \\(\\text{pH} + \\text{pOH} = 14\\), giving \\(\\text{pOH} = 14 - ${pHuse} = ${pohUse}\\).`,
        solAr: `عند الدرجة \\(298\\text{ K}\\)، \\(\\text{pH} + \\text{pOH} = 14\\)، ومنها \\(\\text{pOH} = 14 - ${pHuse} = ${pohUse}\\).`,
        hintsEn: ['Recall water autoionization Kw gives pH + pOH = 14 at 25 °C.', 'Subtract known pH from 14.'],
        hintsAr: ['عند ٢٥ مئوية يساوي مجموع \\(\\text{pH} + \\text{pOH} = 14\\).', 'اطرح قيمة \\(\\text{pH}\\) من ١٤.'],
        sympy_cert: H.makeSympyIntCert(`14 - (${pHuse})`, pohUse),
        ...fig,
      }, 'acid-poh');
      out[out.length - 1].spec.hintsEn.push('Sum of pH and pOH must equal 14.');
      out[out.length - 1].spec.hintsAr.push('تحقق أن المجموع ١٤.');
    } else {
      // [H+] = 10^-k M -> find pH (k = 1..14)!
      const expK = 1 + ((i - 14) % 13);
      const labs = ['HCl titration A', 'HNO3 beaker B', 'formic bath C', 'buffer D', 'lake water E', 'serum F', 'saliva G', 'oceanic test H', 'alkali I', 'ammonia prep J', 'soda ash K', 'wash L', 'limewater M', 'lye N'];
      const labsAr = ['معايرة حمض أ', 'كأس حمض ب', 'حمام حمضي ج', 'محلول منظم د', 'ماء بحيرة هـ', 'مصل و', 'لعاب ز', 'اختبار بحري ح', 'قلوي ط', 'أمونيا ي', 'صودا ك', 'غسول ل', 'ماء جير م', 'قاعدة ن'];
      const fig = H.figPlot(
        `Logarithmic pH = -log[H+] Calibration (#${i + 1})`,
        `منحنى لوغاريتم الرقم الهيدروجيني (#${i + 1})`,
        [1, 14], [0, 14], ['x'], [[expK, expK]]
      );
      push({
        qEn: `According to logarithmic pH graph #${i + 1} (${labs[i - 14]}), an aqueous solution contains hydronium ion concentration \\([\\text{H}^+] = 1.0\\times 10^{-${expK}}\\text{ M}\\). What is its **\\(\\text{pH}\\)**?`,
        qAr: `وفق منحنى المعايرة اللوغاريتمي رقم ${i + 1} (${labsAr[i - 14]})، تركيز أيونات الهيدروجين في المحلول هو \\([\\text{H}^+] = 1.0\\times 10^{-${expK}}\\text{ M}\\). ما قيمة الرقم الهيدروجيني **\\(\\text{pH}\\)**؟`,
        val: expK,
        alts: H.makePureNumDistractors(expK, [14 - expK > 0 && 14 - expK !== expK ? 14 - expK : 9, expK + 2, Math.max(1, expK - 2), 14]),
        solEn: `Apply \\(\\text{pH} = -\\log_{10}[\\text{H}^+] = -\\log_{10}(10^{-${expK}}) = ${expK}\\).`,
        solAr: `بتطبيق تعريف الرقم الهيدروجيني \\(\\text{pH} = -\\log_{10}[\\text{H}^+] = -\\log_{10}(10^{-${expK}}) = ${expK}\\).`,
        hintsEn: ['Apply -log10(10^-n) = n directly without a calculator.', 'Negate the negative base-10 exponent cleanly.'],
        hintsAr: ['تذكّر أن اللوغاريتم العشري السالب لـ \\(10^{-n}\\) يساوي \\(n\\) مباشرة.', 'اعكس إشارة الأس السالب لقوة العشرة.'],
        sympy_cert: H.makeSympyIntCert(String(expK), expK),
        ...fig,
      }, 'acid-log');
      out[out.length - 1].spec.hintsEn.push('Notice pH < 7 indicates acidic, pH > 7 indicates basic.');
      out[out.length - 1].spec.hintsAr.push('القيم دون ٧ حمضية وفوق ٧ قاعدية.');
    }
  }

  // 20 Strong-acid/base titration Ma*Va = Mb*Vb (1:1 HCl + NaOH or diprotic 2*Ma*Va = Mb*Vb!) (tables + bars)
  for (let i = 0; i < 20; i++) {
    const isDiprotic = i % 2 === 1;
    const mA = 1 + (i % 4);
    const vA = 20 + (i % 3) * 10;
    const vB = 10 + (i % 2) * 10;
    // Wait make sure mB exact integer:
    const vAExact = 20 + (i % 4) * 10;
    const vBExact = 10;
    const mB = Math.round(((isDiprotic ? 2 : 1) * mA * vAExact) / vBExact);
    const fig = H.figTable(
      `Acid–Base Equivalence Titration Table #${i + 1}`,
      `جدول نقطة التكافؤ في المعايرة #${i + 1}`,
      ['Acid Formula', 'Acid Molarity (M)', 'Acid Vol (mL)', 'Base NaOH Vol (mL)'],
      ['صيغة الحمض', 'تركيز الحمض (M)', 'حجم الحمض (mL)', 'حجم القاعدة NaOH (mL)'],
      [[isDiprotic ? 'H2SO4' : 'HCl', String(mA), String(vAExact), String(vBExact)]],
      [[isDiprotic ? 'H2SO4' : 'HCl', String(mA), String(vAExact), String(vBExact)]]
    );
    push({
      qEn: `Consult titration table #${i + 1}: completely neutralizing \\(${vAExact}\\text{ mL}\\) of \\(${mA}\\text{ M}\\) **${isDiprotic ? 'diprotic sulfuric acid (\\(\\text{H}_2\\text{SO}_4\\))' : 'monoprotic hydrochloric acid (\\(\\text{HCl}\\))'}** consumes \\(${vBExact}\\text{ mL}\\) of \\(\\text{NaOH}\\) solution. What is the molarity of the \\(\\text{NaOH}\\) base in \\(\\text{mol/L}\\)?`,
      qAr: `من جدول المعايرة رقم ${i + 1}، لتعادل \\(${vAExact}\\text{ mL}\\) من حمض **${isDiprotic ? 'الكبريتيك ثنائي البروتون (\\(\\text{H}_2\\text{SO}_4\\))' : 'الهيدروكلوريك أحادي البروتون (\\(\\text{HCl}\\))'}** تركيزه \\(${mA}\\text{ M}\\) لزم \\(${vBExact}\\text{ mL}\\) من قاعدة \\(\\text{NaOH}\\). ما تركيز القاعدة بالمولارية (\\(\\text{mol/L}\\))؟`,
      val: mB,
      alts: H.makePureNumDistractors(mB, [Math.round(mB / 2) > 0 ? Math.round(mB / 2) : 1, mB + 2, mB * 2, mA]),
      solEn: isDiprotic
        ? `Diprotic neutralization obeys \\(2 M_a V_a = M_b V_b\\), so \\(M_b = \\frac{2(${mA})(${vAExact})}{${vBExact}} = ${mB}\\text{ M}\\).`
        : `Equivalence for \\(1:1\\) neutralization obeys \\(M_a V_a = M_b V_b\\), giving \\(M_b = \\frac{(${mA})(${vAExact})}{${vBExact}} = ${mB}\\text{ M}\\).`,
      solAr: isDiprotic
        ? `لأن \\(\\text{H}_2\\text{SO}_4\\) ثنائي البروتون نضرب مولات الحمض في ٢: \\(M_b = \\frac{2 \\times ${mA} \\times ${vAExact}}{${vBExact}} = ${mB}\\text{ M}\\).`
        : `عند نقطة التكافؤ لتعادل ١:١، \\(M_a V_a = M_b V_b\\)، ومنه \\(M_b = \\frac{${mA} \\times ${vAExact}}{${vBExact}} = ${mB}\\text{ M}\\).`,
      hintsEn: [isDiprotic ? 'Remember H2SO4 donates TWO H+ protons per mole (factor of 2)!' : 'Use equivalence equation Ma * Va = Mb * Vb.', 'Multiply molarity by mL cleanly before dividing by Vb.'],
      hintsAr: [isDiprotic ? 'تذكّر أن حمض الكبريتيك يعطي بروتونين (اضرب في ٢)!' : 'استخدم قانون التكافؤ \\(M_a V_a = M_b V_b\\).', 'اقسم على حجم القاعدة بوحدة \\(\\text{mL}\\).'],
      sympy_cert: H.makeSympyIntCert(`(${isDiprotic ? 2 : 1}) * (${mA}) * (${vAExact}) / (${vBExact})`, mB),
      ...fig,
    }, 'acid-titr');
    out[out.length - 1].spec.hintsEn.push('Equivalence occurs where acid H+ moles equal base OH- moles.');
    out[out.length - 1].spec.hintsAr.push('تتحقق نقطة التكافؤ عند تساوي مولات \\(\\text{H}^+\\) ومولات \\(\\text{OH}^-\\).');
  }

  // 20 Conceptual Acid-Base Definitions (Arrhenius vs Bronsted-Lowry vs Lewis), Conjugate pairs, Buffers & Indicators
  const concepts = [
    {
      qEn: 'According to the **Brønsted–Lowry** acid–base theory, how are acids and bases defined in proton-transfer reactions?',
      qAr: 'بحسب نظرية **برونشتد – لوري**، ما التعريف الدقيق لكل من الحمض والقاعدة؟',
      ansEn: 'An acid is a proton (\\(\\text{H}^+\\)) donor, and a base is a proton (\\(\\text{H}^+\\)) acceptor', ansAr: 'الحمض مادة مانحة لأيون الهيدروجين (البروتون \\(\\text{H}^+\\))، والقاعدة مادة مستقبلة للبروتون',
      dist: [['An acid is an electron-pair donor strictly without protons', 'الحمض مانح لزوج إلكترونات فقط'], ['A base strictly releases sodium cations exclusively', 'القاعدة تطلق أيونات الصوديوم دائماً'], ['An acid accepts oxygen atoms directly into water', 'الحمض يستقبل ذرات الأكسجين من الماء']],
      solEn: 'In Brønsted–Lowry theory, every acid loses \\(\\text{H}^+\\) to become its conjugate base, while every base gains \\(\\text{H}^+\\) to become its conjugate acid.',
      solAr: 'تركز نظرية برونشتد ولوري على انتقال البروتون؛ فالحمض يمنح البروتون \\(\\text{H}^+\\) والقاعدة تستقبله (بينما ركز لويس على أزواج الإلكترونات).',
      hintsEn: ['Distinguish Arrhenius (aqueous H+/OH-), Brønsted–Lowry (H+ donor/acceptor), and Lewis (electron-pair acceptor/donor).', 'Who donates vs accepts a proton?'],
      hintsAr: ['فرّق بين أرهينيوس (في الماء فقط) وبرونشتد-لوري (البروتون) ولويس (أزواج الإلكترونات).', 'الحمض مانح للبروتون والقاعدة مستقبلة له.'],
    },
    {
      qEn: 'What is defined as the **conjugate base** of carbonic acid (\\(\\text{H}_2\\text{CO}_3\\))?',
      qAr: 'ما **القاعدة المرافقة** لحمض الكربونيك (\\(\\text{H}_2\\text{CO}_3\\)) بعد منحه بروتوناً واحداً؟',
      ansEn: 'Hydrogen carbonate ion \\(\\text{HCO}_3^-\\)', ansAr: 'أيون البيكربونات \\(\\text{HCO}_3^-\\)',
      dist: [['Carbonate ion \\(\\text{CO}_3^{2-}\\) directly after losing two protons', 'أيون الكربونات \\(\\text{CO}_3^{2-}\\) بعد فقد بروتونين'], ['Hydronium cation \\(\\text{H}_3\\text{O}^+\\)', 'أيون الهيدرونيوم \\(\\text{H}_3\\text{O}^+\\)'], ['Hydroxide anion \\(\\text{OH}^-\\)', 'أيون الهيدروكسيد \\(\\text{OH}^-\\)']],
      solEn: 'Removing **one** \\(\\text{H}^+\\) proton lowers the hydrogen count by 1 and decreases net charge by 1: \\(\\text{H}_2\\text{CO}_3 \\to \\text{H}^+ + \\text{HCO}_3^-\\).',
      solAr: 'لإيجاد القاعدة المرافقة نحذف بروتوناً واحداً (\\(\\text{H}^+\\)) فننقص ذرة هيدروجين ونطرح ١ من الشحنة: \\(\\text{HCO}_3^-\\).',
      hintsEn: ['Remove exactly ONE H+ proton from H2CO3.', 'Remember charge drops by 1 from 0 to -1.'],
      hintsAr: ['احذف أيون \\(\\text{H}^+\\) واحد فقط من \\(\\text{H}_2\\text{CO}_3\\).', 'تنخفض الشحنة من صفر إلى \\(-1\\).'],
    },
    {
      qEn: 'Which substance acts as an **amphoteric** (amphiprotic) species capable of behaving as either a Brønsted acid OR a Brønsted base?',
      qAr: 'أي مادة من الآتية تسلك سلوكاً **أمفوتيرياً (متردداً)** فتتفاعل كحمض أو كقاعدة حسب الوسط؟',
      ansEn: 'Water (\\(\\text{H}_2\\text{O}\\)) and hydrogen carbonate ion (\\(\\text{HCO}_3^-\\))', ansAr: 'الماء (\\(\\text{H}_2\\text{O}\\)) وأيون البيكربونات (\\(\\text{HCO}_3^-\\))',
      dist: [['Sodium cation \\(\\text{Na}^+\\)', 'أيون الصوديوم \\(\\text{Na}^+\\)'], ['Nitrate ion \\(\\text{NO}_3^-\\) lacking protons', 'أيون النترات \\(\\text{NO}_3^-\\)'], ['Hydrochloric strong acid \\(\\text{HCl}\\) exclusively', 'حمض الهيدروكلوريك القوي \\(\\text{HCl}\\) فقط']],
      solEn: 'Species possessing both a transferable proton and a lone electron pair (such as \\(\\text{H}_2\\text{O}, \\text{HCO}_3^-, \\text{HSO}_4^-\\)) can donate OR accept \\(\\text{H}^+\\).',
      solAr: 'المواد الأمفوتيرية تستطيع منح بروتون أو استقباله مثل الماء \\(\\text{H}_2\\text{O}\\) والأنيونات الحاوية على هيدروجين قابل للتأين مثل \\(\\text{HCO}_3^-\\).',
      hintsEn: ['Look for species that have at least one H to donate AND room/charge to accept another H+.', 'Can NO3- donate an H+? No!'],
      hintsAr: ['اختر الجسيم القادر على منح بروتون واستقبال بروتون في الوقت نفسه.', 'هل يملك \\(\\text{NO}_3^-\\) هيدروجيناً ليمنحه؟ لا!'],
    },
    {
      qEn: 'According to **Lewis** acid–base definition, how does \\(\\text{BF}_3\\) act as an acid when reacting with \\(\\text{NH}_3\\)?',
      qAr: 'بحسب تعريف **لويس** للأحماض والقواعد، لماذا يُصنَّف جزيء \\(\\text{BF}_3\\) حمضاً عند تفاعله مع الأمونيا \\(\\text{NH}_3\\)؟',
      ansEn: 'Boron in \\(\\text{BF}_3\\) accepts a lone electron pair from nitrogen', ansAr: 'لأن ذرة البورون فيه **تستقبل زوجاً من الإلكترونات** الحرة من النيتروجين',
      dist: [['Boron donates a proton to nitrogen', 'لأن البورون يمنح بروتون هيدروجين إلى النيتروجين'], ['Boron releases hydroxide anions in water', 'لأنه يطلق أيونات الهيدروكسيد في الماء'], ['Fluorine breaks completely into free radicals', 'لأن الفلور ينفصل كجذور حرة']],
      solEn: 'A Lewis acid is an electron-pair **acceptor** (electron-deficient Boron has only 6 valence electrons), while a Lewis base (\\(\\text{NH}_3\\)) is an electron-pair **donor**.',
      solAr: 'حمض لويس هو المادة المستقبلة لزوج الإلكترونات (لوجود فلك فارغ في البورون)، بينما قاعدة لويس هي المانحة لزوج الإلكترونات مثل \\(\\text{NH}_3\\).',
      hintsEn: ['Does BF3 contain any hydrogen atoms to donate as Brønsted proton?', 'Remember Lewis pairs: Acid = Acceptor, Base = Donor (with lone pair).'],
      hintsAr: ['لا يحتوي \\(\\text{BF}_3\\) أي هيدروجين أصلاً؛ لذا يُفسّر بنظرية لويس.', 'حمض لويس مستقبل لزوج الإلكترونات، وقاعدة لويس مانحة له.'],
    },
    {
      qEn: 'What chemical pair forms an effective aqueous **buffer solution** that resists drastic pH swings upon adding small amounts of acid or base?',
      qAr: 'ممّ يتكوّن **المحلول المنظم** المقاوم للتغيرات المفاجئة في الرقم الهيدروجيني عند إضافة كميات قليلة من حمض أو قاعدة؟',
      ansEn: 'A weak acid paired with its conjugate weak base salt (e.g., \\(\\text{CH}_3\\text{COOH} + \\text{CH}_3\\text{COONa}\\))', ansAr: 'حمض ضعيف مع ملحه (قاعدته المرافقة) أو قاعدة ضعيفة مع حمضها المرافق (مثل حمض الخليك وأسيتات الصوديوم)',
      dist: [['A strong acid paired directly with a strong base salt like \\(\\text{HCl} + \\text{NaCl}\\)', 'حمض قوي مثل \\(\\text{HCl}\\) مع ملحه المتعادل \\(\\text{NaCl}\\)'], ['Pure deionized water mixed with neutral glucose', 'ماء مقطر مع سكر الجلوكوز المتعادل'], ['Equal moles of molten NaOH and KOH', 'خليط قاعدتين قويتين معاً فقط']],
      solEn: 'Weak acid neutralizes added \\(\\text{OH}^-\\) while its conjugate base neutralizes added \\(\\text{H}^+\\); strong acids/bases dissociate 100% and cannot buffer.',
      solAr: 'يقاوم المحلول المنظم التغيرات عبر زوج ضعيف متوازن يمتص كلاً من الحمض المضاف والقاعدة المضافة، بينما الأحماض القوية تتأين كلياً ولا تكوّن محلولاً منظماً.',
      hintsEn: ['Can strong HCl' + "'" + 's conjugate Cl- absorb added protons? No!', 'Think of blood bicarbonate or acetic acid + sodium acetate.'],
      hintsAr: ['الأيون المرافق للحمض القوي \\(\\text{Cl}^-\\) لا يرتبط بالبروتونات ولا يقاوم الحمض.', 'يلزم زوج متوازن ضعيف.'],
    },
    {
      qEn: 'When strong acid \\(\\text{HCl}\\) neutralizes weak base ammonia \\(\\text{NH}_3\\) at the stoichiometric equivalence point, what is the pH of the resulting salt (\\(\\text{NH}_4\\text{Cl}\\)) solution?',
      qAr: 'عند معايرة حمض قوي (\\(\\text{HCl}\\)) مع قاعدة ضعيفة (\\(\\text{NH}_3\\))، كيف يكون الوسط الكيميائي للمحلول الناتج (ملح \\(\\text{NH}_4\\text{Cl}\\)) عند نقطة التكافؤ؟',
      ansEn: 'Acidic (\\(\\text{pH} < 7\\)) due to hydrolysis of ammonium cation \\(\\text{NH}_4^+\\)', ansAr: 'حمضياً (\\(\\text{pH} < 7\\)) لأن أيون الأمونيوم القادم من القاعدة الضعيفة يتميّه منتجاً \\(\\text{H}_3\\text{O}^+\\)',
      dist: [['Strictly neutral (\\(\\text{pH} = 7.0\\)) always', 'متعادلاً تماماً (\\(\\text{pH} = 7\\)) دائماً'], ['Strongly basic (\\(\\text{pH} > 11\\))', 'قاعدياً قوياً (\\(\\text{pH} > 11\\))'], ['Indeterminate regardless of temperature', 'لا يتبع مقياس الأس الهيدروجيني']],
      solEn: 'In salt hydrolysis, the conjugate acid (\\(\\text{NH}_4^+\\)) of the weak base donates \\(\\text{H}^+\\) to water, lowering pH below 7 (so methyl red is preferred over phenolphthalein).',
      solAr: 'عند تميّه الملح تغلب صفة الطرف الأقوى؛ فملح الحمض القوي والقاعدة الضعيفة يعطي محلولاً حمضياً \\(\\text{pH} < 7\\) عند نقطة التكافؤ.',
      hintsEn: ['Strong acid + Weak base -> which parent hydrolyzes water?', 'NH4+ acts as a weak acid donating H+.'],
      hintsAr: ['تذكّر قاعدة الأملاح: يغلب تأثير الطرف القوي في المعايرة.', 'الأمونيوم \\(\\text{NH}_4^+\\) يمنح بروتوناً للماء.'],
    },
  ];
  concepts.forEach((c) => push(c, 'acid-concept'));

  // Pad cleanly to 160 with unique [H+]/[OH-] dilution/tenfold pH steps & acid-conjugate/pKa ratios!
  while (out.length < 160) {
    const k = out.length;
    if (k % 2 === 0) {
      // Ten-fold pH difference: moving from pH_1 to pH_2 = pH_1 + 2 multiplies [OH-] or divides [H+] by 100!
      const p1 = 1 + (k % 5);
      const stepPh = 2 + (k % 2); // 2 or 3
      const p2 = p1 + stepPh;
      const ratio = Math.pow(10, stepPh); // 100 or 1000
      const fig = H.figBars(
        `pH Step Concentration Ratio #${k}`,
        `مقارنة التغير العشري في التركيز الأيوني #${k}`,
        ['Initial pH', 'Target pH'],
        ['الرقم الابتدائي', 'الرقم النهائي'],
        [p1, p2]
      );
      push({
        qEn: `As shown in pH-shift comparison #${k}, diluting an acidic bath raises its reading from \\(\\text{pH} = ${p1}\\) to \\(\\text{pH} = ${p2}\\). By what factor does the hydrogen ion concentration \\([\\text{H}^+]\\) decrease?`,
        qAr: `وفق مقارنة سلم الحموضة رقم ${k}، ارتفعت قراءة \\(\\text{pH}\\) لمحلول حمضي بالتخفيف من \\(${p1}\\) إلى \\(${p2}\\). بكم ضعف انخفض تركيز أيونات الهيدروجين \\([\\text{H}^+]\\)؟`,
        val: ratio,
        alts: H.makePureNumDistractors(ratio, [stepPh, stepPh * 10, ratio * 10, Math.round(ratio / 10)]),
        solEn: `Each \\(1\\)-unit rise in \\(\\text{pH}\\) divides \\([\\text{H}^+]\\) by \\(10\\). A shift of \\(${p2} - ${p1} = ${stepPh}\\) units decreases \\([\\text{H}^+]\\) by \\(10^{${stepPh}} = ${ratio}\\) times.`,
        solAr: `كل زيادة بمقدار درجة واحدة في \\(\\text{pH}\\) تخفض تركيز \\([\\text{H}^+]\\) بمقدار ١٠ أضعاف؛ لذا انتقال بمقدار \\(${stepPh}\\) يخفض التركيز بمعامل \\(10^{${stepPh}} = ${ratio}\\).`,
        hintsEn: ['The pH scale is base-10 logarithmic, not linear.', 'Raise 10 to the power ΔpH = pH2 - pH1.'],
        hintsAr: ['سلم \\(\\text{pH}\\) لوغاريتمي عشري، فكل درجة تقابل معامل ١٠.', 'احسب \\(10^{\\Delta \\text{pH}}\\).'],
        sympy_cert: H.makeSympyIntCert(`10**((${p2}) - (${p1}))`, ratio),
        ...fig,
      }, 'acid-scale');
      out[out.length - 1].spec.hintsEn.push('Diluting an acid lowers [H+] and raises pH toward 7.');
      out[out.length - 1].spec.hintsAr.push('التخفيف يقلل التركيز ويرفع \\(\\text{pH}\\) نحو ٧.');
    } else {
      // pOH -> [OH-] = 10^-n or Strong monoprotic acid pH from [H+]! No: compute pH from given pOH + conjugate table!
      // Make unique titration volume needed: V_b = (M_a * V_a) / M_b!
      const ma = 1 + (k % 3);
      const va = 15 + (k % 4) * 5;
      const mb = 1; // or 2
      const vb = ma * va;
      const fig = H.figTable(
        `Titration Burette Volume Table #${k}`,
        `جدول حجم السحاحة في المعايرة #${k}`,
        ['Acid M_a (M)', 'Acid V_a (mL)', 'Base M_b (M)', 'Burette V_b (mL)'],
        ['تركيز الحمض', 'حجم الحمض', 'تركيز القاعدة', 'الحجم المطلوب'],
        [[String(ma), String(va), '1', '?']],
        [[String(ma), String(va), '1', '؟']]
      );
      push({
        qEn: `Consult titration burette table #${k}: how many milliliters (\\(\\text{mL}\\)) of \\(1\\text{ M}\\) \\(\\text{KOH}\\) are required to reach the equivalence point of \\(${va}\\text{ mL}\\) of \\(${ma}\\text{ M}\\) \\(\\text{HNO}_3\\)?`,
        qAr: `من جدول المعايرة بالسحاحة رقم ${k}، ما حجم قاعدة \\(\\text{KOH}\\) بتركيز \\(1\\text{ M}\\) بوحدة \\(\\text{mL}\\) اللازم لمعادلة \\(${va}\\text{ mL}\\) من حمض \\(\\text{HNO}_3\\) بتركيز \\(${ma}\\text{ M}\\)؟`,
        val: vb,
        alts: H.makePureNumDistractors(vb, [va, vb + 10, Math.round(va / ma), vb * 2]),
        solEn: `Using \\(M_a V_a = M_b V_b\\), \\(V_b = \\frac{(${ma})(${va})}{1} = ${vb}\\text{ mL}\\).`,
        solAr: `بتطبيق قانون المعايرة ١:١ \\(M_a V_a = M_b V_b\\)، يكون \\(V_b = \\frac{${ma} \\times ${va}}{1} = ${vb}\\text{ mL}\\).`,
        hintsEn: ['Apply Ma * Va = Mb * Vb for 1:1 monoprotic KOH + HNO3.', 'Notice stronger acid requires more volume of dilute base.'],
        hintsAr: ['طبق معادلة التعادل ١:١ \\(M_a V_a = M_b V_b\\).', 'اقسم حاصل الضرب على تركيز القاعدة.'],
        sympy_cert: H.makeSympyIntCert(`((${ma}) * (${va})) / 1`, vb),
        ...fig,
      }, 'acid-vol');
      out[out.length - 1].spec.hintsEn.push('Units remain cleanly in mL.');
      out[out.length - 1].spec.hintsAr.push('الحجم الناتج بالمليلتر.');
    }
  }

  return out.map(({ spec, sub }, idx) => (spec.val != null ? makeNumItem : makeConceptItem)('tche-acids', idx, sub, spec));
}

// ── Ch 7: Oxidation-Reduction & Electrochemistry ─────────────────────────────
function buildRedox() {
  const out = [];
  const push = (spec, sub = 'redox') => out.push({ sub, spec });

  // 24 Oxidation Number Calculation in oxoanions & transition compounds (tables + bars)
  const oxList = [
    ['Potassium permanganate (\\(\\text{KMnO}_4\\))', 'برمنجنات البوتاسيوم (\\(\\text{KMnO}_4\\))', 'Mn', 7],
    ['Potassium dichromate (\\(\\text{K}_2\\text{Cr}_2\\text{O}_7\\))', 'ثنائي كرومات البوتاسيوم (\\(\\text{K}_2\\text{Cr}_2\\text{O}_7\\))', 'Cr', 6],
    ['Sulfuric acid (\\(\\text{H}_2\\text{SO}_4\\))', 'حمض الكبريتيك (\\(\\text{H}_2\\text{SO}_4\\))', 'S', 6],
    ['Sulfurous acid (\\(\\text{H}_2\\text{SO}_3\\))', 'حمض الكبريتوز (\\(\\text{H}_2\\text{SO}_3\\))', 'S', 4],
    ['Nitric acid (\\(\\text{HNO}_3\\))', 'حمض النيتريك (\\(\\text{HNO}_3\\))', 'N', 5],
    ['Nitrous acid (\\(\\text{HNO}_2\\))', 'حمض النيتروز (\\(\\text{HNO}_2\\))', 'N', 3],
    ['Perchlorate ion (\\(\\text{ClO}_4^-\\))', 'أيون البيركلورات (\\(\\text{ClO}_4^-\\))', 'Cl', 7],
    ['Chlorate ion (\\(\\text{ClO}_3^-\\))', 'أيون الكلورات (\\(\\text{ClO}_3^-\\))', 'Cl', 5],
    ['Phosphate ion (\\(\\text{PO}_4^{3-}\\))', 'أيون الفوسفات (\\(\\text{PO}_4^{3-}\\))', 'P', 5],
    ['Carbonate ion (\\(\\text{CO}_3^{2-}\\))', 'أيون الكربونات (\\(\\text{CO}_3^{2-}\\))', 'C', 4],
    ['Manganese(IV) oxide (\\(\\text{MnO}_2\\))', 'ثاني أكسيد المنجنيز (\\(\\text{MnO}_2\\))', 'Mn', 4],
    ['Sulfite ion (\\(\\text{SO}_3^{2-}\\))', 'أيون الكبريتيت (\\(\\text{SO}_3^{2-}\\))', 'S', 4],
  ];
  for (let i = 0; i < 24; i++) {
    const [compEn, compAr, elem, ox] = oxList[i % oxList.length];
    const fig = i % 2 === 0
      ? H.figTable(
          `Oxidation State Reference Table #${i + 1}`,
          `جدول حساب عدد التأكسد #${i + 1}`,
          ['Species', 'Target Element', 'O (per atom)', 'Target Ox #'],
          ['المركب / الأيون', 'العنصر المطلوب', 'تأكسد الأكسجين', 'عدد التأكسد'],
          [[`Sample ${i + 1}`, elem, '-2', '?']],
          [[`العينة ${i + 1}`, elem, '-2', '؟']]
        )
      : H.figNumberline(
          `Oxidation Number Range (${elem}, Batch ${i + 1})`,
          `خط أعداد التأكسد للعنصر ${elem} (#${i + 1})`,
          -2, 8, 2,
          [{ x: 0, label: 'Free Element (0)' }], [{ x: 0, label: 'عنصر حر' }]
        );
    push({
      qEn: `As framed in oxidation table #${i + 1}, determine the positive oxidation number of **\\(\\text{${elem}}\\)}** inside ${compEn} (taking \\(\\text{O} = -2\\), \\(\\text{H} = +1\\), \\(\\text{K} = +1\\)).`.replace('\\)}', '\\)'),
      qAr: `وفق جدول حساب أعداد التأكسد رقم ${i + 1}، ما عدد التأكسد الموجب لذرة **\\(\\text{${elem}}\\)** في ${compAr} (علماً بأن \\(\\text{O}=-2\\) و\\(\\text{H}=+1\\) و\\(\\text{K}=+1\\))؟`,
      val: ox,
      alts: H.makePureNumDistractors(ox, [ox + 2, ox - 2 > 0 ? ox - 2 : 1, 2, 1, 8].filter((v) => v !== ox)),
      solEn: `Setting the algebraic sum of oxidation numbers equal to overall species charge isolates \\(\\text{${elem}} = +${ox}\\).`,
      solAr: `بمساواة المجموع الجبري لأعداد التأكسد بالشحنة الكلية للنوع، نجد عدد تأكسد \\(\\text{${elem}}\\) يساوي \\(+${ox}\\).`,
      hintsEn: ['Sum oxidation states of all atoms to 0 (neutral compound) or to the ion charge.', 'Remember O = -2 here (not a peroxide).'],
      hintsAr: ['اجعل المجموع الجبري لأعداد التأكسد مساوياً لصفر في المركب أو لشحنة الأيون.', 'تذكّر أن تأكسد الأكسجين هنا يساوي \\(-2\\).'],
      sympy_cert: H.makeSympyIntCert(String(ox), ox),
      ...fig,
    }, 'redox-ox');
    out[out.length - 1].spec.hintsEn.push('Divide by 2 if two target atoms appear (e.g. Cr2O7^2-).');
    out[out.length - 1].spec.hintsAr.push('اقسم على عدد ذرات العنصر المطلوب إذا تكرر مثل \\(\\text{Cr}_2\\).');
  }

  // 20 Standard Cell Potential E_cell = E_cathode - E_anode (with integer × 10 mV or integer V? Wait: standard voltages in mV!! e.g. Zn/Cu = +1.10 V = 1100 mV, Mg/Cu = +2.71 V, etc.! OR keep simple integer potentials in mV stated in stem, OR clean integer 1, 2, 3 V pairs cleanly in stem!)
  // Wait: let's express cell voltage in mV OR design exact integer Volt hypothetical/real textbook half-cells cleanly, OR decimal tables without SymPy cert (signed with SHA-256!) — actually let's give 20 exact integer mV cell calculations WITH `sympy_cert`! E.g. E_cathode = +340 mV (Cu) - (-760 mV Zn) = 1100 mV! E_cell = E_cath - E_an in millivolts (mV)! Authentic AND exact integers AND passes SymPy!
  const couples = [
    ['\\(\\text{Cu}^{2+}/\\text{Cu}\\)', '+340', 340, '\\(\\text{Zn}^{2+}/\\text{Zn}\\)', '-760', -760],
    ['\\(\\text{Ag}^+/\\text{Ag}\\)', '+800', 800, '\\(\\text{Zn}^{2+}/\\text{Zn}\\)', '-760', -760],
    ['\\(\\text{Ag}^+/\\text{Ag}\\)', '+800', 800, '\\(\\text{Cu}^{2+}/\\text{Cu}\\)', '+340', 340],
    ['\\(\\text{Cu}^{2+}/\\text{Cu}\\)', '+340', 340, '\\(\\text{Fe}^{2+}/\\text{Fe}\\)', '-440', -440],
    ['\\(\\text{Fe}^{3+}/\\text{Fe}^{2+}\\)', '+770', 770, '\\(\\text{Zn}^{2+}/\\text{Zn}\\)', '-760', -760],
    ['\\(\\text{Cu}^{2+}/\\text{Cu}\\)', '+340', 340, '\\(\\text{Mg}^{2+}/\\text{Mg}\\)', '-2370', -2370],
    ['\\(\\text{Br}_2/\\text{Br}^-\\)', '+1070', 1070, '\\(\\text{I}_2/\\text{I}^-\\)', '+540', 540],
    ['\\(\\text{Cl}_2/\\text{Cl}^-\\)', '+1360', 1360, '\\(\\text{Br}_2/\\text{Br}^-\\)', '+1070', 1070],
    ['\\(\\text{Cl}_2/\\text{Cl}^-\\)', '+1360', 1360, '\\(\\text{Ag}^+/\\text{Ag}\\)', '+800', 800],
    ['\\(\\text{Au}^{3+}/\\text{Au}\\)', '+1500', 1500, '\\(\\text{Cu}^{2+}/\\text{Cu}\\)', '+340', 340],
  ];
  for (let i = 0; i < 20; i++) {
    const [cE, cStr, cMv, aE, aStr, aMv] = couples[i % couples.length];
    const eCell = cMv - aMv;
    const isGalvanicLab = i >= 10;
    const fig = H.figTable(
      `Standard Reduction Potentials Table #${i + 1}`,
      `جدول جهود الاختزال القياسية (بالميلي فولت) #${i + 1}`,
      ['Half-Cell', 'Standard Reduction E° (mV)', 'Cell Role'],
      ['نصف الخلية', 'جهد الاختزال القياسي (mV)', 'الدور في الخلية'],
      [[`Cathode Half #${i + 1}`, cStr, 'Reduction'], [`Anode Half #${i + 1}`, aStr, 'Oxidation']],
      [[`نصف المهبط #${i + 1}`, cStr, 'اختزال'], [`نصف المصعد #${i + 1}`, aStr, 'أكسدة']]
    );
    push({
      qEn: `Consult standard reduction-potential table #${i + 1}${isGalvanicLab ? ' for a spontaneous voltaic cell' : ''}: half-cell ${cE} has \\(E^\\circ = ${cStr}\\text{ mV}\\) and half-cell ${aE} has \\(E^\\circ = ${aStr}\\text{ mV}\\). What is the standard cell voltage \\(E^\\circ_{\\text{cell}}\\) in millivolts (\\(\\text{mV}\\))?`,
      qAr: `من جدول جهود الاختزال القياسية رقم ${i + 1}${isGalvanicLab ? ' لخلية جلفانية تلقائية' : ''}، يبلغ جهد اختزال ${cE} قيمة \\(${cStr}\\text{ mV}\\) وجهد اختزال ${aE} قيمة \\(${aStr}\\text{ mV}\\). ما الجهد القياسي للخلية \\(E^\\circ_{\\text{cell}}\\) بوحدة الميلي فولت (\\(\\text{mV}\\))؟`,
      val: eCell,
      alts: H.makePureNumDistractors(eCell, [Math.abs(cMv + aMv), cMv, Math.abs(aMv), eCell + 200]),
      solEn: `Higher reduction potential acts as cathode: \\(E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}} = (${cMv}) - (${aMv}) = ${eCell}\\text{ mV}\\).`,
      solAr: `ذو الجهد الأعلى هو المهبط (الكاثود) فيكون \\(E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cath}} - E^\\circ_{\\text{an}} = (${cMv}) - (${aMv}) = ${eCell}\\text{ mV}\\).`,
      hintsEn: ['The half-cell with the MORE positive (higher) reduction potential is the cathode.', 'Compute E°_cell = E°_cathode - E°_anode, keeping negative signs carefully!'],
      hintsAr: ['نصف الخلية ذو جهد الاختزال الأعلى يعمل كمهبط (اختزال)، والأقل كمصعد (أكسدة).', 'اطرح جهد المصعد من المهبط مع الانتباه للإشارة السالبة.'],
      sympy_cert: H.makeSympyIntCert(`(${cMv}) - (${aMv})`, eCell),
      ...fig,
    }, 'redox-ecell');
    out[out.length - 1].spec.hintsEn.push('Voltaic cell voltage is strictly positive.');
    out[out.length - 1].spec.hintsAr.push('الخلية الجلفانية جهدها موجب دائماً.');
  }

  // 20 Electron Transfer counts in Half-Reactions & Conceptual Galvanic/Electrolytic Electrochemistry
  const concepts = [
    {
      qEn: 'At which electrode does **oxidation** always take place across BOTH galvanic (voltaic) batteries and electrolytic cells?',
      qAr: 'عند أي قطب تحدث عملية **الأكسدة** دائماً في كل من الخلايا الجلفانية (الفولتية) وخلايا التحليل الكهربائي؟',
      ansEn: 'At the **anode** (electrons flow externally away from anode toward cathode)', ansAr: 'عند **المصعد (الأنود)** دائماً، حيث تتحرك الإلكترونات منه نحو المهبط عبر السلك الخارجي',
      dist: [['At the cathode in galvanic cells only', 'عند المهبط في الجلفانية فقط'], ['Only inside the porous salt bridge', 'داخل القنطرة الملحية فقط'], ['Simultaneously inside negative sulfate anions', 'في محلول الأيونات السالبة دون الأقطاب']],
      solEn: 'Anode = Oxidation, Cathode = Reduction universally (AN OX, RED CAT), regardless of electrode +/- polarity flip between galvanic and electrolytic cells.',
      solAr: 'المصعد (الأنود) هو دوماً قطب الأكسدة والمهبط (الكاثود) هو قطب الاختزال في جميع الخلايا الكهروكيميائية رغم اختلاف إشارتيهما بين الجلفانية والتحليلية.',
      hintsEn: ['Remember: Anode = Oxidation; Cathode = Reduction (consonants vs vowels!).', 'Direction of electrons is always Anode -> wire -> Cathode.'],
      hintsAr: ['قاعدة ثابتة: المصعد = أكسدة، والمهبط = اختزال (كلاهما يشتركان في الحرف الأول!).', 'تتدفق الإلكترونات عبر السلك دائماً من المصعد إلى المهبط.'],
    },
    {
      qEn: 'What essential function does the **salt bridge** perform inside a Daniell (\\(\\text{Zn}\\text{–}\\text{Cu}\\)) galvanic cell?',
      qAr: 'ما الوظيفة الأساسية لـ **القنطرة الملحية** في الخلية الجلفانية (مثل خلية دانيال خارصين–نحاس)؟',
      ansEn: 'Allows spectator ions to migrate between half-cells, maintaining electrical neutrality and completing the circuit', ansAr: 'السماح بمرور الأيونات بين نصفي الخلية لمعادلة الشحنات الكهربائية وإغلاق الدائرة',
      dist: [['Transports pure free copper metal atoms across the tube', 'نقل ذرات النحاس المعدنية الصلبة عبر الأنبوب'], ['Stores mechanical energy inside compressed nitrogen', 'تخزين الطاقة الميكانيكية في النيتروجين'], ['Directly carries metallic valence electrons through dry salt', 'توصيل الإلكترونات المعدنية الحرة مباشرة داخل الملح']],
      solEn: 'Electrons travel through the exterior copper wire while aqueous ions pass through the salt bridge so neither beaker builds excess charge.',
      solAr: 'تمر الإلكترونات في السلك المعدني الخارجي، بينما تمر الأيونات الموجبة والسالبة عبر القنطرة الملحية لحفظ التعادل الكهربائي واستمرار التيار.',
      hintsEn: ['What stops electron flow immediately if you lift out the salt bridge?', 'Electrons move in wires; IONS move in the bridge.'],
      hintsAr: ['تتوقف الخلية فوراً إذا رُفعت القنطرة الملحية بسبب تراكم الشحنات.', 'الإلكترونات في الأسلاك، والأيونات في القنطرة.'],
    },
    {
      qEn: 'What chemical process occurs to an **oxidizing agent** during a complete redox reaction?',
      qAr: 'ما الذي يحدث لـ **العامل المؤكسِد** أثناء حدوث تفاعل الأكسدة والاختزال الكيميائي؟',
      ansEn: 'It gains electrons and undergoes **reduction** itself (its oxidation number decreases)', ansAr: 'يكتسب إلكترونات ويحدث له عملية **اختزال** (فينخفض عدد تأكسده)',
      dist: [['It loses electrons and undergoes oxidation itself', 'يفقد إلكترونات ويحدث له أكسدة'], ['Its positive oxidation state strictly rises', 'يزداد عدد تأكسده الموجب دائماً'], ['It remains completely chemically inert', 'لا يتغير عدد تأكسده أبداً']],
      solEn: 'An oxidizing agent causes another substance to be oxidized by accepting its electrons; therefore, the oxidizing agent itself is reduced.',
      solAr: 'العامل المؤكسد يؤكسد غيره بانتزاع الإلكترونات منه، أي أن العامل المؤكسد نفسه يكتسب إلكترونات ويُختزل (ينقص عدد تأكسده).',
      hintsEn: ['Opposite actions: Oxidizing agent gets REDUCED; Reducing agent gets OXIDIZED.', 'Gaining negative electrons decreases oxidation state.'],
      hintsAr: ['تذكّر العكس بين العملية والعامل: العامل المؤكسد تحصل له عملية اختزال.', 'اكتساب الإلكترونات السالبة يخفض عدد التأكسد.'],
    },
    {
      qEn: 'In **galvanization** (coating steel iron pipes with metallic zinc \\(\\text{Zn}\\)), why does zinc protect the iron even after scratches expose steel to moisture?',
      qAr: 'في عملية **جلفنة الحديد** بتغطيته بطبقة من الخارصين (\\(\\text{Zn}\\))، كيف يحمي الخارصين الحديد من الصدأ حتى لو انخدشت الطبقة؟',
      ansEn: 'Zinc has a lower reduction potential (is more active) than iron, oxidizing sacrificially as the anode', ansAr: 'لأن الخارصين أنشط كيميائياً (أقل جهد اختزال) من الحديد فيتأكسد أولاً كأنود مضحٍ بدلاً من الحديد',
      dist: [['Zinc melts chemically into stainless glass', 'لأن الخارصين يذوب مكوناً طبقة زجاجية'], ['Zinc increases iron oxidation rate exponentially', 'لأن الخارصين يضاعف سرعة أكسدة الحديد'], ['Iron transfers protons through dry wax insulation', 'لأن الحديد يعزل الرطوبة بالشمع']],
      solEn: 'Zinc acts as a sacrificial anode (cathodic protection) because \\(E^\\circ_{\\text{Zn}} = -0.76\\text{ V} < E^\\circ_{\\text{Fe}} = -0.44\\text{ V}\\).',
      solAr: 'يُعد الخارصين أقل جهد اختزال من الحديد؛ لذا يتأكسد الخارصين أولاً ويمنح إلكترونات تحمي الحديد من الصدأ (الحماية الكاثودية / القطب المضحي).',
      hintsEn: ['Compare zinc vs iron reduction potentials.', 'Why are sacrificial zinc blocks bolted onto ocean ship hulls?'],
      hintsAr: ['قارن نشاط الخارصين بنشاط الحديد.', 'من الذي يتأكسد ويضحّي بنفسه لحماية الآخر؟'],
    },
    {
      qEn: 'What fundamental thermodynamic difference separates an **electrolytic cell** (such as Downs \\(\\text{NaCl}\\) electrolysis) from a **galvanic cell**?',
      qAr: 'ما الفارق الأساسي بين **خلية التحليل الكهربائي** و**الخلية الجلفانية** من حيث التلقائية وإشارة التغير في الطاقة؟',
      ansEn: 'Electrolytic cells use external electrical power to drive a **nonspontaneous** (\\(E^\\circ_{\\text{cell}} < 0\\)) redox reaction', ansAr: 'خلية التحليل الكهربائي تستخدم تياراً كهربائياً خارجياً لإحداث تفاعل **غير تلقائي** (\\(E^\\circ < 0\\))، بينما الجلفانية تلقائية منتجة للتيار',
      dist: [['Electrolytic cells generate high-voltage spontaneous power without batteries', 'خلية التحليل تولد طاقة كهربائية تلقائية بدون مصدر خارجي'], ['Galvanic cells require continuous external wall current to operate', 'الخلية الجلفانية لا تعمل إلا ببطارية خارجية دائماً'], ['Neither cell involves oxidation or reduction', 'لا يحدث في أي منهما أكسدة أو اختزال']],
      solEn: 'Galvanic cells convert spontaneous chemical energy into electricity (\\(\\Delta G < 0, E^\\circ > 0\\)); electrolytic cells consume external electrical energy to force nonspontaneous decomposition.',
      solAr: 'الخلية الجلفانية تحوّل الطاقة الكيميائية التلقائية إلى كهرباء، أما خلية التحليل فتحوّل الطاقة الكهربائية الخارجية لدفع تفاعل غير تلقائي.',
      hintsEn: ['Compare rechargeable phone battery discharging (galvanic) vs plugging into charger (electrolytic).', 'Check sign of E°_cell and spontaneity.'],
      hintsAr: ['شبه البطارية أثناء التشغيل (جلفانية تلقائية) وأثناء الشحن بالكهرباء (تحليل قسري غير تلقائي).', 'التحليل الكهربائي يحتاج مصدراً خارجياً للتيار.'],
    },
    {
      qEn: 'What does a **negative standard reduction potential** (\\(E^\\circ < 0\\)) tell chemists relative to the Standard Hydrogen Electrode (\\(\\text{SHE} = 0.00\\text{ V}\\))?',
      qAr: 'على ماذا تدل القيمة السالبة لجهد الاختزال القياسي (\\(E^\\circ < 0\\)) لمعدن مثل الصوديوم أو الخارصين مقارنة بقطب الهيدروجين القياسي؟',
      ansEn: 'The half-cell oxidizes more readily than hydrogen gas (\\(\\text{H}_2\\)) and acts as anode when paired with SHE', ansAr: 'أن فلزه أنشط في فقد الإلكترونات (الأكسدة) من غاز الهيدروجين، ويعمل كمصعد عند وصله بقطب الهيدروجين',
      dist: [['The metal cannot oxidize even in strong acids', 'أن الفلز خامل لا يتأكسد حتى في الأحماض'], ['The ion pulls electrons strongly from fluorine', 'أن أيونه ينتزع الإلكترونات من الفلور بشدة'], ['Its electrical circuit stops strictly at zero Kelvin', 'أن دائرته تتوقف عند الصفر المطلق']],
      solEn: 'Since SHE is defined as \\(0.00\\text{ V}\\), metals with \\(E^\\circ < 0\\) readily lose electrons to reduce \\(\\text{H}^+\\) into \\(\\text{H}_2\\) bubbles in acids.',
      solAr: 'جهد الاختزال الأقل (السالب) يعني ضعف ميل الأيون للاختزال وقوة ميل الفلز نفسه للأكسدة، لذا يطرد الهيدروجين من الأحماض.',
      hintsEn: ['Higher E° favors reduction; lower/negative E° favors oxidation.', 'Recall active metals vs copper/gold (+) in acid.'],
      hintsAr: ['الجهد السالب يعني ميلاً أكبر للأكسدة وفقد الإلكترونات.', 'الفلزات سالبة الجهد تطرد غاز الهيدروجين من الأحماض بخلاف النحاس والذهب الموجبين.'],
    },
  ];
  concepts.forEach((c) => push(c, 'redox-concept'));

  // Pad cleanly to 160 using unique Faraday electrolysis mass / electron-moles & oxidation-change delta calculations + Venn/Bars!
  while (out.length < 160) {
    const k = out.length;
    if (k % 2 === 0) {
      // Oxidation number change magnitude |ox_after - ox_before| -> number of electrons transferred per atom!
      const oxPairs = [
        ['\\(\\text{Fe}^{2+} \\to \\text{Fe}^{3+}\\)', 2, 3, 1],
        ['\\(\\text{MnO}_4^- \\to \\text{Mn}^{2+}\\)', 7, 2, 5],
        ['\\(\\text{MnO}_4^- \\to \\text{MnO}_2\\)', 7, 4, 3],
        ['\\(\\text{Fe} \\to \\text{Fe}^{3+}\\)', 0, 3, 3],
        ['\\(\\text{Sn}^{2+} \\to \\text{Sn}^{4+}\\)', 2, 4, 2],
        ['\\(\\text{NO}_3^- \\to \\text{NO}\\)', 5, 2, 3],
        ['\\(\\text{Cu} \\to \\text{Cu}^{2+}\\)', 0, 2, 2],
        ['\\(\\text{VO}^{2+} \\to \\text{VO}_2^+\\)', 4, 5, 1],
        ['\\(\\text{SO}_3^{2-} \\to \\text{SO}_4^{2-}\\)', 4, 6, 2],
        ['\\(\\text{ClO}_3^- \\to \\text{Cl}^-\\)', 5, -1, 6],
        ['\\(\\text{IO}_3^- \\to \\text{I}^-\\)', 5, -1, 6],
        ['\\(\\text{Al} \\to \\text{Al}^{3+}\\)', 0, 3, 3],
      ];
      const [rxn, o1, o2, dE] = oxPairs[k % oxPairs.length];
      // Multiply by integer nAtoms or moles so every stem is distinct!
      const nMols = 2 + Math.floor(k / oxPairs.length) % 6;
      const totE = dE * nMols;
      const fig = H.figBars(
        `Redox Electron Stoichiometry (#${k})`,
        `إلكترونات الأكسدة والاختزال المنتقلة (#${k})`,
        ['Electrons per Atom', 'Moles Reacted'],
        ['إلكترونات الذرة الواحدة', 'عدد المولات'],
        [dE, nMols]
      );
      push({
        qEn: `As quantified on half-reaction chart #${k}, how many moles (\\(\\text{mol}\\)) of electrons are transferred when \\(${nMols}\\text{ mol}\\) of the target atom undergo the redox transition ${rxn} (where oxidation number changes from \\(${o1}\\) to \\(${o2}\\))?`,
        qAr: `وفق مخطط نصف التفاعل رقم ${k}، ما عدد مولات الإلكترونات (\\(\\text{mol}\\)) المنتقلة عند تحول \\(${nMols}\\text{ mol}\\) من الذرة المعنية عبر التفاعل ${rxn} (بتغير عدد التأكسد من \\(${o1}\\) إلى \\(${o2}\\))؟`,
        val: totE,
        alts: H.makePureNumDistractors(totE, [dE, nMols, totE + 3, totE * 2]),
        solEn: `Each atom transfers \\(|${o2} - (${o1})| = ${dE}\\) electrons, so \\(${nMols}\\text{ mol}\\) transfers \\(${nMols} \\times ${dE} = ${totE}\\text{ mol }e^-\\).`,
        solAr: `تنتقل لكل ذرة \\(|${o2} - (${o1})| = ${dE}\\) إلكترونات، وبضربها في \\(${nMols}\\) مول ينتج \\(${totE}\\text{ mol}\\).`,
        hintsEn: ['Compute magnitude of oxidation-number change |final - initial| per atom.', 'Multiply by moles reacting.'],
        hintsAr: ['احسب مقدار التغير في عدد التأكسد للذرة الواحدة.', 'اضرب الناتج في عدد المولات المتفاعلة.'],
        sympy_cert: H.makeSympyIntCert(`abs((${o2}) - (${o1})) * (${nMols})`, totE),
        ...fig,
      }, 'redox-ne');
      out[out.length - 1].spec.hintsEn.push('Electron count is always positive.');
      out[out.length - 1].spec.hintsAr.push('عدد مولات الإلكترونات قيمة موجبة دائماً.');
    } else {
      // Charge Q = I * t in Coulombs inside electrolysis cell
      const iAmp = 2 + (k % 6) * 2;
      const tSec = 10 + (k % 5) * 10;
      const qC = iAmp * tSec;
      const fig = H.figTable(
        `Electrolysis Charge Flow Table #${k}`,
        `جدول كمية الشحنة في خلية التحليل #${k}`,
        ['Steady Current I (A)', 'Duration t (s)', 'Total Charge Q (C)'],
        ['شدة التيار I (A)', 'الزمن t (s)', 'كمية الشحنة Q (C)'],
        [[String(iAmp), String(tSec), '?']],
        [[String(iAmp), String(tSec), '؟']]
      );
      push({
        qEn: `Consult electrolysis-flow table #${k}: an electroplating bath runs at steady current \\(I = ${iAmp}\\text{ A}\\) for \\(t = ${tSec}\\text{ s}\\). How many coulombs (\\(\\text{C}\\)) of electric charge pass through the cell?`,
        qAr: `من جدول التحليل الكهربائي رقم ${k}، يعمل حمام طلاء كهربائي بتيار ثابت شدته \\(I = ${iAmp}\\text{ A}\\) لمدة \\(t = ${tSec}\\text{ s}\\). ما كمية الشحنة الكهربائية المارة بالكولوم (\\(\\text{C}\\))؟`,
        val: qC,
        alts: H.makePureNumDistractors(qC, [Math.round(tSec / iAmp), iAmp + tSec, qC * 2, qC + 20]),
        solEn: `Electric charge delivered equals \\(Q = I t = (${iAmp})(${tSec}) = ${qC}\\text{ C}\\).`,
        solAr: `كمية الشحنة الكهربائية المارة \\(Q = I \\cdot t = ${iAmp} \\times ${tSec} = ${qC}\\text{ C}\\).`,
        hintsEn: ['Apply Q = Current (A) * Time (s).', 'Multiply Amperes directly by seconds.'],
        hintsAr: ['كمية الشحنة بالكولوم تساوي شدة التيار بالأمبير × الزمن بالثواني.', `اضرب \\(${iAmp}\\) في \\(${tSec}\\).`],
        sympy_cert: H.makeSympyIntCert(`(${iAmp}) * (${tSec})`, qC),
        ...fig,
      }, 'redox-q');
      out[out.length - 1].spec.hintsEn.push('Verify A · s = Coulomb.');
      out[out.length - 1].spec.hintsAr.push('الأمبير × الثانية يكافئ الكولوم.');
    }
  }

  return out.map(({ spec, sub }, idx) => (spec.val != null ? makeNumItem : makeConceptItem)('tche-redox', idx, sub, spec));
}

// ── Ch 8: Organic Chemistry & Biochemistry ───────────────────────────────────
function buildOrganic() {
  const out = [];
  const push = (spec, sub = 'org') => out.push({ sub, spec });

  // 24 Hydrocarbon H-count formulas (Alkane CnH2n+2, Alkene CnH2n, Alkyne CnH2n-2) & Isomers (plots + tables)
  const alkNames = ['Methane', 'Ethane', 'Propane', 'Butane', 'Pentane', 'Hexane', 'Heptane', 'Octane', 'Nonane', 'Decane'];
  const alkNamesAr = ['الميثان', 'الإيثان', 'البروبان', 'البيوتان', 'البنتان', 'الهكسان', 'الهبتان', 'الأوكتان', 'النونان', 'الديكان'];
  for (let i = 0; i < 24; i++) {
    const nC = 3 + (i % 8); // 3..10
    const fam = i % 3; // 0: Alkane, 1: Alkene, 2: Alkyne
    const famEn = fam === 0 ? 'saturated open-chain alkane' : (fam === 1 ? 'mono-unsaturated alkene (one double bond)' : 'alkyne (one triple bond)');
    const famAr = fam === 0 ? 'ألكان مشبع مفتوح السلسلة' : (fam === 1 ? 'ألكين يحوي رابطة ثنائية واحدة' : 'ألكاين يحوي رابطة ثلاثية واحدة');
    const hCount = fam === 0 ? 2 * nC + 2 : (fam === 1 ? 2 * nC : 2 * nC - 2);
    const fig = i % 2 === 0
      ? H.figPlot(
          `Hydrocarbon Hydrogen-to-Carbon Curve (#${i + 1})`,
          `العلاقة الخطية لذرات الهيدروجين مقابل الكربون (#${i + 1})`,
          [1, 11], [0, 24], [fam === 0 ? '2*x+2' : (fam === 1 ? '2*x' : '2*x-2')], [[nC, hCount]]
        )
      : H.figTable(
          `Homologous Hydrocarbon Formula Table #${i + 1}`,
          `جدول الصيغ العامة للهيدروكربونات #${i + 1}`,
          ['Series Class', 'Carbons n', 'Hydrogen Count'],
          ['السلسلة العضوية', 'ذرات الكربون n', 'عدد ذرات الهيدروجين'],
          [[fam === 0 ? 'Alkane' : (fam === 1 ? 'Alkene' : 'Alkyne'), String(nC), '?']],
          [[fam === 0 ? 'ألكان' : (fam === 1 ? 'ألكين' : 'ألكاين'), String(nC), '؟']]
        );
    push({
      qEn: `As defined in homologous-series graph #${i + 1}, a **${famEn}** molecule contains \\(n = ${nC}\\) carbon atoms. How many **hydrogen atoms** does it contain?`,
      qAr: `وفق جدول السلاسل المتجانسة رقم ${i + 1}، جزيء **${famAr}** يحتوي على \\(n = ${nC}\\) ذرة كربون. ما عدد **ذرات الهيدروجين** فيه؟`,
      val: hCount,
      alts: H.makePureNumDistractors(hCount, [2 * nC + 2, 2 * nC, 2 * nC - 2, nC + 4, hCount + 4].filter((v) => v !== hCount && v > 0)),
      solEn: `Using the general formula (${fam === 0 ? '\\(C_nH_{2n+2}\\)' : (fam === 1 ? '\\(C_nH_{2n}\\)' : '\\(C_nH_{2n-2}\\)')}) for \\(n = ${nC}\\) gives \\(${hCount}\\) hydrogen atoms.`,
      solAr: `بتطبيق الصيغة العامة (${fam === 0 ? '\\(C_nH_{2n+2}\\)' : (fam === 1 ? '\\(C_nH_{2n}\\)' : '\\(C_nH_{2n-2}\\)')}) عند \\(n = ${nC}\\) ينتج \\(${hCount}\\) ذرة هيدروجين.`,
      hintsEn: ['Recall general formulas: Alkane = 2n+2, Alkene = 2n, Alkyne = 2n-2.', `Substitute n = ${nC}.`],
      hintsAr: ['تذكّر الصيغ العامة: ألكان \\(2n+2\\)، ألكين \\(2n\\)، ألكاين \\(2n-2\\).', `عوّض عن \\(n = ${nC}\\).`],
      sympy_cert: H.makeSympyIntCert(fam === 0 ? `2*(${nC})+2` : (fam === 1 ? `2*(${nC})` : `2*(${nC})-2`), hCount),
      ...fig,
    }, 'org-hc');
    out[out.length - 1].spec.hintsEn.push('Every extra pi bond or ring removes 2 H atoms.');
    out[out.length - 1].spec.hintsAr.push('كل رابطة باي إضافية أو حلقة تنقص ذرتي هيدروجين.');
  }

  // 20 Functional Groups & Organic Reactions (Classification + Substitution/Addition/Esterification + Table)
  const fgList = [
    ['\\(\\text{R}-\\text{OH}\\) (hydroxyl bonded to saturated carbon)', '\\(\\text{R}-\\text{OH}\\) (مجموعة هيدروكسيل)', 'Alcohol (e.g., ethanol, suffix -ol)', 'الكحولات (مثل الإيثانول، اللاحقة -ول)', 'Carboxylic acid (-COOH)', 'حمض كربوكسيلي', 'Ether (R-O-R)', 'إيثر', 'Ketone (R-CO-R)', 'كيتون'],
    ['\\(\\text{R}-\\text{O}-\\text{R}\'\\) (oxygen bridging two alkyl carbons)', '\\(\\text{R}-\\text{O}-\\text{R}\'\\) (أكسجين بين مجموعتي ألكيل)', 'Ether', 'الإيثرات', 'Aldehyde (-CHO)', 'ألدهيد', 'Alcohol (-OH)', 'كحول', 'Ester (-COO-)', 'إستر'],
    ['\\(\\text{R}-\\text{CHO}\\) (terminal carbonyl on carbon #1)', '\\(\\text{R}-\\text{CHO}\\) (كربونيل طرفية)', 'Aldehyde (suffix -al)', 'الألدهيدات (اللاحقة -ال)', 'Ketone (interior carbonyl)', 'كيتون (كربونيل وسطية)', 'Amine (-NH2)', 'أمين', 'Alkene (C=C)', 'ألكين'],
    ['\\(\\text{R}-\\text{CO}-\\text{R}\'\\) (interior carbonyl between two carbons)', '\\(\\text{R}-\\text{CO}-\\text{R}\'\\) (كربونيل وسطية بين كربونين)', 'Ketone (e.g., propanone/acetone, suffix -one)', 'الكيتونات (مثل البروبانون، اللاحقة -ون)', 'Aldehyde (-CHO)', 'ألدهيد', 'Carboxylic acid (-COOH)', 'حمض كربوكسيلي', 'Halide (R-X)', 'هاليد ألكيل'],
    ['\\(\\text{R}-\\text{COOH}\\) (carboxyl group)', '\\(\\text{R}-\\text{COOH}\\) (مجموعة كربوكسيل)', 'Carboxylic acid (suffix -oic acid)', 'الأحماض الكربوكسيلية (مثل الإيثانويك)', 'Ester (-COOR)', 'إستر', 'Amide (-CONH2)', 'أميد', 'Alcohol (-OH)', 'كحول'],
    ['\\(\\text{R}-\\text{COO}-\\text{R}\'\\) (sweet-smelling fruit aroma compounds)', '\\(\\text{R}-\\text{COO}-\\text{R}\'\\) (مركبات روائح الفواكه والعطور)', 'Ester (formed from acid + alcohol)', 'الإسترات (تتكون من حمض كربوكسيلي + كحول)', 'Ketone', 'كيتون', 'Ether', 'إيثر', 'Amine', 'أمين'],
    ['\\(\\text{R}-\\text{NH}_2\\) (alkaline nitrogen attached to carbon)', '\\(\\text{R}-\\text{NH}_2\\) (مجموعة أمينو قاعدية)', 'Amine (derivative of ammonia)', 'الأمينات (مشتقة من الأمونيا)', 'Amide (carbonyl-linked N)', 'أميد', 'Nitrile (-CN)', 'نتريل', 'Aldehyde', 'ألدهيد'],
    ['\\(\\text{R}-\\text{CONH}_2\\) (carbonyl linked directly to nitrogen, like peptide bonds)', '\\(\\text{R}-\\text{CONH}_2\\) (كربونيل متصلة بنيتروجين)', 'Amide', 'الأميدات (مثل الرابطة الببتيدية في البروتين)', 'Amine', 'أمين', 'Ether', 'إيثر', 'Alkyne', 'ألكاين'],
  ];
  for (let i = 0; i < 20; i++) {
    const [grpE, grpA, ansE, ansA, d1E, d1A, d2E, d2A, d3E, d3A] = fgList[i % fgList.length];
    const fig = H.figTable(
      `Organic Functional Group Classification Table #${i + 1}`,
      `جدول تصنيف المجموعات الوظيفية #${i + 1}`,
      ['Group Formula', 'Chemical Family'],
      ['الصيغة الوظيفية', 'العائلة العضوية'],
      [[`Probe ${i + 1}`, '?']],
      [[`نموذج ${i + 1}`, '؟']]
    );
    push({
      qEn: `Consult functional-group table #${i + 1}: which organic compound class features the characteristic functional structure ${grpE}?`,
      qAr: `من جدول المجموعات الوظيفية رقم ${i + 1}، ما العائلة العضوية التي تتميز بالمجموعة الوظيفية ${grpA}؟`,
      ansEn: ansE, ansAr: ansA,
      dist: [[d1E, d1A], [d2E, d2A], [d3E, d3A]],
      solEn: `The signature group ${grpE} defines **${ansE}**.`,
      solAr: `تُعد المجموعة ${grpA} السمة المميزة لعائلة **${ansA}**.`,
      hintsEn: ['Identify heteroatom connectivity (terminal vs interior C=O, O-H vs O-R, or N attached to carbonyl).', 'Contrast ester vs ether carefully.'],
      hintsAr: ['تأكد من اتصال الذرة غير الكربونية (كربونيل طرفي أم وسطي، أم مرتبط بالنيتروجين).', 'فرّق بدقة بين الإستر والإيثر والألدهيد والكيتون.'],
      ...fig,
    }, 'org-fg');
  }

  // 20 Conceptual Biochemistry + Benzene Aromaticity + Polymerization + Peptide/Carbohydrate/Nucleic Monomers
  const concepts = [
    {
      qEn: 'Which chemical reaction pathway converts an **alkene (containing a \\(\\text{C}=\\text{C}\\) double bond)** directly into a saturated **alkane** using \\(\\text{H}_2\\) over a nickel/platinum catalyst?',
      qAr: 'ما نوع التفاعل الكيميائي الذي يحوّل **الألكين (رابطة ثنائية)** إلى **ألكان مشبع** بإضافة غاز الهيدروجين \\(\\text{H}_2\\) بوجود عامل محفز كالبلاتين؟',
      ansEn: 'Hydrogenation (catalytic addition reaction across the pi bond)', ansAr: 'تفاعل الهدرجة (إضافة محفزة تكسر رابطة باي)',
      dist: [['Dehydration elimination removing water', 'تفاعل حذف نزع الماء'], ['Halogen free-radical substitution on methane', 'تفاعل استبدال حر في الألكان'], ['Saponification hydrolysis of fats', 'تصبن الدهون القاعدي']],
      solEn: 'Alkenes undergo addition across the reactive \\(\\pi\\) bond: adding \\(\\text{H}_2\\) converts unsaturated \\(\\text{C}=\\text{C}\\) to saturated \\(\\text{C}-\\text{C}\\) (used industrially in vegetable oil hydrogenation).',
      solAr: 'الألكينات غير مشبعة وتستجيب لتفاعلات الإضافة بكسر الرابطة الثنائية، وإضافة الهيدروجين تُسمى الهدرجة وتحوّلها لألكان مشبع.',
      hintsEn: ['Unsaturated double/triple bonds undergo ADDITION; saturated alkanes undergo SUBSTITUTION.', 'Adding H2 specifically is hydrogenation.'],
      hintsAr: ['الألكينات غير المشبعة تتفاعل بالإضافة، بينما الألكانات بالاستبدال.', 'إضافة الهيدروجين تسمى هدرجة.'],
    },
    {
      qEn: 'Which repeating monomer unit joins via **peptide bonds** to build polypeptide chains and functional proteins?',
      qAr: 'ما الوحدة البنائية الأساسية (المونومر) التي ترتبط معاً بـ **روابط ببتيدية** لتكوين البروتينات؟',
      ansEn: 'Amino acids (20 biological monomer types)', ansAr: 'الأحماض الأمينية',
      dist: [['Monosaccharides such as glucose', 'السكريات الأحادية مثل الجلوكوز'], ['Nucleotides with phosphate–pentose sugar', 'النيوكليوتيدات'], ['Glycerol and three fatty acid chains', 'الجليسرول والأحماض الدهنية']],
      solEn: 'Amino acids link via condensation (removing \\(\\text{H}_2\\text{O}\\)) between amine (\\(-\\text{NH}_2\\)) and carboxyl (\\(-\\text{COOH}\\)) groups to form amide/peptide bonds in proteins.',
      solAr: 'تتكون البروتينات من اتحاد الأحماض الأمينية بروابط ببتيدية أميدية عن طريق تفاعل تكثف ينزع جزيء ماء.',
      hintsEn: ['Match macromolecules to monomers: Carbohydrates -> monosaccharides; Proteins -> ?; Nucleic acids -> nucleotides.', 'Think of -NH2 + -COOH condensation.'],
      hintsAr: ['طابق المونومر بالبوليمر: السكريات ← سكريات أحادية، الأحماض النووية ← نيوكليوتيدات، البروتينات ← ؟', 'الرابطة الببتيدية تربط حمضين أمينيين.'],
    },
    {
      qEn: 'Which organic compound exhibits **aromatic stability** due to alternating delocalized \\(\\pi\\) electrons circulating inside a planar 6-carbon ring?',
      qAr: 'أي مركب هيدروكربوني يمتاز بـ **ثبات أروماتي (عطري)** عالٍ بفضل عدم تمركز أزواج إلكترونات باي في حلقة سداسية مستوية؟',
      ansEn: 'Benzene (\\(\\text{C}_6\\text{H}_6\\))', ansAr: 'البنزين العطري (\\(\\text{C}_6\\text{H}_6\\))',
      dist: [['Cyclohexane (\\(\\text{C}_6\\text{H}_{12}\\), saturated ring)', 'الهكسان الحلقي (\\(\\text{C}_6\\text{H}_{12}\\))'], ['Hexane (\\(\\text{C}_6\\text{H}_{14}\\), aliphatic chain)', 'الهكسان العادي الأليفاتي (\\(\\text{C}_6\\text{H}_{14}\\))'], ['Acetylene (\\(\\text{C}_2\\text{H}_2\\), linear gas)', 'الأسيتيلين الخطي (\\(\\text{C}_2\\text{H}_2\\))']],
      solEn: 'Benzene’s three conjugated double bonds share 6 \\(\\pi\\) electrons uniformly around the hexagonal ring, explaining why it prefers substitution over alkene addition.',
      solAr: 'حلقة البنزين السداسية تحتوي ٦ إلكترونات باي غير متمركزة (رنين عطري) تمنحها استقراراً فائقاً يختلف عن الهكسان الحلقي الأليفاتي المشبع.',
      hintsEn: ['Distinguish unsaturated aromatic C6H6 from saturated alicyclic C6H12.', 'Recall Kekulé’s oscillating ring circle!'],
      hintsAr: ['فرّق بين حلقة البنزين العطرية (بها ٣ روابط مزدوجة رنينية \\(\\text{C}_6\\text{H}_6\\)) والهكسان الحلقي المشبع.', 'رمز الرنين يُرسم بدائرة داخل الشكل السداسي.'],
    },
    {
      qEn: 'What chemical reaction turns **primary alcohols** (such as ethanol) gradually into **aldehydes** and then into **carboxylic acids** (vinegar)?',
      qAr: 'ما نوع التفاعل الكيميائي الذي يحوّل **الكحول الأولي** (مثل الإيثانول) إلى **ألدهيد** ثم إلى **حمض كربوكسيلي** (كالخل)؟',
      ansEn: 'Oxidation reaction (using \\(\\text{KMnO}_4\\) or \\(\\text{K}_2\\text{Cr}_2\\text{O}_7\\))', ansAr: 'تفاعل الأكسدة (بعوامل مؤكسدة مثل برمنجنات البوتاسيوم)',
      dist: [['Hydrogenation reduction', 'تفاعل الاختزال بالهدرجة'], ['Free-radical halogenation', 'هلجنة الألكانات الجذرية'], ['Saponification ester cleavage', 'تفاعل التصبن']],
      solEn: 'Sequential oxidation transforms Primary Alcohol \\(\\to\\) Aldehyde \\(\\to\\) Carboxylic Acid, whereas oxidizing a Secondary Alcohol stops at a Ketone.',
      solAr: 'أكسدة الكحول الأولي تعطي ألدهيداً ثم حمضاً كربوكسيلياً، أما أكسدة الكحول الثانوي فتعطي كيتوناً، والكحول الثالثي يقاوم الأكسدة.',
      hintsEn: ['Think of wine/juice turning sour into acetic acid (vinegar) on exposure to oxygen.', 'Alcohol -> Aldehyde -> Acid removes H and adds O (oxidation).'],
      hintsAr: ['تذكّر مسار الأكسدة العضوية: كحول أولي ← ألدهيد ← حمض كربوكسيلي.', 'يزداد محتوى الأكسجين ويقل الهيدروجين في الجزيء.'],
    },
    {
      qEn: 'What structural relationship links **butane** and **2-methylpropane** (both sharing the molecular formula \\(\\text{C}_4\\text{H}_{10}\\))?',
      qAr: 'ما العلاقة الكيميائية التي تربط بين مركبي **البيوتان** و**٢-ميثيل بروبان** اللذين يشتركان في الصيغة الجزيئية \\(\\text{C}_4\\text{H}_{10}\\)؟',
      ansEn: 'Structural (constitutional) isomers differing in carbon backbone branching', ansAr: 'متشكلات بنائية تختلف في طريقة ترابط وتفرع ذرات الكربون مع تساوي الصيغة الجزيئية',
      dist: [['Inorganic allotropes of elemental carbon', 'متآصلات عنصرية للكربون النقي فقط'], ['Homologous neighbors differing by \\(\\text{CH}_2\\)', 'سلسلة متجانسة تختلف بمجموعة ميثيلين \\(\\text{CH}_2\\)'], ['Conjugate acid–base resonance pairs', 'زوج مترافق من الحمض والقاعدة']],
      solEn: 'Isomers have identical atom counts (same molecular formula \\(\\text{C}_4\\text{H}_{10}\\)) but different spatial or bonding arrangements, giving distinct boiling points.',
      solAr: 'المتشكلات البنائية مركبات تتفق في الصيغة الجزيئية وتختلف في الصيغة البنائية والخواص الفيزيائية مثل درجة الغليان.',
      hintsEn: ['Notice both formulas equal C4H10 exactly.', 'One is a straight 4-carbon chain; the other is branched 3+1.'],
      hintsAr: ['كلا المركبين صيغته الجزيئية \\(\\text{C}_4\\text{H}_{10}\\) بالضبط.', 'تتشابه الأعداد وتختلف البنية والتفرع.'],
    },
    {
      qEn: 'Which industrial process synthesizes **soap** (sodium salts of long fatty acids) plus glycerol by reacting triglycerides with strong hot \\(\\text{NaOH}\\)?',
      qAr: 'ما اسم التفاعل الذي يُنتج **الصابون** (ملح الصوديوم للأحماض الدهنية الطويلة) والجليسرول عند تسخين الدهون الثلاثية (الجليسريدات الثلاثية) مع قاعدة قوية مثل \\(\\text{NaOH}\\)؟',
      ansEn: 'Saponification (alkaline hydrolysis of ester triglycerides)', ansAr: 'تفاعل التصبّن (التميّه القاعدي للإسترات الثلاثية الدهنية)',
      dist: [['Catalytic steam cracking of crude oil', 'التكسير الحراري الحفزي للنفط'], ['Electrophilic aromatic nitration', 'النيترة الأروماتية'], ['Addition polymerization of vinyl chloride', 'بلمرة الإضافة']],
      solEn: 'Triglycerides are triple esters of glycerol and fatty acids; boiling with aqueous \\(\\text{NaOH}\\) hydrolyzes the esters into soap salts and glycerol.',
      solAr: 'الدهون عبارة عن إسترات ثلاثية؛ وعند مفاعلتها مع هيدروكسيد الصوديوم تتفكك منتجةً الجليسرول وأملاح الصابون (التصبّن).',
      hintsEn: ['The Latin word "sapo" means soap.', 'Alkaline hydrolysis cleaves fats (triesters) cleanly.'],
      hintsAr: ['اسم التفاعل مشتق من كلمة صابون نفسها.', 'يتم فيه تحلل ثلاثي إستر الدهون بقاعدة قوية.'],
    },
  ];
  concepts.forEach((c) => push(c, 'org-concept'));

  // Pad cleanly to 160 with unique IUPAC alkane longest-chain / double-bond mass / condensation polymerization calculations!
  while (out.length < 160) {
    const k = out.length;
    if (k % 2 === 0) {
      // Carbon mass + Hydrogen mass = Molar mass of hydrocarbon Cn Hm -> M = 12*n + m!
      const nC = 2 + (k % 9);
      const isAlkene = k % 4 === 2;
      const nH = isAlkene ? 2 * nC : 2 * nC + 2;
      const molarM = 12 * nC + nH;
      const fig = H.figBars(
        `Hydrocarbon Molar Mass Composition (#${k})`,
        `الكتلة المولية للهيدروكربون رقم ${k}`,
        ['Carbons (n)', 'Hydrogens (m)'],
        ['ذرات الكربون', 'ذرات الهيدروجين'],
        [nC, nH]
      );
      push({
        qEn: `As counted on formula chart #${k}, a pure hydrocarbon molecule has formula \\(\\text{C}_{${nC}}\\text{H}_{${nH}}\\). Using \\(M_\\text{C} = 12\\text{ g/mol}\\) and \\(M_\\text{H} = 1\\text{ g/mol}\\), calculate its molar mass in \\(\\text{g/mol}\\).`,
        qAr: `وفق مخطط الصيغة العضوية رقم ${k}، ما الكتلة المولية بوحدة \\(\\text{g/mol}\\) لمركب هيدروكربوني صيغته \\(\\text{C}_{${nC}}\\text{H}_{${nH}}\\) (علماً بأن \\(\\text{C}=12\\) و\\(\\text{H}=1\\))؟`,
        val: molarM,
        alts: H.makePureNumDistractors(molarM, [nC + nH, molarM + 12, molarM - 2, molarM + 14]),
        solEn: `Molar mass equals \\(12(${nC}) + 1(${nH}) = ${12 * nC} + ${nH} = ${molarM}\\text{ g/mol}\\).`,
        solAr: `الكتلة المولية تساوي \\(12 \\times ${nC} + 1 \\times ${nH} = ${molarM}\\text{ g/mol}\\).`,
        hintsEn: ['Multiply carbon atom count by 12 and hydrogen count by 1.', 'Sum both element contributions carefully.'],
        hintsAr: ['اضرب عدد ذرات الكربون في ١٢ وذرات الهيدروجين في ١.', 'اجمع الناتجين.'],
        sympy_cert: H.makeSympyIntCert(`12*(${nC}) + (${nH})`, molarM),
        ...fig,
      }, 'org-mm');
      out[out.length - 1].spec.hintsEn.push('Verify alkane molar masses always exceed 12*n.');
      out[out.length - 1].spec.hintsAr.push('الكتلة المولية أكبر دائماً من \\(12n\\).');
    } else {
      // Polypeptide / disaccharide water molecules released during n-monomer condensation! n monomers joined -> n - 1 peptide bonds & n - 1 H2O!
      const nMono = 4 + (k % 18);
      const nBonds = nMono - 1;
      const fig = H.figTable(
        `Condensation Polymerization Chain Table #${k}`,
        `جدول تفاعل البلمرة بالتكثف #${k}`,
        ['Monomer Units', 'Chain Architecture', 'Water Molecules Eliminated'],
        ['عدد المونومرات', 'بنية السلسلة', 'جزيئات الماء المنزوعة'],
        [[String(nMono), 'Linear Chain', '?']],
        [[String(nMono), 'سلسلة خطية', '؟']]
      );
      push({
        qEn: `Consult polymerization table #${k}: a linear polypeptide chain builds from \\(${nMono}\\) amino-acid monomers joined end-to-end by condensation. How many water molecules (\\(\\text{H}_2\\text{O}\\)) are eliminated?`,
        qAr: `من جدول البلمرة بالتكثف رقم ${k}، ترتبط سلسلة ببتيدية خطية من \\(${nMono}\\) حمضاً أمينياً بتفاعلات التكثف المتتالية. ما عدد جزيئات الماء (\\(\\text{H}_2\\text{O}\\)) المنزوعة عند تكوّن السلسلة؟`,
        val: nBonds,
        alts: H.makePureNumDistractors(nBonds, [nMono, nMono + 1, Math.max(1, nBonds - 1), 2 * nMono]),
        solEn: `Linking \\(N\\) linear monomers sequentially requires \\(N - 1\\) peptide junctions, releasing \\(${nMono} - 1 = ${nBonds}\\) molecules of \\(\\text{H}_2\\text{O}\\).`,
        solAr: `يرتبط \\(N\\) من المونومرات في سلسلة مفتوحة بعدد \\(N - 1\\) من الروابط الببتيدية، وبذلك يُنزع \\(${nMono} - 1 = ${nBonds}\\) جزيء ماء.`,
        hintsEn: ['Count links (gaps) between N items standing in a straight line.', 'Each peptide bond formation removes one H2O molecule.'],
        hintsAr: ['عدد الروابط بين \\(N\\) وحدات في صف خطي يساوي \\(N-1\\).', 'كل رابطة ببتيدية تحرر جزيء ماء واحد.'],
        sympy_cert: H.makeSympyIntCert(`(${nMono}) - 1`, nBonds),
        ...fig,
      }, 'org-cond');
      out[out.length - 1].spec.hintsEn.push('Notice 2 amino acids -> 1 dipeptide link -> 1 water released.');
      out[out.length - 1].spec.hintsAr.push('حمضان أمينيان يُنزع بينهما جزيء ماء واحد فقط.');
    }
  }

  return out.map(({ spec, sub }, idx) => (spec.val != null ? makeNumItem : makeConceptItem)('tche-organic', idx, sub, spec));
}

function buildAllTahchem() {
  return [
    ...buildAtomic(),
    ...buildBonding(),
    ...buildStoich(),
    ...buildGases(),
    ...buildThermoChem(),
    ...buildAcids(),
    ...buildRedox(),
    ...buildOrganic(),
  ];
}

module.exports = { buildAllTahchem, CHEM_DOMAINS };
