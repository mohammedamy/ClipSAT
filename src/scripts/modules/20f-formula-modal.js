(function(){
  /* ── Official Formula & Reference Sheets Engine ── */
  var FORMULA_DATA = {
    'sat': {
      title: 'Digital SAT & ACT Reference Sheet',
      titleAr: 'ورقة القوانين الرسمية لاختبار سات و إيه سي تي',
      desc: 'Authorized geometric and algebraic formulas for the College Board Digital SAT, ACT, and EST examinations.',
      cards: [
        {
          title: 'Circles & 2D Geometry',
          titleAr: 'الدائرة والأشكال ثنائية الأبعاد',
          body: 'Circle Area: \\(A = \\pi r^2\\)<br>Circumference: \\(C = 2\\pi r = \\pi d\\)<br>Arc length: \\(s = r\\theta\\) (\\(\\theta\\) in radians) or \\(s = \\frac{\\theta^\\circ}{360^\\circ} \\times 2\\pi r\\)<br>Sector area: \\(A = \\frac{1}{2}r^2\\theta\\) or \\(A = \\frac{\\theta^\\circ}{360^\\circ} \\times \\pi r^2\\)<br>Triangle area: \\(A = \\frac{1}{2}bh\\) · Rectangle: \\(A = lw\\)'
        },
        {
          title: 'Special Right Triangles',
          titleAr: 'المثلثات القائمة الخاصة',
          body: 'Pythagorean Theorem: \\(a^2 + b^2 = c^2\\)<br>\\(30^\\circ-60^\\circ-90^\\circ\\) triangle: side ratio is \\(x : x\\sqrt{3} : 2x\\)<br>\\(45^\\circ-45^\\circ-90^\\circ\\) triangle: side ratio is \\(s : s : s\\sqrt{2}\\)<br>Famous Pythagorean triples: \\((3, 4, 5)\\), \\((5, 12, 13)\\), \\((8, 15, 17)\\), \\((7, 24, 25)\\)'
        },
        {
          title: '3D Solids & Volumes',
          titleAr: 'المجسمات الثلاثية والحجوم',
          body: 'Rectangular prism: \\(V = lwh\\)<br>Right cylinder: \\(V = \\pi r^2 h\\)<br>Sphere: \\(V = \\frac{4}{3}\\pi r^3\\)<br>Cone: \\(V = \\frac{1}{3}\\pi r^2 h\\)<br>Pyramid: \\(V = \\frac{1}{3}lwh\\)'
        },
        {
          title: 'Algebra & Coordinate Geometry',
          titleAr: 'الجبر والهندسة الإحداثية',
          body: 'Slope: \\(m = \\frac{y_2 - y_1}{x_2 - x_1}\\) · Point-slope: \\(y - y_1 = m(x - x_1)\\)<br>Parabola vertex: \\(x = -\\frac{b}{2a}\\) · Vertex form: \\(y = a(x - h)^2 + k\\)<br>Quadratic formula: \\(x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}\\)<br>Discriminant: \\(\\Delta = b^2 - 4ac\\) (\\(>0\\): 2 real roots, \\(=0\\): 1 real root, \\(<0\\): 0 real roots)<br>Exponential growth / decay: \\(A(t) = P(1 \\pm r)^t\\)'
        },
        {
          title: 'Digital SAT SPR (Grid-In) Rules',
          titleAr: 'قواعد إدخال الإجابة (SPR) في سات الرقمي',
          body: 'Enter up to 5 characters for positive numbers, or 6 characters for negative numbers.<br>Acceptable forms: exact integers, decimals, or proper/improper fractions (e.g., <code>7/4</code> or <code>1.75</code>).<br>Never enter mixed numbers (enter <code>3.5</code> or <code>7/2</code>, never <code>3 1/2</code>).<br>Recurring decimals: fill all available decimal spaces (e.g., \\(2/3\\) must be entered as <code>.6666</code> or <code>.6667</code>).'
        }
      ]
    },
    'cambridge': {
      title: 'Cambridge IGCSE® Mathematics 0580 & Pearson Edexcel 4MA1',
      titleAr: 'قوانين كامبريدج وإدكسل IGCSE (المستوى الممتد)',
      desc: 'Authorized formulas for IGCSE Mathematics Extended Tier (Paper 2 Non-Calculator & Paper 4 Calculator).',
      cards: [
        {
          title: 'Algebra & Equations',
          titleAr: 'الجبر والمعادلات',
          body: 'Quadratic equation: \\(ax^2 + bx + c = 0\\)<br>\\[x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}\\]<br>Indices: \\(a^m \\times a^n = a^{m+n}\\), \\(\\frac{a^m}{a^n} = a^{m-n}\\), \\((a^m)^n = a^{mn}\\), \\(a^{-n} = \\frac{1}{a^n}\\), \\(a^{1/n} = \\sqrt[n]{a}\\)<br>Difference of two squares: \\(a^2 - b^2 = (a-b)(a+b)\\)'
        },
        {
          title: 'Mensuration (Perimeter, Area & Volume)',
          titleAr: 'القياس والمساحات والحجوم',
          body: 'Curved surface area of a cylinder = \\(2\\pi rh\\)<br>Curved surface area of a cone = \\(\\pi r l\\) (where \\(l = \\sqrt{r^2 + h^2}\\))<br>Surface area of a sphere = \\(4\\pi r^2\\)<br>Volume of a sphere = \\(\\frac{4}{3}\\pi r^3\\)<br>Volume of a cone = \\(\\frac{1}{3}\\pi r^2 h\\)<br>Volume of a pyramid = \\(\\frac{1}{3} \\times \\text{base area} \\times h\\)'
        },
        {
          title: 'Trigonometry & Bearings',
          titleAr: 'حساب المثلثات والاتجاهات',
          body: 'Sine rule: \\(\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C}\\)<br>Cosine rule: \\(a^2 = b^2 + c^2 - 2bc\\cos A \\iff \\cos A = \\frac{b^2 + c^2 - a^2}{2bc}\\)<br>Area of a triangle: \\(\\text{Area} = \\frac{1}{2}ab\\sin C\\)<br>Three-figure Bearings: Measured clockwise from North (000° to 360°).'
        },
        {
          title: 'Statistics & Probability',
          titleAr: 'الإحصاء والاحتمالات',
          body: 'Mean from frequency table: \\(\\bar{x} = \\frac{\\sum fx}{\\sum f}\\)<br>Interquartile range (IQR) = \\(Q_3 - Q_1\\)<br>Probability of mutually exclusive events: \\(P(A \\cup B) = P(A) + P(B)\\)<br>Independent events: \\(P(A \\cap B) = P(A) \\times P(B)\\)<br>General addition rule: \\(P(A \\cup B) = P(A) + P(B) - P(A \\cap B)\\)'
        }
      ]
    },
    'addmath': {
      title: 'Cambridge IGCSE® 0606 & Edexcel Further Pure 4PM1 Additional Mathematics',
      titleAr: 'قوانين الرياضيات الإضافية (كامبريدج 0606 وإدكسل 4PM1)',
      desc: 'Authorized reference sheet for Additional Mathematics, bridging IGCSE to AS/A2 and IB Higher Level.',
      cards: [
        {
          title: 'Circular Measure & Trigonometry',
          titleAr: 'القياس الدائري وحساب المثلثات',
          body: 'Arc length: \\(s = r\\theta\\) (\\(\\theta\\) in radians)<br>Sector area: \\(A = \\frac{1}{2}r^2\\theta\\)<br>Segment area: \\(A = \\frac{1}{2}r^2(\\theta - \\sin\\theta)\\)<br>Identities: \\(\\sin^2\\theta + \\cos^2\\theta = 1\\), \\(\\sec^2\\theta = 1 + \\tan^2\\theta\\), \\(\\csc^2\\theta = 1 + \\cot^2\\theta\\)<br>Trig equations: solve in radians or degrees over specified ranges.'
        },
        {
          title: 'Algebra, Quadratics & Binomial Theorem',
          titleAr: 'الجبر والمعادلات التربيعية وذات الحدين',
          body: 'Discriminant \\(\\Delta = b^2 - 4ac\\) (\\(>0\\) two real roots, \\(=0\\) repeated, \\(<0\\) no real roots)<br>Quadratic forms: \\(y = a(x-h)^2 + k\\) vertex at \\((h, k)\\)<br>Remainder & Factor Theorems: \\(P(c) = \\text{remainder}\\) when divided by \\((x-c)\\); if \\(P(c)=0\\), \\((x-c)\\) is a factor.<br>Binomial theorem: \\((a+b)^n = \\sum_{r=0}^n \\binom{n}{r} a^{n-r}b^r\\) where \\(\\binom{n}{r} = \\frac{n!}{r!(n-r)!}\\)'
        },
        {
          title: 'Differentiation & Rates of Change',
          titleAr: 'التفاضل وقواعد الاشتقاق ومعدلات التغير',
          body: 'Product rule: \\((uv)\' = u\'v + uv\'\\) · Quotient rule: \\(\\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{v^2}\\)<br>Chain rule: \\(\\frac{dy}{dx} = \\frac{dy}{du} \\cdot \\frac{du}{dx}\\) · Connected rates: \\(\\frac{dy}{dt} = \\frac{dy}{dx} \\cdot \\frac{dx}{dt}\\)<br>Special derivatives: \\(\\frac{d}{dx}[e^{ax+b}] = a e^{ax+b}\\), \\(\\frac{d}{dx}[\\ln(ax+b)] = \\frac{a}{ax+b}\\)<br>\\(\\frac{d}{dx}[\\sin(ax+b)] = a\\cos(ax+b)\\), \\(\\frac{d}{dx}[\\cos(ax+b)] = -a\\sin(ax+b)\\), \\(\\frac{d}{dx}[\\tan(ax+b)] = a\\sec^2(ax+b)\\)'
        },
        {
          title: 'Integration, Kinematics & 2D Vectors',
          titleAr: 'التكامل وعلم الحركة والمتجهات المستوية',
          body: 'Standard integrals: \\(\\int (ax+b)^n dx = \\frac{(ax+b)^{n+1}}{a(n+1)} + c\\) (\\(n \\neq -1\\)), \\(\\int e^{ax+b} dx = \\frac{1}{a}e^{ax+b} + c\\)<br>\\(\\int \\frac{1}{ax+b} dx = \\frac{1}{a}\\ln|ax+b| + c\\), \\(\\int \\cos(ax+b) dx = \\frac{1}{a}\\sin(ax+b) + c\\)<br>Kinematics: \\(v = \\frac{ds}{dt}\\), \\(a = \\frac{dv}{dt} = v\\frac{dv}{ds}\\), \\(s = \\int v dt\\), \\(v = \\int a dt\\)<br>Vectors in 2D: \\(\\vec{r} = x\\mathbf{i} + y\\mathbf{j}\\), \\(|\\vec{r}| = \\sqrt{x^2 + y^2}\\), unit vector \\(\\hat{r} = \\frac{\\vec{r}}{|\\vec{r}|}\\)'
        }
      ]
    },
    'alevel': {
      title: 'Cambridge International AS & A Level 9709 (MF19) & IB Math',
      titleAr: 'قوانين كامبريدج A-Level (MF19) والبكالوريا الدولية IB',
      desc: 'Selected formulas from the Cambridge MF19 Formula Booklet and IB DP Mathematics Formula Booklet.',
      cards: [
        {
          title: 'Algebra & Series',
          titleAr: 'الجبر والمتسلسلات',
          body: 'Arithmetic progression: \\(u_n = a + (n-1)d\\), \\(S_n = \\frac{n}{2}(2a + (n-1)d) = \\frac{n}{2}(a + l)\\)<br>Geometric progression: \\(u_n = ar^{n-1}\\), \\(S_n = \\frac{a(1-r^n)}{1-r}\\), \\(S_\\infty = \\frac{a}{1-r}\\) (for \\(|r| < 1\\))<br>Binomial series: \\((1+x)^n = 1 + nx + \\frac{n(n-1)}{2!}x^2 + \\dots\\) (valid for \\(|x| < 1\\))'
        },
        {
          title: 'Trigonometry & Double Angles',
          titleAr: 'المتطابقات المثلثية والزوايا المضاعفة',
          body: 'Compound angles: \\(\\sin(A \\pm B) = \\sin A\\cos B \\pm \\cos A\\sin B\\)<br>\\(\\cos(A \\pm B) = \\cos A\\cos B \\mp \\sin A\\sin B\\)<br>\\(\\tan(A \\pm B) = \\frac{\\tan A \\pm \\tan B}{1 \\mp \\tan A\\tan B}\\)<br>Double angles: \\(\\sin 2A = 2\\sin A\\cos A\\), \\(\\cos 2A = \\cos^2 A - \\sin^2 A = 2\\cos^2 A - 1 = 1 - 2\\sin^2 A\\)<br>Pythagorean: \\(\\tan^2\\theta + 1 = \\sec^2\\theta\\), \\(1 + \\cot^2\\theta = \\csc^2\\theta\\)'
        },
        {
          title: 'Differentiation',
          titleAr: 'قواعد الاشتقاق والتفاضل',
          body: 'Product rule: \\((uv)\' = u\'v + uv\'\\)<br>Quotient rule: \\(\\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{v^2}\\)<br>Chain rule: \\(\\frac{dy}{dx} = \\frac{dy}{du} \\cdot \\frac{du}{dx}\\)<br>Standard derivatives: \\(\\frac{d}{dx}[e^{kx}] = k e^{kx}\\), \\(\\frac{d}{dx}[\\ln x] = \\frac{1}{x}\\), \\(\\frac{d}{dx}[\\tan x] = \\sec^2 x\\)'
        },
        {
          title: 'Integration & Volume of Revolution',
          titleAr: 'التكامل وحجوم الدوران',
          body: 'Integration by parts: \\(\\int u \\frac{dv}{dx} dx = uv - \\int v \\frac{du}{dx} dx\\)<br>Standard integrals: \\(\\int \\frac{1}{x} dx = \\ln|x| + c\\), \\(\\int e^{kx} dx = \\frac{1}{k}e^{kx} + c\\)<br>\\(\\int \\frac{1}{a^2 + x^2} dx = \\frac{1}{a}\\arctan\\left(\\frac{x}{a}\\right) + c\\)<br>Volume around x-axis: \\(V = \\pi \\int_a^b y^2 dx\\)'
        }
      ]
    },
    'qudrat': {
      title: 'ورقة القوانين الذهبية للقدرات العامة والتحصيلي (قياس)',
      titleAr: 'ورقة القوانين الذهبية للقدرات العامة والتحصيلي (قياس)',
      desc: 'قوانين الحساب الذهني والهندسة والجبر المعتمدة لاختبارات المركز الوطني للقياس — بدون استخدام الآلة الحاسبة.',
      cards: [
        {
          title: 'قوانين الهندسة والمضلعات والمحيطات',
          titleAr: 'قوانين الهندسة والمضلعات والمحيطات',
          body: 'محيط الدائرة = \\(2\\pi r\\) · مساحة الدائرة = \\(\\pi r^2\\)<br>مساحة المثلث = \\(\\frac{1}{2} b h\\) (نصف القاعدة × الارتفاع)<br>مجموع الزوايا الداخلية لأي مضلع = \\((n - 2) \\times 180^\\circ\\)<br>قياس الزاوية الداخلية للمضلع المنتظم = \\(\\frac{(n-2)\\times 180^\\circ}{n}\\)<br>عدد أقطار أي مضلع = \\(\\frac{n(n-3)}{2}\\)<br>أشهر مثلثات فيثاغورس: (3، 4، 5) ومضاعفاتها، (5، 12، 13)، (8، 15، 17)'
        },
        {
          title: 'قوانين السرعة والزمن والالتقاء',
          titleAr: 'قوانين السرعة والزمن والالتقاء',
          body: 'المسافة = السرعة \\(\\times\\) الزمن (\\(d = v t\\))<br>السرعة المتوسطة (ذهاباً وإياباً لمسافة متساوية) = \\(\\frac{2 v_1 v_2}{v_1 + v_2}\\)<br>زمن الالتقاء (اتجاهان متعاكسان) = \\(\\frac{d}{v_1 + v_2}\\) (المسافة ÷ مجموع السرعتين)<br>زمن اللحاق (نفس الاتجاه) = \\(\\frac{\\Delta d}{|v_2 - v_1|}\\) (فارق المسافة ÷ فارق السرعتين)'
        },
        {
          title: 'المتطابقات والتحليل والأسس',
          titleAr: 'المتطابقات والتحليل والأسس',
          body: '\\((a+b)^2 = a^2 + 2ab + b^2\\)<br>\\((a-b)^2 = a^2 - 2ab + b^2\\)<br>الفرق بين مربعين: \\(a^2 - b^2 = (a-b)(a+b)\\)<br>المتتابعة الحسابية: \\(a_n = a_1 + (n-1)d\\) · المجموع: \\(S_n = \\frac{n}{2}(a_1+a_n)\\)<br>المتتابعة الهندسية: \\(a_n = a_1 r^{n-1}\\) · المجموع اللانهائي: \\(S_\\infty = \\frac{a_1}{1-r}\\) (إذا كان \\(|r|<1\\))'
        },
        {
          title: 'النسبة المئوية والتناسب والربح',
          titleAr: 'النسبة المئوية والتناسب والربح',
          body: 'التناسب الطردي (زيادة تقابلها زيادة): \\(\\frac{x_1}{y_1} = \\frac{x_2}{y_2}\\)<br>التناسب العكسي (زيادة يقابلها نقصان كأيام العمل والعمال): \\(x_1 y_1 = x_2 y_2\\)<br>النسبة المئوية للتغير = \\(\\frac{\\Delta V}{V_0} \\times 100\\%\\) (مقدار التغير ÷ القيمة الأصلية × 100%)<br>زاوية القطاع الدائري = النسبة المئوية \\(\\times 360^\\circ\\)'
        },
        {
          title: 'قوانين التحصيلي (رياضيات ثانوي)',
          titleAr: 'قوانين التحصيلي (رياضيات ثانوي)',
          body: 'الضرب القياسي للمتجهات: \\(\\vec{u} \\cdot \\vec{v} = u_1 v_1 + u_2 v_2 = |\\vec{u}||\\vec{v}|\\cos\\theta\\)<br>شرط تعامد متجهين: \\(\\vec{u} \\cdot \\vec{v} = 0\\)<br>المحدد: \\(\\det \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} = ad - bc\\)<br>المشتقة: \\(\\frac{d}{dx}[x^n] = n x^{n-1}\\) · التكامل: \\(\\int x^n dx = \\frac{x^{n+1}}{n+1} + C\\)'
        }
      ]
    },
    'ap': {
      title: 'AP® Calculus & AP® Statistics Official Reference',
      titleAr: 'قوانين اختبارات AP في التفاضل والتكامل والإحصاء',
      desc: 'Authorized formulas and theorems for College Board AP Calculus AB/BC and AP Statistics.',
      cards: [
        {
          title: 'Limits & Derivatives',
          titleAr: 'النهايات والاشتقاق',
          body: 'Definition of derivative: \\(f\'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}\\)<br>Product rule: \\((uv)\' = u\'v + uv\'\\) · Quotient rule: \\(\\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{v^2}\\)<br>Chain rule: \\(\\frac{d}{dx}[f(g(x))] = f\'(g(x))g\'(x)\\)<br>L\'Hôpital\'s Rule: If \\(\\lim \\frac{f(x)}{g(x)} = \\frac{0}{0}\\) or \\(\\frac{\\pm\\infty}{\\pm\\infty}\\), then \\(\\lim \\frac{f(x)}{g(x)} = \\lim \\frac{f\'(x)}{g\'(x)}\\)'
        },
        {
          title: 'Integrals & FTC',
          titleAr: 'التكامل والنظرية الأساسية',
          body: 'FTC Part 1: \\(\\frac{d}{dx}\\int_a^x f(t)dt = f(x)\\)<br>FTC Part 2: \\(\\int_a^b f(x)dx = F(b) - F(a)\\)<br>Average value: \\(f_{\\text{avg}} = \\frac{1}{b-a}\\int_a^b f(x)dx\\)<br>Arc length: \\(L = \\int_a^b \\sqrt{1 + [f\'(x)]^2} dx\\)'
        },
        {
          title: 'Volumes of Revolution & Cross-Sections',
          titleAr: 'حجوم الدوران والمقاطع العرضية',
          body: 'Disk Method: \\(V = \\pi \\int_a^b [R(x)]^2 dx\\)<br>Washer Method: \\(V = \\pi \\int_a^b \\left([R(x)]^2 - [r(x)]^2\\right) dx\\)<br>Known cross-sections: \\(V = \\int_a^b A(x) dx\\) (Square: \\(s^2\\), Semicircle: \\(\\frac{\\pi}{8}d^2\\), Equilateral triangle: \\(\\frac{\\sqrt{3}}{4}s^2\\))'
        },
        {
          title: 'AP Statistics Formulas',
          titleAr: 'قوانين الإحصاء المتقدم',
          body: 'Mean: \\(\\bar{x} = \\frac{1}{n}\\sum x_i\\) · Standard deviation: \\(s = \\sqrt{\\frac{1}{n-1}\\sum (x_i - \\bar{x})^2}\\)<br>Binomial: \\(P(X=k) = \\binom{n}{k}p^k(1-p)^{n-k}\\), \\(\\mu = np\\), \\(\\sigma = \\sqrt{np(1-p)}\\)<br>Standardized test statistic: \\(z = \\frac{\\text{statistic} - \\text{parameter}}{\\text{standard error}}\\)<br>Empirical rule: 68% within \\(1\\sigma\\), 95% within \\(2\\sigma\\), 99.7% within \\(3\\sigma\\)'
        }
      ]
    },
    'mathai': {
      title: 'Mathematics for Artificial Intelligence & Data Science Reference',
      titleAr: 'مرجع الرياضيات للذكاء الاصطناعي وعلوم البيانات',
      desc: 'Essential vector, matrix, calculus, and probability formulas used in Machine Learning, Neural Networks, and Data Science.',
      cards: [
        {
          title: 'Vectors, Norms & Cosine Similarity',
          titleAr: 'المتجهات والمعايير والتشابه الجيبي',
          body: 'Dot product: \\(\\vec{u} \\cdot \\vec{v} = \\sum_{i=1}^n u_i v_i = \\|\\vec{u}\\|\\|\\vec{v}\\|\\cos\\theta\\)<br>Euclidean (\\(L_2\\)) norm: \\(\\|\\vec{v}\\|_2 = \\sqrt{\\sum v_i^2}\\) · Manhattan (\\(L_1\\)) norm: \\(\\|\\vec{v}\\|_1 = \\sum |v_i|\\)<br>Cosine Similarity: \\(S_C(\\vec{u}, \\vec{v}) = \\frac{\\vec{u} \\cdot \\vec{v}}{\\|\\vec{u}\\|\\|\\vec{v}\\|} \\in [-1, 1]\\)<br>Word embeddings: Semantically similar concepts have cosine similarity close to 1.'
        },
        {
          title: 'Matrices & Linear Neural Layers',
          titleAr: 'المصفوفات والطبقات الخطية في الشبكات العصبية',
          body: 'Linear feed-forward layer: \\(\\vec{y} = W\\vec{x} + \\vec{b}\\) (where \\(W \\in \\mathbb{R}^{m \\times n}\\), \\(\\vec{x} \\in \\mathbb{R}^n\\))<br>Matrix multiplication: \\((AB)_{ij} = \\sum_k A_{ik} B_{kj}\\) · Transpose property: \\((AB)^T = B^T A^T\\)<br>Determinant: \\(\\det \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} = ad - bc\\)<br>Eigenvalues & Eigenvectors: \\(A\\vec{v} = \\lambda\\vec{v} \\iff \\det(A - \\lambda I) = 0\\)'
        },
        {
          title: 'Optimization & Gradient Descent',
          titleAr: 'التحسين والنزول الاشتقاقي',
          body: 'Gradient vector: \\(\\nabla_\\theta L(\\theta) = \\left[ \\frac{\\partial L}{\\partial \\theta_1}, \\dots, \\frac{\\partial L}{\\partial \\theta_d} \\right]^T\\)<br>Gradient Descent update: \\(\\theta \\leftarrow \\theta - \\eta \\nabla_\\theta L(\\theta)\\) (learning rate \\(\\eta > 0\\))<br>Mean Squared Error (MSE): \\(L_{\\text{MSE}} = \\frac{1}{2n}\\sum_{i=1}^n (y_i - \\hat{y}_i)^2\\)<br>Sigmoid activation: \\(\\sigma(z) = \\frac{1}{1 + e^{-z}}\\) with derivative \\(\\sigma\'(z) = \\sigma(z)(1 - \\sigma(z))\\)<br>Binary Cross-Entropy Loss: \\(L_{\\text{BCE}} = -\\frac{1}{n}\\sum [y_i \\ln \\hat{y}_i + (1 - y_i)\\ln(1 - \\hat{y}_i)]\\)'
        },
        {
          title: 'Probability, Bayes & PCA',
          titleAr: 'الاحتمالات، مبرهنة بيز، وتحليل المكونات الرئيسية',
          body: 'Bayes\' Theorem: \\(P(A|B) = \\frac{P(B|A)P(A)}{P(B)} = \\frac{P(B|A)P(A)}{\\sum_k P(B|A_k)P(A_k)}\\)<br>Softmax: \\(\\operatorname{softmax}(z)_i = \\frac{e^{z_i}}{\\sum_{j=1}^K e^{z_j}}\\)<br>Covariance matrix: \\(\\Sigma = \\frac{1}{n-1} X^T X\\) (for centered data \\(X\\))<br>PCA Dimensionality Reduction: Project onto top \\(k\\) eigenvectors of \\(\\Sigma\\) maximizing variance: \\(Z = X V_k\\).'
        }
      ]
    },
    'olympiad': {
      title: 'Olympiad Mathematics Reference (Core Olympiad · NSMO of KSA · KAUST KMC)',
      titleAr: 'مرجع قوانين ونظريات أولمبياد الرياضيات (نسما الوطني NSMO · مسابقة كاوست KMC · IMO)',
      desc: 'Core identities and theorems across Number Theory, Algebraic Inequalities, Combinatorics, Euclidean Geometry, Saudi NSMO (Mawhiba), and KAUST KMC.',
      cards: [
        {
          title: 'Number Theory & Modular Arithmetic',
          titleAr: 'نظرية الأعداد والحساب المعياري',
          body: 'Euler\'s Totient Theorem: \\(a^{\\phi(n)} \\equiv 1 \\pmod n\\) for \\(\\gcd(a,n)=1\\)<br>Fermat\'s Little Theorem: \\(a^{p-1} \\equiv 1 \\pmod p\\) for prime \\(p \\nmid a\\)<br>Wilson\'s Theorem: \\((p-1)! \\equiv -1 \\pmod p\\)<br>Number of divisors of \\(n = \\prod p_i^{e_i}\\): \\(\\tau(n) = \\prod (e_i + 1)\\), sum \\(\\sigma(n) = \\prod \\frac{p_i^{e_i+1}-1}{p_i-1}\\)'
        },
        {
          title: 'Algebraic Inequalities & Symmetric Sums',
          titleAr: 'المتباينات الجبرية والمجاميع المتماثلة',
          body: 'AM-GM-HM: \\(\\frac{x_1 + \\dots + x_n}{n} \\ge \\sqrt[n]{x_1 \\cdots x_n} \\ge \\frac{n}{\\sum 1/x_i}\\) (for \\(x_i > 0\\))<br>Cauchy-Schwarz: \\(\\left(\\sum a_i^2\\right)\\left(\\sum b_i^2\\right) \\ge \\left(\\sum a_i b_i\\right)^2\\)<br>Titu\'s Lemma: \\(\\sum \\frac{a_i^2}{x_i} \\ge \\frac{(\\sum a_i)^2}{\\sum x_i}\\) (for \\(x_i > 0\\))<br>Vieta\'s Formulas for \\(\\sum_{k=0}^n a_k x^k = 0\\): \\(\\sum r_i = -\\frac{a_{n-1}}{a_n}\\), \\(\\prod r_i = (-1)^n \\frac{a_0}{a_n}\\)'
        },
        {
          title: 'Combinatorics, Stars & Bars & PIE',
          titleAr: 'التوافيق ومبدأ الشمول والإقصاء',
          body: 'Stars and Bars: \\(\\binom{n+k-1}{k-1}\\) non-negative integer solutions to \\(x_1 + \\dots + x_k = n\\)<br>Derangements: \\(D_n = n! \\sum_{k=0}^n \\frac{(-1)^k}{k!}\\)<br>Catalan numbers: \\(C_n = \\frac{1}{n+1}\\binom{2n}{n}\\)'
        },
        {
          title: 'Olympiad Triangle & Circle Geometry',
          titleAr: 'هندسة المثلث والدائرة في الأولمبياد',
          body: 'Area formulas: \\([ABC] = rs = \\frac{abc}{4R} = \\sqrt{s(s-a)(s-b)(s-c)}\\)<br>Stewart\'s Theorem: \\(man + dad = bmb + cnc\\)<br>Ceva\'s Theorem: \\(\\frac{AF}{FB} \\cdot \\frac{BD}{DC} \\cdot \\frac{CE}{EA} = 1\\) · Menelaus: product \\(= 1\\)<br>Ptolemy\'s Theorem (cyclic quad): \\(AC \\cdot BD = AB \\cdot CD + BC \\cdot AD\\)'
        },
        {
          title: 'NSMO of KSA (Mawhiba): LTE & Functional Equations',
          titleAr: 'أولمبياد نسما الوطني (موهبة): مبرهنة رفع الأس والمعادلات الدالية',
          body: 'Legendre\'s Formula: \\(v_p(n!) = \\sum_{k \\ge 1} \\lfloor n/p^k \\rfloor = \\frac{n - s_p(n)}{p - 1}\\)<br>Lifting the Exponent (LTE, odd prime \\(p \\mid x-y\\), \\(p \\nmid xy\\)): \\(v_p(x^n - y^n) = v_p(x - y) + v_p(n)\\)<br>Simon\'s Favorite Factoring Trick (SFFT): \\(xy + ax + by = c \\iff (x+b)(y+a) = c + ab\\)'
        },
        {
          title: 'KAUST KMC & Academy: Roots Filter, Pick & 3D De Gua',
          titleAr: 'مسابقة كاوست (KMC) وأكاديمية كاوست: مرشح الجذور ومبرهنة بيك ودي غوا',
          body: 'Roots-of-Unity Filter (\\(\\omega = e^{2\\pi i/m}\\)): \\(\\sum_{k \\equiv r \\pmod m} \\binom{n}{k} = \\frac{1}{m} \\sum_{j=0}^{m-1} \\omega^{-jr}(1+\\omega^j)^n\\)<br>Pick\'s Lattice Theorem: \\([\\mathcal{P}] = I + \\frac{B}{2} - 1\\)<br>De Gua\'s Right-Corner Tetrahedron Theorem: \\([ABC]^2 = [OAB]^2 + [OBC]^2 + [OCA]^2\\)'
        }
      ]
    },
    'univ': {
      title: 'University Mathematics & Engineering Reference (Linear Algebra, MVC & ODEs)',
      titleAr: 'مرجع الرياضيات الجامعية والهندسية (الجبر الخطي، التفاضل المتعدد، والمعادلات التفاضلية)',
      desc: 'Fundamental theorems and formulas for Linear Algebra, Multivariable Vector Calculus, and Ordinary Differential Equations.',
      cards: [
        {
          title: 'Linear Algebra, Eigenvalues & SVD',
          titleAr: 'الجبر الخطي والقيم الذاتية وتفكيك القيمة المنفردة',
          body: 'Rank-Nullity Theorem: \\(\\operatorname{rank}(A) + \\operatorname{nullity}(A) = n\\)<br>Characteristic equation: \\(\\det(A - \\lambda I) = 0\\), \\(\\operatorname{tr}(A) = \\sum \\lambda_i\\), \\(\\det(A) = \\prod \\lambda_i\\)<br>Orthogonal projection onto \\(\\vec{u}\\): \\(\\operatorname{proj}_{\\vec{u}}(\\vec{v}) = \\frac{\\vec{v}\\cdot\\vec{u}}{\\vec{u}\\cdot\\vec{u}}\\vec{u}\\)<br>Spectral / SVD: \\(A = U \\Sigma V^T\\) where \\(\\sigma_i = \\sqrt{\\lambda_i(A^T A)}\\)'
        },
        {
          title: 'Partial Derivatives, Gradients & Lagrange',
          titleAr: 'المشتقات الجزئية والتدرج ومضاعفات لاغرانج',
          body: 'Gradient & Directional Derivative: \\(D_{\\vec{u}}f = \\nabla f \\cdot \\vec{u}\\) (for unit vector \\(\\vec{u}\\))<br>Second Partials Test: \\(D = f_{xx}f_{yy} - (f_{xy})^2\\)<br>Lagrange Multipliers: \\(\\nabla f = \\lambda \\nabla g\\) subject to \\(g(x,y,z) = c\\)<br>Jacobian in Polar/Spherical: \\(dA = r\\,dr\\,d\\theta\\), \\(dV = \\rho^2\\sin\\phi\\,d\\rho\\,d\\phi\\,d\\theta\\)'
        },
        {
          title: 'Vector Calculus Theorems (Green, Stokes & Gauss)',
          titleAr: 'نظريات التفاضل والتكامل المتجهي (غرين، ستوكس، وغاوس)',
          body: 'Green\'s Theorem: \\(\\oint_C (P\\,dx + Q\\,dy) = \\iint_D \\left(\\frac{\\partial Q}{\\partial x} - \\frac{\\partial P}{\\partial y}\\right) dA\\)<br>Stokes\' Theorem: \\(\\oint_C \\mathbf{F}\\cdot d\\mathbf{r} = \\iint_S (\\nabla \\times \\mathbf{F})\\cdot d\\mathbf{S}\\)<br>Divergence (Gauss) Theorem: \\(\\oiint_S \\mathbf{F}\\cdot d\\mathbf{S} = \\iiint_E (\\nabla \\cdot \\mathbf{F})\\,dV\\)'
        },
        {
          title: 'Differential Equations & Laplace Transforms',
          titleAr: 'المعادلات التفاضلية وتحويلات لابلاس',
          body: '1st-Order Linear Integrating Factor: \\(y\' + P(x)y = Q(x) \\implies \\mu(x) = e^{\\int P(x)dx}\\)<br>2nd-Order Characteristic Eq: \\(ay\'\' + by\' + cy = 0 \\implies ar^2 + br + c = 0\\)<br>Laplace Transforms: \\(\\mathcal{L}\\{y\'\\} = sY(s) - y(0)\\), \\(\\mathcal{L}\\{e^{at}\\} = \\frac{1}{s-a}\\), \\(\\mathcal{L}\\{\\sin(\\omega t)\\} = \\frac{\\omega}{s^2+\\omega^2}\\)'
        }
      ]
    },
    'rw': {
      title: 'English Reading & Writing Rules Reference (SAT R&W · ACT Eng/Read · EST Literacy)',
      titleAr: 'مرجع قواعد القراءة والكتابة الإنجليزية (SAT R&W · ACT · EST Literacy)',
      desc: 'Essential clause boundaries, Standard English punctuation, agreement & modifiers, transitions, rhetorical synthesis, and reading elimination rules.',
      cards: [
        {
          title: 'Clause Boundaries & Punctuation (IC vs. DC)',
          titleAr: 'حدود الجمل وعلامات الترقيم المعيارية',
          body: '<b>Period / Semicolon:</b> <code>IC. IC</code> or <code>IC; IC</code> (two complete clauses; never splice two ICs with just a comma).<br><b>FANBOYS Coordination:</b> <code>IC, (for/and/nor/but/or/yet/so) IC</code>.<br><b>Colon:</b> <code>IC: specification, list, or explanation</code> (left side MUST be complete).<br><b>Pair Commas / Em-Dashes:</b> Nonessential appositives/modifiers open and close identically (<code>—aside—</code> or <code>, aside,</code>).'
        },
        {
          title: 'Subject-Verb Concord, Tense & Modifiers',
          titleAr: 'المطابقة النحوية والأزمنة والواصفات',
          body: '<b>Strip Prep Phrases:</b> Bracket <code>of / with / along with / among...</code> to match the true head noun.<br><b>Compound Correlatives:</b> <code>Neither A nor B</code> matches the closer subject; preserve <code>to V1 ... to V2</code> parallelism.<br><b>Dangling Modifiers:</b> After an opening participial phrase (<code>Walking...,</code>), place the true doer immediately after the comma.<br><b>Possessives:</b> <code>its</code> (belonging to it) vs. <code>it\'s</code> (it is); <code>their</code> vs. <code>they\'re</code>.'
        },
        {
          title: 'Transitions, Synthesis & Conciseness',
          titleAr: 'الروابط المنطقية والتوليف والإيجاز',
          body: '<b>Polarity Check:</b> Classify S1 &rarr; S2 BEFORE peeking: Contrast (<em>However, Nevertheless</em>), Cause (<em>Therefore, Consequently</em>), Addition (<em>Moreover</em>), Example (<em>For instance</em>).<br><b>Notes-to-Goal Synthesis:</b> Prioritize the exact prompt verb (contrast vs. explain) and include all required facts.<br><b>ACT/EST Conciseness:</b> Drop pleonasms (<em>returned back, free gift, annual year</em>); when all options are grammatical, prefer the shortest clear wording.'
        },
        {
          title: 'Reading Evidence, Claims & Data Graphs',
          titleAr: 'استيعاب المقروء والأدلة والرسوم البيانية',
          body: '<b>Blank-Before-Choices:</b> Predict both semantic direction (+/-) and intensity before testing A–D.<br><b>Strict Scope Rule:</b> True outside facts are still WRONG unless anchored in the 50–120 word stimulus.<br><b>Trap Audit:</b> Discard choices with extreme absolutes (<em>always, never, proves all</em>) or swapped chart categories/units.<br><b>Cross-Text / Paired:</b> Pinpoint Text 1’s claim first, then classify Text 2 (support, qualify, or refute).'
        }
      ]
    },
    'gmat': {
      title: 'GMAT™ Focus Edition Reference (Quant · Data Insights · Verbal)',
      titleAr: 'مرجع GMAT™ Focus الرسمي (الكمي · تحليل البيانات · اللفظي)',
      desc: 'GMAC Focus Edition section timing, No-Calculator Quant toolkit, Data Sufficiency AD/BCE rules, Multi-Source & Graphics checks, and CR/RC analytical frameworks.',
      cards: [
        {
          title: 'GMAT™ Focus Official Component Timing & Rules',
          titleAr: 'توقيت وقواعد أقسام GMAT™ Focus الثلاثة',
          body: '<b>Quantitative Reasoning:</b> 21 Problem Solving Qs · 45 min (~2.14 min/Q) · <b>Strictly No Calculator</b>.<br><b>Data Insights:</b> 20 Qs (DS, Table Analysis, Graphics Interp, Two-Part, MSR) · 45 min (~2.25 min/Q) · <b>On-Screen Calculator Allowed</b>.<br><b>Verbal Reasoning:</b> 23 CR &amp; RC Qs (Sentence Correction retired) · 45 min (~1.96 min/Q) · <b>No Calculator</b>.<br><b>Scoring:</b> Each section 60–90; total 205–805 (ends in 5); Bookmark &amp; edit up to <b>3 answers per section</b>.'
        },
        {
          title: 'Quantitative Reasoning No-Calculator Toolkit',
          titleAr: 'أدوات الاستدلال الكمي بدون آلة حاسبة',
          body: 'Primes &amp; Factors: \\(N = \\prod p_i^{e_i} \\implies d(N) = \\prod(e_i+1)\\); odd divisor count iff perfect square.<br>Alligation Seesaw: \\(\\frac{Q_1}{Q_2} = \\frac{|c_2 - c_{\\text{mix}}|}{|c_{\\text{mix}} - c_1|}\\); Harmonic speed \\(= \\frac{2v_1 v_2}{v_1+v_2}\\).<br>Vieta &amp; Quadratics: \\(r_1+r_2 = -b/a\\), \\(r_1 r_2 = c/a\\), \\(\\sqrt{x^2} = |x|\\).<br>Two Sets: \\(|A|+|B|-|A\\cap B|+\\text{Neither}=\\text{Total}\\); shift \\(x+c\\) leaves SD &amp; IQR invariant.'
        },
        {
          title: 'Data Insights (DS, TA, GI, TPA, MSR)',
          titleAr: 'قواعد كفاية البيانات والجداول وتحليل البيانات',
          body: '<b>Data Sufficiency (Value vs Yes/No):</b> Value requires ONE unique number; Yes/No suffices on "Always Yes" OR "Always No". Test (1) alone before (2) alone (12TEN grid).<br><b>Weighted Totals:</b> Weight table rates by revenue/headcount (\\(\\sum w_i p_i / \\sum w_i\\)); Residual \\(= y - \\hat{y}\\).<br><b>Break-Even TPA &amp; MSR:</b> \\(Q^* = \\Delta F / \\Delta c\\); scan Tab 1 exceptions ("minimum order / waiver") before calculating.'
        },
        {
          title: 'Verbal Reasoning Analytical Guide (CR & RC)',
          titleAr: 'إطار الاستدلال النقدي واستيعاب المقروء',
          body: '<b>Necessary vs Sufficient Assumption:</b> Apply the <b>Negation Test</b> to Necessary Assumptions; bridge Premises \\(\\to\\) Conclusion cleanly for Sufficient.<br><b>Causality &amp; Flaws:</b> Check alternative concurrent causes, reverse causality, base-rate size vs raw counts, and part-whole composition traps.<br><b>Reading Comprehension:</b> Map Paragraph 1 conflict + transition shifts; verify inference options locally without outside leaps.'
        }
      ]
    },
    'science': {
      title: 'EST II & ACT® Science Reference (Physics · Chemistry · Periodic Table · Biology)',
      titleAr: 'المرجع العلمي لاختبارات EST II و ACT 2 (الفيزياء · الكيمياء · الجدول الدوري · الأحياء)',
      desc: 'Authorized physical constants, Chemistry Periodic Table mass/group reference, thermodynamic/electrochemical laws, and cellular/genetic biology formulas.',
      cards: [
        {
          title: 'EST II & ACT 2 Physics Formulas & Constants',
          titleAr: 'ثوابت وقوانين الفيزياء (EST II & ACT 2)',
          body: 'Constants: \\(g = 9.8\\text{ m/s}^2\\), \\(c = 3.00\\times 10^8\\text{ m/s}\\), \\(h = 6.63\\times 10^{-34}\\text{ J}\\cdot\\text{s}\\), \\(e = 1.60\\times 10^{-19}\\text{ C}\\), \\(k_e = 8.99\\times 10^9\\text{ N}\\cdot\\text{m}^2/\\text{C}^2\\), \\(G = 6.67\\times 10^{-11}\\text{ N}\\cdot\\text{m}^2/\\text{kg}^2\\).<br>Mechanics &amp; SHM: \\(v_f^2 = v_0^2 + 2a\\Delta x\\), \\(a_c = v^2/r\\), \\(T_s = 2\\pi\\sqrt{m/k}\\), \\(T_p = 2\\pi\\sqrt{L/g}\\).<br>Waves &amp; Optics: \\(v = f\\lambda\\), \\(n_1\\sin\\theta_1 = n_2\\sin\\theta_2\\), \\(\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i}\\).<br>Circuits &amp; Fields: \\(V = IR\\), \\(P = IV = I^2 R\\), \\(F = qvB\\sin\\theta\\), \\(\\mathcal{E} = -N\\frac{\\Delta\\Phi_B}{\\Delta t}\\).'
        },
        {
          title: 'Chemistry Periodic Table Benchmarks & Trends',
          titleAr: 'مرجع الجدول الدوري والكتل المولية والتدرج الدوري',
          body: '<b>Key Molar Masses (g/mol):</b> H=1.0, He=4.0, C=12.0, N=14.0, O=16.0, F=19.0, Ne=20.2, Na=23.0, Mg=24.3, Al=27.0, Si=28.1, P=31.0, S=32.1, Cl=35.5, Ar=39.9, K=39.1, Ca=40.1, Fe=55.8, Cu=63.5, Zn=65.4, Br=79.9, Ag=107.9, I=126.9.<br><b>Groups:</b> 1 Alkali (+1), 2 Alkaline Earth (+2), 17 Halogens (-1), 18 Noble Gases (inert).<br><b>Trends (Left\\(\\to\\)Right / Bottom\\(\\to\\)Top):</b> Ionization Energy &amp; Electronegativity increase; Atomic Radius increases Left &amp; Down.<br><b>VSEPR Shapes:</b> Linear 180°, Trigonal Planar 120°, Tetrahedral 109.5°, Trigonal Pyramidal ~107°, Bent ~104.5°.'
        },
        {
          title: 'Chemistry Gases, Solutions, pH & Electrochemistry',
          titleAr: 'الغازات والمحاليل والحموضة والكهروكيميائية',
          body: 'Constants: \\(R = 0.0821\\text{ L}\\cdot\\text{atm}/(\\text{mol}\\cdot\\text{K}) = 8.314\\text{ J}/(\\text{mol}\\cdot\\text{K})\\), \\(N_A = 6.022\\times 10^{23}\\), \\(F = 96,485\\text{ C/mol}\\).<br>Laws: \\(PV = nRT\\), \\(\\frac{P_1 V_1}{T_1} = \\frac{P_2 V_2}{T_2}\\), \\(M_1 V_1 = M_2 V_2\\), STP = 22.4 L/mol (273 K, 1 atm).<br>Equilibrium &amp; Acid-Base: \\(\\Delta G^\\circ = \\Delta H^\\circ - T\\Delta S^\\circ = -RT\\ln K\\), \\(\\text{pH} = -\\log[\\text{H}^+]\\), \\(\\text{pH} + \\text{pOH} = 14\\).<br>Electrochem: \\(E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}}\\) (Anode = Oxidation, Cathode = Reduction).'
        },
        {
          title: 'EST II & ACT 2 Biology Principles (No Calculator)',
          titleAr: 'مبادئ ومعادلات الأحياء (بدون آلة حاسبة)',
          body: '<b>Cell &amp; Bioenergetics:</b> \\(\\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2 \\to 6\\text{CO}_2 + 6\\text{H}_2\\text{O} + \\sim 30\\text{–}32\\text{ ATP}\\); Calvin Cycle fixes \\(\\text{CO}_2\\) via RuBisCO.<br><b>Molecular Genetics:</b> Semiconservative 5\'\\(\\to\\)3\' synthesis; A–T (2 H-bonds), G–C (3 H-bonds); Lac operon inducible negative control.<br><b>Evolution &amp; Genetics:</b> Hardy-Weinberg \\(p+q=1\\), \\(p^2+2pq+q^2=1\\); Dihybrid phenotypic ratio \\(9:3:3:1\\); Meiosis I halves ploidy (\\(2n\\to n\\)).<br><b>Ecology:</b> ~10% energy transfer per trophic level; Logistic growth \\(\\frac{dN}{dt} = rN\\left(1 - \\frac{N}{K}\\right)\\).'
        }
      ]
    },
    'periodic': {
      title: 'Official Periodic Table of the Elements (IUPAC Z = 1–118)',
      titleAr: 'الجدول الدوري الرسمي للعناصر الكيميائية (الأعداد والكتل الذرية)',
      desc: 'Standard IUPAC Periodic Table (Groups 1–18, Periods 1–7, Lanthanides & Actinides) with atomic numbers and standard atomic weights.',
      cards: [
        {
          title: 'Interactive 18-Column Periodic Table (Periods 1–7)',
          titleAr: 'الجدول الدوري الكامل (١٨ مجموعة · ٧ دورات)',
          fullWidth: true,
          body: '<div id="csPeriodicGridMount" class="cs-pt-wrap" data-pt="1"></div>'
        },
        {
          title: 'Key Chemical Constants & Solubility Highlights',
          titleAr: 'الثوابت الكيميائية القياسية وقواعد الذوبانية',
          body: 'Gas Constant: \\(R = 0.0821\\text{ L}\\cdot\\text{atm}/(\\text{mol}\\cdot\\text{K}) = 8.314\\text{ J}/(\\text{mol}\\cdot\\text{K})\\)<br>Avogadro: \\(N_A = 6.022\\times 10^{23}\\text{ mol}^{-1}\\) · Faraday: \\(F = 96,485\\text{ C/mol}\\)<br>STP Ideal Gas: \\(22.4\\text{ L/mol}\\) at \\(273.15\\text{ K}, 1.00\\text{ atm}\\) · \\(K_w = 1.0\\times 10^{-14}\\) (25°C)<br>Always soluble salts: Group 1 (\\(\\text{Li}^+, \\text{Na}^+, \\text{K}^+\\)), \\(\\text{NH}_4^+\\), \\(\\text{NO}_3^-\\), \\(\\text{CH}_3\\text{COO}^-\\).'
        }
      ]
    },
    step: {
      title: 'ETEC / Qiyas STEP — Official Blueprint, CEFR & Grammar Reference',
      titleAr: 'مرجع اختبار كفايات اللغة الإنجليزية STEP (الأوزان، CEFR، والقواعد)',
      sections: [
        { heading: '1. Official ETEC STEP Blueprint (100 MCQs · 165 min · 0–100)', items: [
          ['Reading Comprehension', '40% (40 Qs) · Main idea, title, tone, vocab-in-context, referents, inference, tables'],
          ['Structure & Grammar', '30% (30 Qs) · Verb tenses, conditionals, passive, S-V concord, clauses, gerunds, prepositions'],
          ['Listening Comprehension', '20% (20 Qs) · Short dialogues (idioms/Speaker 2), announcements, schedules, mini-lectures'],
          ['Compositional Analysis', '10% (10 Qs) · Punctuation (IC; however, IC.), capitals, error ID, transitions, paragraph unity']
        ]},
        { heading: '2. Score-to-CEFR Concordance & Policy (3-Year Validity)', items: [
          ['CEFR A2 (Elementary)', '40 – 51 / 100 · Foundation & basic intake'],
          ['CEFR B1 (Intermediate)', '52 – 67 / 100 · Direct undergraduate & prep-year placement'],
          ['CEFR B2 (Upper-Int.)', '68 – 82 / 100 · STEM/Medical exemptions & graduate entry'],
          ['CEFR C1 (Advanced)', '83 – 100 / 100 · Scholarships & honors · Zero negative marking']
        ]}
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
    'edexcel-4ma1-f': 'cambridge', 'edexcel-4ma1-h': 'cambridge', 'edexcel-4xma1': 'cambridge', 'edexcel-4mb1': 'cambridge',
    addmath: 'addmath', 'edexcel-4pm1': 'addmath',
    aslevel: 'alevel', a2level: 'alevel',
    'alevel-p1': 'alevel', 'alevel-p2': 'alevel', 'alevel-p3': 'alevel',
    'alevel-m': 'alevel', 'alevel-s1': 'alevel', 'alevel-s2': 'alevel',
    ibsl: 'alevel', ibhl: 'alevel',
    'ib-myp': 'alevel', 'ib-aa-sl': 'alevel', 'ib-ai-sl': 'alevel',
    'ib-aa-hl': 'alevel', 'ib-ai-hl': 'alevel', 'ib-hl-p3': 'alevel',
    qudrat: 'qudrat', qudratv: 'qudrat', tahsili: 'qudrat', tahphys: 'qudrat', tahchem: 'qudrat', tahbio: 'qudrat', pgat: 'qudrat', pgatv: 'qudrat', gaten: 'qudrat',
    apab: 'ap', apbc: 'ap', appc: 'ap', apstats: 'ap', calculus: 'ap',
    apchem: 'periodic', apbio: 'science', apphys1: 'science', apphys2: 'science', apphyscm: 'science', apphyscem: 'science',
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
  function _buildPeriodicGridHtml() {
    var html = '<style>.cs-pt-scroll{overflow-x:auto;direction:ltr}.cs-pt-grid{display:grid;grid-template-columns:repeat(18,minmax(36px,1fr));gap:2px;min-width:680px;font-family:system-ui,sans-serif}.cs-pt-cell{border:1px solid rgba(15,23,42,.14);border-radius:4px;padding:2px;text-align:center;line-height:1.08;font-size:9px}.cs-pt-cell b{display:block;font-size:11px;font-weight:800}.cs-pt-z{display:block;font-size:7.5px;opacity:.78;text-align:left}.cs-pt-m{display:block;font-size:7px;opacity:.8}.cs-pt-gap{grid-column:1 / -1;height:6px}.cs-pt-legend{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;font-size:10px;direction:ltr}.cs-pt-leg{padding:2px 6px;border-radius:4px;border:1px solid rgba(15,23,42,.12);font-weight:600}</style>';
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
        if (!el) {
          html += '<div></div>';
          continue;
        }
        var pal = PT_CAT_COLORS[el[6]] || ['#f8fafc', '#0f172a'];
        html += '<div class="cs-pt-cell" title="' + el[2] + ' (Z=' + el[0] + ', ' + el[3] + ')" style="background:' + pal[0] + ';color:' + pal[1] + '"><span class="cs-pt-z">' + el[0] + '</span><b>' + el[1] + '</b><span class="cs-pt-m">' + el[3] + '</span></div>';
      }
    }
    html += '</div></div>';
    html += '<div class="cs-pt-legend"><span class="cs-pt-leg" style="background:#fef3c7;color:#92400e">Alkali Metals (Grp 1)</span><span class="cs-pt-leg" style="background:#ffedd5;color:#9a3412">Alkaline Earth (Grp 2)</span><span class="cs-pt-leg" style="background:#e0f2fe;color:#075985">Transition Metals</span><span class="cs-pt-leg" style="background:#dcfce7;color:#166534">Metalloids</span><span class="cs-pt-leg" style="background:#dbeafe;color:#1e40af">Nonmetals</span><span class="cs-pt-leg" style="background:#fce7f3;color:#9d174d">Halogens (Grp 17)</span><span class="cs-pt-leg" style="background:#ede9fe;color:#5b21b6">Noble Gases (Grp 18)</span><span class="cs-pt-leg" style="background:#ccfbf1;color:#115e59">Lanthanides (57–71)</span><span class="cs-pt-leg" style="background:#fee2e2;color:#991b1b">Actinides (89–103)</span></div>';
    return html;
  }
  function _renderPeriodicTable(mountEl) {
    if (!mountEl) return;
    mountEl.innerHTML = _buildPeriodicGridHtml();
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
      var isAr = (window.i18n && typeof window.i18n.getLocale === 'function' && window.i18n.getLocale() === 'ar') || (document.documentElement && document.documentElement.dir === 'rtl');
      if(titleEl){
        var fullTitle = isAr && cur.titleAr ? cur.titleAr : cur.title;
        titleEl.textContent = fullTitle.length > 34 ? (fullTitle.slice(0, 33) + '…') : fullTitle;
      }
      var h = '';
      cur.cards.forEach(function(c){
        var cardTitle = isAr && c.titleAr ? c.titleAr : c.title;
        h += '<div class="fcard">'
          + '<div class="ft">' + cardTitle + '</div>'
          + '<div class="fsb-card-body">' + c.body + '</div>'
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
        var bodyTrack = document.body && document.body.getAttribute('data-track');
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
        var closeBtn = overlay.querySelector('.formula-close');
        if(closeBtn && typeof closeBtn.focus === 'function'){
          try { closeBtn.focus({ preventScroll: true }); } catch(_) { closeBtn.focus(); }
        }
      }, 20);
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
    setTab: function(tabKey, btn){
      if(!FORMULA_DATA[tabKey]) tabKey = 'sat';
      CSFormula.activeTab = tabKey;
      document.querySelectorAll('.formula-tab-pill').forEach(function(p){
        var isActive = p.getAttribute('data-curriculum') === tabKey;
        p.classList.toggle('active', isActive);
        p.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
      CSFormula.render();
    },
    render: function(){
      var body = document.getElementById('formulaBody');
      if(!body) return;
      var cur = FORMULA_DATA[CSFormula.activeTab];
      if(!cur) return;

      var isAr = (window.i18n && typeof window.i18n.getLocale === 'function' && window.i18n.getLocale() === 'ar') || (document.documentElement && document.documentElement.dir === 'rtl');
      var h = '<div class="formula-sheet-header">'
        + '<h4 class="formula-sheet-title">' + (isAr && cur.titleAr ? cur.titleAr : cur.title) + '</h4>'
        + '<p class="formula-sheet-desc">' + cur.desc + '</p>'
        + '</div>'
        + '<div class="formula-cards-grid">';

      cur.cards.forEach(function(c){
        h += '<div class="formula-card"' + (c.fullWidth ? ' style="grid-column:1 / -1"' : '') + '>'
          + '<div class="formula-card-head">'
          + '<h5>' + c.title + '</h5>'
          + '<span class="formula-card-head-ar" dir="rtl">' + (c.titleAr || '') + '</span>'
          + '</div>'
          + '<div class="formula-card-content">' + c.body + '</div>'
          + '</div>';
      });
      h += '</div>';

      body.innerHTML = h;
      var ptMount = body.querySelector('#csPeriodicGridMount');
      if(ptMount) _renderPeriodicTable(ptMount);
      _typesetFormulaMath(body);
    },
    printActiveTab: function(opts){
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
      var isAr = (window.i18n && typeof window.i18n.getLocale === 'function' && window.i18n.getLocale() === 'ar') || (document.documentElement && document.documentElement.dir === 'rtl');
      var title = (isAr && cur.titleAr) ? cur.titleAr : cur.title;
      var cardsHtml = cur.cards.map(function(c){
        var bodyHtml = String(c.body || '').indexOf('csPeriodicGridMount') >= 0 ? _buildPeriodicGridHtml() : c.body;
        return '<div class="fpc-card"' + (c.fullWidth ? ' style="grid-column:1 / -1"' : '') + '><div class="fpc-head"><h3>' + c.title + '</h3>' + (c.titleAr ? '<span dir="rtl">' + c.titleAr + '</span>' : '') + '</div><div class="fpc-body">' + bodyHtml + '</div></div>';
      }).join('');
      var origin = (window.location && window.location.origin) || '';
      var html = '<!DOCTYPE html><html lang="' + (isAr ? 'ar' : 'en') + '" dir="' + (isAr ? 'rtl' : 'ltr') + '"><head><meta charset="utf-8">'
        + '<title>ClipSAT Reference Sheet — ' + title + '</title>'
        + '<link rel="stylesheet" href="' + origin + '/vendor/katex/katex.min.css">'
        + '<script defer src="' + origin + '/vendor/katex/katex.min.js"><\/script>'
        + '<script defer src="' + origin + '/vendor/katex/contrib/auto-render.min.js"><\/script>'
        + '<style>@page{margin:14mm}body{font-family:Georgia,system-ui,sans-serif;color:#0f172a;background:#fff;margin:0;padding:12px}.sr-only,.katex-mathml{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}h1{font-size:16pt;margin:0 0 4px;color:#132746}p.sub{margin:0 0 12px;color:#475569;font-size:9.5pt}.hdr{border-bottom:2px solid #132746;padding-bottom:8px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:baseline}.brand{font-weight:800;color:#B8801F;font-size:10pt}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.fpc-card{border:1px solid #cbd5e1;border-radius:8px;padding:10px 12px;break-inside:avoid}.fpc-head{display:flex;justify-content:space-between;gap:8px;border-bottom:1px solid #e2e8f0;padding-bottom:4px;margin-bottom:6px;font-weight:700;font-size:10pt;color:#132746}.fpc-head h3{margin:0;font-size:10pt}.fpc-body{font-size:9pt;line-height:1.5}.fpc-body .katex{direction:ltr;unicode-bidi:isolate}@media print{.noprint,.no-print{display:none!important}}@media(max-width:640px){.grid{grid-template-columns:1fr}}</style>'
        + '</head><body><div class="hdr"><div><h1>' + title + '</h1><p class="sub">' + cur.desc + '</p></div><span class="brand">ClipSAT · Mr. Mohamed Abdallah</span></div>'
        + '<div class="grid">' + cardsHtml + '</div>'
        + '<script>(function(){var f=false;function p(){if(f)return;f=true;try{if(window.renderMathInElement)renderMathInElement(document.body,{delimiters:[{left:\'$$\',right:\'$$\',display:true},{left:\'\\\\[\',right:\'\\\\]\',display:true},{left:\'\\\\(\',right:\'\\\\)\',display:false}],ignoredClasses:[\'katex\',\'katex-display\',\'katex-html\',\'katex-mathml\',\'sr-only\'],output:\'html\',throwOnError:false});}catch(e){}var r=(document.fonts&&document.fonts.ready)?document.fonts.ready:Promise.resolve();r.then(function(){setTimeout(function(){try{window.print();}catch(_){}},120);});}window.addEventListener("load",function(){setTimeout(p,200);});})();<\/script>'
        + '</body></html>';
      if(window.ClipSATNative && typeof window.ClipSATNative.printHtmlDocument === 'function'){
        window.ClipSATNative.printHtmlDocument('ClipSAT Reference Sheet — ' + title, html.replace(/<script>\(function\(\)\{[\s\S]*?<\/script>/g, ''));
        return;
      }
      var blobUrl = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
      var win = window.open(blobUrl, '_blank');
      if(!win){ alert(isAr ? 'يرجى السماح بالنوافذ المنبثقة لطباعة ورقة المراجعة.' : 'Please allow pop-ups to print the reference sheet.'); }
      setTimeout(function(){ try { URL.revokeObjectURL(blobUrl); } catch(_e){} }, 60000);
    }
  };

  window.CSFormula = CSFormula;
  window.openFormulaModal = CSFormula.open;
  window.closeFormulaModal = CSFormula.close;
})();
