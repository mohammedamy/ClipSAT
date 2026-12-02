#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const Red = require('../src/scripts/modules/05e-redundancy-check.js');

const ROOT = path.resolve(__dirname, '..');
const BANK = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', 'pgat.json'), 'utf8')).pool;

const TOPICS_OUT = path.join(ROOT, 'tools', 'worksheet_gen', 'topics', 'pgat');
const WSDATA_OUT = path.join(ROOT, 'public', 'worksheet-data', 'pgat');
fs.mkdirSync(TOPICS_OUT, { recursive: true });
fs.mkdirSync(WSDATA_OUT, { recursive: true });

// Remove stale files before regenerating cleanly
for (const dir of [TOPICS_OUT, WSDATA_OUT]) {
  for (const f of fs.readdirSync(dir)) {
    if (f.endsWith('.json')) fs.unlinkSync(path.join(dir, f));
  }
}

const UNITS = [
  {
    num: '0.01',
    slug: 'pgat-system-and-strategy',
    topic: 'pgat-about',
    title: 'PGAT Exam Architecture, Scoring & Mental Estimation',
    title_ar: 'بنية اختبار قدرات الجامعيين والمقياس المعياري والتقدير الذهني',
    sub: 'ETEC / Qiyas Graduate CBT · 6 Locked Sections · No Calculator Permitted',
    sub_ar: 'هيئة تقويم التعليم (قياس) · اختبار محوسب من 6 أقسام · بدون آلة حاسبة',
  },
  {
    num: '1.01',
    slug: 'arithmetic-ratios-work-rates',
    topic: 'pgat-arithmetic-ratios',
    title: 'Arithmetic Fluency, Percentages, Mixtures, Work & Motion',
    title_ar: 'الحساب السريع والنسب المئوية والخلطات ومعدلات العمل والحركة',
    sub: 'Quantitative Problem Solving · No Calculator Permitted',
    sub_ar: 'حل المشكلات الكمية · بدون آلة حاسبة',
  },
  {
    num: '2.01',
    slug: 'algebra-exponents-identities',
    topic: 'pgat-algebra-equations',
    title: 'Graduate Algebra, Exponents, Surds & Algebraic Identities',
    title_ar: 'الجبر والأسس والجذور والمتطابقات والمعادلات السريعة',
    sub: 'Quantitative Problem Solving · No Calculator Permitted',
    sub_ar: 'العمليات الجبرية وحل المعادلات · بدون آلة حاسبة',
  },
  {
    num: '3.01',
    slug: 'quantitative-comparisons-qc',
    topic: 'pgat-quant-comparisons',
    title: 'Graduate Quantitative Comparisons (المقارنات الكمية)',
    title_ar: 'المقارنات الكمية للجامعيين وتكتيكات القيم الحدية',
    sub: 'Fixed 4-Option Qiyas Format · Boundary Case Testing & Algebraic Cancellations',
    sub_ar: 'نموذج قياس ذو الخيارات الأربعة الثابتة · اختبار الكسور والسوالب والاختصار',
  },
  {
    num: '4.01',
    slug: 'geometry-and-spatial-3d-nets',
    topic: 'pgat-geometry-spatial',
    title: 'Euclidean Geometry, Shaded Areas & 3D Spatial / Cube Nets',
    title_ar: 'الهندسة المستوية والمساحات المظللة والتفكير المكاني وفرد المكعب',
    sub: 'Spatial Aptitude & Geometry · No Calculator Permitted',
    sub_ar: 'الهندسة والتدوير المكاني والمنظور الثلاثي · بدون آلة حاسبة',
  },
  {
    num: '5.01',
    slug: 'deductive-logic-syllogisms',
    topic: 'pgat-logic-deduction',
    title: 'Deductive Logic, Syllogisms, Venn Diagrams & Ordering Puzzles',
    title_ar: 'الاستدلال المنطقي والقياس الأرسطي وأشكال فن وألغاز الترتيب',
    sub: 'Analytical & Logical Reasoning · Official Qiyas Domains',
    sub_ar: 'الاستنباط المنطقي والعلاقات والشروط · محور أساسي في قدرات الجامعيين',
  },
  {
    num: '6.01',
    slug: 'sequences-and-matrix-patterns',
    topic: 'pgat-sequences-patterns',
    title: 'Sequences, Second Differences, Interleaved Series & Matrix Patterns',
    title_ar: 'المتتابعات الحسابية والهندسية والفروق المتتابعة ومصفوفات الأنماط',
    sub: 'Pattern Recognition · Analytical & Quantitative',
    sub_ar: 'استنتاج الأنماط العددية والجدولية · بدون آلة حاسبة',
  },
  {
    num: '7.01',
    slug: 'data-interpretation-combinatorics',
    topic: 'pgat-data-probability',
    title: 'Data Interpretation, Weighted Averages, Counting & Probability',
    title_ar: 'تحليل البيانات والوسط المرجح ومبدأ العد والاحتمالات',
    sub: 'Statistical Reasoning & Combinatorics · No Calculator Permitted',
    sub_ar: 'قراءة الجداول والرسوم الإحصائية والعد والاحتمال · بدون آلة حاسبة',
  },
];

const byTopic = {};
for (const q of BANK) {
  if (!byTopic[q.topic_id]) byTopic[q.topic_id] = [];
  byTopic[q.topic_id].push(q);
}

function takeUnique(bucket, n, tracker) {
  const picked = [];
  for (let i = bucket.length - 1; i >= 0 && picked.length < n; i--) {
    const q = bucket[i];
    if (tracker.accepts(q)) {
      tracker.add(q);
      picked.push(q);
    }
  }
  return picked.reverse();
}

const globalTracker = Red.tracker();
let totalSvgOrTable = 0;
let totalItems = 0;

for (const u of UNITS) {
  const pool = byTopic[u.topic] || [];
  const easy = pool.filter((q) => q.difficulty === 'easy');
  const med = pool.filter((q) => q.difficulty === 'medium');
  const hard = pool.filter((q) => q.difficulty === 'hard');

  const p1 = takeUnique(easy, 10, globalTracker);
  const p2 = takeUnique(med, 10, globalTracker);
  const p3 = takeUnique(hard, 10, globalTracker);

  const usedIds = new Set([...p1, ...p2, ...p3].map((q) => q.id));
  const topUp = (arr, targetLen) => {
    for (let i = pool.length - 1; i >= 0 && arr.length < targetLen; i--) {
      const q = pool[i];
      if (!usedIds.has(q.id) && globalTracker.accepts(q)) {
        globalTracker.add(q);
        usedIds.add(q.id);
        arr.push(q);
      }
    }
  };
  topUp(p1, 10);
  topUp(p2, 10);
  topUp(p3, 10);

  const slice = [...p1, ...p2, ...p3];
  if (slice.length !== 30) {
    throw new Error(`Expected 30 items for ${u.num}, got ${slice.length}`);
  }
  const repCheck = Red.findRepeats(slice);
  if (repCheck.length > 0) {
    throw new Error(`Redundancy repeat inside ${u.num}: ${JSON.stringify(repCheck)}`);
  }

  for (const q of slice) {
    totalItems++;
    if (q.figure) totalSvgOrTable++;
    if (/\$\d/.test(String(q.text || '') + String(q.sol || ''))) {
      throw new Error(`Raw currency $ detected in ${q.id}`);
    }
  }

  const toEnItem = (q) => {
    let prompt = q.text;
    if (q.qc_col_a && q.qc_col_b) {
      prompt = `${q.text} — Quantity A: ${q.qc_col_a} | Quantity B: ${q.qc_col_b}`;
    }
    const out = {
      qtype: 'MCQ',
      q: prompt,
      choices: q.choices,
      correct: q.answer,
      answer: q.sol,
      explanation: q.sol,
      difficulty: q.difficulty,
    };
    if (q.figure) out.figure = q.figure;
    return out;
  };

  const toArItem = (q) => {
    const tAr = q.text_ar || q.text;
    const colAAr = q.qc_col_a_ar || q.qc_col_a;
    const colBAr = q.qc_col_b_ar || q.qc_col_b;
    const prompt = (colAAr && colBAr)
      ? `${tAr} — القيمة الأولى: ${colAAr} | القيمة الثانية: ${colBAr}`
      : tAr;
    const solAr = q.sol_ar || q.sol;
    const out = {
      qtype: 'MCQ',
      q: prompt,
      choices: q.choices_ar || q.choices,
      correct: q.answer,
      answer: solAr,
      explanation: solAr,
      difficulty: q.difficulty,
    };
    if (q.figure) out.figure = q.figure;
    return out;
  };

  const partsEn = [
    { heading: 'Part I — Foundational Fluency (1–10)', questions: p1.map(toEnItem) },
    { heading: 'Part II — Intermediate Application (11–20)', questions: p2.map(toEnItem) },
    { heading: 'Part III — Advanced Graduate PGAT Synthesis (21–30)', questions: p3.map(toEnItem) },
  ];
  const partsAr = [
    { heading: 'الجزء الأول — مهارات التأسيس والطلاقة (١–١٠)', questions: p1.map(toArItem) },
    { heading: 'الجزء الثاني — التطبيقات المتوسطة والمنطق (١١–٢٠)', questions: p2.map(toArItem) },
    { heading: 'الجزء الثالث — التحديات المتقدمة لقدرات الجامعيين (٢١–٣٠)', questions: p3.map(toArItem) },
  ];

  const subEn = `ClipSAT Post-Graduate Qudrat (PGAT) Practice Worksheet • Unit ${u.num} • 30 Problems + Worked Solutions`;
  const topicEn = {
    track: 'pgat',
    num: u.num,
    slug: u.slug,
    title: u.title,
    sub: u.sub,
    lang: 'en',
    subtitle: subEn,
    sections: partsEn,
  };
  fs.writeFileSync(path.join(TOPICS_OUT, `${u.num}-${u.slug}.json`), JSON.stringify(topicEn, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(WSDATA_OUT, `${u.num}.json`), JSON.stringify({
    track: 'pgat',
    num: u.num,
    slug: u.slug,
    title: u.title,
    subtitle: subEn,
    sections: partsEn,
  }), 'utf8');

  const subAr = `ClipSAT — ورقة عمل قدرات الجامعيين (PGAT) • الوحدة ${u.num} • ٣٠ سؤالاً مع الحلول السريعة`;
  const topicAr = {
    track: 'pgat',
    num: u.num,
    slug: u.slug,
    title: u.title_ar,
    sub: u.sub_ar,
    lang: 'ar',
    subtitle: subAr,
    sections: partsAr,
  };
  fs.writeFileSync(path.join(TOPICS_OUT, `${u.num}-${u.slug}-ar.json`), JSON.stringify(topicAr, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(WSDATA_OUT, `${u.num}-ar.json`), JSON.stringify({
    track: 'pgat',
    num: u.num,
    slug: u.slug,
    title: u.title_ar,
    subtitle: subAr,
    lang: 'ar',
    sections: partsAr,
  }), 'utf8');
}

const figPct = ((totalSvgOrTable / totalItems) * 100).toFixed(1);
console.log(`✅ Wrote ${UNITS.length} EN + ${UNITS.length} AR stratified PGAT worksheet JSONs (${totalItems} items, ${totalSvgOrTable} SVG/table = ${figPct}%, 0 global repeats)`);
