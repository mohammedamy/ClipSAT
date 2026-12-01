'use strict';

/**
 * Generates 12 dedicated bilingual SSG hub pages (6 EN + 6 AR) for every
 * official IB Mathematics tier & assessment pathway:
 *   - /ib-myp/    & /ar/ib-myp/    (IB MYP Standard & Extended eAssessment)
 *   - /ib-aa-sl/  & /ar/ib-aa-sl/  (IB DP Analysis & Approaches SL · P1 No-GDC + P2 GDC)
 *   - /ib-ai-sl/  & /ar/ib-ai-sl/  (IB DP Applications & Interpretation SL · GDC P1 + P2)
 *   - /ib-aa-hl/  & /ar/ib-aa-hl/  (IB DP Analysis & Approaches HL · P1 + P2 + P3)
 *   - /ib-ai-hl/  & /ar/ib-ai-hl/  (IB DP Applications & Interpretation HL · P1 + P2 + P3)
 *   - /ib-hl-p3/  & /ar/ib-hl-p3/  (IB DP HL Paper 3 Extended Investigations · AA & AI · 75m · 55m)
 */

const fs = require('fs');
const path = require('path');
const { stripHtmlAndMath, parseTrackUtilityIds } = require('./chapterPages');

const ROOT = path.join(__dirname, '..', '..');

const SUBTRACK_DEFS = [
  {
    slug: 'ib-myp',
    code: 'MYP',
    hostTrackId: 'ibsl',
    cbtTrack: 'ib-myp',
    title: {
      en: 'IB MYP Mathematics (Standard & Extended Digital eAssessment)',
      ar: 'رياضيات البكالوريا الدولية MYP (المساران العادي Standard والمتقدم Extended)'
    },
    subtitle: {
      en: 'Complete IB Middle Years Programme eAssessment preparation across Criteria A, B, C & D: arithmetic/algebraic fluency, Criterion B pattern generalization, geometry/trig, bivariate statistics & Criterion D real-life modeling.',
      ar: 'إعداد متكامل لاختبار IB MYP الرقمي عبر المعايير الأربعة A و B و C و D: الكفاءة الجبرية، استقصاء وتعميم الأنماط (المعيار B)، الهندسة والمثلثات، الإحصاء، ونمذجة الحياة الواقعية (المعيار D).'
    },
    eyebrow: {
      en: 'IB MIDDLE YEARS PROGRAMME · STANDARD & EXTENDED · 120 MIN · 100 MARKS',
      ar: 'برنامج السنوات المتوسطة MYP · عادي ومتقدم · 120 دقيقة · 100 درجة'
    },
    stats: [
      { label: { en: 'On-Screen Format', ar: 'الاختبار الرقمي' }, value: { en: 'MYP Standard & MYP Extended (2 Hr · 100m)', ar: 'مسار Standard و Extended (ساعتان)' } },
      { label: { en: 'Criteria', ar: 'المعايير' }, value: { en: 'Criterion A–D Pattern & Modeling Rubric', ar: 'معايير الاستقصاء والنمذجة A–D' } },
      { label: { en: 'Full Exams', ar: 'الاختبارات' }, value: { en: '20 Printable + Unlimited CBT', ar: '20 اختبارًا للطباعة + محاكي CBT' } }
    ],
    chapterRefs: [
      { track: 'ibsl', id: 'ibsl-myp' },
      { track: 'ibsl', id: 'ibsl-overview' },
      { track: 'ibsl', id: 'ibsl-t1' },
      { track: 'ibsl', id: 'ibsl-t2' },
      { track: 'ibsl', id: 'ibsl-t3' },
      { track: 'ibsl', id: 'ibsl-t4' }
    ],
    cbtButtons: [
      { track: 'ib-myp', idx: 0, en: '💻 CBT MYP Standard eAssessment (2h)', ar: '💻 محاكي MYP Standard' },
      { track: 'ib-myp', idx: 1, en: '💻 CBT MYP Extended eAssessment (2h)', ar: '💻 محاكي MYP Extended' }
    ],
    examSpecs: [
      { spec: 'IB MYP Mathematics — Standard eAssessment', bankId: 'ibsl', en: 'Generate MYP Standard Paper ↻', ar: 'توليد ورقة MYP Standard ↻' },
      { spec: 'IB MYP Mathematics — Extended eAssessment', bankId: 'ibsl', en: 'Generate MYP Extended Paper ↻', ar: 'توليد ورقة MYP Extended ↻' }
    ],
    examSources: [
      { track: 'ibsl', prefix: 'full-exam-ib-myp-standard-eassessment-', limit: 10 },
      { track: 'ibsl', prefix: 'full-exam-ib-myp-extended-eassessment-', limit: 10 }
    ],
    featuredPdf: {
      en: 'IB MYP Criteria A–D Patterns & Modeling Worksheet (9.01)',
      ar: 'ورقة عمل IB MYP للأنماط والنمذجة (9.01)',
      ws: '/downloads/ibsl/9.01-myp-eassessment-patterns-modeling-worksheet.pdf',
      ak: '/downloads/ibsl/9.01-myp-eassessment-patterns-modeling-answerkey.pdf'
    }
  },
  {
    slug: 'ib-aa-sl',
    code: 'AA SL',
    hostTrackId: 'ibsl',
    cbtTrack: 'ib-aa-sl',
    title: {
      en: 'IB DP Mathematics: Analysis and Approaches SL (Paper 1 & Paper 2)',
      ar: 'البكالوريا الدولية DP: التحليل والطرق SL (AA SL · الورقة 1 و 2)'
    },
    subtitle: {
      en: 'Analytical SL curriculum (150 teaching hours): sequences/series, logarithms, binomial theorem, deductive proof, trig identities, analytical calculus, kinematics & Section A/B authentic IB Paper 1 (No-GDC) and Paper 2 (GDC) simulations.',
      ar: 'منهج التحليل والطرق SL: المتتابعات، اللوغاريتمات، ذات الحدين، البرهان، المثلثات، التفاضل والتكامل التحليلي والحركة مع أوراق Paper 1 (بدون حاسبة) و Paper 2 (GDC) بالقسمين A و B.'
    },
    eyebrow: {
      en: 'IB DIPLOMA PROGRAMME · AA SL · PAPER 1 (NO-GDC) & PAPER 2 (GDC)',
      ar: 'دبلوم البكالوريا الدولية · AA SL · الورقة 1 (بدون حاسبة) و 2 (GDC)'
    },
    stats: [
      { label: { en: 'Papers', ar: 'الأوراق' }, value: { en: 'Paper 1 (80m · No Calc) + Paper 2 (80m · GDC)', ar: 'الورقة 1 (بدون حاسبة) + 2 (GDC)' } },
      { label: { en: 'Sections', ar: 'الأقسام' }, value: { en: 'Sec A Short (6 Q) + Sec B Extended (3 Q)', ar: 'القسم A (أسئلة قصيرة) + B (ممتدة)' } },
      { label: { en: 'Full Exams', ar: 'الاختبارات' }, value: { en: '20 Printable + Unlimited CBT', ar: '20 اختبارًا للطباعة + محاكي CBT' } }
    ],
    chapterRefs: [
      { track: 'ibsl', id: 'ibsl-overview' },
      { track: 'ibsl', id: 'ibsl-t1' },
      { track: 'ibsl', id: 'ibsl-t2' },
      { track: 'ibsl', id: 'ibsl-t3' },
      { track: 'ibsl', id: 'ibsl-t4' },
      { track: 'ibsl', id: 'ibsl-t5' },
      { track: 'ibsl', id: 'ibsl-aa' }
    ],
    cbtButtons: [
      { track: 'ib-aa-sl', idx: 0, en: '💻 CBT AA SL Paper 1 (No-GDC · 90m)', ar: '💻 محاكي AA SL P1 (بدون حاسبة)' },
      { track: 'ib-aa-sl', idx: 1, en: '💻 CBT AA SL Paper 2 (GDC · 90m)', ar: '💻 محاكي AA SL P2 (بحاسبة GDC)' }
    ],
    examSpecs: [
      { spec: 'IB Math SL (AA) — Paper 1 (Non-Calculator)', bankId: 'ibsl', en: 'Generate AA SL Paper 1 ↻', ar: 'توليد ورقة AA SL P1 ↻' },
      { spec: 'IB Math SL (AA) — Paper 2 (GDC Required)', bankId: 'ibsl', en: 'Generate AA SL Paper 2 ↻', ar: 'توليد ورقة AA SL P2 ↻' }
    ],
    examSources: [
      { track: 'ibsl', prefix: 'full-exam-ib-aa-sl-paper-1-', limit: 10 },
      { track: 'ibsl', prefix: 'full-exam-ib-aa-sl-paper-2-', limit: 10 }
    ],
    featuredPdf: {
      en: 'AA SL Analytical Proofs & Binomial Theorem Worksheet (7.01)',
      ar: 'ورقة عمل البراهين التحليلية وذات الحدين AA SL (7.01)',
      ws: '/downloads/ibsl/7.01-aa-sl-analytical-proofs-and-binomial-worksheet.pdf',
      ak: '/downloads/ibsl/7.01-aa-sl-analytical-proofs-and-binomial-answerkey.pdf'
    }
  },
  {
    slug: 'ib-ai-sl',
    code: 'AI SL',
    hostTrackId: 'ibsl',
    cbtTrack: 'ib-ai-sl',
    title: {
      en: 'IB DP Mathematics: Applications and Interpretation SL (Paper 1 & Paper 2)',
      ar: 'البكالوريا الدولية DP: التطبيقات والتفسير SL (AI SL · الورقة 1 و 2)'
    },
    subtitle: {
      en: 'Applied GDC-centered SL curriculum: compound financial models, Voronoi diagrams & nearest-neighbour interpolation, Spearman rank correlation, Chi-square independence & goodness-of-fit tests, Student t-tests & trapezoidal rule.',
      ar: 'منهج التطبيقات والتفسير SL المعتمد على حاسبة GDC: التمويل المركب، مخططات فورونوي، ارتباط سبيرمان، اختبارات كاي تربيع، اختبار t، وقاعدة شبه المنحرف.'
    },
    eyebrow: {
      en: 'IB DIPLOMA PROGRAMME · AI SL · GDC REQUIRED PAPER 1 & PAPER 2',
      ar: 'دبلوم البكالوريا الدولية · AI SL · الورقة 1 و 2 بحاسبة GDC'
    },
    stats: [
      { label: { en: 'Papers', ar: 'الأوراق' }, value: { en: 'Paper 1 Short (80m) + Paper 2 Extended (80m)', ar: 'الورقة 1 (قصيرة) + 2 (ممتدة)' } },
      { label: { en: 'Technology', ar: 'التقنية' }, value: { en: '100% GDC Statistical & Graphing Suite', ar: 'حاسبة GDC إحصائية ورسومية كاملة' } },
      { label: { en: 'Full Exams', ar: 'الاختبارات' }, value: { en: '20 Printable + Unlimited CBT', ar: '20 اختبارًا للطباعة + محاكي CBT' } }
    ],
    chapterRefs: [
      { track: 'ibsl', id: 'ibsl-ai' },
      { track: 'ibsl', id: 'ibsl-overview' },
      { track: 'ibsl', id: 'ibsl-t1' },
      { track: 'ibsl', id: 'ibsl-t2' },
      { track: 'ibsl', id: 'ibsl-t3' },
      { track: 'ibsl', id: 'ibsl-t4' },
      { track: 'ibsl', id: 'ibsl-t5' }
    ],
    cbtButtons: [
      { track: 'ib-ai-sl', idx: 0, en: '💻 CBT AI SL Paper 1 (GDC Short · 90m)', ar: '💻 محاكي AI SL P1 (قصيرة)' },
      { track: 'ib-ai-sl', idx: 1, en: '💻 CBT AI SL Paper 2 (GDC Extended · 90m)', ar: '💻 محاكي AI SL P2 (ممتدة)' }
    ],
    examSpecs: [
      { spec: 'IB Math SL (AI) — Paper 1 (GDC Short-Response)', bankId: 'ibsl', en: 'Generate AI SL Paper 1 ↻', ar: 'توليد ورقة AI SL P1 ↻' },
      { spec: 'IB Math SL (AI) — Paper 2 (GDC Extended-Response)', bankId: 'ibsl', en: 'Generate AI SL Paper 2 ↻', ar: 'توليد ورقة AI SL P2 ↻' }
    ],
    examSources: [
      { track: 'ibsl', prefix: 'full-exam-ib-ai-sl-paper-1-', limit: 10 },
      { track: 'ibsl', prefix: 'full-exam-ib-ai-sl-paper-2-', limit: 10 }
    ],
    featuredPdf: {
      en: 'Paper 2 Extended-Response Modeling & Voronoi Synthesis (8.01)',
      ar: 'ورقة عمل النمذجة الممتدة ومخططات فورونوي AI SL (8.01)',
      ws: '/downloads/ibsl/8.01-paper-2-extended-response-synthesis-worksheet.pdf',
      ak: '/downloads/ibsl/8.01-paper-2-extended-response-synthesis-answerkey.pdf'
    }
  },
  {
    slug: 'ib-aa-hl',
    code: 'AA HL',
    hostTrackId: 'ibhl',
    cbtTrack: 'ib-aa-hl',
    title: {
      en: 'IB DP Mathematics: Analysis and Approaches HL (Papers 1, 2 & 3)',
      ar: 'البكالوريا الدولية DP: التحليل والطرق HL (AA HL · الأوراق 1 و 2 و 3)'
    },
    subtitle: {
      en: 'Rigorous HL Pure & Analysis track (240 teaching hours): induction & contradiction proofs, complex polar/De Moivre, 3D lines/planes, partial fractions, Maclaurin series, differential equations & 75-minute Paper 3 investigations.',
      ar: 'مسار التحليل والطرق HL المتقدم: البرهان بالاستقراء والتناقض، الأعداد المركبة ودي موافر، المستويات ثلاثية الأبعاد، متسلسلات ماكلورين، المعادلات التفاضلية والورقة 3 (75 دقيقة).'
    },
    eyebrow: {
      en: 'IB DIPLOMA PROGRAMME · AA HL · PAPER 1 (NO-GDC) · PAPER 2 · PAPER 3 (75M)',
      ar: 'دبلوم البكالوريا الدولية · AA HL · الأوراق 1 (بدون حاسبة) و 2 و 3'
    },
    stats: [
      { label: { en: 'Full Suite', ar: 'الأوراق الثلاث' }, value: { en: 'P1 (110m No-GDC) + P2 (110m) + P3 (55m)', ar: 'P1 (بدون حاسبة) + P2 + P3 (75 د)' } },
      { label: { en: 'Extended FRQs', ar: 'الأسئلة الممتدة' }, value: { en: 'Sec B Multi-Part & P3 Proof Labs', ar: 'القسم B ومختبرات الورقة 3' } },
      { label: { en: 'Full Exams', ar: 'الاختبارات' }, value: { en: '20 Printable + Unlimited CBT', ar: '20 اختبارًا للطباعة + محاكي CBT' } }
    ],
    chapterRefs: [
      { track: 'ibhl', id: 'ibhl-overview' },
      { track: 'ibhl', id: 'ibhl-t1' },
      { track: 'ibhl', id: 'ibhl-t2' },
      { track: 'ibhl', id: 'ibhl-t3' },
      { track: 'ibhl', id: 'ibhl-t4' },
      { track: 'ibhl', id: 'ibhl-t5' },
      { track: 'ibhl', id: 'ibhl-aa' },
      { track: 'ibhl', id: 'ibhl-paper3' }
    ],
    cbtButtons: [
      { track: 'ib-aa-hl', idx: 0, en: '💻 CBT AA HL Paper 1 (No-GDC · 120m)', ar: '💻 محاكي AA HL P1' },
      { track: 'ib-aa-hl', idx: 1, en: '💻 CBT AA HL Paper 2 (GDC · 120m)', ar: '💻 محاكي AA HL P2' },
      { track: 'ib-aa-hl', idx: 2, en: '💻 CBT AA HL Paper 3 (75m · 55m)', ar: '💻 محاكي AA HL P3 (75 د)' }
    ],
    examSpecs: [
      { spec: 'IB Math HL (AA) — Paper 1 (Non-Calculator)', bankId: 'ibhl', en: 'Generate AA HL Paper 1 ↻', ar: 'توليد ورقة AA HL P1 ↻' },
      { spec: 'IB Math HL (AA) — Paper 2 (GDC Required)', bankId: 'ibhl', en: 'Generate AA HL Paper 2 ↻', ar: 'توليد ورقة AA HL P2 ↻' },
      { spec: 'IB Math HL (AA) — Paper 3 (GDC Extended Investigation)', bankId: 'ibhl', en: 'Generate AA HL Paper 3 ↻', ar: 'توليد ورقة AA HL P3 ↻' }
    ],
    examSources: [
      { track: 'ibhl', prefix: 'full-exam-ib-aa-hl-paper-1-', limit: 7 },
      { track: 'ibhl', prefix: 'full-exam-ib-aa-hl-paper-2-', limit: 7 },
      { track: 'ibhl', prefix: 'full-exam-ib-aa-hl-paper-3-', limit: 6 }
    ],
    featuredPdf: {
      en: 'Proof by Mathematical Induction & HL Algebra (1.01)',
      ar: 'ورقة عمل الاستقراء الرياضي والجبر المتقدم AA HL (1.01)',
      ws: '/downloads/ibhl/1.01-proof-by-mathematical-induction-worksheet.pdf',
      ak: '/downloads/ibhl/1.01-proof-by-mathematical-induction-answerkey.pdf'
    }
  },
  {
    slug: 'ib-ai-hl',
    code: 'AI HL',
    hostTrackId: 'ibhl',
    cbtTrack: 'ib-ai-hl',
    title: {
      en: 'IB DP Mathematics: Applications and Interpretation HL (Papers 1, 2 & 3)',
      ar: 'البكالوريا الدولية DP: التطبيقات والتفسير HL (AI HL · الأوراق 1 و 2 و 3)'
    },
    subtitle: {
      en: 'Advanced applied GDC & computational modeling track: matrices, eigenvalues & steady-state Markov chains, graph theory (Kruskal, Dijkstra, Chinese Postman), coupled DE phase planes, Poisson inference & Paper 3 investigations.',
      ar: 'مسار التطبيقات والتفسير HL المتقدم: المصفوفات والقيم الذاتية، سلاسل ماركوف، نظرية البيان (ديكسترا وساعي البريد)، مستويات الطور التفاضلية، بواسون واختبارات الفروض والورقة 3.'
    },
    eyebrow: {
      en: 'IB DIPLOMA PROGRAMME · AI HL · GDC REQUIRED PAPER 1 · PAPER 2 · PAPER 3 (75M)',
      ar: 'دبلوم البكالوريا الدولية · AI HL · الأوراق 1 و 2 و 3 بحاسبة GDC'
    },
    stats: [
      { label: { en: 'Full Suite', ar: 'الأوراق الثلاث' }, value: { en: 'P1 (110m) + P2 (110m) + P3 (55m · GDC)', ar: 'P1 + P2 + P3 (75 د بحاسبة GDC)' } },
      { label: { en: 'HL Topics', ar: 'موضوعات HL' }, value: { en: 'Graph Theory, Eigen/Markov & Phase Planes', ar: 'نظرية البيان وماركوف ومستويات الطور' } },
      { label: { en: 'Full Exams', ar: 'الاختبارات' }, value: { en: '20 Printable + Unlimited CBT', ar: '20 اختبارًا للطباعة + محاكي CBT' } }
    ],
    chapterRefs: [
      { track: 'ibhl', id: 'ibhl-aihl' },
      { track: 'ibhl', id: 'ibhl-paper3' },
      { track: 'ibhl', id: 'ibhl-overview' },
      { track: 'ibhl', id: 'ibhl-t1' },
      { track: 'ibhl', id: 'ibhl-t2' },
      { track: 'ibhl', id: 'ibhl-t3' },
      { track: 'ibhl', id: 'ibhl-t4' },
      { track: 'ibhl', id: 'ibhl-t5' }
    ],
    cbtButtons: [
      { track: 'ib-ai-hl', idx: 0, en: '💻 CBT AI HL Paper 1 (GDC · 120m)', ar: '💻 محاكي AI HL P1' },
      { track: 'ib-ai-hl', idx: 1, en: '💻 CBT AI HL Paper 2 (GDC · 120m)', ar: '💻 محاكي AI HL P2' },
      { track: 'ib-ai-hl', idx: 2, en: '💻 CBT AI HL Paper 3 (75m · 55m)', ar: '💻 محاكي AI HL P3 (75 د)' }
    ],
    examSpecs: [
      { spec: 'IB Math HL (AI) — Paper 1 (GDC Short-Response)', bankId: 'ibhl', en: 'Generate AI HL Paper 1 ↻', ar: 'توليد ورقة AI HL P1 ↻' },
      { spec: 'IB Math HL (AI) — Paper 2 (GDC Extended-Response)', bankId: 'ibhl', en: 'Generate AI HL Paper 2 ↻', ar: 'توليد ورقة AI HL P2 ↻' },
      { spec: 'IB Math HL (AI) — Paper 3 (GDC Extended Investigation)', bankId: 'ibhl', en: 'Generate AI HL Paper 3 ↻', ar: 'توليد ورقة AI HL P3 ↻' }
    ],
    examSources: [
      { track: 'ibhl', prefix: 'full-exam-ib-ai-hl-paper-1-', limit: 7 },
      { track: 'ibhl', prefix: 'full-exam-ib-ai-hl-paper-2-', limit: 7 },
      { track: 'ibhl', prefix: 'full-exam-ib-ai-hl-paper-3-', limit: 6 }
    ],
    featuredPdf: {
      en: 'Graph Theory, Networks & Optimization AI HL Worksheet (6.02)',
      ar: 'ورقة عمل نظرية البيان والشبكات AI HL (6.02)',
      ws: '/downloads/ibhl/6.02-graph-theory-networks-ai-hl-worksheet.pdf',
      ak: '/downloads/ibhl/6.02-graph-theory-networks-ai-hl-answerkey.pdf'
    }
  },
  {
    slug: 'ib-hl-p3',
    code: 'HL P3',
    hostTrackId: 'ibhl',
    cbtTrack: 'ib-hl-p3',
    title: {
      en: 'IB DP HL Paper 3 Extended Investigations (AA HL & AI HL)',
      ar: 'الورقة الثالثة المتقدمة في البكالوريا الدولية (HL Paper 3 · AA و AI)'
    },
    subtitle: {
      en: 'Dedicated 75-minute · 55-mark Paper 3 training suite: two extended unfamiliar scaffolded investigations per sitting — Maclaurin/De Moivre/induction proofs (AA HL) and Markov/Leslie/phase portraits/inference (AI HL).',
      ar: 'مختبر متخصص للورقة الثالثة HL (75 دقيقة · 55 درجة): استقصاءان مترابطان طويلان في البراهين والتعميمات غير المألوفة لطلاب AA HL، وفي المصفوفات ومستويات الطور والإحصاء لطلاب AI HL.'
    },
    eyebrow: {
      en: 'IB DP HIGHER LEVEL · PAPER 3 INVESTIGATION LAB · 75 MIN · 55 MARKS · GDC REQUIRED',
      ar: 'المستوى المتقدم IB HL · مختبر الورقة الثالثة · 75 دقيقة · 55 درجة'
    },
    stats: [
      { label: { en: 'Timing & Marks', ar: 'الزمن والدرجة' }, value: { en: '75 Minutes · 55 Marks (2 Compulsory Qs)', ar: '75 دقيقة · 55 درجة (سؤالان إلزاميان)' } },
      { label: { en: 'Coverage', ar: 'التغطية' }, value: { en: 'AA HL Proofs & AI HL Applied Systems', ar: 'براهين AA HL ونمذجة AI HL' } },
      { label: { en: 'Full Exams', ar: 'الاختبارات' }, value: { en: '20 Printable P3s + Dedicated PDF & CBT', ar: '20 اختبار Paper 3 + PDF + محاكي CBT' } }
    ],
    chapterRefs: [
      { track: 'ibhl', id: 'ibhl-paper3' },
      { track: 'ibhl', id: 'ibhl-aa' },
      { track: 'ibhl', id: 'ibhl-aihl' },
      { track: 'ibhl', id: 'ibhl-t5' },
      { track: 'ibhl', id: 'ibhl-t1' }
    ],
    cbtButtons: [
      { track: 'ib-hl-p3', idx: 0, en: '💻 CBT AA HL Paper 3 (75m · 55m)', ar: '💻 محاكي AA HL Paper 3' },
      { track: 'ib-hl-p3', idx: 1, en: '💻 CBT AI HL Paper 3 (75m · 55m)', ar: '💻 محاكي AI HL Paper 3' }
    ],
    examSpecs: [
      { spec: 'IB Math HL (AA) — Paper 3 (GDC Extended Investigation)', bankId: 'ibhl', en: 'Generate AA HL Paper 3 ↻', ar: 'توليد ورقة AA HL P3 ↻' },
      { spec: 'IB Math HL (AI) — Paper 3 (GDC Extended Investigation)', bankId: 'ibhl', en: 'Generate AI HL Paper 3 ↻', ar: 'توليد ورقة AI HL P3 ↻' }
    ],
    examSources: [
      { track: 'ibhl', prefix: 'full-exam-ib-aa-hl-paper-3-', limit: 10 },
      { track: 'ibhl', prefix: 'full-exam-ib-ai-hl-paper-3-', limit: 10 }
    ],
    featuredPdf: {
      en: 'IB HL Paper 3 Extended Investigations Suite (7.01)',
      ar: 'ورقة عمل الورقة الثالثة HL المتقدمة (7.01)',
      ws: '/downloads/ibhl/7.01-hl-paper-3-extended-investigations-worksheet.pdf',
      ak: '/downloads/ibhl/7.01-hl-paper-3-extended-investigations-answerkey.pdf'
    }
  }
];

function loadManifest(trackId) {
  const mfPath = path.join(ROOT, 'public', 'downloads', trackId, 'manifest.json');
  if (!fs.existsSync(mfPath)) return [];
  try {
    return JSON.parse(fs.readFileSync(mfPath, 'utf8'));
  } catch (e) {
    return [];
  }
}

module.exports = function () {
  const migrated = require('./migratedContent')();
  const manifests = {
    ibsl: loadManifest('ibsl'),
    ibhl: loadManifest('ibhl')
  };
  const pages = [];

  for (const def of SUBTRACK_DEFS) {
    const hostTrack = migrated[def.hostTrackId];
    if (!hostTrack) continue;

    const chMaps = {
      ibsl: new Map(migrated.ibsl.chapters.map((c) => [c.id, c])),
      ibhl: new Map(migrated.ibhl.chapters.map((c) => [c.id, c]))
    };

    const chapters = def.chapterRefs
      .map((ref) => {
        const ch = chMaps[ref.track] && chMaps[ref.track].get(ref.id);
        return ch ? Object.assign({}, ch, { hostTrackId: ref.track }) : null;
      })
      .filter(Boolean);

    const utils = parseTrackUtilityIds(def.hostTrackId);

    const exams = [];
    for (const src of def.examSources) {
      const mf = manifests[src.track] || [];
      const matched = mf
        .filter((item) => item && item.isFullExam && String(item.worksheet || '').startsWith(src.prefix))
        .slice(0, src.limit || 10)
        .map((item) => ({
          track: src.track,
          num: item.num,
          title: item.title,
          unitTitle: item.unitTitle || '',
          worksheet: item.worksheet,
          examHref: `/downloads/${src.track}/${item.worksheet}`,
          keyHref: `/downloads/${src.track}/${item.answerkey}`
        }));
      exams.push(...matched);
    }

    for (const loc of ['en', 'ar']) {
      const isAr = loc === 'ar';
      const titleStr = stripHtmlAndMath(def.title[loc] || def.title.en);
      const subStr = stripHtmlAndMath(def.subtitle[loc] || def.subtitle.en);
      pages.push({
        slug: def.slug,
        code: def.code,
        hostTrackId: def.hostTrackId,
        cbtTrack: def.cbtTrack,
        pageLocale: loc,
        isRtl: isAr,
        permalink: isAr ? `/ar/${def.slug}/index.html` : `/${def.slug}/index.html`,
        canonicalPath: isAr ? `/ar/${def.slug}/` : `/${def.slug}/`,
        enAltPath: `/${def.slug}/`,
        arAltPath: `/ar/${def.slug}/`,
        title: `${titleStr} · ClipSAT`,
        description: subStr,
        courseTitle: titleStr,
        eyebrow: def.eyebrow,
        h1: def.title,
        subtitle: def.subtitle,
        stats: def.stats,
        chapters,
        allHostChapters: chapters,
        meta: hostTrack.meta.meta,
        cbtButtons: def.cbtButtons,
        examSpecs: def.examSpecs,
        featuredPdf: def.featuredPdf,
        printableExams: exams.slice(0, 20),
        practiceSetId: utils.practiceSetId,
        practiceSetIcon: (hostTrack.practiceSet && hostTrack.practiceSet.icon) || '§',
        testGeneratorId: utils.testGeneratorId,
        downloadsId: utils.downloadsId,
        railNoTrackId: utils.railNoTrackId
      });
    }
  }

  return pages;
};
