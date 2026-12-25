(function(){
  /* ── Official Formula & Reference Sheets Engine (100% EN / 100% AR Pure Mode + Dropdown) ── */
  var FORMULA_ORDER = [
    'sat', 'gmat', 'cambridge', 'addmath', 'alevel', 'aqa', 'bio_cambridge',
    'qudrat', 'step', 'ap', 'apush', 'science', 'periodic', 'rw', 'olympiad', 'univ', 'mathai'
  ];

  var FORMULA_DATA = {
    'sat': {
      labelEn: 'Digital SAT, ACT & EST Math',
      labelAr: 'الرياضيات: SAT الرقمي و ACT و EST',
      title: 'Digital SAT, ACT & EST Mathematics Reference Sheet',
      titleAr: 'ورقة القوانين الرسمية لاختبارات SAT الرقمي و ACT و EST',
      desc: 'Authorized geometric, algebraic, and grid-in reference formulas for College Board Digital SAT, ACT Math, and EST I/II.',
      descAr: 'القوانين الهندسية والجبرية المعتمدة وقواعد الإدخال الرقمي لاختبارات SAT الرقمي و ACT و EST.',
      cards: [
        {
          title: 'Circles & 2D Geometry',
          titleAr: 'الدائرة والأشكال ثنائية الأبعاد',
          body: 'Circle Area: \\(A = \\pi r^2\\)<br>Circumference: \\(C = 2\\pi r = \\pi d\\)<br>Arc length: \\(s = r\\theta\\) (radians) or \\(s = \\frac{\\theta^\\circ}{360^\\circ}\\times 2\\pi r\\)<br>Sector area: \\(A = \\frac{1}{2}r^2\\theta\\) or \\(A = \\frac{\\theta^\\circ}{360^\\circ}\\times\\pi r^2\\)<br>Triangle: \\(A = \\frac{1}{2}bh\\) · Rectangle: \\(A = lw\\) · Trapezoid: \\(A = \\frac{1}{2}(b_1+b_2)h\\)',
          bodyAr: 'مساحة الدائرة: \\(A = \\pi r^2\\)<br>محيط الدائرة: \\(C = 2\\pi r = \\pi d\\)<br>طول القوس: \\(s = r\\theta\\) (بالراديان) أو \\(s = \\frac{\\theta^\\circ}{360^\\circ}\\times 2\\pi r\\)<br>مساحة القطاع الدائري: \\(A = \\frac{1}{2}r^2\\theta\\) أو \\(A = \\frac{\\theta^\\circ}{360^\\circ}\\times\\pi r^2\\)<br>مساحة المثلث: \\(A = \\frac{1}{2}bh\\) · المستطيل: \\(A = lw\\) · شبه المنحرف: \\(A = \\frac{1}{2}(b_1+b_2)h\\)'
        },
        {
          title: 'Special Right Triangles',
          titleAr: 'المثلثات القائمة الخاصة',
          body: 'Pythagorean Theorem: \\(a^2 + b^2 = c^2\\)<br>\\(30^\\circ\\text{–}60^\\circ\\text{–}90^\\circ\\) triangle side ratio: \\(x : x\\sqrt{3} : 2x\\)<br>\\(45^\\circ\\text{–}45^\\circ\\text{–}90^\\circ\\) triangle side ratio: \\(s : s : s\\sqrt{2}\\)<br>Common triples: \\((3,4,5)\\), \\((5,12,13)\\), \\((8,15,17)\\), \\((7,24,25)\\)',
          bodyAr: 'نظرية فيثاغورس: \\(a^2 + b^2 = c^2\\)<br>مثلث \\(30^\\circ\\text{–}60^\\circ\\text{–}90^\\circ\\): نسبة الأضلاع \\(x : x\\sqrt{3} : 2x\\)<br>مثلث \\(45^\\circ\\text{–}45^\\circ\\text{–}90^\\circ\\): نسبة الأضلاع \\(s : s : s\\sqrt{2}\\)<br>ثلاثيات فيثاغورس الشهيرة: \\((3,4,5)\\)، \\((5,12,13)\\)، \\((8,15,17)\\)، \\((7,24,25)\\)'
        },
        {
          title: '3D Solids & Volumes',
          titleAr: 'المجسمات الثلاثية والحجوم',
          body: 'Rectangular prism: \\(V = lwh\\)<br>Right circular cylinder: \\(V = \\pi r^2 h\\)<br>Sphere: \\(V = \\frac{4}{3}\\pi r^3\\)<br>Right circular cone: \\(V = \\frac{1}{3}\\pi r^2 h\\)<br>Rectangular pyramid: \\(V = \\frac{1}{3}lwh\\)',
          bodyAr: 'متوازي المستطيلات: \\(V = lwh\\)<br>الأسطوانة الدائرية القائمة: \\(V = \\pi r^2 h\\)<br>الكرة: \\(V = \\frac{4}{3}\\pi r^3\\)<br>المخروط الدائري القائم: \\(V = \\frac{1}{3}\\pi r^2 h\\)<br>الهرم القائم: \\(V = \\frac{1}{3}lwh\\)'
        },
        {
          title: 'Algebra & Coordinate Geometry',
          titleAr: 'الجبر والهندسة الإحداثية',
          body: 'Slope: \\(m = \\frac{y_2-y_1}{x_2-x_1}\\) · Point-slope: \\(y - y_1 = m(x - x_1)\\)<br>Parabola vertex: \\(x = -\\frac{b}{2a}\\) · Vertex form: \\(y = a(x-h)^2 + k\\)<br>Quadratic formula: \\(x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}\\)<br>Discriminant: \\(\\Delta = b^2-4ac\\) (\\(>0\\): 2 real roots, \\(=0\\): 1 real root, \\(<0\\): 0 real roots)<br>Exponential growth/decay: \\(A(t) = P(1 \\pm r)^t\\)',
          bodyAr: 'الميل: \\(m = \\frac{y_2-y_1}{x_2-x_1}\\) · معادلة المستقيم: \\(y - y_1 = m(x - x_1)\\)<br>إحداثي رأس القطع المكافئ: \\(x = -\\frac{b}{2a}\\) · صيغة الرأس: \\(y = a(x-h)^2 + k\\)<br>القانون العام: \\(x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}\\)<br>المميّز: \\(\\Delta = b^2-4ac\\) (موجب: جذران حقيقيان، صفر: جذر واحد، سالب: لا جذور حقيقية)<br>النمو والاضمحلال الأسي: \\(A(t) = P(1 \\pm r)^t\\)'
        },
        {
          title: 'Digital SAT Grid-In (SPR) Rules',
          titleAr: 'قواعد الإدخال الرقمي (SPR) في SAT الرقمي',
          body: 'Enter up to 5 characters for positive values, or 6 characters for negative values.<br>Accepted: integers, terminating decimals, or simplified/improper fractions (e.g. <code>7/4</code> or <code>1.75</code>).<br>Never enter mixed numbers (write <code>7/2</code> or <code>3.5</code>, never <code>3 1/2</code>).<br>Repeating decimals: fill every decimal place (e.g. \\(2/3\\) as <code>.6666</code> or <code>.6667</code>).',
          bodyAr: 'يُسمح بإدخال حتى 5 خانات للعدد الموجب و6 خانات للعدد السالب.<br>الصيغ المقبولة: الأعداد الصحيحة، والكسور العشرية، والكسور الاعتيادية (مثل <code>7/4</code> أو <code>1.75</code>).<br>يُمنع إدخال الأعداد الكسرية المركبة (اكتب <code>7/2</code> أو <code>3.5</code> بدلاً من <code>3 1/2</code>).<br>الكسور العشرية الدورية: املأ جميع الخانات المتاحة (مثل <code>.6666</code> أو <code>.6667</code>).'
        }
      ]
    },
    'cambridge': {
      labelEn: 'Cambridge IGCSE 0580 & Edexcel 4MA1',
      labelAr: 'كامبريدج IGCSE 0580 وإدكسل 4MA1',
      title: 'Cambridge IGCSE® Mathematics 0580 & Edexcel 4MA1 Reference',
      titleAr: 'ورقة قوانين كامبريدج IGCSE 0580 وإدكسل 4MA1',
      desc: 'Core and Extended tier formulas for IGCSE Mathematics (Non-Calculator Paper 2 and Calculator Paper 4).',
      descAr: 'القوانين المعتمدة لمنهج IGCSE الممتد (الورقة الثانية بدون آلة حاسبة والورقة الرابعة بالآلة الحاسبة).',
      cards: [
        {
          title: 'Algebra, Quadratics & Indices',
          titleAr: 'الجبر والمعادلات التربيعية والأسس',
          body: 'Quadratic equation \\(ax^2+bx+c=0\\): \\(x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}\\)<br>Laws of indices: \\(a^m a^n = a^{m+n}\\), \\(\\frac{a^m}{a^n} = a^{m-n}\\), \\((a^m)^n = a^{mn}\\), \\(a^{-n} = \\frac{1}{a^n}\\), \\(a^{1/n} = \\sqrt[n]{a}\\)<br>Difference of two squares: \\(a^2 - b^2 = (a-b)(a+b)\\)',
          bodyAr: 'حل المعادلة التربيعية \\(ax^2+bx+c=0\\): \\(x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}\\)<br>قوانين الأسس: \\(a^m a^n = a^{m+n}\\)، \\(\\frac{a^m}{a^n} = a^{m-n}\\)، \\((a^m)^n = a^{mn}\\)، \\(a^{-n} = \\frac{1}{a^n}\\)، \\(a^{1/n} = \\sqrt[n]{a}\\)<br>الفرق بين مربعين: \\(a^2 - b^2 = (a-b)(a+b)\\)'
        },
        {
          title: 'Mensuration (Area & Volume)',
          titleAr: 'القياس والمساحات والحجوم',
          body: 'Curved surface area of cylinder: \\(2\\pi rh\\)<br>Curved surface area of cone: \\(\\pi rl\\) where \\(l = \\sqrt{r^2+h^2}\\)<br>Surface area of sphere: \\(4\\pi r^2\\) · Volume of sphere: \\(\\frac{4}{3}\\pi r^3\\)<br>Volume of cone: \\(\\frac{1}{3}\\pi r^2 h\\) · Volume of pyramid: \\(\\frac{1}{3} \\times A_{\\text{base}} \\times h\\)',
          bodyAr: 'المساحة الجانبية للأسطوانة: \\(2\\pi rh\\)<br>المساحة الجانبية للمخروط: \\(\\pi rl\\) حيث \\(l = \\sqrt{r^2+h^2}\\)<br>مساحة سطح الكرة: \\(4\\pi r^2\\) · حجم الكرة: \\(\\frac{4}{3}\\pi r^3\\)<br>حجم المخروط: \\(\\frac{1}{3}\\pi r^2 h\\) · حجم الهرم: \\(\\frac{1}{3} \\times A_{\\text{base}} \\times h\\)'
        },
        {
          title: 'Trigonometry & Bearings',
          titleAr: 'حساب المثلثات والاتجاهات',
          body: 'Sine rule: \\(\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C}\\)<br>Cosine rule: \\(a^2 = b^2 + c^2 - 2bc\\cos A \\iff \\cos A = \\frac{b^2+c^2-a^2}{2bc}\\)<br>Triangle area: \\(A = \\frac{1}{2}ab\\sin C\\)<br>Three-figure bearings: measured clockwise from North (000° to 360°).',
          bodyAr: 'قانون الجيب: \\(\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C}\\)<br>قانون جيب التمام: \\(a^2 = b^2 + c^2 - 2bc\\cos A \\iff \\cos A = \\frac{b^2+c^2-a^2}{2bc}\\)<br>مساحة المثلث: \\(A = \\frac{1}{2}ab\\sin C\\)<br>الاتجاه الحقيقي بثلاث خانات: يُقاس مع عقارب الساعة ابتداءً من الشمال (000° إلى 360°).'
        },
        {
          title: 'Statistics & Probability',
          titleAr: 'الإحصاء والاحتمالات',
          body: 'Grouped mean: \\(\\bar{x} = \\frac{\\sum fx}{\\sum f}\\) · Interquartile range: \\(\\text{IQR} = Q_3 - Q_1\\)<br>Mutually exclusive events: \\(P(A \\cup B) = P(A) + P(B)\\)<br>Independent events: \\(P(A \\cap B) = P(A)\\times P(B)\\)<br>General addition rule: \\(P(A \\cup B) = P(A) + P(B) - P(A \\cap B)\\)',
          bodyAr: 'المتوسط من جدول تكراري: \\(\\bar{x} = \\frac{\\sum fx}{\\sum f}\\) · المدى الربيعي: \\(\\text{IQR} = Q_3 - Q_1\\)<br>الأحداث المتنافية: \\(P(A \\cup B) = P(A) + P(B)\\)<br>الأحداث المستقلة: \\(P(A \\cap B) = P(A)\\times P(B)\\)<br>قاعدة الجمع العامة: \\(P(A \\cup B) = P(A) + P(B) - P(A \\cap B)\\)'
        }
      ]
    },
    'addmath': {
      labelEn: 'Additional Maths (0606 / 4PM1)',
      labelAr: 'الرياضيات الإضافية (0606 / 4PM1)',
      title: 'Cambridge IGCSE® 0606 & Edexcel 4PM1 Additional Mathematics',
      titleAr: 'قوانين الرياضيات الإضافية (كامبريدج 0606 وإدكسل 4PM1)',
      desc: 'Essential circular measure, binomial expansion, calculus, kinematics, and 2D vector identities.',
      descAr: 'قوانين القياس الدائري، ذات الحدين، التفاضل والتكامل، الحركة، والمتجهات المستوية.',
      cards: [
        {
          title: 'Circular Measure & Trigonometry',
          titleAr: 'القياس الدائري وحساب المثلثات',
          body: 'Arc length: \\(s = r\\theta\\) (\\(\\theta\\) in radians)<br>Sector area: \\(A = \\frac{1}{2}r^2\\theta\\) · Segment area: \\(A = \\frac{1}{2}r^2(\\theta - \\sin\\theta)\\)<br>Identities: \\(\\sin^2\\theta + \\cos^2\\theta = 1\\), \\(\\sec^2\\theta = 1 + \\tan^2\\theta\\), \\(\\csc^2\\theta = 1 + \\cot^2\\theta\\)',
          bodyAr: 'طول القوس: \\(s = r\\theta\\) (الزاوية بالراديان)<br>مساحة القطاع: \\(A = \\frac{1}{2}r^2\\theta\\) · مساحة القطعة الدائرية: \\(A = \\frac{1}{2}r^2(\\theta - \\sin\\theta)\\)<br>المتطابقات الأساسية: \\(\\sin^2\\theta + \\cos^2\\theta = 1\\)، \\(\\sec^2\\theta = 1 + \\tan^2\\theta\\)، \\(\\csc^2\\theta = 1 + \\cot^2\\theta\\)'
        },
        {
          title: 'Quadratics, Polynomials & Binomial',
          titleAr: 'المعادلات التربيعية وكثيرات الحدود وذات الحدين',
          body: 'Discriminant: \\(\\Delta = b^2 - 4ac\\) · Vertex form: \\(y = a(x-h)^2 + k\\)<br>Remainder & Factor Theorems: dividing \\(P(x)\\) by \\((x-c)\\) leaves remainder \\(P(c)\\); if \\(P(c)=0\\), \\((x-c)\\) is a factor.<br>Binomial Theorem: \\((a+b)^n = \\sum_{r=0}^n \\binom{n}{r} a^{n-r}b^r\\), \\(\\binom{n}{r} = \\frac{n!}{r!(n-r)!}\\)',
          bodyAr: 'المميّز: \\(\\Delta = b^2 - 4ac\\) · صيغة الرأس: \\(y = a(x-h)^2 + k\\)<br>نظريتا الباقي والعامل: باقي قسمة \\(P(x)\\) على \\((x-c)\\) يساوي \\(P(c)\\)، وإذا كان \\(P(c)=0\\) فإن \\((x-c)\\) عامل.<br>نظرية ذات الحدين: \\((a+b)^n = \\sum_{r=0}^n \\binom{n}{r} a^{n-r}b^r\\)، حيث \\(\\binom{n}{r} = \\frac{n!}{r!(n-r)!}\\)'
        },
        {
          title: 'Differentiation & Rates of Change',
          titleAr: 'التفاضل ومعدلات التغير',
          body: 'Product rule: \\((uv)\' = u\'v + uv\'\\) · Quotient rule: \\((u/v)\' = \\frac{u\'v - uv\'}{v^2}\\)<br>Chain rule: \\(\\frac{dy}{dx} = \\frac{dy}{du}\\cdot\\frac{du}{dx}\\) · Connected rates: \\(\\frac{dy}{dt} = \\frac{dy}{dx}\\cdot\\frac{dx}{dt}\\)<br>Derivatives: \\(\\frac{d}{dx}[e^{ax+b}] = ae^{ax+b}\\), \\(\\frac{d}{dx}[\\ln(ax+b)] = \\frac{a}{ax+b}\\), \\(\\frac{d}{dx}[\\sin(ax+b)] = a\\cos(ax+b)\\)',
          bodyAr: 'قاعدة الضرب: \\((uv)\' = u\'v + uv\'\\) · قاعدة القسمة: \\((u/v)\' = \\frac{u\'v - uv\'}{v^2}\\)<br>قاعدة السلسلة: \\(\\frac{dy}{dx} = \\frac{dy}{du}\\cdot\\frac{du}{dx}\\) · المعدلات المرتبطة: \\(\\frac{dy}{dt} = \\frac{dy}{dx}\\cdot\\frac{dx}{dt}\\)<br>مشتقات خاصة: \\(\\frac{d}{dx}[e^{ax+b}] = ae^{ax+b}\\)، \\(\\frac{d}{dx}[\\ln(ax+b)] = \\frac{a}{ax+b}\\)، \\(\\frac{d}{dx}[\\sin(ax+b)] = a\\cos(ax+b)\\)'
        },
        {
          title: 'Integration, Kinematics & 2D Vectors',
          titleAr: 'التكامل والحركة والمتجهات المستوية',
          body: 'Integrals: \\(\\int (ax+b)^n dx = \\frac{(ax+b)^{n+1}}{a(n+1)} + c\\) (\\(n\\neq -1\\)), \\(\\int e^{ax+b} dx = \\frac{1}{a}e^{ax+b} + c\\)<br>\\(\\int \\frac{1}{ax+b} dx = \\frac{1}{a}\\ln|ax+b| + c\\), \\(\\int \\cos(ax+b) dx = \\frac{1}{a}\\sin(ax+b) + c\\)<br>Kinematics: \\(v = \\frac{ds}{dt}\\), \\(a = \\frac{dv}{dt}\\), \\(s = \\int v\\,dt\\)<br>2D Vectors: \\(\\vec{r} = x\\mathbf{i}+y\\mathbf{j}\\), \\(|\\vec{r}| = \\sqrt{x^2+y^2}\\), unit vector \\(\\hat{r} = \\vec{r}/|\\vec{r}|\\)',
          bodyAr: 'تكاملات قياسية: \\(\\int (ax+b)^n dx = \\frac{(ax+b)^{n+1}}{a(n+1)} + c\\) (\\(n\\neq -1\\))، \\(\\int e^{ax+b} dx = \\frac{1}{a}e^{ax+b} + c\\)<br>\\(\\int \\frac{1}{ax+b} dx = \\frac{1}{a}\\ln|ax+b| + c\\)، \\(\\int \\cos(ax+b) dx = \\frac{1}{a}\\sin(ax+b) + c\\)<br>علم الحركة: \\(v = \\frac{ds}{dt}\\)، \\(a = \\frac{dv}{dt}\\)، \\(s = \\int v\\,dt\\)<br>المتجهات المستوية: \\(\\vec{r} = x\\mathbf{i}+y\\mathbf{j}\\)، الطول \\(|\\vec{r}| = \\sqrt{x^2+y^2}\\)، متجه الوحدة \\(\\hat{r} = \\vec{r}/|\\vec{r}|\\)'
        }
      ]
    },
    'alevel': {
      labelEn: 'Cambridge A-Level 9709 (MF19) & IB Math',
      labelAr: 'كامبريدج A-Level 9709 (MF19) و IB',
      title: 'Cambridge AS & A Level 9709 (MF19) & IB Mathematics Reference',
      titleAr: 'ورقة قوانين كامبريدج AS و A2 (MF19) والبكالوريا الدولية IB',
      desc: 'Core series, compound-angle trigonometry, differentiation, and integration formulas from MF19 and IB booklets.',
      descAr: 'أهم قوانين المتسلسلات والمتطابقات المثلثية والاشتقاق والتكامل من كتيب MF19 وكتيب IB.',
      cards: [
        {
          title: 'Progressions & Binomial Series',
          titleAr: 'المتتاليات ومتسلسلة ذات الحدين',
          body: 'Arithmetic progression: \\(u_n = a + (n-1)d\\), \\(S_n = \\frac{n}{2}(2a+(n-1)d) = \\frac{n}{2}(a+l)\\)<br>Geometric progression: \\(u_n = ar^{n-1}\\), \\(S_n = \\frac{a(1-r^n)}{1-r}\\), \\(S_\\infty = \\frac{a}{1-r}\\) (\\(|r|<1\\))<br>Binomial series: \\((1+x)^n = 1 + nx + \\frac{n(n-1)}{2!}x^2 + \\dots\\) (\\(|x|<1\\))',
          bodyAr: 'المتتالية الحسابية: \\(u_n = a + (n-1)d\\)، المجموع \\(S_n = \\frac{n}{2}(2a+(n-1)d) = \\frac{n}{2}(a+l)\\)<br>المتتالية الهندسية: \\(u_n = ar^{n-1}\\)، المجموع \\(S_n = \\frac{a(1-r^n)}{1-r}\\)، والمجموع اللانهائي \\(S_\\infty = \\frac{a}{1-r}\\) عند \\(|r|<1\\)<br>مفكوك ذات الحدين: \\((1+x)^n = 1 + nx + \\frac{n(n-1)}{2!}x^2 + \\dots\\) عند \\(|x|<1\\)'
        },
        {
          title: 'Trigonometry & Double Angles',
          titleAr: 'المتطابقات المثلثية والزوايا المضاعفة',
          body: 'Compound angles: \\(\\sin(A\\pm B) = \\sin A\\cos B \\pm \\cos A\\sin B\\)<br>\\(\\cos(A\\pm B) = \\cos A\\cos B \\mp \\sin A\\sin B\\)<br>\\(\\tan(A\\pm B) = \\frac{\\tan A \\pm \\tan B}{1 \\mp \\tan A\\tan B}\\)<br>Double angles: \\(\\sin 2A = 2\\sin A\\cos A\\), \\(\\cos 2A = \\cos^2 A - \\sin^2 A = 2\\cos^2 A - 1 = 1 - 2\\sin^2 A\\)',
          bodyAr: 'الزوايا المركبة: \\(\\sin(A\\pm B) = \\sin A\\cos B \\pm \\cos A\\sin B\\)<br>\\(\\cos(A\\pm B) = \\cos A\\cos B \\mp \\sin A\\sin B\\)<br>\\(\\tan(A\\pm B) = \\frac{\\tan A \\pm \\tan B}{1 \\mp \\tan A\\tan B}\\)<br>ضعف الزاوية: \\(\\sin 2A = 2\\sin A\\cos A\\)، \\(\\cos 2A = \\cos^2 A - \\sin^2 A = 2\\cos^2 A - 1 = 1 - 2\\sin^2 A\\)'
        },
        {
          title: 'Differentiation Rules',
          titleAr: 'قواعد الاشتقاق والتفاضل',
          body: 'Product: \\((uv)\' = u\'v + uv\'\\) · Quotient: \\((u/v)\' = \\frac{u\'v - uv\'}{v^2}\\)<br>Chain: \\(\\frac{dy}{dx} = \\frac{dy}{du}\\cdot\\frac{du}{dx}\\) · Parametric: \\(\\frac{dy}{dx} = \\frac{dy/dt}{dx/dt}\\)<br>Standard derivatives: \\(\\frac{d}{dx}[e^{kx}] = ke^{kx}\\), \\(\\frac{d}{dx}[\\ln x] = \\frac{1}{x}\\), \\(\\frac{d}{dx}[\\tan x] = \\sec^2 x\\)',
          bodyAr: 'قاعدة الضرب: \\((uv)\' = u\'v + uv\'\\) · قاعدة القسمة: \\((u/v)\' = \\frac{u\'v - uv\'}{v^2}\\)<br>السلسلة: \\(\\frac{dy}{dx} = \\frac{dy}{du}\\cdot\\frac{du}{dx}\\) · الاشتقاق البارامتري: \\(\\frac{dy}{dx} = \\frac{dy/dt}{dx/dt}\\)<br>مشتقات قياسية: \\(\\frac{d}{dx}[e^{kx}] = ke^{kx}\\)، \\(\\frac{d}{dx}[\\ln x] = \\frac{1}{x}\\)، \\(\\frac{d}{dx}[\\tan x] = \\sec^2 x\\)'
        },
        {
          title: 'Integration & Volume of Revolution',
          titleAr: 'التكامل وحجوم الدوران',
          body: 'Integration by parts: \\(\\int u\\frac{dv}{dx}\\,dx = uv - \\int v\\frac{du}{dx}\\,dx\\)<br>Standard integrals: \\(\\int \\frac{1}{x}\\,dx = \\ln|x| + c\\), \\(\\int e^{kx}\\,dx = \\frac{1}{k}e^{kx} + c\\)<br>\\(\\int \\frac{1}{a^2+x^2}\\,dx = \\frac{1}{a}\\arctan\\left(\\frac{x}{a}\\right) + c\\)<br>Volume around x-axis: \\(V = \\pi\\int_a^b y^2\\,dx\\)',
          bodyAr: 'التكامل بالأجزاء: \\(\\int u\\frac{dv}{dx}\\,dx = uv - \\int v\\frac{du}{dx}\\,dx\\)<br>تكاملات قياسية: \\(\\int \\frac{1}{x}\\,dx = \\ln|x| + c\\)، \\(\\int e^{kx}\\,dx = \\frac{1}{k}e^{kx} + c\\)<br>\\(\\int \\frac{1}{a^2+x^2}\\,dx = \\frac{1}{a}\\arctan\\left(\\frac{x}{a}\\right) + c\\)<br>حجم الدوران حول محور السينات: \\(V = \\pi\\int_a^b y^2\\,dx\\)'
        }
      ]
    },
    'bio_cambridge': {
      labelEn: 'Cambridge Biology (IGCSE 0610 · AS & A2 9700)',
      labelAr: 'أحياء كامبريدج (IGCSE 0610 · AS و A2 9700)',
      title: 'Cambridge Biology Mathematical & Practical Reference (0610 & 9700)',
      titleAr: 'ورقة القوانين والعملي لأحياء كامبريدج (0610 و 9700)',
      desc: 'Essential microscopy magnification, water potential, respiration, ecology diversity, genetics, and statistical formulas for Cambridge IGCSE 0610 and AS/A2 Level 9700.',
      descAr: 'أهم قوانين التكبير المجهري، جهد الماء، التنفس، التنوع الحيوي، الوراثة، والإحصاء لمنهجي كامبريدج IGCSE 0610 و AS/A2 9700.',
      cards: [
        {
          title: 'Microscopy & Unit Conversions (0610 / 9700)',
          titleAr: 'المجهر والتكبير وتحويل الوحدات (0610 / 9700)',
          body: 'Magnification formula: \\(M = \\frac{I}{A}\\) (\\(I\\) = image size, \\(A\\) = actual specimen size; match units first)<br>Unit conversions: \\(1\\text{ cm} = 10\\text{ mm}\\), \\(1\\text{ mm} = 1000\\,\\mu\\text{m}\\), \\(1\\,\\mu\\text{m} = 1000\\text{ nm}\\)<br>Resolution limits: Light microscope \\(\\approx 200\\text{ nm}\\); Electron microscope (TEM) \\(\\approx 0.5\\text{ nm}\\)<br>Percentage change: \\(\\%\\Delta = \\frac{\\text{Final} - \\text{Initial}}{\\text{Initial}} \\times 100\\%\\)',
          bodyAr: 'قانون التكبير: \\(M = \\frac{I}{A}\\) (حجم الصورة مقسوماً على الحجم الحقيقي بعد توحيد الوحدات)<br>تحويل الوحدات: \\(1\\text{ cm} = 10\\text{ mm}\\)، \\(1\\text{ mm} = 1000\\,\\mu\\text{m}\\)، \\(1\\,\\mu\\text{m} = 1000\\text{ nm}\\)<br>قدرة التمييز: المجهر الضوئي \\(\\approx 200\\text{ nm}\\)، المجهر الإلكتروني النافذ \\(\\approx 0.5\\text{ nm}\\)<br>النسبة المئوية للتغير: \\(\\%\\Delta = \\frac{\\text{النهائي} - \\text{الابتدائي}}{\\text{الابتدائي}} \\times 100\\%\\)'
        },
        {
          title: 'Membranes, Enzymes & Respiration (AS / A2)',
          titleAr: 'الأغشية والإنزيمات والتنفس الخلوي (AS / A2)',
          body: 'Water potential: \\(\\Psi = \\Psi_s + \\Psi_p\\) (pure water \\(\\Psi = 0\\text{ kPa}\\); osmosis flows high \\(\\Psi \\to\\) low \\(\\Psi\\))<br>Enzyme kinetics: \\(K_m\\) is substrate concentration at \\(\\frac{1}{2}V_{\\max}\\) (lower \\(K_m\\) = higher affinity)<br>Surface area to volume ratio (cube side \\(L\\)): \\(\\frac{\\text{SA}}{V} = \\frac{6}{L}\\)<br>Respiratory Quotient: \\(\\text{RQ} = \\frac{\\text{CO}_2\\text{ produced}}{\\text{O}_2\\text{ consumed}}\\) (Carbs \\(=1.0\\), Lipids \\(\\approx 0.7\\), Proteins \\(\\approx 0.9\\))',
          bodyAr: 'جهد الماء: \\(\\Psi = \\Psi_s + \\Psi_p\\) (الماء النقي \\(\\Psi = 0\\text{ kPa}\\)، وتنتقل الأسموزية من الجهد الأعلى إلى الأقل)<br>حركية الإنزيم: \\(K_m\\) هو تركيز الركيزة عند \\(\\frac{1}{2}V_{\\max}\\) (كلما قلّ \\(K_m\\) زادت الألفة)<br>نسبة مساحة السطح إلى الحجم (لمكعب ضلعه \\(L\\)): \\(\\frac{\\text{SA}}{V} = \\frac{6}{L}\\)<br>معامل التنفس: \\(\\text{RQ} = \\frac{\\text{CO}_2}{\\text{O}_2}\\) (الكربوهيدرات \\(=1.0\\)، الدهون \\(\\approx 0.7\\)، البروتينات \\(\\approx 0.9\\))'
        },
        {
          title: 'Genetics, Hardy-Weinberg & Chi-Squared (A2)',
          titleAr: 'الوراثة وتوازن هاردي-واينبرغ ومربع كاي (A2)',
          body: 'Hardy-Weinberg equilibrium: \\(p + q = 1\\) and \\(p^2 + 2pq + q^2 = 1\\)<br>Chi-squared goodness-of-fit: \\(\\chi^2 = \\sum \\frac{(O - E)^2}{E}\\) with \\(\\nu = n - 1\\) degrees of freedom<br>Classic ratios: Monohybrid \\(3:1\\), Test cross \\(1:1\\), Dihybrid \\(9:3:3:1\\), Epistasis (\\(9:3:4\\), \\(12:3:1\\), \\(9:7\\))<br>Reject \\(H_0\\) at \\(p = 0.05\\) when calculated \\(\\chi^2 \\ge\\) critical value.',
          bodyAr: 'توازن هاردي-واينبرغ: \\(p + q = 1\\) و \\(p^2 + 2pq + q^2 = 1\\)<br>اختبار مربع كاي: \\(\\chi^2 = \\sum \\frac{(O - E)^2}{E}\\) بدرجات حرية \\(\\nu = n - 1\\)<br>النسب الوراثية: أحادي الهجين \\(3:1\\)، التزاوج الاختباري \\(1:1\\)، ثنائي الهجين \\(9:3:3:1\\)، التفوق الجيني (\\(9:3:4\\) أو \\(12:3:1\\) أو \\(9:7\\))<br>تُرفض الفرضية الصفرية عند \\(p = 0.05\\) إذا كانت \\(\\chi^2\\) المحسوبة أكبر من أو تساوي القيمة الحرجة.'
        },
        {
          title: 'Biodiversity, Ecology & Paper 5 Statistics',
          titleAr: 'التنوع الحيوي والبيئة وإحصاء الورقة الخامسة',
          body: 'Simpson\'s Index of Diversity: \\(D = 1 - \\sum \\left(\\frac{n}{N}\\right)^2\\) (ranges \\(0\\) to \\(1\\); higher = more diverse)<br>Lincoln Index (mark-release-recapture): \\(N = \\frac{n_1 \\times n_2}{m_2}\\)<br>Standard deviation: \\(s = \\sqrt{\\frac{\\sum (x - \\bar{x})^2}{n - 1}}\\) · Standard error: \\(S_M = \\frac{s}{\\sqrt{n}}\\)<br>Unpaired t-test: \\(t = \\frac{|\\bar{x}_1 - \\bar{x}_2|}{\\sqrt{\\frac{s_1^2}{n_1} + \\frac{s_2^2}{n_2}}}\\), \\(\\nu = n_1 + n_2 - 2\\)',
          bodyAr: 'مؤشر سيمبسون للتنوع: \\(D = 1 - \\sum \\left(\\frac{n}{N}\\right)^2\\) (كلما اقترب من 1 زاد التنوع)<br>مؤشر لينكولن لتقدير الجماعة: \\(N = \\frac{n_1 \\times n_2}{m_2}\\)<br>الانحراف المعياري: \\(s = \\sqrt{\\frac{\\sum (x - \\bar{x})^2}{n - 1}}\\) · الخطأ المعياري: \\(S_M = \\frac{s}{\\sqrt{n}}\\)<br>اختبار t للعينتين: \\(t = \\frac{|\\bar{x}_1 - \\bar{x}_2|}{\\sqrt{\\frac{s_1^2}{n_1} + \\frac{s_2^2}{n_2}}}\\) بدرجات حرية \\(\\nu = n_1 + n_2 - 2\\)'
        }
      ]
    },
    'qudrat': {
      labelEn: 'Qudrat & Tahsili (Qiyas KSA)',
      labelAr: 'القدرات العامة والتحصيلي (قياس)',
      title: 'Golden Reference Sheet for GAT Qudrat & SAAT Tahsili (Qiyas)',
      titleAr: 'ورقة القوانين الذهبية للقدرات العامة والتحصيلي (قياس)',
      desc: 'Mental arithmetic, geometry, speed-time, ratio, and high-school math formulas for Qiyas exams (no calculator permitted).',
      descAr: 'قوانين الحساب الذهني والهندسة والسرعة والتناسب ورياضيات الثانوي المعتمدة لاختبارات قياس بدون آلة حاسبة.',
      cards: [
        {
          title: 'Polygons, Circles & Geometry',
          titleAr: 'قوانين الهندسة والمضلعات والدائرة',
          body: 'Circle circumference: \\(2\\pi r\\) · Circle area: \\(\\pi r^2\\)<br>Triangle area: \\(\\frac{1}{2}bh\\) · Interior angle sum of n-gon: \\((n - 2)\\times 180^\\circ\\)<br>One interior angle (regular n-gon): \\(\\frac{(n-2)\\times 180^\\circ}{n}\\)<br>Number of diagonals: \\(\\frac{n(n-3)}{2}\\)<br>Pythagorean triples: \\((3,4,5)\\), \\((5,12,13)\\), \\((8,15,17)\\)',
          bodyAr: 'محيط الدائرة = \\(2\\pi r\\) · مساحة الدائرة = \\(\\pi r^2\\)<br>مساحة المثلث = \\(\\frac{1}{2}bh\\) · مجموع الزوايا الداخلية لمضلع = \\((n - 2)\\times 180^\\circ\\)<br>زاوية المضلع المنتظم = \\(\\frac{(n-2)\\times 180^\\circ}{n}\\)<br>عدد أقطار المضلع = \\(\\frac{n(n-3)}{2}\\)<br>أشهر مثلثات فيثاغورس: \\((3,4,5)\\)، \\((5,12,13)\\)، \\((8,15,17)\\)'
        },
        {
          title: 'Speed, Time & Relative Motion',
          titleAr: 'قوانين السرعة والزمن والالتقاء',
          body: 'Distance: \\(d = vt\\)<br>Average round-trip speed (equal distances): \\(v_{\\text{avg}} = \\frac{2v_1 v_2}{v_1 + v_2}\\)<br>Meeting time (opposite directions): \\(t = \\frac{d}{v_1 + v_2}\\)<br>Catch-up time (same direction): \\(t = \\frac{\\Delta d}{|v_2 - v_1|}\\)',
          bodyAr: 'المسافة = السرعة × الزمن: \\(d = vt\\)<br>السرعة المتوسطة ذهاباً وإياباً لمسافة متساوية: \\(v_{\\text{avg}} = \\frac{2v_1 v_2}{v_1 + v_2}\\)<br>زمن الالتقاء في اتجاهين متعاكسين: \\(t = \\frac{d}{v_1 + v_2}\\)<br>زمن اللحاق في نفس الاتجاه: \\(t = \\frac{\\Delta d}{|v_2 - v_1|}\\)',
        },
        {
          title: 'Identities, Factoring & Sequences',
          titleAr: 'المتطابقات والتحليل والمتتابعات',
          body: '\\((a+b)^2 = a^2 + 2ab + b^2\\) · \\((a-b)^2 = a^2 - 2ab + b^2\\)<br>Difference of squares: \\(a^2 - b^2 = (a-b)(a+b)\\)<br>Arithmetic sequence: \\(a_n = a_1 + (n-1)d\\), \\(S_n = \\frac{n}{2}(a_1 + a_n)\\)<br>Geometric sequence: \\(a_n = a_1 r^{n-1}\\), \\(S_\\infty = \\frac{a_1}{1-r}\\) (\\(|r|<1\\))',
          bodyAr: '\\((a+b)^2 = a^2 + 2ab + b^2\\) · \\((a-b)^2 = a^2 - 2ab + b^2\\)<br>الفرق بين مربعين: \\(a^2 - b^2 = (a-b)(a+b)\\)<br>المتتابعة الحسابية: \\(a_n = a_1 + (n-1)d\\)، والمجموع \\(S_n = \\frac{n}{2}(a_1 + a_n)\\)<br>المتتابعة الهندسية: \\(a_n = a_1 r^{n-1}\\)، والمجموع اللانهائي \\(S_\\infty = \\frac{a_1}{1-r}\\) عند \\(|r|<1\\)'
        },
        {
          title: 'Percentages & Proportions',
          titleAr: 'النسبة المئوية والتناسب والقطاعات',
          body: 'Direct proportion: \\(\\frac{x_1}{y_1} = \\frac{x_2}{y_2}\\)<br>Inverse proportion (workers & days): \\(x_1 y_1 = x_2 y_2\\)<br>Percentage change: \\(\\frac{\\Delta V}{V_0}\\times 100\\%\\)<br>Pie-chart sector angle: \\(\\text{Percent} \\times 360^\\circ\\)',
          bodyAr: 'التناسب الطردي (زيادة تقابلها زيادة): \\(\\frac{x_1}{y_1} = \\frac{x_2}{y_2}\\)<br>التناسب العكسي (مثل العمال والأيام): \\(x_1 y_1 = x_2 y_2\\)<br>النسبة المئوية للتغير: \\(\\frac{\\Delta V}{V_0}\\times 100\\%\\)<br>زاوية القطاع الدائري = النسبة المئوية × \\(360^\\circ\\)'
        },
        {
          title: 'Tahsili Secondary Math Highlights',
          titleAr: 'ملخص قوانين التحصيلي (رياضيات ثانوي)',
          body: 'Dot product: \\(\\vec{u}\\cdot\\vec{v} = u_1 v_1 + u_2 v_2 = |\\vec{u}||\\vec{v}|\\cos\\theta\\)<br>Perpendicular vectors: \\(\\vec{u}\\cdot\\vec{v} = 0\\)<br>2×2 Determinant: \\(\\det\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix} = ad - bc\\)<br>Power rule: \\(\\frac{d}{dx}[x^n] = nx^{n-1}\\) · \\(\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C\\)',
          bodyAr: 'الضرب القياسي للمتجهات: \\(\\vec{u}\\cdot\\vec{v} = u_1 v_1 + u_2 v_2 = |\\vec{u}||\\vec{v}|\\cos\\theta\\)<br>شرط تعامد متجهين: \\(\\vec{u}\\cdot\\vec{v} = 0\\)<br>محدد المصفوفة الثنائية: \\(\\det\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix} = ad - bc\\)<br>الاشتقاق والتكامل: \\(\\frac{d}{dx}[x^n] = nx^{n-1}\\) · \\(\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C\\)'
        }
      ]
    },
    'step': {
      labelEn: 'Qiyas STEP — English Proficiency',
      labelAr: 'كفايات اللغة الإنجليزية STEP (قياس)',
      title: 'ETEC / Qiyas STEP — Official Blueprint, CEFR & Grammar Rules',
      titleAr: 'مرجع اختبار كفايات اللغة الإنجليزية STEP (الأوزان و CEFR والقواعد)',
      desc: 'Official 100-question blueprint, 0–100 score-to-CEFR concordance, and high-frequency grammar & punctuation rules.',
      descAr: 'توزيع الأسئلة الرسمي (100 سؤال)، وجدول معادلة الدرجة بمقياس CEFR، وأهم قواعد النحو والترقيم.',
      cards: [
        {
          title: 'Official STEP Blueprint (100 MCQs · 165 min)',
          titleAr: 'توزيع أقسام اختبار STEP الرسمي (100 سؤال · 165 دقيقة)',
          body: '<b>Reading Comprehension (40% · 40 Qs):</b> Main idea, title, tone, vocabulary in context, pronoun referents, inference, and tables.<br><b>Structure &amp; Grammar (30% · 30 Qs):</b> Tenses, conditionals, passive voice, S–V agreement, clauses, gerunds, prepositions.<br><b>Listening (20% · 20 Qs):</b> Short dialogues (focus on Speaker 2), announcements, schedules, mini-talks.<br><b>Compositional Analysis (10% · 10 Qs):</b> Punctuation, capitalization, error spotting, cohesion.',
          bodyAr: '<b>استيعاب المقروء (40% · 40 سؤالاً):</b> الفكرة الرئيسة، العنوان، النبرة، المفردات في السياق، الضمائر، والاستنتاج.<br><b>التراكيب النحوية (30% · 30 سؤالاً):</b> الأزمنة، الشرط، المبني للمجهول، مطابقة الفاعل والفعل، الروابط، وحروف الجر.<br><b>فهم المسموع (20% · 20 سؤالاً):</b> الحوارات القصيرة (التركيز على المتحدث الثاني)، الإعلانات، والمحاضرات القصيرة.<br><b>التحليل الكتابي (10% · 10 أسئلة):</b> علامات الترقيم، الحروف الكبيرة، تصحيح الأخطاء، وترابط الفقرة.'
        },
        {
          title: 'Score-to-CEFR Scale (0–100 · 3-Year Validity)',
          titleAr: 'معادلة درجة STEP بمقياس CEFR (صلاحية 3 سنوات)',
          body: '<b>40 – 51 (CEFR A2):</b> Elementary foundation level.<br><b>52 – 67 (CEFR B1):</b> Intermediate — undergraduate &amp; prep-year placement.<br><b>68 – 82 (CEFR B2):</b> Upper-Intermediate — STEM/Medical exemptions &amp; graduate entry.<br><b>83 – 100 (CEFR C1):</b> Advanced — honors &amp; scholarship tier (zero negative marking).',
          bodyAr: '<b>40 – 51 (مستوى A2):</b> تأسيسي مبتدئ.<br><b>52 – 67 (مستوى B1):</b> متوسط — القبول الجامعي والسنة التحضيرية.<br><b>68 – 82 (مستوى B2):</b> فوق المتوسط — الإعفاءات الطبية والهندسية والدراسات العليا.<br><b>83 – 100 (مستوى C1):</b> متقدم — المسارات الشرفية والابتعاث (لا يوجد خصم على الإجابات الخاطئة).'
        },
        {
          title: 'Core Grammar & Conditionals',
          titleAr: 'القواعد المحورية والجمل الشرطية',
          body: '<b>Zero Conditional:</b> If + Present Simple, Present Simple (facts).<br><b>First:</b> If + Present Simple, will + V1 · <b>Second:</b> If + Past Simple, would + V1.<br><b>Third:</b> If + had + V3, would have + V3.<br><b>Clauses:</b> <code>IC; however, IC.</code> · Strip prepositional phrases to check subject-verb agreement.',
          bodyAr: '<b>الشرط الصفري:</b> مضارع بسيط مع مضارع بسيط للحقائق العلمية.<br><b>الشرط الأول:</b> مضارع بسيط مع <code>will + V1</code> · <b>الثاني:</b> ماضٍ بسيط مع <code>would + V1</code>.<br><b>الشرط الثالث:</b> <code>had + V3</code> مع <code>would have + V3</code>.<br><b>الربط النحوي:</b> تُستخدم الفاصلة المنقوطة قبل <code>however</code> عند ربط جملتين كاملتين، ويُطابق الفعل الفاعل الحقيقي بعد حذف أشباه الجمل.'
        }
      ]
    },
    'ap': {
      labelEn: 'AP Calculus AB/BC & AP Statistics',
      labelAr: 'تفاضل وتكامل AP AB/BC وإحصاء AP',
      title: 'AP® Calculus AB/BC & AP® Statistics Reference Sheet',
      titleAr: 'ورقة قوانين تفاضل وتكامل AP AB/BC وإحصاء AP',
      desc: 'Core limits, derivatives, Fundamental Theorem of Calculus, volumes, and AP Statistics inference formulas.',
      descAr: 'أهم قوانين النهايات والمشتقات والنظرية الأساسية للتفاضل والتكامل والحجوم وإحصاء AP.',
      cards: [
        {
          title: 'Limits & Derivatives',
          titleAr: 'النهايات والاشتقاق',
          body: 'Derivative definition: \\(f\'(x) = \\lim_{h\\to 0}\\frac{f(x+h)-f(x)}{h}\\)<br>Product: \\((uv)\' = u\'v + uv\'\\) · Quotient: \\((u/v)\' = \\frac{u\'v - uv\'}{v^2}\\)<br>Chain: \\(\\frac{d}{dx}[f(g(x))] = f\'(g(x))g\'(x)\\)<br>L\'Hôpital: if \\(\\lim \\frac{f}{g} = \\frac{0}{0}\\) or \\(\\frac{\\pm\\infty}{\\pm\\infty}\\), then \\(\\lim \\frac{f}{g} = \\lim \\frac{f\'}{g\'}\\)',
          bodyAr: 'تعريف المشتقة: \\(f\'(x) = \\lim_{h\\to 0}\\frac{f(x+h)-f(x)}{h}\\)<br>الضرب: \\((uv)\' = u\'v + uv\'\\) · القسمة: \\((u/v)\' = \\frac{u\'v - uv\'}{v^2}\\)<br>السلسلة: \\(\\frac{d}{dx}[f(g(x))] = f\'(g(x))g\'(x)\\)<br>قاعدة لوبيتال: عند \\(\\frac{0}{0}\\) أو \\(\\frac{\\pm\\infty}{\\pm\\infty}\\) تكون \\(\\lim \\frac{f}{g} = \\lim \\frac{f\'}{g\'}\\)'
        },
        {
          title: 'Integrals & FTC',
          titleAr: 'التكامل والنظرية الأساسية',
          body: 'FTC Part 1: \\(\\frac{d}{dx}\\int_a^x f(t)\\,dt = f(x)\\)<br>FTC Part 2: \\(\\int_a^b f(x)\\,dx = F(b) - F(a)\\)<br>Average value: \\(f_{\\text{avg}} = \\frac{1}{b-a}\\int_a^b f(x)\\,dx\\)<br>Arc length (BC): \\(L = \\int_a^b \\sqrt{1 + [f\'(x)]^2}\\,dx\\)',
          bodyAr: 'النظرية الأساسية (1): \\(\\frac{d}{dx}\\int_a^x f(t)\\,dt = f(x)\\)<br>النظرية الأساسية (2): \\(\\int_a^b f(x)\\,dx = F(b) - F(a)\\)<br>القيمة المتوسطة: \\(f_{\\text{avg}} = \\frac{1}{b-a}\\int_a^b f(x)\\,dx\\)<br>طول القوس (BC): \\(L = \\int_a^b \\sqrt{1 + [f\'(x)]^2}\\,dx\\)'
        },
        {
          title: 'Volumes of Revolution & Cross-Sections',
          titleAr: 'حجوم الدوران والمقاطع العرضية',
          body: 'Disk method: \\(V = \\pi\\int_a^b [R(x)]^2\\,dx\\)<br>Washer method: \\(V = \\pi\\int_a^b ([R(x)]^2 - [r(x)]^2)\\,dx\\)<br>Cross-sections: \\(V = \\int_a^b A(x)\\,dx\\) (Square \\(s^2\\), Semicircle \\(\\frac{\\pi}{8}d^2\\), Equilateral triangle \\(\\frac{\\sqrt{3}}{4}s^2\\))',
          bodyAr: 'طريقة القرص: \\(V = \\pi\\int_a^b [R(x)]^2\\,dx\\)<br>طريقة الحلقة: \\(V = \\pi\\int_a^b ([R(x)]^2 - [r(x)]^2)\\,dx\\)<br>المقاطع العرضية: \\(V = \\int_a^b A(x)\\,dx\\) (مربع \\(s^2\\)، نصف دائرة \\(\\frac{\\pi}{8}d^2\\)، مثلث متطابق الأضلاع \\(\\frac{\\sqrt{3}}{4}s^2\\))'
        },
        {
          title: 'AP Statistics Core Formulas',
          titleAr: 'قوانين إحصاء AP الأساسية',
          body: 'Mean: \\(\\bar{x} = \\frac{1}{n}\\sum x_i\\) · Sample SD: \\(s = \\sqrt{\\frac{1}{n-1}\\sum (x_i - \\bar{x})^2}\\)<br>Binomial: \\(P(X=k) = \\binom{n}{k}p^k(1-p)^{n-k}\\), \\(\\mu = np\\), \\(\\sigma = \\sqrt{np(1-p)}\\)<br>Test statistic: \\(z = \\frac{\\text{statistic} - \\text{parameter}}{\\text{SE}}\\)<br>Empirical rule: 68% within \\(1\\sigma\\), 95% within \\(2\\sigma\\), 99.7% within \\(3\\sigma\\).',
          bodyAr: 'المتوسط: \\(\\bar{x} = \\frac{1}{n}\\sum x_i\\) · الانحراف المعياري للعينة: \\(s = \\sqrt{\\frac{1}{n-1}\\sum (x_i - \\bar{x})^2}\\)<br>ذو الحدين: \\(P(X=k) = \\binom{n}{k}p^k(1-p)^{n-k}\\)، \\(\\mu = np\\)، \\(\\sigma = \\sqrt{np(1-p)}\\)<br>إحصاء الاختبار المعياري: \\(z = \\frac{\\text{الإحصاء} - \\text{المعلمة}}{\\text{الخطأ المعياري}}\\)<br>القاعدة التجريبية: 68% ضمن \\(1\\sigma\\)، و95% ضمن \\(2\\sigma\\)، و99.7% ضمن \\(3\\sigma\\).'
        }
      ]
    },
    'gmat': {
      labelEn: 'GMAT™ Focus (Quant · DI · Verbal)',
      labelAr: 'GMAT™ Focus (الكمي · تحليل البيانات · اللفظي)',
      title: 'GMAT™ Focus Edition Official Reference',
      titleAr: 'مرجع GMAT™ Focus الرسمي (الكمي · تحليل البيانات · اللفظي)',
      desc: 'Official section timing, no-calculator quant toolkit, Data Insights decision grids, and Verbal CR/RC frameworks.',
      descAr: 'توقيت الأقسام الثلاثة، وأدوات الاستدلال الكمي بدون حاسبة، وقواعد كفاية وتحليل البيانات، والاستدلال النقدي.',
      cards: [
        {
          title: 'Official Section Timing & Scoring',
          titleAr: 'توقيت وأوزان أقسام GMAT™ Focus',
          body: '<b>Quantitative:</b> 21 Qs · 45 min · Strictly No Calculator.<br><b>Data Insights:</b> 20 Qs (DS, TA, GI, TPA, MSR) · 45 min · On-Screen Calculator Allowed.<br><b>Verbal:</b> 23 CR &amp; RC Qs · 45 min · No Calculator.<br><b>Scoring:</b> Sections 60–90; Total 205–805; edit up to 3 bookmarked answers per section.',
          bodyAr: '<b>الاستدلال الكمي:</b> 21 سؤالاً · 45 دقيقة · بدون آلة حاسبة.<br><b>تحليل البيانات:</b> 20 سؤالاً · 45 دقيقة · مسموح بالآلة الحاسبة على الشاشة.<br><b>الاستدلال اللفظي:</b> 23 سؤالاً (نقدي ومقروء) · 45 دقيقة · بدون حاسبة.<br><b>الدرجات:</b> كل قسم من 60 إلى 90، والمجموع الكلي 205–805 مع إمكانية تعديل 3 إجابات في كل قسم.'
        },
        {
          title: 'Quant No-Calculator Toolkit',
          titleAr: 'أدوات الاستدلال الكمي بدون حاسبة',
          body: 'Divisors of \\(N = \\prod p_i^{e_i}\\): \\(d(N) = \\prod(e_i+1)\\) (odd iff perfect square).<br>Alligation: \\(\\frac{Q_1}{Q_2} = \\frac{|c_2 - c_{\\text{mix}}|}{|c_{\\text{mix}} - c_1|}\\) · Harmonic speed: \\(\\frac{2v_1 v_2}{v_1+v_2}\\).<br>Vieta: \\(r_1+r_2 = -b/a\\), \\(r_1 r_2 = c/a\\), \\(\\sqrt{x^2} = |x|\\).<br>Two sets: \\(|A|+|B|-|A\\cap B|+\\text{Neither} = \\text{Total}\\).',
          bodyAr: 'عدد قواسم \\(N = \\prod p_i^{e_i}\\): \\(d(N) = \\prod(e_i+1)\\) (فردي فقط إذا كان مربعاً كاملاً).<br>قاعدة المزج: \\(\\frac{Q_1}{Q_2} = \\frac{|c_2 - c_{\\text{mix}}|}{|c_{\\text{mix}} - c_1|}\\) · السرعة التوافقية: \\(\\frac{2v_1 v_2}{v_1+v_2}\\).<br>فييتا: \\(r_1+r_2 = -b/a\\)، \\(r_1 r_2 = c/a\\)، \\(\\sqrt{x^2} = |x|\\).<br>المجموعتان: \\(|A|+|B|-|A\\cap B|+\\text{لا شيء} = \\text{المجموع}\\).'
        },
        {
          title: 'Data Insights & Verbal CR Rules',
          titleAr: 'قواعد كفاية البيانات والاستدلال النقدي',
          body: '<b>Data Sufficiency:</b> Value needs ONE unique number; Yes/No suffices on Always Yes OR Always No.<br><b>Weighted Mean:</b> \\(\\sum w_i p_i / \\sum w_i\\) · Break-even \\(Q^* = \\Delta F / \\Delta c\\).<br><b>Necessary Assumption:</b> Use the Negation Test — negating the true assumption collapses the argument.',
          bodyAr: '<b>كفاية البيانات:</b> أسئلة القيمة تتطلب عدداً وحيداً، وأسئلة نعم/لا تكفي فيها إجابة قاطعة دائماً بنعم أو دائماً بلا.<br><b>المتوسط المرجح:</b> \\(\\sum w_i p_i / \\sum w_i\\) · نقطة التعادل \\(Q^* = \\Delta F / \\Delta c\\).<br><b>الافتراض الضروري:</b> استخدم اختبار النفي — نفي الافتراض الصحيح يُسقط الحجة بالكامل.'
        }
      ]
    },
    'science': {
      labelEn: 'Science (Physics · Chemistry · Biology)',
      labelAr: 'العلوم (الفيزياء · الكيمياء · الأحياء)',
      title: 'STEM Science Reference (Physics, Chemistry & Biology)',
      titleAr: 'المرجع العلمي الموحد (الفيزياء والكيمياء والأحياء)',
      desc: 'Essential physical constants, kinematics/optics/electricity laws, general chemistry formulas, and core biology equations.',
      descAr: 'الثوابت الفيزيائية وقوانين الميكانيكا والبصريات والكهرباء وقوانين الكيمياء العامة ومبادئ الأحياء.',
      cards: [
        {
          title: 'Physics Formulas & Constants',
          titleAr: 'ثوابت وقوانين الفيزياء',
          body: 'Constants: \\(g=9.8\\text{ m/s}^2\\), \\(c=3.00\\times 10^8\\text{ m/s}\\), \\(h=6.63\\times 10^{-34}\\text{ J}\\cdot\\text{s}\\), \\(e=1.60\\times 10^{-19}\\text{ C}\\), \\(k_e=8.99\\times 10^9\\text{ N}\\cdot\\text{m}^2/\\text{C}^2\\).<br>Mechanics &amp; SHM: \\(v_f^2 = v_0^2 + 2a\\Delta x\\), \\(a_c = v^2/r\\), \\(T_s = 2\\pi\\sqrt{m/k}\\), \\(T_p = 2\\pi\\sqrt{L/g}\\).<br>Waves &amp; Optics: \\(v = f\\lambda\\), \\(n_1\\sin\\theta_1 = n_2\\sin\\theta_2\\), \\(\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i}\\).<br>Circuits &amp; Fields: \\(V = IR\\), \\(P = IV = I^2R\\), \\(F = qvB\\sin\\theta\\), \\(\\mathcal{E} = -N\\frac{\\Delta\\Phi_B}{\\Delta t}\\).',
          bodyAr: 'الثوابت: \\(g=9.8\\text{ m/s}^2\\)، \\(c=3.00\\times 10^8\\text{ m/s}\\)، \\(h=6.63\\times 10^{-34}\\text{ J}\\cdot\\text{s}\\)، \\(e=1.60\\times 10^{-19}\\text{ C}\\)، \\(k_e=8.99\\times 10^9\\text{ N}\\cdot\\text{m}^2/\\text{C}^2\\).<br>الميكانيكا والحركة التوافقية: \\(v_f^2 = v_0^2 + 2a\\Delta x\\)، \\(a_c = v^2/r\\)، \\(T_s = 2\\pi\\sqrt{m/k}\\)، \\(T_p = 2\\pi\\sqrt{L/g}\\).<br>الموجات والبصريات: \\(v = f\\lambda\\)، \\(n_1\\sin\\theta_1 = n_2\\sin\\theta_2\\)، \\(\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i}\\).<br>الكهرباء والمغناطيسية: \\(V = IR\\)، \\(P = IV = I^2R\\)، \\(F = qvB\\sin\\theta\\)، \\(\\mathcal{E} = -N\\frac{\\Delta\\Phi_B}{\\Delta t}\\).'
        },
        {
          title: 'Chemistry Gases, pH & Electrochemistry',
          titleAr: 'الكيمياء: الغازات والمحاليل والحموضة والكهروكيميائية',
          body: 'Constants: \\(R = 0.0821\\text{ L}\\cdot\\text{atm}/(\\text{mol}\\cdot\\text{K}) = 8.314\\text{ J}/(\\text{mol}\\cdot\\text{K})\\), \\(N_A = 6.022\\times 10^{23}\\), \\(F = 96,485\\text{ C/mol}\\).<br>Gas &amp; Dilution: \\(PV = nRT\\), \\(\\frac{P_1V_1}{T_1} = \\frac{P_2V_2}{T_2}\\), \\(M_1V_1 = M_2V_2\\), STP \\(= 22.4\\text{ L/mol}\\).<br>Thermodynamics &amp; pH: \\(\\Delta G^\\circ = \\Delta H^\\circ - T\\Delta S^\\circ = -RT\\ln K\\), \\(\\text{pH} = -\\log[\\text{H}^+]\\), \\(\\text{pH}+\\text{pOH}=14\\).<br>Electrochem: \\(E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}}\\).',
          bodyAr: 'الثوابت: \\(R = 0.0821\\text{ L}\\cdot\\text{atm}/(\\text{mol}\\cdot\\text{K}) = 8.314\\text{ J}/(\\text{mol}\\cdot\\text{K})\\)، \\(N_A = 6.022\\times 10^{23}\\)، \\(F = 96,485\\text{ C/mol}\\).<br>الغازات والتخفيف: \\(PV = nRT\\)، \\(\\frac{P_1V_1}{T_1} = \\frac{P_2V_2}{T_2}\\)، \\(M_1V_1 = M_2V_2\\)، والحجم المولي \\(22.4\\text{ L/mol}\\).<br>الديناميكا الحرارية والأس الهيدروجيني: \\(\\Delta G^\\circ = \\Delta H^\\circ - T\\Delta S^\\circ = -RT\\ln K\\)، \\(\\text{pH} = -\\log[\\text{H}^+]\\)، \\(\\text{pH}+\\text{pOH}=14\\).<br>الخلية الجلفانية: \\(E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}}\\).'
        },
        {
          title: 'General Biology Principles',
          titleAr: 'مبادئ ومعادلات الأحياء العامة',
          body: 'Cellular Respiration: \\(\\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2 \\to 6\\text{CO}_2 + 6\\text{H}_2\\text{O} + \\sim 30\\text{–}32\\text{ ATP}\\).<br>DNA pairing: A–T (2 H-bonds), G–C (3 H-bonds); synthesis proceeds \\(5\'\\to 3\'\\).<br>Population genetics: \\(p + q = 1\\), \\(p^2 + 2pq + q^2 = 1\\); Dihybrid ratio \\(9:3:3:1\\).<br>Ecology: ~10% energy transfer per trophic level; logistic growth \\(\\frac{dN}{dt} = rN(1 - N/K)\\).',
          bodyAr: 'التنفس الخلوي: \\(\\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2 \\to 6\\text{CO}_2 + 6\\text{H}_2\\text{O} + \\sim 30\\text{–}32\\text{ ATP}\\).<br>تزاوج قواعد الحمض النووي: A مع T (رابطتان هيدروجينيتان)، وG مع C (ثلاث روابط)، والبناء باتجاه \\(5\'\\to 3\'\\).<br>وراثة الجماعات: \\(p + q = 1\\)، \\(p^2 + 2pq + q^2 = 1\\)، والنسبة الثنائية \\(9:3:3:1\\).<br>البيئة: انتقال قرابة 10% من الطاقة بين المستويات الغذائية، والنمو اللوجستي \\(\\frac{dN}{dt} = rN(1 - N/K)\\).'
        }
      ]
    },
    'periodic': {
      labelEn: 'Periodic Table (118 Elements)',
      labelAr: 'الجدول الدوري (118 عنصراً)',
      title: 'Official Periodic Table of the Elements (IUPAC Z = 1–118)',
      titleAr: 'الجدول الدوري الرسمي للعناصر الكيميائية (الأعداد والكتل الذرية)',
      desc: 'Standard IUPAC Periodic Table (Groups 1–18, Periods 1–7, Lanthanides & Actinides) with atomic weights.',
      descAr: 'الجدول الدوري القياسي المعتمد من الاتحاد الدولي للكيمياء (18 مجموعة و7 دورات مع اللانثانيدات والأكتينيدات).',
      cards: [
        {
          title: 'Interactive 18-Column Periodic Table',
          titleAr: 'الجدول الدوري الكامل (18 مجموعة · 7 دورات)',
          fullWidth: true,
          body: '<div id="csPeriodicGridMount" class="cs-pt-wrap" data-pt="1"></div>',
          bodyAr: '<div id="csPeriodicGridMount" class="cs-pt-wrap" data-pt="1"></div>'
        },
        {
          title: 'Key Chemical Constants & Solubility',
          titleAr: 'الثوابت الكيميائية وقواعد الذوبانية',
          body: 'Gas Constant: \\(R = 0.0821\\text{ L}\\cdot\\text{atm}/(\\text{mol}\\cdot\\text{K}) = 8.314\\text{ J}/(\\text{mol}\\cdot\\text{K})\\)<br>Avogadro: \\(N_A = 6.022\\times 10^{23}\\text{ mol}^{-1}\\) · Faraday: \\(F = 96,485\\text{ C/mol}\\)<br>Always soluble: Group 1 (\\(\\text{Li}^+,\\text{Na}^+,\\text{K}^+\\)), \\(\\text{NH}_4^+\\), \\(\\text{NO}_3^-\\), \\(\\text{CH}_3\\text{COO}^-\\).',
          bodyAr: 'ثابت الغازات: \\(R = 0.0821\\text{ L}\\cdot\\text{atm}/(\\text{mol}\\cdot\\text{K}) = 8.314\\text{ J}/(\\text{mol}\\cdot\\text{K})\\)<br>عدد أفوغادرو: \\(N_A = 6.022\\times 10^{23}\\text{ mol}^{-1}\\) · ثابت فاراداي: \\(F = 96,485\\text{ C/mol}\\)<br>الأملاح الذائبة دائماً: أملاح المجموعة الأولى (\\(\\text{Li}^+,\\text{Na}^+,\\text{K}^+\\))، والأمونيوم \\(\\text{NH}_4^+\\)، والنترات \\(\\text{NO}_3^-\\)، والأسيتات \\(\\text{CH}_3\\text{COO}^-\\).'
        }
      ]
    },
    'rw': {
      labelEn: 'English R&W Rules (SAT · ACT · EST)',
      labelAr: 'قواعد القراءة والكتابة الإنجليزية (SAT · ACT · EST)',
      title: 'English Reading & Writing Rules Reference',
      titleAr: 'مرجع قواعد القراءة والكتابة الإنجليزية (SAT · ACT · EST)',
      desc: 'Standard English clause boundaries, punctuation, subject-verb agreement, logical transitions, and evidence rules.',
      descAr: 'قواعد حدود الجمل الإنجليزية وعلامات الترقيم والمطابقة النحوية والروابط المنطقية واستيعاب المقروء.',
      cards: [
        {
          title: 'Clause Boundaries & Punctuation',
          titleAr: 'حدود الجمل وعلامات الترقيم المعيارية',
          body: '<b>Period / Semicolon:</b> <code>IC. IC</code> or <code>IC; IC</code> (never join two independent clauses with only a comma).<br><b>FANBOYS:</b> <code>IC, (for/and/nor/but/or/yet/so) IC</code>.<br><b>Colon:</b> <code>IC: list or explanation</code> (the left side must be a complete sentence).<br><b>Paired Punctuation:</b> Nonessential phrases open and close identically (<code>, aside,</code> or <code>—aside—</code>).',
          bodyAr: '<b>النقطة والفاصلة المنقوطة:</b> تربط بين جملتين تامتين مستقلتين، ولا يجوز ربط جملتين تامتين بفاصلة وحدها.<br><b>حروف العطف المنسقة (FANBOYS):</b> تُسبق بفاصلة عند ربط جملتين مستقلتين.<br><b>النقطتان الرأسيتان (:):</b> يسبقهما دائماً جملة تامة، ويتبعهما تفسير أو قائمة.<br><b>الجمل الاعتراضية:</b> يجب أن تُحاط بعلامتين متطابقتين من البداية والنهاية (فاصلتان أو شرطتان).'
        },
        {
          title: 'Agreement, Modifiers & Transitions',
          titleAr: 'المطابقة النحوية والواصفات والروابط المنطقية',
          body: '<b>Prepositional Phrases:</b> Ignore phrases starting with <code>of / with / among</code> when matching subject and verb.<br><b>Dangling Modifiers:</b> Place the true doer immediately after an opening participial phrase.<br><b>Transitions:</b> Identify contrast (<em>However</em>), cause (<em>Therefore</em>), or addition (<em>Moreover</em>) before checking options.<br><b>Scope Rule:</b> Eliminate options with extreme absolutes or facts unsupported by the passage.',
          bodyAr: '<b>أشباه الجمل:</b> تجاهل العبارات التي تبدأ بـ <code>of</code> أو <code>with</code> لتحديد الفاعل الحقيقي ومطابقته مع الفعل.<br><b>الواصفات المعلّقة:</b> ضع الفاعل الحقيقي مباشرة بعد الفاصلة التي تلي العبارة الوصفية الافتتاحية.<br><b>الروابط المنطقية:</b> حدد العلاقة بين الجملتين أولاً (تضاد أو سبب أو إضافة) قبل قراءة الخيارات.<br><b>قاعدة النص:</b> استبعد الخيارات المتطرفة أو المعلومات الخارجية غير المذكورة في النص.'
        }
      ]
    },
    'olympiad': {
      labelEn: 'Olympiad & Contest Math (NSMO · KAUST)',
      labelAr: 'أولمبياد الرياضيات (نسما NSMO · كاوست KMC)',
      title: 'Olympiad Mathematics Reference (IMO · NSMO · KAUST KMC)',
      titleAr: 'مرجع قوانين ونظريات أولمبياد الرياضيات (نسما · كاوست · IMO)',
      desc: 'Core number theory, inequalities, combinatorics, Euclidean geometry, LTE, and lattice theorems.',
      descAr: 'النظريات الجوهرية في نظرية الأعداد والمتباينات والتوافيق والهندسة ومبرهنة رفع الأس وبيك.',
      cards: [
        {
          title: 'Number Theory & Modular Arithmetic',
          titleAr: 'نظرية الأعداد والحساب المعياري',
          body: 'Euler: \\(a^{\\phi(n)} \\equiv 1 \\pmod n\\) (\\(\\gcd(a,n)=1\\)) · Fermat: \\(a^{p-1} \\equiv 1 \\pmod p\\)<br>Wilson: \\((p-1)! \\equiv -1 \\pmod p\\)<br>Divisors: \\(\\tau(n) = \\prod(e_i+1)\\), \\(\\sigma(n) = \\prod\\frac{p_i^{e_i+1}-1}{p_i-1}\\)<br>Legendre: \\(v_p(n!) = \\sum_{k\\ge 1}\\lfloor n/p^k\\rfloor\\) · LTE (odd \\(p\\mid x-y, p\\nmid xy\\)): \\(v_p(x^n-y^n)=v_p(x-y)+v_p(n)\\)',
          bodyAr: 'أويلر: \\(a^{\\phi(n)} \\equiv 1 \\pmod n\\) عند \\(\\gcd(a,n)=1\\) · فيرما الصغرى: \\(a^{p-1} \\equiv 1 \\pmod p\\)<br>ويلسون: \\((p-1)! \\equiv -1 \\pmod p\\)<br>القواسم: \\(\\tau(n) = \\prod(e_i+1)\\)، ومجموعها \\(\\sigma(n) = \\prod\\frac{p_i^{e_i+1}-1}{p_i-1}\\)<br>لوجاندر: \\(v_p(n!) = \\sum_{k\\ge 1}\\lfloor n/p^k\\rfloor\\) · رفع الأس (LTE): \\(v_p(x^n-y^n)=v_p(x-y)+v_p(n)\\)'
        },
        {
          title: 'Inequalities, Combinatorics & Geometry',
          titleAr: 'المتباينات والتوافيق والهندسة الأولمبية',
          body: 'AM–GM–HM: \\(\\frac{\\sum x_i}{n} \\ge \\sqrt[n]{\\prod x_i} \\ge \\frac{n}{\\sum 1/x_i}\\)<br>Cauchy-Schwarz: \\((\\sum a_i^2)(\\sum b_i^2) \\ge (\\sum a_i b_i)^2\\) · Titu: \\(\\sum\\frac{a_i^2}{x_i} \\ge \\frac{(\\sum a_i)^2}{\\sum x_i}\\)<br>Stars &amp; Bars: \\(\\binom{n+k-1}{k-1}\\) · Catalan: \\(C_n = \\frac{1}{n+1}\\binom{2n}{n}\\) · Pick: \\([\\mathcal{P}] = I + \\frac{B}{2} - 1\\)<br>Geometry: \\([ABC]=rs=\\frac{abc}{4R}\\), Ceva, Menelaus, Ptolemy \\(AC\\cdot BD = AB\\cdot CD + BC\\cdot AD\\)',
          bodyAr: 'متباينة الوسط الحسابي والهندسي: \\(\\frac{\\sum x_i}{n} \\ge \\sqrt[n]{\\prod x_i} \\ge \\frac{n}{\\sum 1/x_i}\\)<br>كوشي-شوارتز: \\((\\sum a_i^2)(\\sum b_i^2) \\ge (\\sum a_i b_i)^2\\) · ليمّا تيتو: \\(\\sum\\frac{a_i^2}{x_i} \\ge \\frac{(\\sum a_i)^2}{\\sum x_i}\\)<br>النجوم والقضبان: \\(\\binom{n+k-1}{k-1}\\) · كاتالان: \\(C_n = \\frac{1}{n+1}\\binom{2n}{n}\\) · بيك: \\([\\mathcal{P}] = I + \\frac{B}{2} - 1\\)<br>الهندسة: \\([ABC]=rs=\\frac{abc}{4R}\\)، سيفا، مينيلوس، وبطليموس \\(AC\\cdot BD = AB\\cdot CD + BC\\cdot AD\\)'
        }
      ]
    },
    'univ': {
      labelEn: 'University Math (LinAlg · MVC · ODEs)',
      labelAr: 'الرياضيات الجامعية (الجبر الخطي · التفاضل المتعدد · التفاضلية)',
      title: 'University Mathematics Reference (Linear Algebra, MVC & ODEs)',
      titleAr: 'مرجع الرياضيات الجامعية (الجبر الخطي والتفاضل المتعدد والمعادلات التفاضلية)',
      desc: 'Fundamental theorems for Linear Algebra, Vector Calculus, and Ordinary Differential Equations.',
      descAr: 'النظريات الأساسية في الجبر الخطي وحساب التفاضل والتكامل المتجهي والمعادلات التفاضلية العادية.',
      cards: [
        {
          title: 'Linear Algebra & Vector Calculus',
          titleAr: 'الجبر الخطي والتفاضل المتجهي',
          body: 'Rank-Nullity: \\(\\operatorname{rank}(A) + \\operatorname{nullity}(A) = n\\) · SVD: \\(A = U\\Sigma V^T\\)<br>Directional derivative: \\(D_{\\vec{u}}f = \\nabla f\\cdot\\vec{u}\\) · Lagrange: \\(\\nabla f = \\lambda\\nabla g\\)<br>Green: \\(\\oint_C (P\\,dx+Q\\,dy) = \\iint_D (Q_x - P_y)\\,dA\\)<br>Stokes &amp; Divergence: \\(\\oint_C \\mathbf{F}\\cdot d\\mathbf{r} = \\iint_S (\\nabla\\times\\mathbf{F})\\cdot d\\mathbf{S}\\), \\(\\oiint_S \\mathbf{F}\\cdot d\\mathbf{S} = \\iiint_E (\\nabla\\cdot\\mathbf{F})\\,dV\\)',
          bodyAr: 'نظرية الرتبة والفراغ الصفري: \\(\\operatorname{rank}(A) + \\operatorname{nullity}(A) = n\\) · التفكيك: \\(A = U\\Sigma V^T\\)<br>المشتقة الاتجاهية: \\(D_{\\vec{u}}f = \\nabla f\\cdot\\vec{u}\\) · مضاعفات لاغرانج: \\(\\nabla f = \\lambda\\nabla g\\)<br>نظرية غرين: \\(\\oint_C (P\\,dx+Q\\,dy) = \\iint_D (Q_x - P_y)\\,dA\\)<br>ستوكس والتباعد: \\(\\oint_C \\mathbf{F}\\cdot d\\mathbf{r} = \\iint_S (\\nabla\\times\\mathbf{F})\\cdot d\\mathbf{S}\\)، \\(\\oiint_S \\mathbf{F}\\cdot d\\mathbf{S} = \\iiint_E (\\nabla\\cdot\\mathbf{F})\\,dV\\)'
        },
        {
          title: 'Differential Equations & Laplace',
          titleAr: 'المعادلات التفاضلية وتحويلات لابلاس',
          body: '1st-order integrating factor: \\(y\' + P(x)y = Q(x) \\implies \\mu(x) = e^{\\int P(x)\\,dx}\\)<br>2nd-order characteristic eq: \\(ay\'\' + by\' + cy = 0 \\implies ar^2 + br + c = 0\\)<br>Laplace: \\(\\mathcal{L}\\{y\'\\} = sY(s) - y(0)\\), \\(\\mathcal{L}\\{e^{at}\\} = \\frac{1}{s-a}\\), \\(\\mathcal{L}\\{\\sin(\\omega t)\\} = \\frac{\\omega}{s^2+\\omega^2}\\)',
          bodyAr: 'عامل التكامل للرتبة الأولى: \\(y\' + P(x)y = Q(x) \\implies \\mu(x) = e^{\\int P(x)\\,dx}\\)<br>المعادلة المميزة للرتبة الثانية: \\(ay\'\' + by\' + cy = 0 \\implies ar^2 + br + c = 0\\)<br>تحويلات لابلاس: \\(\\mathcal{L}\\{y\'\\} = sY(s) - y(0)\\)، \\(\\mathcal{L}\\{e^{at}\\} = \\frac{1}{s-a}\\)، \\(\\mathcal{L}\\{\\sin(\\omega t)\\} = \\frac{\\omega}{s^2+\\omega^2}\\)'
        }
      ]
    },
    'mathai': {
      labelEn: 'Math for AI & Data Science',
      labelAr: 'الرياضيات للذكاء الاصطناعي وعلوم البيانات',
      title: 'Mathematics for AI & Data Science Reference',
      titleAr: 'مرجع الرياضيات للذكاء الاصطناعي وعلوم البيانات',
      desc: 'Essential vector norms, matrix layers, gradient descent, loss functions, Bayes theorem, and PCA.',
      descAr: 'أهم قوانين المتجهات والمصفوفات والنزول الاشتقاقي ودوال الخسارة ومبرهنة بيز وتحليل المكونات الرئيسية.',
      cards: [
        {
          title: 'Vectors, Matrices & Cosine Similarity',
          titleAr: 'المتجهات والمصفوفات والتشابه الجيبي',
          body: 'Dot product: \\(\\vec{u}\\cdot\\vec{v} = \\sum u_i v_i\\) · \\(L_2\\) norm: \\(\\|\\vec{v}\\|_2 = \\sqrt{\\sum v_i^2}\\)<br>Cosine similarity: \\(S_C(\\vec{u},\\vec{v}) = \\frac{\\vec{u}\\cdot\\vec{v}}{\\|\\vec{u}\\|\\|\\vec{v}\\|}\\)<br>Linear layer: \\(\\vec{y} = W\\vec{x} + \\vec{b}\\) · Eigenvalues: \\(A\\vec{v} = \\lambda\\vec{v} \\iff \\det(A - \\lambda I) = 0\\)',
          bodyAr: 'الضرب النقطي: \\(\\vec{u}\\cdot\\vec{v} = \\sum u_i v_i\\) · المعيار الإقليدي: \\(\\|\\vec{v}\\|_2 = \\sqrt{\\sum v_i^2}\\)<br>التشابه الجيبي: \\(S_C(\\vec{u},\\vec{v}) = \\frac{\\vec{u}\\cdot\\vec{v}}{\\|\\vec{u}\\|\\|\\vec{v}\\|}\\)<br>الطبقة الخطية: \\(\\vec{y} = W\\vec{x} + \\vec{b}\\) · القيم الذاتية: \\(A\\vec{v} = \\lambda\\vec{v} \\iff \\det(A - \\lambda I) = 0\\)'
        },
        {
          title: 'Optimization, Losses, Bayes & PCA',
          titleAr: 'التحسين ودوال الخسارة وبيز وتحليل المكونات',
          body: 'Gradient descent: \\(\\theta \\leftarrow \\theta - \\eta\\nabla_\\theta L(\\theta)\\)<br>MSE: \\(L_{\\text{MSE}} = \\frac{1}{2n}\\sum (y_i - \\hat{y}_i)^2\\) · Sigmoid: \\(\\sigma(z) = \\frac{1}{1+e^{-z}}\\)<br>Softmax: \\(\\frac{e^{z_i}}{\\sum_j e^{z_j}}\\) · Bayes: \\(P(A|B) = \\frac{P(B|A)P(A)}{P(B)}\\)<br>PCA covariance: \\(\\Sigma = \\frac{1}{n-1}X^T X\\), projection \\(Z = X V_k\\).',
          bodyAr: 'النزول الاشتقاقي: \\(\\theta \\leftarrow \\theta - \\eta\\nabla_\\theta L(\\theta)\\)<br>متوسط مربع الخطأ: \\(L_{\\text{MSE}} = \\frac{1}{2n}\\sum (y_i - \\hat{y}_i)^2\\) · السيغمويد: \\(\\sigma(z) = \\frac{1}{1+e^{-z}}\\)<br>سوفت ماكس: \\(\\frac{e^{z_i}}{\\sum_j e^{z_j}}\\) · مبرهنة بيز: \\(P(A|B) = \\frac{P(B|A)P(A)}{P(B)}\\)<br>مصفوفة التغاير (PCA): \\(\\Sigma = \\frac{1}{n-1}X^T X\\)، والإسقاط \\(Z = X V_k\\).'
        }
      ]
    },
    'apush': {
      labelEn: 'AP U.S. History (APUSH)',
      labelAr: 'تاريخ الولايات المتحدة AP (APUSH)',
      title: 'AP® U.S. History (APUSH) — Periodization, HIPP & Rubric Reference',
      titleAr: 'مرجع تاريخ الولايات المتحدة AP — الفترات التسع وتحليل HIPP ومعايير التصحيح',
      desc: 'College Board 9-Period CED timeline (1491–Present), HIPP primary-source sourcing framework, landmark Amendments & Supreme Court rulings, and SAQ/DBQ/LEQ scoring guide (No Calculator).',
      descAr: 'الجدول الزمني للفترات التسع المعتمدة من College Board (1491–الحاضر)، وإطار تحليل المصادر الأولية HIPP، وأبرز التعديلات الدستورية وأحكام المحكمة العليا ومعايير SAQ/DBQ/LEQ.',
      cards: [
        {
          title: 'Periods 1–5 Chronology (1491–1877)',
          titleAr: 'الفترات 1–5 (1491–1877)',
          body: '<strong>P1 (1491–1607 · 4–6%):</strong> Indigenous adaptation, Columbian Exchange, encomienda, Valladolid.<br><strong>P2 (1607–1754 · 6–8%):</strong> Jamestown, colonial regionalism, Bacon’s Rebellion, chattel slavery, First Great Awakening.<br><strong>P3 (1754–1800 · 10–17%):</strong> Seven Years’ War, Independence, Articles vs. 1787 Constitution, First Party System.<br><strong>P4 (1800–1848 · 10–17%):</strong> Louisiana Purchase, Marshall Court, Market Revolution, Jacksonian Democracy, Abolition & Seneca Falls.<br><strong>P5 (1844–1877 · 10–17%):</strong> Manifest Destiny, Mexican Cession, 1850s sectional crisis, Civil War, 13th–15th Amendments, Reconstruction.',
          bodyAr: '<strong>الفترة 1 (1491–1607 · 4–6%):</strong> أمريكا الأصلية، التبادل الكولومبي، الإنكوميندا، مناظرة بلد الوليد.<br><strong>الفترة 2 (1607–1754 · 6–8%):</strong> جيمستاون، التمايز الإقليمي، تمرد بيكون، الرق الوراثي، الصحوة الكبرى الأولى.<br><strong>الفترة 3 (1754–1800 · 10–17%):</strong> حرب السنوات السبع، الاستقلال، دستور 1787، النظام الحزبي الأول.<br><strong>الفترة 4 (1800–1848 · 10–17%):</strong> صفقة لويزيانا، محكمة مارشال، ثورة السوق، ديمقراطية جاكسون، حركات الإصلاح.<br><strong>الفترة 5 (1844–1877 · 10–17%):</strong> القدر المتجلي، الحرب مع المكسيك، الأزمة الإقليمية، الحرب الأهلية، التعديلات 13–15 وإعادة الإعمار.'
        },
        {
          title: 'Periods 6–9 Chronology (1865–Present)',
          titleAr: 'الفترات 6–9 (1865–الحاضر)',
          body: '<strong>P6 (1865–1898 · 10–17%):</strong> Transcontinental rail, Carnegie/Rockefeller trusts, New Immigration, Dawes Act, Plessy (1896), Populism.<br><strong>P7 (1890–1945 · 10–17%):</strong> 1898 Imperialism, Progressive Amendments (16th–19th), WWI, 1920s, Great Depression & New Deal, WWII.<br><strong>P8 (1945–1980 · 10–17%):</strong> Cold War Containment, Brown (1954), Civil Rights (1964) & Voting Rights (1965), Great Society, Vietnam, Watergate.<br><strong>P9 (1980–Present · 4–6%):</strong> Reaganomics, end of Cold War (1989–1991), NAFTA/globalization, 9/11 & War on Terror, digital economy.',
          bodyAr: '<strong>الفترة 6 (1865–1898 · 10–17%):</strong> السكك العابرة للقارة، احتكارات كارنيغي وروكفلر، الهجرة الجديدة، بليسي (1896)، الشعبوية.<br><strong>الفترة 7 (1890–1945 · 10–17%):</strong> التوسع 1898، التعديلات التقدمية (16–19)، الحرب الأولى، الكساد والصفقة الجديدة، الحرب الثانية.<br><strong>الفترة 8 (1945–1980 · 10–17%):</strong> احتواء الحرب الباردة، براون (1954)، قانونا الحقوق المدنية والتصويت، فيتنام، ووترغيت.<br><strong>الفترة 9 (1980–الحاضر · 4–6%):</strong> ريغانوميكس، نهاية الحرب الباردة، العولمة ونافتا، 11 سبتمبر، الاقتصاد الرقمي.'
        },
        {
          title: 'HIPP Sourcing & Landmark Cases / Amendments',
          titleAr: 'تحليل المصادر HIPP وأبرز الأحكام والتعديلات',
          body: '<strong>HIPP Sourcing:</strong> <em>H</em>istorical Situation · <em>I</em>ntended Audience · <em>P</em>urpose · <em>P</em>oint of View — always explain <em>how</em> sourcing shapes the document’s claim.<br><strong>Supreme Court Anchors:</strong> <em>Marbury</em> (1803, judicial review) · <em>McCulloch</em> (1819, supremacy) · <em>Dred Scott</em> (1857) · <em>Plessy</em> (1896) · <em>Schenck</em> (1919) · <em>Korematsu</em> (1944) · <em>Brown</em> (1954) · <em>Miranda</em> (1966).<br><strong>Key Amendments:</strong> 1st–10th (Bill of Rights) · 13th/14th/15th (Reconstruction) · 16th–19th (Progressive Era) · 24th/26th (Voting expansion).',
          bodyAr: '<strong>تحليل HIPP:</strong> السياق التاريخي (H) · الجمهور المستهدف (I) · الغرض (P) · وجهة النظر (P) مع ربطها المباشر بأطروحتك.<br><strong>أحكام المحكمة العليا:</strong> ماربوري (1803) · ماكولوك (1819) · دريد سكوت (1857) · بليسي (1896) · براون (1954) · ميراندا (1966).<br><strong>تعديلات دستورية محورية:</strong> وثيقة الحقوق (1–10) · إعادة الإعمار (13 و 14 و 15) · العصر التقدمي (16–19) · توسيع الاقتراع (24 و 26).'
        },
        {
          title: 'College Board Exam Format & Scoring Rubrics',
          titleAr: 'بنية الاختبار ومعايير التصحيح الرسمية',
          body: '<strong>Total Time:</strong> 3 hr 15 min (Strictly No Calculator).<br><strong>Sec I-A MCQ (40%):</strong> 55 stimulus-based Qs · 55 min.<br><strong>Sec I-B SAQ (20%):</strong> 3 SAQs · 40 min · 3 pts each using <strong>ACE</strong> (Answer, Cite specific evidence, Explain).<br><strong>Sec II-A DBQ (25%):</strong> 60 min · <strong>7 pts</strong> (Thesis 1, Context 1, Doc Evidence 2, Outside Evidence 1, HIPP Sourcing 1, Complexity 1).<br><strong>Sec II-B LEQ (15%):</strong> 40 min · <strong>6 pts</strong> (Thesis 1, Context 1, Specific Evidence 2, Reasoning & Complexity 2).',
          bodyAr: '<strong>المدة الكلية:</strong> 3 ساعات و 15 دقيقة (بدون آلة حاسبة نهائياً).<br><strong>القسم I-A (40%):</strong> 55 سؤال اختيار متعدد مبني على مصادر · 55 دقيقة.<br><strong>القسم I-B (20%):</strong> 3 أسئلة إجابة قصيرة SAQ · 40 دقيقة بمنهجية <strong>ACE</strong>.<br><strong>المقال الوثائقي DBQ (25%):</strong> 60 دقيقة · <strong>7 نقاط</strong> (أطروحة، سياق، أدلة الوثائق، دليل خارجي، HIPP، تعقيد).<br><strong>المقال الطويل LEQ (15%):</strong> 40 دقيقة · <strong>6 نقاط</strong> (أطروحة، سياق، أدلة محددة، استدلال وتعقيد).'
        }
      ]
    },
    'aqa': {
      labelEn: 'AQA & OxfordAQA Math (O · AS · A2)',
      labelAr: 'رياضيات AQA وأوكسفورد AQA (O · AS · A2)',
      title: 'GCE AQA & OxfordAQA Mathematics Formula Sheet (8300 · 9260 · 9233 · 7356/7357 · 9660/9760)',
      titleAr: 'ورقة القوانين الرسمية لرياضيات AQA وأوكسفورد AQA (8300 · 9260 · 9233 · 7356/7357 · 9660/9760)',
      desc: 'Unified reference sheet for UK AQA GCSE (8300), AS (7356), A-level (7357), and OxfordAQA International (9260, revised 9233, 9660, revised 9760).',
      descAr: 'مرجع موحد لاختبارات AQA البريطانية GCSE وAS وA-level وأوكسفورد AQA الدولية (9260 و9233 و9660 و9760).',
      cards: [
        {
          title: 'GCSE 8300 & IGCSE 9260/9233 (Higher & Extension)',
          titleAr: 'المستوى العادي GCSE 8300 و IGCSE 9260/9233',
          body: 'Quadratic Formula: \\(x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}\\)<br>Sine &amp; Cosine Rules: \\(\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C}\\), \\(a^2 = b^2 + c^2 - 2bc\\cos A\\)<br>Triangle Area: \\(\\frac{1}{2}ab\\sin C\\) · Cone Volume: \\(\\frac{1}{3}\\pi r^2 h\\) · Sphere: \\(\\frac{4}{3}\\pi r^3\\)<br>2×2 Matrix Inverse: \\(M^{-1} = \\frac{1}{ad-bc}\\begin{pmatrix}d & -b\\\\-c & a\\end{pmatrix}\\)',
          bodyAr: 'القانون العام: \\(x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}\\)<br>قانونا الجيب وجيب التمام: \\(\\frac{a}{\\sin A} = \\frac{b}{\\sin B}\\)، \\(a^2 = b^2 + c^2 - 2bc\\cos A\\)<br>مساحة المثلث: \\(\\frac{1}{2}ab\\sin C\\) · حجم المخروط: \\(\\frac{1}{3}\\pi r^2 h\\) · الكرة: \\(\\frac{4}{3}\\pi r^3\\)<br>معكوس المصفوفة \\(2\\times 2\\): \\(M^{-1} = \\frac{1}{ad-bc}\\begin{pmatrix}d & -b\\\\-c & a\\end{pmatrix}\\)'
        },
        {
          title: 'AS & A2 Pure (7356/7357 · 9660/9760)',
          titleAr: 'الرياضيات البحتة AS و A2',
          body: 'Binomial: \\((1+x)^n = 1 + nx + \\frac{n(n-1)}{2!}x^2 + \\cdots\\) (valid \\(|x|<1\\))<br>Small Angles (rad): \\(\\sin\\theta\\approx\\theta\\), \\(\\cos\\theta\\approx 1-\\frac{\\theta^2}{2}\\), \\(\\tan\\theta\\approx\\theta\\)<br>Trapezium Rule: \\(\\int_a^b y\\,dx \\approx \\frac{h}{2}[y_0 + y_n + 2(y_1+\\cdots+y_{n-1})]\\)<br>By Parts: \\(\\int u\\frac{dv}{dx}\\,dx = uv - \\int v\\frac{du}{dx}\\,dx\\)',
          bodyAr: 'ذات الحدين: \\((1+x)^n = 1 + nx + \\frac{n(n-1)}{2!}x^2 + \\cdots\\) (\\(|x|<1\\))<br>الزوايا الصغيرة بالراديان: \\(\\sin\\theta\\approx\\theta\\)، \\(\\cos\\theta\\approx 1-\\frac{\\theta^2}{2}\\)<br>قاعدة شبه المنحرف: \\(\\frac{h}{2}[y_0 + y_n + 2(y_1+\\cdots+y_{n-1})]\\)<br>التكامل بالتجزئة: \\(\\int u\\,dv = uv - \\int v\\,du\\)'
        },
        {
          title: 'Mechanics & Kinematics (M1/M2 · Papers 1/2)',
          titleAr: 'الميكانيكا والحركة (M1/M2)',
          body: 'SUVAT: \\(v = u + at\\), \\(s = ut + \\frac{1}{2}at^2\\), \\(v^2 = u^2 + 2as\\)<br>Newton &amp; Friction: \\(F_{\\text{net}} = ma\\), \\(F_{\\max} = \\mu R\\)<br>Projectiles: \\(R = \\frac{u^2\\sin 2\\alpha}{g}\\), \\(H = \\frac{u^2\\sin^2\\alpha}{2g}\\) (\\(g = 9.8\\,\\text{m s}^{-2}\\))',
          bodyAr: 'معادلات الحركة: \\(v = u + at\\)، \\(s = ut + \\frac{1}{2}at^2\\)، \\(v^2 = u^2 + 2as\\)<br>نيوتن والاحتكاك: \\(F_{\\text{net}} = ma\\)، \\(F_{\\max} = \\mu R\\)<br>المقذوفات: المدى \\(\\frac{u^2\\sin 2\\alpha}{g}\\) وأقصى ارتفاع \\(\\frac{u^2\\sin^2\\alpha}{2g}\\)'
        },
        {
          title: 'Statistics & Inference (S1/S2 · Paper 3)',
          titleAr: 'الإحصاء والاستدلال (S1/S2)',
          body: 'Binomial: \\(X\\sim B(n,p)\\), \\(\\mu=np\\), \\(\\sigma^2=np(1-p)\\)<br>Normal Standardisation: \\(Z = \\frac{X-\\mu}{\\sigma}\\) · Sample Mean: \\(\\bar{X}\\sim N(\\mu, \\sigma^2/n)\\)<br>Conditional Prob: \\(P(A|B)=\\frac{P(A\\cap B)}{P(B)}\\)',
          bodyAr: 'ذو الحدين: \\(X\\sim B(n,p)\\)، المتوسط \\(np\\)، التباين \\(np(1-p)\\)<br>التوزيع الطبيعي المعياري: \\(Z = \\frac{X-\\mu}{\\sigma}\\) · متوسط العينة: \\(\\bar{X}\\sim N(\\mu,\\sigma^2/n)\\)<br>الاحتمال الشرطي: \\(P(A|B)=\\frac{P(A\\cap B)}{P(B)}\\)'
        }
      ]
    }
  };

  var TRACK_TO_FORMULA_TAB = {
    sat: 'sat', satrw: 'rw', act: 'sat', acter: 'rw', act2: 'sat', act2l2: 'sat', gmat: 'gmat', gmatdi: 'gmat', gmatvr: 'gmat',
    est: 'sat', estlw: 'rw', est2: 'sat', est2l2: 'sat', step: 'step',
    est2phys: 'science', est2chem: 'periodic', est2bio: 'science',
    act2phys: 'science', act2chem: 'periodic', act2bio: 'science',
    algebra: 'sat', geo: 'sat', alg2: 'sat', precalc: 'sat',
    igcse: 'cambridge', edexcel: 'cambridge',
    igcsebio: 'bio_cambridge', asbio: 'bio_cambridge', a2bio: 'bio_cambridge',
    'edexcel-4ma1-f': 'cambridge', 'edexcel-4ma1-h': 'cambridge', 'edexcel-4xma1': 'cambridge', 'edexcel-4mb1': 'cambridge',
    addmath: 'addmath', 'edexcel-4pm1': 'addmath',
    aqao: 'aqa', aqaas: 'aqa', aqaa2: 'aqa',
    aslevel: 'alevel', a2level: 'alevel',
    'alevel-p1': 'alevel', 'alevel-p2': 'alevel', 'alevel-p3': 'alevel',
    'alevel-m': 'alevel', 'alevel-s1': 'alevel', 'alevel-s2': 'alevel',
    ibsl: 'alevel', ibhl: 'alevel',
    'ib-myp': 'alevel', 'ib-aa-sl': 'alevel', 'ib-ai-sl': 'alevel',
    'ib-aa-hl': 'alevel', 'ib-ai-hl': 'alevel', 'ib-hl-p3': 'alevel',
    qudrat: 'qudrat', qudratv: 'qudrat', tahsili: 'qudrat', tahphys: 'qudrat', tahchem: 'qudrat', tahbio: 'qudrat', pgat: 'qudrat', pgatv: 'qudrat', gaten: 'qudrat',
    apab: 'ap', apbc: 'ap', appc: 'ap', apstats: 'ap', calculus: 'ap',
    apchem: 'periodic', apbio: 'science', apphys1: 'science', apphys2: 'science', apphyscm: 'science', apphyscem: 'science', apush: 'apush',
    mathai: 'mathai',
    olympiad: 'olympiad',
    linalg: 'univ', mvc: 'univ', odes: 'univ'
  };

  var PT_ELEMENTS = [
    [1,'H','Hydrogen','1.008',1,1,'nm'],[2,'He','Helium','4.003',18,1,'ng'],
    [3,'Li','Lithium','6.94',1,2,'am'],[4,'Be','Beryllium','9.012',2,2,'ae'],[5,'B','Boron','10.81',13,2,'mt'],[6,'C','Carbon','12.011',14,2,'nm'],[7,'N','Nitrogen','14.007',15,2,'nm'],[8,'O','Oxygen','15.999',16,2,'nm'],[9,'F','Fluorine','18.998',17,2,'hl'],[10,'Ne','Neon','20.180',18,2,'ng'],
    [11,'Na','Sodium','22.990',1,3,'am'],[12,'Mg','Magnesium','24.305',2,3,'ae'],[13,'Al','Aluminum','26.982',13,3,'pm'],[14,'Si','Silicon','28.085',14,3,'mt'],[15,'P','Phosphorus','30.974',15,3,'nm'],[16,'S','Sulfur','32.06',16,3,'nm'],[17,'Cl','Chlorine','35.45',17,3,'hl'],[18,'Ar','Argon','39.948',18,3,'ng'],
    [19,'K','Potassium','39.098',1,4,'am'],[20,'Ca','Calcium','40.078',2,4,'ae'],[21,'Sc','Scandium','44.956',3,4,'tm'],[22,'Ti','Titanium','47.867',4,4,'tm'],[23,'V','Vanadium','50.942',5,4,'tm'],[24,'Cr','Chromium','51.996',6,4,'tm'],[25,'Mn','Manganese','54.938',7,4,'tm'],[26,'Fe','Iron','55.845',8,4,'tm'],[27,'Co','Cobalt','58.933',9,4,'tm'],[28,'Ni','Nickel','58.693',10,4,'tm'],[29,'Cu','Copper','63.546',11,4,'tm'],[30,'Zn','Zinc','65.38',12,4,'tm'],[31,'Ga','Gallium','69.723',13,4,'pm'],[32,'Ge','Germanium','72.630',14,4,'mt'],[33,'As','Arsenic','74.922',15,4,'mt'],[34,'Se','Selenium','78.971',16,4,'nm'],[35,'Br','Bromine','79.904',17,4,'hl'],[36,'Kr','Krypton','83.798',18,4,'ng'],
    [37,'Rb','Rubidium','85.468',1,5,'am'],[38,'Sr','Strontium','87.62',2,5,'ae'],[39,'Y','Yttrium','88.906',3,5,'tm'],[40,'Zr','Zirconium','91.224',4,5,'tm'],[41,'Nb','Niobium','92.906',5,5,'tm'],[42,'Mo','Molybdenum','95.95',6,5,'tm'],[43,'Tc','Technetium','(98)',7,5,'tm'],[44,'Ru','Ruthenium','101.07',8,5,'tm'],[45,'Rh','Rhodium','102.91',9,5,'tm'],[46,'Pd','Palladium','106.42',10,5,'tm'],[47,'Ag','Silver','107.87',11,5,'tm'],[48,'Cd','Cadmium','112.41',12,5,'tm'],[49,'In','Indium','114.82',13,5,'pm'],[50,'Sn','Tin','118.71',14,5,'pm'],[51,'Sb','Antimony','121.76',15,5,'mt'],[52,'Te','Tellurium','127.60',16,5,'mt'],[53,'I','Iodine','126.90',17,5,'hl'],[54,'Xe','Xenon','131.29',18,5,'ng'],
    [55,'Cs','Cesium','132.91',1,6,'am'],[56,'Ba','Barium','137.33',2,6,'ae'],[71,'Lu','Lutetium','174.97',3,6,'la'],[72,'Hf','Hafnium','178.49',4,6,'tm'],[73,'Ta','Tantalum','180.95',5,6,'tm'],[74,'W','Tungsten','183.84',6,6,'tm'],[75,'Re','Rhenium','186.21',7,6,'tm'],[76,'Os','Osmium','190.23',8,6,'tm'],[77,'Ir','Iridium','192.22',9,6,'tm'],[78,'Pt','Platinum','195.08',10,6,'tm'],[79,'Au','Gold','196.97',11,6,'tm'],[80,'Hg','Mercury','200.59',12,6,'tm'],[81,'Tl','Thallium','204.38',13,6,'pm'],[82,'Pb','Lead','207.2',14,6,'pm'],[83,'Bi','Bismuth','208.98',15,6,'pm'],[84,'Po','Polonium','(209)',16,6,'mt'],[85,'At','Astatine','(210)',17,6,'hl'],[86,'Rn','Radon','(222)',18,6,'ng'],
    [87,'Fr','Francium','(223)',1,7,'am'],[88,'Ra','Radium','(226)',2,7,'ae'],[103,'Lr','Lawrencium','(266)',3,7,'ac'],[104,'Rf','Rutherfordium','(267)',4,7,'tm'],[105,'Db','Dubnium','(268)',5,7,'tm'],[106,'Sg','Seaborgium','(269)',6,7,'tm'],[107,'Bh','Bohrium','(270)',7,7,'tm'],[108,'Hs','Hassium','(277)',8,7,'tm'],[109,'Mt','Meitnerium','(278)',9,7,'tm'],[110,'Ds','Darmstadtium','(281)',10,7,'tm'],[111,'Rg','Roentgenium','(282)',11,7,'tm'],[112,'Cn','Copernicium','(285)',12,7,'tm'],[113,'Nh','Nihonium','(286)',13,7,'pm'],[114,'Fl','Flerovium','(289)',14,7,'pm'],[115,'Mc','Moscovium','(290)',15,7,'pm'],[116,'Lv','Livermorium','(293)',16,7,'pm'],[117,'Ts','Tennessine','(294)',17,7,'hl'],[118,'Og','Oganesson','(294)',18,7,'ng'],
    [57,'La','Lanthanum','138.91',4,8,'la'],[58,'Ce','Cerium','140.12',5,8,'la'],[59,'Pr','Praseodymium','140.91',6,8,'la'],[60,'Nd','Neodymium','144.24',7,8,'la'],[61,'Pm','Promethium','(145)',8,8,'la'],[62,'Sm','Samarium','150.36',9,8,'la'],[63,'Eu','Europium','151.96',10,8,'la'],[64,'Gd','Gadolinium','157.25',11,8,'la'],[65,'Tb','Terbium','158.93',12,8,'la'],[66,'Dy','Dysprosium','162.50',13,8,'la'],[67,'Ho','Holmium','164.93',14,8,'la'],[68,'Er','Erbium','167.26',15,8,'la'],[69,'Tm','Thulium','168.93',16,8,'la'],[70,'Yb','Ytterbium','173.05',17,8,'la'],
    [89,'Ac','Actinium','(227)',4,9,'ac'],[90,'Th','Thorium','232.04',5,9,'ac'],[91,'Pa','Protactinium','231.04',6,9,'ac'],[92,'U','Uranium','238.03',7,9,'ac'],[93,'Np','Neptunium','(237)',8,9,'ac'],[94,'Pu','Plutonium','(244)',9,9,'ac'],[95,'Am','Americium','(243)',10,9,'ac'],[96,'Cm','Curium','(247)',11,9,'ac'],[97,'Bk','Berkelium','(247)',12,9,'ac'],[98,'Cf','Californium','(251)',13,9,'ac'],[99,'Es','Einsteinium','(252)',14,9,'ac'],[100,'Fm','Fermium','(257)',15,9,'ac'],[101,'Md','Mendelevium','(258)',16,9,'ac'],[102,'No','Nobelium','(259)',17,9,'ac']
  ];
  var PT_CAT_COLORS = {
    am: ['#fef3c7','#92400e'], ae: ['#ffedd5','#9a3412'], tm: ['#e0f2fe','#075985'],
    pm: ['#e2e8f0','#334155'], mt: ['#dcfce7','#166534'], nm: ['#dbeafe','#1e40af'],
    hl: ['#fce7f3','#9d174d'], ng: ['#ede9fe','#5b21b6'], la: ['#ccfbf1','#115e59'], ac: ['#fee2e2','#991b1b']
  };

  function _isArLocale(){
    return (window.i18n && typeof window.i18n.getLocale === 'function' && window.i18n.getLocale() === 'ar') ||
      (document.documentElement && (document.documentElement.dir === 'rtl' || document.documentElement.lang === 'ar'));
  }

  function _buildPeriodicGridHtml(isAr) {
    var html = '<style>.cs-pt-scroll{overflow-x:auto;direction:ltr}.cs-pt-grid{display:grid;grid-template-columns:repeat(18,minmax(36px,1fr));gap:2px;min-width:680px;font-family:system-ui,sans-serif}.cs-pt-cell{border:1px solid rgba(15,23,42,.14);border-radius:4px;padding:2px;text-align:center;line-height:1.08;font-size:9px}.cs-pt-cell b{display:block;font-size:11px;font-weight:800}.cs-pt-z{display:block;font-size:7.5px;opacity:.78;text-align:left}.cs-pt-m{display:block;font-size:7px;opacity:.8}.cs-pt-gap{grid-column:1 / -1;height:6px}.cs-pt-legend{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;font-size:10px}.cs-pt-leg{padding:2px 6px;border-radius:4px;border:1px solid rgba(15,23,42,.12);font-weight:600}</style>';
    html += '<div class="cs-pt-scroll"><div class="cs-pt-grid">';
    var map = {};
    for (var i = 0; i < PT_ELEMENTS.length; i++) {
      var e = PT_ELEMENTS[i];
      map[e[5] + ':' + e[4]] = e;
    }
    for (var row = 1; row <= 9; row++) {
      if (row === 8) html += '<div class="cs-pt-gap"></div>';
      for (var col = 1; col <= 18; col++) {
        var el = map[row + ':' + col];
        if (!el) { html += '<div></div>'; continue; }
        var pal = PT_CAT_COLORS[el[6]] || ['#f8fafc', '#0f172a'];
        html += '<div class="cs-pt-cell" title="' + el[2] + ' (Z=' + el[0] + ', ' + el[3] + ')" style="background:' + pal[0] + ';color:' + pal[1] + '"><span class="cs-pt-z">' + el[0] + '</span><b>' + el[1] + '</b><span class="cs-pt-m">' + el[3] + '</span></div>';
      }
    }
    html += '</div></div>';
    var leg = isAr
      ? [['#fef3c7','#92400e','فلزات قلوية (1)'],['#ffedd5','#9a3412','قلوية أرضية (2)'],['#e0f2fe','#075985','فلزات انتقالية'],['#dcfce7','#166534','أشباه فلزات'],['#dbeafe','#1e40af','لافلزات'],['#fce7f3','#9d174d','هالوجينات (17)'],['#ede9fe','#5b21b6','غازات نبيلة (18)'],['#ccfbf1','#115e59','لانثانيدات (57–71)'],['#fee2e2','#991b1b','أكتينيدات (89–103)']]
      : [['#fef3c7','#92400e','Alkali Metals (Grp 1)'],['#ffedd5','#9a3412','Alkaline Earth (Grp 2)'],['#e0f2fe','#075985','Transition Metals'],['#dcfce7','#166534','Metalloids'],['#dbeafe','#1e40af','Nonmetals'],['#fce7f3','#9d174d','Halogens (Grp 17)'],['#ede9fe','#5b21b6','Noble Gases (Grp 18)'],['#ccfbf1','#115e59','Lanthanides (57–71)'],['#fee2e2','#991b1b','Actinides (89–103)']];
    html += '<div class="cs-pt-legend" dir="' + (isAr ? 'rtl' : 'ltr') + '">' + leg.map(function(l){
      return '<span class="cs-pt-leg" style="background:' + l[0] + ';color:' + l[1] + '">' + l[2] + '</span>';
    }).join('') + '</div>';
    return html;
  }

  function _renderPeriodicTable(mountEl, isAr) {
    if (!mountEl) return;
    mountEl.innerHTML = _buildPeriodicGridHtml(isAr);
  }

  function _typesetFormulaMath(body){
    if(!body) return;
    if(window.CSRenderMathIn){
      window.CSRenderMathIn(body);
    } else if(window.renderMathInElement){
      try {
        window.renderMathInElement(body, {
          delimiters: [
            {left: '$$', right: '$$', display: true},
            {left: '\\[', right: '\\]', display: true},
            {left: '\\(', right: '\\)', display: false}
          ],
          ignoredClasses: ['katex', 'katex-display', 'katex-html', 'katex-mathml', 'sr-only'],
          output: 'html',
          throwOnError: false
        });
      } catch(e){}
    }
  }

  function _syncTrackDropdown(activeKey){
    var isAr = _isArLocale();
    var sel = document.getElementById('formulaTrackSelect');
    var titleSpan = document.getElementById('formulaModalTitle');
    if(titleSpan) titleSpan.textContent = isAr ? 'أوراق القوانين والمراجع' : 'Reference & Formula Sheets';
    var prevBtn = document.getElementById('formulaPrevTrack');
    var nextBtn = document.getElementById('formulaNextTrack');
    if(prevBtn) prevBtn.setAttribute('aria-label', isAr ? 'المسار السابق' : 'Previous track');
    if(nextBtn) nextBtn.setAttribute('aria-label', isAr ? 'المسار التالي' : 'Next track');
    if(!sel) return;
    var opts = FORMULA_ORDER.filter(function(k){ return Boolean(FORMULA_DATA[k]); }).map(function(k){
      var d = FORMULA_DATA[k];
      var lbl = isAr ? (d.labelAr || d.titleAr || d.title) : (d.labelEn || d.title);
      return '<option value="' + k + '"' + (k === activeKey ? ' selected' : '') + '>' + lbl + '</option>';
    }).join('');
    sel.innerHTML = opts;
    sel.value = activeKey;
    sel.setAttribute('dir', isAr ? 'rtl' : 'ltr');
  }

  var _lastFormulaFocus = null;
  var _formulaEscHandler = null;
  var _mockModalWasShown = false;

  var CSFormula = {
    activeTab: 'sat',
    getTabForTrack: function(trackId){
      return (trackId && TRACK_TO_FORMULA_TAB[trackId]) || 'sat';
    },
    renderIntoSidebar: function(trackId, bodyEl, titleEl){
      if(!bodyEl) return;
      var tabKey = CSFormula.getTabForTrack(trackId || (document.body && document.body.getAttribute('data-track')) || window.CLIPSAT_TRACK);
      var cur = FORMULA_DATA[tabKey] || FORMULA_DATA.sat;
      if(!cur) return;
      var isAr = _isArLocale();
      if(titleEl){
        var fullTitle = isAr ? (cur.titleAr || cur.title) : cur.title;
        titleEl.textContent = fullTitle.length > 34 ? (fullTitle.slice(0, 33) + '…') : fullTitle;
      }
      var h = '';
      (cur.cards || []).forEach(function(c){
        var cardTitle = isAr ? (c.titleAr || c.title) : c.title;
        var cardBody = isAr ? (c.bodyAr || c.body) : c.body;
        h += '<div class="fcard">'
          + '<div class="ft">' + cardTitle + '</div>'
          + '<div class="fsb-card-body">' + cardBody + '</div>'
          + '</div>';
      });
      h += '<button type="button" class="fsb-sheet-btn" onclick="window.openFormulaModal&&window.openFormulaModal(\'' + tabKey + '\')">'
        + (isAr ? 'فتح ورقة القوانين الكاملة ↗' : 'Open Full Formula Sheet ↗')
        + '</button>';
      bodyEl.innerHTML = h;
      _typesetFormulaMath(bodyEl);
    },
    open: function(tab){
      if(window.__csEnsureShellModals) window.__csEnsureShellModals();
      var overlay = document.getElementById('formulaOverlay');
      if(!overlay) return;
      _lastFormulaFocus = document.activeElement;
      var mockEl = document.getElementById('mock-exam-overlay');
      if(mockEl && mockEl.classList.contains('show')){
        _mockModalWasShown = true;
        mockEl.setAttribute('aria-modal', 'false');
        mockEl.setAttribute('aria-hidden', 'true');
      } else {
        _mockModalWasShown = false;
      }
      overlay.inert = false;
      overlay.removeAttribute('inert');
      overlay.classList.add('open');
      overlay.setAttribute('aria-hidden', 'false');
      overlay.setAttribute('aria-modal', 'true');
      if(!tab){
        var bodyTrack = (document.body && document.body.getAttribute('data-track')) || window.CLIPSAT_TRACK;
        if(bodyTrack && TRACK_TO_FORMULA_TAB[bodyTrack]) tab = TRACK_TO_FORMULA_TAB[bodyTrack];
      }
      CSFormula.setTab(tab || CSFormula.activeTab || 'sat');
      if(!_formulaEscHandler){
        _formulaEscHandler = function(e){
          if(e.key === 'Escape'){
            var ov = document.getElementById('formulaOverlay');
            if(ov && ov.classList.contains('open')){
              e.preventDefault();
              e.stopPropagation();
              CSFormula.close();
            }
          }
        };
        document.addEventListener('keydown', _formulaEscHandler, true);
      }
      setTimeout(function(){
        var focusTarget = document.getElementById('formulaTrackSelect') || overlay.querySelector('.formula-close');
        if(focusTarget && typeof focusTarget.focus === 'function'){
          try {
            if(window.CSTvNav && typeof window.CSTvNav.focusElement === 'function' && document.documentElement.classList.contains('device-tv')){
              window.CSTvNav.focusElement(focusTarget);
            } else {
              focusTarget.focus({ preventScroll: true });
            }
          } catch(_) { focusTarget.focus(); }
        }
      }, 25);
      if(typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    },
    close: function(){
      var overlay = document.getElementById('formulaOverlay');
      if(!overlay) return;
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.inert = true;
      overlay.setAttribute('inert', '');
      if(typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
      if(_formulaEscHandler){
        document.removeEventListener('keydown', _formulaEscHandler, true);
        _formulaEscHandler = null;
      }
      var mockEl = document.getElementById('mock-exam-overlay');
      if(mockEl && (mockEl.classList.contains('show') || _mockModalWasShown)){
        if(mockEl.classList.contains('show')){
          mockEl.setAttribute('aria-modal', 'true');
          mockEl.setAttribute('aria-hidden', 'false');
        }
        _mockModalWasShown = false;
      }
      if(_lastFormulaFocus && typeof _lastFormulaFocus.focus === 'function' && document.body.contains(_lastFormulaFocus)){
        try { _lastFormulaFocus.focus({ preventScroll: true }); } catch(_) {}
      }
      _lastFormulaFocus = null;
    },
    stepTab: function(delta){
      var keys = FORMULA_ORDER.filter(function(k){ return Boolean(FORMULA_DATA[k]); });
      var idx = keys.indexOf(CSFormula.activeTab);
      if(idx < 0) idx = 0;
      var nextIdx = (idx + delta + keys.length) % keys.length;
      CSFormula.setTab(keys[nextIdx]);
    },
    setTab: function(tabKey){
      if(!FORMULA_DATA[tabKey]) tabKey = 'sat';
      CSFormula.activeTab = tabKey;
      _syncTrackDropdown(tabKey);
      CSFormula.render();
    },
    render: function(){
      var body = document.getElementById('formulaBody');
      if(!body) return;
      var cur = FORMULA_DATA[CSFormula.activeTab];
      if(!cur) return;

      var isAr = _isArLocale();
      var sheetTitle = isAr ? (cur.titleAr || cur.title) : cur.title;
      var sheetDesc = isAr ? (cur.descAr || cur.desc || '') : (cur.desc || '');
      body.setAttribute('dir', isAr ? 'rtl' : 'ltr');
      body.scrollTop = 0;

      var h = '<div class="formula-sheet-header">'
        + '<h4 class="formula-sheet-title">' + sheetTitle + '</h4>'
        + (sheetDesc ? '<p class="formula-sheet-desc">' + sheetDesc + '</p>' : '')
        + '</div>'
        + '<div class="formula-cards-grid">';

      (cur.cards || []).forEach(function(c){
        var cardTitle = isAr ? (c.titleAr || c.title) : c.title;
        var cardBody = isAr ? (c.bodyAr || c.body) : c.body;
        h += '<div class="formula-card"' + (c.fullWidth ? ' style="grid-column:1 / -1"' : '') + '>'
          + '<div class="formula-card-head"><h5>' + cardTitle + '</h5></div>'
          + '<div class="formula-card-content">' + cardBody + '</div>'
          + '</div>';
      });
      h += '</div>';

      body.innerHTML = h;
      var ptMount = body.querySelector('#csPeriodicGridMount');
      if(ptMount) _renderPeriodicTable(ptMount, isAr);
      _typesetFormulaMath(body);
    },
    printActiveTab: function(opts){
      if(document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('device-tv')) return;
      opts = opts || {};
      var cur = FORMULA_DATA[CSFormula.activeTab] || FORMULA_DATA.sat;
      if(!cur) return;
      if(!opts.directPopup && !window.STANDALONE_ANDROID && typeof window._ensureTeacherMode === 'function'){
        window._ensureTeacherMode().then(function(){
          if(window.CSPrintStudio && typeof window.CSPrintStudio.openFormulaPacket === 'function'){
            window.CSPrintStudio.openFormulaPacket(CSFormula.activeTab, FORMULA_DATA);
          } else {
            CSFormula.printActiveTab({ directPopup: true });
          }
        }).catch(function(){ CSFormula.printActiveTab({ directPopup: true }); });
        return;
      }
      var isAr = _isArLocale();
      var title = isAr ? (cur.titleAr || cur.title) : cur.title;
      var desc = isAr ? (cur.descAr || cur.desc || '') : (cur.desc || '');
      var cardsHtml = (cur.cards || []).map(function(c){
        var rawBody = isAr ? (c.bodyAr || c.body) : c.body;
        var bodyHtml = String(rawBody || '').indexOf('csPeriodicGridMount') >= 0 ? _buildPeriodicGridHtml(isAr) : rawBody;
        var cardTitle = isAr ? (c.titleAr || c.title) : c.title;
        return '<div class="fpc-card"' + (c.fullWidth ? ' style="grid-column:1 / -1"' : '') + '><div class="fpc-head"><h3>' + cardTitle + '</h3></div><div class="fpc-body">' + bodyHtml + '</div></div>';
      }).join('');
      var origin = (window.location && window.location.origin) || '';
      var html = '<!DOCTYPE html><html lang="' + (isAr ? 'ar' : 'en') + '" dir="' + (isAr ? 'rtl' : 'ltr') + '"><head><meta charset="utf-8">'
        + '<title>ClipSAT — ' + title + '</title>'
        + '<link rel="stylesheet" href="' + origin + '/vendor/katex/katex.min.css">'
        + '<script defer src="' + origin + '/vendor/katex/katex.min.js"><\/script>'
        + '<script defer src="' + origin + '/vendor/katex/contrib/auto-render.min.js"><\/script>'
        + '<style>@page{margin:14mm}body{font-family:system-ui,-apple-system,sans-serif;color:#0f172a;background:#fff;margin:0;padding:12px}.sr-only,.katex-mathml{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}h1{font-size:15pt;margin:0 0 4px;color:#132746}p.sub{margin:0 0 12px;color:#475569;font-size:9.5pt}.hdr{border-bottom:2px solid #132746;padding-bottom:8px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:baseline}.brand{font-weight:800;color:#B8801F;font-size:10pt}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.fpc-card{border:1px solid #cbd5e1;border-radius:8px;padding:10px 12px;break-inside:avoid}.fpc-head{border-bottom:1px solid #e2e8f0;padding-bottom:4px;margin-bottom:6px;font-weight:700;font-size:10pt;color:#132746}.fpc-head h3{margin:0;font-size:10pt}.fpc-body{font-size:9pt;line-height:1.55}.fpc-body .katex{direction:ltr;unicode-bidi:isolate}@media print{.noprint,.no-print{display:none!important}}@media(max-width:640px){.grid{grid-template-columns:1fr}}</style>'
        + '</head><body><div class="hdr"><div><h1>' + title + '</h1><p class="sub">' + desc + '</p></div><span class="brand">ClipSAT</span></div>'
        + '<div class="grid">' + cardsHtml + '</div>'
        + '<script>(function(){var f=false;function p(){if(f)return;f=true;try{if(window.renderMathInElement)renderMathInElement(document.body,{delimiters:[{left:\'$$\',right:\'$$\',display:true},{left:\'\\\\[\',right:\'\\\\]\',display:true},{left:\'\\\\(\',right:\'\\\\)\',display:false}],ignoredClasses:[\'katex\',\'katex-display\',\'katex-html\',\'katex-mathml\',\'sr-only\'],output:\'html\',throwOnError:false});}catch(e){}var r=(document.fonts&&document.fonts.ready)?document.fonts.ready:Promise.resolve();r.then(function(){setTimeout(function(){try{window.print();}catch(_){}},120);});}window.addEventListener("load",function(){setTimeout(p,200);});})();<\/script>'
        + '</body></html>';
      if(window.ClipSATNative && typeof window.ClipSATNative.printHtmlDocument === 'function'){
        window.ClipSATNative.printHtmlDocument('ClipSAT — ' + title, html.replace(/<script>\(function\(\)\{[\s\S]*?<\/script>/g, ''));
        return;
      }
      var blobUrl = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
      var win = window.open(blobUrl, '_blank');
      if(!win){ alert(isAr ? 'يرجى السماح بالنوافذ المنبثقة لطباعة ورقة القوانين.' : 'Please allow pop-ups to print the reference sheet.'); }
      setTimeout(function(){ try { URL.revokeObjectURL(blobUrl); } catch(_e){} }, 60000);
    }
  };

  window.CSFormula = CSFormula;
  window.openFormulaModal = CSFormula.open;
  window.closeFormulaModal = CSFormula.close;
})();
