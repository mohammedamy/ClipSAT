#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const qData = require('./verbal_qudratv_data');
const pData = require('./verbal_pgatv_data');
const b = (en, ar) => ({ en, ar });

function makeWe(le, la, pe, pa, se, sa) {
  return { kind: 'workedExampleCard', label: b(le, la), problem: b(pe, pa), solution: b(se, sa) };
}

function makePp(qe, qa, se, sa, hints) {
  return { kind: 'practiceProblem', question: b(qe, qa), solution: b(se, sa), hints: hints.map(([he, ha]) => b(he, ha)) };
}

// Track domains aligned 1:1 with bank-data/qudratv.json and bank-data/pgatv.json
const QUDV_DOMAINS = {
  about: 'GAT Verbal Pacing & Structure',
  analogies: 'Verbal Analogies (التناظر اللفظي)',
  completion: 'Sentence Completion (إكمال الجمل)',
  contextErr: 'Contextual Error (الخطأ السياقي)',
  oddWord: 'Association & Odd-One-Out (الارتباط والمفردة الشاذة)',
  reading: 'Reading Comprehension (استيعاب المقروء)',
  centuries: 'Hijri Centuries, Decades & Passage Logic',
  review: 'Integrated Verbal Synthesis & Traps',
};

const PGATV_DOMAINS = {
  about: 'PGAT Verbal & Critical Blueprint',
  analogies: 'Graduate Academic Analogies',
  completion: 'Academic Sentence Completion',
  contextErr: 'Scientific & Intellectual Contextual Error',
  oddWord: 'Conceptual Classification & Odd-One-Out',
  reading: 'Deep Research Reading Comprehension',
  critical: 'Critical Reasoning, Assumptions & Fallacies',
  deduction: 'Verbal Deduction & Quantified Inferences',
};

function makeExp(id, titleEn, titleAr, ariaEn, ariaAr, capEn, capAr, col1En, col1Ar, col2En, col2Ar, controls, readouts, noteEn, noteAr) {
  const slug = id.replace(/Canvas$/, '');
  return {
    title: b(titleEn, titleAr),
    canvasId: id,
    ariaLabel: b(ariaEn, ariaAr),
    dataPanel: {
      btnId: `${slug}DataBtn`,
      panelId: `${slug}DataPanel`,
      descId: `${slug}DataDesc`,
      rowsId: `${slug}DataRows`,
      caption: b(capEn, capAr),
      columns: [b(col1En, col1Ar), b(col2En, col2Ar)],
    },
    controls,
    readouts,
    note: b(noteEn, noteAr),
  };
}

function ctrlSlider(id, labelEn, labelAr, min, max, value, step, dispId, dispVal, ariaEn, ariaAr) {
  return { id, label: b(labelEn, labelAr), min, max, value, step, valueDisplayId: dispId, valueDisplay: String(dispVal), ariaLabel: b(ariaEn, ariaAr) };
}

function buildTrack(opts) {
  const { trackId, metaObj, trackLabel, badgeClass, specs, dataMod, psTitle, psIcon, psIntro, njkDesc, njkKw, njkTitle } = opts;
  const outDir = path.join(ROOT, 'content', trackId);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, '_meta.json'), JSON.stringify(metaObj, null, 2) + '\n', 'utf8');

  for (const sp of specs) {
    const rich = dataMod.CH_RICH[sp.id];
    const weList = dataMod.EXAMPLES_BY_CH[sp.id];
    const ppList = dataMod.PRACTICE_BY_CH[sp.id];
    const [c0, c1, c2, c3, c4] = rich.callouts.map(([style, label, body]) => ({ kind: 'callout', style, label, body }));

    const blocks = [
      { kind: 'text', body: rich.texts[0] },
      ...(sp.syllabusMap ? [{ kind: 'syllabusMap', ...sp.syllabusMap }] : []),
      c0,
      { kind: 'figure', figure: sp.fig1, caption: b(sp.fig1CapEn, sp.fig1CapAr) },
      { kind: 'text', body: rich.texts[1] },
      c1,
      { kind: 'explorer', ...sp.explorer },
      { kind: 'figure', figure: sp.fig2, caption: b(sp.fig2CapEn, sp.fig2CapAr) },
      c2,
      { kind: 'text', body: rich.texts[2] },
      c3,
      c4,
      { kind: 'table', caption: b(sp.tableCaptionEn, sp.tableCaptionAr), columns: sp.headers, rows: sp.rows },
      ...weList.map(([le, la, pe, pa, se, sa]) => makeWe(le, la, pe, pa, se, sa)),
      ...ppList.map(([qe, qa, se, sa, hs]) => makePp(qe, qa, se, sa, hs)),
      { kind: 'seeAlso', links: sp.seeAlso },
    ];

    const chapterObj = {
      id: sp.id,
      chapterNumber: sp.num,
      title: b(sp.titleEn, sp.titleAr),
      chapterTag: { variant: 'pill', className: 'qud-tag', badgeClassName: badgeClass, trackLabel, badges: sp.badges },
      content: { blocks },
      quizWidget: { domains: sp.domainList, enabled: true },
    };
    fs.writeFileSync(path.join(outDir, `${sp.id}.json`), JSON.stringify(chapterObj, null, 2) + '\n', 'utf8');
  }

  const psItems = dataMod.PS_50.slice(0, 50).map((it, i) => ({
    number: i + 1,
    difficulty: it.diff,
    question: b(it.q, it.qa),
    solution: b(it.s, it.sa),
    ...(it.fig ? { fig: it.fig } : {}),
  }));
  fs.writeFileSync(path.join(outDir, '_practice-set.json'), JSON.stringify({
    heading: psTitle, icon: psIcon, introText: psIntro, items: psItems,
  }, null, 2) + '\n', 'utf8');

  const njk = `---\nlayout: base.njk\ntrackId: ${trackId}\npageLocale: "en"\nisRtl: false\nisSyllabusHub: true\ncanonicalPath: "/${trackId}/"\nenAltPath: "/${trackId}/"\narAltPath: "/ar/${trackId}/"\ntitle: "${njkTitle}"\ndescription: "${njkDesc}"\nkeywords: "${njkKw}"\n---\n{% set trackData = migratedContent.${trackId} %}\n{% set pageHeader = trackData.meta.meta.pageHeader %}\n{% set chapters = trackData.chapters %}\n{% set practiceSetId = '${trackId}-practice' %}\n{% set practiceSetIcon = (trackData.practiceSet and trackData.practiceSet.icon) or '${psIcon}' %}\n{% set testGeneratorId = '${trackId}-testgen' %}\n{% set downloadsId = '${trackId}-downloads' %}\n<main id="view-${trackId}" class="view active" data-syllabus-hub="1">\n  {% include "partials/subject-head.njk" %}\n\n  <div class="wrap calc-body">\n    {% include "partials/rail.njk" %}\n\n    <div class="content">\n      {% include "partials/syllabus-hub.njk" %}\n\n      {% set sectionId = '${trackId}-testgen' %}\n      {% set testGenerator = trackData.meta.meta.testGenerator %}\n      {% include "partials/test-generator.njk" %}\n\n      {% set sectionId = '${trackId}-downloads' %}\n      {% set courseMeta = trackData.meta.meta %}\n      {% include "partials/downloads-block.njk" %}\n    </div>\n  </div>\n</main>\n`;
  fs.mkdirSync(path.join(ROOT, 'src', trackId), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'src', trackId, 'index.njk'), njk, 'utf8');
  console.log(`✅ Built content/${trackId}/ (8 chapters + _meta.json + 50-item _practice-set) & src/${trackId}/index.njk`);
}

// ── Track 34: GAT Qudrat Verbal (`qudratv`) ──────────────────────────────────
const QUDV_META = {
  id: 'qudratv',
  chapterOrder: [
    'qudv-about', 'qudv-analogies', 'qudv-completion', 'qudv-context-error',
    'qudv-odd-word', 'qudv-reading-comp', 'qudv-centuries-dates', 'qudv-verbal-review',
  ],
  meta: {
    title: b('GAT Qudrat — Verbal (القسم اللفظي)', 'اختبار القدرات العامة — القسم اللفظي (قياس)'),
    subtitle: b(
      'Verbal Analogies, Sentence Completion, Contextual Error, Odd-One-Out & Reading Comprehension for Saudi ETEC / Qiyas GAT (Digital CBT & Paper)',
      'الاستعداد الكامل للقسم اللفظي في اختبار القدرات العامة (هيئة تقويم التعليم والتدريب — قياس): التناظر اللفظي، إكمال الجمل، الخطأ السياقي، المفردة الشاذة، واستيعاب المقروء والقرون'
    ),
    level: 'Standard',
    color: 'var(--teal)',
    icon: '📖',
    examBoard: 'ETEC / Qiyas',
    scopeNotice: b(
      '<strong>GAT Qudrat Companion:</strong> Mastering 100% of Saudi Qudrat requires pairing this Verbal track with <a href="/qudrat/">GAT Qudrat Quantitative (القسم الكمي)</a> or preparing for Master’s/PhD via <a href="/pgatv/">Post-Graduate Qudrat Verbal (قدرات الجامعيين اللفظي)</a>.',
      '<strong>التكامل مع القسم الكمي والجامعيين:</strong> لتغطية اختبار القدرات العامة كاملاً، اجمع بين هذا القسم اللفظي ومسار <a href="/ar/qudrat/">القدرات العامة — القسم الكمي</a>، ولخريجي الجامعات تتوفر نسخة <a href="/ar/pgatv/">قدرات الجامعيين اللفظي والتفكير النقدي</a>.'
    ),
    tags: ['Qudrat', 'Qiyas', 'ETEC', 'Saudi', 'Verbal', 'GAT'],
    officialLinks: [
      { label: b('ETEC Official Portal — General Aptitude Test', 'البوابة الرسمية — اختبار القدرات العامة (قياس)'), url: 'https://etec.gov.sa/ar/service/GeneralAptitudeTest/servicegoal', note: b('Official Qiyas GAT Verbal section rules, sample items & Digital CBT policies', 'هيئة تقويم التعليم والتدريب — مواصفات القسم اللفظي في القدرات المحوسب والورقي') },
      { label: b('Qiyas Candidate Services', 'ملف المستفيد — المركز الوطني للقياس'), url: 'https://etec.gov.sa/en/service/GeneralAptitudeTest/serviceSublist', note: b('Registration & Digital CBT center scheduling across Saudi Arabia', 'تسجيل وحجز مواعيد اختبارات القدرات العامة بمقرات قياس') },
    ],
    downloadsInfo: {
      introText: b('Download all 8 GAT Verbal chapter worksheets (Arabic + English answer keys) and 10 full-length Qiyas Verbal printable simulation exams.', 'نزّل ٨ أوراق عمل متخصصة لمهارات القدرات اللفظي مع مفاتيح الإجابة و١٠ اختبارات محاكاة لفظية كاملة للطباعة والمذاكرة.'),
      pdfCardTitle: b('Qudrat Verbal notes & solved examples', 'مذكرة القدرات اللفظي والشروح المحلولة'),
      pdfCardDescription: b('Complete notes covering 25+ analogy relations, discourse connectors, contextual errors, and Hijri century formulas cleanly formatted for print.', 'دليل شامل لعلاقات التناظر الـ ٢٥، والروابط السياقية، وقواعد القرون والعقود، واستيعاب المقروء جاهز للطباعة.'),
      docxCardDescription: b('Editable Word packet (.docx) ideal for classroom training cohorts and Qiyas prep workshops.', 'ملف Word قابل للتحرير مهيأ لدورات القدرات اللفظية وحصص التدريب.'),
      worksheetLibraryText: b('8 unit worksheets + 10 printable full-length Verbal exams with complete solutions — free to download and print.', '٨ أوراق عمل لوحدات القسم اللفظي و١٠ نماذج اختبارات محاكاة كاملة مع الحلول والتبريرات مجاناً.'),
    },
    pageHeader: {
      eyebrow: b('SAUDI NATIONAL ADMISSIONS · ETEC / QIYAS VERBAL', 'الاختبارات الوطنية السعودية · قياس — القسم اللفظي'),
      h1: b('GAT Qudrat — Verbal Section (القدرات العامة اللفظي)', 'اختبار القدرات العامة — القسم اللفظي (قياس)'),
      stats: [
        { label: b('Exam Board', 'الجهة المنظمة'), value: b('ETEC / Qiyas (Saudi Arabia)', 'هيئة تقويم التعليم والتدريب — قياس') },
        { label: b('Delivery', 'نظام الاختبار'), value: b('Digital CBT (المحوسب) & Paper (الورقي) · No Calc', 'محوسب وورقي · أربعة خيارات بدون خصم') },
        { label: b('Core Pillars', 'المهارات الخمس'), value: b('Analogies · Completion · Context Error · Odd-Word · Reading', 'تناظر · إكمال جمل · خطأ سياقي · مفردة شاذة · مقروء') },
        { label: b('Question Bank', 'بنك الأسئلة'), value: b('1,280 Verified Items + 10 Full Exams', '١٬٢٨٠ سؤالاً محققاً + ١٠ اختبارات كاملة') },
      ],
    },
    testGenerator: {
      hasFullExam: true,
      examTitle: 'ETEC / Qiyas GAT Qudrat Verbal — Full Verbal Simulation',
      sections: [
        'Section 1: Verbal Analogies & Sentence Completion (24 Qs · 22 min)',
        'Section 2: Contextual Error & Odd-One-Out Classification (18 Qs · 16 min)',
        'Section 3: Reading Comprehension, Passages & Centuries (23 Qs · 24 min)',
      ],
      introText: b('Generate an authentic ETEC / Qiyas GAT Verbal exam from ClipSAT’s 1,280-item bank, preserving official Verbal Analogy, Sentence Completion, Contextual Error, Odd-Word, and Reading Comprehension proportions.', 'ولّد اختبار قدرات لفظي مطابقاً لمواصفات قياس من بنك ClipSAT المكوّن من ١٬٢٨٠ سؤالاً متوازناً عبر التناظر اللفظي وإكمال الجمل والخطأ السياقي والمفردة الشاذة واستيعاب المقروء والقرون.'),
      examDescription: b('Simulates Saudi Qiyas Verbal pacing (~65 items, 62 min total across 3 blocks, zero guessing penalty) in Arabic-only or English-only mode with step-by-step verbal reasoning explanations.', 'يحاكي توقيت القسم اللفظي في قياس (٦٥ سؤالاً في ٦٢ دقيقة مع شروح وافية بالعربية فقط).'),
      examButtonLabel: b('Generate Full GAT Verbal Exam (65 Q · 62 min) ↻', 'توليد اختبار القدرات اللفظي الشامل (٦٥ سؤالاً) ↻'),
      examMinutesArg: 62,
      exams: [
        { examTitle: 'ETEC / Qiyas GAT Qudrat Verbal — Full Verbal Simulation', examButtonLabel: b('Generate Full GAT Verbal Exam (65 Q · 62 min) ↻', 'توليد اختبار القدرات اللفظي الشامل (٦٥ سؤالاً) ↻') },
        { examTitle: 'GAT Verbal Single CBT Section (24 Q · 25 min)', examButtonLabel: b('Generate Single CBT Verbal Block (24 Q · 25 min) ↻', 'توليد قسم محوسب واحد (٢٤ سؤالاً · ٢٥ د) ↻') },
        { examTitle: 'Qiyas Verbal Analogies & Context Errors Sprint (30 Q)', examButtonLabel: b('Generate Analogies & Context Errors Sprint (30 Q) ↻', 'توليد تدريب التناظر والخطأ السياقي (٣٠ سؤالاً) ↻') },
      ],
    },
  },
};

const ALL_QUDV_DOMAINS = Object.values(QUDV_DOMAINS);
const QUDV_SPECS = [
  {
    id: 'qudv-about', num: 'i',
    titleEn: 'GAT Verbal Blueprint, CBT Pacing & Elimination Tactics',
    titleAr: 'نظام القسم اللفظي في القدرات واستراتيجيات الحل السريع',
    badges: ['Format & CBT Strategy', 'Qiyas Verbal'],
    domainList: ALL_QUDV_DOMAINS,
    fig1: { type: 'bars', title: 'Qiyas GAT Verbal Section Item Distribution (%)', categories: ['Analogies', 'Completion', 'Context Err', 'Reading'], labels: ['Analogies', 'Completion', 'Context Err', 'Reading'], values: [28, 18, 18, 36] },
    fig1CapEn: 'Typical CBT question weight across Qiyas GAT Verbal skills: Reading Comprehension carries the largest reading investment while Analogies & Contextual Error reward rapid 30-second execution.',
    fig1CapAr: 'التوزيع النسبي لمهارات القسم اللفظي المحوسب؛ حيث يستحوذ استيعاب المقروء على المساحة الزمنية الأكبر، وتمنحك مهارات التناظر والإكمال نقاطاً سريعة.',
    fig2: { type: 'plot', title: 'Qiyas Scaled Gain vs Effective Verbal Accuracy Rate', xl: [40, 100], yl: [40, 100], fns: ['50 + 0.5*x'], pts: [[60, 80], [80, 90], [92, 96]], square: true },
    fig2CapEn: 'Completing every verbal question via systematic 2-choice elimination converts marginal misses into 90+ scaled Qudrat verbal scores on the square-lattice growth line.',
    fig2CapAr: 'تأثير تعبئة كل الأسئلة بالاستبعاد المنطقي في رفع الدرجة الموزونة نحو مستوى ٩٠ فأعلى على مقياس قياس.',
    explorer: makeExp(
      'qudvAboutCanvas',
      '⊙ Explorer · Qudrat Verbal Time Allocation & Score Simulator', '⊙ مستكشف · توزيع زمن القسم اللفظي ومحاكي الدرجة',
      'Interactive Qudrat Verbal pacing and score simulator', 'مستكشف تفاعلي لتوقيت القسم اللفظي والدرجة الموزونة',
      'Simulated Verbal section timing & scale output', 'نتائج محاكاة توقيت القسم اللفظي', 'Metric', 'المقياس', 'Value', 'القيمة',
      [
        ctrlSlider('qudvAboutRate', 'Lexical Pace <b>\\(t_L =\\)</b>', 'زمن المفردة المستقلة <b>\\(t_L =\\)</b>', 20, 70, 35, 5, 'qudvAboutRateV', '35s', 'Seconds per standalone verbal item', 'زمن السؤال المستقل'),
        ctrlSlider('qudvAboutAcc', 'Accuracy <b>\\(r =\\)</b>', 'الدقة <b>\\(r =\\)</b>', 45, 100, 84, 1, 'qudvAboutAccV', '84%', 'Overall accuracy percent', 'نسبة الدقة'),
      ],
      [
        { id: 'qudvAboutPassMin', label: b('Passage Budget', 'وقت نصوص المقروء'), colorClass: 'indigo', value: '15.7 min' },
        { id: 'qudvAboutScale', label: b('Est. Scale (/100)', 'الدرجة الموزونة'), colorClass: 'amber', value: '92' },
        { id: 'qudvAboutTier', label: b('Standing', 'التصنيف'), value: 'Excellence Tier (90+)' },
      ],
      'Trimming standalone analogy/completion time from 55s down to 35s frees nearly 5 extra calm minutes for multi-paragraph Reading Comprehension.',
      'اختصار زمن سؤال التناظر وإكمال الجمل إلى ٣٥ ثانية يوفر قرابة ٥ دقائق إضافية لقراءة نصوص استيعاب المقروء بهدوء.'
    ),
    tableCaptionEn: 'Overview of All 5 Saudi Qiyas Verbal Components', tableCaptionAr: 'دليل المهارات الخمس في القسم اللفظي باختبار القدرات العامة',
    headers: [b('Verbal Pillar', 'المهارة اللفظية'), b('Delivery Format', 'مكان الظهور'), b('Target Time', 'الزمن المستهدف'), b('Primary Winning Strategy', 'الاستراتيجية الذهبية')],
    rows: [
      [b('التناظر اللفظي (Analogies)', 'التناظر اللفظي'), b('CBT & Paper', 'محوسب وورقي'), b('25–35 sec', '٢٥–٣٥ ثانية'), b('Lock exact bridge sentence + check arrow direction', 'صياغة جملة علاقة دقيقة ومطابقة الاتجاه')],
      [b('إكمال الجمل (Completion)', 'إكمال الجمل'), b('CBT & Paper', 'محوسب وورقي'), b('35–45 sec', '٣٥–٤٥ ثانية'), b('Map connector polarity (+ / -) & check Blank 2 first', 'فحص قطبية الروابط والتحقق من الفراغ الثاني')],
      [b('الخطأ السياقي (Contextual Error)', 'الخطأ السياقي'), b('CBT & Paper', 'محوسب وورقي'), b('35–45 sec', '٣٥–٤٥ ثانية'), b('Chunk by comma & test direct antonym substitution', 'تقطيع العبارة واستبدال كل خيار بعكسه')],
      [b('المفردة الشاذة (Odd-One-Out)', 'المفردة الشاذة والارتباط'), b('Paper & Prep Drills', 'الورقي والتدريبات'), b('20–30 sec', '٢٠–٣٠ ثانية'), b('Articulate narrow shared property of the 3 agreeing terms', 'تحديد سمة جامعة دقيقة تجمع ٣ مفردات وتُخرج الرابعة')],
      [b('استيعاب المقروء والقرون (Reading)', 'استيعاب المقروء والقرون'), b('CBT & Paper', 'محوسب وورقي'), b('60–90 sec/Q', '٦٠–٩٠ ث/سؤال'), b('Pre-scan questions + compute Hijri centuries accurately', 'قراءة الأسئلة أولاً + إتقان قوانين القرون والعقود')],
    ],
    seeAlso: [
      { label: 'Verbal Analogies (التناظر اللفظي)', chapterId: 'qudv-analogies', trackId: 'qudratv' },
      { label: 'Hijri Centuries & Dates', chapterId: 'qudv-centuries-dates', trackId: 'qudratv' },
      { label: 'GAT Qudrat Quantitative (القسم الكمي)', chapterId: 'qud-about', trackId: 'qudrat' },
    ],
    syllabusMap: {
      title: '📖 Saudi ETEC / Qiyas GAT Verbal — Complete Curriculum Map',
      note: 'Eight interactive chapters covering 100% of Verbal Analogies, Sentence Completion, Contextual Error, Odd-One-Out, Reading Comprehension, and Hijri Centuries/Decades (1,280 verified items).',
      rows: [
        { topic: 'Verbal Analogies & 25+ Canonical Relations', barPercent: 28, pctText: '~28%', tags: [{ text: 'qudv-analogies', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Sentence Completion & Logical Discourse Connectors', barPercent: 18, pctText: '~18%', tags: [{ text: 'qudv-completion', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Contextual Error & Semantic Polarity Inversion', barPercent: 18, pctText: '~18%', tags: [{ text: 'qudv-context-error', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Association & Odd-One-Out Taxonomic Screening', barPercent: 10, pctText: '~10%', tags: [{ text: 'qudv-odd-word', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Reading Comprehension, Inference, Pronouns & Centuries', barPercent: 26, pctText: '~26%', tags: [{ text: 'qudv-reading-comp', className: 'sat-tag', style: 'font-size:11px' }, { text: 'qudv-centuries-dates', className: 'sat-tag', style: 'font-size:11px' }] },
      ],
    },
  },
  {
    id: 'qudv-analogies', num: '1',
    titleEn: 'Verbal Analogies: 25+ Canonical Qiyas Relationships',
    titleAr: 'التناظر اللفظي وعلاقات قياس الـ ٢٥ المعتمدة',
    badges: ['Ch.1 التناظر اللفظي', 'Direction & Bridge'],
    domainList: [QUDV_DOMAINS.analogies],
    fig1: { type: 'bars', title: 'Most Frequent Qiyas Verbal Analogy Relation Families (%)', categories: ['Part/Whole', 'Cause/Eff', 'Ant/Syn', 'Tool/Use', 'Gradation'], labels: ['Part/Whole', 'Cause/Eff', 'Ant/Syn', 'Tool/Use', 'Gradation'], values: [24, 22, 20, 18, 16] },
    fig1CapEn: 'Five core structural relation archetypes account for the vast majority of Qiyas Analogy stems; verifying arrow orientation eliminates half of all distractors.',
    fig1CapAr: 'أبرز خمس عائلات لعلاقات التناظر اللفظي في قياس؛ ومطابقة اتجاه السهم من اليمين إلى اليسار تسقط نصف الخيارات الخادعة.',
    fig2: { type: 'plot', title: 'Analogy Precision Check (Relation Type r vs Direction Match d)', xl: [-3, 3], yl: [-3, 3], fns: ['x'], pts: [[2, 2], [-2, -2]], square: true },
    fig2CapEn: 'Valid analogies align strictly on the positive orientation line (type and direction matched); reversed order reflects across axes onto an invalid inverse trap.',
    fig2CapAr: 'تتطابق الثنائية الصحيحة في النوع والاتجاه معاً، بينما يؤدي قلب الترتيب إلى الانحراف في مسار معكوس مرفوض.',
    explorer: makeExp(
      'qudvAnalogyCanvas',
      '⊙ Explorer · Qiyas Verbal Analogy Relation & Direction Mapper', '⊙ مستكشف · مصنف علاقات التناظر اللفظي واتجاه الربط',
      'Interactive Verbal Analogy relation matcher', 'مستكشف تفاعلي لعلاقات التناظر اللفظي',
      'Selected Qiyas relation, bridge sentence, and canonical match', 'تفاصيل العلاقة وجملة الربط والمثال المطابق', 'Dimension', 'البُعد', 'Pattern Rule', 'القاعدة والمثال',
      [
        { id: 'qudvAnCat', label: b('Relation Family', 'فئة العلاقة'), options: [
          { value: 'part_whole', label: '1. Part → Whole (جزء إلى كل)', selected: true },
          { value: 'cause_eff', label: '2. Cause → Effect (سبب ونتيجة)' },
          { value: 'tool_fn', label: '3. Tool → Function (آلة ووظيفة)' },
          { value: 'gradation', label: '4. Intensity Gradation (تدرج تصاعدي)' },
          { value: 'covering', label: '5. Covering → Creature (تغطية وكائن)' },
          { value: 'antonym', label: '6. Antonym Polarity (تضاد مباشر)' },
        ], value: 'part_whole', ariaLabel: b('Analogy relation category', 'فئة العلاقة') },
        ctrlSlider('qudvAnDir', 'Direction Check <b>(→ vs ←)</b>', 'فحص الاتجاه <b>(طردي / معكوس)</b>', 0, 1, 1, 1, 'qudvAnDirV', 'Matched →', 'Match or reverse arrow direction', 'اتجاه السهم'),
      ],
      [
        { id: 'qudvAnStem', label: b('Anchor Stem', 'رأس السؤال'), colorClass: 'indigo', value: 'غُصْن : شَجَرَة' },
        { id: 'qudvAnBridge', label: b('Bridge Rule', 'جملة الربط'), colorClass: 'amber', value: 'A is a part of B' },
        { id: 'qudvAnMatch', label: b('Choice Verdict', 'الحكم على الخيار'), value: 'صَفْحَة : كِتَاب ✓' },
      ],
      'Toggle Direction Check between Matched (→) and Reversed (←) to see immediately why thematic pairs like بيت : غرفة fail Part → Whole.',
      'جرّب التبديل بين الاتجاه الصحيح والاتجاه المعكوس لملاحظة سبب سقوط المشتتات القريبة كخيار (بيت : غرفة) أمام (غصن : شجرة).'
    ),
    tableCaptionEn: 'Top 8 High-Frequency Verbal Analogy Bridges & Classic Qiyas Traps', tableCaptionAr: 'أبرز ٨ علاقات تناظر في قياس وأشهر مصائدها المعكوسة',
    headers: [b('Relation Type', 'نوع العلاقة'), b('Qiyas Anchor Example', 'مثال قياسي'), b('Exact Bridge Sentence', 'جملة الربط'), b('Reversed Trap to Avoid', 'الفخ المقلوب')],
    rows: [
      [b('Part → Whole', 'جزء ← كل'), b('غُصْن : شَجَرَة', 'غصن : شجرة'), b('A is an integral part inside B', 'أ جزء أصيل من ب'), b('بَيْت : غُرْفَة', 'بيت : غرفة (كل ← جزء)')],
      [b('Cause → Effect', 'سبب ← نتيجة'), b('إِهْمَال : إِخْفَاق', 'إهمال : إخفاق'), b('A directly triggers outcome B', 'أ يؤدي إلى حدوث ب'), b('شِفَاء : دَوَاء', 'شفاء : دواء (نتيجة ← سبب)')],
      [b('Gradation', 'تدرج وتصاعد'), b('سِنَة : نَوْم', 'سنة : نوم'), b('A escalates by degree into B', 'أ تتدرج قوتها لتبلغ ب'), b('نَهَار : لَيْل', 'نهار : ليل (تضاد أو تعاقب)')],
      [b('Tool → Function', 'آلة ووظيفتها'), b('مِجْهَر : تَكْبِير', 'مجهر : تكبير'), b('Instrument A performs action B', 'أ أداة وظيفتها ب'), b('مِقَصّ : قُمَاش', 'مقص : قماش (أداة وما تقع عليه)')],
      [b('Covering → Creature', 'غطاء ← كائن'), b('صُوف : خَرُوف', 'صوف : خروف'), b('Protective coat A covers animal B', 'أ يكسو الكائن ب'), b('طَائِر : رِيش', 'طائر : ريش (كائن ← غطاء)')],
      [b('Producer → Output', 'منتج ← مخرج'), b('نَحْلَة : عَسَل', 'نحلة : عسل'), b('A naturally produces B', 'أ تُنتج المادة ب'), b('مِسْك : غَزَال', 'مسك : غزال (ناتج ← منتج)')],
      [b('Antonymy', 'تضاد'), b('إِيثَار : أَثَرَة', 'إيثار : أثرة'), b('Altruism A directly opposes Ego B', 'أ نقيض تام لـ ب'), b('جُود : سَخَاء', 'جود : سخاء (ترادف خداع)')],
      [b('Place → Resident', 'مسكن ← ساكن'), b('عَرِين : أَسَد', 'عرين : أسد'), b('Habitat A houses creature B', 'أ بيت ومسكن لـ ب'), b('صَقْر : وَكْر', 'صقر : وكر (ساكن ← مسكن)')],
    ],
    seeAlso: [
      { label: 'Sentence Completion (إكمال الجمل)', chapterId: 'qudv-completion', trackId: 'qudratv' },
      { label: 'Association & Odd-One-Out', chapterId: 'qudv-odd-word', trackId: 'qudratv' },
    ],
  },
  {
    id: 'qudv-completion', num: '2',
    titleEn: 'Sentence Completion & Logical Discourse Connectors',
    titleAr: 'إكمال الجمل والروابط المنطقية والسياقية',
    badges: ['Ch.2 إكمال الجمل', 'Discourse Signs'],
    domainList: [QUDV_DOMAINS.completion],
    fig1: { type: 'bars', title: 'Discourse Connector Frequency in Qudrat Sentence Completion', categories: ['Causal (because)', 'Concession (although)', 'Contrast (however)', 'Addition (and/then)'], labels: ['Causal (because)', 'Concession (although)', 'Contrast (however)', 'Addition (and/then)'], values: [30, 32, 24, 14] },
    fig1CapEn: 'Concession and Contrast connectors (رغم، إلا أن، لكن، بل) appear in over half of sentence completion stems to test sign flips between clauses.',
    fig1CapAr: 'أدوات الاستدراك والمقابلة (رغم، إلا أن، لكن، بل) تتصدر أسئلة إكمال الجمل لاختبار قدرتك على رصد تغيّر اتجاه المعنى.',
    fig2: { type: 'plot', title: 'Clause-to-Clause Polarity Mapping (+1 Keep vs -1 Flip)', xl: [-2, 2], yl: [-2, 2], fns: ['x', '-x'], pts: [[1, 1], [1, -1]], square: true },
    fig2CapEn: 'Same-direction connectors preserve clause sign (slope +1); contrastive pivots invert clause polarity cleanly across the x-axis (slope -1).',
    fig2CapAr: 'الروابط التعليلية والطردية تحفظ إشارة المعنى، بينما تعكسها أدوات الاستدراك بين شطري الجملة.',
    explorer: makeExp(
      'qudvCompCanvas',
      '⊙ Explorer · Clause Polarity & Double-Blank Coherence Simulator', '⊙ مستكشف · محاكي قطبية الروابط وتوافق الفراغين',
      'Interactive Sentence Completion polarity simulator', 'مستكشف تفاعلي لتحليل الروابط وقطبية إكمال الجمل',
      'Clause 1 sign, connector pivot, and required Blank 2 target sign', 'حساب القطبية المطلوبة في الفراغين', 'Component', 'المكوّن', 'Evaluated Sign', 'القطبية المطلوبة',
      [
        { id: 'qudvCompPivot', label: b('Connector Type', 'نوع الرابط'), options: [
          { value: '1', label: 'Causal / Supporting (لأن / ولذلك / مما)', selected: true },
          { value: '-1', label: 'Contrast / Concession (رغم / إلا أن / لكن)' },
        ], value: '1', ariaLabel: b('Connector polarity', 'قطبية الرابط') },
        ctrlSlider('qudvCompS1', 'Clause 1 Tone <b>(- / +)</b>', 'اتجاه الشطر الأول <b>(سلبي / إيجابي)</b>', -1, 1, 1, 2, 'qudvCompS1V', '+1 Positive', 'Clause 1 polarity', 'اتجاه الشطر الأول'),
      ],
      [
        { id: 'qudvCompRule', label: b('Sign Product Rule', 'معادلة التوافق'), colorClass: 'indigo', value: '(+1) × (+1) = +1' },
        { id: 'qudvCompNeed', label: b('Required Blank 2', 'مطلب الفراغ الثاني'), colorClass: 'amber', value: 'Positive Constructive (+)' },
        { id: 'qudvCompEx', label: b('Sample Connector', 'مثال جملة'), value: 'نجاح لأن اجتهاد' },
      ],
      'Flip Connector Type to Contrast (-1) while keeping Clause 1 Positive (+1) to observe how concession pivots enforce a negative or cautionary second blank.',
      'حوّل نوع الرابط إلى استدراك (-1) لتشاهد كيف ينقلب الشطر الثاني قسراً نحو النقيض الدلالي.'
    ),
    tableCaptionEn: 'Sentence Completion Connector & Elimination Reference Table', tableCaptionAr: 'المرجع العملي لأدوات الربط ومواضع التصفية في إكمال الجمل',
    headers: [b('Connector Signal', 'أداة الربط'), b('Logical Action', 'الأثر الدلالي'), b('Polarity Transfer', 'انتقال الإشارة'), b('Fast Check Tip', 'مفتاح الحل')],
    rows: [
      [b('لأن / بسبب / إذ', 'لأن / بسبب / إذ'), b('Explains direct reason', 'بيان العلة والسبب'), b('+ → +  or  − → −', 'متطابقة الإشارة'), b('Match positive results with good habits; harm with flaws', 'صل الحسن بالخير والسلبي بعلته')],
      [b('رغم / مع أن / إلا أن', 'رغم / إلا أن / بيد أن'), b('Concedes X yet asserts opposite Y', 'استدراك ومفارقة'), b('+ → −  or  − → +', 'عكس الإشارة'), b('Look for direct opposite contrast across blanks', 'اختر لفظاً يوازن التحدي بالنجاح أو النعمة بالتقصير')],
      [b('كلما ... كلما ...', 'كلما ... ازداد / قلّ'), b('Direct or inverse co-variation', 'تناسب طردي أو عكسي'), b('Monotonic', 'تلازم متصاعد'), b('Watch verbs زاد vs نقص to stay consistent', 'تأكد من اتساق فعلي الزيادة والنقصان')],
      [b('ليس ... بل ...', 'لا ... بل ...'), b('Rejects misconception A, affirms truth B', 'إضراب وتصحيح'), b('Reject A → Affirm B', 'نفي وإثبات مقابل'), b('Put the flawed extreme before بل and core merit after', 'ضع الوهم المرفوض قبل بل والجوهر بعدها')],
    ],
    seeAlso: [
      { label: 'Contextual Error (الخطأ السياقي)', chapterId: 'qudv-context-error', trackId: 'qudratv' },
      { label: 'GAT Verbal Review & Traps', chapterId: 'qudv-verbal-review', trackId: 'qudratv' },
    ],
  },
  {
    id: 'qudv-context-error', num: '3',
    titleEn: 'Contextual Error & Semantic Polarity Inversion',
    titleAr: 'الخطأ السياقي واكتشاف المفردة المعكوسة',
    badges: ['Ch.3 الخطأ السياقي', 'Antonym Swap Test'],
    domainList: [QUDV_DOMAINS.contextErr],
    fig1: { type: 'bars', title: 'Contextual Error Root-Cause Breakdown (%)', categories: ['Antonym Swap', 'Negation Trap', 'Adverb Flip', 'False Cliche'], labels: ['Antonym Swap', 'Negation Trap', 'Adverb Flip', 'False Cliche'], values: [48, 24, 18, 10] },
    fig1CapEn: 'Nearly half of Qiyas Contextual Errors directly swap a bolded noun/adjective with its literal antonym; another quarter hide behind preceding negation particles.',
    fig1CapAr: 'قرابة نصف أخطاء السياق تعتمد على قلب الكلمة بضدها المباشر، وربعها يتخفى خلف أدوات النفي التي تقلب التوقع.',
    fig2: { type: 'plot', title: 'Clause Consistency Score Before vs After Antonym Swap', xl: [-2, 2], yl: [-2, 2], fns: ['-x'], pts: [[-1, 1], [1, -1]], square: true },
    fig2CapEn: 'Swapping the defective option from inverted (-1) to true (+1) crosses the zero contradiction axis while preserving the remaining 3 valid bolded anchors.',
    fig2CapAr: 'استبدال المفردة المخطئة بنقيضها ينقل الجملة فوراً من التناقض إلى التوازن المنطقي التام.',
    explorer: makeExp(
      'qudvCtxCanvas',
      '⊙ Explorer · Clause-Split & Antonym Substitution Tester', '⊙ مستكشف · اختبار تقطيع العبارة واستبدال النقيض',
      'Interactive Contextual Error diagnostic simulator', 'مستكشف تفاعلي لاكتشاف الخطأ السياقي بالتبديل الضدي',
      'Sentence proverb analysis with per-word antonym sanity check', 'نتائج فحص الكلمات الأربع المميزة', 'Tested Word Index', 'الكلمة المختبرة', 'Semantic Fit Verdict', 'حكم الاتساق السياقي',
      [
        ctrlSlider('qudvCtxCase', 'Case Pattern <b>(1..4)</b>', 'نموذج الجملة <b>(١..٤)</b>', 1, 4, 1, 1, 'qudvCtxCaseV', 'Proverb 1', 'Select contextual error example pattern', 'اختر مثالاً'),
        ctrlSlider('qudvCtxFlip', 'Test Antonym Swap <b>(0 / 1)</b>', 'اختبار وضع النقيض <b>(٠ / ١)</b>', 0, 1, 0, 1, 'qudvCtxFlipV', 'Original', 'Toggle original word vs antonym', 'وضع النقيض'),
      ],
      [
        { id: 'qudvCtxTarget', label: b('Suspect Word', 'الكلمة المشكوك فيها'), colorClass: 'indigo', value: 'يصمت (الأحمق يصمت!)' },
        { id: 'qudvCtxFix', label: b('Antonym Repair', 'التصحيح بالضد'), colorClass: 'amber', value: 'يثرثر' },
        { id: 'qudvCtxStatus', label: b('Sentence Truth', 'صحة العبارة'), value: 'Contradicts "بينما الحكيم"' },
      ],
      'Toggle Antonym Swap to 1 to watch how inverting only the erroneous word heals the classical statement cleanly while flipping any other word ruins it.',
      'فعّل اختبار النقيض لتتحقق من أن قلب الكلمة الخاطئة وحدها يعيد للعبارة معناها الصحيح دون بقية الخيارات.'
    ),
    tableCaptionEn: 'Top Antonym & Polarity Traps Seen in Saudi Qiyas Contextual Error', tableCaptionAr: 'أبرز أزواج القلب الدلالي المتكررة في الخطأ السياقي',
    headers: [b('Printed Faulty Word', 'الكلمة الخاطئة في السؤال'), b('Required Antonym Fix', 'التصحيح الصحيح'), b('Signal Trigger', 'مؤشر الكشف')],
    rows: [
      [b('يزداد / يكثر', 'يزداد / يكثر'), b('يقل / يتناقص', 'يقل / يتناقص'), b('Paired with declining cause or negative result', 'وجود سبب مضاد أو خسارة')],
      [b('النجاح / السعادة / الثقة', 'النجاح / الثقة / الحماسة'), b('الفشل / الخسارة / الإحباط', 'الفشل / القطيعة / الإحباط'), b('Coordinated with negative sibling after و', 'معطوفة على كلمة سلبية كالضياع')],
      [b('يتواضع / ينصف / يصبر', 'يتواضع / يصمت / يقبل'), b('يتكبر / يثرثر / يرفض', 'يتكبر / يثرثر / يأبى'), b('Contrast particle بينما or لكن', 'مقابلة بأداة بينما أو بل')],
      [b('أسهل / أسرع / أعلى', 'أعلى / أسرع / أقل'), b('أقل / أبطأ / أصعب', 'أقل / أبطأ / أعسر'), b('Economic/logical law violation (e.g. dumping)', 'مخالفة القانون الطبيعي للمفهوم')],
    ],
    seeAlso: [
      { label: 'Sentence Completion (إكمال الجمل)', chapterId: 'qudv-completion', trackId: 'qudratv' },
      { label: 'GAT Verbal Review', chapterId: 'qudv-verbal-review', trackId: 'qudratv' },
    ],
  },
  {
    id: 'qudv-odd-word', num: '4',
    titleEn: 'Association, Difference & Odd-One-Out',
    titleAr: 'الارتباط والاختلاف والمفردة الشاذة',
    badges: ['Ch.4 المفردة الشاذة', 'Taxonomy & Class'],
    domainList: [QUDV_DOMAINS.oddWord],
    fig1: { type: 'venn', labelA: 'Unified Trio {A,B,C}', labelB: 'Domain Noise', label_a: 'Unified Trio {A,B,C}', label_b: 'Domain Noise', onlyA: 3, onlyB: 1, only_a: 3, only_b: 1, both: 0, neither: 0 },
    fig1CapEn: 'In Odd-One-Out taxonomy, find an exact shared predicate grouping the 3 unified choices strictly inside Set A while leaving 1 clean outlier outside.',
    fig1CapAr: 'مبدأ الفرز الثلاثي: اجتماع ثلاث مفردات تحت سمة دقيقة موحدة وخروج الرابعة وحدها خارج هذا التصنيف.',
    fig2: { type: 'bars', title: 'Odd-One-Out Question Categories in Saudi Paper & Drills (%)', categories: ['Biology/Nature', 'Moral Traits', 'Geography/Cal', 'Grammar/Lit'], labels: ['Biology/Nature', 'Moral Traits', 'Geography/Cal', 'Grammar/Lit'], values: [30, 26, 24, 20] },
    fig2CapEn: 'Biological families, moral synonym-vs-antonym trios, calendar/geographic categories, and grammatical terms span virtually all Qiyas Odd-Word sets.',
    fig2CapAr: 'أشهر مجالات المفردة الشاذة في قياس: التصنيف الأحيائي، والأخلاق المترادفة، والتقاويم والجغرافيا، والأجناس الأدبية والنحوية.',
    explorer: makeExp(
      'qudvOddCanvas',
      '⊙ Explorer · Taxonomic Feature Matrix & Outlier Isolator', '⊙ مستكشف · مصفوفة السمات لعزل المفردة الشاذة',
      'Interactive Odd-One-Out feature matrix explorer', 'مستكشف تفاعلي لعزل المفردة الشاذة عبر مصفوفة السمات',
      'Candidate quartet and discriminating class predicate', 'الرباعي والسمة الفارزة للمفردة الشاذة', 'Quartet Item', 'المفردة', 'Class Verdict', 'التصنيف الدلالي',
      [
        { id: 'qudvOddSet', label: b('Domain Set', 'مجموعة الاختبار'), options: [
          { value: 'birds', label: 'Birds: صقر · نسر · بومة · حمامة', selected: true },
          { value: 'months', label: 'Months: محرم · صفر · رجب · نيسان' },
          { value: 'traits', label: 'Traits: كرم · جود · عطاء · شحّ' },
          { value: 'literary', label: 'Genres: قصة · رواية · مسرحية · قصيدة' },
          { value: 'metals', label: 'Materials: ذهب · فضة · نحاس · ماس' },
        ], value: 'birds', ariaLabel: b('Taxonomic quartet set', 'مجموعة الاختبار') },
        ctrlSlider('qudvOddStrict', 'Filter Layer <b>(1..2)</b>', 'عمق الفحص <b>(١..٢)</b>', 1, 2, 2, 1, 'qudvOddStrictV', 'Tight Rule', 'Broad vs strict trait depth', 'مستوى التصنيف'),
      ],
      [
        { id: 'qudvOddTrio', label: b('Shared Trio Trait', 'السمة الجامعة للثلاثي'), colorClass: 'indigo', value: 'Birds of prey (طيور جارحة)' },
        { id: 'qudvOddOut', label: b('Isolated Outlier', 'المفردة الشاذة'), colorClass: 'amber', value: 'حمامة (Non-predatory)' },
        { id: 'qudvOddWhy', label: b('Pitfall Note', 'تنبيه الحسم'), value: 'Reject broad "all are birds"' },
      ],
      'Switch Filter Layer from Broad (1) to Tight Rule (2) to see why broad labels ("all 4 are birds/months/traits") fail until the narrow subgroup boundary is specified.',
      'راقب كيف تنهار الصفات العامة (كلها طيور/كلها شهور) لصالح الصفة الضيقة الدقيقة التي تعزل عنصراً واحداً فقط.'
    ),
    tableCaptionEn: 'Quick Taxonomic Axes for Odd-One-Out & Association Items', tableCaptionAr: 'دليل المحاور الفارزة للمفردة الشاذة والارتباط',
    headers: [b('Axis', 'محور الفرز'), b('Agreeing Trio Example', 'أمثلة الثلاثي المتآلف'), b('Outlier Example', 'المفردة الشاذة'), b('Association Tip', 'تكتيك الارتباط')],
    rows: [
      [b('Predation / Biology', 'السلوك البيولوجي'), b('صقر، نسر، عقاب', 'صقر، نسر، بومة'), b('حمامة / عصفور', 'حمامة (غير جارحة)'), b('Check diet, habitat, or mammal vs bird', 'افحص التغذية والبيئة والتصنيف العلمي')],
      [b('Positive vs Vice', 'القطبية القيمية'), b('كرم، جود، سخاء', 'كرم، جود، عطاء'), b('شحّ / إمساك', 'شحّ (بخل مذموم)'), b('Spot 3 synonyms paired with 1 direct antonym', 'ابحث عن ٣ مترادفات ضد مفردة واحدة')],
      [b('Capital vs City', 'التصنيف الإداري'), b('الرياض، مسقط، القاهرة', 'الرياض، الدوحة، مسقط'), b('جدة / الإسكندرية', 'جدة (ليست عاصمة)'), b('Check national capital vs commercial city', 'ميّز العاصمة السياسية عن المدينة الساحلية')],
      [b('Literature Genre', 'الجنس الأدبي'), b('قصة، رواية، مسرحية', 'قصة، مقالة، رواية'), b('قصيدة (شعر)', 'قصيدة (نظم موزون)'), b('Separate Prose genres from Metrical Poetry', 'افصل فنون النثر عن الشعر المقفى')],
    ],
    seeAlso: [
      { label: 'Verbal Analogies (التناظر اللفظي)', chapterId: 'qudv-analogies', trackId: 'qudratv' },
      { label: 'Reading Comprehension (استيعاب المقروء)', chapterId: 'qudv-reading-comp', trackId: 'qudratv' },
    ],
  },
  {
    id: 'qudv-reading-comp', num: '5',
    titleEn: 'Reading Comprehension: Inference, Title, Tone & Pronouns',
    titleAr: 'استيعاب المقروء والاستنتاج والضمائر والعنوان الأنسب',
    badges: ['Ch.5 استيعاب المقروء', 'Title · Inference · Pronouns'],
    domainList: [QUDV_DOMAINS.reading],
    fig1: { type: 'bars', title: 'Reading Comprehension Sub-Question Breakdown (%)', categories: ['Best Title', 'True Inference', 'Clause Link', 'Pronoun Ref', 'Detail/Attitude'], labels: ['Best Title', 'True Inference', 'Clause Link', 'Pronoun Ref', 'Detail/Attitude'], values: [18, 28, 22, 16, 16] },
    fig1CapEn: 'Valid textual inference and inter-clause connections (تعليل / نتيجة / تفصيل) together form half of every Saudi Qiyas reading passage battery.',
    fig1CapAr: 'يمثل الاستنتاج الدقيق وعلاقات الجمل معاً نصف أسئلة استيعاب المقروء في اختبارات قياس المحوسبة والورقية.',
    fig2: { type: 'plot', title: 'Scope Calibration Line (Paragraphs Covered vs Title Fitness)', xl: [0, 4], yl: [0, 4], fns: ['x'], pts: [[1, 1], [3, 3]], square: true },
    fig2CapEn: 'An optimal passage title spans every major paragraph along the full-coverage diagonal rather than trapping focus in Paragraph 1 alone.',
    fig2CapAr: 'العنوان الأنسب يغطي كامل فقرات النص بتوازن دون اختزال في فقرة وحيدة أو تعميم فضفاض خارج حدود الموضوع.',
    explorer: makeExp(
      'qudvReadCanvas',
      '⊙ Explorer · Clause Relation & Passage Title Scope Analyzer', '⊙ مستكشف · محلل علاقات الجمل وميزان العنوان الأنسب',
      'Interactive Reading Comprehension title and clause link analyzer', 'مستكشف تفاعلي لتحليل العناوين وعلاقات الجمل في المقروء',
      'Tested passage structure and optimal title/relation decision', 'تحليل البنية النصية والقرار الصحيح', 'Dimension', 'المعيار', 'Diagnosis', 'التشخيص',
      [
        { id: 'qudvReadMode', label: b('Skill Focus', 'المهارة المستهدفة'), options: [
          { value: 'title', label: '1. Best Passage Title Calibration (العنوان الأنسب)', selected: true },
          { value: 'link', label: '2. Clause Connectors (تعليل / نتيجة / تفصيل)' },
          { value: 'pronoun', label: '3. Arabic Pronoun Reference (عودة الضمير)' },
          { value: 'quantifier', label: '4. Overgeneralization Filter (فخ التعميم المطلق)' },
        ], value: 'title', ariaLabel: b('Reading skill mode', 'المهارة المستهدفة') },
        ctrlSlider('qudvReadScope', 'Paragraph Breadth <b>(1..3)</b>', 'الشمولية <b>(١..٣)</b>', 1, 3, 2, 1, 'qudvReadScopeV', 'Balanced', 'Too narrow (1), Balanced (2), Too broad (3)', 'نطاق العنوان'),
      ],
      [
        { id: 'qudvReadEx', label: b('Passage Focus', 'محور النص'), colorClass: 'indigo', value: 'Compass → GPS → Backup Navigation' },
        { id: 'qudvReadPick', label: b('Evaluated Choice', 'الخيار المقترح'), colorClass: 'amber', value: 'تطور أدوات الملاحة ✓' },
        { id: 'qudvReadVerdict', label: b('Status', 'النتيجة'), value: 'Spans All 3 Paragraphs' },
      ],
      'Slide Breadth across Narrow (1 = Detail Only), Balanced (2 = Exact Passage Umbrella), and Broad (3 = Unbounded Topic) to train title discipline.',
      'جرّب التحرك بين العنوان الجزئي الضيق والعنوان الفضفاض لتدرك معيار العنوان الشامل المنضبط.'
    ),
    tableCaptionEn: 'Quick Key to Clause Relationship Questions in Saudi Qiyas', tableCaptionAr: 'المرجع السريع لأسئلة (ما علاقة الجملة بما قبلها؟)',
    headers: [b('Relation Name', 'نوع العلاقة'), b('Substitution Word Test', 'كلمة الاختبار الفوري'), b('Arabic Signal Cues', 'مفاتيح لغوية'), b('Structural Role', 'الوظيفة المعنوية')],
    rows: [
      [b('Justification (تعليل)', 'تعليل'), b('"because..."', 'نضع مكانها (لأن)'), b('لأن، إذ، من أجل، بغية، مخافة', 'لام التعليل، إذ، لكي، رغبةً في'), b('States the reason WHY Clause 1 occurred', 'تفسّر سبب ما قبلها')],
      [b('Result (نتيجة)', 'نتيجة'), b('"therefore / as a result..."', 'نضع مكانها (ولذلك / فنتج)'), b('لذلك، ومن ثم، مما أدى إلى، فـ', 'لذا، مما يترتب عليه، فتكونت'), b('States effect/outcome produced BY Clause 1', 'تذكر الأثر المترتب على ما قبلها')],
      [b('Elaboration (تفصيل بعد إجمال)', 'تفصيل بعد إجمال'), b('"namely: A, B, and C"', 'تعداد أجزاء الإجمال'), b('منها... و...، أولاً... ثانياً', 'أقسامها، منها، وهما، مثلاً'), b('Breaks a summary phrase into specific parts', 'توضّح عناصر المجمل السابق')],
      [b('Qualification / Contrast (استدراك)', 'استدراك / مقابلة'), b('"however / yet..."', 'تعديل توقع القارئ'), b('لكن، غير أن، بيد أن، إلا أن', 'لكن، إلا أن، غير أن، على الرغم'), b('Modifies or counters expectation from Clause 1', 'ترفع توهماً أو تضيف قيداً مخالفاً')],
    ],
    seeAlso: [
      { label: 'Hijri Centuries & Dates', chapterId: 'qudv-centuries-dates', trackId: 'qudratv' },
      { label: 'Integrated Verbal Review', chapterId: 'qudv-verbal-review', trackId: 'qudratv' },
    ],
  },
  {
    id: 'qudv-centuries-dates', num: '6',
    titleEn: 'Hijri/Gregorian Centuries, Decades & Passage Numerical Logic',
    titleAr: 'حساب القرون والعقود والألفاظ الزمنية في استيعاب المقروء',
    badges: ['Ch.6 القرون والعقود', 'Dates · No Calculator'],
    domainList: [QUDV_DOMAINS.centuries],
    fig1: { type: 'numberline', min: 1300, max: 1460, range: [1300, 1460], marks: [{ x: 1301, label: 'Start 14th' }, { x: 1399, label: 'End 14th' }, { x: 1400, label: 'Close 14th' }, { x: 1401, label: 'Start 15th' }, { x: 1447, label: '1447 (15th)' }] },
    fig1CapEn: 'Number-line boundary truth: years 1301 through 1400 ALL occupy the 14th century; crossing past 1400 shifts instantly into the 15th century.',
    fig1CapAr: 'خط الأعداد الزمني: السنوات من ١٣٠١ إلى ١٤٠٠ كلها تتبع القرن الرابع عشر، وما بعد ١٤٠٠ (من ١٤٠١ فصاعداً) يفتح القرن الخامس عشر.',
    fig2: { type: 'bars', title: 'Chronological Phase Terms Within One 100-Year Century', categories: ['Early (1-30)', 'Middle (40-60)', 'Late (70-99)'], labels: ['Early (1-30)', 'Middle (40-60)', 'Late (70-99)'], values: [30, 30, 30] },
    fig2CapEn: 'Converting classical Arabic phrases—أوائل (early decades 1–3), منتصف (middle 4–6), أواخر (late 7–10)—into numeric windows prevents passage traps.',
    fig2CapAr: 'توزيع منازل القرن العشرية: العقد ١–٣ (الأوائل)، والـ ٤–٦ (الأواسط/المنتصف)، والـ ٧–١٠ (الأواخر والمشارف).',
    explorer: makeExp(
      'qudvCentCanvas',
      '⊙ Explorer · Live Year-to-Century, Decade & Phase Converter', '⊙ مستكشف · محوّل السنة الهجرية/الميلادية إلى القرن والعقد والمرحلة',
      'Interactive Year to Century and Decade calculator canvas', 'مستكشف تفاعلي لتحويل أي سنة إلى القرن والعقد وموقعه',
      'Exact algorithmic conversion for selected year Y', 'تحويل السنة إلى القرن والعقد والمنزلة الزمنية', 'Chronological Component', 'العنصر الزمني', 'Exact Output', 'الناتج الدقيق',
      [
        ctrlSlider('qudvCentYear', 'Year <b>\\(Y =\\)</b>', 'السنة <b>\\(Y =\\)</b>', 600, 1460, 1400, 1, 'qudvCentYearV', '1400', 'Calendar year Y', 'السنة المختارة'),
        ctrlSlider('qudvCentSpan', 'Duration Added <b>\\(+\\Delta y =\\)</b>', 'إضافة مدة <b>\\(+\\Delta y =\\)</b>', 0, 150, 47, 1, 'qudvCentSpanV', '+47 yrs', 'Years added to inspect century crossing', 'سنوات مضافة'),
      ],
      [
        { id: 'qudvCentNum', label: b('Century (القرن)', 'القرن'), colorClass: 'indigo', value: '14th Century (الرابع عشر)' },
        { id: 'qudvCentDec', label: b('Decade (العقد)', 'العقد'), colorClass: 'amber', value: '10th Decade (العقد العاشر)' },
        { id: 'qudvCentPhase', label: b('Century End + Shift', 'المرحلة وبعد الإضافة'), value: 'Ends 14th → 1447 (15th)' },
      ],
      'Slide Year Y onto boundary 1400 and then 1401 to verify directly why exact ..00 years never increment the hundreds digit.',
      'حرّك السنة إلى ١٤٠٠ ثم إلى ١٤٠١ لتشاهد لحظة انتقال القرن في عام ١٤٠١ وبقاء ١٤٠٠ ختاماً للقرن الرابع عشر.'
    ),
    tableCaptionEn: 'Essential Hijri/Gregorian Quantitative-Verbal Terms in Qiyas', tableCaptionAr: 'المرجع الكامل للألفاظ الزمنية والعددية في نصوص قياس',
    headers: [b('Term (اللفظ)', 'اللفظ العربي'), b('Numerical Meaning', 'الدلالة العددية'), b('Worked Example', 'مثال تطبيقي'), b('Exam Warning', 'تنبيه مهم')],
    rows: [
      [b('عَقْد (Decade)', 'العقد'), b('10 consecutive years', '١٠ سنوات'), b('745 → 5th decade (41–50)', '٧٤٥ في العقد الخامس'), b('..30 ends 3rd decade; ..31 starts 4th', '١٤٣٠ نهاية العقد ٣ و١٤٣١ بداية ٤')],
      [b('قَرْن (Century)', 'القرن'), b('100 consecutive years', '١٠٠ سنة'), b('745 → 8th century', '٧٤٥ في القرن الثامن'), b('1400 is STILL 14th century!', '١٤٠٠ لا يُضاف له واحد')],
      [b('نَيِّف (Nayyif)', 'نَيِّف'), b('1 to 3 units extra', 'من ١ إلى ٣ فوق العقد'), b('عقدان ونيف = 21..23 yrs', 'عقدان ونيف = ٢١–٢٣ سنة'), b('Never count >= 4 for نيف', 'أكبر من ٣ يدخل في البضع')],
      [b('بِضْع (Bida’)', 'بِضْع'), b('3 to 9 units', 'من ٣ إلى ٩'), b('بضعة أعوام = 3..9 yrs', 'بضع سنوات = ٣ إلى ٩ سنوات'), b('Check context whether added after century', 'أضف ٣–٩ للأساس العددي')],
    ],
    seeAlso: [
      { label: 'Reading Comprehension (استيعاب المقروء)', chapterId: 'qudv-reading-comp', trackId: 'qudratv' },
      { label: 'GAT Verbal Mastery Review', chapterId: 'qudv-verbal-review', trackId: 'qudratv' },
    ],
  },
  {
    id: 'qudv-verbal-review', num: '7',
    titleEn: 'Integrated Qiyas Verbal Mastery & High-Frequency Traps',
    titleAr: 'المراجعة الشاملة للقسم اللفظي وأشهر مصائد قياس',
    badges: ['Ch.7 Comprehensive Review', 'High-Frequency Traps'],
    domainList: ALL_QUDV_DOMAINS,
    fig1: { type: 'pie', title: 'Top Sources of Avoidable Point Loss in GAT Verbal', slices: [{ label: 'Reversed Analogy Arrow 34%', value: 34 }, { label: 'Overgeneralization (All/Only) 28%', value: 28 }, { label: 'Century ..00 Off-by-1 18%', value: 18 }, { label: 'Negation Blindness 20%', value: 20 }] },
    fig1CapEn: 'Over four-fifths of missed Verbal points trace to four mechanical habits easily cured with ClipSAT’s pre-answer verification loop.',
    fig1CapAr: 'أكثر من ٨٠٪ من الأخطاء المهدورة في القسم اللفظي تعود لأربع مصائد قابلة للتفادي الفوري بالتحقق المنهجي.',
    fig2: { type: 'plot', title: 'Mock Simulation Accuracy Trajectory Across 6 Practice Cycles', xl: [1, 6], yl: [50, 100], fns: ['55 + 7*x'], pts: [[1, 62], [3, 76], [6, 97]], square: true },
    fig2CapEn: 'Drilling systematic bridge sentences, polarity checks, and century boundaries lifts Verbal simulation scores steeply toward the 95+ band.',
    fig2CapAr: 'المواظبة على تدقيق العلاقات والروابط والقرون ترفع المنحنى التدريبي سريعاً نحو فئة ٩٥+.',
    explorer: makeExp(
      'qudvRevCanvas',
      '⊙ Explorer · Qudrat Verbal Pre-Submit Audit & Error Trap Simulator', '⊙ مستكشف · المدقق النهائي ومحاكي تفادي المصائد اللفظية',
      'Interactive Qudrat Verbal trap detector', 'مستكشف تفاعلي لاكتشاف أشهر مصائد القدرات اللفظية',
      'Audit rule checklist and live score gain estimation', 'قائمة الفحص الوقائي وتأثيرها في الدرجة', 'Audit Check', 'معيار المراجعة', 'Outcome', 'الأثر المباشر',
      [
        ctrlSlider('qudvRevTraps', 'Traps Avoided <b>(0..4)</b>', 'المصائد المتجنَّبة <b>(٠..٤)</b>', 0, 4, 3, 1, 'qudvRevTrapsV', '3 Pillars', 'Number of verification checks active', 'عدد فحوص الوقاية'),
        ctrlSlider('qudvRevPass', 'Blank Recovery <b>(%)</b>', 'تغطية الأسئلة المؤجلة <b>(%)</b>', 50, 100, 100, 10, 'qudvRevPassV', '100%', 'Percent of items completed via elimination', 'نسبة الأسئلة المجابة'),
      ],
      [
        { id: 'qudvRevRaw', label: b('Accuracy Boost', 'تحسن الدقة'), colorClass: 'indigo', value: '+15.0% raw' },
        { id: 'qudvRevScale', label: b('Projected Score', 'الدرجة المتوقعة'), colorClass: 'amber', value: '93 / 100' },
        { id: 'qudvRevTip', label: b('Active Habit', 'القاعدة الفعالة'), value: 'Arrow + Antonym + ..00' },
      ],
      'Combine full item completion (100% answered before lock) with all 4 verbal audits to stabilize top-5% Qiyas Verbal performance.',
      'الجمع بين عدم ترك أي فراغ وتطبيق الفحوص الأربعة يثبت درجتك في النخبة العليا ٩٠+.'
    ),
    tableCaptionEn: 'Final Pre-Exam Confusable Arabic Roots Reference (المتشابهات المتضادة)', tableCaptionAr: 'قائمة أشهر المتقاربات اللفظية ذات المعاني الفارقة في قياس',
    headers: [b('Look-Alike Pair', 'المفردتان المتقاربتان'), b('Word 1 Meaning', 'معنى الأولى'), b('Word 2 Meaning', 'معنى الثانية'), b('Quick Memory Hook', 'رابط الحفظ')],
    rows: [
      [b('الإيثار  vs  الأثرة', 'الإيثار والأثرة'), b('Altruism (preferring others)', 'تفضيل الغير على النفس'), b('Selfishness / egoism', 'الأنانية وحب الذات'), b('إيثار = خير؛ أثرة = أنانية', 'أثرة مأخوذة من استأثر لنفسه')],
      [b('رَغِبَ في  vs  رَغِبَ عن', 'رغب في ورغب عن'), b('Desired eagerly', 'أحبّ الشيء وأرادَه'), b('Shunned / rejected', 'زَهِدَ فيه وأعرض عنه'), b('عن = away from', 'حرف الجر يقلب معنى الفعل تماماً')],
      [b('الوَجَل  vs  الجَذَل', 'الوجل والجذل'), b('Fear / apprehension', 'الخوف والخشية'), b('Joy / delight', 'الفرح والسرور'), b('وجل = خوف؛ جذل = سعادة', 'الجذل مرتبط بالابتهاج والسرور')],
      [b('قَسَطَ  vs  أَقْسَطَ', 'قسط وأقسط'), b('Acted unjustly (جَارَ)', 'جار وظلم'), b('Acted with justice (عَدَلَ)', 'عدل وأنصف'), b('أقسط رباعي = عدل (المقسطين)', 'أقسط (أفعال) تفيد العدل عكس الثلاثي')],
    ],
    seeAlso: [
      { label: 'GAT Verbal Format & CBT Pacing', chapterId: 'qudv-about', trackId: 'qudratv' },
      { label: 'Post-Graduate Qudrat Verbal (PGAT-V)', chapterId: 'pgatv-about', trackId: 'pgatv' },
    ],
  },
];

buildTrack({
  trackId: 'qudratv',
  metaObj: QUDV_META,
  trackLabel: 'GAT Verbal — القدرات اللفظي (قياس)',
  badgeClass: 'qud-wt',
  specs: QUDV_SPECS,
  dataMod: qData,
  psTitle: 'GAT Qudrat Verbal — 50-Problem Practice Set',
  psIcon: '📖',
  psIntro: 'Fifty authentic Saudi ETEC / Qiyas GAT Qudrat Verbal exercises spanning Analogies, Sentence Completion, Contextual Error, Odd-One-Out, Reading Comprehension, and Hijri Century Calculations.',
  njkTitle: 'GAT Qudrat — Verbal (القسم اللفظي · قياس) · ClipSAT',
  njkDesc: 'Saudi ETEC / Qiyas General Aptitude Test Verbal Section (اختبار القدرات العامة — القسم اللفظي): Verbal Analogies, Sentence Completion, Contextual Error, Odd-One-Out & Reading Comprehension.',
  njkKw: 'القدرات اللفظي, التناظر اللفظي, إكمال الجمل, الخطأ السياقي, استيعاب المقروء, قدرات قياس, ETEC',
});

// ── Track 35: Post-Graduate Qudrat Verbal (`pgatv`) ─────────────────────────
const PGATV_META = {
  id: 'pgatv',
  chapterOrder: [
    'pgatv-about', 'pgatv-analogies', 'pgatv-completion', 'pgatv-context-error',
    'pgatv-odd-word', 'pgatv-reading-comp', 'pgatv-critical-arg', 'pgatv-deduction',
  ],
  meta: {
    title: b('Post-Graduate Qudrat Verbal (قدرات الجامعيين اللفظي)', 'قدرات الجامعيين — القسم اللفظي والتفكير النقدي (قياس)'),
    subtitle: b(
      'Scholarly Verbal Analogies, Academic Completion, Research Comprehension, Critical Reasoning & Verbal Deduction for Saudi ETEC / Qiyas Post-Graduate Aptitude (Digital CBT)',
      'الاستعداد المتقدم لاختبار قدرات الجامعيين (القسم اللفظي والتفكير النقدي — قياس): التناظر الأكاديمي، إكمال الجمل الفكرية، الخطأ السياقي البحثي، المفردة الشاذة، استيعاب المقروء، التفكير النقدي، والاستنباط اللغوي'
    ),
    level: 'Standard',
    color: 'var(--rose)',
    icon: '📜',
    examBoard: 'ETEC / Qiyas',
    scopeNotice: b(
      '<strong>Post-Graduate PGAT Verbal &amp; Quantitative Integration:</strong> Pair this graduate Verbal &amp; Critical Reasoning track with ClipSAT’s <a href="/pgat/">Post-Graduate Qudrat Quantitative, Logic &amp; Spatial (قدرات الجامعيين الكمي)</a> track to cover 100% of ETEC / Qiyas graduate admission sections.',
      '<strong>التكامل الشامل لقدرات الجامعيين:</strong> لتغطية الاختبار المحوسب للجامعيين بالكامل، اجمع بين هذا المسار اللفظي والنقدي ومسار <a href="/ar/pgat/">قدرات الجامعيين الكمي والمنطق والمكاني</a> لتغطية جميع الأقسام الستة المعتمدة.'
    ),
    tags: ['PGAT', 'PGAT-V', 'Qiyas', 'ETEC', 'Saudi', 'Critical Reasoning', 'Verbal'],
    officialLinks: [
      { label: b('ETEC Official Portal — Post-Graduate GAT', 'البوابة الرسمية — قدرات الجامعيين (قياس)'), url: 'https://etec.gov.sa/ar/service/GeneralAptitudeTestforUniversityGraduates/servicegoal', note: b('Education and Training Evaluation Commission — graduate Digital CBT standards & scoring', 'هيئة تقويم التعليم والتدريب — معايير اختبار قدرات الجامعيين للدراسات العليا والابتعاث') },
      { label: b('Qiyas Candidate Services Portal', 'ملف المستفيد — مركز قياس'), url: 'https://etec.gov.sa/en/service/GeneralAptitudeTestforUniversityGraduates/serviceSublist', note: b('CBT center scheduling for Master’s, PhD, Scholarship & Military College candidates', 'حجز المواعيد المحوسبة لخريجي الجامعات والمتقدمين للدراسات العليا') },
    ],
    downloadsInfo: {
      introText: b('Download 8 graduate verbal & critical-reasoning unit worksheets (with solutions) and 10 full-length PGAT Verbal & Critical CBT simulation papers.', 'نزّل ٨ أوراق عمل متخصصة لقدرات الجامعيين اللفظي والتفكير النقدي مع حلولها، بالإضافة إلى ١٠ اختبارات محاكاة كاملة قابلة للطباعة.'),
      pdfCardTitle: b('PGAT Verbal & Critical guides', 'مذكرة قدرات الجامعيين اللفظي والتفكير النقدي'),
      pdfCardDescription: b('All 8 graduate chapters: epistemic analogies, critical assumption negation, argument strengthening/weakening, syllogistic deduction, and research reading.', 'جميع الفصول الثمانية مع تقنيات كشف الافتراضات الخفية وتوهين الحجج والمغالطات والاستنباط اللغوي جاهزة للطباعة.'),
      docxCardDescription: b('Editable Word packet (.docx) prepared for postgraduate cohort workshops and self-paced academic prep.', 'ملف Word قابل للتحرير مهيأ لحلقات الدراسات العليا وورش التحضير للاختبار المحوسب.'),
      worksheetLibraryText: b('8 graduate unit worksheets + 10 printable full-length PGAT Verbal CBT exams with rationales — free to download and print.', '٨ أوراق عمل لوحدات الجامعيين اللفظية و١٠ نماذج اختبارات محاكاة كاملة بالتبريرات النقدية مجاناً.'),
    },
    pageHeader: {
      eyebrow: b('SAUDI GRADUATE ADMISSIONS · ETEC / QIYAS DIGITAL CBT', 'قبول الدراسات العليا والابتعاث · قياس — قدرات الجامعيين اللفظي'),
      h1: b('PGAT Verbal & Critical Reasoning (قدرات الجامعيين اللفظي)', 'قدرات الجامعيين — القسم اللفظي والتفكير النقدي (قياس)'),
      stats: [
        { label: b('Exam Board', 'الجهة المنظمة'), value: b('ETEC / Qiyas (Saudi Arabia)', 'هيئة تقويم التعليم والتدريب — قياس') },
        { label: b('Delivery', 'نظام التقديم'), value: b('Digital CBT Only · Locked Sections · No Calc', 'محوسب فقط · أقسام مقفلة زمنياً · بدون خصم') },
        { label: b('Core Pillars', 'المحاور السبعة'), value: b('Academic Analogies · Critical Reasoning · Deduction · Research Reading', 'التناظر البحثي · التفكير النقدي · الاستنباط · استيعاب المقروء المتعمق') },
        { label: b('Question Bank', 'بنك الأسئلة'), value: b('1,280 Verified Items + 10 Full Exams', '١٬٢٨٠ سؤالاً محققاً + ١٠ اختبارات كاملة') },
      ],
    },
    testGenerator: {
      hasFullExam: true,
      examTitle: 'ETEC / Qiyas PGAT Verbal & Critical Reasoning — Full CBT Simulation',
      sections: [
        'Section 1: Graduate Analogies & Academic Completion (20 Qs · 20 min)',
        'Section 2: Scholarly Contextual Error & Classification (16 Qs · 16 min)',
        'Section 3: Research Comprehension, Critical Argument & Deduction (24 Qs · 26 min)',
      ],
      introText: b('Generate a complete Qiyas PGAT Verbal & Critical Reasoning CBT simulation from ClipSAT’s 1,280-item graduate bank—featuring epistemic analogies, unstated assumption detection, argument strengthening/weakening, logical deduction, and scholarly passages.', 'ولّد اختبار قدرات جامعيين لفظي ونقدي مطابق لقياس من بنك ClipSAT الجامعي المكوّن من ١٬٢٨٠ سؤالاً محققاً في التناظر العلمي والتفكير النقدي والافتراضات والاستنباط اللغوي.'),
      examDescription: b('Models official graduate Qiyas CBT rigor (60 items, 62 min across 3 timed blocks, zero negative marking) in Arabic-only or English-only mode with deep argumentative rationales.', 'يحاكي ضوابط القسم اللفظي والنقدي لقدرات الجامعيين (٦٠ سؤالاً في ٦٢ دقيقة مع شروح استدلالية عميقة بالعربية فقط).'),
      examButtonLabel: b('Generate Full PGAT Verbal CBT Exam (60 Q · 62 min) ↻', 'توليد اختبار قدرات الجامعيين اللفظي الشامل (٦٠ سؤالاً) ↻'),
      examMinutesArg: 62,
      exams: [
        { examTitle: 'ETEC / Qiyas PGAT Verbal & Critical Reasoning — Full CBT Simulation', examButtonLabel: b('Generate Full PGAT Verbal CBT Exam (60 Q · 62 min) ↻', 'توليد اختبار قدرات الجامعيين اللفظي الشامل (٦٠ سؤالاً) ↻') },
        { examTitle: 'PGAT Critical Reasoning & Verbal Deduction Sprint (24 Q · 25 min)', examButtonLabel: b('Generate Critical & Deduction Sprint (24 Q · 25 min) ↻', 'توليد قسم التفكير النقدي والاستنباط (٢٤ سؤالاً) ↻') },
        { examTitle: 'PGAT Academic Reading & Scholarly Context Drill (30 Q)', examButtonLabel: b('Generate Academic Reading & Context Drill (30 Q) ↻', 'توليد تدريب المقروء البحثي والخطأ السياقي (٣٠ سؤالاً) ↻') },
      ],
    },
  },
};

const ALL_PGATV_DOMAINS = Object.values(PGATV_DOMAINS);
const PGATV_SPECS = [
  {
    id: 'pgatv-about', num: 'i',
    titleEn: 'Graduate Verbal & Critical Reasoning Blueprint (ETEC / Qiyas)',
    titleAr: 'نظام القسم اللفظي والتفكير النقدي في قدرات الجامعيين',
    badges: ['Format & Critical Scope', 'PGAT Digital CBT'],
    domainList: ALL_PGATV_DOMAINS,
    fig1: { type: 'bars', title: 'PGAT Verbal & Critical Component Weight (%)', categories: ['Acad. Analogies', 'Completion/Err', 'Research Read', 'Critical Arg', 'Deduction'], labels: ['Acad. Analogies', 'Completion/Err', 'Research Read', 'Critical Arg', 'Deduction'], values: [20, 22, 26, 18, 14] },
    fig1CapEn: 'Unlike high-school GAT, nearly one-third of graduate verbal items directly evaluate formal Critical Reasoning, assumptions, and verbal deduction alongside dense research passages.',
    fig1CapAr: 'يخصص اختبار الجامعيين قرابة ثلث أسئلته غير الحسابية للتفكير النقدي وكشف الافتراضات والاستنباط اللغوي إلى جانب النصوص البحثية المتعمقة.',
    fig2: { type: 'plot', title: 'Master’s / PhD Admission Percentile vs Verbal Raw Accuracy', xl: [40, 100], yl: [40, 100], fns: ['50 + 0.5*x'], pts: [[64, 82], [80, 90], [90, 95]], square: true },
    fig2CapEn: 'Graduate scholarship cohorts routinely require 80–90+ Qiyas scores; mastering Critical Assumptions & Modality precision cleanly clears the final 10-point separation.',
    fig2CapAr: 'يرتكز التفوق في المئيني الأعلى (٨٥–٩٥+) على إتقان دقة الألفاظ المقيّدة وتفكيك الحجج والاستنباط دون خطأ التسرع.',
    explorer: makeExp(
      'pgatvAboutCanvas',
      '⊙ Explorer · Graduate CBT Modality & Score Competitiveness Simulator', '⊙ مستكشف · محاكي الأداء التنافسي للجامعيين ووقت التحليل النقدي',
      'Interactive PGAT Verbal competitiveness simulator', 'مستكشف تفاعلي لمستوى التنافس وتوقيت قدرات الجامعيين اللفظي',
      'Projected graduate competitiveness & Critical passage timing', 'تقدير الدرجة التنافسية وزمن التحليل', 'Metric', 'المقياس', 'Simulation Output', 'الناتج التقديري',
      [
        ctrlSlider('pgatvAboutCrAcc', 'Critical & Deduction <b>(%)</b>', 'دقة النقد والاستنباط <b>(%)</b>', 40, 100, 82, 2, 'pgatvAboutCrAccV', '82%', 'Accuracy in Critical & Deduction', 'دقة التفكير النقدي'),
        ctrlSlider('pgatvAboutLexT', 'Lexical Time <b>(s/Q)</b>', 'زمن المفردات <b>(ث/سؤال)</b>', 20, 65, 35, 5, 'pgatvAboutLexTV', '35s', 'Seconds spent on analogies/completion', 'زمن سؤال المفردات'),
      ],
      [
        { id: 'pgatvAboutScore', label: b('Projected Score', 'الدرجة التقديرية'), colorClass: 'indigo', value: '91 / 100' },
        { id: 'pgatvAboutCritSec', label: b('Critical Budget', 'زمن الحجاج والمقروء'), colorClass: 'amber', value: '98 s/Q' },
        { id: 'pgatvAboutTier', label: b('Graduate Standing', 'التصنيف التنافسي'), value: 'PhD / Scholarship Top 5%' },
      ],
      'Invest seconds saved on quick methodological analogies into calm Premise-Conclusion separation on Critical Reasoning items.',
      'استثمر الثواني الموفرة في التناظر وإكمال الجمل لمنح أسئلة التفكير النقدي والافتراضات الخفية قرابة دقيقة ونصف لكل سؤال.'
    ),
    tableCaptionEn: 'GAT Secondary Verbal vs. PGAT Graduate Verbal Comparison', tableCaptionAr: 'مقارنة منهجية بين قدرات الثانوية اللفظي وقدرات الجامعيين اللفظي',
    headers: [b('Feature', 'وجه المقارنة'), b('High-School GAT Verbal', 'قدرات الثانوية (لفظي)'), b('Graduate PGAT Verbal', 'قدرات الجامعيين (لفظي ونقدي)')],
    rows: [
      [b('Vocabulary Register', 'المستوى اللغوي'), b('General literary & daily prose', 'فصيح عام وأمثال تربوية'), b('Academic, epistemological & scientific discourse', 'أكاديمي وبحثي ومنهجي متخصص')],
      [b('Signature Logic Pillar', 'المحور التمييزي'), b('4 classical skills + paper Odd-Word', 'المهارات الكلاسيكية + الشاذة'), b('Formal Critical Reasoning: Assumptions, Weakening, Fallacies, Deduction', 'التفكير النقدي، الافتراضات، توهين الحجج، المغالطات، والاستنباط')],
      [b('Reading Passages', 'نصوص المقروء'), b('Historical & general science stories', 'نصوص تاريخية وعلمية مبسطة'), b('Research critiques, competing theses & methodological limits', 'مقارنات علمية، نقد مناهج، وفصل الرأي المنقول عن موقف الباحث')],
      [b('Delivery Mode', 'نمط الاختبار'), b('Digital CBT & Paper booklet', 'محوسب وورقي'), b('100% Section-Locked Digital CBT (~25 min/section)', 'محوسب حصراً بأقسام مقفلة (~٢٥ دقيقة للقسم)')],
    ],
    seeAlso: [
      { label: 'Critical Reasoning & Fallacies', chapterId: 'pgatv-critical-arg', trackId: 'pgatv' },
      { label: 'Verbal Deduction & Quantifiers', chapterId: 'pgatv-deduction', trackId: 'pgatv' },
      { label: 'PGAT Quantitative & Spatial Logic', chapterId: 'pgat-about', trackId: 'pgat' },
    ],
    syllabusMap: {
      title: '📜 Saudi ETEC / Qiyas PGAT Verbal & Critical — Syllabus Blueprint',
      note: 'Eight interactive graduate chapters covering 100% of Academic Analogies, Scholarly Completion, Contextual Error, Conceptual Taxonomy, Deep Research Comprehension, Critical Reasoning, and Verbal Deduction (1,280 verified items).',
      rows: [
        { topic: 'Academic & Epistemological Verbal Analogies', barPercent: 18, pctText: '~18%', tags: [{ text: 'pgatv-analogies', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Scholarly Sentence Completion & Concessive Prose', barPercent: 14, pctText: '~14%', tags: [{ text: 'pgatv-completion', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Contextual Error in Intellectual & Research Texts', barPercent: 14, pctText: '~14%', tags: [{ text: 'pgatv-context-error', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Methodological Classification & Odd-One-Out', barPercent: 10, pctText: '~10%', tags: [{ text: 'pgatv-odd-word', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Deep Research Reading & Critical Argument Analysis', barPercent: 28, pctText: '~28%', tags: [{ text: 'pgatv-reading-comp', className: 'sat-tag', style: 'font-size:11px' }, { text: 'pgatv-critical-arg', className: 'sat-tag', style: 'font-size:11px' }] },
        { topic: 'Verbal Deduction, Syllogisms & Quantifier Inference', barPercent: 16, pctText: '~16%', tags: [{ text: 'pgatv-deduction', className: 'sat-tag', style: 'font-size:11px' }] },
      ],
    },
  },
  {
    id: 'pgatv-analogies', num: '1',
    titleEn: 'Advanced Academic & Epistemological Verbal Analogies',
    titleAr: 'التناظر اللفظي المتقدم ومصطلحات البحث العلمي والفكر',
    badges: ['Ch.1 التناظر المتقدم', 'Epistemic & Method'],
    domainList: [PGATV_DOMAINS.analogies],
    fig1: { type: 'bars', title: 'Graduate Analogy Relation Archetypes (%)', categories: ['Verify/Proof', 'Nullify/Refute', 'Rhetorical Contrast', 'Research Method', 'Degree Shift'], labels: ['Verify/Proof', 'Nullify/Refute', 'Rhetorical Contrast', 'Research Method', 'Degree Shift'], values: [26, 20, 22, 18, 14] },
    fig1CapEn: 'Graduate analogy items emphasize epistemic validation (فرضية : برهان), refutation (تفنيد : شبهة), and scholarly methodology relations.',
    fig1CapAr: 'يميل تناظر الجامعيين إلى علاقات التحقق العلمي والدحض النقدي ومراحل البحث والمقابلات الدلالية الدقيقة.',
    fig2: { type: 'plot', title: 'Tie-Breaking Axis Alignment (Primary Link vs Necessary Constraint)', xl: [-3, 3], yl: [-3, 3], fns: ['x'], pts: [[1.5, 1.5], [2.5, 2.5]], square: true },
    fig2CapEn: 'Dual-filter verification resolves close graduate ties along the exact necessity & direction line.',
    fig2CapAr: 'الترشيح المزدوج بالنوع واللزوم يحسم التشابه الظاهري بين البدائل العلمية.',
    explorer: makeExp(
      'pgatvAnalogyCanvas',
      '⊙ Explorer · Academic Analogy Precision Tie-Breaker', '⊙ مستكشف · مرجّح العلاقات المعرفية والبحثية للجامعيين',
      'Interactive PGAT Academic Analogy precision tie-breaker', 'مستكشف تفاعلي لترجيح التناظر الأكاديمي',
      'Academic pair structural dissection', 'تحليل البنية المزدوجة للتناظر الجامعي', 'Filter Axis', 'محور الفرز', 'Evaluated Mapping', 'التطابق المنهجي',
      [
        { id: 'pgatvAnFam', label: b('Epistemic Relation', 'العلاقة المعرفية'), options: [
          { value: 'verify', label: '1. Hypothesis → Proof (فرضية : برهان)', selected: true },
          { value: 'refute', label: '2. Refutation → Doubt (تفنيد : شبهة)' },
          { value: 'clarify', label: '3. Summary → Detail (إجمال : تفصيل)' },
          { value: 'degree', label: '4. Conjecture → Certainty (ظن : يقين)' },
          { value: 'remedy', label: '5. Rationalize → Waste (ترشيد : هدر)' },
        ], value: 'verify', ariaLabel: b('Epistemic relation family', 'العلاقة المعرفية') },
        ctrlSlider('pgatvAnTier', 'Specificity Depth <b>(1..2)</b>', 'دقة القيد <b>(١..٢)</b>', 1, 2, 2, 1, 'pgatvAnTierV', 'Necessity Locked', 'Broad category vs tight secondary tie-break', 'مستوى التقييد'),
      ],
      [
        { id: 'pgatvAnBridge', label: b('Academic Bridge', 'جملة الربط'), colorClass: 'indigo', value: 'Claim A requires Proof B for validity' },
        { id: 'pgatvAnWin', label: b('Winning Pair', 'النظير الفائز'), colorClass: 'amber', value: 'دَعْوَى : بَيِّنَة ✓' },
        { id: 'pgatvAnTrap', label: b('Rejected Trap', 'المشتت المرفوض'), value: 'نَتِيجَة : مُقَدِّمَة (Reversed!)' },
      ],
      'Inspect how raising Specificity Depth isolates الدعوى : البيّنة over superficially academic distractors running backward.',
      'تأمل أثر القيد الثانوي في فصل (دعوى : بيّنة) عن المشتتات المقلوبة أو السطحية.'
    ),
    tableCaptionEn: 'Canonical Graduate Epistemic Analogy Bridges', tableCaptionAr: 'قاموس العلاقات البحثية والفكرية المعتمدة في تناظر الجامعيين',
    headers: [b('Graduate Pair', 'الثنائية الجامعية'), b('Exact Bridge Relation', 'العلاقة الدقيقة'), b('Matched Answer', 'النظير المطابق'), b('Common Distractor Trap', 'المشتت المتكرر')],
    rows: [
      [b('فَرَضِيَّة : بُرْهَان', 'فرضية : برهان'), b('Unproven claim requires validating proof', 'طرح بحثي يستلزم إثباتاً'), b('دَعْوَى : بَيِّنَة', 'دعوى : بيّنة'), b('نَتِيجَة : مُقَدِّمَة (Reversed)', 'نَتِيجَة : مُقَدِّمَة (معكوس)')],
      [b('تَفْنِيد : شُبْهَة', 'تفنيد : شبهة'), b('Critical action neutralizes false objection', 'معالجة عقلية تبطل عارضاً'), b('إِخْمَاد : فِتْنَة', 'إخماد : فتنة'), b('تَدْوِين : تَارِيخ (Thematic)', 'تَدْوِين : تَارِيخ (مجال عام)')],
      [b('تَرْشِيد : هَدْر', 'ترشيد : هدر'), b('Constructive regulation eliminates waste', 'ضبط إيجابي ينفي السلب'), b('تَطْوِير : جُمُود', 'تطوير : جمود'), b('تَبْذِير : إِسْرَاف (Synonym)', 'تَبْذِير : إِسْرَاف (ترادف)')],
      [b('اِسْتِبَانَة : قِيَاس', 'استبانة : قياس'), b('Research tool designed for function B', 'أداة ووظيفتها المنهجية'), b('مِسْبَار : اِسْتِكْشَاف', 'مسبار : استكشاف'), b('مِجْهَر : بَكْتِيرْيَا (Target, not fn)', 'مِجْهَر : بَكْتِيرْيَا (كائن لا وظيفة)')],
    ],
    seeAlso: [
      { label: 'Scholarly Sentence Completion', chapterId: 'pgatv-completion', trackId: 'pgatv' },
      { label: 'Critical Reasoning & Fallacies', chapterId: 'pgatv-critical-arg', trackId: 'pgatv' },
    ],
  },
  {
    id: 'pgatv-completion', num: '2',
    titleEn: 'Scholarly Sentence Completion & Rhetorical Structure',
    titleAr: 'إكمال الجمل الأكاديمية والروابط الاستدلالية',
    badges: ['Ch.2 الجمل الأكاديمية', 'Concession & Register'],
    domainList: [PGATV_DOMAINS.completion],
    fig1: { type: 'bars', title: 'Academic Connector Roles in PGAT Completion (%)', categories: ['Concession (however)', 'Conditional (provided)', 'Causal (since)', 'Scope Limit (only/rather)'], labels: ['Concession (however)', 'Conditional (provided)', 'Causal (since)', 'Scope Limit (only/rather)'], values: [34, 24, 22, 20] },
    fig1CapEn: 'Over half of graduate completions combine concessive pivots (بيد أن، مع التسليم) with scope limiters (فحسب... بل) demanding balanced calibration.',
    fig1CapAr: 'أكثر من نصف جمل الجامعيين تستعمل الاستدراك المنهجي (بيد أن، مع التسليم) أو حصر النطاق (فحسب... بل) لضبط الدقة.',
    fig2: { type: 'plot', title: 'Register Fitness vs Concession Balance Quadrant', xl: [-2, 2], yl: [-2, 2], fns: ['x'], pts: [[1.5, 1.5]], square: true },
    fig2CapEn: 'Ideal graduate completions maximize both logical polarity fit and academic lexical collocation cleanly in Quadrant I.',
    fig2CapAr: 'الاختيار الفائز يجمع بين صحة القطب المنطقي والرصانة الاصطلاحية معاً.',
    explorer: makeExp(
      'pgatvCompCanvas',
      '⊙ Explorer · Academic Discourse & Concession Calibrator', '⊙ مستكشف · موزانة الاستدراك الأكاديمي والتلازم الاصطلاحي',
      'Interactive Academic Sentence Completion simulator', 'مستكشف تفاعلي لجمل الاستدراك الأكاديمية',
      'Clause structure, grammatical gender/agreement & winning lexical register', 'تحليل التطابق الدلالي والنحوي', 'Clause Slot', 'موقع الفراغ', 'Verification Check', 'معيار القبول',
      [
        { id: 'pgatvCpPat', label: b('Sentence Archetype', 'نمط التركيب'), options: [
          { value: 'concede', label: '1. Concession: مع التسليم بـ... غير أن...', selected: true },
          { value: 'scale', label: '2. Scope Upgrade: ليس... فحسب، بل...' },
          { value: 'cond', label: '3. Conditional: متى ما... انحسر...' },
          { value: 'tradeoff', label: '4. Policy Balance: الجمع بين... و...' },
        ], value: 'concede', ariaLabel: b('Sentence archetype', 'نمط التركيب') },
        ctrlSlider('pgatvCpStrict', 'Preposition/Gender Lock', 'فحص الإعراب وحرف الجر', 0, 1, 1, 1, 'pgatvCpStrictV', 'Active', 'Toggle grammatical & collocation filter', 'التدقيق النحوي'),
      ],
      [
        { id: 'pgatvCpB1', label: b('Blank 1 Target', 'هدف الفراغ ١'), colorClass: 'indigo', value: 'وجاهة / أهمية (Moderate Credit)' },
        { id: 'pgatvCpB2', label: b('Blank 2 Target', 'هدف الفراغ ٢'), colorClass: 'amber', value: 'صحة / تعميم (Bounded Limit)' },
        { id: 'pgatvCpFit', label: b('Elimination Trigger', 'سبب الاستبعاد السريع'), value: 'Agreement + Preposition' },
      ],
      'Always test Blank 2 grammatical agreement (masculine vs feminine singular) and prepositional pairing (عن / إلى / دون) before confirming.',
      'افحص تذكير وتأنيث الصفة وحرف الجر المرافق للفراغ الثاني لإسقاط نصف الخيارات في ثانية.'
    ),
    tableCaptionEn: 'Scholarly Discourse Signals & Collocation Pairs in PGAT', tableCaptionAr: 'دليل الروابط والمتلازمات الأكاديمية في إكمال الجمل للجامعيين',
    headers: [b('Discourse Frame', 'القالب الاستدلالي'), b('Clause 1 Expectation', 'دلالة الفراغ ١'), b('Clause 2 Expectation', 'دلالة الفراغ ٢'), b('Authentic Collocation', 'متلازمة نموذجية')],
    rows: [
      [b('مع التسليم بـ ... غير أن ...', 'مع التسليم بـ ... غير أن ...'), b('Partial merit / promise', 'إقرار بمزية محدودة'), b('Methodological limitation', 'قيد منهجي أو عائق'), b('وجاهة النتائج — حتمية التعميم', 'أهمية المسح — إمكانية التعميم')],
      [b('ليس المراد ... فحسب، بل ...', 'لا يُكتفى بـ ... فحسب، بل ...'), b('Necessary baseline', 'شرط أدنى ضروري'), b('Higher comprehensive standard', 'مستوى أعمق وأشمل'), b('كبر العينة — تمثيل المجتمع', 'وفرة البيانات — جودة الضبط')],
      [b('الجمع بين ... و ... يكفل ...', 'المزاوجة بين ... و ...'), b('Regulatory restraint', 'ضبط وترشيد'), b('Productive growth engine', 'توسيع وتطوير'), b('ترشيد الإنفاق — تنويع الدخل', 'ترشيد الهدر — توسيع الإنتاج')],
      [b('كلما ارتكز على ... نأى عن ...', 'ارتكز على ... وتنزّه عن ...'), b('Verified evidence base', 'أصول ومصادر موثقة'), b('Biased impulse / haste', 'أحكام متسرعة / أهواء'), b('وثائق أولية — استنتاجات متعجلة', 'مصادر محققة — انحياز ذاتي')],
    ],
    seeAlso: [
      { label: 'Scientific Contextual Error', chapterId: 'pgatv-context-error', trackId: 'pgatv' },
      { label: 'Deep Research Reading Comprehension', chapterId: 'pgatv-reading-comp', trackId: 'pgatv' },
    ],
  },
  {
    id: 'pgatv-context-error', num: '3',
    titleEn: 'Contextual Error in Scientific & Intellectual Prose',
    titleAr: 'الخطأ السياقي في النصوص العلمية والفكرية',
    badges: ['Ch.3 الخطأ السياقي البحثي', 'Empirical Logic'],
    domainList: [PGATV_DOMAINS.contextErr],
    fig1: { type: 'bars', title: 'Scholarly Contextual Error Mechanisms (%)', categories: ['Causal Inversion', 'Confirmation Bias', 'Economic Law Flip', 'Source Decay'], labels: ['Causal Inversion', 'Confirmation Bias', 'Economic Law Flip', 'Source Decay'], values: [35, 25, 22, 18] },
    fig1CapEn: 'Graduate contextual errors invert research-integrity norms, cost/competitiveness mechanics, or causal direction beneath polished academic syntax.',
    fig1CapAr: 'تنكشف أخطاء السياق الجامعية بتتبع العلاقة بين الفرضية والنتيجة العلمية أو القانون الاقتصادي المختفي تحت لغة رصينة.',
    fig2: { type: 'plot', title: 'Sub-Clause Logic Vector (+1 Valid Chain vs -1 Flipped Modifier)', xl: [-2, 2], yl: [-2, 2], fns: ['-x'], pts: [[-1, 1], [1, -1]], square: true },
    fig2CapEn: 'Diagnosing one negative operator (يحول دون / يقلص) flips clause expectation smoothly along the inverse axis.',
    fig2CapAr: 'أفعال الحدّ والمنع (يحول دون، يقلص، ينأى عن) تقلب اتجاه المفعول به فتحتاج لليقظة قبل الحكم بالخطأ.',
    explorer: makeExp(
      'pgatvCtxCanvas',
      '⊙ Explorer · Academic Proposition & Negation Operator Debugger', '⊙ مستكشف · فاحص الروابط السببية وأفعال المنع في الخطأ السياقي',
      'Interactive PGAT Contextual Error negation debugger', 'مستكشف تفاعلي لتحليل الخطأ السياقي البحثي',
      'Sub-clause truth table comparing verb operator and outcome noun', 'جدول التحقق من تناغم الفعل والنتيجة', 'Clause Element', 'عنصر الجملة', 'Diagnostic Output', 'نتيجة الفحص',
      [
        { id: 'pgatvCxEx', label: b('Graduate Example', 'النموذج الفكري'), options: [
          { value: 'bias', label: '1. Research Ethics (انتقاء ما يؤيد vs يخالف)', selected: true },
          { value: 'central', label: '2. Management (المركزية وتعطيل المبادرات)' },
          { value: 'dumping', label: '3. Trade Dumping (أسعار أعلى vs أدنى)' },
          { value: 'source', label: '4. Archive Reliability (القرب والتحريف)' },
        ], value: 'bias', ariaLabel: b('Contextual example', 'النموذج الفكري') },
        ctrlSlider('pgatvCxNeg', 'Replace w/ Antonym <b>(0 / 1)</b>', 'إصلاح الخطأ بالنقيض', 0, 1, 0, 1, 'pgatvCxNegV', 'Printed Flaw', 'Toggle faulty term vs repaired antonym', 'استبدال النقيض'),
      ],
      [
        { id: 'pgatvCxWord', label: b('Faulty Bold Word', 'الكلمة المخطئة'), colorClass: 'indigo', value: 'تخالف (فرضيته)' },
        { id: 'pgatvCxHeal', label: b('Healed Antonym', 'البديل الصحيح'), colorClass: 'amber', value: 'تؤيد / توافق' },
        { id: 'pgatvCxRule', label: b('Mechanism', 'سبب التناقض'), value: 'Confirmation bias selects supportive data' },
      ],
      'Toggle Antonym Repair to confirm why only reversing that single scientific term turns a flawed claim into a true principle.',
      'بدّل الحالة لتشاهد كيف يستعيد النص العلمي تماسكه فور استبدال المفردة الشاذة بضدها.'
    ),
    tableCaptionEn: 'Graduate Methodological Antonyms Frequently Flipped in PGAT', tableCaptionAr: 'أبرز أزواج المصطلحات العلمية المتضادة في الخطأ السياقي للجامعيين',
    headers: [b('Domain', 'المجال'), b('Printed Contradictory Term', 'الكلمة المقلوبة'), b('Intended Correct Term', 'المفردة السليمة'), b('Reason', 'السبب المنطقي')],
    rows: [
      [b('Research Ethics', 'أخلاقيات البحث'), b('تخالف (في التحيّز)', 'تخالف / ترفاً'), b('تؤيد / ضرورة', 'تؤيد / ضرورة'), b('Bias cherry-picks agreeing data; rigor requires audit', 'التحيز ينتقي الموافق لفرضيته لا المخالف')],
      [b('Public Policy', 'الإدارة والحوكمة'), b('العدالة / تسريع', 'العدالة / تسريع'), b('المحاباة / بطء', 'المحاباة / إبطاء'), b('Transparency curbs bias; over-centralization stalls ops', 'الشفافية تقلل المحاباة لا العدالة')],
      [b('Historiography', 'التحقيق التاريخي'), b('تضاعف (التحريف مع القرب)', 'تضاعف التحريف'), b('تقلّص / تضاءل', 'تقلّص / تندر'), b('Nearer witness incurs less transmission corruption', 'القريب زماناً أبعد عن تحريف العصور')],
      [b('Epistemology', 'منطق المعرفة'), b('تسمو (بلا أسانيد) / تتوقف', 'تسمو / تتوقف'), b('تضعف / تستمر', 'تضعف / تتطور'), b('Evidence anchors weight; inquiry keeps evolving', 'غياب الأسانيد يُضعف المعرفة والبحث متجدد')],
    ],
    seeAlso: [
      { label: 'Conceptual Odd-One-Out', chapterId: 'pgatv-odd-word', trackId: 'pgatv' },
      { label: 'Critical Reasoning & Fallacies', chapterId: 'pgatv-critical-arg', trackId: 'pgatv' },
    ],
  },
  {
    id: 'pgatv-odd-word', num: '4',
    titleEn: 'Conceptual Classification & Methodological Odd-One-Out',
    titleAr: 'المفردة الشاذة والتصنيف الدلالي والمنهجي للجامعيين',
    badges: ['Ch.4 التصنيف المفاهيمي', 'Taxonomy & Logic'],
    domainList: [PGATV_DOMAINS.oddWord],
    fig1: { type: 'venn', labelA: 'Valid Trio Class', labelB: 'Concept Outlier', label_a: 'Valid Trio Class', label_b: 'Concept Outlier', onlyA: 3, onlyB: 1, only_a: 3, only_b: 1, both: 0, neither: 0 },
    fig1CapEn: 'Graduate classification cleanly divides concepts by strict academic discipline sub-layer (e.g., Central Tendency vs Dispersion; Logic Fallacies vs Proof).',
    fig1CapAr: 'التصنيف المتقدم يقسم المصطلحات وفق التصنيف التخصصي الدقيق (كالفرق بين مقاييس التمركز والتشتت، أو المغالطة والبرهان).',
    fig2: { type: 'bars', title: 'Graduate Odd-Word Taxonomy Distribution (%)', categories: ['Logic/Fallacy', 'Stats/Method', 'Rhetoric/Gram', 'Epistemology'], labels: ['Logic/Fallacy', 'Stats/Method', 'Rhetoric/Gram', 'Epistemology'], values: [28, 28, 24, 20] },
    fig2CapEn: 'Logical fallacies vs proof methods, statistical central vs dispersion indicators, Arabic rhetoric families, and research methods anchor graduate items.',
    fig2CapAr: 'تتوزع أسئلة الجامعيين في التصنيف على المنطق، ومناهج البحث والإحصاء، والبلاغة والنحو، وفلسفة المعرفة.',
    explorer: makeExp(
      'pgatvOddCanvas',
      '⊙ Explorer · Graduate Discipline Classifier & Taxonomy Isolator', '⊙ مستكشف · مصنف المفاهيم البحثية والمنطقية للجامعيين',
      'Interactive PGAT Conceptual Odd-One-Out explorer', 'مستكشف تفاعلي للتصنيف المفاهيمي وعزل المفردة الشاذة',
      'Sub-discipline partition matrix for graduate quartets', 'التفريق الدلالي والمنهجي للرباعيات الجامعية', 'Item', 'المصطلح', 'Sub-Discipline Tag', 'التصنيف الفرعي',
      [
        { id: 'pgatvOdDom', label: b('Academic Set', 'المجال التخصصي'), options: [
          { value: 'stats', label: 'Stats: متوسط · وسيط · منوال · تباين', selected: true },
          { value: 'logic', label: 'Logic: مصادرة · رجل قش · تعميم · برهان بالخلف' },
          { value: 'rhet', label: 'Rhetoric: تشبيه · استعارة · كناية · طباق' },
          { value: 'gram', label: 'Grammar: فاعل · نائب فاعل · مبتدأ · مفعول به' },
          { value: 'sci', label: 'Science: فرضية · نظرية · قانون · إشاعة' },
        ], value: 'stats', ariaLabel: b('Academic taxonomy set', 'المجال التخصصي') },
        ctrlSlider('pgatvOdView', 'Highlight Rule <b>(0 / 1)</b>', 'إظهار القيد الفاصل', 0, 1, 1, 1, 'pgatvOdViewV', 'Show Split', 'Show or hide isolating criterion', 'عرض المعيار'),
      ],
      [
        { id: 'pgatvOdRule', label: b('Shared Trio Axis', 'الرابط الثلاثي'), colorClass: 'indigo', value: 'Central Tendency Measures' },
        { id: 'pgatvOdPick', label: b('Conceptual Outlier', 'المفردة الشاذة'), colorClass: 'amber', value: 'التباين (Variance — Dispersion)' },
        { id: 'pgatvOdHook', label: b('Precision Key', 'مفتاح التمييز'), value: 'Center vs Spread' },
      ],
      'Cycle through Statistics, Logic, Rhetoric, and Arabic Case Morphology to see the tight internal rule governing each graduate set.',
      'تصفّح المجالات الخمسة لترى كيف يحسم التصنيف الدقيق (مرفوعات vs منصوب، بيان vs بديع، تمركز vs تشتت) أي لبس ظاهري.'
    ),
    tableCaptionEn: 'Top 5 Graduate Classification Splits Across PGAT Exams', tableCaptionAr: 'أشهر ٥ تقسيمات تخصصية في المفردة الشاذة للجامعيين',
    headers: [b('Field', 'الحقل العلمي'), b('Trio Shared Property', 'السمة الجامعة للثلاثي'), b('Sample Outlier', 'الشاذة'), b('Why Others Trap Candidates', 'سبب الالتباس')],
    rows: [
      [b('Statistics', 'الإحصاء الوصفي'), b('Central Tendency (Mean, Median, Mode)', 'مقاييس النزعة المركزية'), b('التباين / المدى / الانحراف المعياري', 'الانحراف المعياري (تشتت)'), b('All 4 are numerical summary stats', 'الجميع مؤشرات إحصائية عددية')],
      [b('Reasoning', 'المنطق والحجاج'), b('Informal/Formal Logical Fallacies', 'مغالطات استدلالية فاسدة'), b('البرهان بالخلف / الاستنباط', 'البرهان بالخُلف (دليل سليم)'), b('All 4 use technical logic terminology', 'تشابه المظهر المصطلحي المنطقي')],
      [b('Arabic Rhetoric', 'علوم البلاغة'), b('Ilm al-Bayan (تشبيه، استعارة، كناية)', 'أركان علم البيان'), b('الطباق / الجناس / السجع (بديع)', 'الطباق (علم البديع)'), b('All 4 are taught in Arabic Balagha', 'تداخل علوم البلاغة في الذهن')],
      [b('Arabic Syntax', 'النحو العربي'), b('Marfu’at (فاعل، نائب، مبتدأ)', 'المرفوعات'), b('مفعول به / حال / تمييز (منصوب)', 'مفعول به (من المنصوبات)'), b('All 4 are core clause constituents', 'الجميع أركان وعناصر جملة فعلية واسمية')],
      [b('Epistemology', 'بناء المعرفة'), b('Empirical Scientific Constructs', 'مراتب المعرفة المنهجية'), b('إشاعة / خرافة', 'الإشاعة (بلا توثيق)'), b('Hypothesis looks uncertain yet is testable', 'تبدو الفرضية ظناً لكنها خاضعة للاختبار')],
    ],
    seeAlso: [
      { label: 'Academic Reading Synthesis', chapterId: 'pgatv-reading-comp', trackId: 'pgatv' },
      { label: 'Critical Reasoning & Fallacies', chapterId: 'pgatv-critical-arg', trackId: 'pgatv' },
    ],
  },
  {
    id: 'pgatv-reading-comp', num: '5',
    titleEn: 'Deep Academic Reading Comprehension & Passage Synthesis',
    titleAr: 'استيعاب المقروء المتعمق وتحليل النصوص البحثية',
    badges: ['Ch.5 المقروء البحثي', 'Stance · Scope · Limits'],
    domainList: [PGATV_DOMAINS.reading],
    fig1: { type: 'bars', title: 'Graduate Reading Question Sub-Skills (%)', categories: ['Author Stance', 'Method Limit', 'Cross-Para Sync', 'Complex Clause', 'Title/Theme'], labels: ['Author Stance', 'Method Limit', 'Cross-Para Sync', 'Complex Clause', 'Title/Theme'], values: [24, 22, 24, 16, 14] },
    fig1CapEn: 'PGAT comprehension shifts weight away from simple detail lookup toward distinguishing author vs cited opinion, spotting sample limits, and combining data across paragraphs.',
    fig1CapAr: 'يركز مقروء الجامعيين على التمييز بين رأي الباحث والرأي المنقول، ورصد قيود الدراسة، ودمج المعطيات عبر الفقرات.',
    fig2: { type: 'plot', title: 'Reading Fidelity Zone (Passage Evidence E vs Outside Extrapolation O)', xl: [0, 6], yl: [0, 6], fns: ['x'], pts: [[5, 1], [4, 4]], square: true },
    fig2CapEn: 'Every valid answer stays anchored inside textual proof bounds without leaking outside subject knowledge or unwarranted absolute quantifiers.',
    fig2CapAr: 'تظل الإجابة الصحيحة محصورة داخل الأدلة الصريحة في النص دون توسع من خلفية القارئ التخصصية.',
    explorer: makeExp(
      'pgatvReadCanvas',
      '⊙ Explorer · Thesis Attribution & Multi-Paragraph Synthesizer', '⊙ مستكشف · فاحص نسبة الآراء ودمج فقرات النص البحثي',
      'Interactive Graduate Reading attribution and synthesis explorer', 'مستكشف تفاعلي لتحليل الآراء المتقابلة في نصوص الجامعيين',
      'Paragraph structural attribution and validity verdict', 'الفقرة، الرأي المسند، والحدود المستخلصة', 'Paragraph Slot', 'موضع الفقرة', 'Attributed Stance', 'الموقف والمنهج',
      [
        { id: 'pgatvRdView', label: b('Passage Move', 'البنية الحجاجية'), options: [
          { value: 'shift', label: '1. Reported Myth → Empirical Refutation', selected: true },
          { value: 'limit', label: '2. Strong Effect → Self-Selection Caution' },
          { value: 'paradox', label: '3. Aggregate Gain vs Subgroup Divergence' },
          { value: 'synth', label: '4. P1 Timeline + P3 Percent Link' },
        ], value: 'shift', ariaLabel: b('Passage rhetorical pattern', 'نمط البناء البحثي') },
        ctrlSlider('pgatvRdMod', 'Strict Evidence Check <b>(0..1)</b>', 'مرشح التقييد النصي', 0, 1, 1, 1, 'pgatvRdModV', 'Strictly Textual', 'Verify text-only deduction', 'فحص حدود النص'),
      ],
      [
        { id: 'pgatvRdOwn', label: b('Author Position', 'موقف الكاتب'), colorClass: 'indigo', value: 'Endorses P2 Modern Evidence Only' },
        { id: 'pgatvRdLim', label: b('Trap Exposed', 'المشتت الخطير'), colorClass: 'amber', value: 'Attributing P1 Old View to Author' },
        { id: 'pgatvRdVer', label: b('Rule Key', 'مفتاح الحسم'), value: 'Track غير أن / بيد أن pivots' },
      ],
      'Check Author Position across all four rhetorical blueprints to avoid attributing a refuted opening view to the paper’s author.',
      'راقب موقع أدوات الاستدراك (غير أن / بيد أن) للفصل التام بين المعتقد المهدوم والنتيجة التي يتبناها الباحث.'
    ),
    tableCaptionEn: 'Graduate Author Stance & Rhetorical Transition Cues', tableCaptionAr: 'دليل التحولات المنهجية وتحديد موقف الباحث في مقروء الجامعيين',
    headers: [b('Cue Phrase', 'العبارة الانتقالية'), b('What Came Before', 'الفقرة السابقة'), b('Author’s True Position', 'الموقف الفعلي للكاتب')],
    rows: [
      [b('شاع قديماً أن... غير أن الشواهد...', 'شاع قديماً... بيد أن...'), b('Historical myth cited for critique', 'رأي تقليدي يُعرض للتمحيص'), b('Rejects or restricts older belief', 'يفنّد القديم لصالح الدليل الحديث')],
      [b('تحفظت الدراسة على ضيق العينة...', 'نبه الباحث في الختام إلى...'), b('Measured positive effect', 'نتيجة إيجابية أولية'), b('Urges caution before sweeping generalization', 'يدعو لتقليص التعميم حتى تتوسع العينة')],
      [b('إلى جانب هذا النجاح، تظل تكلفة...', 'رغم كفاءتها، لا تزال عقبة...'), b('Clear technical benefit', 'كفاءة تقنية مثبتة'), b('Balanced view weighing merit vs constraint', 'رؤية موضوعية توازن الفائدة بالعقبة')],
      [b('بينما رأى الفريق أ... أشار الفريق ب...', 'انقسمت الأبحاث بين اتجاهين...'), b('Camp A hypothesis', 'وجهة نظر أولى'), b('Check P3 conclusion before siding with A or B', 'افحص الخاتمة قبل نسبة الرأي للكاتب')],
    ],
    seeAlso: [
      { label: 'Critical Reasoning & Assumptions', chapterId: 'pgatv-critical-arg', trackId: 'pgatv' },
      { label: 'Verbal Deduction & Quantifiers', chapterId: 'pgatv-deduction', trackId: 'pgatv' },
    ],
  },
  {
    id: 'pgatv-critical-arg', num: '6',
    titleEn: 'Critical Reasoning: Assumptions, Strengthening, Weakening & Fallacies',
    titleAr: 'التفكير النقدي: كشف الافتراضات وتقوية وتوهين الحجج والمغالطات',
    badges: ['Ch.6 التفكير النقدي', 'PGAT Signature'],
    domainList: [PGATV_DOMAINS.critical],
    fig1: { type: 'bars', title: 'Critical Reasoning Task Shares in PGAT (%)', categories: ['Weaken Arg', 'Assumption', 'Strengthen', 'Identify Flaw', 'Paradox'], labels: ['Weaken Arg', 'Assumption', 'Strengthen', 'Identify Flaw', 'Paradox'], values: [28, 25, 22, 15, 10] },
    fig1CapEn: 'Weakening, Necessary Assumption, and Strengthening dominate PGAT Critical Reasoning items—all governed by causal confounders and assumption negation.',
    fig1CapAr: 'توهين الحجة، والافتراض الضمني، وتقوية الحجة تمثل ثلاثي الصدارة في التفكير النقدي لقدرات الجامعيين.',
    fig2: { type: 'venn', labelA: 'Correlation (X & Y)', labelB: 'Strict Causation (X->Y)', label_a: 'Correlation (X & Y)', label_b: 'Strict Causation (X->Y)', onlyA: 65, onlyB: 0, only_a: 65, only_b: 0, both: 35, neither: 0 },
    fig2CapEn: 'Crucial Venn insight: Strict Causation sits completely inside Correlation; mere correlation alone leaves confounders and reverse causation wide open!',
    fig2CapAr: 'العلاقة الحاسمة: السببية جزء من الارتباط، لذا فمجرد التلازم الزمني يفتح الباب للعامل الثالث والسببية المعكوسة.',
    explorer: makeExp(
      'pgatvCritCanvas',
      '⊙ Explorer · Assumption Negation Test & Causal Confounder Lab', '⊙ مستكشف · اختبار النفي للافتراض الضمني ومختبر العوامل الدخيلة',
      'Interactive PGAT Critical Reasoning assumption & causal lab', 'مستكشف تفاعلي لاختبار النفي وكشف العوامل المشتركة في الحجج',
      'Argument Premise -> Causal Link -> Conclusion stress test', 'نتيجة اختبار الحجة عند تفعيل الموهن أو نفي الافتراض', 'Argument Link', 'حلقة الحجة', 'Stress Verdict', 'تأثير الاختبار',
      [
        { id: 'pgatvCrType', label: b('Question Target', 'مطلوب السؤال'), options: [
          { value: 'assume', label: '1. Necessary Assumption (الافتراض الضمني)', selected: true },
          { value: 'weaken', label: '2. Weaken Causal Claim (توهين الحجة)' },
          { value: 'strong', label: '3. Strengthen via Control (تقوية بضابط)' },
          { value: 'flaw', label: '4. Fallacy Diagnosis (تسمية المغالطة)' },
        ], value: 'assume', ariaLabel: b('Critical reasoning question archetype', 'مطلوب التفكير النقدي') },
        ctrlSlider('pgatvCrNeg', 'Negate/Apply Lever <b>(0 / 1)</b>', 'تطبيق الاختبار المنهجي', 0, 1, 1, 1, 'pgatvCrNegV', 'Test Active', 'Apply negation / confounder stress test', 'تطبيق الفحص'),
      ],
      [
        { id: 'pgatvCrLink', label: b('Argument Gap', 'الفجوة الاستدلالية'), colorClass: 'indigo', value: 'Parking ↑ => Sales ↑ assumes no campaign' },
        { id: 'pgatvCrRes', label: b('Diagnostic Result', 'نتيجة الفحص'), colorClass: 'amber', value: 'Negating breaks Conclusion! ✓' },
        { id: 'pgatvCrTrap', label: b('Trap to Avoid', 'فخ شائع'), value: 'Irrelevant external metrics' },
      ],
      'Select Weakening vs Strengthening vs Assumption to observe exact symmetry: what ruins the link when present (Alternative Cause) MUST be ruled out as an Assumption and excluded cleanly to Strengthen!',
      'راقب التناظر البديع: ما يُضعف الحجة عند حدوثه (العامل البديل) هو نفسه ما تفترض الحجة غيابه، وما يقويها هو إقصاؤه بمجموعة ضابطة.'
    ),
    tableCaptionEn: 'Top 5 Critical Reasoning Patterns & Instant Diagnostic Levers', tableCaptionAr: 'المرجع الذهبي لحل أسئلة التفكير النقدي في قدرات الجامعيين',
    headers: [b('Critical Task', 'نمط السؤال'), b('Mental Question to Ask', 'السؤال الذهني الحاسم'), b('Winning Choice Signature', 'بصمة الإجابة الصحيحة'), b('Deadly Distractor', 'المشتت القاتل')],
    rows: [
      [b('Assumption (الافتراض الضمني)', 'الافتراض الضمني'), b('What breaks the link if NEGATED?', 'ما الذي لو نُفي انهارت الحجة؟'), b('Bridges Premise-to-Conclusion concept shift / excludes confounder', 'يسد الفجوة المفهومية أو ينفي العامل البديل'), b('Option supporting a non-essential side detail', 'خيار يقوّي لكن نفيه لا يهدم الحجة')],
      [b('Weaken (التوهين)', 'توهين وإضعاف الحجة'), b('Which fact hurts conclusion even if premises hold?', 'ما المعطى الصادق الذي يشكك في النتيجة؟'), b('Alternative cause Z, Reverse causation Y→X, Biased sample', 'سبب ثالث بديل، عكس سببية، تحيز العينة'), b('Directly contradicting a stated premise fact', 'تكذيب أرقام المقدمة بدل تفكيك الاستنتاج')],
      [b('Strengthen (التقوية)', 'تقوية ودعم الحجة'), b('Which new fact boosts confidence in link?', 'ما المعطى الذي يدفع الشكوك؟'), b('Matched control group (ضابطة) showing no effect without X', 'مجموعة ضابطة لم يُطبّق عليها المتغير فثبتت'), b('Restating a premise verbatim without new support', 'إعادة صياغة المقدمة نفسها دون إضافة')],
      [b('Fallacy (المغالطة)', 'تشخيص المغالطة'), b('What abstract reasoning error does author commit?', 'ما الخطأ الصوري أو المادي المتبع؟'), b('Correlation≠Cause, Appeal to Ignorance/Majority, Circular', 'الخلط بين الارتباط والسببية، الاحتكام للشيوع/الجهل'), b('Naming a real fallacy absent from passage', 'مغالطة حقيقية لكنها غير موجودة هنا')],
    ],
    seeAlso: [
      { label: 'Verbal Deduction & Quantifiers', chapterId: 'pgatv-deduction', trackId: 'pgatv' },
      { label: 'Deep Academic Reading', chapterId: 'pgatv-reading-comp', trackId: 'pgatv' },
    ],
  },
  {
    id: 'pgatv-deduction', num: '7',
    titleEn: 'Verbal Deduction, Statements, Inferences & Century/Data Passages',
    titleAr: 'الاستنباط اللغوي وتحليل المقدمات والنتائج والبيانات النصية',
    badges: ['Ch.7 الاستنباط اللغوي', 'Quantifiers · Contrapositive'],
    domainList: [PGATV_DOMAINS.deduction],
    fig1: { type: 'venn', labelA: 'Researchers (Subset)', labelB: 'PhDs (Superset)', label_a: 'Researchers (Subset)', label_b: 'PhDs (Superset)', onlyA: 0, onlyB: 35, only_a: 0, only_b: 35, both: 25, neither: 40 },
    fig1CapEn: 'Visualizing "All Researchers hold PhDs" places Researchers strictly inside the PhD circle—making every exterior non-PhD member disjoint from Researchers by Contraposition.',
    fig1CapAr: 'تمثيل (كل الباحثين حملة دكتوراه) يجعل الباحثين دائرة داخلية محتواة بالكامل، فينتفي تقاطع أي غير دكتور معهم.',
    fig2: { type: 'numberline', min: 200, max: 720, range: [200, 720], marks: [{ x: 215, label: '215 (3rd)' }, { x: 400, label: '400 (End 4th)' }, { x: 680, label: '680 (7th)' }] },
    fig2CapEn: 'Quantitative-verbal deduction problems integrate strict timeline conversion (e.g. century spans on Hijri records) with quantifier containment logic.',
    fig2CapAr: 'تربط مسائل الاستنباط أحياناً بين تواريخ القرون الهجرية والشروط المنطقية المقيّدة لاستخلاص النتيجة الحتمية.',
    explorer: makeExp(
      'pgatvDedCanvas',
      '⊙ Explorer · Categorical Venn Syllogism & Contrapositive Tester', '⊙ مستكشف · دوائر فن للاستنباط الكمي والمعكوس الإيجابي',
      'Interactive PGAT Verbal Deduction syllogism verifier', 'مستكشف تفاعلي للتحقق من صحة الاستنباط بالمسوّرات',
      'Truth status across all legal counterexample Venn layouts', 'نتيجة اختبار المضادّ واللزوم اليقيني', 'Premise Rule', 'القاعدة النصية', 'Guaranteed Deduction', 'النتيجة اليقينية',
      [
        { id: 'pgatvDdRule', label: b('Statement Pattern', 'صيغة المقدمات'), options: [
          { value: 'all_some', label: '1. All A are B + Some C are A', selected: true },
          { value: 'some_some', label: '2. Some A are B + Some B are C' },
          { value: 'contra', label: '3. If P then Q + Observed Not-Q' },
          { value: 'only', label: '4. Pass ONLY IF Condition K' },
        ], value: 'all_some', ariaLabel: b('Premise statement rule', 'صيغة المقدمات') },
        ctrlSlider('pgatvDdOverlap', 'Counterexample Overlap <b>(0..1)</b>', 'اختبار الانفصال', 0, 1, 1, 1, 'pgatvDdOverlapV', 'Minimal Set', 'Test disjoint vs overlapping circles', 'فحص التقاطع'),
      ],
      [
        { id: 'pgatvDdValid', label: b('Must Be True', 'يلزم يقيناً'), colorClass: 'indigo', value: 'Some C are B ✓' },
        { id: 'pgatvDdTrap', label: b('Common Fallacy', 'الخطأ القاتل'), colorClass: 'amber', value: 'All C are B (FALSE!)' },
        { id: 'pgatvDdKey', label: b('Logic Principle', 'القاعدة الحاكمة'), value: '1 Universal Bridges Middle Term' },
      ],
      'Switch Statement Pattern to "Some A are B + Some B are C" and adjust Overlap to 0 (separated circles inside B) to see visually why NO link from A to C is forced!',
      'جرّب اختيار (بعض أ هو ب + بعض ب هو ج) وحرّك الانفصال لتشاهد بالرسم استحالة الجزم بوجود أي تقاطع بين أ و ج.'
    ),
    tableCaptionEn: 'Formal Equivalence & Non-Equivalence Laws for Graduate Qiyas', tableCaptionAr: 'جدول المكافئات والمغالطات المنطقية في الاستنباط اللفظي للجامعيين',
    headers: [b('Given Premise(s)', 'المقدمة المعطاة'), b('VALID Deduction (Always True)', 'النتيجة اليقينية الصحيحة'), b('INVALID Fallacy (Distractor!)', 'استنتاج باطل (فخ شائع)')],
    rows: [
      [b('إذا P تحقّق Q', 'إذا P تحقق Q'), b('إذا انتفى Q فقد انتفى P (معكوس إيجابي)', 'إذا لم يتحقق Q فلم يتحقق P'), b('إذا تحقق Q فقد تحقق P (مغالطة العكس)', 'إذا تحقق Q فقد تحقق P')],
      [b('كل A هو B', 'كل أ هو ب'), b('بعض B هو A + لا غير-B هو A', 'بعض ب هو أ / غير ب ليس أ'), b('كل B هو A', 'كل ب هو أ (انقلاب خاطئ)')],
      [b('بعض A هو B و بعض B هو C', 'بعض أ هو ب وبعض ب هو ج'), b('لا يلزم ربط مؤكّد بين A و C', 'قد ينفصل أ عن ج تماماً'), b('بعض A هو C بالضرورة', 'بعض أ هو ج يقيناً')],
      [b('لا يُقبل إلا إذا تحقّق K', 'لا يُقبل إلا بشرط K'), b('كل مقبول حقّق K (القبول ← K)', 'كل من قُبل قد استوفى K'), b('كل من حقق K سيُقبل تلقائياً', 'كل من استوفى K مقبول حتماً')],
    ],
    seeAlso: [
      { label: 'Critical Reasoning & Assumptions', chapterId: 'pgatv-critical-arg', trackId: 'pgatv' },
      { label: 'PGAT Deductive Logic & Quant Venn', chapterId: 'pgat-logic-deduction', trackId: 'pgat' },
    ],
  },
];

buildTrack({
  trackId: 'pgatv',
  metaObj: PGATV_META,
  trackLabel: 'PGAT-V — قدرات الجامعيين اللفظي (قياس)',
  badgeClass: 'qud-wt',
  specs: PGATV_SPECS,
  dataMod: pData,
  psTitle: 'PGAT Verbal & Critical Reasoning — 50-Problem Practice Set',
  psIcon: '📜',
  psIntro: 'Fifty graduate-level Saudi ETEC / Qiyas Post-Graduate Qudrat Verbal & Critical Reasoning problems spanning Epistemic Analogies, Scholarly Completion, Contextual Errors, Critical Assumptions, Weakening/Strengthening, Logical Fallacies, and Deductive Quantifiers.',
  njkTitle: 'Post-Graduate Qudrat Verbal (قدرات الجامعيين اللفظي · قياس) · ClipSAT',
  njkDesc: 'Saudi ETEC / Qiyas Post-Graduate Qudrat Verbal & Critical Reasoning (قدرات الجامعيين — القسم اللفظي والتفكير النقدي): Academic Analogies, Assumptions, Weakening/Strengthening Arguments, Verbal Deduction & Research Comprehension.',
  njkKw: 'قدرات الجامعيين لفظي, التفكير النقدي, الافتراضات الخفية, تقوية وتوهين الحجج, الاستنباط اللغوي, قياس, PGAT',
});

// Cross-link qudrat/_meta.json and pgat/_meta.json cleanly
function patchScopeNotice(trackSlug, scopeNoticeObj) {
  const mp = path.join(ROOT, 'content', trackSlug, '_meta.json');
  const m = JSON.parse(fs.readFileSync(mp, 'utf8'));
  m.meta.scopeNotice = scopeNoticeObj;
  fs.writeFileSync(mp, JSON.stringify(m, null, 2) + '\n', 'utf8');
}

patchScopeNotice('qudrat', b(
  '<strong>GAT Qudrat Quantitative &amp; Verbal Pair:</strong> This track covers 100% of the ETEC / Qiyas GAT <strong>Quantitative section</strong>. Prepare for the verbal half with ClipSAT’s dedicated <a href="/qudratv/">GAT Qudrat Verbal (القسم اللفظي)</a> track.',
  '<strong>التكامل مع القسم اللفظي:</strong> يغطي هذا المسار ١٠٠٪ من <strong>القسم الكمي</strong> في اختبار القدرات العامة، وللاستعداد المتكامل للقسم اللفظي انتقل مباشرة إلى مسار <a href="/ar/qudratv/">القدرات العامة — القسم اللفظي</a>.'
));

patchScopeNotice('pgat', b(
  '<strong>Coverage Scope (ETEC / Qiyas PGAT Quantitative, Logic &amp; Verbal):</strong> This track covers 100% of the <strong>Quantitative, Logical/Deductive, Sequences &amp; Patterns, Data Interpretation, and Spatial Shapes</strong> modules. Prepare for Critical Reasoning, Academic Analogies, and Research Passages in our companion <a href="/pgatv/">Post-Graduate Qudrat Verbal &amp; Critical (قدرات الجامعيين اللفظي)</a> track.',
  '<strong>التغطية الشاملة لقدرات الجامعيين (قياس):</strong> يغطي هذا المسار ١٠٠٪ من المحاور الكمية والمقارنات والمنطق والمتتابعات والاستدلال المكاني؛ ويمكنك استكمال التحضير للقسم اللفظي والتفكير النقدي والافتراضات الخفية في مسار <a href="/ar/pgatv/">قدرات الجامعيين اللفظي والتفكير النقدي</a>.'
));

console.log('✅ Cross-linked scopeNotice in content/qudrat/_meta.json & content/pgat/_meta.json');

require('./purify_verbal_curricula');
