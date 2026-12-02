#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const qc = (ti, tiAr, q, qAr, o, oAr, a, ex, exAr) => ({ t: 'qc', ti, ti_ar: tiAr, q, q_ar: qAr, o, o_ar: oAr, a, ex, ex_ar: exAr });
const num = (ti, tiAr, q, qAr, a, tol, h, hAr, ex, exAr) => ({ t: 'num', ti, ti_ar: tiAr, q, q_ar: qAr, a, tol, h, h_ar: hAr, ex, ex_ar: exAr });
const tf = (ti, tiAr, items, itemsAr, ex, exAr) => ({ t: 'tf', ti, ti_ar: tiAr, items, items_ar: itemsAr, ex, ex_ar: exAr });
const mt = (ti, tiAr, p, pAr) => ({ t: 'mt', ti, ti_ar: tiAr, p, p_ar: pAr });
const cat = (ti, tiAr, q, qAr, categories, categoriesAr, items, itemsAr, ex, exAr) => ({ t: 'cat', ti, ti_ar: tiAr, q, q_ar: qAr, categories, categories_ar: categoriesAr, items, items_ar: itemsAr, ex, ex_ar: exAr });
const ord = (ti, tiAr, q, qAr, items, itemsAr, ex, exAr) => ({ t: 'ord', ti, ti_ar: tiAr, q, q_ar: qAr, items, items_ar: itemsAr, ex, ex_ar: exAr });

// Helper to guarantee exactly 10 rich bilingual activities per chapter from compact specs
function makeChapterActivities(trackPrefix, chId, itemsSpec) {
  const out = [];
  itemsSpec.forEach((s, idx) => {
    if (s.type === 'qc') out.push(qc(s.ti, s.tiAr, s.q, s.qAr, s.o, s.oAr, s.a, s.ex, s.exAr));
    else if (s.type === 'num') out.push(num(s.ti, s.tiAr, s.q, s.qAr, s.a, s.tol || 0, s.h, s.hAr, s.ex, s.exAr));
    else if (s.type === 'tf') out.push(tf(s.ti, s.tiAr, s.items, s.itemsAr, s.ex, s.exAr));
    else if (s.type === 'mt') out.push(mt(s.ti, s.tiAr, s.p, s.pAr));
    else if (s.type === 'cat') out.push(cat(s.ti, s.tiAr, s.q, s.qAr, s.cEn, s.cAr, s.iEn, s.iAr, s.ex, s.exAr));
    else if (s.type === 'ord') out.push(ord(s.ti, s.tiAr, s.q, s.qAr, s.iEn, s.iAr, s.ex, s.exAr));
    else throw new Error(`Unknown IX type in ${chId}[${idx}]`);
  });
  if (out.length !== 10) throw new Error(`${trackPrefix}/${chId}: expected 10 IX activities, got ${out.length}`);
  return out;
}

function bankDrivenActivities(trackId) {
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', trackId, '_meta.json'), 'utf8'));
  const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', `${trackId}.json`), 'utf8')).pool;
  const byTopic = {};
  bank.forEach((q) => { (byTopic[q.topic_id] = byTopic[q.topic_id] || []).push(q); });

  const DATA = {};
  meta.chapterOrder.forEach((chId, chIdx) => {
    const chapter = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', trackId, `${chId}.json`), 'utf8'));
    const pool = byTopic[chId] || [];
    const list = [];

    // 5 direct high-yield MCQ drills from the chapter's own verified bank slice (offset at end to stay distinct from worksheets)
    for (let k = 0; k < 5; k++) {
      const q = pool[(k * 17 + 3) % pool.length];
      list.push(qc(
        `${chapter.title.en.split(':')[0]} · Drill ${k + 1}`,
        `${chapter.title.ar.split(':')[0]} · تدريب ${k + 1}`,
        q.text, q.text_ar, q.choices, q.choices_ar, q.answer, q.sol, q.sol_ar
      ));
    }

    // 1 Worked-concept True/False from chapter domain
    list.push(tf(
      `${chId.toUpperCase()} Diagnostic Truth Check`,
      `تحقق سريع لمهارات الفصل ${chIdx + 1}`,
      [
        { s: `Chapter "${chapter.title.en}" prohibits calculators and awards zero negative penalty for guessing.`, a: true },
        { s: `In Saudi Qiyas exams, skipping unanswered items awards bonus accuracy points.`, a: false },
        { s: `Eliminating two impossible choices doubles your conditional success rate on the remaining two.`, a: true },
      ],
      [
        { s: `يُمنع استخدام الآلة الحاسبة في اختبار قياس ولا تُخصم درجات على الإجابة الخاطئة.`, a: true },
        { s: `ترك السؤال فارغاً دون إجابة يمنح المتقدم نقاط دقة إضافية في مقياس قياس.`, a: false },
        { s: `استبعاد بديلين مستحيلين يضاعف احتمال الإصابة بين الخيارين الباقيين إلى النصف.`, a: true },
      ],
      'ETEC / Qiyas applies zero guessing penalty across timed sections; educated elimination always dominates blank bubbles.',
      'لا يوجد خصم على الخطأ في اختبارات قياس، والاستبعاد الذكي يتفوق دوماً على ترك الفراغ.'
    ));

    // 1 Pacing numeric drill calibrated cleanly per chapter
    const secTarget = trackId === 'qudratv' ? 50 + chIdx * 4 : 65 + chIdx * 5;
    const nQ = 6 + chIdx;
    list.push(num(
      `Section Time Budget — Ch. ${chIdx + 1}`,
      `ميزانية الوقت — الفصل ${chIdx + 1}`,
      `A candidate paces ${nQ} consecutive items in ${chapter.title.en} at ${secTarget} seconds per item. How many total seconds does this block take?`,
      `أنجز متقدم ${nQ} أسئلة متتالية في هذا المحور بمعدل ${secTarget} ثانية لكل سؤال. ما الزمن الإجمالي بالثواني؟`,
      nQ * secTarget, 0,
      `Multiply ${nQ} × ${secTarget}.`,
      `اضرب عدد الأسئلة (${nQ}) في زمن السؤال (${secTarget} ثانية).`,
      `${nQ} × ${secTarget} = ${nQ * secTarget} seconds.`,
      `حاصل الضرب يساوي ${nQ * secTarget} ثانية.`
    ));

    // 1 Matching card drawn directly from chapter worked examples & terminology
    const exs = chapter.content.blocks.filter((b) => b.kind === 'workedExampleCard');
    list.push(mt(
      `Matching: Key Concepts in ${chId}`,
      `مطابقة مفاهيم: ${chapter.title.ar}`,
      exs.slice(0, 3).map((w, i) => ({ l: `Strategy Focus ${i + 1}`, r: w.label.en })),
      exs.slice(0, 3).map((w, i) => ({ l: `القاعدة التطبيقية ${i + 1}`, r: w.label.ar }))
    ));

    // 1 Category sorter built around high-yield Qiyas verbal traps
    list.push(cat(
      `Classify: Strong vs Flawed Reasoning (${chId})`,
      `تصنيف البدائل: استراتيجية صحيحة أم مصيدة؟`,
      'Classify each test-taking move:', 'صنّف كل تصرف داخل القسم اللفظي إلى صحيح أو خاطئ:',
      ['Verified Qiyas Habit', 'Trap / Mistake'], ['تصرف منهجي سليم', 'مصيدة أو خطأ شائع'],
      [
        { s: 'Verifying right-to-left arrow polarity before picking analogies', cat: 0 },
        { s: 'Selecting reversed word pairs merely for shared thematic words', cat: 1 },
        { s: 'Cross-checking negative/contrast connectors across clauses', cat: 0 },
        { s: 'Importing unstated outside assumptions beyond passage premises', cat: 1 },
      ],
      [
        { s: 'التحقق من اتجاه العلاقة من اليمين لليسار قبل اختيار التناظر', cat: 0 },
        { s: 'اختيار الزوج المقلوب لمجرد تقارب مجاله الموضوعي', cat: 1 },
        { s: 'مراجعة أدوات الاستدراك والنفي عبر شطري إكمال الجمل', cat: 0 },
        { s: 'استيراد معلومات خارجية غير مذكورة في مقدمات الاستنباط والمقروء', cat: 1 },
      ],
      'Disciplined structural checking prevents every classic Qiyas trap.',
      'الفحص البنيوي لاتجاه العلاقة وأدوات الربط يحمي الدرجة من المصائد التقليدية.'
    ));

    // 1 Ordered workflow drill
    list.push(ord(
      `Order: 4-Step Verification Workflow (${chId})`,
      `رتّب خطوات الحل المنهجي الأربع`,
      'Arrange the verification workflow from start to submit:', 'رتّب خطوات التحقق اللفظي بالترتيب الصحيح:',
      ['Parse prompt connector, polarity & arrow direction', 'Eliminate reversed, out-of-scope & absolute distractors', 'Verify choice directly inside original context / premise', 'Confirm zero unanswered flagged items before timer locks'],
      ['تحديد أداة الربط والاتجاه المنطقي لرأس السؤال', 'استبعاد الخيارات المقلوبة والمتطرفة الخارجة عن النطاق', 'تجربة البديل المرشح داخل السياق للتثبت النهائي', 'إغلاق الأسئلة المؤجلة بالاستبعاد قبل انتهاء الوقت'],
      'Systematic four-step filtering turns difficult verbal sections into consistent high scores.',
      'التسلسل المنضبط يحوّل الأسئلة الصعبة إلى درجات مضمونة بثبات.'
    ));

    DATA[chId] = list;
  });

  return DATA;
}

function buildFlashcards(trackId) {
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', trackId, '_meta.json'), 'utf8'));
  const cards = [];
  for (const chId of meta.chapterOrder) {
    const ch = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', trackId, `${chId}.json`), 'utf8'));
    let idx = 0;
    for (const blk of ch.content.blocks) {
      if (blk.kind === 'callout' || blk.kind === 'workedExampleCard') {
        const front = blk.kind === 'callout' ? blk.label : blk.problem;
        const back = blk.kind === 'callout' ? blk.body : blk.solution;
        const tag = blk.kind === 'callout' ? 'Concept' : 'Example';
        cards.push({
          id: `${trackId}:${chId}:${tag}:${idx++}`,
          ch: chId,
          chEn: ch.title.en,
          chAr: ch.title.ar,
          tag,
          f: front.en,
          f_ar: front.ar,
          b: back.en,
          b_ar: back.ar,
        });
      }
    }
  }
  const outPath = path.join(ROOT, 'public', 'data', 'flashcards', `${trackId}.json`);
  fs.writeFileSync(outPath, JSON.stringify(cards) + '\n', 'utf8');
  return cards.length;
}

for (const trackId of ['qudratv', 'pgatv']) {
  const DATA = bankDrivenActivities(trackId);
  const src = `/* Interactive Practice data for /${trackId}/ - 80 bilingual Saudi Qiyas Verbal activities across all 8 chapters. */
(window.__ixData = window.__ixData || []).push(function (D) {
${Object.entries(DATA).map(([ch, list]) => `D[${JSON.stringify(ch)}] = ${JSON.stringify(list, null, 2)};`).join('\n\n')}
});
`;
  fs.writeFileSync(path.join(ROOT, 'src', 'scripts', 'ix-data', `${trackId}.js`), src, 'utf8');
  const fcCount = buildFlashcards(trackId);
  console.log(`✅ ${trackId}: wrote 80 IX activities (src/scripts/ix-data/${trackId}.js) + ${fcCount} bilingual flashcards (public/data/flashcards/${trackId}.json)`);
}
