'use strict';

const b = (en, ar) => ({ en, ar });

function makeWe(labelEn, labelAr, probEn, probAr, solEn, solAr) {
  return {
    kind: 'workedExampleCard',
    label: b(labelEn, labelAr),
    problem: b(probEn, probAr),
    solution: b(solEn, solAr),
  };
}

function makePp(qEn, qAr, solEn, solAr, hints) {
  return {
    kind: 'practiceProblem',
    question: b(qEn, qAr),
    solution: b(solEn, solAr),
    hints: hints.map(([he, ha]) => b(he, ha)),
  };
}

const QR_DOMAINS = {
  about: 'GMAT QR Strategy & Scoring',
  num: 'Arithmetic & Number Properties',
  pct: 'Percents, Ratios & Rates',
  alg: 'Linear & Quadratic Algebra',
  exp: 'Exponents, Radicals & Factoring',
  ineq: 'Inequalities & Absolute Value',
  fn: 'Functions, Coordinate Plane & Sequences',
  wp: 'Word Problems, Rates & Sets',
  prob: 'Counting, Probability & Statistics',
};

const EXTRA_QR_SPECS = [
  {
    id: 'gmat-exponents-roots',
    num: '4',
    titleEn: 'Exponents, Radicals, Prime Powers & Algebraic Factoring',
    titleAr: 'الأسس والجذور وتحليل القوى والمقادير الجبرية',
    category: 'Quantitative Reasoning · Exponents & Radicals',
    weight: '~14% of QR · No Calc',
    topics: ['Common-Base Alignment', 'Smallest-Power Factoring', 'Rationalizing Conjugate Denominators', 'Nested Surds & Difference of Squares'],
    domainList: [QR_DOMAINS.exp],
    fig1: {
      type: 'bars',
      title: 'Exponential Sum Factoring: 2ⁿ(1 + 2 + 4 + 8) = 15·2ⁿ',
      xlabel: 'Lowest Extracted Term Exponent n',
      ylabel: 'Remaining Odd Multiple',
      bars: [
        { label: '2ⁿ', value: 1 },
        { label: '2ⁿ⁺¹', value: 2 },
        { label: '2ⁿ⁺²', value: 4 },
        { label: '2ⁿ⁺³', value: 8, highlight: true },
      ],
    },
    fig1CapEn: 'Factoring out the smallest exponential term \\(2^n\\) immediately converts sums like \\(2^n + 2^{n+1} + 2^{n+2} + 2^{n+3}\\) into a compact product \\(15 \\cdot 2^n\\) without calculator expansion.',
    fig1CapAr: 'إخراج أصغر أس \\(2^n\\) عاملاً مشتركاً يحوّل المجموع إلى حاصل ضرب بسيط \\(15 \\cdot 2^n\\) دون توسيع القوى الكبيرة.',
    fig2: {
      type: 'fn',
      title: 'Principal Square Root Growth vs. Reciprocal Power',
      xrange: [0, 9],
      yrange: [0, 4],
      fns: [
        { fn: 'Math.sqrt(x)', color: 'var(--fig-indigo)', label: 'y = √x' },
        { fn: 'x/3', color: 'var(--fig-teal)', label: 'y = x/3' },
      ],
      points: [
        { x: 0, y: 0, label: '(0, 0)' },
        { x: 9, y: 3, label: '(9, 3)' },
      ],
    },
    fig2CapEn: 'By convention on GMAT Quantitative Reasoning, \\(\\sqrt{x}\\) denotes ONLY the non-negative principal root, meaning \\(\\sqrt{9} = 3\\) (never \\(\\pm 3\\)), whereas \\(x^2 = 9\\) has two solutions \\(\\pm 3\\).',
    fig2CapAr: 'في اختبار GMAT يرمز الجذر التربيعي \\(\\sqrt{x}\\) للجذر الموجب فقط؛ إذن \\(\\sqrt{9} = 3\\)، بينما للمعادلة \\(x^2 = 9\\) حلان هما \\(\\pm 3\\).',
    explorer: {
      title: b('⊙ Explorer · Exponential Common-Base & Prime Factor Reduction', '⊙ مستكشف · توحيد الأساسات واختصار مجموع القوى'),
      canvasId: 'gmatExpCanvas',
      ariaLabel: b('Exponential Factoring and Base Reduction Explorer', 'مستكشف الأسس وتوحيد الأساسات'),
      dataPanel: {
        btnId: 'gmatExpDataBtn',
        panelId: 'gmatExpDataPanel',
        descId: 'gmatExpDataDesc',
        rowsId: 'gmatExpDataRows',
        caption: b('Factored form for bⁿ + bⁿ⁺¹ + bⁿ⁺²', 'الشكل المحلّل لمجموع القوى المتتالية'),
        columns: [b('Metric', 'المقياس'), b('Result', 'النتيجة')],
      },
      controls: [
        { id: 'gmatExpBase', label: b('Prime Base <b>\\(b =\\)</b>', 'الأساس الأولي <b>\\(b =\\)</b>'), min: 2, max: 5, value: 3, step: 1, valueDisplayId: 'gmatExpBaseV', valueDisplay: '3', ariaLabel: b('Prime base b', 'الأساس الأولي') },
        { id: 'gmatExpPow', label: b('Min Power <b>\\(n =\\)</b>', 'أصغر أس <b>\\(n =\\)</b>'), min: 1, max: 6, value: 3, step: 1, valueDisplayId: 'gmatExpPowV', valueDisplay: '3', ariaLabel: b('Exponent n', 'الأس n') },
      ],
      readouts: [
        { id: 'gmatExpMult', label: b('Factor Multiplier', 'معامل القوس'), colorClass: 'indigo', value: '13' },
        { id: 'gmatExpVal', label: b('Exact Product', 'القيمة الكلية'), colorClass: 'amber', value: '351' },
      ],
      note: b('Notice \\(b^n(1 + b + b^2)\\) isolates the small odd multiplier cleanly so divisibility checks succeed mentally in seconds.', 'إخراج أصغر أس يحصر بقية المجموع في قوس صغير يسهل اختصاره أو فحص قابليته للقسمة ذهنياً.'),
    },
    tableCaptionEn: 'Essential Exponent, Radical & Special Factoring Rules',
    tableCaptionAr: 'قوانين الأسس والجذور والتحليل المختصر الأساسية',
    headers: [b('Identity / Rule', 'القاعدة'), b('Exact Symbolic Form', 'الصيغة الرمزية'), b('No-Calculator Strategy', 'استراتيجية الحل الذهني')],
    rows: [
      [b('Smallest-Power Extraction', 'إخراج أصغر أس'), b('\\(a^m + a^{m+k} = a^m(1 + a^k)\\)', '\\(a^m + a^{m+k} = a^m(1 + a^k)\\)'), b('Shrinks large exponential sums into cancelable prime products', 'يحول جمع القوى إلى ضرب قابل للاختصار المباشر')],
      [b('Conjugate Rationalization', 'إنطاق المقام بالمرافق'), b('\\(\\frac{1}{\\sqrt{a}+\\sqrt{b}} = \\frac{\\sqrt{a}-\\sqrt{b}}{a-b}\\)', '\\(\\frac{1}{\\sqrt{a}+\\sqrt{b}} = \\frac{\\sqrt{a}-\\sqrt{b}}{a-b}\\)'), b('Clears radicals from denominators via difference of squares', 'يزيل الجذور من المقام باستخدام الفرق بين مربعين')],
      [b('Principal Even Root', 'الجذر الزوجي الأساسي'), b('\\(\\sqrt{x^2} = |x|\\)', '\\(\\sqrt{x^2} = |x|\\)'), b('Always retain absolute value brackets when variable sign is unknown', 'احتفظ بالقيمة المطلقة دوماً عند أخذ الجذر التربيعي لمتغير مجهول الإشارة')],
    ],
    texts: [
      b(
        '<p><strong>Prime-Base Alignment &amp; Factoring Sums:</strong> Without an on-screen calculator in GMAT Quantitative Reasoning, multi-term powers such as \\(3^{12} + 3^{13} + 3^{14}\\) or \\(8^x \\cdot 4^{y} = 2^{k}\\) test structural factoring rather than raw computation. Convert every composite base (4, 8, 9, 25, 27) to its shared prime building blocks (2, 3, 5) and extract the smallest power as a greatest common factor.</p>',
        '<p><strong>توحيد الأساسات الأولية وإخراج العامل المشترك:</strong> لعدم توفر حاسبة في قسم الاستدلال الكمي، تعتمد مسائل مثل \\(3^{12} + 3^{13} + 3^{14}\\) على تحويل الأساسات المركبة إلى أعداد أولية مشتركة وإخراج أصغر أس عاملاً مشتركاً لتبسيط الكسور فوراً.</p>'
      ),
      b(
        '<p><strong>Fractional &amp; Negative Exponents:</strong> For positive \\(x\\), \\(x^{-n} = \\frac{1}{x^n}\\) converts negative powers to reciprocals, while \\(x^{p/q} = (\\sqrt[q]{x})^p\\) applies the \\(q\\)-th root FIRST to keep numbers tiny before raising to exponent \\(p\\). Thus \\(32^{3/5} = (\\sqrt[5]{32})^3 = 2^3 = 8\\) finishes mentally in two seconds.</p>',
        '<p><strong>الأسس السالبة والكسرية:</strong> الأس السالب يقلب الكسر، أما الأس الكسري \\(x^{p/q}\\) فنحسب له الجذر من الرتبة \\(q\\) أولاً لتصغير العدد ثم نرفع الناتج للأس \\(p\\)، مثل \\(32^{3/5} = 2^3 = 8\\).</p>'
      ),
      b(
        '<p><strong>Radical Conjugates &amp; Scientific Notation:</strong> Rationalize denominator sums \\(\\sqrt{a} + \\sqrt{b}\\) by multiplying numerator and denominator by the conjugate \\(\\sqrt{a} - \\sqrt{b}\\). For powers of ten, align \\(10^k\\) terms separately from decimal coefficients, cancelling common factors before adjusting decimal places.</p>',
        '<p><strong>مرافق الجذور والصيغة العلمية:</strong> تخلّص من الجذور في المقام بالضرب في المرافق للاستفادة من متطابقة الفرق بين مربعين، وافصل قوى العشرة عند قسمة أو ضرب الأعداد بالصيغة العلمية.</p>'
      ),
    ],
    callouts: [
      ['def', b('● Principal Square Root Rule', '● قاعدة الجذر التربيعي الأساسي'), b('<p>By GMAT convention, \\(\\sqrt{N}\\) for \\(N \\ge 0\\) stands strictly for the non-negative root: \\(\\sqrt{x^2} = |x|\\).</p>', '<p>وفق اصطلاح الاختبار، يدل الجذر \\(\\sqrt{N}\\) دائماً على القيمة غير السالبة، وبذلك فإن \\(\\sqrt{x^2} = |x|\\).</p>')],
      ['thm', b('📐 Conjugate Telescoping', '📐 الاختصار التلسكوبي بالمرافق'), b('<p>\\(\\frac{1}{\\sqrt{k+1}+\\sqrt{k}} = \\sqrt{k+1} - \\sqrt{k}\\), causing consecutive denominators spaced by 1 to telescope neatly.</p>', '<p>بإنطاق \\(\\frac{1}{\\sqrt{k+1}+\\sqrt{k}}\\) بالمرافق يتحول إلى \\(\\sqrt{k+1}-\\sqrt{k}\\) مما يختصر الحدود المتجاورة.</p>')],
      ['tip', b('💡 Root First in Fractional Powers', '💡 الجذر قبل الرفع للأس الكسري'), b('<p>Evaluate \\(64^{5/6}\\) by taking \\(\\sqrt[6]{64} = 2\\) first, then \\(2^5 = 32\\)—never expand \\(64^5\\) first.</p>', '<p>احسب الجذر أولاً في الأسس الكسرية لتبقى الأعداد صغيرة ومناسبة للحساب الذهني.</p>')],
      ['warn', b('⚠️ Never Distribute Exponents Across Addition', '⚠️ لا توزّع الأس أو الجذر على الجمع'), b('<p>\\((a + b)^2 \\neq a^2 + b^2\\) and \\(\\sqrt{a^2 + b^2} \\neq a + b\\) for non-zero \\(a, b\\). Factor or evaluate under the radical first.</p>', '<p>الأسس والجذور لا تتوزع على عمليات الجمع أو الطرح؛ احسب أو حلّل ما تحت الجذر أولاً.</p>')],
      ['pf', b('◆ Negative Exponents Reverse Fraction Ratios', '◆ الأس السالب يقلب البسط والمقام'), b('<p>For non-zero \\(a, b\\), \\(\\left(\\frac{a}{b}\\right)^{-k} = \\left(\\frac{b}{a}\\right)^k\\), allowing instant cleanup of compound reciprocal expressions.</p>', '<p>عند رفع كسر إلى أس سالب نقلب الكسر ونحوّل الأس إلى موجب مباشرة.</p>')],
    ],
    workedExamples: [
      makeWe('Worked Example 4.1 — Extracting Minimum Power', 'مثال محلول ٤.١ — إخراج أصغر أس عاملاً مشتركاً',
        'Simplify \\(\\frac{5^{14} + 5^{15} + 5^{16}}{31}\\).', 'بسّط المقدار \\(\\frac{5^{14} + 5^{15} + 5^{16}}{31}\\).',
        'Factor out \\(5^{14}\\): \\(5^{14}(1 + 5 + 25) = 5^{14} \\cdot 31\\). Canceling \\(31\\) yields <strong>\\(5^{14}\\)</strong>.', 'بإخراج \\(5^{14}\\) عاملاً مشتركاً ينتج \\(5^{14}(31)\\)، وبقسمة المقام ٣١ يتبقى <strong>\\(5^{14}\\)</strong>.'),
      makeWe('Worked Example 4.2 — Nested Difference of Squares', 'مثال محلول ٤.٢ — الفرق بين مربعين تحت الجذر',
        'Calculate \\(\\sqrt{65^2 - 39^2}\\) without a calculator.', 'احسب \\(\\sqrt{65^2 - 39^2}\\) بدون آلة حاسبة.',
        'Factor inside the radical: \\(\\sqrt{(65 - 39)(65 + 39)} = \\sqrt{26 \\times 104} = \\sqrt{26 \\times (26 \\times 4)} = 26 \\times 2 = \\mathbf{52}\\).', 'بالتحليل \\((65-39)(65+39) = 26 \\times 104 = 26^2 \\times 4\\)، وبأخذ الجذر التربيعي ينتج <strong>٥٢</strong>.'),
      makeWe('Worked Example 4.3 — Rationalizing Radical Fractions', 'مثال محلول ٤.٣ — إنطاق المقام بالمرافق',
        'Evaluate \\(\\frac{14}{3 + \\sqrt{2}}\\) in rationalized form.', 'اكتب \\(\\frac{14}{3 + \\sqrt{2}}\\) مع مقام خالٍ من الجذور.',
        'Multiply numerator and denominator by \\(3 - \\sqrt{2}\\): \\(\\frac{14(3 - \\sqrt{2})}{9 - 2} = \\frac{14(3 - \\sqrt{2})}{7} = 2(3 - \\sqrt{2}) = \\mathbf{6 - 2\\sqrt{2}}\\).', 'نضرب بسطاً ومقاماً في المرافق \\(3 - \\sqrt{2}\\) ليصبح المقام \\(9 - 2 = 7\\)، وبالاختصار ينتج <strong>\\(6 - 2\\sqrt{2}\\)</strong>.'),
      makeWe('Worked Example 4.4 — Composite Base Equation', 'مثال محلول ٤.٤ — معادلة أسية بتوحيد الأساس',
        'If \\(16^{n - 1} = 8^{n + 2}\\), solve for \\(n\\).', 'إذا كان \\(16^{n - 1} = 8^{n + 2}\\)، فأوجد قيمة \\(n\\).',
        'Convert both sides to base 2: \\(2^{4(n-1)} = 2^{3(n+2)} \\implies 4n - 4 = 3n + 6 \\implies n = \\mathbf{10}\\).', 'نحوّل الطرفين للأساس ٢: \\(4n - 4 = 3n + 6 \\implies n = \\mathbf{10}\\).'),
      makeWe('Worked Example 4.5 — Fractional Exponential Sum', 'مثال محلول ٤.٥ — الأسس الكسرية السريعة',
        'Evaluate \\(27^{4/3} + 16^{3/4} - 125^{1/3}\\).', 'احسب \\(27^{4/3} + 16^{3/4} - 125^{1/3}\\).',
        'Compute roots first: \\(3^4 + 2^3 - 5 = 81 + 8 - 5 = \\mathbf{84}\\).', 'نحسب الجذور أولاً: \\(3^4 + 2^3 - 5 = 81 + 8 - 5 = \\mathbf{84}\\).'),
    ],
    practiceProblems: [
      makePp('Simplify \\(\\frac{2^{11} + 2^{10}}{3 \\cdot 2^8}\\).', 'بسّط المقدار \\(\\frac{2^{11} + 2^{10}}{3 \\cdot 2^8}\\).',
        'Factor \\(2^{10}(2 + 1) = 3 \\cdot 2^{10}\\); dividing by \\(3 \\cdot 2^8\\) gives \\(2^2 = \\mathbf{4}\\).', 'بإخراج \\(2^{10}\\) ينتج \\(3 \\cdot 2^{10}\\)، وعند القسمة يتبقى \\(2^2 = \\mathbf{4}\\).',
        [['Factor 2¹⁰ from numerator.', 'أخرج ٢¹⁰ عاملاً مشتركاً من البسط.'], ['Notice 2 + 1 cancels the 3 in the denominator.', 'اختصر ٣ من البسط والمقام.'], ['Subtract exponents 10 - 8.', 'اطرح الأسس ١٠ − ٨.']]),
      makePp('If \\(x > 0\\) and \\(x^{-2} = 16\\), find \\(x\\).', 'إذا كان \\(x > 0\\) و\\(x^{-2} = 16\\)، فما قيمة \\(x\\)؟',
        'Rewrite \\(\\frac{1}{x^2} = 16 \\implies x^2 = \\frac{1}{16}\\). Because \\(x > 0\\), \\(x = \\mathbf{\\frac{1}{4}}\\).', 'نقلب الطرفين فنجد \\(x^2 = \\frac{1}{16}\\)، وبما أن \\(x > 0\\) فإن \\(x = \\mathbf{\\frac{1}{4}}\\).',
        [['Convert x⁻² to 1/x².', 'حوّل الأس السالب إلى كسر مقلوب.'], ['Take reciprocals of both sides.', 'اقلب طرفي المعادلة.'], ['Apply the positive condition x > 0.', 'اختر الجذر الموجب فقط.']]),
      makePp('Evaluate \\(\\sqrt{98} - \\sqrt{18}\\).', 'بسّط \\(\\sqrt{98} - \\sqrt{18}\\).',
        'Simplify surds: \\(7\\sqrt{2} - 3\\sqrt{2} = \\mathbf{4\\sqrt{2}}\\).', 'بتبسيط الجذرين إلى \\(7\\sqrt{2} - 3\\sqrt{2}\\) ينتج <strong>\\(4\\sqrt{2}\\)</strong>.',
        [['Factor largest square out of 98 (49 × 2).', 'أخرج أكبر مربع كامل من ٩٨ وهو ٤٩.'], ['Factor largest square out of 18 (9 × 2).', 'أخرج المربع ٩ من ١٨.'], ['Subtract like radicals.', 'اطرح المعاملات للجذر نفسه.']]),
      makePp('Which is larger: \\(2^{45}\\) or \\(3^{30}\\)?', 'أيهما أكبر: \\(2^{45}\\) أم \\(3^{30}\\)؟',
        'Rewrite both with outer exponent 15: \\((2^3)^{15} = 8^{15}\\) vs \\((3^2)^{15} = 9^{15}\\). Hence <strong>\\(3^{30}\\)</strong> is larger.', 'نوحد الأس على ١٥: \\(8^{15}\\) مقابل \\(9^{15}\\)؛ إذن <strong>\\(3^{30}\\)</strong> هو الأكبر.',
        [['Find gcd(45, 30) = 15.', 'أوجد القاسم المشترك الأكبر للأسين (١٥).'], ['Express each number as a base raised to 15.', 'اكتب كل مقدار بصيغة أساس مرفوع للأس ١٥.'], ['Compare bases 8 and 9.', 'قارن الأساسين ٨ و٩.']]),
      makePp('Simplify \\(\\frac{\\sqrt{10^2 - 6^2}}{2^{-2}}\\).', 'احسب قيمة \\(\\frac{\\sqrt{10^2 - 6^2}}{2^{-2}}\\).',
        'Numerator \\(= \\sqrt{100 - 36} = 8\\); denominator \\(= 1/4\\). Quotient \\(= 8 \\times 4 = \\mathbf{32}\\).', 'البسط يساوي ٨ والمقام ربع، وبالقسمة ينتج <strong>٣٢</strong>.',
        [['Evaluate 100 - 36 under the square root.', 'احسب ١٠٠ − ٣٦ تحت الجذر.'], ['Rewrite division by 2⁻² as multiplication by 2².', 'حوّل القسمة على ٢⁻² إلى ضرب في ٤.'], ['Multiply 8 × 4.', 'اضرب ٨ × ٤.']]),
      makePp('If \\(x^2 - y^2 = 55\\) with positive integers \\(x > y\\) and \\(x - y = 5\\), compute \\(x\\).', 'إذا كان \\(x^2 - y^2 = 55\\) و\\(x - y = 5\\)، فأوجد \\(x\\).',
        'Factor \\((x - y)(x + y) = 55 \\implies x + y = 11\\). Adding to \\(x - y = 5\\) gives \\(2x = 16 \\implies x = \\mathbf{8}\\).', 'بالتحليل \\(x + y = 11\\)، وبجمعه مع \\(x - y = 5\\) ينتج \\(x = \\mathbf{8}\\).',
        [['Factor x² - y² into (x - y)(x + y).', 'حلّل الفرق بين مربعين.'], ['Divide 55 by 5 for x + y.', 'اقسم ٥٥ على ٥ لإيجاد المجموع.'], ['Average x + y and x - y.', 'اجمع المعادلتين واقسم على ٢.']]),
    ],
    seeAlso: [
      { label: 'Linear & Quadratic Algebra', chapterId: 'gmat-algebra-equations', trackId: 'gmat' },
      { label: 'Inequalities & Absolute Value', chapterId: 'gmat-inequalities-abs', trackId: 'gmat' },
    ],
  },
  {
    id: 'gmat-inequalities-abs',
    num: '5',
    titleEn: 'Inequalities, Absolute Value & Quadratic Sign Charts',
    titleAr: 'المتباينات والقيمة المطلقة ومخططات الإشارة التربيعية',
    category: 'Quantitative Reasoning · Inequalities & Moduli',
    weight: '~12% of QR · No Calc',
    topics: ['Absolute Value Distance Geometry', 'Sign-Flip Variable Pitfalls', 'Polynomial Critical Points', 'Squaring Inequality Safe Zones'],
    domainList: [QR_DOMAINS.ineq],
    fig1: {
      type: 'numberline',
      title: 'Split Solution Region: |x - 2| ≥ 4',
      min: -5,
      max: 9,
      intervals: [
        { from: -5, to: -2, openStart: false, openEnd: false, color: 'var(--fig-indigo)' },
        { from: 6, to: 9, openStart: false, openEnd: false, color: 'var(--fig-indigo)' },
      ],
      points: [
        { val: -2, label: '-2' },
        { val: 2, label: 'center 2' },
        { val: 6, label: '6' },
      ],
    },
    fig1CapEn: 'Interpreting \\(|x - c| \\ge r\\) geometrically as distance from center \\(c = 2\\) immediately splits the line at \\(2 - 4 = -2\\) and \\(2 + 4 = 6\\) without tedious case bashing.',
    fig1CapAr: 'التفسير الهندسي للقيمة المطلقة كمسافة عن المركز ٢ يحدد الحدين \\(-2\\) و\\(6\\) فوراً دون خطوات جبرية طويلة.',
    fig2: {
      type: 'fn',
      title: 'Two-Branch V-Graph Equality: y = |x - 3| vs. y = 4',
      xrange: [-3, 9],
      yrange: [-1, 7],
      fns: [
        { fn: 'Math.abs(x - 3)', color: 'var(--fig-indigo)', label: 'y = |x - 3|' },
        { fn: '4', color: 'var(--fig-amber)', label: 'y = 4' },
      ],
      points: [
        { x: -1, y: 4, label: '(-1, 4)' },
        { x: 3, y: 0, label: 'Vertex (3, 0)' },
        { x: 7, y: 4, label: '(7, 4)' },
      ],
    },
    fig2CapEn: 'The symmetric V-curve \\(y = |x - 3|\\) intersects horizontal threshold \\(y = 4\\) at exact mirror points \\(-1\\) and \\(7\\), whose midpoint is vertex \\(x = 3\\).',
    fig2CapAr: 'منحنى القيمة المطلقة المتناظر يقطع الخط الأفقي \\(y = 4\\) عند نقطتين متناظرتين حول الرأس \\(x = 3\\).',
    explorer: {
      title: b('⊙ Explorer · Absolute-Value Distance & Integer Lattice Interval', '⊙ مستكشف · فترة القيمة المطلقة وعدد الحلول الصحيحة'),
      canvasId: 'gmatIneqCanvas',
      ariaLabel: b('Absolute Value Inequality Interval Explorer', 'مستكشف متباينات القيمة المطلقة'),
      dataPanel: {
        btnId: 'gmatIneqDataBtn',
        panelId: 'gmatIneqDataPanel',
        descId: 'gmatIneqDataDesc',
        rowsId: 'gmatIneqDataRows',
        caption: b('Boundary endpoints and enclosed integer values', 'طرفا الفترة وعدد الأعداد الصحيحة المحصورة'),
        columns: [b('Metric', 'المقياس'), b('Computed Value', 'القيمة')],
      },
      controls: [
        { id: 'gmatIneqC', label: b('Center <b>\\(c =\\)</b>', 'المركز <b>\\(c =\\)</b>'), min: -4, max: 6, value: 1, step: 1, valueDisplayId: 'gmatIneqCV', valueDisplay: '1', ariaLabel: b('Interval center c', 'مركز الفترة') },
        { id: 'gmatIneqR', label: b('Radius <b>\\(r =\\)</b>', 'نصف القطر <b>\\(r =\\)</b>'), min: 1, max: 6, value: 3, step: 1, valueDisplayId: 'gmatIneqRV', valueDisplay: '3', ariaLabel: b('Interval radius r', 'نصف القطر') },
      ],
      readouts: [
        { id: 'gmatIneqInt', label: b('Interval [c-r, c+r]', 'الفترة المغلقة'), colorClass: 'indigo', value: '[-2, 4]' },
        { id: 'gmatIneqCnt', label: b('Closed Ints / Open Ints', 'الأعداد الصحيحة'), colorClass: 'amber', value: '7 / 5' },
      ],
      note: b('Remember: \\(|x - c| \\le r\\) encloses \\(2r + 1\\) integers (including endpoints), while strict \\(|x - c| \\lt r\\) encloses \\(2r - 1\\).', 'تضم الفترة المغلقة ذات نصف القطر الصحيح \\(2r+1\\) عدداً صحيحاً، بينما تضم المفتوحة \\(2r-1\\) فقط.'),
    },
    tableCaptionEn: 'GMAT Inequality Operations: Safe vs. Trap Transformations',
    tableCaptionAr: 'العمليات الآمنة والفخاخ الشائعة في المتباينات',
    headers: [b('Operation', 'العملية'), b('Validity Rule', 'شرط الصحة'), b('Counterexample if Violated', 'مثال مضاد عند المخالفة')],
    rows: [
      [b('Add Same Constant', 'جمع ثابت للطرفين'), b('Always safe; preserves sign direction', 'صحيح دائماً ولا يغير اتجاه المتباينة'), b('N/A (unconditionally valid)', 'صحيح دون استثناء')],
      [b('Multiply by Variable x', 'الضرب في متغير'), b('Flips when x < 0; breaks if sign of x is mixed', 'ينقلب الاتجاه إذا كان المتغير سالباً'), b('If 4/x > 2, x = -1 makes 4 > -2? Wait 4/-1 = -4 < 2!', 'لحل المتباينات الكسرية انقل للطرف الآخر ووحد المقام')],
      [b('Square Both Sides', 'تربيع الطرفين'), b('Safe ONLY when both sides are guaranteed non-negative', 'آمن فقط إذا ضمنت أن الطرفين غير سالبين'), b('-5 < 2 squares cleanly to 25 > 4 (reversed!)', '-5 < 2 تنقلب عند التربيع إلى 25 > 4')],
    ],
    texts: [
      b(
        '<p><strong>Distance Interpretation of Absolute Value:</strong> Viewing \\(|x - c| \\le r\\) as "the distance between \\(x\\) and \\(c\\) on the number line is at most \\(r\\)" unfolds the inequality instantaneously into \\(c - r \\le x \\le c + r\\). When solving symmetric two-modulus equations \\(|x - a| = |x - b|\\), the unique solution is simply the midpoint \\(x = \\frac{a + b}{2}\\).</p>',
        '<p><strong>التفسير الهندسي للقيمة المطلقة كمسافة:</strong> قراءة \\(|x - c| \\le r\\) بأنها المسافة عن المركز \\(c\\) تحوّل المتباينة فوراً إلى \\(c - r \\le x \\le c + r\\)، وحل المعادلة \\(|x - a| = |x - b|\\) هو نقطة المنتصف \\(\\frac{a+b}{2}\\) مباشرة.</p>'
      ),
      b(
        '<p><strong>Adding Inequalities Safely &amp; Finding Min/Max Bounds:</strong> You may add two inequalities ONLY when they point in the exact same direction. To find extremes of \\(x - y\\) given \\(a \\le x \\le b\\) and \\(c \\le y \\le d\\), multiply the second inequality by \\(-1\\) (which reverses its bounds to \\(-d \\le -y \\le -c\\)) BEFORE adding cleanly to get \\(a - d \\le x - y \\le b - c\\).</p>',
        '<p><strong>الجمع الآمن للمتباينات وتحديد المدى:</strong> تُجمع المتباينات عندما تتحد في الاتجاه فقط؛ ولإيجاد أكبر أو أصغر قيمة للفرق \\(x - y\\)، اعكس متباينة \\(y\\) بالضرب في سالب واحد أولاً ثم اجمع الحدود المتوافقة.</p>'
      ),
      b(
        '<p><strong>Rational &amp; Higher-Order Factor Sign Charts:</strong> Never multiply a rational inequality \\(\\frac{x - 3}{x + 2} > 0\\) across by the denominator! Collect all terms on the left side, mark every numerator root and denominator zero on a number line, and test sign alternation across regions (remembering even powers like \\((x - 1)^2\\) touch zero without flipping sign).</p>',
        '<p><strong>مخططات الإشارة للمتباينات الكسرية والتربيعية:</strong> لا تضرب طرفي متباينة كسرية في المقام أبداً؛ اجمع الحدود في طرف واحد وعين أصفار البسط والمقام على خط الأعداد واختبر الإشارة لكل فترة مع الانتباه للأسس الزوجية.</p>'
      ),
    ],
    callouts: [
      ['def', b('● Double-Ended Modulus Unfolding', '● فك متباينة القيمة المطلقة'), b('<p>For \\(r \\gt 0\\), \\(|u| \\lt r \\iff -r \\lt u \\lt r\\) (AND), whereas \\(|u| \\gt r \\iff u \\lt -r\\) OR \\(u \\gt r\\) (split outside tails).</p>', '<p>تُفك \\(|u| \\lt r\\) كفترة محصورة واحدة، بينما تنقسم \\(|u| \\gt r\\) إلى ذيلين خارجيين.</p>')],
      ['thm', b('📐 Product-Sign Equivalence', '📐 تكافؤ إشارة الضرب والقسمة'), b('<p>For any real numbers with \\(B \\neq 0\\), \\(\\frac{A}{B} \\gt 0 \\iff A \\cdot B \\gt 0\\), turning rational sign checks into factored polynomial intervals instantly.</p>', '<p>إشارة الكسر \\(A/B\\) تطابق تماماً إشارة حاصل الضرب \\(A \\cdot B\\) مع استثناء أصفار المقام.</p>')],
      ['tip', b('💡 Cross-Combination Min/Max Product Rule', '💡 فحص زوايا الضرب الأربعة للحدود'), b('<p>When \\(a \\le x \\le b\\) and \\(c \\le y \\le d\\) cross negative-positive boundaries, test all four corner products \\(\\{ac, ad, bc, bd\\}\\) to lock the true min and max of \\(xy\\).</p>', '<p>عند اختلاف إشارات فترتي \\(x\\) و\\(y\\)، اختبر نواتج ضرب الأطراف الأربعة لتحديد القيمتين الصغرى والعظمى بدقة.</p>')],
      ['warn', b('⚠️ Subtracting Inequalities Backwards', '⚠️ فخ طرح المتباينات مباشرة'), b('<p>Never subtract two inequalities directly; negate and reverse one first, or pair max-first-minus-min-second for the upper bound.</p>', '<p>لا تطرح متباينتين مباشرة؛ لإيجاد أعلى قيمة للفرق اطرح أصغر قيمة للثاني من أكبر قيمة للأول.</p>')],
      ['pf', b('◆ Even-Power Sign Preservation', '◆ الأس الزوجي يحفظ الإشارة في الفترات'), b('<p>Because \\((x - k)^2 \\ge 0\\) everywhere, factors with even multiplicity never invert the expression sign across \\(x = k\\)—check strictly whether \\(x = k\\) violates \\(\\gt 0\\) or qualifies for \\(\\ge 0\\).</p>', '<p>العامل المرفوع لأس زوجي موجب دائماً ولا يعكس الإشارة عند المرور بجذره، مع فحص المساواة فقط عند الصفر.</p>')],
    ],
    workedExamples: [
      makeWe('Worked Example 5.1 — Max/Min of Cross-Signed Differences & Products', 'مثال محلول ٥.١ — المدى الأعظم لحاصل الضرب عبر إشارات مختلفة',
        'If \\(-4 \\le x \\le 3\\) and \\(-2 \\le y \\le 5\\), find the minimum and maximum possible values of \\(xy\\).', 'إذا كان \\(-4 \\le x \\le 3\\) و\\(-2 \\le y \\le 5\\)، فما أصغر وأكبر قيمة ممكنة لـ \\(xy\\)؟',
        'Test all four boundary combinations: \\((-4)(-2) = 8\\), \\((-4)(5) = -20\\), \\((3)(-2) = -6\\), \\((3)(5) = 15\\). Minimum is <strong>\\(-20\\)</strong> and maximum is <strong>\\(15\\)</strong>.', 'نختبر حواصل ضرب الأطراف الأربعة: ٨، -٢٠، -٦، ١٥؛ أصغر قيمة <strong>-٢٠</strong> وأكبرها <strong>١٥</strong>.'),
      makeWe('Worked Example 5.2 — Two-Branch Linear Modulus Equation', 'مثال محلول ٥.٢ — معادلة ذات قيمتين مطلقتين',
        'Find the sum of all real solutions to \\(|x - 4| = 2|x + 2|\\).', 'أوجد مجموع الحلول الحقيقية للمعادلة \\(|x - 4| = 2|x + 2|\\).',
        'Same sign branch: \\(x - 4 = 2x + 4 \\implies x = -8\\). Opposite sign branch: \\(x - 4 = -2x - 4 \\implies 3x = 0 \\implies x = 0\\). Sum: \\(-8 + 0 = \\mathbf{-8}\\).', 'الحل الأول \\(x = -8\\) والثاني \\(x = 0\\)، ومجموعهما <strong>-٨</strong>.'),
      makeWe('Worked Example 5.3 — Rational Inequality Integers', 'مثال محلول ٥.٣ — حل متباينة كسرية بدون ضرب المقام',
        'How many integers \\(x\\) satisfy \\(\\frac{x - 5}{x + 2} \\le 0\\)?', 'كم عدداً صحيحاً يحقق المتباينة \\(\\frac{x - 5}{x + 2} \\le 0\\)؟',
        'Critical roots are \\(x = -2\\) (excluded!) and \\(x = 5\\) (included). Testing signs gives \\(-2 \\lt x \\le 5\\). Integers \\(\\{-1, 0, 1, 2, 3, 4, 5\\}\\) total <strong>7</strong>.', 'نستثني صفر المقام \\(x=-2\\) وندرج \\(x=5\\) فتصبح الفترة \\((-2, 5]\\)، وعدد الأعداد الصحيحة فيها <strong>٧</strong>.'),
      makeWe('Worked Example 5.4 — Triangle Inequality on Line Segments', 'مثال محلول ٥.٤ — متباينة المثلث في القيمة المطلقة',
        'Find the minimum possible value of \\(|x - 3| + |x + 7|\\).', 'ما أصغر قيمة ممكنة للمقدار \\(|x - 3| + |x + 7|\\)؟',
        'Sum of distances from \\(x\\) to \\(-7\\) and \\(3\\) is minimized anywhere on the segment \\([-7, 3]\\) and equals the segment length: \\(3 - (-7) = \\mathbf{10}\\).', 'مجموع المسافتين عن النقطتين يبلغ حدّه الأدنى بينهما ويساوي المسافة الفاصلة بينهما: \\(3 - (-7) = \\mathbf{10}\\).'),
      makeWe('Worked Example 5.5 — Even-Multiplicity Polynomial Check', 'مثال محلول ٥.٥ — متباينة كثيرة حدود بعامل مكرر',
        'For what integer values of \\(x\\) is \\((x - 1)^2(x - 4)(x + 2) < 0\\)?', 'ما الأعداد الصحيحة التي تحقق المتباينة \\((x - 1)^2(x - 4)(x + 2) < 0\\)؟',
        'The square factor \\((x - 1)^2\\) is strictly positive everywhere except \\(x = 1\\) (where product = 0, failing \\(\\lt 0\\)). Remaining factor product \\((x - 4)(x + 2) \\lt 0\\) on \\(-2 \\lt x \\lt 4\\). Removing \\(x = 1\\) leaves \\(\\{-1, 0, 2, 3\\}\\) — <strong>4 integers</strong>.', 'المربع غير سالب دائماً ما عدا الصفر عند \\(x=1\\)؛ الفترة المفتوحة \\((-2, 4)\\) تضم خمسة أعداد صحيحة نطرح منها \\(x=1\\) فتتبقى <strong>٤ أعداد</strong>.'),
    ],
    practiceProblems: [
      makePp('How many integers satisfy \\(|2x - 1| \\le 7\\)?', 'كم عدداً صحيحاً يحقق المتباينة \\(|2x - 1| \\le 7\\)؟',
        'Unfold \\(-7 \\le 2x - 1 \\le 7 \\implies -6 \\le 2x \\le 8 \\implies -3 \\le x \\le 4\\). Count: \\(4 - (-3) + 1 = \\mathbf{8}\\).', 'بفك المتباينة نجد \\(-3 \\le x \\le 4\\)، وعدد الأعداد الصحيحة <strong>٨</strong>.',
        [['Split |2x - 1| <= 7 into -7 <= 2x - 1 <= 7.', 'فك القيمة المطلقة إلى متباينة مزدوجة.'], ['Add 1 and divide by 2.', 'أضف ١ واقسم على ٢.'], ['Count integers from -3 to 4 inclusive.', 'عدّ الأعداد من -٣ إلى ٤ شاملة الطرفين.']]),
      makePp('If \\(3 < a < 8\\) and \\(2 < b < 6\\), what is the largest integer possible for \\(a - b\\)?', 'إذا كان \\(3 < a < 8\\) و\\(2 < b < 6\\)، فما أكبر عدد صحيح لـ \\(a - b\\)؟',
        'Strict upper bound of \\(a - b\\) is \\(8 - 2 = 6\\); since strict inequality \\(a - b < 6\\), largest integer is <strong>5</strong>.', 'الحد الأعلى للفرق هو \\(8 - 2 = 6\\) (فترة مفتوحة)، فأكبر عدد صحيح أقل من ٦ هو <strong>٥</strong>.',
        [['Find strict upper bound of a (8) minus lower bound of b (2).', 'اطرح الحد الأدنى للعدد b من الحد الأعلى للعدد a.'], ['Check strict < inequality excludes 6.', 'تذكر أن المتباينة المفتوحة تستبعد ٦.'], ['Select nearest integer below 6.', 'اختر أكبر صحيح دون ٦.']]),
      makePp('Solve for all integers \\(n\\) such that \\(n^2 < 3n\\).', 'ما الأعداد الصحيحة التي تحقق \\(n^2 < 3n\\)؟',
        'Factor \\(n(n - 3) < 0 \\implies 0 < n < 3\\). Integers are <strong>1 and 2</strong>.', 'بتحليل \\(n(n-3) < 0\\) تقع الحلول بين ٠ و٣: الأعداد <strong>١ و٢</strong>.',
        [['Move 3n left: n² - 3n < 0.', 'انقل ٣n للطرف الأيسر.'], ['Do NOT divide by n directly.', 'لا تقسم على المتغير n.'], ['Check integers inside (0, 3).', 'اختبر الأعداد الصحيحة بين ٠ و٣.']]),
      makePp('For which real values is \\(\\sqrt{(x - 5)^2} = 5 - x\\)?', 'متى تتحقق المساواة \\(\\sqrt{(x - 5)^2} = 5 - x\\)؟',
        'Since \\(|x - 5| = 5 - x\\) iff \\(x - 5 \\le 0\\), it holds for all <strong>\\(x \\le 5\\)</strong>.', 'تتحقق المساواة فقط عندما يكون ما داخل القيمة المطلقة سالباً أو صفراً أي <strong>\\(x \\le 5\\)</strong>.',
        [['Replace sqrt((x-5)²) with |x - 5|.', 'حوّل الجذر التربيعي للمربع إلى قيمة مطلقة.'], ['Recall |u| = -u whenever u <= 0.', 'المطلقة تعكس الإشارة عندما تكون غير موجبة.'], ['Solve x - 5 <= 0.', 'احسب شرط x − 5 <= 0.']]),
      makePp('If \\(x > 0\\) and \\(x + \\frac{1}{x} \\ge 2\\) holds identically, when does equality hold?', 'إذا كان \\(x > 0\\)، فمتى يتحقق التساوي في \\(x + \\frac{1}{x} \\ge 2\\)؟',
        'Rewrite \\((x - 1)^2 / x = 0\\), which requires uniquely <strong>\\(x = 1\\)</strong>.', 'بجمع الفرق \\((x-1)^2/x = 0\\) يحدث التساوي عند <strong>\\(x = 1\\)</strong> فقط.',
        [['Subtract 2 from both sides and combine over x.', 'اطرح ٢ ووحّد المقام على x.'], ['Recognize numerator (x - 1)².', 'تعرّف على المربع الكامل في البسط.'], ['Find where (x - 1)² equals zero.', 'حدد قيمة x التي تجعل البسط صفراً.']]),
      makePp('How many integers lie in the solution to \\(1 < |x| < 5\\)?', 'كم عدداً صحيحاً يحقق \\(1 < |x| < 5\\)؟',
        'Both negative and positive tails qualify: \\(\\{-4,-3,-2\\}\\) and \\(\\{2,3,4\\}\\), totaling <strong>6 integers</strong>.', 'الحلول الصحيحة الموجبة والسالبة هي \\(\\{\\pm 2, \\pm 3, \\pm 4\\}\\) وعددها <strong>٦</strong>.',
        [['Remember negative integers whose magnitude lies between 1 and 5.', 'تذكر الأعداد السالبة بجانب الموجبة.'], ['Exclude -1, 0, 1 and -5, 5.', 'استثنِ -1, 0, 1 وكذلك 5 و -5.'], ['Count across both symmetric intervals.', 'عدّ القيم في الفترتين.']]),
    ],
    seeAlso: [
      { label: 'Exponents, Radicals & Factoring', chapterId: 'gmat-exponents-roots', trackId: 'gmat' },
      { label: 'Functions, Coordinate Lines & Sequences', chapterId: 'gmat-functions-sequences', trackId: 'gmat' },
    ],
  },
  {
    id: 'gmat-word-problems-sets',
    num: '7',
    titleEn: 'Word Problems, Venn Sets, Linear Systems & Digit Puzzles',
    titleAr: 'المسائل اللفظية ومخططات فن وألغاز الأعمار والأسعار',
    category: 'Quantitative Reasoning · Applied Algebra',
    weight: '~14% of QR · No Calc',
    topics: ['Two- & Three-Set Inclusion-Exclusion', '2×2 Cross-Tabulation Matrices', 'Age Shift & Coin/Ticket Systems', 'Upstream/Downstream & Break-Even'],
    domainList: [QR_DOMAINS.wp],
    fig1: {
      type: 'venn',
      title: 'Two-Track Analytics Training Overlap (N = 100)',
      sets: [
        { label: 'Python Analytics', only: 32, color: 'var(--fig-indigo)' },
        { label: 'Financial Modeling', only: 28, color: 'var(--fig-amber)' },
      ],
      intersection: 16,
      outside: 24,
    },
    fig1CapEn: 'Inclusion-exclusion across two sets separates Every-Member total cleanly into four disjoint regions: Only A (32), Both (16), Only B (28), and Neither (24).',
    fig1CapAr: 'يقسم مخطط فن المجموعتين إلى أربع مناطق منفصلة تماماً: الأول فقط، المشترك، الثاني فقط، وخارج المجموعتين.',
    fig2: {
      type: 'two_way_table',
      corner: 'Department',
      rows: ['Full-Time', 'Contract'],
      cols: ['SQL Certified', 'Not Certified'],
      data: [['42', '18'], ['14', '26']],
      caption: 'Cross-Tabulation Matrix: Staffing Status vs. Credential',
    },
    fig2CapEn: 'Two-way contingency matrices eliminate algebraic confusion whenever word problems split a cohort along two binary attributes simultaneously.',
    fig2CapAr: 'تحول الجداول المتقاطعة ثنائية الأبعاد المسائل النصية ذات التصنيفين إلى مصفوفة جمع مباشرة.',
    explorer: {
      title: b('⊙ Explorer · Overlapping Matrix & Linear Word-Problem Balance', '⊙ مستكشف · المصفوفة الثنائية واتزان المسائل اللفظية'),
      canvasId: 'gmatSetsCanvas',
      ariaLabel: b('Venn and Two-Way Set Matrix Explorer', 'مستكشف المجموعات والجداول المتقاطعة'),
      dataPanel: {
        btnId: 'gmatSetsDataBtn',
        panelId: 'gmatSetsDataPanel',
        descId: 'gmatSetsDataDesc',
        rowsId: 'gmatSetsDataRows',
        caption: b('Disjoint partition across 100 staff members', 'التقسيم المنفصل لإجمالي ١٠٠ عضو'),
        columns: [b('Subset', 'المجموعة'), b('Count', 'العدد')],
      },
      controls: [
        { id: 'gmatSetsA', label: b('Total Set A <b>\\(|A| =\\)</b>', 'إجمالي أ <b>\\(|A| =\\)</b>'), min: 20, max: 80, value: 48, step: 2, valueDisplayId: 'gmatSetsAV', valueDisplay: '48', ariaLabel: b('Total Set A', 'إجمالي أ') },
        { id: 'gmatSetsB', label: b('Total Set B <b>\\(|B| =\\)</b>', 'إجمالي ب <b>\\(|B| =\\)</b>'), min: 20, max: 80, value: 44, step: 2, valueDisplayId: 'gmatSetsBV', valueDisplay: '44', ariaLabel: b('Total Set B', 'إجمالي ب') },
        { id: 'gmatSetsOut', label: b('Neither <b>\\(N =\\)</b>', 'خارج المجموعتين <b>\\(N =\\)</b>'), min: 0, max: 40, value: 24, step: 2, valueDisplayId: 'gmatSetsOutV', valueDisplay: '24', ariaLabel: b('Neither count', 'عدد غير المشتركين') },
      ],
      readouts: [
        { id: 'gmatSetsBoth', label: b('Intersection |A ∩ B|', 'التقاطع'), colorClass: 'indigo', value: '16' },
        { id: 'gmatSetsOnlyOne', label: b('Exactly One Set', 'مجموعة واحدة فقط'), colorClass: 'amber', value: '60' },
      ],
      note: b('At fixed total 100, Intersection equals |A| + |B| + Neither - 100, and Exactly-One equals Total - Both - Neither.', 'بمعلومية الإجمالي ١٠٠، يساوي التقاطع مجموع المجموعتين والخارج مطروحاً منه ١٠٠.'),
    },
    tableCaptionEn: 'GMAT Quantitative Word Problem Translation Templates',
    tableCaptionAr: 'نماذج تحويل المسائل اللفظية إلى معادلات قياسية',
    headers: [b('Problem Archetype', 'نمط المسألة'), b('Algebraic / Matrix Setup', 'الصياغة السريعة'), b('Invariant / Pitfall Guard', 'تنبيه حاسم')],
    rows: [
      [b('Three Overlapping Sets', 'ثلاث مجموعات متداخلة'), b('\\(T = A+B+C - (AB+AC+BC) + ABC + N\\)', '\\(T = A+B+C - \\text{pairs} + ABC + N\\)'), b('Distinguish "Exactly 2" vs "At Least 2" sums carefully', 'فرّق بين "بالضبط اثنتان" و"اثنتان على الأقل"')],
      [b('Constant Age Difference', 'ثبات فارق العمر'), b('\\(A(t) - B(t) = \\Delta_0\\) constant', '\\(A - B = \\Delta_0\\) ثابت'), b('Add +t to BOTH ages simultaneously on future steps', 'أضف نفس الزمن t للطرفين عند الانتقال للمستقبل')],
      [b('Opposite vs Boat Current', 'حركة النهر والتيار'), b('\\(v_{\\text{down}} = b+c,\\; v_{\\text{up}} = b-c\\)', '\\(v_{\\text{down}} = b+c,\\; v_{\\text{up}} = b-c\\)'), b('Boat speed b is exact midpoint of upstream and downstream speeds', 'سرعة القارب في الماء الساكن هي متوسط سرعتي الذهاب والإياب')],
    ],
    texts: [
      b(
        '<p><strong>Two-Way Contingency Matrices &amp; Inclusion-Exclusion:</strong> When a GMAT word problem crosses two properties (e.g., Full-Time vs. Part-Time by Finance vs. Ops), draw a 2×2 table with Row/Column totals before writing equations. For three overlapping sets with counts of people belonging to "exactly one", "exactly two", or "all three" groups, sum counts without double-subtracting the center intersection \\(ABC\\).</p>',
        '<p><strong>المصفوفة الثنائية وقانون التضمين والاستثناء:</strong> عند تداخل صفتين ثنائيتين يوفّر الجدول الرباعي كتابة المجاهيل ويمنع الخلط بين المجاميع الفرعية. وفي المسائل ثلاثية المجموعات فرّق بدقة بين صياغة "مجموعتين بالضبط" و"مجموعتين على الأقل".</p>'
      ),
      b(
        '<p><strong>Age Ratios, Mixtures &amp; Fixed Budgets:</strong> The difference between two colleagues’ ages stays constant across every past and future year; solve ratio shifts cleanly by matching gap parts rather than expanding large systems. On linear pricing/ticket bundles \\(p_1 x + p_2 y = R\\) and \\(x + y = N\\), replace the cheaper or simpler variable by \\(N - x\\) to solve in one single-line mental subtraction.</p>',
        '<p><strong>مسائل الأعمار والتذاكر ذات الفئتين:</strong> فارق العمر بين شخصين يظل ثابتاً عبر الزمن، كما تتحول مسائل التذاكر والفئتين إلى تعويض خطي واحد بطرح الحد الأدنى مضروباً في العدد الكلي لإيجاد عدد تذاكر الفئة الأعلى فوراً.</p>'
      ),
      b(
        '<p><strong>Integer Diophantine Constraints &amp; Upstream/Downstream Motion:</strong> Word problems mentioning discrete crates, whole people, or intact boxes implicitly enforce <strong>non-negative integers</strong>—letting you filter \\(5x + 7y = 58\\) quickly modulo 5. For boats or planes moving with/against current \\(c\\), compute \\(b = \\frac{v_{\\text{with}} + v_{\\text{against}}}{2}\\) and \\(c = \\frac{v_{\\text{with}} - v_{\\text{against}}}{2}\\).</p>',
        '<p><strong>قيود الأعداد الصحيحة وحركة التيار:</strong> إذا ذكرت المسألة أعداداً كاملة من الأشخاص أو الصناديق فالحل مقيد بالأعداد الصحيحة الموجبة، مما يقلص الخيارات عبر البواقي؛ وفي حركة القوارب تساوي سرعة القارب الساكنة متوسط سرعتي مع وضد التيار.</p>'
      ),
    ],
    callouts: [
      ['def', b('● Exact-Group Counting Formula (3 Sets)', '● صيغة العد لثلاث مجموعات متداخلة'), b('<p>Total \\(= \\text{Only1} + \\text{Only2} + \\text{Only3} + \\text{Neither}\\), while \\(|A|+|B|+|C| = \\text{Only1} + 2(\\text{Only2}) + 3(\\text{Only3})\\).</p>', '<p>مجموع الأعضاء الثلاثة يضاعف أصحاب المجموعتين مرتين وأصحاب الثلاث مجموعات ثلاث مرات.</p>')],
      ['thm', b('📐 Ticket/Blend Assumption Shortcut', '📐 اختصار افتراض الكل بسعر واحد'), b('<p>For 30 passes selling at \\$12 and \\$20 totaling \\$440: if all 30 were \\$12, revenue would be \\$360; excess \\$80 divided by \\$8 gap = <strong>10 passes at \\$20</strong>.</p>', '<p>افترض جميع التذاكر بالسعر الأصغر، ثم اقسم فائض الإيراد على فرق السعرين لإيجاد عدد الفئة الأغلى فوراً.</p>')],
      ['tip', b('💡 Matrix Percentage Scaling (Set Total = 100)', '💡 افتراض الإجمالي ١٠٠ في نسب الجداول'), b('<p>When an overlapping-set question supplies ONLY percentages ("60% speak French, 45% Spanish, 15% neither") and asks a percentage, assume Total = 100 immediately.</p>', '<p>إذا وردت جميع المعطيات كنسب مئوية وكان المطلوب نسبة، افترض الإجمالي ١٠٠ لتتحول النسب إلى أعداد صحيحة سهلة.</p>')],
      ['warn', b('⚠️ Mixing "Both" vs "At Least Two" in 3-Set Problems', '⚠️ الخلط بين "مجموعتين بالضبط" و"اثنتين على الأقل"'), b('<p>Members in ALL THREE sets ALSO satisfy "at least two", whereas "exactly two" excludes them. Double-check the exact phrasing in every stem.</p>', '<p>المنتمون للثلاث مجموعات يُحسبون ضمن "اثنتين على الأقل" لكنهم مستبعدون من "اثنتين بالضبط".</p>')],
      ['pf', b('◆ Symmetric River Time Penalty', '◆ زمن الرحلة في التيار أطول دائماً'), b('<p>At fixed boat speed \\(b\\) in current \\(c > 0\\), round-trip time \\(\\frac{D}{b+c} + \\frac{D}{b-c} = \\frac{2Db}{b^2 - c^2} \\gt \\frac{2D}{b}\\): current ALWAYS slows down the total round trip.</p>', '<p>وجود تيار يزيد الزمن الكلي للذهاب والإياب مقارنة بالماء الساكن دائماً بسبب التربيع في المقام.</p>')],
    ],
    workedExamples: [
      makeWe('Worked Example 7.1 — Three-Set Exact Overlap', 'مثال محلول ٧.١ — المجموعات الثلاثية المتداخلة',
        'Among 90 engineers, 50 code in Python, 40 in SQL, and 35 in R. If 15 use all three languages and every engineer uses at least one, how many use EXACTLY two languages?', 'من بين ٩٠ مهندساً يستخدم ٥٠ بايثون و٤٠ قواعد البيانات و٣٥ لغة R، ويستخدم ١٥ الثلاث لغات والجميع لغة واحدة على الأقل. كم يستخدم لغتين بالضبط؟',
        'Use \\(\\text{Sum} = T + \\text{ExactlyTwo} + 2(\\text{AllThree})\\): \\(50+40+35 = 125 = 90 + E_2 + 2(15) \\implies E_2 = 125 - 120 = \\mathbf{5}\\).', 'مجموع القوائم ١٢٥ يساوي \\(90 + E_2 + 2(15)\\)، ومنها عدد من يستخدمون لغتين بالضبط يساوي <strong>٥</strong>.'),
      makeWe('Worked Example 7.2 — Constant Age Gap Shift', 'مثال محلول ٧.٢ — مسألة الأعمار وثبات الفارق',
        'Elena is 18 years older than Maya. Six years from now, Elena will be twice as old as Maya. How old is Elena today?', 'تكبر سارة أختها مريم بمقدار ١٨ عاماً، وبعد ٦ سنوات سيصبح عمر سارة ضعف عمر مريم. ما عمر سارة الآن؟',
        'Six years from now the gap is STILL 18: if Maya is \\(m\\) and Elena is \\(2m\\), then \\(2m - m = 18 \\implies\\) Maya is 18 and Elena is 36 then. Subtract 6 years: Elena today is <strong>30</strong>.', 'الفارق ١٨ يظل ثابتاً؛ بعد ٦ سنوات يكون عمر الأخت الصغرى ١٨ والكبرى ٣٦، فاليوم عمر سارة <strong>٣٠ عاماً</strong>.'),
      makeWe('Worked Example 7.3 — Fast Ticket System Excess', 'مثال محلول ٧.٣ — نظام التذاكر ثنائي السعر',
        'A museum sells 65 tickets for \\$1,140 across Adult (\\$22) and Youth (\\$12) tiers. How many Adult tickets sold?', 'بيع ٦٥ تذكرة بقيمة ١٬١٤٠ دولاراً بين فئتي الكبار (٢٢) والشباب (١٢). كم تذكرة كبار بيعت؟',
        'If all 65 were Youth (\\$12), revenue would be \\$780. Surplus \\(\\$1,140 - \\$780 = \\$360\\) divided by \\(\\$22 - \\$12 = \\$10\\) gives <strong>36 Adult tickets</strong>.', 'لو بيعت كلها بسعر ١٢ لبلغت ٧٨٠؛ الفائض ٣٦٠ نقسمه على فارق السعر ١٠ فينتج <strong>٣٦ تذكرة</strong>.'),
      makeWe('Worked Example 7.4 — Consecutive Even Sum Word Problem', 'مثال محلول ٧.٤ — الأعداد الزوجية المتتالية',
        'The sum of 5 consecutive odd integers is 175. What is the greatest integer in the list?', 'مجموع ٥ أعداد فردية متتالية يساوي ١٧٥. ما أكبر عدد فيها؟',
        'Middle term = \\(175 / 5 = 35\\); step up two odd steps: \\(35 + 4 = \\mathbf{39}\\).', 'الحد الأوسط يساوي المتوسط ٣٥، وبإضافة خطوتين زوجيتين ينتج أكبر عدد وهو <strong>٣٩</strong>.'),
      makeWe('Worked Example 7.5 — River Speed & Current Retrieval', 'مثال محلول ٧.٥ — سرعة القارب في اتجاهين',
        'A launch takes 3 hours to travel 72 km downstream and 4 hours to return 72 km upstream. What is the speed of the river current in km/h?', 'يقطع قارب ٧٢ كم مع التيار في ٣ ساعات ويعودها ضده في ٤ ساعات. ما سرعة التيار؟',
        'Downstream speed = \\(72/3 = 24\\) km/h; upstream speed = \\(72/4 = 18\\) km/h. Current speed = \\(\\frac{24 - 18}{2} = \\mathbf{3\\text{ km/h}}\\).', 'السرعة مع التيار ٢٤ وضده ١٨؛ نصف الفرق بينهما يعطي سرعة التيار <strong>٣ كم/ساعة</strong>.'),
    ],
    practiceProblems: [
      makePp('In a cohort of 80 managers, 52 know Excel, 44 know SQL, and 8 know neither. How many know BOTH?', 'من بين ٨٠ مديراً يجيد ٥٢ إكسل و٤٤ قواعد البيانات و٨ لا يجيدون أياً منهما. كم يجيد كليهما؟',
        '\\(52 + 44 + 8 - 80 = \\mathbf{24}\\) managers.', 'بتطبيق قانون التضمين: \\(52 + 44 + 8 - 80 = \\mathbf{24}\\).',
        [['Apply A + B + Neither - Total.', 'اجمع المجموعتين ومن لا يجيد أياً منهما ثم اطرح الإجمالي.'], ['Compute 52 + 44 + 8.', 'احسب ٥٢ + ٤٤ + ٨.'], ['Subtract 80.', 'اطرح ٨٠.']]),
      makePp('After spending \\(1/3\\) of a budget on equipment and \\(1/4\\) of the REMAINDER on software, \\$1,200 stays unspent. What was the starting budget?', 'أنفق فريق ثلث ميزانيته ثم ربع المتبقي، فتبقى ١٬٢٠٠ دولار. كم كانت الميزانية الأصلية؟',
        'Fraction remaining = \\(\\frac{2}{3} \\cdot \\frac{3}{4} = \\frac{1}{2}\\). Since half equals \\$1,200, budget was <strong>\\$2,400</strong>.', 'الكسر المتبقي \\(\\frac{2}{3} \\cdot \\frac{3}{4} = \\frac{1}{2}\\)، وبما أن النصف يساوي ١٬٢٠٠ فالميزانية <strong>٢٬٤٠٠ دولار</strong>.',
        [['Track remaining fraction (2/3) then remaining (3/4).', 'تتبع الكسر المتبقي في المرحلتين.'], ['Multiply 2/3 × 3/4 = 1/2.', 'اضرب الكسرين المتبقيين.'], ['Double $1,200.', 'اضرب الباقي في ٢.']]),
      makePp('Two trains 420 km apart start simultaneously toward each other at 80 km/h and 60 km/h. After how many hours do they meet?', 'انطلق قطاران المسافة بينهما ٤٢٠ كم في اتجاهين متقابلين بسرعة ٨٠ و٦٠ كم/ساعة. بعد كم ساعة يلتقيان؟',
        'Closing speed = \\(80 + 60 = 140\\) km/h; time = \\(420 / 140 = \\mathbf{3\\text{ hours}}\\).', 'السرعة النسبية ١٤٠ كم/ساعة؛ الزمن \\(420 \\div 140 = \\mathbf{3}\\) ساعات.',
        [['Add opposing speeds.', 'اجمع السرعتين المتقابلتين.'], ['Divide total separation by closing speed.', 'اقسم المسافة الفاصلة على مجموع السرعتين.'], ['Compute 420 / 140.', 'احسب ٤٢٠ ÷ ١٤٠.']]),
      makePp('A store sells bundles of 3 pens (\\$5) or single pens (\\$2). If exactly \\$29 is spent on a mix totaling the maximum possible pens, how many pens are bought?', 'تُباع حزمة من ٣ أقلام بـ ٥ دولارات أو قلم مفرد بـ ٢ دولار. إذا دُفع ٢٩ دولاراً لشراء أكبر عدد ممكن من الأقلام، فكم قلماً يُشترى؟',
        'Maximize bundles first (better rate \\$1.67/pen): 5 bundles = \\$25 leaves \\$4 = 2 singles (total \\(15 + 2 = \\mathbf{17\\text{ pens}}\\)).', 'نعظم الحزم: ٥ حزم (١٥ قلماً بـ ٢٥ دولاراً) مع قلمين مفردين بـ ٤ دولارات، بإجمالي <strong>١٧ قلماً</strong>.',
        [['Note 3-pack price is lower per pen (USD 1.67 < USD 2).', 'سعر القلم داخل الحزمة أرخص من المفرد.'], ['Try largest pack multiple under 29 keeping even dollar remainder for singles.', 'اختر أكبر عدد حزم يترك باقياً زوجياً يقبل القسمة على ٢.'], ['Count total pens.', 'اجمع عدد الأقلام الكلي.']]),
      makePp('Six consecutive integers sum to 141. Find the smallest integer.', 'ستة أعداد صحيحة متتالية مجموعها ١٤١. ما أصغر عدد فيها؟',
        'Median = \\(141 / 6 = 23.5\\), sitting between 23 and 24. Stepping down 2.5 units reaches <strong>21</strong> (list 21..26).', 'المتوسط ٢٣٫٥ بين ٢٣ و٢٤؛ الأعداد هي ٢١ إلى ٢٦، فأصغرها <strong>٢١</strong>.',
        [['Divide 141 by 6 for the center half-integer 23.5.', 'اقسم ١٤١ على ٦ لإيجاد المركز ٢٣٫٥.'], ['Pair the middle integers 23 and 24.', 'حدّد العددين الأوسطين ٢٣ و٢٤.'], ['Step two down from 23 to smallest.', 'انزل خطوتين من ٢٣ نحو الأصغر.']]),
      makePp('In an executive matrix, 60% of 150 delegates attend Finance, and 40% of ALL 150 delegates are Female. If 30 Female delegates attend Finance, how many Male delegates do NOT attend Finance?', 'من بين ١٥٠ مشاركاً يحضر ٦٠٪ جلسة المالية و٤٠٪ من الجميع نساء، وتحضر ٣٠ امرأة جلسة المالية. كم رجلاً لا يحضر جلسة المالية؟',
        'Total Female = 60 (30 in Finance, 30 outside). Total in Finance = 90 (60 Male, 30 Female). Since Total Male = 90, Male outside Finance = \\(90 - 60 = \\mathbf{30}\\).', 'إجمالي النساء ٦٠ (٣٠ بالمالية و٣٠ خارجها)، وإجمالي الرجال ٩٠ (٦٠ بالمالية و<strong>٣٠ خارجها</strong>).',
        [['Compute Total Finance (90) and Total Female (60).', 'احسب إجمالي المالية (٩٠) وإجمالي النساء (٦٠).'], ['Fill Male in Finance = 90 - 30 = 60.', 'أوجد عدد الرجال في المالية.'], ['Subtract from Total Male (150 - 60 = 90).', 'اطرح من إجمالي الرجال ٩٠.']]),
    ],
    seeAlso: [
      { label: 'Percents, Ratios & Rates', chapterId: 'gmat-percents-ratios-rates', trackId: 'gmat' },
      { label: 'Counting, Probability & Statistics', chapterId: 'gmat-counting-probability-stats', trackId: 'gmat' },
    ],
  },
];

const QR_CARDS_BY_CH = {
  'gmat-about': [
    [b('QR Structure & Pacing', 'هيكل الاستدلال الكمي'), b('21 Problem Solving MCQs in 45 min (~2.14 min/Q); No Calculator permitted.', '٢١ سؤال حل مشكلات في ٤٥ دقيقة (٢٫١٤ د/سؤال) بدون حاسبة.')],
    [b('Section & Total Scale', 'مقياس الدرجات'), b('Section scores run 60–90; Combined QR+DI+VR maps linearly to 205–805 (ends in 5).', 'درجة كل قسم ٦٠–٩٠ والدرجة الكلية ٢٠٥–٨٠٥ تنتهي دائماً بالرقم ٥.')],
    [b('Review & Edit Limit', 'تعديل الإجابات'), b('Bookmark unsure items and revise at most 3 answers before closing the QR section.', 'يمكن تمييز الأسئلة وتعديل ٣ إجابات كحد أقصى قبل إنهاء القسم.')],
    [b('Unanswered Penalty', 'عقوبة الترك'), b('GMAC penalizes blank items severely; always submit educated guesses before timeout.', 'ترك سؤال بلا إجابة يفرض خصماً أشد من الخطأ؛ أرسل دائماً تخميناً ذكياً.')],
    [b('QR Scope Update', 'نطاق المنهج المحدّث'), b('Euclidean geometry & DS removed from QR; Coordinate lines retained with pure Problem Solving.', 'أُلغيت الهندسة الإقليدية وكفاية البيانات من الكمي وبقيت الإحداثيات.')],
  ],
  'gmat-number-properties': [
    [b('Divisor Count Formula', 'عدد القواسم الموجبة'), b('If N = p₁^e₁·p₂^e₂···, positive divisors equal Π(e_i + 1). Odd iff square!', 'إذا تحلل العدد إلى قوى أولية فعدد القواسم Π(e_i + 1)، ويكون فردياً فقط للمربع.')],
    [b('Legendre Trailing Zeros', 'أصفار المضروب'), b('Trailing zeros of n! equal v₅(n!) = ⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + ...', 'الأصفار في نهاية n! تساوي مجموع القسمة الصحيحة على قوى ٥.')],
    [b('Units Digit Cycles', 'دورات الآحاد'), b('Cycles divide 4: {0,1,5,6} stay 1-period; {4,9} period 2; {2,3,7,8} period 4.', 'دورات الآحاد تقسم ٤؛ قوى 2,3,7,8 تتكرر كل ٤ درجات.')],
    [b('Terminating Decimals', 'الكسر المنتهي'), b('Reduced fraction a/b terminates iff denominator b has ONLY primes 2 and 5.', 'ينتهي الكسر المختزل عشرياً فقط إذا خلا مقامه من غير العاملين ٢ و٥.')],
    [b('Consecutive Product', 'الأعداد المتتالية'), b('Product of any k consecutive integers is strictly divisible by k!.', 'حاصل ضرب أي k أعداد متتالية يقبل القسمة دائماً على k!.')],
  ],
  'gmat-percents-ratios-rates': [
    [b('Multiplier Rule', 'المعاملات المئوية'), b('+p% then -q% equals factor (1 + p/100)(1 - q/100); +20% and -20% drops 4%.', 'الزيادة p% ثم الخصم q% تعطي المعامل (1+p/100)(1-q/100).')],
    [b('Harmonic Average Speed', 'السرعة المتوسطة التوافقية'), b('Equal-distance round trip at v₁, v₂ averages 2v₁v₂/(v₁+v₂) < (v₁+v₂)/2.', 'رحلة متساوية المسافة بسرعتين متوسطها 2v₁v₂/(v₁+v₂) أصغر من المتوسط الحسابي.')],
    [b('Alligation Mixture Seesaw', 'ميزان الخلطات'), b('Volume ratio Q₁:Q₂ equals inverse distance |c₂ - c_mix| : |c_mix - c₁|.', 'نسبة كميتي الخلط تساوي عكس بعدي التركيزين عن التركيز النهائي.')],
    [b('Combined Work Rate', 'العمل الجماعي'), b('Rates add linearly: 1/t₁ + 1/t₂ - 1/t_drain = 1/T_net.', 'المعدلات تُجمع وتُطرح مباشرة ولا تُجمع الأزمنة أبداً.')],
    [b('Percent Change Base', 'أساس التغير المئوي'), b('Percent change = (New - Old) / Old × 100%; never confuse % points vs % change.', 'اقسم دائماً على القيمة الأصلية وميّز بين النقطة المئوية والتغير النسبي.')],
  ],
  'gmat-algebra-equations': [
    [b('Vieta Sum & Product', 'صيغتا فييتا للجذور'), b('For ax² + bx + c = 0, root sum = -b/a and root product = c/a.', 'مجموع جذري التربيعية يساوي -b/a وحاصل ضربهما c/a.')],
    [b('Discriminant Regimes', 'المميز الديكارتي'), b('Δ = b² - 4ac: > 0 two real roots, = 0 double tangent root, < 0 no real root.', 'المميز يحدد عدد الجذور الحقيقية: موجب حلان، صفر حل مكرر، سالب لا جذور.')],
    [b('Difference of Squares', 'الفرق بين مربعين'), b('a² - b² = (a - b)(a + b) turns 3-digit differences into 2-second factors.', 'تحليل (a-b)(a+b) يختصر الفروق الكبيرة والحسابات بدون حاسبة.')],
    [b('Zero vs Infinite Systems', 'حالات النظام الخطي'), b('Parallel lines (no solution): a₁/a₂ = b₁/b₂ ≠ c₁/c₂; identical lines match all 3.', 'يتوازى المستقيمان بلا حل عند تساوي نسبة المعاملات واختلاف الثابت.')],
    [b('Symmetric Identities', 'المتطابقات المتناظرة'), b('(x + y)² - (x - y)² = 4xy and x² + y² = (x + y)² - 2xy skip solving roots.', 'استخرج x²+y² من المجموع والضرب مباشرة دون حساب الجذور.')],
  ],
  'gmat-exponents-roots': [
    [b('Smallest-Power Factor', 'إخراج أصغر أس'), b('a^m + a^{m+1} + a^{m+2} = a^m(1 + a + a²) converts sums into clean products.', 'اسحب أصغر أس عاملاً مشتركاً لتبسيط جمع القوى فوراً.')],
    [b('Fractional Powers', 'الأسس الكسرية'), b('a^{p/q} = (q-th root of a)^p: extract root first to shrink integers.', 'احسب الجذر قُبيل الرفع للأس لتصغير الأعداد ذهنياً.')],
    [b('Conjugate Cleaning', 'الإنطاق بالمرافق'), b('Multiply top/bottom by √a ∓ √b to erase radicals from the denominator.', 'اضرب بسطاً ومقاماً في المرافق لحذف الجذور من المقام.')],
    [b('Principal Root Symbol', 'الجذر الأساسي'), b('√(x²) = |x| (always non-negative), unlike equation x² = 9 which allows ±3.', 'الجذر التربيعي يعطي القيمة الموجبة دائماً و√(x²) = |x|.')],
    [b('Power Size Ordering', 'ترتيب قوى الكسور'), b('For 0 < x < 1: x³ < x² < x < √x < 1 < 1/x (higher power shrinks value!).', 'للكسور الموجبة دون الواحد تصغر القيمة بارتفاع الأس وتكبر بالجذر.')],
  ],
  'gmat-inequalities-abs': [
    [b('Modulus Distance Map', 'القيمة المطلقة كمسافة'), b('|x - c| <= r means x is within r units of center c: [c - r, c + r].', 'المتباينة |x - c| <= r تعني بعد x عن المركز c لا يتجاوز r.')],
    [b('Negate Variable Hazard', 'خطر الضرب في مجهول'), b('Never cross-multiply an inequality by an unknown x; collect zero on one side.', 'لا تضرب متباينة في مجهول؛ انقل الحدود لطرف واحد وحلّل الإشارة.')],
    [b('Interval Subtraction Rule', 'طرح فترات المتباينات'), b('Max(x - y) = max(x) - min(y); min(x - y) = min(x) - max(y).', 'أكبر فرق هو أكبر قيمة للأول مطروحاً منها أصغر قيمة للثاني.')],
    [b('Four-Corner Product', 'ضرب أطراف الفترتين'), b('Check all 4 endpoints {ac, ad, bc, bd} whenever intervals cross zero.', 'عند تداخل الإشارات اختبر حواصل ضرب الأطراف الأربعة لتحديد المدى.')],
    [b('Even-Power Critical Touch', 'الأس الزوجي على خط الأعداد'), b('Squared factors (x - k)² stay >= 0 without flipping sign across x = k.', 'العوامل المربعة لا تعكس الإشارة حول جذرها عند اختبار الفترات.')],
  ],
  'gmat-functions-sequences': [
    [b('Perpendicular Slopes', 'تعامد المستقيمات'), b('Non-vertical lines satisfy m₁ · m₂ = -1; horizontal (m=0) meets vertical (x=c).', 'ميل المتعامدين حاصل ضربهما -١؛ والمستقيم الأفقي يعامد الرأسي.')],
    [b('Horizontal Graph Shift', 'الإزاحة الأفقية'), b('g(x) = f(x - h) shifts graph RIGHT by h (opposite sign inside parentheses).', 'الدالة f(x - h) تزيح المنحنى لليمين بمقدار h عكس الإشارة الظاهرة.')],
    [b('Gauss Arithmetic Sum', 'مجموع غاوس'), b('Count = (last - first)/step + 1; Sum = Count × (first + last)/2.', 'المجموع يساوي عدد الحدود مضروباً في متوسط الحد الأول والأخير.')],
    [b('Infinite Geometric Series', 'الهندسية اللانهائية'), b('When |r| < 1, infinite sum converges strictly to S_∞ = a₁ / (1 - r).', 'عندما |r| < 1 يتقارب المجموع اللانهائي إلى a₁ / (1 - r).')],
    [b('Telescoping Series', 'المتتابعات التلسكوبية'), b('Write 1/[k(k+1)] = 1/k - 1/(k+1) so middle terms cancel cleanly.', 'بالتجزئة 1/k - 1/(k+1) تختصر الحدود المتوسطة ويبقى الطرفان فقط.')],
  ],
  'gmat-word-problems-sets': [
    [b('Two-Set Inclusion Rule', 'قانون المجموعتين'), b('Total = |A| + |B| - |A ∩ B| + Neither; rearrange quickly to find overlap.', 'الإجمالي = أ + ب − التقاطع + خارج المجموعتين.')],
    [b('Three-Set Exact Formula', 'المجموعات الثلاثية'), b('|A|+|B|+|C| = Total - Neither + Exactly2 + 2·(All3).', 'مجموع المجموعات الثلاث يحسب التداخل الثنائي مرتين والثلاثي ثلاث مرات.')],
    [b('Constant Age Difference', 'ثبات فارق العمر'), b('Age difference A - B remains fixed regardless of past or future shifts.', 'الفارق العمري بين شخصين ثابت دائماً في الماضي والحاضر والمستقبل.')],
    [b('Boat & Current Midpoint', 'القارب والتيار'), b('Still-water speed b = (down + up)/2; current c = (down - up)/2.', 'سرعة القارب الساكنة متوسط الذهاب والإياب وسرعة التيار نصف الفرق.')],
    [b('Two-Tier Bundle Shortcut', 'حساب التذاكر السريع'), b('Assume all items at lower tier cost; divide surplus by per-item price delta.', 'احسب التكلفة بافتراض السعر الأدنى واقسم الفائض على فرق السعرين.')],
  ],
  'gmat-counting-probability-stats': [
    [b('Permutation vs Combination', 'التباديل مقابل التوافيق'), b('Order matters: P(n,r) = n!/(n-r)!; order ignored: C(n,r) = n!/[r!(n-r)!].', 'الترتيب مهم في التباديل ومُهمل في التوافيق.')],
    [b('Complement At-Least-One', 'احتمال واحد على الأقل'), b('P(at least one) = 1 - P(none) avoids summing multiple disjoint cases.', 'احتمال حدوث واحد على الأقل يساوي ١ ناقص احتمال عدم وقوع أي شيء.')],
    [b('Repeated Letters & Circle', 'التكرار والدائرة'), b('Indistinguishable swaps divide k!; circular seats with n items give (n - 1)!.', 'نقسم على مضروب التكرار، والترتيب الدائري لـ n عنصراً يساوي (n-1)!.')],
    [b('Linear Rescaling on Spread', 'التحويل الخطي للتشتت'), b('Adding +c leaves SD/IQR invariant; scaling by k multiplies SD and IQR by |k|.', 'الجمع يترك الانحراف ثابتاً والضرب في k يضرب الانحراف في |k|.')],
    [b('Bayes 1,000-Grid Setup', 'جدول ١٬٠٠٠ لبايز'), b('Convert % trees onto 1,000 concrete items to divide target share over row.', 'حوّل النسب الشرطية إلى ١٬٠٠٠ عنصر افتراضي لتبسيط احتمال بايز.')],
  ],
};

// Pure-QR replacements for PS_50 indices that previously held DI/TPA/MSR items ([5, 8, 16, 36..44, 48])
const QR_PS_PATCH = {
  5: {
    diff: 'Intermediate',
    q: 'The linear supply graph \\(y = 2x + 15\\) meets the demand line \\(y = -x + 45\\) at the equilibrium point shown above. What is the \\(y\\)-coordinate of equilibrium?',
    qa: 'يتقاطع مستقيما العرض \\(y = 2x + 15\\) والطلب \\(y = -x + 45\\) عند نقطة التوازن أعلاه. ما الإحداثي الصادي لنقطة التوازن؟',
    s: '<p>Equate \\(2x + 15 = -x + 45 \\implies 3x = 30 \\implies x = 10\\). Substitute back into either equation: \\(y = 2(10) + 15 = 35\\). <strong>Final Answer: \\(35\\)</strong></p>',
    sa: '<p>بمساواة المعادلتين نجد \\(3x = 30 \\implies x = 10\\)، وبالتعويض نحصل على \\(y = 35\\). <strong>الإجابة النهائية: \\(35\\)</strong></p>',
    fig: { type: 'fn', title: 'Supply vs Demand Linear Intersection', xrange: [0, 20], yrange: [0, 60], fns: [{ fn: '2*x + 15', color: 'var(--fig-indigo)', label: 'y = 2x + 15' }, { fn: '-x + 45', color: 'var(--fig-teal)', label: 'y = -x + 45' }], points: [{ x: 10, y: 35, label: 'Equilibrium' }] },
  },
  8: {
    diff: 'Intermediate',
    q: 'From the cross-tabulation table above showing 100 analysts split by Level and Track, if one Quantitative analyst is picked at random, what fraction are Senior?',
    qa: 'من الجدول أعلاه لـ ١٠٠ محلل، إذا اختير محلل كمي عشوائياً، فما الكسر الذي يمثل المحللين الأقدم؟',
    s: '<p>Column Total for Quantitative is \\(28 + 12 = 40\\) analysts. Of those 40 Quantitative analysts, \\(28\\) are Senior, giving \\(\\frac{28}{40} = \\frac{7}{10}\\) (70%). <strong>Final Answer: \\(\\frac{7}{10}\\)</strong></p>',
    sa: '<p>إجمالي الكمي ٤٠ محللاً منهم ٢٨ أقدم؛ النسبة \\(\\frac{28}{40} = \\frac{7}{10}\\). <strong>الإجابة النهائية: \\(\\frac{7}{10}\\)</strong></p>',
    fig: { type: 'two_way_table', corner: 'Level', rows: ['Senior', 'Associate'], cols: ['Quantitative', 'Strategy'], data: [['28', '22'], ['12', '38']], caption: 'Analyst Staffing & Specialization Table' },
  },
  16: {
    diff: 'Intermediate',
    q: 'From the regional branch revenue table above totaling \\$100M, what is the aggregate company operating profit in millions of dollars?',
    qa: 'من جدول الإيرادات الإقليمية أعلاه بإجمالي ١٠٠ مليون دولار، ما إجمالي الربح التشغيلي للشركة بالمليون دولار؟',
    s: '<p>Multiply each branch revenue by its margin: North \\(40(0.25) = 10\\), Central \\(35(0.20) = 7\\), South \\(25(0.16) = 4\\). Summing yields \\(10 + 7 + 4 = \\$21\\text{M}\\). <strong>Final Answer: \\(\\$21\\text{M}\\)</strong></p>',
    sa: '<p>أرباح الفروع تساوي \\(10 + 7 + 4 = 21\\) مليون دولار. <strong>الإجابة النهائية: \\(\\$21\\text{M}\\)</strong></p>',
    fig: { type: 'two_way_table', corner: 'Branch', rows: ['North', 'Central', 'South'], cols: ['Revenue ($M)', 'Margin'], data: [['40', '25%'], ['35', '20%'], ['25', '16%']], caption: 'Branch Revenue & Profit Margin Breakdown' },
  },
  36: {
    diff: 'Intermediate',
    q: 'Without a calculator, compute \\(\\frac{3^{12} + 3^{11}}{4 \\cdot 3^9}\\).',
    qa: 'بدون حاسبة، احسب قيمة \\(\\frac{3^{12} + 3^{11}}{4 \\cdot 3^9}\\).',
    s: '<p>Extract smallest power \\(3^{11}\\) in the numerator: \\(3^{11}(3 + 1) = 4 \\cdot 3^{11}\\). Canceling \\(4\\) and subtracting exponents yields \\(3^{11 - 9} = 3^2 = 9\\). <strong>Final Answer: \\(9\\)</strong></p>',
    sa: '<p>بإخراج \\(3^{11}\\) عاملاً مشتركاً واختصار ٤ ينتج \\(3^2 = 9\\). <strong>الإجابة النهائية: \\(9\\)</strong></p>',
  },
  37: {
    diff: 'Challenge',
    q: 'If \\(81^{k - 1} = 27^{k + 2}\\), what is the exact value of \\(k\\)?',
    qa: 'إذا كان \\(81^{k - 1} = 27^{k + 2}\\)، فما قيمة \\(k\\)؟',
    s: '<p>Rewrite both sides in prime base 3: \\(3^{4(k-1)} = 3^{3(k+2)}\\). Setting exponents equal gives \\(4k - 4 = 3k + 6 \\implies k = 10\\). <strong>Final Answer: \\(10\\)</strong></p>',
    sa: '<p>بتوحيد الأساس على ٣ نجد \\(4k - 4 = 3k + 6 \\implies k = 10\\). <strong>الإجابة النهائية: \\(10\\)</strong></p>',
  },
  38: {
    diff: 'Intermediate',
    q: 'How many positive integers \\(x\\) satisfy the inequality \\(|2x - 7| \\lt 5\\)?',
    qa: 'كم عدداً صحيحاً موجباً يحقق المتباينة \\(|2x - 7| \\lt 5\\)؟',
    s: '<p>Expand \\(-5 \\lt 2x - 7 \\lt 5\\), add 7 to obtain \\(2 \\lt 2x \\lt 12\\), and divide by 2: \\(1 \\lt x \\lt 6\\). Qualifying positive integers are \\(\\{2, 3, 4, 5\\}\\), a total of 4 integers. <strong>Final Answer: \\(4\\)</strong></p>',
    sa: '<p>بفك المتباينة نحصل على \\(1 \\lt x \\lt 6\\)، والأعداد الصحيحة الموجبة هي \\(\\{2, 3, 4, 5\\}\\) وعددها ٤. <strong>الإجابة النهائية: \\(4\\)</strong></p>',
  },
  39: {
    diff: 'Challenge',
    q: 'Find the sum of all real roots of the absolute-value equation \\(|x - 3| = 2|x - 9|\\).',
    qa: 'ما مجموع الحلول الحقيقية للمعادلة \\(|x - 3| = 2|x - 9|\\)؟',
    s: '<p>Same-sign branch: \\(x - 3 = 2x - 18 \\implies x = 15\\). Opposite-sign branch: \\(x - 3 = -2x + 18 \\implies 3x = 21 \\implies x = 7\\). Summing gives \\(15 + 7 = 22\\). <strong>Final Answer: \\(22\\)</strong></p>',
    sa: '<p>الحلان هما ١٥ و٧، ومجموعهما يساوي \\(15 + 7 = 22\\). <strong>الإجابة النهائية: \\(22\\)</strong></p>',
  },
  40: {
    diff: 'Intermediate',
    q: 'Rationalize the denominator and simplify \\(\\frac{20}{\\sqrt{13} - \\sqrt{8}}\\) (or express \\(\\frac{12}{\\sqrt{7} - 2}\\)). Compute \\(\\frac{12}{\\sqrt{7} - 2}\\).',
    qa: 'أنطق المقام وبسّط المقدار \\(\\frac{12}{\\sqrt{7} - 2}\\) لأبسط صورة.',
    s: '<p>Multiply top and bottom by the conjugate \\(\\sqrt{7} + 2\\): denominator becomes \\(7 - 4 = 3\\). Dividing \\(12 / 3 = 4\\) produces \\(4(\\sqrt{7} + 2) = 4\\sqrt{7} + 8\\). <strong>Final Answer: \\(4\\sqrt{7} + 8\\)</strong></p>',
    sa: '<p>بالضرب في المرافق يصبح المقام \\(7 - 4 = 3\\)، وبالاختصار ينتج \\(4\\sqrt{7} + 8\\). <strong>الإجابة النهائية: \\(4\\sqrt{7} + 8\\)</strong></p>',
  },
  41: {
    diff: 'Intermediate',
    q: 'In an executive cohort of 120 delegates, 75 speak Spanish, 65 speak French, and 15 speak neither. How many delegates speak BOTH languages?',
    qa: 'من بين ١٢٠ مشاركاً يتحدث ٧٥ الإسبانية و٦٥ الفرنسية و١٥ لا يتحدثان أياً منهما. كم مشاركاً يتحدث اللغتين معاً؟',
    s: '<p>Apply inclusion-exclusion: \\(|S \\cap F| = 75 + 65 + 15 - 120 = 155 - 120 = 35\\) bilingual delegates. <strong>Final Answer: \\(35\\)</strong></p>',
    sa: '<p>بتطبيق قانون التضمين: \\(75 + 65 + 15 - 120 = 35\\) مشاركاً. <strong>الإجابة النهائية: \\(35\\)</strong></p>',
  },
  42: {
    diff: 'Challenge',
    q: 'An analyst spends \\(1/4\\) of an initial bonus on books and then \\(2/5\\) of the REMAINDER on software, leaving \\$540 unspent. What was the total initial bonus?',
    qa: 'أنفق محلل ربع مكافأته ثم خمسيْ المتبقي، فتبقى لديه ٥٤٠ دولاراً. كم كانت المكافأة الأصلية؟',
    s: '<p>Multiply surviving fractions sequentially: \\(\\frac{3}{4} \\times \\frac{3}{5} = \\frac{9}{20}\\) remains. Setting \\(\\frac{9}{20}B = 540\\) gives \\(B = 540 \\times \\frac{20}{9} = 60 \\times 20 = \\$1,200\\). <strong>Final Answer: \\(\\$1,200\\)</strong></p>',
    sa: '<p>الكسر المتبقي \\(\\frac{9}{20}B = 540\\)، ومنها قيمة المكافأة الكلية \\(60 \\times 20 = \\$1,200\\). <strong>الإجابة النهائية: \\(\\$1,200\\)</strong></p>',
  },
  43: {
    diff: 'Intermediate',
    q: 'Evaluate \\(16^{3/2} - 27^{2/3} + 8^{-1/3}\\) as an exact simplified fraction.',
    qa: 'احسب قيمة \\(16^{3/2} - 27^{2/3} + 8^{-1/3}\\) في صورة كسر مبسط.',
    s: '<p>Take roots before powers: \\(16^{3/2} = 4^3 = 64\\), \\(27^{2/3} = 3^2 = 9\\), and \\(8^{-1/3} = \\frac{1}{2}\\). Combine: \\(64 - 9 + \\frac{1}{2} = 55\\frac{1}{2} = \\frac{111}{2}\\). <strong>Final Answer: \\(\\frac{111}{2}\\)</strong></p>',
    sa: '<p>نحسب كل حد: \\(64 - 9 + \\frac{1}{2} = \\frac{111}{2}\\). <strong>الإجابة النهائية: \\(\\frac{111}{2}\\)</strong></p>',
  },
  44: {
    diff: 'Challenge',
    q: 'If \\(-5 \\le p \\le 2\\) and \\(-3 \\le q \\le 4\\), what is the greatest possible value of \\(p^2 - 2pq\\) or simpler: the product \\(pq\\) subtracted from 10? Compute the maximum of \\(10 - pq\\).',
    qa: 'إذا كان \\(-5 \\le p \\le 2\\) و\\(-3 \\le q \\le 4\\)، فما أكبر قيمة ممكنة للمقدار \\(10 - pq\\)؟',
    s: '<p>To maximize \\(10 - pq\\), minimize the product \\(pq\\). Testing four corners yields \\((-5)(4) = -20\\), \\((-5)(-3) = 15\\), \\((2)(-3) = -6\\), and \\((2)(4) = 8\\). Minimum \\(pq = -20\\), so max \\(10 - (-20) = 30\\). <strong>Final Answer: \\(30\\)</strong></p>',
    sa: '<p>لتعظيم \\(10 - pq\\) نصغّر \\(pq\\) باختبار الأطراف؛ أصغر حاصل ضرب هو \\(-5 \\times 4 = -20\\)، فيكون المقدار الأعظم <strong>٣٠</strong>.</p>',
  },
  48: {
    diff: 'Intermediate',
    q: 'Noah is 24 years older than Liam. Eight years from now, Noah will be 3 times as old as Liam. How old is Noah today?',
    qa: 'يكبر نوح شقيقه بمقدار ٢٤ عاماً، وبعد ٨ أعوام سيصبح عمره ثلاثة أمثال عمر شقيقه. ما عمر نوح الآن؟',
    s: '<p>Eight years from now, Noah minus Liam still equals 24, so \\(3L - L = 24 \\implies L_{\\text{fut}} = 12\\) and Noah then is \\(36\\). Subtract 8 years to return to today: Noah is \\(36 - 8 = 28\\). <strong>Final Answer: \\(28\\)</strong></p>',
    sa: '<p>الفارق ٢٤ يظل ثابتاً، وبعد ٨ أعوام يكون عمر الأخ ١٢ ونوح ٣٦؛ فاليوم عمر نوح \\(36 - 8 = 28\\) عاماً. <strong>الإجابة النهائية: \\(28\\)</strong></p>',
  },
};

// Clean wording on QR_PS_PATCH[40] & [44] (zero 'or simpler')
QR_PS_PATCH[40].q = 'Without a calculator, rationalize the denominator and simplify \\(\\frac{12}{\\sqrt{7} - 2}\\).';
QR_PS_PATCH[44].q = 'If \\(-5 \\le p \\le 2\\) and \\(-3 \\le q \\le 4\\), what is the greatest possible value of \\(10 - pq\\)?';

module.exports = {
  QR_DOMAINS,
  EXTRA_QR_SPECS,
  QR_CARDS_BY_CH,
  QR_PS_PATCH,
};
