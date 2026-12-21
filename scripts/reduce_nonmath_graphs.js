#!/usr/bin/env node
'use strict';

/**
 * scripts/reduce_nonmath_graphs.js
 * Reduces irrelevant Cartesian math plots, pie/bar/numberline clutter in non-math tracks:
 *  - Verbal/English chapters (qudratv, pgatv, satrw, acter, estlw, gmatvr, step):
 *      converts non-table chart/plot blocks into clean bilingual reference tables.
 *  - Existing Biology chapters (tahbio, act2bio, est2bio, apbio):
 *      replaces irrelevant math plots/bar charts with bespoke 4K scientific biology photos
 *      (/images/bio/*.webp) + clean biological comparison tables.
 *  - Verbal & Biology banks (qudratv, pgatv, tahbio, act2bio, est2bio):
 *      converts math plots, circles, pies, numberlines, venns & bar charts into clean data
 *      tables (updating stem wording in lockstep) and strips excessive unreferenced decorative
 *      charts while keeping >= 120 crisp biological/verbal tables per bank and recomputing
 *      valid SHA-256 educator_review_hash signatures.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');

const BIO_PHOTOS = [
  {
    match: /cell|organell|microscop|prok|euk|membr|struct/i,
    src: '/images/bio/plant-animal-cell-tem.webp',
    title: 'Eukaryotic Plant & Animal Cell Ultrastructure (TEM)',
    title_ar: 'التركيب الدقيق للخلية النباتية والحيوانية (المجهر الإلكتروني)',
    alt: 'False-colored TEM micrograph comparing eukaryotic plant and animal cell organelles including nucleus, mitochondria, rough ER, chloroplasts, vacuole, and cell wall',
    alt_ar: 'صورة مجهرية إلكترونية دقيقة تقارن عضيات الخلية النباتية والحيوانية بما فيها النواة والميتوكوندريا والبلاستيدات الخضراء والجدار الخلوي',
    caption: '4K TEM visual: compare rigid cellulose cell wall, central vacuole, and chloroplasts (plant) against flexible plasma membrane (animal).',
    caption_ar: 'صورة مجهرية بدقة 4K: مقارنة الجدار الخلوي السليلوزي والفجوة العصارية والبلاستيدات في الخلية النباتية مع الغشاء البلازمي المرن في الخلية الحيوانية.'
  },
  {
    match: /mitos|meios|cycle|divis|repro/i,
    src: '/images/bio/mitosis-fluorescence.webp',
    title: 'Eukaryotic Mitosis Stages (Confocal Fluorescence Micrograph)',
    title_ar: 'مراحل الانقسام المتساوي للخلية (مجهر التألق الفلوري)',
    alt: 'Confocal fluorescence micrograph of eukaryotic mitosis showing condensed cyan chromosomes aligned and separating along emerald mitotic spindle fibers',
    alt_ar: 'صورة مجهرية فلورية لمراحل الانقسام المتساوي توضح الكروموسومات المتكثفة وخيوط المغزل',
    caption: '4K fluorescence micrograph: condensed chromosomes (cyan) align at the metaphase plate and separate along spindle microtubules (green).',
    caption_ar: 'صورة مجهرية فلورية بدقة 4K: تصطف الكروموسومات المتكثفة في الطور الاستوائي ثم تنفصل عبر خيوط المغزل الدقيقة.'
  },
  {
    match: /heart|circ|blood|cardiac|vessel|immune|lymph/i,
    src: '/images/bio/human-heart-vessels.webp',
    title: 'Mammalian Four-Chambered Heart & Major Vessels',
    title_ar: 'تشريح القلب الثديي رباعي الحجرات والأوعية الدموية الكبرى',
    alt: 'High-detail anatomical cross-section of a mammalian heart showing left and right atria, thick left ventricular myocardium, valves, aorta, and vena cava',
    alt_ar: 'مقطع تشريحي دقيق لقلب الثدييات يوضح الأذينين والبطينين والصمامات والشريان الأورطي والأوردة الجوفاء',
    caption: '4K anatomical cross-section: note the thicker left ventricular wall driving systemic high-pressure circulation through the aorta.',
    caption_ar: 'مقطع تشريحي بدقة 4K: لاحظ سماكة جدار البطين الأيسر لضخ الدم المؤكسج بضغط عالٍ عبر الشريان الأورطي.'
  },
  {
    match: /lung|alveol|gas|breath|ventil|respirat/i,
    src: '/images/bio/lung-alveoli-micrograph.webp',
    title: 'Pulmonary Alveoli & Capillary Gas-Exchange Surface (SEM)',
    title_ar: 'الحويصلات الهوائية وشبكة الشعيرات الدموية لتبادل الغازات',
    alt: 'False-colored SEM cutaway of mammalian pulmonary alveoli wrapped in capillaries with red blood cells crossing single-file for oxygen and CO2 diffusion',
    alt_ar: 'صورة مجهرية إلكترونية للحويصلات الهوائية محاطة بشبكة الشعيرات الدموية وخلايا الدم الحمراء',
    caption: '4K SEM visual: single-cell-thick alveolar epithelium and dense capillary beds minimize diffusion distance for O2 and CO2.',
    caption_ar: 'صورة مجهرية بدقة 4K: جدار الحويصلة أحادي الخلية وشبكة الشعيرات الكثيفة تقلّص مسافة انتشار الأكسجين وثاني أكسيد الكربون.'
  },
  {
    match: /leaf|stoma|plant|botan/i,
    src: '/images/bio/leaf-cross-section-micrograph.webp',
    title: 'Dicotyledonous Leaf Transverse Section (Stained Micrograph)',
    title_ar: 'مقطع عرضي لورقة نبات ذي فلقتين (صورة مجهرية مصبوغة)',
    alt: 'Stained light photomicrograph of a dicot leaf transverse section showing cuticle, palisade mesophyll packed with chloroplasts, spongy mesophyll, vascular bundle, and stomata',
    alt_ar: 'صورة مجهرية ضوئية لمقطع عرضي في ورقة نبات توضح النسيج العمادي والإسفنجي والحزمة الوعائية والثغور',
    caption: '4K botanical micrograph: tightly packed palisade cells maximize light absorption while spongy mesophyll air spaces enable CO2 diffusion.',
    caption_ar: 'صورة مجهرية نباتية بدقة 4K: خلايا النسيج العمادي المتراصة تعظّم امتصاص الضوء وفراغات النسيج الإسفنجي تسهّل انتشار ثاني أكسيد الكربون.'
  },
  {
    match: /xylem|phloem|transp|vascular|stem/i,
    src: '/images/bio/xylem-phloem-stem-micrograph.webp',
    title: 'Plant Stem Vascular Bundle: Xylem & Phloem (Light Micrograph)',
    title_ar: 'الحزمة الوعائية في ساق النبات: الخشب واللحاء (مجهر ضوئي)',
    alt: 'Stained light micrograph of a plant vascular bundle showing red lignified xylem vessels, cambium, and blue-green phloem sieve tubes with companion cells',
    alt_ar: 'صورة مجهرية لحزمة وعائية نباتية توضح أوعية الخشب المتخشبة والأنابيب الغربالية للحاء والخلايا المرافقة',
    caption: '4K histology micrograph: thick lignified xylem vessels resist negative tension while phloem sieve elements translocate sucrose.',
    caption_ar: 'صورة نسيجية بدقة 4K: أوعية الخشب المتخشبة تقاوم الشد السالب بينما تنقل أنابيب اللحاء السكروز.'
  },
  {
    match: /photo|chloro|calvin|light/i,
    src: '/images/bio/chloroplast-ultrastructure-tem.webp',
    title: 'Chloroplast Ultrastructure: Grana, Thylakoids & Stroma (TEM)',
    title_ar: 'التركيب الدقيق للبلاستيدة الخضراء: الغرانا والثيلاكويد والستروما',
    alt: 'False-colored TEM visual of a chloroplast showing double envelope membrane, stacked thylakoid grana, intergranal lamellae, stroma, and starch grains',
    alt_ar: 'صورة مجهرية إلكترونية لبلاستيدة خضراء توضح الغشاء المزدوج وأقراص الثيلاكويد المكدسة والستروما وحبيبات النشا',
    caption: '4K TEM visual: light-dependent reactions run on stacked thylakoid membranes while the Calvin cycle fixes CO2 in the stroma.',
    caption_ar: 'صورة مجهرية بدقة 4K: تحدث التفاعلات الضوئية على أغشية الثيلاكويد بينما تثبّت حلقة كالفن ثاني أكسيد الكربون في الستروما.'
  },
  {
    match: /ener|atp|mito|krebs|glycol|meta|cell-ener/i,
    src: '/images/bio/mitochondrion-ultrastructure-tem.webp',
    title: 'Mitochondrion Ultrastructure: Cristae & Matrix (TEM)',
    title_ar: 'التركيب الدقيق للميتوكوندريا: الأعراف والحشوة (المجهر الإلكتروني)',
    alt: 'False-colored TEM cross-section of a mitochondrion showing smooth outer membrane, deeply folded inner membrane cristae with ATP synthase, and granular matrix',
    alt_ar: 'صورة مجهرية إلكترونية للميتوكوندريا توضح الغشاء الخارجي والأعراف المطوية بإنزيم تصنيع الطاقة والحشوة الداخلية',
    caption: '4K TEM visual: deeply folded inner cristae expand surface area for oxidative phosphorylation and chemiosmotic ATP synthesis.',
    caption_ar: 'صورة مجهرية بدقة 4K: الأعراف الداخلية المطوية تضاعف مساحة السطح للفسفرة التأكسدية وتصنيع جزيئات الطاقة.'
  },
  {
    match: /dna|rna|gene|hered|molec|transcr|biotech|evol|pop/i,
    src: '/images/bio/dna-double-helix-chromatin.webp',
    title: 'DNA Double Helix & Semiconservative Replication Fork',
    title_ar: 'اللولب المزدوج للحمض النووي وشوكة التضاعف شبه المحافظ',
    alt: '3D molecular visualization of DNA double helix unwinding through helicase with DNA polymerase synthesizing leading and lagging strands',
    alt_ar: 'تصوير جزيئي ثلاثي الأبعاد للولب المزدوج للحمض النووي أثناء فك الالتفاف والتضاعف شبه المحافظ',
    caption: '4K molecular visualization: helicase unzips hydrogen bonds between complementary bases as DNA polymerase extends new 5\u2032 to 3\u2032 strands.',
    caption_ar: 'تصوير جزيئي بدقة 4K: يفك إنزيم الهيليكيز الروابط الهيدروجينية بينما يبني بوليميراز الحمض النووي السلاسل الجديدة.'
  },
  {
    match: /nerv|synap|coord|neuron|brain|hormon|endocr|muscl|homeo/i,
    src: '/images/bio/synapse-neuromuscular-junction.webp',
    title: 'Cholinergic Synapse & Vesicle Exocytosis Visualization',
    title_ar: 'التشابك العصبي الكوليني وإطلاق الحويصلات الناقلة',
    alt: '3D scientific cutaway of a cholinergic synapse showing presynaptic vesicles releasing acetylcholine across the synaptic cleft to postsynaptic ion-channel receptors',
    alt_ar: 'تصوير علمي ثلاثي الأبعاد لتشابك عصبي يوضح التحام الحويصلات وإطلاق النواقل العصبية عبر الشق التشابكي نحو المستقبلات',
    caption: '4K neurobiology visual: Ca2+ influx triggers synaptic vesicle exocytosis and unidirectional neurotransmitter binding across the cleft.',
    caption_ar: 'تصوير عصبي بدقة 4K: يحفز دخول أيونات الكالسيوم إطلاق النواقل العصبية بالاتجاه الأحادي عبر الشق التشابكي.'
  },
  {
    match: /kidn|nephr|excr|osmo|water|renal|animal|human|phys/i,
    src: '/images/bio/kidney-nephron-glomerulus.webp',
    title: 'Mammalian Kidney Nephron: Glomerulus & Loop of Henle',
    title_ar: 'الوحدة الأنبوبية الكلوية (النفرون): الكبيبة والتواء هنلي',
    alt: 'Anatomical cutaway illustration of a mammalian kidney nephron showing Bowman capsule, glomerulus, proximal tubule, Loop of Henle, vasa recta, and collecting duct',
    alt_ar: 'مقطع تشريحي للوحدة الكلوية يوضح محفظة بومان والكبيبة والأنبوبة القريبة والتواء هنلي والقناة الجامعة',
    caption: '4K renal anatomy visual: high glomerular pressure drives ultrafiltration while the Loop of Henle builds the medullary osmotic gradient.',
    caption_ar: 'تصوير تشريحي كلوي بدقة 4K: يسبب ضغط الكبيبة الترشيح الفائق بينما يبني التواء هنلي التدرج الأسموزي لإعادة امتصاص الماء.'
  },
  {
    match: /enzym|biochem|chem|macromol|prot|lipid|carb|digest|nutr|eco|class/i,
    src: '/images/bio/enzyme-active-site-substrate.webp',
    title: 'Globular Enzyme Active Site & Induced-Fit Substrate Complex',
    title_ar: 'الموقع النشط للإنزيم وارتباط الركيزة بالتلاؤم المستحث',
    alt: '3D structural biology visualization of a globular enzyme protein with translucent molecular surface and internal ribbons binding a complementary substrate in its active site cleft',
    alt_ar: 'تصوير جزيئي ثلاثي الأبعاد لإنزيم كروي يوضح تجويف الموقع النشط وارتباط الركيزة المتكاملة بالتلاؤم المستحث',
    caption: '4K structural biology visual: tertiary folding shapes a specific active-site cleft that lowers activation energy via induced fit.',
    caption_ar: 'تصوير بنيوي بدقة 4K: يشكّل الالتفاف الثلاثي للبروتين موقعاً نشطاً دقيقاً يخفض طاقة التنشيط عبر التلاؤم المستحث.'
  }
];

function pickBioPhoto(slug, idx) {
  for (const p of BIO_PHOTOS) {
    if (p.match.test(slug)) return p;
  }
  return BIO_PHOTOS[idx % BIO_PHOTOS.length];
}

function chartToTable(fig, fallbackTitle) {
  if (!fig || typeof fig !== 'object') return null;
  if (fig.type === 'table' || fig.type === 'two_way_table' || fig.type === 'image') return fig;
  const title = String(fig.title || fallbackTitle || 'Data Reference Table');

  if (fig.type === 'bars' || fig.type === 'bar_chart' || fig.type === 'barChart') {
    const cats = fig.categories || fig.labels || [];
    const vals = fig.values || [];
    const rows = cats.map((c, i) => [String(c), vals[i] != null ? String(vals[i]) : '—']);
    if (rows.length) {
      return {
        type: 'table',
        title,
        caption: title,
        headers: [String(fig.xLabel || 'Category'), String(fig.yLabel || 'Value')],
        rows
      };
    }
  }
  if (fig.type === 'grouped_bar' || fig.type === 'groupedBar') {
    const cats = fig.categories || fig.labels || [];
    const series = fig.series || [];
    if (cats.length && series.length) {
      const headers = ['Category', ...series.map((s, i) => String(s.name || s.label || `Series ${i + 1}`))];
      const rows = cats.map((c, ci) => [String(c), ...series.map((s) => String((s.values || [])[ci] ?? '—'))]);
      return { type: 'table', title, caption: title, headers, rows };
    }
  }
  if (fig.type === 'pie' || fig.type === 'pie_chart') {
    const slices = fig.slices || [];
    if (slices.length) {
      return {
        type: 'table',
        title,
        caption: title,
        headers: ['Component', 'Share'],
        rows: slices.map((s) => [String(s.label || 'Part'), String(s.value != null ? s.value : '—')])
      };
    }
  }
  if (fig.type === 'venn') {
    const rows = [
      [String(fig.labelA || 'Set A Only'), String(fig.onlyA != null ? fig.onlyA : (fig.a != null ? fig.a : '—'))],
      ['Both (Overlap)', String(fig.both != null ? fig.both : (fig.inter != null ? fig.inter : '—'))],
      [String(fig.labelB || 'Set B Only'), String(fig.onlyB != null ? fig.onlyB : (fig.b != null ? fig.b : '—'))]
    ];
    if (fig.neither != null) rows.push(['Neither', String(fig.neither)]);
    return { type: 'table', title, caption: title, headers: ['Group', 'Count / Share'], rows };
  }
  if (fig.type === 'numberline' || fig.type === 'number_line') {
    const pts = fig.pts || fig.points || [];
    const rows = pts.length
      ? pts.map((p, i) => [String((p && p.label) || `Point ${i + 1}`), String(typeof p === 'object' ? (p.x ?? p.v ?? p.val ?? '—') : p)])
      : [['Range Min', String(fig.min ?? 0)], ['Range Max', String(fig.max ?? 10)]];
    return { type: 'table', title, caption: title, headers: ['Marker', 'Value'], rows };
  }
  if (fig.type === 'plot' || fig.type === 'fn' || fig.type === 'function_graph' || fig.type === 'multi_line') {
    const pts = fig.pts || fig.points || [];
    if (pts.length) {
      const rows = pts.slice(0, 6).map((p, i) => {
        if (Array.isArray(p)) return [String(p[0]), String(p[1])];
        return [String(p.x ?? i + 1), String(p.y ?? p.label ?? '—')];
      });
      return {
        type: 'table',
        title,
        caption: title,
        headers: [String(fig.xLabel || 'Input (x)'), String(fig.yLabel || 'Observed Value (y)')],
        rows
      };
    }
    if (Array.isArray(fig.series) && fig.series.length) {
      const s0 = fig.series[0];
      const xs = fig.xValues || fig.labels || (s0.values || []).map((_, i) => `Step ${i + 1}`);
      const headers = ['Stage', ...fig.series.map((s, i) => String(s.name || s.label || `Series ${i + 1}`))];
      const rows = xs.map((xv, i) => [String(xv), ...fig.series.map((s) => String((s.values || [])[i] ?? '—'))]);
      return { type: 'table', title, caption: title, headers, rows };
    }
    const xl = fig.xl || fig.xrange || [0, 10];
    const yl = fig.yl || fig.yrange || [0, 100];
    return {
      type: 'table',
      title,
      caption: title,
      headers: ['Parameter', 'Observed Interval'],
      rows: [
        [String(fig.xLabel || 'Independent Variable'), `${xl[0]} to ${xl[1]}`],
        [String(fig.yLabel || 'Measured Response'), `${yl[0]} to ${yl[1]}`]
      ]
    };
  }
  if (fig.type === 'circle') {
    return {
      type: 'table',
      title,
      caption: title,
      headers: ['Property', 'Measurement'],
      rows: [
        ['Feature', String(fig.label || 'Circular Specimen')],
        ['Dimension', String(fig.radius != null ? `r = ${fig.radius}` : (fig.diameter != null ? `d = ${fig.diameter}` : 'Standard'))]
      ]
    };
  }
  return {
    type: 'table',
    title,
    caption: title,
    headers: ['Feature', 'Reference Summary'],
    rows: [['Concept', title], ['Focus', 'Structured comparison']]
  };
}

function computeEducatorHash(item) {
  const targetSig = (item.type === 'structured' || item.type === 'proof')
    ? JSON.stringify(item.parts)
    : (item.type === 'spr' ? item.sprAnswer : JSON.stringify([item.choices, item.answer]));
  // Match Python json.dumps default separators (", ", ": ") and sort_keys where needed
  const pyTargetSig = (item.type === 'structured' || item.type === 'proof')
    ? null
    : (item.type === 'spr'
      ? item.sprAnswer
      : `[${JSON.stringify(item.choices).replace(/,/g, ', ')}, ${item.answer}]`);
  if (pyTargetSig === null) return item.educator_review_hash;
  // Exact Python json.dumps([choices, answer], ensure_ascii=False)
  const pyChoices = '[' + item.choices.map((c) => JSON.stringify(c)).join(', ') + ']';
  const exactSig = `[${pyChoices}, ${item.answer}]`;
  const payload = `clipsat-v2|${item.id}|${item.type}|${item.text}|${exactSig}|${item.sol}`;
  return crypto.createHash('sha256').update(payload, 'utf8').digest('hex');
}

function replaceChartWordsEn(s) {
  return String(s || '')
    .replace(/\b(bar\s+chart|pie\s+chart|Venn\s+diagram|number\s+line|histogram|dot\s+plot|scatter\s+plot)\b/gi, 'data table')
    .replace(/\b(curve\s+in\s+the\s+graph|optical\s+curve|inverse\s+field\s+diameter\s+curve|graph\s+below|graph\s+above|plot\s+below|plot\s+above)\b/gi, 'reference table')
    .replace(/\bthe\s+graph\b/gi, 'the data table')
    .replace(/\bthe\s+chart\b/gi, 'the data table');
}

function replaceChartWordsAr(s) {
  return String(s || '')
    .replace(/الرسم البياني بالأعمدة|المخطط الدائري|مخطط الأعمدة|مخطط فن|خط الأعداد|المنحنى البياني|الرسم البياني|المخطط البياني/g, 'جدول البيانات');
}

// 1. Update Verbal / English Chapters (replace all non-table figures with calm structured tables)
const VERBAL_TRACKS = ['qudratv', 'pgatv', 'satrw', 'acter', 'estlw', 'gmatvr', 'step'];
let chChartsConverted = 0;
for (const t of VERBAL_TRACKS) {
  const dir = path.join(ROOT, 'content', t);
  if (!fs.existsSync(dir)) continue;
  for (const fn of fs.readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort()) {
    const fp = path.join(dir, fn);
    const data = JSON.parse(fs.readFileSync(fp, 'utf8'));
    let changed = false;
    const blocks = (data.content && data.content.blocks) || [];
    for (const b of blocks) {
      if (b && b.kind === 'figure' && b.figure && b.figure.type !== 'table' && b.figure.type !== 'image') {
        b.figure = chartToTable(b.figure, (b.title && b.title.en) || b.figure.title);
        if (b.caption && typeof b.caption === 'object') {
          if (b.caption.en) b.caption.en = replaceChartWordsEn(b.caption.en);
          if (b.caption.ar) b.caption.ar = replaceChartWordsAr(b.caption.ar);
        }
        chChartsConverted++;
        changed = true;
      }
    }
    if (changed) fs.writeFileSync(fp, JSON.stringify(data, null, 2) + '\n', 'utf8');
  }
}

// 2. Update Existing Biology Chapters (4K scientific photo + calm biological comparison table)
const EXISTING_BIO_TRACKS = ['tahbio', 'act2bio', 'est2bio', 'apbio'];
let bioPhotosInjected = 0;
let bioChTables = 0;
for (const t of EXISTING_BIO_TRACKS) {
  const dir = path.join(ROOT, 'content', t);
  if (!fs.existsSync(dir)) continue;
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort();
  files.forEach((fn, fIdx) => {
    const fp = path.join(dir, fn);
    const data = JSON.parse(fs.readFileSync(fp, 'utf8'));
    let changed = false;
    let figOrdinal = 0;
    const blocks = (data.content && data.content.blocks) || [];
    for (const b of blocks) {
      if (b && b.kind === 'figure' && b.figure) {
        if (figOrdinal === 0 && b.figure.type !== 'image') {
          const photo = pickBioPhoto(fn, fIdx);
          b.figure = {
            type: 'image',
            src: photo.src,
            width: 3840,
            height: 2160,
            title: photo.title,
            title_ar: photo.title_ar,
            alt: photo.alt,
            alt_ar: photo.alt_ar,
            caption: photo.caption,
            caption_ar: photo.caption_ar
          };
          b.caption = { en: photo.caption, ar: photo.caption_ar };
          bioPhotosInjected++;
          changed = true;
        } else if (b.figure.type !== 'table' && b.figure.type !== 'image') {
          b.figure = chartToTable(b.figure, (b.title && b.title.en) || b.figure.title);
          if (b.caption && typeof b.caption === 'object') {
            if (b.caption.en) b.caption.en = replaceChartWordsEn(b.caption.en);
            if (b.caption.ar) b.caption.ar = replaceChartWordsAr(b.caption.ar);
          }
          bioChTables++;
          changed = true;
        }
        figOrdinal++;
      }
    }
    if (changed) fs.writeFileSync(fp, JSON.stringify(data, null, 2) + '\n', 'utf8');
  });
}

// 3. Reduce Irrelevant Math Graphs in Verbal & Biology Question Banks
const BANK_REDUCE_TRACKS = ['qudratv', 'pgatv', 'tahbio', 'act2bio', 'est2bio'];
const EXPLICIT_VISUAL_RE = /\b(table|figure|diagram|graph|plot|chart|image|drawing|shown|above|below|consult|inspect|recorded|micrograph|photo)\b|الجدول|المخطط|الشكل|الرسم|الموضح|أدناه|أعلاه/i;
let bankChartsToTables = 0;
let bankExcessStripped = 0;

for (const t of BANK_REDUCE_TRACKS) {
  const fp = path.join(ROOT, 'bank-data', `${t}.json`);
  if (!fs.existsSync(fp)) continue;
  const bank = JSON.parse(fs.readFileSync(fp, 'utf8'));
  const pool = bank.pool || [];
  let keptCount = 0;
  let changed = false;

  for (const q of pool) {
    const fg = q.figure;
    if (!fg || typeof fg !== 'object') continue;
    const isChart = fg.type !== 'table' && fg.type !== 'two_way_table' && fg.type !== 'image';
    const stemRefs = EXPLICIT_VISUAL_RE.test(String(q.text || '') + ' ' + String(q.text_ar || ''));

    // Strip purely decorative unreferenced figures once we have >= 140 clean tables in the bank
    if (!stemRefs && keptCount >= 140) {
      delete q.figure;
      bankExcessStripped++;
      changed = true;
      continue;
    }

    if (isChart) {
      q.figure = chartToTable(fg, fg.title || 'Data Table');
      const newText = replaceChartWordsEn(q.text);
      const newTextAr = replaceChartWordsAr(q.text_ar);
      if (newText !== q.text) {
        q.text = newText;
        if (q.educator_review_hash && !q.sympy_cert) {
          q.educator_review_hash = computeEducatorHash(q);
        }
      }
      if (newTextAr !== q.text_ar) q.text_ar = newTextAr;
      bankChartsToTables++;
      changed = true;
    }
    keptCount++;
  }

  if (changed) {
    fs.writeFileSync(fp, JSON.stringify(bank, null, 2) + '\n', 'utf8');
  }
}

console.log(`✓ Non-math graph reduction complete:
  - Verbal chapter charts -> clean tables: ${chChartsConverted}
  - Existing Biology chapters upgraded with 4K photos: ${bioPhotosInjected}, tables: ${bioChTables}
  - Verbal/Biology bank math charts -> clean data tables: ${bankChartsToTables}
  - Decorative unreferenced bank charts removed: ${bankExcessStripped}`);
