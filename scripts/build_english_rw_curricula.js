'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA = require('./english_rw_curricula_data');

function bi(en, ar) {
  return { en, ar };
}

function makeCallout(style, labelEn, labelAr, bodyEn, bodyAr) {
  return { kind: 'callout', style, label: bi(labelEn, labelAr), body: bi(bodyEn, bodyAr) };
}

function makePp(probEn, probAr, solEn, solAr, hints) {
  const hintObjs = (hints || []).map((h) => (
    typeof h === 'string'
      ? bi(h, 'تتبع الدليل النصي والتركيب النحوي خطوة بخطوة ثم استبعد البدائل المتطرفة.')
      : h
  ));
  const defaults = [
    bi('Break clause structure and key claim markers down first.', 'حلّل بنية الجملة وحدّد الكلمات المفتاحية للادعاء والدليل أولاً.'),
    bi('Check logical contrast or causal connectors linking the clauses.', 'تحقق من روابط التضاد أو السببية التي تربط بين أجزاء النص.'),
    bi('Eliminate choices that introduce unsupported scope or grammatical discord.', 'استبعد الخيارات التي تضيف معنى غير مدعوم أو خطأً نحوياً واضحاً.')
  ];
  while (hintObjs.length < 3) {
    hintObjs.push(defaults[hintObjs.length]);
  }
  return {
    kind: 'practiceProblem',
    question: bi(probEn.startsWith('<') ? probEn : `<p>${probEn}</p>`, probAr.startsWith('<') ? probAr : `<p>${probAr}</p>`),
    solution: bi(solEn.startsWith('<') ? solEn : `<p>${solEn}</p>`, solAr.startsWith('<') ? solAr : `<p>${solAr}</p>`),
    hints: hintObjs,
  };
}

function makeWe(titleEn, titleAr, probEn, probAr, solEn, solAr) {
  return {
    kind: 'workedExampleCard',
    label: bi(`Worked Example — ${titleEn}`, `مثال محلول — ${titleAr}`),
    problem: bi(probEn.startsWith('<') ? probEn : `<p>${probEn}</p>`, probAr.startsWith('<') ? probAr : `<p>${probAr}</p>`),
    solution: bi(solEn.startsWith('<') ? solEn : `<p>${solEn}</p>`, solAr.startsWith('<') ? solAr : `<p>${solAr}</p>`),
  };
}

function formatMcqForChapter(q, idx) {
  const letters = ['A', 'B', 'C', 'D'];
  const chEn = (q.choices || []).map((c, i) => `<strong>${letters[i]})</strong> ${c}`).join(' &nbsp;·&nbsp; ');
  const chAr = (q.choices_ar || q.choices || []).map((c, i) => `<strong>${letters[i]})</strong> ${c}`).join(' &nbsp;·&nbsp; ');
  const ansIdx = typeof q.answer === 'number' ? q.answer : 0;
  const ansTxtEn = `${letters[ansIdx]}) ${(q.choices && q.choices[ansIdx]) || ''}`;
  const ansTxtAr = `${letters[ansIdx]}) ${((q.choices_ar && q.choices_ar[ansIdx]) || (q.choices && q.choices[ansIdx]) || '')}`;
  const probEn = `<div class="cs-rw-item"><p>${q.text}</p><p class="cs-rw-opts">${chEn}</p></div>`;
  const probAr = `<div class="cs-rw-item"><div>${q.text_ar}</div><p class="cs-rw-opts" dir="ltr">${chAr}</p></div>`;
  const solEn = `<p><strong>Answer: ${ansTxtEn}</strong><br>${q.sol}</p>`;
  const solAr = `<p><strong>الإجابة: <span dir="ltr">${ansTxtAr}</span></strong><br>${q.sol_ar}</p>`;
  const hints = [0, 1, 2].map((hi) => bi((q.hints && q.hints[hi]) || 'Examine structure and evidence.', (q.hints_ar && q.hints_ar[hi]) || 'افحص التركيب والدليل النصي.'));
  return { probEn, probAr, solEn, solAr, hints, titleEn: `${q.domain || 'Exam Practice'} #${idx}`, titleAr: `${q.domain || 'تطبيق امتحاني'} #${idx}` };
}

function buildTrack({ trackId, metaObj, chapterSpecs, badgeCls, tagCls, trackLabel, psTitle, psIcon, psIntro, njkTitle, njkDesc, njkKw }) {
  const outDir = path.join(ROOT, 'content', trackId);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, '_meta.json'), JSON.stringify(metaObj, null, 2) + '\n', 'utf8');

  const bankPath = path.join(ROOT, 'bank-data', `${trackId}.json`);
  const bankPool = fs.existsSync(bankPath) ? (JSON.parse(fs.readFileSync(bankPath, 'utf8')).pool || []) : [];

  for (const ch of chapterSpecs) {
    const usedStems = new Set([
      ...ch.we.map((x) => String(x[2] || '').slice(0, 60).toLowerCase()),
      ...ch.pp.map((x) => String(x[0] || '').slice(0, 60).toLowerCase())
    ]);
    const chBankItems = bankPool.filter((q) => {
      if (q.topic_id !== ch.id || q.figure || q.type !== 'mcq') return false;
      const key = String(q.text || '').slice(0, 60).toLowerCase();
      if (usedStems.has(key)) return false;
      usedStems.add(key);
      return true;
    });
    const extraWeItems = chBankItems.slice(0, 2);
    const extraPpItems = chBankItems.slice(2, 5);

    const blocks = [
      { kind: 'text', body: bi(ch.introEn, ch.introAr) },
    ];
    if (Array.isArray(ch.cards) && ch.cards.length > 0) {
      blocks.push({
        kind: 'cards',
        items: ch.cards.map(([le, la, ve, va]) => ({ label: bi(le, la), value: bi(ve, va) })),
      });
    }
    if (Array.isArray(ch.syllabusRows) && ch.syllabusRows.length > 0) {
      blocks.push({
        kind: 'syllabusMap',
        title: `${psIcon} ${njkTitle.split('—')[0].trim()} — Curriculum Weighting`,
        note: 'Eight interactive chapters covering 100% of Reading, Grammar, Rhetorical Strategy, and Quantitative Evidence (1,280 verified items).',
        rows: ch.syllabusRows.map(([topic, pct, pctText, tags]) => ({
          topic,
          barPercent: pct,
          pctText,
          tags: tags.map((t) => ({ text: t, className: 'sat-tag', style: 'font-size:11px' })),
        })),
      });
    }
    const extraWeBlocks = extraWeItems.map((q, k) => {
      const f = formatMcqForChapter(q, k + 3);
      return makeWe(f.titleEn, f.titleAr, f.probEn, f.probAr, f.solEn, f.solAr);
    });
    const extraPpBlocks = extraPpItems.map((q, k) => {
      const f = formatMcqForChapter(q, k + 3);
      return makePp(f.probEn, f.probAr, f.solEn, f.solAr, f.hints);
    });

    blocks.push(
      makeCallout('def', ch.defLabelEn, ch.defLabelAr, ch.defEn, ch.defAr),
      { kind: 'figure', figure: ch.fig1, caption: bi(ch.fig1CapEn, ch.fig1CapAr) },
      { kind: 'text', body: bi(ch.deepEn, ch.deepAr) },
      makeCallout('thm', ch.thmLabelEn, ch.thmLabelAr, ch.thmEn, ch.thmAr),
      makeCallout(
        'pf',
        'Derivation & Verification Protocol',
        'بروتوكول الاستنتاج والتحقق النصي',
        `<p><strong>Evidence Verification Rule:</strong> For <em>${ch.titleEn}</em>, confirm the syntactic boundary or textual premise explicitly stated in the stimulus, trace the logical warrant separating necessary facts from out-of-scope inference, and test each remaining choice against standard conventions.</p>`,
        `<p><strong>قاعدة التحقق المنطقي:</strong> في محور <em>${ch.titleAr}</em>، حدّد القيد النحوي أو الدليل النصي الصريح داخل الفقرة أولاً، ثم افصل الاستنتاج الضروري عن التعميمات غير المدعومة قبل تثبيت الإجابة النهائية.</p>`
      ),
      ch.explorer,
      { kind: 'figure', figure: ch.fig2, caption: bi(ch.fig2CapEn, ch.fig2CapAr) },
      makeCallout('tip', ch.tipLabelEn, ch.tipLabelAr, ch.tipEn, ch.tipAr),
      makeCallout('warn', ch.warnLabelEn, ch.warnLabelAr, ch.warnEn, ch.warnAr),
      { kind: 'table', caption: bi(ch.tableCaptionEn, ch.tableCaptionAr), columns: ch.headers, rows: ch.rows },
      ...ch.we.map(([te, ta, pe, pa, se, sa]) => makeWe(te, ta, pe, pa, se, sa)),
      ...extraWeBlocks,
      ...ch.pp.map(([pe, pa, se, sa, hs]) => makePp(pe, pa, se, sa, hs)),
      ...extraPpBlocks,
      { kind: 'seeAlso', links: ch.seeAlso.map(([label, chapterId]) => ({ label, chapterId, trackId })) }
    );

    const chapterObj = {
      id: ch.id,
      chapterNumber: ch.num,
      title: bi(ch.titleEn, ch.titleAr),
      chapterTag: {
        variant: 'pill',
        className: tagCls,
        badgeClassName: badgeCls,
        trackLabel,
        badges: ch.badges,
      },
      content: { blocks },
      quizWidget: { domains: ch.domainList, enabled: true },
    };
    fs.writeFileSync(path.join(outDir, `${ch.id}.json`), JSON.stringify(chapterObj, null, 2) + '\n', 'utf8');
  }

  const psData = DATA.PRACTICE_SETS[trackId];
  const psObj = {
    heading: psTitle,
    icon: psIcon,
    introText: psIntro,
    items: psData.items.slice(0, 50).map((it, i) => ({
      number: i + 1,
      difficulty: it.diff,
      question: bi(it.q, it.qa),
      solution: bi(it.s, it.sa),
      ...(it.fig ? { fig: it.fig } : {}),
    })),
  };
  fs.writeFileSync(path.join(outDir, '_practice-set.json'), JSON.stringify(psObj, null, 2) + '\n', 'utf8');

  const njk = `---\nlayout: base.njk\ntrackId: ${trackId}\npageLocale: "en"\nisRtl: false\nisSyllabusHub: true\ncanonicalPath: "/${trackId}/"\nenAltPath: "/${trackId}/"\narAltPath: "/ar/${trackId}/"\ntitle: "${njkTitle}"\ndescription: "${njkDesc}"\nkeywords: "${njkKw}"\n---\n{% set trackData = migratedContent.${trackId} %}\n{% set pageHeader = trackData.meta.meta.pageHeader %}\n{% set chapters = trackData.chapters %}\n{% set practiceSetId = '${trackId}-practice' %}\n{% set practiceSetIcon = (trackData.practiceSet and trackData.practiceSet.icon) or '${psIcon}' %}\n{% set testGeneratorId = '${trackId}-testgen' %}\n{% set downloadsId = '${trackId}-downloads' %}\n<main id="view-${trackId}" class="view active" data-syllabus-hub="1">\n  {% include "partials/subject-head.njk" %}\n\n  <div class="wrap calc-body">\n    {% include "partials/rail.njk" %}\n\n    <div class="content">\n      {% include "partials/syllabus-hub.njk" %}\n\n      {% set sectionId = '${trackId}-testgen' %}\n      {% set testGenerator = trackData.meta.meta.testGenerator %}\n      {% include "partials/test-generator.njk" %}\n\n      {% set sectionId = '${trackId}-downloads' %}\n      {% set courseMeta = trackData.meta.meta %}\n      {% include "partials/downloads-block.njk" %}\n    </div>\n  </div>\n</main>\n`;
  fs.mkdirSync(path.join(ROOT, 'src', trackId), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'src', trackId, 'index.njk'), njk, 'utf8');
  console.log(`✅ Built content/${trackId}/ (8 chapters + _meta.json + 50-item _practice-set.json) & src/${trackId}/index.njk`);
}

// ── Track Meta Definitions ───────────────────────────────────────────────────
const SATRW_META = {
  id: 'satrw',
  chapterOrder: [
    'satrw-about', 'satrw-words-context', 'satrw-structure-purpose', 'satrw-central-ideas',
    'satrw-evidence-inf', 'satrw-conventions-bounds', 'satrw-conventions-forms', 'satrw-rhetorical-trans',
  ],
  meta: {
    title: bi('Digital SAT Reading & Writing', 'SAT الرقمي — القراءة والكتابة (Reading & Writing)'),
    subtitle: bi(
      'Words in Context, Rhetorical Craft, Evidence & Data Inference, Standard English Conventions, Transitions & Synthesis for College Board Digital SAT (200–800)',
      'الاستعداد الشامل لقسم القراءة والكتابة في اختبار SAT الرقمي (Bluebook): المفردات في السياق، الفكرة والبنية، الأدلة الكمية والنصية، قواعد الترقيم والصيغ المعيارية، والانتقالات والتوليف البلاغي'
    ),
    level: 'Standard',
    color: 'var(--indigo)',
    icon: '📘',
    examBoard: 'College Board',
    scopeNotice: bi(
      '<strong>Digital SAT Full Prep Companion:</strong> Combine this Reading &amp; Writing track (200–800) with ClipSAT’s <a href="/sat/">Digital SAT Math</a> track (200–800) to prepare for the complete 1600-scale Bluebook SAT.',
      '<strong>التكامل الشامل لاختبار SAT الرقمي:</strong> اجمع بين مسار القراءة والكتابة (٢٠٠–٨٠٠) ومسار <a href="/ar/sat/">الرياضيات في SAT الرقمي</a> (٢٠٠–٨٠٠) لتغطية الدرجة الكاملة ١٦٠٠.'
    ),
    tags: ['Digital SAT', 'SAT R&W', 'College Board', 'Bluebook', 'Reading', 'Writing', 'Grammar'],
    officialLinks: [
      { label: bi('College Board — Digital SAT Reading & Writing', 'الموقع الرسمي — القراءة والكتابة في SAT الرقمي'), url: 'https://satsuite.collegeboard.org/sat/whats-on-the-test/reading-writing', note: bi('Official domain blueprints, Bluebook adaptive modules & score scale', 'مواصفات المحاور الأربعة والتوجيه التكيفي من College Board') },
      { label: bi('Bluebook Digital Testing Guide', 'دليل منصة الاختبار الرقمي Bluebook'), url: 'https://bluebook.collegeboard.org/students', note: bi('Annotation, highlighter, flag review & two-stage routing', 'أدوات التظليل والمراجعة والتشغيل الرقمي للاختبار') },
    ],
    downloadsInfo: {
      introText: bi('Download 8 targeted Digital SAT R&W unit worksheets (with solutions) plus 10 printable full-length 54-question adaptive-blueprint practice exams.', 'نزّل ٨ أوراق عمل متخصصة لوحدات القراءة والكتابة في SAT الرقمي مع حلولها، إلى جانب ١٠ اختبارات محاكاة كاملة من ٥٤ سؤالاً للطباعة.'),
      pdfCardTitle: bi('Digital SAT Reading & Writing Study Pack', 'حزمة أوراق العمل والاختبارات — SAT القراءة والكتابة'),
      pdfCardDescription: bi('All 8 Bluebook chapters: Words in Context, Text Structure, Central Ideas, Quantitative Evidence, Boundaries, Verb/Modifier Forms, and Transitions.', 'الفصول الثمانية كاملة: المفردات السياقية، البنية، الفكرة الرئيسة، الأدلة الكمية، حدود الجمل، التراكيب النحوية، والانتقالات البلاغية.'),
      docxCardDescription: bi('Editable companion handouts prepared for US & international Digital SAT classrooms.', 'ملفات قابلة للطباعة والمشاركة في فصول الإعداد لاختبار SAT الرقمي.'),
      worksheetLibraryText: bi('8 topic worksheets (30 items each) + 10 printable 54-question Digital SAT R&W exams with rationales — free.', '٨ أوراق عمل (٣٠ سؤالاً لكل وحدة) + ١٠ اختبارات كاملة قابلة للطباعة مجاناً.'),
    },
    pageHeader: {
      eyebrow: bi('US ADMISSIONS · COLLEGE BOARD DIGITAL SAT (BLUEBOOK)', 'القبول الجامعي · اختبار SAT الرقمي (College Board)'),
      h1: bi('Digital SAT Reading & Writing', 'SAT الرقمي — القراءة والكتابة'),
      stats: [
        { label: bi('Exam Board', 'الجهة المنظمة'), value: bi('College Board', 'College Board') },
        { label: bi('Modules', 'نظام التقديم'), value: bi('2 Adaptive Modules · 54 Qs · 64 min', 'وحدتان متكيفتان · ٥٤ سؤالاً · ٦٤ د') },
        { label: bi('Four Domains', 'المحاور الأربعة'), value: bi('Craft · Info & Ideas · Conventions · Expression', 'الصنعة · المعلومات والأدلة · القواعد · التعبير') },
        { label: bi('Question Bank', 'بنك الأسئلة'), value: bi('1,280 Verified Items + 10 Full Exams', '١٬٢٨٠ سؤالاً محققاً + ١٠ اختبارات كاملة') },
      ],
    },
    testGenerator: {
      hasFullExam: true,
      examTitle: 'College Board Digital SAT Reading & Writing — Full 2-Module Simulation',
      sections: [
        'Module 1 (27 Qs · 32 min): Craft/Structure, Info/Ideas, Conventions & Expression',
        'Module 2 (27 Qs · 32 min): Adaptive-Calibrated Reading, Grammar & Synthesis',
      ],
      introText: bi('Generate a complete 54-question, 64-minute Digital SAT Reading & Writing simulation from ClipSAT’s 1,280-item bank across all four official domains.', 'ولّد اختبار محاكاة كاملاً لقسم القراءة والكتابة في SAT الرقمي (٥٤ سؤالاً في ٦٤ دقيقة) من بنك الأسئلة المكوّن من ١٬٢٨٠ سؤالاً محققاً.'),
      examDescription: bi('Mirrors Bluebook’s 54-question discrete passage blueprint (zero penalty, fixed domain order) with instant diagnostic rationales and bilingual support.', 'يحاكي البنية الرسمية لاختبار Bluebook بدقة (٥٤ سؤالاً دون خصم على الأخطاء) مع شروح فورية ودعم كامل للعربية والإنجليزية.'),
      examButtonLabel: bi('Generate Full Digital SAT R&W Exam (54 Q · 64 min) ↻', 'توليد اختبار SAT القراءة والكتابة الكامل (٥٤ سؤالاً) ↻'),
      examMinutesArg: 64,
      exams: [
        { examTitle: 'College Board Digital SAT Reading & Writing — Full 2-Module Simulation', examButtonLabel: bi('Generate Full Digital SAT R&W Exam (54 Q · 64 min) ↻', 'توليد اختبار SAT القراءة والكتابة الكامل (٥٤ سؤالاً) ↻') },
        { examTitle: 'SAT Reading Module Sprint (Craft, Central Ideas & Evidence · 27 Q · 32 min)', examButtonLabel: bi('Generate Reading & Evidence Sprint (27 Q · 32 min) ↻', 'توليد تدريب الفهم والأدلة (٢٧ سؤالاً) ↻') },
        { examTitle: 'SAT Writing Conventions & Rhetorical Synthesis Drill (27 Q · 20 min)', examButtonLabel: bi('Generate Conventions & Transitions Drill (27 Q · 20 min) ↻', 'توليد تدريب القواعد والانتقالات (٢٧ سؤالاً) ↻') },
      ],
    },
  },
};

const ACTER_META = {
  id: 'acter',
  chapterOrder: [
    'acter-about', 'acter-sentence-struct', 'acter-punctuation', 'acter-usage-style',
    'acter-production-org', 'acter-key-ideas', 'acter-craft-structure', 'acter-integration-paired',
  ],
  meta: {
    title: bi('ACT English & Reading', 'اختبار ACT — الإنجليزية والقراءة الاستيعابية'),
    subtitle: bi(
      'Sentence Structure, Punctuation, Conciseness, Production of Writing, Key Ideas, Author Craft & Paired Synthesis for the Enhanced ACT (1–36 Scale)',
      'الإعداد الكامل لقسمي الإنجليزية والقراءة في اختبار ACT: بنية الجملة، الترقيم، الإيجاز الأسلوبي، إنتاج الكتابة، استرجاع الأفكار، الصنعة البلاغية، والنصوص المزدوجة (مقياس ١–٣٦)'
    ),
    level: 'Standard',
    color: 'var(--gold)',
    icon: '📖',
    examBoard: 'ACT, Inc.',
    scopeNotice: bi(
      '<strong>Complete Enhanced ACT Preparation:</strong> Pair this English &amp; Reading track (50 Eng + 36 Read Qs) with ClipSAT’s <a href="/act/">ACT Math</a> track to train all core quantitative and verbal ACT sub-scores (1–36).',
      '<strong>التكامل الشامل لاختبار ACT:</strong> اجمع بين مسار الإنجليزية والقراءة ومسار <a href="/ar/act/">الرياضيات في ACT</a> لتغطية أقسام الاختبار المركب من ١ إلى ٣٦.'
    ),
    tags: ['ACT', 'ACT English', 'ACT Reading', 'Paired Passages', 'Conciseness', 'Grammar'],
    officialLinks: [
      { label: bi('ACT Official — English & Reading Test Prep', 'البوابة الرسمية لاختبار ACT'), url: 'https://www.act.org/content/act/en/products-and-services/the-act/test-preparation.html', note: bi('Official Enhanced ACT English (50 Qs) & Reading (36 Qs) standards', 'مواصفات اختباري الإنجليزية والقراءة المحدّثة رسمياً من ACT') },
      { label: bi('ACT Reporting Categories Overview', 'دليل محاور التقييم في ACT'), url: 'https://www.act.org/content/act/en/products-and-services/the-act/scores.html', note: bi('1–36 section scale calculation & college benchmark readiness', 'احتساب الدرجة الموزونة من ١ إلى ٣٦ ومعايير الجاهزية الجامعية') },
    ],
    downloadsInfo: {
      introText: bi('Download 8 specialized ACT English & Reading topic worksheets (with solutions) plus 10 printable full-length 86-question simulation papers.', 'نزّل ٨ أوراق عمل متخصصة لوحدات ACT في الإنجليزية والقراءة مع الحلول التفصيلية و١٠ نماذج اختبارات كاملة للطباعة.'),
      pdfCardTitle: bi('ACT English & Reading Study Pack', 'حزمة أوراق العمل — ACT الإنجليزية والقراءة'),
      pdfCardDescription: bi('Covers all 8 ACT domains: Sentence Structure, Punctuation, Usage/Conciseness, Production of Writing, Key Ideas, Craft/POV, and Paired Synthesis.', 'يغطي المحاور الثمانية كاملة: بناء الجمل، الترقيم، الإيجاز، التنظيم الكتابي، الأفكار الرئيسة، النبرة، والنصوص المزدوجة.'),
      docxCardDescription: bi('Printable structured practice drills aligned cleanly with Enhanced ACT pacing.', 'تدريبات منسقة متوافقة مع إيقاع الاختبار المحدث في ACT.'),
      worksheetLibraryText: bi('8 topic worksheets (30 items each) + 10 printable 86-question ACT English & Reading exams — free.', '٨ أوراق عمل (٣٠ سؤالاً لكل وحدة) + ١٠ اختبارات محاكاة كاملة مجاناً.'),
    },
    pageHeader: {
      eyebrow: bi('US & INTERNATIONAL ADMISSIONS · ACT, INC. (SCALE 1–36)', 'القبول الجامعي · اختبار ACT المعتمد (١–٣٦)'),
      h1: bi('ACT English & Reading', 'اختبار ACT — الإنجليزية والقراءة'),
      stats: [
        { label: bi('Exam Board', 'الجهة المنظمة'), value: bi('ACT, Inc.', 'ACT, Inc.') },
        { label: bi('Enhanced Timing', 'التوقيت المعتمد'), value: bi('Eng 50 Qs/35m · Read 36 Qs/40m', 'إنجليزية ٥٠ س/٣٥ د · قراءة ٣٦ س/٤٠ د') },
        { label: bi('Reporting Pillars', 'ركائز التقييم'), value: bi('Conventions · Style · Org · Key Ideas · Paired', 'القواعد · الأسلوب · التنظيم · الفهم · المزدوجة') },
        { label: bi('Question Bank', 'بنك الأسئلة'), value: bi('1,280 Verified Items + 10 Full Exams', '١٬٢٨٠ سؤالاً محققاً + ١٠ اختبارات كاملة') },
      ],
    },
    testGenerator: {
      hasFullExam: true,
      examTitle: 'Enhanced ACT English & Reading — Combined 86-Question Simulation',
      sections: [
        'Section 1 — ACT English (50 Qs · 35 min): Structure, Punctuation, Conciseness & Organization',
        'Section 2 — ACT Reading (36 Qs · 40 min): Literary, Social Sci, Humanities, Natural Sci & Paired',
      ],
      introText: bi('Generate a complete 86-question, 75-minute Enhanced ACT English & Reading simulation from ClipSAT’s 1,280-item bank or launch focused single-section sprints.', 'ولّد اختبار محاكاة شاملاً لقسمي الإنجليزية والقراءة في ACT (٨٦ سؤالاً في ٧٥ دقيقة) أو ابدأ تدريباً مركزاً لكل قسم منفرداً.'),
      examDescription: bi('Models official ACT pacing (42 s/Q English, 67 s/Q Reading, zero penalty) with full explanations.', 'يحاكي وتيرة ACT الرسمية (٣٥ د إنجليزية + ٤٠ د قراءة دون خصم على الأخطاء) مع شروح كاملة.'),
      examButtonLabel: bi('Generate Full ACT English & Reading Exam (86 Q · 75 min) ↻', 'توليد اختبار ACT الإنجليزية والقراءة الكامل (٨٦ سؤالاً) ↻'),
      examMinutesArg: 75,
      exams: [
        { examTitle: 'Enhanced ACT English & Reading — Combined 86-Question Simulation', examButtonLabel: bi('Generate Full ACT English & Reading Exam (86 Q · 75 min) ↻', 'توليد اختبار ACT الإنجليزية والقراءة الكامل (٨٦ سؤالاً) ↻') },
        { examTitle: 'ACT English Mechanics & Rhetoric Sprint (50 Q · 35 min)', examButtonLabel: bi('Generate ACT English Section (50 Q · 35 min) ↻', 'توليد قسم الإنجليزية في ACT (٥٠ سؤالاً) ↻') },
        { examTitle: 'ACT Reading 4-Passage Sprint (36 Q · 40 min)', examButtonLabel: bi('Generate ACT Reading Section (36 Q · 40 min) ↻', 'توليد قسم القراءة في ACT (٣٦ سؤالاً) ↻') },
      ],
    },
  },
};

const ESTLW_META = {
  id: 'estlw',
  chapterOrder: [
    'estlw-about', 'estlw-reading-ideas', 'estlw-reading-evidence', 'estlw-reading-rhetoric',
    'estlw-reading-paired', 'estlw-writing-expression', 'estlw-writing-conventions', 'estlw-writing-punctuation',
  ],
  meta: {
    title: bi('EST I Literacy (Reading & Writing)', 'اختبار EST I Literacy — القراءة والكتابة'),
    subtitle: bi(
      'Literacy I Reading (52 Qs / 65 min) & Literacy II Writing (44 Qs / 35 min): Coupled Evidence, Quantitative Synthesis, Rhetoric, Expression & Punctuation (200–800)',
      'التحضير الكامل لقسمي القراءة (Literacy I: ٥٢ سؤالاً / ٦٥ دقيقة) والكتابة (Literacy II: ٤٤ سؤالاً / ٣٥ دقيقة) في اختبار EST الأول: ثنائيات الدليل، الرسوم البيانية، البلاغة، التعبير، والقواعد'
    ),
    level: 'Standard',
    color: 'var(--teal)',
    icon: '🖋️',
    examBoard: 'Academic Assessment Ltd.',
    scopeNotice: bi(
      '<strong>Complete EST I University Prep:</strong> Pair this EST I Literacy track (200–800) with ClipSAT’s <a href="/est/">EST I Mathematics</a> track (200–800) to prepare across all components of the 1600 EST I certificate.',
      '<strong>التكامل الشامل لاختبار EST I:</strong> اجمع بين مسار القراءة والكتابة EST Literacy ومسار <a href="/ar/est/">الرياضيات في EST</a> لتغطية شهادة القبول الجامعي الكاملة ١٦٠٠.'
    ),
    tags: ['EST', 'EST I', 'EST Literacy', 'Literacy I', 'Literacy II', 'Reading', 'Writing'],
    officialLinks: [
      { label: bi('EST Board Official Portal', 'البوابة الرسمية لاختبارات EST'), url: 'https://est-board.org/', note: bi('Official EST I Literacy I & II test specifications and regional university scoring', 'مواصفات اختباري Literacy I و II ومقياس ٢٠٠–٨٠٠ الرسمي') },
      { label: bi('EST I Literacy Sample Blueprint', 'دليل هيكلة EST I Literacy'), url: 'https://est-board.org/about-est/', note: bi('96 total questions (52 Reading + 44 Writing) over 100 minutes', 'تفاصيل ٩٦ سؤالاً في ١٠٠ دقيقة دون خصم على الأخطاء') },
    ],
    downloadsInfo: {
      introText: bi('Download 8 focused EST I Literacy unit worksheets (with solutions) plus 10 printable full-length 96-question EST Literacy I & II simulation exams.', 'نزّل ٨ أوراق عمل متخصصة لوحدات القراءة والكتابة في EST I مع حلولها، إضافة إلى ١٠ اختبارات محاكاة كاملة من ٩٦ سؤالاً للطباعة.'),
      pdfCardTitle: bi('EST I Literacy Complete Study Pack', 'حزمة أوراق العمل — EST القراءة والكتابة'),
      pdfCardDescription: bi('Covers Literacy I Coupled Evidence, Quantitative Charts, Rhetoric, Paired Texts, and Literacy II Expression, Grammar Concord, and Punctuation.', 'تغطي المحاور الثمانية كاملة في القراءة I والكتابة II مع الرسوم والجداول والحلول الشارحة.'),
      docxCardDescription: bi('Structured printable handouts crafted for EST I STEM & Medical admission prep cohorts.', 'نماذج تدريبية جاهزة لطلاب القبول الجامعي في مسار EST I.'),
      worksheetLibraryText: bi('8 topic worksheets (30 items each) + 10 printable 96-question EST Literacy exams — free.', '٨ أوراق عمل (٣٠ سؤالاً لكل وحدة) + ١٠ اختبارات محاكاة كاملة مجاناً.'),
    },
    pageHeader: {
      eyebrow: bi('EGYPT & REGIONAL ADMISSIONS · EST BOARD (LITERACY I + II)', 'القبول الجامعي · اختبارات EST المعتمدة (Literacy I + II)'),
      h1: bi('EST I Literacy (Reading & Writing)', 'EST I — القراءة والكتابة (Literacy)'),
      stats: [
        { label: bi('Exam Board', 'الجهة المنظمة'), value: bi('Academic Assessment Ltd. (EST)', 'EST Board') },
        { label: bi('Timing & Length', 'الهيكل والتوقيت'), value: bi('Lit I: 52 Qs/65m · Lit II: 44 Qs/35m', 'قراءة ٥٢ س/٦٥ د · كتابة ٤٤ س/٣٥ د') },
        { label: bi('Scale & Domains', 'المقياس والمحاور'), value: bi('200–800 · 7 Literacy Pillars', '٢٠٠–٨٠٠ · ٧ محاور أساسية') },
        { label: bi('Question Bank', 'بنك الأسئلة'), value: bi('1,280 Verified Items + 10 Full Exams', '١٬٢٨٠ سؤالاً محققاً + ١٠ اختبارات كاملة') },
      ],
    },
    testGenerator: {
      hasFullExam: true,
      examTitle: 'EST I Literacy (Reading & Writing) — Full 96-Question Simulation',
      sections: [
        'Literacy I — Reading (52 Qs · 65 min): Ideas, Coupled Evidence, Quant Graphs, Rhetoric & Paired',
        'Literacy II — Writing & Language (44 Qs · 35 min): Expression, Transitions, Concord & Punctuation',
      ],
      introText: bi('Generate a full 96-question, 100-minute EST I Literacy simulation covering Literacy I (52 Qs) and Literacy II (44 Qs), or launch targeted single-paper practice.', 'ولّد اختبار محاكاة كاملاً لاختبار EST I Literacy مكوّناً من ٩٦ سؤالاً في ١٠٠ دقيقة، أو اختبر قسم القراءة أو الكتابة منفرداً.'),
      examDescription: bi('Authentic EST Literacy blueprint balancing Literature/History/Science passages with quantitative editing and standard conventions.', 'يحاكي مواصفات EST الرسمية بدقة بين القراءة التحليلية وتحرير المقالات والجداول الكمية.'),
      examButtonLabel: bi('Generate Full EST I Literacy Exam (96 Q · 100 min) ↻', 'توليد اختبار EST القراءة والكتابة الكامل (٩٦ سؤالاً) ↻'),
      examMinutesArg: 100,
      exams: [
        { examTitle: 'EST I Literacy (Reading & Writing) — Full 96-Question Simulation', examButtonLabel: bi('Generate Full EST I Literacy Exam (96 Q · 100 min) ↻', 'توليد اختبار EST القراءة والكتابة الكامل (٩٦ سؤالاً) ↻') },
        { examTitle: 'EST Literacy I — Reading Section Simulation (52 Q · 65 min)', examButtonLabel: bi('Generate Literacy I Reading Paper (52 Q · 65 min) ↻', 'توليد اختبار القراءة Literacy I (٥٢ سؤالاً) ↻') },
        { examTitle: 'EST Literacy II — Writing & Editing Simulation (44 Q · 35 min)', examButtonLabel: bi('Generate Literacy II Writing Paper (44 Q · 35 min) ↻', 'توليد اختبار الكتابة Literacy II (٤٤ سؤالاً) ↻') },
      ],
    },
  },
};

function patchMathCompanionScopeNotice() {
  const patches = [
    {
      track: 'sat',
      en: '<strong>Complete Digital SAT Prep:</strong> Preparing for the 1600 total scale? Pair this Math track (200–800) with ClipSAT’s <a href="/satrw/">Digital SAT Reading &amp; Writing</a> track (200–800) across all Bluebook adaptive domains.',
      ar: '<strong>التكامل الشامل لاختبار SAT الرقمي:</strong> لبلوغ الدرجة الكاملة ١٦٠٠، اجمع بين مسار الرياضيات هذا ومسار <a href="/ar/satrw/">القراءة والكتابة في SAT الرقمي</a> لتغطية جميع وحدات Bluebook التكيفية.',
    },
    {
      track: 'act',
      en: '<strong>Complete ACT Composite Prep:</strong> Pair this ACT Math track with ClipSAT’s <a href="/acter/">ACT English &amp; Reading</a> track to master all four core ACT reporting pillars (1–36 scale).',
      ar: '<strong>التكامل الشامل لاختبار ACT:</strong> اجمع بين مسار الرياضيات ومسار <a href="/ar/acter/">الإنجليزية والقراءة في ACT</a> لتغطية جميع محاور الدرجة المركبة من ١ إلى ٣٦.',
    },
    {
      track: 'est',
      en: '<strong>Complete EST I Prep:</strong> Pair this EST I Mathematics track (200–800) with ClipSAT’s <a href="/estlw/">EST I Literacy (Reading &amp; Writing)</a> track (200–800) for complete 1600-point university admission readiness.',
      ar: '<strong>التكامل الشامل لاختبار EST I:</strong> اجمع بين مسار الرياضيات هذا ومسار <a href="/ar/estlw/">EST I للقراءة والكتابة (Literacy)</a> للاستعداد الكامل لشهادة ١٦٠٠ الجامعية.',
    },
  ];
  for (const p of patches) {
    const metaPath = path.join(ROOT, 'content', p.track, '_meta.json');
    const obj = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    obj.meta.scopeNotice = bi(p.en, p.ar);
    fs.writeFileSync(metaPath, JSON.stringify(obj, null, 2) + '\n', 'utf8');
    console.log(`✅ Updated companion scopeNotice in content/${p.track}/_meta.json`);
  }
}

function main() {
  buildTrack({
    trackId: 'satrw',
    metaObj: SATRW_META,
    chapterSpecs: DATA.SATRW_CHAPTERS,
    badgeCls: 'est-wt',
    tagCls: 'est-tag',
    trackLabel: 'Digital SAT R&W',
    psTitle: DATA.PRACTICE_SETS.satrw.heading,
    psIcon: DATA.PRACTICE_SETS.satrw.icon,
    psIntro: DATA.PRACTICE_SETS.satrw.introText,
    njkTitle: 'Digital SAT Reading & Writing — Complete Bluebook R&W Guide | ClipSAT',
    njkDesc: 'Free bilingual Digital SAT Reading & Writing guide: 8 interactive chapters, 1,280 verified items, adaptive timing, evidence charts, grammar boundaries, and 10 full exams.',
    njkKw: 'Digital SAT Reading and Writing, Bluebook SAT R&W, SAT grammar boundaries, rhetorical synthesis, ClipSAT',
  });

  buildTrack({
    trackId: 'acter',
    metaObj: ACTER_META,
    chapterSpecs: DATA.ACTER_CHAPTERS,
    badgeCls: 'act-wt',
    tagCls: 'act-tag',
    trackLabel: 'ACT English & Reading',
    psTitle: DATA.PRACTICE_SETS.acter.heading,
    psIcon: DATA.PRACTICE_SETS.acter.icon,
    psIntro: DATA.PRACTICE_SETS.acter.introText,
    njkTitle: 'ACT English & Reading — Complete Enhanced Prep Guide | ClipSAT',
    njkDesc: 'Free bilingual ACT English & Reading curriculum: 8 interactive chapters, 1,280 verified items, conciseness rules, paired passages, and 10 printable exams.',
    njkKw: 'ACT English, ACT Reading, Enhanced ACT prep, paired passages, conciseness, ClipSAT',
  });

  buildTrack({
    trackId: 'estlw',
    metaObj: ESTLW_META,
    chapterSpecs: DATA.ESTLW_CHAPTERS,
    badgeCls: 'qud-wt',
    tagCls: 'qud-tag',
    trackLabel: 'EST I Literacy',
    psTitle: DATA.PRACTICE_SETS.estlw.heading,
    psIcon: DATA.PRACTICE_SETS.estlw.icon,
    psIntro: DATA.PRACTICE_SETS.estlw.introText,
    njkTitle: 'EST I Literacy (Reading & Writing) — Complete Study Guide | ClipSAT',
    njkDesc: 'Free bilingual EST I Literacy I & II curriculum: 8 interactive chapters, 1,280 verified items, coupled evidence, quantitative editing, grammar & punctuation, and 10 exams.',
    njkKw: 'EST I Literacy, EST Reading, EST Writing, EST Egypt prep, ClipSAT',
  });

  patchMathCompanionScopeNotice();
}

main();
