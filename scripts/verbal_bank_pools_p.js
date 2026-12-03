'use strict';

const H = require('./verbal_bank_helpers');

const DOMAINS = {
  about: 'PGAT Verbal & Critical Blueprint',
  analogies: 'Graduate Academic Analogies',
  completion: 'Academic Sentence Completion',
  contextErr: 'Scientific & Intellectual Contextual Error',
  oddWord: 'Conceptual Classification & Odd-One-Out',
  reading: 'Deep Research Reading Comprehension',
  critical: 'Critical Reasoning, Assumptions & Fallacies',
  deduction: 'Verbal Deduction & Quantified Inferences',
};

function diffAt(i) {
  return i < 50 ? 'easy' : (i < 105 ? 'medium' : 'hard');
}

// ── Chapter 0: PGAT Verbal & Critical Blueprint (160 unique items) ──────────
function genCh0() {
  const topic_id = 'pgatv-about', domain = DOMAINS.about;
  const items = [];
  for (let i = 0; i < 160; i++) {
    const id = `pgatv-about-${String(i + 1).padStart(4, '0')}`;
    const diff = diffAt(i);
    const kind = i % 4;

    if (kind === 0) {
      // Graduate CBT section duration split: total min vs sec per analytical passage Q
      const fastN = 8 + (i % 5);
      const secFast = 35 + (i % 3) * 5;
      const remN = 6 + (i % 3) * 2;
      const secDeep = 90 + (i % 9) * 10;
      const totSec = fastN * secFast + remN * secDeep;
      const fig = i % 2 === 0 ? {
        type: 'bars', title: `PGAT Graduate Verbal Pacing Split #${i + 1}`,
        categories: ['Lexical Blocks', 'Critical & Research'], labels: ['Lexical Blocks', 'Critical & Research'],
        values: [Math.round(fastN * secFast / 60), Math.round(remN * secDeep / 60)],
      } : undefined;
      const figAr = fig ? {
        type: 'bars', title: `توزيع زمن قدرات الجامعيين (${i + 1})`,
        categories: ['المفردات والسياق', 'النقدي والمقروء'], labels: ['المفردات والسياق', 'النقدي والمقروء'],
        values: [Math.round(fastN * secFast / 60), Math.round(remN * secDeep / 60)],
      } : undefined;
      const dist = H.makeNumericDistractorsPure(secDeep, '', '');
      const r = H.rotateChoices(`\\(${secDeep}\\)`, `\\(${secDeep}\\)`, dist, i);
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'pgatv-pacing-budget', domain, difficulty: diff,
        text: `In PGAT CBT Graduate Cohort #${i + 1}, a ${totSec}-second module starts with ${fastN} academic analogy and sentence-completion items averaging ${secFast} seconds each. How many seconds remain per item for the ${remN} deep critical-reasoning and research-passage items?`,
        text_ar: `في القسم اللفظي المحوسب لقدرات الجامعيين (نموذج ${i + 1}) ومدته الإجمالية ${totSec} ثانية، أُنجزت ${fastN} مفردة تناظر وإكمال أكاديمي بمعدل ${secFast} ثانية لكل مفردة. كم ثانية تتاح لكل سؤال من أسئلة التفكير النقدي والمقروء البحثية الـ ${remN} المتبقية؟`,
        ...r,
        sol: `Lexical items consume \\(${fastN} \\times ${secFast} = ${fastN * secFast}\\) seconds. Dividing remaining \\(${remN * secDeep}\\) seconds across ${remN} items allocates \\(${secDeep}\\) seconds per question.`,
        sol_ar: `زمن المفردات السريعة \\(${fastN} \\times ${secFast} = ${fastN * secFast}\\) ثانية. بقسمة المتبقي (${remN * secDeep} ثانية) على ${remN} أسئلة ينتج \\(${secDeep}\\) ثانية لكل سؤال.`,
        hints: ['Compute total seconds spent on rapid lexical items.', 'Subtract that sum from total module seconds.', 'Divide remaining seconds evenly across critical/reading items.'],
        hints_ar: ['احسب مجموع الثواني المستهلكة في التناظر والإكمال.', 'اطرح الناتج من المدة الكلية للقسم.', 'اقسم الزمن المتبقي على عدد أسئلة التحليل النقدي والمقروء.'],
        figure: fig,
        figure_ar: figAr,
        sympy_cert: H.makeSympyIntCert(`(${totSec} - ${fastN}*${secFast}) // ${remN}`, secDeep),
        idx: i,
      }));
    } else if (kind === 1) {
      // Weighted verbal subscore contribution (pure integer SymPy!)
      const critN = 10 + (i % 6) * 2;
      const dedN = 8 + (i % 4) * 2;
      const lexN = 16 + (i % 5) * 2;
      const totalCritDed = critN + dedN;
      const fig = i % 2 === 1 ? {
        type: 'table', caption: `PGAT Verbal Booklet Allocation #${i + 1}`,
        headers: ['Pillar', 'Item Count', 'Focus'],
        rows: [['Lexical Trio', String(lexN), 'Vocabulary'], ['Critical Reasoning', String(critN), 'Logic'], ['Verbal Deduction', String(dedN), 'Syllogisms']],
      } : undefined;
      const figAr = fig ? {
        type: 'table', caption: `توزيع كتيب قدرات الجامعيين (${i + 1})`,
        headers: ['المحور', 'العدد', 'التركيز'],
        rows: [['المفردات والسياق', String(lexN), 'المعجم'], ['التفكير النقدي', String(critN), 'الحجج'], ['الاستنباط اللفظي', String(dedN), 'القياس']],
      } : undefined;
      const dist = H.makeNumericDistractorsPure(totalCritDed, '', '');
      const r = H.rotateChoices(`\\(${totalCritDed}\\)`, `\\(${totalCritDed}\\)`, dist, i);
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'pgatv-pillar-sum', domain, difficulty: diff,
        text: `${fig ? 'According to the blueprint table, a' : 'A'} PGAT trial booklet (#${i + 1}) allocates ${lexN} items to Lexical skills, ${critN} items to Critical Reasoning, and ${dedN} items to Verbal Deduction. How many questions examine logical reasoning and deduction combined?`,
        text_ar: `${fig ? 'وفق جدول توزيع الأسئلة، يتضمن' : 'يتضمن'} كتيب قدرات الجامعيين (نموذج ${i + 1}) ${lexN} سؤالاً في المفردات والسياق، و${critN} سؤالاً في التفكير النقدي، و${dedN} سؤالاً في الاستنباط اللفظي. ما مجموع أسئلة التفكير النقدي والاستنباط معاً؟`,
        ...r,
        sol: `Summing Critical Reasoning (${critN}) and Verbal Deduction (${dedN}) gives \\(${critN} + ${dedN} = ${totalCritDed}\\) reasoning-intensive questions.`,
        sol_ar: `بجمع أسئلة التفكير النقدي (${critN}) وأسئلة الاستنباط (${dedN}) نحصل على \\(${critN} + ${dedN} = ${totalCritDed}\\) سؤالاً تحليلياً.`,
        hints: ['Distinguish lexical skills from formal logical/deductive skills.', 'Locate counts for Critical Reasoning and Verbal Deduction.', 'Add those two counts only.'],
        hints_ar: ['افصل المهارات اللغوية الصرفة عن مهارات التحليل المنطقي.', 'حدّد عدد أسئلة التفكير النقدي والاستنباط اللفظي.', 'اجمع العددين بدقة دون إضافة المفردات.'],
        figure: fig,
        figure_ar: figAr,
        sympy_cert: H.makeSympyIntCert(`${critN} + ${dedN}`, totalCritDed),
        idx: i,
      }));
    } else if (kind === 2) {
      // Percent weight of Graduate Reading + Critical inside Verbal+Logic pool
      const totItems = 100 + (i % 4) * 20;
      const sharePct = 25 + (i % 4) * 5; // 25, 30, 35, 40 (exact integer!)
      const ansCount = Math.round(totItems * sharePct / 100);
      const fig = {
        type: 'pie', title: `PGAT Aptitude Skill Weighting #${i + 1}`,
        slices: [
          { label: `Critical & Reading ${sharePct}%`, value: sharePct },
          { label: `Lexical Trio ${Math.max(10, 65 - sharePct)}%`, value: Math.max(10, 65 - sharePct) },
          { label: 'Quant & Spatial 35%', value: 35 },
        ],
      };
      const figAr = {
        type: 'pie', title: `أوزان مهارات قدرات الجامعيين (${i + 1})`,
        slices: [
          { label: `النقدي والمقروء ${sharePct}%`, value: sharePct },
          { label: `المفردات ${Math.max(10, 65 - sharePct)}%`, value: Math.max(10, 65 - sharePct) },
          { label: 'الكمي والمكاني 35%', value: 35 },
        ],
      };
      const dist = H.makeNumericDistractorsPure(ansCount, '', '');
      const r = H.rotateChoices(`\\(${ansCount}\\)`, `\\(${ansCount}\\)`, dist, i);
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'pgatv-pie-share', domain, difficulty: diff,
        text: `In PGAT readiness diagnostic #${i + 1} totaling ${totItems} items, the pie chart assigns ${sharePct}% to Critical Reasoning & Research Reading combined. How many questions belong to this analytical category?`,
        text_ar: `في اختبار تشخيصي لقدرات الجامعيين (نموذج ${i + 1}) مكون من ${totItems} سؤالاً، يخصص الرسم الدائري نسبة ${sharePct}٪ للتفكير النقدي واستيعاب المقروء البحثي. كم سؤالاً في هذه الفئة التحليلية؟`,
        ...r,
        sol: `Multiply ${totItems} by ${sharePct}%: \\(${totItems} \\times \\frac{${sharePct}}{100} = ${ansCount}\\) analytical items.`,
        sol_ar: `بحساب ${sharePct}٪ من ${totItems} سؤالاً ينتج \\(${totItems} \\times \\frac{${sharePct}}{100} = ${ansCount}\\) سؤالاً.`,
        hints: ['Read the percentage assigned to Critical & Reading in the chart.', 'Convert percentage into hundredths.', 'Multiply by the total item count.'],
        hints_ar: ['اقرأ النسبة المخصصة للتفكير النقدي والمقروء من المخطط.', 'حوّل النسبة المئوية إلى كسر من مئة.', 'اضرب النسبة في العدد الكلي للأسئلة.'],
        figure: fig,
        figure_ar: figAr,
        sympy_cert: H.makeSympyIntCert(`${totItems} * ${sharePct} // 100`, ansCount),
        idx: i,
      }));
    } else {
      // PGAT Graduate policy & epistemology scenarios
      const scenarios = [
        ['How does Qiyas Post-Graduate PGAT Verbal differ structurally from High School GAT Verbal?',
          'كيف يختلف القسم اللفظي في قدرات الجامعيين جوهرياً عن اختبار القدرات العامة للمرحلة الثانوية؟',
          ['PGAT focuses on scholarly terminology and adds dedicated Critical Reasoning & Verbal Deduction sections', 'PGAT drops Reading Comprehension completely in favor of elementary spelling drills', 'PGAT permits external thesis notebooks during CBT sessions', 'PGAT evaluates memorization of modern Saudi postal zip codes'],
          ['يركّز على المصطلحات البحثية ويضيف التفكير النقدي والاستنباط اللفظي كمكونات مستقلة', 'يلغي استيعاب المقروء تماماً لصالح تمارين الإملاء الابتدائي', 'يسمح باصطحاب مراجع الأطروحات داخل قاعات قياس المحوسبة', 'يقيس حفظ الرموز البريدية والجغرافية بدلاً من التحليل'],
          'Qiyas designs PGAT specifically for Master’s, PhD, and scholarship readiness, elevating vocabulary level and adding formal Critical Reasoning and Deduction.', 'صُمم اختبار قدرات الجامعيين لقياس الجاهزية الأكاديمية العليا بمفردات أعمق ومكونات التفكير النقدي والاستنباط.'],
        ['Which rule distinguishes PGAT Verbal Deduction from real-world empirical journalism?',
          'ما القاعدة المنهجية الحاكمة لأسئلة الاستنباط اللفظي في قدرات الجامعيين؟',
          ['Accept explicit premises strictly as given and judge ONLY what logically follows with necessity', 'Reject counter-factual premises using personal general science trivia', 'Assume "Some A are B" automatically implies "Some A are not B"', 'Choose whichever option sounds morally inspiring outside the stated text'],
          ['التسليم الحرفي بالمعطيات كما وردت والحكم فقط على ما يلزم عنها بالضرورة المنطقية', 'رفض الفرضيات الجدلية إذا خالفت المعرفة العامة خارج النص', 'اعتبار عبارة (بعض أ هو ب) تستلزم تلقائياً (بعض أ ليس ب)', 'اختيار الخيار الأخلاقي الحسن ولو لم يرتبط بالمقدمات'],
          'Strict deductive logic binds candidates exclusively to explicit premises without outside speculation or illicit converse.', 'الاستنباط الصحيح يتقيد بالمقدمات المذكورة نصاً ويحرم استيراد افتراضات خارجية أو تعميمات باطلة.'],
        ['What is the decisive Litmus Negation Test for identifying a Necessary Implicit Assumption in PGAT Critical Reasoning?',
          'ما اختبار النفي الحاسم للتحقق من وجود افتراض خفي لازم في سؤال التفكير النقدي؟',
          ['Negate the candidate choice; if doing so collapses the author’s conclusion, it is a genuine assumption', 'Verify whether the choice merely repeats an already explicitly printed data figure', 'Pick an extreme universal claim not needed to bridge gap terms', 'Confirm that the statement weakens rather than supports the evidence chain'],
          ['نفي الخيار المرشح؛ فإذا انهار الاستنتاج عند نفيه دلّ ذلك يقيناً على أنه افتراض لازم', 'التأكد من أن الخيار يكرر رقماً صريحاً مذكوراً سلفاً في الفقرة', 'اختيار تعميم مطلق مبالغ فيه لا يلزم للربط بين الدليل والنتيجة', 'البحث عن جملة تهاجم مصداقية البيانات التجريبية في النص'],
          'A Necessary Assumption must hold for the conclusion to stand; negating it breaks the evidentiary link.', 'الافتراض الضروري شرط لقيام النتيجة، فإذا نفيته انقطعت العلاقة المنطقية بين الدليل والاستنتاج.'],
        ['Why should a Master’s candidate map "Scope Shift" nouns in PGAT Contextual Error and Critical items?',
          'لماذا يُنصح المتقدم للدراسات العليا برصد "تحوّل النطاق" في مصطلحات الاستدلال والخطأ السياقي؟',
          ['Shifting quietly from sample-rate or awareness to absolute cure or cause is Qiyas’s hallmark fallacy trap', 'Because ETEC grades Arabic calligraphy font sizes inside the CBT screen', 'Scope shifts allow candidates to multiply two percentiles arbitrarily', 'Because every concluding sentence in PGAT repeats exact opening words'],
          ['لأن الانتقال الخفي من "الوعي أو العينة" إلى "السببية المطلقة أو الشفاء التام" هو أشهر مصيدة منطقية', 'لأن التقييم الآلي يقيس نوع الخط العربي في الشاشة', 'لأن تحوّل النطاق يتيح دمج النسب المئوية عشوائياً', 'لأن كل خاتمة تعيد نسخ ألفاظ المقدمة حرفياً'],
          'Graduate-level distractors disguise subtle leaps from correlation to causation or partial sample to universal totality.', 'تعتمد مشتتات الدراسات العليا على القفز الصامت من الارتباط إلى السببية أو من الجزء إلى التعميم المطلق.'],
      ];
      const sc = scenarios[Math.floor(i / 4) % scenarios.length];
      const b = Math.floor(i / 16) + 1;
      const r = H.rotateChoices(sc[2][0], sc[3][0], [[sc[2][1], sc[3][1]], [sc[2][2], sc[3][2]], [sc[2][3], sc[3][3]]], i);
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'pgatv-methodology', domain, difficulty: diff,
        text: `[PGAT Graduate Standard G${b}-${i + 1}] ${sc[0]}`,
        text_ar: `[معيار قدرات الجامعيين ${b}-${i + 1}] ${sc[1]}`,
        ...r,
        sol: sc[4], sol_ar: sc[5],
        hints: ['Review graduate ETEC PGAT Verbal specifications.', 'Separate strict logical necessity from mere plausibility.', 'Eliminate answers introducing outside empirical bias or absolute flips.'],
        hints_ar: ['راجع مواصفات قياس لاختبار قدرات الجامعيين.', 'فرّق بين اللزوم المنطقي الصارم والانطباع العام.', 'استبعد الخيارات التي تضيف أحكاماً خارج حدود المقدمات.'],
        idx: i,
      }));
    }
  }
  return items;
}

// ── Chapter 1: Graduate Academic Analogies (160 completely unique items) ───
const GRAD_ANALOGY_GROUPS = [
  {
    nameEn: 'Hypothesis & Scientific Evidence', nameAr: 'الفرضية والمنهج العلمي',
    bridgeEn: 'Inquiry artifact A is tested, verified, or sustained by scholarly component B',
    bridgeAr: 'المفهوم العلمي الأول يتأسس أو يتحقق علمياً بالثاني',
    pairs: [
      ['فَرَضِيَّة : تَجْرِبَة', 'Hypothesis : Experiment'], ['نَظَرِيَّة : بُرْهَان', 'Theory : Proof'],
      ['دَعْوَى : بَيِّنَة', 'Claim : Evidence'], ['بَحْث : تَوْثِيق', 'Research : Citation'],
      ['ظَاهِرَة : تَفْسِير', 'Phenomenon : Explanation'], ['إِشْكَالِيَّة : مَنْهَجِيَّة', 'Research Problem : Methodology'],
      ['مُقَدِّمَة : نَتِيجَة', 'Premise : Conclusion'], ['تَحْلِيل : اسْتِنْتَاج', 'Analysis : Inference'],
      ['عَيِّنَة : تَعْمِيم', 'Sample : Generalization'], ['مُتَغَيِّر : ضَبْط', 'Variable : Control'],
      ['إِحْصَاء : دَلَالَة', 'Statistics : Significance'], ['مَخْطُوطَة : تَحْقِيق', 'Manuscript : Critical Edition'],
      ['شَاهِد : اسْتِدْلَال', 'Evidence Quote : Argumentation'], ['مُعَادَلَة : حَلّ', 'Equation : Solution'],
      ['عِلَّة : مَعْلُول', 'Cause : Effect'], ['مُؤَشِّر : قِيَاس', 'Indicator : Measurement'],
      ['تَأْوِيل : نَصّ', 'Interpretation : Text'], ['بَدِيهِيَّة : اسْتِدْلَال', 'Axiom : Deduction'],
      ['نَقْد : تَمْحِيص', 'Critique : Scrutiny'], ['تَجْرِيد : مَفْهُوم', 'Abstraction : Concept'],
    ],
  },
  {
    nameEn: 'Scholarly Epistemic Antonymy', nameAr: 'التقابل والتضاد المفهومي',
    bridgeEn: 'Term A stands in exact conceptual opposition to B',
    bridgeAr: 'المصطلح الأول نقيض دلالي مباشر للثاني',
    pairs: [
      ['اِسْتِقْرَاء : اِسْتِنْبَاط', 'Induction : Deduction'], ['مَوْضُوعِيَّة : تَحَيُّز', 'Objectivity : Bias'],
      ['يَقِين : رَيْب', 'Certainty : Skepticism'], ['تَجْرِيد : تَجْسِيد', 'Abstraction : Concretization'],
      ['أَصَالَة : اِنْتِحَال', 'Authenticity : Plagiarism'], ['إِيجَاز : إِسْهَاب', 'Conciseness : Prolixity'],
      ['صَرَاحَة : مَوَارَبَة', 'Candor : Evasion'], ['ثَبَات : تَذَبْذُب', 'Stability : Volatility'],
      ['تَقَدُّم : نُكُوص', 'Advancement : Regression'], ['اِتِّسَاق : تَنَاقُض', 'Coherence : Contradiction'],
      ['حَصَافَة : رَعُونَة', 'Prudence : Recklessness'], ['تَعَمُّق : سَطْحِيَّة', 'Depth : Superficiality'],
      ['تَكَامُل : تَفَكُّك', 'Integration : Fragmentation'], ['وُضُوح : اِلْتِبَاس', 'Lucidity : Ambiguity'],
      ['مُرُونَة : جُمُود', 'Flexibility : Rigidity'], ['إِقْرَار : إِنْكَار', 'Affirmation : Denial'],
      ['شُمُول : اِقْتِصَار', 'Comprehensiveness : Restriction'], ['تَوَاتُر : اِنْقِطَاع', 'Continuity : Discontinuity'],
      ['رَجَاحَة : طَيْش', 'Soundness : Folly'], ['حِيَاد : مُحَابَاة', 'Neutrality : Favoritism'],
    ],
  },
  {
    nameEn: 'Methodical Prerequisites', nameAr: 'الشرط واللازم المنهجي',
    bridgeEn: 'Condition A is an essential prerequisite enabling B',
    bridgeAr: 'الأول شرط لازم لا يتحقق الثاني إلا به',
    pairs: [
      ['أَهْلِيَّة : تَفْوِيض', 'Competence : Delegation'], ['تَخْطِيط : اِسْتِدَامَة', 'Planning : Sustainability'],
      ['تَثَبُّت : أَمَانَة عِلْمِيَّة', 'Verification : Academic Integrity'], ['نِزَاهَة : مِصْدَاقِيَّة', 'Integrity : Credibility'],
      ['تَأْهِيل : إِتْقَان', 'Training : Mastery'], ['حَوْكَمَة : شَفَافِيَّة', 'Governance : Transparency'],
      ['تَعَاوُن : تَآزُر', 'Collaboration : Synergy'], ['اِطِّلَاع : إِحَاطَة', 'Wide Reading : Mastery'],
      ['تَدْقِيق : خُلُوّ مِنَ الْخَطَأ', 'Proofreading : Error-Free Text'], ['قَرَاءَة نَقْدِيَّة : فَرْز', 'Critical Reading : Filtering'],
      ['أَصَالَة مَرْجِعِيَّة : مَوْثُوقِيَّة', 'Source Reliability : Trustworthiness'], ['مُرَاجَعَة نَظِير : جَوْدَة', 'Peer Review : Quality'],
      ['حُجَّة : إِقْنَاع', 'Sound Argument : Persuasion'], ['وَعْي : إِدْرَاك', 'Awareness : Comprehension'],
      ['تَوَازُن : اِسْتِقْرَار', 'Balance : Equilibrium'], ['اِنْضِبَاط : إِنْجَاز', 'Discipline : Accomplishment'],
      ['تَنَوُّع : ثَرَاء مَعْرِفِيّ', 'Diversity : Epistemic Richness'], ['صِدْق المِعْيَار : عَدَالَة القِيَاس', 'Criterion Validity : Fair Measurement'],
      ['اِسْتِشْرَاف : جَاهِزِيَّة', 'Foresight : Readiness'], ['حِكْمَة : سَدَاد الرَّأْي', 'Wisdom : Sound Judgment'],
    ],
  },
  {
    nameEn: 'Institution & Scholarly Role', nameAr: 'المؤسسة والوظيفة الفكرية',
    bridgeEn: 'Entity/Role A exists fundamentally to produce or curate B',
    bridgeAr: 'الهيئة أو المتخصص الأول وظيفته إنتاج أو حفظ الثاني',
    pairs: [
      ['مَجْمَع لُغَوِيّ : مُصْطَلَح', 'Linguistic Academy : Terminology'], ['مَرْصَد فَلَكِيّ : أَجْرَام', 'Observatory : Celestial Bodies'],
      ['أَرْشِيف : وَثَائِق', 'Archive : Historical Records'], ['مُحَكِّم عِلْمِيّ : أَبْحَاث', 'Peer Reviewer : Manuscripts'],
      ['فَيْلَسُوف : مَبَادِئ', 'Philosopher : First Principles'], ['مُؤَرِّخ : حَوْلِيَّات', 'Historian : Chronicles'],
      ['لُغَوِيّ : دَلَالَة', 'Philologist : Semantics'], ['اِقْتِصَادِيّ : مَوَارِد', 'Economist : Resource Allocation'],
      ['مُخْتَبَر : تَجَارِب', 'Laboratory : Experiments'], ['مِحْكَمَة : أَحْكَام', 'Court : Judgments'],
      ['مَوْسُوعَة : مَعَارِف', 'Encyclopedia : Knowledge'], ['مُعْجَم : مَعَانٍ', 'Lexicon : Word Meanings'],
      ['حَاضِنَة أَعْمَال : شَرِكَات نَاشِئَة', 'Incubator : Startups'], ['جَامِعَة : تَأْهِيل بَحْثِيّ', 'University : Research Training'],
      ['فَهْرَس : تَصْنِيف', 'Catalog : Classification'], ['مَنْشُور دَوْرِيّ : دِرَاسَات مُحَكَّمَة', 'Journal : Refereed Studies'],
      ['مُتَرْجِم : نَقْل الدَّلَالَة', 'Translator : Semantic Transfer'], ['مُفَكِّر : رُؤْيَة نَقْدِيَّة', 'Thinker : Critical Vision'],
      ['نَاقِد : تَقْوِيم أَدَبِيّ', 'Critic : Literary Evaluation'], ['أَمِين مَكْتَبَة : تَنظِيم المَصَادِر', 'Librarian : Source Curation'],
    ],
  },
  {
    nameEn: 'Conceptual Gradation & Refinement', nameAr: 'التدرج الفكري والتكثيف',
    bridgeEn: 'Initial cognitive stage A matures into deeper state B',
    bridgeAr: 'يتدرج اللفظ الأول نحو مستوى أعمق وأرسخ في الثاني',
    pairs: [
      ['خَاطِرَة : فِكْرَة مُبَلْوَرَة', 'Passing Thought : Developed Concept'], ['مُلَاحَظَة : قَانُون عِلْمِيّ', 'Observation : Scientific Law'],
      ['إِشَارَة : تَصْرِيح', 'Hint : Explicit Declaration'], ['مَيْل : قَنَاعَة رَاسِخَة', 'Inclination : Firm Conviction'],
      ['حَيْرَة : اِكْتِشَاف', 'Perplexity : Discovery'], ['سُؤَال : مَعْرِفَة', 'Question : Knowledge'],
      ['خَبَر : تَحْلِيل', 'News Item : Deep Analysis'], ['مَهَارَة : خِبْرَة رَاسِخَة', 'Skill : Seasoned Expertise'],
      ['مُحَاوَلَة : إِتْقَان', 'Attempt : Mastery'], ['قِرَاءَة : تَدَبُّر', 'Reading : Contemplation'],
      ['حِوَار : تَوَافُق', 'Dialogue : Consensus'], ['تَعَدُّد : تَكَامُل', 'Plurality : Synthesis'],
      ['تَأَمُّل : بَصِيرَة', 'Reflection : Insight'], ['شَرَارَة : وَهَج فِكْرِيّ', 'Spark : Intellectual Illumination'],
      ['بَذْرَة بَحْث : أُطْرُوحَة', 'Research Seed : Dissertation'], ['مَعْلُومَة : حِكْمَة', 'Data Point : Wisdom'],
      ['إِدْرَاك أَوَّلِيّ : اِسْتِيعَاب', 'Initial Perception : Full Assimilation'], ['مَسْوَدَّة : نُسْخَة مُحَكَّمَة', 'Draft : Refereed Edition'],
      ['ظَنّ : تَرْجِيح', 'Conjecture : Preponderance'], ['نِقَاش : بُلُوغ الحَقِيقَة', 'Debate : Truth Convergence'],
    ],
  },
  {
    nameEn: 'Whole to Disciplinary Subset', nameAr: 'الكل والفرع العلمي',
    bridgeEn: 'Parent discipline A systematically encompasses subfield B',
    bridgeAr: 'العلم الجامع الأول يشتمل على التخصص الفرعي الثاني',
    pairs: [
      ['فَلْسَفَة : مَنْطِق', 'Philosophy : Logic'], ['لِسَانِيَّات : دَلَالَة', 'Linguistics : Semantics'],
      ['بَلَاغَة : بَيَان', 'Rhetoric : Figurative Style'], ['أُصُول الفِقْه : قِيَاس', 'Jurisprudence Principles : Analogical Reasoning'],
      ['مَعْرِفَة : إِبْسْتِمُولُوجْيَا', 'Knowledge : Epistemology'], ['تَارِيخ : أَرْكِيُولُوجْيَا', 'History : Archaeology'],
      ['عِلْم النَّفْس : إِدْرَاك', 'Psychology : Cognition'], ['اِقْتِصَاد : تَضَخُّم', 'Economics : Inflation'],
      ['إِحْصَاء : تَبَايُن', 'Statistics : Variance'], ['بَيَانَات : تَنْقِيب', 'Data Science : Data Mining'],
      ['نَحْو : إِعْرَاب', 'Grammar : Syntactic Case'], ['عَرُوض : تَفْعِيلَة', 'Prosody : Poetic Foot'],
      ['إِدَارَة : تَخْطِيط اِسْتِرَاتِيجِيّ', 'Management : Strategic Planning'], ['فِيزْيَاء : دِينَامِيكَا حَرَارِيَّة', 'Physics : Thermodynamics'],
      ['بِيئَة : تَنَوُّع حَيَوِيّ', 'Ecology : Biodiversity'], ['قَانُون : دُسْتُور', 'Law : Constitution'],
      ['أَخْلَاقِيَّات : نَزَاهَة بَحْثِيَّة', 'Ethics : Research Integrity'], ['مَنْطِق صُورِيّ : قِيَاس شَرْطِيّ', 'Formal Logic : Conditional Syllogism'],
      ['حُكْم : تَعْلِيل', 'Ruling : Legal Rationale'], ['مَنْهَج تَجْرِيبِيّ : مُشَاهَدَة', 'Empirical Method : Observation'],
    ],
  },
  {
    nameEn: 'Defect & Scientific Remedy', nameAr: 'الخلل ومعالجته المنهجية',
    bridgeEn: 'Cognitive or methodological flaw A is corrected by remedy B',
    bridgeAr: 'الخلل الأول يُعالَج ويُضبط بالأداة المنهجية الثانية',
    pairs: [
      ['غُمُوض : تَعْرِيف إِجْرَائِيّ', 'Ambiguity : Operational Definition'], ['تَحَيُّز : تَعْمِيَة مُزْدَوَجَة', 'Bias : Double-Blinding'],
      ['اِنْتِحَال : تَوْثِيق أَصِيل', 'Plagiarism : Proper Attribution'], ['تَعْمِيم مُتَسَرِّع : تَوْسِيع العَيِّنَة', 'Hasty Generalization : Sampling Expansion'],
      ['مُغَالَطَة : تَفْكِيك مَنْطِقِيّ', 'Fallacy : Logical Deconstruction'], ['اِلْتِبَاس لَفْظِيّ : تَحْدِيد المَفْهُوم', 'Equivocation : Concept Disambiguation'],
      ['تَضَارُب بَيَانَات : مَرْجِعِيَّة مُوَحَّدَة', 'Data Conflict : Unified Baseline'], ['سَهْو مَطْبَعِيّ : تَصْوِيب', 'Typo : Erratum Correction'],
      ['تَكَاسُل فِكْرِيّ : تَسَاؤُل نَقْدِيّ', 'Intellectual Inertia : Critical Inquiry'], ['شَكّ مَرَضِيّ : دَلِيل قَاطِع', 'Excess Doubt : Conclusive Proof'],
      ['تَزْيِيف : تَدْقِيق مَخْبَرِيّ', 'Fabrication : Forensic Audit'], ['إِسْهَاب مُخِلّ : تَحْرِير مُوجَز', 'Wordy Clutter : Concise Editing'],
      ['قُصُور النَّظَر : تَعَدُّد المَنَاظِير', 'Tunnel Vision : Multi-Perspective Analysis'], ['اِفْتِرَاض خَفِيّ : مُكَاشَفَة مَنْطِقِيَّة', 'Hidden Assumption : Explicit Premise Disclosure'],
      ['عَشْوَائِيَّة : تَنظِيم مَنْهَجِيّ', 'Randomness : Systematic Taxonomy'], ['تَسَرُّع الحُكْم : تَرَيُّث تَحْلِيلِيّ', 'Rash Judgment : Analytical Deliberation'],
      ['خَلْط عِلِّيّ : ضَبْط المُتَغَيِّرَات', 'Causal Confusion : Confounder Control'], ['تَحْرِيف نَقْلِيّ : مُقَابَلَة النُّسَخ', 'Textual Corruption : Collation'],
      ['تَقْلِيد أَعْمَى : اِجْتِهَاد رَصِين', 'Blind Imitation : Rigorous Reasoning'], ['تَجَزُّؤ الرُّؤْيَة : رُؤْيَة شُمُولِيَّة', 'Siloed View : Holistic Synthesis'],
    ],
  },
  {
    nameEn: 'Scholarly Synonymy & Precision', nameAr: 'الترادف الدلالي الدقيق',
    bridgeEn: 'Term A closely matches graduate concept B in formal Arabic nuance',
    bridgeAr: 'اللفظان متقاربان في الدلالة الأكاديمية الفصحى',
    pairs: [
      ['اِسْتِقْصَاء : تَتَبُّع', 'Exhaustive Inquiry : Tracing'], ['تَمْحِيص : تَدْقِيق', 'Scrutiny : Verification'],
      ['تَوَاطُؤ مَعْنَوِيّ : تَطَابُق', 'Semantic Convergence : Alignment'], ['إِرْهَاص : مُقَدِّمَة مُبَشِّرَة', 'Harbinger : Precursor'],
      ['نَسَق : نِظَام', 'Coherent System : Order'], ['مُحَاكَاة : تَمْثِيل', 'Simulation : Modeling'],
      ['تَوْطِئَة : تَمْهِيد', 'Prologue : Preface'], ['مَآل : عَاقِبَة', 'Outcome : Ultimate End'],
      ['سَبْر : اِخْتِبَار العُمْق', 'Probing : Depth Testing'], ['حَيْثِيَّة : مُبَرِّر', 'Rationale : Justification'],
      ['وَقْع : تَأْثِير', 'Impact : Influence'], ['اِقْتِضَاب : اِخْتِصَار', 'Terseness : Brevity'],
      ['تَرَوٍّ : أَنَاة', 'Deliberation : Thoughtfulness'], ['اِنْبِثَاق : نُشُوء', 'Emergence : Genesis'],
      ['تَوَجُّس : حَذَر', 'Apprehension : Caution'], ['تَنَقُّل فِكْرِيّ : مُرُونَة ذِهْنِيَّة', 'Cognitive Agility : Mental Flexibility'],
      ['دَيْمُومَة : اِسْتِمْرَار', 'Permanence : Continuity'], ['حَثِيث : مُتَوَاصِل بِجِدّ', 'Relentless : Diligent'],
      ['مُفَارَقَة : تَقَابُل غَرِيب', 'Paradox : Striking Contrast'], ['تَفَنُّد : دَحْض', 'Refutation : Disproof'],
    ],
  },
];

function genCh1() {
  const topic_id = 'pgatv-analogies', domain = DOMAINS.analogies;
  const items = [];
  const allPairs = [];
  GRAD_ANALOGY_GROUPS.forEach((rel) => {
    rel.pairs.forEach(([ar, en]) => allPairs.push({ rel, ar, en }));
  });
  const leads = [
    ['Identify the academic analogy sharing exact logical relationship & order with', 'اختر الزوج المماثل في العلاقة الفكرية واتجاهها لثنائية'],
    ['Select the graduate-level pair preserving the precise epistemic bridge of', 'حدّد النظير الأدق للعلاقة المنهجية في'],
    ['Match both semantic tie and directionality for scholarly stem', 'طابق نوع العلاقة الأكاديمية واتجاهها الصحيح لـ'],
    ['Preserve logical polarity and directional arrow for pair', 'اختر البديل المطابق في العلاقة والترتيب لـ'],
  ];

  for (let i = 0; i < 160; i++) {
    const p = allPairs[i];
    const sameBucket = allPairs.filter((x, idx) => idx !== i && x.rel.nameAr === p.rel.nameAr);
    const ansPair = sameBucket[(i * 3 + 1) % sameBucket.length];
    const [aA, aB] = ansPair.ar.split(' : ');
    const [aeA, aeB] = ansPair.en.split(' : ');
    const revAr = `${aB} : ${aA}`, revEn = `${aeB} : ${aeA}`;

    // Pick 2 non-matching relation pairs as authentic Qiyas distractors
    const otherBuckets = allPairs.filter((x) => x.rel.nameAr !== p.rel.nameAr);
    const dPair1 = otherBuckets[(i * 5 + 2) % otherBuckets.length];
    const dPair2 = otherBuckets[(i * 11 + 7) % otherBuckets.length];
    const distractors = [
      [revEn, revAr],
      [dPair1.en, dPair1.ar],
      [dPair2.en, dPair2.ar],
    ];
    const ansEn = ansPair.en;
    const r = H.rotateChoices(ansEn, ansPair.ar, distractors, i);
    const ld = leads[i % leads.length];
    const fig = i % 3 === 1 ? {
      type: 'table', caption: `Scholarly Analogy Bridge Matrix #${i + 1}`,
      headers: ['Stem Pair', 'Epistemic Bridge', 'Direction'],
      rows: [[p.en, p.rel.nameEn, 'A -> B']],
    } : undefined;
    const figAr = fig ? {
      type: 'table', caption: `مصفوفة العلاقة الأكاديمية (${i + 1})`,
      headers: ['الزوج الأصلي', 'العلاقة الفكرية', 'الاتجاه'],
      rows: [[p.ar, p.rel.nameAr, 'أ إلى ب']],
    } : undefined;

    items.push(H.buildItem({
      id: `pgatv-an-${String(i + 1).padStart(4, '0')}`,
      topic_id, subskill_id: 'pgat-analogy-match', domain, difficulty: diffAt(i),
      text: `${fig ? 'Consult the bridge matrix and ' : ''}${ld[0]} <strong>${p.en}</strong>.`,
      text_ar: `${fig ? 'بالاستعانة بجدول العلاقة، ' : ''}${ld[1]} <strong>${p.ar}</strong>.`,
      ...r,
      sol: `Relation (${p.rel.nameEn}): ${p.rel.bridgeEn}. "${ansPair.en}" preserves direction while "${revEn}" reverses arrow order.`,
      sol_ar: `العلاقة (${p.rel.nameAr}): ${p.rel.bridgeAr}. البديل (${ansPair.ar}) يطابق النوع والاتجاه بينما (${revAr}) مقلوب الترتيب.`,
      hints: ['Formulate a precise scholarly bridge verb linking A strictly to B.', 'Rule out reversed-order distractors regardless of thematic similarity.', `Match exact bridge taxonomy (${p.rel.nameEn}).`],
      hints_ar: ['صغ جملة علاقة دقيقة تربط الأول بالثاني دون تعميم.', 'استبعد الخيار المقلوب الاتجاه فوراً.', `تحقق من تطابق العلاقة الفرعية (${p.rel.nameAr}).`],
      figure: fig,
      figure_ar: figAr,
      idx: i,
    }));
  }
  return items;
}

// ── Chapter 2: Academic Sentence Completion (160 unique items) ───────────────
const GRAD_COMP_BANK = [
  ['لا تقوم النهضة العلمية على ....... التراث فحسب، بل على ....... النقدي الذي يفرز الأصيل ويبني عليه.', 'Scientific renaissance rests not merely on ....... heritage, but on critical ....... that sifts authentic foundations and builds upward.', 'استنساخ – الفحص', 'replicating – scrutiny', [['تجديد – القصور', 'renewing – deficiency'], ['إهمال – الكسل', 'neglecting – laziness'], ['تعظيم – التقليد', 'glorifying – imitation']]],
  ['كلما ازداد ....... الباحث بمناهج الضبط الإحصائي، قلّ احتمال وقوعه في ....... العلاقة السببية.', 'The deeper a researcher’s ....... of statistical controls, the lower the risk of ....... causal attribution errors.', 'تَمَكُّن – مغالطة', 'mastery – fallacy', [['شك – يقين', 'doubt – certainty'], ['إعراض – صحة', 'avoidance – validity'], ['جمود – سلامة', 'rigidity – soundness']]],
  ['الشفافية المؤسسية ليست شعاراً .......، وإنما هي ممارسة ....... تحمي موارد المنظمة من التبديد.', 'Institutional transparency is no ....... slogan; rather it is a ....... discipline shielding public resources from waste.', 'مُعلَّقاً – مُلزِمة', 'decorative – binding', [['عملياً – هامشية', 'practical – marginal'], ['إلزامياً – عابثة', 'mandatory – trivial'], ['مؤكداً – متراخية', 'confirmed – lax']]],
  ['رغم ....... التمويل المبدئي للمشروع، فإن ....... الحوكمة الرشيدة ضمنت استدامته لعقدين.', 'Despite ....... initial funding, ....... governance practices ensured the project’s sustainability across two decades.', 'محدودية – صرامة', 'limited – rigorous', [['وفرة – فوضى', 'abundant – chaotic'], ['ضخامة – غياب', 'massive – absent'], ['تزايد – إهمال', 'growing – negligent']]],
  ['التفكير النقدي يرفض ....... المسلّمات دون برهان، ويدعو إلى ....... الحجج بمعيار الدليل.', 'Critical thinking rejects ....... axioms without proof and champions ....... arguments against objective evidence.', 'تقديس – محاكمة', 'idolizing – testing', [['تمحيص – تجاهل', 'examining – ignoring'], ['فهم – طمس', 'grasping – erasing'], ['إثبات – إقصاء', 'proving – excluding']]],
  ['تظهر قيمة ....... المحايد عندما تتعارض مصالح الباحث المعلنة مع ....... الدراسة التجريبية.', 'The worth of neutral ....... shines clearest when declared investigator interests collide with experimental .......', 'التحكيم – موضوعية', 'peer review – objectivity', [['التجاهل – عشوائية', 'neglect – randomness'], ['التعصب – شفافية', 'bias – transparency'], ['التساهل – صرامة', 'leniency – rigor']]],
  ['إن ....... الظواهر المعقدة إلى عامل أحادي يقود الباحث إلى استنتاج ....... يغفل التفاعلات المتشابكة.', '....... complex phenomena down to a solitary factor drives analysts toward a ....... conclusion blind to systemic interactions.', 'اختزال – قاصر', 'reducing – flawed', [['تفكيك – شامل', 'deconstructing – holistic'], ['تحليل – متكامل', 'analyzing – comprehensive'], ['توثيق – متوازن', 'documenting – balanced']]],
  ['المجتمع المعرفي المزدهر يوازن بين ....... الحرية الفكرية ومقتضيات ....... العلمية الرصينة.', 'A thriving knowledge society balances epistemic ....... with the demands of rigorous scientific .......', 'توسيع – المسؤولية', 'expanding – responsibility', [['تضييق – الفوضى', 'restricting – chaos'], ['تقييد – العشوائية', 'curbing – randomness'], ['إلغاء – التحيز', 'abolishing – bias']]],
  ['قد تمنح القراءة السريعة ....... أولياً بالموضوع، لكنها تعجز عن ....... العمق النظري للنصوص الفلسفية.', 'Skimming may yield an initial ....... with a topic, yet it fails to ....... the theoretical depth of philosophical texts.', 'إلماماً – استيعاب', 'acquaintance – fathom', [['تعمقاً – نسيان', 'profundity – forgetting'], ['عجزاً – تعزيز', 'inability – boosting'], ['رفضاً – تجميد', 'rejection – freezing']]],
  ['التقدم التقني المتسارع يفرض على الجامعات ....... مناهجها باستمرار؛ لئلا تصبح مخرجاتها ....... عن سوق الابتكار.', 'Rapid technological flux compels universities to keep ....... curricula, lest graduate skills grow ....... from innovation markets.', 'تحديث – معزولة', 'updating – disconnected', [['تجميد – قريبة', 'freezing – close'], ['تكرار – متصدرة', 'repeating – leading'], ['تأجيل – مندمجة', 'delaying – integrated']]],
  ['الباحث الرصين يميّز بدقة بين ....... المتزامن الذي لا يثبت تأثيراً، وبين ....... المباشرة المدعومة بضبط المتغيرات.', 'Rigorous scholars distinguish sharply between mere statistical ....... and direct ....... verified under variable controls.', 'الارتباط – السببية', 'correlation – causation', [['التنافر – المصادفة', 'conflict – coincidence'], ['السببية – الجهل', 'causation – ignorance'], ['التناقض – الخطأ', 'contradiction – error']]],
  ['عندما تغيب ....... المحاسبة الإدارية، تتآكل الثقة حتى في المنظمات ذات الكوادر .......', 'Once administrative ....... standards vanish, institutional trust erodes even within organizations staffing highly ....... teams.', 'معايير – الكفاءة', 'accountability – competent', [['فوائد – الخاملة', 'benefits – idle'], ['نواقص – المبدعة', 'flaws – creative'], ['شعارات – المتنازعة', 'slogans – quarreling']]],
  ['ليست الكثرة في ....... المصادر دليلاً على جودة الورقة البحثية ما لم تقترن بـ ....... النقدي في توظيفها.', 'Sheer volume in bibliography ....... proves nothing about paper quality unless paired with critical ....... in synthesis.', 'تعداد – التوظيف', 'enumeration – integration', [['إهمال – التعصب', 'neglect – bias'], ['تضخيم – الإغفال', 'inflation – omission'], ['تغييب – التكرار', 'suppression – repetition']]],
  ['تظل الدراسات البينية ....... للإبداع المعرفي؛ إذ تكسر ....... التخصصات المنعزلة وتنتج حلولاً مركبة.', 'Interdisciplinary research remains a ....... for discovery, breaking down disciplinary ....... to generate composite solutions.', 'رافداً – الحواجز', 'catalyst – silos', [['عائقاً – جسور', 'obstacle – bridges'], ['تهديداً – فرص', 'threat – opportunities'], ['بديلاً – منافع', 'substitute – benefits']]],
  ['المراجعة الفكرية الهادئة تحوّل ....... الآراء من سبب للشقاق إلى فرصة لـ ....... الرؤية.', 'Calm intellectual critique converts opinion ....... from a trigger for discord into an opportunity for conceptual .......', 'تباين – إثراء', 'divergence – enrichment', [['تطابق – تمزيق', 'uniformity – tearing'], ['توافق – إضعاف', 'agreement – weakening'], ['تشابه – تشتيت', 'similarity – scattering']]],
  ['الإصرار على ....... قد يغري بالاطمئنان الزائف، غير أن ....... المنهجي هو وقود التصحيح الذاتي للعلم.', 'Clinging to ....... lures thinkers into false comfort, whereas systematic ....... fuels science’s self-correction.', 'اليقينيات السهلة – التساؤل', 'easy dogmas – questioning', [['التحقق – الجمود', 'verification – stagnation'], ['الشكوك – الاستسلام', 'doubts – surrender'], ['البراهين – التحيز', 'proofs – prejudice']]],
  ['متانة التشريع لا تُقاس بكثرة نصوصه، بل بـ ....... تطبيقه و....... غاياته على جميع الفئات.', 'Legislative strength is measured not by clause count, but by consistent ....... and transparent ....... of purpose across groups.', 'عدالة – وضوح', 'equity – clarity', [['غموض – التواء', 'vagueness – twisting'], ['إرجاء – تراجع', 'delay – retreat'], ['تقليص – تعسف', 'shrinkage – arbitrariness']]],
  ['نجاح التخطيط الاستراتيجي مرهون بوجود ....... قياس دقيقة تكشف الفجوة بين ....... المنشود والواقع المتحقق.', 'Strategic planning succeeds only through accurate ....... metrics exposing gaps between desired ....... and achieved reality.', 'مؤشرات – المستهدف', 'performance – targets', [['شعارات – المستبعد', 'slogans – excluded'], ['أوهام – المنسي', 'illusions – forgotten'], ['عوائق – المأمول', 'hurdles – hoped']]],
  ['إذا افتقرت الحوارات العلمية إلى ....... الدقيق، تحوّل النقاش إلى مجرد ....... لا يضيف معرفة جديدة.', 'Lacking strict conceptual ......., academic debates degenerate into sterile ....... adding zero fresh understanding.', 'التأصيل – جدل عقيم', 'grounding – empty polemic', [['التهذيب – اكتشاف', 'courtesy – discovery'], ['البيان – برهان', 'eloquence – proof'], ['الإيجاز – إبداع', 'brevity – creativity']]],
  ['تستمد النظريات الصامدة قوتها من قدرتها على ....... معطيات مستجدة لم تكن في الحسبان عند ....... الأول.', 'Enduring theories draw vigor from ....... unforeseen new observations absent at their initial .......', 'تفسير – صياغتها', 'explaining – formulation', [['طمس – إهمالها', 'concealing – neglect'], ['إنكار – نهايتها', 'denying – demise'], ['تشويه – دحضها', 'distorting – refutation']]],
];

const GRAD_COMP_AR_PREFIXES = [
  'السياق الأكاديمي', 'الندوة الفكرية', 'المدونة البحثية', 'الرسالة العلمية',
  'مراجعة الدوريات', 'السياسات العامة', 'النقاش الفلسفي', 'ورقة العمل',
];

function genCh2() {
  const topic_id = 'pgatv-completion', domain = DOMAINS.completion;
  const items = [];
  for (let i = 0; i < 160; i++) {
    const b = GRAD_COMP_BANK[i % GRAD_COMP_BANK.length];
    const round = Math.floor(i / GRAD_COMP_BANK.length) + 1;
    const prefAr = GRAD_COMP_AR_PREFIXES[(i + round) % GRAD_COMP_AR_PREFIXES.length];
    const r = H.rotateChoices(b[3], b[2], b[4].map(([ar, en]) => [en, ar]), i);
    const fig = i % 3 === 0 ? {
      type: 'table', caption: `PGAT Completion Coherence Grid #${i + 1}`,
      headers: ['Clause 1 Cue', 'Connector Polarity', 'Blank 2 Demand'],
      rows: [['Contrast / Concession / Balance', 'Logical Bridge', 'Scholarly Collocation']],
    } : undefined;
    const figAr = fig ? {
      type: 'table', caption: `جدول اتساق إكمال الجمل (${i + 1})`,
      headers: ['إشارة الشطر الأول', 'نوع الرابط', 'متطلب الفراغ الثاني'],
      rows: [['مقابلة / استدراك / توازن', 'جسر دلالي', 'تلازم أكاديمي دقيق']],
    } : undefined;
    items.push(H.buildItem({
      id: `pgatv-cp-${String(i + 1).padStart(4, '0')}`,
      topic_id, subskill_id: 'academic-completion', domain, difficulty: diffAt(i),
      text: `${fig ? 'Apply the grid checks for Scholarly Prompt' : 'Scholarly Prompt'} P${round}-${i + 1}: "${b[1]}"`,
      text_ar: `${fig ? 'وفق جدول التحقق، في' : 'ضمن'} سياق ${prefAr} (${round}-${i + 1})، أكمل الفراغين بدقة: "${b[0]}"`,
      ...r,
      sol: `Logical contrast and academic collocation confirm "${b[3]}" reconciles both halves cleanly without semantic contradiction.`,
      sol_ar: `الربط الدلالي والتلازم الأكاديمي يثبتان أن (${b[2]}) هو الثنائي الوحيد المحقق لتوازن الشطرين.`,
      hints: ['Identify whether contrasting connectors ("but", "despite", "whereas") pivot meaning.', 'Test Blank 2 against institutional/scientific precision first.', 'Reject emotionally mismatched pairs or colloquial phrasing.'],
      hints_ar: ['لاحظ أدوات الاستدراك والمقابلة مثل (بل / غير أن / رغم) لتحديد اتجاه المعنى.', 'افحص الفراغ الثاني أولاً لتصفية التلازمات الضعيفة.', 'تحقق من اتساق الكلمتين مع نبرة الخطاب الأكاديمي.'],
      figure: fig,
      figure_ar: figAr,
      idx: i,
    }));
  }
  return items;
}

// ── Chapter 3: Scientific & Intellectual Contextual Error (160 unique items) ──
const GRAD_CTX_BANK = [
  ['يُشيد المفكرون بالبحوث [المُجردة] من التوثيق العلمي لأنها تعزّز [مصداقية] النتائج وتمنع [انتحال] الأفكار وتدعم [تراكمية] المعرفة.',
    'Thinkers praise studies [stripped] of academic citation because they boost [credibility], curb [plagiarism], and uphold knowledge [cumulativeness].',
    ['المُجردة', 'مصداقية', 'انتحال', 'تراكمية'], ['stripped', 'credibility', 'plagiarism', 'cumulativeness'], 0, 'الموثَّقة / المُلتزمة', 'grounded / well-documented'],
  ['تعظيم [اللامركزية] الإدارية المنضبطة بالمساءلة [يبطئ] من [كفاءة] الأداء ويحسّن سرعة [الاستجابة] لاحتياجات المستفيدين.',
    'Enhancing accountable administrative [decentralization] [slows] operational [efficiency] and improves [responsiveness] to beneficiary needs.',
    ['اللامركزية', 'يبطئ', 'كفاءة', 'الاستجابة'], ['decentralization', 'slows', 'efficiency', 'responsiveness'], 1, 'يسرّع / يعزّز', 'accelerates / boosts'],
  ['النظريات [الدقيقة] تتيح للعلماء [التنبؤ] بسلوك الظواهر [قبل] وقوعها، مما [يضعف] قدرتهم على التخطيط الاستباقي.',
    '[Accurate] theories let scientists [predict] phenomena [before] they occur, thereby [weakening] proactive planning capacity.',
    ['الدقيقة', 'التنبؤ', 'قبل', 'يضعف'], ['Accurate', 'predict', 'before', 'weakening'], 3, 'يعزّز / يقوّي', 'strengthening'],
  ['حين تتعاظم [الموضوعية] في مراجعة الأقران، يتسع مجال [التحيز] الشخصي وتنمو [الثقة] في مخرجات [البحث] العلمي.',
    'Whenever [objectivity] deepens in peer review, personal [bias] widens and [confidence] in scientific [research] outputs flourishes.',
    ['الموضوعية', 'التحيز', 'الثقة', 'البحث'], ['objectivity', 'bias', 'confidence', 'research'], 1, 'تضيق / يتقلص التحيز', 'fairness / impartiality (or bias narrows)'],
  ['الاقتصاد المعرفي [يُهمل] قيمة [الابتكار] والتدريب [المستمر] باعتبارهما محركين [أساسيين] لرفع إنتاجية المؤسسات.',
    'A knowledge economy [neglects] [innovation] and [continuous] training as [core] drivers of institutional productivity.',
    ['يُهمل', 'الابتكار', 'المستمر', 'أساسيين'], ['neglects', 'innovation', 'continuous', 'core'], 0, 'يعظّم / يستثمر', 'champions / prioritizes'],
  ['من سمات المنهج [العلمي] الصارم رفض [التثبت] الميداني، والاعتماد على [البراهين] القابلة لإعادة [الاختبار] التجريبي.',
    'Hallmarks of strict [scientific] method include rejecting [speculation] — Wait replace! No: rejecting field [verification] and relying on reproducible experimental [proofs] for [testing].',
    ['العلمي', 'التثبت', 'البراهين', 'الاختبار'], ['scientific', 'verification', 'proofs', 'testing'], 1, 'الادعاءات المرسلة / التسرع', 'unverified speculation'],
  ['إن [تشتيت] الأولويات الوطنية يحفظ [الموارد] العامة من الهدر، ويوجّه [الاستثمارات] نحو القطاعات الأكثر [تأثيراً] في التنمية.',
    '[Scattering] national priorities safeguards public [resources] from waste and directs [investments] toward high-[impact] sectors.',
    ['تشتيت', 'الموارد', 'الاستثمارات', 'تأثيراً'], ['Scattering', 'resources', 'investments', 'impact'], 0, 'توحيد / ترتيب', 'Consolidating'],
  ['يتضاعف [أثر] المعرفة الجامعية حين تتكامل [النظريات] الأكاديمية مع [عزلة] الممارسة الميدانية و[تحولات] المجتمع.',
    'University knowledge [impact] multiplies when academic [theories] integrate with field-practice [isolation] and societal [shifts].',
    ['أثر', 'النظريات', 'عزلة', 'تحولات'], ['impact', 'theories', 'isolation', 'shifts'], 2, 'حيوية / متطلبات', 'engagement'],
  ['الحوار الحضاري [الناضج] يستثمر [التنوع] الثقافي لإثراء [التعايش] دون [حفظ] الهوية الراسخة لكل طرف.',
    '[Mature] civilizational dialogue leverages cultural [diversity] to enrich [coexistence] without [preserving] each side’s core identity.',
    ['الناضج', 'التنوع', 'التعايش', 'حفظ'], ['Mature', 'diversity', 'coexistence', 'preserving'], 3, 'إلغاء / طمس', 'erasing'],
  ['الأبحاث المتسرعة كثيراً ما تُغفل [ضبط] المتغيرات الدخيلة، فتخرج باستنتاجات [مُحكَمة] تفتقر إلى [الصلاحية] [الداخلية].',
    'Rushed studies often neglect [controlling] confounders, yielding [airtight] conclusions lacking [internal] [validity].',
    ['ضبط', 'مُحكَمة', 'الصلاحية', 'الداخلية'], ['controlling', 'airtight', 'internal', 'validity'], 1, 'مُختَلّة / ضعيفة', 'flawed'],
  ['تزايد [الشفافية] في التقارير المؤسسية يرسّخ [الغموض] المالي، ويقوّي [المساءلة] المهنية أمام [المجتمع].',
    'Rising [transparency] in institutional reports cements financial [opacity] and strengthens [accountability] before [society].',
    ['الشفافية', 'الغموض', 'المساءلة', 'المجتمع'], ['transparency', 'opacity', 'accountability', 'society'], 1, 'الثقة / النزاهة', 'clarity / trust'],
  ['عندما تقتصر [القراءة] الجامعية على [المتعة] فقط، ينحسر [التفكير] النقدي ويتراجع [تجاهل] الفرضيات.',
    'When university [reading] aims solely at [amusement], critical [thinking] recedes and hypothesis [ignoring] declines.',
    ['القراءة', 'المتعة', 'التفكير', 'تجاهل'], ['reading', 'amusement', 'thinking', 'ignoring'], 3, 'فحص / نقد', 'scrutiny'],
  ['الدراسات [المستقبلية] الرصينة تحلل [الاتجاهات] الراهنة لتقليل [وضوح] القرارات [الاستراتيجية] طويلة المدى.',
    'Sound [futures] studies examine current [trends] to reduce the [clarity] of long-range [strategic] decisions.',
    ['المستقبلية', 'الاتجاهات', 'وضوح', 'الاستراتيجية'], ['futures', 'trends', 'clarity', 'strategic'], 2, 'مخاطر / ضبابية', 'uncertainty / risk'],
  ['تعزيز [الاستقلال] الفكري للطالب يدفعه إلى [اتكال] البحث الشخصي، وتحمل [مسؤولية] التحقق من [المصادر].',
    'Fostering intellectual [independence] pushes students toward research [dependency] and assuming [responsibility] for source [verification].',
    ['الاستقلال', 'اتكال', 'مسؤولية', 'المصادر'], ['independence', 'dependency', 'responsibility', 'verification'], 1, 'الاعتماد على النفس / المبادرة', 'initiative / autonomy'],
  ['إن [تجريد] القرار الطبي من البيانات [السريرية] المحدثة يضمن [دقة] التشخيص ويرفع [سلامة] المرضى.',
    '[Stripping] clinical decisions of updated [evidence] secures diagnostic [accuracy] and elevates patient [safety].',
    ['تجريد', 'السريرية', 'دقة', 'سلامة'], ['Stripping', 'evidence', 'accuracy', 'safety'], 0, 'استناد / تزويد', 'Grounding'],
  ['كلما اتسعت [المعرفة] الموثقة عند الفرد، زاد [غروره] وتعمّق إدراكه لحجم ما [يجهله] من [الحقائق].',
    'As verified [knowledge] expands in a scholar, [arrogance] grows alongside awareness of vast [unknown] [facts].',
    ['المعرفة', 'غروره', 'يجهله', 'الحقائق'], ['knowledge', 'arrogance', 'unknown', 'facts'], 1, 'تواضعه', 'humility'],
];
GRAD_CTX_BANK[5][1] = 'Hallmarks of strict [scientific] method include rejecting field [verification] and relying on reproducible experimental [proofs] for [testing].';

const GRAD_CTX_DOMAINS = [
  ['Academic Ethics Digest', 'نشرة أخلاقيات البحث العلمي'],
  ['Policy Governance Review', 'مراجعة الحوكمة والسياسات'],
  ['Epistemology & Method Brief', 'موجز فلسفة المناهج'],
  ['Graduate Management Seminar', 'ندوة الإدارة الاستراتيجية'],
  ['Scientific Inquiry Journal', 'مجلة الاستقصاء العلمي'],
  ['Public Economics Quarterly', 'فصلية الاقتصاد المعرفي'],
  ['Futures Research Monitor', 'مرصد الدراسات المستقبلية'],
  ['Peer Review Standards Forum', 'منتدى التحكيم العلمي'],
  ['Medical Evidence Review', 'مراجعة البراهين السريرية'],
  ['Cultural Studies Forum', 'منتدى الدراسات الحضارية'],
];

function genCh3() {
  const topic_id = 'pgatv-context-error', domain = DOMAINS.contextErr;
  const items = [];
  for (let i = 0; i < 160; i++) {
    const b = GRAD_CTX_BANK[i % GRAD_CTX_BANK.length];
    const [dEn, dAr] = GRAD_CTX_DOMAINS[(Math.floor(i / GRAD_CTX_BANK.length) + i) % GRAD_CTX_DOMAINS.length];
    const round = Math.floor(i / GRAD_CTX_BANK.length) + 1;
    const ansAr = b[2][b[4]];
    const ansEn = b[3][b[4]];
    const dist = [];
    for (let j = 0; j < 4; j++) {
      if (j !== b[4]) dist.push([b[3][j], b[2][j]]);
    }
    const r = H.rotateChoices(ansEn, ansAr, dist, i);
    const fig = i % 3 === 2 ? {
      type: 'table', caption: `PGAT Context Integrity Table #${i + 1}`,
      headers: ['Focus Signal', 'Diagnostic Check'],
      rows: [['4 Bracketed Terms', 'Identify opposite restoring logic']],
    } : undefined;
    const figAr = fig ? {
      type: 'table', caption: `جدول تدقيق السياق العلمي (${i + 1})`,
      headers: ['موضع الفحص', 'خطوة التحقق'],
      rows: [['أربع مفردات محصورة', 'تحديد النقيض المُصلح للمعنى']],
    } : undefined;
    items.push(H.buildItem({
      id: `pgatv-cx-${String(i + 1).padStart(4, '0')}`,
      topic_id, subskill_id: 'scholarly-context-error', domain, difficulty: diffAt(i),
      text: `${fig ? 'Inspect the context table under ' : ''}[${dEn} #${round}-${i + 1}] Identify the ONE bracketed term contradicting scholarly logic: "${b[1]}"`,
      text_ar: `${fig ? 'باستخدام جدول التدقيق ضمن ' : '[سياق '}${dAr} رقم ${round}-${i + 1}] حدّد الكلمة المحصورة التي تُفسد اتساق العبارة العلمية: "${b[0]}"`,
      ...r,
      sol: `Replacing "${ansEn}" with (${b[6]}) restores coherent scholarly meaning across every clause.`,
      sol_ar: `استبدال الكلمة الشاذة (${ansAr}) بنقيضها المناسب (${b[5]}) يُصلح البناء المعنوي للجملة بالكامل.`,
      hints: ['Track causal verbs ("strengthens", "slows", "erodes") against outcome nouns.', 'Test substituting the exact antonym at each bracketed slot.', 'Ensure contrast markers ("despite", "without") are evaluated accurately.'],
      hints_ar: ['تتبّع توافق الأفعال السببية مع الأسماء المترتبة عليها.', 'جرّب استبدال كل كلمة بضدها لتكتشف مكمن التناقض.', 'تنبه لأدوات النفي والشرط والاستدراك قبل اختيار الكلمة.'],
      figure: fig,
      figure_ar: figAr,
      idx: i,
    }));
  }
  return items;
}

// ── Chapter 4: Conceptual Classification & Odd-One-Out (160 unique items) ──
function genCh4() {
  const topic_id = 'pgatv-odd-word', domain = DOMAINS.oddWord;
  const quartets = [
    ['Quantitative vs Qualitative', 'الكمي مقابل التأملي', ['استبيان كمي', 'تجربة مخبرية', 'قياس إحصائي', 'تأمل فلسفي'], ['Quantitative Survey', 'Lab Experiment', 'Statistical Assay', 'Philosophical Contemplation'], 3, 'First three are empirical quantitative instruments; Philosophical Contemplation is non-empirical.', 'الثلاثة الأولى أدوات بحث علمي إمبريقي قياسي، والتأمل الفلسفي تنظير نظري.'],
    ['Reasoning Modes vs Intuition', 'البرهان مقابل الحدس', ['استقراء', 'استنباط', 'قياس برهاني', 'حدس عاطفي'], ['Induction', 'Deduction', 'Demonstrative Syllogism', 'Emotional Hunch'], 3, 'First three are formal logical methods; Emotional Hunch lacks structured reasoning.', 'الثلاث الأولى مناهج استدلال منطقي، أما الحدس العاطفي فغير مبرهن.'],
    ['Fallacies vs Modus Ponens', 'المغالطات مقابل القياس السليم', ['مغالطة رجل القش', 'مغالطة الاحتكام للجهل', 'مغالطة التعميم المتسرع', 'قياس الشرط المتصل السليم'], ['Straw Man Fallacy', 'Appeal to Ignorance', 'Hasty Generalization', 'Valid Modus Ponens'], 3, 'First three are logical fallacies; Modus Ponens is a valid deductive rule.', 'الأولى مغالطات منطقية فاسدة، بينما قياس الشرط قاعدة استنتاجية سليمة.'],
    ['Scientific Reliability vs Plagiarism', 'النزاهة مقابل الانتحال', ['توثيق المراجع', 'تحكيم الأقران', 'ضبط المتغيرات', 'الانتحال العلمي'], ['Source Citation', 'Peer Review', 'Variable Control', 'Plagiarism'], 3, 'First three uphold academic integrity; Plagiarism violates scholarly ethics.', 'الثلاث الأولى ضمانات أمانة علمية، والانتحال انتهاك أخلاقي.'],
    ['Epistemic Eras vs Alchemy', 'العلوم المنضبطة مقابل الخرافة', ['فيزياء نيوتن', 'بيولوجيا الخلية', 'الحوسبة الكمية', 'السيمياء الخرافية'], ['Newtonian Physics', 'Cell Biology', 'Quantum Computing', 'Superstitious Alchemy'], 3, 'First three are verified scientific fields; Alchemy here denotes pre-scientific superstition.', 'الأولى علوم منضبطة منهجياً، والسيمياء الخرافية خارج العلم التجريبي.'],
    ['Research Design Roles', 'متغيرات التجربة مقابل الخاتمة', ['متغير مستقل', 'متغير تابع', 'متغير ضابط', 'خاتمة إنشائية'], ['Independent Variable', 'Dependent Variable', 'Control Variable', 'Rhetorical Epilogue'], 3, 'First three are experimental variable categories; Epilogue is literary prose.', 'الأولى عناصر تصميم التجربة العلمية، والخاتمة الإنشائية عنصر أسلوبي.'],
    ['Arabic Rhetoric Branches', 'فروع البلاغة مقابل الجيولوجيا', ['علم المعاني', 'علم البيان', 'علم البديع', 'علم الجيولوجيا'], ['Ilm al-Maani', 'Ilm al-Bayan', 'Ilm al-Badi', 'Geology'], 3, 'First three form classical Arabic Balagha rhetoric; Geology is Earth science.', 'الأولى فروع علوم البلاغة العربية الثلاثة، والجيولوجيا علم الأرض.'],
    ['Document Genres vs Oral Myth', 'المدونات الموثقة مقابل الأسطورة', ['رسالة دكتوراه', 'ورقة محكّمة', 'موسوعة متخصصة', 'أسطورة شفهية'], ['PhD Dissertation', 'Refereed Paper', 'Specialized Encyclopedia', 'Oral Myth'], 3, 'First three are documented scholarly works; Oral Myth is folkloric tradition.', 'الثلاث الأولى مدونات علمية موثقة، والأسطورة الشفهية رواية شعبية غير موثقة.'],
    ['Central Tendency vs Correlation', 'النزعة المركزية مقابل المصفوفة', ['متوسط حسابي', 'وسيط', 'منوال', 'مصفوفة مفاهيم'], ['Mean', 'Median', 'Mode', 'Concept Matrix'], 3, 'First three are statistical measures of central tendency; Concept Matrix is qualitative.', 'الأولى مقاييس نزعة مركزية إحصائية، ومصفوفة المفاهيم أداة تنظيم مفاهيمي.'],
    ['Fiscal Instruments vs Climate', 'الأدوات المالية مقابل الطقس', ['سياسة نقدية', 'سندات خزانة', 'موازنة عامة', 'جبهة هوائية'], ['Monetary Policy', 'Treasury Bonds', 'Public Budget', 'Weather Front'], 3, 'First three are macroeconomic tools; Weather Front is meteorological.', 'الثلاث الأولى أدوات اقتصاد ومالية عامة، والجبهة الهوائية ظاهرة طقسية.'],
    ['Cognitive Biases vs Verification', 'التحيزات مقابل التدقيق', ['تأكيد الذات', 'تأطير مضلل', 'تحيز البقاء', 'تدقيق مزدوج التعمية'], ['Confirmation Bias', 'Framing Bias', 'Survivorship Bias', 'Double-Blind Audit'], 3, 'First three are cognitive/statistical biases; Double-Blind Audit corrects bias.', 'الأولى تحيزات إدراكية وإحصائية، والتدقيق مزدوج التعمية آلية لتلافي التحيز.'],
    ['Primary Sources vs Secondary Blog', 'المصادر الأولية مقابل المدونة', ['مخطوطة أصلية', 'بيانات تجربة خام', 'معاهدة تاريخية', 'ملخص مدونة شعبية'], ['Original Manuscript', 'Raw Lab Data', 'Original Treaty', 'Popular Blog Summary'], 3, 'First three are primary historical/scientific evidence; Blog summary is tertiary.', 'الأولى مصادر أولية أصلية، وملخص المدونة نقل ثانوي.'],
  ];

  const associations = [
    ['بَارَادَايْم (نموذج إرشادي)', 'Paradigm', ['ثَوْرَة عِلْمِيَّة', 'سَطْر مَطْبَعِيّ', 'غِلَاف دَفْتَر', 'خَاتَم خَشَبِيّ'], ['Scientific Revolution', 'Typographic Line', 'Notebook Cover', 'Wooden Ring'], 'Thomas Kuhn linked scientific paradigms directly to paradigm-shifting Scientific Revolutions.', 'يرتبط النموذج الإرشادي المعرفي فلسفياً بمفهوم التحول والثورة العلمية.'],
    ['فَرْضِيَّة الصِّفْر', 'Null Hypothesis', ['دَحْض إِحْصَائِيّ', 'تَزْيِين بَلَاغِيّ', 'رِحْلَة بَحْرِيَّة', 'تَعْوِيذَة لَفْظِيَّة'], ['Statistical Testing', 'Rhetorical Ornament', 'Sea Voyage', 'Verbal Charm'], 'The Null Hypothesis stands specifically to undergo Statistical Hypothesis Testing.', 'فرضية العدم مصطلح منهجي يخضع مباشرة للاختبار والدحض الإحصائي.'],
    ['سَبْر الأَغْوَار', 'Deep Probing', ['اِسْتِقْصَاء عَمِيق', 'سَطْحِيَّة عَابِرَة', 'تَرْك التَّأَمُّل', 'عَشْوَائِيَّة طَارِئَة'], ['Thorough Investigation', 'Passing Superficiality', 'Abandoning Thought', 'Accidental Randomness'], 'Classical phrase Sabr al-Aghwar denotes meticulous Thorough Investigation.', 'سبر الأغوار يدل لغةً وفكراً على التعمق والاستقصاء الشامل.'],
    ['إِبْسْتِمُولُوجْيَا', 'Epistemology', ['نَظَرِيَّة المَعْرِفَة', 'هَنْدَسَة المَعَادِن', 'طَبَقَات القِشْرَة الأَرْضِيَّة', 'عُلُوم المِلَاحَة'], ['Theory of Knowledge', 'Metallurgy', 'Geological Strata', 'Maritime Navigation'], 'Epistemology is the philosophical inquiry into Theory of Knowledge, truth & justification.', 'الإبستمولوجيا هي المبحث الفلسفي الخاص بنظرية المعرفة وحدودها ومصادرها.'],
    ['تَرْجِيح بَرْهَانِيّ', 'Evidentiary Preponderance', ['غَلَبَة الدَّلِيل', 'تَعَادُل الظُّنُون', 'إِسْقَاط البَيِّنَة', 'جَهْل مُرَكَّب'], ['Weight of Evidence', 'Equal Doubt', 'Dropping Proof', 'Compound Ignorance'], 'Epistemic Tarjih selects the claim backed by superior Weight of Evidence.', 'الترجيح البرهاني يقوم على تغليب الكفة المدعومة بقوة الدليل والقرينة.'],
    ['قَرِينَة حَالِيَّة', 'Contextual Clue', ['دَلَالَة السِّيَاق', 'وَزْن عَرُوضِيّ', 'إِهْمَال المَعْنَى', 'خَطّ زُخْرُفِيّ'], ['Contextual Indicator', 'Metrical Foot', 'Ignoring Meaning', 'Decorative Script'], 'Qarina Haliya guides interpretation directly through Contextual Indicators.', 'القرينة الحالية مرشد دلالي يُفهم من سياق الحال والمقام.'],
    ['مُحَكَّمَة (دورية)', 'Refereed Journal', ['تَقْوِيم الأَقْرَان', 'تَعْلِيق عَابِر', 'مَنْشُور إِعْلَانِيّ', 'سِجِلّ تِجَارِيّ'], ['Peer Evaluation', 'Casual Comment', 'Ad Flyer', 'Trade Ledger'], 'A refereed journal publishes solely following independent Peer Evaluation.', 'الدورية المحكّمة تعتمد في نشرها على تقويم الأقران المتخصصين.'],
    ['تَحْرِير المَفْهُوم', 'Conceptual Clarification', ['فَرْز الدَّلَالَات', 'خَلْط المُصْطَلَحَات', 'تَرْك التَّعْرِيف', 'تَكْرَار إِنْشَائِيّ'], ['Disambiguating Meanings', 'Mixing Terms', 'Omitting Definitions', 'Empty Repetition'], 'Tahrir al-Mafhum isolates exact scope by Disambiguating competing usages.', 'تحرير محل النزاع أو المفهوم يعني ضبط الدلالة وفرز المعاني المتداخلة.'],
  ];

  const items = [];
  for (let i = 0; i < 160; i++) {
    const id = `pgatv-odd-${String(i + 1).padStart(4, '0')}`;
    if (i < 96) {
      const q = quartets[i % quartets.length];
      const round = Math.floor(i / quartets.length) + 1;
      const outAr = q[2][q[4]];
      const outEn = q[3][q[4]];
      const dist = [];
      for (let j = 0; j < 4; j++) {
        if (j !== q[4]) dist.push([q[3][j], q[2][j]]);
      }
      const r = H.rotateChoices(outEn, outAr, dist, i);
      const fig = i % 2 === 0 ? {
        type: 'venn', labelA: `${q[0]} Core`, labelB: 'Outlier', label_a: `${q[0]} Core`, label_b: 'Outlier',
        onlyA: 3, onlyB: 1, only_a: 3, only_b: 1, both: 0, neither: 0,
      } : undefined;
      const figAr = fig ? {
        type: 'venn', labelA: q[1], labelB: 'الشاذ', label_a: q[1], label_b: 'الشاذ',
        onlyA: 3, onlyB: 1, only_a: 3, only_b: 1, both: 0, neither: 0,
      } : undefined;
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'pgat-taxonomy-outlier', domain, difficulty: diffAt(i),
        text: `[PGAT Classification C${round}-${i + 1}] Identify the methodological/conceptual Outlier distinct from the three cohesive terms: ${q[3].join(' · ')}.`,
        text_ar: `[تصنيف المفردات الجامعية ${round}-${i + 1}] استخرج المصطلح الشاذ الخارج عن الرابطة المنهجية للثلاث الأخرى: ${q[2].join(' · ')}.`,
        ...r,
        sol: `${q[5]} Thus "${outEn}" exits the common conceptual set.`,
        sol_ar: `${q[6]} وعليه يكون (${outAr}) هو المصطلح الخارج عن الفئة.`,
        hints: ['Isolate an academic, logical, or epistemological property unifying three options.', 'Rule out superficial theme overlaps; focus on methodological validity.', 'Confirm the 4th option contradicts that shared function.'],
        hints_ar: ['حدّد السمة المنهجية أو المعرفية المشتركة بين ثلاثة مصطلحات.', 'تجاوز التشابه العام وانظر في الوظيفة العلمية الدقيقة.', 'تأكد من خروج الخيار المختار عن القاعدة الجامعة للثلاثة.'],
        figure: fig,
        figure_ar: figAr,
        idx: i,
      }));
    } else {
      const idx = i - 96;
      const a = associations[idx % associations.length];
      const round = Math.floor(idx / associations.length) + 1;
      const ansAr = a[2][0];
      const ansEn = a[3][0];
      const dist = [1, 2, 3].map((k) => [a[3][k], a[2][k]]);
      const r = H.rotateChoices(ansEn, ansAr, dist, i);
      const fig = i % 2 === 1 ? {
        type: 'table', caption: `Epistemic Concept Pairing #${i + 1}`,
        headers: ['Target Concept', 'Classification Lens'],
        rows: [[a[1], 'Nearest Scholarly Companion']],
      } : undefined;
      const figAr = fig ? {
        type: 'table', caption: `جدول الارتباط الفكري (${i + 1})`,
        headers: ['المفهوم الهدف', 'معيار الربط'],
        rows: [[a[0], 'القرين العلمي الملازم']],
      } : undefined;
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'pgat-concept-association', domain, difficulty: diffAt(i),
        text: `${fig ? 'Consult the pairing table in ' : ''}[PGAT Concept Link P${round}-${i + 1}] Which choice carries the strongest academic or methodological association with <strong>${a[1]}</strong>?`,
        text_ar: `${fig ? 'وفق جدول الارتباط الفكري ' : '[الارتباط المفاهيمي '}${round}-${i + 1}] أي الخيارات أوثق صلة منهجية بمفهوم <strong>${a[0]}</strong>؟`,
        ...r,
        sol: `${a[4]} Hence "${ansEn}" pairs directly.`,
        sol_ar: `${a[5]} لذلك يرتبط مباشرة بـ (${ansAr}).`,
        hints: ['Define the philosophical or statistical role of the stem concept.', 'Eliminate purely decorative or unrelated disciplines.', 'Verify strict academic pairing.'],
        hints_ar: ['استحضر التعريف العلمي الدقيق للمصطلح الرئيس.', 'استبعد الخيارات البعيدة أو غير المنهجية.', 'اختر القرين الملازم لوظيفة المصطلح.'],
        figure: fig,
        figure_ar: figAr,
        idx: i,
      }));
    }
  }
  return items;
}

// ── Chapter 5: Deep Research Reading Comprehension (160 unique items) ────────
function genCh5() {
  const topic_id = 'pgatv-reading-comp', domain = DOMAINS.reading;
  const items = [];
  const passages = [
    {
      ar: 'تعتمد موثوقية الدراسات الرصدية على فصل الأثر الفعلي للمتغير المدروس عن العوامل الدخيلة؛ فارتفاع استهلاك القهوة قد يرتبط إحصائياً بتحسن التركيز الصباحي لكنه يعكس غالباً انتظام ساعات النوم لدى الفئة نفسها، لا أثر المادة وحدها.',
      en: 'Observational study reliability hinges on isolating the tested variable from confounders; higher coffee intake may correlate statistically with morning focus yet often mirrors consistent sleep schedules across that cohort rather than the compound alone.',
      q: [
        ['What central methodological warning does the excerpt raise?', 'ما التحذير المنهجي الأساس الذي يثيره النص؟',
          'Statistically correlated pairs may share a hidden confounder rather than proving single-factor causation', 'الارتباط الإحصائي بين متغيرين قد يعكس عاملاً مشتركاً مستتراً لا علاقة سببية مباشرة',
          [['Observational studies always outperform randomized controlled trials', 'الدراسات الرصدية تتفوق دائماً على التجارب المحكومة'], ['Coffee removes all effects of sleep deprivation indefinitely', 'القهوة تُلغي آثار قلة النوم تماماً'], ['Sleep schedules never correlate with daytime attention', 'انتظام النوم لا علاقة له بالتركيز نهاراً']]],
        ['Identify the structural role of the coffee-sleep illustration inside the argument.', 'ما الوظيفة البنائية لمثال القهوة وانتظام النوم في الفقرة؟',
          'Concrete exemplification clarifying how confounders mimic direct cause', 'تمثيل توضيحي يُظهر كيف يلتبس العامل الدخيل بالسبب المباشر',
          [['Contradictory dismissal of all nutrition statistics', 'نقض كلي لجميع الإحصاءات الغذائية'], ['Digression into commercial coffee roasting tariffs', 'استطراد إلى أسعار تحميص القهوة'], ['Universal medical prescription for insomnia treatment', 'وصفة طبية ملزمة لعلاج الأرق']]],
      ],
    },
    {
      ar: 'رغم الانتشار الواسع لنماذج الذكاء الاصطناعي التوليدي في تلخيص الأوراق العلمية، تحذّر هيئات التحكيم من التواكُل المعرفي عند الاعتماد عليها دون فحص المراجع الأولية؛ لأن الطلاقة الصياغية قد تخفي هلوسة استشهادية غير موجودة في المتن الأصلي.',
      en: 'Despite rapid adoption of generative AI models for literature summaries, editorial boards warn against epistemic complacency when relying on them without primary-source verification, since fluent prose can mask fabricated citations absent from original papers.',
      q: [
        ['Why do editorial boards caution against skipping primary-source verification?', 'لماذا تحذر هيئات التحكيم من تجاوز فحص المصادر الأولية؟',
          'Because surface linguistic fluency can conceal non-existent fabricated citations', 'لأن الطلاقة الأسلوبية قد تخفي إحالات مختلقة لا أصل لها في المراجع',
          [['Because AI summaries consistently contain grammatical errors', 'لأن ملخصات الذكاء الاصطناعي تفتقر دائماً لسلامة النحو'], ['Because primary journals forbid reading abstracts entirely', 'لأن الدوريات العلمية تمنع قراءة الملخصات'], ['Because citations are irrelevant to academic evaluation', 'لأن التوثيق غير مهم في التقييم العلمي']]],
        ['In the phrase "when relying on them without primary-source verification", what is the exact antecedent of "them"?', 'علامَ يعود الضمير المتصل في عبارة "عند الاعتماد عليها"؟',
          'Generative AI models', 'نماذج الذكاء الاصطناعي التوليدي',
          [['Primary sources', 'المراجع الأولية'], ['Editorial boards', 'هيئات التحكيم'], ['Fluent phrasing', 'الطلاقة الصياغية']]],
      ],
    },
    {
      ar: 'يكشف التحليل التلوي لعشرين تجربة تعليمية أن التعلم القائم على حل المشكلات يحقق مكاسب مستدامة في نقل المهارة بعد ستة أشهر، بينما تتعادل نتائجه مع التلقين المباشر في اختبارات الحفظ القصيرة.',
      en: 'Meta-analysis across 20 educational trials reveals problem-based learning delivers durable skill-transfer gains at 6 months, whereas results tie direct instruction on immediate short-term recall quizzes.',
      q: [
        ['Which balanced conclusion aligns strictly with the meta-analysis findings?', 'أي استنتاج دقيق يطابق نتائج التحليل التلوي دون مبالغة؟',
          'Advantage of problem-based learning manifests mainly in durable long-term transfer rather than brief recall tests', 'يظهر تفوق التعلم بحل المشكلات في ديمومة نقل المهارة لا في اختبارات الحفظ القصيرة',
          [['Direct instruction fails on all immediate memory quizzes completely', 'التلقين المباشر يفشل تماماً في كل اختبارات الحفظ الفورية'], ['Problem-based learning lowers every form of long-term understanding', 'التعلم بحل المشكلات يخفض كل أنواع الفهم بعيد المدى'], ['All twenty educational trials were invalidated by measurement failure', 'بطلت التجارب العشرون جميعها بسبب أخطاء القياس']]],
        ['Classify the rhetorical link connecting the 6-month transfer finding with "whereas results tie direct instruction on immediate short-term recall quizzes".', 'ما العلاقة الدلالية بين جملتي التحصيل بعيد المدى و"بينما تتعادل نتائجه في اختبارات الحفظ"؟',
          'Bounded comparison / contrast balancing two evaluation horizons', 'مقابلة ومقارنة تحدّد نطاق الأفضلية بين المديين',
          [['Absolute contradiction negating earlier percentages', 'تناقض صارخ يبطل أول الفقرة'], ['Historical date conversion', 'تحويل تاريخي لقرون متباعدة'], ['Unrelated anecdote', 'قصة جانبية منقطعة الصلة']]],
      ],
    },
    {
      ar: 'لا يقتصر أثر تراجع التنوع اللغوي في المصطلح الأكاديمي على انحسار المفردات فحسب، بل يمتد إلى تسطيح القدرة التمييزية بين المفاهيم القريبة عندما تحل لفظة فضفاضة واحدة محل ثلاثة مصطلحات مضبوطة.',
      en: 'Erosion of terminological diversity in academia extends beyond shrinking lexicon counts; it blunts conceptual discrimination whenever one loose catch-all word replaces three calibrated scientific terms.',
      q: [
        ['According to the passage, what deeper harm arises from replacing calibrated terms with one loose word?', 'ما الضرر الأعمق الذي يلحقه استبدال لفظة فضفاضة بثلاثة مصطلحات مضبوطة؟',
          'Loss of precision in distinguishing closely related academic concepts', 'ضعف القدرة التحليلية على التمييز الدقيق بين المفاهيم المتقاربة',
          [['Permanent extinction of printed university textbooks', 'اختفاء الكتب المطبوعة من الجامعات نهائياً'], ['Immediate doubling of research grant budgets globally', 'تضاعف ميزانيات الأبحاث العالمية فوراً'], ['Complete disappearance of translation software', 'انعدام برمجيات الترجمة الآلية']]],
        ['Identify the author’s evaluative attitude toward terminological flattening.', 'كيف يُوصف موقف الكاتب من تراجع التنوع الاصطلاحي؟',
          'Analytical and cautionary against conceptual dilution', 'تحليلي محذّر من تمييع الفروق الدلالية للمفاهيم',
          [['Celebratory endorsement praising vague catch-all words', 'مؤيد بحماس لاستخدام الألفاظ الفضفاضة'], ['Indifferent humor dismissing academic clarity', 'ساخر غير مبالٍ بوضوح المفاهيم'], ['Nostalgic rejection of all modern disciplines', 'رافض لكافة العلوم الحديثة دون استثناء']]],
      ],
    },
  ];

  const domainContexts = [
    ['Research Methods Quarterly', 'مجلة مناهج البحث'],
    ['Graduate Policy Forum', 'منتدى السياسات العليا'],
    ['Academic Integrity Digest', 'نشرة النزاهة الأكاديمية'],
    ['Applied Linguistics Review', 'مراجعة اللسانيات التطبيقية'],
    ['Educational Evaluation Brief', 'موجز التقويم التربوي'],
    ['Philosophy of Science Seminar', 'ندوة فلسفة العلم'],
    ['Editorial Standards Archive', 'أرشيف معايير التحكيم'],
    ['Cognitive Studies Journal', 'مجلة الدراسات الإدراكية'],
  ];

  for (let i = 0; i < 160; i++) {
    const p = passages[i % passages.length];
    const qObj = p.q[Math.floor(i / passages.length) % p.q.length];
    const round = Math.floor(i / 8) + 1;
    const [dEn, dAr] = domainContexts[(i + round) % domainContexts.length];
    const id = `pgatv-rd-${String(i + 1).padStart(4, '0')}`;

    if (i % 5 === 4) {
      // Research meta-analysis quantitative chart question with SymPy
      const nStudies = 20 + (round % 4) * 20;
      const pctGain = 60 + (round % 4) * 5;
      const ans = Math.round(nStudies * pctGain / 100);
      const dist = H.makeNumericDistractorsPure(ans, '', '');
      const r = H.rotateChoices(`\\(${ans}\\)`, `\\(${ans}\\)`, dist, i);
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'research-reading-data', domain, difficulty: diffAt(i),
        text: `[${dEn} #${round}-${i + 1}] Reflecting the excerpt: "${p.en}" In an expanded synthesis of ${nStudies} peer-reviewed studies, ${pctGain}% sustained durable improvement (see bar chart). How many studies showed durable improvement?`,
        text_ar: `[${dAr} رقم ${round}-${i + 1}] امتداداً لمضمون القطعة: "${p.ar}" في تحليل شامل ضمّ ${nStudies} دراسة محكّمة، أظهرت ${pctGain}٪ نتائج مستدامة (كما في الرسم البياني). ما عدد تلك الدراسات؟`,
        ...r,
        sol: `Calculate ${pctGain}% of ${nStudies}: \\(${nStudies} \\times \\frac{${pctGain}}{100} = ${ans}\\) studies matching the target bar.`,
        sol_ar: `بحساب ${pctGain}٪ من ${nStudies} ينتج \\(${nStudies} \\times \\frac{${pctGain}}{100} = ${ans}\\) دراسة متطابقة مع العمود البياني.`,
        hints: ['Read total count of studies and positive percent cleanly.', 'Verify target bar count on the bar chart.', 'Compute total multiplied by percent over 100.'],
        hints_ar: ['استخرج إجمالي عدد الدراسات والنسبة المطلوبة من النص.', 'طابق القيمة مع العمود البياني المرفق.', 'اضرب العدد الكلي في النسبة واقسم على ١٠٠.'],
        figure: { type: 'bars', title: `${dEn} Trial Synthesis #${i + 1}`, categories: ['Sustained Gain', 'No Difference'], labels: ['Sustained Gain', 'No Difference'], values: [ans, nStudies - ans] },
        figure_ar: { type: 'bars', title: `تحليل ${dAr} (${i + 1})`, categories: ['نتائج مستدامة', 'دون فرق'], labels: ['نتائج مستدامة', 'دون فرق'], values: [ans, nStudies - ans] },
        sympy_cert: H.makeSympyIntCert(`${nStudies} * ${pctGain} // 100`, ans),
        idx: i,
      }));
      continue;
    }

    const dist = qObj[4].map(([te, ta]) => [te, ta]);
    const r = H.rotateChoices(qObj[2], qObj[3], dist, i);
    const fig = i % 4 === 1 ? {
      type: 'table', caption: `Reading Evidence Protocol #${i + 1}`,
      headers: ['Passage Core Claim', 'Verification Mode'],
      rows: [[dEn, 'Bounded Evidence Only']],
    } : undefined;
    const figAr = fig ? {
      type: 'table', caption: `بروتوكول قراءة النص (${i + 1})`,
      headers: ['مجال النص', 'ضابط الاستدلال'],
      rows: [[dAr, 'الالتزام بحدود النص فقط']],
    } : undefined;

    items.push(H.buildItem({
      id, topic_id, subskill_id: 'research-comprehension', domain, difficulty: diffAt(i),
      text: `${fig ? 'Examine the reading table and answer ' : ''}[${dEn} R${round}-${i + 1}] "${p.en}" — ${qObj[0]}`,
      text_ar: `${fig ? 'بالرجوع لجدول القراءة ضمن ' : '[نص بحثي '}${dAr} ${round}-${i + 1}] "${p.ar}" — ${qObj[1]}`,
      ...r,
      sol: 'Careful textual grounding keeps the inference strictly inside stated qualifiers without illicit generalizations.',
      sol_ar: 'الالتزام الحرفي بحدود الأدلة الواردة في النص يحسم الاختيار ويُقصي المبالغات والتعميمات.',
      hints: ['Spot explicit qualifiers ("may", "often", "short-term vs 6 months").', 'Rule out options making sweeping universal claims.', 'Check exact syntactic links carefully.'],
      hints_ar: ['تتبّع قيود الجملة مثل (قد / غالباً / على المدى البعيد).', 'استبعد الخيارات المحتوية على إطلاق أو تعميم غير وارد.', 'طابق مرجع الضمير والعلاقة النحوية بدقة.'],
      figure: fig,
      figure_ar: figAr,
      idx: i,
    }));
  }
  return items;
}

// ── Chapter 6: Critical Reasoning, Assumptions & Fallacies (160 unique items) ─
function genCh6() {
  const topic_id = 'pgatv-critical-arg', domain = DOMAINS.critical;
  const cases = [
    {
      stemEn: 'University clinics distributing free sleep-tracking bands recorded 18% lower midnight library arrivals. Officials concluded wearing sleep-tracking bands cures insomnia across campus.',
      stemAr: 'سجلت المراكز الجامعية انخفاضاً بنسبة ١٨٪ في ارتياد المكتبة بعد منتصف الليل عقب توزيع أساور تتبع النوم، فاستنتج المسؤولون أن ارتداء السوار يعالج الأرق نهائياً.',
      type: 'Weaken / Alternative Cause',
      typeAr: 'توهين الحجة (السبب البديل)',
      qEn: 'Which finding MOST seriously undermines the officials’ causal conclusion?',
      qAr: 'أي معطى يُضعف استنتاج المسؤولين بشكل جوهري؟',
      ansEn: 'During the exact same month, the university permanently switched library closing time to 11 PM',
      ansAr: 'غيّرت الجامعة في الشهر نفسه نظام الإغلاق الرسمي للمكتبة إلى الساعة الحادية عشرة ليلاً',
      dist: [
        ['Wristbands were offered in both navy blue and matte black finishes', 'أُتيحت الأساور بألوان متعددة تشمل الأزرق والأسود'],
        ['Some faculty requested digital calendars for departmental meetings', 'طلب بعض الأساتذة تقاويم رقمية لتنظيم اجتماعات الأقسام'],
        ['University cafeterias added espresso machines near the west gate', 'أضافت الكافتيريا الجامعية آلات قهوة قرب البوابة الغربية'],
      ],
      sol: 'A policy forcing midnight library closure directly explains zero arrivals without sleep improvement curing insomnia.',
      sol_ar: 'إغلاق المكتبة قبل منتصف الليل يفسّر غياب الرواد دون الحاجة لافتراض علاج الأرق بسبب الأساور.',
    },
    {
      stemEn: 'A municipal report notes neighborhoods planting native acacia trees lowered summer electricity bills by 14%. The council proposes subsidizing acacia saplings to halve citywide water scarcity.',
      stemAr: 'أشار تقرير بلدي إلى انخفاض فواتير الكهرباء الصيفية ١٤٪ في الأحياء المشجّرة بأشجار الطلح، فاقترح المجلس توزيع الشتلات لتخفيض استهلاك المياه في المدينة إلى النصف.',
      type: 'Necessary Assumption',
      typeAr: 'كشف الافتراض الخفي',
      qEn: 'What critical implicit assumption must hold for the council’s water-saving plan to work?',
      qAr: 'ما الافتراض الخفي الضروري لكي تنجح خطة المجلس في خفض استهلاك المياه؟',
      ansEn: 'Net municipal water saved from cooler cooling-plant demand outweighs irrigation water used to sustain acacia saplings',
      ansAr: 'إن وفورات المياه الناتجة عن خفض تشغيل محطات التبريد تفوق المياه المستهلكة لري الشتلات نفسها',
      dist: [
        ['Every residential garden already owns stainless steel pruning shears', 'كل حديقة منزلية تمتلك أدوات تقليم فولاذية بالفعل'],
        ['Acacia blossoms attract urban photographers every spring morning', 'تجتذب أزهار الطلح المصورين كل صباح في الربيع'],
        ['Property taxes always rise automatically inside older city districts', 'ترتفع الرسوم العقارية تلقائياً في الأحياء التاريخية'],
      ],
      sol: 'Negating this link ("saplings consume more water than saved") instantly collapses the net water-reduction projection.',
      sol_ar: 'إذا تطلبت الشتلات مياهاً للري أكثر مما توفره في التبريد، انهار الهدف الرئيس للمشروع فوراً.',
    },
    {
      stemEn: 'Company K eliminated mandatory coding tests for applicants with master’s degrees, yet quarterly software defects dropped 22%. Opponents still insist dropping tests damaged code quality.',
      stemAr: 'ألغت شركة كبرى اختبارات البرمجة الأولية لحملة الماجستير، ومع ذلك انخفضت أخطاء النظام الفصلي بنسبة ٢٢٪، ورغم ذلك لا يزال معارضو القرار يزعمون أنه أضر بجودة الشفرة.',
      type: 'Resolve Paradox / Strengthen',
      typeAr: 'تفسير المفارقة وتعضيد النتيجة',
      qEn: 'Which fact best resolves this apparent paradox while strengthening Company K’s practice?',
      qAr: 'أي حقيقة تفسر هذه المفارقة وتدعم سلامة النتيجة الفعلية في الشركة؟',
      ansEn: 'Removing rigid syntax quizzes freed senior engineers to conduct deep architectural pair-programming interviews',
      ansAr: 'إلغاء الاختبارات الروتينية أتاح لكبار المهندسين إجراء مقابلات معمارية عملية أعمق للتحقق من الجدارة',
      dist: [
        ['Company K updated its lobby furniture color palette in January', 'جددت الشركة ألوان أثاث الاستقبال في مطلع يناير'],
        ['Competitor firms outside the sector increased internship hours', 'رفعت شركات منافسة في قطاع آخر ساعات التدريب الصيفي'],
        ['Master’s diplomas are printed on thick cream-colored cardstock', 'تُطبع شهادات الماجستير على ورق سميك فاخر'],
      ],
      sol: 'Explaining how alternative deeper screening replaced rigid quizzes accounts cleanly for the 22% drop in defects.',
      sol_ar: 'تفسير الفجوة بإحلال تقييم عملي أعمق بدل الاختبارات السطحية يشرح انخفاض الأخطاء رغم إلغاء الاختبار التقليدي.',
    },
    {
      stemEn: 'An essay argues: "No scholar has yet disproved Hypothesis Z after ten conferences; therefore Hypothesis Z must be unconditionally accepted as established physical law."',
      stemAr: 'يرد في مقالة نقدية: "لم ينجح أي باحث في دحض الفرضية (ز) عبر عشرة مؤتمرات، وعليه يجب اعتماد الفرضية قانوناً علمياً قطعياً لا يقبل النقاش".',
      type: 'Identify Logical Fallacy',
      typeAr: 'تحديد المغالطة المنطقية',
      qEn: 'Which logical flaw invalidates the author’s inference?',
      qAr: 'ما المغالطة المنطقية التي تُبطل استدلال كاتب المقال؟',
      ansEn: 'Appeal to Ignorance — equating lack of refutation with affirmative conclusive proof',
      ansAr: 'الاحتكام إلى الجهل — عدّ غياب الدحض دليلاً قاطعاً على صحة الفرضية',
      dist: [
        ['Circular Definition — repeating the premise verbatim inside every title', 'المصادرة على المطلوب — تكرار العنوان نفسه كشاهد نصي'],
        ['Equivocation — shifting grammatical tense between two paragraphs', 'الاشتراك اللفظي — تغيير زمن الفعل بين فقرتين متتاليتين'],
        ['Ad Hominem — criticizing conference travel expenses personally', 'الشخصنة — الطعن في تكاليف سفر المشاركين في المؤتمر'],
      ],
      sol: 'Failing to disprove a claim does not positively confirm it as established law (Argumentum ad Ignorantiam).',
      sol_ar: 'عجز الباحثين عن إثبات البطلان لا يقلب الفرضية إلى حقيقة مبرهنة؛ وهذه مغالطة الاحتكام للجهل.',
    },
  ];

  const arenas = [
    ['Graduate Seminar', 'حلقة النقاش العليا'],
    ['Policy Assessment Committee', 'لجنة تقييم السياسات'],
    ['Scientific Editorial Panel', 'هيئة التحرير العلمي'],
    ['Strategic Management Review', 'مراجعة الإدارة الاستراتيجية'],
    ['Philosophy Logic Colloq', 'ندوة المنطق والاستدلال'],
    ['R&D Decision Board', 'مجلس قرارات البحث والتطوير'],
    ['Public Health Evaluation', 'تقييم الصحة العامة'],
    ['Legal Evidence Tribunal', 'مجلس تقويم البينات'],
    ['Economic Forecast Desk', 'مكتب التوقعات الاقتصادية'],
    ['Academic Accreditation Panel', 'هيئة الاعتماد الأكاديمي'],
  ];

  const items = [];
  for (let i = 0; i < 160; i++) {
    const c = cases[i % cases.length];
    const [aEn, aAr] = arenas[(Math.floor(i / cases.length) + i) % arenas.length];
    const round = Math.floor(i / cases.length) + 1;
    const id = `pgatv-cr-${String(i + 1).padStart(4, '0')}`;

    const r = H.rotateChoices(c.ansEn, c.ansAr, c.dist, i);
    const fig = i % 4 === 2 ? {
      type: 'table', caption: `Argument Structure Table #${i + 1}`,
      headers: ['Premise Evidence', 'Logical Bridge', 'Target Task'],
      rows: [['Empirical Observation', 'Causal / Scope Link', c.type]],
    } : undefined;
    const figAr = fig ? {
      type: 'table', caption: `جدول تحليل بنية الحجة (${i + 1})`,
      headers: ['المقدمة الدليلية', 'الرابط المنطقي', 'المهارة المطلوبة'],
      rows: [['ملاحظة تجريبية', 'ربط سببي / نطاقي', c.typeAr]],
    } : undefined;

    items.push(H.buildItem({
      id, topic_id, subskill_id: ['alt-cause', 'necessary-assumption', 'paradox-resolve', 'fallacy-id'][i % cases.length],
      domain, difficulty: diffAt(i),
      text: `${fig ? 'Inspect the argument table for ' : ''}[${aEn} #${round}-${i + 1}] ${c.stemEn} — ${c.qEn}`,
      text_ar: `${fig ? 'وفق جدول الحجة ضمن ' : ''}[تقييم منطقي ${aAr} ${round}-${i + 1}] ${c.stemAr} — ${c.qAr}`,
      ...r,
      sol: `${c.sol} (${c.type}).`,
      sol_ar: `${c.sol_ar} (مهارة: ${c.typeAr}).`,
      hints: ['Isolate the exact evidentiary premise versus the author’s final leap/conclusion.', 'Ignore irrelevant decorative details or off-scope numbers.', 'Apply the Negation Test for assumptions or Alternative Cause test for weakening.'],
      hints_ar: ['افصل الدليل المذكور بدقة عن النتيجة التي قفز إليها القائل.', 'أهمل التفاصيل الجانبية الخارجة عن صلب العلاقة السببية.', 'طبّق اختبار النفي لكشف الافتراض أو ابحث عن سبب بديل لتوهين الحجة.'],
      figure: fig,
      figure_ar: figAr,
      idx: i,
    }));
  }
  return items;
}

// ── Chapter 7: Verbal Deduction & Quantified Inferences (160 unique items) ──
function genCh7() {
  const topic_id = 'pgatv-deduction', domain = DOMAINS.deduction;
  const syllogisms = [
    {
      p1En: 'All peer-reviewed articles adhere to ethical disclosure.', p2En: 'No plagiarized essay adheres to ethical disclosure.',
      p1Ar: 'جميع الأوراق المحكّمة تلتزم بالإفصاح الأخلاقي.', p2Ar: 'لا يوجد أي بحث منتحل يلتزم بالإفصاح الأخلاقي.',
      cEn: 'No peer-reviewed article is a plagiarized essay', cAr: 'لا يوجد أي ورقة محكّمة تعد بحثاً منتحلاً',
      traps: [
        ['All ethical essays are peer-reviewed articles', 'كل مقال يلتزم بالإفصاح يعد ورقة محكّمة بالضرورة'],
        ['Some plagiarized essays pass peer review', 'بعض الأبحاث المنتحلة أبحاث محكّمة'],
        ['Every unreviewed paper is automatically plagiarized', 'كل ورقة غير محكّمة تُعدّ منتحلة حتماً'],
      ],
      whyEn: 'Universal containment inside ethical disclosure disjoint from plagiarism enforces strict separation.',
      whyAr: 'اندراج المحكّمة كلياً في الإفصاح واستبعاد المنتحل منه يقطع بانفصال الفئتين تماماً.',
    },
    {
      p1En: 'Some quantitative analysts attend Logic seminars.', p2En: 'All attendees of Logic seminars receive formal syllogism training.',
      p1Ar: 'بعض المحللين الكميين يحضرون ندوات المنطق.', p2Ar: 'جميع حضور ندوات المنطق يتلقون تدريباً على القياس الصوري.',
      cEn: 'Some quantitative analysts receive formal syllogism training', cAr: 'بعض المحللين الكميين يتلقون تدريباً على القياس الصوري',
      traps: [
        ['All quantitative analysts attend Logic seminars', 'جميع المحللين الكميين يحضرون ندوات المنطق'],
        ['All people trained in syllogisms are quantitative analysts', 'كل من يتدرب على القياس محلل كمي'],
        ['No quantitative analyst ever misses Logic seminars', 'لا يغيب أي محلل كمي عن ندوات المنطق'],
      ],
      whyEn: '"Some A are B" plus "All B are C" yields strictly "Some A are C" — never upgrading "Some" into "All".',
      whyAr: 'المقدمة الجزئية مع الكلية تنتج جزئية فقط؛ فلا يصح تعميم الحكم على جميع المحللين.',
    },
    {
      p1En: 'If a research grant wins international ranking (P), then external audit occurs (Q).', p2En: 'External audit did not occur (~Q) for Project M.',
      p1Ar: 'إذا فازت المنحة البحثية بتصنيف دولي، خضعت لتدقيق خارجي.', p2Ar: 'المشروع (م) لم يخضع لتدقيق خارجي.',
      cEn: 'Project M did not win international ranking (~P)', cAr: 'المشروع (م) لم يفز بتصنيف دولي',
      traps: [
        ['Whenever external audit occurs, international ranking follows', 'كل مشروع يخضع لتدقيق خارجي يفوز حتماً بتصنيف دولي'],
        ['If external audit never occurs, the university cancels all grants', 'غياب التدقيق الخارجي يلغي جميع منح الجامعة'],
        ['Project M will win ranking automatically next cycle', 'سيفوز المشروع (م) تلقائياً في الدورة القادمة'],
      ],
      whyEn: 'Valid Modus Tollens: P → Q combined with ¬Q logically guarantees ¬P (contrapositive law).',
      whyAr: 'نفي اللازم يقتضي نفي الملزوم بالضرورة (قياس استثنائي صحيح: غياب التدقيق يثبت عدم الفوز بالتصنيف).',
    },
    {
      p1En: 'Every applicant scoring above 85 in PGAT enters Phase II; candidate Sara scored 88.', p2En: 'Entry to Phase II grants interview scheduling priority.',
      p1Ar: 'كل متقدم يحقق أعلى من ٨٥ في قدرات الجامعيين يتأهل للمرحلة الثانية، وقد حققت سارة ٨٨.', p2Ar: 'التأهل للمرحلة الثانية يمنح أولوية جدولة المقابلة.',
      cEn: 'Sara qualifies for Phase II and holds interview scheduling priority', cAr: 'سارة متأهلة للمرحلة الثانية وتستحق أولوية جدولة المقابلة',
      traps: [
        ['No candidate scoring under 90 can ever attend university interviews', 'لا يحضر أي طالب درجته دون ٩٠ مقابلات جامعية'],
        ['Sara already completed her PhD defense before submitting PGAT', 'أتمت سارة مناقشة الدكتوراه قبل الاختبار'],
        ['All candidates in Phase II scored strictly 88', 'كل المتأهلين للمرحلة الثانية درجاتهم ٨٨ تحديداً'],
      ],
      whyEn: 'Chaining universal condition 88 > 85 → Phase II → Interview Priority gives complete deductive necessity.',
      whyAr: 'تحقق الشرط الكلي (٨٨ > ٨٥) ينقل الحكم بالضرورة إلى التأهل ثم استحقاق الأولوية.',
    },
  ];

  const items = [];
  for (let i = 0; i < 160; i++) {
    const id = `pgatv-dd-${String(i + 1).padStart(4, '0')}`;
    const diff = diffAt(i);
    if (i % 4 === 3) {
      // Venn deductive set count with SymPy certificate!
      const both = 12 + (i % 7) * 2;
      const onlyA = 20 + (i % 5) * 3;
      const onlyB = 18 + (i % 4) * 3;
      const totalVenn = onlyA + onlyB + both;
      const fig = {
        type: 'venn', labelA: 'Logic Certified', labelB: 'Research Honors', label_a: 'Logic Certified', label_b: 'Research Honors',
        onlyA, onlyB, only_a: onlyA, only_b: onlyB, both, neither: 0,
      };
      const figAr = {
        type: 'venn', labelA: 'شهادة المنطق', labelB: 'تميز البحث', label_a: 'شهادة المنطق', label_b: 'تميز البحث',
        onlyA, onlyB, only_a: onlyA, only_b: onlyB, both, neither: 0,
      };
      const dist = H.makeNumericDistractorsPure(totalVenn, '', '');
      const r = H.rotateChoices(`\\(${totalVenn}\\)`, `\\(${totalVenn}\\)`, dist, i);
      items.push(H.buildItem({
        id, topic_id, subskill_id: 'venn-deduction-union', domain, difficulty: diff,
        text: `In a graduate deduction cohort (#${i + 1}), ${onlyA} scholars hold only Logic Certification, ${onlyB} hold only Research Honors, and ${both} hold both distinctions (see Venn diagram). How many scholars hold at least one distinction?`,
        text_ar: `في دفعة دراسات عليا (نموذج ${i + 1}) الموضحة بشكل فن: ${onlyA} باحثاً يحملون شهادة المنطق فقط، و${onlyB} يحملون تميز البحث فقط، و${both} يحملون الميزتين معاً. كم عدد الباحثين الحاصلين على ميزة واحدة على الأقل؟`,
        ...r,
        sol: `Adding mutually disjoint Venn regions gives \\(${onlyA} + ${onlyB} + ${both} = ${totalVenn}\\) scholars.`,
        sol_ar: `بجمع مناطق شكل فن المنفصلة ينتج \\(${onlyA} + ${onlyB} + ${both} = ${totalVenn}\\) باحثاً.`,
        hints: ['Read the disjoint Venn components carefully ("only A", "only B", "both").', 'Do not subtract intersection when components are already marked "only".', 'Sum all three non-overlapping counts.'],
        hints_ar: ['لاحظ عبارة (فقط) التي تعني مناطق منفصلة غير مكررة.', 'لا تطرح التقاطع مجدداً ما دامت القيم مفصولة مسبقاً.', 'اجمع المناطق الثلاث داخل الدائرتين.'],
        figure: fig,
        figure_ar: figAr,
        sympy_cert: H.makeSympyIntCert(`${onlyA} + ${onlyB} + ${both}`, totalVenn),
        idx: i,
      }));
      continue;
    }

    const sy = syllogisms[i % syllogisms.length];
    const round = Math.floor(i / syllogisms.length) + 1;
    const dist = sy.traps.map(([te, ta]) => [te, ta]);
    const r = H.rotateChoices(sy.cEn, sy.cAr, dist, i);
    const fig = i % 4 === 1 ? {
      type: 'table', caption: `Syllogism Deduction Matrix #${i + 1}`,
      headers: ['Rule Check', 'Quantifier Law'],
      rows: [['Premises Fixed', 'No Outside Speculation']],
    } : undefined;
    const figAr = fig ? {
      type: 'table', caption: `جدول قواعد الاستنباط (${i + 1})`,
      headers: ['قاعدة الفحص', 'قانون الكمية'],
      rows: [['المقدمات مسلّمة', 'يُمنع الافتراض الخارجي']],
    } : undefined;

    items.push(H.buildItem({
      id, topic_id, subskill_id: ['disjoint-neg', 'some-all-chain', 'modus-tollens'][i % 3], domain, difficulty: diff,
      text: `${fig ? 'Apply the rule table to ' : ''}[Deduction Model D${round}-${i + 1}] Given strict premises: (1) ${sy.p1En} (2) ${sy.p2En} Which statement follows with 100% logical necessity?`,
      text_ar: `${fig ? 'وفق جدول قواعد القياس في ' : ''}[نموذج استنباط ${round}-${i + 1}] المقدمات المسلم بها: (١) ${sy.p1Ar} (٢) ${sy.p2Ar} أي نتيجة تلزم بالضرورة القطعية؟`,
      ...r,
      sol: sy.whyEn,
      sol_ar: sy.whyAr,
      hints: ['Accept premises strictly without testing empirical plausibility.', 'Reject "All" conclusions derived from any "Some" premise.', 'Verify conditional contrapositive (~Q → ~P) rather than converse fallacy.'],
      hints_ar: ['سلّم بالمقدمات كما جاءت تماماً دون استدعاء خبرات خارجية.', 'ارفض تعميم (الجميع) إذا كانت إحدى المقدمات (بعض).', 'تذكر أن المعاكس الإيجابي صحيح دائماً بينما عكس الشرط مغالطة.'],
      figure: fig,
      figure_ar: figAr,
      idx: i,
    }));
  }
  return items;
}

module.exports = {
  DOMAINS,
  buildAllPgatv() {
    return [
      ...genCh0(), ...genCh1(), ...genCh2(), ...genCh3(),
      ...genCh4(), ...genCh5(), ...genCh6(), ...genCh7(),
    ];
  },
};
