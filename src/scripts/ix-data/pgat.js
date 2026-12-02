/* Interactive Practice data for /pgat/ - 80 bilingual Saudi PGAT (قدرات الجامعيين) activities across all 8 chapters. */
(window.__ixData = window.__ixData || []).push(function (D) {
D["pgat-about"] = [
  {
    "t": "qc",
    "ti": "PGAT Exam Delivery Format",
    "ti_ar": "نظام تقديم قدرات الجامعيين",
    "q": "How is the Saudi ETEC / Qiyas Post-Graduate General Aptitude Test (PGAT) administered at Qiyas centers?",
    "q_ar": "كيف يُعقد اختبار القدرات العامة للجامعيين في المركز الوطني للقياس؟",
    "o": [
      "Digital CBT · 6 locked timed sections · No calculator",
      "Paper booklet only · 2 sections · Scientific calculator allowed",
      "Open-book take-home exam · Graphing calculator required",
      "Single 4-hour free-response oral defense"
    ],
    "o_ar": [
      "محوسب فقط · ٦ أقسام مقفلة زمنياً · بدون حاسبة",
      "ورقي فقط · قسمان · حاسبة علمية مسموحة",
      "اختبار منزلي مفتوح · حاسبة بيانية مطلوبة",
      "اختبار شفهي من ٤ ساعات"
    ],
    "a": 0,
    "ex": "Saudi PGAT runs exclusively via Digital CBT with timed locked sections and strictly no calculator.",
    "ex_ar": "يُقدّم اختبار قدرات الجامعيين محوسباً فقط في مقرات قياس ضمن أقسام زمنية مقفلة وبمنع الحاسبة."
  },
  {
    "t": "qc",
    "ti": "Unique Analytical Components of PGAT",
    "ti_ar": "المحاور المميزة لقدرات الجامعيين",
    "q": "Which combination of modules differentiates PGAT from high-school Qudrat?",
    "q_ar": "ما المجموعة التي تميز قدرات الجامعيين عن قدرات المرحلة الثانوية؟",
    "o": [
      "Logical syllogisms, Number matrices, Critical deduction & Spatial cube shapes",
      "Multivariable surface integrals and Fourier transforms",
      "Only linear equations and basic perimeter formulas",
      "Computer coding syntax in Java and Python"
    ],
    "o_ar": [
      "القياس المنطقي، مصفوفات الأعداد، الاستدلال النقدي، والأشكال والمكعبات المكانية",
      "التكاملات المتعددة وتحويلات فورييه",
      "المعادلات الخطية ومحيط الأشكال فقط",
      "كتابة أكواد برمجية بلغة جافا"
    ],
    "a": 0,
    "ex": "Graduate Qiyas tests formal logic, sequences/matrices, critical inference, and spatial shapes alongside quantitative math.",
    "ex_ar": "يضيف قدرات الجامعيين المنطق والاستدلال، المصفوفات والمتتابعات، والقدرة المكانية بشكل موسع."
  },
  {
    "t": "tf",
    "ti": "PGAT CBT Rules Check",
    "ti_ar": "صح أم خطأ في ضوابط الاختبار المحوسب",
    "items": [
      {
        "s": "Wrong answers trigger a -0.25 penalty on PGAT.",
        "a": false
      },
      {
        "s": "Sections lock automatically when their ~25-min timer expires.",
        "a": true
      },
      {
        "s": "Physical handheld calculators are prohibited.",
        "a": true
      }
    ],
    "items_ar": [
      {
        "s": "تُخصم ربع درجة على الإجابة الخاطئة في قياس.",
        "a": false
      },
      {
        "s": "يُغلق القسم المحوسب تلقائياً عند انتهاء مؤقته دون رجوع.",
        "a": true
      },
      {
        "s": "الآلة الحاسبة ممنوعة تماماً في قاعة قياس.",
        "a": true
      }
    ],
    "ex": "Zero guessing penalty exists in Qiyas, calculators are banned, and CBT sections are strictly time-locked.",
    "ex_ar": "لا يوجد خصم على الخطأ، والآلة الحاسبة ممنوعة، وكل قسم محوسب مغلق بزمنه."
  },
  {
    "t": "num",
    "ti": "Time Per Item Budget",
    "ti_ar": "معدل الثواني لكل سؤال",
    "q": "In a 25-minute PGAT section containing 24 questions, how many seconds per question is your budget (rounded to nearest integer)?",
    "q_ar": "في قسم مدته ٢٥ دقيقة يحتوي على ٢٤ سؤالاً، كم ثانية تُخصص تقريباً لكل سؤال (لأقرب عدد صحيح)؟",
    "a": 63,
    "tol": 2,
    "h": "Convert 25 × 60 = 1500 seconds and divide by 24.",
    "h_ar": "حوّل ٢٥ دقيقة إلى ١٥٠٠ ثانية ثم اقسم على ٢٤.",
    "ex": "1500 / 24 = 62.5 ≈ 63 seconds/question.",
    "ex_ar": "١٥٠٠ ÷ ٢٤ = ٦٢٫٥ أي نحو ٦٣ ثانية."
  },
  {
    "t": "num",
    "ti": "Elimination Expected Value",
    "ti_ar": "العائد المتوقع لاستبعاد الخيارات",
    "q": "By ruling out 2 impossible options across 6 remaining items, how many expected points do you gain (as a decimal like 3)?",
    "q_ar": "عند استبعاد خيارين مستحيلين في ٦ أسئلة مؤجلة، كم نقطة متوقعة تحصد من الخيارين الباقيين لكل سؤال؟",
    "a": 3,
    "tol": 0,
    "h": "With 2 options remaining, probability per item is 0.5.",
    "h_ar": "احتمال الصحة من خيارين يساوي ٠٫٥.",
    "ex": "6 × 0.5 = 3 expected correct items.",
    "ex_ar": "٦ × ٠٫٥ = ٣ إجابات متوقعة."
  },
  {
    "t": "num",
    "ti": "Scale Score Gain",
    "ti_ar": "الزيادة على مقياس الـ ١٠٠ درجة",
    "q": "On scale formula S = 50 + 50r, improving accuracy from 0.60 to 0.80 adds how many points?",
    "q_ar": "في معادلة المقياس S = 50 + 50r، ارتفاع الدقة من ٠٫٦٠ إلى ٠٫٨٠ يضيف كم نقطة؟",
    "a": 10,
    "tol": 0,
    "h": "Multiply Δr = 0.20 by 50.",
    "h_ar": "اضرب التغير في الدقة ٠٫٢٠ في ٥٠.",
    "ex": "50 × 0.20 = 10 scale points.",
    "ex_ar": "الناتج ١٠ درجات موزونة."
  },
  {
    "t": "mt",
    "ti": "Matching: Four-Pass PGAT Strategy",
    "ti_ar": "مطابقة: استراتيجية المسح الرباعي",
    "p": [
      {
        "l": "Pass 1 (<35s)",
        "r": "Mental arithmetic & instant patterns"
      },
      {
        "l": "Pass 2 (Flagged)",
        "r": "Algebra setups & work-rate equations"
      },
      {
        "l": "Pass 3 (Heavy Visuals)",
        "r": "3D cube nets & multi-row tables"
      },
      {
        "l": "Pass 4 (Final 90s)",
        "r": "Elimination guesses on empty bubbles"
      }
    ],
    "p_ar": [
      {
        "l": "الجولة الأولى (< ٣٥ ث)",
        "r": "الحساب الذهني والأنماط المباشرة"
      },
      {
        "l": "الجولة الثانية (المعلّمة)",
        "r": "معادلات الجبر ومعدلات الإنجاز"
      },
      {
        "l": "الجولة الثالثة (الرسوم)",
        "r": "شبكات المكعب والجداول الكثيفة"
      },
      {
        "l": "الدقيقة الأخيرة",
        "r": "استبعاد الخيارات وعدم ترك فراغ"
      }
    ]
  },
  {
    "t": "cat",
    "ti": "Categorize: PGAT Section Policy",
    "ti_ar": "تصنيف سياسات الاختبار المحوسب",
    "q": "Classify each practice as Recommended or Counterproductive during PGAT:",
    "q_ar": "صنّف كل سلوك أثناء اختبار قياس إلى مفيد أو مضر:",
    "categories": [
      "Recommended",
      "Counterproductive"
    ],
    "categories_ar": [
      "سلوك مفيد",
      "سلوك مضر"
    ],
    "items": [
      {
        "s": "Flagging a 3D spatial puzzle after 45s",
        "cat": 0
      },
      {
        "s": "Leaving the last 3 items blank to avoid error",
        "cat": 1
      },
      {
        "s": "Testing 0, -1, 1/2 in Variable Comparisons",
        "cat": 0
      },
      {
        "s": "Spending 4 minutes forcing one algebra item",
        "cat": 1
      }
    ],
    "items_ar": [
      {
        "s": "وضع علامة تمييز لمسألة مكعب معقدة بعد ٤٥ ثانية",
        "cat": 0
      },
      {
        "s": "ترك آخر ٣ أسئلة فارغة خشية الخصم",
        "cat": 1
      },
      {
        "s": "تعويض قيم كسرية وسالبة في المقارنات",
        "cat": 0
      },
      {
        "s": "استهلاك ٤ دقائق في سؤال جبري واحد",
        "cat": 1
      }
    ],
    "ex": "Never leave blank items or burn 4 minutes on one question in a time-locked section.",
    "ex_ar": "تجنب هدر الوقت أو ترك الأسئلة دون إجابة في الأقسام المقفلة."
  },
  {
    "t": "ord",
    "ti": "Order: Section Review Priority",
    "ti_ar": "ترتيب أولويات إنهاء القسم المحوسب",
    "q": "Arrange the optimal sequence from first minute to section lock:",
    "q_ar": "رتّب أولويات إدارة الوقت من الدقيقة الأولى حتى قفل القسم:",
    "items": [
      "Sweep fast mental arithmetic & comparison wins",
      "Solve flagged medium algebra and logic items",
      "Tackle multi-part tables and unfolded cube nets",
      "Fill every remaining item via option elimination"
    ],
    "items_ar": [
      "حصد المسائل الذهنية والمقارنات السريعة أولاً",
      "حل أسئلة الجبر والمنطق المؤجلة",
      "معالجة الجداول الكبيرة وشبكات المكعب",
      "تعبئة أي فراغ متبقٍ بالاستبعاد المنطقي"
    ],
    "ex": "Fast wins secure baseline points cleanly before heavy deductive puzzles.",
    "ex_ar": "جمع النقاط السريعة أولاً يحمي درجاتك قبل مسائل التحليل الطويلة."
  },
  {
    "t": "num",
    "ti": "Admissions Target Benchmark",
    "ti_ar": "الهدف التنافسي للدراسات العليا",
    "q": "In a 120-item model S = 50 + 50(k/120), how many total correct responses k achieve a target score of 90?",
    "q_ar": "في نموذج ١٢٠ سؤالاً بالصيغة S = 50 + 50(k/120)، كم إجابة صحيحة k تحقق درجة ٩٠؟",
    "a": 96,
    "tol": 0,
    "h": "Set k/120 = 40/50 = 0.80.",
    "h_ar": "اجعل نسبة الصحة ٤٠/٥٠ أي ٨٠٪.",
    "ex": "0.80 × 120 = 96 correct responses.",
    "ex_ar": "٠٫٨٠ × ١٢٠ = ٩٦ إجابة صحيحة."
  }
];

D["pgat-arithmetic-ratios"] = [
  {
    "t": "num",
    "ti": "Reverse 15% VAT Recovery",
    "ti_ar": "استرداد السعر الأصلي قبل الضريبة ١٥٪",
    "q": "An official fee including 15% VAT totals 3,450 SAR. What was the base price in SAR before VAT?",
    "q_ar": "بلغت تكلفة خدمة شاملاً ضريبة القيمة المضافة ١٥٪ مبلغ ٣٤٥٠ ريالاً. ما السعر الأصلي بالريال قبل الضريبة؟",
    "a": 3000,
    "tol": 0,
    "h": "Divide 3450 by 1.15.",
    "h_ar": "اقسم ٣٤٥٠ على ١٫١٥.",
    "ex": "3450 / 1.15 = 3,000 SAR.",
    "ex_ar": "السعر قبل الضريبة ٣٠٠٠ ريال."
  },
  {
    "t": "num",
    "ti": "Successive Percentage Change",
    "ti_ar": "صافي التغير المئوي المتعاقب",
    "q": "If a fellowship stipend grows 20% in Year 1 and is trimmed 10% in Year 2, what is the net % change (integer)?",
    "q_ar": "ارتفع مخصص باحث بنسبة ٢٠٪ ثم انخفض بنسبة ١٠٪. ما صافي التغير المئوي الإجمالي؟",
    "a": 8,
    "tol": 0,
    "h": "Compute 1.20 × 0.90 = 1.08.",
    "h_ar": "اضرب ١٫٢٠ × ٠٫٩٠.",
    "ex": "Net factor 1.08 means +8%.",
    "ex_ar": "المعامل ١٫٠٨ يعني زيادة ٨٪."
  },
  {
    "t": "num",
    "ti": "Harmonic Mean Round-Trip Speed",
    "ti_ar": "متوسط السرعة التوافقي",
    "q": "A courier drives at 60 km/h outbound and returns the same distance at 120 km/h. What is the overall average speed (km/h)?",
    "q_ar": "سار سائق بسرعة ٦٠ كم/س ذهاباً وعاد نفس المسافة بسرعة ١٢٠ كم/س. أوجد السرعة المتوسطة بالكم/س.",
    "a": 80,
    "tol": 0,
    "h": "Use 2·v1·v2 / (v1 + v2).",
    "h_ar": "طبّق قانون ٢ × ع١ × ع٢ / (ع١ + ع٢).",
    "ex": "2(60)(120) / 180 = 80 km/h.",
    "ex_ar": "السرعة المتوسطة ٨٠ كم/س."
  },
  {
    "t": "num",
    "ti": "Alligation Solution Mixing",
    "ti_ar": "مسألة الخلط بالميزان المرجح",
    "q": "How many liters of 50% acid must be mixed with 18 liters of 20% acid to obtain a 32% mixture?",
    "q_ar": "كم لتراً من حمض تركيزه ٥٠٪ يجب خلطها مع ١٨ لتراً من تركيز ٢٠٪ للحصول على مزيج ٣٢٪؟",
    "a": 12,
    "tol": 0,
    "h": "Use gap ratio (32 - 20) : (50 - 32) = 12 : 18 = 2 : 3.",
    "h_ar": "نسبة الأحجام هي (٣٢-٢٠) : (٥٠-٣٢) أي ١٢ : ١٨ = ٢ : ٣.",
    "ex": "3 parts = 18 L (6 L/part), so 2 parts = 12 liters.",
    "ex_ar": "٣ أجزاء تعادل ١٨ لتراً (الجزء = ٦)، فالمطلوب جزآن = ١٢ لتراً."
  },
  {
    "t": "num",
    "ti": "Combined Pipe Filling Time",
    "ti_ar": "زمن امتلاء الخزان بالمضختين",
    "q": "Inlet pipe A fills a tank in 12 hours and pipe B in 24 hours. Together, how many hours do they take?",
    "q_ar": "تملأ الحنفية الأولى خزاناً في ١٢ ساعة والثانية في ٢٤ ساعة. في كم ساعة تملآنه معاً؟",
    "a": 8,
    "tol": 0,
    "h": "Apply ab / (a + b).",
    "h_ar": "استخدم حاصل ضربهما على مجموعهما.",
    "ex": "(12 × 24) / 36 = 8 hours.",
    "ex_ar": "الزمن المشترك ٨ ساعات."
  },
  {
    "t": "qc",
    "ti": "Profit Sharing Ratio",
    "ti_ar": "تقسيم أرباح الشراكة",
    "q": "Three partners contribute 30k, 45k, and 75k SAR toward a profit of 50,000 SAR. What is the largest partner share?",
    "q_ar": "اشترك ثلاثة بـ ٣٠ و٤٥ و٧٥ ألف ريال وحققوا ربحاً ٥٠ ألف ريال. ما نصيب الشريك الأكبر؟",
    "o": [
      "25,000 SAR",
      "20,000 SAR",
      "15,000 SAR",
      "30,000 SAR"
    ],
    "o_ar": [
      "٢٥٬٠٠٠ ريال",
      "٢٠٬٠٠٠ ريال",
      "١٥٬٠٠٠ ريال",
      "٣٠٬٠٠٠ ريال"
    ],
    "a": 0,
    "ex": "Simplify 30:45:75 by 15 -> 2:3:5 (10 parts total -> 5/10 = 50% of 50k = 25,000 SAR).",
    "ex_ar": "بتبسيط النسب إلى ٢:٣:٥ يمتلك الأكبر ٥ من ١٠ أي نصف الربح = ٢٥ ألف ريال."
  },
  {
    "t": "tf",
    "ti": "Mental Percent & Rate Facts",
    "ti_ar": "صح أم خطأ في النسب والمعدلات",
    "items": [
      {
        "s": "1/8 is identically equal to 12.5%.",
        "a": true
      },
      {
        "s": "Adding 25% then subtracting 25% restores the original value.",
        "a": false
      },
      {
        "s": "Doubling work rate cuts completion time in half.",
        "a": true
      }
    ],
    "items_ar": [
      {
        "s": "الكسر ١/٨ يساوي ١٢٫٥٪ بالضبط.",
        "a": true
      },
      {
        "s": "الزيادة ٢٥٪ ثم الخصم ٢٥٪ يعيدان السعر الأصلي.",
        "a": false
      },
      {
        "s": "مضاعفة سرعة الإنجاز تختصر الزمن إلى النصف.",
        "a": true
      }
    ],
    "ex": "+25% then -25% drops net value by 6.25%.",
    "ex_ar": "الزيادة ٢٥٪ ثم النقص ٢٥٪ تخسر ٦٫٢٥٪."
  },
  {
    "t": "mt",
    "ti": "Matching: Benchmark Fractions",
    "ti_ar": "مطابقة: الكسور والنسب المئوية الشهيرة",
    "p": [
      {
        "l": "1 / 6",
        "r": "16.67%"
      },
      {
        "l": "1 / 7",
        "r": "14.29%"
      },
      {
        "l": "1 / 8",
        "r": "12.5%"
      },
      {
        "l": "1 / 12",
        "r": "8.33%"
      }
    ],
    "p_ar": [
      {
        "l": "١ / ٦",
        "r": "١٦٫٦٧٪"
      },
      {
        "l": "١ / ٧",
        "r": "١٤٫٢٩٪"
      },
      {
        "l": "١ / ٨",
        "r": "١٢٫٥٪"
      },
      {
        "l": "١ / ١٢",
        "r": "٨٫٣٣٪"
      }
    ]
  },
  {
    "t": "cat",
    "ti": "Classify: Increase vs Decrease Net Effect",
    "ti_ar": "تصنيف صافي التغير المئوي",
    "q": "Classify each two-step percentage change by net direction:",
    "q_ar": "صنّف كل تغير متعاقب إلى زيادة صافية أو نقصان صافٍ أو ثبات:",
    "categories": [
      "Net Gain (>0)",
      "Zero Net Change (=0)",
      "Net Loss (<0)"
    ],
    "categories_ar": [
      "زيادة صافية",
      "بدون تغير",
      "نقصان صافٍ"
    ],
    "items": [
      {
        "s": "+25% then -20%",
        "cat": 1
      },
      {
        "s": "+30% then -20%",
        "cat": 0
      },
      {
        "s": "+20% then -20%",
        "cat": 2
      },
      {
        "s": "+50% then -50%",
        "cat": 2
      }
    ],
    "items_ar": [
      {
        "s": "زيادة ٢٥٪ ثم خصم ٢٠٪",
        "cat": 1
      },
      {
        "s": "زيادة ٣٠٪ ثم خصم ٢٠٪",
        "cat": 0
      },
      {
        "s": "زيادة ٢٠٪ ثم خصم ٢٠٪",
        "cat": 2
      },
      {
        "s": "زيادة ٥٠٪ ثم خصم ٥٠٪",
        "cat": 2
      }
    ],
    "ex": "Check multipliers: 1.25×0.8=1.00, 1.3×0.8=1.04, 1.2×0.8=0.96, 1.5×0.5=0.75.",
    "ex_ar": "نختبر حاصل ضرب المعاملات المئوية لتحديد الصافي."
  },
  {
    "t": "ord",
    "ti": "Order: Fractions From Smallest to Largest",
    "ti_ar": "ترتيب الكسور تصاعدياً ذهنياً",
    "q": "Arrange these fractions in ascending order:",
    "q_ar": "رتّب الكسور التالية من الأصغر إلى الأكبر:",
    "items": [
      "3 / 8 (0.375)",
      "2 / 5 (0.400)",
      "5 / 12 (0.417)",
      "4 / 9 (0.444)"
    ],
    "items_ar": [
      "٣ / ٨ (٠٫٣٧٥)",
      "٢ / ٥ (٠٫٤٠٠)",
      "٥ / ١٢ (٠٫٤١٧)",
      "٤ / ٩ (٠٫٤٤٤)"
    ],
    "ex": "Cross-multiplication or benchmark decimals place 3/8 < 2/5 < 5/12 < 4/9 cleanly.",
    "ex_ar": "بالتقريب العشري السريع يظهر الترتيب الصحيح مباشرة."
  }
];

D["pgat-algebra-equations"] = [
  {
    "t": "num",
    "ti": "Symmetric Reciprocal Identity",
    "ti_ar": "متطابقة المقلوب الجبرية",
    "q": "If \\(x + \\frac{1}{x} = 6\\), calculate \\(x^2 + \\frac{1}{x^2}\\).",
    "q_ar": "إذا كان \\(x + \\frac{1}{x} = 6\\)، فأوجد قيمة \\(x^2 + \\frac{1}{x^2}\\).",
    "a": 34,
    "tol": 0,
    "h": "Square both sides and subtract 2.",
    "h_ar": "ربّع الطرفين ثم اطرح ٢.",
    "ex": "6² - 2 = 36 - 2 = 34.",
    "ex_ar": "٣٦ − ٢ = ٣٤."
  },
  {
    "t": "num",
    "ti": "Exponent Common Factor Division",
    "ti_ar": "اختصار القوى بسحب العامل المشترك",
    "q": "Evaluate \\(\\frac{5^{13} - 5^{12}}{4 \\cdot 5^{10}}\\) as an integer.",
    "q_ar": "احسب قيمة الكسر \\(\\frac{5^{13} - 5^{12}}{4 \\cdot 5^{10}}\\) كعدد صحيح.",
    "a": 25,
    "tol": 0,
    "h": "Factor out 5¹² in the numerator.",
    "h_ar": "اسحب ٥ أس ١٢ من البسط.",
    "ex": "5¹²(4)/(4·5¹⁰) = 5² = 25.",
    "ex_ar": "٥² = ٢٥."
  },
  {
    "t": "num",
    "ti": "Conjugate Rationalization Numerator",
    "ti_ar": "إنطاق المقام بالمرافق الجذري",
    "q": "Write \\(\\frac{20}{\\sqrt{11} - \\sqrt{6}}\\) in form \\(k(\\sqrt{11} + \\sqrt{6})\\). What integer is \\(k\\)?",
    "q_ar": "اكتب \\(\\frac{20}{\\sqrt{11} - \\sqrt{6}}\\) في صورة \\(k(\\sqrt{11} + \\sqrt{6})\\). ما قيمة العدد الصحيح \\(k\\)؟",
    "a": 4,
    "tol": 0,
    "h": "Denominator (11 - 6) = 5.",
    "h_ar": "المقام بعد الضرب بالمرافق يساوي ١١ - ٦ = ٥.",
    "ex": "20 / 5 = 4.",
    "ex_ar": "٢٠ ÷ ٥ = ٤."
  },
  {
    "t": "num",
    "ti": "Exponential Base Matching",
    "ti_ar": "توحيد الأساسات الأسية",
    "q": "Solve for \\(x\\): \\(16^{x - 1} = 8^{x + 2}\\).",
    "q_ar": "أوجد قيمة \\(x\\) التي تحقق المعادلة \\(16^{x - 1} = 8^{x + 2}\\).",
    "a": 10,
    "tol": 0,
    "h": "Rewrite 16 as 2⁴ and 8 as 2³.",
    "h_ar": "حوّل ١٦ إلى ٢⁴ و٨ إلى ٢³.",
    "ex": "4x - 4 = 3x + 6 -> x = 10.",
    "ex_ar": "٤x - ٤ = ٣x + ٦ ومنه x = ١٠."
  },
  {
    "t": "num",
    "ti": "Difference of Squares Fast Product",
    "ti_ar": "الضرب بالفرق بين مربعين",
    "q": "Find the exact integer value of \\(53^2 - 47^2\\).",
    "q_ar": "أوجد الناتج الصحيح للمقدار \\(53^2 - 47^2\\).",
    "a": 600,
    "tol": 0,
    "h": "Compute (53 - 47)(53 + 47).",
    "h_ar": "اضرب (٥٣ - ٤٧) في (٥٣ + ٤٧).",
    "ex": "6 × 100 = 600.",
    "ex_ar": "٦ × ١٠٠ = ٦٠٠."
  },
  {
    "t": "qc",
    "ti": "Absolute Value Integer Solutions",
    "ti_ar": "عدد حلول متباينة القيمة المطلقة",
    "q": "How many integers satisfy \\(|x - 4| \\le 5\\)?",
    "q_ar": "كم عدداً صحيحاً يحقق المتباينة \\(|x - 4| \\le 5\\)؟",
    "o": [
      "11 integers",
      "10 integers",
      "9 integers",
      "5 integers"
    ],
    "o_ar": [
      "١١ عدداً",
      "١٠ أعداد",
      "٩ أعداد",
      "٥ أعداد"
    ],
    "a": 0,
    "ex": "-1 <= x <= 9 spans 9 - (-1) + 1 = 11 integers.",
    "ex_ar": "المتباينة تعطي من -١ إلى ٩ شاملة، وعددها 9 - (-1) + 1 = ١١ عدداً."
  },
  {
    "t": "tf",
    "ti": "Exponent & Inequality Verification",
    "ti_ar": "صح أم خطأ: الأسس والمتباينات",
    "items": [
      {
        "s": "If 0 < x < 1, then x² < x.",
        "a": true
      },
      {
        "s": "Multiplying an inequality by -3 leaves the sign unchanged.",
        "a": false
      },
      {
        "s": "Sum of roots of x² - 9x + 14 = 0 equals 9.",
        "a": true
      }
    ],
    "items_ar": [
      {
        "s": "إذا كان x بين ٠ و١ فإن x² < x.",
        "a": true
      },
      {
        "s": "الضرب في -٣ يبقي إشارة المتباينة كما هي.",
        "a": false
      },
      {
        "s": "مجموع جذري x² - 9x + 14 = 0 يساوي ٩.",
        "a": true
      }
    ],
    "ex": "Flip signs when multiplying by negatives; use -b/a for root sums.",
    "ex_ar": "اقلب إشارة المتباينة عند الضرب بالسالب، ومجموع الجذرين هو -b/a."
  },
  {
    "t": "mt",
    "ti": "Matching: Algebraic Simplifications",
    "ti_ar": "مطابقة: التبسيط الجبري السريع",
    "p": [
      {
        "l": "x³ + y³ factor",
        "r": "(x + y)(x² - xy + y²)"
      },
      {
        "l": "(a - b)² + 4ab",
        "r": "(a + b)²"
      },
      {
        "l": "2^(n) + 2^(n)",
        "r": "2^(n+1)"
      },
      {
        "l": "√(a²b⁴)",
        "r": "|a|·b²"
      }
    ],
    "p_ar": [
      {
        "l": "تحليل مجموع مكعبين",
        "r": "(x + y)(x² - xy + y²)"
      },
      {
        "l": "مربع الفرق + ٤ab",
        "r": "(a + b)²"
      },
      {
        "l": "جمع قوتين متطابقتين لـ ٢",
        "r": "2^(n+1)"
      },
      {
        "l": "تبسيط جذر (a²b⁴)",
        "r": "|a|·b²"
      }
    ]
  },
  {
    "t": "fn",
    "ti": "Lattice Parabola Root Explorer",
    "ti_ar": "مستكشف جذور الدالة التربيعية على الشبكة المربعة",
    "prompt": "Adjust parameter c to inspect where y = x² - 4x + c intersects y = 0 on the square lattice.",
    "prompt_ar": "اضبط الثابت c لمعاينة جذور القطع المكافئ y = x² - 4x + c على الشبكة المربعة.",
    "xrange": [
      -2,
      6
    ],
    "yrange": [
      -4,
      6
    ],
    "params": [
      {
        "name": "c",
        "label": "c",
        "min": -3,
        "max": 6,
        "step": 1,
        "default": 3
      }
    ],
    "fns": [
      {
        "expr": "x*x - 4*x + c",
        "color": "#1E3A6E",
        "label": "y = x² - 4x + c"
      },
      {
        "expr": "0",
        "color": "#94A3B8",
        "label": "y = 0"
      }
    ],
    "target": {
      "param": "c",
      "val": 4,
      "msg": "Notice c = 4 makes vertex (2, 0) tangent to the x-axis!",
      "msg_ar": "عند c = 4 يمس الرأس (2, 0) محور السينات بجذر مكرر!"
    },
    "square": true
  },
  {
    "t": "ord",
    "ti": "Order: Increasing Powers of x = 0.25",
    "ti_ar": "ترتيب تصاعدي لقوى x = 0.25",
    "q": "Rank from smallest to largest when \\(x = 1/4\\):",
    "q_ar": "رتّب تصاعدياً عند \\(x = 1/4\\):",
    "items": [
      "x³ = 1/64",
      "x² = 1/16",
      "x = 1/4",
      "√x = 1/2"
    ],
    "items_ar": [
      "x³ = ١/٦٤",
      "x² = ١/١٦",
      "x = ١/٤",
      "√x = ١/٢"
    ],
    "ex": "Positive proper fractions shrink as positive exponents grow.",
    "ex_ar": "الكسور بين ٠ و١ تصغر برفع الأس وتكبر بالجذر."
  }
];

D["pgat-quant-comparisons"] = [
  {
    "t": "qc",
    "ti": "Fixed Choice Check: Unconstrained Exponent Flip",
    "ti_ar": "مقارنة: القوى مع الكسور والأكبر من واحد",
    "q": "Given \\(x \\gt 0\\), compare Column A: \\(x^2\\) vs. Column B: \\(x^3\\).",
    "q_ar": "إذا كان \\(x \\gt 0\\)، قارن بين القيمة الأولى \\(x^2\\) والقيمة الثانية \\(x^3\\).",
    "o": [
      "Column A is greater",
      "Column B is greater",
      "Both columns are equal",
      "Insufficient information"
    ],
    "o_ar": [
      "القيمة الأولى أكبر",
      "القيمة الثانية أكبر",
      "القيمتان متساويتان",
      "المعطيات غير كافية"
    ],
    "a": 3,
    "ex": "At x = 2, B > A (8 > 4); at x = 0.5, A > B (0.25 > 0.125). Thus (D) Insufficient.",
    "ex_ar": "عند x=2 الثانية أكبر، وعند x=0.5 الأولى أكبر؛ لاختلاف النتيجة الجواب (د)."
  },
  {
    "t": "qc",
    "ti": "Giant Power Factorization Compare",
    "ti_ar": "مقارنة القوى الكبرى بتوحيد الأس",
    "q": "Compare Column A: \\(3^{400}\\) vs. Column B: \\(4^{300}\\).",
    "q_ar": "قارن بين القيمة الأولى \\(3^{400}\\) والقيمة الثانية \\(4^{300}\\).",
    "o": [
      "Column A is greater",
      "Column B is greater",
      "Both columns are equal",
      "Insufficient information"
    ],
    "o_ar": [
      "القيمة الأولى أكبر",
      "القيمة الثانية أكبر",
      "القيمتان متساويتان",
      "المعطيات غير كافية"
    ],
    "a": 0,
    "ex": "Rewrite with shared exponent 100: A = (3⁴)¹⁰⁰ = 81¹⁰⁰ vs B = (4³)¹⁰⁰ = 64¹⁰⁰.",
    "ex_ar": "بتوحيد الأس ١٠٠ تصبح الأولى ٨١ أس ١٠٠ والثانية ٦٤ أس ١٠٠، فالأولى أكبر."
  },
  {
    "t": "qc",
    "ti": "Harmonic vs Arithmetic Speed Compare",
    "ti_ar": "مقارنة السرعة المتوسطة بالمتوسط الحسابي",
    "q": "A train covers distance \\(d\\) at 80 km/h and returns the same \\(d\\) at 120 km/h. Compare Column A: round-trip average speed vs. Column B: 100 km/h.",
    "q_ar": "قطار يقطع مسافة ذهاباً بسرعة ٨٠ كم/س ويعودها بسرعة ١٢٠ كم/س. قارن بين متوسط سرعته (الأولى) و١٠٠ كم/س (الثانية).",
    "o": [
      "Column A is greater",
      "Column B is greater",
      "Both columns are equal",
      "Insufficient information"
    ],
    "o_ar": [
      "القيمة الأولى أكبر",
      "القيمة الثانية أكبر",
      "القيمتان متساويتان",
      "المعطيات غير كافية"
    ],
    "a": 1,
    "ex": "Harmonic speed = 2(80)(120)/200 = 96 km/h < 100 km/h -> Column B is greater.",
    "ex_ar": "السرعة المتوسطة التوافقية تساوي ٩٦ كم/س وهي أقل من ١٠٠ كم/س، فالثانية أكبر."
  },
  {
    "t": "qc",
    "ti": "Positive Radical Sum Squaring",
    "ti_ar": "مقارنة مجاميع الجذور بالتربيع",
    "q": "Compare Column A: \\(\\sqrt{7} + \\sqrt{10}\\) vs. Column B: \\(\\sqrt{5} + \\sqrt{12}\\).",
    "q_ar": "قارن بين القيمة الأولى \\(\\sqrt{7} + \\sqrt{10}\\) والقيمة الثانية \\(\\sqrt{5} + \\sqrt{12}\\).",
    "o": [
      "Column A is greater",
      "Column B is greater",
      "Both columns are equal",
      "Insufficient information"
    ],
    "o_ar": [
      "القيمة الأولى أكبر",
      "القيمة الثانية أكبر",
      "القيمتان متساويتان",
      "المعطيات غير كافية"
    ],
    "a": 0,
    "ex": "Squaring both positive columns gives 17 + 2√70 vs 17 + 2√60; since 70 > 60, A > B.",
    "ex_ar": "بتربيع الطرفين الموجبين ينتج 17+2√70 مقابل 17+2√60، فالأولى أكبر."
  },
  {
    "t": "qc",
    "ti": "Symmetric Successive Discount Equality",
    "ti_ar": "تساوي الخصوم المتعاقبة المتبادلة",
    "q": "Compare Column A: Price of 1,000 SAR item after 10% off then 20% off vs. Column B: Price of 1,000 SAR item after 20% off then 10% off.",
    "q_ar": "قارن بين سعر سلعة بـ ١٠٠٠ ريال بعد خصم ١٠٪ ثم ٢٠٪ (الأولى)، وبعد خصم ٢٠٪ ثم ١٠٪ (الثانية).",
    "o": [
      "Column A is greater",
      "Column B is greater",
      "Both columns are equal",
      "Insufficient information"
    ],
    "o_ar": [
      "القيمة الأولى أكبر",
      "القيمة الثانية أكبر",
      "القيمتان متساويتان",
      "المعطيات غير كافية"
    ],
    "a": 2,
    "ex": "Multiplication commutes: 1000 × 0.90 × 0.80 = 1000 × 0.80 × 0.90 = 720 SAR.",
    "ex_ar": "الضرب إبدالي فيعطي خصماً نهائياً متطابقاً ٧٢٠ ريالاً؛ القيمتان متساويتان."
  },
  {
    "t": "tf",
    "ti": "Comparison Validity Laws",
    "ti_ar": "صح أم خطأ في قوانين المقارنات",
    "items": [
      {
        "s": "Subtracting the exact same constant from Columns A and B never alters their order.",
        "a": true
      },
      {
        "s": "If a² = b², then Column A (a) must equal Column B (b).",
        "a": false
      },
      {
        "s": "If x < y < 0, then x² > y².",
        "a": true
      }
    ],
    "items_ar": [
      {
        "s": "طرح مقدار ثابت متساوٍ من القيمتين يحفظ ترتيب المقارنة دائماً.",
        "a": true
      },
      {
        "s": "إذا كان a² = b² فإن a = b بالضرورة.",
        "a": false
      },
      {
        "s": "إذا كان x < y < 0 فإن x² > y².",
        "a": true
      }
    ],
    "ex": "Adding/subtracting invariants is safe; squaring loses sign unless signs match.",
    "ex_ar": "الطرح آمن دوماً، بينما يخفي التربيع الإشارات السالبة."
  },
  {
    "t": "mt",
    "ti": "Matching: Counterexample Selector",
    "ti_ar": "مطابقة: أسرع مثال مضاد للمقارنات",
    "p": [
      {
        "l": "x² vs x (x > 0)",
        "r": "Test x = 1/2 and x = 2"
      },
      {
        "l": "2x vs x (real x)",
        "r": "Test x = -1 and x = 1"
      },
      {
        "l": "Rectangle Area vs 64 (P = 32)",
        "r": "Test 8×8 square vs 10×6"
      },
      {
        "l": "x + y vs x·y (ints)",
        "r": "Test (0,0) vs (2,2) vs (1,5)"
      }
    ],
    "p_ar": [
      {
        "l": "x² مقابل x للموجب",
        "r": "اختبر ١/٢ و٢"
      },
      {
        "l": "٢x مقابل x الحقيقي",
        "r": "اختبر -١ و١"
      },
      {
        "l": "مساحة مستطيل محيطه ٣٢ مقابل ٦٤",
        "r": "اختبر مربع ٨×٨ مقابل ١٠×٦"
      },
      {
        "l": "الجمع مقابل الضرب",
        "r": "اختبر (٠،٠) و(١،٥)"
      }
    ]
  },
  {
    "t": "cat",
    "ti": "Classify: Sufficient to Compare vs D",
    "ti_ar": "تصنيف كفاية المعطيات للمقارنة",
    "q": "Determine whether each Variable Comparison is Determinate (A/B/C) or Insufficient (D):",
    "q_ar": "صنّف كل مقارنة هل يمكن حسمها أم إجابتها (د) المعطيات غير كافية:",
    "categories": [
      "Determinate (A, B, or C)",
      "Insufficient Information (D)"
    ],
    "categories_ar": [
      "حسم مؤكد (أ أو ب أو ج)",
      "المعطيات غير كافية (د)"
    ],
    "items": [
      {
        "s": "Col A: (a+b)², Col B: a² + b² + 2ab",
        "cat": 0
      },
      {
        "s": "Col A: a, Col B: a² (given only a real)",
        "cat": 1
      },
      {
        "s": "Col A: -x, Col B: x (given x > 0)",
        "cat": 0
      },
      {
        "s": "Col A: perimeter of triangle of sides 3,4,5 vs 12",
        "cat": 0
      }
    ],
    "items_ar": [
      {
        "s": "القيمة ١: (a+b)² مقابل ٢: a² + 2ab + b²",
        "cat": 0
      },
      {
        "s": "القيمة ١: a مقابل ٢: a² لأي عدد حقيقي",
        "cat": 1
      },
      {
        "s": "القيمة ١: -x مقابل ٢: x حيث x موجب",
        "cat": 0
      },
      {
        "s": "محيط مثلث أضلاعه ٣، ٤، ٥ مقابل ١٢",
        "cat": 0
      }
    ],
    "ex": "Algebraic identities & sign-locked variables determine order; unrestricted variables often yield D.",
    "ex_ar": "المتطابقات والمتغيرات المقيدة الإشارة تحسم المقارنة."
  },
  {
    "t": "num",
    "ti": "Threshold Crossover Value",
    "ti_ar": "نقطة التساوي بين القيمتين",
    "q": "At what positive integer \\(x\\) does \\(3x + 4\\) become strictly EQUAL to \\(5x - 10\\)?",
    "q_ar": "عند أي قيمة صحيحة يتساوى المقداران \\(3x + 4\\) و\\(5x - 10\\)؟",
    "a": 7,
    "tol": 0,
    "h": "Set 3x + 4 = 5x - 10.",
    "h_ar": "ساوِ المقدارين: ٣x + ٤ = ٥x - ١٠.",
    "ex": "2x = 14 -> x = 7.",
    "ex_ar": "٢x = ١٤ ومنه x = ٧."
  },
  {
    "t": "ord",
    "ti": "Order: Most Reliable Comparison Tactics",
    "ti_ar": "ترتيب خطوات حل المقارنات الكمية",
    "q": "Order the clipSAT Comparison decision workflow from first step to final check:",
    "q_ar": "رتب خطوات التفكير في سؤال المقارنات الكمية:",
    "items": [
      "Cancel identical added/subtracted terms from Columns A and B",
      "Verify strict domain constraints (positive, integer, nonzero)",
      "Plug in boundary regimes (-2, 0, 1/2, 2) for remaining variables",
      "Choose D immediately if any two legal cases disagree"
    ],
    "items_ar": [
      "شطب الحدود المضافة أو المطروحة المتماثلة من الطرفين",
      "قراءة شروط المتغيرات بدقة (موجب، صحيح، لا يساوي صفر)",
      "التعويض السريع بالقيم الحدية (-٢، ٠، ١/٢، ٢)",
      "اختيار (د) فوراً عند تعارض أي حالتين مشروعتين"
    ],
    "ex": "Cancellation first simplifies arithmetic; boundary testing guarantees against hidden sign traps.",
    "ex_ar": "الشطب ثم الفحص الحدي يمنع الوقوع في فخ التعميم."
  }
];

D["pgat-geometry-spatial"] = [
  {
    "t": "num",
    "ti": "Inscribed Square Shaded Corners",
    "ti_ar": "مساحة الزوايا المظللة بين المربع والدائرة",
    "q": "A circle of radius 10 lies tangent inside a square of side 20. Rounded to nearest integer, what is the shaded corner area (take \\(\\pi \\approx 3.14\\))?",
    "q_ar": "دائرة نصف قطرها ١٠ سم مرسومة داخل مربع ضلعه ٢٠ سم وتمس أضلاعه. ما مساحة الزوايا المظللة تقريباً (باي = ٣٫١٤)؟",
    "a": 86,
    "tol": 1,
    "h": "Subtract circle area 100π from square area 400.",
    "h_ar": "اطرح مساحة الدائرة ٣١٤ من مساحة المربع ٤٠٠.",
    "ex": "400 - 314 = 86.",
    "ex_ar": "المساحة المظللة = ٤٠٠ − ٣١٤ = ٨٦."
  },
  {
    "t": "num",
    "ti": "Painted Cube 2-Face Count",
    "ti_ar": "عدّ المكعبات ذات الوجهين المطليين",
    "q": "A \\(5\\times 5\\times 5\\) painted cube is sliced into 125 unit cubes. How many unit cubes have paint on EXACTLY 2 faces?",
    "q_ar": "مكعب ٥×٥×٥ طُليت أوجهه الستة ثم قُطع إلى ١٢٥ مكعباً صغيراً. كم مكعباً له وجهان مطليان فقط؟",
    "a": 36,
    "tol": 0,
    "h": "12 edges each have (n - 2) = 3 interior cubes.",
    "h_ar": "في كل حرف من الأحرف الـ ١٢ يوجد (٥ - ٢) = ٣ مكعبات.",
    "ex": "12 × 3 = 36 cubes.",
    "ex_ar": "١٢ × ٣ = ٣٦ مكعباً."
  },
  {
    "t": "num",
    "ti": "Opposite Face on Cube Strip",
    "ti_ar": "الوجه المقابل في شبكة المكعب",
    "q": "On a straight 4-square net strip numbered 1, 2, 3, 4 with wings 5 (above 2) and 6 (below 3), which number sits strictly opposite Face 1?",
    "q_ar": "في شريط شبكة مكعب مستقيم مرقم ١، ٢، ٣، ٤ وجناحي ٥ و٦، ما الرقم الذي يقابل الوجه ١ تماماً بعد الطي؟",
    "a": 3,
    "tol": 0,
    "h": "Skip one square along the straight strip.",
    "h_ar": "اقفز مربعاً واحداً على الخط المستقيم.",
    "ex": "1 folds directly opposite 3.",
    "ex_ar": "الوجه ١ يقابل الوجه ٣."
  },
  {
    "t": "num",
    "ti": "Unpainted Interior Core",
    "ti_ar": "قلب المكعب غير المطلي",
    "q": "A \\(6\\times 6\\times 6\\) painted cube is cut into unit cubes. How many unit cubes have ZERO painted faces?",
    "q_ar": "مكعب ٦×٦×٦ مطلي من الخارج قُطع إلى مكعبات وحدة. كم مكعباً لم يمسّه الطلاء؟",
    "a": 64,
    "tol": 0,
    "h": "Compute interior cube (n - 2)³.",
    "h_ar": "احسب القلب الداخلي (٦ - ٢) تكعيب.",
    "ex": "4³ = 64 unpainted unit cubes.",
    "ex_ar": "٤³ = ٦٤ مكعباً."
  },
  {
    "t": "qc",
    "ti": "Parallel Strip M-Angle Theorem",
    "ti_ar": "نظرية الزاوية بين مستقيمين متوازيين",
    "q": "Between two horizontal parallel lines, a bend vertex meets the top line at 42° and bottom line at 53° opening same way. What is the vertex bend angle?",
    "q_ar": "بين مستقيمين متوازيين، تنكسر قطعة مستقيمة بزاوية ٤٢° مع العلوي و٥٣° مع السفلي في نفس الاتجاه. ما قياس الزاوية الوسطى؟",
    "o": [
      "95°",
      "105°",
      "85°",
      "11°"
    ],
    "o_ar": [
      "٩٥°",
      "١٠٥°",
      "٨٥°",
      "١١°"
    ],
    "a": 0,
    "ex": "Parallel bend splits via alternate interior angles: 42° + 53° = 95°.",
    "ex_ar": "برسم موازٍ من الرأس تصبح الزاوية ٤٢ + ٥٣ = ٩٥°."
  },
  {
    "t": "tf",
    "ti": "Spatial Scaling & Polygon Laws",
    "ti_ar": "صح أم خطأ في الهندسة والمقياس",
    "items": [
      {
        "s": "Tripling a circle’s radius multiplies its area by 9.",
        "a": true
      },
      {
        "s": "Opposite faces in a folded cube share one common corner.",
        "a": false
      },
      {
        "s": "Exterior angles of any convex decagon sum to 360°.",
        "a": true
      }
    ],
    "items_ar": [
      {
        "s": "مضاعفة نصف القطر ثلاث مرات تزيد المساحة ٩ أضعاف.",
        "a": true
      },
      {
        "s": "الوجهان المتقابلان في المكعب يشتركان في زاوية واحدة.",
        "a": false
      },
      {
        "s": "مجموع الزوايا الخارجية لأي مضلع محدب ٣٦٠°.",
        "a": true
      }
    ],
    "ex": "Areas scale by k²; opposite cube faces never touch; exterior angle sum is always 360°.",
    "ex_ar": "المساحة تتضاعف بمربع المعامل، والأوجه المتقابلة لا تتلامس أبداً."
  },
  {
    "t": "mt",
    "ti": "Matching: Spatial & Geometric Formulas",
    "ti_ar": "مطابقة: القوانين الهندسية المكانية",
    "p": [
      {
        "l": "2-Face Painted Edge Cubes",
        "r": "12(n - 2)"
      },
      {
        "l": "Unpainted Interior Cubes",
        "r": "(n - 2)³"
      },
      {
        "l": "3-Face Corner Cubes",
        "r": "Always 8"
      },
      {
        "l": "Diagonal of n×n Square",
        "r": "n√2"
      }
    ],
    "p_ar": [
      {
        "l": "مكعبات بوجهين مطليين",
        "r": "12(n - 2)"
      },
      {
        "l": "مكعبات بلا طلاء",
        "r": "(n - 2)³"
      },
      {
        "l": "مكعبات الأركان الثلاثية",
        "r": "٨ دائماً"
      },
      {
        "l": "قطر مربع طول ضلعه n",
        "r": "n√2"
      }
    ]
  },
  {
    "t": "gp",
    "ti": "Coordinate Triangle Vertices on Lattice",
    "ti_ar": "تعيين رؤوس المثلث القائم على الشبكة المربعة",
    "prompt": "Plot the right triangle hypotenuse endpoint (4, 3) completing base (0, 0) to (4, 0) on the square lattice.",
    "prompt_ar": "عيّن نقطة الرأس الثالث للمثلث القائم عند الإحداثي (4, 3) فوق القاعدة (4, 0) على الشبكة المربعة.",
    "xrange": [
      -1,
      6
    ],
    "yrange": [
      -1,
      5
    ],
    "targets": [
      {
        "target": [
          4,
          3
        ],
        "tol": 0.4,
        "label": "C(4, 3)"
      }
    ],
    "square": true
  },
  {
    "t": "cat",
    "ti": "Classify: Cube Net Valid vs Impossible Adjacency",
    "ti_ar": "تصنيف الجوار الممكن والمستحيل في المكعب",
    "q": "Suppose Strip [1,2,3,4] has wings 5 above 2 and 6 below 3. Classify each face pair:",
    "q_ar": "في شريط ١-٢-٣-٤ وجناحي ٥ و٦، صنّف كل زوج من الأوجه:",
    "categories": [
      "Strictly Opposite (Never Adjacent)",
      "Adjacent (Share an Edge)"
    ],
    "categories_ar": [
      "وجهان متقابلان (لا يتجاوران)",
      "وجهان متجاوران (يشتركان بحرف)"
    ],
    "items": [
      {
        "s": "Faces 1 and 3",
        "cat": 0
      },
      {
        "s": "Faces 2 and 4",
        "cat": 0
      },
      {
        "s": "Faces 5 and 6",
        "cat": 0
      },
      {
        "s": "Faces 2 and 5",
        "cat": 1
      }
    ],
    "items_ar": [
      {
        "s": "الوجهان ١ و ٣",
        "cat": 0
      },
      {
        "s": "الوجهان ٢ و ٤",
        "cat": 0
      },
      {
        "s": "الوجهان ٥ و ٦",
        "cat": 0
      },
      {
        "s": "الوجهان ٢ و ٥",
        "cat": 1
      }
    ],
    "ex": "Faces separated by 1 step on the strip or across opposite wings never share an edge.",
    "ex_ar": "الأوجه المفصولة بمربع وسط أو الجناحان المتقابلان لا تشترك بحرف أبداً."
  },
  {
    "t": "ord",
    "ti": "Order: Regular Polygon Interior Angle Ascending",
    "ti_ar": "ترتيب المضلعات تصاعدياً حسب زاويتها الداخلية",
    "q": "Sort from smallest single interior angle to largest:",
    "q_ar": "رتب المضلعات المنتظمة تصاعدياً حسب قياس زاويتها الداخلية:",
    "items": [
      "Equilateral Triangle (60°)",
      "Square (90°)",
      "Regular Pentagon (108°)",
      "Regular Hexagon (120°)"
    ],
    "items_ar": [
      "مثلث متطابق الأضلاع (٦٠°)",
      "مربع (٩٠°)",
      "خماسي منتظم (١٠٨°)",
      "سداسي منتظم (١٢٠°)"
    ],
    "ex": "More sides reduce each exterior angle 360/n, raising each interior angle 180 - 360/n.",
    "ex_ar": "زيادة الأضلاع تقلل الزاوية الخارجية وترفع الداخلية."
  }
];

D["pgat-logic-deduction"] = [
  {
    "t": "qc",
    "ti": "Syllogism Guarantee Test",
    "ti_ar": "استنتاج القياس المنطقي الصحيح",
    "q": "Premises: All medical fellows pass Biophysics. Some researchers are medical fellows. What MUST be true?",
    "q_ar": "المقدمات: جميع زملاء الطب يجتازون الفيزياء الحيوية. بعض الباحثين زملاء طب. ما النتيجة الصحيحة يقيناً؟",
    "o": [
      "Some researchers pass Biophysics",
      "All researchers pass Biophysics",
      "No researcher passes Biophysics",
      "Every Biophysics passer is a medical fellow"
    ],
    "o_ar": [
      "بعض الباحثين يجتازون الفيزياء الحيوية",
      "كل الباحثين يجتازون الفيزياء الحيوية",
      "لا باحث يجتاز الفيزياء الحيوية",
      "كل من يجتاز الفيزياء الحيوية زميل طب"
    ],
    "a": 0,
    "ex": "Overlapping sets preserve the intersection: any fellow who is a researcher lies inside Biophysics passers.",
    "ex_ar": "الأعضاء المشتركون بين الباحثين وزملاء الطب يدخلون حتماً ضمن مجتازي الفيزياء الحيوية."
  },
  {
    "t": "qc",
    "ti": "Logical Contrapositive Equivalence",
    "ti_ar": "المكافئ المنطقي بالمعكوس الإيجابي",
    "q": "Which statement has the EXACT same truth value as \"If the server overheats, an alert sounds\"?",
    "q_ar": "أي عبارة تكافئ منطقياً العبارة: \"إذا ارتفعت حرارة الخادم، انطلق الإنذار\"؟",
    "o": [
      "If no alert sounds, the server did not overheat",
      "If an alert sounds, the server overheated",
      "If the server does not overheat, no alert sounds",
      "Alerts only sound for server cooling"
    ],
    "o_ar": [
      "إذا لم ينطلق الإنذار، فإن حرارة الخادم لم ترتفع",
      "إذا انطلق الإنذار، فقد ارتفعت حرارة الخادم",
      "إذا لم ترتفع حرارة الخادم، لن ينطلق الإنذار",
      "الإنذار يعمل للتبريد فقط"
    ],
    "a": 0,
    "ex": "P => Q is equivalent exclusively to contrapositive (not-Q => not-P).",
    "ex_ar": "العبارة الشرطية تكافئ معكوسها الإيجابي فقط: نفي النتيجة يستلزم نفي الشرط."
  },
  {
    "t": "num",
    "ti": "Two-Set Overlap Count",
    "ti_ar": "حساب التقاطع في دوائر فن",
    "q": "Out of 100 applicants, 62 passed Quant, 54 passed Logic, and 14 passed neither. How many passed BOTH?",
    "q_ar": "من أصل ١٠٠ متقدم، اجتاز ٦٢ الكمي و٥٤ المنطق ولم يجتز ١٤ أياً منهما. كم متقدماً اجتاز المحورين معاً؟",
    "a": 30,
    "tol": 0,
    "h": "Union = 100 - 14 = 86; compute 62 + 54 - 86.",
    "h_ar": "الاتحاد = ١٠٠ - ١٤ = ٨٦، فالتقاطع = ٦٢ + ٥٤ - ٨٦.",
    "ex": "116 - 86 = 30 applicants passed both.",
    "ex_ar": "١١٦ − ٨٦ = ٣٠ متقدماً."
  },
  {
    "t": "num",
    "ti": "Three-Set Inclusion Exclusion",
    "ti_ar": "تقاطع ثلاث مجموعات بالتضمين والاستبعاد",
    "q": "In a 50-person team: 30 know Arabic, 25 English, 18 French; 10 know Ar+En, 8 Ar+Fr, 5 En+Fr; everyone speaks at least 1. How many speak all 3?",
    "q_ar": "فريق من ٥٠ فرداً: ٣٠ يتحدثون العربية، ٢٥ الإنجليزية، ١٨ الفرنسية؛ ١٠ (ع+إ)، ٨ (ع+ف)، ٥ (إ+ف)، والكل يتقن لغة على الأقل. كم فرداً يتقن اللغات الثلاث؟",
    "a": 0,
    "tol": 0,
    "h": "Plug into 50 = (30+25+18) - (10+8+5) + x.",
    "h_ar": "طبّق القانون: ٥٠ = (٣٠+٢٥+١٨) − (١٠+٨+٥) + س.",
    "ex": "50 = 73 - 23 + x = 50 + x -> x = 0.",
    "ex_ar": "٥٠ = ٥٠ + س، إذن س = ٠."
  },
  {
    "t": "tf",
    "ti": "Valid vs Fallacious Inference",
    "ti_ar": "صح أم خطأ في الاستدلال المنطقي",
    "items": [
      {
        "s": "The negation of \"Every student passed\" is \"At least one student failed\".",
        "a": true
      },
      {
        "s": "From \"Some A are B\" and \"Some B are C\" we must conclude \"Some A are C\".",
        "a": false
      },
      {
        "s": "All-disjoint \"No X is Y\" implies \"No Y is X\".",
        "a": true
      }
    ],
    "items_ar": [
      {
        "s": "نفي عبارة \"كل الطلاب نجحوا\" هو \"طالب واحد على الأقل لم ينجح\".",
        "a": true
      },
      {
        "s": "من \"بعض أ هم ب\" و\"بعض ب هم ج\" يلزم \"بعض أ هم ج\".",
        "a": false
      },
      {
        "s": "عبارة \"لا أ هو ب\" تكافئ \"لا ب هو أ\".",
        "a": true
      }
    ],
    "ex": "Two particular \"some\" statements never bridge A to C across disjoint overlaps.",
    "ex_ar": "مقدمتان جزئيتان لا تنتجان ربطاً مؤكداً بين الطرفين."
  },
  {
    "t": "mt",
    "ti": "Matching: Logic Laws & Symbols",
    "ti_ar": "مطابقة: قوانين المنطق الرياضي",
    "p": [
      {
        "l": "P => Q contrapositive",
        "r": "not-Q => not-P"
      },
      {
        "l": "Negation of \"All P\"",
        "r": "Exists not-P"
      },
      {
        "l": "Negation of (P and Q)",
        "r": "not-P OR not-Q"
      },
      {
        "l": "|A ∪ B|",
        "r": "|A| + |B| - |A ∩ B|"
      }
    ],
    "p_ar": [
      {
        "l": "المعكوس الإيجابي لـ P=>Q",
        "r": "نفي Q => نفي P"
      },
      {
        "l": "نفي \"كل P\"",
        "r": "يوجد واحد ليس P"
      },
      {
        "l": "نفي (P و Q)",
        "r": "ليس P أو ليس Q"
      },
      {
        "l": "حجم اتحاد مجموعتين",
        "r": "|أ| + |ب| − |أ ∩ ب|"
      }
    ]
  },
  {
    "t": "cat",
    "ti": "Classify: Deductive Validity",
    "ti_ar": "تصنيف صحة الاستنتاجات المنطقية",
    "q": "Given \"Every PhD fellow attends Seminar S\", classify each follow-up:",
    "q_ar": "بفرض \"كل طالب دكتوراه يحضر الندوة S\"، صنّف كل عبارة:",
    "categories": [
      "Valid Deduction",
      "Logically Unsupported"
    ],
    "categories_ar": [
      "استنتاج صحيح يقيناً",
      "غير مستنتج منطقياً"
    ],
    "items": [
      {
        "s": "Someone missing Seminar S is not a PhD fellow.",
        "cat": 0
      },
      {
        "s": "Everyone attending Seminar S is a PhD fellow.",
        "cat": 1
      },
      {
        "s": "No PhD fellow skips Seminar S.",
        "cat": 0
      },
      {
        "s": "At least one Master student skips Seminar S.",
        "cat": 1
      }
    ],
    "items_ar": [
      {
        "s": "من يتغيب عن الندوة S ليس طالب دكتوراه.",
        "cat": 0
      },
      {
        "s": "كل من يحضر الندوة S طالب دكتوراه.",
        "cat": 1
      },
      {
        "s": "لا يتغيب أي طالب دكتوراه عن الندوة S.",
        "cat": 0
      },
      {
        "s": "طالب ماجستير واحد على الأقل يتغيب.",
        "cat": 1
      }
    ],
    "ex": "Contrapositive and direct translation are guaranteed; converse generalizations fail.",
    "ex_ar": "المعكوس الإيجابي صحيح دائماً، بينما تعميم العكس باطل."
  },
  {
    "t": "ord",
    "ti": "Order: Strict Ranking Chain",
    "ti_ar": "ترتيب المتنافسين من الأعلى للأدنى",
    "q": "Given K > M, N > K, and L < M, arrange all 4 candidates from HIGHEST to LOWEST:",
    "q_ar": "إذا كان K أعلى من M، وN أعلى من K، وL أقل من M؛ رتّب الأربعة من الأعلى إلى الأدنى:",
    "items": [
      "N (Highest)",
      "K (2nd)",
      "M (3rd)",
      "L (Lowest)"
    ],
    "items_ar": [
      "N (الأول)",
      "K (الثاني)",
      "M (الثالث)",
      "L (الأخير)"
    ],
    "ex": "Chain N > K > M > L sequentially.",
    "ex_ar": "بربط المتباينات ينتج التسلسل N > K > M > L."
  },
  {
    "t": "num",
    "ti": "Unassigned Slot Logic",
    "ti_ar": "ترتيب المقاعد بالقيود",
    "q": "Seats 1–4 hold A, B, C, D. A is left of B, D sits in Seat 4, and C is not in Seat 1. In which seat number does A sit if A sits immediately before C?",
    "q_ar": "المقاعد ١–٤ لـ A, B, C, D: يجلس D في المقعد ٤، وA قبل C مباشرة، وC ليس في ١، وA يسار B. في أي مقعد يجلس A؟",
    "a": 1,
    "tol": 0,
    "h": "With D=4, valid (A, C) adjacent pair fits (1, 2) leaving B=3 (or wait if A=2, C=3 leaving B=1 -> breaks A left of B!).",
    "h_ar": "بما أن D=4 وA يسار B، يجب أن يكون A=1 وC=2 وB=3.",
    "ex": "A = 1, C = 2, B = 3, D = 4 satisfies every constraint uniquely.",
    "ex_ar": "الحل الوحيد هو A=1 وC=2 وB=3 وD=4."
  },
  {
    "t": "qc",
    "ti": "Syllogism Quantifier Precision",
    "ti_ar": "دقة المحددات الكمية في القياس",
    "q": "\"No square matrices with zero determinant are invertible.\" Matrix M is invertible. Therefore:",
    "q_ar": "\"لا توجد مصفوفة ذات محدد صفري قابلة للعكس.\" المصفوفة M قابلة للعكس. إذن:",
    "o": [
      "Matrix M has nonzero determinant",
      "Matrix M has determinant equal to 1",
      "Every nonzero determinant matrix is named M",
      "Matrix M is 3×3"
    ],
    "o_ar": [
      "محدد المصفوفة M لا يساوي صفراً",
      "محدد المصفوفة M يساوي ١",
      "كل مصفوفة محدّدها غير صفري هي M",
      "المصفوفة M من الرتبة ٣×٣"
    ],
    "a": 0,
    "ex": "Disjointness forbids M from having determinant 0; any nonzero value works.",
    "ex_ar": "بما أن القابلية للعكس تنفي المحدد الصفري، فمحدد M لا يساوي صفراً يقيناً."
  }
];

D["pgat-sequences-patterns"] = [
  {
    "t": "num",
    "ti": "Second-Difference Term Finder",
    "ti_ar": "إيجاد الحد في متتابعة الفروق المتزايدة",
    "q": "Find the next term in: 4, 9, 17, 28, 42, ?",
    "q_ar": "أوجد الحد التالي في المتتابعة: 4, 9, 17, 28, 42, ؟",
    "a": 59,
    "tol": 0,
    "h": "Differences are +5, +8, +11, +14 (+3 step).",
    "h_ar": "الفروق هي +٥، +٨، +١١، +١٤ بزيادة ٣.",
    "ex": "Next jump is 17 -> 42 + 17 = 59.",
    "ex_ar": "الفرق التالي ١٧ فيكون ٤٢ + ١٧ = ٥٩."
  },
  {
    "t": "num",
    "ti": "Alternating Sequence Extractor",
    "ti_ar": "استخلاص المتتابعة المتناوبة",
    "q": "Find the 7th term of: 2, 30, 6, 26, 12, 22, ?",
    "q_ar": "ما الحد السابع في السلسلة المتناوبة: 2, 30, 6, 26, 12, 22, ؟",
    "a": 20,
    "tol": 0,
    "h": "Inspect odd positions (2, 6, 12, ?): differences +4, +6, +8.",
    "h_ar": "تأمل المواقع الفردية ٢، ٦، ١٢ بزيادة +٤ ثم +٦ ثم +٨.",
    "ex": "12 + 8 = 20.",
    "ex_ar": "١٢ + ٨ = ٢٠."
  },
  {
    "t": "num",
    "ti": "Gauss Series Summation",
    "ti_ar": "مجموع المتتابعة الحسابية (غاوس)",
    "q": "Sum all even integers from 12 to 40 inclusive.",
    "q_ar": "أوجد مجموع الأعداد الزوجية من ١٢ إلى ٤٠ شاملة الطرفين.",
    "a": 390,
    "tol": 0,
    "h": "Count = (40 - 12)/2 + 1 = 15 terms; average = 26.",
    "h_ar": "عدد الحدود ١٥ ومتوسط الحدين ٢٦.",
    "ex": "15 × 26 = 390.",
    "ex_ar": "١٥ × ٢٦ = ٣٩٠."
  },
  {
    "t": "num",
    "ti": "3x3 Matrix Rule Solver",
    "ti_ar": "استنتاج الرقم الناقص في مصفوفة ٣×٣",
    "q": "Row 1 is [3, 8, 14], Row 2 is [5, 7, 17], Row 3 is [6, 9, ?] obeying 2·c₁ + c₂ = c₃. Find ?",
    "q_ar": "الصف الأول [3, 8, 14] والثاني [5, 7, 17] بالقاعدة: ضعف الأول + الثاني = الثالث. أوجد مجهول الصف الثالث [6, 9, ?].",
    "a": 21,
    "tol": 0,
    "h": "Apply 2(6) + 9.",
    "h_ar": "احسب ٢(٦) + ٩.",
    "ex": "12 + 9 = 21.",
    "ex_ar": "١٢ + ٩ = ٢١."
  },
  {
    "t": "qc",
    "ti": "Squared Primes Sequence Trap",
    "ti_ar": "فخ مربعات الأعداد الأولية",
    "q": "Complete the prime-square progression: 4, 9, 25, 49, 121, ?",
    "q_ar": "أكمل متتابعة مربعات الأعداد الأولية: 4, 9, 25, 49, 121, ؟",
    "o": [
      "169 (13²)",
      "144 (12²)",
      "225 (15²)",
      "196 (14²)"
    ],
    "o_ar": [
      "١٦٩ (١٣²)",
      "١٤٤ (١٢²)",
      "٢٢٥ (١٥²)",
      "١٩٦ (١٤²)"
    ],
    "a": 0,
    "ex": "Primes are 2, 3, 5, 7, 11 -> next prime is 13 -> 13² = 169.",
    "ex_ar": "الأعداد الأولية ٢، ٣، ٥، ٧، ١١ ثم ١٣، ومربعه ١٦٩."
  },
  {
    "t": "tf",
    "ti": "Sequence Formulas True/False",
    "ti_ar": "صح أم خطأ في المتتابعات",
    "items": [
      {
        "s": "Sum of first 15 odd positive integers equals 225.",
        "a": true
      },
      {
        "s": "Any sequence starting 2, 4, 8 MUST continue to 16 under all rules.",
        "a": false
      },
      {
        "s": "Counting integers from A to B inclusive gives B - A + 1.",
        "a": true
      }
    ],
    "items_ar": [
      {
        "s": "مجموع أول ١٥ عدداً فردياً موجباً يساوي ٢٢٥.",
        "a": true
      },
      {
        "s": "أي متتابعة تبدأ بـ ٢، ٤، ٨ لا بد أن يكون حدها الرابع ١٦.",
        "a": false
      },
      {
        "s": "عدد الصحيحة الشاملة من A إلى B هو B - A + 1.",
        "a": true
      }
    ],
    "ex": "First n odds sum to n²; 2, 4, 8 could also have second difference +2 giving 14!",
    "ex_ar": "مجموع الفردية n²؛ وقد تكون ٢، ٤، ٨ بفروق متزايدة تعطي ١٤."
  },
  {
    "t": "mt",
    "ti": "Matching: Sequence Signature -> Next Term",
    "ti_ar": "مطابقة: نوع النمط بالحد التالي",
    "p": [
      {
        "l": "1, 4, 9, 16, 25, ?",
        "r": "36 (squares)"
      },
      {
        "l": "1, 1, 2, 3, 5, 8, ?",
        "r": "13 (Fibonacci sum)"
      },
      {
        "l": "2, 5, 11, 23, ?",
        "r": "47 (×2 + 1)"
      },
      {
        "l": "5, 11, 17, 23, ?",
        "r": "29 (+6 arithmetic)"
      }
    ],
    "p_ar": [
      {
        "l": "1, 4, 9, 16, 25, ?",
        "r": "٣٦ (مربعات)"
      },
      {
        "l": "1, 1, 2, 3, 5, 8, ?",
        "r": "١٣ (فيبوناتشي)"
      },
      {
        "l": "2, 5, 11, 23, ?",
        "r": "٤٧ (×٢ + ١)"
      },
      {
        "l": "5, 11, 17, 23, ?",
        "r": "٢٩ (+٦ حسابية)"
      }
    ]
  },
  {
    "t": "cat",
    "ti": "Classify: Growth Pattern Type",
    "ti_ar": "تصنيف نوع المتتابعة",
    "q": "Categorize each numerical progression:",
    "q_ar": "صنّف كل سلسلة عددية حسب قاعدتها:",
    "categories": [
      "Arithmetic (+d)",
      "Geometric (×r)",
      "Quadratic (Const Δ²)"
    ],
    "categories_ar": [
      "حسابية (+d)",
      "هندسية (×r)",
      "تربيعية (فرق ثانٍ ثابت)"
    ],
    "items": [
      {
        "s": "7, 13, 19, 25",
        "cat": 0
      },
      {
        "s": "3, 9, 27, 81",
        "cat": 1
      },
      {
        "s": "2, 5, 10, 17",
        "cat": 2
      },
      {
        "s": "80, 40, 20, 10",
        "cat": 1
      }
    ],
    "items_ar": [
      {
        "s": "7, 13, 19, 25",
        "cat": 0
      },
      {
        "s": "3, 9, 27, 81",
        "cat": 1
      },
      {
        "s": "2, 5, 10, 17",
        "cat": 2
      },
      {
        "s": "80, 40, 20, 10",
        "cat": 1
      }
    ],
    "ex": "Check constant differences vs constant ratios vs rising first differences.",
    "ex_ar": "قارن ثبات الفرق مقابل ثبات النسبة مقابل تزايد الفروق."
  },
  {
    "t": "ord",
    "ti": "Order: Sequence Diagnostic Steps",
    "ti_ar": "ترتيب خطوات اكتشاف قاعدة أي متتابعة",
    "q": "Order the optimal diagnostic pipeline for mystery PGAT sequences:",
    "q_ar": "رتّب خطوات فحص أي متتابعة عددية مجهولة:",
    "items": [
      "Compute first differences Δ between neighbors",
      "Check constant ratio if terms jump multiplicatively",
      "Inspect second differences Δ² if Δ grows linearly",
      "Split odd-position vs even-position terms if signs alternate"
    ],
    "items_ar": [
      "حساب الفروق الأولى بين كل حدين متتاليين",
      "فحص النسبة إذا كانت القفزات مضاعفة",
      "فحص الفروق الثانية عند تزايد الفروق خطياً",
      "فصل المواقع الفردية عن الزوجية عند التذبذب"
    ],
    "ex": "Systematic difference-then-split ordering solves over 95% of graduate pattern items in under 30s.",
    "ex_ar": "التدرج المنظم يحل أغلب مسائل الأنماط في أقل من ٣٠ ثانية."
  },
  {
    "t": "num",
    "ti": "Recurrence Forward Step",
    "ti_ar": "التكرار الأمامي للمتتابعة",
    "q": "Given \\(a_1 = 2\\) and \\(a_{n+1} = 2a_n + 3\\), find \\(a_4\\).",
    "q_ar": "إذا كان الحد الأول ٢ والقاعدة ضعف الحد + ٣، فأوجد الحد الرابع.",
    "a": 37,
    "tol": 0,
    "h": "Step: 2 -> 7 -> 17 -> ?",
    "h_ar": "تدرّج: ٢ ثم ٧ ثم ١٧.",
    "ex": "2(17) + 3 = 37.",
    "ex_ar": "٢(١٧) + ٣ = ٣٧."
  }
];

D["pgat-data-probability"] = [
  {
    "t": "num",
    "ti": "Weighted Average Merge",
    "ti_ar": "المتوسط الحسابي المرجح",
    "q": "30 graduates average 76 and 20 average 91. Find the combined mean.",
    "q_ar": "متوسط ٣٠ خريجاً هو ٧٦، ومتوسط ٢٠ خريجاً هو ٩١. أوجد المتوسط الكلي للجميع.",
    "a": 82,
    "tol": 0,
    "h": "Weights are 3:2 over gap 91 - 76 = 15.",
    "h_ar": "الأوزان ٣:٢ والفارق ١٥ درجة.",
    "ex": "76 + (2/5)(15) = 82.",
    "ex_ar": "٧٦ + ٦ = ٨٢."
  },
  {
    "t": "num",
    "ti": "Pie Chart Central Angle",
    "ti_ar": "حساب زاوية القطاع الدائري",
    "q": "If Computer Science makes up 35% of a pie chart, how many degrees is its central angle?",
    "q_ar": "يمثل قسم علوم الحاسب ٣٥٪ من قطاع دائري. كم درجة قياس زاويته المركزية؟",
    "a": 126,
    "tol": 0,
    "h": "Multiply 0.35 by 360° (or 35 × 3.6).",
    "h_ar": "اضرب ٣٥ × ٣٫٦ درجة.",
    "ex": "35 × 3.6 = 126°.",
    "ex_ar": "الزاوية المركزية ١٢٦°."
  },
  {
    "t": "num",
    "ti": "Permutations With Ordered Roles",
    "ti_ar": "تبديل المناصب المتمايزة",
    "q": "In how many ways can a lab elect a Director and Deputy Director from 7 candidates?",
    "q_ar": "بكم طريقة يمكن اختيار مدير ونائب مدير من بين ٧ مرشحين؟",
    "a": 42,
    "tol": 0,
    "h": "Ordered roles use 7 × 6.",
    "h_ar": "لأهمية الترتيب نضرب ٧ × ٦.",
    "ex": "P(7,2) = 7 × 6 = 42.",
    "ex_ar": "الناتج ٤٢ طريقة."
  },
  {
    "t": "num",
    "ti": "Unordered Committee Selection",
    "ti_ar": "توافيق اختيار اللجان",
    "q": "How many distinct 3-person committees can be formed from 6 faculty members?",
    "q_ar": "كم لجنة مختلفة من ٣ أعضاء يمكن تكوينها من بين ٦ أساتذة؟",
    "a": 20,
    "tol": 0,
    "h": "Compute C(6,3) = (6×5×4)/(3×2×1).",
    "h_ar": "احسب توافيق ٦ فوق ٣.",
    "ex": "120 / 6 = 20 committees.",
    "ex_ar": "٢٠ لجنة."
  },
  {
    "t": "qc",
    "ti": "Percentage-Point vs Relative Gain",
    "ti_ar": "الفرق بين النقاط المئوية والنسبة النسبية",
    "q": "Journal acceptance climbed from 16% to 24%. What was the RELATIVE percentage increase?",
    "q_ar": "ارتفعت نسبة القبول من ١٦٪ إلى ٢٤٪. ما النسبة المئوية النسبية لهذه الزيادة؟",
    "o": [
      "50% relative increase",
      "8% relative increase",
      "24% relative increase",
      "33.3% relative increase"
    ],
    "o_ar": [
      "زيادة نسبية ٥٠٪",
      "زيادة نسبية ٨٪",
      "زيادة نسبية ٢٤٪",
      "زيادة نسبية ٣٣٫٣٪"
    ],
    "a": 0,
    "ex": "Gain = 8 percentage points on base 16 -> 8/16 = +50% relative rise.",
    "ex_ar": "الزيادة المطلقة ٨ نقاط على أساس ١٦، أي ٨÷١٦ = ٥٠٪ زيادة نسبية."
  },
  {
    "t": "tf",
    "ti": "Variance & Outlier Sensitivity",
    "ti_ar": "صح أم خطأ في الإحصاء التوصيفي",
    "items": [
      {
        "s": "Adding +50 SAR to every stipend leaves standard deviation unchanged.",
        "a": true
      },
      {
        "s": "Median is heavily pulled by a single extreme outlier.",
        "a": false
      },
      {
        "s": "At least one complement obeys P(>=1) = 1 - P(none).",
        "a": true
      }
    ],
    "items_ar": [
      {
        "s": "إضافة ٥٠ ريالاً لجميع الرواتب تبقي الانحراف المعياري ثابتاً.",
        "a": true
      },
      {
        "s": "يتأثر الوسيط بشدة بوجود قيمة متطرفة واحدة.",
        "a": false
      },
      {
        "s": "احتمال حدوث واحد على الأقل = ١ − احتمال عدم الحدوث.",
        "a": true
      }
    ],
    "ex": "Uniform shifts preserve spread; median resists single outliers (unlike the mean).",
    "ex_ar": "الإزاحة الثابتة لا تغير التشتت، والوسيط لا يتأثر بالقيم الشاذة."
  },
  {
    "t": "mt",
    "ti": "Matching: Descriptive Stats Roles",
    "ti_ar": "مطابقة: مقاييس النزعة والتشتت",
    "p": [
      {
        "l": "Q₃ - Q₁",
        "r": "Interquartile Range (IQR)"
      },
      {
        "l": "Outlier-resistant center",
        "r": "Median"
      },
      {
        "l": "Equal-weight average of all items",
        "r": "Arithmetic Mean"
      },
      {
        "l": "Angle per 1% in pie chart",
        "r": "3.6°"
      }
    ],
    "p_ar": [
      {
        "l": "Q₃ - Q₁",
        "r": "المدى الربيعي"
      },
      {
        "l": "مقياس نزعة مقاوم للشواذ",
        "r": "الوسيط"
      },
      {
        "l": "متوسط كافة القيم",
        "r": "المتوسط الحسابي"
      },
      {
        "l": "زاوية ١٪ في الدائرة",
        "r": "٣٫٦°"
      }
    ]
  },
  {
    "t": "cat",
    "ti": "Classify: Permutation vs Combination",
    "ti_ar": "تصنيف مسائل العدّ: تباديل أم توافيق",
    "q": "Determine whether each counting problem requires Permutations or Combinations:",
    "q_ar": "صنّف كل حالة إلى تباديل (ترتيب مهم) أو توافيق (ترتيب غير مهم):",
    "categories": [
      "Permutations (Order Matters)",
      "Combinations (Order Irrelevant)"
    ],
    "categories_ar": [
      "تباديل (الترتيب مهم)",
      "توافيق (بدون ترتيب)"
    ],
    "items": [
      {
        "s": "1st, 2nd, 3rd medals among 12 runners",
        "cat": 0
      },
      {
        "s": "Picking 4 equal reviewers from 10",
        "cat": 1
      },
      {
        "s": "3-digit PIN with distinct digits",
        "cat": 0
      },
      {
        "s": "Selecting 2 toppings from 6 choices",
        "cat": 1
      }
    ],
    "items_ar": [
      {
        "s": "توزيع ميداليات الأول والثاني والثالث من ١٢ متسابقاً",
        "cat": 0
      },
      {
        "s": "اختيار ٤ محكمين متكافئين من أصل ١٠",
        "cat": 1
      },
      {
        "s": "رمز سري من ٣ أرقام مرتبة مختلفة",
        "cat": 0
      },
      {
        "s": "اختيار إضافتين من أصل ٦",
        "cat": 1
      }
    ],
    "ex": "Distinct titles/positions require permutations; homogeneous subsets use combinations.",
    "ex_ar": "تعيين المراتب والمناصب يتطلب التباديل والمجموعات المتكافئة تستخدم التوافيق."
  },
  {
    "t": "ord",
    "ti": "Order: Ascending Probability Outcomes",
    "ti_ar": "ترتيب الاحتمالات من الأقل للأكبر",
    "q": "Rank these event probabilities from smallest to largest:",
    "q_ar": "رتّب الأحداث التالية من الأقل احتمالاً للأكبر:",
    "items": [
      "Rolling sum 12 on two fair dice (1/36)",
      "Drawing 1 Ace from standard 52-card deck (1/13)",
      "Two heads on two coin flips (1/4)",
      "At least 1 tail on two coin flips (3/4)"
    ],
    "items_ar": [
      "ظهور مجموع ١٢ بنردين (١/٣٦)",
      "سحب آس من ٥٢ بطاقة (١/١٣)",
      "وجهان في رميتي عملة (١/٤)",
      "ذيل واحد على الأقل في رميتين (٣/٤)"
    ],
    "ex": "1/36 < 1/13 < 1/4 < 3/4.",
    "ex_ar": "الترتيب التصاعدي ١/٣٦ ثم ١/١٣ ثم ١/٤ ثم ٣/٤."
  },
  {
    "t": "num",
    "ti": "Complementary Probability Pair",
    "ti_ar": "الاحتمال المكمل بسحب كرتين",
    "q": "A box contains 4 blue balls and 2 amber balls. Two balls are drawn WITHOUT replacement. What percentage (%) is the probability that AT LEAST ONE drawn ball is amber?",
    "q_ar": "صندوق فيه ٤ كرات زرقاء وكرتان عنبريتان، سُحبت كرتان بدون إرجاع. ما النسبة المئوية (٪) لاحتمال سحب كرة عنبرية واحدة على الأقل؟",
    "a": 60,
    "tol": 0,
    "h": "Compute 1 - P(both blue) = 1 - (4/6)(3/5).",
    "h_ar": "احسب ١ − احتمال سحب الكرتين زرقاوين.",
    "ex": "1 - 2/5 = 3/5 = 60%.",
    "ex_ar": "١ − ٤٠٪ = ٦٠٪."
  }
];
});
