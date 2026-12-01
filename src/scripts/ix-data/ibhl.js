/* Interactive Practice data for /ibhl/ - one entry per chapter section id.
   Shipped as public/js/ix/ibhl.js and loaded only on that track's page by the
   engine in src/scripts/modules/19-interactive-activities-engine-v1.js
   (Plan 5 Phase 5.015, ADR 0033). Entry shapes (qc/mt/tf/sb/sr/fn/num/ord/cat/gp/se/ms) are
   documented there. */
(window.__ixData = window.__ixData || []).push(function (D) {
D["ibhl-overview"] = [
  {
    "t": "qc",
    "ti": "Quick Check: IB Math Analysis & Approaches HL Assessment",
    "ti_ar": "فحص سريع: تقييم رياضيات البكالوريا الدولية (IB) التحليل والطرائق HL",
    "q": "Which three written examination papers comprise the external assessment for IB AA HL?",
    "q_ar": "ما هي أوراق الاختبار التحريري الثلاث التي تشكل التقييم الخارجي لمقرر IB AA HL؟",
    "o": [
      "Paper 1 (non-calc, 2 hr), Paper 2 (calc, 2 hr), and Paper 3 (investigative problem solving, 1 hr)",
      "Paper 1 and Paper 2 only (both calculator allowed)",
      "Paper 1 (multiple choice) and Paper 2 (extended response)",
      "Paper 1 (1 hr) and Paper 2 (3 hr)"
    ],
    "o_ar": [
      "الورقة 1 (بدون آلة حاسبة، ساعتان)، والورقة 2 (مع آلة حاسبة، ساعتان)، والورقة 3 (استقصاء وحل المسائل، ساعة واحدة)",
      "الورقة 1 والورقة 2 فقط (كلاهما مسموح فيهما بالآلة الحاسبة)",
      "الورقة 1 (اختيار من متعدد) والورقة 2 (إجابة مقالية ممتدة)",
      "الورقة 1 (ساعة واحدة) والورقة 2 (3 ساعات)"
    ],
    "a": 0,
    "ex": "IB AA HL external assessment has Paper 1 (no calculator, 110 marks, 2 hours), Paper 2 (graphic display calculator required, 110 marks, 2 hours), and Paper 3 (extended problem-solving / proof investigation, 55 marks, 1 hour).",
    "ex_ar": "يتكون التقييم الخارجي لمقرر IB AA HL من الورقة 1 (ممنوع استخدام الآلة الحاسبة، 110 درجات، ساعتان)، والورقة 2 (تتطلب آلة حاسبة بيانية شاشية GDC، 110 درجات، ساعتان)، والورقة 3 (استقصاء رياضي وحل مسائل وبراهين ممتدة، 55 درجة، ساعة واحدة)."
  },
  {
    "t": "tf",
    "ti": "Reasoning Lab: IB HL Assessment Rules",
    "ti_ar": "مختبر التفكير: قواعد تقييم IB HL",
    "items": [
      {
        "s": "A graphic display calculator (GDC) is allowed on Paper 1 of the IB AA HL exam.",
        "s_ar": "يُسمح باستخدام آلة حاسبة بيانية (GDC) في الورقة 1 من اختبار IB AA HL.",
        "a": false,
        "ex": "Paper 1 strictly prohibits calculators.",
        "ex_ar": "الورقة 1 تمنع استخدام الآلات الحاسبة تماماً وبشكل صارم."
      },
      {
        "s": "Final non-exact answers must be rounded to exactly 3 significant figures unless otherwise stated.",
        "s_ar": "يجب تقريب الإجابات النهائية غير الدقيقة إلى 3 أرقام معنوية تماماً ما لم يُنص على خلاف ذلك.",
        "a": true,
        "ex": "The IB standard requires 3 s.f. for non-exact values.",
        "ex_ar": "تشترط معايير البكالوريا الدولية (IB) التقريب إلى 3 أرقام معنوية (3 s.f.) للقيم غير التامة."
      },
      {
        "s": "The Internal Assessment exploration contributes 20% of the overall final grade.",
        "s_ar": "يساهم الاستقصاء الرياضي للتقييم الداخلي (IA) بنسبة 20% من الدرجة النهائية الإجمالية.",
        "a": true,
        "ex": "The individual IA mathematical exploration accounts for 20%.",
        "ex_ar": "يمثل الاستقصاء الرياضي الفردي للتقييم الداخلي (IA) نسبة 20% من المجموع."
      }
    ]
  },
  {
    "t": "num",
    "ti": "Scoring Lab: IB HL Final Percentage Calculation",
    "ti_ar": "مختبر الدرجات: حساب النسبة المئوية النهائية لـ IB HL",
    "q": "A student scores 88/110 on Paper 1 (30% weight), 88/110 on Paper 2 (30% weight), 44/55 on Paper 3 (20% weight), and 16/20 on the IA (20% weight). What is the student's overall percentage score?",
    "q_ar": "حصل طالب على 88/110 في الورقة 1 (وزنها 30%)، و88/110 في الورقة 2 (وزنها 30%)، و44/55 في الورقة 3 (وزنها 20%)، و16/20 في التقييم الداخلي IA (وزنه 20%). ما هي النسبة المئوية الإجمالية لدرجة الطالب؟",
    "a": 80,
    "tol": 0.1,
    "unit": "%",
    "h": "Notice that each component score is 80% (88/110 = 0.80, 44/55 = 0.80, 16/20 = 0.80).",
    "h_ar": "لاحظ أن كل مكون حقق فيه الطالب 80% (88/110 = 0.80، 44/55 = 0.80، 16/20 = 0.80).",
    "sol": "\\(0.30(80) + 0.30(80) + 0.20(80) + 0.20(80) = 80\\%\\).",
    "sol_ar": "\\(0.30(80) + 0.30(80) + 0.20(80) + 0.20(80) = 80\\%\\)."
  },
  {
    "t": "ord",
    "ti": "Investigation Protocol: Paper 3 Problem-Solving Workflow",
    "ti_ar": "بروتوكول الاستقصاء: خطة عمل حل المسائل في الورقة 3",
    "q": "Order the steps for approaching an unfamiliar extended investigation question on Paper 3:",
    "q_ar": "رتب خطوات التعامل مع سؤال استقصائي ممتد غير مألوف في الورقة 3:",
    "items": [
      "Read the introductory scenario and identify the newly introduced definitions and notation.",
      "Work through initial introductory parts to verify simple baseline test cases and patterns.",
      "Formulate conjectures and connect earlier results using \"Hence\" directives for general cases.",
      "Construct rigorous algebraic proofs using induction, calculus, or matrix transformations.",
      "Reflect on the mathematical limits and domain constraints of the proven model."
    ],
    "items_ar": [
      "قراءة السيناريو التمهيدي وتحديد التعريفات والرموز الاصطلاحية الجديدة المقدمة.",
      "حل الأجزاء التمهيدية الأولى للتحقق من الحالات الأساسية البسيطة واكتشاف الأنماط.",
      "صياغة التخمينات والربط بالنتائج السابقة باستخدام توجيهات \"ومن ثم\" (Hence) للحالات العامة.",
      "بناء براهين جبرية دقيقة باستخدام الاستقراء الرياضي أو التفاضل والتكامل أو تحويلات المصفوفات.",
      "التأمل في الحدود الرياضية وقيود المجال للنموذج الذي تم إثباته."
    ]
  },
  {
    "t": "cat",
    "ti": "Classify Syllabus Topics by Course Stream",
    "ti_ar": "تصنيف موضوعات المنهج حسب مسار المقرر",
    "categories": [
      "Analysis & Approaches HL (AA)",
      "Applications & Interpretation HL (AI)"
    ],
    "categories_ar": [
      "التحليل والطرائق بمستوى عالٍ (AA HL)",
      "التطبيقات والتفسير بمستوى عالٍ (AI HL)"
    ],
    "items": [
      {
        "s": "Formal proof by contradiction and induction",
        "s_ar": "البرهان الصوري بالتناقض والاستقراء الرياضي",
        "cat": 0
      },
      {
        "s": "Transition matrices and Markov chain steady states",
        "s_ar": "مصفوفات الانتقال والحالات المستقرة لسلاسل ماركوف",
        "cat": 1
      },
      {
        "s": "Partial fraction decompositions and integration by parts twice",
        "s_ar": "تفكيك الكسور الجزئية والتكامل بالتجزيء مرتين",
        "cat": 0
      },
      {
        "s": "Kruskal's and Prim's minimum spanning tree algorithms",
        "s_ar": "خوارزميات كروسكال وبريم لشجرة الامتداد الأصغري",
        "cat": 1
      },
      {
        "s": "Maclaurin series expansions and convergence radius",
        "s_ar": "مفكوك متسلسلات ماكلورين ونصف قطر التقارب",
        "cat": 0
      },
      {
        "s": "Coupled differential equations and phase portraits",
        "s_ar": "المعادلات التفاضلية المترابطة ورسوم المستوي الطوري",
        "cat": 1
      }
    ]
  },
  {
    "t": "se",
    "ti": "Spot the Error: Exam Pacing & Time Allocation (Overview)",
    "ti_ar": "اكتشف الخطأ: إدارة الوقت وتوزيع الدرجات (نظرة عامة على رياضيات البكالوريا الدولية للمستوى العالي (IB HL))",
    "q": "A student plans their timing for a 25-question, 38-minute section in IBHL. Which step in their strategy introduces a flaw?",
    "q_ar": "يخطط طالب لتوزيع وقته في قسم مكوّن من 25 سؤالاً خلال 38 دقيقة. أي خطوة تتضمن خللاً منهجياً؟",
    "steps": [
      "Compute average time budget per question: \\(\\frac{38\\times 60}{25} = 91\\) seconds.",
      "Complete a first pass of straightforward items in roughly \\(64\\) seconds each to bank time.",
      "Spend \\(9\\) minutes stuck on a single hard item before reading the remaining 13 questions.",
      "Reserve the final \\(4\\) minutes to verify flagged items and ensure no unanswered blanks remain."
    ],
    "steps_ar": [
      "حساب متوسط الزمن لكل سؤال: \\(\\frac{38\\times 60}{25} = 91\\) ثانية.",
      "إنجاز الجولة الأولى للأسئلة المباشرة خلال نحو \\(64\\) ثانية للسؤال لتوفير الوقت.",
      "قضاء \\(9\\) دقائق متواصلة على سؤال صعب واحد قبل قراءة بقية الأسئلة (13 سؤالاً).",
      "تخصيص آخر \\(4\\) دقائق لمراجعة الأسئلة المعلّمة والتأكد من عدم ترك أي إجابة فارغة."
    ],
    "errorStep": 3,
    "reasons": [
      "Sinking 9 minutes into one question sacrifices 5–6 solvable equal-weight items later in the section; hard items should be flagged for Pass 2.",
      "Average time per question should be computed by multiplying minutes by questions.",
      "You should leave unanswered blanks when there is no guessing penalty."
    ],
    "reasons_ar": [
      "استنزاف 9 دقائق في سؤال واحد يضيع 5–6 أسئلة قابلة للحل بنفس الوزن لاحقاً؛ يجب تعليم السؤال الصعب والعودة إليه في الجولة الثانية.",
      "يُحسب متوسط الزمن بضرب الدقائق في عدد الأسئلة.",
      "يفضّل ترك الأسئلة الصعبة فارغة حتى عند عدم وجود خصم على التخمين."
    ],
    "correctReason": 0
  },
  {
    "t": "ms",
    "ti": "Examiner Mode: Pacing Audit & Target Score Plan (Overview)",
    "ti_ar": "وضع المصحح: خطة إدارة الوقت والدرجة المستهدفة (نظرة عامة على رياضيات البكالوريا الدولية للمستوى العالي (IB HL))",
    "q": "A practice section has \\(25\\) equal-weight questions in \\(38\\) minutes with no penalty for wrong guesses. A student answers \\(20\\) correctly on Pass 1–2. (a) Find the exact seconds-per-question budget and accuracy percentage. (b) State the optimal triage rule for the remaining \\(5\\) flagged questions.",
    "q_ar": "يتكون قسم تدريبي من \\(25\\) سؤالاً متساوية الوزن في \\(38\\) دقيقة دون خصم على الإجابات الخاطئة. أجاب طالب عن \\(20\\) سؤالاً بشكل صحيح. (أ) أوجد الزمن المخصص لكل سؤال بالثواني ونسبة الدقة المئوية. (ب) اذكر قاعدة الفرز المثلى للأسئلة المتبقية وعددها \\(5\\).",
    "parts": [
      {
        "label": "Part (a) — Time Budget & Raw Accuracy",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "Time per item: \\(\\frac{2280}{25} = 91\\text{ s}\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "Raw score percentage: \\(\\frac{20}{25} \\times 100\\% \\approx 80\\%\\)."
          }
        ]
      },
      {
        "label": "Part (b) — Elimination & Zero-Blank Rule",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "Eliminate clearly invalid distractors using dimensional/sign/boundary checks."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "Select the best remaining option on all \\(5\\) items before time expires (expected gain \\(> 0\\) with no guessing penalty)."
          }
        ]
      }
    ],
    "parts_ar": [
      {
        "label": "الجزء (أ) — ميزانية الوقت ونسبة الدقة",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "الزمن لكل سؤال: \\(\\frac{2280}{25} = 91\\) ثانية."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "النسبة المئوية للدرجة الخام: \\(\\frac{20}{25} \\times 100\\% \\approx 80\\%\\)."
          }
        ]
      },
      {
        "label": "الجزء (ب) — استبعاد البدائل وعدم ترك فراغات",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "استبعاد الخيارات المستحيلة عبر فحص الإشارة أو القيم الحدية."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "اختيار أفضل إجابة لجميع الأسئلة المتبقية (5) قبل انتهاء الوقت لعدم وجود خصم."
          }
        ]
      }
    ]
  },
  {
    "t": "sb",
    "ti": "Step Builder: Exam Time & Score Budget (Overview)",
    "ti_ar": "بناء الخطوات: حساب ميزانية الوقت والدرجة (نظرة عامة على رياضيات البكالوريا الدولية للمستوى العالي (IB HL))",
    "steps": [
      {
        "l": "Convert \\(38\\) minutes into total seconds:",
        "a": "2280",
        "h": "Multiply 38 by 60."
      },
      {
        "l": "Divide by \\(25\\) questions to get seconds per question:",
        "a": "91",
        "h": "Compute 2280 / 25."
      },
      {
        "l": "If you answer \\(20\\) out of \\(25\\) correctly, how many items remain for review?",
        "a": "5",
        "h": "Subtract 20 from 25."
      }
    ],
    "steps_ar": [
      {
        "l": "حوّل \\(38\\) دقيقة إلى إجمالي الثواني:",
        "a": "2280",
        "h": "اضرب 38 في 60."
      },
      {
        "l": "اقسم على \\(25\\) سؤالاً لإيجاد عدد الثواني لكل سؤال:",
        "a": "91",
        "h": "احسب 2280 ÷ 25."
      },
      {
        "l": "إذا حللت \\(20\\) من أصل \\(25\\)، فكم سؤالاً يتبقى للمراجعة؟",
        "a": "5",
        "h": "اطرح 20 من 25."
      }
    ]
  },
  {
    "t": "mt",
    "ti": "Matching: High-Yield Exam Tactics (Overview)",
    "ti_ar": "مطابقة: تكتيكات الحل السريع والتحقق (نظرة عامة على رياضيات البكالوريا الدولية للمستوى العالي (IB HL))",
    "p": [
      {
        "l": "Pass 1 (64 s/item)",
        "r": "Solve direct items immediately to bank guaranteed marks"
      },
      {
        "l": "Boundary / Sign Sanity Check",
        "r": "Eliminate options with impossible signs, units, or limiting values"
      },
      {
        "l": "Back-Solving from Choices",
        "r": "Substitute middle option first when algebraic setup is slow"
      },
      {
        "l": "Final 3-Minute Sweep",
        "r": "Verify flagged items and confirm zero unanswered questions"
      }
    ],
    "p_ar": [
      {
        "l": "الجولة الأولى (64 ث/سؤال)",
        "r": "حل الأسئلة المباشرة فوراً لتأمين الدرجات المضمونة"
      },
      {
        "l": "فحص الإشارة والقيم الحدية",
        "r": "استبعاد الخيارات ذات الإشارات أو الوحدات المستحيلة رياضياً"
      },
      {
        "l": "التجريب العكسي للخيارات",
        "r": "تعويض الخيار الأوسط أولاً عندما يكون البناء الجبري طويلاً"
      },
      {
        "l": "مراجعة الدقائق الثلاث الأخيرة",
        "r": "مراجعة الأسئلة المعلّمة والتأكد من عدم ترك أي فراغ"
      }
    ]
  }
];
D["ibhl-t1"] = [
  {
    "t": "qc",
    "ti": "Quick Check: Modulus and Argument of Complex Numbers",
    "ti_ar": "فحص سريع: مقياس وسعة الأعداد المركبة",
    "q": "What is the modulus of the complex number \\(z = 5 - 12i\\)?",
    "q_ar": "ما هو مقياس العدد المركب \\(z = 5 - 12i\\)؟",
    "o": [
      "13",
      "17",
      "7",
      "\\(\\sqrt{119}\\)"
    ],
    "o_ar": [
      "13",
      "17",
      "7",
      "\\(\\sqrt{119}\\)"
    ],
    "a": 0,
    "ex": "\\(|z| = \\sqrt{5^2 + (-12)^2} = \\sqrt{25 + 144} = \\sqrt{169} = 13\\).",
    "ex_ar": "\\(|z| = \\sqrt{5^2 + (-12)^2} = \\sqrt{25 + 144} = \\sqrt{169} = 13\\)."
  },
  {
    "t": "tf",
    "ti": "Reasoning Lab: Complex Numbers & De Moivre's Theorem",
    "ti_ar": "مختبر التفكير: الأعداد المركبة ونظرية دي موافر",
    "items": [
      {
        "s": "For any complex numbers \\(z_1, z_2\\), \\(|z_1 z_2| = |z_1||z_2|\\).",
        "s_ar": "لأي عددين مركبين \\(z_1, z_2\\)، يكون \\(|z_1 z_2| = |z_1||z_2|\\).",
        "a": true,
        "ex": "The modulus of a product equals the product of the moduli.",
        "ex_ar": "مقياس حاصل الضرب يساوي حاصل ضرب المقياسين."
      },
      {
        "s": "\\(\\arg(z_1 / z_2) = \\arg(z_1) + \\arg(z_2)\\).",
        "s_ar": "\\(\\arg(z_1 / z_2) = \\arg(z_1) + \\arg(z_2)\\).",
        "a": false,
        "ex": "The argument of a quotient is \\(\\arg(z_1) - \\arg(z_2)\\).",
        "ex_ar": "سعة ناتج القسمة هي \\(\\arg(z_1) - \\arg(z_2)\\)."
      },
      {
        "s": "According to De Moivre's theorem, \\((\\cos\\theta + i\\sin\\theta)^n = \\cos(n\\theta) + i\\sin(n\\theta)\\) for all integer \\(n\\).",
        "s_ar": "وفقاً لنظرية دي موافر، فإن \\((\\cos\\theta + i\\sin\\theta)^n = \\cos(n\\theta) + i\\sin(n\\theta)\\) لكل عدد صحيح \\(n\\).",
        "a": true,
        "ex": "De Moivre's theorem holds for all integers.",
        "ex_ar": "نظرية دي موافر صحيحة لجميع الأعداد الصحيحة."
      }
    ]
  },
  {
    "t": "num",
    "ti": "Calculation Lab: Complex Root Modulus",
    "ti_ar": "مختبر الحساب: مقياس الجذور المركبة",
    "q": "If \\(z^4 = -16\\), what is the modulus \\(|z|\\) of each of the 4 complex roots?",
    "q_ar": "إذا كان \\(z^4 = -16\\)، فما هو المقياس \\(|z|\\) لكل جذر من الجذور المركبة الأربعة؟",
    "a": 2,
    "tol": 0.01,
    "h": "Take the fourth root of \\(|-16| = 16\\).",
    "h_ar": "خذ الجذر الرابع للمقياس \\(|-16| = 16\\).",
    "sol": "\\(|z|^4 = |-16| = 16 \\implies |z| = 16^{1/4} = 2\\).",
    "sol_ar": "\\(|z|^4 = |-16| = 16 \\implies |z| = 16^{1/4} = 2\\)."
  },
  {
    "t": "ord",
    "ti": "Proof Protocol: Mathematical Induction Workflow",
    "ti_ar": "بروتوكول البرهان: خطة عمل الاستقراء الرياضي",
    "q": "Arrange the sequence of steps for proving a proposition \\(P(n)\\) by mathematical induction for all \\(n \\in \\mathbb{Z}^+\\):",
    "q_ar": "رتب خطوات برهان القضية \\(P(n)\\) بالاستقراء الرياضي لكل \\(n \\in \\mathbb{Z}^+\\):",
    "items": [
      "State the proposition \\(P(n)\\) clearly for integers \\(n \\ge 1\\).",
      "Verify the base step: evaluate LHS and RHS for \\(n = 1\\) and show \\(P(1)\\) is true.",
      "State the induction hypothesis: assume \\(P(k)\\) is true for an integer \\(k \\ge 1\\).",
      "Express \\(P(k+1)\\) and algebraically simplify using the assumption to establish \\(P(k+1)\\).",
      "Conclude: since \\(P(1)\\) is true and \\(P(k) \\implies P(k+1)\\), \\(P(n)\\) is true for all \\(n \\in \\mathbb{Z}^+\\) by PMI."
    ],
    "items_ar": [
      "صياغة القضية \\(P(n)\\) بوضوح لجميع الأعداد الصحيحة \\(n \\ge 1\\).",
      "التحقق من خطوة الأساس: حساب الطرف الأيسر والأيمن عند \\(n = 1\\) وإثبات صحة \\(P(1)\\).",
      "صياغة فرضية الاستقراء: افتراض صحة \\(P(k)\\) لعدد صحيح \\(k \\ge 1\\).",
      "كتابة \\(P(k+1)\\) والتبسيط جبرياً باستخدام الفرضية لإثبات صحة \\(P(k+1)\\).",
      "الاستنتاج: بما أن \\(P(1)\\) صحيحة و\\(P(k) \\implies P(k+1)\\)، فإن \\(P(n)\\) صحيحة لجميع \\(n \\in \\mathbb{Z}^+\\) بمبدأ الاستقراء الرياضي."
    ]
  },
  {
    "t": "cat",
    "ti": "Classify Complex Number Expressions by Representation Form",
    "ti_ar": "تصنيف مقادير الأعداد المركبة حسب صيغة التمثيل",
    "categories": [
      "Cartesian Form (x + iy)",
      "Polar Form (r cis θ)",
      "Euler Exponential Form (r e^{iθ})"
    ],
    "categories_ar": [
      "الصيغة الديكارتية (x + iy)",
      "الصيغة القطبية (r cis θ)",
      "صيغة أويلر الأسية (r e^{iθ})"
    ],
    "items": [
      {
        "s": "\\(3 - 4i\\)",
        "s_ar": "\\(3 - 4i\\)",
        "cat": 0
      },
      {
        "s": "\\(2\\left(\\cos\\frac{\\pi}{3} + i\\sin\\frac{\\pi}{3}\\right)\\)",
        "s_ar": "\\(2\\left(\\cos\\frac{\\pi}{3} + i\\sin\\frac{\\pi}{3}\\right)\\)",
        "cat": 1
      },
      {
        "s": "\\(5e^{i\\pi/4}\\)",
        "s_ar": "\\(5e^{i\\pi/4}\\)",
        "cat": 2
      },
      {
        "s": "\\(-\\sqrt{3} + i\\)",
        "s_ar": "\\(-\\sqrt{3} + i\\)",
        "cat": 0
      },
      {
        "s": "\\(4\\operatorname{cis}\\left(-\\frac{\\pi}{6}\\right)\\)",
        "s_ar": "\\(4\\operatorname{cis}\\left(-\\frac{\\pi}{6}\\right)\\)",
        "cat": 1
      },
      {
        "s": "\\(\\sqrt{2}e^{-i\\pi/2}\\)",
        "s_ar": "\\(\\sqrt{2}e^{-i\\pi/2}\\)",
        "cat": 2
      }
    ]
  },
  {
    "t": "se",
    "ti": "Spot the Error: Complex Conjugate Division & \\(i^2\\) Sign (Algebra, Proof & Complex Numbers)",
    "ti_ar": "اكتشف الخطأ: قسمة الأعداد المركبة وإشارة \\(i^2\\) (الموضوع ١ · الجبر والبرهان الرياضي والأعداد المركبة)",
    "q": "A student simplifies \\(\\dfrac{25}{3 - 4i}\\). Which step introduces an algebraic error?",
    "q_ar": "يبسّط طالب الكسر المركب \\(\\dfrac{25}{3 - 4i}\\). أي خطوة تتضمن خطأ جبرياً؟",
    "steps": [
      "Multiply numerator and denominator by the conjugate \\(3 + 4i\\).",
      "Expand the denominator as \\((3)^2 - (4)^2 = -7\\) instead of \\(a^2 - b^2 i^2 = a^2 + b^2 = 25\\).",
      "Divide numerator by the wrong denominator."
    ],
    "steps_ar": [
      "ضرب البسط والمقام في المرافق \\(3 + 4i\\).",
      "فك المقام في صورة \\((3)^2 - (4)^2 = -7\\) بدلاً من \\(a^2 + b^2 = 25\\).",
      "قسمة البسط على المقام الخاطئ."
    ],
    "errorStep": 2,
    "reasons": [
      "Because \\(i^2 = -1\\), \\((a - bi)(a + bi) = a^2 - b^2 i^2 = a^2 + b^2 = 25\\), giving \\(3 + 4i\\).",
      "You should multiply by \\(3 - 4i\\) instead of the conjugate.",
      "\\(i^2\\) equals \\(+1\\)."
    ],
    "reasons_ar": [
      "لأن \\(i^2 = -1\\)، فإن \\((a - bi)(a + bi) = a^2 + b^2 = 25\\)، والناتج الصحيح هو \\(3 + 4i\\).",
      "يجب الضرب في \\(3 - 4i\\) بدلاً من المرافق.",
      "قيمة \\(i^2\\) تساوي \\(+1\\)."
    ],
    "correctReason": 0
  },
  {
    "t": "ms",
    "ti": "Examiner Mode: Modulus, Conjugate Division & De Moivre (Algebra, Proof & Complex Numbers)",
    "ti_ar": "وضع المصحح: المقياس والمرافق ومبرهنة دي موافر (الموضوع ١ · الجبر والبرهان الرياضي والأعداد المركبة)",
    "q": "Let \\(z = 3 - 4i\\). (a) Find \\(|z|\\), \\(\\bar{z}\\), and express \\(\\dfrac{25}{z}\\) in \\(x + yi\\) form. (b) Use De Moivre’s theorem to evaluate \\((2 e^{i\\pi/6})^3\\) in Cartesian form.",
    "q_ar": "ليكن \\(z = 3 - 4i\\). (أ) أوجد \\(|z|\\) و\\(\\bar{z}\\) وعبّر عن \\(\\dfrac{25}{z}\\) بالصورة \\(x + yi\\). (ب) استعمل مبرهنة دي موافر لحساب \\((2 e^{i\\pi/6})^3\\) بالصورة الديكارتية.",
    "parts": [
      {
        "label": "Part (a) — Modulus & Conjugate Division",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "\\(|z| = \\sqrt{3^2 + (-4)^2} = 5\\), \\(\\bar{z} = 3 + 4i\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "\\(\\dfrac{25}{z} = \\dfrac{25\\bar{z}}{|z|^2} = 3 + 4i\\)."
          }
        ]
      },
      {
        "label": "Part (b) — De Moivre Evaluation",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "\\((2 e^{i\\pi/6})^3 = 2^3 e^{i(3\\pi/6)} = 8 e^{i\\pi/2}\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "\\(8(\\cos\\frac{\\pi}{2} + i\\sin\\frac{\\pi}{2}) = 8i\\)."
          }
        ]
      }
    ],
    "parts_ar": [
      {
        "label": "الجزء (أ) — المقياس والقسمة بالمرافق",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "\\(|z| = 5\\) والمرافق \\(\\bar{z} = 3 + 4i\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "\\(\\dfrac{25}{z} = 3 + 4i\\)."
          }
        ]
      },
      {
        "label": "الجزء (ب) — تطبيق مبرهنة دي موافر",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "\\((2 e^{i\\pi/6})^3 = 8 e^{i\\pi/2}\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "بالصورة الديكارتية: \\(8(\\cos\\frac{\\pi}{2} + i\\sin\\frac{\\pi}{2}) = 8i\\)."
          }
        ]
      }
    ]
  },
  {
    "t": "sb",
    "ti": "Step Builder: Complex Modulus & Powers of i (Algebra, Proof & Complex Numbers)",
    "ti_ar": "بناء الخطوات: مقياس العدد المركب وقوى i (الموضوع ١ · الجبر والبرهان الرياضي والأعداد المركبة)",
    "steps": [
      {
        "l": "Compute \\(|3 - 4i| =\\)",
        "a": "5",
        "h": "Compute √(9 + 16)."
      },
      {
        "l": "Compute \\((3 - 4i)(3 + 4i) =\\)",
        "a": "25",
        "h": "Use a² + b²."
      },
      {
        "l": "Evaluate \\(i^{12} =\\)",
        "a": "1",
        "h": "12 is a multiple of 4."
      }
    ],
    "steps_ar": [
      {
        "l": "احسب المقياس \\(|3 - 4i| =\\)",
        "a": "5",
        "h": "احسب √(9 + 16)."
      },
      {
        "l": "احسب حاصل الضرب في المرافق \\((3 - 4i)(3 + 4i) =\\)",
        "a": "25",
        "h": "استعمل a² + b²."
      },
      {
        "l": "احسب قيمة \\(i^{12} =\\)",
        "a": "1",
        "h": "الأس 12 من مضاعفات 4."
      }
    ]
  },
  {
    "t": "mt",
    "ti": "Matching: Argand Loci & Complex Identities (Algebra, Proof & Complex Numbers)",
    "ti_ar": "مطابقة: المحال الهندسية في مستوى أرجاند والأعداد المركبة (الموضوع ١ · الجبر والبرهان الرياضي والأعداد المركبة)",
    "p": [
      {
        "l": "\\(z \\bar{z}\\) for \\(z = 3 + 4i\\)",
        "r": "\\(|z|^2 = 25\\)"
      },
      {
        "l": "Argand locus \\(|z - z_0| = R\\)",
        "r": "Circle centered at \\(z_0\\) with radius \\(R\\)"
      },
      {
        "l": "Argand locus \\(|z - z_1| = |z - z_2|\\)",
        "r": "Perpendicular bisector of segment \\(z_1 z_2\\)"
      },
      {
        "l": "Multiplication by \\(i\\)",
        "r": "Counterclockwise rotation by \\(90^\\circ\\) (\\(\\pi/2\\) rad)"
      }
    ],
    "p_ar": [
      {
        "l": "\\(z \\bar{z}\\) للعدد \\(z = 3 + 4i\\)",
        "r": "\\(|z|^2 = 25\\)"
      },
      {
        "l": "المحل الهندسي \\(|z - z_0| = R\\)",
        "r": "دائرة مركزها \\(z_0\\) ونصف قطرها \\(R\\)"
      },
      {
        "l": "المحل الهندسي \\(|z - z_1| = |z - z_2|\\)",
        "r": "العمود المنصّف للقطعة الواصلة بين \\(z_1\\) و\\(z_2\\)"
      },
      {
        "l": "الضرب في الوحدة التخيلية \\(i\\)",
        "r": "دوران عكس عقارب الساعة بزاوية \\(90^\\circ\\)"
      }
    ]
  }
];
D["ibhl-t2"] = [
  {
    "t": "qc",
    "ti": "Quick Check: Modulus Function Equation",
    "ti_ar": "فحص سريع: معادلة دالة المقياس",
    "q": "How many real solutions exist for the equation \\(|2x - 3| = -5\\)?",
    "q_ar": "كم عدداً حقيقياً يمثل حلاً للمعادلة \\(|2x - 3| = -5\\)؟",
    "o": [
      "0",
      "1",
      "2",
      "Infinitely many"
    ],
    "o_ar": [
      "0",
      "1",
      "2",
      "عدد لا نهائي"
    ],
    "a": 0,
    "ex": "The absolute value of any real expression is non-negative (\\(\\ge 0\\)), so it can never equal \\(-5\\).",
    "ex_ar": "القيمة المطلقة لأي مقدار حقيقي هي دائماً غير سالبة (\\(\\ge 0\\))، لذا لا يمكن أبداً أن تساوي \\(-5\\)."
  },
  {
    "t": "tf",
    "ti": "Reasoning Lab: Inverse Functions and Composite Properties",
    "ti_ar": "مختبر التفكير: الدوال العكسية والخصائص التركيبية",
    "items": [
      {
        "s": "A function \\(f(x)\\) has an inverse function \\(f^{-1}(x)\\) if and only if \\(f\\) is bijective (one-to-one and onto).",
        "s_ar": "تكون للدالة \\(f(x)\\) دالة عكسية \\(f^{-1}(x)\\) إذا وفقط إذا كانت \\(f\\) تقابلاً (أحادية وشاملة).",
        "a": true,
        "ex": "A unique inverse requires injectivity and surjectivity.",
        "ex_ar": "وجود دالة عكسية وحيدة يتطلب أن تكون الدالة متباينة وشاملة."
      },
      {
        "s": "The graph of \\(y = f^{-1}(x)\\) is a reflection of \\(y = f(x)\\) in the line \\(y = -x\\).",
        "s_ar": "التمثيل البياني لـ \\(y = f^{-1}(x)\\) هو انعكاس لـ \\(y = f(x)\\) حول المستقيم \\(y = -x\\).",
        "a": false,
        "ex": "The reflection is across the line \\(y = x\\).",
        "ex_ar": "الانعكاس يكون حول المستقيم \\(y = x\\)."
      },
      {
        "s": "The domain of \\(f^{-1}\\) is equal to the range of \\(f\\).",
        "s_ar": "مجال الدالة \\(f^{-1}\\) يساوي مدى الدالة \\(f\\).",
        "a": true,
        "ex": "Input and output sets are swapped for inverse functions.",
        "ex_ar": "تتبادل مجموعات المدخلات والمخرجات في الدوال العكسية."
      }
    ]
  },
  {
    "t": "num",
    "ti": "Calculation Lab: Solving a Modulus Equation",
    "ti_ar": "مختبر الحساب: حل معادلة مقياس",
    "q": "Find the positive value of \\(x\\) satisfying \\(|3x - 6| = 12\\).",
    "q_ar": "أوجد القيمة الموجبة لـ \\(x\\) التي تحقق \\(|3x - 6| = 12\\).",
    "a": 6,
    "tol": 0.01,
    "h": "Split into two linear equations: \\(3x - 6 = 12\\) or \\(3x - 6 = -12\\).",
    "h_ar": "قسّم المعادلة إلى معادلتين خطيتين: \\(3x - 6 = 12\\) أو \\(3x - 6 = -12\\).",
    "sol": "\\(3x - 6 = 12 \\implies 3x = 18 \\implies x = 6\\). (The negative root is \\(x = -2\\)).",
    "sol_ar": "\\(3x - 6 = 12 \\implies 3x = 18 \\implies x = 6\\). (والجذر السالب هو \\(x = -2\\))."
  },
  {
    "t": "ord",
    "ti": "Algebra Protocol: Finding the Inverse Function of a Rational Function",
    "ti_ar": "بروتوكول الجبر: إيجاد الدالة العكسية لدالة نسبية",
    "q": "Arrange the steps for finding the inverse of \\(f(x) = \\dfrac{2x + 1}{x - 3}\\):",
    "q_ar": "رتب خطوات إيجاد الدالة العكسية لـ \\(f(x) = \\dfrac{2x + 1}{x - 3}\\):",
    "items": [
      "Replace \\(f(x)\\) with \\(y\\): \\(y = \\dfrac{2x + 1}{x - 3}\\).",
      "Interchange variables \\(x\\) and \\(y\\): \\(x = \\dfrac{2y + 1}{y - 3}\\).",
      "Multiply both sides by \\((y - 3)\\) to clear the denominator: \\(x(y - 3) = 2y + 1\\).",
      "Collect all terms containing \\(y\\) on one side: \\(xy - 2y = 3x + 1\\).",
      "Factor out \\(y\\) and divide to solve for \\(f^{-1}(x) = \\dfrac{3x + 1}{x - 2}\\)."
    ],
    "items_ar": [
      "استبدال \\(f(x)\\) بـ \\(y\\): \\(y = \\dfrac{2x + 1}{x - 3}\\).",
      "تبديل المتغيرين \\(x\\) و\\(y\\): \\(x = \\dfrac{2y + 1}{y - 3}\\).",
      "ضرب الطرفين في \\((y - 3)\\) للتخلص من المقام: \\(x(y - 3) = 2y + 1\\).",
      "تجميع كل الحدود التي تحتوي على \\(y\\) في طرف واحد: \\(xy - 2y = 3x + 1\\).",
      "أخذ \\(y\\) كعامل مشترك والقسمة للحصول على \\(f^{-1}(x) = \\dfrac{3x + 1}{x - 2}\\)."
    ]
  },
  {
    "t": "cat",
    "ti": "Classify Function Transformations",
    "ti_ar": "تصنيف تحويلات الدوال",
    "categories": [
      "Horizontal Transformation",
      "Vertical Transformation"
    ],
    "categories_ar": [
      "تحويل أفقي",
      "تحويل رأسي"
    ],
    "items": [
      {
        "s": "\\(y = f(x - 4)\\) (Shift right by 4 units)",
        "s_ar": "\\(y = f(x - 4)\\) (إزاحة لليمين بمقدار 4 وحدات)",
        "cat": 0
      },
      {
        "s": "\\(y = f(x) + 5\\) (Shift upward by 5 units)",
        "s_ar": "\\(y = f(x) + 5\\) (إزاحة لأعلى بمقدار 5 وحدات)",
        "cat": 1
      },
      {
        "s": "\\(y = f(2x)\\) (Compress horizontally by factor of 1/2)",
        "s_ar": "\\(y = f(2x)\\) (انضغاط أفقي بمعامل 1/2)",
        "cat": 0
      },
      {
        "s": "\\(y = 3f(x)\\) (Stretch vertically by factor of 3)",
        "s_ar": "\\(y = 3f(x)\\) (تمدد رأسي بمعامل 3)",
        "cat": 1
      },
      {
        "s": "\\(y = f(-x)\\) (Reflection across the y-axis)",
        "s_ar": "\\(y = f(-x)\\) (انعكاس حول محور y)",
        "cat": 0
      },
      {
        "s": "\\(y = -f(x)\\) (Reflection across the x-axis)",
        "s_ar": "\\(y = -f(x)\\) (انعكاس حول محور x)",
        "cat": 1
      }
    ]
  },
  {
    "t": "se",
    "ti": "Spot the Error: Composite Order & Inverse Domain (Functions (HL Extensions))",
    "ti_ar": "اكتشف الخطأ: ترتيب تركيب الدوال ومجال المعكوس (الموضوع ٢ · الدوال والتحويلات (توسعات المستوى العالي HL))",
    "q": "Let \\(f(x) = 5x + 5\\) and \\(g(x) = x^2 + 1\\). A student evaluates \\((f \\circ g)(3)\\). Which step is wrong?",
    "q_ar": "لتكن \\(f(x) = 5x + 5\\) و\\(g(x) = x^2 + 1\\). يحسب طالب \\((f \\circ g)(3)\\). أي خطوة خاطئة؟",
    "steps": [
      "Write \\((f \\circ g)(3) = g(f(3))\\) by applying \\(f\\) first instead of \\(g\\).",
      "Compute \\(f(3) = 20\\).",
      "Square and add \\(1\\) to get \\(401\\)."
    ],
    "steps_ar": [
      "كتابة \\((f \\circ g)(3) = g(f(3))\\) بتطبيق \\(f\\) أولاً بدلاً من \\(g\\).",
      "حساب \\(f(3) = 20\\).",
      "التربيع وإضافة \\(1\\) للحصول على \\(401\\)."
    ],
    "errorStep": 1,
    "reasons": [
      "By definition \\((f \\circ g)(x) = f(g(x))\\): evaluate the inner function \\(g(3) = 10\\) first, then \\(f(10) = 55\\).",
      "Function composition is always commutative.",
      "You must multiply \\(f(3)\\) by \\(g(3)\\)."
    ],
    "reasons_ar": [
      "حسب التعريف \\((f \\circ g)(x) = f(g(x))\\): نحسب الدالة الداخلية أولاً \\(g(3) = 10\\) ثم \\(f(10) = 55\\).",
      "تركيب الدوال عملية إبدالية دائماً.",
      "يجب ضرب \\(f(3)\\) في \\(g(3)\\)."
    ],
    "correctReason": 0
  },
  {
    "t": "ms",
    "ti": "Examiner Mode: One-to-One Domain Restriction & Inverse (Functions (HL Extensions))",
    "ti_ar": "وضع المصحح: تقييد المجال وإيجاد الدالة العكسية (الموضوع ٢ · الدوال والتحويلات (توسعات المستوى العالي HL))",
    "q": "Let \\(h(x) = (x - 5)^2 + 5\\) for \\(x \\ge 5\\). (a) State the range of \\(h\\) and explain why \\(h^{-1}\\) exists on \\(x \\ge 5\\). (b) Find \\(h^{-1}(x)\\) and state its domain.",
    "q_ar": "لتكن \\(h(x) = (x - 5)^2 + 5\\) حيث \\(x \\ge 5\\). (أ) اذكر مدى \\(h\\) وفسّر سبب وجود معكوس لها. (ب) أوجد \\(h^{-1}(x)\\) وحدد مجالها.",
    "parts": [
      {
        "label": "Part (a) — Range & Injectivity",
        "marks": 2,
        "rubric": [
          {
            "code": "B1",
            "marks": 1,
            "text": "Range of \\(h\\) is \\([ 5, \\infty )\\) since \\((x - 5)^2 \\ge 0\\)."
          },
          {
            "code": "B1",
            "marks": 1,
            "text": "For \\(x \\ge 5\\), \\(h\\) is strictly increasing (one-to-one / passes horizontal line test)."
          }
        ]
      },
      {
        "label": "Part (b) — Inverse Formula & Domain",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "Solve \\(y = (x - 5)^2 + 5 \\implies x = 5 + \\sqrt{y - 5}\\) (choosing \\(+\\) branch for \\(x \\ge 5\\))."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "\\(h^{-1}(x) = 5 + \\sqrt{x - 5}\\) with domain \\(x \\ge 5\\)."
          }
        ]
      }
    ],
    "parts_ar": [
      {
        "label": "الجزء (أ) — المدى وشرط التباين (واحد لواحد)",
        "marks": 2,
        "rubric": [
          {
            "code": "B1",
            "marks": 1,
            "text": "مدى الدالة \\(h\\) هو \\([ 5, \\infty )\\) لأن \\((x - 5)^2 \\ge 0\\)."
          },
          {
            "code": "B1",
            "marks": 1,
            "text": "على الفترة \\(x \\ge 5\\) الدالة متزايدة تماماً (واحد لواحد)."
          }
        ]
      },
      {
        "label": "الجزء (ب) — قاعدة المعكوس ومجاله",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "حل المعادلة بدلالة \\(x\\) مع اختيار الفرع الموجب: \\(x = 5 + \\sqrt{y - 5}\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "\\(h^{-1}(x) = 5 + \\sqrt{x - 5}\\) ومجالها \\(x \\ge 5\\)."
          }
        ]
      }
    ]
  },
  {
    "t": "sb",
    "ti": "Step Builder: Composite & Inverse Function Evaluation (Functions (HL Extensions))",
    "ti_ar": "بناء الخطوات: حساب التركيب والمعكوس (الموضوع ٢ · الدوال والتحويلات (توسعات المستوى العالي HL))",
    "steps": [
      {
        "l": "For \\(f(x) = 5x + 5\\) and \\(g(x) = x^2 + 1\\), find \\(g(3) =\\)",
        "a": "10",
        "h": "Compute 3² + 1."
      },
      {
        "l": "Now evaluate \\(f(g(3)) = f(10) =\\)",
        "a": "55",
        "h": "Compute 5×10 + 5."
      },
      {
        "l": "Evaluate \\(f^{-1}(20) =\\)",
        "a": "3",
        "h": "Solve 5x + 5 = 20."
      }
    ],
    "steps_ar": [
      {
        "l": "للدالتين \\(f(x) = 5x + 5\\) و\\(g(x) = x^2 + 1\\)، أوجد \\(g(3) =\\)",
        "a": "10",
        "h": "احسب 3² + 1."
      },
      {
        "l": "الآن احسب \\(f(g(3)) = f(10) =\\)",
        "a": "55",
        "h": "احسب 5×10 + 5."
      },
      {
        "l": "أوجد قيمة المعكوس \\(f^{-1}(20) =\\)",
        "a": "3",
        "h": "حل المعادلة 5x + 5 = 20."
      }
    ]
  },
  {
    "t": "mt",
    "ti": "Matching: Function Transformations & Inverse Rules (Functions (HL Extensions))",
    "ti_ar": "مطابقة: تحويلات الدوال وقواعد المعكوس (الموضوع ٢ · الدوال والتحويلات (توسعات المستوى العالي HL))",
    "p": [
      {
        "l": "Graph of \\(y = f^{-1}(x)\\)",
        "r": "Reflection of \\(y = f(x)\\) across \\(y = x\\)"
      },
      {
        "l": "Domain of \\(f^{-1}\\)",
        "r": "Exact range of \\(f\\)"
      },
      {
        "l": "Transformation \\(y = f(x - 5) + 5\\)",
        "r": "Shift right \\(5\\) units and up \\(5\\) units"
      },
      {
        "l": "Modulus graph \\(y = |f(x)|\\)",
        "r": "Reflects portions where \\(f(x) < 0\\) above the \\(x\\)-axis"
      }
    ],
    "p_ar": [
      {
        "l": "منحنى المعكوس \\(y = f^{-1}(x)\\)",
        "r": "انعكاس منحنى \\(y = f(x)\\) حول المستقيم \\(y = x\\)"
      },
      {
        "l": "مجال الدالة العكسية \\(f^{-1}\\)",
        "r": "يساوي مدى الدالة الأصلية \\(f\\) تماماً"
      },
      {
        "l": "التحويل \\(y = f(x - 5) + 5\\)",
        "r": "إزاحة لليمين \\(5\\) وحدات ولأعلى \\(5\\) وحدات"
      },
      {
        "l": "منحنى القيمة المطلقة \\(y = |f(x)|\\)",
        "r": "يعكس الأجزاء السالبة \\(f(x) < 0\\) فوق محور السينات"
      }
    ]
  }
];
D["ibhl-t3"] = [
  {
    "t": "qc",
    "ti": "Quick Check: Vector Cross Product Properties",
    "ti_ar": "فحص سريع: خصائص الضرب الاتجاهي للمتجهات",
    "q": "If \\(\\mathbf{a}\\) and \\(\\mathbf{b}\\) are non-zero vectors such that \\(\\mathbf{a} \\times \\mathbf{b} = \\mathbf{0}\\), what does this indicate about the vectors?",
    "q_ar": "إذا كان \\(\\mathbf{a}\\) و\\(\\mathbf{b}\\) متجهين غير صفريين بحيث \\(\\mathbf{a} \\times \\mathbf{b} = \\mathbf{0}\\)، فماذا يعني ذلك بشأن المتجهين؟",
    "o": [
      "They are parallel (collinear)",
      "They are perpendicular (orthogonal)",
      "Their dot product is zero",
      "One vector has unit length"
    ],
    "o_ar": [
      "أنهما متوازيان (على نفس الخط)",
      "أنهما متعامدان",
      "حاصل ضربهما القياسي يساوي صفراً",
      "أحد المتجهين متجه وحدة"
    ],
    "a": 0,
    "ex": "\\(|\\mathbf{a} \\times \\mathbf{b}| = |\\mathbf{a}||\\mathbf{b}|\\sin\\theta = 0 \\implies \\sin\\theta = 0 \\implies \\theta = 0^\\circ\\text{ or }180^\\circ\\) (parallel).",
    "ex_ar": "\\(|\\mathbf{a} \\times \\mathbf{b}| = |\\mathbf{a}||\\mathbf{b}|\\sin\\theta = 0 \\implies \\sin\\theta = 0 \\implies \\theta = 0^\\circ\\text{ أو }180^\\circ\\) (متوازيان)."
  },
  {
    "t": "tf",
    "ti": "Reasoning Lab: Vector Operations in 3D",
    "ti_ar": "مختبر التفكير: عمليات المتجهات في الفضاء ثلاثي الأبعاد",
    "items": [
      {
        "s": "The scalar product \\(\\mathbf{a} \\cdot \\mathbf{b}\\) is commutative (\\(\\mathbf{a} \\cdot \\mathbf{b} = \\mathbf{b} \\cdot \\mathbf{a}\\)).",
        "s_ar": "الضرب القياسي \\(\\mathbf{a} \\cdot \\mathbf{b}\\) إبدالي (\\(\\mathbf{a} \\cdot \\mathbf{b} = \\mathbf{b} \\cdot \\mathbf{a}\\)).",
        "a": true,
        "ex": "Dot product is commutative.",
        "ex_ar": "الضرب القياسي عملية إبدالية."
      },
      {
        "s": "The vector product \\(\\mathbf{a} \\times \\mathbf{b}\\) is commutative.",
        "s_ar": "الضرب الاتجاهي \\(\\mathbf{a} \\times \\mathbf{b}\\) إبدالي.",
        "a": false,
        "ex": "Cross product is anti-commutative: \\(\\mathbf{a} \\times \\mathbf{b} = -(\\mathbf{b} \\times \\mathbf{a})\\).",
        "ex_ar": "الضرب الاتجاهي ضد إبدالي: \\(\\mathbf{a} \\times \\mathbf{b} = -(\\mathbf{b} \\times \\mathbf{a})\\)."
      },
      {
        "s": "A vector normal to the plane \\(3x - 4y + 2z = 9\\) is \\(\\mathbf{n} = (3, -4, 2)\\).",
        "s_ar": "المتجه العمودي على المستوى \\(3x - 4y + 2z = 9\\) هو \\(\\mathbf{n} = (3, -4, 2)\\).",
        "a": true,
        "ex": "Cartesian coefficients form the normal vector.",
        "ex_ar": "معاملات المعادلة الديكارتية تشكل المتجه العمودي على المستوى."
      }
    ]
  },
  {
    "t": "num",
    "ti": "Calculation Lab: Calculating the Scalar Dot Product",
    "ti_ar": "مختبر الحساب: حساب الضرب النقطي القياسي",
    "q": "Find the scalar product \\(\\mathbf{u} \\cdot \\mathbf{v}\\) for vectors \\(\\mathbf{u} = (2, -3, 5)\\) and \\(\\mathbf{v} = (4, 1, -2)\\).",
    "q_ar": "أوجد حاصل الضرب القياسي \\(\\mathbf{u} \\cdot \\mathbf{v}\\) للمتجهين \\(\\mathbf{u} = (2, -3, 5)\\) و\\(\\mathbf{v} = (4, 1, -2)\\).",
    "a": -5,
    "tol": 0.01,
    "h": "Multiply corresponding components and sum: \\(u_1 v_1 + u_2 v_2 + u_3 v_3\\).",
    "h_ar": "اضرب المركبات المتناظرة واجمع: \\(u_1 v_1 + u_2 v_2 + u_3 v_3\\).",
    "sol": "\\(2(4) + (-3)(1) + 5(-2) = 8 - 3 - 10 = -5\\).",
    "sol_ar": "\\(2(4) + (-3)(1) + 5(-2) = 8 - 3 - 10 = -5\\)."
  },
  {
    "t": "ord",
    "ti": "Geometry Protocol: Distance from a Point to a Plane Calculation",
    "ti_ar": "بروتوكول الهندسة: حساب البعد بين نقطة ومستوى",
    "q": "Order the steps to find the perpendicular distance from point \\(P(x_0, y_0, z_0)\\) to the plane \\(ax + by + cz = d\\):",
    "q_ar": "رتب خطوات إيجاد البعد العمودي من النقطة \\(P(x_0, y_0, z_0)\\) إلى المستوى \\(ax + by + cz = d\\):",
    "items": [
      "Write the Cartesian equation of the plane in the form \\(ax + by + cz - d = 0\\).",
      "Extract the normal vector \\(\\mathbf{n} = (a, b, c)\\) from the coefficients.",
      "Calculate the length of the normal vector: \\(|\\mathbf{n}| = \\sqrt{a^2 + b^2 + c^2}\\).",
      "Substitute the coordinates of point \\(P\\) into \\(|a x_0 + b y_0 + c z_0 - d|\\).",
      "Divide the absolute numerator by \\(|\\mathbf{n}|\\) to obtain the perpendicular distance."
    ],
    "items_ar": [
      "كتابة المعادلة الديكارتية للمستوى بالصيغة \\(ax + by + cz - d = 0\\).",
      "استخراج المتجه العمودي \\(\\mathbf{n} = (a, b, c)\\) من المعاملات.",
      "حساب معيار (طول) المتجه العمودي: \\(|\\mathbf{n}| = \\sqrt{a^2 + b^2 + c^2}\\).",
      "تعويض إحداثيات النقطة \\(P\\) في المقدار \\(|a x_0 + b y_0 + c z_0 - d|\\).",
      "قسمة القيمة المطلقة في البسط على \\(|\\mathbf{n}|\\) للحصول على البعد العمودي."
    ]
  },
  {
    "t": "cat",
    "ti": "Classify Vector and Matrix Operations",
    "ti_ar": "تصنيف عمليات المتجهات والمصفوفات",
    "categories": [
      "Produces a Scalar",
      "Produces a Vector"
    ],
    "categories_ar": [
      "تنتج كمية قياسية (عدداً)",
      "تنتج متجهاً"
    ],
    "items": [
      {
        "s": "Scalar dot product \\(\\mathbf{a} \\cdot \\mathbf{b}\\)",
        "s_ar": "الضرب القياسي النقطي \\(\\mathbf{a} \\cdot \\mathbf{b}\\)",
        "cat": 0
      },
      {
        "s": "Vector cross product \\(\\mathbf{a} \\times \\mathbf{b}\\)",
        "s_ar": "الضرب الاتجاهي للمتجهات \\(\\mathbf{a} \\times \\mathbf{b}\\)",
        "cat": 1
      },
      {
        "s": "Magnitude of a vector \\(|\\mathbf{v}|\\)",
        "s_ar": "معيار (طول) المتجه \\(|\\mathbf{v}|\\)",
        "cat": 0
      },
      {
        "s": "Scalar multiplication \\(k\\mathbf{v}\\)",
        "s_ar": "الضرب في عدد قياسي \\(k\\mathbf{v}\\)",
        "cat": 1
      },
      {
        "s": "Projection scalar component \\(\\mathbf{a} \\cdot \\hat{\\mathbf{b}}\\)",
        "s_ar": "المركبة القياسية للمسقط \\(\\mathbf{a} \\cdot \\hat{\\mathbf{b}}\\)",
        "cat": 0
      },
      {
        "s": "Normal vector to two non-parallel vectors",
        "s_ar": "المتجه العمودي على متجهين غير متوازيين",
        "cat": 1
      }
    ]
  },
  {
    "t": "se",
    "ti": "Spot the Error: Matrix Inverse & Non-Commutative Product (Vectors & 3D Geometry)",
    "ti_ar": "اكتشف الخطأ: معكوس المصفوفة وضرب المصفوفات (الموضوع ٣ · المتجهات والهندسة ثلاثية الأبعاد وحساب المثلثات)",
    "q": "A student inverts \\(A = \\begin{pmatrix} 2 & 1 \\\\ 2 & 5 \\end{pmatrix}\\). Which step contains an error?",
    "q_ar": "يحسب طالب معكوس المصفوفة \\(A = \\begin{pmatrix} 2 & 1 \\\\ 2 & 5 \\end{pmatrix}\\). أي خطوة تتضمن خطأ؟",
    "steps": [
      "Compute \\(\\det(A) = (2)(5) - (1)(2) = 8 \\neq 0\\).",
      "Swap main diagonal entries \\(2\\) and \\(5\\).",
      "Leave off-diagonal entries \\(1\\) and \\(2\\) with unchanged positive signs instead of negating them.",
      "Divide by \\(8\\)."
    ],
    "steps_ar": [
      "حساب المحدد \\(\\det(A) = (2)(5) - 2 = 8 \\neq 0\\).",
      "تبديل عنصري القطر الرئيس \\(2\\) و\\(5\\).",
      "ترك عنصري القطر الثانوي \\(1\\) و\\(2\\) بنفس إشارتهما دون تغيير الإشارة.",
      "القسمة على المحدد \\(8\\)."
    ],
    "errorStep": 3,
    "reasons": [
      "For \\(A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}\\), the adjugate requires swapping \\(a, d\\) AND negating \\(b, c\\): \\(A^{-1} = \\frac{1}{ad-bc}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}\\).",
      "You should divide by the trace \\(a + d\\) instead of \\(\\det(A)\\).",
      "\\(\\det(A)\\) is \\(ad + bc\\)."
    ],
    "reasons_ar": [
      "معكوس المصفوفة \\(2 \\times 2\\) يتطلب تبديل القطر الرئيس وتغيير إشارة القطر الثانوي: \\(\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}\\).",
      "يجب القسمة على الأثر \\(a + d\\) بدلاً من المحدد.",
      "المحدد يساوي \\(ad + bc\\)."
    ],
    "correctReason": 0
  },
  {
    "t": "ms",
    "ti": "Examiner Mode: Dot Product Orthogonality, Determinant & Eigenvalues (Vectors & 3D Geometry)",
    "ti_ar": "وضع المصحح: تعامد المتجهات والمحددات والقيم الذاتية (الموضوع ٣ · المتجهات والهندسة ثلاثية الأبعاد وحساب المثلثات)",
    "q": "Let \\(A = \\begin{pmatrix} 2 & 1 \\\\ 2 & 5 \\end{pmatrix}\\) and vectors \\(\\mathbf{u} = \\langle 4, -3 \\rangle,\\; \\mathbf{v} = \\langle 3, k \\rangle\\). (a) Find \\(k\\) so \\(\\mathbf{u} \\perp \\mathbf{v}\\). (b) Compute \\(\\text{tr}(A)\\), \\(\\det(A)\\), and write the characteristic polynomial \\(\\det(A - \\lambda I) = 0\\).",
    "q_ar": "لتكن \\(A = \\begin{pmatrix} 2 & 1 \\\\ 2 & 5 \\end{pmatrix}\\) والمتجهان \\(\\mathbf{u} = \\langle 4, -3 \\rangle,\\; \\mathbf{v} = \\langle 3, k \\rangle\\). (أ) أوجد \\(k\\) بحيث يتعامد المتجهان. (ب) احسب الأثر والمحدد واكتب المعادلة المميزة.",
    "parts": [
      {
        "label": "Part (a) — Orthogonality via Dot Product",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "Set \\(\\mathbf{u} \\cdot \\mathbf{v} = 12 - 3k = 0\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "\\(k = 4\\)."
          }
        ]
      },
      {
        "label": "Part (b) — Trace, Determinant & Characteristic Equation",
        "marks": 2,
        "rubric": [
          {
            "code": "A1",
            "marks": 1,
            "text": "\\(\\text{tr}(A) = 7\\) and \\(\\det(A) = 8\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "Characteristic polynomial: \\(\\lambda^2 - 7\\lambda + 8 = 0\\)."
          }
        ]
      }
    ],
    "parts_ar": [
      {
        "label": "الجزء (أ) — شرط التعامد بالضرب القياسي",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "وضع \\(\\mathbf{u} \\cdot \\mathbf{v} = 12 - 3k = 0\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "\\(k = 4\\)."
          }
        ]
      },
      {
        "label": "الجزء (ب) — الأثر والمحدد والمعادلة المميزة",
        "marks": 2,
        "rubric": [
          {
            "code": "A1",
            "marks": 1,
            "text": "الأثر \\(\\text{tr}(A) = 7\\) والمحدد \\(\\det(A) = 8\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "المعادلة المميزة: \\(\\lambda^2 - 7\\lambda + 8 = 0\\)."
          }
        ]
      }
    ]
  },
  {
    "t": "sb",
    "ti": "Step Builder: Determinant, Trace & Orthogonality (Vectors & 3D Geometry)",
    "ti_ar": "بناء الخطوات: المحدد والأثر والتعامد (الموضوع ٣ · المتجهات والهندسة ثلاثية الأبعاد وحساب المثلثات)",
    "steps": [
      {
        "l": "Compute \\(\\det\\begin{pmatrix} 2 & 1 \\\\ 2 & 5 \\end{pmatrix} =\\)",
        "a": "8",
        "h": "Compute 2×5 − 2."
      },
      {
        "l": "Compute the trace \\(\\text{tr}(A) = a + d =\\)",
        "a": "7",
        "h": "Add diagonal entries 2 + 5."
      },
      {
        "l": "Compute the dot product \\(\\langle 4, -3 \\rangle \\cdot \\langle 3, 4 \\rangle =\\)",
        "a": "0",
        "h": "12 + (−12)."
      }
    ],
    "steps_ar": [
      {
        "l": "احسب المحدد \\(\\det\\begin{pmatrix} 2 & 1 \\\\ 2 & 5 \\end{pmatrix} =\\)",
        "a": "8",
        "h": "احسب 2×5 − 2."
      },
      {
        "l": "احسب أثر المصفوفة \\(\\text{tr}(A) =\\)",
        "a": "7",
        "h": "اجمع عنصري القطر الرئيس 2 + 5."
      },
      {
        "l": "احسب الضرب القياسي \\(\\langle 4, -3 \\rangle \\cdot \\langle 3, 4 \\rangle =\\)",
        "a": "0",
        "h": "12 − 12."
      }
    ]
  },
  {
    "t": "mt",
    "ti": "Matching: Vector & Linear Algebra Invariants (Vectors & 3D Geometry)",
    "ti_ar": "مطابقة: أساسيات المتجهات والجبر الخطي (الموضوع ٣ · المتجهات والهندسة ثلاثية الأبعاد وحساب المثلثات)",
    "p": [
      {
        "l": "Orthogonal non-zero vectors \\(\\mathbf{u}, \\mathbf{v}\\)",
        "r": "Dot product \\(\\mathbf{u} \\cdot \\mathbf{v} = 0\\)"
      },
      {
        "l": "Singular (non-invertible) matrix \\(A\\)",
        "r": "\\(\\det(A) = 0\\)"
      },
      {
        "l": "Sum of eigenvalues \\(\\sum \\lambda_i\\)",
        "r": "\\(\\text{tr}(A) = 7\\) for \\(A\\)"
      },
      {
        "l": "Rank–Nullity Theorem (\\(m \\times n\\))",
        "r": "\\(\\text{rank}(A) + \\dim(\\ker A) = n\\)"
      }
    ],
    "p_ar": [
      {
        "l": "تعامد متجهين غير صفريين \\(\\mathbf{u}, \\mathbf{v}\\)",
        "r": "الضرب القياسي \\(\\mathbf{u} \\cdot \\mathbf{v} = 0\\)"
      },
      {
        "l": "مصفوفة منفردة (غير قابلة للعكس)",
        "r": "المحدد \\(\\det(A) = 0\\)"
      },
      {
        "l": "مجموع القيم الذاتية \\(\\sum \\lambda_i\\)",
        "r": "يساوي الأثر \\(\\text{tr}(A) = 7\\)"
      },
      {
        "l": "مبرهنة الرتبة والبطلان (\\(m \\times n\\))",
        "r": "\\(\\text{rank}(A) + \\dim(\\ker A) = n\\)"
      }
    ]
  }
];
D["ibhl-t4"] = [
  {
    "t": "qc",
    "ti": "Quick Check: Poisson Distribution Mean & Variance",
    "ti_ar": "فحص سريع: متوسط وتباين توزيع بواسون",
    "q": "For a random variable \\(X \\sim \\operatorname{Po}(4.5)\\), what is the variance \\(\\operatorname{Var}(X)\\)?",
    "q_ar": "لمتغير عشوائي \\(X \\sim \\operatorname{Po}(4.5)\\)، ما هو التباين \\(\\operatorname{Var}(X)\\)؟",
    "o": [
      "4.5",
      "2.12",
      "20.25",
      "9.0"
    ],
    "o_ar": [
      "4.5",
      "2.12",
      "20.25",
      "9.0"
    ],
    "a": 0,
    "ex": "For any Poisson distribution \\(\\operatorname{Po}(\\lambda)\\), the mean and variance are identical: \\(E(X) = \\operatorname{Var}(X) = \\lambda = 4.5\\).",
    "ex_ar": "لأي توزيع بواسون \\(\\operatorname{Po}(\\lambda)\\)، يتطابق المتوسط والتباين تماماً: \\(E(X) = \\operatorname{Var}(X) = \\lambda = 4.5\\)."
  },
  {
    "t": "tf",
    "ti": "Reasoning Lab: Inference and Estimators",
    "ti_ar": "مختبر التفكير: الاستدلال الإحصائي والمقدِّرات",
    "items": [
      {
        "s": "The sample variance \\(s^2 = \\frac{1}{n-1}\\sum (x_i - \\bar{x})^2\\) is an unbiased estimator of the population variance \\(\\sigma^2\\).",
        "s_ar": "تباين العينة \\(s^2 = \\frac{1}{n-1}\\sum (x_i - \\bar{x})^2\\) هو مقدِّر غير متحيّز لتباين المجتمع \\(\\sigma^2\\).",
        "a": true,
        "ex": "Dividing by \\(n-1\\) removes the bias.",
        "ex_ar": "القسمة على \\(n-1\\) تزيل التحيز."
      },
      {
        "s": "A Type I error occurs when a true null hypothesis is rejected.",
        "s_ar": "يحدث خطأ من النوع الأول (Type I) عند رفض فرضية العدم بينما هي صحيحة.",
        "a": true,
        "ex": "Type I error is false positive (rejecting true H₀).",
        "ex_ar": "خطأ النوع الأول هو إيجابية كاذبة (رفض H₀ الصحيحة)."
      },
      {
        "s": "Increasing the sample size \\(n\\) increases the width of a 95% confidence interval.",
        "s_ar": "تؤدي زيادة حجم العينة \\(n\\) إلى زيادة اتساع فترة الثقة بنسبة 95%.",
        "a": false,
        "ex": "Larger sample size decreases standard error \\(\\sigma/\\sqrt{n}\\), narrowing the interval.",
        "ex_ar": "زيادة حجم العينة تقلل الخطأ المعياري \\(\\sigma/\\sqrt{n}\\)، مما يضيّق فترة الثقة ويجعلها أكثر دقة."
      }
    ]
  },
  {
    "t": "num",
    "ti": "Calculation Lab: Poisson Probability Calculation",
    "ti_ar": "مختبر الحساب: حساب احتمالات بواسون",
    "q": "If calls arrive at an exchange at an average rate of \\(\\lambda = 2\\) per minute, what is the exact probability of receiving zero calls in a minute, to 3 decimal places? (Use \\(e^{-2} \\approx 0.1353\\))",
    "q_ar": "إذا كانت المكالمات تصل إلى سنترال بمتوسط معدل \\(\\lambda = 2\\) في الدقيقة، فما هو الاحتمال الدقيق لعدم استقبال أي مكالمة في دقيقة معينة، مقرباً إلى 3 منازل عشرية؟ (استخدم \\(e^{-2} \\approx 0.1353\\))",
    "a": 0.135,
    "tol": 0.005,
    "h": "Use the Poisson formula \\(P(X = k) = \\dfrac{e^{-\\lambda}\\lambda^k}{k!}\\) with \\(k = 0\\).",
    "h_ar": "استخدم صيغة بواسون \\(P(X = k) = \\dfrac{e^{-\\lambda}\\lambda^k}{k!}\\) مع \\(k = 0\\).",
    "sol": "\\(P(X = 0) = \\dfrac{e^{-2} \\cdot 2^0}{0!} = e^{-2} \\approx 0.135\\).",
    "sol_ar": "\\(P(X = 0) = \\dfrac{e^{-2} \\cdot 2^0}{0!} = e^{-2} \\approx 0.135\\)."
  },
  {
    "t": "ord",
    "ti": "Inference Protocol: Hypothesis Testing Procedure",
    "ti_ar": "بروتوكول الاستدلال: خطوات اختبار الفرضيات",
    "q": "Order the steps required to execute a formal statistical hypothesis test:",
    "q_ar": "رتب الخطوات اللازمة لتنفيذ اختبار فرضيات إحصائي صوري:",
    "items": [
      "State the null hypothesis \\(H_0\\) and alternative hypothesis \\(H_1\\) with population parameters.",
      "Specify the significance level \\(\\alpha\\) and identify the appropriate test distribution (z, t, or \\(\\chi^2\\)).",
      "Calculate the test statistic and corresponding p-value from sample data.",
      "Compare the p-value with \\(\\alpha\\) (reject \\(H_0\\) if \\(p < \\alpha\\)).",
      "State the final conclusion in the context of the original real-world scenario."
    ],
    "items_ar": [
      "صياغة فرضية العدم \\(H_0\\) والفرضية البديلة \\(H_1\\) باستخدام معلمات المجتمع.",
      "تحديد مستوى المعنوية \\(\\alpha\\) وتحديد توزيع الاختبار المناسب (z أو t أو \\(\\chi^2\\)).",
      "حساب إحصائية الاختبار والقيمة الاحتمالية (p-value) المقابلة من بيانات العينة.",
      "مقارنة القيمة الاحتمالية مع \\(\\alpha\\) (رفض \\(H_0\\) إذا كانت \\(p < \\alpha\\)).",
      "صياغة النتيجة والاستنتاج النهائي في سياق المسألة الواقعية الأصلية."
    ]
  },
  {
    "t": "cat",
    "ti": "Classify Probability Distributions",
    "ti_ar": "تصنيف التوزيعات الاحتمالية",
    "categories": [
      "Discrete Distribution",
      "Continuous Distribution"
    ],
    "categories_ar": [
      "توزيع منفصل (متقطع)",
      "توزيع متصل (مستمر)"
    ],
    "items": [
      {
        "s": "Poisson distribution \\(\\operatorname{Po}(\\lambda)\\)",
        "s_ar": "توزيع بواسون \\(\\operatorname{Po}(\\lambda)\\)",
        "cat": 0
      },
      {
        "s": "Normal distribution \\(N(\\mu, \\sigma^2)\\)",
        "s_ar": "التوزيع الطبيعي \\(N(\\mu, \\sigma^2)\\)",
        "cat": 1
      },
      {
        "s": "Binomial distribution \\(B(n, p)\\)",
        "s_ar": "توزيع ذات الحدين \\(B(n, p)\\)",
        "cat": 0
      },
      {
        "s": "Student's t-distribution \\(t_\\nu\\)",
        "s_ar": "توزيع t لستودنت \\(t_\\nu\\)",
        "cat": 1
      },
      {
        "s": "Geometric distribution",
        "s_ar": "التوزيع الهندسي",
        "cat": 0
      },
      {
        "s": "Continuous uniform distribution \\(U(a, b)\\)",
        "s_ar": "التوزيع المنتظم المتصل \\(U(a, b)\\)",
        "cat": 1
      }
    ]
  },
  {
    "t": "se",
    "ti": "Spot the Error: Variance of Difference of Independent Variables (Statistics & Probability (HL))",
    "ti_ar": "اكتشف الخطأ: تباين الفرق بين متغيرين عشوائيين مستقلين (الموضوع ٤ · الإحصاء والاحتمالات (توسعات المستوى العالي HL))",
    "q": "Independent random variables \\(X\\) and \\(Y\\) have \\(\\operatorname{Var}(X) = 5\\) and \\(\\operatorname{Var}(Y) = 4\\). A student computes \\(\\operatorname{Var}(X - Y)\\). Which step is invalid?",
    "q_ar": "متغيران عشوائيان مستقلان \\(X\\) و\\(Y\\) تبايناهما \\(\\operatorname{Var}(X) = 5\\) و\\(\\operatorname{Var}(Y) = 4\\). يحسب طالب \\(\\operatorname{Var}(X - Y)\\). أي خطوة خاطئة؟",
    "steps": [
      "Verify that \\(X\\) and \\(Y\\) are statistically independent (\\(\\operatorname{Cov}(X,Y) = 0\\)).",
      "Subtract the variances directly: \\(\\operatorname{Var}(X - Y) = 5 - 4 = 1\\).",
      "Take square root for standard deviation."
    ],
    "steps_ar": [
      "التحقق من استقلال \\(X\\) و\\(Y\\) إحصائياً.",
      "طرح التباينين مباشرة: \\(\\operatorname{Var}(X - Y) = 5 - 4 = 1\\).",
      "أخذ الجذر التربيعي لإيجاد الانحراف المعياري."
    ],
    "errorStep": 2,
    "reasons": [
      "Because coefficients square in variance, \\(\\operatorname{Var}(X - Y) = 1^2\\operatorname{Var}(X) + (-1)^2\\operatorname{Var}(Y) = 5 + 4 = 9\\) — independent variances ALWAYS add.",
      "\\(\\operatorname{Var}(X - Y)\\) equals \\(\\operatorname{Var}(X) \\cdot \\operatorname{Var}(Y)\\).",
      "Expected values cannot be subtracted."
    ],
    "reasons_ar": [
      "لأن المعاملات تُربَّع في التباين: \\(\\operatorname{Var}(X - Y) = \\operatorname{Var}(X) + (-1)^2\\operatorname{Var}(Y) = 9\\) — التباينات المستقلة تُجمع دائماً.",
      "التباين يساوي حاصل ضرب التباينين.",
      "لا يجوز طرح التوقعات الرياضية."
    ],
    "correctReason": 0
  },
  {
    "t": "ms",
    "ti": "Examiner Mode: Standard Error, Variance & Conditional Probability (Statistics & Probability (HL))",
    "ti_ar": "وضع المصحح: الخطأ المعياري والتباين والاحتمال الشرطي (الموضوع ٤ · الإحصاء والاحتمالات (توسعات المستوى العالي HL))",
    "q": "(a) A population has standard deviation \\(\\sigma = 12\\). For a simple random sample of size \\(n = 36\\), find the standard error \\(\\sigma_{\\bar{x}}\\) and state what happens to \\(\\sigma_{\\bar{x}}\\) if \\(n\\) quadruples. (b) Independent \\(X, Y\\) have \\(\\operatorname{Var}(X) = 5,\\; \\operatorname{Var}(Y) = 4\\); compute \\(\\operatorname{Var}(2X - Y)\\).",
    "q_ar": "(أ) مجتمع انحرافه المعياري \\(\\sigma = 12\\). لعينة عشوائية حجمها \\(n = 36\\)، احسب الخطأ المعياري \\(\\sigma_{\\bar{x}}\\) واذكر ماذا يحدث له عند مضاعفة \\(n\\) أربع مرات. (ب) للمتغيرين المستقلين \\(X, Y\\) حيث \\(\\operatorname{Var}(X) = 5,\\; \\operatorname{Var}(Y) = 4\\)، احسب \\(\\operatorname{Var}(2X - Y)\\).",
    "parts": [
      {
        "label": "Part (a) — Sampling Distribution Standard Error",
        "marks": 2,
        "rubric": [
          {
            "code": "A1",
            "marks": 1,
            "text": "\\(\\sigma_{\\bar{x}} = \\dfrac{\\sigma}{\\sqrt{n}} = \\dfrac{12}{\\sqrt{36}} = \\dfrac{12}{6} = 2\\)."
          },
          {
            "code": "B1",
            "marks": 1,
            "text": "Quadrupling \\(n\\) divides \\(\\sigma_{\\bar{x}}\\) by \\(\\sqrt{4} = 2\\) (halves the standard error)."
          }
        ]
      },
      {
        "label": "Part (b) — Linear Combination Variance",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "\\(\\operatorname{Var}(2X - Y) = 2^2 \\operatorname{Var}(X) + (-1)^2 \\operatorname{Var}(Y)\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "\\(4(5) + 4 = 24\\)."
          }
        ]
      }
    ],
    "parts_ar": [
      {
        "label": "الجزء (أ) — الخطأ المعياري لتوزيع المعاينة",
        "marks": 2,
        "rubric": [
          {
            "code": "A1",
            "marks": 1,
            "text": "\\(\\sigma_{\\bar{x}} = \\dfrac{12}{\\sqrt{36}} = 2\\)."
          },
          {
            "code": "B1",
            "marks": 1,
            "text": "مضاعفة \\(n\\) أربع مرات تقسم الخطأ المعياري على \\(\\sqrt{4} = 2\\) (ينصفه)."
          }
        ]
      },
      {
        "label": "الجزء (ب) — تباين التركيبة الخطية",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "\\(\\operatorname{Var}(2X - Y) = 4\\operatorname{Var}(X) + \\operatorname{Var}(Y)\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "الناتج: \\(4(5) + 4 = 24\\)."
          }
        ]
      }
    ]
  },
  {
    "t": "sb",
    "ti": "Step Builder: Standard Error & Independent Variance (Statistics & Probability (HL))",
    "ti_ar": "بناء الخطوات: الخطأ المعياري وتباين المتغيرات المستقلة (الموضوع ٤ · الإحصاء والاحتمالات (توسعات المستوى العالي HL))",
    "steps": [
      {
        "l": "Compute \\(\\sqrt{n}\\) for sample size \\(n = 36\\):",
        "a": "6",
        "h": "Square root of 36."
      },
      {
        "l": "Find standard error \\(\\sigma / \\sqrt{n}\\) when \\(\\sigma = 12\\):",
        "a": "2",
        "h": "Divide 12 by 6."
      },
      {
        "l": "For independent \\(\\operatorname{Var}(X) = 5,\\; \\operatorname{Var}(Y) = 4\\), find \\(\\operatorname{Var}(X - Y) =\\)",
        "a": "9",
        "h": "Add 5 + 4."
      }
    ],
    "steps_ar": [
      {
        "l": "احسب \\(\\sqrt{n}\\) لحجم العينة \\(n = 36\\):",
        "a": "6",
        "h": "الجذر التربيعي للعدد 36."
      },
      {
        "l": "أوجد الخطأ المعياري \\(\\sigma / \\sqrt{n}\\) عندما \\(\\sigma = 12\\):",
        "a": "2",
        "h": "اقسم 12 على 6."
      },
      {
        "l": "للمتغيرين المستقلين \\(\\operatorname{Var}(X) = 5,\\; \\operatorname{Var}(Y) = 4\\)، احسب \\(\\operatorname{Var}(X - Y) =\\)",
        "a": "9",
        "h": "اجمع 5 + 4."
      }
    ]
  },
  {
    "t": "mt",
    "ti": "Matching: Probability, Distributions & Inference Rules (Statistics & Probability (HL))",
    "ti_ar": "مطابقة: قوانين الاحتمالات والتوزيعات والاستدلال (الموضوع ٤ · الإحصاء والاحتمالات (توسعات المستوى العالي HL))",
    "p": [
      {
        "l": "Conditional probability \\(P(A \\mid B)\\)",
        "r": "\\(\\dfrac{P(A \\cap B)}{P(B)}\\)"
      },
      {
        "l": "Binomial variance \\(X \\sim B(n, p)\\)",
        "r": "\\(np(1 - p)\\)"
      },
      {
        "l": "Standard \\(z\\)-score of observation \\(x\\)",
        "r": "\\(\\dfrac{x - \\mu}{\\sigma}\\)"
      },
      {
        "l": "Reject \\(H_0\\) at significance \\(\\alpha\\)",
        "r": "When \\(p\\text{-value} < \\alpha\\)"
      }
    ],
    "p_ar": [
      {
        "l": "الاحتمال الشرطي \\(P(A \\mid B)\\)",
        "r": "\\(\\dfrac{P(A \\cap B)}{P(B)}\\)"
      },
      {
        "l": "تباين التوزيع ذي الحدين \\(X \\sim B(n, p)\\)",
        "r": "\\(np(1 - p)\\)"
      },
      {
        "l": "الدرجة المعيارية \\(z\\) للمفردة \\(x\\)",
        "r": "\\(\\dfrac{x - \\mu}{\\sigma}\\)"
      },
      {
        "l": "رفض فرض العدم \\(H_0\\) عند مستوى \\(\\alpha\\)",
        "r": "عندما تكون \\(p\\text{-value} < \\alpha\\)"
      }
    ]
  }
];
D["ibhl-t5"] = [
  {
    "t": "qc",
    "ti": "Quick Check: Integration by Parts Choice of u",
    "ti_ar": "فحص سريع: اختيار u في التكامل بالتجزيء",
    "q": "When integrating \\(\\int x^3 \\ln x \\, dx\\) using integration by parts, which choice of \\(u\\) is recommended by the LIATE rule?",
    "q_ar": "عند حساب التكامل \\(\\int x^3 \\ln x \\, dx\\) بالتجزيء، أي خيار لـ \\(u\\) يُنصح به وفق قاعدة LIATE؟",
    "o": [
      "\\(u = \\ln x\\)",
      "\\(u = x^3\\)",
      "\\(u = x^3 \\ln x\\)",
      "\\(u = x\\)"
    ],
    "o_ar": [
      "\\(u = \\ln x\\)",
      "\\(u = x^3\\)",
      "\\(u = x^3 \\ln x\\)",
      "\\(u = x\\)"
    ],
    "a": 0,
    "ex": "In LIATE (Logarithmic, Inverse trig, Algebraic, Trig, Exponential), Logarithmic comes before Algebraic, so set \\(u = \\ln x\\) and \\(dv = x^3 dx\\).",
    "ex_ar": "في قاعدة LIATE (اللوغاريتمية، المثلثية العكسية، الجبرية، المثلثية، الأسية)، تسبق الدالة اللوغاريتمية الدالة الجبرية، لذا نضع \\(u = \\ln x\\) و\\(dv = x^3 dx\\)."
  },
  {
    "t": "tf",
    "ti": "Reasoning Lab: Differential Equations and Series",
    "ti_ar": "مختبر التفكير: المعادلات التفاضلية والمتسلسلات",
    "items": [
      {
        "s": "An integrating factor for \\(\\frac{dy}{dx} + P(x)y = Q(x)\\) is \\(I(x) = e^{\\int P(x) dx}\\).",
        "s_ar": "عامل التكامل للمعادلة \\(\\frac{dy}{dx} + P(x)y = Q(x)\\) هو \\(I(x) = e^{\\int P(x) dx}\\).",
        "a": true,
        "ex": "Multiplying through by \\(e^{\\int P(x)dx}\\) yields \\(\\frac{d}{dx}[y \\cdot I(x)] = Q(x) I(x)\\).",
        "ex_ar": "الضرب في \\(e^{\\int P(x)dx}\\) يعطي \\(\\frac{d}{dx}[y \\cdot I(x)] = Q(x) I(x)\\)."
      },
      {
        "s": "The Maclaurin series for \\(\\cos x\\) contains only odd powers of \\(x\\).",
        "s_ar": "يحتوي مفكوك متسلسلة ماكلورين لـ \\(\\cos x\\) على قوى فردية فقط لـ \\(x\\).",
        "a": false,
        "ex": "\\(\\cos x\\) is an even function, so its Maclaurin series contains only even powers: \\(1 - \\frac{x^2}{2!} + \\frac{x^4}{4!} - \\cdots\\).",
        "ex_ar": "\\(\\cos x\\) دالة زوجية، لذا يحتوي مفكوك ماكلورين على قوى زوجية فقط: \\(1 - \\frac{x^2}{2!} + \\frac{x^4}{4!} - \\cdots\\)."
      },
      {
        "s": "The constant of integration \\(C\\) must be added as soon as the integrals are evaluated.",
        "s_ar": "يجب إضافة ثابت التكامل \\(C\\) فور حساب التكاملات مباشرة.",
        "a": true,
        "ex": "Adding \\(C\\) after exponentiating in separable DEs is a severe algebraic error.",
        "ex_ar": "إضافة \\(C\\) بعد أخذ الدالة الأسية في المعادلات القابلة للفصل خطأ جبري فادح."
      }
    ]
  },
  {
    "t": "num",
    "ti": "Calculation Lab: Definite Integral via Integration by Parts",
    "ti_ar": "مختبر الحساب: التكامل المحدود بالتجزيء",
    "q": "Evaluate the definite integral \\(\\displaystyle\\int_0^1 x e^x \\, dx\\). (Recall \\(\\int x e^x dx = x e^x - e^x + C\\)).",
    "q_ar": "احسب قيمة التكامل المحدود \\(\\displaystyle\\int_0^1 x e^x \\, dx\\). (تذكر أن \\(\\int x e^x dx = x e^x - e^x + C\\)).",
    "a": 1,
    "tol": 0.01,
    "h": "Evaluate \\([x e^x - e^x]_0^1 = (1e^1 - e^1) - (0 - e^0)\\).",
    "h_ar": "احسب قيمة \\([x e^x - e^x]_0^1 = (1e^1 - e^1) - (0 - e^0)\\).",
    "sol": "\\((e - e) - (0 - 1) = 0 - (-1) = 1\\).",
    "sol_ar": "\\((e - e) - (0 - 1) = 0 - (-1) = 1\\)."
  },
  {
    "t": "ord",
    "ti": "Calculus Protocol: Solving First-Order Linear DEs via Integrating Factor",
    "ti_ar": "بروتوكول التفاضل والتكامل: حل المعادلات التفاضلية الخطية من الرتبة الأولى بعامل التكامل",
    "q": "Arrange the steps for solving \\(\\dfrac{dy}{dx} + P(x)y = Q(x)\\):",
    "q_ar": "رتب خطوات حل المعادلة التفاضلية \\(\\dfrac{dy}{dx} + P(x)y = Q(x)\\):",
    "items": [
      "Ensure the differential equation is in standard linear form with coefficient 1 for \\(\\frac{dy}{dx}\\).",
      "Compute the integrating factor: \\(I(x) = e^{\\int P(x)\\,dx}\\).",
      "Multiply every term of the differential equation by \\(I(x)\\).",
      "Recognize the LHS as the derivative of a product: \\(\\frac{d}{dx}[y \\cdot I(x)] = Q(x) I(x)\\).",
      "Integrate both sides with respect to \\(x\\) and divide by \\(I(x)\\) to isolate \\(y\\)."
    ],
    "items_ar": [
      "التأكد من أن المعادلة التفاضلية مكتوبة بالصيغة الخطية القياسية حيث معامل \\(\\frac{dy}{dx}\\) هو 1.",
      "حساب عامل التكامل: \\(I(x) = e^{\\int P(x)\\,dx}\\).",
      "ضرب جميع حدود المعادلة التفاضلية في عامل التكامل \\(I(x)\\).",
      "ملاحظة أن الطرف الأيسر يمثل مشتقة حاصل ضرب دالتين: \\(\\frac{d}{dx}[y \\cdot I(x)] = Q(x) I(x)\\).",
      "تكامل الطرفين بالنسبة إلى \\(x\\) ثم القسمة على \\(I(x)\\) لعزل \\(y\\)."
    ]
  },
  {
    "t": "cat",
    "ti": "Classify Differential Equations by Type",
    "ti_ar": "تصنيف المعادلات التفاضلية حسب النوع",
    "categories": [
      "Separable DE",
      "Linear First-Order (Integrating Factor)"
    ],
    "categories_ar": [
      "معادلة تفاضلية قابلة للفصل",
      "معادلة خطية من الرتبة الأولى (عامل التكامل)"
    ],
    "items": [
      {
        "s": "\\(\\dfrac{dy}{dx} = \\dfrac{x}{y}\\)",
        "s_ar": "\\(\\dfrac{dy}{dx} = \\dfrac{x}{y}\\)",
        "cat": 0
      },
      {
        "s": "\\(\\dfrac{dy}{dx} + 2y = e^{-x}\\)",
        "s_ar": "\\(\\dfrac{dy}{dx} + 2y = e^{-x}\\)",
        "cat": 1
      },
      {
        "s": "\\(\\dfrac{dy}{dx} = 3x^2 y\\)",
        "s_ar": "\\(\\dfrac{dy}{dx} = 3x^2 y\\)",
        "cat": 0
      },
      {
        "s": "\\(\\dfrac{dy}{dx} + \\dfrac{1}{x}y = x^2\\)",
        "s_ar": "\\(\\dfrac{dy}{dx} + \\dfrac{1}{x}y = x^2\\)",
        "cat": 1
      },
      {
        "s": "\\((1+x^2)\\,dy = y\\,dx\\)",
        "s_ar": "\\((1+x^2)\\,dy = y\\,dx\\)",
        "cat": 0
      },
      {
        "s": "\\(\\dfrac{dy}{dx} - 3y = \\cos x\\)",
        "s_ar": "\\(\\dfrac{dy}{dx} - 3y = \\cos x\\)",
        "cat": 1
      }
    ]
  },
  {
    "t": "se",
    "ti": "Spot the Error: Chain Rule & Product Rule Differentiation (Calculus (HL))",
    "ti_ar": "اكتشف الخطأ: قاعدتا السلسلة والضرب في الاشتقاق (الموضوع ٥ · التفاضل والتكامل المتقدم (HL))",
    "q": "A student differentiates \\(f(x) = x^2 e^{4x}\\). Which step omits a required calculus rule?",
    "q_ar": "يشتق طالب الدالة \\(f(x) = x^2 e^{4x}\\). أي خطوة تغفل قاعدة أساسية في الاشتقاق؟",
    "steps": [
      "Identify the product of \\(u(x) = x^2\\) and \\(v(x) = e^{4x}\\).",
      "Compute \\(u'(x) = 2x\\) and \\(v'(x) = 4 e^{4x}\\) via the Chain Rule.",
      "Multiply the derivatives directly as \\(f'(x) = u'(x) v'(x) = 8x e^{4x}\\) instead of \\(u'v + uv'\\)."
    ],
    "steps_ar": [
      "تحديد حاصل ضرب الدالتين \\(u(x) = x^2\\) و\\(v(x) = e^{4x}\\).",
      "حساب \\(u'(x) = 2x\\) و\\(v'(x) = 4 e^{4x}\\) بقاعدة السلسلة.",
      "ضرب المشتقتين مباشرة \\(f'(x) = u'(x)v'(x)\\) بدلاً من تطبيق قاعدة الضرب \\(u'v + uv'\\)."
    ],
    "errorStep": 3,
    "reasons": [
      "By the Product Rule, \\((uv)' = u'v + uv' = 2x e^{4x} + 4x^2 e^{4x} = x(2 + 4x)e^{4x}\\).",
      "The derivative of \\(e^{4x}\\) is \\(e^{4x}\\) without factor \\(4\\).",
      "\\((uv)' = u'v - uv'\\)."
    ],
    "reasons_ar": [
      "حسب قاعدة الضرب \\((uv)' = u'v + uv' = x(2 + 4x)e^{4x}\\).",
      "مشتقة \\(e^{4x}\\) لا تُضرب في \\(4\\).",
      "قاعدة الضرب تتضمن طرح الحدين."
    ],
    "correctReason": 0
  },
  {
    "t": "ms",
    "ti": "Examiner Mode: Indeterminate Limit & Tangent Line (Calculus (HL))",
    "ti_ar": "وضع المصحح: النهايات غير المعينة ومعادلة المماس (الموضوع ٥ · التفاضل والتكامل المتقدم (HL))",
    "q": "(a) Evaluate \\(\\lim_{x \\to 4} \\dfrac{x^2 - 16}{x - 4}\\). (b) Find the gradient and tangent line to \\(g(x) = x^3 + 8x\\) at \\(x = 2\\).",
    "q_ar": "(أ) احسب النهاية \\(\\lim_{x \\to 4} \\dfrac{x^2 - 16}{x - 4}\\). (ب) أوجد ميل ومعادلة المماس للدالة \\(g(x) = x^3 + 8x\\) عند \\(x = 2\\).",
    "parts": [
      {
        "label": "Part (a) — Resolving 0/0 Limit",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "Factor \\(\\dfrac{(x - 4)(x + 4)}{x - 4} = x + 4\\) for \\(x \\neq 4\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "Evaluate limit as \\(x \\to 4\\): \\(8\\)."
          }
        ]
      },
      {
        "label": "Part (b) — Derivative & Tangent Equation",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "\\(g'(x) = 3x^2 + 8 \\implies g'(2) = 20\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "With \\(g(2) = 24\\), tangent is \\(y - 24 = 20(x - 2)\\)."
          }
        ]
      }
    ],
    "parts_ar": [
      {
        "label": "الجزء (أ) — إزالة عدم التعيين 0/0",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "التحليل والاختصار \\(\\dfrac{(x - 4)(x + 4)}{x - 4} = x + 4\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "قيمة النهاية عند \\(x \\to 4\\) تساوي \\(8\\)."
          }
        ]
      },
      {
        "label": "الجزء (ب) — المشتقة ومعادلة المماس",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "\\(g'(x) = 3x^2 + 8 \\implies g'(2) = 20\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "معادلة المماس: \\(y - 24 = 20(x - 2)\\)."
          }
        ]
      }
    ]
  },
  {
    "t": "sb",
    "ti": "Step Builder: Limit Evaluation & Instantaneous Slope (Calculus (HL))",
    "ti_ar": "بناء الخطوات: حساب النهايات والميل اللحظي (الموضوع ٥ · التفاضل والتكامل المتقدم (HL))",
    "steps": [
      {
        "l": "Evaluate \\(\\lim_{x \\to 4} \\frac{x^2 - 16}{x - 4} =\\)",
        "a": "8",
        "h": "Factor as (x − 4)(x + 4) and substitute x = 4."
      },
      {
        "l": "For \\(g(x) = x^3 + 8x\\), evaluate \\(g(2) =\\)",
        "a": "24",
        "h": "Compute 8 + 16."
      },
      {
        "l": "Evaluate instantaneous slope \\(g'(2) = 3(2)^2 + 8 =\\)",
        "a": "20",
        "h": "Compute 12 + 8."
      }
    ],
    "steps_ar": [
      {
        "l": "احسب النهاية \\(\\lim_{x \\to 4} \\frac{x^2 - 16}{x - 4} =\\)",
        "a": "8",
        "h": "حلّل البسط واختصر ثم عوّض x = 4."
      },
      {
        "l": "للدالة \\(g(x) = x^3 + 8x\\)، احسب \\(g(2) =\\)",
        "a": "24",
        "h": "احسب 8 + 16."
      },
      {
        "l": "احسب ميل المماس \\(g'(2) = 3(2)^2 + 8 =\\)",
        "a": "20",
        "h": "احسب 12 + 8."
      }
    ]
  },
  {
    "t": "mt",
    "ti": "Matching: Continuity, Derivatives & Concavity Criteria (Calculus (HL))",
    "ti_ar": "مطابقة: شروط الاتصال والاشتقاق والتقعر (الموضوع ٥ · التفاضل والتكامل المتقدم (HL))",
    "p": [
      {
        "l": "Continuity of \\(f\\) at \\(x = a\\)",
        "r": "\\(\\lim_{x \\to a^-} f(x) = \\lim_{x \\to a^+} f(x) = f(a)\\)"
      },
      {
        "l": "Chain Rule \\(\\frac{d}{dx}[f(g(x))]\\)",
        "r": "\\(f'(g(x)) \\cdot g'(x)\\)"
      },
      {
        "l": "Strict local minimum test",
        "r": "\\(f'(c) = 0\\) and \\(f''(c) > 0\\)"
      },
      {
        "l": "Newton–Raphson step",
        "r": "\\(x_{n+1} = x_n - \\dfrac{f(x_n)}{f'(x_n)}\\)"
      }
    ],
    "p_ar": [
      {
        "l": "شرط اتصال \\(f\\) عند \\(x = a\\)",
        "r": "\\(\\lim_{x \\to a^-} f(x) = \\lim_{x \\to a^+} f(x) = f(a)\\)"
      },
      {
        "l": "قاعدة السلسلة \\(\\frac{d}{dx}[f(g(x))]\\)",
        "r": "\\(f'(g(x)) \\cdot g'(x)\\)"
      },
      {
        "l": "اختبار النهاية الصغرى المحلية",
        "r": "\\(f'(c) = 0\\) و\\(f''(c) > 0\\)"
      },
      {
        "l": "تكرار نيوتن–رافسون العددي",
        "r": "\\(x_{n+1} = x_n - \\dfrac{f(x_n)}{f'(x_n)}\\)"
      }
    ]
  }
];
D["ibhl-aa"] = [
  {
    "t": "qc",
    "ti": "Quick Check: Ratio Test for Infinite Series",
    "ti_ar": "فحص سريع: اختبار النسبة للمتسلسلات اللانهائية",
    "q": "Under the ratio test, if \\(L = \\lim_{n\\to\\infty} \\left|\\dfrac{a_{n+1}}{a_n}\\right| = 1\\), what conclusion can be drawn?",
    "q_ar": "في اختبار النسبة، إذا كانت \\(L = \\lim_{n\\to\\infty} \\left|\\dfrac{a_{n+1}}{a_n}\\right| = 1\\)، فما الاستنتاج الذي يمكن التوصل إليه؟",
    "o": [
      "The test is inconclusive; use another convergence test",
      "The series converges absolutely",
      "The series diverges to infinity",
      "The series alternates"
    ],
    "o_ar": [
      "الاختبار غير حاسم؛ يجب استخدام اختبار تقارب آخر",
      "المتسلسلة تتقارب مطلقاً",
      "المتسلسلة تتباعد إلى ما لا نهاية",
      "المتسلسلة متناوبة"
    ],
    "a": 0,
    "ex": "When \\(L = 1\\), the ratio test provides no information. For example, \\(\\sum 1/n\\) has \\(L=1\\) (diverges), and \\(\\sum 1/n^2\\) has \\(L=1\\) (converges).",
    "ex_ar": "عندما تكون \\(L = 1\\)، لا يعطي اختبار النسبة أي معلومة قاطعة. فمثلاً \\(\\sum 1/n\\) لها \\(L=1\\) (متباعدة)، بينما \\(\\sum 1/n^2\\) لها \\(L=1\\) (متقاربة)."
  },
  {
    "t": "tf",
    "ti": "Reasoning Lab: Inverse Trigonometric Functions & Series",
    "ti_ar": "مختبر التفكير: الدوال المثلثية العكسية والمتسلسلات",
    "items": [
      {
        "s": "The derivative of \\(\\arctan x\\) is \\(\\frac{1}{1+x^2}\\) for all \\(x \\in \\mathbb{R}\\).",
        "s_ar": "مشتقة \\(\\arctan x\\) هي \\(\\frac{1}{1+x^2}\\) لجميع \\(x \\in \\mathbb{R}\\).",
        "a": true,
        "ex": "The derivative of arctan is bounded and continuous everywhere.",
        "ex_ar": "مشتقة الظل العكسي محدودة ومتصلة في كل مكان."
      },
      {
        "s": "The Maclaurin series expansion \\(\\ln(1+x) = x - \\frac{x^2}{2} + \\frac{x^3}{3} - \\cdots\\) is valid for all real \\(x\\).",
        "s_ar": "مفكوك متسلسلة ماكلورين \\(\\ln(1+x) = x - \\frac{x^2}{2} + \\frac{x^3}{3} - \\cdots\\) صالح لجميع الأعداد الحقيقية \\(x\\).",
        "a": false,
        "ex": "The interval of convergence is \\(-1 < x \\le 1\\).",
        "ex_ar": "فترة التقارب هي \\(-1 < x \\le 1\\)."
      },
      {
        "s": "The principal range of \\(\\arcsin x\\) is \\([-\\frac{\\pi}{2}, \\frac{\\pi}{2}]\\).",
        "s_ar": "المدى الرئيسي لدالة \\(\\arcsin x\\) هو \\([-\\frac{\\pi}{2}, \\frac{\\pi}{2}]\\).",
        "a": true,
        "ex": "Arcsin outputs angles in quadrants IV and I.",
        "ex_ar": "دالة الجيب العكسي تُعطي زوايا في الربعين الرابع والأول."
      }
    ]
  },
  {
    "t": "num",
    "ti": "Calculation Lab: Inverse Tangent Derivative",
    "ti_ar": "مختبر الحساب: مشتقة دالة الظل العكسي",
    "q": "Find the derivative value \\(f'(0)\\) for \\(f(x) = \\arctan(3x)\\).",
    "q_ar": "أوجد قيمة المشتقة \\(f'(0)\\) للدالة \\(f(x) = \\arctan(3x)\\).",
    "a": 3,
    "tol": 0.01,
    "h": "Use the chain rule: \\(\\frac{d}{dx}\\arctan(u) = \\frac{1}{1+u^2}\\cdot u'\\).",
    "h_ar": "استخدم قاعدة السلسلة: \\(\\frac{d}{dx}\\arctan(u) = \\frac{1}{1+u^2}\\cdot u'\\).",
    "sol": "\\(f'(x) = \\dfrac{3}{1+(3x)^2} \\implies f'(0) = \\dfrac{3}{1+0} = 3\\).",
    "sol_ar": "\\(f'(x) = \\dfrac{3}{1+(3x)^2} \\implies f'(0) = \\dfrac{3}{1+0} = 3\\)."
  },
  {
    "t": "ord",
    "ti": "Analysis Protocol: Ratio Test Convergence Workflow",
    "ti_ar": "بروتوكول التحليل: خطة عمل اختبار النسبة للتقارب",
    "q": "Order the steps for applying the ratio test to \\(\\sum_{n=1}^\\infty a_n\\):",
    "q_ar": "رتب خطوات تطبيق اختبار النسبة على المتسلسلة \\(\\sum_{n=1}^\\infty a_n\\):",
    "items": [
      "Identify the general term \\(a_n\\) and construct the subsequent term \\(a_{n+1}\\).",
      "Form the absolute ratio \\(\\left|\\dfrac{a_{n+1}}{a_n}\\right|\\) and simplify fractions and factorials.",
      "Evaluate the limit \\(L = \\lim_{n\\to\\infty} \\left|\\dfrac{a_{n+1}}{a_n}\\right|\\).",
      "Compare \\(L\\) against 1 (converges absolutely if \\(L < 1\\), diverges if \\(L > 1\\)).",
      "If \\(L = 1\\), state that the test is inconclusive and select a comparison or integral test."
    ],
    "items_ar": [
      "تحديد الحد العام \\(a_n\\) وتكوين الحد الذي يليه \\(a_{n+1}\\).",
      "تكوين النسبة بالقيمة المطلقة \\(\\left|\\dfrac{a_{n+1}}{a_n}\\right|\\) وتبسيط الكسور والمضاريب.",
      "حساب النهاية \\(L = \\lim_{n\\to\\infty} \\left|\\dfrac{a_{n+1}}{a_n}\\right|\\).",
      "مقارنة \\(L\\) بالعدد 1 (تتقارب مطلقاً إذا كان \\(L < 1\\)، وتتباعد إذا كان \\(L > 1\\)).",
      "إذا كان \\(L = 1\\)، إعلان أن الاختبار غير حاسم واختيار اختبار المقارنة أو اختبار التكامل."
    ]
  },
  {
    "t": "cat",
    "ti": "Classify Infinite Series Tests",
    "ti_ar": "تصنيف اختبارات المتسلسلات اللانهائية",
    "categories": [
      "Direct Ratio / Root Test",
      "Comparison / Integral Test"
    ],
    "categories_ar": [
      "اختبار النسبة / الجذر المباشر",
      "اختبار المقارنة / التكامل"
    ],
    "items": [
      {
        "s": "Testing \\(\\sum \\frac{3^n}{n!}\\) with factorial expressions",
        "s_ar": "اختبار \\(\\sum \\frac{3^n}{n!}\\) التي تحتوي على مقادير مضروب",
        "cat": 0
      },
      {
        "s": "Testing \\(\\sum \\frac{1}{n^2 + 1}\\) compared against \\(\\sum \\frac{1}{n^2}\\)",
        "s_ar": "اختبار \\(\\sum \\frac{1}{n^2 + 1}\\) بالمقارنة مع \\(\\sum \\frac{1}{n^2}\\)",
        "cat": 1
      },
      {
        "s": "Testing geometric series with terms \\(\\left(\\frac{2x}{5}\\right)^n\\)",
        "s_ar": "اختبار المتسلسلات الهندسية ذات الحدود \\(\\left(\\frac{2x}{5}\\right)^n\\)",
        "cat": 0
      },
      {
        "s": "Testing \\(\\sum \\frac{1}{n \\ln n}\\) via improper integration",
        "s_ar": "اختبار \\(\\sum \\frac{1}{n \\ln n}\\) عبر التكامل المعتل",
        "cat": 1
      },
      {
        "s": "Finding radius of convergence of a power series",
        "s_ar": "إيجاد نصف قطر تقارب متسلسلة القوى",
        "cat": 0
      },
      {
        "s": "Direct comparison test with known p-series",
        "s_ar": "اختبار المقارنة المباشر مع متسلسلة p معروفة",
        "cat": 1
      }
    ]
  },
  {
    "t": "se",
    "ti": "Spot the Error: Quadrant Sign & Dividing by \\(\\sin\\theta\\) (AA HL — Additional Topics)",
    "ti_ar": "اكتشف الخطأ: إشارة الربع والقسمة على \\(\\sin\\theta\\) (مسار التحليل والمقاربات (AA HL) — الموضوعات المتقدمة)",
    "q": "Solve \\(2\\sin\\theta\\cos\\theta = \\sin\\theta\\) for \\(0 \\le \\theta < 2\\pi\\). Which step loses valid roots?",
    "q_ar": "عند حل المعادلة \\(2\\sin\\theta\\cos\\theta = \\sin\\theta\\) على الفترة \\(0 \\le \\theta < 2\\pi\\)، أي خطوة تضيع حلولاً صحيحة؟",
    "steps": [
      "Divide both sides by \\(\\sin\\theta\\) without checking \\(\\sin\\theta = 0\\), obtaining \\(2\\cos\\theta = 1\\).",
      "Solve \\(\\cos\\theta = \\frac{1}{2}\\) to find \\(\\theta = \\frac{\\pi}{3}, \\frac{5\\pi}{3}\\).",
      "State \\(\\left\\{\\frac{\\pi}{3}, \\frac{5\\pi}{3}\\right\\}\\) as the complete solution set."
    ],
    "steps_ar": [
      "قسمة الطرفين على \\(\\sin\\theta\\) دون فحص حالة \\(\\sin\\theta = 0\\) للحصول على \\(2\\cos\\theta = 1\\).",
      "حل \\(\\cos\\theta = \\frac{1}{2}\\) لإيجاد \\(\\theta = \\frac{\\pi}{3}, \\frac{5\\pi}{3}\\).",
      "كتابة هاتين الزاويتين فقط كمجموعة حل كاملة."
    ],
    "errorStep": 1,
    "reasons": [
      "Dividing by \\(\\sin\\theta\\) discards the roots where \\(\\sin\\theta = 0\\) (\\(\\theta = 0, \\pi\\)); instead factor \\(\\sin\\theta(2\\cos\\theta - 1) = 0\\).",
      "\\(\\cos\\theta = \\frac{1}{2}\\) has no solutions in Quadrant IV.",
      "\\(\\sin\\theta\\) can never equal zero."
    ],
    "reasons_ar": [
      "القسمة على \\(\\sin\\theta\\) تحذف الجذور التي تجعل \\(\\sin\\theta = 0\\) (وهي \\(0, \\pi\\))؛ الصواب نقل الحدود والتحليل \\(\\sin\\theta(2\\cos\\theta - 1) = 0\\).",
      "لا يوجد حل لمعادلة \\(\\cos\\theta = \\frac{1}{2}\\) في الربع الرابع.",
      "لا يمكن أن يساوي \\(\\sin\\theta\\) صفراً."
    ],
    "correctReason": 0
  },
  {
    "t": "ms",
    "ti": "Examiner Mode: Quadrant Identities & Cosine Rule (AA HL — Additional Topics)",
    "ti_ar": "وضع المصحح: المتطابقات المثلثية وقانون جيب التمام (مسار التحليل والمقاربات (AA HL) — الموضوعات المتقدمة)",
    "q": "Suppose \\(\\sin\\theta = \\dfrac{8}{17}\\) with \\(\\theta \\in \\left(\\frac{\\pi}{2}, \\pi\\right)\\) (Quadrant II). (a) Find exact values of \\(\\cos\\theta\\) and \\(\\tan\\theta\\). (b) Evaluate \\(\\sin(2\\theta)\\).",
    "q_ar": "إذا كان \\(\\sin\\theta = \\dfrac{8}{17}\\) حيث \\(\\theta \\in \\left(\\frac{\\pi}{2}, \\pi\\right)\\) (الربع الثاني). (أ) أوجد القيمة الدقيقة لكل من \\(\\cos\\theta\\) و\\(\\tan\\theta\\). (ب) احسب \\(\\sin(2\\theta)\\).",
    "parts": [
      {
        "label": "Part (a) — Quadrant II Cosine & Tangent",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "\\(\\cos^2\\theta = 1 - \\frac{64}{289} = \\frac{225}{289}\\), negative in QII \\(\\implies \\cos\\theta = -\\frac{15}{17}\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "\\(\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta} = -\\frac{8}{15}\\)."
          }
        ]
      },
      {
        "label": "Part (b) — Double-Angle Sine",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "Apply \\(\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "\\(\\sin(2\\theta) = 2\\left(\\frac{8}{17}\\right)\\left(-\\frac{15}{17}\\right) = -\\frac{240}{289}\\)."
          }
        ]
      }
    ],
    "parts_ar": [
      {
        "label": "الجزء (أ) — جيب التمام والظل في الربع الثاني",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "في الربع الثاني \\(\\cos\\theta < 0\\) ومن متطابقة فيثاغورس \\(\\cos\\theta = -\\frac{15}{17}\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "\\(\\tan\\theta = -\\frac{8}{15}\\)."
          }
        ]
      },
      {
        "label": "الجزء (ب) — جيب ضعف الزاوية",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "تطبيق المتطابقة \\(\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "\\(\\sin(2\\theta) = -\\frac{240}{289}\\)."
          }
        ]
      }
    ]
  },
  {
    "t": "sb",
    "ti": "Step Builder: Sinusoidal Amplitude, Period & Exact Ratios (AA HL — Additional Topics)",
    "ti_ar": "بناء الخطوات: السعة والدورة والنسب المثلثية (مسار التحليل والمقاربات (AA HL) — الموضوعات المتقدمة)",
    "steps": [
      {
        "l": "State the amplitude of \\(y = -5\\cos(4x)\\):",
        "a": "5",
        "h": "Amplitude is |A| > 0."
      },
      {
        "l": "If \\(\\tan\\theta = \\frac{8}{15}\\) for acute \\(\\theta\\), find \\(\\sec\\theta\\) numerator over \\(15\\):",
        "a": "17",
        "h": "Hypotenuse of (8, 15) right triangle."
      },
      {
        "l": "Convert \\(\\pi / 3\\) radians into degrees:",
        "a": "60",
        "h": "Multiply 180 by 1/3."
      }
    ],
    "steps_ar": [
      {
        "l": "اذكر سعة الدالة \\(y = -5\\cos(4x)\\):",
        "a": "5",
        "h": "السعة تساوي القيمة المطلقة |A|."
      },
      {
        "l": "إذا كان \\(\\tan\\theta = \\frac{8}{15}\\) لزاوية حادة، فما بسط \\(\\sec\\theta\\) المقامه \\(15\\)؟",
        "a": "17",
        "h": "وتر المثلث القائم ذي الضلعين 8 و15."
      },
      {
        "l": "حوّل \\(\\pi / 3\\) راديان إلى درجات:",
        "a": "60",
        "h": "احسب 180 ÷ 3."
      }
    ]
  },
  {
    "t": "mt",
    "ti": "Matching: Trigonometric & Inverse-Trig Identities (AA HL — Additional Topics)",
    "ti_ar": "مطابقة: المتطابقات المثلثية والفروع العكسية (مسار التحليل والمقاربات (AA HL) — الموضوعات المتقدمة)",
    "p": [
      {
        "l": "\\(1 + \\tan^2\\theta\\)",
        "r": "\\(\\sec^2\\theta\\)"
      },
      {
        "l": "Cosine Rule for side \\(c\\)",
        "r": "\\(c^2 = a^2 + b^2 - 2ab\\cos C\\)"
      },
      {
        "l": "Principal range of \\(\\arccos x\\)",
        "r": "\\([0, \\pi]\\)"
      },
      {
        "l": "Period of \\(5\\sin(4x)\\)",
        "r": "\\(\\dfrac{2\\pi}{4}\\)"
      }
    ],
    "p_ar": [
      {
        "l": "\\(1 + \\tan^2\\theta\\)",
        "r": "\\(\\sec^2\\theta\\)"
      },
      {
        "l": "قانون جيب التمام للضلع \\(c\\)",
        "r": "\\(c^2 = a^2 + b^2 - 2ab\\cos C\\)"
      },
      {
        "l": "المدى الرئيسي للدالة \\(\\arccos x\\)",
        "r": "\\([0, \\pi]\\)"
      },
      {
        "l": "دورة الدالة \\(5\\sin(4x)\\)",
        "r": "\\(\\dfrac{2\\pi}{4}\\)"
      }
    ]
  }
];
D["ibhl-aihl"] = [
  {
    "t": "qc",
    "ti": "Quick Check: Markov Chain Steady State Definition",
    "ti_ar": "فحص سريع: تعريف الحالة المستقرة لسلسلة ماركوف",
    "q": "In IB AI HL, a steady-state probability vector \\(\\mathbf{s}\\) for column-stochastic transition matrix \\(T\\) must satisfy which conditions?",
    "q_ar": "في مقرر IB AI HL، ما هي الشروط التي يجب أن يحققها متجه احتمالات الحالة المستقرة \\(\\mathbf{s}\\) لمصفوفة انتقال ستوكاستيكية عمودياً \\(T\\)؟",
    "o": [
      "\\(T\\mathbf{s} = \\mathbf{s}\\) and the entries of \\(\\mathbf{s}\\) sum to 1",
      "\\(T\\mathbf{s} = \\mathbf{0}\\) and all entries are integers",
      "\\(T^2 = I\\) with \\(|\\mathbf{s}| = 1\\)",
      "\\(\\mathbf{s} = T^{-1}\\mathbf{0}\\)"
    ],
    "o_ar": [
      "\\(T\\mathbf{s} = \\mathbf{s}\\) ومجموع عناصر \\(\\mathbf{s}\\) يساوي 1",
      "\\(T\\mathbf{s} = \\mathbf{0}\\) وجميع العناصر أعداد صحيحة",
      "\\(T^2 = I\\) مع \\(|\\mathbf{s}| = 1\\)",
      "\\(\\mathbf{s} = T^{-1}\\mathbf{0}\\)"
    ],
    "a": 0,
    "ex": "The steady-state vector is an eigenvector of \\(T\\) with eigenvalue \\(\\lambda = 1\\), normalized so total probability \\(\\sum s_i = 1\\).",
    "ex_ar": "متجه الحالة المستقرة هو متجه ذاتي للمصفوفة \\(T\\) بقيمة ذاتية \\(\\lambda = 1\\)، ويُعاير بحيث يكون مجموع الاحتمالات \\(\\sum s_i = 1\\)."
  },
  {
    "t": "tf",
    "ti": "Reasoning Lab: Graph Theory & Network Properties",
    "ti_ar": "مختبر التفكير: نظرية المخططات وخصائص الشبكات",
    "items": [
      {
        "s": "Kruskal's algorithm always produces a spanning tree of minimal total edge weight.",
        "s_ar": "تنتج خوارزمية كروسكال دائماً شجرة امتداد بأقل وزن كلي ممكن للحواف.",
        "a": true,
        "ex": "Kruskal's algorithm is guaranteed to find a minimum spanning tree.",
        "ex_ar": "خوارزمية كروسكال تضمن إيجاد شجرة الامتداد الأصغري (MST)."
      },
      {
        "s": "An Eulerian circuit visits every vertex in the graph exactly once.",
        "s_ar": "يمر المسار الدائري الأويلري (Eulerian circuit) بكل رأس في المخطط مرة واحدة بالضبط.",
        "a": false,
        "ex": "That is a Hamiltonian cycle. An Eulerian circuit traverses every edge exactly once and returns to the start.",
        "ex_ar": "هذه دورة هاملتونية. أما المسار الدائري الأويلري فيعبر كل حافة مرة واحدة بالضبط ويعود إلى نقطة البداية."
      },
      {
        "s": "A connected graph has an Eulerian trail if and only if exactly two vertices have odd degree.",
        "s_ar": "يحتوي المخطط المتصل على درب أويلري (Eulerian trail) إذا وفقط إذا كان رأسان فقط لهما درجة فردية.",
        "a": true,
        "ex": "The trail begins at one odd-degree vertex and ends at the other.",
        "ex_ar": "يبدأ الدرب عند أحد الرأسين ذوي الدرجة الفردية وينتهي عند الرأس الآخر."
      }
    ]
  },
  {
    "t": "num",
    "ti": "Calculation Lab: Kruskal's MST Weight Calculation",
    "ti_ar": "مختبر الحساب: حساب وزن شجرة الامتداد الأصغري بكروسكال",
    "q": "A connected graph has 5 vertices. A greedy algorithm selects the 4 smallest non-cycle edges with weights 1, 2, 3, and 4. What is the total weight of this minimum spanning tree?",
    "q_ar": "مخطط متصل يحتوي على 5 رؤوس. اختارت خوارزمية جشعة أصغر 4 حواف لا تشكل دورة بأوزان 1 و2 و3 و4. ما هو الوزن الإجمالي لشجرة الامتداد الأصغري هذه؟",
    "a": 10,
    "tol": 0.01,
    "h": "Sum the edge weights included in the spanning tree.",
    "h_ar": "اجمع أوزان الحواف المتضمنة في شجرة الامتداد.",
    "sol": "\\(1 + 2 + 3 + 4 = 10\\).",
    "sol_ar": "\\(1 + 2 + 3 + 4 = 10\\)."
  },
  {
    "t": "ord",
    "ti": "Algorithm Protocol: Kruskal's Algorithm Step Sequence",
    "ti_ar": "بروتوكول الخوارزميات: تسلسل خطوات خوارزمية كروسكال",
    "q": "Arrange the sequence of steps for Kruskal's minimum spanning tree algorithm on a graph with \\(V\\) vertices:",
    "q_ar": "رتب تسلسل خطوات خوارزمية كروسكال لشجرة الامتداد الأصغري على مخطط يحتوي على \\(V\\) من الرؤوس:",
    "items": [
      "List and sort all edges of the graph in ascending order of weight.",
      "Initialize a forest where each of the \\(V\\) vertices is its own separate component.",
      "Select the lowest-weight edge remaining in the sorted list.",
      "Check whether adding the edge forms a cycle; if no cycle, add it to the MST; otherwise discard it.",
      "Repeat until exactly \\(V - 1\\) edges have been accepted into the tree."
    ],
    "items_ar": [
      "سرد وترتيب جميع حواف المخطط تصاعدياً حسب الوزن.",
      "تهيئة غابة تكون فيها كل رأس من الرؤوس الـ \\(V\\) مكوناً منفصلاً بمفرده.",
      "اختيار الحافة ذات الوزن الأقل المتبقية في القائمة المرتبة.",
      "التحقق مما إذا كانت إضافة الحافة تشكل دورة؛ إذا لم تشكل دورة، تُضاف إلى شجرة الامتداد الأصغري؛ وإلا تُستبعد.",
      "تكرار العملية حتى يتم قبول \\(V - 1\\) من الحواف بالضبط في الشجرة."
    ]
  },
  {
    "t": "cat",
    "ti": "Classify Graph Theory Concepts",
    "ti_ar": "تصنيف مفاهيم نظرية المخططات",
    "categories": [
      "Tree / Spanning Structure",
      "Traversals / Paths"
    ],
    "categories_ar": [
      "شجرة / هيكل امتداد",
      "مسارات / اجتياز"
    ],
    "items": [
      {
        "s": "Minimum Spanning Tree (MST)",
        "s_ar": "شجرة الامتداد الأصغري (MST)",
        "cat": 0
      },
      {
        "s": "Eulerian Trail (traversing every edge once)",
        "s_ar": "درب أويلري (اجتياز كل حافة مرة واحدة)",
        "cat": 1
      },
      {
        "s": "Prim's tree growth algorithm",
        "s_ar": "خوارزمية بريم لنمو الشجرة",
        "cat": 0
      },
      {
        "s": "Hamiltonian Cycle (visiting every vertex once)",
        "s_ar": "دورة هاملتونية (زيارة كل رأس مرة واحدة)",
        "cat": 1
      },
      {
        "s": "Kruskal's greedy edge-addition algorithm",
        "s_ar": "خوارزمية كروسكال الجشعة لإضافة الحواف",
        "cat": 0
      },
      {
        "s": "Dijkstra's single-source shortest path algorithm",
        "s_ar": "خوارزمية ديكسترا لأقصر مسار من مصدر واحد",
        "cat": 1
      }
    ]
  },
  {
    "t": "se",
    "ti": "Spot the Error: Overcounting Unordered Committees (AI HL — Additional Topics)",
    "ti_ar": "اكتشف الخطأ: التكرار في اختيار اللجان غير المرتبة (مسار التطبيقات والتفسير (AI HL) — الموضوعات المتقدمة)",
    "q": "How many unordered \\(2\\)-person committees can be chosen from \\(6\\) distinct candidates? Identify the flawed step.",
    "q_ar": "بكم طريقة يمكن اختيار لجنة غير مرتبة من \\(2\\) أشخاص من بين \\(6\\) مرشحين؟ حدد الخطوة الخاطئة.",
    "steps": [
      "Choose the first member in \\(6\\) ways and subsequent members in decreasing ways, giving \\(30\\) ordered sequences.",
      "Note that committee membership does not distinguish seat order.",
      "Conclude the final number of committees is \\(30\\) without dividing by \\(2!\\).",
      "State the count as the final answer."
    ],
    "steps_ar": [
      "اختيار العضو الأول بـ \\(6\\) طرق ثم الأعضاء التالين لنحصل على \\(30\\) ترتيباً.",
      "ملاحظة أن عضوية اللجنة لا تعتمد على ترتيب الاختيار.",
      "اعتماد \\(30\\) إجابة نهائية دون القسمة على \\(2!\\).",
      "كتابة العدد النهائي للجان."
    ],
    "errorStep": 3,
    "reasons": [
      "Each unordered committee is counted \\(2! = 2\\) times in permutations, so you must divide to get \\(\\binom{6}{2} = \\frac{30}{2} = 15\\).",
      "You should multiply \\(30\\) by \\(2!\\).",
      "Order always matters in set selection."
    ],
    "reasons_ar": [
      "كل لجنة غير مرتبة تكررت \\(2! = 2\\) مرات، فيجب القسمة للحصول على \\(\\binom{6}{2} = 15\\).",
      "يجب ضرب \\(30\\) في \\(2!\\).",
      "الترتيب مهم دائماً عند اختيار المجموعات الجزئية."
    ],
    "correctReason": 0
  },
  {
    "t": "ms",
    "ti": "Examiner Mode: Restricted Committee & Complementary Counting (AI HL — Additional Topics)",
    "ti_ar": "وضع المصحح: اختيار اللجان المشروطة والعد بالمتممة (مسار التطبيقات والتفسير (AI HL) — الموضوعات المتقدمة)",
    "q": "From a group of \\(6\\) people (which includes two specific rivals \\(A\\) and \\(B\\)), a committee of \\(2\\) people is selected. (a) Find the total unrestricted number of committees. (b) Find how many committees do NOT contain both \\(A\\) and \\(B\\) together.",
    "q_ar": "من مجموعة مكونة من \\(6\\) أشخاص (بينهم شخصان \\(A\\) و\\(B\\) لا يجتمعان معاً)، نختار لجنة من \\(2\\) أشخاص. (أ) أوجد العدد الكلي للجان دون قيد. (ب) أوجد عدد اللجان التي لا تضم \\(A\\) و\\(B\\) معاً.",
    "parts": [
      {
        "label": "Part (a) — Unrestricted Combinations",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "Set up binomial coefficient \\(\\binom{6}{2} = \\frac{6!}{2!(4)!}\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "Evaluate \\(\\binom{6}{2} = 15\\)."
          }
        ]
      },
      {
        "label": "Part (b) — Complementary Subtraction",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "Count forbidden committees containing both \\(A, B\\): \\(\\binom{4}{0} = 1\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "Subtract from total: \\(15 - 1 = 14\\)."
          }
        ]
      }
    ],
    "parts_ar": [
      {
        "label": "الجزء (أ) — عدد اللجان الكلي دون قيد",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "استعمال التوافيق \\(\\binom{6}{2} = \\frac{6!}{2!(4)!}\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "الناتج: \\(\\binom{6}{2} = 15\\)."
          }
        ]
      },
      {
        "label": "الجزء (ب) — طرح الحالات الممنوعة بالمتممة",
        "marks": 2,
        "rubric": [
          {
            "code": "M1",
            "marks": 1,
            "text": "عدد اللجان التي تضم \\(A\\) و\\(B\\) معاً هو \\(\\binom{4}{0} = 1\\)."
          },
          {
            "code": "A1",
            "marks": 1,
            "text": "الطرح من الإجمالي: \\(15 - 1 = 14\\)."
          }
        ]
      }
    ]
  },
  {
    "t": "sb",
    "ti": "Step Builder: Permutations vs. Combinations (AI HL — Additional Topics)",
    "ti_ar": "بناء الخطوات: التباديل والتوافيق (مسار التطبيقات والتفسير (AI HL) — الموضوعات المتقدمة)",
    "steps": [
      {
        "l": "Compute ordered permutations \\({}^{6}P_{2} =\\)",
        "a": "30",
        "h": "Multiply 2 descending factors starting from 6."
      },
      {
        "l": "Compute factorial of subset size \\(2! =\\)",
        "a": "2",
        "h": "2 × 1"
      },
      {
        "l": "Divide to get unordered combinations \\(\\binom{6}{2} =\\)",
        "a": "15",
        "h": "Compute 30 / 2."
      }
    ],
    "steps_ar": [
      {
        "l": "احسب التباديل المرتبة \\({}^{6}P_{2} =\\)",
        "a": "30",
        "h": "اضرب 2 عوامل تنازلياً بدءاً من 6."
      },
      {
        "l": "احسب مضروب حجم اللجنة \\(2! =\\)",
        "a": "2",
        "h": "2 × 1"
      },
      {
        "l": "اقسم لإيجاد التوافيق غير المرتبة \\(\\binom{6}{2} =\\)",
        "a": "15",
        "h": "احسب 30 ÷ 2."
      }
    ]
  },
  {
    "t": "mt",
    "ti": "Matching: Counting Principles & Combinatorial Models (AI HL — Additional Topics)",
    "ti_ar": "مطابقة: مبادئ العد والنماذج التوافقية (مسار التطبيقات والتفسير (AI HL) — الموضوعات المتقدمة)",
    "p": [
      {
        "l": "Ordered \\(2\\)-arrangements from \\(6\\)",
        "r": "\\({}^{6}P_{2} = 30\\)"
      },
      {
        "l": "Unordered \\(2\\)-subsets from \\(6\\)",
        "r": "\\(\\binom{6}{2} = 15\\)"
      },
      {
        "l": "Stars & Bars (\\(x_1 + \\dots + x_k = m,\\; x_i \\ge 0\\))",
        "r": "\\(\\binom{m + k - 1}{k - 1}\\)"
      },
      {
        "l": "Circular arrangements of \\(n\\) distinct items",
        "r": "\\((n - 1)!\\)"
      }
    ],
    "p_ar": [
      {
        "l": "تراتيب مرتبة طولها \\(2\\) من \\(6\\)",
        "r": "\\({}^{6}P_{2} = 30\\)"
      },
      {
        "l": "مجموعات جزئية حجمها \\(2\\) من \\(6\\)",
        "r": "\\(\\binom{6}{2} = 15\\)"
      },
      {
        "l": "النجوم والفواصل (\\(x_1 + \\dots + x_k = m,\\; x_i \\ge 0\\))",
        "r": "\\(\\binom{m + k - 1}{k - 1}\\)"
      },
      {
        "l": "تباديل دائرية لـ \\(n\\) عناصر مختلفة",
        "r": "\\((n - 1)!\\)"
      }
    ]
  }
];

(D["ibhl-t1"] = D["ibhl-t1"] || []).push({"t": "gp", "ti": "Graph Plotter: Circle Center & Cardinal Points (Algebra, Proof & Complex Numbers)", "ti_ar": "مخطط التمثيل البياني: مركز الدائرة ونقاطها المحورية (Algebra, Proof & Complex Numbers)", "q": "Plot the center and the top-most and right-most points of the circle \\((x - 1)^2 + (y + 1)^2 = 9\\).", "q_ar": "عيّن مركز الدائرة \\((x - 1)^2 + (y + 1)^2 = 9\\) وأعلى نقطة وأقصى نقطة يمينًا عليها.", "xrange": [-4, 6], "yrange": [-5, 4], "targets": [{"label": "Center (1, -1)", "label_ar": "المركز (1, -1)", "target": [1, -1], "tol": 0.45}, {"label": "Top Point (1, 2)", "label_ar": "النقطة العليا (1, 2)", "target": [1, 2], "tol": 0.45}, {"label": "Right Point (4, -1)", "label_ar": "النقطة اليمنى (4, -1)", "target": [4, -1], "tol": 0.45}], "ex": "Center is \\((1, -1)\\) and radius is \\(r = \\sqrt{9} = 3\\); adding \\(3\\) vertically gives \\((1, 2)\\) and horizontally gives \\((4, -1)\\).", "ex_ar": "المركز هو \\((1, -1)\\) ونصف القطر \\(r = 3\\)؛ بإضافة \\(3\\) رأسيًا نحصل على \\((1, 2)\\) وأفقيًا على \\((4, -1)\\)."});
(D["ibhl-t3"] = D["ibhl-t3"] || []).push({"t": "gp", "ti": "Graph Plotter: Vector Sum & Orthogonal Pair (Vectors & 3D Geometry)", "ti_ar": "مخطط التمثيل البياني: محصلة المتجهين والتعامد (Vectors & 3D Geometry)", "q": "Given \\(\\vec{u} = \\langle 3, 1 \\rangle\\) and \\(\\vec{v} = \\langle -1, 3 \\rangle\\), plot the tips of \\(\\vec{u}\\), \\(\\vec{v}\\), and their resultant \\(\\vec{u} + \\vec{v}\\).", "q_ar": "إذا كان \\(\\vec{u} = \\langle 3, 1 \\rangle\\) و\\(\\vec{v} = \\langle -1, 3 \\rangle\\)، عيّن رأسي \\(\\vec{u}\\) و\\(\\vec{v}\\) والمحصلة \\(\\vec{u} + \\vec{v}\\).", "xrange": [-3, 5], "yrange": [-1, 6], "targets": [{"label": "u = (3, 1)", "label_ar": "المتجه u = (3, 1)", "target": [3, 1], "tol": 0.4}, {"label": "v = (-1, 3)", "label_ar": "المتجه v = (-1, 3)", "target": [-1, 3], "tol": 0.4}, {"label": "u + v = (2, 4)", "label_ar": "المحصلة (2, 4)", "target": [2, 4], "tol": 0.4}], "ex": "Notice \\(\\vec{u}\\cdot\\vec{v} = -3 + 3 = 0\\) (orthogonal), and componentwise sum gives \\((3-1, 1+3) = (2, 4)\\).", "ex_ar": "الضرب الداخلي يساوي صفرًا (تعامد)، وجمع المركّبات يعطي المحصلة \\((2, 4)\\)."});
(D["ibhl-t5"] = D["ibhl-t5"] || []).push({"t": "gp", "ti": "Graph Plotter: Line Intercepts & Slope (Calculus (HL))", "ti_ar": "مخطط التمثيل البياني: المقاطع والميل (Calculus (HL))", "q": "Plot the x-intercept and y-intercept of \\(2x + 3y = 6\\), plus the midpoint between them.", "q_ar": "عيّن المقطع السيني والمقطع الصادي للمستقيم \\(2x + 3y = 6\\)، بالإضافة إلى نقطة المنتصف بينهما.", "xrange": [-5, 5], "yrange": [-5, 5], "targets": [{"label": "x-intercept (3, 0)", "label_ar": "المقطع السيني (3, 0)", "target": [3, 0], "tol": 0.45}, {"label": "y-intercept (0, 2)", "label_ar": "المقطع الصادي (0, 2)", "target": [0, 2], "tol": 0.45}, {"label": "Midpoint (1.5, 1)", "label_ar": "نقطة المنتصف (1.5, 1)", "target": [1.5, 1], "tol": 0.5}], "ex": "Set \\(y = 0\\) for the x-intercept and \\(x = 0\\) for the y-intercept, or substitute \\(x = 2\\) directly into the linear equation.", "ex_ar": "عوّض \\(y = 0\\) لإيجاد المقطع السيني و\\(x = 0\\) للمقطع الصادي، أو عوّض \\(x = 2\\) مباشرة في المعادلة الخطية."});
(D["ibhl-aihl"] = D["ibhl-aihl"] || []).push({"t": "gp", "ti": "Graph Plotter: Line Intercepts & Slope (AI HL)", "ti_ar": "مخطط التمثيل البياني: المقاطع والميل (AI HL)", "q": "Plot the y-intercept and the point where \\(x = 2\\) on the line \\(y = 1x - 2\\).", "q_ar": "عيّن المقطع الصادي والنقطة التي عند \\(x = 2\\) على المستقيم \\(y = 1x - 2\\).", "xrange": [-5, 5], "yrange": [-5, 5], "targets": [{"label": "y-intercept (0, -2)", "label_ar": "المقطع الصادي (0, -2)", "target": [0, -2], "tol": 0.45}, {"label": "Point at x=2: (2, 0)", "label_ar": "النقطة عند x=2: (2, 0)", "target": [2, 0], "tol": 0.45}], "ex": "Set \\(y = 0\\) for the x-intercept and \\(x = 0\\) for the y-intercept, or substitute \\(x = 2\\) directly into the linear equation.", "ex_ar": "عوّض \\(y = 0\\) لإيجاد المقطع السيني و\\(x = 0\\) للمقطع الصادي، أو عوّض \\(x = 2\\) مباشرة في المعادلة الخطية."});
(D["ibhl-t2"] = D["ibhl-t2"] || []).push({"t": "fn", "ti": "Explorer: Cubic Roots & Vertical Shift (Functions (HL Extensions))", "ti_ar": "مستكشف: جذور التكعيبية والإزاحة (Functions (HL Extensions))", "fns": [{"expr": "A*(x^3 - B*x) + K", "color": "#1E3A6E", "label": "p(x)"}], "xrange": [-4, 4], "yrange": [-6, 6], "params": [{"name": "A", "label": "Leading Scale A", "label_ar": "المعامل الرئيس A", "min": 0.5, "max": 2, "step": 0.5, "default": 1}, {"name": "B", "label": "Linear Term B", "label_ar": "الحد الخطي B", "min": 0, "max": 4, "step": 0.5, "default": 3}, {"name": "K", "label": "Shift K", "label_ar": "الإزاحة K", "min": -3, "max": 3, "step": 0.5, "default": 0}]});
(D["ibhl-t4"] = D["ibhl-t4"] || []).push({"t": "fn", "ti": "Explorer: Gaussian Bell Curve Center & Spread (Statistics & Probability (HL))", "ti_ar": "مستكشف: التوزيع الطبيعي والمتوسط والانحراف (Statistics & Probability (HL))", "fns": [{"expr": "exp(-0.5*((x-M)/S)^2)", "color": "#1E3A6E", "label": "Normalized Bell Curve"}], "xrange": [-5, 5], "yrange": [-0.2, 1.4], "params": [{"name": "M", "label": "Mean M", "label_ar": "المتوسط M", "min": -2, "max": 2, "step": 0.5, "default": 0}, {"name": "S", "label": "Std Dev S", "label_ar": "الانحراف S", "min": 0.5, "max": 2.5, "step": 0.25, "default": 1}]});
(D["ibhl-aa"] = D["ibhl-aa"] || []).push({"t": "fn", "ti": "Explorer: Slope & Shift in Linear Families (AA HL)", "ti_ar": "مستكشف: الميل والإزاحة في الدوال الخطية (AA HL)", "fns": [{"expr": "M*x+B", "color": "#1E3A6E", "label": "y = Mx + B"}, {"expr": "-(1/M)*x+B", "color": "#B8801F", "label": "Perp line"}], "xrange": [-6, 6], "yrange": [-6, 6], "params": [{"name": "M", "label": "Slope M", "label_ar": "الميل M", "min": -4, "max": 4, "step": 0.5, "default": 1.5}, {"name": "B", "label": "Intercept B", "label_ar": "المقطع B", "min": -4, "max": 4, "step": 0.5, "default": 1}]});
(D["ibhl-t1"] = D["ibhl-t1"] || []).push({"t": "fn", "ti": "Explorer: Amplitude & Phase Shift \\(A\\sin(Bx - H)\\) (Algebra, Proof & Complex Numbers)", "ti_ar": "مستكشف: السعة والإزاحة الطورية \\(A\\sin(Bx - H)\\) (Algebra, Proof & Complex Numbers)", "fns": [{"expr": "A*sin(B*x-H)", "color": "#1E3A6E", "label": "A sin(Bx - H)"}, {"expr": "A*cos(B*x-H)", "color": "#B8801F", "label": "A cos(Bx - H)"}], "xrange": [-6.3, 6.3], "yrange": [-3.5, 3.5], "params": [{"name": "A", "label": "Amplitude A", "label_ar": "السعة A", "min": 0.5, "max": 3, "step": 0.5, "default": 2}, {"name": "B", "label": "Frequency B", "label_ar": "التردد B", "min": 0.5, "max": 2.5, "step": 0.5, "default": 1}, {"name": "H", "label": "Phase H", "label_ar": "الطور H", "min": -2, "max": 2, "step": 0.5, "default": 0}]});
(D["ibhl-t3"] = D["ibhl-t3"] || []).push({"t": "fn", "ti": "Explorer: Slope & Shift in Linear Families (Vectors & 3D Geometry)", "ti_ar": "مستكشف: الميل والإزاحة في الدوال الخطية (Vectors & 3D Geometry)", "fns": [{"expr": "M*x+B", "color": "#1E3A6E", "label": "y = Mx + B"}, {"expr": "-(1/M)*x+B", "color": "#B8801F", "label": "Perp line"}], "xrange": [-6, 6], "yrange": [-6, 6], "params": [{"name": "M", "label": "Slope M", "label_ar": "الميل M", "min": -4, "max": 4, "step": 0.5, "default": 1.5}, {"name": "B", "label": "Intercept B", "label_ar": "المقطع B", "min": -4, "max": 4, "step": 0.5, "default": 1}]});

D["ibhl-paper3"] = [
  {
    "t": "qc",
    "ti": "Quick Check: Paper 3 Integral Reduction Formula",
    "ti_ar": "فحص سريع: صيغة اختزال التكامل في الورقة 3",
    "q": "Given \\(I_n = \\displaystyle\\int_0^\\infty x^n e^{-2x}\\,dx\\) satisfying \\(I_n = \\frac{n}{2}I_{n-1}\\) with \\(I_0 = \\frac{1}{2}\\), find \\(I_3\\).",
    "q_ar": "إذا كان \\(I_n = \\int_0^\\infty x^n e^{-2x}\\,dx\\) يحقق \\(I_n = \\frac{n}{2}I_{n-1}\\) حيث \\(I_0 = \\frac{1}{2}\\), فما قيمة \\(I_3\\)؟",
    "o": ["\\(\\dfrac{3}{8}\\)", "\\(\\dfrac{1}{4}\\)", "\\(\\dfrac{3}{4}\\)", "\\(\\dfrac{3}{16}\\)"],
    "o_ar": ["\\(\\dfrac{3}{8}\\)", "\\(\\dfrac{1}{4}\\)", "\\(\\dfrac{3}{4}\\)", "\\(\\dfrac{3}{16}\\)"],
    "a": 0,
    "ex": "\\(I_3 = \\frac{3!}{2^{3+1}} = \\frac{6}{16} = \\frac{3}{8}\\).",
    "ex_ar": "بتطبيق العلاقة التكرارية ينتج \\(I_3 = \\frac{6}{16} = \\frac{3}{8}\\)."
  },
  {
    "t": "tf",
    "ti": "Reasoning Lab: IB HL Paper 3 Inquiry & Phase Plane Stability",
    "ti_ar": "مختبر التفكير: استقصاء الورقة 3 واستقرار الأنظمة المقترنة",
    "items": [
      {
        "s": "Officially, IB HL Paper 3 runs for 75 minutes (55 marks total) with two compulsory extended investigation questions.",
        "s_ar": "تبلغ مدة الورقة 3 الرسمية 75 دقيقة بـ 55 علامة وتتألف من مسألتي استقصاء إلزاميتين.",
        "a": true,
        "ex": "Both AA HL and AI HL Paper 3 allocate 1 hr 15 min (75 min) for 55 marks.",
        "ex_ar": "مدتها الرسمية ساعة وربع مقابل 55 علامة مع السماح بالحاسبة البيانية."
      },
      {
        "s": "If a 2x2 ODE system has eigenvalues \\(-1 \\pm 2i\\), the origin is an unstable outward spiral.",
        "s_ar": "إذا كانت القيم الذاتية لنظام تفاضلي ثنائي هي \\(-1 \\pm 2i\\)، فإن نقطة الأصل تمثل دوامة غير مستقرة تتباعد للخارج.",
        "a": false,
        "ex": "Negative real part \\(\\operatorname{Re}(\\lambda) = -1 < 0\\) makes every trajectory spiral inward to a stable sink.",
        "ex_ar": "لأن الجزء الحقيقي سالب تتقارب المسارات نحو الأصل في دوامة مستقرة."
      },
      {
        "s": "Chebyshev polynomials \\(T_n(x)\\) satisfy the three-term recurrence \\(T_{n+1}(x) = 2xT_n(x) - T_{n-1}(x)\\).",
        "s_ar": "تحقق كثيرات حدود تشبيشيف العلاقة التكرارية \\(T_{n+1}(x) = 2xT_n(x) - T_{n-1}(x)\\).",
        "a": true,
        "ex": "Follows directly from \\(\\cos((n+1)\\theta) + \\cos((n-1)\\theta) = 2\\cos\\theta\\cos(n\\theta)\\).",
        "ex_ar": "تنتج مباشرة من جمع متطابقتي جيب التمام لمجموع وفرق زاويتين."
      }
    ]
  },
  {
    "t": "num",
    "ti": "Calculation Lab: Coupled ODE Matrix Trace & Eigenvalue Sum",
    "ti_ar": "مختبر الحساب: أثر المصفوفة ومجموع القيم الذاتية",
    "q": "A linear ODE system has matrix \\(A = \\begin{pmatrix}4 & -1 \\\\ 2 & 5\\end{pmatrix}\\). Find the sum of its eigenvalues \\(\\lambda_1 + \\lambda_2\\).",
    "q_ar": "نظام خطي مصفوفته \\(A = \\begin{pmatrix}4 & -1 \\\\ 2 & 5\\end{pmatrix}\\). احسب مجموع قيمتيه الذاتيتين \\(\\lambda_1 + \\lambda_2\\).",
    "a": 9,
    "tol": 0.01,
    "h": "The sum of the eigenvalues of any matrix equals its trace (sum of main diagonal entries).",
    "h_ar": "مجموع القيم الذاتية يساوي أثر المصفوفة (مجموع عناصر القطر الرئيس).",
    "sol": "\\(\\lambda_1 + \\lambda_2 = \\operatorname{tr}(A) = 4 + 5 = 9\\).",
    "sol_ar": "\\(\\lambda_1 + \\lambda_2 = 4 + 5 = 9\\)."
  },
  {
    "t": "ord",
    "ti": "Paper 3 Research Protocol: Four-Stage Investigation Arc",
    "ti_ar": "بروتوكول الورقة 3: المراحل الأربع لسؤال الاستقصاء",
    "q": "Order the four official IB HL Paper 3 investigation stages in logical problem-solving sequence:",
    "q_ar": "رتب المراحل الأربع المعتمدة في مسائل الورقة 3 للاستقصاء الممتد:",
    "items": [
      "Evaluate specific initial cases such as \\(n = 1\\) and \\(n = 2\\) exactly.",
      "Inspect numerical patterns (using GDC tables if permitted) to formulate a conjecture.",
      "Prove the conjecture rigorously using induction, integration by parts, or eigenvalue algebra.",
      "Deduce asymptotic limits as \\(n \\to \\infty\\) or interpret real-world model sensitivity."
    ],
    "items_ar": [
      "حساب الحالات الابتدائية المحددة بدقة مثل \\(n = 1\\) و \\(n = 2\\).",
      "استكشاف النمط العددي عبر الجداول أو الآلة البيانية لصياغة تخمين رياضي.",
      "برهنة التعميم رياضيًا بالاستقراء أو التجزيء أو القيم الذاتية.",
      "استنتاج السلوك المقارب عند اللانهاية أو تفسير حساسية النموذج الواقعي."
    ]
  },
  {
    "t": "cat",
    "ti": "Classify Paper 3 Investigation Methods (AA HL vs AI HL)",
    "ti_ar": "تصنيف أدوات الاستقصاء في الورقة 3 بين AA HL و AI HL",
    "categories": ["AA HL Paper 3 Pure Proof", "AI HL Paper 3 Applied Modeling"],
    "categories_ar": ["برهان بحت (AA HL P3)", "نمذجة تطبيقية (AI HL P3)"],
    "items": [
      { "s": "Wallis / Gamma reduction integrals via integration by parts", "s_ar": "اختزال التكاملات بالتجزيء والبرهان بالاستقراء", "cat": 0 },
      { "s": "Coupled ODE eigenvalues and stable spiral phase portraits", "s_ar": "القيم الذاتية للأنظمة التفاضلية وصور الطور", "cat": 1 },
      { "s": "Roots of unity and Chebyshev trig polynomial identities", "s_ar": "جذور الوحدة وكثيرات حدود تشبيشيف المثلثية", "cat": 0 },
      { "s": "Deleted-vertex MST lower bounds for Traveling Salesman networks", "s_ar": "حدود البائع المتجول الدنيا عبر شجرة الامتداد الأصغري", "cat": 1 },
      { "s": "Maclaurin remainder and differential-equation power series", "s_ar": "بواقي متسلسلات ماكلورين والحل بالمتسلسلات", "cat": 0 },
      { "s": "Markov steady-state eigenvectors and Poisson hypothesis testing", "s_ar": "متجهات ماركوف المستقرة واختبارات بواسون", "cat": 1 }
    ]
  },
  {
    "t": "se",
    "ti": "Spot the Error: Paper 3 Proof by Induction Base & Inductive Step",
    "ti_ar": "اكتشف الخطأ: الاستقراء الرياضي وتجاهل عبارة Hence",
    "q": "Given recurrence \\(I_n = nI_{n-1}\\) with \\(I_0 = 1\\), a student proves \\(I_n = n!\\) by induction. Identify the error:",
    "q_ar": "بمعلومية \\(I_n = nI_{n-1}\\) و \\(I_0 = 1\\)، يحاول طالب إثبات \\(I_n = n!\\) بالاستقراء. أين الخطأ؟",
    "steps": [
      "Verify base case \\(n = 0\\): \\(I_0 = 1 = 0!\\).",
      "Assume true for \\(n = k\\), i.e., \\(I_k = k!\\).",
      "Write \\(I_{k+1} = (k+1)!\\) directly without substituting into \\(I_{k+1} = (k+1)I_k\\)."
    ],
    "steps_ar": [
      "التحقق من حالة الأساس \\(n = 0\\): \\(I_0 = 1 = 0!\\).",
      "افتراض صحة العلاقة عند \\(n = k\\) أي \\(I_k = k!\\).",
      "كتابة \\(I_{k+1} = (k+1)!\\) مباشرة دون التعويض في العلاقة التكرارية \\(I_{k+1} = (k+1)I_k\\)."
    ],
    "errorStep": 3,
    "reasons": [
      "You must show explicitly \\(I_{k+1} = (k+1)I_k = (k+1)\\cdot k! = (k+1)!\\) using the recurrence and inductive hypothesis.",
      "Base case should start at \\(n = 2\\) only.",
      "\\(0!\\) equals 0 rather than 1."
    ],
    "reasons_ar": [
      "يجب ربط خطوة \\(k+1\\) بفرضية الاستقراء صراحة: \\(I_{k+1} = (k+1)I_k = (k+1)\\cdot k! = (k+1)!\\).",
      "يجب بدء الأساس من \\(n = 2\\) فقط.",
      "قيمة مضروب الصفر هي 0."
    ],
    "correctReason": 0
  },
  {
    "t": "ms",
    "ti": "Examiner Mode: HL Paper 3 Coupled Equilibrium & Steady State",
    "ti_ar": "وضع المصحح: استقرار الأنظمة المقترنة وحالة ماركوف في الورقة 3",
    "q": "(a) Classify \\(\\dot{x} = -x + 2y, \\dot{y} = -2x - y\\) using eigenvalues. [3] (b) Solve \\(0.85p + 0.30(1-p) = p\\) for Markov steady state. [2]",
    "q_ar": "(أ) صنّف نقطة اتزان النظام باستخدام القيم الذاتية. (ب) أوجد احتمال الحالة المستقرة \\(p\\).",
    "parts": [
      {
        "label": "Part (a) — Eigenvalues & Spiral Sink",
        "marks": 3,
        "rubric": [
          { "code": "M1", "marks": 1, "text": "Forms \\(\\lambda^2 + 2\\lambda + 5 = 0\\)." },
          { "code": "A1", "marks": 1, "text": "Finds complex eigenvalues \\(-1 \\pm 2i\\)." },
          { "code": "R1", "marks": 1, "text": "Negative real part implies stable spiral sink toward origin." }
        ]
      },
      {
        "label": "Part (b) — Steady-State Vector",
        "marks": 2,
        "rubric": [
          { "code": "M1", "marks": 1, "text": "Simplifies to \\(0.45p = 0.30\\)." },
          { "code": "A1", "marks": 1, "text": "Obtains exact fraction \\(p = 2/3\\)." }
        ]
      }
    ],
    "parts_ar": [
      {
        "label": "الجزء (أ) — القيم الذاتية وتصنيف الدوامة",
        "marks": 3,
        "rubric": [
          { "code": "M1", "marks": 1, "text": "تكوين المعادلة المميزة \\(\\lambda^2 + 2\\lambda + 5 = 0\\)." },
          { "code": "A1", "marks": 1, "text": "إيجاد الجذرين المركبين \\(-1 \\pm 2i\\)." },
          { "code": "R1", "marks": 1, "text": "إشارة الجزء الحقيقي السالبة تثبت استقرار الدوامة." }
        ]
      },
      {
        "label": "الجزء (ب) — متجه الحالة المستقرة",
        "marks": 2,
        "rubric": [
          { "code": "M1", "marks": 1, "text": "تبسيط المعادلة إلى \\(0.45p = 0.30\\)." },
          { "code": "A1", "marks": 1, "text": "الناتج الدقيق \\(p = 2/3\\)." }
        ]
      }
    ]
  },
  {
    "t": "sb",
    "ti": "Step Builder: Wallis Reduction & Matrix Power Recurrence",
    "ti_ar": "بناء الخطوات: اختزال واليس وقوى المصفوفات",
    "steps": [
      { "l": "For \\(I_0 = 1\\) and \\(I_n = n I_{n-1}\\), compute \\(I_4 =\\)", "a": "24", "h": "Evaluate 4!." },
      { "l": "For \\(B = [[1,3],[0,1]]\\), evaluate the top-right entry of \\(B^7\\):", "a": "21", "h": "Multiply 3 by 7." },
      { "l": "Evaluate \\(\\cos(3\\arccos(0.5))\\) for Chebyshev \\(T_3(0.5)\\):", "a": "-1", "h": "Notice arccos(0.5) = pi/3, so cos(3 * pi/3) = cos(pi)." }
    ],
    "steps_ar": [
      { "l": "إذا كان \\(I_0 = 1\\) و \\(I_n = n I_{n-1}\\), احسب \\(I_4 =\\)", "a": "24", "h": "احسب مضروب 4." },
      { "l": "للمصفوفة \\(B = [[1,3],[0,1]]\\), أوجد العنصر العلوي الأيمن في \\(B^7\\):", "a": "21", "h": "اضرب 3 في 7." },
      { "l": "احسب \\(T_3(0.5) = \\cos(3\\arccos(0.5))\\):", "a": "-1", "h": "الزاوية هي \\(\\pi\\)." }
    ]
  },
  {
    "t": "mt",
    "ti": "Matching: Paper 3 Eigenvalue Determinant/Trace Classification",
    "ti_ar": "مطابقة: تصنيف الأنظمة الخطية حسب الأثر والمحدد",
    "p": [
      { "l": "\\(\\det A < 0\\) (real opposite signs)", "r": "Saddle point (Unstable)" },
      { "l": "\\(\\operatorname{tr} A < 0, \\det A > 0, \\Delta < 0\\)", "r": "Stable spiral sink" },
      { "l": "\\(\\operatorname{tr} A = 0, \\det A > 0\\)", "r": "Closed elliptic centre" },
      { "l": "\\(\\operatorname{tr} A > 0, \\det A > 0, \\Delta > 0\\)", "r": "Unstable source node" }
    ],
    "p_ar": [
      { "l": "\\(\\det A < 0\\) (جذران بإشارتين مختلفتين)", "r": "نقطة سرج غير مستقرة" },
      { "l": "\\(\\operatorname{tr} A < 0, \\det A > 0, \\Delta < 0\\)", "r": "دوامة مستقرة متقاربة" },
      { "l": "\\(\\operatorname{tr} A = 0, \\det A > 0\\)", "r": "مركز ذو مدارات مغلقة" },
      { "l": "\\(\\operatorname{tr} A > 0, \\det A > 0, \\Delta > 0\\)", "r": "عقدة مصدر غير مستقرة" }
    ]
  },
  {
    "t": "gp",
    "ti": "Graph Plotter: Chebyshev \\(T_2(x) = 2x^2 - 1\\) Roots & Extremum",
    "ti_ar": "مخطط التمثيل البياني: جذور تشبيشيف ورأس \\(T_2(x) = 2x^2 - 1\\)",
    "q": "Plot the local minimum vertex \\((0, -1)\\) and the right-endpoint value \\((1, 1)\\) and left-endpoint \\((-1, 1)\\) of \\(T_2(x) = 2x^2 - 1\\).",
    "q_ar": "عيّن نقطة القيمة الصغرى \\((0, -1)\\) وطرفي الفترة \\((-1, 1)\\) و \\((1, 1)\\) لدالة \\(T_2(x) = 2x^2 - 1\\).",
    "xrange": [-1.5, 1.5],
    "yrange": [-1.5, 1.5],
    "targets": [
      { "label": "Minimum (0, -1)", "label_ar": "القيمة الصغرى (0, -1)", "target": [0, -1], "tol": 0.35 },
      { "label": "Left bound (-1, 1)", "label_ar": "الطرف الأيسر (-1, 1)", "target": [-1, 1], "tol": 0.35 },
      { "label": "Right bound (1, 1)", "label_ar": "الطرف الأيمن (1, 1)", "target": [1, 1], "tol": 0.35 }
    ],
    "targets_ar": [
      { "label": "القيمة الصغرى (0, -1)", "target": [0, -1], "tol": 0.35 },
      { "label": "الطرف الأيسر (-1, 1)", "target": [-1, 1], "tol": 0.35 },
      { "label": "الطرف الأيمن (1, 1)", "target": [1, 1], "tol": 0.35 }
    ],
    "curve": "2*x**2 - 1",
    "sol": "\\(T_2(0) = -1\\) is the minimum, while equioscillation hits \\(+1\\) at both endpoints \\(x = \\pm 1\\).",
    "sol_ar": "النقطة الصغرى عند \\((0, -1)\\) ويبلغ المنحنى \\(+1\\) عند الطرفين \\(\\pm 1\\)."
  }
];
});
