#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const UNIT_DEFS = {
  tahphys: [
    { num: '1.01', id: 'tphy-kinematics', slug: 'kinematics-vectors', title: 'Kinematics, Motion Graphs & Vectors', sub: 'SAAT Physics · Ch.1', title_ar: 'الحركة والمتجهات ومنحنيات الحركة', sub_ar: 'الفيزياء التحصيلي · الوحدة ١' },
    { num: '2.01', id: 'tphy-forces', slug: 'newtons-laws-gravitation', title: "Newton's Laws, Equilibrium & Gravitation", sub: 'SAAT Physics · Ch.2', title_ar: 'قوانين نيوتن والاحتكاك والجاذبية', sub_ar: 'الفيزياء التحصيلي · الوحدة ٢' },
    { num: '3.01', id: 'tphy-energy', slug: 'work-energy-momentum', title: 'Work, Energy, Power & Momentum', sub: 'SAAT Physics · Ch.3', title_ar: 'الشغل والطاقة وحفظ الزخم', sub_ar: 'الفيزياء التحصيلي · الوحدة ٣' },
    { num: '4.01', id: 'tphy-thermo', slug: 'fluids-thermodynamics', title: 'Fluids, Pressure & Thermodynamics', sub: 'SAAT Physics · Ch.4', title_ar: 'الموائع والضغط والديناميكا الحرارية', sub_ar: 'الفيزياء التحصيلي · الوحدة ٤' },
    { num: '5.01', id: 'tphy-waves', slug: 'waves-sound-optics', title: 'Waves, Sound Resonance & Optics', sub: 'SAAT Physics · Ch.5', title_ar: 'الموجات والصوت والبصريات والعدسات', sub_ar: 'الفيزياء التحصيلي · الوحدة ٥' },
    { num: '6.01', id: 'tphy-electro', slug: 'electrostatics-fields', title: 'Electrostatics, Fields & Capacitors', sub: 'SAAT Physics · Ch.6', title_ar: 'الكهرباء الساكنة وقانون كولوم والمكثفات', sub_ar: 'الفيزياء التحصيلي · الوحدة ٦' },
    { num: '7.01', id: 'tphy-circuits', slug: 'circuits-electromagnetism', title: 'DC Circuits & Electromagnetism', sub: 'SAAT Physics · Ch.7', title_ar: 'الدوائر الكهربائية والمغناطيسية والمحولات', sub_ar: 'الفيزياء التحصيلي · الوحدة ٧' },
    { num: '8.01', id: 'tphy-modern', slug: 'quantum-atomic-nuclear', title: 'Quantum, Atomic & Nuclear Physics', sub: 'SAAT Physics · Ch.8', title_ar: 'الفيزياء الحديثة والكم والنووية', sub_ar: 'الفيزياء التحصيلي · الوحدة ٨' },
  ],
  tahchem: [
    { num: '1.01', id: 'tche-atomic', slug: 'atomic-periodic-trends', title: 'Matter, Atomic Structure & Periodic Trends', sub: 'SAAT Chemistry · Ch.1', title_ar: 'المادة والذرة والتوزيع وتدرج الجدول الدوري', sub_ar: 'الكيمياء التحصيلي · الوحدة ١' },
    { num: '2.01', id: 'tche-bonding', slug: 'bonding-vsepr-imf', title: 'Chemical Bonding, VSEPR & IMF', sub: 'SAAT Chemistry · Ch.2', title_ar: 'الروابط والتهجين وأشكال الجزيئات والقوى الجزيئية', sub_ar: 'الكيمياء التحصيلي · الوحدة ٢' },
    { num: '3.01', id: 'tche-stoich', slug: 'stoichiometry-mole-equations', title: 'Chemical Equations & Mole Stoichiometry', sub: 'SAAT Chemistry · Ch.3', title_ar: 'المعادلات الكيميائية والمول والحسابات والمردود', sub_ar: 'الكيمياء التحصيلي · الوحدة ٣' },
    { num: '4.01', id: 'tche-gases', slug: 'gases-solutions-colligative', title: 'Gas Laws, Solutions & Colligative Effects', sub: 'SAAT Chemistry · Ch.4', title_ar: 'قوانين الغازات والمحاليل والخواص الجامعة', sub_ar: 'الكيمياء التحصيلي · الوحدة ٤' },
    { num: '5.01', id: 'tche-thermo', slug: 'thermochemistry-equilibrium', title: 'Thermochemistry, Rates & Equilibrium', sub: 'SAAT Chemistry · Ch.5', title_ar: 'الحرارة وسرعة التفاعل والاتزان ولو شاتلييه', sub_ar: 'الكيمياء التحصيلي · الوحدة ٥' },
    { num: '6.01', id: 'tche-acids', slug: 'acids-bases-ph-titration', title: 'Acids, Bases, pH Scale & Titration', sub: 'SAAT Chemistry · Ch.6', title_ar: 'الأحماض والقواعد والرقم الهيدروجيني والمعايرة', sub_ar: 'الكيمياء التحصيلي · الوحدة ٦' },
    { num: '7.01', id: 'tche-redox', slug: 'redox-electrochemistry', title: 'Oxidation-Reduction & Electrochemistry', sub: 'SAAT Chemistry · Ch.7', title_ar: 'الأكسدة والاختزال والخلايا الجلفانية والتحليل', sub_ar: 'الكيمياء التحصيلي · الوحدة ٧' },
    { num: '8.01', id: 'tche-organic', slug: 'organic-biochemistry', title: 'Organic Chemistry & Biochemistry', sub: 'SAAT Chemistry · Ch.8', title_ar: 'الكيمياء العضوية والهيدروكربونات والحيوية', sub_ar: 'الكيمياء التحصيلي · الوحدة ٨' },
  ],
  tahbio: [
    { num: '1.01', id: 'tbio-cells', slug: 'cell-biology-transport', title: 'Cell Structure, Membranes & Transport', sub: 'SAAT Biology · Ch.1', title_ar: 'الخلية الحية والعضيات والغشاء البلازمي والنقل', sub_ar: 'الأحياء التحصيلي · الوحدة ١' },
    { num: '2.01', id: 'tbio-energy', slug: 'cellular-energy-divisions', title: 'Cellular Energy, Photosynthesis & Divisions', sub: 'SAAT Biology · Ch.2', title_ar: 'الطاقة الخلوية والبناء الضوئي والتنفس والانقسام', sub_ar: 'الأحياء التحصيلي · الوحدة ٢' },
    { num: '3.01', id: 'tbio-genetics', slug: 'genetics-dna-synthesis', title: 'Mendelian Genetics, DNA & Protein Synthesis', sub: 'SAAT Biology · Ch.3', title_ar: 'الوراثة المندلية وراثة الدم وتضاعف DNA', sub_ar: 'الأحياء التحصيلي · الوحدة ٣' },
    { num: '4.01', id: 'tbio-microbes', slug: 'taxonomy-viruses-fungi', title: 'Taxonomy, Viruses, Bacteria & Fungi', sub: 'SAAT Biology · Ch.4', title_ar: 'التصنيف الحديث والفيروسات والبكتيريا والفطريات', sub_ar: 'الأحياء التحصيلي · الوحدة ٤' },
    { num: '5.01', id: 'tbio-plants', slug: 'plants-hormones-reproduction', title: 'Plant Structure, Hormones & Reproduction', sub: 'SAAT Biology · Ch.5', title_ar: 'النباتات الوعائية والهرمونات والأزهار والتكاثر', sub_ar: 'الأحياء التحصيلي · الوحدة ٥' },
    { num: '6.01', id: 'tbio-animals', slug: 'invertebrates-vertebrates-behavior', title: 'Invertebrates, Vertebrates & Behavior', sub: 'SAAT Biology · Ch.6', title_ar: 'اللافقاريات والحبليات والفقاريات وسلوك الحيوان', sub_ar: 'الأحياء التحصيلي · الوحدة ٦' },
    { num: '7.01', id: 'tbio-human', slug: 'human-anatomy-immunity', title: 'Human Organ Systems & Immunity', sub: 'SAAT Biology · Ch.7', title_ar: 'أجهزة جسم الإنسان والهرمونات والمناعة', sub_ar: 'الأحياء التحصيلي · الوحدة ٧' },
    { num: '8.01', id: 'tbio-ecology', slug: 'ecology-pyramids-biomes', title: 'Ecology, 10% Energy Pyramids & Biomes', sub: 'SAAT Biology · Ch.8', title_ar: 'علم البيئة وأهرامات الطاقة والمناطق الحيوية', sub_ar: 'الأحياء التحصيلي · الوحدة ٨' },
  ],
};

function normKey(s) {
  return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

for (const track of ['tahphys', 'tahchem', 'tahbio']) {
  const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', `${track}.json`), 'utf8'));
  const pool = bank.pool || [];
  const units = UNIT_DEFS[track];
  const TOPICS_OUT = path.join(ROOT, 'tools', 'worksheet_gen', 'topics', track);
  const WSDATA_OUT = path.join(ROOT, 'public', 'worksheet-data', track);
  fs.mkdirSync(TOPICS_OUT, { recursive: true });
  fs.mkdirSync(WSDATA_OUT, { recursive: true });

  const globalSeen = new Set();
  const globalSeenAr = new Set();
  let totalItems = 0;
  let totalFigs = 0;

  for (const u of units) {
    const uItems = pool.filter((q) => {
      if (q.topic_id !== u.id) return false;
      const k = normKey(q.text);
      const ka = normKey(q.text_ar);
      if (globalSeen.has(k) || globalSeenAr.has(ka)) return false;
      return true;
    });
    const pick = [];
    for (const diff of ['easy', 'medium', 'hard']) {
      const sub = uItems.filter((x) => (x.difficulty || 'medium') === diff);
      for (const item of sub) {
        if (pick.length >= (diff === 'easy' ? 10 : diff === 'medium' ? 20 : 30)) break;
        const k = normKey(item.text);
        const ka = normKey(item.text_ar);
        if (!globalSeen.has(k) && !globalSeenAr.has(ka)) {
          globalSeen.add(k);
          globalSeenAr.add(ka);
          pick.push(item);
        }
      }
    }
    for (const item of uItems) {
      if (pick.length >= 30) break;
      const k = normKey(item.text);
      const ka = normKey(item.text_ar);
      if (!globalSeen.has(k) && !globalSeenAr.has(ka)) {
        globalSeen.add(k);
        globalSeenAr.add(ka);
        pick.push(item);
      }
    }
    if (pick.length !== 30) {
      throw new Error(`${track} unit ${u.id}: expected 30 items, got ${pick.length}`);
    }
    totalItems += pick.length;
    totalFigs += pick.filter((q) => q.figure).length;

    const p1 = pick.slice(0, 10);
    const p2 = pick.slice(10, 20);
    const p3 = pick.slice(20, 30);

    const toEn = (q) => ({ qtype: 'MCQ', q: q.text, choices: q.choices, correct: q.answer, answer: q.sol, explanation: q.sol, difficulty: q.difficulty, ...(q.figure ? { figure: q.figure } : {}) });
    const toAr = (q) => ({ qtype: 'MCQ', q: q.text_ar, choices: q.choices_ar, correct: q.answer, answer: q.sol_ar, explanation: q.sol_ar, difficulty: q.difficulty, ...(q.figure ? { figure: q.figure_ar || q.figure } : {}) });

    const partsEn = [
      { heading: 'Part I — Core Principles (1–10)', questions: p1.map(toEn) },
      { heading: 'Part II — Quantitative & Analytical Application (11–20)', questions: p2.map(toEn) },
      { heading: 'Part III — High-Yield SAAT Mastery (21–30)', questions: p3.map(toEn) },
    ];
    const partsAr = [
      { heading: 'الجزء الأول — التأسيس المفاهيمي (١–١٠)', questions: p1.map(toAr) },
      { heading: 'الجزء الثاني — التطبيق الكمي والتحليلي (١١–٢٠)', questions: p2.map(toAr) },
      { heading: 'الجزء الثالث — مسائل الإتقان والتحصيلي المتقدمة (٢١–٣٠)', questions: p3.map(toAr) },
    ];

    const subEn = `ClipSAT Saudi ETEC / Qiyas SAAT Scientific • Unit ${u.num} • 30 Problems + Worked Solutions`;
    const subAr = `ClipSAT — أوراق عمل التحصيلي العلمي (قياس) • الوحدة ${u.num} • ٣٠ سؤالاً مع الحلول التفصيلية`;

    fs.writeFileSync(path.join(TOPICS_OUT, `${u.num}-${u.slug}.json`), JSON.stringify({ track, num: u.num, slug: u.slug, title: u.title, sub: u.sub, lang: 'en', subtitle: subEn, sections: partsEn }, null, 2) + '\n', 'utf8');
    fs.writeFileSync(path.join(WSDATA_OUT, `${u.num}.json`), JSON.stringify({ track, num: u.num, slug: u.slug, title: u.title, subtitle: subEn, sections: partsEn }), 'utf8');
    fs.writeFileSync(path.join(TOPICS_OUT, `${u.num}-${u.slug}-ar.json`), JSON.stringify({ track, num: u.num, slug: u.slug, title: u.title_ar, sub: u.sub_ar, lang: 'ar', subtitle: subAr, sections: partsAr }, null, 2) + '\n', 'utf8');
    fs.writeFileSync(path.join(WSDATA_OUT, `${u.num}-ar.json`), JSON.stringify({ track, num: u.num, slug: u.slug, title: u.title_ar, subtitle: subAr, lang: 'ar', sections: partsAr }), 'utf8');
  }
  console.log(`✅ ${track}: wrote 8 EN + 8 AR worksheets (${totalItems} items, ${totalFigs} visuals, 0 global repeats).`);
}
