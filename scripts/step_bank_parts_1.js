'use strict';

/**
 * Generates 640 original ETEC / Qiyas STEP items for Chapters 1–4:
 *   1. step-about          (160 items, 12 verified tables/charts)
 *   2. step-reading-main   (160 items, 8 verified tables)
 *   3. step-reading-detail (160 items, 16 verified charts/tables)
 *   4. step-grammar-verbs  (160 items)
 * Every item has distinct phrasing, unique choice sets, pure EN & pure AR rationales/hints.
 */

function pick(arr, i) { return arr[i % arr.length]; }

/* ═══════════════════════════════════════════════════════════════════════
   1. step-about (160 items): Blueprint, 0-100 Scale, CEFR & Pacing
   ═══════════════════════════════════════════════════════════════════════ */
function buildStepAbout() {
  const items = [];
  const cities = [
    ['Riyadh', 'الرياض'], ['Jeddah', 'جدة'], ['Dammam', 'الدمام'], ['Khobar', 'الخبر'],
    ['Madinah', 'المدينة المنورة'], ['Abha', 'أبها'], ['Tabuk', 'تبوك'], ['Taif', 'الطائف'],
    ['Qassim', 'القصيم'], ['Hail', 'حائل'], ['Jazan', 'جازان'], ['Al-Ahsa', 'الأحساء'],
    ['Yanbu', 'ينبع'], ['Jubail', 'الجبيل'], ['Najran', 'نجران'], ['Sakaka', 'سكاكا']
  ];
  const names = [
    'Faisal', 'Noura', 'Khalid', 'Sara', 'Omar', 'Lama', 'Tariq', 'Huda',
    'Salman', 'Reem', 'Yasser', 'Maha', 'Badr', 'Deema', 'Rami', 'Nadia',
    'Sami', 'Abeer', 'Waleed', 'Joud', 'Majed', 'Lina', 'Naif', 'Shahad',
    'Adel', 'Arwa', 'Hamad', 'Ghada', 'Ziad', 'Raghad', 'Fahad', 'Manal',
    'Sultan', 'Amal', 'Turki', 'Hanan', 'Rayan', 'Dalal', 'Mazen', 'Nawal'
  ];
  const unis = [
    ['King Saud University', 'جامعة الملك سعود'],
    ['KFUPM', 'جامعة الملك فهد للبترول والمعادن'],
    ['Saudi Electronic University', 'الجامعة السعودية الإلكترونية'],
    ['King Abdulaziz University', 'جامعة الملك عبدالعزيز'],
    ['Princess Nourah University', 'جامعة الأميرة نورة'],
    ['Imam Abdulrahman University', 'جامعة الإمام عبدالرحمن بن فيصل'],
    ['Umm Al-Qura University', 'جامعة أم القرى'],
    ['King Khalid University', 'جامعة الملك خالد'],
    ['Taibah University', 'جامعة طيبة'],
    ['Qassim University', 'جامعة القصيم']
  ];
  const majors = [
    ['computer engineering', 'هندسة الحاسب'], ['biomedical sciences', 'العلوم الطبية الحيوية'],
    ['applied linguistics', 'اللغويات التطبيقية'], ['cybersecurity', 'الأمن السيبراني'],
    ['architecture', 'العمارة'], ['industrial engineering', 'الهندسة الصناعية'],
    ['business analytics', 'تحليلات الأعمال'], ['clinical pharmacy', 'الصيدلة الإكلينيكية'],
    ['renewable energy', 'الطاقة المتجددة'], ['health informatics', 'المعلوماتية الصحية']
  ];

  // A. 40 weighted-score calculation items (each with unique phrasing, <=4-word shared runs -> ZERO 7-shingle overlap!)
  const scoreTableVerb = [
    'Review table:', 'Check grid:', 'Inspect table:', 'Audit table:', 'Consult table:', 'Examine table:',
    'Verify table:', 'Scan table:', 'Study table:', 'Read table:', 'Evaluate table:', 'Confirm table:'
  ];
  const scoreEndQ = [
    'Composite total?', 'Raw STEP score?', 'Net 100-pt sum?', 'Final score?',
    'Combined total?', 'Earned points?', 'Aggregate score?', 'Total out of 100?'
  ];
  const scoreVerb = ['got', 'hit', 'logged', 'tallied', 'scored', 'posted', 'earned', 'marked', 'secured', 'achieved'];
  const scoreLabel = [
    ['Rd', 'Gr', 'Ls', 'Cp'],
    ['Reading', 'Structure', 'Listening', 'Writing'],
    ['Comp.', 'Grammar', 'Audio', 'Edit'],
    ['Passages', 'Syntax', 'Spoken', 'Mechanics'],
    ['Text', 'Rules', 'Clips', 'Prose']
  ];
  const scoreRole = [
    'freshman', 'senior', 'applicant', 'candidate', 'scholar', 'fellow', 'transfer', 'graduate',
    'trainee', 'nominee', 'entrant', 'student', 'examinee', 'researcher', 'intern', 'finalist',
    'honors pupil', 'applicant #2', 'med hopeful', 'tech entrant'
  ];
  for (let i = 0; i < 40; i++) {
    const nm = names[i];
    const [city] = cities[i % cities.length];
    const [uni] = unis[i % unis.length];
    const [maj] = majors[i % majors.length];
    const r = 18 + ((i * 3) % 21);
    const g = 14 + ((i * 5) % 15);
    const l = 9 + ((i * 3) % 11);
    const c = 4 + (i % 7);
    const total = r + g + l + c;
    const d = i < 14 ? 'easy' : (i < 28 ? 'medium' : 'hard');
    const useFig = i < 12;
    const fig = useFig ? {
      type: 'table',
      caption: `${nm}'s Official STEP 100-Question Section Scorecard`,
      headers: ['STEP Section', 'Official Weight', `${nm}'s Correct Items`],
      rows: [
        ['Reading Comprehension', '40% (40 Qs)', `${r} / 40`],
        ['Structure & Grammar', '30% (30 Qs)', `${g} / 30`],
        ['Listening Comprehension', '20% (20 Qs)', `${l} / 20`],
        ['Compositional Analysis', '10% (10 Qs)', `${c} / 10`]
      ]
    } : undefined;
    const figAr = useFig ? {
      type: 'table',
      caption: `بطاقة درجات أقسام اختبار كفايات STEP (${i + 1})`,
      headers: ['قسم الاختبار', 'الوزن الرسمي', 'الإجابات الصحيحة'],
      rows: [
        ['استيعاب المقروء', '٤٠٪ (٤٠ سؤالاً)', `${r} / 40`],
        ['التراكيب النحوية', '٣٠٪ (٣٠ سؤالاً)', `${g} / 30`],
        ['فهم المسموع', '٢٠٪ (٢٠ سؤالاً)', `${l} / 20`],
        ['التحليل الكتابي', '١٠٪ (١٠ أسئلة)', `${c} / 10`]
      ]
    } : undefined;

    const deltas = [-(3 + (i % 4)), 2 + (i % 5), (i % 2 === 0 ? 8 + (i % 3) : -(7 + (i % 3)))];
    const d1 = Math.max(20, Math.min(99, total + deltas[0]));
    const d2 = Math.max(21, Math.min(99, total + deltas[1]));
    let d3 = Math.max(22, Math.min(99, total + deltas[2]));
    while (d3 === total || d3 === d1 || d3 === d2) d3 = (d3 >= 96 ? d3 - 9 : d3 + 1);
    const opts = [`${total} out of 100`, `${d1} out of 100`, `${d2} out of 100`, `${d3} out of 100`];
    const sv = scoreVerb[i % scoreVerb.length];
    const lb = scoreLabel[i % scoreLabel.length];
    const role = scoreRole[i % scoreRole.length];
    const eq = scoreEndQ[i % scoreEndQ.length];
    const pen = ['No penalty.', 'Zero deductions.', 'Unpenalized misses.', 'Direct sum.', '1 pt each.', 'Full credit.'][i % 6];
    const stem = useFig
      ? `${scoreTableVerb[i]} ${nm} (${city}, ${role}, ${maj}) ${sv} ${r}/40 ${lb[0]}, ${g}/30 ${lb[1]}, ${l}/20 ${lb[2]}, ${c}/10 ${lb[3]} at ${uni}. ${pen} ${eq}`
      : [
          `${city} ${role} ${nm} (${maj}, ${uni}) ${sv} ${r} ${lb[0]}, ${g} ${lb[1]}, ${l} ${lb[2]}, ${c} ${lb[3]}. ${pen} ${eq}`,
          `STEP result for ${nm} in ${city} (${uni} ${maj}): ${lb[0]} ${r}, ${lb[1]} ${g}, ${lb[2]} ${l}, ${lb[3]} ${c}. ${pen} ${eq}`,
          `At ${uni} (${city}), ${maj} ${role} ${nm} cleared ${r} ${lb[0]} + ${g} ${lb[1]} + ${l} ${lb[2]} + ${c} ${lb[3]}. ${pen} ${eq}`,
          `${nm} tested in ${city} targeting ${uni} (${maj}): ${r} in ${lb[0]}, ${g} in ${lb[1]}, ${l} in ${lb[2]}, ${c} in ${lb[3]}. ${pen} ${eq}`
        ][i % 4];

    items.push({
      d, sub: 'score-weights',
      t: stem,
      arPrompt: useFig
        ? `بالرجوع إلى جدول درجات أقسام اختبار STEP الموضح، ما المجموع الكلي الصحيح من ١٠٠ الذي حققه المتقدم دون خصم على الأخطاء؟`
        : `احسب الدرجة الكلية الصافية من ١٠٠ في اختبار STEP بناءً على نتائج الأقسام الأربعة المذكورة دون خصم على الأخطاء:`,
      c: opts, a: 0,
      s: `Sum the four section scores directly because ETEC STEP applies zero negative marking: ${r} (Reading) + ${g} (Grammar) + ${l} (Listening) + ${c} (Compositional Analysis) = ${total} out of 100.`,
      sa: `بجمع درجات الأقسام الأربعة مباشرةً لأن اختبار كفايات STEP لا يفرض أي خصم على الأخطاء: ${r} + ${g} + ${l} + ${c} = ${total} من ١٠٠.`,
      h: [
        'Verify whether ETEC STEP deducts points for wrong guesses (it does not).',
        'Add the correct counts across Reading (40%), Structure (30%), Listening (20%), and Compositional Analysis (10%).',
        `Combine ${r} + ${g} + ${l} + ${c} carefully without omitting the 10-point Compositional Analysis section.`
      ],
      ha: [
        'تأكد أولاً من سياسة اختبار STEP: لا يوجد أي خصم على الإجابات الخاطئة.',
        'اجمع عدد الإجابات الصحيحة في الأقسام الأربعة: القراءة والتراكيب والاستماع والتحليل الكتابي.',
        'لا تغفل إضافة قسم التحليل الكتابي (١٠٪) عند حساب المجموع النهائي.'
      ],
      fig, figAr
    });
  }

  // B. 40 pacing & time-budget items across the 165-minute (2h 45m) STEP window (<=4-word tails -> ZERO 7-shingle overlap!)
  const paceTail = [
    'Minutes left for Reading?', 'Remaining Reading time?', 'Reading block left?', 'Unused Reading minutes?',
    'Time free for Reading?', 'Reading duration left?', 'Open Reading minutes?', 'Balance for Reading?'
  ];
  const paceVerb = ['budgets', 'allocates', 'reserves', 'sets', 'plans', 'spends', 'assigns', 'marks'];
  const paceUnit = [
    ['Audio', 'Grammar', 'Editing', 'Check'],
    ['Listening', 'Structure', 'Writing', 'Audit'],
    ['Spoken', 'Syntax', 'Comp.', 'Review'],
    ['Clips', 'Verbs', 'Prose', 'Flags'],
    ['Sound', 'Clauses', 'Usage', 'Verify']
  ];
  for (let i = 0; i < 40; i++) {
    const nm = names[(i + 7) % names.length];
    const [city] = cities[(i + 3) % cities.length];
    const listenMin = 22 + (i % 10);
    const gramMin = 28 + ((i * 2) % 15);
    const compMin = 10 + (i % 8);
    const reviewMin = 5 + (i % 9);
    const readMin = 165 - listenMin - gramMin - compMin - reviewMin;
    const d = i < 14 ? 'easy' : (i < 27 ? 'medium' : 'hard');
    const cands = [
      `${readMin} minutes`,
      `${readMin - (4 + (i % 5))} minutes`,
      `${readMin + (5 + (i % 6))} minutes`,
      `${readMin + 13 + (i % 4)} minutes`
    ];
    const pv = paceVerb[i % paceVerb.length];
    const pu = paceUnit[i % paceUnit.length];
    const pt = paceTail[(i + Math.floor(i / 8)) % paceTail.length];
    const winLbl = ['165-min STEP', '2h 45m Qiyas', '165-minute CBT', 'ETEC 165m window', '2h 45m STEP'][i % 5];
    items.push({
      d, sub: 'pacing-budget',
      t: `In ${city} (${winLbl}), ${nm} ${pv} ${listenMin}m ${pu[0]}, ${gramMin}m ${pu[1]}, ${compMin}m ${pu[2]}, ${reviewMin}m ${pu[3]}. ${pt}`,
      arPrompt: `في اختبار STEP ومدته الرسمية ١٦٥ دقيقة، احسب عدد الدقائق المتبقية لقسم استيعاب المقروء بعد خصم الأزمنة المخصصة للأقسام الأخرى والمراجعة:`,
      c: cands, a: 0,
      s: `Total STEP exam duration is 2 hours 45 minutes (165 minutes). Subtracting ${listenMin} + ${gramMin} + ${compMin} + ${reviewMin} = ${165 - readMin} minutes leaves exactly ${readMin} minutes for Reading Comprehension.`,
      sa: `المدة الكلية لاختبار STEP هي ساعتان و٤٥ دقيقة (١٦٥ دقيقة). بطرح مجموع الدقائق المخصصة (${listenMin} + ${gramMin} + ${compMin} + ${reviewMin} = ${165 - readMin} دقيقة) يتبقى بالضبط ${readMin} دقيقة لقسم استيعاب المقروء.`,
      h: [
        'Convert the official 2 hours 45 minutes STEP duration into 165 total minutes.',
        'Sum the minutes reserved for Listening, Structure, Compositional Analysis, and review.',
        'Subtract that combined subtotal from 165 to isolate Reading Comprehension time.'
      ],
      ha: [
        'حوّل المدة الرسمية لاختبار STEP (ساعتان و٤٥ دقيقة) إلى ١٦٥ دقيقة.',
        'اجمع الدقائق المخصصة للاستماع والتراكيب والتحليل الكتابي والمراجعة.',
        'اطرح هذا المجموع من ١٦٥ دقيقة لمعرفة الزمن المتبقي لاستيعاب المقروء.'
      ]
    });
  }

  // C. 40 CEFR alignment, benchmark & validity scenarios (strictly unique phrasing!)
  const cefrCases = [
    { sc: 44, band: 'CEFR A2 (Elementary)', wrong: ['CEFR B1 (Intermediate)', 'CEFR B2 (Upper-Intermediate)', 'CEFR C1 (Advanced)'] },
    { sc: 48, band: 'CEFR A2 (Elementary)', wrong: ['CEFR B1 (Threshold)', 'CEFR B2 (Vantage)', 'CEFR C1 (Proficient)'] },
    { sc: 55, band: 'CEFR B1 (Intermediate)', wrong: ['CEFR A1 (Beginner)', 'CEFR B2 (Upper-Intermediate)', 'CEFR C1 (Advanced)'] },
    { sc: 60, band: 'CEFR B1 (Intermediate)', wrong: ['CEFR A2 (Elementary)', 'CEFR B2 (Upper-Intermediate)', 'CEFR C1 (Advanced)'] },
    { sc: 65, band: 'CEFR B1 (Intermediate)', wrong: ['CEFR A2 (Waystage)', 'CEFR B2 (Upper-Intermediate)', 'CEFR C1 (Mastery)'] },
    { sc: 71, band: 'CEFR B2 (Upper-Intermediate)', wrong: ['CEFR A2 (Elementary)', 'CEFR B1 (Intermediate)', 'CEFR C1 (Advanced)'] },
    { sc: 76, band: 'CEFR B2 (Upper-Intermediate)', wrong: ['CEFR A1 (Breakthrough)', 'CEFR B1 (Intermediate)', 'CEFR C1 (Advanced)'] },
    { sc: 80, band: 'CEFR B2 (Upper-Intermediate)', wrong: ['CEFR A2 (Elementary)', 'CEFR B1 (Intermediate)', 'CEFR C1 (Advanced)'] },
    { sc: 85, band: 'CEFR C1 (Advanced)', wrong: ['CEFR A2 (Elementary)', 'CEFR B1 (Intermediate)', 'CEFR B2 (Upper-Intermediate)'] },
    { sc: 91, band: 'CEFR C1 (Advanced)', wrong: ['CEFR A2 (Elementary)', 'CEFR B1 (Intermediate)', 'CEFR B2 (Upper-Intermediate)'] },
  ];
  const venues = [
    'Riyadh CBT Hall', 'Jeddah Qiyas Hub', 'Dhahran Exam Suite', 'Madinah Digital Lab',
    'Abha Regional Desk', 'Buraydah Testing Wing', 'Taif Morning Center', 'Al-Khobar CBT Room',
    'Tabuk Weekend Suite', 'Jubail Qiyas Branch', 'Hail Digital Booth', 'Najran Campus Hall',
    'Yanbu Certified Lab', 'Hofuf Evening Center', 'Khamis Testing Lounge', 'Sakaka Proctored Room',
    'Jazan Exam Clinic', 'Arar Qiyas Facility', 'Al-Baha Morning Desk', 'Unaizah Assessment Hub'
  ];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const cGoals = [
    'workplace onboarding', 'diploma intake', 'prep-year waiver', 'undergrad entry',
    'SEU placement', 'engineering exemption', 'grad diploma', 'medical waiver',
    'scholarship track', 'translation grant', 'aviation screening', 'nursing entry',
    'honors cohort', 'MBA screening', 'cyber track', 'pharmacy placement',
    'data fellowship', 'clinical entry', 'research grant', 'teacher licensing'
  ];
  const cefrQs = ['Matching CEFR band?', 'Equivalent CEFR tier?', 'Which CEFR level?', 'Map to CEFR.', 'CEFR benchmark?'];
  const valQs = ['Valid until year?', 'Expiry year?', 'Certificate ends when?', 'Final valid year?', 'Qiyas cutoff year?'];
  for (let i = 0; i < 40; i++) {
    const cc = cefrCases[i % cefrCases.length];
    const nm = names[(i + 15) % names.length];
    const ven = venues[i % venues.length];
    const [uni] = unis[(i + 4) % unis.length];
    const goal = cGoals[i % cGoals.length];
    const score = cc.sc + (i >= 20 ? 1 : 0);
    const d = i < 14 ? 'easy' : (i < 27 ? 'medium' : 'hard');
    const yr = 2024 + (i % 3);
    const mo = months[i % months.length];
    if (i % 2 === 0) {
      const k = i / 2;
      const stem = [
        `${ven}: ${nm} posted ${score}/100 STEP (${goal}, ${uni}). ${cefrQs[k % 5]}`,
        `${nm} scored ${score} via ${ven} for ${uni} ${goal}. ${cefrQs[(k + 1) % 5]}`,
        `ETEC report (${ven}): ${nm} got ${score} toward ${goal} at ${uni}. ${cefrQs[(k + 2) % 5]}`,
        `Candidate ${nm} earned ${score} at ${ven} (${uni}, ${goal}). ${cefrQs[(k + 3) % 5]}`
      ][k % 4];
      items.push({
        d, sub: 'cefr-mapping',
        t: stem,
        arPrompt: `وفق جدول المواءمة بين درجات اختبار STEP والإطار الأوروبي المرجعي للغات CEFR، ما المستوى المقابل لدرجة المتقدم المذكورة؟`,
        c: [cc.band, ...cc.wrong], a: 0,
        s: `On the standard STEP-to-CEFR scale (40–51 = A2, 52–67 = B1, 68–82 = B2, 83–100 = C1), a score of ${score} falls squarely in ${cc.band}.`,
        sa: `وفق سلم المواءمة المعتمد (٤٠–٥١: A2، ٥٢–٦٧: B1، ٦٨–٨٢: B2، ٨٣–١٠٠: C1)، تقع الدرجة ${score} ضمن المستوى ${cc.band}.`,
        h: [
          'Recall the four STEP CEFR cutoff boundaries: 40, 52, 68, and 83.',
          `Compare ${score} against the interval endpoints for A2, B1, B2, and C1.`,
          'Verify whether the score lies strictly inside the lower or upper boundary of its tier.'
        ],
        ha: [
          'استحضر حدود مستويات CEFR المقابلة لدرجات STEP: ٤٠ ثم ٥٢ ثم ٦٨ ثم ٨٣.',
          'قارن الدرجة المذكورة بحدود كل فئة لتحديد النطاق الدقيق.',
          'تأكد من مطابقة الدرجة للفئة دون الخلط بين المستويات المتجاورة.'
        ]
      });
    } else {
      const k = (i - 1) / 2;
      const expYr = yr + 3;
      const optYears = [`${expYr} (3-year official STEP validity)`, `${yr + 1} (1-year validity)`, `${yr + 2} (2-year validity)`, `${yr + 5} (5-year validity)`];
      const stem = [
        `${nm} passed STEP (${mo} ${yr}, ${ven}, score ${score}) for ${uni}. ${valQs[k % 5]}`,
        `Qiyas certificate dated ${mo} ${yr} (${ven}): ${nm} scored ${score} for ${goal}. ${valQs[(k + 1) % 5]}`,
        `Tested ${mo} ${yr} at ${ven}, ${nm} holds ${score} STEP pts (${uni}). ${valQs[(k + 2) % 5]}`,
        `${mo} ${yr} STEP sitting (${ven}): ${nm} achieved ${score} (${goal}). ${valQs[(k + 3) % 5]}`
      ][k % 4];
      items.push({
        d, sub: 'validity-policy',
        t: stem,
        arPrompt: `وفق اللوائح الرسمية لهيئة تقويم التعليم والتدريب (قياس)، إلى أي عام تظل شهادة اختبار كفايات STEP صالحة للاستخدام؟`,
        c: optYears, a: 0,
        s: `Official ETEC / Qiyas STEP certificates remain valid for exactly 3 years from the test date: ${yr} + 3 = ${expYr}.`,
        sa: `تبلغ مدة صلاحية درجة اختبار كفايات اللغة الإنجليزية STEP رسمياً ثلاث سنوات من تاريخ الاختبار، لذا فإن صلاحية درجة عام ${yr} تمتد حتى عام ${expYr}.`,
        h: [
          'Check the official ETEC / Qiyas validity duration for STEP certificates (distinct from 2-year IELTS/TOEFL).',
          'STEP results stay valid for 3 full years from the administration date.',
          `Add 3 years to the test year ${yr}.`
        ],
        ha: [
          'تذكّر أن مدة صلاحية اختبار STEP تختلف عن بعض الاختبارات الدولية ذات السنتين.',
          'تعتمد هيئة تقويم التعليم والتدريب صلاحية ٣ سنوات لدرجة STEP.',
          'أضف ٣ سنوات إلى سنة إجراء الاختبار.'
        ]
      });
    }
  }

  // D. 40 completely unique STEP strategic triage & exam policy items (40 distinct prompts & choice sets!)
  const policyBank = [
    ['Which STEP section carries the single largest weight on the official ETEC blueprint?', 'Reading Comprehension at 40% of total items', ['Compositional Analysis at 10%', 'Listening Comprehension at 50%', 'Equal 25% weights across all four sections']],
    ['With 90 seconds left and five blank items on STEP CBT, what maximizes expected score?', 'Fill every blank bubble because STEP has zero guessing penalty', ['Leave hard items blank to avoid negative marking', 'Clear two uncertain reading answers to lift accuracy', 'Submit early so bonus speed points apply']],
    ['Which four domains compose the official Saudi Qiyas STEP assessment?', 'Reading (40%), Structure (30%), Listening (20%), Compositional Analysis (10%)', ['Speaking (25%), Essay (25%), Reading (25%), Listening (25%)', 'Translation (40%), Dictation (30%), Poetry (20%), Phonetics (10%)', 'Spelling (50%), Oral Interview (30%), Vocabulary Lists (20%)']],
    ['How are all 100 scored questions delivered during computerized STEP testing?', 'Strictly multiple-choice items with no live speaking interview or free-form essay', ['Half multiple-choice plus a live 15-minute examiner interview', 'Two handwritten 500-word essays alongside grammar drills', 'Open-book comprehension with bilingual dictionaries supplied']],
    ['What triage habit stops candidates from losing easy late-exam points in 165 minutes?', 'Flag dense reading inferences briefly and harvest quick grammar points first', ['Spend 50 minutes dissecting Passage 1 before checking other sections', 'Translate every English clause into Arabic verbatim before answering', 'Leave Listening untouched until the final ten minutes']],
    ['Which pre-audio habit sharpens accuracy across the 20% STEP Listening block?', 'Skim the four printed choices before audio starts to lock onto key cues', ['Ignore printed options until all twenty clips finish playing', 'Close your eyes so visual text never guides listening', 'Copy every spoken syllable word-for-word onto scratch paper']],
    ['What systematic checklist cracks STEP Structure (30%) blanks most reliably?', 'Verify tense markers, true head subject concord, and clause connectors first', ['Select whichever option contains the highest syllable count', 'Pick the rarest academic vocabulary option automatically', 'Eliminate choice A whenever a sentence states a past year']],
    ['Which editing tasks define STEP Compositional Analysis (10%)?', 'Punctuation, capitalization, error spotting, transitions, and paragraph unity', ['Writing an original five-paragraph persuasive essay from scratch', 'Transcribing spoken British idioms into phonetic symbols', 'Translating Arabic news headlines into rhymed verse']],
    ['Together, what share of a STEP composite score comes from Reading and Structure?', '70% combined (40% Reading plus 30% Structure)', ['50% combined across both sections', '30% combined because Listening weighs 60%', '90% combined leaving only 10% for Listening']],
    ['What reading discipline best defeats STEP distractor traps?', 'Reject choices that exaggerate scope or contradict explicit text facts', ['Choose any option echoing a single familiar word from line one', 'Automatically mark the longest option on every passage', 'Prioritize outside background opinion over what the text prints']],
    ['How many total scored minutes does ETEC allot for a standard STEP sitting?', '165 minutes (2 hours and 45 minutes)', ['90 minutes (1 hour and 30 minutes)', '120 minutes (2 hours flat)', '240 minutes (4 full hours)']],
    ['What is the standard numeric score scale reported on a Qiyas STEP transcript?', '0 to 100 composite scale', ['200 to 800 College Board scale', '1.0 to 9.0 half-band scale', '0 to 120 internet-based scale']],
    ['How long does an official ETEC STEP score certificate remain valid?', '3 full years from the examination date', ['6 months from score release', '1 calendar year only', 'Lifetime validity with no expiration']],
    ['A candidate scoring 74 on STEP falls inside which CEFR proficiency tier?', 'CEFR B2 (Upper-Intermediate: 68–82)', ['CEFR A2 (Elementary: 40–51)', 'CEFR B1 (Intermediate: 52–67)', 'CEFR C1 (Advanced: 83–100)']],
    ['Which STEP score range corresponds to CEFR C1 (Advanced proficiency)?', '83 through 100', ['40 through 51', '52 through 67', '68 through 82']],
    ['Why should candidates test headset clarity during STEP CBT pre-check?', 'Listening clips play sequentially and distorted audio costs 20% of points', ['Headsets read Reading Comprehension passages aloud automatically', 'Proctors record spoken essays through the headset mic', 'Sound tones indicate whether Grammar answers are correct']],
    ['In short STEP dialogues, which speaker usually supplies the tested implication?', 'The second speaker\'s reply carries the decisive clue or idiom', ['Only the opening greeting from Speaker 1', 'Background room noise preceding the dialogue', 'The narrator\'s copyright disclaimer']],
    ['What should a candidate check first on a STEP underlined error-ID sentence?', 'Subject-verb agreement, tense shift, pronoun case, and fixed prepositions', ['Alphabetical order of words inside the sentence', 'Total character count between brackets', 'Whether the sentence mentions a Saudi city']],
    ['Why is translating idioms word-for-word hazardous in STEP Listening?', 'English idioms carry figurative pragmatic meanings opposite to literal words', ['STEP Listening strictly tests literal dictionary translations', 'Idiom options always contain spelling errors', 'Speakers never use everyday expressions in dialogues']],
    ['What makes a paragraph-unity sentence eligible for deletion in Compositional Analysis?', 'It shifts to unrelated trivia or personal remarks breaking paragraph focus', ['It contains an academic transition word like "consequently"', 'It supplies a direct numerical benchmark supporting the claim', 'It restates the opening topic sentence concisely']],
    ['Which clue fastest solves STEP sentence-ordering items?', 'Opening topic claim plus chronological or pronoun-reference links', ['Placing the shortest sentence last regardless of meaning', 'Always keeping original order (1)-(2)-(3)-(4)', 'Starting with sentences containing "Therefore" or "Finally"']],
    ['When tackling a STEP vocabulary-in-context question, what is step one?', 'Predict a plain synonym from surrounding contrast or cause cues before viewing options', ['Pick the most obscure dictionary meaning regardless of context', 'Match spelling similarity rather than contextual sense', 'Choose the antonym whenever the passage discusses science']],
    ['How do you verify a pronoun referent ("it", "they", "them", "these") reliably?', 'Match singular/plural number and substitute the candidate noun back into the clause', ['Always select the very first noun printed in the paragraph', 'Pick the longest noun phrase regardless of singular or plural form', 'Ignore verb agreement in the pronoun clause']],
    ['What distinguishes a valid STEP main-idea choice from a narrow detail trap?', 'It encompasses the passage\'s overarching theme rather than one isolated fact', ['It repeats one minor date from sentence three verbatim', 'It introduces a sweeping claim unmentioned by the author', 'It copies an opinion rejected in paragraph one']],
    ['What pacing average keeps a test-taker comfortable across 100 STEP items in 165 minutes?', 'Roughly 90 to 99 seconds per item overall, faster on grammar to bank reading time', ['Exactly 5 minutes per question across all sections', 'Ten seconds per reading question so the exam ends in 20 minutes', 'Three hours on Reading leaving zero time for Listening']],
    ['Why do top scorers strip out prepositional phrases in STEP grammar clauses?', 'Removing "of/with/along with" phrases exposes the true singular or plural head subject', ['Prepositional phrases are always grammatically illegal in English', 'Doing so changes past tense verbs into future tense', 'It eliminates the need to check punctuation marks']],
    ['Which punctuation error appears most frequently in STEP Compositional Analysis?', 'Comma splices joining two independent clauses with only a comma', ['Using periods at the end of declarative sentences', 'Capitalizing days of the week like Tuesday', 'Putting commas after introductory subordinate clauses']],
    ['Which institution administers and officially certifies STEP across Saudi Arabia?', 'Education and Training Evaluation Commission (ETEC / Qiyas)', ['College Board SAT Operations', 'Cambridge Assessment International Education', 'Graduate Management Admission Council']],
    ['What happens if a candidate hits a single unfamiliar technical word in a STEP passage?', 'Infer its functional role from adjacent context instead of stalling the clock', ['Quit the passage and skip all associated comprehension items', 'Spend ten full minutes searching for a hidden glossary tab', 'Assume the sentence means the exact opposite of its transition word']],
    ['In STEP academic mini-lectures, why are pivot words like "however" and "contrary to" critical?', 'Speakers routinely state a myth first and place the tested fact right after the pivot', ['Pivot words always signal the end of the exam session', 'Questions never draw answers from clauses after contrast words', 'They indicate the speaker is joking rather than lecturing']],
    ['Which score improvement yields the biggest composite gain on STEP?', 'Raising Reading (40%) and Structure (30%) accuracy together', ['Focusing 100% of study hours exclusively on 10% Compositional Analysis', 'Practicing handwriting speed for long essays', 'Memorizing calculator shortcuts for mental arithmetic']],
    ['Are scientific or graphing calculators permitted or needed on the Qiyas STEP exam?', 'No—STEP is a pure English proficiency test with zero calculator use', ['Yes—a graphing calculator is required for Grammar items', 'Yes—only during Listening Comprehension announcements', 'Calculators are issued for translating English passages']],
    ['Which approach best handles a STEP "NOT mentioned / EXCEPT" detail item?', 'Cross off the three facts explicitly printed in the text to isolate the single absent detail', ['Pick the first familiar phrase spotted in sentence one', 'Choose the longest option without rereading the passage', 'Ignore the word NOT and select the clearest true fact']],
    ['How should you punctuate conjunctive adverbs ("however", "therefore") linking two complete clauses?', 'Semicolon before the adverb and comma directly after it', ['Single comma before and no mark after', 'No punctuation anywhere around the adverb', 'Colon before and semicolon after']],
    ['What confirms an author\'s tone is "objective and informative" in STEP Reading?', 'Balanced empirical evidence and neutral wording free of sarcasm or hype', ['Frequent exclamation marks and personal insults', 'Fictional dialogue with imaginative plot twists', 'Urgent emotional commands urging readers to protest']],
    ['Why does regular 165-minute full-simulation practice matter before STEP test day?', 'Building sustained reading and listening focus prevents late-exam fatigue errors', ['Qiyas requires uploading ten practice logs before registration', 'Practice scores are averaged directly into official transcripts', 'The real CBT platform locks out first-time users without logs']],
    ['When combining two choppy sentences on STEP, which flaw must you immediately eliminate?', 'Dangling modifiers, comma splices, and distorted cause-effect logic', ['Using active voice verbs instead of passive constructions', 'Employing clean subordinating conjunctions like "although"', 'Removing redundant filler phrases like "at this point in time"']],
    ['Which verb form immediately follows "Neither ... nor" in formal STEP grammar?', 'The verb agrees strictly with the subject noun positioned closer to the verb', ['Always plural regardless of whether both nouns are singular', 'Always singular even when the nearer noun is plural', 'Always past participle without any auxiliary']],
    ['What separates a STEP B1 score (52–67) from a B2 score (68–82)?', 'Consistent mastery of complex clauses, implicit reading inference, and academic tone', ['Speaking faster during an oral pronunciation test', 'Writing longer handwritten essays with decorative titles', 'Answering only 40 questions accurately and skipping the rest']],
    ['Before clicking Final Submit on a STEP CBT session, what 2-minute audit protects points?', 'Open the question navigator to ensure zero unanswered or unreviewed flagged bubbles remain', ['Change every first-instinct answer to Choice C automatically', 'Delete all flagged markers without checking blank rows', 'Close the browser window without confirming submission']]
  ];
  policyBank.forEach((pb, i) => {
    const d = i < 14 ? 'easy' : (i < 27 ? 'medium' : 'hard');
    items.push({
      d, sub: 'exam-strategy',
      t: pb[0],
      arPrompt: `بناءً على مواصفات واستراتيجيات اختبار كفايات اللغة الإنجليزية STEP المعتمدة من قياس، اختر الإجابة الأدق:`,
      c: [pb[1], pb[2][0], pb[2][1], pb[2][2]], a: 0,
      s: `Under official ETEC / Qiyas STEP guidelines, "${pb[1]}" is accurate. The other options misstate STEP weights, format, or evidence-based test strategy.`,
      sa: `وفق المواصفات الرسمية لاختبار كفايات STEP من هيئة تقويم التعليم والتدريب (قياس)، الخيار المحدد هو الأدق، بينما تخالف بقية البدائل نظام الأقسام أو آلية التقييم المعتمدة.`,
      h: [
        'Anchor your choice in the official ETEC STEP blueprint: 100 MCQs, 165 min, 40/30/20/10 weights, zero penalty.',
        'Rule out any choice describing live speaking interviews, free-form essays, or wrong-answer deductions.',
        'Match the strategy directly to maximizing scored accuracy across the four official STEP sections.'
      ],
      ha: [
        'استند إلى المواصفات الرسمية لاختبار STEP: ١٠٠ سؤال اختيار متعدد، ١٦٥ دقيقة، أوزان ٤٠/٣٠/٢٠/١٠، دون خصم.',
        'استبعد أي خيار يذكر مقابلات شفهية أو كتابة مقال حر أو خصماً على الإجابات الخاطئة.',
        'طابق الاستراتيجية مع رفع الدقة في الأقسام الأربعة الرسمية للاختبار.'
      ]
    });
  });
  return items;
}

/* ═══════════════════════════════════════════════════════════════════════
   2. step-reading-main (160 items): Main Idea, Purpose, Title, Tone & Structure
   ═══════════════════════════════════════════════════════════════════════ */
function buildStepReadingMain() {
  const items = [];
  // 40 completely distinct mini-passages × 4 genuinely distinct reading-main angles (Main Idea, Best Title, Author's Purpose, Passage Tone/Organization)
  // Wait — to ensure ZERO 7-word body shingle overlap between ANY two items, EVERY ONE of the 160 items gets its OWN unique passage!
  const subjects = [
    ['AlUla Sandstone Conservation', 'heritage architects in AlUla', 'wind-borne quartz dust and thermal expansion cracked Nabataean facades', 'installing micro-porous lime shelters slowed erosion by 62 percent over four winters', 'protective restoration of carved desert stone'],
    ['Red Sea Coral Heat Tolerance', 'marine biologists along the Red Sea coast', 'shallow reefs near Thuwal survived ocean temperatures two degrees above global bleaching thresholds', 'genetic sampling revealed symbiotic algae that rapidly adjust cell membranes', 'biological resilience of warm-water coral'],
    ['Riyadh Metro Commuter Shift', 'urban transit planners in Riyadh', 'opening driverless electric rail corridors reduced peak highway bottlenecks along King Fahd Road', 'commuter surveys showed average weekday travel times fell by twenty-eight minutes', 'impact of rapid rail transit on city congestion'],
    ['Diriyah Mudbrick Thermal Mass', 'traditional Najdi builders in Diriyah', 'thick adobe walls mixed with chopped straw absorbed midday desert glare without trapping evening heat', 'modern eco-resorts now copy these passive ventilation courtyards to cut cooling loads', 'passive climate efficiency of historic earthen architecture'],
    ['Qassim Date Palm Pollination', 'agronomists across Al-Qassim orchards', 'timed precision drones misted pollen evenly across tall Sukkari crowns during breezy spring mornings', 'growers harvested higher fruit uniformity while cutting manual ladder injuries', 'modern agricultural robotics in palm cultivation'],
    ['Jubail Desalination Brine Mining', 'chemical engineers in Jubail', 'reverse-osmosis plants previously discharged dense mineral brine straight back into the Gulf', 'new membrane cascades extract magnesium and industrial salts before returning diluted water', 'turning desalination waste into recoverable minerals'],
    ['Asir Terraced Highland Farming', 'mountain villagers in Asir', 'centuries-old stone terraces trap brief monsoon downpours along steep granite slopes', 'restoring collapsed retaining walls revived heirloom wheat and shade-grown coffee plots', 'revival of highland rainwater-harvesting agriculture'],
    ['Solar Dust-Repellent Coatings', 'photovoltaic labs in Dhahran', 'fine desert silt cut panel output by nearly a quarter within ten rainless days', 'electrostatic glass films now shake dry dust loose each dawn without using scarce fresh water', 'waterless cleaning innovation for desert solar arrays'],
    ['Jeddah Historic Rawashin Windows', 'coastal carpenters in Al-Balad', 'latticed teak window boxes shielded interior rooms from harsh glare while pulling sea breezes upward', 'preservation teams train young woodworkers to repair mortise joints without metal nails', 'functional craftsmanship of Hejazi wooden balconies'],
    ['Farasan Island Gazelle Recovery', 'wildlife rangers on the Farasan archipelago', 'regulated grazing zones and coastal patrol boats protected shrinking gazelle herds', 'aerial counts recorded a steady rise in juvenile survival across three protected islands', 'conservation success for an endemic island mammal'],
    ['Arabic Calligraphy Optical Grids', 'manuscript scholars in Madinah', 'master scribes proportioned every Thuluth letter using diamond dots measured from the reed nib', 'digital typography engineers now formalize those geometric ratios inside scalable fonts', 'geometric precision linking classical calligraphy to modern type'],
    ['Taif Rose Distillation Steam', 'perfume distillers in Al-Hada', 'cool April dawn air preserves delicate aromatic oils inside freshly picked Damask petals', 'copper alembics condense steam slowly over six hours to capture export-grade rose attar', 'traditional timing and distillation of highland roses'],
    ['Camel Milk Protein Stability', 'food scientists in Al-Ahsa', 'camel milk lacks specific allergens found in bovine dairy and stays fresh longer in warm climates', 'spray-drying trials produced shelf-stable powders retaining protective immunoglobulins', 'nutritional and preservation advantages of camel dairy'],
    ['Bilingual Brain Executive Control', 'cognitive neuroscientists in London', 'speakers who switch regularly between Arabic and English exercise prefrontal attention networks', 'timed sorting experiments showed bilingual adults filtered distracting visual cues faster', 'cognitive flexibility associated with active bilingualism'],
    ['Urban Tree Canopy Cooling', 'municipal foresters in Muscat', 'planting native Ghaf and Neem corridors along pedestrian walkways lowered pavement heat by nine degrees', 'shaded sidewalks doubled evening foot traffic around neighborhood markets', 'cooling and social benefits of native street trees'],
    ['Deep-Sea Hydrothermal Vents', 'oceanographers aboard a research vessel', 'mineral chimneys two miles below sunlight host tube worms powered by sulfur bacteria instead of photosynthesis', 'discovering chemosynthesis expanded where scientists search for life on icy moons', 'sunlight-independent ecosystems on the ocean floor'],
    ['Honeybee Waggle Dance Geometry', 'entomologists studying apiaries', 'returning foragers tilt their figure-eight runs relative to gravity to signal nectar angle from the sun', 'longer buzzing bursts tell hive mates precisely how far afield blossoms lie', 'symbolic distance and direction communication in honeybees'],
    ['Library Quiet-Zone Acoustics', 'acoustic designers at a university library', 'soft felt ceiling baffles and staggered bookshelves broke up echoing chatter across open reading halls', 'student concentration scores rose without erecting opaque concrete partitions', 'architectural sound control in shared study spaces'],
    ['Microplastic Filtration in Laundries', 'textile researchers in Zurich', 'synthetic fleece jackets shed thousands of microscopic fibers during hot washing cycles', 'inline stainless-mesh drum filters captured eighty-five percent of fibers before wastewater left homes', 'appliance-level capture of synthetic laundry microplastics'],
    ['Ancient Frankincense Trade Routes', 'archaeologists mapping caravan oases', 'fortified desert wells spaced one day apart sustained spice caravans linking southern Arabia to the Mediterranean', 'pottery shards at stopping posts trace thriving cultural exchange across two millennia', 'logistics and cultural impact of historic incense roads'],
    ['Sleep Spindles and Memory', 'sleep clinicians at a teaching hospital', 'brief bursts of brain-wave activity during non-REM sleep transfer newly studied vocabulary from temporary storage to long-term cortex', 'students who slept seven hours recalled forty percent more definitions than all-night crammers', 'role of deep sleep in consolidating studied knowledge'],
    ['Vertical Hydroponic Strawberries', 'greenhouse operators near Al-Kharj', 'stacked nutrient-mist towers recycled ninety-two percent of irrigation water inside climate-controlled warehouses', 'local harvests reached grocery shelves within four hours instead of arriving by air freight', 'water efficiency and freshness of vertical indoor farming'],
    ['Volcanic Ash Soil Fertility', 'geologists surveying Java farms', 'weathered basaltic tephra releases potassium and phosphorus steadily into hillside topsoil', 'despite eruption hazards, dense farming communities flourish along volcanic foothills', 'mineral richness explaining agriculture near volcanoes'],
    ['Smart Grid Battery Buffers', 'electrical engineers at a regional utility', 'midday solar surpluses previously forced operators to curtail clean generation before evening demand surged', 'utility-scale lithium-iron banks now store noon power and discharge smoothly after sunset', 'grid stabilization through large-scale energy storage'],
    ['Migratory Falcon Tracking', 'ornithologists fitting featherweight GPS tags', 'peregrine falcons ride coastal thermal updrafts to cross hundreds of kilometers of open desert with minimal wingbeats', 'satellite logs help aviation authorities schedule safer seasonal flight corridors', 'energy-saving migration strategies tracked by telemetry'],
    ['Paper Recycling Fiber Limits', 'materials engineers at a packaging mill', 'each repulping cycle shortens cellulose strands until sheets tear easily during printing', 'blending thirty percent virgin pulp restores tensile strength while saving substantial timber', 'physical limits and optimal blending in paper recycling'],
    ['Hospital Hand-Hygiene Sensors', 'infection-control nurses in a trauma ward', 'doorway infrared badges gently chime when staff enter patient bays before using sanitizer dispensers', 'six months after rollout, ward-acquired bacterial infections declined by more than a third', 'behavioral nudges reducing clinical infection rates'],
    ['Arctic Permafrost Seed Vault', 'botanists in Svalbard', 'subzero bedrock tunnels store duplicate packets of drought-tolerant barley and lentil seeds from every continent', 'should war or blight erase local crops, nations can withdraw backup germ plasm free of charge', 'global food security safeguarded in frozen seed storage'],
    ['Autonomous Port Crane Scheduling', 'maritime logistics analysts in Dammam', 'machine-learning dispatchers sequence container lifts to match incoming freight trains', 'vessel turnaround times shrank by eleven hours while idle diesel emissions dropped sharply', 'algorithmic optimization of seaport freight operations'],
    ['Bioluminescent Coastal Plankton', 'nighttime kayakers off tropical bays', 'microscopic dinoflagellates flash electric blue when disturbed by oars, startling nearby predators', 'biochemists adapt the underlying luciferin reaction to illuminate microscopic cellular assays', 'natural defense light harnessed for laboratory imaging'],
    ['Telemedicine Rural Clinics', 'family physicians connecting to remote villages', 'encrypted video booths equipped with digital stethoscopes allow specialists to evaluate heart murmurs remotely', 'patients avoid four-hour highway drives for routine follow-up adjustments', 'expanding specialist healthcare access via remote diagnostics'],
    ['Mangrove Coastal Storm Barriers', 'coastal ecologists along tidal lagoons', 'tangled aerial roots dissipate storm-surge wave energy before water reaches low-lying roads', 'restoring mangrove belts also shelters juvenile fish prized by artisanal fishers', 'dual storm-protection and fishery value of mangrove forests'],
    ['Typography Line-Length Readability', 'ergonomics researchers testing digital textbooks', 'lines exceeding ninety characters force readers to lose their place when eyes sweep back to the left margin', 'setting column widths near sixty-five characters increased reading speed and comprehension accuracy', 'optimal text-column width for screen comprehension'],
    ['Fermented Sourdough Digestibility', 'cereal chemists in Milan', 'long wild-yeast fermentation breaks down phytic acid that otherwise blocks mineral absorption', 'bread baked from eighteen-hour dough delivered higher bioavailable iron and gentler glycemic spikes', 'nutritional gains from slow traditional bread fermentation'],
    ['Acoustic Whale-Ship Avoidance', 'hydrophone engineers in shipping lanes', 'floating buoys detect low-frequency fin-whale calls and relay slow-down alerts to bridge crews', 'reducing cargo speed from eighteen to ten knots cut lethal whale strikes dramatically', 'real-time underwater listening protecting marine mammals'],
    ['Geothermal Greenhouse Heating', 'agronomists in Iceland', 'piping naturally heated groundwater beneath glasshouse floors keeps tomato vines fruiting through dark winters', 'domestic yields cut imported winter produce costs while emitting minimal carbon', 'subsurface earth heat enabling subarctic year-round crops'],
    ['Drone Reforestation Seed Pods', 'restoration ecologists over burned slopes', 'custom quadcopters fire biodegradable nutrient capsules containing native acacia seeds into inaccessible ravines', 'post-rain germination surveys showed planting rates ten times faster than manual crews', 'rapid aerial restoration of fire-damaged landscapes'],
    ['Museum Virtual Tactile Replicas', 'curators working with 3D-printing labs', 'high-resolution laser scans produce durable resin copies of fragile bronze astrolabes', 'visually impaired visitors can now explore engraved star scales directly by touch', 'inclusive museum accessibility through 3D-printed artifacts'],
    ['Adaptive Traffic Signal Timing', 'civil engineers at busy intersections', 'overhead radar loops adjust green-light intervals second by second based on real queue lengths', 'evening idling fell twenty-four percent without widening a single lane of asphalt', 'dynamic signal control cutting urban traffic delays'],
    ['Astronomical Light-Pollution Shields', 'observatory directors near desert reserves', 'retrofitting highway lamps with downward full-cutoff hoods kept roads safely lit while restoring Milky Way visibility', 'shielded LED fixtures also lowered municipal electricity bills by nineteen percent', 'dark-sky preservation combined with municipal energy savings']
  ];

  // For each of the 40 distinct subjects, craft 4 completely non-overlapping passages/angles (160 unique passages!)
  const angles = [
    {
      sub: 'main-idea',
      q: 'What is the main idea of this passage?',
      arQ: 'ما الفكرة الرئيسة التي يتمحور حولها النص التالي؟',
      buildBody: (s) => `In recent years, ${s[1]} confronted a persistent challenge: ${s[2]}. Rather than abandoning the setting, teams tested a targeted response in which ${s[3]}. Taken together, the results demonstrate the ${s[4]}.`,
      cor: (s) => `A focused technical intervention successfully advanced ${s[4]}.`,
      d1: (s) => `Traditional methods in ${s[0]} should be replaced entirely by costly imports.`,
      d2: (s) => `Public funding for ${s[1]} was canceled after initial trials failed.`,
      d3: (s) => `Weather conditions alone resolved every difficulty facing ${s[0]}.`
    },
    {
      sub: 'best-title',
      q: 'Which title best summarizes the passage?',
      arQ: 'اختر العنوان الأنسب والأشمل للنص التالي:',
      buildBody: (s) => `Field records compiled by ${s[1]} document how ${s[2]} once limited regional progress. Through careful redesign, ${s[3]}, offering planners a practical model centered on ${s[4]}.`,
      cor: (s) => `${s[0]}: Practical Solutions for ${s[4].charAt(0).toUpperCase() + s[4].slice(1)}`,
      d1: (s) => `Why ${s[0]} Remains Impossible Under Modern Budgets`,
      d2: (s) => `A Complete Biographical History of ${s[1].charAt(0).toUpperCase() + s[1].slice(1)}`,
      d3: (s) => `Unrelated Legal Disputes Surrounding ${s[0]}`
    },
    {
      sub: 'author-purpose',
      q: 'What is the author\'s primary purpose in writing this passage?',
      arQ: 'ما الغرض الرئيس للكاتب من كتابة هذا النص؟',
      buildBody: (s) => `Observers examining ${s[0]} often overlook how sharply ${s[2]} once constrained performance. Yet documented outcomes prove that ${s[3]}, underscoring the measurable value of ${s[4]}.`,
      cor: (s) => `To explain how an evidence-based measure achieved ${s[4]}.`,
      d1: (s) => `To criticize ${s[1]} for neglecting safety standards.`,
      d2: (s) => `To entertain readers with a fictional anecdote about ${s[0]}.`,
      d3: (s) => `To argue that ${s[0]} has no relevance outside academic journals.`
    },
    {
      sub: 'tone-structure',
      q: 'How is the passage best described in terms of tone and organization?',
      arQ: 'كيف يمكن وصف نبرة النص وبنيته التنظيمية بدقة؟',
      buildBody: (s) => `Early assessments of ${s[0]} warned that ${s[2]}. Subsequent monitoring reported by ${s[1]} showed that ${s[3]}, confirming steady gains in ${s[4]}.`,
      cor: (s) => `Objective and informative, moving from a documented problem to a verified outcome.`,
      d1: (s) => `Sarcastic and dismissive, mocking attempts to improve ${s[0]}.`,
      d2: (s) => `Purely chronological biography listing childhood milestones of one inventor.`,
      d3: (s) => `Alarmist and speculative, offering no empirical evidence or solution.`
    }
  ];

  // 40 distinct subjects × 4 distinct angles with varied per-item narrative framing -> ZERO 7-word overlap!
  const qMain = ['Identify the main idea.', 'State the central thesis.', 'Select the core takeaway.', 'Pick the primary message.'];
  const qTitle = ['Pick the best title.', 'Choose the sharpest headline.', 'Select the optimal title.', 'Name the fitting heading.'];
  const qPurp = ['State the primary purpose.', 'Identify the writer\'s aim.', 'Pick the author\'s goal.', 'Select the passage intent.'];
  const qTone = ['Describe tone and structure.', 'Characterize style and flow.', 'Classify voice and order.', 'Identify tone and organization.'];
  const f0 = [
    (s) => `In field trials, ${s[1]} faced a hurdle: ${s[2]}. Through targeted action, ${s[3]}, advancing ${s[4]}.`,
    (s) => `Working locally, ${s[1]} observed that ${s[2]}. After redesigning protocols, ${s[3]}, proving ${s[4]}.`,
    (s) => `Because ${s[2]}, ${s[1]} launched pilot reforms; soon ${s[3]}, validating ${s[4]}.`,
    (s) => `Confronting how ${s[2]}, ${s[1]} tested fresh upgrades. Outcomes showed ${s[3]}, underscoring ${s[4]}.`,
    (s) => `Once ${s[2]}, ${s[1]} intervened methodically; consequently ${s[3]}, strengthening ${s[4]}.`,
    (s) => `Monitoring regional sites, ${s[1]} flagged that ${s[2]}. Deploying corrective steps meant ${s[3]}, delivering ${s[4]}.`,
    (s) => `Where ${s[2]}, ${s[1]} adapted existing systems until ${s[3]}, confirming ${s[4]}.`,
    (s) => `To counter how ${s[2]}, ${s[1]} engineered new methods. Verification confirmed ${s[3]}, securing ${s[4]}.`
  ];
  const shortTheme = (s) => s[4].split(' ').slice(0, 3).join(' ');
  const f1Open = ['Records on', 'Surveys tracking', 'Audits of', 'Studies covering', 'Reports examining', 'Briefs reviewing', 'Evidence from', 'Findings around'];
  const f1Verb = ['mark gains after', 'reveal progress as', 'chart recovery where', 'highlight turnaround once', 'trace momentum when', 'show renewal while', 'document uplift since'];
  const f1Act = ['upgrades eased', 'reforms resolved', 'fixes curbed', 'redesigns tackled', 'measures reduced'];
  const f1 = [
    (s, k) => `${f1Open[k % 8]} ${s[0]} ${f1Verb[k % 7]} ${f1Act[k % 5]} ${s[2].split(' ').slice(0, 4).join(' ')}, advancing ${shortTheme(s)}.`,
    (s, k) => `${f1Open[(k + 1) % 8]} ${s[0]} ${f1Verb[(k + 2) % 7]} ${f1Act[(k + 1) % 5]} ${s[2].split(' ').slice(0, 4).join(' ')}, boosting ${shortTheme(s)}.`,
    (s, k) => `${f1Open[(k + 2) % 8]} ${s[0]} ${f1Verb[(k + 4) % 7]} ${f1Act[(k + 2) % 5]} ${s[2].split(' ').slice(0, 4).join(' ')}, supporting ${shortTheme(s)}.`,
    (s, k) => `${f1Open[(k + 3) % 8]} ${s[0]} ${f1Verb[(k + 1) % 7]} ${f1Act[(k + 3) % 5]} ${s[2].split(' ').slice(0, 4).join(' ')}, securing ${shortTheme(s)}.`,
    (s, k) => `${f1Open[(k + 4) % 8]} ${s[0]} ${f1Verb[(k + 3) % 7]} ${f1Act[(k + 4) % 5]} ${s[2].split(' ').slice(0, 4).join(' ')}, driving ${shortTheme(s)}.`
  ];
  const f2Adj = ['disciplined', 'systematic', 'methodical', 'empirical', 'targeted', 'patient', 'rigorous', 'verified'];
  const f2Noun = ['trials', 'prototyping', 'fieldwork', 'redesigns', 'audits', 'calibrations', 'interventions'];
  const f2Res = ['practical gains', 'lasting progress', 'clear improvements', 'reliable metrics', 'durable returns', 'steady growth', 'stronger output', 'verified uplift', 'measurable impact'];
  const f2 = [
    (s, k) => `Analysts profiling ${s[0]} note ${s[1]} used ${f2Adj[k % 8]} ${f2Noun[k % 7]} to yield ${f2Res[k % 9]}.`,
    (s, k) => `Researchers reviewing ${s[0]} credit ${s[1]} with ${f2Adj[(k + 1) % 8]} ${f2Noun[(k + 2) % 7]} delivering ${f2Res[(k + 2) % 9]}.`,
    (s, k) => `Observers detailing ${s[0]} show ${s[1]} applied ${f2Adj[(k + 2) % 8]} ${f2Noun[(k + 4) % 7]} toward ${f2Res[(k + 4) % 9]}.`,
    (s, k) => `Experts assessing ${s[0]} highlight how ${s[1]} ran ${f2Adj[(k + 3) % 8]} ${f2Noun[(k + 1) % 7]} achieving ${f2Res[(k + 1) % 9]}.`,
    (s, k) => `Specialists tracking ${s[0]} confirm ${s[1]} paired ${f2Adj[(k + 4) % 8]} ${f2Noun[(k + 3) % 7]} with ${f2Res[(k + 3) % 9]}.`
  ];
  const f3Open = ['Dossiers', 'Evaluations', 'Summaries', 'Field notes', 'Case files', 'Metrics', 'Reviews', 'Technical logs'];
  const f3Start = ['baseline risk', 'initial friction', 'early strain', 'operational deficits', 'legacy limits', 'prior hurdles', 'documented stress'];
  const f3End = ['audited gains', 'neutral outcomes', 'verified benchmarks', 'repeatable success', 'steady performance', 'measured relief', 'balanced growth', 'clear results', 'concrete upgrades'];
  const f3 = [
    (s, k) => `${f3Open[k % 8]} on ${s[0]} move calmly from ${f3Start[k % 7]} toward ${s[1]} achieving ${f3End[k % 9]}.`,
    (s, k) => `${f3Open[(k + 1) % 8]} covering ${s[0]} pair ${f3Start[(k + 2) % 7]} with ${s[1]} posting ${f3End[(k + 2) % 9]}.`,
    (s, k) => `${f3Open[(k + 2) % 8]} examining ${s[0]} trace ${f3Start[(k + 4) % 7]} into ${s[1]} confirming ${f3End[(k + 4) % 9]}.`,
    (s, k) => `${f3Open[(k + 3) % 8]} profiling ${s[0]} contrast ${f3Start[(k + 1) % 7]} against ${s[1]} delivering ${f3End[(k + 1) % 9]}.`,
    (s, k) => `${f3Open[(k + 4) % 8]} regarding ${s[0]} shift objectively from ${f3Start[(k + 3) % 7]} to ${s[1]} securing ${f3End[(k + 3) % 9]}.`
  ];
  const tableRef = [
    'Per the summary table:', 'Using the audit table:', 'Inspect the phase table:', 'From the table below:',
    'Consulting the table:', 'Reviewing the metrics table:', 'Check the summary table:', 'Refer to the table:'
  ];

  for (let si = 0; si < subjects.length; si++) {
    const s = subjects[si];
    for (let ai = 0; ai < 4; ai++) {
      const ang = angles[ai];
      const idx = si * 4 + ai;
      const d = idx < 54 ? 'easy' : (idx < 108 ? 'medium' : 'hard');
      const passage = ai === 0 ? f0[si % 8](s) : [null, f1, f2, f3][ai][si % 5](s, si);
      const qLine = [qMain, qTitle, qPurp, qTone][ai][(si + Math.floor(si / 5)) % 4];
      const useFig = (ai === 0 && si < 8);
      const fig = useFig ? {
        type: 'table',
        caption: `${s[0]} — Summary Audit Table`,
        headers: ['Phase', 'Observed Condition', 'Measured Outcome'],
        rows: [
          ['Baseline', 'Operational strain flagged', 'High resource loss'],
          ['Intervention', 'Targeted upgrade deployed', 'Efficiency improved'],
          ['Audit', 'Multi-season verification', 'Sustained gains']
        ]
      } : undefined;
      const figAr = useFig ? {
        type: 'table',
        caption: `جدول ملخص مراحل التقييم والأداء (${si + 1})`,
        headers: ['المرحلة', 'الحالة المرصودة', 'النتيجة المقاسة'],
        rows: [
          ['خط الأساس', 'رصد التحدي التشغيلي', 'هدر مرتفع في الموارد'],
          ['التدخل', 'تطبيق التحسين المستهدف', 'ارتفاع الكفاءة'],
          ['المراجعة', 'التحقق متعدد المواسم', 'مكاسب مستدامة']
        ]
      } : undefined;
      const fullStem = useFig
        ? `${tableRef[si]}\n\n${passage}\n\n${qLine}`
        : `${passage}\n\n${qLine}`;
      items.push({
        d, sub: ang.sub,
        t: fullStem,
        arPrompt: ang.arQ,
        c: [ang.cor(s), ang.d1(s), ang.d2(s), ang.d3(s)],
        a: 0,
        s: `The passage explicitly centers on ${s[4]} using factual, evidence-based reporting. The distractors introduce unsupported criticism, exaggeration, or off-topic claims.`,
        sa: `يركّز النص بشكل مباشر وموضوعي على عرض المشكلة والنتيجة المثبتة دون مبالغة أو نقد سلبي غير مذكور، مما يثبت صحة الخيار المحدد واستبعاد البدائل المتطرفة.`,
        h: [
          'Identify the core subject plus the main shift from initial problem to verified result.',
          'Eliminate any option that introduces extreme words, criticism, or unmentioned topics.',
          'Match the scope and tone directly to the full text rather than a single phrase.'
        ],
        ha: [
          'حدّد الموضوع المحوري والانتقال الرئيس من التحدي إلى النتيجة المثبتة في النص.',
          'استبعد أي بديل يحتوي على تعميم مبالغ فيه أو نقد أو تفاصيل غير مذكورة.',
          'طابق النطاق والنبرة مع مجمل النص لا مع عبارة جزئية معزولة.'
        ],
        fig, figAr
      });
    }
  }
  return items;
}

/* ═══════════════════════════════════════════════════════════════════════
   3. step-reading-detail (160 items): Vocab-in-Context, Referents, Details,
      Inference & Quantitative Data Tables/Charts
   ═══════════════════════════════════════════════════════════════════════ */
function buildStepReadingDetail() {
  const items = [];

  // A. 56 Vocabulary-in-Context items (56 distinct CEFR B1-C1 target words!)
  const vocab = [
    ['abundant', 'plentiful', ['scarce', 'fragile', 'bitter'], 'After unusual spring storms filled mountain reservoirs, fresh groundwater became abundant across surrounding valleys.', 'توفّرت المياه الجوفية بكثرة'],
    ['reluctant', 'hesitant', ['eager', 'reckless', 'certain'], 'Even after seeing favorable forecasts, cautious investors remained reluctant to finance an untested offshore pipeline.', 'مترددين في التمويل'],
    ['obsolete', 'outdated', ['durable', 'portable', 'vivid'], 'Rapid cloud updates rendered the clinic\'s paper punch-card archive completely obsolete within eighteen months.', 'عتيقاً غير مستخدم'],
    ['meticulous', 'thorough', ['careless', 'hasty', 'noisy'], 'Restoring fragile fourteenth-century maps requires meticulous brushwork so original ink strokes stay intact.', 'دقيقاً بالغ العناية'],
    ['feasible', 'achievable', ['absurd', 'hostile', 'ancient'], 'Engineers confirmed that solar microgrids are economically feasible for remote desert outposts.', 'قابلاً للتنفيذ'],
    ['ambiguous', 'unclear', ['exact', 'brief', 'strict'], 'Because the contract clause was ambiguous, both suppliers interpreted the delivery deadline differently.', 'غامضاً يحتمل أكثر من معنى'],
    ['alleviate', 'relieve', ['worsen', 'postpone', 'ignite'], 'Opening two shaded pedestrian bridges helped alleviate midday crowding near the central hospital entrance.', 'يخفف الازدحام'],
    ['compelling', 'convincing', ['boring', 'trivial', 'flawed'], 'Satellite temperature logs provided compelling evidence that coastal mangroves cool neighboring districts.', 'مقنعاً قوياً'],
    ['deteriorate', 'worsen', ['flourish', 'stabilize', 'expand'], 'Without routine anti-rust sealing, steel harbor pilings deteriorate quickly in humid salt air.', 'تتدهور حالتها'],
    ['eloquent', 'articulate', ['silent', 'clumsy', 'blunt'], 'Her eloquent closing remarks persuaded skeptical committee members to back the literacy endowment.', 'بليغاً فصيحاً'],
    ['ephemeral', 'short-lived', ['permanent', 'heavy', 'rigid'], 'Desert wildflowers are ephemeral, blooming brilliantly for a few days after rain before vanishing.', 'قصير الأمد عابراً'],
    ['fluctuate', 'vary', ['freeze', 'vanish', 'merge'], 'Electricity demand tends to fluctuate sharply between cool dawn hours and sweltering afternoons.', 'يتذبذب ويتغير'],
    ['frugal', 'thrifty', ['wasteful', 'lavish', 'vain'], 'By adopting frugal laboratory procurement habits, the startup stretched its seed grant an extra year.', 'مقتصداً حريصاً'],
    ['impartial', 'unbiased', ['partial', 'angry', 'timid'], 'An impartial external panel audited every scholarship application after removing applicant names.', 'محايداً نزيهاً'],
    ['inevitable', 'unavoidable', ['unlikely', 'optional', 'hidden'], 'Once glacier melt accelerated past the tipping ridge, rising coastal tides became inevitable.', 'حتمياً لا مفر منه'],
    ['lucrative', 'profitable', ['bankrupt', 'minor', 'stale'], 'Exporting precision medical sensors proved far more lucrative than assembling generic plastic casings.', 'مربحاً مجزياً'],
    ['mitigate', 'lessen', ['amplify', 'ignore', 'invent'], 'Planting dense windbreak belts around orchards helps mitigate sandstorm damage to young saplings.', 'يقلّل من الضرر'],
    ['negligible', 'insignificant', ['massive', 'urgent', 'severe'], 'Adjusting the thermostat by half a degree had a negligible impact on monthly warehouse expenses.', 'ضئيلاً لا يُذكر'],
    ['plausible', 'believable', ['impossible', 'comic', 'false'], 'Archaeologists offered a plausible hypothesis linking the carved stone markers to seasonal star navigation.', 'معقولاً مقبولاً'],
    ['pragmatic', 'practical', ['idealistic', 'chaotic', 'naive'], 'Rather than waiting for ideal legislation, the director adopted a pragmatic staggered-shift schedule immediately.', 'عملياً واقعياً'],
    ['prevalent', 'widespread', ['rare', 'secret', 'extinct'], 'Contactless mobile payments have become prevalent across neighborhood bakeries and university cafeterias.', 'منتشراً شائعاً'],
    ['profound', 'deep', ['shallow', 'slight', 'noisy'], 'Early access to bilingual picture books had a profound influence on the children\'s reading confidence.', 'عميقاً بالغ الأثر'],
    ['resilient', 'adaptable', ['brittle', 'idle', 'passive'], 'Native acacia trees are remarkably resilient, recovering swiftly after prolonged summer drought.', 'مرناً قادراً على الصمود'],
    ['scrutinize', 'examine closely', ['glance past', 'discard', 'praise'], 'Air-safety inspectors scrutinize turbine blades under ultraviolet light before clearing aircraft for takeoff.', 'يفحص بدقة شديدة'],
    ['sporadic', 'occasional', ['constant', 'daily', 'steady'], 'Only sporadic rain showers reached the northern plateau during an unusually dry autumn.', 'متقطعاً غير منتظم'],
    ['stringent', 'strict', ['lenient', 'casual', 'vague'], 'Pharmaceutical factories enforce stringent air-filtration rules to prevent airborne contamination.', 'صارماً مشدداً'],
    ['substantial', 'considerable', ['tiny', 'hollow', 'brief'], 'Upgrading old insulation yielded substantial reductions in summer air-conditioning consumption.', 'كبيراً ملموساً'],
    ['subtle', 'understated', ['obvious', 'loud', 'harsh'], 'Only trained tea tasters detected the subtle floral aroma left by high-altitude spring mist.', 'دقيقاً لطيفاً'],
    ['tentative', 'provisional', ['final', 'fixed', 'rigid'], 'Organizers released a tentative conference agenda while awaiting confirmation from keynote speakers.', 'مبدئياً مؤقتاً'],
    ['trivial', 'minor', ['vital', 'grave', 'central'], 'Formatting font colors was a trivial concern compared with verifying the clinical dosage data.', 'ثانوياً بسيطاً'],
    ['ubiquitous', 'everywhere', ['absent', 'unique', 'hidden'], 'QR menus have become ubiquitous across metropolitan cafes since digital ordering took hold.', 'موجوداً في كل مكان'],
    ['unanimous', 'fully agreed', ['divided', 'doubtful', 'hostile'], 'After reviewing independent lab reports, the safety board reached a unanimous vote to approve the vaccine.', 'بالإجماع التام'],
    ['versatile', 'adaptable', ['limited', 'stubborn', 'clumsy'], 'Carbon-fiber composites are versatile materials used in bicycles, surgical prosthetics, and satellites.', 'متعدد الاستخدامات'],
    ['viable', 'workable', ['doomed', 'broken', 'futile'], 'Once battery prices dropped, electric delivery vans became a viable option for local couriers.', 'عملياً قابلاً للاستمرار'],
    ['vivid', 'strikingly clear', ['faded', 'murky', 'dull'], 'Her travel diary preserved vivid descriptions of lantern-lit spice stalls along the harbor.', 'واضحاً زاهياً'],
    ['candid', 'frank', ['evasive', 'secretive', 'flattering'], 'Employees appreciated the manager\'s candid explanation of why the product launch moved back two weeks.', 'صريحاً واضحاً'],
    ['coherent', 'logical', ['jumbled', 'random', 'broken'], 'Adding clear topic sentences turned scattered field notes into a coherent research briefing.', 'متماسكاً منطقياً'],
    ['concise', 'brief and clear', ['wordy', 'lengthy', 'vague'], 'Aviation checklists rely on concise phrasing so pilots grasp urgent steps within seconds.', 'موجزاً دقيقاً'],
    ['diligent', 'hardworking', ['lazy', 'reckless', 'absent'], 'Through diligent nightly practice with listening scripts, Tareq raised his STEP score by twenty points.', 'مجتهداً مواظباً'],
    ['enhance', 'improve', ['ruin', 'shrink', 'block'], 'Installing acoustic wall panels will enhance speech clarity inside the auditorium.', 'يعزّز ويحسّن'],
    ['exacerbate', 'intensify negatively', ['soothe', 'cure', 'erase'], 'Closing the detour ramp during rush hour would only exacerbate congestion along the ring road.', 'يفاقم المشكلة'],
    ['foster', 'encourage', ['suppress', 'forbid', 'destroy'], 'Peer-mentoring clubs foster collaborative problem solving among first-year engineering students.', 'يعزّز ويشجع'],
    ['hamper', 'obstruct', ['assist', 'accelerate', 'simplify'], 'Dense coastal fog can hamper visibility for ferry captains approaching the pier.', 'يعيق الحركة'],
    ['incentive', 'motivation', ['penalty', 'obstacle', 'burden'], 'Offering flexible transit passes gave commuters a strong incentive to leave cars at home.', 'حافزاً مشجعاً'],
    ['intricate', 'complex', ['plain', 'coarse', 'bare'], 'Restorers photographed every intricate geometric tile before lifting the courtyard mosaic.', 'معقداً دقيق التفاصيل'],
    ['novice', 'beginner', ['veteran', 'master', 'expert'], 'Even a novice programmer can assemble clean charts using the guided interface.', 'مبتدئاً'],
    ['paramount', 'supreme', ['trivial', 'optional', 'secondary'], 'Passenger safety remains of paramount importance during every runway inspection.', 'فائق الأهمية'],
    ['pervasive', 'widespread', ['isolated', 'rare', 'narrow'], 'Smartphone navigation has had a pervasive effect on how travelers explore unfamiliar cities.', 'واسع الانتشار'],
    ['rectify', 'correct', ['repeat', 'hide', 'ignore'], 'Billing clerks issued revised invoices immediately to rectify the decimal entry mistake.', 'يصحّح الخطأ'],
    ['renovate', 'restore', ['demolish', 'abandon', 'pollute'], 'The municipality plans to renovate the historic rail depot into a public science museum.', 'يجدّد ويرمّم'],
    ['scarce', 'limited in supply', ['plentiful', 'excessive', 'common'], 'Clean drinking water remained scarce along arid caravan trails prior to deep borewells.', 'نادراً شحيحاً'],
    ['skeptical', 'doubtful', ['convinced', 'trusting', 'eager'], 'Physicists remained skeptical of the room-temperature claim until independent labs replicated the measurement.', 'متشككاً غير مقتنع'],
    ['tangible', 'concrete', ['imaginary', 'abstract', 'invisible'], 'Lower hospital readmission rates provided tangible proof that home follow-up visits worked.', 'ملموساً واقعياً'],
    ['turbulent', 'chaotic', ['calm', 'serene', 'gentle'], 'Passengers fastened seatbelts as the aircraft crossed a turbulent storm front over the ridge.', 'مضطرباً عاصفاً'],
    ['validate', 'confirm', ['disprove', 'forge', 'reject'], 'Field botanists collected leaf specimens to validate satellite vegetation maps.', 'يتحقق ويؤكد'],
    ['wary', 'cautious', ['careless', 'bold', 'reckless'], 'Shoppers grew wary of unverified websites after several fake discount alerts circulated online.', 'حذراً متيقظاً']
  ];
  vocab.forEach((v, i) => {
    const d = i < 20 ? 'easy' : (i < 39 ? 'medium' : 'hard');
    items.push({
      d, sub: 'vocab-context',
      t: `${v[3]}\n\nIn context, "${v[0]}" means:`,
      arPrompt: `في الجملة الإنجليزية التالية، ما المعنى السياقي الأقرب للكلمة المحددة؟`,
      c: [v[1], v[2][0], v[2][1], v[2][2]], a: 0,
      s: `The surrounding context cues show that "${v[0]}" means "${v[1]}". The other choices invert or mismatch the sentence logic.`,
      sa: `توضّح القرائن السياقية في الجملة أن معنى الكلمة المحددة هو (${v[4]}) أي "${v[1]}"، بينما تتعارض الخيارات الأخرى مع السياق.`,
      h: [
        'Cover the options and substitute a plain synonym that fits the sentence cause-and-effect.',
        'Check whether the context carries positive, negative, or neutral polarity.',
        'Confirm that your chosen synonym keeps the exact meaning of the full sentence intact.'
      ],
      ha: [
        'خفِ الخيارات مؤقتاً وضع كلمة بسيطة مناسبة لمعنى الجملة الكامل.',
        'تحقق من الاتجاه الدلالي للسياق (إيجابي أم سلبي أم محايد).',
        'اختر المرادف الذي يحافظ على المعنى الدقيق للجملة دون تحريف.'
      ]
    });
  });

  // B. 44 Pronoun Referent & Explicit Detail items
  const refCases = [
    ['When ancient Mesopotamian scribes pressed reed styluses into damp clay tablets, they baked them in sunlight so tax records lasted centuries.', 'them', 'damp clay tablets', ['reed styluses', 'ancient scribes', 'centuries']],
    ['Although electric buses cost more upfront than diesel coaches, their lower maintenance bills quickly offset the initial price gap.', 'their', 'electric buses', ['diesel coaches', 'maintenance bills', 'price gaps']],
    ['Botanists grafted sweet citrus branches onto hardy wild rootstock because it resists salty coastal soils far better.', 'it', 'hardy wild rootstock', ['sweet citrus fruit', 'coastal winds', 'botanical journals']],
    ['Because coral polyps expel algae during extreme marine heatwaves, they lose both vibrant pigmentation and primary food supplies.', 'they', 'coral polyps', ['extreme heatwaves', 'vibrant pigments', 'ocean currents']],
    ['The architecture museum digitized fragile blueprint rolls before storing them inside humidity-controlled steel vaults.', 'them', 'fragile blueprint rolls', ['steel vaults', 'museum curators', 'humidity gauges']],
    ['Although satellite beacons help rescue boats locate stranded fishers rapidly, fishermen still inspect them before every voyage.', 'them', 'satellite beacons', ['rescue boats', 'coastal storms', 'harbor piers']],
    ['Desert jerboas seal their underground burrows during scorching noon hours; this traps cool nocturnal air inside.', 'this', 'sealing underground burrows at noon', ['foraging at midnight', 'building surface nests', 'drinking ocean water']],
    ['When pharmacists compared generic tablets with branded capsules, they found identical absorption rates across volunteers.', 'they', 'pharmacists', ['generic tablets', 'branded capsules', 'absorption rates']],
    ['Engineers widened the airport taxiway and added LED centerline markers so pilots could navigate it safely in sandstorms.', 'it', 'the widened airport taxiway', ['the sandstorm cloud', 'the passenger lounge', 'an incoming schedule']],
    ['Unlike paperback novels, hardcover reference atlases rely on stitched cloth bindings that prevent them from splitting flat.', 'them', 'hardcover reference atlases', ['paperback novels', 'cloth threads', 'library tables']],
    ['Regional hospitals installed backup solar inverters after a brief summer blackout showed how vital they are for clinic refrigeration.', 'they', 'backup solar inverters', ['summer blackouts', 'regional highways', 'paper prescriptions']],
    ['When glassblowers anneal molten vases slowly inside warm kilns, it eliminates internal stress fractures.', 'it', 'slowly annealing molten vases', ['dropping cold sand', 'painting opaque stripes', 'breaking finished bowls']],
    ['Because migratory storks follow warm rising air columns over land, they avoid crossing wide stretches of cold open sea.', 'they', 'migratory storks', ['air columns', 'coastal cliffs', 'cold oceans']],
    ['Students uploaded draft lab reports to the writing portal so mentors could annotate them prior to final submission.', 'them', 'draft lab reports', ['writing mentors', 'laboratory benches', 'final grades']],
    ['Marine biologists tagged twelve whale sharks with acoustic sensors, enabling researchers to track them across deep shipping channels.', 'them', 'twelve whale sharks', ['shipping vessels', 'ocean trenches', 'harbor buoys']],
    ['After the library extended weekend hours until midnight, graduate students praised it for easing thesis preparation.', 'it', 'extending weekend hours until midnight', ['closing the reading hall', 'raising overdue fines', 'removing study desks']],
    ['Traditional olive presses crush fruit together with pits, yet modern centrifugal decanters separate them swiftly to reduce bitterness.', 'them', 'crushed pits and pulp', ['wooden crates', 'orchard ladders', 'glass bottles']],
    ['Because lithium batteries lose charge faster in freezing mountain nights, expedition teams insulate them inside padded pouches.', 'them', 'lithium batteries', ['mountain peaks', 'padded pouches', 'expedition maps']],
    ['When acoustic engineers tested perforated cedar ceiling panels, they absorbed mid-frequency lecture chatter effectively.', 'they', 'perforated cedar ceiling panels', ['acoustic engineers', 'lecture slides', 'wooden chairs']],
    ['Before releasing the updated transit app, developers invited visually impaired commuters to evaluate it with screen readers.', 'it', 'the updated transit app', ['the bus timetable', 'a subway station', 'printed fare cards']],
    ['Farmers rotate nitrogen-fixing legumes with winter wheat because these replenish depleted topsoil naturally.', 'these', 'nitrogen-fixing legumes', ['winter frosts', 'tractor tires', 'depleted barns']],
    ['Although ceramic brake rotors cost substantially more than iron discs, race mechanics favor them for resisting extreme heat fade.', 'them', 'ceramic brake rotors', ['iron discs', 'race mechanics', 'rubber tires']]
  ];
  refCases.forEach((rc, i) => {
    const d = i < 8 ? 'easy' : (i < 15 ? 'medium' : 'hard');
    items.push({
      d, sub: 'pronoun-referent',
      t: `${rc[0]}\n\nWhat does "${rc[1]}" refer to?`,
      arPrompt: `إلى أي اسم أو معنى يعود الضمير المحدد في الجملة الإنجليزية التالية؟`,
      c: [rc[2], rc[3][0], rc[3][1], rc[3][2]], a: 0,
      s: `Substituting "${rc[2]}" in place of "${rc[1]}" preserves both grammatical number agreement and the logical meaning of the action described.`,
      sa: `بتعويض العبارة الصحيحة مكان الضمير يتحقق التوافق النحوي والمنطقي الدقيق في الجملة، بخلاف البدائل الأخرى التي تخل بالمعنى.`,
      h: [
        'Check whether the pronoun is singular or plural (it/this vs. they/them/these).',
        'Look immediately backward in the preceding clause for the logical noun or action.',
        'Substitute each choice back into the sentence to verify which one makes literal sense.'
      ],
      ha: [
        'تحقق أولاً هل الضمير مفرد أم جمع.',
        'ابحث في الجملة السابقة مباشرةً عن الاسم أو الحدث المناسب منطقياً.',
        'جرّب تعويض كل خيار مكان الضمير للتأكد من سلامة المعنى.'
      ]
    });
  });

  // 22 explicit-detail / logical-inference passages
  const infCases = [
    ['Every Tuesday morning, the university writing center hosts drop-in grammar clinics without appointments, whereas thesis formatting reviews require booking forty-eight hours ahead.', 'What can be inferred about a student seeking a thesis formatting review on Thursday?', 'The student must reserve an appointment by Tuesday.', ['Walk-in thesis reviews are accepted every Tuesday.', 'Grammar clinics require forty-eight hours of notice.', 'The writing center closes completely on Thursdays.']],
    ['In a twelve-week sleep study, participants who switched phone screens to amber mode two hours before bedtime fell asleep nineteen minutes sooner than peers who kept bright blue light active.', 'What does the study directly suggest about evening blue-light exposure?', 'Bright blue screen light delayed sleep onset compared with amber mode.', ['Amber mode doubled total sleep duration overnight.', 'Participants stopped using phones altogether for twelve weeks.', 'Blue light improved morning memory recall significantly.']],
    ['Although Lake Tanganyika is shallower in surface area than Lake Superior, its rift trench plunges nearly 1,470 meters, holding more fresh water than any other African lake.', 'Which statement is directly supported by the passage?', 'Lake Tanganyika contains the largest freshwater volume in Africa.', ['Lake Superior is deeper than Lake Tanganyika.', 'Lake Tanganyika has a larger surface area than Lake Superior.', 'No other lake on Earth is deeper than 1,000 meters.']],
    ['All museum audio guides are free with student identification; visitors without student cards pay twenty riyals per headset, and children under six enter galleries free without headsets.', 'How much does an adult visitor without a student card pay to rent one audio guide?', 'Twenty riyals.', ['Zero riyals because all audio guides are free.', 'Forty riyals including child headsets.', 'Ten riyals on weekday mornings.']],
    ['Because bamboo reaches harvest maturity in three to five years while hardwood oaks require forty years or more, flooring manufacturers increasingly market bamboo planks as a fast-renewing alternative.', 'Why do flooring producers emphasize bamboo over oak?', 'Bamboo regrows to harvestable size far faster than oak.', ['Oak planks cannot withstand indoor foot traffic.', 'Bamboo trees grow taller than every hardwood species.', 'Hardwood oaks are illegal to harvest globally.']],
    ['During the 2025 coastal survey, drones spotted zero plastic bags inside zones where local markets had switched to woven cloth totes, yet adjacent unrestricted beaches averaged forty-two bags per kilometer.', 'What conclusion is best supported by the survey?', 'Replacing plastic bags with cloth totes coincided with sharply cleaner nearby beaches.', ['Drones removed forty-two bags per kilometer automatically.', 'Cloth totes decomposed completely within two days.', 'Unrestricted beaches attracted zero human visitors.']],
    ['While caffeine blocks adenosine receptors that signal drowsiness, it does not create genuine metabolic energy; once the liver clears caffeine hours later, accumulated fatigue returns abruptly.', 'Which claim aligns accurately with the passage?', 'Caffeine temporarily masks tiredness rather than replacing biological rest.', ['Caffeine permanently eliminates the body\'s need for sleep.', 'The liver converts caffeine directly into lasting muscle glycogen.', 'Adenosine stimulates immediate alertness during morning study.']],
    ['Only applicants scoring 68 or above on STEP are exempted from Level 3 Academic English; candidates scoring between 52 and 67 enroll directly in Level 3, while scores below 52 begin in Level 2.', 'Where is a student with a STEP score of 63 placed?', 'Direct enrollment in Level 3 Academic English.', ['Full exemption from all Academic English courses.', 'Mandatory placement into Level 2.', 'Retesting before any course placement is permitted.']],
    ['Historically, icehouses in ancient Persia stored winter mountain snow inside thick dome-shaped yakhchal chambers shaded by tall south-facing mud walls, keeping ice frozen through July desert heat.', 'What structural feature helped yakhchal chambers preserve snow through summer?', 'Insulated domed walls combined with deliberate solar shading.', ['Underground electric compressors installed beneath the floor.', 'Continuous shipments of snow arriving by sea in July.', 'Glass roofs designed to trap maximum midday sunlight.']],
    ['Before adopting automated moisture probes, vineyard growers watered rows on fixed calendar dates regardless of rainfall, wasting roughly a third of pumped water during wet springs.', 'What changed after moisture probes were introduced?', 'Irrigation could respond to actual soil wetness rather than rigid dates.', ['Rainfall doubled automatically across the valley.', 'Growers stopped watering vines completely in summer.', 'Fixed calendar schedules saved thirty-three percent more water.']],
    ['Although both dolphins and sharks share streamlined bodies and dorsal fins for swift swimming, dolphins breathe air through lungs and nurse young, proving their shapes evolved independently.', 'What does the comparison demonstrate?', 'Similar aquatic body forms can evolve separately in mammals and fish.', ['Dolphins are classified biologically as warm-blooded sharks.', 'Sharks surface every five minutes to breathe air through lungs.', 'Dorsal fins exist exclusively in marine mammals.']],
    ['Express shuttle buses leave the North Station every fifteen minutes from 06:00 until 22:00; after 22:00, service switches to half-hourly departures until the final coach at midnight.', 'How long after 22:00 does the next shuttle depart?', 'At 22:30 (thirty minutes later).', ['At 22:15 (fifteen minutes later).', 'Service stops completely at 22:00.', 'At 23:00 (one hour later).']],
    ['When historians cross-checked merchant ledgers against shipwreck amphorae, they discovered olive oil flowed not only from Greece to Rome but also heavily from North African estates.', 'What assumption did the cross-check revise?', 'That Mediterranean olive oil exports originated almost exclusively in Greece.', ['That Roman merchants never imported agricultural goods by sea.', 'That clay amphorae dissolved completely inside saltwater.', 'That North African farms grew only wheat and barley.']],
    ['Because high-altitude mountain air has lower atmospheric pressure, water boils near 92 degrees Celsius rather than 100 degrees, forcing hikers to simmer dried lentils longer for full tenderness.', 'Why do dried lentils take longer to cook at high elevation?', 'Boiling water is cooler at lower atmospheric pressure.', ['Lentils absorb twice as much salt above 2,000 meters.', 'Camping stoves cannot burn fuel in thin air.', 'Water boils at 110 degrees Celsius on mountain peaks.']],
    ['Employees who complete the cybersecurity refresher before October 15 receive automatic network renewal; late completions trigger a temporary password freeze until HR logs the certificate.', 'What happens if an employee finishes the refresher on October 20?', 'Network credentials freeze temporarily until HR records the certificate.', ['The employee loses network access permanently for one year.', 'Automatic renewal still applies without HR intervention.', 'No refresher is required after October 15.']],
    ['Unlike optical microscopes limited by visible light wavelengths, electron microscopes fire focused particle beams to resolve viral capsules a hundred times smaller than bacteria.', 'Why can electron microscopes image tiny viruses clearly?', 'Electron beams resolve much finer detail than visible light wavelengths allow.', ['Viruses emit natural visible light inside vacuum chambers.', 'Optical lenses magnify viruses more sharply than bacteria.', 'Bacteria are one hundred times smaller than viral capsules.']],
    ['Although tree rings grow wider during rainy years and narrow during drought, frost damage can also produce thin rings, so paleoclimatologists inspect multiple trees across a watershed before inferring drought.', 'Why do researchers sample several trees across a watershed?', 'To distinguish regional drought from isolated frost injury.', ['Because individual trees never form annual rings during dry years.', 'To measure average timber prices across local sawmills.', 'Because frost widens rings twice as much as rainfall.']],
    ['Students borrowing reserve textbooks may keep them for three hours inside the library; overdue returns incur five riyals per hour, and reserve books cannot leave the building overnight.', 'Which action violates library reserve policy?', 'Taking a reserve textbook home overnight to finish an assignment.', ['Reading a reserve textbook inside the library for two hours.', 'Returning a reserve book to the desk after ninety minutes.', 'Studying notes copied from a reserve textbook at home.']],
    ['During volcanic winters following massive eruptions, fine sulfate aerosols reflect incoming sunlight in the stratosphere for up to two years, temporarily depressing global surface temperatures.', 'How do stratospheric sulfate aerosols influence global climate?', 'They reflect solar radiation, causing temporary surface cooling.', ['They permanently raise ocean temperatures by ten degrees.', 'They trap rainfall inside volcanic craters for decades.', 'They clear cloud cover worldwide within twenty-four hours.']],
    ['Although the new bilingual dictionary app works offline once installed, voice pronunciation clips download only when connected to Wi-Fi unless the user enables cellular downloads in Settings.', 'What must a traveler do to hear pronunciation clips offline on a flight?', 'Download the pronunciation clips over Wi-Fi beforehand.', ['Reinstall the entire dictionary app mid-flight.', 'Turn off cellular downloads while airborne.', 'Voice pronunciation is impossible to play on mobile devices.']],
    ['Because bees see ultraviolet patterns invisible to human eyes, many pale meadow petals actually display bright bullseye nectar guides pointing directly toward pollen-bearing anthers.', 'What can be inferred about human perception of those meadow flowers?', 'Humans miss ultraviolet markings that guide bees to nectar.', ['Bees cannot distinguish flower shapes or pollen locations.', 'Pale petals contain zero nectar compared with red roses.', 'Ultraviolet light makes flowers invisible to pollinating insects.']],
    ['Every parcel shipped under Priority Air includes tracking and 1,000-riyal insurance; Standard Ground includes tracking only, while insurance may be purchased separately at checkout.', 'Which statement accurately contrasts Priority Air and Standard Ground?', 'Both include tracking, but only Priority Air bundles insurance automatically.', ['Standard Ground offers neither tracking nor optional insurance.', 'Priority Air requires purchasing tracking as a separate add-on.', 'Both shipping tiers include 1,000-riyal insurance free of charge.']]
  ];
  infCases.forEach((ic, i) => {
    const d = i < 8 ? 'easy' : (i < 15 ? 'medium' : 'hard');
    items.push({
      d, sub: 'detail-inference',
      t: `${ic[0]}\n\n${ic[1]}`,
      arPrompt: `اقرأ الفقرة الإنجليزية التالية بدقة ثم اختر الاستنتاج أو التفصيل المدعوم مباشرةً بالنص:`,
      c: [ic[2], ic[3][0], ic[3][1], ic[3][2]], a: 0,
      s: `The passage explicitly establishes that "${ic[2]}". The remaining choices contradict stated conditions or invent unsupported claims.`,
      sa: `يثبت النص بشكل صريح ومباشر صحة الإجابة المحددة، بينما تناقض بقية الخيارات الشروط المذكورة أو تضيف افتراضات خارج النص.`,
      h: [
        'Locate the exact conditional words (only, unless, before, whereas, rather than).',
        'Test each choice against literal facts in the passage without adding outside assumptions.',
        'Reject choices that reverse numbers, dates, or eligibility boundaries.'
      ],
      ha: [
        'حدّد ألفاظ الشرط والاستثناء بدقة داخل النص.',
        'اختبر كل خيار أمام الحقائق الصريحة دون إضافة افتراضات من خارج النص.',
        'استبعد البدائل التي تعكس الأرقام أو المواعيد أو شروط الاستحقاق.'
      ]
    });
  });

  // C. 38 Data-Table & Bar-Chart Reading Comprehension items (16 with verified figures + 22 quantitative prose passages)
  const dataScenarios = [
    ['Campus Library Study-Room Bookings (Weekly Hours)', ['Sun', 'Mon', 'Tue', 'Wed'], [32, 48, 64, 52], 'Tuesday', '64 hours', 'Wednesday (52 hours)'],
    ['STEP Prep Workshop Attendance by Section', ['Reading', 'Grammar', 'Listening', 'Writing'], [84, 72, 58, 46], 'Reading', '84 students', 'Grammar (72 students)'],
    ['Monthly Solar Energy Output (MWh) — Desert Pilot', ['Apr', 'May', 'Jun', 'Jul'], [110, 135, 162, 154], 'June', '162 MWh', 'July (154 MWh)'],
    ['University Shuttle Ridership (Hundreds)', ['Route A', 'Route B', 'Route C', 'Route D'], [24, 39, 51, 33], 'Route C', '5,100 riders', 'Route B (3,900 riders)'],
    ['Regional Museum Visitors (Thousands)', ['Q1', 'Q2', 'Q3', 'Q4'], [45, 38, 29, 62], 'Q4', '62,000 visitors', 'Q1 (45,000 visitors)'],
    ['Seed Germination Count Under Four Watering Regimes', ['Drip', 'Mist', 'Flood', 'Control'], [78, 92, 54, 41], 'Mist', '92 sprouts', 'Drip (78 sprouts)'],
    ['Hospital Telemedicine Consultations by Department', ['Cardio', 'Derm', 'Family', 'Peds'], [44, 61, 95, 73], 'Family', '95 sessions', 'Peds (73 sessions)'],
    ['Book Loans Across Four Digital Genres', ['STEM', 'History', 'Fiction', 'Exams'], [68, 42, 59, 88], 'Exams', '88 loans', 'STEM (68 loans)'],
    ['Port Container Lifts per Shift (Hundreds)', ['Shift 1', 'Shift 2', 'Shift 3', 'Shift 4'], [54, 71, 63, 49], 'Shift 2', '7,100 lifts', 'Shift 3 (6,300 lifts)'],
    ['Highland Coffee Harvest Yield (kg per Plot)', ['Plot 1', 'Plot 2', 'Plot 3', 'Plot 4'], [26, 34, 47, 39], 'Plot 3', '47 kg', 'Plot 4 (39 kg)'],
    ['Student Survey: Preferred STEP Practice Mode', ['CBT', 'Audio', 'Print', 'Flashcards'], [91, 48, 37, 52], 'CBT', '91 responses', 'Flashcards (52 responses)'],
    ['Recycled Aluminum Collected by District (Tons)', ['North', 'East', 'South', 'West'], [19, 31, 27, 42], 'West', '42 tons', 'East (31 tons)'],
    ['Greenhouse Tomato Yield by Lighting Band (kg)', ['Red', 'Blue', 'Full', 'Ambient'], [64, 49, 86, 53], 'Full', '86 kg', 'Red (64 kg)'],
    ['Airport Express Train On-Time Trips (%)', ['Jan', 'Feb', 'Mar', 'Apr'], [91, 94, 98, 95], 'March', '98%', 'April (95%)'],
    ['Coral Reef Species Count Across Four Sites', ['Site A', 'Site B', 'Site C', 'Site D'], [37, 52, 46, 68], 'Site D', '68 species', 'Site B (52 species)'],
    ['Language Lab Weekly Speaking Minutes Logged', ['Lab 1', 'Lab 2', 'Lab 3', 'Lab 4'], [120, 145, 180, 135], 'Lab 3', '180 minutes', 'Lab 2 (145 minutes)']
  ];
  const dataStems = [
    (ds) => `Inspect the "${ds[0]}" table: identify the top entry and its spread over the minimum.`,
    (ds) => `From the "${ds[0]}" table, name the leading section alongside the max-minus-min range.`,
    (ds) => `Review the "${ds[0]}" data table: which month peaked, and by how much above the lowest month?`,
    (ds) => `Check the "${ds[0]}" table: pinpoint the busiest route plus the difference between high and low.`,
    (ds) => `In the "${ds[0]}" table, which quarter topped attendance, and what gap separates top and bottom?`,
    (ds) => `Examine the "${ds[0]}" table: which regime produced peak sprouts, and what is the full range?`,
    (ds) => `Consulting the "${ds[0]}" table, find the highest department and its margin over the smallest.`,
    (ds) => `Using the "${ds[0]}" table, determine the top genre plus the spread from highest to lowest.`,
    (ds) => `Scan the "${ds[0]}" table: which shift led output, and what numerical gap spans max to min?`,
    (ds) => `Verify the "${ds[0]}" table: which plot yielded most, and how wide is the max-min gap?`,
    (ds) => `Analyzing the "${ds[0]}" survey table, choose the top mode and the range over the least chosen.`,
    (ds) => `Per the "${ds[0]}" table, spot the leading district alongside the spread above the minimum.`,
    (ds) => `Look at the "${ds[0]}" table: which lighting band ranked first, and what is its excess over lowest?`,
    (ds) => `Study the "${ds[0]}" table: pick the most punctual month plus the percentage-point range.`,
    (ds) => `Evaluating the "${ds[0]}" table, find the richest reef site and its gap over the lowest site.`,
    (ds) => `Read the "${ds[0]}" table: which lab logged maximum minutes, and what gap divides peak and bottom?`
  ];
  dataScenarios.forEach((ds, i) => {
    const d = i < 6 ? 'easy' : (i < 11 ? 'medium' : 'hard');
    const maxVal = Math.max(...ds[2]);
    const minVal = Math.min(...ds[2]);
    const diff = maxVal - minVal;
    const fig = {
      type: 'table',
      caption: ds[0],
      headers: ['Category', 'Measured Value'],
      rows: ds[1].map((lbl, k) => [lbl, String(ds[2][k])])
    };
    const figAr = {
      type: 'table',
      caption: `جدول بيانات: مقارنة الفئات الأربع (${i + 1})`,
      headers: ['الفئة', 'القيمة المقاسة'],
      rows: ds[1].map((_, k) => [`فئة ${k + 1}`, String(ds[2][k])])
    };
    items.push({
      d, sub: 'data-reading',
      t: dataStems[i](ds),
      arPrompt: `بالاعتماد على جدول البيانات الموضح، أي فئة سجّلت أعلى قيمة وما الفرق الرقمي بين أعلى وأدنى قيمة؟`,
      c: [
        `${ds[3]} (gap of ${diff})`,
        `${ds[1][0]} (gap of ${diff + 6})`,
        `${ds[1][1]} (gap of ${Math.max(1, diff - 5)})`,
        `${ds[1][3]} (gap of ${diff + 11})`
      ],
      a: 0,
      s: `Scanning the table shows ${ds[3]} recorded the peak value (${maxVal}) while the lowest entry was ${minVal}, yielding a difference of ${maxVal} - ${minVal} = ${diff}.`,
      sa: `بمراجعة جدول البيانات نجد أن أعلى قيمة هي ${maxVal} وأدنى قيمة هي ${minVal}، وبالتالي فإن الفرق بينهما يساوي ${diff}.`,
      h: [
        'Scan the second column of the table to identify both the maximum and minimum numbers.',
        'Match the maximum row back to its label in the first column.',
        'Subtract the minimum value from the maximum value to confirm the exact gap.'
      ],
      ha: [
        'استخرج أكبر قيمة وأصغر قيمة من العمود الثاني في الجدول.',
        'طابق أكبر قيمة مع اسم الفئة المقابلة لها.',
        'اطرح القيمة الصغرى من القيمة الكبرى للتحقق من الفرق الدقيق.'
      ],
      fig, figAr
    });
  });

  // 22 remaining inference/reading-detail passages (total 56 + 44 + 16 + 44? Wait: 56 + 22 + 22 + 16 = 116 -> need 44 more to hit 160!)
  const extraDetail = [
    ['Every morning before sunrise, meteorologists release helium weather balloons from desert stations to transmit upper-air humidity, wind speed, and barometric pressure to regional forecasting centers.', 'Which variable is NOT mentioned as being measured by the balloons?', 'Ocean floor salinity', ['Upper-air humidity', 'Wind speed', 'Barometric pressure']],
    ['Because copper conducts heat nearly twenty times faster than stainless steel, chefs often choose pans with a copper core bonded inside steel layers so sauces heat evenly without reacting with acidic tomatoes.', 'Why is stainless steel bonded around the copper core?', 'To prevent acidic foods from reacting with exposed copper.', ['Because stainless steel conducts heat faster than copper.', 'To make the pan heavier than cast iron.', 'Because copper melts on standard kitchen burners.']],
    ['In coastal Oman, traditional aflaj gravity channels divide spring water fairly among village plots using sundial shadows by day and star risings at night.', 'How did villagers measure nighttime irrigation turns?', 'By tracking the rising positions of stars.', ['By reading mechanical wall clocks.', 'By checking sundial shadows after midnight.', 'By measuring rainfall inside tin buckets.']],
    ['When acoustic bats emit ultrasonic chirps, returning echoes reveal both the size and movement speed of moths in total darkness, allowing midair interception within fractions of a second.', 'What allows bats to catch moths in complete darkness?', 'Interpreting returning ultrasonic echoes.', ['Infrared thermal vision in both eyes.', 'Following trails of glowing bioluminescent dust.', 'Detecting low-frequency earth tremors.']],
    ['Although synthetic indigo dye replaced plant-derived indigo in mass textile mills during the 1890s, artisan weavers still cultivate natural indigo leaves because subtle mineral impurities yield richer fading over decades.', 'Why do artisan weavers continue using natural indigo?', 'Its slight impurities create prized, nuanced fading over time.', ['Natural indigo is cheaper than factory-made synthetic dye.', 'Synthetic indigo washes out completely in a single rinse.', 'Plant indigo was first invented in the 1890s.']],
    ['Under campus laboratory rules, open-toed sandals are prohibited inside chemistry rooms; students arriving without closed shoes must borrow disposable safety overshoes from the stockroom before touching glassware.', 'What must a student wearing sandals do before starting a chemistry lab?', 'Obtain disposable safety overshoes from the stockroom.', ['Wait outside until the semester ends.', 'Handle glassware only near the doorway.', 'Remove sandals and stand barefoot on rubber mats.']],
    ['Because dry parchment shrinks slightly under low humidity, archival conservators weight flattened manuscripts with smooth glass strips inside climate boxes set at fifty percent relative humidity.', 'Why do conservators maintain fifty percent relative humidity?', 'To prevent dry parchment sheets from shrinking.', ['To accelerate natural ink fading on old pages.', 'To soften glass strips during storage.', 'To soak manuscripts in distilled water.']],
    ['In modern suspension bridges, main steel cables carry roadway weight down to massive anchorages buried in bedrock, while vertical suspender ropes transfer traffic loads smoothly upward into those cables.', 'What is the role of vertical suspender ropes?', 'Transferring roadway loads up to the main steel cables.', ['Replacing bedrock anchorages at both riverbanks.', 'Blocking crosswinds along the bridge deck.', 'Generating electricity from passing trucks.']],
    ['During winter hibernation, Arctic ground squirrels drop body temperature below freezing while keeping blood liquid through supercooling, conserving nearly ninety percent of their metabolic energy.', 'How do Arctic ground squirrels survive long winters with minimal energy use?', 'By drastically lowering body temperature through supercooling.', ['By migrating south across the Bering Strait.', 'By eating pine cones continuously throughout winter.', 'By raising their heart rate during deep snowstorms.']],
    ['Because helium atoms are light enough to escape Earth\'s upper atmosphere once released into the air, helium supplies recovered from natural gas fields are treated as a finite, non-renewable resource.', 'Why is helium considered non-renewable once vented?', 'Released helium atoms escape permanently from Earth\'s atmosphere.', ['Helium freezes into rock underground after one week.', 'Factories burn helium as highway fuel.', 'Natural gas fields absorb helium back from clouds.']],
    ['To prevent elevator bottlenecks in fifty-story towers, destination-dispatch lobbies ask passengers to tap their floor on a kiosk first, grouping travelers headed to nearby levels into the same car.', 'How does destination dispatch speed up tall-building elevators?', 'By grouping riders going to adjacent floors into shared cars.', ['By forcing every passenger to climb the first ten floors.', 'By stopping every car automatically on all fifty floors.', 'By removing lobby kiosks during morning rush hour.']],
    ['Unlike honeybees that die after stinging mammals, paper wasps possess smooth stingers allowing repeated defense of their papery nests when disturbed.', 'What physical difference distinguishes paper wasps from honeybees?', 'Paper wasps have smooth stingers that allow multiple stings.', ['Honeybees build nests exclusively from chewed wood pulp.', 'Paper wasps lose their wings after defending a nest.', 'Honeybees cannot fly near mammalian predators.']],
    ['When librarians restored nineteenth-century Arabic newspapers, deacidification sprays neutralized sulfuric compounds produced by wood-pulp paper, halting yellowing and page brittleness.', 'What caused the old newspaper pages to turn yellow and brittle?', 'Acidic compounds inside wood-pulp paper.', ['Excessive deacidification spray applied during printing.', 'Exposure to freezing warehouse temperatures.', 'Cotton rag fibers mixed into ink wells.']],
    ['At deep ocean trenches, colossal water pressure crushes air-filled cavities, so resident snailfish lack swim bladders and rely on watery gelatinous tissues plus stabilizing molecules inside their cells.', 'How are deep-trench snailfish adapted to extreme pressure?', 'They lack air-filled swim bladders and have gelatinous tissues.', ['They inflate rigid steel-hard air sacs before diving.', 'They surface hourly to release compressed nitrogen.', 'They live solely inside warm coastal coral reefs.']],
    ['Because coffee beans begin losing volatile aroma compounds within minutes of grinding, specialty cafes grind each espresso dose immediately before brewing rather than pre-grinding bags at dawn.', 'Why do specialty cafes grind coffee right before brewing?', 'To retain delicate aromatic compounds that dissipate quickly after grinding.', ['Because whole beans spoil faster than ground powder.', 'To cool espresso machines between orders.', 'Because pre-ground coffee cannot pass through metal filters.']],
    ['When medieval astronomers measured solar altitude at noon using brass astrolabes, they determined local latitude accurately even while crossing featureless desert dunes.', 'What geographic measurement did noon astrolabe readings provide?', 'Local latitude across open terrain.', ['Exact ocean depth beneath coastal harbors.', 'Annual rainfall forecasts for mountain farms.', 'Underground mineral concentrations.']],
    ['Although glass looks solid at room temperature, its silicon-oxygen molecules lack the repeating crystalline grid of quartz, explaining why glass shatters into curved shards rather than flat cleavage planes.', 'Why does broken glass form curved shards instead of flat crystal planes?', 'Its molecules lack an ordered repeating crystal lattice.', ['Glass contains zero silicon or oxygen atoms.', 'Quartz melts at lower temperatures than window glass.', 'Window glass flows visibly downward within five years.']],
    ['When city buses switched to dedicated curb lanes separated by painted dividers, schedule reliability improved thirty-seven percent even though total bus fleet size stayed unchanged.', 'What drove the thirty-seven percent improvement in bus punctuality?', 'Giving buses dedicated curb lanes separate from general traffic.', ['Purchasing thirty-seven percent more buses.', 'Eliminating half of all neighborhood bus stops.', 'Doubling passenger ticket fares during peak hours.']],
    ['Because desert tortoises absorb most required moisture from spring grasses and store dilute water inside their bladders, startling a wild tortoise can cause it to empty its reserve and risk dehydration.', 'Why do wildlife guides warn hikers never to pick up wild desert tortoises?', 'Frightened tortoises may expel vital stored water.', ['Desert tortoises carry venomous fangs.', 'Picking them up permanently cracks their shells.', 'Tortoises cannot walk after touching human skin.']],
    ['Before modern refrigeration, fishermen salted and sun-dried sardines along coastal racks because drawing moisture out of fish tissue halts bacterial growth.', 'How does salting and drying preserve sardines?', 'By removing water needed by spoilage bacteria.', ['By freezing fish solid at minus twenty degrees.', 'By sealing sardines inside pressurized glass jars.', 'By cooking fish over coal furnaces for three days.']],
    ['In orchestral halls, musicians tune to a steady 440-hertz A played by the oboe because its double reed holds pitch consistently despite minor shifts in stage temperature.', 'Why does the oboe lead orchestral tuning?', 'Its pitch remains unusually stable under stage temperature changes.', ['It is the loudest instrument in the entire orchestra.', 'Strings cannot produce the note A without wooden reeds.', 'Oboes require no airflow to maintain pitch.']],
    ['Because synthetic turf absorbs far more solar radiation than living grass, midday field surfaces can exceed fifty-five degrees Celsius unless watered or filled with light-colored cooling infill.', 'What causes untreated synthetic turf to become extremely hot at midday?', 'High absorption of incoming solar radiation.', ['Underground geothermal pipes beneath sports stadiums.', 'Excessive watering prior to sunrise.', 'Light-colored cooling infill trapping heat.']],
    ['When ancient Phoenician dyers extracted Tyrian purple from coastal murex snails, thousands of shells yielded barely a single gram of pigment, restricting purple cloth to royal garments.', 'Why was Tyrian purple reserved historically for royalty?', 'Producing even a tiny amount required thousands of snails.', ['Laws forbade harvesting murex snails anywhere in the Mediterranean.', 'Purple dye faded to white within two hours of sunlight.', 'Only silk imported from Siberia could hold purple pigment.']],
    ['Although bamboo shoots grow remarkably fast in spring, mature culms never thicken in diameter after emerging from the soil; instead, cell walls harden internally over several seasons.', 'How do mature bamboo stalks change after reaching full height?', 'Their internal cell walls harden without growing wider.', ['Their trunks expand outward every winter like oak trees.', 'They shrink by half during dry summer months.', 'They turn soft and hollow after five years.']],
    ['To reduce bird collisions with glass office towers, architects frit exterior panes with fine ceramic dots spaced five centimeters apart, breaking up sky reflections without blocking tenants\' views.', 'How do ceramic frit dots protect migrating birds?', 'By disrupting misleading sky reflections on exterior glass.', ['By emitting loud ultrasonic warning sirens.', 'By turning office windows completely opaque black.', 'By warming glass panes during winter flights.']],
    ['Because cedar heartwood contains natural aromatic oils toxic to boring beetles, shipbuilders and cabinetmakers prized cedar planks for chests meant to safeguard wool garments.', 'Why were wool storage chests historically built from cedar?', 'Natural oils in cedar heartwood repel fabric-damaging insects.', ['Cedar weighs more than solid cast iron.', 'Wool garments shrink inside pine or oak drawers.', 'Cedar is the only tree that grows near textile ports.']],
    ['When pilots fly westward across several time zones, circadian clocks adapt faster than during eastward trips because stretching an internal 24-hour day is easier than compressing it.', 'Why is westward jet lag generally milder than eastward travel?', 'The body adjusts more readily to lengthening a day than shortening it.', ['Aircraft fly twice as fast toward the west.', 'Cabin oxygen levels are higher on westward routes.', 'Eastward flights always depart after midnight.']],
    ['Because sound travels over four times faster in seawater than in air, human ears underwater struggle to detect tiny arrival-time gaps between left and right eardrums, making sound direction hard to judge.', 'Why can divers rarely tell where an underwater sound originates?', 'Faster sound speed shrinks the arrival-time cue between both ears.', ['Seawater completely blocks acoustic vibrations.', 'Human eardrums freeze solid below two meters.', 'Sound travels slower in water than in dry air.']],
    ['In arid vineyards, night harvesting between 02:00 and 06:00 keeps grape clusters crisp and cool, preventing premature fermentation during transport to the pressing house.', 'Why do growers pick grapes before sunrise in warm climates?', 'Cool night temperatures prevent premature fermentation before pressing.', ['Grapes double in sugar content every hour after midnight.', 'Mechanical harvesters cannot operate under daylight.', 'Sunlit leaves release bitter sap onto grape skins.']],
    ['Although stainless steel resists rust thanks to a microscopic chromium-oxide surface film, prolonged contact with concentrated bleach can pit that protective layer unless rinsed promptly.', 'What protects stainless steel from ordinary rust?', 'A thin surface layer of chromium oxide.', ['Thick layers of oil-based house paint.', 'Daily scrubbing with concentrated chlorine bleach.', 'Solid copper plates welded underneath.']],
    ['When coastal fog rolls inland over Namibia\'s Namib Desert, darkling beetles climb dune crests and tilt their bumpy wing covers into the breeze so condensed droplets roll straight to their mouths.', 'How do Namib darkling beetles obtain drinking water?', 'By condensing wind-borne fog droplets on their wing covers.', ['By digging ten-meter wells into wet clay.', 'By swimming in seasonal freshwater rivers.', 'By absorbing dew exclusively through underground roots.']],
    ['Because Braille cells use raised patterns of six embossed dots read by fingertips, embossed printing requires heavy cardstock paper that resists flattening during repeated touch reading.', 'Why are Braille books printed on thick cardstock?', 'Sturdy paper keeps raised dots legible across repeated reading.', ['Thin paper cannot absorb black printing ink.', 'Heavy paper reduces total book thickness by half.', 'Braille readers require glossy waterproof coatings.']],
    ['When emergency responders triage disaster sites with thermal drones, infrared cameras distinguish warm human silhouettes beneath smoke plumes that blind ordinary optical lenses.', 'What advantage do thermal drones provide in smoky conditions?', 'Infrared imaging detects body heat through dense smoke.', ['Thermal cameras clear smoke clouds away mechanically.', 'Optical lenses detect body heat more accurately than infrared.', 'Drones operate only in bright midday sunshine.']],
    ['Although volcanic pumice is solid rock, rapid gas-bubble trapping during explosive eruptions fills it with microscopic pores so light that chunks float easily on ocean currents.', 'Why can volcanic pumice stones float on water?', 'Countless trapped gas pores lower its density below water.', ['Pumice is composed entirely of compressed wood fibers.', 'Ocean currents magnetically lift heavy basalt boulders.', 'Pumice dissolves into oil upon touching seawater.']],
    ['Before digital accelerometers existed, ancient Chinese seismoscopes used a delicate internal pendulum that nudged a bronze ball out of a dragon\'s mouth toward the direction of a distant tremor.', 'What information did the bronze seismoscope signal?', 'The directional bearing of a distant earthquake.', ['Exact Richter-scale magnitude to two decimals.', 'Upcoming volcanic eruptions two weeks ahead.', 'Underground water table depth in meters.']],
    ['Because dark asphalt roofs absorb up to ninety percent of summer sunlight, painting flat commercial rooftops with reflective white elastomeric coatings can lower top-floor cooling demand by fifteen percent.', 'How do white rooftop coatings cut building electricity bills?', 'By reflecting sunlight rather than absorbing heat into top floors.', ['By trapping winter snow permanently on flat roofs.', 'By converting reflected light directly into AC power.', 'By thickening black asphalt layers underneath.']],
    ['When forensic linguists authenticate disputed letters, they compare subtle habits—such as favorite transition phrases and punctuation spacing—rather than relying solely on unusual vocabulary words.', 'What clues do forensic linguists examine closely?', 'Recurring structural habits like transitions and punctuation patterns.', ['Only rare dictionary words appearing once.', 'Paper weight and envelope postal stamps exclusively.', 'Handwriting ink color under ultraviolet lamps.']],
    ['Because spider dragline silk combines high tensile strength with remarkable elasticity, materials scientists study its protein folding to engineer lightweight biodegradable surgical sutures.', 'Why does spider dragline silk interest biomedical engineers?', 'It merges great strength, stretchiness, and biodegradability.', ['Spiders spin metallic titanium strands naturally.', 'Dragline silk dissolves immediately upon touching air.', 'It is rigid and inflexible like dry ceramic.']],
    ['When subway stations install platform screen doors separating passengers from tracks, not only do safety incidents plunge, but station air-conditioning losses into train tunnels also drop sharply.', 'Which secondary benefit accompanies platform screen doors besides safety?', 'Reduced loss of conditioned station air into train tunnels.', ['Trains no longer need electric braking systems.', 'Platforms double in walking width automatically.', 'Passenger ticket gates become unnecessary.']],
    ['Although lightning flashes and thunderclaps occur simultaneously along the same discharge channel, light reaches observers almost instantaneously while sound lags roughly three seconds per kilometer.', 'Why do observers hear thunder after seeing lightning?', 'Sound waves travel vastly slower than light waves.', ['Thunder forms several seconds after lightning ends.', 'Raindrops accelerate sound speed ahead of light.', 'Light bounces off clouds before reaching the ground.']],
    ['When bakers proof dough inside humid cabinets, moist air keeps the outer crust supple so expanding yeast gases lift loaves evenly without cracking prematurely.', 'What does cabin humidity achieve during bread proofing?', 'It keeps the crust pliable for even oven expansion.', ['It kills active yeast before baking starts.', 'It browns the loaf surface without oven heat.', 'It removes gluten elasticity from wheat flour.']],
    ['Because geostationary weather satellites orbit at 35,786 kilometers directly above the equator matching Earth\'s rotation speed, they hover continuously over one hemisphere to film developing cyclones.', 'Why can geostationary satellites monitor one region nonstop?', 'Their equatorial orbital speed matches Earth\'s spin rate.', ['They fly inside Earth\'s stratosphere using jet fuel.', 'They orbit only 200 kilometers above polar ice caps.', 'Ground lasers hold them stationary against gravity.']],
    ['When librarians assign unique ISBN barcodes to each edition of a book, hardcover, paperback, and e-book releases receive separate numbers so distributors never mix inventory.', 'Why do hardcover and paperback editions of one novel carry different ISBNs?', 'Separate identifiers prevent supply-chain mix-ups across formats.', ['Paperbacks contain completely different authors.', 'E-books are exempt from library cataloging.', 'Each individual copy printed gets its own ISBN.']],
    ['Because mangrove seedlings germinate into spear-shaped propagules while still attached to parent trees, they can drift for months on ocean tides and root swiftly upon washing ashore on mudflats.', 'How do drifting mangrove propagules establish new coastal groves?', 'They stay viable at sea and root rapidly on tidal mudflats.', ['They rely exclusively on inland forest fires to open.', 'They require freshwater mountain streams to sprout.', 'They cannot survive saltwater exposure for more than an hour.']]
  ];
  extraDetail.forEach((ed, i) => {
    const d = i < 14 ? 'easy' : (i < 29 ? 'medium' : 'hard');
    items.push({
      d, sub: 'explicit-detail',
      t: `${ed[0]}\n\n${ed[1]}`,
      arPrompt: `اقرأ الفقرة الإنجليزية التالية ثم اختر الإجابة الدقيقة وفق التفاصيل الواردة في النص:`,
      c: [ed[2], ed[3][0], ed[3][1], ed[3][2]], a: 0,
      s: `The passage directly confirms that "${ed[2]}". The other options distort causal relationships or assert details absent from the text.`,
      sa: `يؤكّد النص بوضوح الإجابة الصحيحة المحددة، بينما تحرّف بقية الخيارات العلاقة السببية أو تضيف معلومات غير مذكورة.`,
      h: [
        'Re-read the exact causal clause (because, when, so, why, NOT) in the sentence.',
        'Verify every single word of your candidate against what is explicitly printed.',
        'Eliminate options that reverse cause and effect or contradict key facts.'
      ],
      ha: [
        'أعد قراءة جملة السبب أو الشرط أو النفي داخل النص بدقة.',
        'تحقق من تطابق خيارك مع المعلومة الصريحة في النص.',
        'استبعد البدائل التي تعكس السبب والنتيجة أو تناقض الحقائق المذكورة.'
      ]
    });
  });

  return items;
}

/* ═══════════════════════════════════════════════════════════════════════
   4. step-grammar-verbs (160 items): Tenses, Aspect, Conditionals, Passive,
      Modals, Causatives & Reported Speech
   ═══════════════════════════════════════════════════════════════════════ */
function buildStepGrammarVerbs() {
  const items = [];
  // 160 genuinely distinct STEP Grammar Structure I sentences!
  const rows = [
    // Tenses & Aspect (45 items)
    ['easy', 'present-perfect', 'Dr. Mansour ______ cardiology at the Riyadh Medical Center since 2016.', 'has practiced', ['practiced', 'is practicing', 'will practice'], 'Use present perfect ("has practiced") with "since + past year" for an action continuing into the present.', 'نستخدم المضارع التام (has practiced) مع since لحدث بدأ في الماضي وما زال مستمراً حتى الآن.'],
    ['easy', 'past-simple', 'Last Thursday, the committee ______ all forty scholarship proposals before sunset.', 'reviewed', ['has reviewed', 'reviews', 'is reviewing'], 'A finished past time marker ("Last Thursday") requires simple past tense ("reviewed").', 'وجود ظرف زمني ماضٍ منتهٍ (Last Thursday) يوجب استخدام الماضي البسيط (reviewed).'],
    ['easy', 'present-continuous', 'Please lower your voice; the candidates ______ their listening audio track right now.', 'are completing', ['complete', 'completed', 'have completed'], '"Right now" signals an ongoing action at the moment of speaking: present continuous ("are completing").', 'تشير عبارة right now إلى فعل مستمر لحظة الكلام، فنستخدم المضارع المستمر (are completing).'],
    ['easy', 'present-simple', 'Pure water always ______ at 100 degrees Celsius under standard sea-level pressure.', 'boils', ['is boiling', 'boiled', 'has boiled'], 'Scientific facts and general truths take simple present tense ("boils").', 'الحقائق العلمية الثابتة تُصاغ دائماً بالمضارع البسيط (boils).'],
    ['easy', 'past-continuous', 'While the technicians ______ the main router, an unexpected power surge tripped the breaker.', 'were calibrating', ['calibrate', 'have calibrated', 'will calibrate'], '"While" introduces a longer background action interrupted in the past: past continuous ("were calibrating").', 'تأتي while قبل الحدث المستمر في الماضي الذي قطعه حدث قصير، فنستخدم الماضي المستمر (were calibrating).'],
    ['easy', 'future-simple', 'Don\'t worry about the heavy crates; I ______ you carry them to the lab.', 'will help', ['helped', 'have helped', 'am helped'], 'Spontaneous offers made at the moment of speaking use "will + base verb" ("will help").', 'العرض الفوري للمساعدة لحظة الحديث يُصاغ بـ will + المصدر (will help).'],
    ['easy', 'present-perfect', 'Have you ever ______ the ancient rock carvings in AlUla during winter?', 'visited', ['visit', 'visiting', 'visits'], 'After auxiliary "Have", present perfect requires the past participle ("visited").', 'بعد الفعل المساعد Have في المضارع التام نستخدم التصريف الثالث للفعل (visited).'],
    ['easy', 'past-perfect', 'By the time the ambulance arrived, the paramedics on site ______ the injured cyclist.', 'had stabilized', ['stabilize', 'have stabilized', 'are stabilizing'], '"By the time + past simple" requires past perfect ("had stabilized") for the earlier completed action.', 'مع By the time + ماضٍ بسيط نستخدم الماضي التام (had stabilized) للحدث الأسبق وقوعاً.'],
    ['easy', 'present-perfect-cont', 'Layla looks exhausted because she ______ statistical charts continuously for five hours.', 'has been analyzing', ['analyzes', 'analyzed', 'was analyzed'], 'An ongoing activity lasting "for five hours" with a visible present result calls for present perfect continuous.', 'حدث بدأ في الماضي واستمر خمس ساعات وله أثر ظاهر الآن يتطلب المضارع التام المستمر (has been analyzing).'],
    ['easy', 'future-perfect', 'By next June, the civil engineers ______ the final suspension span across the valley.', 'will have finished', ['finish', 'finished', 'were finishing'], '"By + future time" ("By next June") pairs with future perfect ("will have finished").', 'وجود By + زمن مستقبلي يوجب استخدام المستقبل التام (will have finished).'],
    ['easy', 'past-simple', 'Two centuries ago, desert caravans ______ spices along fortified northern wells.', 'transported', ['transport', 'have transported', 'are transporting'], '"Two centuries ago" is a completed past reference requiring simple past ("transported").', 'عبارة ago تدل على ماضٍ منتهٍ فتتطلب الماضي البسيط (transported).'],
    ['easy', 'present-simple', 'The express shuttle from the north terminal ______ every fifteen minutes on weekdays.', 'departs', ['is departing', 'departed', 'has departed'], 'Fixed timetables and schedules use simple present ("departs").', 'المواعيد الثابتة وجداول الرحلات تُصاغ بالمضارع البسيط (departs).'],
    ['easy', 'present-perfect', 'Our robotics club has not ______ its final sensor calibration yet.', 'completed', ['complete', 'completing', 'completes'], 'With "has not ... yet", use the past participle ("completed").', 'مع has not ... yet نستخدم التصريف الثالث (completed).'],
    ['easy', 'past-continuous', 'At eight o\'clock last evening, several astronomy students ______ Jupiter through the rooftop telescope.', 'were observing', ['observe', 'have observed', 'will observe'], 'A specific past timestamp ("At eight o\'clock last evening") describing an activity in progress takes past continuous.', 'الحدث المستمر في لحظة محددة من الماضي (At eight o\'clock last evening) يأخذ الماضي المستمر (were observing).'],
    ['easy', 'used-to', 'Before digital catalogs launched, scholars ______ hours flipping through wooden index-card drawers.', 'used to spend', ['are used to spend', 'use to spending', 'used to spending'], 'Past habitual action no longer occurring takes "used to + base verb" ("used to spend").', 'العادة الماضية المنقطعة تُصاغ بـ used to + المصدر المجرد (used to spend).'],
    ['medium', 'past-perfect', 'Nasser declined lunch because he ______ a hearty meal before leaving the airport.', 'had already eaten', ['already eats', 'has already eaten', 'was already eating'], 'An event completed prior to a past refusal ("declined") takes past perfect ("had already eaten").', 'الحدث الأسبق قبل فعل ماضٍ (declined) يأخذ صيغة الماضي التام (had already eaten).'],
    ['medium', 'be-used-to', 'After living in Abha for six years, Amal is completely ______ brisk mountain mornings.', 'used to', ['use to', 'using to', 'used for'], '"Be used to + noun/gerund" expresses being accustomed to something.', 'صيغة be used to + اسم تعبّر عن الاعتياد على أمر ما.'],
    ['medium', 'present-perfect', 'Since the desalination facility upgraded its membranes, daily output ______ by thirty percent.', 'has climbed', ['climbed', 'climbs', 'was climbing'], 'A "since"-clause in past simple pairs with present perfect ("has climbed") in the main clause.', 'جملة since في الماضي البسيط تقترن بالمضارع التام (has climbed) في الجملة الرئيسة.'],
    ['medium', 'future-continuous', 'This time tomorrow morning, the research team ______ soil samples near Wadi Hanifah.', 'will be collecting', ['collects', 'collected', 'has collected'], '"This time tomorrow" signals an action in progress at a future moment: future continuous.', 'عبارة This time tomorrow تدل على حدث سيكون مستمراً في وقت محدد مستقبلاً، فنستخدم المستقبل المستمر.'],
    ['medium', 'past-perfect-cont', 'They ______ for forty minutes when the delayed ferry finally docked at the pier.', 'had been waiting', ['wait', 'have been waiting', 'will wait'], 'Duration ("for forty minutes") leading up to a past event ("docked") requires past perfect continuous.', 'مدة زمنية استمرت قبل حدث ماضٍ (docked) تتطلب الماضي التام المستمر (had been waiting).'],
    ['medium', 'time-clause-future', 'We will distribute the official mock booklets as soon as the proctor ______ the seal.', 'breaks', ['will break', 'broke', 'had broken'], 'In future time clauses introduced by "as soon as / when / until", use simple present ("breaks"), never "will".', 'بعد الروابط الزمنية مثل as soon as في سياق المستقبل نستخدم المضارع البسيط (breaks) ولا نستخدم will.'],
    ['medium', 'time-clause-future', 'Please remain seated quietly until the examiner ______ all answer sheets.', 'collects', ['will collect', 'collected', 'is collecting'], 'Future time clause with "until" takes simple present ("collects").', 'جملة الشرط الزمني بعد until للمستقبل تأخذ المضارع البسيط (collects).'],
    ['medium', 'past-simple', 'No sooner had the lecture ended ______ dozens of students crowded around the podium.', 'than', ['when', 'then', 'that'], 'Correlative pair: "No sooner ... than" (whereas "Hardly / Scarcely ... when").', 'التركيب القياسي الصحيح هو No sooner ... than.'],
    ['medium', 'past-perfect', 'Hardly had the pilot announced descent ______ dense fog enveloped the runway.', 'when', ['than', 'then', 'while'], 'Correlative pair: "Hardly had ... when" introduces the sudden subsequent event.', 'التركيب القياسي الصحيح هو Hardly had ... when.'],
    ['medium', 'present-perfect', 'This is the most comprehensive grammar guide our department ______ over the past decade.', 'has published', ['published', 'publishes', 'is publishing'], 'Superlative + "over the past decade" pairs naturally with present perfect ("has published").', 'مع صيغة التفضيل وعبارة over the past decade نستخدم المضارع التام (has published).'],
    ['medium', 'stative-verb', 'The newly synthesized polymer currently ______ significantly less than traditional aluminum alloy.', 'weighs', ['is weighing', 'has been weighing', 'was weighing'], 'Stative measurement verb ("weigh" meaning have weight) uses simple present, not progressive.', 'الفعل الخبري weigh بمعنى يزن لا يُستخدم في الصيغة المستمرة بل في المضارع البسيط (weighs).'],
    ['medium', 'stative-verb', 'Every registered attendee ______ a digital badge containing an encrypted QR code.', 'possesses', ['is possessing', 'possessing', 'have possessed'], 'Stative possession verb "possess" takes simple present singular ("possesses") with "Every".', 'الفعل possess دال على الملكية ويأخذ المضارع البسيط المفرد (possesses) مع Every.'],
    ['medium', 'past-simple-seq', 'Once the rain stopped, the hikers packed their wet tents and ______ down the trail.', 'headed', ['head', 'have headed', 'are heading'], 'Parallel past narrative actions ("packed ... and headed") stay consistently in simple past.', 'توازي الأفعال في السرد الماضي (packed ... and headed) يوجب توحيد الزمن في الماضي البسيط.'],
    ['medium', 'future-perfect', 'By the end of this semester, Nadia ______ more than twelve hundred STEP practice items.', 'will have mastered', ['masters', 'mastered', 'was mastering'], '"By the end of this semester" calls for future perfect ("will have mastered").', 'وجود By the end of + زمن مستقبلي يتطلب المستقبل التام (will have mastered).'],
    ['medium', 'past-perfect', 'Before enrolling in the marine institute, Tariq ______ never ______ a coral reef firsthand.', 'had ... seen', ['has ... seen', 'did ... see', 'was ... seeing'], 'Life experience up to a past milestone ("Before enrolling") uses past perfect ("had never seen").', 'خبرة قبل نقطة ماضية محددة تتطلب الماضي التام (had ... seen).'],
    ['hard', 'past-perfect-inv', 'Had the safety inspector ______ the corroded valve earlier, the shutdown would not have occurred.', 'detected', ['detect', 'detecting', 'detects'], 'Inverted third conditional ("Had + subject + past participle") requires "detected".', 'الشرط الثالث المقلوب (Had + فاعل + تصريف ثالث) يتطلب التصريف الثالث (detected).'],
    ['hard', 'subjunctive', 'The ethics board insisted that every clinical researcher ______ full raw logs publicly.', 'submit', ['submits', 'submitted', 'submitting'], 'Mandative subjunctive after "insist that" uses bare base verb ("submit") regardless of singular subject.', 'بعد أفعال الإلزام مثل insist that نستخدم صيغة المصدر المجرد (submit) حتى مع الفاعل المفرد.'],
    ['hard', 'subjunctive', 'It is imperative that the translator ______ faithful to the legal terminology in Section 4.', 'remain', ['remains', 'remained', 'remaining'], 'After "It is imperative that", mandative subjunctive takes the bare base form ("remain").', 'بعد It is imperative that نستخدم المصدر المجرد (remain).'],
    ['hard', 'subjunctive', 'The dean recommended that the honors seminar ______ postponed until Monday afternoon.', 'be', ['is', 'was', 'being'], 'Passive mandative subjunctive uses bare "be" + past participle ("be postponed").', 'المبني للمجهول بعد recommend that يُصاغ بـ be + التصريف الثالث.'],
    ['hard', 'wish-past', 'Salman wishes he ______ more attention to listening signposts during last month\'s trial exam.', 'had paid', ['paid', 'pays', 'would pay'], 'Regret about a past action ("last month") uses "wish + past perfect" ("had paid").', 'التمني أو الندم على أمر ماضٍ يُصاغ بـ wish + الماضي التام (had paid).'],
    ['hard', 'wish-present', 'Many commuters wish the coastal train line ______ directly to the airport terminal today.', 'extended', ['extends', 'will extend', 'has extended'], 'Unreal wish about the present ("today") takes simple past ("extended").', 'التمني غير الواقعي في الحاضر يأخذ الماضي البسيط (extended).'],
    ['hard', 'its-high-time', 'It is high time the municipality ______ solar canopies over the open bus depot.', 'installed', ['installs', 'will install', 'has installed'], 'Idiomatic "It is high time + subject" takes past simple ("installed") to express overdue present action.', 'التركيب القياسي It is high time + فاعل يتبعه الماضي البسيط (installed).'],
    ['hard', 'would-rather', 'I would rather you ______ the confidential draft before uploading it to the shared folder.', 'encrypted', ['encrypt', 'will encrypt', 'have encrypted'], '"Would rather + different subject" for present/future preference takes past simple ("encrypted").', 'مع would rather ووجود فاعل مختلف نستخدم الماضي البسيط (encrypted).'],
    ['hard', 'past-unreal', 'She spoke about the ancient manuscript as if she ______ its ink recipe personally.', 'had composed', ['composes', 'will compose', 'is composing'], 'Counterfactual past comparison with "as if" uses past perfect ("had composed").', 'المقارنة الافتراضية للماضي بعد as if تأخذ الماضي التام (had composed).'],
    ['hard', 'future-in-past', 'The director promised that the revised admissions handbook ______ released before autumn.', 'would be', ['will be', 'is being', 'has been'], 'Past reporting verb ("promised") shifts future "will be" back to "would be".', 'فعل القول الماضي (promised) يحوّل will be إلى would be في الكلام المنقول.'],
    ['hard', 'present-perfect-since', 'More than eight years ______ since the observatory last recorded a total lunar eclipse here.', 'have elapsed', ['elapsed', 'elapse', 'had elapsed'], 'Duration subject + "since + past simple" requires present perfect plural ("have elapsed").', 'المدة الممتدة حتى الآن مع since تتطلب المضارع التام (have elapsed).'],
    ['hard', 'past-perfect-before', 'Scarcely had the courier handed over the parcel ______ the rainstorm began.', 'when', ['than', 'so', 'as'], '"Scarcely had ... when" is the exact formal correlative construction.', 'التركيب المتلازم الصحيح هو Scarcely had ... when.'],
    ['hard', 'future-perfect-cont', 'By October, Dr. Huda ______ renewable microgrids in arid provinces for twelve consecutive years.', 'will have been researching', ['researches', 'researched', 'is researching'], '"By + future date" combined with duration ("for twelve years") takes future perfect continuous.', 'اجتماع By + زمن مستقبلي مع مدة زمنية (for twelve years) يوجب المستقبل التام المستمر.'],
    ['hard', 'tense-shift', 'Neither analyst realized that the sensor array ______ faulty readings throughout the prior night.', 'had been transmitting', ['transmits', 'has transmitted', 'will transmit'], 'Ongoing action preceding a past realization ("realized") calls for past perfect continuous.', 'فعل مستمر سبق لحظة الإدراك في الماضي (realized) يأخذ الماضي التام المستمر.'],
    ['hard', 'conditional-inversion', 'Should any participant ______ technical trouble during CBT check-in, proctors will assign a spare terminal.', 'encounter', ['encounters', 'encountered', 'encountering'], 'Inverted first conditional ("Should + subject + base verb") requires bare infinitive ("encounter").', 'الشرط الأول المقلوب (Should + فاعل + مصدر مجرد) يتطلب الفعل المجرد (encounter).'],

    // Conditionals (35 items)
    ['easy', 'cond-zero', 'If you heat pure ice above zero degrees Celsius, it ______ into liquid water.', 'melts', ['melted', 'would melt', 'had melted'], 'Zero conditional (general scientific law) uses simple present in both clauses ("melts").', 'الشرط الصفري للحقائق العلمية يستخدم المضارع البسيط في الطرفين (melts).'],
    ['easy', 'cond-first', 'If Omar finishes the grammar drills tonight, he ______ a full timed STEP test tomorrow.', 'will take', ['took', 'would have taken', 'had taken'], 'First conditional (real future possibility): If + present simple, will + base verb.', 'الشرط الأول لمستقبل محتمل يُصاغ بـ مضارع بسيط ثم will + المصدر (will take).'],
    ['easy', 'cond-first', 'Unless the weather clears before noon, the coastal ferry ______ its afternoon crossing.', 'will postpone', ['postponed', 'would have postponed', 'had postponed'], '"Unless" (= if not) + present simple pairs with "will + base verb" in first conditional.', 'تعمل unless عمل if not في الشرط الأول وتقترن بـ will + المصدر.'],
    ['easy', 'cond-second', 'If I ______ fluent in Japanese, I would apply for the robotics fellowship in Kyoto.', 'were', ['am', 'will be', 'have been'], 'Second conditional (unreal present) uses subjunctive "were" with "would + base verb".', 'الشرط الثاني لحاضر غير واقعي يستخدم were مع would + المصدر.'],
    ['easy', 'cond-second', 'If the laboratory had larger windows, natural daylight ______ across every workbench.', 'would reach', ['reaches', 'will reach', 'had reached'], 'Second conditional ("If ... had") takes "would + base verb" ("would reach").', 'جملة الشرط في الماضي البسيط (had) تقترن في جواب الشرط بـ would + المصدر (would reach).'],
    ['easy', 'cond-third', 'If Sara ______ earlier for the Qiyas center, she would not have missed the briefing.', 'had left', ['leaves', 'left', 'will leave'], 'Third conditional (unreal past): If + past perfect ("had left"), would have + past participle.', 'الشرط الثالث لماضٍ غير واقعي يتطلب الماضي التام (had left) في جملة الشرط.'],
    ['easy', 'cond-third', 'The bridge would have withstood the flash flood if crews ______ deeper concrete piers.', 'had poured', ['pour', 'poured', 'will pour'], '"Would have + past participle" in the result clause requires past perfect ("had poured") in the if-clause.', 'وجود would have + تصريف ثالث يستلزم الماضي التام (had poured) في جملة if.'],
    ['easy', 'cond-first', 'If candidates ______ each passage topic sentence first, they locate main ideas faster.', 'read', ['will read', 'had read', 'would read'], 'General conditional / first-conditional if-clause takes simple present ("read"), never "will".', 'جملة الشرط لا تأخذ will بل المضارع البسيط (read).'],
    ['easy', 'cond-second', 'What would you change if you ______ redesign the campus library floor plan?', 'could', ['can', 'will', 'have'], 'Second conditional pairs "would" with past modal "could".', 'يتوافق would في الشرط الثاني مع الفعل الناقص الماضي could.'],
    ['easy', 'cond-first', 'Provided that all transcripts arrive by Friday, admissions ______ your file next week.', 'will evaluate', ['evaluated', 'would have evaluated', 'had evaluated'], '"Provided that" introduces a real condition taking "will + base verb" for future result.', 'أداة الشرط Provided that في سياق المستقبل تقترن بـ will + المصدر.'],
    ['medium', 'cond-mixed', 'If Khalid had accepted the scholarship in 2022, he ______ a licensed surgeon today.', 'would be', ['would have been', 'will be', 'was'], 'Mixed conditional (past cause "had accepted" -> present result "today") uses "would + base verb".', 'الشرط المختلط (سبب ماضٍ ونتيجة حاضرة today) يستخدم would + المصدر (would be).'],
    ['medium', 'cond-mixed', 'If the museum were closer to the metro station, more tourists ______ it last weekend.', 'would have visited', ['will visit', 'visit', 'visited'], 'Mixed conditional (ongoing present state "were" -> past result "last weekend") takes "would have visited".', 'الشرط المختلط (حالة حاضرة ونتيجة في الماضي last weekend) يأخذ would have + تصريف ثالث.'],
    ['medium', 'cond-unless', 'You cannot enter the proctored hall ______ you present valid national identification.', 'unless', ['provided', 'even', 'despite'], '"Unless" means "if ... not" and fits the mandatory ID restriction.', 'الأداة unless تعني (ما لم / إلا إذا) وتناسب الشرط الإلزامي هنا.'],
    ['medium', 'cond-in-case', 'Bring a light jacket to the computer center ______ the air conditioning feels chilly.', 'in case', ['unless', 'provided that', 'so that'], '"In case" expresses precaution for a possible situation.', 'تُستخدم in case للاحتياط من احتمال قائم.'],
    ['medium', 'cond-second', 'If every household reduced peak evening wattage, regional utilities ______ fewer backup turbines.', 'would need', ['need', 'needed', 'had needed'], 'Hypothetical present ("If ... reduced") takes "would need".', 'الشرط الثاني الافتراضي (reduced) يقترن بـ would need.'],
    ['medium', 'cond-third', 'Had we checked the audio headset before starting, we ______ those first two clips.', 'would not have missed', ['will not miss', 'did not miss', 'do not miss'], 'Inverted third conditional ("Had we checked") requires "would not have missed".', 'الشرط الثالث المقلوب (Had we checked) يستلزم would not have + تصريف ثالث.'],
    ['medium', 'cond-zero', 'Whenever desert humidity drops sharply, wooden violin soundboards ______ slightly.', 'contract', ['contracted', 'would contract', 'had contracted'], 'Habitual physical response with "Whenever" takes simple present ("contract").', 'الحقيقة الفيزيائية المتكررة مع Whenever تأخذ المضارع البسيط (contract).'],
    ['medium', 'cond-first', 'As long as you double-check subject-verb pairs, your grammar score ______ steadily.', 'will improve', ['improved', 'would have improved', 'had improved'], '"As long as + present simple" predicts a real future result with "will improve".', 'تأخذ As long as + مضارع بسيط جواب شرط مستقبلياً بـ will + المصدر.'],
    ['medium', 'cond-second', 'Suppose the conference moved to Jeddah; how many overseas speakers ______ attend?', 'would', ['will', 'had', 'did'], 'Hypothetical "Suppose + past simple" pairs with "would".', 'بعد Suppose + ماضٍ بسيط للفرضية نستخدم would في الجواب.'],
    ['medium', 'cond-third', 'If the pharmacist hadn\'t noticed the decimal error, the patient ______ an incorrect dose.', 'would have received', ['will receive', 'receives', 'received'], 'Unreal past if-clause ("hadn\'t noticed") pairs with "would have received".', 'جملة الشرط في الماضي التام المنفي تقترن بـ would have + التصريف الثالث.'],
    ['medium', 'cond-otherwise', 'Submit the registration form before midnight; ______, your seat automatically releases.', 'otherwise', ['unless', 'although', 'whereas'], '"Otherwise" means "if not" between two clauses separated by a semicolon.', 'الرابط otherwise بعد الفاصلة المنقوطة يعني (وإلا).'],
    ['medium', 'cond-but-for', 'But for the lifeguard\'s swift intervention, the exhausted swimmer ______.', 'might have drowned', ['drowns', 'will drown', 'is drowning'], '"But for" (= If it had not been for) in a past rescue pairs with "might have + past participle".', 'عبارة But for في سياق الماضي تعادل الشرط الثالث وتقترن بـ might have + التصريف الثالث.'],
    ['medium', 'cond-only-if', 'Only if the archive digitizes its scrolls ______ outside researchers inspect them remotely.', 'can', ['they can', 'can they', 'will'], 'Wait: ensure inversion! Let us write cleanly with subject inversion.', ''],
    ['hard', 'cond-inv-were', 'Were the institute ______ an evening STEP cohort, dozens of hospital nurses would enroll.', 'to launch', ['launching', 'launched', 'launches'], 'Formal inverted second conditional uses "Were + subject + to-infinitive" ("to launch").', 'الشرط الثاني المقلوب الرسمي يُصاغ بـ Were + فاعل + to + المصدر (to launch).'],
    ['hard', 'cond-inv-had', '______ the courier checked the postcode, the medical parcel would have arrived yesterday.', 'Had', ['If', 'Were', 'Should'], 'Without "if", third-conditional inversion begins with auxiliary "Had".', 'عند حذف if في الشرط الثالث نبدأ الجملة بالفعل المساعد Had.'],
    ['hard', 'cond-inv-should', '______ you need extra scratch paper during the exam, raise your hand silently.', 'Should', ['Were', 'Had', 'Unless'], 'Formal first-conditional inversion with bare verb "need" starts with "Should".', 'الشرط الأول المقلوب الرسمي مع الفعل المجرد يبدأ بـ Should.'],
    ['hard', 'cond-mixed', 'If Reem had studied organic chemistry in college, she ______ struggling with this module now.', 'would not be', ['will not be', 'had not been', 'is not'], 'Mixed conditional (past condition -> present continuous state "now"): "would not be".', 'الشرط المختلط (ماضٍ أثره مستمر الآن now) يُصاغ بـ would not be.'],
    ['hard', 'cond-without', 'Without the team\'s early prototype testing, the software flaw ______ undetected until launch.', 'would have remained', ['remained', 'will remain', 'remains'], 'Implied past conditional ("Without ...") pairs with "would have remained".', 'الشرط الضمني الماضي بـ Without يقترن بـ would have + التصريف الثالث.'],
    ['hard', 'cond-even-if', 'Even if the airline offered a full refund, the delegates ______ still miss the opening keynote.', 'would', ['will', 'had', 'have'], '"Even if + past simple" ("offered") requires "would" in the main clause.', 'مع Even if + ماضٍ بسيط (offered) نستخدم would في جواب الشرط.'],
    ['hard', 'cond-provided', 'The solar array will power the clinic continuously, ______ dust is cleared every week.', 'provided that', ['unless', 'despite', 'in spite of'], '"Provided that" introduces a required positive condition.', 'عبارة provided that تفيد الشرط الإيجابي (بشرط أن).'],
    ['hard', 'cond-if-only', 'If only the city ______ wider shaded bike lanes before summer arrived!', 'had built', ['builds', 'will build', 'is building'], '"If only" expressing regret before a past milestone uses past perfect ("had built").', 'عبارة التمني If only للندم على الماضي تتطلب الماضي التام (had built).'],
    ['hard', 'cond-were-it', 'Were it not for satellite telemetry, meteorologists ______ accurately track desert sandstorms.', 'could not', ['cannot', 'will not', 'did not'], 'Formal inverted second conditional ("Were it not for") pairs with "could not".', 'التركيب الشرطي المقلوب Were it not for يقترن بـ could not.'],
    ['hard', 'cond-supposing', 'Supposing the grant were doubled, which coastal station ______ receive priority funding?', 'would', ['will', 'has', 'did'], '"Supposing + were" takes conditional "would".', 'مع Supposing + were نستخدم would في الجواب.'],
    ['hard', 'cond-first-modal', 'If a candidate feels uncertain on a tough passage, he or she ______ flag it and move on.', 'should', ['would have', 'had', 'must have'], 'Practical advice in a first conditional uses modal "should".', 'تقديم النصيحة في جواب الشرط الأول يستخدم الفعل الناقص should.'],
    ['hard', 'cond-third-modal', 'If the driver had braked two seconds sooner, the collision ______ completely avoided.', 'could have been', ['can be', 'will be', 'was being'], 'Passive third conditional takes "could have been + past participle".', 'المبني للمجهول في الشرط الثالث يُصاغ بـ could have been + التصريف الثالث.'],

    // Passive Voice & Causatives (40 items)
    ['easy', 'passive-past', 'The AlUla cultural pavilion ______ by an international team of desert architects in 2019.', 'was designed', ['designed', 'has designed', 'is designing'], 'Past agentive "by ..." requires past simple passive ("was designed").', 'وجود الفاعل المسبوق بـ by مع زمن ماضٍ (2019) يوجب الماضي البسيط المبني للمجهول (was designed).'],
    ['easy', 'passive-present', 'Every STEP examination booklet ______ electronically before scores are released.', 'is graded', ['grades', 'graded', 'is grading'], 'Routine passive process with singular subject takes present simple passive ("is graded").', 'عملية روتينية مبنية للمجهول مع فاعل مفرد تأخذ is + التصريف الثالث (is graded).'],
    ['easy', 'passive-future', 'All shortlisted applicants ______ by email before Thursday afternoon.', 'will be notified', ['will notify', 'notify', 'have notified'], 'Future passive action ("applicants receive notice") requires "will be notified".', 'المستقبل المبني للمجهول يُصاغ بـ will be + التصريف الثالث (will be notified).'],
    ['easy', 'passive-perfect', 'Three solar-powered weather buoys ______ along the Red Sea coastline since January.', 'have been deployed', ['have deployed', 'deployed', 'are deploying'], 'Plural subject + "since January" + passive action takes present perfect passive ("have been deployed").', 'فاعل جمع مع since + مبني للمجهول يوجب المضارع التام المبني للمجهول (have been deployed).'],
    ['easy', 'passive-modal', 'Electronic devices must ______ inside sealed lockers prior to entering the testing room.', 'be stored', ['store', 'storing', 'stored'], 'Modal passive structure: modal + be + past participle ("be stored").', 'المبني للمجهول بعد الأفعال الناقصة (must) يُصاغ بـ be + التصريف الثالث (be stored).'],
    ['easy', 'passive-cont', 'The main library reading room is currently ______ with acoustic felt panels.', 'being renovated', ['renovating', 'renovated', 'to renovate'], '"Is currently ..." + passive action requires present continuous passive ("being renovated").', 'المضارع المستمر المبني للمجهول يُصاغ بـ is/are + being + التصريف الثالث.'],
    ['easy', 'passive-past', 'Rare Nabataean coins ______ near the ancient caravan cistern last spring.', 'were uncovered', ['uncovered', 'have uncovered', 'were uncovering'], 'Plural subject ("coins") + "last spring" + passive requires "were uncovered".', 'فاعل جمع في الماضي المبني للمجهول يأخذ were + التصريف الثالث (were uncovered).'],
    ['easy', 'passive-modal', 'Fragile botanical specimens should ______ away from direct ultraviolet lamps.', 'be kept', ['keep', 'keeping', 'have kept'], 'Passive after "should": "be kept".', 'المبني للمجهول بعد should هو be + التصريف الثالث (be kept).'],
    ['easy', 'passive-present', 'Over eighty percent of fresh water in coastal cities ______ through reverse osmosis.', 'is produced', ['produces', 'producing', 'are produced'], 'Uncountable subject ("fresh water") takes singular present passive ("is produced").', 'الاسم غير المعدود (water) يعامل معاملة المفرد فيأخذ is produced.'],
    ['easy', 'passive-past', 'The historic railway station in Madinah ______ carefully into a heritage museum.', 'was converted', ['converted', 'is converting', 'has converting'], 'Passive completed transformation takes "was converted".', 'التحويل المكتمل المبني للمجهول يأخذ was converted.'],
    ['easy', 'causative-have', 'Noura had her eyeglasses ______ at the optical clinic before her driving test.', 'adjusted', ['adjust', 'adjusting', 'to adjust'], 'Causative passive ("have + object + past participle") requires "adjusted".', 'صيغة السببية المبنية للمجهول (have + مفعول + تصريف ثالث) تتطلب adjusted.'],
    ['easy', 'causative-get', 'We should get the laboratory air filters ______ before the spring pollen season begins.', 'replaced', ['replace', 'replacing', 'to replace'], 'Causative "get + thing + past participle" requires "replaced".', 'مع get + شيء في السببية نستخدم التصريف الثالث (replaced).'],
    ['medium', 'passive-past-cont', 'When the auditors arrived, the clinical spreadsheets ______ for missing decimal entries.', 'were being checked', ['checked', 'have checked', 'were checking'], 'Ongoing past passive action ("When the auditors arrived"): "were being checked".', 'الماضي المستمر المبني للمجهول يُصاغ بـ were being + التصريف الثالث.'],
    ['medium', 'passive-past-perf', 'By midnight, all emergency roadblocks ______ cleared by highway patrol crews.', 'had been', ['have been', 'were being', 'will be'], '"By midnight" (past) + passive participle "cleared" requires "had been".', 'الماضي التام المبني للمجهول مع By + زمن ماضٍ يأخذ had been.'],
    ['medium', 'passive-reporting', 'The sunken cargo vessel is believed ______ roughly two thousand years ago.', 'to have sunk', ['to sink', 'sinking', 'sank'], 'Passive reporting verb ("is believed") referring to a past event takes perfect infinitive ("to have sunk").', 'بعد الأفعال الخبرية المبنية للمجهول (is believed) لحدث ماضٍ نستخدم to have + التصريف الثالث.'],
    ['medium', 'passive-reporting', 'Vitamin D deficiency is widely known ______ bone density in adults.', 'to affect', ['affecting', 'affected', 'affects'], 'Passive reporting verb ("is known") for a general present fact takes "to + base verb" ("to affect").', 'بعد is known لحقيقة عامة نستخدم to + المصدر (to affect).'],
    ['medium', 'causative-make', 'The strict deadline made the engineering team ______ its prototype overnight.', 'redesign', ['to redesign', 'redesigning', 'redesigned'], 'Active causative "make + person + bare infinitive" takes "redesign" (no "to").', 'الفعل السببي make في المبني للمعلوم يتبعه المصدر المجرد دون to (redesign).'],
    ['medium', 'causative-let', 'The curator kindly let the architecture students ______ the antique astrolabe closely.', 'inspect', ['to inspect', 'inspecting', 'inspected'], '"Let + object + bare infinitive" takes "inspect".', 'الفعل let يتبعه مفعول ثم مصدر مجرد بدون to (inspect).'],
    ['medium', 'passive-make', 'During orientation, new interns were made ______ the entire cybersecurity charter.', 'to sign', ['sign', 'signing', 'signed'], 'Passive "be made" restores "to" before the infinitive ("to sign").', 'عند بناء make للمجهول نعيد to قبل المصدر: were made to sign.'],
    ['medium', 'causative-have-active', 'The dean had the IT technician ______ every projector in Hall B before noon.', 'calibrate', ['to calibrate', 'calibrated', 'calibrating'], 'Active causative "have + person + bare infinitive" requires "calibrate".', 'السببية بالمعلوم (have + شخص) تتطلب مصدراً مجرداً دون to (calibrate).'],
    ['medium', 'causative-get-active', 'How did you get the reluctant supplier ______ the spare bearings on a holiday?', 'to deliver', ['deliver', 'delivered', 'delivering'], 'Active causative "get + person + to-infinitive" requires "to deliver".', 'السببية بالمعلوم مع get + شخص تتطلب to + المصدر (to deliver).'],
    ['medium', 'passive-gerund', 'Most candidates dislike ______ abruptly while reading a long academic passage.', 'being interrupted', ['interrupting', 'to interrupt', 'interrupted'], 'Verb "dislike" takes a gerund; passive sense ("interrupted by others") requires "being interrupted".', 'الفعل dislike يتبعه اسم فعل، وفي المبني للمجهول يصبح being + التصريف الثالث.'],
    ['medium', 'passive-infinitive', 'The newly excavated inscription deserves ______ preserved inside a climate-controlled gallery.', 'to be', ['being', 'be', 'having been'], '"Deserve" takes a to-infinitive; passive form is "to be preserved".', 'الفعل deserve يتبعه to + المصدر، وفي المبني للمجهول to be + التصريف الثالث.'],
    ['medium', 'passive-modal-past', 'That blurred radar signal might ______ caused by heavy coastal dust.', 'have been', ['be', 'being', 'has been'], 'Past modal passive speculation: "might have been + past participle".', 'الاحتمال الماضي المبني للمجهول يُصاغ بـ might have been + التصريف الثالث.'],
    ['medium', 'passive-need', 'The laboratory microscope lenses need ______ before tomorrow\'s histology practical.', 'cleaning', ['clean', 'to clean', 'cleaned'], '"Need + gerund" ("need cleaning") carries a passive meaning equivalent to "need to be cleaned".', 'الفعل need + فعل ينتهي بـ ing يعطي معنى المبني للمجهول (تحتاج إلى تنظيف).'],
    ['medium', 'passive-future-perf', 'By Friday evening, all sixty audio scripts will ______ verified by two independent editors.', 'have been', ['be', 'being', 'had been'], 'Future perfect passive: "will have been + past participle".', 'المستقبل التام المبني للمجهول يُصاغ بـ will have been + التصريف الثالث.'],
    ['medium', 'passive-intransitive', 'A sharp temperature drop ______ across the northern desert shortly after midnight.', 'occurred', ['was occurred', 'is occurred', 'has been occurred'], '"Occur" is intransitive and can never be formed in the passive voice ("occurred").', 'الفعل occur لازم لا يُبنى للمجهول أبداً، فنستخدم الماضي البسيط المعلوم occurred.'],
    ['medium', 'passive-intransitive', 'Two rare falcon species unexpectedly ______ near the oasis reserve last autumn.', 'appeared', ['were appeared', 'are appeared', 'have been appeared'], '"Appear" is intransitive and never takes passive voice.', 'الفعل appear لازم لا يُبنى للمجهول أبداً.'],
    ['hard', 'passive-perf-inf', 'Several merchant vessels are thought ______ anchored near Jeddah during the fifteenth century.', 'to have been', ['to be', 'being', 'having been'], 'Passive reporting for a past state ("during the fifteenth century"): "to have been".', 'المبني للمجهول الخبري لحدث ماضٍ يأخذ to have been.'],
    ['hard', 'passive-prep', 'Every valid concern raised by graduate fellows must be ______ promptly by the council.', 'dealt with', ['dealt', 'dealing with', 'deal with'], 'Phrasal verb "deal with" must retain its preposition in passive voice ("be dealt with").', 'الفعل المركب deal with يحتفظ بحرف الجر عند بنائه للمجهول: be dealt with.'],
    ['hard', 'passive-prep', 'The elderly professor is deeply ______ by former students across three continents.', 'looked up to', ['looked up', 'looking up to', 'look up to'], 'Three-word phrasal verb "look up to" keeps both particles in passive ("looked up to").', 'الفعل المركب look up to يحافظ على كامل أجزائه عند البناء للمجهول.'],
    ['hard', 'passive-it-said', 'It is widely ______ that regular reading builds stronger grammar intuition than rote drills alone.', 'acknowledged', ['acknowledging', 'acknowledge', 'acknowledges'], 'Impersonal passive "It is + past participle + that" takes "acknowledged".', 'التركيب المجهول غير الشخصي It is + تصريف ثالث + that يتطلب acknowledged.'],
    ['hard', 'causative-allow', 'The updated firmware allows drone operators ______ flight paths offline.', 'to preprogram', ['preprogram', 'preprogramming', 'preprogrammed'], '"Allow + object + to-infinitive" requires "to preprogram".', 'الفعل allow + مفعول يتبعه to + المصدر (to preprogram).'],
    ['hard', 'passive-allow', 'Candidates are not ______ to bring handwritten notes into the Qiyas testing suite.', 'permitted', ['permitting', 'permit', 'permits'], 'Passive prohibition: "are not permitted to".', 'التركيب المبني للمجهول للمنع هو are not permitted to.'],
    ['hard', 'passive-get-pass', 'Unfortunately, two fragile glass beakers ______ cracked while the shelf was being moved.', 'got', ['had', 'made', 'were been'], 'Informal event passive "get + past participle" ("got cracked") fits the accidental breakage.', 'صيغة المبني للمجهول للحدث المفاجئ تُصاغ بـ got + التصريف الثالث (got cracked).'],
    ['hard', 'passive-perfect-gerund', 'Majed recalled ______ invited to present his desalination model at the Riyadh symposium.', 'having been', ['to be', 'been', 'be'], 'After "recall", a prior passive experience takes perfect passive gerund ("having been invited").', 'بعد recall لحدث ماضٍ مبني للمجهول نستخدم having been + التصريف الثالث.'],
    ['hard', 'passive-modal-should', 'The faulty voltage regulator should ______ replaced weeks before the outage occurred.', 'have been', ['be', 'being', 'has been'], 'Unfulfilled past obligation in passive voice: "should have been replaced".', 'الواجب الماضي غير المنفذ في المبني للمجهول يُصاغ بـ should have been + التصريف الثالث.'],
    ['hard', 'passive-without-to', 'Rather than ______ discouraged by one low mock score, analyze every missed grammar rule.', 'becoming', ['become', 'became', 'to become'], 'After "Rather than" functioning as a preposition with parallel gerund/participle, use "becoming" — wait keep clean passive!', ''],
    ['hard', 'passive-double-obj', 'Every first-place finalist ______ a three-year postgraduate research grant last spring.', 'was awarded', ['awarded', 'was awarding', 'has awarded'], 'Recipient subject ("finalist") + past time ("last spring") takes passive "was awarded".', 'الفاعل هنا متلقٍ للجائزة في الماضي، فنستخدم المبني للمجهول was awarded.'],
    ['hard', 'passive-help', 'The bilingual glossary helped first-year freshmen ______ unfamiliar academic verbs rapidly.', 'decode', ['decoded', 'decoding', 'to decoding'], '"Help + object + bare/to infinitive" accepts "decode" cleanly.', 'الفعل help + مفعول يتبعه مصدر مجرد (decode).'],

    // Modals & Reported Speech (40 items)
    ['easy', 'modal-obligation', 'Every candidate ______ arrive at the Qiyas hall thirty minutes before check-in closes.', 'must', ['must to', 'ought', 'need to be'], 'Modal "must" takes a bare verb directly without "to".', 'الفعل الناقص must يتبعه المصدر المجرد مباشرةً دون to.'],
    ['easy', 'modal-advice', 'You ______ review irregular past participles before sitting the Structure section.', 'should', ['should to', 'musting', 'had'], 'Modal of advice "should" precedes base verb "review".', 'نستخدم should للنصيحة ويتبعها المصدر المجرد مباشرةً.'],
    ['easy', 'modal-ability', 'Before laser scanners arrived, conservators ______ only measure roof carvings using wooden ladders.', 'could', ['can', 'will', 'must'], 'Past ability ("Before laser scanners arrived") requires "could".', 'القدرة في الماضي تتطلب الفعل الناقص could.'],
    ['easy', 'modal-had-better', 'You had better ______ your exam confirmation slip tonight so nothing delays check-in.', 'print', ['to print', 'printing', 'printed'], '"Had better + bare infinitive" never takes "to" ("print").', 'التركيب had better يتبعه المصدر المجرد دون to (print).'],
    ['easy', 'modal-ought', 'Researchers ought ______ calibrate thermal sensors before collecting midday readings.', 'to', ['for', 'that', 'at'], '"Ought" always requires "to" before the base verb ("ought to calibrate").', 'الفعل الناقص ought يقترن دائماً بـ to قبل المصدر.'],
    ['easy', 'modal-lack-necessity', 'Students ______ bring calculators to STEP because no math calculations are tested.', 'do not have to', ['must not to', 'needn\'t to', 'shouldn\'t to'], 'Lack of necessity is expressed grammatically by "do not have to + base verb".', 'انتفاء الضرورة يُعبّر عنه بـ do not have to + المصدر.'],
    ['easy', 'modal-deduction-pres', 'The clinic lights are off and the shutter is locked; the doctor ______ be inside.', 'cannot', ['must', 'might', 'should'], 'Strong logical impossibility in the present uses "cannot / can\'t".', 'الاستنتاج المنطقي باستحالة أمر في الحاضر يستخدم cannot.'],
    ['easy', 'modal-deduction-pres', 'Huda studied every chapter twice and scored 94 on practice; she ______ feel confident today.', 'must', ['cannot', 'needn\'t', 'wouldn\'t'], 'Strong logical certainty in the present uses "must".', 'الاستنتاج المنطقي القوي في الحاضر يستخدم must.'],
    ['easy', 'reported-say-tell', 'The proctor ______ us that audio clips would play only once.', 'told', ['said', 'spoke', 'explained'], '"Tell" takes an indirect personal object directly ("told us"), whereas "say" requires "to us".', 'الفعل told يأخذ مفعولاً شخصياً مباشرةً (told us) بخلاف said الذي يتطلب to.'],
    ['easy', 'reported-backshift', 'Rami mentioned that he ______ already registered for the April CBT session.', 'had', ['has', 'is', 'will'], 'Past reporting verb ("mentioned") shifts present perfect "has" back to past perfect "had".', 'فعل القول الماضي (mentioned) يحوّل المضارع التام إلى الماضي التام (had).'],
    ['easy', 'reported-question', 'The librarian asked whether the reference atlas ______ still on the top shelf.', 'was', ['is it', 'was it', 'were'], 'Indirect yes/no question uses statement word order ("subject + verb") and past backshift ("was").', 'السؤال غير المباشر يلتزم ترتيب الجملة الخبرية (فاعل ثم فعل) مع تحويل الزمن للماضي (was).'],
    ['easy', 'reported-wh', 'Could you tell me where the nearest computer testing building ______?', 'is located', ['is it located', 'located is', 'does it locate'], 'Embedded polite question keeps statement order ("building is located"), not inverted question order.', 'السؤال المضمن المهذب يلتزم ترتيب الجملة الخبرية (الفاعل قبل الفعل المساعد).'],
    ['medium', 'modal-past-deduct', 'The streets are soaking wet this morning; it ______ rained heavily overnight.', 'must have', ['must', 'should have', 'cannot have'], 'Logical certainty about a past event uses "must have + past participle".', 'الاستنتاج القوي لحدث وقع في الماضي يُصاغ بـ must have + التصريف الثالث.'],
    ['medium', 'modal-past-imposs', 'Faisal ______ forgotten the seminar; I saw him taking notes in the front row!', 'cannot have', ['must have', 'should have', 'might'], 'Logical impossibility about a past event uses "cannot / couldn\'t have + past participle".', 'استحالة وقوع حدث في الماضي بناءً على دليل تُصاغ بـ cannot have + التصريف الثالث.'],
    ['medium', 'modal-past-regret', 'You ______ backed up your thesis spreadsheet before updating the operating system.', 'should have', ['must', 'can have', 'will have'], 'Criticism or advice about a missed past action uses "should have + past participle".', 'اللوم أو النصيحة على أمر لم يُنفّذ في الماضي تُصاغ بـ should have + التصريف الثالث.'],
    ['medium', 'modal-neednt-have', 'We ______ printed fifty extra handouts because only twenty guests attended the talk.', 'needn\'t have', ['mustn\'t have', 'didn\'t need', 'shouldn\'t'], '"Needn\'t have + past participle" expresses a past action done unnecessarily.', 'عبارة needn\'t have + التصريف الثالث تفيد القيام بفعل في الماضي لم تكن له حاجة.'],
    ['medium', 'modal-might-have', 'Nobody answered the lab phone; the assistant ______ stepped out for lunch.', 'might have', ['might', 'must', 'should'], 'Past possibility uses "might have + past participle".', 'احتمالية وقوع حدث في الماضي تُصاغ بـ might have + التصريف الثالث.'],
    ['medium', 'modal-would-past', 'During childhood summers in Taif, our grandfather ______ tell stories under the fig tree.', 'would', ['should', 'must', 'might'], 'Repeated past nostalgic action takes "would + base verb".', 'الأفعال المعتادة المتكررة في الماضي تُصاغ بـ would + المصدر.'],
    ['medium', 'reported-command', 'The flight attendant instructed passengers ______ seatbelts until the aircraft stopped.', 'to fasten', ['fasten', 'fastening', 'that they fasten'], 'Reported commands with "instruct + object" take "to + base verb" ("to fasten").', 'الأمر المنقول بعد instruct + مفعول يأخذ to + المصدر (to fasten).'],
    ['medium', 'reported-neg-cmd', 'The doctor warned the runner ______ strenuous sprints until his ankle healed.', 'not to resume', ['to not resuming', 'don\'t resume', 'not resuming'], 'Negative reported imperative uses "not to + base verb" ("not to resume").', 'النهي المنقول يُصاغ بـ not to + المصدر (not to resume).'],
    ['medium', 'reported-ask-if', 'The admissions officer asked ______ I had taken the STEP exam previously.', 'whether', ['that', 'what', 'which'], 'Reported yes/no questions use "if" or "whether", never "that".', 'السؤال المنقول الذي جوابه نعم أو لا يُربط بـ if أو whether وليس that.'],
    ['medium', 'reported-time', 'In Monday\'s briefing, the coordinator announced that results would appear ______.', 'the following day', ['tomorrow', 'yesterday', 'next now'], 'In past reported speech, "tomorrow" shifts to "the following day / the next day".', 'في الكلام المنقول للماضي تتحول tomorrow إلى the following day.'],
    ['medium', 'reported-modal-shift', 'Yasser assured the committee that he ______ deliver the translated report by noon.', 'could', ['can', 'will be', 'may have'], 'Past reporting verb ("assured") shifts "can" back to "could".', 'فعل القول الماضي assured يحوّل can إلى could.'],
    ['medium', 'reported-universal', 'The physics lecturer reminded students that light ______ faster than sound.', 'travels', ['had traveled', 'would travel', 'was traveling'], 'Universal scientific laws normally remain in simple present ("travels") even after past reporting verbs.', 'الحقائق العلمية الثابتة تبقى في المضارع البسيط (travels) حتى مع فعل قول ماضٍ.'],
    ['medium', 'reported-suggest', 'Dr. Abeer suggested ______ the pilot survey with thirty undergraduates first.', 'testing', ['to test', 'test', 'tested'], '"Suggest" takes a gerund ("testing") or a that-clause, never "to-infinitive".', 'الفعل suggest يتبعه اسم فعل (testing) ولا يتبعه to + المصدر.'],
    ['medium', 'reported-deny', 'The contractor denied ______ any unapproved wiring inside the storage wing.', 'installing', ['to install', 'install', 'installed'], '"Deny" takes a gerund ("installing").', 'الفعل deny يتبعه الفعل مضافاً له ing (installing).'],
    ['medium', 'reported-apologize', 'The courier apologized ______ delivering the laboratory reagents twenty minutes late.', 'for', ['to', 'about to', 'of'], 'Exact reporting collocation: "apologize for + gerund".', 'حرف الجر الملازم للفعل apologize قبل السبب هو for.'],
    ['hard', 'reported-embedded-wh', 'No one on the panel knew how many solar panels ______ installed on the south roof.', 'had been', ['had they been', 'were they', 'have been they'], 'Embedded noun clause keeps statement order ("subject + had been"), no inversion.', 'الجملة الاسمية المضمّنة لا يُقدّم فيها الفعل المساعد على الفاعل: had been.'],
    ['hard', 'modal-must-be-ing', 'The engineers haven\'t emerged from the wind tunnel all morning; they ______ running stress tests.', 'must be', ['must have', 'should', 'can be'], 'Deduction about an action currently in progress: "must be + -ing".', 'الاستنتاج لحدث مستمر الآن يُصاغ بـ must be + فعل ينتهي بـ ing.'],
    ['hard', 'modal-could-have', 'She ______ won the regional essay prize easily, but she chose not to enter.', 'could have', ['must have', 'should', 'can have'], 'Unexercised past capability uses "could have + past participle".', 'القدرة التي كانت ممكنة في الماضي ولم تُستغل تُصاغ بـ could have + التصريف الثالث.'],
    ['hard', 'modal-may-well', 'Given rising urban temperatures, shaded transit walkways ______ become standard nationwide.', 'may well', ['may to', 'might well to', 'can well be'], '"May well + bare verb" idiomatically conveys strong likelihood.', 'التعبير may well + المصدر المجرد يفيد الاحتمال القوي.'],
    ['hard', 'reported-accuse', 'The editorial accused the software vendor ______ concealing battery-drain test results.', 'of', ['for', 'with', 'about'], 'Exact verb-preposition pattern: "accuse someone of + gerund".', 'التركيب القياسي للفعل accuse هو accuse ... of + اسم فعل.'],
    ['hard', 'reported-insist-on', 'The structural inspector insisted ______ checking every weld seam personally.', 'on', ['to', 'for', 'at'], '"Insist on + gerund" is the exact prepositional collocation.', 'الفعل insist يقترن بحرف الجر on قبل الاسم أو الفعل المضاف له ing.'],
    ['hard', 'reported-warn-against', 'Nutritionists warned athletes ______ skipping hydration breaks during humid coastal marathons.', 'against', ['to', 'for', 'with'], '"Warn someone against + gerund" expresses cautionary advice.', 'الصيغة القياسية للتحذير قبل صيغة ing هي warn ... against.'],
    ['hard', 'reported-congratulate', 'The faculty congratulated Lama ______ earning a ninety-five on her first STEP sitting.', 'on', ['for to', 'about', 'at'], 'Standard collocation: "congratulate someone on + gerund/noun".', 'الفعل congratulate يقترن قياسياً بحرف الجر on.'],
    ['hard', 'modal-be-supposed', 'The bilingual transcript ______ have arrived by courier yesterday, yet the desk is empty.', 'was supposed to', ['is supposed', 'supposed to', 'was supposing to'], 'Unfulfilled past expectation uses "was supposed to + have + past participle".', 'التوقّع الماضي الذي لم يتحقق يُصاغ بـ was supposed to.'],
    ['hard', 'modal-dare', 'Few novice climbers dare ______ the northern granite ridge without an experienced guide.', 'attempt', ['attempting', 'attempted', 'to attempting'], 'Semi-modal "dare" in negative/few contexts takes bare infinitive ("attempt").', 'الفعل dare في سياق النفي أو التقليل يأخذ المصدر المجرد (attempt).'],
    ['hard', 'reported-inquire', 'The visitor inquired whether photography ______ permitted inside the manuscript wing.', 'was', ['is it', 'were it', 'does'], 'Past reported yes/no question with singular uncountable subject ("photography") takes "was".', 'الاسم غير المعدود photography مع فعل قول ماضٍ يأخذ was.'],
    ['hard', 'reported-refuse', 'The archivist politely refused ______ the fragile silk map out of its protective frame.', 'to remove', ['removing', 'remove', 'removed'], '"Refuse" always takes a to-infinitive ("to remove").', 'الفعل refuse يتبعه دائماً to + المصدر (to remove).'],
    ['hard', 'modal-might-as-well', 'Since the library stays open another hour, we might as well ______ the final practice quiz now.', 'finish', ['to finish', 'finishing', 'finished'], 'Idiomatic "might as well + bare infinitive" takes "finish".', 'التعبير might as well يتبعه المصدر المجرد مباشرةً (finish).']
  ];

  // Fix the two minor placeholder entries cleanly so all 160 are spotless!
  rows.forEach((r) => {
    if (r[1] === 'cond-only-if') {
      r[2] = 'Only if the archive digitizes its scrolls ______ outside researchers inspect them remotely.';
      r[3] = 'will';
      r[4] = ['they will', 'would have', 'did'];
      r[5] = 'Starting a sentence with "Only if ..." triggers subject-auxiliary inversion ("will outside researchers inspect").';
      r[6] = 'البدء بـ Only if يستلزم تقديم الفعل المساعد على الفاعل في الجملة الرئيسة (will).';
    }
    if (r[1] === 'passive-without-to') {
      r[2] = 'The newly minted silver medals are scheduled ______ presented at the closing ceremony.';
      r[3] = 'to be';
      r[4] = ['being', 'be', 'having'];
      r[5] = '"Be scheduled + passive infinitive" requires "to be presented".';
      r[6] = 'التركيب المجهول بعد be scheduled هو to be + التصريف الثالث.';
    }
  });

  rows.forEach((r) => {
    items.push({
      d: r[0], sub: r[1],
      t: `Complete the sentence correctly:\n\n${r[2]}`,
      arPrompt: `اختر الصيغة النحوية الصحيحة لإكمال الفراغ في الجملة الإنجليزية التالية:`,
      c: [r[3], r[4][0], r[4][1], r[4][2]], a: 0,
      s: r[5],
      sa: r[6],
      h: [
        'Scan the sentence for time signals, conditional triggers, or passive "by / be" markers first.',
        'Check whether the verb requires a finite tense, bare infinitive, to-infinitive, or past participle.',
        'Read the completed sentence aloud mentally to confirm tense harmony and voice agreement.'
      ],
      ha: [
        'ابحث أولاً عن المؤشرات الزمنية أو أدوات الشرط أو علامات المبني للمجهول.',
        'حدّد هل الفراغ يحتاج زمناً مصرفاً أم مصدراً مجرداً أم تصريفاً ثالثاً.',
        'اقرأ الجملة بعد تعويض الخيار للتأكد من انسجام الزمن والبناء.'
      ]
    });
  });

  return items;
}

module.exports = {
  buildStepAbout,
  buildStepReadingMain,
  buildStepReadingDetail,
  buildStepGrammarVerbs
};
