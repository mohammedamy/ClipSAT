#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const Red = require('../src/scripts/modules/05e-redundancy-check.js');

const ROOT = path.resolve(__dirname, '..');

const TRACK_UNITS = {
  qudratv: [
    { num: '0.01', slug: 'qudv-system-and-strategy', topic: 'qudv-about', title: 'GAT Qudrat Verbal Architecture & Timing', title_ar: 'هيكلة القدرات اللفظي وإدارة الوقت', sub: 'ETEC / Qiyas Verbal · No Calculator', sub_ar: 'هيئة تقويم التعليم (قياس) · القسم اللفظي' },
    { num: '1.01', slug: 'verbal-analogies-mastery', topic: 'qudv-analogies', title: 'Verbal Analogies & Relationship Bridges', title_ar: 'التناظر اللفظي وجسور العلاقات والاتجاه', sub: '24+ Canonical Relations · Directionality', sub_ar: '٢٤ علاقة معتمدة · ضبط الاتجاه من اليمين لليسار' },
    { num: '2.01', slug: 'sentence-completion-connectors', topic: 'qudv-completion', title: 'Sentence Completion & Logic Connectors', title_ar: 'إكمال الجمل واستراتيجيات التوافق والاستدراك', sub: 'Discourse Polarity & Grammatical Agreement', sub_ar: 'التوافق اللغوي والمنطقي بين شطري الجملة' },
    { num: '3.01', slug: 'contextual-error-detection', topic: 'qudv-context-error', title: 'Contextual Error Detection & Antonym Healing', title_ar: 'الخطأ السياقي وكشف الكلمة الشاذة بالتضاد', sub: 'Clause Decomposition & Semantic Inversion', sub_ar: 'تقسيم الجملة واختبار الأضداد المباشر' },
    { num: '4.01', slug: 'association-and-odd-one-out', topic: 'qudv-odd-word', title: 'Word Association & Odd-One-Out Classification', title_ar: 'الارتباط والاختلاف واستخراج المفردة الشاذة', sub: 'Narrow Taxonomy & Classical Arabic Roots', sub_ar: 'الدوائر التصنيفية الضيقة وجذور الفصحى' },
    { num: '5.01', slug: 'reading-comprehension-passages', topic: 'qudv-reading-comp', title: 'Reading Comprehension, Titles, Pronouns & Links', title_ar: 'استيعاب المقروء وعلاقات الجمل وعائد الضمائر', sub: 'Cause, Explanation, Detail & Title Scoping', sub_ar: 'التعليل والنتيجة والتفصيل والعنوان الشامل' },
    { num: '6.01', slug: 'hijri-centuries-and-decades', topic: 'qudv-centuries-dates', title: 'Hijri Centuries, Decades & Passage Numbers', title_ar: 'القرون والعقود الهجرية وإحصاءات النصوص', sub: 'Qiyas 00-Boundary Rule · SymPy Verified', sub_ar: 'قاعدة حدود القرون والألفاظ الزمنية التراثية' },
    { num: '7.01', slug: 'integrated-verbal-synthesis', topic: 'qudv-verbal-review', title: 'Integrated Verbal Review & Root Polarity Traps', title_ar: 'المراجعة اللفظية الشاملة وفك تشابه الجذور', sub: 'Mixed Exam Simulation · Root Contrast', sub_ar: 'تحديات شاملة وكشف تقابلات الجذور المضللة' },
  ],
  pgatv: [
    { num: '0.01', slug: 'pgatv-blueprint-and-rigor', topic: 'pgatv-about', title: 'PGAT Graduate Verbal & Critical Blueprint', title_ar: 'بنية قدرات الجامعيين اللفظي والتفكير النقدي', sub: 'ETEC / Qiyas Post-Graduate Digital CBT', sub_ar: 'هيئة تقويم التعليم (قياس) · اختبار الدراسات العليا المحوسب' },
    { num: '1.01', slug: 'graduate-epistemic-analogies', topic: 'pgatv-analogies', title: 'Graduate Epistemic & Methodological Analogies', title_ar: 'التناظر الأكاديمي والعلمي المتقدم', sub: 'Research Method, Philosophy & Concept Bridges', sub_ar: 'علاقات المنهج العلمي والتفكير البحثي الفصيح' },
    { num: '2.01', slug: 'academic-sentence-completion', topic: 'pgatv-completion', title: 'Academic Discourse & Policy Sentence Completion', title_ar: 'إكمال الجمل الفكرية والأكاديمية والسياسات', sub: 'Concessive Shifts & Scholarly Collocations', sub_ar: 'الروابط الفكرية والتلازم الاصطلاحي الأكاديمي' },
    { num: '3.01', slug: 'scientific-contextual-error', topic: 'pgatv-context-error', title: 'Scientific & Intellectual Contextual Errors', title_ar: 'الخطأ السياقي في النصوص العلمية والإدارية', sub: 'Methodological Contradictions & Scope Flips', sub_ar: 'رصد التناقض البحثي والمؤسسي والمنهجي' },
    { num: '4.01', slug: 'conceptual-taxonomy-outliers', topic: 'pgatv-odd-word', title: 'Epistemic Classification & Concept Associations', title_ar: 'التصنيف المعرفي والارتباط المفاهيمي للجامعيين', sub: 'Logic vs Fallacy, Stats & Academic Integrity', sub_ar: 'فرز المنهجيات والأدوات والمفاهيم العليا' },
    { num: '5.01', slug: 'research-reading-comprehension', topic: 'pgatv-reading-comp', title: 'Deep Research Reading & Meta-Analysis Evidence', title_ar: 'استيعاب المقروء البحثي ونقد الدراسات', sub: 'Confounders, Qualifications & Data Charts', sub_ar: 'تقييد الاستنتاج وضبط المتغيرات الدخيلة' },
    { num: '6.01', slug: 'critical-reasoning-assumptions', topic: 'pgatv-critical-arg', title: 'Critical Reasoning, Assumptions & Logical Fallacies', title_ar: 'التفكير النقدي والافتراضات الخفية والمغالطات', sub: 'Negation Test, Weaken, Strengthen & Paradox', sub_ar: 'اختبار النفي وتوهين الحجج وتفسير المفارقات' },
    { num: '7.01', slug: 'verbal-deduction-syllogisms', topic: 'pgatv-deduction', title: 'Verbal Deduction, Syllogisms & Venn Logic', title_ar: 'الاستنباط اللغوي والقياس المنطقي وأشكال فن', sub: 'Formal Quantifiers & Contrapositive Rules', sub_ar: 'قواعد التكميم المنطقي والقياس الاستثنائي' },
  ],
};

for (const track of ['qudratv', 'pgatv']) {
  const BANK = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', `${track}.json`), 'utf8')).pool;
  const UNITS = TRACK_UNITS[track];
  const TOPICS_OUT = path.join(ROOT, 'tools', 'worksheet_gen', 'topics', track);
  const WSDATA_OUT = path.join(ROOT, 'public', 'worksheet-data', track);
  fs.mkdirSync(TOPICS_OUT, { recursive: true });
  fs.mkdirSync(WSDATA_OUT, { recursive: true });

  for (const dir of [TOPICS_OUT, WSDATA_OUT]) {
    for (const f of fs.readdirSync(dir)) {
      if (f.endsWith('.json')) fs.unlinkSync(path.join(dir, f));
    }
  }

  const byTopic = {};
  for (const q of BANK) (byTopic[q.topic_id] = byTopic[q.topic_id] || []).push(q);

  const globalTracker = Red.tracker();
  const seenStems = new Set();
  let totalFigs = 0, totalItems = 0;

  for (const u of UNITS) {
    const pool = byTopic[u.topic] || [];
    const pick = (arr, n) => {
      const out = [];
      for (let i = arr.length - 1; i >= 0 && out.length < n; i--) {
        const sk = String(arr[i].text || '').toLowerCase().replace(/\s+/g, ' ').trim();
        if (!seenStems.has(sk) && globalTracker.accepts(arr[i])) {
          globalTracker.add(arr[i]);
          seenStems.add(sk);
          out.push(arr[i]);
        }
      }
      return out.reverse();
    };
    const p1 = pick(pool.filter((q) => q.difficulty === 'easy'), 10);
    const p2 = pick(pool.filter((q) => q.difficulty === 'medium'), 10);
    const p3 = pick(pool.filter((q) => q.difficulty === 'hard'), 10);
    const used = new Set([...p1, ...p2, ...p3].map((q) => q.id));
    const diffs = ['easy', 'medium', 'hard'];
    [p1, p2, p3].forEach((bucket, di) => {
      const sub = pool.filter((q) => q.difficulty === diffs[di]);
      for (let i = sub.length - 1; i >= 0 && bucket.length < 10; i--) {
        const sk = String(sub[i].text || '').toLowerCase().replace(/\s+/g, ' ').trim();
        if (!used.has(sub[i].id) && !seenStems.has(sk)) {
          used.add(sub[i].id);
          seenStems.add(sk);
          bucket.push(sub[i]);
        }
      }
      for (let i = pool.length - 1; i >= 0 && bucket.length < 10; i--) {
        const sk = String(pool[i].text || '').toLowerCase().replace(/\s+/g, ' ').trim();
        if (!used.has(pool[i].id) && !seenStems.has(sk)) {
          used.add(pool[i].id);
          seenStems.add(sk);
          bucket.push(pool[i]);
        }
      }
    });
    const slice = [...p1, ...p2, ...p3];
    if (slice.length !== 30) throw new Error(`${track}/${u.num}: expected 30 items, got ${slice.length}`);

    for (const q of slice) {
      totalItems++;
      if (q.figure) totalFigs++;
    }

    const toEn = (q) => ({ qtype: 'MCQ', q: q.text, choices: q.choices, correct: q.answer, answer: q.sol, explanation: q.sol, difficulty: q.difficulty, ...(q.figure ? { figure: q.figure } : {}) });
    const toAr = (q) => ({ qtype: 'MCQ', q: q.text_ar, choices: q.choices_ar, correct: q.answer, answer: q.sol_ar, explanation: q.sol_ar, difficulty: q.difficulty, ...(q.figure ? { figure: q.figure_ar || q.figure } : {}) });

    const partsEn = [
      { heading: 'Part I — Foundational Fluency (1–10)', questions: p1.map(toEn) },
      { heading: 'Part II — Intermediate Synthesis (11–20)', questions: p2.map(toEn) },
      { heading: 'Part III — Advanced Qiyas Mastery (21–30)', questions: p3.map(toEn) },
    ];
    const partsAr = [
      { heading: 'الجزء الأول — التأسيس السريع (١–١٠)', questions: p1.map(toAr) },
      { heading: 'الجزء الثاني — التعمق والتحليل (١١–٢٠)', questions: p2.map(toAr) },
      { heading: 'الجزء الثالث — تحديات الإتقان العليا (٢١–٣٠)', questions: p3.map(toAr) },
    ];

    const subEn = `ClipSAT Saudi Qiyas Verbal • Unit ${u.num} • 30 Problems + Worked Solutions`;
    const subAr = `ClipSAT — أوراق عمل قياس اللفظية • الوحدة ${u.num} • ٣٠ سؤالاً مع الحلول التفصيلية`;

    fs.writeFileSync(path.join(TOPICS_OUT, `${u.num}-${u.slug}.json`), JSON.stringify({ track, num: u.num, slug: u.slug, title: u.title, sub: u.sub, lang: 'en', subtitle: subEn, sections: partsEn }, null, 2) + '\n', 'utf8');
    fs.writeFileSync(path.join(WSDATA_OUT, `${u.num}.json`), JSON.stringify({ track, num: u.num, slug: u.slug, title: u.title, subtitle: subEn, sections: partsEn }), 'utf8');
    fs.writeFileSync(path.join(TOPICS_OUT, `${u.num}-${u.slug}-ar.json`), JSON.stringify({ track, num: u.num, slug: u.slug, title: u.title_ar, sub: u.sub_ar, lang: 'ar', subtitle: subAr, sections: partsAr }, null, 2) + '\n', 'utf8');
    fs.writeFileSync(path.join(WSDATA_OUT, `${u.num}-ar.json`), JSON.stringify({ track, num: u.num, slug: u.slug, title: u.title_ar, subtitle: subAr, lang: 'ar', sections: partsAr }), 'utf8');
  }
  console.log(`✅ ${track}: wrote 8 EN + 8 AR worksheets (${totalItems} items, ${totalFigs} visuals, 0 global repeats).`);
}
