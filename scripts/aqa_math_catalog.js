'use strict';

/**
 * scripts/aqa_math_catalog.js
 * Single source of truth for ClipSAT's 3 AQA & OxfordAQA Mathematics tracks:
 *   - aqao   (UK AQA GCSE 8300 · OxfordAQA IGCSE 9260 & revised 9233)
 *   - aqaas  (UK GCE AQA AS 7356 · OxfordAQA Int'l AS 9660 & revised 9760)
 *   - aqaa2  (UK GCE AQA A-level 7357 · OxfordAQA Int'l A2 9660 & revised 9760)
 */

const bi = (en, ar) => ({ en, ar });

const CATALOG = {
  aqao: {
    id: 'aqao',
    code: '8300 · 9260 · 9233',
    prefix: 'AQA_GCSE_Math',
    level: 'Standard',
    color: '#1d4ed8',
    icon: '📐',
    examBoard: 'AQA & OxfordAQA International Examinations',
    tagClass: 'ig-tag',
    badgeClass: 'ig-wt',
    trackBadge: 'AQA O / GCSE',
    titleEn: 'GCE AQA O-Level / GCSE Math (8300 · 9260 · 9233)',
    titleAr: 'رياضيات AQA وأوكسفورد AQA للمستوى العادي GCSE / IGCSE (8300 · 9260 · 9233)',
    subEn: 'Complete UK AQA GCSE Mathematics (8300 Foundation & Higher, Papers 1–3) plus OxfordAQA International GCSE (current 9260 Core/Extension & revised 9233 modular-separated Papers 1–2): 8 chapters, 9 interactive labs, 80 IX activities, 45 flashcards, and 1,440 verified questions.',
    subAr: 'المنهج الشامل لرياضيات AQA البريطانية GCSE (8300 التأسيسي والمتقدم، الأوراق 1–3) وأوكسفورد AQA الدولية IGCSE (9260 الحالي و9233 المعدّل): 8 فصول متكاملة، 9 مختبرات تفاعلية، 80 نشاطاً، 45 بطاقة، وبنك من 1,440 سؤالاً محققاً.',
    eyebrowEn: 'AQA GCSE 8300 · OXFORDAQA IGCSE 9260 & REVISED 9233',
    eyebrowAr: 'AQA البريطانية 8300 · أوكسفورد AQA الدولية 9260 و9233 المعدّل',
    scopeEn: '<strong>Both UK AQA &amp; OxfordAQA International Syllabuses Covered:</strong> UK GCSE 8300 (Foundation 1F–3F &amp; Higher 1H–3H; 3 × 90 min, 80m, P1 Non-Calc), OxfordAQA IGCSE 9260 (withdrawing after Oct/Nov 2028; Core 1C/2C 90m/80m &amp; Extension 1E/2E 120m/100m, Calc), and Revised OxfordAQA 9233 (first teaching 2027, first exams May/June 2029; Core &amp; Extension P1/P2, 90m/80m each, separated content, single-paper resit).',
    scopeAr: '<strong>تغطية كاملة لمناهج AQA البريطانية وأوكسفورد AQA الدولية:</strong> اختبار 8300 البريطاني (تأسيسي ومتقدم؛ 3 أوراق × 90 د × 80 درجة، الورقة 1 بدون آلة حاسبة)، و9260 الدولي (حتى دورة أكتوبر/نوفمبر 2028؛ أساسي 90 د وممتد 120 د بالحاسبة)، و9233 المعدّل (التدريس 2027 والامتحان 2029؛ ورقتان × 90 د × 80 درجة بمحتوى مفصول وإعادة ورقة واحدة).',
    tags: ['AQA 8300', 'OxfordAQA 9260', 'OxfordAQA 9233', 'GCSE Higher', 'GCSE Foundation', 'IGCSE Extension', 'Non-Calculator'],
    stats: [
      { label: bi('Specifications', 'المواصفات الرسمية'), value: bi('UK 8300 · 9260 · Revised 9233', '8300 البريطانية · 9260 · 9233') },
      { label: bi('Chapters & Labs', 'الفصول والمختبرات'), value: bi('8 Chapters · 9 Canvas Labs', '8 فصول · 9 مختبرات تفاعلية') },
      { label: bi('Verified Bank', 'بنك الأسئلة المحقق'), value: bi('1,440 Items (96 M1/A1 FRQs)', '1,440 سؤالاً (96 مسألة مهيكلة)') },
      { label: bi('Practice & Exports', 'التدريبات والكتب'), value: bi('32 PDFs · 2 Books · 20 Exams', '32 ملف PDF · كتابان · 20 اختباراً') }
    ],
    officialLinks: [
      {
        label: bi('AQA UK GCSE Mathematics (8300) Specification', 'مواصفة AQA البريطانية GCSE الرياضيات (8300)'),
        url: 'https://www.aqa.org.uk/subjects/mathematics/gcse/mathematics-8300',
        note: bi('Foundation (1F–3F) & Higher (1H–3H) · 3 × 1h 30m × 80 marks (P1 Non-Calc, P2/P3 Calc)', 'المستوى التأسيسي والمتقدم · 3 أوراق × 90 دقيقة × 80 درجة (الورقة 1 بدون آلة حاسبة)')
      },
      {
        label: bi('OxfordAQA International GCSE Mathematics (9260) Specification', 'مواصفة أوكسفورد AQA الدولية IGCSE (9260)'),
        url: 'https://www.oxfordaqa.com/qualifications/international-gcse-mathematics/',
        note: bi('Current linear spec (withdrawing after Oct/Nov 2028) · Core 1C/2C (80m) & Extension 1E/2E (100m)', 'المواصفة الحالية (حتى أكتوبر/نوفمبر 2028) · أساسي 80 درجة وممتد 100 درجة بالحاسبة')
      },
      {
        label: bi('Revised OxfordAQA International GCSE Mathematics (9233)', 'مواصفة أوكسفورد AQA المعدّلة IGCSE (9233)'),
        url: 'https://www.oxfordaqa.com/qualifications/international-gcse-mathematics-9233/',
        note: bi('First teaching 2027 · First exams May/June 2029 · 2 × 90 min × 80m, separated papers & single-paper resit', 'أول تدريس 2027 · أول امتحان مايو/يونيو 2029 · ورقتان × 90 دقيقة × 80 درجة وإعادة ورقة واحدة')
      }
    ],
    testGen: {
      hasFullExam: true,
      examTitle: 'AQA GCSE 8300 — Paper 1H (Higher Non-Calc)',
      sections: [
        'UK AQA 8300 Paper 1H Non-Calculator (1h 30m · 80 marks)',
        'UK AQA 8300 Papers 2H & 3H Calculator (2 × 1h 30m · 80 marks)',
        'OxfordAQA 9260 Extension 1E/2E (2 × 2h · 100 marks · Calc)',
        'Revised OxfordAQA 9233 Extension P1/P2 (2 × 1h 30m · 80 marks)'
      ],
      introEn: 'Launch timed simulations for every UK AQA GCSE 8300 (Foundation & Higher) and OxfordAQA International GCSE (9260 & revised 9233) paper with M1/A1/B1 mark schemes.',
      introAr: 'ابدأ محاكاة موقّتة لجميع أوراق AQA البريطانية 8300 (التأسيسي والمتقدم) وأوكسفورد AQA الدولية (9260 و9233 المعدّل) مع خطط التصحيح M1/A1/B1.',
      descEn: 'Select any official UK AQA 8300 or OxfordAQA 9260/9233 paper below — Paper 1 (8300) strictly enforces Non-Calculator mode while all other papers permit calculators.',
      descAr: 'اختر أي ورقة رسمية من 8300 البريطانية أو 9260/9233 الدولية — الورقة 1 من 8300 تفرض وضع بدون آلة حاسبة بدقة.',
      btnEn: 'Generate Full AQA 8300 Paper 1H ↻',
      btnAr: 'توليد ورقة AQA 8300 الأولى المتقدمة ↻',
      mins: 90,
      exams: [
        { examTitle: 'AQA GCSE 8300 — Paper 1F (Foundation Non-Calc)', examButtonLabel: bi('8300 Paper 1F (Found. No-Calc · 90m) ↻', '8300 الورقة 1F (تأسيسي بدون حاسبة) ↻') },
        { examTitle: 'AQA GCSE 8300 — Paper 2F/3F (Foundation Calc)', examButtonLabel: bi('8300 Paper 2F/3F (Found. Calc · 90m) ↻', '8300 الورقة 2F/3F (تأسيسي بالحاسبة) ↻') },
        { examTitle: 'AQA GCSE 8300 — Paper 1H (Higher Non-Calc)', examButtonLabel: bi('8300 Paper 1H (Higher No-Calc · 90m) ↻', '8300 الورقة 1H (متقدم بدون حاسبة) ↻') },
        { examTitle: 'AQA GCSE 8300 — Paper 2H (Higher Calc)', examButtonLabel: bi('8300 Paper 2H (Higher Calc · 90m) ↻', '8300 الورقة 2H (متقدم بالحاسبة) ↻') },
        { examTitle: 'AQA GCSE 8300 — Paper 3H (Higher Calc)', examButtonLabel: bi('8300 Paper 3H (Higher Calc · 90m) ↻', '8300 الورقة 3H (متقدم بالحاسبة) ↻') },
        { examTitle: 'OxfordAQA 9260 — Core Paper 1C/2C (Calc)', examButtonLabel: bi('9260 Core 1C/2C (90m · 80m) ↻', '9260 الأساسي 1C/2C (90 د · 80 درجة) ↻') },
        { examTitle: 'OxfordAQA 9260 — Extension Paper 1E (Calc)', examButtonLabel: bi('9260 Extension 1E (120m · 100m) ↻', '9260 الممتد 1E (120 د · 100 درجة) ↻') },
        { examTitle: 'OxfordAQA 9260 — Extension Paper 2E (Calc)', examButtonLabel: bi('9260 Extension 2E (120m · 100m) ↻', '9260 الممتد 2E (120 د · 100 درجة) ↻') },
        { examTitle: 'OxfordAQA 9233 (2029) — Core P1/P2 (Calc)', examButtonLabel: bi('9233 Core P1/P2 (90m · 80m) ↻', '9233 المعدّل الأساسي P1/P2 ↻') },
        { examTitle: 'OxfordAQA 9233 (2029) — Extension P1 (Calc)', examButtonLabel: bi('9233 Extension P1 (90m · 80m) ↻', '9233 المعدّل الممتد P1 ↻') },
        { examTitle: 'OxfordAQA 9233 (2029) — Extension P2 (Calc)', examButtonLabel: bi('9233 Extension P2 (90m · 80m) ↻', '9233 المعدّل الممتد P2 ↻') }
      ]
    },
    syllabusRows: [
      ['1. Number, Surds & Bounds', 'Indices, standard form, recurring decimals, surds, error intervals & bounds', '8300 · 9260 · 9233', 13],
      ['2. Algebra, Quadratics & Proof', 'Algebraic fractions, completing the square, simultaneous systems & proof', '8300 · 9260 · 9233', 15],
      ['3. Ratio, Proportion & Rates', 'Direct/inverse proportion, compound growth, density, speed & best buys', '8300 · 9260 · 9233', 12],
      ['4. Functions, Sequences & Graphs', 'Composite/inverse functions, quadratic sequences, kinematic & parent graphs', '8300 · 9260 · 9233', 13],
      ['5. Geometry, Circles & Mensuration', 'Circle theorems, similarity (k, k², k³), sectors, frustums & loci', '8300 · 9260 · 9233', 13],
      ['6. Trigonometry, Bearings & Vectors', 'Sine/cosine rules, 3D trigonometry, bearings & vector collinearity proofs', '8300 · 9260 · 9233', 12],
      ['7. Matrices & Introductory Calculus', '2×2 transformations & determinants (9260/9233 Ext), differentiation & stationary pts', '9260/9233 Ext · 8300*', 10],
      ['8. Probability & Statistical Diagrams', 'Histograms, frequency density, cumulative frequency, box plots & trees', '8300 · 9260 · 9233', 12]
    ],
    bookMeta: {
      prepTitleEn: 'GCE AQA O-Level / GCSE Math (8300 · 9260 · 9233) — Preparation Book (200 Qs)',
      prepTitleAr: 'رياضيات AQA وأوكسفورد AQA GCSE/IGCSE — كتاب التأسيس الشامل (200 سؤال)',
      prepDescEn: '8 full chapters covering UK 8300 (Non-Calc & Calc) plus OxfordAQA 9260 & revised 9233 (with Matrices & Intro Calculus) and 200 unique MCQs.',
      prepDescAr: '8 فصول شاملة لمنهج 8300 البريطاني وأوكسفورد 9260 و9233 المعدّل (المصفوفات والتفاضل التمهيدي) مع 200 سؤال فريد.',
      examsTitleEn: 'GCE AQA O-Level / GCSE Math — 20 Timed Practice Exams (800 Qs)',
      examsTitleAr: 'رياضيات AQA وأوكسفورد AQA GCSE/IGCSE — 20 اختباراً موقّتاً (800 سؤال)',
      examsDescEn: '10 UK AQA 8300 Paper 1H/2H/3H simulations + 10 OxfordAQA 9260/9233 Extension papers (40 disjoint MCQs each) with full keys.',
      examsDescAr: '10 نماذج لـ AQA 8300 البريطانية و10 نماذج لأوكسفورد 9260/9233 الممتدة (40 سؤالاً فريداً لكل نموذج) مع الحلول.',
      durationMin: 90,
      badgePrepEn: 'Book 1 · 8300 / 9260 / 9233 Prep',
      badgePrepAr: 'الكتاب 1 · تأسيس 8300 و9260 و9233',
      badgeExamsEn: 'Book 2 · 20 Timed Exams',
      badgeExamsAr: 'الكتاب 2 · 20 اختباراً موقّتاً'
    },
    chapters: [
      {
        id: 'aqao-u1', domain: 'Number & Bounds',
        titleEn: 'Number, Surds & Bounds', titleAr: 'الأعداد والجذور الصماء وحدود التقريب',
        shortEn: 'Number & Bounds', shortAr: 'الأعداد والحدود',
        explorer: {
          mode: 'bounds_calc', titleEn: 'Error Intervals & Quotient Bounds Lab', titleAr: 'مختبر فترات الخطأ وحدود القسمة',
          s0LabelEn: 'Rounded Length x (cm)', s0LabelAr: 'الطول المقرب x (سم)', s0Min: 4, s0Max: 20, s0Val: 12, s0Step: 1,
          s1LabelEn: 'Rounding Unit d (cm)', s1LabelAr: 'وحدة التقريب d (سم)', s1Min: 0.1, s1Max: 2, s1Val: 0.5, s1Step: 0.1,
          r0En: 'Error Interval', r0Ar: 'فترة الخطأ', r1En: 'Area UB / LB', r1Ar: 'الحد الأعلى والأدنى', r2En: 'Max % Error', r2Ar: 'أقصى خطأ نسبي',
          promptEn: 'Adjust the length and rounding unit so the maximum percentage error drops below 3%.',
          promptAr: 'اضبط الطول ووحدة التقريب ليقل أقصى خطأ نسبي عن 3%.'
        },
        cards: [
          ['Fractional & Negative Indices', 'الأسس الكسرية والسالبة', '\\(a^{-m/n} = \\frac{1}{(\\sqrt[n]{a})^m}\\) for \\(a > 0\\).', '\\(a^{-m/n} = \\frac{1}{(\\sqrt[n]{a})^m}\\) حيث \\(a > 0\\).'],
          ['Rationalising Binomial Surds', 'إنطاق المقام ذي الحدين', 'Multiply \\(\\frac{k}{a \\pm \\sqrt{b}}\\) by conjugate \\(\\frac{a \\mp \\sqrt{b}}{a \\mp \\sqrt{b}}\\).', 'اضرب \\(\\frac{k}{a \\pm \\sqrt{b}}\\) في المرافق \\(\\frac{a \\mp \\sqrt{b}}{a \\mp \\sqrt{b}}\\).'],
          ['Quotient Bounds Rule', 'قاعدة حدود القسمة', '\\((x/y)_{\\max} = x_{\\mathrm{UB}} / y_{\\mathrm{LB}}\\) and \\((x/y)_{\\min} = x_{\\mathrm{LB}} / y_{\\mathrm{UB}}\\) for positive quantities.', '\\((x/y)_{\\max} = x_{\\mathrm{UB}} / y_{\\mathrm{LB}}\\) و \\((x/y)_{\\min} = x_{\\mathrm{LB}} / y_{\\mathrm{UB}}\\) للكميات الموجبة.'],
          ['Recurring Decimals', 'الكسور العشرية الدورية', 'Let \\(x = 0.\\dot{a}\\dot{b}\\), then \\(100x - x = ab\\), giving \\(x = \\frac{ab}{99}\\).', 'ضع \\(x = 0.\\dot{a}\\dot{b}\\) فيكون \\(100x - x = ab\\) أي \\(x = \\frac{ab}{99}\\).']
        ],
        defEn: '<p>A measurement \\(x\\) rounded to the nearest unit \\(d\\) satisfies the half-open error interval \\[ x - \\frac{d}{2} \\le x_{\\text{exact}} < x + \\frac{d}{2}. \\] Surds are irrational roots left in exact form; simplifying extracts the largest square factor, and rationalising removes surds from denominators.</p>',
        defAr: '<p>أي قياس \\(x\\) مقرب لأقرب وحدة \\(d\\) يقع في فترة الخطأ نصف المفتوحة \\[ x - \\frac{d}{2} \\le x_{\\text{exact}} < x + \\frac{d}{2}. \\] وتُترك الجذور الصماء في صورتها الدقيقة دون تقريب، كما نستخدم المرافق لإنطاق المقامات.</p>',
        thmEn: '<p><strong>Exact Bounds Arithmetic (8300 Higher · 9260/9233 Extension):</strong> To maximize \\(x - y\\) or \\(x/y\\) (with \\(x,y>0\\)), pair the upper bound of the numerator or first term with the lower bound of the denominator or subtracted term. To show a suitable degree of accuracy, round both UB and LB identically.</p>',
        thmAr: '<p><strong>حساب الحدود الدقيقة:</strong> لتعظيم \\(x - y\\) أو \\(x/y\\) (لكميات موجبة)، نجمع الحد الأعلى للأول أو البسط مع الحد الأدنى للمطروح أو المقام. ولتحديد الدرجة المناسبة للدقة نقرّب الحدين الأعلى والأدنى للعدد نفسه.</p>',
        tipEn: 'On AQA 8300 Paper 1H (Non-Calculator), rewrite bases as powers of 2, 3, or 5 first before applying index laws.',
        tipAr: 'في الورقة 1H من 8300 (بدون حاسبة)، حوّل الأساسات إلى قوى للعدد 2 أو 3 أو 5 قبل تطبيق قوانين الأسس.',
        trapEn: 'Never round intermediate upper/lower bounds prematurely; carry full decimals until the final comparison line. Also use strict inequality \\(<\\) at the upper endpoint of an error interval.',
        trapAr: 'لا تقرّب الحدود العليا أو الدنيا في الخطوات الوسيطة، واستخدم علامة التباين التام \\(<\\) عند الحد الأعلى في فترة الخطأ.'
      },
      {
        id: 'aqao-u2', domain: 'Algebra & Proof',
        titleEn: 'Algebra, Quadratics & Proof', titleAr: 'الجبر والمعادلات التربيعية والبرهان',
        shortEn: 'Algebra & Proof', shortAr: 'الجبر والبرهان',
        explorer: {
          mode: 'quad_disc', titleEn: 'Completing the Square & Quadratic Regions Lab', titleAr: 'مختبر إكمال المربع ومتباينات الدرجة الثانية',
          s0LabelEn: 'Linear Coeff b', s0LabelAr: 'المعامل الخطي b', s0Min: -6, s0Max: 6, s0Val: -4, s0Step: 1,
          s1LabelEn: 'Constant Term c', s1LabelAr: 'الحد الثابت c', s1Min: -5, s1Max: 9, s1Val: 3, s1Step: 1,
          r0En: 'Vertex (p, q)', r0Ar: 'الرأس (p, q)', r1En: 'Discriminant', r1Ar: 'المميز Δ', r2En: 'Root Nature', r2Ar: 'طبيعة الجذور',
          promptEn: 'Adjust b and c until the quadratic touches the x-axis at exactly one repeated root (Δ = 0).',
          promptAr: 'اضبط المعاملين b و c بحيث يمس المنحنى محور السينات في جذر مكرر واحد (Δ = 0).'
        },
        cards: [
          ['Completing the Square', 'إكمال المربع', '\\(x^2 + bx + c = \\left(x + \\frac{b}{2}\\right)^2 - \\frac{b^2}{4} + c\\), vertex \\((-b/2,\\, c - b^2/4)\\).', '\\(x^2 + bx + c = \\left(x + \\frac{b}{2}\\right)^2 - \\frac{b^2}{4} + c\\) برأس \\((-b/2,\\, c - b^2/4)\\).'],
          ['Quadratic Inequalities', 'المتباينات التربيعية', 'For \\(a>0\\): \\(ax^2+bx+c<0\\) holds between roots; \\(>0\\) holds outside roots.', 'عندما \\(a>0\\): الحل لـ \\(<0\\) بين الجذرين، ولـ \\(>0\\) خارج الجذرين.'],
          ['Algebraic Proof Forms', 'صيغ البرهان الجبري', 'Even: \\(2n\\); Odd: \\(2n+1\\); Consecutive integers: \\(n, n+1, n+2\\); Multiple of \\(k\\): \\(k(\\text{integer})\\).', 'الزوجي \\(2n\\)، والفردي \\(2n+1\\)، والمتتالية \\(n, n+1, n+2\\)، ومضاعف \\(k\\) بصيغة \\(k\\) في عدد صحيح.'],
          ['Algebraic Fractions', 'الكسور الجبرية', 'Factorise numerator and denominator completely before cancelling common linear or quadratic factors.', 'حلّل البسط والمقام بالكامل إلى عوامل أولية قبل اختصار أي عامل مشترك.']
        ],
        defEn: '<p>A quadratic expression \\(ax^2 + bx + c\\) (with \\(a \\neq 0\\)) factors, completes the square to \\(a(x-h)^2+k\\), or solves via \\(x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}\\). Algebraic proof establishes a claim for <em>all</em> integers \\(n\\) by factoring out the required divisor.</p>',
        defAr: '<p>تُعالج العبارة التربيعية \\(ax^2 + bx + c\\) (حيث \\(a \\neq 0\\)) بالتحليل أو إكمال المربع \\(a(x-h)^2+k\\) أو القانون العام. أما البرهان الجبري فيثبت العبارة لكل عدد صحيح \\(n\\) بإخراج العامل المشترك المطلوب.</p>',
        thmEn: '<p><strong>Linear-Quadratic Simultaneous Systems:</strong> Substitute the linear equation \\(y = mx + d\\) into the circle or parabola equation, simplify to a single quadratic, solve for both \\(x\\) values, and substitute back into the <em>linear</em> equation to generate paired \\((x, y)\\) solutions.</p>',
        thmAr: '<p><strong>حل النظام الخطي-التربيعي:</strong> عوّض المعادلة الخطية \\(y = mx + d\\) داخل معادلة الدائرة أو القطع المكافئ، وبسّطها إلى معادلة تربيعية في متغير واحد، ثم أعد التعويض في المعادلة الخطية لإيجاد الأزواج المرتبة.</p>',
        tipEn: 'In algebraic proof questions, always end with a clear concluding factor statement such as \\(4(n^2+n+1)\\), which is a multiple of 4 since \\(n^2+n+1\\) is an integer.',
        tipAr: 'في مسائل البرهان الجبري اختم دائماً بإخراج العامل المشترك وتوضيح أن ما داخل القوس عدد صحيح.',
        trapEn: 'Never cancel terms separated by plus or minus signs in algebraic fractions (e.g., \\(\\frac{x^2+3}{x} \\neq x+3\\)). In proofs, showing three numerical examples earns zero credit.',
        trapAr: 'لا تختصر حدوداً مفصولة بجمع أو طرح في الكسور الجبرية، ولا تكتفِ بأمثلة عددية في مسائل البرهان الجبري.'
      },
      {
        id: 'aqao-u3', domain: 'Ratio & Proportion',
        titleEn: 'Ratio, Proportion & Rates', titleAr: 'النسبة والتناسب ومعدلات التغير',
        shortEn: 'Ratio & Rates', shortAr: 'النسبة والمعدلات',
        explorer: {
          mode: 'compound_growth', titleEn: 'Compound Growth, Decay & Proportion Lab', titleAr: 'مختبر النمو المركب والتناقص والنسبة',
          s0LabelEn: 'Annual Rate r (%)', s0LabelAr: 'المعدل السنوي r (%)', s0Min: 2, s0Max: 20, s0Val: 8, s0Step: 1,
          s1LabelEn: 'Time t (years)', s1LabelAr: 'الزمن t (سنوات)', s1Min: 1, s1Max: 12, s1Val: 6, s1Step: 1,
          r0En: 'Multiplier', r0Ar: 'معامل الضرب', r1En: 'Compound A', r1Ar: 'القيمة المركبة A', r2En: 'Simple A', r2Ar: 'القيمة البسيطة',
          promptEn: 'Adjust r and t until compound interest turns £1,000 into at least £2,000.',
          promptAr: 'اضبط المعدل r والزمن t حتى يتجاوز المبلغ المركب 2,000 جنيه انطلاقاً من 1,000 جنيه.'
        },
        cards: [
          ['Reverse Percentage', 'النسبة المئوية العكسية', 'Original \\(= \\frac{\\text{New Value}}{1 \\pm r/100}\\); never subtract \\(r\\%\\) from the new total.', 'الأصل \\(= \\frac{\\text{القيمة الجديدة}}{1 \\pm r/100}\\)؛ لا تطرح النسبة من القيمة بعد التغير.'],
          ['Direct & Inverse Proportion', 'التناسب الطردي والعكسي', 'Direct: \\(y = kx^n\\); Inverse: \\(y = \\frac{k}{x^n}\\). Find \\(k\\) from the given pair first.', 'الطردي \\(y = kx^n\\) والعكسي \\(y = \\frac{k}{x^n}\\). أوجد الثابت \\(k\\) أولاً.'],
          ['Compound Measures', 'القياسات المركبة', 'Speed \\(= d/t\\), Density \\(= m/V\\), Pressure \\(= F/A\\). Match units before dividing.', 'السرعة \\(= d/t\\)، الكثافة \\(= m/V\\)، الضغط \\(= F/A\\). وحّد الوحدات قبل الحساب.'],
          ['Ratio Algebra', 'جبر النسب', 'If \\(a:b = m:n\\) and \\(b:c = p:q\\), scale \\(b\\) to \\(\\mathrm{lcm}(n,p)\\) to merge into \\(a:b:c\\).', 'لدمج \\(a:b\\) و \\(b:c\\)، وحّد قيمة \\(b\\) باستخدام المضاعف المشترك الأصغر.']
        ],
        defEn: '<p>Two quantities \\(x\\) and \\(y\\) are directly proportional (\\(y \\propto x^n\\)) when their ratio \\(y/x^n = k\\) stays constant, and inversely proportional (\\(y \\propto 1/x^n\\)) when their product \\(yx^n = k\\) stays constant. Repeated percentage changes multiply by \\(M^t = (1 \\pm r/100)^t\\).</p>',
        defAr: '<p>تكون الكميتان متناسبتين طردياً (\\(y \\propto x^n\\)) إذا كان \\(y/x^n = k\\) ثابتاً، وعكسياً (\\(y \\propto 1/x^n\\)) إذا كان \\(yx^n = k\\) ثابتاً. كما تُحسب التغيرات المئوية المتكررة بالضرب في \\((1 \\pm r/100)^t\\).</p>',
        thmEn: '<p><strong>Average Speed &amp; Combined Work:</strong> Overall average speed equals <em>total distance divided by total time</em>, not the arithmetic mean of speeds. For equal-distance outbound/return journeys at \\(v_1\\) and \\(v_2\\), average speed is the harmonic mean \\(\\frac{2v_1v_2}{v_1+v_2}\\).</p>',
        thmAr: '<p><strong>متوسط السرعة:</strong> يساوي دائماً المسافة الكلية مقسومة على الزمن الكلي، وليس المتوسط الحسابي للسرعتين. وعند تساوي المسافة ذهاباً وإياباً تكون السرعة المتوسطة هي الوسط التوافقي \\(\\frac{2v_1v_2}{v_1+v_2}\\).</p>',
        tipEn: 'When converting compound units (such as \\(\\text{km/h}\\) to \\(\\text{m/s}\\) or \\(\\text{m}^3\\) to \\(\\text{cm}^3\\)), convert numerator and denominator units separately with \\(1\\text{ m}^3 = 100^3\\text{ cm}^3\\).',
        tipAr: 'عند تحويل الوحدات المركبة حوّل وحدة البسط والمقام كلّاً على حدة مع تذكّر أن \\(1\\text{ m}^3 = 100^3\\text{ cm}^3\\).',
        trapEn: 'A 20% increase followed by a 20% decrease multiplies by \\(1.2 \\times 0.8 = 0.96\\) (a net 4% decrease), not returning to 100%.',
        trapAr: 'زيادة بنسبة 20% يتبعها خصم 20% تعطي معامل \\(1.2 \\times 0.8 = 0.96\\) أي نقصاناً صافياً قدره 4%.'
      },
      {
        id: 'aqao-u4', domain: 'Functions & Graphs',
        titleEn: 'Functions, Sequences & Graphs', titleAr: 'الدوال والمتتاليات والتمثيلات البيانية',
        shortEn: 'Functions & Graphs', shortAr: 'الدوال والرسوم',
        hasMainFn: true,
        defaultMainFn: 'quadratic',
        explorer: {
          mode: 'func_comp', titleEn: 'Composite Functions, Inverses & Quadratic Sequences Lab', titleAr: 'مختبر الدوال المركبة والعكسية والمتتاليات التربيعية',
          s0LabelEn: 'Input Value x₀', s0LabelAr: 'قيمة المدخل x₀', s0Min: -4, s0Max: 4, s0Val: 2, s0Step: 0.5,
          s1LabelEn: 'Vertical Shift k', s1LabelAr: 'الإزاحة الرأسية k', s1Min: -3, s1Max: 3, s1Val: 1, s1Step: 0.5,
          r0En: 'f(g(x₀))', r0Ar: 'تركيب الدالتين', r1En: 'g⁻¹(x₀)', r1Ar: 'الدالة العكسية', r2En: 'Fixed Point', r2Ar: 'النقطة الثابتة',
          promptEn: 'Adjust x₀ until f(g(x₀)) aligns with the intersection on the line y = x.',
          promptAr: 'اضبط x₀ لاستكشاف انعكاس الدالة العكسية حول المستقيم y = x.'
        },
        cards: [
          ['Quadratic nth Term', 'الحد النوني التربيعي', 'Constant second difference \\(2a\\) gives \\(u_n = an^2 + bn + c\\).', 'الفرق الثاني الثابت يساوي \\(2a\\) في الصيغة \\(u_n = an^2 + bn + c\\).'],
          ['Composite & Inverse', 'التركيب والعكسية', '\\(fg(x) = f(g(x))\\) (apply \\(g\\) first); \\(f^{-1}\\) reflects across \\(y = x\\).', '\\(fg(x) = f(g(x))\\) (نطبّق \\(g\\) أولاً)، والعكسية انعكاس حول \\(y = x\\).'],
          ['Graph Transformations', 'تحويلات المنحنيات', '\\(f(x-a)\\) shifts right by \\(a\\); \\(f(x)+b\\) shifts up; \\(-f(x)\\) reflects in the \\(x\\)-axis.', '\\(f(x-a)\\) إزاحة لليمين و \\(f(x)+b\\) لأعلى و \\(-f(x)\\) انعكاس حول المحور السيني.'],
          ['Velocity–Time Graphs', 'منحنيات السرعة والزمن', 'Gradient gives acceleration; area under curve (trapezium rule) gives total distance.', 'الميل يمثّل التسارع والمساحة أسفل المنحنى تمثّل المسافة المقطوعة.']
        ],
        defEn: '<p>A function \\(f\\) maps each valid input \\(x\\) in its domain to a unique output \\(f(x)\\) in its range. Values causing zero denominators or negative square roots are excluded from the domain. Sequences include arithmetic (\\(a+(n-1)d\\)), geometric (\\(ar^{n-1}\\)), Fibonacci, and quadratic (\\(an^2+bn+c\\)).</p>',
        defAr: '<p>تربط الدالة كل عنصر \\(x\\) من مجالها بصورة وحيدة \\(f(x)\\) في مداها، مع استبعاد أصفار المقام والجذور السالبة. وتشمل المتتاليات الحسابية والهندسية وفيبوناتشي والتربيعية ذات الفرق الثاني الثابت.</p>',
        thmEn: '<p><strong>Iteration &amp; Real-Life Rates (8300 Higher · 9260/9233):</strong> Rearranging \\(f(x)=0\\) into \\(x_{n+1}=g(x_n)\\) converges toward a root when \\(|g\'(x)|<1\\). On distance-time and velocity-time graphs, secant slopes yield average rates and tangent slopes estimate instantaneous rates.</p>',
        thmAr: '<p><strong>التكرار العددي ومعدلات التغير:</strong> تؤول الصيغة التكرارية \\(x_{n+1}=g(x_n)\\) إلى الجذر عندما \\(|g\'(x)|<1\\). وفي رسوم الحركة يمثّل ميل المماس المعدّل اللحظي بينما تمثّل المساحة تحت منحنى السرعة المسافة.</p>',
        tipEn: 'When writing the nth term of a quadratic sequence, subtract \\(an^2\\) from every term first, then find the linear rule \\(bn+c\\) for the remainder.',
        tipAr: 'لإيجاد الحد النوني للمتتالية التربيعية اطرح \\(an^2\\) من جميع الحدود ثم أوجد القاعدة الخطية \\(bn+c\\) للباقي.',
        trapEn: 'Order matters in composite functions: \\(fg(x)\\) is generally NOT equal to \\(gf(x)\\), and \\(f(x-3)\\) translates RIGHT by 3, not left.',
        trapAr: 'الترتيب جوهري في تركيب الدوال فلا يساوي \\(fg(x)\\) عادةً \\(gf(x)\\)، كما أن \\(f(x-3)\\) يزيح المنحنى لليمين بمقدار 3 وحدات.'
      },
      {
        id: 'aqao-u5', domain: 'Geometry & Circles',
        titleEn: 'Geometry, Circles & Mensuration', titleAr: 'الهندسة والدوائر والقياس والمجسمات',
        shortEn: 'Geometry & Circles', shortAr: 'الهندسة والدوائر',
        explorer: {
          mode: 'sector_seg', titleEn: 'Circle Theorems, Sectors & Arc-Area Lab', titleAr: 'مختبر القطاعات الدائرية والأقواس والنظريات',
          s0LabelEn: 'Radius r (cm)', s0LabelAr: 'نصف القطر r (سم)', s0Min: 1, s0Max: 5, s0Val: 3.5, s0Step: 0.5,
          s1LabelEn: 'Central Angle θ (rad)', s1LabelAr: 'الزاوية المركزية θ (راديان)', s1Min: 0.4, s1Max: 2.8, s1Val: 1.4, s1Step: 0.2,
          r0En: 'Arc Length', r0Ar: 'طول القوس', r1En: 'Sector Area', r1Ar: 'مساحة القطاع', r2En: 'Segment Area', r2Ar: 'مساحة القطعة',
          promptEn: 'Set r = 4 and adjust θ so the sector area exceeds 16 cm².',
          promptAr: 'اضبط r = 4 وعدّل الزاوية حتى تتجاوز مساحة القطاع 16 سم².'
        },
        cards: [
          ['Alternate Segment Theorem', 'نظرية القطعة البديلة', 'Angle between tangent and chord equals angle subtended by the chord in the alternate segment.', 'الزاوية بين المماس والوتر تساوي الزاوية المحيطية المقابلة للوتر في الجهة الأخرى.'],
          ['Cyclic Quadrilateral', 'الرباعي الدائري', 'Opposite angles of a cyclic quadrilateral sum strictly to \\(180^\\circ\\).', 'الزاويتان المتقابلتان في الشكل الرباعي الدائري مجموعهما \\(180^\\circ\\).'],
          ['Similar Solids Scaling', 'تشابه المجسمات', 'Length ratio \\(k\\) implies Area ratio \\(k^2\\) and Volume ratio \\(k^3\\).', 'نسبة الأطوال \\(k\\) تعطي نسبة المساحات \\(k^2\\) ونسبة الحجوم \\(k^3\\).'],
          ['Frustum Volume', 'حجم الجذع المخروطي', '\\(V_{\\text{frustum}} = V_{\\text{large cone}} - V_{\\text{removed cone}}\\) using similar radii/heights.', 'حجم الجذع يساوي حجم المخروط الكبير ناقص المخروط المقطوع بالتشابه.']
        ],
        defEn: '<p>Circle theorems govern tangent-radius right angles (\\(90^\\circ\\)), central vs. circumferential angles (\\(2\\theta\\) vs. \\(\\theta\\)), semicircles (\\(90^\\circ\\)), cyclic quadrilaterals, and the alternate segment theorem. Mensuration covers arcs, sectors, prisms, cones, spheres, pyramids, and frustums.</p>',
        defAr: '<p>تشمل نظريات الدائرة تعامد المماس مع نصف القطر (\\(90^\\circ\\))، والزاوية المركزية ضعف المحيطية، والزاوية في نصف الدائرة، والرباعي الدائري، ونظرية القطعة البديلة. كما يشمل القياس القطاعات والمخاريط والكرات والأهرامات والجذوع.</p>',
        thmEn: '<p><strong>Intersecting Chords &amp; Secant-Tangent (OxfordAQA Ext · Higher):</strong> If chords \\(AB\\) and \\(CD\\) intersect at \\(P\\), then \\(PA \\cdot PB = PC \\cdot PD\\). If a tangent \\(PT\\) meets secant \\(PAB\\), then \\(PT^2 = PA \\cdot PB\\). Always state exact geometric reasons for every angle mark.</p>',
        thmAr: '<p><strong>تقاطع الأوتار والقاطع والمماس:</strong> عند تقاطع الوترين \\(AB, CD\\) في \\(P\\) فإن \\(PA \\cdot PB = PC \\cdot PD\\)، ولمماس \\(PT\\) وقاطع \\(PAB\\) يكون \\(PT^2 = PA \\cdot PB\\). اذكر السبب الهندسي مع كل خطوة.</p>',
        tipEn: 'When converting volume ratio \\(V_1 : V_2\\) back to surface area ratio, ALWAYS take the cube root first to get \\(k\\), then square to obtain \\(k^2\\).',
        tipAr: 'عند التحويل من نسبة الحجوم إلى نسبة المساحات، خذ الجذر التكعيبي أولاً لإيجاد \\(k\\) ثم ربّع للحصول على \\(k^2\\).',
        trapEn: 'State "angles in the same segment are equal" or "opposite angles in a cyclic quadrilateral sum to 180°" — vague phrases like "Z-angles" or "bow-tie rule" lose reasoning marks.',
        trapAr: 'اكتب المصطلح الهندسي الدقيق (مثل: زوايا متقابلة في رباعي دائري مجموعها 180°) وتجنب التسميات العامية.'
      },
      {
        id: 'aqao-u6', domain: 'Trig & Vectors',
        titleEn: 'Trigonometry, Bearings & Vectors', titleAr: 'حساب المثلثات والاتجاهات والمتجهات',
        shortEn: 'Trig & Vectors', shortAr: 'المثلثات والمتجهات',
        explorer: {
          mode: 'rel_vel', titleEn: 'Vector Addition, Bearings & Resultant Lab', titleAr: 'مختبر جمع المتجهات والاتجاهات والمحصلة',
          s0LabelEn: 'East Component a', s0LabelAr: 'المركبة الشرقية a', s0Min: -5, s0Max: 5, s0Val: 4, s0Step: 0.5,
          s1LabelEn: 'North Component b', s1LabelAr: 'المركبة الشمالية b', s1Min: -5, s1Max: 5, s1Val: 3, s1Step: 0.5,
          r0En: 'Magnitude |v|', r0Ar: 'المقدار |v|', r1En: 'Bearing (°)', r1Ar: 'الاتجاه الحقيقي', r2En: 'Unit Vector', r2Ar: 'متجه الوحدة',
          promptEn: 'Adjust components (a, b) to form a 5-unit resultant vector along a Pythagorean triple.',
          promptAr: 'اضبط المركبتين لتكوين متجه محصل طوله 5 وحدات وفق ثلاثية فيثاغورس.'
        },
        cards: [
          ['Sine & Cosine Rules', 'قانونا الجيب وجيب التمام', '\\(\\frac{a}{\\sin A} = \\frac{b}{\\sin B}\\); \\(a^2 = b^2 + c^2 - 2bc\\cos A\\).', '\\(\\frac{a}{\\sin A} = \\frac{b}{\\sin B}\\) و \\(a^2 = b^2 + c^2 - 2bc\\cos A\\).'],
          ['Triangle Area Formula', 'مساحة المثلث المثلثية', '\\(\\mathrm{Area} = \\frac{1}{2}ab\\sin C\\) using two sides and the included angle.', '\\(\\mathrm{Area} = \\frac{1}{2}ab\\sin C\\) باستخدام ضلعين والزاوية المحصورة بينهما.'],
          ['Three-Figure Bearings', 'الاتجاهات ثلاثية الأرقام', 'Measured clockwise from North with three digits (e.g., \\(065^\\circ\\)); reverse bearing shifts by \\(\\pm 180^\\circ\\).', 'تُقاس باتجاه عقارب الساعة من الشمال بثلاثة أرقام، والاتجاه العكسي يختلف بـ \\(180^\\circ\\).'],
          ['Vector Parallelism Proof', 'برهان توازي المتجهات', 'Show \\(\\overrightarrow{PQ} = k\\overrightarrow{QR}\\); sharing point \\(Q\\) proves collinearity.', 'أثبت أن \\(\\overrightarrow{PQ} = k\\overrightarrow{QR}\\) مع اشتراك النقطة \\(Q\\) لإثبات الاستقامة الواحدة.']
        ],
        defEn: '<p>General triangle trigonometry extends SOH-CAH-TOA via the Sine Rule, Cosine Rule (including obtuse angles where \\(\\cos C < 0\\)), and 3D right-triangle projections. Column vectors \\(\\binom{x}{y}\\) encode magnitude \\(\\sqrt{x^2+y^2}\\), direction, parallel scaling, and collinearity proofs.</p>',
        defAr: '<p>يوسّع حساب المثلثات العام النسب المثلثية باستخدام قانوني الجيب وجيب التمام ومساحة المثلث والإسقاط ثلاثي الأبعاد. وتعالج المتجهات \\(\\binom{x}{y}\\) المقدار والاتجاه وبراهين التوازي والاستقامة الواحدة.</p>',
        thmEn: '<p><strong>Exact Non-Calculator Trig Values (8300 Paper 1H):</strong> Memorize \\(\\sin, \\cos, \\tan\\) for \\(0^\\circ, 30^\\circ, 45^\\circ, 60^\\circ, 90^\\circ\\). In 3D cuboids/pyramids, always sketch the right-angled cross-section containing the space diagonal and the base projection before computing \\(\\theta\\).</p>',
        thmAr: '<p><strong>القيم المثلثية الدقيقة:</strong> احفظ قيم \\(\\sin, \\cos, \\tan\\) للزوايا \\(0^\\circ, 30^\\circ, 45^\\circ, 60^\\circ, 90^\\circ\\). وفي المسائل ثلاثية الأبعاد ارسم المثلث القائم الذي يضم القطر الفراغي وإسقاطه على القاعدة.</p>',
        tipEn: 'When finding an obtuse angle via the Sine Rule, check whether \\(180^\\circ - \\theta\\) fits inside the triangle angle sum.',
        tipAr: 'عند استخدام قانون الجيب لإيجاد زاوية منفرجة تحقق مما إذا كانت الزاوية المكملة \\(180^\\circ - \\theta\\) ممكنة هندسياً.',
        trapEn: 'Never forget the leading zero on bearings below \\(100^\\circ\\) (write \\(042^\\circ\\), not \\(42^\\circ\\)), and always check that collinearity proofs mention the <em>shared point</em> as well as scalar multiplicity.',
        trapAr: 'لا تنسَ الصفر البادئ في الاتجاهات الأقل من \\(100^\\circ\\) (مثل \\(042^\\circ\\))، واذكر النقطة المشتركة عند إثبات الاستقامة الواحدة.'
      },
      {
        id: 'aqao-u7', domain: 'Matrices & Calculus',
        titleEn: 'Matrices & Introductory Calculus', titleAr: 'المصفوفات والتفاضل التمهيدي',
        shortEn: 'Matrices & Calculus', shortAr: 'المصفوفات والتفاضل',
        explorer: {
          mode: 'matrix_trans_4mb1', titleEn: '2×2 Matrix Transformation & Determinant Lab', titleAr: 'مختبر تحويلات المصفوفات 2×2 والمحدد',
          s0LabelEn: 'Scale Entry a', s0LabelAr: 'معامل التمدد a', s0Min: -2, s0Max: 3, s0Val: 2, s0Step: 0.5,
          s1LabelEn: 'Shear Entry k', s1LabelAr: 'معامل القص k', s1Min: -2, s1Max: 2, s1Val: 1, s1Step: 0.5,
          r0En: 'det(M)', r0Ar: 'المحدد det(M)', r1En: 'Area Factor', r1Ar: 'معامل المساحة', r2En: 'Orientation', r2Ar: 'التوجيه',
          promptEn: 'Adjust entries a and k until |det(M)| = 2 or the matrix becomes singular (det = 0).',
          promptAr: 'اضبط المعاملين لجعل المحدد مساوياً للصفر أو لضاعفة مساحة الشكل.'
        },
        cards: [
          ['2×2 Matrix Inverse', 'معكوس المصفوفة 2×2', 'For \\(M = \\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}\\), \\(M^{-1} = \\frac{1}{ad-bc}\\begin{pmatrix}d&-b\\\\-c&a\\end{pmatrix}\\).', 'إذا كان \\(ad-bc \\neq 0\\) فإن \\(M^{-1} = \\frac{1}{ad-bc}\\begin{pmatrix}d&-b\\\\-c&a\\end{pmatrix}\\).'],
          ['Composite Transformations', 'تركيب التحويلات', 'Applying \\(A\\) first then \\(B\\) corresponds to the matrix product \\(BA\\) (right to left).', 'تطبيق التحويل \\(A\\) ثم \\(B\\) يُمثّل بالمصفوفة \\(BA\\) من اليمين إلى اليسار.'],
          ['Power-Rule Derivative', 'مشتقة القوة', 'If \\(y = ax^n\\), then \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = anx^{n-1}\\); stationary points solve \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = 0\\).', 'إذا كانت \\(y = ax^n\\) فإن المشتقة \\(anx^{n-1}\\) وتقع النقاط الحرجة عند انعدامها.'],
          ['Second Derivative Test', 'اختبار المشتقة الثانية', '\\(y\'\'>0\\) indicates a local minimum; \\(y\'\'<0\\) indicates a local maximum.', '\\(y\'\'>0\\) تعني قيمة صغرى محلية و \\(y\'\'<0\\) تعني قيمة عظمى محلية.']
        ],
        defEn: '<p><strong>OxfordAQA 9260/9233 Extension Exclusive &amp; Higher Bridge:</strong> 2×2 matrices represent linear transformations of the plane (rotations, reflections, enlargements, shears), where \\(|\\det M|\\) scales area. Introductory calculus differentiates polynomial and negative-power expressions to find gradients, tangents, normals, and turning points.</p>',
        defAr: '<p><strong>محور أوكسفورد AQA الممتد (9260 و9233):</strong> تمثّل المصفوفات \\(2\\times 2\\) التحويلات الخطية في المستوى (الدوران والانعكاس والتكبير والقص) ويمثّل \\(|\\det M|\\) معامل تكبير المساحة. أما التفاضل التمهيدي فيوجد الميول والمماسات والنقاط الحرجة.</p>',
        thmEn: '<p><strong>Image of Basis Vectors:</strong> To identify any 2×2 transformation matrix \\(M\\), inspect where the unit square basis vectors \\(\\mathbf{i}=\\binom{1}{0}\\) and \\(\\mathbf{j}=\\binom{0}{1}\\) map: \\(M = [M\\mathbf{i} \\mid M\\mathbf{j}]\\). A matrix is singular (non-invertible) precisely when \\(\\det M = 0\\).</p>',
        thmAr: '<p><strong>صورة متجهات الأساس:</strong> لإيجاد مصفوفة أي تحويل خطي حدّد صورة المتجهين \\(\\binom{1}{0}\\) و \\(\\binom{0}{1}\\) فتكونان العمودين الأول والثاني. وتكون المصفوفة منفردة لا معكوس لها عندما \\(\\det M = 0\\).</p>',
        tipEn: 'Expand brackets and rewrite radicals or fractions like \\(\\frac{3}{x^2} = 3x^{-2}\\) before differentiating term by term.',
        tipAr: 'فكّ الأقواس وأعد كتابة الكسور مثل \\(\\frac{3}{x^2}\\) بالصورة الأسية \\(3x^{-2}\\) قبل الاشتقاق.',
        trapEn: 'Matrix multiplication is NOT commutative: \\(BA\\) applies \\(A\\) first then \\(B\\). Reversing the order gives the wrong transformation.',
        trapAr: 'ضرب المصفوفات غير إبدالي؛ إذ يطبّق \\(BA\\) التحويل \\(A\\) أولاً ثم \\(B\\).'
      },
      {
        id: 'aqao-u8', domain: 'Probability & Stats',
        titleEn: 'Probability & Statistical Diagrams', titleAr: 'الاحتمالات والتمثيلات الإحصائية',
        shortEn: 'Probability & Stats', shortAr: 'الاحتمالات والإحصاء',
        explorer: {
          mode: 'hist_density', titleEn: 'Frequency Density Histogram & IQR Lab', titleAr: 'مختبر المدرج التكراري وكثافة التكرار',
          s0LabelEn: 'Class 2 Frequency', s0LabelAr: 'تكرار الفئة الثانية', s0Min: 10, s0Max: 60, s0Val: 30, s0Step: 5,
          s1LabelEn: 'Class 2 Width', s1LabelAr: 'طول الفئة الثانية', s1Min: 5, s1Max: 25, s1Val: 10, s1Step: 5,
          r0En: 'Freq Density', r0Ar: 'كثافة التكرار', r1En: 'Bar Area', r1Ar: 'مساحة العمود', r2En: 'Total N', r2Ar: 'مجموع التكرارات',
          promptEn: 'Adjust Class 2 frequency and width so its frequency density equals exactly 3.0 units.',
          promptAr: 'اضبط تكرار وطول الفئة الثانية لتساوي كثافة التكرار 3.0 بالضبط.'
        },
        cards: [
          ['Frequency Density', 'كثافة التكرار', '\\(\\text{FD} = \\frac{\\text{Frequency}}{\\text{Class Width}}\\); bar area represents exact frequency.', '\\(\\text{FD} = \\frac{\\text{التكرار}}{\\text{طول الفئة}}\\) ومساحة العمود تساوي التكرار الفعلي.'],
          ['Without Replacement Trees', 'شجرة الاحتمالات بدون إرجاع', 'Decrement numerator and denominator on the second stage; multiply along branches and add paths.', 'أنقص البسط والمقام في السحبة الثانية، اضرب عبر المسار واجمع المسارات المطلوبة.'],
          ['Box Plot & IQR', 'مخطط الصندوق والمدى الربيعي', '\\(\\mathrm{IQR} = Q_3 - Q_1\\) measures the middle 50% spread; always plot cumulative frequency at upper bounds.', '\\(\\mathrm{IQR} = Q_3 - Q_1\\) يقيس تشتت الـ 50% الوسطى، ويُرسم التكرار المتجمع عند الحدود العليا.'],
          ['Capture-Recapture', 'التقدير بالصيد وإعادة الصيد', '\\(N \\approx \\frac{n_1 \\times n_2}{m_2}\\), assuming closed population and random mixing.', '\\(N \\approx \\frac{n_1 \\times n_2}{m_2}\\) بافتراض مجتمع مغلق واختلاط عشوائي.']
        ],
        defEn: '<p>Higher GCSE and Extension IGCSE statistics evaluate grouped distributions using unequal-class histograms (where area equals frequency), cumulative frequency ogives (for median and IQR), box plots, and scatter-plot correlation. Probability uses Venn diagrams, two-way tables, conditional notation \\(P(A\\mid B)\\), and algebraic tree equations.</p>',
        defAr: '<p>تُحلّل البيانات المجمّعة باستخدام المدرجات التكرارية ذات الأطوال المختلفة (حيث المساحة هي التكرار)، ومنحنى التكرار المتجمع الصاعد لإيجاد الوسيط والمدى الربيعي، ومخطط الصندوق. كما تستخدم الاحتمالات أشكال فن والأشجار الاحتمالية الجبرية.</p>',
        thmEn: '<p><strong>Algebraic Probability Without Replacement (8300 Higher Signature):</strong> When drawing 2 objects from a bag of \\(n\\) containing \\(r\\) red, \\(P(\\text{RR}) = \\frac{r}{n} \\cdot \\frac{r-1}{n-1}\\). Equating this to the given probability yields a quadratic in \\(n\\) or \\(r\\); discard negative or non-integer roots.</p>',
        thmAr: '<p><strong>المعادلات الاحتمالية بدون إرجاع:</strong> عند سحب عنصرين من \\(n\\) بينها \\(r\\) حمراء يكون \\(P(\\text{RR}) = \\frac{r}{n}\\cdot\\frac{r-1}{n-1}\\). وبمساواته بالاحتمال المعطى نحصل على معادلة تربيعية نرفض جذرها السالب أو غير الصحيح.</p>',
        tipEn: 'When comparing two box plots, write TWO paired statements: one comparing medians (average) and one comparing IQRs or ranges (consistency/spread) in context.',
        tipAr: 'عند مقارنة مخططي صندوق اكتب جملتين مرتبطتين بالسياق: الأولى للوسيط (المتوسط) والثانية للمدى الربيعي (التشتت/الاستقرار).',
        trapEn: 'Plot cumulative frequency curves at the UPPER class boundary, never the midpoint; use midpoints only when estimating the mean from grouped tables.',
        trapAr: 'ارسم التكرار المتجمع الصاعد عند الحد الأعلى للفئة وليس مركز الفئة؛ يُستخدم المركز فقط لتقدير المتوسط الحسابي.'
      }
    ]
  },

  aqaas: {
    id: 'aqaas',
    code: '7356 · 9660 · 9760',
    prefix: 'AQA_AS_Math',
    level: 'Advanced',
    color: '#0f766e',
    icon: '📈',
    examBoard: 'AQA & OxfordAQA International Examinations',
    tagClass: 'ig-tag',
    badgeClass: 'ig-wt',
    trackBadge: 'AQA AS',
    titleEn: 'GCE AQA AS-Level Math (7356 · 9660 · 9760)',
    titleAr: 'رياضيات AQA وأوكسفورد AQA للمستوى المتقدم التمهيدي AS (7356 · 9660 · 9760)',
    subEn: 'Complete UK GCE AQA AS Mathematics (7356 Papers 1–2: Pure, Mechanics & Statistics) plus OxfordAQA International AS (9660 P1/PSM1 & revised 9760 Units 1–3: P1, P2 & M1/S1): 8 chapters, 9 interactive labs, 80 IX activities, 45 flashcards, and 1,440 verified questions.',
    subAr: 'المنهج الشامل لرياضيات AQA البريطانية AS (7356 الورقتان 1 و2) وأوكسفورد AQA الدولية AS (9660 الوحدتان P1 و PSM1 و9760 المعدّل الوحدات 1–3): 8 فصول متكاملة، 9 مختبرات تفاعلية، 80 نشاطاً، 45 بطاقة، وبنك من 1,440 سؤالاً محققاً.',
    eyebrowEn: 'AQA AS 7356 · OXFORDAQA INT\'L AS 9660 & REVISED 9760',
    eyebrowAr: 'AQA AS 7356 · أوكسفورد AQA الدولية 9660 و9760 المعدّل',
    scopeEn: '<strong>Both UK GCE AQA AS &amp; OxfordAQA International AS Covered:</strong> UK 7356 (P1 Pure &amp; Mech, P2 Pure &amp; Stats; 2 × 90 min, 80m each), OxfordAQA 9660 (final AS resit Jan 2028; P1 Pure &amp; PSM1 Pure/Stats/Mech; 2 × 90 min, 80m), and Revised OxfordAQA 9760 (first teaching 2027, first AS exams May/June 2028; Unit 1 Pure 1, Unit 2 Pure 2, Unit 3 Option M1/S1; 3 × 75 min, 60m each, Calc allowed).',
    scopeAr: '<strong>تغطية كاملة لـ AQA AS البريطانية وأوكسفورد AQA الدولية:</strong> اختبار 7356 (ورقتان × 90 د × 80 درجة: البحتة والميكانيكا، والبحتة والإحصاء)، و9660 الدولي (آخر إعادة يناير 2028؛ P1 و PSM1)، و9760 المعدّل (أول امتحان مايو/يونيو 2028؛ 3 وحدات × 75 د × 60 درجة: بحتة 1، بحتة 2، واختيار M1/S1).',
    tags: ['AQA 7356', 'OxfordAQA 9660', 'OxfordAQA 9760', 'AS Pure', 'Mechanics', 'Statistics', 'Hypothesis Test'],
    stats: [
      { label: bi('Specifications', 'المواصفات الرسمية'), value: bi('UK 7356 · 9660 · Revised 9760', '7356 البريطانية · 9660 · 9760') },
      { label: bi('Chapters & Labs', 'الفصول والمختبرات'), value: bi('8 Chapters · 9 Canvas Labs', '8 فصول · 9 مختبرات تفاعلية') },
      { label: bi('Verified Bank', 'بنك الأسئلة المحقق'), value: bi('1,440 Items (96 M1/A1 FRQs)', '1,440 سؤالاً (96 مسألة مهيكلة)') },
      { label: bi('Practice & Exports', 'التدريبات والكتب'), value: bi('32 PDFs · 2 Books · 20 Exams', '32 ملف PDF · كتابان · 20 اختباراً') }
    ],
    officialLinks: [
      {
        label: bi('AQA UK AS Mathematics (7356) Specification', 'مواصفة AQA البريطانية AS الرياضيات (7356)'),
        url: 'https://www.aqa.org.uk/subjects/mathematics/as-level/mathematics-7356',
        note: bi('Paper 1 (Pure & Mechanics, 90m, 80m) & Paper 2 (Pure & Statistics, 90m, 80m) · 50% each', 'الورقة 1 (البحتة والميكانيكا) والورقة 2 (البحتة والإحصاء) · 90 دقيقة و80 درجة لكل منهما')
      },
      {
        label: bi('OxfordAQA International AS Mathematics (9660)', 'مواصفة أوكسفورد AQA الدولية AS (9660)'),
        url: 'https://www.oxfordaqa.com/qualifications/international-as-and-a-level-mathematics/',
        note: bi('Unit P1 (Pure, 90m, 80m) & Unit PSM1 (Pure/Stats/Mech, 90m, 80m) · Final AS resit Jan 2028', 'الوحدتان P1 و PSM1 · 90 دقيقة و80 درجة · آخر إعادة لـ AS يناير 2028')
      },
      {
        label: bi('Revised OxfordAQA International AS Mathematics (9760)', 'مواصفة أوكسفورد AQA المعدّلة AS (9760)'),
        url: 'https://www.oxfordaqa.com/qualifications/international-as-and-a-level-mathematics-9760/',
        note: bi('First AS exams May/June 2028 · Units 1, 2 & 3 (M1/S1), 3 × 75 min × 60 marks each', 'أول امتحانات AS مايو/يونيو 2028 · 3 وحدات × 75 دقيقة × 60 درجة لكل وحدة')
      }
    ],
    testGen: {
      hasFullExam: true,
      examTitle: 'AQA AS 7356 — Paper 1 (Pure & Mechanics)',
      sections: [
        'UK AQA 7356 Paper 1 Pure & Mechanics (1h 30m · 80 marks)',
        'UK AQA 7356 Paper 2 Pure & Statistics (1h 30m · 80 marks)',
        'OxfordAQA 9660 Unit P1 & Unit PSM1 (2 × 1h 30m · 80 marks)',
        'Revised OxfordAQA 9760 Units 1, 2 & 3 (M1/S1) (3 × 1h 15m · 60 marks)'
      ],
      introEn: 'Launch timed AS Mathematics simulations matching UK GCE AQA 7356, OxfordAQA 9660, and Revised OxfordAQA 9760 (May/June 2028 format).',
      introAr: 'ابدأ محاكاة موقّتة لاختبارات AQA AS 7356 البريطانية وأوكسفورد AQA 9660 و9760 المعدّل (صيغة مايو/يونيو 2028).',
      descEn: 'Calculator permitted on all AS Mathematics papers. Includes Large Data Set reasoning and one-tail/two-tail Binomial hypothesis testing.',
      descAr: 'الآلة الحاسبة مسموحة في جميع أوراق AS مع أسئلة البيانات الكبرى واختبارات الفرضيات ثنائية الحدين.',
      btnEn: 'Generate Full AQA 7356 Paper 1 ↻',
      btnAr: 'توليد ورقة AQA 7356 الأولى (بحتة وميكانيكا) ↻',
      mins: 90,
      exams: [
        { examTitle: 'AQA AS 7356 — Paper 1 (Pure & Mechanics)', examButtonLabel: bi('7356 Paper 1 (Pure & Mech · 90m) ↻', '7356 الورقة 1 (بحتة وميكانيكا) ↻') },
        { examTitle: 'AQA AS 7356 — Paper 2 (Pure & Statistics)', examButtonLabel: bi('7356 Paper 2 (Pure & Stats · 90m) ↻', '7356 الورقة 2 (بحتة وإحصاء) ↻') },
        { examTitle: 'OxfordAQA 9660 — Unit P1 Pure (90m · 80m)', examButtonLabel: bi('9660 Unit P1 Pure (90m · 80m) ↻', '9660 الوحدة P1 بحتة ↻') },
        { examTitle: 'OxfordAQA 9660 — Unit PSM1 (90m · 80m)', examButtonLabel: bi('9660 Unit PSM1 (90m · 80m) ↻', '9660 الوحدة PSM1 ↻') },
        { examTitle: 'OxfordAQA 9760 (2028) — Unit 1 Pure 1 (75m)', examButtonLabel: bi('9760 Unit 1 Pure 1 (75m · 60m) ↻', '9760 المعدّل وحدة 1 بحتة 1 ↻') },
        { examTitle: 'OxfordAQA 9760 (2028) — Unit 2 Pure 2 (75m)', examButtonLabel: bi('9760 Unit 2 Pure 2 (75m · 60m) ↻', '9760 المعدّل وحدة 2 بحتة 2 ↻') },
        { examTitle: 'OxfordAQA 9760 (2028) — Unit 3 M1/S1 (75m)', examButtonLabel: bi('9760 Unit 3 Opt M1/S1 (75m · 60m) ↻', '9760 المعدّل وحدة 3 (M1/S1) ↻') }
      ]
    },
    syllabusRows: [
      ['1. Proof, Algebra & Quadratics', 'Deduction, exhaustion, counterexample, surds, indices & discriminant', '7356 · 9660 · 9760 U1', 12],
      ['2. Polynomials & Graph Transformations', 'Factor theorem, cubic/quartic sketches, stretches, translations & parent functions', '7356 · 9660 · 9760 U1', 13],
      ['3. Coordinate Geometry & Circles', 'Tangent/normal chords, completing square for circles & bisectors', '7356 · 9660 · 9760 U1', 12],
      ['4. Binomial, Sequences & Series', 'Pascal/nCr expansions, arithmetic & geometric series (9660/9760)', '7356 · 9660 · 9760 U2', 12],
      ['5. Trigonometry & Circular Measure', 'Trig identities, equations, CAST quadrants, radians, arcs & sectors', '7356 · 9660 · 9760 U2', 13],
      ['6. Exponentials & Logarithms', 'Log laws, natural log modeling, linearization & growth/decay rates', '7356 · 9660 · 9760 U2', 12],
      ['7. AS Differentiation & Integration', 'First principles, tangents/normals, optimisation & definite integrals', '7356 · 9660 · 9760 U1/U2', 13],
      ['8. AS Statistics & Mechanics', 'Binomial distribution, hypothesis tests, SUVAT, forces & kinematics', '7356 · 9660 · 9760 U3', 13]
    ],
    bookMeta: {
      prepTitleEn: 'GCE AQA AS-Level Math (7356 · 9660 · 9760) — Preparation Book (200 Qs)',
      prepTitleAr: 'رياضيات AQA وأوكسفورد AQA للمستوى AS — كتاب التأسيس الشامل (200 سؤال)',
      prepDescEn: '8 AS chapters covering Pure 1–2, AS Calculus, Logs, Binomial, Statistics (Hypothesis Tests) & Mechanics (SUVAT/Forces) + 200 unique MCQs.',
      prepDescAr: '8 فصول شاملة لمنهج 7356 و9660 و9760 المعدّل (الجبر والتفاضل واللوغاريتمات والإحصاء والميكانيكا) مع 200 سؤال فريد.',
      examsTitleEn: 'GCE AQA AS-Level Math — 20 Timed Practice Exams (800 Qs)',
      examsTitleAr: 'رياضيات AQA وأوكسفورد AQA للمستوى AS — 20 اختباراً موقّتاً (800 سؤال)',
      examsDescEn: '10 UK AQA 7356 P1/P2 papers + 10 OxfordAQA 9660/9760 AS papers (40 disjoint MCQs each) with full keys & M1/A1 mark schemes.',
      examsDescAr: '10 نماذج لـ 7356 البريطانية و10 نماذج لأوكسفورد 9660/9760 (40 سؤالاً فريداً لكل نموذج) مع الحلول التفصيلية.',
      durationMin: 90,
      badgePrepEn: 'Book 1 · 7356 / 9660 / 9760 Prep',
      badgePrepAr: 'الكتاب 1 · تأسيس 7356 و9660 و9760',
      badgeExamsEn: 'Book 2 · 20 Timed Exams',
      badgeExamsAr: 'الكتاب 2 · 20 اختباراً موقّتاً'
    },
    chapters: [
      {
        id: 'aqaas-u1', domain: 'Proof & Quadratics',
        titleEn: 'Proof, Algebra & Quadratics', titleAr: 'البرهان الرياضي والجبر والتربيعيات',
        shortEn: 'Proof & Quadratics', shortAr: 'البرهان والتربيعيات',
        explorer: {
          mode: 'quad_sys', titleEn: 'Linear–Quadratic Tangency & Discriminant Lab', titleAr: 'مختبر التماس الخطي التربيعي والمميز',
          s0LabelEn: 'Line Gradient m', s0LabelAr: 'ميل المستقيم m', s0Min: -4, s0Max: 4, s0Val: 1.5, s0Step: 0.5,
          s1LabelEn: 'Intercept c', s1LabelAr: 'الجزء المقطوع c', s1Min: -4, s1Max: 5, s1Val: 1, s1Step: 0.5,
          r0En: 'Δ = b²−4ac', r0Ar: 'المميز Δ', r1En: 'Intersections', r1Ar: 'نقاط التقاطع', r2En: 'Geometry', r2Ar: 'الحالة الهندسية',
          promptEn: 'Adjust slope m and intercept c until the line is tangent to the parabola (Δ ≈ 0).',
          promptAr: 'اضبط الميل m والمقطع c حتى يصبح المستقيم مماساً للقطع المكافئ (Δ ≈ 0).'
        },
        cards: [
          ['Proof Methods', 'طرق البرهان', 'Deduction (general algebra), Exhaustion (finite cases), Disproof by Counterexample (one failure suffices).', 'الاستنتاج الجبري، الاستقصاء للحالات المحدودة، والدحض بمثال مضاد واحد.'],
          ['Discriminant Conditions', 'شروط المميز', '\\(\\Delta > 0\\): 2 real roots; \\(\\Delta = 0\\): tangent/repeated root; \\(\\Delta < 0\\): no real roots.', '\\(\\Delta > 0\\) جذران حقيقيان، \\(\\Delta = 0\\) مماس مكرر، \\(\\Delta < 0\\) لا توجد جذور حقيقية.'],
          ['Hidden Quadratics', 'التربيعيات المستترة', 'Substitute \\(u = x^2\\), \\(u = \\sqrt{x}\\), or \\(u = e^x\\); discard inadmissible negative roots.', 'عوّض \\(u = x^2\\) أو \\(\\sqrt{x}\\) أو \\(e^x\\) وارفض الجذور السالبة غير المقبولة.'],
          ['Surds & Fractional Powers', 'الجذور والأسس', 'Express every term in base prime powers before solving exponential equations or rationalising.', 'اكتب الحدود بدلالة قوى الأولية قبل حل المعادلات الأسية أو إنطاق المقام.']
        ],
        defEn: '<p>AS Pure Mathematics establishes rigorous algebraic proof — deduction, proof by exhaustion, and counterexample — alongside full quadratic analysis using completing the square, the discriminant \\(b^2-4ac\\), disguised quadratics, and set-notation solution intervals.</p>',
        defAr: '<p>يُرسي هذا الفصل قواعد البرهان الرياضي (الاستنتاج والاستقصاء والمثال المضاد) وتحليل التربيعيات باستخدام إكمال المربع والمميز \\(b^2-4ac\\) والمعادلات المستترة وفترات الحل بلغة المجموعات.</p>',
        thmEn: '<p><strong>Tangency Principle:</strong> A straight line \\(y = mx + c\\) is tangent to a quadratic curve \\(y = ax^2+bx+d\\) if and only if the resultant quadratic \\(ax^2+(b-m)x+(d-c)=0\\) has zero discriminant: \\((b-m)^2 - 4a(d-c) = 0\\).</p>',
        thmAr: '<p><strong>شرط التماس:</strong> يكون المستقيم \\(y=mx+c\\) مماساً للقطع المكافئ إذا وفقط إذا كان مميز المعادلة الناتجة عن المساواة صفراً.</p>',
        tipEn: 'When proving an inequality like \\(a^2+b^2 \\ge 2ab\\), start from the always-true square \\((a-b)^2 \\ge 0\\) rather than assuming the conclusion.',
        tipAr: 'عند إثبات متباينة مثل \\(a^2+b^2 \\ge 2ab\\) ابدأ من الحقيقة \\((a-b)^2 \\ge 0\\) بدلاً من افتراض النتيجة.',
        trapEn: 'Write "for all real \\(x\\)" conclusions explicitly and reject negative values of \\(u = \\sqrt{x}\\) or \\(u = 2^x\\) when back-substituting hidden quadratics.',
        trapAr: 'ارفض القيم السالبة عند الرجوع من التعويض \\(u = \\sqrt{x}\\) أو \\(u = 2^x\\) في التربيعيات المستترة.'
      },
      {
        id: 'aqaas-u2', domain: 'Polynomials & Graphs',
        titleEn: 'Polynomials & Graph Transformations', titleAr: 'كثيرات الحدود وتحويلات المنحنيات',
        shortEn: 'Polynomials & Graphs', shortAr: 'كثيرات الحدود',
        hasMainFn: true,
        defaultMainFn: 'cubic',
        explorer: {
          mode: 'func_comp', titleEn: 'Cubic Factorisation & Transformation Explorer', titleAr: 'مختبر تحليل التكعيبيات وتحويلات الدوال',
          s0LabelEn: 'Scale Factor a', s0LabelAr: 'معامل التمدد a', s0Min: -3, s0Max: 3, s0Val: 1.5, s0Step: 0.5,
          s1LabelEn: 'Horizontal Shift h', s1LabelAr: 'الإزاحة الأفقية h', s1Min: -3, s1Max: 3, s1Val: 1, s1Step: 0.5,
          r0En: 'f(h)', r0Ar: 'قيمة f(h)', r1En: 'Stretch Law', r1Ar: 'قانون التمدد', r2En: 'Asymptotes', r2Ar: 'خطوط التقارب',
          promptEn: 'Adjust a and h to observe how vertical scaling preserves x-intercepts while shifting changes them.',
          promptAr: 'اضبط a و h لملاحظة ثبات المقاطع السينية عند التمدد الرأسي وتغيرها عند الإزاحة.'
        },
        cards: [
          ['Factor Theorem', 'نظرية العامل', '\\((px - q)\\) is a factor of \\(f(x)\\) iff \\(f(q/p) = 0\\).', '\\((px-q)\\) عامل من عوامل \\(f(x)\\) إذا وفقط إذا كان \\(f(q/p)=0\\).'],
          ['Polynomial Division', 'قسمة كثيرات الحدود', 'Write \\(f(x) \\equiv (x-r)Q(x) + R\\), where \\(R = f(r)\\) by the Remainder Theorem.', 'نكتب \\(f(x) \\equiv (x-r)Q(x) + R\\) حيث الباقي \\(R=f(r)\\).'],
          ['Horizontal Stretch', 'التمدد الأفقي', '\\(y = f(ax)\\) stretches parallel to the \\(x\\)-axis by scale factor \\(\\frac{1}{a}\\).', '\\(y=f(ax)\\) تمدد أفقي بمعامل \\(\\frac{1}{a}\\) موازياً لمحور السينات.'],
          ['Proportional Graphs', 'المنحنيات العكسية', '\\(y = k/x\\) has asymptotes \\(x=0, y=0\\); \\(y = k/x^2\\) stays above the axis for \\(k>0\\).', '\\(y=k/x\\) له مقاربان \\(x=0,y=0\\) و \\(y=k/x^2\\) يبقى أعلى المحور لـ \\(k>0\\).']
        ],
        defEn: '<p>Factorising higher-degree polynomials uses the Factor Theorem and synthetic/long division to find roots and multiplicities. Graph transformations combine vertical/horizontal translations, reflections in either axis, and stretches \\(af(x)\\) and \\(f(ax)\\).</p>',
        defAr: '<p>يعتمد تحليل كثيرات الحدود على نظرية العامل والقسمة المطولة أو التركيبية لتحديد الجذور وتعدديتها. وتشمل التحويلات الإزاحات والانعكاسات والتمدد الرأسي \\(af(x)\\) والأفقي \\(f(ax)\\).</p>',
        thmEn: '<p><strong>Repeated Root Behavior:</strong> A linear factor \\((x-r)\\) crosses the \\(x\\)-axis transversely; a squared factor \\((x-r)^2\\) is tangent (bounces); a cubic factor \\((x-r)^3\\) inflects flatly through \\((r, 0)\\).</p>',
        thmAr: '<p><strong>سلوك الجذور المكررة:</strong> يقطع العامل الخطي محور السينات، ويمس العامل المربع المحور ويرتد، بينما يمر العامل التكعيبي بنقطة انقلاب أفقية عند \\((r,0)\\).</p>',
        tipEn: 'When tracking points under \\(y = f(ax + b)\\), apply the horizontal translation \\(-b\\) FIRST, then divide \\(x\\)-coordinates by \\(a\\).',
        tipAr: 'عند تتبّع النقاط تحت \\(y = f(ax+b)\\) طبّق الإزاحة \\(-b\\) أولاً ثم اقسم الإحداثي السيني على \\(a\\).',
        trapEn: 'Always test both positive and negative divisors of the constant term when searching for a Factor Theorem root, and state the final "hence \\((x-r)\\) is a factor" conclusion explicitly.',
        trapAr: 'اختبر القواسم الموجبة والسالبة للحد الثابت معاً، واكتب عبارة الاستنتاج النهائي لنظرية العامل صراحةً.'
      },
      {
        id: 'aqaas-u3', domain: 'Coordinate Geometry',
        titleEn: 'Coordinate Geometry & Circles', titleAr: 'الهندسة الإحداثية ومعادلات الدوائر',
        shortEn: 'Circles & Lines', shortAr: 'الدوائر والمستقيمات',
        explorer: {
          mode: 'perp_lines', titleEn: 'Perpendicular Bisector & Circle Chord Lab', titleAr: 'مختبر العمودي المنصف وأوتار الدائرة',
          s0LabelEn: 'Point B x-coord', s0LabelAr: 'إحداثي B السيني', s0Min: -4, s0Max: 4, s0Val: 2, s0Step: 0.5,
          s1LabelEn: 'Point B y-coord', s1LabelAr: 'إحداثي B الصادي', s1Min: -4, s1Max: 4, s1Val: 2, s1Step: 0.5,
          r0En: 'Chord Slope', r0Ar: 'ميل الوتر', r1En: 'Bisector m⊥', r1Ar: 'ميل المنصف', r2En: 'Midpoint', r2Ar: 'المنتصف',
          promptEn: 'Position B so the perpendicular bisector passes strictly through the origin or has slope −1.',
          promptAr: 'عدّل إحداثيات B بحيث يكون ميل العمودي المنصف يساوي −1.'
        },
        cards: [
          ['Circle Equation', 'معادلة الدائرة', '\\((x-a)^2 + (y-b)^2 = r^2\\) has centre \\((a, b)\\) and radius \\(r\\).', '\\((x-a)^2 + (y-b)^2 = r^2\\) مركزها \\((a,b)\\) ونصف قطرها \\(r\\).'],
          ['Orthogonal Lines', 'المستقيمات المتعامدة', 'Non-vertical lines satisfy \\(m_1 m_2 = -1\\); write answers as \\(ax+by+c=0\\) when asked.', 'المستقيمان المتعامدان يحققان \\(m_1 m_2 = -1\\) مع الالتزام بالصيغة المطلوبة.'],
          ['Chord Perpendicular Bisector', 'منصف الوتر العمودي', 'The perpendicular bisector of any chord passes directly through the circle centre.', 'يمر العمودي المنصف لأي وتر في الدائرة بمركز الدائرة مباشرةً.'],
          ['Circumcircle Diameter', 'قطر الدائرة المحيطة', 'If \\(\\angle ABC = 90^\\circ\\), then \\(AC\\) is a diameter of the circumcircle through \\(A, B, C\\).', 'إذا كانت \\(\\angle ABC = 90^\\circ\\) فإن \\(AC\\) قطر للدائرة المارة بالرؤوس.']
        ],
        defEn: '<p>AS Coordinate Geometry unifies straight lines, perpendicular bisectors, distance/midpoint formulas, and circles in general form \\(x^2+y^2+2gx+2fy+c=0\\) converted via completing the square into centre-radius form.</p>',
        defAr: '<p>يدمج هذا الفصل معادلات المستقيم والأعمدة المنصفة والدوائر في صورتها العامة \\(x^2+y^2+2gx+2fy+c=0\\) وتحويلها بإكمال المربع إلى صورة المركز ونصف القطر.</p>',
        thmEn: '<p><strong>Shortest Distance &amp; Tangency:</strong> A line is tangent to a circle of centre \\(C\\) and radius \\(r\\) iff its perpendicular distance to \\(C\\) equals \\(r\\). Two circles touch externally when \\(d(C_1,C_2)=r_1+r_2\\) and internally when \\(d=|r_1-r_2|\\).</p>',
        thmAr: '<p><strong>شرط تماس دائرتين أو مستقيم ودائرة:</strong> يمس المستقيم الدائرة إذا ساوى بُعده العمودي عن المركز نصف القطر، وتتماس الدائرتان خارجياً عند \\(d=r_1+r_2\\) وداخلياً عند \\(d=|r_1-r_2|\\).</p>',
        tipEn: 'When finding the equation of a tangent at point \\(P\\) on a circle, find gradient \\(m_{CP}\\) from the centre to \\(P\\), then take the negative reciprocal \\(-1/m_{CP}\\).',
        tipAr: 'لإيجاد معادلة المماس عند النقطة \\(P\\) احسب ميل نصف القطر \\(CP\\) ثم خذ المقلوب السالب لميله.',
        trapEn: 'In \\(x^2+y^2-6x+8y=11\\), dividing coefficients by 2 and flipping signs gives centre \\((3, -4)\\), and you must ADD \\(9+16\\) to the RHS so \\(r^2=36, r=6\\).',
        trapAr: 'عند إكمال المربع في معادلة الدائرة لا تنسَ إضافة مربعي نصفي المعاملين إلى الطرف الأيمن لحساب \\(r^2\\).'
      },
      {
        id: 'aqaas-u4', domain: 'Binomial & Series',
        titleEn: 'Binomial, Sequences & Series', titleAr: 'ذات الحدين والمتتاليات والمتسلسلات',
        shortEn: 'Binomial & Series', shortAr: 'ذات الحدين والمتسلسلات',
        explorer: {
          mode: 'geom_series', titleEn: 'Geometric Series Convergence & Partial Sums Lab', titleAr: 'مختبر تقارب المتسلسلة الهندسية والمجموع الجزئي',
          s0LabelEn: 'First Term a', s0LabelAr: 'الحد الأول a', s0Min: 1, s0Max: 5, s0Val: 4, s0Step: 0.5,
          s1LabelEn: 'Common Ratio r', s1LabelAr: 'الأساس r', s1Min: -0.9, s1Max: 0.9, s1Val: 0.5, s1Step: 0.1,
          r0En: 'S∞', r0Ar: 'المجموع اللانهائي', r1En: 'S₁₀', r1Ar: 'مجموع 10 حدود', r2En: 'Status', r2Ar: 'حالة التقارب',
          promptEn: 'Adjust a and r so the sum to infinity S∞ equals exactly 8.',
          promptAr: 'اضبط a و r لكي يساوي المجموع إلى اللانهاية S∞ العدد 8 بالضبط.'
        },
        cards: [
          ['Binomial Expansion', 'مفكوك ذات الحدين', '\\((a+bx)^n = \\sum_{r=0}^n \\binom{n}{r} a^{n-r}(bx)^r\\) for positive integer \\(n\\).', '\\((a+bx)^n = \\sum_{r=0}^n \\binom{n}{r} a^{n-r}(bx)^r\\) للأعداد الصحيحة الموجبة \\(n\\).'],
          ['Arithmetic Series', 'المتسلسلة الحسابية', '\\(u_n = a+(n-1)d\\); \\(S_n = \\frac{n}{2}[2a+(n-1)d]\\).', '\\(u_n=a+(n-1)d\\) و \\(S_n=\\frac{n}{2}[2a+(n-1)d]\\).'],
          ['Geometric Series', 'المتسلسلة الهندسية', '\\(u_n = ar^{n-1}\\); \\(S_n = \\frac{a(1-r^n)}{1-r}\\); \\(S_\\infty = \\frac{a}{1-r}\\) for \\(|r|<1\\).', '\\(u_n=ar^{n-1}\\) و \\(S_n=\\frac{a(1-r^n)}{1-r}\\) و \\(S_\\infty=\\frac{a}{1-r}\\) عندما \\(|r|<1\\).'],
          ['Sigma Notation', 'رمز المجموع سيجما', '\\(\\sum_{k=m}^{n} u_k\\) contains exactly \\(n - m + 1\\) terms.', '\\(\\sum_{k=m}^{n} u_k\\) يحتوي على \\(n - m + 1\\) حداً بالضبط.']
        ],
        defEn: '<p>The AS Binomial Theorem expands \\((a+bx)^n\\) using binomial coefficients \\(\\binom{n}{r}\\), enabling polynomial approximations for small \\(x\\). OxfordAQA 9660/9760 AS also assesses arithmetic/geometric series, recurrence relations, and convergence \\(|r|<1\\).</p>',
        defAr: '<p>يتناول هذا الفصل نظرية ذات الحدين للأسس الصحيحة الموجبة والتقريب العددي لقيم \\(x\\) الصغيرة، إضافة إلى المتتاليات والمتسلسلات الحسابية والهندسية وشرط التقارب \\(|r|<1\\).</p>',
        thmEn: '<p><strong>Approximation Substitution Rule:</strong> To estimate \\(1.02^8\\) via \\((1+2x)^8\\), solve \\(1+2x=1.02\\) (so \\(x=0.01\\)) and substitute \\(x=0.01\\) into the first 3–4 expanded terms, tracking the required decimal places.</p>',
        thmAr: '<p><strong>قاعدة التقريب بمفكوك ذات الحدين:</strong> لتقدير \\(1.02^8\\) باستخدام \\((1+2x)^8\\) ضع \\(x=0.01\\) وعوّض في الحدود الأولى المطلوبة.</p>',
        tipEn: 'Keep negative signs and coefficients INSIDE brackets in every binomial term: \\((-3x)^3 = -27x^3\\), not \\(-3x^3\\).',
        tipAr: 'أبقِ الإشارة السالبة والمعامل داخل الأقواس في كل حد من مفكوك ذات الحدين: \\((-3x)^3 = -27x^3\\).',
        trapEn: 'When using \\(\\sum_{k=3}^{12}\\), compute \\(S_{12} - S_2\\), NOT \\(S_{12} - S_3\\), and verify \\(|r|<1\\) before writing \\(S_\\infty\\).',
        trapAr: 'لحساب \\(\\sum_{k=3}^{12}\\) احسب \\(S_{12}-S_2\\) وليس \\(S_{12}-S_3\\)، وتحقق من شرط \\(|r|<1\\) قبل تطبيق \\(S_\\infty\\).'
      },
      {
        id: 'aqaas-u5', domain: 'Trigonometry & Radians',
        titleEn: 'Trigonometry & Circular Measure', titleAr: 'حساب المثلثات والقياس الدائري',
        shortEn: 'Trig & Radians', shortAr: 'المثلثات والراديان',
        explorer: {
          mode: 'cast_circle', titleEn: 'CAST Quadrants, Identities & Trig Equations Lab', titleAr: 'مختبر دائرة الوحدة وأرباع الإشارات CAST',
          s0LabelEn: 'Angle θ (deg)', s0LabelAr: 'الزاوية θ (درجة)', s0Min: 0, s0Max: 360, s0Val: 135, s0Step: 5,
          s1LabelEn: 'Frequency k', s1LabelAr: 'التردد k', s1Min: 1, s1Max: 3, s1Val: 1, s1Step: 1,
          r0En: 'sin θ', r0Ar: 'جيب الزاوية', r1En: 'cos θ', r1Ar: 'جيب التمام', r2En: 'Quadrant', r2Ar: 'الربع',
          promptEn: 'Rotate θ into Quadrant II or III where cos θ < 0 and verify the reference angle.',
          promptAr: 'أدر الزاوية إلى الربع الثاني أو الثالث حيث تكون قيمة cos سالبة.'
        },
        cards: [
          ['Core AS Identities', 'المتطابقات الأساسية', '\\(\\tan\\theta \\equiv \\frac{\\sin\\theta}{\\cos\\theta}\\) and \\(\\sin^2\\theta + \\cos^2\\theta \\equiv 1\\).', '\\(\\tan\\theta \\equiv \\frac{\\sin\\theta}{\\cos\\theta}\\) و \\(\\sin^2\\theta + \\cos^2\\theta \\equiv 1\\).'],
          ['Radian Arc & Sector', 'القوس والقطاع بالراديان', '\\(s = r\\theta\\), Sector Area \\(= \\frac{1}{2}r^2\\theta\\) (\\(\\theta\\) strictly in radians).', '\\(s=r\\theta\\) ومساحة القطاع \\(\\frac{1}{2}r^2\\theta\\) بالراديان حصراً.'],
          ['CAST Symmetry', 'تناظر أرباع الإشارة', '\\(\\sin(180^\\circ-\\theta)=\\sin\\theta\\); \\(\\cos(360^\\circ-\\theta)=\\cos\\theta\\); \\(\\tan(\\theta+180^\\circ)=\\tan\\theta\\).', '\\(\\sin(180^\\circ-\\theta)=\\sin\\theta\\) و \\(\\cos(360^\\circ-\\theta)=\\cos\\theta\\) و \\(\\tan(\\theta+180^\\circ)=\\tan\\theta\\).'],
          ['Ambiguous Sine Case', 'الحالة المبهمة للجيب', 'Two distinct triangles can share sides \\(a, b\\) and angle \\(A\\) if \\(\\theta\\) and \\(180^\\circ-\\theta\\) both fit.', 'قد ينتج مثلثان مختلفان إذا تحققت الزاوية الحادة ومكملتها المنفرجة.']
        ],
        defEn: '<p>AS Trigonometry introduces exact identity proofs, solving quadratic and multi-angle trigonometric equations on specified intervals (e.g., \\([0, 360^\\circ]\\) or \\([-\\pi, \\pi]\\)), periodic graph transformations, and circular measure in radians (\\(s=r\\theta, A=\\frac{1}{2}r^2\\theta\\)).</p>',
        defAr: '<p>يغطي الفصل إثبات المتطابقات المثلثية وحل المعادلات التربيعية ومتعددة الزوايا على فترات محددة بالدرجات أو الراديان، ورسم الدوال الدورية، وحساب القوس والقطاع بالراديان.</p>',
        thmEn: '<p><strong>Scaled-Angle Interval Law:</strong> When solving \\(\\sin(2x - 30^\\circ) = k\\) for \\(0^\\circ \\le x \\le 360^\\circ\\), transform the interval FIRST to \\(-30^\\circ \\le u \\le 690^\\circ\\), find ALL solutions for \\(u\\), and only then add \\(30^\\circ\\) and divide by \\(2\\).</p>',
        thmAr: '<p><strong>قانون توسيع الفترة:</strong> لحل \\(\\sin(2x-30^\\circ)=k\\) وسّع الفترة أولاً لتصبح للمتغير \\(u=2x-30^\\circ\\)، ثم أوجد جميع الحلول قبل الرجوع إلى \\(x\\).</p>',
        tipEn: 'When proving trig identities, start from the more complex side (LHS or RHS) and never manipulate both sides simultaneously as an assumed equality.',
        tipAr: 'عند إثبات متطابقة مثلثية ابدأ بالطرف الأكثر تعقيداً حتى تصل للطرف الآخر دون التعامل معهما كمعادلة مفترضة.',
        trapEn: 'Never cancel \\(\\sin x\\) or \\(\\cos x\\) across an equation (you lose roots where it equals 0); factor it out instead. Also verify calculator RAD vs DEG mode.',
        trapAr: 'لا تقسم طرفي معادلة على \\(\\sin x\\) أو \\(\\cos x\\) فتفقد الحلول الصفرية؛ بل استخرجه عاملاً مشتركاً.'
      },
      {
        id: 'aqaas-u6', domain: 'Exponentials & Logs',
        titleEn: 'Exponentials & Logarithms', titleAr: 'الدوال الأسية واللوغاريتمات',
        shortEn: 'Logs & Exponentials', shortAr: 'الأسية واللوغاريتمات',
        explorer: {
          mode: 'linear_law', titleEn: 'Logarithmic Linearisation & Decay Lab', titleAr: 'مختبر التحويل الخطي اللوغاريتمي والنمو الأسي',
          s0LabelEn: 'Initial Value A', s0LabelAr: 'القيمة الابتدائية A', s0Min: 1, s0Max: 5, s0Val: 2, s0Step: 0.5,
          s1LabelEn: 'Growth Rate k', s1LabelAr: 'معدل النمو k', s1Min: -0.6, s1Max: 0.8, s1Val: 0.4, s1Step: 0.1,
          r0En: 'ln(A) Intercept', r0Ar: 'المقطع ln(A)', r1En: 'Slope k', r1Ar: 'الميل k', r2En: 'Behavior', r2Ar: 'السلوك',
          promptEn: 'Set k > 0 to observe exponential growth mapping to a positive-slope straight line in log space.',
          promptAr: 'اجعل k > 0 لملاحظة تحوّل النمو الأسي إلى خط مستقيم بميل موجب في الفضاء اللوغاريتمي.'
        },
        cards: [
          ['Logarithm Laws', 'قوانين اللوغاريتمات', '\\(\\log(xy)=\\log x+\\log y\\), \\(\\log(x/y)=\\log x-\\log y\\), \\(\\log(x^k)=k\\log x\\).', '\\(\\log(xy)=\\log x+\\log y\\)، \\(\\log(x/y)=\\log x-\\log y\\)، \\(\\log(x^k)=k\\log x\\).'],
          ['Derivative of e^(kx)', 'مشتقة الدالة الأسية', '\\(\\frac{\\mathrm{d}}{\\mathrm{d}x}(Ae^{kx}) = kAe^{kx}\\) — rate is proportional to current value.', '\\(\\frac{\\mathrm{d}}{\\mathrm{d}x}(Ae^{kx}) = kAe^{kx}\\) حيث المعدل يتناسب طردياً مع القيمة.'],
          ['Power Law Linearisation', 'الخطي لقانون القوة', '\\(y = ax^n \\implies \\log y = n\\log x + \\log a\\) (slope \\(n\\), intercept \\(\\log a\\)).', '\\(y=ax^n \\implies \\log y = n\\log x + \\log a\\) بميل \\(n\\) ومقطع \\(\\log a\\).'],
          ['Exponential Linearisation', 'الخطي للدالة الأسية', '\\(y = ab^x \\implies \\log y = (\\log b)x + \\log a\\) (slope \\(\\log b\\), intercept \\(\\log a\\)).', '\\(y=ab^x \\implies \\log y = (\\log b)x + \\log a\\) بميل \\(\\log b\\) ومقطع \\(\\log a\\).']
        ],
        defEn: '<p>The natural exponential \\(y = e^x\\) and natural logarithm \\(y = \\ln x\\) are inverse functions (\\(e^{\\ln x} = x\\) for \\(x>0\\), \\(\\ln(e^x)=x\\)). Logarithms linearise experimental data obeying power laws or exponential growth/decay so gradient and intercept recover exact parameters.</p>',
        defAr: '<p>تمثّل الدالة الأسية الطبيعية \\(e^x\\) واللوغاريتم الطبيعي \\(\\ln x\\) دالتين عكسيتين. وتُستخدم اللوغاريتمات لتحويل العلاقات الأسية وعلاقات القوة إلى خطوط مستقيمة لاستخلاص الثوابت من الميل والمقطع.</p>',
        thmEn: '<p><strong>Domain Filtering for Log Equations:</strong> Always substitute candidate roots back into the <em>original</em> logarithmic equation before combining logs; any root making an argument \\(\\le 0\\) is extraneous and must be rejected explicitly.</p>',
        thmAr: '<p><strong>التحقق من مجال اللوغاريتم:</strong> عوّض الحلول الناتجة في المعادلة الأصلية دائماً، وارفض أي قيمة تجعل ما داخل اللوغاريتم سالباً أو صفراً.</p>',
        tipEn: 'When converting a vertical intercept \\(c = \\log_{10} a\\) back to \\(a\\), compute \\(a = 10^c\\) (or \\(e^c\\) when using \\(\\ln\\)).',
        tipAr: 'عند إيجاد الثابت \\(a\\) من المقطع الرأسي \\(c = \\log_{10} a\\) احسب \\(a = 10^c\\) (أو \\(e^c\\) للوغاريتم الطبيعي).',
        trapEn: 'Never rewrite \\(\\log(x + y)\\) as \\(\\log x + \\log y\\) — and do not confuse \\((\\ln x)^2\\) with \\(2\\ln x = \\ln(x^2)\\).',
        trapAr: 'لا تفك \\(\\log(x+y)\\) إلى \\(\\log x + \\log y\\)، ولا تخلط بين \\((\\ln x)^2\\) و \\(2\\ln x\\).'
      },
      {
        id: 'aqaas-u7', domain: 'AS Calculus',
        titleEn: 'AS Differentiation & Integration', titleAr: 'التفاضل والتكامل للمستوى AS',
        shortEn: 'AS Calculus', shortAr: 'التفاضل والتكامل AS',
        explorer: {
          mode: 'tangent_normal', titleEn: 'Tangent, Normal & Stationary Point Lab', titleAr: 'مختبر المماس والعمودي والنقاط الحرجة',
          s0LabelEn: 'Point x₀', s0LabelAr: 'النقطة x₀', s0Min: -2.2, s0Max: 2.2, s0Val: 1.0, s0Step: 0.2,
          s1LabelEn: 'Curve Param k', s1LabelAr: 'معامل المنحنى k', s1Min: 0.5, s1Max: 2.5, s1Val: 1.5, s1Step: 0.5,
          r0En: 'Tangent m', r0Ar: 'ميل المماس', r1En: 'Normal m⊥', r1Ar: 'ميل العمودي', r2En: 'Curvature', r2Ar: 'التقعر',
          promptEn: 'Slide x₀ near a local extremum where tangent gradient approaches 0.',
          promptAr: 'حرّك x₀ نحو النقطة الحرجة حيث يقترب ميل المماس من الصفر.'
        },
        cards: [
          ['First Principles', 'المبادئ الأولية', '\\(f\'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}\\) for integer powers.', '\\(f\'(x) = \\lim_{h\\to 0}\\frac{f(x+h)-f(x)}{h}\\) للقوى الصحيحة.'],
          ['Stationary Classification', 'تصنيف النقاط الحرجة', '\\(f\'(a)=0\\): min if \\(f\'\'(a)>0\\), max if \\(f\'\'(a)<0\\); test sign change if \\(f\'\'(a)=0\\).', 'عند \\(f\'(a)=0\\): صغرى إذا \\(f\'\'(a)>0\\) وعظمى إذا \\(f\'\'(a)<0\\).'],
          ['Power-Rule Integration', 'تكامل القوى', '\\(\\int ax^n\\,\\mathrm{d}x = \\frac{ax^{n+1}}{n+1} + c\\) for \\(n \\neq -1\\).', '\\(\\int ax^n\\,\\mathrm{d}x = \\frac{ax^{n+1}}{n+1} + c\\) بشرط \\(n \\neq -1\\).'],
          ['Signed Area Split', 'تقسيم المساحات', 'Split definite integrals at real \\(x\\)-intercepts and sum absolute values to find total geometric area.', 'قسّم التكامل عند أصفار الدالة واجمع القيم المطلقة للمساحات.']
        ],
        defEn: '<p>AS Calculus covers differentiation from first principles, power-rule tangents/normals, increasing/decreasing intervals, optimisation with constraint substitution, indefinite integration with \\(+c\\), and definite areas bounded by curves and lines.</p>',
        defAr: '<p>يتناول التفاضل والتكامل لـ AS الاشتقاق من المبادئ الأولية والمماسات والعموديات وفترات التزايد والتناقص ومسائل القيم القصوى والتكامل غير المحدد والمحدد وحساب المساحات المحصورة.</p>',
        thmEn: '<p><strong>Fundamental Theorem &amp; Optimisation Proof:</strong> Definite area between upper \\(y_1(x)\\) and lower \\(y_2(x)\\) on \\([a,b]\\) is \\(\\int_a^b (y_1 - y_2)\\,\\mathrm{d}x\\). In optimisation problems, always verify the nature of the stationary point using \\(\\frac{\\mathrm{d}^2A}{\\mathrm{d}x^2}\\) to earn the final mark.</p>',
        thmAr: '<p><strong>المساحة بين منحنيين وإثبات القيم القصوى:</strong> المساحة هي تكامل الفرق بين المنحنى العلوي والسفلي، ويلزم التحقق بالمشتقة الثانية لتصنيف القيمة القصوى.</p>',
        tipEn: 'When differentiating from first principles, expand \\((x+h)^n\\) completely, cancel all non-\\(h\\) terms, factor out \\(h\\), cancel \\(h\\), and state "as \\(h \\to 0\\)".',
        tipAr: 'في الاشتقاق من المبادئ الأولية اذكر صراحةً خطوة أخذ النهاية عندما \\(h \\to 0\\) بعد اختصار \\(h\\).',
        trapEn: 'Never forget the constant of integration \\(+c\\) in indefinite integrals, and never integrate across an \\(x\\)-intercept when total geometric area is requested.',
        trapAr: 'لا تنسَ ثابت التكامل \\(+c\\)، ولا تحسب المساحة الكلية بتكامل واحد يعبر نقطة تقاطع مع محور السينات.'
      },
      {
        id: 'aqaas-u8', domain: 'AS Stats & Mech',
        titleEn: 'AS Statistics & Mechanics', titleAr: 'الإحصاء والميكانيكا للمستوى AS',
        shortEn: 'AS Stats & Mech', shortAr: 'إحصاء وميكانيكا AS',
        explorer: {
          mode: 'binomial', titleEn: 'Binomial Distribution & Hypothesis Test Lab', titleAr: 'مختبر التوزيع ذي الحدين واختبار الفرضيات',
          s0LabelEn: 'Trials n', s0LabelAr: 'عدد المحاولات n', s0Min: 4, s0Max: 12, s0Val: 10, s0Step: 1,
          s1LabelEn: 'Success Prob p', s1LabelAr: 'احتمال النجاح p', s1Min: 0.1, s1Max: 0.9, s1Val: 0.4, s1Step: 0.05,
          r0En: 'Mean np', r0Ar: 'المتوسط np', r1En: 'SD √(npq)', r1Ar: 'الانحراف', r2En: 'Mode', r2Ar: 'المنوال',
          promptEn: 'Adjust n and p to produce a symmetric distribution centered at mean = 5.',
          promptAr: 'اضبط n و p لإنتاج توزيع متماثل متوسطه يساوي 5.'
        },
        cards: [
          ['Binomial Distribution', 'التوزيع ذو الحدين', '\\(X \\sim B(n, p)\\): \\(E(X)=np\\), \\(\\mathrm{Var}(X)=np(1-p)\\).', '\\(X \\sim B(n,p)\\) بمتوسط \\(np\\) وتباين \\(np(1-p)\\).'],
          ['Hypothesis Test Rule', 'قاعدة اختبار الفرضيات', 'State \\(H_0, H_1\\), significance level \\(\\alpha\\) (halved for two-tail), compare \\(p\\)-value, conclude in context.', 'اكتب الفرضيتين ومستوى المعنوية وقارن الاحتمال ثم استنتج في سياق المسألة.'],
          ['SUVAT Equations', 'معادلات الحركة المنتظمة', '\\(v=u+at\\), \\(s=ut+\\frac{1}{2}at^2\\), \\(v^2=u^2+2as\\), \\(s=\\frac{u+v}{2}t\\).', '\\(v=u+at\\) و \\(s=ut+\\frac{1}{2}at^2\\) و \\(v^2=u^2+2as\\).'],
          ['Newton’s 2nd Law & Pulleys', 'قانون نيوتن الثاني والبكرات', '\\(F_{\\text{net}} = ma\\); model each connected particle separately with equal string tension \\(T\\).', '\\(F_{\\text{net}}=ma\\) واكتب معادلة كل جسم متصل على حدة بالشد نفسه \\(T\\).']
        ],
        defEn: '<p>AS Statistics combines sampling methods, Large Data Set awareness (UK 7356), mean/standard deviation, histograms, probability, and Binomial hypothesis testing. AS Mechanics covers variable-acceleration calculus (\\(v=\\dot{s}, a=\\dot{v}\\)), constant-acceleration SUVAT equations, and Newton’s laws with connected particles.</p>',
        defAr: '<p>يجمع إحصاء AS بين طرق المعاينة ومقاييس النزعة والتشتت والتوزيع ذي الحدين واختبار الفرضيات. بينما تشمل الميكانيكا الحركة المتغيرة بالتفاضل والتكامل ومعادلات SUVAT وقوانين نيوتن والبكرات.</p>',
        thmEn: '<p><strong>Two-Tailed Significance Threshold:</strong> For a two-tailed Binomial test at 5% significance, allocate at most \\(2.5\\%\\) to each tail independently. Never claim "there is proof that \\(H_0\\) is true" — write "insufficient evidence to reject \\(H_0\\)" in the scenario’s exact context.</p>',
        thmAr: '<p><strong>اختبار الفرضيات ذو الطرفين:</strong> عند مستوى معنوية 5% يُخصص 2.5% لكل طرف على حدة، وتُصاغ النتيجة بعبارة "لا توجد أدلة كافية لرفض \\(H_0\\)" ضمن سياق المسألة.</p>',
        tipEn: 'In connected-particle pulley problems, take acceleration \\(a\\) as positive in the direction of motion for BOTH bodies so tension \\(T\\) cancels cleanly when adding the two equations.',
        tipAr: 'في مسائل البكرات اجعل اتجاه الحركة هو الاتجاه الموجب لكلا الجسمين ليُلغى الشد \\(T\\) مباشرةً عند الجمع.',
        trapEn: 'When integrating velocity to find total <em>distance</em> (not displacement), find when \\(v(t)=0\\) and integrate each interval separately using absolute values.',
        trapAr: 'لإيجاد المسافة الكلية (وليس الإزاحة) من دالة السرعة أوجد لحظات السكون \\(v(t)=0\\) واجمع القيم المطلقة للمسافات.'
      }
    ]
  },

  aqaa2: {
    id: 'aqaa2',
    code: '7357 · 9660 · 9760',
    prefix: 'AQA_A2_Math',
    level: 'Advanced',
    color: '#6d28d9',
    icon: '∫',
    examBoard: 'AQA & OxfordAQA International Examinations',
    tagClass: 'ig-tag',
    badgeClass: 'ig-wt',
    trackBadge: 'AQA A2',
    titleEn: 'GCE AQA A2 / A-Level Math (7357 · 9660 · 9760)',
    titleAr: 'رياضيات AQA وأوكسفورد AQA للمستوى المتقدم A-Level / A2 (7357 · 9660 · 9760)',
    subEn: 'Complete UK GCE AQA A-level Mathematics (7357 Papers 1–3: Pure, Mechanics & Statistics + LDS) plus OxfordAQA International A2 (9660 P2/S2/M2 & revised 9760 Units 4–6: P3, P4 & M1/S1/M2/S2): 8 chapters, 9 interactive labs, 80 IX activities, 45 flashcards, and 1,440 verified questions.',
    subAr: 'المنهج الشامل لرياضيات AQA البريطانية A-level (7357 الأوراق 1–3) وأوكسفورد AQA الدولية A2 (9660 الوحدات P2 و S2 و M2 و9760 المعدّل الوحدات 4–6): 8 فصول متكاملة، 9 مختبرات تفاعلية، 80 نشاطاً، 45 بطاقة، وبنك من 1,440 سؤالاً محققاً.',
    eyebrowEn: 'AQA A-LEVEL 7357 · OXFORDAQA A2 9660 & REVISED 9760',
    eyebrowAr: 'AQA A-LEVEL 7357 · أوكسفورد AQA A2 9660 و9760 المعدّل',
    scopeEn: '<strong>Both UK GCE AQA A-Level &amp; OxfordAQA International A2 Covered:</strong> UK 7357 (P1 Pure, P2 Pure &amp; Mech, P3 Pure &amp; Stats + LDS; 3 × 2h, 100m each), OxfordAQA 9660 A2 (final A2 resit Nov 2028; Unit P2 Pure 2h 30m/120m + S2/M2 90m/80m), and Revised OxfordAQA 9760 A2 (first A2 exams Jan 2029; Unit 4 Pure 3, Unit 5 Pure 4, Unit 6 Option M1/S1/M2/S2; 3 × 75 min, 60m each, Calc allowed).',
    scopeAr: '<strong>تغطية كاملة لـ AQA A-level البريطانية وأوكسفورد AQA A2 الدولية:</strong> اختبار 7357 (3 أوراق × ساعتان × 100 درجة)، و9660 الدولي (آخر إعادة نوفمبر 2028؛ P2 ساعتان ونصف/120 درجة + S2/M2)، و9760 المعدّل (أول امتحان يناير 2029؛ 3 وحدات × 75 د × 60 درجة: بحتة 3 وبحتة 4 واختيار M1/S1/M2/S2).',
    tags: ['AQA 7357', 'OxfordAQA 9660', 'OxfordAQA 9760', 'A2 Pure', 'Differential Equations', 'Projectiles', 'Normal Tests'],
    stats: [
      { label: bi('Specifications', 'المواصفات الرسمية'), value: bi('UK 7357 · 9660 · Revised 9760', '7357 البريطانية · 9660 · 9760') },
      { label: bi('Chapters & Labs', 'الفصول والمختبرات'), value: bi('8 Chapters · 9 Canvas Labs', '8 فصول · 9 مختبرات تفاعلية') },
      { label: bi('Verified Bank', 'بنك الأسئلة المحقق'), value: bi('1,440 Items (96 M1/A1 FRQs)', '1,440 سؤالاً (96 مسألة مهيكلة)') },
      { label: bi('Practice & Exports', 'التدريبات والكتب'), value: bi('32 PDFs · 2 Books · 20 Exams', '32 ملف PDF · كتابان · 20 اختباراً') }
    ],
    officialLinks: [
      {
        label: bi('AQA UK A-level Mathematics (7357) Specification', 'مواصفة AQA البريطانية A-level الرياضيات (7357)'),
        url: 'https://www.aqa.org.uk/subjects/mathematics/a-level/mathematics-7357',
        note: bi('3 papers × 2 hours × 100 marks (P1 Pure · P2 Pure & Mech · P3 Pure & Stats + Large Data Set)', '3 أوراق × ساعتان × 100 درجة (بحتة · بحتة وميكانيكا · بحتة وإحصاء)')
      },
      {
        label: bi('OxfordAQA International A2 Mathematics (9660)', 'مواصفة أوكسفورد AQA الدولية A2 (9660)'),
        url: 'https://www.oxfordaqa.com/qualifications/international-as-and-a-level-mathematics/',
        note: bi('Unit P2 Pure (2h 30m · 120m) + S2 Statistics or M2 Mechanics (90m · 80m) · Final resit Nov 2028', 'الوحدة P2 (ساعتان ونصف · 120 درجة) + S2 أو M2 (90 د · 80 درجة) · آخر إعادة نوفمبر 2028')
      },
      {
        label: bi('Revised OxfordAQA International A2 Mathematics (9760)', 'مواصفة أوكسفورد AQA المعدّلة A2 (9760)'),
        url: 'https://www.oxfordaqa.com/qualifications/international-as-and-a-level-mathematics-9760/',
        note: bi('First A2 exams Jan 2029 · Unit 4 Pure 3, Unit 5 Pure 4, Unit 6 Option (M1/S1/M2/S2) · 3 × 75 min × 60m', 'أول امتحان A2 يناير 2029 · 3 وحدات × 75 دقيقة × 60 درجة لكل وحدة')
      }
    ],
    testGen: {
      hasFullExam: true,
      examTitle: 'AQA A-level 7357 — Paper 1 (Pure)',
      sections: [
        'UK AQA 7357 Paper 1 Pure (2h · 100 marks)',
        'UK AQA 7357 Paper 2 Pure & Mechanics (2h · 100 marks)',
        'UK AQA 7357 Paper 3 Pure & Statistics + LDS (2h · 100 marks)',
        'OxfordAQA 9660 P2/S2/M2 & Revised 9760 Units 4–6'
      ],
      introEn: 'Launch timed A2 / A-level Mathematics simulations aligned strictly to UK GCE AQA 7357, OxfordAQA 9660, and Revised OxfordAQA 9760 (Jan 2029 format).',
      introAr: 'ابدأ محاكاة موقّتة لاختبارات AQA A-level 7357 البريطانية وأوكسفورد AQA 9660 و9760 المعدّل (صيغة يناير 2029).',
      descEn: 'Calculator permitted on all A-level papers. Covers proof by contradiction, parametric calculus, differential equations, 3D vectors, Normal tests, projectiles, and moments.',
      descAr: 'الآلة الحاسبة مسموحة في جميع أوراق A2، مع البرهان بالتناقض والتكامل المتقدم والمعادلات التفاضلية والمتجهات ثلاثية الأبعاد والمقذوفات.',
      btnEn: 'Generate Full AQA 7357 Paper 1 ↻',
      btnAr: 'توليد ورقة AQA 7357 الأولى (بحتة) ↻',
      mins: 120,
      exams: [
        { examTitle: 'AQA A-level 7357 — Paper 1 (Pure)', examButtonLabel: bi('7357 Paper 1 (Pure · 120m) ↻', '7357 الورقة 1 (بحتة · 120 د) ↻') },
        { examTitle: 'AQA A-level 7357 — Paper 2 (Pure & Mech)', examButtonLabel: bi('7357 Paper 2 (Pure & Mech · 120m) ↻', '7357 الورقة 2 (بحتة وميكانيكا) ↻') },
        { examTitle: 'AQA A-level 7357 — Paper 3 (Pure & Stats)', examButtonLabel: bi('7357 Paper 3 (Pure & Stats · 120m) ↻', '7357 الورقة 3 (بحتة وإحصاء) ↻') },
        { examTitle: 'OxfordAQA 9660 — Unit P2 Pure (150m)', examButtonLabel: bi('9660 Unit P2 Pure (150m · 120m) ↻', '9660 الوحدة P2 بحتة (150 د) ↻') },
        { examTitle: 'OxfordAQA 9660 — Unit S2/M2 (90m)', examButtonLabel: bi('9660 Unit S2 / M2 (90m · 80m) ↻', '9660 الوحدة S2 أو M2 (90 د) ↻') },
        { examTitle: 'OxfordAQA 9760 (2029) — Unit 4 Pure 3 (75m)', examButtonLabel: bi('9760 Unit 4 Pure 3 (75m · 60m) ↻', '9760 المعدّل وحدة 4 بحتة 3 ↻') },
        { examTitle: 'OxfordAQA 9760 (2029) — Unit 5 Pure 4 (75m)', examButtonLabel: bi('9760 Unit 5 Pure 4 (75m · 60m) ↻', '9760 المعدّل وحدة 5 بحتة 4 ↻') },
        { examTitle: 'OxfordAQA 9760 (2029) — Unit 6 Opt (75m)', examButtonLabel: bi('9760 Unit 6 Option (75m · 60m) ↻', '9760 المعدّل وحدة 6 اختيارية ↻') }
      ]
    },
    syllabusRows: [
      ['1. Proof, Partial Fractions & Functions', 'Contradiction, modulus graphs, composites, inverses & partial fractions', '7357 · 9660 P2 · 9760 U4', 12],
      ['2. Parametric Curves & Series Expansions', 'Parametric equations, general binomial (1+x)^n & validity |x|<1', '7357 · 9660 P2 · 9760 U4', 12],
      ['3. Advanced Trigonometry', 'sec/cosec/cot, compound/double angles, R-harmonic form & small angles', '7357 · 9660 P2 · 9760 U4', 13],
      ['4. Advanced Differentiation', 'Chain/product/quotient, implicit, parametric, concavity & related rates', '7357 · 9660 P2 · 9760 U5', 13],
      ['5. Advanced Integration & Numerical Methods', 'Substitution, parts, partial fractions, ODEs, trapezium & Newton-Raphson', '7357 · 9660 P2 · 9760 U5', 13],
      ['6. 2D & 3D Vectors', '3D magnitude, lines (9660/9760), dot product, angles & equilibrium', '7357 · 9660 P2 · 9760 U5', 12],
      ['7. A2 Probability & Statistical Inference', 'Conditional probability, Normal distribution, sample-mean Z & correlation tests', '7357 P3 · 9660 S2 · 9760 U6', 12],
      ['8. A2 Mechanics & Dynamics', 'Moments, ladder equilibrium, friction, inclined planes & projectiles', '7357 P2 · 9660 M2 · 9760 U6', 13]
    ],
    bookMeta: {
      prepTitleEn: 'GCE AQA A2 / A-Level Math (7357 · 9660 · 9760) — Preparation Book (200 Qs)',
      prepTitleAr: 'رياضيات AQA وأوكسفورد AQA للمستوى A2 — كتاب التأسيس الشامل (200 سؤال)',
      prepDescEn: '8 full A2 chapters (Contradiction Proof, Parametric, R-Harmonic, Implicit/ODE Calculus, 3D Vectors, Normal Tests & Projectiles) + 200 unique MCQs.',
      prepDescAr: '8 فصول شاملة لمنهج 7357 و9660 و9760 المعدّل (البرهان بالتناقض والمعادلات التفاضلية والبارامترية والمقذوفات) مع 200 سؤال فريد.',
      examsTitleEn: 'GCE AQA A2 / A-Level Math — 20 Timed Practice Exams (800 Qs)',
      examsTitleAr: 'رياضيات AQA وأوكسفورد AQA للمستوى A2 — 20 اختباراً موقّتاً (800 سؤال)',
      examsDescEn: '10 UK AQA 7357 P1/P2/P3 papers + 10 OxfordAQA 9660/9760 A2 papers (40 disjoint MCQs each) with full keys & M1/A1 mark schemes.',
      examsDescAr: '10 نماذج لـ 7357 البريطانية و10 نماذج لأوكسفورد 9660/9760 (40 سؤالاً فريداً لكل نموذج) مع الحلول النموذجية.',
      durationMin: 120,
      badgePrepEn: 'Book 1 · 7357 / 9660 / 9760 Prep',
      badgePrepAr: 'الكتاب 1 · تأسيس 7357 و9660 و9760',
      badgeExamsEn: 'Book 2 · 20 Timed Exams',
      badgeExamsAr: 'الكتاب 2 · 20 اختباراً موقّتاً'
    },
    chapters: [
      {
        id: 'aqaa2-u1', domain: 'Functions & Partial Fractions',
        titleEn: 'Proof, Partial Fractions & Functions', titleAr: 'البرهان بالتناقض والكسور الجزئية والدوال',
        shortEn: 'Proof & Partial Frac', shortAr: 'الكسور الجزئية',
        hasMainFn: true,
        defaultMainFn: 'rational',
        explorer: {
          mode: 'pfrac', titleEn: 'Partial Fractions Decomposition & Asymptotes Lab', titleAr: 'مختبر تجزئة الكسور الجزئية وخطوط التقارب',
          s0LabelEn: 'Residue A (at x=−1)', s0LabelAr: 'البسط A عند x=−1', s0Min: -4, s0Max: 4, s0Val: 2, s0Step: 0.5,
          s1LabelEn: 'Residue B (at x=2)', s1LabelAr: 'البسط B عند x=2', s1Min: -4, s1Max: 4, s1Val: 1, s1Step: 0.5,
          r0En: 'y-intercept', r0Ar: 'المقطع الصادي', r1En: 'Pole Sum A+B', r1Ar: 'مجموع A+B', r2En: 'Asymptotes', r2Ar: 'المقاربات',
          promptEn: 'Adjust residues A and B so the combined curve has y-intercept equal to 1.5.',
          promptAr: 'اضبط A و B بحيث يساوي المقطع الصادي للمنحنى المجموع 1.5.'
        },
        cards: [
          ['Proof by Contradiction', 'البرهان بالتناقض', 'Assume negation (e.g., \\(\\sqrt{2}=p/q\\) coprime), deduce contradiction (both even), conclude original holds.', 'افترض نقيض العبارة، وتوصّل إلى تناقض منطقي، ثم استنتج صحة العبارة الأصلية.'],
          ['Repeated Factor Partial Frac', 'الكسور الجزئية المكررة', '\\(\\frac{P(x)}{(x-a)(x-b)^2} \\equiv \\frac{A}{x-a} + \\frac{B}{x-b} + \\frac{C}{(x-b)^2}\\).', '\\(\\frac{P(x)}{(x-a)(x-b)^2} \\equiv \\frac{A}{x-a}+\\frac{B}{x-b}+\\frac{C}{(x-b)^2}\\).'],
          ['Modulus Graphs & Inequalities', 'دوال ومتباينات القيمة المطلقة', 'For \\(y = |f(x)|\\), reflect parts below the \\(x\\)-axis upward; for \\(y=f(|x|)\\), copy right side to left.', 'في \\(|f(x)|\\) نعكس الجزء السالب لأعلى، وفي \\(f(|x|)\\) ننسخ اليمين إلى اليسار.'],
          ['Domain of Composite / Inverse', 'مجال التركيب والعكسية', 'Domain of \\(f^{-1}\\) equals Range of \\(f\\), and \\(f\\) must be one-to-one on its restricted domain.', 'مجال \\(f^{-1}\\) هو مدى \\(f\\)، ويشترط أن تكون \\(f\\) أحادية التناظر.']
        ],
        defEn: '<p>A2 Pure begins with proof by contradiction (irrationality of \\(\\sqrt{2}\\), infinitude of primes), improper algebraic division with partial fractions (distinct and repeated linear factors), modulus equations/inequalities, and restricted domains for composite and inverse functions.</p>',
        defAr: '<p>تبدأ البحتة في A2 بالبرهان بالتناقض والقسمة الجبرية للكسور غير الفعلية وتجزئة الكسور الجزئية (ذات العوامل المختلفة والمكررة) ومعادلات ومتباينات القيمة المطلقة ومجال الدالة العكسية.</p>',
        thmEn: '<p><strong>Improper Rational Fractions:</strong> Whenever \\(\\deg(\\text{numerator}) \\ge \\deg(\\text{denominator})\\), perform polynomial long division FIRST to obtain quotient \\(Q(x)\\) before decomposing the proper remainder into partial fractions.</p>',
        thmAr: '<p><strong>الكسور الكسرية غير الفعلية:</strong> متى كانت درجة البسط أكبر من أو تساوي درجة المقام فأجرِ القسمة المطولة أولاً قبل تجزئة الباقي إلى كسور جزئية.</p>',
        tipEn: 'When solving \\(|2x - 3| = |x + 5|\\), squaring both sides yields an exact quadratic with zero case-splitting omissions; when solving \\(|ax+b| = cx+d\\), ALWAYS check each root against \\(cx+d \\ge 0\\).',
        tipAr: 'عند حل معادلة فيها قيمة مطلقة في طرف واحد تحقق دائماً أن الطرف الآخر غير سالب لكل جذر ناتج.',
        trapEn: 'Omitting the intermediate \\(\\frac{B}{x-b}\\) term in repeated-factor partial fractions destroys the identity, and stating "inverse exists" without restricting a quadratic’s domain loses marks.',
        trapAr: 'إسقاط الحد \\(\\frac{B}{x-b}\\) عند وجود عامل مكرر يبطل المتطابقة.'
      },
      {
        id: 'aqaa2-u2', domain: 'Parametrics & Series',
        titleEn: 'Parametric Curves & Series Expansions', titleAr: 'المنحنيات البارامترية ومفكوك السلاسل',
        shortEn: 'Parametrics & Series', shortAr: 'البارامترية والسلاسل',
        explorer: {
          mode: 'cobweb', titleEn: 'Iterative Fixed-Point & Staircase Convergence Lab', titleAr: 'مختبر التقارب التكراري x_{n+1} = g(x_n)',
          s0LabelEn: 'Initial x₀', s0LabelAr: 'القيمة الابتدائية x₀', s0Min: 0.4, s0Max: 3.6, s0Val: 0.8, s0Step: 0.2,
          s1LabelEn: 'Gain Constant k', s1LabelAr: 'ثابت الدالة k', s1Min: 1.5, s1Max: 3.5, s1Val: 2.5, s1Step: 0.2,
          r0En: 'x₁', r0Ar: 'التكرار الأول x₁', r1En: 'x₄', r1Ar: 'التكرار الرابع x₄', r2En: 'Convergence', r2Ar: 'حالة التقارب',
          promptEn: 'Adjust x₀ and k to inspect staircase vs cobweb convergence toward y = x.',
          promptAr: 'اضبط x₀ و k لمشاهدة تقارب المخطط العنكبوتي نحو المستقيم y = x.'
        },
        cards: [
          ['General Binomial', 'ذات الحدين للأسس العامة', '\\((1+x)^n = 1 + nx + \\frac{n(n-1)}{2!}x^2 + \\cdots\\) valid for \\(|x| < 1\\).', '\\((1+x)^n = 1+nx+\\frac{n(n-1)}{2!}x^2+\\cdots\\) صالح عندما \\(|x|<1\\).'],
          ['Scaled Factor Extraction', 'إخراج المعامل قبل الفك', '\\((a+bx)^n = a^n\\left(1 + \\frac{b}{a}x\\right)^n\\), valid strictly for \\(|x| < |a/b|\\).', '\\((a+bx)^n = a^n(1+\\frac{b}{a}x)^n\\) صالح عندما \\(|x|<|a/b|\\).'],
          ['Trig Parametric Elimination', 'إلغاء الوسيط المثلثي', 'Isolate \\(\\cos t, \\sin t\\) and apply \\(\\cos^2 t + \\sin^2 t = 1\\) to get the Cartesian ellipse/circle.', 'اعزل \\(\\cos t, \\sin t\\) وطبّق المتطابقة للحصول على المعادلة الديكارتية.'],
          ['Combined Validity Interval', 'فترة الصلاحية المشتركة', 'For partial fractions expanded separately, take the <em>intersection</em> (smallest radius) of validity intervals.', 'عند فك كسور جزئية منفصلة خذ تقاطع فترتي الصلاحية (الأصغر).']
        ],
        defEn: '<p>This unit converts between parametric forms \\((x(t), y(t))\\) and Cartesian equations (with exact restricted domains/ranges), expands rational and radical expressions using Newton’s generalised binomial series for \\(n \\in \\mathbb{Q}\\), and analyses arithmetic/geometric series modelling.</p>',
        defAr: '<p>يغطي الفصل التحويل بين المعادلات البارامترية والديكارتية وتحديد المجال والمدى، ومفكوك ذات الحدين المعمم للأسس النسبية والسالبة، ونمذجة المتسلسلات.</p>',
        thmEn: '<p><strong>Intersection of Validity Radii:</strong> If \\(f(x) = \\frac{A}{2+x} + \\frac{B}{1-3x}\\), the first series converges for \\(|x|<2\\) and the second for \\(|x|<\\frac{1}{3}\\); the full expansion is valid ONLY for \\(|x| < \\frac{1}{3}\\).</p>',
        thmAr: '<p><strong>تقاطع فترات التقارب:</strong> تكون صلاحية المفكوك الكلي للكسور الجزئية هي تقاطع فترات الصلاحية أي أصغر نصف قطر تقارب.</p>',
        tipEn: 'When multiplying a partial fraction numerator into \\(a^n(1+kx)^n\\), remember to factor \\(a^n\\) with the NEGATIVE or FRACTIONAL exponent applied to \\(a\\) too (e.g., \\((4-x)^{-1/2} = \\frac{1}{2}(1-\\frac{x}{4})^{-1/2}\\)).',
        tipAr: 'عند إخراج الثابت \\(a\\) خارج القوس لا تنسَ رفع \\(a\\) إلى الأس السالب أو الكسري \\(n\\).',
        trapEn: 'Stating \\(|x| < 1\\) for \\((1 - 3x)^{-2}\\) instead of \\(|x| < \\frac{1}{3}\\) is the single most common A2 Series mark loss.',
        trapAr: 'كتابة \\(|x|<1\\) بدلاً من \\(|x|<\\frac{1}{3}\\) عند فك \\((1-3x)^{-2}\\) من أكثر الأخطاء شيوعاً.'
      },
      {
        id: 'aqaa2-u3', domain: 'Advanced Trigonometry',
        titleEn: 'Advanced Trigonometry', titleAr: 'حساب المثلثات المتقدم والصيغة التوافقية',
        shortEn: 'Advanced Trig', shortAr: 'المثلثات المتقدم',
        explorer: {
          mode: 'harmonic', titleEn: 'Harmonic Addition R cos(θ − α) Lab', titleAr: 'مختبر الصيغة التوافقية R cos(θ − α)',
          s0LabelEn: 'a (cos coeff)', s0LabelAr: 'معامل a للجتا', s0Min: 1, s0Max: 5, s0Val: 3, s0Step: 0.5,
          s1LabelEn: 'b (sin coeff)', s1LabelAr: 'معامل b للجيب', s1Min: 1, s1Max: 5, s1Val: 4, s1Step: 0.5,
          r0En: 'Amplitude R', r0Ar: 'السعة R', r1En: 'Phase α (°)', r1Ar: 'طور الإزاحة α', r2En: 'Max / Min', r2Ar: 'العظمى والصغرى',
          promptEn: 'Set a = 3 and b = 4 to confirm the classic harmonic amplitude R = 5.',
          promptAr: 'اضبط a = 3 و b = 4 للتحقق من السعة التوافقية R = 5.'
        },
        cards: [
          ['Reciprocal Identities', 'المتطابقات المقلوبة', '\\(1+\\tan^2\\theta \\equiv \\sec^2\\theta\\) and \\(1+\\cot^2\\theta \\equiv \\csc^2\\theta\\).', '\\(1+\\tan^2\\theta \\equiv \\sec^2\\theta\\) و \\(1+\\cot^2\\theta \\equiv \\csc^2\\theta\\).'],
          ['Double-Angle Formulas', 'صيغ ضعف الزاوية', '\\(\\cos 2A \\equiv \\cos^2 A - \\sin^2 A \\equiv 2\\cos^2 A - 1 \\equiv 1 - 2\\sin^2 A\\).', '\\(\\cos 2A \\equiv 2\\cos^2 A-1 \\equiv 1-2\\sin^2 A\\).'],
          ['Harmonic R-Form', 'الصيغة التوافقية R', '\\(a\\cos\\theta + b\\sin\\theta = R\\cos(\\theta - \\alpha)\\) where \\(R=\\sqrt{a^2+b^2},\\, \\tan\\alpha = b/a\\).', '\\(a\\cos\\theta+b\\sin\\theta = R\\cos(\\theta-\\alpha)\\) حيث \\(R=\\sqrt{a^2+b^2}\\).'],
          ['Small-Angle Limits', 'تقريب الزوايا الصغيرة', 'For small \\(\\theta\\) in radians: \\(\\sin\\theta \\approx \\theta\\), \\(\\tan\\theta \\approx \\theta\\), \\(\\cos\\theta \\approx 1-\\frac{\\theta^2}{2}\\).', 'للزوايا الصغيرة بالراديان: \\(\\sin\\theta \\approx \\theta\\) و \\(\\tan\\theta \\approx \\theta\\) و \\(\\cos\\theta \\approx 1-\\frac{\\theta^2}{2}\\).']
        ],
        defEn: '<p>A2 Trigonometry extends to reciprocal functions (\\(\\sec, \\csc, \\cot\\)), inverse functions (\\(\\arcsin, \\arccos, \\arctan\\)) with principal domains/ranges, compound/double-angle identities, harmonic transformation \\(R\\cos(\\theta - \\alpha)\\), and small-angle radian approximations.</p>',
        defAr: '<p>يشمل المثلثات المتقدم الدوال المقلوبة والدوال العكسية ومجالاتها الرئيسة ومتطابقات مجموع وضعف الزاوية والصيغة التوافقية \\(R\\cos(\\theta-\\alpha)\\) وتقريبات الزوايا الصغيرة بالراديان.</p>',
        thmEn: '<p><strong>Extrema of Harmonic Combinations:</strong> Since \\(-1 \\le \\cos(\\theta-\\alpha) \\le 1\\), the expression \\(a\\cos\\theta + b\\sin\\theta\\) attains exact maximum \\(+R\\) at \\(\\theta = \\alpha\\) and minimum \\(-R\\) at \\(\\theta = \\alpha + 180^\\circ\\) (or \\(\\alpha + \\pi\\)).</p>',
        thmAr: '<p><strong>القيم القصوى للصيغة التوافقية:</strong> تبلغ العبارة \\(a\\cos\\theta+b\\sin\\theta\\) قيمتها العظمى \\(+R\\) عندما \\(\\theta=\\alpha\\) والصغرى \\(-R\\) عند \\(\\theta=\\alpha+\\pi\\).</p>',
        tipEn: 'When solving \\(\\int \\cos^2 x\\,\\mathrm{d}x\\) or \\(\\int \\sin^2 x\\,\\mathrm{d}x\\), immediately substitute the double-angle identity \\(\\frac{1}{2}(1 \\pm \\cos 2x)\\).',
        tipAr: 'لمكاملة \\(\\sin^2 x\\) أو \\(\\cos^2 x\\) استبدلها فوراً بصيغة ضعف الزاوية \\(\\frac{1}{2}(1 \\pm \\cos 2x)\\).',
        trapEn: 'Small-angle approximations hold strictly in RADIANS, and expanding \\(\\cos 2\\theta\\) inside \\(1 - \\cos 2\\theta\\) requires full sign brackets.',
        trapAr: 'تقريب الزوايا الصغيرة صالح بالراديان فقط، وليس بالدرجات.'
      },
      {
        id: 'aqaa2-u4', domain: 'Advanced Differentiation',
        titleEn: 'Advanced Differentiation', titleAr: 'الاشتقاق المتقدم والضمني والبارامتري',
        shortEn: 'Adv. Differentiation', shortAr: 'الاشتقاق المتقدم',
        explorer: {
          mode: 'slopefield', titleEn: 'Gradient Field & Concavity Dynamics Lab', titleAr: 'مختبر حقل الميول والتقعر ونقاط الانقلاب',
          s0LabelEn: 'Initial Height y₀', s0LabelAr: 'القيمة الابتدائية y₀', s0Min: 0.4, s0Max: 3.6, s0Val: 1.2, s0Step: 0.2,
          s1LabelEn: 'Rate Parameter k', s1LabelAr: 'معامل المعدل k', s1Min: 0.2, s1Max: 1.2, s1Val: 0.6, s1Step: 0.1,
          r0En: 'Initial Slope', r0Ar: 'الميل الابتدائي', r1En: 'Inflection y', r1Ar: 'نقطة الانقلاب', r2En: 'Concavity', r2Ar: 'التقعر',
          promptEn: 'Adjust y₀ and k to inspect where solution curves switch from concave up to concave down.',
          promptAr: 'اضبط y₀ و k لاستكشاف تحوّل التقعر من أعلى إلى أسفل.'
        },
        cards: [
          ['Product & Quotient Rules', 'قاعدتا الضرب والقسمة', '\\((uv)\' = u\'v + uv\'\\); \\((u/v)\' = \\frac{u\'v - uv\'}{v^2}\\).', '\\((uv)\' = u\'v+uv\'\\) و \\((u/v)\' = \\frac{u\'v-uv\'}{v^2}\\).'],
          ['Implicit Differentiation', 'الاشتقاق الضمني', 'Differentiate \\(y\\)-terms with respect to \\(x\\) by multiplying by \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x}\\) (e.g., \\(\\frac{\\mathrm{d}}{\\mathrm{d}x}(xy) = y + x\\frac{\\mathrm{d}y}{\\mathrm{d}x}\\)).', 'اضرب مشتقة أي حد يحوي \\(y\\) في \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x}\\).'],
          ['Parametric Gradient', 'المشتقة البارامترية', '\\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = \\frac{\\mathrm{d}y/\\mathrm{d}t}{\\mathrm{d}x/\\mathrm{d}t}\\); vertical tangents occur where \\(\\frac{\\mathrm{d}x}{\\mathrm{d}t}=0\\).', '\\(\\frac{\\mathrm{d}y}{\\mathrm{d}x}=\\frac{\\mathrm{d}y/\\mathrm{d}t}{\\mathrm{d}x/\\mathrm{d}t}\\).'],
          ['Related Rates Chain', 'المعدلات الزمنية المرتبطة', '\\(\\frac{\\mathrm{d}V}{\\mathrm{d}t} = \\frac{\\mathrm{d}V}{\\mathrm{d}r} \\cdot \\frac{\\mathrm{d}r}{\\mathrm{d}t}\\), checking inflow minus outflow signs.', '\\(\\frac{\\mathrm{d}V}{\\mathrm{d}t}=\\frac{\\mathrm{d}V}{\\mathrm{d}r}\\cdot\\frac{\\mathrm{d}r}{\\mathrm{d}t}\\) مع مراقبة إشارات الزيادة والنقصان.']
        ],
        defEn: '<p>A2 Differentiation masters the chain, product, and quotient rules across exponentials (\\(a^x\\)), logarithms, and all six trig functions (radians), alongside implicit curves, parametric derivatives, convexity/concavity, points of inflection, and connected rates of change.</p>',
        defAr: '<p>يغطي هذا الفصل قواعد السلسلة والضرب والقسمة للدوال الأسية واللوغاريتمية والمثلثية الست بالراديان، إضافة إلى الاشتقاق الضمني والبارامتري والتقعر ونقاط الانقلاب والمعدلات المرتبطة.</p>',
        thmEn: '<p><strong>Point of Inflection Criterion:</strong> A point is a point of inflection ONLY if the concavity changes sign (i.e., \\(f\'\'(x)\\) changes sign across \\(x=c\\)). Simply solving \\(f\'\'(c)=0\\) is necessary but NOT sufficient (counterexample: \\(y=x^4\\) at \\(x=0\\)).</p>',
        thmAr: '<p><strong>شرط نقطة الانقلاب:</strong> يلزم تغيّر إشارة المشتقة الثانية \\(f\'\'(x)\\) حول النقطة \\(c\\)، ولا يكفي انعدامها وحده (مثال مضاد: \\(y=x^4\\) عند الصفر).</p>',
        tipEn: 'Differentiate \\(a^x\\) cleanly as \\(a^x \\ln a\\), and convert \\(\\ln(f(x))\\) products/quotients into sums/differences via log laws BEFORE differentiating.',
        tipAr: 'مشتقة \\(a^x\\) هي \\(a^x\\ln a\\)، واستخدم قوانين اللوغاريتم لتبسيط \\(\\ln(f(x))\\) قبل الاشتقاق.',
        trapEn: 'Do not forget the factor \\(y\'\\) when differentiating \\(y\\)-terms implicitly or the product rule on cross-terms like \\(3x^2 y\\).',
        trapAr: 'لا تنسَ ضرب مشتقة \\(y\\) في \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x}\\) ولا تطبيق قاعدة الضرب على الحدود مثل \\(3x^2y\\).'
      },
      {
        id: 'aqaa2-u5', domain: 'Advanced Integration',
        titleEn: 'Advanced Integration & Numerical Methods', titleAr: 'التكامل المتقدم والطرق العددية والمعادلات التفاضلية',
        shortEn: 'Integration & ODEs', shortAr: 'التكامل والمعادلات',
        explorer: {
          mode: 'trapezium', titleEn: 'Trapezium Rule Quadrature & Concavity Error Lab', titleAr: 'مختبر قاعدة شبه المنحرف وخطأ التقعر',
          s0LabelEn: 'Subintervals n', s0LabelAr: 'عدد الفترات n', s0Min: 2, s0Max: 12, s0Val: 4, s0Step: 1,
          s1LabelEn: 'Curve Steepness', s1LabelAr: 'انحناء الدالة', s1Min: 0.4, s1Max: 1.6, s1Val: 1.0, s1Step: 0.2,
          r0En: 'Trapezium Tn', r0Ar: 'قيمة شبه المنحرف', r1En: 'Exact Integral', r1Ar: 'التكامل الدقيق', r2En: 'Error Sign', r2Ar: 'اتجاه الخطأ',
          promptEn: 'Increase subintervals n to 10 or more and observe the quadrature error shrinking toward zero.',
          promptAr: 'زد عدد الفترات n إلى 10 أو أكثر لملاحظة تقلص خطأ التقريب نحو الصفر.'
        },
        cards: [
          ['Integration by Parts', 'التكامل بالتجزئة', '\\(\\int u\\,\\frac{\\mathrm{d}v}{\\mathrm{d}x}\\,\\mathrm{d}x = uv - \\int v\\,\\frac{\\mathrm{d}u}{\\mathrm{d}x}\\,\\mathrm{d}x\\) (choose \\(u\\) via LIATE).', '\\(\\int u\\,dv = uv - \\int v\\,du\\) باختيار \\(u\\) وفق أولوية LIATE.'],
          ['Reverse Chain Log Form', 'صورة اللوغاريتم العكسية', '\\(\\int \\frac{f\'(x)}{f(x)}\\,\\mathrm{d}x = \\ln|f(x)| + c\\).', '\\(\\int \\frac{f\'(x)}{f(x)}\\,dx = \\ln|f(x)| + c\\).'],
          ['Newton–Raphson Method', 'طريقة نيوتن-رافسون', '\\(x_{n+1} = x_n - \\frac{f(x_n)}{f\'(x_n)}\\); fails at stationary points where \\(f\'(x_n)=0\\).', '\\(x_{n+1} = x_n - \\frac{f(x_n)}{f\'(x_n)}\\) وتفشل عندما \\(f\'(x_n)=0\\).'],
          ['Separable ODEs', 'المعادلات التفاضلية القابلة للفصل', 'Separate \\(\\int \\frac{1}{g(y)}\\,\\mathrm{d}y = \\int f(x)\\,\\mathrm{d}x\\) and solve for \\(+c\\) immediately from initial data.', 'افصل المتغيرات وكامل كل طرف ثم عوّض الشرط الابتدائي لإيجاد الثابت.']
        ],
        defEn: '<p>A2 Integration develops substitution, integration by parts, partial fractions, parametric area (\\(\\int y\\,\\frac{\\mathrm{d}x}{\\mathrm{d}t}\\,\\mathrm{d}t\\)), separable first-order ODEs, plus numerical techniques: sign-change bracketing, trapezium rule, fixed-point iteration, and Newton–Raphson root finding.</p>',
        defAr: '<p>يتناول التكامل المتقدم التعويض والتجزئة والكسور الجزئية والمساحات البارامترية والمعادلات التفاضلية القابلة للفصل، إضافة إلى الطرق العددية مثل قاعدة شبه المنحرف والتكرار ونيوتن-رافسون.</p>',
        thmEn: '<p><strong>Trapezium Over/Underestimate Test:</strong> On a concave-up curve (\\(f\'\'(x) > 0\\)), chords sit above the curve so the trapezium rule yields an <em>overestimate</em>. On a concave-down curve (\\(f\'\'(x) < 0\\)), chords sit below, giving an <em>underestimate</em>.</p>',
        thmAr: '<p><strong>اتجاه خطأ شبه المنحرف:</strong> عند التقعر لأعلى (\\(f\'\'>0\\)) يعطي التقدير قيمة أكبر من الدقيقة، وعند التقعر لأسفل (\\(f\'\'<0\\)) يعطي قيمة أصغر.</p>',
        tipEn: 'When integrating \\(\\int \\ln x\\,\\mathrm{d}x\\), set \\(u = \\ln x\\) and \\(\\frac{\\mathrm{d}v}{\\mathrm{d}x} = 1\\) to get \\(x\\ln x - x + c\\).',
        tipAr: 'لمكاملة \\(\\int \\ln x\\,dx\\) ضع \\(u=\\ln x\\) و \\(dv=1\\,dx\\) فتنتج \\(x\\ln x - x + c\\).',
        trapEn: 'When performing u-substitution on a definite integral, ALWAYS transform the limits \\(x \\to u\\) before evaluating; mixing old \\(x\\)-limits with \\(u\\) loses accuracy marks.',
        trapAr: 'عند التكامل المحدد بالتعويض حوّل حدي التكامل إلى المتغير الجديد \\(u\\) قبل التعويض.'
      },
      {
        id: 'aqaa2-u6', domain: '3D Vectors',
        titleEn: '2D & 3D Vectors', titleAr: 'المتجهات في الفضاء ثنائي وثلاثي الأبعاد',
        shortEn: '3D Vectors', shortAr: 'المتجهات ثلاثية الأبعاد',
        explorer: {
          mode: 'cosine_embed', titleEn: 'Dot Product, Projection & Vector Angle Lab', titleAr: 'مختبر الضرب القياسي والزاوية بين متجهين',
          s0LabelEn: 'Angle θ₁ (°)', s0LabelAr: 'زاوية المتجه الأول', s0Min: 0, s0Max: 180, s0Val: 25, s0Step: 5,
          s1LabelEn: 'Angle θ₂ (°)', s1LabelAr: 'زاوية المتجه الثاني', s1Min: 0, s1Max: 180, s1Val: 115, s1Step: 5,
          r0En: 'cos θ', r0Ar: 'جيب التمام', r1En: 'Δθ (°)', r1Ar: 'الزاوية بينهما', r2En: 'Orthogonality', r2Ar: 'التعامد',
          promptEn: 'Adjust θ₁ and θ₂ until the two vectors are strictly perpendicular (dot product = 0).',
          promptAr: 'اضبط الزاويتين ليكون المتجهان متعامدين (الضرب القياسي يساوي صفراً).'
        },
        cards: [
          ['3D Magnitude & Unit Vector', 'المقدار ومتجه الوحدة', '\\(|\\mathbf{r}| = \\sqrt{x^2+y^2+z^2}\\); \\(\\hat{\\mathbf{r}} = \\mathbf{r}/|\\mathbf{r}|\\).', '\\(|\\mathbf{r}| = \\sqrt{x^2+y^2+z^2}\\) و \\(\\hat{\\mathbf{r}} = \\mathbf{r}/|\\mathbf{r}|\\).'],
          ['Scalar (Dot) Product', 'الضرب القياسي', '\\(\\mathbf{a}\\cdot\\mathbf{b} = a_1b_1 + a_2b_2 + a_3b_3 = |\\mathbf{a}||\\mathbf{b}|\\cos\\theta\\).', '\\(\\mathbf{a}\\cdot\\mathbf{b} = |\\mathbf{a}||\\mathbf{b}|\\cos\\theta\\) وينعدم عند التعامد.'],
          ['3D Line Equation', 'معادلة المستقيم في الفضاء', '\\(\\mathbf{r} = \\mathbf{a} + \\lambda\\mathbf{d}\\) (OxfordAQA 9660/9760 P2/P4).', '\\(\\mathbf{r} = \\mathbf{a} + \\lambda\\mathbf{d}\\) (أوكسفورد 9660 و9760).'],
          ['Force Equilibrium', 'اتزان القوى بالمتجهات', 'Sum all force vectors to zero: \\(\\sum \\mathbf{F}_i = \\mathbf{0}\\), or \\(\\mathbf{F}=m\\mathbf{a}\\) componentwise.', 'مجموع متجهات القوى يساوي الصفر في حالة الاتزان.']
        ],
        defEn: '<p>A2 Vectors extends displacement and velocity into three dimensions using \\(\\mathbf{i}, \\mathbf{j}, \\mathbf{k}\\), direction cosines, vector equations of 3D lines (skew vs intersecting vs parallel — OxfordAQA 9660/9760), dot product angles, and 2D/3D particle mechanics equilibrium.</p>',
        defAr: '<p>توسّع المتجهات في A2 مفاهيم الإزاحة والسرعة إلى الفضاء ثلاثي الأبعاد \\(\\mathbf{i}, \\mathbf{j}, \\mathbf{k}\\)، مع الضرب القياسي والزاوية بين متجهين ومعادلات المستقيمات المتقاطعة والمتوازية والمتخالفة في أوكسفورد 9660 و9760.</p>',
        thmEn: '<p><strong>Testing 3D Line Intersection vs Skewness:</strong> Equate \\(\\mathbf{r}_1(\\lambda) = \\mathbf{r}_2(\\mu)\\). Solve any two coordinate equations for \\(\\lambda, \\mu\\), then substitute into the THIRD coordinate equation. Agreement proves intersection; contradiction (without parallel direction vectors) proves the lines are <em>skew</em>.</p>',
        thmAr: '<p><strong>اختبار تقاطع مستقيمين في الفضاء:</strong> حل معادلتين لإيجاد \\(\\lambda, \\mu\\) ثم تحقق في المعادلة الثالثة؛ فإن تساوى الطرفان تقاطعا وإلا فهما متخالفان (إن لم يتوازيا).</p>',
        tipEn: 'For the angle between two vectors emanating FROM vertex \\(A\\), compute \\(\\overrightarrow{AB} \\cdot \\overrightarrow{AC}\\) (both pointing outward from \\(A\\)) to avoid finding the supplementary angle.',
        tipAr: 'لإيجاد الزاوية الداخلية عند الرأس \\(A\\) اجعل المتجهين \\(\\overrightarrow{AB}\\) و \\(\\overrightarrow{AC}\\) خارجين من \\(A\\).',
        trapEn: 'Two lines in 3D that are neither parallel nor intersecting are SKEW — never conclude they intersect after solving only the \\(x\\) and \\(y\\) components.',
        trapAr: 'لا تستنتج تقاطع مستقيمين في الفضاء من حل مركبتي \\(x, y\\) فقط؛ بل تحقق حتماً من المركبة الثالثة \\(z\\).'
      },
      {
        id: 'aqaa2-u7', domain: 'A2 Probability & Stats',
        titleEn: 'A2 Probability & Statistical Inference', titleAr: 'الاحتمالات والتوزيع الطبيعي واختبارات الفرضيات A2',
        shortEn: 'A2 Stats & Normal', shortAr: 'إحصاء A2 الطبيعي',
        explorer: {
          mode: 'ztest', titleEn: 'Normal Distribution & Sample-Mean Z-Test Lab', titleAr: 'مختبر التوزيع الطبيعي واختبار Z للمتوسط',
          s0LabelEn: 'Sample Mean z', s0LabelAr: 'القيمة المعيارية z', s0Min: -3.2, s0Max: 3.2, s0Val: 1.96, s0Step: 0.04,
          s1LabelEn: 'Significance α (%)', s1LabelAr: 'مستوى المعنوية α', s1Min: 1, s1Max: 10, s1Val: 5, s1Step: 1,
          r0En: 'P(Z > |z|)', r0Ar: 'احتمال الذيل', r1En: 'Two-Tail p', r1Ar: 'القيمة الاحتمالية', r2En: 'Decision', r2Ar: 'القرار الإحصائي',
          promptEn: 'Slide z past ±1.96 at α = 5% to enter the two-tailed rejection region.',
          promptAr: 'حرّك z لتجاوز ±1.96 عند α = 5% للدخول في منطقة رفض الفرضية الصفرية.'
        },
        cards: [
          ['Conditional Probability', 'الاحتمال الشرطي', '\\(P(A\\mid B) = \\frac{P(A \\cap B)}{P(B)}\\); independent iff \\(P(A\\cap B)=P(A)P(B)\\).', '\\(P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}\\)؛ مستقلان إذا تساوى \\(P(A\\cap B)\\) بحاصل الضرب.'],
          ['Normal Standardisation', 'التحويل المعياري الطبيعي', 'If \\(X \\sim N(\\mu, \\sigma^2)\\), then \\(Z = \\frac{X-\\mu}{\\sigma} \\sim N(0, 1)\\).', 'إذا كان \\(X\\sim N(\\mu,\\sigma^2)\\) فإن \\(Z=\\frac{X-\\mu}{\\sigma}\\).'],
          ['Sample Mean Distribution', 'توزيع متوسط العينة', '\\(\\bar{X} \\sim N\\!\\left(\\mu,\\, \\frac{\\sigma^2}{n}\\right)\\) with standard error \\(\\frac{\\sigma}{\\sqrt{n}}\\).', '\\(\\bar{X}\\sim N(\\mu,\\sigma^2/n)\\) بخطأ معياري \\(\\frac{\\sigma}{\\sqrt{n}}\\).'],
          ['Normal Approx to Binomial', 'تقريب ذي الحدين بالطبيعي', 'For large \\(n\\): \\(N(np,\\, npq)\\) with continuity correction \\(\\pm 0.5\\).', 'لتقريب ذي الحدين بالطبيعي استخدم تصحيح الاستمرارية \\(\\pm 0.5\\).']
        ],
        defEn: '<p>A2 Statistics assesses conditional probability (Venn &amp; two-way), continuous Normal distributions (forward, inverse, finding unknown \\(\\mu\\) and \\(\\sigma\\)), Binomial-to-Normal approximation, sample-mean Z hypothesis testing, and PMCC correlation hypothesis tests (UK 7357 P3 / OxfordAQA S2).</p>',
        defAr: '<p>يتناول إحصاء A2 الاحتمال الشرطي والتوزيع الطبيعي (الأمامي والعكسي وإيجاد \\(\\mu, \\sigma\\)) وتقريب ذي الحدين واختبار فرضيات متوسط العينة Z ومعامل ارتباط بيرسون.</p>',
        thmEn: '<p><strong>Simultaneous \\(\\mu\\) and \\(\\sigma\\) Recovery:</strong> Given two quantile probabilities \\(P(X < a) = p_1\\) and \\(P(X < b) = p_2\\), convert both to \\(z_1, z_2\\) from the inverse Normal table and solve the linear pair \\(a - \\mu = z_1\\sigma\\), \\(b - \\mu = z_2\\sigma\\).</p>',
        thmAr: '<p><strong>إيجاد \\(\\mu\\) و \\(\\sigma\\) معاً:</strong> حوّل الاحتمالين إلى قيم معيارية \\(z_1, z_2\\) ثم حل المعادلتين الخطيتين لإيجاد المتوسط والانحراف المعياري.</p>',
        tipEn: 'When writing the variance of a sample mean \\(\\bar{X}\\), divide \\(\\sigma^2\\) by \\(n\\) — which means dividing the standard deviation \\(\\sigma\\) by \\(\\sqrt{n}\\).',
        tipAr: 'عند حساب الانحراف المعياري لمتوسط العينة اقسم \\(\\sigma\\) على \\(\\sqrt{n}\\) وليس على \\(n\\).',
        trapEn: 'Never confuse variance \\(\\sigma^2\\) with standard deviation \\(\\sigma\\) inside \\(N(\\mu, \\sigma^2)\\) notation, and always apply \\(\\pm 0.5\\) continuity correction for Binomial approximations.',
        trapAr: 'لا تخلط بين التباين \\(\\sigma^2\\) والانحراف المعياري \\(\\sigma\\)، ولا تنسَ تصحيح الاستمرارية \\(\\pm 0.5\\).'
      },
      {
        id: 'aqaa2-u8', domain: 'A2 Mechanics & Dynamics',
        titleEn: 'A2 Mechanics & Dynamics', titleAr: 'الميكانيكا المتقدمة والديناميكا والمقذوفات والعزوم',
        shortEn: 'A2 Mechanics', shortAr: 'ميكانيكا A2',
        explorer: {
          mode: 'incline_energy', titleEn: 'Inclined Plane Friction & Equilibrium Lab', titleAr: 'مختبر المستوى المائل والاحتكاك والاتزان',
          s0LabelEn: 'Incline Angle θ (°)', s0LabelAr: 'زاوية الميل θ (°)', s0Min: 5, s0Max: 55, s0Val: 25, s0Step: 5,
          s1LabelEn: 'Friction Coeff μ', s1LabelAr: 'معامل الاحتكاك μ', s1Min: 0.1, s1Max: 0.9, s1Val: 0.45, s1Step: 0.05,
          r0En: 'tan θ', r0Ar: 'ظل الزاوية', r1En: 'Limit μ', r1Ar: 'حد الاحتكاك', r2En: 'Motion State', r2Ar: 'حالة الجسم',
          promptEn: 'Raise θ until tan θ exceeds μ and the block begins sliding down the rough plane.',
          promptAr: 'ارفع زاوية الميل θ حتى يتجاوز tan θ معامل الاحتكاك μ فيبدأ الجسم بالانزلاق.'
        },
        cards: [
          ['Projectile Trajectory', 'مسار المقذوف', '\\(x = (u\\cos\\theta)t\\), \\(y = (u\\sin\\theta)t - \\frac{1}{2}gt^2\\), taking \\(g = 9.8\\,\\mathrm{m/s^2}\\).', '\\(x=(u\\cos\\theta)t\\) و \\(y=(u\\sin\\theta)t-\\frac{1}{2}gt^2\\) حيث \\(g=9.8\\).'],
          ['Limiting Friction', 'الاحتكاك الحدي', '\\(F \\le \\mu R\\); limiting equilibrium hits \\(F_{\\max} = \\mu R\\) opposing impending motion.', '\\(F \\le \\mu R\\) ويصل حده الأقصى \\(F_{\\max}=\\mu R\\) عكس اتجاه الحركة المحتمل.'],
          ['Moments & Equilibrium', 'العزوم والاتزان', 'Rigid-body equilibrium needs \\(\\sum F_x=0,\\, \\sum F_y=0\\), and \\(\\sum M_P = 0\\) about any pivot \\(P\\).', 'يتطلب الاتزان انعدام محصلة القوى والعزوم حول أي نقطة ارتكاز.'],
          ['2D Kinematics Vectors', 'الحركة بالمتجهات', '\\(\\mathbf{r} = \\mathbf{r}_0 + \\mathbf{u}t + \\frac{1}{2}\\mathbf{a}t^2\\); differentiate for \\(\\mathbf{v}(t)\\) and \\(\\mathbf{a}(t)\\).', '\\(\\mathbf{r}=\\mathbf{r}_0+\\mathbf{u}t+\\frac{1}{2}\\mathbf{a}t^2\\) والاشتقاق يعطي السرعة والتسارع.']
        ],
        defEn: '<p>A2 Mechanics resolves 2D forces on rough inclined planes, static rigid bodies under moments (beams, hinges, ladders), projectile trajectories (horizontal range, max height, Cartesian path), and vector kinematics with variable acceleration (\\(g = 9.8\\,\\mathrm{m\\,s^{-2}}\\)).</p>',
        defAr: '<p>تتناول ميكانيكا A2 تحليل القوى على المستويات المائلة الخشنة، واتزان الأجسام الجاسئة تحت العزوم (العتبات والسلالم)، والمقذوفات، والحركة بالمتجهات مع \\(g=9.8\\,\\mathrm{m\\,s^{-2}}\\).</p>',
        thmEn: '<p><strong>Ladder &amp; Hinge Strategy:</strong> Take moments about the rough floor contact point first to eliminate both unknown friction \\(F\\) and normal reaction \\(R\\), directly solving the smooth wall reaction \\(S\\). Always round final answers to 2 or 3 significant figures when \\(g=9.8\\) is used.</p>',
        thmAr: '<p><strong>استراتيجية مسائل السلّم:</strong> خذ العزوم حول نقطة تماس الأرض الخشنة أولاً لإلغاء قوتي الاحتكاك ورد الفعل الأرضي معاً، وقرّب الناتج لرقمين أو 3 أرقام معنوية عند استخدام \\(g=9.8\\).</p>',
        tipEn: 'In inclined-plane problems, resolve ALL forces strictly parallel and perpendicular to the slope (not horizontal/vertical) so acceleration only appears in one equation.',
        tipAr: 'في مسائل المستوى المائل حلّل القوى موازياً وعمودياً على السطح لتسهيل حساب رد الفعل والتسارع.',
        trapEn: 'Never set friction equal to \\(\\mu R\\) unless the body is sliding or explicitly in limiting equilibrium ("on the point of slipping"); otherwise \\(F < \\mu R\\).',
        trapAr: 'لا تفترض أن الاحتكاك يساوي \\(\\mu R\\) إلا عند الانزلاق الفعلي أو على وشك الانزلاق.'
      }
    ]
  }
};

module.exports = CATALOG;
