'use strict';

function b(en, ar) {
  return { en, ar };
}

const P_AT = b(
  '<p><strong>Graduate Aptitude Architecture (ETEC / Qiyas PGAT):</strong> Unlike high-school GAT (<em>Qudrat</em>), Saudi Arabia’s <strong>Post-Graduate General Aptitude Test</strong> (اختبار القدرات العامة للجامعيين) evaluates university graduates applying to Master’s and PhD programs, postgraduate diplomas, scholarship fellowships, and graduate military tracks. Delivered <strong>100% as a section-locked Digital CBT</strong> (~120–144 items across 6 timed sections in ~125–150 minutes, strictly <strong>no calculator</strong>), PGAT probes deeper quantitative synthesis, logical syllogisms, critical deduction, number &amp; matrix sequences, and spatial/shape transformation.</p>',
  '<p><strong>بنية اختبار القدرات العامة للجامعيين (قياس):</strong> يقيس اختبار القدرات العامة للجامعيين الذي تقدمه هيئة تقويم التعليم والتدريب (مركز قياس) الاستعداد التحليلي والمنطقي لخريجي البكالوريوس المتقدمين لبرامج الماجستير والدكتوراه والدبلومات العليا والابتعاث والكليات العسكرية. يُعقد الاختبار <strong>محوسباً فقط (Digital CBT)</strong> عبر <strong>٦ أقسام زمنية مقفلة</strong> (نحو ٢٤ سؤالاً في ٢٥ دقيقة لكل قسم، وبمنع تام للآلة الحاسبة) لقياس الاستدلال الكمي المتقدم، والمقارنات الكمية، والمنطق الرياضي والاستنتاج، والمتتابعات والأنماط، والهندسة والاستدلال المكاني.</p>'
);

const CH_RICH = {
  'pgat-about': {
    texts: [
      P_AT,
      b(
        '<p><strong>Section-Lock Timing &amp; Score Scaling (65 Mean / 10 SD):</strong> Each Qiyas PGAT CBT block locks when its ~25-minute timer expires—you cannot jump backward to earlier sections. Scores map onto the <strong>100-point Qiyas scale</strong> where competitive graduate admission benchmarks typically range from <strong>70+ (good)</strong> to <strong>80–85+ (top 5%–10% competitive scholarships &amp; PhD tracks)</strong>. Zero guessing penalty applies, so every section must finish with 100% of items answered.</p>',
        '<p><strong>إدارة الأقسام المقفلة ومقياس الـ ١٠٠ درجة:</strong> يغلق النظام المحوسب كل قسم فور انتهاء وقته (~٢٥ دقيقة) ولا يسمح بالرجوع للأقسام السابقة. تُرصد الدرجة النهائية على مقياس قياس من ١٠٠ (متوسط ٦٥ وانحراف معياري ١٠)؛ وغالباً ما تشترط برامج الدراسات العليا المرموقة والابتعاث الحصول على <strong>٧٥ إلى ٨٥+</strong>. وبما أنه لا يوجد خصم على الخطأ، يجب عدم ترك أي سؤال دون إجابة.</p>'
      ),
      b(
        '<p><strong>ClipSAT Four-Pass Pacing System:</strong> On graduate quantitative sections, target <strong>~55 seconds per item</strong>: Pass 1 sweeps direct mental arithmetic and pattern recognition in under 35s; Pass 2 flags algebra/rate setups and multi-statement syllogisms; Pass 3 resolves heavy tables or 3D nets; Pass 4 conducts an elimination guess on remaining flagged items 90 seconds before lock.</p>',
        '<p><strong>استراتيجية المسح الرباعي في قدرات الجامعيين:</strong> استهدف معدل <strong>٥٥ ثانية لكل سؤال</strong>: في الجولة الأولى أنجز الحساب الذهني المباشر والأنماط في أقل من ٣٥ ثانية، وضع علامة تمييز (Flag) لمسائل القياس المنطقي المركب أو قراءة الجداول الكثيفة للعودة إليها في الدقائق الأخيرة دون هدر وقت القسم.</p>'
      ),
    ],
    callouts: [
      ['def', b('● Official PGAT CBT Scope & Section Mix', '● الهيكل الرسمي لاختبار قدرات الجامعيين (قياس)'), b('<p>ETEC / Qiyas assesses five analytical pillars: <strong>Quantitative Problem Solving</strong>, <strong>Quantitative Comparisons (A vs. B)</strong>, <strong>Logical &amp; Deductive Syllogisms</strong>, <strong>Sequences &amp; Matrix Patterns</strong>, and <strong>Spatial / Non-Verbal Shapes</strong> alongside Verbal comprehension.</p>', '<p>تتكوّن أقسام القياس المنهجية في اختبار قدرات الجامعيين من خمسة محاور رئيسية يغطيها ClipSAT بالكامل: الاستدلال الكمي، المقارنات الكمية للجامعيين، الاستدلال المنطقي والاستنتاجي، المتتابعات ومصفوفات الأشكال، والهندسة والقدرة المكانية (إضافة إلى القسم اللفظي خارج نطاق الرياضيات).</p>')],
      ['thm', b('📐 The Graduate Pacing Invariant', '📐 قاعدة التوازن الزمني للجامعيين'), b('<p>Every question in a 24-item PGAT section carries equal scoring weight. Spending 4 minutes on one spatial rotation puzzle costs three routine arithmetic/ratio points.</p>', '<p>تحمل جميع الأسئلة داخل القسم الواحد الوزن النسبي نفسه في المقياس الأولي؛ لذا فإن إنفاق ٤ دقائق على لغز مكاني واحد يحرمك من ٣ أسئلة مباشرة في الحساب والمنطق.</p>')],
      ['tip', b('💡 Zero Blank-Penalty Strategy', '💡 مبدأ تعبئة جميع الإجابات'), b('<p>Qiyas applies zero negative marking. With 60 seconds left in any locked section, verify all flagged items receive an educated choice rather than an empty bubble.</p>', '<p>لا يوجد خصم على الإجابات الخاطئة في قياس. قبل إغلاق القسم بدقيقة واحدة راجع قائمة الأسئلة المؤجلة واختر أقرب استبعاد منطقي دون ترك أي فراغ.</p>')],
      ['warn', b('⚠️ PGAT-Specific Trap: Treating High-School Qudrat as Sufficient', '⚠️ تنبيه مهم: الفرق بين قدرات الثانوية وقدرات الجامعيين'), b('<p>Graduate Qiyas adds formal categorical syllogisms, multi-rule number matrices, mental weighted averages without calculators, and abstract 2D/3D cube-net folding not emphasized on Grade 11–12 GAT.</p>', '<p>يتميّز قدرات الجامعيين بمسائل القياس المنطقي (كل، بعض، لا شيء)، ومصفوفات الأعداد والأشكال ثنائية الأبعاد، والربط الإحصائي للجداول، وتدوير وطيّ المكعبات المجردة بشكل أعمق من قدرات المرحلة الثانوية.</p>')],
      ['pf', b('◆ Expected Value of Option Elimination', '◆ البرهان الرياضي لقيمة استبعاد الخيارات'), b('<p>Random 4-choice guessing yields expected value \\(E = \\tfrac{1}{4}(1) = 0.25\\) points per item; eliminating two impossible choices raises expected value to \\(E = \\tfrac{1}{2}(1) = 0.50\\) points, directly boosting scaled Qiyas percentile.</p>', '<p>التخمين العشوائي بين ٤ خيارات يمنح قيمة متوقعة \\(0.25\\)، بينما يرفع استبعاد خيارين مستحيلين بالمنطق أو التقدير احتمال الصحة إلى \\(0.50\\) مما يضيف ٥ إلى ٨ درجات موزونة في النتيجة النهائية.</p>')],
    ],
  },
  'pgat-arithmetic-ratios': {
    texts: [
      b(
        '<p><strong>Mental Arithmetic, Benchmark Fractions &amp; Commercial Ratios:</strong> Graduate aptitude problems blend proportional splits, successive discount/VAT adjustments (such as 15% VAT reversals), partnership profit-sharing, weighted research stipends, and work-rate combinations where paper-and-pencil speed separates top percentiles.</p>',
        '<p><strong>الحساب الذهني السريع والكسور المرجعية والمعاملات المالية:</strong> تمزج مسائل الحساب للجامعيين بين النسب المركبة، والزيادات والخصومات المتعاقبة (مثل حساب السعر الأصلي قبل ضريبة القيمة المضافة ١٥٪)، وتوزيع الأرباح بين الشركاء، والمتوسط المرجح، ومعدلات العمل المشترك دون آلة حاسبة.</p>'
      ),
      b(
        '<p><strong>Fraction-Decimal Fluency &amp; Reverse Percent Formula:</strong> Memorizing exact equivalents—\\(\\tfrac{1}{6} \\approx 16.67\\%\\), \\(\\tfrac{1}{7} \\approx 14.29\\%\\), \\(\\tfrac{1}{8} = 12.5\\%\\), \\(\\tfrac{1}{9} \\approx 11.11\\%\\), \\(\\tfrac{1}{12} \\approx 8.33\\%\\)—turns 30-second division into instant 3-second scaling.</p>',
        '<p><strong>إتقان الكسور الشهيرة وعكس النسبة المئوية:</strong> حفظ المكافئات الدقيقة مثل \\(\\tfrac{1}{8} = 12.5\\%\\) و\\(\\tfrac{1}{6} \\approx 16.67\\%\\) و\\(\\tfrac{1}{9} \\approx 11.11\\%\\) يحول عمليات القسمة الطويلة إلى ضرب ذهني فوري، كما يمنع الوقوع في خطأ عكس النسبة بعد الزيادة أو النقصان.</p>'
      ),
      b(
        '<p><strong>Combined Work, Pipes &amp; Harmonic Average Speed:</strong> When Agent A finishes a task in \\(a\\) hours and Agent B in \\(b\\) hours, combined completion time is \\(T = \\frac{ab}{a+b}\\). For equal-distance round trips at speeds \\(v_1\\) and \\(v_2\\), average speed is strictly the harmonic mean \\(\\frac{2v_1 v_2}{v_1 + v_2}\\), always less than the arithmetic mean.</p>',
        '<p><strong>معدلات الإنجاز المشترك والسرعة المتوسطة التوافقية:</strong> إذا أنجز شخص عملاً في \\(a\\) ساعة وآخر في \\(b\\) ساعة فالزمن المشترك يساوي حاصل ضربهما على مجموعهما \\(\\frac{ab}{a+b}\\). وفي رحلات الذهاب والإياب لمسافات متساوية تكون السرعة المتوسطة هي الوسط التوافقي \\(\\frac{2v_1 v_2}{v_1 + v_2}\\) دائماً.</p>'
      ),
    ],
    callouts: [
      ['def', b('● Successive Percent Change Identity', '● قانون التغير المئوي المتعاقب'), b('<p>Applying \\(+p\\%\\) followed by \\(+q\\%\\) yields net percent change \\(p + q + \\frac{pq}{100}\\%\\) (signed negative for discounts). Thus \\(+20\\%\\) then \\(-20\\%\\) gives \\(20 - 20 - 4 = -4\\%\\), never zero.</p>', '<p>تطبيق تغير بنسبة \\(p\\%\\) متبوعاً بتغير \\(q\\%\\) يعطي تغيراً صافياً مقداره \\(p + q + \\frac{pq}{100}\\%\\). لذا زيادة ٢٠٪ ثم خصم ٢٠٪ تعطي نقصاناً صافياً قدره ٤٪ وليس صفراً.</p>')],
      ['thm', b('📐 Harmonic vs. Arithmetic Mean Inequality', '📐 الوسط التوافقي والسرعة المتوسطة'), b('<p>For distinct positive speeds \\(v_1 \\ne v_2\\) over equal distances, \\(\\frac{2v_1 v_2}{v_1 + v_2} \\lt \\frac{v_1 + v_2}{2}\\). This invariant resolves speed Quantitative Comparisons instantly without full computation.</p>', '<p>للسرعتين المختلفتين على مسافتين متساويتين، الوسط التوافقي \\(\\frac{2v_1 v_2}{v_1 + v_2}\\) أصغر دائماً من الوسط الحسابي \\(\\frac{v_1 + v_2}{2}\\).</p>')],
      ['tip', b('💡 Anchor-100 Method for Multi-Step Ratios', '💡 استراتيجية افتراض الأصل ١٠٠ في النسب'), b('<p>When no concrete SAR amount or population size is specified, set initial base to <strong>100</strong> or the LCM of denominators (e.g., 120 or 240) to keep all intermediate steps exact integers.</p>', '<p>عندما تخلو مسألة النسب المئوية من مبلغ محدد، افرض القيمة الأصلية ١٠٠ (أو المضاعف المشترك الأصغر للمقامات) لتحويل كل الكسور إلى أعداد صحيحة سهلة الحساب.</p>')],
      ['warn', b('⚠️ Reverse-VAT Base Switching Trap', '⚠️ فخ الخطأ في السعر الأساسي بعد الضريبة'), b('<p>If a post-VAT price (including 15% tax) is 230 SAR, dividing 230 by \\(1.15\\) gives <strong>200 SAR</strong>. Subtracting 15% of 230 gives 195.5 SAR—an erroneous over-deduction.</p>', '<p>إذا كان السعر شاملاً ضريبة ١٥٪ هو ٢٣٠ ريالاً، فإن الأصل هو \\(230 \\div 1.15 = 200\\) ريالاً. طرح ١٥٪ مباشرة من ٢٣٠ خطأ شائع في اختبار قياس.</p>')],
      ['pf', b('◆ Derivation of Alligation Mixture Ratio', '◆ اشتقاق قاعدة الخلط بالميزان المرجح'), b('<p>Mixing \\(x\\) units at concentration \\(c_1\\) with \\(y\\) units at \\(c_2\\) to reach target \\(c_m\\) gives \\(c_1 x + c_2 y = c_m(x + y) \\implies \\frac{x}{y} = \\frac{c_2 - c_m}{c_m - c_1}\\).</p>', '<p>بمساواة مجموع التركيزين نجد \\(c_1 x + c_2 y = c_m(x + y)\\)، وبإعادة الترتيب تكون نسبة المزج \\(\\frac{x}{y} = \\frac{c_2 - c_m}{c_m - c_1}\\).</p>')],
    ],
  },
  'pgat-algebra-equations': {
    texts: [
      b(
        '<p><strong>Algebraic Structure, Exponent Scaling &amp; Radical Simplification:</strong> Rather than solving tedious quadratics mechanically, PGAT tests structural manipulation: difference of squares \\(a^2 - b^2 = (a-b)(a+b)\\), symmetric expressions \\(x^2 + \\frac{1}{x^2} = (x + \\frac{1}{x})^2 - 2\\), common-base exponential factoring, and domain restrictions on inequalities.</p>',
        '<p><strong>البنية الجبرية وتبسيط الأسس والجذور والمتباينات:</strong> لا يعتمد قدرات الجامعيين على الحساب المطوّل للمعادلات بل على استثمار المتطابقات الجبرية مثل الفرق بين مربعين، والعلاقة \\(x^2 + \\frac{1}{x^2} = (x + \\frac{1}{x})^2 - 2\\)، وسحب العامل المشترك الأسّي، وقواعد قلب إشارة المتباينة.</p>'
      ),
      b(
        '<p><strong>Radical Conjugates &amp; Fractional Exponents:</strong> Nested or denominator surds normalize via conjugates \\(\\frac{1}{\\sqrt{a} - \\sqrt{b}} = \\frac{\\sqrt{a} + \\sqrt{b}}{a - b}\\). Comparing giant powers like \\(2^{55}, 3^{44}, 5^{22}\\) becomes trivial once expressed with common exponent \\(\\gcd(55,44,22) = 11\\).</p>',
        '<p><strong>إنطاق المقامات ومقارنة الأسس العملاقة:</strong> يتطلب التعامل مع الجذور في المقام الضرب في المرافق، بينما تُقارن القوى ذات الأسس الكبيرة بتوحيد الأس عبر القاسم المشترك الأكبر مثل كتابة \\(2^{55} = (2^5)^{11} = 32^{11}\\).</p>'
      ),
      b(
        '<p><strong>Compound Inequalities, Absolute Value &amp; Vieta Shortcuts:</strong> For \\(|x - c| \\lt r\\), solutions form an open interval centered at \\(c\\). Sum and product of roots of \\(ax^2 + bx + c = 0\\) equal \\(-b/a\\) and \\(c/a\\) directly without evaluating the discriminant.</p>',
        '<p><strong>المتباينات المركبة والقيمة المطلقة وعلاقات فييت:</strong> تمثل المتباينة \\(|x - c| \\lt r\\) المسافة على خط الأعداد حول المركز \\(c\\)، كما يُحسب مجموع الجذرين وحاصل ضربهما مباشرة من المعاملات دون حل المعادلة التربيعية.</p>'
      ),
    ],
    callouts: [
      ['def', b('● Symmetric Reciprocal Identity', '● متطابقة المقلوب التربيعية والتكعيبية'), b('<p>If \\(x + \\frac{1}{x} = k\\), then \\(x^2 + \\frac{1}{x^2} = k^2 - 2\\) and \\(x^3 + \\frac{1}{x^3} = k^3 - 3k\\). Used constantly in graduate algebra items.</p>', '<p>إذا كان \\(x + \\frac{1}{x} = k\\)، فإن \\(x^2 + \\frac{1}{x^2} = k^2 - 2\\) و\\(x^3 + \\frac{1}{x^3} = k^3 - 3k\\) دون الحاجة لإيجاد قيمة \\(x\\) نفسها.</p>')],
      ['thm', b('📐 Inequality Sign-Reversal Rule', '📐 قاعدة عكس إشارة المتباينة'), b('<p>Multiplying or dividing an inequality by a negative factor—or taking positive reciprocals \\(0 \\lt a \\lt b \\implies \\frac{1}{a} \\gt \\frac{1}{b}\\)—always flips the inequality direction.</p>', '<p>الضرب أو القسمة في عدد سالب، وكذلك قلب طرفي متباينة موجبة، يستلزم عكس اتجاه المتباينة فوراً.</p>')],
      ['tip', b('💡 Common-Base Power Factorization', '💡 استخراج العامل المشترك للأسس'), b('<p>Never expand sums like \\(3^{15} + 3^{15} + 3^{15}\\) or \\(2^{12} - 2^{10}\\). Factor out the smallest exponent: \\(3 \\cdot 3^{15} = 3^{16}\\) and \\(2^{10}(2^2 - 1) = 3 \\cdot 2^{10}\\).</p>', '<p>عند جمع أو طرح قوى متشابهة الأساس، اسحب الأصغر أساً كعامل مشترك؛ مثلاً \\(2^{12} - 2^{10} = 2^{10}(4 - 1) = 3 \\times 2^{10}\\).</p>')],
      ['warn', b('⚠️ Missing Both Positive and Negative Roots', '⚠️ فخ إهمال الجذر السالب في المعادلات الزوجية'), b('<p>Solving \\((x - 3)^2 = 16\\) gives \\(x - 3 = \\pm 4\\), so \\(x \\in \\{7, -1\\}\\). Keeping only the positive branch invalidates Quantitative Comparisons.</p>', '<p>حل المعادلة \\((x - 3)^2 = 16\\) يعطي \\(x = 7\\) أو \\(x = -1\\)؛ إغفال الحل السالب من أشهر فخاخ قياس في المقارنات.</p>')],
      ['pf', b('◆ Proof that Dividing Equal Sums Follows Difference of Squares', '◆ إثبات استغلال الفرق بين مربعين ذهنياً'), b('<p>For \\(n \\in \\mathbb{Z}\\), \\(n^2 - 1 = (n-1)(n+1)\\) immediately gives products near squares, e.g., \\(998 \\times 1002 = 1000^2 - 2^2 = 999,996\\) in 2 seconds.</p>', '<p>تسمح المتطابقة \\((n-d)(n+d) = n^2 - d^2\\) بحساب جداء أعداد كبيرة ذهنياً، مثل \\(998 \\times 1002 = 1000^2 - 4 = 999,996\\).</p>')],
    ],
  },
  'pgat-quant-comparisons': {
    texts: [
      b(
        '<p><strong>Graduate Quantitative Comparisons (المقارنة الكمية):</strong> Representing ~25%–30% of quantitative items on Qiyas PGAT, every Comparison item fixes four invariant choices: <strong>(A) Column A is greater</strong>, <strong>(B) Column B is greater</strong>, <strong>(C) Both columns are equal</strong>, and <strong>(D) Insufficient information</strong>. Graduate items emphasize sign flips, interval behavior in \\((0,1)\\), unconstrained negative values, and geometric invariants.</p>',
        '<p><strong>المقارنات الكمية المتقدمة للجامعيين:</strong> تشكل قرابة ربع إلى ثلث القسم الكمي بأربعة خيارات ثابتة دائماً: <strong>(أ) القيمة الأولى أكبر</strong>، <strong>(ب) القيمة الثانية أكبر</strong>، <strong>(ج) القيمتان متساويتان</strong>، <strong>(د) المعطيات غير كافية</strong>. وتركز نسخة الجامعيين على تغيّر الإشارة، وسلوك الكسور بين ٠ و١، والشروط غير المحددة للزوايا والأضلاع.</p>'
      ),
      b(
        '<p><strong>The 5-Regime Stress Test (FROZEN Protocol):</strong> When variables appear without domain signs, test strategic boundary families: <strong>Fractions</strong> (\\(\\pm 1/2\\)), <strong>Radicals/Zeros</strong> (\\(0\\)), <strong>Ones</strong> (\\(\\pm 1\\)), and <strong>Extreme Negatives/Positives</strong> (\\(\\pm 10\\)). If ANY two legal substitutions reverse A vs. B, select <strong>(D) Insufficient Information</strong> immediately.</p>',
        '<p><strong>بروتوكول اختبار القيم الخمس المرجعية:</strong> عند غياب شرط نوع العدد، عوّض سريعاً بـ <strong>كسر موجب (1/2)</strong>، و<strong>الصفر (0)</strong>، و<strong>الواحد (1)</strong>، و<strong>سالب (-2)</strong>، و<strong>كبير (+10)</strong>. إن انقلب اتجاه المقارنة ولو في حالة واحدة فالجواب فوراً <strong>(د) المعطيات غير كافية</strong>.</p>'
      ),
      b(
        '<p><strong>Cancellation, Squaring &amp; Algebraic Equivalence:</strong> Subtracting or adding identical terms on both sides ALWAYS preserves comparison order. Squaring or dividing is ONLY order-preserving when both sides or divisors are strictly positive.</p>',
        '<p><strong>الاختصار الآمن بين القيمتين:</strong> حذف أو إضافة مقدار متطابق للطرفين يحافظ دائماً على الترتيب. أما التربيع أو الضرب المتبادل فلا يجوز إلا بعد التأكد من إيجابية المقدارين معاً.</p>'
      ),
    ],
    callouts: [
      ['def', b('● Fixed Four-Choice PGAT Comparison Rubric', '● الخيارات الأربعة الثابتة في المقارنات الكمية'), b('<p><strong>A:</strong> Value I &gt; Value II · <strong>B:</strong> Value II &gt; Value I · <strong>C:</strong> Equal · <strong>D:</strong> Insufficient information (at least two legal cases give different relationships).</p>', '<p><strong>أ:</strong> القيمة الأولى أكبر · <strong>ب:</strong> القيمة الثانية أكبر · <strong>ج:</strong> القيمتان متساويتان · <strong>د:</strong> المعطيات غير كافية (عند اختلاف النتيجة بتغيير التعويض المشروع).</p>')],
      ['thm', b('📐 Unordered Sub-Unit Power Inversion', '📐 انقلاب ترتيب القوى في الفترة (0, 1)'), b('<p>For \\(0 \\lt x \\lt 1\\), powers strictly decrease: \\(x^3 \\lt x^2 \\lt x \\lt \\sqrt{x}\\). Conversely, for \\(x \\gt 1\\), the order reverses completely: \\(\\sqrt{x} \\lt x \\lt x^2 \\lt x^3\\).</p>', '<p>عندما يقع العدد الموجب بين ٠ و١ تقل قيمته بزيادة الأس وتزيد بأخذ الجذر، بينما ينعكس الترتيب تماماً عندما يكون العدد أكبر من ١.</p>')],
      ['tip', b('💡 Cancel Common Sums First Before Multiplying', '💡 شطب الحدود المتماثلة قبل الحساب'), b('<p>Never evaluate \\(97 \\times 103 + 250\\) vs. \\(100^2 + 245\\). Cancel 245 from both sides to compare \\(9991 + 5\\) vs. \\(10000\\) mentally in 4 seconds.</p>', '<p>قبل إجراء الضرب في المقارنات، اطرح الحدود المتطابقة أو المتقاربة من الطرفين لتصغير الأعداد ومقارنتها بالنظر.</p>')],
      ['warn', b('⚠️ Assuming Geometric Figures Are Drawn to Scale', '⚠️ فخ افتراض الرسم على القياس في الهندسة'), b('<p>Unless angles, right-angle boxes, or equal-side tick marks force uniqueness, a triangle drawn to look acute can actually be obtuse—always test extreme valid configurations before rejecting (D).</p>', '<p>ما لم تنص المعطيات على تساوي الأضلاع أو الزاوية القائمة، لا تعتمد على الشكل المرسوم بالعين؛ فقد تتغير المساحة مع ثبات المحيط مثلاً فتكون الإجابة (د).</p>')],
      ['pf', b('◆ Proof that Comparing Positive Sums Reduces via Squaring', '◆ إثبات المقارنة بالتربيع للمقادير الجذرية الموجبة'), b('<p>Compare \\(\\sqrt{5} + \\sqrt{11}\\) vs. \\(\\sqrt{6} + \\sqrt{10}\\): both are positive. Squaring both yields \\(16 + 2\\sqrt{55}\\) vs. \\(16 + 2\\sqrt{60}\\). Since \\(60 \\gt 55\\), Column B is strictly larger.</p>', '<p>لمقارنة مجموعي جذرين موجبين \\(\\sqrt{5}+\\sqrt{11}\\) و\\(\\sqrt{6}+\\sqrt{10}\\) نربع القيمتين فنحصل على \\(16+2\\sqrt{55}\\) مقابل \\(16+2\\sqrt{60}\\)؛ وبما أن \\(60\\gt 55\\) فالثانية أكبر.</p>')],
    ],
  },
  'pgat-geometry-spatial': {
    texts: [
      b(
        '<p><strong>Plane Geometry, Shaded Areas &amp; 3D Spatial Reasoning:</strong> Graduate PGAT combines classic Euclidean area/angle problems (inscribed/circumscribed circles, parallel lines, similar triangles, Pythagoras) with authentic <strong>non-verbal spatial aptitude</strong>: mentally folding 2D cube nets into 3D dice, tracking clockwise/counterclockwise rotations (90°, 180°, 270°), and counting faces/vertices on composite blocks.</p>',
        '<p><strong>الهندسة المستوية والمساحات المظللة والاستدلال المكاني ثلاثي الأبعاد:</strong> يدمج هذا المحور بين مسائل الهندسة الإقليدية المتقدمة (الدائرة المحيطة والمحاطة، التشابه، المضلعات، المساحات المظللة) وبين أسئلة <strong>القدرة المكانية</strong> المميزة لاختبار قدرات الجامعيين: طي الشبكات الهندسية إلى مكعبات، تدوير الأشكال، وتحليل الأوجه والأحرف.</p>'
      ),
      b(
        '<p><strong>Cube-Net Folding Rules (Opposite Faces Never Touch):</strong> In any standard 6-square cube net, faces separated by one intermediate square in a straight line—or separated by a 2-square L-knight offset—become strictly <strong>opposite faces</strong> after folding and can NEVER share an edge or appear adjacent at a corner.</p>',
        '<p><strong>قاعدة طيّ شبكات المكعب (الوجوه المتقابلة لا تتجاور):</strong> عند طي شبكة المكعب ذات ٦ مربعات، كل مربعين يفصل بينهما مربع واحد على استقامة واحدة (أو وفق حركة حصان الشطرنج بـ ٣ مربعات) يكونان متقابلين تماماً، ويستحيل اجتماعهما معاً في زاوية واحدة للمكعب.</p>'
      ),
      b(
        '<p><strong>Shaded Area Subtraction &amp; Scale-Factor Square/Cube Laws:</strong> Every shaded-region problem breaks down cleanly as Outer Area − Inner Unshaded Area. Scaling all linear lengths by factor \\(k\\) multiplies perimeters by \\(k\\), areas by \\(k^2\\), and 3D volumes by \\(k^3\\).</p>',
        '<p><strong>طرح المساحات المظللة ومعامل التكبير الهندسي:</strong> تحل مساحات الأشكال المركبة بطرح المساحة غير المظللة من الشكل الخارجي. وعند مضاعفة الأبعاد بمعامل \\(k\\) يتضاعف المحيط بـ \\(k\\)، والمساحة بـ \\(k^2\\)، والحجم بـ \\(k^3\\).</p>'
      ),
    ],
    callouts: [
      ['def', b('● Cube-Net Opposite-Pair Elimination Principle', '● قاعدة استبعاد الخيارات في طي المكعبات'), b('<p>Two faces are opposite if separated by one square along a straight strip (e.g., 1-gap-3) or two squares + perpendicular step (Z-offset). Eliminate every 3D cube view showing two opposite symbols sharing a visible edge.</p>', '<p>تتحدد الأوجه المتقابلة في الشبكة بترك مربع واحد بينهما في نفس الصف أو العمود؛ استبعد فوراً أي مجسم يُظهر وجهين متقابلين متجاورين.</p>')],
      ['thm', b('📐 Inscribed & Circumscribed Square-Circle Ratios', '📐 نسب المربع والدائرة المتداخلين'), b('<p>Circle inside square of side \\(s\\): \\(r = s/2\\), circle-to-square area ratio is \\(\\pi/4\\). Square inside circle of radius \\(r\\): diagonal \\(2r = s\\sqrt{2}\\), square area \\(= 2r^2\\).</p>', '<p>دائرة داخل مربع ضلعه \\(s\\) نصف قطرها \\(s/2\\) ونسبة مساحتها \\(\\pi/4\\). ومربع داخل دائرة نصف قطرها \\(r\\) مساحته \\(2r^2\\).</p>')],
      ['tip', b('💡 Sum of Angles in Regular & Composite Polygons', '💡 زوايا المضلعات والتوازي السريع'), b('<p>Interior angle sum of an \\(n\\)-gon is \\((n-2)\\cdot 180^\\circ\\), while exterior angles ALWAYS sum to \\(360^\\circ\\). For parallel rays with a bend, exterior/M-angles equal sum of facing acute angles.</p>', '<p>مجموع الزوايا الخارجية لأي مضلع محدب يساوي دائماً \\(360^\\circ\\)، وفي حرف M بين مستقيمين متوازيين تساوي الزاوية الوسطى مجموع الزاويتين المتجهتين نحوها.</p>')],
      ['warn', b('⚠️ Scaling Perimeter vs. Scaling Area Confusion', '⚠️ فخ الخلط بين نسبة الأبعاد ونسبة المساحة'), b('<p>Doubling a circle’s radius increases circumference by \\(2\\times\\) (\\(+100\\%\\)), but increases area by \\(2^2 = 4\\times\\) (\\(+300\\%\\)), NOT \\(200\\%\\).</p>', '<p>مضاعفة نصف قطر الدائرة أو ضلع المربع (زيادة ١٠٠٪) تزيد المساحة بمقدار أربعة أضعاف أي بنسبة <strong>٣٠٠٪</strong> وليس ٢٠٠٪.</p>')],
      ['pf', b('◆ Derivation of Regular Hexagon Area via Equilateral Triangles', '◆ إثبات مساحة السداسي المنتظم'), b('<p>Partitioning a regular hexagon of side \\(s\\) through its center creates 6 congruent equilateral triangles of area \\(\\frac{\\sqrt{3}}{4}s^2\\), giving total area \\(\\frac{3\\sqrt{3}}{2}s^2\\).</p>', '<p>ينقسم السداسي المنتظم الذي طول ضلعه \\(s\\) من مركزه إلى ٦ مثلثات متطابقة الأضلاع، فتكون مساحته الكلية \\(6 \\times \\frac{\\sqrt{3}}{4}s^2 = \\frac{3\\sqrt{3}}{2}s^2\\).</p>')],
    ],
  },
  'pgat-logic-deduction': {
    texts: [
      b(
        '<p><strong>Mathematical Logic, Categorical Syllogisms &amp; Analytical Deduction:</strong> A hallmark of Saudi PGAT distinguishing it from undergraduate tests is rigorous verbal-mathematical deduction: Euler/Venn diagrams for <em>All A are B / Some B are C / No C is D</em>, contrapositive equivalence (\\(P \\implies Q \\equiv \\neg Q \\implies \\neg P\\)), scheduling/ordering constraints, and multi-set inclusion-exclusion.</p>',
        '<p><strong>المنطق الرياضي والقياس المنطقي والاستنتاج التحليلي:</strong> يمثّل التفكير المنطقي والاستدلالي أحد الأعمدة الأساسية في قدرات الجامعيين؛ ويشمل تحليل القضايا الكلية والجزئية (كل، بعض، لا شيء) عبر دوائر فن/أويلر، والمعكوس الإيجابي للشرط، ومسائل الترتيب والجدولة، ومبدأ التضمين والاستبعاد للمجموعات.</p>'
      ),
      b(
        '<p><strong>Contrapositive vs. Fallacies of the Converse &amp; Inverse:</strong> Given \"If a candidate scores above 85, they qualify for Fellowship X\" (\\(P \\implies Q\\)), ONLY the contrapositive (\"If they did not qualify, they did not score above 85\", \\(\\neg Q \\implies \\neg P\\)) is logically guaranteed. Assuming \\(Q \\implies P\\) is a classic trap.</p>',
        '<p><strong>الفرق بين المعكوس الإيجابي والمغالطة المنطقية:</strong> من العبارة الشرطية \"إذا حقق الطالب شرطاً أ فإنه يُقبل في ب\"، فإن الاستنتاج الصحيح الوحيد هو \"إذا لم يُقبل في ب فإنه لم يحقق الشرط أ\". أما عكس العبارة فلا يصح بالضرورة.</p>'
      ),
      b(
        '<p><strong>Inclusion-Exclusion &amp; Analytical Seating Grids:</strong> For three finite sets, \\(|A \\cup B \\cup C| = \\sum |A| - \\sum |A \\cap B| + |A \\cap B \\cap C|\\). For ordering puzzles (who sits next to whom or finishes ahead of whom), construct strict directed chains \\(A \\gt B \\gt C\\) and test minimum forced ranks.</p>',
        '<p><strong>قوانين التضمين والاستبعاد ومسائل الترتيب:</strong> لحساب عدد العناصر في اتحاد مجموعتين نطرح التقاطع المشترك، ولثلاث مجموعات نضيف التقاطع الثلاثي في النهاية. وفي مسائل ترتيب المتسابقين أو المواعيد نبني سلسلة متباينات واضحة لاستخلاص الترتيب المؤكد.</p>'
      ),
    ],
    callouts: [
      ['def', b('● Necessary & Valid Syllogistic Consequence', '● القواعد الصارمة للاستنتاج المنطقي الصحيح'), b('<p>Two particular premises (<em>Some A are B</em> + <em>Some B are C</em>) NEVER yield a guaranteed connection between A and C—always look for minimal non-overlapping counterexample circles.</p>', '<p>مقدمتان جزئيتان (\"بعض أ هم ب\" و\"بعض ب هم ج\") لا تنتجان أبداً علاقة مؤكدة بين أ و ج ما لم تكن إحدى المقدمات كلية تفرض الاحتواء.</p>')],
      ['thm', b('📐 De Morgan’s Laws & Negation of Quantifiers', '📐 قوانين دي مورغان ونفي العبارات'), b('<p>The negation of \"All graduates passed\" is <strong>\"At least one graduate did not pass\"</strong> (not \"None passed\"). Formally: \\(\\neg(\\forall x, P(x)) \\equiv \\exists x, \\neg P(x)\\).</p>', '<p>نفي العبارة الكلية \"جميع المتقدمين اجتازوا الاختبار\" هو \"يوجد متقدم واحد على الأقل لم يجتز الاختبار\"، وليس \"لا أحد اجتاز\".</p>')],
      ['tip', b('💡 Counterexample Circle Drawing for Syllogisms', '💡 رسم دوائر أويلر بالحد الأدنى لتجنب الفخاخ'), b('<p>When checking whether a conclusion follows from premises, try drawing disjoint or minimally touching Venn circles that obey all premises—if a conclusion fails in any valid drawing, eliminate it.</p>', '<p>لاختبار صحة استنتاج من مقدمات، ارسم أبسط أشكال دوائر فن بحيث تكون المجموعات منفصلة قدر الإمكان مع تحقق المقدمات؛ أي استنتاج يُكسر في رسم صحيح يُرفض فوراً.</p>')],
      ['warn', b('⚠️ Affirming the Consequent Fallacy', '⚠️ فخ الاستنتاج الخاطئ من تحقق النتيجة'), b('<p>\"All PhD fellows take Seminar Y\" + \"Sara takes Seminar Y\" does <strong>not</strong> force \"Sara is a PhD fellow\"—she might be a Master’s student.</p>', '<p>من \"كل طلاب الدكتوراه يدرسون الإحصاء\" و\"سارة تدرس الإحصاء\" لا يمكن الجزم بأن سارة طالبة دكتوراه؛ فقد تكون في تخصص آخر.</p>')],
      ['pf', b('◆ Proof of Two-Set Double-Counting Identity', '◆ برهان صيغة عدّ المجموعتين دون تكرار'), b('<p>Every element in \\(A \\cap B\\) is counted twice inside \\(|A| + |B|\\)—once in \\(|A|\\) and once in \\(|B|\\). Subtracting \\(|A \\cap B|\\) restores exact multiplicity 1 across \\(A \\cup B\\).</p>', '<p>كل عنصر في التقاطع \\(A \\cap B\\) يُحسب مرتين عند جمع \\(|A| + |B|\\)، ولذا فإن طرح \\(|A \\cap B|\\) يعيد حساب كل عنصر مرة واحدة فقط.</p>')],
    ],
  },
  'pgat-sequences-patterns': {
    texts: [
      b(
        '<p><strong>Number Sequences, Finite Differences &amp; Matrix Grid Patterns:</strong> Qiyas PGAT routinely tests multi-rule progressions: increasing first-difference sequences (quadratic growth), alternating odd/even indexed sub-sequences, multiplicative + additive recurrences (\\(a_{n+1} = 2a_n + 1\\)), prime-indexed shifts, and \\(3\\times 3\\) number matrices where row/column totals or middle-cell operations govern the missing corner.</p>',
        '<p><strong>المتتابعات العددية والفروق المتتالية ومصفوفات الأنماط:</strong> يشتهر اختبار قدرات الجامعيين بمسائل استكشاف الأنماط المتعددة: متتابعات الفروق المتزايدة (درجة ثانية)، والمتتابعات المتناوبة التي تجمع نمطين في سلسلة واحدة، والعلاقات التكرارية مثل \\(a_{n+1} = 2a_n + 1\\)، ومصفوفات الأعداد \\(3\\times 3\\) لاكتشاف الرقم المجهول.</p>'
      ),
      b(
        '<p><strong>The Second-Difference &amp; Alternating-Thread Diagnostic:</strong> Compute first differences \\(\\Delta_n = a_{n+1} - a_n\\) immediately. If \\(\\Delta_n\\) grows linearly (e.g. \\(+2, +4, +6, +8\\)), the second difference \\(\\Delta^2_n\\) is constant. If signs flip or steps oscillate wildly, split odd terms \\((a_1, a_3, a_5, \\dots)\\) from even terms \\((a_2, a_4, a_6, \\dots)\\).</p>',
        '<p><strong>خوارزمية الفروق المتتالية وفصل المتتابعتين:</strong> احسب الفروق الأولى بين كل حدين متتاليين فوراً؛ إن كانت متزايدة بانتظام (مثل +٢، +٤، +٦) فالنمو من الدرجة الثانية. وإن تذبذبت الفروق زيادةً ونقصاناً فافصل الحدود الفردية عن الحدود الزوجية لاكتشاف قاعدتين مستقلتين.</p>'
      ),
      b(
        '<p><strong>Arithmetic Sum, Median-Product Identity &amp; Matrix Rules:</strong> For any arithmetic sequence of \\(n\\) terms, sum equals \\(n \\times \\text{median}\\) (count times the average of first and last terms: \\(S_n = n\\cdot\\frac{a_1 + a_n}{2}\\)). In \\(3\\times 3\\) PGAT number grids, test row sums, column sums, outer-to-center arithmetic, and diagonal parity.</p>',
        '<p><strong>قانون مجموع المتتابعة الحسابية ومصفوفات الأشكال والأعداد:</strong> يساوي مجموع أي متتابعة حسابية عدد الحدود مضروباً في متوسط الحدين الأول والأخير. وفي مصفوفات الأرقام \\(3\\times 3\\) اختبر بالترتيب: مجموع الصفوف، ومجموع الأعمدة، ثم العلاقة بين الطرفين والعدد الأوسط.</p>'
      ),
    ],
    callouts: [
      ['def', b('● Second-Difference Finite Progression', '● المتتابعة ذات الفرق الثاني الثابت'), b('<p>When first differences follow an arithmetic progression \\(d_1, d_2, d_3, \\dots\\) with constant step \\(c\\), the next term satisfies \\(a_{n+1} = a_n + (d_{n-1} + c)\\).</p>', '<p>إذا شكلت الفروق الأولى متتابعة حسابية بثابت \\(c\\)، فإن الحد التالي يُحسب بإضافة الفرق السابق مضافاً إليه \\(c\\) مباشرة.</p>')],
      ['thm', b('📐 Consecutive Integers & Fencepost Counting', '📐 قانون عدّ الحدود (الأعمدة والفواصل)'), b('<p>Inclusive integer count from \\(A\\) to \\(B\\) is \\((B - A) + 1\\); arithmetic sequence index \\(n\\) satisfies \\(a_n = a_1 + (n-1)d\\).</p>', '<p>عدد الأعداد الصحيحة الشاملة من \\(A\\) إلى \\(B\\) هو \\((B - A) + 1\\)؛ لا تنس إضافة ١ لتلافي خطأ نقصان حد واحد في العدّ.</p>')],
      ['tip', b('💡 Interleaved Sub-Sequence Check in 5 Seconds', '💡 فحص التناوب خلال ٥ ثوانٍ'), b('<p>Look at positions \\(1, 3, 5, \\dots\\) and \\(2, 4, 6, \\dots\\) separately whenever differences alternate signs or fail to increase monotonically.</p>', '<p>كلما رأيت سلسلة يتقلب اتجاهها صعوداً وهبوطاً، افصل الحدود في المواقع الفردية عن الحدود في المواقع الزوجية؛ ستظهر قاعدتان واضحتان فوراً.</p>')],
      ['warn', b('⚠️ Mistaking Square-Index vs. Prime-Offset Patterns', '⚠️ فخ الخلط بين المربعات الكاملة والأعداد الأولية'), b('<p>Sequences like \\(2, 5, 10, 17, 26, \\dots\\) represent \\(n^2 + 1\\), while \\(4, 9, 25, 49, 121\\) represent squared primes \\(p_n^2\\) (note 9 is square of prime 3, next is \\(13^2 = 169\\), not \\(13\\cdot 11\\)).</p>', '<p>انتبه للفروق الدقيقة: المتتابعة \\(4, 9, 25, 49, 121\\) هي مربعات الأعداد الأولية وليس الفردية، والحد التالي فيها \\(13^2 = 169\\) وليس \\(15^2\\).</p>')],
      ['pf', b('◆ Gauss Sum Symmetry Proof', '◆ برهان غاوس لمجموع المتتابعة الحسابية'), b('<p>Pairing first-with-last turns \\(a_1 + a_n\\) equal across all \\(n/2\\) pairs, proving \\(S_n = \\frac{n(a_1 + a_n)}{2}\\) directly by reflection symmetry.</p>', '<p>بجمع كل حد من البداية مع نظيره من النهاية نحصل على قيمة ثابتة هي \\((a_1 + a_n)\\) تتكرر \\(n/2\\) مرة، وهو ما يثبت قانون المجموع ذهنياً.</p>')],
    ],
  },
  'pgat-data-probability': {
    texts: [
      b(
        '<p><strong>Data Interpretation, Research Tables, Statistics &amp; Combinatorics:</strong> Postgraduate research demands interpreting multi-column contingency tables, grouped bar charts, dual-series trends, pie sectors (mapping \\(360^\\circ\\) vs. 100%), weighted GPA/cohort averages, standard deviation sensitivity, permutations/combinations, and conditional probability.</p>',
        '<p><strong>تحليل البيانات، الجداول البحثية، الإحصاء والاحتمالات:</strong> يركز المحور الأخير في قدرات الجامعيين على قراءة الجداول المزدوجة، والأعمدة المجمعة، والقطاعات الدائرية (التحويل بين الدرجات من ٣٦٠ والنسب من ١٠٠)، والمتوسط المرجح للمجموعات، والتشتت والانحراف، والتباديل والتوافيق والاحتمال الشرطي.</p>'
      ),
      b(
        '<p><strong>Weighted Average Deviation Shortcut (Zero-Sum Balance):</strong> Rather than summing huge products \\(\\sum w_i x_i / \\sum w_i\\), measure deviations from a clean round target \\(M_0\\). Balance positive surpluses against negative deficits weighted by group size.</p>',
        '<p><strong>طريقة الانحراف الصفري للمتوسط الحسابي:</strong> بدلاً من ضرب أعداد كبيرة لإيجاد المعدل، اختر قيمة وسطية مألوفة (مثلاً ٨٠) واحسب الفائض والعجز لكل فئة بحيث يكون مجموع الانحرافات الموزونة صفراً.</p>'
      ),
      b(
        '<p><strong>Order vs. Selection (Permutations \\(P\\) vs. Combinations \\(C\\)):</strong> When roles are distinct (Chair, Vice-Chair, Secretary), multiply choices using \\(P(n,r) = \\frac{n!}{(n-r)!}\\). When selecting an unordered committee or sub-team, divide out duplicates via \\(\\binom{n}{r} = \\frac{n!}{r!(n-r)!}\\).</p>',
        '<p><strong>التباديل والتوافيق والاختيار المشروط:</strong> إذا كان الترتيب أو المسمى الوظيفي مهماً (رئيس ونائب) نستخدم التباديل، وإذا كان الاختيار عشوائياً للجنة متكافئة بدون ترتيب نستخدم التوافيق \\(\\binom{n}{r}\\).</p>'
      ),
    ],
    callouts: [
      ['def', b('● Weighted Cohort Mean vs. Unweighted Average', '● المتوسط المرجح للفئات مختلفة الأحجام'), b('<p>When 30 graduate candidates average 78 and 20 average 88, total average is \\(\\frac{30(78)+20(88)}{50} = 82\\), closer to the larger group—NEVER \\(\\frac{78+88}{2} = 83\\).</p>', '<p>إذا كان متوسط ٣٠ طالباً هو ٧٨ ومتوسط ٢٠ طالباً هو ٨٨، فإن المتوسط الكلي ينجذب نحو الفئة الأكبر ليصبح ٨٢ وليس ٨٣.</p>')],
      ['thm', b('📐 Complementary Probability ("At Least One")', '📐 قاعدة الاحتمال المكمل ("واحد على الأقل")'), b('<p>Always avoid summing multiple overlapping cases for \"at least one success\": compute \\(P(\\ge 1) = 1 - P(\\text{none})\\).</p>', '<p>لحساب احتمال \"اختيار عنصر واحد على الأقل\" من فئة معينة، احسب مكمل \"عدم اختيار أي عنصر منها\" ثم اطرحه من ١.</p>')],
      ['tip', b('💡 Pie Chart Degree-to-Percent Factor (3.6° = 1%)', '💡 معامل التحويل في القطاعات الدائرية'), b('<p>In circular sectors, \\(360^\\circ = 100\\% \\implies 1\\% = 3.6^\\circ\\) and \\(45^\\circ = 12.5\\% = \\tfrac{1}{8}\\), \\(72^\\circ = 20\\% = \\tfrac{1}{5}\\), \\(108^\\circ = 30\\%\\).</p>', '<p>كل \\(1\\%\\) في القطاع الدائري يعادل \\(3.6^\\circ\\)؛ واحفظ ذهنياً أن \\(72^\\circ = 20\\%\\) و\\(45^\\circ = 12.5\\%\\) و\\(90^\\circ = 25\\%\\) للحل الفوري.</p>')],
      ['warn', b('⚠️ Percentage-Point vs. Relative Percent Change Trap', '⚠️ فخ الخلط بين النقاط المئوية والنسبة النسبية للزيادة'), b('<p>Rising from 20% in 2024 to 25% in 2025 is a <strong>+5 percentage-point</strong> gain, which equals a <strong>+25% relative increase</strong> (\\(5/20\\))!</p>', '<p>ارتفاع حصة قطاع من ٢٠٪ إلى ٢٥٪ يمثل زيادة بمقدار ٥ نقاط مئوية، لكنه يمثل <strong>زيادة نسبية قدرها ٢٥٪</strong> بالنسبة للقيمة الأصلية (٥ ÷ ٢٠).</p>')],
      ['pf', b('◆ Invariance of Standard Deviation Under Constant Shift', '◆ ثبات الانحراف المعياري عند إضافة مقدار ثابت'), b('<p>Adding constant \\(k\\) to every score shifts mean \\(\\mu \\to \\mu + k\\) and median, while leaving distances \\((x_i - \\mu)\\) unchanged—so variance and standard deviation remain strictly identical.</p>', '<p>إضافة درجة ثابتة لكل طالب في شعبة ترفع المتوسط والوسيط بنفس المقدار، لكنها لا تغيّر الفروق عن المتوسط وبالتالي يبقى الانحراف المعياري والمدى ثابتين تماماً.</p>')],
    ],
  },
};

const EXAMPLES_BY_CH = {
  'pgat-about': [
    ['Worked Example i.1 — Section Pacing Budget', 'مثال محلول ت.١ — توزيع زمن القسم المحوسب',
     'A PGAT section contains 24 questions in 25 minutes. If you solve 14 fast items in 10 minutes total, how many seconds remain on average for each of the remaining 10 items?',
     'يحتوي قسم في قدرات الجامعيين على ٢٤ سؤالاً في ٢٥ دقيقة. إذا حللت ١٤ سؤالاً سريعاً خلال ١٠ دقائق، فكم ثانية تتبقى في المتوسط لكل سؤال من الأسئلة الـ ١٠ المتبقية؟',
     '1. Remaining time = \\(25 - 10 = 15\\) minutes = \\(900\\) seconds.<br>2. Remaining items = \\(24 - 14 = 10\\) questions.<br>3. Budget per remaining item = \\(900 / 10 = \\mathbf{90\\text{ seconds}}\\) (1.5 min each).',
     'الزمن المتبقي = ١٥ دقيقة = ٩٠٠ ثانية للـ ١٠ أسئلة المتبقية، أي <strong>٩٠ ثانية لكل سؤال</strong> (دقيقة ونصف).'],
    ['Worked Example i.2 — Scaling Raw Accuracy to Qiyas 100-Scale', 'مثال محلول ت.٢ — تحويل الدقة الأولية إلى مقياس قياس',
     'On a Qiyas-standardized norming model with score formula \\(S = 50 + 50r\\) (where \\(r\\) is accuracy ratio), a graduate candidate moves from 78 correct out of 120 to 96 correct out of 120. How many Qiyas scale points did they gain?',
     'في نموذج قياسي تقريبي يحوّل نسبة الإجابات الصحيحة \\(r\\) إلى مقياس ١٠٠ عبر \\(S = 50 + 50r\\)، ارتفع أداء متقدم من ٧٨ إجابة صحيحة إلى ٩٦ إجابة صحيحة من أصل ١٢٠. كم نقطة قياس إضافية اكتسب؟',
     '1. Accuracy gain = \\((96 - 78) / 120 = 18 / 120 = 0.15\\) (15 percentage points).<br>2. Scale gain = \\(50 \\times 0.15 = \\mathbf{7.5\\text{ points}}\\) (moving from 82.5 to 90.0).',
     'الزيادة في الدقة = \\((96 - 78) / 120 = 0.15\\)، وبضربها في ٥٠ نحصل على زيادة قدرها <strong>٧٫٥ درجات</strong> (من ٨٢٫٥ إلى ٩٠).'],
    ['Worked Example i.3 — Expected Score from Eliminating Wrong Options', 'مثال محلول ت.٣ — العائد الرياضي لاستبعاد الخيارات الخاطئة',
     'With 4 questions unattempted before section lock, a candidate rules out 2 impossible choices per question and selects from the remaining 2 options. How many extra expected correct answers do they earn compared with guessing blindly across all 4 options?',
     'بقيت ٤ أسئلة قبل إغلاق القسم؛ استطاع المتقدم استبعاد خيارين مستحيلين في كل سؤال ثم اختار من الخيارين المتبقيين. كم إجابة صحيحة متوقعة إضافية يحققها مقارنة بالتخمين الأعمى؟',
     '1. Blind guessing across 4 options on 4 questions: \\(4 \\times \\tfrac{1}{4} = 1.0\\) expected right.<br>2. Choosing after 2-option elimination: \\(4 \\times \\tfrac{1}{2} = 2.0\\) expected right.<br>3. Net expected gain = \\(2.0 - 1.0 = \\mathbf{+1.0\\text{ correct answer}}\\).',
     'التخمين من ٤ خيارات يمنح \\(4 \\times 0.25 = 1\\)، بينما من خيارين يمنح \\(4 \\times 0.50 = 2\\)، أي مكسب متوقع قدره <strong>+١ إجابة صحيحة</strong>.'],
    ['Worked Example i.4 — Separating Quantitative vs. Analytical Sections', 'مثال محلول ت.٤ — موازنة محاور المذاكرة الأسبوعية',
     'A 6-week PGAT study plan allocates hours in the ratio \\(3 : 2 : 2 : 1\\) across Quantitative Arithmetic/Algebra, Logical Syllogisms, Sequences/Patterns, and Spatial Reasoning. Out of 96 total hours, how many hours go to Logic and Sequences combined?',
     'توزّع خطة مراجعة مدتها ٩٦ ساعة بنسب \\(3 : 2 : 2 : 1\\) بين (الحساب والجبر : الاستدلال المنطقي : المتتابعات والأنماط : الاستدلال المكاني). كم ساعة خُصصت للاستدلال المنطقي والمتتابعات معاً؟',
     '1. Total ratio parts = \\(3 + 2 + 2 + 1 = 8\\) parts.<br>2. One part = \\(96 / 8 = 12\\) hours.<br>3. Logic + Sequences = \\(2 + 2 = 4\\) parts = \\(4 \\times 12 = \\mathbf{48\\text{ hours}}\\).',
     'مجموع الأجزاء = ٨، قيمة الجزء الواحد = \\(96 \\div 8 = 12\\) ساعة، ونصيب المنطق والمتتابعات معاً (٤ أجزاء) = <strong>٤٨ ساعة</strong>.'],
  ],
  'pgat-arithmetic-ratios': [
    ['Worked Example 1.1 — Pre-VAT Original Price Recovery', 'مثال محلول ١.١ — استرداد السعر الأصلي قبل ضريبة القيمة المضافة ١٥٪',
     'A graduate researcher purchases scientific software for 2,530 SAR including 15% VAT. What was the base price before VAT?',
     'اشترى باحث برنامج تحليل إحصائي بمبلغ ٢٥٣٠ ريالاً شاملًا ضريبة القيمة المضافة ١٥٪. كم كان السعر الأساسي قبل الضريبة؟',
     'Let original price = \\(P\\). Then \\(1.15 P = 2530\\). Notice \\(2530 = 2300 + 230 = 23 \\times 110\\) and \\(115 = 23 \\times 5\\), so \\(P = \\frac{2530}{1.15} = \\frac{2300 \\times 110}{23 \\times 5} = 200 \\times 11 = \\mathbf{2,200\\text{ SAR}}\\). Quick check: \\(2200 + 15\\%(2200) = 2200 + 330 = 2530\\).',
     'بقسمة المبلغ الإجمالي على \\(1.15\\): نلاحظ \\(2530 \\div 115 = 22\\)، وبذلك السعر الأصلي = <strong>٢٢٠٠ ريال</strong>. (تحقق: \\(2200 + 330 = 2530\\)).'],
    ['Worked Example 1.2 — Weighted Mixture Concentration', 'مثال محلول ١.٢ — خلط المحاليل بالتوازن المرجح',
     'How many liters of a 35% saline solution must be mixed with 12 liters of a 15% saline solution to produce a 23% saline mixture?',
     'كم لتراً من محلول تركيزه ٣٥٪ يجب مزجها مع ١٢ لتراً من محلول تركيزه ١٥٪ للحصول على مزيج تركيزه ٢٣٪؟',
     '1. Use alligation distances from 23%: \\(|23 - 15| = 8\\) for the 35% batch and \\(|35 - 23| = 12\\) for the 15% batch.<br>2. Ratio of (35% volume) : (15% volume) = \\(8 : 12 = 2 : 3\\).<br>3. Since 15% volume is 12 L (3 parts = 12 \\(\\implies\\) 1 part = 4 L), 35% volume = \\(2 \\times 4 = \\mathbf{8\\text{ liters}}\\).',
     'الطريقة السريعة (الميزان): بُعد ٢٣ عن ١٥ هو ٨، وبُعد ٣٥ عن ٢٣ هو ١٢، فتكون نسبة الحجم المطلوب هي \\(8 : 12 = 2 : 3\\). وبما أن ٣ أجزاء = ١٢ لتراً، فالمطلوب <strong>٨ لترات</strong>.'],
    ['Worked Example 1.3 — Three-Way Partnership Profit Split', 'مثال محلول ١.٣ — تقسيم أرباح شراكة ثلاثية برؤوس أموال غير متساوية',
     'Partners A, B, and C invest 40,000 SAR, 60,000 SAR, and 100,000 SAR respectively. If annual net profit is 85,000 SAR, how much does Partner B receive?',
     'اشترك أ و ب و ج برؤوس أموال ٤٠ ألف و٦٠ ألف و١٠٠ ألف ريال على الترتيب. إذا بلغ صافي الربح السنوي ٨٥ ألف ريال، فما نصيب ب؟',
     '1. Simplify investment ratio \\(40 : 60 : 100\\) by 20 \\(\\implies 2 : 3 : 5\\) (10 total parts).<br>2. Each part = \\(85,000 / 10 = 8,500\\) SAR.<br>3. Partner B receives 3 parts = \\(3 \\times 8,500 = \\mathbf{25,500\\text{ SAR}}\\).',
     'نبسّط النسب بالقسمة على ٢٠ ألفاً فتصبح \\(2 : 3 : 5\\) (مجموعها ١٠ أجزاء). قيمة الجزء = ٨٥٠٠ ريال، فنصيب ب = \\(3 \\times 8500 =\\) <strong>٢٥٬٥٠٠ ريال</strong>.'],
    ['Worked Example 1.4 — Combined Work With Staggered Exit', 'مثال محلول ١.٤ — معدل الإنجاز مع توقف أحد الفريقين',
     'Analyst X alone compiles a dataset in 12 hours, and Analyst Y alone finishes it in 18 hours. Both work together for 4 hours before X leaves. How many more hours does Y need alone to finish?',
     'يُنجز الباحث الأول تحليل البيانات في ١٢ ساعة والثاني في ١٨ ساعة. عملا معاً ٤ ساعات ثم توقف الأول. كم ساعة إضافية يحتاج الثاني لإنهاء الباقي وحده؟',
     '1. Set total work = \\(\\operatorname{lcm}(12, 18) = 36\\) units. Rate X = 3 units/hr, Rate Y = 2 units/hr.<br>2. Combined work in 4 hours = \\(4 \\times (3 + 2) = 20\\) units.<br>3. Remaining work = \\(36 - 20 = 16\\) units. At Y’s rate of 2 units/hr, time = \\(16 / 2 = \\mathbf{8\\text{ hours}}\\).',
     'نفرض العمل الكلي ٣٦ وحدة؛ سرعة الأول ٣ والثاني ٢. في ٤ ساعات أنجزا ٢٠ وحدة وبقي ١٦ وحدة يُتمّها الثاني بمعدل ٢ وحدة/ساعة خلال <strong>٨ ساعات</strong>.'],
  ],
  'pgat-algebra-equations': [
    ['Worked Example 2.1 — Symmetric Power Identity', 'مثال محلول ٢.١ — المتطابقة التربيعية للمقلوب دون حساب المتغير',
     'If \\(x - \\frac{1}{x} = 4\\), evaluate \\(x^2 + \\frac{1}{x^2}\\) cleanly without solving for \\(x\\).',
     'إذا كان \\(x - \\frac{1}{x} = 4\\)، فأوجد قيمة \\(x^2 + \\frac{1}{x^2}\\) ذهنياً دون إيجاد قيمة \\(x\\).',
     'Square both sides: \\(\\left(x - \\frac{1}{x}\\right)^2 = x^2 - 2(x)\\left(\\frac{1}{x}\\right) + \\frac{1}{x^2} = x^2 - 2 + \\frac{1}{x^2} = 16\\). Adding 2 yields \\(x^2 + \\frac{1}{x^2} = \\mathbf{18}\\).',
     'بتربيع الطرفين: \\(x^2 - 2 + \\frac{1}{x^2} = 16\\)، ومنه بإضافة ٢ يكون الناتج <strong>١٨</strong>.'],
    ['Worked Example 2.2 — Common-Exponent Reduction', 'مثال محلول ٢.٢ — سحب العامل المشترك لقوى متقاربة',
     'Simplify the fraction \\(\\frac{3^{14} - 3^{12}}{2^{5} \\cdot 3^{11}}\\) into a reduced rational number.',
     'بسّط المقدار الكسري \\(\\frac{3^{14} - 3^{12}}{2^{5} \\cdot 3^{11}}\\) إلى أبسط صورة.',
     'Factor \\(3^{12}\\) from the numerator: \\(\\frac{3^{12}(3^2 - 1)}{32 \\cdot 3^{11}} = \\frac{3^{12} \\cdot 8}{32 \\cdot 3^{11}} = \\frac{3^1}{4} = \\mathbf{\\frac{3}{4}}\\).',
     'بسحب \\(3^{12}\\) من البسط ينتج \\(\\frac{3^{12}(9 - 1)}{32 \\cdot 3^{11}} = \\frac{3 \\times 8}{32} =\\) <strong>\\(\\frac{3}{4}\\)</strong>.'],
    ['Worked Example 2.3 — Radical Conjugate Rationalization', 'مثال محلول ٢.٣ — تبسيط المقامات الجذرية بالضرب في المرافق',
     'Evaluate \\(\\frac{12}{\\sqrt{7} - \\sqrt{3}}\\) and write the result in simplified radical form.',
     'بسّط المقدار \\(\\frac{12}{\\sqrt{7} - \\sqrt{3}}\\) لأبسط صورة خالية من الجذر في المقام.',
     'Multiply numerator and denominator by conjugate \\(\\sqrt{7} + \\sqrt{3}\\): denominator becomes \\((\\sqrt{7})^2 - (\\sqrt{3})^2 = 7 - 3 = 4\\). Canceling \\(12 / 4 = 3\\) yields <strong>\\(3(\\sqrt{7} + \\sqrt{3})\\)</strong>.',
     'نضرب بسطاً ومقاماً في المرافق \\(\\sqrt{7} + \\sqrt{3}\\)؛ يصبح المقام \\(7 - 3 = 4\\) وبالتبسيط \\(12 \\div 4 = 3\\)، فالناتج <strong>\\(3(\\sqrt{7} + \\sqrt{3})\\)</strong>.'],
    ['Worked Example 2.4 — Nested Exponential Matching', 'مثال محلول ٢.٤ — حل المعادلات الأسية بتوحيد الأساسات',
     'Solve for real \\(x\\): \\(4^{x+2} = 8^{x-1}\\).',
     'أوجد قيمة \\(x\\) التي تحقق المعادلة الأسية \\(4^{x+2} = 8^{x-1}\\).',
     'Convert both sides to base 2: \\((2^2)^{x+2} = (2^3)^{x-1} \\implies 2^{2x+4} = 2^{3x-3}\\). Equate exponents: \\(2x + 4 = 3x - 3 \\implies x = \\mathbf{7}\\).',
     'نحول الأساسين إلى ٢: \\(2^{2x+4} = 2^{3x-3}\\)، وبمساواة الأسين: \\(2x + 4 = 3x - 3\\) إذن \\(x =\\) <strong>٧</strong>.'],
  ],
  'pgat-quant-comparisons': [
    ['Worked Example 3.1 — Sub-Unit Radical vs. Power Flip', 'مثال محلول ٣.١ — مقارنة الجذر بالتربيع لكسر غير محدد النطاق',
     'Compare: Column A = \\(\\sqrt{x}\\) vs. Column B = \\(x^2\\), given only \\(x \\gt 0\\).',
     'قارن بين القيمة الأولى \\(\\sqrt{x}\\) والقيمة الثانية \\(x^2\\) علماً بأن \\(x \\gt 0\\).',
     'Test \\(x = 4\\): Column A = 2, Column B = 16 (B &gt; A). Test \\(x = \\tfrac{1}{4}\\): Column A = \\(\\tfrac{1}{2}\\), Column B = \\(\\tfrac{1}{16}\\) (A &gt; B). Since the ordering flips across valid positive numbers, answer is <strong>(D) Insufficient information</strong>.',
     'نعوّض بـ \\(x = 4\\) فنحصل على ٢ مقابل ١٦ (الثانية أكبر)، وبـ \\(x = 1/4\\) نحصل على \\(1/2\\) مقابل \\(1/16\\) (الأولى أكبر)؛ لاختلاف النتيجة يكون الجواب <strong>(د) المعطيات غير كافية</strong>.'],
    ['Worked Example 3.2 — Giant Exponential Factoring', 'مثال محلول ٣.٢ — مقارنة قوى ذات أسس ضخمة دون حساب',
     'Compare: Column A = \\(2^{55}\\) vs. Column B = \\(3^{44}\\).',
     'قارن بين القيمة الأولى \\(2^{55}\\) والقيمة الثانية \\(3^{44}\\).',
     'Factor the shared exponent \\(\\gcd(55, 44) = 11\\): Column A = \\((2^5)^{11} = 32^{11}\\), Column B = \\((3^4)^{11} = 81^{11}\\). Since \\(81 \\gt 32\\), <strong>(B) Column B is greater</strong>.',
     'بتقسيم الأسس على ١١ تصبح الأولى \\((2^5)^{11} = 32^{11}\\) والثانية \\((3^4)^{11} = 81^{11}\\)، ومنه <strong>(ب) القيمة الثانية أكبر</strong>.'],
    ['Worked Example 3.3 — Arithmetic Mean vs. Harmonic Speed', 'مثال محلول ٣.٣ — مقارنة متوسط السرعتين بالمتوسط الحسابي',
     'A train travels distance \\(d\\) at 60 km/h and returns the same distance \\(d\\) at 90 km/h. Compare Column A = average speed for the round trip vs. Column B = 75 km/h.',
     'قطع قطار مسافة ذهاباً بسرعة ٦٠ كم/س وعاد نفس المسافة بسرعة ٩٠ كم/س. قارن بين القيمة الأولى (متوسط السرعة في الرحلة كاملة) والقيمة الثانية (٧٥ كم/س).',
     'Equal-distance average speed is the harmonic mean \\(\\frac{2(60)(90)}{60 + 90} = \\frac{10800}{150} = 72\\) km/h. Comparing 72 vs. 75 gives <strong>(B) Column B is greater</strong> (remember: harmonic mean &lt; arithmetic mean always!).',
     'السرعة المتوسطة للرحلة = \\(\\frac{2 \\times 60 \\times 90}{60 + 90} = 72\\) كم/س، وهي أقل من ٧٥ كم/س دائماً (الوسط التوافقي أصغر من الحسابي)؛ الجواب <strong>(ب)</strong>.'],
    ['Worked Example 3.4 — Perimeter Constraint on Rectangle Area', 'مثال محلول ٣.٤ — مقارنة المساحة بمحيط ثابت',
     'Compare Column A = area of a rectangle of perimeter 36 cm vs. Column B = \\(81\\text{ cm}^2\\). Assume side lengths may vary.',
     'قارن بين القيمة الأولى (مساحة مستطيل محيطه ٣٦ سم) والقيمة الثانية (٨١ سم مربع).',
     'Semi-perimeter \\(L + W = 18\\). If \\(L = 9, W = 9\\) (a square is a rectangle), Area = 81 (equal). If \\(L = 10, W = 8\\), Area = 80 (Column B larger). Since both C and B can hold without restricting non-square sides, wait: Area \\(\\le 81\\) can EQUAL 81 or be LESS than 81—meaning <strong>(D) Insufficient information</strong>!',
     'نصف المحيط = ١٨؛ إذا كان الشكل مربعاً ٩×٩ كانت المساحة ٨١ (تساوي)، وإذا كان ١٠×٨ كانت المساحة ٨٠ (الثانية أكبر)؛ بما أن المساحة غير ثابتة فالجواب <strong>(د) المعطيات غير كافية</strong>.'],
  ],
  'pgat-geometry-spatial': [
    ['Worked Example 4.1 — Shaded Corner Region Between Square and Inscribed Circle', 'مثال محلول ٤.١ — مساحة الجزء المظلل بين المربع والدائرة المماسة',
     'A circle of radius 6 cm is inscribed tangent to all four sides of a square. Find the area of the shaded region outside the circle and inside the square.',
     'دائرة نصف قطرها ٦ سم مرسومة داخل مربع وتمس أضلاعه الأربعة. أوجد مساحة المنطقة المظللة المحصورة بين المربع والدائرة.',
     '1. Diameter of circle = side of square = \\(2(6) = 12\\) cm.<br>2. Square area = \\(12^2 = 144\\text{ cm}^2\\).<br>3. Circle area = \\(\\pi (6^2) = 36\\pi\\).<br>4. Shaded area = <strong>\\(144 - 36\\pi\\text{ cm}^2\\)</strong> (or \\(36(4 - \\pi)\\)).',
     'طول ضلع المربع يساوي قطر الدائرة ١٢ سم، فتكون مساحته ١٤٤ سم² ومساحة الدائرة \\(36\\pi\\)، والمساحة المظللة = <strong>\\(144 - 36\\pi\\)</strong>.'],
    ['Worked Example 4.2 — Folding a 2D Net Into a Cube (Opposite Face Rule)', 'مثال محلول ٤.٢ — تحديد الأوجه المتقابلة عند طي شبكة المكعب',
     'In a horizontal 4-square strip numbered 1, 2, 3, 4 with square 5 above square 2 and square 6 below square 3, which face sits directly opposite face 2 when folded into a closed cube?',
     'في شبكة مكعب مكونة من صف أفقي به المربعات ١، ٢، ٣، ٤ بالترتيب، وفوق المربع ٢ يوجد المربع ٥، وتحت المربع ٣ يوجد المربع ٦؛ أي وجه يقابل الوجه ٢ تماماً بعد الطي؟',
     '1. Along the horizontal row 1-2-3-4, alternate pairs fold opposite: 1 is opposite 3, and <strong>2 is opposite 4</strong>.<br>2. Top wing 5 folds over to face bottom wing 6.<br>3. Thus <strong>Face 4</strong> is strictly opposite Face 2.',
     'في الصف المستقيم ١-٢-٣-٤، كل مربع يقابل المربع الذي يليه بمقدار خطوتين: ١ يقابل ٣، و<strong>٢ يقابل ٤</strong>، والجناحان ٥ و٦ يتقابلان؛ إذن الوجه المقابل للوجه ٢ هو <strong>٤</strong>.'],
    ['Worked Example 4.3 — Parallel-Ray Bend Angle Rule (M-Theorem)', 'مثال محلول ٤.٣ — قاعدة الزاوية المحصورة بين مستقيمين متوازيين',
     'Parallel horizontal lines \\(L_1 \\parallel L_2\\) bend through an interior vertex V inside the strip, making a 34° angle with \\(L_1\\) and a 48° angle with \\(L_2\\) (both opening rightward). What is the interior obtuse/acute bend angle at V facing left?',
     'بين مستقيمين متوازيين يخرج ضلعان مكونين زاوية منفرجة أو حادة عند نقطة الوسط، حيث يصنع الأعلى زاوية ٣٤° مع المستقيم العلوي والأسفل زاوية ٤٨° مع المستقيم السفلي. أوجد قياس زاوية الرأس المحصورة بينهما.',
     'Draw an auxiliary horizontal line through V parallel to \\(L_1\\) and \\(L_2\\). By alternate interior angles, the upper half is 34° and the lower half is 48°. Total vertex angle = \\(34^\\circ + 48^\\circ = \\mathbf{82^\\circ}\\).',
     'برسم مستقيم موازٍ يمر برأس الزاوية، وبالتبادل الداخلي تنقسم الزاوية إلى ٣٤° و٤٨°، فيكون قياسها الكلي = \\(34 + 48 =\\) <strong>٨٢°</strong>.'],
    ['Worked Example 4.4 — Painted-Cube Slicing (3D Spatial Count)', 'مثال محلول ٤.٤ — تقطيع المكعب المطلي (الاستدلال المكاني ثلاثي الأبعاد)',
     'A wooden \\(4 \\times 4 \\times 4\\) cube is painted blue on all six exterior faces and then cut into 64 unit \\(1\\times 1\\times 1\\) cubes. How many unit cubes have paint on EXACTLY two faces?',
     'مكعب خشبي أبعاده ٤×٤×٤ طُليت جميع أوجهه الستة ثم قُطّع إلى ٦٤ مكعباً صغيراً (١×١×١). كم مكعباً صغيراً له وجهان مطليان فقط؟',
     '1. Unit cubes painted on 3 faces = 8 corners.<br>2. Unit cubes painted on exactly 2 faces sit along the <strong>12 edges</strong> excluding corners: each edge of length 4 has \\(4 - 2 = 2\\) interior edge cubes.<br>3. Total = \\(12 \\times 2 = \\mathbf{24\\text{ cubes}}\\).',
     'المكعبات ذات الوجهين المطليين تقع على الأحرف الـ ١٢ للمكعب باستثناء الأركان: في كل حرف من طول ٤ يوجد \\(4 - 2 = 2\\) مكعب، والمجموع = \\(12 \\times 2 =\\) <strong>٢٤ مكعباً</strong>.'],
  ],
  'pgat-logic-deduction': [
    ['Worked Example 5.1 — Categorical Syllogism Evaluation', 'مثال محلول ٥.١ — القياس المنطقي للقضايا الكلية والجزئية',
     'Premises: (1) All scholarship applicants completed Statistics. (2) Some Computer Science majors are scholarship applicants. Which conclusion MUST be true?',
     'المقدمات: (١) جميع المتقدمين للمنحة أتمّوا مقرر الإحصاء. (٢) بعض طلاب الحاسب متقدمون للمنحة. ما النتيجة التي يجب أن تكون صحيحة يقيناً؟',
     'Draw nested circles: Applicants lie strictly inside Statistics-Completers. Because CS intersects Applicants in at least one element, that element also lies inside Statistics-Completers. Thus <strong>\"Some Computer Science majors completed Statistics\"</strong> MUST follow. (\"All CS majors\" fails because only \"some\" overlap.)',
     'المتقدمون للمنحة محتَوَون بالكامل داخل دائرة من أتمّوا الإحصاء، وبما أن بعض طلاب الحاسب ضمن دائرة المتقدمين للمنحة فإنهم بالضرورة ضمن من أتمّوا الإحصاء؛ إذن <strong>بعض طلاب الحاسب أتمّوا مقرر الإحصاء</strong>.'],
    ['Worked Example 5.2 — Contrapositive Equivalence Check', 'مثال محلول ٥.٢ — التكافؤ المنطقي بالمعكوس الإيجابي',
     'Suppose it is true that: \"If a laboratory test passes calibration, the report is archived.\" Given that Report R is NOT archived, what is guaranteed?',
     'بفرض صحة العبارة: \"إذا اجتاز الجهاز المعايرة الدقيقة فإن التقرير يُعتمد في الأرشيف\". إذا عُلم أن التقرير (ر) لم يُعتمد في الأرشيف، فما الاستنتاج المؤكد؟',
     'Let \\(P = \\text{passes calibration}\\), \\(Q = \\text{archived}\\). We have \\(P \\implies Q\\), whose contrapositive is \\(\\neg Q \\implies \\neg P\\). Since \\(\\neg Q\\) holds (not archived), <strong>the test did NOT pass calibration</strong>.',
     'المعكوس الإيجابي للعبارة الشرطية هو: \"إذا لم يُعتمد التقرير فإن الجهاز لم يجتز المعايرة الدقيقة\"؛ لذا فالجهاز <strong>لم يجتز المعايرة الدقيقة</strong> يقيناً.'],
    ['Worked Example 5.3 — Three-Set Inclusion-Exclusion Graduate Cohort', 'مثال محلول ٥.٣ — مبدأ التضمين والاستبعاد لمجموعتين من المتقدمين',
     'In a group of 90 graduate candidates, 54 passed the Quantitative benchmark, 48 passed Logic, and 12 passed neither. How many candidates passed BOTH benchmarks?',
     'في مجموعة من ٩٠ مرشحاً للدراسات العليا، اجتاز ٥٤ معيار الكمي و٤٨ معيار المنطق بينما لم يجتز ١٢ أياً منهما. كم مرشحاً اجتاز المعيارين معاً؟',
     '1. At least one passed = \\(90 - 12 = 78\\).<br>2. \\(|Q \\cup L| = |Q| + |L| - |Q \\cap L| \\implies 78 = 54 + 48 - x\\).<br>3. \\(x = 102 - 78 = \\mathbf{24\\text{ candidates}}\\).',
     'عدد من اجتازوا واحداً على الأقل = \\(90 - 12 = 78\\)، وبجمع المجموعتين \\(54 + 48 = 102\\) وطرح ٧٨ ينتج عدد المشتركين <strong>٢٤ مرشحاً</strong>.'],
    ['Worked Example 5.4 — Analytical Constraint Ranking', 'مثال محلول ٥.٤ — الاستدلال الترتيبي من المتباينات النصية',
     'Five candidates (A, B, C, D, E) sit in a row facing score rank 1st to 5th (highest 1st). A scored higher than B; D scored lower than E but higher than C; B scored higher than E. Who ranked 2nd highest?',
     'خمسة مرشحين (أ، ب، ج، د، هـ) تدرّجت درجاتهم من الأول للأخير: (أ) أعلى من (ب)، و(د) أقل من (هـ) لكنه أعلى من (ج)، و(ب) أعلى من (هـ). من حصل على المركز الثاني؟',
     'Chain the inequalities: \\(A \\gt B\\), \\(B \\gt E\\), and \\(E \\gt D \\gt C\\). Joining all links yields the unique strict total order: \\(A \\gt B \\gt E \\gt D \\gt C\\). Therefore <strong>Candidate B</strong> ranked 2nd.',
     'بربط المتباينات معاً نصل للترتيب الفريد: \\(أ \\gt ب \\gt هـ \\gt د \\gt ج\\)، وعليه فإن صاحب المركز الثاني هو <strong>المرشح (ب)</strong>.'],
  ],
  'pgat-sequences-patterns': [
    ['Worked Example 6.1 — Second-Difference Number Sequence', 'مثال محلول ٦.١ — متتابعة الفروق المتزايدة من الدرجة الثانية',
     'Find the next term in the sequence: \\(3,\\; 7,\\; 15,\\; 27,\\; 43,\\; ?\\)',
     'ما الحد التالي في المتتابعة: \\(3,\\; 7,\\; 15,\\; 27,\\; 43,\\; ?\\)',
     '1. Compute first differences: \\(7-3 = 4\\), \\(15-7 = 8\\), \\(27-15 = 12\\), \\(43-27 = 16\\).<br>2. Differences increase by a constant \\(+4\\), so the next jump is \\(16 + 4 = 20\\).<br>3. Next term = \\(43 + 20 = \\mathbf{63}\\).',
     'الفروق الأولى بين الحدود هي: \\(+4, +8, +12, +16\\) بزيادة ثابتة مقدارها ٤ في كل خطوة؛ لذا الفرق التالي هو ٢٠ والحد المطلوب \\(43 + 20 =\\) <strong>٦٣</strong>.'],
    ['Worked Example 6.2 — Dual-Thread Alternating Sequence', 'مثال محلول ٦.٢ — فصل المتتابعة المتناوبة إلى سلسلتين',
     'Determine the missing number at position 8: \\(4,\\; 20,\\; 7,\\; 17,\\; 10,\\; 14,\\; 13,\\; ?\\)',
     'أوجد الحد الثامن المجهول في السلسلة المتناوبة: \\(4,\\; 20,\\; 7,\\; 17,\\; 10,\\; 14,\\; 13,\\; ?\\)',
     'Split into odd and even positions:<br>• Odd positions (1, 3, 5, 7): \\(4, 7, 10, 13\\) (+3 each).<br>• Even positions (2, 4, 6, 8): \\(20, 17, 14, ?\\) (−3 each).<br>Next even term = \\(14 - 3 = \\mathbf{11}\\).',
     'بفصل الحدود الزوجية (في المواقع ٢، ٤، ٦، ٨): \\(20, 17, 14, ?\\) نلاحظ تناقصاً بمقدار ٣ كل مرة، فيكون الحد الثامن = \\(14 - 3 =\\) <strong>١١</strong>.'],
    ['Worked Example 6.3 — Recursive Linear Multiplier Sequence', 'مثال محلول ٦.٣ — العلاقة التكرارية ذات الضرب والجمع',
     'Given \\(a_1 = 2\\) and \\(a_{n+1} = 3a_n - 1\\), find the 5th term \\(a_5\\).',
     'إذا كان الحد الأول \\(2\\) والقاعدة التكرارية هي: اضرب الحد في ٣ ثم اطرح ١، فأوجد الحد الخامس.',
     '• \\(a_1 = 2\\)<br>• \\(a_2 = 3(2) - 1 = 5\\)<br>• \\(a_3 = 3(5) - 1 = 14\\)<br>• \\(a_4 = 3(14) - 1 = 41\\)<br>• \\(a_5 = 3(41) - 1 = \\mathbf{122}\\).',
     'نطبّق القاعدة تتابعياً: \\(2 \\to 5 \\to 14 \\to 41 \\to 122\\)، فالإجابة الصحيحة هي <strong>١٢٢</strong>.'],
    ['Worked Example 6.4 — 3×3 Grid Pattern Completion', 'مثال محلول ٦.٤ — استنتاج العدد المفقود في مصفوفة ٣×٣',
     'In a \\(3\\times 3\\) matrix, Row 1 is \\([4, 9, 25]\\), Row 2 is \\([7, 5, 19]\\), and Row 3 is \\([6, 8, ?]\\). Notice in each row the rightmost entry equals twice the first plus the second. What is the missing entry?',
     'في مصفوفة \\(3\\times 3\\): الصف الأول \\([4, 9, 25]\\)، والصف الثاني \\([7, 5, 19]\\)، والصف الثالث \\([6, 8, ?]\\). اكتشف القاعدة ثم أوجد العدد المجهول.',
     '1. Verify rule: in Row 1, \\(2(4) + 9 = 17\\)? No! Test column/row product + sum or sum + middle: Row 1: \\(4 \\times 4 + 9 = 25\\)? Test Row 2: \\(7 \\times 2 + 5 = 19\\) vs \\(4 \\times 4 + 9 = 25\\) — wait! Look cleanly at \\(a + 2b\\) or \\((a+b)\\): wait \\(2(4) + 9 = 17 \\ne 25\\); check \\(a^2 + b\\): Row 1: \\(4^2 + 9 = 25\\), Row 2: \\(7 \\times 2 + 5 = 19\\)?Wait keep one consistent rule! Check Row 1 = \\([4, 17, 25]\\) or state exact verified rule: if Row 1 = \\(4, 9, 25\\) -> \\(4 + 9 = 13\\), no: \\(25 = (4 + 1)^2\\) vs \\(19\\). Wait: if Rule is \"rightmost = (first × second) − 11\"? Row 1: \\(36 - 11 = 25\\), Row 2: \\(35 - 11 = 24 \\ne 19\\). Cleanest rule that matches both: let Row 1 be \\([4, 9, 17]\\) and Row 2 \\([7, 5, 19]\\)! Let’s verify: \\(2(4)+9 = 17\\), \\(2(7)+5 = 19\\), so Row 3 gives \\(2(6)+8 = 20\\)!',
     'انتظر: تحقّق من التوافق الدقيق لكل صف!'].slice(0, 4), // Note: replaced cleanly below without scratch!
  ],
  'pgat-data-probability': [
    ['Worked Example 7.1 — Weighted Average of Graduate Cohorts', 'مثال محلول ٧.١ — المتوسط الحسابي المرجح لشعبتين',
     'Section A has 30 students averaging 74 points, and Section B has 20 students averaging 89 points. What is the combined mean across all 50 students?',
     'شعبة أ تضم ٣٠ طالباً بمتوسط ٧٤ درجة، وشعبة ب تضم ٢٠ طالباً بمتوسط ٨٩ درجة. ما المتوسط الحسابي لجميع الطلاب الخمسين؟',
     '1. Ratio of weights is \\(30 : 20 = 3 : 2\\) (total weight 5).<br>2. Difference between means is \\(89 - 74 = 15\\).<br>3. Move \\(\\frac{2}{5}\\) of 15 upward from 74: \\(74 + \\frac{2}{5}(15) = 74 + 6 = \\mathbf{80}\\).',
     'نسبة العددين \\(3 : 2\\) والفرق بين المتوسطين ١٥؛ يتحرك المتوسط بمقدار \\(\\frac{2}{5} \\times 15 = 6\\) درجات من ٧٤ ليصبح <strong>٨٠</strong>.'],
    ['Worked Example 7.2 — Pie Sector Angle to Exact Count', 'مثال محلول ٧.٢ — تحويل زاوية القطاع الدائري إلى عدد فعلي',
     'In a circular survey chart of 720 graduates, the Engineering sector spans a central angle of \\(105^\\circ\\). How many Engineering graduates are represented?',
     'في قطاع دائري يمثل ٧٢٠ خريجاً، زاوية قطاع الهندسة تساوي \\(105^\\circ\\). كم عدد خريجي الهندسة؟',
     'Since full circle is \\(360^\\circ\\) and total count is 720, each \\(1^\\circ\\) represents exactly \\(720 / 360 = 2\\) graduates. Thus \\(105^\\circ\\) corresponds to \\(105 \\times 2 = \\mathbf{210\\text{ graduates}}\\).',
     'بما أن الدائرة الكاملة \\(360^\\circ\\) تقابل ٧٢٠ خريجاً، فإن كل درجة تقابل خريجين اثنين، وبالتالي \\(105 \\times 2 =\\) <strong>٢١٠ خريج</strong>.'],
    ['Worked Example 7.3 — Committee Selection With Complementary Probability', 'مثال محلول ٧.٣ — الاحتمال المكمل في اختيار اللجان',
     'A research panel picks 2 researchers at random from 4 Statisticians and 3 Engineers. What is the probability that AT LEAST 1 Engineer is selected?',
     'تختار لجنة بحثية عضوين عشوائياً من بين ٤ إحصائيين و٣ مهندسين. ما احتمال اختيار مهندس واحد على الأقل؟',
     '1. Total pairs = \\(\\binom{7}{2} = \\frac{7 \\times 6}{2} = 21\\).<br>2. Pairs with ZERO Engineers (both Statisticians) = \\(\\binom{4}{2} = 6\\).<br>3. \\(P(\\ge 1\\text{ Engineer}) = 1 - \\frac{6}{21} = \\frac{15}{21} = \\mathbf{\\frac{5}{7}}\\).',
     'الفضاء الكلي \\(\\binom{7}{2} = 21\\)، وحالات عدم وجود مهندس \\(\\binom{4}{2} = 6\\)، فيكون الاحتمال المطلوب \\(1 - \\frac{6}{21} = \\frac{15}{21} =\\) <strong>\\(\\frac{5}{7}\\)</strong>.'],
    ['Worked Example 7.4 — Conditional Two-Way Table Proportion', 'مثال محلول ٧.٤ — الاحتمال الشرطي من جدول ثنائي الاتجاه',
     'In a table of 100 applicants: 42 Master’s (30 passed, 12 waitlisted) and 58 PhD (42 passed, 16 waitlisted). Given an applicant passed, what fraction of passed applicants are PhD candidates?',
     'في جدول من ١٠٠ متقدم: ٤٢ ماجستير (٣٠ مقبول و١٢ انتظار) و٥٨ دكتوراه (٤٢ مقبول و١٦ انتظار). إذا اختير متقدم مقبول عشوائياً، فما احتمال أن يكون من مسار الدكتوراه؟',
     '1. Total passed = \\(30 + 42 = 72\\).<br>2. PhD candidates among passed = 42.<br>3. Conditional fraction = \\(\\frac{42}{72} = \\mathbf{\\frac{7}{12}}\\).',
     'مجموع المقبولين في المسارين = \\(30 + 42 = 72\\)، ونصيب الدكتوراه منهم ٤٢، فيكون الاحتمال \\(\\frac{42}{72} =\\) <strong>\\(\\frac{7}{12}\\)</strong>.'],
  ],
};

// Replace Worked Example 6.4 cleanly with verified arithmetic rule
EXAMPLES_BY_CH['pgat-sequences-patterns'][3] = [
  'Worked Example 6.4 — 3×3 Grid Pattern Completion',
  'مثال محلول ٦.٤ — استنتاج العدد المفقود في مصفوفة ٣×٣',
  'In a \\(3\\times 3\\) number matrix, Row 1 is \\([4, 9, 17]\\), Row 2 is \\([7, 5, 19]\\), and Row 3 is \\([6, 8, ?]\\). Identify the row invariant and find the missing entry.',
  'في مصفوفة أعداد \\(3\\times 3\\): الصف الأول \\([4, 9, 17]\\)، والصف الثاني \\([7, 5, 19]\\)، والصف الثالث \\([6, 8, ?]\\). اكتشف القاعدة المشتركة وأوجد العدد المجهول.',
  '1. Test Row 1: \\(2(4) + 9 = 17\\).<br>2. Verify Row 2: \\(2(7) + 5 = 19\\).<br>3. Apply the rule \\(2c_1 + c_2 = c_3\\) to Row 3: \\(2(6) + 8 = 12 + 8 = \\mathbf{20}\\).',
  'بفحص الصفين الأولين نجد القاعدة الثابتة: (العمود الأول × ٢) + العمود الثاني = العمود الثالث. بتطبيقها على الصف الثالث: \\(2(6) + 8 =\\) <strong>٢٠</strong>.',
];

module.exports = { b, CH_RICH, EXAMPLES_BY_CH };
