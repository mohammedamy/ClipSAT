'use strict';

/**
 * Generates bilingual English & Arabic worksheet JSONs (8 EN + 8 AR units each, 30 items per unit)
 * for `satrw`, `acter`, and `estlw` in:
 *   - tools/worksheet_gen/topics/{track}/*.json
 *   - public/worksheet-data/{track}/*.json
 */

const fs = require('fs');
const path = require('path');
const { stripExamTail, jaccardWords } = require('./validate_en_rw_chapter');

const ROOT = path.resolve(__dirname, '..');

function cleanTextForPdf(s) {
  return String(s || '')
    .replace(/<div[^>]*class=["']cs-en-quote["'][^>]*>/gi, '\n')
    .replace(/<\/div>/gi, '')
    .replace(/&amp;/g, '&')
    .replace(/&mdash;/g, '—')
    .replace(/&nbsp;/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const SPECS = {
  satrw: {
    subEn: 'College Board Digital SAT Reading & Writing · No Calculator',
    subAr: 'SAT الرقمي (القراءة والكتابة — College Board) · بدون آلة حاسبة',
    hdrEn: 'ClipSAT Digital SAT R&W',
    hdrAr: 'SAT الرقمي القراءة والكتابة',
    units: [
      { topic: 'satrw-about', num: '0.01', slug: 'satrw-blueprint-and-pacing', titleEn: 'Digital SAT R&W Adaptive Blueprint & Pacing', titleAr: 'نظام القراءة والكتابة التكيّفي وإدارة الوقت في SAT' },
      { topic: 'satrw-words-context', num: '1.01', slug: 'satrw-words-in-context', titleEn: 'Words in Context: Tone Polarity & Collocations', titleAr: 'المفردات في السياق والقطبية الدلالية' },
      { topic: 'satrw-structure-purpose', num: '2.01', slug: 'satrw-structure-cross-text', titleEn: 'Text Structure, Purpose & Cross-Text Connections', titleAr: 'البنية الوظيفية والربط بين النصّين' },
      { topic: 'satrw-central-ideas', num: '3.01', slug: 'satrw-central-ideas-details', titleEn: 'Central Ideas & Close Textual Details', titleAr: 'الفكرة المركزية والتفاصيل الدقيقة' },
      { topic: 'satrw-evidence-inf', num: '4.01', slug: 'satrw-command-of-evidence', titleEn: 'Command of Evidence (Text & Data) & Inferences', titleAr: 'دعم الادعاء بالأدلة النصية والرسوم والاستدلال' },
      { topic: 'satrw-conventions-bounds', num: '5.01', slug: 'satrw-sentence-boundaries', titleEn: 'Conventions I: Sentence Boundaries & Punctuation', titleAr: 'حدود الجمل والفاصلة المنقوطة والنقطتان' },
      { topic: 'satrw-conventions-forms', num: '6.01', slug: 'satrw-form-structure-sense', titleEn: 'Conventions II: Subject-Verb, Tense & Modifiers', titleAr: 'الصيغة ومطابقة الفعل والضمائر والمعدِّلات' },
      { topic: 'satrw-rhetorical-trans', num: '7.01', slug: 'satrw-transitions-synthesis', titleEn: 'Expression of Ideas: Transitions & Rhetorical Synthesis', titleAr: 'الانتقالات المنطقية والتوليف البلاغي للملاحظات' },
    ],
  },
  acter: {
    subEn: 'Enhanced ACT English & Reading · Scale 1–36 · No Calculator',
    subAr: 'اختبار ACT الإنجليزية والقراءة (مقياس ١–٣٦) · بدون آلة حاسبة',
    hdrEn: 'ClipSAT Enhanced ACT E&R',
    hdrAr: 'ACT الإنجليزية والقراءة',
    units: [
      { topic: 'acter-about', num: '0.01', slug: 'acter-format-and-conciseness', titleEn: 'ACT English & Reading Format, Pacing & Conciseness', titleAr: 'نظام ACT الإنجليزية والقراءة وقانون الإيجاز' },
      { topic: 'acter-sentence-struct', num: '1.01', slug: 'acter-sentence-structure', titleEn: 'ACT Sentence Structure: Run-Ons, Parallelism & Mods', titleAr: 'بنية الجملة وإصلاح الشظايا والتوازي في ACT' },
      { topic: 'acter-punctuation', num: '2.01', slug: 'acter-punctuation-mechanics', titleEn: 'ACT Punctuation: Parentheticals, Apostrophes & Colons', titleAr: 'علامات الترقيم والملكية والشرطات في ACT' },
      { topic: 'acter-usage-style', num: '3.01', slug: 'acter-knowledge-of-language', titleEn: 'Knowledge of Language: Conciseness, Tone & Idioms', titleAr: 'فصاحة اللغة والإيجاز وتناسق الأسلوب' },
      { topic: 'acter-production-org', num: '4.01', slug: 'acter-production-of-writing', titleEn: 'Production of Writing: Add/Delete & Organization', titleAr: 'إنتاج الكتابة وقرار الإضافة والربط بين الفقرات' },
      { topic: 'acter-key-ideas', num: '5.01', slug: 'acter-reading-key-ideas', titleEn: 'ACT Reading: Key Ideas, Details & Chronology', titleAr: 'قراءة ACT: الأفكار والتفاصيل والتسلسل الزمني' },
      { topic: 'acter-craft-structure', num: '6.01', slug: 'acter-reading-craft-pov', titleEn: 'ACT Reading: Secondary Word Sense, Tone & POV', titleAr: 'قراءة ACT: المعاني السياقية والنبرة ووجهة النظر' },
      { topic: 'acter-integration-paired', num: '7.01', slug: 'acter-reading-paired-synthesis', titleEn: 'ACT Reading: Integration & Paired Passages (A + B)', titleAr: 'قراءة ACT: التكامل والنصوص المزدوجة أ وب' },
    ],
  },
  estlw: {
    subEn: 'EST I Literacy I (Reading) & II (Writing) · Scale 200–800 · No Calculator',
    subAr: 'اختبار EST I القراءة والكتابة (مقياس ٢٠٠–٨٠٠) · بدون آلة حاسبة',
    hdrEn: 'ClipSAT EST I Literacy',
    hdrAr: 'EST I القراءة والكتابة',
    units: [
      { topic: 'estlw-about', num: '0.01', slug: 'estlw-literacy-blueprint', titleEn: 'EST I Literacy I + II Timing & Blueprint', titleAr: 'نظام اختبار EST Literacy I + II وتوزيع الدقائق' },
      { topic: 'estlw-reading-ideas', num: '1.01', slug: 'estlw-coupled-evidence-ideas', titleEn: 'Literacy I: Central Ideas & Coupled Evidence Pairs', titleAr: 'القراءة I: الأفكار المركزية وثنائيات الدليل' },
      { topic: 'estlw-reading-evidence', num: '2.01', slug: 'estlw-quantitative-integration', titleEn: 'Literacy I: Charts, Tables & Data Synthesis', titleAr: 'القراءة I: دمج الرسوم والجداول مع النص' },
      { topic: 'estlw-reading-rhetoric', num: '3.01', slug: 'estlw-rhetoric-persuasion', titleEn: 'Literacy I: Rhetorical Devices, Diction & Purpose', titleAr: 'القراءة I: البلاغة وأساليب الإقناع والنبرة' },
      { topic: 'estlw-reading-paired', num: '4.01', slug: 'estlw-paired-passages-critique', titleEn: 'Literacy I: Paired Passages & Author Critique', titleAr: 'القراءة I: النصوص المزدوجة والحوار النقدي' },
      { topic: 'estlw-writing-expression', num: '5.01', slug: 'estlw-writing-expression-org', titleEn: 'Literacy II: Expression, Transitions & Organization', titleAr: 'الكتابة II: التعبير البلاغي والانتقالات والترتيب' },
      { topic: 'estlw-writing-conventions', num: '6.01', slug: 'estlw-writing-grammar-concord', titleEn: 'Literacy II: Verbs, Inverted Subjects & Pronouns', titleAr: 'الكتابة II: مطابقة الفعل والضمائر والأزمنة' },
      { topic: 'estlw-writing-punctuation', num: '7.01', slug: 'estlw-writing-punctuation-rules', titleEn: 'Literacy II: Punctuation, Restrictive Clauses & Lists', titleAr: 'الكتابة II: الترقيم وقوائم المنقوطة وحدود الجمل' },
    ],
  },
  step: {
    subEn: 'ETEC / Qiyas STEP English Proficiency · Scale 0–100 (CEFR A2–C1) · No Calculator',
    subAr: 'اختبار كفايات اللغة الإنجليزية STEP (قياس · ٠–١٠٠) · بدون آلة حاسبة',
    hdrEn: 'ClipSAT Qiyas STEP',
    hdrAr: 'كفايات اللغة الإنجليزية STEP',
    units: [
      { topic: 'step-about', num: '0.01', slug: 'step-blueprint-cefr-pacing', titleEn: 'STEP Blueprint, 0–100 Scale, CEFR Tiers & Pacing', titleAr: 'مخطط اختبار STEP ومقياس ٠–١٠٠ ومستويات CEFR وإدارة الوقت' },
      { topic: 'step-reading-main', num: '1.01', slug: 'step-reading-main-ideas', titleEn: 'Reading I: Main Idea, Best Title, Purpose & Tone', titleAr: 'استيعاب المقروء ١: الفكرة الرئيسة والعنوان والغرض والنبرة' },
      { topic: 'step-reading-detail', num: '2.01', slug: 'step-reading-details-vocab', titleEn: 'Reading II: Details, Vocab-in-Context, Referents & Tables', titleAr: 'استيعاب المقروء ٢: التفاصيل والمفردات والضمائر والجداول' },
      { topic: 'step-grammar-verbs', num: '3.01', slug: 'step-grammar-verbs-modals', titleEn: 'Structure I: Verb Tenses, Conditionals, Passive & Modals', titleAr: 'التراكيب ١: الأزمنة والشرطيات والمبني للمجهول والأفعال الناقصة' },
      { topic: 'step-grammar-clauses', num: '4.01', slug: 'step-grammar-clauses-concord', titleEn: 'Structure II: Subject–Verb Concord, Clauses & Prepositions', titleAr: 'التراكيب ٢: المطابقة وجمل الوصل والمصادر وحروف الجر' },
      { topic: 'step-listening-dialog', num: '5.01', slug: 'step-listening-dialogues', titleEn: 'Listening I: Short Dialogues, Idioms & Implied Meaning', titleAr: 'فهم المسموع ١: الحوارات القصيرة والتعبيرات الاصطلاحية' },
      { topic: 'step-listening-talks', num: '6.01', slug: 'step-listening-announcements-talks', titleEn: 'Listening II: Announcements, Schedules & Mini-Lectures', titleAr: 'فهم المسموع ٢: الإعلانات وجداول المواعيد والمحاضرات القصيرة' },
      { topic: 'step-comp-analysis', num: '7.01', slug: 'step-compositional-analysis', titleEn: 'Compositional Analysis: Mechanics, Error ID, Transitions & Unity', titleAr: 'التحليل الكتابي: الترقيم وكشف الأخطاء وأدوات الربط وتماسك الفقرة' },
    ],
  },
};

function sample30NonRepeating(items, unitLabel) {
  const bodyNormCache = new Map();
  const normBody = (q) => {
    if (!bodyNormCache.has(q.id)) bodyNormCache.set(q.id, stripExamTail(q.text));
    return bodyNormCache.get(q.id);
  };
  const choiceSetKey = (q) => JSON.stringify((q.choices || []).map((c) => String(c).trim()).sort());

  const pickMaxDiversity = (poolArr, need, chosen, usedIds, usedChoiceSets, usedSubskills, usedAnswers) => {
    const out = [];
    while (out.length < need) {
      let best = null;
      let bestScore = -1e9;
      for (const cand of poolArr) {
        if (usedIds.has(cand.id)) continue;
        const csKey = choiceSetKey(cand);
        const bn = normBody(cand);
        let maxJac = 0;
        for (const prev of chosen) {
          const j = jaccardWords(bn, normBody(prev));
          if (j > maxJac) maxJac = j;
        }
        const ansKey = String((cand.choices && cand.choices[cand.answer]) || '').trim().toLowerCase();
        let score = 0;
        if (usedChoiceSets.has(csKey)) score -= 50;
        if (!usedSubskills.has(cand.subskill_id)) score += 12;
        if (!usedAnswers.has(ansKey)) score += 10;
        if (cand.figure && chosen.filter((x) => x.figure).length < 6) score += 6;
        score -= maxJac * 40;
        if (score > bestScore) {
          bestScore = score;
          best = cand;
        }
      }
      if (!best) break;
      usedIds.add(best.id);
      usedChoiceSets.add(choiceSetKey(best));
      usedSubskills.add(best.subskill_id);
      usedAnswers.add(String((best.choices && best.choices[best.answer]) || '').trim().toLowerCase());
      chosen.push(best);
      out.push(best);
    }
    return out;
  };

  const easy = items.filter((q) => q.difficulty === 'easy');
  const med = items.filter((q) => q.difficulty === 'medium');
  const hard = items.filter((q) => q.difficulty === 'hard');

  const chosen = [];
  const usedIds = new Set();
  const usedChoiceSets = new Set();
  const usedSubskills = new Set();
  const usedAnswers = new Set();

  const p1 = pickMaxDiversity(easy, 10, chosen, usedIds, usedChoiceSets, usedSubskills, usedAnswers);
  const p2 = pickMaxDiversity(med, 10, chosen, usedIds, usedChoiceSets, usedSubskills, usedAnswers);
  const p3 = pickMaxDiversity(hard, 10, chosen, usedIds, usedChoiceSets, usedSubskills, usedAnswers);

  const combined = [...p1, ...p2, ...p3];
  if (combined.length < 30) {
    const extra = pickMaxDiversity(items, 30 - combined.length, chosen, usedIds, usedChoiceSets, usedSubskills, usedAnswers);
    combined.push(...extra);
  }
  if (combined.length !== 30) {
    throw new Error(`${unitLabel}: expected 30 worksheet items, got ${combined.length}`);
  }

  // Enforce strict anti-redundancy gate on every 30-item worksheet
  const cSets = new Set(combined.map(choiceSetKey));
  if (cSets.size !== 30) {
    throw new Error(`${unitLabel}: worksheet has duplicate choice sets (${cSets.size}/30 unique)`);
  }
  for (let i = 0; i < combined.length; i++) {
    for (let j = i + 1; j < combined.length; j++) {
      const jac = jaccardWords(normBody(combined[i]), normBody(combined[j]));
      if (jac >= 0.35) {
        throw new Error(`${unitLabel}: worksheet items ${combined[i].id} and ${combined[j].id} overlap (Jaccard=${jac.toFixed(2)})`);
      }
    }
  }

  return [combined.slice(0, 10), combined.slice(10, 20), combined.slice(20, 30)];
}

function formatQuestion(q, lang) {
  const isAr = lang === 'ar';
  const textRaw = isAr ? (q.text_ar || q.text) : q.text;
  const obj = {
    qtype: 'MCQ',
    q: cleanTextForPdf(textRaw),
    choices: (isAr ? (q.choices_ar || q.choices) : q.choices).map(cleanTextForPdf),
    correct: q.answer,
    answer: cleanTextForPdf(isAr ? (q.sol_ar || q.sol) : q.sol),
    explanation: cleanTextForPdf(isAr ? (q.sol_ar || q.sol) : q.sol),
    difficulty: q.difficulty || 'medium',
  };
  const fig = isAr ? (q.figure_ar || q.figure) : q.figure;
  if (fig) obj.figure = fig;
  return obj;
}

function buildTrackWorksheets(trackId) {
  const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', `${trackId}.json`), 'utf8'));
  const spec = SPECS[trackId];
  const topicsDir = path.join(ROOT, 'tools', 'worksheet_gen', 'topics', trackId);
  const dataDir = path.join(ROOT, 'public', 'worksheet-data', trackId);
  fs.mkdirSync(topicsDir, { recursive: true });
  fs.mkdirSync(dataDir, { recursive: true });

  for (const u of spec.units) {
    const unitPool = bank.pool.filter((q) => q.topic_id === u.topic);
    const parts = sample30NonRepeating(unitPool, `${trackId}/${u.topic}`);

    for (const lang of ['en', 'ar']) {
      const isAr = lang === 'ar';
      const hdgs = isAr
        ? ['القسم الأول — التأسيس السريع (١–١٠)', 'القسم الثاني — التحليل والتطبيق (١١–٢٠)', 'القسم الثالث — الإتقان والتحدي (٢١–٣٠)']
        : ['Part I — Foundational Fluency (1–10)', 'Part II — Intermediate Analysis (11–20)', 'Part III — Advanced Exam Mastery (21–30)'];
      const payload = {
        track: trackId,
        num: u.num,
        slug: u.slug,
        title: isAr ? u.titleAr : u.titleEn,
        sub: isAr ? spec.subAr : spec.subEn,
        lang,
        subtitle: isAr
          ? `${spec.hdrAr} • الوحدة ${u.num} • ٣٠ سؤالاً + الحلول الشارحة الكاملة`
          : `${spec.hdrEn} • Unit ${u.num} • 30 Problems + Worked Solutions`,
        sections: parts.map((list, idx) => ({
          heading: hdgs[idx],
          questions: list.map((item) => formatQuestion(item, lang)),
        })),
      };
      const topicFname = isAr ? `${u.num}-${u.slug}-ar.json` : `${u.num}-${u.slug}.json`;
      const dataFname = isAr ? `${u.num}-ar.json` : `${u.num}.json`;
      fs.writeFileSync(path.join(topicsDir, topicFname), JSON.stringify(payload, null, 2) + '\n', 'utf8');
      fs.writeFileSync(path.join(dataDir, dataFname), JSON.stringify(payload), 'utf8');
    }
  }
  console.log(`✅ Built 16 bilingual worksheets (8 EN + 8 AR, 480 problems) for ${trackId}`);
}

function main() {
  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const tracks = onlyArg ? onlyArg.slice(7).split(',').filter((t) => SPECS[t]) : ['satrw', 'acter', 'estlw', 'step'];
  for (const trackId of tracks) {
    buildTrackWorksheets(trackId);
  }
}

main();
